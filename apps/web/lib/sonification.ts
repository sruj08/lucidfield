import type { LiveReadout } from "../components/viewport/engineTypes";

/**
 * Continuous stereo WebAudio mathematical sonifier.
 * Uses setTargetAtTime exponential ramps on frequency, gain, and stereo panner (zero audio pops)
 * and plays a pure 1 : 5/4 : 3/2 harmonic triad on the exact same frame when a geometric invariant locks.
 */
export class LucidSonifier {
  private ctx: AudioContext | null = null;
  private oscMain: OscillatorNode | null = null;
  private oscThird: OscillatorNode | null = null;
  private oscFifth: OscillatorNode | null = null;
  private mainGain: GainNode | null = null;
  private chordGain: GainNode | null = null;
  private panner: StereoPannerNode | null = null;
  private enabled = false;

  public setEnabled(next: boolean): void {
    this.enabled = next;
    if (!next) {
      if (this.ctx && this.mainGain && this.chordGain) {
        const now = this.ctx.currentTime;
        this.mainGain.gain.setTargetAtTime(0, now, 0.03);
        this.chordGain.gain.setTargetAtTime(0, now, 0.03);
      }
      return;
    }
    this.ensureInitialized();
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => undefined);
    }
    if (this.ctx && this.mainGain) {
      this.mainGain.gain.setTargetAtTime(0.065, this.ctx.currentTime, 0.04);
    }
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  private ensureInitialized(): void {
    if (this.ctx || typeof window === "undefined") return;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const oscMain = ctx.createOscillator();
    const oscThird = ctx.createOscillator();
    const oscFifth = ctx.createOscillator();

    oscMain.type = "sine";
    oscThird.type = "triangle";
    oscFifth.type = "sine";

    const baseFreq = 261.63; // C4
    oscMain.frequency.value = baseFreq;
    oscThird.frequency.value = baseFreq * 1.25; // Just major third (5/4)
    oscFifth.frequency.value = baseFreq * 1.5; // Just fifth (3/2)

    const mainGain = ctx.createGain();
    mainGain.gain.value = 0;

    const chordGain = ctx.createGain();
    chordGain.gain.value = 0;

    const panner = typeof ctx.createStereoPanner === "function" ? ctx.createStereoPanner() : null;

    oscMain.connect(mainGain);
    oscThird.connect(chordGain);
    oscFifth.connect(chordGain);

    if (panner) {
      mainGain.connect(panner);
      chordGain.connect(panner);
      panner.connect(ctx.destination);
    } else {
      mainGain.connect(ctx.destination);
      chordGain.connect(ctx.destination);
    }

    oscMain.start();
    oscThird.start();
    oscFifth.start();

    this.ctx = ctx;
    this.oscMain = oscMain;
    this.oscThird = oscThird;
    this.oscFifth = oscFifth;
    this.mainGain = mainGain;
    this.chordGain = chordGain;
    this.panner = panner;
  }

  public updateFromReadout(readout: LiveReadout): void {
    if (!this.enabled || !this.ctx || !this.oscMain || !this.oscThird || !this.oscFifth || !this.chordGain) {
      return;
    }

    const now = this.ctx.currentTime;
    const num = (key: string, fallback = 0) => {
      const raw = readout.values[key];
      const parsed = raw ? Number.parseFloat(raw) : Number.NaN;
      return Number.isFinite(parsed) ? parsed : fallback;
    };

    let pitchNorm = 0.5;
    let pan = 0;

    switch (readout.kind) {
      case "SCALAR_SURFACE":
        pitchNorm = Math.min(1, Math.max(0, (num("z", 0) + 2.5) / 5));
        pan = Math.min(0.85, Math.max(-0.85, num("x", 0) / 2.2));
        break;
      case "LINEAR_TRANSFORM":
        pitchNorm = Math.min(1, Math.max(0, num("alignment", 50) / 100));
        pan = Math.min(0.85, Math.max(-0.85, num("vx", 0) / 2.2));
        break;
      case "VECTOR_FIELD":
        pitchNorm = Math.min(1, Math.max(0, num("curl", 0) / 4));
        pan = Math.min(0.85, Math.max(-0.85, num("x", 0) / 2.2));
        break;
      case "WAVE_FOURIER":
        pitchNorm = Math.min(1, Math.max(0, (num("u", 0) + 1.8) / 3.6));
        pan = Math.min(0.85, Math.max(-0.85, (num("x", 4) - 4) / 4));
        break;
      case "STEREO_MOLECULE":
        pitchNorm = Math.min(1, Math.max(0, 1 - num("distance", 2.5) / 5));
        pan = Math.min(0.85, Math.max(-0.85, (num("twist", 0) / 180) * 0.8));
        break;
    }

    const freq = 220 + pitchNorm * 360;
    this.oscMain.frequency.setTargetAtTime(freq, now, 0.035);
    this.oscThird.frequency.setTargetAtTime(freq * 1.25, now, 0.035);
    this.oscFifth.frequency.setTargetAtTime(freq * 1.5, now, 0.035);
    this.chordGain.gain.setTargetAtTime(readout.isLocked ? 0.05 : 0.008, now, 0.04);

    if (this.panner) {
      this.panner.pan.setTargetAtTime(pan, now, 0.035);
    }
  }

  public dispose(): void {
    this.setEnabled(false);
    try {
      this.oscMain?.stop();
      this.oscThird?.stop();
      this.oscFifth?.stop();
      void this.ctx?.close();
    } catch {
      // Ignore already-closed audio context
    }
    this.ctx = null;
  }
}
