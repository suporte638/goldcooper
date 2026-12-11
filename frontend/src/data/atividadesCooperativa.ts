/**
 * Relação oficial de atividades (ocupações) da Goldcooper, com o respectivo CBO.
 * O Painel Executivo só permite propor cargos desta lista.
 */
export interface AtividadeCooperativa {
  ocupacao: string;
  cbo: string;
  grupo: 'Administrativo' | 'Limpeza e Conservação' | 'Alimentação e Hotelaria';
}

export const ATIVIDADES_COOPERATIVA: AtividadeCooperativa[] = [
  { ocupacao: 'Administrador', cbo: '2521-05', grupo: 'Administrativo' },
  { ocupacao: 'Supervisor administrativo', cbo: '4101-05', grupo: 'Administrativo' },
  { ocupacao: 'Assistente administrativo', cbo: '4110-10', grupo: 'Administrativo' },
  { ocupacao: 'Auxiliar administrativo — auxiliar de escritório em geral', cbo: '4110-05', grupo: 'Administrativo' },
  { ocupacao: 'Analista de recursos humanos', cbo: '2524-05', grupo: 'Administrativo' },
  { ocupacao: 'Auxiliar de pessoal', cbo: '4110-30', grupo: 'Administrativo' },
  { ocupacao: 'Analista de folha de pagamento', cbo: '4131-05', grupo: 'Administrativo' },
  { ocupacao: 'Auxiliar de contabilidade', cbo: '4131-10', grupo: 'Administrativo' },
  { ocupacao: 'Auxiliar de faturamento', cbo: '4131-15', grupo: 'Administrativo' },
  { ocupacao: 'Almoxarife', cbo: '4141-05', grupo: 'Administrativo' },
  { ocupacao: 'Recepcionista em geral', cbo: '4221-05', grupo: 'Administrativo' },
  { ocupacao: 'Recepcionista de consultório médico ou dentário', cbo: '4221-10', grupo: 'Administrativo' },

  { ocupacao: 'Faxineiro / auxiliar de limpeza', cbo: '5143-20', grupo: 'Limpeza e Conservação' },
  { ocupacao: 'Limpador de vidros', cbo: '5143-05', grupo: 'Limpeza e Conservação' },
  { ocupacao: 'Limpador de fachadas', cbo: '5143-15', grupo: 'Limpeza e Conservação' },
  { ocupacao: 'Limpador de piscinas', cbo: '5143-30', grupo: 'Limpeza e Conservação' },
  { ocupacao: 'Auxiliar de manutenção predial', cbo: '5143-10', grupo: 'Limpeza e Conservação' },
  { ocupacao: 'Zelador de edifício', cbo: '5141-20', grupo: 'Limpeza e Conservação' },
  { ocupacao: 'Porteiro de edifícios', cbo: '5174-10', grupo: 'Limpeza e Conservação' },

  { ocupacao: 'Cozinheiro geral', cbo: '5132-05', grupo: 'Alimentação e Hotelaria' },
  { ocupacao: 'Cozinheiro industrial', cbo: '5132-15', grupo: 'Alimentação e Hotelaria' },
  { ocupacao: 'Cozinheiro de hospital', cbo: '5132-20', grupo: 'Alimentação e Hotelaria' },
  { ocupacao: 'Auxiliar de cozinha', cbo: '5135-05', grupo: 'Alimentação e Hotelaria' },
  { ocupacao: 'Copeiro', cbo: '5134-25', grupo: 'Alimentação e Hotelaria' },
  { ocupacao: 'Copeiro de hospital', cbo: '5134-30', grupo: 'Alimentação e Hotelaria' },
  { ocupacao: 'Garçom', cbo: '5134-05', grupo: 'Alimentação e Hotelaria' },
  { ocupacao: 'Atendente de lanchonete', cbo: '5134-35', grupo: 'Alimentação e Hotelaria' },
  { ocupacao: 'Camareira / camareiro de hotel', cbo: '5133-15', grupo: 'Alimentação e Hotelaria' },
  { ocupacao: 'Governanta de hotelaria', cbo: '5131-15', grupo: 'Alimentação e Hotelaria' },
  { ocupacao: 'Recepcionista de hotel', cbo: '4221-20', grupo: 'Alimentação e Hotelaria' },
  { ocupacao: 'Auxiliar de lavanderia', cbo: '5163-45', grupo: 'Alimentação e Hotelaria' },
  { ocupacao: 'Lavadeiro em geral', cbo: '5163-05', grupo: 'Alimentação e Hotelaria' },
  { ocupacao: 'Passador de roupas em geral', cbo: '5163-25', grupo: 'Alimentação e Hotelaria' },
];

export const GRUPOS_ATIVIDADES = ['Administrativo', 'Limpeza e Conservação', 'Alimentação e Hotelaria'] as const;

export const NOMES_ATIVIDADES = ATIVIDADES_COOPERATIVA.map((a) => a.ocupacao);

export const normalizarNomeCargo = (t: string) =>
  String(t ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/\s+/g, ' ').trim();

/** CBO de uma atividade da relação (sem diferenciar acento e maiúsculas). */
export function cboDaAtividade(ocupacao: string): string | undefined {
  const alvo = normalizarNomeCargo(ocupacao);
  return ATIVIDADES_COOPERATIVA.find((a) => normalizarNomeCargo(a.ocupacao) === alvo)?.cbo;
}
