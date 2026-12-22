import { celular, em, frase, linha } from './util';

export function amanhecer(cena: HTMLElement, total: number) {
  const $ = em(cena);
  const tl = linha(total)
    .fromTo($('.madrugada'), { opacity: 0.7 }, { opacity: 0, duration: 150 }, 50)
    .fromTo($('.sol'), { y: '24vh', opacity: 0.2 }, { y: '-6vh', opacity: 1, duration: 170 }, 40)
    .fromTo($('.fundo'), { scale: 1.14, yPercent: 4 }, { scale: 1.04, yPercent: 0, duration: total }, 0)
    .fromTo($('.titulo'), { yPercent: 20 }, { yPercent: celular() ? 0 : -6, duration: 170 }, 30)
    .fromTo($('.pessoa'), { y: celular() ? '13vh' : '34vh' }, { y: celular() ? 0 : '15vh', duration: 150, ease: 'power1.out' }, 30);
  return frase(tl, $('.texto'), 120, total - 95);
}
