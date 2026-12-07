#!/usr/bin/env node
/* مدرسهٔ علوم — پاسخ‌های امن در مرورگر واقعی (با سرور ساختگی)
   - «پله‌پله تا پاسخ» (درس ۵): ۳۸ پرسش با نشانی دقیق؛ پیش از هر پله فکر تازهٔ خود دانش‌آموز، بعد کد، بعد فقط همان یک پله از سرور؛
     صافی صفحه و جست‌وجو، دکمهٔ «📖 صفحهٔ کتاب» و پیوند مستقیم #q=s-…
   - درس‌های ۲ تا ۴ و ۶ تا ۱۲ هم پله دارند؛ راه جایگزین (اگر steps.js نرسد): اول جواب خود دانش‌آموز، بعد فقط همان یک پاسخ از سرور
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
  const calls = [], prog = {};
  const USERS = { STUDENT1: { name: 'سارا', role: 'student' }, TEACHER12345: { name: 'آموزگار', role: 'teacher' } };
  try {
    const page = await browser.newPage();
    await page.evaluateOnNewDocument((api) => { window.HAKIM_SECURE_API = api; try { localStorage.setItem('hakimestan_student_name', 'سارا احمدی'); } catch (e) {} }, API);
    await page.setRequestInterception(true);
    let okSounds = 0, blockSteps = '';
    page.on('request', (req) => {
      if (/\/audio\/ok\.mp3/.test(req.url())) okSounds++;
      // همهٔ درس‌های امن پله دارند؛ برای آزمودن راه جایگزین (اگر steps.js نرسد) آن را این‌جا نمی‌دهیم
      if (blockSteps && req.url().endsWith(blockSteps)) return req.respond({ status: 200, contentType: 'text/javascript', body: '/* blocked by test */' });
      if (!req.url().startsWith(API)) return req.continue();
      if (req.method() === 'OPTIONS') return req.respond({ status: 204, headers: { 'access-control-allow-origin': '*' } });
      const b = JSON.parse(req.postData() || '{}'); calls.push(b);
      const u = USERS[b.code]; let r;
      if (!u) r = { ok: false, error: 'code' };
      else if (b.action === 'login') r = { ok: true, name: u.name, role: u.role };
      else if (b.action === 'step') {
        const had = prog[b.id] || 0;
        r = !(b.attempt && b.attempt.length >= 2) && u.role === 'student' ? { ok: false, error: 'attempt' } : b.step > had + 1 ? { ok: false, error: 'order', next: had + 1 } : { ok: true, step: b.step, text: 'متن پلهٔ ' + b.step, last: b.step === 4 };
        if (r.ok && b.step > had) prog[b.id] = b.step;
      } else if (b.action === 'answer') r = b.attempt && b.attempt.length >= 2 ? { ok: true, answer: 'پاسخ سرور برای ' + b.id } : { ok: false, error: 'attempt' };
      else if (b.action === 'quiz') r = { ok: true, correct: b.choice.length % 2 === 0, answer: b.choice.length % 2 === 0 ? b.choice : undefined };
      else if (b.action === 'lessonAll') r = u.role === 'teacher' ? { ok: true, answers: [{ id: 'a-00000000', page: '۳۵', q: 'پرسش نمونه', a: 'کلید نمونه' }], quiz: [{ id: 'q-00000000', q: 'سؤال', correct: 'درست' }], steps: [{ id: 's-00000000', page: '۳۶', sec: 'متن درس', n: '۱', q: 'پرسش پله', steps: ['ر یک', 'ر دو', 'کوتاه نمونه', 'کامل نمونه'] }] } : { ok: false, error: 'teacher-only' };
      req.respond({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(r) });
    });
    const tap = (sel) => page.$eval(sel, (e) => e.click());
    page.type = (sel, text) => page.$eval(sel, (e, t) => { e.focus(); e.value += t; e.dispatchEvent(new Event('input', { bubbles: true })); }, text);
    const errors = []; page.on('pageerror', (e) => errors.push(String(e)));
    await page.goto(BASE + 'games/oloom5-d05.html', { waitUntil: 'networkidle2', timeout: 60000 });
    await page.waitForSelector('.ol-tabs button[data-p="ans"]');

    // داده‌های عمومی هیچ پاسخ و راهنمایی‌ای ندارند
    const pub = await page.evaluate(() => { const s = document.documentElement.outerHTML; return { leak: /"a":"|"h1":|"f":"/.test(s) }; });
    assert.ok(!pub.leak, 'no answers or hints in the page');

    // ── پله‌پله تا پاسخ (درس ۵) ──
    await tap('.ol-tabs button[data-p="ans"]');
    await page.waitForSelector('#stList .st-q');
    assert.equal(await page.$$eval('#stList .st-q', (x) => x.length), 38, 'every book question of pp. 35–44 is listed');
    assert.equal(await page.$('#olAnsAll'), null, 'no «show all answers» button');
    assert.equal(await page.$$eval('#stList .st-step', (x) => x.length), 0, 'no step is open before asking');
    const F = '#stList .st-q[data-st="s-d9efe866"]';
    assert.match(await page.$eval(F + ' .st-addr', (e) => e.textContent), /علوم پنجم.*درس ۵.*صفحهٔ ۳۵/, 'precise address');
    // بدون نوشتن فکر خود: هیچ درخواستی نمی‌رود
    await tap(F + ' .st-go');
    assert.match(await page.$eval(F + ' .st-msg', (e) => e.textContent), /جواب خودت/);
    assert.equal(calls.length, 0, 'no request before the student writes');
    // فکر خود ← پنجرهٔ کد ← کد نادرست ← کد درست ← فقط پلهٔ ۱
    await page.type(F + ' .st-try', 'با ماهیچه و استخوان');
    await tap(F + ' .st-go');
    await page.waitForSelector('.sec-dlg #secCode');
    await page.type('#secCode', 'wrong-code-x');
    await tap('.sec-dlg button[type=submit]');
    await page.waitForFunction(() => /درست نیست/.test(document.querySelector('.sec-dlg .sec-msg').textContent));
    await page.$eval('#secCode', (e) => { e.value = ''; });
    await page.type('#secCode', 'student1');
    await tap('.sec-dlg button[type=submit]');
    const nOpen = (n) => page.waitForFunction((s, n) => document.querySelectorAll(s + ' .st-step').length === n, { timeout: 10000 }, F, n);
    await nOpen(1);
    assert.equal(await page.$('.sec-ov'), null, 'dialog closed');
    assert.match(await page.$eval(F + ' .st-step', (e) => e.textContent), /فکر تو: با ماهیچه و استخوان.*راهنمایی ۱: متن پلهٔ 1/);
    let st = calls.filter((c) => c.action === 'step');
    assert.equal(st.length, 1, 'exactly one step per request');
    assert.deepEqual([st[0].lesson, st[0].code, st[0].id, st[0].step, st[0].attempt], ['05', 'STUDENT1', 's-d9efe866', 1, 'با ماهیچه و استخوان']);
    assert.equal(await page.$$eval(F + ' .st-stairs li.on', (x) => x.length), 1);
    // پلهٔ بعد: فکر تازه لازم است (خالی یا تکراری ← درخواستی نمی‌رود)
    await tap(F + ' .st-go');
    assert.match(await page.$eval(F + ' .st-msg', (e) => e.textContent), /فکر تازه/);
    await page.type(F + ' .st-try', 'با  ماهیچه و استخوان');
    await tap(F + ' .st-go');
    assert.match(await page.$eval(F + ' .st-msg', (e) => e.textContent), /فکر تازه/);
    assert.equal(calls.filter((c) => c.action === 'step').length, 1, 'same attempt is not sent again');
    for (let n = 2; n <= 4; n++) {
      await page.$eval(F + ' .st-try', (e) => { e.value = ''; });
      await page.type(F + ' .st-try', 'فکر شمارهٔ ' + n);
      await tap(F + ' .st-go');
      await nOpen(n);
    }
    assert.ok(await page.$eval(F + ' .st-ask', (e) => e.hidden), 'after the full answer no more steps');
    const done = await page.$eval(F + ' .st-done', (e) => e.textContent);
    assert.match(done, /مقایسه کن/);
    assert.doesNotMatch(done, /آفرین(?!ش)|درست گفتی/, 'opening steps is not praise: the attempt is never graded');
    assert.equal(okSounds, 0, 'the «آفرین، درست گفتی» voice never plays when a step opens');
    st = calls.filter((c) => c.action === 'step');
    assert.deepEqual(st.map((c) => c.step), [1, 2, 3, 4], 'steps are asked in order, one at a time');
    assert.deepEqual(st.map((c) => c.attempt), ['با ماهیچه و استخوان', 'فکر شمارهٔ 2', 'فکر شمارهٔ 3', 'فکر شمارهٔ 4']);
    assert.match(await page.$eval('#p-ans [data-secbar]', (e) => e.textContent), /سارا/);
    assert.ok(await page.$eval('#secKeyRow', (e) => e.hidden), 'student: no teacher key button');

    // جست‌وجو و صافی صفحه
    await tap('.st-chip[data-pg="۴۰"]');
    const vis = await page.$$eval('#stList .st-q:not([hidden]) .st-addr .pg', (x) => x.map((e) => e.textContent));
    assert.ok(vis.length >= 3 && vis.every((t) => t.includes('۴۰')), 'page filter shows only page 40');
    await tap('.st-chip[data-pg=""]');
    await page.type('#stSearch', 'جمجمه');
    const hits = await page.$$eval('#stList .st-q:not([hidden]) .st-qq', (x) => x.map((e) => e.textContent));
    assert.ok(hits.length >= 1 && hits.every((t) => /جمجمه/.test(t)), 'search finds questions by text');
    await page.$eval('#stSearch', (e) => { e.value = ''; e.dispatchEvent(new Event('input', { bubbles: true })); });

    // 📖 صفحهٔ کتاب: همان صفحه و همان پرسش، با همان پله‌های بازشده
    await tap(F + ' .st-book');
    await page.waitForFunction(() => document.querySelector('#p-book').classList.contains('on') && /۳۵/.test(document.querySelector('#bkPage .bk-no').textContent));
    assert.equal(await page.$$eval('#bkPage .st-q[data-st="s-d9efe866"] .st-step', (x) => x.length), 4, 'book page shows the same opened steps');
    await page.waitForSelector('#bkPage .hl');
    // پرسش بدون شمارهٔ بلوک (مرحله‌های کاوشگری) در صفحهٔ ۳۶ کتاب هم هست
    await page.evaluate(() => [...document.querySelectorAll('#bkNav .bk-pg')].find((b) => b.textContent.includes('۳۶')).click());
    await page.waitForSelector('#bkPage .st-extra .st-q[data-st="s-44c94435"]');
    assert.equal(await page.$('#bkPage .sec-go'), null, 'book pages use steps, not one-shot answers');

    // 🔗 پیوند مستقیم
    await tap('.ol-tabs button[data-p="ans"]');
    await tap('#stList .st-q[data-st="s-78994ac0"] .st-link');
    assert.equal(await page.evaluate(() => location.hash), '#q=s-78994ac0');
    await page.goto(BASE + 'games/oloom5-d05.html#q=s-09803a9f', { waitUntil: 'networkidle2', timeout: 60000 });
    await page.waitForFunction(() => document.querySelector('#p-ans').classList.contains('on'));
    await page.waitForSelector('#q-s-09803a9f.hl');
    assert.ok(await page.$eval('#q-s-09803a9f', (e) => { const r = e.getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0; }), 'permalink scrolls to the question');

    // ── درس‌های ۲ تا ۴ و ۶ تا ۱۲ هم «پله‌پله تا پاسخ» دارند: همهٔ پرسش‌ها، بی‌دکمهٔ «همهٔ پاسخ‌ها»، بی‌هیچ پلهٔ باز ──
    for (const [d, n, addr] of [['06', 33, /درس ۶.*صفحهٔ ۴۵/], ['07', 30, /درس ۷.*صفحهٔ ۵۳/], ['08', 27, /درس ۸.*صفحهٔ ۶۳/], ['09', 35, /درس ۹.*صفحهٔ ۶۹/], ['10', 36, /درس ۱۰.*صفحهٔ ۷۹/], ['11', 29, /درس ۱۱.*صفحهٔ ۸۹/], ['12', 25, /درس ۱۲.*صفحهٔ ۹۹/], ['02', 29, /درس ۲.*صفحهٔ ۷/], ['03', 33, /درس ۳.*صفحهٔ ۱۷/], ['04', 32, /درس ۴.*صفحهٔ ۲۵/]]) {
      await page.goto(BASE + 'games/oloom5-d' + d + '.html', { waitUntil: 'networkidle2', timeout: 60000 });
      assert.ok(!(await page.evaluate(() => /"h1":|"f":"/.test(document.documentElement.outerHTML))), 'd' + d + ': no hints or answers in the page');
      await tap('.ol-tabs button[data-p="ans"]');
      await page.waitForSelector('#stList .st-q');
      assert.equal(await page.$$eval('#stList .st-q', (x) => x.length), n, 'd' + d + ': every book question is listed');
      assert.equal(await page.$('#olAnsAll'), null, 'd' + d + ': no «show all answers» button');
      assert.equal(await page.$$eval('#stList .st-step', (x) => x.length), 0, 'd' + d + ': no step open before asking');
      assert.match(await page.$eval('#stList .st-q .st-addr', (e) => e.textContent), addr, 'd' + d + ': precise address of the first question');
    }

    // ── راه جایگزین: اگر steps.js درسی نرسد، همان یک پاسخ پس از جواب خود ──
    blockSteps = 'oloom5/d04/steps.js';
    await page.setBypassServiceWorker(true); // نسخهٔ پیش‌بارگذاری‌شدهٔ کارگر خدمت هم نرسد
    await page.goto(BASE + 'games/oloom5-d04.html', { waitUntil: 'networkidle2', timeout: 60000 });
    assert.equal(await page.$('#stList'), null, 'without steps.js the lesson falls back to one-shot answers');
    await tap('.ol-tabs button[data-p="ans"]');
    await page.waitForSelector('#olAns .sec-q');
    const first = '#olAns .sec-q:first-child';
    await page.type(first + ' .sec-try', 'فکر می‌کنم');
    await tap(first + ' .sec-go');
    await page.waitForFunction((s) => { const a = document.querySelector(s + ' .sec-a'); return a && !a.hidden && a.textContent.startsWith('پاسخ سرور برای a-'); }, { timeout: 10000 }, first);
    const ans = calls.filter((c) => c.action === 'answer');
    assert.equal(ans.length, 1, 'exactly one answer request');
    assert.equal(ans[0].lesson, '04'); assert.equal(ans[0].code, 'STUDENT1'); assert.match(ans[0].id, /^a-[0-9a-f]{8}$/);
    assert.equal(okSounds, 0, 'answers tab (fallback, no steps.js): seeing an answer never says «آفرین، درست گفتی»');
    blockSteps = ''; await page.setBypassServiceWorker(false);
    await page.goto(BASE + 'games/oloom5-d05.html', { waitUntil: 'networkidle2', timeout: 60000 });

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
    await page.waitForFunction(() => /کامل نمونه/.test(document.querySelector('#secKey').textContent));
    assert.match(await page.$eval('#secKey', (e) => e.textContent), /راهنمایی ۱: ر یک.*پاسخ کامل: کامل نمونه/, 'teacher key lists all four steps');
    assert.match(await page.$eval('#secKey', (e) => e.textContent), /محرمانه/);
    assert.deepEqual(errors, [], 'no page errors on the secure lesson');

    // درس ۱: نمونهٔ باز — همان «پله‌پله تا پاسخ»، بدون کد و بدون سرور
    await page.evaluate(() => localStorage.removeItem('hakim.secure.v1'));
    const before = calls.length;
    await page.goto(BASE + 'games/oloom5-d01.html', { waitUntil: 'networkidle2', timeout: 60000 });
    await tap('.ol-tabs button[data-p="ans"]');
    await page.waitForSelector('#stList .st-q');
    assert.equal(await page.$$eval('#stList .st-q', (x) => x.length), 17, 'demo lesson: every book question of pp. 1–6 is listed');
    assert.equal(await page.$$eval('#olAns [data-secbar], #olAns #secKeyRow', (x) => x.length), 0, 'demo lesson: no code bar, no teacher key');
    assert.match(await page.$eval('#stList .st-q .st-addr', (e) => e.textContent), /علوم پنجم.*درس ۱.*صفحهٔ ۱/, 'demo lesson: precise address');
    assert.equal(await page.$$eval('#stList .st-page', (x) => x.length), 6, 'demo lesson: pages 1 to 6');
    const okBeforeDemo = okSounds;
    const D1 = `#stList .st-q[data-st="${await page.$eval('#stList .st-q', (e) => e.getAttribute('data-st'))}"]`;
    const P3 = await page.$$eval('#stList .st-q', (x) => x.find((e) => /۱۶ در ۶|۱۶ و عرض ۶|راهنمای کتاب، دو فرفره/.test(e.textContent)).getAttribute('data-st'));
    const Q3 = `#stList .st-q[data-st="${P3}"]`;
    assert.match(await page.$eval(Q3 + ' .st-addr', (e) => e.textContent), /صفحهٔ ۳.*فرفره بسازید/, 'demo lesson: pinwheel-making steps on p. 3');
    await tap(Q3 + ' .st-go');
    assert.match(await page.$eval(Q3 + ' .st-msg', (e) => e.textContent), /جواب خودت/, 'demo lesson: attempt first');
    for (let n = 1; n <= 4; n++) {
      await page.$eval(Q3 + ' .st-try', (e) => { e.value = ''; });
      await page.type(Q3 + ' .st-try', 'فکر من ' + n);
      await tap(Q3 + ' .st-go');
      await page.waitForFunction((s, n) => document.querySelectorAll(s + ' .st-step').length === n, { timeout: 5000 }, Q3, n);
    }
    assert.match(await page.$eval(Q3, (e) => e.textContent), /پاسخ کامل:.*۱۶.*۶.*گیره/, 'demo lesson: full pinwheel instructions');
    assert.ok(await page.$eval(Q3 + ' .st-ask', (e) => e.hidden), 'demo lesson: done after four steps');
    assert.equal(await page.$$eval(D1 + ' .st-step', (x) => x.length), 0, 'other questions stay closed');
    assert.equal(calls.length, before, 'demo lesson never calls the server');
    await new Promise((r) => setTimeout(r, 300));
    assert.equal(okSounds, okBeforeDemo, 'open demo lesson: revealing an answer never says «آفرین، درست گفتی»');
    assert.deepEqual(errors, [], 'no page errors');
    console.log('PASS: secure answers — step-by-step (attempt before every step, in order, address/filter/search/book/permalink), attempt first, personal code, one answer per request, server-checked quiz, teacher-only key, open demo lesson.');
  } finally { await browser.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
