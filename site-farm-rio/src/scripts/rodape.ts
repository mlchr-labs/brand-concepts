import { qa, reduzido } from './dom';

/**
 * Colunas do rodapé: no mobile viram acordeões; no desktop ficam abertas e o título volta a ser texto puro.
 * Sem JS tudo fica empilhado e visível (o HTML já nasce assim).
 */
function montarColunas() {
  const mobile = matchMedia('(max-width: 899px)');
  const titulos = qa<HTMLElement>('[data-coluna-titulo]');

  const aplicar = () => {
    titulos.forEach((h) => {
      const lista = h.nextElementSibling as HTMLElement | null;
      if (!lista) return;
      const botao = h.querySelector('button');
      if (mobile.matches && !botao) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'coluna-botao';
        b.setAttribute('aria-expanded', 'false');
        b.setAttribute('aria-controls', lista.id);
        b.append(...Array.from(h.childNodes));
        h.append(b);
        lista.hidden = true;
        b.addEventListener('click', () => {
          const abrir = b.getAttribute('aria-expanded') !== 'true';
          b.setAttribute('aria-expanded', String(abrir));
          lista.hidden = !abrir;
        });
      } else if (!mobile.matches && botao) {
        h.append(...Array.from(botao.childNodes));
        botao.remove();
        lista.hidden = false;
      }
    });
  };
  aplicar();
  mobile.addEventListener('change', aplicar);
}

/** "Topo": rola suave (ou direto, com movimento reduzido) e devolve o foco ao início da página. */
function montarTopo() {
  qa<HTMLAnchorElement>('[data-topo]').forEach((a) => {
    a.addEventListener('click', (e) => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: reduzido() ? 'auto' : 'smooth' });
      document.querySelector<HTMLElement>('.marca')?.focus({ preventScroll: true });
    });
  });
}

export function iniciarRodape() {
  montarColunas();
  montarTopo();
}
