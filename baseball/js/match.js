// 매직넘버 — 경기 진행: 타격/투구 조작, 이닝 진행, 하이라이트 연출
const $ = id => document.getElementById(id), wait = s => new Promise(r => Loop.timers.push({ t: s, r }));
const Loop = { timers: [], fns: new Set(), last: 0, run(now) { requestAnimationFrame(Loop.run); const raw = Math.min(.25, (now - Loop.last) / 1000 || 0), dt = Math.min(.05, raw); Loop.last = now; for (const f of [...Loop.fns]) f(dt * Stage.slow, dt); Stage.update(dt); for (let i = Loop.timers.length - 1; i >= 0; i--) if ((Loop.timers[i].t -= dt) <= 0) Loop.timers.splice(i, 1)[0].r(); Loop.perf(raw); }, n: 0, acc: 0, perf(dt) { if (document.hidden || dt > .2) return; this.acc += dt; if (++this.n >= 90) { const f = this.n / this.acc; if (Opt.auto && f < 34 && Stage.q > 0) Stage.setQ(Stage.q - 1); this.n = this.acc = 0; } } };
const touch = matchMedia('(pointer:coarse)').matches;
const Opt = Object.assign({ diff: 1, fld: true, easy: touch, full: false, vol: .7, auto: true, q: touch ? 1 : 2, sens: 1.1, fast: false, cast: false, joy: true, mus: true, sign: true }, store.get(KEY + '-opt') || {}), saveOpt = () => store.set(KEY + '-opt', Opt);
// 난이도: slow 공 체감 시간, tw 타이밍 허용(초), r 타격 포인트, me 투구 게이지 속도, cpu 상대 보정
const DIFF = [{ n: '루키', d: '공이 천천히 와요. 처음이라면 여기부터', slow: 2.05, tw: .135, r: 1.15, me: 1.05, cpu: -7 }, { n: '프로', d: '적당히 긴장되는 속도', slow: 1.65, tw: .094, r: .88, me: .88, cpu: 0 }, { n: '올스타', d: '노림수 없이는 어려워요', slow: 1.36, tw: .084, r: .82, me: .74, cpu: 4 }, { n: '레전드', d: '실제 투구에 가까운 속도', slow: 1.12, tw: .076, r: .77, me: .62, cpu: 9 }];
const D = () => DIFF[Opt.diff];
const REST = { K: '삼진', BB: '볼넷', HBP: '몸에 맞는 공', HR: '홈런', '1B': '안타', '2B': '2루타', '3B': '3루타', GO: '땅볼 아웃', FO: '뜬공 아웃', DP: '병살타', SF: '희생플라이', SH: '희생번트', FC: '야수 선택', IP: '그라운드 홈런', E: '실책 출루' };
const POSK = ['투수', '포수', '1루수', '2루수', '3루수', '유격수', '좌익수', '중견수', '우익수'];

/* ── 입력 ── */
const Input = {
  dx: 0, dy: 0, mx: null, my: null, on: null, ptr: null,
  init(cv) {
    cv.addEventListener('pointerdown', e => { Snd.resume(); this.isT = e.pointerType !== 'mouse'; if (e.pointerType === 'mouse') { this.mx = e.clientX; this.my = e.clientY; this.fire(e.button === 2 ? 'pow' : 'tap'); return; } this.ptr = e.pointerId; this.lx = this.sx = e.clientX; this.ly = this.sy = e.clientY; try { cv.setPointerCapture(e.pointerId); } catch { } if (Opt.easy || this.tapMode) this.fire('tap'); });
    cv.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { this.mx = e.clientX; this.my = e.clientY; } else if (e.pointerId === this.ptr) { this.dx += e.clientX - this.lx; this.dy += e.clientY - this.ly; this.lx = e.clientX; this.ly = e.clientY; } });
    cv.addEventListener('pointerup', e => { if (e.pointerId === this.ptr) this.ptr = null; }); cv.addEventListener('contextmenu', e => e.preventDefault());
    addEventListener('keydown', e => { if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return; const k = e.code; this.keys[k] = 1; const m = { Space: 'tap', KeyS: 'tap', KeyA: 'con', KeyD: 'pow', KeyF: 'bunt', Enter: 'tap' }[k]; if (m && !(this.moveMode && /^Key/.test(k)) && !e.repeat && this.on) { e.preventDefault(); this.fire(m); } const n = /^Digit([1-5])$/.exec(k); if (n && this.onNum) this.onNum(+n[1] - 1); if ((k === 'KeyQ' || k === 'KeyE') && this.onSg && !e.repeat) this.onSg(k === 'KeyQ'); if (k.startsWith('Arrow') && this.on) { e.preventDefault(); this.mx = null; } });
    addEventListener('keyup', e => delete this.keys[e.code]); addEventListener('blur', () => this.keys = {});
  }, keys: {}, jx: 0, jy: 0, jon: false,
  stick(c, dt, cx, cy, rx, ry, goal) { // 조이스틱의 기울기가 곧 조준점의 위치. goal이 가까우면 살짝 끌어당긴다
    if (!this.jon) return false; const sgn = Stage.cam.position.z < 0 ? -1 : 1; let x = cx + this.jx * rx * sgn, y = cy + this.jy * ry; if (goal && Math.hypot(x - goal.x, y - goal.y) < .24) { x = lerp(x, goal.x, .6); y = lerp(y, goal.y, .6); } const k = 1 - Math.exp(-dt * 16); c.x += (x - c.x) * k; c.y += (y - c.y) * k; return true;
  },
  fire(k) { if (this.on) this.on(k); },
  aim(c, dt, noMouse) { // c: {x,y} 홈플레이트 평면 위 조준점
    const sgn = Stage.cam.position.z < 0 ? -1 : 1, px = Stage.px(), K = this.keys, v = .9 * dt; c.x += this.dx * px * Opt.sens * sgn; c.y -= this.dy * px * Opt.sens; this.dx = this.dy = 0;
    c.x += ((K.ArrowRight ? 1 : 0) - (K.ArrowLeft ? 1 : 0)) * v * sgn; c.y += ((K.ArrowUp ? 1 : 0) - (K.ArrowDown ? 1 : 0)) * v;
    if (this.mx !== null && !noMouse) { const p = Stage.unproject(this.mx, this.my); c.x = p[0]; c.y = p[1]; } c.x = clamp(c.x, -.62, .62); c.y = clamp(c.y, .1, 1.6);
  },
};
Stage.unproject = function (sx, sy) { const v = V3(sx / this.w * 2 - 1, 1 - sy / this.h * 2, .5).unproject(this.cam), o = this.cam.position, d = v.sub(o), t = -o.z / d.z; return [o.x + d.x * t, o.y + d.y * t]; };

