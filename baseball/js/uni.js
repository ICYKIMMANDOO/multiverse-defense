// 매직넘버 — 유니폼: 고르지 않고, 경기마다 차례로 다른 유니폼을 입는다. 특별 유니폼은 그 팀이 실제로 입은 것만 쓴다
const UNIC = { away: 120, old: 180, alt: 180, sky: 220, mil: 260, nite: 320, kid: 260 }; // 예전에 코인으로 팔던 값(돌려줄 때만 쓴다)
// [이름, 상의, 하의, 모자, 글자색, 더]. 더: s 소매, k 양말, p 줄무늬(하의까지), ps 하의만 줄무늬, b 가슴 띠, t 가슴 글자, u 소매통, old 옛 유니폼
const UW = '#fbfaf6', UNIR = {
  kia: [['검빨 레전드 (해태 시절)', '#cf152d', '#17171a', '#17171a', '#fff', { old: 1 }], ['티니핑 (2025)', '#f6b1cc', UW, '#ee8fb4', '#c8102e'], ['블랙 (2021)', '#1b1b1f', '#d3d7da', '#1b1b1f', '#fff', { s: '#e0182d' }]],
  sam: [['올드 블루 (1982)', '#0b57b7', '#0b57b7', '#0b57b7', '#fff', { old: 1 }], ['올드 하늘색 (1984)', '#9ccbec', '#9ccbec', '#0b57b7', '#fff', { old: 1, t: '三星' }], ['밀리터리 (2019)', '#4c4d38', '#4c4d38', '#3b3c2b', '#e6dcb8'], ['선데이 스카이블루 (2024)', '#8fc6ee', UW, '#0b57b7', '#fff']],
  lg: [['서울의 밤 (2024)', '#1b1722', UW, '#17171a', '#ffd84a', { s: '#5b2a6e' }], ['MBC 청룡 블루 (1982)', '#1e56b0', '#1e56b0', '#1e56b0', '#fff', { old: 1, s: '#1e56b0', u: '#ffd23c', b: ['#ffd23c', '#fff'], t: '서울' }], ['MBC 청룡 화이트 (1982)', UW, UW, '#1e56b0', '#1e56b0', { old: 1, s: '#1e56b0', t: 'MBC' }]],
  doo: [['OB 올드', UW, UW, '#1a2150', '#1a2150', { old: 1, s: '#1a2150', k: '#d6202e', t: 'OB' }], ['밀리터리 (2023)', '#8b9088', UW, '#4a5046', '#20241f', { u: '#fbfaf6' }], ['썸머 (2024)', '#2a6fd0', UW, '#1a2150', '#ffd84a']],
  kt: [['정조대왕 (2024)', '#19191c', '#19191c', '#19191c', '#cfd4da'], ['정조대왕 달빛 (2026)', '#43277a', '#1b1624', '#1b1624', '#f1e6ff'], ['밀리터리 (2022)', '#ebe3cd', '#ebe3cd', '#5d6066', '#2a2b2e', { s: '#8d9095' }]],
  ssg: [['스타벅스 데이', '#00704a', UW, '#00583a', '#f3ecd8'], ['인천군 블루', '#1f5fa8', UW, '#1f5fa8', '#fff', { t: '인천' }], ['삼미 슈퍼스타즈 복각', UW, UW, '#1b2a63', '#cf1f2f', { old: 1, s: '#1b2a63', k: '#cf1f2f' }], ['태평양 돌핀스 복각', UW, UW, '#1d4fa8', '#1d4fa8', { old: 1, s: '#d6202e' }]],
  lot: [['동백', '#b5142e', UW, '#b5142e', '#fff'], ['바다 (2024)', '#8ecbea', UW, '#0e2a57', '#0e2a57', { t: 'BUSAN' }], ['유니세프', UW, UW, '#36a7dc', '#36a7dc', { s: '#36a7dc', k: '#f08a2c' }], ['밀리터리 (2017)', UW, UW, '#3b3d40', '#6b6b4a', { s: null }]],
  han: [['빙그레 화이트 (1986)', UW, UW, '#f0561d', '#1c1c1f', { old: 1, p: '#f0561d', t: '빙그레' }], ['빙그레 오렌지 (1986)', '#f0561d', '#f0561d', '#f0561d', '#fff', { old: 1, p: '#fff', t: '빙그레' }], ['레드 올드', '#c8142c', '#d3d7da', '#c8142c', '#fff', { old: 1 }], ['썸머 블루 (2025)', '#3aa0dc', UW, '#1f6fb0', '#ff6a1f']],
  nc: [['벚꽃', '#fbdfe8', UW, '#17477f', '#2f72b8', { s: '#f4a6c0' }], ['현충일 네이비', '#14264a', '#14264a', '#14264a', '#fff'], ['충무공', '#1e1d20', '#1e1d20', '#1e1d20', '#d8b25e']],
  kiw: [['히어로즈 그린 (2025)', '#1f5a3c', UW, '#1f5a3c', '#e3c064'], ['한교동 민트 (2026)', '#8fd9c8', UW, '#4fb8a4', '#740f2c'], ['버건디', '#740f2c', UW, '#740f2c', '#fff']],
  nyy: [['네이비 얼터너트 (2026)', '#132448', '#d3d7da', '#132448', '#fff'], ['플레이어스 위크엔드 (2019)', '#141416', '#141416', '#141416', '#8a8d92']],
  bos: [['마라톤 옐로 (2021)', '#ffcb2e', UW, '#6fb7e4', '#2f8fce', { t: 'BOSTON' }], ['펜웨이 그린 (2025)', '#2f5f49', UW, '#2f5f49', '#fff'], ['레드 얼터너트', '#bd3039', UW, '#0c2340', '#0c2340']],
  tor: [['나이트 모드 (2024)', '#16213a', '#16213a', '#16213a', '#5aa0ee', { t: 'TORONTO' }], ['파우더 블루', '#93c5ea', '#93c5ea', '#134a8e', '#134a8e', { old: 1 }]],
  tb: [['그릿 앤 글로우 (2024)', '#34373b', '#34373b', '#26282b', '#a6e34b', { t: 'TAMPA BAY' }], ['데블레이스 (1998)', UW, UW, '#17171a', '#4b2a83', { old: 1, t: 'DEVIL RAYS' }], ['컬럼비아 블루', '#8fbce6', UW, '#092c5c', '#fff']],
  bal: [['볼티모어 블랙 (2023)', '#17171a', '#17171a', '#17171a', '#fff', { t: 'BALTIMORE' }], ['오렌지 얼터너트', '#df4601', UW, '#17171a', '#17171a']],
  cle: [['가디언스 오브 트래픽 (2024)', '#1f3f7c', '#e5dac2', '#1f3f7c', '#ee5a55'], ['레드 얼터너트', '#d0142f', UW, '#0f2a44', '#0f2a44']],
  det: [['모터 시티 (2024)', '#0e1a30', '#0e1a30', '#0e1a30', '#3f97f0', { t: 'DETROIT' }], ['오렌지 얼터너트 (2026)', '#fa4616', UW, '#0c2340', '#0c2340'], ['네이비 얼터너트 (2026)', '#0c2340', UW, '#0c2340', '#fff']],
  min: [['1만 개의 호수 (2024)', '#1d56b4', '#1d56b4', '#1d56b4', '#ffe14a'], ['파우더 블루 (1970년대)', '#9cc9ec', '#9cc9ec', '#13294b', '#13294b', { old: 1 }]],
  kc: [['분수의 도시 네이비 (2022)', '#16264a', UW, '#16264a', '#9fd0f2'], ['파우더 블루', '#93c4ea', UW, '#0a4a9b', '#fff'], ['분수의 도시 (2026)', UW, UW, '#0a4a9b', '#c2187a', { s: '#0a4a9b' }]],
  cws: [['사우스사이드 (2021)', '#242427', '#242427', '#17171a', '#fff', { p: '#8d9096', t: 'SOUTHSIDE' }], ['불스 레드 (2025)', '#ba0c2f', '#1b1b1d', '#ba0c2f', '#fff', { p: '#26070d', ps: '#ba0c2f', t: 'CHICAGO' }], ['1983년 레트로', UW, UW, '#142a55', '#142a55', { old: 1, b: ['#142a55', '#c8102e', '#142a55'], t: 'SOX' }]],
  hou: [['스페이스 시티 (2022)', '#101f3c', '#101f3c', '#101f3c', '#ff8a3c', { t: 'SPACE CITY' }], ['스페이스 시티 화이트 (2025)', UW, UW, '#101f3c', '#eb6e1f'], ['무지개 레트로 (1975)', UW, UW, '#eb6e1f', '#101f3c', { old: 1, b: ['#ffc52f', '#ff9a2e', '#eb6e1f', '#c8302a'] }]],
  sea: [['로열 블루 (2023)', '#1b5fc1', '#17171a', '#17171a', '#ffd23c'], ['노스웨스트 그린', '#00706f', UW, '#0c2c56', '#fff']],
  tex: [['피글 크림 (2023)', '#efe6d0', '#1a1c22', '#1a1c22', '#1f2a4a', { t: 'TX' }], ['테하스 (2026)', '#a5142c', UW, '#a5142c', '#fff', { t: 'TEJAS' }], ['파우더 블루', '#93bfe8', '#93bfe8', '#93bfe8', '#0a3a83', { old: 1 }]],
  laa: [['서프 크림 (2022)', '#f0e4c8', '#f0e4c8', '#c41230', '#c41230', { t: 'ANGELS' }], ['레드 얼터너트', '#ba0021', UW, '#ba0021', '#fff']],
  ath: [['켈리 그린', '#1c8a4c', UW, '#1c8a4c', '#ffcf33'], ['새크라멘토 골드', '#f3b81f', UW, '#0b4a3a', '#0b4a3a', { t: 'SAC' }]],
  atl: [['1974 레트로 (2023)', UW, UW, '#1d4fa0', '#1d4fa0', { s: '#1d4fa0', k: '#ce1141', t: 'THE A' }], ['파우더 블루 (2026)', '#9cc9ec', UW, '#9cc9ec', '#ce1141', { t: 'ATLANTA' }], ['레드 얼터너트', '#ce1141', UW, '#13274f', '#fff']],
  phi: [['필리 미드나이트 (2024)', '#17396e', '#101d38', '#101d38', '#ffd93b', { t: 'PHILLY' }], ['파우더 블루 (1980년대)', '#93c5ea', '#93c5ea', '#7a1f3d', '#7a1f3d', { old: 1 }], ['크림 얼터너트', '#f3ead2', '#f3ead2', '#17427d', '#d6202f']],
  nym: [['지하철 그레이 (2024)', '#7d8086', '#7d8086', '#26262b', '#fff', { p: '#5b3f9b', t: 'NYC' }], ['블랙 프라이데이', '#17181c', UW, '#17181c', '#4d94f2']],
  mia: [['슈거 킹스 (2021)', '#d4213c', UW, '#1b2c55', '#fff', { p: '#b01830', ps: null, t: 'MIAMI' }], ['레트로웨이브 (2025)', '#17181c', '#17181c', '#17181c', '#2fd0d3', { s: '#ff5fa8' }], ['틸 선데이 (1993)', '#00989c', UW, '#00989c', '#fff', { old: 1, ps: '#00989c', t: 'MARLINS' }]],
  was: [['벚꽃 그레이 (2022)', '#575b62', UW, '#575b62', '#f9aec4'], ['워싱턴 블루프린트 (2025)', '#2d6fb5', UW, '#2d6fb5', '#fff', { s: '#f3b3c6' }]],
  mil: [['브루 크루 (2022)', '#86bfe8', UW, '#12284b', '#12284b', { t: 'BREW CREW' }], ['위스콘신의 호수 (2026)', '#2f7f96', UW, '#2f7f96', '#f3e8cb'], ['줄무늬 레트로 (1978)', UW, UW, '#1546a0', '#1546a0', { old: 1, p: '#1546a0' }]],
  chc: [['리글리빌 (2021)', '#101d38', '#101d38', '#101d38', '#93cdf0', { t: 'WRIGLEYVILLE' }], ['베이비 블루', '#9bc9ec', UW, '#0e3386', '#0e3386', { old: 1 }]],
  stl: [['더 루 (2024)', '#c41e3a', UW, '#c41e3a', '#fff', { t: 'THE LOU' }], ['파우더 블루', '#9ccbe9', '#9ccbe9', '#c41e3a', '#c41e3a', { old: 1 }], ['크림 얼터너트', '#f2e8cf', '#f2e8cf', '#0c2340', '#c41e3a']],
  cin: [['신시내티 블랙 (2023)', '#1a1a1c', '#1a1a1c', '#1a1a1c', '#ff3a4d', { t: 'CINCY' }], ['올 레드 (2026)', '#b8001c', '#b8001c', '#b8001c', '#fff', { p: '#1a1a1c' }]],
  pit: [['피츠버그 골드 (2023)', '#fdb827', '#1a1a1c', '#1a1a1c', '#1a1a1c', { t: 'PGH' }], ['블랙 앤 골드 (2026)', '#1a1a1c', '#1a1a1c', '#1a1a1c', '#fdb827']],
  lad: [['로스 다저스 (2021)', '#1560a8', '#1560a8', '#1560a8', '#fff', { t: 'DODGERS' }], ['꿈의 도시 (2024)', '#f4ecd9', UW, '#1560a8', '#1560a8']],
  sd: [['샌디에이고 선셋 (2022)', UW, UW, '#e8408a', '#e8408a', { s: '#3fcdb0', k: '#ffc425' }], ['옵시디언 (2026)', '#1d1a26', '#e9dfca', '#1d1a26', '#ffb02e'], ['브라운 얼터너트', '#3a2a20', UW, '#3a2a20', '#ffc425']],
  sf: [['금문교 안개 (2021)', UW, UW, '#fd5a1e', '#fd5a1e', { s: '#fd5a1e' }], ['베이 뮤직 블랙 (2025)', '#17171a', '#17171a', '#17171a', '#b48be8'], ['오렌지 프라이데이', '#fd5a1e', '#f3ead2', '#24211f', '#24211f']],
  ari: [['세르피엔테스 (2021)', '#d9c08c', UW, '#d9c08c', '#1c1c1f', { t: 'SERPIENTES' }], ['세르피엔테스 퍼플 (2025)', '#4a2378', UW, '#4a2378', '#46c8bf', { t: 'SERPIENTES' }], ['퍼플 레트로 (2001)', UW, UW, '#4a2378', '#4a2378', { old: 1, p: '#4a2378' }]],
  col: [['로키산맥 그린 (2022)', '#2f5b46', UW, '#2f5b46', '#fff', { t: 'COLORADO' }], ['콜로라도 노을 (2025)', '#5b3f9b', UW, '#5b3f9b', '#ffb06b', { s: '#8fc6ee', k: '#ff8a5c' }], ['퍼플 먼데이', '#33006f', UW, '#33006f', '#d6dce2']],
};
const HPS = { nyy: '#132448', chc: '#0e3386', phi: '#d6202f', col: '#33006f', nym: '#0a3f86', cws: '#27251f', sd: '#7a5c40', lg: '#17171a' }; // 줄무늬가 기본인 홈 유니폼
const uniGold = S => { const t = teamById(S.team); return t && t.lg === 'mlb' && S.rings.some(r => r.y === S.year - 1 && r.t === S.team); }; // 우승 다음 해, 금색 글자
const uniL = S => [['기본'], ...(UNIR[S.team] || []), ...(uniGold(S) ? [['우승 기념 골드', UW, UW, teamById(S.team).c1, '#b8871b', { s: teamById(S.team).c1 }]] : [])];
const lum = c => hex(c).getHSL({}).l;
let uniX = 0; // 더블헤더 두 번째 경기면 1
const uniQ = {}; function uniOn(S) { // 이번 경기에 입을 유니폼. 한 바퀴를 다 돌기 전에는 같은 옷이 나오지 않는다
  if (S.hs || S.guest || !isTop(S)) return uniL(S)[0]; const L = uniL(S), q = uniQ[S.id + S.team + S.year + L.length] ||= (() => { const r = seeded('uni' + S.id + S.team + S.year), a = L.slice(); for (let i = a.length - 1; i > 0; i--) { const j = r() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; })(); const P = S.phase === 'post' && S.post, g = P ? (P.i || 0) * 2 + (P.w || 0) + (P.l || 0) : 0; return q[(S.wk + g + (uniX ? q.length >> 1 : 0)) % q.length];
}
const rlum = c => { const h = hex(c); return .2126 * h.r + .7152 * h.g + .0722 * h.b + .05; }; // three가 이미 선형 값으로 바꿔 둔다
const uniCon = (a, b) => { a = rlum(a); b = rlum(b); return Math.max(a, b) / Math.min(a, b); };
const uniEdge = u => { const m = c => Math.min(uniCon(c, u[1]), uniCon(c, u[4])); return uniCon(u[1], u[4]) >= 2.6 ? undefined : m(u[3]) >= 2 ? u[3] : m('#fff') > m('#17171a') ? '#fff' : '#17171a'; }; // 바탕과 글자색이 비슷하면 테두리를 두른다
const uniOld = u => !!(u[5] && u[5].old);
{ const kit0 = Stage.kit; Stage.kit = function (t, home, p, o = {}) {
  const r = kit0.call(this, t, home, p, o); if (home && t && HPS[t.id] && !('stripe' in o)) r.stripe = HPS[t.id]; if (!S || S.guest || Stage.plain || !t || t.id !== S.team) return r; const u = uniOn(S); if (!u[1]) return r;
  const x = u[5] || {}, c = { jersey: u[1], pants: u[2], cap: u[3], numC: u[4], sock: x.k || u[3], sleeve: 's' in x ? x.s : null, stripe: x.p, ps: x.ps, bands: x.b, cuff: x.u, edge: uniEdge(u), ...(x.t ? { text: x.t } : {}) }, q = { ...r, ...c }; for (const k of Object.keys(c)) if (k in o && k !== 'numC') q[k] = o[k]; return q; }; }
const BNDT = {}, bandTex = (a, b) => BNDT[a + b] ||= canvasTex(8, 256, x => { x.fillStyle = a; x.fillRect(0, 0, 8, 256); const h = 13; b.forEach((c, i) => { x.fillStyle = c; x.fillRect(0, 158 + i * h, 8, h + .5); }); });
const bandGeo = () => G0.torsoB ||= (() => { const g = G0.torso.clone(), p = g.attributes.position, v = g.attributes.uv; g.computeBoundingBox(); const { min, max } = g.boundingBox; for (let i = 0; i < p.count; i++) v.setXY(i, .5, (p.getY(i) - min.y) / (max.y - min.y)); return g; })(); // 가슴 띠는 높이에 맞춰 칠한다
const STRT = {}; const stripeTex = (a, b) => STRT[a + b] ||= (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 8; const x = c.getContext('2d'); x.fillStyle = a; x.fillRect(0, 0, 256, 8); x.fillStyle = b; for (let i = 0; i < 26; i++) x.fillRect(i * 256 / 26, 0, 1.8, 8); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; if ('colorSpace' in t) t.colorSpace = THREE.SRGBColorSpace; return t; })();
function cleanUni(S) { // 예전에 코인으로 산 유니폼은 그 값을 한 번 돌려준다
  const o = S.un && Array.isArray(S.un.o) ? [...new Set(S.un.o.filter(k => typeof k === 'string' && Object.hasOwn(UNIC, k)))] : [], v = o.reduce((a, k) => a + UNIC[k], 0); delete S.un; if (v) S.coin = (Number.isFinite(S.coin) ? S.coin : 0) + v;
}
