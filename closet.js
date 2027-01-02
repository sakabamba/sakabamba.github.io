/* 사카밤바 오락실 공용 옷장
   각 게임에서 얻은 옷을 모으고, 입은 옷을 여러 게임의 사카에게 똑같이 입혀 준다.
   첫 화면과 게임이 <script src="...closet.js">로 함께 쓴다. 이 파일이 없어도 게임은 돌아간다. */
(() => {
'use strict';
const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch { /* 저장이 막힌 환경 */ } }
};
const num = k => Number(store.get(k)) || 0;
const peek = (k, f) => { try { return f(JSON.parse(store.get(k)) || {}); } catch { return false; } };

/* ---------- 옷을 얻는 조건 (여기 숫자를 바꾸면 쉬워지거나 어려워진다) ----------
   game: 게임 폴더, how: 화면에 보이는 설명, ok: 그 게임이 저장해 둔 기록을 보고 얻었는지 판단 */
const REWARDS = {
  straw: { from: '처음 선물', how: '그냥 받기', ok: () => true }, // 처음부터 있는 옷 두 벌
  scarf: { from: '처음 선물', how: '그냥 받기', ok: () => true },
  snork: { game: 'swim', from: '사카의 헤엄', how: '한 번 헤엄치기', ok: () => num('saka-best') > 0 },
  tube: { game: 'swim', from: '사카의 헤엄', how: '300점 넘기', ok: () => num('saka-best') >= 300 },
  chef: { game: 'grow', from: '사카 키우기', how: '4단계까지 키우기', ok: () => num('saka-grow-best') >= 4 },
  crown: { game: 'grow', from: '사카 키우기', how: '지구만큼 키우기', ok: () => num('saka-grow-best') >= 12 },
  egg: { game: 'adventure', from: '사카의 모험', how: '1장에서 알 찾기', ok: () => num('saka-adventure-best') > 0 },
  pj: { game: 'adventure', from: '사카의 모험', how: '2장에서 아기 재우기', ok: () => num('saka-adventure-2-best') > 0 },
  racer: { game: 'race', from: '사카 레이싱', how: '끝까지 달리기', ok: () => num('saka-race-best') > 0 },
  medal: { game: 'race', from: '사카 레이싱', how: '60초 안에 달리기', ok: () => num('saka-race-best') > 0 && num('saka-race-best') <= 60 },
  miner: { game: 'dig', from: '사카 대발굴', how: '한 번 캐고 오기', ok: () => num('saka-dig-best') > 0 },
  mous: { game: 'dig', from: '사카 대발굴', how: '왕할아버지 만나기', ok: () => peek('saka-dig-save', d => d.gift > 0) },
  duck: { game: 'wash', from: '사카 목욕탕', how: '한 번 씻기기', ok: () => num('saka-wash-best') >= 1 },
  rain: { game: 'wash', from: '사카 목욕탕', how: '다섯 번 씻기기', ok: () => num('saka-wash-best') >= 5 },
  ribbon: { game: 'dress', from: '사카 옷장', how: '세 번 외출하기', ok: () => num('saka-dress-best') >= 3 },
  bow: { game: 'dress', from: '사카 옷장', how: '열 번 외출하기', ok: () => num('saka-dress-best') >= 10 },
  pot: { game: 'cook', from: '사카네 밥상', how: '한 번 차려 먹기', ok: () => num('saka-cook-best') >= 1 },
  apron: { game: 'cook', from: '사카네 밥상', how: '다섯 번 차려 먹기', ok: () => num('saka-cook-best') >= 5 },
  dino: { game: 'fossil', from: '사카 화석 뽑기', how: '박물관 10% 채우기', ok: () => num('saka-fossil-best') >= 10 },
  round: { game: 'fossil', from: '사카 화석 뽑기', how: '박물관 50% 채우기', ok: () => num('saka-fossil-best') >= 50 },
  band: { game: 'bubble', from: '사카 버블 파이터', how: '산호 시장 통과하기', ok: () => num('saka-bubble-clear') >= 1 },
  glove: { game: 'bubble', from: '사카 버블 파이터', how: '가라앉은 배 통과하기', ok: () => num('saka-bubble-clear') >= 2 },
  belt: { game: 'bubble', from: '사카 버블 파이터', how: '바다 화산 통과하기', ok: () => num('saka-bubble-clear') >= 3 },
  fur: { game: 'bubble', from: '사카 버블 파이터', how: '얼어붙은 바다 통과하기', ok: () => num('saka-bubble-clear') >= 4 },
  phones: { game: 'choir', from: '사카 합창단', how: '숨은 장면 하나 찾기', ok: () => num('saka-choir-best') >= 1 },
  tails: { game: 'choir', from: '사카 합창단', how: '숨은 장면 모두 찾기', ok: () => num('saka-choir-best') >= 5 },
  jet: { game: 'core', from: '사카 핵까지', how: '지구의 핵까지 파기', ok: () => peek('saka-core-save', d => d.p[0].core > 0) },
  baby: { game: 'core', from: '사카 핵까지', how: '태양의 핵까지 파기', ok: () => peek('saka-core-save', d => d.p[3].core > 0) },
  rolls: { game: 'beauty', from: '사카 뷰티숍', how: '사진 한 장 찍기', ok: () => num('saka-beauty-best') >= 1 },
  cuke: { game: 'beauty', from: '사카 뷰티숍', how: '사진 다섯 장 찍기', ok: () => num('saka-beauty-best') >= 5 },
  lamb: { game: 'care', from: '사카 케어숍', how: '전후 사진 한 장 찍기', ok: () => num('saka-care-best') >= 1 },
  post: { game: 'deep', from: '사카의 심해 우체국', how: '첫 편지 배달하기', ok: () => peek('saka-deep-save', d => d.stage >= 5) },
  mail: { game: 'deep', from: '사카의 심해 우체국', how: '광장 분수 살리기', ok: () => peek('saka-deep-save', d => d.side >= 5) },
  loupe: { game: 'antique', from: '사카 골동품 가게', how: '물건 하나 되살리기', ok: () => num('saka-antique-best') >= 1 },
  smock: { game: 'antique', from: '사카 골동품 가게', how: '물건 여섯 개 되살리기', ok: () => num('saka-antique-best') >= 6 }
};

/* ---------- 옷 그림 ----------
   옆모습 좌표는 games/dress의 옷과 같다. art: 그림, back: 몸 뒤에 그리는 부분 */
