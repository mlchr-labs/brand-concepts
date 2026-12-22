import { KM_TOTAL } from '../dados';

const NS = 'http://www.w3.org/2000/svg';
const PASSOS = 211;

/** Rota fictícia: desenha conforme o progresso, com marcas de 5 em 5 km. */
export function criarMapa(raiz: HTMLElement) {
  const trilha = raiz.querySelector<SVGPathElement>('[data-m="trilha"]')!;
  const rota = raiz.querySelector<SVGPathElement>('[data-m="rota"]')!;
  const marcador = raiz.querySelector<SVGCircleElement>('[data-m="marcador"]')!;
  const aura = raiz.querySelector<SVGCircleElement>('[data-m="marcador-aura"]')!;
  const marcas = raiz.querySelector<SVGGElement>('[data-m="marcas"]')!;

  const comprimento = trilha.getTotalLength();
  const tabX = new Float32Array(PASSOS + 1);
  const tabY = new Float32Array(PASSOS + 1);
  for (let i = 0; i <= PASSOS; i++) {
    const p = trilha.getPointAtLength((i / PASSOS) * comprimento);
    tabX[i] = p.x;
    tabY[i] = p.y;
  }
  const ponto = (f: number) => {
    const x = Math.min(Math.max(f, 0), 1) * PASSOS;
    const i = Math.min(Math.floor(x), PASSOS - 1);
    const t = x - i;
    return [tabX[i]! + (tabX[i + 1]! - tabX[i]!) * t, tabY[i]! + (tabY[i + 1]! - tabY[i]!) * t] as const;
  };

  // marcas: 5, 10, ... 40, mais largada e chegada
  const criar = (km: number, rotulo: string, destaque = false) => {
    const [x, y] = ponto(km / KM_TOTAL);
    const c = document.createElementNS(NS, 'circle');
    c.setAttribute('cx', x.toFixed(1));
    c.setAttribute('cy', y.toFixed(1));
    c.setAttribute('r', destaque ? '4.5' : '3');
    c.setAttribute('fill', '#0B0D10');
    c.setAttribute('stroke', '#98A2AF');
    c.setAttribute('stroke-width', '1.5');
    const t = document.createElementNS(NS, 'text');
    t.setAttribute('class', 'map-km');
    t.setAttribute('x', (x + 11).toFixed(1));
    t.setAttribute('y', (y + 3.5).toFixed(1));
    t.textContent = rotulo;
    marcas.append(c, t);
  };
  criar(0, 'LARGADA', true);
  for (let km = 5; km <= 40; km += 5) criar(km, String(km));
  criar(KM_TOTAL, '42,195', true);

  let ultimo = -1;
  function atualizar(km: number) {
    const f = Math.min(Math.max(km / KM_TOTAL, 0), 1);
    const chave = Math.round(f * 2000);
    if (chave === ultimo) return;
    ultimo = chave;
    rota.setAttribute('stroke-dashoffset', (100 * (1 - f)).toFixed(2));
    const [x, y] = ponto(f);
    const cx = x.toFixed(1);
    const cy = y.toFixed(1);
    marcador.setAttribute('cx', cx);
    marcador.setAttribute('cy', cy);
    aura.setAttribute('cx', cx);
    aura.setAttribute('cy', cy);
  }
  atualizar(0);
  return { atualizar };
}
