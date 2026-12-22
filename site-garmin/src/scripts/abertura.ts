import { gsap } from './rolagem';

/** Entrada do hero: marca, texto, botão e o relógio (o mesmo da prova). */
export function abertura() {
  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
  tl.fromTo('.vivo .relogio', { opacity: 0, scale: 0.94 }, { opacity: 1, scale: 1, duration: 1.4 })
    .fromTo('.abertura .marca', { opacity: 0, y: -10 }, { opacity: 1, y: 0, duration: 0.8 }, 0.15)
    .fromTo('.abertura .sobretitulo', { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.7 }, 0.3)
    .fromTo('.abertura h1', { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.9 }, 0.4)
    .fromTo('.abertura-linha', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.8 }, 0.65)
    .fromTo('.largar', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.8 }, 0.85)
    .fromTo('.largar-dica', { opacity: 0 }, { opacity: 1, duration: 0.8 }, 1.1);
}
