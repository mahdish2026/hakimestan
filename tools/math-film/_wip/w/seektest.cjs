// seektest — مقایسهٔ seek اکسترم و درست برای صحنهٔ ۱
const puppeteer = require('puppeteer-core');
(async () => {
  const browser = await puppeteer.launch({ executablePath: '/tmp/chromium', headless: 'new', args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'] });
  const page = await browser.newPage();
  const cdp = await page.createCDPSession();
  await cdp.send('Network.enable');
  await cdp.send('Network.setBypassServiceWorker', { bypass: true });
  await page.setViewport({ width: 1440, height: 900 });
  await page.evaluateOnNewDocument(() => { try { localStorage.setItem('hakimestan_student_name', 'سارا احمدی'); } catch (e) {} });
  page.on('console', (m) => { if (m.type() === 'error' && !/net::|favicon/.test(m.text())) console.log('ERR: ' + m.text().slice(0, 200)); });
  await page.goto('http://127.0.0.1:8017/games/math-film-morur7.html', { waitUntil: 'networkidle2', timeout: 60000 });
  await page.waitForFunction('!!(window.MATHFILM && MATHFILM._debug && MATHFILM._debug.audio)', { timeout: 30000 });
  await page.waitForFunction('isFinite(MATHFILM._debug.audio.duration) && MATHFILM._debug.audio.duration > 0', { timeout: 30000 });
  for (const tt of [612, 41]) {
    await page.evaluate((tt) => { MATHFILM._debug.at(1, tt); }, tt);
    await new Promise((r) => setTimeout(r, 900));
    const st = await page.evaluate(() => { const s = MATHFILM._debug.state(); return s.cur + '|' + s.id + '|t=' + s.t.toFixed(2); });
    console.log('tt=' + tt + ' -> state ' + st);
    await page.screenshot({ path: '/tmp/seektest-' + tt + '.png' });
  }
  await browser.close();
})().catch((e) => { console.error('FATAL', e.message); process.exit(2); });
