import { gsap } from './rolagem';

const ANO_INICIAL = 1870;
const MINIMO = 700; // ms, para o contador nunca piscar
const TETO = 6000; // ms, depois disso abre de qualquer jeito

const fontes = [
  '500 1em "Playfair Display"',
  'italic 500 1em "Playfair Display"',
  '600 1em "Cormorant SC"',
  '400 1em "EB Garamond"',
  'italic 400 1em "EB Garamond"',
];

const semErro = (p: Promise<unknown>) => p.then(() => undefined, () => undefined);

/** Carrega fontes e imagens da abertura. Resolve quando a saída terminou e o elemento saiu do DOM. */
export function preloader(): Promise<void> {
  const el = document.getElementById('preloader');
  if (!el) return Promise.resolve();

  const tracos = [...el.querySelectorAll<SVGGeometryElement>('[data-traco]')].map((t) => ({
    el: t,
    de: Number(t.dataset.de),
    ate: Number(t.dataset.ate),
  }));
  const ano = el.querySelector<HTMLElement>('[data-ano]');
  const anoFinal = new Date().getFullYear();

  const imagens = [...document.querySelectorAll<HTMLImageElement>('#abertura img')];
  const tarefas = [
    semErro(Promise.all([...fontes.map((f) => document.fonts.load(f)), document.fonts.ready])),
    ...imagens.map((img) => semErro(img.decode())),
  ];
  let feitas = 0;
  tarefas.forEach((t) => t.then(() => { feitas++; }));

  const desenhar = (p: number) => {
    for (const t of tracos) {
      const v = Math.min(1, Math.max(0, (p - t.de) / (t.ate - t.de)));
      t.el.style.strokeDashoffset = String(1 - v);
    }
    if (ano) ano.textContent = String(Math.round(ANO_INICIAL + (anoFinal - ANO_INICIAL) * p));
  };
  desenhar(0);

  return new Promise<void>((resolve) => {
    const inicio = performance.now();
    let ultimo = inicio;
    let mostrado = 0;

    const sair = () => {
      desenhar(1);
      const topo = el.querySelector('.preloader-metade--topo');
      const base = el.querySelector('.preloader-metade--base');
      const rotulo = el.querySelector('.preloader-rotulo');
      el.style.pointerEvents = 'none';
      gsap.timeline({ onComplete: () => { el.remove(); resolve(); } })
        .to(rotulo, { opacity: 0, scale: 1.05, duration: 0.25, ease: 'power1.in' }, 0.1)
        .to(topo, { yPercent: -100, duration: 0.55, ease: 'power3.inOut' }, 0.15)
        .to(base, { yPercent: 100, duration: 0.55, ease: 'power3.inOut' }, 0.15);
    };

    const passo = () => {
      const agora = performance.now();
      const dt = (agora - ultimo) / 1000;
      ultimo = agora;
      const decorrido = agora - inicio;
      const estourou = decorrido >= TETO;
      const real = feitas / tarefas.length;
      // o desenho nunca passa do progresso real nem corre mais rápido que o tempo mínimo
      const alvo = estourou ? 1 : Math.min(real, decorrido / MINIMO);
      mostrado += (alvo - mostrado) * (1 - Math.exp(-dt * 9));
      if (estourou || (alvo >= 1 && mostrado > 0.995)) {
        gsap.ticker.remove(passo);
        sair();
        return;
      }
      desenhar(mostrado);
    };
    gsap.ticker.add(passo);
  });
}
