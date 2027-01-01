// 두 번째 이름: 능력, 확률, 저장
const POW = {
  str: { n: '괴력', r: 0, c: '#e8642c', d: '#5a1c10', sk: '지진 강타', desc: '땅을 내리쳐 주변 적을 모두 띄워요.', tr: '기본 공격 피해 25% 증가', cd: 6, st: 'stun', a: '대지의', b: '지각 붕괴' },
  spd: { n: '신속', r: 0, c: '#f2c230', d: '#5c3c05', sk: '잔상 질주', desc: '잔상을 남기며 적 다섯을 연달아 쳐요.', tr: '이동 속도 20% 증가', cd: 6, st: 'stun', a: '초고속', b: '백연타' },
  ice: { n: '빙결', r: 0, c: '#7fdcf0', d: '#123f57', sk: '서리 숨', desc: '앞쪽의 적을 3초 동안 얼려요.', tr: '마무리 공격이 적을 얼림', cd: 7, st: 'freeze', a: '얼어붙은', b: '눈보라' },
  mag: { n: '자력', r: 0, c: '#9fb2bd', d: '#27333c', sk: '고철 투척', desc: '버려진 차를 끌어와 적에게 던져요.', tr: '받는 피해 20% 감소', cd: 7, st: 'pull', a: '강철의', b: '고철 폭풍' },
  ele: { n: '번개', r: 1, c: '#46c8ff', d: '#0c2b63', sk: '사슬 번개', desc: '가까운 적 여섯에게 번개가 옮겨 붙어요.', tr: '마무리 공격이 옆 적에게 감전', cd: 6, st: 'stun', a: '벼락의', b: '천둥 심판' },
  psy: { n: '염력', r: 1, c: '#f06bb0', d: '#571541', sk: '들어 올리기', desc: '적 넷을 공중에 띄웠다가 내리꽂아요.', tr: '마무리 공격 범위 2배', cd: 8, st: 'lift', a: '보이지 않는', b: '정신 폭발' },
  fir: { n: '불꽃', r: 1, c: '#ff5a2e', d: '#5f0f12', sk: '화염 폭풍', desc: '불기둥을 일으켜 적을 오래 태워요.', tr: '마무리 공격이 적을 태움', cd: 7, st: 'burn', a: '타오르는', b: '불기둥' },
  sha: { n: '그림자', r: 1, c: '#a7a0c8', d: '#17131f', sk: '그림자 습격', desc: '적들의 뒤로 순간이동해 급소를 쳐요.', tr: '완벽 회피가 쉬워짐', cd: 7, st: 'stun', a: '어둠 속', b: '그림자 군단' },
  gra: { n: '중력', r: 2, c: '#3ad6b0', d: '#06302f', sk: '작은 블랙홀', desc: '적을 한 점으로 빨아들인 뒤 터뜨려요.', tr: '공중에서 한 번 더 점프', cd: 9, st: 'pull', a: '무너지는', b: '블랙홀' },
  tim: { n: '시간', r: 2, c: '#f4e7b0', d: '#4b3a1a', sk: '멈춘 1초', desc: '4초 동안 적이 거의 멈추고 체력을 회복해요.', tr: '모든 기술 대기 시간 20% 감소', cd: 11, st: 'slow', a: '영원한', b: '멈춘 세계' },
  sun: { n: '태양', r: 2, c: '#ffd75e', d: '#7a2206', sk: '빛의 창', desc: '앞으로 거대한 빛줄기를 쏴요.', tr: '체력이 조금씩 회복됨', cd: 9, st: 'burn', a: '눈부신', b: '초신성' }
};
const RAR = ['일반', '희귀', '전설'], ODDS = [0.62, 0.3, 0.08];
const COST = 10, COST10 = 90, MAXLV = 5;
const ICON = {
  str: 'M5 11V7a2 2 0 014 0 2 2 0 014 0 2 2 0 014 0v1a2 2 0 013 2v4c0 4-3 7-7 7s-8-3-8-7z', spd: 'M13 2L6 11h5l-4 11 12-14h-6l4-6zM2 7h5M1 12h3M2 17h3',
  ice: 'M12 2v20M3.5 7l17 10M20.500 7l-17 10M9 3.500l3 3 3-3M9 20.500l3-3 3 3', mag: 'M5 3h4v9a3 3 0 006 0V3h4v9a7 7 0 01-14 0zM5 7h4M15 7h4',
  ele: 'M14 1L4 14h7l-2 9 11-14h-7z', psy: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 8a4 4 0 100 8 4 4 0 000-8', fir: 'M12 2c1 5 7 7 7 13a7 7 0 01-14 0c0-3 2-5 3-7 1 2 2 3 3 3 1-3 0-6 1-9z',
  sha: 'M12 2a8 8 0 00-8 8v12l3-3 3 3 2-3 2 3 3-3 3 3V10a8 8 0 00-8-8zM9 9v3M15 9v3', gra: 'M12 9a3 3 0 100 6 3 3 0 000-6M2 15c3 4 17-1 20-6M4 6c6-5 16 0 16 7M20 18c-6 5-16 0-16-7',
  tim: 'M12 2a10 10 0 100 20 10 10 0 000-20M12 6v6l4 3', sun: 'M12 7a5 5 0 100 10 5 5 0 000-10M12 1v3M12 20v3M1 12h3M20 12h3M4 4l2 2M18 18l2 2M4 20l2-2M18 6l2-2'
};
const icon = k => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[k]}" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
const KEY = 'second-name-v1';
const fresh = () => ({
  step: 0, shard: 0, part: 0, own: {}, main: null, sub: null, pity: 0, pity2: 0, pulls: 0,
  st: { grade: 50, bond: 50, rep: 40, sus: 10 }, f: {}, up: { hp: 0, atk: 0, line: 0 }, patrol: 0, done: false,
  me: { f: '이', g: '하람' },
  suit: { name: '제로', main: '#1597a5', sub: '#16202b', acc: '#f07a2e', mask: 2, cape: 2, emb: 4 }, mute: false
});
let S = fresh();
try { const o = JSON.parse(localStorage.getItem(KEY)); if (o && typeof o === 'object') { const d = fresh(); S = { ...d, ...o, st: { ...d.st, ...o.st }, up: { ...d.up, ...o.up }, suit: { ...d.suit, ...o.suit }, me: { ...d.me, ...o.me } }; } } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
const stat = (k, v) => { S.st[k] = Math.max(0, Math.min(100, S.st[k] + v)); };
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// 뽑기: 10번 안에 희귀 이상, 40번 안에 전설을 보장해요.
function pullOne() {
  S.pulls++; S.pity++; S.pity2++;
  const x = Math.random();
  let r = x < ODDS[2] ? 2 : x < ODDS[2] + ODDS[1] ? 1 : 0;
  if (S.pity2 >= 40) r = 2; else if (S.pity >= 10 && r < 1) r = 1;
  if (r >= 1) S.pity = 0;
  if (r === 2) S.pity2 = 0;
  const ks = Object.keys(POW).filter(k => POW[k].r === r), k = ks[Math.random() * ks.length | 0];
  const was = S.own[k] || 0, back = was >= MAXLV ? [3, 8, 25][r] : 0;
  S.own[k] = Math.min(MAXLV, was + 1);
  S.shard += back;
  if (!S.main) S.main = k; else if (!S.sub && k !== S.main) S.sub = k;
  return { k, r, isNew: !was, lv: S.own[k], back };
}
function draw(n) {
  const c = n === 10 ? COST10 : COST;
  if (S.shard < c) return null;
  S.shard -= c; const o = []; for (let i = 0; i < n; i++) o.push(pullOne());
  save(); return o;
}
const last = w => { const c = w.charCodeAt(w.length - 1) - 44032; return c >= 0 && c < 11172 && c % 28 > 0; }; // 받침이 있는지
const full = () => S.me.f + S.me.g, call = () => S.me.g + (last(S.me.g) ? '아' : '야'), soft = () => S.me.g + (last(S.me.g) ? '이' : ''); // 이름, 부를 때, 이어 말할 때
const ultName = () => S.main ? POW[S.main].a + ' ' + POW[S.sub || S.main].b : '';
