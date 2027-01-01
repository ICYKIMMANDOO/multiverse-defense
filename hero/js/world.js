// 도시 한 구역: 건물, 길, 간판, 차, 하늘
const V3 = THREE.Vector3, PITCH = 70, HALF = 245;
const W = { solids: [], t: 0 };
const rnd = (s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; })(77);
const col = c => new THREE.Color(c);
class Geo {
  constructor() { this.p = []; this.n = []; this.u = []; this.c = []; this.i = []; }
  quad(a, b, c, d, n, uv, k) {
    const o = this.p.length / 3; this.p.push(...a, ...b, ...c, ...d); for (let j = 0; j < 4; j++) { this.n.push(...n); this.c.push(k.r, k.g, k.b); }
    this.u.push(uv[0], uv[1], uv[2], uv[1], uv[2], uv[3], uv[0], uv[3]); this.i.push(o, o + 1, o + 2, o, o + 2, o + 3);
  }
  box(x, y, z, w, h, d, k, us = 0, top = true) {
    k = k.isColor ? k : col(k); const a = x - w / 2, b = x + w / 2, c = z - d / 2, e = z + d / 2, t = y + h;
    const U = l => us ? [0, 0, Math.max(1, Math.round(l / us * 4)) / 4, Math.max(1, Math.round(h / us * 4)) / 4] : [0, 0, 1, 1];
    this.quad([a, y, e], [b, y, e], [b, t, e], [a, t, e], [0, 0, 1], U(w), k); this.quad([b, y, c], [a, y, c], [a, t, c], [b, t, c], [0, 0, -1], U(w), k);
    this.quad([b, y, e], [b, y, c], [b, t, c], [b, t, e], [1, 0, 0], U(d), k); this.quad([a, y, c], [a, y, e], [a, t, e], [a, t, c], [-1, 0, 0], U(d), k);
    if (top) this.quad([a, t, e], [b, t, e], [b, t, c], [a, t, c], [0, 1, 0], [0, 0, 1, 1], k);
  }
  flat(x, z, w, d, y, k) { k = col(k); this.quad([x - w / 2, y, z + d / 2], [x + w / 2, y, z + d / 2], [x + w / 2, y, z - d / 2], [x - w / 2, y, z - d / 2], [0, 1, 0], [0, 0, 1, 1], k); }
  geo() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.setIndex(this.i); return g; }
}
function cvs(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; }
function tex(c, rep) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t; }

