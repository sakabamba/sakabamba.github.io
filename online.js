/* 사카밤바 오락실 온라인: 모두의 플레이 수와, 헤엄과 레이싱 카드에 나오는 1등과 내 등수.
   첫 화면에서만 쓴다. 인터넷이 안 되거나 이 파일이 없어도 게임은 그대로 된다.
   이름은 아래 낱말 두 개로 저절로 지어 주고, 본인이 낱말을 골라 바꿀 수 있다. 직접 적는 칸은 없다.
   서버의 잠금 규칙은 firebase-rules.json에 있다. */
(() => {
'use strict';
/* ========== 자주 바꾸는 값 ========== */
const SERVER = 'https://saka-arcade-default-rtdb.asia-southeast1.firebasedatabase.app';
const SITE = 'sakabamba.github.io'; // 이 주소에서만 기록을 보낸다. 내 PC에서 시험한 것은 세지 않는다
const WAIT = 8000;                  // 서버 대답을 기다리는 시간(1000 = 1초)
const TOP = 50;                     // 몇 명까지 받아와서 내 등수를 세나
const KEEP = 7 * 24 * 3600 * 1000;  // 기록을 며칠 동안 보여 주나(7일). 바꾸면 firebase-rules.json의 604800000도 바꾼다
// 카드에 1등과 내 등수가 나오는 게임. key: 게임이 기록을 저장한 이름, low: 작을수록 좋은 기록
// 여기에 게임을 더하면 firebase-rules.json의 scores에도 더하고 서버에 다시 붙여 넣는다
const BOARDS = {
  swim: { game: 'swim', name: '헤엄', key: 'saka-best', unit: '점' },
  race: { game: 'race', name: '레이싱', key: 'saka-race-best', unit: '초', low: true }
};
// 이름에 쓰는 낱말. "졸린 문어"처럼 된다. 서버에는 순서 번호만 저장하므로 중간에 넣거나 지우지 말고 맨 뒤에만 더한다 (100개까지)
const WORDS = ['졸린', '멍한', '배고픈', '느긋한', '용감한', '반짝이는', '폭신한', '궁금한', '동그란', '씩씩한', '조용한', '신난',
  '둥둥 뜬', '말랑한', '엉뚱한', '빠른', '느린', '부끄러운', '당당한', '심심한', '따뜻한', '시원한', '납작한', '커다란'];
const TAILS = ['사카', '문어', '해파리', '고래', '거북이', '불가사리', '새우', '조개', '오징어', '꽃게', '돌고래', '해마',
  '복어', '가오리', '상어', '펭귄', '물개', '소라', '멸치', '산호', '미역', '암모나이트', '삼엽충', '화석'];

/* ========== 내 정보 ========== */
const KEY = 'saka-online';
const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch { /* 저장이 막힌 환경 */ } }
};
const pick = n => Math.floor(Math.random() * n);
const newName = () => `${pick(WORDS.length)}-${pick(TAILS.length)}`;
const known = n => { const m = /^(\d{1,2})-(\d{1,2})$/.exec(n); return !!m && +m[1] < WORDS.length && +m[2] < TAILS.length; };
const nameOf = n => { if (!known(n)) return '수상한 사카'; const [w, t] = n.split('-'); return `${WORDS[+w]} ${TAILS[+t]}`; };
const newId = () => Array.from(crypto.getRandomValues(new Uint8Array(8)), b => b.toString(16).padStart(2, '0')).join('');
function load() { // 다른 탭에서 바뀌었을 수 있어서 쓸 때마다 다시 읽는다
  let s = null;
  try { s = JSON.parse(store.get(KEY)); } catch { /* 망가졌으면 새로 */ }
  if (!s || typeof s !== 'object') s = {};
  const was = JSON.stringify(s);
  if (!/^[0-9a-f]{16}$/.test(s.id)) s.id = newId();
  if (!known(s.name)) s.name = newName();
  for (const k of ['sent', 'plays']) if (!s[k] || typeof s[k] !== 'object') s[k] = {}; // sent: 서버에 올린 기록, plays: 아직 못 보낸 플레이 수
  if (JSON.stringify(s) !== was) save(s);
  return s;
}
const save = s => store.set(KEY, JSON.stringify(s));

