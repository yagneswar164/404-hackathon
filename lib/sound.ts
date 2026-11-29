export type SoundEffect =
  | "boot"
  | "click"
  | "key"
  | "windowOpen"
  | "windowClose"
  | "error"
  | "fileOpen"
  | "diskFlip"
  | "salvage"
  | "puzzleSolved"
  | "achievement";

class RetroSoundEngine {
  private ctx: AudioContext | null = null;
  private enabled = false; // Must start silent (Gate 4)
  private volume = 0.35;

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setConfig(enabled: boolean, volume: number) {
    this.enabled = enabled;
    this.volume = Math.max(0, Math.min(1, volume));
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = "square",
    gainScale = 0.18,
    delay = 0
  ) {
    if (!this.enabled || this.volume <= 0) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const startTime = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);

    const peak = Math.max(0.001, this.volume * gainScale);
    gain.gain.setValueAtTime(peak, startTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.01);
  }

  public play(effect: SoundEffect) {
    if (!this.enabled || this.volume <= 0) return;

    switch (effect) {
      case "boot":
        this.playTone(440, 0.09, "square", 0.14, 0);
        this.playTone(554.37, 0.09, "square", 0.14, 0.1);
        this.playTone(659.25, 0.12, "square", 0.16, 0.2);
        this.playTone(880, 0.24, "triangle", 0.18, 0.34);
        break;
      case "click":
        this.playTone(950, 0.03, "square", 0.08);
        break;
      case "key":
        this.playTone(620 + Math.random() * 90, 0.02, "triangle", 0.06);
        break;
      case "windowOpen":
        this.playTone(340, 0.05, "square", 0.1, 0);
        this.playTone(520, 0.08, "square", 0.1, 0.05);
        break;
      case "windowClose":
        this.playTone(480, 0.05, "square", 0.09, 0);
        this.playTone(280, 0.08, "square", 0.09, 0.05);
        break;
      case "error":
        this.playTone(180, 0.14, "sawtooth", 0.18, 0);
        this.playTone(140, 0.18, "sawtooth", 0.18, 0.15);
        break;
      case "fileOpen":
        this.playTone(587.33, 0.05, "triangle", 0.12, 0);
        this.playTone(783.99, 0.07, "triangle", 0.12, 0.05);
        break;
      case "diskFlip":
        this.playTone(220, 0.05, "square", 0.1, 0);
        this.playTone(330, 0.05, "square", 0.1, 0.07);
        this.playTone(440, 0.08, "triangle", 0.12, 0.14);
        break;
      case "salvage":
        this.playTone(520, 0.04, "triangle", 0.11, 0);
        this.playTone(780, 0.08, "triangle", 0.12, 0.05);
        break;
      case "puzzleSolved":
        this.playTone(523.25, 0.09, "square", 0.14, 0);
        this.playTone(659.25, 0.09, "square", 0.14, 0.1);
        this.playTone(783.99, 0.12, "square", 0.15, 0.2);
        this.playTone(1046.5, 0.28, "triangle", 0.18, 0.33);
        break;
      case "achievement":
        this.playTone(659.25, 0.08, "triangle", 0.16, 0);
        this.playTone(880, 0.08, "triangle", 0.16, 0.09);
        this.playTone(1174.66, 0.22, "triangle", 0.18, 0.18);
        break;
    }
  }
}

export const soundEngine = new RetroSoundEngine();
