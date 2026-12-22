import { ESTAMPA_PADRAO } from '../catalogo';
import { iniciarDemo } from './aviso';
import { qa } from './dom';
import { iniciarCompra } from './compra';
import { iniciarGaleria, lerEstampaDaUrl, selecionar } from './galeria';
import { iniciarRodape } from './rodape';
import { iniciarSacola } from './sacola';

const raiz = document.documentElement;

iniciarDemo();
iniciarRodape();
iniciarGaleria();
const sacola = iniciarSacola();
iniciarCompra(sacola);

// estampa do link (já validada contra a lista); sem animação na carga
const daUrl = lerEstampaDaUrl();
if (daUrl && daUrl !== ESTAMPA_PADRAO) void selecionar(daUrl, { animar: false });

// controles de compra só funcionam com JS: aqui eles são liberados
qa<HTMLInputElement | HTMLButtonElement>('[data-precisa-js]').forEach((n) => { n.disabled = false; });

// GSAP e preloader só entram no modo animado
if (raiz.classList.contains('animado')) {
  void import('./movimento').then((m) => m.movimento());
}
