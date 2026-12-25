// Run with: npm install --no-save --package-lock=false jsdom@26 && node tests/farsi-school.cjs
// «مدرسهٔ فارسی»: four interactive games and seventeen lesson films live on separate
// shelves; each kind keeps its own card/progress contract and existing save keys.
// قلمستان (خوشنویسی) is an art lesson and deliberately stays outside this school.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { JSDOM } = require('jsdom');

const root = path.resolve(__dirname, '..');
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');
const src = read('farsi.html');

function load(seed) {
  return new JSDOM(src, {
    url: 'https://hakimistan.ir/farsi.html',
    runScripts: 'dangerously',
    pretendToBeVisual: true,
    beforeParse(w) {
      // jsdom does not fetch external scripts; load the same browser module
      // explicitly so the inline shelf progress code runs in this harness.
      w.eval(read('games/negaresh5/progress.js'));
      for (const k in seed || {}) w.localStorage.setItem(k, typeof seed[k] === 'string' ? seed[k] : JSON.stringify(seed[k]));
      w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
      w.fetch = () => Promise.resolve({});
    }
  }).window;
}

// ---- 1) static structure -------------------------------------------------
const doc = new JSDOM(src).window.document;
assert.equal(doc.querySelector('h1').textContent.trim(), 'مدرسه فارسی');
assert.match(src, /<\/body>\s*<\/html>\s*$/, 'page ends cleanly after the document root');
assert.equal(doc.querySelector('link[rel="canonical"]').getAttribute('href'), 'https://hakimistan.ir/farsi.html');
assert.match(doc.querySelector('meta[http-equiv="Content-Security-Policy"]').getAttribute('content'), /object-src 'none'/);
assert.doesNotMatch(src, /مطالعات|motaleat|atlasMap/, 'no leftovers from the studies template');
assert.ok(!src.includes('khat5-qalam'), 'قلمستان stays a separate art game');

const main = doc.querySelector('main#main.school-shelves');
assert.ok(main, 'the school content has one semantic main landmark');
assert.ok(doc.querySelector('.games-section[aria-labelledby="gamesHeading"]'));
assert.ok(doc.querySelector('.film-shelf[aria-labelledby="filmShelfTitle"]'));
const shelfShortcuts = [...doc.querySelectorAll('.school-shortcuts > .school-shortcut')];
assert.deepEqual(shelfShortcuts.map((a) => a.getAttribute('href')), ['#gamesHeading', '#filmShelfTitle', '#stationShelfTitle']);
assert.equal(doc.querySelector('#gamesHeading').tabIndex, -1);
assert.equal(doc.querySelector('#filmShelfTitle').tabIndex, -1);
assert.ok(shelfShortcuts.every((a) => a.querySelector('.school-shortcut-count[aria-hidden="true"]')));
assert.match(src, /\.school-shortcut:focus-visible\s*\{[^}]*outline:3px solid var\(--ink\)/);
assert.match(src, /\.film-card:focus-visible\s*\{[^}]*outline:3px solid var\(--ink\)/);
assert.match(src, /\.game-card:focus-visible, \.page-header :focus-visible\s*\{[^}]*outline: 3px solid var\(--ink\)/);
assert.match(src, /\.school-shortcut\s*\{[^}]*min-height:64px/);
assert.match(src, /prefers-reduced-motion:\s*reduce[\s\S]*\.school-shortcut\s*\{\s*transition:none/);
assert.match(src, /\.school-section\.games-section\s*\{[^}]*border-radius:28px/, 'interactive games sit in their own framed shelf');
assert.match(src, /\.page-header \.board-copy \.page-title\s*\{[^}]*text-shadow:/, 'the board hero keeps a clear title hierarchy');
assert.match(src, /\.games-section \.class-register\s*\{[^}]*color:var\(--ink\)/, 'the section icon stays readable across theme palettes');
assert.match(src, /\.school-shortcut::before\s*\{[^}]*pointer-events:none/, 'shortcut decoration never blocks clicks');
assert.match(src, /\.film-poster-meta span\s*\{[^}]*white-space:normal[^}]*overflow-wrap:anywhere/);
assert.equal(doc.querySelector('#gamesHeading').textContent.includes('بازی‌ها و تمرین‌های تعاملی'), true);
assert.equal(doc.querySelector('#filmShelfTitle').textContent, 'فیلم‌های کتاب فارسی پنجم');
assert.ok(doc.querySelector('.film-shelf-copy p').textContent.includes('بازی یا تمرین تعاملی نیستند'));

