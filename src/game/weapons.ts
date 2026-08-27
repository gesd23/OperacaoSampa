// Armas em 1ª pessoa (pistola.png, metralhadora.png, sanduiche.png).
// As artes vêm com fundo preto puro — o chroma key as deixa transparentes
// e o motor as desenha sobre a cena do raycaster.

/** redimensiona preservando a proporção e remove o fundo preto (alpha suave nas bordas) */
export function chromaKey(img: HTMLImageElement, width: number): HTMLCanvasElement {
  const w = width;
  const h = Math.max(1, Math.round((img.height / img.width) * w));
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d")!;
  g.drawImage(img, 0, 0, w, h);
  const id = g.getImageData(0, 0, w, h);
  const d = id.data;
  for (let i = 0; i < d.length; i += 4) {
    const lum = d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114;
    if (lum < 26) d[i + 3] = 0;
    else if (lum < 66) d[i + 3] = Math.round(((lum - 26) / 40) * d[i + 3]);
  }
  g.putImageData(id, 0, 0);
  return c;
}

export function loadWeaponImages(
  onReady: (imgs: Array<HTMLCanvasElement | null>) => void
) {
  const srcs = [
    "https://image.qwenlm.ai/generated-images/16fd7686-f5ba-4403-9018-55ec542b2a1a/_result.png",
    "https://image.qwenlm.ai/generated-images/3735d2ff-cdde-4ded-8eee-78dd85970ab7/_result.png",
    "https://image.qwenlm.ai/generated-images/c4912d6e-b443-4e6e-95d5-bf7ffe51ed91/_result.png",
  ];
  const out: Array<HTMLCanvasElement | null> = [null, null, null];
  let pending = srcs.length;
  const finish = () => {
    if (--pending === 0) onReady(out);
  };
  srcs.forEach((src, i) => {
    const img = new Image();
    img.onload = () => {
      try {
        out[i] = chromaKey(img, 176);
      } catch {
        out[i] = null;
      }
      finish();
    };
    img.onerror = finish;
    img.src = src;
  });
}
