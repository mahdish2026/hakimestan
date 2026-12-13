// Regression checks for the two chapter-one film question images.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const read = p => fs.readFileSync(p, 'utf8');
for (const id of ['yadavari', 'miliard']) {
  const source = JSON.parse(read(`tools/math-film/${id}.json`));
  const code = read(`games/math-film/${id}/data.js`);
  const runtime = JSON.parse(code.slice(code.indexOf('MATHFILM.data(') + 14, code.lastIndexOf(');')));
  assert.deepEqual(runtime.scenes, source.scenes, `${id}: source and player scene data must agree`);
  for (const scene of runtime.scenes.filter(s => !s.card)) {
    assert.ok(scene.img, `${id}/${scene.id}: book question image`);
    assert.ok(fs.statSync(`games/math-film/${id}/img/${scene.img}.jpg`).size > 1000, `${id}/${scene.id}: image exists`);
  }
  const anim = read(`games/math-film/${id}/anim.js`);
  assert.match(anim, /var next = x\.cues\[1\]/, `${id}: show the question through the first narration and pause`);
  assert.match(anim, /op\(book\.g, ready \? 1 - fade : 0\)/, `${id}: don't cover scene until image loads`);
  assert.doesNotMatch(anim, /pcoT\(txtE\(/, `${id}: do not add text nodes in every frame`);
}
console.log('PASS: chapter-one question images and synchronized book overlays');
