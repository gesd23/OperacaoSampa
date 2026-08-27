// Texturas de parede 64x64 geradas proceduralmente (estilo Wolfenstein 3D)
// + texturas de chão/teto em buffers Uint32 para floorcasting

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

/** 1 — tijolos vermelhos do castelo */
function brickTexture(): HTMLCanvasElement {
  const c = makeCanvas(TEX, TEX);
  const g = c.getContext("2d")!;
  const rand = rng(101);
  g.fillStyle = "#3d150f";
  g.fillRect(0, 0, TEX, TEX);
  const bh = 8, bw = 16;
  for (let row = 0; row < TEX / bh; row++) {
    const off = row % 2 === 0 ? 0 : bw / 2;
    for (let col = -1; col < TEX / bw + 1; col++) {
      const v = 0.82 + rand() * 0.36;
      g.fillStyle = shade("#8a3123", v);
      g.fillRect(col * bw + off + 1, row * bh + 1, bw - 2, bh - 2);
      g.fillStyle = shade("#8a3123", v * 1.25);
      g.fillRect(col * bw + off + 1, row * bh + 1, bw - 2, 1);
      g.fillStyle = shade("#8a3123", v * 0.7);
      g.fillRect(col * bw + off + 1, row * bh + bh - 2, bw - 2, 1);
    }
  }
  speckle(g, rand, 320, 0.25, 0.06);
  return c;
}