const SLOTS = ['hat', 'face', 'neck', 'body', 'tail'];
const INK = '#2B2A33';
const onHead = s => `<g transform="translate(32 -44) rotate(11)">${s}</g>`;
// 몸에 입는 옷: 몸 모양대로 잘라 낸다
const cloth = (color, extra = '') => `<g clip-path="url(#bodyClip)"><path d="M-90 -70 H-6 Q-22 0 -4 70 H-90 Q-78 0 -90 -70Z" fill="${color}" stroke="none"/>${extra}<path d="M-90 -70 Q-78 0 -90 70 M-6 -70 Q-22 0 -4 70" fill="none"/></g>`;
const bars = (xs, color, w) => xs.map(x => `<path d="M${x} -70 Q${x + 4} 0 ${x} 70" fill="none" stroke="${color}" stroke-width="${w}"/>`).join('');
const star = (x, y, r, inner = 0.48) => 'M' + Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5, k = i % 2 ? r * inner : r; return `${(x + Math.sin(a) * k).toFixed(1)} ${(y - Math.cos(a) * k).toFixed(1)}`; }).join('L') + 'Z';
const ITEMS = {
  straw: { slot: 'hat', name: '밀짚모자', say: '그늘이 생겼어.', art: onHead('<ellipse rx="48" ry="11" fill="#F2D27A"/><path d="M-26 -3 C-26 -38 26 -38 26 -3 Q0 6 -26 -3Z" fill="#F2D27A"/><path d="M-24 -9 Q0 0 24 -9" fill="none" stroke="#F27D72" stroke-width="8"/>') },
  scarf: { slot: 'neck', name: '목도리', say: '폭신해.', art: '<path d="M-16 40 L-38 80 L-17 88 L2 50Z" fill="#5FA8D3"/><path d="M-33 70 L-13 78" stroke="#fff" stroke-width="5"/><path d="M-2 -52 Q-20 0 4 53" fill="none" stroke-width="25"/><path d="M-2 -52 Q-20 0 4 53" fill="none" stroke="#5FA8D3" stroke-width="17"/><path d="M-13 -34 L1 -31 M-19 -2 L-4 -2 M-14 28 L1 24" stroke="#fff" stroke-width="5"/>' },
  chef: { slot: 'hat', name: '요리사 모자', say: '나는 요리를 못 해.', art: onHead('<path d="M-25 -12 C-52 -18 -44 -50 -22 -44 C-16 -64 16 -64 22 -44 C44 -50 52 -18 25 -12Z" fill="#fff"/><path d="M-26 -15 H26 V3 Q0 10 -26 3Z" fill="#fff"/>') },
  crown: { slot: 'hat', name: '왕관', say: '짐은 사카다.', art: onHead('<path d="M-29 3 L-35 -34 L-15 -17 L0 -44 L15 -17 L35 -34 L29 3 Q0 11 -29 3Z" fill="#FFD166"/><g stroke-width="2.5"><circle cy="-9" r="6" fill="#F27D72"/><circle cx="-17" cy="-7" r="4" fill="#5CCFDB"/><circle cx="17" cy="-7" r="4" fill="#5CCFDB"/></g>') },
  egg: { slot: 'hat', name: '알껍데기', say: '다시 들어갈까.', art: onHead('<path d="M-38 7 C-42 -36 -16 -56 0 -56 C16 -56 42 -36 38 7 L26 -4 L13 8 L0 -4 L-13 8 L-26 -4Z" fill="#FFF4D6"/><g fill="#8FC8B4" stroke="none"><circle cx="-14" cy="-28" r="5"/><circle cx="11" cy="-38" r="4"/><circle cx="18" cy="-17" r="5"/></g>') },
  duck: { slot: 'hat', name: '오리', say: '목욕탕에서 따라왔어.', art: onHead('<g transform="translate(0 -17) scale(1.45)" stroke-width="2.8"><path d="M-20 -2 C-14 0 -8 -2 -4 -4 C-8 -18 12 -24 14 -9 C15 -5 13 -3 12 -1 C18 4 14 13 4 13 H-8 C-17 13 -20 5 -20 -2Z" fill="#FFD166"/><path d="M13 -11 C20 -12 22 -7 13 -6Z" fill="#FF8A4D"/><path d="M-9 4 Q-3 10 3 4" fill="none"/><circle cx="6" cy="-12" r="1.9" fill="#2B2A33" stroke="none"/></g>') },
  snork: { slot: 'face', name: '물안경', say: '나 원래 물속에 살아.', art: '<path d="M-4 -14 L-30 -20" fill="none" stroke-width="10"/><path d="M-4 -14 L-30 -20" fill="none" stroke="#FF9F80" stroke-width="4"/><rect x="-4" y="-31" width="88" height="38" rx="16" fill="#9BE1F2" fill-opacity=".4" stroke-width="10"/><rect x="-4" y="-31" width="88" height="38" rx="16" fill="none" stroke="#FF9F80" stroke-width="4"/><path d="M50 22 Q92 30 92 2 V-66" fill="none" stroke-width="13"/><path d="M50 22 Q92 30 92 2 V-66" fill="none" stroke="#FFD166" stroke-width="6"/>' },
  mous: { slot: 'face', name: '콧수염', say: '이제 어른이야.', art: '<path d="M40 7 C32 -2 24 5 9 9 C18 20 34 17 40 11 C46 17 62 20 71 9 C56 5 48 -2 40 7Z" fill="#7A5238" stroke-width="3"/>' },
  round: { slot: 'face', name: '동그란 안경', say: '똑똑해진 것 같아.', art: '<g fill="#fff" fill-opacity=".25"><circle cx="16" cy="-12" r="18"/><circle cx="62" cy="-12" r="18"/></g><path d="M34 -14 Q39 -19 44 -14 M-2 -15 L-20 -19" fill="none"/>' },
  medal: { slot: 'neck', name: '금메달', say: '가만히 있기 대회에서 땄어.', art: `<path d="M-2 -52 Q-20 0 8 54" fill="none" stroke-width="13"/><path d="M-2 -52 Q-20 0 8 54" fill="none" stroke="#5F7FD3" stroke-width="6"/><circle cx="10" cy="62" r="17" fill="#FFD166"/><path d="${star(10, 62, 10)}" fill="#fff" stroke-width="2.5"/>` },
  bow: { slot: 'neck', name: '나비넥타이', say: '목이 어디지?', art: '<path d="M18 54 L-6 40 V69Z M18 54 L42 40 V69Z" fill="#F27D72"/><rect x="11" y="46" width="14" height="16" rx="5" fill="#F27D72"/>' },
  tube: { slot: 'body', name: '수영 튜브', say: '끼었어.', art: '<path d="M-44 -50 Q-62 0 -44 56" fill="none" stroke-width="41"/><path d="M-44 -50 Q-62 0 -44 56" fill="none" stroke="#fff" stroke-width="33"/><path d="M-44 -50 Q-62 0 -44 56" fill="none" stroke="#F27D72" stroke-width="33" stroke-linecap="butt" stroke-dasharray="22 22"/>' },
  pj: { slot: 'body', name: '별 잠옷', say: '벌써 졸려.', art: cloth('#8F86D6', [[-66, -10, 8], [-42, -30, 7], [-36, 2, 9], [-62, 18, 7], [-30, 34, 8]].map(([x, y, r]) => `<path d="${star(x, y, r)}" fill="#FFE9A8" stroke="none"/>`).join('') + bars([-20], '#fff', 4)) },
  rain: { slot: 'body', name: '노란 비옷', say: '안 젖는 물고기.', art: cloth('#FFD166', bars([-24], '#2B2A33', 3) + '<g fill="#fff" stroke-width="3"><circle cx="-33" cy="-26" r="5"/><circle cx="-31" cy="0" r="5"/><circle cx="-33" cy="27" r="5"/></g><path d="M-70 4 H-46 V22 Q-58 30 -70 20Z" fill="#F4BE45" stroke-width="3"/>') },
  dino: { slot: 'body', name: '공룡 옷', say: '어흥. 아니, 크앙.', back: '<path d="M-92 -18 L-96 -48 L-70 -32 L-66 -66 L-42 -44 L-32 -78 L-10 -48Z" fill="#FF9F80"/>', art: cloth('#8CCB6E', '<g fill="#6BAA50" stroke="none"><circle cx="-66" cy="-8" r="8"/><circle cx="-40" cy="-24" r="7"/><circle cx="-38" cy="10" r="9"/><circle cx="-62" cy="18" r="5"/></g><path d="M-90 42 Q-50 20 -4 40 V70 H-90Z" fill="#F4EBB0" stroke="none"/>') },
  ribbon: { slot: 'tail', name: '꼬리 리본', say: '뒤에 뭐 있어?', art: '<path d="M-107 0 L-125 -29 H-89Z M-107 0 L-125 29 H-89Z" fill="#FF9FC4"/><circle cx="-107" cy="0" r="8.5" fill="#FF9FC4"/>' },
  pot: { slot: 'hat', name: '냄비', say: '라면 먹던 거 아니지?', art: onHead('<path d="M-36 -12 H-46 V-22 H-36 M36 -12 H46 V-22 H36" fill="none" stroke-width="6"/><path d="M-35 4 V-32 Q0 -42 35 -32 V4 Q0 13 -35 4Z" fill="#E8B23E"/><path d="M-35 -4 Q0 5 35 -4" fill="none"/><path d="M-22 -27 Q-10 -31 0 -31" fill="none" stroke="#fff"/>') },
  apron: { slot: 'body', name: '앞치마', say: '흘려도 돼. 앞치마가 먹을 거야.', art: cloth('#FFF4D6', bars([-80, -62, -44, -26], '#F27D72', 7) + '<path d="M-66 8 H-36 V30 Q-51 40 -66 30Z" fill="#fff" stroke-width="3"/><path d="M-51 27 C-62 19 -56 12 -51 17 C-46 12 -40 19 -51 27Z" fill="#F27D72" stroke="none"/>') },
  racer: { slot: 'hat', name: '레이싱 헬멧', say: '부릉. 입으로 낸 소리야.', art: onHead('<path d="M-46 9 C-50 -48 50 -48 46 9 Q0 -7 -46 9Z" fill="#F27D72"/><path d="M-10 -33 Q0 -35 10 -33 L11 2 Q0 0 -11 2Z" fill="#fff" stroke-width="3"/><path d="M-49 9 Q0 -8 49 9" fill="none" stroke-width="13"/><path d="M-49 9 Q0 -8 49 9" fill="none" stroke="#FFD166" stroke-width="6"/>') },
  miner: { slot: 'hat', name: '광부 헬멧', say: '앞이 밝아졌어. 여전히 모르겠어.', art: onHead('<path d="M-33 0 C-34 -46 34 -46 33 0Z" fill="#FFD166"/><path d="M-13 -26 V-6 M13 -26 V-6" fill="none" stroke="#D9A52F" stroke-width="5"/><path d="M-46 2 Q0 -12 46 2 Q0 14 -46 2Z" fill="#FFD166"/><circle cy="-17" r="12" fill="#8B979B"/><circle cy="-17" r="6.5" fill="#FFF8D0" stroke-width="2.5"/>') },
  band: { slot: 'hat', name: '격투가 머리띠', say: '강해 보여? 표정은 그대로야.', art: onHead('<path d="M-42 6 C-58 -8 -72 -12 -86 -6 L-80 6 C-68 2 -58 8 -46 16Z" fill="#D9483B"/><path d="M-44 8 C-56 14 -62 24 -74 30 L-64 38 C-52 32 -46 24 -38 14Z" fill="#F27D72"/><path d="M-45 9 Q0 -9 46 9" fill="none" stroke-width="20"/><path d="M-45 9 Q0 -9 46 9" fill="none" stroke="#F27D72" stroke-width="12"/><circle cx="-43" cy="9" r="9" fill="#D9483B"/>') },
  glove: { slot: 'tail', name: '꼬리 글러브', say: '손이 없어서 꼬리에 꼈어.', art: '<path d="M-118 -24 C-130 -44 -172 -40 -174 -6 C-176 28 -146 42 -118 26Z" fill="#F27D72"/><path d="M-132 -31 C-122 -50 -146 -58 -154 -42" fill="#F27D72"/><path d="M-160 -18 Q-165 -4 -160 10" fill="none" stroke="#fff" stroke-width="6"/><path d="M-120 -26 H-102 V28 H-120Z" fill="#fff"/><path d="M-111 -14 V16" fill="none" stroke="#F27D72" stroke-width="5"/>' },
  belt: { slot: 'body', name: '챔피언 벨트', say: '내가 제일 세대. 누가 그랬지?', art: `<g clip-path="url(#bodyClip)"><path d="M-42 -62 Q-60 0 -42 66" fill="none" stroke-width="32"/><path d="M-42 -62 Q-60 0 -42 66" fill="none" stroke="#7A5238" stroke-width="24"/></g><ellipse cx="-50" cy="6" rx="23" ry="25" fill="#FFD166"/><path d="${star(-50, 5, 15)}" fill="#fff" stroke-width="3"/>` },
  fur: { slot: 'hat', name: '털모자', say: '귀가 없는데 귀마개가 있어.', art: onHead('<path d="M-40 -4 C-58 2 -60 34 -46 40 C-34 42 -28 24 -28 4Z M40 -4 C58 2 60 34 46 40 C34 42 28 24 28 4Z" fill="#FFF4D6"/><path d="M-38 -6 C-42 -54 42 -54 38 -6Z" fill="#5FA8D3"/><path d="M-42 -20 Q0 -32 42 -20 C52 -16 50 4 42 6 Q0 -6 -42 6 C-50 4 -52 -16 -42 -20Z" fill="#FFF4D6"/><circle cy="-46" r="11" fill="#FFF4D6"/><path d="M-26 -13 L-22 -4 M-2 -18 V-9 M22 -14 L20 -5" fill="none" stroke="#D9C79A" stroke-width="3"/>') },
  phones: { slot: 'hat', name: '헤드폰', say: '아무것도 안 틀었어.', art: onHead('<path d="M-55 32 C-60 -26 60 -26 55 32" fill="none" stroke-width="14"/><path d="M-55 32 C-60 -26 60 -26 55 32" fill="none" stroke="#F27D72" stroke-width="6"/><rect x="-66" y="18" width="18" height="34" rx="8" fill="#F27D72"/><rect x="48" y="18" width="18" height="34" rx="8" fill="#F27D72"/>') },
  tails: { slot: 'body', name: '지휘자 연미복', say: '다 같이. 하나, 둘, 삐.', art: cloth('#4B5578', '<path d="M-6 -70 Q-22 0 -4 70 H-28 Q-44 0 -28 -70Z" fill="#fff" stroke-width="3"/><path d="M-28 -70 L-54 -22 L-38 -2 L-50 14 L-34 50" fill="#353C59" stroke-width="3"/><g fill="#FFD166" stroke-width="2.5"><circle cx="-62" cy="14" r="5"/><circle cx="-56" cy="32" r="5"/></g>') },
  jet: { slot: 'body', name: '로켓 배낭', say: '불은 안 나와. 다행이야.', back: '<path d="M-74 -78 L-92 -96 V-58Z" fill="#F27D72"/><path d="M-82 -84 H-34 C-16 -84 -6 -70 -2 -62 C-6 -54 -16 -40 -34 -40 H-82Z" fill="#fff"/><path d="M-82 -78 H-92 V-46 H-82Z" fill="#8B979B"/><path d="M-50 -84 V-40" fill="none"/><circle cx="-30" cy="-64" r="8" fill="#5CCFDB" stroke-width="3"/>', art: `<g clip-path="url(#bodyClip)"><path d="M-22 -66 Q-40 0 -22 66 M-68 -66 Q-76 0 -68 66" fill="none" stroke-width="21"/><path d="M-22 -66 Q-40 0 -22 66 M-68 -66 Q-76 0 -68 66" fill="none" stroke="#F27D72" stroke-width="13"/></g><rect x="-42" y="-6" width="20" height="18" rx="5" fill="#FFD166" stroke-width="3"/>` },
  baby: { slot: 'hat', name: '아기 별', say: '따라왔어. 이름은 아직 없어.', art: onHead(`<path d="${star(0, -32, 25, 0.58)}" fill="#FFE27A"/><g class="face" stroke="none"><circle cx="-6" cy="-33" r="2.6" fill="#2B2A33"/><circle cx="6" cy="-33" r="2.6" fill="#2B2A33"/><circle cx="-10.5" cy="-27" r="2.6" fill="#F7A8A0"/><circle cx="10.5" cy="-27" r="2.6" fill="#F7A8A0"/><path d="M-2.5 -27.5 H2.5" fill="none" stroke="#2B2A33" stroke-width="2.4"/></g><path d="M-36 -18 L-42 -14 M36 -18 L42 -14" fill="none" stroke="#FFD166" stroke-width="4"/>`) },
  rolls: { slot: 'hat', name: '헤어롤', say: '머리카락은 없지만 기분이 말렸어.', art: onHead('<g transform="translate(-30 -8) rotate(-22)"><rect x="-16" y="-13" width="32" height="26" rx="8" fill="#B58CF0"/><path d="M-7 -12 V12 M1 -12 V12 M9 -12 V12" fill="none" stroke="#fff" stroke-width="3" stroke-opacity=".75" stroke-linecap="butt"/><rect x="-16" y="-13" width="32" height="26" rx="8" fill="none"/></g><g transform="translate(30 -8) rotate(22)"><rect x="-16" y="-13" width="32" height="26" rx="8" fill="#5CCFDB"/><path d="M-7 -12 V12 M1 -12 V12 M9 -12 V12" fill="none" stroke="#fff" stroke-width="3" stroke-opacity=".75" stroke-linecap="butt"/><rect x="-16" y="-13" width="32" height="26" rx="8" fill="none"/></g><g transform="translate(0 -13) rotate(0)"><rect x="-16" y="-13" width="32" height="26" rx="8" fill="#FF9FC4"/><path d="M-7 -12 V12 M1 -12 V12 M9 -12 V12" fill="none" stroke="#fff" stroke-width="3" stroke-opacity=".75" stroke-linecap="butt"/><rect x="-16" y="-13" width="32" height="26" rx="8" fill="none"/></g>') },
  cuke: { slot: 'face', name: '오이 안경', say: '앞이 안 보여. 근데 시원해.', art: '<path d="M-4 -14 L-28 -19 M34 -13 H44" fill="none"/><circle cx="16" cy="-12" r="19" fill="#DDF3C4"/><circle cx="16" cy="-12" r="15.5" fill="none" stroke="#6DB35C" stroke-width="5"/><g fill="#fff" stroke="#A9CF8A" stroke-width="1.6"><ellipse cx="16" cy="-19.2" rx="2" ry="3.4"/><ellipse cx="9.5" cy="-8.2" rx="2" ry="3.4"/><ellipse cx="22.5" cy="-8.2" rx="2" ry="3.4"/></g><circle cx="62" cy="-12" r="19" fill="#DDF3C4"/><circle cx="62" cy="-12" r="15.5" fill="none" stroke="#6DB35C" stroke-width="5"/><g fill="#fff" stroke="#A9CF8A" stroke-width="1.6"><ellipse cx="62" cy="-19.2" rx="2" ry="3.4"/><ellipse cx="55.5" cy="-8.2" rx="2" ry="3.4"/><ellipse cx="68.5" cy="-8.2" rx="2" ry="3.4"/></g>' },
  lamb: { slot: 'hat', name: '양머리', say: '매애. 아니, 밤바.', art: onHead('<path d="M-44 7 C-50 -44 50 -44 44 7 Q0 -11 -44 7Z" fill="#FFF9EC"/><path d="M-40 -4 Q0 -21 40 -4" fill="none" stroke="#FFC3D2" stroke-width="5"/><path d="M-29 -18 Q0 -28 29 -18" fill="none" stroke="#CDE8B5" stroke-width="4"/><g transform="translate(-47 3) scale(-1 1)"><circle r="17" fill="#FFF9EC"/><path d="M9 2 C9 -9 -7 -10 -8 1 C-8 8 3 8 3 2 C3 -2 -3 -2 -3 1" fill="none" stroke-width="3"/></g><g transform="translate(47 3) scale(1 1)"><circle r="17" fill="#FFF9EC"/><path d="M9 2 C9 -9 -7 -10 -8 1 C-8 8 3 8 3 2 C3 -2 -3 -2 -3 1" fill="none" stroke-width="3"/></g>') },
  post: { slot: 'hat', name: '우체부 모자', say: '편지 왔어. 내 건 아니야.', art: onHead('<path d="M-38 -4 C-48 -50 48 -50 38 -4 Q0 -16 -38 -4Z" fill="#5B8FD9"/><path d="M-39 -16 Q0 -28 39 -16 L38 -2 Q0 -14 -38 -2Z" fill="#35599C"/><g class="face"><path d="M-37 -3 Q0 -15 37 -3 Q46 10 28 9 Q0 -1 -28 9 Q-46 10 -37 -3Z" fill="#35599C"/><rect x="-12" y="-38" width="24" height="17" rx="2" fill="#FFF6DF" stroke-width="3"/><path d="M-11 -36 L0 -28 L11 -36" fill="none" stroke-width="2.5"/></g>') },
  mail: { slot: 'body', name: '편지 가방', say: '무거워 보이지만 한 통 들었어.', art: '<g clip-path="url(#bodyClip)"><path d="M-4 -66 Q-26 0 -58 40" fill="none" stroke-width="17"/><path d="M-4 -66 Q-26 0 -58 40" fill="none" stroke="#B9783F" stroke-width="9"/></g><path d="M-78 12 L-72 -4 L-38 -8 L-36 10Z" fill="#FFF6DF" stroke-width="3"/><rect x="-84" y="8" width="54" height="42" rx="7" fill="#D9954E"/><path d="M-84 14 Q-84 8 -77 8 H-37 Q-30 8 -30 14 L-38 32 H-76Z" fill="#B9783F"/><circle cx="-57" cy="31" r="5" fill="#FFD166" stroke-width="3"/>' },
  loupe: { slot: 'face', name: '돋보기 안경', say: '다 크게 보여. 간식도 크게 보여.', art: '<path d="M-4 -15 L-30 -20" fill="none" stroke-width="10"/><path d="M-4 -15 L-30 -20" fill="none" stroke="#E8B94E" stroke-width="4"/><path d="M34 -14 H44" fill="none" stroke-width="7"/><circle cx="15" cy="-12" r="22" fill="#E8B94E"/><circle cx="15" cy="-12" r="17" fill="#E4F6FA" stroke-width="3"/><circle cx="15" cy="-12" r="9" fill="#2B2A33" stroke="none"/><path d="M4.5 -17.7 Q7.4 -24.9 15 -25.3" fill="none" stroke="#fff" stroke-width="3.5"/><circle cx="63" cy="-12" r="22" fill="#E8B94E"/><circle cx="63" cy="-12" r="17" fill="#E4F6FA" stroke-width="3"/><circle cx="63" cy="-12" r="9" fill="#2B2A33" stroke="none"/><path d="M52.5 -17.7 Q55.4 -24.9 63 -25.3" fill="none" stroke="#fff" stroke-width="3.5"/>' },
  smock: { slot: 'body', name: '가게 앞치마', say: '주머니에 붓이 있어. 꺼낼 손은 없어.', art: cloth('#5E9A7C', bars([-84, -14], '#FFF4D6', 6) + '<path d="M-64 -6 L-72 -34 L-63 -37 L-56 -6Z" fill="#C4683F" stroke-width="3"/><path d="M-50 -6 V-30 Q-45 -38 -40 -30 V-6Z" fill="#FFD166" stroke-width="3"/><path d="M-72 -6 H-32 V26 Q-52 36 -72 24Z" fill="#3C6E58" stroke-width="3"/><path d="M-52 2 C-58 -4 -62 6 -52 13 C-42 6 -46 -4 -52 2Z" fill="#FFD166" stroke="none"/>') }
};
// 정면을 볼 때의 얼굴과 목. 모자는 옆모습 그림을 머리 위로 옮겨 쓴다. 몸과 꼬리는 얼굴에 가려 안 보인다
const FRONT = {
  loupe: '<path d="M-20 -12 Q0 -20 20 -12" fill="none" stroke-width="10"/><path d="M-20 -12 Q0 -20 20 -12" fill="none" stroke="#E8B94E" stroke-width="4"/><circle cx="-40" cy="-10" r="26" fill="#E8B94E"/><circle cx="-40" cy="-10" r="21" fill="#E4F6FA" stroke-width="3"/><circle cx="-40" cy="-10" r="10.5" fill="#2B2A33" stroke="none"/><path d="M-52.6 -16.9 Q-49.2 -25.6 -40 -26.1" fill="none" stroke="#fff" stroke-width="3.5"/><circle cx="40" cy="-10" r="26" fill="#E8B94E"/><circle cx="40" cy="-10" r="21" fill="#E4F6FA" stroke-width="3"/><circle cx="40" cy="-10" r="10.5" fill="#2B2A33" stroke="none"/><path d="M27.4 -16.9 Q30.8 -25.6 40 -26.1" fill="none" stroke="#fff" stroke-width="3.5"/>',
  scarf: '<path d="M22 58 L30 94 L52 89 L42 52Z" fill="#5FA8D3"/><path d="M29 82 L49 77" stroke="#fff" stroke-width="5"/><path d="M-60 38 Q0 84 60 38" fill="none" stroke-width="25"/><path d="M-60 38 Q0 84 60 38" fill="none" stroke="#5FA8D3" stroke-width="17"/><path d="M-36 46 L-41 58 M0 54 V67 M36 46 L41 58" stroke="#fff" stroke-width="5"/>',
  snork: '<path d="M58 22 Q84 24 84 0 V-64" fill="none" stroke-width="13"/><path d="M58 22 Q84 24 84 0 V-64" fill="none" stroke="#FFD166" stroke-width="6"/><rect x="-64" y="-34" width="128" height="44" rx="19" fill="#9BE1F2" fill-opacity=".4" stroke-width="10"/><rect x="-64" y="-34" width="128" height="44" rx="19" fill="none" stroke="#FF9F80" stroke-width="4"/>',
  round: '<g fill="#fff" fill-opacity=".25"><circle cx="-40" cy="-10" r="22"/><circle cx="40" cy="-10" r="22"/></g><path d="M-18 -12 Q0 -20 18 -12" fill="none"/>',
  mous: `<g transform="translate(0 1) scale(1.4 1.3) translate(-40 0)">${ITEMS.mous.art}</g>`,
  bow: `<g transform="translate(0 58) scale(1.2) translate(-18 -54)">${ITEMS.bow.art}</g>`,
  medal: `<path d="M-30 50 L0 66 L30 50" fill="none" stroke-width="13"/><path d="M-30 50 L0 66 L30 50" fill="none" stroke="#5F7FD3" stroke-width="6"/><circle cy="70" r="17" fill="#FFD166"/><path d="${star(0, 70, 10)}" fill="#fff" stroke-width="2.5"/>`,
  cuke: '<path d="M-18 -12 Q0 -20 18 -12" fill="none"/><circle cx="-40" cy="-10" r="22" fill="#DDF3C4"/><circle cx="-40" cy="-10" r="18.5" fill="none" stroke="#6DB35C" stroke-width="5"/><g fill="#fff" stroke="#A9CF8A" stroke-width="1.6"><ellipse cx="-40" cy="-18.4" rx="2" ry="3.4"/><ellipse cx="-47.5" cy="-5.6" rx="2" ry="3.4"/><ellipse cx="-32.5" cy="-5.6" rx="2" ry="3.4"/></g><circle cx="40" cy="-10" r="22" fill="#DDF3C4"/><circle cx="40" cy="-10" r="18.5" fill="none" stroke="#6DB35C" stroke-width="5"/><g fill="#fff" stroke="#A9CF8A" stroke-width="1.6"><ellipse cx="40" cy="-18.4" rx="2" ry="3.4"/><ellipse cx="32.5" cy="-5.6" rx="2" ry="3.4"/><ellipse cx="47.5" cy="-5.6" rx="2" ry="3.4"/></g>'
};
// 뒤에서 볼 때 (레이싱). 몸에 입는 옷은 동그란 뒷모습을 덮고, 나머지는 꼬리보다 앞에 온다
const BACK_CLIP = '<clipPath id="backClip"><ellipse rx="70" ry="58"/></clipPath>';
const backCloth = (color, extra) => `${BACK_CLIP}<g clip-path="url(#backClip)"><rect x="-80" y="-70" width="160" height="140" fill="${color}" stroke="none"/>${extra}</g><ellipse rx="70" ry="58" fill="none"/>`;
const REAR_BODY = {
  smock: '<path d="M-66 -8 Q0 14 66 -8" fill="none" stroke-width="17"/><path d="M-66 -8 Q0 14 66 -8" fill="none" stroke="#5E9A7C" stroke-width="10"/><path d="M0 4 L-26 -12 V22Z M0 4 L26 -12 V22Z" fill="#5E9A7C"/><circle cy="4" r="8" fill="#FFD166"/>',
  mail: '<path d="M34 -52 Q6 4 -34 40" fill="none" stroke-width="17"/><path d="M34 -52 Q6 4 -34 40" fill="none" stroke="#B9783F" stroke-width="9"/><path d="M-62 14 L-56 -2 L-22 -6 L-20 12Z" fill="#FFF6DF" stroke-width="3"/><rect x="-68" y="10" width="54" height="42" rx="7" fill="#D9954E"/><path d="M-68 16 Q-68 10 -61 10 H-21 Q-14 10 -14 16 L-22 34 H-60Z" fill="#B9783F"/><circle cx="-41" cy="33" r="5" fill="#FFD166" stroke-width="3"/>',
  jet: '<path d="M-26 -50 Q-46 0 -38 46 M26 -50 Q46 0 38 46" fill="none" stroke-width="17"/><path d="M-26 -50 Q-46 0 -38 46 M26 -50 Q46 0 38 46" fill="none" stroke="#F27D72" stroke-width="9"/><path d="M-16 -62 L-50 -50 L-44 -76Z M16 -62 L50 -50 L44 -76Z M-8 -80 L0 -106 L8 -80Z" fill="#F27D72"/><circle cy="-62" r="25" fill="#fff"/><circle cy="-62" r="14" fill="#8B979B"/><path d="M-9 -62 H9 M0 -71 V-53" fill="none" stroke-width="3"/>',
  tails: backCloth('#4B5578', '<path d="M0 10 L-18 70 M0 10 L18 70" fill="none"/><path d="M-72 2 Q0 24 72 2" fill="none" stroke-width="3"/><g fill="#FFD166" stroke-width="3"><circle cx="-28" cy="18" r="6"/><circle cx="28" cy="18" r="6"/></g>'),
  belt: '<ellipse rx="67" ry="55" fill="none" stroke-width="25"/><ellipse rx="67" ry="55" fill="none" stroke="#7A5238" stroke-width="17"/>',
  tube: '<ellipse rx="68" ry="56" fill="none" stroke-width="31"/><ellipse rx="68" ry="56" fill="none" stroke="#fff" stroke-width="23"/><ellipse rx="68" ry="56" fill="none" stroke="#F27D72" stroke-width="23" stroke-linecap="butt" stroke-dasharray="32.6 32.6"/>',
  pj: backCloth('#8F86D6', [[-44, -14, 9], [-22, -40, 7], [30, -36, 9], [48, 2, 8], [-34, 26, 8], [30, 32, 9]].map(([x, y, r]) => `<path d="${star(x, y, r)}" fill="#FFE9A8" stroke="none"/>`).join('')),
  rain: backCloth('#FFD166', '<path d="M0 -60 V60" fill="none" stroke-width="3"/><path d="M-72 22 Q0 46 72 22" fill="none" stroke="#fff" stroke-width="9"/>'),
  apron: '<path d="M-66 -8 Q0 14 66 -8" fill="none" stroke-width="15"/><path d="M-66 -8 Q0 14 66 -8" fill="none" stroke="#FFF4D6" stroke-width="8"/><path d="M0 4 L-26 -12 V22Z M0 4 L26 -12 V22Z" fill="#FFF4D6"/><circle cy="4" r="8" fill="#F27D72"/>',
  dino: '<path d="M-30 -48 L-36 -74 L-14 -62 L0 -88 L14 -62 L36 -74 L30 -48Z" fill="#FF9F80"/>' + backCloth('#8CCB6E', '<g fill="#6BAA50" stroke="none"><circle cx="-42" cy="-10" r="9"/><circle cx="-24" cy="-34" r="7"/><circle cx="36" cy="-26" r="9"/><circle cx="46" cy="10" r="7"/><circle cx="-36" cy="26" r="8"/></g>')
};
const REAR = {
  loupe: '<path d="M-69 -12 Q0 -4 69 -12" fill="none" stroke-width="9"/><path d="M-69 -12 Q0 -4 69 -12" fill="none" stroke="#E8B94E" stroke-width="4"/>',
  glove: '<path d="M-24 14 C-34 -24 -14 -42 4 -40 C28 -38 34 -10 26 14Z" fill="#F27D72"/><path d="M-22 -8 C-40 -14 -38 12 -23 12" fill="#F27D72"/><path d="M-20 12 H24 V30 H-20Z" fill="#fff"/>',
  ribbon: '<path d="M0 4 L-25 -14 V22Z M0 4 L25 -14 V22Z" fill="#FF9FC4"/><circle cy="4" r="8.5" fill="#FF9FC4"/>',
  scarf: '<path d="M-60 38 Q0 84 60 38" fill="none" stroke-width="25"/><path d="M-60 38 Q0 84 60 38" fill="none" stroke="#5FA8D3" stroke-width="17"/><path d="M-36 46 L-41 58 M0 54 V67 M36 46 L41 58" stroke="#fff" stroke-width="5"/>',
  snork: '<path d="M-68 -14 Q0 -2 68 -14" fill="none" stroke-width="12"/><path d="M-68 -14 Q0 -2 68 -14" fill="none" stroke="#FF9F80" stroke-width="5"/><path d="M-80 6 V-64" fill="none" stroke-width="13"/><path d="M-80 6 V-64" fill="none" stroke="#FFD166" stroke-width="6"/>'
};
const BODY = 'M-115 0 C-80 -40 -30 -58 15 -52 C60 -46 80 -20 80 4 C80 36 45 54 5 54 C-40 54 -85 30 -115 0Z';

