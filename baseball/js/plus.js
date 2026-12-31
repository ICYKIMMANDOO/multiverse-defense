// 매직넘버 — 날씨, 경기 평점, 오늘의 미션, 업적과 트로피 방
/* ── 날씨: 바람은 뜬공을 밀고 비는 타구를 무디게 한다. 돔구장은 영향이 없다 ── */
const DOME = ['kiw', 'tb', 'tor', 'hou', 'mia', 'ari', 'mil', 'tex'];
function rollAir(c) {
  const h = c.home ? c.my : c.opp, r = seeded('air' + h.id + S.year + S.wk + (c.title || '')), dome = DOME.includes(h.id); Object.assign(Air, { x: 0, z: 0, d: 1, k: dome ? 'dome' : 'clear', v: 0 }); if (dome) return;
  const v = Math.max(0, r() * 5.2 - .7), a = r() * 6.2832; if (v >= 1) { Air.v = v; Air.x = Math.sin(a) * v * .6; Air.z = -Math.cos(a) * v * .6; } if (r() < (!S.hs && !c.nat && !c.post && S.wk <= LG(S).weeks && frontOn(S.lg, S.year, seaPlan(S).at(S.wk) + 2 * DAY) ? .5 : .12)) { Air.k = 'rain'; Air.d = 1.07; } else if (r() < .3) Air.k = 'cloud'; parkAir(h.id, r);
}
const calm = () => { Object.assign(Air, { x: 0, z: 0, d: 1, k: '', v: 0 }); rain(false); };
const windTo = () => { const a = (Math.atan2(Air.x, -Air.z) * 57.3 + 360) % 360; return a < 22 || a > 338 ? '중앙 담장 쪽' : a < 68 ? '우측 담장 쪽' : a < 112 ? '1루 쪽' : a < 248 ? '홈 쪽' : a < 292 ? '3루 쪽' : '좌측 담장 쪽'; };
const airText = () => Air.k ? `${{ dome: '돔구장', clear: '맑음', cloud: '구름', rain: '비' }[Air.k]}${Air.v ? `, ${windTo()} 바람 ${Air.v.toFixed(1)}m` : Air.k === 'dome' ? '' : ', 바람 없음'}` : '';
const windChip = () => Air.v ? `<p class="wd"><svg viewBox="0 0 24 24" style="transform:rotate(${Math.round(Math.atan2(Air.x, -Air.z) * 57.3)}deg)" aria-hidden="true"><path d="M12 2l6 9h-4v11h-4V11H6z"/></svg>${windTo()} ${Air.v.toFixed(1)}m</p>` : Air.k === 'rain' ? '<p class="wd">비, 타구가 덜 뻗어요</p>' : '';
let rainM = null; const RN = 700;
function rain(v) { // 카메라 둘레에만 내린다
  if (!v) { if (rainM) { Stage.scene.remove(rainM); rainM.geometry.dispose(); rainM.material.dispose(); rainM = null; Loop.fns.delete(rainF); } return; } if (rainM) return;
  const p = new Float32Array(RN * 6), g = new THREE.BufferGeometry(); for (let i = 0; i < RN; i++) { const x = rand(-16, 16), y = rand(0, 16), z = rand(-16, 16); p.set([x, y, z, x + .05, y + .5, z], i * 6); } g.setAttribute('position', new THREE.BufferAttribute(p, 3)); rainM = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: '#cfe0f0', transparent: true, opacity: .34, depthWrite: false })); rainM.frustumCulled = false; Stage.scene.add(rainM); Loop.fns.add(rainF);
}
function rainF(dt) { const a = rainM.geometry.attributes.position, p = a.array; for (let i = 0; i < RN; i++) { const k = i * 6; let y = p[k + 1] - 19 * dt; if (y < -1) y += 16; p[k + 1] = y; p[k + 4] = y + .5; } a.needsUpdate = true; const c = Stage.cam.position; rainM.position.set(c.x, Math.max(0, c.y - 8), c.z); }

