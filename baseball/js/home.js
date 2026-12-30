// 매직넘버 — 홈 화면: 지금 할 일이 맨 위, 나머지는 작은 타일과 접은 칸
function tilesH() {
  const p = pgOf(S), l = pgLv(S), M = moList(), v = natLive(S) ? null : evNext(S), due = natLive(S) || ntDue(S), D = dmOf(S), T = (id, ic, n, sub, dot) => `<button id="${id}">${ic}<b>${n}</b><small>${sub}</small>${dot ? '<i></i>' : ''}</button>`;
  return `<div class="tls">${T('xpg', icon('pg'), '프로그램', `${l}단계`, l > p.got)}${T('xmo', icon('mo'), '모먼트', `${M.filter(m => S.mo[m.id]).length}/${M.length}`)}${T('xnt', flag(S.nat), '국제 대회', due ? '지금' : v ? v.y === S.year ? `${dMon(v.t) + 1}월 ${dNum(v.t)}일` : `${v.y}년` : '없음', due)}${T('xdm', icon('dm'), '미션', D.all ? '완료' : `${D.m.filter(a => a[2]).length}/${D.m.length}`, dmWait(S))}</div>`;
}
const foldOn = k => !!(Opt.fold && Opt.fold[k]);
const foldH = (k, t, sub, body) => { const o = foldOn(k); return `<section class="fd${o ? ' on' : ''}"><button data-fd="${k}" aria-expanded="${o}"><b>${t}</b><span>${o ? '' : sub}</span></button>${o ? `<div>${body}</div>` : ''}</section>`; };
const bindHome = () => on('[data-fd]', b => { const k = b.dataset.fd; Opt.fold = { ...Opt.fold, [k]: !foldOn(k) }; saveOpt(); Snd.tap(); hub(); if (foldOn(k)) document.querySelector(`[data-fd=${k}]`).parentNode.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); });
function sumT() { const [b, p] = myBooks(S), a = []; if (isBat(S)) a.push(b.ab ? `타율 ${f3(avg(b))}, ${b.hr}홈런` : '기록 없음'); if (isPit(S) && (S.role !== 'two' || p.outs)) a.push(p.outs ? `평균자책 ${era(p).toFixed(2)}` : '기록 없음'); return a.join(', '); }
const newsH = () => S.news.slice(0, 5).map(n => `<p class="nwi"><b>${esc(n.t)}</b><span>${esc(n.b)}</span></p>`).join('');
const homeLow = t => tilesH() + foldH('rec', t, sumT(), seasonLine()) + foldH('news', '소식', esc(S.news[0].t), newsH());
