// Browser integration with mocked Apps Script. No real student data is sent.
'use strict';
const assert=require('node:assert/strict');
const puppeteer=require('puppeteer-core');
const base=process.env.BASE_URL||'http://localhost:8000/';
(async()=>{
 const browser=await puppeteer.launch({executablePath:process.env.CHROME_PATH,args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
 try {
  for(const nn of ['01','02']){
   const context=await browser.createBrowserContext(),page=await context.newPage(),errors=[],sent=[];
   page.on('pageerror',e=>errors.push(String(e)));
   await page.setBypassServiceWorker(true);
   await page.evaluateOnNewDocument(()=>localStorage.setItem('hk_no_stats','1'));
   await page.setRequestInterception(true);
   page.on('request',request=>{
    if(request.url().startsWith('https://script.google.com/')){
     let data={};try{data=JSON.parse(request.postData()||'{}')}catch(_){}
     sent.push(data);
     const body=data.action==='tpGetQuestions'?{ok:true,questions:[{id:'teacher-1',text:'پرسش آزمایشی آموزگار؟',type:'mcq',options:['الف','ب'],answer:1}]}:{ok:true};
     request.respond({status:200,headers:{'access-control-allow-origin':'*','content-type':'application/json'},body:JSON.stringify(body)});return;
    }
    if(!request.url().startsWith(base)&&!request.url().startsWith('data:')&&!request.url().startsWith('blob:')) {request.abort();return}
    request.continue();
   });
   await page.goto(base+`games/motaleat5-d${nn}.html`,{waitUntil:'domcontentloaded'});
   await page.waitForFunction(()=>document.documentElement.classList.contains('app-ready'));
   await page.waitForSelector('#hk-name-gate');
   await page.type('#hkngInput','دانش آموز آزمایشی');await page.click('#hk-name-gate .hkng-go');
   await page.waitForFunction(()=>!document.getElementById('hk-name-gate'));
   assert.equal(await page.evaluate(()=>HakimStudent.name('')),'دانش آموز آزمایشی','first-run shared name gate records the student');
   assert.equal(await page.$eval('#hkCompanion',e=>!!e),true,'actual companion mounts');
   const details=await page.evaluate(n=>{let a=window['Motaleat5D'+n];return {total:a.debug.SCENES.length,quiz:a.debug.QUIZ.length,items:a.debug.QUIZ.map(q=>{const spoken=a.data.timeline.find(t=>t.id===q.scene)?.pauses?.[0]?.q;return {count:q.options.length,correct:q.options.filter(o=>o[2]).length,firstCorrect:!!q.options[0][2],distinct:new Set(q.options.map(o=>o[1])).size===q.options.length,available:!!spoken,screen:q.prompt||spoken,spoken}})}},nn);
   assert.equal(details.quiz,15,'15 built-in quiz questions');
   assert.ok(details.items.every(q=>q.count===3&&q.correct===1&&q.firstCorrect&&q.distinct),'every built-in quiz question has three distinct choices, with one answer first in data');
   assert.ok(details.items.every(q=>q.available&&q.screen===q.spoken),'quiz text must match the spoken question in the linked lesson audio');
   for(const width of [320,390,1280]){
    await page.setViewport({width,height:850});
    for(let i=0;i<details.total;i++){
     await page.evaluate((n,i)=>{let a=window['Motaleat5D'+n];a.goScene(i,false);a.debug.setBeat(0)},nn,i);
     assert.equal(await page.$eval('#stage',e=>e.classList.contains('storyboard-on')),true);
     if(width===390){
      const beats=await page.evaluate(n=>{const a=window['Motaleat5D'+n];return a.debug.SCENES[a.debug.state.scene].beats.filter(b=>b.s).length},nn);
      for(let beat=0;beat<beats;beat++){
       const check=await page.evaluate((n,b)=>{const a=window['Motaleat5D'+n];a.debug.setBeat(b);return document.querySelector('#filmSubtitle').textContent===a.debug.SCENES[a.debug.state.scene].beats.filter(x=>x.s)[b].s},nn,beat);
       assert.equal(check,true,'subtitle follows scene and beat');
      }
     }
    }
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,'no horizontal document overflow: '+nn+' '+width);
   }
   const answerOrder=await page.evaluate(n=>{const a=window['Motaleat5D'+n];a.setView('answers');const expected=a.debug.SCENES.map((s,i)=>({s,i})).filter(x=>x.s.beats.some(b=>b&&(b.a||b.b))).map(x=>x.i);const actual=[...document.querySelectorAll('#answerGrid .answer-card')].map(el=>Number(el.querySelector('[data-answer-scene]').dataset.answerScene));a.setView('story');return {expected,actual}},nn);
   assert.deepEqual(answerOrder.actual,answerOrder.expected,'every answer key card is available in book/scene order');
   // Fetch a teacher question and answer the entire quiz through the real bridge and Hakim core.
   await page.evaluate(()=>{Math.random=()=>0;document.querySelector('#quizStart').click()});
   await page.waitForFunction(n=>window['Motaleat5D'+n].debug.QUIZ.some(q=>q.teacher),{},nn);
   const firstShuffle=await page.evaluate(n=>{const a=window['Motaleat5D'+n];return {dataCorrect:a.debug.QUIZ[0].options[0][2],shownCorrect:a.debug.state.quizOptions.findIndex(o=>o[2])}},nn);
   assert.equal(firstShuffle.dataCorrect,1);assert.ok(firstShuffle.shownCorrect>0,'quiz answer is randomized away from first choice');
   const teacherData=await page.evaluate(n=>{const q=window['Motaleat5D'+n].debug.QUIZ.find(q=>q.teacher);return {firstCorrect:!!q.options[0][2],correctCount:q.options.filter(o=>o[2]).length}},nn);
   assert.equal(teacherData.firstCorrect,true,'teacher answer is normalized to first position before shuffle');assert.equal(teacherData.correctCount,1);
   const count=await page.evaluate(n=>window['Motaleat5D'+n].debug.QUIZ.length,nn);
   assert.equal(count,details.quiz+1);
   for(let i=0;i<count;i++) {
    const order=await page.evaluate(n=>{const a=window['Motaleat5D'+n].debug;return {index:a.state.quizIndex,correct:a.state.quizOptions.findIndex(x=>x[2])}},nn);
    assert.equal(order.index,i);assert.ok(order.correct>0,'correct option is not left at its data position');
    await page.evaluate(n=>{
     const a=window['Motaleat5D'+n].debug;a.state.quizPromptReady=true;
     a.answerQuiz(a.state.quizOptions.findIndex(x=>x[2]));document.querySelector('#quizNext').click();
    },nn);
   }
   await page.waitForFunction(()=>document.querySelector('#siteCertificate .hk-a4'));
   assert.equal(await page.$eval('#certificateStudentName',e=>e.textContent),'دانش آموز آزمایشی');
   const pdf=await page.pdf({format:'A4',printBackground:true});
   assert.equal((Buffer.from(pdf).toString('latin1').match(/\/Type\s*\/Page\b/g)||[]).length,1,'certificate prints on one page');
   await new Promise(r=>setTimeout(r,150));
   const answers=sent.filter(x=>x.action==='answer'),sessions=sent.filter(x=>x.action==='session');
   assert.equal(answers.length,count,'every quiz answer reaches the mock endpoint');
   assert.ok(answers.some(x=>x.question_id==='teacher:teacher-1'&&x.correct_answer==='ب'&&x.student_name==='دانش آموز آزمایشی'));
   assert.ok(sessions.some(x=>x.game_id==='motaleat5-d'+nn&&x.experiment_id==='quiz'&&x.score===100));
   if(nn==='01'){assert.ok(answers.some(x=>x.question_id==='quiz:s04:listener'));assert.ok(answers.some(x=>x.question_id==='quiz:s04:speaker'));}
   // Personal worksheet stays local and must not create telemetry.
   await page.evaluate(n=>window['Motaleat5D'+n].debug.openGame('worksheet'),nn);
   const before=sent.length;
   if(nn==='02') await page.$eval('[data-field="topic"]',e=>{e.value='پاسخ خصوصی آزمایشی';e.dispatchEvent(new Event('input',{bubbles:true}))});
   else await page.$eval('#selfDecision',e=>{e.value='پاسخ خصوصی آزمایشی';e.dispatchEvent(new Event('input',{bubbles:true}))});
   await new Promise(r=>setTimeout(r,100));assert.equal(sent.length,before,'private worksheet must not be transmitted');
   if(nn==='02'){
    await page.evaluate(()=>Motaleat5D02.debug.openGame('steps'));
    await page.$eval('[data-step="check"]',e=>e.click()); // first step wrong, then retry
    for(const step of ['name','check','plan']) await page.$eval(`[data-step="${step}"]`,e=>e.click());
    await new Promise(r=>setTimeout(r,100));
    assert.ok(sent.some(x=>x.action==='answer'&&x.question_id==='steps:1'&&x.is_correct===false&&x.attempts===2&&x.student_answer.includes(' ← ')));
    assert.ok(sent.some(x=>x.action==='session'&&x.experiment_id==='steps'&&x.score===67));
   }
   assert.deepEqual(errors,[]); await context.close();
  }
  console.log('PASS: social programs, teacher questions, real Hakim telemetry, privacy, games and responsive stages (mocked endpoint)');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
