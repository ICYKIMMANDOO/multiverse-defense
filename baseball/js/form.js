// 풀카운트 — 타격폼과 투구폼: 유저가 고른 조각으로 동작을 만든다. 상대 선수는 이름마다 고유한 폼을 갖는다
const BATF = {
  st: { n: '스탠스', o: {
    std: ['기본', '두루 무난한 자세'], open: ['오픈', '앞발을 빼고 투수를 바라봐요'], close: ['클로즈드', '앞발을 홈 쪽으로 넣어요'], low: ['웅크리기', '허리를 숙여 존을 좁혀요'], tall: ['꼿꼿이', '두 발을 모으고 우뚝 서요'],
    wide: ['넓게', '다리를 벌려 낮게 버텨요'], high: ['높은 손', '배트를 머리 위로 치켜들어요'], flat: ['눕힌 배트', '배트를 어깨 뒤로 눕혀요'], drop: ['낮은 손', '손을 허리 쪽에 두고 기다려요'],
    crane: ['외다리', '앞발을 든 채 한 발로 버텨요'], squat: ['기마 자세', '허리를 세우고 깊게 앉아요'], point: ['배트 겨누기', '배트 끝을 투수 쪽으로 뻗어요'], hug: ['세운 배트', '배트를 가슴 앞에 곧게 세워요'], back: ['뒷발 중심', '몸을 뒤로 눌러 힘을 모아요'], cross: ['앞으로 숙이기', '상체를 홈 위로 깊게 숙여요'],
    wopen: ['활짝 열기', '앞발을 크게 빼고 투수를 마주 봐요', 1], xwide: ['아주 넓게', '두 발을 끝까지 벌리고 버텨요', 1], feet: ['발 붙이기', '두 발을 거의 붙이고 서요', 1], lazy: ['느긋하게', '힘을 빼고 배트를 편하게 걸쳐요', 1], wclose: ['깊게 닫기', '등번호가 보일 만큼 앞발을 넣어요', 1] } },
  ld: { n: '앞발 동작', o: { tap: ['토탭', '발끝으로 살짝 찍어요'], kick: ['레그킥', '무릎을 높이 들어요'], slide: ['슬라이드', '앞으로 미끄러지듯 내디뎌요'], none: ['노스텝', '발을 거의 떼지 않아요'], sky: ['하이 레그킥', '무릎을 가슴까지 끌어올려요'], pull: ['당겨 들기', '앞발을 뒤로 접었다 내디뎌요'], inn: ['모아 딛기', '두 발을 모았다가 내디뎌요'], heel: ['뒤꿈치 들기', '무릎을 안으로 모으고 뒤꿈치만 들어요', 1], step: ['단계 스텝', '열린 발을 끌어와 닫으며 내디뎌요', 1] } },
  wg: { n: '배트 흔들기', o: { still: ['멈춤', '미동도 없이 기다려요'], std: ['가볍게', '살짝 리듬을 타요'], big: ['크게', '배트를 크게 돌려요'], circ: ['빙글빙글', '배트 끝으로 원을 그려요'], hop: ['통통', '무릎으로 박자를 타요'] } },
  fn: { n: '피니시', o: { two: ['두 손', '끝까지 두 손으로 감아요'], one: ['한 손', '뒷손을 놓고 시원하게'], high: ['높은 피니시', '배트를 하늘로 뿌려요'], knee: ['무릎 피니시', '뒷무릎이 땅에 닿을 만큼 앉아요'], wrap: ['끝까지 감기', '몸을 돌려 배트를 등까지 감아요'] } },
};
const PITF = {
  sl: { n: '팔 각도', o: { over: ['오버핸드', '공이 더 크게 떨어져요'], tq: ['스리쿼터', '균형 잡힌 궤적이에요'], side: ['사이드암', '공이 더 크게 옆으로 휘어요'], sub: ['언더핸드', '땅에서 솟아오르는 공이에요'], htq: ['하이 스리쿼터', '살짝 높은 팔, 조금 더 떨어져요'], ltq: ['로 스리쿼터', '살짝 낮은 팔, 조금 더 휘어요'], xsub: ['극단 언더핸드', '손이 땅을 스칠 만큼 낮게 던져요', 1] } },
  wu: { n: '준비 자세', o: { set: ['가슴 앞', '글러브를 가슴에 모아요'], belt: ['벨트 앞', '손을 낮게 두고 멈춰요'], face: ['얼굴 앞', '글러브로 눈 밑을 가려요'], wind: ['와인드업', '두 손을 머리 위로 올려요'], deep: ['큰 와인드업', '두 손을 머리 뒤까지 넘겨요'], out: ['앞으로 내밀기', '글러브를 타자 쪽으로 뻗어요'], bow: ['숙이기', '허리를 숙이고 사인을 노려봐요'], ear: ['귀 옆', '두 손을 뒤쪽 어깨 위에 둬요'] } },
  lg: { n: '다리 동작', o: { std: ['기본', '무릎을 가슴까지 들어요'], high: ['하이킥', '발을 머리 높이로 차올려요'], quick: ['슬라이드 스텝', '낮고 빠르게 내디뎌요'], twist: ['토네이도', '등을 보일 만큼 몸을 꼬아요'], hold: ['멈춤 동작', '다리를 든 채 한 박자 쉬어요'], dbl: ['두 번 들기', '다리를 내렸다가 다시 들어요'], sink: ['깊게 앉기', '뒷다리를 굽혀 낮게 밀고 나가요'], lean: ['뒤로 젖히기', '몸을 활처럼 젖혀 힘을 모아요'], kick: ['뻗어 차기', '앞발을 곧게 뻗어 차요'], glide: ['다리 안 들기', '발을 땅에 붙인 듯 앞으로 미끄러져요', 1], turn: ['고개 돌리기', '다리를 들며 시선을 옆으로 돌려요', 1] } },
};
/* 현역 선수 폼: 실제 선수의 알려진 특징을 조각으로 옮긴 것. [리그, 이름, 설명, 폼] */
const PRO = {
  bat: [
    ['kbo', '강백호', '트레이드마크인 큰 레그킥', { st: 'std', ld: 'sky', wg: 'big', fn: 'wrap' }], ['kbo', '김도영', '다리를 들어 힘을 모으는 스윙', { st: 'std', ld: 'kick', wg: 'std', fn: 'high' }], ['kbo', '안현민', '타이밍을 맞추려 꺼내는 토탭', { st: 'low', ld: 'tap', wg: 'still', fn: 'two' }], ['kbo', '양의지', '힘을 뺀 무심타법', { st: 'lazy', ld: 'kick', wg: 'still', fn: 'one' }],
    ['mlb', '오타니', '레그킥을 버린 짧은 토탭', { st: 'hug', ld: 'tap', wg: 'still', fn: 'one' }], ['mlb', '이정후', '활짝 연 발을 단계별로 닫기', { st: 'wopen', ld: 'step', wg: 'std', fn: 'one' }], ['mlb', '소토', '넓게 벌리고 뒤꿈치만 들기', { st: 'wide', ld: 'heel', wg: 'hop', fn: 'wrap' }], ['mlb', '데버스', '리그에서 손꼽히게 열린 자세', { st: 'wopen', ld: 'kick', wg: 'big', fn: 'one' }],
    ['mlb', '스탠턴', '앞발을 깊게 닫은 자세', { st: 'wclose', ld: 'tap', wg: 'still', fn: 'one' }], ['mlb', '콴', '발을 거의 붙이고 서기', { st: 'feet', ld: 'tap', wg: 'std', fn: 'two' }], ['mlb', '맥마흔', '리그에서 가장 넓었던 스탠스', { st: 'xwide', ld: 'none', wg: 'std', fn: 'two' }], ['mlb', '두란', '크게 내딛는 레그킥', { st: 'open', ld: 'sky', wg: 'std', fn: 'high' }] ],
  pit: [
    ['kbo', '고영표', '낮은 팔로 던지는 언더핸드 선발', { sl: 'sub', wu: 'belt', lg: 'std' }], ['kbo', '우강훈', '옆에서 뿌리는 강속구 사이드암', { sl: 'side', wu: 'set', lg: 'std' }], ['kbo', '김서현', '낮은 팔 각도와 돌아가는 고개', { sl: 'ltq', wu: 'set', lg: 'turn' }], ['kbo', '왕옌청', '다리를 두 번 드는 이중 킥', { sl: 'tq', wu: 'set', lg: 'dbl' }],
    ['mlb', '야마모토', '다리를 들지 않는 간결한 폼', { sl: 'htq', wu: 'set', lg: 'glide' }], ['mlb', '세일', '아주 낮은 스리쿼터', { sl: 'ltq', wu: 'belt', lg: 'std' }], ['mlb', '타일러 로저스', '땅 밑에서 올라오는 공', { sl: 'xsub', wu: 'bow', lg: 'quick' }], ['mlb', '스킨스', '강속구가 나오는 로 스리쿼터', { sl: 'ltq', wu: 'face', lg: 'hold' }], ['mlb', '이마나가', '균형 잡힌 스리쿼터', { sl: 'tq', wu: 'face', lg: 'hold' }], ['mlb', '스쿠발', '높은 팔에서 내리꽂는 공', { sl: 'htq', wu: 'set', lg: 'high' }] ],
};
const proOf = (k, f) => PRO[k].find(p => Object.keys(p[3]).every(q => p[3][q] === f[q]));
/* 외형: 언제든 바꿀 수 있다. c가 있으면 색 고르기 */
const HAIRC = { blk: ['검정', '#1c1412'], brn: ['갈색', '#5a3420'], org: ['주황', '#b5541c'], gld: ['금발', '#d9ac4a'], slv: ['은발', '#c3c8cc'], red: ['빨강', '#b3202c'], blu: ['파랑', '#2a56b8'], pnk: ['분홍', '#e27aa6'] };
const GEARC = { std: ['기본', ''], blk: ['검정', '#1b1c1f'], wht: ['하양', '#f2f1ec'], red: ['빨강', '#c8202c'], blu: ['파랑', '#1f55b5'], gld: ['금색', '#d8a92f'], grn: ['초록', '#1f8a55'], pnk: ['분홍', '#e56a9d'], org: ['주황', '#e8701a'], pur: ['보라', '#6b3fa8'], nvy: ['남색', '#1b2a56'], sky: ['하늘', '#5bb8ea'], mnt: ['민트', '#56cfb0'], brn: ['갈색', '#6d3b1d'], tan: ['황갈색', '#c58a4a'], gry: ['회색', '#8b9399'], win: ['와인', '#6d1730'], neo: ['형광', '#c8f03a'] };
const LOOK = {
  hr: { n: '머리 모양', o: { std: ['단정한 머리'], buzz: ['짧게 밀기'], long: ['장발'], tail: ['꽁지머리'], curl: ['곱슬머리'], mul: ['덥수룩한 뒷머리'] } }, hc: { n: '머리 색', c: 1, o: HAIRC },
  fc: { n: '수염', o: { none: ['없음'], mus: ['콧수염'], goat: ['턱수염'], full: ['덥수룩하게'] } }, ey: { n: '얼굴 장식', o: { none: ['없음'], blk: ['아이블랙'], gls: ['안경'], sun: ['스포츠 고글'] } },
  bd: { n: '체격', o: { std: ['보통'], slim: ['날렵하게'], buff: ['근육질'], big: ['거구'] } }, ht: { n: '키', o: { std: ['보통'], sm: ['작게'], tall: ['크게'] } },
  pt: { n: '바지', o: { std: ['보통'], high: ['양말 올려 신기'], long: ['길게 내려 입기'] } }, sl: { n: '언더셔츠', o: { std: ['한쪽 팔'], none: ['맨팔'], both: ['양팔'], blk: ['검정 양팔'], wht: ['하양 양팔'] } },
  nk: { n: '목걸이', o: { none: ['없음'], gld: ['금 목걸이'], slv: ['은 목걸이'], blk: ['검정 목걸이'] } },
  gl: { n: '몸통', c: 1, g: 'f', o: GEARC }, g2: { n: '끈', c: 1, g: 'f', o: GEARC }, gw: { n: '그물 모양', g: 'f', o: { std: ['십자'], h: ['H자'], bsk: ['바구니'], full: ['통가죽'], tz: ['사다리꼴'], one: ['외기둥'], net: ['촘촘한 그물'], dia: ['마름모'] } },
  bt: { n: '배트 색', c: 1, g: 'b', o: GEARC }, bp: { n: '배트 무늬', g: 'b', o: { std: ['기본'], wood: ['나뭇결'], two: ['투톤'], band: ['줄'], bolt: ['번개'], star: ['별'], tiger: ['호피'], scale: ['비늘'], flame: ['불꽃'] } }, bq: { n: '배트 무늬 색', c: 1, g: 'b', o: GEARC }, gr: { n: '손잡이 테이프', c: 1, g: 'b', o: GEARC },
  bg: { n: '타격 장갑', c: 1, g: 'b', o: GEARC }, b2: { n: '타격 장갑 손목', c: 1, g: 'b', o: GEARC }, eg: { n: '팔꿈치 보호대', c: 1, g: 'b', o: GEARC }, sg: { n: '발목 보호대', c: 1, g: 'b', o: GEARC },
  sh: { n: '신발 색', c: 1, g: 'a', o: GEARC }, s2: { n: '신발 밑창과 줄', c: 1, g: 'a', o: GEARC }, wr: { n: '손목 밴드', c: 1, g: 'a', o: GEARC }, hf: { n: '헬멧 겉면', g: 'b', o: { std: ['유광'], mat: ['무광'], met: ['메탈릭'] } },
  gt: { n: '글러브 종류', g: 'f', x: 1, o: { std: ['포지션에 맞게'], pit: ['투수용'], inf: ['내야수용'], out: ['외야수용'], fb: ['1루수 미트'], cat: ['포수 미트'] } }, g3: { n: '손가락', c: 1, g: 'f', x: 1, o: GEARC }, g4: { n: '손바닥', c: 1, g: 'f', x: 1, o: GEARC }, g6: { n: '그물', c: 1, g: 'f', x: 1, o: GEARC }, gb: { n: '테두리', c: 1, g: 'f', x: 1, o: GEARC }, g7: { n: '자수', c: 1, g: 'f', x: 1, o: GEARC },
  gp: { n: '가죽 무늬', g: 'f', x: 1, o: { std: ['민무늬'], camo: ['위장'], scale: ['비늘'], star: ['별'], bolt: ['번개'], fade: ['그러데이션'] } }, gf: { n: '가죽 질감', g: 'f', x: 1, o: { std: ['기본'], mat: ['무광'], gls: ['유광'], met: ['메탈릭'] } }, gn: { n: '손목 자수', g: 'f', x: 1, o: { std: ['이름'], no: ['등번호'], non: ['없음'] } },
  bf: { n: '빠던 동작', g: 'p', o: { std: ['높이 던지기', '하늘 높이 휙 던져요'], side: ['옆으로 던지기', '옆으로 빙글빙글 날려요'], drop: ['툭 놓기', '팔을 뻗고 손만 펴요'], spin: ['회전 던지기', '아주 빠르게 돌려 던져요'], back: ['뒤로 던지기', '어깨 너머로 넘겨요'], sky: ['하늘 찌르기', '배트를 번쩍 들고 버텨요'],
    slam: ['내리꽂기', '땅에 힘껏 던져 튕겨요'], point: ['담장 가리키기', '넘어간 곳을 겨누고 던져요'], twirl: ['손목 돌리기', '손에서 두 바퀴 돌리고 던져요'], jump: ['점프 던지기', '뛰어오르며 던져요'], kiss: ['배트에 입맞춤', '고마운 배트에 입을 맞춰요'], mill: ['풍차 돌리기', '팔을 크게 한 바퀴 돌려요'], bow: ['인사하기', '배트를 놓고 허리를 숙여요'], lay: ['살며시 눕히기', '무릎을 굽혀 조심히 내려놔요'] } },
};
const LK0 = Object.fromEntries(Object.keys(LOOK).map(k => [k, Object.keys(LOOK[k].o)[0]])), lookMemo = {};
function lookOf(p) { // 상대와 동료는 이름마다 다른 외형
  if (!p || p.lk) return p && p.lk || LK0; if (p.me || !p.name) return LK0; return lookMemo[p.name] ||= (() => { const r = seeded('lk' + p.name), f = { ...LK0, ...randForm(Object.fromEntries(Object.entries(LOOK).filter(([, g]) => !g.x)), r) }, r2 = seeded('gv' + p.name), rare = (k, q) => { if (r() > q) f[k] = LK0[k]; }; rare('hc', .16); rare('fc', .4); rare('ey', .4); rare('nk', .3); rare('hr', .6); rare('sh', .35); rare('bg', .6); rare('bt', .5); rare('gl', .5); for (const k of ['g2', 'gw', 'bp', 'bq', 'gr', 'b2', 's2']) rare(k, .4); for (const k of ['eg', 'sg', 'wr', 'hf']) rare(k, .25); f.bd = pick2(r, ['std', 'std', 'slim', 'buff', 'big']); if (r2() < .35) for (const k of ['g6', 'gb', 'g3']) if (r2() < .5) f[k] = pick2(r2, ['blk', 'tan', 'brn', 'wht', 'red', 'nvy']); return f; })();
}
const pick2 = (r, a) => a[r() * a.length | 0];
const FB0 = { st: 'std', ld: 'tap', wg: 'std', fn: 'two' }, FP0 = { sl: 'tq', wu: 'set', lg: 'std' };
const cleanForm = (f, T, D) => Object.fromEntries(Object.keys(T).map(k => [k, f && typeof f[k] === 'string' && Object.hasOwn(T[k].o, f[k]) ? f[k] : D[k]]));
const randForm = (T, r = Math.random) => Object.fromEntries(Object.keys(T).map(k => { const a = Object.keys(T[k].o); return [k, a[r() * a.length | 0]]; }));
const npcF = T => T.np || Object.defineProperty(T, 'np', { value: Object.fromEntries(Object.entries(T).map(([k, g]) => [k, { o: Object.fromEntries(Object.entries(g.o).filter(([, v]) => !v[2])) }])) }).np; // 상대 선수의 폼은 예전 그대로
const formMemo = {};
function batForm(p) { if (!p || p.fb) return p && p.fb || FB0; if (p.me || !p.name) return FB0; return formMemo['b' + p.name] ||= randForm(npcF(BATF), seeded('b' + p.name)); }
function pitForm(p) { // 상대 투수는 스리쿼터와 오버핸드가 흔하고 옆구리 투수는 가끔
  if (!p || p.fp) return p && p.fp || FP0; if (p.me || !p.name) return FP0; const k = 'p' + p.name; if (formMemo[k]) return formMemo[k]; const r = seeded(k), f = randForm(npcF(PITF), r), v = r(); f.sl = v < .3 ? 'tq' : v < .46 ? 'htq' : v < .58 ? 'ltq' : v < .8 ? 'over' : v < .93 ? 'side' : 'sub'; if (f.lg === 'twist' && r() < .7) f.lg = 'std'; return formMemo[k] = f;
}
// 팔 각도에 따른 공의 출발점과 휘는 정도
const SLOT = { over: { x: .2, y: 2.12, h: .82, v: 1.14 }, tq: { x: .42, y: 1.95, h: 1, v: 1 }, side: { x: .78, y: 1.42, h: 1.22, v: .8 }, sub: { x: .7, y: .84, h: 1.12, v: .74 }, xsub: { x: .66, y: .55, h: 1.08, v: .68 }, htq: { x: .32, y: 2.04, h: .92, v: 1.07 }, ltq: { x: .6, y: 1.72, h: 1.1, v: .9 } };
const relOf = p => { const s = SLOT[pitForm(p).sl]; return [-s.x * p.hand, s.y, -16.9]; };
function moveOf(type, p) { const c = PITCH[type], f = .72 + (prOf(p, type).m - 50) * .009, s = SLOT[pitForm(p).sl]; return [c.bx * f * p.hand * s.h, c.by * f * s.v + ((s === SLOT.sub || s === SLOT.xsub) && c.sp > .94 ? .05 : 0)]; }
/* 구종 능력치: 구종마다 v(구속) c(제구) m(움직임)을 0~99로 따로 키운다. 상대 투수는 모든 구종이 같은 값을 쓴다 */
const PUP = { v: ['구속', '공이 더 빨라져요'], c: ['제구', '노린 곳에 더 정확히 꽂혀요'], m: ['움직임', '더 크게 휘고 떨어져요'] };
const PU_STEP = 3, puCost = v => v < 75 ? 1 : v < 90 ? 2 : 3;
const prOf = (p, k) => p.pr && p.pr[k] || { v: p.vel, c: p.ctl, m: p.brk };
const kmhOf = (p, k) => topSpeed(prOf(p, k).v) * PITCH[k].sp;
const prMix = r => r.v * .33 + r.c * .35 + r.m * .32;
const cleanPr = (o, keys, d) => Object.fromEntries(keys.map(k => { const u = o && typeof o === 'object' && Object.hasOwn(o, k) && o[k] || {}; return [k, Object.fromEntries(Object.keys(PUP).map(a => [a, Number.isFinite(u[a]) ? clamp(Math.round(u[a]), 20, 99) : d[a]]))]; }));
