import { gsap, ScrollTrigger } from './rolagem';

/** Parallax leve na foto e entrada do título. Só roda no modo animado. */
export function essenciais() {
  const secao = document.querySelector<HTMLElement>('.essenciais');
  if (!secao) return;
  const foto = secao.querySelector<HTMLElement>('.ess-fundo');
  const titulo = secao.querySelector<HTMLElement>('.ess-titulo');

  if (foto) {
    gsap.fromTo(
      foto,
      { yPercent: -7 },
      { yPercent: 7, ease: 'none', scrollTrigger: { trigger: secao, start: 'top bottom', end: 'bottom top', scrub: true } },
    );
  }
  if (titulo) {
    gsap.fromTo(
      titulo,
      { opacity: 0, y: 36 },
      { opacity: 1, y: 0, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: secao, start: 'top 55%', once: true } },
    );
  }
  ScrollTrigger.refresh();
}
