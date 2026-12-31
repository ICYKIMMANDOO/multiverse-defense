// 매직넘버 — 대기록 도전 분위기와 홈런 비디오 판독
/* ── 기록이 눈앞일 때 ── */
function chaseOf(s, pit) { // {k 종류, t 제목, d 설명, n 채운 칸, m 전체 칸}
  if (!recOk(s) || s.capInn || s.auto) return null; const R = s.R, b = R.bat, p = R.pit, M = RCMAX[S.lg], reg = recReg(s);
  if (pit) { if (!s.closer && p.outs >= 18 && !p.h && s.inn > 6) return { k: 'nh', t: p.bb || R.eb ? '노히트노런 도전' : '퍼펙트게임 도전', d: `아웃카운트 ${Math.max(1, 27 - p.outs)}개 남았어요`, n: p.outs - 18, m: 9 }; if (p.k > 12 && p.k < 15) return { k: 'so', t: '한 경기 15탈삼진 도전', d: `${15 - p.k}개 남았어요`, n: p.k - 12, m: 3 }; if (reg) { const k = S.sp.k + p.k; if (k <= M.k && M.k - k < 2) return { k: 'kX', t: '시즌 최다 탈삼진 도전', d: `신기록까지 ${M.k + 1 - k}개`, n: 2 - (M.k - k), m: 3 }; const c = chaseMile('k', S.cp.k + S.sp.k + p.k, '탈삼진'); if (c) return c; } return null; }
  const K = ['1B', '2B', '3B', 'HR'].filter(k => R.kinds[k]).length; if (b.hr === 3) return { k: 'h4', t: '한 경기 4홈런 도전', d: '하나만 더 넘기면 돼요', n: 3, m: 4 }; if (K === 3 && !R.cyc) return { k: 'cy', t: '사이클링 히트 도전', d: recChip(s).replace('사이클링 히트까지 ', '') + '만 남았어요', n: 3, m: 4 }; if (!reg) return null;
  const hr = S.sb.hr + b.hr, h = S.sb.h + b.h, st = S.rec.st; if (hr === M.hr) return { k: 'hrX', t: '시즌 최다 홈런 도전', d: `${hr + 1}호가 나오면 신기록이에요`, n: 2, m: 3 }; if (h === M.h) return { k: 'hX', t: '시즌 최다 안타 도전', d: '안타 하나면 신기록이에요', n: 2, m: 3 }; if (!b.h && stKey(S, st + 1) && st > 18) return { k: 'st', t: `${st + 1}경기 연속 안타 도전`, d: '오늘 안타 하나가 필요해요', n: 2, m: 3 };
  return chaseMile('hr', S.cb.hr + hr, '홈런') || chaseMile('h', S.cb.h + h, '안타');
}
const chaseMile = (k, v, u) => { const L = { hr: [100, 200, 300, 400, 500, 600], h: [500, 1000, 1500, 2000, 2500, 3000], k: [500, 1000, 1500, 2000, 3000] }[k]; return L.includes(v + 1) ? { k: 'm' + k, t: `통산 ${v + 1}${u} 도전`, d: '하나 남았어요. 기념구를 준비했어요', n: 2, m: 3 } : null; };
let chsM = null; // {pts, f, el}
function chaseOn(c) { // 관중석의 플래시, 심장 소리, 위쪽 알림
  let el = $('chs'); if (!el) { el = document.createElement('div'); el.id = 'chs'; $('hud').append(el); } el.innerHTML = `<b>${c.t}</b><span>${Array.from({ length: c.m }, (_, i) => `<i class="${i < c.n ? 'on' : ''}"></i>`).join('')}</span>`; el.hidden = false; Stage.crowdU.e.value = .55; Snd.base = .1; Snd.crowd(.1); if (chsM) return;
  const N = 90, p = new Float32Array(N * 3), col = new Float32Array(N * 3), P = Stage.home.park, L = new Float32Array(N); for (let i = 0; i < N; i++) { const d = i < 60 ? rand(-44, 44) : rand(110, 250), a = d * Math.PI / 180, r = rand(1, 9), R = i < 60 ? fence(P, d) + 2 + r : 23 + r, y = (i < 60 ? wallH(P, d) + 1.6 : 2.6) + r * .58; p.set([Math.sin(a) * R, y, -Math.cos(a) * R], i * 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); const m = new THREE.Points(g, new THREE.PointsMaterial({ size: 1.5, map: canvasTex(32, 32, x => { const q = x.createRadialGradient(16, 16, 0, 16, 16, 16); q.addColorStop(0, '#fff'); q.addColorStop(.3, 'rgba(255,255,255,.7)'); q.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = q; x.fillRect(0, 0, 32, 32); }), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, vertexColors: true, fog: false })); m.frustumCulled = false; Stage.scene.add(m); let hb = 0;
  const f = (_, dt) => { if (Math.random() < dt * 22) L[Math.random() * N | 0] = 1; for (let i = 0; i < N; i++) { L[i] = Math.max(0, L[i] - dt * 7); col[i * 3] = col[i * 3 + 1] = col[i * 3 + 2] = L[i]; } g.attributes.color.needsUpdate = true; if ((hb -= dt) < 0) { hb = .92; Snd.tone(62, .13, .34, 'sine', 0, 44); Snd.tone(54, .13, .26, 'sine', .2, 40); } }; Loop.fns.add(f); chsM = { m, f };
}
function chaseOff() { const e = $('chs'); if (e) e.hidden = true; if (!chsM) return; Loop.fns.delete(chsM.f); Stage.scene.remove(chsM.m); chsM.m.geometry.dispose(); chsM.m.material.map.dispose(); chsM.m.material.dispose(); chsM = null; Stage.crowdU.e.value = .15; Snd.base = .05; }
async function chaseIn(s, pit) { // 타석과 마운드에 들어설 때
  const c = s.chs = chaseOf(s, pit); if (!c) return chaseOff(); chaseOn(c); const g = s.chk = s.chk || {}; if (g[c.k]) return; g[c.k] = 1; Stage.boardMsg('도전', c.t, s.me.name); Snd.cheer(.9); Snd.drum(.3);
  band(`<div><b>${c.t}</b><span>${c.k === 'nh' ? `${c.d}. 더그아웃이 조용해졌어요` : `${c.d}. 관중이 모두 일어섰어요`}</span></div>`, 'chb'); await wait(Opt.fast ? .7 : 2.1); band('');
}
async function chaseOut(s) { // 승부가 끝난 뒤
  const c = s.chs; s.chs = null; chaseOff(); if (!c || s.quit || c.k !== 'nh' || !s.R.pit.h || s.chx) return; s.chx = 1; const v = Math.round(80 + S.fans * .01); S.fans += v; Snd.cheer(1); await HUD.toast(c.t.replace(' 도전', '은 깨졌지만'), `관중이 모두 일어나 박수를 보내요. 팬 +${v}`, 2.2);
}

/* ── 홈런 비디오 판독 ── 담장 위를 넘었는지, 폴대 안쪽이었는지 */
function hrLine(ball, park) { // 공이 담장 선을 지나는 순간
  const p = ball.pts; for (let i = 1; i < ball.n; i++) { const x = p[i * 3], z = p[i * 3 + 2], d = Math.atan2(x, -z) * 57.3; if (Math.hypot(x, z) >= fence(park, clamp(d, -45, 45))) return { d: clamp(d, -45, 45), m: p[i * 3 + 1] - wallH(park, clamp(d, -45, 45)) }; } return null;
}
const rvOk = s => S && !s.auto && !s.quit && !s.mo && !s.derby && !s.drill && !s.hrv;
async function hrReview(s, ball, park, mine) { // 넘어간 타구를 다시 본다. '' 그대로, '2B' 담장 맞음, 'F' 파울
  const q = rvOk(s) && hrLine(ball, park); if (!q) return ''; const pole = Math.abs(q.d) > 43; if (!pole && q.m > 1.25 || !chance(.8)) return ''; s.hrv = 1; const bad = chance(pole ? .3 : q.m < .5 ? .45 : .15);
  await HUD.call('잠깐!', mine ? '상대 팀이 비디오 판독을 신청했어요' : '우리 팀이 비디오 판독을 신청했어요', '', 1.2); if (s.quit) return ''; await wallScene(s, park, q, pole, !bad); const ok = bad !== mine; ok ? Snd.cheer(1) : Snd.no(); s.R.rev = (s.R.rev || 0) + (ok && bad ? 1 : 0); await HUD.call(bad ? '판정 번복!' : '홈런 확정!', bad ? pole ? '폴대 바깥으로 지나갔어요. 파울!' : '담장 윗부분을 맞고 나왔어요. 2루타!' : pole ? '폴대 안쪽을 지나갔어요' : '담장을 넘었어요', ok ? 'good' : 'bad', 1.5); return bad ? pole ? 'F' : '2B' : '';
}
async function wallAsk(s, ball, park, o) { // 담장 윗부분을 맞은 내 장타. 홈런인지 확인을 요청한다
  if (!o || o === 'auto' || !rvOk(s) || !(ball.wall > 0) || ball.air !== ball.wall) return o; const i = Math.max(0, ball.wall - 1) * 3, p = ball.pts, d = clamp(Math.atan2(p[i], -p[i + 2]) * 57.3, -45, 45), gap = wallH(park, d) - p[i + 1]; s.rvn ??= 2; if (gap > .9 || s.rvn < 1) return o; s.hrv = 1;
  const r = await HUD.ask('홈런 아니었을까요?', `타구가 담장 맨 위를 맞은 것 같아요. 느린 화면으로 확인할 수 있어요. 남은 기회 ${s.rvn}번, 판정이 뒤집히면 기회가 줄지 않아요.`, ['판독 신청', '그대로 두기']); if (r !== 0 || s.quit) return o; const hr = chance(gap < .35 ? .55 : .25); await wallScene(s, park, { d, m: .15 }, false, hr); s.fresh = false; if (!hr) { s.rvn--; Snd.no(); await HUD.call('원심 유지', '담장을 넘지 못했어요', 'bad', 1.3); return o; }
  s.R.rev = (s.R.rev || 0) + 1; Snd.cheer(1); Snd.fanfare(); Stage.fireworks([s.my.c1, s.my.c2], 6); await HUD.call('홈런으로 번복!', '담장 위 노란 선을 넘었어요', 'good', 1.8); return { code: 'HR', c: o.c, ball, label: '판독 홈런' };
}
async function wallScene(s, park, q, pole, ok) { // 담장 옆 고정 카메라의 느린 화면
  const a = q.d * Math.PI / 180, dg = pole ? Math.sign(q.d) * 45 : q.d, b = dg * Math.PI / 180, R = fence(park, dg), top = wallH(park, dg), ox = Math.sin(b), oz = -Math.cos(b), tx = Math.cos(b), tz = Math.sin(b), W = [ox * R, oz * R], sd = q.d > 0 ? -1 : 1, hide = Object.values(Stage.people), po = Stage.cam.aspect < .8, ball = V3(), inn = -Math.sign(q.d || 1); hide.forEach(p => p.root.visible = false); HUD.mode('play', s); Stage.inset = 0; Stage.trailOn = false; Stage.boardMsg('판독 중', '비디오 판독'); band('<b>비디오 판독</b><span>화면을 누르면 넘어가요</span>', 'rp'); Snd.whiff(); Snd.crowd(.03); const h0 = ok ? clamp(q.m, .13, .5) : -.06; let d = pole ? -9 : -3.4, back = 0, hit = 0, t = 0, hold = 0; const sk = skipper();
  await run2(s, sk, dt => {
    t += dt; const near = Math.abs(d) < (pole ? 1.4 : .55), v = pole ? near ? 2.1 : 9 : near ? .5 : 3; if (!hit && t > .4) d += v * dt; if (hit) { back += dt; if (!ok && !pole) d = Math.max(-1.6, -.12 - back * .9); else d += (near ? .7 : 2.6) * dt; }
    if (!hit && d >= (pole ? 0 : ok ? 0 : -.12)) { hit = 1; if (!ok && !pole) { Snd.hit(300, .15, .6, 'lowpass'); } else Snd.tone(880, .12, .2, 'triangle'); band(`<b>${pole ? ok ? '안쪽' : '바깥쪽' : ok ? '넘었어요' : '맞았어요'}</b><span>${pole ? '폴대를<br>지나는 순간' : ok ? '노란 선<br>위로 지나갔어요' : '담장 윗부분에<br>닿았어요'}</span>`, 'rp nm'); }
    if (pole) { const off = (ok ? inn : -inn) * .5; ball.set(W[0] + ox * d + tx * off, top + 4.6 - d * .16, W[1] + oz * d + tz * off); const D = po ? 13 : 10; Stage.view([W[0] - ox * D, top + 3.4, W[1] - oz * D], [W[0], top + 4.4, W[1]], po ? 40 : 34, true); }
    else { const y = !ok && hit ? top + h0 - back * back * 2.6 : top + h0 - d * .2; ball.set(W[0] + ox * d, Math.max(.05, y), W[1] + oz * d); const D = po ? 4.6 : 3.7; Stage.view([W[0] + tx * sd * D - ox * 1.15, top + .42, W[1] + tz * sd * D - oz * 1.15], [W[0], top + .02, W[1]], po ? 48 : 38, true); }
    Stage.setBall(ball); if (hit) hold += dt; return hold > 2.2 ? 1 : 0;
  }); sk.end(); band(''); Stage.setBall(null); hide.forEach(p => p.root.visible = true); Snd.crowd(Snd.base);
}
