/* فیلم تمرین ریاضی (صفحه‌های ۸۶ و ۸۷): ضبط قاب‌به‌قاب و قطعیِ صحنهٔ ۱۲۸۰×۷۲۰ با OLOOM._go(صحنه، زمان)
   node film.cjs <url> <outDir> <fps> <sceneList e.g. 0,1,2>   ← برای هر صحنه outDir/sN.mp4 (بی‌صدا)
   نیاز: puppeteer-core و کرومیوم (/tmp/chromium) و ffmpeg (FFMPEG=…)؛ صدا را mux.py روی فیلم می‌گذارد. */
const puppeteer = require('puppeteer-core');
const { spawn } = require('child_process');
const [url, outDir, fpsS, listS] = process.argv.slice(2);
const fps = +fpsS || 25, FF = process.env.FFMPEG;
(async () => {
  const b = await puppeteer.launch({ executablePath: '/tmp/chromium', args: ['--no-sandbox', '--disable-gpu', '--force-device-scale-factor=1'], headless: 'shell', defaultViewport: { width: 1280, height: 720 } });
  const p = await b.newPage();
  await p.evaluateOnNewDocument(() => { try { localStorage.setItem('hakimestan_student_name', 'فیلم'); } catch (e) {} });
  await p.goto(url, { waitUntil: 'networkidle0', timeout: 120000 });
  await p.evaluate(async () => {
    await document.fonts.ready;
    const st = document.querySelector('#olStage');
    document.body.appendChild(st);
    Object.assign(st.style, { position: 'fixed', left: '0', top: '0', transform: 'none', zIndex: 99999, margin: 0 });
    [...document.body.children].forEach(e => { if (e !== st) e.style.display = 'none'; });
    document.documentElement.style.overflow = 'hidden'; document.body.style.margin = 0;
    const css = document.createElement('style');
    css.textContent = '.hk-companion,.hk-toast{display:none!important} #filmSub{position:absolute;left:150px;right:150px;bottom:12px;z-index:50;text-align:center;font:800 23px/1.6 Vazirmatn,Tahoma,sans-serif;color:#fff;direction:rtl}#filmSub span{background:rgba(20,32,70,.82);border-radius:14px;padding:4px 16px;box-decoration-break:clone;-webkit-box-decoration-break:clone}';
    document.head.appendChild(css);
    const sub = document.createElement('div'); sub.id = 'filmSub'; st.appendChild(sub);
    const D = OLOOM._state().D;
    window.__film = function (i, t) {
      OLOOM._go(i, t);
      const s = D.timeline.scenes[i]; let k = -1;
      for (let j = 0; j < s.cues.length; j++) if (t >= s.cues[j] - .05 && t <= s.ends[j] + .35) k = j;
      const pz = (s.pauses || []).some(q => t >= q.s - .05 && t <= q.e + .1);
      const txt = k >= 0 && !pz ? D.scenes[i].text[k] : '';
      if (sub._t !== txt) { sub._t = txt; sub.innerHTML = txt ? '<span>' + txt.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]) + '</span>' : ''; }
    };
  });
  await new Promise(r => setTimeout(r, 800));
  const durs = await p.evaluate(() => OLOOM._state().D.timeline.scenes.map(s => s.dur));
  for (const i of listS.split(',').map(Number)) {
    const n = Math.round(durs[i] * fps), out = `${outDir}/s${i}.mp4`;
    const ff = spawn(FF, ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p', '-r', String(fps), out], { stdio: ['pipe', 'inherit', 'inherit'] });
    const t0 = Date.now();
    for (let f = 0; f < n; f++) {
      await p.evaluate((i, t) => window.__film(i, t), i, f / fps);
      const buf = await p.screenshot({ type: 'jpeg', quality: 92, clip: { x: 0, y: 0, width: 1280, height: 720 } });
      if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
      if (f % 500 === 0) console.log(`s${i} ${f}/${n} ${((Date.now() - t0) / 1000).toFixed(0)}s`);
    }
    ff.stdin.end(); await new Promise(r => ff.on('close', r));
    console.log(`done s${i} ${n} frames in ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  }
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
