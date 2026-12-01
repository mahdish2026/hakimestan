// Run with: npm install --no-save --package-lock=false jsdom@26 && node tests/motaleat-school.cjs
// «مدرسهٔ مطالعات»: four journey cards in textbook order, progress from local saves,
// the animated atlas header, and the site wiring (lobby, sitemap, sw, README, teacher panel).
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { JSDOM } = require('jsdom');

const root = path.resolve(__dirname, '..');
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');
const src = read('motaleat.html');

function load(seed, reduce) {
  const dom = new JSDOM(src, {
    url: 'https://hakimistan.ir/motaleat.html',
    runScripts: 'dangerously',
    pretendToBeVisual: true,
    beforeParse(w) {
      for (const k in seed || {}) w.localStorage.setItem(k, JSON.stringify(seed[k]));
      w.matchMedia = (q) => ({ matches: Boolean(reduce) && /reduce/.test(q), addEventListener() {}, removeEventListener() {} });
      w.fetch = () => Promise.resolve({});
    }
  });
  return dom.window;
}

// ---- 1) static structure -------------------------------------------------
const doc = new JSDOM(src).window.document;
assert.equal(doc.querySelector('h1').textContent.trim(), 'مدرسه مطالعات');
assert.equal(doc.querySelector('link[rel="canonical"]').getAttribute('href'), 'https://hakimistan.ir/motaleat.html');
assert.match(doc.querySelector('meta[http-equiv="Content-Security-Policy"]').getAttribute('content'), /object-src 'none'/);
const cards = [...doc.querySelectorAll('main.games-grid > a.game-card')];
assert.deepEqual(cards.map((c) => c.getAttribute('href')), [
  'games/mahalle-hamdeli.html', 'games/iran-geography.html', 'games/jahan-gard.html', 'games/safar-ziarati.html', 'games/kohan-diyar.html'
], 'cards follow the textbook order');
assert.deepEqual(cards.map((c) => c.querySelector('.lesson-stamp').textContent), ['درس ۱ تا ۴', 'درس ۵ تا ۱۱', 'درس ۱۲ و ۱۳', 'درس ۱۴ تا ۱۷', 'درس ۱۸ تا ۲۱']);
for (const card of cards) {
  assert.ok(fs.existsSync(path.join(root, card.getAttribute('href'))), 'broken link ' + card.getAttribute('href'));
  assert.deepEqual([...card.children].map((el) => el.className), ['card-top', 'card-tags', 'card-cta']);
  assert.ok(card.getAttribute('aria-label'), 'card needs an accessible name');
  assert.equal(card.querySelectorAll('.topic').length, 2);
  assert.equal(card.querySelectorAll('.lesson-cover[aria-hidden="true"] svg').length, 1);
  assert.ok(card.querySelector('.trip-progress[aria-hidden="true"] .tp-bar i'), 'progress bar missing');
  const d = card.querySelector('.card-desc').textContent.trim();
  assert.ok(d.length >= 100 && d.length <= 200, 'description length ' + d.length);
}
// atlas header: decorative, a car on the road that pauses at five pins, ship/camel/plane
const map = doc.getElementById('atlasMap');
assert.equal(map.getAttribute('aria-hidden'), 'true');
const motion = map.querySelector('animateMotion mpath');
assert.equal(motion.getAttribute('href'), '#atlas-road');
const km = motion.parentNode;
assert.equal(km.getAttribute('keyPoints').split(';').length, km.getAttribute('keyTimes').split(';').length);
assert.equal(map.querySelectorAll('.pin-bob').length, 5);
for (const cls of ['atlas-ship', 'atlas-camel', 'atlas-cloud', 'compass-needle', 'atlas-road-base']) assert.ok(map.querySelector('.' + cls), cls);
assert.match(src, /@media \(prefers-reduced-motion:no-preference\)[\s\S]*\.atlas-sheet/, 'CSS motion only without reduced-motion');

