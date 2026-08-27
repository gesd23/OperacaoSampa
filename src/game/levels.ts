// Mapas dos andares — Operação Sampa. Legenda:
// '#' tijolo paulista | 'S' concreto (Copan) | 'B' azulejo do metrô | 'W' muro de grafite
// 'F' parede c/ bandeira | 'D' porta | 'E' elevador de saída | 'x' gatilho de saída
// 'P' agente | 'G' rastejador alien | 'O' comandante alien | 'C' alien fofinho | 'K' alien corintiano
// 'h' guaraná | 'a' caixa de munição | 't' esmeralda | 'T' coroa imperial

export interface LevelDef {
  name: string;
  subtitle: string;
  rows: string[];
}

const MAP_1: LevelDef = {
  name: "Anhangabaú",
  subtitle: "VALE SUBTERRÂNEO",
  rows: [
    "########################",
    "#P.......C.............#",
    "#...##....####....t....#",
    "#...#t.#..#..#..##.##..#",
    "#...##D#..#h.#..#...#..#",
    "#..M....#.####..##D##..#",
    "#..###..#...C...#....#.#",
    "#..#GG..#.##F##.#.##.#.#",
    "#..#..D.#.#t..#.#.#a.#.#",
    "#..#..#.#.#...#.#.#..#.#",
    "#..####.#.##D##.#.##.#.#",
    "#..K....#.....#.#....#.#",
    "#..####.###.#.#.####.#.#",
    "#..#..#.#O#.#.#....#.#.#",
    "#..#a.#.#.#.#.###..#.#.#",
    "#..##.#.#.#.#K..#..#.#.#",
    "#..#..#.#.#.###.#..#.#.#",
    "#..#.##.#.#...D.#..#.#.#",
    "#..#..C.#.###.#.#..#.#.#",
    "#..##.###...G.#.##.SS..#",
    "#..t.......###..#.SEx..#",
    "#..................SS..#",
    "#......................#",
    "########################",
  ],
};

const MAP_2: LevelDef = {
  name: "Mercadão",
  subtitle: "MERCADO MUNICIPAL",
  rows: [
    "########################",
    "#P.....................#",
    "#...BB...BBBB....G.....#",
    "#...#..B.#..B..##.##...#",
    "#...##.#.#h.B..#...B...#",
    "#...G..#.#..B..##D##...#",
    "#.K....#.####..B....B..#",
    "#..###.#.....B.B.##.B..#",
    "#..#O..#.#####.B.#..B..#",
    "#..#..D#.#t..#.B.#a.B..#",
    "#..#..#..#.C.#.#.#.L#..#",
    "#..####..##D##.#.##.#..#",
    "#.....G..#....B.#....#.#",
    "#..####..#.#F#B.####.#.#",
    "#..#..#..#.#OB.....#.#.#",
    "#..#a.#..#.#..####.#.#.#",
    "#..##.#..#.#..#..#.#.#.#",
    "#..#..#..#.##D#..#.#.#.#",
    "#..#.##..#..C#...#.#.#.#",
    "#..#...###.G.#.###.SS..#",
    "#..T........##....SEx..#",
    "#...G......K.......SS..#",
    "#....M.....C...........#",
    "########################",
  ],
};

const MAP_3: LevelDef = {
  name: "Minhocão",
  subtitle: "COBERTURA DO VIADUTO",
  rows: [
    "########################",
    "#P.....................#",
    "#..##....##....##....#.#",
    "#..#L....#t....#.....#.#",
    "#..#..M..#..O..#..C..#.#",
    "#..##....##....##..###.#",
    "#......................#",
    "#.###..#####..#####..###",
    "#...#..#...#..#...#....#",
    "#.G.#..#.h.#..#.a.#..K.#",
    "#...#..#...#..#...#....#",
    "#.###..##D##..##D##..###",
    "#......................#",
    "#..##....##....##....#.#",
    "#..#.....#O....#L....#.#",
    "#..#..C..#..T..#..M..#.#",
    "#..#..K..#.....#.....#.#",
    "#..##....##....##..###.#",
    "#......................#",
    "#..###..###..###..###..#",
    "#....#..#..h.#..#....#.#",
    "#.a..#.G#....#..#.O..#.#",
    "#..O....#..M.....SSEx..#",
    "########################",
  ],
};

export const LEVELS: LevelDef[] = [MAP_1, MAP_2, MAP_3];

// ---------------------------------------------------------------- parsing

export type PickupType = "health" | "ammo" | "treasure" | "crown";

