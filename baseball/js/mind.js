// 매직넘버 — 수 싸움: 같은 공만 던지면 타자가 노리고, 상대 투수에게는 읽을 수 있는 버릇이 있다
/* ── 내가 던질 때: 최근 여덟 공에서 가장 많이 던진 공을 노린다 ── */
function mindRead(s) { // 노리는 구종과 확신(0~1)
  const L = s.mix || [], n = s.me.ars.length; if (L.length < 4 || n < 2) return null; const c = {}; let w = 0; L.forEach((k, i) => { const v = 1 + i * .12; c[k] = (c[k] || 0) + v; w += v; }); const [k, v] = Object.entries(c).sort((a, b) => b[1] - a[1])[0], r = clamp((v / w - Math.max(.36, 1 / n + .1)) / .4, 0, 1); return r > .12 ? { k, r } : null;
}
function mindPit(s) { const m = s.md = s.drill ? null : mindRead(s); hintSet(m ? `<b class="${m.r > .5 ? 'bad' : ''}">타자가 ${PITCH[m.k].n}${m.r > .5 ? '만 기다려요' : '을 의식해요'}</b><span>다른 공을 섞으면 허를 찔러요</span>`.replace(/([가-힣])을 의식/, (_, c) => c + ((c.charCodeAt(0) - 44032) % 28 ? '을' : '를') + ' 의식') : ''); }
const mindGain = (s, type) => s.md ? type === s.md.k ? s.md.r * 13 : -s.md.r * 7 : 0; // 타자 컨택 보정
const mindAdd = (s, type) => { (s.mix = s.mix || []).push(type); if (s.mix.length > 8) s.mix.shift(); };
/* ── 내가 칠 때: 투수마다 버릇 두 가지. 두 번 겪거나 전력 분석을 하면 보인다 ── */
const HAB = [['초구에는', s => !s.balls && !s.strikes], ['투 스트라이크에서는', s => s.strikes === 2], ['볼이 더 많을 때는', s => s.balls > s.strikes], ['변화구 다음에는', s => s.hbL === 's'], ['주자가 득점권에 있으면', s => s.risp]];
const habOf = p => p.hab ||= (() => { const r = seeded('hab' + p.name + p.slot), a = r() * 5 | 0, b = (a + 1 + (r() * 4 | 0)) % 5; return [a, b].map(i => ({ i, f: r() < (i === 1 ? .3 : i === 2 ? .75 : .5), n: 0, on: 0 })); })();
const filmOn = () => S && S.flm === S.year * 100 + S.wk;
function mindBat(s, p) { // 다음 공에 쓸 계열. 없으면 undefined
  if (s.derby || s.drill || !S) return; if (s.hbP !== p.name) { s.hbP = p.name; s.hbL = ''; p.hab = null; if (filmOn()) habOf(p)[0].on = 1; } const H = habOf(p), now = H.find(h => HAB[h.i][1](s)); let f; if (now) { if (chance(.8)) f = now.f; if (++now.n === 3 && !now.on) { now.on = 1; note('투수의 버릇을 읽었어요', `${HAB[now.i][0]} ${now.f ? '직구' : '변화구'}`); Snd.up(); } }
  const K = H.filter(h => h.on); hintSet(K.length ? now && now.on ? `<b class="good">지금! ${HAB[now.i][0]} ${now.f ? '직구' : '변화구'}</b><span>노림수를 맞춰 보세요</span>` : `<b>버릇: ${HAB[K[0].i][0]} ${K[0].f ? '직구' : '변화구'}</b>${K[1] ? `<span>${HAB[K[1].i][0]} ${K[1].f ? '직구' : '변화구'}</span>` : ''}` : ''); return f;
}
const habType = (ars, f) => { if (f === undefined) return; const L = ars.filter(k => (PITCH[k].g === 'f') === f); return L.length ? pick(L) : undefined; };
function hintSet(h) { const e = document.querySelector('#info .hbt'); if (e) { e.innerHTML = h; e.hidden = !h; } }
