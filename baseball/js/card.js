// 매직넘버 — 편의와 자랑: 보상 한 번에 받기, 코디 보관함, 선수 카드
/* ── 보상 한 번에 받기 ── */
const rewN = S => pgLv(S) - pgOf(S).got + dmWait(S) + achWait(S).length;
const rewBtn = () => { const n = rewN(S); return n > 1 ? `<button id="xall" class="rwa"><b>받을 보상 ${n}개</b><span>한 번에 받기</span></button>` : ''; };
async function rewAll() {
  const g0 = S.gp, c0 = S.coin, t0 = S.tp, P = pgOf(S), D = dmOf(S), pk = []; for (const x of PG.slice(P.got, pgLv(S))) PACKS[x] ? pk.push(x) : pgGive(S, x); P.got = pgLv(S);
  if (!D.in) { D.in = 1; S.coin += dmDay(D); } for (const a of D.m) if (!a[2] && a[1] >= dmDef(a[0])[3]) { a[2] = 1; S.gp += 20; } if (!D.all && D.m.every(a => a[2])) { D.all = 1; pk.push('std'); } achWait(S).forEach(a => { S.ac[a[0]] = 1; S.gp += a[6] * 10; });
  const L = [[S.gp - g0, '토큰', 10], [S.coin - c0, '코인', 1], [S.tp - t0, '특성 점수', 1]].filter(x => x[0]); save(); Snd.fanfare(); hub(); if (L.length) await msg('보상을 모두 받았어요', `<div class="rew">${L.map(x => `<span>${x[1]} <b>+${(x[0] / x[2]).toLocaleString()}</b></span>`).join('')}</div>${pk.length ? `<p>팩 ${pk.length}개도 열어 볼게요.</p>` : ''}`); for (const x of pk) await openPack(x, true);
}
/* ── 코디 보관함: 외형 세 벌을 저장해 두고 갈아입는다 ── */
const fitH = () => `<h3>코디 보관함</h3><div class="fits">${[0, 1, 2].map(i => { const f = S.ft[i]; return `<button data-ft="${i}" class="${f ? '' : 'no'}">${f ? gloveI(f) : ''}<b>코디 ${i + 1}</b><span>${f ? '눌러서 입기' : '지금 모습 저장'}</span></button>`; }).join('')}</div>`;
function bindFit() {
  on('[data-ft]', async b => { const i = +b.dataset.ft, put = t => { save(); Snd.ok(); hub(); formPreview(formNow(), team(), fkind); flash(t); }; if (S.ft[i]) { const r = await HUD.sheet(`<h2>코디 ${i + 1}</h2><p>얼굴과 장비 모양까지 한 번에 바뀌어요.</p><div class="col"><button data-r="0" class="pri">이 코디 입기</button><button data-r="1">지금 모습으로 바꿔 저장</button><button data-r="2">닫기</button></div>`); if (r === 0) { S.lk = { ...S.ft[i] }; return put(`코디 ${i + 1}로 갈아입었어요`); } if (r !== 1) return; } S.ft[i] = { ...S.lk }; put(`코디 ${i + 1}에 저장했어요`); });
}
function cleanCard(S) { const f = Array.isArray(S.ft) ? S.ft : []; S.ft = [0, 1, 2].map(i => f[i] && typeof f[i] === 'object' ? cleanForm(f[i], LOOK, LK0) : null); S.cs = CARDS[S.cs] ? S.cs : 'team'; }
/* ── 선수 카드 ── */
const CTIER = v => v >= 85 ? ['다이아', '#bff3ff', '#3aa6d8', '#0d3c66'] : v >= 75 ? ['골드', '#fff0b0', '#e0a81f', '#5a3a00'] : v >= 65 ? ['실버', '#ffffff', '#a9b6c0', '#38434c'] : ['브론즈', '#ffd9b0', '#c07a3e', '#4a2508'];
const CARDS = { team: '팀 컬러', night: '한밤', fire: '불꽃' }, CSHOT = [[[-1.7, .75, 3.6], [0, 1.12], 34], [[1.15, 1.42, 3.5], [.02, 1.2], 30], [[.35, 1.55, 2.3], [0, 1.42], 30]]; let cshot = 0;
function cardImg(style) {
  const W = 720, H = 1008, t = team(), v = ovr(S), T = CTIER(v), c = document.createElement('canvas'), x = c.getContext('2d'), me = Stage.people.me; c.width = W; c.height = H; const pit = S.role === 'sp' || S.role === 'cl', [q, l, f] = CSHOT[cshot], z = me.root.position.z, y = me.root.position.y, cam = new THREE.PerspectiveCamera(f, W / 760, .3, 700), r = Stage.r;
  cam.position.set(q[0], q[1] + y, z + q[2]); cam.lookAt(l[0], l[1] + y, z); r.setPixelRatio(1); r.setSize(W, 760, false); r.render(Stage.scene, cam); const rr = (a, b, w, h, k) => { x.beginPath(); x.roundRect(a, b, w, h, k); }, tx = (s, a, b, ft, col, al = 'left', m) => { x.font = ft; x.fillStyle = col; x.textAlign = al; x.fillText(s, a, b, m); }, HN = '"Black Han Sans","Noto Sans KR",sans-serif', NT = '"Noto Sans KR",sans-serif', C = { team: [t.c1, t.c2], night: ['#141b3c', '#6f8cff'], fire: ['#5b0f12', '#ff9a2e'] }[style], K = ink(C[0]);
  const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, T[1]); g.addColorStop(.35, T[2]); g.addColorStop(.55, T[1]); g.addColorStop(1, T[2]); rr(0, 0, W, H, 46); x.fillStyle = g; x.fill(); x.save(); rr(18, 18, W - 36, H - 36, 32); x.clip(); x.fillStyle = C[0]; x.fillRect(0, 0, W, H); x.drawImage(r.domElement, 0, 0, W, 760, 0, 0, W, 760); Stage.setQ(Stage.q); r.render(Stage.scene, Stage.cam);
  if (style !== 'team') { x.globalCompositeOperation = 'soft-light'; x.fillStyle = C[1]; x.globalAlpha = .55; x.fillRect(0, 0, W, 760); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; } let d = x.createLinearGradient(0, 520, 0, 745); d.addColorStop(0, 'rgba(0,0,0,0)'); d.addColorStop(1, C[0]); x.fillStyle = d; x.fillRect(0, 500, W, 262); x.fillStyle = C[0]; x.fillRect(0, 740, W, 300);
  x.fillStyle = C[1]; x.beginPath(); x.moveTo(0, 0); x.lineTo(236, 0); x.lineTo(166, 262); x.lineTo(0, 262); x.fill(); x.fillStyle = C[0]; x.beginPath(); x.moveTo(0, 0); x.lineTo(222, 0); x.lineTo(152, 250); x.lineTo(0, 250); x.fill(); tx(v, 106, 142, `400 104px ${HN}`, K, 'center'); tx(pit ? ROLES[S.role].n : POS[S.pos], 100, 184, `900 30px ${NT}`, K, 'center', 130); tx(T[0], 94, 224, `900 26px ${NT}`, gMix(C[1], K, .5), 'center', 120);
  rr(W - 178, 40, 136, 58, 12); x.fillStyle = C[0]; x.fill(); tx(t.ab, W - 110, 84, `400 38px ${HN}`, K, 'center', 118); tx(S.name, 46, 744, `400 84px ${HN}`, K, 'left', 500); tx(`#${S.num}`, W - 46, 744, `400 60px ${HN}`, gMix(C[1], K, .45), 'right'); tx(`${t.full}, ${S.year} 시즌`, 48, 790, `700 27px ${NT}`, K, 'left', 620);
  const A = (S.role === 'two' ? [...HIT.slice(0, 3), ...PIT.slice(0, 2)] : pit ? PIT : HIT).slice(0, 5), w = (W - 92 - (A.length - 1) * 10) / A.length; A.forEach((a, i) => { const X = 46 + i * (w + 10); rr(X, 818, w, 92, 12); x.fillStyle = K === '#fff' ? 'rgba(0,0,0,.34)' : 'rgba(255,255,255,.5)'; x.fill(); tx(rate(S, a), X + w / 2, 866, `400 44px ${HN}`, K, 'center'); tx(ATTR[a][0], X + w / 2, 897, `700 21px ${NT}`, K, 'center', w - 8); });
  const b = allB(S), p = allP(S), cup = S.awards.length, s = [isBat(S) && b.ab ? `타율 ${f3(avg(b))}  홈런 ${b.hr}` : '', isPit(S) && p.outs ? `평균자책 ${era(p).toFixed(2)}  삼진 ${p.k}` : '', cup ? `수상 ${cup}회` : ''].filter(Boolean).join('   ') || '이제 막 시작한 유망주'; tx(s, W / 2, 952, `900 26px ${NT}`, K, 'center', 620); x.restore(); return c;
}
async function cardView() {
  if (busy) return; for (;;) {
    const c = cardImg(S.cs), u = c.toDataURL('image/png'), r = await HUD.sheet(`<h2>선수 카드</h2><img class="pcard" src="${u}" alt="${esc(S.name)} 선수 카드, 종합 ${ovr(S)}"><div class="seg">${Object.entries(CARDS).map(([k, n], i) => `<button data-r="${10 + i}" class="${S.cs === k ? 'on' : ''}">${n}</button>`).join('')}</div><div class="row"><button data-r="1">다른 구도</button><button data-r="2" class="pri">저장하기</button></div><button data-r="0" class="txb">닫기</button><p class="note">사진을 길게 눌러도 저장할 수 있어요.</p>`, true);
    if (r === 1) cshot = (cshot + 1) % CSHOT.length; else if (r >= 10) S.cs = Object.keys(CARDS)[r - 10]; else if (r === 2) await cardSave(c); else break; save();
  }
}
async function cardSave(c) {
  const b = await new Promise(f => c.toBlob(f, 'image/png')), n = '매직넘버-선수카드.png'; try { const F = new File([b], n, { type: 'image/png' }); if (touch && navigator.canShare && navigator.canShare({ files: [F] })) { await navigator.share({ files: [F] }); return; } } catch (e) { if (e.name === 'AbortError') return; }
  const a = document.createElement('a'), u = URL.createObjectURL(b); a.href = u; a.download = n; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 9000); flash('카드를 저장했어요. 안 보이면 사진을 길게 눌러 주세요');
}
const cardBtn = () => '<button id="xcard" class="ntc"><span><b>선수 카드</b><small>내 선수로 카드를 만들고 저장해요</small></span></button>';
