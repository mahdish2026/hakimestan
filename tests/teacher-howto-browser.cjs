#!/usr/bin/env node
/* «روش کار این بخش» در پنل معلم (panels/teacher.html):
   - هر بخش منوی کناری یک راهنمای جمع‌شوندهٔ جداگانه دارد (بسته به‌طور پیش‌فرض، بالای همان بخش).
   - دکمهٔ راهنمای بالای صفحه، راهنمای همان بخشی را باز می‌کند که معلم در آن است.
   - چهار زبانهٔ پنجرهٔ «دفتر معلم» هم هر کدام راهنمای خودشان را دارند و با ذخیره/بازرسم بسته نمی‌شوند.
   - در شش پوسته بدون خطای axe، بدون اسکرول افقی در 320/390/768 و پنهان در چاپ.
   نیاز: node tools/serve.cjs 8000 127.0.0.1 ، puppeteer-core و axe-core (+ CHROME_PATH یا @sparticuz/chromium).
   همهٔ درخواست‌های سرور با داده‌های ساختگی پاسخ داده می‌شوند. */
'use strict';
const assert = require('node:assert/strict');
const pup = require('puppeteer-core');
const axe = require('axe-core');
const base = process.env.BASE_URL || 'http://localhost:8000/';
const SCREENS = ['dashboard', 'games', 'results', 'stats', 'users', 'teachers', 'settings'];
const THEMES = ['indigo', 'purple', 'forest', 'morning', 'pink', 'blue'];
const cap = (s) => 'sc' + s.charAt(0).toUpperCase() + s.slice(1);

