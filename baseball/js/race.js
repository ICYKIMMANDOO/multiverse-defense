// 매직넘버 — 우승 레이스와 매직넘버, 가을야구 대진표, 우승 장면과 반지, FA와 트레이드
/* ── 매직넘버: 남은 상대 결과와 상관없이 순위를 확정하는 데 필요한 우리 팀의 승수 ── */
const RCK = { win: ['정규시즌 우승', '지구 우승'], post: ['가을야구 진출', '포스트시즌 진출'] };
const rcN = (S, k) => RCK[k][S.lg === 'kbo' ? 0 : 1], conf = t => (t.div || '').slice(0, 2);
function rcGroup(S, k) { const me = teamById(S.team); return S.lg === 'kbo' ? [TEAMS.kbo, k === 'win' ? 1 : 5] : [TEAMS.mlb.filter(t => k === 'win' ? t.div === me.div : conf(t) === conf(me)), k === 'win' ? 1 : 6]; }
function magicN(S, k) { // 아직 자력으로 확정할 수 없으면 null
  const [G, n] = rcGroup(S, k), all = LG(S).weeks * 6, st = S.stand[S.team]; if (!st) return null; const [w, l, d] = st, rem = all - w - l - d;
  if (rem <= 0) return rows(S).filter(r => G.some(t => t.id === r.id)).findIndex(r => r.id === S.team) < n ? 0 : null;
  const top = G.filter(t => t.id !== S.team).map(t => { const [a, b, c] = S.stand[t.id], q = Math.max(0, all - a - b - c); return a + q ? (a + q) / (a + q + b) : 0; }).sort((a, b) => b - a)[n - 1]; if (top === undefined) return 0;
  for (let m = 0; m <= rem; m++) if ((w + m) / (w + l + rem) > top) return m; return null;
}
const raceOf = S => S.race && S.race.y === S.year ? S.race : S.race = { y: S.year, win: 0, post: 0 };
const mgWk = S => Math.ceil(LG(S).weeks * .6); // 매직넘버는 시즌 막판에만 보여 준다
const raceSnap = S => ({ win: magicN(S, 'win'), post: magicN(S, 'post') });
function raceWeek(S, vs, wr) { // vs: 주 시작과 여섯 경기 뒤의 값
  const r = raceOf(S), out = {}; for (const k of ['win', 'post']) {
    if (r[k]) continue; const v = vs.map(x => x[k]); if (v.every(x => x === null)) continue; const done = v.includes(0); if (done) {
      r[k] = 1; S.gp += k === 'win' ? 30 : 10; S.coin += k === 'win' ? 100 : 30; news(S, `${teamById(S.team).full}, ${rcN(S, k)} 확정!`, k === 'win' ? '매직넘버가 0이 됐어요. 선수들이 그라운드로 쏟아져 나왔어요.' : '가을에도 야구를 해요.', true); if (k === 'win') { S.fans += 500; S.awards.push({ y: S.year, a: S.lg === 'kbo' ? '정규시즌 1위' : '지구 1위' }); }
    } out[k] = { k, v, wr: wr.slice(), done };
  } if (out.win && out.win.done && out.post && !out.post.done) out.post = null; const o = out.win || out.post || null; return o && (o.done || S.wk >= mgWk(S)) ? o : null;
}
function raceJoin(a, b) { if (!a) return b; if (!b) return a; return a.k === b.k ? { ...b, v: a.v.concat(b.v.slice(1)), wr: a.wr.concat(b.wr) } : b; } // 여러 주를 이어 붙인다
function magicNow(S) { if (!S || S.hs || !isTop(S) || !'train game'.includes(S.phase) || S.wk < mgWk(S)) return null; const r = raceOf(S); for (const k of ['win', 'post']) if (!r[k]) { const n = magicN(S, k); if (n) return { k, n, t: rcN(S, k) }; if (k === 'win' && n === 0) return null; } return null; }
function gapT(S) { // 1위와의 승차
  const [G] = rcGroup(S, 'win'), R = rows(S).filter(r => G.some(t => t.id === r.id)), i = R.findIndex(r => r.id === S.team), g = (a, b) => ((a.w - b.w + b.l - a.l) / 2).toFixed(1); return i ? `1위 ${R[0].t.ab}에 ${g(R[0], R[i])}경기 뒤진 ${i + 1}위` : `2위 ${R[1].t.ab}에 ${g(R[0], R[1])}경기 앞선 1위`;
}
function raceCard() {
  if (S.hs || !isTop(S) || !'train game'.includes(S.phase) || S.wk < mgWk(S)) return ''; const r = raceOf(S), m = magicNow(S);
  const t = r.win ? rcN(S, 'win') + ' 확정' : m ? `${m.t}까지` : r.post ? rcN(S, 'post') + ' 확정' : '우승 레이스'; return `<button class="mgc${m ? ' lit' : ''}" data-go="league"><span><b>${t}</b><small>${gapT(S)}</small></span>${m ? `<em><small>매직넘버</small>${m.n}</em>` : r.win || r.post ? '<em class="ok">확정</em>' : ''}</button>`;
}
async function magicShow(S, g) { // 전광판의 숫자가 경기마다 줄어든다
  if (!g) return; const v = g.v, ch = v.some((x, i) => i && x !== v[i - 1]); if (!ch && !g.done) return; const first = v[0] === null, e = fxLayer('mgx', `<div class="mgb"><small>${rcN(S, g.k)}까지</small><b>매직넘버</b><div class="mgn"><i>${first ? '--' : v[0]}</i></div><p></p></div>`), N = e.querySelector('.mgn'), P = e.querySelector('p'), sp = Opt.fast ? .5 : 1; Snd.whiff(); await fxNap(e, .7 * sp);
  let cur = v[0]; for (let i = 1; i < v.length && cur !== 0; i++) { const x = v[i], w = g.wr[i - 1]; if (x === cur) continue; if (x === null) continue; const lit = cur === null; cur = x; N.innerHTML = `<i class="fl">${x}</i>`; P.textContent = lit ? '매직넘버가 켜졌어요!' : w === 1 ? '이겼어요! 매직넘버가 줄었어요' : '경쟁 팀이 졌어요. 매직넘버가 줄었어요'; if (!e.skip) { lit ? Snd.up() : Snd.boom(); Snd.cheer(x < 4 ? .9 : .5); } await fxNap(e, (lit ? 1.3 : .85) * sp); }
  if (g.done) { e.skip = false; N.innerHTML = '<i class="fl">0</i>'; e.classList.add('zero'); P.textContent = `${rcN(S, g.k)} 확정!`; Snd.fanfare(); Snd.cheer(1); } else e.skip = false; await fxNap(e, 1.6 * sp); fxOut(e); if (!g.done) return;
  if (g.k === 'win') { await champScene(`${rcN(S, 'win')} 확정`, `${S.year} ${teamById(S.team).full}`); await msg(`${rcN(S, 'win')}!`, `<p>매직넘버가 0이 됐어요. ${teamById(S.team).full}의 ${S.year}년이 가장 높은 곳에서 끝나요.</p><div class="rew"><span>토큰 <b>+3</b></span><span>코인 <b>+100</b></span><span>팬 <b>+500</b></span></div>`); }
  else { showcase(S, teamById(S.team), 'night', '가을야구!'); Stage.fireworks([team().c1, team().c2], 5); await msg(`${rcN(S, 'post')} 확정!`, `<p>${gapT(S)}예요. 남은 경기에서 순위를 더 올려 봐요.</p><div class="rew"><span>토큰 <b>+1</b></span><span>코인 <b>+30</b></span></div>`); }
}
/* ── 가을야구 대진표 ── br: {r 라운드, n 이름, a, b, need, x(a가 안고 시작하는 승), ka, kb(시드로 정해진 자리), s 결과} */
const serSim = (S, a, b, need, x = 0) => { const p = winP(strOf(S, a), strOf(S, b)); let i = x, j = 0; while (i < need && j < need) chance(p) ? i++ : j++; return [i, j]; };
function brBuild(S) {
  const R = rows(S), me = S.team, br = [], add = (r, n, a, b, need, x = 0, ka = 0, kb = 0) => { const q = { r, n, a, b, need, x, ka, kb, s: a === me || b === me ? null : serSim(S, a, b, need, x) }; br.push(q); return q.s ? q.s[0] >= need ? a : b : me; };
  if (S.lg === 'kbo') { const o = R.map(r => r.id); let w = add(0, '와일드카드 결정전', o[3], o[4], 2, 1, 1, 1); w = add(1, '준플레이오프', o[2], w, 3, 0, 1); w = add(2, '플레이오프', o[1], w, 3, 0, 1); add(3, LG(S).final, o[0], w, 4, 0, 1); }
  else { const my = conf(teamById(me)), F = [1, 0].map(k => { const L = R.filter(r => (conf(r.t) === my) === !!k).map(r => r.id), a = add(0, '와일드카드 시리즈', L[3], L[4], 2, 0, 1, 1), b = add(0, '와일드카드 시리즈', L[2], L[5], 2, 0, 1, 1), c = add(1, '디비전 시리즈', L[0], a, 3, 0, 1), d = add(1, '디비전 시리즈', L[1], b, 3, 0, 1); return add(2, '챔피언십 시리즈', c, d, 4); }); add(3, LG(S).final, F[0], F[1], 4); br.sort((a, b) => a.r - b.r); }
  const mine = br.filter(q => q.a === me || q.b === me); return { br, plan: mine.length ? mine.map(q => ({ n: q.n, opp: q.a === me ? q.b : q.a, need: q.need, adv: q.x && q.b === me ? 1 : 0, ...(q.x && q.a === me ? { wc: 1 } : {}) })) : null };
}
const brWin = q => q.s && (q.s[0] >= q.need ? q.a : q.b), brMine = P => P.br.filter(q => q.a === S.team || q.b === S.team);
function brOut(S, P) { // 우리가 떨어진 뒤의 나머지 시리즈. 우승 팀을 돌려준다
  const L = brMine(P), i = P.i; let w = P.plan[i].opp; for (const q of L.slice(i + 1)) { if (q.a === S.team) q.a = w; else q.b = w; q.s = serSim(S, q.a, q.b, q.need, q.x); w = brWin(q); } return brWin(P.br[P.br.length - 1]);
}
function brH(P, all) {
  if (!P || !P.br) return ''; const L = brMine(P), cur = all ? 9 : L[P.i] ? L[P.i].r : 9; let h = ''; for (let r = 0; r < 4; r++) { const G = P.br.filter(q => q.r === r); if (!G.length) continue; h += `<h3>${G[0].n}</h3><div class="kos br${G.length > 1 ? ' two' : ''}">${G.map(q => { const my = q === L[P.i] && !all, mine = q.a === S.team || q.b === S.team, s = my ? q.a === S.team ? [P.w, P.l] : [P.l, P.w] : r < cur || mine && L.indexOf(q) < P.i ? q.s : null, W = !my && s && brWin(q); return `<div class="gr1${mine && (r <= cur || q[q.a === S.team ? 'ka' : 'kb']) ? ' me' : ''}">${['a', 'b'].map((k, i) => { const on = r <= cur || q['k' + k], t = teamById(q[k]); return `<span class="${W === q[k] ? 'w' : ''}"><i style="background:${on ? t.c1 : '#48655a'}"></i><b>${on ? t.full : '앞 시리즈 승자'}</b><em>${s ? s[i] : r === cur && !my ? '-' : ''}</em></span>`; }).join('')}</div>`; }).join('')}</div>`; } return h;
}
const brSheet = (P, t, sub, all, btn = '확인') => HUD.sheet(`<p class="when">${S.year} 포스트시즌</p><h2>${t}</h2>${sub ? `<p>${sub}</p>` : ''}${brH(P, all)}<div class="row"><button data-r="0" class="pri">${btn}</button></div>`, true);
async function seasonEnd() {
  const a = seasonAwards(S), gl = goalEnd(S); S.flags.aw = a; const rk = rows(S).findIndex(r => r.id === S.team) + 1, B = isTop(S) ? brBuild(S) : null, plan = B && B.plan; if (a.length) { Snd.fanfare(); Stage.fireworks([team().c1, team().c2, '#ffd257'], 5); a.forEach(x => news(S, `${S.name}, ${x} 수상`, `${S.year} 시즌을 빛낸 이름이에요.`, true)); }
  await HUD.sheet(`<p class="when">${S.year} 정규시즌 결산</p><h2>${isTop(S) ? `${team().full} ${S.lg === 'kbo' ? rk + '위' : `전체 ${rk}위`}` : LG(S).levels[S.lv] + ' 시즌 종료'}</h2>${seasonLine()}${a.length ? `<div class="aw">${a.map(x => `<div><b>${x}</b></div>`).join('')}</div>` : '<p>수상은 다음 기회로. 꾸준함이 쌓이고 있어요.</p>'}${gl}<p>${plan ? `${plan[0].n} 진출!` : isTop(S) ? '아쉽게 가을야구에는 나가지 못했어요.' : ''}</p><div class="row"><button data-r="0" class="pri">${plan ? '가을야구로' : '계속'}</button></div>`);
  save(); await awardShow(a); if (!plan) await reelEnd();
  if (plan) { S.post = { plan, br: B.br, i: 0, w: plan[0].wc ? 1 : 0, l: plan[0].adv, g: 0 }; S.phase = 'post'; save(); await brSheet(S.post, '가을야구 대진표', `첫 상대는 ${teamById(plan[0].opp).full}예요. ${plan[0].wc ? '1승을 안고 시작해요.' : plan[0].adv ? '상대가 1승을 안고 시작해요.' : `${plan[0].need}번 먼저 이기면 올라가요.`}`, false, '가자!'); }
  else { if (B) champNews(S, brWin(B.br[B.br.length - 1])); closeSeason(S, false); S.phase = 'offer'; save(); } hub();
}
const champNews = (S, id) => news(S, `${teamById(id).full}, ${S.year} ${LG(S).final} 우승`, id === S.rival.team ? `라이벌 ${S.rival.name} 선수가 우승 반지를 꼈어요. 다음은 우리 차례예요.` : '내년에는 저 자리에 서고 싶어요.');
const canPost = () => S.role !== 'sp' || S.post.g % 4 === 0;
let ppOn = false;
async function playPost(real) { if (ppOn || S.phase !== 'post') return; ppOn = true; try { await postGame(real); } finally { ppOn = false; } } // 연타해도 한 경기씩
async function postGame(real) {
  const P = S.post, r = P.plan[P.i], fin = P.i === P.plan.length - 1, L = r.wc ? 2 : r.need, home = (P.w + P.l) % 2 === 0, no = P.w + P.l + 1 - (r.wc ? 1 : 0) - r.adv, cl = P.w === r.need - 1, el = P.l === L - 1; let win, R = null;
  if (real) { R = await play(matchCfg(r.opp, home, { post: 1, fin, ser: [P.w, P.l, r.need, cl ? fin ? '이기면 우승!' : '이기면 다음 시리즈로!' : el ? '지면 가을이 끝나요' : ''], title: `${r.n} ${no}차전`, tod: 'night', sp: P.g % 4, osp: P.g % 4 })); if (!R) return hub(true); win = R.win; } else { R = canPost() ? autoGame() : null; win = R ? R.win : chance(winP(strOf(S, S.team), strOf(S, r.opp))); }
  calPost(S, r.opp, home, win, R); P.g++; win ? P.w++ : P.l++; const du = R ? duelEnd(S, R) : ''; let rw = null; if (R) rw = applyGame(S, R, true); const done = P.w >= r.need, out = P.l >= L; save(); if (done && fin) await champScene(`${LG(S).final} 우승!`, `${S.year} ${team().full}`, true); showcase(S, team(), 'night', win ? '승리!' : S.name); if (win) Snd.fanfare();
  await HUD.sheet(`<p class="when">${r.n} ${no}차전</p><h2 class="res ${win ? 'w' : 'l'}">${win ? '승리' : '패배'}</h2><div class="ser"><b>${P.w}</b><i></i><b>${P.l}</b></div>${du}${R ? lineOf(R) : ''}${rw ? `<div class="rew"><span>토큰 <b>+${rw.gp / 10}</b></span><span>코인 <b>+${rw.coin}</b></span><span>팬 <b>+${rw.fans}</b></span></div>` : ''}<div class="row"><button data-r="0" class="pri">확인</button></div>`); if (!(done && fin)) await calShow(S, 0, 0, { post: 1 });
  const q = P.br && brMine(P)[P.i]; if (q && (done || out)) q.s = q.a === S.team ? [P.w, P.l] : [P.l, P.w];
  if (done && fin) { closeSeason(S, true); ringAdd(S); S.phase = 'offer'; S.post = null; news(S, `${team().full}, ${LG(S).final} 우승!`, `${S.name}이(가) 우승 트로피를 들어 올렸어요.`, true); save(); await ringShow(); await msg('우승!', `<p>${LG(S).final}의 주인공은 ${team().full}. 샴페인이 쏟아지고 동료들이 달려옵니다.</p><p>우승 반지와 토큰 6개, 특성 포인트 1점을 받았어요. 반지는 커리어 탭에 있어요.</p>`, '이 순간을 기억하자'); await paradeGo(); await reelEnd(); return hub(true); }
  if (done) { P.i++; const n = P.plan[P.i]; Object.assign(P, { w: 0, l: 0, g: 0 }); save(); Stage.fireworks([team().c1, team().c2], 5); P.br ? await brSheet(P, `${n.n} 진출!`, `다음 상대는 ${teamById(n.opp).full}예요.`) : await msg(`${n.n} 진출!`, `<p>다음 상대는 ${teamById(n.opp).full}예요.</p>`); }
  else if (out) { const c = P.br && brOut(S, P); if (c) champNews(S, c); closeSeason(S, false); S.phase = 'offer'; S.post = null; save(); const t = `${c ? `${LG(S).final} 우승은 ${teamById(c).full}예요. ` : ''}이 아쉬움이 내년의 힘이 될 거예요.`; c ? await brSheet(P, '가을이 끝났어요', t, true) : await msg('가을이 끝났어요', `<p>${t}</p>`); await reelEnd(); } hub(true);
}
/* ── 우승 장면: 더그아웃과 수비 위치에서 마운드로 뛰어든다 ── */
async function champScene(title, sub, cup) {
  if (Opt.fast) return; const T = team(), Rs = roster(T.id, S.year, LG(S).levels.length - 1, S.lg), me = meAsPlayer(S), pit = isPit(S) && S.role !== 'two' || S.role === 'two' && me.vel > 0 && chance(.5); ui().innerHTML = ''; ui().className = ''; theme(T); Stage.clear(); Stage.setPark(T, null, 'night'); busy = true; Stage.inset = Stage.insetX = 0; Song.stop(.3);
  const kit = (p, o) => Stage.kit(T, true, p, { glove: true, ...o }), ace = Stage.put('c0', kit(pit ? me : Rs.pits[5], { pit: true }), 0, -18.3, 0), run = [], po = innerHeight > innerWidth, N = 13; ace.idle = CHEERPOSE;
  for (let i = 1; i < N; i++) { const d = DEF[i], mine = !pit && i === 1, p = mine ? me : Rs.bats[(i + 2) % 9], a = i / (N - 1) * 6.283 + .3, fx = d ? d[1] * (i > 5 ? .5 : .8) : (i % 2 ? -1 : 1) * (20 + i % 3), fz = d ? lerp(-18.3, d[2], i > 5 ? .42 : .75) : -7 - i % 4 * 1.6, x = Math.sin(a) * (1.25 + i % 3 * .35), z = -18.3 + Math.cos(a) * (1.25 + i % 3 * .35), h = Stage.put('c' + i, kit(p, i === 1 && !mine ? { helmet: true } : {}), fx, fz); h.root.rotation.y = Math.atan2(x - fx, z - fz); h.play(RUNCLIP, .42 + i % 3 * .03, { loop: true }); run.push({ h, fx, fz, x, z, T: Math.hypot(x - fx, z - fz) / 7.4 + i % 4 * .12, k: i }); }
  Stage.boardMsg(cup ? '우승!' : title, T.full, sub); Snd.crowd(.2); Snd.cheer(1); Snd.fanfare(); Stage.fireworks([T.c1, T.c2, '#ffd257'], cup ? 16 : 10); const e = fxLayer('cer', `<div><b>${title}</b><span>${sub}</span></div>`); let t = 0, cf = 0, c2 = 0;
  const f = (_, dt) => { t += dt; ace.root.position.y = .25 + Math.max(0, Math.sin(t * 6)) * .12; for (const r of run) { const u = clamp(t / r.T, 0, 1); r.h.root.position.set(lerp(r.fx, r.x, u), u < 1 ? 0 : .22 + Math.max(0, Math.sin(t * 6 + r.k * 1.3)) * .2, lerp(r.fz, r.z, u)); if (u >= 1 && !r.on) { r.on = 1; r.h.anim = null; r.h.root.rotation.y = Math.atan2(-r.x, -18.3 - r.z); r.h.idle = q => CHEERPOSE(q + r.k * .7); } }
    if ((cf -= dt) < 0) { cf = .3; Stage.pts.material.size = .22; Stage.burst(rand(-3, 3), rand(4.5, 6), -18 + rand(-3, 3), 16, [T.c1, T.c2, '#fff', '#ffd257'], 2.4, 2.4, -2.2); } if (!c2) { const D = po ? 13 : 10, a = -.7 + t * .13, k = Math.min(1, t / 3.4); Stage.view([Math.sin(a) * lerp(D * 1.5, D, k), lerp(5.2, 2.9, k), -18.3 + Math.cos(a) * lerp(D * 1.5, D, k)], [0, 1.4, -18.3], po ? 48 : 38, t < .05); Stage.k = 8; } else { const a = -.4 + (t - c2) * .15, D = po ? 5.2 : 4.1; Stage.view([Math.sin(a) * D, 1.45, -14.6 + Math.cos(a) * D], [0, po ? 1.25 : 1.35, -14.6], po ? 50 : 42, t - c2 < .05); if (Stage.prop) Stage.prop.rotation.y = t; } }; Loop.fns.add(f); f(0, .01); await fxNap(e, cup ? 5 : 4.6);
  if (cup) { e.skip = false; c2 = t; Stage.people[pit ? 'c0' : 'c1'].root.visible = false; const m = Stage.put('me1', Stage.kit(T, true, me, { pit }), 0, -14.6, 0); m.idle = q => base({ h: [0, .92 + Math.sin(q * 5) * .015, 0], hl: [.25, 1.93, .16], hr2: [-.25, 1.93, .16], hd: [-.4, 0], t: [-.05, 0, 0] }); const cp = Stage.prop = cupMesh('#ffc83d'); cp.children[cp.children.length - 1].visible = false; cp.scale.setScalar(.95); cp.position.set(0, 1.93, -14.44); Stage.scene.add(cp); Object.values(run).forEach(r => { if (r.k < 7) { r.x = (r.k - 3.5) * .95; r.z = -16.6 - r.k % 2 * .6; r.h.root.rotation.y = 0; r.on = 1; r.h.anim = null; r.h.idle = q => CHEERPOSE(q + r.k * .7); r.T = .01; } }); e.querySelector('b').textContent = S.name; e.querySelector('span').textContent = `${sub} 우승 트로피를 들어 올리다`; Snd.cheer(1); Snd.fanfare(); await fxNap(e, 4.6); }
  Loop.fns.delete(f); fxOut(e); Snd.crowd(.025); busy = false; showcase(S, T, 'night', title);
}
/* ── 우승 반지 ── */
const ringAdd = S => { S.rings.push({ y: S.year, t: S.team }); };
function ringSvg(r) { const T = teamById(r.t), k = ink(T.c1); return `<svg class="ringv" viewBox="0 0 100 100" role="img" aria-label="${r.y}년 ${T.full} 우승 반지"><path d="M50 97a33 30 0 0 1-33-30c0-13 8-22 14-28h38c6 6 14 15 14 28a33 30 0 0 1-33 30zm0-9a23 21 0 0 0 23-21c0-8-4-13-8-17H35c-4 4-8 9-8 17a23 21 0 0 0 23 21z" fill="#d79a22" fill-rule="evenodd"/><path d="M31 39h38l7 13H24z" fill="#f6cf62"/><rect x="16" y="6" width="68" height="42" rx="13" fill="#f6cf62"/><rect x="16" y="6" width="68" height="42" rx="13" fill="none" stroke="#b9801a" stroke-width="2"/><rect x="25" y="14" width="50" height="26" rx="8" fill="${T.c1}"/>${[...Array(9)].map((_, i) => `<circle cx="${22 + i * 7}" cy="10" r="2.1" fill="#fff"/><circle cx="${22 + i * 7}" cy="44" r="2.1" fill="#fff"/>`).join('')}<circle cx="20.500" cy="20" r="2.100" fill="#fff"/><circle cx="20.500" cy="34" r="2.100" fill="#fff"/><circle cx="79.500" cy="20" r="2.100" fill="#fff"/><circle cx="79.500" cy="34" r="2.100" fill="#fff"/><text x="50" y="33" text-anchor="middle" textLength="${Math.min(42, T.ab.length * 14)}" lengthAdjust="spacingAndGlyphs" fill="${k}" font-size="17" font-weight="900">${T.ab}</text></svg>`; }
async function ringShow() { if (Opt.fast) return; const r = S.rings[S.rings.length - 1], e = fxLayer('rgx', `<div><small>${r.y} ${LG(S).final}</small>${ringSvg(r)}<b>${S.rings.length > 1 ? `${S.rings.length}번째 우승 반지` : '첫 우승 반지'}</b></div>`); Snd.up(); Snd.cheer(.8); await fxNap(e, 3.4); fxOut(e); }
const ringH = () => S.rings.length ? `<h2>우승 반지</h2><div class="rings">${S.rings.map(r => `<div>${ringSvg(r)}<small>${r.y}</small></div>`).join('')}</div>` : '';
/* ── FA와 트레이드: 구단을 비교한다 ── */
function clubInfo(S, id, lg, yr) { // 내년(또는 지금) 전력 순위와 내 자리 경쟁
  const lv = LEAGUES[lg].levels.length - 1, all = TEAMS[lg].map(t => [t.id, roster(t.id, yr, lv, lg).str]).sort((a, b) => b[1] - a[1]), rk = all.findIndex(a => a[0] === id) + 1, R = roster(id, yr, lv, lg), c = isBat(S) ? R.bats.find(b => b.pos === S.pos) || R.bats[4] : R.pits[S.role === 'cl' ? 5 : 2], cv = isBat(S) ? (c.con + c.pow + c.eye) / 3 : (c.vel + c.ctl + c.brk) / 3;
  const win = Math.round(98 - (rk - 1) / (all.length - 1) * 86), play = Math.round(clamp(52 + (ovr(S) - cv) * 2.6, 8, 98)); return { rk, n: all.length, win, play, tr: Math.round(30 + play * .35) };
}
const lv3 = (v, l) => l[v >= 70 ? 0 : v >= 40 ? 1 : 2];
function faOffers(S) { // 조건이 뚜렷하게 다른 구단 넷
  const base = marketPay(S) * 1.5, C = TEAMS[S.lg].filter(t => t.id !== S.team).map(t => ({ team: t.id, lg: S.lg, ...clubInfo(S, t.id, S.lg, S.year + 1) })), out = [], take = (q, p, yrs, t) => { if (!q) return; C.splice(C.indexOf(q), 1); out.push({ ...q, pay: Math.round(base * p), yrs, t }); };
  take(C.slice().sort((a, b) => b.win - a.win)[rand(2) | 0], rand(.95, 1.12), 4, '우승 전력의 부름'); take(C.slice().sort((a, b) => b.play - a.play)[rand(3) | 0], rand(1, 1.2), 3, '주전 자리 약속'); take(pick(C.filter(c => c.win < 60)) || pick(C), rand(1.25, 1.5), 4, '가장 큰 계약'); take(pick(C), rand(1.02, 1.3), 1 + (rand(4) | 0), '단기 승부부터 장기 계약까지'); if (out[3]) out[3].t = out[3].yrs < 3 ? '짧게 뛰고 다시 FA' : '오래 함께할 구단'; if (agIs(S, 'nt')) take(pick(C), rand(1.15, 1.4) * (1 + agLv(S) * .05), 2 + (rand(3) | 0), '에이전트가 직접 데려온 제안'); return out;
}
const ofInfo = (S, o, yr = S.year + 1) => o.rk ? o : Object.assign(o, clubInfo(S, o.team, o.lg, yr));
function ofBars(S, o, mx) { return `<div class="ofb"><span>연봉</span>${bar(o.pay / mx * 100, 'y')}<em>${money(o.pay, o.lg)}</em><span>우승 가능성</span>${bar(o.win)}<em>전력 ${o.rk}위</em><span>출전 기회</span>${bar(o.play)}<em>${lv3(o.play, ['주전 보장', '경쟁', '밀릴 수 있음'])}</em></div>`; }
const ofMax = L => { const m = {}; L.forEach(o => m[o.lg] = Math.max(m[o.lg] || 1, o.pay)); return m; };
async function offerPick(L, old) { // 고른 제안의 번호. 99는 은퇴
  L.forEach(o => ofInfo(S, o)); for (; ;) {
    const mx = ofMax(L), r = await HUD.sheet(`<p class="when">${S.year + 1} 시즌 계약</p><h2>${L.length > 1 ? '어디서 뛸까요?' : '다음 시즌 계약'}</h2>${L.length > 1 ? '<p>연봉, 우승 가능성, 출전 기회를 비교해 보세요. 누르면 자세히 볼 수 있어요.</p>' : ''}<div class="col of ofs">${L.map((o, i) => { const t = teamById(o.team); return `<button data-r="${i}" style="--c:${t.c1};--k:${ink(t.c1)}" class="${o.hot ? 'hot' : ''}" ${o.no ? 'disabled' : ''}><small>${o.no ? '협상이 깨졌어요' : o.t}</small><b>${t.full}</b><span>연봉 ${money(o.pay, o.lg)}, ${o.yrs}년</span>${ofBars(S, o, mx[o.lg])}</button>`; }).join('')}</div>${old ? '<div class="row"><button data-r="99">은퇴 선언</button></div>' : ''}`, true); if (r === 99 || L.length < 2) return r;
    const o = L[r], t = teamById(o.team), ask = !o.ask && !o.keep, a = await HUD.sheet(`<p class="when">${o.t}</p><h2>${t.full}</h2><p>연봉 ${money(o.pay, o.lg)}, ${o.yrs}년 계약이에요.</p><ul class="tut"><li>${S.year + 1}년 전력은 ${LEAGUES[o.lg].name} ${o.n}개 구단 중 ${o.rk}위예요. ${lv3(o.win, ['당장 우승을 노릴 수 있어요.', '가을야구를 다투는 팀이에요.', '팀을 새로 만드는 중이에요.'])}</li><li>${o.team === S.team ? `지금 감독과 쌓은 신뢰(${Math.round(S.trust)})를 이어 가요.` : `감독 신뢰 ${o.tr}에서 시작해요. 신뢰가 높을수록 앞 타순에서 뛰고, 낮으면 내려갈 수 있어요.`}</li>${o.said ? `<li>${o.said}</li>` : ''}</ul><div class="col"><button data-r="0" class="pri">계약하기</button>${ask ? '<button data-r="1">협상 테이블에 앉기</button>' : ''}<button data-r="2">다른 제안 보기</button></div>${ask ? '<p class="note">연봉과 기간을 직접 제안해요. 한 구단과 한 번만 협상할 수 있고, 무리하면 구단이 떠날 수도 있어요.</p>' : ''}`);
    if (a === 0) return r; if (a === 1) { o.ask = 1; await nego(S, o); }
  }
}
const tradeWk = S => Math.floor(LG(S).weeks * .6);
const canTrade = S => !S.hs && isTop(S) && S.topWk > 3 && S.trd !== S.year && S.wk <= tradeWk(S) && 'train game'.includes(S.phase);
function tradeClubs(S) { const C = TEAMS[S.lg].filter(t => t.id !== S.team && t.id !== S.rival.team).map(t => ({ team: t.id, lg: S.lg, ...clubInfo(S, t.id, S.lg, S.year) })), W = C.slice().sort((a, b) => b.win - a.win)[rand(3) | 0], P = C.filter(c => c !== W).sort((a, b) => b.play - a.play)[rand(4) | 0]; return [{ ...W, t: '우승을 위한 마지막 조각' }, { ...P, t: '기회를 줄 새 팀' }]; }
async function tradeSheet(asked) { // 시즌 중 트레이드. 연봉과 계약 기간은 그대로
  S.trd = S.year; if (asked) S.trust = clamp(S.trust - 8, 0, 100); const L = tradeClubs(S), me = clubInfo(S, S.team, S.lg, S.year); save(); Snd.boom();
  const card = o => { const t = teamById(o.team), rk = rows(S).findIndex(r => r.id === o.team) + 1; return `<small>${o.t} · 지금 ${S.lg === 'kbo' ? '' : '전체 '}${rk}위</small><b>${t.full}</b><div class="ofb"><span>우승 가능성</span>${bar(o.win)}<em>전력 ${o.rk}위</em><span>출전 기회</span>${bar(o.play)}<em>${lv3(o.play, ['주전 보장', '경쟁', '밀릴 수 있음'])}</em></div>`; }, st = id => { const t = teamById(id); return `style="--c:${t.c1};--k:${ink(t.c1)}"`; };
  const r = await HUD.sheet(`<p class="when">트레이드 마감 ${Math.max(1, tradeWk(S) + 1 - S.wk)}주 전</p><h2>${asked ? '트레이드 요청' : '트레이드 제안이 왔어요'}</h2><p>${asked ? '두 구단이 관심을 보였어요.' : '구단이 먼저 뜻을 물었어요. 원하지 않으면 남아도 돼요.'} 연봉과 계약 기간은 그대로 이어져요.</p><div class="col of ofs">${L.map((o, i) => `<button data-r="${i}" ${st(o.team)}>${card(o)}</button>`).join('')}<button data-r="9" ${st(S.team)}>${card({ ...me, team: S.team, t: '우리 팀에 남기' })}</button></div>`, true);
  if (r === 9) { if (!asked) { S.trust = clamp(S.trust + 5, 0, 100); S.fans += 60; } save(); return msg('팀에 남았어요', asked ? '<p>감독은 조금 섭섭해하지만, 성적으로 풀면 돼요.</p>' : '<p>팬들이 고마워해요. 감독 신뢰가 5 올랐어요.</p>'); }
  doTrade(S, L[r]); save(); Snd.fanfare(); showcase(S, team(), 'day', S.name); await msg(`${team().full} 이적`, `<p>새 유니폼을 받았어요. 감독 신뢰 ${Math.round(S.trust)}에서 시작해요. 이번 주부터 새 팀의 일정을 따라가요.</p>`);
}
function doTrade(S, o) { const from = S.team, c = calOf(S); (c.tm = c.tm || []).push([S.wk, from]); S.team = o.team; S.trust = o.tr; S.race = null; S.fans += 120; news(S, `${S.name}, ${teamById(o.team).full}로 트레이드`, `${teamById(from).full} 팬들이 아쉬워해요. 새 팀은 큰 기대를 걸고 있어요.`, true); }
const tradeBtn = () => canTrade(S) ? `<button id="xtr" class="ntc"><span><b>트레이드 요청</b><small>${tradeWk(S)}주차까지, 한 시즌에 한 번. 감독 신뢰가 8 떨어져요</small></span></button>` : '';
/* ── 저장 다듬기 ── */
function cleanRace(S) {
  const n = (v, a, b) => Number.isFinite(v) ? clamp(Math.floor(v), a, b) : a, ok = id => typeof id === 'string' && !!TEAMS[S.lg].find(t => t.id === id), any = id => typeof id === 'string' && [...TEAMS.kbo, ...TEAMS.mlb].some(t => t.id === id), r = S.race; S.race = r && typeof r === 'object' && Number.isFinite(r.y) ? { y: r.y, win: r.win ? 1 : 0, post: r.post ? 1 : 0 } : null; S.trd = n(S.trd, 0, 9999);
  S.rings = (Array.isArray(S.rings) ? S.rings : (Array.isArray(S.hist) ? S.hist : []).filter(h => h && Array.isArray(h.aw) && h.aw.includes('우승')).map(h => ({ y: h.y, t: h.team }))).filter(q => q && Number.isFinite(q.y) && any(q.t)).slice(-40).map(q => ({ y: q.y, t: q.t }));
  const w = S.rw; S.rw = w && Number.isFinite(w.y) && ok(w.a) && ok(w.b) && w.a !== w.b && Array.isArray(w.w) ? { y: w.y, a: w.a, b: w.b, w: w.w.slice(0, 5).map(v => n(v, 1, 40)) } : null; const P = S.post; if (!P) return;
  const plan = (Array.isArray(P.plan) ? P.plan : []).filter(q => q && any(q.opp)).slice(0, 4).map(q => ({ n: String(q.n || '').replace(/[<>&"']/g, '').slice(0, 14), opp: q.opp, need: q.wc ? 2 : n(q.need, 1, 4), adv: q.adv ? 1 : 0, ...(q.wc ? { wc: 1 } : {}) }));
  if (!plan.length || S.hs) { S.post = null; if (S.phase === 'post') S.phase = 'offer'; return; } const br = Array.isArray(P.br) && [4, 11].includes(P.br.length) && P.br.every(q => q && any(q.a) && any(q.b)) ? P.br.map(q => ({ r: n(q.r, 0, 3), n: String(q.n || '').replace(/[<>&"']/g, '').slice(0, 14), a: q.a, b: q.b, need: n(q.need, 1, 4), x: q.x ? 1 : 0, ka: q.ka ? 1 : 0, kb: q.kb ? 1 : 0, s: Array.isArray(q.s) ? [n(q.s[0], 0, 4), n(q.s[1], 0, 4)] : null })) : undefined;
  S.post = { plan, i: n(P.i, 0, plan.length - 1), w: n(P.w, 0, 4), l: n(P.l, 0, 4), g: n(P.g, 0, 9), ...(br && br.filter(q => q.a === S.team || q.b === S.team).length === plan.length ? { br } : {}) };
}
