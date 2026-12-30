// 매직넘버 — 빠던: 동작, 배트가 날아가는 방향과 회전, 시범
/* 좌표는 투수를 보고 선 타자 기준 [앞, 왼쪽, 위]. 왼손으로 배트를 쥔다. d 길이(초), r 배트를 놓는 때(0~1), v 던지는 속도, ax 회전축, w 회전 속도, b 튀는 횟수 */
const FYAW = 1.35, FQ = (f, l, y) => [f * Math.sin(FYAW) + l * Math.cos(FYAW), y, f * Math.cos(FYAW) - l * Math.sin(FYAW)];
const FK = (t, g, d, o = {}) => { // g 손잡이, d 배트 방향, o.r 오른손, o.h 골반 높이, o.t 숙이기, o.up 뜬 높이
  const n = Math.hypot(...d), u = d.map(v => v / n), y = o.h ?? .92, up = o.up || 0; return [t, base({ h: [0, y + up, 0], hr: [0, FYAW, 0], t: [o.t || 0, o.tw || 0, 0], hd: o.hd || [-.12, 0], fl: [.17, .075 + up, .03], fr: [-.17, .075 + up, -.03], g: FQ(...g), d: FQ(...u), hl: FQ(g[0] + u[0] * .05, g[1] + u[1] * .05, g[2] + u[2] * .05), hr2: FQ(...(o.r || [.06, -.33, .86])), free: true, lin: o.lin })];
};
const F0 = FK(0, [.3, .1, 1.15], [.35, .25, .9]), FE = (g, o) => FK(1, g, [0, 0, 1], o);
const FLIPS = {
  std: { d: .9, r: .52, v: [1.7, 0, 7.2], ax: [0, 1, 0], w: 11, c: [F0, FK(.3, [.28, .2, .98], [.7, 0, .5], { t: .12 }), FK(.52, [.34, .2, 1.76], [.15, 0, 1], { hd: [-.35, 0] }), FE([.24, .4, 1.72], { hd: [-.35, 0] })] },
  side: { d: 1, r: .5, v: [1, 3.4, 4], ax: [0, 0, 1], w: 13, c: [F0, FK(.28, [.4, -.02, 1.12], [.5, -.8, .3], { tw: -.25 }), FK(.5, [.2, .6, 1.4], [.3, 1, .35], { tw: .3, hd: [-.12, .5] }), FE([.05, .68, 1.35], { tw: .4, hd: [-.12, .6] })] },
  drop: { d: 1.2, r: .6, v: [0, .25, 0], ax: [0, 1, 0], w: .8, c: [F0, FK(.35, [.2, .56, 1.45], [.1, .15, -1]), FK(.6, [.2, .58, 1.46], [.05, .05, -1], { hd: [-.12, -.25] }), FE([.18, .6, 1.44], { hd: [-.15, -.45] })] },
  spin: { d: .9, r: .5, v: [1.5, 0, 6.4], ax: [0, 1, 0], w: 27, c: [F0, FK(.26, [.38, .12, 1.0], [1, 0, -.2]), FK(.5, [.42, .16, 1.5], [-.2, 0, 1], { hd: [-.3, 0] }), FE([.3, .3, 1.72], { hd: [-.4, 0] })] },
  back: { d: 1.1, r: .5, v: [-3.1, .5, 5.4], ax: [0, -1, 0], w: 10, c: [F0, FK(.28, [.42, .2, 1.08], [.9, 0, .4]), FK(.5, [.04, .28, 1.88], [-.6, 0, .8], { t: -.12 }), FE([-.1, .4, 1.78], { t: -.08, hd: [-.1, .2] })] },
  sky: { d: 1.8, r: .8, v: [.2, .7, .6], ax: [1, 0, 0], w: 3, c: [F0, FK(.25, [.12, .24, 1.9], [0, .05, 1], { hd: [-.5, 0] }), FK(.68, [.12, .24, 1.93], [0, 0, 1], { hd: [-.5, 0], r: [.05, -.3, 1.02] }), FK(.8, [.14, .55, 1.6], [.1, .4, .9]), FE([.12, .62, 1.3])] },
  slam: { d: 1.1, r: .58, v: [1.7, .2, -5.5], ax: [0, 1, 0], w: 9, b: 2, c: [F0, FK(.34, [-.02, .3, 1.88], [-.7, 0, .7], { t: -.15, r: [.1, -.35, 1.2] }), FK(.58, [.5, .16, 1.02], [.7, 0, -.7], { t: .5, h: .84, r: [-.2, -.4, .8] }), FE([.3, .3, .72], { t: .3, h: .88 })] },
  point: { d: 1.9, r: .84, v: [.7, .5, 5.2], ax: [0, 1, 0], w: 12, c: [F0, FK(.24, [.5, .2, 1.45], [1, 0, .32]), FK(.62, [.5, .2, 1.47], [1, .06, .38]), FK(.74, [.36, .2, 1.0], [.8, 0, .4]), FK(.84, [.36, .22, 1.6], [.1, 0, 1], { hd: [-.3, 0] }), FE([.22, .42, 1.6])] },
  twirl: { d: 1.7, r: .84, v: [1.1, .2, 6], ax: [0, 1, 0], w: 14, c: [F0, ...Array.from({ length: 17 }, (_, i) => { const a = .4 + i / 16 * 12.566; return FK(.1 + i * .038, [.4 + Math.sin(a) * .04, .2, 1.24 + Math.cos(a) * .04], [Math.sin(a), .12, Math.cos(a)], { lin: true }); }), FK(.84, [.36, .2, 1.66], [.3, 0, 1], { hd: [-.3, 0] }), FE([.24, .42, 1.66])] },
  jump: { d: 1.2, r: .52, v: [1.1, 0, 7.6], ax: [0, 1, 0], w: 12, c: [F0, FK(.26, [.36, .12, .84], [.8, 0, .4], { h: .68, t: .35, r: [.3, -.2, .8] }), FK(.52, [.2, .22, 2.12], [.1, 0, 1], { up: .34, hd: [-.4, 0], r: [.15, -.3, 2.12] }), FK(.8, [.15, .35, 1.7], [0, 0, 1], { h: .8, r: [.1, -.4, 1.7] }), FE([.12, .42, 1.84], { r: [.1, -.42, 1.84], hd: [-.3, 0] })] },
  kiss: { d: 2, r: .84, v: [1.5, 0, 4.6], ax: [0, 1, 0], w: 8, c: [F0, FK(.28, [.24, .01, 1.0], [-.06, -.08, 1], { hd: [.08, 0], r: [.27, -.02, 1.14] }), FK(.6, [.21, .01, 1.02], [-.07, -.08, 1], { hd: [.14, 0], r: [.25, -.02, 1.16] }), FK(.73, [.34, .14, .98], [.7, 0, .7]), FK(.84, [.42, .18, 1.5], [.4, 0, 1]), FE([.4, .28, 1.62])] },
  mill: { d: 1.6, r: .8, v: [1.9, 0, 7.4], ax: [0, 1, 0], w: 13, c: [F0, ...Array.from({ length: 11 }, (_, i) => { const a = i / 10 * 8.35; return FK(.14 + i * .066, [Math.sin(a) * .46, .32, 1.39 - Math.cos(a) * .46], [Math.sin(a), .1, -Math.cos(a)], { lin: true }); }), FE([.2, .4, 1.8], { hd: [-.35, 0] })] },
  bow: { d: 2, r: .5, v: [0, .1, 0], ax: [0, 0, 1], w: .5, c: [F0, FK(.2, [.14, .5, 1.25], [.1, .1, -1]), FK(.5, [.42, .5, .82], [.1, .1, -1], { t: .85, hd: [.25, 0], r: [.34, -.02, .98] }), FK(.72, [.42, .56, .84], [0, 0, -1], { t: .9, hd: [.3, 0], r: [.34, -.02, .98] }), FE([.05, .34, .84])] },
  lay: { d: 2, r: .52, v: [0, 0, 0], ax: [0, 0, 1], w: 0, c: [F0, FK(.24, [.42, .16, .95], [.2, 1, .1], { t: .25, h: .84 }), FK(.52, [.52, .02, .1], [.05, 1, 0], { t: 1.05, h: .5, hd: [-.25, 0], r: [.3, -.3, .5] }), FK(.62, [.52, .04, .13], [.05, 1, 0], { t: 1.05, h: .5, hd: [-.3, 0], r: [.3, -.3, .5] }), FE([.05, .34, .84])] },
};
const flipOf = k => FLIPS[k] || FLIPS.std, flipEnd = F => () => sample(F.c, 1);
function dropBat() { if (Stage.batFly) { Stage.scene.remove(Stage.batFly.m); Stage.batFly = null; } }
function tossBat(p, F) { // 손을 떠난 배트는 따로 날아간다
  if (!p.bat) return; dropBat(); const s = p.mirror ? -1 : 1, W = (v, axis) => { const q = V3(...FQ(...v)); if (s < 0) axis ? q.set(q.x, -q.y, -q.z) : q.x *= -1; return q.applyAxisAngle(UP, p.root.rotation.y); }, g = new THREE.Group(), m = new THREE.Mesh(G0.bat, p.bat.material); m.position.y = -.45; m.castShadow = true; g.add(m);
  p.bat.getWorldPosition(g.position); g.quaternion.setFromUnitVectors(UP, V3(0, 1, 0).transformDirection(p.bat.matrixWorld));
  g.position.add(V3(0, .45, 0).applyQuaternion(g.quaternion)); Stage.scene.add(g); Stage.batFly = { m: g, v: W(F.v), ax: W(F.ax, 1).normalize(), t: 0, w: F.w, b: F.b || 0 }; p.bat.visible = false; p.bat = null;
}
function flyBat(dt) {
  const f = Stage.batFly; f.t += dt; if (!f.on) { f.v.y -= 9.8 * dt; f.m.position.addScaledVector(f.v, dt); f.m.rotateOnWorldAxis(f.ax, f.w * dt); const d = tmp.a.set(0, 1, 0).applyQuaternion(f.m.quaternion), low = f.m.position.y - Math.abs(d.y) * .42;
    if (low < .04 && f.v.y <= 0) { if (f.b > 0) { f.b--; f.v.y = Math.min(3.4, -f.v.y * .5); f.v.x *= .7; f.v.z *= .7; f.w *= -.8; Snd.hit(500, .07, .3, 'lowpass'); } else { f.on = 1; d.y = 0; if (d.lengthSq() < .02) d.set(1, 0, 0); f.q = new THREE.Quaternion().setFromUnitVectors(UP, d.normalize()); Snd.hit(420, .08, .25, 'lowpass'); } } }
  else { const e = 1 - Math.exp(-dt * 14); f.m.quaternion.slerp(f.q, e); f.m.position.y += (.045 - f.m.position.y) * e; } if (f.t > 6) dropBat();
}
function playFlip(p, k, fn) { const F = flipOf(k); p.play(F.c, F.d, { blend: .14, next: flipEnd(F) }); p.fz = F.d + .2; p.fq = { t: 0, at: F.d * F.r, fn: () => { tossBat(p, F); if (F.w > 4) Snd.whiff(); fn && fn(); } }; return F; }
/* 외형 화면의 시범: 스윙 → 빠던을 되풀이한다 */
function flipShow(p, f, k) {
  const F = flipOf(k); let c = 0, st = 0; p.vf = 0; p.flp = 1; p.root.rotation.y = (FYAW - .4) * (p.mirror ? 1 : -1); p.idle = batIdle(f, p); p.ld = 0;
  Loop.fns.add(formPreview.f = (_, dt) => { if (Stage.people.me !== p) { dropBat(); return Loop.fns.delete(formPreview.f); } c += dt; if (!st && c > .35) { st = 1; p.play(swingClip(.9, 1, FB0), .5, { blend: .08, next: () => sample(swingClip(.9, 1, FB0), 1) }); } if (st === 1 && c > .95) { st = 2; playFlip(p, k); } if (c > .95 + Math.max(F.d + .9, F.d * F.r + 1.9)) { dropBat(); p.dress(p.o); p.idle = batIdle(f, p); p.anim = p.bl = p.fq = null; c = st = 0; } });
}
