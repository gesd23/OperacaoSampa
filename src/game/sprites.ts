// Sprites pixel art — tema "Operação Sampa": aliens invasores em São Paulo.
// Rastejadores verdes, comandantes roxos, gosma, guaraná, munição, esmeralda e coroa imperial.

function makeCanvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}

export function drawPixels(rows: string[], palette: Record<string, string>): HTMLCanvasElement {
  const h = rows.length;
  const w = Math.max(...rows.map((r) => r.length));
  const c = makeCanvas(w, h);
  const g = c.getContext("2d")!;
  for (let y = 0; y < h; y++) {
    const row = rows[y];
    for (let x = 0; x < row.length; x++) {
      const ch = row[x];
      if (ch === "." || ch === " ") continue;
      const col = palette[ch];
      if (!col) continue;
      g.fillStyle = col;
      g.fillRect(x, y, 1, 1);
    }
  }
  return c;
}

// ------------------------------------------------ alien rastejador (verde)
const ALIEN_PAL = {
  H: "#3fae4e", // cabeça/corpo
  h: "#7fe08a", // destaque
  d: "#2c8a3e", // sombra
  B: "#8ae096", // barriga
  E: "#0b120b", // olhos
  W: "#c8ffd0", // brilho do olho
  m: "#123016", // boca
  L: "#256e33", // pernas
  A: "#2c8a3e", // garras
  p: "#eaff6b", // plasma
};

// H cabeça | h brilho | B barriga | E olho | W pupila | m boca | A garra | L perna
const ALIEN_WALK_A = [
  "....HHHHHH....",
  "...HhHHHHhH...",
  "..HhHHHHHHhH..",
  "..HEEHHHHEEH..",
  "..HEWEHHHEWEH.",
  "..HHHHmmHHHH..",
  "...HHHmmHHH...",
  "....HHHHHH....",
  "...BBBBBBBB...",
  "..ABBhhhhBBA..",
  ".AABBBBBBBBAA.",
  ".A.BBBBBBBB.A.",
  ".A.BBBBBBBB.A.",
  "...BBBBBBBB...",
  "...BB....BB...",
  "...LL....LL...",
  "...LL....LL...",
  "..LL......LL..",
  "..L........L..",
];

const ALIEN_WALK_B = [
  "....HHHHHH....",
  "...HhHHHHhH...",
  "..HhHHHHHHhH..",
  "..HEEHHHHEEH..",
  "..HEWEHHHEWEH.",
  "..HHHHmmHHHH..",
  "...HHHmmHHH...",
  "....HHHHHH....",
  "...BBBBBBBB...",
  "..ABBhhhhBBA..",
  ".AABBBBBBBBAA.",
  ".A.BBBBBBBB.A.",
  ".A.BBBBBBBB.A.",
  "...BBBBBBBB...",
  "...BB....BB...",
  "..LL......LL..",
  ".LL........LL.",
  ".LL........LL.",
  "..L........L..",
];

const ALIEN_ATTACK = [
  "....HHHHHH....",
  "...HhHHHHhH...",
  "..HhHHHHHHhH..",
  "..HEEHHHHEEH..",
  "..HEWEHHHEWEH.",
  "..HHmmmmHHHH..",
  "...HHmmmHHH...",
  "....HHHHHH....",
  "...BBBBBBBB...",
  "..pBBhhhhBBp..",
  ".ppBBBBBBBBpp.",
  ".ApBBBBBBBBpA.",
  ".A.BBBBBBBB.A.",
  "...BBBBBBBB...",
  "...BB....BB...",
  "...LL....LL...",
  "...LL....LL...",
  "..LL......LL..",
  "..L........L..",
];

const ALIEN_PAIN = [
  "....HHHHHH....",
  "...HhHHHHhH...",
  "..HhHHHHHHhH..",
  "..HxxHHHHHxxH.",
  "..HxExHHHExEH.",
  "..HHHHmmHHHH..",
  "...HHHmmHHH...",
  "....HHHHHH....",
  "...BBBBBBBB...",
  "..ABBhhhhBBA..",
  ".A.BBBBBBBB.A.",
  "..ABBBBBBBA...",
  "..ABBBBBBBA...",
  "...BBBBBBBB...",
  "...BB....BB...",
  "...LL....LL...",
  "...LL....LL...",
  "..LL......LL..",
  "..L........L..",
];

