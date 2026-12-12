const puppeteer = require('puppeteer-core');
(async () => {
  const browser = await puppeteer.launch({ executablePath: '/tmp/chromium', headless: 'new', args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'] });
  const page = await browser.newPage();
  page.on('console', (m) => { if (m.text().startsWith('DBG7') || m.text().includes('anim-kit:')) console.log(m.type() + ': ' + m.text().slice(0, 300)); });
  await page.goto('http://127.0.0.1:8017/games/math-film-morur7.html', { waitUntil: 'networkidle2', timeout: 60000 });
  await page.waitForFunction('!!(window.MATHFILM && MATHFILM._debug && MATHFILM._debug.audio)', { timeout: 30000 });
  await page.evaluate(() => { const d = MATHFILM._debug; d.at(8, d.audio.duration ? d.audio.duration * .5 : 0); });
  await new Promise((r) => setTimeout(r, 1200));
  await browser.close();
})().catch((e) => { console.error('FATAL', e.message); process.exit(2); });
