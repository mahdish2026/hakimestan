// Negaresh 5, lessons 6–17 — printed-page content, film timelines and public wiring.
// Run with: node tests/negaresh5-lessons6-17.cjs (no browser or audio dependency).
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');
const exists = rel => fs.existsSync(path.join(root, rel));
const expected = {
  6: { title: 'سرود ملّی', pages: '۳۴ تا ۳۷', activities: 3, bookPages: 4 },
  7: { title: 'درس آزاد: فرهنگ بومی ۱', pages: '۳۸ و ۳۹', activities: 1, bookPages: 2 },
  8: { title: 'دفاع از میهن', pages: '۴۰ تا ۴۶', activities: 3, bookPages: 7 },
  9: { title: 'نام‌آوران دیروز، امروز، فردا', pages: '۴۸ تا ۵۲', activities: 3, bookPages: 5 },
  10: { title: 'نامِ نیکو', pages: '۵۳ تا ۵۶', activities: 3, bookPages: 4 },
  11: { title: 'نقشِ خردمندان', pages: '۵۷ تا ۶۱', activities: 3, bookPages: 5 },
  12: { title: 'درس آزاد: فرهنگ بومی ۲', pages: '۶۲ تا ۶۶', activities: 2, bookPages: 5 },
  13: { title: 'روزی که باران می‌بارید', pages: '۶۸ تا ۷۲', activities: 3, bookPages: 5 },
  14: { title: 'شجاعت', pages: '۷۳ تا ۷۶', activities: 3, bookPages: 4 },
  15: { title: 'کاجِستان', pages: '۷۷ تا ۸۲', activities: 3, bookPages: 6 },
  16: { title: 'وقتی بوعلی کودک بود', pages: '۸۴ تا ۸۸', activities: 3, bookPages: 5 },
  17: { title: 'کار و تلاش', pages: '۸۹ تا ۹۶', activities: 3, bookPages: 8 }
};
const sources = {};
const films = {};
const canon = value => String(value == null ? '' : value).replace(/\s+/g, '');
const activity = (source, id) => {
  const found = source.activities.find(a => a.id === id);
  assert.ok(found, `${source.id}: missing activity ${id}`);
  return found;
};
const includes = (text, needle, message) => assert.ok(String(text).includes(needle), `${message || 'missing text'}: ${needle}`);
const notIncludes = (text, needle, message) => assert.ok(!String(text).includes(needle), `${message || 'unexpected text'}: ${needle}`);

