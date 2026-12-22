import { gsap } from 'gsap';
import { celular, em, frase, linha } from './util';

// Medidas na foto do copo cheio (1420 x 2240 px)
const LARGURA = 1420;
const ALTURA = 2240;
const CENTRO = 713;
const ARO = 483;
/** meia largura interna do copo em cada altura */
const MEIA: [number, number][] = [[483, 628], [520, 625], [640, 580], [760, 556], [880, 536], [1060, 523], [1300, 507], [1540, 491], [1780, 474], [1840, 446], [2020, 438], [2080, 414], [2140, 397], [2230, 330]];

function meiaLargura(y: number) {
  const i = Math.max(1, MEIA.findIndex(([h]) => h >= y));
  const [[y0, w0], [y1, w1]] = [MEIA[i - 1], MEIA[i]];
  return gsap.utils.clamp(Math.min(w0, w1), Math.max(w0, w1), w0 + ((w1 - w0) * (y - y0)) / (y1 - y0));
}
/** achatamento da elipse: mais aberta embaixo, como na foto */
const curva = (y: number) => gsap.utils.mapRange(ARO, ALTURA, 0.08, 0.16, y);

/** Frente do conteúdo: arco visto de cima, com uma ondulação leve. */
function frenteDo(nivel: number) {
  const rx = meiaLargura(nivel);
  const ry = rx * curva(nivel);
  // a onda some no fundo e na borda
  const onda = 13 * Math.min(1, (nivel - ARO) / 150, (2200 - nivel) / 150);
  const pontos: string[] = [];
  for (let i = 0; i <= 28; i++) {
    const x = CENTRO + rx * 1.02 * Math.cos(Math.PI * (1 - i / 28));
    const dx = (x - CENTRO) / rx;
    const y = nivel + ry * Math.sqrt(Math.max(0, 1 - dx * dx)) + Math.max(0, onda) * Math.sin(dx * 5 + nivel / 45) * (1 - dx * dx);
    pontos.push(`${((x / LARGURA) * 100).toFixed(2)}% ${((y / ALTURA) * 100).toFixed(2)}%`);
  }
  return { rx, ry, pontos };
}

/** nível do conteúdo (px da foto) ao longo da rolagem */
const NIVEIS: [t: number, ate: number, duracao: number][] = [
  [55, 1870, 55], [118, 1600, 40], [166, 1380, 34], [214, 1080, 46], [268, ARO, 56],
];
const CORES: [number, string][] = [[ARO, '#6d2340'], [1060, '#6d2340'], [1110, '#b98a4a'], [1370, '#b98a4a'], [1400, '#6d2340'], [1570, '#6d2340'], [1620, '#c9c6cf'], [1840, '#c9c6cf'], [1890, '#63202f'], [2240, '#63202f']];
const corEm = (y: number) => {
  const i = Math.max(1, CORES.findIndex(([h]) => h >= y));
  const [[a, ca], [b, cb]] = [CORES[i - 1], CORES[i]];
  return gsap.utils.interpolate(ca, cb, gsap.utils.clamp(0, 1, (y - a) / (b - a)));
};

/** sobe de 0 a 1 entre a e b, desce entre c e d */
const faixa = (v: number, a: number, b: number, c: number, d: number) =>
  gsap.utils.clamp(0, 1, Math.min((v - a) / (b - a), (d - v) / (d - c)));

