import { useEffect, useRef, useState, type ReactNode } from "react";
import { Game, type GameState, type HudData, type LevelStats } from "./game/engine";

const fmtTime = (t: number) => {
  const m = Math.floor(t / 60);
  const s = Math.floor(t % 60);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
};

const pct = (a: number, b: number) => (b <= 0 ? 100 : Math.round((a / b) * 100));

function Key({ children }: { children: string }) {
  return <span className="key-cap">{children}</span>;
}

function PistolIcon({ dim }: { dim?: boolean }) {
  return (
    <svg width="34" height="22" viewBox="0 0 34 22" className={dim ? "opacity-30" : ""}>
      <path d="M2 6h26v4h-3l-1 3h-6l1-3H8v6H4l-2-6z" fill="currentColor" />
      <rect x="28" y="7" width="5" height="2" fill="currentColor" />
    </svg>
  );
}

function MgIcon({ dim }: { dim?: boolean }) {
  return (
    <svg width="38" height="22" viewBox="0 0 38 22" className={dim ? "opacity-30" : ""}>
      <path d="M1 8h30v4h-4v2h-7v-2h-6l-2 6h-5l2-6H4z" fill="currentColor" />
      <rect x="31" y="9" width="7" height="2" fill="currentColor" />
      <circle cx="19" cy="16" r="3.4" fill="currentColor" />
    </svg>
  );
}

function HeartIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12">
      <path d="M6 10 2 6a2.6 2.6 0 0 1 4-3.3A2.6 2.6 0 0 1 10 6Z" fill="#ff2f2f" />
    </svg>
  );
}

