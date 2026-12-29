// 풀카운트 — 캘린더: 날짜가 있는 시즌 일정, 결과 기록, 경기 앞뒤 연출
const DOW = ['일', '월', '화', '수', '목', '금', '토'], DAY = 864e5, HSD = [0, 14, 28, 98, 105, 112];
const dayAt = (y, m, d, w) => { let t = Date.UTC(y, m, d); while (new Date(t).getUTCDay() !== w) t += DAY; return t; }; // 그날 이후 첫 w요일
const dMon = t => new Date(t).getUTCMonth(), dNum = t => new Date(t).getUTCDate(), dDow = t => new Date(t).getUTCDay(), dText = t => `${dMon(t) + 1}월 ${dNum(t)}일 (${DOW[dDow(t)]})`;
/* 기록: S.cal = { y, w: { 주차: [[결과(1승 0패 2무), 우리, 상대, 참여(2 직접 1 자동 0 동료), 내 기록]] }, p: [[상대, 홈, 결과, ...]] } */
const calOf = S => S.cal && S.cal.y === S.year ? S.cal : S.cal = { y: S.year, w: {}, p: [] };
const mkScore = r => { const a = 1 + (Math.random() * 6 | 0) + (chance(.3) ? 2 : 0); return r === 2 ? [a, a] : r ? [a + 1 + (Math.random() * 3 | 0), a - 1] : [a - 1, a + 1 + (Math.random() * 3 | 0)]; };
const calLine = R => [R.bat.pa ? `${R.bat.ab}타수 ${R.bat.h}안타${R.bat.hr ? ` ${R.bat.hr}홈런` : ''}${R.bat.rbi ? ` ${R.bat.rbi}타점` : ''}` : '', R.pit.outs || R.pit.h || R.pit.bb ? `${ip(R.pit.outs)}이닝 ${R.pit.er}자책 ${R.pit.k}탈삼진` : ''].filter(Boolean).join(', ');
const resOf = v => v === null ? 2 : v ? 1 : 0, calRow = (r, R) => [r, ...(R && R.score || mkScore(r)), R ? R.auto ? 1 : 2 : 0, R ? calLine(R) : ''];
function calRec(S, wr, R) { calOf(S).w[S.wk] = wr.map((r, i) => !i && R ? calRow(resOf(R.win), R) : calRow(r)); }
function calPost(S, opp, home, win, R) { calOf(S).p.push([opp, home ? 1 : 0, ...calRow(win ? 1 : 0, R)]); }
function cleanCal(S) {
  const c = S.cal, n = (v, b) => Number.isFinite(v) ? clamp(Math.floor(v), 0, b) : 0; if (!c || typeof c !== 'object' || !Number.isFinite(c.y)) { delete S.cal; return; }
  const row = a => [n(a[0], 2), n(a[1], 99), n(a[2], 99), n(a[3], 2), typeof a[4] === 'string' ? a[4].slice(0, 60) : ''], o = { y: c.y, w: {}, p: [] };
  for (const k in c.w && typeof c.w === 'object' ? c.w : {}) if (/^[1-9]\d?$/.test(k) && Array.isArray(c.w[k])) o.w[k] = c.w[k].filter(Array.isArray).slice(0, 6).map(row);
  o.p = (Array.isArray(c.p) ? c.p : []).filter(a => Array.isArray(a) && typeof a[0] === 'string' && teamById(a[0])).slice(0, 40).map(a => [a[0], a[1] ? 1 : 0, ...row(a.slice(2))]); S.cal = o;
}
const cdMemo = {};
function calDays(S) { // 이번 시즌 모든 경기 {t, wk, opp, home, res}
  const c = calOf(S); if (S.hs) { const t0 = dayAt(S.year, 3, 1, 6); return HSD.map((d, i) => ({ t: t0 + d * DAY, wk: i + 1, opp: hsOpp({ ...S, hs: { ...S.hs, i } }), home: i % 2 === 0, res: (c.w[i + 1] || [])[0], n: HSCHED[S.lg][i] })).filter(d => d.res || !S.hs.out); }
  const key = [S.lg, S.year, S.team].join(), t0 = dayAt(S.year, 2, 24, 2), W = LG(S).weeks; const L = cdMemo[key] ||= Array.from({ length: W }, (_, i) => [0, 1].flatMap(h => { const p = pairings({ lg: S.lg, year: S.year, wk: i + 1 }, h).find(p => p.includes(S.team)); return [0, 1, 2].map(k => ({ t: t0 + (i * 7 + h * 3 + k) * DAY, wk: i + 1, k: h * 3 + k, opp: p[0] === S.team ? p[1] : p[0], home: p[0] === S.team })); })).flat();
  const o = L.map(d => ({ ...d, res: (c.w[d.wk] || [])[d.k] })), p0 = t0 + (W * 7 + 2) * DAY, pt = i => p0 + (i + (i >> 1)) * DAY; c.p.forEach((a, i) => o.push({ t: pt(i), wk: 99, opp: a[0], home: !!a[1], res: a.slice(2), n: '포스트시즌' }));
  if (S.phase === 'post' && S.post) { const P = S.post; o.push({ t: pt(c.p.length), wk: 99, opp: P.plan[P.i].opp, home: (P.w + P.l) % 2 === 0, n: P.plan[P.i].n }); } return o;
}
const calNext = (S, D = calDays(S)) => 'end offer draft'.includes(S.phase) ? null : D.find(d => !d.res && (d.wk === 99 || d.wk >= S.wk));
function calSum(S) { // [승, 패, 무]
  if (S.hs) return [S.hs.w, S.hs.l, 0]; if (isTop(S) && S.stand[S.team]) return S.stand[S.team].slice(); const o = [0, 0, 0]; for (const k in calOf(S).w) S.cal.w[k].forEach(r => o[[1, 0, 2][r[0]]]++); return o;
}
const recT = a => `${a[0]}승 ${a[1]}패${a[2] ? ` ${a[2]}무` : ''}`, streakOf = D => { const r = D.filter(d => d.res && d.res[0] !== 2).map(d => d.res[0]); let n = 0; while (n < r.length && r[r.length - 1 - n] === r[r.length - 1]) n++; return [r[r.length - 1], n]; };
/* ── 그리기 ── */
const RK = ['패', '승', '무'], RC1 = ['l', 'w', 'd'];
function calCell(t, d, o = {}) { const T = d && teamById(d.opp), r = d && !o.hide && d.res; return `<button data-d="${t}" class="cd ${d ? 'g' : ''} ${r ? RC1[r[0]] + (r[3] === 2 ? ' me' : '') : ''} ${o.now === t ? 'now' : ''}" ${d ? `style="--c:${T.c1};--k:${ink(T.c1)}"` : 'tabindex="-1"'} ${d ? `aria-label="${dText(t)} ${T.full}${r ? ' ' + RK[r[0]] : ''}"` : ''}><i>${o.dow ? DOW[dDow(t)] : dNum(t)}</i>${d ? `<b>${T.ab.slice(0, 3)}</b><em>${r ? RK[r[0]] : d.home ? '홈' : '원정'}</em>` : ''}</button>`; }
function calGrid(y, m, D, o = {}) { const t0 = Date.UTC(y, m, 1), n = new Date(Date.UTC(y, m + 1, 0)).getUTCDate(), by = new Map(D.map(d => [d.t, d])); return `<div class="cg"><div class="ch">${DOW.map(d => `<span>${d}</span>`).join('')}</div><div class="cb">${'<span></span>'.repeat(dDow(t0))}${Array.from({ length: n }, (_, i) => { const t = t0 + i * DAY; return calCell(t, by.get(t), { now: o.now, hide: o.hide && o.hide.has(t) }); }).join('')}</div></div>`; }
function calStrip() { // 홈 화면의 이번 주
  const D = calDays(S), nx = calNext(S, D), L = S.hs ? D : D.filter(d => d.wk === (nx || D[D.length - 1]).wk).slice(-6); return `<button id="xcal" class="cst" aria-label="캘린더 열기"><span class="cth"><b>${nx ? dText(nx.t) : '일정 종료'}</b><span>${recT(calSum(S))}</span><em>캘린더</em></span><span class="csr">${L.map(d => { const T = teamById(d.opp), r = d.res; return `<span class="${r ? RC1[r[0]] : ''} ${nx && d.t === nx.t ? 'now' : ''}" style="--c:${T.c1};--k:${ink(T.c1)}"><i>${S.hs ? `${dMon(d.t) + 1}.${dNum(d.t)}` : DOW[dDow(d.t)]}</i><b>${T.ab.slice(0, 3)}</b><u>${r ? RK[r[0]] : ''}</u></span>`; }).join('')}</span></button>`;
}
function calSheet() {
  const D = calDays(S), nx = calNext(S, D), ms = [...new Set(D.map(d => dMon(d.t)))], m = $('modal'); let mo = dMon((nx || D[D.length - 1]).t), sel = nx ? nx.t : D[D.length - 1].t;
  return new Promise(done => { const draw = () => {
    const L = D.filter(d => dMon(d.t) === mo && d.res), s = [0, 0, 0]; L.forEach(d => s[[1, 0, 2][d.res[0]]]++); const d = D.find(x => x.t === sel), i = ms.indexOf(mo), T = d && teamById(d.opp), r = d && d.res;
    m.innerHTML = `<div class="sheet wide cal" role="dialog" aria-modal="true"><div class="cmh"><button data-m="-1" aria-label="이전 달" ${i ? '' : 'disabled'}>‹</button><div><b>${mo + 1}월</b><span>${S.year}년 · ${L.length ? recT(s) : '경기 전'}</span></div><button data-m="1" aria-label="다음 달" ${i < ms.length - 1 ? '' : 'disabled'}>›</button></div>${calGrid(S.year, mo, D, { now: nx && nx.t })}<div class="cdt">${d ? `<b>${dText(d.t)} ${T.full}${d.home ? ' 홈' : ' 원정'}</b><span>${r ? `${RK[r[0]]} ${r[1]}:${r[2]}${r[4] ? ` · ${esc(r[4])}` : ''}` : d.n || (d.k ? '동료들이 뛰는 경기예요' : '내가 뛰는 경기예요')}</span>` : '<span>날짜를 누르면 경기 내용이 나와요.</span>'}</div><div class="row"><button class="pri" id="cok">닫기</button></div></div>`; m.hidden = false;
    m.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { mo = ms[i + +b.dataset.m]; sel = 0; Snd.tap(); draw(); }); m.querySelectorAll('.cd.g').forEach(b => b.onclick = () => { sel = +b.dataset.d; Snd.tap(); draw(); }); const q = m.querySelector(`[data-d="${sel}"]`); if (q) q.classList.add('sel'); $('cok').onclick = () => { Snd.tap(); m.hidden = true; done(); };
  }; draw(); });
}
/* ── 연출 ── 화면을 누르면 빨리 넘어간다 */
function fxLayer(cls, html) { let e = $('fxl'); if (!e) { e = document.createElement('div'); e.id = 'fxl'; document.body.append(e); } e.className = cls; e.innerHTML = html; e.hidden = false; e.skip = false; e.onpointerdown = () => { e.skip = true; }; void e.offsetWidth; e.classList.add('in'); return e; }
const fxNap = (e, s) => new Promise(ok => { if (e.skip) return ok(); let t = 0; const f = (_, dt) => { t += dt; if (t >= s || e.skip) { Loop.fns.delete(f); ok(); } }; Loop.fns.add(f); });
const fxOut = e => { const k = e.key = {}; e.classList.add('out'); setTimeout(() => { if (e.key === k && e.classList.contains('out')) { e.hidden = true; e.innerHTML = ''; } }, 420); };
const vsSide = (t, c, sub, big) => `<div class="vh ${c}" style="--c:${t.c1};--k:${ink(t.c1)};--c2:${t.c2}"><div>${big}<b>${t.ab}</b><span>${t.full}</span><small>${sub}</small></div></div>`;
async function vsIn(c) { // 경기 전: 두 팀이 부딪친다
  if (Opt.fast || c.nofx) return null; const rec = t => { const r = !S.hs && !c.nat && isTop(S) && S.stand[t.id]; return r ? recT(r) : t === c.my ? '우리 팀' : '상대 팀'; }, [a, h] = c.home ? [c.opp, c.my] : [c.my, c.opp], nx = !c.nat && calNext(S);
  const e = fxLayer('vsx', `${vsSide(a, 'a', rec(a), '')}${vsSide(h, 'h', rec(h), '')}<div class="vm"><i>대</i></div><p class="vt"><b>${c.title || '정규시즌'}</b>${nx ? `<span>${dText(nx.t)}</span>` : ''}</p>`); Snd.whiff(); await fxNap(e, .34); if (!e.skip) { Snd.boom(); Snd.cheer(.6); } await fxNap(e, 1.5); return e;
}
async function finale(c, R) { // 경기 종료: 최종 점수와 승패
  if (Opt.fast || !R.score) return; const w = resOf(R.win), me = c.home ? 'h' : 'a', [a, h] = c.home ? [c.opp, c.my] : [c.my, c.opp], sc = c.home ? [R.score[1], R.score[0]] : R.score; const e = fxLayer('vsx fin', `${vsSide(a, 'a', '', '<em>0</em>')}${vsSide(h, 'h', '', '<em>0</em>')}<div class="vs1 ${RC1[w]}"><b>${['패배', '승리', '무승부'][w]}</b></div><p class="vt"><b>경기 종료</b></p>`);
  Snd.whiff(); await fxNap(e, .4); const N = e.querySelectorAll('em'), mx = Math.max(...sc); for (let i = 1; i <= mx; i++) { sc.forEach((v, k) => { if (i <= v) N[k].textContent = i; }); Snd.tap(); await fxNap(e, Math.min(.13, 1 / mx)); } sc.forEach((v, k) => N[k].textContent = v); await fxNap(e, .3); e.classList.add('hit'); e.querySelector('.' + me).classList.add('mine'); Snd.boom(); w === 1 ? (Snd.cheer(1), Snd.fanfare()) : w ? 0 : Snd.no(); await fxNap(e, 1.5); fxOut(e);
}
async function calShow(S, wk0, wk1, o = {}) { // 달력이 넘어가며 결과가 찍힌다
  const D = calDays(S), L = D.filter(d => d.res && (o.post ? d === D.filter(x => x.wk === 99 && x.res).pop() : d.wk >= wk0 && d.wk <= wk1)); if (!L.length) return; const hide = new Set(L.map(d => d.t)), rec = calSum(S), cnt = !o.post; if (cnt) L.forEach(d => rec[[1, 0, 2][d.res[0]]]--); let mo = -1; const many = L.length > 6, sp = Opt.fast ? .4 : 1;
  const e = fxLayer('cax', `<div class="cw"><div class="cwh"><b></b><span>${o.post ? '포스트시즌' : recT(rec)}</span></div><div class="cwg"></div><div class="cwf"></div></div>`), H = e.querySelector('.cwh b'), G = e.querySelector('.cwg'), Q = e.querySelector('.cwh span'), F = e.querySelector('.cwf'); const page = m => { mo = m; H.textContent = `${m + 1}월`; G.innerHTML = calGrid(S.year, m, D, { hide }); G.classList.remove('pg'); void G.offsetWidth; G.classList.add('pg'); }; page(dMon(L[0].t)); await fxNap(e, .45 * sp);
  for (const [i, d] of L.entries()) {
    if (dMon(d.t) !== mo) { page(dMon(d.t)); Snd.whiff(); await fxNap(e, .3 * sp); } const mine = d.res[3] === 2 || S.hs || !many && !d.k; const old = G.querySelector('.now'); if (old) old.classList.remove('now'); let c = G.querySelector(`[data-d="${d.t}"]`); c.classList.add('now'); if (mine && !many) await fxNap(e, .35 * sp);
    hide.delete(d.t); c.outerHTML = calCell(d.t, d, { now: d.t }); c = G.querySelector(`[data-d="${d.t}"]`); c.classList.add(mine && !many ? 'slam' : 'pop'); if (cnt) { rec[[1, 0, 2][d.res[0]]]++; Q.textContent = recT(rec); }
    if (!e.skip) { if (mine && !many) { Snd.boom(); d.res[0] === 1 ? Snd.cheer(.7) : 0; } else Snd.tone(d.res[0] === 1 ? 740 : 420, .07, .12, 'triangle'); } if (mine && !many) { const T = teamById(d.opp); F.innerHTML = `<b class="${RC1[d.res[0]]}">${RK[d.res[0]]} ${d.res[1]}:${d.res[2]}</b><span>${T.full}전${d.res[4] ? `<br>${esc(d.res[4])}` : ''}</span>`; F.className = 'cwf on'; } await fxNap(e, (mine && !many ? .95 : many ? .06 : .17) * sp);
  }
  const [sr, sn] = streakOf(D), nx = calNext(S, D), bits = []; if (sn > 2) bits.push(`<b class="${RC1[sr]} st">${sn}연${RK[sr]}${sr ? '!' : ''}</b>`); if (o.rk !== undefined && isTop(S) && !S.hs && cnt) { const r = rows(S).findIndex(x => x.id === S.team) + 1, m = o.rk - r; bits.push(`<b>${r}위${m ? `<i class="${m > 0 ? 'w' : 'l'}">${m > 0 ? '▲' : '▼'}${Math.abs(m)}</i>` : ''}</b>`); } if (nx) bits.push(`<span>다음 경기<br>${dText(nx.t)} ${teamById(nx.opp).ab}</span>`);
  if (bits.length) { F.innerHTML = bits.join(''); F.className = 'cwf'; void F.offsetWidth; F.className = 'cwf on'; if (nx && dMon(nx.t) === mo) { const p = G.querySelector('.now'), c = G.querySelector(`[data-d="${nx.t}"]`); p && p.classList.remove('now'); c && c.classList.add('now'); } if (sn > 2 && sr && !e.skip) Snd.up(); e.skip = false; await fxNap(e, 1.9 * sp); } fxOut(e);
}
