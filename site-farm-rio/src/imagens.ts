import type { ImageMetadata } from 'astro';
import type { EstampaId, Acessorio } from './catalogo';

import boho1 from './assets/boho-1.jpg';
import boho2 from './assets/boho-2.jpg';
import campanha from './assets/campanha-pedras.jpg';
import boho3 from './assets/boho-3.jpg';
import boho4 from './assets/boho-4.jpg';
import modBoho from './assets/estampa-boho.jpg';
import ararasFrente from './assets/araras-frente.jpg';
import ararasDetalhe from './assets/araras-detalhe.jpg';
import modAraras from './assets/estampa-araras.jpg';
import maracujaFrente from './assets/maracuja-frente.jpg';
import maracujaDetalhe from './assets/maracuja-detalhe.jpg';
import modMaracuja from './assets/estampa-maracuja.jpg';
import oncaFrente from './assets/onca-frente.jpg';
import oncaDetalhe from './assets/onca-detalhe.jpg';
import modOnca from './assets/estampa-onca.jpg';
import seloBCorp from './assets/selos/b-corp.avif';
import seloArvores from './assets/selos/arvores.avif';
import bolsa from './assets/acessorio-bolsa.jpg';
import sandalia from './assets/acessorio-sandalia.jpg';
import brinco from './assets/acessorio-brinco.jpg';

export interface Foto { src: ImageMetadata; alt: string }

/** Fotos da galeria por estampa. A original tem as cinco fotos reais; as outras, frente, detalhe e o próprio módulo. */
export const GALERIA: Record<EstampaId, Foto[]> = {
  boho: [
    { src: boho1, alt: 'Vestido Jardim Boho visto de frente, corpo inteiro, com bolsa de pétalas na mão' },
    { src: boho2, alt: 'Vestido Jardim Boho de frente, enquadramento três quartos' },
    { src: boho3, alt: 'Detalhe do busto, com decote em V e detalhe torcido' },
    { src: boho4, alt: 'Costas do vestido, com a amarração ajustável' },
    { src: modBoho, alt: 'Close da estampa Jardim Boho, com flores laranja, folhagem verde e um papagaio sobre fundo cor de seda' },
  ],
  araras: [
    { src: ararasFrente, alt: 'Vestido na estampa Araras Vermelhas, de frente, corpo inteiro' },
    { src: ararasDetalhe, alt: 'Detalhe do busto na estampa Araras Vermelhas' },
    { src: modAraras, alt: 'Close da estampa Araras Vermelhas, com araras vermelhas, hibiscos e palmeiras' },
  ],
  maracuja: [
    { src: maracujaFrente, alt: 'Vestido na estampa Flor de Maracujá, de frente, corpo inteiro' },
    { src: maracujaDetalhe, alt: 'Detalhe do busto na estampa Flor de Maracujá' },
    { src: modMaracuja, alt: 'Close da estampa Flor de Maracujá, com flores de maracujá roxas e frutas cortadas sobre azul' },
  ],
  onca: [
    { src: oncaFrente, alt: 'Vestido na estampa Onça Amarela, de frente, corpo inteiro' },
    { src: oncaDetalhe, alt: 'Detalhe do busto na estampa Onça Amarela' },
    { src: modOnca, alt: 'Close da estampa Onça Amarela, com pintas de onça, orquídeas rosa e folhas verdes sobre amarelo' },
  ],
};

/** Módulo quadrado de cada estampa: amostra circular e faixa "A estampa". */
export const MODULO: Record<EstampaId, ImageMetadata> = {
  boho: modBoho, araras: modAraras, maracuja: modMaracuja, onca: modOnca,
};

export const ACESSORIO_IMG: Record<Acessorio['id'], Foto> = {
  bolsa: { src: bolsa, alt: 'Bolsa redonda de palha com alça de couro rosa' },
  sandalia: { src: sandalia, alt: 'Rasteira de tiras trançadas em fios coloridos' },
  brinco: { src: brinco, alt: 'Brincos em forma de folha de costela-de-adão, esmaltados em verde e rosa' },
};

/** Larguras e sizes da imagem principal: o preload do topo usa exatamente estes valores. */
export const PRINCIPAL = {
  larguras: [480, 720, 960, 1200],
  sizes: '(min-width: 1000px) 40vw, 100vw',
  qualidade: 62,
};

/**
 * Hero institucional do topo: é a imagem LCP da página (eager, fetchpriority alta, preload no <head>).
 * Foto de campanha gerada (imagens/geradas/campanha-pedras.png). Para trocar, ajuste `src`, `alt` e `posicao`.
 */
export const HERO = {
  src: campanha as ImageMetadata,
  alt: 'Sete pessoas sorrindo sobre as pedras da orla do Rio, com o Pão de Açúcar ao fundo, vestindo roupas com estampas de araras, maracujá, onça e flores',
  /** object-position do recorte: prioriza rostos e o Pão de Açúcar */
  posicao: '50% 40%',
  larguras: [640, 960, 1280, 1600, 2000, 2560],
  sizes: '100vw',
  qualidade: 60,
};

/** Selos do rodapé, com altura fixa de exibição em px (largura sai da proporção). */
export const SELOS = [
  { src: seloBCorp, alt: 'Empresa B certificada' },
  { src: seloArvores, alt: '1000 árvores por dia' },
] as const;
export const SELO_ALTURA = 100;
