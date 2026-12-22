import { gsap, ScrollTrigger } from './rolagem';
import type Lenis from 'lenis';

const MINIMO_MS = 700;
const TETO_MS = 6000;
// o arco do GPS do mostrador tem raio 130 em 800; o anel daqui tem raio 94 em 200
const RAZAO_GPS = 260 / 800;
const RAZAO_ANEL = 188 / 200;

interface Opcoes {
  lenis: Lenis;
  /** chamado quando a saída já começou e o hero pode entrar */
  aoAbrir: () => void;
}

const FONTES = ['700 1em "Outfit Variable"', '400 1em "Inter Variable"', '700 1em "JetBrains Mono Variable"'];

function imagensCriticas(): HTMLImageElement[] {
  return Array.from(document.querySelectorAll<HTMLImageElement>('.hero-fundo img, .vivo .relogio-foto'));
}

/** Preloader com progresso real: fontes e decode das imagens do hero. */
export function preloader({ lenis, aoAbrir }: Opcoes) {
  const achado = document.querySelector<HTMLElement>('[data-preloader]');
  if (!achado) {
    aoAbrir();
    return;
  }
  const el: HTMLElement = achado;
  const anel = el.querySelector<HTMLElement>('[data-pre-anel]')!;
  const centro = el.querySelector<HTMLElement>('[data-pre-centro]')!;
  const arco = el.querySelector<SVGCircleElement>('[data-pre-arco]')!;
  const pct = el.querySelector<HTMLElement>('[data-pre-pct]')!;
  const rotulo = el.querySelector<HTMLElement>('[data-pre-rotulo]')!;
  const aviso = el.querySelector<HTMLElement>('[data-pre-aviso]')!;
  const raiz = document.documentElement;
  // nada atrás do preloader recebe foco ou leitura enquanto carrega
  const atras = Array.from(document.querySelectorAll<HTMLElement>('main, footer'));
  atras.forEach((n) => n.setAttribute('inert', ''));
  lenis.stop();

  const inicio = performance.now();
  const imagens = imagensCriticas();
  const total = FONTES.length + 1 + imagens.length;
  let feitas = 0;
  let encerrado = false;
  const v = { p: 0 };

  const pinta = () => {
    arco.style.strokeDashoffset = String(100 - v.p * 100);
    pct.textContent = String(Math.round(v.p * 100));
  };
  pinta();

  const sobe = (alvo: number, duracao: number, aoFim?: () => void) =>
    gsap.to(v, { p: alvo, duration: duracao, ease: 'power1.out', overwrite: true, onUpdate: pinta, onComplete: aoFim });

  function concluir() {
    if (encerrado) return;
    encerrado = true;
    const resta = Math.max(0, MINIMO_MS - (performance.now() - inicio)) / 1000;
    sobe(1, Math.max(0.45, resta), () => {
      el.classList.add('pronto');
      rotulo.textContent = 'PRONTO';
      aviso.textContent = 'Página pronta';
      gsap.delayedCall(0.35, sair);
    });
  }

  const passo = () => {
    feitas += 1;
    if (encerrado) return;
    if (feitas >= total) concluir();
    else sobe((feitas / total) * 0.96, 0.5);
  };

  FONTES.forEach((f) => { document.fonts.load(f).catch(() => undefined).finally(passo); });
  document.fonts.ready.catch(() => undefined).finally(passo);
  imagens.forEach((img) => {
    img.loading = 'eager';
    img.decode().catch(() => undefined).finally(passo);
  });
  gsap.delayedCall(TETO_MS / 1000, concluir);

  function sair() {
    // o anel desce até o arco de GPS do relógio, que já está sob o preloader
    ScrollTrigger.refresh();
    const alvoEl = document.querySelector<SVGElement>('.vivo .mostrador');
    const a = anel.getBoundingClientRect();
    const t = alvoEl?.getBoundingClientRect();
    let dx = 0;
    let dy = 0;
    let escala = 0.4;
    if (t && t.width > 0) {
      dx = t.left + t.width / 2 - (a.left + a.width / 2);
      dy = t.top + t.height / 2 - (a.top + a.height / 2);
      escala = (t.width * RAZAO_GPS) / (a.width * RAZAO_ANEL);
    }
    const tl = gsap.timeline({ onComplete: fim });
    tl.to(centro, { opacity: 0, duration: 0.25, ease: 'power1.out' }, 0)
      .to(anel, { x: dx, y: dy, scale: escala, duration: 0.75, ease: 'power3.inOut' }, 0)
      .to(el, { backgroundColor: 'rgba(11,13,16,0)', duration: 0.6, ease: 'power1.inOut' }, 0.1)
      .add(() => { raiz.classList.add('aberto'); aoAbrir(); }, 0.35)
      .to(anel, { opacity: 0, duration: 0.3, ease: 'power1.out' }, 0.7);
  }

  function fim() {
    el.remove();
    atras.forEach((n) => n.removeAttribute('inert'));
    lenis.start();
    ScrollTrigger.refresh();
  }
}
