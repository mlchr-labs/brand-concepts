import { ESTAMPAS, ESTAMPA_PADRAO, INFO_ESTAMPAS, VESTIDO, ehEstampa, type EstampaId } from '../catalogo';
import { q, qa, reduzido } from './dom';

// flor de 8 pétalas; o miolo (círculo de raio 30 em 100) garante a cobertura total no fim da animação
const FLOR = "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><g fill='#000'><circle cx='50' cy='50' r='31'/>"
  + [0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<ellipse cx='50' cy='22' rx='13' ry='22' transform='rotate(${a} 50 50)'/>`).join('')
  + '</g></svg>';
const MASCARA = `url("data:image/svg+xml,${encodeURIComponent(FLOR)}")`;
const RAIO_MIOLO = 0.3;
const DURACAO = 950;

const raiz = document.documentElement;
const conjs = new Map<EstampaId, HTMLElement>();
const prefetchados = new Set<EstampaId>();
let atual: EstampaId = ESTAMPA_PADRAO;
let encerrarAtual: (() => void) | null = null;

const suportaMascara = () =>
  CSS.supports('mask-image', 'none') || CSS.supports('-webkit-mask-image', 'none');

function indiceDe(trilho: HTMLElement) {
  const l = trilho.clientWidth || 1;
  return Math.round(trilho.scrollLeft / l);
}

function ligarConjunto(id: EstampaId, conj: HTMLElement) {
  const trilho = q('[data-trilho]', conj);
  const slides = qa('[data-slide]', conj);
  const minis = qa<HTMLAnchorElement>('[data-mini]', conj);
  const pontos = qa('[data-ponto]', conj);
  const ant = q<HTMLButtonElement>('[data-seta="-1"]', conj);
  const prox = q<HTMLButtonElement>('[data-seta="1"]', conj);
  const status = q('[data-foto-status]');
  let ultimo = 0;

  const marcar = (i: number) => {
    minis.forEach((m, k) => (k === i ? m.setAttribute('aria-current', 'true') : m.removeAttribute('aria-current')));
    pontos.forEach((p, k) => (k === i ? p.setAttribute('aria-current', 'true') : p.removeAttribute('aria-current')));
    ant.disabled = i <= 0;
    prox.disabled = i >= slides.length - 1;
  };
  const ir = (i: number) => {
    const alvo = Math.min(slides.length - 1, Math.max(0, i));
    trilho.scrollTo({ left: alvo * trilho.clientWidth, behavior: reduzido() ? 'auto' : 'smooth' });
  };

  let espera = 0;
  trilho.addEventListener('scroll', () => {
    const i = indiceDe(trilho);
    if (i !== ultimo) { ultimo = i; marcar(i); }
    window.clearTimeout(espera);
    // só anuncia quando a rolagem assenta
    espera = window.setTimeout(() => {
      if (!conj.hidden) status.textContent = `Foto ${i + 1} de ${slides.length}, estampa ${INFO_ESTAMPAS[id].nome}`;
    }, 350);
  }, { passive: true });
  minis.forEach((m, i) => m.addEventListener('click', (e) => { e.preventDefault(); ir(i); }));
  ant.addEventListener('click', () => ir(indiceDe(trilho) - 1));
  prox.addEventListener('click', () => ir(indiceDe(trilho) + 1));
  marcar(0);
}

/** Começa a baixar as fotos de uma estampa antes da troca (hover, foco ou toque na amostra). */
export function prefetch(id: EstampaId) {
  if (prefetchados.has(id)) return;
  prefetchados.add(id);
  const conj = conjs.get(id);
  if (!conj) return;
  qa<HTMLImageElement>('.slide img', conj).slice(0, 2).forEach((img) => { img.loading = 'eager'; });
}

async function pronto(conj: HTMLElement) {
  const img = qa<HTMLImageElement>('.slide img', conj)[0];
  if (!img) return;
  await Promise.race([img.decode().catch(() => undefined), new Promise((r) => window.setTimeout(r, 700))]);
}

function textos(id: EstampaId) {
  const info = INFO_ESTAMPAS[id];
  q('[data-nome-estampa]').textContent = info.nome;
  q('[data-estampa-rotulo]').textContent = info.nome;
  q('[data-faixa-nome]').textContent = info.nome;
  q('.migalhas [aria-current]').textContent = `${VESTIDO.nome} ${info.nome}`;
  document.title = `${VESTIDO.nome} ${info.nome} · Projeto conceitual FARM Rio`;
  qa('[data-faixa-texto]').forEach((n) => { n.hidden = n.dataset['faixaTexto'] !== id; });
  qa('[data-faixa-modulo]').forEach((n) => { n.hidden = n.dataset['faixaModulo'] !== id; });
}

function url(id: EstampaId) {
  try {
    const u = new URL(location.href);
    u.searchParams.set('estampa', id);
    history.replaceState(null, '', u);
  } catch { /* sem history, ignora */ }
}

function rolarParaGaleriaSePreciso(estagio: HTMLElement) {
  // no celular as amostras ficam abaixo da foto: sem isso a troca aconteceria fora da tela
  if (!matchMedia('(max-width: 999px)').matches) return;
  const r = estagio.getBoundingClientRect();
  const visivel = Math.max(0, Math.min(r.bottom, innerHeight) - Math.max(r.top, 0));
  if (visivel / Math.min(r.height, innerHeight) < 0.35) {
    estagio.scrollIntoView({ behavior: reduzido() ? 'auto' : 'smooth', block: 'start' });
  }
}

export interface OpcoesTroca { animar?: boolean; origem?: HTMLElement | null }

export async function selecionar(id: EstampaId, { animar = true, origem = null }: OpcoesTroca = {}) {
  if (id === atual) return;
  encerrarAtual?.();

  const velho = conjs.get(atual);
  const novo = conjs.get(id);
  if (!novo) return;
  atual = id;

  raiz.dataset['estampa'] = id;
  textos(id);
  url(id);
  qa<HTMLInputElement>('input[name="estampa"]').forEach((r) => { r.checked = r.value === id; });

  // o novo conjunto sempre abre na primeira foto
  const trilho = q('[data-trilho]', novo);
  trilho.scrollLeft = 0;

  if (!animar || !velho) {
    conjs.forEach((c, k) => { c.hidden = k !== id; });
    return;
  }

  const estagio = q('[data-estagio]');
  novo.hidden = false;
  novo.classList.add('entrando');
  rolarParaGaleriaSePreciso(estagio);
  await pronto(novo);
  if (atual !== id) return; // outra troca chegou enquanto a foto decodificava

  const encerrar = () => {
    conjs.forEach((c, k) => { if (k !== id) c.hidden = true; });
    novo.classList.remove('entrando');
    ['mask-image', '-webkit-mask-image', 'mask-repeat', '-webkit-mask-repeat', 'mask-size', '-webkit-mask-size', 'mask-position', '-webkit-mask-position', 'clip-path']
      .forEach((p) => novo.style.removeProperty(p));
    novo.getAnimations().forEach((a) => a.cancel());
    q('.coluna-trilho', novo).getAnimations().forEach((a) => a.cancel());
    encerrarAtual = null;
  };
  encerrarAtual = encerrar;

  if (reduzido()) {
    const fade = novo.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 320, easing: 'ease-out' });
    fade.onfinish = encerrar;
    return;
  }

  // origem da máscara: o centro da amostra, preso à caixa da galeria
  const caixa = novo.getBoundingClientRect();
  const ref = (origem ?? estagio).getBoundingClientRect();
  const cx = Math.min(caixa.width, Math.max(0, ref.left + ref.width / 2 - caixa.left));
  const cy = Math.min(caixa.height, Math.max(0, ref.top + ref.height / 2 - caixa.top));
  const longe = Math.hypot(Math.max(cx, caixa.width - cx), Math.max(cy, caixa.height - cy));
  const opcoes: KeyframeAnimationOptions = { duration: DURACAO, easing: 'cubic-bezier(.22,.7,.2,1)', fill: 'both' };

  let anim: Animation;
  if (suportaMascara()) {
    const fim = (longe / RAIO_MIOLO) * 1.04;
    const fixo: Record<string, string> = { 'mask-image': MASCARA, '-webkit-mask-image': MASCARA, 'mask-repeat': 'no-repeat', '-webkit-mask-repeat': 'no-repeat' };
    Object.entries(fixo).forEach(([p, v]) => novo.style.setProperty(p, v));
    const quadro = (tam: number) => {
      const pos = `${cx - tam / 2}px ${cy - tam / 2}px`;
      return { maskSize: `${tam}px ${tam}px`, webkitMaskSize: `${tam}px ${tam}px`, maskPosition: pos, webkitMaskPosition: pos };
    };
    anim = novo.animate([quadro(6), quadro(fim)], opcoes);
  } else {
    anim = novo.animate(
      [{ clipPath: `circle(0px at ${cx}px ${cy}px)` }, { clipPath: `circle(${longe * 1.02}px at ${cx}px ${cy}px)` }],
      opcoes,
    );
  }
  // a foto assenta com uma escala leve enquanto a flor abre
  q('.coluna-trilho', novo).animate(
    [{ transform: 'scale(1.1)' }, { transform: 'scale(1)' }],
    { ...opcoes, duration: DURACAO + 250, easing: 'cubic-bezier(.2,.8,.2,1)' },
  );
  velho.animate([{ opacity: 1 }, { opacity: 0.55 }], { ...opcoes, fill: 'none' });
  anim.onfinish = encerrar;
}

export function estampaAtual() { return atual; }

export function lerEstampaDaUrl(): EstampaId | null {
  try {
    const v = new URLSearchParams(location.search).get('estampa');
    return ehEstampa(v) ? v : null;
  } catch { return null; }
}

export function iniciarGaleria() {
  ESTAMPAS.forEach((id) => {
    const conj = q(`[data-conj="${id}"]`);
    conjs.set(id, conj);
    ligarConjunto(id, conj);
  });
}
