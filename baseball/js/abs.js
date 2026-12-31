// 매직넘버 — 볼 판정과 피치클록. KBO는 ABS가 모든 공을 판정하고, MLB는 심판이 판정하되 이상하면 챌린지로 확인한다
const absMode = s => s.derby || s.drill || s.mo || s.nat || s.asg ? '' : s.my.lg === 'kbo' ? 'kbo' : S && S.hs ? '' : 'mlb';
const absEdge = P => Math.max(Math.abs(P.x) - ZONE.w, P.y - ZONE.t - .02, ZONE.b - .02 - P.y); // 존 경계에서 벗어난 거리(m). 음수면 존 안
function absSvg(P, big) { // 존과 공이 지나간 자리
  const f = Stage.cam.position.z < 0 ? -1 : 1, k = 100, W = ZONE.w * k, T = ZONE.t * k, B = ZONE.b * k, x = clamp(P.x * f * k, -W - 21, W + 21), y = clamp(P.y * k, B - 21, T + 21), ok = inZone(P.x, P.y);
  return `<svg class="absz${big ? ' big' : ''}" viewBox="${-W - 27} ${-T - 27} ${W * 2 + 54} ${T - B + 54}" aria-hidden="true"><rect x="${-W}" y="${-T}" width="${W * 2}" height="${T - B}" fill="rgba(255,255,255,.08)" stroke="#fff" stroke-width="2.500"/><path d="M${-W / 3} ${-T}V${-B}M${W / 3} ${-T}V${-B}M${-W} ${-T + (T - B) / 3}H${W}M${-W} ${-B - (T - B) / 3}H${W}" stroke="rgba(255,255,255,.28)" fill="none"/><circle cx="${x}" cy="${-y}" r="5.500" fill="${ok ? '#ffd257' : okC()}" stroke="#10241c" stroke-width="1.500"/></svg>`;
}
async function absCall(s, P, bat) { // 지켜본 공의 판정. true면 스트라이크
  const real = inZone(P.x, P.y), m = absMode(s); if (!m) return real;
  if (m === 'kbo') { const e = document.querySelector('#info .pi'); if (e && e.classList.contains('on')) { const o = e.querySelector('.absr'); if (o) o.remove(); e.insertAdjacentHTML('beforeend', `<div class="absr">${absSvg(P)}<span>ABS 판정<b>${real ? '스트라이크' : '볼'}</b></span></div>`); } Stage.boardMsg(real ? '스트라이크' : '볼', 'ABS 자동 판정', `${s.balls + (real ? 0 : 1)} - ${s.strikes + (real ? 1 : 0)}`); return real; }
  s.chl = s.chl || [2, 2]; const e = Math.abs(absEdge(P)), ump = e < .05 && chance(.17) ? !real : real, bad = bat ? ump : !ump, mine = s.mySide; if (s.inn > 9 && s.chx !== s.inn) { s.chx = s.inn; s.chl = s.chl.map(v => Math.max(1, v)); }
  if (bad && s.chl[mine] > 0 && (ump !== real || e < .035)) { if (!await absAsk(s, ump) || s.quit) return ump; await absShow(s, P, ump, real, mine); return real; }
  if (!bad && ump !== real && s.chl[1 - mine] > 0 && chance(.4)) { await HUD.call(ump ? '스트라이크' : '볼', '상대가 챌린지를 신청했어요', '', .8); await absShow(s, P, ump, real, 1 - mine); return real; }
  return ump;
}
const absAsk = (s, ump) => new Promise(ok => { // 두 번째 고민할 틈도 없이 짧게 묻는다. 가만히 있으면 그대로 진행
  const c = document.createElement('div'); c.id = 'chb'; c.innerHTML = `<p>심판 판정 <b>${ump ? '스트라이크' : '볼'}</b></p><button><b>챌린지</b><small>${s.chl[s.mySide]}번 남음</small><i></i></button>`; const on0 = Input.on; let t = 0, T = Opt.fast ? 1.7 : 2.4, end = false; const done = v => { if (end) return; end = true; Loop.fns.delete(f); c.remove(); Input.on = on0; ok(v); }, f = (_, dt) => { if (s.paused) return; t += dt; if (t > T || s.quit) done(false); }; Input.on = null; c.querySelector('i').style.animationDuration = T + 's'; c.querySelector('button').onpointerdown = e => { e.preventDefault(); e.stopPropagation(); Snd.resume(); Snd.tap(); done(true); }; c.querySelector('button').onclick = () => done(true); $('hud').append(c); Loop.fns.add(f);
});
async function absShow(s, P, ump, real, side) { // 전광판 확인 화면
  const flip = ump !== real; if (!flip) s.chl[side]--; const cm = Math.max(.1, Math.abs(absEdge(P)) * 100).toFixed(1), c = document.createElement('div'); c.id = 'absv'; c.innerHTML = `<small>ABS 챌린지 · ${s.T(side).full}</small>${absSvg(P, 1)}<b>확인 중</b><span>&nbsp;</span>`; $('hud').append(c); Snd.organ(); await wait(Opt.fast ? .5 : 1.1); c.classList.add(flip ? 'ok' : 'no'); c.querySelector('b').textContent = flip ? '판정 번복!' : '판정 유지'; c.querySelector('span').textContent = `존${real ? ' 안쪽' : ' 바깥'} ${cm}cm, ${real ? '스트라이크' : '볼'}. 챌린지 ${s.chl[side]}번 남음`; Stage.boardMsg(flip ? '판정 번복' : '판정 유지', 'ABS 챌린지', `${cm}cm`);
  if (flip === (side === s.mySide)) { Snd.cheer(.6); Snd.ok(); } else Snd.no(); await wait(Opt.fast ? .8 : 1.5); c.remove();
}
/* ── 피치클록: 화면에 숫자만 보여 준다. 넘겨도 벌칙이 없다 ── */
const ckMax = s => { const r = s.st.bases.some(Boolean); return s.my.lg === 'kbo' ? r ? 23 : 18 : r ? 18 : 15; };
function ckOn(s) { return s && !s.derby && !s.drill && !s.mo && !(S && S.hs); }
function ckGo(s, v) { s.ck = ckOn(s) ? v ?? ckMax(s) : null; }
Loop.fns.add((_, dt) => { const s = HUD.m, e = $('clk'); if (!e) return; const on = s && s.ck != null && (HUD.cur === 'bat' || HUD.cur === 'pit') && $('modal').hidden; if (e.hidden === !!on) e.hidden = !on; if (!on || s.paused) return; if (HUD.cur === 'pit' ? !s.mph : (s.pt ?? -1) < 0) s.ck = Math.max(0, s.ck - dt); const n = Math.ceil(s.ck); if (e.v !== n) { e.v = n; e.firstChild.textContent = n; e.classList.toggle('lo', n < 6); } });
