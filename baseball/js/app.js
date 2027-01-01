// 매직넘버 — 앱으로 깔기: 설치 버튼과 기기별 안내, 인터넷 없이 열기, 앱에서 뒤로 가기
const App = (() => {
  const web = /^https?:$/.test(location.protocol) && (/\.github\.io$/.test(location.hostname) || location.hostname === 'localhost') && window.top === window, U = navigator.userAgent;
  const inApp = ['standalone', 'fullscreen', 'minimal-ui'].some(m => matchMedia(`(display-mode:${m})`).matches) && !document.fullscreenElement || navigator.standalone === true;
  const ios = /iPhone|iPad|iPod/.test(U) || /Macintosh/.test(U) && navigator.maxTouchPoints > 1, and = /Android/.test(U), box = /KAKAOTALK|NAVER\(|Instagram|FBAN|FBAV|Line\/|DaumApps|; wv\)/i.test(U);
  let ask = null, done = false;
  addEventListener('beforeinstallprompt', e => { if (!web) return; e.preventDefault(); ask = e; });
  addEventListener('appinstalled', () => { ask = null; done = true; const b = $('t-app'); if (b) b.remove(); });
  const steps = () => box ? ['오른쪽 위나 아래의 메뉴 버튼을 눌러요', `"다른 브라우저로 열기"를 눌러 ${ios ? 'Safari' : 'Chrome'}에서 이 게임을 열어요`, '첫 화면에서 "앱으로 깔기"를 다시 눌러요']
    : ios ? ['브라우저의 공유 버튼(네모에서 위로 나가는 화살표)을 눌러요', '목록을 내려 "홈 화면에 추가"를 눌러요', '오른쪽 위 "추가"를 누르면 끝이에요']
    : /SamsungBrowser/.test(U) ? ['아래쪽 메뉴 버튼(줄 세 개)을 눌러요', '"현재 페이지 추가"에서 "홈 화면"을 골라요', '"추가"를 누르면 끝이에요']
    : and ? ['오른쪽 위 메뉴 버튼(점 세 개)을 눌러요', '"홈 화면에 추가"나 "앱 설치"를 눌러요', '"설치"를 누르면 끝이에요']
    : /Macintosh/.test(U) && !/Chrome|Firefox/.test(U) ? ['화면 맨 위 메뉴에서 "파일"을 눌러요', '"Dock에 추가"를 눌러요'] : ['Chrome이나 Edge에서 이 게임을 열어요', '주소창 오른쪽 끝의 설치 버튼을 눌러요', '"설치"를 누르면 끝이에요'];
  async function go() {
    if (ask) { const e = ask; ask = null; try { e.prompt(); const r = await e.userChoice; if (r.outcome === 'accepted') { done = true; const b = $('t-app'); if (b) b.remove(); } return; } catch {} }
    const A = ios && !box ? slots().map((s, i) => [s, i]).filter(x => x[0]) : [];
    const r = await HUD.sheet(`<h2>앱으로 깔기</h2><p>홈 화면 아이콘으로 바로 열고, 한 번 열어 둔 뒤에는 인터넷이 없어도 할 수 있어요.</p><ol class="aps">${steps().map(x => `<li>${x}</li>`).join('')}</ol>${A.length ? `<p class="note">아이폰과 아이패드에서는 앱의 기록이 따로 저장돼요. 키우던 선수는 코드를 복사한 뒤, 앱 첫 화면의 "기기 옮기기"에 붙여 넣으세요.</p>` : ''}<div class="col">${A.map(([s, i]) => `<button data-r="${i + 1}">${esc(s.name)} 코드 보기</button>`).join('')}<button data-r="0" class="pri">확인</button></div>`);
    if (r) codeSheet(slots()[r - 1]);
  }
  // 글꼴은 첫 방문 때 이미 받아 둔 것이라 따로 저장해 둔다
  async function keep() { try { await navigator.serviceWorker.ready; const c = await caches.open('magicnumber-v1'); for (const e of performance.getEntriesByType('resource')) if (e.name.startsWith('https://fonts.gstatic.com/') && !await c.match(e.name)) await c.add(e.name); } catch {} }
  if (web && 'serviceWorker' in navigator) addEventListener('load', () => setTimeout(() => { navigator.serviceWorker.register('sw.js').then(keep).catch(() => {}); }, 2500));
  // 전화를 받거나 다른 앱으로 가면 경기를 멈추고 소리를 끈다
  document.addEventListener('visibilitychange', () => { const c = Snd.ctx; if (document.hidden) { if (HUD.m) HUD.pause(); if (c) c.suspend().catch(() => {}); } else if (c) c.resume().catch(() => {}); });
  if (web && inApp) {
    try { navigator.storage.persist().catch(() => {}); } catch {}
    if (and) { // 앱에서 뒤로 가기를 잘못 눌러 경기가 사라지지 않게 한다
      const arm = () => history.pushState({ app: 1 }, ''); addEventListener('pointerdown', arm, { once: true });
      addEventListener('popstate', () => {
        if (HUD.m) { arm(); HUD.pause(); return; }
        const p = document.createElement('div'); p.className = 'apb'; p.setAttribute('role', 'status'); p.textContent = '한 번 더 누르면 게임을 나가요'; document.body.append(p);
        setTimeout(() => { p.remove(); arm(); }, 2200);
      });
    }
  }
  return { go, btn: () => web && !inApp && !done ? '<button id="t-app">앱으로 깔기</button>' : '' };
})();
