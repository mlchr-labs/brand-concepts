import { iniciarRolagem } from './rolagem';
import { abertura } from './abertura';
import { preloader } from './preloader';
import { prova } from './prova';
import { essenciais } from './essenciais';
import { personalizar } from './personalizar';

const raiz = document.documentElement;

// o kit funciona com ou sem movimento reduzido
personalizar();

if (raiz.classList.contains('animado')) {
  const lenis = iniciarRolagem();
  const controle = prova(lenis);
  essenciais(); // depois da prova, para o pin já estar medido

  document.querySelector<HTMLAnchorElement>('.largar')?.addEventListener('click', (e) => {
    e.preventDefault();
    controle?.irParaLargada();
  });
  raiz.classList.add('iniciado');
  // a abertura só dispara quando o preloader termina de carregar o que é crítico
  preloader({ lenis, aoAbrir: abertura });
} else {
  document.querySelector('[data-preloader]')?.remove();
}
