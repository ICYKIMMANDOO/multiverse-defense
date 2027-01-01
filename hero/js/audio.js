// 소리는 모두 코드로 만들어요.
const Snd = (() => {
  let ac, out, nb, mus, mode = null, next = 0, beat = 0;
  function init() {
    if (ac) { if (ac.state === 'suspended') ac.resume().catch(() => {}); return; }
    try {
      ac = new (window.AudioContext || window.webkitAudioContext)(); out = ac.createGain(); out.gain.value = S.mute ? 0 : 0.5;
      const cp = ac.createDynamicsCompressor(); out.connect(cp); cp.connect(ac.destination);
      mus = ac.createGain(); mus.gain.value = 0.32; mus.connect(out);
      nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    } catch (e) { ac = null; }
  }
  function tone(f, f2, t, v, type = 'sine', at = 0, to) {
    if (!ac) return; const o = ac.createOscillator(), g = ac.createGain(), s = (at || ac.currentTime);
    o.type = type; o.frequency.setValueAtTime(f, s); o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), s + t);
    g.gain.setValueAtTime(v, s); g.gain.exponentialRampToValueAtTime(0.001, s + t); o.connect(g); g.connect(to || out); o.start(s); o.stop(s + t + 0.02);
  }
  function noise(f, f2, t, v, q = 1, at = 0, to, type = 'bandpass') {
    if (!ac) return; const o = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(), s = at || ac.currentTime;
    o.buffer = nb; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, s); b.frequency.exponentialRampToValueAtTime(f2, s + t);
    g.gain.setValueAtTime(v, s); g.gain.exponentialRampToValueAtTime(0.001, s + t); o.connect(b); b.connect(g); g.connect(to || out); o.start(s, Math.random() * 0.4, t + 0.02);
  }
  const fx = {
    hit() { noise(900, 200, 0.12, 0.8); tone(170, 60, 0.13, 0.7, 'triangle'); },
    big() { noise(500, 60, 0.5, 1, 0.6); tone(110, 30, 0.5, 1, 'sine'); },
    line() { noise(1500, 5200, 0.16, 0.35, 3); tone(700, 1500, 0.08, 0.1, 'triangle'); },
    air() { noise(500, 1300, 0.25, 0.25, 1.5); },
    dodge() { noise(2600, 500, 0.2, 0.35, 2); },
    hurt() { tone(220, 70, 0.25, 0.6, 'sawtooth'); noise(400, 100, 0.2, 0.5); },
    warn() { tone(1250, 1250, 0.09, 0.14, 'square'); },
    zap() { for (let i = 0; i < 4; i++) noise(3000 + i * 800, 800, 0.1, 0.5, 2, ac ? ac.currentTime + i * 0.05 : 0); },
    ice() { [1800, 2400, 3100].forEach((f, i) => tone(f, f * 0.9, 0.3, 0.15, 'triangle', ac ? ac.currentTime + i * 0.05 : 0)); noise(6000, 3000, 0.4, 0.3); },
    fire() { noise(300, 900, 0.7, 0.9, 0.5); },
    hum() { tone(70, 240, 0.9, 0.5, 'sawtooth'); },
    get() { tone(880, 880, 0.08, 0.2, 'triangle'); tone(1320, 1320, 0.18, 0.2, 'triangle', ac ? ac.currentTime + 0.07 : 0); },
    page() { noise(1800, 700, 0.13, 0.3, 0.8); },
    voice(k) { tone([190, 260, 340][(k || 0) + 1] * (1 + Math.random() * .12), 200, .045, .035, 'triangle'); },
    title() { const a = ac ? ac.currentTime : 0; [0, 7, 12, 16, 19].forEach((n, i) => tone(196 * 2 ** (n / 12), 196 * 2 ** (n / 12), 2.4, .14, 'triangle', a + i * .09)); noise(300, 5000, .9, .2, .6); },
    click() { tone(520, 700, 0.06, 0.16, 'triangle'); },
    crack() { noise(2500, 120, 0.35, 0.9, 0.7); tone(90, 40, 0.4, 0.7); },
    fan(r) { const a = ac ? ac.currentTime : 0; [0, 4, 7, 12, 16, 19].slice(0, 3 + r * 1.5 | 0).forEach((n, i) => tone(330 * 2 ** (n / 12), 330 * 2 ** (n / 12), 0.6, 0.22, 'sawtooth', a + i * 0.08)); },
    win() { const a = ac ? ac.currentTime : 0; [0, 0, 0, 5, 9, 12].forEach((n, i) => tone(262 * 2 ** (n / 12), 262 * 2 ** (n / 12), i > 4 ? 1 : 0.2, 0.25, 'sawtooth', a + [0, .12, .24, .36, .54, .72][i])); }
  };
  const BASS = [0, 0, 3, 3, -4, -4, -2, -2], MEL = [[0, 7, 12], [3, 7, 15], [-4, 8, 12], [-2, 5, 10]];
  function tick() {
    if (!ac || !mode || ac.state !== 'running') return; if (next < ac.currentTime) next = ac.currentTime + 0.05;
    const sp = mode === 'op' ? .106 : mode === 'fight' ? 0.115 : mode === 'boss' ? 0.1 : 0.19;
    while (next < ac.currentTime + 0.25) {
      const b = beat % 16, bar = (beat / 16 | 0) % 4, root = 55 * 2 ** (BASS[bar * 2] / 12), hot = mode !== 'calm';
      if (b % (hot ? 2 : 8) === 0) tone(root * (b % 4 === 2 ? 2 : 1), root, sp * 1.8, hot ? 0.5 : 0.35, hot ? 'sawtooth' : 'triangle', next, mus);
      if (hot && b % 8 === 0) tone(140, 40, 0.16, 1, 'sine', next, mus);
      if (hot && b % 8 === 4) noise(1900, 900, 0.14, 0.7, 0.7, next, mus);
      if (hot && b % 2 === 1) noise(8000, 7000, 0.03, 0.22, 1, next, mus);
      if (b % (hot ? 4 : 3) === 0 && (hot || b < 13)) { const m = MEL[bar], n = m[(beat / 3 | 0) % 3]; tone(220 * 2 ** (n / 12), 220 * 2 ** (n / 12), sp * 3.500, hot ? 0.16 : 0.2, hot ? 'square' : 'triangle', next, mus); }
      next += sp; beat++;
    }
  }
  setInterval(tick, 90);
  addEventListener('pointerdown', init, true); addEventListener('keydown', init, true);
  return { play(k, a) { if (ac && !S.mute) fx[k](a); }, music(m) { mode = m; }, mute(b) { S.mute = b; if (out) out.gain.value = b ? 0 : 0.5; save(); } };
})();