(async () => {
  const pkg = process.env.CHROME_PATH ? null : require('@sparticuz/chromium'); const chrome = pkg?.default || pkg;
  const browser = await pup.launch({ executablePath: process.env.CHROME_PATH || await chrome.executablePath(), args: chrome?.args || ['--no-sandbox'], headless: true });
  try {
    for (const [width, height] of [[1280, 900], [768, 1024], [390, 844], [320, 740]]) {
      const p = await browser.newPage(); await p.setViewport({ width, height });
      const errors = []; p.on('pageerror', (e) => errors.push(e.message)); p.on('dialog', (d) => d.dismiss());
      await p.setBypassServiceWorker(true);
      await p.evaluateOnNewDocument(() => { localStorage.clear(); localStorage.setItem('hk_no_stats', '1'); });
      await p.setRequestInterception(true);
      p.on('request', (r) => {
        if (r.url().startsWith(base)) return r.continue();
        if (r.url().includes('script.google.com')) {
          const body = JSON.parse(r.postData() || '{}'); let data = { ok: true };
          if (body.action === 'tpLogin') data = { ok: true, token: 'fictional-token', username: 'معلم آزمایشی' };
          if (body.action === 'tpClassGetAll') data = { ok: true, data: { classes: [{ id: 'c1', name: 'پنجم الف', grade: 'پنجم' }], students: [{ id: 's1', classId: 'c1', first: 'سارا', last: 'آزمایشی' }], grades: [], attendance: {} } };
          return r.respond({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify(data) });
        }
        return r.abort();
      });
      await p.goto(base + 'panels/teacher.html', { waitUntil: 'networkidle0' });
      await p.type('#passIn', 'fictional-password'); await p.click('#btnLogin');
      await p.waitForSelector('#appShell:not(.hidden)');
      await p.evaluate(axe.source);
      // رنگ‌ها را پس از پایان گذار پوسته می‌سنجیم، نه وسط آن (axe دربارهٔ رنگ نیمه‌راه خطای کاذب می‌دهد).
      await p.addStyleTag({ content: '*,*::before,*::after{transition:none!important;animation:none!important}' });
      const audit = async (sel, label) => {
        const v = await p.evaluate(async (s) => (await axe.run(document.querySelector(s), { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa'] })).violations.map((x) => x.id + ':' + x.nodes.length), sel);
        assert.deepEqual(v, [], `${width} ${label}: axe`);
      };
      const noOverflow = async (label) => assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `${width} ${label}: horizontal overflow`);

      // هر بخش: راهنمای جداگانه، اولین فرزند همان بخش، بسته به‌طور پیش‌فرض
      for (const s of SCREENS) {
        await p.$eval(`.nav-btn[data-screen="${s}"]`, (b) => b.click());
        const sel = `#${cap(s)} > details.howto`;
        await p.waitForSelector(`#${cap(s)}:not(.hidden)`);
        assert.equal(await p.$eval(sel, (d) => d === d.parentElement.firstElementChild && !d.open), true, `${s}: closed how-to at top`);
        await p.$eval(sel + ' > summary', (e) => e.click());
        const info = await p.$eval(sel, (d) => ({ open: d.open, steps: d.querySelectorAll('ol > li').length, title: d.querySelector('summary').textContent }));
        assert.ok(info.open && info.steps >= 2 && /روش کار/.test(info.title), `${s}: how-to opens with steps`);
        await noOverflow(s);
        if (width === 1280) for (const t of THEMES) {
          await p.evaluate((t) => { const b = document.querySelector(`#themeGrid [data-theme="${t}"]`); if (b) b.click(); else document.body.dataset.theme = t; }, t);
          await new Promise((r) => setTimeout(r, 450)); // پایان گذار رنگ پوسته
          await audit(sel, `${s}/${t}`);
        }
        await p.$eval(sel + ' > summary', (e) => e.click());
      }
      // نقشهٔ پنل در داشبورد به صفحهٔ جداگانهٔ کدها و دفتر معلم اشاره می‌کند
      const map = await p.$eval('#scDashboard > .howto', (d) => d.textContent);
      for (const w of ['کدهای دانش‌آموزان', 'دفتر معلم', 'معلم‌های دفتر', 'آزمون‌ساز']) assert.ok(map.includes(w), `dashboard map mentions ${w}`);

      // صفحهٔ سؤال‌های یک بازی هم راهنمای خودش را دارد (هشدار جایگزینی)
      await p.evaluate(() => showScreen('questions'));
      assert.match(await p.$eval('#scQuestions > .howto', (d) => d.textContent), /همهٔ.*سؤال‌های فعلی/);

      // دکمهٔ راهنما = راهنمای همین بخش
      await p.$eval('.nav-btn[data-screen="results"]', (b) => b.click());
      await p.click('#btnTeacherGuide');
      await p.waitForFunction(() => document.getElementById('btnTeacherGuide').getAttribute('aria-expanded') === 'true');
      assert.equal(await p.$eval('#scResults > .howto', (d) => d.open), true, 'guide button opens current section how-to');
      await p.waitForFunction(() => /نتایج/.test(document.querySelector('#hakimMount').textContent));
      await p.keyboard.press('Escape');
      assert.equal(await p.$eval('#hakimMount', (e) => e.classList.contains('hidden')), true);

      // چاپ: راهنما پنهان
      await p.emulateMediaType('print');
      assert.equal(await p.$eval('#scResults > .howto', (d) => getComputedStyle(d).display), 'none', 'how-to hidden in print');
      await p.emulateMediaType(null);

      // دفتر معلم: هر زبانه راهنمای خودش
      await p.$eval('#btnDaftarNav', (b) => b.click());
      await p.waitForSelector('#dkBody .dk-toolbar, #dkBody .dk-empty');
      for (const tab of ['classes', 'students', 'grades', 'attendance']) {
        await p.$eval(`#dkTabs [data-tab="${tab}"]`, (b) => b.click());
        const sel = `#dkBody > details.howto[data-howto="dk-${tab}"]`;
        await p.waitForSelector(sel);
        await p.$eval(sel + ' > summary', (e) => e.click());
        assert.ok(await p.$eval(sel, (d) => d.open && d.querySelectorAll('li').length >= 3), `daftar ${tab}: how-to`);
        if (width === 1280) await audit(sel, `daftar ${tab}`);
        await noOverflow('daftar ' + tab);
      }
      // باز ماندن پس از بازرسم (مثلاً بعد از تغییر صافی کلاس)
      await p.$eval('#dkTabs [data-tab="classes"]', (b) => b.click());
      assert.equal(await p.$eval('#dkBody > details.howto', (d) => d.open), true, 'daftar how-to stays open across re-render');
      assert.equal(await p.$$eval('#dkBody > details.howto', (d) => d.length), 1);
      await p.keyboard.press('Escape');

      assert.deepEqual(errors, []);
      await p.close();
      console.log(`PASS ${width}: separate how-to for ${SCREENS.length} sections + questions + 4 daftar tabs, guide opens current section, print-hidden, axe×6 themes, no overflow`);
    }
  } finally { await browser.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
