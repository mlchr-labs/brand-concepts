import {
  ACESSORIOS, FRETE_GRATIS_META, INFO_ESTAMPAS, QTD_MAX, QTD_MIN, VESTIDO, moeda,
  type Acessorio, type EstampaId,
} from '../catalogo';
import { anunciar, toast } from './aviso';
import { el, q, qa } from './dom';
import { carregar, chaveDe, limitar, precoDe, salvar, somar, subtotal, totalItens, validar, CHAVE_STORAGE, type Linha } from './loja';

type Miniaturas = { vestido: Partial<Record<EstampaId, string>>; acessorio: Partial<Record<Acessorio['id'], string>> };

/** As miniaturas vêm do JSON gerado no build. Só caminhos do próprio site são aceitos. */
function lerMiniaturas(): Miniaturas {
  const vazio: Miniaturas = { vestido: {}, acessorio: {} };
  try {
    const bruto: unknown = JSON.parse(q('#dados-loja').textContent ?? '{}');
    if (typeof bruto !== 'object' || bruto === null) return vazio;
    const o = bruto as Record<string, unknown>;
    const limpa = (x: unknown) => Object.fromEntries(
      Object.entries(typeof x === 'object' && x !== null ? x : {}).filter(([, v]) => typeof v === 'string' && v.startsWith('/') && !v.startsWith('//')),
    ) as Record<string, string>;
    return { vestido: limpa(o['vestido']), acessorio: limpa(o['acessorio']) };
  } catch { return vazio; }
}

const FOCAVEIS = 'a[href], button:not(:disabled), input:not(:disabled), select, textarea, [tabindex]:not([tabindex="-1"])';

export interface Sacola {
  adicionar(linha: Linha, gatilho?: HTMLElement | null): void;
  abrir(gatilho?: HTMLElement | null): void;
  aberta(): boolean;
}

