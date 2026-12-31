# 프로젝트: 옴니버스 (PROJECT: OMNIVERSE)

브라우저에서 바로 하는 타워 디펜스 게임이에요. 캐릭터를 소환해 덱을 짜고, 「프로텍터스: 새로운 시작」 스토리를 따라 지구 · 우주 · 거울 세계의 24개 맵을 지켜요.

- 플레이: https://icykimmandoo.github.io/multiverse-defense/
- 설치 없이 PC · 휴대폰 브라우저에서 바로 실행돼요. 휴대폰에서는 「홈 화면에 추가」로 앱처럼 쓸 수 있어요.
- 설정 → 기기 연동에서 연동 코드를 쓰면 여러 기기에서 같은 진행을 이어서 할 수 있어요.

게임은 `index.html` 파일 하나에 들어 있고, 엔딩곡만 `song` 폴더에 따로 있어요.

## 풀카운트 (야구 커리어 게임)

`baseball` 폴더에는 별도의 게임 「풀카운트」가 들어 있어요. KBO와 MLB 중 하나를 골라 고등학교 3학년부터 선수를 키우는 3D 야구 게임이에요. 드래프트에서 지명받아 프로에 가고, 타격과 투구는 물론 수비와 주루도 직접 해요. 훈련 미션을 깨서 받은 토큰으로 능력치를 올리고, 경기로 모은 코인으로 장비 팩을 열어요. 구종 20가지 중 5개를 장착해 구종마다 구속, 제구, 움직임을 따로 키우고, 타격폼과 투구폼도 직접 정해요.

- 플레이: https://icykimmandoo.github.io/multiverse-defense/baseball/
- 구단 이름만 실제 이름이고 선수는 모두 가상 인물이에요. KBO, MLB와 관계없는 팬 게임이에요.
- 3D 화면은 [three.js](https://threejs.org) r158(MIT)을 사용해요. 소리는 모두 코드로 만들어요.

## 우노체스

`unochess` 폴더에는 카드와 체스를 섞은 게임 「우노체스」가 들어 있어요. 매 턴 카드를 한 장 뽑아 숫자만큼 기물을 움직이고, 플러스 카드로 잡힌 기물을 되살리고, 리버스로 서로 진영을 바꿔요. 상대 기물을 킹만 남기고 다 잡은 뒤 킹까지 잡으면 이겨요. 컴퓨터와 대결하거나 한 기기에서 둘이 할 수 있어요.

- 플레이: https://icykimmandoo.github.io/multiverse-defense/unochess/
- 규칙과 컴퓨터 상대는 `engine.js`, 3D 화면은 `view3d.js`, 나머지 화면은 `index.html`에 있어요.
- 3D 화면은 [three.js](https://threejs.org) r158(MIT)을 사용해요.

## 그림 출처

일부 그림(나무·덤불·바위, 부대 받침대, 설치 칸, 버튼, 아이콘, 일부 적, 폭발·연기 효과)은 [Kenney](https://kenney.nl)의 무료(CC0) 그림을 사용했어요.
- Tower Defense (top-down)
- UI Pack
- Game Icons
- New Platformer Pack (적)
- Smoke Particles · Particle Pack (효과)
- Interface Sounds · Impact Sounds · Sci-Fi Sounds · RPG Audio · Digital Audio · Music Jingles (효과음)

## 음악 출처

- 챕터 1 엔딩곡 「One More Second」: Made with ElevenMusic
