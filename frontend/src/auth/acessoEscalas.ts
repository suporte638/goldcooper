import { permitido } from './regrasPermissao';
import { USA_ESCALAS } from '../data/regrasOperacao';
/**
 * Acesso às Escalas de plantão — mesma regra do servidor (supervisao-service/src/routes/acesso.js):
 *  - Perfil Escalista: liberado por padrão; só bloqueia se "monitoramento.escalas" for desativado.
 *    É o único acesso do perfil (demais rotas bloqueadas no servidor em shared/restricoesPerfil.js).
 *  - Demais perfis: precisam do módulo "monitoramento" (padrão para Supervisão e Suporte; outros só se
 *    liberados em Permissões e Grupos) e do item "monitoramento.escalas" não bloqueado.
 *  - Administrador tem acesso total.
 */
export function calcularAcessoEscalas(perfil: string | undefined, p: Record<string, boolean>): boolean {
  if (!USA_ESCALAS) return false; // Goldcooper: sem escalas, só apontamentos
  // Regra única (regrasPermissao.ts): escalista tem o item por padrão; demais precisam do módulo
  return permitido(perfil, p, 'monitoramento.escalas');
}
