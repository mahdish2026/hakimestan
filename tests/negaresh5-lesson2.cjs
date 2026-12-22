// Negaresh 5, lesson 2 — printed pp. 12–16 source, timeline and registration.
// Run with: node tests/negaresh5-lesson2.cjs
// D02_SKIP_AUDIO=1 is only for a partial local build; CI must not set it.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');
const exists = rel => fs.existsSync(path.join(root, rel));
const skipAudio = process.env.D02_SKIP_AUDIO === '1';
const context = { window: {} };
vm.createContext(context);
vm.runInContext(read('games/negaresh5/d02/data.js'), context, { filename: 'data.js' });
const source = context.window.NEGARESH_LESSON;
assert.ok(source, 'data.js must publish NEGARESH_LESSON');
assert.equal(JSON.stringify(source), JSON.stringify(JSON.parse(read('games/negaresh5/d02/data.json'))), 'JSON and JS sources must be identical');
context.window.OLOOM = { data(data) { this.captured = data; } };
vm.runInContext(read('games/negaresh5/d02/film-data.js'), context, { filename: 'film-data.js' });
const film = context.window.OLOOM.captured;
assert.ok(film, 'film-data.js must publish the player data');
assert.equal(film.n, 2);
assert.equal(film.nn, '02');
assert.equal(film.scenes.length, 39, 'Basmala + intro + 36 activity scenes + summary');
assert.equal(film.timeline.scenes.length, 39);
assert.equal(source.activities.length, 9);
assert.equal(source.bookPages.length, 5);
assert.equal(source.quiz.length, 10);
assert.equal(source.pairGame.length, 5);
assert.equal(source.punctuationGame.length, 11);
assert.equal(film.audioAvailable.length, 38);
assert.equal(film.lessonOnly, true, 'lesson 2 is a film-only page');
assert.equal(film.chapterHref, 'negaresh5-c01.html');

const normalize = text => String(text).replace(/\s+/g, ' ').trim();
for (const activity of source.activities) {
  for (const stage of ['concept', 'answer', 'reason']) {
    const id = `${activity.id}-${stage}`;
    const meta = film.scenes.find(s => s.id === id);
    const timeline = film.timeline.scenes.find(s => s.id === id);
    assert.ok(meta && timeline, `${id} must have a scene and timeline`);
    assert.equal(normalize(meta.text.join(' ')), normalize(activity[stage]), `${id} narration must match the source`);
    assert.deepEqual(Array.from(meta.displayParts), Array.from(meta.text), `${id} display text must match narration`);
    assert.ok(timeline.cues.length > 0 && timeline.ends.length === timeline.cues.length, `${id} needs subtitle cues`);
    for (let i = 0; i < timeline.cues.length; i++) {
      assert.ok(timeline.ends[i] >= timeline.cues[i], `${id}: cue ${i + 1} ends after it starts`);
      if (i) assert.ok(timeline.cues[i] >= timeline.ends[i - 1], `${id}: cues must be ordered`);
    }
  }
}
assert.equal(film.scenes.filter(s => !s.bism && s.id !== 's0').length, 38, 'the shelf total counts narrated scenes, not Basmala');
assert.equal(film.scenes.find(s => s.id === 'a1-answer').label, 'پاسخ نمونه');
for (const id of ['a1', 'a2', 'a3', 'a4', 'a5', 'a6', 'a8', 'a9']) {
  assert.match(source.activities.find(a => a.id === id).label, /نمونه/, `${id} inferred or open-ended answer must be labeled as a sample`);
}
// The p. 12 diagram is a word-writing exercise, not a three-anagram game.
const diagram = source.letterGame;
assert.equal(diagram.word, 'انجم');
assert.deepEqual(Array.from(diagram.letters), ['ا', 'ن', 'ج', 'م']);
assert.deepEqual(Array.from(diagram.printedWords['ا']), ['آدمی', 'هزار']);
assert.deepEqual(Object.keys(diagram.sampleWords).sort(), ['ا', 'ج', 'م', 'ن'].sort());
assert.ok(!('validWords' in diagram) && !('words' in diagram), 'obsolete anagram answer list must not remain');
const normalizeLetter = word => Array.from(String(word).replace(/[أإآ]/g, 'ا').replace(/ي/g, 'ی').replace(/ك/g, 'ک'));
for (const letter of diagram.letters) {
  assert.equal(diagram.sampleWords[letter].length, 2, `${letter} needs two sample words`);
  for (const word of diagram.sampleWords[letter]) assert.ok(normalizeLetter(word).includes(letter), `${word} must contain ${letter}`);
}
const a2 = source.activities.find(a => a.id === 'a2');
assert.deepEqual(Array.from(a2.printedWords['ا']), ['آدمی', 'هزار']);
assert.equal(a2.sampleWords['ن'].length, 2);
assert.ok(source.activities.find(a => a.id === 'a6').title.includes('خنده‌ی گل'), 'the printed poem title uses ی, not hamza');
assert.ok(!JSON.stringify(source).includes('خندهٔ گل'), 'draft poem orthography must not remain');
const punctuation = source.activities.find(a => a.id === 'a8');
assert.equal((punctuation.text.match(/\.\.\./g) || []).length, 11, 'the printed passage has eleven blanks');
assert.deepEqual(Array.from(source.punctuationGame, x => x.sample), [':', '«', '،', '،', '!', '.', '،', '!', '.', '؟', '»']);
assert.ok(source.punctuationGame.every(row => row.accepted.includes(row.sample)), 'every sample must be accepted by the punctuation game');
assert.ok(source.punctuationGame.every(row => row.accepted.length > 1 || ['«', '»', '؟', ':'].includes(row.sample)), 'meaningful alternative punctuation should not be rejected');
assert.ok(!read('games/negaresh5/d02/film-lesson.js').includes("'...'"), 'the book does not offer an ellipsis mark');
assert.deepEqual(Array.from(source.activities.find(a => a.id === 'a7').copy), [
  'گل بخندد بر سر گل‌بوته‌ها',
  'پر کند بوی خوش گل، باغ را',
  'باز می‌آید پرستو نغمه‌خوان',
  'باز می‌سازد در اینجا آشیان'
], 'the four printed model lines must match the rendered p. 16');
assert.ok(!JSON.stringify(source).includes('آشیانه'), 'the printed copying model ends in «آشیان», without a final ه');
assert.equal(source.punctuationGame[0].after, '… ای باغبان مهربان', 'the adjacent second blank must remain visible');
assert.equal(source.punctuationGame[1].before, 'گفت …', 'the adjacent first blank must not be replaced by an answer');
assert.equal(source.punctuationGame[9].after, '…', 'the last two blanks are adjacent');
assert.equal(source.punctuationGame[10].before, 'چرا می‌خواهی مرا بخوری …');
assert.ok(source.punctuationGame.every(row => !row.before.includes('گفت: …')), 'do not prefill the punctuation answer in the exercise');
const a4Answer = source.activities.find(a => a.id === 'a4').answer;
let previousEvent = -1;
for (const [number, phrase] of [[1, 'مرد، خسته'], [2, 'زیر سایه'], [3, 'پیش خود گفت'], [4, 'ناگهان گردویی'], [5, 'بی‌درنگ خدا']]) {
  const at = a4Answer.indexOf(phrase);
  assert.ok(at > previousEvent, `ordering event ${number} must follow the preceding event`);
  previousEvent = at;
}
const a4 = source.activities.find(a => a.id === 'a4');
assert.deepEqual(Array.from(a4.events, event => event.number), [2, 4, 3, 1, 5], 'p. 13 rows must retain their printed order');

