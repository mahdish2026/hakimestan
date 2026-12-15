/* Check visible SVG text stays within the animation board at each spoken-beat
 * at quarter intervals and near its end. This is a geometry smoke test, not an AV review. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const ids=['yadavari','miliard','morakab','morakab27','morakab28','morakab29','olgo30','olgo32','olgo34','morur135','morur137'];
(async()=>{
 const pup=require('puppeteer-core'),chrome=process.env.CHROME_PATH?null:require('@sparticuz/chromium');
 const browser=await pup.launch({executablePath:process.env.CHROME_PATH||await(chrome.default||chrome).executablePath(),args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});let beats=0;
 try{
  for(const id of ids){
   let data;vm.runInNewContext(fs.readFileSync(path.join(__dirname,'..','games/math-film',id,'data.js'),'utf8'),{MATHFILM:{data:v=>data=v}});const context=await browser.createBrowserContext();
   try{
    const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.setViewport({width:390,height:812,isMobile:true,hasTouch:true});await page.setBypassServiceWorker(true);
    await page.goto(`${process.env.BASE_URL||'http://localhost:8000/'}games/math-film-${id}.html`,{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.MATHFILM?._debug);
    if(await page.$('#hk-name-gate')){await page.type('#hkngInput','آزمایش');await page.$eval('#hk-name-gate form',f=>f.requestSubmit());await page.waitForFunction(()=>!document.querySelector('#hk-name-gate'));}
    await page.click('#olCvPlay');await page.evaluate(()=>document.fonts.ready);const lookup=await page.evaluate(()=>MATHFILM._debug.scenes.map(s=>s.id));
    for(const tl of data.timeline){const index=lookup.indexOf(tl.id);assert.ok(index>0,`${id}/${tl.id}: scene missing`);
     for(let k=0;k<tl.cues.length;k++){
      for(const time of [.25,.5,.75].map(f=>tl.cues[k]+f*(tl.ends[k]-tl.cues[k])).concat(Math.max(tl.cues[k],tl.ends[k]-.2))) {
      await page.evaluate((i,t)=>MATHFILM._debug.at(i,t),index,time);
      const result=await page.evaluate(()=>{const root=document.querySelector('.mf-an');if(!root)return {outside:[],invalid:[]};const r=root.getBoundingClientRect(),outside=[];for(const e of root.querySelectorAll('text')){let visible=true;for(let n=e;n&&n instanceof SVGElement;n=n.parentElement){const st=getComputedStyle(n);if(Number(st.opacity)<.2||st.display==='none'||st.visibility==='hidden'){visible=false;break;}}if(!visible||!e.textContent.trim())continue;const b=e.getBoundingClientRect();if(b.width>2&&b.height>2&&(b.left<r.left-4||b.right>r.right+4||b.top<r.top-4||b.bottom>r.bottom+4))outside.push(e.textContent.trim());}const invalid=[];for(const e of root.querySelectorAll('*'))for(const a of e.attributes)if(/(?:NaN|Infinity)/.test(a.value))invalid.push(`${a.name}=${a.value}`);return {outside,invalid};});
      assert.deepEqual(result.outside,[],`${id}/${tl.id} beat ${k+1}: text outside board`);assert.deepEqual(result.invalid,[],`${id}/${tl.id} beat ${k+1}: invalid SVG`);
      } beats++;
     }
    }
    assert.deepEqual(errors,[],`${id}: page errors`);
   }finally{await context.close();}
  }
  assert.equal(beats,247);console.log(`PASS: ${beats} spoken beats checked at quarter intervals and end in ${ids.length} films: SVG text bounds/finite attributes (not human AV review)`);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
