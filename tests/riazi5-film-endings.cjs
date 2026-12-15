// Structural/timing regression: does not replace listening to the narration.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
for (const [n, scene] of [[86,'s10'],[88,'s8'],[90,'s15']]) {
  let d;
  vm.runInNewContext(fs.readFileSync(`games/riazi5/d${n}/data.js`,'utf8'), {OLOOM:{data:x=>d=x}});
  const s=d.scenes.find(x=>x.id===scene), t=d.timeline.scenes.find(x=>x.id===scene);
  assert.match(s.text.at(-1), /ایستگاه پایان فصل/);
  assert.doesNotMatch(s.text.at(-1), /بعد در برنامه/);
  assert.equal(t.cues.length, s.text.length);
  assert.equal(t.ends.length, t.cues.length);
  assert.ok(t.ends.at(-1) > t.cues.at(-1));
  assert.ok(t.dur > t.ends.at(-1));
  assert.ok(Math.abs(t.adur + d.timeline.lead - t.ends.at(-1)) < 0.05);
  assert.ok(fs.statSync(`games/riazi5/d${n}/a/${scene}.mp3`).size > 10000);
}
console.log('PASS: corrected chapter-three ending scripts and timing');
