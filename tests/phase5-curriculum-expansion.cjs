// Run with: npm install --no-save --package-lock=false jsdom@26 && node tests/phase5-curriculum-expansion.cjs
// Phase 5 — curriculum expansion: «پیمانه‌ستان» (فصل ۶)، «آمارستان» (فصل ۷)،
// «هم‌آواستان»، «ایران‌گرد کوچک»، «کلاس‌یار» و «گذرنامهٔ قهرمان و تقویم یادگیری».
// Verifies the data banks, page shells, offline/PWA wiring and ecosystem registries.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const { JSDOM, VirtualConsole } = require('jsdom');

const root = path.resolve(__dirname, '..');
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');
const exists = (rel) => fs.existsSync(path.join(root, rel));
const quiet = () => new VirtualConsole();
const parse = (html) => new JSDOM(html, { url: 'https://hakimistan.ir/', virtualConsole: quiet() }).window.document;

function loadData(rel, globalName) {
  const sandbox = { window: {} };
  sandbox.globalThis = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(read(rel), sandbox, { filename: rel });
  const data = sandbox.window[globalName];
  assert.ok(data, `${rel} must expose window.${globalName}`);
  return data;
}

const GAMES = [
  { id: 'math-measurement', name: 'پیمانه‌ستان', global: 'MeasurementData', app: 'PeymanestanApp', storage: 'hakim.measurement.v1' },
  { id: 'math-stats', name: 'آمارستان', global: 'StatsData', app: 'AmarestanApp', storage: 'hakim.stats.v1' },
  { id: 'farsi5-hamava', name: 'هم‌آواستان', global: 'HamavaData', app: 'HamavaApp', storage: 'hakim.hamava.v1' },
  { id: 'iran-geography', name: 'ایران‌گرد کوچک', global: 'IranGardData', app: 'IranGeoApp', storage: 'hakim.irangeo.v1' },
  { id: 'math-adad', name: 'عددستان', global: 'AdadData', app: 'AdadApp', storage: 'hakim.adad.v1' }
];
const NEW_ROOT_PAGES = ['kelasyar.html', 'masir-yadgiri.html'];

// ---- 1) modular page shells ---------------------------------------------
for (const g of GAMES) {
  const shell = `games/${g.id}.html`;
  const html = read(shell);
  assert.ok(Buffer.byteLength(html) < 10 * 1024, `${shell} must stay a light (<10 KB) shell`);
  for (const f of ['style.css', 'data.js', 'app.js']) {
    assert.ok(exists(`games/${g.id}/${f}`), `games/${g.id}/${f} missing`);
    assert.ok(html.includes(`${g.id}/${f}`), `${shell} must load ${g.id}/${f}`);
  }
  const doc = parse(html);
  assert.equal(doc.documentElement.getAttribute('lang'), 'fa', `${shell}: lang=fa`);
  assert.equal(doc.documentElement.getAttribute('dir'), 'rtl', `${shell}: dir=rtl`);
  assert.equal(doc.querySelectorAll('h1').length, 1, `${shell}: exactly one <h1>`);
  assert.ok(doc.querySelector('link[rel="canonical"]'), `${shell}: canonical link missing`);
  assert.ok(doc.querySelector('meta[http-equiv="Content-Security-Policy"]'), `${shell}: CSP meta missing`);
  assert.ok(doc.querySelector('main#main'), `${shell}: <main id="main"> missing`);
  assert.ok(doc.title.includes(g.name.split(' ')[0]), `${shell}: title must name ${g.name}`);
  const app = read(`games/${g.id}/app.js`);
  assert.ok(app.includes(g.storage), `${g.id}/app.js must persist under ${g.storage}`);
  assert.ok(app.includes(`window.${g.app}`) || app.includes(`root.${g.app}`), `${g.id}/app.js must expose ${g.app}`);
  assert.ok(app.includes(g.id), `${g.id}/app.js must report gameId ${g.id}`);
  assert.match(app, /گواهی‌نامه/, `${g.id}/app.js must award a certificate (گواهی‌نامه with ZWNJ)`);
  const css = read(`games/${g.id}/style.css`);
  assert.match(css, /@media print/, `${g.id}/style.css needs print styles`);
  assert.match(css, /size:\s*A4/, `${g.id}/style.css must print on A4`);
  assert.match(css, /prefers-reduced-motion/, `${g.id}/style.css must honour reduced motion`);
}

