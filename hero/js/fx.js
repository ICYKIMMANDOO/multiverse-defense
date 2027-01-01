// 효과: 고리, 파편, 번개, 빛줄기, 의성어
const Fx = (() => {
  const L = []; let pm, pd = []; const N = 420; let g;
  const basic = (c, o = 1) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, side: THREE.DoubleSide });
  const RG = new THREE.RingGeometry(.82, 1, 48), SP = new THREE.SphereGeometry(1, 20, 14), CY = new THREE.CylinderGeometry(1, 1, 1, 16, 1, true), CO = new THREE.ConeGeometry(1, 1, 5);
  function init() { g = new THREE.Group(); W.s.add(g); pm = new THREE.InstancedMesh(new THREE.TetrahedronGeometry(1), new THREE.MeshBasicMaterial(), N); pm.frustumCulled = false; g.add(pm); for (let i = 0; i < N; i++) { pd.push({ l: 0, p: new V3(), v: new V3() }); pm.setColorAt(i, col('#fff')); } }
  const add = (m, d, up, own) => { g.add(m); L.push({ m, t: 0, d, up, own }); return m; };
  let pi = 0;
  function burst(p, c, n = 14, sp = 8, sz = .14, up = 4, gr = 16) { const k = col(c); for (let i = 0; i < n; i++) { const q = pd[pi]; q.p.copy(p); q.v.set(Math.random() - .5, Math.random() - .3, Math.random() - .5).normalize().multiplyScalar(sp * (.4 + Math.random())); q.v.y += up * Math.random(); q.l = q.d = .35 + Math.random() * .45; q.s = sz * (.5 + Math.random()); q.g = gr; pm.setColorAt(pi, k); pi = (pi + 1) % N; } pm.instanceColor.needsUpdate = true; }
  function ring(p, c, r, d = .4, flat = true) { const m = new THREE.Mesh(RG, basic(c)); m.position.copy(p); m.position.y += .15; if (flat) m.rotation.x = -Math.PI / 2; else m.quaternion.copy(W.cam.quaternion); add(m, d, (m, k) => { m.scale.setScalar(.2 + r * (1 - (1 - k) ** 2)); m.material.opacity = 1 - k * k; }); }
  function ball(p, c, r, d = .35, o = .7) { const m = new THREE.Mesh(SP, basic(c, o)); m.position.copy(p); add(m, d, (m, k) => { m.scale.setScalar(r * (.3 + .7 * Math.sqrt(k)) + .01); m.material.opacity = o * (1 - k); }); return m; }
  function tube(a, b, c, r, d = .2, o = 1) { const m = new THREE.Mesh(CY, basic(c, o)); place(m, a, b, r); add(m, d, (m, k) => { m.scale.x = m.scale.z = r * (1 - k) + .005; m.material.opacity = o * (1 - k * .5); }); return m; }
  const q = new V3(), Y = new V3(0, 1, 0); function place(m, a, b, r) { q.subVectors(b, a); const l = q.length() || .01; m.position.copy(a).addScaledVector(q, .5); m.scale.set(r, l, r); m.quaternion.setFromUnitVectors(Y, q.multiplyScalar(1 / l)); }
  function bolt(a, b, c, r = .09) { const n = 6, p = [a.clone()]; const l = a.distanceTo(b) * .13; for (let i = 1; i < n; i++) p.push(a.clone().lerp(b, i / n).add(new V3((Math.random() - .5) * l, (Math.random() - .5) * l, (Math.random() - .5) * l))); p.push(b.clone()); for (let i = 0; i < n; i++) { tube(p[i], p[i + 1], c, r * 2.4, .22, .45); tube(p[i], p[i + 1], '#fff', r, .24); } }
  function spikes(p, c, r, n = 12, h = 2.5, d = 1.2) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, e = Math.sqrt(Math.random()) * r, m = new THREE.Mesh(CO, basic(c, .9)); m.position.set(p.x + Math.cos(a) * e, p.y, p.z + Math.sin(a) * e); m.rotation.set(Math.sin(a) * .35, a, -Math.cos(a) * .35); const s = h * (.5 + Math.random() * .7); add(m, d, (m, k) => { const v = Math.min(1, k * 9) * (k > .8 ? (1 - k) * 5 : 1); m.scale.set(s * .2, s * v + .01, s * .2); }); } }
  const wc = {};
  function word(p, t, c = '#ffe14a', s = 2.2) {
    const k = t + c; if (!wc[k]) wc[k] = tex(cvs(512, 256, x => { x.font = '128px "Black Han Sans",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.translate(256, 128); x.rotate(-.13); x.transform(1, 0, -.18, 1, 0, 0); x.lineJoin = 'round'; x.strokeStyle = '#0d0f14'; x.lineWidth = 34; x.strokeText(t, 0, 0, 400); x.strokeStyle = '#fff'; x.lineWidth = 16; x.strokeText(t, 0, 0, 400); x.fillStyle = c; x.fillText(t, 0, 0, 400); }));
    const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: wc[k], transparent: true, depthTest: false })); m.position.copy(p); m.renderOrder = 9; add(m, .7, (m, k) => { const e = k < .15 ? k / .15 * 1.25 : k < .25 ? 1.25 - (k - .15) * 2.5 : 1; m.scale.set(s * e * 2, s * e, 1); m.material.opacity = k > .7 ? (1 - k) / .3 : 1; }); m.userData.keep = 1;
  }
  function custom(m, d, up, own = true) { return add(m, d, up, own); }
  const Z = new THREE.Matrix4().makeScale(0, 0, 0), qt = new THREE.Quaternion(), sv = new V3(), eu = new THREE.Euler();
  function tick(dt) {
    for (let i = L.length - 1; i >= 0; i--) { const e = L[i]; e.t += dt; const k = Math.min(1, e.t / e.d); e.up(e.m, k, dt); if (k >= 1) { g.remove(e.m); if (e.m.material && !e.own) e.m.material.dispose(); L.splice(i, 1); } }
    for (let i = 0; i < N; i++) { const p = pd[i]; if (p.l <= 0) { pm.setMatrixAt(i, Z); continue; } p.l -= dt; p.v.y -= p.g * dt; p.p.addScaledVector(p.v, dt); eu.set(p.l * 9, p.l * 7, i); qt.setFromEuler(eu); M4.compose(p.p, qt, sv.setScalar(Math.max(0, p.s * p.l / p.d * 1.5))); pm.setMatrixAt(i, M4); } pm.instanceMatrix.needsUpdate = true;
  }
  function clear() { while (L.length) g.remove(L.pop().m); pd.forEach(p => p.l = 0); }
  return { init, burst, ring, ball, tube, bolt, spikes, word, custom, tick, clear, place, basic, SP, CY };
})();