/* ---------- 얻은 옷과 입은 옷 ---------- */
const KEY = 'saka-closet';
const ids = Object.keys(REWARDS);
let have = [], fresh = [], wear = {}; // fresh: 얻고 나서 아직 옷장에서 안 본 옷
function load() {
  have = []; fresh = []; wear = {};
  try {
    const s = JSON.parse(store.get(KEY)) || {};
    if (Array.isArray(s.have)) have = ids.filter(id => s.have.includes(id));
    if (Array.isArray(s.fresh)) fresh = have.filter(id => s.fresh.includes(id));
    for (const slot of SLOTS) { const id = (s.wear || {})[slot]; if (have.includes(id) && ITEMS[id].slot === slot) wear[slot] = id; }
  } catch { /* 저장된 내용이 망가졌으면 처음부터 */ }
}
const save = () => store.set(KEY, JSON.stringify({ have, fresh, wear }));
function check() { // 게임 기록을 보고 새로 얻은 옷을 넣는다. 한 번 얻은 옷은 게임을 처음부터 다시 해도 남는다
  load();
  const got = ids.filter(id => !have.includes(id) && REWARDS[id].ok());
  if (got.length) { have = ids.filter(id => have.includes(id) || got.includes(id)); fresh.push(...got); save(); }
  return got;
}
function toggle(id) { // 입거나 벗는다
  if (!have.includes(id)) return false;
  const slot = ITEMS[id].slot;
  if (wear[slot] === id) delete wear[slot]; else wear[slot] = id;
  save();
  return wear[slot] === id;
}
const seen = () => { if (fresh.length) { fresh = []; save(); } };

