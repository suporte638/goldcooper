// Regras de benefícios da Goldcooper (espelho de backend/shared/src/regrasBeneficios.js).

export interface RegraQuota {
  chave: 'adesao' | 'sistema';
  rotulo: string;
  parcelas: number;
  valorParcela: number;
}

/** Duas quotas partes, cada uma em 10 parcelas de R$ 10,00 (total R$ 100,00 cada). */
export const QUOTA_ADESAO: RegraQuota = { chave: 'adesao', rotulo: 'Quota Parte Adesão', parcelas: 10, valorParcela: 10 };
export const QUOTA_SISTEMA: RegraQuota = { chave: 'sistema', rotulo: 'Quota Parte Sistema', parcelas: 10, valorParcela: 10 };
export const QUOTAS_PARTE: RegraQuota[] = [QUOTA_ADESAO, QUOTA_SISTEMA];

export const totalQuota = (q: RegraQuota) => q.parcelas * q.valorParcela;

/** Seguro de vida em grupo: valor fixo mensal em reais. */
export const SEGURO_VIDA_VALOR = 4.15;

export const moedaBR = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

/** Texto padrão: "10 parcelas de R$ 10,00, totalizando R$ 100,00". */
export const descreverQuota = (q: RegraQuota) =>
  `${q.parcelas} parcelas de ${moedaBR(q.valorParcela)}, totalizando ${moedaBR(totalQuota(q))}`;
