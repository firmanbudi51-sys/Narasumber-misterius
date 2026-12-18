class SoundFxEngine {
  private ctx: AudioContext | null = null;
  private muted = false;

  public setMuted(muted: boolean) {
    this.muted = muted;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  private getContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') {
      return null;
    }
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    durationSec: number,
    type: OscillatorType,
    startDelay = 0,
    gainPeak = 0.08
  ) {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + startDelay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + durationSec + 0.02);
  }

  public playGameStart() {
    // Sundanese pelog-inspired warm chime
    this.playTone(392.0, 0.22, 'triangle', 0, 0.07);
    this.playTone(493.88, 0.24, 'triangle', 0.09, 0.07);
    this.playTone(587.33, 0.35, 'sine', 0.18, 0.08);
  }

  public playLemesChime() {
    this.playTone(523.25, 0.18, 'sine', 0, 0.07);
    this.playTone(659.25, 0.28, 'sine', 0.08, 0.08);
  }

  public playNetralTap() {
    this.playTone(349.23, 0.14, 'triangle', 0, 0.05);
  }

  public playLomaBuzz() {
    this.playTone(196.0, 0.18, 'sawtooth', 0, 0.04);
    this.playTone(164.81, 0.24, 'triangle', 0.1, 0.05);
  }

  public playTwistAlert() {
    this.playTone(587.33, 0.16, 'triangle', 0, 0.09);
    this.playTone(783.99, 0.22, 'triangle', 0.12, 0.09);
    this.playTone(587.33, 0.26, 'sine', 0.26, 0.07);
  }

  public playRevealFanfare(isCorrect: boolean) {
    if (isCorrect) {
      this.playTone(440.0, 0.2, 'triangle', 0, 0.07);
      this.playTone(554.37, 0.2, 'triangle', 0.1, 0.07);
      this.playTone(659.25, 0.25, 'triangle', 0.2, 0.08);
      this.playTone(880.0, 0.45, 'sine', 0.32, 0.09);
    } else {
      this.playTone(329.63, 0.22, 'triangle', 0, 0.06);
      this.playTone(293.66, 0.32, 'triangle', 0.15, 0.06);
    }
  }
}

export const soundFx = new SoundFxEngine();
