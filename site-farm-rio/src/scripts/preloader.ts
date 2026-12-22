import { gsap } from 'gsap';

const MINIMO_MS = 700;
const TETO_MS = 6000;

const FONTES = ['300 1em "Jost Variable"', '400 1em "Jost Variable"', '500 1em "Jost Variable"'];

interface Opcoes {
  /** chamado depois que o preloader saiu e foi removido */
  aoAbrir: () => void;
}

/** Preloader com progresso real: fontes e decode das imagens críticas (hero do topo e amostras). */
export function preloader({ aoAbrir }: Opcoes) {
  const achado = document.querySelector<HTMLElement>('[data-preloader]');
  if (!achado) {
    aoAbrir();
    return;
  }
  const el: HTMLElement = achado;
  const amostras = Array.from(el.querySelectorAll<HTMLElement>('[data-pre-amostra]'));
  const barra = el.querySelector<HTMLElement>('[data-pre-barra]')!;
  const conteudo = el.querySelector<HTMLElement>('.pre-conteudo')!;
  const aviso = el.querySelector<HTMLElement>('[data-pre-aviso]')!;
  const raiz = document.documentElement;

  // nada atrás do preloader recebe foco ou leitura enquanto carrega
  const atras = Array.from(document.querySelectorAll<HTMLElement>('[data-fundo], .pular'));
  atras.forEach((n) => n.setAttribute('inert', ''));

  // cada amostra chega girando de um canto e encaixa quando o progresso passa do seu quarto
  const cantos = [{ x: -90, y: -90 }, { x: 90, y: -90 }, { x: -90, y: 90 }, { x: 90, y: 90 }];
  amostras.forEach((a, i) => {
    const c = cantos[i] ?? { x: 0, y: 0 };
    gsap.set(a, { opacity: 0, scale: 0.3, rotate: -220, x: c.x, y: c.y });
  });

  const inicio = performance.now();
  const imagens = [
    ...Array.from(document.querySelectorAll<HTMLImageElement>('.hero img')).slice(0, 1),
    ...Array.from(el.querySelectorAll<HTMLImageElement>('img')),
  ];
  const total = FONTES.length + 1 + imagens.length;
  let feitas = 0;
  let encerrado = false;
  let encaixadas = 0;
  const v = { p: 0 };

  const pinta = () => {
    gsap.set(barra, { scaleX: v.p });
    const alvo = Math.min(amostras.length, Math.floor(v.p * amostras.length + 0.0001));
    while (encaixadas < alvo) {
      const a = amostras[encaixadas++];
      if (a) gsap.to(a, { opacity: 1, scale: 1, rotate: 0, x: 0, y: 0, duration: 0.75, ease: 'back.out(1.5)' });
    }
  };
  const sobe = (alvoP: number, duracao: number, aoFim?: () => void) =>
    gsap.to(v, { p: alvoP, duration: duracao, ease: 'power1.out', overwrite: true, onUpdate: pinta, onComplete: aoFim });

  function concluir() {
    if (encerrado) return;
    encerrado = true;
    const resta = Math.max(0, MINIMO_MS - (performance.now() - inicio)) / 1000;
    sobe(1, Math.max(0.6, resta), () => {
      aviso.textContent = 'Página pronta';
      // o trevo gira um quarto de volta e a saída começa
      gsap.timeline({ onComplete: fim })
        .to('[data-pre-trevo]', { rotate: 90, duration: 0.6, ease: 'power2.inOut' })
        .to(amostras, { scale: 1.12, duration: 0.25, ease: 'power1.out', stagger: 0.04 }, '>-0.15')
        .to(conteudo, { scale: 1.5, opacity: 0, duration: 0.55, ease: 'power2.in' }, '>-0.05')
        .to(el, { opacity: 0, duration: 0.45, ease: 'power1.inOut' }, '<0.1');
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
  imagens.forEach((img) => { img.decode().catch(() => undefined).finally(passo); });
  gsap.delayedCall(TETO_MS / 1000, concluir);

  function fim() {
    el.remove();
    atras.forEach((n) => n.removeAttribute('inert'));
    raiz.classList.remove('carregando');
    aoAbrir();
  }
}
