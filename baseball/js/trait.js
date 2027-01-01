// 매직넘버 — 특성: 배우기 → 강화 → 갈림길(둘 중 하나) → 완성. 설명은 효과 수치에서 만들어 실제와 늘 같다
/* 효과: [이름, 뒤에 붙는 단위]. 값이 0이면 문구만 보여 준다 */
const FXK = {
  r: ['타격 포인트', '%'], tw: ['타이밍 여유', '%'], late: ['늦은 타이밍 여유', '%'], early: ['빠른 타이밍 여유', '%'], ev: ['타구 힘', ''], eye: ['선구안', ''], gs: ['노림수 적중 효과', '%'], gm: ['노림수 실패 손해', '%', -1], read: ['던지는 순간 구종이 보여요', 0],
  spd: ['주루', ''], fld: ['수비', ''], stl: ['도루 성공 구간', '%'], cat: ['포구 여유', '%'], arm: ['송구 속도', '%'],
  kmh: ['구속', 'km'], half: ['제구 게이지 정확 구간', '%'], ctl: ['제구', ''], mv: ['공 움직임', '%'], kt: ['타이밍 흔들기', ''], wh: ['헛스윙 유도', ''], gb: ['땅볼 유도', ''], hr: ['피홈런 억제', ''], hit: ['피안타 억제', ''], ch: ['유인구 효과', ''], sta: ['투구 체력 소모', '%', -1], ner: ['득점권 긴장', '%', -1],
  en: ['훈련과 경기 피로', '%', -1], rest: ['휴식 회복량', '%'], fans: ['팬 증가', '%'], coin: ['경기 코인', '%'], tok: ['경기 토큰', '%'], pg: ['시즌 프로그램 점수', '%'], tru: ['감독 신뢰 상승', '%'], slump: ['컨디션이 떨어질 확률', '%', -1],
};
/* 조건. 2: 공이 손을 떠난 뒤, 3: 스윙을 고른 뒤에야 알 수 있다 */
const WHEN = {
  risp: ['득점권에서'], run: ['주자가 있을 때'], emp: ['주자가 없을 때'], ful: ['만루에서'], l0: ['무사에 주자가 없을 때'], o2: ['2사 후'], first: ['초구에'], two: ['2스트라이크에서'], full: ['풀카운트에서'], bs: ['볼이 더 많을 때'], sb: ['스트라이크가 더 많을 때'], e3: ['3회까지'], l7: ['7회부터'],
  up: ['이기고 있을 때'], tie: ['동점일 때'], dn: ['지고 있을 때'], hot: ['안타를 친 다음 타석에'], cold: ['아웃된 다음 타석에'], ks: ['삼진을 잡은 다음 타자에게'], hitd: ['출루를 내준 다음 타자에게'], same: ['같은 손 상대에게'], opp: ['반대 손 상대에게'], tired: ['남은 체력이 30 아래일 때'], fresh: ['남은 체력이 60 위일 때'],
  ff: ['빠른 공에', 2], brk: ['변화구에', 2], fast: ['145km 넘는 공에', 2], hi: ['높은 공에', 2], lo: ['낮은 공에', 2], inn: ['몸쪽 공에', 2], out: ['바깥쪽 공에', 2], kp: ['파워 스윙에서', 3], kc: ['컨택 스윙에서', 3],
};
const TGRP = { bat: '타격', run: '수비·주루', pit: '투구', all: '공통' };
// 이름, 묶음, 점수, 조건, 효과, 갈림길 둘 [이름, 조건, 효과]
const TRAITS = Object.fromEntries(Object.entries({
  clutch: ['클러치 본능', 'bat', 2, 'risp', { r: 20, ev: 5 }, ['해결사', 'o2', { r: 14, ev: 5 }], ['타점 기계', 'risp', { tw: 14, eye: 6 }]],
  first: ['초구 사냥꾼', 'bat', 1, 'first', { r: 25 }, ['초구 풀스윙', 'first', { ev: 12 }], ['준비된 타자', 'first', { tw: 20 }]],
  two: ['끈질긴 승부', 'bat', 2, 'two', { r: 20 }, ['커트의 달인', 'two', { tw: 18 }], ['투 스트라이크 한 방', 'two', { ev: 12 }]],
  oppo: ['밀어치기 장인', 'bat', 2, '', { late: 30 }, ['바깥쪽 공략', 'out', { r: 16 }], ['밀어서 장타', 'out', { ev: 12 }]],
  pull: ['당겨치기 장인', 'bat', 2, '', { early: 30 }, ['몸쪽 공략', 'inn', { r: 16 }], ['당겨서 장타', 'inn', { ev: 12 }]],
  upper: ['어퍼컷 스윙', 'bat', 3, 'kp', { r: 18 }, ['괴력', 'kp', { ev: 10 }], ['정밀 타격', 'kp', { tw: 16 }]],
  cont: ['교타 본능', 'bat', 2, 'kc', { ev: 9 }, ['라인드라이브', 'kc', { ev: 9 }], ['배트 컨트롤', 'kc', { r: 14 }]],
  read: ['구종 판독', 'bat', 2, '', { read: 0, eye: 3 }, ['변화구 대응', 'brk', { r: 14 }], ['직구 대응', 'ff', { r: 12 }]],
  guess: ['노림수 대가', 'bat', 2, '', { gs: 40 }, ['올인', '', { gs: 60 }], ['보험', '', { gm: 50 }]],
  fbk: ['직구 사냥꾼', 'bat', 2, 'ff', { tw: 14 }, ['강속구 킬러', 'fast', { r: 18, tw: 8 }], ['직구 장타', 'ff', { ev: 9 }]],
  brkk: ['변화구 사냥꾼', 'bat', 2, 'brk', { r: 13 }, ['끝까지 보기', 'brk', { tw: 16 }], ['변화구 장타', 'brk', { ev: 10 }]],
  hiball: ['높은 공 킬러', 'bat', 2, 'hi', { r: 15 }, ['하이볼 장타', 'hi', { ev: 10 }], ['높은 공 정타', 'hi', { tw: 16 }]],
  loball: ['낮은 공 킬러', 'bat', 2, 'lo', { r: 15 }, ['퍼 올리기', 'lo', { ev: 10 }], ['걷어 내기', 'lo', { tw: 16 }]],
  ahead: ['카운트 싸움', 'bat', 2, 'bs', { r: 15 }, ['기다린 한 방', 'bs', { ev: 9 }], ['참을성', 'bs', { eye: 14 }]],
  full: ['풀카운트의 사나이', 'bat', 1, 'full', { r: 25, tw: 10 }, ['주인공', 'full', { ev: 14 }], ['침착함', 'full', { eye: 20, tw: 10 }]],
  leadoff: ['선두 타자', 'bat', 2, 'l0', { r: 15 }, ['공격의 시작', 'l0', { tw: 14 }], ['기습 장타', 'l0', { ev: 10 }]],
  gslam: ['만루의 사나이', 'bat', 1, 'ful', { r: 25, ev: 8 }, ['그랜드슬램', 'ful', { ev: 16 }], ['싹쓸이 본능', 'ful', { tw: 24 }]],
  back: ['역전의 명수', 'bat', 2, 'dn', { r: 13, ev: 4 }, ['추격의 불씨', 'emp', { r: 12 }], ['뒤집기 한 판', 'run', { ev: 8 }]],
  hot: ['불방망이', 'bat', 2, 'hot', { r: 15, ev: 4 }, ['멀티히트', 'hot', { tw: 16 }], ['몰아치기', 'hot', { ev: 10 }]],
  bounce: ['설욕', 'bat', 1, 'cold', { r: 12 }, ['오기', 'cold', { ev: 8 }], ['수정 능력', 'cold', { tw: 13 }]],
  late: ['약속의 8회', 'bat', 2, 'l7', { r: 12, ev: 4 }, ['끝내기 본능', 'tie', { r: 18, ev: 8 }], ['막판 집중력', 'l7', { tw: 12, eye: 8 }]],
  duo: ['같은 손 극복', 'bat', 2, 'same', { r: 15 }, ['천적 관계', 'same', { ev: 9 }], ['적응력', 'same', { tw: 14 }]],
  steal: ['대도', 'run', 1, '', { stl: 40 }, ['번개 스타트', '', { stl: 40 }], ['발야구', '', { spd: 6 }]],
  swift: ['날쌘 발', 'run', 2, '', { spd: 6 }, ['스프린터', '', { spd: 6 }], ['넓은 수비 범위', '', { fld: 8 }]],
  glove: ['황금 장갑', 'run', 2, '', { cat: 25 }, ['수비 요정', '', { fld: 9 }], ['철벽', 'l7', { cat: 45 }]],
  cannon: ['강철 어깨', 'run', 2, '', { arm: 12 }, ['레이저 송구', '', { arm: 12 }], ['위기의 송구', 'risp', { arm: 22 }]],
  fire: ['불꽃 직구', 'pit', 2, 'ff', { kmh: 4 }, ['광속구', 'ff', { kmh: 3 }], ['돌직구', 'ff', { wh: 14 }]],
  magic: ['마구', 'pit', 2, 'brk', { mv: 15 }, ['낙차', 'brk', { wh: 12 }], ['정교한 변화구', 'brk', { ctl: 10 }]],
  corner: ['칼제구', 'pit', 2, '', { half: 35 }, ['핀포인트', '', { ctl: 8 }], ['넓은 칼날', '', { half: 25 }]],
  ko: ['결정구', 'pit', 3, 'two', { mv: 25, wh: 15 }, ['삼진 쇼', 'two', { wh: 16 }], ['마지막 한 끗', 'two', { ctl: 12, ch: 10 }]],
  crisis: ['위기관리', 'pit', 2, 'risp', { ctl: 8, kmh: 2 }, ['불 끄기', 'risp', { hit: 12 }], ['포커페이스', '', { ner: 60 }]],
  rubber: ['고무팔', 'pit', 1, '', { sta: 25 }, ['이닝 이터', '', { sta: 15 }], ['버티는 힘', 'tired', { ctl: 12, kmh: 3 }]],
  decep: ['디셉션', 'pit', 3, '', { kt: 15 }, ['숨긴 공', 'first', { kt: 20 }], ['완급 조절', 'brk', { kt: 14 }]],
  gb: ['땅볼 유도', 'pit', 2, '', { gb: 12 }, ['병살 제조기', 'run', { gb: 7 }], ['빗맞은 타구', '', { hit: 7 }]],
  lowzone: ['낮은 제구', 'pit', 2, 'lo', { hr: 14 }, ['무릎 높이', 'lo', { gb: 8 }], ['바닥 긁기', 'lo', { wh: 10 }]],
  highff: ['하이 패스트볼', 'pit', 2, 'hi', { wh: 13 }, ['눈높이 승부', 'hi', { ch: 14 }], ['뜬공 처리', 'hi', { hr: 14 }]],
  chase: ['유인구 마술사', 'pit', 2, '', { ch: 12 }, ['속이는 공', 'two', { ch: 18 }], ['낚시꾼', 'sb', { wh: 12 }]],
  keep: ['홈런 억제', 'pit', 2, '', { hr: 10 }, ['장타 봉쇄', 'run', { hr: 14 }], ['구위로 누르기', '', { hit: 7 }]],
  fstr: ['초구 스트라이크', 'pit', 1, 'first', { ctl: 10, half: 15 }, ['과감한 초구', 'first', { hit: 16 }], ['유리한 카운트', 'sb', { ctl: 8 }]],
  brave: ['배짱 투구', 'pit', 2, 'bs', { ctl: 12 }, ['정면 승부', 'bs', { hit: 12 }], ['전력투구', 'bs', { kmh: 3 }]],
  krun: ['탈삼진 본능', 'pit', 2, 'ks', { wh: 12, kmh: 1 }, ['연속 삼진', 'ks', { wh: 14 }], ['기세', 'ks', { ctl: 10 }]],
  calm: ['흔들리지 않는 마음', 'pit', 1, 'hitd', { ctl: 10 }, ['바로 만회', 'hitd', { hit: 12 }], ['병살 노리기', 'hitd', { gb: 9 }]],
  samep: ['같은 손 천적', 'pit', 2, 'same', { hit: 10 }, ['몸쪽 승부', 'same', { kt: 12 }], ['반대 손도 문제없이', 'opp', { hit: 9 }]],
  starter: ['산뜻한 출발', 'pit', 2, 'e3', { ctl: 7, hit: 5 }, ['초반 압도', 'e3', { kmh: 3 }], ['체력 안배', '', { sta: 18 }]],
  closer: ['끝판왕', 'pit', 2, 'l7', { kmh: 2, mv: 10 }, ['뒷문 단속', 'up', { hit: 9 }], ['마지막 삼진', 'l7', { wh: 14 }]],
  iron: ['강철 체력', 'all', 1, '', { en: 30 }, ['철인', '', { en: 15 }], ['빠른 회복', '', { rest: 35 }]],
  star: ['스타성', 'all', 1, '', { fans: 40 }, ['슈퍼스타', '', { fans: 60 }], ['광고 모델', '', { coin: 25 }]],
  rich: ['상금 사냥꾼', 'all', 2, '', { coin: 25 }, ['큰손', '', { coin: 25 }], ['두 마리 토끼', '', { tok: 15 }]],
  work: ['노력파', 'all', 3, '', { tok: 20 }, ['성장 가속', '', { tok: 20 }], ['꾸준함', '', { pg: 30 }]],
  goal: ['도전 정신', 'all', 1, '', { pg: 30 }, ['개근상', '', { pg: 30 }], ['보너스', '', { coin: 20 }]],
  trust: ['감독의 신임', 'all', 1, '', { tru: 40 }, ['팀의 기둥', '', { tru: 40 }], ['동료애', '', { slump: 35 }]],
  mind: ['강철 멘탈', 'all', 1, '', { slump: 50 }, ['평정심', '', { slump: 30 }], ['긍정왕', '', { rest: 30 }]],
}).map(([id, [n, g, c, w, e, a, b]]) => [id, { n, g, k: g === 'run' ? 'bat' : g, c, w, e, f: [a, b].map(([n, w, e]) => ({ n, w, e })) }]));
const TCOST = [0, 0, 1, 2, 2], TMUL = [0, 1, 1.35], TMAX = 4; // 2단계 강화, 3단계 갈림길, 4단계 완성
const fxMul = (e, m) => Object.fromEntries(Object.entries(e).map(([k, v]) => [k, Math.round(v * m)]));
const fxText = (w, e, m = 1) => (w ? WHEN[w][0] + ' ' : '') + Object.entries(fxMul(e, m)).map(([k, v]) => { const [n, u, neg] = FXK[k]; return u === 0 ? n : `${n} ${neg ? '-' : '+'}${v}${u}`; }).join(', ');
const trLv = (S, id) => S.traits.includes(id) ? (S.tu[id] ? S.tu[id].l : 1) : 0;
const trNeed = (S, id) => { const l = trLv(S, id); return l >= TMAX ? 0 : l ? TCOST[l + 1] : TRAITS[id].c; };
const trMine = S => Object.entries(TRAITS).filter(([, t]) => t.k === 'all' || (t.k === 'bat' ? isBat(S) : isPit(S)));
function trOf(S) { // 배운 특성 → 효과 목록
  const o = []; for (const id of S.traits) { const t = TRAITS[id], l = trLv(S, id); if (!t || !(t.k === 'all' || (t.k === 'bat' ? isBat(S) : isPit(S)))) continue; o.push({ id, n: t.n, w: t.w, e: fxMul(t.e, TMUL[Math.min(2, l)]) }); if (l > 2) { const b = t.f[S.tu[id].b]; o.push({ id, n: b.n, w: b.w, e: fxMul(b.e, l > 3 ? 1.6 : 1) }); } } return [...o, ...mateFx(S), ...adFx(S), ...agFx(S), ...jxFx(S)];
}
const FXCAP = { r: 60, tw: 45, late: 90, early: 90, ev: 32, half: 90, ctl: 26, kmh: 9, sta: 55, ner: 100, gm: 100, en: 60, slump: 90, hit: 34, hr: 38, ch: 36, wh: 44, kt: 40, gb: 24 };
function fxOf(list, on = {}, ph) { // 지금 조건에 맞는 효과의 합. ph: 1 상황, 2 공, 3 스윙
  const o = {}; for (const k in FXK) o[k] = 0; for (const x of list) { if (ph && (x.w && WHEN[x.w][1] || 1) !== ph || x.w && !on[x.w]) continue; for (const k in x.e) if (k === 'read') o.read = 1; else o[k] += x.e[k]; } for (const k in FXCAP) o[k] = Math.min(o[k], FXCAP[k]); return o;
}
const trFx = (S, k) => fxOf(trOf(S), {}, 1)[k]; // 경기 밖에서 쓰는 조건 없는 효과
const onPitch = (P, bh) => ({ ff: PITCH[P.type].g === 'f', brk: PITCH[P.type].g !== 'f', fast: P.kmh >= 145, hi: P.y > .9, lo: P.y < .68, inn: P.x * bh < -.08, out: P.x * bh > .08 });
/* 특성 점수 */
const tpCost = S => 10 + (S.tx || 0) * 2; // 토큰으로 특성 점수 바꾸기. 바꿀 때마다 비싸진다
const TBACK = 200; // 갈림길 되돌리기 코인
function cleanTr(S) { // 저장된 값 확인
  S.traits = [...new Set((Array.isArray(S.traits) ? S.traits : []).filter(k => typeof k === 'string' && Object.hasOwn(TRAITS, k)))]; const u = S.tu && typeof S.tu === 'object' ? S.tu : {}; S.tu = {}; S.tx = Number.isFinite(S.tx) ? clamp(Math.floor(S.tx), 0, 999) : 0; S.tp = Math.max(0, Math.floor(S.tp) || 0);
  for (const k of S.traits) { const v = Object.hasOwn(u, k) && u[k]; if (!v || ![2, 3, 4].includes(v.l)) continue; S.tu[k] = v.l === 2 ? { l: 2 } : [0, 1].includes(v.b) ? { l: v.l, b: v.b } : { l: 2 }; } return S;
}
/* ── 화면 ── */
let ttab = '';
const pips = l => `<i class="pips" aria-label="${l}단계">${[1, 2, 3, 4].map(i => `<i class="${i <= l ? 'on' : ''}"></i>`).join('')}</i>`;
const trNow = (S, id) => { const t = TRAITS[id], l = trLv(S, id), b = l > 2 && t.f[S.tu[id].b]; return fxText(t.w, t.e, TMUL[clamp(l, 1, 2)]) + (b ? `<br>${b.n}: ${fxText(b.w, b.e, l > 3 ? 1.6 : 1)}` : ''); };
function traitTab() {
  const M = trMine(S), G = [['my', '내 특성'], ...Object.entries(TGRP).filter(([g]) => M.some(([, t]) => t.g === g))]; if (!G.some(g => g[0] === ttab)) ttab = S.traits.length ? 'my' : G[1][0];
  const L = M.filter(([k, t]) => ttab === 'my' ? S.traits.includes(k) : t.g === ttab).sort((a, b) => trLv(S, b[0]) - trLv(S, a[0])), c = tpCost(S);
  return `<div class="tph"><div><b>${S.tp}</b><span>특성 점수</span></div><button id="tpx" ${tokN() < c ? 'disabled' : ''}>1점 바꾸기<small>토큰 ${c}개</small></button></div><p class="note">종합이 3 오를 때마다 1점, 시즌이 끝나면 2점을 받아요. 상을 타도 받아요.</p><div class="tg">${G.map(([g, n]) => `<button data-tg="${g}" class="${ttab === g ? 'on' : ''}" aria-pressed="${ttab === g}">${n}</button>`).join('')}</div>${L.length ? `<div class="traits">${L.map(([k, t]) => { const l = trLv(S, k), n = trNeed(S, k), ok = n && S.tp >= n; return `<button data-tt="${k}" class="${l ? 'on' : ''} ${ok ? 'can' : ''}"><b>${t.n}</b>${pips(l)}<span>${trNow(S, k)}</span><small>${!n ? '완성' : l === 2 ? `갈림길 ${n}점` : l ? `강화 ${n}점` : `배우기 ${n}점`}</small></button>`; }).join('')}</div>` : '<p>아직 배운 특성이 없어요. 위에서 종류를 골라 보세요.</p>'}`;
}
async function traitSheet(id) {
  const t = TRAITS[id]; for (;;) {
    const l = trLv(S, id), n = trNeed(S, id), ok = S.tp >= n, my = l > 2 ? S.tu[id].b : -1, st = i => l >= i ? 'done' : l === i - 1 ? 'cur' : '', fork = l === 2 && ok;
    const card = (b, i) => { const h = `<b>${b.n}</b><span>${fxText(b.w, b.e)}</span><em>완성</em><span>${fxText(b.w, b.e, 1.6)}</span>`, c = `tbr ${my === i ? 'done' : my >= 0 ? 'no' : l === 2 ? 'cur' : ''}`; return fork ? `<button data-r="${i + 1}" class="${c}">${h}<u>이 길로</u></button>` : `<div class="${c}">${h}${my === i ? `<u>${l > 3 ? '완성했어요' : '고른 길'}</u>` : ''}</div>`; };
    const r = await HUD.sheet(`<p class="when">${TGRP[t.g]} 특성 · 가진 점수 ${S.tp}점</p><h2>${t.n} ${pips(l)}</h2><div class="tree"><div class="tn ${st(1)}"><i>1</i><div><b>배우기</b><span>${fxText(t.w, t.e)}</span></div></div><div class="tn ${st(2)}"><i>2</i><div><b>강화</b><span>${fxText(t.w, t.e, TMUL[2])}</span></div></div><div class="tn ${st(3)}"><i>3</i><div><b>갈림길</b><span>${my >= 0 ? '고른 길로 나아가요' : '둘 중 하나만 고를 수 있어요'}</span></div></div><div class="fork">${t.f.map(card).join('')}</div></div><div class="row">${!n || l === 2 && ok ? '' : `<button data-r="3" class="pri" ${ok ? '' : 'disabled'}>${ok ? `${l === 0 ? '배우기' : l === 1 ? '강화하기' : '완성하기'} · ${n}점` : `${n}점이 필요해요`}</button>`}${my >= 0 ? `<button data-r="4">갈림길 되돌리기</button>` : ''}<button data-r="0">닫기</button></div>`);
    if (r === 4) { const back = l > 3 ? TCOST[3] + TCOST[4] : TCOST[3]; if (S.coin < TBACK) { await msg('코인이 모자라요', `<p>갈림길을 되돌리려면 코인 ${TBACK}개가 필요해요. 지금 ${S.coin}개가 있어요.</p>`); continue; } if (await HUD.ask('갈림길을 되돌릴까요?', `코인 ${TBACK}개를 쓰고 특성 점수 ${back}점을 돌려받아요. 그다음 길을 다시 고를 수 있어요.`, ['되돌리기', '그대로 두기']) === 0) { S.coin -= TBACK; S.tp += back; S.tu[id] = { l: 2 }; save(); hub(); } continue; }
    if (r === 1 || r === 2) { const b = t.f[r - 1]; if (await HUD.ask(b.n, `${fxText(b.w, b.e)}. 특성 점수 ${n}점을 써요. 다른 길은 닫혀요.`, ['이 길로 가기', '더 생각하기']) !== 0) continue; S.tp -= n; S.tu[id] = { l: 3, b: r - 1 }; Snd.fanfare(); save(); hub(); continue; }
    if (r === 3 && ok) { S.tp -= n; if (!l) S.traits.push(id); else S.tu[id] = { ...S.tu[id], l: l + 1 }; l > 2 ? Snd.fanfare() : Snd.up(); save(); hub(); continue; } return;
  }
}
function bindTraits() {
  on('[data-tt]', b => { Snd.tap(); traitSheet(b.dataset.tt); }); on('[data-tg]', b => { ttab = b.dataset.tg; Snd.tap(); hub(); });
  on('#tpx', async () => { const c = tpCost(S); if (tokN() < c || await HUD.ask('특성 점수로 바꿀까요?', `토큰 ${c}개를 써서 특성 점수 1점을 받아요. 바꿀 때마다 토큰이 2개씩 더 들어요.`, ['바꾸기', '그만두기']) !== 0) return; S.gp -= c * 10; S.tp++; S.tx = (S.tx || 0) + 1; Snd.up(); save(); hub(); });
}
