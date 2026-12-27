// Lesson films for social studies use the shared math-film player and must be fully wired.
'use strict';
const assert = require('node:assert/strict'), fs = require('node:fs'), vm = require('node:vm'), path = require('node:path');
const root = path.resolve(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const exists = f => fs.existsSync(path.join(root, f));
const sw = read('sw.js'), teacher = read('panels/teacher.html');
const ctx = {self:{registration:{scope:'https://example.org/'},addEventListener(){}}, URL, Request, Response, console, setTimeout, clearTimeout, Map, caches:{}, fetch:async()=>new Response('')};
vm.createContext(ctx);vm.runInContext(sw,ctx);
for (const file of fs.readdirSync(path.join(root,'tools/motaleat-film')).filter(f=>f.endsWith('.json'))) {
  const L = JSON.parse(read('tools/motaleat-film/'+file)), id=L.id, gid=L.gameId, page='games/'+gid+'.html', total={ertebat:20,ehsasat:25,hamdeli:9,goruh:21,jamiyat:17,ab:20,sanat:18,rah:14,rahn:15,hokumat:11,qova:11,hamsaye1:20,harkat:19,navahi:17,hajj:18,madine:18,karbala:18,jamee:18,iranian:9,vozara:7,moghul:8}[id];
  assert.ok(total, 'add an explicit expected question count for '+id);
  assert.equal(gid,'motaleat-film-'+id); const html=read(page);
  for(const x of ['riazi5/engine.css','math-film/engine.css','math-film/engine.js','hakim-companion.js','hakim-visit.js','../motaleat.html',`math-film/${id}/data.js`]) assert.ok(html.includes(x),x);
  if(L.anim){
    assert.ok(html.includes('math-film/anim-kit.js'),'shared animation kit is loaded');
    assert.ok(html.includes(`math-film/${id}/anim.js`),'lesson animation module is loaded');
    const anim=read(`games/math-film/${id}/anim.js`);
    for(const name of new Set(L.scenes.map(s=>s.an).filter(Boolean)))assert.ok(anim.includes('A.'+name+' ='),'missing scene animation '+name);
  }
  assert.ok(html.includes(`hakimistan.ir/${page}`));assert.ok(html.includes('آموزگار: مهدی شریفیان | دبستان حکمت، گنبدکاووس • سال تحصیلی ۱۴۰۵–۱۴۰۶'));
  const data=read(`games/math-film/${id}/data.js`);const D=JSON.parse(data.slice(data.indexOf('MATHFILM.data(')+14,data.lastIndexOf(');')));
  assert.deepEqual(D.scenes,L.scenes);assert.equal(D.subject,L.subject);assert.deepEqual(D.timeline.map(s=>s.id),L.scenes.map(s=>s.id));
  assert.equal(L.scenes.filter(s=>!s.card).length,total);assert.ok(L.scenes[0].card && L.scenes.at(-1).card);assert.match(L.scenes.at(-1).beats.filter(b=>b.s).map(b=>b.s).join(' '),/خسته نباشی!.*آموزگارت، مهدی شریفیان/);
  assert.doesNotMatch(JSON.stringify(L),/آفرین|درست گفتی|پله‌پله|بازی بعد|آزمون بعد/);
  for(const s of L.scenes){
    if(s.art){assert.match(s.art.file,/^[a-z0-9-]+$/);const art=`games/math-film/${id}/art/${s.art.file}.jpg`;assert.ok(exists(art),art);assert.ok(sw.includes(`'./${art}'`),art+' must be available offline');}
    assert.ok(exists(`games/math-film/${id}/a/${s.id}.mp3`));assert.ok(ctx.isPhase5Audio(new URL(`https://example.org/games/math-film/${id}/a/${s.id}.mp3`)));
    if(id==='jamiyat')assert.ok(sw.includes(`'./games/math-film/${id}/a/${s.id}.mp3'`),`${id}/${s.id}.mp3 is prefetched for offline playback`);
    assert.ok(s.beats.some(b=>b.s)); if(!s.card){assert.ok(s.img&&exists(`games/math-film/${id}/img/${s.img}.jpg`));const pi=s.beats.findIndex(b=>b.pause);assert.ok(pi>0&&s.beats.slice(pi+1).some(b=>b.s&&(b.b||b.a)));}
  }
  for(const f of [page,`games/math-film/${id}/data.js`,'js/motaleat-film-shelf.js']) assert.ok(sw.includes(`'./${f}'`));
  for(const f of fs.readdirSync(path.join(root,`games/math-film/${id}/img`)))assert.ok(sw.includes(`'./games/math-film/${id}/img/${f}'`));
  assert.ok(read('sitemap.xml').includes(`https://hakimistan.ir/${page}`));
  for(const x of [`'${gid}':'`,`<option value="${gid}">`,`'${page}':'`])assert.ok(teacher.includes(x),x);
  for(const f of ['js/hakim-family.js','masir-yadgiri.html'])for(const x of [gid,`film: '${id}'`,"'hakim.mathfilm.v1'"])assert.ok(read(f).includes(x),f+' '+x);
  assert.ok(read('masir-yadgiri.html').includes(`href: '${page}' }`));
  for(const f of ['motaleat.html','judges.html','README.md'])assert.ok(read(f).includes(page),f);
  assert.ok(!read('videos.html').includes(page)&&!read('videos.html').includes('sec-motaleat'),'videos.html is only for real video files, not lesson programs');
  assert.ok(read('motaleat.html').includes(`data-film="${id}" data-total="${total}"`));assert.ok(read('AGENTS.md').includes(`\`${id}\``));
}
console.log('PASS: social lesson film source, player, questions, narration, crops and all site wiring');
