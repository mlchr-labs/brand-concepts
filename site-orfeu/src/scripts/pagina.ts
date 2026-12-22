import { iniciarCalculadora } from './calculadora';
import { iniciarTrilha } from './trilha';

const raiz = document.documentElement;

// o que não depende de movimento roda sempre
iniciarCalculadora();
iniciarTrilha();

// GSAP, Lenis e preloader só entram no modo animado
if (raiz.classList.contains('animado')) {
  void import('./movimento').then((m) => m.movimento());
}
