// Negaresh 5, lesson 5 — printed pp. 27–30, Farsi p. 39, narration and wiring.
// Run with: node tests/negaresh5-lesson5.cjs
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
vm.runInContext(read('games/negaresh5/d05/data.js'), context, { filename: 'data.js' });
const source = context.window.NEGARESH_LESSON;
assert.ok(source, 'data.js must publish NEGARESH_LESSON');
assert.equal(JSON.stringify(source), JSON.stringify(JSON.parse(read('games/negaresh5/d05/data.json'))), 'JSON and JS sources must be identical');
assert.equal(source.id, 'd05');
assert.equal(source.pages, '۲۷ تا ۳۰');
assert.equal(source.activities.length, 4);
assert.equal(source.bookPages.length, 4);
assert.equal(source.quiz.length, 0);
assert.equal(source.pairGame.length, 0);
assert.equal(source.punctuationGame.length, 0);

context.window.OLOOM = { data(data) { this.captured = data; } };
vm.runInContext(read('games/negaresh5/d05/film-data.js'), context, { filename: 'film-data.js' });
const film = context.window.OLOOM.captured;
assert.ok(film, 'film-data.js must publish the player data');
assert.equal(film.n, 5);
assert.equal(film.nn, '05');
assert.equal(film.lessonOnly, true);
assert.equal(film.chapterHref, '', 'D05 must not own or link the separate chapter station');
assert.equal(film.scenes.length, 15, 'Basmala + intro + 12 activity scenes + summary');
assert.equal(film.timeline.scenes.length, 15);
assert.equal(film.scenes.filter(s => !s.bism && s.id !== 's0').length, 14);
assert.equal(film.audioAvailable.length, 14);
assert.deepEqual(Array.from(film.audioAvailable), ['intro.mp3', 'summary.mp3', 'a1-question.mp3', 'a1-concept.mp3', 'a1-answer.mp3', 'a2-question.mp3', 'a2-concept.mp3', 'a2-answer.mp3', 'a3-question.mp3', 'a3-concept.mp3', 'a3-answer.mp3', 'a4-question.mp3', 'a4-concept.mp3', 'a4-answer.mp3']);

const normalize = text => String(text).replace(/\s+/g, ' ').trim();
/* Measured clip durations are the DUR table shipped in film-data.js (the file the player uses). */
const durations = Object.fromEntries([...read('games/negaresh5/d05/film-data.js').matchAll(/'([a-z0-9-]+)':\s*([0-9.]+)/g)].map(m => [m[1], Number(m[2])]));
for (const id of ['intro', 'summary']) {
  const timeline = film.timeline.scenes.find(s => s.id === id);
  assert.ok(timeline, `${id} timeline must exist`);
  assert.equal(timeline.adur, durations[id], `${id} must use measured audio duration`);
}
for (const activity of source.activities) {
  for (const stage of activity.filmStages || ['concept', 'answer', 'reason']) {
    const id = `${activity.id}-${stage}`;
    const meta = film.scenes.find(s => s.id === id);
    const timeline = film.timeline.scenes.find(s => s.id === id);
    assert.ok(meta && timeline, `${id} must have a scene and timeline`);
    const expected = stage === 'answer' && activity.filmStages.indexOf('reason') < 0 ? `${activity.answer}\n\n${activity.reason}` : activity[stage];
    assert.equal(normalize(meta.text.join(' ')), normalize(expected), `${id} narration must match source`);
    assert.deepEqual(Array.from(meta.displayParts), Array.from(meta.text));
    assert.ok(timeline.cues.length > 0 && timeline.ends.length === timeline.cues.length, `${id} needs ordered subtitle cues`);
    assert.equal(timeline.adur, durations[id], `${id} must use measured audio duration`);
    for (let i = 0; i < timeline.cues.length; i++) {
      assert.ok(timeline.ends[i] >= timeline.cues[i], `${id}: cue ${i + 1} ends after it starts`);
      if (i) assert.ok(timeline.cues[i] >= timeline.ends[i - 1], `${id}: cues must be ordered`);
    }
  }
}

