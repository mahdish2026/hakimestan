// shot — شات QA: وسط و پایان هر صحنه → shots/<id>/
// نکته: اول at(i,0) تا متادیتای mp3 همان صحنه لود شود؛ بعد seek داخل صحنه با dur واقعی.
const puppeteer = require('puppeteer-core');
const fs = require('fs');
const id = process.argv[2] || 'morur7';
(async () => {
  fs.mkdirSync('shots/' + id, { recursive: true });
  const browser = await puppeteer.launch({
    executablePath: '/tmp/chromium', headless: 'new',
    args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'],
  });
  const page = await browser.newPage();
  const cdp = await page.createCDPSession();
  await cdp.send('Network.enable');
  await cdp.send('Network.setBypassServiceWorker', { bypass: true });
  await page.setViewport({ width: 1440, height: 900 });
  await page.evaluateOnNewDocument(() => { try { localStorage.setItem('hakimestan_student_name', 'سارا احمدی'); } catch (e) {} });
  const errs = [];
  page.on('pageerror', (e) => errs.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !/net::|favicon|Autoplay|script\.google/.test(m.text())) errs.push('console: ' + m.text()); });
  await page.goto('http://127.0.0.1:8017/games/math-film-' + id + '.html', { waitUntil: 'networkidle2', timeout: 60000 });
  await page.waitForFunction('!!(window.MATHFILM && MATHFILM._debug && MATHFILM._debug.audio)', { timeout: 30000 });
  const n = await page.evaluate(() => MATHFILM._debug.scenes.length);
  for (let i = 0; i < n; i++) {
    await page.evaluate((i) => { MATHFILM._debug.at(i, 0); }, i);
    try {
      await page.waitForFunction((i) => { const d = MATHFILM._debug; return d.state().cur === i && isFinite(d.audio.duration) && d.audio.duration > 1; }, { timeout: 8000 }, i);
    } catch (e) { console.log('meta timeout s' + i); }
    await new Promise((r) => setTimeout(r, 800));
    for (const [tag, f] of [['mid', 0.55], ['end', 0.96]]) {
      const ok = await page.evaluate((i, f) => { const d = MATHFILM._debug; const dur = d.audio.duration; if (!isFinite(dur) || dur < 1) return false; d.at(i, Math.min(dur * f, dur - .05)); return true; }, i, f);
      if (!ok) { console.log('SKIP s' + i + tag); continue; }
      const target = await page.evaluate(() => MATHFILM._debug.state().t);
      try { await page.waitForFunction((tg) => Math.abs(MATHFILM._debug.state().t - tg) < 1.5, { timeout: 6000 }, target); } catch (e) {}
      await new Promise((r) => setTimeout(r, 800));
      await page.screenshot({ path: 'shots/' + id + '/s' + String(i).padStart(2, '0') + '-' + tag + '.png' });
    }
    process.stdout.write(i + ' ');
  }
  console.log('\nDONE ' + (n * 2) + ' shots, errors: ' + errs.length);
  errs.slice(0, 5).forEach((e) => console.log('  ' + e.slice(0, 160)));
  await browser.close();
  process.exit(errs.length ? 1 : 0);
})().catch((e) => { console.error('FATAL', e.message); process.exit(2); });
