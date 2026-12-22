import { celular, em, frase, linha } from './util';

export function porDoSol(cena: HTMLElement, total: number) {
  const $ = em(cena);
  const foto = $('.pessoa');
  // só desce o que sobra da foto, para a base nunca descolar do rodapé da tela
  // (altura calculada como no CSS: a cena ainda pode estar oculta e sem medida)
  const altura = Math.max(innerWidth, Math.min(innerWidth * 1.5, innerHeight * 1.1)) / 1.5;
  const final = celular() ? 0 : Math.max(0, altura - innerHeight * 0.8);
  const tl = linha(total)
    .fromTo($('.fundo'), { scale: 1.16 }, { scale: 1.02, duration: total }, 0)
    .fromTo($('.anoitecer'), { opacity: 0 }, { opacity: 0.75, duration: total - 90 }, 90)
    .fromTo($('.titulo'), { yPercent: 6 }, { yPercent: -14, duration: 200 }, 40)
    .fromTo(foto, { y: final + innerHeight * 0.36 }, { y: final, duration: 160, ease: 'power1.out' }, 40);
  return frase(tl, $('.texto'), 140, total - 95);
}
