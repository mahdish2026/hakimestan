/* Verifies preview layout and subtitle seeking; not a human AV review. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),puppeteer=require('puppeteer-core');
const groups=[['nesbat78-preview','preview'],['nesbat80-preview','preview-80-81'],['nesbat82-preview','preview-82-83'],['nesbat84-preview','preview-84-85']];
(async()=>{
 const browser=await puppeteer.launch({executablePath:process.env.CHROME_PATH||await (require('@sparticuz/chromium').default||require('@sparticuz/chromium')).executablePath(),args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
 let n=0;
 try {for(const [id,route] of groups){
  let data;vm.runInNewContext(fs.readFileSync(`games/math-film/${id}/data.js`,'utf8'),{MATHFILM:{data:x=>data=x}});
  const page=await browser.newPage(),errors=[],bad=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('response',r=>{if(r.status()>=400&&r.url().startsWith(process.env.BASE_URL||'http://localhost:8000/'))bad.push(`${r.status()} ${r.url()}`)});
  await page.setViewport({width:390,height:844,isMobile:true,hasTouch:true});await page.setBypassServiceWorker(true);
  await page.evaluateOnNewDocument(()=>localStorage.setItem('hakimestan_student_name','آزمایش'));
  await page.goto(`${process.env.BASE_URL||'http://localhost:8000/'}tools/math-film/chapter3/${route}/index.html`,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.MATHFILM?._debug);await page.click('#olCvPlay');
  const lookup=await page.evaluate(()=>MATHFILM._debug.scenes.map(s=>s.id));
  for(const tl of data.timeline){
   const index=lookup.indexOf(tl.id);assert.ok(index>0,`${id}/${tl.id}`);
   for(const sub of tl.subtitles){
    await page.evaluate((i,t)=>MATHFILM._debug.at(i,t),index,sub.t+.002);
    const text=await page.$eval('#olSub',el=>el.textContent);
    assert.equal(text,sub.s,`${id}/${tl.id} subtitle ${sub.t}`);n++;
   }
  }
  if(id==='nesbat78-preview'){
   const gridScene=data.scenes.find(s=>s.id==='s02'),gridTl=data.timeline.find(t=>t.id==='s02'),gridIdx=lookup.indexOf('s02');
   await page.evaluate((i,t)=>MATHFILM._debug.at(i,t),gridIdx,gridTl.cues[1]+.1);
   assert.deepEqual(await page.$$eval('[data-p79-cell]',els=>els.map(e=>e.getAttribute('fill'))),Array(15).fill('#fff'),'p79 solution starts without a chosen answer');
   const reveal=gridTl.cues[1]+gridScene.motionTimes['1']['برای نمونه']*(gridTl.ends[1]-gridTl.cues[1])+1;
   await page.evaluate((i,t)=>MATHFILM._debug.at(i,t),gridIdx,reveal);
   const colors=await page.$$eval('[data-p79-cell]',els=>els.map(e=>e.getAttribute('fill')));
   assert.equal(colors.length,15);assert.equal(colors.filter(x=>x==='#63e6be').length,6,'p79 example colors exactly six of fifteen');
   const index=lookup.indexOf('s03');await page.evaluate(i=>MATHFILM._debug.at(i,1),index);
   assert.equal(await page.$$eval('[data-book-fruit]',x=>x.length),1,'fruit crop displayed');
   const href=await page.$eval('[data-book-fruit]',x=>x.getAttribute('href'));assert.ok(href.endsWith('/p79-fruit.jpg'));
   const resolved=await page.evaluate(path=>new URL(path,document.baseURI).href,href);
   const response=await page.goto(resolved);assert.equal(response.status(),200,'book fruit asset');
  }
  if(id==='nesbat80-preview'){
   await page.evaluate(i=>MATHFILM._debug.at(i,1),lookup.indexOf('s01'));
   assert.equal(await page.$$eval('[data-ratio-method]',els=>els.length),4,'four distinct ratio methods');
   const methods=await page.$$eval('[data-ratio-method]',els=>els.map(e=>e.textContent));
   assert.ok(methods.some(x=>x.includes('۲ رنگی از ۳ شکل')),'Naser uses total, not uncolored parts');
   assert.ok(methods.some(x=>x.includes('طول الف به طول ب')),'Ashkan uses lengths');
   await page.evaluate(i=>MATHFILM._debug.at(i,1),lookup.indexOf('s05'));
   const image=await page.$eval('[data-p81-shapes]',e=>e.getAttribute('href'));
   const resolved=await page.evaluate(path=>new URL(path,document.baseURI).href,image);
   assert.equal(await page.evaluate(async url=>(await fetch(url)).status,resolved),200,'book shapes asset');
  }
  if(id==='nesbat82-preview'){
   await page.evaluate(i=>MATHFILM._debug.at(i,1),lookup.indexOf('s02'));
   const labels=await page.$$eval('[data-book-triangle]',els=>els.map(e=>e.textContent));
   assert.equal(labels.length,2);assert.ok(labels.some(x=>x.includes('۱۲')&&x.includes('۱۰')&&x.includes('۶')));
   assert.ok(labels.some(x=>x.includes('۶')&&x.includes('۵')&&x.includes('۳')));
  }
  assert.deepEqual(errors,[],`${id}: JS errors`);assert.deepEqual(bad,[],`${id}: local HTTP errors`);await page.close();
 }
 assert.equal(n,206);console.log(`PASS: ${groups.length} unlisted ratio previews, ${n} short subtitle seek points and fruit illustration`);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
