// Sprites em pixel art desenhados por código (guardas, oficiais, itens, armas)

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

// ------------------------------------------------ guard / officer bodies
const GUARD_ROWS_WALK_A = [
  "....HHHHHH....",
  "...HHHHHHHH...",
  "...HssssssH...",
  "...sesssses...",
  "...ssssssss...",
  "...sssmmsss...",
  "....ssssss....",
  "..uuuuuuuuuu..",
  ".uuugggggguuu.",
  ".uuugsggsguuu.",
  "..uuuuuuuuuu..",
  "..uuuuuuuuuu..",
  "..BBBBBBBBBB..",
  "..uuuuuuuuuu..",
  "..duuuuuuuud..",
  "..duu....uud..",
  "..duu....uud..",
  "..bbb....bbb..",
  ".bbbb....bbbb.",
];

const GUARD_ROWS_WALK_B = [
  "....HHHHHH....",
  "...HHHHHHHH...",
  "...HssssssH...",
  "...sesssses...",
  "...ssssssss...",
  "...sssmmsss...",
  "....ssssss....",
  "..uuuuuuuuuu..",
  ".uuugggggguuu.",
  ".uuugsggsguuu.",
  "..uuuuuuuuuu..",
  "..uuuuuuuuuu..",
  "..BBBBBBBBBB..",
  "..uuuuuuuuuu..",
  "..duuuuuuuud..",
  ".duu...uuud...",
  ".duu...uuud...",
  ".bbb...bbbb...",
  "bbbb....bbbb..",
];

const GUARD_ROWS_ATTACK = [
  "....HHHHHH....",
  "...HHHHHHHH...",
  "...HssssssH...",
  "...sesssses...",
  "...ssssssss...",
  "...sssOOsss...",
  "....ssssss....",
  "..uuuuuuuuuu..",
  ".uuuuGGGGuuuu.",
  ".uuuksGGskuuu.",
  "..uuuuuuuuuu..",
  "..uuuuuuuuuu..",
  "..BBBBBBBBBB..",
  "..uuuuuuuuuu..",
  "..duuuuuuuud..",
  "..duu....uud..",
  "..duu....uud..",
  "..bbb....bbb..",
  ".bbbb....bbbb.",
];

const GUARD_ROWS_PAIN = [
  "....HHHHHH....",
  "...HHHHHHHH...",
  "...HssssssH...",
  "...sesssses...",
  "...ssssssss...",
  "...sssOOsss...",
  "....ssssss....",
  ".uu.uuuuuu.uu.",
  ".ks.uuuuuu.sk.",
  "..u.uuuuuu.u..",
  "..uuuuuuuuuu..",
  "..uuuuuuuuuu..",
  "..BBBBBBBBBB..",
  "..uuuuuuuuuu..",
  "..duuuuuuuud..",
  "..duu....uud..",
  "..duu....uud..",
  "..bbb....bbb..",
  ".bbbb....bbbb.",
];

const GUARD_PAL = {
  H: "#47532f",
  s: "#e0ad7e",
  e: "#181a14",
  m: "#5d3b26",
  O: "#3c1512",
  u: "#5c6b3c",
  d: "#3f4d27",
  B: "#26221a",
  b: "#211e1a",
  g: "#232428",
  G: "#3c3f46",
  k: "#e0ad7e",
};

const OFFICER_PAL = {
  H: "#3c4350",
  s: "#e3b48c",
  e: "#14161a",
  m: "#5d3b26",
  O: "#3c1512",
  u: "#8b93a4",
  d: "#5c6577",
  B: "#1c1c20",
  b: "#191a1e",
  g: "#1d1e22",
  G: "#383b42",
  k: "#c9c2b2",
};

// ------------------------------------------------ corpse (floor)
const CORPSE_ROWS = [
  "....................",
  "......rrRRRRrr......",
  "...rrRRuuuuRRRRrr...",
  "..RRuuuuuuuuuuuRRR..",
  ".rRRuHHsuuuuuuuuRRr.",
  "..RRuuuuuuuuuuRRRR..",
  "...rrRRuuuuRRRRrr...",
  "......rrRRRRrr......",
];

const CORPSE_PAL = {
  R: "#8a0f0f",
  r: "#560a0a",
  u: "#4c5831",
  H: "#3a4426",
  s: "#c49a6e",
};

