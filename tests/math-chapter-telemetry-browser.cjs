/* Offline-to-online quiz reporting, using a mocked endpoint, not production. */
'use strict';
const assert=require('node:assert/strict');
const pup=require('puppeteer-core');
const base=process.env.BASE_URL||'http://localhost:8000/';
(async()=>{
 const mod=process.env.CHROME_PATH?null:require('@sparticuz/chromium');
 const browser=await pup.launch({executablePath:process.env.CHROME_PATH||await (mod.default||mod).executablePath(),args:['--no-sandbox','--disable-gpu']});
 try {for(let n=1;n<=7;n++){
  const ctx=await browser.createBrowserContext();
  try {
   const page=await ctx.newPage(), sent=[], errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.setBypassServiceWorker(true);await page.setRequestInterception(true);
   page.on('request',r=>{if(r.url().includes('script.google.com')){try{if(r.postData())sent.push(JSON.parse(r.postData()));}catch(_){} r.respond({status:200,contentType:'application/json',headers:{'Access-Control-Allow-Origin':'*'},body:'{"ok":true}'});}else r.continue();});
   await page.goto(base+`games/math-ch${n}-end.html`,{waitUntil:'networkidle0'});
   await page.setOfflineMode(true);await page.$eval('[data-tab="quiz"]',b=>b.click());
   for(let i=0;i<20;i++)await page.$eval('#qOpts button',b=>b.click());
   await page.$eval('#qSubmit',b=>b.click());
   const queued=await page.evaluate(()=>JSON.parse(localStorage.getItem('hakim_telemetry_outbox_v1')||'[]'));
   const mine=queued.filter(x=>x.game_id===`math-ch${n}-end`);
   assert.equal(mine.filter(x=>x.action==='answer').length,20,`chapter ${n}: offline answers`);
   assert.equal(mine.filter(x=>x.action==='session').length,1,`chapter ${n}: offline session`);
   const allSent=new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(new Error(`chapter ${n}: mock requests incomplete`)),15000);page.on('request',r=>{if(r.url().includes('script.google.com') && sent.filter(x=>x.game_id===`math-ch${n}-end`).length>=21){clearTimeout(timer);resolve();}});});
   await page.setOfflineMode(false);
   await allSent;
   const left=await page.evaluate(()=>JSON.parse(localStorage.getItem('hakim_telemetry_outbox_v1')||'[]'));
   assert.equal(left.filter(x=>x.game_id===`math-ch${n}-end`).length,0,`chapter ${n}: no quiz reports queued after recovery`);
   const received=sent.filter(x=>x.game_id===`math-ch${n}-end`);
   assert.equal(received.filter(x=>x.action==='answer').length,20,`chapter ${n}: sent answers`);
   assert.equal(received.filter(x=>x.action==='session').length,1,`chapter ${n}: sent session`);
   assert.deepEqual(errors,[]);
   console.log(`PASS chapter ${n}: offline queue and mocked recovery (20 answers, 1 session)`);
  }finally{await ctx.close();}
 }}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
