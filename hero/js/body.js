// 사람 모형: 만화처럼 굵은 외곽선과 두 단계 명암
const Body = (() => {
  const gt = new THREE.DataTexture(new Uint8Array([95, 95, 95, 255, 190, 190, 190, 255, 255, 255, 255, 255]), 3, 1); gt.minFilter = gt.magFilter = THREE.NearestFilter; gt.needsUpdate = true;
  const mats = {}, mat = c => mats[c] || (mats[c] = new THREE.MeshToonMaterial({ color: c, gradientMap: gt, emissive: c, emissiveIntensity: .2 }));
  const ink = new THREE.MeshBasicMaterial({ color: '#0d0f14', side: THREE.BackSide });
  ink.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed=position+normalize(position*.2+normal)*.014;'); };
  const limb = (a, b, l) => { const p = [new THREE.Vector2(0, a * .9), new THREE.Vector2(a * .75, a * .5), new THREE.Vector2(a, 0), new THREE.Vector2((a + b) / 2 * 1.06, -l * .45), new THREE.Vector2(b, -l), new THREE.Vector2(b * .7, -l - b * .6), new THREE.Vector2(0, -l - b * .9)].reverse(); return new THREE.LatheGeometry(p, 12); };
  const G = { ua: limb(.088, .062, .27), fa: limb(.068, .05, .24), th: limb(.115, .08, .4), sh: limb(.085, .055, .4), hand: new THREE.SphereGeometry(.068, 10, 8), foot: new THREE.BoxGeometry(.13, .1, .3), head: new THREE.SphereGeometry(.17, 24, 18),
    hair: new THREE.SphereGeometry(.184, 20, 14, 0, 6.3, 0, 1.45), back: new THREE.SphereGeometry(.18, 18, 12, Math.PI, Math.PI, .5, 1.5), bun: new THREE.SphereGeometry(.075, 10, 8), tail: limb(.05, .02, .3), spike: new THREE.ConeGeometry(.055, .15, 6), hip: new THREE.SphereGeometry(.165, 14, 10), neck: new THREE.CylinderGeometry(.055, .065, .12, 10) };
  const tp = [[0, 0], [.14, 0], [.145, .1], [.165, .24], [.215, .38], [.2, .48], [.11, .54], [0, .56]].map(a => new THREE.Vector2(...a)); G.torso = new THREE.LatheGeometry(tp, 18);
  const faces = {};
  function face(L, ex) {
    const k = [L.skin, L.mask, L.m1, L.m2, L.m3, ex, L.fem, L.glass].join(); if (faces[k]) return faces[k];
    const c = cvs(512, 256, g => {
      g.fillStyle = L.skin; g.fillRect(0, 0, 512, 256); const X = 128, Y = 128; g.lineCap = g.lineJoin = 'round';
      const M = L.mask; if (M === 1) { g.fillStyle = L.m1; g.fillRect(0, 0, 512, 256); g.fillStyle = L.m2; g.beginPath(); g.moveTo(X - 12, 0); g.lineTo(X + 12, 0); g.lineTo(X + 5, 130); g.lineTo(X + 26, 256); g.lineTo(X - 26, 256); g.lineTo(X - 5, 130); g.fill(); }
      if (M === 2) { g.fillStyle = L.m1; g.fillRect(0, 0, 512, 256); g.fillStyle = L.skin; g.beginPath(); g.ellipse(X, 196, 34, 44, 0, 0, 7); g.fill(); }
      if (M === 3) { g.fillStyle = L.m1; g.fillRect(0, 140, 512, 116); g.fillStyle = L.m2; g.fillRect(0, 140, 512, 6); }
      if (M === 0) { g.fillStyle = L.m1; g.beginPath(); g.moveTo(X - 66, 92); g.quadraticCurveTo(X, 112, X + 66, 92); g.lineTo(X + 58, 134); g.quadraticCurveTo(X + 20, 152, X, 128); g.quadraticCurveTo(X - 20, 152, X - 58, 134); g.fill(); g.fillRect(0, 100, 72, 18); g.fillRect(184, 100, 330, 18); }
      const eye = (s, w, h, t) => { g.save(); g.translate(X + s * 27, 118); g.rotate(s * t); g.beginPath(); g.moveTo(-w, h * .4); g.quadraticCurveTo(0, -h * 1.4, w, -h * .6); g.quadraticCurveTo(w * .6, h, -w * .2, h); g.closePath(); g.restore(); };
      if (M === 2) { g.fillStyle = '#0b1420'; g.beginPath(); g.moveTo(X - 62, 98); g.lineTo(X + 62, 98); g.lineTo(X + 52, 136); g.lineTo(X, 144); g.lineTo(X - 52, 136); g.fill(); g.fillStyle = L.m3; g.beginPath(); g.moveTo(X - 55, 104); g.lineTo(X + 55, 104); g.lineTo(X + 48, 126); g.lineTo(X, 132); g.lineTo(X - 48, 126); g.fill(); }
      else if (M >= 0 && M !== 3) { for (const s of [-1, 1]) { g.save(); if (s < 0) { g.translate(2 * X, 0); g.scale(-1, 1); } eye(1, 21, 15, -.28); g.restore(); g.fillStyle = L.m3; g.strokeStyle = '#0b0d12'; g.lineWidth = 7; g.stroke(); g.fill(); } }
      else for (const s of [-1, 1]) { const bx = X + s * 26, by = 120, h = ex === 'shock' ? 15 : ex === 'smile' ? 9 : ex === 'angry' ? 9 : 12; g.fillStyle = '#fff'; g.beginPath(); g.ellipse(bx, by, 13, h, 0, 0, 7); g.fill(); g.fillStyle = '#20160f'; g.beginPath(); g.ellipse(bx, by + 1, ex === 'shock' ? 5 : 8, Math.min(h, 10), 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(bx + 3, by - 3, 2.5, 0, 7); g.fill();
        g.strokeStyle = '#1b120d'; g.lineWidth = L.fem ? 6 : 4.5; g.beginPath(); g.moveTo(bx - 14, by - h + 4); g.quadraticCurveTo(bx, by - h - 4, bx + 14, by - h + 4); g.stroke(); g.lineWidth = L.fem ? 5 : 7.5; const d = ex === 'angry' ? 9 : ex === 'sad' ? -8 : 1; g.beginPath(); g.moveTo(bx - s * 13, by - 24 + d); g.lineTo(bx + s * 15, by - 26 - d * .4); g.stroke(); }
      if (L.glass) { g.strokeStyle = '#1a2026'; g.lineWidth = 5; for (const s of [-1, 1]) { g.beginPath(); g.arc(X + s * 27, 120, 20, 0, 7); g.stroke(); } g.beginPath(); g.moveTo(X - 7, 118); g.lineTo(X + 7, 118); g.stroke(); }
      if (M !== 1 && M !== 3) { g.strokeStyle = 'rgba(90,40,25,.5)'; g.lineWidth = 3.5; if (M !== 2) { g.beginPath(); g.moveTo(X + 2, 134); g.lineTo(X + 6, 150); g.lineTo(X - 2, 152); g.stroke(); } const y = M === 2 ? 186 : 172; g.strokeStyle = '#5b1d1a'; g.lineWidth = 5; g.beginPath(); if (ex === 'smile') { g.moveTo(X - 17, y - 4); g.quadraticCurveTo(X, y + 18, X + 17, y - 4); g.closePath(); g.fillStyle = '#fff'; g.fill(); } else if (ex === 'shock') { g.ellipse(X, y + 2, 9, 12, 0, 0, 7); g.fillStyle = '#5b1d1a'; g.fill(); } else if (ex === 'angry') { g.moveTo(X - 15, y + 4); g.quadraticCurveTo(X, y - 5, X + 15, y + 4); } else if (ex === 'sad') { g.moveTo(X - 12, y + 5); g.quadraticCurveTo(X, y - 4, X + 12, y + 5); } else { g.moveTo(X - 11, y); g.lineTo(X + 12, y - 2); } g.stroke(); }
    }); return faces[k] = (t => new THREE.MeshToonMaterial({ map: t, gradientMap: gt, emissive: '#fff', emissiveMap: t, emissiveIntensity: .25 }))(tex(c));
  }
  const EMB = [g => { g.beginPath(); g.moveTo(64, 14); g.lineTo(104, 50); g.lineTo(76, 50); g.lineTo(90, 112); g.lineTo(30, 62); g.lineTo(58, 62); g.closePath(); g.fill(); }, g => { g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * .785 - 1.57, r = i % 2 ? 20 : 54; g.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } g.fill(); }, g => { g.lineWidth = 15; g.beginPath(); g.arc(64, 64, 38, 0, 7); g.stroke(); g.beginPath(); g.arc(64, 64, 10, 0, 7); g.fill(); }, g => { g.beginPath(); g.moveTo(10, 40); g.quadraticCurveTo(64, 70, 118, 40); g.quadraticCurveTo(90, 100, 64, 112); g.quadraticCurveTo(38, 100, 10, 40); g.fill(); }, g => { g.lineWidth = 17; g.beginPath(); g.moveTo(18, 30); g.lineTo(64, 96); g.lineTo(110, 30); g.stroke(); }, g => { g.beginPath(); g.moveTo(64, 10); g.lineTo(112, 64); g.lineTo(64, 118); g.lineTo(16, 64); g.fill(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.moveTo(64, 42); g.lineTo(84, 64); g.lineTo(64, 86); g.lineTo(44, 64); g.fill(); }];
  const ec = {}; const emb = (i, c) => ec[i + c] || (ec[i + c] = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, map: tex(cvs(128, 128, g => { g.fillStyle = g.strokeStyle = c; EMB[i](g); })) }));
  function make(L) {
    L = { skin: '#eab48c', hair: '#1c1614', hs: 0, top: '#3b5a78', pants: '#26323c', shoe: '#1a1d22', glove: null, mask: -1, m1: '#222', m2: '#111', m3: '#fff', size: 1, ...L };
    const root = new THREE.Group(), tilt = new THREE.Group(); root.add(tilt); tilt.position.y = .95; const J = {};
    const M = (g, m, p, x = 0, y = 0, z = 0, line = 1) => { const a = new THREE.Mesh(g, m); a.position.set(x, y, z); p.add(a); if (line) a.add(new THREE.Mesh(g, ink)); return a; };
    const N = (p, x, y, z) => { const a = new THREE.Group(); a.position.set(x, y, z); p.add(a); return a; };
    const b = L.bulk || 1, top = mat(L.top), pants = mat(L.pants); M(G.hip, pants, tilt, 0, 0, 0).scale.set(.95 * b, .8, .8 * b);
    J.t = N(tilt, 0, .03, 0); const to = M(G.torso, top, J.t); to.scale.set(1 * b, 1, .68 * b);
    if (L.side) { const q = M(G.torso, mat(L.side), J.t, 0, .01, .012); q.scale.set(.62 * b, .97, .7 * b); }
    if (L.belt) { const q = M(new THREE.CylinderGeometry(.152 * b, .152 * b, .055, 16), mat(L.belt), J.t, 0, .02, 0, 0); q.scale.z = .74; }
    if (L.emb != null) { const e = new THREE.Mesh(new THREE.PlaneGeometry(.2, .2), emb(L.emb, L.ec)); e.position.set(0, .34, .158 * b); e.rotation.x = -.12; J.t.add(e); }
    if (L.tie) { M(G.spike, mat(L.tie), J.t, 0, .3, .13, 0).scale.set(.6, 2, .4); J.t.children[J.t.children.length - 1].rotation.x = Math.PI - .15; }
    M(G.neck, mat(L.mask === 1 ? L.m1 : L.skin), J.t, 0, .57, 0, 0); J.h = N(J.t, 0, .62, 0); const head = M(G.head, face(L, 'n'), J.h, 0, .13, .01); head.scale.set(.93, 1.14, 1);
    if (L.mask !== 1 && L.hs >= 0) { const hm = mat(L.mask === 2 ? L.m1 : L.hair); const a = M(G.hair, hm, J.h, 0, .16, -.018); a.scale.set(.97, 1.14, 1.02); a.rotation.x = -.32; if (L.mask !== 2) { const q = M(G.back, hm, J.h, 0, .13, -.02); q.scale.set(1, 1.1 + (L.hs === 1 ? .35 : 0), 1.04);
      if (L.hs === 0) for (let i = 0; i < 6; i++) { const s = M(G.spike, hm, J.h, -.1 + i * .04, .29 - Math.abs(i - 2.5) * .018, .1); s.rotation.set(1.25, 0, .5 - i * .17); }
      if (L.hs === 1) for (const s of [-1, 1]) { const q = M(G.tail, hm, J.h, s * .145, .17, .05); q.scale.set(1, 1.1, 1.3); } if (L.hs === 2) { M(G.tail, hm, J.h, 0, .22, -.19).rotation.x = .4; M(G.bun, hm, J.h, 0, .24, -.17); for (let i = 0; i < 4; i++) { const s = M(G.spike, hm, J.h, -.09 + i * .05, .27, .12); s.rotation.set(1.5, 0, .8 - i * .2); } }
      if (L.hs === 3) { const s = M(G.bun, hm, J.h, .05, .3, .1); s.scale.set(1.9, .8, 1.1); } } }
    for (const [n, s] of [['r', -1], ['l', 1]]) {
      const a = J[n] = N(J.t, s * .225 * b, .43, 0); M(G.ua, mat(L.arm || L.top), a).scale.set(b, 1, b); const e = J[n + 'e'] = N(a, 0, -.29, 0); M(G.fa, mat(L.fore || L.arm || L.top), e).scale.set(b, 1, b); const h = M(G.hand, mat(L.glove || L.skin), e, 0, -.3, .01); h.scale.set(b, 1.15, b); J[n + 'h'] = h;
      if (L.gaunt) { const c = M(new THREE.CylinderGeometry(.11, .14, .26, 10), mat(L.gaunt), e, 0, -.18, 0); M(new THREE.CylinderGeometry(.1, .1, .03, 12), new THREE.MeshBasicMaterial({ color: L.gc }), c, 0, -.14, 0, 0); }
      const l = J[n + 'l'] = N(tilt, s * .1 * b, -.03, 0); M(G.th, pants, l).scale.set(b, 1, b); const k = J[n + 'k'] = N(l, 0, -.43, 0); M(G.sh, mat(L.boot || L.pants), k).scale.set(b, 1, b); M(G.foot, mat(L.boot || L.shoe), k, 0, -.44, .06);
    }
    if (L.cape) { J.cape = []; let p = N(J.t, 0, .47, -.12 * b); const n = L.cape === 2 ? 3 : 5; for (let i = 0; i < n; i++) { const w = .4 + i * .055, c = M(new THREE.BoxGeometry(w * b, .2, .018), mat(L.capeC), p, 0, -.1, 0, 1); J.cape.push(p); p = N(p, 0, -.195, 0); } }
    if (L.doll) { head.visible = false; const q = M(new THREE.BoxGeometry(.5, .4, .34), mat('#26363e'), J.h, 0, .16, 0); for (const s of [-1, 1]) { const c = M(new THREE.CylinderGeometry(.1, .1, .03, 14), new THREE.MeshBasicMaterial({ color: '#ff5470' }), q, s * .12, 0, .18, 0); c.rotation.x = Math.PI / 2; } }
    if (L.bat) { const q = M(new THREE.CylinderGeometry(.04, .025, .8, 8), mat('#b98550'), J.re, 0, -.32, .35); q.rotation.x = Math.PI / 2; }
    if (L.shield) { M(new THREE.BoxGeometry(.75, 1.1, .07), mat('#58707a'), J.le, 0, -.25, .18); }
    root.scale.setScalar(L.size);
    const B = { root, tilt, J, L, head, cur: null, ph: 0, face(e) { head.material = face(L, e); }, pose(n, k = 1, spd = 0, dt = 0) { pose(B, n, k, spd, dt); } }; B.pose('idle'); return B;
  }
  // [허리 숙임,비틀기,기울기 | 고개x,y | 오른팔 앞뒤,벌림,팔꿈치 | 왼팔 | 오른다리 앞뒤,벌림,무릎 | 왼다리 | 높이 | 전체 기울기]
  const P = {
    idle: [.05, 0, 0, 0, 0, .05, .14, -.25, .05, .14, -.25, -.06, .09, .1, .04, .09, .1, 0, 0],
    guard: [.2, .35, 0, -.1, -.3, -.9, .25, -1.7, -1.1, .2, -1.5, .25, .2, .5, -.5, .2, .6, -.1, 0],
    fist: [-.05, 0, 0, -.1, 0, .2, .35, -.5, .2, .35, -.5, -.05, .24, .05, .05, .24, .05, -.02, 0],
    hips: [-.04, 0, 0, 0, 0, .35, .75, -1.7, .35, .75, -1.7, 0, .15, .05, 0, .15, .05, 0, 0],
    think: [.05, .1, 0, .15, .2, -.9, -.1, -2.2, -.3, -.15, -1.5, 0, .08, .05, .05, .08, .1, 0, 0],
    point: [.05, -.3, 0, 0, .2, -1.5, .1, -.1, .2, .2, -.5, .15, .15, .1, -.2, .15, .1, 0, 0],
    reach: [.25, -.35, 0, -.1, .3, -1.45, .05, -.15, .3, .3, -.5, .4, .1, .3, -.5, .1, .5, -.08, 0],
    sad: [.3, 0, 0, .4, 0, .05, .05, -.1, .05, .05, -.1, -.05, .06, .15, .05, .06, .15, 0, 0],
    kneel: [.35, 0, 0, .3, 0, -.5, .15, -.5, -.3, .15, -.9, .35, .1, 1.5, -1.45, .1, 1.5, -.48, 0],
    fall: [-.1, 0, 0, -.1, 0, -2.4, .7, -.4, -2.1, .7, -.5, -.8, .2, 1.1, .2, .15, .7, 0, .1],
    jump: [-.05, .1, 0, -.1, 0, -2.5, .25, -.2, .6, .5, -.5, -1.1, .1, 1.6, .3, .1, .5, 0, .1],
    swing: [-.1, .1, .1, -.2, 0, -2.95, .05, -.1, -1.8, .4, -.8, -.7, .15, 1.3, .35, .1, .6, 0, .25],
    dive: [.1, 0, 0, -.6, 0, .3, .4, -.1, .3, .4, -.1, .15, .1, .1, .05, .1, .2, 0, 1.3],
    wall: [.1, 0, 0, -.5, 0, -2.5, .2, -.6, -1.3, .2, -1.2, -1.2, .1, 1.5, .1, .1, .5, 0, .2],
    p0: [.2, -.7, 0, 0, .6, -1.6, .05, 0, .2, .2, -1.9, .6, .15, .3, -.7, .15, .7, -.1, .05], p1: [.2, .7, 0, 0, -.6, .2, .2, -1.9, -1.6, .05, 0, -.7, .15, .7, .6, .15, .3, -.1, .05],
    p2: [-.45, .5, .2, .2, -.3, .4, .7, -1, -.4, .6, -1.2, -1.75, .1, .05, .25, .1, .25, .02, -.05], p3: [-.2, -.5, 0, -.5, .3, -2.9, .1, -.1, .5, .4, -.9, .3, .15, .3, -.9, .1, 1.1, .1, -.1],
    slam: [.75, 0, 0, .1, 0, -1, .2, -.1, .5, .8, -.4, .5, .25, 1.5, -1.3, .3, 1.4, -.45, .05], cast: [-.1, 0, 0, -.1, 0, -1.5, .5, -.2, -1.5, .5, -.2, .3, .2, .3, -.4, .2, .5, -.06, 0],
    sky: [-.25, 0, 0, -.4, 0, -2.8, .55, -.15, -2.8, .55, -.15, .1, .25, .15, -.1, .25, .15, 0, 0], hurt: [-.35, .3, 0, -.3, 0, -.6, .7, -.8, .3, .8, -.8, .3, .2, .5, -.4, .2, .7, -.08, -.2],
    wind: [-.1, .8, 0, 0, -.6, .9, .6, -1.6, -.7, .2, -1, .3, .2, .3, -.3, .2, .4, -.05, 0], lie: [0, 0, 0, 0, 0, -.3, .9, -.2, -.3, .9, -.2, 0, .2, .2, .1, .2, .3, -.78, -1.5],
    perch: [.75, 0, 0, -.65, .25, -.75, .15, -.2, .1, .45, -1.2, -1.5, .35, 2.1, -1.75, .3, 2.2, -.52, 0], dodge: [.6, .3, 0, -.3, 0, .8, .3, -.6, .8, .3, -.6, -1, .1, 1.5, .8, .1, 1, -.25, .5], float: [.1, 0, 0, .3, 0, -.9, 1, -.5, -.9, 1, -.5, -.2, .2, .6, .1, .2, .9, .3, .2]
  };
  const E = new Array(19).fill(0);
  function pose(B, n, k, spd, dt) {
    let t; if (n === 'run') { B.ph += dt * (4 + spd * .75); const s = Math.sin(B.ph), c = Math.cos(B.ph), a = Math.min(1, .35 + spd / 12); t = [.12 + a * .22, s * .25 * a, 0, -.15, 0, s * 1.15 * a, .16, -1.4 * a, -s * 1.15 * a, .16, -1.4 * a, -s * 1.1 * a, .04, (.25 + Math.max(0, c) * 1.5) * a, s * 1.1 * a, .04, (.25 + Math.max(0, -c) * 1.5) * a, -Math.abs(s) * .05, .06 * a]; } else t = P[n] || P.idle;
    if (!B.cur || k >= 1) B.cur = t.slice(); else for (let i = 0; i < 19; i++) B.cur[i] += (t[i] - B.cur[i]) * k;
    const c = B.cur, J = B.J, w = n === 'idle' || n === 'guard' ? Math.sin(performance.now() / 420) * .02 : 0;
    J.t.rotation.set(c[0] + w, c[1], c[2]); J.h.rotation.set(c[3] - w, c[4], 0); J.r.rotation.set(c[5], 0, -c[6]); J.re.rotation.x = c[7]; J.l.rotation.set(c[8], 0, c[9]); J.le.rotation.x = c[10];
    J.rl.rotation.set(c[11], 0, -c[12]); J.rk.rotation.x = c[13]; J.ll.rotation.set(c[14], 0, c[15]); J.lk.rotation.x = c[16]; B.tilt.position.y = .95 + c[17]; B.tilt.rotation.x = c[18];
    if (J.cape) J.cape.forEach((p, i) => { p.rotation.x = (i ? .05 : .1 + c[0]) + Math.min(1, spd / 30) * (i ? .12 : .85) + Math.sin(performance.now() / 180 - i * .9) * (.03 + Math.min(.12, spd / 200)); });
  }
  const suit = () => { const s = S.suit; return { top: s.main, side: null, arm: s.main, fore: s.sub, glove: s.sub, pants: s.sub, boot: s.main, belt: s.acc, mask: s.mask, m1: s.main, m2: s.sub, m3: '#f7fbff', cape: s.cape, capeC: s.cape === 2 ? s.acc : s.sub, emb: s.emb, ec: s.acc, hs: 0 }; };
  return { make, suit, mat, EMB, emb };
})();
