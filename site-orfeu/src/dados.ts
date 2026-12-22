/** Conteúdo oficial do Orfeu Clássico em Grãos (ver .specs/orfeu-conteudo.md). */

export const notas = ['Caramelo', 'Chocolate', 'Nozes', 'Açúcar mascavo', 'Frutadas'] as const;

export const passos = [
  { id: 'abrir', n: 1, nome: 'Abrir' },
  { id: 'moer', n: 2, nome: 'Moer' },
  { id: 'metodo', n: 3, nome: 'Escolher o método' },
  { id: 'servir', n: 4, nome: 'Servir' },
  { id: 'provar', n: 5, nome: 'Provar' },
  { id: 'acompanhar', n: 6, nome: 'Acompanhar' },
] as const;

export type MetodoId = 'coado' | 'prensa' | 'espresso';

export interface Metodo {
  id: MetodoId;
  nome: string;
  /** água: limites do controle, em ml */
  min: number;
  max: number;
  passo: number;
  padrao: number;
  /** gramas de café por ml de água, faixa do texto oficial */
  porMlMin: number;
  porMlMax: number;
  moagem: 'fina' | 'média' | 'grossa';
  /** quantos dos três pontos da moagem ficam acesos */
  pontos: 1 | 2 | 3;
  regra: string;
}

export const metodos: Record<MetodoId, Metodo> = {
  coado: {
    id: 'coado', nome: 'Coado', min: 100, max: 1000, passo: 50, padrao: 500,
    porMlMin: 0.10, porMlMax: 0.12, moagem: 'média', pontos: 2,
    regra: 'Coado: 10 g a 12 g de café para cada 100 ml de água.',
  },
  prensa: {
    id: 'prensa', nome: 'Prensa francesa', min: 100, max: 1000, passo: 50, padrao: 500,
    porMlMin: 0.10, porMlMax: 0.12, moagem: 'grossa', pontos: 3,
    regra: 'Prensa francesa: 10 g a 12 g de café para cada 100 ml de água.',
  },
  espresso: {
    id: 'espresso', nome: 'Espresso', min: 20, max: 120, passo: 5, padrao: 40,
    porMlMin: 0.20, porMlMax: 0.25, moagem: 'fina', pontos: 1,
    regra: 'Espresso: 8 g a 10 g de café para cada 40 ml de água. Observe as instruções da máquina.',
  },
};

export const ordemMetodos: MetodoId[] = ['coado', 'prensa', 'espresso'];
export const metodoPadrao: MetodoId = 'coado';

export const criterios = [
  'Ser isento de impurezas e defeitos.',
  'Ter atributos sensoriais diferenciados.',
  'Respeitar os critérios de sustentabilidade ambiental, econômica e social.',
  'Ter rastreabilidade certificada.',
  'Buscar continuamente a excelência.',
] as const;

export const harmonizacao = ['Bolos secos frutados', 'Mil folhas', 'Petit fours'] as const;

/** Ficha de prova: escalas decorativas, o texto de cada linha vem do produto. */
export const ficha = {
  torra: { valor: 'Média', total: 3, atual: 2, extremos: ['Clara', 'Escura'] },
  intensidade: { valor: '6', total: 10, atual: 6 },
  acidez: { valor: 'Equilibrada', total: 3, atual: 2, extremos: ['Baixa', 'Alta'] },
  docura: { valor: 'Média', total: 3, atual: 2, extremos: ['Baixa', 'Alta'] },
} as const;

export const urlMarca = 'https://www.cafeorfeu.com.br';
