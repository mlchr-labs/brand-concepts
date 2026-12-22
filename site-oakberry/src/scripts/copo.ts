import type { CaixaCopo } from '../dados';

/** Silhueta do copo com a cobertura, normalizada (0 a 1): M inicial, depois curvas (C) e retas (L). */
const SILHUETA: ['M' | 'C' | 'L', ...number[]][] = [
  ['M', 0, 0.215],
  ['C', 0, 0.19, 0.05, 0.185, 0.08, 0.18],
  ['C', 0.12, 0.06, 0.3, 0, 0.5, 0],
  ['C', 0.7, 0, 0.88, 0.06, 0.92, 0.18],
  ['C', 0.95, 0.185, 1, 0.19, 1, 0.215],
  ['C', 1, 0.235, 0.96, 0.24, 0.93, 0.245],
  ['L', 0.8, 0.95],
  ['C', 0.79, 0.985, 0.72, 1, 0.5, 1],
  ['C', 0.28, 1, 0.21, 0.985, 0.2, 0.95],
  ['L', 0.07, 0.245],
  ['C', 0.04, 0.24, 0, 0.235, 0, 0.215],
];
/** Maior retângulo útil dentro da silhueta: é ele que precisa cobrir a tela. */
const MIOLO = { x: 0.22, y: 0.16, w: 0.56, h: 0.7 };

interface Ret { x: number; y: number; w: number; h: number }

/** Posição do copo na tela, lida da imagem como ela está agora. */
export function copoNaTela(img: Element, c: CaixaCopo): Ret {
  const r = img.getBoundingClientRect();
  return { x: r.left + c.x * r.width, y: r.top + c.y * r.height, w: c.w * r.width, h: c.h * r.height };
}

/** Recorte em forma de copo: p = 0 cobre o copo original, p = 1 cobre a tela. */
export function recorteCopo(de: Ret, p: number, vw: number, vh: number): string {
  const w1 = Math.max(vw / MIOLO.w, ((vh / MIOLO.h) * de.w) / de.h) * 1.03;
  const h1 = (w1 * de.h) / de.w;
  const ate = { x: vw / 2 - (MIOLO.x + MIOLO.w / 2) * w1, y: vh / 2 - (MIOLO.y + MIOLO.h / 2) * h1 };
  // crescimento exponencial: parece uma aproximação constante de câmera
  const k = Math.pow(w1 / de.w, p);
  const a = (k - 1) / (w1 / de.w - 1);
  const w = de.w * k, h = de.h * k;
  const x = de.x + (ate.x - de.x) * a, y = de.y + (ate.y - de.y) * a;
  const ponto = (v: number, n: number) => (n % 2 ? y + v * h : x + v * w).toFixed(1);
  return `path("${SILHUETA.map(([cmd, ...ns]) => cmd + ns.map(ponto).join(' ')).join('')}Z")`;
}
