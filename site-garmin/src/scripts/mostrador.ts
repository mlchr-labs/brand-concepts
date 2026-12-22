import { KM_TOTAL, RESUMO, ZONA_CORES, fmtKm, fmtRitmo, fmtTempo, type Leitura } from '../dados';

const clamp = (v: number, a = 0, b = 1) => Math.min(Math.max(v, a), b);
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

/**
 * Controla o mostrador SVG ao vivo. Só mexe em textContent e atributos,
 * e só quando o valor mudou.
 */
export function criarMostrador(svg: SVGSVGElement, resumoAria: string) {
  const q = <T extends Element>(m: string) => svg.querySelector<T>(`[data-m="${m}"]`)!;
  const dist = q('dist');
  const ritmo = q('ritmo');
  const fc = q<SVGElement>('fc');
  const tempo = q('tempo');
  const zonaTxt = q<SVGElement>('zona');
  const anel = q('anel');
  const calor = q('calor');
  const dados = q('dados');
  const resumo = q('resumo');
  const gps = svg.querySelector('[data-m="gps"]');
  const rTempo = q('r-tempo');
  const rRitmo = q('r-ritmo');
  const rFc = q('r-fc');
  const rDist = q('r-dist');
  const segs = Array.from(svg.querySelectorAll<SVGPathElement>('[data-z]'));

  const cache = new Map<string, string>();
  const texto = (el: Element, chave: string, v: string) => {
    if (cache.get(chave) !== v) {
      cache.set(chave, v);
      el.textContent = v;
    }
  };
  const attr = (el: Element, chave: string, nome: string, v: string) => {
    const k = `${chave}:${nome}`;
    if (cache.get(k) !== v) {
      cache.set(k, v);
      el.setAttribute(nome, v);
    }
  };

  let zonaAtual = 0;
  let kmInteiro = -1;
  let modoResumo = false;
  let heroAtivo = true;

  function atualizar(l: Leitura, calorAtual: number) {
    texto(dist, 'dist', fmtKm(l.km));
    texto(ritmo, 'ritmo', l.km < 0.05 ? '--:--' : fmtRitmo(l.ritmo));
    texto(fc, 'fc', String(l.fc));
    texto(tempo, 'tempo', fmtTempo(l.tempo));
    attr(anel, 'anel', 'stroke-dashoffset', (100 * (1 - clamp(l.km / KM_TOTAL))).toFixed(2));
    attr(calor, 'calor', 'opacity', (calorAtual * 0.16).toFixed(3));

    if (l.zona !== zonaAtual) {
      zonaAtual = l.zona;
      const cor = ZONA_CORES[l.zona - 1]!;
      anel.setAttribute('stroke', cor);
      fc.style.fill = cor;
      zonaTxt.style.fill = cor;
      zonaTxt.textContent = `ZONA ${l.zona}`;
      segs.forEach((s) => s.setAttribute('opacity', Number(s.dataset.z) === l.zona ? '1' : '0.22'));
    }

    const inteiro = Math.floor(l.km);
    if (inteiro !== kmInteiro && !modoResumo && !heroAtivo) {
      kmInteiro = inteiro;
      svg.setAttribute(
        'aria-label',
        `Mostrador do relógio no quilômetro ${fmtKm(l.km)}: ritmo ${l.km < 0.05 ? 'sem medição' : fmtRitmo(l.ritmo) + ' por quilômetro'}, ${l.fc} batimentos por minuto, zona ${l.zona}, tempo ${fmtTempo(l.tempo)}`,
      );
    }
  }

  /** s de 0 a 1: o mostrador vira o resumo da prova, com contagem animada. */
  function resumoProva(s: number, h = 1) {
    // h: 0 = hero (GPS pronto) a 1 = mostrador da prova
    const dIntro = clamp((h - 0.4) / 0.4);
    if (gps) attr(gps, 'gps', 'opacity', (1 - clamp(h / 0.4)).toFixed(3));
    const hero = h < 0.5;
    if (hero !== heroAtivo) {
      heroAtivo = hero;
      if (hero) svg.setAttribute('aria-label', 'Mostrador do relógio com o GPS pronto, aguardando a largada');
      else kmInteiro = -1;
    }
    const sai = clamp(s / 0.25);
    const entra = clamp((s - 0.2) / 0.25);
    const t = easeOut(clamp((s - 0.25) / 0.55));
    attr(dados, 'dados', 'opacity', ((1 - sai) * dIntro).toFixed(3));
    attr(resumo, 'resumo', 'opacity', entra.toFixed(3));
    if (entra > 0) {
      texto(rTempo, 'rt', fmtTempo(RESUMO.tempo * t));
      texto(rRitmo, 'rr', fmtRitmo(RESUMO.ritmoMedio * t));
      texto(rFc, 'rf', String(Math.round(RESUMO.fcMedia * t)));
      texto(rDist, 'rd', fmtKm(RESUMO.distancia * t, 3));
    }
    const ativo = s > 0.5;
    if (ativo !== modoResumo) {
      modoResumo = ativo;
      if (ativo) svg.setAttribute('aria-label', resumoAria);
      else kmInteiro = -1;
    }
  }

  return { atualizar, resumoProva };
}
