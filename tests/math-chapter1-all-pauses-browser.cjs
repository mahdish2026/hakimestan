/* Exercise every declared thinking pause on the real player and audio clock.
 * This checks interaction, not human listening or educational content. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const ids=['yadavari','miliard','morakab','morakab27','morakab28','morakab29','olgo30','olgo32','olgo34','morur135','morur137'];
(async()=>{
 const pup=require('puppeteer-core'),chrome=process.env.CHROME_PATH?null:require('@sparticuz/chromium');
 const browser=await pup.launch({executablePath:process.env.CHROME_PATH||await(chrome.default||chrome).executablePath(),args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});let count=0;
 try{
  for(const id of ids){
   let data;vm.runInNewContext(fs.readFileSync(path.join(__dirname,'..','games/math-film',id,'data.js'),'utf8'),{MATHFILM:{data:v=>data=v}});
   const context=await browser.createBrowserContext();
   try{
    const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.setViewport({width:390,height:812,isMobile:true,hasTouch:true});await page.setBypassServiceWorker(true);
    await page.goto(`${process.env.BASE_URL||'http://localhost:8000/'}games/math-film-${id}.html`,{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.MATHFILM?._debug);
    if(await page.$('#hk-name-gate')){await page.type('#hkngInput','آزمایش');await page.$eval('#hk-name-gate form',f=>f.requestSubmit());await page.waitForFunction(()=>!document.querySelector('#hk-name-gate'));}
    await page.click('#olCvPlay');
    for(const timeline of data.timeline){
     const index=await page.evaluate(scene=>MATHFILM._debug.scenes.findIndex(s=>s.id===scene),timeline.id);assert.ok(index>0,`${id}/${timeline.id}: scene missing`);
     for(const [n,pause] of timeline.pauses.entries()){
      await page.evaluate((i,t)=>{MATHFILM._debug.at(i,Math.max(0,t-1));MATHFILM._debug.play();},index,pause.t);
      try{await page.waitForFunction(()=>MATHFILM._debug.state().waiting,{timeout:10000,polling:50});}catch(e){throw Error(`${id}/${timeline.id} pause ${n+1} at ${pause.t}: ${e.message}`);}
      const got=await page.evaluate(()=>({state:MATHFILM._debug.state(),audio:MATHFILM._debug.audio.currentTime,error:MATHFILM._debug.audio.error?.code||null,prompt:document.querySelector('#olWaitQ').textContent,visible:document.querySelector('#olWait').classList.contains('on')}));
      assert.equal(got.state.id,timeline.id,`${id}/${timeline.id}: wrong scene`);assert.equal(got.error,null,`${id}/${timeline.id}: audio error`);assert.ok(Math.abs(got.state.t-got.audio)<.6,`${id}/${timeline.id}: clock mismatch ${got.state.t} vs ${got.audio}`);assert.ok(got.visible&&got.prompt.trim(),`${id}/${timeline.id}: missing wait question`);
      await page.click('#olGo');assert.equal(await page.evaluate(()=>MATHFILM._debug.state().playing&&!MATHFILM._debug.state().waiting),true,`${id}/${timeline.id}: resume`);count++;
     }
    }
    assert.deepEqual(errors,[],`${id}: page errors`);
   }finally{await context.close();}
  }
  assert.equal(count,84);console.log(`PASS: ${count} thinking pauses in ${ids.length} chapter-one films: clock, prompt and resume (not a human AV review)`);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
