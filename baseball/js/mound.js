// 매직넘버 — 위기 관리: 견제구, 뛰는 주자, 마운드 방문
const LEADT = ['짧은 리드', '보통 리드', '큰 리드'];
const canPick = s => !s.drill && !s.mo && !!s.st.bases[0] && !s.st.bases[1] && (s.pkN || 0) < 2;
function rollLead(s) { // 공을 던질 때마다 주자의 리드가 바뀐다. 견제를 받으면 움츠러든다
  if (s.drill || !s.st.bases[0] || s.st.bases[1]) { s.ld1 = 0; return; } const v = ((s.st.bases[0].spd || 50) - 45) * .012 + rand(-.25, .75) - (s.pkC || 0) * .4; s.ld1 = v > .55 ? 2 : v > .15 ? 1 : 0;
}
const pickH = m => canPick(m) ? `<button class="pkb l${m.ld1 || 0}" id="pkb"><b>견제</b><small>1루 ${LEADT[m.ld1 || 0]}</small></button>` : '';
async function runnerMove(s, dur, x1, z1, from) { const r = Stage.people.r0; if (!r) return; const x0 = r.root.position.x, z0 = r.root.position.z; let u = 0; runTo(r, x1, z1, .4); await s.loop(dt => { u += dt / dur; const k = Math.min(1, u); r.root.position.set(lerp(x0, x1, k), 0, lerp(z0, z1, k)); if (from) from(k); else Stage.camT.l.set(r.root.position.x, 1, r.root.position.z); if (k >= 1) return 1; }); stopAt(r, POSE.slide); Stage.dust(x1, z1); }
async function pickoff(s) { // 주자가 몸을 기울이는 순간에 던지면 잡는다
  s.pkN = (s.pkN || 0) + 1; const L = s.ld1 || 0, r = Stage.people.r0, p = Stage.people.d0, d3 = Stage.people.d2; if (!r || !p) return false; HUD.aim(null); HUD.zone(false); Stage.setBall(null); Object.values(Stage.people).forEach(q => q.root.visible = true); if (d3) { d3.root.position.set(18.7, 0, -20.2); d3.root.rotation.y = Math.atan2(-18.7, 1); }
  const k = .1 + L * .045, sx = lerp(19.4, 0, k), sz = lerp(-19.4, -38.8, k); r.root.position.set(sx, 0, sz); r.root.rotation.y = Math.atan2(-sx, -18.3 - sz); Stage.inset = 0; Stage.view([-5.2, 2.7, -15.8], [9, 1, -20.3], Stage.cam.aspect < .8 ? 44 : 30, true); HUD.mode('steal', s); HUD.o.sigT = ['던져!', '기다려']; HUD.tip('주자가 2루 쪽으로 몸을 기울이면 바로 탭 / 스페이스');
  const sig = rand(.8, 2.1), win = [.3, .42, .56][L] * [1.3, 1.1, 1, .88][Opt.diff]; let t = 0, hit = null, on = 0; Input.tapMode = true; Input.on = () => { if (hit === null && t > .15) hit = t - sig; };
  await s.loop(dt => { t += dt; if (!on && t > sig) { on = 1; HUD.signal(true); r.idle = q => ({ ...POSE.ready(q), hr: [.1, -.7, 0], t: [.55, -.3, 0] }); } if (hit !== null || t > sig + 1) return 1; }); Input.on = null; Input.tapMode = false; HUD.signal(false); HUD.o.sigT = null; HUD.mode('play', s);
  let out = false; if (hit === null) { s.pkC = (s.pkC || 0) + .5; await HUD.call('발을 뺐어요', '주자가 1루로 돌아갔어요', '', .7); }
  else {
    out = hit >= 0 && hit < win; const b = Stage.ball.position, T = .42; p.root.rotation.y = Math.atan2(19.4 - p.root.position.x, -19.4 - p.root.position.z); p.play(THROWCLIP, .4); let u = 0; const back = out ? T + .3 : T - .06; runTo(r, 19.4, -19.4, .32); let done = 0; Stage.startTrail('#ffd257', .5);
    await s.loop(dt => { u += dt; const z = clamp((u - .12) / T, 0, 1), q = clamp(u / back, 0, 1); b.set(lerp(.3, 18.9, z), lerp(1.8, 1, z), lerp(-18, -19.6, z)); Stage.setBall(b); r.root.position.set(lerp(sx, 19.3, q), 0, lerp(sz, -19.5, q)); if (q > .72 && !done) { done = 1; r.anim = null; r.idle = POSE.dive; Stage.dust(19.4, -19.4); } if (u > Math.max(T + .12, back) + .12) return 1; }); Stage.trailOn = false; Snd.mitt(1); s.pkC = (s.pkC || 0) + 1;
    let rq = null; if (!out && hit >= 0 && L && hit < win * 1.9 && chance(.6)) { await HUD.call('주자가 2루로 뛰어요!', '이제 몰아서 잡으세요', '', .8); rq = await rdPlay(s, { from: 1, to: 2, x: 7, run: r, v: LEG / (4 - ((s.st.bases[0].spd || 55) - 55) * .012), me: 'def', hold: 'a' }); if (s.quit) return false; out = !rq; }
    if (rq) { if (rq > 0) { s.st.bases[1] = s.st.bases[0]; s.st.bases[0] = null; } await HUD.call('세이프', rq > 0 ? '주자가 2루까지 갔어요' : '주자가 1루로 돌아갔어요', 'bad', .9); } else if (out) { s.st.outs++; s.st.bases[0] = null; s.R.pit.outs++; s.R.pk = (s.R.pk || 0) + 1; Snd.cheer(.9); await HUD.call(rq === 0 ? '협살 성공!' : '견제사!', rq === 0 ? '주자를 몰아 태그했어요' : `${Math.round(hit * 1000)}ms 만에 던져 잡았어요`, 'good', 1.2); } else await HUD.call('세이프', hit < 0 ? '주자가 먼저 눈치챘어요' : '조금 늦었어요', '', .8); p.root.rotation.y = 0;
  }
  Stage.setBall(null); HUD.bug(s); s.runners(); if (s.st.outs < 3) { HUD.mode('pit', s); HUD.o.hz = hotOf(s.hitter); s.pitCam(true); HUD.matchup(s); for (const i of [3, 5]) if (Stage.people['d' + i]) Stage.people['d' + i].root.visible = false; } return out;
}
async function runnerGo(s) { // 큰 리드를 잡은 주자가 2루로 뛴다
  const r = s.st.bases[0]; if (!r || s.st.bases[1] || s.mo || s.drill || s.quit || s.goN > 2) return; const L = s.ld1 || 0, sp = r.spd || 50; if (!chance([0, .05, .24][L] * clamp((sp - 30) / 35, .2, 1.6))) return; s.goN = (s.goN || 0) + 1;
  const P = s.last2, safe = chance(clamp(.62 + (sp - 60) * .008 + (L - 1) * .1 - (s.pkC || 0) * .1 - (P ? (P.kmh - 138) * .006 : 0), .2, .92)); await stealAnim(s, safe); s.st.bases[0] = null; if (safe) s.st.bases[1] = r; else { s.st.outs++; s.R.pit.outs++; } HUD.bug(s); s.runners(); safe ? Snd.no() : Snd.cheer(.8);
  await HUD.call(safe ? '도루 허용' : '도루 저지!', safe ? '리드가 클 때는 견제로 묶어 보세요' : '포수가 정확하게 던졌어요', safe ? 'bad' : 'good', 1); if (s.st.outs < 3) { HUD.mode('pit', s); HUD.o.hz = hotOf(s.hitter); s.pitCam(true); HUD.matchup(s); for (const i of [3, 5]) if (Stage.people['d' + i]) Stage.people['d' + i].root.visible = false; }
}
async function stealAnim(s, safe) { // 1루에서 2루로 뛰는 주자와 포수의 송구
  const c = Stage.people.d5 || Stage.people.d3, b = Stage.ball.position; Object.values(Stage.people).forEach(q => q.root.visible = true); HUD.aim(null); HUD.zone(false); HUD.mode('play', s); Stage.inset = 0; if (c) { c.root.visible = true; c.root.position.set(-.5, 0, -38.2); c.root.rotation.y = 0; } const po = Stage.cam.aspect < .8; Stage.view([-6.5, 2.6, -47], [2.5, 1, -36], po ? 62 : 46, true); Stage.startTrail('#ffd257', .6);
  const r = Stage.people.r0; if (r) { r.root.position.set(9.5, 0, -29.3); } const T = safe ? 1.02 : .82; let done = false, u = 0; const run = runnerMove(s, .95, .3, -38.6, () => { }); await s.loop(dt => { u += dt / T; const z = Math.min(1, u); b.set(lerp(0, -.2, z), lerp(1.7, .7, z) + Math.sin(z * 3.14) * 1.6, lerp(0, -38.4, z)); Stage.setBall(b); if (z >= 1) { if (!done) { done = true; Snd.mitt(.9); } return 1; } }); await run; Stage.trailOn = false; Stage.setBall(null);
}
/* ── 마운드 방문 ── 작전은 그 이닝이 끝날 때까지 이어진다 */
const PLANS = {
  k: { n: '삼진으로 끊자', d: '헛스윙이 늘지만, 맞으면 멀리 가요', e: { wh: 16, ch: 8, hr: -10 } },
  g: { n: '땅볼로 병살을 노리자', d: '땅볼이 많이 나와요', e: { gb: 18, hr: 6 }, ok: s => s.st.bases[0] && s.st.outs < 2 },
  w: { n: '어렵게 승부하자', d: '유인구에 잘 속고 장타가 줄어요. 대신 제구가 조금 어려워요', e: { hr: 18, ch: 10, ctl: -5 } },
  r: { n: '숨을 고르고 던지자', d: '긴장이 풀리고 초록 구간이 넓어져요', e: { half: 24, ner: 60 } },
};
const planOff = s => { if (s.plI !== undefined && s.plI !== s.inn) { s.tr = s.tr.filter(x => x.id !== 'plan'); s.plI = undefined; } };
async function moundVisit(s) { // 'out'이면 마운드를 내려간다
  planOff(s); if (s.mo || s.drill || s.quit || s.auto || (s.mvN || 0) > 1 || s.mvI === s.inn || !s.risp || s.st.outs > 2 || !chance(s.mvN ? .3 : .6)) return; s.mvN = (s.mvN || 0) + 1; s.mvI = s.inn; const boss = !s.closer && !s.capInn && (s.en < 38 || s.R.pit.er >= 4) && s.R.pit.outs >= 9, n = s.st.bases.filter(Boolean).length;
  const C = s.myR.bats.find(p => p.pos === 'C') || s.myR.bats[1], c0 = Stage.people.d1, x = Stage.people.d0; if (!Opt.fast) {
    const k = boss ? { ...Stage.kit(s.my, s.home, { name: '감독', no: 70, skin: .15, pos: 'P' }), jersey: s.my.c1, sleeve: s.my.c1, numC: '#fff' } : Stage.kit(s.my, s.home, C, { glove: true, helmet: true }), g = Stage.put('v0', k, boss ? -9 : 0, boss ? -11 : -5, Math.PI); if (c0) c0.root.visible = false; HUD.mode('play', s); Stage.inset = 0; Stage.setBall(null); const po = Stage.cam.aspect < .8, bt = Stage.people.b; if (bt) bt.root.visible = false;
    if (x) x.idle = q => ({ ...POSE.stand(q), hd: [.08, 0], hl: [.1, 1.12, .3], hr2: [-.05, 1.12, .28] }); band(`<div><b>${boss ? '감독이 올라왔어요' : '포수가 마운드로 와요'}</b><span>${n === 3 ? '만루' : '득점권'} 위기</span></div>`); const f0 = [g.root.position.x, g.root.position.z], sk = skipper(); runTo(g, 0, -16.9, .6); await run2(s, sk, (_, t) => { const u = clamp(t / 1.5, 0, 1); g.root.position.set(lerp(f0[0], 0, u), .2 * u, lerp(f0[1], -16.95, u)); if (u >= 1 && !g.on) { g.on = 1; stopAt(g, POSE.stand, 0, -18.3); g.idle = q => ({ ...POSE.stand(q), hl: [.18, 1.3 + Math.sin(q * 5) * .05, .3] }); } Stage.view([lerp(6.6, 5.4, u), 1.75, -17.6], [0, po ? .85 : .95, -17.6], po ? 50 : 36, t < .05); return t > 2.5; }); sk.end(); band('');
  }
  if (s.quit) return; const L = Object.entries(PLANS).filter(([, p]) => !p.ok || p.ok(s)), sit = `${s.inn}회 ${s.st.outs ? s.st.outs + '아웃' : '무사'}, ${n === 3 ? '만루' : '주자 ' + ['1루', '2루', '3루'].filter((_, i) => s.st.bases[i]).join(', ')}`;
  const r = await HUD.sheet(`<p class="when">${sit}</p><h2>${boss ? '"어떻게 할까?"' : '"이번엔 어떻게 갈까?"'}</h2><p>${boss ? '감독이 직접 올라와 물어봐요.' : `포수 ${esc(C.name)} 선수가 작전을 물어봐요.`} 고른 작전은 이번 이닝 동안 이어져요.</p><div class="col pls">${L.map(([, p], i) => `<button data-r="${i}" class="${i ? '' : 'pri'}"><b>${p.n}</b><small>${p.d}</small></button>`).join('')}${boss ? '<button data-r="9"><b>마운드를 넘길게요</b><small>오늘 투구를 여기서 마쳐요</small></button>' : ''}</div>`);
  Stage.drop('v0'); if (s.quit) return; if (r === 9) { s.pdone = true; s.pitching = false; s.led = s.score[s.mySide] > s.score[1 - s.mySide]; s.swap(s.mySide, s.R.pit.outs < 21 ? 4 : 5); s.pChanged = true; s.feed.push([`${s.me.name} 강판. ${ip(s.R.pit.outs)}이닝 ${s.R.pit.er}자책 ${s.R.pit.k}탈삼진`, 1]); return 'out'; }
  const p = L[r] && L[r][1]; if (p) { s.tr = [...s.tr.filter(q => q.id !== 'plan'), { id: 'plan', n: p.n, w: null, e: p.e }]; s.plI = s.inn; note('작전', p.n); } Object.values(Stage.people).forEach(q => q.root.visible = true); s.dressPitcher(); s.dressBatter(); HUD.mode('pit', s); HUD.o.hz = hotOf(s.hitter); s.pitCam(true); HUD.matchup(s);
}
