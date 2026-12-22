'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const crypto = require('node:crypto');
const { execFileSync } = require('node:child_process');

const ROOT = path.resolve(__dirname, '..');
const read = relative => fs.readFileSync(path.join(ROOT, relative), 'utf8');
const manifest = JSON.parse(read('tools/math-film/book-film-publications.json'));
const shelf = read('math-learning.html');
const sitemap = read('sitemap.xml');
const teacher = read('panels/teacher.html');
const swText = read('sw.js');

function parseFilm(relative) {
  const source = read(relative);
  const match = source.match(/\bMATHFILM\.data\(([\s\S]*)\);\s*$/);
  assert.ok(match, `${relative}: missing MATHFILM.data payload`);
  return JSON.parse(match[1]);
}
function filesBelow(dir, relative = '') {
  return fs.readdirSync(path.join(dir, relative), { withFileTypes: true }).flatMap(entry => {
    const child = path.posix.join(relative, entry.name);
    return entry.isDirectory() ? filesBelow(dir, child) : [child];
  }).sort();
}
function sha256(file) {
  return crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
}

execFileSync(process.execPath, ['tools/math-film/publish-book-films.cjs', '--check'], { cwd: ROOT, stdio: 'pipe' });
assert.equal(manifest.films.length, 13);
const publishedIds = new Set();
const expectedShelf = new Map();