W.init = function (canvas) {
  const R = W.r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  W.dpr = Math.min(devicePixelRatio || 1, matchMedia('(pointer:coarse)').matches ? 1.5 : 1.75);
  const sc = W.s = new THREE.Scene(); W.cam = new THREE.PerspectiveCamera(62, 1, 0.15, 1400);
  W.hemi = new THREE.HemisphereLight(0xffffff, 0x445566, 1); sc.add(W.hemi);
  W.sun = new THREE.DirectionalLight(0xffffff, 1); W.sun.position.set(60, 90, 40); sc.add(W.sun);
  sc.fog = new THREE.Fog(0x123, 90, 620);
  W.city = new THREE.Group(); sc.add(W.city);
  // 하늘
  W.skyM = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { a: { value: col('#0a2a3c') }, b: { value: col('#e0597a') }, c: { value: col('#123') }, st: { value: 1 } },
    vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 p;uniform vec3 a,b,c;uniform float st;float h(vec2 q){return fract(sin(dot(q,vec2(12.9,78.2)))*43758.5);}
    void main(){vec3 d=normalize(p);float y=max(d.y,0.);vec3 k=mix(b,c,smoothstep(0.,.2,y));k=mix(k,a,smoothstep(.12,.6,y));
    vec2 g=d.xz/(d.y+.3)*60.;vec2 f=fract(g)-.5;float s=step(.985,h(floor(g)))*smoothstep(.16,.0,length(f));k+=s*st*smoothstep(.1,.4,y);
    vec3 m=normalize(vec3(.35,.34,-1.));float q=dot(d,m);float md=smoothstep(.9952,.9956,q);k=mix(k,vec3(1.,.95,.82),md*.96);k+=vec3(.9,.5,.4)*pow(max(q,0.),60.)*.25;
    gl_FragColor=vec4(k,1.);\n#include <colorspace_fragment>\n}` });
  W.sky = new THREE.Mesh(new THREE.SphereGeometry(1100, 32, 20), W.skyM); sc.add(W.sky);
  build(); traffic(); sets();
  W.mode('night');
  W.size();
};
W.size = function () { const c = W.r.domElement, w = innerWidth, h = innerHeight; W.r.setPixelRatio(W.dpr); W.r.setSize(w, h, false); W.cam.aspect = w / h; W.cam.updateProjectionMatrix(); c.style.width = '100%'; c.style.height = '100%'; };
W.mode = function (m) {
  W.now = m; const M = {
    night: ['#071f30', '#d9506f', '#1b4257', 0.62, 1.15, '#a9d4ff', '#27465a', 1, '#234a5d'], day: ['#2f8fd0', '#f6efdc', '#8fd0ee', 1.5, 2.1, '#fff3da', '#8e9a92', 0, '#b5dcea'],
    dusk: ['#2b3f74', '#ff9a5a', '#d8617a', 1.1, 1.5, '#ffdcc4', '#5b4a66', 0.15, '#c9707c'] }[m];
  W.skyM.uniforms.a.value.set(M[0]); W.skyM.uniforms.b.value.set(M[1]); W.skyM.uniforms.c.value.set(M[2]); W.skyM.uniforms.st.value = M[7];
  W.hemi.intensity = M[3] * 1.7; W.hemi.color.set(M[5]); W.hemi.groundColor.set(M[6]); W.sun.intensity = M[4]; W.sun.color.set(M[5]); W.s.fog.color.set(M[8]);
  const e = m === 'night' ? 1.25 : m === 'dusk' ? 0.7 : 0; W.bm.forEach(x => x.emissiveIntensity = e); W.glow.visible = e > 0;
};
const GROUND = [];
function solid(x, z, w, d, h, o) { const s = { x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2, h, ...o }; W.solids.push(s); return s; }
W.ground = (x, z, y) => { let g = 0; for (const s of W.solids) if (x > s.x0 - .25 && x < s.x1 + .25 && z > s.z0 - .25 && z < s.z1 + .25 && s.h <= y + .9 && s.h > g) g = s.h; return g; };
// 벽에서 밀어내기: 부딪힌 벽의 방향을 돌려줘요.
W.push = (p, r) => {
  let n = null; for (const s of W.solids) if (p.y < s.h - .7 && p.x > s.x0 - r && p.x < s.x1 + r && p.z > s.z0 - r && p.z < s.z1 + r) {
    const a = p.x - s.x0 + r, b = s.x1 + r - p.x, c = p.z - s.z0 + r, d = s.z1 + r - p.z, m = Math.min(a, b, c, d);
    if (m === a) { p.x = s.x0 - r; n = [-1, 0, s]; } else if (m === b) { p.x = s.x1 + r; n = [1, 0, s]; } else if (m === c) { p.z = s.z0 - r; n = [0, -1, s]; } else { p.z = s.z1 + r; n = [0, 1, s]; }
  }
  p.x = Math.max(-HALF, Math.min(HALF, p.x)); p.z = Math.max(-HALF, Math.min(HALF, p.z)); return n;
};
W.ray = (a, b) => { // a에서 b로 가다 막히는 비율
  let best = 1; const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z;
  for (const s of W.solids) { let t0 = 0, t1 = 1; const ax = [[a.x, dx, s.x0 - .3, s.x1 + .3], [a.y, dy, -1, s.h + .3], [a.z, dz, s.z0 - .3, s.z1 + .3]]; let ok = true;
    for (const [o, d, lo, hi] of ax) { if (Math.abs(d) < 1e-6) { if (o < lo || o > hi) { ok = false; break; } } else { let p = (lo - o) / d, q = (hi - o) / d; if (p > q) [p, q] = [q, p]; t0 = Math.max(t0, p); t1 = Math.min(t1, q); if (t0 > t1) { ok = false; break; } } }
    if (ok && t0 < best && t0 > 0) best = t0; }
  return best;
};
function facade(i) {
  const B = [['#6f8790', '#24424f', 4, 4], ['#a4574a', '#37222a', 3, 3], ['#c9bda6', '#4a5560', 4, 4], ['#2c5a68', '#0f3040', 6, 5]][i], lit = ['#ffe2a8', '#ffcf86', '#bdeaf2', '#ffb59c'];
  const spots = []; const a = cvs(256, 256, (g, w, h) => {
    g.fillStyle = B[0]; g.fillRect(0, 0, w, h); const nx = B[2], ny = B[3], cw = w / nx, ch = h / ny;
    for (let y = 0; y < ny; y++) { g.fillStyle = 'rgba(0,0,0,.16)'; g.fillRect(0, y * ch, w, 4); g.fillStyle = 'rgba(255,255,255,.14)'; g.fillRect(0, y * ch + 4, w, 2);
      for (let x = 0; x < nx; x++) { const X = x * cw + cw * (i === 3 ? .06 : .2), Y = y * ch + ch * .2, ww = cw * (i === 3 ? .88 : .6), hh = ch * (i === 3 ? .72 : .58); g.fillStyle = B[1]; g.fillRect(X, Y, ww, hh); g.fillStyle = 'rgba(190,230,240,.2)'; g.beginPath(); g.moveTo(X, Y + hh); g.lineTo(X + ww * .6, Y); g.lineTo(X + ww, Y); g.lineTo(X + ww * .3, Y + hh); g.fill(); g.fillStyle = 'rgba(255,255,255,.2)'; g.fillRect(X - 2, Y + hh, ww + 4, 3); spots.push([X, Y, ww, hh]); } }
  });
  const e = cvs(256, 256, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); for (const s of spots) if (rnd() < (i === 3 ? .42 : .4)) { g.fillStyle = lit[rnd() * 4 | 0]; g.globalAlpha = .45 + rnd() * .55; g.fillRect(...s); g.globalAlpha = .5; g.fillStyle = '#2b1a10'; if (rnd() < .5) g.fillRect(s[0], s[1], s[2] * .3, s[3]); } });
  return new THREE.MeshLambertMaterial({ map: tex(a, 1), emissiveMap: tex(e, 1), emissive: 0xffffff, vertexColors: true });
}
const SIGNS = ['하나분식', '노래연습장', '새벽약국', '24시 국밥', '별빛서점', '중앙치과', '달빛피시방', '온누리마트', '태권도', '골목치킨', '은하사진관', '우리세탁소', '푸른안과', '수학교습소', '옛날만두', '커피 한 모금'];
function build() {
  const ms = W.bm = [0, 1, 2, 3].map(facade), gs = ms.map(() => new Geo()), mi = new Geo(), sg = new Geo(), gl = new Geo();
  const tint = ['#ffffff', '#e3edf0', '#ffe9d8', '#d6e6e6', '#f3dcd8'];
  const bl = (x, z, w, d, h, st, tn) => { solid(x, z, w, d, h); gs[st].box(x, 0, z, w, h, d, tn || tint[rnd() * 5 | 0], 14, false); mi.box(x, h, z, w, .02, d, st === 1 ? '#4c3336' : '#3c5560'); // 옥상 난간
    for (const [a, b, c, e] of [[x, z - d / 2 + .2, w, .4], [x, z + d / 2 - .2, w, .4], [x - w / 2 + .2, z, .4, d], [x + w / 2 - .2, z, .4, d]]) mi.box(a, h, b, c, .55, e, '#8fa3a8'); };
  const sign = (x, y, z, nx, nz, k, tall) => { const u = (k % 4) / 4, v = (k >> 2) / 4, w = tall ? 6.5 : 7.5, h = 2, c = col('#fff'), o = .25; x += nx * o; z += nz * o; const tx = nz, tz = -nx;
    sg.quad([x - tx * w / 2, y, z - tz * w / 2], [x + tx * w / 2, y, z + tz * w / 2], [x + tx * w / 2, y + h, z + tz * w / 2], [x - tx * w / 2, y + h, z - tz * w / 2], [nx, 0, nz], [u, 1 - v - .25, u + .25, 1 - v], c); };
  for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) {
    const X = i * PITCH, Z = j * PITCH, id = i + ',' + j; mi.box(X, 0, Z, 54, .18, 54, '#7f9094');
    if (id === '0,0') { bl(X, Z, 20, 20, 120, 3); bl(X, Z, 13, 13, 150, 3); mi.box(X, 150, Z, 1.2, 26, 1.2, '#c94b4b'); mi.box(X, 0, Z + 19, 12, .9, 5, '#a9bcbf'); gl.box(X, 176, Z, 1.6, 1.6, 1.6, '#ff4d4d'); gl.box(X, 117.5, Z, 20.3, .35, 20.3, '#63e0e6'); continue; }
    if (id === '-2,1') { bl(X, Z - 15, 46, 14, 16, 2, '#fff3dd'); bl(X - 19, Z + 6, 9, 26, 12, 2, '#fff3dd'); mi.flat(X + 7, Z + 10, 34, 28, .2, '#c98b5e'); mi.flat(X + 7, Z + 10, 30, 24, .22, '#d79a6b'); mi.box(X + 20, 0, Z + 24, .2, 9, .2, '#eee'); mi.box(X + 21.2, 7.2, Z + 24, 2.4, 1.5, .08, '#d8322f'); continue; }
    if (id === '1,1') { mi.flat(X, Z, 52, 52, .2, '#3f7a52'); mi.flat(X, Z, 52, 5, .22, '#c9b48a'); mi.flat(X, Z, 5, 52, .22, '#c9b48a'); mi.box(X, 0, Z, 8, .7, 8, '#b9c7c8'); gl.box(X, .7, Z, 6.600, .1, 6.6, '#63c6e0');
      for (let t = 0; t < 26; t++) { const a = rnd() * 50 - 25, b = rnd() * 50 - 25; if (Math.abs(a) < 5 || Math.abs(b) < 5) continue; mi.box(X + a, 0, Z + b, .5, 3, .5, '#5b3d2c'); mi.box(X + a, 2.600, Z + b, 4, 2.600, 4, '#2f6e4c'); mi.box(X + a, 5, Z + b, 2.600, 1.800, 2.6, '#3f8a5a'); } continue; }
    if (id === '2,-2') { bl(X, Z, 42, 36, 22, 3, '#eafcff'); bl(X + 10, Z - 6, 18, 18, 34, 3, '#eafcff'); mi.box(X - 10, 22, Z + 6, 9, 4, 9, '#dfe9ea'); gl.box(X, 18.500, Z + 18.1, 24, .5, .2, '#63e0e6'); continue; }
    if (id === '0,-1') { bl(X, Z, 48, 48, 34, 0, '#d9e6ea'); mi.box(X - 20, 34, Z - 20, 2, 34, 2, '#c94b4b'); for (let k = 0; k < 5; k++) mi.box(X - 20, 40 + k * 6, Z - 20, 7 - k, .4, 7 - k, '#f0ece0'); gl.box(X - 20, 68, Z - 20, 1.5, 1.5, 1.5, '#ff4d4d'); gl.box(X, 30, Z + 24.1, 30, .6, .2, '#ff6b7f'); continue; }
    if (id === '-1,-2') { for (const [a, b, w, d, h] of [[0, 8, 40, 26, 14], [-4, -2, 30, 24, 28], [-8, -10, 18, 18, 42]]) { solid(X + a, Z + b, w, d, h); for (let y = 0; y < h; y += 3.500) { mi.box(X + a, y + 3.2, Z + b, w, .3, d, '#d98a3c'); } mi.box(X + a, 0, Z + b, w - 1.2, h - .2, d - 1.2, '#35525c'); for (let q = 0; q <= 4; q++) { const t = -w / 2 + q * w / 4; mi.box(X + a + t, 0, Z + b + d / 2, .4, h, .4, '#e0a45a'); mi.box(X + a + t, 0, Z + b - d / 2, .4, h, .4, '#e0a45a'); } }
      mi.box(X + 20, 0, Z - 20, 1.800, 62, 1.8, '#e8b53a'); mi.box(X + 6, 60, Z - 20, 48, 1.4, 1.4, '#e8b53a'); mi.box(X - 10, 46, Z - 20, .1, 14, .1, '#222'); continue; }
    const c = Math.hypot(i, j), hh = () => 16 + rnd() * 22 + Math.max(0, 3.2 - c) * (8 + rnd() * 14);
    const lay = rnd(); const lots = lay < .2 ? [[0, 0, 44, 44]] : lay < .5 ? [[-13, 0, 22, 46], [13, 0, 22, 46]] : [[-13, -13, 22, 22], [13, -13, 22, 22], [-13, 13, 22, 22], [13, 13, 22, 22]];
    for (const [a, b, w, d] of lots) {
      const h = Math.round(hh() / 3.5) * 3.5, st = h > 50 ? (rnd() < .6 ? 3 : 0) : rnd() * 4 | 0, x = X + a, z = Z + b; bl(x, z, w, d, h, st);
      if (h > 46 && rnd() < .7) { bl(x, z, w * .6, d * .6, h + 10.5, st); }
      else { mi.box(x + w * .2, h, z - d * .2, 4, 2.600, 4, '#93a5a8'); if (rnd() < .6) { mi.box(x - w * .22, h + 1.500, z + d * .2, 3, 3, 3, rnd() < .5 ? '#2f8f9f' : '#c8b45a'); for (const q of [-1, 1]) mi.box(x - w * .22 + q, h, z + d * .2, .3, 1.5, .3, '#444'); } }
      const k = rnd() * 16 | 0, ox = Math.sign(a), oz = Math.sign(b);
      if (ox) { sign(x + ox * w / 2, 4.2, z, ox, 0, k); if (h > 20) sign(x + ox * w / 2, 8, z + 3, ox, 0, (k + 5) % 16); } if (oz) sign(x, 4.2, z + oz * d / 2, 0, oz, (k + 9) % 16); if (!oz && rnd() < .8) sign(x, 4.2, z + d / 2, 0, 1, (k + 3) % 16);
    }
  }
  // 길
  for (let i = -4; i <= 3; i++) { const q = (i + .5) * PITCH; for (let t = -240; t < 240; t += 7) { if (Math.abs(((t + 3 + 245) % PITCH) - 0) < 9 || ((t + 3 + 245) % PITCH) > 61) continue; mi.flat(q, t + 2, .25, 3, .03, '#e9d9a0'); mi.flat(t + 2, q, 3, .25, .03, '#e9d9a0'); }
    for (let j = -4; j <= 3; j++) { const z = (j + .5) * PITCH; for (let s = -3; s <= 3; s++) for (const e of [-1, 1]) { mi.flat(q + s * 1.9, z + e * 10, 1, 3, .04, '#dfe6e4'); mi.flat(q + e * 10, z + s * 1.9, 3, 1, .04, '#dfe6e4'); } } }
  for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) for (const [a, b] of [[-26, -10], [26, 10], [-10, 26], [10, -26]]) { const x = i * PITCH + a, z = j * PITCH + b; mi.box(x, 0, z, .22, 6, .22, '#33474f'); mi.box(x + Math.sign(a) * (Math.abs(a) > 20 ? .9 : 0), 6, z + Math.sign(b) * (Math.abs(b) > 20 ? .9 : 0), Math.abs(a) > 20 ? 2 : .4, .2, Math.abs(b) > 20 ? 2 : .4, '#33474f'); gl.box(x + (Math.abs(a) > 20 ? Math.sign(a) * 1.5 : 0), 5.800, z + (Math.abs(b) > 20 ? Math.sign(b) * 1.5 : 0), .7, .2, .7, '#ffe0a0'); gl.flat(x + (Math.abs(a) > 20 ? Math.sign(a) * 1.5 : 0), z + (Math.abs(b) > 20 ? Math.sign(b) * 1.5 : 0), .01, .01, .2, '#000'); }
  // 강 건너 스카이라인
  for (let a = 0; a < 90; a++) { const t = a / 90 * 6.283, r = 430 + rnd() * 130, h = 25 + rnd() * 110; gs[rnd() < .5 ? 0 : 3].box(Math.cos(t) * r, -2, Math.sin(t) * r, 24 + rnd() * 26, h, 24 + rnd() * 20, '#9fb6c0', 14); }
  gs.forEach((g, i) => W.city.add(new THREE.Mesh(g.geo(), ms[i])));
  W.city.add(new THREE.Mesh(mi.geo(), W.mi = new THREE.MeshLambertMaterial({ vertexColors: true })));
  const road = new THREE.Mesh(new THREE.PlaneGeometry(HALF * 2 + 20, HALF * 2 + 20), new THREE.MeshLambertMaterial({ color: '#33454d' })); road.rotation.x = -Math.PI / 2; W.city.add(road);
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(2400, 2400), new THREE.MeshLambertMaterial({ color: '#1c5468' })); sea.rotation.x = -Math.PI / 2; sea.position.y = -2; W.city.add(sea);
  W.glow = new THREE.Mesh(gl.geo(), new THREE.MeshBasicMaterial({ vertexColors: true })); W.city.add(W.glow);
  const pal = [['#d8322f', '#fff'], ['#f4efe0', '#16303c'], ['#1597a5', '#fff'], ['#f2c230', '#201a10'], ['#20394a', '#ff9db0'], ['#fff', '#c5283a']];
  const st = tex(cvs(1024, 512, (g, w, h) => { SIGNS.forEach((t, i) => { const x = (i % 4) * 256, y = (i >> 2) * 128, p = pal[i * 5 % 6]; g.fillStyle = p[0]; g.fillRect(x, y, 256, 128); g.strokeStyle = p[1]; g.lineWidth = 6; g.strokeRect(x + 9, y + 9, 238, 110); g.fillStyle = p[1]; g.font = '54px "Black Han Sans",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, x + 128, y + 68, 216); }); }));
  W.city.add(new THREE.Mesh(sg.geo(), new THREE.MeshBasicMaterial({ map: st })));
}
function traffic() {
  const g = new Geo(); g.box(0, .45, 0, 1.9, .75, 4.4, '#fff'); g.box(0, 1.2, -.2, 1.6, .65, 2.2, '#35505c'); for (const x of [-.85, .85]) for (const z of [-1.4, 1.4]) g.box(x, .1, z, .3, .7, .7, '#14181c'); for (const x of [-.6, .6]) { g.box(x, .75, 2.2, .4, .2, .05, '#fff6c8'); g.box(x, .75, -2.2, .4, .2, .05, '#ff3b30'); }
  W.carG = g.geo(); const N = 44; W.cars = new THREE.InstancedMesh(W.carG, new THREE.MeshLambertMaterial({ vertexColors: true, emissive: '#111' }), N); W.cars.frustumCulled = false; const C = ['#d8322f', '#f4efe0', '#2c7f8e', '#e6b93a', '#6b7c84', '#1f2d36'];
  W.cd = []; for (let i = 0; i < N; i++) { const v = rnd() < .5, s = rnd() < .5 ? 1 : -1, r = ((rnd() * 8 | 0) - 3.5) * PITCH; W.cd.push({ v, s, r, t: rnd() * 490 - 245, sp: 8 + rnd() * 6 }); W.cars.setColorAt(i, col(C[i % 6])); } W.city.add(W.cars);
  const P = 90; W.pb = new THREE.InstancedMesh(new THREE.CapsuleGeometry(.26, .9, 3, 8), new THREE.MeshLambertMaterial(), P); W.ph = new THREE.InstancedMesh(new THREE.SphereGeometry(.19, 10, 8), new THREE.MeshLambertMaterial({ color: '#e8b48e' }), P); W.pb.frustumCulled = W.ph.frustumCulled = false;
  W.pd = []; const Q = ['#d8322f', '#e9dfc8', '#2f9aa8', '#3b4b66', '#e6b93a', '#8a4b5c']; for (let i = 0; i < P; i++) { W.pd.push({ i: (rnd() * 7 | 0) - 3, j: (rnd() * 7 | 0) - 3, t: rnd() * 200, s: (rnd() < .5 ? 1 : -1) * (1 + rnd() * .7) }); W.pb.setColorAt(i, col(Q[i % 6])); } W.city.add(W.pb, W.ph);
}
const M4 = new THREE.Matrix4(), QT = new THREE.Quaternion(), UP = new V3(0, 1, 0), ONE = new V3(1, 1, 1), TV = new V3();
W.tick = function (dt) {
  W.t += dt; W.cd.forEach((c, i) => { c.t += c.sp * dt; if (c.t > 245) c.t = -245; const a = c.t * c.s, o = 3.6 * c.s; if (c.v) { TV.set(c.r - o, .02, a); QT.setFromAxisAngle(UP, c.s > 0 ? 0 : Math.PI); } else { TV.set(a, .02, c.r + o); QT.setFromAxisAngle(UP, c.s * Math.PI / 2); } M4.compose(TV, QT, ONE); W.cars.setMatrixAt(i, M4); }); W.cars.instanceMatrix.needsUpdate = true;
  QT.identity(); W.pd.forEach((p, i) => { p.t += p.s * dt; const t = ((p.t % 200) + 200) % 200, L = 25, k = t % 50 - L; const x = t < 50 ? k : t < 100 ? L : t < 150 ? -k : -L, z = t < 50 ? -L : t < 100 ? k : t < 150 ? L : -k; TV.set(p.i * PITCH + x, .9 + Math.abs(Math.sin(p.t * 4)) * .06, p.j * PITCH + z); M4.compose(TV, QT, ONE); W.pb.setMatrixAt(i, M4); TV.y += .8; M4.compose(TV, QT, ONE); W.ph.setMatrixAt(i, M4); }); W.pb.instanceMatrix.needsUpdate = W.ph.instanceMatrix.needsUpdate = true;
  W.sky.position.copy(W.cam.position).setY(0);
};
// 만화 장면용 실내 세트: 교실, 도윤이의 작업실
function sets() {
  const g = new Geo(), X = 2000; g.box(X, -.2, 0, 16, .2, 14, '#b98a5c'); g.box(X, 0, -5, 16, 5, .2, '#e6dcc0'); g.box(X - 8, 0, 2, .2, 5, 14, '#d8ccb0'); g.box(X + 8, 0, 2, .2, 5, 14, '#d8ccb0');
  g.box(X - 1, 1.2, -4.85, 7.5, 2.2, .1, '#2c5f4c'); g.box(X - 1, 1.1, -4.8, 7.800, .12, .2, '#8a5d38'); g.box(X - 4.5, 2.600, -4.78, 1.4, .05, .02, '#f0f0e0'); g.box(X - 4.2, 2.3, -4.78, 1.8, .05, .02, '#f0f0e0'); g.box(X + 5.2, 1.3, -4.85, 2.6, 2.2, .1, '#8fd0ee'); g.box(X + 5.2, 1.3, -4.8, .1, 2.2, .1, '#fff');
  for (let i = -2; i <= 2; i++) for (let j = 0; j < 2; j++) { const x = X + i * 2.700, z = -3.2 + j * -.2 + (j ? -0.1 : 0); if (j) continue; g.box(x, .72, z, 1.2, .07, .7, '#d9a86c'); for (const q of [-.5, .5]) g.box(x + q, 0, z, .06, .72, .06, '#5b6b70'); }
  const Y = 2100; g.box(Y, -.2, 0, 16, .2, 14, '#3c4a50'); g.box(Y, 0, -5, 16, 5, .2, '#256a72'); g.box(Y - 8, 0, 2, .2, 5, 14, '#1f5961'); g.box(Y + 8, 0, 2, .2, 5, 14, '#1f5961'); g.box(Y, .85, -3.9, 9, .12, 1.3, '#c98b4e'); for (const q of [-4.2, 4.2]) g.box(Y + q, 0, -3.9, .2, .85, 1, '#7a5230');
  for (let i = 0; i < 3; i++) { g.box(Y - 3 + i * 2, 1, -4.4, 1.5, 1, .1, '#10242b'); g.box(Y - 3 + i * 2, 1.06, -4.34, 1.36, .86, .02, ['#63e0e6', '#ff8fa0', '#f2d98a'][i]); } for (let i = 0; i < 9; i++) g.box(Y + 2.2 + i % 5 * .5, 2.5 + (i / 5 | 0) * .7, -4.85, .12, .5, .05, '#cfd8da'); g.box(Y - 5.5, 0, -3.800, 1.6, 2.4, 1.2, '#d8322f'); g.box(Y - 5.5, 2.4, -3.8, 1, .6, .8, '#e6b93a'); g.box(Y + 5.8, 3.2, -4.8, 1.8, 1.2, .05, '#f2e6c8');
  W.s.add(new THREE.Mesh(g.geo(), W.mi));
}
