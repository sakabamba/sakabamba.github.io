/* 사카밤바 오락실 온라인: 모두의 플레이 수와 순위.
   첫 화면에서만 쓴다. 인터넷이 안 되거나 이 파일이 없어도 게임은 그대로 된다.
   서버에는 아무 이름도 보내지 않는다. 별명은 아래 낱말과 숫자를 섞어 저절로 만든다.
   서버의 잠금 규칙은 firebase-rules.json에 있다. */
(() => {
'use strict';
/* ========== 자주 바꾸는 값 ========== */
const SERVER = 'https://saka-arcade-default-rtdb.asia-southeast1.firebasedatabase.app';
const SITE = 'sakabamba.github.io'; // 이 주소에서만 기록을 보낸다. 내 PC에서 시험한 것은 세지 않는다
const WAIT = 8000;                  // 서버 대답을 기다리는 시간(1000 = 1초)
const TOP = 50;                     // 순위를 몇 명까지 받아오나
// 순위가 있는 게임. key: 게임이 기록을 저장한 이름, low: 작을수록 좋은 기록
// 여기에 게임을 더하면 firebase-rules.json의 scores에도 더하고 서버에 다시 붙여 넣는다
const BOARDS = {
  swim: { game: 'swim', name: '헤엄', key: 'saka-best', unit: '점' },
  race: { game: 'race', name: '레이싱', key: 'saka-race-best', unit: '초', low: true },
  adventure: { game: 'adventure', name: '모험 1장', key: 'saka-adventure-best', unit: '초', low: true },
  adventure2: { game: 'adventure', name: '모험 2장', key: 'saka-adventure-2-best', unit: '초', low: true },
  bubble: { game: 'bubble', name: '버블', key: 'saka-bubble-best', unit: '점' }
};
// 별명 앞부분. 서버에는 순서 번호만 저장하므로 중간에 넣거나 지우지 말고 맨 뒤에만 더한다 (100개까지)
const WORDS = ['졸린', '멍한', '배고픈', '느긋한', '용감한', '반짝이는', '폭신한', '궁금한', '동그란', '씩씩한', '조용한', '신난',
  '둥둥 뜬', '말랑한', '엉뚱한', '빠른', '느린', '부끄러운', '당당한', '심심한', '따뜻한', '시원한', '납작한', '커다란'];

/* ========== 내 정보 ========== */
const KEY = 'saka-online';
const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch { /* 저장이 막힌 환경 */ } }
};
const pick = n => Math.floor(Math.random() * n);
const newName = () => `${pick(WORDS.length)}-${1 + pick(99)}`;
const newId = () => Array.from(crypto.getRandomValues(new Uint8Array(8)), b => b.toString(16).padStart(2, '0')).join('');
function load() { // 다른 탭에서 바뀌었을 수 있어서 쓸 때마다 다시 읽는다
  let s = null;
  try { s = JSON.parse(store.get(KEY)); } catch { /* 망가졌으면 새로 */ }
  if (!s || typeof s !== 'object') s = {};
  const was = JSON.stringify(s);
  if (!/^[0-9a-f]{16}$/.test(s.id)) { s.id = newId(); s.joined = false; }
  if (!/^\d{1,2}-\d{1,2}$/.test(s.name)) s.name = newName();
  for (const k of ['sent', 'plays']) if (!s[k] || typeof s[k] !== 'object') s[k] = {}; // sent: 서버에 올린 기록, plays: 아직 못 보낸 플레이 수
  if (JSON.stringify(s) !== was) save(s);
  return s;
}
const save = s => store.set(KEY, JSON.stringify(s));
const nameOf = n => { const [w, no] = String(n).split('-').map(Number); return `${WORDS[w] || '수상한'} 사카 ${no || 0}`; };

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

/* ========== 순위 ========== */
const mine = b => Number(store.get(BOARDS[b].key)) || 0;
async function sendScores() { // 순위에 참가한 사람의 새 기록만 보낸다
  if (!live() || !load().joined) return;
  await Promise.all(Object.keys(BOARDS).map(async b => {
    const s = load(), score = mine(b), tag = `${score} ${s.name}`;
    if (!(score > 0) || s.sent[b] === tag) return;
    try {
      await ask(`scores/${b}/${s.id}.json`, 'PUT', { n: s.name, s: score, t: { '.sv': 'timestamp' } });
      const now = load(); now.sent[b] = tag; save(now);
    } catch { /* 다음에 첫 화면을 열 때 다시 보낸다 */ }
  }));
}
async function board(b) { // 좋은 기록부터. [{ id, name, score, me }]
  const { low } = BOARDS[b], me = load().id;
  const all = (await ask(`scores/${b}.json?orderBy=%22s%22&${low ? 'limitToFirst' : 'limitToLast'}=${TOP}`)) || {};
  return Object.entries(all).filter(([, v]) => v && v.s > 0)
    .sort(([, a], [, c]) => (low ? a.s - c.s : c.s - a.s) || a.t - c.t) // 같은 기록이면 먼저 세운 사람이 위
    .map(([id, v]) => ({ id, name: nameOf(v.n), score: v.s, me: id === me }));
}
function rename() { const s = load(), was = s.name; while (s.name === was) s.name = newName(); save(s); }
function join() { const s = load(); s.joined = true; save(s); return sendScores(); }

window.SakaOnline = {
  BOARDS, TOP, live, played, sendPlays, plays, mine, sendScores, board, rename, join,
  get name() { return nameOf(load().name); }, get joined() { return !!load().joined; }
};
})();
