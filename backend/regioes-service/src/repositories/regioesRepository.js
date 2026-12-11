import { pool } from '../config/database.js';

// Regiões padrão (mesmas de src/db/seed.sql). O banco da Goldcooper foi criado só com a
// estrutura, sem dados: sem isso o Cadastro de Empresas não tem região para selecionar.
const REGIOES_PADRAO = ['São Paulo', 'São José do Ribamar', 'São Luís do Maranhão', 'Recife', 'Fortaleza'];

let regioesGarantidas = null;

async function garantirRegioesPadrao() {
  const [[{ total }]] = await pool.query('SELECT COUNT(*) AS total FROM regioes');
  if (Number(total) > 0) return;
  // Inseridas em ordem: São Paulo fica com o id 1, que é o regiao_id padrão de usuários e empresas
  for (const nome of REGIOES_PADRAO) {
    await pool.query('INSERT INTO regioes (nome) VALUES (?) ON DUPLICATE KEY UPDATE nome = nome', [nome]);
  }
  // Registros criados enquanto a tabela estava vazia ficaram sem o nome da região
  try {
    await pool.query(
      `UPDATE empresas e JOIN regioes r ON r.id = e.regiao_id
       SET e.regiao_nome = r.nome
       WHERE e.regiao_nome IS NULL OR e.regiao_nome = ''`
    );
  } catch { /* tabela empresas pode não existir neste banco */ }
}

function regioesProntas() {
  if (!regioesGarantidas) {
    regioesGarantidas = garantirRegioesPadrao().catch((e) => {
      regioesGarantidas = null; // tenta de novo na próxima chamada
      throw e;
    });
  }
  return regioesGarantidas;
}

export async function listarRegioes() {
  await regioesProntas();
  const [linhas] = await pool.query('SELECT id, nome FROM regioes ORDER BY nome');
  return linhas;
}

export async function buscarRegiaoPorId(id) {
  await regioesProntas();
  const [linhas] = await pool.query('SELECT id, nome FROM regioes WHERE id = ?', [id]);
  return linhas[0] ?? null;
}
