// Negaresh 5, lesson 3 — printed pp. 18–22 source, timeline and registration.
// Run with: node tests/negaresh5-lesson3.cjs
// D03_SKIP_AUDIO=1 is only for a partial local build; CI must not set it.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');
const exists = rel => fs.existsSync(path.join(root, rel));
const skipAudio = process.env.D03_SKIP_AUDIO === '1';
const context = { window: {} };
vm.createContext(context);
vm.runInContext(read('games/negaresh5/d03/data.js'), context, { filename: 'data.js' });
const source = context.window.NEGARESH_LESSON;
assert.ok(source, 'data.js must publish NEGARESH_LESSON');
assert.equal(JSON.stringify(source), JSON.stringify(JSON.parse(read('games/negaresh5/d03/data.json'))), 'JSON and JS sources must be identical');
assert.equal(source.id, 'd03');
assert.equal(source.pages, '۱۸ تا ۲۲');
assert.equal(source.activities.length, 5);
assert.equal(source.bookPages.length, 5);
assert.equal(source.quiz.length, 0, 'lesson 3 must not own a quiz');
context.window.OLOOM = { data(data) { this.captured = data; } };
vm.runInContext(read('games/negaresh5/d03/film-data.js'), context, { filename: 'film-data.js' });
const film = context.window.OLOOM.captured;
assert.ok(film, 'film-data.js must publish the player data');
assert.equal(film.n, 3);
assert.equal(film.nn, '03');
assert.equal(film.lessonOnly, true);
assert.equal(film.chapterHref, '', 'lesson 3 must not link to the chapter-1 station');
assert.equal(film.scenes.length, 23, 'Basmala + intro + 20 activity scenes + summary');
assert.equal(film.timeline.scenes.length, 23);
assert.equal(film.scenes.filter(s => !s.bism && s.id !== 's0').length, 22, 'shelf total counts narrated/readable sections');
assert.equal(film.audioAvailable.length, 22);
const normalize = text => String(text).replace(/\s+/g, ' ').trim();
for (const activity of source.activities) {
  for (const stage of ['concept', 'answer', 'reason']) {
    const id = `${activity.id}-${stage}`;
    const meta = film.scenes.find(s => s.id === id);
    const timeline = film.timeline.scenes.find(s => s.id === id);
    assert.ok(meta && timeline, `${id} must have a scene and timeline`);
    assert.equal(normalize(meta.text.join(' ')), normalize(activity[stage]), `${id} narration must match source`);
    assert.deepEqual(Array.from(meta.displayParts), Array.from(meta.text));
    assert.ok(timeline.cues.length > 0 && timeline.ends.length === timeline.cues.length);
  }
}
for (const activity of source.activities) assert.match(activity.label, /نمونه|باز|راهنمای/, `${activity.id}: open-ended answers must be labeled`);
const images = new Set();
(function collect(value) {
  if (!value || typeof value !== 'object') return;
  if (typeof value.image === 'string') images.add(value.image);
  for (const child of Object.values(value)) collect(child);
})(source);
for (const image of images) assert.ok(exists(`games/negaresh5/d03/img/${image}`), `missing image ${image}`);
if (!skipAudio) {
  for (const file of film.audioAvailable) {
    const rel = `games/negaresh5/d03/a/${file}`;
    assert.ok(exists(rel) && fs.statSync(path.join(root, rel)).size > 1000, `${rel} must be a production clip`);
  }
}
const sw = read('sw.js');
for (const rel of [
  'games/negaresh5-d03.html', 'games/negaresh5/engine.js', 'games/negaresh5/engine.css', 'games/negaresh5/progress.js',
  'games/negaresh5/d03/film.css', 'games/negaresh5/d03/data.js', 'games/negaresh5/d03/data.json',
  'games/negaresh5/d03/film-data.js', 'games/negaresh5/d03/film-lesson.js',
  ...[...images].map(image => `games/negaresh5/d03/img/${image}`),
  ...(!skipAudio ? film.audioAvailable.map(file => `games/negaresh5/d03/a/${file}`) : [])
]) assert.ok(sw.includes(`'./${rel}',`), `sw.js must precache ${rel}`);
assert.match(sw, /hakim-v1\.5\.452/);
assert.equal((read('sitemap.xml').match(/https:\/\/hakimistan\.ir\/games\/negaresh5-d03\.html/g) || []).length, 1);
for (const rel of ['js/hakim-family.js', 'masir-yadgiri.html']) {
  assert.ok(read(rel).includes("id: 'negaresh5-d03'"), `${rel} must include the passport item`);
  assert.ok(read(rel).includes('hakim.negaresh5.film.v1'));
}
const shelf = read('farsi.html');
assert.ok(shelf.includes('data-game="negaresh5-d03"'));
assert.ok(shelf.includes('data-total="22"'));
assert.ok(!read('games/negaresh5/d03/film-lesson.js').includes("games: [{"));
assert.ok(read('games/negaresh5/engine.js').includes('if (!chapter && D.n === 1 && legacy'), 'only d01 may inherit the historical record');
console.log(`PASS: Negaresh lesson 3 source, 23 scenes, 22 film sections, film-only playback and registration${skipAudio ? ' (audio presence skipped)' : ''}`);
