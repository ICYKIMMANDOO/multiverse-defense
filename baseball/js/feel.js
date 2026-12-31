// 매직넘버 — 손맛과 보기 설정: 진동, 글자 크기, 색 구분
Opt.vib ??= true; Opt.fs ??= 0; Opt.cb ??= false;
const canVib = touch && 'vibrate' in navigator;
const VIB = { hr: [40, 50, 60, 50, 180], k: [30, 40, 90], hit: 28, out: [70], pf: [20, 30, 60] };
function buzz(k) { if (!canVib || !Opt.vib) return; try { navigator.vibrate(VIB[k]); } catch { } }
function feelSet() { const b = document.body.classList; b.toggle('cb', !!Opt.cb); b.toggle('fs1', Opt.fs === 1); b.toggle('fs2', Opt.fs === 2); }
const okC = () => Opt.cb ? '#46a6ff' : '#4fd07d', ngC = () => Opt.cb ? '#ff9a2e' : '#d5232f'; // 좋음과 나쁨의 색
{ // 화면에 뜨는 판정에 맞춰 울린다
  const c0 = HUD.call; HUD.call = function (t, s, k, d) { if (this.m) { const x = String(t); if (/홈런/.test(x) && k === 'good') buzz('hr'); else if (/^(헛스윙 )?삼진/.test(x)) buzz(k === 'good' ? 'k' : 'out'); } return c0.call(this, t, s, k, d); };
  const b0 = Snd.bat; Snd.bat = function (q) { if (HUD.m) buzz(q > .9 ? 'pf' : 'hit'); return b0.call(this, q); };
}
const feelH = seg => `<h3>글자 크기</h3>${seg('fs', [[0, '보통'], [1, '크게'], [2, '아주 크게']])}<h3>색 구분</h3>${seg('cb', [[false, '기본'], [true, '잘 보이게']])}<p>${Opt.cb ? '초록과 빨강 대신 파랑과 주황을 쓰고, 핫존과 콜드존에 +와 - 표시를 넣어요.' : '초록과 빨강이 비슷해 보이면 바꿔 보세요.'}</p><h3>진동</h3>${canVib ? seg('vib', [[true, '켬'], [false, '끔']]) + '<p>홈런, 삼진, 타격 순간에 울려요.</p>' : '<p>이 기기나 브라우저에서는 진동을 쓸 수 없어요.</p>'}`;
feelSet();
