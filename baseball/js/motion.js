// 풀카운트 — 폼 조각을 관절 자세로 바꾼다 (좌표 약속은 stage.js의 POSE와 같다)
const mixP = (A, B, k) => { const o = {}; for (const n in { ...A, ...B }) { const x = A[n], y = B[n]; o[n] = Array.isArray(x) && Array.isArray(y) ? x.map((v, j) => v + (y[j] - v) * k) : typeof x === 'number' && typeof y === 'number' ? x + (y - x) * k : k < .5 ? x : y; } return o; };
const STANCE = {
  std: {}, open: { fl: [.36, .075, -.17], hr: [.06, .42, 0], t: [.15, -.3, 0], hd: [-.08, .95] }, close: { fl: [.34, .075, .2], hr: [.06, -.18, 0], hd: [-.08, 1.3] },
  low: { h: [-.05, .64, -.06], t: [.42, -.12, 0], fl: [.4, .075, .05], fr: [-.38, .075, 0], g: [-.26, 1.03, .2], d: [-.4, .8, -.2], hd: [-.3, 1.12] },
  tall: { h: [-.03, .875, 0], t: [.05, -.12, 0], fl: [.13, .075, .02], fr: [-.13, .075, -.02], g: [-.24, 1.33, .15], d: [-.12, .97, -.1] },
  wide: { h: [-.03, .7, 0], fl: [.5, .075, .03], fr: [-.46, .075, -.02], g: [-.26, 1.12, .16], d: [-.3, .85, -.2] },
  high: { h: [-.05, .85, 0], t: [.08, -.12, 0], g: [-.24, 1.56, .14], d: [-.22, .95, -.05] }, flat: { g: [-.28, 1.27, .08], d: [-.75, .25, -.6] }, drop: { g: [-.2, 1.02, .24], d: [-.12, .97, .12] },
};
const LOAD = {
  tap: { h: [-.09, 0, 0], fl: [.17, .13, .04] }, kick: { h: [-.13, .02, 0], fl: [.12, .5, .16] }, slide: { h: [-.08, -.02, 0], fl: [.44, .1, .03] }, none: { h: [-.03, -.015, 0] },
};
const WAG = { still: .12, std: 1, big: 3 };
function stancePose(f, t) { const s = Math.sin(t * 3.4) * WAG[f.wg], c = Math.sin(t * 3.4 + 1) * WAG[f.wg], p = { ...POSE.batter(0), h: [-.05, .82, 0], g: [-.24, 1.26, .16], d: [-.28, .85, -.18], ...STANCE[f.st] }; return { ...p, h: [p.h[0], p.h[1] + s * .006, p.h[2]], g: [p.g[0], p.g[1] + s * .012, p.g[2]], d: [p.d[0] + c * .09, p.d[1], p.d[2] + s * .08] }; }
function loadPose(f) { const p = stancePose({ ...f, wg: 'still' }, 0), L = LOAD[f.ld]; return { ...p, h: p.h.map((v, i) => v + L.h[i]), fl: L.fl || p.fl, hr: [p.hr[0], p.hr[1] - .16, 0], t: [p.t[0], p.t[1] - .1, 0], g: [p.g[0] - .05, p.g[1] + .02, p.g[2] - .04] }; }
// q.ld: 0(준비) → 1(앞발을 든 순간)
const batIdle = (f, q) => { const L = loadPose(f); return t => { const a = stancePose(f, t); return q.ld > 0 ? mixP(a, L, ease(q.ld)) : a; }; };
const strideAt = (t, T) => { const a = T - .62, b = T - .3, c = T - .06; return t < a || t > c + .25 ? 0 : t < b ? (t - a) / (b - a) : clamp(1 - (t - b) / (c - b) * .85, .15, 1); };
function finishSwing(clip, f) { // 팔로스루만 바꾼다
  if (f.fn === 'two') return clip; const grip = (p, k) => { const d = V3(...p.d).normalize(), g = V3(...p.g); return g.addScaledVector(d, k).toArray(); }, C = clip.map(([t, p]) => [t, { ...p }]), n = C.length;
  if (f.fn === 'high') { Object.assign(C[n - 2][1], { g: [.36, 1.62, .16], d: [.35, .85, -.4], t: [-.1, .6, 0] }); Object.assign(C[n - 1][1], { g: [.3, 1.72, .02], d: [-.3, .8, -.5], t: [-.16, .65, 0] }); return C; }
  Object.assign(C[n - 3][1], { free: true, hl: grip(C[n - 3][1], .03), hr2: grip(C[n - 3][1], .13) }); Object.assign(C[n - 2][1], { free: true, g: [.62, 1.42, -.05], d: [.55, .5, -.65], hr2: [.05, 1.12, .42] }); Object.assign(C[n - 1][1], { free: true, g: [.6, 1.38, -.22], d: [.1, .45, -.9], hr2: [-.12, .98, .34] }); for (const i of [n - 2, n - 1]) C[i][1].hl = grip(C[i][1], .03); return C;
}
/* 투구 */
const HANDS = { set: [1.16, 0], belt: [.96, .03], face: [1.44, .02] };
const setPose = (f, t) => { const s = Math.sin(t * 2) * .004; if (f.wu === 'wind') return base({ h: [0, .91 + s, 0], hr: [0, -.1, 0], fl: [.12, .075, .02], fr: [-.12, .075, 0], t: [.04, 0, 0], hd: [0, .1], hl: [.06, 1.16, .32], hr2: [-.02, 1.16, .27] }); const [y, z] = HANDS[f.wu], p = POSE.set(0); return { ...p, h: [0, .91 + s, 0], hl: [-.24 - z, y, .03], hr2: [-.22 - z, y, -.05] }; };
const pitIdle = f => t => setPose(f, t);
const PLEG = {
  std: [{ h: [0, .93, -.02], fl: [-.12, .5, .2] }, { h: [0, .94, -.03], fl: [-.3, .74, .12], t: [.02, -.15, 0] }, .36],
  high: [{ h: [0, .94, -.04], fl: [-.2, .72, .25] }, { h: [0, .95, -.08], fl: [-.46, 1.36, .3], t: [-.22, -.2, 0], hr: [-.12, -HP, 0] }, .36],
  quick: [{ h: [0, .88, .02], fl: [-.03, .12, .26] }, { h: [0, .86, .1], fl: [-.05, .2, .46], t: [.04, -.12, 0] }, .36],
  twist: [{ h: [0, .92, -.02], hr: [0, -2, 0], fl: [-.2, .5, .1], t: [.05, -.3, 0], hd: [0, 1.4] }, { h: [0, .92, -.06], hr: [.05, -2.45, 0], fl: [-.38, .82, -.12], t: [.1, -.5, 0], hd: [-.05, 1.45] }, .37],
  hold: [{ h: [0, .94, -.03], fl: [-.32, .84, .12], t: [.02, -.15, 0] }, { h: [0, .945, -.02], fl: [-.31, .86, .13], t: [.02, -.18, 0] }, .4],
};
const ARMS = { // [.6 젖히기, .7 놓기, .8 휘두르기]
  over: [{ hr2: [-.26, 1.62, .2], t: [-.12, -.25, -.12] }, { hr2: [-.14, 1.92, 1.28], t: [.26, .1, -.3] }, { hr2: [.16, .7, 1.7] }], tq: [{}, {}, {}],
  side: [{ hr2: [-.46, 1.2, .16], t: [.02, -.3, .1] }, { h: [.02, .72, .84], hr2: [-.86, 1.2, 1.22], t: [.34, .1, .3] }, { h: [.04, .72, .95], hr2: [.3, .95, 1.6], t: [.5, .5, .1] }],
  sub: [{ h: [0, .68, .6], hr2: [-.5, .72, .1], t: [.5, -.2, .2], hd: [-.4, .9] }, { h: [.02, .62, .84], hr2: [-.74, .6, 1.2], t: [.85, .1, .45], hd: [-.9, 0] }, { h: [.04, .64, .95], hr2: [.12, 1.2, 1.62], t: [.7, .4, .2], hd: [-.8, -.2] }],
};
const clipMemo = {};
function pitchClip(f = FP0) { // .7에서 공을 놓는다
  const key = f.sl + f.wu + f.lg; if (clipMemo[key]) return clipMemo[key]; const [l1, l2, at] = PLEG[f.lg], A = ARMS[f.sl], hy = HANDS[f.wu] ? HANDS[f.wu][0] : 1.2, up = f.wu === 'wind', side = POSE.set(0);
  const start = up ? [[0, setPose(f, 0)], [.1, { hl: [.05, 1.86, .1], hr2: [-.05, 1.86, .04], t: [-.12, 0, 0], h: [0, .91, -.04], fl: [.14, .075, -.12] }]] : [[0, setPose(f, 0)]];
  return clipMemo[key] = chain([...start, [.22, { ...side, hl: [-.24, (hy + 1.22) / 2, .03], hr2: [-.22, (hy + 1.22) / 2, -.05], ...l1 }], [at, { hl: [-.22, 1.2, .02], hr2: [-.2, 1.2, -.06], ...l2 }],
    [.5, { h: [0, .84, .3], hr: [0, -HP, 0], t: [.02, -.15, 0], fl: [-.12, .32, .85], hl: [-.02, 1.22, .92], hr2: [-.08, f.sl === 'sub' ? .72 : .92, -.42], hd: [0, 1.3] }],
    [.6, { h: [0, .75, .62], hr: [.05, -.85, 0], fl: [.05, .075, 1.3], fr: [0, .09, -.1], t: [-.08, -.25, 0], hd: [0, 1], hl: [.22, 1.2, 1.2], hr2: [-.34, 1.5, .22], ...A[0] }],
    [.7, { h: [.02, .74, .86], hr: [.3, -.05, 0], t: [.3, .2, .12], hd: [-.35, 0], hl: [.26, 1.05, 1.02], hr2: [-.38, 1.72, 1.35], fr: [-.08, .16, 0], ...A[1] }],
    [.8, { h: [.04, .74, .95], hr: [.55, .3, 0], t: [.5, .35, 0], hd: [-.6, -.2], hl: [.3, .95, .8], hr2: [.05, .75, 1.72], fr: [-.25, .4, .25], ...A[2] }],
    [1, { h: [0, .78, 1.12], hr: [.2, .1, 0], t: [.45, .1, 0], hd: [-.45, 0], hl: [.26, .8, 1.5], hr2: [-.2, .7, 1.55], fl: [.16, .075, 1.35], fr: [-.28, .075, 1.12] }]]);
}
/* 폼 화면의 3D 미리보기: 준비 → 동작을 되풀이한다 */
function formPreview(o, t, kind) {
  const L = kind === 'bat' ? o.bat === 'L' : o.thr === 'L', z = kind === 'bat' ? 0 : -17.6, p = Stage.put('me', Stage.kit(t, true, { name: o.name || '', no: o.num ?? 7, skin: o.skin || .1 }, { helmet: kind === 'bat', bat: kind === 'bat', glove: kind !== 'bat', mirror: L, numC: t.c1 }), 0, z, 0); p.root.position.y = kind === 'bat' ? 0 : .25; p.root.rotation.y = kind === 'bat' ? 0 : L ? -.75 : .75; p.prev = kind; const f = kind === 'bat' ? o.fb : o.fp; p.ld = 0; p.idle = kind === 'bat' ? batIdle(f, p) : pitIdle(f); let c = .9, hit = false; const D = kind === 'bat' ? 3.4 : 3.6;
  Loop.fns.delete(formPreview.f); Loop.fns.add(formPreview.f = (_, dt) => { if (Stage.people.me !== p) return Loop.fns.delete(formPreview.f); c += dt; if (kind === 'bat') { p.ld = hit ? 0 : strideAt(c, 1.9); if (!hit && c > 1.74) { hit = true; p.play(swingClip(.9, 1, f), .62, { blend: .09, back: .45 }); p.anim.t = .1; } } else if (!hit && c > 1.2) { hit = true; p.play(pitchClip(f), 1.4, { blend: .1, back: .5 }); } if (c > D) { c = 0; hit = false; } });
}
