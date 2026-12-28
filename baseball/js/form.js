// 풀카운트 — 타격폼과 투구폼: 유저가 고른 조각으로 동작을 만든다. 상대 선수는 이름마다 고유한 폼을 갖는다
const BATF = {
  st: { n: '스탠스', o: {
    std: ['기본', '두루 무난한 자세'], open: ['오픈', '앞발을 빼고 투수를 바라봐요'], close: ['클로즈드', '앞발을 홈 쪽으로 넣어요'], low: ['웅크리기', '허리를 숙여 존을 좁혀요'], tall: ['꼿꼿이', '두 발을 모으고 우뚝 서요'],
    wide: ['넓게', '다리를 벌려 낮게 버텨요'], high: ['높은 손', '배트를 머리 위로 치켜들어요'], flat: ['눕힌 배트', '배트를 어깨 뒤로 눕혀요'], drop: ['낮은 손', '손을 허리 쪽에 두고 기다려요'] } },
  ld: { n: '앞발 동작', o: { tap: ['토탭', '발끝으로 살짝 찍어요'], kick: ['레그킥', '무릎을 높이 들어요'], slide: ['슬라이드', '앞으로 미끄러지듯 내디뎌요'], none: ['노스텝', '발을 거의 떼지 않아요'] } },
  wg: { n: '배트 흔들기', o: { still: ['멈춤', '미동도 없이 기다려요'], std: ['가볍게', '살짝 리듬을 타요'], big: ['크게', '배트를 크게 돌려요'] } },
  fn: { n: '피니시', o: { two: ['두 손', '끝까지 두 손으로 감아요'], one: ['한 손', '뒷손을 놓고 시원하게'], high: ['높은 피니시', '배트를 하늘로 뿌려요'] } },
};
const PITF = {
  sl: { n: '팔 각도', o: { over: ['오버핸드', '공이 더 크게 떨어져요'], tq: ['스리쿼터', '균형 잡힌 궤적이에요'], side: ['사이드암', '공이 더 크게 옆으로 휘어요'], sub: ['언더핸드', '땅에서 솟아오르는 공이에요'] } },
  wu: { n: '준비 자세', o: { set: ['가슴 앞', '글러브를 가슴에 모아요'], belt: ['벨트 앞', '손을 낮게 두고 멈춰요'], face: ['얼굴 앞', '글러브로 눈 밑을 가려요'], wind: ['와인드업', '두 손을 머리 위로 올려요'] } },
  lg: { n: '다리 동작', o: { std: ['기본', '무릎을 가슴까지 들어요'], high: ['하이킥', '발을 머리 높이로 차올려요'], quick: ['슬라이드 스텝', '낮고 빠르게 내디뎌요'], twist: ['토네이도', '등을 보일 만큼 몸을 꼬아요'], hold: ['멈춤 동작', '다리를 든 채 한 박자 쉬어요'] } },
};
const FB0 = { st: 'std', ld: 'tap', wg: 'std', fn: 'two' }, FP0 = { sl: 'tq', wu: 'set', lg: 'std' };
const cleanForm = (f, T, D) => Object.fromEntries(Object.keys(T).map(k => [k, f && typeof f[k] === 'string' && Object.hasOwn(T[k].o, f[k]) ? f[k] : D[k]]));
const randForm = (T, r = Math.random) => Object.fromEntries(Object.keys(T).map(k => { const a = Object.keys(T[k].o); return [k, a[r() * a.length | 0]]; }));
const formMemo = {};
function batForm(p) { if (!p || p.fb) return p && p.fb || FB0; if (p.me || !p.name) return FB0; return formMemo['b' + p.name] ||= randForm(BATF, seeded('b' + p.name)); }
function pitForm(p) { // 상대 투수는 스리쿼터와 오버핸드가 흔하고 옆구리 투수는 가끔
  if (!p || p.fp) return p && p.fp || FP0; if (p.me || !p.name) return FP0; const k = 'p' + p.name; if (formMemo[k]) return formMemo[k]; const r = seeded(k), f = randForm(PITF, r), v = r(); f.sl = v < .5 ? 'tq' : v < .8 ? 'over' : v < .93 ? 'side' : 'sub'; if (f.lg === 'twist' && r() < .7) f.lg = 'std'; return formMemo[k] = f;
}
// 팔 각도에 따른 공의 출발점과 휘는 정도
const SLOT = { over: { x: .2, y: 2.12, h: .82, v: 1.14 }, tq: { x: .42, y: 1.95, h: 1, v: 1 }, side: { x: .78, y: 1.42, h: 1.22, v: .8 }, sub: { x: .7, y: .84, h: 1.12, v: .74 } };
const relOf = p => { const s = SLOT[pitForm(p).sl]; return [-s.x * p.hand, s.y, -16.9]; };
function moveOf(type, p) { const c = PITCH[type], f = .72 + (prOf(p, type).m - 50) * .009, s = SLOT[pitForm(p).sl]; return [c.bx * f * p.hand * s.h, c.by * f * s.v + (s === SLOT.sub && c.sp > .94 ? .05 : 0)]; }
/* 구종 능력치: 구종마다 v(구속) c(제구) m(움직임)을 0~99로 따로 키운다. 상대 투수는 모든 구종이 같은 값을 쓴다 */
const PUP = { v: ['구속', '공이 더 빨라져요'], c: ['제구', '노린 곳에 더 정확히 꽂혀요'], m: ['움직임', '더 크게 휘고 떨어져요'] };
const PU_STEP = 3, puCost = v => v < 75 ? 1 : v < 90 ? 2 : 3;
const prOf = (p, k) => p.pr && p.pr[k] || { v: p.vel, c: p.ctl, m: p.brk };
const kmhOf = (p, k) => topSpeed(prOf(p, k).v) * PITCH[k].sp;
const prMix = r => r.v * .33 + r.c * .35 + r.m * .32;
const cleanPr = (o, keys, d) => Object.fromEntries(keys.map(k => { const u = o && typeof o === 'object' && Object.hasOwn(o, k) && o[k] || {}; return [k, Object.fromEntries(Object.keys(PUP).map(a => [a, Number.isFinite(u[a]) ? clamp(Math.round(u[a]), 20, 99) : d[a]]))]; }));
