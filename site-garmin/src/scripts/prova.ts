import { KM_TOTAL, ROLAGEM_UNIDADES, TRECHOS, fmtKm, kmDaFracao, leituraEm } from '../dados';
import type Lenis from 'lenis';
import { ScrollTrigger } from './rolagem';
import { criarMapa } from './mapa';
import { criarMostrador } from './mostrador';

const clamp = (v: number, a = 0, b = 1) => Math.min(Math.max(v, a), b);

// parte da rolagem que mede a corrida; o resto é o resumo no mostrador
const FIM_CORRIDA = 0.9;
// altura de tela por unidade de rolagem (1 unidade = 1 km de peso 1)
const VH_POR_UNIDADE = 0.19;

/** Seção pinada: o scroll vertical é a distância de 0 a 42,195 km. */
export function prova(lenis: Lenis) {
  const jornada = document.querySelector<HTMLElement>('.jornada');
  const secao = document.querySelector<HTMLElement>('#prova');
  const palco = secao?.querySelector<HTMLElement>('.palco');
  const svg = secao?.querySelector<SVGSVGElement>('.vivo .mostrador');
  const mapaEl = secao?.querySelector<HTMLElement>('[data-mapa]');
  if (!jornada || !secao || !palco || !svg || !mapaEl) return;

  const cenas = TRECHOS.map((t) => secao.querySelector<HTMLElement>(`[data-trecho="${t.id}"] .cena`)!);
  const textos = TRECHOS.map((t) => secao.querySelector<HTMLElement>(`[data-trecho="${t.id}"] .texto`)!);
  const calor = secao.querySelector<HTMLElement>('.calor')!;
  const barraKm = secao.querySelector<HTMLElement>('[data-m="barra-km"]')!;
  const barraFill = secao.querySelector<HTMLElement>('[data-m="barra-fill"]')!;
  const heroTexto = jornada.querySelector<HTMLElement>('.abertura-texto')!;
  const heroFundo = jornada.querySelector<HTMLElement>('.hero-fundo')!;
  const largar = jornada.querySelector<HTMLElement>('.largar')!;
  const relogio = secao.querySelector<HTMLElement>('.vivo .relogio')!;
  const notaEl = secao.querySelector<HTMLElement>('.nota')!;
  const anuncio = secao.querySelector<HTMLElement>('[data-anuncio]')!;

  const mostrador = criarMostrador(svg, palco.dataset.resumoAria ?? '');
  const mapaCaixa: HTMLElement = mapaEl;
  const mapa = criarMapa(mapaEl);
  const barraEl = secao.querySelector<HTMLElement>('.barra')!;
  const compacto = matchMedia('(max-width: 899px), (max-height: 560px)');

  // ---- relógio: do tamanho/posição do hero para o da prova (um só elemento)
  interface Pose { rw: number; cx: number; cy: number }
  let poseA: Pose = { rw: 600, cx: 800, cy: 450 };
  let poseB: Pose = { rw: 800, cx: 720, cy: 450 };
  function medirPoses() {
    const W = window.innerWidth;
    const H = window.innerHeight;
    if (compacto.matches) {
      const rwB = Math.min(1.2 * W, 0.66 * H);
      poseB = { rw: rwB, cx: W / 2, cy: 60 + rwB * 0.356 };
      const rwA = Math.min(W, 0.46 * H);
      const meio = rwA * 0.356;
      const abaixoTexto = heroTexto.offsetHeight + meio + 18;
      poseA = { rw: rwA, cx: W / 2, cy: Math.min(Math.max(abaixoTexto, H * 0.64), H - meio - 12) };
    } else {
      const rwB = Math.min(1.06 * H, 0.6 * W);
      poseB = { rw: rwB, cx: W / 2, cy: H / 2 };
      poseA = { rw: Math.min(0.86 * H, 0.46 * W), cx: W * 0.72, cy: H / 2 };
    }
  }
  let chavePose = '';
  function posicionar(h: number) {
    const e = h * h * (3 - 2 * h);
    const m = (a: number, b: number) => a + (b - a) * e;
    const rw = m(poseA.rw, poseB.rw);
    const cx = m(poseA.cx, poseB.cx);
    const cy = m(poseA.cy, poseB.cy);
    const chave = `${rw.toFixed(1)}|${cx.toFixed(1)}|${cy.toFixed(1)}`;
    if (chave === chavePose) return;
    chavePose = chave;
    relogio.style.setProperty('--rw', `${rw.toFixed(1)}px`);
    relogio.style.setProperty('--cx', `${cx.toFixed(1)}px`);
    relogio.style.setProperty('--cy', `${cy.toFixed(1)}px`);
  }

  // distâncias: primeiro a transição do hero, depois a prova
  let introPx = 0;
  let totalPx = 1;
  function medirRolagem() {
    const vh = window.innerHeight;
    introPx = Math.round(vh * 0.9);
    totalPx = introPx + Math.round((vh * ROLAGEM_UNIDADES * VH_POR_UNIDADE) / FIM_CORRIDA);
  }
  medirRolagem();

  const opac = new Map<HTMLElement, string>();
  const definir = (el: HTMLElement, o: number, y = 0) => {
    const v = o.toFixed(3);
    const chave = `${v}|${y.toFixed(1)}`;
    if (opac.get(el) === chave) return;
    opac.set(el, chave);
    el.style.opacity = v;
    el.style.transform = y ? `translate3d(0,${y.toFixed(1)}px,0)` : '';
  };

  let trechoAtual = -1;
  let textoBarra = '';

  let heroInerte = false;
  function atualizar(ft: number) {
    const introFrac = introPx / totalPx;
    const h = clamp(ft / introFrac);
    const f = clamp((ft - introFrac) / (1 - introFrac));
    const hf = clamp((h - 0.55) / 0.4);
    posicionar(h);
    definir(heroTexto, 1 - clamp(h / 0.45), -h * 30);
    definir(heroFundo, 1 - clamp((h - 0.1) / 0.8));
    definir(mapaCaixa, hf);
    definir(barraEl, hf);
    definir(notaEl, hf);
    const inerte = h > 0.4;
    if (inerte !== heroInerte) {
      heroInerte = inerte;
      largar.toggleAttribute('inert', inerte);
    }
    const km = kmDaFracao(clamp(f / FIM_CORRIDA));
    const resumo = f > FIM_CORRIDA ? (f - FIM_CORRIDA) / (1 - FIM_CORRIDA) : 0;

    // aquecimento: o laranja domina a partir do km 26 e some na reta final
    const calorAtual = clamp((km - 26) / 5) * (1 - 0.85 * clamp((km - 36) / 4));
    mostrador.atualizar(leituraEm(km), calorAtual);
    mostrador.resumoProva(resumo, h);
    mapa.atualizar(km);
    definir(calor, calorAtual);

    // cenas em crossfade e textos de trecho, um por vez
    TRECHOS.forEach((t, i) => {
      if (i > 0) definir(cenas[i]!, clamp((km - (t.inicio - 2)) / 4));
      const entra = i === 0 ? 1 : clamp((km - (t.inicio + 0.6)) / 1.4);
      const proximo = TRECHOS[i + 1];
      const sai = proximo ? clamp((proximo.inicio - 0.6 - km) / 1.4) : 1;
      const o = Math.min(entra, sai);
      const oo = i === 0 ? o * hf : o;
      definir(textos[i]!, oo, (1 - oo) * 14);
    });

    const idx = TRECHOS.reduce((a, t, i) => (km >= t.inicio ? i : a), 0);
    if (idx !== trechoAtual) {
      if (trechoAtual !== -1) anuncio.textContent = `${TRECHOS[idx]!.rotulo}: ${TRECHOS[idx]!.titulo}.`;
      trechoAtual = idx;
    }

    const rotuloBarra = `KM ${fmtKm(km)}`;
    if (rotuloBarra !== textoBarra) {
      textoBarra = rotuloBarra;
      barraKm.textContent = rotuloBarra;
      barraFill.style.transform = `scaleX(${clamp(km / KM_TOTAL).toFixed(4)})`;
    }
  }

  medirPoses();
  atualizar(0);
  const gatilho = ScrollTrigger.create({
    trigger: jornada,
    start: 'top top',
    end: () => {
      medirRolagem();
      return `+=${totalPx}`;
    },
    pin: true,
    anticipatePin: 1,
    invalidateOnRefresh: true,
    onUpdate: (self) => atualizar(self.progress),
    onRefresh: (self) => {
      medirPoses();
      chavePose = '';
      atualizar(self.progress);
    },
  });

  // ---- snap só na transição do hero: passou de ~12%, completa; senão volta ao topo
  let timer = 0;
  let direcao = 1;
  let snapando = false;
  lenis.on('scroll', () => {
    if (snapando) return;
    direcao = lenis.direction || direcao;
    window.clearTimeout(timer);
    timer = window.setTimeout(() => {
      const y = window.scrollY - gatilho.start;
      if (y <= 4 || y >= introPx - 4) return;
      const h = y / introPx;
      const alvo = direcao >= 0 ? (h > 0.12 ? introPx : 0) : h < 0.88 ? 0 : introPx;
      snapando = true;
      lenis.scrollTo(gatilho.start + alvo, {
        duration: 0.7,
        lock: false,
        onComplete: () => { snapando = false; },
      });
    }, 160);
  });

  return { irParaLargada: () => lenis.scrollTo(gatilho.start + introPx, { duration: 1.2 }) };
}
