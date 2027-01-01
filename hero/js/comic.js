// 만화 장면: 3D 도시를 칸마다 찍어서 말풍선을 얹어요.
const Cast = (() => {
  const B = {}, D = {
    me: { n: '이하람', top: '#f2f4f1', pants: '#2b3a4a', shoe: '#f4efe0', hair: '#1b1513', hs: 0, tie: '#d8322f', side: '#20415a', arm: '#20415a' },
    do: { n: '한도윤', top: '#e6a82e', side: '#f4efe0', pants: '#4a4238', shoe: '#2c7f8e', hair: '#5a3621', hs: 3, glass: 1, skin: '#dca07a' },
    ji: { n: '서지안', top: '#f2f4f1', side: '#f2f4f1', arm: '#1c8a98', pants: '#2b3a4a', shoe: '#3b2c26', hair: '#2a1a1c', hs: 1, fem: 1, tie: '#d8322f', bulk: .9, size: .95, skin: '#f0c09c' },
    ta: { n: '강태오', top: '#eceff0', side: '#3f5f6b', pants: '#3a3f46', shoe: '#241c18', hair: '#4b4a4c', hs: 0, glass: 1, size: 1.05, skin: '#e0a985', tie: '#1c5a66' },
    mj: { n: '오민재', top: '#3b6b55', side: '#dfe6d8', pants: '#2b3a4a', shoe: '#d8322f', hair: '#14110f', hs: 0, skin: '#d79c74', bulk: 1.08 },
    wk: { n: '오민석', top: '#e6b93a', pants: '#3b4a52', hair: '#f2f2e8', hs: 3, skin: '#d79c74' },
    th: { n: '복면 강도', top: '#7d3b34', pants: '#2a3036', mask: 3, m1: '#15181d', m2: '#eee', hair: '#5d3a22', bat: 1 },
    my: { n: '???', top: '#101c22', pants: '#101c22', boot: '#3ad6b0', glove: '#3ad6b0', belt: '#3ad6b0', mask: 2, m1: '#101c22', m3: '#3ad6b0', cape: 1, capeC: '#14484a', emb: 2, ec: '#3ad6b0', size: 1.06 } };
  const boss = () => { const a = S.f.vil === 'mj'; return { top: a ? '#24443c' : '#3a2a45', side: '#14181d', pants: '#14181d', boot: '#ff5470', belt: '#ff5470', mask: 2, m1: a ? '#1b332d' : '#2b1f35', m3: '#ff5470', cape: 1, capeC: a ? '#1b332d' : '#2b1f35', gaunt: '#55636b', gc: '#ff5470', bulk: 1.18, emb: 2, ec: '#ff5470', skin: a ? '#d79c74' : '#e0a985' }; };
  function get(k) { const L = k === 'hero' ? { n: S.suit.name, ...Body.suit() } : k === 'vil' ? { n: '공명', ...boss() } : D[k], key = k + JSON.stringify(L) + (B[k] && B[k].use ? '' : ''); if (!B[k] || B[k].key !== key) { const b = Body.make(L); b.key = key; B[k] = b; } return B[k]; }
  return { get, D, boss, name: k => k === 'hero' ? S.suit.name : k === 'vil' ? '공명' : k === 'me' ? full() : D[k] ? D[k].n : k };
})();
const SETS = { cls: [2000, 0, -.6, 'day'], work: [2100, 0, -1.4, 'day'], roof: [-140, 16.1, 54], street: [-70, .18, 26.2], arena: [4, 34.1, -66], lab: [140, .05, -103], site: [-70, .05, -101], plaza: [-6, .18, 24], sky: [3, 120.1, 8.6] };
// 한 칸 찍기
W.snap = function (w, h, cm, mode, clear) {
  const r = W.r, old = W.now, s = W.s, fog = s.fog; if (mode && mode !== old) W.mode(mode); if (clear) { W.sky.visible = W.city.visible = false; s.fog = null; r.setClearColor(0, 0); }
  W.cam.fov = cm[6] || 36; W.cam.aspect = w / h; W.cam.position.set(cm[0], cm[1], cm[2]); W.cam.lookAt(cm[3], cm[4], cm[5]); if (cm[7]) W.cam.rotateZ(cm[7]); W.cam.updateProjectionMatrix(); W.sky.position.copy(W.cam.position).setY(0); const q = Math.min(2, (devicePixelRatio || 1) * 1.2); r.setPixelRatio(1); r.setSize(w * q | 0, h * q | 0, false); W.cam.updateMatrixWorld(); const hi = W.hemi.intensity; if (W.now === 'night') W.hemi.intensity *= 1.7; r.render(s, W.cam); W.hemi.intensity = hi;
  const c = cvs(w * q | 0, h * q | 0, g => g.drawImage(r.domElement, 0, 0)); if (clear) { W.sky.visible = W.city.visible = true; s.fog = fog; } if (mode && mode !== old) W.mode(old); W.size(); W.cam.fov = 62; W.cam.updateProjectionMatrix(); return c;
};
function shoot(p, w, h) { // {at, sh, who:['me:smile:idle'], t, fx}
  const A = SETS[p.at], n = p.who.length, gap = .62, pos = p.who.map((_, i) => (i - (n - 1) / 2) * gap * 2 * (n > 2 ? .8 : 1)), put = [], asp = w / h; const hold = [];
  p.who.forEach((k, i) => { const [id, ex, po] = k.split(':'), b = Cast.get(id); b.face(ex || 'n'); b.pose(po || 'idle', 1); W.s.add(b.root); hold.push(b.root); const tx = pos[i], z = p.z ? p.z[i] || 0 : 0; b.root.position.set(A[0] + tx, A[1], A[2] + z); b.root.rotation.y = p.yaw ? p.yaw[i] : n > 1 ? -Math.sign(tx) * .62 : .15; put.push([b, tx, z]); });
  const X = A[0], Y = A[1], Z = A[2], sh = (p.sh || 'two').split(':'), i = +sh[1] || 0, tx = put[i] ? put[i][1] : 0, tz = put[i] ? put[i][2] : 0, wide = Math.max(1, 1.35 / asp), C = { wide: [X + 1.2, Y + 1.7, Z + 6.6 * wide, X, Y + 1.75, Z, 40], two: [X + .25, Y + 1.5, Z + (2.5 + n * .55) * wide, X, Y + 1.62, Z, 36], cu: [X + tx + (tx > 0 ? -.45 : .45), Y + 1.55, Z + tz + 1.55, X + tx, Y + 1.74, Z + tz, 36], low: [X + tx - .9, Y + .35, Z + tz + 2.6 * wide, X + tx, Y + 1.5, Z + tz, 46, .09], high: [X + 1.5, Y + 5.2, Z + 5 * wide, X, Y + .9, Z, 42], back: [X + tx - .8, Y + 2, Z + tz - 2.6, X + tx + .3, Y + 1.5, Z + tz + 4, 46], far: [X + 6, Y + 9, Z + 17 * wide, X, Y + 9, Z - 12, 50] }[sh[0]];
  put.forEach(([b]) => b.root.updateMatrixWorld(true)); const c = W.snap(w, h, C, p.m || A[3] || 'night'), g = c.getContext('2d'), cw = c.width, ch = c.height; const heads = {}; put.forEach(([b], j) => { const v = b.head.getWorldPosition(new V3()).project(snapCam(C, w / h)); heads[p.who[j].split(':')[0]] = [v.x * .5 + .5, -v.y * .5 + .5]; }); hold.forEach(o => W.s.remove(o));
  // 인쇄 느낌: 망점, 속도선
  const sp = Math.max(5, cw / 90); g.fillStyle = p.fx === 'red' ? 'rgba(200,20,30,.5)' : 'rgba(6,20,30,.34)'; for (let y = 0; y < ch; y += sp) for (let x = (y / sp | 0) % 2 * sp / 2; x < cw; x += sp) { const k = Math.max(0, (y / ch) * .6 + (1 - x / cw) * .55 - .55); if (k > .04) { g.beginPath(); g.arc(x, y, sp * .62 * Math.min(.8, k * 1.5), 0, 7); g.fill(); } }
  if (p.fx === 'speed' || p.fx === 'red') { g.fillStyle = p.fx === 'red' ? 'rgba(255,230,220,.85)' : 'rgba(255,255,255,.8)'; for (let a = 0; a < 46; a++) { const t = Math.random() * 6.28, r0 = .55 + Math.random() * .25, dd = .008 + Math.random() * .014, R = Math.hypot(cw, ch); g.beginPath(); g.moveTo(cw / 2 + Math.cos(t) * cw * r0 * .75, ch / 2 + Math.sin(t) * ch * r0 * .75); g.lineTo(cw / 2 + Math.cos(t - dd) * R, ch / 2 + Math.sin(t - dd) * R); g.lineTo(cw / 2 + Math.cos(t + dd) * R, ch / 2 + Math.sin(t + dd) * R); g.fill(); } }
  return [c, heads];
}
const snapC = new THREE.PerspectiveCamera(); function snapCam(C, a) { snapC.fov = C[6] || 36; snapC.aspect = a; snapC.position.set(C[0], C[1], C[2]); snapC.lookAt(C[3], C[4], C[5]); if (C[7]) snapC.rotateZ(C[7]); snapC.updateProjectionMatrix(); snapC.updateMatrixWorld(); snapC.matrixWorldInverse.copy(snapC.matrixWorld).invert(); return snapC; }
const Comic = (() => {
  const el = document.getElementById('comic'), pg = document.getElementById('page'); let go = null, skip = false;
  const wait = () => skip ? Promise.resolve() : new Promise(r => go = r);
  const fire = () => { if (go) { const g = go; go = null; g(); } };
  el.addEventListener('click', e => { if (e.target.closest('button')) return; fire(); });
  addEventListener('keydown', e => { if (!el.hidden && (e.code === 'Space' || e.code === 'Enter' || e.code === 'ArrowRight') && !(document.activeElement && document.activeElement.closest('.ask'))) { e.preventDefault(); fire(); } });
  document.getElementById('skip').onclick = () => { skip = true; fire(); };
  const LAY = { land: { 1: [[1, 1, 13, 13]], 2: [[1, 1, 8, 13], [8, 1, 13, 13]], 3: [[1, 1, 8, 13], [8, 1, 13, 7], [8, 7, 13, 13]], 4: [[1, 1, 8, 7], [8, 1, 13, 7], [1, 7, 6, 13], [6, 7, 13, 13]] }, port: { 1: [[1, 1, 13, 13]], 2: [[1, 1, 13, 7], [1, 7, 13, 13]], 3: [[1, 1, 13, 6], [1, 6, 13, 9], [1, 9, 13, 13]], 4: [[1, 1, 13, 4], [1, 4, 13, 7], [1, 7, 13, 10], [1, 10, 13, 13]] } };
  async function play(list, ask) {
    el.hidden = false; document.getElementById('skip').hidden = false; Snd.music('calm'); const pages = [[]]; list.forEach(p => p === '/' ? pages.push([]) : pages[pages.length - 1].push(p)); let c = 0, pm = [], box = null;
    if (ask) { box = document.createElement('div'); box.className = 'ask'; box.style.visibility = 'hidden'; box.innerHTML = `<h3>${esc(ask.q)}</h3>` + ask.o.map((o, i) => `<button data-i="${i}"><b>${esc(o[0])}</b><small>${esc(o[1] || '')}</small></button>`).join(''); el.append(box); }
    for (let k = 0; k < pages.length; k++) {
      const P = pages[k], last = k === pages.length - 1; if (skip && !(last && ask)) continue; pg.innerHTML = ''; pg.style.height = last && ask ? `calc(100% - ${box.offsetHeight}px)` : ''; Snd.play('page'); const lay = (innerWidth > innerHeight * 1.05 ? LAY.land : LAY.port)[P.length]; const ds = P.map((p, i) => { const d = document.createElement('figure'), a = lay[i]; d.style.gridArea = `${a[1]}/${a[0]}/${a[3]}/${a[2]}`; pg.append(d); return d; });
      for (let i = 0; i < P.length; i++) { const p = P[i]; if (p.m) pm = [p.at, p.m]; else if (pm[0] === p.at) p.m = pm[1]; const d = ds[i], r = d.getBoundingClientRect(), [cv, hd] = shoot(p, Math.max(60, r.width | 0), Math.max(60, r.height | 0)); cv.className = 'art'; cv.style.clipPath = ['polygon(0 0,100% 0,98.5% 100%,0 99%)', 'polygon(1.5% 0,100% 1%,100% 100%,0 98.5%)', 'polygon(0 1%,100% 0,99% 100%,0 100%)', 'polygon(1% 0,100% 0,100% 99%,0 100%)'][i % 4]; d.append(cv);
        if (p.c) d.insertAdjacentHTML('beforeend', `<p class="cap ${p.s ? 'low' : ''}">${esc(p.c)}</p>`); if (p.w) d.insertAdjacentHTML('beforeend', `<b class="sfx">${esc(p.w)}</b>`);
        for (const [j, q] of [p.s, p.s2].entries()) if (q) { const h = hd[q[0]] || [.5, .5], b = document.createElement('p'); b.className = 'bub' + (j ? ' two' : '') + (q[2] ? ' ' + q[2] : ''); b.innerHTML = `<small>${esc(Cast.name(q[0]))}</small>${esc(q[1])}<i></i>`; d.append(b); const bw = b.offsetWidth, x = Math.max(6, Math.min(r.width - bw - 8, h[0] * r.width - bw * (j ? .7 : .3))); b.style.left = x + 'px'; b.querySelector('i').style.left = Math.max(14, Math.min(bw - 26, h[0] * r.width - x - 8)) + 'px'; if (!hd[q[0]]) b.classList.add('off'); }
        d.classList.add('in'); if (p.w) Snd.play('big'); else if (i) Snd.play('click'); if (!(last && ask && i === P.length - 1)) await wait(); }
    }
    if (ask) { const a = box; a.style.visibility = ''; document.getElementById('skip').hidden = true; c = await new Promise(r => a.onclick = e => { const b = e.target.closest('button'); if (b) r(+b.dataset.i); }); Snd.play('click'); a.remove(); pg.style.height = ''; skip = false; }
    return c;
  }
  function end() { el.hidden = true; pg.innerHTML = ''; skip = false; }
  return { play, end };
})();
