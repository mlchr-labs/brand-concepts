/**
 * Dados ILUSTRATIVOS da prova "42 km". Nada aqui vem de uma prova real.
 * Pontos de controle por km (ritmo em s/km, FC em bpm), interpolados.
 * O tempo decorrido é a integral do ritmo, então sempre bate com a distância.
 */

export const KM_TOTAL = 42.195;
export const FC_MAX = 190;

export interface Controle {
  km: number;
  ritmo: number; // segundos por km
  fc: number; // batimentos por minuto
}

// meta perto de 3h30, ritmo médio perto de 4:58/km, drift de FC e queda depois do km 30
export const CONTROLES: Controle[] = [
  { km: 0, ritmo: 298, fc: 128 },
  { km: 3, ritmo: 291, fc: 140 },
  { km: 8, ritmo: 283, fc: 146 },
  { km: 15, ritmo: 281, fc: 151 },
  { km: 21.0975, ritmo: 282, fc: 157 },
  { km: 26, ritmo: 286, fc: 163 },
  { km: 30, ritmo: 307, fc: 168 },
  { km: 33, ritmo: 322, fc: 172 },
  { km: 37, ritmo: 336, fc: 175 },
  { km: 40, ritmo: 330, fc: 175 },
  { km: KM_TOTAL, ritmo: 314, fc: 176 },
];

export interface Trecho {
  id: string;
  inicio: number; // km em que a cena assume
  kmRef: number; // km mostrado no mostrador estático
  rotulo: string;
  titulo: string;
  frase: string;
}

export const TRECHOS: Trecho[] = [
  {
    id: 'largada',
    inicio: 0,
    kmRef: 0,
    rotulo: 'Km 0',
    titulo: 'Largada',
    frase: 'A adrenalina acelera o coração antes mesmo do primeiro passo. Com o ritmo na tela, fica fácil segurar a empolgação e guardar energia para o que vem pela frente.',
  },
  {
    id: 'orla',
    inicio: 6,
    kmRef: 10,
    rotulo: 'Km 10',
    titulo: 'Ritmo de cruzeiro',
    frase: 'A respiração encaixa e a orla passa voando. O relógio confirma que você está no ritmo certo, sem precisar pensar nisso.',
  },
  {
    id: 'meia',
    inicio: 16,
    kmRef: 21.0975,
    rotulo: 'Km 21,1',
    titulo: 'Meia maratona',
    frase: 'Metade do caminho e as pernas ainda respondem. Hora de olhar a frequência cardíaca no pulso e dosar a força para a segunda metade.',
  },
  {
    id: 'muro',
    inicio: 27,
    kmRef: 30,
    rotulo: 'Km 30',
    titulo: 'O muro',
    frase: 'O ritmo pesa e cada quilômetro parece mais longo que o anterior. Com os números no pulso, você sabe exatamente onde está e segue em frente com a cabeça no lugar.',
  },
  {
    id: 'chegada',
    inicio: 38,
    kmRef: KM_TOTAL,
    rotulo: 'Km 42,195',
    titulo: 'Chegada',
    frase: 'O pórtico surge no horizonte e as pernas encontram uma força que você nem sabia que tinha. Na linha de chegada, o relógio guarda o resumo da sua conquista.',
  },
];

// ---------- tabelas pré-calculadas ----------

const PASSO = 0.05;
const N = Math.round(KM_TOTAL / PASSO) + 1;

function suave(t: number) {
  return t * t * (3 - 2 * t);
}

function interpola(km: number, campo: 'ritmo' | 'fc'): number {
  const k = Math.min(Math.max(km, 0), KM_TOTAL);
  for (let i = 1; i < CONTROLES.length; i++) {
    const b = CONTROLES[i]!;
    if (k <= b.km) {
      const a = CONTROLES[i - 1]!;
      const t = (k - a.km) / (b.km - a.km);
      return a[campo] + (b[campo] - a[campo]) * suave(t);
    }
  }
  return CONTROLES[CONTROLES.length - 1]![campo];
}

export const ritmoEm = (km: number) => interpola(km, 'ritmo');
export const fcEm = (km: number) => interpola(km, 'fc');

const tempoTab = new Float64Array(N);
let somaFc = 0;
for (let i = 1; i < N; i++) {
  const meio = (i - 0.5) * PASSO;
  const dt = ritmoEm(meio) * PASSO;
  tempoTab[i] = tempoTab[i - 1]! + dt;
  somaFc += fcEm(meio) * dt;
}

/** Tempo decorrido em segundos ao chegar em `km`. */
export function tempoEm(km: number): number {
  const x = Math.min(Math.max(km, 0), KM_TOTAL) / PASSO;
  const i = Math.min(Math.floor(x), N - 2);
  return tempoTab[i]! + (tempoTab[i + 1]! - tempoTab[i]!) * (x - i);
}

