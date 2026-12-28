// 풀카운트 — 화면 부품: 능력치 도형, 구종 궤적, 자원 표시, 폼 고르기
const TI = { // 훈련 아이콘
  cage: 'M4 18 16 6l3 3L7 21zM17 3a2.500 2.500 0 1 1 0 5 2.500 2.500 0 0 1 0-5z', gym: 'M2 9h3v6H2zm4-3h3v12H6zm9 0h3v12h-3zm4 3h3v6h-3zM9 11h6v2H9z', film: 'M12 5c5 0 9 4 10 7-1 3-5 7-10 7S3 15 2 12c1-3 5-7 10-7zm0 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', field: 'M12 2 22 12 12 22 2 12zm0 4-6 6 6 6 6-6z',
  long: 'M3 18C6 9 12 6 17 7V3l5 6-5 6v-4c-5-1-9 1-14 7z', pen: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 3a7 7 0 1 1 0 14 7 7 0 0 1 0-14zm0 4a3 3 0 1 0 0 6 3 3 0 0 0 0-6z', spin: 'M12 3a9 9 0 1 0 9 9h-3a6 6 0 1 1-6-6v3l5-4.500L12 0z', run: 'M13 2 4 14h6l-1 8 9-12h-6z', rest: 'M14 3a9 9 0 1 0 7 13A8 8 0 0 1 14 3z',
};
const tIcon = k => `<svg class="ti" viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="${TI[k]}"/></svg>`;
function radar(S, L) { // 능력치 오각형. 옅은 선은 80
  const n = L.length, pt = (i, v) => { const a = i / n * 6.2832 - 1.5708, r = 62 * clamp((v - 20) / 79, .05, 1); return [(110 + Math.cos(a) * r).toFixed(1), (88 + Math.sin(a) * r).toFixed(1)]; }, poly = f => L.map((a, i) => pt(i, f(a)).join()).join(' ');
  return `<svg class="radar" viewBox="0 0 220 176" role="img" aria-label="${L.map(a => `${ATTR[a][0]} ${rate(S, a)}`).join(', ')}">${[40, 60, 80, 99].map(v => `<polygon class="${v === 80 ? 'g8' : 'g'}" points="${poly(() => v)}"/>`).join('')}<polygon class="v" points="${poly(a => rate(S, a))}"/>${L.map((a, i) => { const g = i / n * 6.2832 - 1.5708, x = 110 + Math.cos(g) * 80, y = 88 + Math.sin(g) * 76; return `<text x="${x.toFixed(0)}" y="${(y + 1).toFixed(0)}">${ATTR[a][0]}</text><text class="n" x="${x.toFixed(0)}" y="${(y + 14).toFixed(0)}">${rate(S, a)}</text>`; }).join('')}</svg>`;
}
function pathSvg(k, hand = 1, big) { // 타자 쪽에서 본 구종 궤적: 점선은 안 휘었을 때, 실선은 실제
  const p = PITCH[k], ex = 38 + p.bx * hand * 52, ey = 40 - p.by * 46, w = p.wb; const d = w ? `M14 12 Q22 14 25 21 T33 26 T${ex} ${ey}` : p.arc > 1 ? `M12 26 Q24 -8 ${ex} ${ey}` : `M12 12 Q${30} 22 ${ex.toFixed(1)} ${ey.toFixed(1)}`;
  return `<svg class="pv${big ? ' big' : ''}" viewBox="0 0 76 76" aria-hidden="true"><rect x="22" y="18" width="32" height="42" rx="1"/><path class="s" d="M12 12 38 40"/><path class="r" d="${d}"/><circle cx="${ex.toFixed(1)}" cy="${ey.toFixed(1)}" r="5"/></svg>`;
}
const coinI = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#ffd257"/><circle cx="12" cy="12" r="6.500" fill="none" stroke="#a87b06" stroke-width="2"/></svg>', tokI = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1l10 6v10l-10 6L2 17V7z" fill="#58d68d"/><path d="M12 6l5 6-5 6-5-6z" fill="#0c3b22"/></svg>';
const purse = () => `<div class="purse"><button data-go="grow" aria-label="토큰 ${tokN()}개, 성장으로">${tokI}<b>${tokN()}</b></button><button data-go="shop" aria-label="코인 ${S.coin}개, 장비로">${coinI}<b>${S.coin.toLocaleString()}</b></button></div>`;
/* 폼 고르기: 선수 만들기와 허브가 함께 쓴다 */
let fkind = 'bat';
const formKinds = role => role === 'bat' ? ['bat'] : role === 'two' ? ['bat', 'pit'] : ['pit'];
function formH(o) {
  const K = formKinds(o.role); if (!K.includes(fkind)) fkind = K[0]; const T = fkind === 'bat' ? BATF : PITF, f = fkind === 'bat' ? o.fb : o.fp;
  return `${K.length > 1 ? `<div class="seg">${[['bat', '타격폼'], ['pit', '투구폼']].map(([k, n]) => `<button data-fkd="${k}" class="${fkind === k ? 'on' : ''}">${n}</button>`).join('')}</div>` : ''}<div class="row fr"><button data-frd="1">무작위로 섞기</button><button data-frd="0">기본으로</button></div>${Object.entries(T).map(([k, g]) => `<h3>${g.n}</h3><div class="fms">${Object.entries(g.o).map(([v, [n, d]]) => `<button data-fk="${k}" data-fv="${v}" class="${f[k] === v ? 'on' : ''}" aria-pressed="${f[k] === v}"><b>${n}</b><span>${d}</span></button>`).join('')}</div>`).join('')}<p class="note">${fkind === 'bat' ? '타격폼은 보이는 모습만 바꿔요. 성적에는 영향이 없으니 마음에 드는 폼을 고르세요.' : '팔 각도에 따라 공이 나오는 곳과 휘는 정도가 조금 달라져요. 나머지는 모습만 바꿔요.'}</p>`;
}
function bindForm(o, t, redraw) {
  const T = () => fkind === 'bat' ? BATF : PITF, key = () => fkind === 'bat' ? 'fb' : 'fp', done = () => { Snd.tap(); redraw(); formPreview(o, t(), fkind); };
  on('[data-fk]', b => { o[key()] = { ...o[key()], [b.dataset.fk]: b.dataset.fv }; done(); }); on('[data-fkd]', b => { fkind = b.dataset.fkd; done(); bgPos(fkind === 'bat' ? 0 : -17.6, true); }); on('[data-frd]', b => { o[key()] = b.dataset.frd === '1' ? randForm(T()) : { ...(fkind === 'bat' ? FB0 : FP0) }; done(); });
}
/* 구종: 배운 공은 계속 갖고 있고, 경기에는 6개까지 들고 나간다 */
function pitchTab() {
  const hand = S.thr === 'L' ? -1 : 1; return `<h2>구종 <small>경기에 ${S.ars.length}/${ARS_MAX}개</small></h2><p class="note">배운 공을 누르면 경기에 넣고 뺄 수 있어요. 지금 ${S.pk.length}개를 배웠고, 새 구종은 토큰 ${pitchCost() / 10}개예요.</p>${Object.entries(PGRP).map(([g, n]) => `<h3>${n}</h3><div class="ptl">${Object.entries(PITCH).filter(([, p]) => p.g === g).map(([k, p]) => { const has = S.pk.includes(k), use = S.ars.includes(k); return `<button ${has ? 'data-us' : 'data-ln'}="${k}" class="${use ? 'use' : has ? 'has' : ''}" style="--c:${p.c}">${pathSvg(k, hand)}<b>${p.n}</b><span>${Math.round(topSpeed(rate(S, 'vel')) * p.sp)}km</span><small>${use ? '사용 중' : has ? '쉬는 중' : `토큰 ${pitchCost() / 10}개`}</small></button>`; }).join('')}</div>`).join('')}`;
}
function bindPitch() {
  on('[data-us]', b => { const k = b.dataset.us; if (S.ars.includes(k)) { if (S.ars.length < 3) { Snd.no(); return flash('구종은 2개 이상 들고 나가야 해요'); } S.ars = S.ars.filter(x => x !== k); } else { if (S.ars.length >= ARS_MAX) { Snd.no(); return flash(`경기에는 ${ARS_MAX}개까지만 넣을 수 있어요`); } S.ars.push(k); } Snd.tap(); save(); hub(); });
  on('[data-ln]', async b => { const k = b.dataset.ln, c = pitchCost(), ok = S.gp >= c, r = await HUD.sheet(`<div class="lrn" style="--c:${PITCH[k].c}">${pathSvg(k, S.thr === 'L' ? -1 : 1, 1)}<div><p class="when">${PGRP[PITCH[k].g]}</p><h2>${PITCH[k].n}</h2><p>${PITCH[k].d}</p><p>예상 구속 ${Math.round(topSpeed(rate(S, 'vel')) * PITCH[k].sp)}km</p></div></div><p class="note">토큰 ${c / 10}개가 필요해요. 지금 ${tokN()}개가 있어요.</p><div class="row">${ok ? '<button data-r="0" class="pri">배우기</button>' : ''}<button data-r="1">${ok ? '나중에' : '닫기'}</button></div>`); if (r) return; S.gp -= c; S.pk.push(k); const put = S.ars.length < ARS_MAX; if (put) S.ars.push(k); Snd.fanfare(); save(); hub(); flash(put ? `${PITCH[k].n}, 이제 던질 수 있어요` : `${PITCH[k].n} 습득! 다른 공을 빼면 쓸 수 있어요`); });
}
