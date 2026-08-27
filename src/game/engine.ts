// Motor de raycasting estilo Wolfenstein 3D (320x200, colunas de textura,
// sprites com z-buffer, portas deslizantes, IA de guardas, HUD temático)

import { buildTextures, TEX } from "./textures";
import { buildSprites, type SpriteSet } from "./sprites";
import { loadWeaponImages } from "./weapons";
import { loadEnemyImages, loadFaceImage } from "./assets";
import { Sfx } from "./audio";
import { LEVELS, parseLevel, type ParsedLevel, type PickupType } from "./levels";

export const VIEW_W = 320;
export const VIEW_H = 200;

export type GameState =
  | "title"
  | "playing"
  | "paused"
  | "dead"
  | "gameover"
  | "levelcomplete"
  | "victory";

export interface HudData {
  hp: number;
  ammo: number;
  score: number;
  lives: number;
  weapon: number;
  levelName: string;
  levelSeq: number;
  fps: number;
  minimap: boolean;
  kills: number;
  totalKills: number;
  time: number;
}

export interface LevelStats {
  levelName: string;
  kills: number;
  totalKills: number;
  treasures: number;
  totalTreasures: number;
  time: number;
  score: number;
}

export interface GameCallbacks {
  onState: (s: GameState, stats?: LevelStats) => void;
  onHud: (h: HudData) => void;
}

type EnemyState = "idle" | "alert" | "chase" | "attack" | "pain" | "dead";

interface Enemy {
  x: number;
  y: number;
  type: "guard" | "officer" | "cutie" | "torcedor" | "palmeirense" | "motoboy";
  hp: number;
  maxHp: number;
  state: EnemyState;
  stateT: number;
  fireCd: number;
  hitFlash: number;
  walkT: number;
  speed: number;
}

interface Pickup {
  x: number;
  y: number;
  type: PickupType;
  taken: boolean;
  phase: number;
}

interface Door {
  x: number;
  y: number;
  open: number;
  opening: boolean;
}

interface Particle {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
  color: string;
}

interface Drawable {
  x: number;
  y: number;
  img: HTMLCanvasElement;
  hScale: number;
  flash: number;
  liftPx: number;
}

const normAngle = (a: number) => {
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
};

export class Game {
  private ctx: CanvasRenderingContext2D;
  private miniCtx: CanvasRenderingContext2D;
  private faceCtx: CanvasRenderingContext2D;
  private cb: GameCallbacks;
  private walls: Map<number, HTMLCanvasElement[]>;
  private floorTex: Uint32Array;
  private ceilTex: Uint32Array;
  private frameCv: HTMLCanvasElement;
  private frameCtx: CanvasRenderingContext2D;
  private frameImg: ImageData;
  private buf32: Uint32Array;
  private vignette: HTMLCanvasElement;
  private torches: Array<{ gx: number; gy: number; seed: number }> = [];
  private rDirX = 1;
  private rDirY = 0;
  private rPlaneX = 0;
  private rPlaneY = 0.66;
  private rInvDet = 1;
  private rHorizon = VIEW_H / 2;
  private spr: SpriteSet;
  private sfx = new Sfx();

  private state: GameState = "title";
  private parsed!: ParsedLevel;
  private levelIndex = 0;
  private doors: Door[] = [];
  private enemies: Enemy[] = [];
  private pickups: Pickup[] = [];
  private particles: Particle[] = [];
  private zbuf = new Float32Array(VIEW_W);

  private px = 1.5;
  private py = 1.5;
  private dir = 0;
  private hp = 100;
  private lives = 3;
  private ammo = 40;
  private score = 0;
  private weapon = 0;
  private weaponImgs: Array<HTMLCanvasElement | null> = [null, null, null];
  private enemyImgs: Array<HTMLCanvasElement | null> = [null, null];
  private faceImg: HTMLCanvasElement | null = null;
  private levelSeq = 0;
  private switchT = 1;
  private kills = 0;
  private totalKills = 0;
  private treasures = 0;
  private totalTreasures = 0;
  private levelTime = 0;
  private totalTime = 0;

  private keys = new Set<string>();
  private mouseFire = false;
  private firePrev = false;
  private fireCd = 0;
  private muzzleT = 0;
  private recoil = 0;
  private swingT = 0;
  private walkT = 0;
  private moving = false;
  private dmgFlash = 0;
  private goldFlash = 0;
  private shake = 0;
  private demoT = 0;
  private minimap = false;

  private fps = 0;
  private fpsAcc = 0;
  private fpsFrames = 0;
  private faceTimer = 1;
  private eyeDir = 0;
  private eyeTimer = 0;
  private lastHud = "";
  private last = 0;
  private raf = 0;
  private destroyed = false;

  private canvas: HTMLCanvasElement;
  private unbinders: Array<() => void> = [];

