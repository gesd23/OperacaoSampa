// Texturas de parede 64x64 — tema "Operação Sampa": São Paulo invadida por aliens.
// IDs: 1 tijolo paulista | 2 concreto (Copan) | 3 azulejo do metrô | 4 grafite
//      5 porta "SAÍDA" | 6 elevador "SAÍDA" | 7 parede c/ bandeira | 8 lampião (3 frames)
//      9 tijolo c/ gosma alien | 10 concreto úmido | 11/12 cartaz VOTE NO PITTA
//      13 placa AV PAULISTA | 14 mural do Minhocão (variações determinísticas)

export const TEX = 64;

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function makeCanvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}

function shade(hex: string, f: number): string {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.max(0, Math.min(255, Math.round(((n >> 16) & 255) * f)));
  const g = Math.max(0, Math.min(255, Math.round(((n >> 8) & 255) * f)));
  const b = Math.max(0, Math.min(255, Math.round((n & 255) * f)));
  return `rgb(${r},${g},${b})`;
}

function speckle(ctx: CanvasRenderingContext2D, rand: () => number, amount: number, dark: number, light: number) {
  for (let i = 0; i < amount; i++) {
    const x = Math.floor(rand() * TEX);
    const y = Math.floor(rand() * TEX);
    ctx.fillStyle = rand() > 0.5 ? `rgba(0,0,0,${dark})` : `rgba(255,255,255,${light})`;
    ctx.fillRect(x, y, 1 + Math.floor(rand() * 2), 1);
  }
}

/** 1 — tijolo paulista (centro antigo) */
function brickTexture(): HTMLCanvasElement {
  const c = makeCanvas(TEX, TEX);
  const g = c.getContext("2d")!;
  const rand = rng(101);
  g.fillStyle = "#33170f";
  g.fillRect(0, 0, TEX, TEX);
  const bh = 8, bw = 16;
  for (let row = 0; row < TEX / bh; row++) {
    const off = row % 2 === 0 ? 0 : bw / 2;
    for (let col = -1; col < TEX / bw + 1; col++) {
      const v = 0.82 + rand() * 0.36;
      g.fillStyle = shade("#8a4030", v);
      g.fillRect(col * bw + off + 1, row * bh + 1, bw - 2, bh - 2);
      g.fillStyle = shade("#8a4030", v * 1.25);
      g.fillRect(col * bw + off + 1, row * bh + 1, bw - 2, 1);
      g.fillStyle = shade("#8a4030", v * 0.7);
      g.fillRect(col * bw + off + 1, row * bh + bh - 2, bw - 2, 1);
    }
  }
  speckle(g, rand, 320, 0.25, 0.06);
  return c;
}

/** 2 — concreto brutalista (painéis com furos de forma, estilo Copan/MASP) */
function concreteTexture(): HTMLCanvasElement {
  const c = makeCanvas(TEX, TEX);
  const g = c.getContext("2d")!;
  const rand = rng(202);
  g.fillStyle = shade("#78808a", 0.55);
  g.fillRect(0, 0, TEX, TEX);
  for (let p = 0; p < 2; p++) {
    for (let q = 0; q < 2; q++) {
      const v = 0.88 + rand() * 0.24;
      g.fillStyle = shade("#78808a", v);
      g.fillRect(p * 32 + 1, q * 32 + 1, 30, 30);
      g.fillStyle = shade("#78808a", v * 1.2);
      g.fillRect(p * 32 + 1, q * 32 + 1, 30, 2);
      g.fillStyle = shade("#78808a", v * 0.6);
      g.fillRect(p * 32 + 1, q * 32 + 29, 30, 2);
      // furos de forma (brutalismo)
      g.fillStyle = shade("#78808a", v * 0.45);
      g.beginPath();
      g.arc(p * 32 + 8, q * 32 + 16, 2.2, 0, Math.PI * 2);
      g.arc(p * 32 + 24, q * 32 + 16, 2.2, 0, Math.PI * 2);
      g.fill();
    }
  }
  g.strokeStyle = "rgba(20,22,25,0.5)";
  for (let i = 0; i < 4; i++) {
    g.beginPath();
    let x = rand() * TEX, y = rand() * TEX;
    g.moveTo(x, y);
    for (let s = 0; s < 5; s++) {
      x += rand() * 12 - 6; y += rand() * 10;
      g.lineTo(x, y);
    }
    g.stroke();
  }
  speckle(g, rand, 260, 0.22, 0.08);
  return c;
}

