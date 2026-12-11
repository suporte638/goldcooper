import { useEffect, useState } from 'react';

/** Largura até a qual o painel usa o layout de celular (menu em gaveta). */
export const LARGURA_CELULAR = 768;

/** true quando a janela está na largura de celular; acompanha rotação e redimensionamento. */
export function useTelaPequena(largura = LARGURA_CELULAR): boolean {
  const consulta = `(max-width: ${largura}px)`;
  const [pequena, setPequena] = useState(() => typeof window !== 'undefined' && window.matchMedia(consulta).matches);
  useEffect(() => {
    const mq = window.matchMedia(consulta);
    const atualizar = () => setPequena(mq.matches);
    atualizar();
    mq.addEventListener('change', atualizar);
    return () => mq.removeEventListener('change', atualizar);
  }, [consulta]);
  return pequena;
}
