// Negaresh 5, lesson 4 — printed pp. 23–26 source, timeline and registration.
// Run with: node tests/negaresh5-lesson4.cjs
// D04_SKIP_AUDIO=1 is only for a partial local build; CI must not set it.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');
const exists = rel => fs.existsSync(path.join(root, rel));
const skipAudio = process.env.D04_SKIP_AUDIO === '1';
const context = { window: {} };
vm.createContext(context);
vm.runInContext(read('games/negaresh5/d04/data.js'), context, { filename: 'data.js' });
const source = context.window.NEGARESH_LESSON;
assert.ok(source, 'data.js must publish NEGARESH_LESSON');
assert.equal(JSON.stringify(source), JSON.stringify(JSON.parse(read('games/negaresh5/d04/data.json'))), 'JSON and JS sources must be identical');
assert.equal(source.id, 'd04');
assert.equal(source.pages, '۲۳ تا ۲۶');
assert.equal(source.scenes.length, 4);
assert.equal(source.activities.length, 4);
assert.equal(source.bookPages.length, 4);
assert.equal(source.quiz.length, 0, 'lesson 4 must not own a quiz');
assert.equal(source.pairGame.length, 0);
assert.equal(source.punctuationGame.length, 0);
assert.ok(source.activities[3].concept.includes('رنج بی‌هوده بردند'), 'printed story wording must be preserved');
assert.ok(!source.activities[3].concept.includes('بی‌ثمر'), 'do not paraphrase the printed story');
context.window.OLOOM = { data(data) { this.captured = data; } };
vm.runInContext(read('games/negaresh5/d04/film-data.js'), context, { filename: 'film-data.js' });
const film = context.window.OLOOM.captured;
assert.ok(film, 'film-data.js must publish the player data');
assert.equal(film.n, 4);
assert.equal(film.nn, '04');
assert.equal(film.lessonOnly, true);
assert.equal(film.chapterHref, '', 'lesson 4 must not link to the chapter-1 station');
assert.equal(film.scenes.length, 15, 'Basmala + intro + 12 activity scenes + summary');
assert.equal(film.timeline.scenes.length, 15);
assert.equal(film.scenes.filter(s => !s.bism && s.id !== 's0').length, 14, 'shelf total counts narrated/readable sections');
assert.equal(film.audioAvailable.length, 14);
assert.equal(film.quiz.length, 0);
assert.equal(film.pairGame.length, 0);
assert.ok(!film.scenes.some(s => s.stage === 'reason'), 'lesson 4 uses concept and combined sample-answer stages');
const normalize = text => String(text).replace(/\s+/g, ' ').trim();
/* Measured clip durations are the DUR table shipped in film-data.js (the file the player uses). */
const durations = Object.fromEntries([...read('games/negaresh5/d04/film-data.js').matchAll(/'([a-z0-9-]+)':\s*([0-9.]+)/g)].map(m => [m[1], Number(m[2])]));
for (const id of ['intro', 'summary']) {
  const timeline = film.timeline.scenes.find(s => s.id === id);
  assert.ok(timeline, `${id} timeline must exist`);
  assert.equal(timeline.adur, durations[id], `${id} must use measured audio duration`);
}
for (const activity of source.activities) {
  for (const stage of ['concept', 'answer']) {
    const id = `${activity.id}-${stage}`;
    const meta = film.scenes.find(s => s.id === id);
    const timeline = film.timeline.scenes.find(s => s.id === id);
    assert.ok(meta && timeline, `${id} must have a scene and timeline`);
    const expected = stage === 'answer' ? `${activity.answer}\n\n${activity.reason}` : activity[stage];
    assert.equal(normalize(meta.text.join(' ')), normalize(expected), `${id} narration must match source`);
    assert.deepEqual(Array.from(meta.displayParts), Array.from(meta.text));
    assert.ok(timeline.cues.length > 0 && timeline.ends.length === timeline.cues.length);
    assert.equal(timeline.adur, durations[id], `${id} must use measured audio duration`);
  }
  assert.match(activity.label, /نمونه|باز|راهنمای/, `${activity.id}: open-ended answers must be labeled`);
}
const images = new Set();
(function collect(value) {
  if (!value || typeof value !== 'object') return;
  if (typeof value.image === 'string') images.add(value.image);
  for (const child of Object.values(value)) collect(child);
})(source);
for (const image of images) assert.ok(exists(`games/negaresh5/d04/img/${image}`), `missing image ${image}`);
if (!skipAudio) {
  for (const file of film.audioAvailable) {
    const rel = `games/negaresh5/d04/a/${file}`;
    assert.ok(exists(rel) && fs.statSync(path.join(root, rel)).size > 1000, `${rel} must be a production clip`);
  }
}
const sw = read('sw.js');
for (const rel of [
  'games/negaresh5-d04.html', 'games/negaresh5/engine.js', 'games/negaresh5/engine.css', 'games/negaresh5/progress.js',
  'games/negaresh5/d04/film.css', 'games/negaresh5/d04/data.js', 'games/negaresh5/d04/data.json',
  'games/negaresh5/d04/film-data.js', 'games/negaresh5/d04/film-lesson.js',
  ...[...images].map(image => `games/negaresh5/d04/img/${image}`),
  ...(!skipAudio ? film.audioAvailable.map(file => `games/negaresh5/d04/a/${file}`) : [])
]) assert.ok(sw.includes(`'./${rel}',`), `sw.js must precache ${rel}`);
assert.match(sw, /hakim-v1\.5\.\d+/);
assert.equal((read('sitemap.xml').match(/https:\/\/hakimistan\.ir\/games\/negaresh5-d04\.html/g) || []).length, 1);
for (const rel of ['js/hakim-family.js', 'masir-yadgiri.html']) {
  assert.ok(read(rel).includes("id: 'negaresh5-d04'"), `${rel} must include the passport item`);
  assert.ok(read(rel).includes('hakim.negaresh5.film.v1'));
}
const shelf = read('farsi.html');
assert.ok(shelf.includes('data-game="negaresh5-d04"'));
assert.ok(shelf.includes('data-total="14"'));
assert.ok(read('games/negaresh5/d04/film-lesson.js').includes('OLOOM.lesson({ scenes: SC, games: [] })'));
assert.ok(!read('games/negaresh5/d04/film-lesson.js').includes('games: [{'));
assert.ok(read('games/negaresh5/engine.js').includes('if (!chapter && D.n === 1 && legacy'), 'only d01 may inherit the historical record');
console.log(`PASS: Negaresh lesson 4 source, 15 scenes, 14 film sections, film-only playback and registration${skipAudio ? ' (audio presence skipped)' : ''}`);
