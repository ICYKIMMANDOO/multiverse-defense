// 매직넘버 — 효과음 (모두 WebAudio로 합성)
const Snd = {
  ctx: null, vol: .8, on: true, crowdG: null,
  init() {
    if (this.ctx || !this.on) return; const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    try {
      const c = this.ctx = new C(); this.out = c.createGain(); this.out.gain.value = this.vol; const cp = c.createDynamicsCompressor(); this.out.connect(cp); cp.connect(c.destination);
      const n = this.noise = c.createBuffer(1, c.sampleRate * 3, c.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      this.crowdG = c.createGain(); this.crowdG.gain.value = 0;
      [[420, .7, 1], [1100, .8, .45]].forEach(([f, q, g], i) => { const s = c.createBufferSource(); s.buffer = n; s.loop = true; s.playbackRate.value = .7 + i * .2; const b = c.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; const k = c.createGain(); k.gain.value = g; s.connect(b); b.connect(k); k.connect(this.crowdG); s.start(); });
      const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = .23; lg.gain.value = .012; lfo.connect(lg); lg.connect(this.crowdG.gain); lfo.start(); this.crowdG.connect(this.out);
    } catch { this.ctx = null; }
  },
  resume() { this.init(); if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume(); },
  setVol(v) { this.vol = v; if (this.out) this.out.gain.value = v; },
  crowd(v, t = .6) { if (!this.ctx) return; const g = this.crowdG.gain, n = this.ctx.currentTime; g.cancelScheduledValues(n); g.setTargetAtTime(v, n, t / 3); },
  cheer(a = 1) { if (!this.ctx) return; this.crowd((.07 + .3 * a) * (this.amp || 1), .25); clearTimeout(this.ct); this.ct = setTimeout(() => this.crowd(this.base || .05, 2.5), 1100 + a * 2600); },
  hit(f, d, g, type = 'bandpass', q = 1, when = 0) { if (!this.ctx) return; const c = this.ctx, t = c.currentTime + when, s = c.createBufferSource(), b = c.createBiquadFilter(), k = c.createGain(); s.buffer = this.noise; b.type = type; b.frequency.value = f; b.Q.value = q; k.gain.setValueAtTime(g, t); k.gain.exponentialRampToValueAtTime(.0008, t + d); s.connect(b); b.connect(k); k.connect(this.out); s.start(t, Math.random() * 2, d + .05); },
  tone(f, d, g, type = 'sine', when = 0, f2) { if (!this.ctx) return; const c = this.ctx, t = c.currentTime + when, o = c.createOscillator(), k = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); k.gain.setValueAtTime(.0001, t); k.gain.linearRampToValueAtTime(g, t + .006); k.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(k); k.connect(this.out); o.start(t); o.stop(t + d + .05); },
  bat(q) { this.hit(1500 + q * 900, .09, .9, 'bandpass', .8); this.tone(760 + q * 420, .11, .5 + q * .3, 'triangle', 0, 420); if (q > .85) { this.tone(190, .25, .6, 'sine', 0, 70); this.hit(3500, .05, .7, 'highpass'); } },
  mitt(v = 1) { this.hit(700, .1, .7 * v, 'lowpass', .7); this.tone(170, .1, .5 * v, 'sine', 0, 80); },
  whiff() { this.hit(900, .16, .3, 'bandpass', 2.5); }, foul() { this.hit(2300, .06, .6); this.tone(980, .06, .25, 'triangle', 0, 600); },
  tap() { this.tone(660, .05, .12, 'triangle'); }, ok() { this.tone(660, .09, .16, 'triangle'); this.tone(990, .16, .16, 'triangle', .08); }, no() { this.tone(220, .18, .16, 'square', 0, 150); },
  up() { [523, 659, 784, 1047].forEach((f, i) => this.tone(f, .22, .16, 'triangle', i * .07)); },
  fanfare() { [[392, 0], [523, .14], [659, .28], [784, .42], [659, .62], [784, .76], [1047, .92]].forEach(([f, t]) => { this.tone(f, .4, .16, 'sawtooth', t); this.tone(f / 2, .4, .12, 'triangle', t); }); },
  organ() { [[392, 0], [440, .16], [494, .32], [523, .48], [392, .72], [523, .88]].forEach(([f, t]) => { this.tone(f, .22, .07, 'square', t); this.tone(f * 1.5, .22, .04, 'sine', t); }); },
  drum(n = 0) { [0, .3, .6, .75, .9].forEach(t => { this.tone(105, .16, .4, 'sine', n + t, 48); this.hit(1900, .05, .16, 'bandpass', 1, n + t); }); },
  boom() { this.tone(80, .5, .5, 'sine', 0, 30); this.hit(500, .5, .35, 'lowpass'); },
};