/* ── 경기 평점 ── */
const GDS = [[15, 'S', '인생 경기'], [9.500, 'A', '경기를 지배했어요'], [5.500, 'B', '제 몫을 톡톡히 했어요'], [2, 'C', '무난한 경기였어요'], [-99, 'D', '다음 경기에서 만회해요']];
const scoreG = sc => GDS.find(g => sc >= g[0]);
const scoreH = (sc, R) => { if (R.pit.outs && !R.bat.pa) sc += R.pit.outs > 8 ? 5.5 : 2; const g = scoreG(sc); return `<div class="gd1 g${g[1]}"><i>${g[1]}</i><div><small>경기 평점 ${clamp(5 + sc * .33, 0, 10).toFixed(1)}</small><b>${g[2]}</b></div></div>`; };

/* ── 오늘의 미션: 날마다 세 개. 직접 뛴 경기만 센다 ── */
const DMS = [
  ['g2', '', '직접 경기 2번 뛰기', 2, () => 1], ['w1', '', '직접 뛴 경기에서 승리', 1, R => R.win ? 1 : 0], ['go', '', '경기 목표 3개 달성', 3, R => (R.goals || []).filter(g => g.ok).length], ['fd', 'bat', '직접 수비로 아웃 잡기', 1, R => R.fd ? R.fd.good : 0],
  ['h3', 'bat', '안타 3개', 3, R => R.bat.h], ['hr', 'bat', '홈런 1개', 1, R => R.bat.hr], ['rb', 'bat', '타점 3점', 3, R => R.bat.rbi], ['ob', 'bat', '다섯 번 출루', 5, R => R.bat.h + R.bat.bb], ['xb', 'bat', '장타 2개', 2, R => R.bat.d + R.bat.t + R.bat.hr],
  ['k5', 'pit', '삼진 5개', 5, R => R.pit.k], ['o9', 'pit', '아웃 9개 잡기', 9, R => R.pit.outs], ['cl', 'pit', '자책점 2점 이하로 등판 마치기', 1, R => R.pit.outs && R.pit.er < 3 ? 1 : 0],
];
const today = () => { const d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };
const dmDef = id => DMS.find(m => m[0] === id);
function dmOf(S) {
  const t = today(), D = S.dm; if (D && D.d === t) return D; const y = new Date(); y.setDate(y.getDate() - 1); const yd = y.getFullYear() * 10000 + (y.getMonth() + 1) * 100 + y.getDate(), r = seeded('dm' + S.id + t), P = DMS.filter(m => !m[1] || (m[1] === 'bat' ? isBat(S) : isPit(S))), A = [];
  while (A.length < 3) { const m = P[r() * P.length | 0]; if (!A.some(a => a[0] === m[0])) A.push([m[0], 0, 0]); } return S.dm = { d: t, st: D && D.d === yd ? D.st + 1 : 1, in: 0, all: 0, m: A };
}
function dmAdd(S, R) { if (S.guest || R.auto) return; for (const a of dmOf(S).m) { const m = dmDef(a[0]); a[1] = Math.min(m[3], a[1] + (m[4](R) || 0)); } }
const dmDay = D => 20 + Math.min(D.st, 7) * 10, dmWait = S => { const D = dmOf(S), k = D.m.filter(a => a[1] >= dmDef(a[0])[3] && !a[2]).length; return k + (D.in ? 0 : 1) + (!D.all && D.m.every(a => a[2]) ? 1 : 0); };
async function dmSheet() {
  const D = dmOf(S), n = dmWait(S), r = await HUD.sheet(`<p class="when">출석 ${D.st}일째</p><h2>오늘의 미션</h2><p>자정이 지나면 새 미션으로 바뀌어요. 모두 해내면 일반 팩을 받아요.</p><div class="goals dms"><div class="${D.in ? 'ok' : 'can'}"><b>오늘 접속하기</b><span>${D.in ? '받음' : '받기 가능'}</span><em>코인 ${dmDay(D)}</em></div>${D.m.map(a => { const m = dmDef(a[0]), ok = a[1] >= m[3]; return `<div class="${a[2] ? 'ok' : ok ? 'can' : ''}"><b>${m[2]}</b><span>${a[2] ? '받음' : ok ? '받기 가능' : `${a[1]} / ${m[3]}`}</span><em>토큰 2</em></div>`; }).join('')}<div class="${D.all ? 'ok' : ''}"><b>미션 모두 해내기</b><span>${D.all ? '받음' : `${D.m.filter(a => a[2]).length} / 3`}</span><em>일반 팩</em></div></div><div class="row">${n ? '<button data-r="1" class="pri">보상 받기</button>' : ''}<button data-r="0">닫기</button></div>`);
  if (r !== 1) return; let gp = 0, c = 0; if (!D.in) { D.in = 1; c = dmDay(D); } for (const a of D.m) if (!a[2] && a[1] >= dmDef(a[0])[3]) { a[2] = 1; gp += 20; } const pk = !D.all && D.m.every(a => a[2]); if (pk) D.all = 1; S.gp += gp; S.coin += c; save(); Snd.up(); hub(); flash([gp ? `토큰 +${gp / 10}` : '', c ? `코인 +${c}` : ''].filter(Boolean).join(', ') || '미션 완료!'); if (pk) await openPack('std', true);
}

