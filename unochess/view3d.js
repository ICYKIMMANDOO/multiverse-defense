// 우노체스 3D 화면. three.js r158(MIT)을 써요. 규칙은 모르고, 받은 판을 그리고 누른 칸만 알려줘요.
const View3D = (host, onTile, canPick) => {
  const T = THREE, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let gl;
  try { gl = new T.WebGLRenderer({ antialias: true, alpha: true }); } catch { return null; }
  gl.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFSoftShadowMap;
  gl.toneMapping = T.ACESFilmicToneMapping; gl.toneMappingExposure = .95;
  host.appendChild(gl.domElement);
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(32, 1, .1, 100);

  // ---- 빛: 큰 창문이 비치는 방을 만들어 반사로 써요 ----
  {
    const room = new T.Scene(), box = (w, h, d, x, y, z, i) => {
      const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({ color: new T.Color(i, i, i) })); m.position.set(x, y, z); room.add(m);
    };
    room.background = new T.Color(.42, .4, .45);
    box(8, .2, 5, 0, 9, 0, 9); box(.2, 5, 7, -10, 4, 0, 5); box(6, 4, .2, 5, 5, 10, 3); box(40, .2, 40, 0, -6, 0, .22);
    const gen = new T.PMREMGenerator(gl); scene.environment = gen.fromScene(room, .03).texture; gen.dispose();
  }
  const sun = new T.DirectionalLight('#fff0d8', 2.3);
  sun.position.set(-4, 11, 3); sun.castShadow = true;
  Object.assign(sun.shadow.camera, { left: -7.5, right: 7.5, top: 7.5, bottom: -7.5, near: 1, far: 26 });
  sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0005; sun.shadow.normalBias = .02; sun.shadow.radius = 5;
  scene.add(sun);

  // ---- 판 ----
  const mat = (color, roughness = .4, o = {}) => new T.MeshPhysicalMaterial({ color, roughness, clearcoat: .5, clearcoatRoughness: .25, envMapIntensity: .42, ...o });
  const rounded = (w, h, r) => {
    const s = new T.Shape(), x = -w / 2, y = -h / 2;
    s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s;
  };
  const TOP = 0, frame = new T.Mesh(new T.ExtrudeGeometry(rounded(9, 9, .5), { depth: .5, bevelSize: .12, bevelThickness: .12, bevelSegments: 5, curveSegments: 10 }), mat('#2a1d36', .5, { clearcoat: 0, envMapIntensity: .3 }));
  frame.rotation.x = -Math.PI / 2; frame.position.y = -.74; frame.castShadow = frame.receiveShadow = true; scene.add(frame);
  const floor = new T.Mesh(new T.PlaneGeometry(60, 60), new T.ShadowMaterial({ opacity: .33 }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = -.87; floor.receiveShadow = true; scene.add(floor);
  const lightMat = mat('#e9c78c', .6, { clearcoat: 0, envMapIntensity: .3 }), darkMat = mat('#c8283c', .6, { clearcoat: 0, envMapIntensity: .3 }), tileGeo = new T.BoxGeometry(.985, .2, .985);
  const X = s => (s & 7) - 3.5, Z = s => (s >> 3) - 3.5;
  for (let s = 0; s < 64; s++) {
    const m = new T.Mesh(tileGeo, ((s >> 3) + s) & 1 ? darkMat : lightMat);
    m.position.set(X(s), TOP - .1, Z(s)); m.receiveShadow = true; scene.add(m);
  }

  // ---- 기물 ----
  const V = (x, y) => new T.Vector2(x, y);
  const lathe = pts => new T.LatheGeometry(new T.SplineCurve(pts.map(p => V(...p))).getPoints(56).map(p => V(Math.max(p.x, 0), p.y)), 36);
  const FOOT = [[0, 0], [.33, 0], [.37, .03], [.37, .1], [.32, .15], [.27, .19]];
  const at = (g, x, y, z, rx = 0, ry = 0, rz = 0) => (g.rotateX(rx), g.rotateY(ry), g.rotateZ(rz), g.translate(x, y, z), g);
  const ball = (r, x, y, z) => at(new T.SphereGeometry(r, 20, 14), x, y, z);
  const ringG = (r, t, y) => at(new T.TorusGeometry(r, t, 12, 36), 0, y, 0, Math.PI / 2);
  const around = (n, f) => Array.from({ length: n }, (_, i) => f(i / n * Math.PI * 2));
  const horse = () => {
    const s = new T.Shape();
    s.moveTo(-.24, 0); s.bezierCurveTo(-.25, .22, -.1, .3, -.04, .42); s.bezierCurveTo(-.14, .4, -.2, .33, -.3, .33);
    s.bezierCurveTo(-.41, .33, -.42, .46, -.35, .52); s.bezierCurveTo(-.24, .62, -.2, .68, -.14, .78); s.lineTo(-.13, .95); s.lineTo(-.01, .85);
    s.bezierCurveTo(.25, .82, .33, .5, .27, .27); s.bezierCurveTo(.25, .16, .25, .1, .26, 0); s.closePath();
    const g = new T.ExtrudeGeometry(s, { depth: .16, bevelSize: .055, bevelThickness: .07, bevelSegments: 6, curveSegments: 14 });
    return at(g, 0, .16, -.08);
  };
  // [모양들, 눈 높이, 눈이 붙는 반지름, 키]
  const SHAPE = [null,
    [[lathe([...FOOT, [.15, .32], [.12, .44], [.2, .475], [.2, .5], [.1, .52], [0, .52]]), ball(.2, 0, .66, 0)], .69, .185, .86],
    [[lathe([...FOOT, [.24, .22], [0, .22]]), horse()], .84, 0, 1.18],
    [[lathe([...FOOT, [.15, .36], [.12, .56], [.21, .6], [.21, .63], [.13, .66], [.2, .78], [.17, .92], [.07, 1.05], [0, 1.08]]), ball(.065, 0, 1.12, 0)], .8, .185, 1.18],
    [[lathe([...FOOT, [.22, .34], [.2, .58], [.27, .66], [.28, .72], [.28, .8], [.2, .8], [0, .78]]), ...around(6, a => at(new T.BoxGeometry(.15, .15, .1), Math.sin(a) * .225, .86, Math.cos(a) * .225, 0, a))], .5, .2, .95],
    [[lathe([...FOOT, [.17, .4], [.13, .68], [.23, .73], [.23, .77], [.14, .81], [.19, .95], [.27, 1.12], [.2, 1.12], [0, 1.08]]), ball(.09, 0, 1.18, 0), ...around(8, a => ball(.052, Math.sin(a) * .25, 1.15, Math.cos(a) * .25))], .95, .185, 1.3],
    [[lathe([...FOOT, [.18, .42], [.15, .72], [.25, .77], [.25, .81], [.16, .85], [.2, 1], [.26, 1.16], [.2, 1.22], [.06, 1.27], [0, 1.27]]), ringG(.255, .028, 1.16), at(new T.BoxGeometry(.075, .27, .075), 0, 1.4, 0), at(new T.BoxGeometry(.21, .075, .075), 0, 1.42, 0)], 1, .2, 1.54]];
  const skin = [mat('#fffaf0', .32), mat('#3a2850', .28)], eyeW = mat('#ffffff', .2), eyeB = mat('#1b1222', .15), eyeG = new T.SphereGeometry(.043, 14, 10), pupG = new T.SphereGeometry(.026, 12, 8);
  function build(t, c) {
    const g = new T.Group(), body = new T.Group(), [parts, ey, er, tall] = SHAPE[t];
    for (const p of parts) { const m = new T.Mesh(p, skin[c]); m.castShadow = m.receiveShadow = true; body.add(m); }
    g.add(body); body.scale.setScalar(1.14);
    const eye = (x, y, z, dx, dz) => { const a = new T.Mesh(eyeG, eyeW), b = new T.Mesh(pupG, eyeB); a.position.set(x, y, z); b.position.set(x + dx, y, z + dz); body.add(a, b); };
    // 눈은 앞(상대 쪽)을 봐요
    if (t === 2) { eye(-.13, ey, .13, -.008, .03); eye(-.13, ey, -.13, -.008, -.03); g.rotation.y = -Math.PI / 2 + (c ? 1.05 : -1.05) + (c ? Math.PI : 0); }
    else { for (const a of [-.42, .42]) eye(Math.sin(a) * er, ey, -Math.cos(a) * er, Math.sin(a) * .028, -Math.cos(a) * .028); g.rotation.y = c ? Math.PI : 0; }
    // 누르기 쉽도록 보이지 않는 기둥을 둬요
    const hit = new T.Mesh(new T.CylinderGeometry(.24, .34, tall, 10), new T.MeshBasicMaterial()); hit.position.y = tall / 2; hit.visible = false; body.add(hit); g.userData.hit = hit;
    return g;
  }

  // ---- 표시 ----
  const marks = new T.Group(); scene.add(marks);
  const flat = (color, opacity) => new T.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, toneMapped: false });
  const M = { last: flat('#ffc814', .5), sel: flat('#ff8a14', .85), risk: flat('#ff3fd2', .85), can: flat('#241c2c', .72), hit: flat('#241c2c', .9), focus: flat('#ffffff', .95) };
  const plane = new T.PlaneGeometry(.985, .985).rotateX(-Math.PI / 2), dot = new T.CircleGeometry(.16, 28).rotateX(-Math.PI / 2), ringM = new T.RingGeometry(.39, .475, 40).rotateX(-Math.PI / 2);
  const sqr = new T.RingGeometry(.6, .69, 4, 1, Math.PI / 4).rotateX(-Math.PI / 2);
  let focus = -1, list = [];
  function mark(m = list) {
    list = m; marks.clear();
    const put = (k, s, geo, y) => { const o = new T.Mesh(geo, M[k]); o.position.set(X(s), TOP + y, Z(s)); o.renderOrder = y * 1000; marks.add(o); };
    for (const [k, s] of m) put(k, s, k === 'can' ? dot : k === 'hit' ? ringM : plane, { last: .004, risk: .006, sel: .008, can: .012, hit: .012 }[k]);
    if (focus >= 0) put('focus', focus, sqr, .014);
    wake();
  }

  // ---- 움직임 ----
  const tweens = new Set(), ease = k => 1 - (1 - k) ** 3;
  function tween(ms, f, done) {
    const o = { t0: performance.now(), ms: calm ? 1 : ms, f, done }; tweens.add(o); wake(); return o;
  }
  let raf = 0;
  function wake() { if (!raf) raf = requestAnimationFrame(tick); }
  function tick() {
    raf = 0; const now = performance.now();
    for (const o of [...tweens]) { const k = Math.max(0, Math.min(1, (now - o.t0) / o.ms)); o.f(k); if (k >= 1) { tweens.delete(o); o.done && o.done(); } }
    place(); gl.render(scene, cam);
    if (tweens.size) wake();
  }

  let board = Array(64).fill(0), objs = Array(64).fill(null);
  const kind = p => p & 15; // 종류와 색
  function glide(o, s, hop) {
    o.userData.tw && tweens.delete(o.userData.tw);
    const a = o.position.clone(), x = X(s), z = Z(s), up = hop ? .9 : .22;
    o.userData.tw = tween(hop ? 420 : 330, k => { const e = ease(k); o.position.set(a.x + (x - a.x) * e, a.y * (1 - e) + Math.sin(k * Math.PI) * up, a.z + (z - a.z) * e); });
  }
  function dropIn(o, s, wait = 0) {
    o.position.set(X(s), 5, Z(s)); o.scale.setScalar(.001);
    const go = () => o.userData.tw = tween(460, k => { const e = k < .7 ? (k / .7) ** 2 : 1; o.scale.setScalar(Math.min(1, k * 4) || .001); o.position.y = 5 * (1 - e) + (k > .7 ? Math.sin((k - .7) / .3 * Math.PI) * .16 : 0); });
    wait && !calm ? setTimeout(go, wait) : go();
  }
  function popOut(o) {
    o.userData.tw && tweens.delete(o.userData.tw);
    const a = o.position.clone(), r = o.rotation.y, dir = a.x < 0 ? -1 : 1;
    tween(520, k => { o.position.set(a.x + dir * k * 1.6, a.y + Math.sin(k * 2.4) * 1.7, a.z); o.rotation.y = r + k * 7; o.rotation.z = -dir * k * 2; o.scale.setScalar(Math.max(.001, 1 - k * k)); }, () => scene.remove(o));
  }
  // 지난 판과 비교해서 움직인 기물, 잡힌 기물, 되살아난 기물을 찾아 움직여요
  function sync(b) {
    const gone = [], came = [];
    for (let s = 0; s < 64; s++) if (kind(b[s]) !== kind(board[s])) { if (board[s]) gone.push(s); if (b[s]) came.push(s); }
    if (came.length > 12) { // 새 판
      objs.forEach(o => o && scene.remove(o));
      objs = b.map((p, s) => { if (!p) return null; const o = build(p & 7, (p >> 3) & 1); scene.add(o); dropIn(o, s, ((s & 7) + (s >> 3)) * 28); return o; });
    } else {
      const old = objs.slice(), next = objs.slice();
      gone.forEach(s => next[s] = null);
      for (const t of came) {
        const c = b[t] & 8, same = gone.findIndex(s => kind(board[s]) === kind(b[t]));
        const alt = same >= 0 ? same : gone.findIndex(s => (board[s] & 8) === c && [1, 5].includes(board[s] & 7) && [1, 5].includes(b[t] & 7) && Math.abs((s & 7) - (t & 7)) < 2 && Math.abs((s >> 3) - (t >> 3)) === 1);
        if (alt >= 0) {
          const s = gone.splice(alt, 1)[0]; let o = old[s];
          if (same < 0) { const q = build(b[t] & 7, c >> 3); q.position.copy(o.position); scene.remove(o); scene.add(q); o = q; } // 승격
          next[t] = o; glide(o, t, (b[t] & 7) === 2);
        } else { const o = build(b[t] & 7, c >> 3); scene.add(o); dropIn(o, t); next[t] = o; }
      }
      gone.forEach(s => old[s] && setTimeout(() => popOut(old[s]), calm ? 0 : 170));
      objs = next;
    }
    board = b.slice(); wake();
  }

  // ---- 뽑은 카드가 판 위로 날아와 뒤집혀요 ----
  const paint = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };
  const oval = (x, fill) => { x.save(); x.translate(128, 192); x.rotate(.42); x.beginPath(); x.ellipse(0, 0, 92, 150, 0, 0, 7); x.fillStyle = fill; x.fill(); x.restore(); };
  function cardMesh(text, color, colors) {
    const side = f => new T.MeshStandardMaterial({ map: paint(256, 384, x => { x.fillStyle = '#fff'; x.fillRect(0, 0, 256, 384); f(x); }), roughness: .45, envMapIntensity: .5 });
    const bg = (x, c) => { x.fillStyle = c; x.beginPath(); x.roundRect ? x.roundRect(18, 18, 220, 348, 24) : x.rect(18, 18, 220, 348); x.fill(); };
    const front = side(x => {
      bg(x, color); oval(x, '#fff'); x.fillStyle = color === colors[3] ? '#8a5b00' : color; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.font = `${text.length > 2 ? 82 : text.length > 1 ? 140 : 200}px "Do Hyeon",sans-serif`; x.fillText(text, 128, 198);
    });
    const rear = side(x => {
      bg(x, colors[4]); x.save(); x.beginPath(); x.translate(128, 192); x.rotate(.42); x.ellipse(0, 0, 92, 150, 0, 0, 7); x.clip();
      colors.slice(0, 4).forEach((c, i) => { x.fillStyle = c; x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, 200, i * Math.PI / 2, (i + 1) * Math.PI / 2); x.fill(); }); x.restore();
    });
    const geo = new T.ExtrudeGeometry(rounded(2, 3, .24), { depth: .03, bevelEnabled: false, curveSegments: 8 }), g = new T.Group();
    const edge = new T.Mesh(geo, mat('#fff')); edge.position.z = -.015; edge.castShadow = true;
    const face = new T.ShapeGeometry(rounded(2, 3, .24), 8), uv = face.attributes.uv, ps = face.attributes.position;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, ps.getX(i) / 2 + .5, ps.getY(i) / 3 + .5);
    const a = new T.Mesh(face, front), b = new T.Mesh(face, rear); a.position.z = .018; b.position.z = -.018; b.rotation.y = Math.PI;
    g.add(edge, a, b); return g;
  }
  let shown = null;
  function showCard(text, color, colors) {
    if (calm) return;
    if (shown) { scene.remove(shown); shown = null; }
    const g = shown = cardMesh(text, color, colors); scene.add(g);
    const q = new T.Quaternion(), spin = new T.Quaternion(), up = new T.Vector3(0, 1, 0), dir = new T.Vector3(), low = new T.Vector3();
    tween(1150, k => {
      const a = ease(Math.min(1, k / .42)), out = Math.max(0, (k - .78) / .22);
      cam.getWorldDirection(dir); low.set(0, -1, 0).applyQuaternion(cam.quaternion);
      g.position.set(0, 1.6, 0).addScaledVector(dir, -3).addScaledVector(low, (1 - a) * 6 + out * out * 7);
      q.copy(cam.quaternion); spin.setFromAxisAngle(up, (1 - a) * Math.PI * 1.5 + Math.sin(k * 6) * .08); g.quaternion.copy(q).multiply(spin);
      g.scale.setScalar(.75 + a * .35 - out * .5);
    }, () => { scene.remove(g); if (shown === g) shown = null; });
  }

  // ---- 카메라 ----
  const HOME = .98, FLAT = 1.5;
  let yaw = 0, side = 0, turn = 0, pitch = HOME, w = 1, h = 1, dist = 14;
  const corner = [], mid = new T.Vector3(0, .1, 0), tmp = new T.Vector3();
  for (const x of [-4.65, 4.65]) for (const z of [-4.65, 4.65]) corner.push(new T.Vector3(x, -.8, z), new T.Vector3(x * .86, 1.5, z * .86));
  function aim(d, a = yaw + turn) {
    cam.position.set(Math.sin(a) * Math.cos(pitch), Math.sin(pitch), Math.cos(a) * Math.cos(pitch)).multiplyScalar(d).add(mid);
    cam.lookAt(mid); cam.updateMatrixWorld();
  }
  function fit() { // 판이 화면에 꽉 차는 거리와 중심을 찾아요
    cam.aspect = w / h; cam.clearViewOffset(); cam.updateProjectionMatrix();
    const box = d => { aim(d, (side ? Math.PI : 0) + turn); let l = 9, r = -9, b = 9, t = -9; for (const c of corner) { tmp.copy(c).project(cam); l = Math.min(l, tmp.x); r = Math.max(r, tmp.x); b = Math.min(b, tmp.y); t = Math.max(t, tmp.y); } return [l, r, b, t]; };
    let lo = 8, hi = 60;
    for (let i = 0; i < 22; i++) { const d = (lo + hi) / 2, [l, r, b, t] = box(d); (r - l > 1.9 || t - b > 1.92) ? lo = d : hi = d; }
    dist = hi; const [, , b, t] = box(dist);
    cam.setViewOffset(w, h, 0, -(b + t) / 4 * h, w, h);
  }
  const place = () => aim(dist);
  function resize() {
    const r = host.getBoundingClientRect(); if (!r.width || !r.height) return;
    w = r.width; h = r.height; gl.setSize(w, h, false); fit(); wake();
  }
  new ResizeObserver(resize).observe(host);
  function look(v, now) { // v: 앞쪽에 둘 색
    if (v === side && !now) return;
    side = v; const a = yaw, to = v ? Math.PI : 0;
    if (now) { yaw = to; fit(); wake(); return; }
    const t0 = turn; tween(1000, k => { const e = k * k * (3 - 2 * k); yaw = a + (to - a) * e; turn = t0 * (1 - e); fit(); }, () => { fit(); wake(); });
  }
  function tilt(top) {
    const a = pitch, t = turn, to = top ? FLAT : HOME;
    tween(450, k => { pitch = a + (to - a) * ease(k); turn = t * (1 - ease(k)); fit(); });
  }

  // ---- 누르기와 끌어서 돌리기 ----
  const ray = new T.Raycaster(), ground = new T.Plane(new T.Vector3(0, 1, 0), 0), el = gl.domElement;
  function pickAt(e) {
    const r = el.getBoundingClientRect();
    ray.setFromCamera(V((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), cam);
    const p = ray.ray.intersectPlane(ground, tmp), f = p ? Math.floor(p.x + 4) : -1, z = p ? Math.floor(p.z + 4) : -1;
    const tile = f >= 0 && f < 8 && z >= 0 && z < 8 ? z * 8 + f : -1;
    // 기물끼리 겹쳐 보일 수 있어서, 손끝에 걸린 기물과 칸을 모두 모아요
    const found = [];
    objs.forEach((o, s) => { if (!o) return; o.updateMatrixWorld(); const m = o.userData.hit; m.visible = true; const x = ray.intersectObject(m, false)[0]; m.visible = false; if (x) found.push([x.distance, s]); });
    const all = found.sort((x, y) => x[0] - y[0]).map(x => x[1]);
    if (tile >= 0 && !all.includes(tile)) all.push(tile);
    // 갈 수 있는 칸, 움직일 수 있는 기물, 맨 앞에 보이는 것 순서로 골라요
    const goal = list.filter(([k]) => k === 'can' || k === 'hit').map(x => x[1]);
    if (goal.includes(tile)) return tile;
    const to = all.find(s => goal.includes(s)); if (to !== undefined) return to;
    const far = s => { tmp.set(X(s), .4, Z(s)).project(cam); return Math.hypot((tmp.x + 1) / 2 * r.width - (e.clientX - r.left), (1 - tmp.y) / 2 * r.height - (e.clientY - r.top)); };
    const mine = all.filter(canPick).map(s => [far(s), s]).sort((x, y) => x[0] - y[0]);
    return mine.length ? mine[0][1] : all.length ? all[0] : -1;
  }
  let down = null;
  el.style.touchAction = 'none';
  el.onpointerdown = e => { if (!e.isPrimary) return; down = { x: e.clientX, y: e.clientY, t: turn, p: pitch, drag: false }; el.setPointerCapture(e.pointerId); };
  el.onpointermove = e => {
    if (!down) { if (e.pointerType === 'mouse') el.style.cursor = pickAt(e) >= 0 ? 'pointer' : 'grab'; return; }
    const dx = e.clientX - down.x, dy = e.clientY - down.y;
    if (!down.drag && Math.hypot(dx, dy) < 12) return;
    down.drag = true; el.style.cursor = 'grabbing';
    turn = down.t - dx / w * 3; pitch = Math.max(.5, Math.min(FLAT, down.p + dy / h * 1.6)); fit(); wake();
  };
  el.onpointerup = e => { const d = down; down = null; if (d && !d.drag) { const s = pickAt(e); if (s >= 0) onTile(s); } };
  el.onpointercancel = () => down = null;

  function tint(css) { // 어두운 칸을 카드 색에 맞춰요
    const a = darkMat.color.clone(), b = new T.Color(css).lerp(new T.Color('#1a1020'), .22);
    tween(380, k => darkMat.color.copy(a).lerp(b, k));
  }
  // 칸의 화면 위치 (자동 검사용)
  const where = s => { aim(dist); tmp.set(X(s), 0, Z(s)).project(cam); const r = el.getBoundingClientRect(); return [r.left + (tmp.x + 1) / 2 * r.width, r.top + (1 - tmp.y) / 2 * r.height]; };
  return { sync, mark, look, tilt, tint, showCard, where, focus: s => { focus = s; mark(); } };
};
