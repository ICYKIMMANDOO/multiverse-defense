// 매직넘버 — 국가 대항전: 나라 고르기, 조별 리그, 토너먼트, 시상식
/* ── 참가국 ── str: 전력 보정, k: 이름 묶음, sk: 피부색 범위 */
const NT = (id, n, ab, c1, c2, str, k, sk, d, park = [99, 122, 99, 3]) => { NATION[id] = Object.assign(T(id, n, '', ab, c1, c2, park), { full: n, str, k, sk, d, nat: 1 }); };
NT('kor', '대한민국', 'KOR', '#0b2d6b', '#cd2e3a', 5, 'kor', [.05, .15], '끈질긴 승부 근성과 빠른 발');
NT('jpn', '일본', 'JPN', '#1a2a4f', '#bc002d', 7, 'jpn', [.05, .15], '정교한 제구와 탄탄한 수비', [100, 122, 100, 4]);
NT('usa', '미국', 'USA', '#14264d', '#b31942', 7, 'eng', [0, 1], '힘으로 누르는 장타 군단', [101, 123, 100, 3]);
NT('dom', '도미니카공화국', 'DOM', '#0b3d91', '#ce1126', 6, 'lat', [.3, 1], '쉬어 갈 곳 없는 강타선');
NT('ven', '베네수엘라', 'VEN', '#7a1230', '#f4c430', 5, 'lat', [.2, .8], '화려한 내야와 매서운 방망이');
NT('pur', '푸에르토리코', 'PUR', '#1155cc', '#d6202f', 3, 'lat', [.2, .8], '흥이 넘치는 수비의 팀');
NT('cub', '쿠바', 'CUB', '#a3142a', '#12318c', 3, 'lat', [.3, 1], '전통의 강호, 강한 어깨');
NT('mex', '멕시코', 'MEX', '#0b6b45', '#ce1126', 3, 'lat', [.2, .6], '분위기를 타면 무서운 팀', [98, 121, 98, 3]);
NT('twn', '대만', 'TPE', '#1b3f8f', '#d2232f', 1, 'twn', [.05, .2], '젊은 강속구 투수들');
NT('can', '캐나다', 'CAN', '#b8141f', '#f4f4f0', 1, 'eng', [0, .6], '묵직한 한 방을 가진 팀');
NT('ned', '네덜란드', 'NED', '#d9560b', '#1e3f8c', 1, 'dut', [0, .9], '카리브해 출신 거포들');
NT('pan', '파나마', 'PAN', '#0f3f8a', '#d21034', 0, 'lat', [.3, 1], '언제든 이변을 쓰는 복병');
NT('clb', '콜롬비아', 'COL', '#c79a08', '#12318c', -1, 'lat', [.2, .8], '무섭게 크는 신흥 세력');
NT('aus', '호주', 'AUS', '#0d5b3c', '#f2c12e', -1, 'eng', [0, .5], '기본기가 단단한 팀');
NT('ita', '이탈리아', 'ITA', '#1257a8', '#118a47', -2, 'ita', [0, .3], '유럽 야구의 자존심');
NT('bra', '브라질', 'BRA', '#0f7a3c', '#f7d117', -4, 'por', [.1, .9], '잃을 것 없는 도전자');
NT('chn', '중국', 'CHN', '#b3121d', '#ffde00', -4, 'chn', [.05, .2], '키 큰 투수들이 자라는 팀');
NT('phl', '필리핀', 'PHI', '#1546a0', '#ce1126', -6, 'phi', [.3, .6], '뜨거운 응원을 등에 업은 팀');
NT('hkg', '홍콩', 'HKG', '#c8203a', '#f4f4f0', -9, 'chn', [.05, .2], '한 점의 기적을 노리는 팀');
NT('tha', '태국', 'THA', '#27264f', '#a51931', -9, 'tha', [.3, .5], '웃으며 싸우는 도전자');
NT('gbr', '영국', 'GBR', '#142a63', '#c8102e', -4, 'eng', [0, .8], '조금씩 강해지는 복병');
NT('cze', '체코', 'CZE', '#11457e', '#d7141a', -5, 'cze', [0, .15], '본업을 두고 모인 열정의 팀');
NT('esp', '스페인', 'ESP', '#b0101c', '#f1bf00', -5, 'lat', [.1, .7], '남미의 피가 섞인 방망이');
NT('ger', '독일', 'GER', '#1d1d20', '#ffce00', -6, 'ger', [0, .5], '규율로 뭉친 단단한 수비');
const NATS = Object.keys(NATION);
const NPOOL = {
  chn: ['왕 리 장 류 천 양 자오 황 저우 우 쉬 쑨 마 주'.split(' '), '웨이 하오란 쯔쉬안 밍 준펑 톈위 보원 레이 카이 지안 쉬둥 이판'.split(' ')],
  phi: ['산토스 레예스 크루즈 바우티스타 가르시아 멘도사 아키노 라모스 비야누에바 살바도르'.split(' '), '호세 마르코 안젤로 준 카를로 미겔 존 폴 리코 다니엘로'.split(' ')],
  tha: ['시리랏 분미 짜이디 웡사 통차이 수완 라타나 프라섯 껫깨우'.split(' '), '아티 쏨차이 낫 품 끄릿 타나 위차이 폰 쭌 아논'.split(' ')],
  cze: ['노박 스보보다 드보르자크 체르니 프로하스카 쿠체라 베셀리 호라크 네메츠 마레크'.split(' '), '야쿠프 토마시 온드레이 마르틴 필리프 루카시 보이테흐 다비트 얀 페트르'.split(' ')],
  ger: ['뮐러 슈미트 슈나이더 피셔 베버 바그너 베커 호프만 코흐 리히터'.split(' '), '루카스 레온 펠릭스 요나스 막스 파울 팀 니클라스 얀 에릭'.split(' ')],
  jpn: ['사토 스즈키 다카하시 다나카 와타나베 이토 나카무라 고바야시 가토 요시다 야마다 사사키 마쓰모토 이노우에 기무라 하야시 시미즈 모리 아베 이케다'.split(' '), '하루토 렌 소타 유토 리쿠 다이치 고키 쇼 유마 가이토 겐 슌 다쿠미 나오키 료타 히로키'.split(' ')],
  twn: ['린 천 왕 장 황 리 우 차이 양 쉬 정 셰 궈'.split(' '), '즈하오 웨이룬 쥔제 청한 위청 자웨이 밍쉬안 관팅 보위 쯔양 런하오 이판'.split(' ')],
  lat: ['로사리오 산토스 모랄레스 바르가스 오르테가 델가도 솔라노 카스티요 메디나 로메로 아코스타 페냐 가르시아 에레라 카브랄 리베라 모레노 나바로 몬테로 세페다'.split(' '), '카를로스 루이스 디에고 헥터 라파엘 미겔 호세 마누엘 안드레스 펠릭스 에밀리오 라몬 오마르 하비에르 훌리오 세사르'.split(' ')],
  dut: ['판데이크 데용 바커르 비서르 스미트 메이여르 보스 물더르 크라위프 페터르스 마르티나 얀선 헨드릭스 코르테스'.split(' '), '다안 셈 밀란 루카스 브람 레비 핀 휴고 샤론 디디 욘 루벤'.split(' ')],
  ita: ['로시 루소 페라리 비앙키 로마노 콜롬보 리치 마리노 그레코 브루노 갈로 콘티 데루카 만치니'.split(' '), '마르코 루카 마테오 알레산드로 다비데 니콜로 안드레아 도미닉 비니 파비오 엔초'.split(' ')],
  por: ['시우바 산투스 올리베이라 소자 페레이라 알베스 리마 고메스 카르발류 다나카 스즈키 바르보자'.split(' '), '주앙 페드루 가브리엘 루카스 마테우스 티아구 브루누 하파엘 구스타부 에두'.split(' ')],
};
function natName(rng, id) { // [전체 이름, 등에 새길 이름]
  const p = a => a[rng() * a.length | 0], k = NATION[id].k, N = NPOOL[k]; if (k === 'kor') { const n = p(NAMES.sur) + p(NAMES.g1) + p(NAMES.g2); return [n, n]; }
  const s = N ? p(N[0]) : p(NAMES.el), g = N ? p(N[1]) : p(NAMES.ef); return k === 'jpn' ? [s + ' ' + g, s] : k === 'twn' ? [s + g, s + g] : [g + ' ' + s, s];
}
/* ── 국기: 60×40 칸에 단순하게 그린다 ── */
const FL = (() => {
  const r = (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`, o = (x, y, q, c) => `<circle cx="${x}" cy="${y}" r="${q}" fill="${c}"/>`, st = (x, y, q, c) => `<polygon fill="${c}" points="${Array.from({ length: 10 }, (_, i) => { const a = i * .6283 - 1.5708, R = i % 2 ? q * .4 : q; return (x + Math.cos(a) * R).toFixed(1) + ',' + (y + Math.sin(a) * R).toFixed(1); }).join(' ')}"/>`;
  const h3 = (a, b, c, p = [13.4, 13.4]) => r(0, 0, 60, p[0], a) + r(0, p[0], 60, p[1], b) + r(0, p[0] + p[1], 60, 40 - p[0] - p[1], c), v3 = (a, b, c, w = 20) => r(0, 0, w, 40, a) + r(w, 0, 60 - 2 * w, 40, b) + r(60 - w, 0, w, 40, c), n5 = (a, b) => [0, 1, 2, 3, 4].map(i => r(0, i * 8, 60, 8, i % 2 ? b : a)).join(''), tri = c => `<path d="M0 0L34 20 0 40z" fill="${c}"/>`;
  const gw = (x, y, a, b) => `<g transform="translate(${x} ${y}) rotate(${a})">${b.map((v, i) => v ? r(-4.500, -3.600 + i * 2.700, 9, 1.700, '#111') : r(-4.500, -3.600 + i * 2.700, 4, 1.700, '#111') + r(.5, -3.600 + i * 2.700, 4, 1.700, '#111')).join('')}</g>`;
  const uj = '<path d="M0 0L60 40M60 0L0 40" stroke="#fff" stroke-width="8"/><path d="M0 0L60 40M60 0L0 40" stroke="#c8102e" stroke-width="3"/><path d="M30 0V40M0 20H60" stroke="#fff" stroke-width="13"/><path d="M30 0V40M0 20H60" stroke="#c8102e" stroke-width="7.500"/>';
  return {
    chn: r(0, 0, 60, 40, '#de2910') + st(11, 11, 7, '#ffde00') + st(22, 4.500, 2.300, '#ffde00') + st(26.500, 9, 2.300, '#ffde00') + st(26.500, 15.500, 2.300, '#ffde00') + st(22, 20, 2.300, '#ffde00'),
    phl: r(0, 0, 60, 20, '#0038a8') + r(0, 20, 60, 20, '#ce1126') + '<path d="M0 0L34 20 0 40z" fill="#fff"/>' + o(12, 20, 4.500, '#fcd116') + st(3.500, 6.500, 2.300, '#fcd116') + st(3.500, 33.500, 2.300, '#fcd116') + st(28, 20, 2.300, '#fcd116'),
    hkg: r(0, 0, 60, 40, '#de2910') + [0, 1, 2, 3, 4].map(i => `<path d="M30 19q-7-6-1-13 7 5 1 13z" fill="#fff" transform="rotate(${i * 72} 30 20)"/>`).join(''),
    tha: r(0, 0, 60, 40, '#a51931') + r(0, 6.700, 60, 26.700, '#f4f5f8') + r(0, 13.300, 60, 13.400, '#2d2a4a'), gbr: r(0, 0, 60, 40, '#012169') + uj,
    cze: r(0, 0, 60, 20, '#fff') + r(0, 20, 60, 20, '#d7141a') + '<path d="M0 0L30 20 0 40z" fill="#11457e"/>', esp: h3('#aa151b', '#f1bf00', '#aa151b', [10, 20]) + r(14, 14, 8, 11, '#aa151b') + r(14, 14, 4, 5.500, '#e9e4d2'), ger: h3('#000', '#dd0000', '#ffce00'),
    kor: r(0, 0, 60, 40, '#fff') + `<g transform="rotate(33.7 30 20)"><path d="M20 20a10 10 0 0 1 20 0z" fill="#cd2e3a"/><path d="M20 20a10 10 0 0 0 20 0z" fill="#0f64cd"/>${o(25, 20, 5, '#cd2e3a')}${o(35, 20, 5, '#0f64cd')}</g>` + gw(12, 8.5, -56, [1, 1, 1]) + gw(48, 31.5, -56, [0, 0, 0]) + gw(48, 8.5, 56, [0, 1, 0]) + gw(12, 31.5, 56, [1, 0, 1]),
    jpn: r(0, 0, 60, 40, '#fff') + o(30, 20, 12, '#bc002d'),
    usa: Array.from({ length: 13 }, (_, i) => r(0, i * 3.08, 60, 3.1, i % 2 ? '#fff' : '#b31942')).join('') + r(0, 0, 25, 21.6, '#0a3161') + Array.from({ length: 20 }, (_, i) => o(3.500 + i % 5 * 4.500, 3.500 + (i / 5 | 0) * 4.900, 1.1, '#fff')).join(''),
    dom: r(0, 0, 60, 40, '#fff') + r(0, 0, 26, 16, '#002d62') + r(34, 0, 26, 16, '#ce1126') + r(0, 24, 26, 16, '#ce1126') + r(34, 24, 26, 16, '#002d62') + o(30, 20, 3, '#1c7a3e'),
    ven: h3('#ffcc00', '#00247d', '#cf142b') + Array.from({ length: 8 }, (_, i) => { const a = Math.PI * (1.12 + i * .108); return st(30 + Math.cos(a) * 10, 27 + Math.sin(a) * 10, 1.8, '#fff'); }).join(''),
    pur: n5('#ed0000', '#fff') + tri('#0050f0') + st(11.5, 20, 6, '#fff'), cub: n5('#002a8f', '#fff') + tri('#cb1515') + st(11.5, 20, 6, '#fff'),
    mex: v3('#006847', '#fff', '#ce1126') + o(30, 20, 5, '#8a5a2b') + o(30, 19, 2.6, '#c9a05a'), can: v3('#d80621', '#fff', '#d80621', 15) + '<path fill="#d80621" d="M30 7l2.500 5 3-1.500-1 6 3.500-3 .8 2 4-.7-1.500 4 1.700 1-6 5 .8 2.500-6.800-1V33h-2v-6.700l-6.800 1 .8-2.500-6-5 1.700-1-1.500-4 4 .7.8-2 3.500 3-1-6 3 1.500z"/>',
    twn: r(0, 0, 60, 40, '#fe0000') + r(0, 0, 30, 20, '#000095') + Array.from({ length: 12 }, (_, i) => `<path d="M13.600 7L15 2.500 16.400 7z" fill="#fff" transform="rotate(${i * 30} 15 10)"/>`).join('') + o(15, 10, 4.2, '#000095') + o(15, 10, 3.5, '#fff'),
    ned: h3('#ae1c28', '#fff', '#21468b'), ita: v3('#009246', '#fff', '#ce2b37'), clb: h3('#fcd116', '#003893', '#ce1126', [20, 10]),
    pan: r(0, 0, 60, 40, '#fff') + r(30, 0, 30, 20, '#d21034') + r(0, 20, 30, 20, '#005293') + st(15, 10, 6, '#005293') + st(45, 30, 6, '#d21034'),
    aus: r(0, 0, 60, 40, '#00247d') + '<path d="M0 0L30 20M30 0L0 20" stroke="#fff" stroke-width="4"/><path d="M0 0L30 20M30 0L0 20" stroke="#cf142b" stroke-width="1.500"/><path d="M15 0V20M0 10H30" stroke="#fff" stroke-width="6.500"/><path d="M15 0V20M0 10H30" stroke="#cf142b" stroke-width="3.600"/>' + st(15, 30, 5, '#fff') + st(45, 33, 3, '#fff') + st(38, 19, 3, '#fff') + st(45, 7, 3, '#fff') + st(52, 16, 3, '#fff') + st(48, 22, 1.7, '#fff'),
    bra: r(0, 0, 60, 40, '#009739') + '<path d="M30 4L55 20 30 36 5 20z" fill="#fedd00"/>' + o(30, 20, 8.5, '#012169') + '<path d="M22 18q9-2 16 4" stroke="#fff" stroke-width="1.700" fill="none"/>',
  };
})();
const flag = (id, c = '') => FL[id] ? `<svg class="flag ${c}" viewBox="0 0 60 40" role="img" aria-label="${NATION[id].full} 국기">${FL[id]}</svg>` : '';
const natStars = id => { const n = clamp(Math.round((NATION[id].str + 5) / 2.4), 1, 5); return `<em aria-label="전력 ${n}">${'<i class="on"></i>'.repeat(n)}${'<i></i>'.repeat(5 - n)}</em>`; };
const natGrid = (sel, home) => `<div class="nats">${NATS.map(k => `<button class="opt${sel === k ? ' on' : ''}" data-k="nat" data-v="${k}">${flag(k)}<b>${NATION[k].full}</b>${natStars(k)}<small>${k === home ? '내 국적' : NATION[k].d}</small></button>`).join('')}</div>`;

/* ── 대회 ── 나라마다 나갈 수 있는 대회가 다르다. g: 조 수, k: 조마다 팀 수, up: 조마다 올라가는 수, m: 보상 배율, b: 수준 보정, md: 메달 이름 */
const AS = ['kor', 'jpn', 'twn', 'chn', 'phl', 'hkg', 'tha'], AM = ['usa', 'dom', 'ven', 'pur', 'cub', 'mex', 'can', 'pan', 'clb', 'bra'], EU = ['ned', 'ita', 'gbr', 'cze', 'esp', 'ger'];
const EVT = {
  wbc: { n: 'WBC', f: '월드 베이스볼 클래식', d: '세계 최강을 가리는 가장 큰 무대', t: null, g: 4, k: 4, up: 2, m: 1, b: 1 },
  p12: { n: '프리미어12', f: '세계 랭킹 상위 12개국 대회', d: '조별 리그 5경기를 버텨야 해요', t: null, g: 2, k: 6, up: 2, m: .9, b: 0 },
  oly: { n: '올림픽', f: '하계 올림픽 야구', d: '4년을 기다린 메달의 무대', t: ['kor', 'jpn', 'usa', 'dom', 'mex', 'twn', 'cub', 'ven', 'ned', 'aus', 'can', 'pur', 'ita'], g: 2, k: 4, up: 2, m: .9, b: 0, md: 1 },
  asg: { n: '아시안게임', f: '아시아인의 스포츠 축제', d: '금메달을 두고 아시아가 맞붙어요', t: AS, g: 2, k: 3, up: 2, m: .6, b: -1, md: 1 },
  apbc: { n: 'APBC', f: '아시아 프로야구 챔피언십', d: '젊은 프로 선수들의 자존심 대결', t: ['kor', 'jpn', 'twn', 'aus'], g: 1, k: 4, up: 2, m: .5, b: -2 },
  asc: { n: '아시아선수권', f: '아시아 야구 선수권 대회', d: '아시아의 챔피언을 가려요', t: AS, g: 2, k: 3, up: 2, m: .5, b: -3 },
  pan: { n: '팬아메리칸 게임', f: '아메리카 대륙의 종합 대회', d: '야구 강국이 모인 대륙의 축제', t: AM, g: 2, k: 4, up: 2, m: .7, b: -1, md: 1 },
  cac: { n: '중미·카리브해 게임', f: '중앙아메리카와 카리브해의 축제', d: '카리브해의 뜨거운 라이벌전', t: ['dom', 'ven', 'pur', 'cub', 'mex', 'pan', 'clb'], g: 2, k: 3, up: 2, m: .5, b: -2, md: 1 },
  sam: { n: '남미선수권', f: '남아메리카 야구 선수권 대회', d: '남미의 왕좌를 다퉈요', t: ['ven', 'clb', 'bra', 'pan'], g: 1, k: 4, up: 2, m: .4, b: -3 },
  eur: { n: '유럽선수권', f: '유럽 야구 선수권 대회', d: '유럽 최고의 팀을 가려요', t: EU, g: 2, k: 3, up: 2, m: .5, b: -3 },
};
const evOf = n => Object.keys(EVT).filter(e => !EVT[e].t || EVT[e].t.includes(n)), evDone = (S, e) => !S.guest && S.ne[e] === S.year;
const evStg = e => ({ 8: ['q', 's', 'f'], 4: ['s', 'f'], 2: ['f'] })[EVT[e].g * EVT[e].up], evGr = e => EVT[e].k < 5 ? 3 : 5, evFmt = e => { const E = EVT[e]; return `${E.g * E.k}개국, ${E.g > 1 ? `${E.g}개 조 예선` : '풀리그 예선'} 뒤 ${{ q: '8강', s: '준결승', f: '결승' }[evStg(e)[0]]}`; };
const plN = (e, p) => EVT[e].md && p < 4 ? ['', '금메달', '은메달', '동메달'][p] : { 1: '우승', 2: '준우승', 3: '3위', 4: '4위', 8: '8강', 16: '예선 탈락' }[p];
const plA = (e, p) => EVT[e].n + ' ' + (EVT[e].md ? plN(e, p) : ['', '우승', '2위', '3위'][p]);
const NTR = { 1: [150, 400, 2, 'pre'], 2: [90, 250, 1, 'pre'], 3: [70, 180, 1, 'std'], 4: [50, 130, 0, 'std'], 8: [40, 100, 0, 'std'], 16: [20, 60, 0, ''] }; // 토큰(1/10), 코인, 특성 점수, 팩
const ntRw = q => { const [g, c, t, p] = NTR[q.pl], m = EVT[q.e].m; return [Math.max(10, Math.round(g * m / 10) * 10), Math.round(c * m / 10) * 10, m < .6 ? Math.min(t, 1) : t, m < .6 && p === 'pre' ? 'std' : p]; };
const natLv = S => S.hs ? ['U-18', 43] : S.guest ? ['', 63] : isTop(S) ? ['', S.lg === 'mlb' ? 65 : 61] : ['U-23', 51];
const gName = (g, q) => { const k = evStg(q.e)[g.r - evGr(q.e)]; return g.b3 ? EVT[q.e].md ? '동메달 결정전' : '3·4위전' : k ? { q: '8강전', s: '준결승전', f: '결승전' }[k] : EVT[q.e].k === 3 ? '조별 예선' : `${EVT[q.e].g > 1 ? '조별 ' : ''}예선 ${g.r + 1}차전`; }, natTitle = q => (q.l ? q.l + ' ' : '') + EVT[q.e].n;
const RR = { 3: [[[0, 1]], [[2, 0]], [[1, 2]]], 4: [[[0, 1], [2, 3]], [[2, 0], [1, 3]], [[0, 3], [1, 2]]], 6: [[[0, 5], [1, 4], [2, 3]], [[4, 0], [5, 3], [1, 2]], [[0, 3], [4, 2], [5, 1]], [[2, 0], [3, 1], [4, 5]], [[0, 1], [2, 5], [3, 4]]] };
function ntNew(S, n, e) {
  const E = EVT[e], [l, b] = natLv(S), sz = E.g * E.k, st = id => NATION[id].str, T = [n, ...(E.t || NATS).filter(x => x !== n).map(x => [x, st(x) + rand(3)]).sort((x, y) => y[1] - x[1]).slice(0, sz - 1).map(x => x[0])].sort((x, y) => st(y) - st(x)), g = Array.from({ length: E.g }, () => []);
  for (let i = 0; i < E.k; i++) T.slice(i * E.g, i * E.g + E.g).sort(() => Math.random() - .5).forEach((id, k) => g[k].push(id)); g.forEach(t => t.sort(() => Math.random() - .5));
  const G = []; RR[E.k].forEach((R, r) => g.forEach((t, k) => R.forEach(([a, c]) => G.push({ r, k, a: t[a], b: t[c], s: null })))); const q = S.nt = { y: S.year, e, n, l, b: b + E.b, g, G, rd: 0, pl: 0, bt: newBat(), pt: newPit(), sc: 0, gm: 0, mvp: 0 }; ntStep(S); return q;
}
const natR = (q, id) => roster(id, q.y, 0, 'kbo', q.b), natStr = (S, id) => natR(S.nt, id).str + (id === S.nt.n ? (ovr(S) - S.nt.b) * .22 : 0);
const ntMine = q => q.G.find(g => g.r === q.rd && !g.s && (g.a === q.n || g.b === q.n));
function ntTable(q, k) { return q.g[k].map(id => { const r = { id, w: 0, l: 0, f: 0, a: 0 }; q.G.forEach(g => { if (g.k === undefined || !g.s || g.a !== id && g.b !== id) return; const i = g.a === id ? 0 : 1, x = g.s[i], y = g.s[1 - i]; r.f += x; r.a += y; x > y ? r.w++ : r.l++; }); return r; }).sort((x, y) => y.w - x.w || (y.f - y.a) - (x.f - x.a) || y.f - x.f || NATION[y.id].str - NATION[x.id].str); }
const gWin = g => g.s[0] > g.s[1] ? g.a : g.b, gLose = g => g.s[0] > g.s[1] ? g.b : g.a;
function simScore(win) { const l = Math.min(rand(6) | 0, rand(8) | 0); let w = l + 1; while (chance(.55) && w < 13) w++; return win ? [w, l] : [l, w]; }
function ntStep(S) { // 이 라운드의 남은 경기를 치르고 다음 대진을 만든다. 내 경기가 나올 때까지
  const q = S.nt, gr = evGr(q.e), end = gr + evStg(q.e).length - 1, at = r => q.G.filter(g => g.r === r), add = (a, b, x) => q.G.push({ r: q.rd + 1, a, b, s: null, ...x }), n = q.n;
  while (!q.pl && !ntMine(q)) {
    at(q.rd).forEach(g => { if (!g.s) g.s = simScore(chance(winP(natStr(S, g.a), natStr(S, g.b)))); });
    if (q.rd === end) { const L = at(end), b = L.find(g => g.b3), f = L.find(g => !g.b3); q.pl = gWin(f) === n ? 1 : gLose(f) === n ? 2 : gWin(b) === n ? 3 : gLose(b) === n ? 4 : q.G.some(g => g.k === undefined && (g.a === n || g.b === n)) ? 8 : 16; q.mvp = q.pl < 3 && q.gm > 3 && q.sc / q.gm > { bat: 4.2, two: 5, sp: 3.2, cl: 1.6 }[S.role] ? 1 : 0; break; }
    if (q.rd === gr - 1) { const t = q.g.map((_, k) => ntTable(q, k).map(x => x.id)); if (t.length === 4) { add(t[0][0], t[1][1]); add(t[2][0], t[3][1]); add(t[1][0], t[0][1]); add(t[3][0], t[2][1]); } else if (t.length === 2) { add(t[0][0], t[1][1]); add(t[1][0], t[0][1]); } else { add(t[0][2], t[0][3], { b3: 1 }); add(t[0][0], t[0][1]); } }
    else if (q.rd === end - 1 && q.rd >= gr) { const s = at(q.rd); add(gLose(s[0]), gLose(s[1]), { b3: 1 }); add(gWin(s[0]), gWin(s[1])); } else if (q.rd >= gr) { const w = at(q.rd).map(gWin); add(w[0], w[1]); add(w[2], w[3]); }
    q.rd++;
  }
}
const milOk = q => q.n === 'kor' && !q.l && (q.e === 'asg' && q.pl === 1 || q.e === 'oly' && q.pl < 4); // 병역 특례
function ntEnd(S) { // 보상은 대회가 끝날 때 한 번
  const q = S.nt, [gp, coin, tp, pk] = ntRw(q), m = q.mvp, t = natTitle(q); q.got = 1; S.gp += gp + (m ? 50 : 0); S.coin += coin; S.tp += tp; if (!S.hs) S.fans += Math.round(({ 1: 3000, 2: 1500, 3: 1000 }[q.pl] || 200) * EVT[q.e].m); S.nh.push({ y: q.y, e: q.e, n: q.n, p: q.pl, l: q.l, m }); S.nh = S.nh.slice(-40); S.ne[q.e] = S.year;
  if (q.pl < 4) S.awards.push({ y: S.year, a: (q.l ? q.l + ' ' : '') + plA(q.e, q.pl) }); if (m) S.awards.push({ y: S.year, a: EVT[q.e].n + ' MVP' }); if (q.pl < 5) news(S, `${NATION[q.n].full}, ${t} ${plN(q.e, q.pl)}`, m ? `${S.name} 선수가 대회 MVP로 뽑혔어요.` : `${S.name} 선수도 국가대표로 힘을 보탰어요.`, true);
  if (milOk(q) && S.nat === 'kor' && S.lg === 'kbo' && !S.mil && !S.guest) { S.mil = 2; q.ex = 1; } return pk;
}
function cleanNat(S) { // 예전 나라 이름(col, phi)은 MLB 구단과 겹쳐서 바꿨다
  const fx = v => v === 'col' ? 'clb' : v === 'phi' ? 'phl' : v, q0 = S.nt; S.nat = fx(S.nat); if (Array.isArray(S.nh)) S.nh.forEach(h => { if (h) h.n = fx(h.n); }); if (q0 && Array.isArray(q0.G) && Array.isArray(q0.g)) { q0.n = fx(q0.n); q0.G.forEach(g => { if (g) { g.a = fx(g.a); g.b = fx(g.b); } }); q0.g = q0.g.map(g => Array.isArray(g) ? g.map(fx) : g); }
  if (!NATS.includes(S.nat)) S.nat = S.lg === 'mlb' && !/^[가-힣]{2,4}$/.test(S.name || '') ? 'usa' : 'kor'; const n = (v, a, b) => Number.isFinite(v) ? clamp(Math.round(v), a, b) : a, ok = id => NATS.includes(id), ev = e => typeof e === 'string' && Object.hasOwn(EVT, e), lv = l => ['U-18', 'U-23'].includes(l) ? l : '';
  S.nh = (Array.isArray(S.nh) ? S.nh : []).filter(h => h && ok(h.n) && ev(h.e) && NTR[h.p] && Number.isFinite(h.y)).slice(-40).map(h => ({ y: h.y, e: h.e, n: h.n, p: h.p, l: lv(h.l), m: h.m ? 1 : 0 })); const ne = S.ne || {}; S.ne = {}; for (const e in EVT) if (Number.isFinite(ne[e])) S.ne[e] = ne[e];
  const q = S.nt; if (!q) { S.nt = null; return; } const book = (o, z) => { for (const k in z) z[k] = n(o && o[k], 0, 9999); return z; };
  try {
    if (!ev(q.e)) throw 0; const E = EVT[q.e], gr = evGr(q.e), sg = evStg(q.e), end = gr + sg.length - 1, G = q.G.map(g => ({ r: n(g.r, 0, end), ...(g.r < gr ? { k: n(g.k, 0, E.g - 1) } : {}), a: g.a, b: g.b, s: g.s ? [n(g.s[0], 0, 99), n(g.s[1], 0, 99)] : null, ...(g.b3 ? { b3: 1 } : {}) })), all = q.g.flat();
    if (!ok(q.n) || G.some(g => !all.includes(g.a) || !all.includes(g.b) || g.a === g.b || g.s && g.s[0] === g.s[1]) || q.g.length !== E.g || q.g.some(g => g.length !== E.k) || new Set(all).size !== E.g * E.k || !all.every(ok) || !all.includes(q.n)) throw 0;
    const c = { y: n(q.y, 1900, 3000), e: q.e, n: q.n, l: lv(q.l), b: n(q.b, 35, 75), g: q.g.map(g => g.slice()), G, rd: n(q.rd, 0, end), pl: NTR[q.pl] ? q.pl : 0, bt: book(q.bt, newBat()), pt: book(q.pt, newPit()), sc: Number.isFinite(q.sc) ? q.sc : 0, gm: n(q.gm, 0, 9), mvp: q.mvp ? 1 : 0, got: q.got ? 1 : 0, ex: q.ex ? 1 : 0 };
    for (let r = 0; r <= end; r++) { const L = G.filter(g => g.r === r), w = r < gr ? RR[E.k][r].length * E.g : r > c.rd ? 0 : { q: 4, s: 2, f: 2 }[sg[r - gr]]; if (L.length !== w || r === end && w && L.filter(g => g.b3).length !== 1 || r < c.rd && L.some(g => !g.s)) throw 0; } if (!c.pl && !ntMine(c)) throw 0; S.nt = c;
  } catch { S.nt = null; }
}

/* ── 화면 ── */
const GKEY = KEY + '-nat'; let ntab = 'grp';
const natOut = () => S.guest ? title() : (tab = 'home', hub(true));
function natCard() { const q = S.nt, live = q && !q.pl, left = evOf(S.nat).filter(e => !evDone(S, e)); return `<button id="xnt" class="ntc">${flag(live ? q.n : S.nat)}<span><b>국가 대항전</b><small>${live ? `${NATION[q.n].full} ${natTitle(q)}, ${gName(ntMine(q), q)}` : left.length ? `${left.slice(0, 3).map(e => EVT[e].n).join(', ')}${left.length > 3 ? ' 등' : ''} 참가 가능` : '올해 대회를 모두 마쳤어요'}</small></span>${live || left.length ? '<i></i>' : ''}</button>`; }
const natGo = () => S.nt && !S.nt.pl ? natView(true) : natPick();
function natPick(guest) { // 나라 → 대회 → (처음 화면에서는) 선수. guest: 처음 화면에서 들어온 단판 대회
  const A = guest ? slots() : [], o = { nat: S ? S.nat : 'kor', ev: null, who: null, name: '', num: 7 }, N = guest ? 2 : 1; let step = 0; ui().className = 'panel make natp'; delete ui().dataset.big; tab = 'home';
  const mine = () => o.who && o.who[0] === 's' && A[+o.who.slice(1)], cur = () => guest ? mine() || { role: ROLES[o.who] ? o.who : 'bat', num: o.num, name: o.name || '국가대표' } : S, prev = () => showcase(cur(), NATION[o.nat], 'night', NATION[o.nat].full), row = (k, h) => `<button class="opt${o.who === k ? ' on' : ''}" data-k="who" data-v="${k}">${h}</button>`;
  const keep = () => { if ($('nm')) { o.name = $('nm').value.trim().replace(/[<>&"']/g, ''); o.num = clamp(parseInt($('no').value) || 0, 0, 99); } }, no = s => s.nt && !s.nt.pl ? '이미 다른 대회를 치르고 있어요' : evDone(s, o.ev) ? '올해 이 대회는 끝났어요' : '';
  const page = [
    () => `<h1>어느 나라로 뛸까요?</h1><p>나라마다 나갈 수 있는 대회가 달라요. 별이 많을수록 강한 팀이에요.</p>${natGrid(o.nat, S && S.nat)}`,
    () => `<h1>어떤 대회에 나갈까요?</h1><p>${flag(o.nat)} ${NATION[o.nat].full} 대표팀${guest ? '이에요.' : '이에요. 대회마다 한 시즌에 한 번 나갈 수 있어요.'}</p><div class="evs">${evOf(o.nat).map(e => { const E = EVT[e], d = !guest && evDone(S, e), q = { e, n: o.nat }; return `<button class="opt${o.ev === e ? ' on' : ''}" data-k="ev" data-v="${e}" ${d ? 'disabled' : ''}><b>${E.n}</b><em>${E.f}</em><span>${E.d}</span><small>${d ? '올해는 이미 나갔어요' : evFmt(e)}</small>${o.nat === 'kor' && { asg: 1, oly: 1 }[e] && !guest && S.lg === 'kbo' && !S.mil && !S.hs && isTop(S) ? `<strong>${e === 'asg' ? '금메달' : '메달'}을 따면 병역 특례</strong>` : ''}</button>`; }).join('')}</div>`,
    () => { const U = A.map((s, i) => [s, i]).filter(([s]) => s && !s.retired); return `<h1>누구로 뛸까요?</h1><p>${flag(o.nat)} ${NATION[o.nat].full}, ${EVT[o.ev].n}</p>${U.length ? `<h2>내 선수</h2><div class="g1">${U.map(([s, i]) => row('s' + i, `<b>${esc(s.name)}</b><span>${ROLES[s.role].n}, 종합 ${ovr(s)}</span><small>${no(s) || '키우던 능력치와 장비 그대로 뛰고 보상도 받아요'}</small>`).replace('<button', no(s) ? '<button disabled' : '<button')).join('')}</div>` : ''}<h2>국가대표 에이스로 바로 뛰기</h2><div class="g2">${Object.entries(ROLES).map(([k, r]) => row(k, `<b>${r.n}</b><span>${r.d}</span>`)).join('')}</div>${mine() ? '' : `<div class="nmr"><label>이름<input id="nm" maxlength="10" value="${esc(o.name)}" placeholder="국가대표" autocomplete="off"></label><label>등번호<input id="no" type="number" inputmode="numeric" min="0" max="99" value="${o.num}"></label></div>`}`; },
  ];
  const draw = k => {
    if (step === 1) { const L = evOf(o.nat).filter(e => guest || !evDone(S, e)); if (!L.includes(o.ev)) o.ev = L[0] || null; } if (step === 2 && (!o.who || mine() && no(mine()))) { const i = A.findIndex(s => s && !s.retired && !no(s)); o.who = i < 0 ? 'bat' : 's' + i; prev(); }
    const y = k && document.querySelector('.body') ? document.querySelector('.body').scrollTop : 0; ui().innerHTML = `<div class="body">${page[step]()}</div><div class="foot"><button id="bk">뒤로</button><button id="nx" class="pri" ${step && !o.ev ? 'disabled' : ''}>${step === N ? '대회 시작하기' : '다음'}</button></div>`;
    document.querySelector('.body').scrollTop = y; on('.opt', b => { if (b.disabled) return; keep(); o[b.dataset.k] = b.dataset.v; Snd.tap(); if (b.dataset.k !== 'ev') prev(); draw(1); }); on('#bk', () => { keep(); if (step) { step--; return draw(); } guest ? title() : hub(true); });
    on('#nx', async () => { keep(); if (step < N) { step++; Snd.tap(); return draw(); } if (guest) { if (ROLES[o.who]) { S = guestStar(o); slot = 'nat'; } else { slot = +o.who.slice(1); S = A[slot]; } } await natStart(o.nat, o.ev); });
  }; prev(); draw();
}
async function natStart(n, e) { ntNew(S, n, e); save(); Snd.fanfare(); await natDraw(); natView(true); }
function guestStar(o) { // 바로 뛰는 국가대표 에이스
  const two = o.who === 'two', g = newCareer({ lg: 'kbo', role: o.who, name: o.name || '국가대표', num: o.num, bat: 'R', thr: 'R', skin: .1, pos: two ? 'DH' : 'CF', team: 'lg', school: SCHOOLS.kbo[0].id, archB: 'pow', archP: 'fire', nat: o.nat, fb: { ...FB0 }, fp: { ...FP0 }, lk: { ...LK0 } }); delete g.hs;
  for (const a of [...HIT, ...PIT]) g.r[a] = 74 + (rand(9) | 0) - 3; g.pk = g.ars = ['ff', 'sl', 'cu', 'ch']; g.pr = cleanPr({}, g.pk, { v: 76, c: 73, m: 74 }); return Object.assign(g, { guest: 1, team: 'lg', lv: 1, trust: 80, age: 26, traits: [], tu: {} });
}
async function natDraw() { // 조 추첨
  const q = S.nt, sz = q.g.flat().length; if (Opt.fast) return; const e = fxLayer('ndr', `<h2>${natTitle(q)} ${q.g.length > 1 ? '조 추첨' : '참가국'}</h2><div class="g${q.g.length}">${q.g.map((g, k) => `<section class="${g.includes(q.n) ? 'me' : ''}"><h3>${gTag(q, k)}</h3>${g.map((id, i) => `<p style="--i:${i * q.g.length + k}" class="${id === q.n ? 'me' : ''}">${flag(id)}<b>${NATION[id].full}</b></p>`).join('')}</section>`).join('')}</div>`);
  for (let i = 0; i < sz && !e.skip; i++) { await fxNap(e, .15); Snd.tap(); } await fxNap(e, 1.8); fxOut(e);
}
const gTag = (q, k) => q.g.length > 1 ? 'ABCD'[k] + '조' : '예선 순위';
const sideN = (id, sub) => { const x = NATION[id]; return `<div style="--c:${x.c1};--k:${ink(x.c1)}">${flag(id)}<b>${x.ab}</b><span>${x.full}</span><small>${sub}</small></div>`; };
function gRow(q, g) { const f = (id, i) => `<span class="${g.s && gWin(g) === id ? 'w' : ''}${id === q.n ? ' me' : ''}">${flag(id)}<b>${NATION[id].full}</b><em>${g.s ? g.s[i] : ''}</em></span>`; return `<div class="gr1${g.a === q.n || g.b === q.n ? ' me' : ''}">${f(g.a, 0)}${f(g.b, 1)}</div>`; }
function natView(fresh) {
  const q = S.nt, N = NATION[q.n], m = ntMine(q), gr = evGr(q.e), up = EVT[q.e].up; if (fresh) { showcase(S, N, 'night', N.full); theme(N); ntab = q.rd >= gr ? 'ko' : 'grp'; } ui().className = 'panel hub natv'; delete ui().dataset.big; bg(S.role === 'sp' || S.role === 'cl', fresh);
  const rec = id => { const k = q.g.findIndex(g => g.includes(id)), t = ntTable(q, k).find(r => r.id === id); return `예선 ${t.w}승 ${t.l}패`; }; let main = '';
  if (m) { const o = m.a === q.n ? m.b : m.a, R = natR(q, o); main = `<div class="match">${`<div class="vsm nv">${sideN(q.n, rec(q.n))}<em><small>${gName(m, q)}</small>대</em>${sideN(o, rec(o))}</div>`}<p>${isBat(S) ? `상대 선발 <b>${esc(R.pits[q.rd % 4].name)}</b> 최고 ${Math.round(topSpeed(R.pits[q.rd % 4].vel))}km` : `경계 대상 <b>${esc(R.bats.slice().sort((a, b) => b.pow - a.pow)[0].name)}</b> 파워 ${Math.max(...R.bats.map(b => b.pow))}`}</p></div><button class="play" id="ngo">경기장으로</button><div class="row"><button id="nsim">이 경기 자동</button></div>`; }
  else main = `<div class="ntr p${q.pl}">${flag(q.n)}<b>${plN(q.e, q.pl)}${q.pl === 1 ? '!' : ''}</b><span>${natTitle(q)}${q.mvp ? ', 대회 MVP' : ''}</span></div><button class="play" id="nre">다른 대회 고르기</button>`;
  const rs = [gr, gr + 1, gr + 2].filter(r => q.G.some(g => g.r === r)), tabs = { grp: ['예선', () => `<div class="grps">${q.g.map((_, k) => k).sort((a, b) => q.g[b].includes(q.n) - q.g[a].includes(q.n) || a - b).map(k => `<section><h3>${gTag(q, k)}</h3><table><thead><tr><th>순위</th><th>나라</th><th>승</th><th>패</th><th>득실</th></tr></thead><tbody>${ntTable(q, k).map((r, i) => `<tr class="${r.id === q.n ? 'me' : ''}${i === up - 1 ? ' cut' : ''}"><td>${i + 1}</td><td>${flag(r.id)}${NATION[r.id].full}</td><td>${r.w}</td><td>${r.l}</td><td>${r.f - r.a > 0 ? '+' : ''}${r.f - r.a}</td></tr>`).join('')}</tbody></table></section>`).join('')}</div><p class="note">${q.g.length > 1 ? '조마다 ' : ''}2위까지 ${evStg(q.e).length > 2 ? '8강' : evStg(q.e).length > 1 ? '준결승' : '결승'}에 올라가요. 승수가 같으면 득실차로 가려요.</p>`], ko: ['토너먼트', () => rs.length ? rs.reverse().map(r => { const L = q.G.filter(g => g.r === r).sort((a, b) => (a.b3 || 0) - (b.b3 || 0)); return L.filter((g, i) => !i || g.b3 !== L[i - 1].b3).map(h => `<h3>${gName(h, q)}</h3><div class="kos">${L.filter(g => g.b3 === h.b3).map(g => gRow(q, g)).join('')}</div>`).join(''); }).join('') : '<p class="note">예선이 끝나면 대진이 나와요.</p>'], rec: ['내 기록', () => { const b = q.bt, p = q.pt; return `${isBat(S) ? `<div class="line">${stat('타율', b.ab ? f3(avg(b)) : '-')}${stat('안타', b.h)}${stat('홈런', b.hr)}${stat('타점', b.rbi)}${stat('OPS', b.pa ? f3(ops(b)) : '-')}</div>` : ''}${isPit(S) ? `<div class="line">${stat('평균자책', p.outs ? era(p).toFixed(2) : '-')}${stat('승', p.w)}${stat('세이브', p.sv)}${stat('탈삼진', p.k)}${stat('이닝', ip(p.outs))}</div>` : ''}<h3>내 경기</h3><div class="kos">${q.G.filter(g => g.s && (g.a === q.n || g.b === q.n)).map(g => gRow(q, g)).join('') || '<p class="note">아직 치른 경기가 없어요.</p>'}</div>${natHist()}`; }] };
  ui().innerHTML = `<div class="plate"><div class="no">${flag(q.n)}</div><div class="who"><b>${N.full}</b><span>${natTitle(q)} · ${esc(S.name)}</span></div><div class="ov"><b>${ovr(S)}</b><small>종합</small></div></div><div class="body">${main}<div class="seg ns">${Object.entries(tabs).map(([k, v]) => `<button data-nt="${k}" class="${ntab === k ? 'on' : ''}">${v[0]}</button>`).join('')}</div>${tabs[ntab][1]()}</div><div class="foot"><button id="nout">${S.guest ? '처음 화면으로' : '커리어로 돌아가기'}</button></div>`;
  on('[data-nt]', b => { const y = document.querySelector('.body').scrollTop; ntab = b.dataset.nt; Snd.tap(); natView(); document.querySelector('.body').scrollTop = y; }); on('#ngo', () => natGame(true)); on('#nsim', () => natGame()); on('#nout', natOut); on('#nre', () => natPick(S.guest));
}
const natHist = () => S.nh.length ? `<h2>국가 대항전 역사</h2><div class="kos">${S.nh.slice().reverse().map(h => `<div class="gr1 nh"><span>${flag(h.n)}<b>${h.y}년 ${h.l} ${EVT[h.e].n}</b><em>${plN(h.e, h.p)}${h.m ? ' MVP' : ''}</em></span></div>`).join('')}</div>` : '';
async function natGame(real) {
  const q = S.nt, g = ntMine(q), home = g.a === q.n, o = home ? g.b : g.a, keep = { trust: S.trust, en: S.en, form: S.form }, last = q.rd; let R;
  if (real) { R = await play(matchCfg(o, home, { nat: 1, my: NATION[q.n], myR: natR(q, q.n), opR: natR(q, o), title: `${natTitle(q)} ${gName(g, q)}`, post: 1, ghost: true, sp: q.rd % 4, osp: q.rd % 4, tod: g.k === undefined ? 'night' : ['day', 'dusk', 'night'][q.rd % 3] })); if (!R) return natView(true); } else { R = autoGame(winP(natStr(S, q.n), natStr(S, o))); R.score = simScore(R.win); }
  g.s = home ? R.score.slice() : [R.score[1], R.score[0]]; const rw = applyGame(S, R, true); Object.assign(S, keep); addTo(q.bt, R.bat); addTo(q.pt, R.pit); q.gm++; q.sc += rw.sc; ntStep(S); save(); showcase(S, NATION[q.n], 'night', R.win ? '승리!' : NATION[q.n].full); if (R.win) Snd.fanfare();
  await HUD.sheet(`<p class="when">${natTitle(q)} ${gName(g, q)}, ${NATION[o].full}전</p><h2 class="res ${R.win ? 'w' : 'l'}">${R.win ? '승리' : '패배'} ${R.score[0]}:${R.score[1]}</h2>${scoreH(rw.sc, R)}${lineOf(R)}${S.guest ? '' : `<div class="rew"><span>토큰 <b>+${rw.gp / 10}</b></span><span>코인 <b>+${rw.coin}</b></span><span>팬 <b>+${rw.fans}</b></span></div>`}<p>${q.pl ? '' : g.k !== undefined && ntMine(q).k === undefined ? `예선을 마쳤어요. 다음은 ${gName(ntMine(q), q)}이에요.` : q.rd > last ? `다음은 ${gName(ntMine(q), q)}이에요.` : ''}</p><div class="row"><button data-r="0" class="pri">확인</button></div>`);
  if (q.pl && !q.got) { const pk = ntEnd(S); save(); if (q.pl < 4) await podium(q); const [gp, c, tp] = ntRw(q); await msg(`${natTitle(q)} ${plN(q.e, q.pl)}${q.pl === 1 ? '!' : ''}`, `<p>${q.pl === 1 ? `${NATION[q.n].full}의 이름이 가장 높은 곳에 걸렸어요.` : `우승은 ${NATION[gWin(q.G.find(g => g.r === q.rd && !g.b3))].full}. 다음 대회를 기약해요.`}${q.mvp ? ' 대회 MVP로도 뽑혔어요!' : ''}</p>${q.ex ? '<p><b>병역 특례를 받았어요.</b> 공백 없이 계속 뛸 수 있어요.</p>' : ''}${S.guest ? '' : `<div class="rew"><span>토큰 <b>+${(gp + (q.mvp ? 50 : 0)) / 10}</b></span><span>코인 <b>+${c}</b></span>${tp ? `<span>특성 점수 <b>+${tp}</b></span>` : ''}${pk ? `<span>${PACKS[pk].n}</span>` : ''}</div>`}`); if (pk && !S.guest) await openPack(pk, true); }
  natView(true);
}
/* ── 시상식 ── */
function cupMesh(c) { const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: c, metalness: .75, roughness: .28, emissive: c, emissiveIntensity: .22 }), pt = [[0, 0], [.2, 0], [.2, .05], [.06, .1], [.045, .26], [.09, .32], [.2, .42], [.24, .6], [.225, .6], [.18, .44], [0, .36]].map(p => new THREE.Vector2(...p)); g.add(new THREE.Mesh(new THREE.LatheGeometry(pt, 28), m)); for (const s of [-1, 1]) { const h = new THREE.Mesh(new THREE.TorusGeometry(.1, .018, 8, 18), m); h.position.set(s * .27, .5, 0); g.add(h); } const b = new THREE.Mesh(new THREE.CylinderGeometry(.34, .4, .72, 24), new THREE.MeshStandardMaterial({ color: '#14231d', roughness: .6 })); b.position.y = -.36; g.add(b); g.position.y = .72; g.traverse(o => { o.castShadow = true; }); return g; }
async function podium(q) {
  if (Opt.fast) return; const N = NATION[q.n], R = natR(q, q.n).bats, c = { 1: '#ffc83d', 2: '#d3dbe2', 3: '#cd8546' }[q.pl]; ui().innerHTML = ''; ui().className = ''; theme(N); Stage.clear(); Stage.setPark(N, null, 'night'); busy = true;
  const pit = S.role === 'sp' || S.role === 'cl', put = (id, p, x, z, o) => { const h = Stage.put(id, Stage.kit(N, true, p, o), x, z, -x * .1); h.idle = t => CHEERPOSE(t + x * 1.7); return h; }; put('c0', meAsPlayer(S), 0, -2.2, { pit }); [-1.1, 1.1, -2.1, 2.1].forEach((x, i) => put('c' + (i + 1), R[i], x, -2.9 - (i > 1 ? .5 : 0), {}));
  const cup = Stage.prop = cupMesh(c); cup.position.z = -.9; Stage.scene.add(cup); Stage.boardMsg(plN(q.e, q.pl), N.full, natTitle(q)); Stage.inset = Stage.insetX = 0; Snd.crowd(.09); Snd.cheer(1); Snd.fanfare(); if (q.pl === 1) Stage.fireworks([N.c1, N.c2, '#ffd257'], 14);
  const e = fxLayer('cer', `${flag(q.n)}<div><b>${plN(q.e, q.pl)}</b><span>${N.full}${q.mvp ? `, MVP ${esc(S.name)}` : ''}</span></div>`), po = innerHeight > innerWidth; let t = 0; const f = (_, dt) => { t += dt; const a = -.55 + t * .16, D = po ? 7.4 : 5.4; cup.rotation.y = t * .8; Stage.view([Math.sin(a) * D, 1.5, -2 + Math.cos(a) * D], [0, 1.15, -2], po ? 50 : 38, t < .05); }; Loop.fns.add(f); f(0, .01); await fxNap(e, q.pl === 1 ? 7 : 4.5); Loop.fns.delete(f); fxOut(e); Snd.crowd(.025); busy = false; showcase(S, N, 'night', plN(q.e, q.pl));
}
