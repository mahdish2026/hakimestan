/* Verify every chapter-one narration loads and covers its declared timeline.
 * Metadata/duration alone does not verify pronunciation, silence or AV quality. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const ids=['yadavari','miliard','morakab','morakab27','morakab28','morakab29','olgo30','olgo32','olgo34','morur135','morur137'];
(async()=>{
 const pup=require('puppeteer-core'),chrome=process.env.CHROME_PATH?null:require('@sparticuz/chromium');
 const browser=await pup.launch({executablePath:process.env.CHROME_PATH||await(chrome.default||chrome).executablePath(),args:['--no-sandbox','--disable-gpu']});let count=0;
 try{
  const page=await browser.newPage();await page.setBypassServiceWorker(true);await page.goto(process.env.BASE_URL||'http://localhost:8000/',{waitUntil:'domcontentloaded'});
  for(const id of ids){let data;vm.runInNewContext(fs.readFileSync(path.join(__dirname,'..','games/math-film',id,'data.js'),'utf8'),{MATHFILM:{data:v=>data=v}});
   for(const tl of data.timeline){
    const res=await page.evaluate(src=>new Promise(resolve=>{const a=new Audio();const timer=setTimeout(()=>finish({error:'timeout'}),10000);function finish(result){clearTimeout(timer);a.removeAttribute('src');a.load();resolve(result);}a.preload='metadata';a.onloadedmetadata=()=>finish({duration:a.duration});a.onerror=()=>finish({error:a.error?.code||'unknown'});a.src=src;a.load();}),`games/math-film/${id}/a/${tl.id}.mp3`);
    assert.equal(res.error,undefined,`${id}/${tl.id}: ${res.error}`);assert.ok(Number.isFinite(res.duration)&&Math.abs(res.duration-tl.adur)<.35,`${id}/${tl.id}: duration ${res.duration}, expected ${tl.adur}`);count++;
   }
  }
  assert.equal(count,84);console.log(`PASS: metadata and timeline durations for ${count} chapter-one narrations (not human listening)`);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