/* ---------- 그리기 ---------- */
let clipNo = 0;
const finish = s => { // 묶음마다 다른 이름의 오려내기 틀을 쓴다 (한 화면에 여러 개를 그려도 섞이지 않게)
  const id = 'sakaClip' + clipNo++;
  return `<g stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">${/bodyClip/.test(s) ? `<clipPath id="${id}"><path d="${BODY}"/></clipPath>` : ''}${s.replaceAll('bodyClip', id).replaceAll('backClip', id + 'b')}</g>`;
};
const art = slot => wear[slot] ? ITEMS[wear[slot]].art : '';
const front = slot => slot === 'hat'
  ? (wear.hat ? `<g transform="translate(0 -50) scale(1.25) rotate(-11) translate(-32 44)">${ITEMS[wear.hat].art}</g>` : '')
  : FRONT[wear[slot]] || '';
const LAYERS = { // 옆모습은 back → (꼬리, 몸) → mid → (눈, 입) → face → hat 순서로 겹친다
  back: () => wear.body ? ITEMS[wear.body].back || '' : '',
  mid: () => (wear.body ? (wear.body === 'tube' ? '' : art('body')) + `<path d="${BODY}" fill="none"/>` + (wear.body === 'tube' ? art('body') : '') : '') + art('tail') + art('neck'),
  face: () => art('face'),
  hat: () => art('hat'),
  front: () => front('neck') + front('face') + front('hat'),
  rearBody: () => (REAR_BODY[wear.body] || '') + (REAR[wear.face] || ''),
  rear: () => (REAR[wear.tail] || '') + (REAR[wear.neck] || '') +
    (wear.hat ? `<g transform="scale(-1 1)">${front('hat').replace(/<circle cy="-17"[^>]*>|<g class="face".*?<\/g>/g, '')}</g>` : ''), // 광부 헬멧의 전등과 아기 별의 얼굴은 앞에만 있다
  side: () => Object.keys(wear).length ? whole() : '' // 몸까지 모두 그린 옆모습. 사카를 그림 한 장으로 쓰는 게임용
};
const SIDE_EYES = '<g fill="#fff" stroke-width="3"><circle cx="16" cy="-12" r="12"/><circle cx="62" cy="-12" r="12"/></g><g fill="#2B2A33" stroke="none"><circle cx="18" cy="-12" r="5"/><circle cx="64" cy="-12" r="5"/><ellipse cx="35" cy="0" rx="2.4" ry="3"/><ellipse cx="45" cy="0" rx="2.4" ry="3"/></g><path d="M28 12 H52 L40 31Z" fill="#111116" stroke="#111116" stroke-width="3"/>';
const whole = () => LAYERS.back() +
  `<path d="M-104 0 C-122 -8 -134 -30 -154 -32 C-147 -12 -147 12 -154 32 C-134 30 -122 8 -104 0Z" fill="#A7ADB3"/><path d="${BODY}" fill="#C5CACE"/><path d="M-113 1 C-60 18 0 26 79 12 C76 38 45 54 5 54 C-40 54 -85 30 -113 1Z" fill="#F1F2EF" stroke="none"/><path d="${BODY}" fill="none"/><path d="M-44 -22 l-10 7 M-50 -4 l-10 7 M-70 -12 l-8 6" fill="none" stroke-width="3"/>` +
  LAYERS.mid() + SIDE_EYES + LAYERS.face() + LAYERS.hat();
