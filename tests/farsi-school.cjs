// Run with: npm install --no-save --package-lock=false jsdom@26 && node tests/farsi-school.cjs
// «مدرسهٔ فارسی»: three Persian-language games (vocabulary, homophones, writing workshop),
// progress read from each game's own save, the animated book header and the site wiring.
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
      for (const k in seed || {}) w.localStorage.setItem(k, typeof seed[k] === 'string' ? seed[k] : JSON.stringify(seed[k]));
      w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
      w.fetch = () => Promise.resolve({});
    }
  }).window;
}

// ---- 1) static structure -------------------------------------------------
const doc = new JSDOM(src).window.document;
assert.equal(doc.querySelector('h1').textContent.trim(), 'مدرسه فارسی');
assert.equal(doc.querySelector('link[rel="canonical"]').getAttribute('href'), 'https://hakimistan.ir/farsi.html');
assert.match(doc.querySelector('meta[http-equiv="Content-Security-Policy"]').getAttribute('content'), /object-src 'none'/);
assert.doesNotMatch(src, /مطالعات|motaleat|atlasMap/, 'no leftovers from the studies template');
const cards = [...doc.querySelectorAll('main.games-grid > a.game-card')];
assert.deepEqual(cards.map((c) => c.getAttribute('href')), [
  'games/farsi5-vocab.html', 'games/farsi5-hamava.html', 'games/negaresh5-dastan.html'
]);
assert.ok(!src.includes('khat5-qalam'), 'قلمستان stays a separate art game');
for (const card of cards) {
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
// header art: decorative book, quill writing four lines, turning page, floating letters
const art = doc.getElementById('bookArt');
assert.equal(art.getAttribute('aria-hidden'), 'true');
assert.equal(art.querySelectorAll('.ink-line').length, 4);
for (const cls of ['book-quill', 'page-flip', 'book-bubble', 'book-ribbon']) assert.ok(art.querySelector('.' + cls), cls);
assert.ok(art.querySelectorAll('.book-letter').length >= 5);
assert.match(src, /@media \(prefers-reduced-motion:no-preference\)[\s\S]*\.book-quill \{ animation/, 'motion only without reduced-motion');
assert.match(src, /\.book-quill \{ transform:translate\(218px,132px\); \}/, 'quill has a resting place without motion');

// ---- 2) progress ------------------------------------------------------------
let w = load({});
let c = [...w.document.querySelectorAll('.game-card')];
assert.ok(w.document.getElementById('atlasTotal').hidden);
c.forEach((card) => assert.match(card.querySelector('.tp-txt').textContent, /هنوز/));

const hamavaAll = {};
for (let ch = 1; ch <= 6; ch++) for (let t = 1; t <= 6; t++) hamavaAll[`f${ch}-${t}`] = { ok: true };
w = load({
  hk_farsi5_student_state_v1: { xp: 280, name: 'x' },
  'hakim.hamava.v1': { done: { 'f1-1': { ok: true }, 'f1-2': { ok: true }, 'f1-3': { ok: true }, 'f1-4': { ok: true }, 'f1-5': { ok: true }, 'f1-6': { ok: true }, 'f2-1': { ok: true }, 'f3-1': { ok: false } } },
  'hakim.dastan.v1': { done: { L1: { stars: 3 }, L2: { stars: 2 }, L5: { stars: 1 } } }
});
c = [...w.document.querySelectorAll('.game-card')];
assert.equal(c[0].querySelector('.tp-txt').textContent, 'سطح ۳ از ۶، ۲۸۰ امتیاز');
assert.equal(c[0].querySelector('.cta-text').textContent, 'ادامه در لغات فارسی');
assert.equal(c[1].querySelector('.tp-txt').textContent, '۱ از ۶ فصل کامل، ۷ از ۳۶ تمرین');
assert.equal(c[2].querySelector('.tp-txt').textContent, '۳ از ۱۷ درس منتشر شد، ۶ ستاره');
assert.match(c[2].getAttribute('aria-label'), /۳ از ۱۷ درس منتشر شد/);
// (280/1500 + 7/36 + 3/17) / 3 ≈ 18.6%
assert.match(w.document.getElementById('atlasTotal').textContent, /۱۹٪/);

w = load({ hk_farsi5_student_state_v1: { xp: 2400 }, 'hakim.hamava.v1': { done: hamavaAll } });
c = [...w.document.querySelectorAll('.game-card')];
assert.equal(c[0].querySelector('.tp-txt').textContent, 'سطح ۶: حکیم کوچک، ۲۴۰۰ امتیاز');
assert.ok(c[0].querySelector('.trip-progress').classList.contains('is-done'));
assert.equal(c[1].querySelector('.tp-txt').textContent, 'همهٔ ۶ فصل کامل شد، ۳۶ تمرین');
assert.equal(c[1].querySelector('.cta-text').textContent, 'ورود به هم‌آواستان');

// broken saves never throw
w = load({ hk_farsi5_student_state_v1: 'oops{', 'hakim.hamava.v1': '5', 'hakim.dastan.v1': '{"done":null}' });
assert.match(w.document.querySelector('.game-card .tp-txt').textContent, /هنوز/);

// ---- 3) site wiring --------------------------------------------------------
assert.ok(read('index.html').includes('<a href="farsi.html" class="bento-card'), 'lobby card');
assert.ok(read('sitemap.xml').includes('<loc>https://hakimistan.ir/farsi.html</loc>'));
assert.match(read('sw.js'), /'\.\/farsi\.html'/);
assert.ok(read('README.md').includes('farsi.html'));
assert.ok(read('masir-yadgiri.html').includes('href="farsi.html"'));
assert.ok(read('panels/teacher.html').includes("'farsi.html':'مدرسه فارسی'"));
for (const g of ['farsi5-hamava', 'negaresh5-dastan']) {
  assert.ok(read(`games/${g}.html`).includes('<a class="top-link" href="../farsi.html">← مدرسهٔ فارسی</a>'), g + ' links back to the school');
  assert.ok(read(`games/${g}.html`).includes('<a class="brand" href="../index.html" title="بازگشت به لابی حکیمستان">'), g + ' brand still returns to the lobby');
}
console.log('farsi-school: 3 Persian games, progress from each save and site wiring OK');
