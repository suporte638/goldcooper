// Relação oficial de atividades (ocupações) da Goldcooper, com o CBO.
// Espelho de frontend/src/data/atividadesCooperativa.ts. É a lista inicial de
// Taxas e Impostos → Cargos & Funções, que o Painel Executivo usa nas propostas.
export const ATIVIDADES_COOPERATIVA = [
  { ocupacao: 'Administrador', cbo: '2521-05' },
  { ocupacao: 'Supervisor administrativo', cbo: '4101-05' },
  { ocupacao: 'Assistente administrativo', cbo: '4110-10' },
  { ocupacao: 'Auxiliar administrativo — auxiliar de escritório em geral', cbo: '4110-05' },
  { ocupacao: 'Analista de recursos humanos', cbo: '2524-05' },
  { ocupacao: 'Auxiliar de pessoal', cbo: '4110-30' },
  { ocupacao: 'Analista de folha de pagamento', cbo: '4131-05' },
  { ocupacao: 'Auxiliar de contabilidade', cbo: '4131-10' },
  { ocupacao: 'Auxiliar de faturamento', cbo: '4131-15' },
  { ocupacao: 'Almoxarife', cbo: '4141-05' },
  { ocupacao: 'Recepcionista em geral', cbo: '4221-05' },
  { ocupacao: 'Recepcionista de consultório médico ou dentário', cbo: '4221-10' },
  { ocupacao: 'Faxineiro / auxiliar de limpeza', cbo: '5143-20' },
  { ocupacao: 'Limpador de vidros', cbo: '5143-05' },
  { ocupacao: 'Limpador de fachadas', cbo: '5143-15' },
  { ocupacao: 'Limpador de piscinas', cbo: '5143-30' },
  { ocupacao: 'Auxiliar de manutenção predial', cbo: '5143-10' },
  { ocupacao: 'Zelador de edifício', cbo: '5141-20' },
  { ocupacao: 'Porteiro de edifícios', cbo: '5174-10' },
  { ocupacao: 'Cozinheiro geral', cbo: '5132-05' },
  { ocupacao: 'Cozinheiro industrial', cbo: '5132-15' },
  { ocupacao: 'Cozinheiro de hospital', cbo: '5132-20' },
  { ocupacao: 'Auxiliar de cozinha', cbo: '5135-05' },
  { ocupacao: 'Copeiro', cbo: '5134-25' },
  { ocupacao: 'Copeiro de hospital', cbo: '5134-30' },
  { ocupacao: 'Garçom', cbo: '5134-05' },
  { ocupacao: 'Atendente de lanchonete', cbo: '5134-35' },
  { ocupacao: 'Camareira / camareiro de hotel', cbo: '5133-15' },
  { ocupacao: 'Governanta de hotelaria', cbo: '5131-15' },
  { ocupacao: 'Recepcionista de hotel', cbo: '4221-20' },
  { ocupacao: 'Auxiliar de lavanderia', cbo: '5163-45' },
  { ocupacao: 'Lavadeiro em geral', cbo: '5163-05' },
  { ocupacao: 'Passador de roupas em geral', cbo: '5163-25' },
];

const normalizar = (t) => String(t ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/\s+/g, ' ').trim();

/** CBO de uma atividade da relação (comparação sem acento e sem diferenciar maiúsculas). */
export function cboDaAtividade(nome) {
  const alvo = normalizar(nome);
  return ATIVIDADES_COOPERATIVA.find((a) => normalizar(a.ocupacao) === alvo)?.cbo ?? null;
}

export { normalizar as normalizarNomeCargo };