  constructor(
    canvas: HTMLCanvasElement,
    minimapCanvas: HTMLCanvasElement,
    faceCanvas: HTMLCanvasElement,
    cb: GameCallbacks
  ) {
    this.canvas = canvas;
    canvas.width = VIEW_W;
    canvas.height = VIEW_H;
    this.ctx = canvas.getContext("2d")!;
    this.ctx.imageSmoothingEnabled = false;
    this.miniCtx = minimapCanvas.getContext("2d")!;
    this.faceCtx = faceCanvas.getContext("2d")!;
    this.cb = cb;
    const tex = buildTextures();
    this.walls = tex.walls;
    this.floorTex = tex.floor;
    this.ceilTex = tex.ceil;
    this.frameCv = document.createElement("canvas");
    this.frameCv.width = VIEW_W;
    this.frameCv.height = VIEW_H;
    this.frameCtx = this.frameCv.getContext("2d")!;
    this.frameImg = new ImageData(VIEW_W, VIEW_H);
    this.buf32 = new Uint32Array(this.frameImg.data.buffer);
    this.vignette = this.makeVignette();
    this.spr = buildSprites();
    loadWeaponImages((imgs) => {
      if (!this.destroyed) this.weaponImgs = imgs;
    });
    loadEnemyImages((imgs) => {
      if (!this.destroyed) this.enemyImgs = imgs;
    });
    loadFaceImage((img) => {
      if (!this.destroyed) this.faceImg = img;
    });
    this.loadLevel(0);
    this.bindInput();
    this.last = performance.now();
    const loop = (t: number) => {
      if (this.destroyed) return;
      const dt = Math.min(0.05, (t - this.last) / 1000);
      this.last = t;
      this.tick(dt);
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  }

  destroy() {
    this.destroyed = true;
    cancelAnimationFrame(this.raf);
    this.unbinders.forEach((u) => u());
  }

  // ------------------------------------------------------------- public API
  startGame() {
    this.sfx.unlock();
    this.score = 0;
    this.lives = 3;
    this.hp = 100;
    this.ammo = 40;
    this.weapon = 0;
    this.totalTime = 0;
    this.loadLevel(0);
    this.setState("playing");
    this.sfx.play("levelstart");
  }

  togglePause() {
    if (this.state === "playing") this.setState("paused");
    else if (this.state === "paused") this.setState("playing");
  }

  respawn() {
    if (this.state !== "dead") return;
    this.hp = 100;
    this.loadLevel(this.levelIndex);
    this.setState("playing");
    this.sfx.play("levelstart");
  }

  nextLevel() {
    if (this.state !== "levelcomplete") return;
    if (this.levelIndex + 1 >= LEVELS.length) {
      this.setState("victory", this.makeStats());
      this.sfx.play("win");
      return;
    }
    this.loadLevel(this.levelIndex + 1);
    this.setState("playing");
    this.sfx.play("levelstart");
  }

  // ------------------------------------------------------------- level load
  private loadLevel(i: number) {
    this.levelIndex = i;
    this.parsed = parseLevel(LEVELS[i]);
    this.doors = this.parsed.doorKeys.map((key) => ({
      x: key % this.parsed.w,
      y: Math.floor(key / this.parsed.w),
      open: 0,
      opening: false,
    }));
    this.enemies = this.parsed.enemies.map((e) => ({
      x: e.x,
      y: e.y,
      type: e.type,
      hp: this.enemyMaxHp(e.type),
      maxHp: this.enemyMaxHp(e.type),
      state: "idle" as EnemyState,
      stateT: 0,
      fireCd: 0,
      hitFlash: 0,
      walkT: Math.random() * 10,
      speed: this.enemySpeed(e.type),
    }));
    this.pickups = this.parsed.pickups.map((p, k) => ({
      x: p.x,
      y: p.y,
      type: p.type,
      taken: false,
      phase: k * 1.7,
    }));
    this.particles = [];
    this.px = this.parsed.playerStart.x;
    this.py = this.parsed.playerStart.y;
    this.dir = this.parsed.playerStart.dir;
    this.kills = 0;
    this.totalKills = this.enemies.length;
    this.treasures = 0;
    this.totalTreasures = this.pickups.filter(
      (p) => p.type === "treasure" || p.type === "crown"
    ).length;
    this.levelTime = 0;
    this.dmgFlash = 0;
    this.goldFlash = 0;
    this.shake = 0;
    // âncoras de brilho das tochas (à frente da parede, lado aberto)
    this.torches = [];
    const tw = this.parsed.w;
    const th = this.parsed.h;
    const tg = this.parsed.grid;
    for (let y = 0; y < th; y++) {
      for (let x = 0; x < tw; x++) {
        if (tg[y * tw + x] !== 8) continue;
        let ox = 0;
        let oy = 0;
        if (y > 0 && tg[(y - 1) * tw + x] === 0) oy = -1;
        else if (y < th - 1 && tg[(y + 1) * tw + x] === 0) oy = 1;
        else if (x > 0 && tg[y * tw + x - 1] === 0) ox = -1;
        else if (x < tw - 1 && tg[y * tw + x + 1] === 0) ox = 1;
        this.torches.push({ gx: x + 0.5 + ox * 0.33, gy: y + 0.5 + oy * 0.33, seed: x * 7 + y * 13 });
      }
    }
  }

  private makeStats(): LevelStats {
    return {
      levelName: LEVELS[this.levelIndex].name,
      kills: this.kills,
      totalKills: this.totalKills,
      treasures: this.treasures,
      totalTreasures: this.totalTreasures,
      time: this.totalTime,
      score: this.score,
    };
  }

  private setState(s: GameState, stats?: LevelStats) {
    this.state = s;
    this.cb.onState(s, stats);
  }

  // ------------------------------------------------------------- input
  private bindInput() {
    const kd = (e: KeyboardEvent) => {
      const c = e.code;
      if (
        ["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(c)
      )
        e.preventDefault();
      this.keys.add(c);
      if (c === "Enter" || c === "NumpadEnter") {
        this.sfx.unlock();
        if (this.state === "title" || this.state === "gameover" || this.state === "victory")
          this.startGame();
        else if (this.state === "dead") this.respawn();
        else if (this.state === "levelcomplete") this.nextLevel();
        else if (this.state === "paused") this.setState("playing");
      }
      if (c === "KeyP" && (this.state === "playing" || this.state === "paused"))
        this.togglePause();
      if (c === "Escape" && this.state === "playing") this.setState("paused");
      if (c === "KeyM") this.minimap = !this.minimap;
      if (c === "Digit1" || c === "Digit2" || c === "Digit3") {
        const w = c === "Digit1" ? 0 : c === "Digit2" ? 1 : 2;
        if (this.weapon !== w && this.state === "playing") {
          this.weapon = w;
          this.switchT = 0;
          this.sfx.play("swap");
        }
      }
      if (c === "KeyE") this.tryOpenDoor();
    };
    const ku = (e: KeyboardEvent) => this.keys.delete(e.code);
    const click = () => {
      this.sfx.unlock();
      if (this.state === "playing" && document.pointerLockElement !== this.canvas) {
        try {
          this.canvas.requestPointerLock();
        } catch {
          /* pointer lock opcional */
        }
      }
    };
    const md = () => {
      if (document.pointerLockElement === this.canvas) this.mouseFire = true;
    };
    const mu = () => {
      this.mouseFire = false;
    };
    const mm = (e: MouseEvent) => {
      if (
        document.pointerLockElement === this.canvas &&
        this.state === "playing"
      ) {
        this.dir += e.movementX * 0.0026;
      }
    };
    const cm = (e: Event) => e.preventDefault();
    window.addEventListener("keydown", kd);
    window.addEventListener("keyup", ku);
    this.canvas.addEventListener("click", click);
    this.canvas.addEventListener("contextmenu", cm);
    document.addEventListener("mousedown", md);
    document.addEventListener("mouseup", mu);
    document.addEventListener("mousemove", mm);
    this.unbinders.push(
      () => window.removeEventListener("keydown", kd),
      () => window.removeEventListener("keyup", ku),
      () => this.canvas.removeEventListener("click", click),
      () => this.canvas.removeEventListener("contextmenu", cm),
      () => document.removeEventListener("mousedown", md),
      () => document.removeEventListener("mouseup", mu),
      () => document.removeEventListener("mousemove", mm)
    );
  }

  // ------------------------------------------------------------- helpers
  private doorAt(cx: number, cy: number): Door | undefined {
    return this.doors.find((d) => d.x === cx && d.y === cy);
  }

  private solidAt(cx: number, cy: number): boolean {
    const { w, h, grid } = this.parsed;
    if (cx < 0 || cy < 0 || cx >= w || cy >= h) return true;
    const id = grid[cy * w + cx];
    if (id === 0) return false;
    if (id === 5) {
      const d = this.doorAt(cx, cy);
      return !d || d.open < 0.8;
    }
    return true;
  }

  private canStand(x: number, y: number, r: number): boolean {
    return (
      !this.solidAt(Math.floor(x - r), Math.floor(y - r)) &&
      !this.solidAt(Math.floor(x + r), Math.floor(y - r)) &&
      !this.solidAt(Math.floor(x - r), Math.floor(y + r)) &&
      !this.solidAt(Math.floor(x + r), Math.floor(y + r))
    );
  }

  private rayDist(ox: number, oy: number, dx: number, dy: number, maxDist: number): number {
    let mapX = Math.floor(ox);
    let mapY = Math.floor(oy);
    const deltaX = Math.abs(dx) < 1e-8 ? 1e8 : Math.abs(1 / dx);
    const deltaY = Math.abs(dy) < 1e-8 ? 1e8 : Math.abs(1 / dy);
    let stepX: number, stepY: number, sideX: number, sideY: number;
    if (dx < 0) { stepX = -1; sideX = (ox - mapX) * deltaX; }
    else { stepX = 1; sideX = (mapX + 1 - ox) * deltaX; }
    if (dy < 0) { stepY = -1; sideY = (oy - mapY) * deltaY; }
    else { stepY = 1; sideY = (mapY + 1 - oy) * deltaY; }
    let dist = 0;
    for (let i = 0; i < 80; i++) {
      if (sideX < sideY) { sideX += deltaX; mapX += stepX; dist = sideX - deltaX; }
      else { sideY += deltaY; mapY += stepY; dist = sideY - deltaY; }
      if (dist > maxDist) return maxDist;
      if (this.solidAt(mapX, mapY)) return dist;
    }
    return maxDist;
  }

  private hasLOS(ax: number, ay: number, bx: number, by: number): boolean {
    const dx = bx - ax;
    const dy = by - ay;
    const d = Math.hypot(dx, dy);
    if (d < 0.001) return true;
    return this.rayDist(ax, ay, dx / d, dy / d, d) >= d - 0.15;
  }

  // ------------------------------------------------------------- actions
  private tryOpenDoor() {
    if (this.state !== "playing") return;
    const dx = Math.cos(this.dir);
    const dy = Math.sin(this.dir);
    for (const t of [0.7, 1.4]) {
      const cx = Math.floor(this.px + dx * t);
      const cy = Math.floor(this.py + dy * t);
      const d = this.doorAt(cx, cy);
      if (d && !d.opening && d.open < 1) {
        d.opening = true;
        this.sfx.play("door");
        return;
      }
    }
  }

  private gooColors(type: Enemy["type"]): string[] {
    if (type === "cutie") return ["#ff8fab", "#ff4d7d", "#ffb6c8"]; // gosma rosa fofa
    if (type === "officer") return ["#c98ff0", "#8e44ad", "#d8b4f2"]; // gosma roxa
    if (type === "torcedor") return ["#9aa3ad", "#6b7480", "#c3cad3"]; // gosma cinza
    if (type === "palmeirense") return ["#2c8a3e", "#009739", "#7fe08a"]; // gosma alviverde
    if (type === "motoboy") return ["#e8c34a", "#c89b2e", "#f2d24a"]; // gosma mostarda
    return ["#4cc95e", "#2c8a3e", "#7fe08a"]; // gosma verde
  }

  private enemyMaxHp(t: Enemy["type"]): number {
    switch (t) {
      case "officer": return 60;
      case "torcedor": return 35;
      case "palmeirense": return 35;
      case "motoboy": return 20;
      case "cutie": return 15;
      default: return 25;
    }
  }

  private enemySpeed(t: Enemy["type"]): number {
    switch (t) {
      case "motoboy": return 2.9;
      case "cutie": return 2.5;
      case "officer": return 1.9;
      case "torcedor": return 1.7;
      case "palmeirense": return 1.6;
      default: return 1.4;
    }
  }

  private scoreFor(t: Enemy["type"]): number {
    switch (t) {
      case "officer": return 400;
      case "torcedor": return 250;
      case "palmeirense": return 250;
      case "motoboy": return 150;
      case "cutie": return 50;
      default: return 100;
    }
  }

  private deathSfxFor(t: Enemy["type"]): "cuteDeath" | "sadTrombone" | "vroom" | "death" {
    if (t === "cutie") return "cuteDeath";
    if (t === "torcedor" || t === "palmeirense") return "sadTrombone";
    if (t === "motoboy") return "vroom";
    return "death";
  }

  private alertSfxFor(t: Enemy["type"]): "cuteSqueak" | "whistle" | "horn" | "alert" {
    if (t === "cutie") return "cuteSqueak";
    if (t === "torcedor" || t === "palmeirense") return "whistle";
    if (t === "motoboy") return "horn";
    return "alert";
  }

  private spawnBlood(x: number, y: number, n: number, colors?: string[]) {
    if (!colors) colors = ["#4cc95e", "#2c8a3e", "#7fe08a"];
    for (let i = 0; i < n; i++) {
      this.particles.push({
        x, y,
        z: 0.25 + Math.random() * 0.3,
        vx: (Math.random() - 0.5) * 2.2,
        vy: (Math.random() - 0.5) * 2.2,
        vz: 0.8 + Math.random() * 1.4,
        life: 0.55,
        maxLife: 0.55,
        color: colors[Math.floor(Math.random() * colors.length)],
      });
    }
    if (this.particles.length > 220) this.particles.splice(0, this.particles.length - 220);
  }

  private alertNearby(x: number, y: number, r: number) {
    for (const e of this.enemies) {
      if (e.state === "idle" && Math.hypot(e.x - x, e.y - y) < r) {
        e.state = "alert";
        e.stateT = 0;
      }
    }
  }

  private shoot() {
    if (this.weapon === 2) {
      this.melee();
      return;
    }
    if (this.weapon === 1) {
      if (this.ammo <= 0) { this.sfx.play("empty"); this.weapon = 0; this.switchT = 0; return; }
      this.ammo--;
      this.sfx.play("mg");
    } else {
      this.sfx.play("pistol");
    }
    this.muzzleT = 0.07;
    this.recoil = 1;
    this.shake = Math.max(this.shake, 0.12);

    // casulo ejetado para o lado
    const rgtX = -Math.sin(this.dir);
    const rgtY = Math.cos(this.dir);
    this.particles.push({
      x: this.px + Math.cos(this.dir) * 0.15 + rgtX * 0.22,
      y: this.py + Math.sin(this.dir) * 0.15 + rgtY * 0.22,
      z: 0.42,
      vx: rgtX * (1.1 + Math.random() * 0.6) + Math.cos(this.dir) * 0.3,
      vy: rgtY * (1.1 + Math.random() * 0.6) + Math.sin(this.dir) * 0.3,
      vz: 1.5 + Math.random() * 0.7,
      life: 0.8,
      maxLife: 0.8,
      color: "#e8c34a",
    });

    const spread = this.weapon === 1 ? (Math.random() - 0.5) * 0.05 : 0;
    const ang = this.dir + spread;
    const rdx = Math.cos(ang);
    const rdy = Math.sin(ang);
    const wallDist = this.rayDist(this.px, this.py, rdx, rdy, 24);
    let best: Enemy | null = null;
    let bestDist = 1e9;
    for (const e of this.enemies) {
      if (e.state === "dead") continue;
      const dx = e.x - this.px;
      const dy = e.y - this.py;
      const dist = Math.hypot(dx, dy);
      if (dist > 18 || dist > wallDist + 0.3) continue;
      const diff = Math.abs(normAngle(Math.atan2(dy, dx) - ang));
      if (diff < Math.atan2(0.42, Math.max(0.3, dist)) && dist < bestDist) {
        best = e;
        bestDist = dist;
      }
    }
    if (best) {
      const dmg = this.weapon === 1 ? 10 : 15;
      best.hp -= dmg;
      best.hitFlash = 0.16;
      this.spawnBlood(best.x, best.y, 7, this.gooColors(best.type));
      this.alertNearby(this.px, this.py, 10);
      if (best.hp <= 0) {
        best.state = "dead";
        best.stateT = 0;
        this.kills++;
        this.score += this.scoreFor(best.type);
        this.spawnBlood(best.x, best.y, 16, this.gooColors(best.type));
        this.sfx.play(this.deathSfxFor(best.type));
        if (best.type !== "cutie" && Math.random() < 0.3) {
          this.pickups.push({ x: best.x, y: best.y, type: "ammo", taken: false, phase: Math.random() * 5 });
        }
      } else {
        if (best.state !== "attack") {
          best.state = "pain";
          best.stateT = 0;
        }
        this.sfx.play(best.type === "cutie" ? "cuteSqueak" : "pain");
      }
    }
    this.alertNearby(this.px, this.py, this.weapon === 1 ? 12 : 9);
  }

  /** sanduichada de mortadela — curta distância, sem munição */
  private melee() {
    this.sfx.play("thwack");
    this.swingT = 1;
    this.recoil = 1;
    this.shake = Math.max(this.shake, 0.14);
    const ang = this.dir;
    const wallDist = this.rayDist(this.px, this.py, Math.cos(ang), Math.sin(ang), 2);
    let best: Enemy | null = null;
    let bestDist = 1e9;
    for (const e of this.enemies) {
      if (e.state === "dead") continue;
      const dx = e.x - this.px;
      const dy = e.y - this.py;
      const dist = Math.hypot(dx, dy);
      if (dist > 1.55 || dist > wallDist + 0.25) continue;
      const diff = Math.abs(normAngle(Math.atan2(dy, dx) - ang));
      if (diff < Math.atan2(0.62, Math.max(0.3, dist)) && dist < bestDist) {
        best = e;
        bestDist = dist;
      }
    }
    if (best) {
      best.hp -= 35;
      best.hitFlash = 0.18;
      this.spawnBlood(best.x, best.y, 8, this.gooColors(best.type));
      this.alertNearby(this.px, this.py, 7);
      if (best.hp <= 0) {
        best.state = "dead";
        best.stateT = 0;
        this.kills++;
        this.score += this.scoreFor(best.type);
        this.spawnBlood(best.x, best.y, 16, this.gooColors(best.type));
        this.sfx.play(this.deathSfxFor(best.type));
      } else if (best.state !== "attack") {
        best.state = "pain";
        best.stateT = 0;
        this.sfx.play(best.type === "cutie" ? "cuteSqueak" : "pain");
      }
    }
  }

  private damagePlayer(d: number) {
    if (this.state !== "playing") return;
    this.hp -= d;
    this.dmgFlash = 1;
    this.shake = Math.max(this.shake, 0.4);
    this.sfx.play("hurt");
    this.faceTimer = 1; // força redraw da cara
    if (this.hp <= 0) {
      this.hp = 0;
      this.lives--;
      this.sfx.play("gameover");
      if (this.lives > 0) this.setState("dead");
      else this.setState("gameover");
    }
  }

  // ------------------------------------------------------------- update
  private tick(dt: number) {
    this.fpsAcc += dt;
    this.fpsFrames++;
    if (this.fpsAcc >= 0.5) {
      this.fps = Math.round(this.fpsFrames / this.fpsAcc);
      this.fpsAcc = 0;
      this.fpsFrames = 0;
    }
    if (this.state === "playing") this.update(dt);
    else if (this.state === "title") this.updateDemo(dt);
    this.render();
    this.updateFace(dt);
    this.emitHud();
  }

  private updateDemo(dt: number) {
    this.demoT += dt;
    this.px = 1.5 + Math.sin(this.demoT * 0.5) * 0.35;
    this.py = 1.5 + Math.cos(this.demoT * 0.37) * 0.35;
    this.dir = this.demoT * 0.55;
    this.walkT += dt * 2;
  }

  private update(dt: number) {
    this.levelTime += dt;
    this.totalTime += dt;
    const k = this.keys;

    // ---- rotação por teclado
    const turn = 2.7 * dt;
    if (k.has("ArrowLeft")) this.dir -= turn;
    if (k.has("ArrowRight")) this.dir += turn;

    // ---- movimento
    const run = k.has("ShiftLeft") || k.has("ShiftRight");
    const sp = (run ? 3.4 : 2.1) * dt;
    const cos = Math.cos(this.dir);
    const sin = Math.sin(this.dir);
    let mx = 0;
    let my = 0;
    if (k.has("KeyW") || k.has("ArrowUp")) { mx += cos * sp; my += sin * sp; }
    if (k.has("KeyS") || k.has("ArrowDown")) { mx -= cos * sp; my -= sin * sp; }
    if (k.has("KeyA")) { mx += sin * sp; my -= cos * sp; }
    if (k.has("KeyD")) { mx -= sin * sp; my += cos * sp; }
    this.moving = mx !== 0 || my !== 0;
    if (this.moving) {
      if (this.canStand(this.px + mx, this.py, 0.22)) this.px += mx;
      if (this.canStand(this.px, this.py + my, 0.22)) this.py += my;
      this.walkT += dt * (run ? 11 : 8);
    }

    // ---- portas (auto-abrir por proximidade)
    for (const d of this.doors) {
      if (!d.opening && Math.hypot(d.x + 0.5 - this.px, d.y + 0.5 - this.py) < 0.9) {
        d.opening = true;
        this.sfx.play("door");
      }
      if (d.opening && d.open < 1) d.open = Math.min(1, d.open + dt * 2.4);
    }

    // ---- disparo
    this.fireCd -= dt;
    const firing = k.has("Space") || k.has("ControlLeft") || k.has("ControlRight") || this.mouseFire;
    if (firing && this.fireCd <= 0) {
      const semi = this.weapon === 0;
      if (!semi || !this.firePrev) {
        this.shoot();
        this.fireCd = this.weapon === 1 ? 0.11 : this.weapon === 2 ? 0.42 : 0.34;
      }
    }
    this.firePrev = firing;
    this.muzzleT = Math.max(0, this.muzzleT - dt);
    this.recoil = Math.max(0, this.recoil - dt * 7);
    this.switchT = Math.min(1, this.switchT + dt * 5.5);
    this.swingT = Math.max(0, this.swingT - dt * 5);
    this.dmgFlash = Math.max(0, this.dmgFlash - dt * 2.4);
    this.goldFlash = Math.max(0, this.goldFlash - dt * 3);
    this.shake = Math.max(0, this.shake - dt * 1.6);

    // ---- inimigos
    for (const e of this.enemies) {
      if (e.state === "dead") {
        e.stateT += dt;
        continue;
      }
      e.stateT += dt;
      e.fireCd -= dt;
      e.hitFlash = Math.max(0, e.hitFlash - dt);
      const dx = this.px - e.x;
      const dy = this.py - e.y;
      const dist = Math.hypot(dx, dy);
      const los = dist < 14 ? this.hasLOS(e.x, e.y, this.px, this.py) : false;

      switch (e.state) {
        case "idle":
          if ((dist < 10 && los) || dist < 2.2) {
            e.state = "alert";
            e.stateT = 0;
            this.sfx.play(this.alertSfxFor(e.type));
          }
          break;
        case "alert":
          if (e.stateT > 0.35) { e.state = "chase"; e.stateT = 0; }
          break;
        case "chase": {
          if (dist > 1.2) {
            const step = e.speed * dt;
            const nx = e.x + (dx / dist) * step;
            const ny = e.y + (dy / dist) * step;
            if (this.canStand(nx, e.y, 0.3)) e.x = nx;
            if (this.canStand(e.x, ny, 0.3)) e.y = ny;
            e.walkT += dt * 7;
          }
          if (dist < 8 && los && e.fireCd <= 0) {
            e.state = "attack";
            e.stateT = 0;
          }
          break;
        }
        case "attack":
          if (e.stateT > 0.24 && e.stateT - dt <= 0.24) {
            this.sfx.play(
              e.type === "cutie" ? "cuteShoot" : e.type === "motoboy" ? "horn" : "enemyShoot"
            );
            if (los) {
              const acc = Math.max(0.2, 0.72 - dist * 0.05);
              if (Math.random() < acc) {
                const dmg =
                  e.type === "officer"
                    ? 9 + Math.random() * 10
                    : e.type === "cutie"
                      ? 3 + Math.random() * 5
                      : e.type === "torcedor"
                        ? 7 + Math.random() * 5
                        : e.type === "motoboy"
                          ? 4 + Math.random() * 4
                          : 6 + Math.random() * 8;
                this.damagePlayer(Math.round(dmg));
              }
            }
            e.fireCd = e.type === "officer" ? 0.85 : e.type === "cutie" ? 1.0 : 1.15;
          }
          if (e.stateT > 0.45) { e.state = "chase"; e.stateT = 0; }
          break;
        case "pain":
          if (e.stateT > 0.22) { e.state = "chase"; e.stateT = 0; }
          break;
        default:
          break;
      }
    }

    // separação simples entre inimigos
    for (let i = 0; i < this.enemies.length; i++) {
      const a = this.enemies[i];
      if (a.state === "dead") continue;
      for (let j = i + 1; j < this.enemies.length; j++) {
        const b = this.enemies[j];
        if (b.state === "dead") continue;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const d = Math.hypot(dx, dy);
        if (d > 0.001 && d < 0.6) {
          const push = ((0.6 - d) / 2) * 0.6;
          const ux = dx / d;
          const uy = dy / d;
          if (this.canStand(a.x - ux * push, a.y - uy * push, 0.3)) {
            a.x -= ux * push; a.y -= uy * push;
          }
          if (this.canStand(b.x + ux * push, b.y + uy * push, 0.3)) {
            b.x += ux * push; b.y += uy * push;
          }
        }
      }
    }

    // ---- itens
    for (const p of this.pickups) {
      if (p.taken) continue;
      if (Math.hypot(p.x - this.px, p.y - this.py) < 0.55) {
        p.taken = true;
        this.goldFlash = 0.5;
        switch (p.type) {
          case "health":
            this.hp = Math.min(100, this.hp + 25);
            this.sfx.play("health");
            break;
          case "ammo":
            this.ammo += 10;
            this.sfx.play("pickup");
            break;
          case "treasure":
            this.score += 500;
            this.treasures++;
            this.sfx.play("treasure");
            break;
          case "crown":
            this.score += 1000;
            this.treasures++;
            this.sfx.play("treasure");
            break;
        }
      }
    }

    // ---- partículas
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) { this.particles.splice(i, 1); continue; }
      p.vz -= 4.5 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      if (p.z < 0.01) { p.z = 0.01; p.vz = 0; p.vx *= 0.8; p.vy *= 0.8; }
    }

    // ---- saída de andar
    const ex = this.parsed.exitTile;
    if (
      ex &&
      Math.floor(this.px) === ex.x &&
      Math.floor(this.py) === ex.y
    ) {
      this.setState("levelcomplete", this.makeStats());
      this.sfx.play("win");
    }
  }

