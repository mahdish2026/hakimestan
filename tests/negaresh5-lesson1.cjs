// Negaresh 5, lesson 1 — source, narration timeline and public registration.
// Run with: node tests/negaresh5-lesson1.cjs (no browser or audio dependency).
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');
const exists = rel => fs.existsSync(path.join(root, rel));
const context = { window: {} };
vm.createContext(context);
vm.runInContext(read('games/negaresh5/d01/data.js'), context, { filename: 'data.js' });
const source = context.window.NEGARESH_LESSON;
assert.ok(source, 'data.js must publish NEGARESH_LESSON');
assert.equal(JSON.stringify(source), JSON.stringify(JSON.parse(read('games/negaresh5/d01/data.json'))), 'JSON and JS sources must be identical');
context.window.OLOOM = { data(data) { this.captured = data; } };
vm.runInContext(read('games/negaresh5/d01/film-data.js'), context, { filename: 'film-data.js' });
const film = context.window.OLOOM.captured;
assert.ok(film, 'film-data.js must publish the player data');
assert.equal(film.scenes.length, 27);
assert.equal(film.timeline.scenes.length, 27);
assert.equal(source.activities.length, 6);
assert.equal(source.quiz.length, 10);
assert.equal(film.audioAvailable.length, 26);
assert.equal(film.lessonOnly, true, 'lesson pages contain only the film and educational narration');
assert.equal(film.chapterHref, 'negaresh5-c01.html');

vm.runInContext(read('games/negaresh5/progress.js'), context, { filename: 'progress.js' });
const progress = context.window.NegareshProgress;
assert.ok(progress, 'the shared progress model must be available to the player and shelf');
const progressSceneIds = film.scenes.filter(s => !s.bism && s.id !== 's0').map(s => s.id);
const progressGameIds = ['letters', 'pairs', 'connectors'];
const legacyOptions = { sceneIds: progressSceneIds, gameIds: progressGameIds, quizTotal: 10 };
const filmOnlyOptions = { sceneIds: progressSceneIds, gameIds: [], quizTotal: 0, lessonOnly: true };
const filmOnlyPartial = progress.snapshot({ seen: { s0: 1, intro: 1, 'a1-concept': 1 }, games: { letters: 3 }, quiz: { best: 10, tot: 10 } }, filmOnlyOptions);
assert.equal(filmOnlyPartial.filmSeen, 2, 'the Basmala/opening look is not a narrated lesson');
assert.equal(filmOnlyPartial.pct, 8, 'film-only lessons must not use games or quiz percentages');
assert.equal(filmOnlyPartial.quizTotal, 0);
assert.equal(progress.label(filmOnlyPartial), 'پیشرفت فیلم: ۸٪ · ۲ از ۲۶ بخش');
const filmOnlyComplete = progress.snapshot({ seen: Object.fromEntries(progressSceneIds.map(id => [id, 1])) }, filmOnlyOptions);
assert.equal(filmOnlyComplete.pct, 100);
assert.equal(progress.label(filmOnlyComplete), 'فیلم درس کامل شد · ۱۰۰٪');
const legacy = progress.legacyRecord({
  seen: { s0: 1, intro: 1 },
  games: { letters: ['word'], pairs: [0, 1, 2, 3, 4, 5], connectorSelections: { 0: 1, 1: 1, 2: 1, 3: 1, 4: 1, 5: 1, 6: 1 } },
  quiz: { completed: true, score: 8 }
}, { gameIds: progressGameIds, pairTotal: 6, connectorTotal: 7, quizTotal: 10 });
assert.equal(legacy.games.letters, 3);
assert.equal(legacy.games.pairs, 3);
assert.equal(legacy.games.connectors, 3);
assert.equal(legacy.quiz.best, 8);
assert.equal(progress.snapshot(legacy, legacyOptions).pct, 56, 'legacy progress must use the same combined calculation');

const normalize = text => String(text).replace(/\s+/g, ' ').trim();
const lettersActivity = source.activities.find(a => a.id === 'a2');
assert.deepEqual(Array.from(lettersActivity.letters), ['ع', 'ف', 'ه', 'ظ', 'ل', 'ی', 'خ', 'ر', 'ص', 'م', 'ج', 'ب', 'ط']);
assert.ok(!lettersActivity.letters.includes('ا'), 'the pronunciation example must not add alef to the printed inventory');
assert.match(lettersActivity.concept, /اُبر/);
assert.match(lettersActivity.concept, /فقط برای تلفظ/);
assert.match(lettersActivity.pronunciationNote, /جدا از حروف پراکنده/);
assert.match(lettersActivity.pronunciationNote, /فقط برای تمرین تلفظ/);
const a2ConceptScene = film.scenes.find(s => s.id === 'a2-concept');
const a2ReasonScene = film.scenes.find(s => s.id === 'a2-reason');
assert.equal(normalize(a2ConceptScene.text.join(' ')), normalize(lettersActivity.concept), 'the a2 concept cues must match the explicit narration text');
assert.equal(film.timeline.scenes.find(s => s.id === 'a2-concept').adur, 40.76, 'DUR must match the regenerated voice-08 clip (a86d641)');
assert.equal(film.timeline.scenes.find(s => s.id === 'a2-reason').adur, 26.6, 'DUR must match the regenerated voice-08 clip (a86d641)');
assert.equal(normalize(a2ReasonScene.text.join(' ')), normalize(lettersActivity.reason), 'the a2 reason cues must match the narration text');
assert.equal(a2ConceptScene.note, lettersActivity.pronunciationNote, 'the a2 badge note must use the same pronunciation clarification');
assert.match(a2ConceptScene.badge, /فقط برای تلفظ/);
for (const word of lettersActivity.words) {
  const needed = {};
  for (const letter of Array.from(word)) needed[letter] = (needed[letter] || 0) + 1;
  for (const [letter, count] of Object.entries(needed)) {
    assert.ok(lettersActivity.letters.filter(x => x === letter).length >= count, `${word}: insufficient ${letter}`);
  }
}

