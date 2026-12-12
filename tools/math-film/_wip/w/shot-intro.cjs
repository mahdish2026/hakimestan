const puppeteer = require('puppeteer-core');
(async () => {
  const browser = await puppeteer.launch({ executablePath: '/tmp/chromium', headless: 'new', args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'] });
  const page = await browser.newPage();
  const cdp = await page.createCDPSession();
  await cdp.send('Network.enable');
  await cdp.send('Network.setBypassServiceWorker', { bypass: true });
  await page.setViewport({ width: 1440, height: 900 });
  await page.evaluateOnNewDocument(() => { try { localStorage.setItem('hakimestan_student_name', 'سارا احمدی'); } catch (e) {} });
  const errs = [];
  page.on('pageerror', (e) => errs.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !/net::|favicon|Autoplay|script\.google/.test(m.text())) errs.push('console: ' + m.text()); });
  await page.goto('http://127.0.0.1:8017/games/math-film-yadavari.html', { waitUntil: 'networkidle2', timeout: 60000 });
  await page.waitForFunction('!!(window.MATHFILM && MATHFILM._debug && MATHFILM._debug.audio)', { timeout: 30000 });
  await page.evaluate(() => MATHFILM._debug.at(1, 0));
  await new Promise((r) => setTimeout(r, 900));
  for (const [tag, f] of [['intro-mid', .45], ['intro-end', .97]]) {
    await page.evaluate((f) => { const d = MATHFILM._debug; const dur = d.audio.duration; d.at(1, Math.min(dur * f, dur - .05)); }, f);
    await new Promise((r) => setTimeout(r, 900));
    await page.screenshot({ path: '/home/user/hakimestan/shots/yadavari/s01-' + tag + '.png' });
  }
  console.log('intro shots, errors:', errs.length);
  await browser.close();
  process.exit(errs.length ? 1 : 0);
})().catch((e) => { console.error('FATAL', e.message); process.exit(2); });