  // ------------------------------------------------------------- render
  private render() {
    const g = this.ctx;
    const W = VIEW_W;
    const H = VIEW_H;
    const bob = this.moving
      ? Math.sin(this.walkT) * 2.2
      : Math.sin(performance.now() / 900) * 0.7;
    const horizon = H / 2 + bob;

    g.save();
    if (this.shake > 0) {
      const s = this.shake * 5;
      g.translate(Math.round((Math.random() - 0.5) * s), Math.round((Math.random() - 0.5) * s));
    }

    const dirX = Math.cos(this.dir);
    const dirY = Math.sin(this.dir);
    const planeX = -dirY * 0.66;
    const planeY = dirX * 0.66;

    // teto e chão com textura (floorcasting por linha)
    this.castFloorCeil(horizon, dirX, dirY, planeX, planeY);
    this.frameCtx.putImageData(this.frameImg, 0, 0);
    g.drawImage(this.frameCv, 0, 0);
    // névoa de profundidade sobre chão e teto
    const cf = g.createLinearGradient(0, 0, 0, horizon);
    cf.addColorStop(0, "rgba(0,0,0,0.85)");
    cf.addColorStop(1, "rgba(0,0,0,0.1)");
    g.fillStyle = cf;
    g.fillRect(0, 0, W, Math.ceil(horizon));
    const ff = g.createLinearGradient(0, horizon, 0, H);
    ff.addColorStop(0, "rgba(0,0,0,0.85)");
    ff.addColorStop(1, "rgba(0,0,0,0.03)");
    g.fillStyle = ff;
    g.fillRect(0, Math.floor(horizon), W, H - Math.floor(horizon));

    // câmera da frame atual (usada pelos billboards)
    this.rDirX = dirX;
    this.rDirY = dirY;
    this.rPlaneX = planeX;
    this.rPlaneY = planeY;
    this.rInvDet = 1 / (planeX * dirY - dirX * planeY);
    this.rHorizon = horizon;

    const { w, h, grid } = this.parsed;

    // ---- paredes (raycast por coluna)
    for (let x = 0; x < W; x++) {
      const cameraX = (2 * x) / W - 1;
      const rdx = dirX + planeX * cameraX;
      const rdy = dirY + planeY * cameraX;
      let mapX = Math.floor(this.px);
      let mapY = Math.floor(this.py);
      const deltaX = Math.abs(rdx) < 1e-8 ? 1e8 : Math.abs(1 / rdx);
      const deltaY = Math.abs(rdy) < 1e-8 ? 1e8 : Math.abs(1 / rdy);
      let stepX: number, stepY: number, sideX: number, sideY: number;
      if (rdx < 0) { stepX = -1; sideX = (this.px - mapX) * deltaX; }
      else { stepX = 1; sideX = (mapX + 1 - this.px) * deltaX; }
      if (rdy < 0) { stepY = -1; sideY = (this.py - mapY) * deltaY; }
      else { stepY = 1; sideY = (mapY + 1 - this.py) * deltaY; }

      let perp = 0;
      let side = 0;
      let cell = 0;
      let texX = 0;
      let found = false;

      for (let i = 0; i < 80 && !found; i++) {
        if (sideX < sideY) { sideX += deltaX; mapX += stepX; side = 0; }
        else { sideY += deltaY; mapY += stepY; side = 1; }
        if (mapX < 0 || mapY < 0 || mapX >= w || mapY >= h) { cell = 1; found = true; break; }
        cell = grid[mapY * w + mapX];
        if (cell === 0) continue;
        if (cell === 5) {
          const d = this.doorAt(mapX, mapY);
          const open = d ? d.open : 0;
          if (open > 0.97) { cell = 0; continue; }
          const solidN = this.solidAt(mapX, mapY - 1);
          const solidS = this.solidAt(mapX, mapY + 1);
          const solidE = this.solidAt(mapX + 1, mapY);
          const solidW = this.solidAt(mapX - 1, mapY);
          let vertical: boolean;
          if (solidN && solidS) vertical = true;
          else if (solidE && solidW) vertical = false;
          else if (!solidN && !solidS) vertical = false;
          else if (!solidE && !solidW) vertical = true;
          else vertical = solidN || solidS;
          let tPlane: number;
          let frac: number;
          if (vertical) {
            if (Math.abs(rdx) < 1e-6) { cell = 0; continue; }
            tPlane = (mapX + 0.5 - this.px) / rdx;
            frac = this.py + rdy * tPlane - mapY;
            side = 0;
          } else {
            if (Math.abs(rdy) < 1e-6) { cell = 0; continue; }
            tPlane = (mapY + 0.5 - this.py) / rdy;
            frac = this.px + rdx * tPlane - mapX;
            side = 1;
          }
          if (tPlane >= 0.01 && frac >= open) {
            perp = Math.max(0.02, tPlane * (dirX * rdx + dirY * rdy));
            texX = Math.floor(((frac - open) / (1 - open)) * TEX);
            found = true;
          } else {
            cell = 0; // raio passa pela fresta da porta (ou plano ficou para trás)
          }
          continue;
        }
        perp = side === 0 ? sideX - deltaX : sideY - deltaY;
        const wallX = side === 0 ? this.py + perp * rdy : this.px + perp * rdx;
        let wx = wallX - Math.floor(wallX);
        if ((side === 0 && rdx > 0) || (side === 1 && rdy < 0)) wx = 1 - wx;
        texX = Math.floor(wx * TEX);
        found = true;
      }
      if (!found) { this.zbuf[x] = 1e9; continue; }
      perp = Math.max(0.05, perp);
      this.zbuf[x] = perp;
      const lineH = H / perp;
      const top = horizon - lineH / 2;
      const tex = this.wallTexOf(cell, mapX, mapY);
      g.drawImage(tex, Math.min(TEX - 1, Math.max(0, texX)), 0, 1, TEX, x, top, 1, lineH);
      const fog = Math.min(0.88, Math.max(0, (perp - 1.2) / 15) + (side === 1 ? 0.17 : 0));
      if (fog > 0.02) {
        g.fillStyle = `rgba(0,0,0,${fog.toFixed(3)})`;
        g.fillRect(x, top, 1, lineH);
      }
    }

    // ---- sprites
    const drawables: Drawable[] = [];
    for (const e of this.enemies) {
      let img: HTMLCanvasElement;
      let hScale = e.type === "cutie" ? 0.52 : 0.74;
      let flash = e.hitFlash;
      let liftPx = 0;
      const isOfficer = e.type === "officer";
      const isCutie = e.type === "cutie";
      const isTorce = e.type === "torcedor";
      const isMoto = e.type === "motoboy";
      // arte gerada (alien_palmeiras.png / alien_motoboy.png)
      const bigImg =
        e.type === "palmeirense" ? this.enemyImgs[0] : isMoto ? this.enemyImgs[1] : null;

      if (e.state === "dead" && e.stateT >= 0.3) {
        img = isCutie
          ? this.spr.cuteGoo
          : isTorce
            ? this.spr.torcedorGoo
            : isMoto
              ? this.spr.gooYellow
              : isOfficer
                ? this.spr.corpseOfficer
                : this.spr.corpse; // gosma verde serve pro palmeirense
        hScale = isCutie ? 0.1 : 0.16;
      } else if (bigImg) {
        // inimigo com arte gerada: frame único + escala/flash/balanço
        img = bigImg;
        if (e.state === "attack") hScale *= 1.12;
        else if (e.state === "dead") flash = Math.max(flash, 0.28 * (1 - e.stateT / 0.3));
        if (e.state === "chase" || e.state === "alert")
          liftPx = -Math.abs(Math.sin(e.walkT * 1.6)) * 0.018;
      } else if (e.state === "dead") {
        // breve espasmo de queda antes de virar corpo/gosma
        img = isCutie ? this.spr.cutePain : isTorce ? this.spr.torcedorPain : isOfficer ? this.spr.officerPain : this.spr.guardPain;
        flash = Math.max(flash, 0.28 * (1 - e.stateT / 0.3));
      } else if (e.state === "attack") {
        img = isCutie ? this.spr.cuteAttack : isTorce ? this.spr.torcedorAttack : isOfficer ? this.spr.officerAttack : this.spr.guardAttack;
      } else if (e.state === "pain") {
        img = isCutie ? this.spr.cutePain : isTorce ? this.spr.torcedorPain : isOfficer ? this.spr.officerPain : this.spr.guardPain;
      } else if (e.state === "chase" || e.state === "alert") {
        const frameA = isCutie ? this.spr.cuteWalkA : isTorce ? this.spr.torcedorWalkA : isOfficer ? this.spr.officerWalkA : this.spr.guardWalkA;
        const frameB = isCutie ? this.spr.cuteWalkB : isTorce ? this.spr.torcedorWalkB : isOfficer ? this.spr.officerWalkB : this.spr.guardWalkB;
        img = Math.floor(e.walkT) % 2 === 0 ? frameA : frameB;
      } else {
        img = isCutie ? this.spr.cuteWalkA : isTorce ? this.spr.torcedorWalkA : isOfficer ? this.spr.officerWalkA : this.spr.guardWalkA;
      }
      drawables.push({ x: e.x, y: e.y, img, hScale, flash, liftPx });
    }
    for (const p of this.pickups) {
      if (p.taken) continue;
      const img =
        p.type === "health" ? this.spr.medkit
        : p.type === "ammo" ? this.spr.ammo
        : p.type === "crown" ? this.spr.crown
        : this.spr.treasure;
      const lift = Math.sin(performance.now() / 300 + p.phase) * 0.02;
      drawables.push({ x: p.x, y: p.y, img, hScale: 0.3, flash: 0, liftPx: lift });
    }

    const invDet = 1 / (planeX * dirY - dirX * planeY);
    drawables
      .map((d) => ({ d, depth: (d.x - this.px) * dirX + (d.y - this.py) * dirY }))
      .sort((a, b) => b.depth - a.depth)
      .forEach(({ d }) => {
        const relX = d.x - this.px;
        const relY = d.y - this.py;
        const transX = invDet * (dirY * relX - dirX * relY);
        const transY = invDet * (-planeY * relX + planeX * relY);
        if (transY < 0.15) return;
        const screenX = (W / 2) * (1 + transX / transY);
        const fullH = H / transY;
        const height = fullH * d.hScale;
        const width = height * (d.img.width / d.img.height);
        const bottom = horizon + fullH / 2 + d.liftPx * fullH;
        const top = bottom - height;
        const startX = Math.max(0, Math.floor(screenX - width / 2));
        const endX = Math.min(W - 1, Math.ceil(screenX + width / 2));
        if (startX > endX) return;
        const srcW = d.img.width;
        if (d.flash > 0) {
          g.globalCompositeOperation = "lighter";
          g.globalAlpha = Math.min(1, d.flash * 5);
        }
        for (let stripe = startX; stripe <= endX; stripe++) {
          if (this.zbuf[stripe] <= transY) continue;
          const srcX = ((stripe - (screenX - width / 2)) / width) * srcW;
          if (srcX < 0 || srcX >= srcW) continue;
          g.drawImage(d.img, srcX, 0, 1, d.img.height, stripe, top, 1, height);
        }
        if (d.flash > 0) {
          g.globalCompositeOperation = "source-over";
          g.globalAlpha = 1;
        }
        const fog = Math.min(0.8, Math.max(0, (transY - 1.2) / 15));
        if (fog > 0.03) {
          g.fillStyle = `rgba(0,0,0,${fog.toFixed(3)})`;
          g.fillRect(startX, top, endX - startX + 1, height);
        }
      });

    // ---- partículas de sangue
    for (const p of this.particles) {
      const relX = p.x - this.px;
      const relY = p.y - this.py;
      const transX = invDet * (dirY * relX - dirX * relY);
      const transY = invDet * (-planeY * relX + planeX * relY);
      if (transY < 0.15) continue;
      const sx = Math.round((W / 2) * (1 + transX / transY));
      if (sx < 0 || sx >= W || this.zbuf[sx] <= transY) continue;
      const fullH = H / transY;
      const sy = horizon + fullH / 2 - p.z * fullH;
      const size = Math.max(1, Math.round(2.4 / transY));
      g.globalAlpha = Math.min(1, p.life / p.maxLife + 0.2);
      g.fillStyle = p.color;
      g.fillRect(sx, sy, size, size);
    }
    g.globalAlpha = 1;

    // ---- brilhos aditivos (tochas tremulando, tesouros pulsando)
    const tsec = performance.now() / 1000;
    g.globalCompositeOperation = "lighter";
    for (const t of this.torches) {
      const fl =
        0.75 +
        0.25 * Math.sin(tsec * 11 + t.seed) * Math.sin(tsec * 5.3 + t.seed * 2);
      this.drawBillboard(this.spr.glowWarm, t.gx, t.gy, 0.85 + 0.2 * fl, {
        alpha: 0.42 + 0.22 * fl,
        liftPx: -0.12,
      });
    }
    for (const p of this.pickups) {
      if (p.taken || (p.type !== "treasure" && p.type !== "crown")) continue;
      const glow = p.type === "crown" ? this.spr.glowGold : this.spr.glowGreen;
      this.drawBillboard(glow, p.x, p.y, 0.5, {
        alpha: 0.3 + 0.15 * Math.sin(tsec * 4 + p.phase),
        liftPx: 0.02,
      });
    }
    g.globalCompositeOperation = "source-over";

    // ---- arma
    if (this.state !== "title") this.drawWeapon(g, horizon);

    g.restore();

    // clarão do disparo iluminando a cena
    if (this.muzzleT > 0) {
      const mg = g.createRadialGradient(W / 2, H * 0.62, 6, W / 2, H * 0.62, 120);
      const ma = Math.min(0.4, this.muzzleT * 5);
      mg.addColorStop(0, `rgba(255,190,90,${ma.toFixed(3)})`);
      mg.addColorStop(1, "rgba(255,190,90,0)");
      g.globalCompositeOperation = "lighter";
      g.fillStyle = mg;
      g.fillRect(0, 0, W, H);
      g.globalCompositeOperation = "source-over";
    }

    // ---- overlays de tela
    if (this.dmgFlash > 0) {
      g.fillStyle = `rgba(200,10,10,${(this.dmgFlash * 0.42).toFixed(3)})`;
      g.fillRect(0, 0, W, H);
    }
    if (this.goldFlash > 0) {
      g.fillStyle = `rgba(242,178,28,${(this.goldFlash * 0.16).toFixed(3)})`;
      g.fillRect(0, 0, W, H);
    }
    if (this.state === "playing" && this.hp <= 25 && this.hp > 0) {
      const pulse = 0.16 + 0.1 * Math.sin(performance.now() / 160);
      g.fillStyle = `rgba(160,0,0,${pulse.toFixed(3)})`;
      g.fillRect(0, 0, W, 26);
      g.fillRect(0, H - 26, W, 26);
      g.fillRect(0, 0, 14, H);
      g.fillRect(W - 14, 0, 14, H);
    }

    // vinheta + flicker ambiente (luz de tochas)
    g.drawImage(this.vignette, 0, 0);
    const tsec2 = performance.now() / 1000;
    const amb =
      0.028 + 0.018 * Math.sin(tsec2 * 6.3) + 0.012 * Math.sin(tsec2 * 17.9);
    if (amb > 0) {
      g.fillStyle = `rgba(0,0,0,${amb.toFixed(3)})`;
      g.fillRect(0, 0, W, H);
    }

    if (this.minimap && (this.state === "playing" || this.state === "paused"))
      this.drawMinimap();
  }

