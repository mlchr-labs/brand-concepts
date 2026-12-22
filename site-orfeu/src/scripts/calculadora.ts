import { metodos, metodoPadrao, type MetodoId } from '../dados';

/** Arredonda para uma casa e usa vírgula decimal. */
export const formatar = (n: number) => (Math.round(n * 10) / 10).toString().replace('.', ',');

export function calcular(id: MetodoId, ml: number) {
  const m = metodos[id];
  return { min: formatar(ml * m.porMlMin), max: formatar(ml * m.porMlMax), ml, moagem: m.moagem, pontos: m.pontos, regra: m.regra };
}

/** Liga os radios nativos e o slider. O estado padrão já vem renderizado no HTML. */
export function iniciarCalculadora() {
  const raiz = document.querySelector<HTMLElement>('[data-calc]');
  if (!raiz) return;
  const radios = raiz.querySelectorAll<HTMLInputElement>('input[name="metodo"]');
  const faixa = raiz.querySelector<HTMLInputElement>('[data-agua]')!;
  const saida = raiz.querySelector<HTMLOutputElement>('[data-agua-saida]')!;
  const gramas = raiz.querySelector<HTMLElement>('[data-gramas]')!;
  const detalhe = raiz.querySelector<HTMLElement>('[data-detalhe]')!;
  const moagem = raiz.querySelector<HTMLElement>('[data-moagem]')!;
  const pontos = raiz.querySelectorAll<HTMLElement>('[data-ponto]');
  const regra = raiz.querySelector<HTMLElement>('[data-regra]')!;
  const anuncio = raiz.querySelector<HTMLElement>('[data-anuncio]')!;
  let espera = 0;

  const atual = (): MetodoId => (raiz.querySelector<HTMLInputElement>('input[name="metodo"]:checked')?.value as MetodoId) ?? metodoPadrao;

  const pintar = () => {
    const id = atual();
    const r = calcular(id, Number(faixa.value));
    saida.textContent = `${r.ml} ml`;
    gramas.firstChild!.textContent = `${r.min} a ${r.max} `;
    detalhe.textContent = `de café para ${r.ml} ml de água.`;
    moagem.textContent = `Moagem sugerida: ${r.moagem}.`;
    pontos.forEach((p, i) => p.classList.toggle('on', i < r.pontos));
    regra.textContent = r.regra;
    // o leitor de tela recebe o resumo só depois que a pessoa para de mexer
    window.clearTimeout(espera);
    espera = window.setTimeout(() => {
      anuncio.textContent = `${metodos[id].nome}: ${r.min} a ${r.max} gramas de café para ${r.ml} ml de água. Moagem sugerida: ${r.moagem}.`;
    }, 350);
  };

  radios.forEach((radio) => radio.addEventListener('change', () => {
    const m = metodos[radio.value as MetodoId];
    faixa.min = String(m.min); faixa.max = String(m.max); faixa.step = String(m.passo);
    faixa.value = String(m.padrao);
    pintar();
  }));
  faixa.addEventListener('input', pintar);
  pintar();
}
