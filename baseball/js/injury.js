// 매직넘버 — 부상과 재활: 지친 몸으로 무리했을 때만 다친다. 재활 미션을 잘하면 빨리 돌아온다
const INJ = { bat: [['종아리 뭉침', 1], ['손목 통증', 2], ['햄스트링 통증', 3], ['옆구리 근육 손상', 4]], pit: [['손가락 물집', 1], ['어깨 뭉침', 2], ['팔꿈치 염증', 3], ['어깨 염증', 4]] };
const canHurt = S => !S.hs && !S.guest && !S.inj && 'train game'.includes(S.phase);
function hurt(S) { // 가벼운 부상이 더 흔하다
  const L = INJ[isPit(S) && (!isBat(S) || chance(.5)) ? 'pit' : 'bat'], [n, w] = L[Math.floor(Math.pow(Math.random(), 1.6) * L.length)]; S.inj = { n, w, t: w }; S.form = clamp(S.form - 1, -3, 3);
  news(S, `${S.name}, ${n}으로 ${w}주 이탈`.replace(/([가-힣])으로/, (m, c) => { const j = (c.charCodeAt(0) - 44032) % 28; return c + (j && j !== 8 ? '으로' : '로'); }), '구단은 완전히 나을 때까지 기다리겠다고 했어요.'); return S.inj;
}
const hurtT = () => `${S.inj.n}이에요. 회복까지 ${S.inj.w}주가 걸려요`.replace(/([가-힣])이에요/, (m, c) => (c.charCodeAt(0) - 44032) % 28 ? c + '이에요' : c + '예요');
const hurtMsg = () => msg('몸에 탈이 났어요', `<p>${hurtT()}. 재활 미션을 잘 해내면 더 빨리 돌아올 수 있어요.</p>`, '재활 시작하기');
function injH() { const I = S.inj; return `<div class="ijc"><small>부상자 명단</small><b>${I.n}</b><span>복귀까지 <em>${I.w}주</em></span>${bar((I.t - I.w) / I.t * 100, 'g')}<p>초록 구간에 맞춰 다섯 번 눌러요. 네 번 이상 맞히면 회복이 1주 빨라져요.</p></div><button class="play" id="rhgo">재활 미션 하기</button><div class="row"><button id="rh1">이번 주는 쉬기</button>${I.w > 1 ? '<button id="rhall">복귀까지 자동</button>' : ''}</div>`; }
const bindInj = () => { on('#rhgo', () => rehab(true)); on('#rh1', () => rehab()); on('#rhall', () => simWeek(S.inj.w)); };
function injWeek(S, n) { // 재활로 보낸 한 주
  S.inj.w -= n; const due = seaPlan(S).evs.find(v => v.s === S.wk && evCan(S, v.e) && !evDone(S, v.e)); if (due) { S.ne[due.e] = S.year; news(S, `${S.name}, ${EVT[due.e].n} 대표팀 합류 불발`, '부상 때문에 이번 대회는 함께하지 못해요.'); }
  const w = finishWeek(S, null); if (S.inj.w <= 0 || S.phase === 'end') { w.back = S.inj.n; S.inj = null; S.en = 100; S.form = Math.max(0, S.form); news(S, `${S.name}, 부상 털고 복귀`, '팬들이 이름을 외치며 맞아 줬어요.'); } return w;
}
async function rehab(play) {
  if (!S.inj) return; let k = null; if (play) { k = await rehabGame(); if (k === null) return hub(); } const wk = S.wk, rk = rows(S).findIndex(x => x.id === S.team) + 1, good = k > 3, tk = k === null ? 0 : [0, 0, 0, 1, 2, 3][k]; S.gp += tk * 10; const w = injWeek(S, good ? 2 : 1); save(); w.back ? Snd.fanfare() : Snd.ok(); showcase(S, team(), todOf(), w.back ? '복귀!' : S.name);
  await HUD.sheet(`<p class="when">${wk}주차 재활</p><h2>${w.back ? '다 나았어요!' : `복귀까지 ${S.inj.w}주`}</h2><p>${k === null ? '무리하지 않고 푹 쉬었어요.' : good ? '몸이 가벼워요. 회복이 1주 빨라졌어요.' : `${k}번 맞혔어요. 네 번이면 더 빨리 돌아올 수 있어요.`}${w.back ? ' 다음 주부터 다시 뛰어요.' : ''}</p>${tk ? `<div class="rew"><span>토큰 <b>+${tk}</b></span></div>` : ''}<div class="row"><button data-r="0" class="pri">확인</button></div>`);
  tab = 'home'; await calShow(S, wk, wk, { rk }); await magicShow(S, w.mg); await weekExtras(w); hub(true);
}
function rehabGame() { // 움직이는 표시를 초록 구간에서 멈춘다. 맞힌 횟수, 그만두면 null
  return new Promise(ok => {
    const m = $('modal'); m.innerHTML = `<div class="sheet rhb" role="dialog" aria-modal="true"><p class="when">재활 미션</p><h2>초록 구간에서 눌러요</h2><div class="rht"><i class="z"></i><i class="p"></i></div><div class="rhd">${'<i></i>'.repeat(5)}</div><button class="play" id="rhb">지금!</button><div class="row"><button id="rhx">그만두기</button></div></div>`; m.hidden = false;
    const z = m.querySelector('.z'), p = m.querySelector('.p'), D = m.querySelectorAll('.rhd i'); let n = 0, hit = 0, t = 0, hold = 0, c = 50, w = 24; const next = () => { w = 25 - n * 2.6; c = 22 + Math.random() * 56; z.style.left = c - w / 2 + '%'; z.style.width = w + '%'; z.className = 'z'; }; next();
    const pos = () => 50 - 50 * Math.cos(t * (2.3 + n * .42)), end = v => { Loop.fns.delete(f); removeEventListener('keydown', key); m.hidden = true; ok(v); }, f = (_, dt) => { if (hold > 0) { if ((hold -= dt) <= 0) { if (n > 4) return end(hit); t = 0; next(); } return; } t += dt; p.style.left = pos() + '%'; };
    const tap = () => { if (hold > 0 || n > 4) return; const g = Math.abs(pos() - c) <= w / 2 + 1.2; D[n].className = g ? 'ok' : 'no'; z.classList.add(g ? 'ok' : 'no'); g ? (hit++, Snd.ok()) : Snd.no(); n++; hold = .55; }, key = e => { if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); if (!e.repeat) tap(); } };
    Loop.fns.add(f); addEventListener('keydown', key); $('rhb').onpointerdown = e => { e.preventDefault(); Snd.resume(); tap(); }; $('rhx').onclick = () => end(null);
  });
}
function cleanInj(S) { const I = S.inj, n = v => Number.isFinite(v) ? clamp(Math.round(v), 1, 8) : 1; S.inj = I && typeof I === 'object' && !S.hs && [...INJ.bat, ...INJ.pit].some(x => x[0] === I.n) ? { n: I.n, w: n(I.w), t: Math.max(n(I.w), n(I.t)) } : null; }