const gameCards = [...doc.querySelectorAll('#interactiveGames > a.game-card')];
assert.deepEqual(gameCards.map((c) => c.getAttribute('href')), [
  'games/shahr-ghesseha.html', 'games/farsi5-vocab.html', 'games/farsi5-hamava.html', 'games/negaresh5-dastan.html'
]);
const filmCards = [...doc.querySelectorAll('#lessonFilms > a.film-card')];
assert.deepEqual(filmCards.map((c) => c.getAttribute('href')), [
  'games/farsi-film-d01.html', 'games/farsi-film-d02.html', 'games/farsi-film-d03.html',
  'games/farsi-film-d04.html', 'games/farsi-film-d05.html', 'games/farsi-film-d06.html', 'games/farsi-film-d07.html', 'games/farsi-film-d08.html', 'games/farsi-film-d09.html', 'games/farsi-film-d10.html', 'games/farsi-film-d11.html', 'games/farsi-film-d12.html', 'games/farsi-film-d13.html', 'games/farsi-film-d14.html', 'games/farsi-film-d15.html',
  'games/farsi-film-d16.html', 'games/farsi-film-d17.html'
]);
assert.deepEqual(filmCards.map((c) => c.dataset.film), ['d01', 'd02', 'd03', 'd04', 'd05', 'd06', 'd07', 'd08', 'd09', 'd10', 'd11', 'd12', 'd13', 'd14', 'd15', 'd16', 'd17']);
assert.deepEqual(filmCards.map((c) => Number(c.dataset.total)), [31, 8, 8, 8, 9, 10, 8, 13, 7, 8, 8, 8, 8, 8, 8, 8, 8]);
assert.equal(gameCards.length + filmCards.length, 21, 'four interactive games plus seventeen lesson films');
assert.equal(doc.querySelectorAll('#interactiveGames .film-card').length, 0, 'films do not appear in the game shelf');
assert.equal(doc.querySelectorAll('#lessonFilms .game-card').length, 0, 'games do not appear in the film shelf');
assert.equal(doc.querySelectorAll('.film-card.game-card').length, 0, 'a film never inherits the interactive game-card class');
assert.equal(doc.querySelectorAll('.film-card .trip-progress').length, 0, 'films use their own progress DOM, not the game progress DOM');
assert.ok(doc.querySelector('.film-shelf-count').textContent.includes('۱۷'));
assert.equal(doc.querySelector('[data-film="d12"] .film-title').textContent, 'فرهنگ بومی (۲)');
assert.match(doc.querySelector('[data-film="d12"]').getAttribute('aria-label'), /درس دوازدهم «فرهنگ بومی \(۲\)»؛ بخش خواندنی «فردوسی، فرزند ایران»/);
assert.equal(doc.querySelector('[data-film="d13"] .film-title').textContent, 'روزی که باران می‌بارید');
assert.match(doc.querySelector('[data-film="d13"]').getAttribute('aria-label'), /درس سیزدهم .*صفحه‌های ۹۸ تا ۱۰۵.*بال در بال پرستوها/);
assert.equal(doc.querySelector('[data-film="d14"] .film-title').textContent, 'شجاعت');
assert.match(doc.querySelector('[data-film="d14"]').getAttribute('aria-label'), /درس چهاردهم .*صفحه‌های ۱۰۶ تا ۱۱۰.*صدای سکّه/);
assert.equal(doc.querySelector('[data-film="d15"] .film-title').textContent, 'کاجستان');
assert.match(doc.querySelector('[data-film="d15"]').getAttribute('aria-label'), /درس پانزدهم .*صفحه‌های ۱۱۱ تا ۱۲۰.*زیر آسمان بزرگ.*حکمت/);
assert.equal(doc.querySelector('[data-film="d07"] .film-title').textContent, 'درس آزاد (فرهنگ بومی ۱)');
assert.match(doc.querySelector('[data-film="d07"]').getAttribute('aria-label'), /درس هفتم .*صفحه‌های ۵۵ و ۵۶.*فرهنگ محل خودت.*متن یا پاسخ آماده و یگانه ندارد/);
assert.equal(doc.querySelector('[data-film="d16"] .film-title').textContent, 'وقتی بوعلی کودک بود');
assert.match(doc.querySelector('[data-film="d16"]').getAttribute('aria-label'), /درس شانزدهم .*صفحه‌های ۱۲۲ تا ۱۲۹.*پاسخ‌های باز نمونه‌اند.*پرسش پنجم ساخته نمی‌شود/);
assert.equal(doc.querySelector('[data-film="d17"] .film-title').textContent, 'کار و تلاش');
assert.match(doc.querySelector('[data-film="d17"]').getAttribute('aria-label'), /درس هفدهم .*صفحه‌های ۱۳۰ تا ۱۴۰.*نیایشِ جداگانه.*پاسخ‌های باز نمونه‌اند/);
for (const card of gameCards) {
  assert.ok(fs.existsSync(path.join(root, card.getAttribute('href'))));
  assert.deepEqual([...card.children].map((el) => el.className), ['card-top', 'card-tags', 'card-cta']);
  assert.ok(card.getAttribute('aria-label'));
  assert.equal(card.querySelectorAll('.topic').length, 2);
  assert.equal(card.querySelectorAll('.lesson-cover[aria-hidden="true"] svg').length, 1);
  assert.ok(card.querySelector('.trip-progress[aria-hidden="true"] .tp-bar i'));
  const d = card.querySelector('.card-desc').textContent.trim();
  assert.ok(d.length >= 100 && d.length <= 200, 'description length ' + d.length);
  // «·» next to Persian digits reads like «۰»; counts use «،»
  assert.doesNotMatch(card.querySelector('.tag').textContent, /·/);
}
for (const card of filmCards) {
  assert.ok(fs.existsSync(path.join(root, card.getAttribute('href'))), `${card.dataset.film}: film page exists`);
  assert.ok(card.getAttribute('aria-label'));
  assert.match(card.getAttribute('aria-label'), /نه بازی تعاملی/);
  assert.ok(card.querySelector('.film-poster[aria-hidden="true"] .film-reel'));
  assert.ok(card.querySelector('.film-poster-play[aria-hidden="true"]'));
  assert.ok(card.querySelector('.film-progress[aria-hidden="true"] .film-progress-track i'));
  assert.ok(card.querySelector('.film-progress-copy').textContent.includes('هنوز'));
  assert.equal(card.querySelector('.film-poster-mark').textContent.trim(), card.dataset.film.slice(1).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[Number(d)]));
}
assert.match(doc.querySelector('meta[name="description"]').getAttribute('content'), /بیست‌ویک کارت آموزشی/);
assert.match(doc.querySelector('meta[name="description"]').getAttribute('content'), /چهار بازی تعاملی و هفده فیلم/);
assert.match(doc.querySelector('.page-subtitle').textContent, /هفده فیلم تعاملی نگارش/);
assert.match(doc.querySelector('.page-subtitle').textContent, /قفسه‌ای جدا/);
assert.match(doc.querySelector('.page-subtitle').textContent, /بیست‌ویک کارت آموزشی/);
assert.doesNotMatch(src, /۱۸ درس/);
assert.equal(doc.querySelector('.vocab-card .lesson-stamp').textContent, '۱۷ درس فارسی');

