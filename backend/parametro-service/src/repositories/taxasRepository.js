import { pool } from '../config/database.js';
import { obterCboPorCargo } from './parametroRepository.js';
import { ATIVIDADES_COOPERATIVA, normalizarNomeCargo } from '../../../shared/src/atividadesCooperativa.js';

// Lista de saúde herdada da ATESA, gravada no banco da Goldcooper pelo seed antigo
const CARGOS_SEED_ATESA = [
  'AUXILIAR DE ENFERMAGEM', 'AUXILIAR DE FARMACIA', 'CLINICO GERAL', 'CUIDADOR', 'CUIDADOR DE IDOSOS',
  'ENFERMEIRO(A)', 'ENFERMEIRO(A) ADMINSTRATIVO', 'ENFERMEIRO VISITADOR', 'FISIOTERAPEUTA', 'FONOAUDIOLOGO',
  'INSTRUMENTADOR CIRURGICO', 'MAQUEIRO', 'NUTRICIONISTA', 'PSICOLOGO', 'TECNICO DE ENFERMAGEM',
  'TECNICO NUTRICAO', 'TERAPEUTA OCUPACIONAL', 'AUXILIAR DE METODOS GRAFICOS', 'TECNOLOGO OFTALMICO',
  'TECNICO DE ENFERMAGEM - NOTURNO',
].map(normalizarNomeCargo);

/**
 * Cargos & Funções da GOLDCOOPER = relação de atividades da cooperativa (ocupação + CBO).
 * Preenche quando a lista está vazia ou ainda é exatamente o seed de saúde da ATESA;
 * uma lista já editada em Taxas e Impostos não é tocada.
 */
async function garantirCargosGoldcooper() {
  const [atuais] = await pool.query(`SELECT cargo FROM cargos_referencia WHERE cooperativa = 'GOLDCOOPER'`);
  const aindaSeedAtesa = atuais.length > 0 && atuais.every((r) => CARGOS_SEED_ATESA.includes(normalizarNomeCargo(r.cargo)));
  if (atuais.length > 0 && !aindaSeedAtesa) return;
  await substituirCargosDaCooperativa(
    'GOLDCOOPER',
    ATIVIDADES_COOPERATIVA.map((a) => ({ cargo: a.ocupacao, cbo: a.cbo })),
    { semGarantir: true }
  );
}

let inicializado = false;