export function iniciarSacola(): Sacola {
  const minis = lerMiniaturas();
  const raiz = document.documentElement;
  const gaveta = q('[data-gaveta]');
  const painel = q('[data-painel]');
  const itensUl = q('[data-itens]');
  const vazio = q('[data-vazio]');
  const rodape = q('[data-rodape-sacola]');
  const subtotalEl = q('[data-subtotal]');
  const frete = q('[data-frete]');
  const freteTexto = q('[data-frete-texto]');
  const freteBarra = q('[data-frete-barra]');
  const desfazer = q('[data-desfazer]');
  const desfazerTexto = q('[data-desfazer-texto]');
  const desfazerBtn = q<HTMLButtonElement>('[data-desfazer-btn]');
  const contagemPainel = q('[data-painel-contagem]');
  const vistaSacola = q('[data-vista-sacola]');
  const vistaDemo = q('[data-vista-demo]');
  const botaoSacola = q<HTMLButtonElement>('[data-abrir-sacola]');
  const selo = q('[data-selo]');
  const fundo = qa('[data-fundo]');
  const btnFinalizar = q<HTMLButtonElement>('[data-finalizar]');

  let linhas: Linha[] = carregar();
  let gatilho: HTMLElement | null = null;
  let estaAberta = false;
  let removido: { linha: Linha; indice: number } | null = null;
  let timerDesfazer = 0;

  const nomeDe = (l: Linha) => (l.tipo === 'vestido' ? VESTIDO.nome : (ACESSORIOS.find((a) => a.id === l.id)?.nome ?? ''));
  const detalheDe = (l: Linha) =>
    l.tipo === 'vestido'
      ? `Estampa ${INFO_ESTAMPAS[l.estampa].nome} · Tam. ${l.tamanho}`
      : (ACESSORIOS.find((a) => a.id === l.id)?.detalhe ?? '');
  const miniDe = (l: Linha) => (l.tipo === 'vestido' ? minis.vestido[l.estampa] : minis.acessorio[l.id]);
  const rotuloItens = (n: number) => `${n} ${n === 1 ? 'item' : 'itens'}`;

  function persistir() { salvar(linhas); }

  function pintarSelo(pulsar = false) {
    const n = totalItens(linhas);
    selo.textContent = String(n);
    selo.hidden = n === 0;
    botaoSacola.setAttribute('aria-label', n === 0 ? 'Abrir sacola, vazia' : `Abrir sacola, ${rotuloItens(n)}`);
    contagemPainel.textContent = n > 0 ? `(${rotuloItens(n)})` : '';
    if (pulsar) {
      selo.classList.remove('pulo');
      void selo.offsetWidth;
      selo.classList.add('pulo');
    }
  }

  function construirItem(l: Linha): HTMLLIElement {
    const k = chaveDe(l);
    const li = el('li', 'item');
    li.dataset['chave'] = k;

    const foto = el('div', 'item-foto');
    const src = miniDe(l);
    if (src) {
      const img = el('img');
      img.src = src; img.alt = ''; img.width = 76; img.height = 114; img.decoding = 'async';
      foto.append(img);
    }

    const info = el('div', 'item-info');
    info.append(el('p', 'item-nome', nomeDe(l)), el('p', 'item-det', detalheDe(l)), el('p', 'item-preco', moeda(precoDe(l) * l.qtd)));

    const acoes = el('div', 'item-acoes');
    const grupo = el('div', 'item-qtd');
    grupo.setAttribute('role', 'group');
    grupo.setAttribute('aria-label', `Quantidade de ${nomeDe(l)}, ${detalheDe(l)}`);
    const menos = el('button'); menos.type = 'button'; menos.dataset['acao'] = 'menos';
    menos.setAttribute('aria-label', 'Diminuir quantidade'); menos.disabled = l.qtd <= QTD_MIN; menos.append(icone('M5 12h14'));
    const valor = el('output', undefined, String(l.qtd));
    const mais = el('button'); mais.type = 'button'; mais.dataset['acao'] = 'mais';
    mais.setAttribute('aria-label', 'Aumentar quantidade'); mais.disabled = l.qtd >= QTD_MAX; mais.append(icone('M12 5v14M5 12h14'));
    grupo.append(menos, valor, mais);

    const rem = el('button', 'item-remover'); rem.type = 'button'; rem.dataset['acao'] = 'remover';
    rem.setAttribute('aria-label', `Remover ${nomeDe(l)}, ${detalheDe(l)}`);
    rem.append(icone('M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12'), document.createTextNode('Remover'));
    acoes.append(grupo, rem);
    info.append(acoes);
    li.append(foto, info);
    return li;
  }

  function icone(d: string): SVGSVGElement {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('class', 'icone'); svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true'); svg.setAttribute('focusable', 'false');
    const p = document.createElementNS(ns, 'path');
    p.setAttribute('d', d);
    svg.append(p);
    return svg;
  }

  function renderizar(foco?: { chave: string; acao: string } | 'cta') {
    pintarSelo();
    itensUl.replaceChildren(...linhas.map(construirItem));
    const vazioAgora = linhas.length === 0;
    vazio.hidden = !vazioAgora;
    rodape.hidden = vazioAgora;
    itensUl.hidden = vazioAgora;

    const total = subtotal(linhas);
    subtotalEl.textContent = moeda(total);
    frete.hidden = vazioAgora;
    if (!vazioAgora) {
      const pct = Math.min(100, Math.round((total / FRETE_GRATIS_META) * 100));
      freteBarra.setAttribute('aria-valuenow', String(pct));
      const barra = q('i', freteBarra);
      barra.style.transform = `scaleX(${pct / 100})`;
      freteTexto.textContent = total >= FRETE_GRATIS_META
        ? 'Oba, você ganhou frete grátis (valor mínimo ilustrativo).'
        : `Faltam só ${moeda(FRETE_GRATIS_META - total)} para ganhar frete grátis (valor mínimo ilustrativo).`;
    }

    if (foco === 'cta') q<HTMLElement>('[data-fechar-sacola].comprar', vazio).focus();
    else if (foco) {
      const alvo = qa<HTMLElement>(`[data-chave]`, itensUl).find((n) => n.dataset['chave'] === foco.chave);
      const btn = alvo?.querySelector<HTMLButtonElement>(`[data-acao="${foco.acao}"]`);
      if (btn && !btn.disabled) btn.focus();
      else (alvo?.querySelector<HTMLButtonElement>('[data-acao="remover"]') ?? painel).focus();
    }
  }

  function esconderDesfazer() {
    window.clearTimeout(timerDesfazer);
    desfazer.hidden = true;
    removido = null;
  }

  function abrir(g?: HTMLElement | null) {
    if (estaAberta) return;
    gatilho = g ?? (document.activeElement instanceof HTMLElement ? document.activeElement : botaoSacola);
    estaAberta = true;
    mostrarVista('sacola');
    gaveta.inert = false;
    gaveta.classList.add('aberta');
    raiz.classList.add('travado');
    fundo.forEach((n) => { n.inert = true; });
    painel.focus();
  }

  function fechar() {
    if (!estaAberta) return;
    estaAberta = false;
    esconderDesfazer();
    gaveta.classList.remove('aberta');
    gaveta.inert = true;
    raiz.classList.remove('travado');
    fundo.forEach((n) => { n.inert = false; });
    const volta = gatilho && gatilho.isConnected && !(gatilho as HTMLButtonElement).disabled ? gatilho : botaoSacola;
    volta.focus({ preventScroll: true });
    gatilho = null;
  }

  function mostrarVista(v: 'sacola' | 'demo') {
    vistaSacola.hidden = v !== 'sacola';
    vistaDemo.hidden = v !== 'demo';
  }

  function adicionar(linha: Linha, g?: HTMLElement | null) {
    const r = somar(linhas, linha);
    linhas = r.ls;
    persistir();
    const nome = `${nomeDe(linha)}, ${detalheDe(linha)}`;
    esconderDesfazer();
    renderizar();
    pintarSelo(true);
    abrir(g);
    anunciar(`Item adicionado à sacola: ${nome}. Total de ${rotuloItens(totalItens(linhas))} na sacola.${r.limite ? ` O limite é de ${QTD_MAX} unidades por item.` : ''}`);
    if (r.limite) toast(`Nesta demonstração, cada item vai até ${QTD_MAX} unidades.`);
  }

  // ---- eventos do painel ----
  itensUl.addEventListener('click', (e) => {
    const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('button[data-acao]');
    const li = btn?.closest<HTMLElement>('[data-chave]');
    if (!btn || !li) return;
    const chave = li.dataset['chave'] ?? '';
    const i = linhas.findIndex((l) => chaveDe(l) === chave);
    const l = linhas[i];
    if (i < 0 || !l) return;
    const acao = btn.dataset['acao'] ?? '';
    if (acao === 'mais' || acao === 'menos') {
      const qtd = limitar(l.qtd + (acao === 'mais' ? 1 : -1));
      linhas = linhas.map((x, k) => (k === i ? { ...x, qtd } : x));
      persistir();
      renderizar({ chave, acao });
      anunciar(`Quantidade de ${nomeDe(l)} alterada para ${qtd}. Subtotal de ${moeda(subtotal(linhas))}.`);
    } else if (acao === 'remover') {
      linhas = linhas.filter((_, k) => k !== i);
      persistir();
      removido = { linha: l, indice: i };
      renderizar();
      desfazerTexto.textContent = `Você removeu ${nomeDe(l)}.`;
      desfazer.hidden = false;
      window.clearTimeout(timerDesfazer);
      timerDesfazer = window.setTimeout(esconderDesfazer, 7000);
      desfazerBtn.focus();
    }
  });

  desfazerBtn.addEventListener('click', () => {
    if (!removido) return;
    const { linha, indice } = removido;
    const r = somar(linhas, linha);
    // volta para a posição de antes quando a linha ainda não existe
    if (!linhas.some((x) => chaveDe(x) === chaveDe(linha))) {
      const copia = linhas.slice();
      copia.splice(Math.min(indice, copia.length), 0, linha);
      linhas = copia;
    } else linhas = r.ls;
    persistir();
    esconderDesfazer();
    renderizar({ chave: chaveDe(linha), acao: 'remover' });
    anunciar(`${nomeDe(linha)} voltou para a sacola.`);
  });

  qa('[data-fechar-sacola]').forEach((n) => n.addEventListener('click', fechar));
  botaoSacola.addEventListener('click', () => abrir(botaoSacola));

  btnFinalizar.addEventListener('click', () => {
    mostrarVista('demo');
    q('[data-demo-titulo]').focus();
  });
  q('[data-demo-voltar]').addEventListener('click', () => {
    mostrarVista('sacola');
    btnFinalizar.focus();
  });
  q('[data-demo-esvaziar]').addEventListener('click', () => {
    linhas = [];
    persistir();
    esconderDesfazer();
    mostrarVista('sacola');
    renderizar('cta');
    anunciar('A sacola foi esvaziada.');
  });

  // Esc e trap de foco
  document.addEventListener('keydown', (e) => {
    if (!estaAberta) return;
    if (e.key === 'Escape') { e.preventDefault(); fechar(); return; }
    if (e.key !== 'Tab') return;
    const lista = qa<HTMLElement>(FOCAVEIS, painel).filter((n) => n.offsetParent !== null || n === document.activeElement);
    const primeiro = lista[0];
    const ultimo = lista[lista.length - 1];
    if (!primeiro || !ultimo) { e.preventDefault(); painel.focus(); return; }
    const ativo = document.activeElement;
    if (e.shiftKey && (ativo === primeiro || ativo === painel)) { e.preventDefault(); ultimo.focus(); }
    else if (!e.shiftKey && ativo === ultimo) { e.preventDefault(); primeiro.focus(); }
    else if (!painel.contains(ativo)) { e.preventDefault(); primeiro.focus(); }
  });
  document.addEventListener('focusin', (e) => {
    if (estaAberta && !painel.contains(e.target as Node)) painel.focus();
  });

  // outra aba mexeu na sacola
  window.addEventListener('storage', (e) => {
    if (e.key !== CHAVE_STORAGE) return;
    try { linhas = e.newValue ? validar(JSON.parse(e.newValue)) : []; } catch { linhas = []; }
    renderizar();
  });

  renderizar();
  return { adicionar, abrir, aberta: () => estaAberta };
}

