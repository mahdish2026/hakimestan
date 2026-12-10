// node shot.cjs <lesson> check s04,s05   |  node shot.cjs <lesson> shots s04 [n]
'use strict';
const path = require('path');
const ROOT = path.resolve(__dirname, '../../../..');
const pup = require(require.resolve('puppeteer-core', {paths:[ROOT]}));
const _c = require(require.resolve('@sparticuz/chromium', {paths:[ROOT]})); const chrome = _c.default || _c;
const [, , L, mode, list, nArg] = process.argv;
(async () => {
  const browser = await pup.launch({ executablePath: await chrome.executablePath(), args: [...chrome.args, '--autoplay-policy=no-user-gesture-required'], protocolTimeout: 600000 });
  const page = await browser.newPage();
  await page.setViewport({ width: 1100, height: 760 });
  await page.evaluateOnNewDocument(() => { try { localStorage.setItem('hakimestan_student_name', 'آزمون'); } catch (e) {} });
  const msgs = [];
  page.on('console', m => { if (m.type() === 'warning' || m.type() === 'error') msgs.push(m.type() + ': ' + m.text()); });
  page.on('pageerror', e => msgs.push('pageerror: ' + e.message));
  await page.goto('http://127.0.0.1:8000/games/math-film-' + L + '.html', { waitUntil: 'networkidle2' });
  await page.waitForFunction(() => window.MATHFILM && MATHFILM._debug, { timeout: 30000 });
  const n = await page.evaluate(() => MATHFILM._debug.scenes.length);
  const want = list === 'all' ? [...Array(n).keys()] : list.split(',').map(s => +s.replace('s', ''));
  for (const i of want) {
    const dur = await page.evaluate(i => { const s = MATHFILM._debug.scenes[i]; return s.dur || 60; }, i);
    msgs.length = 0;
    if (mode === 'check') {
      for (let t = 0; t <= dur + 30; t += 0.7) await page.evaluate((i, t) => MATHFILM._debug.at(i, t), i, t);
      const u = [...new Set(msgs)];
      console.log('s' + String(i).padStart(2, '0'), u.length ? 'WARN ' + u.length : 'OK', u.slice(0, 6).join(' | '));
    } else {
      const N = +(nArg || 8);
      for (let k = 0; k < N; k++) {
        const t = (dur + 20) * (k + .7) / N;
        await page.evaluate((i, t) => MATHFILM._debug.at(i, t), i, t);
        await new Promise(r => setTimeout(r, 120));
        const st = await page.evaluate(() => MATHFILM._debug.state());
        const f = '/tmp/shots/' + L + '-s' + String(i).padStart(2, '0') + '-' + k + '.png';
        const el = await page.$('.mf-mp svg') || page;
        await el.screenshot({ path: f });
        console.log(f, 't=' + t.toFixed(1), 'k=' + st.k);
      }
      if (msgs.length) console.log('WARN', [...new Set(msgs)].slice(0, 6).join(' | '));
    }
  }
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
