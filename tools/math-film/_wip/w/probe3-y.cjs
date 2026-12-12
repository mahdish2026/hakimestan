// probe3 — پویش خطاها: هر صحنه × ۵ زمان؛ انتظار: صفر pageerror و صفر console error (بی net::/favicon)
const puppeteer = require('puppeteer-core');
(async () => {
  const browser = await puppeteer.launch({
    executablePath: '/tmp/chromium', headless: 'new',
    args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'],
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });
  const errs = [], warns = [];
  page.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !/net::|favicon|Autoplay|autoplay/.test(m.text())) errs.push('console: ' + m.text()); if (m.type() === 'warning' && /PPfBad|L306NaN|anim-kit:/.test(m.text()) && warns.length < 30) warns.push(m.text()); });
  page.on('requestfailed', (r) => { if (!/favicon|script\.google/.test(r.url())) errs.push('reqfail: ' + r.url()); });
  await page.goto('http://127.0.0.1:8017/games/math-film-yadavari.html', { waitUntil: 'networkidle2', timeout: 60000 });
  await page.waitForFunction('!!(window.MATHFILM && MATHFILM._debug && MATHFILM._debug.audio)', { timeout: 30000 });
  const n = await page.evaluate(() => MATHFILM._debug.scenes.length);
  for (let i = 0; i < n; i++) {
    await page.evaluate((i) => { const d = MATHFILM._debug; d.at(i, 0); }, i);
    await new Promise((r) => setTimeout(r, 500));
    for (const f of [0.12, 0.3, 0.5, 0.7, 0.93]) {
      await page.evaluate((f) => { const d = MATHFILM._debug; const a = d.audio; if (a.duration) d.at(d.state().cur, Math.min(a.duration * f, a.duration - .05)); }, f);
      await new Promise((r) => setTimeout(r, 400));
    }
    process.stdout.write(i + ' ');
  }
  console.log('\npageerrors:', errs.length, 'warns:', warns.length);
  warns.slice(0, 12).forEach((w) => console.log(' ', w.slice(0, 160)));
  errs.slice(0, 12).forEach((e) => console.log(' ', e.slice(0, 220)));
  await browser.close();
  process.exit(errs.length ? 1 : 0);
})().catch((e) => { console.error('FATAL', e.message); process.exit(2); });
