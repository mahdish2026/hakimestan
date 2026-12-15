'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),crypto=require('node:crypto');
let data;vm.runInNewContext(fs.readFileSync('games/math-film/nesbat80-preview/data.js','utf8'),{MATHFILM:{data:v=>data=v}});
const draft=JSON.parse(fs.readFileSync('tools/math-film/chapter3/preview-80-81-manifest.json','utf8'));
assert.equal(data.scenes.length,5);assert.deepEqual(Array.from(data.pages),[80,81]);
for(const [i,scene] of data.scenes.entries()){
 const tl=data.timeline[i],source=draft.scenes[i];assert.equal(scene.id,tl.id);assert.equal(scene.id,source.id);
 assert.equal(scene.beats.length,3);assert.equal(tl.cues.length,2);assert.equal(tl.pauses.length,1);
 assert.ok(tl.ends[0]<tl.pauses[0].t && tl.pauses[0].t<tl.cues[1]);
 assert.ok(tl.ends[1]<=tl.adur && tl.adur<tl.dur);
 assert.deepEqual(JSON.parse(JSON.stringify(tl.subtitles)),source.subtitles);
 for(let beat=0;beat<2;beat++){
  const chunks=tl.subtitles.filter(c=>c.beat===beat),text=scene.beats.filter(b=>b.s)[beat].s;
  assert.ok(chunks.length>1,`${scene.id}: subtitles should be readable chunks`);
  assert.equal(chunks.map(c=>c.s).join('').replace(/\s+/g,''),text.replace(/\s+/g,''));
  for(const sub of chunks) assert.ok(sub.s.length<=100 && sub.t>=tl.cues[beat] && sub.t<=tl.ends[beat]);
 }
 assert.ok(tl.subtitles.every((c,i)=>!i||c.t>tl.subtitles[i-1].t));

 assert.equal(scene.steps.length,4);assert.equal(scene.needles.length,4);
 for(const n of scene.needles){
  assert.ok(scene.beats[2].s.includes(n),`${scene.id} missing ${n}`);
  const fraction=scene.motionTimes['1'][n];assert.ok(Number.isFinite(fraction)&&fraction>=0&&fraction<=1,`${scene.id}: missing timing for ${n}`);
 }
 const hash=crypto.createHash('sha256').update(fs.readFileSync(`games/math-film/${data.id}/a/${scene.id}.mp3`)).digest('hex');
 assert.equal(hash,source.motionAudioSha256,`${scene.id}: audio changed; recheck timings`);
 for(const clip of source.clips)assert.ok(fs.statSync(`tools/math-film/chapter3/audio/${clip}.mp3`).size>1000);
 assert.ok(fs.statSync(`games/math-film/nesbat80-preview/a/${scene.id}.mp3`).size>1000);
 assert.ok(fs.existsSync(`games/math-film/nesbat80-preview/img/p${scene.page}.jpg`));
}
assert.ok(fs.readFileSync('tools/math-film/chapter3/preview-80-81/index.html','utf8').includes('noindex,nofollow'));
assert.ok(!fs.readFileSync('math-learning.html','utf8').includes('nesbat80-preview'));
assert.ok(data.scenes[2].steps[2].includes('۱۲'));assert.ok(data.scenes[4].steps[1].includes('۲۵'));
console.log('PASS: five unlisted p80–81 draft scenes, prompts, media and timing');

assert.ok(fs.statSync('games/math-film/nesbat80-preview/img/p81-shapes.jpg').size>1000);
