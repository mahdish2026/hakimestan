#!/usr/bin/env node
/* مدرسهٔ علوم — پاسخ‌های امن در مرورگر واقعی (با سرور ساختگی)
   - درس امن (۵): بدون کد پاسخی نیست؛ اول جواب خود دانش‌آموز، بعد کد، بعد فقط همان یک پاسخ از سرور
   - آزمون امن: درستیِ گزینه از سرور می‌آید، نه از ترتیب گزینه‌ها
   - کد آموزگار: کلید کامل درس؛ کد دانش‌آموز: نه
   - درس ۱ نمونهٔ باز است و بدون کد کار می‌کند
   نیاز: node tools/serve.cjs 8000 127.0.0.1 و puppeteer-core (+ CHROME_PATH یا @sparticuz/chromium) */
'use strict';
const assert = require('assert');
const puppeteer = require('puppeteer-core');
const BASE = process.env.BASE_URL || 'http://127.0.0.1:8000/';
const API = 'https://secure.example.test/exec';

async function chromePath() {
  if (process.env.CHROME_PATH) return process.env.CHROME_PATH;
  const c = require('@sparticuz/chromium'); return (c.default || c).executablePath();
}

(async () => {
  const browser = await puppeteer.launch({ executablePath: await chromePath(), headless: true, args: ['--no-sandbox', '--disable-gpu', '--autoplay-policy=no-user-gesture-required'] });
  const calls = [];
  const USERS = { STUDENT1: { name: 'سارا', role: 'student' }, TEACHER12345: { name: 'آموزگار', role: 'teacher' } };
  try {
    const page = await browser.newPage();
    await page.evaluateOnNewDocument((api) => { window.HAKIM_SECURE_API = api; try { localStorage.setItem('hakimestan_student_name', 'سارا احمدی'); } catch (e) {} }, API);
    await page.setRequestInterception(true);
    page.on('request', (req) => {
      if (!req.url().startsWith(API)) return req.continue();
      if (req.method() === 'OPTIONS') return req.respond({ status: 204, headers: { 'access-control-allow-origin': '*' } });
      const b = JSON.parse(req.postData() || '{}'); calls.push(b);
      const u = USERS[b.code]; let r;
      if (!u) r = { ok: false, error: 'code' };
      else if (b.action === 'login') r = { ok: true, name: u.name, role: u.role };
      else if (b.action === 'answer') r = b.attempt && b.attempt.length >= 2 ? { ok: true, answer: 'پاسخ سرور برای ' + b.id } : { ok: false, error: 'attempt' };
      else if (b.action === 'quiz') r = { ok: true, correct: b.choice.length % 2 === 0, answer: b.choice.length % 2 === 0 ? b.choice : undefined };
      else if (b.action === 'lessonAll') r = u.role === 'teacher' ? { ok: true, answers: [{ id: 'a-00000000', page: '۳۵', q: 'پرسش نمونه', a: 'کلید نمونه' }], quiz: [{ id: 'q-00000000', q: 'سؤال', correct: 'درست' }] } : { ok: false, error: 'teacher-only' };
      req.respond({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(r) });
    });
    const tap = (sel) => page.$eval(sel, (e) => e.click());
    page.type = (sel, text) => page.$eval(sel, (e, t) => { e.focus(); e.value += t; e.dispatchEvent(new Event('input', { bubbles: true })); }, text);
    const errors = []; page.on('pageerror', (e) => errors.push(String(e)));
    await page.goto(BASE + 'games/oloom5-d05.html', { waitUntil: 'networkidle2', timeout: 60000 });
    await page.waitForSelector('.ol-tabs button[data-p="ans"]');

    // داده‌های عمومی هیچ پاسخی ندارند
    const pub = await page.evaluate(() => { const s = document.documentElement.outerHTML; return { leak: /"a":"/.test(s) }; });
    assert.ok(!pub.leak, 'no answers in the page');

    await tap('.ol-tabs button[data-p="ans"]');
    await page.waitForSelector('#olAns .sec-q');
    assert.equal(await page.$('#olAnsAll'), null, 'no «show all answers» button');
    const first = '#olAns .sec-q:first-child';
    // بدون نوشتن جواب: پاسخی نیست و درخواستی هم نمی‌رود
    await tap(first + ' .sec-go');
    assert.match(await page.$eval(first + ' .sec-msg', (e) => e.textContent), /جواب خودت/);
    assert.equal(calls.length, 0, 'no request before the student writes an answer');
    // جواب خود دانش‌آموز ← پنجرهٔ کد ← کد نادرست ← کد درست ← همان یک پاسخ
    await page.type(first + ' .sec-try', 'فکر می‌کنم استخوان');
    await tap(first + ' .sec-go');
    await page.waitForSelector('.sec-dlg #secCode');
    await page.type('#secCode', 'wrong-code-x');
    await tap('.sec-dlg button[type=submit]');
    await page.waitForFunction(() => /درست نیست/.test(document.querySelector('.sec-dlg .sec-msg').textContent));
    await page.$eval('#secCode', (e) => { e.value = ''; });
    await page.type('#secCode', 'student1');
    await tap('.sec-dlg button[type=submit]');
    await page.waitForFunction((s) => { const a = document.querySelector(s + ' .sec-a'); return a && !a.hidden && a.textContent.startsWith('پاسخ سرور برای a-'); }, { timeout: 10000 }, first);
    assert.equal(await page.$('.sec-ov'), null, 'dialog closed');
    const ans = calls.filter((c) => c.action === 'answer');
    assert.equal(ans.length, 1, 'exactly one answer request');
    assert.equal(ans[0].lesson, '05'); assert.equal(ans[0].code, 'STUDENT1'); assert.match(ans[0].id, /^a-[0-9a-f]{8}$/); assert.equal(ans[0].attempt, 'فکر می‌کنم استخوان');
    assert.match(await page.$eval('#p-ans [data-secbar]', (e) => e.textContent), /سارا/);
    // دانش‌آموز کلید کامل را نمی‌بیند
    assert.ok(await page.$eval('#secKeyRow', (e) => e.hidden), 'student: no teacher key button');

    // آزمون امن
    await tap('.ol-tabs button[data-p="quiz"]');
    await page.waitForSelector('#olQStart');
    await tap('#olQStart');
    await page.waitForSelector('#olQuiz .ol-opt');
    const opts = await page.$$eval('#olQuiz .ol-opt', (b) => b.map((x) => x.textContent));
    const even = opts.findIndex((t) => t.length % 2 === 0), odd = opts.findIndex((t) => t.length % 2 === 1);
    if (odd >= 0) {
      await page.$$eval('#olQuiz .ol-opt', (b, i) => b[i].click(), odd);
      await page.waitForFunction(() => /دوباره فکر کن/.test(document.querySelector('#olQMsg').textContent));
    }
    if (even >= 0) {
      await page.$$eval('#olQuiz .ol-opt', (b, i) => b[i].click(), even);
      await page.waitForFunction(() => /آفرین/.test(document.querySelector('#olQMsg').textContent) && !document.querySelector('#olQNext').hidden);
    }
    const qc = calls.filter((c) => c.action === 'quiz');
    assert.ok(qc.length >= 1 && qc.every((c) => /^q-[0-9a-f]{8}$/.test(c.id) && c.code === 'STUDENT1'), 'quiz checked on the server');

    // کد آموزگار ← کلید کامل
    await page.evaluate(() => localStorage.setItem('hakim.secure.v1', JSON.stringify({ code: 'TEACHER12345', name: 'آموزگار', role: 'teacher' })));
    await page.reload({ waitUntil: 'networkidle2' });
    await tap('.ol-tabs button[data-p="ans"]');
    await page.waitForSelector('#secKeyRow:not([hidden]) #secKeyBtn');
    await tap('#secKeyBtn');
    await page.waitForFunction(() => /کلید نمونه/.test(document.querySelector('#secKey').textContent));
    assert.match(await page.$eval('#secKey', (e) => e.textContent), /محرمانه/);
    assert.deepEqual(errors, [], 'no page errors on the secure lesson');

    // درس ۱: نمونهٔ باز، بدون کد
    const before = calls.length;
    await page.goto(BASE + 'games/oloom5-d01.html', { waitUntil: 'networkidle2', timeout: 60000 });
    await tap('.ol-tabs button[data-p="ans"]');
    await page.waitForSelector('#olAns .ol-ans button');
    await tap('#olAns .ol-ans button');
    assert.ok(await page.$eval('#olAns .ol-ans .a', (e) => !e.hidden && e.textContent.length > 5), 'demo lesson answers open without a code');
    assert.equal(calls.length, before, 'demo lesson never calls the server');
    assert.deepEqual(errors, [], 'no page errors');
    console.log('PASS: secure answers — attempt first, personal code, one answer per request, server-checked quiz, teacher-only key, open demo lesson.');
  } finally { await browser.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
