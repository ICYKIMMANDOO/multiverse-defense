// 풀카운트 — 재미 요소: 경기 목표, 시즌 프로그램, 모먼트, 노림수와 핫존, 등장 연출, 다시 보기, 중계 음성
/* ── 경기 목표: 직접 뛰는 경기마다 3개 ── */
const GOALS = { // f: 지금까지 이룬 수, n: 목표, k: 보상 토큰
  bat: [[['안타 치기', 1, R => R.bat.h], ['두 번 출루하기', 2, R => R.bat.h + R.bat.bb], ['타점 올리기', 1, R => R.bat.rbi]], [['안타 2개', 2, R => R.bat.h], ['장타 치기', 1, R => R.bat.d + R.bat.t + R.bat.hr], ['2타점 올리기', 2, R => R.bat.rbi]], [['홈런 치기', 1, R => R.bat.hr], ['안타 3개', 3, R => R.bat.h], ['4타점 올리기', 4, R => R.bat.rbi]]],
  pit: [[['삼진 3개', 3, R => R.pit.k], ['4이닝 던지기', 12, R => R.pit.outs]], [['6이닝 던지기', 18, R => R.pit.outs], ['삼진 6개', 6, R => R.pit.k]], [['삼진 9개', 9, R => R.pit.k], ['7이닝 던지기', 21, R => R.pit.outs]]],
  cl: [[['아웃 2개 잡기', 2, R => R.pit.outs]], [['삼진 잡기', 1, R => R.pit.k]], [['삼진 2개', 2, R => R.pit.k]]],
};
function mkGoals(m) { const p = m.closer ? 'cl' : m.pit ? 'pit' : 'bat', used = []; return [0, 1, 2].map(i => { const G = GOALS[m.pit && m.bat && i === 1 ? 'bat' : p][i], key = t => t.replace(/[\d\s]/g, '').slice(0, 2), [t, n, f] = pick(G.filter(g => !used.includes(key(g[0]))).concat(G).slice(0, Math.max(1, G.filter(g => !used.includes(key(g[0]))).length))); used.push(key(t)); return { t, n, f, k: [1, 1, 2][i], v: 0 }; }); }
function goalCheck(m) { if (!m.R.goals) return; for (const g of m.R.goals) { g.v = Math.min(g.n, g.f(m.R)); if (g.v >= g.n && !g.ok) { g.ok = 1; note(`목표 달성! ${g.t}`, `토큰 +${g.k}`); Snd.up(); } } }
const goalPay = R => (R.goals || []).reduce((a, g) => a + (g.ok ? g.k : 0), 0);
const inn3 = (g, v) => g.t.includes('이닝') ? ip(v) : v;
const goalH = R => R.goals ? `<div class="goals">${R.goals.map(g => `<div class="${g.ok ? 'ok' : ''}"><b>${g.t}</b><span>${g.ok ? '달성' : `${inn3(g, g.v)} / ${inn3(g, g.n)}`}</span><em>토큰 ${g.k}</em></div>`).join('')}</div>` : '';
let noteT = 0; function note(a, b) { let e = $('note'); if (!e) { e = document.createElement('div'); e.id = 'note'; e.setAttribute('role', 'status'); document.body.append(e); } e.innerHTML = `<b>${a}</b><span>${b}</span>`; e.className = 'on'; clearTimeout(noteT); noteT = setTimeout(() => e.className = '', 2600); }

