# 개발할 때 주의할 점

사카밤바 오락실은 여러 사람이 함께 고친다. `main`에 올리면 1분쯤 뒤 바로 사이트에 나온다.
게임 만드는 규칙과 사카의 모습은 [CLAUDE.md](CLAUDE.md)에 있다. 여기에는 서로의 작업을 망가뜨리지 않기 위한 내용만 적는다.

## 1. 작업하고 올리는 순서
1. 시작하기 전에 최신 내용을 받는다. `git pull --ff-only`
2. 맡은 게임 폴더만 고친다.
3. 올리기 직전에 `git fetch`로 그사이 올라온 것이 있는지 다시 본다. 있으면 먼저 합친다.
4. 바뀐 게임과 첫 화면을 브라우저에서 확인하고 올린다.

- 예전에 받아 둔 파일을 통째로 덮어쓰지 않는다. 그사이 다른 사람이 넣은 것이 사라진다.
- 강제 푸시를 하지 않고, 기록을 지우지 않는다.

## 2. 함께 쓰는 파일
아래 파일은 모든 게임에 영향을 준다. 고치기 전에 서로 알리고, 고친 뒤에는 다른 게임도 열어 본다.

| 파일 | 하는 일 |
|---|---|
| `index.html` | 첫 화면, 내 옷장, 돌아보는 사카 |
| `closet.js` | 공용 옷장: 옷 그림, 얻는 조건, 게임에 입히기, 선물 장면 |
| `online.js` | 모두의 플레이 수, 1등과 내 등수, 내 이름. 헤엄과 레이싱의 최고 기록을 읽어 서버로 보낸다 |
| `firebase-rules.json` | 서버 잠금 규칙. 고친 뒤 Firebase 콘솔에 붙여 넣어야 적용된다. `rooms`와 `relay`는 버블 파이터의 온라인 2인용과 레이싱의 온라인 경주가 함께 쓴다 |
| `icon.svg` | 탭 아이콘 |

## 3. 지우거나 이름을 바꾸면 안 되는 것
공용 옷장은 게임이 저장한 기록을 읽어 옷을 준다. 이름이나 값의 뜻이 바뀌면 옷을 얻을 수 없게 된다.
꼭 바꿔야 하면 `closet.js`의 `REWARDS`도 함께 고친다.

| 게임 | 저장 이름 | 값 |
|---|---|---|
| `swim` | `saka-best` | 최고 점수 |
| `grow` | `saka-grow-best` | 가장 많이 키운 단계 (1~12) |
| `adventure` | `saka-adventure-best`, `saka-adventure-2-best` | 1장, 2장을 끝낸 가장 빠른 시간(초) |
| `race` | `saka-race-best` | 세 바다 일주의 가장 빠른 시간(초). 옷과 순위는 이것만 읽는다 |
| `race` | `saka-race-forest-best`, `saka-race-ice-best`, `saka-race-city-best`, `saka-race-whale-best`, `saka-race-abyss-best` | 다른 길의 가장 빠른 시간(초) |
| `race` | `saka-race-map`, `saka-race-who`, `saka-race-tone` | 마지막에 고른 길, 선수, 사카 몸 색 |
| `dig` | `saka-dig-best`, `saka-dig-save`의 `gift` | 한 판 최고 밤바, 왕할아버지를 만났는지 |
| `wash` | `saka-wash-best` | 씻긴 횟수 |
| `dress` | `saka-dress-best` | 외출한 횟수 |
| `fossil` | `saka-fossil-best` | 박물관을 채운 정도(%) |
| `cook` | `saka-cook-best` | 차려 먹은 횟수 |
| `bubble` | `saka-bubble-best` | 1편을 혼자 한 최고 점수. 첫 화면 카드에 나온다 |
| `bubble` | `saka-bubble-clear` | 몇 번째 판까지 깼는지 (1~4). 옷 네 벌을 얻는 조건 |
| `bubble` | `saka-bubble-survival-best` | 서바이벌을 혼자 한 최고 점수. 둘이 한 것은 `saka-bubble-survival-duo-best` |
| `choir` | `saka-choir-best` | 찾은 숨은 장면 수 (0~5) |
| `choir` | `saka-choir-found` | 찾은 숨은 장면의 이름 목록 |
| `choir` | `saka-choir-songs` | 내 노래. 이름과 사카마다 낼 소리 번호 (-1은 쉬기) |
| `core` | `saka-core-save`의 `p` | 행성마다 따로인 기록. `core`가 1보다 크거나 같으면 핵에 닿은 것이다. 첫째(지구)와 넷째(태양)가 옷 두 벌을 얻는 조건 |
| `core` | `saka-core-best` | 행성마다 가장 깊이 판 거리를 더한 값(km). 첫 화면 카드에 나온다 |
| `beauty` | `saka-beauty-best` | 찍은 사진 수. 옷 두 벌을 얻는 조건 |
| `beauty` | `saka-beauty-album` | 사진첩. 최근 사진 12장 |
| `care` | `saka-care-best` | 찍은 전후 사진 수. 옷 한 벌을 얻는 조건 |
| `care` | `saka-care-album` | 사진첩. 최근 사진 12장 |
| `deep` | `saka-deep-save`의 `stage`, `side` | 이야기와 보조 미션이 어디까지 갔는지. `stage` 5와 `side` 5가 옷 두 벌을 얻는 조건 |
| `deep` | `saka-deep-save`의 `work` | 여덟의 망치와 오르골이 어디까지 갔는지 (2: 오르골을 고쳤다, 3: 끝) |
| `deep` | `saka-deep-best` | 고친 집 수 (0~12). 첫 화면 카드에 나온다 |
| `antique` | `saka-antique-best` | 되살린 물건 수 (0~12). 1과 6이 옷 두 벌을 얻는 조건 |
| `antique` | `saka-antique-save` | 되살린 물건의 이름 목록과 하던 물건 |
| 함께 | `saka-muted`, `saka-closet`, `saka-online` | 소리 끔, 공용 옷장, 내 이름 |