/* ── 경기 ── */
class Match {
  // cfg: {me, my(팀), opp(팀), home, myR, opR, tod, slot, pitchFirst, title, ghost, maxInn, bat, pit, closer, onEnd}
  constructor(c) { Object.assign(this, c); this.score = [0, 0]; this.inn = 1; this.top = true; this.st = { outs: 0, bases: [null, null, null] }; this.idx = [0, 0]; this.R = { bat: newBat(), pit: newPit(), win: null, flip: 0, log: [], kinds: {}, fd: { good: 0, great: 0, err: 0 } }; this.feed = []; this.balls = this.strikes = 0; this.en = 100; this.pitching = false; this.pdone = false; this.line = [[], []]; this.auto = false; this.heat = this.heat || 0; this.pp = [0, 0];
    const L = this.myR.bats.map(p => ({ ...p })), me = this.me; if (this.bat) { const at = L.findIndex(p => p.pos === me.pos); L.splice(at < 0 ? 4 : at, 1); L.splice(this.slot, 0, me); } this.lu = this.home ? [this.opR.bats, L] : [L, this.opR.bats];
    const mp = this.pit && !this.closer ? me : this.myR.pits[this.sp || 0], op = this.opR.pits[this.osp || 0], prep = p => ({ ...p, tired: 0 }); this.ps = this.home ? [prep(op), prep(mp)] : [prep(mp), prep(op)]; // [원정 투수, 홈 투수]
  }
  get bs() { return this.top ? 0 : 1; } get mySide() { return this.home ? 1 : 0; } get myBat() { return this.bs === this.mySide; }
  get hitter() { return this.lu[this.bs][this.idx[this.bs] % 9]; } get pitcher() { return this.ps[1 - this.bs]; } get risp() { return !!(this.st.bases[1] || this.st.bases[2]); }
  T(side) { return side === this.mySide ? this.my : this.opp; }
  async run() {
    const s = this; Stage.clear(); Stage.setPark(s.home ? s.my : s.opp, s.home ? s.opp : s.my, s.tod); Snd.base = .05; Snd.crowd(.05); HUD.show(s); s.dressField(); HUD.bug(s);
    Stage.view([-14, 9, 30], [0, 2, -40], 46, true); Stage.view([10, 6, 24], [0, 2, -40], 46); Stage.k = .8; Snd.organ(); s.R.goals = mkGoals(s); autumn(s); s.pty = ptNow; await ptPre(s); await rivalScene(s); s.sto0 || stormPlan(s); { const g = !s.post && !s.nat && !s.asg && magicNow(S); s.mgk = g; if (g) Stage.boardMsg(String(g.n), '매직넘버', `${g.t}까지`); } await HUD.intro(s);
    for (; ;) { await s.half(); if (s.quit) return null; if (s.over() || await stormAt(s) || await ptMid(s)) break; if (s.quit) return null; if (s.top) s.top = false; else { s.top = true; s.inn++; if (s.inn > s.maxInn) break; } }
    chaseOff(); if (s.R.nog) { Snd.crowd(.02, 2); Input.on = null; HUD.hide(); return s.R; } const m = s.score[s.mySide], o = s.score[1 - s.mySide]; s.R.win = m === o ? null : m > o; s.R.score = [m, o]; if (s.pdone || s.pitching) { if (s.closer) { if (s.R.win && s.R.pit.outs) s.R.pit.sv = 1; else if (s.R.win === false && s.R.pit.er) s.R.pit.l = 1; } else if (s.R.pit.outs >= 15 && s.R.win && s.led) s.R.pit.w = 1; else if (s.R.win === false && s.R.pit.er > 2) s.R.pit.l = 1; }
    await walkoffScene(s); await recMoment(s, true); goalCheck(s); Snd.crowd(.02, 2); Input.on = null; HUD.hide(); return s.R;
  }
  over() { const [a, h] = this.score; if (this.inn < 9) return false; if (this.top) return h > a; return a !== h; }
  walkoff() { return !this.top && this.inn >= 9 && this.score[1] > this.score[0]; }
  dressField() { // 수비 9명과 투수 배치
    const s = this, d = 1 - s.bs, t = s.T(d), h = d === 1; const R = d === s.mySide ? s.myR : s.opR; for (const k of Object.keys(Stage.people)) if (k !== 'b') Stage.drop(k);
    DEF.forEach(([pos, x, z], i) => { if (i === 0) return s.dressPitcher(); const p = R.bats.find(b => b.pos === pos) || R.bats[i], me = s.bat && d === s.mySide && s.me.pos === pos ? s.me : p; const c = i === 1, q = Stage.put('d' + i, Stage.kit(t, h, me, { glove: true, helmet: c, mirror: !c && me.hand < 0 }), x, c ? .95 : z, c ? Math.PI : Math.atan2(-x, -z)); q.idle = c ? POSE.crouch : POSE.ready; });
    const u = Stage.put('ump', { jersey: '#23282d', pants: '#5a6067', cap: '#17191c', skin: .2 }, .28, 1.75, Math.PI); u.idle = POSE.ump; s.runners();
  }
  dressPitcher() { const s = this, d = 1 - s.bs, p = s.pitcher, q = Stage.put('d0', Stage.kit(s.T(d), d === 1, p, { glove: true, pit: true, mirror: p.hand < 0 }), 0, -18.3, 0); q.root.position.y = .25; q.fp = pitForm(p); q.idle = q.stn = pitIdle(q.fp); }
  dressBatter() { const s = this, b = s.hitter, r = b.bh > 0; const q = Stage.put('b', Stage.kit(s.T(s.bs), s.bs === 1, b, { helmet: true, bat: true, mirror: !r }), r ? -.78 : .78, .12, r ? HP : -HP); q.fb = batForm(b); q.ld = 0; q.idle = q.stn = batIdle(q.fb, q); }
  runners() { for (let i = 0; i < 3; i++) { Stage.drop('r' + i); const r = this.st.bases[i]; if (!r) continue; const [x, z] = BASES[i + 1], n = BASES[(i + 2) % 4], k = .13, q = Stage.put('r' + i, Stage.kit(this.T(this.bs), this.bs === 1, r, { helmet: true }), x + (n[0] - x) * k, z + (n[1] - z) * k, Math.atan2(-x, -z + (i === 1 ? .01 : 0))); q.idle = POSE.ready; } }
  mineNow() { const s = this; if (s.auto) return false; if (s.auto1) { s.auto1 = false; return false; } if (s.myBat) return !!s.hitter.me; if (!s.pitching) return false; if (Opt.full || s.closer || s.capInn) return true; const h = s.idx[s.bs] % 9; return s.inn === 1 || s.risp || (s.pp[0] < 14 && h > 1 && h < 5 && s.inn % 2 === 1) || (s.R.pit.outs >= 15 && s.R.pit.outs < 18); }
  async half() {
    const s = this; s.st = { outs: 0, bases: [null, null, null] }; s.line[s.bs][s.inn - 1] = 0; if (s.ghost && s.inn > 9) s.st.bases[1] = s.lu[s.bs][(s.idx[s.bs] + 8) % 9]; s.feed = []; s.fresh = false;
    if (!s.myBat && s.pit && !s.pdone) { const lead = s.score[s.mySide] - s.score[1 - s.mySide]; if (!s.closer) s.pitching = true; else if (s.inn >= 9 && !s.pitching) { s.pitching = true; s.ps[1 - s.bs] = { ...s.me, tired: 0 }; s.feed.push([`마무리 ${s.me.name} 등판`, 1]); if (lead < 1 || lead > 3) { const add = s.score[1 - s.mySide] + 1 + (rand(3) | 0) - s.score[s.mySide]; if (s.inn === 9) { s.score[s.mySide] += Math.max(0, add); s.line[s.mySide][7] += Math.max(0, add); if (add < 0) { s.score[1 - s.mySide] -= add; s.line[1 - s.mySide][6] -= add; } } } } }
    else if (!s.myBat && !s.pitching && s.inn >= 7 && !s.closer) s.swap(s.mySide, s.inn >= 9 ? 5 : 4);
    if (s.myBat && s.inn === 7) s.swap(1 - s.mySide, 4); if (s.myBat && s.inn >= 9) s.swap(1 - s.mySide, 5);
    while (s.st.outs < 3 && !s.quit && !s.walkoff()) {
      if (await pinchCall(s)) { if (s.quit) return; continue; }
      const b = s.hitter; b.tired = 0;
      if (s.mineNow()) {
        if (!s.fresh) { s.dressField(); s.fresh = true; } else if (s.pChanged) { s.dressPitcher(); s.pChanged = false; } s.balls = s.strikes = 0; s.dressBatter(); s.runners(); HUD.bug(s); if (s.feed.length || !s.shown) { s.shown = 1; await HUD.recap(s); s.feed = []; if (s.auto) continue; if (s.skip1) { s.skip1 = false; s.auto1 = true; continue; } }
        const res = s.myBat ? await s.batPA() : await s.pitPA(); if (s.quit) return; if (res === 'auto') { if (s.myBat) await paOut(s); await recMoment(s); await chaseOut(s); continue; } s.apply(res.code, res.deep, res.label, true, res.o); if (s.myBat) await paOut(s); await chaseOut(s); await recMoment(s);
      } else { const p = s.pitcher, me = p.me; if (me) { p.tired = Math.max(0, (35 - s.en) / 70); s.useArm(rand(2, 6) | 0); s.R.pit.np += 4; } else p.np = (p.np || 0) + 4; const c = simPA(b, p, s.st), g = await posPlay(s, c); if (s.quit) return; if (g === 'skip') continue; const f = g || s.wantField(c) ? await s.fieldPA() : null; if (s.quit) return; f ? s.apply(f.code, f.deep, null, false, f.o) : s.apply(c, chance(.5), null, false); }
      if (s.walkoff()) break; if (s.pitching && s.pitcher.me && !s.pdone && (s.en <= 0 && !nohit(s) || (!s.closer && s.R.pit.er >= bsHook(s)))) { s.pdone = true; s.pitching = false; s.led = s.score[s.mySide] > s.score[1 - s.mySide]; s.swap(s.mySide, s.R.pit.outs < 21 ? 4 : 5); s.pChanged = true; s.feed.push([`${s.me.name} 강판. ${ip(s.R.pit.outs)}이닝 ${s.R.pit.er}자책 ${s.R.pit.k}탈삼진`, 1]); if (!Opt.full) await HUD.toast('수고했어요! 마운드를 내려갑니다', `${ip(s.R.pit.outs)}이닝 ${s.R.pit.k}탈삼진 ${s.R.pit.er}자책`, 1.8); }
    }
    if (s.pitching && !s.closer && !s.pdone) { s.led = s.score[s.mySide] > s.score[1 - s.mySide]; if (s.inn >= (s.capInn || 9)) { s.pdone = true; if (s.capInn) { s.pitching = false; s.swap(s.mySide, 1 + s.inn % 3); s.pChanged = true; } } }
  }
  swap(side, i) { const R = side === this.mySide ? this.myR : this.opR; const n = R.pits[i]; if (this.ps[side].slot !== n.slot && !(this.ps[side].me && this.pitching)) { this.ps[side] = { ...n, tired: 0 }; } }
  onNow() { // 특성 조건: 지금 상황
    const s = this; if (!s.tr.length || !s.st) return {}; const B = s.st.bases, n = B.filter(Boolean).length, d = s.score[s.mySide] - s.score[1 - s.mySide], b = s.balls || 0, k = s.strikes || 0, bh = s.hitter ? s.hitter.bh : 1, h = s.pitcher ? s.pitcher.hand : 1;
    return { risp: !!(B[1] || B[2]), run: n > 0, emp: !n, ful: n === 3, l0: !n && !s.st.outs, o2: s.st.outs === 2, first: !b && !k, two: k === 2, full: b === 3 && k === 2, bs: b > k, sb: k > b, e3: s.inn <= 3, l7: s.inn >= 7, up: d > 0, tie: !d, dn: d < 0, hot: s.hotB === 1, cold: s.hotB === 0, ks: s.lastP === 1, hitd: s.lastP === 0, same: bh === h, opp: bh !== h, tired: s.en < 30, fresh: s.en > 60 };
  }
  useArm(n) { const s = this; s.en = Math.max(0, s.en - n * (s.closer ? 1.9 : 1.22 - (s.me.sta - 50) * .0085) * (1 - fxOf(s.tr, s.onNow(), 1).sta / 100)); }
  apply(code, deep, label, live, o) {
    const s = this, b = s.lastB = s.hitter, pre = s.st.outs, r = advance(s.st, code, b, deep, o); s.score[s.bs] += r.runs; s.line[s.bs][s.inn - 1] += r.runs; s.idx[s.bs]++; duelRec(s, b, s.pitcher, r.code, r.runs, r.outs, r.scored); if (s.nat) natRec(s, b, s.pitcher, r.code, r.runs);
    if (b.me) { if (live) hzRec(s, r.code); pushHitter(s.R.bat, r.code, r.runs); if (['1B', '2B', '3B', 'HR', 'IP'].includes(r.code)) s.R.kinds[r.code === 'IP' ? 'HR' : r.code] = 1; s.R.log.push((label || REST[r.code]) + (o && o.batOut ? ' 후 주루사' : '') + (r.runs ? ` (${r.runs}타점)` : '')); } r.scored.forEach(x => { if (x.me) s.R.bat.r++; }); if (b.me && !'BBHBPSH'.includes(r.code)) s.hotB = ['1B', '2B', '3B', 'HR', 'IP'].includes(r.code) ? 1 : 0; if (s.pitcher.me) s.lastP = r.code === 'K' ? 1 : ['1B', '2B', '3B', 'HR', 'IP', 'BB', 'HBP', 'E'].includes(r.code) ? 0 : -1;
    if (s.pitcher.me) { pushPitcher(s.R.pit, code, r.runs, r.outs); s.pp[0]++; if (code === 'E') s.R.eb = 1; }
    if (!live) { const big = r.runs || b.me || s.pitcher.me || b.rival || b.mate; s.feed.push([`${b.name} ${REST[r.code]}${r.runs ? ` · ${r.runs}점` : ''}`, big ? 1 : 0, s.bs]); } s.last = r; HUD.bug(s); goalCheck(s);
    if (live && r.runs) Stage.boardMsg(`${s.score[0]} : ${s.score[1]}`, `${s.T(0).full} 대 ${s.T(1).full}`, `${s.inn}회${s.top ? '초' : '말'}`);
  }