export function abertura(cena: HTMLElement, total: number) {
  const $ = em(cena);
  const [pAcai, pChia, pGranola, pFruta] = cena.querySelectorAll<HTMLElement>('.palavra');
  const brilho = (tom: string) => $(`.brilho[data-tom="${tom}"]`);
  const estado = { nivel: 2235 };
  const corpo = $('.corpo'), vidro = $('.vidro'), superficie = $('.superficie'), fio = $('.fio');

  const pintar = () => {
    const { nivel } = estado;
    const { rx, ry, pontos } = frenteDo(nivel);
    const arco = pontos.join(',');
    const lado = ((nivel / ALTURA) * 100).toFixed(2);
    corpo.style.visibility = superficie.style.visibility = nivel > 2200 ? 'hidden' : 'inherit';
    corpo.style.clipPath = `polygon(0% ${lado}%,${arco},100% ${lado}%,100% 100%,0% 100%)`;
    vidro.style.clipPath = `polygon(-5% -5%,-5% ${lado}%,${arco},105% ${lado}%,105% -5%)`;
    Object.assign(superficie.style, {
      left: `${((CENTRO - rx) / LARGURA) * 100}%`, width: `${((2 * rx) / LARGURA) * 100}%`,
      top: `${((nivel - ry) / ALTURA) * 100}%`, height: `${((2 * ry + 18) / ALTURA) * 100}%`, // sobra para a onda não abrir fresta
      backgroundColor: corEm(nivel),
    });
    // textura da camada que está à mostra
    $('.tex-granola').style.opacity = String(faixa(nivel, 1060, 1110, 1370, 1400));
    $('.tex-chia').style.opacity = String(faixa(nivel, 1570, 1620, 1840, 1890));
    fio.style.bottom = `${(1 - (nivel + ry * 0.4) / ALTURA) * 100}%`;
  };

  const tl = linha(total);
  NIVEIS.forEach(([t, nivel, duration]) => tl.to(estado, { nivel, duration, ease: 'sine.inOut' }, t));

  // título e palavras, sempre atrás do copo
  const titulo = cena.querySelector<HTMLElement>('h1')!;
  tl.fromTo(titulo, { yPercent: 0, opacity: 1 }, { yPercent: -35, opacity: 0, duration: 35 }, 12)
    .fromTo($('.inicio'), { opacity: 1 }, { opacity: 0, duration: 22 }, 14)
    .fromTo($('.dica'), { opacity: 1 }, { opacity: 0, duration: 14 }, 5);
  const passar = (p: HTMLElement, t: number, ate: number) => tl
    .fromTo(p, { opacity: 0, yPercent: 30 }, { opacity: 1, yPercent: 0, duration: 22, ease: 'power2.out' }, t)
    .fromTo(p, { x: '4vw' }, { x: '-4vw', duration: ate - t }, t)
    .to(p, { opacity: 0, duration: 14 }, ate - 14);
  passar(pAcai, 42, 118);
  passar(pChia, 110, 174);
  passar(pGranola, 192, 268);
  passar(pFruta, 300, 392);
  tl.to(titulo, { opacity: 1, yPercent: 0, duration: 24, ease: 'power2.out' }, 394);

  // brilho de fundo acompanha o ingrediente
  const acender = (tom: string, t: number, ate: number) => tl
    .fromTo(brilho(tom), { opacity: 0 }, { opacity: 0.75, duration: 28 }, t)
    .to(brilho(tom), { opacity: 0, duration: 30 }, ate);
  acender('chia', 102, 160);
  acender('granola', 192, 262);
  acender('fruta', 312, 400);

  // fio de açaí: desce, acompanha o nível e acaba
  [[40, 106], [156, 198], [256, 322]].forEach(([t, ate]) => {
    tl.fromTo(fio, { yPercent: -120, scaleX: 1 }, { yPercent: 0, duration: 16, ease: 'power1.in', immediateRender: t === 40 }, t)
      .to(fio, { scaleX: 0, duration: 8, ease: 'power1.in' }, ate - 10);
  });

  // ingredientes que caem dentro do copo, até a superfície daquele momento
  const alturaCopo = () => corpo.parentElement!.offsetHeight || innerHeight * (celular() ? 0.5 : 0.72);
  const h = alturaCopo();
  cena.querySelectorAll<HTMLElement>('.grao').forEach((g) => {
    const t = Number(g.dataset.t);
    const fim = t < 180 ? 0.76 : 0.55;
    // invisível enquanto espera: em telas altas a posição inicial fica à vista
    tl.fromTo(g, { opacity: 0 }, { opacity: 1, duration: 4 }, t)
      .fromTo(g, { y: -0.75 * h, rotation: 0 }, { y: fim * h, rotation: Number(g.dataset.giro), duration: 24, ease: 'power1.in' }, t)
      .to(g, { opacity: 0, duration: 2 }, t + 23);
  });
  cena.querySelectorAll<HTMLElement>('.queda').forEach((q) => {
    tl.fromTo(q, { opacity: 0 }, { opacity: 1, duration: 3 }, Number(q.dataset.t))
      .fromTo(q, { y: '-60vh', rotation: 0 }, { y: '120vh', rotation: Number(q.dataset.giro), duration: 62 }, Number(q.dataset.t));
  });
  tl.fromTo($('.folha.esquerda'), { y: 0 }, { y: '-26vh', duration: total }, 0)
    .fromTo($('.folha.direita'), { y: 0 }, { y: '20vh', duration: total }, 0);

  // a cobertura cai e assenta com um quique curto
  const pousar = (sel: string, t: number, giro: number) => {
    const alvo = $(sel);
    tl.fromTo(alvo, { opacity: 0 }, { opacity: 1, duration: 4 }, t)
      .fromTo(alvo, { y: -1.25 * h, rotation: giro, transformOrigin: '50% 18%' }, { y: 0, rotation: 0, duration: 34, ease: 'power2.in' }, t)
      .to(alvo, { y: -0.022 * h, duration: 5, ease: 'power2.out' }, t + 34)
      .to(alvo, { y: 0, duration: 5, ease: 'power2.in' }, t + 39);
  };
  pousar('.nibs', 318, -8);
  pousar('.mirtilos', 334, 9);
  pousar('.morangos', 350, -11);
  // a partir daqui é a foto real, inteira
  tl.fromTo($('.cheio'), { opacity: 0 }, { opacity: 1, duration: 12 }, 394)
    .set([vidro, superficie, corpo, ...cena.querySelectorAll('.cobertura')], { opacity: 0 }, 407);

  frase(tl, $('.texto'), 404, total - 93);
  tl.eventCallback('onUpdate', pintar);
  pintar();
  return tl;
}

/** Profundidade com o mouse: só em ponteiro fino. O CSS lê --mx e --my (-1 a 1). */
export function seguirMouse(cena: HTMLElement) {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  cena.addEventListener('pointermove', (e) => {
    gsap.to(cena, {
      '--mx': (e.clientX / innerWidth) * 2 - 1, '--my': (e.clientY / innerHeight) * 2 - 1,
      duration: 0.9, ease: 'power2.out', overwrite: 'auto',
    });
  }, { passive: true });
}