const sideSvg = () => finish(whole());
// 옷까지 입은 정면과 뒷모습 (첫 화면용)
const frontSvg = () => finish('<ellipse rx="70" ry="58" fill="#C5CACE"/><path d="M-69 10 Q0 32 69 10 C62 42 34 58 0 58 C-34 58 -62 42 -69 10Z" fill="#F1F2EF" stroke="none"/><ellipse rx="70" ry="58" fill="none"/><g fill="#fff"><circle cx="-40" cy="-10" r="15"/><circle cx="40" cy="-10" r="15"/></g><g fill="#2B2A33" stroke="none"><circle cx="-40" cy="-10" r="6"/><circle cx="40" cy="-10" r="6"/><ellipse cx="-8" rx="3" ry="4"/><ellipse cx="8" rx="3" ry="4"/></g><path d="M-18 14 H18 L0 41Z" fill="#111116" stroke="#111116" stroke-width="3"/>' + LAYERS.front());
const rearSvg = () => finish('<ellipse rx="70" ry="58" fill="#C5CACE"/><path d="M-66 20 Q0 40 66 20 C58 45 32 58 0 58 C-32 58 -58 45 -66 20Z" fill="#F1F2EF" stroke="none"/><ellipse rx="70" ry="58" fill="none"/>' + LAYERS.rearBody() +
  '<ellipse cx="1" cy="4" rx="15" ry="17" fill="#C5CACE"/><path d="M1 -6 Q6 -20 18 -38 Q15 4 18 46 Q6 28 1 14 Q-4 4 1 -6Z" fill="#A7ADB3"/>' + LAYERS.rear());
