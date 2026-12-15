// Draft asset integrity only. This does not certify coverage or narration quality.
'use strict';
const assert=require('node:assert/strict'),crypto=require('node:crypto'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const dir=path.join('tools','math-film','chapter2');
const data=JSON.parse(fs.readFileSync(path.join(dir,'narration-draft.json'),'utf8'));
assert.equal(data.status,'draft-not-reviewed');
assert.equal(data.clips.length,37);
assert.deepEqual([...new Set(data.clips.map(c=>c.page))],[40,41,42,43,44,45]);
assert.equal(data.clips.filter(c=>c.pause_after).length,17);
for(const clip of data.clips){
 assert.ok(clip.text.length>30 && /^[a-z0-9-]+$/.test(clip.id));
 const f=path.join(dir,'audio',clip.id+'.mp3');
 assert.ok(fs.statSync(f).size>1000, `missing narration ${f}`);
}
let film;vm.runInNewContext(fs.readFileSync('games/math-film/kasr40-preview/data.js','utf8'),{MATHFILM:{data:d=>film=d}});
assert.equal(film.id,'kasr40-preview');assert.equal(film.scenes.length,19);
const anchors=JSON.parse(fs.readFileSync(path.join(dir,'motion-times.json'),'utf8'));
let anchorCount=0;
for(const scene of film.scenes){
 assert.ok(fs.statSync(path.join('games/math-film/kasr40-preview/a',`${scene.id}.mp3`)).size>1000);
 assert.ok(anchors[scene.id]&&anchors[scene.id].source_sha256);
 assert.equal(JSON.stringify(scene.motionTimes),JSON.stringify(anchors[scene.id].motionTimes));
 const beats=scene.beats.filter(b=>b.s).map(b=>b.s);
 for(const [k,map] of Object.entries(anchors[scene.id].motionTimes)){
  for(const [needle,frac] of Object.entries(map)){
   assert.ok(beats[Number(k)].includes(needle),`${scene.id}: missing needle ${needle}`);
   assert.ok(frac>=0&&frac<=1,`${scene.id}: fraction range`);
   anchorCount++;
  }
 }
}
// Page 42 exercise 3: each of the six open-ended boxes has an explicit valid example.
const class42=film.scenes.find(s=>s.id==='s06').beats.filter(b=>b.s)[1].s;
for(const phrase of ['پنج چهارم','هفت پنجم','سه دوم','شش پنجم','هشت هفتم','چهار سوم']) assert.ok(class42.includes(phrase),`missing example ${phrase}`);
for(const [numerator,denominator] of [[5,4],[7,5],[3,2],[6,5],[8,7],[4,3]]) assert.ok(denominator>0&&numerator>denominator);
assert.equal(anchorCount,218);
assert.ok(fs.readFileSync(path.join(dir,'preview','index.html'),'utf8').includes('noindex,nofollow'));
for(const pub of ['math-learning.html','sitemap.xml','sw.js'])assert.ok(!fs.readFileSync(pub,'utf8').includes('kasr40-preview'),pub);
console.log('PASS: 218 ASR-estimated motion anchors match narration assets (not human sync review)');

const subs=JSON.parse(fs.readFileSync(path.join(dir,'subtitles.json'),'utf8'));let subtitleCount=0;
for(const [i,scene] of film.scenes.entries()){
 const tl=film.timeline[i],rows=subs[scene.id].cues,beats=scene.beats.filter(b=>b.s).map(b=>b.s);
 assert.equal(subs[scene.id].source_sha256,anchors[scene.id].source_sha256);
 assert.equal(JSON.stringify(tl.subtitles),JSON.stringify(rows));
 for(let k=0;k<beats.length;k++){
  const segments=rows.filter(r=>r.beat===k);assert.ok(segments.length);
  assert.equal(segments.map(r=>r.s).join('').replace(/\s+/g,''),beats[k].replace(/\s+/g,''),`${scene.id}: subtitle must preserve the complete text`);
  for(const r of segments){assert.ok(r.s.length<=115&&r.t>=tl.cues[k]&&r.t<=tl.ends[k]);subtitleCount++;}
 }
 assert.ok(rows.every((r,i)=>i===0||r.t>rows[i-1].t));
}
assert.equal(subtitleCount,335);
console.log('PASS: 335 short approximate subtitle cues cover all draft narration');

// Verify Chapter 2 Lesson 2 Part 2 unlisted preview (jam51-preview, p51-52).
const jamDir=path.join(dir,'jam51');
const jamManifest=JSON.parse(fs.readFileSync(path.join(jamDir,'narration-draft.json'),'utf8'));
const jamAnchors=JSON.parse(fs.readFileSync(path.join(jamDir,'motion-times.json'),'utf8'));
const jamSubs=JSON.parse(fs.readFileSync(path.join(jamDir,'subtitles.json'),'utf8'));
assert.equal(jamManifest.clips.length,18);
for(const clip of jamManifest.clips)assert.ok(fs.statSync(path.join(jamDir,'audio',`${clip.id}.mp3`)).size>1000,clip.id);
let jamData;vm.runInNewContext(fs.readFileSync('games/math-film/jam51-preview/data.js','utf8'),{MATHFILM:{data:d=>jamData=d}});
assert.equal(jamData.id,'jam51-preview');assert.equal(jamData.scenes.length,10);
let jamAnchorCount=0,jamSubCount=0;
for(const [i,sc] of jamData.scenes.entries()){
 const tl=jamData.timeline[i],rows=jamSubs[sc.id].cues,beats=sc.beats.filter(b=>b.s).map(b=>b.s);
 assert.ok(fs.statSync(path.join('games/math-film/jam51-preview/a',`${sc.id}.mp3`)).size>1000,sc.id);
 assert.equal(jamSubs[sc.id].source_sha256,jamAnchors[sc.id].source_sha256);
 for(const [k,map] of Object.entries(jamAnchors[sc.id].motionTimes)){
  for(const [needle,frac] of Object.entries(map)){
   assert.ok(beats[Number(k)].includes(needle),`${sc.id}: missing needle ${needle}`);
   assert.ok(frac>=0&&frac<=1,`${sc.id}: fraction range`);
   jamAnchorCount++;
  }
 }
 for(let k=0;k<beats.length;k++){
  const segs=rows.filter(r=>r.beat===k);assert.ok(segs.length);
  assert.equal(segs.map(r=>r.s).join('').replace(/\s+/g,''),beats[k].replace(/\s+/g,''),`${sc.id}: subtitle complete`);
  for(const r of segs){assert.ok(r.s.length<=115&&r.t>=tl.cues[k]&&r.t<=tl.ends[k]);jamSubCount++;}
 }
 assert.ok(rows.every((r,idx)=>idx===0||r.t>rows[idx-1].t));
}
assert.equal(jamAnchorCount,110);assert.equal(jamSubCount,209);
assert.ok(fs.readFileSync(path.join(jamDir,'preview','index.html'),'utf8').includes('noindex,nofollow'));
for(const pub of ['math-learning.html','sitemap.xml','sw.js'])assert.ok(!fs.readFileSync(pub,'utf8').includes('jam51-preview'),pub);
console.log('PASS: jam51-preview (10 scenes, p51-52): 18 audio clips, 110 ASR anchors, 209 short subtitles, unlisted noindex');

// Verify Chapter 2 Lesson 3 unlisted preview (zarb53-preview, p53-55 so far).
const zDir=path.join(dir,'zarb53');
const zManifest=JSON.parse(fs.readFileSync(path.join(zDir,'narration-draft.json'),'utf8'));
const zAnchors=JSON.parse(fs.readFileSync(path.join(zDir,'motion-times.json'),'utf8'));
const zSubs=JSON.parse(fs.readFileSync(path.join(zDir,'subtitles.json'),'utf8'));
assert.equal(zManifest.clips.length,20);
for(const clip of zManifest.clips)assert.ok(fs.statSync(path.join(zDir,'audio',`${clip.id}.mp3`)).size>1000,clip.id);
let zData;vm.runInNewContext(fs.readFileSync('games/math-film/zarb53-preview/data.js','utf8'),{MATHFILM:{data:d=>zData=d}});
assert.equal(zData.id,'zarb53-preview');assert.equal(zData.scenes.length,11);
let zAnchorCount=0,zSubCount=0;
for(const [i,sc] of zData.scenes.entries()){
 const tl=zData.timeline[i],rows=zSubs[sc.id].cues,beats=sc.beats.filter(b=>b.s).map(b=>b.s);
 assert.ok(fs.statSync(path.join('games/math-film/zarb53-preview/a',`${sc.id}.mp3`)).size>1000,sc.id);
 assert.equal(zSubs[sc.id].source_sha256,zAnchors[sc.id].source_sha256);
 for(const [k,map] of Object.entries(zAnchors[sc.id].motionTimes)){
  for(const [needle,frac] of Object.entries(map)){
   assert.ok(beats[Number(k)].includes(needle),`${sc.id}: missing needle ${needle}`);
   assert.ok(frac>=0&&frac<=1,`${sc.id}: fraction range`);
   zAnchorCount++;
  }
 }
 for(let k=0;k<beats.length;k++){
  const segs=rows.filter(r=>r.beat===k);assert.ok(segs.length);
  assert.equal(segs.map(r=>r.s).join('').replace(/\s+/g,''),beats[k].replace(/\s+/g,''),`${sc.id}: subtitle complete`);
  for(const r of segs){assert.ok(r.s.length<=115&&r.t>=tl.cues[k]&&r.t<=tl.ends[k]);zSubCount++;}
 }
 assert.ok(rows.every((r,idx)=>idx===0||r.t>rows[idx-1].t));
}
const z55=zData.scenes.find(s=>s.id==='s04').beats.filter(b=>b.s)[1].s;
assert.ok(z55.includes('داده‌های مسئله')&&z55.includes('فقط یک مثال'));
assert.ok(!z55.includes('خطای چاپی شناخته‌شده'), 'unsupported claim about book errata');
assert.equal(zAnchorCount,98);assert.equal(zSubCount,196);
assert.ok(fs.readFileSync(path.join(zDir,'preview','index.html'),'utf8').includes('noindex,nofollow'));
for(const pub of ['math-learning.html','sitemap.xml','sw.js'])assert.ok(!fs.readFileSync(pub,'utf8').includes('zarb53-preview'),pub);
console.log('PASS: zarb53-preview (11 scenes, p53-58): 20 audio clips, 98 ASR anchors, 196 short subtitles, unlisted noindex');

// Verify Chapter 2 Lesson 4 unlisted preview (taqsim59-preview, full p59-65).
const tDir=path.join(dir,'taqsim59');
const tManifest=JSON.parse(fs.readFileSync(path.join(tDir,'narration-draft.json'),'utf8'));
const tAnchors=JSON.parse(fs.readFileSync(path.join(tDir,'motion-times.json'),'utf8'));
const tSubs=JSON.parse(fs.readFileSync(path.join(tDir,'subtitles.json'),'utf8'));
assert.equal(tManifest.clips.length,18);
for(const clip of tManifest.clips)assert.ok(fs.statSync(path.join(tDir,'audio',`${clip.id}.mp3`)).size>1000,clip.id);
let tData;vm.runInNewContext(fs.readFileSync('games/math-film/taqsim59-preview/data.js','utf8'),{MATHFILM:{data:d=>tData=d}});
assert.equal(tData.id,'taqsim59-preview');assert.equal(tData.scenes.length,10);
let tAnchorCount=0,tSubCount=0;
for(const [i,sc] of tData.scenes.entries()){
 const tl=tData.timeline[i],rows=tSubs[sc.id].cues,beats=sc.beats.filter(b=>b.s).map(b=>b.s);
 assert.ok(fs.statSync(path.join('games/math-film/taqsim59-preview/a',`${sc.id}.mp3`)).size>1000,sc.id);
 assert.equal(tSubs[sc.id].source_sha256,tAnchors[sc.id].source_sha256);
 for(const [k,map] of Object.entries(tAnchors[sc.id].motionTimes)){
  for(const [needle,frac] of Object.entries(map)){
   assert.ok(beats[Number(k)].includes(needle),`${sc.id}: missing needle ${needle}`);
   assert.ok(frac>=0&&frac<=1,`${sc.id}: fraction range`);
   tAnchorCount++;
  }
 }
 for(let k=0;k<beats.length;k++){
  const segs=rows.filter(r=>r.beat===k);assert.ok(segs.length);
  assert.equal(segs.map(r=>r.s).join('').replace(/\s+/g,''),beats[k].replace(/\s+/g,''),`${sc.id}: subtitle complete`);
  for(const r of segs){assert.ok(r.s.length<=115&&r.t>=tl.cues[k]&&r.t<=tl.ends[k]);tSubCount++;}
 }
 assert.ok(rows.every((r,idx)=>idx===0||r.t>rows[idx-1].t));
}
const divisionSummary=tData.scenes.find(s=>s.id==='s09').beats.find(b=>b.s).s;
assert.ok(divisionSummary.includes('تقسیم بر صفر تعریف نشده'));
assert.ok(divisionSummary.includes('تقسیم بر یک مقدار را عوض نمی‌کند'));
assert.ok(divisionSummary.includes('مقدار مثبت')&&divisionSummary.includes('بزرگ‌تر از یک'));
assert.equal(tAnchorCount,85);assert.equal(tSubCount,186);
assert.ok(fs.readFileSync(path.join(tDir,'preview','index.html'),'utf8').includes('noindex,nofollow'));
for(const pub of ['math-learning.html','sitemap.xml','sw.js'])assert.ok(!fs.readFileSync(pub,'utf8').includes('taqsim59-preview'),pub);
console.log('PASS: taqsim59-preview (10 scenes, p59-65): 18 audio clips, 85 ASR anchors, 186 short subtitles, unlisted noindex');

// Verify Chapter 2 Lesson 5 unlisted preview (makhlut66-preview, full p66-71).
const mDir=path.join(dir,'makhlut66');
const mManifest=JSON.parse(fs.readFileSync(path.join(mDir,'narration-draft.json'),'utf8'));
const mAnchors=JSON.parse(fs.readFileSync(path.join(mDir,'motion-times.json'),'utf8'));
const mSubs=JSON.parse(fs.readFileSync(path.join(mDir,'subtitles.json'),'utf8'));
assert.equal(mManifest.clips.length,18);
for(const clip of mManifest.clips)assert.ok(fs.statSync(path.join(mDir,'audio',`${clip.id}.mp3`)).size>1000,clip.id);
let mData;vm.runInNewContext(fs.readFileSync('games/math-film/makhlut66-preview/data.js','utf8'),{MATHFILM:{data:d=>mData=d}});
assert.equal(mData.id,'makhlut66-preview');assert.equal(mData.scenes.length,10);
let mAnchorCount=0,mSubCount=0;
for(const [i,sc] of mData.scenes.entries()){
 const tl=mData.timeline[i],rows=mSubs[sc.id].cues,beats=sc.beats.filter(b=>b.s).map(b=>b.s);
 assert.ok(fs.statSync(path.join('games/math-film/makhlut66-preview/a',`${sc.id}.mp3`)).size>1000,sc.id);
 assert.equal(mSubs[sc.id].source_sha256,mAnchors[sc.id].source_sha256);
 for(const [k,map] of Object.entries(mAnchors[sc.id].motionTimes)){
  for(const [needle,frac] of Object.entries(map)){
   assert.ok(beats[Number(k)].includes(needle),`${sc.id}: missing needle ${needle}`);
   assert.ok(frac>=0&&frac<=1,`${sc.id}: fraction range`);
   mAnchorCount++;
  }
 }
 for(let k=0;k<beats.length;k++){
  const segs=rows.filter(r=>r.beat===k);assert.ok(segs.length);
  assert.equal(segs.map(r=>r.s).join('').replace(/\s+/g,''),beats[k].replace(/\s+/g,''),`${sc.id}: subtitle complete`);
  for(const r of segs){assert.ok(r.s.length<=115&&r.t>=tl.cues[k]&&r.t<=tl.ends[k]);mSubCount++;}
 }
 assert.ok(rows.every((r,idx)=>idx===0||r.t>rows[idx-1].t));
}
const p66=mData.scenes.find(s=>s.id==='s01').beats.filter(b=>b.s)[1].s;
assert.ok(p66.includes('طولِ سه و یک چهارم متر را به سه بخشِ یک‌متری و یک بخشِ یک‌چهارم‌متری تقسیم کرده'));
assert.ok(p66.includes('عرضِ دو و یک دوم متر را به دو بخشِ یک‌متری و یک بخشِ نیم‌متری تقسیم کرده'));
assert.ok(p66.includes('پس چهار نوع ناحیه داریم'));
assert.ok(!p66.includes('سه تا یک و یک چهارم'),'avoid ambiguous length decomposition');
const p71=mData.scenes.find(s=>s.id==='s08').beats.filter(b=>b.s)[1].s;
assert.ok(p71.includes('دو یکم برابر دو است و یک و نیم واحد از نیم فاصله دارد'));
assert.ok(p71.includes('هفت هشتم هم سه هشتم از نیم فاصله دارد'));
assert.equal(mAnchorCount,93);assert.equal(mSubCount,222);
assert.ok(fs.readFileSync(path.join(mDir,'preview','index.html'),'utf8').includes('noindex,nofollow'));
for(const pub of ['math-learning.html','sitemap.xml','sw.js'])assert.ok(!fs.readFileSync(pub,'utf8').includes('makhlut66-preview'),pub);
console.log('PASS: makhlut66-preview (10 scenes, p66-71): 18 audio clips, 93 ASR anchors, 222 short subtitles, unlisted noindex');

// Verify Chapter 2 Review & Puzzle unlisted preview (morur2-preview, full p72-76).
const rDir=path.join(dir,'morur2');
const rManifest=JSON.parse(fs.readFileSync(path.join(rDir,'narration-draft.json'),'utf8'));
const rAnchors=JSON.parse(fs.readFileSync(path.join(rDir,'motion-times.json'),'utf8'));
const rSubs=JSON.parse(fs.readFileSync(path.join(rDir,'subtitles.json'),'utf8'));
assert.equal(rManifest.clips.length,16);
for(const clip of rManifest.clips)assert.ok(fs.statSync(path.join(rDir,'audio',`${clip.id}.mp3`)).size>1000,clip.id);
let rData;vm.runInNewContext(fs.readFileSync('games/math-film/morur2-preview/data.js','utf8'),{MATHFILM:{data:d=>rData=d}});
assert.equal(rData.id,'morur2-preview');assert.equal(rData.scenes.length,9);
let rAnchorCount=0,rSubCount=0;
for(const [i,sc] of rData.scenes.entries()){
 const tl=rData.timeline[i],rows=rSubs[sc.id].cues,beats=sc.beats.filter(b=>b.s).map(b=>b.s);
 assert.ok(fs.statSync(path.join('games/math-film/morur2-preview/a',`${sc.id}.mp3`)).size>1000,sc.id);
 assert.equal(rSubs[sc.id].source_sha256,rAnchors[sc.id].source_sha256);
 for(const [k,map] of Object.entries(rAnchors[sc.id].motionTimes)){
  for(const [needle,frac] of Object.entries(map)){
   assert.ok(beats[Number(k)].includes(needle),`${sc.id}: missing needle ${needle}`);
   assert.ok(frac>=0&&frac<=1,`${sc.id}: fraction range`);
   rAnchorCount++;
  }
 }
 for(let k=0;k<beats.length;k++){
  const segs=rows.filter(r=>r.beat===k);assert.ok(segs.length);
  assert.equal(segs.map(r=>r.s).join('').replace(/\s+/g,''),beats[k].replace(/\s+/g,''),`${sc.id}: subtitle complete`);
  for(const r of segs){assert.ok(r.s.length<=115&&r.t>=tl.cues[k]&&r.t<=tl.ends[k]);rSubCount++;}
 }
 assert.ok(rows.every((r,idx)=>idx===0||r.t>rows[idx-1].t));
}
const p75=rData.scenes.find(s=>s.id==='s07').beats.filter(b=>b.s)[1].s;
assert.ok(p75.includes('هزار و سیصد و نود و سه')&&p75.includes('سه پنجم')&&p75.includes('بهنام محمدی'));
assert.equal(rAnchorCount,72);assert.equal(rSubCount,208);
assert.ok(fs.readFileSync(path.join(rDir,'preview','index.html'),'utf8').includes('noindex,nofollow'));
for(const pub of ['math-learning.html','sitemap.xml','sw.js'])assert.ok(!fs.readFileSync(pub,'utf8').includes('morur2-preview'),pub);
console.log('PASS: morur2-preview (9 scenes, p72-76): 16 audio clips, 72 ASR anchors, 208 short subtitles, unlisted noindex');
