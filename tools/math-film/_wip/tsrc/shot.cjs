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
  await page.setBypassServiceWorker(true); await page.setCacheEnabled(false);
  await page.setViewport({ width: 1100, height: 760 });
  await page.evaluateOnNewDocument(() => { try { localStorage.setItem('hakimestan_student_name', 'آزمون'); } catch (e) {} });
  const msgs = [];
  page.on('console', m => { if (m.type() === 'warning' || m.type() === 'error') msgs.push(m.type() + ': ' + m.text()); });
  page.on('pageerror', e => msgs.push('pageerror: ' + e.message));
  await page.goto('http://127.0.0.1:8000/games/math-film-' + L + '.html', { waitUntil: 'networkidle2' });
  await page.waitForFunction(() => window.MATHFILM && MATHFILM._debug, { timeout: 30000 });
  const fs = require('fs'), dj = fs.readFileSync(ROOT + '/games/math-film/' + L + '/data.js', 'utf8');
  const DATA = JSON.parse(dj.slice(dj.indexOf('(') + 1, dj.lastIndexOf(')')));
  const ids = await page.evaluate(() => MATHFILM._debug.scenes.map(s => s.id));
  const want = list === 'all' ? DATA.timeline.map(x => x.id) : list.split(',').map(s => 's' + String(+s.replace('s', '')).padStart(2, '0'));
  for (const id of want) {
    const i = ids.indexOf(id), tl = DATA.timeline.find(x => x.id === id), dur = tl.dur;
    msgs.length = 0;
    if (mode === 'check') {
      for (let t = 0; t <= dur + 1; t += 0.5) await page.evaluate((i, t) => MATHFILM._debug.at(i, t), i, t);
      const u = [...new Set(msgs)];
      console.log(id, u.length ? 'WARN ' + u.length : 'OK', u.slice(0, 6).join(' | '));
    } else {
      const TS = nArg ? nArg.split(':').map(Number) : tl.ends.map(e => Math.max(0, e - 0.4));
      for (let k = 0; k < TS.length; k++) {
        const t = TS[k];
        await page.evaluate((i, t) => MATHFILM._debug.at(i, t), i, t);
        await new Promise(r => setTimeout(r, 150));
        const f = '/tmp/shots/' + L + '-' + id + '-' + k + '.png';
        const el = await page.$('.mf-mp svg') || page;
        await el.screenshot({ path: f });
        console.log(f, 't=' + t.toFixed(1));
      }
      if (msgs.length) console.log('WARN', [...new Set(msgs)].slice(0, 6).join(' | '));
    }
  }
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