const itemSvg = id => finish((ITEMS[id].back || '') + ITEMS[id].art);

/* 게임용: 입은 옷을 미리 그림으로 구워 두고 캔버스에 겹친다. 좌표는 drawFishSide, drawFishFront와 같다 */
const BOX = { x: -180, y: -150, w: 310, h: 260, k: 2 };
const sheet = {};
function bake() {
  for (const name in LAYERS) {
    delete sheet[name];
    const s = LAYERS[name]();
    if (!s) continue;
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas');
      c.width = BOX.w * BOX.k; c.height = BOX.h * BOX.k;
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      sheet[name] = c;
    };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${BOX.w * BOX.k}" height="${BOX.h * BOX.k}" viewBox="${BOX.x} ${BOX.y} ${BOX.w} ${BOX.h}">${finish(s)}</svg>`);
  }
}
function draw(ctx, name) { // 그릴 옷이 있었으면 true
  if (!sheet[name]) return false;
  const q = ctx.imageSmoothingQuality;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(sheet[name], BOX.x, BOX.y, BOX.w, BOX.h);
  ctx.imageSmoothingQuality = q;
  return true;
}

function fit(svg) { // itemSvg를 넣은 <svg>를 옷 크기에 맞춘다. 화면에 붙인 뒤에 부른다
  const b = svg.firstElementChild.getBBox(), cloth = svg.querySelector('clipPath');
  const [x, y, w, h] = cloth ? [-95, b.y < -72 ? b.y : -56, 97, b.y < -72 ? 54 - b.y : 112] : [b.x, b.y, b.width, b.height];
  svg.setAttribute('viewBox', `${x - 6} ${y - 6} ${w + 12} ${h + 12}`);
}