// ------------------------------------------------ comandante alien (roxo)
const OFFICER_PAL = {
  H: "#8e44ad",
  h: "#c98ff0",
  d: "#6a2fa0",
  B: "#d8b4f2",
  E: "#120818",
  W: "#ffd6ff",
  m: "#2a1040",
  L: "#5d2790",
  A: "#6a2fa0",
  p: "#ff6be0",
  C: "#ffd94a", // crista
};

const OFFICER_WALK_A = [
  "......CC......",
  ".....CCCC.....",
  "....HHHHHH....",
  "...HhHHHHhH...",
  "..HEEHHHHEEH..",
  "..HEWEHHHEWEH.",
  "..HHHHmmHHHH..",
  "....HHHHHH....",
  "...BBBBBBBB...",
  "..ABBhhhhBBA..",
  ".AABBBBBBBBAA.",
  ".A.BBBBBBBB.A.",
  ".A.BBBBBBBB.A.",
  "...BBBBBBBB...",
  "...BB....BB...",
  "...LL....LL...",
  "...LL....LL...",
  "..LL......LL..",
  "..L........L..",
];

const OFFICER_WALK_B = [
  "......CC......",
  ".....CCCC.....",
  "....HHHHHH....",
  "...HhHHHHhH...",
  "..HEEHHHHEEH..",
  "..HEWEHHHEWEH.",
  "..HHHHmmHHHH..",
  "....HHHHHH....",
  "...BBBBBBBB...",
  "..ABBhhhhBBA..",
  ".AABBBBBBBBAA.",
  ".A.BBBBBBBB.A.",
  ".A.BBBBBBBB.A.",
  "...BBBBBBBB...",
  "...BB....BB...",
  "..LL......LL..",
  ".LL........LL.",
  ".LL........LL.",
  "..L........L..",
];

const OFFICER_ATTACK = [
  "......CC......",
  ".....CCCC.....",
  "....HHHHHH....",
  "...HhHHHHhH...",
  "..HEEHHHHEEH..",
  "..HEWEHHHEWEH.",
  "..HHmmmmHHHH..",
  "....HHHHHH....",
  "...BBBBBBBB...",
  "..pBBhhhhBBp..",
  ".ppBBBBBBBBpp.",
  ".ApBBBBBBBBpA.",
  ".A.BBBBBBBB.A.",
  "...BBBBBBBB...",
  "...BB....BB...",
  "...LL....LL...",
  "...LL....LL...",
  "..LL......LL..",
  "..L........L..",
];

const OFFICER_PAIN = [
  "......CC......",
  ".....CCCC.....",
  "....HHHHHH....",
  "...HhHHHHhH...",
  "..HxxHHHHHxxH.",
  "..HxExHHHExEH.",
  "..HHHHmmHHHH..",
  "....HHHHHH....",
  "...BBBBBBBB...",
  "..ABBhhhhBBA..",
  ".A.BBBBBBBB.A.",
  "..ABBBBBBBA...",
  "..ABBBBBBBA...",
  "...BBBBBBBB...",
  "...BB....BB...",
  "...LL....LL...",
  "...LL....LL...",
  "..LL......LL..",
  "..L........L..",
];

// ------------------------------------------------ gosma (corpo dissolvido)
const GOO_PAL = {
  g: "#3fae4e",
  G: "#2c8a3e",
  E: "#0b120b",
  W: "#c8ffd0",
};
const GOO_ROWS = [
  "....gggggg....",
  "..gGggggggGg..",
  ".ggggEggWgggg.",
  ".gGggggggggGg.",
  "..gg..ggg..gg.",
];
const GOO_OFFICER_PAL = {
  g: "#a365c9",
  G: "#7a3fa0",
  E: "#120818",
  W: "#ffd6ff",
};
const GOO_YELLOW_PAL = {
  g: "#e8c34a",
  G: "#b8962f",
  E: "#3a2f0a",
  W: "#fff3b0",
};

// ------------------------------------------------ alien fofinho (rosa kawaii)
const CUTE_PAL = {
  P: "#ffb6c8", // corpo
  h: "#ff4d7d", // coração / antena
  W: "#ffffff", // branco do olho
  E: "#4a2b38", // pupila
  s: "#ffffff", // brilho do olho
  r: "#ff85a8", // bochecha
  m: "#d14d72", // boca
  F: "#f49cb4", // pezinhos
  x: "#8a5568", // olhinhos X (dano)
  t: "#9ad7ff", // lágrima
};

