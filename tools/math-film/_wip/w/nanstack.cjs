// nanstack — قلاب setAttribute برای گرفتن حالت لحظهٔ NaN
const puppeteer = require('puppeteer-core');
(async () => {
  const browser = await puppeteer.launch({
    executablePath: '/tmp/chromium', headless: 'new',
    args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'],
  });
  const page = await browser.newPage();
  page.on('console', (m) => { const t = m.text(); if (/L306NaN|PPfBad/.test(t)) console.log('PROBE-WARN: ' + t.slice(0, 220)); });
  await page.setViewport({ width: 1440, height: 900 });
  await page.evaluateOnNewDocument(() => {
    const orig = Element.prototype.setAttribute;
    Element.prototype.setAttribute = function (name, value) {
      if ((name === 'transform' || name === 'opacity') && /NaN|Infinity/.test(String(value))) {
        (function () {
          try {
            var d = window.MATHFILM && window.MATHFILM._debug;
            var st = d ? d.state() : null;
            (window.__nanlogs = window.__nanlogs || []).push('[' + name + '=' + String(value).slice(0, 30) + '] cur=' + (st ? st.cur + '/' + st.id : '?') + ' t=' + (st ? st.t : '?') + ' at=' + d.audio.currentTime + ' dur=' + d.audio.duration + ' | ' + new Error().stack.split('\n').slice(2, 7).join(' | ').slice(0, 420));
          } catch (e) {}
        })();
        return;
      }
      return orig.call(this, name, value);
    };
  });
  const cdp = await page.createCDPSession();
  await cdp.send('Network.enable');
  await cdp.send('Network.setBypassServiceWorker', { bypass: true });
  await page.goto('http://127.0.0.1:8017/games/math-film-morur7.html', { waitUntil: 'networkidle2', timeout: 60000 });
  await page.waitForFunction('!!(window.MATHFILM && MATHFILM._debug && MATHFILM._debug.audio)', { timeout: 30000 });
  for (const i of [1, 2, 8, 13]) {
    await page.evaluate((i) => { const d = MATHFILM._debug; const a = d.audio; if (a.duration) d.at(i, Math.min(a.duration * .5, a.duration - .05)); }, i);
    await new Promise((r) => setTimeout(r, 500));
  }
  const seen = await page.evaluate(() => fetch(document.querySelector('script[src*="morur7/anim.js"]').src).then(r => r.text()).then(t => t.length + ':' + (t.includes('PPfBad') ? 'HAS-PROBE' : 'OLD-FILE')));
  console.log('browser sees anim.js:', seen);
  const logs = await page.evaluate(() => window.__nanlogs || []);
  console.log('nan sets:', logs.length);
  console.log('first:'); logs.slice(0, 2).forEach((l) => console.log(l.slice(0, 800) + '\n---'));
  console.log('sample mid:'); logs.slice(800, 802).forEach((l) => console.log(l.slice(0, 400) + '\n---'));
  const uniq = {}; logs.forEach(l => { const m = l.match(/anim\.js:\d+/); const m2 = l.match(/cur=([^ ]+) t=([^ ]+) at=([^ ]+) dur=([^ ]+)/); const k = (m ? m[0] : '?') + ' @ ' + (m2 ? m2.slice(1).join('/') : '?'); uniq[k] = (uniq[k] || 0) + 1; });
  Object.entries(uniq).sort((a, b) => b[1] - a[1]).slice(0, 14).forEach(([k, v]) => console.log(v + 'x ' + k));
  await browser.close();
})().catch((e) => { console.error('FATAL', e.message); process.exit(2); });