export async function garantirTabelasTaxas() {
  if (inicializado) return;
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS parametros_sistema (
        id            INT AUTO_INCREMENT PRIMARY KEY,
        chave         VARCHAR(100) NOT NULL UNIQUE,
        valor         DECIMAL(18,8) NOT NULL DEFAULT 0,
        grupo         VARCHAR(60)  NOT NULL,
        descricao     VARCHAR(200) NULL,
        atualizado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS cargos_referencia (
        id          INT AUTO_INCREMENT PRIMARY KEY,
        cooperativa VARCHAR(100) NOT NULL,
        cargo       VARCHAR(200) NOT NULL,
        cbo         VARCHAR(20)  NULL,
        ordem       INT NOT NULL DEFAULT 0,
        UNIQUE KEY uk_coop_cargo (cooperativa, cargo)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    const [[{ totalParams }]] = await pool.query(`SELECT COUNT(*) as totalParams FROM parametros_sistema`);
    if (totalParams === 0) {
      await pool.query(`
        INSERT INTO parametros_sistema (chave, valor, grupo, descricao) VALUES
        ('pis_rnc', 0.0165, 'pis_cofins', 'PIS - Regime Normal Cumulativo'),
        ('pis_rc', 0.0065, 'pis_cofins', 'PIS - Regime Cumulativo'),
        ('pis_esfl', 0.0065, 'pis_cofins', 'PIS - ESFL'),
        ('cofins_rnc', 0.0760, 'pis_cofins', 'COFINS - Regime Normal Cumulativo'),
        ('cofins_rc', 0.0300, 'pis_cofins', 'COFINS - Regime Cumulativo'),
        ('cofins_esfl', 0.0400, 'pis_cofins', 'COFINS - ESFL'),
        ('iss_geral', 0.0250, 'impostos', 'ISS - aliquota padrao'),
        ('irrf_geral', 0.0150, 'impostos', 'IRRF - aliquota padrao'),
        ('inss_patronal', 0.2000, 'impostos', 'INSS Patronal'),
        ('iss_emissao_prestacao_sp', 0.0250, 'iss_estado', 'ISS - Emissao e Prestacao SP'),
        ('iss_emissao_prestacao_ce', 0.0300, 'iss_estado', 'ISS - Emissao e Prestacao CE'),
        ('iss_emissao_prestacao_pe', 0.0400, 'iss_estado', 'ISS - Emissao e Prestacao PE'),
        ('iss_emissao_sp_prestacao_ce', 0.0500, 'iss_estado', 'ISS - Emissao SP / Prestacao CE'),
        ('inss_func_faixa1_teto', 1659.38, 'inss_funcionario', 'INSS Funcionario - teto faixa 1'),
        ('inss_func_faixa1_aliq', 0.0800, 'inss_funcionario', 'INSS Funcionario - aliquota faixa 1'),
        ('inss_func_faixa2_teto', 2765.66, 'inss_funcionario', 'INSS Funcionario - teto faixa 2'),
        ('inss_func_faixa2_aliq', 0.0900, 'inss_funcionario', 'INSS Funcionario - aliquota faixa 2'),
        ('inss_func_faixa3_teto', 5531.31, 'inss_funcionario', 'INSS Funcionario - teto faixa 3'),
        ('inss_func_faixa3_aliq', 0.1100, 'inss_funcionario', 'INSS Funcionario - aliquota faixa 3'),
        ('irrf_f1_teto', 2428.00, 'irrf_tabela', 'IRRF - teto faixa 1 (isento)'),
        ('irrf_f1_aliq', 0.0000, 'irrf_tabela', 'IRRF - aliquota faixa 1'),
        ('irrf_f1_parcela', 0.0000, 'irrf_tabela', 'IRRF - parcela a deduzir faixa 1'),
        ('irrf_f2_teto', 2826.65, 'irrf_tabela', 'IRRF - teto faixa 2'),
        ('irrf_f2_aliq', 0.0750, 'irrf_tabela', 'IRRF - aliquota faixa 2'),
        ('irrf_f2_parcela', 182.16, 'irrf_tabela', 'IRRF - parcela a deduzir faixa 2'),
        ('irrf_f3_teto', 3751.05, 'irrf_tabela', 'IRRF - teto faixa 3'),
        ('irrf_f3_aliq', 0.1500, 'irrf_tabela', 'IRRF - aliquota faixa 3'),
        ('irrf_f3_parcela', 394.16, 'irrf_tabela', 'IRRF - parcela a deduzir faixa 3'),
        ('irrf_f4_teto', 4664.68, 'irrf_tabela', 'IRRF - teto faixa 4'),
        ('irrf_f4_aliq', 0.2250, 'irrf_tabela', 'IRRF - aliquota faixa 4'),
        ('irrf_f4_parcela', 675.49, 'irrf_tabela', 'IRRF - parcela a deduzir faixa 4'),
        ('irrf_f5_aliq', 0.2750, 'irrf_tabela', 'IRRF - aliquota faixa 5 (acima do teto f4)'),
        ('irrf_f5_parcela', 908.73, 'irrf_tabela', 'IRRF - parcela a deduzir faixa 5'),
        ('irrf_dependente', 189.59, 'irrf_tabela', 'IRRF - deducao por dependente'),
        ('irrf_desc_simplificado', 607.20, 'irrf_tabela', 'IRRF - desconto simplificado'),
        ('vrvt_procedimento', 1.00, 'vrvt', 'VR/VT - Procedimento'),
        ('vrvt_plantao_12x36', 1.00, 'vrvt', 'VR/VT - Plantao 12x36'),
        ('vrvt_plantao_5x2', 1.00, 'vrvt', 'VR/VT - Plantao 5x2'),
        ('vrvt_mensal_6x1', 25.98, 'vrvt', 'VR/VT - Mensal 6x1'),
        ('vrvt_mensal_12x36', 15.00, 'vrvt', 'VR/VT - Mensal 12x36'),
        ('vrvt_mensal_5x2', 21.65, 'vrvt', 'VR/VT - Mensal 5x2'),
        ('vrvt_plantao_6x1', 1.00, 'vrvt', 'VR/VT - Plantao 6x1'),
        ('vrvt_plantao_24x48', 1.00, 'vrvt', 'VR/VT - Plantao 24x48'),
        ('escala_procedimento', 1.00, 'escala', 'Escala - Procedimento'),
        ('escala_plantao_12x36', 15.00, 'escala', 'Escala - Plantao 12x36'),
        ('escala_plantao_5x2', 21.65, 'escala', 'Escala - Plantao 5x2'),
        ('escala_mensal_6x1', 1.00, 'escala', 'Escala - Mensal 6x1'),
        ('escala_plantao_6x1', 25.98, 'escala', 'Escala - Plantao 6x1'),
        ('escala_mensal_5x2', 1.00, 'escala', 'Escala - Mensal 5x2'),
        ('escala_plantao_24x48', 10.00, 'escala', 'Escala - Plantao 24x48'),
        ('escala_mensal_12x36', 1.00, 'escala', 'Escala - Mensal 12x36'),
        ('adnoturno_procedimento_aliq', 1.00, 'adnoturno', 'Ad. Noturno - Procedimento aliquota'),
        ('adnoturno_procedimento_base', 1.00, 'adnoturno', 'Ad. Noturno - Procedimento base'),
        ('adnoturno_plantao_12x36_aliq', 8.00, 'adnoturno', 'Ad. Noturno - Plantao 12x36 aliquota (h)'),
        ('adnoturno_plantao_12x36_base', 12.00, 'adnoturno', 'Ad. Noturno - Plantao 12x36 base (h)'),
        ('adnoturno_plantao_5x2_aliq', 8.00, 'adnoturno', 'Ad. Noturno - Plantao 5x2 aliquota (h)'),
        ('adnoturno_plantao_5x2_base', 8.00, 'adnoturno', 'Ad. Noturno - Plantao 5x2 base (h)'),
        ('adnoturno_mensal_6x1_aliq', 207.84, 'adnoturno', 'Ad. Noturno - Mensal 6x1 aliquota (R$)'),
        ('adnoturno_mensal_6x1_base', 220.00, 'adnoturno', 'Ad. Noturno - Mensal 6x1 base (h)'),
        ('adnoturno_plantao_6x1_aliq', 8.00, 'adnoturno', 'Ad. Noturno - Plantao 6x1 aliquota (h)'),
        ('adnoturno_plantao_6x1_base', 8.00, 'adnoturno', 'Ad. Noturno - Plantao 6x1 base (h)'),
        ('adnoturno_mensal_5x2_aliq', 173.20, 'adnoturno', 'Ad. Noturno - Mensal 5x2 aliquota (R$)'),
        ('adnoturno_mensal_5x2_base', 220.00, 'adnoturno', 'Ad. Noturno - Mensal 5x2 base (h)'),
        ('adnoturno_plantao_24x48_aliq', 8.00, 'adnoturno', 'Ad. Noturno - Plantao 24x48 aliquota (h)'),
        ('adnoturno_plantao_24x48_base', 24.00, 'adnoturno', 'Ad. Noturno - Plantao 24x48 base (h)'),
        ('adnoturno_mensal_12x36_aliq', 8.00, 'adnoturno', 'Ad. Noturno - Mensal 12x36 aliquota (h)'),
        ('adnoturno_mensal_12x36_base', 220.00, 'adnoturno', 'Ad. Noturno - Mensal 12x36 base (h)'),
        ('insalubridade_baixo', 10.00, 'insalubridade', 'Insalubridade Baixo/Pre (%)'),
        ('insalubridade_medio', 20.00, 'insalubridade', 'Insalubridade Medio (%)'),
        ('insalubridade_alto', 40.00, 'insalubridade', 'Insalubridade Alto/Maxima (%)'),
        ('periculosidade_sim', 30.00, 'periculosidade', 'Periculosidade - Sim (%)'),
        ('dar_pre', 8.33333333, 'dar', 'D.A.R. - Pre (%)'),
        ('dar_pos', 0.00, 'dar', 'D.A.R. - Pos (%)'),
        ('abono_natalino_sim', 8.33333333, 'abono_natalino', 'Abono Natalino - Sim (%)'),
        ('abono_natalino_nao', 0.00, 'abono_natalino', 'Abono Natalino - Nao (%)')
        ON DUPLICATE KEY UPDATE valor = VALUES(valor)
      `);
    }

    await garantirCargosGoldcooper();

    inicializado = true;
  } catch (e) {
    console.error('[taxasRepository] Erro ao garantir tabelas:', e);
  }
}

// ── Parâmetros numéricos ──────────────────────────────────────────────────────

export async function listarParametros() {
  await garantirTabelasTaxas();
  const [rows] = await pool.query(
    `SELECT chave, valor, grupo, descricao FROM parametros_sistema ORDER BY grupo, id`
  );
  // Retorna objeto { chave: valor }
  const mapa = {};
  for (const r of rows) mapa[r.chave] = Number(r.valor);
  return mapa;
}

export async function atualizarParametros(atualizacoes) {
  await garantirTabelasTaxas();
  // atualizacoes: { chave: novoValor, ... }
  if (!atualizacoes || Object.keys(atualizacoes).length === 0) return;
  const conexao = await pool.getConnection();
  try {
    await conexao.beginTransaction();
    for (const [chave, valor] of Object.entries(atualizacoes)) {
      await conexao.query(
        `INSERT INTO parametros_sistema (chave, valor, grupo, descricao)
         VALUES (?, ?, 'geral', ?)
         ON DUPLICATE KEY UPDATE valor = VALUES(valor)`,
        [chave, Number(valor), chave]
      );
    }
    await conexao.commit();
  } catch (e) {
    await conexao.rollback();
    throw e;
  } finally {
    conexao.release();
  }
}

// ── Listas de cargos ──────────────────────────────────────────────────────────

export async function listarCargosPorCooperativa(cooperativa) {
  await garantirTabelasTaxas();
  const [rows] = await pool.query(
    `SELECT id, cargo, cbo, ordem FROM cargos_referencia
     WHERE cooperativa = ? ORDER BY ordem ASC, cargo ASC`,
    [cooperativa]
  );
  return rows.map((r) => ({ ...r, cbo: r.cbo || obterCboPorCargo(r.cargo) }));
}

export async function listarTodasCargos() {
  await garantirTabelasTaxas();
  const [rows] = await pool.query(
    `SELECT id, cooperativa, cargo, cbo, ordem FROM cargos_referencia ORDER BY cooperativa, ordem ASC, cargo ASC`
  );
  // Retorna { COOPERATIVA: [{ id, cargo, cbo, ordem }] }
  const mapa = {};
  for (const r of rows) {
    if (!mapa[r.cooperativa]) mapa[r.cooperativa] = [];
    mapa[r.cooperativa].push({ id: r.id, cargo: r.cargo, cbo: r.cbo || obterCboPorCargo(r.cargo), ordem: r.ordem });
  }
  return mapa;
}

export async function substituirCargosDaCooperativa(cooperativa, cargos, { semGarantir = false } = {}) {
  if (!semGarantir) await garantirTabelasTaxas();
  // cargos: (string | { cargo: string; cbo?: string })[]
  const conexao = await pool.getConnection();
  try {
    await conexao.beginTransaction();
    await conexao.query(`DELETE FROM cargos_referencia WHERE cooperativa = ?`, [cooperativa]);
    if (cargos.length > 0) {
      const valores = cargos.map((item, i) => {
        const nomeCargo = typeof item === 'string' ? item.trim() : item.cargo.trim();
        const cbo = typeof item === 'object' && item.cbo ? item.cbo : obterCboPorCargo(nomeCargo);
        return [cooperativa, nomeCargo, cbo || null, i + 1];
      });
      await conexao.query(
        `INSERT INTO cargos_referencia (cooperativa, cargo, cbo, ordem) VALUES ?`,
        [valores]
      );
    }
    await conexao.commit();
  } catch (e) {
    await conexao.rollback();
    throw e;
  } finally {
    conexao.release();
  }
}