/* ── 시즌 프로그램: 뛸수록 단계가 오르고 보상을 받는다 ── */
const PG = ['t1', 'c50', 't1', 'c80', 'std', 't2', 'c80', 't2', 'c100', 'pre', 't2', 'c100', 't2', 'std', 'p1', 't3', 'c150', 't3', 'pre', 't5'], PGX = 100;
const pgName = r => PACKS[r] ? PACKS[r].n : ({ t: '토큰 ', c: '코인 ', p: '특성 점수 ' })[r[0]] + r.slice(1);
const pgLv = S => Math.min(PG.length, Math.floor(S.pg.xp / PGX));
function pgGive(S, r) { const n = +r.slice(1); if (r[0] === 't') S.gp += n * 10; else if (r[0] === 'c') S.coin += n; else if (r === 'p1') S.tp++; }
function pgOf(S) { if (!S.pg || S.pg.y !== S.year) { if (S.pg) for (const r of PG.slice(S.pg.got, pgLv(S))) PACKS[r] ? S.coin += PACKS[r].c : pgGive(S, r); S.pg = { y: S.year, xp: 0, got: 0 }; } return S.pg; } // 해가 바뀌면 못 받은 보상을 챙겨 주고 새로 시작
function pgAdd(S, x) { const p = pgOf(S), a = pgLv(S); p.xp = Math.min(PG.length * PGX, p.xp + Math.round(x * (1 + trFx(S, 'pg') / 100))); return pgLv(S) - a; }
function showBar() { const p = pgOf(S), l = pgLv(S), n = l - p.got, M = moList(); return `<div class="exb"><button id="xpg"><b>시즌 프로그램</b><span>${l}단계${l < PG.length ? `, 다음까지 ${PGX - p.xp % PGX}점` : ' 완료'}</span>${bar(l < PG.length ? p.xp % PGX : 100, 'r')}${n ? `<em>보상 ${n}개</em>` : ''}</button><button id="xmo"><b>모먼트</b><span>명장면에 도전하기</span><small>${M.filter(m => S.mo[m.id]).length} / ${M.length} 달성</small></button></div>`; }
async function pgSheet() {
  const p = pgOf(S), l = pgLv(S), n = l - p.got; const r = await HUD.sheet(`<p class="when">${S.year} 시즌 프로그램</p><h2>${l}단계</h2><p>직접 경기를 뛰고, 경기 목표와 훈련 미션을 해내면 점수가 쌓여요.</p><div class="pgs">${PG.map((x, i) => `<div class="${i < p.got ? 'got' : i < l ? 'can' : ''}"><i>${i + 1}</i><b>${pgName(x)}</b><span>${i < p.got ? '받음' : i < l ? '받기 가능' : ''}</span></div>`).join('')}</div><div class="row">${n ? `<button data-r="1" class="pri">보상 ${n}개 받기</button>` : ''}<button data-r="0">닫기</button></div>`, true);
  if (r !== 1) return; const L = PG.slice(p.got, l); p.got = l; const pk = L.filter(x => PACKS[x]), ot = L.filter(x => !PACKS[x]); ot.forEach(x => pgGive(S, x)); save(); Snd.fanfare(); hub(); if (ot.length) await msg('프로그램 보상', `<div class="rew">${ot.map(x => `<span>${pgName(x)}</span>`).join('')}</div>`); for (const x of pk) await openPack(x, true);
}

