// 우노체스 규칙과 컴퓨터 상대. 화면 코드는 index.html에 있어요.
// 칸 번호: 0~63 (0 = 맨 위 왼쪽 a8, 63 = 맨 아래 오른쪽 h1). 흰색은 위로, 검은색은 아래로 가요.
// 기물 숫자: 종류(1폰 2나이트 3비숍 4룩 5퀸 6킹) + 색(검은색 8) + 움직인 적 있음(16) + 승격한 폰(32)
const UC = (() => {
  const P = 1, N = 2, B = 3, R = 4, Q = 5, K = 6, MOVED = 16, PROMO = 32;
  const VAL = [0, 1, 3, 3.2, 5, 9, 0];
  const type = p => p & 7, color = p => (p >> 3) & 1;
  const DIAG = [[1, 1], [1, -1], [-1, 1], [-1, -1]], ORTH = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const HOP = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]];
  const DIRS = { [B]: DIAG, [R]: ORTH, [Q]: [...DIAG, ...ORTH], [K]: [...DIAG, ...ORTH], [N]: HOP };

  function shuffle(a) {
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  // 숫자 1~9 두 장씩, +2 · 스킵 · 리버스 두 장씩을 네 가지 색으로, 그리고 +4 네 장: 모두 100장
  function newDeck() {
    const d = [];
    for (let c = 0; c < 4; c++) for (let k = 0; k < 2; k++) {
      for (let n = 1; n <= 9; n++) d.push({ k: 'num', n, c });
      d.push({ k: 'plus', n: 2, c }, { k: 'skip', c }, { k: 'rev', c });
    }
    for (let i = 0; i < 4; i++) d.push({ k: 'plus', n: 4, c: 4 });
    return shuffle(d);
  }
  function startBoard() {
    const b = Array(64).fill(0), back = [R, N, B, Q, K, B, N, R];
    for (let f = 0; f < 8; f++) { b[f] = back[f] + 8; b[8 + f] = P + 8; b[48 + f] = P; b[56 + f] = back[f]; }
    return b;
  }
  // side[플레이어] = 지금 맡은 색 (0 흰색, 1 검은색)
  function newGame({ first = 0, long = false } = {}) {
    return { b: startBoard(), dead: [[], []], side: first ? [1, 0] : [0, 1], turn: first, deck: newDeck(), disc: [],
      card: null, left: 0, used: 0, ready: [false, false], long, phase: 'draw', win: null, turns: 0 };
  }

  // 한 기물이 갈 수 있는 칸. king이 false면 킹은 잡을 수 없어요.
  function movesFrom(b, s, king = true) {
    const p = b[s], out = [];
    if (!p) return out;
    const t = type(p), c = color(p), r = s >> 3, f = s & 7;
    const hit = q => b[q] && color(b[q]) !== c && (king || type(b[q]) !== K);
    if (t === P) {
      const d = c ? 1 : -1, r1 = r + d;
      if (r1 < 0 || r1 > 7) return out;
      if (!b[r1 * 8 + f]) {
        out.push(r1 * 8 + f);
        if (r === (c ? 1 : 6) && !b[(r1 + d) * 8 + f]) out.push((r1 + d) * 8 + f);
      }
      if (f > 0 && hit(r1 * 8 + f - 1)) out.push(r1 * 8 + f - 1);
      if (f < 7 && hit(r1 * 8 + f + 1)) out.push(r1 * 8 + f + 1);
      return out;
    }
    const slide = t === B || t === R || t === Q;
    for (const [dr, df] of DIRS[t]) {
      let y = r + dr, x = f + df;
      while (y >= 0 && y < 8 && x >= 0 && x < 8) {
        const q = y * 8 + x;
        if (!b[q]) out.push(q);
        else { if (hit(q)) out.push(q); break; }
        if (!slide) break;
        y += dr; x += df;
      }
    }
    if (t === K && !(p & MOVED) && s === (c ? 4 : 60)) {
      const rook = q => type(b[q]) === R && color(b[q]) === c && !(b[q] & MOVED);
      if (!b[s + 1] && !b[s + 2] && rook(s + 3)) out.push(s + 2);
      if (!b[s - 1] && !b[s - 2] && !b[s - 3] && rook(s - 4)) out.push(s - 2);
    }
    return out;
  }
  function allMoves(b, c, king = true) {
    const out = [];
    for (let s = 0; s < 64; s++) if (b[s] && color(b[s]) === c) for (const t of movesFrom(b, s, king)) out.push([s, t]);
    return out;
  }
  // 판을 직접 바꾸고, 잡힌 기물을 돌려줘요.
  function push(b, s, t) {
    let p = b[s]; const got = b[t], c = color(p);
    if (type(p) === K && Math.abs(t - s) === 2 && !(p & MOVED)) {
      const a = t > s ? s + 3 : s - 4, z = t > s ? s + 1 : s - 1;
      b[z] = b[a] | MOVED; b[a] = 0;
    }
    if (type(p) === P && (t >> 3) === (c ? 7 : 0)) p = Q + c * 8 + PROMO;
    b[t] = p | MOVED; b[s] = 0;
    return got;
  }

  const mySide = g => g.side[g.turn];
  // 지금 킹을 잡아도 되는지: 각자 처음 움직이는 턴에는 안 되고, 긴 판에서는 그 턴의 첫 이동으로만 돼요.
  const kingOpen = g => g.ready[g.turn] && !(g.long && g.used > 0);
  const legal = (g, s) => g.phase === 'move' && g.b[s] && color(g.b[s]) === mySide(g) ? movesFrom(g.b, s, kingOpen(g)) : [];

  function draw(g) {
    if (g.phase !== 'draw') return null;
    if (!g.deck.length) { g.deck = shuffle(g.disc); g.disc = []; }
    const card = g.card = g.deck.pop();
    g.disc.push(card); g.used = 0; g.left = 0;
    if (card.k === 'num') { g.phase = 'move'; g.left = card.n; }
    else if (card.k === 'plus') { g.left = Math.min(card.n, g.dead[mySide(g)].length); g.phase = g.left ? 'revive' : 'pass'; }
    else { g.phase = 'pass'; if (card.k === 'rev') g.side.reverse(); }
    return card;
  }
  function move(g, s, t) {
    if (!legal(g, s).includes(t)) return false;
    const got = push(g.b, s, t);
    g.left--; g.used++;
    if (got) {
      if (type(got) === K) { g.phase = 'over'; g.win = g.turn; return true; }
      g.dead[color(got)].push(got & PROMO ? P : type(got));
    }
    return true;
  }
  // 되살릴 수 있는 칸: 내 진영 맨 뒤 두 줄의 빈칸. 두 줄이 꽉 찼으면 빈칸이 나올 때까지 한 줄씩 앞으로 넓혀요.
  function homes(g) {
    const c = mySide(g), out = [];
    for (let k = 0; k < 8 && (k < 2 || !out.length); k++)
      for (let f = 0; f < 8; f++) { const i = (c ? k : 7 - k) * 8 + f; if (!g.b[i]) out.push(i); }
    return out;
  }
  function revive(g, t, s) {
    const c = mySide(g), i = g.dead[c].indexOf(t);
    if (g.phase !== 'revive' || i < 0 || !homes(g).includes(s)) return false;
    g.dead[c].splice(i, 1);
    g.b[s] = t + c * 8 + MOVED;
    g.left--; g.used++;
    return true;
  }
  function endTurn(g) {
    if (g.phase === 'over') return;
    if (g.phase === 'move') g.ready[g.turn] = true;
    g.turn = 1 - g.turn; g.phase = 'draw'; g.left = 0; g.used = 0; g.turns++;
  }

  // ---- 컴퓨터 ----
  // 기물 하나가 혼자 움직여 상대 킹을 잡는 가장 짧은 길
  function route(b, s, max) {
    const p = b[s], c = color(p), prev = new Int8Array(64).fill(-1), save = b[s];
    let line = [s], res = null; prev[s] = s; b[s] = 0;
    for (let d = 1; d <= max && line.length && !res; d++) {
      const next = [];
      for (const a of line) {
        const old = b[a]; b[a] = p | MOVED;
        const ms = movesFrom(b, a); b[a] = old;
        for (const t of ms) {
          if (b[t] && type(b[t]) === K) { res = [[a, t]]; let x = a; while (x !== s) { res.unshift([prev[x], x]); x = prev[x]; } break; }
          if (prev[t] < 0) { prev[t] = a; if (!(type(p) === P && (t >> 3) === (c ? 7 : 0))) next.push(t); }
        }
        if (res) break;
      }
      line = next;
    }
    b[s] = save;
    return res;
  }
  function kill(b, c, n) {
    let best = null;
    for (let s = 0; s < 64; s++) if (b[s] && color(b[s]) === c) {
      const r = route(b, s, best ? best.length - 1 : n);
      if (r) { best = r; if (r.length === 1) break; }
    }
    return best;
  }
  const chance = d => d > 9 ? 0 : 0.72 * (10 - d) / 9; // d번 이상 움직일 카드가 나올 확률
  function score(b, c, long) {
    let v = 0;
    for (let s = 0; s < 64; s++) {
      const p = b[s]; if (!p) continue;
      const t = type(p), k = color(p), r = s >> 3, f = s & 7, mid = 3.5 - Math.max(Math.abs(r - 3.5), Math.abs(f - 3.5));
      let x = VAL[t] + (t === N || t === B ? mid * 0.12 : t === P ? (k ? r - 1 : 6 - r) * 0.06 + mid * 0.05 : t === K ? -mid * 0.15 : 0);
      v += k === c ? x : -x;
    }
    const reach = long ? 1 : 9;
    const them = kill(b, 1 - c, reach), me = kill(b, c, reach);
    if (them) v -= 60 * chance(them.length);
    if (me) v += (long ? 4 : 22) * chance(me.length);
    let sum = 0; const seen = new Set();
    for (const [, t] of allMoves(b, 1 - c)) if (b[t] && !seen.has(t)) { seen.add(t); sum += VAL[type(b[t])]; }
    return v - sum * 0.3;
  }
  // 이번 숫자만큼 어떻게 움직일지 정해서 [[출발, 도착], ...]으로 돌려줘요. level: 0 쉬움, 1 보통, 2 어려움
  function plan(g, level) {
    const c = mySide(g), n = g.left, long = g.long;
    if (kingOpen(g)) {
      const reach = long ? 1 : level === 0 ? Math.min(n, 2) : n;
      const k = kill(g.b, c, reach);
      if (k) return k;
      if (level === 2 && !long && n > 1) for (const [s, t] of allMoves(g.b, c, false)) {
        const b = g.b.slice(); push(b, s, t);
        const k2 = kill(b, c, n - 1);
        if (k2) return [[s, t], ...k2];
      }
    }
    const width = [1, 3, 8][level], noise = [3, 0.6, 0][level];
    const val = b => score(b, c, long) + (Math.random() - 0.5) * noise;
    let line = [{ b: g.b, path: [], v: val(g.b) }], best = null;
    for (let d = 0; d < n; d++) {
      const next = new Map();
      for (const x of line) for (const [s, t] of allMoves(x.b, c, false)) {
        const b = x.b.slice(); push(b, s, t);
        const key = b.join();
        if (!next.has(key)) next.set(key, { b, path: [...x.path, [s, t]], v: val(b) });
      }
      if (!next.size) break;
      line = [...next.values()].sort((p, q) => q.v - p.v).slice(0, width);
      if (!best || line[0].v > best.v + 0.01) best = line[0];
    }
    return best ? best.path : [];
  }
  function planRevive(g, level) {
    const c = mySide(g), t = Math.max(...g.dead[c]);
    let best = null;
    for (const s of homes(g)) {
      const b = g.b.slice(); b[s] = t + c * 8 + MOVED;
      const v = score(b, c, g.long) + Math.random() * (level ? 0.1 : 3);
      if (!best || v > best.v) best = { t, s, v };
    }
    return best && [best.t, best.s];
  }
  return { newGame, draw, move, revive, endTurn, legal, homes, plan, planRevive, kingOpen, mySide, type, color, K, movesFrom, push, startBoard, kill };
})();
if (typeof module !== 'undefined') module.exports = UC;
