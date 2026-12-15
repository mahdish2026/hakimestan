/* Public-player regression only; this is not a human AV review. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),pup=require('puppeteer-core');let data;
vm.runInNewContext(fs.readFileSync('games/riazi5/d90/data.js','utf8'),{OLOOM:{data:x=>data=x}});
(async()=>{const mod=process.env.CHROME_PATH?null:require('@sparticuz/chromium');const base=process.env.BASE_URL||'http://localhost:8000/';const b=await pup.launch({executablePath:process.env.CHROME_PATH||await(mod.default||mod).executablePath(),args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
try{const p=await b.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.setViewport({width:390,height:844});await p.setBypassServiceWorker(true);await p.setRequestInterception(true);p.on('request',r=>new URL(r.url()).origin===new URL(base).origin?r.continue():r.abort());
 await p.evaluateOnNewDocument(()=>{localStorage.removeItem('hakim.riazi5.v1');localStorage.setItem('hakimestan_student_name','آزمایش');window.__audios=[];const A=window.Audio;window.Audio=function(...args){const a=new A(...args);window.__audios.push(a);return a};window.Audio.prototype=A.prototype});
 await p.goto(new URL('games/riazi5-p90.html',base).href,{waitUntil:'domcontentloaded'});await p.waitForSelector('#olCvPlay');await p.click('#olCvPlay');
 const index=data.scenes.findIndex(s=>s.id==='s11'),timeline=data.timeline,tl=timeline.scenes.find(s=>s.id==='s11'),offset=timeline.scenes.slice(0,index).reduce((n,s)=>n+s.dur,0),duration=timeline.scenes.reduce((n,s)=>n+s.dur,0);assert.ok(index>=0&&tl&&tl.pauses.length);
 await p.$$eval('#olScenes button',(els,i)=>els[i].click(),index);await p.waitForFunction(()=>window.__audios.some(a=>a.src.includes('/d90/a/s11.mp3')&&a.readyState>=3&&!a.paused),{timeout:15000});
 /* Seek through the visible player control far enough ahead of the pause cue
    for the audio element's seek/buffer transition to settle on slower devices. */
 const frac=(offset+tl.pauses[0].s-8)/duration;await p.$eval('#olBar',(bar,f)=>{const r=bar.getBoundingClientRect();bar.dispatchEvent(new MouseEvent('click',{bubbles:true,clientX:r.right-f*r.width,clientY:r.top+r.height/2}))},frac);
 await p.waitForFunction(()=>document.querySelector('#olWait')?.classList.contains('on'),{timeout:10000});
 assert.equal(await p.$eval('#olWaitQ',x=>x.textContent),'از نود به صد و بیست چطور برسیم؟');assert.ok(await p.evaluate(()=>window.__audios.find(a=>a.src.includes('/d90/a/s11.mp3')).paused));
 await p.click('#olGo');await p.waitForFunction(()=>!document.querySelector('#olWait').classList.contains('on'),{timeout:5000});
 await p.waitForFunction(()=>document.querySelector('#olSub')?.textContent.includes('ضریب چهار سوم'),{timeout:10000});
 assert.match(await p.$eval('#olSub',x=>x.textContent),/ضریب چهار سوم/);assert.deepEqual(errors,[]);console.log('PASS: p92 public player loads corrected audio, pauses/resumes at the question, and shows the corrected four-thirds subtitle (not human AV review)');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
