/** Conteúdo e ritmo das cenas. Durações em "vh" de rolagem. */
export const TRANSICAO = 90;

/** Retângulo do copo dentro da imagem da pessoa, em fração (0 a 1). */
export interface CaixaCopo { x: number; y: number; w: number; h: number }

export interface Cena {
  id: string;
  hora?: string;
  /** nome do momento do dia, exibido junto da hora */
  periodo?: string;
  /** posição do sol no arco, de 0 (nascente) a 1 (poente); sem valor, é a lua */
  sol?: number;
  titulo: string;
  frase: string;
  /** rolagem com a cena inteira na tela, antes da transição */
  duracao: number;
  /** vh de rolagem por unidade da animação: acima de 1, a cena passa mais devagar */
  ritmo?: number;
  /** onde a seta do teclado para, em vh depois que a cena abre por inteiro */
  paradas: number[];
  /** cor do copo que se expande ao abrir esta cena */
  veu: string;
  /** cor do degradê que sustenta a frase */
  base: string;
  /** tamanho do título: desktop (vw) e celular (vw) */
  tamanho: [number, number];
  /** copo de onde nasce a transição para a próxima cena */
  copo?: CaixaCopo;
}

export const palavrasAbertura = ['Açaí', 'Chia', 'Granola', 'Fruta'];

export const cenas = {
  abertura: {
    id: 'abertura', titulo: 'Seu dia com Oak',
    frase: 'Conheça o Crunchy, açaí geladinho com granola crocante, chia, frutas e nibs de cacau.',
    // copo vazio, açaí, chia, granola e copo montado
    duracao: 675, ritmo: 1.5, paradas: [0, 156, 234, 381, 652], veu: '#5a1846', base: '#1d0822', tamanho: [14, 23.5],
    copo: { x: 0, y: 0, w: 1, h: 1 },
  },
  amanhecer: {
    id: 'amanhecer', hora: '06:10', periodo: 'Amanhecer', sol: 0.06, titulo: 'Bom dia',
    frase: 'O sol mal apareceu e a primeira onda já pediu um açaí bem gelado.',
    duracao: 140, paradas: [95], veu: '#6b1f47', base: '#2a1030', tamanho: [16.5, 29],
    copo: { x: 0.275, y: 0.418, w: 0.288, h: 0.339 },
  },
  manha: {
    id: 'manha', hora: '09:30', periodo: 'Manhã', sol: 0.3, titulo: 'Treino pago',
    frase: 'Os quilômetros ficaram pra trás e o corpo pede um açaí gelado para recarregar a energia.',
    duracao: 150, paradas: [110], veu: '#f2b632', base: '#3a1512', tamanho: [15, 22],
    copo: { x: 0.3, y: 0.45, w: 0.215, h: 0.253 },
  },
  tarde: {
    id: 'tarde', hora: '15:40', periodo: 'Tarde', sol: 0.72, titulo: 'Pé na rua',
    frase: 'Com um copo para levar, qualquer caminhada fica mais fresca debaixo das árvores.',
    duracao: 150, paradas: [95], veu: '#e9d9bd', base: '#241a14', tamanho: [17, 25],
    copo: { x: 0.193, y: 0.396, w: 0.137, h: 0.153 },
  },
  porDoSol: {
    id: 'por-do-sol', hora: '18:20', periodo: 'Pôr do sol', sol: 0.96, titulo: 'Junta a galera',
    frase: 'O mirante fica laranja e cada amigo pega o seu copo.',
    duracao: 140, paradas: [115], veu: '#e2604f', base: '#2a0f2e', tamanho: [13, 25],
    copo: { x: 0.422, y: 0.508, w: 0.102, h: 0.235 },
  },
  noite: {
    id: 'noite', hora: '21:00', periodo: 'Noite', titulo: 'Escolha o seu',
    frase: 'A noite pede mais um, e a vontade fica dividida entre esses três sabores.',
    // uma parada por sabor
    duracao: 240, paradas: [70, 135, 210], veu: '#5a1846', base: '#14061a', tamanho: [15.5, 24],
  },
} satisfies Record<string, Cena>;

export const ordem: Cena[] = [cenas.abertura, cenas.amanhecer, cenas.manha, cenas.tarde, cenas.porDoSol, cenas.noite];

/** Momento (em vh) em que cada cena está totalmente aberta. */
export const inicios = ordem.map((_, i) =>
  ordem.slice(0, i).reduce((soma, c) => soma + c.duracao + TRANSICAO, 0));

/** Rolagem total, sem contar a altura da própria tela. */
export const rolagemTotal = inicios[inicios.length - 1] + ordem[ordem.length - 1].duracao;

export const sabores = [
  { id: 'crunchy', nome: 'Crunchy' },
  { id: 'choc-hazelnut', nome: 'Choc Hazelnut' },
  { id: 'crazy4mango', nome: 'Crazy4Mango' },
] as const;
