import { q, qa } from './dom';

let timer = 0;

/** Aviso discreto, anunciado por leitor de tela (a região já existe no HTML). */
export function toast(msg: string, ms = 3800) {
  const t = q('[data-toast]');
  window.clearTimeout(timer);
  t.textContent = msg;
  // reflow para a transição rodar de novo
  void t.offsetWidth;
  t.classList.add('visivel');
  timer = window.setTimeout(() => {
    t.classList.remove('visivel');
    window.setTimeout(() => { if (!t.classList.contains('visivel')) t.textContent = ''; }, 350);
  }, ms);
}

/** Anuncia para leitor de tela sem mostrar nada. */
export function anunciar(msg: string) {
  const a = q('[data-anuncio]');
  a.textContent = '';
  window.setTimeout(() => { a.textContent = msg; }, 60);
}

const MSG_DEMO = 'Esta é uma loja de demonstração e, por enquanto, só este vestido mora aqui.';

/** Links do menu, migalhas e busca: focáveis, mas só avisam que é demonstração. */
export function iniciarDemo() {
  qa<HTMLAnchorElement>('[data-demo]').forEach((a) => {
    a.addEventListener('click', (e) => { e.preventDefault(); toast(MSG_DEMO); });
  });
  qa('[data-demo-btn]').forEach((b) => b.addEventListener('click', () => toast('A busca não funciona nesta demonstração.')));
  q<HTMLFormElement>('[data-busca]').addEventListener('submit', (e) => {
    e.preventDefault();
    toast('A busca não funciona nesta demonstração.');
  });
}
