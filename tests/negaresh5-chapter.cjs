// Negaresh 5, chapter 1 — source composition, relocated games and public wiring.
// Run with: node tests/negaresh5-chapter.cjs (no browser or audio dependency).
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');
const exists = rel => fs.existsSync(path.join(root, rel));
const context = { window: {}, console };
vm.createContext(context);

function loadLesson(number) {
  const id = `d${String(number).padStart(2, '0')}`;
  vm.runInContext(read(`games/negaresh5/${id}/data.js`), context, { filename: `${id}/data.js` });
  const source = context.window.NEGARESH_LESSON;
  context.window[`NEGARESH_${id.toUpperCase()}`] = source;
  context.window.OLOOM = { data(data) { this.captured = data; } };
  vm.runInContext(read(`games/negaresh5/${id}/film-data.js`), context, { filename: `${id}/film-data.js` });
  return { source, film: context.window.OLOOM.captured };
}
const d01 = loadLesson(1), d02 = loadLesson(2);
context.OLOOM = context.window.OLOOM = {
  kit: { FA: String, esc: String },
  data(data) { this.captured = data; },
  lesson(lesson) { this.capturedLesson = lesson; }
};
vm.runInContext(read('games/negaresh5/ch1/data.js'), context, { filename: 'ch1/data.js' });
const chapter = context.window.OLOOM.captured;
assert.ok(chapter && chapter.chapterEnd, 'chapter data must opt into the chapter-end engine');
assert.equal(chapter.chapterId, 'c01');
assert.equal(chapter.chapterNumber, 1);
assert.equal(chapter.scenes.length, 64, '26 d01 + 38 d02 narrated sections (question, concept, answer/reason per activity)');
assert.equal(chapter.quiz.length, 13, 'pruned chapter-1 quiz: weak dictionary and meta items removed');
assert.deepEqual(Array.from(chapter.chapterInfo.lessons, x => x.id), ['d01', 'd02']);
assert.deepEqual(Array.from(chapter.chapterInfo.lessons, x => x.sceneTotal), [26, 38]);
assert.equal(chapter.chapterInfo.lessons[0].href, 'negaresh5-d01.html');
assert.equal(chapter.chapterInfo.lessons[1].href, 'negaresh5-d02.html');

for (const [number, lesson] of [[1, d01], [2, d02]]) {
  const prefix = `d${String(number).padStart(2, '0')}`;
  const expectedScenes = lesson.film.scenes.filter(s => !s.bism && s.id !== 's0').map(s => `${prefix}:${s.id}`);
  const actualScenes = chapter.scenes.filter(s => s.id.startsWith(`${prefix}:`)).map(s => s.id);
  assert.deepEqual(Array.from(actualScenes), Array.from(expectedScenes), `${prefix}: chapter film progress must use the exact player scene IDs`);
  assert.equal(lesson.film.lessonOnly, true);
  assert.equal(lesson.film.chapterHref, 'negaresh5-c01.html');
  const sourceQuiz = lesson.source.quiz;
  /* Weak items were pruned from the chapter quiz; every kept item must still match its source item. */
  const kept = chapter.quiz.filter(q => sourceQuiz.some(s => s.q === q[0]));
  assert.ok(kept.length >= 3, `${prefix}: at least three source questions remain in the chapter quiz`);
  kept.forEach(q => {
    const src = sourceQuiz.find(s => s.q === q[0]);
    assert.equal(q[1][0], src.options[src.correct], `${prefix} quiz ${q[0]}: correct option must be first for the shared engine`);
    assert.equal(q[3], src.reason || src.answer || '');
  });
}

vm.runInContext(read('games/negaresh5/ch1/activities.js'), context, { filename: 'ch1/activities.js' });
const games = context.window.OLOOM.capturedLesson.games;
assert.deepEqual(Array.from(games, g => g.id), ['d01-letters', 'd01-pairs', 'd01-connectors', 'd02-diagram', 'd02-pairs', 'd02-punctuation', 'c01-farsi-tf']);
assert.equal(games.length, 7, 'six relocated games plus the Farsi true/false station game');
for (const game of games) assert.equal(typeof game.mount, 'function', `${game.id}: chapter game must have a mount function`);
for (const id of ['d01', 'd02']) {
  const adapter = read(`games/negaresh5/${id}/film-lesson.js`);
  assert.ok(adapter.includes('OLOOM.lesson({ scenes: SC, games: [] })'), `${id}: no per-lesson game registration`);
  assert.ok(!adapter.includes("id: 'letters'") && !adapter.includes("id: 'pairs'") && !adapter.includes("id: 'connectors'"), `${id}: old game tabs must be gone`);
}

vm.runInContext(read('games/negaresh5/progress.js'), context, { filename: 'progress.js' });
const progress = context.window.NegareshProgress;
const chapterOptions = {
  sceneTotal: 49,
  gameIds: Array.from(games, g => g.id),
  quizTotal: 13,
  chapter: true
};
const partial = progress.snapshot({
  seen: { 'd01:intro': 1, 'd02:intro': 1 },
  games: { 'd01-letters': 3 },
  quiz: { best: 13, tot: 13 }
}, chapterOptions);
assert.equal(partial.filmSeen, 2);
assert.equal(partial.pct, 36, 'chapter keeps the 40/30/30 film/games/quiz weighting (seven games now, so one finished game is 1/7 of the games share)');
assert.equal(progress.label(partial), 'پیشرفت فصل: ۳۶٪ · فیلم: ۲ از ۴۹ بخش');
const complete = progress.snapshot({
  seen: Object.fromEntries(chapter.scenes.map(s => [s.id, 1])),
  games: Object.fromEntries(games.map(g => [g.id, 3])),
  quiz: { best: 13, tot: 13 }
}, chapterOptions);
assert.equal(complete.pct, 100);
assert.equal(progress.label(complete), 'فصل کامل شد · ۱۰۰٪');

const sw = read('sw.js');
for (const rel of [
  'games/negaresh5-c01.html', 'games/negaresh5/ch1/data.js', 'games/negaresh5/ch1/activities.js',
  'games/negaresh5/engine.js', 'games/negaresh5/progress.js', 'games/negaresh5/d02/film.css'
]) assert.ok(sw.includes(`'./${rel}',`), `sw.js must precache ${rel}`);
assert.match(sw, /hakim-v1\.5\.\d+/, 'sw.js must carry a hakim-v1.5.x cache version');
const sitemap = read('sitemap.xml');
assert.equal((sitemap.match(/https:\/\/hakimistan\.ir\/games\/negaresh5-c01\.html/g) || []).length, 1);
for (const rel of ['farsi.html', 'js/hakim-family.js', 'masir-yadgiri.html', 'panels/teacher.html', 'README.md', 'judges.html']) {
  assert.ok(read(rel).includes('negaresh5-c01'), `${rel} must register the chapter station`);
}
assert.ok(read('farsi.html').includes('data-chapter-progress="true"'));
assert.ok(read('farsi.html').includes('data-game="negaresh5-c01"'), 'the shelf has a declarative chapter card');
assert.ok(read('games/negaresh5-d01.html').includes('href="negaresh5-c01.html"'));
assert.ok(read('games/negaresh5-d02.html').includes('href="negaresh5-c01.html"'));
assert.ok(!read('games/negaresh5-d01.html').includes('id="certNavBtn"'));
assert.ok(!read('games/negaresh5-d02.html').includes('id="certNavBtn"'));
assert.ok(exists('games/negaresh5-c01.html'));
console.log('PASS: Negaresh chapter 1 source, 64 film sections, 6 relocated games + Farsi true/false, 13-question quiz, progress and public wiring');