/* ── 모먼트: 짧은 명장면 도전. 처음 해냈을 때 보상 ── */
const MOMENTS = [ // b 주자, o 아웃, d 점수 차(우리-상대), n 타석 수, g 목표, w 성공 조건
  { id: 'b1', k: 'bat', t: '기회를 이어라', d: '1점 뒤진 9회말 1사 1루. 한 타석 안에 출루하세요.', b: [1, 0, 0], o: 1, m: -1, n: 1, w: s => s.R.bat.h + s.R.bat.bb > 0, r: 2 },
  { id: 'b2', k: 'bat', t: '끝내기 한 방', d: '동점 9회말 2사 1, 3루. 끝내기 타점을 올리세요.', b: [1, 0, 1], o: 2, m: 0, n: 1, w: s => s.score[1] > s.score[0], r: 3 },
  { id: 'b3', k: 'bat', t: '싹쓸이', d: '2점 뒤진 9회말 2사 만루. 2타점 이상 올리세요.', b: [1, 1, 1], o: 2, m: -2, n: 1, w: s => s.R.bat.rbi >= 2, r: 3 },
  { id: 'b4', k: 'bat', t: '담장 너머로', d: '세 타석 안에 홈런을 치세요.', b: [0, 0, 0], o: 0, m: 0, n: 3, w: s => s.R.bat.hr > 0, r: 4 },
  { id: 'b5', k: 'bat', t: '역전 만루홈런', d: '3점 뒤진 9회말 2사 만루. 방법은 홈런뿐이에요.', b: [1, 1, 1], o: 2, m: -3, n: 1, w: s => s.score[1] > s.score[0], r: 6 },
  { id: 'p1', k: 'pit', t: '불을 꺼라', d: '1점 앞선 9회초 1사 1, 2루. 리드를 지키세요.', b: [1, 1, 0], o: 1, m: 1, w: s => s.score[1] > s.score[0], r: 2 },
  { id: 'p2', k: 'pit', t: '무사 만루', d: '2점 앞선 9회초 무사 만루. 리드를 지키세요.', b: [1, 1, 1], o: 0, m: 2, w: s => s.score[1] > s.score[0], r: 4 },
  { id: 'p3', k: 'pit', t: '삼자범퇴', d: '주자 없는 9회초. 아무도 내보내지 말고 막으세요.', b: [0, 0, 0], o: 0, m: 1, w: s => s.pf === 3, f: s => s.pf > s.R.pit.outs, r: 4 },
  { id: 'p4', k: 'pit', t: '탈삼진 쇼', d: '아웃 세 개를 잡는 동안 삼진을 두 개 이상 잡으세요.', b: [0, 0, 0], o: 0, m: 3, w: s => s.R.pit.k >= 2, r: 4 },
];
const moList = () => MOMENTS.filter(m => m.k === 'bat' ? isBat(S) : isPit(S));
class Moment extends Match {
  async run() {
    const s = this, M = s.mo, bat = M.k === 'bat', R = s.opR.bats; Stage.clear(); Stage.setPark(s.my, s.opp, 'night'); Snd.base = .1; Snd.crowd(.1); HUD.show(s); s.inn = 9; s.top = !bat; s.line = [Array(12).fill(0), Array(12).fill(0)]; s.score = [4, 4 + M.m]; s.canSteal = false; s.pf = 0; s.pitching = !bat; const on = (bat ? s.myR.bats : R).filter(p => p.pos !== s.me.pos);
    s.st = { outs: M.o, bases: M.b.map((v, i) => v ? on[i + 5] || on[i] : null) }; s.idx[s.bs] = bat ? s.slot : 2; s.dressField(); let i = 0;
    while (!s.quit) {
      if (bat) s.idx[1] = s.slot; if (i) s.dressField(); s.balls = s.strikes = 0; s.dressBatter(); s.runners(); HUD.bug(s); if (!i) await HUD.toast(M.t, M.d, 1.6); i++;
      const r = bat ? await s.batPA() : await s.pitPA(); if (s.quit || r === 'auto' || !r || !r.code) return null; s.apply(r.code, r.deep, r.label, true, r.o); if (!bat) s.pf++;
      if (bat ? M.w(s) || i >= M.n : s.st.outs >= 3 || s.score[0] >= s.score[1] || M.f && M.f(s)) break; if (bat && s.st.outs > 2) s.st.outs = 0;
    }
    if (s.quit) return null; await wait(.4); Input.on = null; Snd.base = .03; Snd.crowd(.03); HUD.hide(); return { ok: !!M.w(s) };
  }
}
async function moSheet() {
  const L = moList(), r = await HUD.sheet(`<h2>모먼트</h2><p>한 장면만 짧게 뛰어요. 체력도 시간도 들지 않고 몇 번이든 다시 할 수 있어요. 보상은 처음 해냈을 때 받아요.</p><div class="col mo">${L.map((m, i) => `<button data-r="${i}" class="${S.mo[m.id] ? 'ok' : ''}"><b>${m.t}</b><span>${m.d}</span><em>${S.mo[m.id] ? '달성' : `토큰 ${m.r}`}</em></button>`).join('')}</div><div class="row"><button data-r="99">닫기</button></div>`, true);
  if (L[r]) await moPlay(L[r]);
}
async function moPlay(M) {
  busy = true; Stage.insetX = 0; let R = null; const o = S.hs ? hsOpp(S) : nextOpp(S).opp; try { R = await new Moment(matchCfg(o, true, { mo: M, tod: 'night', bat: M.k === 'bat', pit: M.k === 'pit', closer: false, heat: 0, form: 0, slot: 3 })).run(); } catch (e) { console.error(e); } busy = false; HUD.hide(); if (!R) return hub(true);
  const first = R.ok && !S.mo[M.id]; if (first) { S.mo[M.id] = 1; S.gp += M.r * 10; S.coin += 30; pgAdd(S, 50); save(); } showcase(S, team(), 'night', R.ok ? '성공!' : S.name); if (R.ok) { Snd.fanfare(); Stage.fireworks([team().c1, team().c2, '#ffd257'], 5); } else Snd.no();
  const a = await HUD.sheet(`<p class="when">모먼트</p><h2 class="res ${R.ok ? 'w' : 'l'}">${R.ok ? '성공!' : '아쉬워요'}</h2><p>${M.d}</p>${first ? `<div class="rew"><span>토큰 <b>+${M.r}</b></span><span>코인 <b>+30</b></span><span>프로그램 <b>+50</b></span></div>` : R.ok ? '<p class="note">이미 보상을 받은 모먼트예요.</p>' : ''}<div class="row"><button data-r="1" class="${R.ok ? '' : 'pri'}">다시 도전</button><button data-r="0" class="${R.ok ? 'pri' : ''}">나가기</button></div>`); if (a === 1) return moPlay(M); hub(true);
}