  /* ── 타석 ── */
  batCam(snap) { const h = Stage.fitF(.98, 3.9, 36); Stage.inset = HUD.inset(); Stage.view([0, 1.5, 3.9], [0, 1.02, -8], h, snap); }
  async batPA() {
    const s = this, b = s.me, p = s.pitcher; if (!s.wk) { s.wk = 1; await walkUp(s); if (s.quit || s.auto) return 'auto'; } else if (S && !s.derby) chant(s, s.home || fcBus(S) ? .42 : .24); if (S) { await snIn(s); if (s.quit || s.auto) return 'auto'; } s.guess = 0; HUD.o.hz = null; HUD.mode('bat', s); s.batCam(true); const cat = Stage.people.d1, ump = Stage.people.ump; cat.root.visible = ump.root.visible = false; Snd.drum(.2); Snd.drum(1.5); HUD.matchup(s); if (p.rival) await rivalFace(s); else if (p.star) await starFace(s); else await wait(.5); await chaseIn(s); snChip(s); await shIn(s); if (s.quit || s.auto) { cat.root.visible = ump.root.visible = true; return 'auto'; }
    s.pciP = { x: 0, y: .8 }; let res = null; if (s.revenge && chance(.35)) { s.revenge = false; await wait(.6); Snd.hit(200, .12, .8, 'lowpass'); Snd.no(); await HUD.call('몸에 맞는 공', '아까 그 배트 플립, 상대가 기억하고 있었어요', 'bad', 1.6); await brawl(s, 1, 1); HUD.mode(null); Stage.people.d1.root.visible = Stage.people.ump.root.visible = true; return { code: 'HBP' }; }
    while (!res) {
      Stage.boardMsg(`${s.balls} - ${s.strikes}`, `${b.name} 타석`, `${s.R.bat.h}안타 ${s.R.bat.hr}홈런`); const r = await s.onePitch(b, p); if (s.quit || r === 'auto') { cat.root.visible = ump.root.visible = true; return r || {}; } HUD.bug(s); if (await snPitch(s, r)) { cat.root.visible = ump.root.visible = true; HUD.mode(null); return 'auto'; }
      if (r) res = r; else if (s.strikes >= 3) { res = { code: 'K' }; Snd.no(); await HUD.call('삼진', r === null ? '' : '', 'bad'); } else if (s.balls >= 4) { res = { code: 'BB' }; Snd.cheer(.3); await HUD.call('볼넷', '걸어서 1루로', 'good'); }
    }
    cat.root.visible = ump.root.visible = true; HUD.mode(null);
    if (!s.quit && ['1B', 'BB', 'E'].includes(res.code) && !s.st.bases[0] && s.st.outs < 3 && s.canSteal !== false) { s.stealAfter = 1; } if (s.stealAfter) { s.stealAfter = 0; s.apply(res.code, res.deep, res.label, true, res.o); if (!(res.o && res.o.batOut)) await s.steal(); return 'auto'; } return res;
  }
  async onePitch(b, p) {
    const s = this, pt = Stage.people.d0, bt = Stage.people.b, bv = Stage.ball.position; s.isBunt = 0; s.pt = -1; ckGo(s, 4 + (rand(6) | 0)); const hf = mindBat(s, p); let P = s.derby ? s.derbyPitch() : aiPitch({ ...p, ctl: p.ctl - (p.tired || 0) * 20, vel: Math.min(97, p.vel + D().cpu * .6), brk: Math.min(97, p.brk + D().cpu * .6) }, s.balls, s.strikes, D().slow * (1 - .12 * s.heat), s.heat, habType(p.ars, hf)); s.hbL = PITCH[P.type].g === 'f' ? 'f' : 's';
    bt.idle = bt.stn; bt.anim = null; bt.ld = 0; let mul = D().r * (1 + s.form * .03) * (1 - .22 * s.heat), tw = D().tw * (1 - .2 * s.heat), ev = -18 * s.heat; const T = s.tr, F = fxOf(T, s.onNow(), 1), F2 = fxOf(T, onPitch(P, b.bh), 2), eye = b.eye + F.eye + F2.eye; mul *= 1 + F.r / 100; tw *= 1 + F.tw / 100; HUD.fx(s);
    let r = pciR(b.con) * mul, hitG = 0; HUD.pci(true, s.pciP, r); HUD.zone(true); let jm = 0, t = -(Opt.fast ? 1.05 : 1.4) - rand(Opt.fast ? .3 : .5), sw = null, rel = false, done = false, ended = null, thrown = false; const goal = { x: P.x + gauss() * clamp(.135 - eye * .0008, .05, .1), y: P.y + gauss() * clamp(.135 - eye * .0008, .05, .1) }, see = clamp(.62 - eye * .0042, .18, .55); pt.idle = pt.stn;
    const showType = F.read || Opt.diff === 0;
    HUD.tip(Opt.easy ? (touch ? '공이 점선에 맞춰질 때 화면을 탭하세요' : '공이 원에 겹칠 때 클릭 또는 스페이스') : joyOn() ? '조이스틱으로 조준하고 버튼으로 스윙' : touch ? '화면을 끌어 조준하고 버튼으로 스윙' : '마우스로 조준 · 클릭 스윙 · 우클릭 파워 · A 컨택');
    const res = await new Promise(ok => {
      const finish = v => { if (done) return; done = true; Loop.fns.delete(f); Input.on = null; ok(v); }; s.abort = v => finish(v);
      Input.tapMode = false; Input.on = k => { if (sw || t < 0 || t > P.T + .1) return; if (k === 'bunt' && s.derby) return; sw = { t, kind: k === 'tap' ? 'nor' : k }; const e = Stage.people.b; if (k === 'bunt') { e.anim = null; e.idle = POSE.bunt; s.isBunt = 1; return; } e.play(swingClip(P.y, 1, e.fb), .55, { next: null, blend: .07, back: .3 }); e.anim.t = .55 * .42 - .14 > 0 ? .55 * .42 - .14 : 0; Snd.whiff(); };
      const f = (dt) => {
        if (s.paused) return; t += dt; s.P = P; s.pt = t; if (!s.isBunt) bt.ld = sw ? 0 : strideAt(t, P.T, bt.fb); if (!thrown && t > -.98) { thrown = true; pt.play(pitchClip(pt.fp), 1.4, { next: POSE.ready }); }
        if (t >= 0) {
          if (!rel) { rel = true; Stage.startTrail('#ffffff', .35); if (s.guess && !s.derby) { hitG = guessOk(s.guess, P) ? 1 : -1; r *= hitG > 0 ? 1 + .22 * (1 + F.gs / 100) : 1 - .18 * (1 - F.gm / 100); tw *= hitG > 0 ? 1 + .18 * (1 + F.gs / 100) : 1 - .14 * (1 - F.gm / 100); } r *= 1 + F2.r / 100; tw *= 1 + F2.tw / 100; HUD.guessLock(true); if (hitG > 0) HUD.ptype('노림수 적중! ' + PITCH[P.type].n, PITCH[P.type].c); else if (showType) HUD.ptype(PITCH[P.type].n, PITCH[P.type].c); }
          const u = t / P.T; pitchPos(P, Math.min(u, 1.12), bv); if (u > 1) { bv.z = (u - 1) * 14; bv.x = P.x; bv.y = P.y - (u - 1) * .4; } Stage.setBall(bv);
          if (Opt.easy && u > see * .7 && !jm) { const k = 1 - Math.exp(-dt * 7.5); s.pciP.x += (goal.x - s.pciP.x) * k; s.pciP.y += (goal.y - s.pciP.y) * k; } HUD.ring(u > see * .55 && Opt.diff < 3 ? P : null, u, r);
        }
        if (!sw || s.isBunt) { if (Input.stick(s.pciP, dt, 0, .79, .36, .46, Opt.easy && t > 0 && t / P.T > see * .7 ? goal : null)) jm = t > 0 ? 1 : 0; Input.aim(s.pciP, dt, Opt.easy); } HUD.pci(true, s.pciP, r, sw && sw.kind);
        const at = P.T; if (sw && !sw.ev && t >= Math.max(at, sw.t + .14)) { sw.ev = 1; const late = s.isBunt ? Math.max(0, sw.t + .14 - at) : sw.t + .14 - at; const F3 = fxOf(T, { kp: sw.kind === 'pow', kc: sw.kind === 'con' }, 3), c = contact({ dx: P.x - s.pciP.x, dy: P.y - s.pciP.y, dt: late, r: r * (1 + F3.r / 100), tw: tw * (1 + F3.tw / 100) * (1 + (late > 0 ? F.late : F.early) / 100), pow: Math.min(99, b.pow + ev) + Math.min(32, F.ev + F2.ev + F3.ev), kind: sw.kind, bh: b.bh, px: P.x }); c.late = late; if (c.res !== 'miss') return finish(c); }
        if (t > at + .17) finish(sw ? { res: 'miss', late: sw.t + .14 - at } : { res: 'take' });
      }; Loop.fns.add(f);
    });
    s.res = res; HUD.guessLock(false); HUD.ring(null); if (res === 'auto' || s.quit) { HUD.pci(false); HUD.zone(false); Stage.setBall(null); return 'auto'; } Stage.trailOn = false; HUD.mark(P, res.res === 'take' ? (inZone(P.x, P.y) ? 's' : 'b') : 'h');
    HUD.pinfo(P, res.late !== undefined ? res.late / tw : null); p.np = (p.np || 0) + 1; if (res.res === 'take' || res.res === 'miss') { Snd.mitt(); Stage.setBall(null); }
    if (res.res === 'take' && !s.derby && hitBody(P, b.bh)) { HUD.pci(false); HUD.zone(false); Snd.hit(200, .12, .8, 'lowpass'); await HUD.call('몸에 맞는 공', '1루로 걸어 나가요', 'good', 1); await brawl(s, 1); return { code: 'HBP' }; }
    if (res.res === 'take') { if (await absCall(s, P, 1)) { s.strikes++; if (s.strikes < 3) await HUD.call('스트라이크', '지켜본 공', 'bad', .55); } else { s.balls++; if (s.balls < 4) await HUD.call('볼', s.balls === 3 ? '좋은 눈이에요' : '', 'good', .5); } }
    else if (res.res === 'miss') { s.strikes++; if (s.strikes < 3) await HUD.call('헛스윙', Math.abs(res.late) > tw * .6 ? (res.late < 0 ? '너무 빨랐어요' : '너무 늦었어요') : '공과 배트가 어긋났어요', 'bad', .6); }
    else if (res.res === 'foul') { Snd.foul(); if (s.strikes < 2 || s.isBunt) s.strikes++; await s.foulFly(P, res); await HUD.call('파울', '', '', .3); s.batCam(true); }
    else { HUD.pci(false); HUD.zone(false); return s.inPlay(res, P, true); } Stage.setBall(null); HUD.pci(false); return null;
  }
  async foulFly(P, r) { const v = V3(Math.sin((r.spray || 60) / 57) * 26, 14, r.tip ? 22 : -12), b = Stage.ball.position; let t = 0; Stage.startTrail('#fff', .3); await new Promise(ok => { const f = dt => { t += dt; v.y -= 9.8 * dt; b.addScaledVector(v, dt); if (t > .7) { Loop.fns.delete(f); ok(); } }; Loop.fns.add(f); }); Stage.trailOn = false; Stage.setBall(null); }

