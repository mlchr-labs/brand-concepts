import { QTD_MAX, QTD_MIN, ehEstampa, ehTamanho } from '../catalogo';
import { anunciar } from './aviso';
import { q, qa, reduzido } from './dom';
import { prefetch, selecionar } from './galeria';
import type { Sacola } from './sacola';

export function iniciarCompra(sacola: Sacola) {
  const form = q<HTMLFormElement>('[data-form]');
  const grupoTamanho = q<HTMLFieldSetElement>('[data-grupo-tamanho]');
  const erro = q('[data-erro]');
  const valor = q('[data-qtd-valor]');
  const menos = q<HTMLButtonElement>('[data-qtd="-1"]');
  const mais = q<HTMLButtonElement>('[data-qtd="1"]');
  const comprar = q<HTMLButtonElement>('button[type="submit"]', form);
  let qtd = QTD_MIN;

  const pintarQtd = () => {
    valor.textContent = String(qtd);
    menos.disabled = qtd <= QTD_MIN;
    mais.disabled = qtd >= QTD_MAX;
  };
  [menos, mais].forEach((b) => b.addEventListener('click', () => {
    qtd = Math.min(QTD_MAX, Math.max(QTD_MIN, qtd + Number(b.dataset['qtd'])));
    pintarQtd();
  }));

  // estampa: troca animada a partir da amostra clicada
  qa<HTMLElement>('[data-amostra]').forEach((rotulo) => {
    const id = rotulo.dataset['amostra'];
    if (!ehEstampa(id)) return;
    const ir = () => prefetch(id);
    rotulo.addEventListener('pointerenter', ir);
    rotulo.addEventListener('focusin', ir);
    rotulo.addEventListener('touchstart', ir, { passive: true });
    q<HTMLInputElement>('input', rotulo).addEventListener('change', () => {
      void selecionar(id, { origem: q('.bolinha', rotulo) });
    });
  });

  qa<HTMLInputElement>('input[name="tamanho"]').forEach((r) => r.addEventListener('change', () => {
    erro.textContent = '';
    grupoTamanho.classList.remove('invalido');
  }));

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const dados = new FormData(form);
    const tamanho = dados.get('tamanho');
    const estampa = dados.get('estampa');
    if (!ehTamanho(tamanho)) {
      erro.textContent = 'Escolha um tamanho para adicionar à sacola.';
      grupoTamanho.classList.add('invalido');
      grupoTamanho.focus();
      return;
    }
    if (!ehEstampa(estampa)) return;
    sacola.adicionar({ tipo: 'vestido', estampa, tamanho, qtd }, comprar);
    qtd = QTD_MIN;
    pintarQtd();
  });

  const fav = q<HTMLButtonElement>('[data-favoritar]');
  fav.addEventListener('click', () => {
    const ligado = fav.getAttribute('aria-pressed') !== 'true';
    fav.setAttribute('aria-pressed', String(ligado));
    anunciar(ligado ? 'Adicionado aos favoritos.' : 'Removido dos favoritos.');
  });

  // atalho para a tabela de medidas
  q('[data-medidas]').addEventListener('click', (e) => {
    e.preventDefault();
    const d = q<HTMLDetailsElement>('[data-medidas-alvo]');
    d.open = true;
    d.scrollIntoView({ behavior: reduzido() ? 'auto' : 'smooth', block: 'nearest' });
    q('summary', d).focus();
  });

  qa<HTMLButtonElement>('[data-add-acessorio]').forEach((b) => b.addEventListener('click', () => {
    const id = b.dataset['addAcessorio'];
    if (id === 'bolsa' || id === 'sandalia' || id === 'brinco') sacola.adicionar({ tipo: 'acessorio', id, qtd: 1 }, b);
  }));

  pintarQtd();
}
