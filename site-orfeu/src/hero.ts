import pacote from './assets/pacote-recortado.webp';

/** Parâmetros da imagem do topo, compartilhados entre o <link rel="preload"> e o <picture>. */
export const heroPacote = {
  src: pacote,
  larguras: [320, 480, 640, 800],
  // largura = 902/1888 da altura. Desktop: altura min(80vh, 780px). Celular: min(52vh, 460px).
  sizes: '(min-width: 900px) min(38.3vh, 373px), min(24.9vh, 220px)',
  qualidade: 74,
} as const;