for (let n = 6; n <= 17; n++) {
  const id = `d${String(n).padStart(2, '0')}`;
  const want = expected[n];
  const context = { window: {}, console };
  vm.createContext(context);
  vm.runInContext(read(`games/negaresh5/${id}/data.js`), context, { filename: `${id}/data.js` });
  const source = context.window.NEGARESH_LESSON;
  assert.ok(source, `${id}: data.js must publish NEGARESH_LESSON`);
  assert.equal(JSON.stringify(source), JSON.stringify(JSON.parse(read(`games/negaresh5/${id}/data.json`))), `${id}: JSON and JS sources must be identical`);
  assert.equal(source.id, id);
  assert.equal(source.n, n);
  assert.equal(source.title, want.title);
  assert.equal(source.pages, want.pages);
  assert.equal(source.activities.length, want.activities, `${id}: activity count`);
  assert.equal(source.bookPages.length, want.bookPages, `${id}: rendered book-page count`);
  assert.equal(source.scenes.length, want.activities, `${id}: source activity scenes`);
  assert.equal(source.quiz.length, 0, `${id}: film-only lessons have no quiz`);
  assert.equal(source.pairGame.length, 0, `${id}: film-only lessons have no pair game`);
  assert.equal(source.punctuationGame.length, 0, `${id}: film-only lessons have no punctuation game`);
  sources[id] = source;

  context.window.OLOOM = { data(data) { this.captured = data; } };
  vm.runInContext(read(`games/negaresh5/${id}/film-data.js`), context, { filename: `${id}/film-data.js` });
  const film = context.window.OLOOM.captured;
  assert.ok(film, `${id}: film-data.js must publish player data`);
  films[id] = film;
  assert.equal(film.n, n);
  assert.equal(film.nn, String(n).padStart(2, '0'));
  assert.equal(film.lessonOnly, true, `${id}: must use the film-only player`);
  assert.equal(film.chapterHref, '', `${id}: must not claim the separate chapter station`);
  assert.equal(film.quiz.length, 0);
  assert.equal(film.pairGame.length, 0);
  assert.equal(film.punctuationGame.length, 0);
  const expectedAudio = ['intro.mp3', 'summary.mp3', ...source.activities.flatMap(a => a.filmStages.map(stage => `${a.id}-${stage}.mp3`))];
  assert.deepEqual(Array.from(film.audioAvailable), expectedAudio, `${id}: narration clip manifest`);
  assert.equal(film.audioAvailable.length, want.activities * 3 + 2);
  assert.equal(film.scenes.length, film.audioAvailable.length + 1, `${id}: Basmala + narrated scenes`);
  assert.equal(film.timeline.scenes.length, film.scenes.length);

  const narrated = [
    ['intro', source.intro.text],
    ['summary', source.summary.text],
    ...source.activities.flatMap(a => a.filmStages.map(stage => [
      `${a.id}-${stage}`,
      stage === 'answer' ? `${a.answer}\n\n${a.reason}` : a[stage]
    ]))
  ];
  for (const [sceneId, expectedText] of narrated) {
    const scene = film.scenes.find(s => s.id === sceneId);
    const timeline = film.timeline.scenes.find(s => s.id === sceneId);
    assert.ok(scene && timeline, `${id}/${sceneId}: scene and timeline must exist`);
    assert.equal(canon(scene.text.join(' ')), canon(expectedText), `${id}/${sceneId}: narration must match source content`);
    assert.deepEqual(Array.from(scene.displayParts), Array.from(scene.text), `${id}/${sceneId}: visible parts must match narration parts`);
    assert.equal(timeline.cues.length, scene.text.length, `${id}/${sceneId}: one subtitle cue per source part`);
    assert.equal(timeline.ends.length, timeline.cues.length);
    assert.ok(timeline.adur > 0 && timeline.dur >= timeline.adur, `${id}/${sceneId}: measured narration duration`);
    for (let i = 0; i < timeline.cues.length; i++) {
      assert.ok(timeline.ends[i] >= timeline.cues[i], `${id}/${sceneId}: cue ${i + 1} ends after it starts`);
      if (i) assert.ok(timeline.cues[i] >= timeline.ends[i - 1], `${id}/${sceneId}: cues must be ordered`);
    }
  }

  for (const a of source.activities) {
    const pauses = film.timeline.scenes
      .filter(timeline => timeline.id === `${a.id}-concept` || timeline.id === `${a.id}-answer`)
      .flatMap(timeline => timeline.pauses || []);
    assert.ok(pauses.some(pause => pause.q === a.question), `${id}/${a.id}: printed question must appear at a thinking pause`);
  }

  const images = new Set();
  (function collect(value) {
    if (!value || typeof value !== 'object') return;
    for (const key of ['image', 'visual', 'bookImage']) {
      if (typeof value[key] === 'string' && /\.(?:jpe?g|png|webp)$/i.test(value[key])) images.add(value[key]);
    }
    for (const child of Object.values(value)) collect(child);
  })(source);
  (function collectFilm(value) {
    if (!value || typeof value !== 'object') return;
    for (const key of ['image', 'visual', 'bookImage']) {
      if (typeof value[key] === 'string' && /\.(?:jpe?g|png|webp)$/i.test(value[key])) images.add(value[key]);
    }
    for (const child of Object.values(value)) collectFilm(child);
  })(film.scenes);
  for (const image of images) assert.ok(exists(`games/negaresh5/${id}/img/${image}`), `${id}: missing image ${image}`);
  for (const file of film.audioAvailable) {
    const rel = `games/negaresh5/${id}/a/${file}`;
    assert.ok(exists(rel) && fs.statSync(path.join(root, rel)).size > 1000, `${rel}: nonempty production clip`);
  }

  const html = read(`games/negaresh5-${id}.html`);
  assert.ok(html.includes(`negaresh5/${id}/visuals.js`), `${id}: dedicated visuals are loaded`);
  const adapter = read(`games/negaresh5/${id}/film-lesson.js`);
  assert.ok(adapter.includes('OLOOM.lesson({ scenes: SC, games: [] })'), `${id}: no chapter-game registration in a film-only lesson`);
  const sw = read('sw.js');
  for (const rel of [
    `games/negaresh5-${id}.html`, `games/negaresh5/${id}/film.css`, `games/negaresh5/${id}/data.js`,
    `games/negaresh5/${id}/data.json`, `games/negaresh5/${id}/film-data.js`, `games/negaresh5/${id}/film-lesson.js`,
    `games/negaresh5/${id}/visuals.js`,
    ...[...images].map(image => `games/negaresh5/${id}/img/${image}`),
    ...film.audioAvailable.map(file => `games/negaresh5/${id}/a/${file}`)
  ]) assert.ok(sw.includes(`'./${rel}',`), `sw.js must precache ${rel}`);
  assert.equal((read('sitemap.xml').match(new RegExp(`https://hakimistan\\.ir/games/negaresh5-${id}\\.html`, 'g')) || []).length, 1, `${id}: one sitemap URL`);
  const shelf = read('farsi.html');
  assert.ok(shelf.includes(`data-game="negaresh5-${id}"`), `${id}: shelf card`);
  assert.ok(shelf.includes(`data-lesson="${n}"`), `${id}: shelf lesson number`);
  assert.ok(shelf.includes(`data-total="${film.audioAvailable.length}"`), `${id}: shelf narration total`);
  for (const rel of ['js/hakim-family.js', 'masir-yadgiri.html']) {
    assert.ok(read(rel).includes(`id: 'negaresh5-${id}'`), `${rel}: passport registration`);
    assert.ok(read(rel).includes(`lesson: ${n}`), `${rel}: per-lesson progress number`);
  }
  assert.ok((read('masir-yadgiri.html').split(`href: 'games/negaresh5-${id}.html'`).length - 1) >= 2, `${id}: passport and calendar links`);
  const teacher = read('panels/teacher.html');
  assert.ok(teacher.includes(`<option value="negaresh5-${id}">`), `${id}: teacher result filter`);
  assert.ok(teacher.includes(`'games/negaresh5-${id}.html'`), `${id}: teacher page title`);
  assert.ok(read('README.md').includes(`| \`negaresh5-${id}.html\` |`), `${id}: README entry`);
  assert.ok(read('judges.html').includes(`href="games/negaresh5-${id}.html"`), `${id}: judges link`);
}

