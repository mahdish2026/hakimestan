/* Functional responsive check, not a full visual or accessibility audit. */
'use strict';
const assert=require('node:assert/strict');
const pup=require('puppeteer-core');
(async()=>{
 const chrome=process.env.CHROME_PATH?null:require('@sparticuz/chromium');
 const browser=await pup.launch({executablePath:process.env.CHROME_PATH||await(chrome.default||chrome).executablePath(),args:['--no-sandbox','--disable-gpu']});
 try{
  for(const width of [320,390,768,1280]){
   const page=await browser.newPage(), errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.setViewport({width,height:900});await page.setBypassServiceWorker(true);
   await page.evaluateOnNewDocument(()=>{localStorage.setItem('hakimestan_student_name','آزمایش');localStorage.setItem('hakim.mathfilm.v1',JSON.stringify({markab:{seen:true,done:true},'p185-forest':{seen:{s00:1},n:1,total:5}}));});
   await page.goto(`${process.env.BASE_URL||'http://localhost:8000/'}math-learning.html`,{waitUntil:'domcontentloaded'});
   assert.equal(await page.$eval('[data-film="markab"] .film-prog',el=>el.textContent),'✓ دیده شد');
   assert.equal(await page.$eval('[data-p185-progress]',el=>el.textContent),'پیشرفت پاسخ نمونه: ۱ از ۵ بخش');
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,`horizontal overflow at ${width}`);
   await page.click('[data-open-question="185"] .film-open-answer summary');
   const forestAnswer=await page.$eval('[data-open-question="185"] .film-open-answer',el=>({open:el.open,text:el.textContent}));
   assert.equal(forestAnswer.open,true);assert.ok(forestAnswer.text.includes('آتش‌سوزی')&&forestAnswer.text.includes('گونه‌های بومی'));
   assert.equal(await page.$eval('[data-open-question="185"] .film-open-answer__video',el=>el.getAttribute('href')),'games/math-film-p185-forest.html');
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,`forest sample answer overflows at ${width}`);
   await page.click('.film-chapter-nav a[href="#film-chapter-2"]');
   assert.equal(await page.evaluate(()=>location.hash),'#film-chapter-2');
   assert.ok(await page.$('#film-chapter-2 a[data-film="markab"]'));
   assert.equal(await page.$eval('.film-chapter .film-ic',e=>getComputedStyle(e,'::after').content),'"▶"');
   assert.deepEqual(errors,[]);await page.close();
  }
  console.log('PASS: math-film shelf navigation, progress and overflow at four viewport widths');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
