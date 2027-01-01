// 입력과 반복 루프
{
  const cv = $('#cv'), K = In.keys; const setTouch = b => { if (document.body.classList.contains('touch') !== b) document.body.classList.toggle('touch', b); };
  setTouch(matchMedia('(pointer:coarse)').matches);
  const axis = () => { const x = (K.KeyD || K.ArrowRight ? 1 : 0) - (K.KeyA || K.ArrowLeft ? 1 : 0), y = (K.KeyW || K.ArrowUp ? 1 : 0) - (K.KeyS || K.ArrowDown ? 1 : 0), l = Math.hypot(x, y) || 1; In.x = x / l; In.y = y / l; };
  addEventListener('keydown', e => { if (!Play.on || e.target.tagName === 'INPUT') return; if (!$('#modal').hidden) return; if (/^(Space|Arrow|Tab)/.test(e.code)) e.preventDefault(); if (e.repeat) return; K[e.code] = 1; axis(); const c = e.code; if (c === 'Space') { In.jump = true; Play.jump(); } if (c === 'KeyV') In.mv = true; if (c === 'KeyF' || c === 'KeyJ') Play.attack(); if (c === 'KeyE') Play.skill(0); if (c === 'KeyR') Play.skill(1); if (c === 'KeyQ') Play.ult(); if (c === 'ShiftLeft' || c === 'ShiftRight' || c === 'KeyC') Play.dodge(); if (c === 'Escape' || c === 'KeyP') Ui.pause(); });
  addEventListener('keyup', e => { K[e.code] = 0; if (e.code === 'Space') In.jump = false; if (e.code === 'KeyV') In.mv = false; axis(); });
  addEventListener('blur', () => { for (const k in K) K[k] = 0; In.jump = In.mv = false; In.x = In.y = 0; }); document.addEventListener('visibilitychange', () => { if (document.hidden) Ui.pause(); });
  // 마우스: 화면을 잠글 수 있으면 잠그고, 안 되면 끌어서 둘러봐요.
  let drag = null, locked = false, was = false; document.addEventListener('pointerlockchange', () => { locked = document.pointerLockElement === cv; if (was && !locked && Play.on && !Play.pause) Ui.pause(); was = locked; });
  cv.addEventListener('pointerdown', e => { if (!Play.on || Play.pause) return; if (e.pointerType === 'mouse') { setTouch(false); if (!locked) { try { const r = cv.requestPointerLock(); r && r.catch && r.catch(() => {}); } catch (x) {} } if (e.button === 0) Play.attack(); if (e.button === 2) Play.skill(0); drag = { id: e.pointerId, x: e.clientX, y: e.clientY, m: 1 }; } else { setTouch(true); if (e.clientX < innerWidth * .4 && !st) stickOn(e); else if (!drag) drag = { id: e.pointerId, x: e.clientX, y: e.clientY }; } });
  addEventListener('contextmenu', e => { if (Play.on) e.preventDefault(); });
  addEventListener('pointermove', e => { if (locked) { Play.look(e.movementX * .0026, e.movementY * .0022); return; } if (st && e.pointerId === st.id) stickMove(e); else if (drag && e.pointerId === drag.id) { const k = drag.m ? .005 : .0075; Play.look((e.clientX - drag.x) * k, (e.clientY - drag.y) * k * .8); drag.x = e.clientX; drag.y = e.clientY; } });
  const up = e => { if (st && e.pointerId === st.id) { st = null; In.x = In.y = 0; $('#stick i').style.transform = ''; $('#stick').style.cssText = ''; } if (drag && e.pointerId === drag.id) drag = null; }; addEventListener('pointerup', up); addEventListener('pointercancel', up);
  let st = null; function stickOn(e) { st = { id: e.pointerId, x: e.clientX, y: e.clientY }; const s = $('#stick'); s.style.left = e.clientX - 64 + 'px'; s.style.bottom = innerHeight - e.clientY - 64 + 'px'; } function stickMove(e) { let x = (e.clientX - st.x) / 46, y = (e.clientY - st.y) / 46; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } In.x = x; In.y = -y; $('#stick i').style.transform = `translate(${x * 40}px,${y * 40}px)`; }
  const btn = (q, f, g) => { const b = $(q); b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); f(); }); if (g) for (const n of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(n, g); };
  btn('#ba', () => Play.attack()); btn('#bj', () => { In.jump = true; Play.jump(); }, () => In.jump = false); btn('#bm', () => In.mv = true, () => In.mv = false); btn('#bd', () => Play.dodge()); btn('#b0', () => Play.skill(0)); btn('#b1', () => Play.skill(1)); btn('#bu', () => Play.ult()); $('#bp').onclick = () => Ui.pause();
  addEventListener('resize', () => W.size());
  let last = 0, slow = 0;
  // 느린 기기: 해상도를 낮추고, 그래도 느리면 그림자를 꺼요.
  function pace(raw) { slow = Math.max(-60, slow + (raw > .03 ? 1 : -1)); if (slow <= 90) return; slow = 0; if (W.dpr > .8) W.dpr = Math.max(.75, W.dpr * .82); else if (!W.lo) { W.lo = 1; W.sun.castShadow = false; Post.low(); } else return; W.size(); }
  function loop(t) {
    requestAnimationFrame(loop); const raw = (t - last) / 1000; last = t; const dt = Math.min(.04, Math.max(.001, raw)); if (Play.on) { W.cam.clearViewOffset && W.cam.view && W.cam.view.enabled && (W.cam.clearViewOffset(), W.cam.aspect = innerWidth / innerHeight, W.cam.updateProjectionMatrix()); if (!Play.pause) W.tick(dt); Play.update(dt); W.render(); pace(raw); }
    else if (Scene.on) { Ui.scene(dt); Scene.frame(dt); W.render(); pace(raw); }
    else if (Ui.view === 'hub' || Ui.view === 'suit') { W.tick(dt); Ui.scene(dt); W.render(); } else { Ui.scene(dt); if (W.cam.view && W.cam.view.enabled) W.cam.clearViewOffset(); }
  }
  const tick = () => new Promise(r => setTimeout(r, 30)), bar = n => $('#bb').style.width = n + '%';
  (async () => {
    bar(30); try { await Promise.race([Promise.all(['"Black Han Sans"', '800 40px "Nanum Myeongjo"', '600 16px "IBM Plex Sans KR"'].map(f => document.fonts.load(f.includes('px') ? f : '60px ' + f, '두번째이름콰앙하나분식노래연습장새벽약국시국밥별빛서점'))), new Promise(r => setTimeout(r, 3000))]); } catch (e) {}
    bar(55); await tick(); try { W.init(cv); } catch (e) { $('#bt').textContent = '이 기기에서는 3D 화면을 열 수 없어요. 다른 브라우저로 열어 주세요.'; throw e; } bar(85); await tick(); Fx.init(); bar(100); Ui.hub(); requestAnimationFrame(loop); setTimeout(() => $('#boot').remove(), 250);
  })();
}
