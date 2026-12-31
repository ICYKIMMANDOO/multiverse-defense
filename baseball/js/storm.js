// 매직넘버 — 우천중단, 강우콜드, 노게임, 더블헤더
/* ── 방수포를 덮은 내야 ── */
function tarpMake() {
  const G = new THREE.Group(), tarp = new THREE.Mesh(new THREE.PlaneGeometry(36, 36, 24, 24).rotateX(-HP), mat('#3c78a8', { roughness: .32, metalness: .15 })), P = tarp.geometry.attributes.position; for (let i = 0; i < P.count; i++) P.setY(i, .1 + Math.abs(Math.sin(P.getX(i) * .9) * Math.cos(P.getZ(i) * .7)) * .09); tarp.geometry.computeVertexNormals(); tarp.rotation.y = Math.PI / 4; tarp.position.set(0, .06, -20.5); tarp.receiveShadow = true; G.add(tarp);
  for (let i = 0; i < 12; i++) { const a = new THREE.Mesh(new THREE.CylinderGeometry(rand(.6, 1.7), rand(.6, 1.7), .02, 18), mat('#9fc4d8', { roughness: .08, metalness: .6, transparent: true, opacity: .6 })); a.position.set(rand(-9, 9), .24, rand(-27, -13)); G.add(a); } return G;
}
const crewKit = (H, p) => ({ ...Stage.kit(H, true, p, {}), jersey: '#e8b52e', pants: '#2a2f36', sleeve: '#e8b52e', cap: '#2a2f36', text: '', no: undefined, eq: {} });
const dropG = g => { Stage.scene.remove(g); g.traverse(o => { if (o.geometry && o.geometry !== G0.cap) o.geometry.dispose(); }); };
/* ── 경기 도중에 멈춘다 ── */
const stormPlan = s => { s.sto = Air.k === 'rain' && S && !S.hs && !S.guest && !s.nat && !s.post && !s.asg && !s.mo && chance(.6) ? 2 + Math.floor(Math.random() * 6) : 0; };
function voidOk() { // 노게임이 되면 그 경기를 뒤로 미룰 수 있는지
  const k = nextPlay(S).k, r = rnOf(S), x0 = r.x; if (S.lg !== 'kbo' || isMk(S) || k < 0) return false; r.x = S.wk * 10 + k; const ok = rnMine(S, rainWeek(S)).some(e => e[1] === k); r.x = x0; return ok;
}
async function stormAt(s) { // 한 이닝이 끝난 뒤. 경기가 여기서 끝나면 true
  if (s.top || !s.sto || s.inn < s.sto || s.inn > 8 || s.auto || s.quit) return false; s.sto = 0; const kbo = S.lg === 'kbo', d = s.score[0] - s.score[1], call = s.inn > 4 && (kbo || d) && chance(.5), no = !call && s.inn < 5 && chance(.3) && voidOk(), c = await stormScene(s); if (s.quit) return false;
  const mn = 40 + Math.floor(Math.random() * 8) * 10, o = []; if (c === 1) { const v = Math.round(60 + S.fans * .015); S.fans += v; S.en = clamp(S.en - 4, 0, 100); o.push('관중석이 웃음바다가 됐어요', `팬 +${v}`); } else if (c === 2) { matePlus(S, 5); o.push('비 오는 더그아웃에서 이야기꽃이 폈어요', '동료 친밀도 +5'); } else { s.form = clamp(s.form + 1, -3, 3); o.push('몸이 식지 않았어요', '이 경기 컨디션 상승'); } if (c && s.pitching) s.en = Math.max(8, s.en - 10);
  if (call) { s.R.called = s.inn; Stage.boardMsg('강우콜드', `${s.score[0]} : ${s.score[1]}`, `${s.inn}회`); Snd.boom(); await HUD.toast('강우콜드!', `비가 그치지 않아 ${s.inn}회로 끝났어요. ${o.join(', ')}`, 2.6); return true; }
  if (no) { s.R.nog = 1; Stage.boardMsg('노게임', '우천으로 무효'); Snd.no(); await HUD.toast('노게임', '5회를 마치지 못해 없던 경기가 됐어요', 2.6); return true; }
  rain(false); Air.k = 'cloud'; Air.d = 1.03; Snd.cheer(.7); await HUD.toast('경기를 다시 시작해요', `${mn}분 만에 비가 그쳤어요. ${o.join(', ')}`, 2.4); s.fresh = false; return false;
}
async function stormScene(s) {
  HUD.mode('play', s); Stage.setBall(null); HUD.zone(false); HUD.aim(null); HUD.pci(false); Stage.inset = 0; let G = null; const hide = Object.values(Stage.people), po = Stage.cam.aspect < .8; Stage.boardMsg('우천중단', `${s.score[0]} : ${s.score[1]}`, `${s.inn}회 종료`); let f = null, a = 0, sl = 0, me = null, crew = [], e = null, snd = 0;
  if (!Opt.fast) {
    hide.forEach(p => p.root.visible = false); G = tarpMake(); Stage.scene.add(G); const H = s.home ? s.my : s.opp, Q = s.myR.bats; me = Stage.put('v0', Stage.kit(s.my, s.home, s.me, {}), 0, 1.2, Math.PI * .85); me.idle = t => base({ h: [0, .92, 0], hd: [-.34 + Math.sin(t) * .05, .2], hl: [.34, 1.28, .3], hr2: [-.2, .95, .1] });
    [-1.1, 1.15].forEach((x, i) => { const g = Stage.put('v' + (i + 1), Stage.kit(s.my, s.home, Q[i + 5], {}), x, 1.6 + i * .3, Math.PI * (i ? 1.12 : .9)); g.idle = POSE.stand; }); crew = [0, 1, 2, 3].map(i => { const g = Stage.put('v' + (i + 3), crewKit(H, Q[i]), -15 + i * 3.4, -5.5 - i * .7, HP); runTo(g, 99, g.root.position.z, .5); return g; });
    f = (_, dt) => { a += dt; crew.forEach(g => { g.root.position.x += dt * 4.2; }); if ((snd -= dt) < 0) { snd = .16; Snd.hit(rand(1800, 3600), .16, .05, 'highpass'); }
      if (sl) { sl += dt; const u = clamp((sl - .1) / 2.4, 0, 1), k = 1 - Math.pow(1 - u, 1.7), z = lerp(-5, -26, k); me.root.position.set(0, .16, z); if (sl > .95 && me.sl !== 1) { me.sl = 1; me.anim = null; me.idle = POSE.slide; Snd.hit(900, .5, .5, 'highpass'); } if (me.sl && u < .96 && Math.random() < .7) { Stage.pts.material.size = .2; Stage.burst(rand(-.4, .4), .3, z + .5, 5, ['#cfe9f7', '#8fc4e2', '#fff'], 2.4, .6, -6); } Stage.view([po ? 3.6 : 5.4, 2.1, z + (po ? 7.4 : 5.4)], [0, .6, z - 1], po ? 50 : 42); return; }
      const D = po ? 8.4 : 6.4; Stage.view([Math.sin(.1 + a * .05) * 2 + (po ? 0 : 1.4), 2.3, 1.2 + D], [po ? 0 : 1.5, po ? 1.2 : .75, -6], po ? 54 : 44, a < .05); }; Loop.fns.add(f); f(0, .01); e = fxLayer('cer rnx', `<div><b>우천중단</b><span>${s.inn}회가 끝나고 빗줄기가 굵어졌어요</span></div>`); Snd.crowd(.012); await fxNap(e, 2.8); fxOut(e);
  }
  const ly = s.score[s.mySide] - s.score[1 - s.mySide]; let c = s.quit ? 0 : await HUD.sheet(`<p class="when">${s.inn}회 종료, ${ly > 0 ? `${ly}점 앞선 채` : ly ? `${-ly}점 뒤진 채` : '동점으로'} 중단</p><h2>비가 그치기를 기다려요</h2><p>${s.inn > 4 ? '5회를 마쳤으니 비가 계속되면 지금 점수로 끝날 수 있어요.' : S.lg === 'kbo' ? '5회 전에 끝나면 없던 경기가 돼요.' : '비가 그치면 이어서 해요.'}</p><div class="col"><button data-r="0">실내에서 몸 풀기<small>이 경기 컨디션 상승</small></button><button data-r="1">방수포 위로 미끄러지기<small>팬이 좋아해요. 체력 -4</small></button><button data-r="2">동료들과 이야기하기<small>친밀도 +5</small></button></div>`);
  if (c === 1 && f && !s.quit) { e = fxLayer('cer rnx', '<div><b>슬라이딩!</b></div>'); sl = .01; for (const k of ['v1', 'v2']) Stage.people[k] && (Stage.people[k].root.visible = false); me.root.position.set(0, .16, -5); me.root.rotation.y = Math.PI; me.play(RUNCLIP, .4, { loop: true }); Snd.cheer(1); await fxNap(e, 3.3); fxOut(e); }
  if (f) { Loop.fns.delete(f); for (let i = 0; i < 7; i++) Stage.drop('v' + i); dropG(G); hide.forEach(p => p.root.visible = true); } Snd.crowd(Snd.base); s.fresh = false; return c;
}
async function noGame(n) { const r = rnOf(S); r.x = S.wk * 10 + n.k; rnSeen = rnKey(S); S.en = clamp(S.en - 5, 0, 100); news(S, `${teamById(n.opp).full}전 노게임`, '비 때문에 5회를 마치지 못했어요. 시즌 마지막에 다시 치러요.'); save(); showcase(S, team(), todOf(), '노게임'); const e = rnMine(S, rainWeek(S)).find(e => e[1] === n.k), m = nextPlay(S); await msg('노게임이 됐어요', `<p>오늘 기록은 남지 않아요. ${e ? `${dText(rnDate(S, e))}에 처음부터 다시 치러요.` : ''} ${m.k < 0 ? '이번 주 남은 경기도 모두 취소됐어요.' : `다음 경기는 ${teamById(m.opp).full}전이에요.`}</p>`); hub(true); }

