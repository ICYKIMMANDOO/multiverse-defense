// 매직넘버 — 커리어 진행: 성장, 시즌, 순위, 계약, 수상, 저장
const isBat = S => S.role === 'bat' || S.role === 'two', isPit = S => S.role !== 'bat';
const LG = S => LEAGUES[S.lg], isTop = S => S.lv === LG(S).levels.length - 1;
const lvBase = S => S.hs ? 40 : LG(S).lvBase[S.lv], rosLv = S => S.hs ? -1 : S.lv;
const newBat = () => ({ g: 0, pa: 0, ab: 0, h: 0, d: 0, t: 0, hr: 0, r: 0, rbi: 0, bb: 0, k: 0, sb: 0, cs: 0, sf: 0 });
const newPit = () => ({ g: 0, outs: 0, h: 0, er: 0, bb: 0, k: 0, hr: 0, w: 0, l: 0, sv: 0, np: 0 });
const addTo = (a, b) => { for (const k in b) a[k] = (a[k] || 0) + b[k]; return a; };
const f3 = v => v >= 1 ? v.toFixed(3) : v.toFixed(3).slice(1);
const avg = s => s.ab ? s.h / s.ab : 0, tb = s => s.h + s.d + 2 * s.t + 3 * s.hr;
const obp = s => s.pa ? (s.h + s.bb) / s.pa : 0, slg = s => s.ab ? tb(s) / s.ab : 0, ops = s => obp(s) + slg(s);
const era = s => s.outs ? s.er * 27 / s.outs : 0, ip = o => Math.floor(o / 3) + (o % 3 ? '.' + o % 3 : ''), whip = s => s.outs ? (s.h + s.bb) * 3 / s.outs : 0;
function money(v, lg) {
  v = Math.round(v); if (lg === 'mlb') return v >= 100 ? '$' + (v / 100).toFixed(v >= 1000 ? 1 : 2) + 'M' : '$' + v + '만';
  const e = Math.floor(v / 10000), m = v % 10000; return e ? e + '억' + (m ? ' ' + m.toLocaleString() + '만원' : '원') : m.toLocaleString() + '만원';
}
/* ── 능력치 ── */
const setUp = S => { const n = BRAND.map(() => 0); for (const k in S.eq) n[S.eq[k].b]++; const m = Math.max(...n); return m >= 8 ? 4 : m >= 5 ? 3 : m >= 3 ? 1 : 0; };
function gearBonus(S, a) { let b = setUp(S); for (const k in S.eq) { const g = GEAR[k]; if (g.a === a || g.b === a) b += upOf(S.eq[k]); } return b; }
const rate = (S, a) => Math.min(99, S.r[a] + gearBonus(S, a));
function ovrOf(r, role, pq = r.v === undefined ? 40 : prMix(r)) { // pq: 들고 나가는 구종의 평균
 
  const b = r.con * .3 + r.pow * .28 + r.eye * .16 + r.spd * .13 + r.fld * .13, p = pq * .46 + r.k9 * .13 + r.h9 * .12 + r.bb9 * .09 + r.hr9 * .09 + r.sta * (role === 'cl' ? .03 : .07) + r.men * (role === 'cl' ? .08 : .04);
  return Math.round(role === 'bat' ? b : role === 'two' ? Math.max(b, p) * .6 + Math.min(b, p) * .4 : p);
}
const prEff = S => { const g = setUp(S); return Object.fromEntries(S.pk.map(k => [k, Object.fromEntries(PRA.map(a => [a, Math.min(99, S.pr[k][a] + g)]))])); }; // 세트 효과까지 더한 구종 능력치
const prAvg = S => { const e = prEff(S), r = {}; for (const a of PRA) r[a] = S.ars.reduce((t, k) => t + e[k][a], 0) / S.ars.length; return r; };
const ovr = S => ovrOf(Object.fromEntries([...HIT, ...PIT].map(a => [a, rate(S, a)])), S.role, prMix(prAvg(S)));
const tokCost = (S, a) => Math.max(1, Math.round((xpNeed(S, a) - (S.xp[a] || 0)) / 10)); // 토큰 1개 = S.gp 10
const xpNeed = (S, a) => Math.round((9 + Math.max(0, S.r[a] - 48) * .85 + Math.max(0, S.r[a] - 72) * 1.7) * (S.role === 'two' ? .72 : 1) * (PIT.includes(a) ? .55 : 1) * (S.age > 32 ? 1.4 : 1));
function gain(S, a, xp) { // 경험치 → 능력치. 오른 수를 돌려준다
  if (S.r[a] >= 99) return 0; let up = 0; S.xp[a] = (S.xp[a] || 0) + xp;
  while (S.r[a] < 99 && S.xp[a] >= xpNeed(S, a)) { S.xp[a] -= xpNeed(S, a); S.r[a]++; up++; }
  if (up) milestone(S); return up;
}
function milestone(S) { const o = ovr(S); while (o >= S.best + 3) { S.best += 3; S.tp++; } }
const attrsOf = S => [...(isBat(S) ? HIT : []), ...(isPit(S) ? PIT : [])];
/* ── 선수단 (시드로 생성, 저장하지 않음) ── */
const pname = (rng, lg, foreign) => { const p = a => a[rng() * a.length | 0]; return lg === 'mlb' ? (rng() < .06 ? p(NAMES.sur) + p(NAMES.g1) + p(NAMES.g2) : p(NAMES.ef) + ' ' + p(NAMES.el)) : foreign ? p(NAMES.el) : p(NAMES.sur) + p(NAMES.g1) + p(NAMES.g2); };
const RC = {};
function roster(id, year, lv, lg, nb) { // nb: 국가 대항전의 기준 능력치
  const N = NATION[id], key = [id, year, lv, nb].join(); if (RC[key]) return RC[key];
  const L = LEAGUES[lg], hs = lv < 0, base = N ? (nb ?? L.lvBase[Math.max(0, lv)] + 6) + N.str : hs ? 40 + teamById(id).str * .6 : L.lvBase[lv], ts = seeded('t' + id + year), tier = (ts() - .5) * (N ? 3 : 8), bats = [], pits = [];
  const mk = (slot, foreign) => {
    const rng = seeded(id + slot + Math.floor((year + id.charCodeAt(0) + slot.charCodeAt(1)) / 5) + lv), y = seeded(id + slot + year), g = () => (rng() + rng() + rng() - 1.5) * 13 + (y() - .5) * 5;
    if (N) { const [name, back] = natName(rng, id); return { p: { name, back, hand: rng() < .7 ? 1 : -1, skin: N.sk[0] + rng() * (N.sk[1] - N.sk[0]), no: 1 + (rng() * 98 | 0), slot, team: id }, g }; }
    return { p: { name: pname(rng, lg, foreign), hand: rng() < .7 ? 1 : -1, skin: lg === 'mlb' ? rng() : foreign ? .7 : .1, no: 1 + (rng() * 98 | 0), slot, team: id }, g };
  };
  const ps = ['CF', '2B', 'RF', '1B', 'DH', '3B', 'LF', 'C', 'SS'], bonus = [2, 3, 6, 8, 5, 2, 0, -3, -4];
  ps.forEach((pos, i) => { const { p, g } = mk('b' + i, i === 3 && !hs); const o = base + tier + bonus[i] - 1; bats.push(Object.assign(p, { pos, bh: rng01(p) < .62 ? 1 : -1, con: o + g() - (i === 3 ? 3 : 0), pow: o + g() + (i > 1 && i < 5 ? 5 : -2), eye: o + g(), spd: base + g() + (i < 2 ? 10 : i === 3 || i === 7 ? -8 : 0), fld: base + g() })); });
  for (let i = 0; i < 6; i++) { const { p, g } = mk('p' + i, i < 2 && !hs); const o = base + tier + (i === 0 ? 8 : i === 1 ? 5 : i === 5 ? 7 : 1 - i); const pool = ['si', 'fc', 'sl', 'sw', 'cu', 'ch', 'fs', 'rs', 'sk', 'hs', 'sv', 'kc', 'tc', 'cc', 'sp', 'sl', 'ch', 'cu', 'cb', 'kn'], r = seeded(p.name + i); const ars = ['ff']; while (ars.length < (i === 5 ? 3 : 4)) { const t = pool[r() * pool.length | 0]; if (!ars.includes(t)) ars.push(t); } pits.push(Object.assign(p, { vel: o + g() + (i === 5 ? 6 : 0), ctl: o + g(), brk: o + g(), sta: o + g(), men: o, ars, cl: i === 5 })); }
  for (const p of [...bats, ...pits]) for (const a of [...HIT, 'vel', 'ctl', 'brk', 'sta', 'men']) if (a in p) p[a] = clamp(Math.round(p[a]), 25, 97);
  return RC[key] = { bats, pits, str: base + tier, id };
}
const rng01 = p => seeded('h' + p.name + p.no)();
function meAsPlayer(S) {
  const o = { me: true, name: S.name, no: S.num, hand: S.thr === 'L' ? -1 : 1, bh: S.bat === 'L' ? -1 : 1, pos: S.pos, skin: S.skin, ars: S.ars, pr: prEff(S), fb: S.fb, fp: S.fp, lk: S.lk, eq: S.eq, slot: 'me' };
  const q = prAvg(S); o.vel = q.v; o.ctl = q.c; o.brk = q.m; for (const a of [...HIT, ...PIT]) o[a] = rate(S, a); if (!isBat(S)) Object.assign(o, { con: 30, pow: 30, eye: 30 }); return o;
}
/* ── 생성 ── */
function startRatings(o) { // 유형에서 나온 고3 시작 능력치
  const r = {}; for (const a of HIT) r[a] = 42; for (const a of [...PIT, ...PRA]) r[a] = 42;
  if (o.role !== 'pit') Object.assign(r, o.archB && ARCH.bat.find(a => a.id === o.archB).r); if (o.archP) Object.assign(r, ARCH.pit.find(a => a.id === o.archP).r);
  if (o.role === 'two') for (const a in r) r[a] -= 3; for (const a in r) r[a] -= 5; return r;
}
function newCareer(o) {
  const r = { ...startRatings(o), ...o.r }, b0 = { v: r.v, c: r.c, m: r.m }; for (const a of PRA) delete r[a];
  const S = {
    v: 1, id: Date.now().toString(36), lg: o.lg, name: o.name, num: o.num, bat: o.bat, thr: o.thr, skin: o.skin, role: o.role, pos: o.role === 'sp' || o.role === 'cl' ? 'P' : o.pos, arch: o.archB || o.archP,
    team: o.school, fav: o.team, age: 18, year: o.par ? o.par.y1 + 1 : 2025, sn: 1, wk: 1, lv: 0, r, xp: {}, ars: o.archP ? ARCH.pit.find(a => a.id === o.archP).p.slice() : ['ff', 'cu'], fb: cleanForm(o.fb, BATF, FB0), fp: cleanForm(o.fp, PITF, FP0), pf: 1, lk: cleanForm(o.lk, LOOK, LK0), fl: 1, gp: 10 + (o.left || 0) * 10, coin: 100, eq: {}, inv: [], tok: o.r ? 1 : 0, tp: 1, traits: [], gear: {},
    cash: 0, pay: 0, yrs: 0, svc: 0, en: 100, trust: 40, fans: 10, form: 0, gauge: 0, phase: 'train',
    sb: newBat(), sp: newPit(), min: { b: newBat(), p: newPit() }, cb: newBat(), cp: newPit(), hist: [], awards: [], news: [], stand: {}, best: 0, flags: {}, nat: NATION[o.nat] ? o.nat : o.lg === 'kbo' ? 'kor' : 'usa', mil: o.lg === 'kbo' && (o.nat || 'kor') === 'kor' ? 0 : 2, topSeason: 0, topWk: 0, hs: { i: 0, pt: 0, w: 0, l: 0, b: newBat(), p: newPit(), out: false },
  };
  S.pk = S.ars.slice(); S.pr = cleanPr({}, S.pk, b0); if (o.par) heirInit(S, o.par); S.best = ovr(S); const rr = seeded(S.id); const oth = TEAMS[o.lg].filter(t => t.id !== o.team);
  S.rival = { name: pname(rr, o.lg), team: oth[rr() * oth.length | 0].id, base: 54 };
  startStand(S); news(S, `${teamById(S.team).full} 3학년 ${S.name}`, '올해 활약에 드래프트 순번이 달렸어요.');
  news(S, `최대어로 꼽히는 ${S.rival.name}`, '스카우트들이 입을 모아 1순위 후보로 꼽아요.'); return cleanX(S);
}
/* ── 고교 시절과 드래프트 ── */
const hsOpp = S => { const a = SCHOOLS[S.lg].filter(t => t.id !== S.team).sort((x, y) => x.str - y.str), i = S.hs.i, r = seeded('op' + S.id + i); return a[Math.round([.28, .07, .5, .7, .85, 1][i] * (a.length - 1)) - (r() < .5 ? 1 : 0)].id; };
const stock = S => clamp(16 + S.hs.pt + (ovr(S) - (S.tok ? (S.role === 'two' ? 46 : 49) : 45)) * 2.4, 0, 100);
function projPick(S, v = stock(S)) { // 스카우트 평가 → 전체 순번. 0이면 미지명
  const n = TEAMS[S.lg].length, R = DRAFT[S.lg].rounds; if (v < 9) return 0; return clamp(Math.ceil(Math.pow(clamp(1 - v / 88, 0, 1), 1.55) * n * R), 1, n * R);
}
const pickText = (S, k) => { const n = TEAMS[S.lg].length; return k ? `${Math.ceil(k / n)}라운드 ${(k - 1) % n + 1}순위` : '미지명'; };
function hsAfter(S, R, sc) { calRec(S, [0], R); const H = S.hs, d = clamp(sc * { bat: 1.15, sp: 1.35, cl: 2.3, two: .85 }[S.role] + (H.i > 2 ? 2 : 0), -5, 17); H.pt += d; R.win ? H.w++ : H.l++; if (H.i > 2 && R.win !== true) H.out = true; H.i++; S.wk = H.i + 1; S.en = clamp(S.en + 22, 0, 100); S.phase = H.out || H.i >= 6 ? 'draft' : 'train'; if (H.i >= 6 && !H.out) { S.awards.push({ y: S.year, a: S.lg === 'kbo' ? '고교 전국대회 우승' : '고교 주 대회 우승' }); H.pt += 6; } return d; }
function draftPick(S) { // 지명 순번과 구단 결정
  const ts = TEAMS[S.lg], n = ts.length, r = seeded('d' + S.id), ord = ts.map(t => t.id).sort(() => r() - .5); let k = projPick(S, clamp(stock(S) + gauss() * 3, 0, 100)); const D = DRAFT[S.lg];
  if (k) { const rd = Math.ceil(k / n), f = ord.indexOf(S.fav); if (rd > 1 && chance(.5)) k = (rd - 1) * n + f + 1; } // 관심 구단이 같은 라운드에서 먼저 부른다
  const rd = k ? Math.ceil(k / n) : 0, no = k ? (k - 1) % n + 1 : 0; return { k, rd, no, ord, team: k ? ord[no - 1] : chance(.6) ? S.fav : pick(ord), bonus: k ? Math.round(D.bonus[Math.min(rd - 1, 8)] * (rd === 1 ? 1.35 - no / n * .7 : 1)) : 0 };
}
function enterPro(S, d) {
  const n = TEAMS[S.lg].length; S.draft = { k: d.k, rd: d.rd, no: d.no, team: d.team, y: S.year }; S.school = S.team; S.hsRec = S.hs; delete S.hs; const best = d.rd === 1 ? 2 : d.rd && d.rd < 4 ? 1 : 0;
  Object.assign(S, { team: d.team, age: 19, year: S.year + 1, wk: 1, phase: 'train', en: 100, form: 0, cash: d.bonus || (S.lg === 'kbo' ? 1000 : 2), pay: LG(S).minPay[0], yrs: 1, trust: [36, 44, 54][best], gauge: [0, 12, 28][best] }); S.fans += [60, 250, 800][best]; S.gp += [20, 20, 30][best];
  const o = d.ord.filter(t => t !== d.team); S.rival.team = d.k === 1 ? d.ord[1] : d.ord[0]; if (S.rival.team === d.team) S.rival.team = o[0]; startStand(S); rwSet(S);
  news(S, `전체 ${d.k === 1 ? 2 : 1}순위는 ${S.rival.name}`, `${teamById(S.rival.team).full} 입단. 언론은 두 사람을 라이벌로 부르기 시작했어요.`); news(S, d.k ? `${teamById(S.team).full}, ${d.rd}라운드 ${d.no}순위로 ${S.name} 지명` : `${S.name}, ${teamById(S.team).full} ${S.lg === 'kbo' ? '육성선수' : '자유계약'} 입단`, d.k ? `전체 ${d.k}번째로 이름이 불렸어요. 계약금 ${money(d.bonus, S.lg)}.` : '이름은 불리지 않았지만, 꿈은 끝나지 않았어요.', true);
}
const startStand = S => { S.stand = {}; TEAMS[S.lg].forEach(t => S.stand[t.id] = [0, 0, 0]); };
const news = (S, t, b, big) => { S.news.unshift({ t, b, big, y: S.year, w: S.wk }); S.news.length = Math.min(S.news.length, 30); };
/* ── 일정과 주간 시뮬 ── */
function pairings(S, half) { const ids = TEAMS[S.lg].map(t => t.id), r = seeded(S.lg + S.year + S.wk + half); for (let i = ids.length - 1; i > 0; i--) { const j = r() * (i + 1) | 0; [ids[i], ids[j]] = [ids[j], ids[i]]; } const q = S.rw; if (!half && q && q.y === S.year && q.w.includes(S.wk)) { const i = ids.indexOf(q.a), j = ids.indexOf(q.b), k = i ^ 1; if (i >= 0 && j >= 0) [ids[j], ids[k]] = [ids[k], ids[j]]; } const o = []; for (let i = 0; i < ids.length; i += 2) o.push([ids[i], ids[i + 1]]); return o; }
const nextOpp = S => { if (isMk(S)) { const e = mkWeek(S)[mkPick(S)]; if (e) return rnVs(S, e); } const p = pairings(S, 0).find(p => p.includes(S.team)); return { opp: p[0] === S.team ? p[1] : p[0], home: p[0] === S.team }; };
const strOf = (S, id) => roster(id, S.year, LG(S).levels.length - 1, S.lg).str + (id === S.team && isTop(S) ? (ovr(S) - lvBase(S)) * .16 : 0);
const winP = (a, b) => 1 / (1 + Math.pow(10, (b - a) / 26));
function game(S, a, b, res) { const A = S.stand[a], B = S.stand[b]; if (S.lg === 'kbo' && res === undefined && chance(.018)) { A[2]++; B[2]++; return; } const w = res === undefined ? chance(winP(strOf(S, a), strOf(S, b)) + .02) : res === 'W'; w ? (A[0]++, B[1]++) : (A[1]++, B[0]++); }
const rows = S => Object.entries(S.stand).map(([id, [w, l, d]]) => ({ id, w, l, d, p: w + l ? w / (w + l) : 0, t: teamById(id) })).sort((a, b) => b.p - a.p || b.w - a.w);
function pushHitter(st, code, runs) { // 타석 결과 기록
  st.pa++; if (code === 'BB' || code === 'HBP') st.bb++; else if (code === 'SF' || code === 'SH') st.sf++; else st.ab++;
  if (code === 'K') st.k++; if (['1B', '2B', '3B', 'HR', 'IP'].includes(code)) st.h++; if (code === '2B') st.d++; if (code === '3B') st.t++; if (code === 'HR' || code === 'IP') st.hr++;
  if (code !== 'E' && code !== 'DP') st.rbi += runs;
}
function simMyBat(S, games, log) { // log: 경기마다의 안타와 홈런
  const me = meAsPlayer(S), b = lvBase(S), st = newBat(), opp = { vel: b, brk: b, ctl: b };
  const fm = S.form * 1.5, soft = v => v > b + 12 ? b + 12 + (v - b - 12) * .55 : v; for (const a of ['con', 'pow', 'eye', 'spd']) me[a] = soft(me[a] + fm);
  for (let g = 0; g < games; g++) { st.g++; const z = [st.ab, st.h, st.hr], n = 4 + (chance(.35) ? 1 : 0); for (let i = 0; i < n; i++) {
    const bs = [chance(.33) ? 1 : 0, chance(.2) ? 1 : 0, chance(.12) ? 1 : 0], c = simPA(me, opp, { outs: rand(3) | 0, bases: bs }); let rb = 0;
    if (c === 'HR') rb = 1 + bs[0] + bs[1] + bs[2]; else if (c === '3B') rb = bs[0] + bs[1] + bs[2]; else if (c === '2B') rb = bs[1] + bs[2]; else if (c === '1B') rb = bs[2] + (bs[1] && chance(.6) ? 1 : 0); else if (c === 'FO' && bs[2] && chance(.4)) rb = 1;
    pushHitter(st, c === 'FO' && rb ? 'SF' : c, rb); if (c === 'HR' || ('1B2B3BBB'.includes(c) && chance(.3))) st.r++;
    if ((c === '1B' || c === 'BB') && chance(clamp((me.spd - 52) * .009, 0, .4))) chance(.6 + (me.spd - 60) * .007) ? st.sb++ : st.cs++;
  } if (log) log.push({ ab: st.ab - z[0], h: st.h - z[1], hr: st.hr - z[2] }); } return st;
}
function simMyPit(S, apps) { // 마무리 등판
  const me = meAsPlayer(S), b = lvBase(S), st = newPit();
  for (let g = 0; g < apps; g++) { st.g++; const o = simInning(me, { con: b, pow: b, eye: b, spd: b }, st); if (o === 0 || chance(.25)) st.sv++; else if (o > 1) st.l++; } return st;
}
function simInning(p, b, st) { const s = { outs: 0, bases: [null, null, null] }; let runs = 0; while (s.outs < 3) { const c = simPA(b, p, s), r = advance(s, c, 1, chance(.5)); pushPitcher(st, c, r.runs, r.outs); runs += r.runs; } return runs; }
function pushPitcher(st, c, runs, outs) { st.outs += outs; st.er += c === 'E' ? 0 : runs; if (c === 'K') st.k++; else if (c === 'BB' || c === 'HBP') st.bb++; else if (['1B', '2B', '3B', 'HR', 'IP'].includes(c)) st.h++; if (c === 'HR' || c === 'IP') st.hr++; }
const myBooks = S => S.hs ? [S.hs.b, S.hs.p] : isTop(S) ? [S.sb, S.sp] : [S.min.b, S.min.p];
const scoreBat = s => s.h + s.d + 2 * s.t + 3.2 * s.hr + s.bb * .8 + s.rbi * .7 + s.r * .4 + s.sb - s.k * .35 - (s.ab - s.h - s.k) * .22;
const scorePit = s => s.outs * .34 + s.k * .5 - s.er * 1.9 - s.bb * .45 - s.h * .3 + s.w * 1.5 + s.sv * 2;
// 경기(직접 플레이) 결과 반영 → 보상 요약
function applyGame(S, R, post) {
  lvLog(S, R);  const [bb, bp] = myBooks(S), out = { gp: 0, fans: 0, trust: 0 }; let sc = 0;
  if (R.bat.pa) { R.bat.g = 1; sc += scoreBat(R.bat); if (!post) addTo(bb, R.bat); }
  if (R.pit.outs || R.pit.h || R.pit.bb) { R.pit.g = 1; sc += scorePit(R.pit); if (!post) addTo(bp, R.pit); }
  if (R.fd) { sc += R.fd.good * 1.3 + R.fd.great * 1.5 - R.fd.err * 1.8; if (R.fd.good) out.fld = gain(S, 'fld', R.fd.good * 3 + R.fd.great * 4); }
  out.gp = Math.max(1, Math.round(clamp(9 + sc * 2.2, 5, 48) * (post ? 1.6 : 1) / 10)) * 10; out.coin = Math.round(R.auto ? 12 + clamp(sc, 0, 10) : clamp(26 + sc * 2.4, 20, 65) + (R.win ? 10 : 0) + (post ? 20 : 0)); const X = fxOf(trOf(S), {}, 1); out.gp += Math.floor(out.gp / 10 * X.tok / 100 + Math.random()) * 10; out.coin = Math.round(out.coin * (1 + X.coin / 100)); out.gp += goalPay(R) * 10; S.coin += out.coin; S.gp += out.gp; pgAdd(S, R.auto ? 12 : 55 + (R.goals || []).reduce((a, g, i) => a + (g.ok ? 15 + i * 10 : 0), 0));
  const star = 1 + X.fans / 100, lvl = isTop(S) ? 3 : 1;
  out.fans = Math.round(Math.max(1, (4 + sc * 2.4 + (R.bat.hr || 0) * 8 + (R.flip || 0) * 14 + (R.win ? 3 : 0)) * lvl * star * (1 + S.fans / 9000))); S.fans += out.fans;
  out.trust = Math.round(clamp(sc * 1.1 - 1.2 + (R.win ? 1.5 : 0), -6, 10)); if (out.trust > 0) out.trust = Math.round(out.trust * (1 + X.tru / 100)); S.trust = clamp(S.trust + out.trust, 0, 100);
  S.form = clamp(S.form + (sc > 5 ? 1 : sc < 0 && !chance(X.slump / 100) ? -1 : 0), -3, 3); S.en = clamp(S.en - (isPit(S) && S.role !== 'cl' ? 15 : 9) * (1 - X.en / 100), 0, 100);
  dmAdd(S, R); if (!post) spGame(S, R); out.sc = sc; return out;
}
// 나머지 주간 일정을 돌리고 요약을 돌려준다
function finishWeek(S, R) {
  const top = isTop(S), o = { events: [], played: !!R }, wr = [], T = S.stand[S.team], pl = weekPlan(S), CR = pl.mk ? [] : Array(6).fill(3), W0 = LG(S).weeks; const pk = pl.mk ? mkPick(S) : 0; let first = -1, mi = 0;
  const vs = [raceSnap(S)]; for (const [i, G] of [...pl.days, ...rnFlush(S)].entries()) { let dr = 3; for (const [a, b] of G) {
    const mine = a === S.team || b === S.team, w0 = T[0], l0 = T[1];
    const no = mine ? mi++ - pk : -1, X = !R || no < 0 ? null : no === 0 ? R : no === 1 && R.dh && !R.dh.skip ? R.dh : null; if (no === 0) first = pl.mk ? CR.length : i; if (X && top) { if (X.win === null) { S.stand[a][2]++; S.stand[b][2]++; } else game(S, a, b, (a === S.team) === X.win ? 'W' : 'L'); } else game(S, a, b); if (mine) { dr = T[0] > w0 ? 1 : T[1] > l0 ? 0 : 2; pl.mk ? CR.push(dr) : i < 6 && (CR[i] = dr); }
  } wr.push(dr); vs.push(raceSnap(S)); }
  const played = CR.filter(r => r !== 3).length, rest = Math.max(0, played - 1 - (R && R.dh ? 1 : 0)); if (R && R.auto && byeOn(S) && top) { const n = nextPlay(S); if (!n.home && !S.bye.g.includes(n.opp) && chance(.5)) S.bye.g.push(n.opp); } o.rain = pl.off.length;
  if (top) o.mg = raceWeek(S, vs, wr);
  calRec(S, CR, R, first); const [bb, bp] = myBooks(S); let sc = 0;
  const GL = []; if (isBat(S) && !S.inj && rest) { o.b = simMyBat(S, rest, GL); addTo(bb, o.b); sc += scoreBat(o.b) * .28; }
  if (S.role === 'cl' && !S.inj && rest) { o.p = simMyPit(S, Math.min(2, Math.ceil(rest / 2))); addTo(bp, o.p); sc += scorePit(o.p) * .8; }
  if (!S.inj) S.trust = clamp(S.trust + Math.round(clamp(sc * .5 - 1, -3, 4)), 0, 100); if (!pl.mk) { S.cash += S.pay / W0; if (top && !S.inj) S.topWk++; } recWeek(S, R, GL, o);
  S.en = clamp(S.en + (S.inj ? 34 : 17) + o.rain * 3, 0, 100); if (chance(.3)) S.form += S.form > 0 ? -1 : S.form < 0 ? 1 : 0;
  // 승격 게이지
  if (S.inj); else if (!top) { const g = clamp((S.role === 'two' ? 15 : 10) + (ovr(S) - lvBase(S)) * 1.6 + (S.trust - 40) * .22 + (R ? R.sc || 0 : 0) * .7, 4, 34); S.gauge = Math.min(100, S.gauge + g); o.gauge = Math.round(g);
    if (S.gauge >= 100) { S.lv++; S.gauge = 0; S.trust = 45; o.up = LG(S).levels[S.lv]; S.fans += 150; S.gp += 30; news(S, `${S.name}, ${o.up} 승격!`, isTop(S) ? '드디어 꿈의 무대예요. 가족이 관중석 표를 끊었어요.' : '한 계단 더 올라갔어요.', true); } }
  else if (S.trust <= 4 && S.svc < 3 && !S.post) { S.lv--; S.gauge = 40; S.trust = 40; o.down = LG(S).levels[S.lv]; news(S, `${S.name}, ${o.down}로 이동`, '재정비하고 돌아오라는 감독의 뜻이에요.'); }
  S.wk++; S.phase = 'train'; miles(S, o); if (S.wk === tradeWk(S) && canTrade(S) && chance(.5)) o.trd = true; const mid = Math.floor(LG(S).weeks / 2) + 1;
  if (S.wk === mid) S.flags.star = top && !S.inj && (S.fans > 1500 || S.trust > 65) ? 1 : 0;
  if (isMk(S) && !mkWeek(S).length) { S.phase = 'end'; S.wk = W0 + 1; } else if (S.wk === W0 + 1) { o.mk = 1; news(S, '잔여 경기 일정 시작', `비로 밀린 ${rnMine(S).length}경기를 치르고 정규시즌을 마무리해요.`, true); } else if (S.wk === mid && S.flags.star) o.star = true; else if (!o.trd && chance(.34)) o.ev = rand(EVENTS.length) | 0;
  if (S.wk % 4 === 0) rivalNews(S); return o;
}
function miles(S, o) {
  const b = addTo({ ...S.cb }, S.sb), p = addTo({ ...S.cp }, S.sp), m = S.flags.m = S.flags.m || {};
  const chk = (k, v, steps, u) => steps.forEach(s => { if (v >= s && !m[k + s]) { m[k + s] = 1; S.gp += 20; S.fans += 60 + s; o.events.push(`통산 ${s}${u} 달성!`); news(S, `${S.name}, 통산 ${s}${u} 고지`, '전광판에 이름이 크게 떴어요.', true); } });
  if (isBat(S)) { chk('h', b.h, [1, 100, 500, 1000, 1500, 2000, 2500, 3000], '안타'); chk('hr', b.hr, [1, 50, 100, 200, 300, 400, 500, 600], '홈런'); chk('sb', b.sb, [50, 100, 200, 300], '도루'); }
  if (isPit(S)) { chk('k', p.k, [1, 100, 500, 1000, 1500, 2000, 3000], '탈삼진'); chk('w', p.w, [1, 50, 100, 150, 200], '승'); chk('sv', p.sv, [1, 50, 100, 200, 300, 400], '세이브'); }
}
/* ── 리그 기록 ── */
function batLine(p, g, y, base) { const r = seeded('l' + p.name + p.slot + y), n = () => r() + r() - 1, pa = Math.round(g * 4.25), av = clamp(.267 + (p.con - base) * .0024 + n() * .024, .19, .385), bb = Math.round(pa * clamp(.085 + (p.eye - base) * .002, .03, .2)), ab = pa - bb, h = Math.round(ab * av), hr = Math.min(h, Math.round(pa * clamp(.03 + (p.pow - base) * .0015 + n() * .01, .002, .095))), d = Math.round((h - hr) * .2), t = Math.round((h - hr) * .015); return { g, pa, ab, h, hr, bb, d, t, rbi: Math.round(hr * 1.9 + h * .3), sb: Math.round(g * clamp((p.spd - base - 6) * .014, 0, .45)), r: Math.round(h * .45), k: 0 }; }
function pitLine(p, g, y, base) { const r = seeded('q' + p.name + p.slot + y), n = () => r() + r() - 1, q = (p.vel + p.ctl + p.brk) / 3 - base, e = clamp(3.95 - q * .1 + n() * .7, 1.3, 7), st = p.cl ? g * .42 : g / 5.2, outs = Math.round(st * (p.cl ? 3 : 17 + q * .15)); const w = Math.round(st * (p.cl ? .06 : clamp(.42 + q * .015 + n() * .1, .1, .8))); return { g: Math.round(st), outs, er: Math.round(outs * e / 27), k: Math.round(outs * clamp(.28 + q * .008, .15, .5)), w, l: Math.round(st * .3), sv: p.cl ? Math.round(st * .62) : 0, h: Math.round(outs * .32), bb: Math.round(outs * .1), hr: 0 }; }
function rivalPlayer(S) { const o = clamp(S.rival.base + S.sn * 4.2, 50, 93), q = isBat(S) ? { con: o + 2, pow: o + 3, eye: o, spd: o - 4, fld: o } : { vel: o + 2, ctl: o + 1, brk: o + 2, cl: S.role === 'cl' }; return { ...q, name: S.rival.name, team: S.rival.team, slot: 'rv', rival: true }; }
function leaders(S) {
  const g = Math.max(1, gDone(S)), base = LG(S).base, lv = LG(S).levels.length - 1, B = [], P = [];
  for (const t of TEAMS[S.lg]) { const r = roster(t.id, S.year, lv, S.lg); r.bats.forEach(p => B.push({ p, s: batLine(p, g, S.year, base) })); r.pits.forEach(p => P.push({ p, s: pitLine(p, g, S.year, base) })); }
  const rv = rivalPlayer(S); isBat(S) ? B.push({ p: rv, s: batLine(rv, g, S.year, base) }) : P.push({ p: rv, s: pitLine(rv, g, S.year, base) });
  const me = { me: true, name: S.name, team: S.team }; if (S.sb.pa) B.push({ p: me, s: S.sb }); if (S.sp.outs) P.push({ p: me, s: S.sp });
  const top = (a, f, asc, q = () => true) => a.filter(x => q(x.s)).map(x => ({ ...x, v: f(x.s) })).sort((a, b) => asc ? a.v - b.v : b.v - a.v);
  return { avg: top(B, avg, 0, s => s.pa >= g * 3.1), hr: top(B, s => s.hr), rbi: top(B, s => s.rbi), sb: top(B, s => s.sb), ops: top(B, ops, 0, s => s.pa >= g * 3.1), era: top(P, era, 1, s => s.outs >= g * (S.role === 'two' || S.role === 'sp' ? 2.2 : 2.6)), w: top(P, s => s.w), k: top(P, s => s.k), sv: top(P, s => s.sv) };
}
function rivalNews(S) { const g = gDone(S), p = rivalPlayer(S), base = LG(S).base; if (g < 6) return; if (isBat(S)) { const s = batLine(p, g, S.year, base); news(S, `라이벌 ${p.name}, 시즌 ${s.hr}홈런`, `타율 ${f3(avg(s))}, OPS ${f3(ops(s))}. "다음 맞대결이 기다려진다"고 했어요.`); } else { const s = pitLine(p, g, S.year, base); news(S, `라이벌 ${p.name}, 평균자책점 ${era(s).toFixed(2)}`, `탈삼진 ${s.k}개. 마운드 위의 경쟁이 뜨거워요.`); } }
/* ── 시즌 종료 ── */
function seasonAwards(S) {
  const L = leaders(S), a = [], mine = k => L[k][0] && L[k][0].p.me; if (!isTop(S)) return a; const full = S.topWk > LG(S).weeks * .6;
  if (isBat(S)) { if (mine('avg') && full) a.push('타격왕'); if (mine('hr')) a.push('홈런왕'); if (mine('rbi')) a.push('타점왕'); if (mine('sb')) a.push('도루왕'); }
  if (isPit(S)) { if (mine('era') && full) a.push('평균자책점왕'); if (mine('w')) a.push('다승왕'); if (mine('k')) a.push('탈삼진왕'); if (mine('sv')) a.push('세이브왕'); }
  const bv = s => (ops(s) - .62) * s.pa * .17 + s.sb * .12, pv = s => (5.2 - era(s)) * s.outs / 27 * 1.25 + s.k * .04 + s.sv * .55;
  const best = Math.max(...L.ops.filter(x => !x.p.me).map(x => bv(x.s))), bestP = Math.max(...L.era.filter(x => !x.p.me).map(x => pv(x.s)), 0);
  const v = (isBat(S) ? Math.max(0, bv(S.sb)) : 0) + (isPit(S) ? Math.max(0, pv(S.sp)) : 0);
  if (isPit(S) && pv(S.sp) > bestP * .93 && full) a.push(LG(S).awards.sp); if (v > Math.max(best, bestP) * 1.02) a.push('정규시즌 MVP');
  if (isBat(S) && full) { const n = L.ops.findIndex(x => x.p.me); if (n >= 0 && n < (S.lg === 'kbo' ? 9 : 20)) a.push(S.lg === 'kbo' ? '골든글러브' : '실버슬러거'); if (rate(S, 'fld') >= 80 && S.lg === 'mlb') a.push('골드글러브'); }
  if (!S.flags.rk && S.topWk >= 10) { S.flags.rk = 1; if (v > (isBat(S) ? 24 : 16) * (S.lg === 'kbo' ? .7 : 1)) a.push(LG(S).awards.rk); }
  return a;
}
function closeSeason(S, champ) {
  const top = isTop(S) || S.topWk > 0, rank = rows(S).findIndex(r => r.id === S.team) + 1; const aw = S.flags.aw || [];
  S.hist.push({ y: S.year, age: S.age, team: S.team, lg: S.lg, lv: top ? LG(S).name : LG(S).levels[S.lv], top, b: { ...(top ? S.sb : S.min.b) }, p: { ...(top ? S.sp : S.min.p) }, aw: champ ? [...aw, '우승'] : aw, ovr: ovr(S), rank });
  addTo(S.cb, S.sb); addTo(S.cp, S.sp); S.inj = null; aw.forEach(a => S.awards.push({ y: S.year, a })); if (champ) S.awards.push({ y: S.year, a: LG(S).final + ' 우승' });
  if (S.topWk >= 8) S.svc++; heirCheck(S); S.gp += aw.length * 30 + (champ ? 60 : 0); S.tp += 2 + Math.min(3, aw.length) + (champ ? 1 : 0); S.fans += aw.length * 700 + (champ ? 1500 : 0);
}
const marketPay = (S, lg = S.lg) => { const o = ovr(S); return lg === 'kbo' ? Math.max(3000, Math.round(3000 * Math.exp((o - 57) * .118) / 500) * 500) : Math.max(78, Math.round(78 * Math.exp((o - 65) * .142))); };
function offers(S) { // 다음 시즌 계약 제안
  const o = [], top = isTop(S), fa = top && S.svc >= (S.lg === 'kbo' ? 5 : 4) && S.yrs <= 1, pay = !top ? LG(S).minPay[S.lv] : Math.round(marketPay(S) * (fa ? 1.5 : S.svc < 3 ? .6 : .85));
  if (S.yrs > 1) o.push({ team: S.team, lg: S.lg, yrs: S.yrs - 1, pay: S.pay, t: '기존 계약 유지', keep: 1 }); else o.push({ team: S.team, lg: S.lg, yrs: fa ? 3 : 1, pay: Math.round(pay * (fa ? 1.02 : 1)), t: fa ? '원소속팀 재계약' : '연봉 계약' });
  if (fa) o.push(...faOffers(S));
  if (S.lg === 'kbo' && top && S.svc >= 3 && S.mil && ovr(S) >= 73) { const t = pick(TEAMS.mlb); o.push({ team: t.id, lg: 'mlb', yrs: 3, pay: Math.round(marketPay(S, 'mlb') * 1.1), t: '메이저리그 포스팅', hot: 1 }); const t2 = pick(TEAMS.mlb.filter(x => x !== t)); o.push({ team: t2.id, lg: 'mlb', yrs: 2, pay: Math.round(marketPay(S, 'mlb') * 1.25), t: '메이저리그 단기 계약', hot: 1 }); }
  if (S.lg === 'mlb' && (fa || S.age > 33)) { const t = pick(TEAMS.kbo); o.push({ team: t.id, lg: 'kbo', yrs: 2, pay: Math.round(marketPay(S, 'kbo') * 1.6), t: 'KBO 리그 도전' }); }
  return o;
}
function nextSeason(S, of) {
  const moved = of.team !== S.team, cross = of.lg !== S.lg; if (cross) { S.cash = of.lg === 'mlb' ? S.cash / 1400 : S.cash * 1400; S.lg = of.lg; S.lv = LG(S).levels.length - 1; }
  Object.assign(S, { team: of.team, pay: of.pay, yrs: of.yrs, age: S.age + 1, year: S.year + 1, sn: S.sn + 1, wk: 1, phase: 'train', sb: newBat(), sp: newPit(), min: { b: newBat(), p: newPit() }, en: 100, form: 0, topWk: 0, post: null });
  S.flags.aw = null; S.flags.star = 0; S.trust = moved ? of.tr ?? 45 : clamp(S.trust, 30, 80); S.race = null; startStand(S); const drop = [];
  if (S.age >= 33) for (const a of attrsOf(S)) { const d = Math.max(0, Math.round((S.age - 32) * .4 + rand(-1, 1.2) + (['spd', 'k9', 'sta'].includes(a) ? 1 : 0))); if (d) { S.r[a] = Math.max(30, S.r[a] - d); drop.push(a); } }
  if (S.age >= 33 && isPit(S)) { drop.push('v'); for (const k of S.pk) S.pr[k].v = Math.max(30, S.pr[k].v - Math.round((S.age - 32) * .4 + rand(.6, 1.5))); }
  if (cross || S.rival.team === S.team) S.rival.team = pick(TEAMS[S.lg].filter(t => t.id !== S.team)).id; rwSet(S);
  news(S, moved ? `${S.name}, ${teamById(S.team).full} 입단` : `${S.year} 시즌 개막`, `연봉 ${money(S.pay, S.lg)}, ${S.yrs}년 계약.`, moved); return drop;
}
function legacy(S) { // 은퇴 점수
  const b = S.cb, p = S.cp, n = k => S.awards.filter(a => a.a.includes(k)).length; let v = b.h * .012 + b.hr * .06 + b.sb * .02 + p.w * .16 + p.k * .013 + p.sv * .08;
  v += n('MVP') * 9 + (n('우승') + n('금메달')) * 5 + n('왕') * 3 + n('글러브') * 2 + n('상') * 6 + n('올스타'); return Math.round(v);
}
const legacyRank = v => v >= 95 ? ['전설', '영구결번과 명예의 전당 만장일치 입성'] : v >= 65 ? ['명예의 전당', '첫 투표에서 명예의 전당에 올랐어요'] : v >= 38 ? ['프랜차이즈 스타', '구단이 은퇴 경기를 열어 줬어요'] : v >= 16 ? ['믿음직한 주전', '팬들이 오래 기억할 이름이에요'] : ['꿈을 이룬 선수', '프로 유니폼을 입은 것만으로 대단한 일이에요'];
/* ── 저장 ── */
const SLOTS = 5, KEY = 'fullcount-v1', store = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } } };
// 예전 기록 옮기기: 단계별 장비 → 카드, 코인 지급. 잘못된 카드는 버린다
function migratePit(S) { // 예전 구속·제구·변화 → 구종마다의 능력치와 새 투수 능력치
  const r = S.r; if (!Number.isFinite(r.vel) || Number.isFinite(r.k9)) return; const { vel: v, ctl: c, brk: m } = r, h = (a, b) => Math.round((a + b) / 2); Object.assign(r, { k9: h(v, m), h9: h(c, m), bb9: c, hr9: h(v, c), v0: { v, c, m } }); for (const a of ['vel', 'ctl', 'brk']) { delete r[a]; if (S.xp) delete S.xp[a]; }
}
function upgrade(S) {
  if (!S) return S; const ok = c => c && Object.hasOwn(GEAR, c.s) && [0, 1, 2, 3].includes(c.r) && Number.isInteger(c.b) && c.b >= 0 && c.b < BRAND.length;
  if (!S.eq) { S.eq = {}; for (const k in S.gear || {}) if (GEAR[k] && S.gear[k] > 0) S.eq[k] = { s: k, r: Math.min(3, S.gear[k] | 0), b: 0 }; S.inv = []; S.coin = 200; }
  migratePit(S); S.fb = cleanForm(S.fb, BATF, FB0); S.fp = cleanForm(S.fp, PITF, FP0); proMig(S); S.lk = cleanForm(S.lk, LOOK, LK0); S.fl ??= S.fb.pro || S.fp.pro || Object.keys(FB0).some(k => S.fb[k] !== FB0[k]) || Object.keys(FP0).some(k => S.fp[k] !== FP0[k]) ? 1 : 0; const pk = a => [...new Set((Array.isArray(a) ? a : []).filter(k => typeof k === 'string' && Object.hasOwn(PITCH, k)))]; S.ars = pk(S.ars).slice(0, ARS_MAX); if (S.ars.length < 2) S.ars = ['ff', 'cu']; S.pk = pk([...S.ars, ...pk(S.pk)]); const lo = S.r.v0 || { v: 40, c: 40, m: 40 }; delete S.r.v0; S.pr = cleanPr(S.pr, S.pk, lo);
  S.inv = (Array.isArray(S.inv) ? S.inv : []).filter(ok); for (const k in S.eq) if (!ok(S.eq[k]) || S.eq[k].s !== k) delete S.eq[k]; if (!(S.coin >= 0) || !isFinite(S.coin)) S.coin = 0; return cleanX(S);
}
const slots = () => { const a = store.get(KEY) || []; return Array.from({ length: SLOTS }, (_, i) => upgrade(a[i] || null)); }, saveSlot = (i, S) => { if (i === 'nat') return store.set(KEY + '-nat', S); const a = slots(); a[i] = S; return store.set(KEY, a); };
const encode = S => btoa(unescape(encodeURIComponent(JSON.stringify(S))));
// 붙여넣은 코드는 외부 입력이다. 모양을 확인하고 이름은 길이를 줄인다.
function decode(c) {
  try {
    const S = JSON.parse(decodeURIComponent(escape(atob(c.replace(/\s/g, ''))))), num = v => typeof v === 'number' && isFinite(v); if (S && S.r) migratePit(S);
    const text = /[<>&"']/; const scan = o => { for (const k in o) { if (text.test(k)) return false; const v = o[k]; if (typeof v === 'string' ? (k === 'name' || k === 'id' || k === 'team') && text.test(v) : v && typeof v === 'object' && !scan(v)) return false; } return true; };
    if (S.v !== 1 || !LEAGUES[S.lg] || !ROLES[S.role] || !teamById(S.team) || !['num', 'year', 'wk', 'lv', 'cash', 'pay', 'fans', 'age', 'gp', 'tp'].every(k => num(S[k])) || ![...HIT, ...PIT].every(a => num(S.r[a])) || !scan(S)) return null; S.name = String(S.name).slice(0, 10); return upgrade(S);
  } catch { return null; }
}