// ---- 2) math data banks: every task is answerable with its own key -------
function verifyMath(data, label, minStages, minTasks) {
  assert.ok(data.stages.length >= minStages, `${label}: expected >= ${minStages} stations`);
  let tasks = 0;
  const ids = new Set();
  const answerSlots = [0, 0, 0];
  for (const st of data.stages) {
    assert.ok(st.title && st.lesson, `${label}/${st.id}: station needs a title and a micro-lesson (درسنامه)`);
    for (const part of ['story', 'formula', 'worked', 'trap']) {
      assert.ok(String(st.lesson[part] || '').trim().length > 10, `${label}/${st.id}: lesson needs a «${part}» step before practice`);
    }
    assert.ok(st.demoKind, `${label}/${st.id}: lesson needs an interactive visual demo`);
    assert.ok(st.tasks.length >= 4, `${label}/${st.id}: station needs >= 4 tasks`);
    for (const t of st.tasks) {
      tasks++;
      assert.ok(!ids.has(t.id), `${label}: duplicate task id ${t.id}`);
      ids.add(t.id);
      assert.ok(t.prompt && t.hint && t.why, `${label}/${t.id}: prompt, hint and why are required`);
      if (t.kind === 'choice') {
        assert.ok(Array.isArray(t.options) && t.options.length >= 2, `${label}/${t.id}: options missing`);
        assert.equal(new Set(t.options).size, t.options.length, `${label}/${t.id}: duplicate options`);
        assert.equal(data.checkAnswer(t, t.answer), true, `${label}/${t.id}: key must be accepted`);
        for (let i = 0; i < t.options.length; i++) {
          if (i !== t.answer) assert.equal(data.checkAnswer(t, i), false, `${label}/${t.id}: wrong option ${i} accepted`);
        }
        if (t.options.length === 3) answerSlots[t.answer]++;
      } else {
        assert.ok(Number.isFinite(t.answer), `${label}/${t.id}: numeric answer required`);
        assert.equal(data.checkAnswer(t, String(t.answer)), true, `${label}/${t.id}: numeric key must be accepted`);
        assert.notEqual(data.checkAnswer(t, String(t.answer + 7)), true, `${label}/${t.id}: wrong number accepted`);
        // Persian digits and the Persian decimal separator must be understood.
        const fa = String(t.answer).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]).replace('.', '٫');
        assert.equal(data.checkAnswer(t, fa), true, `${label}/${t.id}: Persian-digit key must be accepted`);
      }
    }
  }
  assert.ok(tasks >= minTasks, `${label}: expected >= ${minTasks} tasks, found ${tasks}`);
  // Correct options must not cluster in one slot (guessing "always the first" must not work).
  const totalSlots = answerSlots.reduce((a, b) => a + b, 0);
  if (totalSlots >= 9) {
    for (const n of answerSlots) assert.ok(n >= Math.floor(totalSlots / 6), `${label}: unbalanced answer positions ${answerSlots}`);
  }
  return tasks;
}
const measurement = loadData('games/math-measurement/data.js', 'MeasurementData');
const stats = loadData('games/math-stats/data.js', 'StatsData');
const measurementTasks = verifyMath(measurement, 'پیمانه‌ستان', 10, 50);
const statsTasks = verifyMath(stats, 'آمارستان', 9, 45);

// Textbook coverage keywords (Chapter 6 & 7 of the Grade 5 math book).
const mText = JSON.stringify(measurement.stages);
for (const kw of ['لوزی', 'ذوزنقه', 'دایره', 'حجم', 'گنجایش', 'لیتر', 'سی‌سی']) {
  assert.ok(mText.includes(kw), `پیمانه‌ستان must cover «${kw}»`);
}
const sText = JSON.stringify(stats.stages);
for (const kw of ['نمودار ستونی', 'دایره‌ای', 'خط شکسته', 'میانگین', 'احتمال', 'تاس']) {
  assert.ok(sText.includes(kw), `آمارستان must cover «${kw}»`);
}
// Lab tasks must refuse a correct number typed without building the model.
const labTask = measurement.stages.flatMap((s) => s.tasks).find((t) => t.kind === 'lab' && t.labType === 'rhombus');
assert.ok(labTask, 'پیمانه‌ستان needs a rhombus lab');
assert.equal(measurement.checkAnswer(labTask, String(labTask.answer), { d1: 1, d2: 1 }), 'lab-incomplete');

// ---- 3) Persian homophones ----------------------------------------------
const hamava = loadData('games/farsi5-hamava/data.js', 'HamavaData');
assert.ok(hamava.chapters.length >= 6, 'هم‌آواستان needs 6 chapters');
assert.ok(hamava.lexicon.length >= 20, 'هم‌آواستان lexicon needs >= 20 pairs');
let hamavaTasks = 0;
for (const ch of hamava.chapters) {
  for (const t of ch.tasks) {
    hamavaTasks++;
    assert.ok(t.sentence && t.why && t.hint, `هم‌آواستان/${t.id}: sentence, hint and why required`);
    assert.ok(Number.isInteger(t.answer) && t.options[t.answer] !== undefined, `هم‌آواستان/${t.id}: invalid key`);
    assert.equal(new Set(t.options).size, t.options.length, `هم‌آواستان/${t.id}: duplicate options`);
  }
}
assert.ok(hamavaTasks >= 36, 'هم‌آواستان needs >= 36 tasks');

