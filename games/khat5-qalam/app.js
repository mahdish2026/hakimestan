/* قلمستان — کارگاه خط تحریری نستعلیق پایهٔ پنجم (حکیمستان)
   روش کتاب: مشق نظری ← پررنگ کردن کلمات کم‌رنگ ← نوشتن مانند سرمشق ← مقایسه با خطِ دیروزِ خودت.
   سنجش پررنگ‌کردن: «پوشش» (چه مقدار از سرمشق زیر قلم رفت) و «دقت» (چه مقدار از جوهر روی سرمشق ماند).
   سنجش «مثل سرمشق بنویس»: شباهت شکلِ بهنجارشده با سرمشق (تقریبی؛ داور اصلی چشم خودت و آموزگار است). */
(function () {
  'use strict';
  const D = window.QalamData;
  const GAME_ID = 'khat5-qalam';
  const STORAGE_KEY = 'hakim.qalam.v1';
  const BOOK_KEY = 'hakim.qalam.notebook.v1';
  const FONT = 'QalamNastaliq';
  const HC = () => window.HakimCompanion || null;
  const W = () => window.HakimWorlds || null;
  const $ = (id) => document.getElementById(id);
  const main = $('main');
  const fa = (v) => String(v ?? '').replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const faDate = (ts) => { try { return new Date(ts).toLocaleDateString('fa-IR', { month: 'long', day: 'numeric' }); } catch { return ''; } };
  const reduceMotion = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ───────── وضعیت ───────── */
  function blank() { return { name: '', xp: 0, done: {}, seen: {}, free: {}, days: [], habits: {}, sound: false }; }
  function loadState() {
    const base = blank();
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (raw && typeof raw === 'object') Object.assign(base, raw);
    } catch { /* پیش‌فرض */ }
    const HS = window.HakimStudent;
    base.name = (HS && HS.get && HS.get()) || String(base.name || '').trim() || (HS ? HS.name('خوشنویس جوان') : 'خوشنویس جوان');
    if (!Array.isArray(base.days)) base.days = [];
    return base;
  }
  let profile = loadState();
  function save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(profile)); $('saveStatus').textContent = 'ذخیره شد — ' + new Date().toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' }); }
    catch { $('saveStatus').textContent = 'ذخیره روی این دستگاه ممکن نشد'; }
    hud();
  }
  function markDay() { const t = today(); if (!profile.days.includes(t)) { profile.days.push(t); profile.days = profile.days.slice(-120); } }

  function loadBook() { try { const a = JSON.parse(localStorage.getItem(BOOK_KEY) || '[]'); return Array.isArray(a) ? a : []; } catch { return []; } }
  function saveBook(list) {
    let l = list.slice(-80);
    for (let i = 0; i < 6; i++) {
      try { localStorage.setItem(BOOK_KEY, JSON.stringify(l)); return true; } catch { l = l.slice(Math.ceil(l.length / 4)); }
    }
    return false;
  }

  /* ───────── تکلیف‌های هر درس (به ترتیب کتاب) ───────── */
  function letterGroups(les) { const g = []; for (let i = 0; i < les.words.length; i += 5) g.push(les.words.slice(i, i + 5).join('  ')); return g; }
  function tasksOf(les) {
    const t = [{ id: les.id + ':look', kind: 'look', label: 'مشق نظری' }];
    if (les.n === 1) {
      const g = letterGroups(les);
      g.slice(0, 3).forEach((s, i) => t.push({ id: les.id + ':t' + i, kind: 'trace', text: s, label: 'پررنگ کن ' + fa(i + 1) }));
      t.push({ id: les.id + ':c0', kind: 'copy', text: g[3] || g[0], label: 'مثل سرمشق' });
      return t;
    }
    les.words.slice(0, 3).forEach((w, i) => t.push({ id: les.id + ':t' + i, kind: 'trace', text: w, label: 'پررنگ کن ' + fa(i + 1) }));
    t.push({ id: les.id + ':c0', kind: 'copy', text: les.words[3], label: 'مثل سرمشق' });
    if (les.sentences[0]) t.push({ id: les.id + ':s0', kind: 'trace', text: les.sentences[0], sentence: true, label: 'جملهٔ سرمشق' });
    else t.push({ id: les.id + ':c1', kind: 'copy', text: les.words[4], label: 'مثل سرمشق ۲' });
    return t;
  }
  const scored = (les) => tasksOf(les).filter((t) => t.kind !== 'look');
  function lessonSolved(les) { return tasksOf(les).filter((t) => profile.done[t.id]?.ok).length; }
  function lessonStars(les) {
    const s = scored(les);
    if (!s.every((t) => profile.done[t.id]?.ok)) return 0;
    const avg = s.reduce((a, t) => a + (profile.done[t.id].stars || 1), 0) / s.length;
    return Math.max(1, Math.min(3, Math.round(avg)));
  }
  const totalStars = () => D.lessons.reduce((a, l) => a + lessonStars(l), 0);
  function hud() {
    $('hudStars').textContent = '⭐ ' + fa(totalStars()) + ' / ' + fa(D.lessons.length * 3);
    $('hudXp').textContent = '💎 ' + fa(profile.xp) + ' امتیاز';
    $('hudDays').textContent = '📅 ' + fa(profile.days.length) + ' روز تمرین';
  }
  function nextLessonIdx() { const i = D.lessons.findIndex((l) => lessonSolved(l) < tasksOf(l).length); return i < 0 ? D.lessons.length - 1 : i; }
  function targetHtml(text, target) {
    if (!target) return esc(text);
    return Array.from(text).map((ch) => (target.includes(ch) ? '<span class="tg">' + esc(ch) + '</span>' : esc(ch))).join('');
  }

  /* ───────── صدا ───────── */
  let actx = null;
  function ac() { if (!profile.sound) return null; try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === 'suspended') actx.resume(); return actx; } catch { return null; } }
  function tone(kind) {
    const c = ac(); if (!c) return;
    const notes = kind === 'win' ? [523, 659, 784, 1047] : kind === 'err' ? [330, 262] : [660];
    notes.forEach((f, i) => {
      const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + i * 0.11;
      o.type = 'triangle'; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.16, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
      o.connect(g).connect(c.destination); o.start(t); o.stop(t + 0.32);
    });
  }
  /* خش‌خش آرام قلم روی کاغذ هنگام نوشتن */
  const scratch = { src: null, gain: null };
  function scratchOn(speed) {
    const c = ac(); if (!c) return;
    if (!scratch.src) {
      const buf = c.createBuffer(1, c.sampleRate, c.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * 0.6;
      const s = c.createBufferSource(); s.buffer = buf; s.loop = true;
      const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 2600; bp.Q.value = 0.9;
      const g = c.createGain(); g.gain.value = 0;
      s.connect(bp).connect(g).connect(c.destination); s.start();
      scratch.src = s; scratch.gain = g;
    }
    scratch.gain.gain.setTargetAtTime(Math.min(0.05, speed * 0.004), c.currentTime, 0.03);
  }
  function scratchOff() { if (scratch.gain && actx) scratch.gain.gain.setTargetAtTime(0, actx.currentTime, 0.05); }

  /* ───────── موتور صفحهٔ مشق (Pad) ───────── */
  const pads = new Set();
  function fontReady() { try { return document.fonts.check('40px ' + FONT); } catch { return true; } }
  function waitFont() { try { return document.fonts.load('40px ' + FONT).catch(() => null); } catch { return Promise.resolve(); } }

  function createPad(host, opts) {
    const wrap = document.createElement('div');
    wrap.className = 'q-pad';
    wrap.innerHTML = '<canvas class="bg" aria-hidden="true"></canvas><canvas class="ov" aria-hidden="true"></canvas><canvas class="ink" role="img"></canvas>' +
      '<span class="q-pad-hint" aria-hidden="true">' + (opts.mode === 'trace' ? 'با انگشت، قلم یا موس روی کلمهٔ کم‌رنگ بنویس' : 'در این سطر مانند سرمشق بنویس') + '</span>';
    host.appendChild(wrap);
    const [bg, ov, ink] = wrap.querySelectorAll('canvas');
    ink.setAttribute('aria-label', (opts.mode === 'trace' ? 'صفحهٔ پررنگ کردن کلمهٔ «' : 'سطر نوشتن مانند سرمشقِ «') + opts.text + '»');
    const pad = { opts, wrap, strokes: [], w: 0, h: 0, fs: 0, base: 0, x: 0, lay: null, destroyed: false };
    let cur = null, lastT = 0;

    function layout() {
      const w = Math.max(260, wrap.clientWidth);
      const long = opts.text.length > 12;
      const h = Math.round(Math.max(long ? 150 : 170, Math.min(long ? 220 : 290, w * (long ? 0.26 : 0.4))));
      wrap.style.height = h + 'px';
      const dpr = Math.min(2.5, window.devicePixelRatio || 1);
      [bg, ov, ink].forEach((c) => { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); c.getContext('2d').setTransform(dpr, 0, 0, dpr, 0, 0); });
      pad.w = w; pad.h = h; pad.dpr = dpr;
      /* اندازهٔ قلم و جای سرمشق */
      const m = document.createElement('canvas').getContext('2d');
      let fs = h * (long ? 0.42 : 0.5);
      m.font = fs + 'px ' + FONT; m.direction = 'rtl';
      let mt = m.measureText(opts.text);
      const maxW = w * 0.88;
      if (mt.width > maxW) { fs *= maxW / mt.width; m.font = fs + 'px ' + FONT; mt = m.measureText(opts.text); }
      const asc = mt.actualBoundingBoxAscent || fs * 0.6, desc = mt.actualBoundingBoxDescent || fs * 0.3;
      const inkH = asc + desc;
      if (inkH > h * 0.84) { const k = (h * 0.84) / inkH; fs *= k; m.font = fs + 'px ' + FONT; mt = m.measureText(opts.text); }
      const a2 = mt.actualBoundingBoxAscent || fs * 0.6, d2 = mt.actualBoundingBoxDescent || fs * 0.3;
      pad.fs = fs;
      pad.base = h / 2 + (a2 - d2) / 2;
      pad.x = w / 2;
      pad.pen = Math.max(4.5, fs * 0.075);
      pad.tol = Math.max(6, fs * 0.075);
      drawBg();
      redrawInk();
    }
    function textOn(ctx, color, scale) {
      ctx.save();
      if (scale) ctx.scale(scale, scale);
      ctx.font = pad.fs + 'px ' + FONT; ctx.direction = 'rtl'; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = color; ctx.fillText(opts.text, pad.x, pad.base);
      ctx.restore();
    }
    function drawBg() {
      const c = bg.getContext('2d');
      c.clearRect(0, 0, pad.w, pad.h);
      /* سطر کتاب: یک خط زمینه + خط‌های کم‌رنگ راهنما */
      c.strokeStyle = 'rgba(107,63,29,.35)'; c.lineWidth = 1.2;
      c.beginPath(); c.moveTo(14, pad.base + 0.5); c.lineTo(pad.w - 14, pad.base + 0.5); c.stroke();
      c.strokeStyle = 'rgba(107,63,29,.10)'; c.setLineDash([4, 6]);
      [pad.base - pad.fs * 0.55, pad.base - pad.fs * 1.05].forEach((y) => { if (y > 6) { c.beginPath(); c.moveTo(14, y); c.lineTo(pad.w - 14, y); c.stroke(); } });
      c.setLineDash([]);
      if (opts.mode === 'trace') {
        textOn(c, opts.ghost || 'rgba(120, 92, 60, .26)');
        /* نقطهٔ شروع: سمت راست — یادآوری جهت نوشتن */
        const m = c.measureText ? null : null; void m;
        c.save(); c.font = pad.fs + 'px ' + FONT; c.direction = 'rtl';
        const wdt = c.measureText(opts.text).width; c.restore();
        const sx = pad.x + wdt / 2 + 10;
        c.fillStyle = 'rgba(29,78,137,.75)';
        c.beginPath(); c.moveTo(sx + 12, pad.base - pad.fs * 0.32); c.lineTo(sx, pad.base - pad.fs * 0.32 - 6); c.lineTo(sx, pad.base - pad.fs * 0.32 + 6); c.closePath(); c.fill();
      }
    }
    /* قلم نی: پهنای خط به زاویهٔ حرکت بستگی دارد (سرِ قلمِ قط‌خورده با زاویهٔ ۴۰ درجه) */
    const NIB = { x: Math.cos(-0.7), y: Math.sin(-0.7) };
    function seg(ctx, p, q, w) {
      const nx = NIB.x * w / 2, ny = NIB.y * w / 2;
      ctx.beginPath();
      ctx.moveTo(p.x + nx, p.y + ny); ctx.lineTo(q.x + nx, q.y + ny); ctx.lineTo(q.x - nx, q.y - ny); ctx.lineTo(p.x - nx, p.y - ny);
      ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.arc(q.x, q.y, w * 0.2, 0, Math.PI * 2); ctx.fill();
    }
    const toPx = (pt) => ({ x: pt[0] * pad.w, y: pt[1] * pad.h });
    function drawStroke(ctx, s, w) {
      const pts = s.map(toPx);
      if (pts.length === 1) { ctx.beginPath(); ctx.arc(pts[0].x, pts[0].y, w * 0.32, 0, Math.PI * 2); ctx.fill(); return; }
      for (let i = 1; i < pts.length; i++) seg(ctx, pts[i - 1], pts[i], w);
    }
    function redrawInk() {
      const c = ink.getContext('2d');
      c.clearRect(0, 0, pad.w, pad.h);
      c.fillStyle = '#2b1a10';
      pad.strokes.forEach((s) => drawStroke(c, s, pad.pen));
    }
    function pos(e) { const r = ink.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; }
    ink.addEventListener('pointerdown', (e) => {
      if (pad.locked) return;
      e.preventDefault();
      try { ink.setPointerCapture(e.pointerId); } catch { /* */ }
      cur = [pos(e)]; pad.strokes.push(cur); lastT = performance.now();
      ov.getContext('2d').clearRect(0, 0, pad.w, pad.h);
      redrawInk();
      opts.onStart && opts.onStart();
    });
    ink.addEventListener('pointermove', (e) => {
      if (!cur) return;
      e.preventDefault();
      const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
      const c = ink.getContext('2d'); c.fillStyle = '#2b1a10';
      evs.forEach((ev) => {
        const p = pos(ev), last = cur[cur.length - 1];
        const dx = (p[0] - last[0]) * pad.w, dy = (p[1] - last[1]) * pad.h;
        if (dx * dx + dy * dy < 2.2) return;
        cur.push(p);
        seg(c, toPx(last), toPx(p), pad.pen);
        const now = performance.now(); scratchOn(Math.hypot(dx, dy) / Math.max(1, now - lastT) * 4); lastT = now;
      });
    });
    const end = () => { if (cur) { cur = null; scratchOff(); opts.onChange && opts.onChange(); } };
    ink.addEventListener('pointerup', end); ink.addEventListener('pointercancel', end); ink.addEventListener('lostpointercapture', end);

    /* ── سنجش ── */
    function maskCanvas(scale) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(pad.w * scale)); c.height = Math.max(1, Math.round(pad.h * scale)); return c; }
    function alphaOf(c) { return c.getContext('2d').getImageData(0, 0, c.width, c.height).data; }
    function strokesOn(c, scale, width, round) {
      const x = c.getContext('2d'); x.save(); x.scale(scale, scale);
      if (round) {
        x.strokeStyle = '#000'; x.lineWidth = width; x.lineCap = 'round'; x.lineJoin = 'round'; x.fillStyle = '#000';
        pad.strokes.forEach((s) => {
          const p = s.map(toPx);
          if (p.length === 1) { x.beginPath(); x.arc(p[0].x, p[0].y, width / 2, 0, Math.PI * 2); x.fill(); return; }
          x.beginPath(); x.moveTo(p[0].x, p[0].y); p.slice(1).forEach((q) => x.lineTo(q.x, q.y)); x.stroke();
        });
      } else { x.fillStyle = '#000'; pad.strokes.forEach((s) => drawStroke(x, s, width)); }
      x.restore();
    }
    pad.inkAmount = function () { let n = 0; pad.strokes.forEach((s) => { for (let i = 1; i < s.length; i++) n += Math.hypot((s[i][0] - s[i - 1][0]) * pad.w, (s[i][1] - s[i - 1][1]) * pad.h); }); return n; };
    pad.scoreTrace = function () {
      const k = 0.5;
      const model = maskCanvas(k); textOn(model.getContext('2d'), '#000', k);
      const modelWide = maskCanvas(k); { const x = modelWide.getContext('2d'); x.save(); x.scale(k, k); x.font = pad.fs + 'px ' + FONT; x.direction = 'rtl'; x.textAlign = 'center'; x.lineJoin = 'round'; x.lineWidth = pad.tol * 2; x.strokeStyle = '#000'; x.fillStyle = '#000'; x.strokeText(opts.text, pad.x, pad.base); x.fillText(opts.text, pad.x, pad.base); x.restore(); }
      const childWide = maskCanvas(k); strokesOn(childWide, k, pad.pen * 0.7 + pad.tol * 2, true);
      const childCore = maskCanvas(k); strokesOn(childCore, k, pad.pen * 0.45, true);
      const a = alphaOf(model), b = alphaOf(modelWide), c = alphaOf(childWide), d = alphaOf(childCore);
      let mN = 0, mCov = 0, cN = 0, cIn = 0;
      const miss = new Uint8Array(model.width * model.height);
      for (let i = 3, j = 0; i < a.length; i += 4, j++) {
        if (a[i] > 110) { mN++; if (c[i] > 40) mCov++; else miss[j] = 1; }
        if (d[i] > 60) { cN++; if (b[i] > 40) cIn++; else miss[j] = 2; }
      }
      const coverage = mN ? mCov / mN : 0, precision = cN ? cIn / cN : 0;
      /* نمایش جاهای جامانده (قرمز کم‌رنگ) و جوهرِ بیرون از سرمشق (نارنجی) */
      const o = ov.getContext('2d'); o.clearRect(0, 0, pad.w, pad.h);
      const img = new ImageData(model.width, model.height);
      for (let j = 0; j < miss.length; j++) {
        if (miss[j] === 1) { img.data[j * 4] = 214; img.data[j * 4 + 1] = 52; img.data[j * 4 + 2] = 35; img.data[j * 4 + 3] = 150; }
        else if (miss[j] === 2) { img.data[j * 4] = 235; img.data[j * 4 + 1] = 140; img.data[j * 4 + 2] = 20; img.data[j * 4 + 3] = 170; }
      }
      const tmp = document.createElement('canvas'); tmp.width = model.width; tmp.height = model.height; tmp.getContext('2d').putImageData(img, 0, 0);
      o.save(); o.imageSmoothingEnabled = true; o.drawImage(tmp, 0, 0, pad.w, pad.h); o.restore();
      return { coverage, precision, direction: directionCheck() };
    };
    /* جهت نوشتن: در خط فارسی بیشتر حرکت‌ها از راست به چپ است */
    function directionCheck() {
      let ltr = 0, n = 0;
      pad.strokes.forEach((s) => {
        if (s.length < 4) return;
        const xs = s.map((p) => p[0] * pad.w), ext = Math.max(...xs) - Math.min(...xs);
        if (ext < pad.fs * 0.5) return;
        n++; if (xs[xs.length - 1] - xs[0] > ext * 0.6) ltr++;
      });
      return n >= 2 && ltr / n > 0.5 ? 'ltr' : 'ok';
    }
    /* شباهت شکل برای «مثل سرمشق»: هر دو به جعبهٔ مرزی خودشان بهنجار می‌شوند */
    pad.scoreCopy = function () {
      if (!pad.strokes.length) return { sim: 0 };
      const k = 1;
      const model = maskCanvas(k); textOn(model.getContext('2d'), '#000', k);
      const child = maskCanvas(k); strokesOn(child, k, pad.pen, false);
      function bbox(c) {
        const a = alphaOf(c); let x0 = c.width, y0 = c.height, x1 = -1, y1 = -1;
        for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (a[(y * c.width + x) * 4 + 3] > 60) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
        return x1 < 0 ? null : { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
      }
      const bm = bbox(model), bc = bbox(child);
      if (!bm || !bc) return { sim: 0 };
      const GW = 160, GH = 80;
      function norm(src, bb, grow) {
        const g = document.createElement('canvas'); g.width = GW; g.height = GH; const x = g.getContext('2d');
        const s = Math.min((GW - 12) / bb.w, (GH - 12) / bb.h), w = bb.w * s, h = bb.h * s, ox = (GW - w) / 2, oy = (GH - h) / 2;
        const offs = grow ? [-3, -1.5, 0, 1.5, 3] : [0];
        offs.forEach((dx) => offs.forEach((dy) => x.drawImage(src, bb.x, bb.y, bb.w, bb.h, ox + dx, oy + dy, w, h)));
        return alphaOf(g);
      }
      const mC = norm(model, bm, false), mW = norm(model, bm, true), cC = norm(child, bc, false), cW = norm(child, bc, true);
      let mN = 0, mHit = 0, cN = 0, cHit = 0;
      for (let i = 3; i < mC.length; i += 4) {
        if (mC[i] > 90) { mN++; if (cW[i] > 30) mHit++; }
        if (cC[i] > 90) { cN++; if (mW[i] > 30) cHit++; }
      }
      const r = mN ? mHit / mN : 0, p = cN ? cHit / cN : 0;
      const aspect = Math.min(bm.w / bm.h, bc.w / bc.h) / Math.max(bm.w / bm.h, bc.w / bc.h);
      const f = p + r ? (2 * p * r) / (p + r) : 0;
      return { sim: f * (0.75 + 0.25 * aspect), recall: r, precision: p, direction: directionCheck() };
    };
    /* تصویر نوشتهٔ کودک برای دفتر مشق (فقط جوهر، بریده‌شده) */
    pad.snapshot = function (withGhost) {
      const all = pad.strokes.flat(); if (!all.length) return '';
      let x0 = 1, y0 = 1, x1 = 0, y1 = 0; all.forEach((p) => { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); });
      if (withGhost) { x0 = Math.min(x0, 0.06); x1 = Math.max(x1, 0.94); y0 = Math.min(y0, 0.08); y1 = Math.max(y1, 0.92); }
      const padPx = pad.pen * 1.5;
      const sx = Math.max(0, x0 * pad.w - padPx), sy = Math.max(0, y0 * pad.h - padPx);
      const sw = Math.min(pad.w - sx, (x1 - x0) * pad.w + padPx * 2), sh = Math.min(pad.h - sy, (y1 - y0) * pad.h + padPx * 2);
      const scale = Math.min(1, 360 / sw, 130 / sh);
      const out = document.createElement('canvas'); out.width = Math.max(1, Math.round(sw * scale)); out.height = Math.max(1, Math.round(sh * scale));
      const x = out.getContext('2d'); x.scale(scale, scale); x.translate(-sx, -sy);
      if (withGhost) textOn(x, 'rgba(120, 92, 60, .22)');
      x.fillStyle = '#2b1a10'; pad.strokes.forEach((s) => drawStroke(x, s, pad.pen));
      try { const u = out.toDataURL('image/webp', 0.7); return u.startsWith('data:image/webp') ? u : out.toDataURL('image/png'); } catch { return ''; }
    };
    pad.undo = () => { pad.strokes.pop(); ov.getContext('2d').clearRect(0, 0, pad.w, pad.h); redrawInk(); opts.onChange && opts.onChange(); };
    pad.clear = () => { pad.strokes = []; ov.getContext('2d').clearRect(0, 0, pad.w, pad.h); redrawInk(); opts.onChange && opts.onChange(); };
    pad.clearOverlay = () => ov.getContext('2d').clearRect(0, 0, pad.w, pad.h);
    /* راهنمای جهت: نقطه‌ای که روی سرمشق از راست به چپ می‌رود */
    pad.demo = function () {
      if (reduceMotion()) return;
      const o = ov.getContext('2d'); const c = document.createElement('canvas').getContext('2d');
      c.font = pad.fs + 'px ' + FONT; c.direction = 'rtl'; const wdt = c.measureText(opts.text).width;
      const x0 = pad.x + wdt / 2, x1 = pad.x - wdt / 2, y = pad.base - pad.fs * 0.18; let t0 = 0;
      function step(t) {
        if (pad.destroyed) return; if (!t0) t0 = t;
        const k = Math.min(1, (t - t0) / 1800);
        o.clearRect(0, 0, pad.w, pad.h);
        o.strokeStyle = 'rgba(29,78,137,.35)'; o.lineWidth = 3; o.setLineDash([6, 6]);
        o.beginPath(); o.moveTo(x0, y); o.lineTo(x0 + (x1 - x0) * k, y); o.stroke(); o.setLineDash([]);
        o.font = '26px sans-serif'; o.fillText('✒️', x0 + (x1 - x0) * k - 6, y - 6);
        if (k < 1) requestAnimationFrame(step); else setTimeout(() => o.clearRect(0, 0, pad.w, pad.h), 700);
      }
      requestAnimationFrame(step);
    };
    pad.relayout = layout;
    pad.destroy = () => { pad.destroyed = true; pads.delete(pad); };
    pads.add(pad);
    layout();
    return pad;
  }
  let rT = 0;
  window.addEventListener('resize', () => { clearTimeout(rT); rT = setTimeout(() => pads.forEach((p) => { if (document.contains(p.wrap)) p.relayout(); else p.destroy(); }), 180); });
  function clearPads() { pads.forEach((p) => p.destroy()); }

  /* ───────── تصویر آغاز: نوشته شدن بیت نظامی با قلم نستعلیق ─────────
     گلیف‌ها و «رد قلم» هر حرف در hero-script.js آماده شده‌اند (tools/build-qalam-hero.py).
     هر حرف به ترتیب نوشتن، از راست به چپ، زیر نوک قلم ظاهر می‌شود؛ نقطه‌ها پس از هر کلمه
     گذاشته می‌شوند و سر هر مصراع قلم در دوات زده می‌شود. */
  const PAPER_TILT = -4, PAPER_C = [230, 150], INK = [350, 246]; // دهانهٔ دوات، جایی که در هر پهنای صفحه دیده شود
  function toPaper(p) { // مختصات بیرونی ← مختصات کاغذِ کج‌شده
    const r = -PAPER_TILT * Math.PI / 180, dx = p[0] - PAPER_C[0], dy = p[1] - PAPER_C[1];
    return [PAPER_C[0] + dx * Math.cos(r) - dy * Math.sin(r), PAPER_C[1] + dx * Math.sin(r) + dy * Math.cos(r)];
  }
  function heroArt() {
    const H = window.QalamHero, tilt = 'rotate(' + PAPER_TILT + ' ' + PAPER_C.join(' ') + ')';
    const clips = H ? H.glyphs.map((g, i) => '<clipPath id="qhc' + i + '"><rect class="q-sweep" x="' + (g.b[0] + g.b[2] + 1.5) + '" y="' + (g.b[1] - 2) + '" width="0" height="' + (g.b[3] + 4) + '"/></clipPath>').join('') : '';
    const glyphs = H ? H.glyphs.map((g, i) => '<path d="' + g.d + '" clip-path="url(#qhc' + i + ')"/>').join('') : '';
    return '<div class="q-hero-art" aria-hidden="true"><svg viewBox="0 0 460 280" preserveAspectRatio="xMidYMid slice">' +
      '<defs><linearGradient id="qPaper" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffaf0"/><stop offset="1" stop-color="#f3e2c2"/></linearGradient>' +
      '<linearGradient id="qWood" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5a3418"/><stop offset=".5" stop-color="#7c4a22"/><stop offset="1" stop-color="#5a3418"/></linearGradient>' +
      '<linearGradient id="qReed" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#a87a40"/><stop offset=".45" stop-color="#e2bd7f"/><stop offset="1" stop-color="#9b6d36"/></linearGradient>' +
      '<radialGradient id="qLamp" cx=".75" cy=".1" r=".7"><stop offset="0" stop-color="#ffd98a" stop-opacity=".55"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient>' + clips + '</defs>' +
      '<rect width="460" height="280" fill="url(#qLamp)" class="q-shine"/>' +
      '<rect x="0" y="214" width="460" height="66" fill="url(#qWood)"/>' +
      '<g transform="' + tilt + '"><rect x="70" y="70" width="320" height="168" rx="6" fill="url(#qPaper)" stroke="#d6bb8c"/>' +
      '<rect x="80" y="80" width="300" height="148" rx="4" fill="none" stroke="#b8862b" stroke-opacity=".55" stroke-width="1.2"/>' +
      '<rect x="84" y="84" width="292" height="140" rx="3" fill="none" stroke="#1d4e89" stroke-opacity=".3" stroke-width=".8"/>' +
      '<g class="q-script" fill="#2b1a10">' + glyphs + '</g></g>' +
      /* قلم نی: نوک قط‌خورده و مرکبی؛ نقطهٔ (۰،۰) همان نوک قلم است */
      '<g transform="' + tilt + '"><g class="q-nib" transform="translate(' + toPaper([INK[0], INK[1] - 18]).map((v) => v.toFixed(1)).join(' ') + ')"><g transform="rotate(30)">' +
      '<path d="M-4.2 -88 h8.4 v70 h-8.4 z" fill="url(#qReed)"/><path d="M-4.2 -62 h8.4 M-4.2 -36 h8.4" stroke="#7a4e22" stroke-width="1.4"/>' +
      '<path d="M-4.2 -18 h8.4 L1.6 0 L-1.4 -0.6 z" fill="#c79a5b"/><path d="M-2.6 -8 h5.8 L1.6 0 L-1.4 -0.6 z" fill="#2b1a10"/></g></g></g>' +
      '<g transform="translate(' + INK.join(' ') + ')"><ellipse cx="0" cy="22" rx="26" ry="7" fill="#2a170a" opacity=".5"/><path d="M-20 0 Q-22 22 0 24 Q22 22 20 0 Z" fill="#1d4e89"/><ellipse cx="0" cy="0" rx="20" ry="6" fill="#0f2a4a"/><ellipse cx="0" cy="0" rx="12" ry="3" fill="#000"/></g>' +
      '<g transform="translate(56 228) rotate(-8)"><rect x="0" y="0" width="120" height="16" rx="8" fill="#8a1f1f"/><rect x="10" y="3" width="100" height="10" rx="5" fill="#d8a336" opacity=".7"/></g>' +
      '</svg><span class="q-hakim" data-hk-face="happy"></span></div>';
  }
  /* موتور نوشتن: یک خط زمانی ساده با requestAnimationFrame (بدون وابستگی به پشتیبانی مرورگر از انیمیشنِ clipPath) */
  function heroWrite(art) {
    const H = window.QalamHero;
    if (!art || !H) return;
    const nib = art.querySelector('.q-nib'), script = art.querySelector('.q-script');
    const rects = Array.from(art.querySelectorAll('.q-sweep'));
    const ink = toPaper([INK[0], INK[1] + 3]), above = toPaper([INK[0], INK[1] - 18]);
    const place = (p) => nib.setAttribute('transform', 'translate(' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + ')');
    const reveal = (i, k) => { const g = H.glyphs[i], w = (g.b[2] + 3) * k; rects[i].setAttribute('x', (g.b[0] + g.b[2] + 1.5 - w).toFixed(2)); rects[i].setAttribute('width', w.toFixed(2)); };
    if (reduceMotion()) { H.glyphs.forEach((_, i) => reveal(i, 1)); place(above); return; }

    const moves = [], shows = [];
    let t = 0, pos = above;
    const go = (to, d) => { moves.push({ t0: t, t1: t + d, a: pos, b: to }); t += d; pos = to; };
    const dip = () => { go(above, Math.min(600, 160 + Math.hypot(pos[0] - above[0], pos[1] - above[1]) * 1.8)); go(ink, 200); t += 90; go(above, 220); };
    const travel = (to) => go(to, Math.min(260, 30 + Math.hypot(pos[0] - to[0], pos[1] - to[1]) * 1.2));
    t = 400; dip();
    H.glyphs.forEach((g, i) => {
      if (i && g.l !== H.glyphs[i - 1].l) dip();
      if (g.k) { // نقطه: قلم می‌رود و کوتاه روی کاغذ می‌نشیند
        travel(g.t[0]); shows.push({ i, t0: t, t1: t + 90 }); go([g.t[0][0] - 1, g.t[0][1] + 1], 45); go(g.t[0], 45); return;
      }
      if (g.g && i) t += 110; // فاصلهٔ میان کلمه‌ها: قلم برداشته می‌شود
      travel(g.t[0]);
      const dur = 70 + g.b[2] * 6.5, n = g.t.length - 1;
      shows.push({ i, t0: t, t1: t + dur });
      for (let k = 1; k <= n; k++) go(g.t[k], dur / n);
    });
    t += 250; go(above, 700);
    const fadeAt = t + 3600, total = fadeAt + 800;
    const ease = (x) => 0.5 - Math.cos(Math.PI * x) / 2;

    let e = 0, last = 0, raf = 0;
    function frame(now) {
      if (!document.contains(art)) return cancelAnimationFrame(raf);
      e = (e + Math.min(50, last ? now - last : 0)) % total; last = now;
      let p = above;
      for (const m of moves) { if (e < m.t0) break; p = e >= m.t1 ? m.b : (() => { const k = ease((e - m.t0) / (m.t1 - m.t0)); return [m.a[0] + (m.b[0] - m.a[0]) * k, m.a[1] + (m.b[1] - m.a[1]) * k]; })(); }
      place(p);
      for (const s of shows) reveal(s.i, Math.max(0, Math.min(1, (e - s.t0) / (s.t1 - s.t0))));
      script.style.opacity = e > fadeAt ? String(1 - (e - fadeAt) / 800) : '1';
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
  }

  /* نقشهٔ سفر متحرک (HakimTrip): قلم نی روی برگِ مذهّب */
  function makeTrip() {
    const F = window.QalamTrip;
    if (!F || !window.HakimTrip) return null;
    try {
      return window.HakimTrip.create(F({
        info: (i) => {
          const l = D.lessons[i], t = tasksOf(l).length, d = lessonSolved(l);
          return { locked: false, seen: d > 0 || Boolean(profile.seen && profile.seen[l.id]), solved: d, total: t, stars: lessonStars(l), won: d >= t, title: l.title, topic: 'سرمشق: ' + l.words.slice(0, 4).join('، '), pages: 'درس ' + fa(l.n) + ' کتاب خط تحریری' };
        },
        status: (i, S) => (S.won ? 'این درس را کامل نوشته‌ای!' : fa(S.solved || 0) + ' از ' + fa(S.total) + ' مشق این درس'),
        open: (i) => openLesson(i),
        tone: (k) => tone(k),
        sound: () => Boolean(profile.sound),
        toast: (m) => HC()?.say?.(m),
        lockedNotice: () => {}
      }));
    } catch (e) {
      return null;
    }
  }
  /* ───────── صفحهٔ آغاز ───────── */
  function renderMap() {
    clearPads();
    const trip = makeTrip();
    const w = W();
    const units = D.lessons.map((l) => ({ title: 'درس ' + fa(l.n) + ': ' + l.title, solved: lessonSolved(l), total: tasksOf(l).length, locked: false }));
    const nextIdx = nextLessonIdx();
    const done = units.reduce((a, u) => a + u.solved, 0), total = units.reduce((a, u) => a + u.total, 0);
    const last14 = []; for (let i = 13; i >= 0; i--) { const d = new Date(Date.now() - i * 864e5); last14.push(d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0')); }
    const nb = loadBook();
    main.innerHTML = `
      <section class="q-hero">
        <div class="card q-hero-copy">
          <p class="eyebrow">کارگاه خط تحریری نستعلیق — پایهٔ پنجم</p>
          <h2>سلام ${esc(profile.name)}! قلمت را بردار ✒️</h2>
          <p>سرمشق‌های همین کتاب خط تحریری، درس به درس. حکیم کنار دستت می‌نشیند، جاهایی را که قلمت جا انداخته نشانت می‌دهد و نوشته‌هایت را در دفتر مشق نگه می‌دارد تا خط امروزت را با خط دیروزت مقایسه کنی.</p>
          <div class="q-method">${D.method.map((m, i) => '<div><b>' + ['۱) مشق نظری', '۲) مشق عملی', '۳) مقایسه با خودت'][i] + '</b>' + esc(m.split(':').slice(1).join(':') || m) + '</div>').join('')}</div>
          <div class="row" style="margin-top:12px">
            <button type="button" class="btn-primary" id="goNext">${done ? '✒️ ادامه: درس ' + fa(nextIdx + 1) : '✒️ شروع از درس اول'}</button>
            <button type="button" class="btn-soft" id="goBook">📒 دفتر مشق (${fa(nb.length)})</button>
          </div>
        </div>
        ${heroArt()}
      </section>
      ${trip ? trip.render() : W() ? W().journey(units, { word: 'درس', nextIdx, done, total, title: 'مسیر ۱۹ درس کتاب' }) : ''}
      <section class="q-grid2">
        <div class="card">
          <h3 style="margin-top:0">🧰 پیش از نوشتن روی کاغذ <small class="muted">(از مقدمهٔ کتاب)</small></h3>
          <p class="muted" style="margin:0 0 8px;font-size:.88rem">هر عادتی را که امروز رعایت کردی لمس کن:</p>
          <div class="q-habits">${D.habits.map((h) => `<button type="button" class="q-habit" data-habit="${h.id}" aria-pressed="${profile.habits[today()] && profile.habits[today()].includes(h.id) ? 'true' : 'false'}"><span class="ic" aria-hidden="true">${h.icon}</span><span><b>${esc(h.title)}</b>${esc(h.text)}</span></button>`).join('')}</div>
        </div>
        <div class="card">
          <h3 style="margin-top:0">📅 تمرین مستمر — ۱۴ روز اخیر</h3>
          <p class="muted" style="margin:0;font-size:.88rem">کتاب می‌گوید تمرینِ کوتاهِ هر روزه، خط را زیبا می‌کند. هر روز که در قلمستان یا روی برگهٔ مشق بنویسی، یک مهر طلایی می‌گیری.</p>
          <div class="q-days" role="img" aria-label="${fa(last14.filter((d) => profile.days.includes(d)).length)} روز تمرین در ۱۴ روز اخیر">${last14.map((d) => `<span class="q-day${profile.days.includes(d) ? ' on' : ''}">${fa(Number(d.slice(-2)))}</span>`).join('')}</div>
          <div class="q-tools" style="margin-top:12px">
            <button type="button" class="q-tool" id="toolSheet"><span class="ic" aria-hidden="true">🖨️</span><b>برگهٔ مشق</b><small>سرمشق هر درس برای مداد و کاغذ</small></button>
            <button type="button" class="q-tool" id="toolBook"><span class="ic" aria-hidden="true">📒</span><b>دفتر مشق</b><small>خط امروز در برابر خط دیروز</small></button>
            <button type="button" class="q-tool" id="toolCert"><span class="ic" aria-hidden="true">🏆</span><b>گواهی‌نامه</b><small>کارنامهٔ ۱۹ درس</small></button>
          </div>
        </div>
      </section>
      ${W() ? W().certBanner({ done, total, word: 'درس', taskWord: 'تمرین', nextIdx }) : ''}`;
    w?.bind(main, { cert: renderCertificate });
    HC()?.paintFaces(main);
    main.querySelectorAll('[data-open-lesson]').forEach((b) => (b.onclick = () => openLesson(Number(b.getAttribute('data-open-lesson')))));
    heroWrite(main.querySelector('.q-hero-art'));
    $('goNext').onclick = () => (trip ? trip.goNext() : openLesson(nextIdx));
    $('goBook').onclick = renderBook; $('toolBook').onclick = renderBook;
    $('toolSheet').onclick = () => renderSheet(nextIdx); $('toolCert').onclick = renderCertificate;
    main.querySelectorAll('[data-habit]').forEach((b) => (b.onclick = () => {
      const t = today(); const list = profile.habits[t] || (profile.habits[t] = []);
      const id = b.getAttribute('data-habit'); const on = list.includes(id);
      if (on) list.splice(list.indexOf(id), 1); else list.push(id);
      b.setAttribute('aria-pressed', on ? 'false' : 'true');
      const keys = Object.keys(profile.habits).sort(); if (keys.length > 30) keys.slice(0, keys.length - 30).forEach((k) => delete profile.habits[k]);
      if (!on && list.length === D.habits.length) HC()?.say('آفرین! همهٔ آمادگی‌های کتاب را رعایت کردی؛ حالا با خیال راحت بنویس.', 'happy');
      save();
    }));
    if (trip) trip.mount(main);
    main.focus({ preventScroll: true });
  }

  /* ───────── درس ───────── */
  let lessonIdx = 0, stepIdx = 0, stageStartedAt = Date.now();
  /* حرکت حین بازی: قلم نی با هر مشقِ قبول‌شده روی برگ مشق جلو می‌رود */
  window.HakimPlay && HakimPlay.track({
    theme: 'qalam', after: '#main .hw-steps',
    progress: () => {
      if (!document.querySelector('#main .q-lesson-head')) return null;
      const les = D.lessons[lessonIdx];
      return { done: lessonSolved(les), total: tasksOf(les).length, key: les.id };
    }
  });
  function openLesson(i, step) {
    lessonIdx = Math.max(0, Math.min(D.lessons.length - 1, i));
    const les = D.lessons[lessonIdx];
    const tasks = tasksOf(les);
    if (step == null) { const f = tasks.findIndex((t) => !profile.done[t.id]?.ok); step = f < 0 ? 0 : f; }
    stepIdx = step;
    if (!profile.seen[les.id]) { profile.seen[les.id] = 1; save(); }
    stageStartedAt = Date.now();
    renderStep();
  }
  function lessonHead(les, tasks) {
    const w = W();
    const seenMax = Math.max(stepIdx, tasks.reduce((m, t, i) => (profile.done[t.id]?.ok ? i + 1 : m), 0));
    return `<div class="no-print row" style="margin-bottom:10px"><button type="button" id="backMap">🗺️ مسیر درس‌ها</button><span class="spacer"></span>
        ${lessonIdx > 0 ? '<button type="button" id="prevLes">→ درس قبل</button>' : ''}${lessonIdx < D.lessons.length - 1 ? '<button type="button" id="nextLes">درس بعد ←</button>' : ''}</div>
      <div class="q-lesson-head"><div><p class="eyebrow">درس ${fa(les.n)} از ۱۹ — کتاب خط تحریری پنجم</p><h2>${esc(les.title)}</h2></div>
        ${les.target ? `<span class="q-target" aria-label="حرف‌های این درس: ${esc(Array.from(les.target).join('، '))}">${esc(Array.from(les.target).join(' '))}</span>` : ''}</div>
      ${w ? w.steps(tasks.map((t) => t.label), stepIdx, Math.min(tasks.length - 1, seenMax)) : ''}`;
  }
  function bindHead(tasks) {
    $('backMap').onclick = renderMap;
    if ($('prevLes')) $('prevLes').onclick = () => openLesson(lessonIdx - 1);
    if ($('nextLes')) $('nextLes').onclick = () => openLesson(lessonIdx + 1);
    main.querySelectorAll('[data-hw-step]').forEach((b) => (b.onclick = () => { stepIdx = Number(b.getAttribute('data-hw-step')); renderStep(); }));
    void tasks;
  }
  function renderStep() {
    clearPads();
    const les = D.lessons[lessonIdx], tasks = tasksOf(les), t = tasks[stepIdx];
    HC()?.taskStart();
    if (t.kind === 'look') return renderLook(les, tasks, t);
    return renderPadTask(les, tasks, t);
  }

  function renderLook(les, tasks, t) {
    const first = les.n === 1 ? letterGroups(les)[0] : les.words[0];
    const modelWords = les.n === 1 ? letterGroups(les).join('    ') : les.words.join('  ');
    main.innerHTML = lessonHead(les, tasks) + `
      <section class="card" aria-labelledby="lookTitle">
        <h3 id="lookTitle" style="margin-top:0">👀 مشق نظری: خوب نگاه کن، شکل و اندازه را به خاطر بسپار</h3>
        <div style="text-align:center"><span class="q-reveal" role="img" aria-label="نوشته شدن کلمهٔ ${esc(first)} از راست به چپ"><span class="txt">${targetHtml(first, les.target)}</span><span class="pen" aria-hidden="true">✒️</span></span></div>
        <p class="muted" style="text-align:center;margin:0 0 10px">قلم حکیم از <b>راست به چپ</b> می‌نویسد. ${les.target ? 'حرف‌های قرمز همان اتصال‌هایی است که در این درس یاد می‌گیری.' : ''}</p>
        <div class="q-model"><span class="nas" lang="fa">${targetHtml(modelWords, les.target)}</span></div>
        ${les.sentences.length ? `<p class="eyebrow" style="margin-top:12px">جمله‌های سرمشق این درس</p><div class="q-model"><span class="nas">${les.sentences.map((s) => targetHtml(s, les.target)).join('<br>')}</span></div>` : ''}
        <h4 style="margin:14px 0 0">📌 نکته‌های کتاب برای این درس</h4>
        <ul class="q-tips">${les.tips.map((x) => '<li>' + esc(x) + '</li>').join('')}</ul>
        <div class="q-actions"><button type="button" class="btn-lapis" id="replay">↻ دوباره نوشتن را ببین</button><span class="spacer"></span><button type="button" class="btn-primary" id="lookDone">دیدم و به خاطر سپردم؛ برویم پررنگ کنیم ←</button></div>
      </section>`;
    bindHead(tasks);
    $('replay').onclick = () => { const el = main.querySelector('.q-reveal'); el.querySelectorAll('.txt,.pen').forEach((n) => { n.style.animation = 'none'; void n.offsetWidth; n.style.animation = ''; }); };
    $('lookDone').onclick = () => {
      if (!profile.done[t.id]?.ok) { profile.done[t.id] = { ok: true, stars: 3 }; profile.xp += 5; save(); }
      stepIdx = 1; renderStep();
    };
    HC()?.say(les.n === 1 ? 'اول همهٔ حرف‌ها را با دقت نگاه کن؛ کشیده‌ها به اندازهٔ ۷ تا ۹ «صفر» هستند.' : 'به حرف‌های قرمز دقت کن: ' + les.tips[0], 'wise');
    main.focus({ preventScroll: true });
  }

  function starsFor(t, r) {
    if (t.kind === 'trace') {
      if (r.coverage >= 0.82 && r.precision >= 0.8) return 3;
      if (r.coverage >= 0.72 && r.precision >= 0.7) return 2;
      if (r.coverage >= 0.6 && r.precision >= 0.58) return 1;
      return 0;
    }
    if (r.sim >= 0.6) return 3;
    if (r.sim >= 0.46) return 2;
    if (r.sim >= 0.32) return 1;
    return 0;
  }
  function renderPadTask(les, tasks, t) {
    const trace = t.kind === 'trace';
    const book = loadBook();
    const prev = book.filter((e) => e.text === t.text && e.lesson === les.n).slice(-1)[0];
    main.innerHTML = lessonHead(les, tasks) + `
      <section class="card q-pad-card" aria-labelledby="padTitle">
        <div class="q-pad-title"><h3 id="padTitle">${trace ? (t.sentence ? '📜 جملهٔ سرمشق را پررنگ کن' : '✍️ کلمهٔ کم‌رنگ را پررنگ کن') : '🖋️ مانند سرمشق بنویس'}</h3>
          <span class="muted" style="font-size:.85rem">${trace ? 'از نقطهٔ آبی (سمت راست) شروع کن' : 'اول سرمشق را خوب ببین، بعد در سطر پایین بنویس'}</span></div>
        ${trace ? '' : `<div class="q-copy-model" aria-label="سرمشق: ${esc(t.text)}"><span class="nas">${targetHtml(t.text, les.target)}</span></div>`}
        <div id="padHost"></div>
        <div class="q-meter" aria-live="polite">${trace
          ? '<div>پوشش سرمشق: <b id="mCov">—</b><div class="q-bar"><span id="bCov"></span></div></div><div>دقت قلم: <b id="mPre">—</b><div class="q-bar"><span id="bPre"></span></div></div>'
          : '<div>شباهت به سرمشق: <b id="mSim">—</b><div class="q-bar"><span id="bSim"></span></div></div><div>بهترین نتیجه‌ات: <b>' + (profile.done[t.id]?.best ? fa(Math.round(profile.done[t.id].best * 100)) + '٪' : '—') + '</b></div>'}</div>
        <div class="q-feedback" id="fb" role="status"></div>
        <div class="q-actions">
          <button type="button" id="undo">↶ برگرداندن آخرین حرکت</button>
          <button type="button" id="clear">🧽 پاک کردن</button>
          ${trace ? '<button type="button" id="demo">👁️ جهت نوشتن</button>' : ''}
          <span class="spacer"></span>
          <button type="button" class="btn-primary" id="check">✔ حکیم ببیند</button>
          <button type="button" class="btn-gold" id="next" hidden>ادامه ←</button>
        </div>
        ${prev && prev.img ? `<div class="q-compare" id="cmp"><figure><img src="${esc(prev.img)}" alt="نوشتهٔ قبلی تو از ${esc(t.text)}"><figcaption>نوشتهٔ قبلی‌ات — ${esc(faDate(prev.ts))}</figcaption></figure><figure id="cmpNow"><figcaption>نوشتهٔ امروزت اینجا می‌آید</figcaption></figure></div>` : ''}
        <details style="margin-top:10px"><summary>نمی‌توانم با لمس یا موس بنویسم</summary><p class="muted" style="margin:6px 0">می‌توانی همین سرمشق را از «🖨️ برگهٔ مشق» چاپ کنی و با مداد روی کاغذ بنویسی؛ بعد این مرحله را با راهنما کامل کن.</p><button type="button" id="paperDone">روی کاغذ نوشتم ✓</button></details>
      </section>
      ${les.words.length > 4 ? freePracticeHtml(les) : ''}`;
    bindHead(tasks);
    let triesBad = 0;
    const pad = createPad($('padHost'), {
      text: t.text, mode: trace ? 'trace' : 'copy',
      onStart: () => { const fb = $('fb'); fb.className = 'q-feedback'; },
      onChange: () => { $('check').disabled = !pad.strokes.length; }
    });
    $('check').disabled = true;
    if (!fontReady()) waitFont().then(() => pad.relayout());
    $('undo').onclick = () => pad.undo();
    $('clear').onclick = () => pad.clear();
    if ($('demo')) $('demo').onclick = () => pad.demo();
    setTimeout(() => { if (trace && !profile.done[t.id]) pad.demo(); }, 500);
    const fb = (cls, html) => { const el = $('fb'); el.className = 'q-feedback show ' + cls; el.innerHTML = html; };
    $('check').onclick = () => {
      if (pad.inkAmount() < (trace ? pad.fs * 0.8 : pad.fs * 0.6)) { fb('info', 'هنوز چیزی ننوشته‌ای! قلم را روی ' + (trace ? 'کلمهٔ کم‌رنگ' : 'سطر') + ' بکش.'); return; }
      const r = trace ? pad.scoreTrace() : pad.scoreCopy();
      const st = starsFor(t, r);
      if (trace) {
        $('mCov').textContent = fa(Math.round(r.coverage * 100)) + '٪'; $('bCov').style.width = Math.round(r.coverage * 100) + '%';
        $('mPre').textContent = fa(Math.round(r.precision * 100)) + '٪'; $('bPre').style.width = Math.round(r.precision * 100) + '%';
      } else { $('mSim').textContent = fa(Math.round(r.sim * 100)) + '٪'; $('bSim').style.width = Math.round(r.sim * 100) + '%'; }
      const ok = st > 0;
      const tips = [];
      if (trace && r.coverage < 0.72) tips.push('جاهای قرمزِ روی سرمشق را قلمت جا انداخته؛ همه‌جای کلمه را پررنگ کن.');
      if (trace && r.precision < 0.7) tips.push('جاهای نارنجی جوهری است که از سرمشق بیرون زده؛ آرام‌تر و دقیق‌تر روی خط بنویس.');
      if (!trace && r.recall < 0.5) tips.push('بخش‌هایی از سرمشق در نوشته‌ات دیده نمی‌شود؛ دوباره به سرمشق نگاه کن.');
      if (r.direction === 'ltr') tips.push('در خط فارسی از راست به چپ می‌نویسیم؛ حرکت قلمت بیشتر از چپ به راست بود.');
      HC()?.reportAnswer({
        gameId: GAME_ID, name: profile.name, stage: 'درس ' + fa(les.n) + ': ' + les.title, questionId: t.id,
        questionText: (trace ? 'پررنگ کردن «' : 'نوشتن مانند سرمشق «') + t.text + '»',
        studentAnswer: trace ? 'پوشش ' + Math.round(r.coverage * 100) + '٪، دقت ' + Math.round(r.precision * 100) + '٪' : 'شباهت ' + Math.round(r.sim * 100) + '٪',
        correctAnswer: trace ? 'پوشش و دقت بالای ۶۰٪' : 'شباهت بالای ۳۰٪', isCorrect: ok, attempts: triesBad + 1, diagnostic: 'skill:khat'
      });
      HC()?.answer(ok); window.HakimPlay?.answer(ok, $('check'));
      /* ذخیره در دفتر مشق (هر نوشتهٔ قابل قبول، و نوشته‌های جملهٔ سرمشق) */
      const img = pad.snapshot(false);
      if (img && (ok || t.sentence)) {
        const list = loadBook();
        list.push({ id: Date.now().toString(36), lesson: les.n, text: t.text, kind: t.sentence ? 'sentence' : t.kind, ts: Date.now(), img, stars: st });
        saveBook(list);
        if ($('cmpNow')) $('cmpNow').innerHTML = '<img src="' + img + '" alt="نوشتهٔ امروز تو از ' + esc(t.text) + '"><figcaption>نوشتهٔ امروزت — ببین چقدر بهتر شده؟</figcaption>';
      }
      if (ok) {
        tone('win');
        const was = profile.done[t.id];
        const best = Math.max(was?.best || 0, trace ? (r.coverage + r.precision) / 2 : r.sim);
        profile.done[t.id] = { ok: true, stars: Math.max(was?.stars || 0, st), best };
        if (!was?.ok) profile.xp += 10 + st * 5;
        markDay(); save();
        fb('ok', '<span class="q-stars" aria-label="' + fa(st) + ' ستاره">' + '★'.repeat(st) + '☆'.repeat(3 - st) + '</span> ' +
          (st === 3 ? 'عالی! درست مثل سرمشق.' : st === 2 ? 'خیلی خوب! یک بار دیگر بنویسی، ستارهٔ سوم هم می‌آید.' : 'قبول شد! با دقت بیشتر ستاره‌های بیشتری می‌گیری.') +
          (tips.length ? '<br><small>' + esc(tips[0]) + '</small>' : ''));
        $('next').hidden = false; $('next').focus();
        afterTask(les);
      } else {
        triesBad++; tone('err');
        fb('err', esc(tips[0] || 'کمی دیگر دقت کن؛ دوباره امتحان کن.') + (triesBad >= 2 ? ' <b>راهنما:</b> دکمهٔ «پاک کردن» را بزن و آهسته‌تر، از راست به چپ بنویس.' : ''));
      }
    };
    $('next').onclick = () => {
      const nt = tasks.findIndex((x, i) => i > stepIdx && !profile.done[x.id]?.ok);
      if (nt > -1) { stepIdx = nt; renderStep(); }
      else if (stepIdx < tasks.length - 1) { stepIdx++; renderStep(); }
      else renderMap();
    };
    $('paperDone').onclick = () => {
      if (!profile.done[t.id]?.ok) { profile.done[t.id] = { ok: true, stars: 1, paper: true }; profile.xp += 5; markDay(); save(); }
      HC()?.reportAnswer({ gameId: GAME_ID, name: profile.name, stage: 'درس ' + fa(les.n) + ': ' + les.title, questionId: t.id, questionText: 'نوشتن «' + t.text + '» روی کاغذ', studentAnswer: 'روی کاغذ', correctAnswer: '', isCorrect: true, diagnostic: 'skill:khat-paper' });
      fb('ok', 'آفرین! نوشتهٔ کاغذی‌ات را به آموزگار یا خانواده نشان بده.'); $('next').hidden = false; afterTask(les);
    };
    bindFree(les);
    main.focus({ preventScroll: true });
  }

  /* تمرین آزاد با همهٔ کلمه‌های سرمشق کتاب */
  function freePracticeHtml(les) {
    const words = les.n === 1 ? les.words : les.words.slice(4).concat(les.sentences.slice(1));
    return `<section class="card q-free" aria-labelledby="freeTitle"><h3 id="freeTitle" style="margin-top:0">🌿 تمرین آزاد با بقیهٔ سرمشق‌های این درس</h3>
      <p class="muted" style="margin:0 0 8px;font-size:.88rem">هر کلمه را که دوست داری انتخاب کن و پررنگ کن؛ نوشته‌هایت در دفتر مشق می‌ماند.</p>
      <div class="q-chips">${words.map((x) => `<button type="button" class="q-chip${profile.free[les.n + ':' + x] ? ' done' : ''}" data-free="${esc(x)}" aria-pressed="false">${esc(x)}</button>`).join('')}</div>
      <div id="freeHost" style="margin-top:10px"></div></section>`;
  }
  function bindFree(les) {
    let fpad = null;
    main.querySelectorAll('[data-free]').forEach((b) => (b.onclick = () => {
      main.querySelectorAll('[data-free]').forEach((x) => x.setAttribute('aria-pressed', 'false'));
      b.setAttribute('aria-pressed', 'true');
      const text = b.getAttribute('data-free');
      if (fpad) fpad.destroy();
      const host = $('freeHost'); host.innerHTML = '';
      fpad = createPad(host, { text, mode: 'trace' });
      const row = document.createElement('div'); row.className = 'q-actions';
      row.innerHTML = '<button type="button" data-a="undo">↶ برگرداندن</button><button type="button" data-a="clear">🧽 پاک کردن</button><span class="spacer"></span><button type="button" class="btn-primary" data-a="ok">✔ حکیم ببیند</button><span role="status" class="muted" data-a="out"></span>';
      host.appendChild(row);
      row.querySelector('[data-a=undo]').onclick = () => fpad.undo();
      row.querySelector('[data-a=clear]').onclick = () => fpad.clear();
      row.querySelector('[data-a=ok]').onclick = () => {
        const out = row.querySelector('[data-a=out]');
        if (fpad.inkAmount() < fpad.fs * 0.8) { out.textContent = 'اول روی کلمه بنویس.'; return; }
        const r = fpad.scoreTrace(); const st = starsFor({ kind: 'trace' }, r);
        out.textContent = 'پوشش ' + fa(Math.round(r.coverage * 100)) + '٪ — دقت ' + fa(Math.round(r.precision * 100)) + '٪ ' + (st ? '★'.repeat(st) : '— دوباره امتحان کن');
        if (st) {
          tone('win');
          const key = les.n + ':' + text;
          if (!profile.free[key]) { profile.free[key] = st; profile.xp += 4; b.classList.add('done'); }
          markDay(); save();
          const img = fpad.snapshot(false);
          if (img) { const list = loadBook(); list.push({ id: Date.now().toString(36), lesson: les.n, text, kind: 'free', ts: Date.now(), img, stars: st }); saveBook(list); }
        }
      };
      if (!fontReady()) waitFont().then(() => fpad.relayout());
      host.scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth', block: 'center' });
    }));
  }

  const celebrated = {};
  function afterTask(les) {
    const tasks = tasksOf(les);
    if (lessonSolved(les) !== tasks.length || celebrated[les.id]) return;
    celebrated[les.id] = true;
    const st = lessonStars(les);
    const allDone = D.lessons.every((l) => lessonSolved(l) === tasksOf(l).length);
    HC()?.reportStage({ gameId: GAME_ID, name: profile.name, stage: 'درس ' + fa(les.n) + ': ' + les.title, stageId: les.id, solved: tasks.length, total: tasks.length, stars: st, guided: scored(les).filter((t) => profile.done[t.id]?.paper).length, xp: profile.xp, durationSec: (Date.now() - stageStartedAt) / 1000, startedAt: stageStartedAt });
    HC()?.stageDone('درس ' + fa(les.n), st === 3);
    const w = W(); if (!w) return;
    const ni = D.lessons.findIndex((l) => lessonSolved(l) < tasksOf(l).length);
    setTimeout(() => w.celebrate({
      key: GAME_ID + ':' + les.id, word: 'درس', title: les.title, stars: st, badge: les.target ? 'استاد اتصال ' + Array.from(les.target).join('، ') : 'الفبای تحریری', isFinal: allDone,
      text: allDone ? 'همهٔ ۱۹ درس کتاب خط تحریری را نوشتی! گواهی‌نامه و تابلوی خطت آماده است.' : 'نوشته‌هایت در دفتر مشق ذخیره شد. فردا دوباره بنویس و با امروز مقایسه کن!',
      onNext: ni > -1 ? () => openLesson(ni) : null, nextLabel: ni > -1 ? 'درس بعدی ←' : '', onMap: renderMap, onCert: renderCertificate, reviewLabel: 'دیدن مشق‌هایم'
    }), 900);
  }

  /* ───────── دفتر مشق ───────── */
  function renderBook(filterText) {
    clearPads();
    const list = loadBook().slice().reverse();
    const byText = {};
    loadBook().forEach((e) => { (byText[e.text] = byText[e.text] || []).push(e); });
    const multi = Object.keys(byText).filter((k) => byText[k].length > 1);
    const ft = typeof filterText === 'string' ? filterText : '';
    main.innerHTML = `
      <div class="no-print row" style="margin-bottom:10px"><button type="button" id="backMap">🗺️ مسیر درس‌ها</button></div>
      <section class="card">
        <p class="eyebrow">دفتر مشق ${esc(profile.name)}</p>
        <h2 style="margin:0 0 4px">📒 خط امروزم را با خط دیروزم مقایسه می‌کنم</h2>
        <p class="muted" style="margin:0 0 12px">کتاب می‌گوید: خطت را با خط دیگران مقایسه نکن؛ با خط روزهای قبلِ خودت مقایسه کن. هر نوشته را می‌توانی «تابلو» کنی و چاپ کنی.</p>
        ${multi.length ? `<h3 style="margin:8px 0 0">📈 سیر پیشرفت</h3><div class="row" style="margin:6px 0">${multi.slice(-8).map((k) => `<button type="button" class="q-chip" data-tl="${esc(k)}" aria-pressed="${k === ft ? 'true' : 'false'}">${esc(k)}</button>`).join('')}</div>` : ''}
        ${ft && byText[ft] ? `<div class="q-timeline" aria-label="سیر پیشرفت ${esc(ft)}">${byText[ft].map((e, i) => `<figure><img src="${esc(e.img)}" alt="نوشتهٔ ${fa(i + 1)} از ${esc(ft)}"><figcaption>${i === 0 ? 'اولین بار' : 'بار ' + fa(i + 1)} — ${esc(faDate(e.ts))}</figcaption></figure>`).join('')}</div>` : ''}
        ${list.length ? `<div class="q-book-grid">${list.map((e) => `<article class="q-entry"><img src="${esc(e.img)}" alt="نوشتهٔ تو: ${esc(e.text)}"><div class="meta"><span class="nas" style="font-size:1.2rem;line-height:1.4">${esc(e.text)}</span><span>${esc(faDate(e.ts))} ${e.stars ? '★'.repeat(e.stars) : ''}</span></div><div class="row"><button type="button" data-plaque="${esc(e.id)}">🖼️ تابلو کن</button><button type="button" data-del="${esc(e.id)}" aria-label="حذف نوشتهٔ ${esc(e.text)}">🗑️</button></div></article>`).join('')}</div>`
          : '<p>هنوز نوشته‌ای ذخیره نشده. از درس اول شروع کن؛ هر نوشتهٔ قبول‌شده اینجا می‌آید.</p>'}
      </section>`;
    $('backMap').onclick = renderMap;
    main.querySelectorAll('[data-tl]').forEach((b) => (b.onclick = () => renderBook(b.getAttribute('data-tl'))));
    main.querySelectorAll('[data-plaque]').forEach((b) => (b.onclick = () => renderPlaque(b.getAttribute('data-plaque'))));
    main.querySelectorAll('[data-del]').forEach((b) => (b.onclick = () => { if (confirm('این نوشته از دفتر مشق پاک شود؟')) { saveBook(loadBook().filter((e) => e.id !== b.getAttribute('data-del'))); renderBook(ft); } }));
    main.focus({ preventScroll: true });
  }

  /* ───────── تابلوی خط من (چاپی) ───────── */
  function frameSvg() {
    let knots = '';
    for (let i = 0; i < 18; i++) { const x = 40 + i * 51; knots += `<circle cx="${x}" cy="22" r="5" fill="#d8a336"/><circle cx="${x}" cy="685" r="5" fill="#d8a336"/>`; }
    return `<svg class="frame" viewBox="0 0 1000 707" preserveAspectRatio="none" aria-hidden="true">
      <rect x="6" y="6" width="988" height="695" fill="#1d4e89"/><rect x="18" y="18" width="964" height="671" fill="none" stroke="#d8a336" stroke-width="6"/>
      <rect x="44" y="44" width="912" height="619" fill="#fffaf0" stroke="#d8a336" stroke-width="3"/><rect x="58" y="58" width="884" height="591" fill="none" stroke="#6b3f1d" stroke-opacity=".4" stroke-width="1.5"/>
      ${knots}
      ${[[44, 44, 0], [956, 44, 90], [956, 663, 180], [44, 663, 270]].map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M0 0 h90 q-30 10 -40 40 q-10 30 -50 50 z" fill="#d8a336"/><path d="M0 0 h60 q-20 8 -28 28 q-8 20 -32 32 z" fill="#1d4e89"/><circle cx="18" cy="18" r="7" fill="#c8321f"/></g>`).join('')}
      <path d="M440 44 q60 -30 120 0 q-60 24 -120 0z" fill="#d8a336"/></svg>`;
  }
  function renderPlaque(id) {
    clearPads();
    const e = loadBook().find((x) => x.id === id); if (!e) return renderBook();
    main.innerHTML = `<div class="no-print row" style="margin-bottom:10px"><button type="button" id="backBook">📒 بازگشت به دفتر مشق</button><span class="spacer"></span><button type="button" class="btn-primary" id="printP">🖨️ چاپ تابلو (A4)</button></div>
      <div class="q-plaque">${frameSvg()}<div class="p-in"><p class="p-sub" style="margin:0">به نام خداوند جان و خرد</p><img src="${esc(e.img)}" alt="خط ${esc(profile.name)}: ${esc(e.text)}"><p class="p-name" style="margin:0">به خط ${esc(profile.name)}</p><p class="p-sub" style="margin:0">قلمستان حکیمستان — درس ${fa(e.lesson)} خط تحریری پنجم — ${esc(faDate(e.ts))}</p></div></div>`;
    $('backBook').onclick = () => renderBook();
    $('printP').onclick = () => window.print();
    main.focus({ preventScroll: true });
  }

  /* ───────── برگهٔ مشق چاپی (مثل صفحه‌های کتاب) ───────── */
  function renderSheet(idx) {
    clearPads();
    const les = D.lessons[idx] || D.lessons[0];
    const words = les.n === 1 ? les.words : les.words;
    const rows = []; for (let i = 0; i < words.length; i += 5) rows.push(words.slice(i, i + 5).join('  '));
    const block = (txt) => `<div class="s-row model">${targetHtml(txt, les.target)}</div><div class="s-row pale">${esc(txt)}</div><div class="s-row pale">${esc(txt)}</div><div class="s-row blank" aria-hidden="true">.</div>`;
    main.innerHTML = `<div class="no-print card" style="margin-bottom:12px"><div class="row"><label for="sheetSel"><b>برگهٔ مشق کدام درس؟</b></label>
        <select id="sheetSel">${D.lessons.map((l, i) => `<option value="${i}"${i === idx ? ' selected' : ''}>درس ${fa(l.n)}: ${esc(l.title)}</option>`).join('')}</select>
        <span class="spacer"></span><button type="button" id="backMap">🗺️ مسیر درس‌ها</button><button type="button" class="btn-primary" id="printS">🖨️ چاپ برگهٔ مشق (A4)</button></div>
        <p class="muted" style="margin:6px 0 0;font-size:.86rem">مثل کتاب: سطر اول سرمشق است، دو سطر کم‌رنگ را با مداد پررنگ کن و در سطر خالی خودت بنویس. بعد از تمرین، روز امروز در تقویم تمرینت مهر می‌خورد.</p></div>
      <article class="q-sheet" aria-label="برگهٔ مشق درس ${fa(les.n)}">
        <header><div><h3>قلمستان — درس ${fa(les.n)}: ${esc(les.title)}</h3><small>کلمات کم‌رنگ را پررنگ کنید و در سطر آخر سعی کنید مانند سرمشق بنویسید.</small></div><div style="text-align:left">نام: ${esc(profile.name)}<br>تاریخ: ........</div></header>
        ${rows.slice(0, 3).map(block).join('')}
        ${les.sentences[0] ? `<p class="s-note">جملهٔ سرمشق:</p>${block(les.sentences[0])}` : ''}
        <p class="s-note">نکته: ${esc(les.tips[0])}</p>
      </article>`;
    $('sheetSel').onchange = (e) => renderSheet(Number(e.target.value));
    $('backMap').onclick = renderMap;
    $('printS').onclick = () => { markDay(); save(); window.print(); };
    main.focus({ preventScroll: true });
  }

  /* ───────── گواهی‌نامه ───────── */
  function renderCertificate() {
    clearPads();
    const allTasks = D.lessons.flatMap(tasksOf);
    const done = allTasks.filter((t) => profile.done[t.id]?.ok).length;
    const pct = Math.round((done / allTasks.length) * 100);
    const full = D.lessons.filter((l) => lessonSolved(l) === tasksOf(l).length).length;
    const stars = totalStars();
    main.innerHTML = `<div class="no-print" style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:16px">
        <button type="button" id="certBackMap">🗺️ بازگشت به مسیر درس‌ها</button><button type="button" class="btn-primary" id="btnPrintCert">🖨️ چاپ استاندارد A4 / ذخیرهٔ PDF</button></div><div id="hkCertMount"></div>`;
    window.HakimCert?.mount($('hkCertMount'), {
      world: 'قلمستان', program: 'کارگاه خط تحریری پایهٔ پنجم',
      subtitle: full === D.lessons.length ? 'استادی اتصال‌های نستعلیق تحریری — خط تحریری پنجم' : 'پیشرفت در خط تحریری نستعلیق — پایهٔ پنجم',
      name: profile.name, number: 'HK-QL-' + fa(done) + '-' + fa(stars), accent: '#6b3f1d', accent2: '#1d4e89',
      course: 'کارگاه تعاملی «قلمستان» (کتاب کار آموزش خط تحریری پایهٔ پنجم)',
      achievement: full === D.lessons.length ? 'هر ۱۹ درس سرمشق‌های کتاب را پررنگ کرده و مانند سرمشق نوشته' : fa(done) + ' تمرین از ' + fa(allTasks.length) + ' تمرین (' + fa(pct) + '٪) را با موفقیت نوشته',
      stats: [{ icon: '✍️', value: fa(done) + ' / ' + fa(allTasks.length), label: 'تمرین نوشته‌شده' }, { icon: '⭐', value: fa(stars) + ' / ' + fa(D.lessons.length * 3), label: 'ستاره' }, { icon: '📜', value: fa(full) + ' / ۱۹', label: 'درس کامل' }, { icon: '📅', value: fa(profile.days.length), label: 'روز تمرین' }],
      skillsTitle: 'کارنامهٔ اتصال‌های نستعلیق تحریری',
      skills: D.lessons.map((l) => ({ title: 'درس ' + fa(l.n) + ': ' + l.title, sub: fa(lessonSolved(l)) + ' از ' + fa(tasksOf(l).length) + ' تمرین' + (lessonStars(l) ? ' — ' + '★'.repeat(lessonStars(l)) : ''), done: lessonSolved(l) === tasksOf(l).length })),
      quote: full === D.lessons.length ? 'خط خوب ای برادر دلپسند است. آفرین خوشنویس جوان! تمرین هر روزه را فراموش نکن.' : 'هر درس که کامل شود، نشانش اینجا می‌نشیند. هر روز کمی بنویس!',
      seal: { label: 'قلمستان', sub: full === D.lessons.length ? 'مهر خوشنویس جوان' : 'مهر پیشرفت' }
    });
    $('certBackMap').onclick = renderMap;
    $('btnPrintCert').onclick = () => (window.HakimCert ? window.HakimCert.print() : window.print());
    main.focus({ preventScroll: true });
  }

  /* ───────── نوار ابزار ───────── */
  $('mapNavBtn').onclick = renderMap;
  $('bookNavBtn').onclick = () => renderBook();
  $('sheetNavBtn').onclick = () => renderSheet(nextLessonIdx());
  $('certNavBtn').onclick = renderCertificate;
  const sb = $('soundBtn');
  const paintSound = () => { sb.textContent = profile.sound ? '🔊 صدا: روشن' : '🔇 صدا: خاموش'; sb.setAttribute('aria-pressed', String(!!profile.sound)); };
  sb.onclick = () => { profile.sound = !profile.sound; paintSound(); save(); if (profile.sound) tone('tick'); };
  paintSound();
  $('helpBtn').onclick = () => $('helpDialog').showModal();
  $('closeHelpBtn').onclick = () => $('helpDialog').close();

  hud();
  // موسیقی قلمستان: «سفر حکیم» (audio/suno/bed-journey.mp3)، آرام و مناسب فضای خط و نگارش.
  // موسیقی حماسی کهن دیار (bed-kohan) مخصوص همان بازی است.
  HC()?.mount({ gameId: GAME_ID, music: 'audio/suno/bed-journey.mp3', name: profile.name, intro: 'سلام خوشنویس جوان! من حکیمم. به روش کتاب خط تحریری پیش می‌رویم: اول خوب نگاه کن، بعد کلمهٔ کم‌رنگ را پررنگ کن، آخر هم مثل سرمشق بنویس.' });
  waitFont().then(() => pads.forEach((p) => p.relayout()));
  renderMap();

  window.QalamApp = { getState: () => profile, openLesson, renderMap, renderBook, renderSheet, renderCertificate, tasksOf, _pads: pads };
})();
