// Synthesized sound effects for Lumen Drift. WebAudio only, no audio files.
// Every sound is built from oscillators so the game ships zero media.

export class SoundBank {
  constructor() {
    this.context = null;
    this.muted = false;
  }

  unlock() {
    if (!this.context) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      this.context = new AudioContext();
    }
    if (this.context.state === 'suspended') void this.context.resume();
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  tone(freqStart, freqEnd, duration, type, volume) {
    if (this.muted || !this.context) return;
    const now = this.context.currentTime;
    const osc = this.context.createOscillator();
    const gain = this.context.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(1, freqEnd), now + duration);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain).connect(this.context.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  catchShard(combo) {
    const base = 520 + Math.min(combo, 8) * 45;
    this.tone(base, base * 1.6, 0.12, 'sine', 0.16);
  }

  catchGold() {
    this.tone(880, 1760, 0.22, 'triangle', 0.2);
    this.tone(1320, 2640, 0.18, 'sine', 0.1);
  }

  hitMine() {
    this.tone(220, 40, 0.35, 'sawtooth', 0.25);
  }

  waveClear() {
    this.tone(392, 392, 0.1, 'square', 0.1);
    setTimeout(() => this.tone(523, 523, 0.1, 'square', 0.1), 90);
    setTimeout(() => this.tone(659, 659, 0.16, 'square', 0.12), 180);
  }

  gameOver() {
    this.tone(330, 330, 0.18, 'triangle', 0.16);
    setTimeout(() => this.tone(262, 262, 0.18, 'triangle', 0.16), 170);
    setTimeout(() => this.tone(196, 130, 0.4, 'triangle', 0.18), 340);
  }
}
