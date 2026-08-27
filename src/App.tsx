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

function MortadelaIcon({ dim }: { dim?: boolean }) {
  return (
    <svg width="36" height="22" viewBox="0 0 36 22" className={dim ? "opacity-30" : ""}>
      <rect x="2" y="3" width="32" height="6" fill="#e8a24c" />
      <rect x="2" y="3" width="32" height="2" fill="#f6c477" />
      <rect x="1" y="9" width="34" height="3" fill="#f2a8b8" />
      <rect x="1" y="12" width="34" height="2" fill="#6fe07a" />
      <rect x="2" y="14" width="32" height="5" fill="#c47f32" />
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

function AlienIcon({ className }: { className?: string }) {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" className={className}>
      <path d="M7 1C4 1 2 3.4 2 6.2c0 2.3 1.6 3.8 3 4.4V13h4v-2.4c1.4-.6 3-2.1 3-4.4C12 3.4 10 1 7 1Z" fill="#4cc95e" />
      <ellipse cx="4.8" cy="6" rx="1.4" ry="1.9" fill="#0b120b" />
      <ellipse cx="9.2" cy="6" rx="1.4" ry="1.9" fill="#0b120b" />
      <circle cx="4.4" cy="5.4" r="0.5" fill="#c8ffd0" />
      <circle cx="8.8" cy="5.4" r="0.5" fill="#c8ffd0" />
    </svg>
  );
}

const INITIAL_HUD: HudData = {
  hp: 100, ammo: 40, score: 0, lives: 3, weapon: 0,
  levelName: "Metrô Sé", fps: 0, minimap: false, kills: 0, totalKills: 0, time: 0,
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
      <div className="relative flex-1 min-h-0 flex items-center justify-center bg-[#04060a]">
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
              <p>M MAPA • E PORTA • 1/2/3 ARMAS</p>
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
            <>
            <img
              src="https://image.qwenlm.ai/generated-images/07b611d2-9208-4809-bbe3-370657cad625/_result.png"
              alt=""
              className="absolute inset-0 w-full h-full object-cover pixelated opacity-40 pointer-events-none"
            />
            <div className="absolute inset-0 overlay-dim flex flex-col items-center justify-center gap-4 text-center px-4">
              <div>
                <p className="text-[8px] tracking-[3px] text-[#4cc95e] mb-2 drop-shadow-hard">
                  T.C.E. — TROPA DE CAÇA EXTRATERRESTRE • SP, 23H47
                </p>
                <h1 className="font-logo leading-[0.85]">
                  <span className="block text-2xl text-[#e8f5e9] tracking-[8px] drop-shadow-hard">OPERAÇÃO</span>
                  <span className="block text-[96px] text-[#ffd94a] title-glow">SAMPA</span>
                </h1>
                <p className="text-[9px] text-[#ffd94a] mt-2 drop-shadow-hard tracking-[2px]">
                  EPISÓDIO 1: O CAOS NA SÉ
                </p>
                <p className="text-[8px] text-white/70 mt-1 drop-shadow-hard">
                  CAÇADA ALIENÍGENA NO CORAÇÃO DE SÃO PAULO
                </p>
              </div>

              <div className="hud-inset px-5 py-3 max-w-[380px] text-left border-l-4 border-l-[#4cc95e]">
                <p className="font-term text-[17px] leading-[1.15] text-[#cfe6d4]">
                  Um disco caiu no Vale do Anhangabaú e os túneis do Metrô Sé
                  viraram ninho — o Mercadão, despensa. Você é o
                  <span className="text-[#ffd94a]"> AGENTE SAMPA</span>. Tem rastejador
                  verde, comandante roxo e os tais{" "}
                  <span className="text-[#ff8fab]">fofinhos</span> — não se engane, esses
                  também mordem. Limpe os andares, pegue o elevador de fuga e mande todo
                  mundo de volta pra casa.
                </p>
              </div>

              <button
                className="menu-btn menu-btn-primary"
                onClick={(e) => {
                  e.currentTarget.blur();
                  g()?.startGame();
                }}
              >
                COMEÇAR A CAÇADA
              </button>
              <p className="blink text-[10px] text-[#ffd94a] drop-shadow-hard">PRESSIONE ENTER</p>

              <div className="hud-inset px-5 py-4 text-[8px] text-white/85 grid grid-cols-2 gap-x-8 gap-y-2.5 text-left">
                <p><Key>W</Key> <Key>A</Key> <Key>S</Key> <Key>D</Key> MOVER</p>
                <p><Key>←</Key> <Key>→</Key> GIRAR / MOUSE</p>
                <p><Key>ESPAÇO</Key> ATIRAR</p>
                <p><Key>SHIFT</Key> CORRER</p>
                <p><Key>E</Key> ABRIR PORTA</p>
                <p><Key>1</Key> <Key>2</Key> <Key>3</Key> ARMAS</p>
                <p><Key>P</Key> PAUSA</p>
                <p><Key>M</Key> MAPA</p>
              </div>
              <p className="text-[7px] text-white/40">
                100% PROCEDURAL — RAYCASTING 320×200 • FEITO EM SÃO PAULO
              </p>
            </div>
            </>
          )}

          {screen === "paused" && (
            <div className="absolute inset-0 overlay-dim flex flex-col items-center justify-center gap-6">
              <h2 className="font-logo text-7xl text-[#ffd94a] drop-shadow-hard">PAUSA</h2>
              <p className="font-term text-[18px] text-white/60">os aliens tão de olho em você…</p>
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
              <h2 className="font-logo title-glow text-8xl text-[#e8231d]">VOCÊ CAIU</h2>
              <p className="font-term text-[18px] text-white/80">
                a gosma quase te levou… vidas restantes:{" "}
                <span className="hud-number">{hud.lives}</span>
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
              <h2 className="font-logo title-glow text-8xl text-[#e8231d]">FIM DE JOGO</h2>
              <p className="font-term text-[18px] text-white/80">
                a nave-mãe pousou no Ibirapuera… são paulo é deles.
              </p>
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
                TENTAR DE NOVO
              </button>
              <p className="blink text-[9px] text-[#ffd94a]">PRESSIONE ENTER</p>
            </div>
          )}

          {(screen === "levelcomplete" || screen === "victory") && stats && (
            <div className="absolute inset-0 overlay-dim flex flex-col items-center justify-center gap-5 text-center px-4">
              {screen === "levelcomplete" ? (
                <>
                  <p className="text-[9px] tracking-[3px] text-[#4cc95e] drop-shadow-hard">
                    {stats.levelName.toUpperCase()}
                  </p>
                  <h2 className="font-logo text-7xl text-[#ffd94a] drop-shadow-hard">ANDAR LIMPO</h2>
                </>
              ) : (
                <>
                  <h2 className="font-logo title-glow text-8xl text-[#4cc95e]">SAMPA LIVRE</h2>
                  <p className="font-term text-[18px] text-white/80">
                    são paulo é nossa de novo. vai um pastel pra comemorar?
                  </p>
                </>
              )}
              <div className="hud-inset px-6 py-4 w-[300px] text-[#f3e2b8]">
                <div className="stat-row">
                  <span>ALIENS ELIMINADOS</span>
                  <span className="hud-number text-[10px]">
                    {stats.kills}/{stats.totalKills} • {pct(stats.kills, stats.totalKills)}%
                  </span>
                </div>
                <div className="stat-row">
                  <span>RELÍQUIAS</span>
                  <span className="hud-number text-[10px]">
                    {stats.treasures}/{stats.totalTreasures} • {pct(stats.treasures, stats.totalTreasures)}%
                  </span>
                </div>
                <div className="stat-row">
                  <span>TEMPO</span>
                  <span className="hud-number text-[10px]">{fmtTime(stats.time)}</span>
                </div>
                <div className="stat-row">
                  <span>PONTOS</span>
                  <span className="hud-number text-[10px] text-[#ffd94a]">{stats.score}</span>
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

      {/* ------------------------------------------------ HUD estilo Wolf3D */}
      <div className="shrink-0 hud-steel">
        <div className="flex items-stretch gap-2 px-3 py-2">
          <HudCell label="BALAS">
            <div className="flex items-end gap-2">
              <span
                className={`hud-number text-3xl ${
                  hud.weapon === 2 ? "text-[#f2a8b8]" : hud.ammo <= 5 ? "text-[#ff5a4a]" : ""
                }`}
              >
                {hud.weapon === 2 ? "∞" : String(hud.ammo).padStart(2, "0")}
              </span>
              <span className="text-white/50 pb-1"><MgIcon dim={hud.ammo <= 5} /></span>
            </div>
          </HudCell>

          <HudCell label="PONTOS" wide>
            <span className="hud-number text-3xl text-[#ffd94a]">{hud.score}</span>
          </HudCell>

          {/* rosto */}
          <div className="hud-bevel bg-black p-1 shrink-0">
            <canvas ref={faceRef} width={32} height={32} className="block pixelated w-16 h-16" />
          </div>

          <HudCell label="VIDA">
            <div className="flex items-end gap-2">
              <span
                className={`hud-number text-3xl ${
                  hud.hp > 60 ? "text-[#6fe07a]" : hud.hp > 30 ? "text-[#ffd94a]" : "text-[#ff5a4a]"
                }`}
              >
                {hud.hp}
              </span>
              <span className="pb-1"><HeartIcon /></span>
            </div>
          </HudCell>

          <HudCell label="VIDAS">
            <span className="hud-number text-3xl">{hud.lives}</span>
          </HudCell>

          <HudCell label="ARMA">
            <div className="flex items-center gap-2">
              <span className={hud.weapon === 0 ? "text-[#ffd94a]" : "text-white/25"}>
                <PistolIcon />
              </span>
              <span className={hud.weapon === 1 ? "text-[#ffd94a]" : "text-white/25"}>
                <MgIcon />
              </span>
              <span className={hud.weapon === 2 ? "text-[#ffd94a]" : "text-white/25"}>
                <MortadelaIcon />
              </span>
            </div>
            <p className="text-[7px] text-white/55 mt-0.5 tracking-wider">
              {hud.weapon === 0 ? "PISTOLA" : hud.weapon === 1 ? "METRALHADORA" : "MORTADELA"}
            </p>
          </HudCell>

          {/* nível + status */}
          <div className="ml-auto flex flex-col justify-between text-right py-0.5">
            <p className="text-[8px] tracking-[2px] text-white/60">
              OPERAÇÃO SAMPA • <span className="text-[#4cc95e]">{hud.levelName.toUpperCase()}</span>
            </p>
            <div className="flex items-center justify-end gap-3">
              <span className="text-[8px] text-white/40 flex items-center gap-1">
                <AlienIcon className="inline-block" /> {hud.kills}/{hud.totalKills}
              </span>
              <span className="text-[8px] text-white/40">{fmtTime(hud.time)}</span>
              <span className="text-[8px] text-white/40">{hud.fps} FPS</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function HudCell({
  label,
  children,
  wide,
  align = "left",
}: {
  label: string;
  children: ReactNode;
  wide?: boolean;
  align?: "left" | "right";
}) {
  return (
    <div className={`hud-inset px-3 py-1.5 flex flex-col justify-center ${wide ? "min-w-[140px]" : "min-w-[86px]"}`}>
      <p className={`text-[7px] tracking-[2px] text-white/55 mb-0.5 ${align === "right" ? "text-right" : ""}`}>
        {label}
      </p>
      <div className={align === "right" ? "text-right" : ""}>{children}</div>
    </div>
  );
}
