// 풀카운트 — 장비 팩: 경기로 모은 코인으로 열고, 카드로 장비를 맞춘다
const cardUp = c => GEAR_UP[c.r], cardN = c => `${BRAND[c.b]} ${GEAR[c.s].n}`, cardA = c => [GEAR[c.s].a, GEAR[c.s].b].filter(a => a && attrsOf(S).includes(a)).map(a => ATTR[a][0]).join('·');
const mySlots = S => Object.keys(GEAR).filter(k => GEAR[k].k === 'all' || (GEAR[k].k === 'bat' ? isBat(S) : isPit(S)));
function rollPack(S, id) { const P = PACKS[id], out = []; for (let i = 0; i < P.q; i++) { let v = Math.random() * 100, r = 0; const od = i === 0 && P.first ? P.first : P.odds; while (r < 3 && v >= od[r]) v -= od[r++]; out.push({ s: pick(mySlots(S)), r, b: rand(4) | 0 }); } return out.sort((a, b) => a.r - b.r); }
const cardH = (c, x = '') => `<div class="card r${c.r}">${x}<em>${RAR[c.r]}</em><b>${cardN(c)}</b><span>${cardA(c)} +${cardUp(c)}</span></div>`;
function setInfo() { const n = [0, 0, 0, 0]; mySlots(S).forEach(k => S.eq[k] && n[S.eq[k].b]++); const b = n.indexOf(Math.max(...n)); return { b, n: n[b], up: setUp(S) }; }
let invN = 24;
function shopTab() {
  const T = setInfo(), inv = S.inv.map((c, i) => ({ ...c, i })).sort((a, b) => b.r - a.r || a.s.localeCompare(b.s)), junk = junkOf();
  return `<div class="pts"><div><b>${S.coin.toLocaleString()}</b><small>코인</small></div><div><b>${S.inv.length}</b><small>보관 중인 카드</small></div></div><p class="note">코인은 경기를 할 때마다 받아요. 직접 뛰고 활약하면 더 많이 받아요.</p><h2>장비 팩</h2><div class="packs">${Object.entries(PACKS).map(([k, p]) => `<button data-pk="${k}" class="pk-${k}" ${S.coin < p.c ? 'disabled' : ''}><b>${p.n}</b><span>${p.d}</span><em>${p.c} 코인</em></button>`).join('')}</div><p class="note">${Object.values(PACKS).map(p => `${p.n}: ${p.odds.map((v, i) => v ? `${RAR[i]} ${v}%` : '').filter(Boolean).join(', ')}${p.first ? ' (1장은 에픽 이상)' : ''}`).join('<br>')}</p><h2>착용 장비</h2><div class="setb"><b>${T.n ? `${BRAND[T.b]} ${T.n}개 착용` : '착용한 장비가 없어요'}</b><span>같은 브랜드 3개면 모든 능력치 +1, 5개면 +3${T.up ? `. 지금 +${T.up} 적용 중` : ''}</span></div><div class="cards">${mySlots(S).map(k => S.eq[k] ? `<button data-eq="${k}">${cardH(S.eq[k])}</button>` : `<div class="card no"><em>비어 있음</em><b>${GEAR[k].n}</b><span>${[GEAR[k].a, GEAR[k].b].filter(a => a && attrsOf(S).includes(a)).map(a => ATTR[a][0]).join('·')}</span></div>`).join('')}</div>${S.inv.length ? `<h2>보관함</h2><div class="row"><button id="pbest">좋은 장비로 장착</button><button id="psell" ${junk.length ? '' : 'disabled'}>남는 카드 팔기</button></div><div class="cards">${inv.slice(0, invN).map(c => `<button data-in="${c.i}">${cardH(c)}</button>`).join('')}</div>${inv.length > invN ? '<div class="row"><button id="pmore">더 보기</button></div>' : ''}` : ''}`;
}
// 팔아도 되는 카드: 착용 중인 것보다 등급이 낮고 브랜드도 이득이 없는 것
const junkOf = () => S.inv.map((c, i) => i).filter(i => { const c = S.inv[i], e = S.eq[c.s]; return e && (c.r < e.r || c.r === e.r && c.b === e.b); });
function equip(i) { const c = S.inv.splice(i, 1)[0], o = S.eq[c.s]; if (o) S.inv.push(o); S.eq[c.s] = c; }
function equipBest() { // 등급이 높은 것부터, 같은 등급이면 많이 모인 브랜드로
  const cnt = [0, 0, 0, 0]; [...S.inv, ...Object.values(S.eq)].forEach(c => cnt[c.b]++); mySlots(S).forEach(k => { let b = -1, v = S.eq[k] ? S.eq[k].r * 1000 + cnt[S.eq[k].b] : -1; S.inv.forEach((c, i) => { const q = c.r * 1000 + cnt[c.b]; if (c.s === k && q > v) { v = q; b = i; } }); if (b >= 0) equip(b); });
}
async function openPack(id) {
  const P = PACKS[id]; if (S.coin < P.c || busy) return Snd.no(); if (S.inv.length > 180) return msg('보관함이 가득 찼어요', '<p>남는 카드를 먼저 팔아 주세요.</p>'); S.coin -= P.c; const cs = rollPack(S, id); S.inv.push(...cs); save(); const top = cs[cs.length - 1].r; Snd.drum(0); Snd.drum(.25); setTimeout(() => top > 1 ? Snd.fanfare() : Snd.up(), 500 + cs.length * 180);
  const r = await HUD.sheet(`<p class="when">${P.n}</p><h2>${['새 장비를 얻었어요', '레어 장비가 나왔어요', '에픽 장비 획득!', '레전드 등장!'][top]}</h2><div class="cards open">${cs.map((c, i) => `<div style="animation-delay:${.25 + i * .22}s">${cardH(c)}</div>`).join('')}</div><div class="row"><button data-r="0" class="pri">확인</button><button data-r="1">좋은 장비로 장착</button></div>`); if (r === 1) { equipBest(); Snd.up(); } save(); hub();
}
function bindShop() {
  on('[data-pk]', b => openPack(b.dataset.pk)); on('#pbest', () => { equipBest(); Snd.up(); save(); hub(); }); on('#pmore', () => { invN += 48; hub(); });
  on('[data-in]', async b => { const i = +b.dataset.in, c = S.inv[i], e = S.eq[c.s], r = await HUD.sheet(`<h2>${cardN(c)}</h2><div class="cards open2">${cardH(c)}${e ? cardH(e, '<i>착용 중</i>') : ''}</div><div class="col"><button data-r="0" class="pri">장착하기</button><button data-r="1">${SELL[c.r]} 코인에 팔기</button><button data-r="2">닫기</button></div>`); if (r === 0) { equip(i); Snd.up(); } if (r === 1) { S.inv.splice(i, 1); S.coin += SELL[c.r]; Snd.ok(); } save(); hub(); });
  on('[data-eq]', async b => { const k = b.dataset.eq, c = S.eq[k]; if (await HUD.sheet(`<h2>${cardN(c)}</h2><div class="cards open2">${cardH(c)}</div><div class="row"><button data-r="0" class="pri">그대로 두기</button><button data-r="1">벗기</button></div>`) === 1) { delete S.eq[k]; S.inv.push(c); save(); hub(); } });
  on('#psell', async () => { const J = junkOf(), v = J.reduce((a, i) => a + SELL[S.inv[i].r], 0); if (await HUD.ask('남는 카드를 팔까요?', `착용 중인 장비보다 나을 것이 없는 카드 ${J.length}장을 팔고 ${v} 코인을 받아요.`, ['팔기', '남겨 두기']) === 0) { S.inv = S.inv.filter((_, i) => !J.includes(i)); S.coin += v; Snd.ok(); save(); hub(); } });
}