/** 3 — azulejo do Metrô Sé (brilho cerâmico azul) */
function subwayTileTexture(): HTMLCanvasElement {
  const c = makeCanvas(TEX, TEX);
  const g = c.getContext("2d")!;
  const rand = rng(303);
  g.fillStyle = "#1b2f52";
  g.fillRect(0, 0, TEX, TEX);
  for (let ty = 0; ty < 8; ty++) {
    const off = ty % 2 === 0 ? 0 : 8;
    for (let tx = -1; tx < 5; tx++) {
      const v = 0.9 + rand() * 0.25;
      g.fillStyle = shade("#2e63b8", v);
      g.fillRect(tx * 16 + off + 1, ty * 8 + 1, 14, 6);
      g.fillStyle = shade("#2e63b8", v * 1.45);
      g.fillRect(tx * 16 + off + 1, ty * 8 + 1, 14, 2);
      g.fillRect(tx * 16 + off + 1, ty * 8 + 1, 2, 6);
      g.fillStyle = "rgba(255,255,255,0.35)";
      g.fillRect(tx * 16 + off + 2, ty * 8 + 2, 2, 1);
    }
  }
  speckle(g, rand, 120, 0.18, 0.1);
  return c;
}

/** 4 — paredão de grafite (Beco do Batman) */
function graffitiTexture(): HTMLCanvasElement {
  const c = makeCanvas(TEX, TEX);
  const g = c.getContext("2d")!;
  const rand = rng(404);
  g.fillStyle = "#241f2b";
  g.fillRect(0, 0, TEX, TEX);
  // respingos e formas
  const cols = ["#e84393", "#00cec9", "#f2b21c", "#4cc95e", "#8e44ad", "#e17055"];
  for (let i = 0; i < 14; i++) {
    g.fillStyle = cols[i % cols.length];
    g.globalAlpha = 0.85;
    const x = rand() * TEX, y = rand() * TEX;
    const w = 6 + rand() * 16, h = 3 + rand() * 10;
    g.fillRect(x, y, w, h);
    // escorrido de tinta
    if (rand() > 0.4) g.fillRect(x + rand() * w, y + h, 2, 4 + rand() * 10);
  }
  g.globalAlpha = 1;
  // tag "SP"
  g.fillStyle = "#f4f0e8";
  g.font = "bold 17px monospace";
  g.fillText("SP", 22, 40);
  g.strokeStyle = "#111017";
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(4, 52);
  g.bezierCurveTo(18, 44, 30, 58, 60, 48);
  g.stroke();
  g.strokeStyle = "#f2b21c";
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(2, 12);
  g.bezierCurveTo(20, 4, 44, 18, 62, 8);
  g.stroke();
  speckle(g, rand, 200, 0.25, 0.05);
  return c;
}

/** mini fonte pixel 3x5 */
const GLYPHS: Record<string, string[]> = {
  E: ["111", "100", "111", "100", "111"],
  X: ["101", "101", "010", "101", "101"],
  I: ["111", "010", "010", "010", "111"],
  T: ["111", "010", "010", "010", "010"],
  S: ["111", "100", "111", "001", "111"],
  A: ["010", "101", "111", "101", "101"],
  D: ["110", "101", "101", "101", "110"],
  V: ["101", "101", "101", "101", "010"],
  O: ["111", "101", "101", "101", "111"],
  N: ["101", "111", "111", "101", "101"],
  P: ["111", "101", "111", "100", "100"],
};

/** coração pixel (5x5) */
function drawHeart(g: CanvasRenderingContext2D, x: number, y: number, color: string) {
  g.fillStyle = color;
  const heart = [".h.h.", "hhhhh", "hhhhh", ".hhh.", "..h.."];
  for (let r = 0; r < heart.length; r++)
    for (let c = 0; c < 5; c++)
      if (heart[r][c] === "h") g.fillRect(x + c, y + r, 1, 1);
}

