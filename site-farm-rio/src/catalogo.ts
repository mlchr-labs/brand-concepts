/** Dados da loja sem imagens: usados no servidor (build) e no navegador. Preços em centavos, todos ilustrativos. */

export const ESTAMPAS = ['boho', 'araras', 'maracuja', 'onca'] as const;
export type EstampaId = (typeof ESTAMPAS)[number];
export const ESTAMPA_PADRAO: EstampaId = 'boho';

export const TAMANHOS = ['PP', 'P', 'M', 'G', 'GG'] as const;
export type Tamanho = (typeof TAMANHOS)[number];
/** Um tamanho esgotado só para mostrar o estado riscado. */
export const INDISPONIVEIS: readonly Tamanho[] = ['PP'];

export const QTD_MIN = 1;
export const QTD_MAX = 5;
export const FRETE_GRATIS_META = 39900;

export interface InfoEstampa {
  id: EstampaId;
  nome: string;
  /** nome curto para rótulos e sacola */
  curto: string;
  /** só a estampa original tem as 5 fotos reais */
  original: boolean;
  texto: string;
}

export const INFO_ESTAMPAS: Record<EstampaId, InfoEstampa> = {
  boho: {
    id: 'boho', nome: 'Jardim Boho', curto: 'Jardim Boho', original: true,
    texto: 'Flores laranja bem abertas, folhagem miúda e um papagaio escondido entre as folhas, sobre um fundo cor de seda. Um jardim com jeito de bordado feito à mão, para levar o verão no corpo e sentir a leveza de um passeio ao ar livre o dia inteiro.',
  },
  araras: {
    id: 'araras', nome: 'Araras Vermelhas', curto: 'Araras', original: false,
    texto: 'Araras vermelhas em pleno voo entre hibiscos e folhas de palmeira, com cores que brilham no sol do meio-dia. Para quem gosta de chegar e ser lembrada, com uma rasteira e um brinco leve deixando a estampa brilhar sozinha.',
  },
  maracuja: {
    id: 'maracuja', nome: 'Flor de Maracujá', curto: 'Maracujá', original: false,
    texto: 'Flores de maracujá roxas e frutas abertas ao meio espalhadas sobre um azul de céu limpo. Fresca como a brisa que chega do mar, acompanha os dias quentes com leveza, seja na feira de domingo ou no fim de tarde com as amigas.',
  },
  onca: {
    id: 'onca', nome: 'Onça Amarela', curto: 'Onça', original: false,
    texto: 'Pintas de onça sobre um amarelo dourado, com orquídeas rosa e folhas de costela-de-adão por cima. Tem a luz quente do fim de tarde e fica linda com os brincos verdes de costela-de-adão.',
  },
};

export const VESTIDO = {
  id: 'vestido',
  nome: 'Vestido Curto Estampado',
  referencia: '373879_58913',
  preco: 29700,
  precoDe: 42900,
  parcelas: 3,
} as const;

export interface Acessorio { id: 'bolsa' | 'sandalia' | 'brinco'; nome: string; detalhe: string; preco: number }
export const ACESSORIOS: readonly Acessorio[] = [
  { id: 'bolsa', nome: 'Bolsa Palha Redonda', detalhe: 'Palha com alça de couro rosa', preco: 25900 },
  { id: 'sandalia', nome: 'Rasteira Trança Colorida', detalhe: 'Tiras trançadas em cinco cores', preco: 21900 },
  { id: 'brinco', nome: 'Brincos Costela-de-Adão', detalhe: 'Folhas esmaltadas em verde e rosa', preco: 12900 },
];

export const ehEstampa = (v: unknown): v is EstampaId => typeof v === 'string' && (ESTAMPAS as readonly string[]).includes(v);
export const ehTamanho = (v: unknown): v is Tamanho => typeof v === 'string' && (TAMANHOS as readonly string[]).includes(v);
export const ehAcessorio = (v: unknown): v is Acessorio['id'] => ACESSORIOS.some((a) => a.id === v);

const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
export const moeda = (centavos: number) => brl.format(centavos / 100).replace(/ /g, ' ');
