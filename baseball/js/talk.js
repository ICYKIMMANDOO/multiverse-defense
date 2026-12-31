// 매직넘버 — 경기 후 인터뷰와 팬 반응
const TKN = { h: ['겸손한 리더', '겸손'], c: ['당당한 승부사', '자신감'], w: ['분위기 메이커', '재치'] };
const tkTop = S => { const t = S.tk, [k, n] = ['h', 'c', 'w'].map(k => [k, t[k]]).sort((a, b) => b[1] - a[1])[0]; return n > 4 && n > (t.h + t.c + t.w) * .45 ? k : ''; };
const TKQ = { // 상황별 [질문, 겸손, 자신감, 재치]
  wo: ['끝내기 순간, 어떤 기분이었나요?', '동료들이 기회를 만들어 줬습니다', '제가 끝낼 줄 알고 있었습니다', '물이 너무 차가웠습니다'],
  rec: ['대기록의 주인공이 됐어요. 소감은요?', '함께 뛴 모두의 기록입니다', '아직 보여 드릴 게 많습니다', '공은 어머니께 드려야죠. 안 드리면 혼나요'],
  rvw: ['라이벌과의 대결에서 웃었어요.', '좋은 선수라 저도 배웠습니다', '다음에도 제가 이깁니다', '밥은 그 친구가 사기로 했어요'],
  hr: ['홈런 상황을 돌아본다면요?', '실투가 운 좋게 들어왔습니다', '노리던 공이었습니다', '바람이 등을 밀어 줬네요'],
  pit: ['오늘 마운드에서 압도적이었어요.', '포수 사인대로만 던졌습니다', '누가 와도 막을 자신이 있었습니다', '팔이 알아서 던지더라고요'],
  good: ['오늘의 수훈선수로 뽑혔어요.', '팀이 이겨서 기쁩니다', '이 정도는 매일 할 수 있습니다', '아침에 먹은 국밥 덕분입니다'],
  bad: ['오늘은 잘 풀리지 않았어요.', '제가 부족했습니다. 더 준비하겠습니다', '내일은 다를 겁니다. 지켜봐 주세요', '오늘 야구공이 유난히 작더라고요'],
  rv: ['다음 주에 라이벌을 만나요. 각오는요?', '서로 다치지 않고 좋은 경기를 하겠습니다', '확실하게 눌러 주겠습니다', '먼저 커피를 사 주면 봐줄 수도 있어요'],
};
const TKF = { // 팬 반응
  g: ['오늘 야구 보길 정말 잘했다', '이 맛에 야구 보지', '유니폼 주문하러 갑니다', '우리 팀에 있어 줘서 고마워', '하이라이트 열 번째 돌려 보는 중', '올해는 진짜 다르다'], b: ['괜찮아, 시즌은 길어', '내일은 꼭 부탁해요', '오늘은 그냥 치킨이나 먹자', '그래도 난 믿는다'],
  h: ['말도 예쁘게 하네', '인성까지 완벽하다', '저러니 동료들이 좋아하지'], c: ['패기 보소', '저 자신감이 좋아', '말한 만큼 해 주니까 멋있다'], w: ['인터뷰 듣다가 뿜었다', '예능 나가도 되겠다', '국밥집 어디인지 알려 주세요'], r: ['라이벌 팬인데 다음엔 안 진다', '이 둘은 만날 때마다 재밌다'],
}, TKI = ['직관러', '야구일기', '외야석주민', '치킨반마리', '9회말2아웃', '응원단막내', '기록지쓰는사람', '퇴근길중계', '포수시점', '주말엔야구장'];
function talkWhen(S, R) { // 인터뷰할 상황. 없으면 ''
  if (R.auto || S.hs || S.guest) return ''; const t = S.tk, now = S.year * 100 + S.wk, big = R.wo ? 'wo' : R.cyc || Object.keys(R.rg || {}).some(k => RECS[k] && RECS[k][2]) ? 'rec' : ''; if (big) return big; if (now - t.l < 2) return ''; if (R.rvk > 0 && chance(.8)) return 'rvw';
  if (R.sc > 7 && R.win) return chance(.75) ? R.bat.hr ? 'hr' : R.pit.outs > 14 || R.pit.sv && R.pit.k > 1 ? 'pit' : 'good' : ''; if (isTop(S) && S.rival && S.phase !== 'end' && !isMk(S) && nextOpp(S).opp === S.rival.team && chance(.6)) return 'rv'; return R.sc < -1 && R.win === false && chance(.3) ? 'bad' : '';
}
async function talkGo(R) {
  const k = talkWhen(S, R); if (!k) return; const Q = TKQ[k], T = team(), t = S.tk, me0 = tkTop(S), mu = me0 ? 1.4 : 1; t.l = S.year * 100 + S.wk; let f = null;
  if (!Opt.fast) { busy = true; ui().innerHTML = ''; ui().className = ''; f = talkStage(T); const e = fxLayer('cer awx', `<div><small>${k === 'bad' ? '경기 후 인터뷰' : '수훈선수 인터뷰'}</small><span>${Q[0]}</span></div>`); await fxNap(e, 2.4); fxOut(e); }
  const r = await HUD.sheet(`<p class="when">경기 후 인터뷰</p><h2>"${Q[0]}"</h2><div class="col">${['h', 'c', 'w'].map((x, i) => `<button data-r="${i}">"${Q[i + 1]}"<small>${TKN[x][1]}</small></button>`).join('')}</div>`), x = ['h', 'c', 'w'][r] || 'h', o = []; t[x] = Math.min(999, t[x] + 1);
  if (x === 'h') { const a = Math.round(3 * mu); S.trust = clamp(S.trust + a, 0, 100); matePlus(S, 3); o.push(`신뢰 +${a}`, '동료 친밀도 +3'); } else if (x === 'c') { const v = Math.round((60 + S.fans * .02) * mu); S.fans += v; t.r = clamp(t.r + (k[0] === 'r' && k !== 'rec' ? 30 : 12), 0, 100); o.push(`팬 +${v.toLocaleString()}`, '라이벌이 자극받았어요'); } else { const v = Math.round((30 + S.fans * .01) * mu), c = Math.round(15 * mu); S.fans += v; S.coin += c; o.push(`팬 +${v.toLocaleString()}`, `코인 +${c}`); }
  const nw = tkTop(S), id = TKI.slice().sort(() => Math.random() - .5), tx = [pick(TKF[k === 'bad' ? 'b' : 'g']), pick(TKF[x].filter(y => k === 'good' || !y.includes('국밥'))), k === 'rvw' || k === 'rv' ? pick(TKF.r) : pick(TKF[k === 'bad' ? 'b' : 'g'])], C = [...new Set(tx)]; news(S, `${S.name} "${Q[r + 1] || Q[1]}"`, '경기 후 인터뷰가 팬들 사이에서 화제예요.'); save(); Snd.ok(); if (f) Stage.people.v0.idle = x === 'w' ? CHEERPOSE : x === 'c' ? POSE.proud : POSE.stand;
  await HUD.sheet(`<p class="when">팬 반응</p><h2>"${Q[r + 1] || Q[1]}"</h2><div class="tkf">${C.map((c, i) => `<p><b>${id[i]}</b><span>${c}</span><em>공감 ${(Math.round((S.fans * (.02 + Math.random() * .04) + 3) / (i + 1))).toLocaleString()}</em></p>`).join('')}</div><div class="rew">${o.map(v => `<span>${v}</span>`).join('')}</div>${nw && nw !== me0 ? `<p class="mom">팬들이 '${TKN[nw][0]}'라고 불러요</p>` : ''}<div class="row"><button data-r="0" class="pri">확인</button></div>`);
  if (f) { Loop.fns.delete(f); busy = false; } showcase(S, T, todOf(), S.name);
}
function talkStage(T) { // 광고판 앞의 기자와 선수
  theme(T); Stage.clear(); Stage.setPark(T, null, 'night'); Stage.inset = Stage.insetX = 0; const po = innerHeight > innerWidth, Z = 6.4, G = Stage.prop = new THREE.Group(), tx = canvasTex(1024, 512, (x, w, h) => { x.fillStyle = '#f5f3ea'; x.fillRect(0, 0, w, h); x.textAlign = 'center'; x.textBaseline = 'middle'; for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) { const a = (r + c) % 2; x.fillStyle = a ? T.c1 : '#c81f2b'; x.font = `400 ${a ? 40 : 46}px "Black Han Sans","Noto Sans KR",sans-serif`; x.fillText(a ? T.ab : '매직넘버', c * 214 + (r % 2 ? 180 : 80), r * 104 + 52, 190); } });
  const w = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 2.7), new THREE.MeshStandardMaterial({ map: tx, roughness: .9 })); w.position.set(0, 1.4, Z); G.add(w); const bk = new THREE.Mesh(new THREE.BoxGeometry(5.5, 2.8, .08), mat('#2a2f36')); bk.position.set(0, 1.4, Z - .06); G.add(bk); const lt = new THREE.PointLight('#fff4e0', 16, 9, 1.8); lt.position.set(.4, 2.6, Z + 3.2); G.add(lt); Stage.scene.add(G);
  const me = Stage.put('v0', Stage.kit(T, true, meAsPlayer(S), {}), -.42, Z + .85, .22), rp = Stage.put('v1', { ...Stage.kit(T, true, { name: '', no: 0, skin: .12 }, {}), jersey: '#3c5a78', pants: '#23282f', sleeve: '#3c5a78', cap: '#23282f', text: '', no: undefined, eq: {} }, .62, Z + 1, -.75); me.idle = t => base({ h: [0, .92, 0], hd: [Math.sin(t * 1.7) * .04, .16] }); rp.idle = t => base({ h: [0, .92, 0], hr2: [-.3, 1.32, .42], hd: [Math.sin(t * 2.3) * .06, 0] }); const mic = new THREE.Group(), a = new THREE.Mesh(new THREE.CylinderGeometry(.018, .014, .2, 8), mat('#15181c')), b = new THREE.Mesh(new THREE.SphereGeometry(.045, 12, 10), mat('#c81f2b')); b.position.y = .12; mic.add(a, b); mic.position.set(.02, 1.4, Z + 1.42); mic.rotation.z = .5; G.add(mic);
  let t = 0, fl = 0; const f = (_, dt) => { t += dt; if ((fl -= dt) < 0) { fl = rand(.5, 1.5); lt.intensity = 34; Snd.hit(4200, .03, .1, 'highpass'); } lt.intensity += (16 - lt.intensity) * Math.min(1, dt * 9); const D = po ? 3.9 : 3.1; Stage.view([Math.sin(t * .1) * .3 + .1, 1.5, Z + .9 + D], [.05, po ? .75 : 1.12, Z + .8], po ? 48 : 40, t < .05); }; Loop.fns.add(f); f(0, .01); Snd.crowd(.05); return f;
}
function talkRival(S, k) { // 라이벌전 결과에 열기를 더한다
  const t = S.tk, h = t.r; t.r = Math.round(h * .5); if (h < 30) return ''; const v = Math.round(h * 3 + S.fans * .01); if (k > 0) { S.fans += v; S.gp += 20; return `<small>인터뷰로 달아오른 승부에서 이겼어요. 팬 +${v.toLocaleString()}, 토큰 +2</small>`; } if (k < 0) { S.form = clamp(S.form - 1, -3, 3); return '<small>인터뷰로 큰소리쳤는데 졌어요. 컨디션 하락</small>'; } return '';
}
const talkH = () => { if (S.hs) return ''; const t = S.tk, n = t.h + t.c + t.w, k = tkTop(S); if (!n) return ''; return `<h2>인터뷰 이미지</h2><div class="rcl">${['h', 'c', 'w'].map(x => `<div><b>${TKN[x][1]}</b><span>${t[x]}번</span>${bar(t[x] / n * 100)}</div>`).join('')}${S.rival ? `<div><b>라이벌 열기</b><span>${t.r}</span>${bar(t.r, 'r')}</div>` : ''}</div><p class="note">${k ? `팬들은 '${TKN[k][0]}'라고 불러요. 인터뷰 효과가 커졌어요.` : '한 가지 태도로 다섯 번 넘게 답하면 별명이 생겨요.'} 열기가 높을 때 라이벌전에서 이기면 보너스를 받아요.</p>`; };
function cleanTalk(S) { const t = S.tk && typeof S.tk === 'object' ? S.tk : {}, n = (v, m) => Number.isFinite(v) ? clamp(Math.round(v), 0, m) : 0; S.tk = { h: n(t.h, 999), c: n(t.c, 999), w: n(t.w, 999), r: n(t.r, 100), l: n(t.l, 9999999) }; }