export interface EnemySpawn {
  x: number;
  y: number;
  type: "guard" | "officer" | "cutie" | "torcedor" | "palmeirense" | "motoboy";
}

export interface PickupSpawn {
  x: number;
  y: number;
  type: PickupType;
}

export interface ParsedLevel {
  w: number;
  h: number;
  grid: Uint8Array; // 0 vazio | 1..7 parede | 5 porta | 6 saída
  doorKeys: number[];
  playerStart: { x: number; y: number; dir: number };
  enemies: EnemySpawn[];
  pickups: PickupSpawn[];
  exitTile: { x: number; y: number } | null;
}

const WALL_ID: Record<string, number> = {
  "#": 1,
  S: 2,
  B: 3,
  W: 4,
  D: 5,
  E: 6,
  F: 7,
};

export function parseLevel(def: LevelDef): ParsedLevel {
  const rows = def.rows;
  const h = rows.length;
  const w = Math.max(...rows.map((r) => r.length));
  const grid = new Uint8Array(w * h);
  const doorKeys: number[] = [];
  const enemies: EnemySpawn[] = [];
  const pickups: PickupSpawn[] = [];
  let playerStart = { x: 1.5, y: 1.5, dir: 0 };
  let exitTile: { x: number; y: number } | null = null;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const ch = x < rows[y].length ? rows[y][x] : "#";
      const idx = y * w + x;
      if (WALL_ID[ch] !== undefined) {
        grid[idx] = WALL_ID[ch];
        if (ch === "D") doorKeys.push(idx);
        continue;
      }
      switch (ch) {
        case "P":
          playerStart = { x: x + 0.5, y: y + 0.5, dir: 0 };
          break;
        case "G":
          enemies.push({ x: x + 0.5, y: y + 0.5, type: "guard" });
          break;
        case "O":
          enemies.push({ x: x + 0.5, y: y + 0.5, type: "officer" });
          break;
        case "C":
          enemies.push({ x: x + 0.5, y: y + 0.5, type: "cutie" });
          break;
        case "K":
          enemies.push({ x: x + 0.5, y: y + 0.5, type: "torcedor" });
          break;
        case "L":
          enemies.push({ x: x + 0.5, y: y + 0.5, type: "palmeirense" });
          break;
        case "M":
          enemies.push({ x: x + 0.5, y: y + 0.5, type: "motoboy" });
          break;
        case "h":
          pickups.push({ x: x + 0.5, y: y + 0.5, type: "health" });
          break;
        case "a":
          pickups.push({ x: x + 0.5, y: y + 0.5, type: "ammo" });
          break;
        case "t":
          pickups.push({ x: x + 0.5, y: y + 0.5, type: "treasure" });
          break;
        case "T":
          pickups.push({ x: x + 0.5, y: y + 0.5, type: "crown" });
          break;
        case "x":
          exitTile = { x, y };
          break;
        default:
          break;
      }
    }
  }
  // tochas (parede tipo 8): posicionamento determinístico e espaçado
  const torchSpots: Array<{ x: number; y: number }> = [];
  const stx = Math.floor(playerStart.x);
  const sty = Math.floor(playerStart.y);
  const cand: Array<{ x: number; y: number; k: number }> = [];
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      if (grid[y * w + x] !== 1) continue;
      const nearOpen =
        grid[(y - 1) * w + x] === 0 ||
        grid[(y + 1) * w + x] === 0 ||
        grid[y * w + x - 1] === 0 ||
        grid[y * w + x + 1] === 0;
      if (nearOpen) cand.push({ x, y, k: (x * 928371 + y * 123457) % 9973 });
    }
  }
  cand.sort((a, b) => a.k - b.k);
  for (const c of cand) {
    if (torchSpots.length >= 9) break;
    if (Math.max(Math.abs(c.x - stx), Math.abs(c.y - sty)) < 3) continue;
    if (
      exitTile &&
      Math.max(Math.abs(c.x - exitTile.x), Math.abs(c.y - exitTile.y)) < 3
    )
      continue;
    let ok = true;
    for (const t of torchSpots) {
      if (Math.max(Math.abs(c.x - t.x), Math.abs(c.y - t.y)) < 3) {
        ok = false;
        break;
      }
    }
    if (!ok) continue;
    torchSpots.push({ x: c.x, y: c.y });
    grid[c.y * w + c.x] = 8;
  }

  return { w, h, grid, doorKeys, playerStart, enemies, pickups, exitTile };
}
