// 매직넘버 — 기록 도전: 눈앞에 온 기록을 중계 화면에 띄우고, 이루면 경기를 멈추고 축하한다
const RCMAX = { kbo: { st: 39, hr: 56, h: 202, k: 252, sv: 47 }, mlb: { st: 56, hr: 73, h: 262, k: 383, sv: 62 } }; // 리그 한 시즌 최다 기록과 최장 연속 안타
const RECS = { // [이름, 토큰, 큰 기록인가]
  st10: ['10경기 연속 안타', 2], st20: ['20경기 연속 안타', 5, 1], st30: ['30경기 연속 안타', 8, 1], stX: ['리그 최장 연속 안타 신기록', 20, 1], hs5: ['5경기 연속 홈런', 5, 1],
  c20: ['20홈런-20도루', 4, 1], c30: ['30홈런-30도루', 8, 1], c40: ['40홈런-40도루', 15, 1], hrX: ['한 시즌 최다 홈런 신기록', 20, 1], hX: ['한 시즌 최다 안타 신기록', 20, 1], kX: ['한 시즌 최다 탈삼진 신기록', 20, 1], svX: ['한 시즌 최다 세이브 신기록', 20, 1],
  h4: ['한 경기 4홈런', 10, 1], cyc: ['사이클링 히트', 5, 1], so15: ['한 경기 15탈삼진', 5, 1], sho: ['완봉승', 3], nh: ['노히트노런', 12, 1], pf: ['퍼펙트게임', 25, 1],
};
const recReg = s => !s.nat && !s.post && !s.asg && !S.hs && isTop(S), recOk = s => S && !S.guest && !s.mo && !s.derby && !s.drill;
const recHas = (S, k) => S.rec.got.some(g => g.k === k && g.y === S.year), stKey = (S, n) => n === RCMAX[S.lg].st + 1 ? 'stX' : [10, 20, 30].includes(n) ? 'st' + n : '';
function recSeason(S, b, p) { // 시즌 합계로 새로 이룬 기록
  const M = RCMAX[S.lg], m = Math.min(b.hr, b.sb), o = []; for (const n of [20, 30, 40]) if (m >= n) o.push('c' + n); if (b.hr > M.hr) o.push('hrX'); if (b.h > M.h) o.push('hX'); if (p.k > M.k) o.push('kX'); if (p.sv > M.sv) o.push('svX'); return o.filter(k => !recHas(S, k));
}
function recGive(S, k) { const [t, n, big] = RECS[k]; S.gp += n * 10; S.fans += n * 40; S.rec.got.push({ k, y: S.year }); if (S.rec.got.length > 120) S.rec.got.shift(); if (big) { S.awards.push({ y: S.year, a: t }); news(S, `${S.name}, ${t}`, '전광판에 이름이 뜨고 관중이 모두 일어섰어요.', true); } return k; }
const nohit = s => s.pit && !s.closer && !s.capInn && s.R.pit.outs >= 15 && !s.R.pit.h; // 노히트 중에는 지쳐도 내려오지 않는다
function recLive(s, end) { // 이 경기에서 방금 이룬 기록
  if (!recOk(s)) return []; const R = s.R, g = R.rg = R.rg || { ...s.rg0 }, o = [], b = R.bat, p = R.pit, put = k => { if (k && !g[k]) { g[k] = 1; o.push(k); } };
  if (recReg(s)) { if (b.h) put(stKey(S, S.rec.st + 1)); if (b.hr) put(S.rec.hs + 1 === 5 ? 'hs5' : ''); recSeason(S, addTo({ ...S.sb }, b), addTo({ ...S.sp }, p)).forEach(put); }
  if (b.hr > 3) put('h4'); if (R.cyc) put('cyc'); if (p.k > 14) put('so15'); if (end && s.pit && !s.closer && p.outs > 26 && R.win) p.h ? p.er || put('sho') : p.bb || R.eb ? put('nh') : put('pf'); return o;
}
async function recMoment(s, end) { for (const k of recLive(s, end)) { recGive(S, k); const [t, n, big] = RECS[k]; if (big && !s.quit) await recScene(s, t, n); else { note(t + '!', `토큰 +${n}`); Snd.up(); } } }
async function recScene(s, t, n, o = {}) { // 동료들이 달려 나와 축하한다
  if (Opt.fast || s.auto) { Snd.fanfare(); return HUD.call(t + '!', `토큰 +${n}`, 'good', 1.4); }  const hide = Object.values(Stage.people), pit = !s.myBat, z = pit ? -15.6 : -4, po = Stage.cam.aspect < .8; HUD.mode('play', s); Stage.setBall(null); Stage.inset = 0; hide.forEach(p => p.root.visible = false);
  const k = (p, o) => Stage.kit(s.my, s.home, p, o), me = Stage.put('v0', k(s.me, pit ? { pit: true, glove: true } : { helmet: true }), 0, z, 0), L = s.myR.bats.filter(p => p.pos !== s.me.pos).slice(0, 6).map((p, i) => { const sd = i % 2 ? 1 : -1, x = sd * (1 + (i >> 1) * .72), zz = z - .5 - (i >> 1) * .5, h = Stage.put('v' + (i + 1), k(p, { glove: pit }), sd * (11 + i), z - 6 + i); h.root.rotation.y = Math.atan2(x - h.root.position.x, zz - h.root.position.z); h.play(RUNCLIP, .42, { loop: true }); return { h, fx: h.root.position.x, fz: h.root.position.z, x, z: zz, i }; }); me.idle = CHEERPOSE;
  Stage.boardMsg(o.tick ? '끝내기!' : '신기록!'.slice(t.includes('신기록') ? 0 : 1), s.me.name, t); Snd.crowd(.2); Snd.cheer(1); Snd.fanfare(); Stage.fireworks([s.my.c1, s.my.c2, '#ffd257'], 9); const e = fxLayer('cer rcx', `<div><b>${t}</b><span>${o.sub || `${esc(s.me.name)}, 토큰 +${n}`}</span></div>`); let a = 0;
  const f = (_, dt) => { a += dt; if (o.tick) o.tick(a, z); const u = clamp(a / 1.5, 0, 1), D = po ? 6.6 : 5; for (const r of L) { r.h.root.position.set(lerp(r.fx, r.x, u), 0, lerp(r.fz, r.z, u)); if (u >= 1 && !r.on) { r.on = 1; r.h.anim = null; r.h.root.rotation.y = 0; r.h.idle = q => CHEERPOSE(q + r.i * .7); } } Stage.view([Math.sin(-.45 + a * .14) * D, 1.45, z + Math.cos(-.45 + a * .14) * D], [0, po ? .9 : 1.15, z], po ? 52 : 42, a < .05); }; Loop.fns.add(f); f(0, .01); await fxNap(e, o.end || 4.8);
  Loop.fns.delete(f); fxOut(e); for (let i = 0; i < 7; i++) Stage.drop('v' + i); hide.forEach(p => p.root.visible = true); Snd.crowd(Snd.base); s.fresh = false; HUD.mode(null);
}
function recChip(s) { // 지금 노리는 기록 한 줄
  if (!recOk(s)) return ''; const R = s.R, b = R.bat, p = R.pit, M = RCMAX[S.lg]; if (!s.myBat && s.pit && s.st && s.pitching) { if (p.outs > 11 && !p.h && !s.closer && !s.capInn) return `${p.bb || R.eb ? '노히트' : '퍼펙트'} 진행 중, ${ip(p.outs)}이닝째`; if (p.k > 11 && p.k < 15) return `15탈삼진까지 ${15 - p.k}개`; if (recReg(s) && M.k - S.sp.k - p.k < 13 && S.sp.k + p.k <= M.k) return `시즌 최다 탈삼진까지 ${M.k + 1 - S.sp.k - p.k}개`; if (recReg(s) && S.role === 'cl' && M.sv - S.sp.sv < 3 && S.sp.sv <= M.sv) return `시즌 최다 세이브까지 ${M.sv + 1 - S.sp.sv}개`; return ''; }
  if (!s.bat) return ''; const K = ['1B', '2B', '3B', 'HR'].filter(k => !R.kinds[k]); if (K.length === 1 && !R.cyc) return `사이클링 히트까지 ${{ '1B': '1루타', '2B': '2루타', '3B': '3루타', HR: '홈런' }[K[0]]} 하나`; if (b.hr === 3) return '한 경기 4홈런 도전'; if (!recReg(s)) return '';
  const hr = S.sb.hr + b.hr, sb = S.sb.sb + b.sb, h = S.sb.h + b.h, st = S.rec.st; if (hr <= M.hr && M.hr - hr < 4) return `시즌 최다 홈런 신기록까지 ${M.hr + 1 - hr}개`; if (h <= M.h && M.h - h < 6) return `시즌 최다 안타 신기록까지 ${M.h + 1 - h}개`; if (S.rec.hs > 2 && !b.hr) return `${S.rec.hs + 1}경기 연속 홈런 도전`; if (st > 7 && !b.h) return `${st + 1}경기 연속 안타 도전`;
  for (const n of [20, 30, 40]) { const x = Math.max(0, n - hr), y = Math.max(0, n - sb); if (x + y && x + y < 4) return `${n}-${n} 클럽까지 ${[x && `홈런 ${x}개`, y && `도루 ${y}개`].filter(Boolean).join(', ')}`; if (x + y) break; } return '';
}
const recChipH = s => { const t = recChip(s); return t ? `<p class="rcc">${t}</p>` : ''; };
function recWeek(S, R, L, o) { // 한 주가 지난 뒤: 연속 기록을 잇고 자동 경기에서 이룬 기록을 챙긴다
  o.recs = []; if (S.hs || !isTop(S)) return; const C = S.rec, rg = R && R.rg || {}, give = k => o.recs.push(recGive(S, k)); const dh = R && R.dh && !R.dh.skip ? R.dh : null; [R && R.bat.pa ? R.bat : null, dh && dh.bat.pa ? dh.bat : null, ...L].forEach((g, i) => {
    if (!g || !g.ab) return; const live = i === 0 ? rg : i === 1 ? dh.rg || {} : {}; if (g.h) { C.st++; C.bst = Math.max(C.bst, C.st); const k = stKey(S, C.st); if (k && !live[k]) give(k); } else C.st = 0; if (g.hr) { C.hs++; if (C.hs === 5 && !live.hs5) give('hs5'); } else C.hs = 0;
  }); recSeason(S, S.sb, S.sp).forEach(give);
}
async function recShow(L) { for (const k of L || []) { const [t, n, big] = RECS[k]; Snd.fanfare(); if (big) Stage.fireworks([team().c1, team().c2, '#ffd257'], 6); await msg(t + '!', `<p>자동으로 진행한 경기에서 이뤘어요.</p><div class="rew"><span>토큰 <b>+${n}</b></span></div>`); } }
function recH() { // 커리어 탭
  if (S.hs) return ''; const C = S.rec, M = RCMAX[S.lg], b = S.sb, p = S.sp, row = (n, v, x) => `<div><b>${n}</b><span>${v} / ${x}</span>${bar(v / x * 100)}</div>`, G = Object.entries(C.got.reduce((o, g) => (o[g.k] = [...(o[g.k] || []), g.y], o), {}));
  return `<h2>기록 도전</h2><div class="rcl">${isBat(S) ? row('연속 안타 (진행 중)', C.st, M.st) + row('시즌 홈런', b.hr, M.hr) + row('시즌 안타', b.h, M.h) : ''}${isPit(S) ? S.role === 'cl' ? row('시즌 세이브', p.sv, M.sv) : row('시즌 탈삼진', p.k, M.k) : ''}</div><p class="note">오른쪽 숫자는 리그 최다 기록이에요.${isBat(S) && C.bst ? ` 내 최장 연속 안타는 ${C.bst}경기예요.` : ''}</p>${G.length ? `<div class="aw">${G.map(([k, y]) => `<div><b>${RECS[k][0]}</b><small>${y.length > 2 ? `${y.length}번` : y.join(', ')}</small></div>`).join('')}</div>` : ''}`;
}
function cleanRec(S) { const C = S.rec && typeof S.rec === 'object' ? S.rec : {}, n = v => Number.isFinite(v) ? clamp(Math.floor(v), 0, 999) : 0; S.rec = { st: n(C.st), bst: n(C.bst), hs: n(C.hs), got: (Array.isArray(C.got) ? C.got : []).filter(g => g && typeof g.k === 'string' && Object.hasOwn(RECS, g.k) && Number.isFinite(g.y)).slice(-120).map(g => ({ k: g.k, y: g.y })) }; }