  /** chão e teto texturizados, varridos por linha (floorcasting clássico) */
  private castFloorCeil(
    horizon: number,
    dirX: number,
    dirY: number,
    planeX: number,
    planeY: number
  ) {
    const W = VIEW_W;
    const H = VIEW_H;
    const buf = this.buf32;
    const hz = Math.floor(horizon);
    for (let y = 0; y < H; y++) {
      const isFloor = y >= hz;
      const p = isFloor ? y - horizon + 0.5 : horizon - y + 0.5;
      const rowDist = (H * 0.5) / Math.max(0.5, p);
      const stepX = (rowDist * 2 * planeX) / W;
      const stepY = (rowDist * 2 * planeY) / W;
      let fx = this.px + rowDist * (dirX - planeX);
      let fy = this.py + rowDist * (dirY - planeY);
      const tex = isFloor ? this.floorTex : this.ceilTex;
      const off = y * W;
      for (let x = 0; x < W; x++) {
        const tx = ((fx * 64) | 0) & 63;
        const ty = ((fy * 64) | 0) & 63;
        buf[off + x] = tex[(ty << 6) | tx];
        fx += stepX;
        fy += stepY;
      }
    }
  }

  /** textura da parede: tochas animadas + variações determinísticas */
  private wallTexOf(cell: number, cx: number, cy: number): HTMLCanvasElement {
    if (cell === 8) {
      const frames = this.walls.get(8)!;
      const f =
        Math.floor(performance.now() / 110 + cx * 3 + cy * 5) % frames.length;
      return frames[f];
    }
    let id = cell;
    if (cell === 1 && (cx * 7 + cy * 13) % 4 === 0) id = 9;
    else if (cell === 2 && (cx * 3 + cy * 11) % 5 === 0) id = 10;
    else if (cell === 1 && (cx * 5 + cy * 7) % 9 === 0) id = 11; // VOTE NO PITTA (tijolo)
    else if (cell === 2 && (cx * 5 + cy * 7) % 11 === 0) id = 12; // VOTE NO PITTA (concreto)
    else if (cell === 1 && (cx * 3 + cy * 17) % 13 === 0) id = 13; // placa AV PAULISTA
    else if (cell === 2 && (cx * 3 + cy * 17) % 17 === 0) id = 14; // mural do Minhocão
    const frames = this.walls.get(id) ?? this.walls.get(1)!;
    return frames[0];
  }

