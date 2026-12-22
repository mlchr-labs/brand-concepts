const MINIMO = 500; // evita piscar quando tudo já está em cache
const MAXIMO = 4000; // contado desde o início da página

const espera = (ms: number) => new Promise<void>((ok) => { setTimeout(ok, Math.max(0, ms)); });

/** Tira a tela de carregamento quando a abertura pode ser vista inteira. */
export async function revelar(abertura: HTMLElement) {
  const raiz = document.documentElement;
  const imagens = [...abertura.querySelectorAll<HTMLImageElement>('.vidro img, .corpo img')];
  const pronto = Promise.allSettled([
    ...imagens.map((img) => img.decode()),
    document.fonts.load('1em "Instrument Serif"'),
    document.fonts.load('italic 1em "Instrument Serif"'),
  ]);
  await Promise.all([
    Promise.race([pronto, espera(MAXIMO - performance.now())]),
    espera(MINIMO - performance.now()),
  ]);

  const arara = document.querySelector<HTMLElement>('.arara .cheia');
  if (arara) {
    const nivel = getComputedStyle(arara).clipPath;
    await arara.animate([{ clipPath: nivel }, { clipPath: 'inset(0)' }], { duration: 300, easing: 'ease-out', fill: 'forwards' }).finished;
  }
  raiz.classList.add('pronto');
}