const INITIAL_HUD: HudData = {
  hp: 100, ammo: 40, score: 0, lives: 3, weapon: 0,
  levelName: "ANDAR 1", fps: 0, minimap: false, kills: 0, totalKills: 0, time: 0,
};

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const miniRef = useRef<HTMLCanvasElement>(null);
  const faceRef = useRef<HTMLCanvasElement>(null);
  const gameRef = useRef<Game | null>(null);
  const [screen, setScreen] = useState<GameState>("title");
  const [stats, setStats] = useState<LevelStats | null>(null);
  const [hud, setHud] = useState<HudData>(INITIAL_HUD);

  useEffect(() => {
    if (!canvasRef.current || !miniRef.current || !faceRef.current) return;
    const game = new Game(canvasRef.current, miniRef.current, faceRef.current, {
      onState: (s, st) => {
        setScreen(s);
        if (st) setStats(st);
      },
      onHud: setHud,
    });
    gameRef.current = game;
    return () => game.destroy();
  }, []);

  const g = () => gameRef.current;

  return (
    <div className="h-full w-full flex flex-col bg-black select-none overflow-hidden">
      {/* ------------------------------------------------ arena do jogo */}
      <div className="relative flex-1 min-h-0 flex items-center justify-center bg-[#050506]">
        <div className="relative game-frame">
          <canvas
            ref={canvasRef}
            className="w-full h-full block pixelated cursor-crosshair"
            style={{ background: "#000" }}
          />
          <div className="absolute inset-0 crt-scanlines" />
          <div className="absolute inset-0 crt-vignette" />
          <div className="absolute inset-0 crt-flicker" />

          {/* mira */}
          {(screen === "playing" || screen === "paused") && (
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none">
              <svg width="10" height="10" viewBox="0 0 10 10">
                <rect x="4" y="0" width="2" height="3" fill="#ffd94a" />
                <rect x="4" y="7" width="2" height="3" fill="#ffd94a" />
                <rect x="0" y="4" width="3" height="2" fill="#ffd94a" />
                <rect x="7" y="4" width="3" height="2" fill="#ffd94a" />
              </svg>
            </div>
          )}

          {/* dica de controles durante o jogo */}
          {screen === "playing" && (
            <div className="absolute top-2 left-2 text-[7px] leading-relaxed text-white/45 pointer-events-none">
              <p>CLIQUE TRAVA O MOUSE • P PAUSA</p>
              <p>M MAPA • E PORTA • 1/2 ARMAS</p>
            </div>
          )}

          {/* minimapa */}
          <div
            className={`absolute top-2 right-2 hud-bevel bg-black/70 p-1 transition-opacity duration-200 ${
              hud.minimap && (screen === "playing" || screen === "paused") ? "opacity-100" : "opacity-0"
            }`}
          >
            <canvas ref={miniRef} width={120} height={120} className="block pixelated" />
          </div>

          {/* ------------------------------ overlays de estado */}
          {screen === "title" && (
            <div className="absolute inset-0 overlay-dim flex flex-col items-center justify-center gap-5 text-center px-4">
              <div>
                <p className="text-[9px] tracking-[4px] text-[#f2b21c] mb-2 drop-shadow-hard">
                  RAYCAST ENGINE • 320×200 • TRIBUTO À ERA DOS
                </p>
                <h1 className="font-display title-glow text-[92px] leading-none text-[#e8231d] tracking-wide">
                  WOLF&nbsp;3D
                </h1>
                <p className="text-[8px] text-white/70 mt-3 drop-shadow-hard">
                  FUGA DO CASTELO — ELIMINE OU CORRA. ACHE O ELEVADOR DOURADO.
                </p>
              </div>
              <button
                className="menu-btn menu-btn-primary"
                onClick={(e) => {
                  e.currentTarget.blur();
                  g()?.startGame();
                }}
              >
                INICIAR MISSÃO
              </button>
              <p className="blink text-[10px] text-[#ffd94a] drop-shadow-hard">PRESSIONE ENTER</p>
              <div className="hud-inset px-5 py-4 text-[8px] text-white/85 grid grid-cols-2 gap-x-8 gap-y-2.5 text-left">
                <p><Key>W</Key> <Key>A</Key> <Key>S</Key> <Key>D</Key> MOVER</p>
                <p><Key>←</Key> <Key>→</Key> GIRAR / MOUSE</p>
                <p><Key>ESPAÇO</Key> ATIRAR</p>
                <p><Key>SHIFT</Key> CORRER</p>
                <p><Key>E</Key> ABRIR PORTA</p>
                <p><Key>1</Key> <Key>2</Key> ARMAS</p>
                <p><Key>P</Key> PAUSA</p>
                <p><Key>M</Key> MAPA</p>
              </div>
              <p className="text-[7px] text-white/40">
                100% PROCEDURAL — TEXTURAS, SPRITES E ÁUDIO GERADOS POR CÓDIGO
              </p>
            </div>
          )}

          {screen === "paused" && (
            <div className="absolute inset-0 overlay-dim flex flex-col items-center justify-center gap-6">
              <h2 className="font-display text-7xl text-[#f2b21c] drop-shadow-hard">PAUSA</h2>
              <button
                className="menu-btn"
                onClick={(e) => {
                  e.currentTarget.blur();
                  g()?.togglePause();
                }}
              >
                VOLTAR À AÇÃO
              </button>
              <p className="text-[9px] text-white/60">
                <Key>P</Key> PARA CONTINUAR
              </p>
            </div>
          )}

          {screen === "dead" && (
            <div className="absolute inset-0 overlay-dim flex flex-col items-center justify-center gap-5 text-center">
              <h2 className="font-display title-glow text-8xl text-[#e8231d]">VOCÊ CAIU</h2>
              <p className="text-[10px] text-white/80 drop-shadow-hard">
                VIDAS RESTANTES: <span className="hud-number">{hud.lives}</span>
              </p>
              <button
                className="menu-btn menu-btn-primary"
                onClick={(e) => {
                  e.currentTarget.blur();
                  g()?.respawn();
                }}
              >
                CONTINUAR
              </button>
              <p className="blink text-[9px] text-[#ffd94a]">PRESSIONE ENTER</p>
            </div>
          )}

          {screen === "gameover" && (
            <div className="absolute inset-0 overlay-dim flex flex-col items-center justify-center gap-5 text-center px-4">
              <h2 className="font-display title-glow text-8xl text-[#e8231d]">FIM DE JOGO</h2>
              <p className="text-[10px] text-white/80 drop-shadow-hard">
                PONTUAÇÃO FINAL: <span className="hud-number">{hud.score}</span>
              </p>
              <button
                className="menu-btn menu-btn-primary"
                onClick={(e) => {
                  e.currentTarget.blur();
                  g()?.startGame();
                }}
              >
                REINICIAR MISSÃO
              </button>
              <p className="blink text-[9px] text-[#ffd94a]">PRESSIONE ENTER</p>
            </div>
          )}

          {(screen === "levelcomplete" || screen === "victory") && stats && (
            <div className="absolute inset-0 overlay-dim flex flex-col items-center justify-center gap-5 text-center px-4">
              {screen === "levelcomplete" ? (
                <>
                  <p className="text-[9px] tracking-[3px] text-[#f2b21c] drop-shadow-hard">{stats.levelName}</p>
                  <h2 className="font-display text-7xl text-[#f2b21c] drop-shadow-hard">ANDAR COMPLETO</h2>
                </>
              ) : (
                <>
                  <h2 className="font-display text-8xl text-[#f2b21c] drop-shadow-hard">MISSÃO CUMPRIDA</h2>
                  <p className="text-[9px] text-white/75 drop-shadow-hard">
                    VOCÊ ESCAPOU DO CASTELO. OS GUARDAS QUE LAMENTEM.
                  </p>
                </>
              )}
              <div className="hud-inset px-6 py-4 w-[300px] text-[#f3e2b8]">
                <div className="stat-row">
                  <span>BAIXAS</span>
                  <span className="hud-number text-[10px]">
                    {stats.kills}/{stats.totalKills} • {pct(stats.kills, stats.totalKills)}%
                  </span>
                </div>
                <div className="stat-row">
                  <span>TESOUROS</span>
                  <span className="hud-number text-[10px]">
                    {stats.treasures}/{stats.totalTreasures} • {pct(stats.treasures, stats.totalTreasures)}%
                  </span>
                </div>
                <div className="stat-row">
                  <span>TEMPO</span>
                  <span className="hud-number text-[10px]">{fmtTime(stats.time)}</span>
                </div>
                <div className="stat-row" style={{ borderBottom: "none" }}>
                  <span>PONTOS</span>
                  <span className="hud-number text-[10px]">{stats.score}</span>
                </div>
              </div>
              {screen === "levelcomplete" ? (
                <button
                  className="menu-btn menu-btn-primary"
                  onClick={(e) => {
                    e.currentTarget.blur();
                    g()?.nextLevel();
                  }}
                >
                  PRÓXIMO ANDAR
                </button>
              ) : (
                <button
                  className="menu-btn menu-btn-primary"
                  onClick={(e) => {
                    e.currentTarget.blur();
                    g()?.startGame();
                  }}
                >
                  JOGAR DE NOVO
                </button>
              )}
              <p className="blink text-[9px] text-[#ffd94a]">PRESSIONE ENTER</p>
            </div>
          )}
        </div>
      </div>

      {/* ------------------------------------------------ HUD de aço */}
      <div className="hud-plate shrink-0 h-[92px] flex items-stretch px-3 gap-3">
        {/* rosto */}
        <div className="flex items-center gap-2">
          <div className="hud-inset p-1">
            <canvas ref={faceRef} width={32} height={32} className="block pixelated w-[52px] h-[52px]" />
          </div>
        </div>

        <HudCell label="SAÚDE">
          <span className="hud-number text-[22px]">{hud.hp}</span>
          <span className="hud-number text-[12px]">%</span>
        </HudCell>

        <HudCell label="PONTOS">
          <span className="hud-number text-[18px]">{String(hud.score).padStart(6, "0")}</span>
        </HudCell>

        <HudCell label="VIDAS">
          <span className="flex items-center gap-1.5">
            <HeartIcon />
            <span className="hud-number text-[22px]">{hud.lives}</span>
          </span>
        </HudCell>

        <HudCell label="MUNIÇÃO">
          <span className="hud-number text-[22px]">{hud.ammo}</span>
        </HudCell>

        {/* armas */}
        <div className="flex-1 flex items-center justify-center gap-4">
          <div className={`hud-inset px-3 py-2 flex items-center gap-2 ${hud.weapon === 0 ? "text-[#ffd94a]" : "text-white/35"}`}>
            <span className="text-[8px]">1</span>
            <PistolIcon dim={hud.weapon !== 0} />
          </div>
          <div className={`hud-inset px-3 py-2 flex items-center gap-2 ${hud.weapon === 1 ? "text-[#ffd94a]" : "text-white/35"}`}>
            <span className="text-[8px]">2</span>
            <MgIcon dim={hud.weapon !== 1} />
          </div>
        </div>

        <HudCell label={hud.levelName} align="right">
          <span className="hud-number text-[14px]">{fmtTime(hud.time)}</span>
          <span className="block text-[8px] text-white/60 mt-1">
            FPS {hud.fps} • <span className="text-[#ff7b3d]">{hud.kills}</span>/{hud.totalKills}
          </span>
        </HudCell>
      </div>
    </div>
  );
}

function HudCell({
  label,
  children,
  align = "left",
}: {
  label: string;
  children: ReactNode;
  align?: "left" | "right";
}) {
  return (
    <div className={`flex flex-col justify-center min-w-[96px] ${align === "right" ? "items-end text-right" : "items-start"}`}>
      <span className="hud-label mb-1.5">{label}</span>
      <div className="hud-inset px-3 py-2 flex items-baseline gap-1 min-w-[88px] justify-center">
        {children}
      </div>
    </div>
  );
}
