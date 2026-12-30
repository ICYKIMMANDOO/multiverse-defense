// 매직넘버 — 등장곡과 응원곡: 모두 직접 쓴 멜로디를 신시사이저로 연주한다
/* m: 8분음표 32개. 1~7 낮은 음계, a~g 한 옥타브 위, 0 쉼표, - 앞 음을 이어 간다. c: 마디 반마다의 화음, d: 드럼 */
const MAJ = [0, 2, 4, 5, 7, 9, 11], MIN = [0, 2, 3, 5, 7, 8, 10];
const sg = (n, w, bpm, k, s, m, c, d, l) => ({ n, w, bpm, k, s, m, c, d, l });
const SONGS = {
  rock: sg('질주', 'saw', 152, 52, MIN, '1013105-7-5031011013105-a-7-5030', [1, 1, 6, 7], 'rock'), hero: sg('영웅', 'brass', 118, 60, MAJ, '1--15---6--5a---b--ag-e-d---e-0-', [1, 4, 5, 1], 'march'),
  disco: sg('디스코', 'sq', 124, 57, MIN, '10a0107013a0503060d060501-3-5-7-', [1, 4, 6, 7], 'four'), dark: sg('긴장', 'pad', 92, 50, MIN, '1---2---3--21---6---5---4-3-2---', [1, 6, 4, 5], 'slow'),
  fun: sg('소풍', 'sq', 138, 60, MAJ, '1103305055043-1-2204406066053-5-', [1, 5, 4, 5], 'clap'), bolt: sg('번개', 'saw', 172, 52, MIN, 'a7a05070a7a0d0b0a7a05070e-d-b-a-', [1, 6, 3, 7], 'rock'),
  king: sg('왕의 행진', 'brass', 104, 57, MAJ, '1-155-5-6-5-3---4-433-1-2-5-1---', [1, 1, 4, 5], 'march'), night: sg('밤의 도시', 'pad', 108, 55, MIN, '5---a-7-5---3---4---7-6-5-------', [6, 7, 1, 1], 'trap'),
  sky: sg('하늘로', 'saw', 128, 60, MAJ, '3-5-a---b-a-5---3-5-a-c-b-------', [4, 5, 6, 5], 'four'), fire: sg('불꽃', 'saw', 144, 50, MIN, '1-1-3-4-5---4-3-1-1-3-4-7---5---', [1, 3, 4, 5], 'rock'),
  wave: sg('여름 파도', 'pluck', 112, 62, MAJ, '5-3-5-a-g-5-3---4-2-4-6-5-------', [1, 6, 4, 5], 'reg'), robot: sg('로봇', 'sq', 130, 45, MIN, '1111a0a0111170703333c0c044445555', [1, 1, 3, 4], 'four'),
  trot: sg('뽕짝 한마당', 'pluck', 132, 57, MIN, '1-3-5-653-1-----4-6-a-765-------', [1, 1, 4, 5], 'polka'), west: sg('황야의 승부사', 'pluck', 100, 52, MIN, '1a1a5---4-3-1---1a1a5---7-6-5---', [1, 1, 6, 5], 'gallop'),
  jazz: sg('재즈 바', 'pluck', 116, 58, MAJ, '3-05-0a-g-05-03-2-04-0b-a-06-05-', [1, 6, 2, 5], 'swing'), hip: sg('골목대장', 'sq', 90, 48, MIN, '1--1--5-3--3--1-1--1--7-6-5-3---', [1, 1, 6, 5], 'trap'),
};
const CHEERS = { // l: 전광판과 화면에 나오는 응원 문구. {n}은 선수 이름
  fly: sg('날려라 날려', 'choir', 132, 60, MAJ, '5-5-653-5-5-a---b-b-a65-6-5-3---', [1, 1, 4, 1], 'cheer', '날려라 {n}, 담장 너머로!'), roar: sg('승리의 함성', 'choir', 120, 57, MAJ, '1-1-5---6-6-5---4-4-3-3-2-2-5---', [1, 4, 4, 5], 'cheer', '{n}의 이름을 외쳐라!'),
  hitit: sg('안타 안타', 'choir', 144, 62, MAJ, '3-3-5---3-3-5---a-a-b-a-g-e-5---', [1, 1, 6, 5], 'cheer', '안타 안타 {n} 안타!'), one: sg('한 방이면 돼', 'choir', 126, 55, MIN, '1-3-5-5-6-5-3---4-6-a-a-7-6-5---', [1, 6, 4, 5], 'cheer', '한 방이면 돼 {n}, 한 방이면 돼!'),
  go: sg('달려라 달려', 'choir', 156, 60, MAJ, '1-3-5-3-1-3-5---2-4-6-4-5-6-7---', [1, 1, 2, 5], 'cheer', '달려라 {n}, 끝까지 달려!'), star: sg('우리의 별', 'choir', 108, 58, MAJ, '5---3-5-a---5---6---4-6-5-------', [1, 6, 4, 5], 'cheer', '빛나라 {n}, 우리의 별!'),
  clap3: sg('박수 세 번', 'choir', 138, 57, MAJ, '1-1-1---3-3-3---5-5-5---a---a---', [1, 1, 5, 1], 'clap', '짝짝짝! {n}! 짝짝짝! {n}!'), end: sg('끝까지 간다', 'choir', 122, 52, MIN, '5-5-a---7-6-5---4-4-6---5-4-5---', [1, 6, 4, 5], 'march', '우리는 {n}, 끝까지 간다!'),
  surf: sg('파도타기', 'choir', 116, 62, MAJ, '1-2-3-4-5---5---b-a-6-4-3-2-1---', [1, 5, 4, 1], 'reg', '다 같이 일어나 {n}!'), hall: sg('전설의 이름', 'choir', 112, 53, MAJ, '1---5---4-3-4---3---a---g-6-5---', [1, 4, 1, 5], 'march', '전설이 될 이름, {n}!'),
};
const INST = { saw: '록 기타', brass: '금관', sq: '게임기', pluck: '기타', pad: '신시사이저', choir: '합창' }, MOOD = [['신나게', MAJ, [[1, 5, 6, 4], [1, 4, 1, 5]], 'four'], ['강하게', MIN, [[1, 6, 7, 1], [1, 3, 4, 5]], 'rock'], ['웅장하게', MAJ, [[1, 4, 5, 1], [6, 4, 1, 5]], 'march'], ['느긋하게', MAJ, [[1, 6, 2, 5], [4, 5, 1, 6]], 'reg'], ['으스스하게', MIN, [[1, 6, 4, 5], [1, 1, 6, 5]], 'trap'], ['응원가처럼', MAJ, [[1, 1, 4, 5], [1, 5, 4, 1]], 'cheer']], TEMPO = [[96, '느리게'], [124, '보통'], [152, '빠르게']];
const MYS0 = { m: 0, w: 'saw', t: 1, s: 7 };
const cleanMys = o => { o = o && typeof o === 'object' ? o : {}; const n = (v, b, d) => Number.isInteger(v) && v >= 0 && v < b ? v : d; return { m: n(o.m, MOOD.length, 0), w: typeof o.w === 'string' && Object.hasOwn(INST, o.w) ? o.w : 'saw', t: n(o.t, 3, 1), s: n(o.s, 1e6, 7) }; };
function mySong(o) { // 같은 번호는 언제나 같은 멜로디
  const r = seeded('song' + o.s + o.m), [, sc, C, d] = MOOD[o.m], c = C[r() * C.length | 0], A = '1234567abcdefg', bar = (ch, end) => { let q = '', p = ch - 1 + (r() < .4 ? 7 : 0); for (let i = 0; i < 8; i++) { if (i % 2 && r() < .62) { q += r() < .8 ? '-' : '0'; continue; } if (end && i > 4) { q += '-'; continue; } p = i % 4 === 0 ? ch - 1 + [0, 2, 4, 7][r() * 4 | 0] : p + [-2, -1, -1, 1, 1, 2][r() * 6 | 0]; p = clamp(p, 0, 11); q += A[p]; } return q; };
  const a = bar(c[0]), b = bar(c[1]); return { n: '내가 만든 곡', w: o.w, bpm: TEMPO[o.t][0], k: 52 + (r() * 10 | 0), s: sc, m: a + b + (r() < .6 ? a : bar(c[2])) + bar(c[3], 1), c, d, l: '{n}! {n}! 오늘의 주인공!' };
}
const songOf = (S, cheer) => { const id = cheer ? S.cheer : S.song; return id === 'my' ? mySong(S.mys) : cheer ? CHEERS[id] || CHEERS.fly : SONGS[id] || SONGS.rock; };
const songLen = d => 32 * 30 / d.bpm;
const DRUM = { // [큰북, 작은북, 심벌, 박수] 8칸
  rock: ['x..xx...', '..x...x.', 'xxxxxxxx', ''], four: ['x.x.x.x.', '..x...x.', '.x.x.x.x', '..x...x.'], march: ['x...x...', 'x.xxx.xx', '', ''], slow: ['x.....x.', '....x...', '..x...x.', ''], trap: ['x..x..x.', '....x...', 'xxxxxxxx', '....x...'], reg: ['...x...x', '...x...x', 'x.xxx.xx', ''],
  clap: ['x...x...', '', '', 'x.x.xxx.'], cheer: ['x...x...', '..x...x.', '', 'x.x.xxx.'], polka: ['x...x...', '..x...x.', '..x...x.', ''], gallop: ['x.xxx.xx', '....x...', '', ''], swing: ['x...x...', '..x...x.', 'x.xxx.xx', ''],
};
const Song = {
  g: null, id: 0, cur: '',
  stop(f = .25) { const g = this.g; this.id++; this.g = null; this.cur = ''; clearTimeout(this.tm); if (!g || !Snd.ctx) return; const n = Snd.ctx.currentTime; g.gain.cancelScheduledValues(n); g.gain.setTargetAtTime(0, n, f / 3); setTimeout(() => { try { g.disconnect(); } catch { } }, f * 1000 + 200); },
  play(d, vol = 1, done) { this.stop(.08); Snd.resume(); const L = songLen(d); this.cur = d.n; const me = ++this.id; this.tm = setTimeout(() => { if (this.id === me) { this.g = null; this.cur = ''; done && done(); } }, L * 1000 + 300); if (!Snd.ctx) return; const g = this.g = Snd.ctx.createGain(); g.gain.value = vol; g.connect(Snd.out); this.write(Snd.ctx, g, d, Snd.ctx.currentTime + .06, Snd.noise); },
  write(c, out, d, t0, noise) { // 어떤 오디오 컨텍스트에도 곡 하나를 그린다
    const q = 30 / d.bpm, hz = m => 440 * 2 ** ((m - 69) / 12), deg = n => d.k + d.s[((n % 7) + 7) % 7] + 12 * Math.floor(n / 7);
    const osc = (type, f, t, len, g, o = {}) => { const a = c.createOscillator(), e = c.createGain(); a.type = type; a.frequency.setValueAtTime(f, t); if (o.to) a.frequency.exponentialRampToValueAtTime(o.to, t + len); if (o.det) a.detune.value = o.det; e.gain.setValueAtTime(.0001, t); e.gain.linearRampToValueAtTime(g, t + (o.at || .008)); if (o.pl) e.gain.exponentialRampToValueAtTime(.0005, t + len); else { e.gain.setValueAtTime(g, t + Math.max(o.at || .008, len * .7)); e.gain.linearRampToValueAtTime(.0001, t + len); } a.connect(e); if (o.lp) { const b = c.createBiquadFilter(); b.type = 'lowpass'; b.frequency.setValueAtTime(o.lp, t); if (o.lt) b.frequency.exponentialRampToValueAtTime(o.lt, t + len); e.connect(b); b.connect(out); } else e.connect(out); a.start(t); a.stop(t + len + .02); };
    const nz = (f, len, g, t, type = 'highpass', Q = .8) => { const s = c.createBufferSource(), b = c.createBiquadFilter(), e = c.createGain(); s.buffer = noise; b.type = type; b.frequency.value = f; b.Q.value = Q; e.gain.setValueAtTime(g, t); e.gain.exponentialRampToValueAtTime(.0006, t + len); s.connect(b); b.connect(e); e.connect(out); s.start(t, (t * 7.3) % 2, len + .03); };
    const lead = (f, t, l) => { const w = d.w; if (w === 'saw') { for (const x of [-7, 7]) osc('sawtooth', f, t, l * .95, .075, { det: x, lp: 3200 }); osc('square', f / 2, t, l * .9, .03, { lp: 900 }); } else if (w === 'brass') { osc('sawtooth', f, t, l * .96, .11, { at: .035, lp: 900, lt: 2600 }); osc('sawtooth', f * 1.003, t, l * .96, .06, { at: .035, lp: 2200 }); } else if (w === 'sq') { osc('square', f, t, l * .8, .065, { lp: 4200 }); osc('square', f * 2, t, l * .4, .018, { pl: 1 }); } else if (w === 'pluck') { osc('triangle', f, t, Math.max(.32, l * 1.2), .2, { pl: 1 }); osc('sawtooth', f, t, .22, .05, { pl: 1, lp: 2600 }); } else if (w === 'pad') { for (const x of [-9, 0, 9]) osc('sawtooth', f, t, l * 1.05, .05, { det: x, at: .06, lp: 1500 }); } else { for (const [x, m] of [[-14, 1], [9, 1], [3, .5], [-5, 2]]) osc(m === 2 ? 'triangle' : 'sawtooth', f * m, t, l * .94, m === 2 ? .035 : .055, { det: x, at: .045, lp: 1250 }); } };
    const D = DRUM[d.d] || DRUM.rock, sw = d.d === 'swing' ? q * .3 : 0; for (let i = 0; i < 32; i++) {
      const t = t0 + i * q + (i % 2 ? sw : 0), ch = d.c[i >> 3] - 1, k = i % 8, h = d.m[i], p = '1234567abcdefg'.indexOf(h); if (p >= 0) { let l = 1; while (i + l < 32 && d.m[i + l] === '-') l++; lead(hz(deg(p)), t, l * q); }
      if (k === 0 || k === 4 || (k % 2 === 0 && d.d !== 'slow' && d.d !== 'march')) { let b = deg(ch + (k === 4 && d.d === 'polka' ? 4 : 0)); while (b > 47) b -= 12; osc('triangle', hz(b), t, q * 1.7, .24, { pl: 1 }); osc('sawtooth', hz(b), t, q * 1.3, .05, { pl: 1, lp: 420 }); }
      if (k % 4 === (d.d === 'polka' || d.d === 'reg' ? 2 : 0)) for (const n of [0, 2, 4]) osc(d.w === 'pluck' ? 'triangle' : 'sawtooth', hz(deg(ch + n) + (deg(ch + n) < 55 ? 12 : 0)), t, q * (d.w === 'pad' || d.d === 'slow' ? 3.8 : 1.9), .022, { lp: 1700, at: .015 });
      if (D[0][k] === 'x') { osc('sine', 120, t, .17, .5, { to: 42, pl: 1 }); } if (D[1][k] === 'x') { nz(1700, .13, .2, t, 'bandpass', .7); osc('triangle', 190, t, .08, .12, { to: 120, pl: 1 }); } if (D[2][k] === 'x') nz(7600, k % 4 === 2 ? .09 : .035, .055, t); if (D[3][k] === 'x') for (const e of [0, .012, .027]) nz(1250, .075, .13, t + e, 'bandpass', 1.4);
    }
  },
};
const playSong = (id, cheer) => Song.play(songOf({ ...S, [cheer ? 'cheer' : 'song']: id }, cheer));
const nameA = n => String(n).trim(); // 응원 문구에 넣는 이름
function chant(s, vol = .5, sec = 3.4, lo) { // 경기 중 응원가: 소리를 끄면 문구도 나오지 않는다
  if (!S || Opt.mus === false || !HUD.m) return; const d = songOf(S, 1); Song.play(d, vol); let e = $('chant'); if (!e) { e = document.createElement('div'); e.id = 'chant'; $('hud').append(e); } e.innerHTML = `<small>${esc(d.n)}</small><b>${esc(d.l.replaceAll('{n}', nameA(s.me.name)))}</b>`; e.className = lo ? 'lo' : ''; void e.offsetWidth; e.className = 'on' + (lo ? ' lo' : ''); clearTimeout(chant.t); chant.t = setTimeout(() => { e.className = ''; }, sec * 1000);
}
const chantOff = () => { clearTimeout(chant.t); const e = $('chant'); if (e) e.className = ''; };
function songH() {
  const list = (T, k, cur) => `<div class="chips songs">${[...Object.entries(T).map(([i, v]) => [i, v.n]), ['my', '내가 만든 곡']].map(([i, n]) => `<button data-${k}="${i}" class="opt${cur === i ? ' on' : ''}" aria-pressed="${cur === i}">${n}</button>`).join('')}</div>`;
  return `<h2>등장곡</h2><p class="note">첫 타석이나 첫 등판 때 경기장에 울려 퍼져요. 누르면 들어 볼 수 있어요.</p>${list(SONGS, 'sg', S.song)}<h2>응원곡</h2><p class="note">타석에 설 때와 홈런을 쳤을 때 관중이 이름을 넣어 불러 줘요.</p>${list(CHEERS, 'cg', S.cheer)}<div class="row"><button id="smk">내 곡 만들기</button><button id="sstop">노래 멈추기</button></div>`;
}
function bindSongs() { on('[data-sg]', b => { S.song = b.dataset.sg; playSong(S.song); save(); hub(); }); on('[data-cg]', b => { S.cheer = b.dataset.cg; playSong(S.cheer, 1); save(); hub(); }); on('#sstop', () => Song.stop()); on('#smk', () => songMaker()); }
function songMaker() { // 분위기, 악기, 빠르기를 고르면 멜로디를 지어 준다
  const m = $('modal'), o = { ...S.mys }; return new Promise(done => {
    const seg = (k, L) => `<div class="fms lks">${L.map(([v, n]) => `<button data-k="${k}" data-v="${v}" class="${String(o[k]) === String(v) ? 'on' : ''}" aria-pressed="${String(o[k]) === String(v)}"><b>${n}</b></button>`).join('')}</div>`, play = () => Song.play(mySong(o));
    const draw = () => { const y = m.firstElementChild ? m.firstElementChild.scrollTop : 0, d = mySong(o), P = [...d.m].map((c, i) => ['1234567abcdefg'.indexOf(c), i, c]); let last = 0; m.innerHTML = `<div class="sheet wide still" role="dialog" aria-modal="true"><h2>내 곡 만들기</h2><svg class="roll" viewBox="0 0 320 78" aria-hidden="true">${[8, 16, 24].map(x => `<path d="M${x * 10} 0V78" stroke="rgba(255,255,255,.14)"/>`).join('')}${P.map(([p, i, c]) => { if (p >= 0) last = p; else if (c === '0') last = -1; return last < 0 ? '' : `<rect x="${i * 10 + (p >= 0 ? 1 : -1)}" y="${70 - last * 5.4}" width="${p >= 0 ? 8.500 : 10.500}" height="5" rx="2" fill="${i % 8 < 4 ? '#ffd257' : '#6ee79b'}"/>`; }).join('')}</svg><div class="row"><button id="snew">다른 멜로디</button><button id="splay">듣기</button></div><h3>분위기</h3>${seg('m', MOOD.map((v, i) => [i, v[0]]))}<h3>악기</h3>${seg('w', Object.entries(INST))}<h3>빠르기</h3>${seg('t', TEMPO.map((v, i) => [i, v[1]]))}<div class="row"><button id="s1" class="pri">등장곡으로</button><button id="s2" class="pri">응원곡으로</button><button id="s0">닫기</button></div></div>`; m.hidden = false; m.firstElementChild.scrollTop = y;
      m.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { const k = b.dataset.k; o[k] = k === 'w' ? b.dataset.v : +b.dataset.v; draw(); play(); }); $('snew').onclick = () => { o.s = Math.random() * 1e6 | 0; draw(); play(); }; $('splay').onclick = play; const end = k => { if (k) { S.mys = { ...o }; S[k] = 'my'; save(); Snd.ok(); } Song.stop(); m.hidden = true; m.innerHTML = ''; hub(); done(); }; $('s1').onclick = () => end('song'); $('s2').onclick = () => end('cheer'); $('s0').onclick = () => end(); }; draw();
  });
}
function cleanSong(S) { S.mys = cleanMys(S.mys); if (typeof S.song !== 'string' || S.song !== 'my' && !Object.hasOwn(SONGS, S.song)) S.song = 'rock'; if (typeof S.cheer !== 'string' || S.cheer !== 'my' && !Object.hasOwn(CHEERS, S.cheer)) S.cheer = 'fly'; }