/* ── 상대 타자의 핫·콜드존: 붉은 칸은 강하고 푸른 칸은 약하다 ── */
const hotMemo = {}, cellOf = (x, y) => inZone(x, y) ? clamp(Math.floor((x + ZONE.w) / ZONE.w * 1.5), 0, 2) + 3 * clamp(Math.floor((ZONE.t - y) / (ZONE.t - ZONE.b) * 3), 0, 2) : -1;
function hotOf(b) { return hotMemo[b.name + b.slot] ||= (() => { const r = seeded('hz' + b.name + b.slot), z = Array(9).fill(0), put = (v, n) => { while (n) { const i = r() * 9 | 0; if (!z[i]) { z[i] = v; n--; } } }; put(1, b.con + b.pow > 130 ? 3 : 2); put(-1, 3); return z; })(); }
/* 노림수: 0 안 함, 1 빠른 공, 2 변화구 */
const guessOk = (g, P) => (PITCH[P.type].g === 'f') === (g === 1);

/* ── 내 타격 기록: 존별 타율과 타구 방향 ── */
function hzRec(s, code) {
  const H = S && S.hz, P = s.P; if (!H || !P) return; const i = cellOf(P.x, P.y), hit = ['1B', '2B', '3B', 'HR', 'IP'].includes(code); if (['BB', 'HBP', 'SH', 'SF'].includes(code)) return; if (i >= 0) { H.z[i][0]++; if (hit) H.z[i][1]++; }
  const b = s.lastBall; s.lastBall = null; if (b && code !== 'K') { const n = Math.min(b.n - 1, b.hr ? b.n - 1 : b.land) * 3; H.s.push([Math.round(b.pts[n]), Math.round(b.pts[n + 2]), code === 'HR' || code === 'IP' ? 2 : hit ? 1 : 0]); if (H.s.length > 100) H.s.shift(); }
}
function hzH() {
  const H = S.hz, n = H.z.reduce((a, z) => a + z[0], 0); if (!n && !H.s.length) return '<h2>타격 분석</h2><p class="note">직접 타석에 서면 코스별 타율과 타구 방향이 여기에 쌓여요.</p>';
  const col = z => { if (z[0] < 3) return 'transparent'; const v = z[1] / z[0]; return v >= .34 ? 'rgba(213,50,60,.75)' : v >= .26 ? 'rgba(213,50,60,.35)' : v < .18 ? 'rgba(60,120,215,.6)' : 'rgba(60,120,215,.28)'; };
  return `<h2>타격 분석</h2><div class="hz"><div><h3>코스별 타율</h3><div class="hzz">${H.z.map(z => `<i style="background:${col(z)}">${z[0] ? f3(z[1] / z[0]) : '-'}<small>${z[1]}/${z[0]}</small></i>`).join('')}</div></div><div><h3>타구 방향</h3><svg viewBox="-92 -132 184 140" role="img" aria-label="타구 분포도"><path d="M0 0L-85 -85A120 120 0 0 1 85 -85Z" fill="#2f7a3a"/><path d="M0 0L-19 -19 0 -39 19 -19Z" fill="#b0683c"/>${H.s.map(([x, z, k]) => `<circle cx="${clamp(x, -90, 90)}" cy="${clamp(z, -130, 6)}" r="${k === 2 ? 3.6 : 2.7}" fill="${['#9fb5aa', '#ffd257', '#ff5a4f'][k]}"/>`).join('')}</svg><p class="hzl"><span>아웃</span><span>안타</span><span>홈런</span></p></div></div>`;
}

