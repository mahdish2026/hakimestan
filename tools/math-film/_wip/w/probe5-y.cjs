// probe5 — پخش کامل با مکث‌ها: هر صحنه از صفر پخش، پرش به انتهای صحنه، کلیک ادامهٔ مکث‌ها؛ شمار خطاهای کنسول
const puppeteer = require('puppeteer-core');
(async () => {
  const browser = await puppeteer.launch({
    executablePath: '/tmp/chromium', headless: 'new',
    args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'],
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });
  const errs = [];
  page.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !/net::|favicon|Autoplay|autoplay/.test(m.text())) errs.push('console: ' + m.text()); });
  await page.goto('http://127.0.0.1:8017/games/math-film-yadavari.html', { waitUntil: 'networkidle2', timeout: 60000 });
  await page.waitForFunction('!!(window.MATHFILM && MATHFILM._debug && MATHFILM._debug.audio)', { timeout: 30000 });
  const n = await page.evaluate(() => MATHFILM._debug.scenes.length);
  for (let i = 0; i < n; i++) {
    await page.evaluate((i) => { const d = MATHFILM._debug; d.at(i, 0); d.play(); }, i);
    await new Promise((r) => setTimeout(r, 1200));
    const pauses = await page.evaluate(async () => {
      const d = MATHFILM._debug; let k = 0;
      for (let j = 0; j < 6; j++) {
        const a = d.audio;
        if (!a.duration) break;
        a.currentTime = Math.min(a.duration - .2, a.currentTime + a.duration * .22);
        await new Promise((r) => setTimeout(r, 350));
        const st = d.state();
        if (st.waiting) {
          const g = document.querySelector('#olGo');
          if (g) { g.click(); k++; await new Promise((r) => setTimeout(r, 300)); }
        }
        if (a.currentTime > a.duration - .3) break;
      }
      return k;
    });
    await new Promise((r) => setTimeout(r, 400));
    process.stdout.write(i + '(' + pauses + ') ');
  }
  console.log('\nconsole errors total:', errs.length);
  errs.slice(0, 12).forEach((e) => console.log(' ', e.slice(0, 220)));
  await browser.close();
  process.exit(errs.length ? 1 : 0);
})().catch((e) => { console.error('FATAL', e.message); process.exit(2); });
