// Run with: npm install --no-save --package-lock=false jsdom@26 && node tests/math-school-progress.cjs
// «مدرسهٔ ریاضی»: each card shows the progress read from its own game's save (like the Persian and
// studies schools), plus one overall line in the header. The page only reads; broken saves never throw.
// Part 3 guards the hardcoded station/question counts against the games' real data.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const { JSDOM } = require('jsdom');

const root = path.resolve(__dirname, '..');
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');
const src = read('math-learning.html');

function load(seed, student) {
  return new JSDOM(src, {
    url: 'https://hakimistan.ir/math-learning.html',
    runScripts: 'dangerously',
    pretendToBeVisual: true,
    beforeParse(w) {
      for (const k in seed || {}) w.localStorage.setItem(k, typeof seed[k] === 'string' ? seed[k] : JSON.stringify(seed[k]));
      w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
      w.fetch = () => Promise.resolve({});
      if (student) w.HakimStudent = { get: () => student };
    }
  }).window;
}
const cardsOf = (w) => Object.fromEntries([...w.document.querySelectorAll('.game-card')].map((c) => [c.dataset.prog, c]));
const txt = (c) => c.querySelector('.tp-txt').textContent;
const cta = (c) => c.querySelector('.cta-text').textContent;

// ---- 1) static structure ---------------------------------------------------
const doc = new JSDOM(src).window.document;
const cards = [...doc.querySelectorAll('main.games-grid > a.game-card')];
assert.equal(cards.length, 10);
assert.deepEqual(cards.map((c) => c.dataset.prog),
  ['adad', 'learning-1', 'time-mission', 'olgoha', 'fasl2', 'nesbat', 'geometry', 'decimals', 'measurement', 'stats']);
