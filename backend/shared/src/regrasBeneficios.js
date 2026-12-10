// Regras de benefícios da Goldcooper (Benefícios → Cooperado → Descontos fixos).
// Mantidas num só lugar para o cadastro, o fechamento mensal e o Financeiro.

/** Duas quotas partes, cada uma em 10 parcelas de R$ 10,00 (total R$ 100,00 cada). */
export const QUOTA_ADESAO = { chave: 'adesao', rotulo: 'Quota Parte Adesão', parcelas: 10, valorParcela: 10 };
export const QUOTA_SISTEMA = { chave: 'sistema', rotulo: 'Quota Parte Sistema', parcelas: 10, valorParcela: 10 };

/** Seguro de vida em grupo: valor fixo mensal em reais. */
export const SEGURO_VIDA_VALOR = 4.15;

/** Matrícula: sequência de quatro dígitos (0001, 0002, ...). */
export const MATRICULA_DIGITOS = 4;

export function formatarMatricula(numero) {
  return String(numero).padStart(MATRICULA_DIGITOS, '0');
}

/** Matrícula oficial da Goldcooper: exatamente 4 dígitos, maior que zero. */
export function ehMatriculaOficial(matricula) {
  const m = String(matricula ?? '').trim();
  return /^\d{4}$/.test(m) && Number(m) > 0;
}

/**
 * Próxima matrícula: maior matrícula de 4 dígitos já usada + 1.
 * Matrículas antigas de outro formato (ex.: 34638) não entram na sequência.
 */
export async function proximaMatricula(conexao) {
  const [[row]] = await conexao.query(
    `SELECT MAX(CAST(matricula AS UNSIGNED)) AS maior FROM ra_candidatos WHERE matricula REGEXP '^[0-9]{4}$'`
  );
  const proxima = (Number(row?.maior) || 0) + 1;
  if (proxima > 9999) throw new Error('Sequência de matrícula de quatro dígitos esgotada (9999).');
  return formatarMatricula(proxima);
}

const limitar = (v, max) => Math.min(Math.max(Number(v) || 0, 0), max);

/**
 * Descontos fixos do cooperado com as regras da Goldcooper aplicadas.
 * Valores estatutários são fixos; do banco só vêm as parcelas já pagas e os descontos avulsos.
 */
export function aplicarRegrasDescontos(row, candidatoId) {
  const r = row || {};
  return {
    ...r,
    candidato_id: Number(r.candidato_id ?? candidatoId),
    inss_percentual: Number(r.inss_percentual) > 0 ? Number(r.inss_percentual) : 20.00,
    rateio_percentual: (Number(r.rateio_percentual) > 0 && Number(r.rateio_percentual) !== 5) ? Number(r.rateio_percentual) : 3.00,
    // Seguro de vida: valor fixo em R$ (a coluna mantém o nome antigo "percentual")
    seguro_vida_percentual: SEGURO_VIDA_VALOR,
    seguro_vida_valor: SEGURO_VIDA_VALOR,
    // Quota Parte Adesão (colunas quota_*)
    quota_parte_valor: QUOTA_ADESAO.valorParcela,
    quota_parcelada: 1,
    quota_total_cotas: QUOTA_ADESAO.parcelas,
    quota_cotas_pagas: limitar(r.quota_cotas_pagas, QUOTA_ADESAO.parcelas),
    // Quota Parte Sistema (colunas quota_sistema_*)
    quota_sistema_valor: QUOTA_SISTEMA.valorParcela,
    quota_sistema_total_cotas: QUOTA_SISTEMA.parcelas,
    quota_sistema_cotas_pagas: limitar(r.quota_sistema_cotas_pagas, QUOTA_SISTEMA.parcelas),
    outras_descricao: r.outras_descricao ?? null,
    outras_valor: Number(r.outras_valor ?? 0),
  };
}
