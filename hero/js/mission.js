// 임무 진행: 이동, 전투, 구조, 추격, 보스
const Mis = (() => {
  let m = null, si = 0, s = null, t = 0, objs = [], shards = [], over = false, got = 0, t0 = 0;
  const $m = []; let beam;
  const add = o => { objs.push(o); W.s.add(o.m); return o; };
  function clear() { objs.forEach(o => W.s.remove(o.m)); shards.forEach(o => W.s.remove(o.m)); objs = []; shards = []; $m.length = 0; if (beam) W.s.remove(beam); beam = null; m = s = null; }
  function begin(d) {
    m = d; over = false; got = 0; t0 = 0; si = -1; const roofs = W.solids.filter(b => b.h > 12 && b.h < 75 && b.x1 - b.x0 > 15); const G = new THREE.OctahedronGeometry(.55), M = new THREE.MeshBasicMaterial({ color: '#7ff3ff' }), M2 = new THREE.MeshBasicMaterial({ color: '#16242b', side: THREE.BackSide });
    if (!m.noShard) for (let i = 0; i < 16; i++) { const b = roofs[Math.random() * roofs.length | 0], x = (b.x0 + b.x1) / 2 + (Math.random() - .5) * 8, z = (b.z0 + b.z1) / 2 + (Math.random() - .5) * 8, o = new THREE.Mesh(G, M); const l = new THREE.Mesh(G, M2); l.scale.setScalar(1.25); o.add(l); o.position.set(x, W.ground(x, z, 200) + 1.4, z); o.scale.y = 1.7; W.s.add(o); shards.push({ m: o }); }
    beam = new THREE.Mesh(Fx.CY, Fx.basic('#ffe14a', .22)); beam.visible = false; W.s.add(beam); next();
  }
  function next() {
    si++; objs.forEach(o => W.s.remove(o.m)); objs = []; $m.length = 0; s = m.steps[si]; t = 0; beam.visible = false; if (!s) { over = true; Snd.play('win'); Snd.music('calm'); Play.slow(.6); setTimeout(() => m && m.done && m.done({ shard: got, time: t0 }), 1300); Hud.say('임무 완료'); return; }
    Hud.goal(s.text); if (s.tip) Hud.tip(s.tip); s.cnt = 0;
    if (s.k === 'go') { s.p = new V3(s.at[0], s.at[1] ?? 0, s.at[2]); mark(s.p, '목표'); light(s.p); }
    if (s.k === 'ring') { s.ps = s.at.map(a => new V3(...a)); s.ps.forEach((p, i) => { const o = new THREE.Mesh(new THREE.TorusGeometry(3.6, .35, 8, 30), Fx.basic('#ffe14a', .95)); o.position.copy(p); const q = s.ps[i + 1] || s.ps[i - 1]; if (q) o.lookAt(q); add({ m: o, p }); }); mark(s.ps[0], '고리'); }
    if (s.k === 'fight') { s.w = -1; s.p = new V3(s.at[0], s.at[1] || 0, s.at[2]); Snd.music('fight'); wave(); }
    if (s.k === 'rescue') { s.carry = []; s.left = s.time; s.safe = new V3(...s.to); light(s.safe, '#8ff0b0'); s.at.forEach((a, i) => { const L = [{ top: '#e6b93a', hs: 1, fem: 1, hair: '#4a2c1e' }, { top: '#2f9aa8', hs: 3 }, { top: '#e9dfc8', hs: 2, fem: 1 }, { top: '#d8705a', hs: 0, hair: '#5d5a58' }, { top: '#7d8f6a', hs: 0 }][i % 5], b = Body.make(s.worker ? { ...L, kind: 'vest', top: '#5a6e8c', hat: '#f5c542', mask: -1, hs: 4, hair: '#2a211f', pants: '#3b4a5e' } : { ...L, kind: 'coat', top: '#f2f5f7', side: '#3d5d78', tie: '#9c3b46', mask: -1 }); b.face('shock'); const p = new V3(a[0], W.ground(a[0], a[2], a[1] + 1), a[2]); b.root.position.copy(p); add({ m: b.root, b, p, st: 0 }); }); Snd.music('fight'); }
    if (s.k === 'chase') { const g = new Geo(); g.box(0, 0, 0, 1.8, .6, 1.8, '#26363e'); g.box(0, .5, 0, 5, .12, .5, '#d8322f'); g.box(0, .5, 0, .5, .12, 5, '#d8322f'); g.box(0, -1.6, 0, 1.5, 1.3, 1.5, '#e6b93a'); g.box(0, 0, .95, .8, .3, .1, '#ff5470'); const o = new THREE.Mesh(g.geo(), W.mi); s.d = add({ m: o }); s.hp = s.n || 4; s.i = 0; o.position.set(...s.path[0]); s.left = s.time; Snd.music('fight'); s.run = 0; }
    if (s.k === 'boss') { Snd.music('boss'); s.e = Play.spawn('boss', s.at[0], s.at[2] - 8, s.at[1] + 1, { home: [s.at[0], s.at[2], 22], sc: s.sc || 1 }); Hud.boss(s.e, '공명'); s.p = new V3(...s.at); s.help = 0; }
  }
  const mark = (p, n) => $m.push({ p, n });
  function light(p, c = '#ffe14a') { beam.visible = true; beam.material.color.set(c); beam.position.set(p.x, p.y + 40, p.z); beam.scale.set(1.6, 80, 1.6); }
  function wave() { s.w++; const w = s.waves[s.w]; if (!w) { next(); return; } Hud.goal(s.text + (s.waves.length > 1 ? ` (${s.w + 1}/${s.waves.length})` : '')); w.forEach((k, i) => { const a = i / w.length * 6.28 + s.w, r = 6 + i % 2 * 3; Play.spawn(k, s.p.x + Math.cos(a) * r, s.p.z + Math.sin(a) * r, s.p.y + 1, { home: [s.p.x, s.p.z, s.r || 16], sc: m.sc || 1 }); }); }
  function killed(e) { if (!s || over) return; if (e.k === 'boss') { Play.alive().forEach(o => Play.hit(o, 9999, { pow: 1 })); Play.slow(1.5); setTimeout(() => s && next(), 1500); s.k = 'end'; Hud.boss(null); return; } Hud.combo(); }
  function attack() { if (s && s.k === 'chase' && s.d.m.position.distanceTo(Play.P.pos) < 18 && !(s.cool > 0)) { const p = Play.P, d = s.d.m.position; p.pos.copy(d).y -= 3.2; p.vel.set(0, 9, 0); p.sw = null; p.swt = .1; p.act = { k: 'hit', i: 3, e: null, d: .3, done: true }; p.at = 0; s.hp--; s.cool = .9; Play.shake(.4); Snd.play('big'); Fx.word(d.clone(), '텅!', '#ffe14a', 3); Fx.burst(d, '#ffb02e', 20, 12); Hud.goal(`${s.text} (남은 내구도 ${s.hp})`); if (s.hp <= 0) { Fx.ball(d.clone(), '#ffb02e', 7, .5); next(); } return true; } return false; }
  function fail(why) { if (over || !m) return; over = true; Snd.music(null); setTimeout(() => m && Hud.fail(why, () => { const d = m, i = si; d.ult = 50; const k = d.steps; Play.start({ ...d, from: d.retry ? d.retry[i] || d.from : d.from, steps: k.slice(i), retry: d.retry && d.retry.slice(i) }); }), 900); }
  function phase(i) { const a = s.lines && s.lines[i - 1]; if (a) Hud.radio(a[0], a[1]); if (i === 1 && S.st.rep >= 55) setTimeout(() => { if (s && Play.P) { Play.heal(45); Hud.radio('시민들', '힘내요! 우리가 불빛으로 비춰 줄게요!'); } }, 4200); }
  function tick(dt) {
    if (!m || !s && !over) return; t += dt; if (!over) t0 += dt; const P = Play.P, p = P.pos;
    for (let i = shards.length - 1; i >= 0; i--) { const o = shards[i]; o.m.rotation.y += dt * 2; const d = o.m.position.distanceTo(p); if (d < 4.5) { o.m.position.lerp(Play.mid(P), Math.min(1, dt * 12)); } if (d < 1.9) { W.s.remove(o.m); shards.splice(i, 1); got++; S.shard++; save(); Snd.play('get'); Fx.burst(o.m.position, '#7ff3ff', 10, 6); Hud.shard(); } }
    if (over || !s) return;
    if (s.k === 'go' && p.distanceTo(s.p) < (s.r || 6)) next();
    else if (s.k === 'ring') { const q = objs[s.cnt]; q.m.material.opacity = .7 + Math.sin(W.t * 8) * .3; if (q.p.distanceTo(p) < 7) { q.m.visible = false; Fx.ring(q.p, '#ffe14a', 6, .4, false); Snd.play('get'); s.cnt++; $m.length = 0; if (s.cnt >= objs.length) next(); else { mark(s.ps[s.cnt], '고리'); Hud.goal(`${s.text} (${s.cnt}/${objs.length})`); } } }
    else if (s.k === 'fight') { const a = Play.alive(); if (!a.length && t > .5) { t = 0; wave(); } $m.length = 0; if (s && p.distanceTo(s.p) > 26 && a.length) mark(s.p, '전투 장소'); }
    else if (s.k === 'boss') { $m.length = 0; if (p.distanceTo(s.p) > 32) mark(s.p, '공명'); if (S.st.bond >= 50) { s.help += dt; if (s.help > 19) { s.help = 0; const e = s.e; if (!e.dead) { Fx.bolt(Play.mid(e).setY(e.pos.y + 20), Play.mid(e), '#8ff0ff', .2); e.act = null; e.w = 0; e.inv = 0; Play.hit(e, 20, { stag: 1, stun: 2, pow: 1, c: '#8ff0ff' }); Hud.radio('한도윤', ['드론으로 한 방 먹였어! 지금이야!', '전파 교란 성공! 쟤 지금 못 움직여!', '야, 나도 쓸모 있지?'][Math.random() * 3 | 0]); } } } }
    else if (s.k === 'rescue') {
      s.left -= dt; Hud.timer(s.left); $m.length = 0; const wait = objs.filter(o => o.st === 0); if (Math.random() < dt * 30 && s.fire) Fx.burst(new V3(s.fire[0] + (Math.random() - .5) * 26, s.fire[1], s.fire[2] + (Math.random() - .5) * 20), Math.random() < .5 ? '#ff7a2e' : '#ffc94a', 3, 5, .7, 9, -5);
      for (const o of objs) { if (o.st === 0) { o.b.pose('sky', .1); o.b.root.rotation.y += dt * .6; if (s.carry.length < 2) mark(o.p.clone().setY(o.p.y + 2), '구조'); if (s.carry.length < 2 && o.p.distanceTo(p) < 2.8) { o.st = 1; s.carry.push(o); Snd.play('get'); Fx.word(o.p.clone().setY(o.p.y + 2.5), '잡았다!', '#8ff0b0', 2); o.b.face('smile'); } } else if (o.st === 1) { const i = s.carry.indexOf(o), a = P.yaw + (i ? -1 : 1) * 1.7; o.b.root.position.set(p.x + Math.sin(a) * .5, p.y + .12, p.z + Math.cos(a) * .5); o.b.root.rotation.y = P.yaw; o.b.pose('jump', .2); } else o.b.pose('fist', .1); }
      if (s.carry.length) { mark(s.safe, '안전지대'); if (p.distanceTo(s.safe) < 7) { s.carry.forEach((o, i) => { o.st = 2; s.cnt++; o.b.root.position.set(s.safe.x + (s.cnt - 2.5) * 1.3, W.ground(s.safe.x, s.safe.z, 3), s.safe.z + 3); o.b.root.rotation.y = Math.PI; }); s.carry = []; Snd.play('win'); Hud.goal(`${s.text} (${s.cnt}/${objs.length})`); if (s.cnt >= objs.length) { Hud.timer(0); return next(); } } } if (s.left <= 0) { Hud.timer(0); fail('시간이 모자랐어요'); }
    }
    else if (s.k === 'chase') { s.left -= dt; s.cool = Math.max(0, (s.cool || 0) - dt); Hud.timer(s.left); const d = s.d.m, q = v4.set(...s.path[(s.i + 1) % s.path.length]), r = v5.subVectors(q, d.position), l = r.length(), near = d.position.distanceTo(p), sp = (near < 30 ? 12 : near > 80 ? 5 : 11) * (s.cool > 0 ? 1.5 : 1); if (s.rest > 0) s.rest -= dt; else if (l < 2) { s.i++; s.rest = 1.6; } else { d.position.addScaledVector(r, Math.min(1, sp * dt / l)); d.rotation.y = Math.atan2(r.x, r.z); d.rotation.x = .18; } $m.length = 0; mark(d.position, near < 17 ? '공격!' : '도난 드론'); if (s.left <= 0) { Hud.timer(0); fail('드론을 놓쳤어요'); } }
  }
  const v4 = new V3(), v5 = new V3();
  return { clear, begin, tick, attack, killed, fail, phase, marks: $m, next };
})();
