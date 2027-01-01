// 도시 한 구역: 건물, 길, 간판, 차, 하늘
const V3 = THREE.Vector3, PITCH = 70, HALF = 245;
const W = { solids: [], t: 0 };
const rnd = (s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; })(77);
const col = c => new THREE.Color(c);
class Geo {
  constructor() { this.p = []; this.n = []; this.u = []; this.c = []; this.i = []; }
  quad(a, b, c, d, n, uv, k, lo = 1) {
    const o = this.p.length / 3; this.p.push(...a, ...b, ...c, ...d); for (let j = 0; j < 4; j++) { const q = j < 2 ? lo : 1; this.n.push(...n); this.c.push(k.r * q, k.g * q, k.b * q); }
    this.u.push(uv[0], uv[1], uv[2], uv[1], uv[2], uv[3], uv[0], uv[3]); this.i.push(o, o + 1, o + 2, o, o + 2, o + 3);
  }
  box(x, y, z, w, h, d, k, us = 0, top = true) {
    k = k.isColor ? k : col(k); const a = x - w / 2, b = x + w / 2, c = z - d / 2, e = z + d / 2, t = y + h;
    const U = l => us ? [0, 0, Math.max(1, Math.round(l / us * 4)) / 4, Math.max(1, Math.round(h / us * 4)) / 4] : [0, 0, 1, 1];
    this.quad([a, y, e], [b, y, e], [b, t, e], [a, t, e], [0, 0, 1], U(w), k, us ? .5 : .8); this.quad([b, y, c], [a, y, c], [a, t, c], [b, t, c], [0, 0, -1], U(w), k, us ? .5 : .8);
    this.quad([b, y, e], [b, y, c], [b, t, c], [b, t, e], [1, 0, 0], U(d), k, us ? .5 : .8); this.quad([a, y, c], [a, y, e], [a, t, e], [a, t, c], [-1, 0, 0], U(d), k, us ? .5 : .8);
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
  R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; const sn = W.sun, big = matchMedia('(pointer:coarse)').matches ? 1024 : 2048; sn.castShadow = true; sn.shadow.mapSize.set(big, big); sn.shadow.normalBias = .05; sn.shadow.bias = -.0006; sc.add(sn.target); Post.init(R);
  W.skyM = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { t: { value: null } }, vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 p;uniform sampler2D t;void main(){vec3 d=normalize(p);vec2 u=vec2(atan(d.x,-d.z)/6.283185+.5,asin(clamp(d.y,-1.,1.))/1.72+.09);vec3 c=textureLod(t,u,0.).rgb;c*=c;gl_FragColor=vec4(c*1.35,1.);\n#include <colorspace_fragment>\n}' });
  W.sky = new THREE.Mesh(new THREE.SphereGeometry(1100, 48, 32), W.skyM); sc.add(W.sky);
  build(); traffic(); sets();
  motes(); W.size(); W.mode('night');
};
W.size = function () { const c = W.r.domElement, w = innerWidth, h = innerHeight; W.r.setPixelRatio(W.dpr); W.r.setSize(w, h, false); Post.size(c.width, c.height); W.cam.aspect = w / h; W.cam.updateProjectionMatrix(); c.style.width = '100%'; c.style.height = '100%'; };
W.render = () => Post.render(W.s, W.cam);
// 그림자는 보고 있는 곳 둘레만 만들어요.
W.focus = (p, r = 42) => { const s = W.sun, c = s.shadow.camera, g = r / 24; if (c.right !== r) { c.left = c.bottom = -r; c.right = c.top = r; c.near = 1; c.far = 420; c.updateProjectionMatrix(); } const x = Math.round(p.x / g) * g, z = Math.round(p.z / g) * g, y = Math.round(p.y / g) * g; s.target.position.set(x, y, z); s.position.set(x, y, z).addScaledVector(W.sd, 190); };
W.sd = new V3(.4, .62, .5).normalize();
// 구름, 별, 달, 하늘의 균열을 한 번 그려서 계속 써요.
const SKY = {}; function bake(m) {
  if (SKY[m]) return SKY[m]; const K = { night: ['#050b24', '#12336b', '#3a6fa8', '#0d2450', '#5f8fc4', 1], day: ['#0f5fc4', '#3fa0ea', '#c9ecfb', '#8fb4dc', '#ffffff', 0], rift: ['#14062a', '#6a1c5a', '#ff5f5a', '#240c34', '#c8507e', 1], dusk: ['#27306f', '#c0578f', '#ffc07a', '#7c4a80', '#ffb58a', .3] }[m];
  const rt = new THREE.WebGLRenderTarget(3072, 1024, { depthBuffer: false, wrapS: THREE.RepeatWrapping }), q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { a: { value: col(K[0]) }, b: { value: col(K[1]) }, c: { value: col(K[2]) }, s: { value: col(K[3]) }, l: { value: col(K[4]) }, n: { value: K[5] }, sd: { value: m === 'night' || m === 'rift' ? new V3(.33, .36, -.9).normalize() : m === 'dusk' ? new V3(-.45, .1, -1).normalize() : new V3(.3, .62, -.8).normalize() }, dk: { value: m === 'dusk' ? 1 : 0 } }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `varying vec2 v;uniform vec3 a,b,c,s,l,sd;uniform float n,dk;
    float h(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
    float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
    float fb(vec3 p){float r=0.,w=.5;for(int i=0;i<6;i++){r+=w*ns(p);p=p*2.03+1.7;w*=.5;}return r;}
    float cu(vec3 d,float o,float k){vec3 p=d*vec3(k,k*1.9,k)+o;return fb(p)+.16*sin(d.x*5.+o)-d.y*1.15;}
    float jag(float x){float i=floor(x),f=fract(x);return mix(h(vec3(i,3.,7.)),h(vec3(i+1.,3.,7.)),f)-.5;}
    void main(){float az=(v.x-.5)*6.283185,el=(v.y-.09)*1.72;vec3 d=vec3(sin(az)*cos(el),sin(el),-cos(az)*cos(el));float y=max(d.y,0.);vec3 k=mix(c,b,smoothstep(0.,.3,y));k=mix(k,a,smoothstep(.18,.9,y));
    float q=max(dot(d,sd),0.);k+=(dk>.5?vec3(1.,.5,.2):vec3(.5,.6,.7))*(pow(q,9.)*.28+pow(q,90.)*.5);
    if(n>.05){vec3 g=d*170.;vec3 f=floor(g);float r=h(f);float e=length(fract(g)-.5);k+=vec3(.8,.9,1.)*step(.9905,r)*smoothstep(.32,.0,e)*n*2.*smoothstep(.02,.3,y);float mw=fb(d*3.+4.)*smoothstep(.42,.0,abs(dot(d,normalize(vec3(.7,-.35,.6)))));k+=vec3(.3,.34,.62)*mw*mw*n*.9;
      float md=acos(clamp(dot(d,sd),-1.,1.));if(dk<.5){float di=smoothstep(.083,.08,md);float cr=fb(d*22.);k=mix(k,vec3(1.,.97,.86)*(.82+.25*smoothstep(.4,.6,cr)),di*n);k+=vec3(.45,.6,.95)*exp(-md*7.)*.5*n;}}
    if(dk>.5){float md=acos(clamp(dot(d,sd),-1.,1.));k=mix(k,vec3(1.,.93,.72)*1.1,smoothstep(.062,.055,md));}
    vec3 ld=normalize(sd+vec3(0.,.5,0.));
    for(int i=0;i<2;i++){float o=i==0?3.1:9.7,kk=i==0?2.1:3.3,t=i==0?.5:.44;float z=cu(d,o,kk);float m=smoothstep(t,t+.035,z)*smoothstep(-.03,.03,d.y);float li=z-cu(normalize(d+ld*.05),o,kk);vec3 cc=mix(s,l,smoothstep(-.03,.045,li));cc=mix(cc,l*1.12,smoothstep(.05,.0,z-t)*.55);cc=mix(cc,mix(c,cc,.55),smoothstep(.16,.0,d.y));k=mix(k,cc,m*(i==0?.96:.85));}
    float ci=smoothstep(.56,.8,fb(vec3(d.x*2.5,d.y*13.,d.z*2.5)+20.))*smoothstep(.2,.5,y);k=mix(k,l,ci*.28);
    vec3 cn=normalize(vec3(-.2,.5,-1.)),rx=normalize(cross(vec3(0.,1.,0.),cn)),ry=cross(cn,rx);vec2 p=vec2(dot(d,rx),dot(d,ry));p=mat2(.82,.57,-.57,.82)*p;if(dot(d,cn)>.3&&n>.05){float j=jag(p.x*13.+50.)*.11+jag(p.x*41.)*.028;float w=.011*smoothstep(.43,.05,abs(p.x));float e=abs(p.y-j);k+=vec3(.25,.95,1.)*((1.-smoothstep(w*.3,w+.0004,e))*step(abs(p.x),.42)*1.2+exp(-e*26.)*.34*smoothstep(.45,.1,abs(p.x)));float j2=j+ (p.x-.05)*.9;float e2=abs(p.y-j2);k+=vec3(1.,.4,.85)*smoothstep(.006,.001,e2)*step(.05,p.x)*step(p.x,.24);}
    k=mix(k,c*.8,smoothstep(0.,-.12,el));gl_FragColor=vec4(sqrt(clamp(k/1.35,0.,1.)),1.);}` }));
  rt.texture.minFilter = THREE.LinearFilter; const sc = new THREE.Scene(); q.frustumCulled = false; sc.add(q); const r = W.r, o = r.getRenderTarget(); r.setRenderTarget(rt); r.render(sc, new THREE.Camera()); r.setRenderTarget(o); q.material.dispose(); return SKY[m] = rt.texture;
}
W.mode = function (m) {
  W.now = m; const M = { night: [1.75, 1.9, '#9fb8ff', '#2c3f78', '#a9c4ff', '#1d3f74', 1, '#8fd0ff', .7], day: [2.2, 3.3, '#dcefff', '#b7a88f', '#fff0d2', '#a8d8f2', 0, '#ffffff', .3], rift: [1.7, 2.1, '#d89ad8', '#4a1c40', '#ff9a90', '#7a2a5a', 1, '#ff7ab0', .85], dusk: [1.7, 3.1, '#d8b4e8', '#8a5a70', '#ffa868', '#d98a8e', .75, '#ffb27a', .85] }[m];
  W.skyM.uniforms.t.value = bake(m); W.hemi.intensity = M[0]; W.sun.intensity = M[1]; W.hemi.color.set(M[2]); W.hemi.groundColor.set(M[3]); W.sun.color.set(M[4]); W.s.fog.color.set(M[5]); Body.rim.value.set(M[7]); Body.rimK.value = M[8]; Body.lit.value = { night: 1.2, rift: 1.05, day: .6, dusk: .66 }[m]; W.bm.forEach(x => x.emissiveIntensity = [0, 1.5, .8][[0, 1, .75].indexOf(M[6])]); W.glow.visible = M[6] > 0; if (W.pool) W.pool.material.opacity = M[6] * .8; W.signM.color.setScalar(M[6] > 0 ? 1.35 : .9);
  W.sd.set(...(m === 'dusk' ? [-.5, .42, .35] : m === 'day' ? [.35, .8, .45] : [.45, .68, .4])).normalize(); W.mote.material.color.set(m === 'dusk' ? '#ffd9a0' : m === 'day' ? '#ffffff' : m === 'rift' ? '#ff9ac0' : '#9fe0ff'); Post.U.flare = m === 'dusk' ? [.34, .15, .06] : m === 'day' ? [.13, .13, .1] : [.0, .02, .05]; Post.U.fx = m === 'dusk' ? .12 : .85; Post.U.fy = .95;
};
function motes() { const g = new THREE.BufferGeometry(), p = []; for (let i = 0; i < 150; i++) p.push(Math.random() * 16 - 8, Math.random() * 7, Math.random() * 16 - 8); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); const t = tex(cvs(32, 32, x => { const r = x.createRadialGradient(16, 16, 1, 16, 16, 15); r.addColorStop(0, '#fff'); r.addColorStop(1, '#fff0'); x.fillStyle = r; x.fillRect(0, 0, 32, 32); })); W.mote = new THREE.Points(g, new THREE.PointsMaterial({ size: .05, map: t, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .75 })); W.mote.frustumCulled = false; W.mote.visible = false; W.s.add(W.mote); }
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
  const B = [['#8fa6bd', '#2b4566', 4, 4], ['#b9705f', '#33263a', 3, 3], ['#e6dccb', '#46597a', 4, 4], ['#3b6f9c', '#173a63', 6, 5]][i], lit = ['#ffdf9e', '#ffc777', '#fff0cf', '#a9e4ff', '#ffb38f'], Z = 512, spots = [];
  const a = cvs(Z, Z, g => { g.fillStyle = B[0]; g.fillRect(0, 0, Z, Z); const nx = B[2], ny = B[3], cw = Z / nx, ch = Z / ny; if (i === 1) { g.fillStyle = 'rgba(60,20,30,.14)'; for (let y = 0; y < Z; y += 8) { g.fillRect(0, y, Z, 1.5); for (let x = y / 8 % 2 * 10; x < Z; x += 20) g.fillRect(x, y, 1.5, 8); } }
    for (let y = 0; y < ny; y++) { g.fillStyle = 'rgba(20,20,60,.22)'; g.fillRect(0, y * ch, Z, 9); g.fillStyle = 'rgba(255,255,255,.28)'; g.fillRect(0, y * ch + 9, Z, 4);
      for (let x = 0; x < nx; x++) { const gl = i === 3, X = x * cw + cw * (gl ? .05 : .17), Y = y * ch + ch * .18, w = cw * (gl ? .9 : .66), h = ch * (gl ? .76 : .6); g.fillStyle = 'rgba(20,20,50,.35)'; g.fillRect(X - 3, Y - 4, w + 10, h + 9); g.fillStyle = gl ? '#9cc3e0' : '#f2f2ee'; g.fillRect(X - 4, Y - 4, w + 8, h + 8); const gr = g.createLinearGradient(X, Y, X + w * .4, Y + h); gr.addColorStop(0, '#7fb2dd'); gr.addColorStop(.45, B[1]); gr.addColorStop(1, B[1]); g.fillStyle = gr; g.fillRect(X, Y, w, h); g.fillStyle = 'rgba(255,255,255,.22)'; g.beginPath(); g.moveTo(X + w * .1, Y + h); g.lineTo(X + w * .55, Y); g.lineTo(X + w * .78, Y); g.lineTo(X + w * .33, Y + h); g.fill();
        g.fillStyle = gl ? '#6f9cc0' : '#e0e2e2'; g.fillRect(X + w / 2 - 2, Y, 4, h); if (!gl) { g.fillRect(X, Y + h * .34, w, 3); g.fillStyle = 'rgba(20,20,50,.3)'; g.fillRect(X - 6, Y + h + 4, w + 12, 8); if ((x * 3 + y * 5) % 4 === 0) { g.fillStyle = '#dfe5e8'; g.fillRect(X + w * .5, Y + h + 2, w * .42, 20); g.fillStyle = '#9aa7b0'; g.beginPath(); g.arc(X + w * .66, Y + h + 12, 7, 0, 7); g.fill(); } if (i === 2 && (x + y) % 2) { g.fillStyle = '#9fb0c4'; for (let b = 0; b < 8; b++) g.fillRect(X + b * w / 7.5, Y + h * .62, 3, h * .42); g.fillRect(X - 4, Y + h * .6, w + 8, 4); } } spots.push([X, Y, w, h]); } } });
  const e = cvs(Z, Z, g => { g.fillStyle = '#000'; g.fillRect(0, 0, Z, Z); for (const [X, Y, w, h] of spots) if (rnd() < .46) { const c = lit[rnd() * 5 | 0], gr = g.createLinearGradient(0, Y, 0, Y + h); gr.addColorStop(0, c); gr.addColorStop(1, '#' + col(c).multiplyScalar(.42).getHexString()); g.globalAlpha = .5 + rnd() * .5; g.fillStyle = gr; g.fillRect(X, Y, w, h); g.globalAlpha = 1; g.fillStyle = 'rgba(30,14,20,.72)'; const t = rnd(); if (t < .35) { g.fillRect(X, Y, w * .22, h); g.fillRect(X + w * .78, Y, w * .22, h); } else if (t < .5) g.fillRect(X, Y, w, h * .4); else if (t < .62) { g.beginPath(); g.arc(X + w * .35, Y + h * .55, 8, 0, 7); g.fill(); g.fillRect(X + w * .35 - 11, Y + h * .63, 22, h); } g.fillRect(X + w / 2 - 2, Y, 4, h); } });
  const m = new THREE.MeshLambertMaterial({ map: tex(a, 1), emissiveMap: tex(e, 1), emissive: 0xffffff, vertexColors: true });
  return m;
}
const SIGNS = ['하나분식', '노래연습장', '새벽약국', '24시 국밥', '별빛서점', '중앙치과', '달빛피시방', '온누리마트', '태권도', '골목치킨', '은하사진관', '우리세탁소', '푸른안과', '수학교습소', '옛날만두', '커피 한 모금'];
function build() {
  const ms = W.bm = [0, 1, 2, 3].map(facade), gs = ms.map(() => new Geo()), mi = new Geo(), sg = new Geo(), gl = new Geo(), shop = new Geo(), pool = new Geo(), lf = [], wires = [];
  const poolAt = (x, z, r, c) => pool.quad([x - r, .21, z + r], [x + r, .21, z + r], [x + r, .21, z - r], [x - r, .21, z - r], [0, 1, 0], [0, 0, 1, 1], col(c));
  const tint = ['#ffffff', '#e3edf0', '#ffe9d8', '#d6e6e6', '#f3dcd8'];
  const bl = (x, z, w, d, h, st, tn) => { solid(x, z, w, d, h); gs[st].box(x, 0, z, w, h, d, tn || tint[rnd() * 5 | 0], 14, false); if (h < 110) { const S = (ax, az, nx, nz, L) => { const k = Math.max(1, Math.round(L / 7.5)), q = L / k; for (let i = 0; i < k; i++) { const c = -L / 2 + q * (i + .5), t = rnd() * 4 | 0, px = ax + nz * c, pz = az - nx * c, hx = nz * q / 2, hz = -nx * q / 2, o = .06; shop.quad([px - hx + nx * o, .18, pz - hz + nz * o], [px + hx + nx * o, .18, pz + hz + nz * o], [px + hx + nx * o, 4, pz + hz + nz * o], [px - hx + nx * o, 4, pz - hz + nz * o], [nx, 0, nz], [t / 4, 0, t / 4 + .25, 1], col('#fff')); if (rnd() < .55) mi.box(px + nx * .6, 3.25, pz + nz * .6, Math.abs(nx) ? 1.2 : q * .9, .14, Math.abs(nz) ? 1.2 : q * .9, ['#e0574f', '#3aa6b5', '#f0c04a', '#f4f0e4'][t]); if (rnd() < .6) poolAt(px + nx * 2, pz + nz * 2, 3, ['#ff9a50', '#58b8d8', '#ffb860', '#ff8a70'][t]); } }; S(x, z + d / 2, 0, 1, w); S(x, z - d / 2, 0, -1, w); S(x + w / 2, z, 1, 0, d); S(x - w / 2, z, -1, 0, d); } mi.box(x, h, z, w, .02, d, st === 1 ? '#4c3336' : '#3c5560'); // 옥상 난간
    for (const [a, b, c, e] of [[x, z - d / 2 + .2, w, .4], [x, z + d / 2 - .2, w, .4], [x - w / 2 + .2, z, .4, d], [x + w / 2 - .2, z, .4, d]]) mi.box(a, h, b, c, .55, e, '#8fa3a8'); };
  const sign = (x, y, z, nx, nz, k, tall) => { const u = (k % 4) / 4, v = (k >> 2) / 4, w = tall ? 6.5 : 7.5, h = 2, c = col('#fff'), o = .25; x += nx * o; z += nz * o; const tx = nz, tz = -nx;
    sg.quad([x - tx * w / 2, y, z - tz * w / 2], [x + tx * w / 2, y, z + tz * w / 2], [x + tx * w / 2, y + h, z + tz * w / 2], [x - tx * w / 2, y + h, z - tz * w / 2], [nx, 0, nz], [u, 1 - v - .25, u + .25, 1 - v], c); };
  for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) {
    const X = i * PITCH, Z = j * PITCH, id = i + ',' + j; mi.box(X, 0, Z, 54, .18, 54, '#9aa6bb');
    if (id === '0,0') { bl(X, Z, 20, 20, 120, 3); bl(X, Z, 13, 13, 150, 3); mi.box(X, 150, Z, 1.2, 26, 1.2, '#c94b4b'); mi.box(X, 0, Z + 19, 12, .9, 5, '#a9bcbf'); gl.box(X, 176, Z, 1.6, 1.6, 1.6, '#ff4d4d'); gl.box(X, 117.5, Z, 20.3, .35, 20.3, '#63e0e6'); continue; }
    if (id === '-2,1') { bl(X, Z - 15, 46, 14, 16, 2, '#fff3dd'); bl(X - 19, Z + 6, 9, 26, 12, 2, '#fff3dd'); mi.flat(X + 7, Z + 10, 34, 28, .2, '#c98b5e'); mi.flat(X + 7, Z + 10, 30, 24, .22, '#d79a6b'); mi.box(X + 20, 0, Z + 24, .2, 9, .2, '#eee'); mi.box(X + 21.2, 7.2, Z + 24, 2.4, 1.5, .08, '#d8322f'); continue; }
    if (id === '1,1') { mi.flat(X, Z, 52, 52, .2, '#3f7a52'); mi.flat(X, Z, 52, 5, .22, '#c9b48a'); mi.flat(X, Z, 5, 52, .22, '#c9b48a'); mi.box(X, 0, Z, 8, .7, 8, '#b9c7c8'); gl.box(X, .7, Z, 6.600, .1, 6.6, '#63c6e0');
      for (let t = 0; t < 26; t++) { const a = rnd() * 50 - 25, b = rnd() * 50 - 25; if (Math.abs(a) < 5 || Math.abs(b) < 5) continue; mi.box(X + a, 0, Z + b, .5, 3, .5, '#5b3d2c'); lf.push([X + a, 3.9, Z + b, 1.3]); } continue; }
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
  for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) for (const [a, b] of [[-26, -10], [26, 10], [-10, 26], [10, -26]]) { const x = i * PITCH + a, z = j * PITCH + b; mi.box(x, 0, z, .22, 6, .22, '#33474f'); mi.box(x + Math.sign(a) * (Math.abs(a) > 20 ? .9 : 0), 6, z + Math.sign(b) * (Math.abs(b) > 20 ? .9 : 0), Math.abs(a) > 20 ? 2 : .4, .2, Math.abs(b) > 20 ? 2 : .4, '#33474f'); gl.box(x + (Math.abs(a) > 20 ? Math.sign(a) * 1.5 : 0), 5.800, z + (Math.abs(b) > 20 ? Math.sign(b) * 1.5 : 0), .7, .2, .7, '#ffe0a0'); poolAt(x + (Math.abs(a) > 20 ? Math.sign(a) * 1.5 : 0), z + (Math.abs(b) > 20 ? Math.sign(b) * 1.5 : 0), 6.5, '#ffb86a'); }
  // 강 건너 스카이라인
  for (let a = 0; a < 90; a++) { const t = a / 90 * 6.283, r = 430 + rnd() * 130, h = 25 + rnd() * 110; gs[rnd() < .5 ? 0 : 3].box(Math.cos(t) * r, -2, Math.sin(t) * r, 24 + rnd() * 26, h, 24 + rnd() * 20, '#9fb6c0', 14); }
  // 가로수와 전봇대
  for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) { const X = i * PITCH, Z = j * PITCH; for (const [a, b] of [[-26, 16], [26, -16], [-16, -26], [16, 26], [-4, 26], [4, -26]]) { const x = X + a, z = Z + b; if (rnd() < .2) continue; mi.box(x, 0, z, .24, 2.6, .24, '#6b4a3c'); mi.box(x, .18, z, 1.3, .12, 1.3, '#5b6a78'); lf.push([x, 3.3, z, .82 + rnd() * .25]); } }
  for (let i = -4; i <= 3; i++) { const x = (i + .5) * PITCH + 9.6; let pv = null; for (let z = -228; z <= 228; z += 35) { mi.box(x, 0, z, .3, 9.5, .3, '#77818c'); mi.box(x, 8.7, z, 2, .14, .14, '#5c6670'); mi.box(x - .5, 7.2, z, .5, .9, .5, '#9aa5ae'); for (const o of [-.9, 0, .9]) if (pv !== null) for (let k = 0; k < 8; k++) for (const e of [k, k + 1]) { const t = e / 8; wires.push(x + o, 8.9 - Math.sin(t * 3.1416) * 1.1, pv + (z - pv) * t); } pv = z; } }
  const wg = new THREE.BufferGeometry(); wg.setAttribute('position', new THREE.Float32BufferAttribute(wires, 3)); W.city.add(new THREE.LineSegments(wg, new THREE.LineBasicMaterial({ color: '#141b2c' })));
  const lg = new THREE.IcosahedronGeometry(1, 2), LF = new THREE.InstancedMesh(lg, W.leaf = new THREE.MeshToonMaterial({ color: '#fff' }), lf.length * 4), lm = new THREE.Matrix4(), lq = new THREE.Quaternion(); { const P = lg.attributes.position; for (let i = 0; i < P.count; i++) { const k = 1 + Math.sin(P.getX(i) * 7) * Math.sin(P.getY(i) * 8 + 1) * Math.sin(P.getZ(i) * 7 + 2) * .16; P.setXYZ(i, P.getX(i) * k, P.getY(i) * k, P.getZ(i) * k); } lg.computeVertexNormals(); }
  lf.forEach(([x, y, z, s], i) => [[0, 0, 0, 1.25], [.8, -.35, .3, .9], [-.7, -.3, -.4, .95], [.1, .75, -.1, .85]].forEach((q, j) => { lm.compose(new V3(x + q[0] * s, y + q[1] * s, z + q[2] * s), lq, new V3(1, .85, 1).multiplyScalar(q[3] * s)); LF.setMatrixAt(i * 4 + j, lm); LF.setColorAt(i * 4 + j, col(['#3f9a63', '#358a5c', '#2f7c58', '#5cb56c'][j])); })); LF.castShadow = true; LF.frustumCulled = false; W.city.add(LF);
  const sf = tex(cvs(1024, 256, g => { for (let i = 0; i < 4; i++) { const X = i * 256, c = ['#ffcf8a', '#bfeaff', '#ffe2ae', '#ffb9a0'][i]; g.fillStyle = ['#5a3b3e', '#2d4a60', '#6a5444', '#3c3a58'][i]; g.fillRect(X, 0, 256, 256); const gr = g.createLinearGradient(0, 50, 0, 250); gr.addColorStop(0, c); gr.addColorStop(1, '#' + col(c).multiplyScalar(.5).getHexString()); g.fillStyle = gr; g.fillRect(X + 12, 52, 150, 168); g.fillRect(X + 176, 52, 66, 196); g.fillStyle = 'rgba(50,25,30,.55)'; for (let k = 0; k < 7; k++) { const h = 14 + (k * 37 + i * 19) % 34; g.fillRect(X + 18 + k * 20, 138 - h, 14, h); g.fillRect(X + 18 + k * 20, 206 - h * .8, 15, h * .8); } g.fillRect(X + 12, 138, 150, 5); g.fillRect(X + 12, 206, 150, 5); g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.moveTo(X + 30, 220); g.lineTo(X + 90, 52); g.lineTo(X + 120, 52); g.lineTo(X + 60, 220); g.fill(); g.strokeStyle = '#f0ece2'; g.lineWidth = 5; g.strokeRect(X + 12, 52, 150, 168); g.strokeRect(X + 176, 52, 66, 196); g.fillStyle = '#f0ece2'; g.fillRect(X + 186, 142, 6, 30); g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(X, 0, 256, 12); } }));
  const SM = new THREE.Mesh(shop.geo(), new THREE.MeshBasicMaterial({ map: sf, vertexColors: true, color: new THREE.Color(1.05, 1.05, 1.05) })); W.city.add(SM);
  const pt = tex(cvs(128, 128, g => { const r = g.createRadialGradient(64, 64, 2, 64, 64, 63); r.addColorStop(0, 'rgba(255,255,255,.75)'); r.addColorStop(.4, 'rgba(255,255,255,.28)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); })); W.pool = new THREE.Mesh(pool.geo(), new THREE.MeshBasicMaterial({ map: pt, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -2 })); W.pool.renderOrder = 1; W.city.add(W.pool);
  gs.forEach((g, i) => { const m = new THREE.Mesh(g.geo(), ms[i]); m.castShadow = m.receiveShadow = true; W.city.add(m); });
  { const m = new THREE.Mesh(mi.geo(), W.mi = new THREE.MeshLambertMaterial({ vertexColors: true })); m.castShadow = m.receiveShadow = true; W.city.add(m); }
  const road = new THREE.Mesh(new THREE.PlaneGeometry(HALF * 2 + 20, HALF * 2 + 20), new THREE.MeshLambertMaterial({ color: '#62708f' })); road.receiveShadow = true; road.rotation.x = -Math.PI / 2; W.city.add(road);
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(2400, 2400), new THREE.MeshLambertMaterial({ color: '#2a6a9c' })); sea.rotation.x = -Math.PI / 2; sea.position.y = -2; W.city.add(sea);
  W.glow = new THREE.Mesh(gl.geo(), new THREE.MeshBasicMaterial({ vertexColors: true, color: new THREE.Color(2.2, 2.2, 2.2) })); W.city.add(W.glow);
  const pal = [['#d8322f', '#fff'], ['#f4efe0', '#16303c'], ['#1597a5', '#fff'], ['#f2c230', '#201a10'], ['#20394a', '#ff9db0'], ['#fff', '#c5283a']];
  const st = tex(cvs(1024, 512, (g, w, h) => { SIGNS.forEach((t, i) => { const x = (i % 4) * 256, y = (i >> 2) * 128, p = pal[i * 5 % 6]; g.fillStyle = p[0]; g.fillRect(x, y, 256, 128); g.strokeStyle = p[1]; g.lineWidth = 6; g.strokeRect(x + 9, y + 9, 238, 110); g.fillStyle = p[1]; g.font = '54px "Black Han Sans",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, x + 128, y + 68, 216); }); }));
  W.city.add(new THREE.Mesh(sg.geo(), W.signM = new THREE.MeshBasicMaterial({ map: st })));
}
function traffic() {
  const g = new Geo(); g.box(0, .45, 0, 1.9, .75, 4.4, '#fff'); g.box(0, 1.2, -.2, 1.6, .65, 2.2, '#35505c'); for (const x of [-.85, .85]) for (const z of [-1.4, 1.4]) g.box(x, .1, z, .3, .7, .7, '#14181c'); for (const x of [-.6, .6]) { g.box(x, .75, 2.2, .4, .2, .05, '#fff6c8'); g.box(x, .75, -2.2, .4, .2, .05, '#ff3b30'); }
  W.carG = g.geo(); const N = 44; W.cars = new THREE.InstancedMesh(W.carG, new THREE.MeshLambertMaterial({ vertexColors: true, emissive: '#111' }), N); W.cars.frustumCulled = false; W.cars.castShadow = true; const C = ['#d8322f', '#f4efe0', '#2c7f8e', '#e6b93a', '#6b7c84', '#1f2d36'];
  W.cd = []; for (let i = 0; i < N; i++) { const v = rnd() < .5, s = rnd() < .5 ? 1 : -1, r = ((rnd() * 8 | 0) - 3.5) * PITCH; W.cd.push({ v, s, r, t: rnd() * 490 - 245, sp: 8 + rnd() * 6 }); W.cars.setColorAt(i, col(C[i % 6])); } W.city.add(W.cars);
  const P = 90; W.pb = new THREE.InstancedMesh(new THREE.CapsuleGeometry(.26, .9, 3, 8), new THREE.MeshLambertMaterial(), P); W.ph = new THREE.InstancedMesh(new THREE.SphereGeometry(.19, 10, 8), new THREE.MeshLambertMaterial({ color: '#e8b48e' }), P); W.pb.frustumCulled = W.ph.frustumCulled = false; W.pb.castShadow = true;
  W.pd = []; const Q = ['#d8322f', '#e9dfc8', '#2f9aa8', '#3b4b66', '#e6b93a', '#8a4b5c']; for (let i = 0; i < P; i++) { W.pd.push({ i: (rnd() * 7 | 0) - 3, j: (rnd() * 7 | 0) - 3, t: rnd() * 200, s: (rnd() < .5 ? 1 : -1) * (1 + rnd() * .7) }); W.pb.setColorAt(i, col(Q[i % 6])); } W.city.add(W.pb, W.ph);
}
const M4 = new THREE.Matrix4(), QT = new THREE.Quaternion(), UP = new V3(0, 1, 0), ONE = new V3(1, 1, 1), TV = new V3();
W.tick = function (dt) {
  W.t += dt; W.cd.forEach((c, i) => { c.t += c.sp * dt; if (c.t > 245) c.t = -245; const a = c.t * c.s, o = 3.6 * c.s; if (c.v) { TV.set(c.r - o, .02, a); QT.setFromAxisAngle(UP, c.s > 0 ? 0 : Math.PI); } else { TV.set(a, .02, c.r + o); QT.setFromAxisAngle(UP, c.s * Math.PI / 2); } M4.compose(TV, QT, ONE); W.cars.setMatrixAt(i, M4); }); W.cars.instanceMatrix.needsUpdate = true;
  QT.identity(); W.pd.forEach((p, i) => { p.t += p.s * dt; const t = ((p.t % 200) + 200) % 200, L = 25, k = t % 50 - L; const x = t < 50 ? k : t < 100 ? L : t < 150 ? -k : -L, z = t < 50 ? -L : t < 100 ? k : t < 150 ? L : -k; TV.set(p.i * PITCH + x, .9 + Math.abs(Math.sin(p.t * 4)) * .06, p.j * PITCH + z); M4.compose(TV, QT, ONE); W.pb.setMatrixAt(i, M4); TV.y += .8; M4.compose(TV, QT, ONE); W.ph.setMatrixAt(i, M4); }); W.pb.instanceMatrix.needsUpdate = W.ph.instanceMatrix.needsUpdate = true;
  W.sky.position.copy(W.cam.position).setY(0);
  if (W.mote.visible) { const P = W.mote.geometry.attributes.position; for (let i = 0; i < P.count; i++) { let y = P.getY(i) + dt * .22; if (y > 7) y = 0; P.setXYZ(i, P.getX(i) + Math.sin(W.t + i) * dt * .12, y, P.getZ(i)); } P.needsUpdate = true; }
};
// 장면용 실내: 교실, 도윤이의 작업실
function sets() {
  const g = new Geo(), e = new Geo(), X = 2000; for (let i = 0; i < 20; i++) g.box(X - 9.5 + i, -.2, 1, .97, .2, 14, ['#c99864', '#c08e5b', '#d3a26d'][i % 3]); g.box(X, 0, -6, 20, 4.2, .2, '#efe6d2'); g.box(X, 0, -5.88, 20, 1, .04, '#b98f66'); g.box(X + 9, 0, 1, .2, 4.2, 14, '#e6dcc6'); g.box(X, 4.2, -5.9, 20, .5, .3, '#e2d8c2'); e.box(X, 4.3, 1, 20, .1, 14, '#a39a8a');
  g.box(X - .5, 1.2, -5.85, 8, 1.9, .08, '#2f6b56'); g.box(X - .5, 1.1, -5.8, 8.3, .1, .2, '#8a5d38'); g.box(X - .5, 3.1, -5.8, 8.3, .08, .12, '#8a5d38'); for (let i = 0; i < 4; i++) g.box(X - 3 + i * .3, 2.6 - i * .24, -5.8, 1.8 - i * .3, .035, .01, '#eef4ea'); g.box(X + 2.2, 1.9, -5.8, .8, .8, .01, '#4a8b74'); g.box(X - 1.4, 0, -5, 1.5, 1.05, .6, '#a97b4f'); g.box(X + 5.6, 1.4, -5.84, 2.2, 1.5, .06, '#c9a878'); for (let i = 0; i < 6; i++) g.box(X + 4.9 + i % 3 * .68, 1.6 + (i / 3 | 0) * .62, -5.8, .46, .5, .02, ['#fff', '#ffe9a8', '#bfe6f2'][i % 3]); g.box(X + 3.6, 3.4, -5.84, .5, .5, .06, '#fff');
  for (let i = 0; i < 5; i++) { const z = -4.6 + i * 2.6; e.box(X - 9, 1.1, z, .1, 2.4, 2.2, '#e8f8ff'); g.box(X - 8.92, 1.1, z, .1, 2.4, .07, '#fff'); g.box(X - 8.92, 2.2, z, .1, .07, 2.2, '#fff'); g.box(X - 8.9, 0, z + 1.3, .2, 4.2, .4, '#efe6d2'); g.box(X - 8.75, 1, z + .95, .1, 2.6, .36, '#bfe0e6'); } g.box(X - 9, 0, 1, .2, 1.1, 14, '#efe6d2');
  for (let i = -3; i <= 3; i++) for (const z of [-3.3, -1.9]) { const x = X + i * 2.3 + (z > -2 ? .0 : 0); if (Math.abs(i) < 2) continue; g.box(x, .7, z, 1.05, .06, .6, '#e2b57e'); for (const q of [-.46, .46]) { g.box(x + q, 0, z - .24, .04, .7, .04, '#7d8b94'); g.box(x + q, 0, z + .24, .04, .7, .04, '#7d8b94'); } g.box(x, .42, z + .55, .5, .05, .45, '#d6a46c'); g.box(x, .6, z + .77, .5, .36, .04, '#d6a46c'); for (const q of [-.2, .2]) g.box(x + q, 0, z + .6, .04, .42, .04, '#7d8b94'); if (i % 2) g.box(x - .2, .76, z, .3, .05, .22, ['#5ea8c8', '#e0756a'][(i + 3) % 2]); }
  for (let i = -1; i <= 1; i++) e.box(X + i * 4, 4.1, -1, 2.6, .06, .3, '#fffbe8');
  const Y = 2100; g.box(Y, -.2, 1, 20, .2, 14, '#4b5670'); g.box(Y, 0, -6, 20, 4.4, .2, '#3a5578'); for (let i = 0; i < 9; i++) g.box(Y - 8 + i * 2, 0, -5.88, .08, 4.4, .04, '#314a6b'); g.box(Y - 9, 0, 1, .2, 4.4, 14, '#334c6e'); g.box(Y + 9, 0, 1, .2, 4.4, 14, '#334c6e'); g.box(Y, .9, -4.9, 11, .1, 1.3, '#d9a468'); for (const q of [-5.2, -1.7, 1.7, 5.2]) g.box(Y + q, 0, -4.9, .14, .9, 1.1, '#8a5f3c');
  for (let i = 0; i < 4; i++) { const x = Y - 3.6 + i * 1.75; g.box(x, 1.12, -5.3, 1.55, .96, .08, '#141c2c'); e.box(x, 1.17, -5.25, 1.43, .85, .02, ['#3fb7d6', '#ff8d9c', '#56d6b0', '#f5c76a'][i]); for (let k = 0; k < 4; k++) g.box(x - .3 + k * .1, 1.3 + k * .16, -5.23, .5 - k * .07, .04, .01, '#102030'); g.box(x, 1, -5.3, .2, .14, .1, '#141c2c'); } g.box(Y - 1, 1, -4.6, 1.1, .03, .36, '#222c40'); g.box(Y + 2.9, 1, -4.8, .7, .34, .5, '#e0574f'); g.box(Y + 4.1, 1, -4.7, .9, .12, .9, '#e9eef0'); g.box(Y + 4.1, 1.12, -4.7, 1.7, .05, .1, '#3aa6b5'); g.box(Y + 4.1, 1.12, -4.7, .1, .05, 1.7, '#3aa6b5');
  for (let i = 0; i < 14; i++) g.box(Y + 3.6 + i % 7 * .42, 2.5 + (i / 7 | 0) * .75, -5.86, .1, .5 + i % 3 * .1, .05, ['#dfe6ea', '#e6b93a', '#e0574f'][i % 3]); g.box(Y - 6.6, 0, -4.8, 1.8, 2.6, 1.2, '#e0574f'); for (let k = 0; k < 4; k++) g.box(Y - 6.6, .3 + k * .6, -4.18, 1.6, .06, .04, '#f4d9d0'); g.box(Y - 6.6, 2.6, -4.8, 1.1, .6, .8, '#e6b93a'); g.box(Y - 4.6, 2.6, -5.85, 1.3, .95, .04, '#f2e6c8'); e.box(Y + .2, 3.9, -3.6, 5, .07, .14, '#ffe6b8'); for (const q of [-2, 2.4]) g.box(Y + q, 3.95, -3.6, .03, .5, .03, '#222'); e.box(Y - 1.2, 3.2, -5.85, 3, .07, .04, '#5fe0ff');
  const m = new THREE.Mesh(g.geo(), W.mi); m.castShadow = m.receiveShadow = true; W.s.add(m); W.s.add(new THREE.Mesh(e.geo(), new THREE.MeshBasicMaterial({ vertexColors: true, color: new THREE.Color(1.5, 1.5, 1.5) })));
}