const CUTE_WALK_A = [
  ".......hh.....",
  "......hhhh....",
  ".......hh.....",
  ".......P......",
  "....PPPPPP....",
  "...PPPPPPPP...",
  "..PPPPPPPPPP..",
  ".PPWWWPPWWWPP.",
  ".PPWEsPPsEWPP.",
  ".PPPPPPPPPPPP.",
  ".PPrPPPPPPPrP.",
  "..PPPPPPPPPP..",
  "..PPPmmmPPP...",
  "...PPPPPPPP...",
  "....PPPPPP....",
  "....PP..PP....",
  "...FF....FF...",
  "..FF......FF..",
];

const CUTE_WALK_B = [
  ".......hh.....",
  "......hhhh....",
  ".......hh.....",
  ".......P......",
  "....PPPPPP....",
  "...PPPPPPPP...",
  "..PPPPPPPPPP..",
  ".PPWWWPPWWWPP.",
  ".PPWEsPPsEWPP.",
  ".PPPPPPPPPPPP.",
  ".PPrPPPPPPPrP.",
  "..PPPPPPPPPP..",
  "..PPPmmmPPP...",
  "...PPPPPPPP...",
  "....PPPPPP....",
  "...PP....PP...",
  "..FF......FF..",
  ".FF........FF.",
];

const CUTE_ATTACK = [
  ".......hh.....",
  "......hhhh....",
  ".......hh.....",
  ".......P......",
  "....PPPPPP....",
  "...PPPPPPPP...",
  "..PPPPPPPPPP..",
  ".PPWWWPPWWWPP.",
  ".PPWEsPPsEWPP.",
  ".PPPPPPPPPPPP.",
  ".PPrPPPPPPPrP.",
  "..PPPPPPPPPP..",
  "..PPmmmmPPPP..",
  "...PPhhPPPP...",
  "...PPhhPPPP...",
  "....PPPPPP....",
  "....PP..PP....",
  "...FF....FF...",
];

const CUTE_PAIN = [
  ".......hh.....",
  "......hhhh....",
  ".......hh.....",
  ".......P......",
  "....PPPPPP....",
  "...PPPPPPPP...",
  "..PPPPPPPPPP..",
  ".PPx.xPPx.xPP.",
  ".PP.x.PP.x.PP.",
  ".PPtPPPPPPPPP.",
  ".PPrPPPPPPPrP.",
  "..PPPPPPPPPP..",
  "..PPPmmmPPP...",
  "...PPPPPPPP...",
  "....PPPPPP....",
  "....PP..PP....",
  "...FF....FF...",
  "..FF......FF..",
];

const CUTE_GOO = [
  "...PPPPPPPP...",
  ".PPxPPPPPPxPP.",
  "PPPPPPPPPPPPPP",
  "PPPPmmmmPPPPPP",
  ".PPPPPPPPPPPP.",
  "..PPPPPPPPPP..",
];

// ------------------------------------------------ alien corintiano (disfarce)
const TORCEDOR_PAL = {
  H: "#9aa3ad", // pele cinza
  h: "#c3cad3", // brilho
  d: "#6b7480", // sombra
  E: "#0b0d10", // olhões pretos
  W: "#d8e6f2", // brilho do olho
  J: "#f2f2f2", // camisa branca
  P: "#15161a", // listras/shorts pretos
  G: "#2c8a3e", // arma de raio
  p: "#7fe08a", // brilho da arma
  L: "#6b7480", // pernas
};

const TORCEDOR_WALK_A = [
  "....HHHHHH....",
  "...HHHHHHHH...",
  "..HHHHHHHHHH..",
  "..HEEHHHHEEH..",
  "..HWEHHHHWEH..",
  "..HHHHddHHHH..",
  "...HHHHHHHH...",
  "....HHHHHH....",
  "...JJJJJJJJ...",
  "..PJPJPJPJPJ..",
  ".dJPJPJPJPJPd.",
  ".dPJPJPJPJPJd.",
  "..JPJPJPJPJP..",
  "..PJPJPJPJPJ..",
  "..PPPPPPPPPP..",
  "...HH....HH...",
  "...HH....HH...",
  "..LL......LL..",
];

