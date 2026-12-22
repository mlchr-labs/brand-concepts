import type Lenis from 'lenis';
import { gsap, ScrollTrigger } from './rolagem';

const q = <T extends HTMLElement>(seletor: string, raiz: ParentNode = document) => raiz.querySelector<T>(seletor)!;

/** Marca a década ativa na régua e preenche o filete até ela. */
function pintarRegua(links: HTMLAnchorElement[], regua: HTMLElement, progresso: number) {
  const ativa = Math.round(progresso * (links.length - 1));
  regua.closest<HTMLElement>('.linha-palco')!.style.setProperty('--p', progresso.toFixed(4));
  links.forEach((a, i) => {
    if (i === ativa) a.setAttribute('aria-current', 'true');
    else a.removeAttribute('aria-current');
  });
}

export function linha(lenis: Lenis) {
  const secao = q('#linha');
  const palco = q('.linha-palco', secao);
  const trilho = q('.trilho', secao);
  const pista = q('.pista', secao);
  const regua = q('.regua', secao);
  const paineis = [...trilho.querySelectorAll<HTMLElement>('.painel')];
  const links = [...regua.querySelectorAll<HTMLAnchorElement>('a')];
  const mm = gsap.matchMedia();

  // Desktop: o palco fica pinado e a rolagem vertical empurra o trilho para a esquerda.
  mm.add('(min-width: 901px)', () => {
    const distancia = () => Math.max(0, trilho.scrollWidth - pista.clientWidth);
    pintarRegua(links, regua, 0);
    const tween = gsap.to(trilho, { x: () => -distancia(), ease: 'none' });
    const gatilho = ScrollTrigger.create({
      trigger: secao, start: 'top top', end: () => `+=${distancia() * 1.15}`,
      pin: palco, scrub: 0.6, animation: tween, anticipatePin: 1, invalidateOnRefresh: true,
      onUpdate: (self) => pintarRegua(links, regua, self.progress),
    });

    // cada rótulo anda um pouco mais devagar que a foto
    paineis.forEach((p) => {
      gsap.fromTo(q('.rotulo', p), { xPercent: 14 }, {
        xPercent: -14, ease: 'none',
        scrollTrigger: { trigger: p, containerAnimation: tween, start: 'left right', end: 'right left', scrub: true },
      });
    });

    const ir = (e: Event) => {
      e.preventDefault();
      const i = Number((e.currentTarget as HTMLElement).dataset.indice);
      const alvo = gatilho.start + (i / (links.length - 1)) * (gatilho.end - gatilho.start);
      lenis.scrollTo(alvo, { duration: 1.4 });
    };
    links.forEach((a) => a.addEventListener('click', ir));
    return () => { links.forEach((a) => a.removeEventListener('click', ir)); };
  });

  // Celular: rolagem horizontal nativa com snap. A régua só acompanha e leva até o painel.
  mm.add('(max-width: 900px)', () => {
    trilho.setAttribute('tabindex', '0');
    trilho.setAttribute('role', 'group');
    trilho.setAttribute('aria-label', 'Linha do tempo, role para o lado');

    const atualizar = () => {
      const max = trilho.scrollWidth - trilho.clientWidth;
      pintarRegua(links, regua, max > 0 ? gsap.utils.clamp(0, 1, trilho.scrollLeft / max) : 0);
    };
    const ir = (e: Event) => {
      e.preventDefault();
      const alvo = paineis[Number((e.currentTarget as HTMLElement).dataset.indice)];
      trilho.scrollTo({ left: alvo.offsetLeft - (trilho.clientWidth - alvo.offsetWidth) / 2, behavior: 'smooth' });
    };
    trilho.addEventListener('scroll', atualizar, { passive: true });
    links.forEach((a) => a.addEventListener('click', ir));
    atualizar();
    return () => {
      trilho.removeEventListener('scroll', atualizar);
      links.forEach((a) => a.removeEventListener('click', ir));
      ['tabindex', 'role', 'aria-label'].forEach((a) => trilho.removeAttribute(a));
      pintarRegua(links, regua, 0);
    };
  });

  // fontes e imagens mudam a largura do trilho
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
  addEventListener('load', () => ScrollTrigger.refresh());
}