게임 파일에 있는 아래 코드도 그대로 둔다.
- `<script src="../../closet.js"></script>` (게임 코드보다 먼저)
- `CLOSET.bake()`, `CLOSET.watch()`, `CLOSET.draw(...)`
- `wash`, `dress`, `choir`, `beauty`, `care`의 `SakaCloset.watch()`

## 4. 옷장은 두 개다
- **사카 옷장** (`games/dress`): 자유롭게 입히고 외출하는 게임. 이 안의 옷은 다른 게임에 나오지 않는다.
- **공용 옷장** (`closet.js`): 게임에서 얻은 옷만 입고, 다른 게임에도 나온다.
- 옷 그림은 서로 따로 갖고 있다. 한쪽을 고쳐도 다른 쪽은 바뀌지 않으니, 같게 하려면 양쪽을 고친다.
- 목욕탕(`wash`)의 사카는 씻는 동안 공용 옷을 안 입는다. 수건으로 다 닦은 뒤 공용 옷을 직접 입히고, 입힌 옷은 `saka-closet`에 저장되어 다른 게임에도 나온다.

## 5. 공용 옷을 새로 넣을 때
1. `closet.js`의 `ITEMS`에 그림을, `REWARDS`에 얻는 조건을 넣는다.
2. 정면(`FRONT`)과 뒷모습(`REAR`, `REAR_BODY`) 그림도 넣는다. 모자는 옆모습 그림을 저절로 옮겨 쓴다.
3. 첫 화면에서 사카를 네 방향으로 돌려 보고, 레이싱에서 뒷모습도 본다.
4. 옷은 모양만 바꾼다. 점수나 힘에 영향을 주지 않는다.

## 6. 올리기 전 확인
- [ ] PC와 휴대폰 크기에서 모두 된다.
- [ ] 옷을 입었을 때와 벗었을 때 모두 괜찮다.
- [ ] 브라우저 콘솔에 오류가 없다.
- [ ] `bubble`을 고쳤으면 혼자, 한 PC에서 둘이, 기기 두 대로 모두 해 본다.
- [ ] 예전에 저장된 기록으로 열어도 된다.
- [ ] 사람 이름, 사진, 목소리, 학교, 진짜 이메일이 파일과 커밋에 없다. 저장소는 누구나 볼 수 있다.