/** 11/12 — muro grafitado "VOTE NO PITTA ❤" (campanha paulistana clássica) */
function pittaTexture(base: "brick" | "concrete"): HTMLCanvasElement {
  const c = base === "brick" ? brickTexture() : concreteTexture();
  const g = c.getContext("2d")!;
  // cartaz colado na parede
  g.fillStyle = "rgba(240,235,220,0.94)";
  g.fillRect(4, 14, 56, 36);
  g.fillStyle = "#c8322b";
  g.fillRect(4, 14, 56, 3);
  g.fillRect(4, 47, 56, 3);
  drawWord(g, "VOTE NO", 6, 19, 2, "#1a5fb4");
  drawWord(g, "PITTA", 13, 31, 2, "#c8322b");
  // corações pixel
  drawHeart(g, 8, 6, "#ff4d7d");
  drawHeart(g, 51, 4, "#ff4d7d");
  drawHeart(g, 12, 53, "#ff7d9c");
  drawHeart(g, 47, 53, "#ff4d7d");
  // corações emoji
  g.font = "11px serif";
  g.fillText("❤", 27, 12);
  g.fillText("❤", 2, 34);
  g.fillText("❤", 50, 42);
  return c;
}

function drawWord(g: CanvasRenderingContext2D, word: string, x0: number, y0: number, px: number, color: string) {
  g.fillStyle = color;
  let x = x0;
  for (const ch of word) {
    const gl = GLYPHS[ch];
    if (!gl) { x += 4 * px; continue; }
    for (let r = 0; r < 5; r++)
      for (let c = 0; c < 3; c++) if (gl[r][c] === "1") g.fillRect(x + c * px, y0 + r * px, px, px);
    x += 4 * px;
  }
}

function hazardStripes(g: CanvasRenderingContext2D, y: number, h: number) {
  g.fillStyle = "#171307";
  g.fillRect(0, y, TEX, h);
  g.fillStyle = "#f2b21c";
  for (let x = -8; x < TEX; x += 12) {
    g.beginPath();
    g.moveTo(x, y + h); g.lineTo(x + 6, y); g.lineTo(x + 10, y); g.lineTo(x + 4, y + h);
    g.closePath();
    g.fill();
  }
}

/** 5 — porta de metal com placa SAÍDA */
function doorTexture(): HTMLCanvasElement {
  const c = makeCanvas(TEX, TEX);
  const g = c.getContext("2d")!;
  const rand = rng(505);
  g.fillStyle = "#20232a";
  g.fillRect(0, 0, TEX, TEX);
  for (let p = 0; p < 8; p++) {
    g.fillStyle = shade("#565e6b", 0.85 + rand() * 0.3);
    g.fillRect(p * 8 + 1, 0, 6, TEX);
    g.fillStyle = shade("#565e6b", 1.4);
    g.fillRect(p * 8 + 1, 0, 1, TEX);
  }
  // placa verde SAÍDA
  g.fillStyle = "#0b5c2b";
  g.fillRect(14, 14, 36, 16);
  g.strokeStyle = "#e8f5e9";
  g.lineWidth = 1;
  g.strokeRect(14.5, 14.5, 35, 15);
  drawWord(g, "SAIDA", 17, 19, 1, "#e8f5e9");
  // faixa de perigo
  hazardStripes(g, 50, 10);
  g.fillStyle = "#f2b21c";
  g.fillRect(0, 0, TEX, 2);
  speckle(g, rand, 150, 0.25, 0.05);
  return c;
}