const TORCEDOR_WALK_B = [
  "....HHHHHH....",
  "...HHHHHHHH...",
  "..HHHHHHHHHH..",
  "..HEEHHHHEEH..",
  "..HWEHHHHWEH..",
  "..HHHHddHHHH..",
  "...HHHHHHHH...",
  "....HHHHHH....",
  "...JJJJJJJJ...",
  "..JPJPJPJPJP..",
  ".dPJPJPJPJPJd.",
  ".dJPJPJPJPJPd.",
  "..PJPJPJPJPJ..",
  "..JPJPJPJPJP..",
  "..PPPPPPPPPP..",
  "..HH......HH..",
  ".HH........HH.",
  ".LL........LL.",
];

const TORCEDOR_ATTACK = [
  "....HHHHHH....",
  "...HHHHHHHH...",
  "..HHHHHHHHHH..",
  "..HEEHHHHEEH..",
  "..HWEHHHHWEH..",
  "..HHHHddHHHH..",
  "...HHHHHHHH...",
  "....HHHHHH....",
  "...JJJJJJJGG..",
  "..PJPJPJPJGGp.",
  ".dJPJPJPJPJGp.",
  ".dPJPJPJPJPJ..",
  "..JPJPJPJPJP..",
  "..PJPJPJPJPJ..",
  "..PPPPPPPPPP..",
  "...HH....HH...",
  "...HH....HH...",
  "..LL......LL..",
];

const TORCEDOR_PAIN = [
  "....HHHHHH....",
  "...HHHHHHHH...",
  "..HHHHHHHHHH..",
  "..HEEHHHHEEH..",
  "..HWEHHHHWEH..",
  "..HHHddddHHH..",
  "...HHHHHHHH...",
  ".d..HHHHHH..d.",
  ".dJ.JJJJJJ.Jd.",
  "..PJPJPJPJPJ..",
  "..JPJPJPJPJP..",
  "..PJPJPJPJPJ..",
  "..JPJPJPJPJP..",
  "..PJPJPJPJPJ..",
  "..PPPPPPPPPP..",
  "...HH....HH...",
  "...HH....HH...",
  "..LL......LL..",
];

const TORCEDOR_GOO = [
  "....gggg....",
  "..gggggggg..",
  ".gggEggWggg.",
  ".GgggggggggG",
  "..gg..gg..g.",
];
const TORCEDOR_GOO_PAL = { g: "#9aa3ad", G: "#6b7480", E: "#0b0d10", W: "#c3cad3" };

// ------------------------------------------------ sanduíche de mortadela (arma)
const MORTADELA_PAL = {
  B: "#e8a24c", // pão
  b: "#c47f32", // sombra do pão
  M: "#f2a8b8", // mortadela
  m: "#d97f96", // mortadela escura
  F: "#ffffff", // gordura
  V: "#6fe07a", // alface
  T: "#e8543f", // tomate
  k: "#a5673f", // mão
};
const MORTADELA_ROWS = [
  "...BBBBBBBBBBBBBBBB...",
  "..BbBBBBBBBBBBBBBBbB..",
  ".BBbBBBBBBBBBBBBBBbBB.",
  "VVVVVVVVVVVVVVVVVVVVVV",
  "MMMMMMMMMMMMMMMMMMMMMM",
  "MmFFmMMMMmFFmMMMMmFFmM",
  "MMMMMMMMMMMMMMMMMMMMMM",
  "TTTTTTTTTTTTTTTTTTTTTT",
  "VVVVVVVVVVVVVVVVVVVVVV",
  ".BBBBBBBBBBBBBBBBBBBB.",
  "..bbbbbbbbbbbbbbbbbb..",
  "....kkkkkkkkkkkkkk....",
  "...kkkkkkkkkkkkkkkk...",
];

// ------------------------------------------------ guaraná (vida)
const GUARANA_PAL = {
  k: "#f2b21c", // tampa
  b: "#1f6e38", // vidro escuro
  B: "#2fa353", // vidro
  L: "#f0ead8", // rótulo
  r: "#c8322b", // faixa do rótulo
};
const GUARANA_ROWS = [
  "...kkkk...",
  "...bbbb...",
  "..bBBBBb..",
  ".bBBBBBBb.",
  ".bLLLLLLb.",
  ".bLrrrrLb.",
  ".bLLLLLLb.",
  ".bBBBBBBb.",
  ".bBBBBBBb.",
  ".bBBBBBBb.",
  ".bBBBBBBb.",
  "..bbbbbb..",
];