const a9 = source.activities.find(a => a.id === 'a9');
assert.deepEqual(Array.from(a9.oddGroups, group => [group.group, group.odd]), [
  ['خدا', 'باعث'], ['پرواز', 'جذب'], ['دانشمند', 'نازک'], ['طبیعت', 'کردار'], ['بهار', 'کهن']
], 'the five odd-word groups must match the rendered p. 16 diagram');
for (const group of a9.oddGroups) {
  assert.equal(group.words.length, 4);
  assert.ok(group.words.includes(group.odd));
}

const images = new Set();
(function collect(value) {
  if (!value || typeof value !== 'object') return;
  if (typeof value.image === 'string') images.add(value.image);
  for (const child of Object.values(value)) collect(child);
})(source);
for (const image of images) assert.ok(exists(`games/negaresh5/d02/img/${image}`), `missing image ${image}`);

const expectedAudio = ['intro', 'summary', ...Array.from(source.activities).flatMap(a => ['question', 'concept', 'answer', 'reason'].map(stage => `${a.id}-${stage}`))].map(x => x + '.mp3');
assert.deepEqual(Array.from(film.audioAvailable), expectedAudio);
if (!skipAudio) {
  for (const file of film.audioAvailable) {
    const rel = `games/negaresh5/d02/a/${file}`;
    assert.ok(exists(rel) && fs.statSync(path.join(root, rel)).size > 1000, `${rel} must be a nonempty production clip`);
  }
}

const sw = read('sw.js');
for (const rel of [
  'games/negaresh5-d02.html', 'games/negaresh5/engine.js', 'games/negaresh5/engine.css', 'games/negaresh5/progress.js',
  'games/negaresh5/d02/film.css', 'games/negaresh5/d02/data.js', 'games/negaresh5/d02/data.json',
  'games/negaresh5/d02/film-data.js', 'games/negaresh5/d02/film-lesson.js',
  ...[...images].map(image => `games/negaresh5/d02/img/${image}`),
  ...(!skipAudio ? film.audioAvailable.map(file => `games/negaresh5/d02/a/${file}`) : [])
]) assert.ok(sw.includes(`'./${rel}',`), `sw.js must precache ${rel}`);
assert.match(sw, /hakim-v1\.5\.452/);
assert.match(sw, /negaresh5\\\/d02\\\/a/);
const sitemap = read('sitemap.xml');
assert.equal((sitemap.match(/https:\/\/hakimistan\.ir\/games\/negaresh5-d02\.html/g) || []).length, 1);
assert.equal((sitemap.match(/https:\/\/hakimistan\.ir\/games\/negaresh5-c01\.html/g) || []).length, 1);
for (const rel of ['js/hakim-family.js', 'masir-yadgiri.html']) {
  assert.ok(read(rel).includes("id: 'negaresh5-d02'"), `${rel} must include the passport item`);
  assert.ok(read(rel).includes('hakim.negaresh5.film.v1'), `${rel} must use the shared progress key`);
}
assert.ok(read('panels/teacher.html').includes('<option value="negaresh5-d02">'));
const shelf = read('farsi.html');
assert.ok(shelf.includes('data-game="negaresh5-d02"'));
assert.ok(shelf.includes('data-total="38"'));
assert.ok(shelf.includes('lessonNumber === 1 ?'), 'only d01 may use legacy migration');
assert.ok(read('games/negaresh5/engine.js').includes('if (!chapter && D.n === 1 && legacy'), 'the engine must not migrate d01 progress into d02');
assert.ok(read('games/negaresh5/d02/film-lesson.js').includes('OLOOM.lesson({ scenes: SC, games: [] })'), 'lesson 2 must not register per-lesson games');
console.log(`PASS: Negaresh lesson 2 source, 39 scenes, 38 narrated sections, 11 punctuation blanks, film-only playback and registration${skipAudio ? ' (audio presence skipped)' : ''}`);
