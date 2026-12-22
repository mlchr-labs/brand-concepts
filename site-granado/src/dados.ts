import type { ImageMetadata } from 'astro';
import i1870 from './assets/decada-1870.png';
import i1900 from './assets/decada-1900.png';
import i1930 from './assets/decada-1930.png';
import i1960 from './assets/decada-1960.png';
import iHoje from './assets/decada-hoje.png';

/** Cada época tem um estilo de rótulo próprio, desenhado em CSS (ver Rotulo.astro). */
export type EstiloRotulo = 'oficina' | 'litografia' | 'deco' | 'moderno' | 'atual';

export interface Decada {
  id: string;
  /** texto da régua e do título do painel */
  ano: string;
  titulo: string;
  frase: string;
  imagem: ImageMetadata;
  alt: string;
  estilo: EstiloRotulo;
  /** nome genérico de botica, impresso no rótulo ilustrativo */
  produto: string;
  detalhe: string;
}

/** Ambientação: o que cabia numa prateleira de botica em cada época. Não são fatos sobre a marca. */
export const decadas: Decada[] = [
  {
    id: 'd1870', ano: '1870', titulo: 'O brilho do vidro âmbar',
    frase: 'Frascos que brilham contra a luz e um cheiro de ervas secas espalhado pelo balcão. Os rótulos de papel tinham moldura fina e uma letra caprichada, bonita de ler de perto.',
    imagem: i1870, estilo: 'oficina', produto: 'Água de Colônia', detalhe: 'Rio de Janeiro',
    alt: 'Frascos de vidro âmbar e um pote de porcelana branca com rótulos em branco, ao lado de um almofariz de bronze, buquês de lavanda e ervas secas sobre um balcão de madeira.',
  },
  {
    id: 'd1900', ano: '1900', titulo: 'Latas que viravam presente',
    frase: 'Flores, medalhões e filetes dourados enfeitavam cada lata litografada. Uma embalagem tão bonita que continuava na penteadeira muito depois de vazia.',
    imagem: i1900, estilo: 'litografia', produto: 'Sabonete de Glicerina', detalhe: 'Fino e perfumado',
    alt: 'Três latas redondas empilhadas, decoradas com flores em verde, vinho e dourado, cada uma com um cartucho em branco. Ao lado, um pote de vidro lapidado e um vaso de latão com hortênsias.',
  },
  {
    id: 'd1930', ano: '1930', titulo: 'Embrulhados com carinho',
    frase: 'Cada sabonete vinha envolto em papel creme e amarrado com fita verde, como um pequeno presente. No rótulo, linhas retas e cantos escalonados davam um ar elegante de cinema antigo.',
    imagem: i1930, estilo: 'deco', produto: 'Sabonete de Alfazema', detalhe: 'Embrulho em papel',
    alt: 'Pilha de seis sabonetes embrulhados em papel creme com fita verde e etiqueta em branco, ao lado de um vaso de vidro com hortênsias brancas, um castiçal dourado e um ramo de alecrim.',
  },
  {
    id: 'd1960', ano: '1960', titulo: 'Um sopro de cor',
    frase: 'Faixas de cor viva e letras limpas deixam a lata de talco e o frasco de colônia com cara de dia ensolarado. Um visual leve e fresco, à altura do perfume suave do talco.',
    imagem: i1960, estilo: 'moderno', produto: 'Pó de Talco', detalhe: 'Lata grande',
    alt: 'Duas latas cilíndricas de talco, uma verde e outra creme, com etiquetas em branco, ao lado de um frasco de colônia com tampa verde e uma esponja de pó, sobre uma prateleira de vidro e latão.',
  },
  {
    id: 'dhoje', ano: 'Hoje', titulo: 'Herança na bancada',
    frase: 'Frascos com válvula sobre o mármore claro, ao lado de uma samambaia viçosa. O rótulo ficou discreto e elegante, e continua dando vontade de pegar o frasco para sentir o perfume de perto.',
    imagem: iHoje, estilo: 'atual', produto: 'Loção Hidratante', detalhe: 'Corpo e mãos',
    alt: 'Cinco frascos de vidro âmbar e transparente com válvula preta e rótulos em branco, junto a uma saboneteira com sabonete, uma samambaia em vaso e uma bancada de mármore com mosaico.',
  },
];
