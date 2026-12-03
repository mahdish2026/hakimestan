/* سفر مهربانی — همراه کتاب «هدیه‌های آسمان پنجم» (حکیمستان)
   هر ایستگاه = یک درس کتاب، به همان ترتیب:
   📖 قصهٔ تصویری + «ببین و بگو» ← 🤔 انتخاب (به کار ببندیم) ← 🛠️ کارگاه (بگرد و پیدا کن، بررسی کنید، آزمایش، خلّاقیت)
   ← 🌟 تدبّر (فهمیدن پیام آیه/حدیث؛ حفظ کردن خواسته نشده) + ایستگاه فکر ← 🏡 با خانواده + دعا ← 🎁 سوغاتی.
   بخش‌های عاطفی (ببین و بگو، انتخاب، ایستگاه فکر، با خانواده) طبق راهنمای کتاب نمره ندارند. */
(function () {
  'use strict';
  const D = window.MehrData, ART = window.MehrArt;
  const GAME_ID = 'hediyeh5-mehr';
  const STORAGE_KEY = 'hakim.mehr.v1';
  const HC = () => window.HakimCompanion || null;
  const W = () => window.HakimWorlds || null;
  const $ = (id) => document.getElementById(id);
  const main = $('main');
  const fa = (v) => String(v ?? '').replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);
  const faNum = (n) => fa(Number(n).toLocaleString('en-US').replace(/,/g, '٬'));
  const toEn = (v) => String(v ?? '').replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[٬,\s]/g, '');
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const shuffle = (a) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const reduceMotion = () => (window.HakimLips && HakimLips.reduced) ? HakimLips.reduced() : ((window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) || /^(reduced|off)$/.test(document.documentElement.getAttribute('data-motion') || ''));
  const today = () => new Date().toISOString().slice(0, 10);
  const words = (t) => (String(t || '').match(/[\u0600-\u06FFA-Za-z0-9\u200c]+/g) || []).length;
  const area = (s) => D.areas[s.area] || { name: '', color: '#117a65' };
  const SCORED = { match: 1, sort: 1, quiz: 1, find: 1, order: 1, calc: 1, plan: 1 };

  /* ───────── وضعیت ───────── */
  function blank() { return { name: '', xp: 0, sound: false, p: {}, done: {}, lastAt: -1 }; }
  function loadState() {
    const base = blank();
    try { const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null'); if (raw && typeof raw === 'object') Object.assign(base, raw); } catch { /* */ }
    const HS = window.HakimStudent;
    base.name = (HS && HS.get && HS.get()) || String(base.name || '').trim() || (HS ? HS.name('همسفر') : 'همسفر');
    return base;
  }
  let profile = loadState();
  let saveTimer = 0;
  function save(quiet) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(profile)); if (!quiet) $('saveStatus').textContent = 'ذخیره شد — ' + new Date().toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' }); }
    catch { $('saveStatus').textContent = 'ذخیره روی این دستگاه ممکن نشد'; }
    hud();
  }
  const saveSoon = () => { clearTimeout(saveTimer); saveTimer = setTimeout(() => { save(true); $('saveStatus').textContent = 'نوشته‌ات ذخیره شد ✓'; }, 600); };
  const P = (s) => (profile.p['L' + s.n] = profile.p['L' + s.n] || { story: 0, see: '', choice: null, work: {}, tad: null, think: '', fam: false, habit: { h: '', days: [] }, texts: {} });

  /* ───────── صدا ───────── */
  let actx = null;
  function tone(kind) {
    if (!profile.sound) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const notes = kind === 'win' ? [523, 659, 784] : kind === 'err' ? [300, 240] : kind === 'gift' ? [784, 988, 1175, 1568] : [660];
      notes.forEach((f, i) => {
        const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime + i * 0.09;
        o.type = 'sine'; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.14, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.34);
        o.connect(g).connect(actx.destination); o.start(t); o.stop(t + 0.36);
      });
    } catch { /* */ }
  }

  /* ───────── پیشرفت و ستاره ───────── */
  const STEPS = ['story', 'choice', 'work', 'tad', 'family'];
  const STEP_LABEL = { story: '📖 قصه', choice: '🤔 انتخاب', work: '🛠️ کارگاه', tad: '🌟 تدبّر', family: '🏡 خانواده و سوغاتی' };
  const stopDone = (s) => !!profile.done['L' + s.n];
  const worksDone = (s) => s.work.every((_, i) => P(s).work[i]);
  function progressOf(s) {
    const p = P(s);
    return (p.story >= s.story.length ? 1 : 0) + (p.choice != null ? 1 : 0) + (worksDone(s) ? 1 : 0) + (p.tad ? 1 : 0) + (stopDone(s) ? 1 : 0);
  }
  function scoreOf(s) {
    const p = P(s), parts = [];
    s.work.forEach((w, i) => { if (SCORED[w.type] && p.work[i] && p.work[i].r != null) parts.push(p.work[i].r); });
    if (s.tadabbor && p.tad && p.tad.ok != null) parts.push(p.tad.ok ? 1 : 0.4);
    return parts.length ? parts.reduce((a, b) => a + b, 0) / parts.length : 1;
  }
  const starsOf = (s) => { const r = scoreOf(s); return r >= 0.85 ? 3 : r >= 0.6 ? 2 : 1; };
  const totalStars = () => D.stops.reduce((a, s) => a + (profile.done['L' + s.n] ? profile.done['L' + s.n].stars : 0), 0);
  const doneCount = () => D.stops.filter(stopDone).length;
  const kindCount = () => D.stops.filter((s) => P(s).choice != null).length;
  function hud() {
    $('hudStars').textContent = '⭐ ' + fa(totalStars()) + ' / ' + fa(D.stops.length * 3);
    $('hudGifts').textContent = '🎁 ' + fa(doneCount()) + ' / ۱۷ سوغاتی';
    $('hudKind').textContent = '💗 ' + fa(kindCount()) + ' انتخاب مهربانانه';
  }
  const nextIdx = () => { const i = D.stops.findIndex((s) => !stopDone(s)); return i < 0 ? D.stops.length - 1 : i; };
  const stopTitle = (s) => (s.nameIt && P(s).texts.name0 ? '«' + P(s).texts.name0 + '»' : s.title);

  function report(s, qid, q, ans, correct, ok, attempts, quiet) {
    HC()?.reportAnswer({ gameId: GAME_ID, name: profile.name, stage: 'ایستگاه ' + fa(s.n) + ': ' + s.title, questionId: 'L' + s.n + ':' + qid, questionText: q, studentAnswer: String(ans).slice(0, 900), correctAnswer: correct, isCorrect: ok, attempts: attempts || 1 });
    if (!quiet) { HC()?.answer(ok); window.HakimPlay?.answer(ok); }
  }

  /* ───────── خانه: نقشهٔ سفر ───────── */
  function vanSvg(flip) {
    const wheel = (x) => `<g transform="translate(${x} 8)"><g class="mh-wh"><circle r="7.5" fill="#2b2b2b"/><circle r="3.6" fill="#d9d9d9"/><path d="M-3.6 0 H3.6 M0 -3.6 V3.6" stroke="#777" stroke-width="1.4"/></g></g>`;
    return `<g class="mh-vflip" transform="scale(${flip ? -1 : 1} 1)"><g class="mh-van"><circle class="mh-puff" cx="-36" cy="4" r="4" fill="#cfd8dc"/><circle class="mh-puff" style="animation-delay:-.7s" cx="-36" cy="4" r="3" fill="#cfd8dc"/>
      <ellipse cx="0" cy="16" rx="30" ry="4" fill="#000" opacity=".15"/>
      <path d="M-32 6 V-14 Q-32 -26 -20 -26 H18 Q26 -26 30 -16 L33 -6 V6z" fill="#ffca28" stroke="#8d6e00" stroke-width="2"/>
      <path d="M-32 -2 H33" stroke="#ff8f00" stroke-width="3"/><path d="M-26 -24 Q0 -30 20 -24" stroke="#fff" stroke-width="2" opacity=".5" fill="none"/>
      <rect x="-27" y="-21" width="13" height="12" rx="3" fill="#bfe3ff"/><rect x="-11" y="-21" width="13" height="12" rx="3" fill="#bfe3ff"/><path d="M5 -21 H19 Q24 -21 26 -15 L27 -9 H5z" fill="#bfe3ff"/>
      <circle cx="-20.5" cy="-13" r="3.6" fill="#f2c9a0"/><circle cx="-4.5" cy="-13" r="3.6" fill="#f2c9a0"/><circle cx="12" cy="-13" r="3.6" fill="#f2c9a0"/>
      <path d="M-24 -16 q3.5 -4 7 0 M-8 -16 q3.5 -4 7 0 M8.5 -16 q3.5 -4 7 0" stroke="#2b1a10" stroke-width="2" fill="none"/>
      <circle cx="31" cy="0" r="2.2" fill="#fff59d"/>
      <g transform="translate(-4 -34)"><g class="mh-beat"><path d="M0 -4 c-4 -6 -12 0 -6 6 l6 5 l6 -5 c6 -6 -2 -12 -6 -6z" fill="#e74c3c"/></g></g>${wheel(-18)}${wheel(18)}</g></g>`;
  }
  function mapHtml() {
    const pts = ART.roadPoints(D.stops.length), ni = nextIdx();
    const d = ART.smoothPath(pts);
    const from = Math.max(0, Math.min(ni, profile.lastAt >= 0 ? profile.lastAt : ni));
    // ون با جاوااسکریپت روی همین جادهٔ منحنی رانده می‌شود (driveVan)؛ اینجا فقط در ایستگاه شروع گذاشته می‌شود
    const vflip = from < ni ? Math.floor(from / 6) % 2 === 0 : Math.floor(ni / 6) % 2 === 0;
    const motion = `<g id="mhVan" data-from="${from}" data-to="${ni}" transform="translate(${pts[from][0]} ${pts[from][1] - 54})"><g class="mh-vtilt">${vanSvg(vflip)}</g></g>`;
    profile.lastAt = ni; save(true);
    // تزئین زندهٔ نقشه: ابرهای روان، درخت‌های تاب‌خور، برکه با موج، گل‌ها و پرنده‌ها
    const flowers = [[210, 170], [228, 182], [470, 318], [486, 330], [120, 446], [530, 448], [600, 300]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="4.5" fill="${['#ec407a', '#ffd54f', '#ab47bc', '#ff7043'][i % 4]}"/><circle cx="${x}" cy="${y}" r="1.6" fill="#fff8e1"/>`).join('');
    const deco = ART.cloud(70, 34, .55) + ART.cloud(330, 24, .45) + ART.cloud(585, 38, .5) + ART.tree(300, 150, .42) + ART.tree(380, 156, .36, '#5cb85c') + ART.tree(170, 300, .4, '#66bb6a') + ART.tree(560, 446, .38) +
      `<g transform="translate(330 322)"><ellipse rx="56" ry="15" fill="#8fd3f4"/><ellipse rx="44" ry="10" fill="#b3e5fc"/><ellipse class="mh-ripple" rx="14" ry="4" fill="none" stroke="#fff" stroke-width="2"/><ellipse class="mh-ripple" style="animation-delay:-1.2s" cx="18" cy="2" rx="10" ry="3" fill="none" stroke="#fff" stroke-width="2"/></g>` +
      flowers + ART.bird(330, 70, .8, 2) + ART.bird(360, 58, .6, 5) + ART.butterfly(240, 170, '#ff8a65', 1, .6) + ART.butterfly(450, 310, '#ba68c8', 4, .6);
    return `<section class="card mh-mapcard" aria-labelledby="mapT">
      <div class="row" style="margin-bottom:6px"><h3 id="mapT" style="margin:0">🗺️ نقشهٔ سفر مهربانی — ۱۷ ایستگاه به ترتیب درس‌های کتاب</h3><span class="spacer"></span><span class="mh-chip">${fa(doneCount())} از ۱۷ ایستگاه</span></div>
      <div class="mh-map"><svg viewBox="0 0 640 470" aria-hidden="true" preserveAspectRatio="xMidYMid meet">
        <defs><linearGradient id="mhMeadow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9f8ef"/><stop offset="1" stop-color="#d4f0dd"/></linearGradient></defs>
        <rect width="640" height="470" rx="18" fill="url(#mhMeadow)"/>${deco}
        <path d="${d}" fill="none" stroke="#c9a46a" stroke-width="30" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="${d}" fill="none" stroke="#e8cf9a" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="${d}" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="12 12" opacity=".9" id="mhRoad"/>
        <path d="${d}" fill="none" stroke="#f4b400" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="0 4000" opacity=".9" class="mh-progress" id="mhProg" data-done="${doneCount()}"/>
        ${motion}
      </svg>
      ${D.stops.map((s, i) => {
        const [x, y] = pts[i], done = stopDone(s), cur = i === ni && !done;
        return `<button type="button" class="mh-stop${done ? ' done' : ''}${cur ? ' cur' : ''}" style="left:${(x / 640) * 100}%;top:${(y / 470) * 100}%;--c:${area(s).color};--dl:${(0.15 + i * 0.045).toFixed(3)}s" data-open="${i}">
          <span class="sr-only">ایستگاه ${fa(s.n)}: </span><span class="ic" aria-hidden="true">${done ? s.souvenir.icon : s.icon}</span><span class="n" aria-hidden="true">${fa(s.n)}</span>${done ? `<span class="st" aria-hidden="true">${'★'.repeat(profile.done['L' + s.n].stars)}</span>` : ''}<span class="tt">${esc(stopTitle(s))}</span><span class="sr-only"> — ${done ? 'سوغاتی گرفته شد، ' + fa(profile.done['L' + s.n].stars) + ' ستاره' : fa(progressOf(s)) + ' از ۵ گام'}</span></button>`;
      }).join('')}</div>
      <div class="mh-legend" aria-label="حوزه‌های کتاب">${Object.values(D.areas).map((a) => `<span><i style="background:${a.color}"></i>${esc(a.name)}</span>`).join('')}</div>
    </section>`;
  }
  // رانندگی دقیق ون: طول جاده تا هر ایستگاه اندازه گرفته می‌شود، ون با شتاب نرم (ease-in-out) راه می‌افتد و ترمز می‌کند،
  // در پیچ‌ها هم‌جهت جاده کج می‌شود، چرخ‌ها به اندازهٔ مسافتِ واقعی می‌چرخند و در مقصد با یک پرش کوچک بالای ایستگاه می‌نشیند.
  let vanRaf = 0;
  function driveVan() {
    cancelAnimationFrame(vanRaf);
    const road = $('mhRoad'), van = $('mhVan'), prog = $('mhProg');
    if (!road || !van || !road.getTotalLength) return;
    const pts = ART.roadPoints(D.stops.length), total = road.getTotalLength();
    // طول کمان تا هر ایستگاه (منحنی دقیقاً از ایستگاه‌ها می‌گذرد؛ نزدیک‌ترین نقطه را با نمونه‌برداری ۱ واحدی پیدا می‌کنیم)
    const L = [0]; let l = 0;
    for (let i = 1; i < pts.length; i++) {
      let best = Infinity, at = l;
      for (let x = l; x <= Math.min(total, l + 260); x += 1) { const q = road.getPointAtLength(x), dd = (q.x - pts[i][0]) ** 2 + (q.y - pts[i][1]) ** 2; if (dd < best) { best = dd; at = x; } }
      L.push(at); l = at;
    }
    const done = Number(prog.getAttribute('data-done')) || 0;
    prog.setAttribute('stroke-dasharray', (done >= pts.length ? total : L[Math.min(done, pts.length - 1)]).toFixed(1) + ' ' + Math.ceil(total + 10));
    const from = Number(van.getAttribute('data-from')), to = Number(van.getAttribute('data-to'));
    const flip = van.querySelector('.mh-vflip'), tilt = van.querySelector('.mh-vtilt'), body = van.querySelector('.mh-van'), wheels = van.querySelectorAll('.mh-wh');
    const place = (len, lift, ang, dir) => {
      const q = road.getPointAtLength(len);
      van.setAttribute('transform', `translate(${q.x.toFixed(2)} ${(q.y - lift).toFixed(2)})`);
      tilt.setAttribute('transform', `rotate(${ang.toFixed(2)})`);
      if (dir) flip.setAttribute('transform', `scale(${dir < 0 ? -1 : 1} 1)`);
      const spin = ((len / 7.5) * 180 / Math.PI) * (dir < 0 ? -1 : 1);
      wheels.forEach((w) => w.setAttribute('transform', `rotate(${spin.toFixed(1)})`));
    };
    if (reduceMotion() || from === to) { place(L[to], 54, 0, 0); return; }
    const a = L[from], b = L[to], dist = b - a, dur = Math.max(1300, Math.min(4200, 700 + dist * 2.4));
    const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    let t0 = 0, ang = 0;
    body.classList.add('moving');
    const lift0 = 54, liftRoad = 16;
    const frame = (now) => {
      if (!van.isConnected) return;
      if (!t0) t0 = now;
      const e = Math.min(1, (now - t0) / (dur + 700));
      // ۰ تا ۱۸٪: از بالای ایستگاه پایین می‌آید روی جاده؛ ۱۸ تا ۸۵٪: رانندگی؛ ۸۵ تا ۱۰۰٪: پرش و نشستن بالای ایستگاه مقصد
      const k1 = 0.16, k2 = 0.84;
      let len, lift;
      if (e < k1) { const u = ease(e / k1); len = a; lift = lift0 + (liftRoad - lift0) * u; }
      else if (e < k2) { len = a + dist * ease((e - k1) / (k2 - k1)); lift = liftRoad; }
      else { const u = (e - k2) / (1 - k2); len = b; lift = liftRoad + (lift0 - liftRoad) * (1 - Math.pow(1 - u, 3)) + Math.sin(u * Math.PI) * 16; }
      const q1 = road.getPointAtLength(Math.max(0, len - 2)), q2 = road.getPointAtLength(Math.min(total, len + 2));
      const dx = q2.x - q1.x, dy = q2.y - q1.y, dir = Math.abs(dx) > 0.15 ? Math.sign(dx) : 0;
      let target = Math.atan2(dy, Math.abs(dx) < 0.001 ? 0.001 : Math.abs(dx)) * 180 / Math.PI * (dir < 0 ? -1 : 1);
      target = Math.max(-28, Math.min(28, target)) * (e < k1 || e >= k2 ? 0 : 1);
      ang += (target - ang) * 0.18; // نرم شدن کج‌شدن در پیچ
      place(len, lift, ang, dir);
      if (e < 1) vanRaf = requestAnimationFrame(frame);
      else { body.classList.remove('moving'); place(b, lift0, 0, 0); body.classList.add('arrived'); const st = main.querySelector(`.mh-stop[data-open="${to}"]`); st && st.classList.add('arrive'); }
    };
    vanRaf = requestAnimationFrame(frame);
  }

  // لایه‌های تصویر آغاز با حرکت موشواره کمی جابه‌جا می‌شوند (عمق/پارالاکس)؛ با میرایی نرم، نه پرش
  function heroParallax() {
    const box = main.querySelector('.mh-hero-art');
    if (!box || reduceMotion() || !matchMedia('(pointer:fine)').matches) return;
    const layers = [...box.querySelectorAll('[data-depth]')];
    let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
    const tick = () => {
      cx += (tx - cx) * 0.08; cy += (ty - cy) * 0.08;
      layers.forEach((g) => { const k = Number(g.getAttribute('data-depth')); g.setAttribute('transform', `translate(${(cx * k).toFixed(2)} ${(cy * k * 0.6).toFixed(2)})`); });
      raf = Math.abs(tx - cx) + Math.abs(ty - cy) > 0.002 ? requestAnimationFrame(tick) : 0;
    };
    box.addEventListener('pointermove', (e) => { const r = box.getBoundingClientRect(); tx = ((e.clientX - r.left) / r.width - 0.5) * -2; ty = ((e.clientY - r.top) / r.height - 0.5) * -2; if (!raf) raf = requestAnimationFrame(tick); });
    box.addEventListener('pointerleave', () => { tx = 0; ty = 0; if (!raf) raf = requestAnimationFrame(tick); });
  }
  function heroArt() {
    const boys = ['mobin', 'mostafa', 'mohammad'].map((id) => D.cast.find((c) => c.id === id));
    return `<div class="mh-hero-art" aria-hidden="true"><svg viewBox="-24 -14 688 388" preserveAspectRatio="xMidYMid slice"><g data-depth="3">${ART.scene('garden')}${ART.glow(540, 80, 30)}</g><g data-depth="7">${ART.prop('lantern')}</g>
      <g data-depth="12">${boys.map((c, i) => ART.person(c, 230 + i * 110, 236, 1.2, i === 2, i === 1 ? 'wow' : '', [1, 2, 0][i])).join('')}
      ${[[300, 230, 0, '#ff6b8b'], [350, 250, 1.6, '#ff8fab'], [400, 236, 3.2, '#e64980'], [270, 250, 2.4, '#ffa8c5']].map(([x, y, d, c]) => `<g transform="translate(${x} ${y})"><path class="mh-rise" style="animation-delay:-${d}s" d="M0 6 C-9 0 -7 -8 0 -4 C7 -8 9 0 0 6z" fill="${c}"/></g>`).join('')}</g></svg><span class="mh-hakim" data-hk-face="happy"></span></div>`;
  }
  /* نقشهٔ سفر متحرک (HakimTrip): ون مهربانی در شهر قصه‌ها */
  function makeTrip() {
    const F = window.MehrTrip;
    if (!F || !window.HakimTrip) return null;
    try {
      return window.HakimTrip.create(F({
        info: (i) => {
          const s = D.stops[i], d = profile.done['L' + s.n];
          return { locked: false, seen: progressOf(s) > 0 || P(s).story > 0, solved: progressOf(s), total: STEPS.length, stars: d ? d.stars : 0, won: !!d, title: stopTitle(s), topic: area(s).name + '، سوغاتی: ' + s.souvenir.name, pages: 'درس ' + fa(s.n) + ' کتاب، صفحهٔ ' + fa(s.page) };
        },
        status: (i, S) => (S.won ? 'سوغاتی این ایستگاه در کولهٔ توست!' : fa(S.solved || 0) + ' از ' + fa(S.total) + ' گام این ایستگاه'),
        open: (i) => openStop(i),
        tone: (k) => tone(k),
        sound: () => Boolean(profile.sound),
        toast: (m) => HC()?.say?.(m),
        lockedNotice: () => {}
      }));
    } catch (e) {
      return null;
    }
  }
  function renderHome() {
    stopAll();
    const ni = nextIdx(), done = doneCount();
    const trip = makeTrip();
    const units = D.stops.map((s) => ({ title: 'ایستگاه ' + fa(s.n) + ': ' + stopTitle(s), solved: stopDone(s) ? 1 : 0, total: 1, locked: false }));
    main.innerHTML = `
      <section class="mh-hero">
        <div class="card mh-hero-copy">
          <p class="eyebrow">هدیه‌های آسمان — پایهٔ پنجم</p>
          <h2>سلام ${esc(profile.name)}! سوار ون مهربانی شو <span class="mh-emo" aria-hidden="true">🚐</span></h2>
          <p>با مبین، مصطفی و محمّد و حکیمِ مهربان، ۱۷ ایستگاهِ کتاب را می‌گردیم. در هر ایستگاه قصهٔ درس را تصویر به تصویر می‌بینی، در یک موقعیت واقعی <b>انتخاب</b> می‌کنی، در کارگاه <b>دست به کار</b> می‌شوی، پیام آیه را <b>تدبّر</b> می‌کنی و با خانواده‌ات کار خوبی انجام می‌دهی؛ آخرش یک <b>سوغاتی</b> در کوله‌ات می‌گذاری.</p>
          <div class="row"><button type="button" class="btn-primary" id="goNext">${done ? (done === 17 ? '🎉 مرور سفر' : '🚐 ادامه: ایستگاه ' + fa(ni + 1)) : '🚐 شروع سفر'}</button><button type="button" class="btn-soft" id="goBag">🎒 کولهٔ سوغاتی (${fa(done)})</button></div>
        </div>
        ${heroArt()}
      </section>
      ${trip ? trip.render() : mapHtml()}
      ${bagStrip()}
      ${trip ? '' : W() ? W().journey(units, { word: 'ایستگاه', nextIdx: ni, done, total: units.length, title: 'مسیر ۱۷ ایستگاه سفر مهربانی' }) : ''}
      ${W() ? W().certBanner({ done, total: units.length, word: 'ایستگاه', taskWord: 'ایستگاه', nextIdx: ni }) : ''}`;
    W()?.bind(main, { cert: renderCertificate });
    HC()?.paintFaces(main);
    main.querySelectorAll('[data-open],[data-open-lesson]').forEach((b) => (b.onclick = () => openStop(Number(b.getAttribute('data-open') ?? b.getAttribute('data-open-lesson')))));
    $('goNext').onclick = () => (trip ? trip.goNext() : openStop(ni));
    $('goBag').onclick = renderBag;
    if ($('bagMore')) $('bagMore').onclick = renderBag;
    if (trip) trip.mount(main); else driveVan();
    heroParallax();
    main.focus({ preventScroll: true });
  }
  function bagStrip() {
    return `<section class="card mh-bagstrip" aria-labelledby="bagT"><div class="row"><h3 id="bagT" style="margin:0">🎒 کولهٔ سوغاتی</h3><span class="spacer"></span><button type="button" class="btn-soft" id="bagMore">دیدن کوله و دفتر مهربانی</button></div>
      <ul class="mh-slots">${D.stops.map((s) => `<li class="${stopDone(s) ? 'on' : ''}" title="${esc(s.souvenir.name)}"><span aria-hidden="true">${stopDone(s) ? s.souvenir.icon : '❔'}</span><span class="sr-only">${esc(s.souvenir.name)}${stopDone(s) ? '' : ' (هنوز گرفته نشده)'}</span></li>`).join('')}</ul></section>`;
  }

  /* ───────── ایستگاه ───────── */
  let L = 0, S = 0, WI = 0, slide = 0, slideDir = 1, justOpened = false, stageStartedAt = Date.now(), timers = [];
  /* حرکت حین بازی: وانت مهربانی با هر گام کامل‌شدهٔ ایستگاه (قصه، انتخاب، هر کارگاه، تدبّر، سوغاتی) جلو می‌رود */
  window.HakimPlay && HakimPlay.track({
    theme: 'mehr', after: '#main .hw-steps',
    progress: () => {
      if (!document.querySelector('#main .mh-lhead')) return null;
      const s = D.stops[L], p = P(s);
      const done = (p.story >= s.story.length ? 1 : 0) + (p.choice != null ? 1 : 0) + s.work.filter((_, k) => p.work[k]).length + (p.tad ? 1 : 0) + (stopDone(s) ? 1 : 0);
      return { done, total: 4 + s.work.length, key: 'L' + s.n };
    }
  });
  function stopAll() { timers.forEach(clearTimeout); timers = []; hushVoice(); }
  function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
  function openStop(i, step) {
    L = Math.max(0, Math.min(D.stops.length - 1, i));
    const s = D.stops[L], p = P(s);
    if (step == null) {
      if (stopDone(s)) step = 4;
      else if (p.story < s.story.length) step = 0;
      else if (p.choice == null) step = 1;
      else if (!worksDone(s)) step = 2;
      else if (!p.tad) step = 3;
      else step = 4;
    }
    S = step; WI = Math.max(0, s.work.findIndex((_, k) => !p.work[k])); slide = 0;
    stageStartedAt = Date.now();
    renderStep();
  }
  function head(s) {
    const a = area(s);
    return `<div class="row no-print" style="margin-bottom:10px"><button type="button" id="backHome">🗺️ بازگشت به نقشه</button><span class="spacer"></span>
        ${L > 0 ? '<button type="button" id="prevL">→ ایستگاه قبل</button>' : ''}${L < D.stops.length - 1 ? '<button type="button" id="nextL">ایستگاه بعد ←</button>' : ''}</div>
      <div class="mh-lhead no-print" style="--c:${a.color}"><span class="mh-lic" aria-hidden="true">${s.icon}</span><div><p class="eyebrow">ایستگاه ${fa(s.n)} از ۱۷ — درس ${fa(s.n)} کتاب، صفحهٔ ${fa(s.page)}</p><h2>${esc(stopTitle(s))}</h2></div><span class="mh-area">${esc(a.name)}</span></div>
      <div class="no-print">${W() ? W().steps(STEPS.map((x) => STEP_LABEL[x]), S, Math.min(STEPS.length - 1, Math.max(S, progressOf(s)))) : ''}</div>`;
  }
  function bindHead() {
    $('backHome').onclick = renderHome;
    if ($('prevL')) $('prevL').onclick = () => openStop(L - 1);
    if ($('nextL')) $('nextL').onclick = () => openStop(L + 1);
    main.querySelectorAll('[data-hw-step]').forEach((b) => (b.onclick = () => { S = Number(b.getAttribute('data-hw-step')); renderStep(); }));
  }
  function go(step) { S = step; renderStep(); window.scrollTo({ top: 0, behavior: reduceMotion() ? 'auto' : 'smooth' }); }
  function renderStep() {
    stopAll();
    const s = D.stops[L];
    HC()?.taskStart();
    [renderStory, renderChoice, renderWork, renderTad, renderFamily][S](s);
    HC()?.paintFaces(main);
    main.focus({ preventScroll: true });
  }
  const fbHtml = (id) => `<div class="q-feedback" id="${id || 'fb'}" role="status"></div>`;
  const fb = (cls, html, id) => { const el = $(id || 'fb'); if (!el) return; el.className = 'q-feedback show ' + cls; el.innerHTML = html; };
  const nextBtn = (label, hidden) => `<div class="row" style="margin-top:14px"><span class="spacer"></span><button type="button" class="btn-gold" id="stepNext" ${hidden ? 'hidden' : ''}>${label}</button></div>`;
  function showNext(label, fn) { const b = $('stepNext'); if (!b) return; b.hidden = false; b.textContent = label; b.onclick = fn; }

  // ذره‌های جشن: دل و ستاره و برق از جای کلیک بیرون می‌پرند (در حالت «حرکت کمتر» نه)
  function burst(el, chars, n) {
    if (!el || reduceMotion()) return;
    const r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const cols = ['#ff6b8b', '#ffd166', '#06d6a0', '#4dabf7', '#b197fc'];
    for (let i = 0; i < (n || 16); i++) {
      const sp = document.createElement('span'), dot = i % 3 === 2;
      sp.className = 'mh-burst' + (dot ? ' dot' : ''); sp.setAttribute('aria-hidden', 'true');
      if (dot) sp.style.background = cols[i % cols.length]; else sp.textContent = chars[i % chars.length];
      const a = (i / (n || 16)) * Math.PI * 2 + Math.random() * 0.5, dist = 70 + Math.random() * 90;
      sp.style.left = cx + 'px'; sp.style.top = cy + 'px';
      sp.style.setProperty('--dx', (Math.cos(a) * dist).toFixed(0) + 'px'); sp.style.setProperty('--dy', (Math.sin(a) * dist - 50).toFixed(0) + 'px');
      sp.style.setProperty('--rot', (Math.random() * 120 - 60).toFixed(0) + 'deg'); sp.style.animationDelay = (Math.random() * 0.12).toFixed(2) + 's';
      document.body.appendChild(sp); setTimeout(() => sp.remove(), 1500);
    }
  }

  /* ───────── صدای قصه: فایل آماده با گویندهٔ فارسی (audio/sNN-K.mp3، ساخته با tools/mehr-voice.cjs) ─────────
     اگر فایل پخش نشد، حبابِ حکیم متن را نشان می‌دهد (گفتار مرورگر به کار نمی‌رود؛ فارسی را عربی می‌خواند). */
  const AUDIO_DIR = 'hediyeh5-mehr/audio/';
  const voice = { a: null, key: '', btn: null, tick: null };
  const clipKey = (stop, sl) => 's' + String(stop).padStart(2, '0') + '-' + sl;
  function voiceBtn(b, on) {
    if (!b || !b.isConnected) return;
    b.classList.toggle('playing', on); b.setAttribute('aria-pressed', on ? 'true' : 'false');
    b.textContent = on ? '⏹ توقف' : '🔊 بخوان';
  }
  function hushVoice() {
    if (voice.a) { voice.a.onended = voice.a.onerror = null; try { voice.a.pause(); } catch { /* */ } }
    voiceBtn(voice.btn, false); voice.key = ''; voice.btn = null; endTick();
  }
  function endTick() { const t = voice.tick; voice.tick = null; if (voice.a) voice.a.ontimeupdate = null; if (t) t(-1); }
  // onTick(بخش پخش‌شده از ۰ تا ۱؛ ‎-1 یعنی پایان) برای کارگردانی تصویر هم‌زمان با صدا
  function playClip(key, text, btn, onTick) {
    if (voice.key === key) { hushVoice(); return; } // دکمهٔ «توقف»
    hushVoice();
    const a = voice.a || (voice.a = new Audio());
    voice.key = key; voice.btn = btn; voiceBtn(btn, true);
    const done = () => { if (voice.key !== key) return; voiceBtn(btn, false); voice.key = ''; voice.btn = null; endTick(); };
    if (onTick) {
      voice.tick = onTick;
      // هر قاب (تا تغییرِ گوینده و چهره درست سرِ مکثِ صدا بیفتد)؛ timeupdate فقط پشتیبان است (حدود ۴ بار در ثانیه)
      const tick = () => { if (voice.key === key && a.duration > 0) onTick(a.currentTime / a.duration, a.currentTime); };
      a.ontimeupdate = () => tick();
      const frame = () => { if (voice.key !== key || voice.tick !== onTick) return; if (!a.paused) tick(); requestAnimationFrame(frame); };
      if (window.requestAnimationFrame) requestAnimationFrame(frame);
    }
    const fallback = () => {
      a.onended = a.onerror = null;
      if (voice.key !== key) return;
      done();
      HC()?.say(text, 'wise');
    };
    a.onended = done; a.onerror = fallback;
    a.src = AUDIO_DIR + key + '.mp3';
    try { const pr = a.play(); if (pr && pr.catch) pr.catch((e) => { if (e && e.name === 'NotAllowedError') done(); else fallback(); }); } catch { fallback(); }
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) hushVoice(); });

  /* کارگردانی هنگام «بخوان»: هر تکه از متن گویندهٔ خودش را دارد (say: [[شناسه‌ها، آغاز جمله در متن]]).
     گوینده دهانش می‌جنبد و موج صدا دارد، بقیه رو به او گوش می‌دهند و سر تکان می‌دهند؛ بخش روایت، بی‌گوینده است.
     زمان هر تکه به نسبت جای جمله در متن تخمین زده می‌شود (گفتار فارسی تقریباً هم‌سرعت با شمار حروف است). */
  /* عضو سومِ هر تکه (اختیاری) حالِ چهره را از همان جمله عوض می‌کند: [['mostafa', 'مصطفی خندید', { mostafa: 'happy' }]] —
     مثلاً کسی اوّل شگفت‌زده گوش می‌دهد و با جوابِ دیگری لبخند می‌زند؛ وقتی صدا تمام شود، تصویر به حالِ اصلی‌اش برمی‌گردد. */
  /* زمانِ دقیق: اگر پوشِ بلندیِ صدا (hediyeh5-mehr/lips.js) باشد، نشانه‌های مکثِ متن (. ! ؟ : … » ، ؛) به ترتیب با مکث‌های
     واقعیِ صدا جفت می‌شوند (برنامه‌ریزیِ پویا: نزدیکیِ زمان، نشانه‌های قوی ↔ مکث‌های بلند) و زمانِ هر تکه میان این
     نقطه‌های لنگر درون‌یابی می‌شود؛ پس گوینده و چهره درست سرِ مکثِ واقعی عوض می‌شوند. زمان‌ها به ثانیه در c.t. */
  function cueClock(text, env, fps) {
    const f = fps || 20, len = env.length / f, n = text.length || 1, est = (i) => (i / n) * len;
    const pauses = [];
    for (let k = 0, st = -1; k <= env.length; k++) {
      const quiet = k < env.length && env.charCodeAt(k) - 48 <= 1;
      if (quiet) { if (st < 0) st = k; } else { if (st >= 0 && k - st >= 3) pauses.push({ a: st / f, b: k / f }); st = -1; }
    }
    const lead = pauses.length && pauses[0].a === 0 ? pauses.shift().b : 0; // سکوتِ آغاز
    const breaks = [...text.matchAll(/[.!?؟:…»،؛]+[\s«»]*/g)].map((m) => ({ i: m.index + m[0].length, strong: /[.!?؟:…»]/.test(m[0]) })).filter((x) => x.i < n - 2);
    const M = breaks.length, N = pauses.length, NEG = -1e9;
    const dp = Array.from({ length: M + 1 }, () => new Array(N + 1).fill(NEG)), bk = Array.from({ length: M + 1 }, () => new Array(N + 1).fill(0));
    dp[0][0] = 0;
    for (let i = 0; i <= M; i++) for (let j = 0; j <= N; j++) {
      if (i === 0 && j === 0) continue;
      let best = NEG, how = 0;
      if (i > 0 && dp[i - 1][j] > NEG) { const v = dp[i - 1][j] - (breaks[i - 1].strong ? 1 : 0.25); if (v > best) { best = v; how = 1; } }
      if (j > 0 && dp[i][j - 1] > NEG) { const v = dp[i][j - 1] - 2 * (pauses[j - 1].b - pauses[j - 1].a); if (v > best) { best = v; how = 2; } }
      if (i > 0 && j > 0 && dp[i - 1][j - 1] > NEG) {
        const br = breaks[i - 1], pz = pauses[j - 1], d = Math.abs(est(br.i) - (pz.a + pz.b) / 2);
        if (d <= 2.5) { const v = dp[i - 1][j - 1] + 2 + (br.strong ? 2 : 0.5) * (pz.b - pz.a) - 1.2 * d; if (v > best) { best = v; how = 3; } }
      }
      dp[i][j] = best; bk[i][j] = how;
    }
    const anchors = [{ i: n, t: len }];
    for (let i = M, j = N; i > 0 || j > 0;) {
      const how = bk[i][j];
      if (how === 3) { anchors.push({ i: breaks[i - 1].i, t: pauses[j - 1].b }); i--; j--; } else if (how === 1) i--; else j--;
    }
    anchors.push({ i: 0, t: lead });
    anchors.sort((x, y) => x.i - y.i);
    return (ci) => {
      for (let k = 1; k < anchors.length; k++) {
        const A = anchors[k - 1], B = anchors[k];
        if (ci <= B.i) return B.i === A.i ? A.t : A.t + ((ci - A.i) / (B.i - A.i)) * (B.t - A.t);
      }
      return len;
    };
  }
  function stageCues(p, env, fps) {
    const t = String((p && p.text) || ''), n = t.length || 1;
    const cues = ((p && p.say) || []).map(([ids, cue, mood]) => ({ ids: ids ? String(ids).split(',') : [], i: Math.max(0, t.indexOf(cue)), mood: mood || null })).sort((x, y) => x.i - y.i);
    cues.forEach((c) => (c.at = c.i / n));
    cues.p = p;
    if (env && env.length) {
      const clock = cueClock(t, env, fps);
      let prev = 0;
      cues.forEach((c) => { c.t = Math.max(prev, c.at < 0.02 ? 0 : clock(c.i)); prev = c.t; });
      cues.secs = true;
    }
    return cues;
  }
  // آیا تکهٔ c رسیده است؟ با زمانِ ثانیه (اگر پوش هست) یا با نسبتِ پیشرفت
  const reached = (cues, c, frac, sec) => frac >= 0 && (cues.secs && sec != null ? sec >= c.t : frac >= c.at);
  function stageMoods(art, cues, frac, sec) {
    const p = cues.p;
    if (!p || !ART.restyle) return '';
    const want = ART.moodsOf(p);
    cues.forEach((c) => { if (c.mood && reached(cues, c, frac, sec)) Object.assign(want, c.mood); });
    art.querySelectorAll(':scope > svg .mh-slot').forEach((slot) => {
      const id = slot.getAttribute('data-slot'), g = slot.querySelector('.mh-p'), m = want[id] || 'calm';
      if (!g || g.getAttribute('data-mood') === m) return;
      slot.innerHTML = ART.restyle(p, D.cast, id, m);
      slot.classList.remove('mood-in'); void slot.getBoundingClientRect(); slot.classList.add('mood-in');
    });
    return Object.keys(want).map((k) => k + '=' + want[k]).join(',');
  }
  function directStage(art, cues, frac, sec) {
    if (!art || !art.isConnected) return;
    let ids = [];
    cues.forEach((c) => { if (reached(cues, c, frac, sec)) ids = c.ids; });
    const moods = stageMoods(art, cues, frac, sec);
    const key = (frac < 0 ? 'off' : 'on:' + ids.join(',')) + '|' + moods;
    if (art.getAttribute('data-stage') === key) return;
    art.setAttribute('data-stage', key);
    art.setAttribute('data-say', frac < 0 ? 'off' : 'on:' + ids.join(','));
    art.classList.toggle('reading', frac >= 0);
    art.querySelectorAll(':scope > svg .mh-p[data-id]').forEach((g) => {
      const on = frac >= 0 && ids.includes(g.getAttribute('data-id'));
      g.classList.toggle('talking', on);
      g.classList.toggle('listening', frac >= 0 && ids.length > 0 && !on);
    });
  }
  window.MehrStage = { stageCues, directStage };

  /* ───────── ۱) قصهٔ تصویری ───────── */
  // متن هر تصویر کلمه به کلمه آشکار می‌شود (فقط نمایشی؛ متن کامل برای صفحه‌خوان یکجا در دسترس است)
  function capWords(text) {
    const words = String(text).split(/\s+/).filter(Boolean), step = Math.min(0.045, 1.4 / Math.max(1, words.length));
    return `<span class="sr-only">${esc(text)}</span><span aria-hidden="true">${words.map((w, i) => `<span class="mh-w" style="--d:${(0.32 + i * step).toFixed(3)}s">${esc(w)}</span>`).join(' ')}</span>`;
  }
  function renderStory(s) {
    const p = P(s), n = s.story.length;
    const onSee = slide >= n;
    // تصویر قبلی را نگه می‌داریم تا تصویر تازه رویش «حل» شود، نه اینکه صفحه یک لحظه خالی شود
    const oldArt = main.querySelector('.mh-story .mh-slide-art > svg, .mh-story .mh-see-art > svg');
    // شناسه‌های داخل تصویر قدیمی (گرادیان آسمان) تغییر نام می‌گیرند تا رنگِ آسمانِ تصویر تازه را نگیرند
    const ghost = oldArt && !reduceMotion() ? oldArt.outerHTML.replace(/\sid="([^"]+)"/g, ' id="$1-g"').replace(/url\(#([^)]+)\)/g, 'url(#$1-g)').replace(/\srole="img"|\saria-label="[^"]*"/g, '') : '';
    const oldBar = main.querySelector('.mh-sbar i');
    const barFrom = oldBar ? oldBar.style.width : '0%', barTo = (((Math.min(slide, n) + 1) / (n + 1)) * 100).toFixed(1) + '%';
    main.innerHTML = head(s) + `<section class="card mh-story" aria-labelledby="stT">
      <h3 id="stT" class="sr-only">قصهٔ ایستگاه</h3>
      <div class="mh-sbar" aria-hidden="true"><i style="width:${barFrom}"></i></div>
      ${onSee ? `<div class="mh-see"><div class="mh-see-art">${ghost ? `<div class="mh-ghost ${slideDir < 0 ? 'back' : 'fwd'}" aria-hidden="true">${ghost}</div>` : ''}${ART.panel(s.story[n - 1], D.cast, 'تصویر پایانی قصه')}</div>
        <div><h3 style="margin-top:0">👀 ببین و بگو</h3><p class="mh-ask">${esc(s.see)}</p>
        <label class="mh-lbl" for="seeTxt">نظرت را بنویس یا برای خانواده و هم‌کلاسی‌هایت بگو (نمره ندارد):</label>
        <textarea id="seeTxt" rows="3" placeholder="من فکر می‌کنم…">${esc(p.see)}</textarea>
        <p class="muted mh-small">در کتاب، «ببین و بگو» برای گفت‌وگوست؛ جواب درست و غلط ندارد.</p></div></div>`
      : `<figure class="mh-slide" aria-roledescription="اسلاید" aria-label="تصویر ${fa(slide + 1)} از ${fa(n)}">
          <div class="mh-slide-art ${slideDir < 0 ? 'back' : 'fwd'}${ghost ? ' has-ghost' : ''}">${ghost ? `<div class="mh-ghost ${slideDir < 0 ? 'back' : 'fwd'}" aria-hidden="true">${ghost}</div>` : ''}${ART.panel(s.story[slide], D.cast, 'تصویر ' + fa(slide + 1) + ' قصه')}</div>
          <figcaption class="mh-cap" aria-live="polite">${capWords(s.story[slide].text)}</figcaption></figure>`}
      <div class="row mh-slidenav no-print"><button type="button" id="sPrev" ${slide === 0 ? 'disabled' : ''}>→ قبلی</button>
        <div class="mh-dots" role="group" aria-label="تصویرهای قصه">${s.story.map((_, i) => `<button type="button" data-sl="${i}" aria-label="تصویر ${fa(i + 1)}" aria-current="${i === slide}"></button>`).join('')}<button type="button" data-sl="${n}" aria-label="ببین و بگو" aria-current="${onSee}" class="see">👀</button></div>
        ${onSee ? '' : '<button type="button" id="sRead" class="btn-soft" aria-pressed="false">🔊 بخوان</button>'}
        <button type="button" id="sNext" class="btn-primary">${onSee ? 'رفتیم سراغ انتخاب ←' : slide === n - 1 ? 'ببین و بگو ←' : 'بعدی ←'}</button></div>
    </section>`;
    bindHead();
    const bar = main.querySelector('.mh-sbar i');
    requestAnimationFrame(() => requestAnimationFrame(() => { if (bar) bar.style.width = barTo; }));
    main.querySelectorAll('.mh-ghost').forEach((g) => g.addEventListener('animationend', () => g.remove(), { once: true }));
    const goSlide = (k) => { hushVoice(); slideDir = k < slide ? -1 : 1; slide = Math.max(0, Math.min(n, k)); if (slide > p.story) { p.story = Math.min(n, slide); save(true); } renderStory(s); HC()?.paintFaces(main); showSlide(); };
    // اگر بچه برای «بعدی» پایین آمده و تصویرِ تازه زیرِ نوارِ بالا پنهان مانده، تصویر را به دید بیاور
    const showSlide = () => {
      const f = main.querySelector('.mh-slide'); if (!f) return;
      const bars = [...document.querySelectorAll('header, .topbar, nav')].filter((e) => /sticky|fixed/.test(getComputedStyle(e).position)).map((e) => e.getBoundingClientRect().bottom);
      const hb = Math.max(0, ...bars), top = f.getBoundingClientRect().top;
      if (top < hb + 4) window.scrollBy({ top: top - hb - 10, behavior: reduceMotion() ? 'auto' : 'smooth' });
    };
    $('sPrev').onclick = () => goSlide(slide - 1);
    main.querySelectorAll('[data-sl]').forEach((b) => (b.onclick = () => goSlide(Number(b.getAttribute('data-sl')))));
    if ($('sRead')) {
      const art = main.querySelector('.mh-slide-art');
      $('sRead').onclick = () => {
        const key = clipKey(L, slide), M = window.MehrLips, cues = stageCues(s.story[slide], M && M.d[key], M && M.fps);
        playClip(key, s.story[slide].text, $('sRead'), (f, t) => directStage(art, cues, f, t));
        // دهانِ گویندهٔ هر لحظه با بلندیِ همان لحظهٔ صدا باز و بسته می‌شود (js/hakim-lips.js + hediyeh5-mehr/lips.js)
        if (voice.key === key && window.HakimLips) window.HakimLips.run({ audio: voice.a, env: M && M.d[key], fps: (M && M.fps) || 20, targets: () => [...art.querySelectorAll(':scope > svg .mh-p.talking')], alive: () => voice.key === key && art.isConnected });
      };
    }
    if (onSee) {
      $('seeTxt').oninput = (e) => { p.see = e.target.value; saveSoon(); };
      $('sNext').onclick = () => { p.story = n; if (p.see.trim()) report(s, 'see', 'ببین و بگو: ' + s.see, p.see, '—', true, 1, true); save(); go(1); };
    } else $('sNext').onclick = () => goSlide(slide + 1);
    main.onkeydown = (e) => { if (S !== 0 || e.target.tagName === 'TEXTAREA') return; if (e.key === 'ArrowLeft') goSlide(slide + 1); else if (e.key === 'ArrowRight') goSlide(slide - 1); };
  }

  /* ───────── ۲) انتخاب (به کار ببندیم) ───────── */
  function renderChoice(s) {
    const p = P(s), dl = s.dilemma;
    const opts = shuffle(dl.options.map((o, i) => ({ ...o, i })));
    main.innerHTML = head(s) + `<section class="card mh-choice" aria-labelledby="chT">
      <div class="mh-choice-art">${ART.panel({ scene: dl.scene, cast: dl.cast, prop: 'none', mood: '' }, D.cast, dl.title)}<span class="mh-q" aria-hidden="true">؟</span></div>
      <div><h3 id="chT" style="margin-top:0">🤔 ${esc(dl.title)}</h3><p class="mh-ask">${esc(dl.ask)}</p>
      <div class="mh-opts" role="group" aria-label="گزینه‌ها">${opts.map((o, k) => `<button type="button" class="mh-opt" style="--i:${k}" data-o="${o.i}"${p.choice === o.i ? ' aria-pressed="true"' : ''}>${esc(o.t)}</button>`).join('')}</div>
      ${fbHtml()}<p class="muted mh-small">این‌جا نمره‌ای در کار نیست؛ فقط فکر کن اگر خودت جای او بودی، کدام کار را انتخاب می‌کردی.</p>
      ${nextBtn('برویم سراغ کارگاه ←', p.choice == null)}</div></section>`;
    bindHead();
    let tries = 0;
    main.querySelectorAll('[data-o]').forEach((b) => (b.onclick = () => {
      const o = dl.options[Number(b.getAttribute('data-o'))]; tries++;
      if (o.best) {
        b.classList.add('ok'); main.querySelectorAll('[data-o]').forEach((x) => (x.disabled = x !== b));
        fb('ok', '💗 ' + esc(o.r));
        const first = p.choice == null; p.choice = Number(b.getAttribute('data-o'));
        if (first) { profile.xp += 10; report(s, 'choice', dl.title + ': ' + dl.ask, o.t, o.t, true, tries, true); }
        HC()?.say(o.r, 'happy'); tone('win'); save(); burst(b, ['💗', '✨', '🌸']);
        showNext('برویم سراغ کارگاه ←', () => go(2)); $('stepNext').focus();
      } else {
        b.classList.add('soft'); b.disabled = true; fb('info', '🤔 ' + esc(o.r)); tone('err');
      }
    }));
    if ($('stepNext') && p.choice != null) $('stepNext').onclick = () => go(2);
  }

  /* ───────── ۳) کارگاه ───────── */
  const WORK_ICON = { match: '🔗', sort: '🧺', quiz: '🔎', grow: '🌱', name: '🏷️', find: '🔍', order: '🪜', letter: '💌', card: '🎉', cloud: '⛅', calc: '🧮', plan: '🗓️' };
  function renderWork(s) {
    const p = P(s), w = s.work[WI];
    main.innerHTML = head(s) + `<section class="card mh-work" aria-labelledby="wkT">
      ${s.work.length > 1 ? `<div class="mh-tabs" role="group" aria-label="کارهای کارگاه">${s.work.map((x, i) => `<button type="button" data-wi="${i}" aria-current="${i === WI}" class="${p.work[i] ? 'done' : ''}"><span aria-hidden="true">${p.work[i] ? '✅' : WORK_ICON[x.type]}</span> کار ${fa(i + 1)}</button>`).join('')}</div>` : ''}
      <h3 id="wkT" style="margin-top:0"><span aria-hidden="true">${WORK_ICON[w.type]}</span> ${esc(w.title)}</h3>
      <p class="mh-ask">${esc(w.ask)}</p><div id="wBox"></div>${fbHtml()}${nextBtn('ادامه ←', !p.work[WI])}</section>`;
    bindHead();
    main.querySelectorAll('[data-wi]').forEach((b) => (b.onclick = () => { WI = Number(b.getAttribute('data-wi')); renderStep(); }));
    const after = () => {
      const k = s.work.findIndex((_, i) => !p.work[i]);
      if (k > -1 && k !== WI) showNext('کار بعدی ←', () => { WI = k; go(2); });
      else if (k === -1) showNext(s.tadabbor ? 'برویم سراغ تدبّر ←' : 'برویم سراغ ایستگاه فکر ←', () => go(3));
      else showNext('ادامه ←', () => go(2));
    };
    const done = (r, summary) => {
      const first = !p.work[WI];
      p.work[WI] = { r: SCORED[w.type] ? Math.round(r * 100) / 100 : null, a: String(summary || '').slice(0, 300), at: today() };
      if (first) profile.xp += 15;
      save(); tone('win'); after();
      const b = $('stepNext'); if (b) b.focus({ preventScroll: true });
      burst($('fb') && $('fb').classList.contains('show') ? $('fb') : b || $('wBox'), ['⭐', '✨', '🌟']);
    };
    if (p.work[WI]) after();
    const fn = { match: wMatch, sort: wSort, quiz: wQuiz, grow: wGrow, name: wName, find: wFind, order: wOrder, letter: wLetter, card: wCard, cloud: wCloud, calc: wCalc, plan: wPlan }[w.type];
    fn(s, w, $('wBox'), done, p);
  }
  const qtext = (w) => w.title + ' — ' + w.ask;

  function wMatch(s, w, box, done) {
    const n = w.pairs.length, left = shuffle(w.pairs.map((pr, i) => ({ t: pr[0], b: pr[1], i }))), right = shuffle(w.pairs.map((pr, i) => ({ t: pr[1], i })));
    let sel = null, matched = 0, firstOk = 0;
    const wrong = {}, usedR = {};
    box.innerHTML = `${w.grow ? `<div class="mh-grow" id="gArt">${ART.growArt(w.grow, 0, n)}</div>` : ''}
      <div class="mh-match"><div class="col" role="group" aria-label="ستون اوّل">${left.map((x) => `<button type="button" class="mh-card" data-l="${x.i}">${esc(x.t)}</button>`).join('')}</div>
      <div class="col" role="group" aria-label="ستون دوم">${right.map((x, k) => `<button type="button" class="mh-card r" data-r="${k}">${esc(x.t)}</button>`).join('')}</div></div>
      <p class="muted mh-small">اوّل یک کارت از ستون راست را بزن، بعد جفتش را از ستون چپ انتخاب کن.</p>`;
    box.querySelectorAll('[data-l]').forEach((b) => (b.onclick = () => { sel = Number(b.getAttribute('data-l')); box.querySelectorAll('[data-l]').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); }));
    box.querySelectorAll('[data-r]').forEach((b) => (b.onclick = () => {
      if (sel == null) { fb('info', 'اوّل یک کارت از ستون راست انتخاب کن.'); return; }
      const k = Number(b.getAttribute('data-r')), pr = w.pairs[sel], ok = right[k].t === pr[1] && !usedR[k];
      const lb = box.querySelector(`[data-l="${sel}"]`);
      if (ok) {
        usedR[k] = 1; matched++; if (!wrong[sel]) firstOk++;
        report(s, 'match:' + sel, pr[0], right[k].t, pr[1], true, (wrong[sel] || 0) + 1);
        const hue = (matched * 47) % 360;
        [lb, b].forEach((x) => { x.disabled = true; x.classList.add('ok'); x.style.setProperty('--m', `hsl(${hue} 60% 92%)`); x.removeAttribute('aria-pressed'); });
        b.textContent = '✓ ' + b.textContent; sel = null; tone('tick');
        fb('ok', 'درست! ' + fa(matched) + ' از ' + fa(n));
        if (w.grow) $('gArt').innerHTML = ART.growArt(w.grow, matched, n);
        if (matched === n) { fb('ok', w.grow === 'rainbow' ? '🌈 رنگین‌کمان جمعه کامل شد!' : w.grow === 'bouquet' ? '💐 دسته گل کامل شد!' : '🌟 همهٔ جفت‌ها پیدا شد!'); done(firstOk / n, fa(firstOk) + ' از ' + fa(n) + ' جفت در بار اوّل'); }
      } else {
        wrong[sel] = (wrong[sel] || 0) + 1; report(s, 'match:' + sel, pr[0], right[k].t, pr[1], false, wrong[sel]);
        b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); tone('err'); fb('err', 'این دو با هم جفت نیستند؛ دوباره فکر کن.');
      }
    }));
  }

  function wSort(s, w, box, done) {
    const items = shuffle(w.items.map((x, i) => ({ ...x, i }))), n = items.length;
    let sel = null, placed = 0, firstOk = 0; const wrong = {};
    box.innerHTML = `${w.grow ? `<div class="mh-grow" id="gArt">${ART.growArt(w.grow, 0, n)}</div>` : ''}
      <div class="mh-pool" id="pool" role="group" aria-label="کارت‌ها">${items.map((x) => `<button type="button" class="mh-chip-b" draggable="true" data-it="${x.i}">${esc(x.t)}</button>`).join('')}</div>
      <div class="mh-bins" style="--n:${w.bins.length}">${w.bins.map((b, k) => `<div class="mh-bin" data-bin="${k}"><button type="button" class="mh-bin-h" data-bk="${k}">🧺 ${esc(b)}</button><div class="mh-bin-in" id="bin${k}"></div></div>`).join('')}</div>
      <p class="muted mh-small">یک کارت را انتخاب کن و بعد روی سبد درست بزن (یا آن را بکش و در سبد رها کن).</p>`;
    const place = (i, k) => {
      const it = w.items[i], b = box.querySelector(`[data-it="${i}"]`); if (!b || b.disabled) return;
      if (it.b === k) {
        placed++; if (!wrong[i]) firstOk++; report(s, 'sort:' + i, it.t + ' ← کدام دسته؟', w.bins[k], w.bins[it.b], true, (wrong[i] || 0) + 1);
        b.disabled = true; b.removeAttribute('aria-pressed'); b.classList.add('ok'); b.draggable = false; $('bin' + k).appendChild(b); sel = null; tone('tick');
        fb('ok', 'آفرین! ' + fa(placed) + ' از ' + fa(n));
        if (w.grow) $('gArt').innerHTML = ART.growArt(w.grow, placed, n);
        if (placed === n) { fb('ok', w.grow === 'flower' ? '🌸 گل صدبرگ کاملاً شکوفا شد!' : '🌟 همه در سبد درست نشستند!'); done(firstOk / n, fa(firstOk) + ' از ' + fa(n) + ' در بار اوّل'); }
      } else {
        wrong[i] = (wrong[i] || 0) + 1; report(s, 'sort:' + i, it.t + ' ← کدام دسته؟', w.bins[k], w.bins[it.b], false, wrong[i]);
        b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); tone('err'); fb('err', '«' + esc(it.t) + '» به این سبد تعلّق ندارد؛ دوباره فکر کن.');
      }
    };
    box.querySelectorAll('[data-it]').forEach((b) => {
      b.onclick = () => { sel = Number(b.getAttribute('data-it')); box.querySelectorAll('[data-it]').forEach((x) => !x.disabled && x.setAttribute('aria-pressed', String(x === b))); };
      b.ondragstart = (e) => { e.dataTransfer.setData('text/plain', b.getAttribute('data-it')); };
    });
    box.querySelectorAll('[data-bin]').forEach((bin) => {
      const k = Number(bin.getAttribute('data-bin'));
      bin.querySelector('[data-bk]').onclick = () => { if (sel == null) fb('info', 'اوّل یک کارت را انتخاب کن.'); else place(sel, k); };
      bin.ondragover = (e) => { e.preventDefault(); bin.classList.add('over'); };
      bin.ondragleave = () => bin.classList.remove('over');
      bin.ondrop = (e) => { e.preventDefault(); bin.classList.remove('over'); place(Number(e.dataTransfer.getData('text/plain')), k); };
    });
  }

  function wQuiz(s, w, box, done) {
    let i = 0, firstOk = 0;
    const draw = () => {
      const it = w.items[i], correct = it.opts[0];
      let tries = 0;
      box.innerHTML = `<p class="mh-prog">پرسش ${fa(i + 1)} از ${fa(w.items.length)}</p><p class="mh-qq">${esc(it.q)}</p>
        <div class="mh-opts" role="group" aria-label="گزینه‌ها">${shuffle(it.opts).map((o) => `<button type="button" class="mh-opt" data-q="${esc(o)}">${esc(o)}</button>`).join('')}</div>`;
      box.querySelectorAll('[data-q]').forEach((b) => (b.onclick = () => {
        const o = b.getAttribute('data-q'), ok = o === correct; tries++;
        report(s, 'quiz:' + w.title.slice(0, 20) + ':' + i, it.q, o, correct, ok, tries);
        if (ok) {
          if (tries === 1) firstOk++; b.classList.add('ok'); box.querySelectorAll('[data-q]').forEach((x) => (x.disabled = true)); tone('tick'); fb('ok', 'درست است!');
          later(() => { i++; $('fb').className = 'q-feedback'; if (i < w.items.length) draw(); else { box.innerHTML = `<p class="mh-done">🌟 ${fa(firstOk)} پرسش از ${fa(w.items.length)} را در بار اوّل درست جواب دادی.</p>`; done(firstOk / w.items.length, fa(firstOk) + '/' + fa(w.items.length)); } }, 1000);
        } else { b.classList.add('no'); b.disabled = true; tone('err'); fb('err', 'نه، دوباره فکر کن.'); }
      }));
    };
    draw();
  }

  function wFind(s, w, box, done) {
    const items = shuffle(w.words.map((x, i) => ({ ...x, i }))), need = w.words.filter((x) => x.ok).length;
    let tries = 0, firstR = null;
    box.innerHTML = `<div class="mh-findgrid" role="group" aria-label="گزینه‌ها">${items.map((x) => `<button type="button" class="mh-find" data-f="${x.i}" aria-pressed="false">${esc(x.t)}</button>`).join('')}</div>
      <div class="row" style="margin-top:10px"><button type="button" class="btn-primary" id="fCheck">🔍 بررسی</button><span class="muted mh-small">${fa(need)} مورد درست است.</span></div>`;
    box.querySelectorAll('[data-f]').forEach((b) => (b.onclick = () => { b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true')); tone('tick'); }));
    $('fCheck').onclick = () => {
      tries++;
      const picked = [...box.querySelectorAll('[data-f][aria-pressed="true"]')].map((b) => w.words[Number(b.getAttribute('data-f'))]);
      const good = picked.filter((x) => x.ok).length, bad = picked.length - good;
      if (firstR == null) firstR = Math.max(0, (good - bad) / need);
      const ok = good === need && !bad;
      report(s, 'find:' + w.title.slice(0, 20), qtext(w), picked.map((x) => x.t).join('، ') || '—', w.words.filter((x) => x.ok).map((x) => x.t).join('، '), ok, tries);
      if (ok) {
        box.querySelectorAll('[data-f]').forEach((b) => { b.disabled = true; if (w.words[Number(b.getAttribute('data-f'))].ok) b.classList.add('ok'); else b.classList.add('dim'); });
        $('fCheck').remove(); fb('ok', '🌟 همه را درست پیدا کردی!'); done(firstR, picked.map((x) => x.t).join('، '));
      } else { tone('err'); fb('err', `${fa(good)} مورد درست انتخاب کرده‌ای${bad ? ' و ' + fa(bad) + ' مورد نادرست هم انتخاب شده' : ''}. ${good < need ? 'هنوز ' + fa(need - good) + ' مورد مانده.' : ''}`); }
    };
  }

  function wOrder(s, w, box, done) {
    let cur = shuffle(w.items.map((t, i) => i)); if (cur.every((x, i) => x === i)) cur.reverse();
    let tries = 0, firstR = null;
    const draw = (mark) => {
      box.innerHTML = `<ol class="mh-order">${cur.map((k, pos) => `<li class="${mark ? (k === pos ? 'ok' : 'no') : ''}"><span class="num" aria-hidden="true">${fa(pos + 1)}</span><span class="t">${esc(w.items[k])}</span>
        <span class="mv"><button type="button" data-up="${pos}" aria-label="بالا بردن: ${esc(w.items[k])}" ${pos === 0 ? 'disabled' : ''}>▲</button><button type="button" data-dn="${pos}" aria-label="پایین بردن: ${esc(w.items[k])}" ${pos === cur.length - 1 ? 'disabled' : ''}>▼</button></span></li>`).join('')}</ol>
        <div class="row"><button type="button" class="btn-primary" id="oCheck">🪜 بررسی ترتیب</button></div>`;
      const swap = (a, b) => { [cur[a], cur[b]] = [cur[b], cur[a]]; tone('tick'); draw(); const f = box.querySelector(`[data-${a > b ? 'up' : 'dn'}="${b}"]`) || box.querySelector(`[data-up="${b}"],[data-dn="${b}"]`); if (f) f.focus(); };
      box.querySelectorAll('[data-up]').forEach((b) => (b.onclick = () => { const p = Number(b.getAttribute('data-up')); swap(p, p - 1); }));
      box.querySelectorAll('[data-dn]').forEach((b) => (b.onclick = () => { const p = Number(b.getAttribute('data-dn')); swap(p, p + 1); }));
      $('oCheck').onclick = () => {
        tries++; const right = cur.filter((k, i) => k === i).length; if (firstR == null) firstR = right / cur.length;
        const ok = right === cur.length;
        report(s, 'order:' + w.title.slice(0, 20), qtext(w), cur.map((k) => w.items[k]).join(' ← '), w.items.join(' ← '), ok, tries);
        draw(true);
        if (ok) { box.querySelectorAll('button').forEach((b) => (b.disabled = true)); $('oCheck').remove(); fb('ok', '🌟 ترتیب کاملاً درست است!'); done(firstR, 'ترتیب درست'); }
        else { tone('err'); fb('err', fa(right) + ' مورد سر جای درست است (سبز). بقیه را جابه‌جا کن.'); }
      };
    };
    draw();
  }

  function wCalc(s, w, box, done) {
    let firstOk = 0, solved = 0; const tries = {};
    const maxA = Math.max(...w.rows.map((r) => r.a));
    box.innerHTML = `<div class="mh-calc">${w.rows.map((r, i) => `<div class="mh-crow" id="cr${i}"><label for="ci${i}">${esc(r.q)}</label>
        <div class="row"><input id="ci${i}" inputmode="numeric" autocomplete="off" dir="ltr" aria-describedby="ch${i}"><span class="u">${esc(w.unit)}</span><button type="button" data-c="${i}" class="btn-soft">بررسی</button></div>
        <p class="mh-hint" id="ch${i}" hidden>💡 ${esc(r.hint)}</p><div class="mh-bar" aria-hidden="true"><i style="--w:0%"></i><b></b></div></div>`).join('')}</div>`;
    box.querySelectorAll('[data-c]').forEach((b) => {
      const i = Number(b.getAttribute('data-c')), r = w.rows[i], inp = $('ci' + i);
      const check = () => {
        const v = Number(toEn(inp.value)); if (!inp.value.trim() || Number.isNaN(v)) { fb('info', 'یک عدد بنویس.'); return; }
        tries[i] = (tries[i] || 0) + 1; const ok = v === r.a;
        report(s, 'calc:' + i, r.q, fa(inp.value), String(r.a), ok, tries[i]);
        if (ok) {
          solved++; if (tries[i] === 1) firstOk++; inp.disabled = true; b.disabled = true; $('cr' + i).classList.add('ok'); inp.value = faNum(v);
          const bar = $('cr' + i).querySelector('.mh-bar'); bar.querySelector('i').style.setProperty('--w', Math.max(6, (Math.log10(v + 1) / Math.log10(maxA + 1)) * 100) + '%'); bar.querySelector('b').textContent = w.icon + ' ' + faNum(v) + ' ' + w.unit;
          tone('tick'); fb('ok', 'درست! ' + faNum(v) + ' ' + w.unit);
          if (solved === w.rows.length) { fb('ok', w.icon + ' همهٔ حساب‌ها درست شد. دیدی کار کوچک چطور بزرگ می‌شود؟'); done(firstOk / w.rows.length, fa(firstOk) + '/' + fa(w.rows.length)); }
          else { const nx = $('ci' + (i + 1)); if (nx && !nx.disabled) nx.focus(); }
        } else { $('ch' + i).hidden = false; tone('err'); fb('err', 'هنوز درست نیست؛ راهنما را ببین.'); inp.classList.remove('shake'); void inp.offsetWidth; inp.classList.add('shake'); }
      };
      b.onclick = check; inp.onkeydown = (e) => { if (e.key === 'Enter') check(); };
    });
  }

  function wPlan(s, w, box, done) {
    const pick = {}; let tries = 0, firstR = null;
    const items = shuffle(w.tasks.map((t, i) => ({ ...t, i })));
    const draw = (mark) => {
      box.innerHTML = `<div class="mh-plan">${items.map((t) => `<div class="mh-prow${mark ? (pick[t.i] === t.w ? ' ok' : ' no') : ''}"><span class="t">${esc(t.t)}</span><span class="seg" role="group" aria-label="هفتهٔ کار: ${esc(t.t)}">${w.weeks.map((wk, k) => `<button type="button" data-t="${t.i}" data-w="${k}" aria-pressed="${pick[t.i] === k}">${esc(wk)}</button>`).join('')}</span></div>`).join('')}</div>
        <div class="mh-cal" aria-hidden="true">${w.weeks.map((wk, k) => `<div><b>🗓️ ${esc(wk)}</b>${w.tasks.filter((t, i) => pick[i] === k).map((t) => `<span>${esc(t.t)}</span>`).join('') || '<em>—</em>'}</div>`).join('')}</div>
        <div class="row"><button type="button" class="btn-primary" id="pCheck">🗓️ بررسی برنامه</button></div>`;
      box.querySelectorAll('[data-t]').forEach((b) => (b.onclick = () => { pick[Number(b.getAttribute('data-t'))] = Number(b.getAttribute('data-w')); tone('tick'); draw(); const f = box.querySelector(`[data-t="${b.getAttribute('data-t')}"][data-w="${b.getAttribute('data-w')}"]`); if (f) f.focus(); }));
      $('pCheck').onclick = () => {
        if (Object.keys(pick).length < w.tasks.length) { fb('info', 'برای همهٔ کارها یک هفته انتخاب کن.'); return; }
        tries++; const right = w.tasks.filter((t, i) => pick[i] === t.w).length; if (firstR == null) firstR = right / w.tasks.length;
        const ok = right === w.tasks.length;
        report(s, 'plan', qtext(w), w.tasks.map((t, i) => t.t + ': ' + w.weeks[pick[i]]).join('؛ '), w.tasks.map((t) => t.t + ': ' + w.weeks[t.w]).join('؛ '), ok, tries);
        draw(true);
        if (ok) { box.querySelectorAll('button').forEach((b) => (b.disabled = true)); $('pCheck').remove(); fb('ok', '🌟 برنامه‌ات منظّم است؛ کار به شب آخر نمی‌کشد!'); done(firstR, 'برنامهٔ سه هفته‌ای'); }
        else { tone('err'); fb('err', fa(right) + ' کار در هفتهٔ مناسب است. فکر کن کدام کار باید زودتر انجام شود تا بقیه ممکن شود.'); }
      };
    };
    draw();
  }

  function wGrow(s, w, box, done) {
    const got = {}; let dist = 15, okSun = false;
    const draw = () => {
      const all = w.needs.every((x) => got[x.id]), hasSun = got.sun;
      const zone = dist < 35 ? 'hot' : dist > 65 ? 'cold' : 'ok';
      const stage = w.needs.filter((x) => got[x.id]).length + (okSun ? 1 : 0);
      box.innerHTML = `<div class="mh-lab"><svg viewBox="0 0 360 260" role="img" aria-label="آزمایشگاه رشد دانه — ${fa(stage)} از ${fa(w.needs.length + 1)} مرحله">
          <rect width="360" height="260" rx="16" fill="${zone === 'hot' && hasSun ? '#ffe0c2' : zone === 'cold' && hasSun ? '#e3f0ff' : '#eef9ff'}"/>
          ${hasSun ? `<g transform="translate(${40 + dist * 1.2} ${30 + dist * 0.3})"><circle r="${30 - dist * 0.18}" fill="#ffc107" class="mh-sun"/></g>` : ''}
          ${got.rain ? `<g class="mh-drift">${'<g transform="translate(250 50)" fill="#fff"><ellipse rx="40" ry="18"/><ellipse cx="26" cy="-8" rx="24" ry="16"/><ellipse cx="-24" cy="-4" rx="18" ry="12"/></g>'}<path class="mh-rain" d="M232 76 l-5 12 M250 76 l-5 12 M268 76 l-5 12" stroke="#4aa3d8" stroke-width="3" stroke-linecap="round"/></g>` : ''}
          <path d="M120 200 h120 l-14 54 h-92z" fill="#c0703a"/><rect x="112" y="192" width="136" height="14" rx="5" fill="#d9834a"/>
          ${got.soil ? '<ellipse cx="180" cy="198" rx="62" ry="7" fill="#5d4037"/>' : '<ellipse cx="180" cy="200" rx="4" ry="3" fill="#a1887f"/>'}
          ${stage >= 2 ? `<path class="mh-grow" d="M180 196 C180 ${180 - stage * 18} 178 ${170 - stage * 22} 180 ${190 - stage * 32}" stroke="${zone === 'hot' && hasSun ? '#9e9d24' : '#2e7d32'}" stroke-width="5" fill="none"/>` : ''}
          ${stage >= 3 ? `<path d="M180 ${180 - stage * 14} c-20 -12 -34 -6 -38 2 c16 4 26 2 38 -2z M180 ${170 - stage * 18} c18 -14 32 -10 38 -2 c-18 6 -28 6 -38 2z" fill="#43a047"/>` : ''}
          ${stage >= 4 ? `<g transform="translate(180 ${190 - stage * 32})">${[0, 72, 144, 216, 288].map((a) => `<ellipse rx="8" ry="14" cy="-12" fill="#f06292" transform="rotate(${a})"/>`).join('')}<circle r="7" fill="#ffd54f"/></g>` : ''}
        </svg>
        <div class="mh-labctl"><div class="row" role="group" aria-label="نیازهای دانه">${w.needs.map((x) => `<button type="button" data-need="${x.id}" ${got[x.id] ? 'disabled' : ''} class="${got[x.id] ? 'ok' : ''}">${x.icon} ${esc(x.name)}</button>`).join('')}</div>
        ${hasSun ? `<label class="mh-lbl" for="sunD">☀️ فاصلهٔ خورشید: <b>${zone === 'hot' ? 'خیلی نزدیک — داغ!' : zone === 'cold' ? 'خیلی دور — یخ‌زده!' : 'اندازهٔ دقیق ✓'}</b></label><input type="range" id="sunD" min="0" max="100" value="${dist}" aria-valuetext="${zone === 'ok' ? 'فاصلهٔ مناسب' : zone === 'hot' ? 'خیلی نزدیک' : 'خیلی دور'}">` : ''}
        ${all && okSun ? `<p class="mh-done">🌸 ${esc(w.end)}</p>` : ''}</div></div>`;
      box.querySelectorAll('[data-need]').forEach((b) => (b.onclick = () => { const x = w.needs.find((n) => n.id === b.getAttribute('data-need')); got[x.id] = 1; tone('tick'); fb('info', x.icon + ' ' + esc(x.why)); draw(); }));
      const r = $('sunD');
      if (r) r.oninput = () => {
        dist = Number(r.value); const z = dist < 35 ? 'hot' : dist > 65 ? 'cold' : 'ok';
        if (z === 'ok' && !okSun) { okSun = true; fb('ok', '☀️ آفرین! اگر خورشید کمی نزدیک‌تر بود همه‌چیز می‌سوخت و اگر کمی دورتر بود یخ می‌زد. این اندازهٔ دقیق، نشانهٔ خدای داناست.'); }
        draw(); const nr = $('sunD'); if (nr) nr.focus();
        if (w.needs.every((x) => got[x.id]) && okSun && !box.dataset.done) { box.dataset.done = '1'; report(s, 'grow', qtext(w), 'دانه رویید', '—', true, 1, true); done(1, 'دانه را رویاند'); }
      };
    };
    draw();
  }

  function wCloud(s, w, box, done) {
    let pos = 0, seen = new Set();
    const draw = () => {
      const cover = Math.max(0, 1 - Math.abs(pos - 50) / 26);
      box.innerHTML = `<div class="mh-lab"><svg viewBox="0 0 360 240" role="img" aria-label="خورشید ${cover > 0.6 ? 'پشت ابر' : 'آشکار'}؛ گیاه همچنان رشد می‌کند">
          <rect width="360" height="240" rx="16" fill="${cover > 0.6 ? '#cfe3f3' : '#bfe6ff'}"/>
          <circle cx="180" cy="70" r="34" fill="#ffc107" class="mh-sun"/>
          ${[0, 1, 2, 3, 4].map((k) => `<path d="M${150 + k * 15} 110 L${120 + k * 30} 190" stroke="#ffd54f" stroke-width="5" opacity="${0.75 - cover * 0.4}" stroke-linecap="round"/>`).join('')}
          <g transform="translate(${40 + pos * 2.8} 72)" fill="#fff"><ellipse rx="56" ry="26"/><ellipse cx="34" cy="-14" rx="34" ry="22"/><ellipse cx="-34" cy="-6" rx="26" ry="18"/></g>
          <rect y="190" width="360" height="50" fill="#8bc34a"/><path d="M180 192 C180 172 178 160 180 146" stroke="#2e7d32" stroke-width="5" fill="none"/><path d="M180 168 c-18 -12 -30 -6 -34 2 c14 4 24 2 34 -2z M180 156 c16 -12 28 -8 34 -2 c-16 6 -24 6 -34 2z" fill="#43a047"/>
        </svg>
        <div class="mh-labctl"><label class="mh-lbl" for="cl">☁️ ابر را حرکت بده:</label><input type="range" id="cl" min="0" max="100" value="${pos}" aria-valuetext="${cover > 0.6 ? 'ابر جلوی خورشید است' : 'خورشید آشکار است'}">
        <ul class="mh-facts">${w.facts.map((f, k) => `<li class="${seen.has(k) ? 'on' : ''}">${seen.has(k) ? '✅ ' + esc(f) : '❔ هنوز کشف نشده'}</li>`).join('')}</ul>
        ${seen.size === w.facts.length ? `<p class="mh-done">☀️ ${esc(w.end)}</p>` : ''}</div></div>`;
      const r = $('cl');
      r.oninput = () => {
        pos = Number(r.value); const c = Math.max(0, 1 - Math.abs(pos - 50) / 26);
        const before = seen.size;
        if (c > 0.6) { seen.add(0); seen.add(1); }
        if (seen.has(0) && pos > 85) seen.add(2);
        draw(); $('cl').focus();
        if (seen.size > before) { tone('tick'); fb('info', '✨ کشف تازه: ' + esc(w.facts[[...seen].pop()])); }
        if (seen.size === w.facts.length && !box.dataset.done) { box.dataset.done = '1'; report(s, 'cloud', qtext(w), 'آزمایش انجام شد', '—', true, 1, true); done(1, 'آزمایش خورشید پشت ابر'); }
      };
    };
    draw();
  }

  function wName(s, w, box, done, p) {
    const key = 'name' + WI;
    box.innerHTML = `<div class="mh-namebox"><label class="mh-lbl" for="nmIn">نام پیشنهادی تو:</label><input id="nmIn" maxlength="60" value="${esc(p.texts[key] || '')}" placeholder="یک نام زیبا بنویس…">
      <p class="muted mh-small">ایده‌هایی برای شروع (می‌توانی خودت نام تازه بسازی):</p><div class="row">${w.ideas.map((x) => `<button type="button" class="btn-soft" data-idea="${esc(x)}">${esc(x)}</button>`).join('')}</div>
      <div class="row" style="margin-top:10px"><button type="button" class="btn-primary" id="nmSave">🏷️ ثبت نام</button></div></div>`;
    const inp = $('nmIn');
    box.querySelectorAll('[data-idea]').forEach((b) => (b.onclick = () => { inp.value = b.getAttribute('data-idea'); inp.focus(); }));
    $('nmSave').onclick = () => {
      const v = inp.value.trim(); if (v.length < 2) { fb('info', 'یک نام بنویس.'); return; }
      p.texts[key] = v; report(s, key, qtext(w), v, '—', true, 1, true);
      fb('ok', '🏷️ «' + esc(v) + '» ثبت شد' + (s.nameIt ? ' و روی نقشهٔ سفر هم نوشته می‌شود!' : '!')); done(1, v);
    };
  }

  function wLetter(s, w, box, done, p) {
    const t = p.texts.letter || { to: '', from: profile.name, body: '' };
    box.innerHTML = `<div class="mh-write"><div class="no-print mh-ed"><label class="mh-lbl" for="lTo">برای:</label><input id="lTo" maxlength="40" value="${esc(t.to)}" placeholder="مثلاً: دوست خوبم رضا">
        <label class="mh-lbl" for="lBody">متن نامه:</label><textarea id="lBody" rows="7" placeholder="سلام…">${esc(t.body)}</textarea>
        <label class="mh-lbl" for="lFrom">از طرف:</label><input id="lFrom" maxlength="40" value="${esc(t.from)}">
        <p class="muted mh-small" id="lCount"></p><div class="row"><button type="button" class="btn-primary" id="lSave">💌 نامه‌ام آماده است</button><button type="button" id="lPrint">🖨️ چاپ نامه</button></div></div>
      <div class="mh-letter print-me" id="lPrev"></div></div>`;
    const paint = () => {
      $('lPrev').innerHTML = `<div class="stamp" aria-hidden="true">💗</div><p class="to">${esc(t.to || '…')} عزیز،</p><p class="body">${esc(t.body || 'سلام…').replace(/\n/g, '<br>')}</p><p class="from">با مهربانی،<br>${esc(t.from || '')}</p>`;
      $('lCount').textContent = fa(words(t.body)) + ' واژه' + (words(t.body) < w.min ? ' — دست‌کم ' + fa(w.min) + ' واژه بنویس' : ' ✓');
    };
    ['lTo', 'lBody', 'lFrom'].forEach((id) => ($(id).oninput = () => { t.to = $('lTo').value; t.body = $('lBody').value; t.from = $('lFrom').value; p.texts.letter = t; paint(); saveSoon(); }));
    paint();
    $('lPrint').onclick = () => window.print();
    $('lSave').onclick = () => {
      if (words(t.body) < w.min) { fb('info', 'نامه‌ات کمی کوتاه است؛ دست‌کم ' + fa(w.min) + ' واژه بنویس.'); return; }
      p.texts.letter = t; report(s, 'letter', qtext(w), 'برای ' + t.to + ': ' + t.body, '—', true, 1, true);
      fb('ok', '💌 نامه‌ات در کوله ذخیره شد. می‌توانی آن را چاپ کنی و به دستش برسانی.'); done(1, 'نامه برای ' + t.to);
    };
  }

  const CARD_THEMES = [{ id: 'lantern', name: 'فانوس‌ها', bg: '#0f5132', fg: '#fff3b0' }, { id: 'bouquet', name: 'گل‌ها', bg: '#fde4ef', fg: '#8e1b4f' }, { id: 'star', name: 'ستاره', bg: '#1b2a5c', fg: '#ffe08a' }, { id: 'rainbow', name: 'رنگین‌کمان', bg: '#eaf6ff', fg: '#1f4e79' }];
  const STICKERS = ['🌟', '💚', '🌷', '🕊️', '🎈', '🍬', '🏮', '🤝'];
  function wCard(s, w, box, done, p) {
    const c = p.texts.card || { theme: 'lantern', text: '', to: '', st: ['🌟', '💚'] };
    box.innerHTML = `<div class="mh-write"><div class="no-print mh-ed">
        <span class="mh-lbl">طرح کارت:</span><div class="row" role="group" aria-label="طرح کارت">${CARD_THEMES.map((t) => `<button type="button" data-th="${t.id}" aria-pressed="${c.theme === t.id}">${esc(t.name)}</button>`).join('')}</div>
        <span class="mh-lbl">برچسب‌ها (تا سه تا):</span><div class="row" role="group" aria-label="برچسب‌ها">${STICKERS.map((e) => `<button type="button" class="mh-st" data-st="${e}" aria-pressed="${c.st.includes(e)}">${e}</button>`).join('')}</div>
        <label class="mh-lbl" for="cTo">برای:</label><input id="cTo" maxlength="40" value="${esc(c.to)}" placeholder="مثلاً: پدربزرگ عزیزم">
        <label class="mh-lbl" for="cTxt">جملهٔ تبریک:</label><textarea id="cTxt" rows="3" placeholder="عید غدیر مبارک…">${esc(c.text)}</textarea>
        <p class="muted mh-small" id="cCount"></p><div class="row"><button type="button" class="btn-primary" id="cSave">🎉 کارتم آماده است</button><button type="button" id="cPrint">🖨️ چاپ کارت</button></div></div>
      <div class="mh-gcard print-me" id="cPrev"></div></div>`;
    const paint = () => {
      const th = CARD_THEMES.find((t) => t.id === c.theme);
      $('cPrev').style.setProperty('--bg', th.bg); $('cPrev').style.setProperty('--fg', th.fg);
      $('cPrev').innerHTML = `<svg viewBox="0 0 640 360" aria-hidden="true" preserveAspectRatio="xMidYMid slice"><rect width="640" height="360" fill="${th.bg}"/>${ART.prop(c.theme)}</svg>
        <div class="in"><p class="to">${esc(c.to || '')}</p><p class="tx">${esc(c.text || 'عید غدیر مبارک!').replace(/\n/g, '<br>')}</p><p class="st">${c.st.join(' ')}</p><p class="fr">${esc(profile.name)}</p></div>`;
      $('cCount').textContent = fa(words(c.text)) + ' واژه' + (words(c.text) < w.min ? ' — دست‌کم ' + fa(w.min) + ' واژه' : ' ✓');
      p.texts.card = c;
    };
    box.querySelectorAll('[data-th]').forEach((b) => (b.onclick = () => { c.theme = b.getAttribute('data-th'); box.querySelectorAll('[data-th]').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); paint(); saveSoon(); tone('tick'); }));
    box.querySelectorAll('[data-st]').forEach((b) => (b.onclick = () => { const e = b.getAttribute('data-st'); if (c.st.includes(e)) c.st = c.st.filter((x) => x !== e); else { if (c.st.length >= 3) c.st.shift(); c.st.push(e); } box.querySelectorAll('[data-st]').forEach((x) => x.setAttribute('aria-pressed', String(c.st.includes(x.getAttribute('data-st'))))); paint(); saveSoon(); tone('tick'); }));
    $('cTo').oninput = (e) => { c.to = e.target.value; paint(); saveSoon(); };
    $('cTxt').oninput = (e) => { c.text = e.target.value; paint(); saveSoon(); };
    paint();
    $('cPrint').onclick = () => window.print();
    $('cSave').onclick = () => {
      if (words(c.text) < w.min) { fb('info', 'جمله‌ات را کمی کامل‌تر کن؛ دست‌کم ' + fa(w.min) + ' واژه.'); return; }
      report(s, 'card', qtext(w), 'برای ' + c.to + ': ' + c.text, '—', true, 1, true);
      fb('ok', '🎉 کارتت در کوله ذخیره شد. چاپش کن و هدیه بده!'); done(1, 'کارت برای ' + c.to);
    };
  }

  /* ───────── ۴) تدبّر + ایستگاه فکر ───────── */
  function renderTad(s) {
    const p = P(s), t = s.tadabbor, th = s.think;
    const opts = t ? shuffle(t.opts) : [];
    main.innerHTML = head(s) + `<section class="mh-tadgrid">
      ${t ? `<div class="card mh-tad" aria-labelledby="tdT"><h3 id="tdT" style="margin-top:0">🌟 تدبّر کنیم</h3>
        <div class="mh-ayah">${t.ar ? `<p class="ar" lang="ar">${esc(t.ar)}</p>` : ''}<p class="fa">${esc(t.fa)}</p><p class="ref">${esc(t.ref)}</p>
        ${t.ar2 ? `<hr><p class="ar" lang="ar">${esc(t.ar2)}</p><p class="fa">${esc(t.fa2)}</p><p class="ref">${esc(t.ref2)}</p>` : ''}</div>
        <p class="muted mh-small">کتاب از ما فهمیدنِ پیام را می‌خواهد، نه حفظ کردن متن.</p>
        <p class="mh-qq">${esc(t.q)}</p><div class="mh-opts" role="group" aria-label="گزینه‌ها">${opts.map((o) => `<button type="button" class="mh-opt" data-t="${esc(o)}"${p.tad && o === t.opts[0] ? ' aria-pressed="true"' : ''}>${esc(o)}</button>`).join('')}</div>
        ${fbHtml('fbT')}</div>` : ''}
      <div class="card mh-think" aria-labelledby="thT"><h3 id="thT" style="margin-top:0">💭 ایستگاه فکر</h3>
        ${th.quote ? `<blockquote>${esc(th.quote)}</blockquote>` : ''}<p class="mh-qq">${esc(th.q)}</p>
        <label class="mh-lbl" for="thTxt">فکرت را بنویس (نمره ندارد):</label><textarea id="thTxt" rows="4" placeholder="به نظر من…">${esc(p.think)}</textarea>
        <span class="mh-hakimmini" data-hk-face="thinking" aria-hidden="true"></span></div>
    </section>${nextBtn('برویم سراغ خانواده و سوغاتی ←', t && !p.tad)}`;
    bindHead();
    $('thTxt').oninput = (e) => { p.think = e.target.value; saveSoon(); };
    const finish = () => { if (p.think.trim()) report(s, 'think', th.q, p.think, '—', true, 1, true); if (!t && !p.tad) { p.tad = { ok: null }; } save(); go(4); };
    $('stepNext').onclick = finish;
    if (!t) return;
    let tries = 0;
    main.querySelectorAll('[data-t]').forEach((b) => (b.onclick = () => {
      const o = b.getAttribute('data-t'), ok = o === t.opts[0]; tries++;
      report(s, 'tadabbor', t.q, o, t.opts[0], ok, tries);
      if (ok) {
        b.classList.add('ok'); main.querySelectorAll('[data-t]').forEach((x) => (x.disabled = true));
        fb('ok', '🌟 ' + esc(t.why), 'fbT');
        if (!p.tad) { p.tad = { ok: tries === 1 }; profile.xp += 10; }
        save(); tone('win'); burst(b, ['🌟', '✨', '💡']); showNext('برویم سراغ خانواده و سوغاتی ←', finish);
      } else { b.classList.add('no'); b.disabled = true; tone('err'); fb('err', 'دوباره آیه و ترجمه‌اش را بخوان و فکر کن.', 'fbT'); }
    }));
  }

  /* ───────── ۵) با خانواده + دعا + سوغاتی ───────── */
  function renderFamily(s) {
    const p = P(s), f = s.family, done = stopDone(s), opening = justOpened; justOpened = false;
    const missing = [];
    if (p.story < s.story.length) missing.push(['قصه', 0]);
    if (p.choice == null) missing.push(['انتخاب', 1]);
    if (!worksDone(s)) missing.push(['کارگاه', 2]);
    if (!p.tad) missing.push(['تدبّر', 3]);
    const days = ['شنبه', 'یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنجشنبه', 'جمعه'];
    main.innerHTML = head(s) + `<section class="mh-famgrid">
      <div class="card mh-fam print-me" aria-labelledby="fmT"><h3 id="fmT" style="margin-top:0">🏡 با خانواده</h3><p class="print-only"><b>سفر مهربانی — ایستگاه ${fa(s.n)}: ${esc(s.title)}</b> — ${esc(profile.name)}</p>
        <p class="mh-ask">${esc(f.text)}</p>
        ${f.hint ? `<details class="no-print"><summary>💡 راهنمای کوچک</summary><p>${esc(f.hint)}</p></details>` : ''}
        ${f.habit ? `<div class="mh-habit"><span class="mh-lbl">رفتاری که انتخاب می‌کنم:</span><div class="row" role="group" aria-label="انتخاب رفتار">${f.habit.map((h) => `<button type="button" data-h="${esc(h)}" aria-pressed="${p.habit.h === h}">${esc(h)}</button>`).join('')}</div>
          <div class="mh-week" role="group" aria-label="جدول هفت روز">${days.map((d, i) => `<button type="button" data-day="${i}" aria-pressed="${!!p.habit.days[i]}" ${p.habit.h ? '' : 'disabled'}><span aria-hidden="true">${p.habit.days[i] ? '🌸' : '⚪'}</span>${d}</button>`).join('')}</div>
          <div class="mh-grow" id="habitArt">${ART.growArt('flower', p.habit.days.filter(Boolean).length, 7)}</div></div>` : ''}
        <label class="mh-check no-print"><input type="checkbox" id="famDone" ${p.fam ? 'checked' : ''}> این کار را با خانواده‌ام انجام دادم / انجام خواهم داد.</label>
        <div class="row no-print"><button type="button" id="famPrint">🖨️ چاپ برگهٔ خانواده</button></div></div>
      <div class="card mh-gift" aria-labelledby="gfT">
        ${s.dua ? `<div class="mh-dua"><h3 style="margin:0 0 6px">🤲 دعا کنیم</h3><p>${esc(s.dua)}</p></div>` : ''}
        <h3 id="gfT" style="margin-top:${s.dua ? '14px' : '0'}">🎁 سوغاتی این ایستگاه</h3>
        <div class="mh-box${done && !opening ? ' open' : ''}" id="giftBox" aria-hidden="true"><span class="lid"></span><span class="body"></span><span class="item">${s.souvenir.icon}</span></div>
        <p class="mh-gname">${done ? esc(s.souvenir.name) + ' در کولهٔ توست! ' + '★'.repeat(profile.done['L' + s.n].stars) : 'سوغاتی: «' + esc(s.souvenir.name) + '»'}</p>
        ${missing.length && !done ? `<p class="muted">برای گرفتن سوغاتی این گام‌ها مانده: ${missing.map(([n, k]) => `<button type="button" class="btn-soft" data-go="${k}">${n}</button>`).join(' ')}</p>` : ''}
        ${done ? '' : `<button type="button" class="btn-gold" id="giftBtn" ${missing.length ? 'disabled' : ''}>🎁 سوغاتی را بگیر</button>`}
        ${fbHtml()}
        ${done ? `<div class="row" style="margin-top:10px">${L < D.stops.length - 1 ? '<button type="button" class="btn-primary" id="toNext">🚐 ایستگاه بعد ←</button>' : ''}<button type="button" id="toMap">🗺️ نقشه</button></div>` : ''}
      </div></section>`;
    bindHead();
    main.querySelectorAll('[data-go]').forEach((b) => (b.onclick = () => go(Number(b.getAttribute('data-go')))));
    $('famDone').onchange = (e) => { p.fam = e.target.checked; save(); };
    $('famPrint').onclick = () => window.print();
    main.querySelectorAll('[data-h]').forEach((b) => (b.onclick = () => { p.habit.h = b.getAttribute('data-h'); save(); renderFamily(s); HC()?.paintFaces(main); }));
    main.querySelectorAll('[data-day]').forEach((b) => (b.onclick = () => {
      const i = Number(b.getAttribute('data-day')); p.habit.days[i] = !p.habit.days[i]; save(); tone('tick');
      b.setAttribute('aria-pressed', String(!!p.habit.days[i])); b.querySelector('span').textContent = p.habit.days[i] ? '🌸' : '⚪';
      $('habitArt').innerHTML = ART.growArt('flower', p.habit.days.filter(Boolean).length, 7);
      if (p.habit.days.filter(Boolean).length === 7) fb('ok', '🌸 هفت روز تمرین کردی؛ گل صدبرگت کامل شکوفا شد! حالا این رفتار عادت توست.');
    }));
    if ($('toNext')) $('toNext').onclick = () => openStop(L + 1);
    if ($('toMap')) $('toMap').onclick = renderHome;
    if ($('giftBtn')) $('giftBtn').onclick = () => finishStop(s);
    if (opening) later(() => { const box = $('giftBox'); if (!box) return; box.classList.add('open'); later(() => burst(box, [s.souvenir.icon, '🎉', '✨', '⭐'], 22), 350); }, 160);
  }
  function finishStop(s) {
    const stars = starsOf(s), p = P(s);
    profile.done['L' + s.n] = { stars, date: today() }; profile.xp += 30; save(); tone('gift');
    const scored = s.work.filter((w, i) => SCORED[w.type] && p.work[i]);
    HC()?.reportStage({ gameId: GAME_ID, name: profile.name, stage: 'ایستگاه ' + fa(s.n) + ': ' + s.title, stageId: 'L' + s.n, solved: Math.round(scoreOf(s) * (scored.length + (s.tadabbor ? 1 : 0))), total: scored.length + (s.tadabbor ? 1 : 0), stars, guided: 0, xp: profile.xp, durationSec: (Date.now() - stageStartedAt) / 1000, startedAt: stageStartedAt });
    stageStartedAt = Date.now();
    HC()?.stageDone('ایستگاه ' + fa(s.n), stars === 3);
    justOpened = true; renderFamily(s); HC()?.paintFaces(main);
    const allDone = D.stops.every(stopDone), ni = D.stops.findIndex((x) => !stopDone(x));
    const w = W();
    if (w) later(() => w.celebrate({ key: GAME_ID + ':L' + s.n, word: 'ایستگاه', title: 'ایستگاه ' + fa(s.n) + ': ' + s.title, stars, badge: s.souvenir.icon + ' ' + s.souvenir.name, isFinal: allDone, song: 'mehr',
      text: allDone ? 'هر هفده ایستگاه سفر مهربانی را گشتی و کوله‌ات پر از سوغاتی شد! حالا وقت آن است که این مهربانی‌ها را در زندگی‌ات خرج کنی.' : 'سوغاتی «' + s.souvenir.name + '» در کوله‌ات نشست. ون مهربانی آمادهٔ ایستگاه بعد است!',
      onNext: ni > -1 ? () => openStop(ni) : null, nextLabel: ni > -1 ? 'ایستگاه بعد ←' : '', onMap: renderHome, onCert: renderCertificate, reviewLabel: 'دیدن سوغاتی' }), 900);
  }

  /* ───────── کولهٔ سوغاتی و دفتر مهربانی ───────── */
  function renderBag() {
    stopAll();
    const got = D.stops.filter(stopDone);
    const kind = D.stops.filter((s) => P(s).choice != null);
    const letters = D.stops.filter((s) => P(s).texts.letter || P(s).texts.card);
    main.innerHTML = `<div class="row no-print" style="margin-bottom:10px"><button type="button" id="backHome">🗺️ بازگشت به نقشه</button><span class="spacer"></span><button type="button" class="btn-primary" id="printBag">🖨️ چاپ دفتر مهربانی</button></div>
      <section class="mh-cover"><span aria-hidden="true">🎒</span><h2>کولهٔ سفر ${esc(profile.name)}</h2><p>${fa(got.length)} سوغاتی از ۱۷ — ${fa(totalStars())} ستاره</p></section>
      <section class="card" aria-labelledby="sgT"><h3 id="sgT" style="margin-top:0">🎁 سوغاتی‌ها</h3>
        <div class="mh-souv">${D.stops.map((s) => `<button type="button" class="${stopDone(s) ? 'on' : ''}" data-open="${s.n - 1}" style="--c:${area(s).color}"><span class="i" aria-hidden="true">${stopDone(s) ? s.souvenir.icon : '❔'}</span><b>${esc(s.souvenir.name)}</b><small>ایستگاه ${fa(s.n)}${stopDone(s) ? ' — ' + '★'.repeat(profile.done['L' + s.n].stars) : ''}</small></button>`).join('')}</div></section>
      <section class="card" aria-labelledby="jrT" style="margin-top:14px"><h3 id="jrT" style="margin-top:0">💗 دفتر مهربانی — انتخاب‌های من</h3>
        ${kind.length ? `<ol class="mh-journal">${kind.map((s) => `<li><b>${esc(s.dilemma.title)}</b><span>${esc(s.dilemma.options[P(s).choice].t)}</span>${P(s).think ? `<em>💭 ${esc(P(s).think)}</em>` : ''}</li>`).join('')}</ol>` : '<p class="muted">هنوز انتخابی ثبت نشده. سفر را شروع کن!</p>'}</section>
      ${letters.length ? `<section class="card" aria-labelledby="lfT" style="margin-top:14px"><h3 id="lfT" style="margin-top:0">💌 نامه‌ها و کارت‌های من</h3><div class="mh-lgrid">${letters.map((s) => { const t = P(s).texts; return t.letter ? `<div class="mh-letter"><div class="stamp" aria-hidden="true">💗</div><p class="to">${esc(t.letter.to)} عزیز،</p><p class="body">${esc(t.letter.body).replace(/\n/g, '<br>')}</p><p class="from">با مهربانی،<br>${esc(t.letter.from)}</p></div>` : `<div class="mh-letter"><p class="to">🎉 ${esc(t.card.to)}</p><p class="body">${esc(t.card.text).replace(/\n/g, '<br>')}</p><p class="from">${t.card.st.join(' ')} ${esc(profile.name)}</p></div>`; }).join('')}</div></section>` : ''}`;
    $('backHome').onclick = renderHome;
    $('printBag').onclick = () => window.print();
    main.querySelectorAll('[data-open]').forEach((b) => (b.onclick = () => openStop(Number(b.getAttribute('data-open')))));
    main.focus({ preventScroll: true });
  }

  /* ───────── گواهی‌نامه ───────── */
  function renderCertificate() {
    stopAll();
    const n = doneCount(), stars = totalStars();
    main.innerHTML = `<div class="no-print" style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:16px">
        <button type="button" id="certBack">🗺️ بازگشت به نقشه</button><button type="button" class="btn-primary" id="btnPrintCert">🖨️ چاپ استاندارد A4 / ذخیرهٔ PDF</button></div><div id="hkCertMount"></div>`;
    window.HakimCert?.mount($('hkCertMount'), {
      world: 'سفر مهربانی', program: 'همراه کتاب هدیه‌های آسمان پنجم',
      subtitle: n === 17 ? 'همسفر مهربانی — هدیه‌های آسمان پایهٔ پنجم' : 'پیشرفت در سفر مهربانی — هدیه‌های آسمان پایهٔ پنجم',
      name: profile.name, number: 'HK-MH-' + fa(n) + '-' + fa(stars), accent: '#117a65', accent2: '#d4a017',
      course: 'سفر تعاملی «سفر مهربانی» (کتاب هدیه‌های آسمان پنجم)',
      achievement: n === 17 ? 'هر هفده ایستگاه کتاب را با قصه، انتخاب مهربانانه، کارگاه، تدبّر و کار خانوادگی به پایان رسانده' : fa(n) + ' ایستگاه از ۱۷ ایستگاه کتاب را به پایان رسانده',
      stats: [{ icon: '🎁', value: fa(n) + ' / ۱۷', label: 'سوغاتی' }, { icon: '⭐', value: fa(stars) + ' / ۵۱', label: 'ستاره' }, { icon: '💗', value: fa(kindCount()), label: 'انتخاب مهربانانه' }, { icon: '🏡', value: fa(D.stops.filter((s) => P(s).fam).length), label: 'کار خانوادگی' }],
      skillsTitle: 'کارنامهٔ ایستگاه‌ها',
      skills: D.stops.map((s) => ({ title: 'ایستگاه ' + fa(s.n) + ': ' + s.title, sub: area(s).name + (stopDone(s) ? ' — ' + '★'.repeat(profile.done['L' + s.n].stars) : ''), done: stopDone(s) })),
      quote: n === 17 ? 'قرآن، یک دسته گل از آسمان است؛ عطرش را با رفتار زیبایت به دیگران هدیه بده.' : 'هر ایستگاه که تمام کنی، سوغاتی‌اش این‌جا ثبت می‌شود.',
      seal: { label: 'سفر مهربانی', sub: n === 17 ? 'مهر همسفر مهربانی' : 'مهر پیشرفت' }
    });
    $('certBack').onclick = renderHome;
    $('btnPrintCert').onclick = () => (window.HakimCert ? window.HakimCert.print() : window.print());
    main.focus({ preventScroll: true });
  }

  /* ───────── نوار ابزار ───────── */
  $('homeNavBtn').onclick = renderHome;
  $('bagNavBtn').onclick = renderBag;
  $('certNavBtn').onclick = renderCertificate;
  const sb = $('soundBtn');
  const paintSound = () => { sb.textContent = profile.sound ? '🔊 صدا: روشن' : '🔇 صدا: خاموش'; sb.setAttribute('aria-pressed', String(!!profile.sound)); };
  sb.onclick = () => { profile.sound = !profile.sound; paintSound(); save(); tone('tick'); };
  paintSound();
  $('helpBtn').onclick = () => $('helpDialog').showModal();
  $('closeHelpBtn').onclick = () => $('helpDialog').close();
  hud();
  HC()?.mount({ gameId: GAME_ID, music: 'audio/suno/bed-play.mp3', name: profile.name, intro: 'سلام همسفر! من حکیمم. با ون مهربانی هفده ایستگاه کتاب هدیه‌های آسمان را می‌گردیم؛ قصه می‌بینیم، انتخاب می‌کنیم، دست به کار می‌شویم و سوغاتی جمع می‌کنیم.' });
  renderHome();

  window.MehrApp = { getState: () => profile, openStop, renderHome, renderBag, renderCertificate, starsOf, progressOf };
})();
