import { iniciarRolagem, gsap, ScrollTrigger } from './rolagem';
import { preloader } from './preloader';
import { definirRolagem } from './trilha';

const raiz = document.documentElement;

/** Modo animado: rolagem suave, entradas, fotos com paralaxe leve e preloader. */
export function movimento() {
  // rolagem parada enquanto o preloader está na tela
  const lenis = iniciarRolagem();
  lenis.stop();
  definirRolagem((alvo) => lenis.scrollTo(alvo, { duration: 1.3 }));

  // estados iniciais: só existem aqui, então sem JS ou com movimento reduzido tudo fica visível
  gsap.set('.entra-topo', { opacity: 0, y: 32 });
  gsap.set('.entra', { opacity: 0, y: 28 });
  gsap.set('[data-aroma], [data-sugestao], [data-crit]', { opacity: 0, y: 22 });

  gsap.utils.toArray<HTMLElement>('.entra').forEach((el) => {
    gsap.to(el, {
      opacity: 1, y: 0, duration: 1, ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 90%', once: true },
    });
  });

  // listas entram um item por vez
  ['[data-aroma]', '[data-sugestao]', '[data-crit]'].forEach((sel) => {
    ScrollTrigger.batch(sel, {
      start: 'top 92%', once: true,
      onEnter: (lote) => gsap.to(lote, { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out', stagger: 0.12 }),
    });
  });

  // fotos: abrem de cima para baixo ao entrar
  gsap.utils.toArray<HTMLElement>('[data-foto]').forEach((m) => {
    gsap.fromTo(m, { clipPath: 'inset(0 0 16% 0 round 14px)' }, {
      clipPath: 'inset(0 0 0% 0 round 14px)', duration: 1.3, ease: 'power3.out',
      scrollTrigger: { trigger: m, start: 'top 88%', once: true },
    });
  });

  // ficha de prova: as escalas se preenchem ao entrar
  const ficha = document.querySelector<HTMLElement>('[data-ficha]');
  if (ficha) {
    gsap.from(ficha.querySelectorAll('.escala i'), {
      scaleX: 0, transformOrigin: '0 50%', duration: 0.7, ease: 'power2.out', stagger: 0.05, delay: 0.25,
      scrollTrigger: { trigger: ficha, start: 'top 80%', once: true },
    });
  }

  // paralaxe só em tela larga; no celular a rolagem fica simples
  const mm = gsap.matchMedia();
  mm.add('(min-width: 900px)', () => {
    gsap.utils.toArray<HTMLElement>('[data-foto]').forEach((m) => {
      const img = m.querySelector('img');
      if (!img) return;
      gsap.fromTo(img, { yPercent: -5, scale: 1.14 }, {
        yPercent: 5, scale: 1.14, ease: 'none',
        scrollTrigger: { trigger: m, start: 'top bottom', end: 'bottom top', scrub: true },
      });
    });
    gsap.to('[data-pacote]', {
      yPercent: -5, ease: 'none',
      scrollTrigger: { trigger: '#topo', start: 'top top', end: 'bottom top', scrub: true },
    });
  });

  const recalcular = () => ScrollTrigger.refresh();
  window.addEventListener('load', recalcular);
  void document.fonts.ready.then(recalcular);
  raiz.classList.add('iniciado');

  preloader({
    lenis,
    aoAbrir: () => {
      gsap.to('.entra-topo', { opacity: 1, y: 0, duration: 1.1, ease: 'power3.out', stagger: 0.12 });
    },
  });
}
