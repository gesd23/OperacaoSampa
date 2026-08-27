// Registro central de arte gerada — espelha a estrutura de assets do projeto:
//   assets/sprites/  alien_corinthians, alien_palmeiras, alien_motoboy,
//                    arma_pistola, arma_metralhadora, arma_sanduiche
//   assets/backgrounds/ fase_mercado, fase_minhocao, fase_anhangabau
//   assets/ui/       titulo, hud_face

import { chromaKey } from "./weapons";

const BASE = "https://image.qwenlm.ai/generated-images";

export const IMG = {
  // ui/titulo.png — screenshot DOS usado na tela de abertura
  titulo: `${BASE}/07b611d2-9208-4809-bbe3-370657cad625/_result.png`,
  // ui/hud_face.png — retrato do Agente Sampa
  hudFace: `${BASE}/a05f14f4-341f-471b-86a7-99dfc3af2973/_result.png`,
  // backgrounds/
  faseAnhangabau: `${BASE}/32743506-4827-4fdf-a90d-c1dcff762ff6/_result.png`,
  faseMercado: `${BASE}/13524274-640e-46c3-8918-5defa597e837/_result.png`,
  faseMinhocao: `${BASE}/26a8c17d-9835-493f-b2e4-f825127ba151/_result.png`,
};

/** sprites/ — aliens com fundo preto (chroma key → transparência) */
export function loadEnemyImages(
  onReady: (imgs: Array<HTMLCanvasElement | null>) => void
) {
  const srcs = [
    // alien_palmeiras.png
    `${BASE}/314022a5-4fe9-4ddc-93e8-39fb11ae9e7b/_result.png`,
    // alien_motoboy.png
    `${BASE}/c3790f44-63d1-4b36-bb99-44491e7b57fd/_result.png`,
  ];
  const out: Array<HTMLCanvasElement | null> = [null, null];
  let pending = srcs.length;
  const finish = () => {
    if (--pending === 0) onReady(out);
  };
  srcs.forEach((src, i) => {
    const img = new Image();
    img.onload = () => {
      try {
        out[i] = chromaKey(img, 96);
      } catch {
        out[i] = null;
      }
      finish();
    };
    img.onerror = finish;
    img.src = src;
  });
}

/** ui/hud_face.png — retrato quadrado para o painel do HUD */
export function loadFaceImage(onReady: (img: HTMLCanvasElement | null) => void) {
  const img = new Image();
  img.onload = () => {
    try {
      onReady(chromaKey(img, 96));
    } catch {
      onReady(null);
    }
  };
  img.onerror = () => onReady(null);
  img.src = IMG.hudFace;
}
