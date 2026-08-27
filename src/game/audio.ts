// Efeitos sonoros 100% sintetizados via WebAudio (sem assets)

export type SfxName =
  | "pistol"
  | "mg"
  | "enemyShoot"
  | "pain"
  | "death"
  | "alert"
  | "cuteShoot"
  | "cuteSqueak"
  | "cuteDeath"
  | "pickup"
  | "treasure"
  | "health"
  | "door"
  | "hurt"
  | "empty"
  | "win"
  | "gameover"
  | "levelstart"
  | "whistle"
  | "sadTrombone"
  | "thwack"
  | "swap"
  | "horn"
  | "vroom";

export class Sfx {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private noiseBuf: AudioBuffer | null = null;

  unlock() {
    if (this.ctx) {
      if (this.ctx.state === "suspended") void this.ctx.resume();
      return;
    }
    try {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.22;
      this.master.connect(this.ctx.destination);
      const len = this.ctx.sampleRate;
      this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = this.noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    } catch {
      this.ctx = null;
    }
  }

  private tone(
    type: OscillatorType,
    f0: number,
    f1: number,
    dur: number,
    vol: number,
    delay = 0
  ) {
    if (!this.ctx || !this.master) return;
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(f0, t0);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t0 + dur);
    g.gain.setValueAtTime(vol, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g).connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  private noise(dur: number, vol: number, freq: number, q = 1, delay = 0) {
    if (!this.ctx || !this.master || !this.noiseBuf) return;
    const t0 = this.ctx.currentTime + delay;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    src.loop = true;
    const f = this.ctx.createBiquadFilter();
    f.type = "bandpass";
    f.frequency.value = freq;
    f.Q.value = q;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(f).connect(g).connect(this.master);
    src.start(t0);
    src.stop(t0 + dur + 0.02);
  }

  play(name: SfxName) {
    if (!this.ctx || !this.master) return;
    switch (name) {
      case "pistol":
        this.noise(0.14, 0.9, 1800, 0.8);
        this.tone("square", 140, 55, 0.1, 0.5);
        break;
      case "mg":
        this.noise(0.08, 0.75, 2400, 0.7);
        this.tone("square", 170, 70, 0.06, 0.4);
        break;
      case "enemyShoot": // raio de plasma
        this.tone("sine", 1400, 300, 0.18, 0.3);
        this.tone("square", 900, 250, 0.14, 0.16);
        break;
      case "pain": // guincho alienígena
        this.tone("sawtooth", 620, 180, 0.14, 0.3);
        this.tone("square", 980, 400, 0.08, 0.16, 0.02);
        break;
      case "death": // derretendo em gosma
        this.tone("sawtooth", 900, 60, 0.5, 0.32);
        this.tone("sawtooth", 450, 40, 0.45, 0.22, 0.06);
        this.noise(0.35, 0.25, 700, 0.6);
        break;
      case "alert": // uivo de alarme alien
        this.tone("sawtooth", 240, 780, 0.15, 0.26);
        this.tone("sawtooth", 780, 300, 0.13, 0.26, 0.14);
        break;
      case "cuteShoot": // pop de coraçãozinho
        this.tone("sine", 900, 1400, 0.1, 0.22);
        this.tone("sine", 1200, 700, 0.08, 0.18, 0.05);
        break;
      case "cuteSqueak": // guincho fofo
        this.tone("sine", 1300, 900, 0.12, 0.2);
        break;
      case "cuteDeath": // muxoxo triste
        this.tone("sine", 1100, 300, 0.3, 0.22);
        this.tone("sine", 800, 250, 0.26, 0.18, 0.1);
        break;
      case "whistle": // apito de juiz
        this.tone("square", 2350, 2350, 0.09, 0.16);
        this.tone("square", 2500, 2480, 0.16, 0.16, 0.11);
        break;
      case "sadTrombone": { // "womp womp" do corintiano
        const seq = [233, 220, 208, 196];
        seq.forEach((n, i) =>
          this.tone("sawtooth", n, n * 0.94, i === 3 ? 0.5 : 0.2, 0.22, i * 0.19)
        );
        break;
      }
      case "thwack": // porrada de mortadela
        this.noise(0.09, 0.6, 420, 0.9);
        this.tone("sine", 190, 70, 0.12, 0.4);
        break;
      case "swap": // troca de arma
        this.tone("square", 900, 480, 0.06, 0.16);
        this.noise(0.05, 0.18, 2200, 0.5, 0.05);
        break;
      case "pickup":
        this.tone("square", 660, 660, 0.06, 0.25);
        this.tone("square", 990, 990, 0.08, 0.25, 0.07);
        break;
      case "treasure":
        this.tone("square", 880, 880, 0.06, 0.22);
        this.tone("square", 1175, 1175, 0.06, 0.22, 0.07);
        this.tone("square", 1568, 1568, 0.1, 0.22, 0.14);
        break;
      case "health": // gole de guaraná
        this.tone("sine", 340, 520, 0.09, 0.28);
        this.tone("sine", 340, 540, 0.1, 0.28, 0.12);
        break;
      case "door":
        this.tone("sawtooth", 80, 150, 0.35, 0.2);
        this.noise(0.35, 0.16, 300, 2);
        break;
      case "hurt":
        this.tone("sawtooth", 180, 70, 0.22, 0.45);
        this.noise(0.18, 0.4, 700, 0.8);
        break;
      case "empty":
        this.tone("square", 900, 700, 0.04, 0.16);
        break;
      case "win": {
        const notes = [523, 659, 784, 1047, 784, 1047];
        notes.forEach((n, i) => this.tone("square", n, n, 0.16, 0.24, i * 0.13));
        break;
      }
      case "gameover": {
        const notes = [392, 330, 262, 196];
        notes.forEach((n, i) => this.tone("sawtooth", n, n * 0.97, 0.3, 0.26, i * 0.24));
        break;
      }
      case "levelstart": {
        const notes = [262, 392, 523, 659];
        notes.forEach((n, i) => this.tone("square", n, n, 0.12, 0.2, i * 0.09));
        break;
      }
    }
  }
}
