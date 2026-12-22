/** Busca obrigatória: se o elemento não existe, o erro aparece cedo e com o seletor. */
export function q<T extends Element = HTMLElement>(sel: string, raiz: ParentNode = document): T {
  const el = raiz.querySelector<T>(sel);
  if (!el) throw new Error(`Elemento não encontrado: ${sel}`);
  return el;
}

export const qa = <T extends Element = HTMLElement>(sel: string, raiz: ParentNode = document) =>
  Array.from(raiz.querySelectorAll<T>(sel));

/** Cria elemento só com textContent: nada de HTML montado a partir de dados. */
export function el<K extends keyof HTMLElementTagNameMap>(tag: K, classe?: string, texto?: string): HTMLElementTagNameMap[K] {
  const n = document.createElement(tag);
  if (classe) n.className = classe;
  if (texto !== undefined) n.textContent = texto;
  return n;
}

export const reduzido = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