/* ── 더블헤더: 같은 날 잔여 경기 두 개 ── */
const mkPick = S => { const L = mkWeek(S), i = L.findIndex((e, i) => L[i + 1] && L[i + 1][4] === e[4]); return Math.max(0, i); };
const dhOn = S => { if (!isMk(S)) return false; const L = mkWeek(S), i = mkPick(S); return !!(L[i + 1] && L[i + 1][4] === L[i][4]); };
async function dhPlay(R, n) { // 첫 경기 뒤 두 번째 경기를 뛸지 정한다
  if (!dhOn(S)) return; const sp = S.role === 'sp', o = teamById(n.opp), rs = R.win ? '승리' : R.win === null ? '무승부' : '패배'; showcase(S, team(), 'dusk', '더블헤더');
  const r = await HUD.sheet(`<p class="when">더블헤더 1차전</p><h2 class="res ${R.win ? 'w' : R.win === null ? '' : 'l'}">${rs} ${R.score[0]}:${R.score[1]}</h2><p>${sp ? '오늘 던졌으니 2차전은 다른 투수가 선발이에요.' : `40분 뒤에 ${o.full}전 2차전이 시작돼요. 지금 체력은 ${Math.round(S.en)}이에요.`}</p>${sp ? '' : `<div class="dhb">${bar(S.en, S.en < 35 ? 'low' : 'g')}</div>`}<div class="col">${sp ? '' : '<button data-r="1" class="pri">2차전도 뛰기<small>체력이 더 들어요. 두 경기를 모두 이기면 토큰 +3</small></button>'}<button data-r="0">${sp ? '더그아웃에서 응원하기' : '2차전은 쉬기'}<small>체력 +12</small></button></div>`);
  R.dh = { skip: 1 }; if (r !== 1) { S.en = clamp(S.en + 12, 0, 100); return; }
  S.en = clamp(S.en - 10, 0, 100); uniX = 1; const R2 = await play(matchCfg(n.opp, n.home, { title: '더블헤더 2차전', tod: 'night', osp: (S.wk + 2) % 4, sp: (S.wk + 1) % 5, rg0: R.rg, sto0: 1, ...(S.role === 'two' ? { pit: false } : {}) })); uniX = 0; if (!R2) return; const a = applyGame(S, R2), sw = R.win && R2.win; R2.sc = a.sc; R.dh = R2; if (sw) { S.gp += 30; news(S, `${team().full}, 더블헤더 싹쓸이`, `${S.name}, 하루에 두 경기를 모두 뛰었어요.`); }
  showcase(S, team(), 'night', R2.win ? '승리!' : S.name); await HUD.sheet(`<p class="when">더블헤더 2차전</p><h2 class="res ${R2.win ? 'w' : R2.win === null ? '' : 'l'}">${R2.win ? '승리' : R2.win === null ? '무승부' : '패배'} ${R2.score[0]}:${R2.score[1]}</h2>${sw ? '<p class="mom">더블헤더 싹쓸이! 토큰 +3</p>' : ''}${lineOf(R2) || '<p>오늘은 기회가 오지 않았어요.</p>'}<div class="rew"><span>토큰 <b>+${a.gp / 10}</b></span><span>코인 <b>+${a.coin}</b></span><span>팬 <b>+${a.fans}</b></span></div><div class="row"><button data-r="0" class="pri">확인</button></div>`);
}
const dhLine = R => R.dh ? `<p class="wkl">더블헤더 2차전: ${R.dh.skip ? '쉬면서 체력을 아꼈어요' : `${R.dh.win ? '승리' : R.dh.win === null ? '무승부' : '패배'} ${R.dh.score[0]}:${R.dh.score[1]}`}</p>` : '';
