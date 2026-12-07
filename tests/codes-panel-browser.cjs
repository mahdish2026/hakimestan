#!/usr/bin/env node
/* صفحهٔ «🔑 کدهای دانش‌آموزان» (panels/codes.html) در مرورگر واقعی، با سرور واقعی Code.gs روی شبیه‌ساز Apps Script:
   ورود فقط با کد آموزگار، افزودن، فعال/غیرفعال، کد تازه، ویرایش، حذف گروهی، تنظیمات، گزارش (بدون XSS)،
   کارت‌ها، نگهبان «آخرین آموزگار»، راهنمای به‌روزرسانی سرور قدیمی و نبود اسکرول افقی روی گوشی.
   نیاز: node tools/serve.cjs 8000 127.0.0.1 و puppeteer-core (+ CHROME_PATH یا @sparticuz/chromium) */
'use strict';
const assert = require('assert');
const puppeteer = require('puppeteer-core');
const { createServer, sampleSeed } = require('./helpers/gas-mock.cjs');
let axe = null; try { axe = require('axe-core'); } catch (e) { /* اختیاری */ }
const BASE = process.env.BASE_URL || 'http://127.0.0.1:8000/';
const API = 'https://secure.example.test/exec';

async function chromePath() {
  if (process.env.CHROME_PATH) return process.env.CHROME_PATH;
  const c = require('@sparticuz/chromium'); return (c.default || c).executablePath();
}

async function open(browser, srv, opts = {}) {
  const page = await browser.newPage();
  await page.setViewport(opts.viewport || { width: 1280, height: 900 });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('dialog', (d) => d.dismiss());
  await page.evaluateOnNewDocument((api) => { window.HAKIM_SECURE_API = api; window.print = () => { window.__printed = (window.__printed || 0) + 1; }; }, API);
  await page.setRequestInterception(true);
  page.on('request', (req) => {
    if (!req.url().startsWith(API)) return req.continue();
    if (req.method() === 'OPTIONS') return req.respond({ status: 204, headers: { 'access-control-allow-origin': '*' } });
    let out;
    const body = JSON.parse(req.postData() || '{}');
    if (opts.oldServer) out = body.action === 'ping' ? { ok: true, v: '1.0' } : { ok: false, error: 'bad-request' };
    else out = srv.post(body);
    req.respond({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(out) });
  });
  await page.goto(BASE + 'panels/codes.html', { waitUntil: 'load' });
  return { page, errors };
}
const tap = (page, sel) => page.$eval(sel, (el) => el.click());
const type = (page, sel, v) => page.$eval(sel, (el, v) => { el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); }, v);
const visible = (page, sel) => page.$eval(sel, (el) => !el.hidden && el.offsetParent !== null).catch(() => false);
const waitText = (page, sel, txt) => page.waitForFunction((s, t) => { const e = document.querySelector(s); return e && e.textContent.includes(t); }, { timeout: 8000 }, sel, txt);
const okDialog = async (page) => { await page.waitForSelector('.ov [data-close="ok"]', { timeout: 5000 }); await tap(page, '.ov [data-close="ok"]'); };
const rowAct = (page, name, act) => page.evaluate((n, a) => {
  const p = [...document.querySelectorAll('.person')].find((x) => x.querySelector('.who b').textContent === n);
  if (!p) throw new Error('no row ' + n); p.querySelector(`[data-a="${a}"]`).click();
}, name, act);
const codeOf = (srv, name) => (srv.sheets['کدها'].data.find((r) => r[0] === name) || [])[1];

