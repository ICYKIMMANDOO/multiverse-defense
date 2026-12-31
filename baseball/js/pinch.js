// 매직넘버 — 대타와 대주자: 1군 첫해, 벤치에서 시작한 날에는 승부처에 불려 나간다
GOALS.ph = [[['한 번 출루하기', 1, R => R.bat.h + R.bat.bb]], [['안타나 도루 1개', 1, R => R.bat.h + R.bat.sb]], [['장타 치기', 1, R => R.bat.d + R.bat.t + R.bat.hr]]];
function benchDay(S) { // 'ph' 대타, 'pr' 대주자, ''
  if (!S || S.role !== 'bat' || S.hs || S.guest || S.inj || !isTop(S) || S.phase !== 'game' || S.svc > 0 || S.trust >= 58 || byeOn(S)) return ''; const r = seeded('bn' + S.id + S.year + '.' + S.wk); return r() < .36 ? rate(S, 'spd') > 61 && r() < .45 ? 'pr' : 'ph' : '';
}
const benchCfg = S => { const k = benchDay(S); return k ? { bench: k, bat: false } : {}; };
const benchCard = () => benchDay(S) ? '<p class="ptc"><b>벤치 출발</b> 오늘은 승부처에 대타나 대주자로 나가요. 잘하면 감독이 더 믿어요</p>' : '';
async function pinchCall(s) { // 우리 공격 때마다 부를 순간인지 본다. 대주자로 뛰었으면 true
  if (!s.bench || s.benchIn || s.auto || s.quit || !s.myBat || s.st.outs > 2) return false; const B = s.st.bases, n = B.filter(Boolean).length, d = Math.abs(s.score[0] - s.score[1]), L = s.lu[s.bs];
  if (s.bench === 'pr' && s.inn > 6 && B[0] && !B[1] && s.st.outs < 2 && d < 5) {
    const i = L.indexOf(B[0]); if (i >= 0) { const o = L[i]; L[i] = s.me; B[0] = s.me; pinchIn(s); await pinchScene(s, '대주자', `${o.name} 대신 1루로. ${s.inn}회${s.top ? '초' : '말'}, 발로 승부해요`, 1); if (s.quit) return true; HUD.bug(s); await s.steal(); s.fresh = false; return true; }
  }
  if (!(s.inn > 7 || s.inn > 5 && n && d < 5 || s.inn > 6 && d < 3)) return false; if (s.bench === 'pr' && s.inn < 9 && !(s.inn === 8 && s.st.outs === 2)) return false;
  const i = s.idx[s.bs] % 9, o = L[i]; L[i] = s.me; pinchIn(s); await pinchScene(s, '대타', `${o.name} 대신 타석으로. ${s.inn}회${s.top ? '초' : '말'} ${n ? '주자 있는 승부처예요' : '분위기를 바꿀 차례예요'}`); return false;
}
function pinchIn(s) { s.benchIn = 1; s.bat = true; s.R.bench = 1; s.fresh = false; s.shown = 0; }
async function pinchScene(s, t, sub, run) { // 감독이 어깨를 두드리고, 나는 몸을 풀고 나간다
  Stage.boardMsg(t, s.me.name, s.my.full); if (Opt.fast) { await HUD.toast(t + '!', sub, 1.2); return; }
  await ptScene(s, async po => {
    const X = -6.5, Z = 1.6, k = (p, o) => Stage.kit(s.my, s.home, p, o), a = Stage.put('v0', k(s.me, run ? { helmet: true } : { helmet: true, bat: true, mirror: s.me.bh < 0 }), X, Z, .1), c = Stage.put('v1', { ...k({ name: '', no: 0, skin: .12 }, {}), jersey: s.my.c1, sleeve: s.my.c1, no: undefined, eq: {} }, X - .95, Z - .2, 1.1); a.idle = run ? q => base({ h: [0, .9 + Math.abs(Math.sin(q * 5)) * .05, 0], fl: [.13, .075 + Math.max(0, Math.sin(q * 5)) * .25, .06], fr: [-.13, .075 + Math.max(0, -Math.sin(q * 5)) * .25, .06], hl: [.2, 1.12, .3], hr2: [-.2, 1.12, .3] }) : POSE.proud; c.idle = q => base({ h: [0, .92, 0], hr2: [-.12, 1.34 + Math.abs(Math.sin(q * 4)) * .05, .46], hd: [0, .1] }); Snd.organ(); Snd.cheer(.8);
    let t0 = 0, sw = 0; const f = (_, dt) => { t0 += dt; if (!run && !sw && t0 > 1.5) { sw = 1; a.fb = batForm(s.me); a.play(swingClip(.9, 1, a.fb), .7, { back: .4 }); Snd.whiff(); } const D = (po ? 5.6 : 4.4) - t0 * .2, g = .35 - t0 * .1; Stage.view([X + Math.sin(g) * D, 1.45, Z + Math.cos(g) * D], [X + (po ? -.3 : .8), po ? .9 : 1.05, Z], po ? 48 : 40, t0 < .05); }; Loop.fns.add(f); f(0, .01); const e = fxLayer('cer awx', `<div><small>${s.my.full}</small><b>${t} ${esc(s.me.name)}</b><span>${sub}</span></div>`); await fxNap(e, 3.6); Loop.fns.delete(f); fxOut(e);
  }); s.fresh = false;
}
function benchPay(S, R) { // 벤치에서 나와 해낸 날에는 신뢰를 더 얻는다
  if (!R.bench) return ''; const b = R.bat, ok = b.h + b.bb + b.sb > 0; if (!ok) return '<p class="wkl">벤치에서 나와 아쉽게 물러났어요. 다음 기회가 또 와요.</p>'; const v = b.h ? 4 : 2; S.trust = clamp(S.trust + v, 0, 100); return `<p class="wkl">벤치에서 나와 제 몫을 했어요. 감독 신뢰 +${v}</p>`;
}