/* ========== 서버와 주고받기 ========== */
const live = () => location.hostname === SITE || store.get('saka-online-test') === '1'; // 시험할 때만 켜는 값
async function ask(path, method = 'GET', body) {
  const stop = new AbortController(), timer = setTimeout(() => stop.abort(), WAIT);
  try {
    const r = await fetch(`${SERVER}/${path}`, { method, body: body === undefined ? undefined : JSON.stringify(body), signal: stop.signal, cache: 'no-store' });
    if (!r.ok) throw new Error('server ' + r.status);
    return await r.json();
  } finally { clearTimeout(timer); }
}

/* ========== 플레이 수 ========== */
function played(game) { // 게임으로 들어갈 때 세어 두고, 첫 화면에 돌아오면 보낸다
  if (!live()) return;
  const s = load(); s.plays[game] = (s.plays[game] || 0) + 1; save(s);
}
async function sendPlays() {
  if (!live()) return;
  for (const game of Object.keys(load().plays)) {
    const s = load(), n = Math.min(50, s.plays[game] || 0);
    const left = k => { const now = load(); now.plays[game] = (now.plays[game] || 0) + k; if (now.plays[game] <= 0) delete now.plays[game]; save(now); };
    if (!(n > 0)) continue;
    left(-n); // 먼저 빼 두어야 두 탭에서 두 번 보내지 않는다
    try { await ask(`plays/${game}.json`, 'PUT', { '.sv': { increment: n } }); } catch { left(n); }
  }
}
const plays = async () => (await ask('plays.json')) || {};

/* ========== 1등과 내 등수 ========== */
const mine = b => Number(store.get(BOARDS[b].key)) || 0;
const over = (s, b) => { const was = s.sent[b]; return !!was && was.score === mine(b) && Date.now() - was.at > KEEP; }; // 내 기록을 올린 지 오래됐나
async function sendScores() { // 새 기록이 있거나 이름을 바꿨을 때만 보낸다. 오래돼서 사라진 기록은 다시 보내지 않는다
  if (!live()) return;
  await Promise.all(Object.keys(BOARDS).map(async b => {
    const s = load(), score = mine(b), name = s.name, was = s.sent[b];
    if (!(score > 0) || over(s, b) || (was && was.score === score && was.name === name)) return;
    try {
      await ask(`scores/${b}/${s.id}.json`, 'PUT', { n: name, s: score, t: { '.sv': 'timestamp' } });
      const now = load(); now.sent[b] = { score, name, at: Date.now() }; save(now);
    } catch { /* 다음에 첫 화면을 열 때 다시 보낸다 */ }
  }));
}
async function board(b) { // 좋은 기록부터. [{ id, name, score, me }]
  const { low } = BOARDS[b], me = load().id;
  const all = (await ask(`scores/${b}.json?orderBy=%22s%22&${low ? 'limitToFirst' : 'limitToLast'}=${TOP}`)) || {};
  const old = v => v && Date.now() - v.t > KEEP;
  if (live()) for (const [id, v] of Object.entries(all)) if (old(v)) ask(`scores/${b}/${id}.json`, 'DELETE').catch(() => {}); // 오래된 기록은 본 사람이 치운다. 정말 오래됐는지는 서버가 다시 본다
  return Object.entries(all).filter(([, v]) => v && v.s > 0 && !old(v))
    .sort(([, a], [, c]) => (low ? a.s - c.s : c.s - a.s) || a.t - c.t) // 같은 기록이면 먼저 세운 사람이 위
    .map(([id, v]) => ({ id, name: nameOf(v.n), score: v.s, me: id === me }));
}
async function place(b) { // { first: 1등 기록, rank: 내 등수(순위 밖이면 0) }
  const all = await board(b), s = load(), my = over(s, b) ? 0 : mine(b), { low } = BOARDS[b], others = all.filter(r => !r.me);
  const ahead = others.filter(r => low ? r.score < my : r.score > my).length;
  const rank = my > 0 && ahead < TOP ? ahead + 1 : 0;
  return { first: rank === 1 ? { name: nameOf(s.name), score: my, me: true } : others[0] || null, rank };
}
function rename(n) { const s = load(); if (known(n)) { s.name = n; save(s); } }

window.SakaOnline = {
  BOARDS, WORDS, TAILS, played, sendPlays, plays, mine, sendScores, place, rename, newName,
  get name() { return nameOf(load().name); }, get code() { return load().name; }
};
})();
