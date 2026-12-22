import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { cenas, inicios, ordem, rolagemTotal, TRANSICAO } from '../dados';
import { abertura, seguirMouse } from './cenas/abertura';
import { amanhecer } from './cenas/amanhecer';
import { manha } from './cenas/manha';
import { tarde } from './cenas/tarde';
import { porDoSol } from './cenas/por-do-sol';
import { noite } from './cenas/noite';
import { revelar } from './carregando';
import { navegarPorParadas } from './navegacao';
import { copoNaTela, recorteCopo } from './copo';

const raiz = document.documentElement;
const reduzido = matchMedia('(prefers-reduced-motion: reduce)');
reduzido.addEventListener('change', () => location.reload());
if (raiz.classList.contains('animado')) {
  raiz.classList.add('iniciado');
  iniciar();
}

function iniciar() {
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });

  const main = document.querySelector<HTMLElement>('#dia')!;
  const palco = main.querySelector<HTMLElement>('.palco')!;
  const secoes = [...palco.querySelectorAll<HTMLElement>('.cena')];
  const criadores = [abertura, amanhecer, manha, tarde, porDoSol, noite];

  // janela de rolagem em que cada cena aparece, transições incluídas
  const janelas = ordem.map((c, i) => {
    const de = i === 0 ? 0 : inicios[i] - TRANSICAO;
    const ate = inicios[i] + c.duracao + (i < ordem.length - 1 ? TRANSICAO : 0);
    return { de, ate };
  });
  // a transição de saída fica fora do ritmo: ela dura o mesmo em todas as cenas
  const tempoEm = (i: number, v: number) => {
    const { de } = janelas[i];
    const { ritmo = 1 } = ordem[i];
    const saida = inicios[i] + ordem[i].duracao;
    return (Math.min(v, saida) - de) / ritmo + Math.max(0, v - saida);
  };
  let linhas: gsap.core.Timeline[] = [];
  const contexto = gsap.context(() => {});
  // refeitas a cada mudança de tamanho, porque as posições dependem da tela
  const montar = () => {
    contexto.revert();
    contexto.add(() => {
      linhas = criadores.map((criar, i) => criar(secoes[i], tempoEm(i, janelas[i].ate)));
    });
  };
  montar();
  seguirMouse(secoes[0]);
  const limitar = gsap.utils.clamp(0, 1);

  // imagens das próximas cenas só baixam quando estão perto
  const preparar = (ate: number) => secoes.forEach((s, i) => {
    if (i > ate || s.classList.contains('pronta')) return;
    s.classList.add('pronta');
    // fora da tela o "lazy" não dispara, porque o palco corta o que sobra
    s.querySelectorAll('img').forEach((img) => { img.loading = 'eager'; });
  });

  function abrirComCopo(i: number, v: number) {
    const secao = secoes[i];
    const p = limitar((v - janelas[i].de) / TRANSICAO);
    const veu = secao.querySelector<HTMLElement>('.veu')!;
    const copo = ordem[i - 1].copo;
    const img = secoes[i - 1].querySelector('[data-copo], .pessoa');
    if (p >= 1 || !copo || !img) {
      secao.style.clipPath = secao.style.opacity = '';
      veu.style.opacity = '0';
      return;
    }
    secao.style.clipPath = recorteCopo(copoNaTela(img, copo), p, palco.clientWidth, palco.clientHeight);
    secao.style.opacity = String(limitar(p / 0.1));
    veu.style.opacity = String(1 - limitar((p - 0.45) / 0.5));
  }

  function desenhar(progresso: number) {
    const v = progresso * rolagemTotal;
    secoes.forEach((secao, i) => {
      const { de, ate } = janelas[i];
      const visivel = (i === 0 || v > de) && (v < ate || i === secoes.length - 1);
      secao.style.visibility = visivel ? 'visible' : 'hidden';
      if (!visivel) return;
      preparar(i + (window.document.readyState === 'complete' ? 1 : 0));
      linhas[i].time(tempoEm(i, v));
      if (i > 0) abrirComCopo(i, v);
    });
  }

  // um gesto forte no trackpad não pode engolir as cenas: descendo, no máximo uma tela por segundo
  const TELAS_POR_SEGUNDO = 1;
  let ultimoGiro = 0;
  const lenis = new Lenis({
    autoRaf: false,
    virtualScroll: (dados) => {
      if (dados.event.type !== 'wheel' || dados.deltaY <= 0) return true;
      const agora = performance.now();
      const ms = Math.min(agora - ultimoGiro, 120);
      ultimoGiro = agora;
      dados.deltaY = Math.min(dados.deltaY, (innerHeight * TELAS_POR_SEGUNDO * ms) / 1000);
      return true;
    },
  });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);

  const gatilho = ScrollTrigger.create({
    trigger: main, start: 'top top', end: 'bottom bottom',
    onUpdate: (s) => desenhar(s.progress),
    onRefresh: (s) => {
      montar();
      desenhar(s.progress);
    },
  });
  addEventListener('load', () => desenhar(gatilho.progress));
  desenhar(gatilho.progress);
  revelar(secoes[0]);

  const suave = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
  // posição na rolagem da cena (em vh) para px da página
  const emPx = (v: number) => gatilho.start + (v / rolagemTotal) * (gatilho.end - gatilho.start);
  const rolarAte = (y: number, aoChegar?: () => void) => {
    const telas = Math.abs(y - scrollY) / innerHeight;
    const duration = gsap.utils.clamp(0.9, 4.5, 0.6 + telas * 0.8);
    lenis.scrollTo(y, { duration, easing: suave, onComplete: aoChegar });
  };
  navegarPorParadas({
    atual: () => scrollY,
    paradas: () => {
      const paradasCenas = ordem.flatMap((c, i) => c.paradas.map((p) => inicios[i] + p));
      const fim = document.documentElement.scrollHeight - innerHeight; // rodapé
      return [...paradasCenas.map(emPx), fim];
    },
    irPara: rolarAte,
  }, document.querySelector<HTMLButtonElement>('.proxima')!);

  // cada parada da noite mostra um sabor: tocar no nome leva até ela
  const iNoite = ordem.indexOf(cenas.noite);
  secoes[iNoite].querySelectorAll<HTMLButtonElement>('.sabores button').forEach((botao, k) => {
    const parada = cenas.noite.paradas[k];
    if (parada === undefined) return;
    botao.disabled = false;
    botao.addEventListener('click', () => rolarAte(emPx(inicios[iNoite] + parada)));
  });
}