  /* ── 타구 ── */
  async inPlay(c, P, mine) {
    const s = this, park = (s.home ? s.my : s.opp).park, spd = s.hitter.spd, ball = (mine && !s.isBunt ? myBall(c, park, clamp(P.y, .4, 1.3)) : flyBall(c.ev, c.la, c.spray, park, clamp(P.y, .4, 1.3))), bunt = ball.bunt = !!(mine && s.isBunt), def = s.myBat ? 60 : 60 + (s.me.fld ? 0 : 0), R = judge(ball, park, s.st, spd, def); s.lastBall = mine ? ball : null; if (mine) s.paB = ball; if (!mine && !s.derby && s.pitcher.me && Opt.fld && R.p && R.p.k === 0 && !R.p.air && R.p.t > .5) { Snd.bat(c.q); s.fresh = false; return s.fieldBall(ball, 0, R.p); } if (mine && !s.derby && !R.gr && R.p && R.p.k > 5 && '1B2B3B'.includes(R.code)) return wallAsk(s, ball, park, await s.runPlay(c, P, R, ball)); const hr = R.code === 'HR'; let good = 'HR1B2B3BE'.includes(R.code), nice = good === mine;
    if (!mine) Object.values(Stage.people).forEach(p => p.root.visible = true); R.real = R.code; if (s.derby) R.code = hr ? 'HR' : 'FO'; HUD.mode('play', s); Snd.bat(c.q); if (hr && mine) sxHr(s, ball); if (c.perfect || hr) { Stage.shake = .14; Stage.slow = .18; const h = Stage.ball.position; Stage.pts.material.size = .16; Stage.burst(h.x, h.y, h.z, 22, ['#fff', '#ffe9a8', '#ffb84d'], 5, .5, -2); HUD.flash(); await wait(.32); Stage.slow = 1; }
    const spec = ball.dist; HUD.stat(c, ball, mine); Stage.inset = 0; Stage.startTrail(c.perfect ? '#ffd257' : '#ffffff', .75); const bt = Stage.people.b; if (!mine) { bt.play(swingClip(P.y, 0, bt.fb), .55); bt.anim.t = .26; } const near = hr && mine;
    // 카메라: 홈 뒤 높은 곳에서 타구를 따라간다
    const po = Stage.cam.aspect < .8; Stage.view([0, near ? 6 : 10, near ? 12 : 17], [0, 1, -20], po ? 62 : 46, true); const b = Stage.ball.position; let t = 0, k = 0; const pl = R.p, who = pl && Stage.people['d' + pl.k], end = hr ? ball.n * STEP : pl.t, total = hr ? Math.min(5.4, end) : end + (pl.air ? .35 : R.to || R.code === 'DP' ? 1.5 : 1.1);
    const start = who && { x: who.root.position.x, z: who.root.position.z }; if (who) { const need = Math.max(.3, pl.need); who.go = need; }
    let taps = 0; const dash = mine && !s.derby && R.code === 'GO'; if (dash) { HUD.dash(() => { taps++; }); Input.on = () => { taps++; }; }
    chantOff(); Song.stop(.7); if (hr) Snd.cheer(s.myBat ? 1 : s.home ? .3 : .8); else if (c.ev > 145 && c.la > 15) Snd.cheer(.55); if (hr && mine && !s.derby) HUD.flip(s);
    // 야수 백업 움직임
    const others = [2, 3, 4, 5].filter(i => !pl || pl.k !== i).map(i => ({ i, p: Stage.people['d' + i], to: i === 2 ? BASES[1] : i === 4 ? BASES[3] : (i === 3) === (c.spray < 0) ? BASES[2] : null })).filter(o => o.to && o.p);
    others.forEach(o => { o.f = [o.p.root.position.x, o.p.root.position.z]; o.p.play(RUNCLIP, .5, { loop: true }); o.p.root.rotation.y = Math.atan2(o.to[0] - o.f[0], o.to[1] - o.f[1]); });
    const rn = []; const run = (key, from, to, delay = 0) => { const p = Stage.people[key]; if (p) rn.push({ p, from, to, delay, key }); };
    const sim = { outs: s.st.outs, bases: [...s.st.bases] }; const pre = [...s.st.bases], tmpS = { outs: s.st.outs, bases: sim.bases }; const nb = R.gr ? 2 : { '1B': 1, '2B': 2, '3B': 3, HR: 4, E: 1, GO: 1, DP: 1, FO: 1 }[R.code];
    if (!s.derby) { run('b', 0, nb, hr ? mine && !Opt.fast ? 2.2 : .9 : .45); pre.forEach((r, i) => { if (r) run('r' + i, i + 1, Math.min(4, i + 1 + (R.code === 'FO' ? 0 : nb)), .1); }); }
    const path = (from, d) => { const L = 27.43, i = Math.floor(d / L), f = d / L - i, A = BASES[(from + i) % 4], B = BASES[(from + i + 1) % 4]; return [A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f, Math.atan2(B[0] - A[0], B[1] - A[1])]; };
    let caught = false, thrown = 0, tb = null; await new Promise(ok => {
      const f = dt => {
        if (s.paused) return; t += dt; const i = Math.min(ball.n - 1, t / STEP), a = Math.floor(i), e = Math.min(ball.n - 1, a + 1), u = i - a, q = ball.pts; if (!caught) { b.set(lerp(q[a * 3], q[e * 3], u), lerp(q[a * 3 + 1], q[e * 3 + 1], u) + .02, lerp(q[a * 3 + 2], q[e * 3 + 2], u)); if (P.x && t < .3) { b.x += P.x * (1 - t / .3); } }
        if (a >= ball.land && !k && !hr) { k = 1; Stage.dust(b.x, b.z); } if (a >= ball.wall && ball.wall > 0 && k < 2 && !hr) { k = 2; Snd.hit(300, .15, .5, 'lowpass'); }
        if (who && !caught) { const need = who.go, z = clamp((t - .28) / Math.max(.2, need - .28), 0, 1); who.root.position.x = lerp(start.x, pl.x, z); who.root.position.z = lerp(start.z, pl.z + .25, z); if (z > 0 && z < 1) { if (!who.anim || who.anim.clip !== RUNCLIP) who.play(RUNCLIP, .46, { loop: true }); who.root.rotation.y = Math.atan2(pl.x - start.x, pl.z - start.z); } else if (z >= 1) { who.root.rotation.y = Math.atan2(-pl.x, -pl.z); if (!who.done && t > pl.t - .3) { who.done = 1; who.play(pl.air && pl.y > 1.2 ? CATCHCLIP : SCOOPCLIP, .45); } else if (!who.done) { who.anim = null; who.idle = POSE.ready; } } }
        others.forEach(o => { const z = clamp((t - .3) / 1.5, 0, 1); o.p.root.position.x = lerp(o.f[0], o.to[0] * .96, z); o.p.root.position.z = lerp(o.f[1], o.to[1] - .3, z); if (z >= 1 && o.p.anim && o.p.anim.loop) { o.p.anim = null; o.p.idle = POSE.ready; o.p.root.rotation.y = Math.atan2(b.x - o.to[0], b.z - o.to[1]); } });
        if (who && t >= pl.t && !caught) { caught = true; Snd.mitt(.6); Stage.trailOn = false; tb = { x: b.x, y: b.y, z: b.z }; who.done = 0; }
        if (caught && !pl.air) { const to = R.code === 'DP' ? (thrown < 2 ? 2 : 1) : R.to || (R.code === '1B' || R.code === 'E' ? 2 : 3), tm = t - pl.t - .3; if (tm > 0) { if (!thrown) { thrown = 1; who.play(THROWCLIP, .55); who.root.rotation.y = Math.atan2(BASES[to][0] - pl.x, BASES[to][1] - pl.z); } const B = BASES[to], dd = Math.hypot(B[0] - tb.x, B[1] - tb.z), z = clamp((tm - (thrown === 1 ? .22 : 0)) / Math.max(.25, dd / 38), 0, 1); b.set(lerp(tb.x, B[0], z), lerp(1.6, 1.3, z) + Math.sin(z * Math.PI) * dd * .035, lerp(tb.z, B[1], z)); if (z >= 1 && R.code === 'DP' && thrown === 1) { thrown = 2; tb = { x: b.x, z: b.z }; pl.t = t - .42; Snd.mitt(.5); } else if (z >= 1 && thrown < 3) { thrown = 3; Snd.mitt(.5); } } }
        rn.forEach(r => { if (r.p.fz > 0 && t < r.delay + .1) { r.p.fz -= dt; r.delay += dt; return; } const tm = t - r.delay; if (tm < 0) return; if (r.key === 'b' && !r.g) { r.g = 1; if (r.p.bat && !Stage.batFly) { const o = r.p; o.bat.visible = false; o.bat = null; } } const max = (r.to - r.from) * 27.43, v = hr ? 6.2 : 7.1 + (spd - 55) * .02, d = Math.min(max, Math.max(0, tm * v - 1)); const [x, z, ry] = path(r.from, d); if (d < max) { if (!r.p.anim || r.p.anim.clip !== RUNCLIP) r.p.play(RUNCLIP, hr ? .6 : .44, { loop: true }); r.p.root.rotation.y = ry; r.p.root.position.set(x, 0, z); } else if (max > 0 && r.p.anim && r.p.anim.loop) { r.p.anim = null; r.p.idle = POSE.stand; if (r.to === 4) r.p.root.visible = false; } });
        const far = Math.hypot(b.x, b.z), cx = b.x * .3, hi = near ? 7 : 9 + far * .05; Stage.camT.p.set(cx, hr ? 7 + far * .06 : hi, (near ? 13 : 15) - far * (hr ? .42 : .5)); Stage.camT.l.set(b.x, Math.max(1, b.y * .92), b.z); Stage.camT.f = (po ? 58 : 42) - Math.min(18, far * .17); Stage.k = 5;
        const fb = hr && mine && Stage.people.b, on = fb && fb.fz > 0; if (on) { const x = fb.root.position.x, bh = s.hitter.bh; Stage.view([x + bh * 1.5, 1, -4.1], [x, 1.55, 0], po ? 60 : 44, !s.fcut); s.fcut = 1; } else if (s.fcut) { s.fcut = 0; const T = Stage.camT; Stage.cam.position.copy(T.p); Stage.look.copy(T.l); Stage.cam.fov = T.f; }
        if (hr && a >= ball.land - 6 && !s.fw) { s.fw = 1; if (s.home === s.myBat || s.derby) Stage.fireworks([s.my.c1, s.my.c2], s.derby ? 2 : 7); Stage.boardMsg('홈런!', s.hitter.name, `${Math.round(ball.dist)}m`); }
        if (hr) HUD.dist(Math.min(ball.dist, far)); if (t >= total) { Loop.fns.delete(f); ok(); }
      }; Loop.fns.add(f);
    }); s.fw = 0; Stage.trailOn = false; HUD.dist(null); if (dash) { Input.on = null; HUD.dash(null); const mg = Math.min(.5, taps * .035 + (spd - 55) * .004) - R.gap; if (await closeCall(s, { safe: mg > 0, m: mg * 2.5, base: 1, me: true })) { R.code = '1B'; R.infield = true; good = nice = true; } } const names = hitName(s, R, c, ball);
    const name = R.code === 'FO' ? (s.isBunt && mine ? '번트 뜬공' : c.la > 48 ? '높이 뜬 공' : R.p && toWall(R.p, park) < 5 ? '담장 앞에서 잡혔어요' : ball.dist > 85 ? '깊은 외야 뜬공' : c.la < 16 ? '직선타 아웃' : '뜬공 아웃') : bunt && R.code === 'GO' && s.st.outs < 2 && s.st.bases.some(Boolean) ? '희생번트' : names || REST[R.code]; if (s.drill && !hr) { const h = '1B2B3B'.includes(R.real); await HUD.call(h ? '안타성 타구' : '잡히는 타구', `${Math.round(c.ev)}km, ${Math.round(ball.dist)}m`, h ? 'good' : '', .5); } const sub = dash && R.infield ? '전력질주로 만든 안타' : hr ? `비거리 ${Math.round(ball.dist)}m` : pl && !good ? POSK[pl.k] + (R.code === 'DP' ? ' 병살 처리' : ' 처리') : c.perfect && good ? '완벽한 타격!' : '';
    if (good) Snd.cheer(hr ? .9 : .5); if (!s.drill || hr) await HUD.call(hr && s.derby ? '홈런!' : hr ? names + '!' : name, sub, s.derby ? (hr ? 'good' : '') : nice ? 'good' : 'bad', hr ? (s.derby ? .7 : 1.6) : s.derby ? .3 : .95);
    const rv = hr ? await hrReview(s, ball, park, mine) : ''; if (s.quit) return null; if (rv) { // 판정이 뒤집혔다
      HUD.endFlip(); Stage.setBall(null); dropBat(); if (rv === '2B') { s.fresh = false; if (mine) await s.cycle('2B'); return { code: '2B', real: '2B', deep: true, c, ball, label: '담장을 맞힌 2루타' }; }
      if (s.strikes < 2) s.strikes++; s.dressField(); s.dressBatter(); HUD.mode(mine ? 'bat' : 'pit', s); HUD.bug(s); if (mine) { Stage.people.d1.root.visible = Stage.people.ump.root.visible = false; s.batCam(true); } else { for (const i of [3, 5]) if (Stage.people['d' + i]) Stage.people['d' + i].root.visible = false; s.pitCam(true); } return null;
    }
    HUD.endFlip(); if (hr && mine && !s.derby) reelHr(s, ball, P, names); if (mine && !s.derby && good && R.code !== 'E') docHit(s, ball, P, names, R.code); if (hr && mine && !s.derby) await replay(s, ball, P, s.hitter.bh, c); Stage.setBall(null); Stage.batFly && (Stage.scene.remove(Stage.batFly.m), Stage.batFly = null); s.fresh = !!s.derby; if (!s.derby && mine === false) s.fresh = false; if (s.derby) { for (const i of [2, 3, 4, 5, 6, 7, 8]) { const p = Stage.people['d' + i]; if (p) { p.root.position.set(DEF[i][1], 0, DEF[i][2]); p.root.rotation.y = Math.atan2(-DEF[i][1], -DEF[i][2]); p.anim = null; p.idle = POSE.ready; p.done = 0; } } s.dressBatter(); }
    if (mine && !s.derby && good) await s.cycle(R.code); return { code: R.code, real: R.real, deep: R.deep, c, ball, label: names, o: bunt && R.code === 'GO' && s.st.bases.some(Boolean) && s.st.outs < 2 ? { sac: true } : undefined };
  }