// Printed source text and inferred/open answers must remain visibly distinct.
const a1 = source.activities.find(a => a.id === 'a1');
assert.match(a1.answer, /به ترتیب واژه‌های تمرین/);
assert.ok(a1.answer.includes('مهرگان') && a1.answer.includes('کاهلی') && a1.answer.includes('زیادتی'));
assert.ok(a1.reason.includes('صورت تمرین «زیادت»'));
const a2 = source.activities.find(a => a.id === 'a2');
for (const word of ['طاقت', 'غمگین', 'شجاعت', 'دلگشا', 'معجزه', 'رنگ']) assert.ok(a2.answer.includes(word), `missing grid word ${word}`);
assert.ok(a2.concept.includes('«خاربُن» یعنی «ریشه یا بوته‌ی خار»'));
assert.ok(a2.concept.includes('«ناربُن»') && a2.concept.includes('«خیاربُن»'), 'all three printed bun labels must remain visible');
assert.match(a2.answer, /پاسخ نمونه/);
assert.match(a2.reason, /برچسب‌های «ناربُن» و «خیاربُن» چاپ شده‌اند/);
assert.ok(!a2.reason.includes('کتاب فقط «خاربُن یعنی'), 'the printed bun labels must not be described as absent');
const a3 = source.activities.find(a => a.id === 'a3');
assert.ok(a3.concept.endsWith(a3.story), 'the printed story must remain together in the concept clip');
assert.ok(a3.story.includes('پرنده فوراً برجست و او را گرفت'));
assert.ok(a3.story.includes('از همین محل عبور دهم'));
assert.match(a3.answer, /پاسخ نمونه/);
const a4 = source.activities.find(a => a.id === 'a4');
assert.ok(a4.answer.includes('متن چاپی آغاز'));
assert.ok(a4.answer.includes('از تنه‌ی درخت پیچ خورد'));
assert.ok(a4.answer.includes('با تو مرا هنوز'));
assert.ok(a4.answer.includes('نمونهٔ ادامهٔ بازنویسی'));
assert.ok(a4.answer.includes('پیام نمونه (پاسخ باز)'));
assert.ok(!a4.answer.includes('...') && !a4.answer.includes('…'), 'the sample continuation must not be left unfinished');
assert.match(a4.reason, /آغاز قصّه.*متن چاپی/);

const images = new Set();
(function collect(value) {
  if (!value || typeof value !== 'object') return;
  for (const key of ['image', 'visual']) if (typeof value[key] === 'string') images.add(value[key]);
  for (const child of Object.values(value)) collect(child);
})(source);
for (const image of images) assert.ok(exists(`games/negaresh5/d05/img/${image}`), `missing image ${image}`);
for (const file of film.audioAvailable) {
  const rel = `games/negaresh5/d05/a/${file}`;
  assert.ok(exists(rel) && fs.statSync(path.join(root, rel)).size > 1000, `${rel} must be a nonempty production clip`);
}
const sw = read('sw.js');
for (const rel of [
  'games/negaresh5-d05.html', 'games/negaresh5/engine.js', 'games/negaresh5/engine.css', 'games/negaresh5/progress.js',
  'games/negaresh5/visuals.js', 'games/negaresh5/visuals.css',
  'games/negaresh5/d05/film.css', 'games/negaresh5/d05/data.js', 'games/negaresh5/d05/data.json',
  'games/negaresh5/d05/film-data.js', 'games/negaresh5/d05/film-lesson.js', 'games/negaresh5/d05/visuals.js',
  ...[...images].map(image => `games/negaresh5/d05/img/${image}`),
  ...film.audioAvailable.map(file => `games/negaresh5/d05/a/${file}`)
]) assert.ok(sw.includes(`'./${rel}',`), `sw.js must precache ${rel}`);
assert.match(sw, /hakim-v1\.5\.\d+/);
assert.ok(sw.includes('d0[3-5]'), 'Negaresh d03–d05 audio must use the cached Range path');
assert.equal((read('sitemap.xml').match(/https:\/\/hakimistan\.ir\/games\/negaresh5-d05\.html/g) || []).length, 1);
for (const rel of ['js/hakim-family.js', 'masir-yadgiri.html']) {
  assert.ok(read(rel).includes("id: 'negaresh5-d05'"), `${rel} must include the D05 passport item`);
  assert.ok(read(rel).includes('hakim.negaresh5.film.v1'));
}
assert.ok(read('masir-yadgiri.html').includes("{ label: '🎬 فیلم تعاملی نگارش: چنار و کدوبُن', href: 'games/negaresh5-d05.html' }"), 'D05 must remain in the Aban calendar');
assert.ok(read('panels/teacher.html').includes('<option value="negaresh5-d05">'));
const shelf = read('farsi.html');
assert.ok(shelf.includes('data-game="negaresh5-d05"'));
assert.ok(shelf.includes('data-total="14"'));
assert.ok(read('games/negaresh5-d05.html').includes('negaresh5/d05/visuals.js'));
assert.ok(read('games/negaresh5/d05/film-lesson.js').includes('OLOOM.lesson({ scenes: SC, games: [] })'));
assert.match(read('README.md'), /۱۳۹ مورد/);
// شمار مهرها با هر محتوای تازه بالا می‌رود؛ قالب «… مهر» می‌ماند تا آزمون شکننده نباشد.
assert.match(read('judges.html'), /[۰-۹]{2,} مهر/);
console.log('PASS: Negaresh lesson 5 source labels, 15 scenes, 14 narrated sections, timed subtitles, audio assets, precache and registration');