// ---- 2) progress from local saves ----------------------------------------
let w = load({});
let c = [...w.document.querySelectorAll('.game-card')];
assert.ok(w.document.getElementById('atlasTotal').hidden, 'no total before any play');
assert.match(c[0].querySelector('.tp-txt').textContent, /شروع نشده/);
assert.equal(c[0].querySelector('.cta-text').textContent, 'ورود به محلهٔ همدلی');
assert.match(c[1].querySelector('.tp-txt').textContent, /شروع نشده/);
assert.equal(c[1].querySelector('.cta-text').textContent, 'ورود به ایران‌گرد کوچک');

const all = (ids) => ({
  missions: Object.fromEntries(ids.map((i) => [i, { a: true, b: true }])),
  games: Object.fromEntries(ids.map((i) => [i, { won: true, stars: 2 }]))
});
w = load({
  'hakim.irangeo.v1': { missions: { population: { a: true, b: true }, spread: { a: true } }, games: { population: { won: true, stars: 3 } } },
  'hakim.jahan.v1': all(['solar', 'spin', 'orbit', 'lines', 'grid', 'ship', 'continents', 'people', 'regions']),
  ftah_iran_highscore: { score: 14, name: 'x', rank: 'y' },
  'hakim.hamdeli.v1': { p: { S1: { story: 3, learn: [0, 1], games: { 0: { r: 1 }, 1: { r: 1 } }, trap: { r: 1 } }, S2: { story: 4, learn: [0], games: {} } }, done: { S1: { stars: 3 } } }
}, true);
c = [...w.document.querySelectorAll('.game-card')];
assert.equal(c[1].querySelector('.tp-txt').textContent, '۱ از ۱۰ ایستگاه کامل، ۳ ستاره');
assert.equal(c[1].querySelector('.cta-text').textContent, 'ادامهٔ سفر در ایران‌گرد کوچک');
assert.match(c[1].getAttribute('aria-label'), /۱ از ۱۰ ایستگاه کامل/);
assert.equal(c[2].querySelector('.tp-txt').textContent, 'همهٔ ۹ ایستگاه فتح شد، ۱۸ ستاره');
assert.ok(c[2].querySelector('.trip-progress').classList.contains('is-done'));
assert.equal(c[2].querySelector('.cta-text').textContent, 'ورود به جهان‌گرد کوچک');
assert.match(c[3].querySelector('.tp-txt').textContent, /شروع نشده/);
assert.equal(c[4].querySelector('.tp-txt').textContent, 'بهترین امتیاز: ۱۴ از ۲۰');
assert.equal(c[0].querySelector('.tp-txt').textContent, '۱ از ۱۲ ایستگاه کامل، ۳ ستاره');
assert.equal(c[0].querySelector('.cta-text').textContent, 'ادامهٔ سفر در محلهٔ همدلی');
const total = w.document.getElementById('atlasTotal');
assert.ok(!total.hidden);
// hamdeli (1+0.3)/12, iran 4/30, jahan 1, safar 0, kohan 14/20 → (0.1083+0.1333+1+0+0.7)/5 = 39%
assert.match(total.textContent, /۳۹٪/);

// broken saves never throw
w = load({ 'hakim.irangeo.v1': 'oops', 'hakim.safar.v1': { missions: null, games: 5 } });
assert.match(w.document.querySelector('.game-card .tp-txt').textContent, /شروع نشده/);

// ---- 3) site wiring --------------------------------------------------------
assert.ok(read('index.html').includes('<a href="motaleat.html" class="bento-card'), 'lobby card');
assert.ok(read('sitemap.xml').includes('<loc>https://hakimistan.ir/motaleat.html</loc>'), 'sitemap');
assert.match(read('sw.js'), /'\.\/motaleat\.html'/, 'sw precache');
assert.ok(read('README.md').includes('motaleat.html'), 'README');
assert.ok(read('masir-yadgiri.html').includes('href="motaleat.html"'), 'learning-path link');
assert.ok(read('panels/teacher.html').includes("'motaleat.html':'مدرسه مطالعات'"), 'teacher page name');
for (const g of ['mahalle-hamdeli', 'iran-geography', 'jahan-gard', 'safar-ziarati']) {
  const html = read(`games/${g}.html`);
  assert.ok(html.includes('<a class="top-link" href="../motaleat.html">← مدرسهٔ مطالعات</a>'), g + ' links back to the school');
}
console.log('motaleat-school: 5 journeys in textbook order, progress and site wiring OK');