// Header art: decorative book, quill writing four lines, turning page, floating letters.
const art = doc.getElementById('bookArt');
assert.equal(art.getAttribute('aria-hidden'), 'true');
assert.equal(art.querySelectorAll('.ink-line').length, 4);
for (const cls of ['book-quill', 'page-flip', 'book-bubble', 'book-ribbon']) assert.ok(art.querySelector('.' + cls), cls);
assert.ok(art.querySelectorAll('.book-letter').length >= 5);
assert.match(src, /@media \(prefers-reduced-motion:no-preference\)[\s\S]*\.book-quill \{ animation/, 'motion only without reduced-motion');
assert.match(src, /\.book-quill \{ transform:translate\(218px,132px\); \}/, 'quill has a resting place without motion');
assert.match(src, /\.film-card:focus-visible[^{]*\{[^}]*outline/, 'film links have a visible keyboard-focus treatment');
assert.match(src, /@media \(prefers-reduced-motion: reduce\)[\s\S]*\.film-card, \.film-arrow/, 'film hover motion respects reduced-motion');

// ---- 2) interactive-game progress -----------------------------------------
let w = load({});
let g = [...w.document.querySelectorAll('#interactiveGames > .game-card')];
let f = [...w.document.querySelectorAll('#lessonFilms > .film-card')];
assert.ok(w.document.getElementById('atlasTotal').hidden);
assert.equal(g.length, 4);
assert.equal(f.length, 17);
g.forEach((card) => assert.match(card.querySelector('.tp-txt').textContent, /هنوز/));
f.forEach((card) => assert.match(card.querySelector('.film-progress-copy').textContent, /هنوز/));

const hamavaAll = {};
for (let ch = 1; ch <= 6; ch++) for (let t = 1; t <= 6; t++) hamavaAll[`f${ch}-${t}`] = { ok: true };
w = load({
  hk_farsi5_student_state_v1: { xp: 280, name: 'x' },
  'hakim.hamava.v1': { done: { 'f1-1': { ok: true }, 'f1-2': { ok: true }, 'f1-3': { ok: true }, 'f1-4': { ok: true }, 'f1-5': { ok: true }, 'f1-6': { ok: true }, 'f2-1': { ok: true }, 'f3-1': { ok: false } } },
  'hakim.dastan.v1': { done: { L1: { stars: 3 }, L2: { stars: 2 }, L5: { stars: 1 } } },
  'hakim.ghesseha.v1': { done: { s00: { stars: 3 }, s01: { stars: 2 }, s02: { stars: 3 }, junk: { stars: 3 } } }
});
g = [...w.document.querySelectorAll('#interactiveGames > .game-card')];
assert.equal(g[0].querySelector('.tp-txt').textContent, '۳ از ۱۸ ایستگاه، ۸ ستاره');
assert.equal(g[0].querySelector('.cta-text').textContent, 'ادامه در شهر قصه‌ها');
assert.equal(g[1].querySelector('.tp-txt').textContent, 'سطح ۳ از ۶، ۲۸۰ امتیاز');
assert.equal(g[1].querySelector('.cta-text').textContent, 'ادامه در لغات فارسی');
assert.equal(g[2].querySelector('.tp-txt').textContent, '۱ از ۶ فصل کامل، ۷ از ۳۶ تمرین');
assert.equal(g[3].querySelector('.tp-txt').textContent, '۳ از ۱۷ درس منتشر شد، ۶ ستاره');
assert.match(g[3].getAttribute('aria-label'), /۳ از ۱۷ درس منتشر شد/);
// Average is across all twenty-one cards: (3/18 + 280/1500 + 7/36 + 3/17) / 21 ≈ 3.4%.
assert.match(w.document.getElementById('atlasTotal').textContent, /۳٪/);

const ghAll = {};
for (let i = 0; i < 18; i++) ghAll['s' + String(i).padStart(2, '0')] = { stars: 3 };
w = load({ hk_farsi5_student_state_v1: { xp: 2400 }, 'hakim.hamava.v1': { done: hamavaAll }, 'hakim.ghesseha.v1': { done: ghAll } });
g = [...w.document.querySelectorAll('#interactiveGames > .game-card')];
assert.equal(g[0].querySelector('.tp-txt').textContent, 'همهٔ ۱۸ ایستگاه، ۵۴ ستاره');
assert.ok(g[0].querySelector('.trip-progress').classList.contains('is-done'));
assert.equal(g[1].querySelector('.tp-txt').textContent, 'سطح ۶: حکیم کوچک، ۲۴۰۰ امتیاز');
assert.ok(g[1].querySelector('.trip-progress').classList.contains('is-done'));
assert.equal(g[2].querySelector('.tp-txt').textContent, 'همهٔ ۶ فصل کامل شد، ۳۶ تمرین');
assert.equal(g[2].querySelector('.cta-text').textContent, 'ورود به هم‌آواستان');

// ---- 3) independent lesson-film progress -----------------------------------
const filmState = {
  d01: { seen: { s02: 1, s03: 1, s04: 1, s05: 1 }, n: 4, total: 31 },
  d02: { seen: { s05: 1, s09: 1 }, n: 2, total: 8 },
  d03: { seen: { s03: 1, s08: 1 }, n: 2, total: 8 },
  d04: { seen: { s02: 1, s09: 1 }, n: 2, total: 8 },
  d05: { seen: { s02: 1, s10: 1 }, n: 2, total: 9 },
  // The page's published section count wins over stale/inconsistent saved total metadata.
  d06: { seen: { s02: 1, s03: 1, s04: 1 }, n: 3, total: 7 },
  d07: { seen: { s03: 1 }, n: 1, total: 8 },
  d08: { seen: { s02: 1, s13: 1 }, n: 2, total: 13 },
  d09: { seen: { s02: 1, s08: 1 }, n: 2, total: 7 },
  d10: { seen: { s02: 1, s09: 1 }, n: 2, total: 8 },
  d11: { seen: { s03: 1, s09: 1 }, n: 2, total: 8 },
  d12: { seen: { s03: 1, s09: 1 }, n: 2, total: 8 },
  d13: { seen: { s03: 1 }, n: 1, total: 8 },
  d14: { seen: { s04: 1 }, n: 1, total: 8 },
  d15: { seen: { s05: 1 }, n: 1, total: 8 },
  d16: { seen: { s02: 1 }, n: 1, total: 8 },
  d17: { seen: { s02: 1 }, n: 1, total: 8 }
};
w = load({ 'hakim.farsifilm.v1': filmState });
f = [...w.document.querySelectorAll('#lessonFilms > .film-card')];
const expectedFilmLabels = [
  '۴ از ۳۱ پرسش فیلم دیده شد', '۲ از ۸ بخش فیلم دیده شد', '۲ از ۸ بخش فیلم دیده شد',
  '۲ از ۸ بخش فیلم دیده شد', '۲ از ۹ بخش فیلم دیده شد', '۳ از ۱۰ بخش فیلم دیده شد',
  '۱ از ۸ بخش فیلم دیده شد', '۲ از ۱۳ بخش فیلم دیده شد', '۲ از ۷ بخش فیلم دیده شد',
  '۲ از ۸ بخش فیلم دیده شد', '۲ از ۸ بخش فیلم دیده شد', '۲ از ۸ بخش فیلم دیده شد',
  '۱ از ۸ بخش فیلم دیده شد', '۱ از ۸ بخش فیلم دیده شد', '۱ از ۸ بخش فیلم دیده شد',
  '۱ از ۸ بخش فیلم دیده شد', '۱ از ۸ بخش فیلم دیده شد'
];
f.forEach((card, i) => {
  assert.equal(card.querySelector('.film-progress-copy').textContent, expectedFilmLabels[i]);
  assert.ok(!card.querySelector('.film-progress').classList.contains('is-done'));
  assert.match(card.getAttribute('aria-label'), new RegExp(expectedFilmLabels[i]));
});
assert.ok(f[0].querySelector('.film-progress-track i'), 'the film has a visible progress bar');
assert.equal(f[1].querySelector('.film-progress-copy').textContent, expectedFilmLabels[1], 'each film reads only its own saved subkey');

const complete = {};
for (const [id, total] of Object.entries({ d01: 31, d02: 8, d03: 8, d04: 8, d05: 9, d06: 10, d07: 8, d08: 13, d09: 7, d10: 8, d11: 8, d12: 8, d13: 8, d14: 8, d15: 8, d16: 8, d17: 8 })) {
  complete[id] = { seen: {}, n: total, total, done: 1 };
}
w = load({ 'hakim.farsifilm.v1': complete });
f = [...w.document.querySelectorAll('#lessonFilms > .film-card')];
const completedLabels = [
  'همهٔ ۳۱ پرسش فیلم دیده شد', 'همهٔ ۸ بخش فیلم دیده شد', 'همهٔ ۸ بخش فیلم دیده شد',
  'همهٔ ۸ بخش فیلم دیده شد', 'همهٔ ۹ بخش فیلم دیده شد', 'همهٔ ۱۰ بخش فیلم دیده شد',
  'همهٔ ۸ بخش فیلم دیده شد', 'همهٔ ۱۳ بخش فیلم دیده شد', 'همهٔ ۷ بخش فیلم دیده شد',
  'همهٔ ۸ بخش فیلم دیده شد', 'همهٔ ۸ بخش فیلم دیده شد', 'همهٔ ۸ بخش فیلم دیده شد',
  'همهٔ ۸ بخش فیلم دیده شد', 'همهٔ ۸ بخش فیلم دیده شد', 'همهٔ ۸ بخش فیلم دیده شد',
  'همهٔ ۸ بخش فیلم دیده شد', 'همهٔ ۸ بخش فیلم دیده شد'
];
f.forEach((card, i) => {
  assert.equal(card.querySelector('.film-progress-copy').textContent, completedLabels[i]);
  assert.ok(card.querySelector('.film-progress').classList.contains('is-done'));
});

// Malformed and missing saves remain non-fatal for both shelves.
w = load({
  hk_farsi5_student_state_v1: 'oops{',
  'hakim.hamava.v1': '5',
  'hakim.dastan.v1': '{"done":null}',
  'hakim.ghesseha.v1': '[',
  'hakim.farsifilm.v1': 'not-json'
});
[...w.document.querySelectorAll('.game-card .tp-txt')].forEach((t) => assert.match(t.textContent, /هنوز/));
[...w.document.querySelectorAll('.film-card .film-progress-copy')].forEach((t) => assert.match(t.textContent, /هنوز/));

// The interactive Negaresh shelf uses the same film-only percentage as
// the player; games and the chapter quiz live in their own station.
w = load({ 'hakim.negaresh5.film.v1': { lessons: { 1: {
  seen: { s0: 1, intro: 1, 'a1-concept': 1, 'a1-answer': 1 },
  games: { letters: 3, pairs: 3, connectors: 3 }, quiz: { best: 10, tot: 10 }
} } } });
const negareshCard = w.document.querySelector('#negareshFilmShelf .film-card');
assert.equal(negareshCard.querySelector('.film-progress-copy').textContent, 'پیشرفت فیلم: ۱۲٪ · ۳ از ۲۶ بخش');
assert.ok(!negareshCard.querySelector('.film-progress').classList.contains('is-done'));
w = load({ 'hakim.negaresh5.v1': {
  seen: { s0: 1, intro: 1 },
  games: { letters: ['word'], pairs: [0, 1, 2, 3, 4, 5], connectorSelections: { 0: 1, 1: 1, 2: 1, 3: 1, 4: 1, 5: 1, 6: 1 } },
  quiz: { completed: true, score: 8 }
} });
assert.equal(w.document.querySelector('#negareshFilmShelf .film-card[data-game="negaresh5-d01"] .film-progress-copy').textContent, 'پیشرفت فیلم: ۴٪ · ۱ از ۲۶ بخش');
// Lesson 2 has its own 29-section film total and never inherits lesson 1's
// historical scroll-player record.
w = load({ 'hakim.negaresh5.film.v1': { lessons: { 2: {
  seen: { s0: 1, intro: 1 }, games: { letters: 3 }, quiz: { best: 5, tot: 10 }
} } }, 'hakim.negaresh5.v1': { seen: { intro: 1 }, quiz: { completed: true, score: 10 } } });
const negaresh2Card = w.document.querySelector('#negareshFilmShelf .film-card[data-game="negaresh5-d02"]');
assert.equal(negaresh2Card.querySelector('.film-progress-copy').textContent, 'پیشرفت فیلم: ۳٪ · ۱ از ۳۸ بخش');
assert.ok(!negaresh2Card.querySelector('.film-progress').classList.contains('is-done'));
const negaresh3Card = w.document.querySelector('#negareshFilmShelf .film-card[data-game="negaresh5-d03"]');
assert.equal(negaresh3Card.dataset.total, '22');
assert.equal(negaresh3Card.dataset.lesson, '3');
assert.ok(!negaresh3Card.querySelector('.film-progress').classList.contains('is-done'));
const negaresh4Card = w.document.querySelector('#negareshFilmShelf .film-card[data-game="negaresh5-d04"]');
assert.equal(negaresh4Card.dataset.total, '14');
assert.equal(negaresh4Card.dataset.lesson, '4');
assert.ok(!negaresh4Card.querySelector('.film-progress').classList.contains('is-done'));

const negareshCards = [...w.document.querySelectorAll('#negareshLessonFilms > .film-card')];
const stationCards = [...w.document.querySelectorAll('#stationFilms > .film-card')];
assert.equal(stationCards.length, 6, 'six chapter stations live in their own shelf');
assert.equal(stationCards.filter(c => c.closest('#negareshFilmShelf')).length, 0, 'stations are not inside the Negaresh films shelf');
assert.deepEqual(negareshCards.map(c => c.getAttribute('href')), ['games/negaresh5-d01.html', 'games/negaresh5-d02.html', 'games/negaresh5-d03.html', 'games/negaresh5-d04.html', 'games/negaresh5-d05.html', 'games/negaresh5-d06.html', 'games/negaresh5-d07.html', 'games/negaresh5-d08.html', 'games/negaresh5-d09.html', 'games/negaresh5-d10.html', 'games/negaresh5-d11.html', 'games/negaresh5-d12.html', 'games/negaresh5-d13.html', 'games/negaresh5-d14.html', 'games/negaresh5-d15.html', 'games/negaresh5-d16.html', 'games/negaresh5-d17.html']);
const chapterCard = stationCards.find(c => c.dataset.game === 'negaresh5-c01');
assert.equal(chapterCard.dataset.chapterProgress, 'true');
assert.equal(chapterCard.dataset.total, '49');
w = load({ 'hakim.negaresh5.film.v1': { chapters: { c01: {
  seen: { 'd01:intro': 1, 'd02:intro': 1 }, games: { 'd01-letters': 3 }, quiz: { best: 20, tot: 20 }
} } } });
const chapterProgressCard = w.document.querySelector('#stationShelf .film-card[data-game="negaresh5-c01"]');
assert.equal(chapterProgressCard.querySelector('.film-progress-copy').textContent, 'پیشرفت فصل: ۳۷٪ · فیلم: ۲ از ۴۹ بخش');
assert.ok(!chapterProgressCard.querySelector('.film-progress').classList.contains('is-done'));
w = load({ 'hakim.negaresh5.film.v1': { lessons: {
  1: { seen: { intro: 1 } }, 2: { seen: { intro: 1 } }
} } });
const chapterBeforeOpen = w.document.querySelector('#stationShelf .film-card[data-game="negaresh5-c01"]');
assert.equal(chapterBeforeOpen.querySelector('.film-progress-copy').textContent, 'پیشرفت فصل: ۲٪ · فیلم: ۲ از ۴۹ بخش', 'the shelf previews lesson-film progress before the chapter is opened');


// ---- 4) site wiring --------------------------------------------------------
assert.ok(read('index.html').includes('<a href="farsi.html" class="bento-card'), 'lobby card');
assert.ok(read('sitemap.xml').includes('<loc>https://hakimistan.ir/farsi.html</loc>'));
assert.ok(read('sitemap.xml').includes('<loc>https://hakimistan.ir/games/negaresh5-d01.html</loc>'), 'Negaresh lesson 1 is in sitemap.xml');
assert.ok(read('sitemap.xml').includes('<loc>https://hakimistan.ir/games/farsi-film-d13.html</loc>'), 'D13 is in sitemap.xml');
assert.ok(read('sitemap.xml').includes('<loc>https://hakimistan.ir/games/farsi-film-d14.html</loc>'), 'D14 is in sitemap.xml');
assert.ok(read('sitemap.xml').includes('<loc>https://hakimistan.ir/games/farsi-film-d15.html</loc>'), 'D15 is in sitemap.xml');
for (const id of ['d07', 'd16', 'd17']) assert.ok(read('sitemap.xml').includes(`<loc>https://hakimistan.ir/games/farsi-film-${id}.html</loc>`), `${id} is in sitemap.xml`);
assert.match(read('sw.js'), /'\.\/farsi\.html'/);
assert.ok(read('README.md').includes('farsi.html'));
assert.match(read('judges.html'), /بیست‌ویک کارت آموزشی/);
assert.match(read('judges.html'), /هفده فیلم آموزش فارسی/);
// ایستگاه‌های پایان فصل نگارش به شش رسیده‌اند و شمار مهرها با محتوای تازه بالا می‌رود؛
// پس فقط واقعیت‌های پایدار سنجیده می‌شود، نه عدد متغیر مهرها.
assert.match(read('judges.html'), /۱۷ فیلم آموزش فارسی، هفده فیلم تعاملی نگارش و [^،]*ایستگاه پایان فصل [^،(]*\([۰-۹]+ مهر\)/);
assert.match(read('README.md'), /۱۳۹ مورد/);
assert.ok(read('sw.js').includes("'./games/negaresh5-d01.html',"));
assert.ok(read('sw.js').includes("'./games/negaresh5-d05.html',"));
assert.ok(read('sw.js').includes("'./games/negaresh5-c01.html',"));
assert.ok(read('sw.js').includes("'./games/negaresh5/ch1/activities.js',"));
assert.ok(read('sw.js').includes("'./games/negaresh5/d01/a/a6-answer.mp3',"));
assert.ok(read('sw.js').includes("'./games/farsi-film-d13.html',"));
assert.ok(read('sw.js').includes("'./games/farsi-film-d14.html',"));
assert.ok(read('sw.js').includes("'./games/farsi-film-d15.html',"));
for (const id of ['d07', 'd16', 'd17']) assert.ok(read('sw.js').includes(`'./games/farsi-film-${id}.html',`), `${id} is precached`);
assert.ok(read('masir-yadgiri.html').includes('href="farsi.html"'));
assert.ok(read('panels/teacher.html').includes("'farsi.html':'مدرسه فارسی'"));
for (const game of ['farsi5-hamava', 'negaresh5-dastan', 'shahr-ghesseha']) {
  assert.ok(read(`games/${game}.html`).includes('<a class="top-link" href="../farsi.html">← مدرسهٔ فارسی</a>'), game + ' links back to the school');
  assert.ok(read(`games/${game}.html`).includes('<a class="brand" href="../index.html" title="بازگشت به لابی حکیمستان">'), game + ' brand still returns to the lobby');
}
console.log('farsi-school: 4 interactive games + 17 separate lesson films + 17 Negaresh films, per-card progress, responsive/a11y structure, and site wiring OK');
