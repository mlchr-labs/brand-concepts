interface Rolagem {
  /** posições de parada, em px e em ordem crescente */
  paradas(): number[];
  atual(): number;
  irPara(y: number, aoChegar: () => void): void;
}

type Sentido = 1 | -1;
const TECLAS: Record<string, Sentido> = { ArrowDown: 1, PageDown: 1, ' ': 1, ArrowUp: -1, PageUp: -1 };
const FOLGA = 4; // px

/** Teclado e botão: cada toque completa o caminho até a próxima parada (ou a anterior). */
export function navegarPorParadas({ paradas, atual, irPara }: Rolagem, botao: HTMLButtonElement) {
  // destino em andamento: um segundo toque parte dele, e não do meio do caminho
  let destino: number | null = null;
  const soltar = () => { destino = null; };
  const seguir = (y: number) => { destino = y; irPara(y, soltar); };
  const noBotao = (e: Event) => botao.contains(e.target as Node);

  addEventListener('wheel', soltar, { passive: true });
  addEventListener('touchstart', (e) => { if (!noBotao(e)) soltar(); }, { passive: true });

  const vizinha = (de: number, sentido: Sentido) => (sentido === 1
    ? paradas().find((p) => p > de + FOLGA)
    : paradas().findLast((p) => p < de - FOLGA));

  addEventListener('keydown', (e) => {
    const sentido = e.key === ' ' && e.shiftKey ? -1 : TECLAS[e.key];
    if (e.key === 'Home' || e.key === 'End') soltar();
    if (!sentido || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
    if ((e.target as HTMLElement).closest?.('input, textarea, select, [contenteditable]')) return;
    if (e.key === ' ' && noBotao(e)) return; // espaço aciona o próprio botão
    e.preventDefault();
    if (e.repeat) return; // tecla segurada não atropela as cenas
    const y = vizinha(destino ?? atual(), sentido);
    if (y !== undefined) seguir(y);
  });

  botao.addEventListener('click', () => seguir(vizinha(destino ?? atual(), 1) ?? 0));

  // no fim da página o botão vira "voltar ao início"
  const atualizar = () => {
    const fim = vizinha(atual(), 1) === undefined;
    if (botao.classList.contains('fim') === fim) return;
    botao.classList.toggle('fim', fim);
    botao.setAttribute('aria-label', fim ? 'Voltar ao início' : 'Ir para a próxima cena');
  };
  addEventListener('scroll', atualizar, { passive: true });
  addEventListener('resize', atualizar);
  atualizar();
}