/** 2 — blocos de pedra cinza */
function stoneTexture(): HTMLCanvasElement {
  const c = makeCanvas(TEX, TEX);
  const g = c.getContext("2d")!;
  const rand = rng(202);
  g.fillStyle = "#26292e";
  g.fillRect(0, 0, TEX, TEX);
  const bh = 16, bw = 32;
  for (let row = 0; row < TEX / bh; row++) {
    const off = row % 2 === 0 ? 0 : bw / 2;
    for (let col = -1; col < TEX / bw + 1; col++) {
      const v = 0.85 + rand() * 0.3;
      g.fillStyle = shade("#71787f", v);
      g.fillRect(col * bw + off + 1, row * bh + 1, bw - 2, bh - 2);
      g.fillStyle = shade("#71787f", v * 1.22);
      g.fillRect(col * bw + off + 1, row * bh + 1, bw - 2, 2);
      g.fillStyle = shade("#71787f", v * 0.62);
      g.fillRect(col * bw + off + 1, row * bh + bh - 3, bw - 2, 2);
    }
  }
  g.strokeStyle = "rgba(20,22,25,0.65)";
  for (let i = 0; i < 5; i++) {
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

/** 3 — painel azul (ala militar) */
function blueTexture(): HTMLCanvasElement {
  const c = makeCanvas(TEX, TEX);
  const g = c.getContext("2d")!;
  const rand = rng(303);
  g.fillStyle = shade("#31407c", 0.55);
  g.fillRect(0, 0, TEX, TEX);
  for (let p = 0; p < 4; p++) {
    const v = 0.9 + rand() * 0.2;
    g.fillStyle = shade("#3c4f96", v);
    g.fillRect(p * 16 + 1, 4, 14, 56);
    g.fillStyle = shade("#3c4f96", v * 1.3);
    g.fillRect(p * 16 + 1, 4, 14, 3);
    g.fillStyle = shade("#3c4f96", v * 0.6);
    g.fillRect(p * 16 + 1, 56, 14, 4);
    g.fillStyle = shade("#3c4f96", v * 1.55);
    g.fillRect(p * 16 + 2, 8, 2, 2);
    g.fillRect(p * 16 + 12, 8, 2, 2);
    g.fillRect(p * 16 + 2, 52, 2, 2);
    g.fillRect(p * 16 + 12, 52, 2, 2);
  }
  g.fillStyle = shade("#31407c", 0.4);
  g.fillRect(0, 0, TEX, 4);
  g.fillRect(0, 60, TEX, 4);
  speckle(g, rand, 200, 0.25, 0.07);
  return c;
}

/** 4 — madeira (escritórios) */
function woodTexture(): HTMLCanvasElement {
  const c = makeCanvas(TEX, TEX);
  const g = c.getContext("2d")!;
  const rand = rng(404);
  g.fillStyle = "#2c1c0c";
  g.fillRect(0, 0, TEX, TEX);
  for (let p = 0; p < 8; p++) {
    const v = 0.8 + rand() * 0.4;
    g.fillStyle = shade("#6f4a22", v);
    g.fillRect(p * 8 + 1, 0, 6, TEX);
    g.fillStyle = shade("#6f4a22", v * 1.25);
    g.fillRect(p * 8 + 1, 0, 1, TEX);
    g.strokeStyle = shade("#6f4a22", v * 0.7);
    for (let s = 0; s < 3; s++) {
      const x = p * 8 + 2 + Math.floor(rand() * 4);
      g.beginPath();
      g.moveTo(x, 0);
      g.bezierCurveTo(x + 2, 20, x - 2, 44, x + 1, 64);
      g.stroke();
    }
  }
  g.fillStyle = "#1c1108";
  g.fillRect(0, 30, TEX, 2);
  speckle(g, rand, 160, 0.2, 0.05);
  return c;
}

/** 5 — porta de metal */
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
  g.fillStyle = "#2b2f37";
  g.fillRect(16, 18, 32, 26);
  g.strokeStyle = "#f2b21c";
  g.lineWidth = 2;
  g.strokeRect(17, 19, 30, 24);
  g.fillStyle = "#f2b21c";
  g.beginPath();
  g.moveTo(32, 22); g.lineTo(42, 31); g.lineTo(32, 40); g.lineTo(22, 31);
  g.closePath();
  g.fill();
  g.fillStyle = "#2b2f37";
  g.fillRect(30, 29, 4, 4);
  for (let x = -8; x < TEX; x += 12) {
    g.fillStyle = "#f2b21c";
    g.beginPath();
    g.moveTo(x, 64); g.lineTo(x + 6, 52); g.lineTo(x + 12, 52); g.lineTo(x + 6, 64);
    g.closePath();
    g.fill();
  }
  g.fillStyle = "#f2b21c";
  g.fillRect(0, 0, TEX, 2);
  speckle(g, rand, 150, 0.25, 0.05);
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
};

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

/** 6 — parede do elevador de saída (EXIT) */
function exitTexture(): HTMLCanvasElement {
  const c = makeCanvas(TEX, TEX);
  const g = c.getContext("2d")!;
  const rand = rng(606);
  g.fillStyle = shade("#8a731d", 0.5);
  g.fillRect(0, 0, TEX, TEX);
  g.fillStyle = shade("#c9a227", 1);
  g.fillRect(2, 6, 29, 54);
  g.fillStyle = shade("#c9a227", 0.82);
  g.fillRect(33, 6, 29, 54);
  g.fillStyle = shade("#c9a227", 1.35);
  g.fillRect(2, 6, 29, 3);
  g.fillRect(33, 6, 29, 3);
  g.fillStyle = "#171307";
  g.fillRect(31, 6, 2, 54);
  g.fillStyle = "#171307";
  g.fillRect(0, 0, TEX, 5);
  g.fillRect(0, 59, TEX, 5);
  g.fillStyle = "#f2b21c";
  for (let x = -6; x < TEX; x += 10) {
    g.beginPath();
    g.moveTo(x, 5); g.lineTo(x + 5, 0); g.lineTo(x + 9, 0); g.lineTo(x + 4, 5);
    g.closePath(); g.fill();
    g.beginPath();
    g.moveTo(x, 64); g.lineTo(x + 5, 59); g.lineTo(x + 9, 59); g.lineTo(x + 4, 64);
    g.closePath(); g.fill();
  }
  drawWord(g, "EXIT", 13, 24, 2, "#171307");
  drawWord(g, "SAIDA", 11, 40, 1, "#171307");
  speckle(g, rand, 120, 0.2, 0.08);
  return c;
}

/** 7 — tijolos com bandeira (detalhe) */
function bannerTexture(): HTMLCanvasElement {
  const c = brickTexture();
  const g = c.getContext("2d")!;
  g.fillStyle = "#7a1010";
  g.fillRect(14, 10, 36, 40);
  g.fillStyle = "#a31616";
  g.fillRect(16, 12, 32, 36);
  g.fillStyle = "#e8e2d2";
  g.beginPath();
  g.arc(32, 28, 8, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = "#7a1010";
  g.fillRect(29, 20, 6, 16);
  g.fillRect(24, 25, 16, 6);
  g.fillStyle = "#3a0a0a";
  g.fillRect(14, 48, 36, 4);
  return c;
}

/** 8 — tocha animada na parede de tijolos (3 quadros) */
function torchFrames(): HTMLCanvasElement[] {
  const flames = [
    { h: 12, w: 7, core: 5, dx: 0 },
    { h: 15, w: 8, core: 6, dx: 1 },
    { h: 10, w: 6, core: 4, dx: -1 },
  ];
  const frames: HTMLCanvasElement[] = [];
  for (let i = 0; i < flames.length; i++) {
    const f = flames[i];
    const c = brickTexture();
    const g = c.getContext("2d")!;
    const cx = 32 + f.dx;
    const baseY = 30;
    // halo de luz na parede
    const glow = g.createRadialGradient(cx, baseY - 8, 2, cx, baseY - 8, 27);
    glow.addColorStop(0, "rgba(255,160,50,0.5)");
    glow.addColorStop(1, "rgba(255,160,50,0)");
    g.fillStyle = glow;
    g.fillRect(0, 0, TEX, TEX);
    // suporte da tocha
    g.fillStyle = "#2a2118";
    g.fillRect(30, 30, 5, 12);
    g.fillStyle = "#4d3a24";
    g.fillRect(29, 28, 7, 3);
    g.fillRect(30, 40, 5, 3);
    // chama em camadas
    g.fillStyle = "#e85d04";
    g.beginPath();
    g.ellipse(cx, baseY - f.h / 2 - 1, f.w / 2 + 2, f.h / 2 + 3, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#ffb428";
    g.beginPath();
    g.ellipse(cx, baseY - f.h / 2, f.w / 2, f.h / 2 + 1, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#ffe98a";
    g.beginPath();
    g.ellipse(cx, baseY - f.h / 3, f.core / 2, f.core, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#fff8dc";
    g.fillRect(cx - 1, baseY - f.core - 2, 2, Math.max(2, f.core - 2));
    // fagulhas
    g.fillStyle = "#ffcf5e";
    g.fillRect(cx + 4 + i, baseY - f.h - 4, 1, 1);
    g.fillRect(cx - 5, baseY - f.h - 1 - i, 1, 1);
    frames.push(c);
  }
  return frames;
}

/** 9 — tijolos manchados de sangue */
function bloodBrickTexture(): HTMLCanvasElement {
  const c = brickTexture();
  const g = c.getContext("2d")!;
  const rand = rng(909);
  g.fillStyle = "rgba(90,8,8,0.85)";
  for (let i = 0; i < 10; i++) {
    g.beginPath();
    g.ellipse(rand() * TEX, rand() * TEX, 2 + rand() * 5, 2 + rand() * 4, rand() * 3, 0, Math.PI * 2);
    g.fill();
  }
  g.fillStyle = "rgba(112,10,10,0.8)";
  for (let i = 0; i < 6; i++) {
    const x = Math.floor(rand() * TEX);
    const y0 = Math.floor(rand() * 30);
    g.fillRect(x, y0, 2, 8 + Math.floor(rand() * 22));
  }
  return c;
}

/** 10 — pedra com musgo */
function mossStoneTexture(): HTMLCanvasElement {
  const c = stoneTexture();
  const g = c.getContext("2d")!;
  const rand = rng(1010);
  for (let i = 0; i < 13; i++) {
    g.fillStyle = `rgba(${70 + Math.floor(rand() * 30)},${100 + Math.floor(rand() * 35)},55,${(0.22 + rand() * 0.25).toFixed(2)})`;
    g.beginPath();
    g.ellipse(rand() * TEX, rand() * TEX, 3 + rand() * 7, 2 + rand() * 5, rand() * 3, 0, Math.PI * 2);
    g.fill();
  }
  return c;
}

/** chão — lajes escuras de pedra com sujeira */
function floorTexture(): HTMLCanvasElement {
  const c = makeCanvas(TEX, TEX);
  const g = c.getContext("2d")!;
  const rand = rng(707);
  g.fillStyle = "#24211c";
  g.fillRect(0, 0, TEX, TEX);
  for (let py = 0; py < 2; py++) {
    for (let px = 0; px < 2; px++) {
      const v = 0.85 + rand() * 0.3;
      g.fillStyle = shade("#4a453a", v);
      g.fillRect(px * 32 + 1, py * 32 + 1, 30, 30);
      g.fillStyle = shade("#4a453a", v * 1.18);
      g.fillRect(px * 32 + 1, py * 32 + 1, 30, 2);
      g.fillStyle = shade("#4a453a", v * 0.66);
      g.fillRect(px * 32 + 1, py * 32 + 28, 30, 3);
    }
  }
  for (let i = 0; i < 9; i++) {
    g.fillStyle = `rgba(18,16,12,${(0.12 + rand() * 0.16).toFixed(2)})`;
    const r = 4 + rand() * 9;
    g.beginPath();
    g.ellipse(8 + rand() * (TEX - 16), 8 + rand() * (TEX - 16), r, r * 0.7, rand() * 3, 0, Math.PI * 2);
    g.fill();
  }
  speckle(g, rand, 380, 0.2, 0.05);
  return c;
}

/** teto — lajes de pedra azuladas */
function ceilTexture(): HTMLCanvasElement {
  const c = makeCanvas(TEX, TEX);
  const g = c.getContext("2d")!;
  const rand = rng(808);
  g.fillStyle = "#17191d";
  g.fillRect(0, 0, TEX, TEX);
  for (let py = 0; py < 2; py++) {
    for (let px = 0; px < 2; px++) {
      const v = 0.85 + rand() * 0.3;
      g.fillStyle = shade("#33383f", v);
      g.fillRect(px * 32 + 1, py * 32 + 1, 30, 30);
      g.fillStyle = shade("#33383f", v * 0.6);
      g.fillRect(px * 32 + 1, py * 32 + 28, 30, 3);
    }
  }
  g.strokeStyle = "rgba(10,11,13,0.6)";
  for (let i = 0; i < 4; i++) {
    g.beginPath();
    let x = rand() * TEX, y = rand() * TEX;
    g.moveTo(x, y);
    for (let s = 0; s < 4; s++) {
      x += rand() * 14 - 7; y += rand() * 12 - 6;
      g.lineTo(x, y);
    }
    g.stroke();
  }
  speckle(g, rand, 300, 0.22, 0.04);
  return c;
}

function toU32(c: HTMLCanvasElement): Uint32Array {
  const d = c.getContext("2d")!.getImageData(0, 0, TEX, TEX);
  return new Uint32Array(d.data.buffer);
}

export interface TexSet {
  walls: Map<number, HTMLCanvasElement[]>; // id -> quadros de animação
  floor: Uint32Array;
  ceil: Uint32Array;
}

export function buildTextures(): TexSet {
  const walls = new Map<number, HTMLCanvasElement[]>();
  walls.set(1, [brickTexture()]);
  walls.set(2, [stoneTexture()]);
  walls.set(3, [blueTexture()]);
  walls.set(4, [woodTexture()]);
  walls.set(5, [doorTexture()]);
  walls.set(6, [exitTexture()]);
  walls.set(7, [bannerTexture()]);
  walls.set(8, torchFrames());
  walls.set(9, [bloodBrickTexture()]);
  walls.set(10, [mossStoneTexture()]);
  return { walls, floor: toU32(floorTexture()), ceil: toU32(ceilTexture()) };
}
