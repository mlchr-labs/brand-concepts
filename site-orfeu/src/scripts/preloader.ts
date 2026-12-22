import { gsap, ScrollTrigger } from './rolagem';
import type Lenis from 'lenis';

const MINIMO_MS = 700;
const TETO_MS = 6000;
// a xícara por dentro vai de y=140 (vazia) a y=66 (na borda)
const FUNDO = 140;
const BORDA = 66;

const FONTES = [
  '500 1em "Fraunces Variable"',
  'italic 400 1em "Fraunces Variable"',
  '400 1em "Public Sans Variable"',
  '600 1em "Public Sans Variable"',
];

interface Opcoes {
  lenis: Lenis;
  /** chamado depois que o preloader saiu e foi removido */
  aoAbrir: () => void;
}

/** Preloader com progresso real: fontes e decode das imagens críticas do topo. */
export function preloader({ lenis, aoAbrir }: Opcoes) {
  const achado = document.querySelector<HTMLElement>('[data-preloader]');
  if (!achado) {
    aoAbrir();
    return;
  }
  const el: HTMLElement = achado;
  const nivel = el.querySelector<SVGGElement>('[data-pre-nivel]')!;
  const vapores = Array.from(el.querySelectorAll<SVGPathElement>('[data-pre-vapor]'));
  const conteudo = el.querySelector<HTMLElement>('.pre-conteudo')!;
  const aviso = el.querySelector<HTMLElement>('[data-pre-aviso]')!;
  const raiz = document.documentElement;

  // nada atrás do preloader recebe foco ou leitura enquanto carrega
  const atras = Array.from(document.querySelectorAll<HTMLElement>('main, footer, nav, .pular'));
  atras.forEach((n) => n.setAttribute('inert', ''));
  lenis.stop();

  vapores.forEach((v) => {
    const t = v.getTotalLength();
    v.style.strokeDasharray = String(t);
    v.style.strokeDashoffset = String(t);
  });

  const inicio = performance.now();
  const imagens = Array.from(document.querySelectorAll<HTMLImageElement>('.topo img'));
  const total = FONTES.length + 1 + imagens.length;
  let feitas = 0;
  let encerrado = false;
  const v = { p: 0 };

  const pinta = () => nivel.setAttribute('transform', `translate(0 ${FUNDO - v.p * (FUNDO - BORDA)})`);
  pinta();

  const sobe = (alvo: number, duracao: number, aoFim?: () => void) =>
    gsap.to(v, { p: alvo, duration: duracao, ease: 'power1.out', overwrite: true, onUpdate: pinta, onComplete: aoFim });

  function concluir() {
    if (encerrado) return;
    encerrado = true;
    const resta = Math.max(0, MINIMO_MS - (performance.now() - inicio)) / 1000;
    sobe(1, Math.max(0.5, resta), () => {
      aviso.textContent = 'Página pronta';
      // vapor sobe da xícara cheia, depois a saída
      gsap.set(vapores, { opacity: 1 });
      gsap.timeline({ onComplete: sair })
        .to(vapores, { strokeDashoffset: 0, duration: 0.5, ease: 'power1.out', stagger: 0.1 })
        .to(vapores, { y: -10, opacity: 0, duration: 0.4, ease: 'power1.in', stagger: 0.05 }, '>-0.1');
    });
  }

  const passo = () => {
    feitas += 1;
    if (encerrado) return;
    if (feitas >= total) concluir();
    else sobe((feitas / total) * 0.94, 0.5);
  };

  FONTES.forEach((f) => { document.fonts.load(f).catch(() => undefined).finally(passo); });
  document.fonts.ready.catch(() => undefined).finally(passo);
  imagens.forEach((img) => {
    img.decode().catch(() => undefined).finally(passo);
  });
  gsap.delayedCall(TETO_MS / 1000, concluir);

  function sair() {
    // saída de ~0,6 s; a entrada do topo só começa depois dela
    gsap.timeline({ onComplete: fim })
      .to(conteudo, { y: -14, scale: 1.04, duration: 0.6, ease: 'power2.in' }, 0)
      .to(el, { opacity: 0, duration: 0.6, ease: 'power1.inOut' }, 0);
  }

  function fim() {
    el.remove();
    atras.forEach((n) => n.removeAttribute('inert'));
    raiz.classList.remove('carregando');
    lenis.start();
    ScrollTrigger.refresh();
    aoAbrir();
  }
}
