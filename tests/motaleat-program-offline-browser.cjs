// Installs the real site service worker, then opens both programs without network.
'use strict';
const assert=require('node:assert/strict'),puppeteer=require('puppeteer-core');
const base=process.env.BASE_URL||'http://localhost:8000/';
(async()=>{
 const b=await puppeteer.launch({executablePath:process.env.CHROME_PATH,args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
 try{
  const p=await b.newPage(),sent=[];await p.setRequestInterception(true);
  p.on('request',r=>{
   if(r.url().startsWith('https://script.google.com/')){
    let q={};try{q=JSON.parse(r.postData()||'{}')}catch(_){} sent.push(q);
    return r.respond({status:200,headers:{'access-control-allow-origin':'*','content-type':'application/json'},body:JSON.stringify(q.action==='tpGetQuestions'?{ok:true,questions:[{id:'offline-test',text:'آزمون آموزگار',options:['بله','نه'],answer:0}]}:{ok:true})});
   }
   if(!r.url().startsWith(base)&&!r.url().startsWith('data:')&&!r.url().startsWith('blob:'))return r.abort();r.continue();
  });
  await p.evaluateOnNewDocument(()=>{localStorage.setItem('hakimestan_student_name','دانش آموز آزمایشی');localStorage.setItem('hk_no_stats','1')});
  await p.goto(base+'games/motaleat5-d01.html',{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>document.documentElement.classList.contains('app-ready'));
  // Actual register/install must complete; it precaches the real site assets.
  await p.evaluate(()=>navigator.serviceWorker.ready);
  await p.waitForFunction(()=>!!navigator.serviceWorker.controller,{timeout:180000});
  await p.evaluate(()=>document.querySelector('#quizStart').click());
  await p.waitForFunction(()=>Motaleat5D01.debug.QUIZ.some(q=>q.teacher));
  await p.setOfflineMode(true);
  for(const nn of ['01','02']){
   await p.goto(base+`games/motaleat5-d${nn}.html`,{waitUntil:'domcontentloaded'});
   await p.waitForFunction(()=>document.documentElement.classList.contains('app-ready'));
   const info=await p.evaluate(async n=>{
    const a=window['Motaleat5D'+n];let response=await fetch(a.data.audio[a.debug.SCENES[1].id],{headers:{Range:'bytes=0-15'}});
    return {sceneCount:a.debug.SCENES.length,status:response.status,length:(await response.arrayBuffer()).byteLength};
   },nn);
   assert.ok(info.sceneCount>20);assert.equal(info.status,206);assert.equal(info.length,16,'offline cached audio supports Range');
  }
  await p.goto(base+'games/motaleat5-d01.html',{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>document.documentElement.classList.contains('app-ready'));
  await p.evaluate(()=>document.querySelector('#quizStart').click());
  await p.waitForFunction(()=>Motaleat5D01.debug.QUIZ.some(q=>q.teacher&&q.id==='teacher:offline-test'));
  await p.evaluate(()=>{const d=Motaleat5D01.debug;d.state.quizPromptReady=true;d.answerQuiz(d.state.quizOptions.findIndex(x=>x[2]))});
  await p.waitForFunction(()=>JSON.parse(localStorage.getItem('hakim_telemetry_outbox_v1')||'[]').some(x=>x.action==='answer'&&x.game_id==='motaleat5-d01'));
  await p.setOfflineMode(false);
  await p.waitForFunction(()=>JSON.parse(localStorage.getItem('hakim_telemetry_outbox_v1')||'[]').length===0,{timeout:12000});
  assert.ok(sent.some(x=>x.action==='answer'&&x.game_id==='motaleat5-d01'),'queued answer is retried after reconnecting');
  console.log('PASS: real service worker offline pages, cached audio Range, cached teacher questions and telemetry retry');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
