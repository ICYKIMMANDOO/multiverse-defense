// 매직넘버 — 전력분석실: 경기 전에 상대 선발의 공이나 경계할 타자를 영상으로 미리 본다. 능력치는 바뀌지 않고 정보만 준다
const scWeak = p => { const L = [['ctl', '제구가 흔들려요', '볼을 잘 골라내면 유리해요'], ['vel', '구속이 빠르지 않아요', '직구를 노려볼 만해요'], ['brk', '변화구가 덜 꺾여요', '변화구도 끝까지 따라가 보세요'], ['sta', '체력이 약해요', '많이 던지게 할수록 흔들려요']]; return L.sort((a, b) => p[a[0]] - p[b[0]])[0]; };
const scGood = p => p.vel >= p.brk && p.vel >= p.ctl ? '빠른 공이 가장 큰 무기예요' : p.brk >= p.ctl ? '변화구가 날카로워요' : '원하는 곳에 정확히 던져요';
const scCan = S => S.phase === 'game' && !S.guest;
const scBtn = () => scCan(S) ? '<button id="xsc" class="ntc"><span><b>전력분석실</b><small>' + (isBat(S) ? '상대 선발의 공을 영상으로 미리 보기' : '경계할 타자의 강점과 약점 보기') + '</small></span></button>' : '';
async function scoutGo() {
  const n = nextPlay(S), O = teamById(n.opp), R = roster(n.opp, S.year, S.lv, S.lg), T = team(), po = innerHeight > innerWidth, pit = !isBat(S); busy = true; ui().innerHTML = ''; ui().className = ''; theme(O); Stage.clear(); Stage.setPark(n.home ? T : O, null, 'day'); Stage.inset = Stage.insetX = 0; Snd.base = .01; Snd.crowd(.01); let e, stop = 0; const v = V3();
  const scr = (a, b, c, i, N, h = '') => { e = fxLayer('cer scx', `<header><b>전력분석실</b><span>${i} / ${N}</span></header><button>건너뛰기</button>${h}<div><small>${a}</small><b>${b}</b><span>${c}</span></div>`); e.querySelector('button').onpointerdown = ev => { stop = 1; e.skip = true; ev.stopPropagation(); }; Snd.tap(); };
  try {
    if (!pit) {
      const p = R.pits[(S.wk + 1) % 4], bh = S.bat === 'L' ? -1 : 1, pt = Stage.put('d0', Stage.kit(O, !n.home, p, { glove: true, pit: true, mirror: p.hand < 0 }), 0, -18.3, 0); pt.root.position.y = .25; pt.fp = pitForm(p); pt.idle = pt.stn = pitIdle(pt.fp); const ct = Stage.put('d1', Stage.kit(O, !n.home, R.bats.find(q => q.pos === 'C') || R.bats[0], { glove: true, helmet: true }), 0, .95, Math.PI); ct.idle = POSE.crouch; ct.root.visible = false; const w = scWeak(p), A = p.ars.slice(0, 3), N = A.length + 1; Stage.boardMsg('전력분석', p.name, O.full);
      for (const [i, k] of A.entries()) {
        const q = PITCH[k], P = makePitch(k, i === 0 ? .1 * bh : -.14 * bh, i === 0 ? .88 : .6, p, 1.45); scr(i ? i === 1 ? '투 스트라이크에서 조심할 공' : '섞어 던지는 공' : `${p.name} · ${p.hand < 0 ? '좌완' : '우완'}`, q.n, `${Math.round(P.kmh)}km 안팎 · ${i ? q.d || '타자 앞에서 움직여요' : scGood(p)}`, i + 1, N); let t = -1.15, th = 0, rel = 0; pt.anim = null; pt.idle = pt.stn; Stage.setBall(null); Stage.trailOn = false; const side = i % 2;
        const f = (_, dt) => { const slow = t > P.T * .5 && t < P.T ? .42 : 1; t += dt * slow; if (!th && t > -.98) { th = 1; pt.play(pitchClip(pt.fp), 1.4, { next: POSE.ready }); } if (t > 0) { if (!rel) { rel = 1; Stage.startTrail(q.c, 1.1); Snd.whiff(); } if (t < P.T) { pitchPos(P, t / P.T, v); Stage.setBall(v); } else if (rel === 1) { rel = 2; Snd.mitt(1); } } side ? Stage.view([-bh * 1.5, 1.75, 4.6], [0, po ? .45 : .75, -9], po ? 32 : 24, t < -1.1) : Stage.view([0, 1.45, 4.2], [0, po ? .5 : .8, -9], po ? 30 : 22, t < -1.1); }; Loop.fns.add(f); f(0, .001); await fxNap(e, 1.15 + P.T * 1.8 + .9); Loop.fns.delete(f); if (stop) break;
      }
      if (!stop) { Stage.setBall(null); Stage.trailOn = false; pt.idle = POSE.stand; scr('약점', w[1], w[2], N, N, `<section>${[['구속', p.vel], ['제구', p.ctl], ['변화', p.brk], ['체력', p.sta]].map(([a, x]) => `<p class="${x === p[w[0]] ? 'wk' : ''}"><span>${a}</span><i><u style="width:${x}%"></u></i><b>${grade(x)}</b></p>`).join('')}</section>`); let t = 0; const f = (_, dt) => { t += dt; Stage.view([Math.sin(.5 - t * .06) * (po ? 6.4 : 5), 1.5, -18.3 + Math.cos(.5 - t * .06) * (po ? 6.4 : 5)], [po ? 0 : .9, po ? .7 : 1.1, -18.3], po ? 44 : 36, t < .05); }; Loop.fns.add(f); f(0, .001); await fxNap(e, 4.2); Loop.fns.delete(f); }
    } else {
      const L = R.bats.slice().sort((a, b) => b.pow + b.con - a.pow - a.con).slice(0, 2);
      for (const [i, b] of L.entries()) {
        const bh = b.bh, A = Stage.put('b', Stage.kit(O, !n.home, b, { helmet: true, bat: true, mirror: bh < 0 }), 0, 0, bh > 0 ? HP : -HP), Z = hotOf(b); A.fb = batForm(b); A.idle = A.stn = batIdle(A.fb, A); Stage.boardMsg('전력분석', b.name, O.full);
        const nm = q => ['왼쪽 높은', '가운데 높은', '오른쪽 높은', '왼쪽', '한가운데', '오른쪽', '왼쪽 낮은', '가운데 낮은', '오른쪽 낮은'][q], cold = Z.map((x, q) => x < 0 ? q : -1).filter(q => q >= 0), F = q => q - q % 3 + 2 - q % 3; // 투수가 보는 방향으로 뒤집는다
        scr(`${POS[b.pos] || ''} · ${bh < 0 ? '좌타' : '우타'} · 컨택 ${b.con} 파워 ${b.pow}`, esc(b.name), `약점: ${cold.slice(0, 2).map(q => nm(F(q))).join(', ')} 공`, i + 1, L.length, `<section class="zn">${Array.from({ length: 9 }, (_, q) => { const x = Z[F(q)]; return `<i class="${x > 0 ? 'h' : x < 0 ? 'c' : ''}">${x > 0 ? '강함' : x < 0 ? '약함' : ''}</i>`; }).join('')}</section>`); let t = 0, sw = 0;
        const f = (_, dt) => { t += dt; if (!sw && t > 1.5) { sw = 1; A.play(swingClip(.85, 1, A.fb), .9, { back: .3 }); } if (sw === 1 && t > 1.86) { sw = 2; Snd.bat(.8); } const a = -.5 + t * .1, D = po ? 6.2 : 4.6; Stage.view([Math.sin(a) * D, 1.4, Math.cos(a) * -D], [po ? 0 : -.9 * Math.cos(a), po ? .72 : 1, 0], po ? 46 : 38, t < .05); }; Loop.fns.add(f); f(0, .001); await fxNap(e, 5); Loop.fns.delete(f); if (stop) break;
      }
    }
  } catch (x) { console.error(x); } if (e) fxOut(e); Stage.trailOn = false; Stage.setBall(null); Stage.clear(); Snd.base = .025; busy = false; hub(true);
}
