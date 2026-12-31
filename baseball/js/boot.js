// 매직넘버 — 로딩 화면: 실제로 불러온 만큼 매직넘버가 9에서 0으로 줄어든다. 가장 먼저 읽는 파일이라 다른 파일에 기대지 않는다
const Boot = (() => {
  const $b = id => document.getElementById(id), TIPS = ['매직넘버는 우승을 확정하기까지 필요한 승수예요', '훈련 미션을 깨면 성취도만큼 토큰을 받아요', '경기를 할 때마다 코인이 쌓여요. 코인으로 장비 팩을 열어요', '타격폼과 투구폼은 한 번 확정하면 바꿀 수 없어요', '선수는 다섯 명까지 따로 키울 수 있어요'];
  const SAY = [[0, '장비를 꺼내고 있어요'], [.3, '선수들이 몸을 풀고 있어요'], [.6, '야구장에 불을 켜고 있어요'], [.88, '관중이 들어오고 있어요']];
  let goal = .04, now = 0, n = 9, last = 0, got = 0, end = null, skip = false, dead = false;
  const all = 58, still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  $b('btip').textContent = TIPS[Math.floor(Math.random() * TIPS.length)];
  function draw() {
    const k = Math.min(9, 9 - Math.floor(now * 9 + 1e-6)), e = $b('bnum'); if (!e) return;
    if (k !== n) { n = k; e.textContent = k; if (!still) e.animate([{ transform: 'translateY(-34%) scaleY(.5)', opacity: .2 }, { transform: 'none', opacity: 1 }], { duration: 170, easing: 'ease-out' }); }
    $b('bbar').style.transform = `translateX(${(now - 1) * 100}%)`; $b('bball').style.transform = `translateX(${now * 100}%)`; $b('boot').setAttribute('aria-valuenow', Math.round(now * 100));
    $b('btext').textContent = now >= 1 ? '플레이볼!' : SAY.filter(s => now >= s[0]).pop()[1];
  }
  function tick(t) { // 빨리 불러와도 숫자가 읽히게 조금씩, 화면을 누르면 바로
    if (dead) return; const dt = last ? Math.min(.16, (t - last) / 1000) : 0; last = t; now = skip && end ? 1 : Math.min(goal, now + dt * .7); draw();
    if (now >= 1 && end) { const f = end; end = null; setTimeout(f, skip ? 0 : 380); return; } requestAnimationFrame(tick);
  }
  function fail(msg, again) { dead = true; const e = $b('boot'); if (!e) return; e.classList.add('bad'); $b('btext').textContent = msg; $b('btip').textContent = ''; if (again) { const b = document.createElement('button'); b.textContent = '다시 불러오기'; b.onclick = () => location.reload(); $b('btip').append(b); } }
  const js = e => e.target && e.target.tagName === 'SCRIPT';
  document.addEventListener('load', e => { if (js(e)) Boot.to(.04 + .66 * Math.min(1, ++got / all)); }, true);
  document.addEventListener('error', e => { if (js(e)) fail('불러오지 못했어요. 인터넷 연결을 확인해 주세요.', true); }, true);
  $b('boot').addEventListener('pointerdown', () => { skip = true; }); draw(); requestAnimationFrame(tick);
  return {
    to(v) { goal = Math.max(goal, v); }, fail,
    paint: () => new Promise(r => { let ok = false; const f = () => { if (!ok) { ok = true; r(); } }; requestAnimationFrame(() => setTimeout(f, 0)); setTimeout(f, 120); }), // 무거운 일을 하기 전에 화면을 한 번 그린다
    done: () => new Promise(r => { goal = 1; end = r; setTimeout(() => { now = 1; draw(); setTimeout(r, 60); }, 5000); }),
  };
})();
