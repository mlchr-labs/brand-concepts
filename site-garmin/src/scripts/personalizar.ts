import { CABOS, PULSEIRAS } from '../dados';

type Grupo = 'cabo' | 'pulseira';

/** Vitrine "Personalize": troca a imagem da pulseira e do cabo. O HTML já vem no estado padrão. */
export function personalizar() {
  const raiz = document.querySelector<HTMLElement>('[data-personalize]');
  if (!raiz) return;

  const validos: Record<Grupo, Set<string>> = {
    cabo: new Set(CABOS.map((c) => c.id)),
    pulseira: new Set(PULSEIRAS.map((p) => p.id)),
  };

  raiz.querySelectorAll<HTMLInputElement>('input[type="radio"]').forEach((inp) => {
    inp.disabled = false;
    inp.addEventListener('change', () => {
      if (!inp.checked) return;
      const grupo = inp.name as Grupo;
      if (!validos[grupo]?.has(inp.value)) return;
      raiz.querySelectorAll<HTMLElement>(`[data-grupo-img="${grupo}"] .camada`).forEach((c) => {
        c.classList.toggle('ativa', c.dataset.variante === inp.value);
      });
      if (grupo === 'pulseira') {
        const nome = raiz.querySelector<HTMLElement>('[data-cor]');
        if (nome) nome.textContent = inp.dataset.nome ?? '';
      }
    });
  });
}
