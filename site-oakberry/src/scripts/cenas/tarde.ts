import { celular, em, frase, linha } from './util';

export function tarde(cena: HTMLElement, total: number) {
  const $ = em(cena);
  const passos = 8;
  const tl = linha(total)
    .fromTo($('.fundo'), { scale: 1.02 }, { scale: 1.14, duration: total }, 0)
    .fromTo($('.titulo'), { x: '-5vw' }, { x: '5vw', duration: total }, 0)
    .fromTo($('.pessoa-area'), { x: celular() ? '30vw' : '26vw' }, { x: celular() ? '-4vw' : '-8vw', duration: total }, 0)
    .fromTo($('.pessoa'), { y: 0 }, { y: '1.4vh', duration: total / passos, repeat: passos - 1, yoyo: true, ease: 'sine.inOut' }, 0);
  // as árvores das bordas passam mais rápido que o fim da rua
  if (!celular()) tl.fromTo($('.bordas .fundo'), { scale: 1.02 }, { scale: 1.26, duration: total }, 0);
  return frase(tl, $('.texto'), 130, total - 95);
}