// ------------------------------------------------ caixa de munição
const AMMO_PAL = {
  K: "#6e5c33",
  d: "#9c8752",
  k: "#8a7a4a",
  y: "#e8c34a",
  M: "#5a4c28",
};
const AMMO_ROWS = [
  "KKKKKKKKKKKK",
  "KddddddddddK",
  "KdyydyydyydK",
  "KdyydyydyydK",
  "KddddddddddK",
  "KkkkkkkkkkkK",
  "KkMMMMMMMMkK",
  "KkkkkkkkkkkK",
  "KddddddddddK",
  "KKKKKKKKKKKK",
];

// ------------------------------------------------ esmeralda (tesouro)
const GEM_PAL = {
  E: "#1a7a44",
  e: "#2ec46b",
  w: "#baf7cf",
  W: "#eafff2",
};
const GEM_ROWS = [
  "...EEEE...",
  "..EeeeeE..",
  ".EeeWweeE.",
  ".EeeeeeeE.",
  "..EeeeeE..",
  "...EeeE...",
  "....EE....",
];

// ------------------------------------------------ coroa imperial
const CROWN_PAL = {
  g: "#f2b21c",
  G: "#b8860b",
  e: "#c8322b",
  u: "#1f6ec8",
};
const CROWN_ROWS = [
  ".....gg.....",
  ".....Gg.....",
  "..g..gg..g..",
  ".gGg.gg.gGg.",
  "gGGgGGGGgGGg",
  "gGeGguGGeGeg",
  "gggggggggggg",
];

// ------------------------------------------------ clarão de disparo
const MUZZLE_PAL = { y: "#fff3b0", Y: "#ffd94a", o: "#f28c1c" };
const MUZZLE_ROWS = [
  "....y....",
  "...yYy...",
  "y..yYy..y",
  ".YoYYYoY.",
  "yYYoOoYYy".replace("O", "y"),
  ".YoYYYoY.",
  "y..yYy..y",
  "...yYy...",
  "....y....",
];

// ------------------------------------------------ armas (visão em 1ª pessoa)
const WEAPON_PAL = { g: "#1d1e22", G: "#3c3f46", k: "#a5673f", K: "#7c4a2c" };
const PISTOL_ROWS = [
  "........gg........",
  "........gg........",
  "........gGg.......",
  "........gGg.......",
  "........gGg.......",
  ".......ggGgg......",
  ".......gGGGg......",
  ".......gGGGg......",
  ".......gGGGg......",
  "......ggGGGgg.....",
  "......gGGGGGg.....",
  "......gGGGGGg.....",
  "......ggggggg.....",
  ".......kkkkk......",
  "......kkkkkkk.....",
  ".....kkkkkkkkk....",
  ".....kkkkkkkkk....",
  "....kkkkkkkkkkk...",
  "...kkkkkkkkkkkkk..",
];
const MG_ROWS = [
  "...........gggg...........",
  "...........gGGg...........",
  "...........gGGg...........",
  "...........gGGg...........",
  "...........gGGg...........",
  "..........ggGGgg..........",
  "..........gGGGGg..........",
  "........gggGGGGggg........",
  ".......gGGGGGGGGGGg.......",
  ".......gGGGGGGGGGGg.......",
  ".......ggggggggggggg......",
  "...........gGGg...........",
  "...........gGGg...........",
  "..........ggGGgg..........",
  "..........gGGGGg..........",
  "..........gGGGGg..........",
  "..........gggggg..........",
  "...........kkkk...........",
  ".........kkkkkkkk.........",
  "........kkkkkkkkkk........",
  ".......kkkkkkkkkkkk.......",
];

/** brilho radial aditivo (lampiões, esmeraldas) */
function glowSprite(inner: string, mid: string): HTMLCanvasElement {
  const c = makeCanvas(64, 64);
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(32, 32, 2, 32, 32, 30);
  grad.addColorStop(0, inner);
  grad.addColorStop(0.5, mid);
  grad.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  return c;
}

