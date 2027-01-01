// 시즌 1
const p = (at, sh, who, o = {}) => ({ at, sh, who: who ? who.split(' ') : [], ...o });
const say = async (l, a) => Scene.play(l, a);
const vil = () => Cast.D[S.f.vil] ? S.f.vil : 'ta';
const ROAD = { home: [-105, .1, 20] };
const STORY = [
  { ch: 0, t: '균열이 열린 밤', run: async () => {
    await say([
      p('roof', 'far', 'me:n:idle', { m: 'dusk', c: '새벽시. 야자를 빼먹기 딱 좋은 저녁.' }), p('roof', 'two', 'do:smile:point me:n:hips', { m: 'dusk', s: ['do', `${call()}, 저거 봐. 하늘에 금 간 거 같지 않아?`] }), p('roof', 'cu:1', 'do me:n', { m: 'dusk', s: ['me', '안경을 닦아. 그리고 내려가자, 걸리겠다.'] }), '/',
      p('roof', 'back', 'me:shock:hurt', { w: '쩌저적!', fx: 'speed' }), p('roof', 'cu', 'me:shock', { s: ['me', '진짜로… 금이 갔어?'], fx: 'speed' }), p('roof', 'high', 'do:shock:hurt me:shock:reach', { s: ['me', '도윤아, 엎드려!', 'loud'] }), '/',
      p('roof', 'low', 'me:shock:sky', { fx: 'red', c: '빛 조각 하나가 내 가슴을 뚫고 지나갔다. 아프지는 않았다.', w: '번쩍!' })]);
    Scene.end(); await Ui.firstDraw();
  } },
  { ch: 0, t: '이름 짓기', run: async () => {
    await say([p('work', 'two', 'do:smile:hips me:shock:think', { s: ['do', '그러니까 네 몸에서 그게 나왔다고? 미쳤다.'] }), p('work', 'cu:0', 'do:smile:point me', { s: ['do', `${POW[S.main].n}${last(POW[S.main].n) ? '이' : ''}잖아! 이건 숨겨야 돼. 아니다, 써야 돼!`] }), p('work', 'two', 'do:smile:fist me:n:idle', { s: ['do', '내가 만든 와이어 슈터랑 쫄쫄이도 있어. 색은 네가 골라.'], s2: ['me', '쫄쫄이를 왜 갖고 있는데?'] })]);
    Scene.end(); await Ui.suit(true);
  } },
  { ch: 0, t: '첫 비행', op: 1, mission: () => ({ from: [-105, .1, 90], yaw: Math.PI, noShard: true, title: '첫 비행', retry: [], steps: [
    { k: 'ring', text: '노란 고리를 통과하세요', at: [[-105, 14, 50], [-105, 20, 10], [-105, 24, -30], [-105, 24, -72]], tip: 'jump' }, { k: 'go', text: '벽을 타고 높은 옥상으로 올라가세요', at: [-78, 42, -150], r: 12, tip: 'wall' }, { k: 'fight', text: '공사장을 터는 강도를 막으세요', at: [-105, 0, -105], r: 14, waves: [['thug', 'thug'], ['thug', 'thug', 'thug']], tip: 'fight' }] }) },
  { ch: 0, t: '이름', end: 1, run: async () => {
    await say([p('street', 'two', 'th:shock:kneel hero:n:hips', { s: ['th', '너, 너 뭐야! 이름이 뭔데!'] }), p('street', 'low:0', 'hero:n:fist', { s: ['hero', `${S.suit.name}. 오늘 지었어.`] }), p('street', 'wide', 'hero:n:jump', { c: '그날부터 나에게는 두 번째 이름이 생겼다.', fx: 'speed' })]);
    stat('rep', 8); S.shard += 20; S.part += 2; Scene.end(); await Ui.reward('제1장 완료', 20, 2);
  } },
  { ch: 1, t: '낮의 얼굴', run: async () => {
    const c = await say([p('cls', 'wide', 'ta:n:point me:sad:sad', { m: 'day', s: ['ta', `${full()}. 공명 현상이 뭔지 설명해 볼까?`], yaw: [.1, -.4] }), p('cls', 'cu:1', 'ta me:sad', { s: ['me', '어… 같이 떨리는 거요?'] }), p('cls', 'two', 'ta:smile:hips me:n', { s: ['ta', '맞아. 아주 작은 힘도 박자만 맞으면 다리를 무너뜨리지. 기억해 둬.'] }), '/',
      p('cls', 'two', 'ji:smile:point me:shock:idle', { s: ['ji', `학교 신문 1면은 정해졌어. 「새벽시의 가면, ${S.suit.name}${last(S.suit.name) ? '은' : '는'} 누구인가」`] }), p('cls', 'cu:0', 'ji:n me', { s: ['ji', '너 어젯밤에 어디 있었어? 목에 긁힌 자국 있다.'] }), p('cls', 'two', 'mj:smile:fist me:n', { s: ['mj', '야, 오늘 저녁에 우리 형 공사장 앞에서 떡볶이 먹을 사람?'] })],
      { q: '지안이가 대답을 기다려요', o: [['“고양이한테 긁혔어.”', '정체를 숨겨요. 지안이는 조금 서운해해요'], ['“네 기사, 내가 도와줄까?”', '가까워지지만 의심도 커져요'], ['민재에게 말을 돌린다', '친구들과 떡볶이를 먹으러 가요']] });
    if (c === 0) { stat('sus', -5); stat('bond', -4); } if (c === 1) { stat('sus', 12); stat('bond', 8); } if (c === 2) { stat('bond', 10); stat('sus', 4); S.f.tteok = 1; }
    await say([c === 2 ? p('site', 'two', 'wk:smile:hips mj:smile:hips', { m: 'dusk', s: ['wk', `네가 ${soft()}구나. 우리 민재 잘 부탁한다.`] }) : p('cls', 'two', 'ji:' + (c ? 'smile' : 'sad') + ':think me:n', { s: ['ji', c ? '진짜? 그럼 밤에 찍은 사진부터 정리해 줘.' : '고양이가 꽤 크네. 알았어.'] }), p('street', 'low:0', 'hero:n:guard', { c: '해가 지면 출근이다.', w: '애애앵!' })]); Scene.end();
  } },
  { ch: 1, t: '은행 앞의 밤', end: 1, mission: () => ({ from: [-105, .1, 20], yaw: Math.PI / 2, title: '은행 앞의 밤', retry: [0, [-60, .1, 35], [20, .1, 35]], steps: [{ k: 'go', text: '경보가 울리는 은행으로 가세요', at: [-35, 0, 35], r: 14 }, { k: 'fight', text: '강도단을 제압하세요', at: [-35, 0, 35], waves: [['thug', 'thug', 'thug'], ['thug', 'thug', 'heavy']], tip: 'guard' }, { k: 'fight', text: '도망친 일당을 잡으세요', at: [35, 0, 35], waves: [['thug', 'heavy', 'thug', 'thug']] }] }), reward: [14, 3, () => stat('rep', 8)] },
  { ch: 2, t: '시험 날', run: async () => {
    const c = await say([p('cls', 'wide', 'ta:n:hips me:n', { m: 'day', c: '중간고사 첫날, 물리 시험.', s: ['ta', '시험 시작. 휴대폰은 끄고.'] }), p('cls', 'cu:0', 'me:shock', { c: '도윤이의 문자. 「시청 앞에 이상한 인형이 나타났어. 사람들 못 나오고 있어!」' }), p('cls', 'low:0', 'me:sad:think', { s: ['me', '하필 지금….', 'think'] })],
      { q: '어떻게 할까요?', o: [['시험을 본다', '경찰을 믿어 봐요. 성적이 올라가고 부품 상품을 받아요'], ['창문으로 나간다', '대낮에 싸워요. 시민들이 기억할 거예요']] });
    S.f.exam = c; if (c === 0) { stat('grade', 22); stat('rep', -10); S.part += 3; await say([p('cls', 'cu:0', 'me:sad', { c: '97점. 그런데 뉴스 속 부상자 수에서 눈을 뗄 수 없었다.' })]); } else { stat('grade', -20); stat('sus', 10); await say([p('cls', 'two', 'ta:shock:point me:n:jump', { s: ['ta', `${full()}! 거기 3층이야!`, 'loud'], fx: 'speed' })]); } Scene.end();
  } },
  { ch: 2, t: '대낮의 영웅', skip: () => S.f.exam === 0, mission: () => ({ mode: 'day', from: [-105, .1, 40], yaw: 1.57, title: '대낮의 영웅', retry: [0, [20, .1, 35]], steps: [{ k: 'go', text: '하늘탑 광장으로 가세요', at: [35, 0, 35], r: 14 }, { k: 'fight', text: '소음 인형을 부수세요', at: [35, 0, 35], waves: [['doll', 'doll'], ['doll', 'thug', 'thug', 'doll']], tip: 'doll' }] }), reward: [10, 1, () => stat('rep', 14)] },
  { ch: 2, t: '둘 중 하나', run: async () => {
    const c = await say([p('work', 'two', 'do:shock:point me:shock', { m: 'day', s: ['do', '동시에 두 군데야! 연구소에 불이 났고, 공사장이 무너지고 있어!'] }), p('lab', 'wide', 'ta:shock:reach', { c: '새벽연구소. 강태오 선생님이 혼자 남아 있다.', fx: 'red' }), p('site', 'wide', 'wk:shock:reach', { c: '중앙로 공사장. 민재네 형이 꼭대기에 매달려 있다.', fx: 'red' }), p('work', 'cu:0', 'do:sad me', { s: ['do', '둘 다는 못 가. 네가 골라야 돼.'] })],
      { q: '한 곳만 갈 수 있어요', o: [['연구소로 간다', '강태오 선생님과 연구원들을 구해요'], ['공사장으로 간다', '민재의 형과 인부들을 구해요']] });
    S.f.fork = c ? 'site' : 'lab'; S.f.vil = c ? 'ta' : 'mj'; Scene.end();
  } },
  { ch: 2, t: '구조', mission: () => S.f.fork === 'lab' ? { from: [105, .1, -60], yaw: Math.PI, title: '연구소 화재', steps: [{ k: 'rescue', text: '연구원들을 길 건너로 옮기세요', time: 130, at: [[128, 22, -130], [152, 22, -126], [150, 34, -146], [128, 22, -152]], to: [140, 0, -100], fire: [140, 24, -142], tip: 'rescue' }] } : { from: [-35, .1, -60], yaw: Math.PI, title: '공사장 붕괴', steps: [{ k: 'rescue', worker: 1, text: '인부들을 길 건너로 옮기세요', time: 130, at: [[-58, 14, -125], [-62, 28, -142], [-78, 42, -150], [-86, 28, -134]], to: [-70, 0, -100], fire: [-70, 15, -134], tip: 'rescue' }] }, reward: [18, 3, () => stat('rep', 10)] },
  { ch: 2, t: '구하지 못한 곳', end: 1, run: async () => {
    await say(S.f.vil === 'mj' ? [p('lab', 'two', 'ta:sad:sad hero:n', { s: ['ta', '고맙네. 그런데 시제품이 하나 없어졌어. 소리를 무기로 바꾸는 장치야.'] }), p('site', 'wide', 'mj:sad:kneel', { c: '같은 시각, 공사장. 아무도 오지 않았다.' }), p('site', 'cu:0', 'mj:angry', { s: ['mj', `${S.suit.name}…. 형이 그렇게 불렀는데.`] })] : [p('site', 'two', 'wk:smile:hips hero:n', { s: ['wk', '살았다! 민재한테 꼭 말해 줘야지!'] }), p('lab', 'wide', 'ta:sad:kneel', { c: '같은 시각, 연구소. 아무도 오지 않았다.' }), p('lab', 'cu:0', 'ta:angry', { s: ['ta', '십 년을 바친 연구가… 귀에서 소리가 멈추질 않아.'] })]); Scene.end();
  } },
  { ch: 3, t: '빈자리', run: async () => {
    const mj = vil() === 'mj'; const c = await say([p('cls', 'two', 'ji:sad:think me:sad', { m: 'day', s: ['ji', mj ? '민재, 사흘째 결석이야. 형이 크게 다쳤대.' : '강태오 선생님, 병원에서 사라지셨대.'] }), p('cls', 'cu:1', 'ji me:sad', { s: ['me', '내가 다른 쪽을 골랐더라면.', 'think'] }), p('work', 'two', 'do:n:hips me:sad:sad', { s: ['do', '네 잘못 아니야. 그래도 그 말이 위로가 안 되는 건 알아.'] })],
      { q: '도윤이에게 뭐라고 할까요?', o: [['“혼자 할게. 너까지 다치면 안 돼.”', '도윤이를 떼어놔요'], ['“같이 찾아보자.”', '우정이 깊어지면 공명과 싸울 때 도윤이가 도와줘요']] });
    stat('bond', c ? 16 : -14); await say([p('work', 'cu:0', c ? 'do:smile' : 'do:angry', { s: ['do', c ? '그럼 드론부터 쫓자. 부품을 훔쳐 가는 녀석이 있어.' : '그래. 대장 놀이 잘해 봐. 좌표는 보내 둘게.'] })]); Scene.end();
  } },
  { ch: 3, t: '도난 드론', mission: () => ({ from: [-35, .1, 90], yaw: Math.PI, title: '도난 드론', retry: [0, 0, [90, .1, -35]], steps: [{ k: 'chase', text: '드론에 다가가 공격하세요', time: 110, n: 4, path: [[-35, 20, 35], [-35, 24, -35], [35, 28, -35], [105, 24, -35], [105, 20, 35], [35, 26, 35]], tip: 'chase' }, { k: 'go', text: '드론이 향하던 곳으로 가세요', at: [105, 0, -35], r: 15 }, { k: 'fight', text: '소음 인형 부대를 막으세요', at: [105, 0, -35], waves: [['doll', 'doll', 'thug'], ['heavy', 'doll', 'doll', 'thug'], ['heavy', 'heavy', 'doll']] }] }), reward: [20, 4, () => stat('rep', 8)] },
  { ch: 3, t: '가면 아래', end: 1, run: async () => {
    const v = vil(); await say([p('street', 'two', 'vil:n:cast hero:n:guard', { s: ['vil', '드디어 만나네. 아니, 늦었네.'] }), p('street', 'low:0', 'vil:n:sky', { fx: 'red', w: '두우웅!' }), p('street', 'two', 'hero:n:hurt vil:n:hips', { s: ['hero', '그 목소리, 설마…?'] }), '/', p('street', 'cu:0', v + ':angry:idle', { s: [v, v === 'mj' ? '형이 널 불렀어. 온 동네가 다 들었어. 너만 못 들었지.' : `${call()}, 공명이 뭐라고 했지? 이제 이 도시가 답을 들을 차례야.`] }), p('street', 'wide', v + ':angry:hips hero:n:sad', { c: '공명은 방송국 안테나로 도시 전체를 떨게 하려 한다. 내일 밤이다.' })]); Scene.end();
  } },
  { ch: 4, t: '지안이의 질문', run: async () => {
    const k = S.st.sus >= 35; const c = await say([p('roof', 'two', 'ji:n:hips me:n', { m: 'dusk', s: ['ji', k ? '사진 300장을 봤어. 가면이 나타날 때마다 네가 없더라.' : '이상한 거 하나만 물을게. 너 밤마다 어디 가?'] }), p('roof', 'cu:0', 'ji:sad me', { s: ['ji', '기사로 쓰려는 거 아니야. 그냥, 무섭지 않은지 궁금해서.'] })],
      { q: '하늘이 떨리기 시작했어요', o: [['가면을 꺼내 보여준다', '지안이가 비밀을 지켜 줄까요?'], ['“미안. 지금은 말 못 해.”', '비밀을 지키고 뛰어내려요']] });
    S.f.told = c === 0; if (c === 0) { stat('bond', 15); await say([p('roof', 'two', 'ji:shock hero:n:hips', { m: 'dusk', s: ['ji', '…역시 고양이는 아니었네.'] }), p('roof', 'low:1', 'ji:smile hero:n:fist', { m: 'night', s: ['ji', '다녀와. 1면은 비워 둘게.'] })]); } else { stat('bond', -5); await say([p('roof', 'back', 'me:sad:jump', { m: 'dusk', s: ['me', '다녀와서 말할게!'] })]); } Scene.end();
  } },
  { ch: 4, t: '공명', mission: () => ({ from: [35, .1, 60], yaw: Math.PI, title: '공명', retry: [0, [0, 35, -52]], noShard: true, ult: 40, steps: [{ k: 'go', text: '방송국 옥상으로 올라가세요', at: [0, 34, -60], r: 14, tip: 'wall' }, { k: 'boss', text: '공명을 막으세요', at: [0, 34, -70], tip: 'boss', lines: vil() === 'mj' ? [['공명', '형은 아직 병원에 있어. 넌 어디 있었어!'], ['공명', '왜… 왜 네가 그런 눈을 하는데.']] : [['공명', '작은 힘도 박자가 맞으면 무너진다고 했지!'], ['공명', '머릿속 소리가 안 멈춰. 안 멈춘다고!']] }] }), reward: [30, 5, () => stat('rep', 15)] },
  { ch: 4, t: '마지막 선택', run: async () => {
    const v = vil(), c = await say([p('arena', 'two', v + ':sad:kneel hero:n:idle', { s: [v, v === 'mj' ? '끝내. 어차피 늦었잖아.' : '조용하군. 이제야 조용해.'] }), p('arena', 'cu:1', v + ':sad hero:n', { c: '아래에서는 경찰이 올라오고 있다.' })], { q: '어떻게 할까요?', o: [['가면을 벗고 손을 내민다', '내가 누군지 보여주고 사과해요'], ['경찰에 넘긴다', '잘못은 잘못이에요']] });
    S.f.mercy = c === 0; await say(c === 0 ? [p('arena', 'two', v + ':shock:kneel me:sad:reach', { s: ['me', '늦어서 미안해. 이제 같이 내려가자.'] }), p('arena', 'cu:0', v + ':sad', { s: [v, v === 'mj' ? `…${soft()}, 너였어?` : '…시험지를 두고 간 이유가 그거였구나.'] })] : [p('arena', 'wide', v + ':sad:sad hero:n:idle', { s: ['hero', '병원에는 내가 매일 갈게. 약속해.'] }), p('arena', 'cu:0', v + ':angry', { s: [v, '그 약속, 기억하지.'] })]); Scene.end(); await Ui.paper();
  } },
  { ch: 4, t: '쿠키 영상', end: 1, run: async () => {
    await say([p('work', 'two', 'do:smile:fist me:smile', { s: ['do', '와, 우리 진짜 해냈어! 근데 이 신호는 뭐지?'] }), p('work', 'cu:0', 'do:shock me', { s: ['do', '균열이 닫힌 게 아니야. 누가 반대편에서 열고 있어.'] }), '/', p('sky', 'back', 'my:n:hips', { c: '그 시각, 하늘탑 꼭대기.' }), p('sky', 'low:0', 'my:n:idle', { s: ['my', '이 세계의 나는 아직 어리네.'] }), p('sky', 'cu:0', 'my:n', { s: ['my', `서두르자, ${S.suit.name}. 이번에는 늦으면 안 돼.`], c: '시즌 2 「두 번째 나」에서 계속' })]); S.done = true; Scene.end();
  } }
];
const CHAP = ['균열이 열린 밤', '낮의 얼굴', '둘 중 하나', '빈자리', '공명'];
// 밤 순찰: 할수록 어려워지는 짧은 임무
function patrol() {
  const n = S.patrol, sc = 1 + Math.min(n, 30) * .07, C = [[35, 35], [-35, -35], [105, -35], [-105, 35], [35, 105], [-35, -105], [105, 105], [-105, -35], [-35, 105]], a = C[n * 4 % 9], b = C[(n * 4 + 3) % 9], kind = [0, 1, 2, 3, 4, 5, 6, 7, 8][n % 9];
  const M = [['thug', 'doll', 'thug', 'heavy', 'thug', 'doll'], ['thug', 'fly', 'doll', 'fly', 'heavy', 'thug'], ['nin', 'thug', 'gun', 'fly', 'heavy', 'bom'], ['wiz', 'thug', 'med', 'nin', 'spl', 'gun']][n < 2 ? 0 : (n / 2 | 0) % 4], w = k => { const o = []; for (let i = 0; i < Math.min(6, 2 + k + (n / 3 | 0)); i++) o.push(M[(i + n) % 6]); return o; };
  const go = { k: 'go', text: '사건 현장으로 가세요', at: [a[0], 0, a[1]], r: 14 }, fight = (text, waves) => ({ k: 'fight', text, at: [a[0], 0, a[1]], waves });
  let f = [b[0], .1, b[1]], st, t = '무리 소탕', y;
  if (kind === 0) st = [go, fight('무리를 제압하세요', [w(0), w(1)])];
  if (kind === 1) { t = '도난 드론'; st = [{ k: 'chase', text: '드론에 다가가 공격하세요', time: 100, n: 3 + Math.min(3, n / 4 | 0), path: [[a[0], 22, a[1]], [a[0], 26, b[1]], [b[0], 22, b[1]], [b[0], 28, a[1]]], tip: 'chase' }]; }
  if (kind === 2) { const lab = (n / 9 | 0) % 2 === 0, B = STORY.find(q => q.t === '구조'), k0 = S.f.fork; S.f.fork = lab ? 'lab' : 'site'; const d = B.mission(); S.f.fork = k0; t = '한밤의 구조'; st = d.steps.map(q => ({ ...q, time: 120 })); f = d.from; y = d.yaw; }
  if (kind === 3) { t = '거대 경비 로봇'; st = [go, fight('폭주한 로봇을 멈추세요', n < 9 ? [['bot', 'doll']] : [['bot', 'fly', 'fly'], ['bot', 'nin']])]; }
  if (kind === 4) { t = '균열 고리 경주'; const ps = [], P = [[b[0], b[1]], [b[0], a[1]], [a[0], a[1]]]; for (let i = 0; i < 2; i++) { const [p, q] = [P[i], P[i + 1]], L = Math.hypot(q[0] - p[0], q[1] - p[1]), m = Math.max(1, Math.round(L / 46)); for (let j = 1; j <= m; j++) if (L > 5) ps.push([p[0] + (q[0] - p[0]) * j / m, 9 + (ps.length % 3) * 4, p[1] + (q[1] - p[1]) * j / m]); } st = [{ k: 'ring', text: '고리를 차례로 통과하세요', at: ps, time: 35 + ps.length * 11, tip: 'jump' }]; y = Math.atan2(ps[0][0] - f[0], ps[0][2] - f[2]); }
  if (kind === 5) { const v = (n / 9 | 0) % BOSS.length, bn = BOSS[v].n, h = bn === '용광로' || bn === '백야' || bn === '검은 제로' ? '를' : '을'; t = v ? `새로운 적, ${bn}` : '돌아온 공명'; st = [{ k: 'boss', v, text: `${v ? bn + h : '돌아온 공명을'} 막으세요`, at: [0, 34, -70], sc: .75 + Math.min(n, 30) * .04, tip: 'boss' }]; f = [0, 35, -52]; }
  if (kind === 6) { t = '도시 곳곳의 폭탄'; const ps = [[a[0], 0, a[1]], [a[0], 0, b[1]], [b[0], 0, a[1]]].filter((p, i, A) => A.findIndex(q => q[0] === p[0] && q[2] === p[2]) === i); st = [{ k: 'bomb', text: '폭탄 옆에 서서 해체하세요', at: ps, time: 60 + ps.length * 30, foes: M, tip: 'bomb' }]; }
  if (kind === 7) { t = '마지막까지 버티기'; st = [go, { k: 'hold', text: '시간이 다 될 때까지 지키세요', at: [a[0], 0, a[1]], time: 40 + Math.min(30, n), mix: M, tip: 'hold' }]; }
  if (kind === 8) { t = '현상수배'; st = [go, fight('우두머리를 잡으세요', [[M[0] + '*', 'thug', 'thug'], n > 12 ? [M[1] + '*', M[2] + '*'] : [M[1] + '*', 'doll']])]; }
  return { title: `밤 순찰 ${n + 1}: ${t}`, from: f, yaw: y ?? Math.atan2(a[0] - f[0], a[1] - f[2]), sc, steps: st };
}