const TEMPO_FINAL = tempoTab[N - 1]!;
export const RESUMO = {
  tempo: TEMPO_FINAL,
  ritmoMedio: TEMPO_FINAL / KM_TOTAL,
  fcMedia: somaFc / TEMPO_FINAL,
  distancia: KM_TOTAL,
};

// ---------- zonas de FC ----------

export const ZONA_CORES = ['#19C3E6', '#4ACB98', '#7BD34B', '#BD9E32', '#FF6A1A'] as const;
const LIMITES = [0.6, 0.7, 0.8, 0.9].map((f) => f * FC_MAX);

export function zonaDeFc(fc: number): 1 | 2 | 3 | 4 | 5 {
  let z = 1;
  for (const l of LIMITES) if (fc >= l) z++;
  return z as 1 | 2 | 3 | 4 | 5;
}

// ---------- rolagem: peso por km ----------
// Mais rolagem por km entre o 24 e o 39, para o muro pesar na mão.

const PESOS: Array<[number, number]> = [
  [0, 1],
  [24, 1],
  [29, 2.6],
  [36, 2.6],
  [39, 1.2],
  [KM_TOTAL, 1.2],
];

function peso(km: number) {
  for (let i = 1; i < PESOS.length; i++) {
    const [kb, wb] = PESOS[i]!;
    if (km <= kb) {
      const [ka, wa] = PESOS[i - 1]!;
      return wa + (wb - wa) * ((km - ka) / (kb - ka));
    }
  }
  return PESOS[PESOS.length - 1]![1];
}

const acum = new Float64Array(N);
for (let i = 1; i < N; i++) acum[i] = acum[i - 1]! + peso((i - 0.5) * PASSO) * PASSO;
export const ROLAGEM_UNIDADES = acum[N - 1]!;

/** Fração da corrida (0 a 1) vira km, respeitando o peso da rolagem. */
export function kmDaFracao(f: number): number {
  const alvo = Math.min(Math.max(f, 0), 1) * ROLAGEM_UNIDADES;
  let lo = 0;
  let hi = N - 1;
  while (hi - lo > 1) {
    const m = (lo + hi) >> 1;
    if (acum[m]! < alvo) lo = m;
    else hi = m;
  }
  const seg = acum[hi]! - acum[lo]!;
  const t = seg > 0 ? (alvo - acum[lo]!) / seg : 0;
  return (lo + t) * PASSO;
}

// ---------- formatação (pt-BR) ----------

export function fmtKm(km: number, casas = 2) {
  return km.toFixed(casas).replace('.', ',');
}

export function fmtTempo(seg: number) {
  const s = Math.max(0, Math.round(seg));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;
  return `${h}:${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

export function fmtRitmo(seg: number) {
  const s = Math.round(seg);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export interface Leitura {
  km: number;
  ritmo: number;
  fc: number;
  tempo: number;
  zona: 1 | 2 | 3 | 4 | 5;
}

export function leituraEm(km: number): Leitura {
  const fc = Math.round(fcEm(km));
  return { km, ritmo: ritmoEm(km), fc, tempo: tempoEm(km), zona: zonaDeFc(fc) };
}

// ---------- "Personalize o seu Garmin" ----------

export interface Variante {
  id: string;
  nome: string;
  alt: string;
}

export interface CorPulseira extends Variante {
  /** as duas cores do swatch desenhado em CSS */
  cores: [string, string];
}

export const CABOS: Variante[] = [
  { id: 'usb-c', nome: 'USB-C', alt: 'Cabo de carga e dados com conector USB-C e a base de carregamento do relógio' },
  { id: 'usb-a', nome: 'USB-A', alt: 'Cabo de carga e dados com conector USB-A e a base de carregamento do relógio' },
];

export const PULSEIRAS: CorPulseira[] = [
  { id: 'amarelo-preto', nome: 'Amarelo e preto', cores: ['#D6F000', '#14171B'], alt: 'Pulseira de silicone amarela com acabamento preto e fivela prateada' },
  { id: 'azul-marinho', nome: 'Azul marinho', cores: ['#1E2E78', '#C3C8CF'], alt: 'Pulseira de silicone azul marinho com fivela prateada' },
  { id: 'branco', nome: 'Branco e cinza', cores: ['#FFFFFF', '#B5BAC1'], alt: 'Pulseira de silicone branca com detalhe cinza e fivela prateada' },
  { id: 'preto', nome: 'Preto', cores: ['#15171B', '#C3C8CF'], alt: 'Pulseira de silicone preta com fivela prateada' },
  { id: 'rosa', nome: 'Rosa', cores: ['#F4A596', '#C3C8CF'], alt: 'Pulseira de silicone rosa com fivela prateada' },
];
