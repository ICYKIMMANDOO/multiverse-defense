// 매직넘버 — 훈련 미션: 직접 해내면 달성도(별 0~3개)에 따라 토큰을 준다
const DRILL = { // k: 조작 종류, n: 기회 수, g: 별 1·2·3개 기준
  cage: { k: 'bat', n: 10, g: [2, 3, 5], m: '안타성 타구를 만들어라', d: '공 10개. 야수에게 안 잡힐 타구만 인정돼요.', u: '안타' },
  gym: { k: 'bat', n: 10, g: [2, 4, 6], m: '강한 타구를 날려라', d: '공 10개. 타구 속도 150km 이상이거나 100m 넘게 날아가면 성공이에요.', u: '강타' },
  film: { k: 'bat', n: 10, g: [5, 7, 9], m: '볼은 참고 스트라이크는 쳐라', d: '공 10개. 존 안에 오면 휘두르고 벗어나면 참아야 성공이에요. 맞히지 못해도 괜찮아요.', u: '정답' },
  field: { k: 'field', n: 5, g: [2, 3, 5], m: '타구를 아웃으로 만들어라', d: '타구 5개. 잡고 알맞은 루로 던지면 성공이에요.', u: '아웃' },
  long: { k: 'pit', n: 8, g: [3, 5, 7], m: '힘을 완벽하게 실어라', d: '공 8개. 표시를 초록 구간에 맞추면 성공이에요.', u: '완벽' },
  pen: { k: 'pit', n: 8, g: [2, 4, 6], m: '포수 미트를 맞혀라', d: '공 8개. 노란 미트 표시 안에 꽂으면 성공이에요.', u: '명중' },
  spin: { k: 'pit', n: 8, g: [2, 4, 6], m: '변화구를 낮게 떨어뜨려라', d: '공 8개. 빠른 공 계열이 아닌 공으로 노란 표시를 맞혀야 성공이에요.', u: '명중' },
  run: { k: 'pit', n: 10, g: [5, 7, 9], m: '지친 몸으로 스트라이크를 던져라', d: '공 10개. 체력이 떨어진 상태라 공이 흔들려요.', u: '스트라이크' },
};
const STAR_TOK = [1, 2, 3, 5];
class Drill extends Match {
  myK() { const k = super.myK(); return k < 1 ? 7 : k; }
  derbyPitch() {
    const s = this, slow = Math.max(1.3, D().slow), a = { vel: 46, brk: 50, hand: chance(.7) ? 1 : -1 }, t = s.id === 'gym' ? 'ff' : pick(['ff', 'ff', 'sl', 'ch', 'cu']); let x = gauss() * .11, y = .8 + gauss() * .14;
    if (s.id === 'film') { const out = chance(.5); do { x = gauss() * .3; y = .8 + gauss() * .36; } while (out ? outBy(x, y) < .07 || outBy(x, y) > .4 : !inZone(x, y)); } return makePitch(t, x, y, a, slow);
  }
  async run() {
    const s = this, M = DRILL[s.id], pit = M.k === 'pit'; s.derby = s.drill = true; s.top = M.k !== 'bat'; s.pitching = pit; s.hit = 0; s.n = M.n; s.pciP = { x: 0, y: .8 }; if (s.id === 'spin' && !s.me.ars.some(a => PITCH[a].g !== 'f')) s.me = { ...s.me, ars: [...s.me.ars.slice(0, ARS_MAX - 1), S.pk.find(a => PITCH[a].g !== 'f') || 'cu'] }; s.sel = s.id === 'spin' ? Math.max(0, s.me.ars.findIndex(a => PITCH[a].g !== 'f')) : 0;
    Stage.clear(); Stage.setPark(s.my, null, 'day'); HUD.show(s); s.dressField(); s.idx[s.mySide] = s.slot; s.dressBatter(); Snd.base = .015; Snd.crowd(.015); HUD.drill(s, M); await HUD.toast('훈련 시작', M.m, 1.3);
    while (s.n > 0 && !s.quit) {
      let ok = false; s.balls = s.strikes = 0; HUD.drill(s, M);
      if (M.k === 'bat') { HUD.mode('bat', s); s.batCam(true); Stage.people.d1.root.visible = Stage.people.ump.root.visible = false; const r = await s.onePitch(s.me, s.ps[0], false); if (s.quit) return null; if (s.id === 'film') { ok = inZone(s.P.x, s.P.y) === (s.res.res !== 'take'); } else if (r && r.ball) ok = s.id === 'cage' ? r.real !== 'FO' && r.real !== 'GO' && r.real !== 'DP' && r.real !== 'E' : r.c.ev >= 150 || r.ball.dist >= 100; }
      else if (pit) {
        HUD.mode('pit', s); s.pitCam(true); for (const i of [3, 5]) if (Stage.people['d' + i]) Stage.people['d' + i].root.visible = false; s.en = s.id === 'run' ? 26 : 100; s.aimP = s.aimP || { x: 0, y: .75 }; const T = s.id === 'pen' ? { x: pick([-1, 1]) * rand(.08, .2), y: pick([.52, 1.02]) + rand(-.05, .05) } : s.id === 'spin' ? { x: rand(-.2, .2), y: rand(.42, .55) } : null; HUD.o.tgt = T && { ...T, r: .15 };
        const r = await s.throwOne(s.hitter, s.me); HUD.o.tgt = null; if (s.quit || r === 'auto') return null; const P = s.last2; ok = s.id === 'run' ? inZone(P.x, P.y) : s.id === 'long' ? s.perf : Math.hypot(P.x - T.x, P.y - T.y) <= T0R && (s.id === 'pen' || PITCH[P.type].g !== 'f');
      } else { s.st = { outs: rand(2) | 0, bases: [chance(.5) ? s.opR.bats[1] : null, null, null] }; s.idx[0]++; const g = s.R.fd.good; let r = null; for (let i = 0; i < 4 && !r; i++) r = await s.fieldPA(); if (s.quit) return null; ok = s.R.fd.good > g; }
      s.n--; if (ok) s.hit++; HUD.drill(s, M); HUD.pop(ok ? '성공!' : '아쉬워요', `${s.hit} / ${M.n - s.n}`); ok ? Snd.ok() : Snd.no(); await wait(.45);
    }
    if (s.quit) return null; Input.on = null; Snd.base = .03; Snd.crowd(.03); HUD.hide(); return { hit: s.hit, star: M.g.filter(v => s.hit >= v).length };
  }
}
const T0R = .15, starH = n => `<span class="stars" aria-label="별 ${n}개">${[0, 1, 2].map(i => `<svg viewBox="0 0 24 24" class="${i < n ? 'on' : ''}"><path d="M12 2l3 6.6 7.2.8-5.4 4.8 1.6 7.1L12 17.6 5.6 21.300 7.200 14.200 1.800 9.400 9 8.600z"/></svg>`).join('')}</span>`;
async function trainSheet(t) { // 미션 안내 → 직접 또는 맡기기
  if (t.id === 'rest') return doTrain(t); const M = DRILL[t.id], low = S.en < 30;
  const r = await HUD.sheet(`<p class="when">${t.n} 미션</p><h2>${M.m}</h2><p>${M.d}</p><div class="mis">${M.g.map((g, i) => `<div>${starH(i + 1)}<b>${M.u} ${g}개</b><span>토큰 ${STAR_TOK[i + 1]}개</span></div>`).join('')}</div><p class="note">별이 없어도 토큰 1개는 받아요.${low ? ` 지금은 체력이 낮아서 1개 적게 받고, ${S.hs ? '몸에 탈이 날' : '다쳐서 몇 주 쉬게 될'} 수도 있어요.` : ''}${t.id === 'film' ? ' 이번 주 상대 투수의 버릇 하나를 미리 알게 돼요.' : ''}</p><div class="col"><button data-r="0" class="pri">직접 훈련하기</button><button data-r="1">코치에게 맡기기 (토큰 1~2개)</button><button data-r="2">돌아가기</button></div>`);
  if (r === 2) return; if (r === 1) return doTrain(t); const c = matchCfg(S.hs ? hsOpp(S) : nextOpp(S).opp, true, {}); busy = true; let R = null; try { R = await new Drill({ ...c, id: t.id, bat: true, pit: DRILL[t.id].k === 'pit', closer: false, tr: [], form: 0, heat: 0 }).run(); } catch (e) { console.error(e); } busy = false; HUD.hide(); if (!R) return hub(true); await doTrain(t, 0, R);
}
async function doTrain(t, quiet, R) { // 체력을 쓰고 토큰을 받는다. 받은 토큰 수를 돌려준다
  const c = trainCost(t), low = S.en < 30 && c > 0; S.en = clamp(S.en - c, 0, 100); let k = 0, hurt = false; if (t.id === 'rest') S.form = clamp(S.form + 1, -3, 3); else { k = R ? STAR_TOK[R.star] : chance(.5) ? 2 : 1; if (low) k = Math.max(0, k - 1); S.gp += k * 10; pgAdd(S, R ? 10 + R.star * 15 : 5); }
  if (low && chance(.24)) { if (canHurt(S)) { window.hurt(S); hurt = 2; } else { hurt = true; S.form = clamp(S.form - 2, -3, 3); S.en = Math.max(0, S.en - 10); } } if (t.id === 'film') S.flm = S.year * 100 + S.wk; S.phase = 'game'; save(); if (quiet) return k; const inj = hurt === 2 ? `무리한 훈련으로 다쳤어요. ${hurtT()}` : hurt ? '무리한 훈련으로 몸에 탈이 났어요. 컨디션이 떨어집니다' : '';
  if (R) { showcase(S, team(), todOf(), S.name); R.star > 1 ? Snd.fanfare() : Snd.up(); const M = DRILL[t.id]; await HUD.sheet(`<p class="when">${t.n} 결과</p>${starH(R.star)}<h2>${['다음엔 해낼 수 있어요', '미션 달성!', '훌륭해요!', '완벽한 훈련!'][R.star]}</h2><p>${M.u} ${R.hit}개 / ${M.n}번</p><div class="rew"><span>토큰 <b>+${k}</b></span></div>${inj ? `<p>${inj}.</p>` : ''}<p class="note">토큰은 성장 탭에서 원하는 능력치에 써요.</p><div class="row"><button data-r="0" class="pri">확인</button></div>`); return hub(true), k; }
  Snd.ok(); hub(); flash(inj || (t.id === 'rest' ? '푹 쉬었어요' : `훈련 완료, 토큰 +${k}`)); return k;
}
