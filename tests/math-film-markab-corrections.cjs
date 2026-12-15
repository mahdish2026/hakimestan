'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
let film;
vm.runInNewContext(fs.readFileSync('games/math-film/markab/data.js','utf8'), {MATHFILM:{data:x=>film=x}});
const source = JSON.parse(fs.readFileSync('tools/math-film/markab.json','utf8'));
for (const [id, beat, phrase] of [
  ['s02',3,'سه ششم'],
  ['s02',4,'پنج‌ششم کیلومتر'],
  ['s03',3,'هشت دوازدهم'],
  ['s03',4,'هفده دوازدهم'],
  ['s03',5,'یک واحد کامل و پنج دوازدهم'],
  ['s03',6,'صورت کسر هفده دوازدهم'],
  ['s04',1,'بر هر دو مخرج بخش‌پذیر'],
  ['s04',5,'کوچک‌ترین مخرج مشترک'],
  ['s04',6,'یازده سی‌ام'],
  ['s04',7,'نوزده پانزدهم'],
  ['s06',5,'دو و پنج‌چهارم'],
]) {
  const scene=film.scenes.find(s=>s.id===id), original=source.scenes.find(s=>s.id===id);
  const timeline=film.timeline.find(s=>s.id===id);
  assert.ok(scene.beats[beat].s.includes(phrase),`${id}: corrected explanation`);
  assert.equal(scene.beats[beat].s,original.beats[beat].s,`${id}: source matches published data`);
  const spoken=scene.beats.filter(b=>b.s);
  assert.equal(timeline.cues.length,spoken.length);
  assert.equal(timeline.ends.length,spoken.length);
  for (let i=0;i<spoken.length;i++) {
    assert.ok(timeline.cues[i]<timeline.ends[i]);
    if(i) assert.ok(timeline.cues[i]>=timeline.ends[i-1]);
  }
  assert.ok(timeline.ends.at(-1)<=timeline.adur+.05);
}
assert.ok(!film.scenes.find(s=>s.id==='s02').beats[4].s.includes('پنجم کیلومتر'));
assert.ok(!film.scenes.find(s=>s.id==='s06').beats[5].s.includes('یک و یک‌چهارم منهای دو و سه‌چهارم'));
console.log('PASS: corrected markab narration text and timelines');
