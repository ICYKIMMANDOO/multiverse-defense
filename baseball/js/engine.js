// 매직넘버 — 순수 계산 (투구 궤적, 타격 판정, 타구 물리, 수비, 주자 진루). 화면과 무관.
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
const rand = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const pick = a => a[Math.random() * a.length | 0], chance = p => Math.random() < p;
const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(6.2832 * Math.random());
function seeded(s) { // 문자열 시드 난수
  let h = 1779033703 ^ s.length;
  for (let i = 0; i < s.length; i++) { h = Math.imul(h ^ s.charCodeAt(i), 3432918353); h = h << 13 | h >>> 19; }
  return () => { h = h + 0x6D2B79F5 | 0; let t = Math.imul(h ^ h >>> 15, 1 | h); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
const ZONE = { w: .25, b: .5, t: 1.08 }; // 반폭(공 반지름 포함), 하단, 상단
const inZone = (x, y) => Math.abs(x) <= ZONE.w && y >= ZONE.b - .02 && y <= ZONE.t + .02;
const outBy = (x, y) => Math.hypot(Math.max(0, Math.abs(x) - ZONE.w), Math.max(0, ZONE.b - y, y - ZONE.t));
const BASES = [[0, 0], [19.4, -19.4], [0, -38.8], [-19.4, -19.4]]; // 홈, 1, 2, 3루 (x, z)

/* ── 투구 ── */
const topSpeed = vel => 124 + vel * .345; // 50→141, 70→148, 90→155
function makePitch(type, x, y, st, slow) { // st: {vel, brk, hand(1=우투)}
  const p = PITCH[type], kmh = kmhOf(st, type) + gauss() * 1.1, [bx, by] = moveOf(type, st);
  // 우투수: 공은 타자(포수) 시점 왼쪽(-x)에서 나온다
  return { type, x, y, kmh, bx, by, wb: p.wb || 0, arc: p.arc || 0, ph: rand(6.28), rel: relOf(st), T: 16.9 / (kmh / 3.6) * slow };
}
function pitchPos(P, u, o) {
  const r = P.rel, g = .62 * (P.T * 1) * u * (1 - u);
  o.x = r[0] + (P.x - P.bx - r[0]) * u + P.bx * u * u + (P.wb ? Math.sin(u * 9 + P.ph) * P.wb * Math.sin(u * Math.PI) : 0);
  o.y = r[1] + (P.y - P.by - r[1]) * u + P.by * u * u + g * .5 + (P.arc ? P.arc * 4 * u * (1 - u) : 0) + (P.wb ? Math.sin(u * 7 + P.ph * 2) * P.wb * .7 * Math.sin(u * Math.PI) : 0);
  o.z = r[2] * (1 - u); return o;
}
/* ── 타격 판정 ── */
const SWING = { con: { r: 1.28, tw: 1.18, ev: -13, la: -3 }, nor: { r: 1, tw: 1, ev: 0, la: 0 }, pow: { r: .72, tw: .84, ev: 11, la: 6 }, bunt: { r: 1.6, tw: 1.7, ev: 0, la: 0 } };
const pciR = con => .115 + con * .00095; // 50→.162, 90→.2
// dt: + 늦음, dx/dy: 공 - 타격포인트, bh: 타자 손(1=우타)
function contact({ dx, dy, dt, r, tw, pow, kind, bh, px, gb }) {
  const s = SWING[kind], n = Math.hypot(dx, dy * 1.05) / (r * s.r), t = dt / (tw * s.tw);
  if (Math.abs(t) > 1 || n > 1.12) return { res: 'miss', n, t };
  if (n > 1) return { res: 'foul', tip: true, n, t };
  if (kind === 'bunt') { const pop = n > .75 && chance(.45), fl = chance(.16 + n * .22); const sp = gauss() * 20 + px * 30; return { res: fl || Math.abs(sp) > 45 ? 'foul' : 'fair', n, t, q: .3, ev: pop ? rand(42, 58) : rand(26, 48), la: pop ? rand(45, 62) : rand(-22, -4), spray: fl ? Math.sign(sp || 1) * rand(50, 75) : sp }; }
  const q = clamp((1 - n * n * .7) * (1 - t * t * .5), 0, 1), perfect = n < .34 && Math.abs(t) < .24;
  const ev = 84 + (perfect ? 1.05 : q) * (73 + pow * .3) + s.ev + gauss() * 3;
  let la = 13 + dy / (r * s.r) * 31 + s.la + gauss() * (3 + 9 * (1 - q)) - (gb || 0) * .6;
  let spray = t * 43 * bh + px * 18 + gauss() * (3 + 11 * (1 - q)); // 우타: 빠르면 왼쪽(-)
  if (perfect) la = clamp(la, 12, 33);
  if (chance((1 - q) * .42)) return { res: 'foul', n, t, q, ev, la, spray: Math.sign(spray || 1) * rand(50, 80) };
  return { res: Math.abs(spray) > 45 ? 'foul' : 'fair', n, t, q, perfect, ev, la, spray };
}
/* ── 타구 물리 ── */
const fence = (park, deg) => { const a = Math.min(1, Math.abs(deg) / 45), e = deg < 0 ? park[0] : park[2]; return e + (park[1] - e) * Math.sin((1 - a) * Math.PI / 2) - (park.al || 0) * Math.sin(a * Math.PI); };
const wallH = (park, deg) => { const s = park.hs && park.hs.find(s => deg >= s[0] && deg <= s[1]); return s ? s[2] : park[3]; }; // 각도마다 다른 담장 높이
const STEP = 1 / 60;
const Air = { x: 0, z: 0, d: 1, k: '', v: 0 }; // 바람(m/s)과 공기 저항. 경기 시작 때 정한다
function flyBall(ev, la, spray, park, y0 = .9) {
  const v = ev / 3.6, a = la * Math.PI / 180, s = spray * Math.PI / 180;
  let x = 0, y = y0, z = 0, vx = Math.cos(a) * Math.sin(s) * v, vz = -Math.cos(a) * Math.cos(s) * v, vy = Math.sin(a) * v;
  const pts = [], lift = la > 8 ? .0024 : .0004; let land = -1, hr = false, wall = -1, gr = false, maxY = y, dist = 0, bounces = 0;
  for (let i = 0; i < 60 * 9; i++) {
    pts.push(x, y, z);
    const sp = Math.hypot(vx, vy, vz), h = Math.hypot(vx, vz) || 1e-6;
    if (y > .05 || vy > .3) {
      const d = .0052 * sp * Air.d, L = lift * sp * Math.exp(-i * STEP / 5);
      vx += (d * (Air.x - vx) - L * vy * vx / h) * STEP; vz += (d * (Air.z - vz) - L * vy * vz / h) * STEP; vy += (-9.8 - d * vy + L * h) * STEP;
    } else { const k = Math.exp(-.62 * STEP); vx *= k; vz *= k; vy = 0; y = .04; }
    x += vx * STEP; y += vy * STEP; z += vz * STEP; maxY = Math.max(maxY, y);
    if (y <= .04 && vy < 0) {
      if (land < 0) { land = i; dist = Math.hypot(x, z); }
      if (hr) { for (let k = 0; k < 20; k++) pts.push(x, y, z); break; }
      y = .04; bounces++; vy = -vy * (bounces > 5 ? 0 : .42); vx *= .8; vz *= .8;
    }
    const R = Math.hypot(x, z), deg = Math.atan2(x, -z) * 57.2958;
    if (!hr && wall < 0 && Math.abs(deg) <= 45 && R >= fence(park, deg)) {
      if (y > wallH(park, deg)) { if (land < 0) hr = true; else { gr = true; wall = i; for (let k = 0; k < 14; k++) { x += vx * STEP; z += vz * STEP; y += vy * STEP; vy -= 9.8 * STEP; pts.push(x, Math.max(y, wallH(park, deg) - .5), z); } break; } }
      if (!hr) { wall = i; const ux = x / R, uz = z / R, dot = vx * ux + vz * uz; vx -= 1.45 * dot * ux; vz -= 1.45 * dot * uz; vx *= .6; vz *= .6; x -= ux * .4; z -= uz * .4; }
    }
    if (!hr && R > 190) break;
    if (y <= .05 && Math.hypot(vx, vz) < .4) break;
  }
  if (land < 0) { land = pts.length / 3 - 1; dist = Math.hypot(x, z); }
  return { pts, air: wall >= 0 ? Math.min(land, wall) : land, n: pts.length / 3, land, hr, gr, wall, maxY, dist, ev, la, spray };
}
// 내 타구: 평범한 깊은 뜬공이 너무 많이 나오지 않게 가끔은 더 뻗고 나머지는 덜 뻗게 흩는다
function myBall(c, park, y0) {
  let b = flyBall(c.ev, c.la, c.spray, park, y0); if (b.hr || b.gr) return b; const p = fieldPlay(b, park); if (!p.air || Math.hypot(p.x, p.z) < 86 || chance(.25)) return b;
if (chance(.07)) { c.ev *= 1.07; return flyBall(c.ev, c.la, c.spray, park, y0); }
  for (let i = 0; i < 5; i++) { const ev = c.ev * rand(.76, .9), la = c.la + rand(4, 20), q = flyBall(ev, la, c.spray, park, y0), r = fieldPlay(q, park); if (r.air && Math.hypot(r.x, r.z) < 86) { c.ev = ev; c.la = la; return q; } } return b;
}
const toWall = (p, park) => fence(park, Math.atan2(p.x, -p.z) * 57.3) - Math.hypot(p.x, p.z);
const DEF = [ // 포지션, x, z
  ['P', 0, -17], ['C', 0, 1.4], ['1B', 18.5, -26], ['2B', 9.5, -40], ['3B', -18.5, -26], ['SS', -9.5, -40], ['LF', -37, -76], ['CF', 0, -92], ['RF', 37, -76],
];
function fieldPlay(b, park, def = 60) {
  const sp0 = 5.7 + (def - 60) * .022;
  for (let i = 8; i < b.n; i += 2) {
    const x = b.pts[i * 3], y = b.pts[i * 3 + 1], z = b.pts[i * 3 + 2], t = i * STEP, air = i <= b.air; // 담장에 맞은 공은 땅에 안 닿았어도 잡아서 아웃이 아니다
   
    if (y > (air ? 2.5 : 1.5) || Math.hypot(x, z) > fence(park, Math.atan2(x, -z) * 57.3) - .3) continue;
    let best = null;
    for (let k = 0; k < 9; k++) {
      const d = DEF[k]; if (k === 1 && t < .8) continue;
      const of = k > 5, react = k === 0 ? .6 : of ? .62 : .38, reach = air ? .9 : k === 0 ? .5 : .75;
      const need = react + Math.max(0, Math.hypot(d[1] - x, d[2] - z) - reach) / (sp0 + (of ? .5 : 0));
      if (need <= t && (!best || need < best.need)) best = { k, need };
    }
    if (best) return { k: best.k, need: best.need, air, i, t, x, y, z, tight: t - best.need < .12 };
  }
  const i = b.n - 1; return { k: 7, need: 0, air: false, i, t: i * STEP + 1, x: b.pts[i * 3], y: 0, z: b.pts[i * 3 + 2] };
}
// 타구 → 결과 코드
function judge(b, park, st, spd = 55, def = 60) {
  if (b.hr) return { code: 'HR', b };
  if (b.gr) { const i = b.n - 1; return { code: '2B', gr: true, b, p: { k: b.spray < -15 ? 6 : b.spray > 15 ? 8 : 7, need: 9, air: false, i, t: i * STEP, x: b.pts[i * 3] * .93, y: 1, z: b.pts[i * 3 + 2] * .93 } }; }
  const p = fieldPlay(b, park, def); if (b.bunt && p) p.t += .6; const thr = i => .62 + Math.hypot(BASES[i][0] - p.x, BASES[i][1] - p.z) / 33;
  if (p.air) {
    if (p.tight && chance(.06)) return { code: 'E', b, p };
    return { code: 'FO', b, p, deep: Math.hypot(p.x, p.z) > 72 };
  }
  const t1 = 4.45 - (spd - 55) * .012, t2 = t1 + 3.95 - (spd - 55) * .01, t3 = t2 + 3.75 - (spd - 55) * .01;
  if (p.k <= 5) {
    if (chance(.022 - (def - 60) * .0006)) return { code: 'E', b, p };
    if (st.bases[0] && !st.go && !b.bunt && st.outs < 2 && p.t + thr(2) < 3.6 && p.t + thr(2) + 1.35 < t1 + .25) return { code: 'DP', b, p, to: 2 };
    if (p.t + thr(1) < t1) return { code: 'GO', b, p, to: 1, gap: t1 - p.t - thr(1) };
    return { code: '1B', b, p, infield: true };
  }
  if (p.t + thr(3) + .5 > t3 && chance(.75)) return { code: '3B', b, p };
  if (p.t + thr(2) - .15 > t2) return { code: '2B', b, p };
  return { code: '1B', b, p };
}
/* ── 주자 진루 ── st:{outs,bases:[1,2,3루]} → {runs, scored[], moves[]} */
// o: {out: 아웃된 주자의 출발 루, sac: 희생번트, batOut: 타자 주자가 다음 루에서 아웃}
function advance(st, code, who, deep, o = {}) {
  const B = st.bases, sc = [], mv = [], [a, b, c] = B; let outs = 0;
  const go = (r, from, to) => { if (!r) return; if (o.out === from) { mv.push({ r, from, to, out: true }); outs++; return; } mv.push({ r, from, to }); if (to > 3) sc.push(r); else B[to - 1] = r; };
  B[0] = B[1] = B[2] = null;
  if (code === 'BB' || code === 'HBP') {
    if (a && b && c) go(c, 3, 4); else if (c) B[2] = c;
    if (a && b) go(b, 2, 3); else if (b) B[1] = b;
    if (a) go(a, 1, 2); go(who, 0, 1);
  } else if (code === '1B' || code === 'E') {
    go(c, 3, 4); const s2 = b && o.out !== 1 && (o.r2 ?? chance(st.outs === 2 ? .82 : .6)); if (b) go(b, 2, s2 || o.out === 2 ? 4 : 3);
    if (a) go(a, 1, !B[2] && (st.go || o.out === 1 || (o.r2 === undefined && chance(.3))) ? 3 : 2); go(who, 0, 1);
  } else if (code === '2B') { go(c, 3, 4); go(b, 2, 4); if (a) go(a, 1, (st.go || (o.r1 ?? chance(st.outs === 2 ? .6 : .4))) ? 4 : 3); go(who, 0, 2); }
  else if (code === '3B') { go(c, 3, 4); go(b, 2, 4); go(a, 1, 4); go(who, 0, 3); }
  else if (code === 'FC') { go(c, 3, a && b || o.out === 3 || o.home ? 4 : 3); go(b, 2, a ? 3 : 2); go(a, 1, 2); go(who, 0, 1); }
  else if (code === 'HR' || code === 'IP') { go(c, 3, 4); go(b, 2, 4); go(a, 1, 4); go(who, 0, 4); }
  else if (code === 'K') { outs = 1; B[0] = a; B[1] = b; B[2] = c; }
  else if (code === 'FO') {
    outs = 1; B[0] = a; B[1] = b; B[2] = c;
    if (o.extra) { B[2] = null; outs = 2; mv.push({ r: c, from: 3, to: 4, out: true }); } else if (c && deep && st.outs < 2) { B[2] = null; go(c, 3, 4); code = 'SF'; if (b && chance(.4)) { B[1] = null; go(b, 2, 3); } }
  } else if (code === 'GO') {
    outs = 1; if (o.sac && st.outs < 2) { go(c, 3, 4); go(b, 2, 3); go(a, 1, 2); code = 'SH'; } else if (st.outs === 2) { B[0] = a; B[1] = b; B[2] = c; }
    else { if (c) chance(.55) ? go(c, 3, 4) : B[2] = c; if (b) !B[2] ? go(b, 2, 3) : B[1] = b; if (a) !B[1] ? go(a, 1, 2) : B[0] = a; }
  } else if (code === 'DP') { outs = 2; if (st.outs === 0) { if (c) go(c, 3, 4); if (b) go(b, 2, 3); } mv.push({ r: a, from: 1, to: 2, out: true }); }
  if (o.batOut) { const i = B.indexOf(who); if (i >= 0) B[i] = null; outs++; }
  if (code === 'FC' && st.outs + outs >= 3) sc.length = 0;
  st.outs += outs; return { runs: sc.length, scored: sc, moves: mv, outs, code };
}
/* ── 확률 시뮬 타석 ── */
function simPA(b, p, st) {
  const d = v => v - 60, P = (p.vel + p.brk) / 2, k9 = p.k9 ?? P, h9 = p.h9 ?? P, hr9 = p.hr9 ?? P, bb9 = p.bb9 ?? p.ctl, tired = p.tired || 0;
  const k = clamp(.19 - d(b.con) * .0031 - d(b.eye) * .0012 + d(P) * .0026 + d(k9) * .0016 - tired * .05, .05, .42);
  const bb = clamp(.084 + d(b.eye) * .002 - d(p.ctl) * .0014 - d(bb9) * .0008 + tired * .04, .02, .2);
  const hr = clamp(.027 + d(b.pow) * .0014 - d(P) * .0004 - d(hr9) * .0003 + tired * .015, .003, .1);
  let r = Math.random(); if ((r -= k) < 0) return 'K'; if ((r -= bb) < 0) return 'BB'; if ((r -= hr) < 0) return 'HR';
  const babip = clamp(.305 + d(b.con) * .0016 + d(b.spd) * .0007 - d(P) * .0007 - d(h9) * .0005 + tired * .03, .2, .42);
  if (chance(babip)) { const x = Math.random(); return x < clamp(.02 + d(b.spd) * .0008, .003, .06) ? '3B' : x < .22 + d(b.pow) * .002 ? '2B' : '1B'; }
  if (chance(.47)) return st.bases[0] && st.outs < 2 && chance(.38) ? 'DP' : 'GO';
  return 'FO';
}
/* ── AI 투수의 배합 ── */
function aiPitch(p, balls, strikes, slow, heat = 0, force) { // heat: 강타자 집중 견제 0~1
  const ars = p.ars, behind = balls - strikes, off = strikes === 2 ? .62 : behind >= 2 ? .2 : .42;
  const type = force || (chance(off) ? pick(ars.slice(1)) : ars[0]);
  const zone = chance(balls === 3 ? .68 : strikes === 2 ? .36 : behind > 0 ? .58 : .48 - heat * .08), side = chance(.5) ? 1 : -1;
  let x, y; if (zone) { x = side * rand(.02, .2); y = rand(.56, 1.02); } else { x = side * rand(.16, .5); y = PITCH[type].by < -.15 ? rand(.25, .52) : rand(.4, 1.25); }
  const e = .085 - (p.ctl - 50) * .0011; return makePitch(type, x + gauss() * e, clamp(y + gauss() * e, .12, 1.7), p, slow);
}
/* ── AI 타자의 스윙 결정 ── c:{balls,strikes,last(직전 투구),same(같은 구종 연속)} */
function aiSwing(b, P, c, tr = {}) {
  const o = outBy(P.x, P.y), brk = Math.hypot(P.bx, P.by) + (P.wb || 0) * 1.6, edge = clamp(Math.abs(P.x) / ZONE.w, 0, 1.2);
  let p = o === 0 ? .64 + c.strikes * .11 - (edge > .8 ? .1 : 0) : (.4 + brk * .3 + c.strikes * .1) * Math.exp(-o / .11) * (1 - (b.eye - 60) * .009);
  if (c.balls === 3 && c.strikes < 2) p *= .72; if (c.balls + c.strikes === 0) p *= .72;
  if (!chance(clamp(p, 0, .97))) return null;
  const dv = c.last ? P.kmh - c.last.kmh : 0, hot = Math.max(0, P.kmh - 141) * .0009;
  const kx = 1 + ((tr.k9 ?? 60) - 60) * (c.strikes === 2 ? .0035 : .0015); const sT = kx * (.05 + hot * 2 + (tr.kt || 0) * .0006) * (c.same > 1 ? .8 : 1) * (1 - (b.con - 60) * .004);
  const sL = kx * (.09 + brk * .1 + o * .28 + (tr.wh || 0) * .002) * (1 - (b.con - 60) * .006) * (c.same > 1 ? .85 : 1);
  return { dt: gauss() * sT + clamp(dv, -22, 22) * .0011, dx: gauss() * sL, dy: gauss() * sL + (P.by < -.2 ? -.02 : .01),
    r: .154, tw: .1, pow: b.pow, kind: c.strikes < 2 && b.pow > 66 && chance(.3) ? 'pow' : 'nor', bh: b.bh, px: P.x, gb: tr.gb };
}
if (typeof module !== 'undefined') module.exports = { contact, flyBall, judge, simPA, aiPitch, aiSwing, makePitch, advance, gauss, rand, inZone, pciR, clamp };