/* ---------- 게임 안에서 새 옷을 얻는 장면 ----------
   게임이 기록을 저장하면 곧 알아채고, 선물 상자를 열어 보여 준다. 누르지 않아도 사라진다 */
const GIFT = {
  look: 700,     // 새 옷이 생겼는지 살피는 간격 (1000 = 1초)
  stay: 5500,    // 선물이 떠 있는 시간
  worn: 1300,    // '입기'를 누른 뒤 떠 있는 시간
  volume: 0.09   // 효과음 크기
};
const GIFT_CSS = `
.sakaGift { position: fixed; z-index: 9999; left: 50%; top: calc(72px + env(safe-area-inset-top)); width: max-content; max-width: calc(100vw - 20px); box-sizing: border-box; transform: translateX(-50%); display: flex; align-items: center; gap: 12px; padding: 8px 12px 8px 8px; border: 4px solid ${INK}; border-radius: 16px; background: #F1F2EF; color: ${INK}; font-family: "Malgun Gothic", "Apple SD Gothic Neo", sans-serif; font-size: 14px; line-height: 1.35; text-align: left; word-break: keep-all; pointer-events: none; animation: sakaGiftIn .35s cubic-bezier(.3, 1.5, .6, 1) both; }
.sakaGift.saka-bye { opacity: 0; transition: opacity .25s; }
.sakaGift b { display: block; font-size: 18px; }
.sakaGift .saka-box { position: relative; flex: none; width: 76px; height: 76px; }
.sakaGift .saka-box svg { position: absolute; display: block; overflow: visible; }
.sakaGift .saka-pack { inset: 0; width: 100%; height: 100%; }
.sakaGift .saka-item { left: 13px; top: 0; width: 50px; height: 46px; animation: sakaGiftItem .5s .65s cubic-bezier(.3, 1.6, .6, 1) both; }
.sakaGift .saka-lid { transform-origin: 66px 42px; animation: sakaGiftLid .4s .5s ease-out both; }
.sakaGift button { flex: none; pointer-events: auto; min-width: 60px; min-height: 48px; margin: 0; padding: 6px 12px; border: 3px solid ${INK}; border-radius: 12px; background: #FFD166; color: ${INK}; font: inherit; font-size: 16px; font-weight: 700; cursor: pointer; touch-action: manipulation; }
.sakaGift button:focus-visible { outline: 4px solid #5CCFDB; outline-offset: 2px; }
@keyframes sakaGiftIn { from { opacity: 0; transform: translate(-50%, -30px) scale(.8); } to { opacity: 1; transform: translateX(-50%); } }
@keyframes sakaGiftItem { from { opacity: 0; transform: translateY(34px) scale(.3); } to { opacity: 1; transform: none; } }
@keyframes sakaGiftLid { from { transform: none; } to { transform: translate(7px, 0) rotate(74deg); } }
@media (prefers-reduced-motion: reduce) { .sakaGift, .sakaGift .saka-item, .sakaGift .saka-lid { animation-duration: .01s; animation-delay: 0s; } }`;
function chime() { // 짧은 도미솔도
  if (store.get('saka-muted') === '1') return;
  try {
    const a = new (window.AudioContext || window.webkitAudioContext)();
    if (a.state === 'suspended') a.resume().catch(() => {});
    [523, 659, 784, 1047].forEach((f, i) => {
      const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + 0.5 + i * 0.09;
      o.type = 'triangle'; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(GIFT.volume, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
      o.connect(g).connect(a.destination); o.start(t); o.stop(t + 0.32);
    });
    setTimeout(() => a.close().catch(() => {}), 1600);
  } catch { /* 소리를 못 내는 환경 */ }
}
const queue = [];
let gift = null;
const host = () => [...document.querySelectorAll('dialog[open]')].pop() || document.body; // 안내 창이 떠 있으면 그 위에 보여 준다
function showGift() {
  if (gift || !queue.length) return;
  const id = queue.shift(), el = document.createElement('div');
  gift = el; el.className = 'sakaGift'; el.setAttribute('role', 'status');
  el.innerHTML = `<div class="saka-box" aria-hidden="true"><svg class="saka-pack" viewBox="0 0 76 76" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"><path d="M13 46 H63 V72 H13Z" fill="#F27D72"/><path d="M33 46 H43 V72 H33Z" fill="#FFD166"/><g class="saka-lid"><path d="M9 36 H67 V47 H9Z" fill="#F27D72"/><path d="M32 36 H44 V47 H32Z" fill="#FFD166"/></g></svg><svg class="saka-item">${itemSvg(id)}</svg></div><div>오락실 옷장에 새 옷!<b>${ITEMS[id].name}</b></div><button type="button">입기</button>`;
  host().append(el);
  fit(el.querySelector('.saka-item'));
  chime();
  let timer = 0;
  const leave = ms => { clearTimeout(timer); timer = setTimeout(() => { el.classList.add('saka-bye'); setTimeout(() => { el.remove(); gift = null; showGift(); }, 260); }, ms); };
  const button = el.querySelector('button');
  button.onclick = () => {
    load();
    if (!Object.values(wear).includes(id)) toggle(id);
    fresh = fresh.filter(f => f !== id); save();
    bake();
    button.disabled = true; button.textContent = '입었어!';
    leave(GIFT.worn);
  };
  // 입기를 누른 것이 게임 조작으로 넘어가지 않게 한다
  for (const type of ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'touchstart', 'touchend', 'click', 'keydown', 'keyup']) el.addEventListener(type, e => { if (e.key !== 'Tab') e.stopPropagation(); });
  leave(GIFT.stay);
}
function watch() {
  const css = document.createElement('style');
  css.textContent = GIFT_CSS;
  document.head.append(css);
  check(); // 들어오기 전에 이미 얻은 옷은 첫 화면의 옷장에서 알려 준다
  setInterval(() => {
    if (document.hidden) return;
    if (gift && gift.parentNode !== host()) host().append(gift); // 창이 열리거나 닫히면 옮겨 간다
    queue.push(...check());
    showGift();
  }, GIFT.look);
}

load();
window.SakaCloset = {
  ids, ITEMS, REWARDS, check, watch, toggle, seen, bake, draw, fit, sideSvg, frontSvg, rearSvg, itemSvg,
  get have() { return have; }, get fresh() { return fresh; }, get wear() { return wear; }
};
})();