// ---- 4) Iran geography (درس‌های ۵ تا ۱۱، ۱۰ ایستگاه کتاب‌محور) -------------
const geo = loadData('games/iran-geography/data.js', 'IranGardData');
const GEO_IDS = ['population', 'spread', 'river', 'watermap', 'factory', 'industry', 'roads', 'transport', 'govern', 'neighbors'];
assert.equal(JSON.stringify(geo.stages.map((s) => s.id)), JSON.stringify(GEO_IDS), 'ایران‌گرد کوچک must follow the book: 10 stations for lessons 5–11 in order');
let geoPoints = 0;
for (const st of geo.stages) {
  assert.ok(st.title && st.pages && st.badge, `ایران‌گرد/${st.id}: title, book pages and badge are required`);
  const L = st.lesson;
  for (const part of ['story', 'missionA', 'missionB', 'rule', 'trap']) {
    assert.ok(String(L[part] || '').trim().length > 10, `ایران‌گرد/${st.id}: lesson needs «${part}»`);
  }
  assert.ok(Array.isArray(L.points) && L.points.length >= 3, `ایران‌گرد/${st.id}: lesson needs >= 3 discovery points`);
  geoPoints += L.points.length;
  assert.ok(exists(`games/iran-geography/audio/${st.id}.mp3`), `ایران‌گرد/${st.id}: recorded narration audio missing`);
}
// Book accuracy: guard against the old, out-of-book claims and keep the 7 land neighbours.
{
  const bank = ['data.js', 'arcade.js', 'scenes.js', 'scenes2.js'].map((f) => read('games/iran-geography/' + f)).join('\n');
  for (const bad of ['تنها رود قابل کشتیرانی', 'بزرگ‌ترین دریاچهٔ جهان', 'تنها بندر اقیانوسی', 'طولانی‌ترین مرز', 'نواحی آب‌وهوایی']) {
    assert.ok(!bank.includes(bad), 'ایران‌گرد must not teach the out-of-book claim «' + bad + '»');
  }
  for (const nb of ['ترکمنستان', 'آذربایجان', 'ارمنستان', 'ترکیه', 'عراق', 'افغانستان', 'پاکستان']) {
    assert.ok(bank.includes(nb), 'ایران‌گرد must include the neighbour ' + nb);
  }
  for (const fact of ['۱۳۳۵', '۱۴۰۰', 'مادرچاه', 'مظهر', 'گاوخونی', 'ارومیه', 'بافق', 'مبارکه', 'چادرملو', 'شورای نگهبان', '۹۸']) {
    assert.ok(bank.includes(fact), 'ایران‌گرد must teach the book fact «' + fact + '»');
  }
}
// Every station has two interactive scenes and an arcade game.
{
  const sandbox = { window: { matchMedia: () => ({ matches: false }) } };
  sandbox.globalThis = sandbox;
  vm.createContext(sandbox);
  for (const f of ['iran-map.js', 'data.js', 'art.js', 'scenes.js', 'scenes2.js', 'arcade.js']) vm.runInContext(read('games/iran-geography/' + f), sandbox, { filename: f });
  const { IranGardMap, IranArt, IranScenes, IranArcade } = sandbox.window;
  assert.ok(IranGardMap && IranArt && typeof IranArt.iranMap === 'function', 'iran-map.js/art.js must expose IranGardMap and IranArt.iranMap');
  assert.ok(IranScenes && typeof IranScenes.mount === 'function', 'scenes must expose IranScenes.mount');
  assert.ok(IranArcade && typeof IranArcade.mount === 'function', 'arcade.js must expose IranArcade.mount');
  const svg = IranArt.iranMap({ cities: ['tehran'], rivers: true });
  assert.ok(/<svg[^>]*role="(img|group)"/.test(svg) && svg.includes('ig-iran'), 'Iran map must render as an accessible SVG');
}
// ---- 5) کلاس‌یار and the passport ----------------------------------------
for (const rel of NEW_ROOT_PAGES) {
  const html = read(rel);
  const doc = parse(html);
  assert.equal(doc.querySelectorAll('h1').length, 1, `${rel}: exactly one <h1>`);
  assert.ok(doc.querySelector('meta[http-equiv="Content-Security-Policy"]'), `${rel}: CSP missing`);
  assert.ok(Buffer.byteLength(html) < 700 * 1024, `${rel}: must stay under 700 KB`);
  assert.match(html, /@page\s*\{[^}]*size:\s*A4/, `${rel}: A4 print sheet missing`);
  for (const a of doc.querySelectorAll('a[href]')) {
    const href = a.getAttribute('href');
    if (/^(https?:|mailto:|tel:|#|javascript:)/.test(href)) continue;
    assert.ok(exists(href.split(/[?#]/)[0]), `${rel}: broken link ${href}`);
  }
}
const kelasyar = read('kelasyar.html');
assert.ok(kelasyar.includes('hakimestan_daftar_v1'), 'کلاس‌یار must read the دفتر معلم roster');
assert.ok(kelasyar.includes('indexedDB'), 'کلاس‌یار must keep an IndexedDB copy');
assert.ok(kelasyar.includes("hqf"), 'کلاس‌یار duel must import HQF question files');
assert.ok(kelasyar.includes('getUserMedia'), 'کلاس‌یار calm meter uses the (optional) microphone');

const masir = read('masir-yadgiri.html');
const masirGames = [...masir.matchAll(/\{ id: '([a-z0-9-]+)', title: '[^']+', cat: '[^']+', icon: '[^']+', href: '([^']+)'/g)];
assert.equal(masirGames.length, 156, 'passport must stamp all 30 student games, 12 Science School lessons, 44 math solution films, 3 math reading films, the tracked nonexclusive p185 sample-answer film, 12 social-studies films, 3 math programs, 8 chapter-end stations and 17 Persian lesson films and seventeen Negaresh lesson films and one Negaresh chapter-end station');
for (const [, id, href] of masirGames) {
  assert.ok(exists(href), `passport links to a missing game: ${href}`);
  assert.equal(href, `games/${id}.html`, `passport id/href mismatch for ${id}`);
}
const passportIds = new Set(masirGames.map(([, id]) => id));
const unregisteredMathFilmIds = ['math-film-kasr40','math-film-jam51','math-film-zarb53','math-film-taqsim59','math-film-makhlut66','math-film-morur2','math-film-nesbat78','math-film-nesbat80','math-film-nesbat82','math-film-nesbat84','math-film-reading102','math-film-reading156'];
const calendarSource = masir.slice(masir.indexOf('const MONTHS = ['), masir.indexOf('let state = (function'));
for (const id of unregisteredMathFilmIds) {
  assert.ok(passportIds.has(id), `${id}: registered as one of the 144 passport stamps`);
  assert.ok(calendarSource.includes(`href: 'games/${id}.html'`), `${id}: included in the learning calendar`);
}
assert.ok(passportIds.has('math-film-p185-forest'), 'the open-ended p185 sample has an independent passport stamp');
assert.ok(passportIds.has('negaresh5-d01'), 'the Negaresh lesson-1 film has its own passport stamp');
assert.ok(passportIds.has('negaresh5-d02'), 'the Negaresh lesson-2 film has its own passport stamp');
assert.ok(passportIds.has('negaresh5-d03'), 'the Negaresh lesson-3 film has its own passport stamp');
assert.ok(passportIds.has('negaresh5-d04'), 'the Negaresh lesson-4 film has its own passport stamp');
assert.ok(passportIds.has('negaresh5-d05'), 'the Negaresh lesson-5 film has its own passport stamp');
for (let n = 6; n <= 17; n++) {
  const id = `negaresh5-d${String(n).padStart(2, '0')}`;
  assert.ok(passportIds.has(id), `${id}: later Negaresh lesson has its own passport stamp`);
  assert.ok(calendarSource.includes(`href: 'games/${id}.html'`), `${id}: linked in the learning calendar`);
}
assert.ok(passportIds.has('negaresh5-c01'), 'the Negaresh chapter-end station has its own passport stamp');
assert.ok(calendarSource.includes("href: 'games/negaresh5-d02.html'"), 'Negaresh lesson 2 is linked in the learning calendar');
assert.ok(calendarSource.includes("href: 'games/negaresh5-d03.html'"), 'Negaresh lesson 3 is linked in the learning calendar');
assert.ok(calendarSource.includes("href: 'games/negaresh5-d04.html'"), 'Negaresh lesson 4 is linked in the learning calendar');
assert.ok(calendarSource.includes("href: 'games/negaresh5-d01.html'"), 'Negaresh lesson 1 is linked in the learning calendar');
assert.ok(calendarSource.includes("href: 'games/negaresh5-c01.html'"), 'Negaresh chapter end is linked in the learning calendar');
assert.ok(passportIds.has('farsi-film-d11'), 'the D11 Persian lesson film has its own passport stamp');
assert.ok(calendarSource.includes("href: 'games/farsi-film-d11.html'"), 'D11 is linked in the learning calendar');
assert.ok(passportIds.has('farsi-film-d12'), 'the D12 Persian lesson film has its own passport stamp');
assert.ok(calendarSource.includes("href: 'games/farsi-film-d12.html'"), 'D12 is linked in the learning calendar');
assert.ok(passportIds.has('farsi-film-d13'), 'the D13 Persian lesson film has its own passport stamp');
assert.ok(calendarSource.includes("href: 'games/farsi-film-d13.html'"), 'D13 is linked in the learning calendar');
assert.ok(passportIds.has('farsi-film-d14'), 'the D14 Persian lesson film has its own passport stamp');
assert.ok(calendarSource.includes("href: 'games/farsi-film-d14.html'"), 'D14 is linked in the learning calendar');
assert.ok(passportIds.has('farsi-film-d15'), 'the D15 Persian lesson film has its own passport stamp');
assert.ok(calendarSource.includes("href: 'games/farsi-film-d15.html'"), 'D15 is linked in the learning calendar');
for (const id of ['d07', 'd16', 'd17']) {
  assert.ok(passportIds.has(`farsi-film-${id}`), `${id.toUpperCase()} has its own Persian-film passport stamp`);
  assert.ok(calendarSource.includes(`href: 'games/farsi-film-${id}.html'`), `${id.toUpperCase()} is linked in the learning calendar`);
}
assert.ok(calendarSource.includes("href: 'games/math-film-p185-forest.html'") && calendarSource.includes('پرسش باز صفحهٔ ۱۸۵'), 'the optional p185 sample remains linked in the learning calendar');
const p185Player = read('games/math-film/p185-forest/player.js');
assert.ok(p185Player.includes("const PROGRESS_KEY = 'hakim.mathfilm.v1'") && p185Player.includes('markSceneSeen(currentScene(), currentIndex)'), 'p185 stores completed scenes in the shared math-film progress record');
assert.ok(p185Player.includes("const GAME_ID = 'math-film-p185-forest'") && p185Player.includes('companion.reportStage'), 'p185 reports progress using its independent teacher-panel game id');
assert.ok(read('panels/teacher.html').includes("'math-film-p185-forest':'پاسخ نمونهٔ فیلمیِ غیرانحصاری: حفظ جنگل‌ها (ص ۱۸۵)'"), 'teacher panel has a display label for the p185 sample film');
for (const g of GAMES) {
  assert.ok(masir.includes(`'${g.storage}'`), `passport must detect ${g.id} via ${g.storage}`);
}
for (const month of ['مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند', 'فروردین', 'اردیبهشت']) {
  assert.ok(masir.includes(month), `learning calendar must include ${month}`);
}

// Passport stamping works against real localStorage contents.
{
  const dom = new JSDOM(masir, {
    url: 'https://hakimistan.ir/masir-yadgiri.html',
    runScripts: 'dangerously',
    pretendToBeVisual: true,
    virtualConsole: quiet(),
    beforeParse(win) {
      win.localStorage.setItem('hakim.measurement.v1', JSON.stringify({ stars: { 'm1': 3 } }));
      win.localStorage.setItem('hakim.irangeo.v1', JSON.stringify({ stars: { 'ig1': 2 } }));
      win.localStorage.setItem('hakim.geometry.v1.progress', '{"done":1}');
      win.print = () => {};
      win.matchMedia = win.matchMedia || (() => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
    }
  });
  dom.window.document.dispatchEvent(new dom.window.Event('DOMContentLoaded'));
  const text = dom.window.document.body.textContent;
  assert.match(text, /گذرنامه/, 'passport UI did not render');
  dom.window.close();
}

// ---- 6) ecosystem wiring --------------------------------------------------
const sw = read('sw.js');
for (const g of GAMES) {
  assert.ok(sw.includes(`'./games/${g.id}.html'`), `sw.js must precache games/${g.id}.html`);
  for (const f of ['style.css', 'data.js', 'app.js']) {
    assert.ok(sw.includes(`'./games/${g.id}/${f}'`), `sw.js must precache games/${g.id}/${f}`);
  }
}
for (const rel of NEW_ROOT_PAGES) assert.ok(sw.includes(`'./${rel}'`), `sw.js must precache ${rel}`);

const sitemap = read('sitemap.xml');
for (const rel of [...GAMES.map((g) => `games/${g.id}.html`), ...NEW_ROOT_PAGES]) {
  assert.ok(sitemap.includes(`https://hakimistan.ir/${rel}`), `sitemap.xml missing ${rel}`);
}

const teacher = read('panels/teacher.html');
const tDoc = parse(teacher);
const filterValues = [...tDoc.querySelectorAll('#fGame option')].map((o) => o.value);
for (const g of GAMES) {
  assert.ok(filterValues.includes(g.id), `teacher panel #fGame must offer ${g.id}`);
  assert.ok(teacher.includes(`'${g.id}':'${g.name}'`), `GAME_NAMES must map ${g.id}`);
  assert.ok(teacher.includes(`'games/${g.id}.html':'${g.name}'`), `PAGE_NAMES must map games/${g.id}.html`);
}
assert.ok(teacher.includes("'kelasyar.html':'کلاس‌یار'"), 'PAGE_NAMES must map kelasyar.html');
assert.ok(teacher.includes("'masir-yadgiri.html':"), 'PAGE_NAMES must map masir-yadgiri.html');

const lobby = parse(read('index.html'));
const lobbyHrefs = [...lobby.querySelectorAll('a[href]')].map((a) => a.getAttribute('href'));
for (const rel of ['farsi.html', 'motaleat.html', 'kelasyar.html', 'masir-yadgiri.html']) {
  assert.ok(lobbyHrefs.includes(rel), `index.html must link ${rel}`);
}
/* بازی‌های فارسی و مطالعات فقط از صفحهٔ مدرسهٔ خودشان باز می‌شوند (مثل مدرسهٔ ریاضی) */
assert.ok(read('farsi.html').includes('href="games/farsi5-hamava.html"'), 'farsi school must link هم‌آواستان');
assert.ok(read('motaleat.html').includes('href="games/iran-geography.html"'), 'motaleat school must link ایران‌گرد کوچک');
for (const g of ['farsi5-vocab', 'farsi5-hamava', 'negaresh5-dastan', 'shahr-ghesseha', 'mahalle-hamdeli', 'iran-geography', 'jahan-gard', 'safar-ziarati']) {
  assert.ok(!lobbyHrefs.includes('games/' + g + '.html'), `index.html must not duplicate the school game ${g}`);
}
const heroStats = lobby.querySelector('.hero-stats').textContent;
assert.match(heroStats, /۳۰\s*بازی تعاملی/);
assert.match(heroStats, /۹\s*ابزار معلم/);
const toolCount = lobby.querySelector('[data-count-for="grid-tools"]').textContent.trim();
assert.equal(toolCount, '۹', 'tools kicker must say ۹');
assert.equal(lobby.querySelectorAll('#grid-tools .bento-card').length, 9, 'lobby must list 9 tools');
assert.doesNotMatch(read('index.html'), /۱۷ بازی/, 'stale ۱۷-game wording remains in the lobby');

const judges = read('judges.html');
for (const name of ['پیمانه‌ستان', 'آمارستان', 'هم‌آواستان', 'ایران‌گرد کوچک', 'کلاس‌یار']) {
  assert.ok(judges.includes(name), `judges.html must introduce ${name}`);
}
const readme = read('README.md');
for (const rel of ['math-measurement.html', 'math-stats.html', 'farsi5-hamava.html', 'iran-geography.html', 'kelasyar.html', 'masir-yadgiri.html']) {
  assert.ok(readme.includes('`' + rel + '`'), `README is missing ${rel}`);
}

// Hakim Core + companion wiring and snake_case telemetry for the Phase 5 pages.
for (const [html, appJs, gameId] of [
  ['games/math-measurement.html', 'games/math-measurement/app.js', 'math-measurement'],
  ['games/math-stats.html', 'games/math-stats/app.js', 'math-stats'],
  ['games/farsi5-hamava.html', 'games/farsi5-hamava/app.js', 'farsi5-hamava'],
  ['games/iran-geography.html', 'games/iran-geography/app.js', 'iran-geography']
]) {
  const page = read(html);
  const coreAt = page.indexOf('../hakim-core.js');
  const compAt = page.indexOf('../js/hakim-companion.js');
  assert.ok(coreAt > 0 && compAt > coreAt, html + ' must load hakim-core.js then hakim-companion.js');
  const worldsAt = page.indexOf('../js/hakim-worlds.js');
  assert.ok(worldsAt > compAt && worldsAt < page.indexOf('app.js"'), html + ' must load the shared world visuals before app.js');
  assert.ok(page.includes('../css/hakim-worlds.css') && /<body data-world="(measure|stats|hamava|geo)">/.test(page), html + ' must use the shared world skin');
  const app = read(appJs);
  assert.ok(app.includes(gameId), appJs + ' must declare game id ' + gameId);
  assert.ok(/HakimCompanion/.test(app) && /reportStage|reportAnswer/.test(app), appJs + ' must report through HakimCompanion');
  assert.ok(/W\(\)\.journey\(/.test(app) && /W\(\)\.certBanner\(/.test(app) && /w\.celebrate\(/.test(app), appJs + ' must show the stage journey, certificate banner and stage celebration');
  assert.ok(!/Hakim\s*\.\s*save(Answer|Session)\s*\(/.test(app), appJs + ' must not bypass the companion snake_case telemetry bridge');
}
for (const page of ['kelasyar.html', 'masir-yadgiri.html']) {
  const src = read(page);
  assert.ok(src.includes('src="hakim-core.js"') && src.includes('src="js/hakim-companion.js"'), page + ' must load Hakim Core and the companion');
}
const companion = read('js/hakim-companion.js');
for (const field of ['game_id', 'student_name', 'is_correct', 'experiment_id']) {
  assert.ok(companion.includes(field), 'companion telemetry must use snake_case field ' + field);
}
assert.ok(/pointer-events\s*:\s*none/.test(companion), 'companion panel must not block game buttons');
assert.ok(/function mountMusic/.test(companion) && /preload = 'none'/.test(companion), 'companion must offer opt-in background music without preloading');
for (const [appJs, track] of [['games/math-measurement/app.js', 'audio/suno/bed-journey.mp3'], ['games/math-stats/app.js', 'audio/suno/bed-journey.mp3'], ['games/farsi5-hamava/app.js', 'audio/suno/bed-play.mp3'], ['games/iran-geography/app.js', 'audio/suno/bed-play.mp3'], ['games/math-adad/app.js', 'audio/suno/bed-play.mp3']]) {
  assert.ok(read(appJs).includes("music: '" + track + "'"), appJs + ' must mount background music ' + track);
  assert.ok(exists('games/' + track), 'missing music file games/' + track);
}
const swSrc = read('sw.js');
for (const asset of ['./js/hakim-logo.js', './js/hakim-cert.js', './css/hakim-cert.css', './assets/img/hakimestan-logo.svg', './assets/img/hakimestan-emblem.svg', './js/hakim-companion.js', './js/hakim-worlds.js', './css/hakim-worlds.css', './games/iran-geography/map-geo.js', './games/iran-geography/iran-map.js', './games/iran-geography/art.js', './games/iran-geography/scenes.js', './games/iran-geography/scenes2.js', './games/iran-geography/arcade.js', './games/farsi5-hamava/lessons.js', './js/hakim-scene-kit.js', './css/hakim-scenes.css', './css/hakim-tazhib.css', './assets/img/tazhib-cert-frame.webp', './assets/img/tazhib-shamseh.svg', './games/math-measurement/city.js', './games/math-stats/wheel.js', './games/farsi5-hamava/book.js', './assets/img/hamava-page-tazhib.webp', './assets/img/hamava-cover.webp']) {
  assert.ok(swSrc.includes(asset), 'sw.js must precache ' + asset);
}
for (const id of GEO_IDS) {
  assert.ok(swSrc.includes("'./games/iran-geography/audio/" + id + ".mp3'"), 'sw.js must precache narration games/iran-geography/audio/' + id + '.mp3');
}
for (const L of Object.values(loadData('games/farsi5-hamava/lessons.js', 'HamavaLessons'))) {
  assert.ok(exists('games/' + L.audio), 'missing narration audio games/' + L.audio);
  assert.ok(swSrc.includes("'./games/" + L.audio + "'"), 'sw.js must precache narration games/' + L.audio);
}
assert.ok(/function isPhase5Audio/.test(swSrc) && /isPhase5Audio\(url\)\)\s*\{\s*event\.respondWith\(handleGeometryAudio/.test(swSrc), 'sw.js must serve lesson narration through the Range-aware audio handler');

// ---- 7) lesson-first path, 3-step lessons and gold certificates ------------
const worldsJs = read('js/hakim-worlds.js');
for (const fn of ['isLocked', 'steps', 'audioCard', 'bindAudio', 'seal', 'signature', 'certHakim', 'certStats']) {
  assert.ok(new RegExp('function ' + fn + '\\b').test(worldsJs), 'hakim-worlds.js must provide ' + fn + '()');
}
assert.ok(!/speechSynthesis|SpeechSynthesisUtterance/.test(worldsJs), 'audio card must not fall back to browser TTS (it reads Persian as Arabic)');
for (const g of GAMES) {
  const app = read(`games/${g.id}/app.js`);
  assert.ok(/function isLocked\(/.test(app) && /locked: isLocked\(/.test(app), g.id + ' must lock stages until the previous one is complete');
  assert.ok(/function open(Task|Game)\([^)]*\)\s*\{\s*if \(isLocked\(/.test(app), g.id + ' openTask/openGame must refuse locked stages');
  assert.ok(/HakimCert\?*\.mount\(/.test(app) && /seal: \{/.test(app) && /quote:/.test(app), g.id + ' certificate must use the standard A4 HakimCert layout with the world seal and Hakim quote');
  assert.ok(!/signature\(\s*'مهدی/.test(app), g.id + ' certificate must use the Hakimestan logo, not a personal signature line');
}
{
  const hamLessons = loadData('games/farsi5-hamava/lessons.js', 'HamavaLessons');
  for (const ch of hamava.chapters) {
    const L = hamLessons[ch.id];
    assert.ok(L && L.pairs.length >= 2 && L.rule && L.concept, 'hamava lesson for ' + ch.id + ' must have concept, pairs and rule');
    assert.ok(L.narration.length > 400 && /^farsi5-hamava\/audio\/ch[1-6]-[a-z-]+\.mp3$/.test(L.audio), 'hamava lesson ' + ch.id + ' needs narration + audio path');
    assert.ok(L.check.length >= 2 && L.check.every((q) => q.o[q.a] && q.why), 'hamava lesson ' + ch.id + ' needs a valid self-check');
  }
  // Iran-gard home: journey map + recorded narration per station + arcade lock.
  const geoApp = read('games/iran-geography/app.js');
  assert.ok(/W\(\)\.journey\(/.test(geoApp) && /certBanner/.test(geoApp) && /celebrate/.test(geoApp), 'geo home must render the shared journey map, certificate banner and celebration');
  assert.ok(/iran-geography\/audio\/\$\{id\}\.mp3/.test(geoApp), 'geo lessons must play the recorded narration per station');
  assert.ok(/reportStage|reportProgress|HakimProgress/.test(geoApp), 'geo must report stage progress to the teacher panel');
  // Each game has its own animated world: city builder, spinner + live charts, illuminated book.
  {
    const kit = read('js/hakim-scene-kit.js');
    const worlds = [
      { file: 'games/math-measurement/city.js', api: 'PeymanCity', data: measurement, list: 'stages', key: 'stages', sel: /data-cy-lot="/g, lockedRe: /class="cy-lot is-locked/g, html: 'games/math-measurement.html', app: 'games/math-measurement/app.js', extra: { city: { shown: [] } } },
      { file: 'games/math-stats/wheel.js', api: 'AmarWheel', data: stats, list: 'stages', key: 'stages', sel: /data-aw-slice="/g, lockedRe: /class="aw-slice is-locked/g, html: 'games/math-stats.html', app: 'games/math-stats/app.js', extra: { daily: { '2026-11-24': 3, '2026-11-25': 5 }, guided: () => 1 } },
      { file: 'games/farsi5-hamava/book.js', api: 'HamavaBook', data: hamava, list: 'chapters', key: 'chapters', sel: /data-hb-ch="/g, lockedRe: /class="hb-row is-locked/g, html: 'games/farsi5-hamava.html', app: 'games/farsi5-hamava/app.js', extra: { book: { init: true, sealed: {} } } }
    ];
    for (const w of worlds) {
      const sandbox = { window: { matchMedia: () => ({ matches: false }) }, performance: { now: () => 0 }, setTimeout, clearTimeout };
      sandbox.globalThis = sandbox;
      vm.createContext(sandbox);
      vm.runInContext(kit, sandbox, { filename: 'hakim-scene-kit.js' });
      vm.runInContext(read(w.file), sandbox, { filename: w.file });
      const M = sandbox.window[w.api];
      assert.ok(M && typeof M.render === 'function' && typeof M.mount === 'function' && typeof M.goNext === 'function', w.file + ' must expose ' + w.api + '.render/mount/goNext');
      const units = w.data[w.list];
      const lockedFrom = 2;
      const html = M.render(Object.assign({
        [w.key]: units,
        solved: (i) => (i < lockedFrom ? units[i].tasks.length : 0), stars: (i) => (i < lockedFrom ? 3 : 0), seen: (i) => i < lockedFrom,
        locked: (i) => i > lockedFrom, openLesson() {}, openTask() {}, lockedNotice() {}, save() {}, sound: () => false
      }, w.extra));
      assert.equal((html.match(w.sel) || []).length, units.length, w.api + ' must render one tappable element per unit');
      assert.ok((html.match(/role="button" tabindex="0"/g) || []).length >= units.length, w.api + ' units must be keyboard-focusable buttons');
      assert.equal((html.match(w.lockedRe) || []).length, units.length - lockedFrom - 1, w.api + ' must render locked units as locked');
      assert.ok(/data-hs-card/.test(html) && /data-hs-live/.test(html), w.api + ' must include the info card and a live region');
      const app = read(w.app);
      assert.ok(app.includes(w.api + '.render(') && app.includes(w.api + '?.mount(main'), w.app + ' must render and mount ' + w.api);
      const page = read(w.html);
      const kitAt = page.indexOf('src="../js/hakim-scene-kit.js"'), modAt = page.indexOf('src="' + w.file.replace('games/', '') + '"'), appAt = page.indexOf('src="' + w.app.replace('games/', '') + '"');
      assert.ok(kitAt > 0 && modAt > kitAt && appAt > modAt, w.html + ' must load scene kit → world → app');
      assert.ok(page.includes('href="../css/hakim-scenes.css"'), w.html + ' must load hakim-scenes.css');
    }
    assert.ok(/data-aw-hub/.test(read('games/math-stats/wheel.js')) && /barChart|lineChart|pieChart|tally/.test(read('games/math-stats/wheel.js')), 'stats world must include the spinner hub and the live charts');
    for (const img of ['assets/img/hamava-page-tazhib.webp', 'assets/img/hamava-cover.webp']) {
      assert.ok(exists(img) && fs.statSync(path.join(root, img)).size < 150 * 1024, img + ' must exist and stay under 150 KB');
    }
  }
  for (const [html, files] of [['games/iran-geography.html', ['iran-geography/iran-map.js', 'iran-geography/data.js', 'iran-geography/art.js', 'iran-geography/scenes.js', 'iran-geography/scenes2.js', 'iran-geography/arcade.js', 'iran-geography/app.js']], ['games/farsi5-hamava.html', ['farsi5-hamava/data.js', 'farsi5-hamava/lessons.js', 'farsi5-hamava/app.js']]]) {
    const page = read(html);
    const at = files.map((f) => page.indexOf('src="' + f + '"'));
    assert.ok(at.every((x, i) => x > 0 && (i === 0 || x > at[i - 1])), html + ' must load ' + files.join(' → '));
  }
}

console.log(JSON.stringify({
  measurement: { stations: measurement.stages.length, tasks: measurementTasks },
  stats: { stations: stats.stages.length, tasks: statsTasks },
  hamava: { chapters: hamava.chapters.length, tasks: hamavaTasks, lexicon: hamava.lexicon.length },
  irangeo: { stations: geo.stages.length, points: geoPoints },
  passportGames: masirGames.length,
  ecosystemWired: true
}, null, 2));