  /** sprite sempre de frente para a câmera, respeitando o z-buffer */
  private drawBillboard(
    img: HTMLCanvasElement,
    x: number,
    y: number,
    hScale: number,
    opts: { alpha?: number; liftPx?: number } = {}
  ) {
    const g = this.ctx;
    const relX = x - this.px;
    const relY = y - this.py;
    const transX = this.rInvDet * (this.rDirY * relX - this.rDirX * relY);
    const transY = this.rInvDet * (-this.rPlaneY * relX + this.rPlaneX * relY);
    if (transY < 0.15) return;
    const screenX = (VIEW_W / 2) * (1 + transX / transY);
    const fullH = VIEW_H / transY;
    const height = fullH * hScale;
    const width = height * (img.width / img.height);
    const bottom = this.rHorizon + fullH / 2 + (opts.liftPx ?? 0) * fullH;
    const top = bottom - height;
    const startX = Math.max(0, Math.floor(screenX - width / 2));
    const endX = Math.min(VIEW_W - 1, Math.ceil(screenX + width / 2));
    if (startX > endX) return;
    if (opts.alpha !== undefined) g.globalAlpha = opts.alpha;
    for (let stripe = startX; stripe <= endX; stripe++) {
      if (this.zbuf[stripe] <= transY) continue;
      const srcX = ((stripe - (screenX - width / 2)) / width) * img.width;
      if (srcX < 0 || srcX >= img.width) continue;
      g.drawImage(img, srcX, 0, 1, img.height, stripe, top, 1, height);
    }
    if (opts.alpha !== undefined) g.globalAlpha = 1;
  }