export interface SpriteSet {
  glowWarm: HTMLCanvasElement;
  glowGold: HTMLCanvasElement;
  glowGreen: HTMLCanvasElement;
  guardWalkA: HTMLCanvasElement;
  guardWalkB: HTMLCanvasElement;
  guardAttack: HTMLCanvasElement;
  guardPain: HTMLCanvasElement;
  officerWalkA: HTMLCanvasElement;
  officerWalkB: HTMLCanvasElement;
  officerAttack: HTMLCanvasElement;
  officerPain: HTMLCanvasElement;
  corpse: HTMLCanvasElement;
  corpseOfficer: HTMLCanvasElement;
  gooYellow: HTMLCanvasElement;
  cuteWalkA: HTMLCanvasElement;
  cuteWalkB: HTMLCanvasElement;
  cuteAttack: HTMLCanvasElement;
  cutePain: HTMLCanvasElement;
  cuteGoo: HTMLCanvasElement;
  torcedorWalkA: HTMLCanvasElement;
  torcedorWalkB: HTMLCanvasElement;
  torcedorAttack: HTMLCanvasElement;
  torcedorPain: HTMLCanvasElement;
  torcedorGoo: HTMLCanvasElement;
  mortadela: HTMLCanvasElement;
  medkit: HTMLCanvasElement;
  ammo: HTMLCanvasElement;
  treasure: HTMLCanvasElement;
  crown: HTMLCanvasElement;
  muzzle: HTMLCanvasElement;
  pistol: HTMLCanvasElement;
  mg: HTMLCanvasElement;
}

export function buildSprites(): SpriteSet {
  return {
    glowWarm: glowSprite("rgba(255,176,64,0.6)", "rgba(255,140,40,0.18)"),
    glowGold: glowSprite("rgba(255,214,90,0.55)", "rgba(255,190,60,0.15)"),
    glowGreen: glowSprite("rgba(120,255,170,0.5)", "rgba(80,220,140,0.14)"),
    guardWalkA: drawPixels(ALIEN_WALK_A, ALIEN_PAL),
    guardWalkB: drawPixels(ALIEN_WALK_B, ALIEN_PAL),
    guardAttack: drawPixels(ALIEN_ATTACK, ALIEN_PAL),
    guardPain: drawPixels(ALIEN_PAIN, ALIEN_PAL),
    officerWalkA: drawPixels(OFFICER_WALK_A, OFFICER_PAL),
    officerWalkB: drawPixels(OFFICER_WALK_B, OFFICER_PAL),
    officerAttack: drawPixels(OFFICER_ATTACK, OFFICER_PAL),
    officerPain: drawPixels(OFFICER_PAIN, OFFICER_PAL),
    corpse: drawPixels(GOO_ROWS, GOO_PAL),
    corpseOfficer: drawPixels(GOO_ROWS, GOO_OFFICER_PAL),
    gooYellow: drawPixels(GOO_ROWS, GOO_YELLOW_PAL),
    cuteWalkA: drawPixels(CUTE_WALK_A, CUTE_PAL),
    cuteWalkB: drawPixels(CUTE_WALK_B, CUTE_PAL),
    cuteAttack: drawPixels(CUTE_ATTACK, CUTE_PAL),
    cutePain: drawPixels(CUTE_PAIN, CUTE_PAL),
    cuteGoo: drawPixels(CUTE_GOO, CUTE_PAL),
    torcedorWalkA: drawPixels(TORCEDOR_WALK_A, TORCEDOR_PAL),
    torcedorWalkB: drawPixels(TORCEDOR_WALK_B, TORCEDOR_PAL),
    torcedorAttack: drawPixels(TORCEDOR_ATTACK, TORCEDOR_PAL),
    torcedorPain: drawPixels(TORCEDOR_PAIN, TORCEDOR_PAL),
    torcedorGoo: drawPixels(TORCEDOR_GOO, TORCEDOR_GOO_PAL),
    mortadela: drawPixels(MORTADELA_ROWS, MORTADELA_PAL),
    medkit: drawPixels(GUARANA_ROWS, GUARANA_PAL),
    ammo: drawPixels(AMMO_ROWS, AMMO_PAL),
    treasure: drawPixels(GEM_ROWS, GEM_PAL),
    crown: drawPixels(CROWN_ROWS, CROWN_PAL),
    muzzle: drawPixels(MUZZLE_ROWS, MUZZLE_PAL),
    pistol: drawPixels(PISTOL_ROWS, WEAPON_PAL),
    mg: drawPixels(MG_ROWS, WEAPON_PAL),
  };
}
