// Exercise the actual audio player, all spoken question pauses and resume.
'use strict';
const assert=require('node:assert/strict'),puppeteer=require('puppeteer-core');
const base=process.env.BASE_URL||'http://localhost:8000/';
(async()=>{
 const b=await puppeteer.launch({executablePath:process.env.CHROME_PATH,args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
 try{
  for(const nn of ['01','02']){
   const p=await b.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));
   await p.setBypassServiceWorker(true);
   await p.setRequestInterception(true);p.on('request',r=>{if(r.url().startsWith(base)||r.url().startsWith('data:')||r.url().startsWith('blob:'))r.continue();else r.abort()});
   await p.evaluateOnNewDocument(()=>{
    localStorage.setItem('hakimestan_student_name','دانش آموز آزمایشی');localStorage.setItem('hk_no_stats','1');
    const Native=window.Audio;window.__audios=[];window.Audio=function(...args){const audio=new Native(...args);window.__audios.push(audio);return audio};
   });
   await p.goto(base+`games/motaleat5-d${nn}.html`,{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>document.documentElement.classList.contains('app-ready'));
   const scenes=await p.evaluate(n=>{let a=window['Motaleat5D'+n];return a.debug.SCENES.map((s,i)=>({i,id:s.id,tl:a.data.timeline.find(t=>t.id===s.id)})).filter(x=>x.tl.pauses.length)},nn);
   assert.ok(scenes.length>=20);
   for(const scene of scenes){
    await p.evaluate(async(n,scene)=>{
     let app=window['Motaleat5D'+n],audio=window.__audios[0];app.goScene(scene.i,false);
     if(audio.readyState<1)await new Promise((resolve,reject)=>{audio.addEventListener('loadedmetadata',resolve,{once:true});audio.addEventListener('error',()=>reject(new Error('audio loading failed')),{once:true})});
     const spoken=app.debug.SCENES[scene.i].beats.filter(b=>b.s);app.debug.state.autoStop=false;
     for(let i=0;i<scene.tl.cues.length;i++){
      const next=scene.tl.cues[i+1]??scene.tl.ends[i];const t=scene.tl.cues[i]+Math.min(.05,Math.max(.01,(next-scene.tl.cues[i])/3));
      audio.currentTime=t;audio.dispatchEvent(new Event('timeupdate'));
      if(document.querySelector('#filmSubtitle').textContent!==spoken[i].s)throw new Error(`${scene.id} subtitle drift at sentence ${i+1}`);
     }
     app.debug.state.autoStop=true;audio.currentTime=Math.max(0,scene.tl.pauses[0].t-.45);await app.playLesson();
    },nn,scene);
    await p.waitForFunction(n=>window['Motaleat5D'+n].debug.state.pauseHeld,{timeout:7000},nn);
    const paused=await p.evaluate(n=>({question:document.querySelector('#thinkingQuestion').textContent,hidden:document.querySelector('#thinkingOverlay').hidden,time:window.__audios[0].currentTime,playing:window['Motaleat5D'+n].debug.state.playing}),nn);
    assert.equal(paused.hidden,false,scene.id+' thinking overlay');assert.equal(paused.question,scene.tl.pauses[0].q,scene.id+' pause question');assert.equal(paused.playing,false);assert.ok(Math.abs(paused.time-scene.tl.pauses[0].t)<.2,scene.id+' pause timing');
    await p.$eval('#continueButton',el=>el.click());
    await p.waitForFunction((n,t)=>!window['Motaleat5D'+n].debug.state.pauseHeld&&window.__audios[0].currentTime>t+.2,{timeout:7000},nn,scene.tl.pauses[0].t);
   }
   assert.deepEqual(errors,[]);console.log(`PASS lesson ${nn}: actual audio, ${scenes.length} question pauses and resumes`);await p.close();
  }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