for (const card of cards) {
  assert.equal(card.getAttribute('href'), `games/math-${card.dataset.prog}.html`);
  assert.ok(card.querySelector('.card-tags > .trip-progress[aria-hidden="true"] .tp-bar i'), 'progress bar lives inside card-tags');
  assert.match(card.querySelector('.tp-txt').textContent, /^هنوز شروع نکرده‌ای؛/);
  assert.equal(card.querySelector('.cta-text').textContent, 'ورود به ' + card.querySelector('.card-name').textContent);
}
assert.ok(doc.getElementById('atlasTotal').hasAttribute('hidden'));
assert.match(src, /@media \(prefers-reduced-motion:no-preference\) \{\n  \.tp-bar i::after \{ animation/, 'shine only without reduced motion');
const progScript = src.slice(src.indexOf('مدرسهٔ ریاضی: پیشرفت'), src.indexOf('</script>', src.indexOf('مدرسهٔ ریاضی: پیشرفت')));
assert.doesNotMatch(progScript, /setItem|fetch\(|sendBeacon/, 'the progress script only reads');

// ---- 2) progress -------------------------------------------------------------
let w = load({});
let c = cardsOf(w);
assert.ok(w.document.getElementById('atlasTotal').hidden);
Object.values(c).forEach((card) => { assert.match(txt(card), /هنوز/); assert.match(cta(card), /^ورود به/); });

const geoDone = {};
['m1', 'm2', 'm3', 'm4', 'a1', 'tr1', 'bu1-design', 'zz9'].forEach((id) => { geoDone[id] = { correct: true, date: '2026-11-01T00:00:00Z' }; });
geoDone.a2 = { correct: false };
w = load({
  'hakim.adad.v1': { done: { 'pv-lab-1': { ok: true }, 'pv-num-1': { ok: true }, 'pv-ch-2': { ok: true }, 'tt-lab-1': { ok: true }, 'tt-lab-2': { ok: false } },
    games: { 'pv-table': { won: true, stars: 3 }, 'times-ten': { won: true, stars: 2 } } },
  'tagsim-game-v1': { next: 3, stars: [3, 2, 0, 0, 0] },
  'mission-time-entry-progress-v1': { completed: [true, true, true, false, false, false, false, false] },
  hakimestan_olgo_v1: { stars: 20, maxByQ: { 2: 3, 3: 2, 17: 3, 18: 3, 19: 3, 21: 3, 22: 3, 23: 3, 99: 3 }, landCleared: {} },
  hakim_fasl2_active_name_v1: 'سارا',
  ['hakim_fasl2_profile_v1_' + encodeURIComponent('سارا')]: { completed: [true, true, false, false, false, false], bestStars: [3, 2, 0, 0, 0, 0] },
  hakimestan_nesbat_v2: { stars: 7, maxByQ: { '0|الف': 3, '0|ب': 2, '1|ج': 2, junk: 3 }, landCleared: { 4: true } },
  'hakim.geometry.v1.last': JSON.stringify('سارا'),
  'hakim.geometry.v1.player.سارا': { done: geoDone },
  'hakim.decimals.v1.player.کاوشگر مهمان': { done: { paint37: { correct: true }, fraction: { correct: true }, equal: { correct: false } } },
  'hakim.measurement.v1': { done: Object.fromEntries(['rh-lab-1', 'rh-num-1', 'rh-choice-1', 'rh-num-2', 'rh-choice-2', 'tr-lab-1'].map((id) => [id, { ok: true }])) },
  'hakim.stats.v1': { done: { 'mmn-num-1': { ok: true }, 'mf-num-1': { ok: true } } }
});
c = cardsOf(w);
assert.equal(txt(c.adad), '۱ از ۱۰ ایستگاه کامل، ۵ ستاره');
assert.equal(cta(c.adad), 'ادامه در عددستان');
assert.match(c.adad.getAttribute('aria-label'), /^ورود به عددستان؛.* — ۱ از ۱۰ ایستگاه کامل، ۵ ستاره$/);
assert.equal(txt(c['learning-1']), '۲ از ۵ مرحله، ۵ ستاره');
assert.match(c['learning-1'].getAttribute('aria-label'), /^ورود به تقسیم چکشی؛ .+ — ۲ از ۵ مرحله، ۵ ستاره$/, 'cards without an aria-label get one built from their copy');
assert.equal(txt(c['time-mission']), '۳ از ۸ مرحله');
assert.equal(txt(c.olgoha), '۱ از ۵ سرزمین، ۲۰ ستاره');
assert.equal(txt(c.fasl2), '۲ از ۶ جزیره، ۵ ستاره');
assert.equal(txt(c.nesbat), '۱ از ۵ سرزمین، ۷ ستاره');
assert.equal(txt(c.geometry), '۱ از ۱۲ ایستگاه کامل، ۷ از ۴۸ تمرین');
assert.equal(txt(c.decimals), '۲ از ۷۶ تمرین');
assert.equal(txt(c.measurement), '۱ از ۱۰ ایستگاه کامل، ۶ از ۵۰ تمرین');
assert.equal(txt(c.stats), '۰ از ۹ ایستگاه کامل، ۲ از ۴۵ تمرین');
assert.equal(cta(c.stats), 'ادامه در آمارستان');
// (8/40 + 2/5 + 3/8 + 8/39 + 2/6 + 17/67 + 7/48 + 2/76 + 6/50 + 2/45) / 10 ≈ 21%
const total = w.document.getElementById('atlasTotal');
assert.equal(total.hidden, false);
assert.equal(total.textContent, '🧮 تا این‌جا ۲۱٪ از مسیر مدرسهٔ ریاضی را رفته‌ای.');

// finished games: «همهٔ …», done state, CTA stays «ورود به …»
const adadAll = { done: {}, games: {} };
for (const [pre, id] of [['pv', 'pv-table'], ['tt', 'times-ten'], ['ba', 'bundles-axis'], ['ac', 'add-compare'], ['zr', 'zeros'], ['bl', 'billion'], ['rw', 'read-write'], ['ca', 'compare-axis'], ['rd', 'rounding'], ['pb', 'problems']]) {
  for (let i = 1; i <= 3; i++) adadAll.done[`${pre}-x-${i}`] = { ok: true };
  adadAll.games[id] = { won: true, stars: 3 };
}
w = load({
  'hakim.adad.v1': adadAll,
  'tagsim-game-v1': { next: 5, stars: [3, 3, 3, 3, 1] },
  'mission-time-entry-progress-v1': { completed: Array(8).fill(true) },
  hakimestan_olgo_v1: { stars: 117, landCleared: { 0: true, 1: true, 2: true, 3: true, 4: true } }
});
c = cardsOf(w);
assert.equal(txt(c.adad), 'همهٔ ۱۰ ایستگاه، ۳۰ ستاره');
assert.ok(c.adad.querySelector('.trip-progress').classList.contains('is-done'));
assert.equal(cta(c.adad), 'ورود به عددستان');
assert.equal(txt(c['learning-1']), 'همهٔ ۵ مرحله، ۱۳ ستاره');
assert.equal(txt(c['time-mission']), 'همهٔ ۸ مرحله');
assert.equal(txt(c.olgoha), 'همهٔ ۵ سرزمین، ۱۱۷ ستاره');
assert.equal(cta(c.olgoha), 'ورود به الگوستان');
assert.match(txt(c.stats), /هنوز/);

// per-name saves follow the student who is signed in on the site
w = load({
  ['hakim_fasl2_profile_v1_' + encodeURIComponent('علی')]: { completed: [true, false, false, false, false, false], bestStars: [1] },
  ['hakim_fasl2_profile_v1_' + encodeURIComponent('مینا')]: { completed: [true, true, true, true, false, false], bestStars: [3, 3, 3, 3] },
  'hakim.geometry.v1.player.علی': { done: { m1: { correct: true } } },
  'hakim.decimals.v1.player.مینا': { done: { paint37: { correct: true }, build: { correct: true }, zoom: { correct: true } } },
  'mission-time-entry-progress-v1': { completed: [true, true, true, true, true] },
  ['mission-time-entry-profile-v1:' + encodeURIComponent('علی')]: { completed: [true] }
}, 'علی');
c = cardsOf(w);
assert.equal(txt(c.fasl2), '۱ از ۶ جزیره، ۱ ستاره');
assert.equal(txt(c.geometry), '۰ از ۱۲ ایستگاه کامل، ۱ از ۴۸ تمرین');
assert.equal(txt(c.decimals), '۳ از ۷۶ تمرین', 'no save for the student → the furthest save on this device');
assert.equal(txt(c['time-mission']), '۱ از ۸ مرحله');

// broken saves never throw
w = load({
  'hakim.adad.v1': 'oops{', 'tagsim-game-v1': '[', 'mission-time-entry-progress-v1': '5', hakimestan_olgo_v1: '{"maxByQ":null}',
  hakim_fasl2_active_name_v1: 'x', hakim_fasl2_profile_v1_x: 'null', hakimestan_nesbat_v2: '"str"', 'hakim.geometry.v1.last': '{',
  'hakim.decimals.v1.player.کاوشگر مهمان': '{"done":[1,2]}', 'hakim.measurement.v1': '{"done":{"rh-1":null}}', 'hakim.stats.v1': 'true'
});
Object.values(cardsOf(w)).forEach((card) => assert.match(txt(card), /هنوز/));
assert.ok(w.document.getElementById('atlasTotal').hidden);

// ---- 3) the hardcoded counts match the games ----------------------------------
function dataOf(rel) {
  const sandbox = { window: {}, console };
  sandbox.globalThis = sandbox;
  vm.runInNewContext(read(rel), sandbox);
  return Object.values(sandbox.window).concat(Object.values(sandbox)).find((v) => v && Array.isArray(v.stages));
}
const prefixes = (d) => d.stages.map((s) => {
  const set = [...new Set(s.tasks.map((t) => /^[a-z]+/.exec(t.id)[0]))];
  assert.equal(set.length, 1, `${s.id}: one task prefix per station`);
  return set[0];
});
const page = progScript;
const adad = dataOf('games/math-adad/data.js');
assert.ok(adad.stages.length === 10 && adad.stages.every((s) => s.tasks.length === 3));
adad.stages.forEach((st, i) => assert.ok(page.includes(`['${prefixes(adad)[i]}', '${st.id}']`), `adad station ${st.id}`));
const geo = dataOf('games/math-geometry/data.js');
assert.ok(geo.stages.every((s) => s.tasks.length === 4) && geo.stages.length === 12);
assert.ok(page.includes(JSON.stringify(prefixes(geo)).replace(/"/g, "'").replace(/,/g, ', ')), 'geometry station prefixes');
for (const [g, per] of [['measurement', 5], ['stats', 5]]) {
  const d = dataOf(`games/math-${g}/data.js`);
  assert.ok(d.stages.every((s) => s.tasks.length === per), g);
  assert.ok(page.includes(JSON.stringify(prefixes(d)).replace(/"/g, "'").replace(/,/g, ', ') + ', ' + per + ')'), `${g} station prefixes`);
}
assert.equal(dataOf('games/math-decimals/data.js').stages.flatMap((s) => s.tasks).length, 76);
function stepsOf(rel) {
  const t = read(rel), s = t.indexOf('const STEPS = [');
  let i = t.indexOf('[', s), d = 0, e = i;
  for (; e < t.length; e++) { if (t[e] === '[') d++; else if (t[e] === ']' && !--d) break; }
  const stub = new Proxy({}, { has: () => true, get: (o, k) => (k === Symbol.unscopables ? undefined : (typeof k === 'string' && k in globalThis ? globalThis[k] : () => '')) });
  const steps = new Function('stub', 'with(stub){return ' + t.slice(i, e + 1) + '}')(stub);
  const q = [], start = [];
  steps.forEach((st, idx) => { if (start[st.land] === undefined) start[st.land] = idx; if (st.type) q[st.land] = (q[st.land] || 0) + 1; });
  return { q, start, length: steps.length };
}
const olgo = stepsOf('games/math-olgoha.html');
assert.deepEqual(olgo.q, [12, 6, 7, 5, 9]);
assert.deepEqual(olgo.start, [0, 16, 24, 33, 40]);
assert.equal(olgo.length, 51);
assert.deepEqual(stepsOf('games/math-nesbat.html').q, [12, 18, 12, 11, 14]);
assert.match(read('games/math-nesbat.html'), /s\._id = s\.land \+ '\|' \+ s\.title/, 'nesbat keys answers by «land|title»');
assert.match(read('games/math-learning-1.html'), /stars: \[0,0,0,0,0\]/);
assert.match(read('games/math-time-mission.html'), /completed:Array\(8\)\.fill\(false\)/);
assert.match(read('games/math-time-mission.html'), /PROFILE_KEY_PREFIX = 'mission-time-entry-profile-v1:'/);
assert.equal((read('games/math-fasl2.html').match(/^ {8}short:'/gm) || []).length, 6);
assert.match(read('games/math-fasl2.html'), /STORE_PREFIX = 'hakim_fasl2_profile_v1_'/);
assert.match(read('games/math-decimals/app.js'), /KEY='hakim\.decimals\.v1\.'/);
assert.match(read('games/math-geometry/app.js'), /PREFIX='hakim\.geometry\.v1\.'/);

console.log(JSON.stringify({ cards: cards.length, partialSeedTotal: '۲۱٪', hardcodedCountsMatchGames: true }, null, 2));
