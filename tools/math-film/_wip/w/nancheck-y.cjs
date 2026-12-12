// nancheck — پیدا کردن عناصری که transform با NaN دارند، به تفکیک صحنه و زمان
const puppeteer = require('puppeteer-core');
(async () => {
  const browser = await puppeteer.launch({
    executablePath: '/tmp/chromium', headless: 'new',
    args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'],
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto('http://127.0.0.1:8017/games/math-film-yadavari.html', { waitUntil: 'networkidle2', timeout: 60000 });
  await page.waitForFunction('!!(window.MATHFILM && MATHFILM._debug && MATHFILM._debug.audio)', { timeout: 30000 });
  const n = await page.evaluate(() => MATHFILM._debug.scenes.length);
  for (let i = 0; i < n; i++) {
    for (const f of [0.1, 0.35, 0.6, 0.9]) {
      await page.evaluate((i, f) => { const d = MATHFILM._debug; const a = d.audio; if (a.duration) d.at(i, Math.min(a.duration * f, a.duration - .05)); }, i, f);
      await new Promise((r) => setTimeout(r, 420));
      const bad = await page.evaluate(() => {
        const out = [];
        document.querySelectorAll('[transform]').forEach((e) => {
          const t = e.getAttribute('transform') || '';
          if (/NaN|Infinity/.test(t)) {
            const tx = e.textContent || '';
            out.push(t.slice(0, 60) + ' :: ' + tx.slice(0, 40));
          }
        });
        return out;
      });
      if (bad.length) console.log('SC' + i + ' f=' + f, JSON.stringify(bad.slice(0, 4)));
    }
  }
  console.log('nancheck done');
  await browser.close();
})().catch((e) => { console.error('FATAL', e.message); process.exit(2); });
