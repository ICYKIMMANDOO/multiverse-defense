// 매직넘버 — 스프링캠프: 시즌 전에 주전 자리를 두고 경쟁한다
const CPL = { kbo: ['오키나와', '투손', '가고시마'], mlb: ['애리조나', '플로리다'] }, cpPlace = S => { const L = CPL[S.lg]; return L[(S.year + S.team.length + S.team.charCodeAt(0)) % L.length]; };
const cpDone = S => !!(S.sc && S.sc.y === S.year && S.sc.d), cpCan = S => !S.hs && !S.guest && !S.retired && !S.inj && S.wk === 1 && 'train game'.includes(S.phase) && !natLive(S) && !cpDone(S);
function cpOf(S) { // 경쟁자는 해마다 새로 정한다
  if (S.sc && S.sc.y === S.year) return S.sc; const r = seeded('camp' + S.id + S.year), R = roster(S.team, S.year, LG(S).levels.length - 1, S.lg), L = isBat(S) ? R.bats.filter(b => b.pos !== S.pos) : R.pits, m = L[r() * L.length | 0]; return S.sc = { y: S.year, n: 0, p: 0, r: 0, nm: m.name, d: 0 };
}
const CPT = [ // [이름, 설명, 능력치, 결과 문구, 쓸 수 있는지]
  ['배팅 훈련', '컨택과 장타를 다듬어요', ['con', 'pow'], '타구가 쭉쭉 뻗어 나갔어요', S => isBat(S)], ['불펜 투구', '제구와 구위를 끌어올려요', ['k9', 'bb9'], '포수 미트 소리가 달라졌어요', S => isPit(S)],
  ['수비와 주루', '몸을 던져 가며 뛰어요', ['fld', 'spd'], '코치가 고개를 끄덕였어요', S => isBat(S)], ['체력 훈련', '한 시즌을 버틸 몸을 만들어요', ['sta', 'men', 'spd'], '마지막 바퀴까지 1등으로 들어왔어요', () => true], ['선배에게 배우기', '밤늦게까지 노하우를 들어요', null, '몰랐던 요령을 하나 얻었어요', () => true],
];
const cpBar = c => { const m = Math.max(40, c.p, c.r); return `<div class="cpb"><p><b>${esc(S.name)}</b>${bar(c.p / m * 100, 'r')}<em>${Math.round(c.p)}</em></p><p><b>${esc(c.nm)}</b>${bar(c.r / m * 100)}<em>${Math.round(c.r)}</em></p></div>`; };
function cpStage(t) { const T = team(); showcase(S, T, 'day', t || '스프링캠프'); Stage.boardMsg(t || '스프링캠프', T.full, `${cpPlace(S)} ${S.year}`); }
function cpRival(c) { c.r += 6 + rand(9) + clamp((lvBase(S) - 50) * .04, 0, 3); }
async function campGo() {
  if (!cpCan(S)) return; const c = cpOf(S), T = CPT.filter(t => t[4](S)); cpStage(); const lo = '스프링캠프 ';
  while (c.n < 3) {
    const r = await HUD.sheet(`<p class="when">${lo}${cpPlace(S)} · ${c.n + 1}주차</p><h2>${c.n ? '이번 주는 무엇을 할까요?' : '주전 경쟁이 시작됐어요'}</h2><p>${c.n ? '감독이 매일 메모를 하고 있어요.' : `${esc(c.nm)} 선수와 한 자리를 놓고 겨뤄요. 세 번 훈련하고 시범경기로 마무리해요.`}</p>${cpBar(c)}<div class="col cpt">${T.map((t, i) => `<button data-r="${i}">${t[0]}<small>${t[1]}</small></button>`).join('')}</div><div class="row"><button data-r="99">자동으로 마치기</button></div>`); if (r === 99) return campEnd(c, null, true);
    const t = T[r] || T[0], g = chance(clamp(.45 + (ovr(S) - lvBase(S)) * .015 + S.form * .04, .25, .8)), v = (g ? 13 : 8) + rand(4), up = []; c.p += v; if (t[2]) t[2].filter(a => attrsOf(S).includes(a)).slice(0, 2).forEach(a => { if (gain(S, a, g ? 26 : 16)) up.push(`${ATTR[a][0]} 상승`); }); else { matePlus(S, g ? 6 : 4); S.gp += 10; up.push(`동료 친밀도 +${g ? 6 : 4}`, '토큰 +1'); } cpRival(c); c.n++; save(); g ? Snd.up() : Snd.ok();
    await msg(g ? '눈에 띄는 하루였어요' : '차근차근 준비했어요', `<p>${g ? t[3] : '묵묵히 훈련을 마쳤어요'}. ${c.r > c.p ? `${esc(c.nm)} 선수도 몸이 좋아 보여요.` : '지금은 내가 앞서 있어요.'}</p>${cpBar(c)}${up.length ? `<div class="rew">${up.map(x => `<span>${x}</span>`).join('')}</div>` : ''}`);
  }
  const bat = isBat(S), r = await HUD.sheet(`<p class="when">${lo}마지막 주</p><h2>시범경기</h2><p>${bat ? '세 번 타석에 서요. 안타와 볼넷이 많을수록 점수가 올라요.' : '한 이닝을 던져요. 점수를 주지 않고 삼진을 잡을수록 점수가 올라요.'} 시즌 기록에는 들어가지 않아요.</p>${cpBar(c)}<div class="col"><button data-r="1" class="pri">경기 뛰기</button><button data-r="0">자동으로 마치기</button></div>`); if (r !== 1) return campEnd(c, null);
  busy = true; Stage.insetX = 0; let R = null; try { const M = { id: 'camp', camp: 1, k: bat ? 'bat' : 'pit', t: '시범경기', d: bat ? '세 번의 타석으로 보여 줘요' : '한 이닝을 막아요', o: 0, b: [0, 0, 0], m: 0, n: 3, inn: 5, tod: 'day', w: () => 0, f: s => s.pf > 7 }; R = await new Moment(matchCfg(nextOpp(S).opp, true, { mo: M, tod: 'day', bat, pit: !bat, closer: false, heat: 0, slot: 3 })).run(); } catch (e) { console.error(e); } busy = false; HUD.hide(); return campEnd(c, R && R.R);
}
async function campEnd(c, R, quick) {
  while (c.n < 3) { c.p += 8 + rand(6); cpRival(c); c.n++; } const b = R && R.bat, p = R && R.pit; let v = 8 + rand(8), t = ''; if (b && b.pa) { v = b.h * 7 + b.hr * 5 + b.bb * 4 + 2; t = `${b.ab}타수 ${b.h}안타${b.hr ? ` ${b.hr}홈런` : ''}${b.bb ? ` ${b.bb}볼넷` : ''}`; } else if (p && p.outs + p.h + p.bb) { v = Math.max(0, 15 - p.er * 5 + p.k * 3 - p.bb * 2); t = `${ip(p.outs)}이닝 ${p.er}자책 ${p.k}탈삼진`; } c.p += v; cpRival(c); c.d = 1; const win = c.p >= c.r, tk = quick ? win ? 2 : 1 : win ? 4 : 2; S.gp += tk * 10; S.trust = clamp(S.trust + (win ? 9 : -4), 0, 100); if (win) S.fans += Math.round(40 + S.fans * .02);
  news(S, win ? `${S.name}, 캠프 경쟁에서 앞서다` : `${c.nm}, 개막전 선발로 낙점`, win ? `${cpPlace(S)} 캠프를 마친 감독이 개막전 선발 명단에 이름을 적었어요.` : `${S.name}, 벤치에서 개막을 맞지만 기회는 곧 와요.`, win); save(); win ? Snd.fanfare() : Snd.no(); cpStage(win ? '주전 확정!' : S.name); if (win) Stage.fireworks([team().c1, team().c2], 4);
  await HUD.sheet(`<p class="when">${cpPlace(S)} 캠프 결산</p><h2>${win ? '주전 자리를 따냈어요!' : '백업으로 시작해요'}</h2>${t ? `<p>시범경기 ${t}</p>` : ''}${cpBar(c)}<p>${win ? '감독이 가장 먼저 이름을 불렀어요.' : '아쉽지만 성적으로 금방 뒤집을 수 있어요.'}</p><div class="rew"><span>신뢰 <b>${win ? '+9' : '-4'}</b></span><span>토큰 <b>+${tk}</b></span></div><div class="row"><button data-r="0" class="pri">개막 준비하기</button></div>`); showcase(S, team(), todOf(), S.name); hub();
}
const campCard = () => cpCan(S) ? `<button id="xcp" class="ntc gln"><span><b>스프링캠프</b><small>${cpPlace(S)}에서 주전 경쟁. 감독 신뢰와 토큰을 받아요</small></span></button>` : '';
function cleanCamp(S) { const c = S.sc, n = (v, a, b) => Number.isFinite(v) ? clamp(v, a, b) : 0; S.sc = c && typeof c === 'object' && Number.isFinite(c.y) ? { y: c.y, n: Math.round(n(c.n, 0, 3)), p: n(c.p, 0, 200), r: n(c.r, 0, 200), nm: String(c.nm || '경쟁자').replace(/[<>&"']/g, '').slice(0, 20), d: c.d ? 1 : 0 } : null; }