for (const entry of manifest.films) {
  assert.ok(!publishedIds.has(entry.id), `${entry.id}: duplicated publication`);
  publishedIds.add(entry.id);
  const publicId = entry.id;
  const gameId = `math-film-${publicId}`;
  const publicDir = `games/math-film/${publicId}`;
  const sourceDir = `games/math-film/${entry.assetId}`;
  const route = `games/${entry.route}`;
  const source = parseFilm(`${sourceDir}/data.js`);
  const data = parseFilm(`${publicDir}/data.js`);
  const expected = { ...source };
  expected.id = publicId;
  expected.gameId = gameId;
  expected.title = entry.title;
  expected.chapter = entry.chapter;
  expected.pages = [...entry.pages];
  expected.summary = entry.summary;
  expected.cardTitle = entry.cardTitle;
  delete expected.assetId;
  assert.deepEqual(data, expected, `${publicId}: public data must preserve all scene content while using independent IDs`);
  assert.ok(data.scenes.length > 0, `${publicId}: no scenes`);
  assert.equal(data.timeline.length, data.scenes.length, `${publicId}: timeline count`);
  const total = data.scenes.filter(scene => !scene.card).length;
  assert.ok(total > 0, `${publicId}: no student scenes`);
  expectedShelf.set(publicId, total);

  // Published resources are copied to the clean public ID (not loaded from a
  // noindex preview URL), byte-for-byte; this is an integrity check, not an
  // auditory or human AV sign-off.
  for (const folder of ['a', 'img', 'art']) {
    const sourcePath = path.join(ROOT, sourceDir, folder);
    const publicPath = path.join(ROOT, publicDir, folder);
    if (!fs.existsSync(sourcePath)) continue;
    assert.ok(fs.existsSync(publicPath), `${publicId}: missing public ${folder}/`);
    const sourceFiles = filesBelow(sourcePath);
    assert.deepEqual(filesBelow(publicPath), sourceFiles, `${publicId}: ${folder} inventory differs`);
    for (const file of sourceFiles) assert.equal(sha256(path.join(publicPath, file)), sha256(path.join(sourcePath, file)), `${publicId}/${folder}/${file}: bytes differ`);
  }
  for (const scene of data.scenes) {
    assert.ok(data.timeline.some(item => item.id === scene.id), `${publicId}/${scene.id}: timeline missing`);
    assert.ok(fs.statSync(path.join(ROOT, publicDir, 'a', `${scene.id}.mp3`)).size > 0, `${publicId}/${scene.id}: narration missing`);
    if (scene.img) assert.ok(fs.existsSync(path.join(ROOT, publicDir, 'img', `${scene.img}.jpg`)), `${publicId}/${scene.id}: image missing`);
    if (scene.art) assert.ok(fs.existsSync(path.join(ROOT, publicDir, 'img', `${scene.art}.jpg`)), `${publicId}/${scene.id}: art missing`);
  }
  assert.ok(fs.existsSync(path.join(ROOT, publicDir, 'anim.js')), `${publicId}: animation module missing`);

  const page = read(route);
  assert.ok(!/<meta\s+name=["']robots["']\s+content=["'][^"']*noindex/i.test(page), `${publicId}: public page is noindex`);
  assert.ok(page.includes(`<link rel="canonical" href="https://hakimistan.ir/${route}">`), `${publicId}: canonical URL`);
  assert.ok(page.includes(`data-film="${publicId}"`), `${publicId}: public progress key`);
  assert.ok(page.includes(`math-film/${publicId}/data.js`), `${publicId}: public data path`);
  assert.ok(page.includes(`math-film/${publicId}/anim.js`), `${publicId}: public animation path`);
  assert.ok(page.includes(`MATHFILM.start({ gameId: '${gameId}' })`), `${publicId}: progress game ID`);
  assert.ok(!page.includes(entry.assetId), `${publicId}: public page leaks the source preview ID`);

  const card = new RegExp(`<a\\b(?=[^>]*data-film="${publicId}")(?=[^>]*data-total="${total}")[^>]*href="${route.replace(/[.*+?^${}()|[\\]\\\\]/g, '\\$&')}"`);
  assert.match(shelf, card, `${publicId}: matching public shelf card`);
  assert.match(shelf, new RegExp(`data-film="${publicId}"[^>]*data-total="${total}"`), `${publicId}: shelf total`);
  assert.equal((sitemap.match(new RegExp(`https://hakimistan\\.ir/${route.replace(/[.*+?^${}()|[\\]\\\\]/g, '\\$&')}`, 'g')) || []).length, 1, `${publicId}: sitemap route`);
  assert.ok(teacher.includes(`'${gameId}':`), `${publicId}: teacher game name missing`);
  assert.ok(teacher.includes(`'${route}':`), `${publicId}: teacher page name missing`);
  assert.ok(swText.includes(`'./${route}'`), `${publicId}: service-worker page precache entry`);
  assert.ok(swText.includes(`'./${publicDir}/data.js'`), `${publicId}: service-worker data entry`);
  assert.ok(swText.includes(`'./${publicDir}/anim.js'`), `${publicId}: service-worker animation entry`);
  assert.ok(!shelf.includes(entry.assetId) && !sitemap.includes(entry.assetId) && !swText.includes(entry.assetId), `${publicId}: preview ID must not be used as a public route or resource ID`);
}

const byChapter = [
  ['yadavari','miliard','morakab','morakab27','morakab28','morakab29','olgo30','olgo32','olgo34','morur135','morur137','reading38'],
  ['kasr40','markab','jam51','zarb53','taqsim59','makhlut66','morur2'],
  ['nesbat78','nesbat80','nesbat82','nesbat84','darsad','tarkib95','morur3','reading102'],
  ['taqaron','markazi','zavieh','chandzeli','morur4'],
  ['ashari','jamashari','tafriq','zarbashari','morur5','reading156'],
  ['lozi','mohit','hajm','ganjayesh','morur6'],
  ['dadasara','miangin','ehtemal','morur7']
];
assert.equal([...shelf.matchAll(/<a\b[^>]*\bdata-film="([^"]+)"/g)].length, 47);
for (let chapter = 0; chapter < byChapter.length; chapter++) {
  const start = shelf.indexOf(`id="film-chapter-${chapter + 1}"`);
  const end = shelf.indexOf(`id="film-chapter-${chapter + 2}"`, start);
  const section = shelf.slice(start, end < 0 ? shelf.length : end);
  const ids = [...section.matchAll(/<a\b[^>]*\bdata-film="([^"]+)"/g)].map(match => match[1]);
  assert.deepEqual(ids, byChapter[chapter], `chapter ${chapter + 1}: book-order cards`);
}
assert.equal((shelf.match(/data-prog-lesson=/g) || []).length, 3);
assert.ok(!shelf.includes('kasr40-preview') && !shelf.includes('nesbat78-preview'));
assert.ok(!sitemap.includes('preview/index.html'));

// Exercise the actual worker allowlist, rather than merely searching its regex.
const swContext = {
  self: { registration: { scope: 'https://hakimistan.ir/' }, addEventListener() {}, clients: { claim() {} }, skipWaiting() {} },
  caches: { open: async () => ({}), keys: async () => [] },
  fetch: async () => new Response(),
  URL, Request, Response, console: { log() {}, warn() {} }, setTimeout, clearTimeout
};
vm.runInNewContext(swText, swContext);
assert.equal(vm.runInContext('VERSION', swContext), 'hakim-v1.5.449');
for (const entry of manifest.films) {
  const data = parseFilm(`games/math-film/${entry.id}/data.js`);
  for (const scene of data.scenes) {
    const pathName = `/games/math-film/${entry.id}/a/${scene.id}.mp3`;
    assert.equal(vm.runInContext(`isPhase5Audio(new URL(${JSON.stringify(`https://hakimistan.ir${pathName}`)}))`, swContext), true, `${entry.id}/${scene.id}: worker audio policy`);
  }
}
assert.equal(vm.runInContext("isPhase5Audio(new URL('https://hakimistan.ir/games/math-film/kasr40-preview/a/s01.mp3'))", swContext), false, 'preview audio is not a public allowlist entry');

const open185 = manifest.openBookQuestions.find(question => question.page === 185);
assert.ok(open185 && open185.kind === 'open-ended' && open185.status === 'sample-answer-and-film-added');
assert.equal(open185.sampleFilmPage, 'games/math-film-p185-forest.html');
assert.ok(fs.existsSync(open185.sampleFilmPage), 'the open p185 answer links to a standalone sample film');
const forestPage = read(open185.sampleFilmPage);
assert.ok(forestPage.includes('<meta name="robots" content="index,follow">') && forestPage.includes('https://hakimistan.ir/games/math-film-p185-forest.html'));
assert.equal((sitemap.match(/https:\/\/hakimistan\.ir\/games\/math-film-p185-forest\.html/g) || []).length, 1, 'sample film sitemap route');
for (const path of ['./games/math-film-p185-forest.html', './games/math-film/p185-forest/data.js', './games/math-film/p185-forest/player.js', ...Array.from({length: 5}, (_, index) => `./games/math-film/p185-forest/a/s0${index}.mp3`)]) assert.ok(swText.includes(`'${path}'`), `service worker prefetches ${path}`);
assert.ok(open185.sampleFilmNote.includes('غیرانحصاری') && open185.sampleFilmNote.includes('پاسخ رسمی'));
const forestSignal = JSON.parse(read('tools/math-film/review/p185-forest-audio-signal.json'));
assert.ok(Math.abs(open185.sampleFilmDurationSeconds - forestSignal.totalDurationSeconds) < 0.01, 'manifest duration matches decoded sample-film timing');
assert.equal(forestSignal.scenes.length, 5);
for (const scene of forestSignal.scenes) assert.ok(fs.existsSync(scene.path), `${scene.id}: p185 sample-film audio asset`);
assert.ok(vm.runInContext("isPhase5Audio(new URL('https://hakimistan.ir/games/math-film/p185-forest/a/s00.mp3'))", swContext), 'p185 narration is covered by the worker audio policy');
assert.ok(open185.description.includes('پناهگاه جانوران') && open185.description.includes('فرسایش خاک') && open185.description.includes('پوشش جنگلی کشور کم می‌شود') && open185.description.includes('حفظ جنگل‌ها'), 'manifest preserves the full p185 context and open prompt');
assert.ok(open185.sampleAnswer.includes('آتش‌سوزی') && open185.sampleAnswer.includes('بازیافت') && open185.sampleAnswer.includes('گونه‌های بومی'));
assert.ok(open185.note.includes('پاسخ نمونه') && open185.note.includes('miangin/s10') && open185.note.includes('صفحهٔ ۱۹۶') && open185.note.includes('پاسخ کامل'));
assert.ok(manifest.films.every(film => !(film.pages[0] <= 185 && film.pages[1] >= 185)), 'do not mislabel the p185 opener as a numeric exercise film');
const open185ShelfStart = shelf.indexOf('<aside class="film-chapter-note film-chapter-note--open" data-open-question="185">');
assert.notEqual(open185ShelfStart, -1, 'p185 open question is visible next to chapter 7 without a film card');
const open185ShelfEnd = shelf.indexOf('</aside>', open185ShelfStart);
assert.notEqual(open185ShelfEnd, -1, 'p185 shelf note is closed');
const open185ShelfNote = shelf.slice(open185ShelfStart, open185ShelfEnd);
assert.ok(open185ShelfNote, 'p185 open question is visible next to chapter 7 without a film card');
assert.ok(open185ShelfNote.includes('پوشش جنگلی') && open185ShelfNote.includes('حفظ جنگل‌ها'), 'shelf note preserves the p185 forest context and open prompt');
assert.ok(open185ShelfNote.includes('games/math-film-miangin.html') && open185ShelfNote.includes('صفحهٔ ۱۹۶') && open185ShelfNote.includes('پاسخ کامل'), 'p196 is framed as a related example, not the p185 answer');
assert.ok(open185ShelfNote.includes('یک پاسخ نمونه') && open185ShelfNote.includes(open185.sampleAnswer) && open185ShelfNote.includes('گونه‌های بومی'), 'the open prompt gets the manifest-matched, clearly labeled sample response');
assert.ok(open185ShelfNote.includes(open185.sampleFilmPage) && open185ShelfNote.includes('فیلم کوتاهِ پاسخ نمونه'), 'the labeled sample answer links to the concept film without misclassifying p196');

// The current p92 airplane text explicitly scales 1200 km in 90 min by 4/3.
let d90;
vm.runInNewContext(read('games/riazi5/d90/data.js'), { OLOOM: { data: value => { d90 = value; } } });
const p92 = d90.scenes.find(scene => String(scene.page).includes('۹۲') && String(scene.id) === 's11');
assert.ok(p92, 'p92 airplane problem scene');
const p92Text = [p92.text, p92.script, ...(p92.beats || []).map(beat => beat.s)].filter(Boolean).join(' ');
assert.ok(p92Text.includes('چهار سوم') && p92Text.includes('هزار و ششصد'));
assert.ok(p92Text.includes('سی دقیقه') && !p92Text.includes('نود با ضرب در یک عدد درست به صد و بیست نمی‌رسد'));

console.log('PASS: 13 published book-film bundles, 47 shelf cards, route/worker/teacher wiring, resource integrity; p185 has a labeled sample answer and nonexclusive film, distinct from the p196 numeric example.');