  /* ── 도루 ── */
  async steal() {
    const s = this; if (s.st.outs >= 3 || !s.st.bases[0] || !s.st.bases[0].me || s.st.bases[1] || s.walkoff() || s.me.spd < 45) return; const sg = snSteal(s), go = await HUD.ask(sg === 'go' ? '감독 사인: 도루' : sg ? '감독 사인: 멈춤' : '도루 하시겠어요?', `${sg === 'go' ? '감독이 뛰라는 사인을 냈어요. ' : sg ? '감독은 1루에 머물라고 해요. ' : ''}주루 ${s.me.spd}. 투수가 발을 드는 순간 출발해야 해요.`, ['도루 시도', '안전하게']); if (s.quit) return; if (go !== 0) return snStole(s, sg);
    s.dressField(); s.fresh = true; Stage.inset = 0; Stage.view([26, 3.4, -14], [6, 1, -29], Stage.cam.aspect < .8 ? 52 : 38, true); const r = Stage.people.r0, p = Stage.people.d0; let t = 0, sig = rand(1.2, 3), hit = null, thrown = false; HUD.mode('steal', s); HUD.tip('투수의 발이 뜨면 바로 탭 / 스페이스'); Input.tapMode = true;
    const ms = await new Promise(ok => { Input.on = () => { if (hit === null) hit = t - sig; }; const f = dt => { t += dt; if (t > sig && !thrown) { thrown = true; p.play(pitchClip(p.fp), 1.4, { next: POSE.ready }); HUD.signal(true); } if (hit !== null || t > sig + .9) { Loop.fns.delete(f); ok(hit === null ? .9 : hit); } }; Loop.fns.add(f); }); Input.on = null; Input.tapMode = false; HUD.signal(false);
    const win = (.3 + (s.me.spd - 50) * .0065) * (1 + fxOf(s.tr, s.onNow(), 1).stl / 100) * [1.35, 1.1, 1, .88][Opt.diff], ok0 = ms >= 0 && ms < win; let okk = ok0, u = 0; const [x0, z0] = [r.root.position.x, r.root.position.z]; r.play(RUNCLIP, .4, { loop: true }); r.root.rotation.y = Math.atan2(BASES[2][0] - x0, BASES[2][1] - z0);
    if (ms < 0) { Snd.no(); await HUD.call('견제사', '너무 일찍 뛰었어요', 'bad', 1); } else { await new Promise(ok => { const f = dt => { u += dt / 1.7; const k = Math.min(1, u); r.root.position.set(lerp(x0, 0, k), 0, lerp(z0, -38.8, k)); Stage.camT.l.set(r.root.position.x, 1, r.root.position.z); if (k >= 1) { Loop.fns.delete(f); ok(); } }; Loop.fns.add(f); }); Stage.dust(0, -38.5); Snd.mitt(); okk = await closeCall(s, { safe: ok0, m: (win - ms) * 1.8, base: 2, me: true }); if (okk) Snd.cheer(.6); else Snd.no(); await HUD.call(okk ? '세이프!' : '아웃', okk ? '도루 성공' : `출발이 ${Math.round(ms * 1000)}ms 늦었어요`, okk ? 'good' : 'bad', 1); }
    if (okk) { s.st.bases[1] = s.st.bases[0]; s.R.bat.sb++; } else { s.st.outs++; s.R.bat.cs++; } s.st.bases[0] = null; HUD.mode(null); s.runners(); HUD.bug(s); snStole(s, sg, 1, okk);
  }

