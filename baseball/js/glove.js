// 풀카운트 — 글러브 공방: 포지션별 3D 글러브, 그물, 가죽 무늬, 자수, 추천 조합, 호수비 글러브 카메라
// 팔뚝 좌표: 손끝이 -y, 손바닥이 +z, 엄지가 +x
const GLK = ['gt', 'gw', 'gp', 'gf', 'gn', 'gl', 'g3', 'g4', 'g6', 'gb', 'g2', 'g7'];
const GLSET = [['클래식', { gl: 'tan', g3: 'tan', g4: 'brn', gb: 'brn', g2: 'wht' }], ['블랙 골드', { gl: 'blk', g3: 'blk', g4: 'gld', g6: 'blk', gb: 'gld', g2: 'gld', gf: 'gls', gw: 'full' }], ['홈런볼', { gl: 'wht', g3: 'wht', g4: 'red', g6: 'red', gb: 'red', g2: 'red', gw: 'h' }], ['바다', { gl: 'nvy', g3: 'sky', g4: 'nvy', g6: 'sky', gb: 'wht', g2: 'wht', gw: 'net', gp: 'fade' }], ['솜사탕', { gl: 'pnk', g3: 'mnt', g4: 'wht', g6: 'mnt', gb: 'wht', g2: 'wht', gw: 'tz' }], ['정글', { gl: 'grn', g3: 'grn', g4: 'brn', g6: 'tan', gb: 'tan', g2: 'tan', gp: 'camo', gf: 'mat', gw: 'bsk' }], ['용비늘', { gl: 'win', g3: 'blk', g4: 'win', g6: 'blk', gb: 'gld', g2: 'gld', gp: 'scale', gf: 'met', gw: 'one' }], ['네온', { gl: 'blk', g3: 'neo', g4: 'blk', g6: 'neo', gb: 'neo', g2: 'neo', gp: 'bolt', gw: 'h' }]];
const gUv = (g, k = 7) => { const p = g.attributes.position, u = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { u[i * 2] = p.getX(i) * k; u[i * 2 + 1] = p.getY(i) * k + p.getZ(i) * k * .6; } g.setAttribute('uv', new THREE.BufferAttribute(u, 2)); return g; };
const gRod = (a, b, w, d, cap) => { const A = V3(...a), D = V3(...b).sub(A), l = D.length(), q = new THREE.Quaternion().setFromUnitVectors(UP, D.clone().normalize()), g = cap ? new THREE.CapsuleGeometry(w, l, 4, 10) : new THREE.BoxGeometry(w, l, d); return g.applyQuaternion(q).translate(...A.addScaledVector(D, .5).toArray()); };
const gSph = (r, sx, sy, sz, x, y, z) => new THREE.SphereGeometry(r, 18, 12).scale(sx, sy, sz).translate(x, y, z);
const GTYPE = { // I, T: 검지와 엄지 쪽 그물 가장자리 [안쪽, 끝]
  pit: { f: 1 }, inf: { f: .84 }, out: { f: 1.22 },
  fb: { o: [[-.066, -.25], [-.112, -.35], [-.1, -.47], [-.045, -.555], [.018, -.56], [.044, -.5], [.056, -.415], [.088, -.45], [.135, -.485], [.168, -.44], [.155, -.35], [.1, -.275], [.06, -.245]], I: [[.05, -.43], [.032, -.56]], T: [[.075, -.43], [.145, -.49]], c: [.005, -.36] },
  cat: { o: [[-.07, -.25], [-.135, -.32], [-.15, -.42], [-.11, -.51], [-.03, -.545], [.03, -.515], [.055, -.425], [.09, -.45], [.14, -.47], [.175, -.41], [.155, -.325], [.1, -.265], [.055, -.245]], I: [[.05, -.44], [.035, -.525]], T: [[.075, -.44], [.14, -.475]], c: [-.005, -.37] },
};
const gPos = p => p === 'C' ? 'cat' : p === '1B' ? 'fb' : 'LF CF RF'.includes(p || '-') ? 'out' : '2B 3B SS'.includes(p || '-') ? 'inf' : 'pit';
const gMemo = {};
function gloveGeo(ty, web) { // {M 몸통, F 손가락, P 포켓, B 테두리, L 끈, S 바느질, W 그물, K 손목띠, T 자수}
  const b = gMemo[ty] ||= (() => {
    const t = GTYPE[ty], M = [], F = [], B = [], L = [], X = []; let I, T, c = t.c || [.006, -.352], rr = ty === 'cat' ? .094 : ty === 'fb' ? .08 : .07;
    const dash = (a, e, n, z) => { for (let i = 0; i < n; i++) { const u = (i + .25) / n, v = (i + .7) / n, q = k => a.map((x, j) => lerp(x, e[j], k)); X.push(gRod(q(u), q(v), .0038, .0038)); } };
    if (t.f) {
      const fs = [[-.074, -.355, -.3, .108], [-.031, -.375, -.11, .124], [.014, -.38, .03, .128], [.057, -.372, .15, .118]], P = fs.map(([x, y, a, l]) => { l *= t.f; const d = [Math.sin(a), -Math.cos(a)], at = (k, z) => [x + d[0] * l * k, y + d[1] * l * k, z]; return [at(0, -.03), at(.55, .008), at(1, .031)]; });
      P.forEach(([a, m, e], i) => { F.push(gRod(a, m, .027, 0, 1), gRod(m, e, .0255, 0, 1)); B.push(gRod([a[0], a[1], -.0565], [m[0], m[1], -.0185], .007, .008), gRod([m[0], m[1], -.0165], [e[0], e[1], .006], .007, .008)); dash([lerp(a[0], m[0], .62), lerp(a[1], m[1], .62), .0215], [m[0], m[1], .0355], 2); dash([m[0], m[1], .0365], [e[0], e[1], .0565], 4); });
      const mid = (p, q, k) => p.map((v, j) => lerp(v, q[j], k)); for (const k of [.38, .86]) for (let i = 0; i < 3; i++) { const p = mid(P[i][k < .5 ? 0 : 1], P[i][k < .5 ? 1 : 2], k < .5 ? .75 : .72), q = mid(P[i + 1][k < .5 ? 0 : 1], P[i + 1][k < .5 ? 1 : 2], k < .5 ? .75 : .72); L.push(gRod(p, q, .0085, .058)); }
      const T0 = [.098, -.302, -.006], T1 = [.142, -.352, .03], T2 = [.174, -.352 - .088 * t.f, .05]; F.push(gRod(T0, T1, .03, 0, 1), gRod(T1, T2, .027, 0, 1)); B.push(gRod([T0[0] + .012, T0[1], -.034], [T1[0] + .014, T1[1], .006], .007, .008), gRod([T1[0] + .014, T1[1], .006], [T2[0] + .015, T2[1], .03], .007, .008)); dash([.121, -.334, .042], [.14, -.352, .0585], 2); dash([.143, -.357, .0585], [.171, -.43, .078], 5);
      M.push(gSph(.1, .99, .97, .27, 0, -.335, -.026), gSph(.05, 1, .8, .45, .066, -.3, -.016)); const e = P[3]; I = [[e[0][0] + .025, e[0][1] - .012, .012], [e[2][0] + .02, e[2][1] - .012, .036]]; T = [[.122, -.362, .024], [T2[0] - .02, T2[1] - .014, .052]]; F.push(gRod([e[0][0], e[0][1], -.05], [e[1][0], e[1][1], -.014], .02, 0, 1));
    } else {
      const cv = new THREE.CatmullRomCurve3(t.o.map(p => V3(p[0], p[1], 0)), true, 'catmullrom', .5), pts = cv.getPoints(72), sh = new THREE.Shape(pts.slice(0, -1).map(p => new THREE.Vector2(lerp(c[0], p.x, .9), lerp(c[1], p.y, .9)))); M.push(new THREE.ExtrudeGeometry(sh, { depth: .022, bevelEnabled: true, bevelSize: .017, bevelThickness: .021, bevelSegments: 5, steps: 1 }).translate(0, 0, -.038));
      const ring = (k, z, w) => pts.slice(0, -1).map((p, i) => gRod([lerp(c[0], p.x, k), lerp(c[1], p.y, k), z], [lerp(c[0], pts[i + 1].x, k), lerp(c[1], pts[i + 1].y, k), z], w, w)); B.push(...ring(1.0, -.028, .011)); X.push(...ring(.93, .0035, .0045).filter((_, i) => i % 2)); const y0 = c[1] - .05; for (const x of ty === 'fb' ? [-.05, -.01] : [-.08, -.035, .005]) B.push(gRod([x, y0 + .03, -.061], [x * 1.05, y0 - .085, -.061], .007, .008));
      for (const s of ty === 'cat' ? [-.105, -.06, -.015] : [-.075, -.035, .005]) L.push(gRod([s, t.I[1][1] + .035, .006], [s + .02, t.I[1][1] + .02, .006], .008, .007)); I = t.I.map((p, i) => [...p, i ? .008 : 0]); T = t.T.map((p, i) => [...p, i ? .008 : 0]);
    }
    M.push(gSph(.07, 1.05, .62, .7, 0, -.262, 0), new THREE.TorusGeometry(rr + .006, .0155, 8, 30).scale(1, 1.08, 1).translate(c[0], c[1], .022)); // 손바닥을 둘러싼 도톰한 패드
    const d = .028, R = (rr * rr + d * d) / (2 * d), pk = new THREE.SphereGeometry(R, 24, 8, 0, 6.2832, 0, Math.asin(rr / R)).rotateX(-HP).scale(1, 1.08, 1).translate(c[0], c[1], .006 + R), pp = pk.attributes.position, uv = pk.attributes.uv; for (let i = 0; i < pp.count; i++) uv.setXY(i, (pp.getX(i) - c[0]) / rr / 2 + .5, (pp.getY(i) - c[1]) / rr / 2.16 + .5);
    for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283, e = a + .13, q = k => [c[0] + Math.cos(k) * (rr + .007), c[1] + Math.sin(k) * (rr + .007) * 1.08, .0375]; X.push(gRod(q(a), q(e), .0042, .0042)); }
    B.push(new THREE.TorusGeometry(.068, .0085, 7, 26).rotateX(HP).scale(1, 1, .74).translate(0, -.213, 0)); for (const s of [-1, 1]) L.push(gRod([s * .034 - .012, -.268, .049], [s * .034 + .012, -.284, .046], .0075, .008), gRod([s * .034 + .012, -.268, .049], [s * .034 - .012, -.284, .046], .0075, .008));
    const K = new THREE.CylinderGeometry(.0735, .0755, .038, 28, 1, true).scale(1, 1, .75).translate(0, -.243, 0), tx = new THREE.CylinderGeometry(.0775, .0795, .036, 16, 1, true, Math.PI - 1.05, 2.1).scale(1, 1, .75).translate(0, -.243, 0);
    return { M: gUv(mergeG(M)), F: F.length ? gUv(mergeG(F)) : null, P: pk, B: mergeG(B), L: mergeG(L), S: mergeG(X), K: gUv(K), T: tx, I, E: T };
  })();
  const w = gMemo[ty + web] ||= (() => {
    const p = (u, v) => { const q = b.I[0].map((_, j) => lerp(lerp(b.I[0][j], b.I[1][j], v), lerp(b.E[0][j], b.E[1][j], v), u)); q[2] -= Math.sin(Math.PI * clamp(u, 0, 1)) * .014; return q; }, W = [], L = [], bar = (a, c, e, f, w = .013, n = 3) => { for (let i = 0; i < n; i++) W.push(gRod(p(lerp(a, e, i / n), lerp(c, f, i / n)), p(lerp(a, e, (i + 1) / n), lerp(c, f, (i + 1) / n)), w, .011)); };
    const pan = (u0, u1, v0, v1) => { const g = new THREE.PlaneGeometry(1, 1, 6, 6), a = g.attributes.position; for (let i = 0; i < a.count; i++) a.setXYZ(i, ...p(lerp(u0, u1, a.getX(i) + .5), lerp(v0, v1, a.getY(i) + .5))); g.computeVertexNormals(); W.push(g); };
    const top = () => bar(-.05, .97, 1.05, .97, .02), low = () => bar(0, .3, 1, .3, .015);
    if (web === 'h') { bar(.34, .05, .34, 1, .017); bar(.66, .05, .66, 1, .017); top(); bar(0, .52, 1, .52, .017); } else if (web === 'bsk') { for (const u of [.12, .37, .63, .88]) bar(u, .05, u, 1, .013); for (const v of [.25, .5, .75]) bar(0, v, 1, v, .013); top(); } else if (web === 'full') { pan(-.05, 1.05, .02, 1); top(); L.push(gRod(p(.1, .5), p(.9, .5), .006, .02), gRod(p(.1, .74), p(.9, .74), .006, .02)); }
    else if (web === 'tz') { pan(.3, .7, .05, 1); top(); for (const v of [.2, .4, .6, .8]) L.push(gRod(p(0, v), p(.32, v + .05), .006, .008), gRod(p(.68, v + .05), p(1, v), .006, .008)); } else if (web === 'one') { bar(.5, .02, .5, 1, .024); top(); low(); } else if (web === 'net') { for (const v of [.1, .28, .46, .64, .82]) { bar(0, v, 1, v + .16, .006); bar(1, v, 0, v + .16, .006); } top(); }
    else if (web === 'dia') { bar(0, .5, .5, .98, .014); bar(.5, .98, 1, .5, .014); bar(0, .5, .5, .05, .014); bar(.5, .05, 1, .5, .014); top(); } else { bar(0, .12, 1, .85, .015); bar(1, .12, 0, .85, .015); top(); }
    for (const v of [.2, .45, .7, .92]) L.push(gRod([...p(-.1, v)], p(.1, v - .05), .0075, .03), gRod(p(.9, v - .05), p(1.1, v), .0075, .03)); return { W: gUv(mergeG(W)), Z: mergeG(L) };
  })(); return { ...b, ...w };
}
const gTex = {}, gT = (k, w, h, f, rep) => gTex[k] ||= (() => { const t = canvasTex(w, h, f); if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })();
const gMix = (a, b, k) => hex(a).lerp(hex(b), k).getStyle();
function leather(c, pat) { // 가죽 결과 무늬
  return gT(['lt', c, pat].join(), 256, 256, (x, w) => {
    const r = seeded('lt' + pat), dk = gMix(c, '#000', .4), lt = gMix(c, '#fff', .32); x.fillStyle = c; x.fillRect(0, 0, w, w); const wrap = f => { for (const a of [-w, 0, w]) for (const b of [-w, 0, w]) { x.save(); x.translate(a, b); f(); x.restore(); } };
    if (pat === 'camo') for (let i = 0; i < 24; i++) { const X = r() * w, Y = r() * w, s = 16 + r() * 20, q = r() * 3; x.fillStyle = i % 3 ? dk : lt; wrap(() => { x.beginPath(); x.ellipse(X, Y, s, s * .55, q, 0, 7); x.ellipse(X + s * .7, Y + s * .3, s * .7, s * .4, q + 1, 0, 7); x.fill(); }); }
    if (pat === 'scale') { x.strokeStyle = dk; x.fillStyle = lt; x.lineWidth = 3; for (let j = 0; j <= 8; j++) for (let i = 0; i <= 8; i++) { x.beginPath(); x.arc(i * 32 + j % 2 * 16, j * 32, 17, 0, Math.PI); x.stroke(); x.globalAlpha = .3; x.fill(); x.globalAlpha = 1; } }
    if (pat === 'star') { x.fillStyle = lt; for (let i = 0; i < 18; i++) { const X = r() * w, Y = r() * w, s = 7 + r() * 12; wrap(() => { x.beginPath(); for (let k = 0; k < 10; k++) { const a = k * .6283, q = k % 2 ? s * .45 : s; x.lineTo(X + Math.sin(a) * q, Y - Math.cos(a) * q); } x.fill(); }); } }
    if (pat === 'bolt') { x.strokeStyle = lt; x.lineWidth = 5; x.lineJoin = 'miter'; for (let i = 0; i < 7; i++) { const X = r() * w, Y = r() * w; wrap(() => { x.beginPath(); [[0, 0], [14, 26], [2, 30], [18, 64]].forEach(p => x.lineTo(X + p[0], Y + p[1])); x.stroke(); }); } }
    if (pat === 'fade') { const g = x.createLinearGradient(0, 0, 0, w); g.addColorStop(0, lt); g.addColorStop(.5, c); g.addColorStop(1, lt); x.fillStyle = g; x.fillRect(0, 0, w, w); }
    for (let i = 0; i < 700; i++) { x.globalAlpha = .05 + r() * .09; x.strokeStyle = i % 2 ? '#000' : '#fff'; x.lineWidth = .8; const X = r() * w, Y = r() * w, a = r() * 7; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + Math.cos(a) * 7, Y + Math.sin(a) * 7); x.stroke(); } x.globalAlpha = 1;
  }, true);
}
function pocketTex(c, ac, fl) { // 손바닥: 길든 자국과 각인
  return gT(['pk', c, ac, fl].join(), 256, 256, (x, w) => {
    const g = x.createRadialGradient(128, 128, 20, 128, 128, 135); g.addColorStop(0, gMix(c, '#000', .28)); g.addColorStop(.65, gMix(c, '#000', .1)); g.addColorStop(1, c); x.fillStyle = g; x.fillRect(0, 0, w, w); x.translate(w, w); x.rotate(Math.PI); if (fl) { x.translate(w, 0); x.scale(-1, 1); }
    x.strokeStyle = 'rgba(0,0,0,.22)'; x.lineWidth = 3; for (const [a, b, q, d, e, f] of [[60, 210, 120, 150, 190, 40], [84, 220, 150, 170, 214, 90], [40, 150, 90, 120, 130, 40]]) { x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo(q, d, e, f); x.stroke(); }
    x.globalAlpha = .9; x.fillStyle = x.strokeStyle = ac; x.textAlign = 'center'; x.font = '400 46px "Black Han Sans",sans-serif'; x.fillText('풀카운트', 128, 184); x.lineWidth = 4; x.beginPath(); x.arc(128, 112, 24, 0, 7); x.stroke(); for (const s of [-1, 1]) { x.beginPath(); x.arc(128 + s * 33, 112, 24, s > 0 ? 2.45 : -.7, s > 0 ? 3.84 : .7); x.stroke(); } x.font = '900 20px "Noto Sans KR",sans-serif'; x.fillText('PRO MODEL', 128, 208);
  });
}
const gName1 = (t, c, fl) => gT(['nm', t, c, fl].join(), 256, 64, (x, w, h) => { if (!fl) { x.translate(w, h); x.rotate(Math.PI); } else { x.translate(0, h); x.scale(1, -1); } x.fillStyle = c; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '400 48px "Black Han Sans","Noto Sans KR",sans-serif'; x.fillText(t, 128, 35, 236); });
function gloveCols(K, e, d) { // 색을 안 고른 부분은 몸통에 어울리게 정한다
  const p = (k, z) => GEARC[K[k]] && GEARC[K[k]][1] || z, m = gearCol(K, 'gl', e, d || '#9a5a2c'), l = gearAcc(K, 'g2', e, '#e6c894'); return { m, l, f: p('g3', m), p: p('g4', gMix(m, '#000', .12)), w: p('g6', m), b: p('gb', gMix(m, '#000', .45)), t: p('g7', ink(m) === '#fff' ? '#fff3d6' : '#23180f') };
}
function gloveMesh(o, K, e) {
  const g = new THREE.Group(), C = gloveCols(K, e, o.gloveC), ty = K.gt && K.gt !== 'std' ? K.gt : o.helmet && o.glove ? 'cat' : gPos(o.pos), G = gloveGeo(ty, K.gw || 'std'), F = { std: {}, mat: { roughness: .96, metalness: 0 }, gls: { roughness: .2, metalness: .05 }, met: { roughness: .32, metalness: .45 } }[K.gf] || {}, fin = { ...gearFin(e, .66), ...F }, pat = K.gp || 'std', lm = (c, x) => mat('#fff', { map: leather(c, pat), ...fin, ...x }), add = (q, m, sh) => { if (!q) return; const h = new THREE.Mesh(q, m); h.castShadow = !!sh; g.add(h); }, mm = lm(C.m), la = mat(C.l, { roughness: .6 });
  add(G.M, mm, 1); add(G.F, C.f === C.m ? mm : lm(C.f), 1); add(G.P, mat('#fff', { map: pocketTex(C.p, ink(C.p) === '#fff' ? '#f0dcb4' : '#3a2414', o.mirror), side: THREE.DoubleSide, ...fin })); add(G.W, lm(C.w, { side: THREE.DoubleSide }), 1); add(G.B, mat(C.b, { roughness: .6 })); add(G.L, la); add(G.Z, la); add(G.K, C.b && lm(C.f)); if (!o.me) return g;
  add(G.S, mat(gMix(C.l, '#fff', .2), { roughness: .7 })); const t = { std: o.name, no: String(o.no ?? ''), non: '' }[K.gn || 'std']; if (t) add(G.T, new THREE.MeshStandardMaterial({ map: gName1(t, C.t, o.mirror), transparent: true, roughness: .8 })); return g;
}
/* 외형 화면: 글러브만 크게 보기 */
let gSolo = true;
function gloveShow(p) { const o = p.o, h = new THREE.Group(), g = gloveMesh(o, o.lk || LK0, (o.eq || {}).mitt || (o.eq || {}).guard); if (o.mirror) h.scale.x = -1; g.rotation.z = Math.PI; g.position.set(.02, -.38, 0); h.add(g); h.scale.multiplyScalar(5); h.position.y = 1.12; p.body.visible = false; p.sh.scale.setScalar(1.6); p.root.add(h); let t = 0; Loop.fns.add(formPreview.f = (_, dt) => { if (Stage.people.me !== p) return Loop.fns.delete(formPreview.f); t += dt; h.rotation.y = Math.sin(t * .8) * .3; }); }
const gloveI = l => { const C = gloveCols({ ...LK0, ...l }, null); return `<svg viewBox="0 0 56 56" aria-hidden="true">${gloveSvg(C.m, C.f, C.p, C.l, C.b, C.w)}</svg>`; };
const gloveSvg = (m, f, p, l, b, w) => `<g stroke="${b}" stroke-width="1.500" stroke-linejoin="round"><path fill="${f}" d="M7 27C4 20 5 13 9 13c3 0 4 4 6 10L13 9c0-5 7-5 8 0l2 12V7c0-5 8-5 8 0v15z"/><path fill="${w}" d="M31 9l10 1c4 1 5 5 3 8l-6 11-7-4z"/><path fill="${f}" d="M37 32l7-14c2-4 9-2 8 3-1 9-5 17-12 23z"/><path fill="${m}" d="M7 26c7-7 21-7 30 1l3 14c-3 6-9 9-9 9H17C10 44 6 35 7 26z"/></g><ellipse cx="24" cy="35" rx="10" ry="9" fill="${p}"/><path stroke="${l}" stroke-width="2" fill="none" d="M33 13l9 8M42 13l-9 9M9 20l6-1M16 17l7-1M18 49h12"/>`;
const gsetH = l => `<h3>추천 조합</h3><div class="gst">${GLSET.map(([n, s], i) => `<button data-gs="${i}" class="${['gl', 'g3', 'g4', 'g6', 'g2', 'gp', 'gw'].every(k => (s[k] || 'std') === (l[k] || 'std')) ? 'on' : ''}">${gloveI(s)}<b>${n}</b></button>`).join('')}</div>`;
/* 호수비: 공이 꽂힌 글러브를 가까이서 */
function gloveCam(p) {
  HUD.mode('play', HUD.m); p.anim = p.bl = p.fq = null; if (p.idle !== POSE.dive) p.idle = () => sample(CATCHCLIP, 1); p.apply(typeof p.idle === 'function' ? p.idle(p.t) : p.idle); p.root.updateMatrixWorld(true); const f = p.arm.l[1], at = (x, y, z) => f.localToWorld(V3(x, y, z)), c = at(.01, -.37, .04), n = at(.01, -.37, 1.04).sub(c).normalize(); n.y = clamp(n.y, -.1, .45); if (Math.hypot(n.x, n.z) < .35) { n.x = Math.sin(p.root.rotation.y); n.z = Math.cos(p.root.rotation.y); } n.normalize();
  const e = c.clone().addScaledVector(n, 1.5); e.y = Math.max(.45, e.y); Stage.trailOn = false; Stage.setBall(at(.01, -.36, .055)); Stage.inset = 0; Stage.view([e.x + n.z * .35, e.y, e.z - n.x * .35], [c.x, c.y + .22, c.z], Stage.cam.aspect < .8 ? 46 : 34, true); Stage.camT.p.addScaledVector(n, -.35); Stage.k = 1.6; Snd.mitt(1);
}
