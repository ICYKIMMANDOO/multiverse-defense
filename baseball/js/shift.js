// 매직넘버 — 수비 시프트: 상대 내야진이 내 타구 방향에 맞춰 움직인다. 2루 양쪽에 내야수 둘씩 서는 실제 규칙 안에서만 옮긴다
const DEF0 = DEF.map(d => d.slice()), SHP = { // 좌타자가 당겨 치는 쪽(오른쪽) 기준. 다른 방향은 뒤집어 쓴다
  2: [19.5, -29.5], 3: [13.5, -44], 4: [-11.5, -34], 5: [-1.8, -41.5], 6: [-29, -77], 7: [7, -92], 8: [41, -74],
}, SHI = { 2: [14.5, -20], 3: [9, -37], 4: [-14.5, -20], 5: [-9, -37] }, SHM = { 2: 4, 4: 2, 3: 5, 5: 3, 6: 8, 7: 7, 8: 6 };
function shDef(d, go) { // d: 1 오른쪽으로, -1 왼쪽으로, 2 앞으로, 0 제자리. go: 치고 달리기에 맞춰 2루수가 베이스로
  DEF.forEach((q, i) => { let p = DEF0[i]; p = [p[1], p[2]]; if (d === 1 && SHP[i]) p = SHP[i]; if (d === -1 && SHP[SHM[i]]) { p = i === 4 ? [-20, -29] : i === 2 ? [14.5, -31] : SHP[SHM[i]].map((v, j) => j ? v : -v); } if (d === 2 && SHI[i]) p = SHI[i]; if (go && i === 3) p = [3.2, -39]; q[1] = p[0]; q[2] = p[1]; });
}
const shOk = s => S && !S.hs && !S.guest && !s.mo && !s.derby && !s.drill && !s.asg && isBat(S);
function shLean(S) { // 최근 타구 100개에서 당겨 친 비율과 밀어 친 비율
  const bh = S.bat === 'L' ? -1 : 1, L = S.hz.s, n = L.length; if (n < 15) { const p = clamp(.36 + (rate(S, 'pow') - 55) * .006, .3, .55); return { p, o: .24, n }; } let a = 0, b = 0; for (const [x, z] of L) { const g = Math.atan2(x, -z) * 57.3 * bh; if (g < -12) a++; else if (g > 12) b++; } return { p: a / n, o: b / n, n };
}
function shPick(s) { // 이번 타석의 시프트
  const bh = s.me.bh, B = s.st.bases, late = s.inn > 5 && Math.abs(s.score[0] - s.score[1]) < 3; if ((s.bnt || s.sn && s.sn.k === 'bunt' && chance(.6)) && s.st.outs < 2 && (B[0] || B[1] || late)) return 2; if ((s.shB || 0) > 1) return 0;
  if (s.shD === undefined) { const L = shLean(S), r = Math.random(), love = { dt: .95, sm: .7, ht: .6 }[bsKind(s.opp.id)] || .5; s.shD = r > love ? 0 : L.p >= .41 && L.p >= L.o ? -bh : L.o >= .41 ? bh : 0; } return B[2] && s.st.outs < 2 && late && chance(.5) ? 2 : s.shD;
}
const shSide = d => d > 0 ? ['오른쪽', '왼쪽', '3루 쪽'] : ['왼쪽', '오른쪽', '1루 쪽'];
function shSvg() { const p = ([x, z]) => [22 + x * .62, 40 + z * .62], dot = (i) => { const [x, y] = p([DEF[i][1], DEF[i][2]]); return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.7"/>`; }; return `<svg viewBox="0 0 44 42" aria-hidden="true"><path d="M22 40 5 23 22 6 39 23z"/>${[2, 3, 4, 5].map(dot).join('')}</svg>`; }
const shChip = s => { const d = s.shK; if (!d) return ''; return `<p class="shc">${shSvg()}<span>${d === 2 ? '전진 수비<br>강하게 치면 뚫려요' : `시프트<br>${shSide(d)[2]}이 비었어요`}</span></p>`; };
const chipIn = h => { const e = document.querySelector('#info .mu'); if (!e || !h) return; let b = document.querySelector('#info .sfc'); if (!b) { e.insertAdjacentHTML('afterend', '<div class="sfc"></div>'); b = e.nextSibling; } b.insertAdjacentHTML('beforeend', h); }, shShow = s => chipIn(shChip(s));
async function shIn(s) { // 타석에 들어서면 야수들이 자리를 옮긴다
  s.shK = s.shL = 0; s.paB = null; if (!shOk(s)) return; const d = shPick(s), go = s.sn && s.sn.k === 'hnr'; s.shK = s.shL = d; if (!d && !go) { if (s.shB === 2 && !s.shQ) { s.shQ = 1; note('시프트가 풀렸어요', '상대가 원래 자리로 돌아갔어요'); } return; }
  const M = [2, 3, 4, 5, 6, 7, 8].map(i => { const p = Stage.people['d' + i]; return p && { p, i, x: p.root.position.x, z: p.root.position.z }; }).filter(Boolean); shDef(d, go); shShow(s); s.fresh = false; let t = 0; const T = Opt.fast ? .05 : 1.15;
  M.forEach(m => { m.tx = DEF[m.i][1]; m.tz = DEF[m.i][2]; m.on = hyp(m.x, m.z, m.tx, m.tz) > .8; }); const f = dt => { if (HUD.m !== s) return Loop.fns.delete(f); t += dt; const u = clamp(t / T, 0, 1); for (const m of M) { if (!m.on) continue; m.p.root.position.x = lerp(m.x, m.tx, u); m.p.root.position.z = lerp(m.z, m.tz, u); if (u < 1) runTo(m.p, m.tx, m.tz, .5); else stopAt(m.p, POSE.ready, 0, 0); } if (u >= 1) Loop.fns.delete(f); }; Loop.fns.add(f);
  if (d && s.shS !== d) { s.shS = d; Snd.organ && !s.shT && Snd.tap(); const n = shSide(d); await HUD.call(d === 2 ? '전진 수비' : '수비 시프트', d === 2 ? '내야수들이 앞으로 나왔어요. 번트는 어렵고, 강한 땅볼은 잘 빠져요' : `${n[1]}이 비었어요. 그쪽으로 치거나 번트를 대 보세요`, '', s.shT ? .9 : 1.7); s.shT = 1; } else await wait(Opt.fast ? .1 : .5);
}
function shOut(s) { // 타석이 끝난 뒤: 시프트를 뚫었는지
  const d = s.shL, b = s.paB, c = s.last && s.last.code; s.shL = 0; s.paB = null; if (s.isBunt && ['1B', 'SH', 'E'].includes(c)) s.bnt = 1; else if (c === 'K') s.bnt = 0; if (!d || !b) return; const hit = c === '1B' || c === '2B' || c === '3B' || c === 'E', low = b.la < 13;
  if (d === 2) { if (hit && low && !s.isBunt) shWin(s, '전진 수비를 뚫었어요!', '강한 타구로 내야를 갈랐어요'); return; }
  if (hit && low && b.spray * d < -6) shWin(s, '시프트를 뚫었어요!', s.isBunt ? `비어 있는 ${shSide(d)[2]}으로 번트를 댔어요` : `비어 있는 ${shSide(d)[1]}으로 보냈어요`); else if ((c === 'GO' || c === 'DP') && b.spray * d > 5 && !s.shC) { s.shC = 1; note('시프트에 걸렸어요', '늦게 치면 반대쪽으로 밀어 칠 수 있어요'); }
}
function shWin(s, t, b) { s.shB = (s.shB || 0) + 1; s.R.shf = (s.R.shf || 0) + 1; S.gp += 10; S.shw = Math.min(9999, (S.shw || 0) + 1); note(t, `${b}. 토큰 +1`); Snd.up(); if (s.shB === 2) news(S, `${S.name}, 시프트를 무력화`, `${s.opp.full} 내야진이 결국 원래 자리로 돌아갔어요.`); }
{ const bp = Match.prototype.batPA; Match.prototype.batPA = async function () { try { return await bp.call(this); } finally { this.shK = 0; shDef(0); } }; const df = Match.prototype.dressField; Match.prototype.dressField = function () { if (!this.shK) shDef(0); return df.call(this); }; }
async function paOut(s) { if (!S || s.quit) return; shOut(s); await snOut(s); } // 내 타석이 끝날 때마다
