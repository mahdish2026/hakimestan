'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.resolve(__dirname, '..');
const read = relative => fs.readFileSync(path.join(ROOT, relative), 'utf8');
const source = JSON.parse(read('tools/math-film/tarkib95.json'));
const page = read('games/math-film-tarkib95.html');
const animation = read('games/math-film/tarkib95/anim.js');
const build = read('tools/math-film/build.py');
let runtime;
vm.runInNewContext(read('games/math-film/tarkib95/data.js'), {
  MATHFILM: { data: value => { runtime = value; } }
});
assert.ok(runtime, 'runtime data module registers its payload');
runtime = JSON.parse(JSON.stringify(runtime)); // normalize the VM realm before strict structural comparisons

assert.equal(source.id, 'tarkib95');
assert.equal(runtime.id, source.id);
assert.equal(runtime.gameId, 'math-film-tarkib95');
assert.equal(source.scenes.length, 11);
assert.equal(runtime.scenes.length, 11);
assert.equal(source.scenes.flatMap(scene => scene.beats.filter(beat => 's' in beat)).length, 37);
const expectedScenes = source.scenes.map(({ audioBitrateKbps, ...scene }) => scene);
assert.deepEqual(runtime.scenes, expectedScenes, 'generated data matches the authored source, excluding build-only bitrate metadata');
assert.deepEqual(runtime.timeline.map(item => item.id), source.scenes.map(scene => scene.id));

for (const [index, scene] of source.scenes.entries()) {
  const timeline = runtime.timeline[index];
  const speech = scene.beats.filter(beat => 's' in beat);
  assert.equal(timeline.id, scene.id);
  assert.equal(timeline.cues.length, speech.length, `${scene.id}: one cue per spoken beat`);
  assert.equal(timeline.ends.length, speech.length, `${scene.id}: one end per spoken beat`);
  assert.ok(timeline.adur > 0 && timeline.dur >= timeline.adur, `${scene.id}: audio duration is valid`);
  timeline.cues.forEach((cue, beat) => {
    assert.ok(cue >= 0 && cue < timeline.ends[beat] && timeline.ends[beat] <= timeline.adur + 0.02,
      `${scene.id}/${beat}: cue/end fits the audio clip`);
  });
  assert.ok(fs.statSync(path.join(ROOT, 'games/math-film/tarkib95/a', `${scene.id}.mp3`)).size > 1000,
    `${scene.id}: narration file exists`);
  if (scene.img) {
    assert.ok(fs.statSync(path.join(ROOT, 'games/math-film/tarkib95/img', `${scene.img}.jpg`)).size > 1000,
      `${scene.id}: book crop exists`);
  }
}

const spoken = id => source.scenes.find(scene => scene.id === id).beats
  .filter(beat => 's' in beat).map(beat => beat.s).join(' ');
assert.ok(spoken('s03').includes('چهل‌ودو درصدش زمین کشاورزیه'));
assert.ok(spoken('s04').includes('صد هزار ریال هم برای کتاب'));
assert.ok(spoken('s04').includes('بیست درصد'));
assert.ok(spoken('s05').includes('یک میلیون و ششصد هزار ریال'));
assert.ok(spoken('s06').includes('دو میلیون لیتر'));
assert.ok(spoken('s07').includes('نسبت عددها ۳ به ۲'));
assert.ok(spoken('s08').includes('۱۲ درصد'));
assert.ok(spoken('s09').includes('۲۴ درصد'));
assert.doesNotMatch(JSON.stringify(source), /۳۲٪ کشاورزی|۱۶٬۰۰۰ کشاورزی|۱۵۰٬۰۰۰/,
  'the superseded agriculture and Mary values stay out of the source');

for (const label of [
  '۱۶ × ۵۰۰ = ۸٬۰۰۰ جنگل',
  '۴۲ × ۵۰۰ = ۲۱٬۰۰۰ کشاورزی',
  '۱۰۰٬۰۰۰ ÷ ۵٬۰۰۰ = ۲۰٪ کتاب',
  '۱۰۰ − ۶۰ − ۱۰ − ۲۰ = ۱۰٪',
  '۳۰ × ۱۶٬۰۰۰ = ۴۸۰٬۰۰۰ ریال',
  '۳۰ × ۲۷٬۰۰۰ = ۸۱۰٬۰۰۰ ریال',
  'پرداخت: ۱٬۱۲۰٬۰۰۰ ریال',
  'پرداخت: ۱٬۸۹۰٬۰۰۰ ریال',
  '۱۰۰ × ۲۰٬۰۰۰ = ۲٬۰۰۰٬۰۰۰',
  '۶۰۰ : ۴۰۰ = ۳ : ۲',
  '۲۴/۱۰۰',
  '= ۶/۲۵'
]) assert.ok(animation.includes(label), `animation carries corrected visual: ${label}`);
assert.doesNotMatch(animation, /۳۲٪ کشاورزی|۳۲ × ۵۰۰|۱۵۰٬۰۰۰/);
assert.equal(source.scenes.find(scene => scene.id === 's07').audioBitrateKbps, 48,
  'the higher MP3 bitrate for the measured true-peak outlier is kept in build source');
assert.match(build, /sc\.get\('audioBitrateKbps'/);
assert.match(build, /if k != 'audioBitrateKbps'/, 'build-only encoding metadata is stripped from player data');
assert.ok(page.includes(`data-film="tarkib95"`));
assert.ok(page.includes(`MATHFILM.start({ gameId: 'math-film-tarkib95' })`));
assert.ok(page.includes('math-film/tarkib95/data.js'));
assert.ok(page.includes('math-film/tarkib95/anim.js'));

console.log('PASS: Tarkib95 content corrections, arithmetic, source/runtime parity, 11-scene timeline, media assets and regenerated narration setup');