/** 6 — elevador de fuga (SAÍDA) */
function exitTexture(): HTMLCanvasElement {
  const c = makeCanvas(TEX, TEX);
  const g = c.getContext("2d")!;
  const rand = rng(606);
  g.fillStyle = shade("#8a731d", 0.5);
  g.fillRect(0, 0, TEX, TEX);
  g.fillStyle = shade("#c9a227", 1);
  g.fillRect(2, 12, 29, 46);
  g.fillStyle = shade("#c9a227", 0.82);
  g.fillRect(33, 12, 29, 46);
  g.fillStyle = shade("#c9a227", 1.35);
  g.fillRect(2, 12, 29, 3);
  g.fillRect(33, 12, 29, 3);
  g.fillStyle = "#171307";
  g.fillRect(31, 12, 2, 46);
  // placa verde SAÍDA no topo
  g.fillStyle = "#0b5c2b";
  g.fillRect(10, 2, 44, 9);
  drawWord(g, "SAIDA", 15, 4, 1, "#e8f5e9");
  hazardStripes(g, 58, 6);
  speckle(g, rand, 120, 0.2, 0.08);
  return c;
}

/** 7 — tijolo com bandeira do Brasil */
function flagTexture(): HTMLCanvasElement {
  const c = brickTexture();
  const g = c.getContext("2d")!;
  // mastro
  g.fillStyle = "#8c8c8c";
  g.fillRect(13, 8, 2, 46);
  // bandeira
  g.fillStyle = "#009739";
  g.fillRect(16, 10, 36, 26);
  g.fillStyle = "#00722c";
  g.fillRect(16, 33, 36, 3);
  g.fillStyle = "#fedd00";
  g.beginPath();
  g.moveTo(34, 13); g.lineTo(48, 23); g.lineTo(34, 33); g.lineTo(20, 23);
  g.closePath();
  g.fill();
  g.fillStyle = "#002776";
  g.beginPath();
  g.arc(34, 23, 6, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = "#f4f0e8";
  g.fillRect(29, 22, 10, 2);
  return c;
}

/** 8 — tijolo com lampião de parede (3 frames de flicker) */
function lampFrames(): HTMLCanvasElement[] {
  const base = brickTexture();
  const bulbColors = ["#ffe08a", "#f2a03c", "#ffd97a"];
  const haloAlphas = [0.5, 0.3, 0.42];
  return bulbColors.map((bulb, i) => {
    const c = makeCanvas(TEX, TEX);
    const g = c.getContext("2d")!;
    g.drawImage(base, 0, 0);
    // halo
    const grad = g.createRadialGradient(32, 26, 2, 32, 26, 22);
    grad.addColorStop(0, `rgba(255,190,90,${haloAlphas[i]})`);
    grad.addColorStop(1, "rgba(255,190,90,0)");
    g.fillStyle = grad;
    g.fillRect(4, 2, 56, 50);
    // braço de metal
    g.fillStyle = "#3a3f47";
    g.fillRect(30, 8, 4, 8);
    // luminária
    g.fillStyle = "#23262c";
    g.fillRect(24, 14, 16, 5);
    g.fillStyle = "#4a505a";
    g.fillRect(24, 14, 16, 1);
    // lâmpada
    g.fillStyle = bulb;
    g.fillRect(26, 19, 12, 6);
    g.fillStyle = "rgba(255,255,255,0.65)";
    g.fillRect(27, 20, 3, 2);
    // cone de luz descendo
    g.fillStyle = `rgba(255,190,90,${haloAlphas[i] * 0.35})`;
    g.beginPath();
    g.moveTo(26, 25);
    g.lineTo(20, 48);
    g.lineTo(44, 48);
    g.lineTo(38, 25);
    g.closePath();
    g.fill();
    return c;
  });
}

/** 9 — tijolo com gosma alienígena escorrendo */
function slimeBrickTexture(): HTMLCanvasElement {
  const c = brickTexture();
  const g = c.getContext("2d")!;
  const rand = rng(909);
  for (let i = 0; i < 7; i++) {
    const x = 3 + Math.floor(rand() * 56);
    const len = 8 + Math.floor(rand() * 30);
    g.fillStyle = "#2c8a3e";
    g.fillRect(x, 0, 3, len);
    g.fillStyle = "#4cc95e";
    g.fillRect(x + 1, 0, 1, len);
    g.fillStyle = "#7fe08a";
    g.fillRect(x + 1, len - 2, 1, 2);
  }
  // poça no rodapé
  g.fillStyle = "#2c8a3e";
  g.fillRect(0, 60, TEX, 4);
  g.fillStyle = "#4cc95e";
  for (let x = 0; x < TEX; x += 6) g.fillRect(x + Math.floor(rand() * 4), 59, 3, 1);
  return c;
}

/** 10 — concreto úmido com limo */
function dampConcreteTexture(): HTMLCanvasElement {
  const c = concreteTexture();
  const g = c.getContext("2d")!;
  const rand = rng(1010);
  for (let i = 0; i < 9; i++) {
    const x = rand() * TEX, y = rand() * TEX;
    g.fillStyle = `rgba(76,150,80,${0.2 + rand() * 0.25})`;
    g.beginPath();
    g.ellipse(x, y, 3 + rand() * 6, 2 + rand() * 4, 0, 0, Math.PI * 2);
    g.fill();
  }
  g.fillStyle = "rgba(30,40,30,0.35)";
  g.fillRect(0, 54, TEX, 10);
  return c;
}

// ------------------------------------------------- piso e teto (buffers 64x64)
const FLOOR_PAL = [0x26282b, 0x2e3033, 0x1f2124, 0x33363a];
const CEIL_PAL = [0x20262c, 0x272e35, 0x181d22, 0x2d343c];

/** asfalto rachado com poças refletindo o céu */
function floorTile(): Uint32Array {
  const buf = new Uint32Array(TEX * TEX);
  const rand = rng(1313);
  // manchas de asfalto
  const blob: Array<{ x: number; y: number; r: number }> = [];
  for (let i = 0; i < 7; i++)
    blob.push({ x: rand() * TEX, y: rand() * TEX, r: 4 + rand() * 7 });
  // poças (2 por tile)
  const puddles = [
    { x: 16, y: 20, rx: 9, ry: 5 },
    { x: 47, y: 48, rx: 7, ry: 4 },
  ];
  const inPuddle = (x: number, y: number) =>
    puddles.some(
      (p) => ((x - p.x) * (x - p.x)) / (p.rx * p.rx) + ((y - p.y) * (y - p.y)) / (p.ry * p.ry) < 1
    );
  for (let y = 0; y < TEX; y++) {
    for (let x = 0; x < TEX; x++) {
      let col: number;
      if (inPuddle(x, y)) {
        const r = rand();
        col = r < 0.72 ? 0x31414f : r < 0.9 ? 0x3d5266 : 0x59748c; // reflexo do céu
      } else {
        const r = rand();
        col = FLOOR_PAL[r < 0.5 ? 0 : r < 0.8 ? 1 : r < 0.92 ? 2 : 3];
        for (const b of blob) {
          const dx = x - b.x, dy = y - b.y;
          if (dx * dx + dy * dy < b.r * b.r) { col = 0x1b1d20; break; }
        }
      }
      buf[y * TEX + x] = 0xff000000 | ((col & 0xff) << 16) | (col & 0xff00) | ((col >> 16) & 0xff);
    }
  }
  // rachaduras
  const crack = (sx: number, sy: number, len: number) => {
    let x = sx, y = sy;
    for (let i = 0; i < len; i++) {
      const ix = Math.floor(x), iy = Math.floor(y);
      if (ix >= 0 && ix < TEX && iy >= 0 && iy < TEX && !inPuddle(ix, iy))
        buf[iy * TEX + ix] = 0xff000000 | 0x101114;
      x += (rand() - 0.4) * 2.2;
      y += (rand() - 0.2) * 1.8;
    }
  };
  crack(8, 4, 14);
  crack(52, 10, 12);
  crack(30, 40, 16);
  crack(5, 55, 12);
  // borda das poças (asfalto molhado mais escuro)
  for (const p of puddles) {
    for (let a = 0; a < 40; a++) {
      const ang = (a / 40) * Math.PI * 2;
      const ix = Math.floor(p.x + Math.cos(ang) * (p.rx + 1));
      const iy = Math.floor(p.y + Math.sin(ang) * (p.ry + 1));
      if (ix >= 0 && ix < TEX && iy >= 0 && iy < TEX)
        buf[iy * TEX + ix] = 0xff000000 | 0x1c2126;
    }
  }
  return buf;
}

function ceilTile(): Uint32Array {
  const buf = new Uint32Array(TEX * TEX);
  const rand = rng(2626);
  for (let y = 0; y < TEX; y++) {
    for (let x = 0; x < TEX; x++) {
      const r = rand();
      let col = CEIL_PAL[r < 0.55 ? 0 : r < 0.85 ? 1 : r < 0.95 ? 2 : 3];
      if (x % 21 < 3) col = 0x12161a; // vigas
      if (y % 32 < 2) col = 0x15191e;
      buf[y * TEX + x] = 0xff000000 | ((col & 0xff) << 16) | (col & 0xff00) | ((col >> 16) & 0xff);
    }
  }
  return buf;
}

/** 13 — tijolo com placa de rua "AV PAULISTA" */
function streetSignTexture(): HTMLCanvasElement {
  const c = brickTexture();
  const g = c.getContext("2d")!;
  g.fillStyle = "rgba(0,0,0,0.25)";
  g.fillRect(8, 19, 50, 16);
  g.fillStyle = "#123c8c";
  g.fillRect(7, 17, 50, 16);
  g.strokeStyle = "#e8f0ff";
  g.lineWidth = 1;
  g.strokeRect(8.5, 18.5, 47, 13);
  drawWord(g, "AV PAULISTA", 11, 21, 1, "#f2f6ff");
  g.fillStyle = "#8c8c8c";
  g.fillRect(30, 33, 3, 22);
  g.fillStyle = "rgba(0,0,0,0.3)";
  g.fillRect(33, 33, 1, 22);
  return c;
}

/** 14 — concreto com mural do Minhocão */
function minhocaoTexture(): HTMLCanvasElement {
  const c = concreteTexture();
  const g = c.getContext("2d")!;
  const rand = rng(1414);
  // céu do mural
  g.fillStyle = "#7fa8c8";
  g.fillRect(4, 6, 56, 20);
  g.fillStyle = "#a8c8dc";
  g.fillRect(4, 6, 56, 6);
  // solzinho
  g.fillStyle = "#f2d24a";
  g.fillRect(48, 9, 5, 5);
  // viaduto elevado
  g.fillStyle = "#565b63";
  g.fillRect(4, 24, 56, 8);
  g.fillStyle = "#6e747e";
  g.fillRect(4, 24, 56, 2);
  // carros no elevado
  const carCols = ["#c8322b", "#f2b21c", "#e8e8e8", "#2e63b8"];
  for (let i = 0; i < 5; i++) {
    g.fillStyle = carCols[i % carCols.length];
    g.fillRect(7 + i * 11, 26, 6, 3);
  }
  // pilares e arcos
  g.fillStyle = "#565b63";
  for (let i = 0; i < 4; i++) g.fillRect(8 + i * 14, 32, 6, 22);
  g.fillStyle = "#3a3e44";
  for (let i = 0; i < 3; i++) {
    g.beginPath();
    g.arc(21 + i * 14, 54, 6, Math.PI, 0);
    g.fill();
  }
  // assinatura do mural
  drawWord(g, "MINHOCAO", 14, 57, 1, "rgba(240,240,240,0.75)");
  speckle(g, rand, 90, 0.15, 0.05);
  return c;
}

export interface TexSet {
  walls: Map<number, HTMLCanvasElement[]>;
  floor: Uint32Array;
  ceil: Uint32Array;
}

export function buildTextures(): TexSet {
  const walls = new Map<number, HTMLCanvasElement[]>();
  walls.set(1, [brickTexture()]);
  walls.set(2, [concreteTexture()]);
  walls.set(3, [subwayTileTexture()]);
  walls.set(4, [graffitiTexture()]);
  walls.set(5, [doorTexture()]);
  walls.set(6, [exitTexture()]);
  walls.set(7, [flagTexture()]);
  walls.set(8, lampFrames());
  walls.set(9, [slimeBrickTexture()]);
  walls.set(10, [dampConcreteTexture()]);
  walls.set(11, [pittaTexture("brick")]);
  walls.set(12, [pittaTexture("concrete")]);
  walls.set(13, [streetSignTexture()]);
  walls.set(14, [minhocaoTexture()]);
  return { walls, floor: floorTile(), ceil: ceilTile() };
}
