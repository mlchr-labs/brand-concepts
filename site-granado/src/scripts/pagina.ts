import { iniciarRolagem, ScrollTrigger } from './rolagem';
import { abertura } from './abertura';
import { linha } from './linha';
import { preloader } from './preloader';

const raiz = document.documentElement;

if (raiz.classList.contains('animado')) {
  const lenis = iniciarRolagem();
  lenis.stop(); // rolagem travada enquanto o preloader está na tela
  const entrada = abertura();
  linha(lenis);

  // seta "role": desliza até a linha do tempo
  document.querySelector<HTMLAnchorElement>('.rolar')?.addEventListener('click', (e) => {
    e.preventDefault();
    lenis.scrollTo('#linha', { duration: 1.4 });
  });
  raiz.classList.add('iniciado');

  preloader()
    .catch(() => document.getElementById('preloader')?.remove())
    .finally(() => {
      raiz.classList.remove('carregando');
      lenis.start();
      ScrollTrigger.refresh();
      entrada.iniciar();
    });
} else {
  // sem modo animado, o preloader não tem função
  document.getElementById('preloader')?.remove();
}
