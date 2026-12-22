import { gsap } from 'gsap';

/** Linha do tempo pausada, medida em vh de rolagem. A cena começa na transição de entrada. */
export function linha(total: number) {
  const tl = gsap.timeline({ paused: true, defaults: { ease: 'none' } });
  tl.to({}, { duration: total }, 0); // fixa a duração total
  return tl;
}

/** A frase entra em `t` e, se `sai` existir, some antes da próxima cena abrir. */
export function frase(tl: gsap.core.Timeline, texto: HTMLElement, t: number, sai?: number) {
  tl.fromTo(texto, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 25 }, t);
  if (sai !== undefined) tl.to(texto, { opacity: 0, duration: 20 }, sai);
  return tl;
}

/** Busca dentro da cena. */
export const em = (cena: HTMLElement) => (seletor: string) => cena.querySelector<HTMLElement>(seletor)!;

/** Mesmo corte do CSS: telas estreitas ou em pé. */
export const celular = () => matchMedia('(max-width: 700px), (max-aspect-ratio: 1/1)').matches;