  private makeVignette(): HTMLCanvasElement {
    const c = document.createElement("canvas");
    c.width = VIEW_W;
    c.height = VIEW_H;
    const g = c.getContext("2d")!;
    const grad = g.createRadialGradient(
      VIEW_W / 2, VIEW_H / 2, VIEW_H * 0.42,
      VIEW_W / 2, VIEW_H / 2, VIEW_H * 0.95
    );
    grad.addColorStop(0, "rgba(0,0,0,0)");
    grad.addColorStop(1, "rgba(0,0,0,0.42)");
    g.fillStyle = grad;
    g.fillRect(0, 0, VIEW_W, VIEW_H);
    return c;
  }

  private drawWeapon(g: CanvasRenderingContext2D, horizon: number) {
    const W = VIEW_W;
    const H = VIEW_H;
    const wIdx = this.weapon;
    const isMelee = wIdx === 2;
    const loaded = this.weaponImgs[wIdx];
    const img =
      loaded ??
      (wIdx === 1 ? this.spr.mg : isMelee ? this.spr.mortadela : this.spr.pistol);

    // animação de troca: a arma sobe da borda inferior
    const switchEase = 1 - Math.pow(1 - this.switchT, 3);
    const lift = (1 - switchEase) * 80;
    const bob = this.moving ? Math.sin(this.walkT) * 4 : 0;
    const dip = this.moving ? Math.abs(Math.cos(this.walkT)) * 2.5 : 0;
    const sway = this.moving ? Math.sin(this.walkT) * 5 : 0;
    const baseW = wIdx === 1 ? 150 : wIdx === 0 ? 118 : 132;
    const scale = loaded ? baseW / img.width : isMelee ? 4 : 3;
    const wpx = img.width * scale;
    const hpx = img.height * scale;

    if (isMelee) {
      // sanduíche de mortadela — golpe em arco
      const sw = this.swingT;
      g.save();
      g.translate(W / 2 + 34 + sway - 80 * sw, H + 10 - lift + bob * 0.4);
      g.rotate(0.14 - 0.95 * sw);
      g.drawImage(img, -wpx / 2, -hpx, wpx, hpx);
      g.restore();
      return;
    }

    const x = W / 2 - wpx / 2 + sway;
    const y = H - hpx + 10 + this.recoil * 9 + dip + lift;
    g.drawImage(img, x, y, wpx, hpx);
    if (this.muzzleT > 0) {
      const m = this.spr.muzzle;
      const ms = 3 + Math.random() * 1.5;
      const mx = W / 2 + sway * 0.6 - (m.width * ms) / 2;
      const my = horizon + 34;
      g.drawImage(m, mx, my, m.width * ms, m.height * ms);
    }
  }

