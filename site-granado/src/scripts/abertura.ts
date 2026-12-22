import { gsap, ScrollTrigger } from './rolagem';

/** Entrada do texto e leve afastamento da foto ao rolar. A entrada fica pausada até `iniciar()`. */
export function abertura() {
  const secao = document.querySelector<HTMLElement>('#abertura')!;
  const itens = secao.querySelectorAll('[data-entra]');
  const foto = secao.querySelector('.abertura-fundo')!;
  const ornamento = secao.querySelector('.ornamento');

  const tl = gsap.timeline({ defaults: { ease: 'power2.out' }, delay: 0.15, paused: true });
  tl.to(itens, { opacity: 1, y: 0, duration: 1.1, stagger: 0.18 });
  if (ornamento) tl.fromTo(ornamento, { scaleX: 0.4, opacity: 0 }, { scaleX: 1, opacity: 1, duration: 1 }, 0.3);

  gsap.fromTo(foto, { scale: 1.06 }, {
    scale: 1.16, yPercent: 8, ease: 'none',
    scrollTrigger: { trigger: secao, start: 'top top', end: 'bottom top', scrub: true },
  });
  return {
    iniciar: () => { tl.play(); },
    limpar: () => { tl.kill(); ScrollTrigger.getAll().forEach((s) => { if (s.trigger === secao) s.kill(); }); },
  };
}