// Printed-evidence corrections and open-answer boundaries. These are content
// assertions, not a claim that samples are an official answer key.
{
  const a = activity(sources.d06, 'a1');
  for (const word of ['سازنده', 'پاینده', 'جاودان']) includes(a.question, word, 'D06 printed inputs');
  for (const word of ['سازندگی', 'پایندگی', 'جاودانگی']) includes(a.answer, word, 'D06 ی-pattern samples');
}
{
  const a = activity(sources.d07, 'a1');
  includes(a.concept, 'متن و پرسش چاپی ندارند', 'D07 blank writing pages');
  includes(a.answer, 'پاسخ نمونه (نه کلید کتاب)', 'D07 must not invent an answer key');
  assert.equal(a.story, undefined);
}
{
  const a1 = activity(sources.d08, 'a1'), a2 = activity(sources.d08, 'a2'), a3 = activity(sources.d08, 'a3');
  includes(a1.question, 'شش واژه', 'D08 six-row word grid');
  notIncludes(a1.answer, 'دوست +', 'D08 must not invent دوست combinations');
  notIncludes(a2.concept, 'خاطره', 'D08 reordering is separate from خاطره');
  includes(a3.concept, 'شرح حال یا خاطره', 'D08 خاطره/شرح حال activity');
  includes(a3.question, 'الف تا ر', 'D08 word-grid labels');
  assert.ok(sources.d08.bookPages.some(p => p.page === '۴۶'));
}
{
  const a = activity(sources.d09, 'a2');
  for (const mark of ['نقطه', 'ویرگول', 'علامت سؤال', 'علامت تعجب']) includes(a.answer, mark, 'D09 four printed punctuation marks');
}
{
  const a = activity(sources.d10, 'a2');
  for (const text of ['مرد دروغگو', 'زعفران در بازار نیست', 'با اشاره به سوراخ ته کلاه', 'خجالت کشید']) includes(a.answer, text, 'D10 story-grounded lying-man sample');
}
{
  const a = activity(sources.d11, 'a1');
  includes(a.concept, 'حروف «ح» و «ه»', 'D11 ح/ه guidance');
  includes(a.concept, 'واژهٔ میانی', 'D11 middle-word guidance');
  for (const word of ['حفظ', 'نگهداری', 'تحقیق', 'پژوهش', 'پرفروغ', 'درخشان']) includes(a.answer, word, 'D11 synonym samples');
}
{
  const a = activity(sources.d12, 'a2');
  includes(a.question, 'ده خانه', 'D12 ten-cell class game');
  includes(a.reason, 'ده خانه', 'D12 class-game explanation');
  includes(activity(sources.d12, 'a1').answer, 'پاسخ نمونه (نه کلید کتاب)', 'D12 blank writing pages');
}
{
  const a1 = activity(sources.d13, 'a1'), a2 = activity(sources.d13, 'a2');
  includes(a1.question, 'ده واژه', 'D13 ten spelling words');
  includes(a1.answer, 'بی + اختیار = بی‌اختیار', 'D13 printed word-building example');
  for (const word of ['طوطی', 'گرسنگی', 'نردبان', 'تقلید']) includes(a2.answer, word, 'D13 story-grounded parrot sample');
}
{
  const a = activity(sources.d14, 'a2');
  includes(a.question, 'دو سؤال', 'D14 two questions');
  for (const text of ['علی چگونه پیرزن را نجات داد؟', 'علی پیرزن را کجا برد؟', 'حیاط']) includes(a.answer, text, 'D14 replacement questions and story sample');
}
{
  const a = activity(sources.d15, 'a1');
  for (const word of ['تازیانه', 'رهگذران', 'تحمّل']) includes(a.answer, word, 'D15 anagrams');
  // Four printed rows: two مانند and two زیرا.
  const count = needle => a.answer.split(needle).length - 1;
  assert.equal(count('یعنی «مانند»'), 2);
  assert.equal(count('یعنی «زیرا»'), 2);
}
{
  const a1 = activity(sources.d16, 'a1'), a2 = activity(sources.d16, 'a2');
  for (const word of ['لطف', 'حفظ', 'شوق', 'دل‌خوشی']) includes(a1.question, word, 'D16 printed word bank');
  includes(a2.answer, 'که، که، تا، که، امّا، که، و، و، که', 'D16 connector sequence');
}
{
  const a1 = activity(sources.d17, 'a1'), a3 = activity(sources.d17, 'a3');
  includes(a1.question, 'نظر، ناظر، نظارت', 'D17 word-family example');
  for (const text of ['عبدالله', 'چند سوره از قرآن را', 'آموخته است']) includes(a3.answer, text, 'D17 printed sentence diagram');
  for (const page of ['۹۵', '۹۶']) assert.ok(sources.d17.bookPages.some(p => p.page === page), `D17 crossword page ${page} must remain available`);
}