  /* ── 투구 ── */
  pitCam(snap) { Stage.inset = HUD.inset(); Stage.view([-1.6, 7.4, -62], [0, .86, 0], Stage.fitF(1.25, 62, innerHeight < 480 ? 3.3 : 4.5), snap); }
  async pitPA() {
    const s = this, b = s.hitter, me = s.me; if (!s.wkp) { s.wkp = 1; await walkUp(s, true); if (s.quit || s.auto) return 'auto'; } planOff(s); s.pkN = s.pkC = s.goN = 0; HUD.o.hz = hotOf(b); HUD.mode('pit', s); s.pitCam(true); HUD.matchup(s); Stage.people.d1.root.visible = Stage.people.ump.root.visible = true; for (const i of [3, 5]) if (Stage.people['d' + i]) Stage.people['d' + i].root.visible = false; let res = null; s.last2 = null; s.same = 0; s.aimP = s.aimP || { x: 0, y: .6 }; if (b.rival) await rivalFace(s, 1); else if (b.star) await starFace(s, 1); else await wait(.35); await chaseIn(s, true); if (await moundVisit(s) === 'out' || s.quit) return 'auto';
    while (!res) { Stage.boardMsg(`${s.balls} - ${s.strikes}`, `투수 ${me.name}`, `${s.R.pit.k}탈삼진 · 투구 ${s.R.pit.np}`); const r = await s.throwOne(b, me); if (s.quit || r === 'auto') return r || {}; HUD.bug(s); if (r) res = r; else if (s.strikes >= 3) { res = { code: 'K' }; sxK(); reelK(s); Snd.cheer(.7); Stage.boardMsg('삼진!', me.name, `오늘 ${s.R.pit.k + 1}개째`); await HUD.call('삼진!', s.lastLook ? '꼼짝 못 했어요' : '헛스윙 삼진', 'good', 1); } else if (s.balls >= 4) { res = { code: 'BB' }; await HUD.call('볼넷', '', 'bad', .8); } if (!res) { await runnerGo(s); if (s.quit || s.st.outs > 2) return 'auto'; } }
    HUD.mode(null); return res;
  }
  async throwOne(b, me) {
    const s = this, T = s.tr, bt = Stage.people.b, pt = Stage.people.d0, bv = Stage.ball.position; bt.idle = bt.stn; bt.anim = null; bt.ld = 0; pt.idle = pt.stn; pt.anim = null; ckGo(s); s.mph = 0; HUD.zone(true); s.sel = Math.min(s.sel || 0, me.ars.length - 1); mindPit(s); rollLead(s); signNew(s, b, me); HUD.pitchBtns(s); Input.onSg = y => signAns(s, y); HUD.fx(s); HUD.tip(joyOn() ? '조이스틱으로 조준한 뒤 투구' : touch ? '구종을 고르고, 끌어서 조준한 뒤 투구' : '숫자키로 구종, 마우스로 조준, 클릭 또는 스페이스로 투구');
    const now = s.onNow(), FT = (type, P) => fxOf(T, { ...now, ff: PITCH[type].g === 'f', brk: PITCH[type].g !== 'f', ...(P && onPitch(P, b.bh)) }), F0 = fxOf(T, now, 1), ctlOf = () => Math.min(105, prOf(me, me.ars[s.sel]).c + FT(me.ars[s.sel]).ctl + s.form * 2), tired = Math.max(0, (35 - s.en) / 35), ner = s.risp ? Math.max(0, (60 - me.men) * .004) * (1 - F0.ner / 100) : 0, halfOf = () => (.05 + (ctlOf() - 50) * .0009) * (1 + FT(me.ars[s.sel]).half / 100) * (1 - tired * .3), P0 = { at: .2, half: halfOf() };
    const m = await new Promise(ok => { // 게이지: 0→1→0. 첫 탭 시작, 두번째 힘, 세번째 제구
      let ph = 0, v = 0, dir = 1, pw = .9, done = false; const sp = 1 / D().me * (1 + ner * 2 + tired * .1); const fin = x => { if (done) return; done = true; Loop.fns.delete(f); Input.on = null; Input.onNum = null; Input.onSg = null; HUD.meter(null); ok(x); }; s.abort = v => fin(v); s.pickGo = () => { if (!ph && !s.paused && canPick(s)) fin('pick'); };
      Input.onNum = i => { if (!ph && i < me.ars.length) { s.sel = i; HUD.pitchBtns(s); } }; Input.tapMode = false;
      const press = () => { if (s.paused) return; if (ph === 0) { s.sgB = signOn(s); P0.half = halfOf() * (s.sgB ? 1.15 : 1); ph = Opt.easy ? 2 : 1; v = Opt.easy ? 1 : 0; dir = Opt.easy ? -1 : 1; pw = .92; Snd.tap(); Input.tapMode = true; HUD.locked(true); pt.play(pitchClip(pt.fp), 1.4, { next: POSE.ready }); pt.anim.t = 0; pt.hold = true; } else if (ph === 1) { pw = v; ph = 2; Snd.tap(); if (dir > 0) dir = -1; } else if (ph === 2 && dir < 0 && v < .62) fin({ pw, acc: v - P0.at }); };
      Input.on = k => { if (ph === 0 && Input.isT && k === 'tap' && !HUD.btnFire) return; press(); }; s.press = () => { HUD.btnFire = true; press(); HUD.btnFire = false; };
      const f = dt => { if (s.paused) return; if (ph === 0) { s.mph = 0; Input.stick(s.aimP, dt, 0, .79, .44, .56); Input.aim(s.aimP, dt, signHeld(s)); HUD.aim(s.aimP, me, s); return; } HUD.aim(s.aimP, me, s); v += dir * dt * sp * 1.12 * (ph === 2 ? .82 : 1); if (v >= 1) { v = 1; dir = -1; if (ph === 1) { ph = 2; pw = 1; } } if (pt.anim) pt.anim.t = Math.min(pt.anim.t, ph === 1 ? .5 * 1.4 * v : .98 - .5 * v); s.mv = v; s.mph = ph; HUD.meter({ v, ph, pw, ...P0, easy: Opt.easy }); if (v <= 0) fin({ pw, acc: -.2 }); }; Loop.fns.add(f);
    }); s.pickGo = null; HUD.locked(false); Input.tapMode = false; if (m === 'pick') { await pickoff(s); return s.quit || s.st.outs > 2 ? 'auto' : null; } if (m === 'auto' || s.quit) { HUD.aim(null); HUD.zone(false); return 'auto'; }
    const type = me.ars[s.sel], hot = m.pw > .965 ? (m.pw - .965) * 1.6 : 0, ctl = ctlOf(), u = prOf(me, type), off = Math.max(0, Math.abs(m.acc) - P0.half) * 1.55 + hot, a = rand(6.283), ns = .035 + (70 - ctl) * .0007 + tired * .06 + ner, perf = Math.abs(m.acc) <= P0.half; const P = makePitch(type, clamp(s.aimP.x + Math.cos(a) * off + gauss() * ns * (perf ? .55 : 1), -.8, .8), clamp(s.aimP.y + Math.sin(a) * off * .9 + gauss() * ns * (perf ? .55 : 1), .06, 1.75), { vel: u.v - tired * 14 + s.form, brk: Math.min(99, u.m * (1 + FT(type).mv / 100)), hand: me.hand, fp: pitForm(me) }, 1);
    P.kmh = P.kmh * (.93 + .07 * clamp(m.pw / .92, 0, 1.04)) + FT(type).kmh; const G = FT(type, P); P.T = 16.9 / (P.kmh / 3.6) * 1.25; const cat = Stage.people.d1; s.useArm(1); s.R.pit.np++;
    s.same = s.last2 && s.last2.type === type ? s.same + 1 : 1; const op = { ...b, con: b.con + D().cpu + tired * 10 - (perf ? 4 : 0) - (me.h9 - 60) * .4 - G.hit, eye: b.eye + D().cpu - (me.bb9 - 60) * .6 - G.ch, pow: b.pow + D().cpu * .5 - (me.hr9 - 60) * .4 - G.hr }; s.perf = perf; op.con += mindGain(s, type); mindAdd(s, type); const hz = hotOf(b)[cellOf(P.x, P.y)] || 0; if (hz) { op.con += hz * 9; op.pow += hz * 9; } const dec = s.drill ? null : aiSwing(op, P, { balls: s.balls, strikes: s.strikes, last: s.last2, same: s.same }, { kt: G.kt, wh: G.wh, gb: G.gb, k9: me.k9 }); s.last2 = P; HUD.aim(null);
    let c = dec ? contact(dec) : null, t = 0, swung = false; const wn = Math.max(0, .98 - (pt.anim ? pt.anim.t : .98)); if (pt.anim) await wait(wn); Stage.startTrail(PITCH[type].c, .8);
    await new Promise(ok => { const f = dt => { if (s.paused) return; t += dt; bt.ld = swung ? 0 : strideAt(t, P.T, bt.fb); const u = t / P.T; pitchPos(P, Math.min(1, u), bv); if (u > 1) bv.z = Math.min(.5, (u - 1) * 14); Stage.setBall(bv); if (dec && !swung && t > P.T - .15 + clamp(dec.dt, -.1, .1)) { swung = true; bt.play(swingClip(P.y + (c.res === 'miss' ? dec.dy : 0), 0, bt.fb), .55, { blend: .07, back: .3 }); bt.anim.t = .09; } if (t >= P.T + (c && c.res !== 'miss' ? 0 : .07)) { Loop.fns.delete(f); ok(); } }; Loop.fns.add(f); });
    Stage.trailOn = false; HUD.mark(P, !dec ? (inZone(P.x, P.y) ? 's' : 'b') : 'h'); HUD.pinfo(P, null, perf ? s.sgB ? '사인대로 완벽한 제구' : '완벽한 제구' : hot ? '힘이 너무 들어갔어요' : off > .12 ? '제구가 흔들렸어요' : ''); s.lastLook = !dec;
    if (!dec && !s.drill && hitBody(P, b.bh)) { HUD.zone(false); Snd.hit(200, .12, .8, 'lowpass'); Stage.setBall(null); await HUD.call('몸에 맞는 공', '몸쪽으로 너무 깊었어요', 'bad', 1); await brawl(s); return { code: 'HBP' }; }
    if (!dec) { Snd.mitt(1); if (await absCall(s, P, 0)) { s.strikes++; Snd.cheer(.2); if (s.strikes < 3) await HUD.call('스트라이크', '', 'good', .45); } else { s.balls++; if (s.balls < 4) await HUD.call('볼', '', 'bad', .4); } }
    else if (c.res === 'miss') { Snd.whiff(); Snd.mitt(1); s.strikes++; Snd.cheer(.25); if (s.strikes < 3) await HUD.call('헛스윙!', '', 'good', .5); }
    else if (c.res === 'foul') { Snd.foul(); if (s.strikes < 2) s.strikes++; await s.foulFly(P, c); await HUD.call('파울', '', '', .25); }
    else { HUD.zone(false); return s.inPlay(c, P, false); } await wait(.12); Stage.setBall(null); return null;
  }
}

