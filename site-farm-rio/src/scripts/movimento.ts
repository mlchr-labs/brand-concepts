import { gsap } from 'gsap';
import { preloader } from './preloader';

const raiz = document.documentElement;

/** Modo animado: preloader e entrada da vitrine. A troca de estampa e a sacola não dependem daqui. */
export function movimento() {
  // estado inicial só existe aqui: sem JS ou com movimento reduzido tudo fica visível
  gsap.set('.estagio, .compra > *, .migalhas', { opacity: 0, y: 24 });
  raiz.classList.add('iniciado');

  preloader({
    aoAbrir: () => {
      gsap.to('.migalhas', { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out', clearProps: 'transform,opacity' });
      gsap.to('.estagio', { opacity: 1, y: 0, duration: 1, ease: 'power3.out', delay: 0.05, clearProps: 'transform,opacity' });
      gsap.to('.compra > *', { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out', stagger: 0.07, delay: 0.15, clearProps: 'transform,opacity' });
    },
  });
}
