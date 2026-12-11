/**
 * Procedural Romantic Instrumental Audio Engine (Web Audio API).
 * Synthesizes a warm felt-piano arpeggio, velvety string pad, and gentle harp accents
 * with zero external audio files or 404 risk.
 */

class RomanticAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private isMusicPlaying = false;
  private muted = false;
  private stepTimer: number | null = null;
  private stepIndex = 0;
  private mode: 'intimate' | 'celebration' = 'intimate';

  // Romantic D-Major / B-Minor progression (Hz)
  private readonly chords: Array<{ bass: number; pad: number[]; arp: number[] }> = [
    // Dmaj7
    { bass: 146.83, pad: [293.66, 369.99, 440.0, 554.37], arp: [293.66, 440.0, 554.37, 587.33, 739.99, 554.37, 440.0, 369.99] },
    // Bm7
    { bass: 123.47, pad: [246.94, 369.99, 440.0, 587.33], arp: [246.94, 369.99, 440.0, 587.33, 739.99, 587.33, 440.0, 369.99] },
    // Gmaj7
    { bass: 98.0, pad: [246.94, 293.66, 369.99, 493.88], arp: [196.0, 293.66, 369.99, 493.88, 587.33, 493.88, 369.99, 293.66] },
    // Aadd9
    { bass: 110.0, pad: [220.0, 329.63, 440.0, 493.88], arp: [220.0, 329.63, 440.0, 493.88, 659.25, 493.88, 440.0, 329.63] },
    // F#m7
    { bass: 92.5, pad: [220.0, 277.18, 369.99, 440.0], arp: [185.0, 277.18, 369.99, 440.0, 554.37, 440.0, 369.99, 277.18] },
    // Bm9
    { bass: 123.47, pad: [246.94, 293.66, 369.99, 554.37], arp: [246.94, 369.99, 493.88, 554.37, 587.33, 554.37, 493.88, 369.99] },
    // Em9
    { bass: 82.41, pad: [246.94, 293.66, 369.99, 493.88], arp: [164.81, 246.94, 293.66, 369.99, 493.88, 369.99, 293.66, 246.94] },
    // A7sus4 -> A
    { bass: 110.0, pad: [220.0, 293.66, 329.63, 440.0], arp: [220.0, 293.66, 329.63, 440.0, 554.37, 440.0, 329.63, 277.18] },
  ];

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.36;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playFeltPianoNote(freq: number, time: number, duration: number, velocity: number) {
    if (!this.ctx || !this.masterGain) return;

    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(freq, time);
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 2, time);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1400, time);
    filter.frequency.exponentialRampToValueAtTime(420, time + duration);

    const osc2Gain = this.ctx.createGain();
    osc2Gain.gain.value = 0.14;

    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(velocity, time + 0.025);
    gain.gain.exponentialRampToValueAtTime(velocity * 0.45, time + 0.32);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

    osc1.connect(filter);
    osc2.connect(osc2Gain);
    osc2Gain.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    osc1.start(time);
    osc2.start(time);
    osc1.stop(time + duration + 0.05);
    osc2.stop(time + duration + 0.05);
  }

  private playWarmPadChord(freqs: number[], bassFreq: number, time: number, duration: number) {
    if (!this.ctx || !this.masterGain) return;
    const all = [bassFreq, ...freqs];

    all.forEach((f, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      osc.type = idx === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(f, time);
      osc.detune.setValueAtTime((idx % 2 === 0 ? 1 : -1) * 4.5, time);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(idx === 0 ? 320 : 880, time);

      const level = idx === 0 ? 0.11 : this.mode === 'celebration' ? 0.052 : 0.036;
      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(level, time + 1.15);
      gain.gain.setValueAtTime(level * 0.85, time + duration - 1.0);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + duration + 0.4);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);

      osc.start(time);
      osc.stop(time + duration + 0.5);
    });
  }

  private scheduleStep() {
    if (!this.isMusicPlaying || !this.ctx) return;

    const now = this.ctx.currentTime + 0.03;
    const chordIdx = Math.floor(this.stepIndex / 8) % this.chords.length;
    const noteInChord = this.stepIndex % 8;
    const chord = this.chords[chordIdx];

    const stepMs = this.mode === 'celebration' ? 490 : 560;
    const stepSec = stepMs / 1000;

    // Warm velvety string pad on bar downbeat
    if (noteInChord === 0) {
      this.playWarmPadChord(chord.pad, chord.bass, now, stepSec * 8);
    }

    // Gentle felt-piano arpeggio
    const freq = chord.arp[noteInChord];
    const accent = noteInChord === 0 || noteInChord === 4 ? 0.14 : 0.095;
    this.playFeltPianoNote(freq, now, stepSec * 3.4, accent);

    // Extra twinkling upper celesta harmony during YES celebration
    if (this.mode === 'celebration' && (noteInChord === 2 || noteInChord === 6)) {
      this.playFeltPianoNote(freq * 2, now + 0.04, stepSec * 2.4, 0.05);
    }

    this.stepIndex = (this.stepIndex + 1) % (this.chords.length * 8);
    this.stepTimer = window.setTimeout(() => this.scheduleStep(), stepMs);
  }

  public startMusic(mode: 'intimate' | 'celebration' = 'intimate'): boolean {
    const ctx = this.ensureContext();
    if (!ctx) return false;
    this.mode = mode;

    if (this.masterGain) {
      this.masterGain.gain.cancelScheduledValues(ctx.currentTime);
      this.masterGain.gain.setTargetAtTime(this.muted ? 0 : 0.36, ctx.currentTime, 0.35);
    }

    if (!this.isMusicPlaying) {
      this.isMusicPlaying = true;
      this.scheduleStep();
    }
    return true;
  }

  public setMode(mode: 'intimate' | 'celebration') {
    this.mode = mode;
  }

  public stopMusic() {
    this.isMusicPlaying = false;
    if (this.stepTimer !== null) {
      clearTimeout(this.stepTimer);
      this.stepTimer = null;
    }
  }

  public toggleMute(): boolean {
    const ctx = this.ensureContext();
    this.muted = !this.muted;
    if (ctx && this.masterGain) {
      this.masterGain.gain.cancelScheduledValues(ctx.currentTime);
      this.masterGain.gain.setTargetAtTime(this.muted ? 0 : 0.36, ctx.currentTime, 0.15);
    }
    if (!this.muted && !this.isMusicPlaying) {
      this.startMusic(this.mode);
    }
    return this.muted;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public getIsPlaying(): boolean {
    return this.isMusicPlaying && !this.muted;
  }

  public playEnvelopeOpenSound() {
    const ctx = this.ensureContext();
    if (!ctx || this.muted) return;
    const now = ctx.currentTime;
    const shimmer = [293.66, 369.99, 440.0, 587.33, 739.99];
    shimmer.forEach((f, idx) => {
      this.playFeltPianoNote(f, now + idx * 0.085, 1.8, 0.11);
    });
  }

  public playCelebrationFanfare() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.mode = 'celebration';
    if (!this.muted) {
      const now = ctx.currentTime;
      const harp = [293.66, 369.99, 440.0, 554.37, 587.33, 739.99, 880.0, 1174.66];
      harp.forEach((f, idx) => {
        this.playFeltPianoNote(f, now + idx * 0.07, 2.6, 0.13);
      });
    }
    if (!this.isMusicPlaying) {
      this.startMusic('celebration');
    }
  }

  public playFireworkSparkle() {
    if (!this.ctx || !this.masterGain || this.muted || !this.isMusicPlaying) return;
    const now = this.ctx.currentTime;
    const baseNotes = [880, 1108.73, 1174.66, 1479.98];
    const freq = baseNotes[Math.floor(Math.random() * baseNotes.length)];
    this.playFeltPianoNote(freq, now, 0.9, 0.032);
  }

  public playGiftOpenChime() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (!this.muted) {
      const now = ctx.currentTime;
      // Soft ascending warm Dmaj9 shimmer chime
      const notes = [293.66, 369.99, 440.0, 554.37, 659.25, 739.99, 880.0];
      notes.forEach((f, idx) => {
        this.playFeltPianoNote(f, now + idx * 0.09, 2.4, 0.11);
      });
    }
    if (!this.isMusicPlaying && !this.muted) {
      this.startMusic('intimate');
    }
  }
}

export const romanticAudio = new RomanticAudioEngine();
