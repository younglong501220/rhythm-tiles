/**
 * Web Audio API synthesizer for Rhythm Tiles
 * Provides realistic acoustic piano synthesis and Für Elise melody progression
 */

// Für Elise (給愛麗絲) melody frequencies (Hz)
export const FUR_ELISE_MELODY = [
  659.25, // E5
  622.25, // D#5
  659.25, // E5
  622.25, // D#5
  659.25, // E5
  493.88, // B4
  587.33, // D5
  523.25, // C5
  440.00, // A4
  261.63, // C4
  329.63, // E4
  440.00, // A4
  493.88, // B4
  329.63, // E4
  415.30, // G#4
  493.88, // B4
  523.25, // C5
  329.63, // E4
  659.25, // E5
  622.25, // D#5
  659.25, // E5
  622.25, // D#5
  659.25, // E5
  493.88, // B4
  587.33, // D5
  523.25, // C5
  440.00, // A4
  261.63, // C4
  329.63, // E4
  440.00, // A4
  493.88, // B4
  329.63, // E4
  523.25, // C5
  493.88, // B4
  440.00, // A4
];

class SoundEngine {
  private ctx: AudioContext | null = null;
  private isMuted: boolean = false;

  public init() {
    if (!this.ctx) {
      const AudioCtxClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtxClass();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
  }

  public getIsMuted(): boolean {
    return this.isMuted;
  }

  /**
   * Synthesize an acoustic piano note with harmonic resonance and natural envelope
   */
  public playNote(frequency: number, duration: number = 0.8) {
    if (this.isMuted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const masterGain = this.ctx.createGain();
    masterGain.gain.setValueAtTime(0.7, now);
    masterGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    // Warm filter for acoustic piano warmth
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(3200, now);
    filter.frequency.exponentialRampToValueAtTime(600, now + duration);

    // Fundamental tone (Sine)
    const osc1 = this.ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(frequency, now);

    // 2nd Harmonic (Warm overtone)
    const osc2 = this.ctx.createOscillator();
    const gain2 = this.ctx.createGain();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(frequency * 2, now);
    gain2.gain.setValueAtTime(0.25, now);
    gain2.gain.exponentialRampToValueAtTime(0.0001, now + duration * 0.6);

    // Hammer attack transient
    const attackOsc = this.ctx.createOscillator();
    const attackGain = this.ctx.createGain();
    attackOsc.type = 'triangle';
    attackOsc.frequency.setValueAtTime(frequency * 3.5, now);
    attackGain.gain.setValueAtTime(0.15, now);
    attackGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);

    // Route audio nodes
    osc1.connect(masterGain);
    osc2.connect(gain2);
    gain2.connect(masterGain);
    attackOsc.connect(attackGain);
    attackGain.connect(masterGain);

    masterGain.connect(filter);
    filter.connect(this.ctx.destination);

    osc1.start(now);
    osc2.start(now);
    attackOsc.start(now);

    osc1.stop(now + duration);
    osc2.stop(now + duration);
    attackOsc.stop(now + 0.05);
  }

  /**
   * Buzzer tone on tapping the wrong (white) tile
   */
  public playErrorTone() {
    if (this.isMuted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(70, now + 0.35);

    gain.gain.setValueAtTime(0.8, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + 0.35);
  }
}

export const soundEngine = new SoundEngine();
