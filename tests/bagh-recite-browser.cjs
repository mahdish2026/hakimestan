// Serve the repo on localhost:8000. Install puppeteer-core and @sparticuz/chromium, or supply CHROME_PATH.
// باغ آیه‌ها: کنار هر سطر روان‌خوانی «🔊 گوش بده» هست و همان سطر را پخش می‌کند؛ «گوش دادن به همهٔ آیه‌ها» سطرها را
// پشت سر هم با برجسته‌سازی پخش می‌کند؛ «همراه قاری» با رسیدن به هر سطر صدایش را خودکار پخش می‌کند؛ پیام قرآنی هم صدا دارد.
'use strict';
const assert = require('node:assert/strict');
const BASE = 'http://localhost:8000/';

(async () => {
  const pup = require('puppeteer-core');
  const pkg = process.env.CHROME_PATH ? null : require('@sparticuz/chromium');
  const chrome = pkg?.default || pkg;
  const browser = await pup.launch({ executablePath: process.env.CHROME_PATH || await chrome.executablePath(), args: [...(chrome?.args || ['--no-sandbox']), '--autoplay-policy=no-user-gesture-required'], protocolTimeout: 120000 });
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.setViewport({ width: 390, height: 800 });
    await page.setBypassServiceWorker(true);
    await page.evaluateOnNewDocument(() => {
      localStorage.setItem('hakimestan_student_name', 'مبین');
      localStorage.setItem('hk_no_stats', '1');
      // پخش واقعی در Chromium بی‌سر کُند/بی‌صداست؛ پخش را شبیه‌سازی می‌کنیم و منبع هر پخش را ثبت می‌کنیم.
      window.__plays = [];
      const P = HTMLMediaElement.prototype;
      P.play = function () {
        window.__plays.push(this.src.replace(location.origin, ''));
        Object.defineProperty(this, 'paused', { value: false, configurable: true });
        clearTimeout(this.__t);
        const self = this;
        this.__t = setTimeout(() => { Object.defineProperty(self, 'paused', { value: true, configurable: true }); self.onended && self.onended(); }, window.__clipMs || 60);
        return Promise.resolve();
      };
      P.pause = function () { clearTimeout(this.__t); Object.defineProperty(this, 'paused', { value: true, configurable: true }); };
    });
    await page.goto(BASE + 'games/quran5-bagh.html', { waitUntil: 'networkidle0' });
    // ۰) دکمهٔ «ادامه» صفحهٔ اول در موبایل زیر دایرهٔ تزئینی پنهان نماند و با کلیک واقعی درس را باز کند
    await page.waitForSelector('#goNext');
    const top = await page.$eval('#goNext', (b) => { b.scrollIntoView({ block: 'center' }); const r = b.getBoundingClientRect(); const t = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return t === b || b.contains(t); });
    assert.ok(top, '#goNext must be the top element at its centre (not covered by decoration)');
    await page.click('#goNext');
    await page.waitForSelector('.bg-lines li', { timeout: 5000 });
    assert.ok(await page.$eval('.bg-lines li[data-i="4"] .bg-lref', (x) => x.textContent.includes('رعد')), 'lesson 1 shows the book line from Ra\'d 28 with its surah tag');
    await page.evaluate(() => window.BaghApp.openLesson(1, 0)); // درس ۲: لقمان ۱۶ تا ۱۹ (سطرهای بخشی از آیه)
    await page.waitForSelector('.bg-lines [data-say]');
    const n = await page.$$eval('.bg-lines li', (x) => x.length);
    assert.equal(await page.$$eval('.bg-lines [data-say]', (x) => x.length), n, 'every reading line needs its own listen button');

    // ۱) یک سطر: دکمهٔ «گوش بده» همان سطر را پخش و برجسته می‌کند
    await page.evaluate(() => { window.__clipMs = 400; });
    await page.click('.bg-lines li[data-i="2"] [data-say]');
    assert.equal(await page.evaluate(() => window.__plays.at(-1)), '/games/quran5-bagh/audio/afasy/L02-2.mp3');
    assert.ok(await page.$eval('.bg-lines li[data-i="2"]', (li) => li.classList.contains('reciting') && li.querySelector('[data-say]').getAttribute('aria-pressed') === 'true'));
    await page.click('.bg-lines li[data-i="2"] [data-say]'); // دوباره = توقف
    assert.equal(await page.$$eval('.reciting', (x) => x.length), 0, 'second press stops the recitation');

    // ۲) گوش دادن به همهٔ آیه‌ها: پشت سر هم، به ترتیب سطرها
    await page.evaluate(() => { window.__plays = []; window.__clipMs = 50; });
    await page.click('#rdAll');
    await page.waitForFunction((k) => window.__plays.length >= k && document.getElementById('rdAll').getAttribute('aria-pressed') === 'false', { timeout: 15000 }, n);
    assert.deepEqual(await page.evaluate(() => window.__plays.slice()), Array.from({ length: n }, (_, i) => '/games/quran5-bagh/audio/afasy/L02-' + i + '.mp3'));

    // ۳) همراه قاری: با شروع و هر «خواندم»، صدای سطر جاری پخش می‌شود؛ زمانِ همراه قاری به‌عنوان رکورد ثبت نمی‌شود
    assert.equal(await page.$eval('#rdFollow', (x) => x.checked), true, 'follow-the-reciter is on by default');
    await page.evaluate(() => { window.__plays = []; window.__clipMs = 3000; });
    // «خواندم» با اسکرولِ نرم به سطر بعد می‌رود؛ کلیکِ واقعی وسطِ اسکرول ممکن است جای دیگری بخورد (علّتِ شکستِ گاه‌به‌گاهِ CI).
    // پس پیش از هر کلیک صبر می‌کنیم دکمه فعال شود و جایش دو قابِ پشت سر هم ثابت بماند.
    const settle = (sel) => page.waitForFunction((q) => {
      const b = document.querySelector(q); if (!b || b.disabled) return false;
      const r = b.getBoundingClientRect(), hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
      const y = Math.round(r.top), ok = window.__lastY === y && window.__lastQ === q && Boolean(hit) && (hit === b || b.contains(hit));
      window.__lastY = y; window.__lastQ = q; return ok;
    }, { timeout: 8000, polling: 'raf' }, sel);
    // کلیکِ واقعی روی «خواندم» سطر i، و صبر تا سطر واقعاً «خوانده‌شده» شود
    const clickDid = async (i) => {
      const did = `.bg-lines li[data-i="${i}"] [data-did]`;
      await settle(did);
      await page.click(did);
      await page.waitForFunction((k) => document.querySelector(`.bg-lines li[data-i="${k}"]`).classList.contains('done'), { timeout: 3000 }, i);
    };
    await page.click('#rdStart');
    for (let i = 0; i < n; i++) {
      const want = '/games/quran5-bagh/audio/afasy/L02-' + i + '.mp3';
      await page.waitForFunction((w) => window.__plays.at(-1) === w, { timeout: 5000 }, want).catch(() => {});
      assert.equal(await page.evaluate(() => window.__plays.at(-1)), want, 'line ' + i + ' plays when reached');
      assert.ok(await page.$eval(`.bg-lines li[data-i="${i}"]`, (li) => li.classList.contains('cur') && li.classList.contains('reciting')));
      await clickDid(i);
    }
    assert.equal(await page.$$eval('.reciting', (x) => x.length), 0, 'recitation stops when reading is finished');
    assert.match(await page.$eval('#fb', (x) => x.textContent), /همراه قاری/);
    assert.equal(await page.evaluate(() => window.BaghApp.getState().best.L2), undefined, 'times with the reciter are not saved as reading records');

    // ۴) بدون همراه قاری: صدایی خودکار پخش نمی‌شود و زمان ثبت می‌شود
    await page.click('#rdFollow');
    await page.evaluate(() => { window.__plays = []; });
    await page.click('#rdStart');
    for (let i = 0; i < n; i++) await clickDid(i);
    assert.equal(await page.evaluate(() => window.__plays.length), 0);
    assert.ok(await page.evaluate(() => window.BaghApp.getState().best.L2 >= 1));
    assert.equal(await page.evaluate(() => window.BaghApp.getState().follow), false, 'the follow choice is remembered');

    // ۵) پیام قرآنی هم صدای خودش را دارد
    await page.evaluate(() => { const L = window.BaghData.lessons[1]; window.BaghApp.openLesson(1, window.BaghApp.actsOf(L).indexOf('message')); });
    await page.waitForSelector('#msgBox [data-say]');
    await page.click('#msgBox [data-say]');
    assert.equal(await page.evaluate(() => window.__plays.at(-1)), '/games/quran5-bagh/audio/afasy/L02-m.mp3');
    assert.match(await page.$eval('.bg-credit', (x) => x.textContent), /العفاسی/);

    // ۶) انتخاب قاری: چهار قاری؛ با انتخاب منشاوی، پخش جاری با صدای منشاوی ادامه می‌یابد و انتخاب ذخیره می‌شود
    assert.equal(await page.$$eval('#msgBox ~ .bg-reciters [role="radio"]', (x) => x.length), 4);
    assert.ok(await page.$eval('#msgBox', (x) => x.classList.contains('reciting')), 'message is still being recited (3 s clip)');
    await page.click('[data-rc="minshawi"]');
    assert.equal(await page.evaluate(() => window.__plays.at(-1)), '/games/quran5-bagh/audio/minshawi/L02-m.mp3', 'switching reciter replays with the new voice');
    assert.equal(await page.$eval('[data-rc="minshawi"]', (b) => b.getAttribute('aria-checked')), 'true');
    assert.match(await page.$eval('.bg-credit', (x) => x.textContent), /منشاوی/);
    assert.equal(await page.evaluate(() => window.BaghApp.getState().reciter), 'minshawi');
    await page.evaluate(() => window.BaghApp.openLesson(0, 0));
    await page.waitForSelector('.bg-lines [data-say]');
    assert.equal(await page.$eval('[data-rc="minshawi"]', (b) => b.getAttribute('aria-checked')), 'true', 'choice persists across lessons');
    await page.click('.bg-lines li[data-i="0"] [data-say]');
    assert.equal(await page.evaluate(() => window.__plays.at(-1)), '/games/quran5-bagh/audio/minshawi/L01-0.mp3');
    await page.focus('[data-rc="minshawi"]'); await page.keyboard.press('ArrowLeft');
    assert.equal(await page.evaluate(() => window.BaghApp.getState().reciter), 'abdulbaset', 'arrow keys move between reciters');

    // ۶ب) خواندن روزانهٔ قرآن (اعراف ۱–۷، با سطر بسم‌الله) و قرآن در تابستان: هر آیه صدای خودش را دارد
    await page.evaluate(() => { const L = window.BaghData.lessons[1]; window.BaghApp.openLesson(1, window.BaghApp.actsOf(L).indexOf('daily')); });
    await page.waitForSelector('.bg-lines li[data-i] [data-say]');
    const dl = await page.$$eval('.bg-lines li[data-i]', (x) => x.length);
    assert.equal(dl, 8, 'Araf 1–7 plus the basmala line');
    await page.click('.bg-lines li[data-i="0"] [data-say]');
    assert.equal(await page.evaluate(() => window.__plays.at(-1)), '/games/quran5-bagh/audio/abdulbaset/L01-0.mp3', 'basmala line reuses the lesson-1 basmala recitation');
    await page.click('.bg-lines li[data-i="1"] [data-say]');
    assert.equal(await page.evaluate(() => window.__plays.at(-1)), '/games/quran5-bagh/audio/abdulbaset/L02-d0.mp3', 'verse 1 of the daily reading');
    await page.evaluate(() => window.BaghApp.renderSummer(1));
    await page.waitForSelector('.bg-lines li[data-i] [data-say]');
    assert.equal(await page.$$eval('.bg-lines li[data-i]', (x) => x.length), 20, 'Infitar: basmala + 19 verses');
    await page.click('.bg-lines li[data-i="19"] [data-say]');
    assert.equal(await page.evaluate(() => window.__plays.at(-1)), '/games/quran5-bagh/audio/abdulbaset/S2-18.mp3');

    // ۶ج) حروف ناخوانا و فلش: هر حرف یک خانهٔ بزرگ و جدا در «ذره‌بین حروف» است تا انتخاب دقیق باشد؛ جمله‌ها عین تمرین کتاب‌اند
    await page.evaluate(() => { const L = window.BaghData.lessons[0]; window.BaghApp.openLesson(0, window.BaghApp.actsOf(L).indexOf('unread')); });
    await page.waitForSelector('#unTiles .bg-lt');
    assert.match(await page.$eval('#prog', (e) => e.textContent), /الرحمن ۲۲.*صفحهٔ ۷/, 'first sentence is the book exercise of page 7 with its reference');
    const un = await page.evaluate(() => { const p = window.BaghApp.parseUnread(window.BaghData.lessons[0].items[0].u); return { letters: p.cl.filter((c) => !c.sp).length, u: p.cl.map((c, i) => (c.u ? i : -1)).filter((i) => i >= 0), nexts: p.groups.filter((g) => g.arrow).map((g) => g.next), prevs: p.groups.filter((g) => g.arrow).map((g) => g.prev) }; });
    assert.equal(await page.$$eval('#unTiles .bg-lt', (x) => x.length), un.letters, 'one big tile per letter');
    const sz = await page.$$eval('#unTiles .bg-lt', (x) => x.map((b) => { const r = b.getBoundingClientRect(); return Math.min(r.width, r.height); }));
    assert.ok(Math.min(...sz) >= 40, 'letter tiles are at least 40px (touch friendly): ' + Math.min(...sz));
    const hit = await page.$eval('#unTiles .bg-lt', (b) => { b.scrollIntoView({ block: 'center' }); const r = b.getBoundingClientRect(); return document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)?.closest('.bg-lt') === b; });
    assert.ok(hit, 'a tap at the centre of a tile reaches that exact tile');
    await page.focus('#unTiles .bg-lt'); await page.keyboard.press('ArrowLeft');
    assert.equal(await page.evaluate(() => document.activeElement.getAttribute('data-k')), await page.$$eval('#unTiles .bg-lt', (x) => x[1].getAttribute('data-k')), 'ArrowLeft moves to the next letter tile (RTL)');
    const readK = await page.$$eval('#unTiles .bg-lt', (x) => x.find((b) => b.getAttribute('aria-label').includes('با علامت')).getAttribute('data-k'));
    await page.click(`#unTiles .bg-lt[data-k="${readK}"]`);
    assert.ok(await page.$eval('#fb', (e) => e.classList.contains('err')), 'a voweled letter is not unread');
    for (const k of un.u) await page.click(`#unTiles .bg-lt[data-k="${k}"]`);
    assert.equal(await page.$$eval('#unTiles .bg-lt.found', (x) => x.length), un.u.length);
    assert.ok(await page.$eval(`#unTiles .bg-lt[data-k="${un.prevs[0]}"]`, (b) => b.classList.contains('pulse')), 'arrow phase starts from the voweled letter before the unread ones');
    for (const k of un.nexts) await page.click(`#unTiles .bg-lt[data-k="${k}"]`);
    assert.equal(await page.$$eval('#unSvg path.bg-arc', (x) => x.length), un.nexts.length, 'each arrow is drawn on the big sentence');

    // ۶د) گواهی‌نامهٔ ویژهٔ قرآن: تذهیب لاجورد و طلا، کتیبهٔ نخستین آیهٔ کتاب، مهر شمسه و چاپ تک‌برگ A4
    await page.evaluate(() => window.BaghApp.renderCertificate());
    await page.waitForSelector('.hk-a4.hk-a4--tazhib .hk-a4-art svg.tz-svg');
    const cert = await page.$eval('.hk-a4--tazhib', (a) => ({
      verse: a.querySelector('.tz-v-ar')?.textContent, ref: a.querySelector('.tz-verse figcaption')?.textContent,
      seal: !!a.querySelector('.hk-a4-foot .tz-seal svg[role="img"]'), credit: a.textContent.includes('طراحی و توسعه: مهدی شریفیان'),
      defaultFrame: !!a.querySelector('.hk-a4-frame'), bands: a.querySelectorAll('.tz-svg pattern[id^="tzBand"]').length,
      fits: a.querySelector('.hk-a4-in').scrollHeight <= a.querySelector('.hk-a4-in').clientHeight + 1, ratio: a.offsetHeight / a.offsetWidth
    }));
    assert.equal(cert.verse, await page.evaluate(() => window.BaghData.lessons[0].message.ar), 'the inscription is the textbook lesson-1 Quranic message');
    assert.match(cert.ref, /اسراء، آیهٔ ۹/);
    assert.ok(cert.seal && cert.credit && !cert.defaultFrame && cert.bands === 4 && cert.fits, JSON.stringify(cert));
    assert.ok(Math.abs(cert.ratio - 297 / 210) < 0.01, 'A4 proportions');
    await page.evaluate(() => window.HakimCert.preparePrint());
    assert.ok(await page.evaluate(() => !!document.querySelector('[data-hk-print-target].hk-a4-wrap .hk-a4--tazhib')), 'print targets the illuminated sheet');
    await page.evaluate(() => window.HakimCert.cleanupPrint());

    // ۷) فایل‌های صوتی واقعاً سرو می‌شوند
    for (const f of ['afasy/L01-0', 'husary/L02-1', 'minshawi/L07-3', 'abdulbaset/L12-m', 'afasy/L01-d3', 'husary/S1-21', 'minshawi/S3-24']) {
      const r = await page.evaluate(async (u) => { const x = await fetch(u); return [x.status, (await x.arrayBuffer()).byteLength]; }, '/games/quran5-bagh/audio/' + f + '.mp3');
      assert.equal(r[0], 200); assert.ok(r[1] > 15000, f + ' size');
    }
    assert.deepEqual(errors, [], 'no page errors');
    console.log('bagh recite browser: OK');
  } finally {
    await browser.close();
  }
})().catch((e) => { console.error(e); process.exit(1); });
