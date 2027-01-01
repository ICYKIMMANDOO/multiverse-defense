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
  sun: { n: '태양', r: 2, c: '#ffd75e', d: '#7a2206', sk: '빛의 창', desc: '앞으로 거대한 빛줄기를 쏴요.', tr: '체력이 조금씩 회복됨', cd: 9, st: 'burn', a: '눈부신', b: '초신성' },
  web: { n: '거미줄', r: 0, c: '#dfeeff', d: '#1d2f5c', sk: '그물 사격', desc: '가까운 적 다섯을 거미줄로 4초 동안 묶어요.', tr: '줄 타기 최고 속도 15% 증가', cd: 7, st: 'stun', a: '촘촘한', b: '거미집' },
  shd: { n: '방패', r: 0, c: '#5aa0ff', d: '#12275c', sk: '튕기는 방패', desc: '던진 방패가 적 여섯 사이를 튕기고 돌아와요.', tr: '앞에서 오는 피해 30% 감소', cd: 6, st: 'stun', a: '꺾이지 않는', b: '방패 행진' },
  bow: { n: '활', r: 0, c: '#7be07a', d: '#123f2c', sk: '폭발 화살', desc: '적을 쫓는 화살 다섯 발을 쏘고 마지막 발은 터져요.', tr: '공중에서 주는 피해 40% 증가', cd: 6, st: 'burn', a: '백발백중', b: '화살비' },
  bea: { n: '야수', r: 0, c: '#ffb14a', d: '#4a1f0c', sk: '발톱 난무', desc: '적 사이를 뛰어다니며 발톱으로 여섯 번 할퀴어요.', tr: '기본 공격이 맞을 때마다 체력 회복', cd: 6, st: 'stun', a: '굶주린', b: '맹수의 밤' },
  siz: { n: '크기 변환', r: 0, c: '#ff7a6a', d: '#571a2a', sk: '거인의 발', desc: '순간 다섯 배로 커져서 땅을 밟아요.', tr: '최대 체력 30 증가', cd: 8, st: 'stun', a: '하늘을 가린', b: '거인의 주먹' },
  wnd: { n: '폭풍', r: 0, c: '#a8f0e0', d: '#124a52', sk: '회오리', desc: '앞으로 나아가는 회오리가 적을 휘감아 올려요.', tr: '천천히 떨어지고 공중에서 더 빨리 움직임', cd: 8, st: 'lift', a: '휘몰아치는', b: '태풍의 눈' },
  gum: { n: '고무 몸', r: 0, c: '#ff9ac0', d: '#5c1a44', sk: '늘어나는 주먹', desc: '커다란 주먹을 쭉 뻗어 멀리 날려 버려요.', tr: '기본 공격이 옆의 적 하나를 더 때림', cd: 5, st: 'stun', a: '끝없이 늘어나는', b: '주먹 소나기' },
  ham: { n: '천둥 망치', r: 1, c: '#9fd0ff', d: '#1a2a66', sk: '돌아오는 망치', desc: '던진 망치가 적을 뚫고 갔다가 번개와 함께 돌아와요.', tr: '마무리 공격이 땅을 울려 주변 적을 띄움', cd: 7, st: 'stun', a: '하늘을 부르는', b: '망치질' },
  arm: { n: '강철 갑옷', r: 1, c: '#ff6a4a', d: '#5a1414', sk: '유도 미사일', desc: '어깨에서 미사일 여덟 발이 나가 적을 쫓아가요.', tr: '12초마다 보호막이 공격을 한 번 막음', cd: 7, st: 'burn', a: '완전 무장', b: '일제 사격' },
  pha: { n: '투과', r: 1, c: '#c9b8ff', d: '#2b1f5c', sk: '유령 돌진', desc: '적들의 몸을 통과한 뒤 안쪽에서 충격을 터뜨려요.', tr: '20% 확률로 공격이 몸을 그냥 지나감', cd: 7, st: 'slow', a: '잡히지 않는', b: '유령의 손' },
  por: { n: '차원문', r: 1, c: '#ffa640', d: '#4a2408', sk: '차원문 난타', desc: '적 다섯의 옆에 문을 열고 주먹을 쏟아부어요.', tr: '회피할 때 문을 지나 훨씬 멀리 이동', cd: 7, st: 'pull', a: '문 너머의', b: '천 개의 주먹' },
  sym: { n: '검은 물결', r: 1, c: '#b04aff', d: '#1a0c2e', sk: '촉수 습격', desc: '검은 촉수로 적 다섯을 끌어와 한꺼번에 터뜨려요.', tr: '체력이 낮을수록 피해 증가 (최대 50%)', cd: 8, st: 'pull', a: '속삭이는', b: '검은 해일' },
  abs: { n: '흡수', r: 1, c: '#6fffb0', d: '#0c3f34', sk: '생명 흡수', desc: '주변 적의 힘을 빨아들여 내 체력을 채워요.', tr: '필살기 칸이 30% 빨리 참', cd: 9, st: 'slow', a: '모두 삼키는', b: '끝없는 허기' },
  cha: { n: '혼돈', r: 2, c: '#ff3f5f', d: '#4a0820', sk: '현실 뒤집기', desc: '적마다 얼음, 불, 거미줄, 폭발, 축소 중 하나가 일어나요.', tr: '마무리 공격이 무작위 효과를 일으킴', cd: 9, st: 'lift', a: '뒤집힌', b: '붉은 현실' },
  cos: { n: '별빛', r: 2, c: '#8fb4ff', d: '#1c1560', sk: '유성우', desc: '떠올라서 적을 쫓는 별 열네 개를 쏟아부어요.', tr: '필살기 피해 30% 증가', cd: 9, st: 'burn', a: '은하를 건너온', b: '별의 비' },
  end: { n: '소멸', r: 2, c: '#d9a0ff', d: '#25103f', sk: '마지막 신호', desc: '체력이 절반 아래인 적을 먼지로 만들어요. 나머지는 크게 다쳐요.', tr: '적을 쓰러뜨릴 때마다 기술 대기 시간 1초 감소', cd: 12, st: 'slow', a: '모든 것의', b: '마지막 먼지' },
  mul: { n: '평행세계', r: 2, c: '#60ffd8', d: '#0d2f5c', sk: '또 다른 나들', desc: '다른 세계의 나 셋을 불러 함께 싸워요.', tr: '보조 능력의 기술 피해 30% 증가', cd: 12, st: 'stun', a: '무한히 겹친', b: '평행 연합' }
};
// 특별한 조합: 둘을 함께 쓰면 필살기 이름이 바뀌고 피해가 40% 늘어요.
const TEAM = [['web', 'ele', '감전된 거미집'], ['ham', 'ele', '하늘이 쪼개지는 날'], ['arm', 'sun', '가슴 속의 태양'], ['shd', 'str', '무너지지 않는 벽'], ['bow', 'fir', '불새의 화살'], ['ice', 'wnd', '영하의 폭풍'], ['psy', 'cha', '붉은 꿈의 지배자'], ['gra', 'cos', '은하가 접히는 밤'], ['sha', 'sym', '한밤의 괴물'], ['spd', 'tim', '시간보다 먼저'], ['por', 'mul', '모든 세계의 문'], ['siz', 'gum', '구름 위의 주먹'], ['mag', 'arm', '강철 군단'], ['end', 'tim', '시계가 멎는 날'], ['bea', 'sym', '검은 송곳니'], ['pha', 'sha', '보이지 않는 심장'], ['abs', 'end', '마지막 한 모금'], ['shd', 'ham', '나란히 선 두 전설'], ['web', 'arm', '강철 거미'], ['cha', 'mul', '갈라진 현실']];
const team = (a = S.main, b = S.sub) => TEAM.find(t => t[0] === a && t[1] === b || t[0] === b && t[1] === a);
const RAR = ['일반', '희귀', '전설'], ODDS = [0.62, 0.3, 0.08];
const COST = 10, COST10 = 90, MAXLV = 5;
const ICON = {
  str: 'M5 11V7a2 2 0 014 0 2 2 0 014 0 2 2 0 014 0v1a2 2 0 013 2v4c0 4-3 7-7 7s-8-3-8-7z', spd: 'M13 2L6 11h5l-4 11 12-14h-6l4-6zM2 7h5M1 12h3M2 17h3',
  ice: 'M12 2v20M3.5 7l17 10M20.500 7l-17 10M9 3.500l3 3 3-3M9 20.500l3-3 3 3', mag: 'M5 3h4v9a3 3 0 006 0V3h4v9a7 7 0 01-14 0zM5 7h4M15 7h4',
  ele: 'M14 1L4 14h7l-2 9 11-14h-7z', psy: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 8a4 4 0 100 8 4 4 0 000-8', fir: 'M12 2c1 5 7 7 7 13a7 7 0 01-14 0c0-3 2-5 3-7 1 2 2 3 3 3 1-3 0-6 1-9z',
  sha: 'M12 2a8 8 0 00-8 8v12l3-3 3 3 2-3 2 3 3-3 3 3V10a8 8 0 00-8-8zM9 9v3M15 9v3', gra: 'M12 9a3 3 0 100 6 3 3 0 000-6M2 15c3 4 17-1 20-6M4 6c6-5 16 0 16 7M20 18c-6 5-16 0-16-7',
  tim: 'M12 2a10 10 0 100 20 10 10 0 000-20M12 6v6l4 3', sun: 'M12 7a5 5 0 100 10 5 5 0 000-10M12 1v3M12 20v3M1 12h3M20 12h3M4 4l2 2M18 18l2 2M4 20l2-2M18 6l2-2',
  web: 'M12 2v20M2 12h20M5 5l14 14M19 5L5 19M12 7l4 2 1 3-1 4-4 1-4-1-1-4 1-3zM12 3l6 3 3 6-3 6-6 3-6-3-3-6 3-6z', shd: 'M12 2a10 10 0 100 20 10 10 0 000-20M12 6a6 6 0 100 12 6 6 0 000-12M12 10a2 2 0 100 4 2 2 0 000-4', bow: 'M6 3c9 2 13 9 12 18M6 3l12 18M3 21L20 4M20 4h-5M20 4v5',
  bea: 'M5 3c0 7 1 13 4 18M11 2c0 8 1 14 4 20M17 3c0 6 1 11 3 16', siz: 'M14 10l7-7M21 3h-6M21 3v6M10 14l-7 7M3 21h6M3 21v-6', wnd: 'M3 5h18M5 9h13M8 13h10M9 17h6M11 21h3', gum: 'M2 15c3-6 5 4 8-1s3-4 5-5M15 6h4a3 3 0 013 3v2a3 3 0 01-3 3h-4z',
  ham: 'M5 3h13v7H5zM11 10v12M9 22h4', arm: 'M12 2l9 4v6c0 5-4 8-9 10-5-2-9-5-9-10V6zM12 8l4 2v4l-4 2-4-2v-4z', pha: 'M9 4a8 8 0 100 16M15 4a8 8 0 010 16M12 2v3M12 9v2M12 14v2M12 19v3', por: 'M12 3c5 0 7 4 7 9s-2 9-7 9-7-4-7-9 2-9 7-9M12 8c2 0 3 2 3 4s-1 4-3 4-3-2-3-4 1-4 3-4M2 4l2 2M22 20l-2-2',
  sym: 'M12 3c4 0 6 3 6 6 0 4 4 3 4 7M12 3c-4 0-6 3-6 6 0 4-4 3-4 7M9 12c0 4-3 5-2 9M15 12c0 4 3 5 2 9M9 8l2 1M15 8l-2 1', abs: 'M12 12c0-3 4-3 4 0s-4 6-8 3-2-10 4-10 10 5 9 10-6 7-10 7', cha: 'M3 5l8 5-4 4 8 1-3 6 9-2M13 3l-1 5 8-2M4 19l3-2', cos: 'M12 2l2.500 7.500L22 12l-7.500 2.500L12 22l-2.500-7.500L2 12l7.500-2.500z', end: 'M12 3a7 7 0 00-7 7c0 5 7 11 7 11M15 5h.01M18 8h.01M19 12h.01M17 15h.01M15 19h.01M13 9h.01', mul: 'M8 4a4 4 0 100 8M16 4a4 4 0 110 8M12 3a4 4 0 100 8 4 4 0 000-8M4 21c0-4 2-6 4-6M20 21c0-4-2-6-4-6M8 21c0-4 1-7 4-7s4 3 4 7'
};
const icon = k => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[k]}" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
const KEY = 'second-name-v1';
const fresh = () => ({
  step: 0, shard: 0, part: 0, own: {}, main: null, sub: null, pity: 0, pity2: 0, pulls: 0,
  st: { grade: 50, bond: 50, rep: 40, sus: 10 }, f: {}, up: { hp: 0, atk: 0, line: 0 }, patrol: 0, done: false, dex: 0, rl: {}, rel: [], ally: null, tower: 0, ach: [], cnt: {}, tm: [],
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
const ultName = () => !S.main ? '' : team() ? team()[2] : POW[S.main].a + ' ' + POW[S.sub || S.main].b;
