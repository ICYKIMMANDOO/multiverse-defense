// 매직넘버 — 유니폼: 고르지 않고, 경기마다 정해진 차례로 다른 유니폼을 입는다
const UNI = { // n 이름, c 예전에 팔던 값(돌려줄 때만 쓴다), f 팀 → 색. need: 조건
  std: { n: '기본', c: 0 },
  away: { n: '컬러', c: 120, f: t => ({ jersey: t.c1, pants: t.c1, cap: t.c1, sock: t.c2, sleeve: null, numC: lum(t.c1) > .55 ? '#15201b' : '#fff' }) },
  old: { n: '올드', c: 180, f: t => ({ jersey: '#f4ead0', pants: '#f4ead0', stripe: t.c1, cap: t.c1, sock: t.c1, sleeve: null, numC: t.c1 }) },
  alt: { n: '서드', c: 180, f: t => ({ jersey: alt2(t), pants: '#fbfaf6', cap: alt2(t), sock: alt2(t), sleeve: t.c1, numC: lum(alt2(t)) > .55 ? t.c1 : '#fff' }) },
  sky: { n: '하늘', c: 220, f: t => ({ jersey: '#a9cfe8', pants: '#a9cfe8', cap: t.c1, sock: t.c1, sleeve: null, numC: lum(t.c1) > .6 ? '#15201b' : t.c1 }) },
  mil: { n: '밀리터리', c: 260, f: () => ({ jersey: '#5d6547', pants: '#cfc7a6', cap: '#454c33', sock: '#454c33', sleeve: '#454c33', numC: '#f1ead2' }) },
  nite: { n: '나이트', c: 320, f: t => ({ jersey: '#17191d', pants: '#17191d', cap: '#17191d', sock: t.c1, sleeve: null, numC: lum(t.c1) < .22 ? '#f4c84a' : t.c1 }) },
  kid: { n: '핑크', c: 260, f: t => ({ jersey: '#f7a9c4', pants: '#fff6f9', cap: '#e8709a', sock: '#e8709a', sleeve: null, numC: '#7d1f44' }) },
  champ: { n: '챔피언', c: 0, need: S => S.rings.length > 0, f: t => ({ jersey: '#fffdf4', pants: '#fffdf4', cap: '#d9a520', sock: '#d9a520', sleeve: '#d9a520', numC: '#c08a08' }) },
};
const lum = c => hex(c).getHSL({}).l, alt2 = t => { const q = hex(t.c2).getHSL({}); return q.l > .9 || q.l < .06 ? hex(t.c1).lerp(hex(q.l > .9 ? '#000' : '#fff'), .35).getStyle() : t.c2; };
let uniX = 0; // 더블헤더 두 번째 경기면 1
const uniQ = {}; function uniOn(S, home) { // 이번 경기에 입을 유니폼. 한 바퀴를 다 돌기 전에는 같은 옷이 나오지 않는다
  if (S.hs || S.guest || !isTop(S)) return 'std'; const L = Object.keys(UNI).filter(k => !UNI[k].need || UNI[k].need(S)), q = uniQ[S.id + S.team + S.year + L.length] ||= (() => { const r = seeded('uni' + S.id + S.team + S.year), a = L.slice(); for (let i = a.length - 1; i > 0; i--) { const j = r() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; })(); const P = S.phase === 'post' && S.post, g = P ? (P.i || 0) * 2 + (P.w || 0) + (P.l || 0) : 0; return q[(S.wk + g + (uniX ? q.length >> 1 : 0)) % q.length];
}
{ const kit0 = Stage.kit; Stage.kit = function (t, home, p, o = {}) { const r = kit0.call(this, t, home, p, o); if (!S || S.guest || Stage.plain || !t || t.id !== S.team) return r; const u = UNI[uniOn(S, home)]; if (!u.f) return r; const c = u.f(t), q = { ...r, ...c }; for (const k of Object.keys(c)) if (k in o && k !== 'numC') q[k] = o[k]; return q; }; }
const STRT = {}; const stripeTex = (a, b) => STRT[a + b] ||= (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 8; const x = c.getContext('2d'); x.fillStyle = a; x.fillRect(0, 0, 256, 8); x.fillStyle = b; for (let i = 0; i < 26; i++) x.fillRect(i * 256 / 26, 0, 1.8, 8); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; if ('colorSpace' in t) t.colorSpace = THREE.SRGBColorSpace; return t; })();
function cleanUni(S) { // 예전에 코인으로 산 유니폼은 그 값을 한 번 돌려준다
  const o = S.un && Array.isArray(S.un.o) ? [...new Set(S.un.o.filter(k => typeof k === 'string' && Object.hasOwn(UNI, k)))] : [], v = o.reduce((a, k) => a + UNI[k].c, 0); delete S.un; if (v) S.coin = (Number.isFinite(S.coin) ? S.coin : 0) + v;
}