/* ── 등장곡과 등장 연출 ── */
const SONGS = { rock: ['질주', 'sawtooth', 150, [40, 40, 52, 40, 43, 40, 47, 45, 40, 40, 52, 40, 55, 54, 52, 47]], hero: ['영웅', 'sawtooth', 120, [48, 55, 60, 0, 60, 62, 64, 0, 67, 0, 64, 62, 60, 0, 67, 0]], disco: ['디스코', 'square', 124, [45, 57, 45, 57, 48, 60, 48, 60, 43, 55, 43, 55, 47, 59, 52, 59]], dark: ['긴장', 'triangle', 96, [38, 0, 38, 39, 38, 0, 45, 44, 38, 0, 38, 39, 50, 49, 45, 38]], fun: ['응원', 'square', 138, [60, 60, 0, 60, 64, 0, 67, 0, 72, 72, 0, 72, 67, 64, 60, 0]] };
function playSong(id) { const [, w, bpm, n] = SONGS[id] || SONGS.rock, q = 30 / bpm; n.forEach((m, i) => { const t = i * q; if (m) { const f = 440 * 2 ** ((m - 57) / 12); Snd.tone(f, q * 1.5, .1, w, t); Snd.tone(f * 1.5, q * 1.2, .045, w, t); if (i % 4 === 0) Snd.tone(f / 2, q * 3, .16, 'triangle', t); } if (i % 4 === 0) Snd.tone(110, .14, .42, 'sine', t, 45); if (i % 4 === 2) Snd.hit(1900, .09, .24, 'bandpass', 1, t); if (i % 2) Snd.hit(7000, .03, .1, 'highpass', 1, t); }); }
const songH = () => `<h2>등장곡</h2><p class="note">첫 타석이나 첫 등판 때 경기장에 울려 퍼져요. 누르면 들어 볼 수 있어요.</p><div class="chips songs">${Object.entries(SONGS).map(([k, v]) => `<button data-sg="${k}" class="opt${S.song === k ? ' on' : ''}" aria-pressed="${S.song === k}">${v[0]}</button>`).join('')}</div>`;
const skipper = () => { let v = false; Input.tapMode = true; Input.on = () => v = true; const cv = $('cv'), h = () => v = true; cv.addEventListener('pointerdown', h); return { get v() { return v; }, end() { Input.on = null; Input.tapMode = false; cv.removeEventListener('pointerdown', h); } }; };
const run2 = (s, sk, f) => new Promise(ok => { let t = 0; const g = (dt, raw) => { if (s.paused) return; t += raw; if (sk.v || s.quit || s.auto || f(dt, t)) { Loop.fns.delete(g); ok(); } }; Loop.fns.add(g); });
function band(h, c = '') { let e = $('band'); if (!e) { e = document.createElement('div'); e.id = 'band'; $('hud').append(e); } e.className = h ? 'on ' + c : ''; if (h) e.innerHTML = h; }
async function walkUp(s, pit) {
  if (Opt.fast || s.mo || s.derby || !S) return; HUD.mode('play', s); const p = Stage.people[pit ? 'd0' : 'b']; if (!p) return; const R0 = p.root.rotation.y, x = p.root.position.x, z = p.root.position.z, dir = pit ? 1 : -1, [b, q] = myBooks(S); Stage.inset = 0; Stage.setBall(null);
  if (!pit) for (const k of ['d1', 'ump']) if (Stage.people[k]) Stage.people[k].root.visible = false; p.root.rotation.y = pit ? 0 : Math.PI; p.anim = null; p.idle = pit ? t => ({ ...POSE.proud(t), hl: [.1, 1.12, .3], hr2: [-.05, 1.12, .28], g: null }) : POSE.proud; playSong(S.song); Snd.cheer(.6); Stage.boardMsg(s.me.name, `${s.my.full}`, `${s.me.no}번`);
  band(`<i style="--c:${s.my.c1};--k:${ink(s.my.c1)}">${s.me.no}</i><div><b>${esc(s.me.name)}</b><span>${pit ? (q.outs ? `평균자책 ${era(q).toFixed(2)}, 탈삼진 ${q.k}` : '시즌 첫 등판') : (b.ab ? `타율 ${f3(avg(b))}, 홈런 ${b.hr}, 타점 ${b.rbi}` : '시즌 첫 타석')}</span></div>`);
  const po = Stage.cam.aspect < .8, D = po ? 4.6 : 3.4, cam = (a, snap) => Stage.view([x + Math.sin(a) * D, .75, z + Math.cos(a) * D * dir], [x, 1.22, z], po ? 44 : 36, snap); cam(.75, true); const sk = skipper(); await run2(s, sk, (_, t) => { cam(.75 - t * .32); Stage.k = 9; return t > 3; }); sk.end(); band(''); p.root.rotation.y = R0; p.idle = p.stn;
}

