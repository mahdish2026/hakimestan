/* ضبط زمان‌واقعی فیلم درایوی برای ساخت MP4 — فریم‌های JPEG از CDP screencast + صدای واقعی جلسه از WebAudio.
   صدای VO از داخل صفحه با MediaRecorder ثبت می‌شود تا ویدیو و صدا ذاتاً هم‌گام باشند (مکث‌های فکر هم در هر دو).
   اجرا: LD_LIBRARY_PATH=… node tools/math-film/scripts/rec-mp4.cjs <url> <outdir> [maxSeconds] */
const puppeteer = require('puppeteer-core');
const fs = require('fs');
const path = require('path');

const URL_ = process.argv[2] || 'http://127.0.0.1:8017/drive/dars-darsad-j2.html';
const OUT = process.argv[3] || '/tmp/mp4frames';
const MAXS = +(process.argv[4] || 950);
const CLEAN = process.argv[5] === 'clean';
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
const times = [];

(async () => {
  const browser = await puppeteer.launch({
    executablePath: '/tmp/alib/bin/chromium',
    args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--font-render-hinting=none',
      '--lang=fa-IR', '--autoplay-policy=no-user-gesture-required', '--mute-audio', '--window-size=1280,800'],
    env: { ...process.env, LD_LIBRARY_PATH: '/tmp/alib/lib:/tmp/alib/bin:/tmp', FONTCONFIG_PATH: '/tmp/fonts' },
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 720 });
  const errors = [];
  page.on('pageerror', e => errors.push('pageerror: ' + String(e).slice(0, 160)));
  await page.evaluateOnNewDocument(() => {
    try { localStorage.clear(); } catch (e) {}
    /* صدای همهٔ Audioها را به یک MediaStreamDestination می‌برد (خروجی بلندگو خاموش می‌شود) */
    const RA = window.Audio;
    window.__actx = null; window.__dest = null; window.__rec = null; window.__chunks = [];
    window.Audio = function (...a) {
      const el = new RA(...a);
      try {
        el.volume = 1;
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!window.__actx) {
          window.__actx = new AC();
          window.__dest = window.__actx.createMediaStreamDestination();
        }
        const src = window.__actx.createMediaElementSource(el);
        src.connect(window.__dest);   /* عمداً به destination وصل نیست: بلندگو بی‌صدا، جریان ضبط روشن */
      } catch (e) { console.warn('audio route fail', e); }
      return el;
    };
    window.Audio.prototype = RA.prototype;
    window.__startRec = function () {
      try {
        window.__rec = new MediaRecorder(window.__dest.stream, { mimeType: 'audio/webm;codecs=opus' });
        window.__rec.ondataavailable = e => { if (e.data && e.data.size) window.__chunks.push(e.data); };
        window.__rec.start(4000);
        return true;
      } catch (e) { return 'recfail: ' + e; }
    };
    window.__stopRec = function () {
      return new Promise(res => {
        if (!window.__rec) return res(0);
        window.__rec.onstop = () => res(window.__chunks.reduce((s, c) => s + c.size, 0));
        window.__rec.stop();
      });
    };
    window.__audioB64 = function (i) {
      return new Promise(res => {
        const blob = new Blob(window.__chunks, { type: 'audio/webm' });
        const r = new FileReader();
        r.onload = () => res(r.result.split(',')[1]);
        r.readAsText ? null : null;
        const fr = new FileReader();
        fr.onload = () => res(fr.result.split(',')[1]);
        fr.readAsDataURL(blob.slice(i * 4000000, (i + 1) * 4000000));
      });
    };
  });
  await page.goto(URL_, { waitUntil: 'load', timeout: 120000 });
  await new Promise(r => setTimeout(r, 1500));
  await page.evaluate(() => {
    const inp = document.querySelector('input');
    if (inp) { inp.value = 'کلاس پنجم'; inp.dispatchEvent(new Event('input', { bubbles: true })); }
    const b = [...document.querySelectorAll('button')].find(b => /شروع بازی/.test(b.textContent || ''));
    if (b) b.click();
  });
  await new Promise(r => setTimeout(r, 600));

  const client = await page.createCDPSession();
  const t0 = Date.now();
  let lastSave = 0, n = 0;
  await client.send('Page.startScreencast', { format: 'jpeg', quality: 55, maxWidth: 1280, maxHeight: 800, everyNthFrame: 1 });
  client.on('Page.screencastFrame', async ev => {
    try { await client.send('Page.screencastFrameAck', { sessionId: ev.sessionId }); } catch (e) {}
    const now = Date.now() - t0;
    if (now - lastSave < 72) return;
    lastSave = now;
    const name = 'f' + String(n++).padStart(6, '0') + '.jpg';
    fs.writeFileSync(path.join(OUT, name), Buffer.from(ev.data, 'base64'));
    times.push([name, +(now / 1000).toFixed(3)]);
  });

  // شروع ضبط صدا و فیلم
  const recState = await page.evaluate(() => { window.__actx && window.__actx.resume && window.__actx.resume(); return window.__startRec(); });
  await page.click('#olCvPlay').catch(async () => { await page.click('#olPlay').catch(() => {}); });
  if (CLEAN) {
    // حالت تمیز: تمام‌صفحهٔ خودِ فیلم (فقط صحنه؛ بدون نوارها و دکمه‌ها). اگر API در headless نپذیرفت، کلاس را دستی می‌گذاریم.
    await page.click('#olFull').catch(() => {});
    await new Promise(r => setTimeout(r, 500));
    await page.evaluate(() => {
      const h = document.querySelector('#olHolder');
      if (!h.classList.contains('fs')) { h.classList.add('fs'); window.dispatchEvent(new Event('resize')); }
    });
    await new Promise(r => setTimeout(r, 300));
    await page.screenshot({ path: path.join(OUT, 'probe-fs.png') });
  }
  await page.evaluate(() => { window.__actx && window.__actx.resume && window.__actx.resume(); });
  console.log('REC started', new Date().toISOString(), 'audio:', String(recState).slice(0, 60), 'clean:', CLEAN);

  const deadline = Date.now() + MAXS * 1000;
  let stable = 0, lastTime = '';
  while (Date.now() < deadline) {
    await new Promise(r => setTimeout(r, 350));
    const st = await page.evaluate(() => {
      const tm = document.querySelector('#olTime');
      const btn = document.querySelector('#olPlay');
      const wait = document.querySelector('#olWait');
      if (wait && wait.classList.contains('on')) { const g = document.querySelector('#olGo'); if (g) g.click(); }
      return { time: tm ? tm.textContent : '', playing: btn ? /توقف/.test(btn.textContent) : false };
    }).catch(() => null);
    if (!st) break;
    if (!st.playing && st.time === lastTime && st.time.indexOf(':') > 0) { if (++stable >= 8) { console.log('REC end detected at', st.time); break; } }
    else stable = 0;
    lastTime = st.time;
  }
  await client.send('Page.stopScreencast').catch(() => {});
  const asize = await page.evaluate(() => window.__stopRec()).catch(() => 0);
  // ذخیرهٔ صدا در تکه‌های base64
  const B = await page.evaluate(() => { const b = new Blob(window.__chunks, { type: 'audio/webm' }); return b.size; }).catch(() => 0);
  console.log('audio bytes:', B, 'asize:', asize);
  if (B > 0) {
    const parts = Math.ceil(B / 4000000);
    for (let i = 0; i < parts; i++) {
      const s = await page.evaluate(i => window.__audioB64(i), i);
      fs.appendFileSync(path.join(OUT, 'audio.webm'), Buffer.from(s, 'base64'));
    }
  }
  fs.writeFileSync(path.join(OUT, 'times.json'), JSON.stringify(times));
  console.log('FRAMES', n, 'errors:', errors.length ? errors.slice(0, 6) : 'none');
  await browser.close();
  process.exit(0);
})().catch(e => { console.error('FATAL', String(e).slice(0, 400)); process.exit(1); });
