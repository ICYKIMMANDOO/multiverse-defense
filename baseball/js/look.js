// 매직넘버 — 화면 부품: 능력치 도형, 구종 궤적, 자원 표시, 폼 고르기
const TI = { // 훈련 아이콘
  cage: 'M4 18 16 6l3 3L7 21zM17 3a2.500 2.500 0 1 1 0 5 2.500 2.500 0 0 1 0-5z', gym: 'M2 9h3v6H2zm4-3h3v12H6zm9 0h3v12h-3zm4 3h3v6h-3zM9 11h6v2H9z', film: 'M12 5c5 0 9 4 10 7-1 3-5 7-10 7S3 15 2 12c1-3 5-7 10-7zm0 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', field: 'M12 2 22 12 12 22 2 12zm0 4-6 6 6 6 6-6z',
  long: 'M3 18C6 9 12 6 17 7V3l5 6-5 6v-4c-5-1-9 1-14 7z', pen: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 3a7 7 0 1 1 0 14 7 7 0 0 1 0-14zm0 4a3 3 0 1 0 0 6 3 3 0 0 0 0-6z', spin: 'M12 3a9 9 0 1 0 9 9h-3a6 6 0 1 1-6-6v3l5-4.500L12 0z', run: 'M13 2 4 14h6l-1 8 9-12h-6z', rest: 'M14 3a9 9 0 1 0 7 13A8 8 0 0 1 14 3z',
};
const tIcon = k => `<svg class="ti" viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="${TI[k]}"/></svg>`;
function radar(S, L) { // 능력치 오각형. 옅은 선은 80
  const n = L.length, pt = (i, v) => { const a = i / n * 6.2832 - 1.5708, r = 62 * clamp((v - 20) / 79, .05, 1); return [(110 + Math.cos(a) * r).toFixed(1), (88 + Math.sin(a) * r).toFixed(1)]; }, poly = f => L.map((a, i) => pt(i, f(a)).join()).join(' ');
  return `<svg class="radar" viewBox="0 0 220 184" role="img" aria-label="${L.map(a => `${ATTR[a][0]} ${rate(S, a)}`).join(', ')}">${[40, 60, 80, 99].map(v => `<polygon class="${v === 80 ? 'g8' : 'g'}" points="${poly(() => v)}"/>`).join('')}<polygon class="v" points="${poly(a => rate(S, a))}"/>${L.map((a, i) => { const g = i / n * 6.2832 - 1.5708, x = 110 + Math.cos(g) * 80, y = 88 + Math.sin(g) * 76; return `<text x="${x.toFixed(0)}" y="${(y + 1).toFixed(0)}">${ATTR[a][0]}</text><text class="n" x="${x.toFixed(0)}" y="${(y + 14).toFixed(0)}">${rate(S, a)}</text>`; }).join('')}</svg>`;
}
function pathSvg(k, hand = 1, big, mv = 50) { // 타자 쪽에서 본 구종 궤적: 점선은 안 휘었을 때, 실선은 실제
  const p = { ...PITCH[k] }; const z = .8 + (mv - 50) * .009; p.bx *= z; p.by *= z; const ex = 38 + p.bx * hand * 52, ey = 40 - p.by * 46, w = p.wb; const d = w ? `M14 12 Q22 14 25 21 T33 26 T${ex} ${ey}` : p.arc > 1 ? `M12 26 Q24 -8 ${ex} ${ey}` : `M12 12 Q${30} 22 ${ex.toFixed(1)} ${ey.toFixed(1)}`;
  return `<svg class="pv${big ? ' big' : ''}" viewBox="0 0 76 76" aria-hidden="true"><rect x="22" y="18" width="32" height="42" rx="1"/><path class="s" d="M12 12 38 40"/><path class="r" d="${d}"/><circle cx="${ex.toFixed(1)}" cy="${ey.toFixed(1)}" r="5"/></svg>`;
}
const coinI = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#ffd257"/><circle cx="12" cy="12" r="6.500" fill="none" stroke="#a87b06" stroke-width="2"/></svg>', tokI = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1l10 6v10l-10 6L2 17V7z" fill="#58d68d"/><path d="M12 6l5 6-5 6-5-6z" fill="#0c3b22"/></svg>';
const purse = () => `<div class="purse"><button data-go="grow" aria-label="토큰 ${tokN()}개, 성장으로">${tokI}<b>${tokN()}</b></button><button data-go="shop" aria-label="코인 ${S.coin}개, 장비로">${coinI}<b>${S.coin.toLocaleString()}</b></button></div>`;
/* 폼 고르기: 선수 만들기와 허브가 함께 쓴다 */
let fkind = 'bat';
const formKinds = role => role === 'bat' ? ['bat'] : role === 'two' ? ['bat', 'pit'] : ['pit'];
/* 폼 화면 시점: 전신이 다 들어오는 거리가 1배. 밀어서 돌리고, 두 손가락이나 버튼으로 확대한다 */
const VC = { y: 0, p: .08, z: 1, ty: 0, tp: .08, tz: 1, r: null, kind: '' };
const vcFront = () => fkind === 'bat' ? .3 : Stage.people.me ? Stage.people.me.vf ?? Stage.people.me.root.rotation.y : .75;
const vcSet = (y, p, z) => { VC.ty = y; VC.tp = clamp(p, -.04, 1.35); VC.tz = clamp(z, 1, 3); };
const formOn = () => !HUD.m && Stage.people.me && Stage.people.me.prev && document.querySelector('.cams');
const camsH = () => `<div class="cams"><span>밀어서 돌리기</span><div>${[['f', '앞'], ['s', '옆'], ['b', '뒤'], ['u', '위']].map(([k, n]) => `<button data-cv="${k}">${n}</button>`).join('')}<button data-cz="-1" aria-label="축소">－</button><button data-cz="1" aria-label="확대">＋</button></div></div>`;
function formCam() { // 패널에 가리지 않는 자리를 재서 그 가운데에 선수를 세운다
  const c = document.querySelector('.cams'), b = $('ui').getBoundingClientRect(), w = innerWidth, h = innerHeight, side = b.left > 60; if (!c) return; const x1 = side ? b.left : w, y1 = side ? h : b.top, bh = c.offsetHeight + 10; c.style.width = x1 + 'px'; c.style.top = y1 - bh + 'px';
  const y0 = side && document.querySelector('.purse') ? 60 : 10; VC.r = { w: x1, h: y1 - bh - y0 }; Stage.insetX = w - x1; Stage.inset = h - (y0 + y1 - bh);
  if (VC.kind !== fkind) { VC.kind = fkind; vcSet(vcFront(), .08, 1); VC.y = VC.ty; VC.p = VC.tp; VC.z = VC.tz; }
}
function formView(dt) {
  const e = 1 - Math.exp(-dt * 11), P = Stage.people.me.root, pit = fkind === 'pit', q = pit ? .55 : 0, R = { x: P.position.x + Math.sin(P.rotation.y) * q, y: P.position.y, z: P.position.z + Math.cos(P.rotation.y) * q }; VC.y += (VC.ty - VC.y) * e; VC.p += (VC.tp - VC.p) * e; VC.z += (VC.tz - VC.z) * e;
  const fp = Stage.people.me.flp, m = (fp ? .68 : 1) * Math.min(VC.r.h / (pit ? 2.75 : 2.6), VC.r.w / (pit ? 2.6 : 2.3)), d = innerHeight / (.728 * m) / VC.z, y = R.y + (pit ? .92 : 1.12) + (fp ? .55 / VC.z : 0); Stage.view([R.x + Math.sin(VC.y) * Math.cos(VC.p) * d, Math.max(.3, y + Math.sin(VC.p) * d), R.z + Math.cos(VC.y) * Math.cos(VC.p) * d], [R.x, y, R.z], 40, true);
}
function initFormCam(cv) {
  const P = new Map(), gap = () => { const [a, b] = [...P.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]); };
  cv.addEventListener('pointerdown', e => { if (formOn()) P.set(e.pointerId, [e.clientX, e.clientY]); });
  addEventListener('pointermove', e => { const q = P.get(e.pointerId); if (!q) return; if (!formOn()) return P.clear(); const g = P.size === 2 ? gap() : 0, dx = e.clientX - q[0], dy = e.clientY - q[1]; q[0] = e.clientX; q[1] = e.clientY; if (P.size === 2) vcSet(VC.ty, VC.tp, VC.tz * gap() / Math.max(20, g)); else if (P.size === 1) vcSet(VC.ty - dx * .011, VC.tp + dy * .008, VC.tz); });
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => P.delete(e.pointerId));
  cv.addEventListener('wheel', e => { if (!formOn()) return; e.preventDefault(); vcSet(VC.ty, VC.tp, VC.tz * Math.exp(-e.deltaY * .0015)); }, { passive: false });
}
let fmode = ''; const fmTab = (o, f) => fmode || (f.pro ? proOf(fkind, f).lg : o.lg === 'mlb' ? 'mlb' : 'kbo'); // 폼 고르기: 현역 선수 칸과 직접 만들기 칸
const proInfo = (k, f) => { const P = proOf(k, f); return P ? `<div class="prc"><b>${P.n} 폼</b>${P.m ? `<em>${P.m}</em>` : ''}<ol>${P.f.map((x, i) => `<li><i>${(k === 'bat' ? ['준비', '앞발', '피니시'] : ['준비', '다리', '던지기'])[i]}</i>${x}</li>`).join('')}</ol></div>` : ''; };
const proH = (k, f, g) => { const L = Object.entries(PRO[k]), cards = `<div class="fms pro">${L.filter(p => p[1].lg === g).map(([id, p]) => `<button data-pf="${id}" class="${f.pro === id ? 'on' : ''}" aria-pressed="${f.pro === id}"><b>${p.n}</b><span>${p.s}</span></button>`).join('')}</div>`; return `${cards}${proInfo(k, f) || '<p class="note">선수를 누르면 준비 자세부터 피니시까지 그 선수의 전용 동작이 나와요.</p>'}`; };
function formH(o, tab) {
  const K = formKinds(o.role); if (!K.includes(fkind)) fkind = K[0]; const T = fkind === 'bat' ? BATF : PITF, f = fkind === 'bat' ? o.fb : o.fp;
  return `${K.length > 1 && !tab ? `<div class="seg">${[['bat', '타격폼'], ['pit', '투구폼']].map(([k, n]) => `<button data-fkd="${k}" class="${fkind === k ? 'on' : ''}">${n}</button>`).join('')}</div>` : ''}<div class="seg gsv sg3">${[['kbo', 'KBO 선수'], ['mlb', 'MLB 선수'], ['own', '직접 만들기']].map(([v, n]) => `<button data-fm="${v}" class="${fmTab(o, f) === v ? 'on' : ''}" aria-pressed="${fmTab(o, f) === v}">${n}</button>`).join('')}</div>${fmTab(o, f) !== 'own' ? proH(fkind, f, fmTab(o, f)) : `<div class="row fr"><button data-frd="1">무작위로 섞기</button><button data-frd="0">기본으로</button></div>${Object.entries(T).map(([k, g]) => `<h3>${g.n}</h3><div class="fms">${Object.entries(g.o).map(([v, [n, d]]) => `<button data-fk="${k}" data-fv="${v}" class="${!f.pro && f[k] === v ? 'on' : ''}" aria-pressed="${!f.pro && f[k] === v}"><b>${n}</b><span>${d}</span></button>`).join('')}</div>`).join('')}`}<p class="note">${fkind === 'bat' ? '타격폼은 보이는 모습만 바꿔요. 성적에는 영향이 없으니 마음에 드는 폼을 고르세요.' : '팔 각도에 따라 공이 나오는 곳과 휘는 정도가 조금 달라져요. 나머지는 모습만 바꿔요.'}</p>`;
}
// 폼은 한 번 정하면 끝. 고른 적 없는 옛 기록은 fdraft에서 고르다가 확정할 때 한 번만 S에 옮긴다
let fdraft = null; const formSrc = () => S.fl ? S : (fdraft && fdraft.of === S ? fdraft : fdraft = { of: S, role: S.role, lg: S.lg, bat: S.bat, thr: S.thr, name: S.name, num: S.num, get skin() { return S.skin; }, get lk() { return S.lk; }, get eq() { return S.eq; }, fb: { ...S.fb }, fp: { ...S.fp } });
function formTab() {
  if (fkind === 'look') return `<h2 class="t0">폼과 외형</h2>${kindSeg(formKinds(S.role))}${lookH(S)}${gearView ? '' : fitH()}`;
  if (!S.fl && !(S.flk && S.flk[fkind[0]])) return `<h2 class="t0">폼과 외형</h2>${kindSeg(formKinds(S.role))}<p class="one">딱 한 번만 정할 수 있어요.</p>${formH(formSrc(), 1)}<button class="play" id="flock">이 폼으로 확정하기</button>`;
  const K = formKinds(S.role); if (!K.includes(fkind)) fkind = K[0]; const T = fkind === 'bat' ? BATF : PITF, f = fkind === 'bat' ? S.fb : S.fp;
  return `<h2 class="t0">폼과 외형</h2>${kindSeg(K)}<p>선수 생활 내내 함께하는 폼이에요. 한 번 정한 폼은 바꿀 수 없어요.</p>${proInfo(fkind, f) || `<div class="fms fix">${Object.entries(T).map(([k, g]) => `<div><i>${g.n}</i><b>${g.o[f[k]][0]}</b><span>${g.o[f[k]][1]}</span></div>`).join('')}</div>`}`;
}
const formNow = () => fkind === 'look' ? S : formSrc();
const formAsk = o => HUD.ask('이 폼으로 정할까요?', `${formKinds(o.role).map(k => k === 'bat' ? '타격폼' : '투구폼').join('과 ')}은 한 번 정하면 은퇴할 때까지 바꿀 수 없어요.`, ['이 폼으로 정하기', '더 살펴보기']).then(r => r === 0);
let gearView = ''; // 외형 화면에서 보고 있는 묶음: '' 얼굴과 몸, b 타격 장비, f 글러브, a 신발과 밴드
/* 외형 고르기: 만들 때와 폼 탭에서 함께 쓴다 */
let lkPart = {}; // 묶음마다 지금 색을 고르는 부분
function lookH(o) {
  const l = { ...LK0, ...o.lk }, dash = 'linear-gradient(135deg,#8b9793 50%,#4c5854 50%)', sw = (k, v, c, n, on) => `<button data-lk="${k}" data-lv="${v}" class="sw1 ${on ? 'on' : ''}" aria-pressed="${on}"><i style="background:${c}"></i>${n}</button>`;
  const bt = o.role === 'bat' || o.role === 'two', V = [['', '얼굴과 몸'], ...(bt ? [['b', '타격 장비']] : []), ['f', '글러브'], ['a', '신발·밴드'], ...(bt ? [['p', '빠던']] : [])]; if (!V.some(v => v[0] === gearView)) gearView = '';
  const G = Object.entries(LOOK).filter(([, g]) => (g.g || '') === gearView), cols = gearView ? G.filter(([, g]) => g.c) : [], rest = G.filter(([, g]) => !gearView || !g.c).sort((a, b) => gearView === 'f' ? GLK.indexOf(a[0]) - GLK.indexOf(b[0]) : 0); if (gearView === 'f') cols.sort((a, b) => GLK.indexOf(a[0]) - GLK.indexOf(b[0]));
  const pk = cols.some(c => c[0] === lkPart[gearView]) ? lkPart[gearView] : cols[0] && cols[0][0], pal = pk ? `<h3>색 고르기</h3><div class="lkp" role="group" aria-label="색을 바꿀 부분">${cols.map(([k, g]) => `<button data-lp="${k}" class="${k === pk ? 'on' : ''}" aria-pressed="${k === pk}"><i style="background:${g.o[l[k]][1] || dash}"></i>${g.n}</button>`).join('')}</div><div class="fms lks pal">${Object.entries(LOOK[pk].o).map(([v, [n, c]]) => sw(pk, v, c || dash, n, l[pk] === v)).join('')}</div>` : '';
  const opt = ([k, g]) => `<h3>${g.n}</h3><div class="fms ${g.g === 'p' ? '' : 'lks'}">${Object.entries(g.o).map(([v, [n, c]]) => g.c ? sw(k, v, c || dash, n, l[k] === v) : `<button data-lk="${k}" data-lv="${v}" class="${l[k] === v ? 'on' : ''}" aria-pressed="${l[k] === v}"><b>${n}</b>${g.g === 'p' ? `<span>${c}</span>` : ''}</button>`).join('')}</div>`;
  return `<div class="seg sg4">${V.map(([k, n]) => `<button data-gv="${k}" class="${gearView === k ? 'on' : ''}">${n}</button>`).join('')}</div>${gearView === 'p' ? '<p class="note">누르면 선수가 시범을 보여 줘요. 홈런을 치고 빠던 버튼을 누르면 이 동작이 나와요.</p>' : gearView && o.eq ? '<p class="note">기본으로 두면 착용한 장비의 브랜드 색이 나와요.</p>' : ''}${gearView === 'f' ? `<div class="seg gsv"><button data-gz="1" class="${gSolo ? 'on' : ''}">글러브만 크게</button><button data-gz="0" class="${gSolo ? '' : 'on'}">선수와 함께</button></div>` : ''}<div class="row fr"><button data-lrd="1">무작위로 섞기</button><button data-lrd="0">기본으로</button></div>${gearView === 'f' ? gsetH(l) : ''}${pal}${gearView ? '' : `<h3>피부색</h3><div class="fms lks">${SKIN.map((c, i) => sw('skin', i / 5 + .1, c, i + 1 + '번', Math.floor((o.skin || 0) * 5) === i)).join('')}</div>`}${rest.map(opt).join('')}`;
}
const kindSeg = K => `<div class="seg">${[...K, 'look'].map(k => `<button data-fkd="${k}" class="${fkind === k ? 'on' : ''}">${{ bat: '타격폼', pit: '투구폼', look: '외형' }[k]}</button>`).join('')}</div>`;
function bindFormTab() { bindFit();
  bindForm(formNow(), team, () => { if (fkind === 'look') save(); hub(); }); on('#flock', async () => { const d = formSrc(); if (!await formAsk(d) || S.fl) return; const q = S.flk || (S.flk = { b: 0, p: 0 }); if (!q.b) S.fb = { ...d.fb }; if (!q.p) S.fp = { ...d.fp }; if (isBat(S)) q.b = 1; if (isPit(S)) q.p = 1; S.fl = 1; fdraft = null; save(); Snd.ok(); hub(); });
}
function bindForm(o, t, redraw) { const pe = document.querySelector('.pro .on'); if (pe) { const w = pe.parentNode; w.scrollLeft = pe.offsetLeft - w.offsetLeft - (w.clientWidth - pe.offsetWidth) / 2; }
  const T = () => fkind === 'bat' ? BATF : PITF, key = () => fkind === 'bat' ? 'fb' : 'fp', done = () => { Snd.tap(); redraw(); formPreview(o, t(), fkind); };
  on('[data-fk]', b => { const { pro, ...f } = o[key()]; o[key()] = { ...(pro ? fkind === 'bat' ? FB0 : FP0 : f), [b.dataset.fk]: b.dataset.fv }; done(); }); on('[data-fkd]', b => { fkind = b.dataset.fkd; done(); formCam(); });
  const gz = () => vcSet(gearView === 'f' ? vcFront() : VC.ty, VC.tp, { f: gSolo ? 1 : 1.9, b: 1.35 }[gearView] || 1); on('[data-gv]', b => { gearView = b.dataset.gv; done(); gz(); }); on('[data-gz]', b => { gSolo = b.dataset.gz === '1'; done(); gz(); }); on('[data-lp]', b => { lkPart[gearView] = b.dataset.lp; Snd.tap(); redraw(); });
  on('[data-gs]', b => { const n = { ...LK0, ...o.lk }; for (const k of GLK) if (k !== 'gt' && k !== 'gn') n[k] = 'std'; o.lk = Object.assign(n, GLSET[b.dataset.gs][1]); done(); });
  on('[data-lk]', b => { const k = b.dataset.lk, v = b.dataset.lv; if (k === 'skin') o.skin = +v; else o.lk = { ...LK0, ...o.lk, [k]: v }; done(); }); on('[data-lrd]', b => { const r = b.dataset.lrd === '1'; const f = r ? randForm(LOOK) : LK0, n = { ...LK0, ...o.lk }; for (const q in LOOK) if ((LOOK[q].g || '') === gearView) n[q] = f[q]; o.lk = n; if (r && !gearView) o.skin = (Math.random() * 5 | 0) / 5 + .1; done(); });
  on('[data-cv]', b => { const f = vcFront(), k = b.dataset.cv, y = f + { f: 0, s: 1.571, b: 3.142, u: 0 }[k]; VC.y = y + Math.atan2(Math.sin(VC.y - y), Math.cos(VC.y - y)); Snd.tap(); vcSet(y, k === 'u' ? 1.1 : .08, VC.tz); }); on('[data-cz]', b => { Snd.tap(); vcSet(VC.ty, VC.tp, VC.tz * (b.dataset.cz > 0 ? 1.3 : 1 / 1.3)); }); formCam();
  on('[data-pf]', b => { o[key()] = proForm(fkind, b.dataset.pf); done(); }); on('[data-fm]', b => { fmode = b.dataset.fm; Snd.tap(); redraw(); }); on('[data-frd]', b => { o[key()] = b.dataset.frd === '1' ? randForm(T()) : { ...(fkind === 'bat' ? FB0 : FP0) }; done(); });
}
/* 구종: 배운 공은 계속 갖고 있고, 경기에는 5개까지 장착한다 */
const prBase = () => { const a = prAvg(S); return Object.fromEntries(PRA.map(k => [k, clamp(Math.round(a[k] - 10), 38, 65)])); }; // 새로 배운 구종의 시작 능력치
function pitchTab() {
  const hand = S.thr === 'L' ? -1 : 1, E = prEff(S), cost = pitchCost() / 10;
  const card = k => { const p = PITCH[k], has = S.pk.includes(k), use = S.ars.includes(k), u = has ? E[k] : prBase(); return `<button ${has ? 'data-us' : 'data-ln'}="${k}" class="${use ? 'use' : has ? 'has' : ''}" style="--c:${p.c}">${pathSvg(k, hand, 0, u.m)}<b>${p.n}</b><span>${Math.round(topSpeed(u.v) * p.sp)}km</span>${has ? `<i class="tri">${PRA.map(a => `<i><em>${PUP[a][0].slice(0, 2)}</em>${u[a]}</i>`).join('')}</i>` : ''}<small>${use ? '강화하기' : has ? '보관 중' : `토큰 ${cost}개`}</small></button>`; };
  const rest = Object.entries(PGRP).map(([g, n]) => [n, Object.keys(PITCH).filter(k => PITCH[k].g === g && !S.ars.includes(k)).sort((a, b) => S.pk.includes(b) - S.pk.includes(a))]).filter(([, l]) => l.length);
  return `<h2>장착한 구종 <small>${S.ars.length}/${ARS_MAX}</small></h2><p class="note">구종을 누르면 구속, 제구, 움직임을 따로 강화할 수 있어요. 경기에서는 여기 있는 공만 던져요.</p><div class="ptl eqp">${S.ars.map(card).join('')}${'<div class="hole">빈 칸</div>'.repeat(ARS_MAX - S.ars.length)}</div><h2>다른 구종 <small>새 구종은 토큰 ${cost}개</small></h2>${rest.map(([n, l]) => `<h3>${n}</h3><div class="ptl">${l.map(card).join('')}</div>`).join('')}`;
}
function bindPitch() {
  on('[data-us]', b => pitchSheet(b.dataset.us));
  on('[data-ln]', async b => { const k = b.dataset.ln, c = pitchCost(), ok = S.gp >= c, u = prBase(), r = await HUD.sheet(`<div class="lrn" style="--c:${PITCH[k].c}">${pathSvg(k, S.thr === 'L' ? -1 : 1, 1, u.m)}<div><p class="when">${PGRP[PITCH[k].g]}</p><h2>${PITCH[k].n}</h2><p>${PITCH[k].d}</p><p>구속 ${u.v} · 제구 ${u.c} · 움직임 ${u.m}</p></div></div><p class="note">토큰 ${c / 10}개가 필요해요. 지금 ${tokN()}개가 있어요.</p><div class="row">${ok ? '<button data-r="0" class="pri">배우기</button>' : ''}<button data-r="1">${ok ? '나중에' : '닫기'}</button></div>`); if (r) return; S.gp -= c; S.pk.push(k); S.pr[k] = u; const put = S.ars.length < ARS_MAX; if (put) S.ars.push(k); Snd.fanfare(); save(); hub(); flash(put ? `${PITCH[k].n}, 이제 던질 수 있어요` : `${PITCH[k].n} 습득! 다른 공을 빼면 장착할 수 있어요`); });
}
function togglePitch(k) { // 장착과 해제. 안 되면 이유를 돌려준다
  if (S.ars.includes(k)) { if (S.ars.length < 3) return '구종은 2개 이상 장착해야 해요'; S.ars = S.ars.filter(x => x !== k); } else { if (S.ars.length >= ARS_MAX) return `${ARS_MAX}개까지만 장착할 수 있어요. 다른 공을 먼저 빼 주세요`; S.ars.push(k); } return '';
}
const pitchUp = (k, a) => { const v = S.pr[k][a], c = puCost(v) * 10; if (v >= 99 || S.gp < c) return false; S.gp -= c; S.pr[k][a] = Math.min(99, v + PU_STEP); milestone(S); return true; };
function pitchSheet(k) { // 구종 하나의 강화 화면
  const m = $('modal'), p = PITCH[k]; let why = '', up = '';
  const draw = first => {
    const u = S.pr[k], e = prEff(S)[k], use = S.ars.includes(k), sy = first ? 0 : m.querySelector('.sheet').scrollTop;
    m.innerHTML = `<div class="sheet ${first ? '' : 'still'}" role="dialog" aria-modal="true" style="--c:${p.c}"><div class="lrn">${pathSvg(k, S.thr === 'L' ? -1 : 1, 1, e.m)}<div><p class="when">${PGRP[p.g]}</p><h2>${p.n}</h2><p>${p.d}</p><p><b>${Math.round(topSpeed(e.v) * p.sp)}km</b></p></div></div><div class="pus">${PRA.map(a => { const v = u[a], c = puCost(v), full = v >= 99; return `<div class="${up === a ? 'up' : ''}"><div><b>${PUP[a][0]} <em>${v}</em></b><small>${PUP[a][1]}</small><i class="pb"><i style="width:${v}%"></i></i></div><button data-pu="${a}" ${full || S.gp < c * 10 ? 'disabled' : ''} aria-label="${PUP[a][0]} 강화">${full ? '최대' : `+${Math.min(PU_STEP, 99 - v)}`}<small>${full ? '' : `토큰 ${c}개`}</small></button></div>`; }).join('')}</div><p class="note" role="status">${why || `남은 토큰 ${tokN()}개`}</p><div class="row"><button id="pclose" class="pri">완료</button><button id="puse">${use ? '장착 해제' : '장착하기'}</button></div></div>`;
    m.hidden = false; m.querySelector('.sheet').scrollTop = sy; why = ''; $('pclose').onclick = () => { Snd.tap(); m.hidden = true; hub(); }; $('puse').onclick = () => { why = togglePitch(k); why ? Snd.no() : Snd.ok(); save(); up = ''; draw(); };
    m.querySelectorAll('[data-pu]').forEach(b => b.onclick = () => { if (!pitchUp(k, b.dataset.pu)) return Snd.no(); Snd.up(); save(); up = b.dataset.pu; draw(); });
  }; draw(true);
}