/* ── 홈런 다시 보기: 옆에서 느리게, 그다음 외야에서 ── */
async function replay(s, ball, P, bh) {
  if (Opt.fast || s.derby || s.quit || s.auto) return; s.dressBatter(); s.runners(); HUD.mode('play', s); Stage.setBall(null); const bt = Stage.people.b, b = Stage.ball.position, sk = skipper(); band('<b>다시 보기</b><span>화면을 누르면 넘어가요</span>', 'rp'); let t = -.42, sw = 0, cut = 0, bang = 0; const po = Stage.cam.aspect < .8, e = (ball.n - 1) * 3, ex = ball.pts[e], ez = ball.pts[e + 2], end = (ball.n - 1) * STEP;
  Stage.trailOn = false; Stage.view([-bh * 3.6, 1.15, -2.1], [0, 1, .1], po ? 62 : 44, true); Stage.slow = .3;
  await run2(s, sk, dt => {
    t += dt; if (!sw && t > -.231) { sw = 1; bt.play(swingClip(P.y, 1, bt.fb), .55, { back: .4 }); } bt.ld = sw ? 0 : 1; const v = new THREE.Vector3();
    if (t < 0) { pitchPos(P, 1 + t / P.T, v); Stage.setBall(v); } else { if (!bang) { bang = 1; Snd.bat(1); Stage.pts.material.size = .16; Stage.burst(P.x, P.y, 0, 18, ['#fff', '#ffe9a8'], 4, .5, -2); Stage.startTrail('#ffd257', .8); } if (t > .16 && !cut) { cut = 1; t = Math.max(t, end - 1.9); Stage.trailOn = false; Stage.trH.length = 0; Stage.view([ex * .5 + 4, 2.6, ez * .5], [ex * .8, 14, ez * .8], po ? 66 : 48, true); Stage.slow = .85; Snd.cheer(1); }
      const i = Math.min(ball.n - 1, t / STEP), a = Math.floor(i), c = Math.min(ball.n - 1, a + 1), u = i - a, q = ball.pts; v.set(lerp(q[a * 3], q[c * 3], u), lerp(q[a * 3 + 1], q[c * 3 + 1], u), lerp(q[a * 3 + 2], q[c * 3 + 2], u)); Stage.setBall(v); if (cut) { if (cut++ === 2) Stage.startTrail('#ffd257', .8); Stage.camT.l.copy(b); Stage.k = 12; } } return t >= end + .25;
  }); Stage.slow = 1; Stage.trailOn = false; Stage.setBall(null); sk.end(); band('');
}