(async () => {
  const browser = await puppeteer.launch({ executablePath: await chromePath(), headless: true, args: ['--no-sandbox', '--disable-gpu'] });
  try {
    // ── سرور قدیمی (۱.۰): راهنمای به‌روزرسانی ──
    {
      const { page, errors } = await open(browser, null, { oldServer: true });
      await page.waitForFunction(() => !document.getElementById('viewUpdate').hidden, { timeout: 8000 });
      assert.ok(await page.$eval('#updWhy', (e) => e.textContent.includes('۱.۱')), 'update view names the needed version');
      const t = await page.evaluate(() => fetch('../server/secure-answers/Code.gs').then((r) => r.text()));
      assert.ok(t.includes("VERSION = '1.1'"), 'the copy button serves the new server code');
      assert.deepStrictEqual(errors, []);
      await page.close();
    }

    const srv = createServer(sampleSeed());
    const { page, errors } = await open(browser, srv);
    await page.waitForFunction(() => !document.getElementById('viewLogin').hidden, { timeout: 8000 });
    await waitText(page, '#serverChip', '۱.۱');
    assert.strictEqual(await page.$$eval('h1', (h) => h.length), 1);

    // کد نادرست و کد دانش‌آموز
    await type(page, '#codeIn', 'nope-nope'); await tap(page, '#btnLogin');
    await waitText(page, '#loginAlert', 'درست نیست');
    await type(page, '#codeIn', 'stdn-dddd'); await tap(page, '#btnLogin');
    await waitText(page, '#loginAlert', 'کد آموزگار نیست');
    assert.strictEqual(await visible(page, '#viewApp'), false);

    // ورود آموزگار
    await type(page, '#codeIn', 'tchr-aaaa-bbbb'); await tap(page, '#btnLogin');
    await page.waitForFunction(() => !document.getElementById('viewApp').hidden, { timeout: 8000 });
    await waitText(page, '#hello', 'مهدی شریفیان');
    assert.strictEqual(await page.$$eval('.person', (p) => p.length), 3);
    assert.ok(await page.$eval('#people', (e) => !/STDN-DDDD/.test(e.textContent)), 'codes are masked by default');
    assert.strictEqual(await page.evaluate(() => sessionStorage.getItem('hakim.codes.admin')), 'TCHRAAAABBBB');
    assert.strictEqual(await page.evaluate(() => localStorage.getItem('hakim.codes.admin')), null, 'not remembered unless asked');

    // افزودن دو نفر (با شماره و فاصلهٔ اضافه)
    await tap(page, '#t-add');
    await type(page, '#names', '۱. علی رضایی\n2) زهرا  کریمی\n\nعلی رضایی');
    await waitText(page, '#namesN', '۲ نفر');
    await tap(page, '#btnAdd');
    await waitText(page, '#madeMsg', '۲ کد تازه');
    assert.ok(codeOf(srv, 'علی رضایی') && codeOf(srv, 'زهرا کریمی'), 'rows written to the sheet');
    assert.strictEqual(srv.post({ action: 'login', code: codeOf(srv, 'زهرا کریمی') }).name, 'زهرا کریمی');
    await page.waitForFunction(() => document.querySelectorAll('.person').length === 5, { timeout: 8000 });

    // غیرفعال کردن سارا با کلید
    await tap(page, '#t-people');
    await rowAct(page, 'سارا احمدی', 'toggle');
    await page.waitForFunction(() => document.querySelector('.toast') && document.querySelector('.toast').textContent.includes('غیرفعال'), { timeout: 8000 });
    assert.strictEqual(srv.post({ action: 'login', code: 'STDN-DDDD' }).error, 'inactive');
    await rowAct(page, 'سارا احمدی', 'toggle');
    await page.waitForFunction(() => document.querySelector('.toast').textContent.includes('فعال شد'), { timeout: 8000 });

    // کد تازه برای سارا
    await rowAct(page, 'سارا احمدی', 'regen'); await okDialog(page);
    await page.waitForSelector('.ov .newcode', { timeout: 8000 });
    const fresh = await page.$eval('.ov .newcode', (e) => e.textContent);
    assert.match(fresh, /^\w{4}-\w{4}$/);
    assert.strictEqual(srv.post({ action: 'login', code: 'STDN-DDDD' }).error, 'code', 'old code dead');
    assert.strictEqual(srv.post({ action: 'login', code: fresh }).name, 'سارا احمدی');
    await okDialog(page); // چاپ کارت
    await page.waitForFunction(() => window.__printed === 1 && document.querySelectorAll('#printArea .pcard').length === 1, { timeout: 5000 });

    // ویرایش نام و انقضا
    await rowAct(page, 'زهرا کریمی', 'edit');
    await page.waitForSelector('.ov #eName');
    await page.$eval('.ov #eName', (e) => { e.value = 'زهرا کریمی‌پور'; });
    await page.evaluate(() => [...document.querySelectorAll('.ov .presets button')].find((b) => b.textContent.includes('سه ماه')).click());
    await okDialog(page);
    await page.waitForFunction(() => [...document.querySelectorAll('.who b')].some((b) => b.textContent === 'زهرا کریمی‌پور'), { timeout: 8000 });
    const zr = srv.sheets['کدها'].data.find((r) => r[0] === 'زهرا کریمی‌پور');
    assert.ok(zr && zr[4] instanceof Date, 'expiry saved');

    // نگهبان آخرین آموزگار
    await rowAct(page, 'مهدی شریفیان', 'toggle');
    await page.waitForFunction(() => document.querySelector('.toast.bad') && document.querySelector('.toast.bad').textContent.includes('آموزگار باید فعال بماند'), { timeout: 8000 });
    assert.strictEqual(srv.sheets['کدها'].data[1][3], true);

    // حذف گروهی
    await page.evaluate(() => ['علی رضایی', 'زهرا کریمی‌پور'].forEach((n) => [...document.querySelectorAll('.person')].find((x) => x.querySelector('.who b').textContent === n).querySelector('.pick').click()));
    await waitText(page, '#bulkN', '۲ نفر');
    await tap(page, '[data-bulk="delete"]'); await okDialog(page);
    await page.waitForFunction(() => document.querySelectorAll('.person').length === 3, { timeout: 8000 });
    assert.ok(!codeOf(srv, 'علی رضایی'));

    // جست‌وجو و صافی
    await type(page, '#q', 'سارا');
    assert.strictEqual(await page.$$eval('.person', (p) => p.length), 1);
    await type(page, '#q', '');
    await tap(page, '[data-f="judge"]');
    assert.strictEqual(await page.$$eval('.person', (p) => p.length), 1);
    await tap(page, '[data-f="all"]');

    // تنظیمات
    await tap(page, '#t-settings');
    await tap(page, 'button[data-s="answers_per_hour"][data-d="1"]');
    await tap(page, '#btnSaveSet');
    await page.waitForFunction(() => document.querySelector('.toast').textContent.includes('تنظیمات ذخیره شد'), { timeout: 8000 });
    assert.strictEqual(srv.sheets['تنظیمات'].data.find((r) => r[0] === 'answers_per_hour')[1], 45);
    assert.ok(await page.$eval('#bank', (t) => t.textContent.includes('حرکت بدن') && t.textContent.includes('۲')));

    // گزارش: جواب خود دانش‌آموز، بدون اجرای HTML
    srv.post({ action: 'answer', code: fresh, lesson: '05', id: 'a-11111111', attempt: '<img src=x onerror="window.__xss=1"> به نظرم استخوان' });
    await tap(page, '#btnRefresh');
    await page.waitForFunction(() => document.querySelector('.toast') && document.querySelector('.toast').textContent.includes('تازه شد'), { timeout: 8000 });
    await tap(page, '#t-log');
    await waitText(page, '#logList', 'به نظرم استخوان');
    assert.strictEqual(await page.evaluate(() => window.__xss), undefined, 'log text is escaped');
    assert.strictEqual(await page.$$eval('#logList img', (i) => i.length), 0);
    await page.select('#logWhat', 'admin');
    await waitText(page, '#logList', 'حذف کد');

    // کارت‌ها
    await tap(page, '#t-cards');
    assert.strictEqual(await page.$$eval('#cardsPrev .pcard', (c) => c.length), 1, 'one active student card');
    await tap(page, '#btnPrint');
    await page.waitForFunction(() => window.__printed === 2, { timeout: 5000 });

    // تازه کردن صفحه: ورود حفظ می‌شود (در همین زبانه)
    await page.reload({ waitUntil: 'load' });
    await page.waitForFunction(() => !document.getElementById('viewApp').hidden, { timeout: 8000 });

    // کد تازه برای خود آموزگار: صفحه با کد تازه ادامه می‌دهد
    await rowAct(page, 'مهدی شریفیان', 'regen'); await okDialog(page);
    await page.waitForSelector('.ov .newcode', { timeout: 8000 });
    const mine = await page.$eval('.ov .newcode', (e) => e.textContent);
    await tap(page, '.ov [data-close="no"]');
    assert.strictEqual(await page.evaluate(() => sessionStorage.getItem('hakim.codes.admin')), mine.replace(/-/g, ''));
    await tap(page, '#btnRefresh');
    await page.waitForFunction(() => document.querySelector('.toast') && document.querySelector('.toast').textContent.includes('تازه شد'), { timeout: 8000 });

    // خروج
    await tap(page, '#btnLogout');
    await page.waitForFunction(() => !document.getElementById('viewLogin').hidden);
    assert.strictEqual(await page.evaluate(() => sessionStorage.getItem('hakim.codes.admin')), null);
    assert.deepStrictEqual(errors, []);
    await page.close();

    // گوشی: ورود خودکار با کد آموزگارِ ذخیره‌شده در درس‌ها، بدون اسکرول افقی
    {
      const m = await open(browser, srv, { viewport: { width: 375, height: 800, isMobile: true, hasTouch: true } });
      await m.page.evaluate((c) => localStorage.setItem('hakim.secure.v1', JSON.stringify({ code: c, name: 'م', role: 'teacher' })), mine);
      await m.page.reload({ waitUntil: 'load' });
      await m.page.waitForFunction(() => !document.getElementById('viewApp').hidden, { timeout: 8000 });
      for (const t of ['people', 'add', 'cards', 'log', 'settings', 'help']) {
        await tap(m.page, '#t-' + t);
        if (t !== 'help') {
          // «روش کار» همان زبانه: بسته به‌طور پیش‌فرض، با کلیک باز می‌شود، قدم‌های شماره‌دار دارد و دسترس‌پذیر است.
          const sel = '#p-' + t + ' > details.howto';
          assert.strictEqual(await m.page.$eval(sel, (d) => d.open), false, `howto closed by default (${t})`);
          await m.page.$eval(sel + ' > summary', (e) => e.click());
          assert.ok(await m.page.$eval(sel, (d) => d.open && d.querySelectorAll('ol > li').length >= 3), `howto opens with steps (${t})`);
          if (axe) {
            await m.page.evaluate(axe.source);
            const v = await m.page.evaluate(async (s) => (await window.axe.run(document.querySelector(s), { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa'] })).violations.map((x) => x.id), sel);
            assert.deepStrictEqual(v, [], `howto a11y (${t})`);
          }
        }
        const over = await m.page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        assert.ok(over <= 1, `no horizontal scroll on mobile (${t}): ${over}px`);
      }
      assert.deepStrictEqual(m.errors, []);
      await m.page.close();
    }
    console.log('PASS: codes panel — teacher-only login, add/toggle/regen/edit/bulk delete, settings, escaped log, cards, last-teacher guard, old-server guide, per-tab how-to, mobile');
  } finally {
    await browser.close();
  }
})().catch((e) => { console.error(e); process.exit(1); });
