// Synthesized sound effects with WebAudio; no audio files are loaded.
export class Sfx {
  constructor() { this.ctx = null; this.enabled = true; }
  ensure() {
    if (!this.ctx && typeof window !== 'undefined' && window.AudioContext) {
      try { this.ctx = new window.AudioContext(); } catch { this.enabled = false; }
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  }
  tone(freq, dur, type = 'sine', gain = 0.08, slide = 0) {
    if (!this.enabled) return;
    this.ensure();
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(20, freq + slide), t + dur);
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g).connect(this.ctx.destination);
    osc.start(t); osc.stop(t + dur);
  }
  thrust() { this.tone(90, 0.12, 'sawtooth', 0.03, -30); }
  scan() { this.tone(660, 0.25, 'sine', 0.06, 440); }
  discover() { this.tone(880, 0.2, 'triangle', 0.09); setTimeout(() => this.tone(1320, 0.3, 'triangle', 0.08), 90); }
  dock() { this.tone(330, 0.18, 'square', 0.05); }
  hurt() { this.tone(140, 0.2, 'sawtooth', 0.09, -80); }
  win() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => this.tone(f, 0.35, 'triangle', 0.09), i * 140)); }
  lose() { [392, 330, 262, 196].forEach((f, i) => setTimeout(() => this.tone(f, 0.35, 'triangle', 0.09), i * 160)); }
}
