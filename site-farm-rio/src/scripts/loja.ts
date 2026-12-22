import {
  ACESSORIOS, INDISPONIVEIS, QTD_MAX, QTD_MIN, VESTIDO, ehAcessorio, ehEstampa, ehTamanho,
  type Acessorio, type EstampaId, type Tamanho,
} from '../catalogo';

/** Uma linha da sacola. Nome e preço nunca são guardados: saem do catálogo. */
export type Linha =
  | { tipo: 'vestido'; estampa: EstampaId; tamanho: Tamanho; qtd: number }
  | { tipo: 'acessorio'; id: Acessorio['id']; qtd: number };

export const CHAVE_STORAGE = 'farm-rio-demo:sacola:v1';
const LIMITE_LINHAS = 20;

export const chaveDe = (l: Linha) => (l.tipo === 'vestido' ? `v|${l.estampa}|${l.tamanho}` : `a|${l.id}`);

export const precoDe = (l: Linha) =>
  l.tipo === 'vestido' ? VESTIDO.preco : (ACESSORIOS.find((a) => a.id === l.id)?.preco ?? 0);

export const limitar = (n: number) => Math.min(QTD_MAX, Math.max(QTD_MIN, Math.trunc(n)));

export const subtotal = (ls: readonly Linha[]) => ls.reduce((s, l) => s + precoDe(l) * l.qtd, 0);
export const totalItens = (ls: readonly Linha[]) => ls.reduce((s, l) => s + l.qtd, 0);

/** Aceita só o que o catálogo conhece; o resto é descartado. */
export function validar(bruto: unknown): Linha[] {
  if (!Array.isArray(bruto)) return [];
  const vistas = new Set<string>();
  const saida: Linha[] = [];
  for (const x of bruto.slice(0, LIMITE_LINHAS * 2)) {
    if (typeof x !== 'object' || x === null) continue;
    const o = x as Record<string, unknown>;
    const q = o['qtd'];
    if (typeof q !== 'number' || !Number.isFinite(q)) continue;
    const qtd = limitar(q);
    let linha: Linha | null = null;
    if (o['tipo'] === 'vestido' && ehEstampa(o['estampa']) && ehTamanho(o['tamanho']) && !INDISPONIVEIS.includes(o['tamanho'])) {
      linha = { tipo: 'vestido', estampa: o['estampa'], tamanho: o['tamanho'], qtd };
    } else if (o['tipo'] === 'acessorio' && ehAcessorio(o['id'])) {
      linha = { tipo: 'acessorio', id: o['id'], qtd };
    }
    if (!linha) continue;
    const k = chaveDe(linha);
    if (vistas.has(k)) continue;
    vistas.add(k);
    saida.push(linha);
    if (saida.length >= LIMITE_LINHAS) break;
  }
  return saida;
}

export function carregar(): Linha[] {
  try {
    const txt = localStorage.getItem(CHAVE_STORAGE);
    if (txt === null) return [];
    if (txt.length > 20000) throw new Error('grande demais');
    const lido = validar(JSON.parse(txt));
    return lido;
  } catch {
    // JSON quebrado ou storage indisponível: começa do zero e limpa o lixo
    try { localStorage.removeItem(CHAVE_STORAGE); } catch { /* sem storage, segue em memória */ }
    return [];
  }
}

export function salvar(ls: readonly Linha[]) {
  try {
    if (ls.length === 0) localStorage.removeItem(CHAVE_STORAGE);
    else localStorage.setItem(CHAVE_STORAGE, JSON.stringify(ls));
  } catch { /* cota cheia ou modo privado: a sacola vale só nesta aba */ }
}

/** Soma na linha existente (mesmo produto, estampa e tamanho) ou cria uma nova. Devolve se bateu no limite. */
export function somar(ls: Linha[], nova: Linha): { ls: Linha[]; limite: boolean } {
  const k = chaveDe(nova);
  const i = ls.findIndex((l) => chaveDe(l) === k);
  const atual = i >= 0 ? ls[i] : undefined;
  if (!atual) return { ls: [...ls, { ...nova, qtd: limitar(nova.qtd) }], limite: nova.qtd > QTD_MAX };
  const alvo = atual.qtd + nova.qtd;
  const copia = ls.slice();
  copia[i] = { ...atual, qtd: limitar(alvo) };
  return { ls: copia, limite: alvo > QTD_MAX };
}
