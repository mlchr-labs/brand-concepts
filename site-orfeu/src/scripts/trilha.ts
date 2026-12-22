/** Trilha lateral dos passos: marca o passo atual e leva até a seção. Funciona com ou sem movimento. */
let rolarSuave: ((alvo: HTMLElement) => void) | null = null;

/** O modo animado entrega a rolagem do Lenis; sem ele vale a rolagem nativa. */
export function definirRolagem(fn: (alvo: HTMLElement) => void) {
  rolarSuave = fn;
}

export function iniciarTrilha() {
  const trilha = document.querySelector<HTMLElement>('[data-trilha]');
  const topo = document.querySelector<HTMLElement>('#topo');
  if (!trilha || !topo) return;
  const links = Array.from(trilha.querySelectorAll<HTMLAnchorElement>('a[data-passo]'));

  // só aparece depois que o topo saiu da tela
  new IntersectionObserver(([e]) => {
    trilha.classList.toggle('ver', !!e && !e.isIntersecting);
  }, { threshold: 0.35 }).observe(topo);

  const marcar = (id: string) => {
    links.forEach((a) => {
      if (a.dataset.passo === id) a.setAttribute('aria-current', 'step');
      else a.removeAttribute('aria-current');
    });
  };

  // faixa fina no meio da tela: a seção que a cruza é a atual
  const io = new IntersectionObserver((entradas) => {
    entradas.forEach((e) => { if (e.isIntersecting) marcar(e.target.id); });
  }, { rootMargin: '-48% 0px -48% 0px' });
  document.querySelectorAll<HTMLElement>('[data-passo-secao]').forEach((s) => io.observe(s));

  links.forEach((a) => a.addEventListener('click', (ev) => {
    const alvo = document.getElementById(a.dataset.passo ?? '');
    if (!alvo) return;
    history.replaceState(null, '', `#${alvo.id}`);
    if (rolarSuave) {
      ev.preventDefault();
      rolarSuave(alvo);
      alvo.focus({ preventScroll: true });
    }
  }));
}
