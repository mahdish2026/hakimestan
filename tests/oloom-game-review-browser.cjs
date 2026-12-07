#!/usr/bin/env node
/* مدرسهٔ علوم — پنجرهٔ پایان بازی (حکیم و ستاره‌ها) در مرورگر واقعی
   - دکمهٔ «📋 مرور جواب‌ها و توضیح‌ها» واقعاً فهرست پرسش‌های همان بازی را نشان می‌دهد:
     جواب درست، جواب‌های نادرست دانش‌آموز، و توضیح (بدون «آفرین! درست است.» به‌جای توضیح)
   - «بازی بعد ←» به زبانهٔ بازی بعدی می‌رود؛ «🔁 دوباره بازی کن» بازی را از نو می‌سازد
   - دکمهٔ پیش‌فرض HakimWorlds بدون onReview دیگر وعدهٔ «توضیح پاسخ» نمی‌دهد
   نیاز: node tools/serve.cjs 8000 127.0.0.1 و puppeteer-core (+ CHROME_PATH یا @sparticuz/chromium) */
'use strict';
const assert = require('assert');
const puppeteer = require('puppeteer-core');
const BASE = process.env.BASE_URL || 'http://127.0.0.1:8000/';

async function chromePath() {
  if (process.env.CHROME_PATH) return process.env.CHROME_PATH;
  const c = require('@sparticuz/chromium'); return (c.default || c).executablePath();
}
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  const browser = await puppeteer.launch({ executablePath: await chromePath(), headless: true, args: ['--no-sandbox', '--disable-gpu'] });
  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 420, height: 1000 });
    const errors = []; page.on('pageerror', (e) => errors.push(e.message));
    await page.evaluateOnNewDocument(() => { try { localStorage.setItem('hakimestan_student_name', 'سارا احمدی'); } catch (e) {} });
    await page.goto(BASE + 'games/oloom5-d05.html', { waitUntil: 'networkidle2', timeout: 60000 });
    await page.evaluate(() => document.querySelector('#tab-g-will').click());
    await page.waitForSelector('#p-g-will .ol-chip');

    // بازی «با اراده یا بی‌اراده؟»: اولی را عمداً اشتباه، بقیه درست
    let wrong = false;
    for (let i = 0; i < 80 && !(await page.$('.hw-celebrate')); i++) {
      const did = await page.evaluate((wrong) => {
        const pane = document.querySelector('#p-g-will');
        const chip = [...pane.querySelectorAll('.ol-chip')].find((c) => !c.disabled && c._it);
        if (chip) { chip.click(); pane.querySelector('[data-k="' + (wrong ? chip._it.k : chip._it.k === 'y' ? 'n' : 'y') + '"]').click(); return 'chip'; }
        const asks = pane.querySelectorAll('.ol-ask'), last = asks[asks.length - 1];
        if (last && !last.querySelector('.ol-opt.ok')) { const o = [...last.querySelectorAll('.ol-opt')].find((x) => !x.classList.contains('no')); if (o) { o.click(); return 'opt'; } }
        const b = [...pane.querySelectorAll('.ol-game .ol-center button.ol-btn')].pop(); if (b) { b.click(); return 'btn'; }
        return '';
      }, wrong);
      if (did === 'chip') wrong = true;
      await wait(120);
    }
    await page.waitForSelector('.hw-celebrate [data-act="review"]', { timeout: 5000 });
    const cel = await page.$$eval('.hw-celebrate button', (b) => b.map((x) => x.textContent));
    assert.ok(cel.includes('📋 مرور جواب‌ها و توضیح‌ها'), 'review button has an honest label: ' + cel);
    assert.ok(!cel.includes('دیدن توضیح پاسخ'), 'no empty «دیدن توضیح پاسخ» button');
    assert.ok(cel.includes('بازی بعد ←'), 'next-game button');
    assert.match(await page.$eval('.hw-celebrate .hw-eyebrow', (e) => e.textContent), /بازی کامل شد/);

    await page.$eval('.hw-celebrate [data-act="review"]', (b) => b.click());
    await page.waitForSelector('#p-g-will .ol-review:not([hidden]) .rv-list');
    await wait(250);
    assert.equal(await page.$('.hw-celebrate'), null, 'dialog closed');
    const rv = await page.$eval('#p-g-will .ol-review', (r) => ({
      items: r.querySelectorAll('li:not(.rv-g)').length,
      groups: [...r.querySelectorAll('li.rv-g')].map((x) => x.textContent), qs: [...r.querySelectorAll('li:not(.rv-g) .rv-q')].map((x) => x.textContent),
      retry: r.querySelectorAll('li.retry').length,
      correct: [...r.querySelectorAll('li:not(.rv-g)')].every((li) => /جواب درست:/.test(li.textContent)),
      wrongShown: [...r.querySelectorAll('li.retry .rv-wrong')].length,
      whys: [...r.querySelectorAll('.rv-why')].map((x) => x.textContent),
      focus: document.activeElement && document.activeElement.classList.contains('rv-h')
    }));
    assert.ok(rv.items >= 8, 'every question of the game is reviewed (' + rv.items + ')');
    assert.equal(rv.groups.length, 1, 'shared sort question shown once as a heading');
    assert.ok(rv.retry >= 1 && rv.wrongShown === rv.retry, 'mistakes are listed with the wrong answer');
    assert.ok(rv.correct, 'each item shows the correct answer');
    assert.equal(rv.whys.length, rv.items, 'every question has a real explanation');
    assert.ok(rv.whys.every((t) => !/توضیح:\s*(درست|آفرین)/.test(t) && t.replace(/💡\s*توضیح:/, '').trim().length > 6), 'praise is not presented as an explanation: ' + rv.whys);
    assert.ok(rv.focus, 'focus moves to the review heading');

    // دوباره بازی کن ← بازی از نو و مرور پنهان
    await page.$eval('[data-rv-again]', (b) => b.click());
    await page.waitForSelector('#p-g-will .ol-chip:not([disabled])');
    assert.ok(await page.$eval('#p-g-will .ol-review', (r) => r.hidden), 'replay hides the old review');

    // بازی بعد
    await page.evaluate(() => document.querySelector('#tab-g-will').click());
    const nextTab = await page.evaluate(() => { const b = document.querySelector('#tab-g-will').nextElementSibling; return b && b.dataset.p; });
    assert.equal(nextTab, 'g-skeleton');

    // پیش‌فرض مشترک HakimWorlds: بدون onReview، برچسب صادقانه
    const def = await page.evaluate(() => {
      const w = window.HakimWorlds.celebrate({ title: 'آزمایش', stars: 2, song: false, key: 'x' + Date.now() });
      const t = [...w.querySelectorAll('button')].map((x) => x.textContent); w.remove(); return t;
    });
    assert.ok(def.includes('ماندن در همین صفحه') && !def.includes('دیدن توضیح پاسخ'), 'shared default label: ' + def);
    let reviewed = false;
    await page.exposeFunction('__rv', () => { reviewed = true; });
    await page.evaluate(() => { const w = window.HakimWorlds.celebrate({ title: 'آزمایش', stars: 1, song: false, key: 'y' + Date.now(), onReview: () => window.__rv() }); w.querySelector('[data-act="review"]').click(); });
    await wait(300);
    assert.ok(reviewed, 'onReview is called by the review button');
    assert.deepEqual(errors, [], 'no page errors');
    console.log('PASS: game end dialog — real answer review (correct/wrong/explanations), replay, next game, honest default label.');
  } finally { await browser.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
