/* Browser regression for the quiz pass boundary, retry, best score and certificate.
 * This checks the configured answer key, not independent mathematical correctness. */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const pup = require('puppeteer-core');
const root = path.resolve(__dirname, '..');
const base = process.env.BASE_URL || 'http://localhost:8000/';
(async () => {
  const mod = process.env.CHROME_PATH ? null : require('@sparticuz/chromium');
  const browser = await pup.launch({executablePath: process.env.CHROME_PATH || await (mod.default || mod).executablePath(), args: ['--no-sandbox','--disable-gpu']});
  try {
    for (let n=1;n<=7;n++) {
      let data;
      vm.runInNewContext(fs.readFileSync(path.join(root, `games/math-chapter/ch${n}.js`),'utf8'), {MATHCH:{define:v=>data=v}});
      const ctx = await browser.createBrowserContext();
      try {
        const page=await ctx.newPage(), errors=[];
        page.on('pageerror',e=>errors.push(e.message));
        await page.setBypassServiceWorker(true);
        await page.setViewport({width:390,height:844});
        await page.goto(base+`games/math-ch${n}-end.html`,{waitUntil:'domcontentloaded'});
        await page.$eval('[data-tab="cert"]',e=>e.click());
        assert(await page.$('#lockToQuiz'),`chapter ${n}: initially locked`);
        await page.$eval('#lockToQuiz',e=>e.click());
        for (const correctCount of [13,14,20]) {
          assert(await page.$eval('#qSubmit',e=>e.disabled),`chapter ${n}: cannot submit incomplete quiz`);
          for (let i=0;i<20;i++) {
            const target=data.quiz[i].opts[i<correctCount?0:1];
            const found=await page.evaluate(target=>{
              const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
              const fa=s=>String(s).replace(/[0-9]/g,d=>'۰۱۲۳۴۵۶۷۸۹'[+d]);
              const html=esc(target).replace(/\$([^$]+)\$/g,(_,m)=>'<span class="mx" dir="ltr">'+m.replace(/[\u200e\u200f]/g,'').replace(/\{([^{}\/]+)\/([^{}]+)\}/g,(_,a,b)=>'<span class="mf"><b>'+fa(a)+'</b><i>'+fa(b)+'</i></span>')+'</span>');
              const matches=[...document.querySelectorAll('#qOpts button')].filter(b=>b.lastElementChild.innerHTML===html);
              if(matches.length!==1)return false; matches[0].click();return true;
            },target);
            assert(found,`chapter ${n}, question ${i+1}: unique option ${target}`);
          }
          assert.equal(await page.$eval('#qSubmit',e=>e.disabled),false);
          await page.$eval('#qSubmit',e=>e.click());
          const state=await page.evaluate(key=>JSON.parse(localStorage.getItem('hakim.mathch.v1')).lessons[key],data.key);
          assert.equal(state.quiz.score,correctCount,`chapter ${n}: score`);
          assert.equal(!!state.cert,correctCount>=14,`chapter ${n}: certificate threshold`);
          assert.equal(await page.$$eval('.mc-review-item.ok',els=>els.length),correctCount);
          assert.equal(await page.$$eval('.mc-review-item.no',els=>els.length),20-correctCount);
          if(correctCount===13) assert.equal(await page.$('#openCertNow'),null);
          if(correctCount===14) {
            await page.$eval('#openCertNow',e=>e.click());
            assert(await page.$('#mcCertMount'),`chapter ${n}: certificate displayed`);
            assert(await page.$('#printCertBtn'),`chapter ${n}: print button`);
            await page.evaluate(()=>{window.__printCalled=false;window.HakimCert.print=()=>{window.__printCalled=true;};});
            await page.$eval('#printCertBtn',e=>e.click());
            assert.equal(await page.evaluate(()=>window.__printCalled),true,`chapter ${n}: print handler`);
            const pdf=await page.pdf({format:'A4',printBackground:true});
            assert.equal(Buffer.from(pdf).subarray(0,5).toString(),'%PDF-',`chapter ${n}: PDF export`);
            await page.$eval('[data-tab="quiz"]',e=>e.click());
          }
          if(correctCount!==20) await page.$eval('#retakeQuizBtn',e=>e.click());
        }
        await page.reload({waitUntil:'domcontentloaded'});
        const saved=await page.evaluate(key=>JSON.parse(localStorage.getItem('hakim.mathch.v1')).lessons[key],data.key);
        assert.equal(saved.quiz.score,20);assert.equal(saved.cert,true);
        await page.$eval('[data-tab="cert"]',e=>e.click());
        assert(await page.$('#mcCertMount'),`chapter ${n}: certificate persists`);
        assert.deepEqual(errors,[]);
        console.log(`PASS chapter ${n}: 13/20 locked, 14/20 unlocks, retry 20/20 and reload`);
      } finally { await ctx.close(); }
    }
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
