/* Draft integrity, not human review or release. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto'),vm=require('node:vm');
const root='tools/math-film/reading-pages',manifest=JSON.parse(fs.readFileSync(`${root}/manifest.json`)),alignment=JSON.parse(fs.readFileSync(`${root}/alignment.json`));
assert.deepEqual(manifest.map(x=>x.page),[38,102,156]);
for(const m of manifest){
 let d;vm.runInNewContext(fs.readFileSync(`games/math-film/${m.id}/data.js`,'utf8'),{MATHFILM:{data:x=>d=x}});
 const s=d.scenes[0],t=d.timeline[0],a=alignment[m.id];assert.equal(s.page,m.page);assert.equal(d.scenes.length,1);
 assert.equal(s.beats[0].s,m.intro);assert.equal(s.beats[2].s,m.solve);assert.equal(t.pauses.length,1);assert.ok(t.ends[0]<t.pauses[0].t&&t.pauses[0].t<t.cues[1]);
 assert.equal(a.source_sha256,crypto.createHash('sha256').update(fs.readFileSync(`${root}/audio/p${m.page}-intro.mp3`)).update(fs.readFileSync(`${root}/audio/p${m.page}-solve.mp3`)).digest('hex'));
 for(const n of m.needles){assert.ok(m.solve.includes(n));assert.ok(s.motionTimes['1'][n]>=0&&s.motionTimes['1'][n]<=1)}
 for(let b=0;b<2;b++){const rows=t.subtitles.filter(x=>x.beat===b);assert.equal(rows.map(x=>x.s).join('').replace(/\s+/g,''),[m.intro,m.solve][b].replace(/\s+/g,''));for(const r of rows)assert.ok(r.s.length<=100&&r.t>=t.cues[b]&&r.t<=t.ends[b])}
 assert.ok(t.subtitles.every((x,i)=>!i||x.t>t.subtitles[i-1].t));assert.ok(fs.statSync(`games/math-film/${m.id}/a/s01.mp3`).size>1000);assert.ok(fs.statSync(`games/math-film/${m.id}/img/p${m.page}.jpg`).size>1000);
 assert.ok(fs.readFileSync(`${root}/${m.page}/preview/index.html`,'utf8').includes('noindex,nofollow'));for(const f of ['math-learning.html','sitemap.xml','sw.js'])assert.ok(!fs.readFileSync(f,'utf8').includes(m.id));
}
console.log('PASS: 3 unlisted reading previews: complete text, media, pause, ASR-estimated motion and subtitle timings (not human AV review)');