/* ── 업적 ── [id, 갈래, 이름, 설명, 목표, 값, 토큰] */
const allB = S => { const b = addTo(addTo({ ...S.cb }, S.sb), S.min.b); return b; }, allP = S => addTo(addTo({ ...S.cp }, S.sp), S.min.p), awN = (S, k) => S.awards.filter(a => a.a.includes(k)).length;
const ACH = [
  ...[[1, '첫 안타', 1], [50, '방망이에 불이 붙다', 3], [200, '안타 제조기', 4], [1000, '천 안타', 8], [2000, '이천 안타 클럽', 15]].map(([n, t, r]) => ['h' + n, 'bat', t, `안타 ${n.toLocaleString()}개`, n, S => allB(S).h, r]),
  ...[[1, '첫 홈런', 1], [30, '담장이 낮다', 3], [100, '백 개의 아치', 5], [300, '거포의 이름', 10], [500, '홈런의 전설', 15]].map(([n, t, r]) => ['r' + n, 'bat', t, `홈런 ${n}개`, n, S => allB(S).hr, r]),
  ['d140', 'bat', '초대형 아치', '비거리 140m 홈런', 140, S => S.hrl && S.hrl[0] ? S.hrl[0][0] : 0, 4], ['sb50', 'bat', '훔치는 발', '도루 50개', 50, S => allB(S).sb, 4],
  ...[[10, '첫 삼진쇼', 1], [200, '닥터 K', 4], [1000, '천 탈삼진', 10], [2000, '삼진의 전설', 15]].map(([n, t, r]) => ['k' + n, 'pit', t, `탈삼진 ${n.toLocaleString()}개`, n, S => allP(S).k, r]),
  ['w10', 'pit', '두 자릿수 승리', '통산 10승', 10, S => allP(S).w, 3], ['w100', 'pit', '백승 투수', '통산 100승', 100, S => allP(S).w, 10], ['s30', 'pit', '뒷문지기', '통산 30세이브', 30, S => allP(S).sv, 4], ['s200', 'pit', '철벽 마무리', '통산 200세이브', 200, S => allP(S).sv, 10],
  ['pro', '', '프로의 문', '프로 구단에 입단', 1, S => S.hs ? 0 : 1, 2], ['top', '', '꿈의 무대', '1군 또는 메이저리그 승격', 1, S => !S.hs && (isTop(S) || S.hist.some(h => h.top)) ? 1 : 0, 4], ['ch1', '', '우승 반지', '리그 우승', 1, S => S.awards.filter(a => /시리즈 우승/.test(a.a)).length, 6], ['ch3', '', '왕조', '리그 우승 3회', 3, S => S.awards.filter(a => /시리즈 우승/.test(a.a)).length, 12],
  ['mvp', '', '최고의 선수', '정규시즌 MVP', 1, S => awN(S, '정규시즌 MVP'), 8], ['asg', '', '별들의 잔치', '올스타 선정', 1, S => S.awards.filter(a => a.a === '올스타').length, 3], ['o70', '', '정상급 선수', '종합 70', 70, S => ovr(S), 3], ['o80', '', '리그의 얼굴', '종합 80', 80, S => ovr(S), 6], ['o90', '', '괴물', '종합 90', 90, S => ovr(S), 12],
  ['f5', '', '팬클럽 창단', '팬 5,000명', 5000, S => S.fans, 3], ['f50', '', '전국구 스타', '팬 50,000명', 50000, S => S.fans, 8], ['y10', '', '십 년의 땀', '프로 10시즌', 10, S => S.hist.length, 8], ['mo5', '', '명장면 수집가', '모먼트 5개 달성', 5, S => Object.keys(S.mo).length, 4],
  ['n1', 'nat', '가슴에 단 국기', '국제 대회 출전', 1, S => S.nh.length + (S.nt && !S.nt.pl ? 1 : 0), 2], ['n4', 'nat', '세계 4강', '국제 대회 4강', 1, S => S.nh.filter(h => h.p < 5).length, 4], ['nw', 'nat', '세계 정상', '국제 대회 우승', 1, S => S.nh.filter(h => h.p === 1).length, 8], ['n3', 'nat', '대회 수집가', '서로 다른 국제 대회 3개 우승', 3, S => new Set(S.nh.filter(h => h.p === 1).map(h => h.e)).size, 12], ['nm', 'nat', '세계가 뽑은 선수', '국제 대회 MVP', 1, S => S.nh.filter(h => h.m).length, 6],
];
const ACG = { '': '커리어', bat: '타격', pit: '투구', nat: '국가대표' }, achMy = S => ACH.filter(a => a[1] === 'bat' ? isBat(S) : a[1] === 'pit' ? isPit(S) : true), achWait = S => achMy(S).filter(a => !S.ac[a[0]] && a[5](S) >= a[4]);
async function achSheet() {
  const L = achMy(S), W = achWait(S); const r = await HUD.sheet(`<h2>업적</h2><p>${L.length}개 가운데 ${L.filter(a => S.ac[a[0]]).length}개를 받았어요.</p>${['', 'bat', 'pit', 'nat'].filter(k => L.some(a => a[1] === k)).map(k => `<h3>${ACG[k]}</h3><div class="ach">${L.filter(a => a[1] === k).map(a => { const v = a[5](S), ok = v >= a[4]; return `<div class="${S.ac[a[0]] ? 'ok' : ok ? 'can' : ''}"><b>${a[2]}</b><span>${a[3]}</span>${bar(v / a[4] * 100)}<em>${S.ac[a[0]] ? '받음' : ok ? '받기 가능' : `토큰 ${a[6]}`}</em></div>`; }).join('')}</div>`).join('')}<div class="row">${W.length ? `<button data-r="1" class="pri">보상 ${W.length}개 받기</button>` : ''}<button data-r="0">닫기</button></div>`, true);
  if (r !== 1) return; const t = W.reduce((s, a) => s + a[6], 0); W.forEach(a => S.ac[a[0]] = 1); S.gp += t * 10; save(); Snd.fanfare(); hub(); await msg('업적 보상', `<div class="rew"><span>토큰 <b>+${t}</b></span></div>`);
}
/* ── 트로피 방 ── */
const TRO = [[/우승|금메달/, '#ffc83d', 'cup'], [/은메달|2위/, '#cfd8df', 'md'], [/동메달|3위/, '#cd8546', 'md'], [/MVP/, '#ffe27a', 'st'], [/글러브|슬러거/, '#e0a03a', 'gl'], [/./, '#7fc4a0', 'pl']];
const TRP = { cup: 'M12 6h24v4h7c0 10-5 15-11 16-2 4-4 5-6 6v5h7v5H15v-5h7v-5c-2-1-4-2-6-6C10 25 5 20 5 10h7zm0 8H9c1 4 2 6 4 7zm24 0-1 7c2-1 3-3 4-7z', md: 'M14 4h8l2 9 2-9h8l-5 15a12 12 0 1 1-10 0zM24 23l-2 5h-5l4 3-2 5 5-3 5 3-2-5 4-3h-5z', st: 'M24 4l6 13 14 2-10 10 3 14-13-7-13 7 3-14L4 19l14-2z', gl: 'M15 8c3 0 4 2 4 5V9c0-4 6-4 6 0v2c1-4 7-3 7 1v5c1-3 7-3 7 1 0 10-2 14-6 20H17C13 33 10 27 8 20c-1-4 4-5 6-1l2 4z', pl: 'M10 6h28v30H10zm5 6v4h18v-4zm0 8v3h18v-3zm0 7v3h11v-3zM8 38h32v5H8z' };
function trophyH() { const G = Object.entries(S.awards.reduce((o, a) => (o[a.a] = [...(o[a.a] || []), a.y], o), {})).map(([k, y]) => ({ k, y, i: TRO.findIndex(t => t[0].test(k)) })).sort((a, b) => a.i - b.i); return `<h2>트로피 방</h2>${G.length ? `<div class="tro">${G.map(({ k, y, i }) => `<div style="--c:${TRO[i][1]}"><svg viewBox="0 0 48 48" aria-hidden="true"><path fill-rule="evenodd" d="${TRP[TRO[i][2]]}"/></svg><b>${k}${y.length > 1 ? ` ${y.length}회` : ''}</b><small>${y.slice(-4).map(v => "'" + String(v).slice(2)).join(' ')}</small></div>`).join('')}</div>` : '<p class="note">첫 상을 받으면 여기에 놓여요.</p>'}`; }
const achBtn = () => { const L = achMy(S), n = achWait(S).length; return `<button id="xach" class="ntc"><span><b>업적</b><small>${L.filter(a => S.ac[a[0]]).length} / ${L.length} 달성</small></span>${n ? `<em>보상 ${n}개</em>` : ''}</button>`; };
const dayBtn = () => { const D = dmOf(S), n = dmWait(S); return `<button id="xdm" class="ntc"><span><b>오늘의 미션</b><small>${D.all ? '모두 해냈어요. 내일 또 만나요' : D.m.filter(a => !a[2]).map(a => dmDef(a[0])[2]).slice(0, 1)[0] || '보상을 받아 가세요'}</small></span>${n ? `<em>보상 ${n}개</em>` : `<em class="q">${D.m.filter(a => a[2]).length} / 3</em>`}</button>`; };
function cleanPlus(S) {
  const a = S.ac && typeof S.ac === 'object' ? S.ac : {}; S.ac = {}; for (const x of ACH) if (a[x[0]]) S.ac[x[0]] = 1; const D = S.dm, n = (v, h) => Number.isFinite(v) ? clamp(Math.floor(v), 0, h) : 0;
  S.dm = D && Number.isFinite(D.d) && Array.isArray(D.m) && D.m.length === 3 && D.m.every(m => Array.isArray(m) && dmDef(m[0])) ? { d: D.d, st: Math.max(1, n(D.st, 9999)), in: D.in ? 1 : 0, all: D.all ? 1 : 0, m: D.m.map(m => [m[0], n(m[1], dmDef(m[0])[3]), m[2] ? 1 : 0]) } : null;
}
