// ── Horário próprio do cooperado (Monitoramento → aba Horas & Complementos) ──
// A Supervisão define entrada, saída e dias de trabalho de um cooperado.
// Na apuração, esse horário vale no lugar do horário da vaga (Parâmetro);
// o plantão lançado na Escala continua tendo prioridade sobre os dois.
import { pool } from '../config/database.js';
import { horaParaMin } from './apuracaoJornadas.js';

let inicializado = null;

export function inicializarTabelaHorarioCooperado() {
  if (!inicializado) {
    inicializado = pool.query(`
      CREATE TABLE IF NOT EXISTS supervisao_horarios_cooperado (
        candidato_id INT PRIMARY KEY,
        hora_inicio CHAR(5) NOT NULL,
        hora_fim CHAR(5) NOT NULL,
        dias_semana VARCHAR(20) NOT NULL,
        vigencia_inicio DATE NOT NULL,
        observacao VARCHAR(500) NULL,
        atualizado_por_id INT NULL,
        atualizado_por_nome VARCHAR(150) NULL,
        atualizado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    `).catch((e) => {
      inicializado = null;
      throw e;
    });
  }
  return inicializado;
}

if (!process.env.NODE_TEST_CONTEXT) inicializarTabelaHorarioCooperado().catch(() => {});

const NOMES_DIAS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const iso = (d) => (d instanceof Date ? d.toISOString().slice(0, 10) : d ? String(d).slice(0, 10) : null);

/** Linha do banco → objeto da API (dias_semana como lista de 0=Dom … 6=Sáb). */
export function formatarHorario(row) {
  if (!row) return null;
  return {
    horaInicio: row.hora_inicio,
    horaFim: row.hora_fim,
    diasSemana: String(row.dias_semana || '').split(',').filter((d) => d !== '').map(Number),
    vigenciaInicio: iso(row.vigencia_inicio),
    observacao: row.observacao || null,
    atualizadoPorNome: row.atualizado_por_nome || null,
    atualizadoEm: row.atualizado_em || null,
  };
}

/** Texto curto para a auditoria: "07:00–19:00 Seg, Ter, Qua desde 2026-12-15". */
function resumoHorario(h) {
  if (!h) return null;
  return `${h.horaInicio}–${h.horaFim} ${h.diasSemana.map((d) => NOMES_DIAS[d]).join(', ')} desde ${h.vigenciaInicio}`;
}

/** Valida e normaliza o corpo da requisição. Lança erro 400 com mensagem para a tela. */
export function validarHorario(dados = {}) {
  const erro = (msg) => Object.assign(new Error(msg), { status: 400 });
  const horaInicio = String(dados.horaInicio || '').trim().slice(0, 5);
  const horaFim = String(dados.horaFim || '').trim().slice(0, 5);
  if (horaParaMin(horaInicio) === null) throw erro('Informe o horário de entrada (HH:MM).');
  if (horaParaMin(horaFim) === null) throw erro('Informe o horário de saída (HH:MM).');
  if (horaInicio === horaFim) throw erro('Entrada e saída não podem ser iguais.');
  const dias = [...new Set((Array.isArray(dados.diasSemana) ? dados.diasSemana : []).map(Number))]
    .filter((d) => Number.isInteger(d) && d >= 0 && d <= 6)
    .sort();
  if (!dias.length) throw erro('Selecione ao menos um dia da semana.');
  const vigenciaInicio = iso(dados.vigenciaInicio);
  if (!vigenciaInicio || !/^\d{4}-\d{2}-\d{2}$/.test(vigenciaInicio)) throw erro('Informe a data de início da vigência.');
  const motivo = String(dados.motivo || '').trim();
  if (!motivo) throw erro('Informe o motivo da configuração do horário.');
  const observacao = String(dados.observacao || '').trim().slice(0, 500) || null;
  return { horaInicio, horaFim, diasSemana: dias, vigenciaInicio, observacao, motivo };
}

