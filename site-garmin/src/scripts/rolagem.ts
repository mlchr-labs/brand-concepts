import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);
// a barra do navegador no celular não deve refazer o pin
ScrollTrigger.config({ ignoreMobileResize: true });

/** Rolagem suave ligada ao ScrollTrigger. Toque continua nativo. */
export function iniciarRolagem() {
  const lenis = new Lenis({ lerp: 0.1 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  return lenis;
}

export { gsap, ScrollTrigger };
