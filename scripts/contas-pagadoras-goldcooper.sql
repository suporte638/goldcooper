-- Conta pagadora da Goldcooper (e-mail do Caio, 22/12/2026).
-- Rodar no banco da Goldcooper depois que o sistema criou as tabelas do Financeiro
-- (abrir Financeiro → Pagamentos uma vez). Também pode ser cadastrada pela tela.
--
-- Itaú: Ag 0061, C/C 99898-5. SISPAG: crédito em conta 30 (padrão do sistema), TED 20 Fornecedores.
-- Sem PIX no Itaú por enquanto. Confira a razão social e o endereço antes de enviar a primeira remessa.
INSERT INTO financeiro_contas_pagadoras
  (banco_codigo, cnpj, razao_social, agencia, conta, dac, tipo_pagamento, tipo_pagamento_outros, atualizado_por_nome)
VALUES
  ('341', '14293068000110', 'COOPERATIVA DE TRABALHO GOLDCOOPER', '0061', '99898', '5', '30', '20', 'Carga inicial (e-mail Caio 22/12/2026)')
ON DUPLICATE KEY UPDATE
  cnpj = VALUES(cnpj), agencia = VALUES(agencia), conta = VALUES(conta), dac = VALUES(dac),
  tipo_pagamento_outros = VALUES(tipo_pagamento_outros), atualizado_por_nome = VALUES(atualizado_por_nome);

-- Sicredi: convênio 7UB7. Falta a agência e a conta da Goldcooper no Sicredi (campos obrigatórios);
-- quando chegarem, cadastrar pela tela ou completar e descomentar:
-- INSERT INTO financeiro_contas_pagadoras
--   (banco_codigo, cnpj, razao_social, agencia, conta, dac, tipo_pagamento, tipo_pagamento_outros, convenio, atualizado_por_nome)
-- VALUES ('748', '14293068000110', 'COOPERATIVA DE TRABALHO GOLDCOOPER', '<AGENCIA>', '<CONTA>', '<DV>', '20', '20', '7UB7', 'Carga inicial');
