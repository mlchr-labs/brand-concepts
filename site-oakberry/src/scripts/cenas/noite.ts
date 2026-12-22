import { em, frase, linha } from './util';

const FECHADO_EM_CIMA = 'inset(100% 0% 0% 0%)';
const ABERTO = 'inset(0% 0% 0% 0%)';
const FECHADO_EMBAIXO = 'inset(0% 0% 100% 0%)';

export function noite(cena: HTMLElement, total: number) {
  const $ = em(cena);
  const copos = [...cena.querySelectorAll<HTMLElement>('.copo')];
  const nomes = [...cena.querySelectorAll<HTMLElement>('.sabores li')];
  const trocas = [175, 250];

  const tl = linha(total)
    .fromTo($('.fundo'), { scale: 1.14 }, { scale: 1, duration: total }, 0)
    .fromTo($('.titulo'), { yPercent: 30 }, { yPercent: 0, duration: 120 }, 30)
    .fromTo($('.copos'), { y: '95vh' }, { y: 0, duration: 95, ease: 'power2.out' }, 45);
  frase(tl, $('.texto'), 110);

  // o próximo sabor "enche" o copo de baixo para cima
  trocas.forEach((t, i) => {
    const opcoes = { duration: 36, ease: 'sine.inOut', immediateRender: false };
    tl.fromTo(copos[i], { clipPath: ABERTO }, { clipPath: FECHADO_EMBAIXO, ...opcoes }, t)
      .fromTo(copos[i + 1], { clipPath: FECHADO_EM_CIMA }, { clipPath: ABERTO, ...opcoes }, t);
  });

  const marcar = () => {
    const atual = trocas.filter((t) => tl.time() >= t + 18).length;
    nomes.forEach((n, i) => {
      n.classList.toggle('ativo', i === atual);
      n.querySelector('button')?.setAttribute('aria-pressed', String(i === atual));
    });
  };
  tl.eventCallback('onUpdate', marcar);
  marcar();
  return tl;
}
