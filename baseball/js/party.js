// 매직넘버 — 구장 이벤트: 보기만 하는 경기장 연출. 고르거나 누를 것은 없고, 화면을 누르면 넘어간다
const PTY = { // 이름, 홈 화면 설명
  ball: ['시구 행사', '손님이 와요'], cheer: ['응원 데이', '5회가 끝나면 응원단이 춤을 춰요'],
  kiss: ['하트 타임', '5회가 끝나면 전광판 카메라가 팬들을 비춰요'], fire: ['불꽃놀이 데이', '홈에서 이기면 불꽃이 터져요'], old: ['올드 유니폼 데이', '모두 옛날 유니폼을 입고 뛰어요'],
};
let ptNow = null; // 지금 열린 경기의 이벤트
function ptOf(S) { // 이번 홈 경기의 이벤트. 없으면 null
  if (!S || S.hs || S.guest || S.inj || !isTop(S) || S.phase !== 'game') return null; const n = nextPlay(S); if (n.k < 0 || !n.home || byeLast(S)) return null; if (uniOn(S, true) === 'old') return 'old';
  const r = seeded('pty' + S.id + S.year + '.' + S.wk); return r() < .45 ? ['ball', 'cheer', 'kiss', 'fire'][r() * 4 | 0] : null;
}
const ptCard = () => { // 홈 화면 경기 카드: 이벤트, 오늘 유니폼, 제자
  if (S.phase !== 'game' || S.hs || S.guest || !isTop(S)) return ''; const k = ptOf(S), n = nextPlay(S), u = uniOn(S, !!n.home), p = S.pu, w = p && p.o >= PUL[0][0] && (p.t === S.team ? '함께 뛰어요' : p.t === nextOpp(S).opp ? '맞붙어요' : ''), L = [k && `<b>${PTY[k][0]}</b> ${k === 'ball' ? `${guestOf(S, team()).n}, 마운드에 올라요` : PTY[k][1]}`, k !== 'old' && `<b>오늘 유니폼</b> ${UNI[u].n}`, w && `<b>제자 ${esc(p.n)}</b> 선수와 ${w}`].filter(Boolean); return `<p class="ptc">${L.join('<br>')}</p>`;
};
const clapPose = i => t => base({ h: [0, .92, 0], hl: [.06 + Math.abs(Math.sin(t * 7 + i)) * .09, 1.24, .3], hr2: [-.06 - Math.abs(Math.sin(t * 7 + i)) * .09, 1.24, .3] });
const DANCE = [ // 박자 b(실수)에 맞춘 응원 동작
  b => { const s = Math.sin(b * Math.PI), u = Math.abs(s); return base({ h: [s * .08, .9 + u * .03, 0], hr: [0, s * .18, 0], hl: [.3, 1.5 + (s > 0 ? .45 : 0), .12], hr2: [-.3, 1.5 + (s < 0 ? .45 : 0), .12] }); },
  b => { const s = Math.sin(b * Math.PI), c = Math.abs(Math.cos(b * Math.PI)); return base({ h: [s * .1, .9, 0], hl: [.55 * c + .1, 1.35, .22], hr2: [-.55 * c - .1, 1.35, .22], hd: [0, s * .3] }); },
  b => { const u = Math.max(0, Math.sin(b * Math.PI * 2)); return base({ h: [0, .92 + u * .1, 0], fl: [.13 + u * .1, .075 + u * .1, 0], fr: [-.13 - u * .1, .075 + u * .1, 0], hl: [.28, 1.92 - u * .1, .08], hr2: [-.28, 1.92 - u * .1, .08], hd: [-.15, 0] }); },
];
const heartP = t => base({ h: [Math.sin(t * 2) * .02, .92, 0], hl: [.13, 1.86, .06], hr2: [-.13, 1.86, .06], hd: [0, Math.sin(t * 2) * .1] });
/* 경기장 안에서 여는 장면의 공통 틀 */
async function ptScene(s, f) {
  const hide = Object.values(Stage.people); HUD.mode('play', s); Stage.setBall(null); HUD.zone(false); HUD.aim(null); HUD.pci(false); Stage.inset = 0; hide.forEach(p => p.root.visible = false); const c0 = Stage.crowdU.e.value; Stage.crowdU.e.value = .4; try { await f(Stage.cam.aspect < .8); } finally { for (const k of Object.keys(Stage.people)) if (/^v\d/.test(k)) Stage.drop(k); hide.forEach(p => p.root.visible = true); Stage.crowdU.e.value = c0; Stage.setBall(null); s.fresh = false; Snd.crowd(Snd.base); }
}
async function ptPre(s) { // 경기 시작 전
  const k = s.pty; if (!k || s.quit || Opt.fast) return; if (k === 'old') return HUD.toast('올드 유니폼 데이', '오늘은 모두 옛날 유니폼을 입었어요', 1.4); if (k === 'ball') await ptScene(s, po => ptBall(s, po));
}
async function ptBall(s, po) { // 손님이 던지고 우리 포수가 받는다
  const r = seeded('gsw' + S.id + S.year + S.wk), g = guestOf(S, s.my), way = g.idol ? 0 : [0, 0, 1, 1, 2][r() * 5 | 0], T = .95, A = 3.2;
  const ct = s.myR.bats.find(p => p.pos === 'C') || s.myR.bats[0], a = Stage.put('v0', { ...Stage.kit(s.my, true, { name: '', no: 0, skin: g.sk || .1, lk: { ...LK0, ...g.lk } }, {}), no: undefined, eq: {} }, 0, -16.4, .3), c = Stage.put('v1', Stage.kit(s.my, true, ct, { glove: true }), 0, .5, Math.PI), m = mascot('v2', s.my, 1.75, -17.5, .1), b = V3(); a.root.scale.setScalar(g.sz); a.idle = POSE.stand; c.idle = POSE.crouch; m.idle = clapPose(0); Stage.boardMsg('시구', g.n, s.my.full); Snd.organ(); Snd.cheer(.7);
  const e = fxLayer('cer awx', `<div><small>오늘의 시구</small><b>${g.n}</b><span>${g.d}</span></div>`); let t = 0, st = 0; const f = (_, dt) => { t += dt;
    if (t < A) { const D = (po ? 5.4 : 4) - t * .25; return Stage.view([Math.sin(.45 - t * .06) * D, 1.6, -16.4 + Math.cos(.45 - t * .06) * D], [po ? .45 : .6, po ? .95 : 1, -16.4], po ? 44 : 38, t < .05); }
    if (!st) { st = 1; a.root.rotation.y = 0; a.play(pitchClip(a.fp || FP0), 1.5, { next: CHEERPOSE }); Stage.view([po ? .8 : 2.2, 2.2, po ? 5.4 : 4.8], [0, po ? .9 : .8, -6], po ? 50 : 40, true); }
    const u = (t - A - .98) / T; if (u > 0 && u < 1) { b.set(lerp(.2, way === 1 ? .5 : 0, u), way === 1 && u > .62 ? Math.abs(Math.sin((u - .62) / .38 * Math.PI)) * .55 + .06 : lerp(1.7, way === 1 ? -.9 : way ? 1.9 : 1, u) + Math.sin(u * Math.PI) * (way === 2 ? 2.2 : .8), lerp(-15.8, .1, u)); b.y = Math.max(.06, b.y); Stage.setBall(b); } else if (u >= 1 && st === 1) { st = 2; Snd.mitt(1); Snd.cheer(1); Stage.setBall(null); if (way === 2) c.idle = () => base({ h: [0, 1.02, 0], hl: [.12, 2.05, .2], hr2: [-.3, 1.4, .2], hd: [-.3, 0] }); m.idle = CHEERPOSE; const w = [['스트라이크!', '미트에 정확히 꽂혔어요'], ['귀여운 땅볼', '관중석이 웃음바다가 됐어요'], ['하늘 높이!', '포수가 펄쩍 뛰어 잡았어요']][way]; Stage.boardMsg(w[0], '시구 성공'); if (!e.skip) { e.querySelector('b').textContent = w[0]; e.querySelector('span').textContent = w[1]; } } }; Loop.fns.add(f); f(0, .01); await fxNap(e, A + 4); Loop.fns.delete(f); fxOut(e);
}
async function ptMid(s) { // 5회가 끝난 뒤
  const k = s.pty; if (s.top || s.inn !== 5 || s.auto || s.quit || s.ptd || Opt.fast || k !== 'cheer' && k !== 'kiss') return false; s.ptd = 1; await ptScene(s, po => (k === 'cheer' ? ptCheer : ptHeart)(s, po)); return false;
}
async function ptCheer(s, po) { // 응원단 공연
  const Z = -4.2, B = .5, D = [], out = { jersey: s.my.c1, pants: '#f6f4ec', sleeve: null, cap: s.my.c1, sock: s.my.c1, stripe: null, text: s.my.ab, no: undefined, eq: {} }; for (let i = 0; i < 4; i++) D.push(Stage.put('v' + i, { ...Stage.kit(s.my, true, { name: '', no: 0, skin: .08 + i * .05 }, {}), ...out }, [-1.2, 1.2, -2.4, 2.4][i], Z - (i > 1 ? .7 : .2))); D.push(mascot('v4', s.my, 0, Z)); let t = 0, q = -1; D.forEach(p => { p.idle = () => DANCE[Math.max(0, Math.floor(t / B / 4)) % 3](t / B); }); Stage.boardMsg('응원 타임', s.my.full, '다 함께 짝짝짝!'); Snd.crowd(.14);
  const f = (_, dt) => { t += dt; const a = Math.sin(t * .3) * .35, d = po ? 9 : 6.4, n = Math.floor(t / B); Stage.view([Math.sin(a) * d, 1.7, Z + Math.cos(a) * d], [0, po ? .8 : .95, Z - .4], po ? 48 : 40, t < .05); if (n !== q) { q = n; Snd.tone(n % 2 ? 150 : 95, .12, .35, 'sine', 0, 50); if (n % 2) { Snd.hit(1800, .06, .25); Stage.pts.material.size = .16; Stage.burst(rand(-2.6, 2.6), 2.5, Z, 8, [s.my.c1, '#ffd257', '#fff'], 2, .9, -3); } } }; Loop.fns.add(f); f(0, .01); const e = fxLayer('cer awx', `<div><small>5회 종료</small><b>응원 타임</b><span>마스코트 ${mscName(s.my)}, 응원단과 함께 춤을 춰요</span></div>`); await fxNap(e, 6); Loop.fns.delete(f); fxOut(e);
}
async function ptHeart(s, po) { // 전광판 카메라가 팬들을 비춘다
  const Z = -4, fan = (id, x, i) => { const p = Stage.put(id, { ...Stage.kit(s.my, true, { name: '', no: 0, skin: .08 + i * .12 }, {}), pants: i ? '#3b4a63' : '#5a4a3c', text: s.my.ab, no: undefined, eq: {} }, x, Z, -x * .25); return p; }, A = fan('v0', -1.15, 0), C = fan('v1', 1.15, 1), m = mascot('v2', s.my, 0, Z - .25); A.idle = C.idle = POSE.stand; m.idle = clapPose(0); Stage.boardMsg('하트 타임', '카메라를 봐 주세요', s.my.full); Snd.organ(); let t = 0, st = 0; const f = (_, dt) => { t += dt; const d = (po ? 7.4 : 4.9) - Math.min(t, 4) * .15; Stage.view([Math.sin(t * .15) * .4, 1.5, Z + d], [0, po ? .95 : 1.1, Z], po ? 46 : 40, t < .05); if (!st && t > 1.4) { st = 1; A.idle = C.idle = m.idle = heartP; Snd.cheer(1); } if (st && Math.random() < dt * 9) { Stage.pts.material.size = .2; Stage.burst(rand(-1.5, 1.5), 2.1, Z, 3, ['#ff6f91', '#ff9db5', '#fff'], 1, 1.4, .8); } }; Loop.fns.add(f); f(0, .01); const e = fxLayer('cer awx hrt', '<div><small>5회 종료</small><b>하트 타임</b><span>전광판에 나온 팬들이 하트를 그려요</span></div>'); await fxNap(e, 5); Loop.fns.delete(f); fxOut(e);
}
async function ptPost(k, R) { // 홈에서 이긴 날의 불꽃놀이
  if (k !== 'fire' || !R.win || Opt.fast) return;
  busy = true; ui().innerHTML = ''; ui().className = ''; const T = team(), po = innerHeight > innerWidth, Z = -6; Stage.clear(); Stage.setPark(T, null, 'night'); Stage.inset = Stage.insetX = 0; Stage.boardMsg('승리의 불꽃', T.full); const L = roster(S.team, S.year, LG(S).levels.length - 1, S.lg).bats; for (let i = 0; i < 5; i++) { const p = Stage.put('v' + i, Stage.kit(T, true, i === 2 ? meAsPlayer(S) : L[i], {}), (i - 2) * .85, Z, Math.PI); p.idle = t => base({ h: [0, .92, 0], hd: [-.42, Math.sin(t * .6 + i) * .12], ...(i === 2 ? { hr2: [-.34, 1.9, .1] } : {}) }); }
  let t = 0, nx = .3; const C = [T.c1, lum(T.c2) > .25 ? T.c2 : '#ff8a5c', '#ffd257', '#8fe0ff', '#ff8fb8', '#fff'], f = (_, dt) => { t += dt; if ((nx -= dt) < 0 && t < 7.6) { nx = t > 5.6 ? .2 : rand(.35, .75); const c = pick(C); Stage.pts.material.size = 2.4; Stage.burst(rand(-60, 60), rand(30, 66), -rand(105, 140), t > 5.6 ? 60 : 46, [c, c, '#fff'], rand(15, 24), 2, -7); Snd.boom(); } Stage.view([Math.sin(t * .05) * 1.2, 1.5, Z + (po ? 7.4 : 5.6)], [0, po ? 4.6 : 3.2, Z - 10], po ? 62 : 52, t < .05); }; Loop.fns.add(f); f(0, .01); Snd.crowd(.12); chantBye(); const e = fxLayer('cer awx', `<div><small>${T.full}</small><b>승리의 불꽃놀이</b><span>홈 팬들과 함께 승리를 즐겨요</span></div>`); await fxNap(e, 8.6); Loop.fns.delete(f); fxOut(e); Stage.clear(); busy = false; showcase(S, T, 'night', S.name);
}