const CORPSE_OFFICER_PAL = { ...CORPSE_PAL, u: "#707888", H: "#31363f" };

// ------------------------------------------------ pickups
const MEDKIT_ROWS = [
  "............",
  ".wwwwwwwwww.",
  ".wwwwRRwwww.",
  ".wwwwRRwwww.",
  ".wwRRRRRRww.",
  ".wwRRRRRRww.",
  ".wwwwRRwwww.",
  ".wwwwRRwwww.",
  ".wwwwwwwwww.",
  ".dddddddddd.",
  "............",
];
const MEDKIT_PAL = { w: "#e8e4da", R: "#d81f1f", d: "#9a958a" };

const AMMO_ROWS = [
  "............",
  ".oooooooooo.",
  ".oyyoyyoyyo.",
  ".oooooooooo.",
  ".oddddddddo.",
  ".oddddddddo.",
  ".oooooooooo.",
  "............",
];
const AMMO_PAL = { o: "#5a5f33", y: "#d9a441", d: "#3d4122" };

const TREASURE_ROWS = [
  "....gggg....",
  "...gggggg...",
  "...g.gg.g...",
  "...gggggg...",
  "....gggg....",
  "....g..g....",
  "....g..g....",
  "...gggggg...",
  "..gggggggg..",
  "............",
];
const TREASURE_PAL = { g: "#f2b21c" };

const CROWN_ROWS = [
  "............",
  ".g..g..g..g.",
  ".g.gg.gg.g..",
  ".gggggggggg.",
  ".gRggyygRgg.",
  ".gggggggggg.",
  "..gggggggg..",
  "............",
];
const CROWN_PAL = { g: "#f2b21c", R: "#d81f1f", y: "#ffe08a" };

// ------------------------------------------------ muzzle flash
const MUZZLE_ROWS = [
  "....yy....",
  "y...YY...y",
  ".y.YYYY.y.",
  "..YYYYYY..",
  "yyYYWWYYyy",
  "yyYYWWYYyy",
  "..YYYYYY..",
  ".y.YYYY.y.",
  "y...YY...y",
  "....yy....",
];
const MUZZLE_PAL = { y: "#f2b21c", Y: "#ffd94a", W: "#fff6d0" };

// ------------------------------------------------ weapon viewmodels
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
const WEAPON_PAL = { g: "#1d1e22", G: "#3c3f46", k: "#e0ad7e", K: "#c48f5f" };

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

/** brilho radial aditivo (tochas, tesouros) */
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
    glowGold: glowSprite("rgba(255,224,120,0.55)", "rgba(255,200,80,0.15)"),
    guardWalkA: drawPixels(GUARD_ROWS_WALK_A, GUARD_PAL),
    guardWalkB: drawPixels(GUARD_ROWS_WALK_B, GUARD_PAL),
    guardAttack: drawPixels(GUARD_ROWS_ATTACK, GUARD_PAL),
    guardPain: drawPixels(GUARD_ROWS_PAIN, GUARD_PAL),
    officerWalkA: drawPixels(GUARD_ROWS_WALK_A, OFFICER_PAL),
    officerWalkB: drawPixels(GUARD_ROWS_WALK_B, OFFICER_PAL),
    officerAttack: drawPixels(GUARD_ROWS_ATTACK, OFFICER_PAL),
    officerPain: drawPixels(GUARD_ROWS_PAIN, OFFICER_PAL),
    corpse: drawPixels(CORPSE_ROWS, CORPSE_PAL),
    corpseOfficer: drawPixels(CORPSE_ROWS, CORPSE_OFFICER_PAL),
    medkit: drawPixels(MEDKIT_ROWS, MEDKIT_PAL),
    ammo: drawPixels(AMMO_ROWS, AMMO_PAL),
    treasure: drawPixels(TREASURE_ROWS, TREASURE_PAL),
    crown: drawPixels(CROWN_ROWS, CROWN_PAL),
    muzzle: drawPixels(MUZZLE_ROWS, MUZZLE_PAL),
    pistol: drawPixels(PISTOL_ROWS, WEAPON_PAL),
    mg: drawPixels(MG_ROWS, WEAPON_PAL),
  };
}