/* ── 홈런 더비 ── */
class Derby extends Match {
  derbyPitch() { const P = makePitch('ff', gauss() * .09, .8 + gauss() * .1, { vel: 38, brk: 50, hand: 1 }, [1.75, 1.5, 1.3, 1.12][Opt.diff]); return P; }
  async run() {
    const s = this; s.derby = true; s.pitching = false; Stage.clear(); Stage.setPark(s.my, s.opp, 'night'); HUD.show(s); s.top = !s.home; s.idx[s.mySide] = s.slot; s.dressField(); s.dressBatter(); Snd.base = .09; Snd.crowd(.09); s.n = 12; s.hrs = 0; s.streak = 0; s.pts = 0; s.max = 0; s.pciP = { x: 0, y: .8 }; await HUD.toast('홈런 더비', '공 12개, 최대한 많이 넘기세요', 1.5);
    while (s.n > 0 && !s.quit) { HUD.derby(s); HUD.mode('bat', s); s.batCam(true); Stage.people.d1.root.visible = Stage.people.ump.root.visible = false; s.balls = s.strikes = 0; const r = await s.onePitch(s.me, s.ps[0], false); if (s.quit) return null; if (r === 'auto') break; s.n--; if (r && r.code === 'HR') { s.hrs++; s.streak++; const d = Math.round(r.ball.dist); s.max = Math.max(s.max, d); s.pts += d + (s.streak - 1) * 20; } else s.streak = 0; }
    HUD.derby(s); Input.on = null; Snd.base = .03; Snd.crowd(.03); HUD.hide(); return { hrs: s.hrs, pts: s.pts, max: s.max };
  }
}