export async function obterHorarioCooperado(candidatoId) {
  await inicializarTabelaHorarioCooperado();
  const [[row]] = await pool.query('SELECT * FROM supervisao_horarios_cooperado WHERE candidato_id = ?', [candidatoId]);
  return formatarHorario(row);
}

/** Horários dos cooperados informados (Map candidato_id → horário). Usado pela apuração. */
export async function listarHorariosCooperados(candidatoIds = []) {
  const mapa = new Map();
  if (!candidatoIds.length) return mapa;
  try {
    await inicializarTabelaHorarioCooperado();
    const [rows] = await pool.query('SELECT * FROM supervisao_horarios_cooperado WHERE candidato_id IN (?)', [candidatoIds]);
    for (const r of rows) mapa.set(Number(r.candidato_id), formatarHorario(r));
  } catch (e) {
    console.warn('[horarioCooperado] Horários não carregados; apuração segue com o horário da vaga:', e?.message);
  }
  return mapa;
}

async function registrarAuditoria(candidatoId, usuario, acao, anterior, novo, motivo, ip) {
  const [[cand]] = await pool.query('SELECT nome FROM ra_candidatos WHERE id = ?', [candidatoId]);
  await pool.query(
    `INSERT INTO supervisao_auditoria_apontamentos
       (apontamento_id, candidato_id, candidato_nome, usuario_id, usuario_nome, usuario_perfil, acao, campo, valor_anterior, valor_novo, motivo, ip, origem)
     VALUES (0, ?, ?, ?, ?, ?, ?, 'horario_cooperado', ?, ?, ?, ?, 'web_supervisao')`,
    [candidatoId, cand?.nome || `Cooperado #${candidatoId}`, usuario.id, usuario.nome, usuario.tipoUsuario, acao, anterior, novo, motivo, ip],
  );
}

export async function salvarHorarioCooperado(candidatoId, dados, usuario, ip = null) {
  const h = validarHorario(dados);
  const [[cand]] = await pool.query('SELECT id FROM ra_candidatos WHERE id = ?', [candidatoId]);
  if (!cand) throw Object.assign(new Error('Cooperado não encontrado.'), { status: 404 });
  const anterior = await obterHorarioCooperado(candidatoId);
  await pool.query(
    `INSERT INTO supervisao_horarios_cooperado
       (candidato_id, hora_inicio, hora_fim, dias_semana, vigencia_inicio, observacao, atualizado_por_id, atualizado_por_nome)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE hora_inicio = VALUES(hora_inicio), hora_fim = VALUES(hora_fim),
       dias_semana = VALUES(dias_semana), vigencia_inicio = VALUES(vigencia_inicio), observacao = VALUES(observacao),
       atualizado_por_id = VALUES(atualizado_por_id), atualizado_por_nome = VALUES(atualizado_por_nome)`,
    [candidatoId, h.horaInicio, h.horaFim, h.diasSemana.join(','), h.vigenciaInicio, h.observacao, usuario.id, usuario.nome],
  );
  await registrarAuditoria(candidatoId, usuario, anterior ? 'edicao' : 'criacao', resumoHorario(anterior), resumoHorario(h), h.motivo, ip);
  return obterHorarioCooperado(candidatoId);
}

export async function removerHorarioCooperado(candidatoId, motivo, usuario, ip = null) {
  if (!String(motivo || '').trim()) throw Object.assign(new Error('Informe o motivo da remoção do horário.'), { status: 400 });
  const anterior = await obterHorarioCooperado(candidatoId);
  if (!anterior) throw Object.assign(new Error('Este cooperado não tem horário próprio configurado.'), { status: 404 });
  await pool.query('DELETE FROM supervisao_horarios_cooperado WHERE candidato_id = ?', [candidatoId]);
  await registrarAuditoria(candidatoId, usuario, 'edicao', resumoHorario(anterior), 'REMOVIDO', String(motivo).trim(), ip);
  return { ok: true };
}