// The shared catalogue and both copies of the passport list stay identical.
{
  const context = { window: {} };
  vm.createContext(context);
  vm.runInContext(read('js/hakim-family.js'), context, { filename: 'hakim-family.js' });
  const games = context.window.HakimFamily.GAMES;
  // ۱۴۴ مهرِ زمان افزودن نگارش ۶ تا ۱۷؛ بعد از آن فیلم‌های مطالعات و ایستگاه‌های تازه هم اضافه شدند.
  // عدد دقیق ثابت نیست، ولی گذرنامه نباید کوچک‌تر شود و باید با نسخهٔ آینه‌ای یکی بماند.
  assert.ok(games.length >= 144, `seventeen Negaresh films add twelve stamps to the previous 127, and the five new chapter stations add five more (got ${games.length})`);
  assert.equal(new Set(games.map(g => g.id)).size, games.length, 'passport IDs must be unique');
  for (let n = 6; n <= 17; n++) {
    const id = `negaresh5-d${String(n).padStart(2, '0')}`;
    const game = games.find(g => g.id === id);
    assert.ok(game && game.lesson === n && game.keys[0] === 'hakim.negaresh5.film.v1', `${id}: shared progress registration`);
  }
  assert.equal([...read('masir-yadgiri.html').matchAll(/\{ id: '[^']+', title:/g)].length, games.length, 'passport source mirrors the shared catalogue');
  assert.ok(read('panels/teacher.html').includes('!/^negaresh5-d\\d\\d$/.test(String(g.id))'), 'film-only lessons stay out of the teacher quiz-game manager');
}

console.log('PASS: Negaresh lessons 6–17 source labels, 129 narration clips (question, concept, answer per activity), timed source subtitles and thinking pauses, printed-content corrections, assets, precache and public registration');