/* ── 중계 음성: 기기에 있는 한국어 목소리를 쓴다 ── */
const canCast = 'speechSynthesis' in window;
function cast(t) { if (!Opt.cast || !Opt.vol || !canCast || !HUD.m) return; try { const u = new SpeechSynthesisUtterance(String(t).replace(/<[^>]*>/g, '')); u.lang = 'ko-KR'; u.rate = 1.2; u.volume = Opt.vol; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch { } }

/* ── 토큰 자동 배분: 가장 싸게 오르는 능력치부터 고르게 ── */
function autoUp(list, dry) { const T = { gp: S.gp, r: { ...S.r }, xp: { ...S.xp } }, got = {}; for (let n = 0; n < 200; n++) { const a = list.filter(a => S.r[a] < 99).sort((a, b) => tokCost(S, a) - tokCost(S, b) || S.r[a] - S.r[b])[0]; if (!a) break; const c = tokCost(S, a) * 10; if (S.gp < c) break; S.gp -= c; gain(S, a, Math.max(0, xpNeed(S, a) - (S.xp[a] || 0)) + .001); got[a] = (got[a] || 0) + 1; } if (dry) Object.assign(S, T); return got; }
async function autoSheet(list) { const g = autoUp(list, true), k = Object.keys(g); if (!k.length) return Snd.no(); if (await HUD.sheet(`<h2>토큰을 자동으로 쓸까요?</h2><p>토큰이 적게 드는 능력치부터 고르게 올려요.</p><div class="rew">${k.map(a => `<span>${ATTR[a][0]} <b>+${g[a]}</b></span>`).join('')}</div><div class="row"><button data-r="0" class="pri">올리기</button><button data-r="1">직접 고르기</button></div>`) !== 0) return; autoUp(list); Snd.up(); save(); hub(); }

/* ── 저장 기록 다듬기: 붙여 넣은 코드도 이 모양만 남긴다 ── */
function cleanX(S) {
  cleanTr(S); cleanCal(S);
  const n = (v, a, b) => Number.isFinite(v) ? clamp(Math.floor(v), a, b) : a, p = S.pg; if (p) S.pg = typeof p === 'object' && Number.isFinite(p.y) ? { y: p.y, xp: n(p.xp, 0, PG.length * PGX), got: n(p.got, 0, PG.length) } : null; if (!S.pg) S.pg = { y: S.year, xp: 0, got: 0 };
  const h = S.hz && typeof S.hz === 'object' ? S.hz : {}, z = Array.isArray(h.z) ? h.z : []; S.hz = { z: Array.from({ length: 9 }, (_, i) => { const c = Array.isArray(z[i]) ? z[i] : [], a = n(c[0], 0, 99999); return [a, n(c[1], 0, a)]; }), s: (Array.isArray(h.s) ? h.s : []).filter(Array.isArray).slice(-100).map(c => [n(c[0], -200, 200), n(c[1], -200, 50), n(c[2], 0, 2)]) };
  const m = S.mo && typeof S.mo === 'object' ? S.mo : {}; S.mo = {}; for (const q of MOMENTS) if (m[q.id]) S.mo[q.id] = 1; if (typeof S.song !== 'string' || !Object.hasOwn(SONGS, S.song)) S.song = 'rock'; return S;
}