  private drawMinimap() {
    const g = this.miniCtx;
    const { w, h, grid } = this.parsed;
    const S = 5;
    g.fillStyle = "rgba(8,9,11,0.92)";
    g.fillRect(0, 0, w * S, h * S);
    const colors: Record<number, string> = {
      1: "#8a4030", 2: "#78808a", 3: "#2e63b8", 4: "#c04aa8",
      5: "#f2b21c", 6: "#c9a227", 7: "#009739", 8: "#e07b1f",
      13: "#1f5aa8", 14: "#565b63",
    };
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const id = grid[y * w + x];
        if (id === 0) continue;
        if (id === 5) {
          const d = this.doorAt(x, y);
          if (d && d.open > 0.8) continue;
        }
        g.fillStyle = colors[id] ?? "#888";
        g.fillRect(x * S, y * S, S, S);
      }
    }
    if (this.parsed.exitTile) {
      g.fillStyle = "#ffe08a";
      g.fillRect(this.parsed.exitTile.x * S + 1, this.parsed.exitTile.y * S + 1, S - 2, S - 2);
    }
    for (const e of this.enemies) {
      if (e.state === "dead" || e.state === "idle") continue;
      g.fillStyle =
        e.type === "officer" ? "#8ecbff" : e.type === "cutie" ? "#ff8fab" : e.type === "torcedor" ? "#e8e8e8" : "#ff7b3d";
      g.fillRect(Math.round(e.x * S) - 1, Math.round(e.y * S) - 1, 3, 3);
    }
    // jogador
    const cx = this.px * S;
    const cy = this.py * S;
    g.save();
    g.translate(cx, cy);
    g.rotate(this.dir);
    g.fillStyle = "#ff2f2f";
    g.beginPath();
    g.moveTo(4, 0);
    g.lineTo(-3, -3);
    g.lineTo(-3, 3);
    g.closePath();
    g.fill();
    g.restore();
  }

  // ---- rosto do HUD (B.J. estilizado, reage ao dano)
  private updateFace(dt: number) {
    this.faceTimer += dt;
    this.eyeTimer += dt;
    if (this.eyeTimer > 1.4) {
      this.eyeTimer = 0;
      this.eyeDir = Math.floor(Math.random() * 3) - 1;
    }
    if (this.faceTimer < 0.3 && this.faceTimer !== 1) return;
    this.faceTimer = 0;
    const g = this.faceCtx;
    const s = 32;
    g.clearRect(0, 0, s, s);
    g.fillStyle = "#14161a";
    g.fillRect(0, 0, s, s);

    // retrato gerado (ui/hud_face.png) + overlays de dano
    if (this.faceImg) {
      g.imageSmoothingEnabled = false;
      g.drawImage(this.faceImg, 0, 0, s, s);
      const dmg = Math.max(this.dmgFlash * 0.45, ((100 - this.hp) / 100) * 0.32);
      if (dmg > 0.02) {
        g.fillStyle = `rgba(170,18,18,${dmg.toFixed(3)})`;
        g.fillRect(0, 0, s, s);
      }
      const goo = Math.floor(((100 - this.hp) / 100) * 22);
      g.fillStyle = "#3fae4e";
      for (let i = 0; i < goo; i++) {
        const bx = ((i * 7919) % 30) + 1;
        const by = ((i * 104729) % 28) + 2;
        g.fillRect(bx, by, 1 + (i % 2), 1);
      }
      if (this.hp <= 0) {
        g.fillStyle = "rgba(40,120,60,0.55)";
        g.fillRect(0, 0, s, s);
      }
      return;
    }

    const hurt = this.dmgFlash > 0.25;
    // rosto (Agente Sampa)
    g.fillStyle = hurt ? "#c07a4e" : "#a5673f";
    g.fillRect(8, 7, 16, 17);
    // boné da T.C.E. (verde c/ faixa amarela)
    g.fillStyle = "#1a7a35";
    g.fillRect(6, 2, 20, 5);
    g.fillRect(7, 7, 18, 2);
    g.fillStyle = "#f2b21c";
    g.fillRect(7, 6, 18, 1);
    g.fillStyle = "#145d29";
    g.fillRect(6, 8, 20, 1); // aba
    // costeletas
    g.fillStyle = "#2b1c10";
    g.fillRect(8, 9, 1, 6);
    g.fillRect(23, 9, 1, 6);
    // olhos
    const ey = hurt ? 13 : 12;
    g.fillStyle = "#f4f0e6";
    g.fillRect(11, ey, 4, 3);
    g.fillRect(18, ey, 4, 3);
    if (!hurt) {
      g.fillStyle = "#1c2c4a";
      g.fillRect(12 + this.eyeDir, ey + 1, 2, 2);
      g.fillRect(19 + this.eyeDir, ey + 1, 2, 2);
    } else {
      g.fillStyle = "#5d3b26";
      g.fillRect(11, 13, 4, 1);
      g.fillRect(18, 13, 4, 1);
    }
    // sobrancelhas
    g.fillStyle = "#a8862e";
    g.fillRect(11, 10, 4, 1);
    g.fillRect(18, 10, 4, 1);
    // bigode
    g.fillStyle = "#241608";
    g.fillRect(12, 18, 9, 2);
    g.fillRect(11, 19, 2, 2);
    g.fillRect(20, 19, 2, 2);
    // boca
    g.fillStyle = "#5d3b26";
    if (this.hp <= 35 || hurt) g.fillRect(13, 21, 7, 2);
    else g.fillRect(13, 21, 6, 1);
    // gosma alien grudada conforme a vida cai
    const goo = Math.floor(((100 - this.hp) / 100) * 22);
    g.fillStyle = "#3fae4e";
    for (let i = 0; i < goo; i++) {
      const bx = 8 + ((i * 7919) % 16);
      const by = 8 + ((i * 104729) % 15);
      g.fillRect(bx, by, 1 + (i % 2), 1);
    }
    if (this.hp <= 0) {
      g.fillStyle = "rgba(40,120,60,0.55)";
      g.fillRect(8, 7, 16, 17);
    }
  }

  // ---- HUD
  private emitHud() {
    const hud: HudData = {
      hp: Math.max(0, Math.round(this.hp)),
      ammo: this.ammo,
      score: this.score,
      lives: this.lives,
      weapon: this.weapon,
      levelName: LEVELS[this.levelIndex].name,
      fps: this.fps,
      minimap: this.minimap,
      kills: this.kills,
      totalKills: this.totalKills,
      time: Math.floor(this.levelTime),
    };
    const key = JSON.stringify(hud);
    if (key !== this.lastHud) {
      this.lastHud = key;
      this.cb.onHud(hud);
    }
  }
}
