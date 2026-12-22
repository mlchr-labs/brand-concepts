import { celular, em, frase, linha } from './util';

export function manha(cena: HTMLElement, total: number) {
  const $ = em(cena);
  const tl = linha(total)
    .fromTo($('.fundo'), { xPercent: 0 }, { xPercent: -22, duration: total }, 0)
    .fromTo($('.titulo'), { x: '6vw' }, { x: celular() ? '-12vw' : '-31vw', duration: total }, 0)
    .fromTo($('.pessoa'), { x: '85vw' }, { x: 0, duration: 120, ease: 'power2.out' }, 65);
  return frase(tl, $('.texto'), 150, total - 95);
}