const answerActivity = source.activities.find(a => a.id === 'a6');
const answerScene = film.scenes.find(s => s.id === 'a6-answer');
const answerTimeline = film.timeline.scenes.find(s => s.id === 'a6-answer');
assert.equal(normalize(answerScene.text.join(' ')), normalize(answerActivity.answer), 'the nine screen cues must preserve the complete answer');
assert.equal(answerScene.text.length, 9, 'the joined bee segment must remain one audio cue');
assert.equal(answerTimeline.cues.length, 9);
assert.equal(answerTimeline.ends.length, 9);
assert.equal(answerTimeline.adur, 57.48, 'DUR must match the regenerated a6-answer clip');
for (let i = 0; i < 9; i++) {
  assert.ok(answerTimeline.ends[i] >= answerTimeline.cues[i], `cue ${i + 1} ends after it starts`);
  if (i) assert.ok(answerTimeline.cues[i] >= answerTimeline.ends[i - 1], `cue ${i + 1} follows the preceding segment and pause`);
}
assert.ok(Math.abs(answerTimeline.ends.at(-1) - (film.timeline.lead + answerTimeline.adur)) < .001);
const sync = film.partSync['a6-answer'];
assert.equal(sync.durations.length, 9);
assert.ok(Math.abs((answerTimeline.ends[8] - answerTimeline.cues[0]) - answerTimeline.adur) < .001, 'the nine cues span exactly the clip duration (durations are scaled to the real audio)');

for (const file of film.audioAvailable) {
  const rel = `games/negaresh5/d01/a/${file}`;
  assert.ok(exists(rel) && fs.statSync(path.join(root, rel)).size > 1000, `${rel} must be a nonempty production clip`);
}
const images = new Set();
(function collect(value) {
  if (!value || typeof value !== 'object') return;
  if (typeof value.image === 'string') images.add(value.image);
  for (const child of Object.values(value)) collect(child);
})(source);
for (const image of images) assert.ok(exists(`games/negaresh5/d01/img/${image}`), `missing image ${image}`);

const sw = read('sw.js');
for (const rel of [
  'games/negaresh5-d01.html', 'games/negaresh5/audio/ok.mp3', 'games/negaresh5/audio/no.mp3',
  'games/negaresh5/engine.js', 'games/negaresh5/engine.css', 'games/negaresh5/progress.js',
  'games/negaresh5/d01/film.css', 'games/negaresh5/d01/data.js',
  'games/negaresh5/d01/film-data.js', 'games/negaresh5/d01/film-lesson.js',
  ...film.audioAvailable.map(file => `games/negaresh5/d01/a/${file}`),
  ...[...images].map(image => `games/negaresh5/d01/img/${image}`)
]) assert.ok(sw.includes(`'./${rel}',`), `sw.js must precache ${rel}`);
assert.match(sw, /hakim-v1\.5\.\d+/);
assert.match(sw, /negaresh5\\\/d01\\\/a/);
const sitemap = read('sitemap.xml');
assert.equal((sitemap.match(/https:\/\/hakimistan\.ir\/games\/negaresh5-d01\.html/g) || []).length, 1);
assert.equal((sitemap.match(/https:\/\/hakimistan\.ir\/games\/negaresh5-d02\.html/g) || []).length, 1);
assert.equal((sitemap.match(/https:\/\/hakimistan\.ir\/games\/negaresh5-c01\.html/g) || []).length, 1);
for (const rel of ['js/hakim-family.js', 'masir-yadgiri.html']) {
  assert.ok(read(rel).includes("id: 'negaresh5-d01'"), `${rel} must include the passport item`);
  assert.ok(read(rel).includes('hakim.negaresh5.film.v1'), `${rel} must use the lesson progress key`);
}
assert.ok(read('panels/teacher.html').includes('<option value="negaresh5-d01">'));
assert.ok(read('farsi.html').includes('games/negaresh5-d01.html'));
assert.ok(read('farsi.html').includes('<script src="games/negaresh5/progress.js"></script>'), 'the shelf must load the shared progress model');
assert.ok(read('games/negaresh5-d01.html').includes('<script src="negaresh5/progress.js"></script>\n<script src="negaresh5/engine.js"></script>'), 'the player must load progress before the engine');
assert.ok(read('farsi.html').includes('window.NegareshProgress.snapshot'), 'the shelf must use the shared snapshot rather than a film-only percentage');
const playerSource = read('games/negaresh5/d01/film-lesson.js');
assert.ok(playerSource.includes('OLOOM.lesson({ scenes: SC, games: [] })'), 'the lesson adapter no longer registers games');
assert.ok(playerSource.includes(' chapter-end activities live separately'), 'the chapter station is documented in the adapter');
assert.ok(!playerSource.includes("id: 'letters'") && !playerSource.includes("id: 'pairs'") && !playerSource.includes("id: 'connectors'"), 'per-lesson game registrations must be removed');
assert.ok(read('games/negaresh5-c01.html').includes('negaresh5/ch1/activities.js'), 'the chapter station loads the relocated games');
console.log('PASS: Negaresh lesson 1 source, 27 scenes, 26 clips, nine-cue a6 synchronization, offline assets and public registration');
