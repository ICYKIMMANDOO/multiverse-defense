// 매직넘버 — 시즌 목표와 연봉 협상
const GLN = ['안정적인 목표', '도전적인 목표', '대박 목표'], GLB = [.1, .25, .5], GLT = [2, 4, 7], GLP = [0, 3, 5], GLU = [3, 5, 8];
const GLS = { // 목표 종류: 이름, 지금 값, 보여 주는 법, 낮을수록 좋은지
  lv: ['승격', S => S.lv, (v, S) => `${LG(S).levels[Math.min(v, LG(S).levels.length - 1)]} 승격`], tw: ['1군 출전', S => S.topWk, v => `${LEAGUES[S.lg].levels.slice(-1)[0]}에서 ${v}주 뛰기`],
  h: ['안타', S => S.sb.h, v => `안타 ${v}개`], hr: ['홈런', S => S.sb.hr, v => `홈런 ${v}개`], rbi: ['타점', S => S.sb.rbi, v => `타점 ${v}개`],
  w: ['승리', S => S.sp.w, v => `${v}승`], sv: ['세이브', S => S.sp.sv, v => `세이브 ${v}개`], k: ['탈삼진', S => S.sp.k, v => `탈삼진 ${v}개`], era: ['평균자책점', S => S.sp.outs ? era(S.sp) : 0, v => `평균자책점 ${v.toFixed(2)} 이하`, 1],
};
const glOk = S => !S.hs && !S.guest, glNow = S => S.gl && S.gl.y === S.year ? S.gl : null, glCan = S => glOk(S) && !glNow(S) && S.wk <= 4 && 'train game'.includes(S.phase);
function goalKit(S) { // 지금 실력으로 예상되는 성적에 맞춰 세 단계를 만든다
  const W = LG(S).weeks, top = LG(S).levels.length - 1; if (!isTop(S)) return [['lv', S.lv + 1], ['tw', Math.max(3, Math.round(W * .25))], ['tw', Math.round(W * .6)]]; const b = isBat(S), n = 4, B = newBat(), o = [];
  if (b) { for (let i = 0; i < n; i++) addTo(B, simMyBat({ ...S, form: 0 }, W * 6)); } const h = B.h / n, hr = B.hr / n, rb = B.rbi / n;
  if (S.role === 'bat') return [['h', Math.round(h * .9)], ['hr', Math.max(3, Math.round(hr * 1.1))], ['rbi', Math.round(rb * 1.25)]];
  const eg = clamp(4.2 - (ovr(S) - 55) * .045, 2.3, 4.5), me = meAsPlayer(S), v = lvBase(S), P = newPit(); if (S.role === 'cl') { const q = simMyPit({ ...S, form: 0 }, W * 9); return [['sv', Math.round(q.sv / 3 * .9)], ['k', Math.round(q.k / 3 * 1.1)], ['era', Math.round(clamp(era(q) * .8, 1, eg - .4) * 100) / 100]]; }
  for (let i = 0; i < 120; i++) simInning(me, { con: v, pow: v, eye: v, spd: v }, P); const k = P.k / 120 * 5.8 * W; return b ? [['h', Math.round(h * .9)], ['k', Math.round(k)], ['hr', Math.max(3, Math.round(hr * 1.25))]] : [['w', Math.max(3, Math.round(W * .32))], ['k', Math.round(k * 1.08)], ['era', Math.round(clamp(era(P) * .8, 1.2, eg) * 100) / 100]];
}
const glText = (S, k, v) => GLS[k][2](v, S), glMet = (S, k, v) => k === 'lv' ? S.lv >= v : k === 'era' ? S.sp.outs >= LG(S).weeks * (S.role === 'cl' ? 5 : 9) && era(S.sp) <= v : GLS[k][1](S) >= v;
async function goalPick() { // 구단과 시즌 목표를 정한다
  if (!glCan(S)) return goalSheet(); const K = goalKit(S), r = await HUD.sheet(`<p class="when">${S.year} 시즌 · ${team().full}</p><h2>올해 목표를 정해요</h2><p>이루면 시즌이 끝날 때 보너스를 받아요. 목표가 클수록 보너스도 커요.</p><div class="col glk">${K.map(([k, v], i) => `<button data-r="${i}" class="gq${i}"><small>${GLN[i]}</small><b>${glText(S, k, v)}</b><span>보너스 ${money(S.pay * GLB[i], S.lg)}, 토큰 ${GLT[i]}개${GLP[i] ? ` · 못 이루면 신뢰 -${GLP[i]}` : ''}</span></button>`).join('')}<button data-r="9">나중에 정하기</button></div>`); if (r === 9 || !K[r]) return;
  S.gl = { y: S.year, i: r, k: K[r][0], v: K[r][1], d: 0 }; news(S, `${S.name}의 올해 목표는 ${glText(S, ...K[r])}`, '구단과 시즌 목표에 합의했어요.'); Snd.ok(); save();
}
const glPct = (S, g) => g.k === 'lv' ? glMet(S, g.k, g.v) ? 100 : S.gauge : g.k === 'era' ? 100 * clamp((S.wk - 1) / LG(S).weeks, 0, 1) : GLS[g.k][1](S) / g.v * 100;
const glLive = (S, g) => g.k === 'era' ? S.sp.outs ? `지금 ${era(S.sp).toFixed(2)}` : '아직 기록이 없어요' : g.k === 'lv' ? glMet(S, g.k, g.v) ? '달성!' : `승격 게이지 ${Math.round(S.gauge)}%` : `지금 ${GLS[g.k][1](S)} / ${g.v}`;
async function goalSheet() { const g = glNow(S); if (!g) return msg('시즌 목표', '<p>목표는 시즌이 시작하고 4주차까지 정할 수 있어요. 다음 시즌에 구단과 다시 이야기해요.</p>'); await HUD.sheet(`<p class="when">${GLN[g.i]}</p><h2>${glText(S, g.k, g.v)}</h2>${bar(glPct(S, g), 'y')}<p>${glLive(S, g)}</p><p class="note">이루면 시즌이 끝날 때 보너스 ${money(S.pay * GLB[g.i], S.lg)}, 토큰 ${GLT[g.i]}개, 감독 신뢰 ${GLU[g.i]}를 받아요.${g.k === 'era' ? ' 규정 이닝도 채워야 해요.' : ''}</p><div class="row"><button data-r="0" class="pri">확인</button></div>`); }
const goalCard = () => glCan(S) ? `<button id="xgl" class="ntc gln"><span><b>시즌 목표 정하기</b><small>구단과 목표를 정하고 보너스를 노려요</small></span></button>` : '';
function goalEnd(S) { // 시즌 결산에 넣을 줄
  const g = glNow(S); if (!g || g.d) return ''; const ok = glMet(S, g.k, g.v), v = S.pay * GLB[g.i]; g.d = ok ? 2 : 1; if (ok) { S.cash += v; S.gp += GLT[g.i] * 10; S.trust = clamp(S.trust + GLU[g.i], 0, 100); news(S, `${S.name}, 시즌 목표 달성`, `${glText(S, g.k, g.v)}. 구단이 보너스를 건넸어요.`); } else S.trust = clamp(S.trust - GLP[g.i], 0, 100);
  return `<div class="glr ${ok ? 'ok' : ''}"><small>시즌 목표</small><b>${glText(S, g.k, g.v)}</b><span>${ok ? `달성! 보너스 ${money(v, S.lg)}, 토큰 +${GLT[g.i]}` : `이번에는 닿지 못했어요${GLP[g.i] ? `. 신뢰 -${GLP[g.i]}` : ''}`}</span></div>`;
}
/* ── 연봉 협상 ── 구단이 속으로 정해 둔 한도가 있고, 인내심은 세 칸이다 */
function nego(S, o) {
  return new Promise(done => {
    const m = $('modal'), t = teamById(o.team), p0 = o.pay, y0 = o.yrs, own = o.team === S.team, free = !own || y0 > 1, mx = free ? o.lg === 'mlb' ? 8 : 6 : 1, mn = 1, cap = 1.04 + Math.random() * .16 + (own ? S.trust * .0012 : .04) + Math.min(.06, S.fans / 2e5) + agCap(S), wy = clamp(y0 + pick([-1, 0, 0, 1]), 1, mx); let q = 4, y = y0, hp = 3, say = `"${money(p0, o.lg)}에 ${y0}년이면 어떨까요? 생각이 있으면 말해 주세요."`, end = 0;
    const pay = () => Math.round(p0 * (1 + q * .03)), fit = () => cap - .035 * Math.abs(y - wy);
    const draw = () => {
      m.innerHTML = `<div class="sheet neg" role="dialog" aria-modal="true" style="--c:${t.c1};--k:${ink(t.c1)}"><p class="when">${t.full} 협상 테이블</p><p class="ngs">${say}</p><div class="nhp" aria-label="구단의 인내심 ${hp}칸 남음"><span>구단의 인내심</span>${[1, 2, 3].map(i => `<i class="${i <= hp ? 'on' : ''}"></i>`).join('')}</div>${end ? '' : agMemo(S, cap, wy)}${end ? `<div class="ngf"><b>${end === 2 ? '협상이 깨졌어요' : `연봉 ${money(o.pay, o.lg)}, ${o.yrs}년`}</b></div><div class="row"><button class="pri" id="ngx">확인</button></div>` : `<div class="ngr"><span>연봉</span><button data-n="q-" aria-label="연봉 낮추기" ${q <= 0 ? 'disabled' : ''}>-</button><b>${money(pay(), o.lg)}<small>${q ? `처음보다 +${q * 3}%` : '처음 조건'}</small></b><button data-n="q+" aria-label="연봉 올리기" ${q >= 16 ? 'disabled' : ''}>+</button></div>${mx > 1 ? `<div class="ngr"><span>기간</span><button data-n="y-" aria-label="기간 줄이기" ${y <= mn ? 'disabled' : ''}>-</button><b>${y}년<small>총 ${money(pay() * y, o.lg)}</small></b><button data-n="y+" aria-label="기간 늘리기" ${y >= mx ? 'disabled' : ''}>+</button></div>` : ''}<div class="col"><button class="pri" id="ngo">이 조건을 제안하기</button><button id="ngq">처음 조건으로 두기</button></div>`}</div>`; m.hidden = false;
      m.querySelectorAll('[data-n]').forEach(b => b.onclick = () => { const [k, d] = b.dataset.n, v = d === '+' ? 1 : -1; if (k === 'q') q = clamp(q + v, 0, 16); else y = clamp(y + v, mn, mx); Snd.tap(); draw(); const n = m.querySelector(`[data-n="${k}${d}"]`); if (n && !touch) n.focus(); });
      if ($('ngo')) $('ngo').onclick = offer; if ($('ngq')) $('ngq').onclick = () => { m.hidden = true; done(); }; if ($('ngx')) $('ngx').onclick = () => { m.hidden = true; done(); };
    };
    const offer = () => { const ov = 1 + q * .03 - fit(); if (ov <= 0) { o.pay = pay(); o.yrs = y; o.said = `협상으로 연봉 ${money(o.pay, o.lg)}, ${y}년에 합의했어요.`; say = pick(['"좋습니다. 그 조건으로 합시다!"', '"우리도 원하던 바예요. 악수합시다."']); end = 1; Snd.fanfare(); return draw(); }
      hp -= ov > .15 ? 2 : 1; Snd.no(); if (hp > 0) say = y !== wy && ov < .035 * Math.abs(y - wy) + .001 ? `"금액은 괜찮은데, 기간은 ${y > wy ? '조금 더 짧았으면' : '조금 더 길었으면'} 해요."` : ov > .15 ? '"그건 너무 많아요. 현실적으로 이야기합시다."' : ov > .06 ? '"음, 아직 차이가 있네요. 더 낮춰 주세요."' : '"거의 다 왔어요. 아주 조금만 낮춰 주세요."';
      else { hp = 0; if (!own && Math.random() < .55) { end = 2; o.no = 1; say = `"아쉽지만 여기까지예요." ${t.full} 구단이 제안을 거둬들였어요.`; } else { end = 1; o.said = '더는 어렵다고 해요. 처음 조건 그대로예요.'; say = '"처음 말씀드린 조건이 마지막이에요."'; } } draw(); };
    draw();
  });
}
function cleanGoal(S) { const g = S.gl, n = (v, a, b) => Number.isFinite(v) ? clamp(v, a, b) : a; S.gl = g && typeof g === 'object' && typeof g.k === 'string' && Object.hasOwn(GLS, g.k) && Number.isFinite(g.y) ? { y: g.y, i: Math.floor(n(g.i, 0, 2)), k: g.k, v: n(g.v, 0, 9999), d: Math.floor(n(g.d, 0, 2)) } : null; S.wo = Math.floor(n(S.wo, 0, 9999)); }
