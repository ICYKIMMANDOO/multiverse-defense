// 매직넘버 — 우천취소: 장마철에는 연달아 취소되고, 밀린 경기는 정규시즌 마지막에 몰아서 치른다
const RNP = { kbo: [.015, .04, .12], mlb: [.016, .02, .016] }, frMemo = {}; // 봄가을, 태풍철, 장마 사이사이의 취소 확률
function fronts(lg, y) { // 장마 전선이 머무는 날 [첫날, 마지막 날, 세기]
  if (lg !== 'kbo') return []; return frMemo[y] ||= (() => { const r = seeded('jangma' + y), o = []; let t = Date.UTC(y, 5, 22) + Math.floor(r() * 7) * DAY; for (let i = 0; i < 3 && t < Date.UTC(y, 6, 26); i++) { const n = 5 + Math.floor(r() * 4); o.push([t, t + (n - 1) * DAY, .78 + r() * .18]); t += (n + 5 + Math.floor(r() * 7)) * DAY; } return o; })();
}
const frontOn = (lg, y, t) => fronts(lg, y).find(f => t >= f[0] && t <= f[1]), jangma = t => { const d = new Date(t), m = d.getUTCMonth(), n = d.getUTCDate(); return m === 5 && n > 21 || m === 6 && n < 27; };
function rainHit(lg, y, t, home) { // 그날 그 구장의 경기가 비로 취소되는지. 돔구장은 취소가 없다
  if (DOME.includes(home)) return false; const f = frontOn(lg, y, t), m = dMon(t), P = RNP[lg]; return seeded('rain' + lg + t + home)() < (f ? f[2] : lg === 'kbo' && jangma(t) ? P[2] : m > 6 && m < 9 ? P[1] : P[0]);
}
/* 기록: S.rn = { y, q: [[주차, 몇 번째 날, 홈, 원정, 잔여 일정 번호]] } */
const rnOf = S => S.rn && S.rn.y === S.year ? S.rn : S.rn = { y: S.year, q: [] };
function mkDays(S) { // 정규 일정이 끝난 뒤 잔여 경기를 넣을 수 있는 날. 국제 대회와 가을야구 전까지
  const Z = seaPlan(S), t0 = Z.at(LG(S).weeks) + 6 * DAY; let t1 = Z.pt(0) - 2 * DAY; for (const e of evOf(S.nat)) if (e !== 'u18' && evIn(e, S.year)) { const t = Math.max(evT(e, S.year), dMon(evT(e, S.year)) < 10 && evT(e, S.year) > t0 - 14 * DAY ? t0 + DAY : 0); if (t > t0) t1 = Math.min(t1, t - DAY); }
  return Array.from({ length: clamp(Math.floor((t1 - t0) / DAY) + 1, 1, 12) }, (_, i) => t0 + i * DAY);
}
function rainWeek(S, wk = S.wk) { // 이번 주에 취소되는 리그 전체 경기. 새 날짜를 잡을 수 있을 때만 취소한다
  if (S.hs || S.guest || wk > LG(S).weeks) return []; const q = rnOf(S).q.filter(e => e[0] < wk), n = mkDays(S).length, busy = new Set(q.flatMap(e => [e[2] + e[4], e[3] + e[4]])), t0 = seaPlan(S).at(wk), o = [];
  for (let k = 0; k < 6; k++) for (const [a, b] of pairings({ lg: S.lg, year: S.year, wk, rw: S.rw }, k < 3 ? 0 : 1)) { if (!rainHit(S.lg, S.year, t0 + k * DAY, a) && !(rnOf(S).x === wk * 10 + k && (a === S.team || b === S.team))) continue; const cur = q.concat(o), nt = id => cur.filter(e => e[2] === id || e[3] === id).length, tw = (nt(a) > 2 || nt(b) > 2) && cur.find(e => e[2] === a && e[3] === b && cur.filter(x => x[4] === e[4] && x[2] === a).length === 1 && !cur.some((x, i) => Math.abs(x[4] - e[4]) === 1 && (x[2] === a || x[3] === a || x[2] === b || x[3] === b) && cur.some((z, j) => j !== i && z[4] === x[4] && z[2] === x[2]))); // 이틀 연속 더블헤더는 없다
        if (tw) { o.push([wk, k, a, b, tw[4]]); continue; } let s = 0; while (s < n && (busy.has(a + s) || busy.has(b + s))) s++; if (s === n) continue; busy.add(a + s); busy.add(b + s); o.push([wk, k, a, b, s]); } return o;
}
const rnMine = (S, L = rnOf(S).q) => L.filter(e => e[2] === S.team || e[3] === S.team).sort((a, b) => a[4] - b[4]), rnVs = (S, e) => ({ opp: e[2] === S.team ? e[3] : e[2], home: e[2] === S.team });
function mkChunks(S) { const M = rnMine(S), o = []; M.forEach((e, i) => { const c = o[o.length - 1]; if (!c || c.length > 5 || c.length === 5 && M[i + 1] && M[i + 1][4] === e[4]) o.push([e]); else c.push(e); }); return o; } // 여섯 경기씩 묶되 더블헤더는 나누지 않는다
const mkWeek = (S, wk = S.wk) => S.hs ? [] : mkChunks(S)[wk - LG(S).weeks - 1] || [], isMk = S => !S.hs && S.wk > LG(S).weeks;
const gDone = S => { const t = S.stand[S.team], n = t ? t[0] + t[1] + t[2] : 0; return n || Math.min(S.wk - 1, LG(S).weeks) * 6; }; // 지금까지 치른 경기 수
const wkName = S => isMk(S) ? '잔여 경기' : `${S.wk}주차 / ${LG(S).weeks}주`;
function nextPlay(S) { // 이번 주에 처음 열리는 우리 경기. 모두 취소되면 k가 -1
  if (S.hs || isMk(S)) return { ...nextOpp(S), k: 0, off: [] }; const L = rnMine(S, rainWeek(S)).sort((a, b) => a[1] - b[1]), off = new Set(L.map(e => e[1])); let k = 0; while (k < 6 && off.has(k)) k++; if (k > 5) return { ...nextOpp(S), k: -1, off: L }; const p = pairings(S, k < 3 ? 0 : 1).find(p => p.includes(S.team)); return { opp: p[0] === S.team ? p[1] : p[0], home: p[0] === S.team, k, off: L.filter(e => e[1] < k) };
}
function weekPlan(S) { // 한 주에 열리는 경기 [[날마다 [홈, 원정]]]와 우리 팀 줄
  if (!isMk(S)) { const L = rainWeek(S), off = new Set(L.map(e => e[1] + e[2])); rnOf(S).q = rnOf(S).q.filter(e => e[0] < S.wk).concat(L); return { off: rnMine(S, L).map(e => e[1]), days: Array.from({ length: 6 }, (_, k) => pairings(S, k < 3 ? 0 : 1).filter(p => !off.has(k + p[0]))) }; }
  const M = mkChunks(S), i = S.wk - LG(S).weeks - 1, end = c => c[c.length - 1][4], lo = i ? end(M[i - 1]) + 1 : 0, hi = M[i + 1] ? end(M[i]) : 99, D = []; rnOf(S).q.forEach(e => { if (e[4] >= lo && e[4] <= hi) (D[e[4] - lo] ||= []).push([e[2], e[3]]); }); return { off: [], mk: 1, days: Array.from(D, d => d || []) };
}
function rnFlush(S) { // 우리 팀에 잔여 경기가 없으면 다른 팀들의 잔여 경기만 치른다
  if (S.wk === LG(S).weeks && !rnMine(S).length) { const a = rnOf(S).q.map(e => [e[2], e[3]]); return a.length ? [a] : []; } return [];
}
const rnDate = (S, e) => mkDays(S)[e[4]] || mkDays(S).pop(), rnFind = (S, d) => rnMine(S).find(e => e[0] === d.wk && e[1] === d.k);
const mkCal = S => mkChunks(S).flatMap((c, i) => { let p = null; return c.map((e, k) => { const wk = LG(S).weeks + 1 + i, d = { t: rnDate(S, e), wk, k, ...rnVs(S, e), res: (calOf(S).w[wk] || [])[k], n: '우천취소로 밀린 잔여 경기' }; if (p && c[k - 1][4] === e[4]) { d.p = p; d.n = p.n = '하루에 두 경기를 치르는 더블헤더'; } p = d; return d; }); });
function rnLine() { // 홈 화면 달력 아래 한 줄
  if (!S || S.hs || S.guest || !'train game'.includes(S.phase)) return ''; const n = rnMine(S).length - mkCal(S).filter(d => d.res).length, a = isMk(S) ? '' : seaPlan(S).at(S.wk), wet = a && Array.from({ length: 6 }, (_, i) => a + i * DAY).some(t => frontOn(S.lg, S.year, t)); if (!n && !wet) return '';
  return `<p class="rnl">${wet ? '<b>장마 전선이 올라왔어요.</b> 경기가 연달아 취소될 수 있어요. ' : ''}${n ? isMk(S) ? `남은 잔여 경기 ${n}경기` : `우천취소 ${n}경기, ${dText(mkCal(S)[0].t)}부터 치러요.` : ''}</p>`;
}
let rnSeen = ''; const rnKey = S => S.id + S.year + '.' + S.wk;
async function rainShow(L, all) { // 방수포가 덮인 구장
  rnSeen = rnKey(S); const n = L.length; if (!n) return; const t0 = seaPlan(S).at(S.wk), rows = L.map(e => `<p><b>${dText(t0 + e[1] * DAY)}</b><span>${teamById(rnVs(S, e).opp).ab}전</span><em>${dText(rnDate(S, e))}로 연기</em></p>`).join(''), ttl = n > 1 ? `${n}경기 연속 우천취소` : '우천취소';
  if (!Opt.fast) {
    busy = true; ui().innerHTML = ''; ui().className = ''; const H = teamById(L[0][2]), po = innerHeight > innerWidth; Stage.clear(); Stage.setPark(H, null, 'dusk'); Stage.inset = Stage.insetX = 0; Stage.boardMsg('우천취소', H.full, dText(t0 + L[0][1] * DAY)); rain(true);
    const G = Stage.prop = tarpMake(); Stage.scene.add(G);
    const me = Stage.put('v0', Stage.kit(team(), rnVs(S, L[0]).home, meAsPlayer(S), {}), 0, 1.2, Math.PI * .82), Q = roster(S.team, S.year, LG(S).levels.length - 1, S.lg).bats; me.idle = t => base({ h: [0, .92, 0], hd: [-.32 + Math.sin(t * .9) * .05, .2], hl: [.34, 1.28, .3], hr2: [-.2, .95, .1] }); [-1.05, 1.1].forEach((x, i) => { const g = Stage.put('v' + (i + 1), Stage.kit(team(), rnVs(S, L[0]).home, Q[i + 2], {}), x, 1.5 + i * .3, Math.PI * (i ? 1.12 : .9)); g.idle = POSE.stand; });
    const crew = [0, 1, 2, 3].map(i => { const g = Stage.put('v' + (i + 3), crewKit(H, Q[i]), -15 + i * 3.4, -5.5 - i * .7, HP); runTo(g, 99, g.root.position.z, .5); return g; }); Snd.crowd(.012); Snd.whiff();
    const e = fxLayer('cer rnx', `<div><b>${ttl}</b><span>${jangma(t0 + L[0][1] * DAY) && S.lg === 'kbo' ? '장마철 비가 그치지 않아요. ' : '비가 그치지 않아요. '}시즌 마지막에 다시 치러요</span><div class="rnr">${rows}</div></div>`); let t = 0, s = 0; const f = (_, dt) => { t += dt; crew.forEach(g => { g.root.position.x += dt * 4.2; }); if ((s -= dt) < 0) { s = .16; Snd.hit(rand(1800, 3600), .16, .05, 'highpass'); } const D = po ? 8.4 : 6.4; Stage.view([Math.sin(.1 + t * .05) * 2 + (po ? 0 : 1.4), 2.3, 1.2 + D], [po ? 0 : 1.5, po ? 1.2 : .75, -6], po ? 54 : 44, t < .05); }; Loop.fns.add(f); f(0, .01); await fxNap(e, 3.2 + n * .7); Loop.fns.delete(f); fxOut(e); rain(false); Stage.clear(); busy = false;
  } else await msg(ttl, `<div class="rnr">${rows}</div>`);
  if (all) await msg('이번 주는 비로 쉬어 가요', `<p>우리 팀 경기가 모두 취소됐어요. 푹 쉬어서 체력이 더 찼어요.</p>`);
}
function cleanRain(S) { const r = S.rn, T = id => typeof id === 'string' && !S.hs && TEAMS[S.lg].some(t => t.id === id), ok = (v, a, b) => Number.isInteger(v) && v >= a && v <= b; S.rn = r && typeof r === 'object' && Number.isFinite(r.y) && Array.isArray(r.q) ? { y: r.y, q: r.q.filter(e => Array.isArray(e) && ok(e[0], 1, 40) && ok(e[1], 0, 5) && T(e[2]) && T(e[3]) && ok(e[4], 0, 11)).slice(0, 200).map(e => e.slice(0, 5)), ...(ok(r.x, 10, 409) ? { x: r.x } : {}) } : null; }
