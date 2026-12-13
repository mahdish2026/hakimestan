/* عددستان — ابزارهای تعاملی (بدون وابستگی)
   ابزارهای تمرین:  pv (جدول ارزش مکانی) · shift (ماشین ×۱۰) · axis (محور) · cards (کارت‌های رقم) · cut (قیچی تقریب)
   نمایش‌های درسنامه: hex (بازی مهره‌ها) · addcol · zeros · cubes · classes · bigaxis · bar
   AdadKit.mount(el, type, cfg, onChange) ← { value(), destroy() } */
(function (root) {
  'use strict';

  const FA = '۰۱۲۳۴۵۶۷۸۹';
  const fa = (v) => String(v ?? '').replace(/\d/g, (d) => FA[d]);
  const fmt = (n) => fa(Math.round(Number(n) || 0).toLocaleString('en-US').replace(/,/g, '٬'));
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const reduce = () => root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ───── عدد به حروف فارسی (تا صدها میلیارد) ───── */
  const ONES = ['', 'یک', 'دو', 'سه', 'چهار', 'پنج', 'شش', 'هفت', 'هشت', 'نه'];
  const TEENS = ['ده', 'یازده', 'دوازده', 'سیزده', 'چهارده', 'پانزده', 'شانزده', 'هفده', 'هجده', 'نوزده'];
  const TENS = ['', '', 'بیست', 'سی', 'چهل', 'پنجاه', 'شصت', 'هفتاد', 'هشتاد', 'نود'];
  const HUNDS = ['', 'صد', 'دویست', 'سیصد', 'چهارصد', 'پانصد', 'ششصد', 'هفتصد', 'هشتصد', 'نهصد'];
  const CLASS = ['', 'هزار', 'میلیون', 'میلیارد'];
  function three(n) {
    const out = [];
    const h = Math.floor(n / 100), r = n % 100;
    if (h) out.push(HUNDS[h]);
    if (r >= 10 && r < 20) out.push(TEENS[r - 10]);
    else {
      if (Math.floor(r / 10)) out.push(TENS[Math.floor(r / 10)]);
      if (r % 10) out.push(ONES[r % 10]);
    }
    return out.join(' و ');
  }
  function words(n) {
    n = Math.floor(Math.abs(Number(n) || 0));
    if (n === 0) return 'صفر';
    const parts = [];
    let c = 0;
    while (n > 0 && c < CLASS.length) {
      const g = n % 1000;
      if (g) parts.unshift(three(g) + (CLASS[c] ? ' ' + CLASS[c] : ''));
      n = Math.floor(n / 1000);
      c++;
    }
    return parts.join(' و ');
  }

  /* ───── جدول ارزش مکانی ───── */
  const LETTER = ['ی', 'د', 'ص'];
  const PLACE = ['یکان', 'دهگان', 'صدگان', 'یکانِ هزار', 'دهگانِ هزار', 'صدگانِ هزار', 'یکانِ میلیون', 'دهگانِ میلیون', 'صدگانِ میلیون', 'یکانِ میلیارد', 'دهگانِ میلیارد', 'صدگانِ میلیارد'];
  const PLACE_VALUE = ['یک', 'ده', 'صد', 'هزار', 'ده‌هزار', 'صدهزار', 'یک میلیون', 'ده میلیون', 'صد میلیون', 'یک میلیارد', 'ده میلیارد', 'صد میلیارد'];
  const CLASS_NAME = ['یکان', 'هزار', 'میلیون', 'میلیارد'];
  const digitsOf = (n, cols) => { const d = []; let v = Math.floor(n); for (let i = 0; i < cols; i++) { d.push(v % 10); v = Math.floor(v / 10); } return d; };
  const valueOf = (d) => d.reduce((s, x, i) => s + x * Math.pow(10, i), 0);
  const lead = (d) => { let k = d.length - 1; while (k > 0 && d[k] === 0) k--; return k; };

  /* cells(i) → محتوای خانهٔ ستون i ؛ ستون ۰ (یکان) سمت راست می‌نشیند */
  function pvTable(cols, cells, opts) {
    opts = opts || {};
    const classes = Math.ceil(cols / 3);
    let head = '';
    for (let c = 0; c < classes; c++) {
      const span = Math.min(3, cols - c * 3);
      head += `<div class="ak-cls ak-cls-${c}" style="grid-column:span ${span}">${CLASS_NAME[c]}</div>`;
    }
    let letters = '', row = '';
    for (let i = 0; i < cols; i++) {
      letters += `<div class="ak-let ak-c${Math.floor(i / 3)}" title="${PLACE[i]}">${LETTER[i % 3]}</div>`;
      row += `<div class="ak-cell ak-c${Math.floor(i / 3)} ${opts.cellClass ? opts.cellClass(i) : ''}" data-col="${i}">${cells(i)}</div>`;
    }
    return `<div class="ak-pv" style="--cols:${cols}" role="group" aria-label="${esc(opts.label || 'جدول ارزش مکانی')}">
      <div class="ak-pv-row ak-pv-head">${head}</div>
      <div class="ak-pv-row">${letters}</div>
      <div class="ak-pv-row ak-pv-digits">${row}</div>
    </div>`;
  }
  const readout = (n, extra) => `<div class="ak-readout"><b class="ak-num" dir="ltr">${fmt(n)}</b><span class="ak-words">${esc(words(n))}</span>${extra || ''}</div>`;

  /* ───────────── ابزارها ───────────── */
  const W = {};

  /* pv: جدول ارزش مکانیِ قابل ساختن */
  W.pv = function (el, cfg, emit) {
    const cols = cfg.cols || 7;
    let d = digitsOf(cfg.start || 0, cols);
    function draw(flash) {
      el.innerHTML = pvTable(cols, (i) => `
        <button type="button" class="ak-step" data-up="${i}" aria-label="افزایش ${PLACE[i]}">▲</button>
        <button type="button" class="ak-digit${flash === i ? ' ak-pop' : ''}" data-up="${i}" aria-label="${PLACE[i]}: ${fa(d[i])}">${fa(d[i])}</button>
        <button type="button" class="ak-step" data-down="${i}" aria-label="کاهش ${PLACE[i]}">▼</button>`, { label: 'جدول ارزش مکانی برای ساختن عدد', cellClass: (i) => (d[i] ? 'ak-on' : '') }) +
        readout(valueOf(d)) +
        `<div class="ak-tools"><button type="button" class="btn-soft" data-clear>↺ پاک کردن جدول</button></div>`;
      el.querySelectorAll('[data-up]').forEach((b) => (b.onclick = () => { const i = +b.dataset.up; d[i] = (d[i] + 1) % 10; draw(i); emit(); }));
      el.querySelectorAll('[data-down]').forEach((b) => (b.onclick = () => { const i = +b.dataset.down; d[i] = (d[i] + 9) % 10; draw(i); emit(); }));
      el.querySelector('[data-clear]').onclick = () => { d = d.map(() => 0); draw(); emit(); };
    }
    draw();
    return { value: () => valueOf(d), lock() { el.querySelectorAll('button').forEach((b) => (b.disabled = true)); } };
  };

  /* shift: ماشین ×۱۰ و ÷۱۰ */
  W.shift = function (el, cfg, emit) {
    const cols = cfg.cols || 10;
    const start = cfg.start || 25;
    let v = start, moves = 0, last = '', msg = '';
    function draw() {
      const d = digitsOf(v, cols), top = lead(d);
      el.innerHTML = pvTable(cols, (i) => i > top ? '<span class="ak-blank"></span>' : `<span class="ak-dg ${last ? 'ak-from-' + last : ''}" style="--i:${i}">${fa(d[i])}</span>`, { label: 'جدول ارزش مکانی ماشین ضرب', cellClass: (i) => (i <= top ? 'ak-on' : '') }) +
        (cfg.readout === false ? '' : readout(v)) +
        `<div class="ak-tools">
          <button type="button" class="btn-primary" data-x>✖️ × ۱۰ (یک خانه به چپ)</button>
          <button type="button" class="btn-gold" data-d>➗ ÷ ۱۰ (یک خانه به راست)</button>
          <button type="button" class="btn-soft" data-r>↺ شروع از ${fmt(start)}</button>
        </div>
        <p class="ak-note" role="status">${msg || (moves ? `تا اینجا ${fa(Math.abs(moves))} بار ${moves > 0 ? '× ۱۰' : '÷ ۱۰'} زده‌ای؛ یعنی ${moves > 0 ? '× ' : '÷ '}${fmt(Math.pow(10, Math.abs(moves)))}.` : 'دکمهٔ × ۱۰ یا ÷ ۱۰ را بزن و حرکت رقم‌ها را ببین.')}</p>`;
      el.querySelector('[data-x]').onclick = () => {
        if (v * 10 >= Math.pow(10, cols)) { msg = 'جدول پر شد! از این بزرگ‌تر در جدول جا نمی‌شود.'; last = ''; draw(); return; }
        v *= 10; moves++; last = 'r'; msg = ''; draw(); emit();
      };
      el.querySelector('[data-d]').onclick = () => {
        if (v % 10 !== 0) { msg = 'رقم یکان صفر نیست؛ در این درس فقط عددهایی را بر ۱۰ تقسیم می‌کنیم که به صفر ختم می‌شوند.'; last = ''; draw(); return; }
        v /= 10; moves--; last = 'l'; msg = ''; draw(); emit();
      };
      el.querySelector('[data-r]').onclick = () => { v = start; moves = 0; last = ''; msg = ''; draw(); emit(); };
    }
    draw();
    return { value: () => v, lock() { el.querySelectorAll('button').forEach((b) => (b.disabled = true)); } };
  };

  /* axis: محور با نشانگرِ کشیدنی */
  function axisLabel(v, unit) {
    if (unit === 'million') return fa(v / 1e6) + ' میلیون';
    if (unit === 'billion') return fa(v / 1e9) + ' میلیارد';
    return fmt(v);
  }
  W.axis = function (el, cfg, emit) {
    const min = cfg.min || 0, step = cfg.step || 1, n = cfg.n || 10, snap = cfg.snap || step;
    const max = min + step * n;
    const X0 = 40, X1 = 600;
    const labels = cfg.labels || [0, 1];
    let v = cfg.startAt != null ? cfg.startAt : min;
    let shown = cfg.readout === true, locked = false;
    const xOf = (val) => X0 + ((val - min) / (max - min)) * (X1 - X0);
    const clampSnap = (val) => Math.max(min, Math.min(max, min + Math.round((val - min) / snap) * snap));
    const valText = () => (cfg.unit ? axisLabel(v, cfg.unit) + ' = ' + fmt(v) : fmt(v));
    let ticks = '';
    for (let i = 0; i <= n; i++) {
      const x = xOf(min + i * step);
      ticks += `<line x1="${x}" y1="58" x2="${x}" y2="80" class="ak-tick"/>`;
      if (labels.includes(i)) ticks += `<text x="${x}" y="${cfg.unit && labels.indexOf(i) % 2 ? 120 : 102}" text-anchor="middle" class="ak-tlab">${esc(axisLabel(min + i * step, cfg.unit))}</text>`;
      if (snap < step && i < n) for (let s2 = snap; s2 < step - 1e-9; s2 += snap) { const xm = xOf(min + i * step + s2); ticks += `<line x1="${xm}" y1="63" x2="${xm}" y2="75" class="ak-tick-m"/>`; }
    }
    el.innerHTML = `<div class="ak-axis-wrap"><svg viewBox="0 0 640 130" class="ak-axis" dir="ltr" role="slider" tabindex="0" aria-label="نشانگر محور؛ با کشیدن یا کلیدهای جهت جابه‌جا کن" aria-valuemin="${min}" aria-valuemax="${max}">
        <line x1="${X0 - 18}" y1="69" x2="${X1 + 26}" y2="69" class="ak-axis-line"/>
        <path d="M${X1 + 26} 69 l-11 -7 v14 z" class="ak-axis-arrow"/>
        ${ticks}
        <g class="ak-pointer"><path d="M0 52 L-11 30 H11 Z"/><line x1="0" y1="52" x2="0" y2="86"/></g>
        <text y="22" text-anchor="middle" class="ak-pval"></text>
        <rect x="0" y="0" width="640" height="130" fill="transparent" class="ak-hit"/>
      </svg></div>
      <div class="ak-tools">
        <button type="button" class="btn-soft" data-l aria-label="یک گام به چپ">◀ کمتر</button>
        <button type="button" class="btn-soft" data-g aria-label="یک گام به راست">بیشتر ▶</button>
        ${cfg.readout === 'toggle' ? '<button type="button" class="btn-gold" data-show></button>' : ''}
      </div>`;
    const svg = el.querySelector('svg'), ptr = svg.querySelector('.ak-pointer'), pval = svg.querySelector('.ak-pval'), sh = el.querySelector('[data-show]');
    function paint() {
      const px = xOf(v);
      ptr.setAttribute('transform', `translate(${px.toFixed(1)} 0)`);
      pval.setAttribute('x', String(Math.max(80, Math.min(560, px))));
      pval.textContent = shown ? valText() : '';
      svg.setAttribute('aria-valuenow', String(v));
      svg.setAttribute('aria-valuetext', shown ? valText() : 'نشانگر روی محور');
      if (sh) sh.textContent = shown ? '🙈 پنهان کردن عدد' : '👁️ نشانم بده چه عددی است';
    }
    function set(val) { if (locked) return; const nv = clampSnap(val); if (nv !== v) { v = nv; paint(); emit(); } }
    const fromEvent = (e) => { const r = svg.getBoundingClientRect(); return min + ((((e.clientX - r.left) / r.width) * 640 - X0) / (X1 - X0)) * (max - min); };
    let drag = false;
    svg.addEventListener('pointerdown', (e) => { if (locked) return; drag = true; try { svg.setPointerCapture(e.pointerId); } catch (_) {} set(fromEvent(e)); });
    svg.addEventListener('pointermove', (e) => { if (drag) set(fromEvent(e)); });
    svg.addEventListener('pointerup', () => { drag = false; });
    svg.addEventListener('pointercancel', () => { drag = false; });
    svg.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { e.preventDefault(); set(v + snap); }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); set(v - snap); }
    });
    el.querySelector('[data-l]').onclick = () => set(v - snap);
    el.querySelector('[data-g]').onclick = () => set(v + snap);
    if (sh) sh.onclick = () => { shown = !shown; paint(); };
    paint();
    return { value: () => v, reveal() { shown = true; paint(); }, lock() { locked = true; el.querySelectorAll('button').forEach((x) => (x.disabled = true)); svg.classList.add('ak-locked'); } };
  };

  /* cards: کارت‌های رقم برای ساختن دو عدد دورقمی */
  W.cards = function (el, cfg, emit) {
    const digits = cfg.digits || [1, 4, 7, 9];
    let slots = [null, null, null, null]; // [دهگان اول، یکان اول، دهگان دوم، یکان دوم] — مقدار = اندیس کارت
    const num = (a, b) => (slots[a] == null || slots[b] == null ? null : digits[slots[a]] * 10 + digits[slots[b]]);
    const product = () => { const A = num(0, 1), B = num(2, 3); return A == null || B == null ? null : A * B; };
    function slot(i, label) {
      const has = slots[i] != null;
      return `<button type="button" class="ak-slot${has ? ' full' : ''}" data-slot="${i}" aria-label="${label}${has ? ': ' + fa(digits[slots[i]]) + ' (برای برداشتن بزن)' : ' خالی'}">${has ? fa(digits[slots[i]]) : '?'}</button>`;
    }
    function draw() {
      const used = new Set(slots.filter((x) => x != null));
      const A = num(0, 1), B = num(2, 3), P = product();
      el.innerHTML = `<div class="ak-cards" role="group" aria-label="کارت‌های رقم">${digits.map((dg, i) => `<button type="button" class="ak-card" data-card="${i}" ${used.has(i) ? 'disabled' : ''} aria-label="کارت ${fa(dg)}">${fa(dg)}</button>`).join('')}</div>
        <div class="ak-mult" dir="ltr">
          <span class="ak-pair">${slot(0, 'دهگان عدد اول')}${slot(1, 'یکان عدد اول')}</span>
          <b>×</b>
          <span class="ak-pair">${slot(2, 'دهگان عدد دوم')}${slot(3, 'یکان عدد دوم')}</span>
          <b>=</b>
          <output class="ak-prod">${P == null ? '…' : fmt(P)}</output>
        </div>
        <p class="ak-note" role="status">${P == null ? 'روی کارت‌ها بزن تا به ترتیب در خانه‌ها بنشینند؛ برای برداشتن کارت، روی خانه‌اش بزن.' : `${fa(A)} × ${fa(B)} = ${fmt(P)} — می‌توانی جای کارت‌ها را عوض کنی و حاصل‌ها را مقایسه کنی.`}</p>`;
      el.querySelectorAll('[data-card]').forEach((b) => (b.onclick = () => { const k = slots.indexOf(null); if (k < 0) return; slots[k] = +b.dataset.card; draw(); emit(); }));
      el.querySelectorAll('[data-slot]').forEach((b) => (b.onclick = () => { slots[+b.dataset.slot] = null; draw(); emit(); }));
    }
    draw();
    return { value: product, lock() { el.querySelectorAll('button').forEach((b) => (b.disabled = true)); } };
  };

  /* cut: قیچی تقریب با حذف رقم‌ها */
  W.cut = function (el, cfg, emit) {
    const orig = cfg.number || 78420000;
    const cols = Math.max(3, Math.ceil(String(orig).length / 3) * 3);
    let at = -1;
    const cur = () => (at < 0 ? orig : Math.floor(orig / Math.pow(10, at)) * Math.pow(10, at));
    function draw() {
      const d = digitsOf(cur(), cols), od = digitsOf(orig, cols), top = lead(od);
      el.innerHTML = `<div class="ak-scis" style="--cols:${cols}" dir="rtl">${Array.from({ length: cols }, (_, i) => i > top || i === 0 ? '<span></span>' : `<button type="button" class="ak-scis-btn${at === i ? ' on' : ''}" data-cut="${i}" aria-label="تقریب ${PLACE_VALUE[i]}" title="تقریب ${PLACE_VALUE[i]}">✂️</button>`).join('')}</div>` +
        pvTable(cols, (i) => i > top ? '<span class="ak-blank"></span>' : `<span class="ak-dg${at > i ? ' ak-zeroed' : ''}">${fa(d[i])}</span>`, { label: 'جدول عدد برای تقریب', cellClass: (i) => (i <= top ? (at > i ? 'ak-cutcell' : 'ak-on') : '') }) +
        readout(cur(), at > 0 ? `<span class="ak-badge">✂️ تقریب ${PLACE_VALUE[at]}</span>` : '') +
        `<div class="ak-tools"><button type="button" class="btn-soft" data-undo>↺ برگرداندن عدد اصلی</button></div>`;
      el.querySelectorAll('[data-cut]').forEach((b) => (b.onclick = () => { at = +b.dataset.cut; draw(); emit(); }));
      el.querySelector('[data-undo]').onclick = () => { at = -1; draw(); emit(); };
    }
    draw();
    return { value: cur, lock() { el.querySelectorAll('button').forEach((b) => (b.disabled = true)); } };
  };

  /* ───────────── نمایش‌های درسنامه ───────────── */

  /* hex: بازی دو نفرهٔ صفحهٔ ۱۲ — ۸ مهره روی صفحهٔ شش‌ضلعی */
  W.hex = function (el, cfg, emit) {
    /* چیدمان دقیق کتاب (رأس بالا؛ از بالا-راست ساعت‌گرد): حلقهٔ داخلی ۱۰/۱۰۰/۱۰۰۰ و حلقهٔ بیرونی ۱ میلیون/۱۰۰ هزار/۱۰ هزار، هر کدام دو بار */
    const INNER = [10, 100, 1000, 10, 100, 1000];
    const OUTER = [1000000, 100000, 10000, 1000000, 100000, 10000];
    /* مهرهٔ بیرون‌افتاده = «۱» (قانون کتاب)؛ جای نمایشش گوشه‌های بیرون شش‌ضلعی است */
    const OUTSIDE = [[22, 26], [278, 26], [22, 274], [278, 274], [34, 150], [266, 150]];
    const MAX = 8;
    let drops = [];
    const C = 150;
    const P = (r, a) => [C + r * Math.cos(a), C + r * Math.sin(a)];
    const ang = (k) => (Math.PI / 3) * k - Math.PI / 2;
    const poly = (pts) => pts.map((p) => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ');
    function regions() {
      const R0 = 36, R1 = 88, R2 = 140, out = [];
      out.push({ v: 1, pts: [0, 1, 2, 3, 4, 5].map((k) => P(R0, ang(k))), c: P(0, 0), rot: 0, ring: 0 });
      for (let k = 0; k < 6; k++) {
        /* مرکز هر خانه روی «سهم» (apothem) است، نه شعاع رأس؛ وگرنه برچسب‌ها به لبه می‌چسبند */
        const a = ang(k + 0.5), COS30 = Math.cos(Math.PI / 6);
        /* زاویهٔ متن در امتداد حلقه، همیشه در بازهٔ [−۹۰، ۹۰) تا هیچ برچسبی وارونه نشود */
        const rot = ((((a * 180) / Math.PI + 90 + 90) % 180) + 180) % 180 - 90;
        out.push({ v: INNER[k], pts: [P(R0, ang(k)), P(R0, ang(k + 1)), P(R1, ang(k + 1)), P(R1, ang(k))], c: P(((R0 + R1) / 2) * COS30, a), a, rot, ring: 1 });
        out.push({ v: OUTER[k], pts: [P(R1, ang(k)), P(R1, ang(k + 1)), P(R2, ang(k + 1)), P(R2, ang(k))], c: P(((R1 + R2) / 2) * COS30, a), a, rot, ring: 2 });
      }
      return out;
    }
    const REG = regions();
    /* جای مهره: کنار برچسب در امتداد حلقه (هرگز روی متن)؛ مهره‌های بعدیِ همان خانه در ردیف‌های بالا/پایین می‌نشینند */
    function spot(r, n) {
      const side = n % 2 ? -1 : 1, layer = Math.floor(n / 2) % 4;
      if (r.ring === 0) { const t = Math.PI / 2 + n * 1.26; return { x: r.c[0] + (n ? 16 * Math.cos(t) : 0), y: r.c[1] + (n ? 16 * Math.sin(t) : 17) }; }
      const tang = (r.ring === 2 ? 34 : 21) + (layer ? 8 : 0) + (layer === 3 ? 6 : 0), rad = [0, 15, -15, 0][layer];
      const ux = Math.cos(r.a), uy = Math.sin(r.a); /* شعاعی */
      const vx = -uy, vy = ux; /* مماسی */
      return { x: r.c[0] + vx * tang * side + ux * rad, y: r.c[1] + vy * tang * side + uy * rad };
    }
    const hexLabel = (v) => (v >= 1e6 ? '۱ میلیون' : v >= 1e4 ? fa(v / 1000) + ' هزار' : fmt(v));
    const counts = () => { const d = [0, 0, 0, 0, 0, 0, 0]; drops.forEach((x) => { d[Math.round(Math.log10(x.v))]++; }); return d; };
    function draw(fresh) {
      const d = counts();
      const total = d.reduce((s, x, i) => s + x * Math.pow(10, i), 0);
      el.innerHTML = `<div class="ak-hex-wrap">
        <svg viewBox="0 0 300 300" class="ak-hex" role="group" aria-label="صفحهٔ بازی مهره‌ها؛ روی هر خانه بزن تا یک مهره بیفتد">
          <polygon points="${poly([0, 1, 2, 3, 4, 5].map((k) => P(146, ang(k))))}" class="ak-hex-frame"/>
          ${REG.map((r, i) => `<g class="ak-hex-cell ak-hv${Math.round(Math.log10(r.v))}" data-reg="${i}" role="button" tabindex="0" aria-label="انداختن مهره روی ${fmt(r.v)}"><polygon points="${poly(r.pts)}"/><text x="${r.c[0].toFixed(1)}" y="${(r.c[1] + 4).toFixed(1)}" text-anchor="middle" transform="rotate(${r.rot.toFixed(0)} ${r.c[0].toFixed(1)} ${r.c[1].toFixed(1)})">${hexLabel(r.v)}</text></g>`).join('')}
          ${drops.map((x, i) => `<circle cx="${x.x.toFixed(1)}" cy="${x.y.toFixed(1)}" r="7.5" class="ak-chip${x.out ? ' ak-chip-out' : ''}${fresh && i >= fresh ? ' ak-drop' : ''}" style="--dl:${fresh && i >= fresh ? (i - fresh) * 0.12 : 0}s"/>`).join('')}
        </svg>
        <div class="ak-hex-side">
          <p class="ak-note"><b>مهره‌ها: ${fa(drops.length)} از ${fa(MAX)}</b>${drops.some((x) => x.out) ? ' — مهرهٔ بیرون‌افتاده «۱» حساب شد.' : ''}</p>
          ${pvTable(7, (i) => `<span class="ak-dg">${fa(d[i])}</span>`, { label: 'جدول ارزش مکانی بازی مهره‌ها', cellClass: (i) => (d[i] ? 'ak-on' : '') })}
          ${readout(total)}
          <div class="ak-tools">
            <button type="button" class="btn-gold" data-throw ${drops.length >= MAX ? 'disabled' : ''}>🎲 بینداز!</button>
            <button type="button" class="btn-soft" data-sample>📘 نمونهٔ کتاب</button>
            <button type="button" class="btn-soft" data-reset>↺ دوباره</button>
          </div>
        </div>
      </div>`;
      const dropAt = (i) => {
        if (drops.length >= MAX) return;
        const r = REG[i];
        const before = drops.length;
        drops.push(Object.assign({ v: r.v }, spot(r, drops.filter((x) => x.v === r.v).length)));
        draw(before); emit();
      };
      el.querySelectorAll('[data-reg]').forEach((g) => {
        g.onclick = () => dropAt(+g.dataset.reg);
        g.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); dropAt(+g.dataset.reg); } };
      });
      el.querySelector('[data-throw]').onclick = () => {
        const before = drops.length;
        while (drops.length < MAX) {
          if (Math.random() < 0.1) { const o = OUTSIDE[drops.length % OUTSIDE.length]; drops.push({ v: 1, out: true, x: o[0], y: o[1] }); continue; }
          const r = REG[Math.floor(Math.random() * REG.length)]; drops.push(Object.assign({ v: r.v }, spot(r, drops.filter((x) => x.v === r.v).length)));
        }
        draw(before); emit();
      };
      el.querySelector('[data-sample]').onclick = () => {
        const want = [1000000, 100000, 100000, 100000, 10000, 10000, 10, 1];
        drops = [];
        want.forEach((v) => { const r = REG.filter((x) => x.v === v)[0]; drops.push(Object.assign({ v }, spot(r, drops.filter((x) => x.v === v).length))); });
        draw(0); emit();
      };
      el.querySelector('[data-reset]').onclick = () => { drops = []; draw(); emit(); };
    }
    draw();
    return { value: () => counts().reduce((s, x, i) => s + x * Math.pow(10, i), 0) };
  };

  /* addcol: جمع و تفریق ذهنی در جدول */
  W.addcol = function (el, cfg, emit) {
    const OPS = [[300, '+ ۳۰۰'], [400, '+ ۴۰۰'], [-1, '− ۱'], [-600, '− ۶۰۰'], [20, '+ ۲۰'], [-100, '− ۱۰۰']];
    let v = 527, hist = ['۵۲۷'], changed = [], detail = '', example = 'carry', step = 0;
    const examples = {
      carry: [
        { number: 927, cols: [], text: 'مسئله: ۹۲۷ + ۴۰۰. چهارصد یعنی ۴ دستهٔ صدتایی؛ ابتدا به ستون صدگان نگاه کن.' },
        { number: 927, cols: [2], text: 'در صدگان، ۹ صدتایی داریم. با ۴ صدتایی دیگر می‌شود ۱۳ صدتایی؛ ۱۳ صدتایی یعنی ۱ هزار و ۳ صدتایی.' },
        { number: 1327, cols: [2, 3], text: '۳ را در صدگان می‌گذاریم و ۱ هزار به هزارگان می‌بریم. دهگان و یکان همان ۲ و ۷ می‌مانند؛ پاسخ ۱٬۳۲۷ است.' }
      ],
      borrow: [
        { number: 1000, cols: [], text: 'مسئله: ۱٬۰۰۰ − ۱. در ستون یکان صفر داریم؛ چطور یک واحد کم کنیم؟' },
        { number: 1000, cols: [0, 1, 2, 3], text: 'یک هزار را به ۱۰ صدتایی تبدیل کن؛ یک صدتایی را به ۱۰ ده‌تایی و سپس یک ده‌تایی را به ۱۰ یکی تبدیل کن. حالا ۹ صدتایی، ۹ ده‌تایی و ۱۰ یکی داریم.' },
        { number: 999, cols: [0, 1, 2, 3], text: 'از ۱۰ یکی، ۱ یکی کم می‌کنیم؛ ۹ یکی می‌ماند. همراه ۹ ده‌تایی و ۹ صدتایی، پاسخ ۹۹۹ است.' }
      ]
    };
    function draw() {
      const d = digitsOf(v, 4), ex = examples[example][step], ed = digitsOf(ex.number, 4);
      el.innerHTML = pvTable(4, (i) => `<span class="ak-dg${changed.includes(i) ? ' ak-pop' : ''}">${i > lead(d) && !changed.includes(i) ? '' : fa(d[i])}</span>`, { label: 'جدول جمع و تفریق ذهنی', cellClass: (i) => (changed.includes(i) ? 'ak-hi' : i <= lead(d) ? 'ak-on' : '') }) +
        `<div class="ak-readout"><b class="ak-num" dir="ltr">${fmt(v)}</b><span class="ak-words">${esc(hist.join(' '))}</span></div>
        <div class="ak-tools">${OPS.map(([k, l]) => `<button type="button" class="${k > 0 ? 'btn-primary' : 'btn-gold'}" data-op="${k}" ${v + k < 0 || v + k > 9999 ? 'disabled' : ''}>${l}</button>`).join('')}<button type="button" class="btn-soft" data-r>↺ ۵۲۷</button></div>
        <p class="ak-note" role="status">${esc(detail || 'یک دکمه را بزن و تغییر رقم‌ها را تماشا کن.')}</p>
        <section class="ak-guided" aria-label="نمونه‌های مرحله‌ای حمل و قرض">
          <h3>با هم مرحله‌به‌مرحله حل کنیم</h3>
          <div class="ak-tools"><button type="button" class="${example === 'carry' ? 'btn-primary' : 'btn-soft'}" data-example="carry" aria-pressed="${example === 'carry'}">نمونهٔ حمل</button><button type="button" class="${example === 'borrow' ? 'btn-primary' : 'btn-soft'}" data-example="borrow" aria-pressed="${example === 'borrow'}">نمونهٔ قرض</button></div>
          ${pvTable(4, (i) => `<span class="ak-dg${ex.cols.includes(i) ? ' ak-pop' : ''}">${i > lead(ed) && !ex.cols.includes(i) ? '' : fa(ed[i])}</span>`, { label: 'جدول نمونهٔ مرحله‌ای', cellClass: (i) => ex.cols.includes(i) ? 'ak-hi' : i <= lead(ed) ? 'ak-on' : '' })}
          ${example === 'borrow' && step === 1 ? `<div class="ak-regroup" aria-label="بازگروه‌بندی یک هزار"><span class="ak-pop">۹ صدتایی</span><span>+</span><span class="ak-pop">۹ ده‌تایی</span><span>+</span><span class="ak-pop">۱۰ یکی</span><span>=</span><span>۱٬۰۰۰</span></div>` : ''}
          ${example === 'carry' && step === 1 ? `<div class="ak-regroup" aria-label="تبدیل سیزده صدتایی"><span class="ak-pop">۱۳ صدتایی</span><span>=</span><span class="ak-pop">۱ هزارتایی</span><span>+</span><span class="ak-pop">۳ صدتایی</span></div>` : ''}
          <p class="ak-explain" role="status"><b>گام ${fa(step + 1)} از ۳:</b> ${esc(ex.text)}</p>
          <div class="ak-tools"><button type="button" class="btn-soft" data-prev ${step === 0 ? 'disabled' : ''}>گام قبل</button><button type="button" class="btn-primary" data-next ${step === 2 ? 'disabled' : ''}>گام بعد ←</button></div>
        </section>`;
      el.querySelectorAll('[data-op]').forEach((b) => (b.onclick = () => {
        const k = +b.dataset.op;
        const a = digitsOf(v, 4), nv = v + k, bb = digitsOf(nv, 4);
        changed = bb.map((x, i) => (x !== a[i] ? i : -1)).filter((i) => i >= 0);
        const changes = changed.map(i => `${PLACE[i]} از ${fa(a[i])} به ${fa(bb[i])}`).join('، ');
        detail = `${fmt(v)} ${k > 0 ? '+' : '−'} ${fmt(Math.abs(k))} = ${fmt(nv)}. ${changes} تغییر کرد.` + (changed.length > 1 ? (k > 0 ? ' به علت حمل، بیش از یک ستون تغییر کرد.' : ' به علت قرض، بیش از یک ستون تغییر کرد.') : ' فقط همین ستون تغییر کرد.');
        hist.push((k > 0 ? '+ ' : '− ') + fa(Math.abs(k)), '= ' + fmt(nv));
        if (hist.length > 7) hist = hist.slice(-7);
        v = nv; draw(); emit();
      }));
      el.querySelector('[data-r]').onclick = () => { v = 527; hist = ['۵۲۷']; changed = []; detail = ''; draw(); emit(); };
      el.querySelectorAll('[data-example]').forEach(b => b.onclick = () => { example = b.dataset.example; step = 0; draw(); });
      el.querySelector('[data-prev]').onclick = () => { if (step > 0) { step--; draw(); } };
      el.querySelector('[data-next]').onclick = () => { if (step < 2) { step++; draw(); } };
    }
    draw();
    return { value: () => v };
  };

  /* zeros: ۸۰۰ مهره در ۲۰ دسته (صفحهٔ ۱۵) */
  W.zeros = function (el, cfg, emit) {
    const STEPS = [
      { groups: 1, each: 800, text: '۸۰۰ مهره داریم و می‌خواهیم آنها را به ۲۰ دستهٔ مساوی تقسیم کنیم.' },
      { groups: 10, each: 80, text: 'گام ۱: اول ۸۰۰ را به ۱۰ دسته تقسیم می‌کنیم: ۸۰۰ ÷ ۱۰ = ۸۰ مهره در هر دسته (یک صفر کنار رفت).' },
      { groups: 20, each: 40, text: 'گام ۲: حالا هر دسته را نصف می‌کنیم: ۸۰ ÷ ۲ = ۴۰. پس ۸۰۰ ÷ ۲۰ = ۴۰ ؛ یعنی ۲۰ دستهٔ ۴۰تایی!' }
    ];
    let s = 0;
    function draw() {
      const st = STEPS[s];
      const dots = Math.min(st.each / 10, 80);
      const box = (k) => `<div class="ak-bag${s === 2 && k % 2 ? ' ak-half' : ''}" style="--dl:${(k * 0.03).toFixed(2)}s"><div class="ak-beads">${'<i></i>'.repeat(dots)}</div><b>${fa(st.each)}</b></div>`;
      el.innerHTML = `<div class="ak-bags ak-bags-${st.groups}">${Array.from({ length: st.groups }, (_, k) => box(k)).join('')}</div>
        <p class="ak-note"><small>(هر نقطه = ۱۰ مهره)</small></p>
        <div class="ak-explain" role="status">${esc(st.text)}</div>
        <div class="ak-tools"><button type="button" class="btn-primary" data-n ${s === 2 ? 'disabled' : ''}>گام بعد ←</button><button type="button" class="btn-soft" data-r>↺ از اول</button></div>`;
      el.querySelector('[data-n]').onclick = () => { if (s < 2) { s++; draw(); emit(); } };
      el.querySelector('[data-r]').onclick = () => { s = 0; draw(); emit(); };
    }
    draw();
    return { value: () => s };
  };

  /* cubes: از یک مکعب تا یک میلیارد (صفحهٔ ۱۸) */
  W.cubes = function (el, cfg, emit) {
    let k = 0;
    const COLORS = [['#ffd56b', '#e6a417', '#b97a07'], ['#7fd6ff', '#2f9df4', '#1a6fb3'], ['#b39bff', '#7c5cff', '#5338c4'], ['#ff9fbf', '#f0567a', '#b8304f']];
    function iso(nx, ny, nz, s, ox, oy, col) {
      const P = (i, j, kk) => [ox + (i - j) * s * 0.866, oy + (i + j) * s * 0.5 - kk * s];
      const pts = (a) => a.map((p) => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ');
      const cubes = [];
      for (let z = 0; z < nz; z++) for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) cubes.push([i, j, z]);
      cubes.sort((a, b) => a[2] - b[2] || (a[0] + a[1]) - (b[0] + b[1]));
      return cubes.map(([i, j, z]) => `<polygon points="${pts([P(i, j + 1, z), P(i + 1, j + 1, z), P(i + 1, j + 1, z + 1), P(i, j + 1, z + 1)])}" fill="${col[1]}"/><polygon points="${pts([P(i + 1, j, z), P(i + 1, j + 1, z), P(i + 1, j + 1, z + 1), P(i + 1, j, z + 1)])}" fill="${col[2]}"/><polygon points="${pts([P(i, j, z + 1), P(i + 1, j, z + 1), P(i + 1, j + 1, z + 1), P(i, j + 1, z + 1)])}" fill="${col[0]}"/>`).join('');
    }
    const NAME = ['یکی', 'ده‌تایی', 'صدتایی', 'هزارتایی', 'ده‌هزارتایی', 'صدهزارتایی', 'یک میلیون', 'ده میلیون', 'صد میلیون', 'یک میلیارد'];
    const NAME2 = ['یکی', 'ده‌تایی', 'صدتایی', 'هزارتایی', 'ده‌هزارتایی', 'صدهزارتایی', 'یک‌میلیونی', 'ده‌میلیونی', 'صدمیلیونی', 'یک میلیارد'];
    function shape() {
      const tier = k === 0 ? 0 : Math.floor((k - 1) / 3);
      const col = COLORS[k === 0 ? 0 : tier + 1], f = k === 0 ? -1 : k % 3;
      const body = f === -1 ? iso(1, 1, 1, 40, 150, 70, col) : f === 1 ? iso(10, 1, 1, 18, 150, 64, col) : f === 2 ? iso(10, 10, 1, 13, 150, 40, col) : iso(10, 10, 10, 7.2, 150, 34, col);
      const unit = ['یک', 'هزار', 'یک میلیون'][tier];
      return `<svg viewBox="0 0 300 214" class="ak-cube-svg" aria-hidden="true"><g class="ak-grow">${body}</g>${k > 0 ? `<text x="150" y="208" text-anchor="middle" class="ak-cap">هر مکعب کوچک = ${unit}</text>` : ''}</svg>`;
    }
    function draw() {
      const v = Math.pow(10, k);
      el.innerHTML = `<div class="ak-cube-stage">${shape()}</div>
        <div class="ak-chain" aria-hidden="true">${NAME.map((nm, i) => `<span class="${i === k ? 'on' : i < k ? 'past' : ''}">${nm}</span>`).join('<i>×۱۰</i>')}</div>
        ${readout(v, `<span class="ak-badge">${fa(k)} صفر</span>`)}
        <div class="ak-explain" role="status">${k === 0 ? 'این یک مکعب واحد است. دکمهٔ × ۱۰ را بزن!' : `۱۰ تا ${NAME2[k - 1]} می‌شود ${NAME[k]}${k === 9 ? ' 🎉 یعنی ۱۰۰۰ تا یک میلیون!' : '.'}`}</div>
        <div class="ak-tools"><button type="button" class="btn-primary" data-x ${k >= 9 ? 'disabled' : ''}>× ۱۰ ← بزرگ‌تر</button><button type="button" class="btn-gold" data-d ${k <= 0 ? 'disabled' : ''}>÷ ۱۰</button><button type="button" class="btn-soft" data-end>🚀 پرش به یک میلیارد</button></div>`;
      el.querySelector('[data-x]').onclick = () => { if (k < 9) { k++; draw(); emit(); } };
      el.querySelector('[data-d]').onclick = () => { if (k > 0) { k--; draw(); emit(); } };
      el.querySelector('[data-end]').onclick = () => { k = 9; draw(); emit(); };
    }
    draw();
    return { value: () => Math.pow(10, k) };
  };

  /* classes: رده‌های عدد و خواندن جمعیت‌ها (صفحهٔ ۱۹) */
  W.classes = function (el, cfg, emit) {
    const NUMS = [['🌍 کرهٔ زمین', 7296543570], ['🌏 آسیا', 4164252000], ['🕌 مسلمانان جهان', 1600000000], ['🇮🇷 ایران', 78420000], ['🏙️ تهران', 12550000]];
    let sel = 0;
    function colored(n) {
      const parts = [];
      let c = 0, v = n;
      while (v > 0) { const g = v % 1000; if (g) parts.unshift(`<span class="ak-w ak-c${c}">${esc(three(g))}${CLASS[c] ? ' <b>' + CLASS[c] + '</b>' : ''}</span>`); v = Math.floor(v / 1000); c++; }
      return parts.join(' و ');
    }
    function draw() {
      const n = NUMS[sel][1], d = digitsOf(n, 12), top = lead(d);
      el.innerHTML = `<div class="ak-chips" role="group" aria-label="عددهای جمعیت صفحهٔ ۱۹">${NUMS.map(([l, v], i) => `<button type="button" class="ak-chip-btn${i === sel ? ' on' : ''}" data-n="${i}" aria-pressed="${i === sel}">${l}<small dir="ltr">${fmt(v)}</small></button>`).join('')}</div>` +
        pvTable(12, (i) => `<span class="ak-dg">${i > top ? '' : fa(d[i])}</span>`, { label: 'جدول ارزش مکانی تا میلیارد', cellClass: (i) => (i <= top ? 'ak-on' : '') }) +
        `<div class="ak-readout"><b class="ak-num" dir="ltr">${fmt(n)}</b><span class="ak-words ak-words-c">${colored(n)}</span></div>
        <div class="ak-tools"><button type="button" class="btn-gold" data-say>🔊 بخوان</button></div>`;
      el.querySelectorAll('[data-n]').forEach((b) => (b.onclick = () => { sel = +b.dataset.n; draw(); emit(); }));
      // صدای آماده (audio/num-<n>.mp3، از tools/adad-voice.cjs) — نه گفتار مرورگر
      el.querySelector('[data-say]').onclick = (e) => { try { root.MathAdadVoice && root.MathAdadVoice.play('num-' + n, e.currentTarget, words(n)); } catch (_) {} };
    }
    draw();
    return { value: () => NUMS[sel][1] };
  };

  /* bigaxis: نزدیک‌تر به کدام؟ (صفحهٔ ۲۰) */
  W.bigaxis = function (el, cfg, emit) {
    const PAIRS = [[4900000000, 5000000000, 4975000000, 5000000], [7380000000, 7390000000, 7384000000, 1000000]];
    let p = 0, v = PAIRS[0][2];
    const mil = (x) => fa(Math.round(x / 1e6).toLocaleString('en-US').replace(/,/g, '٬')) + ' میلیون';
    const X0 = 50, X1 = 590, mid = (X0 + X1) / 2;
    function build() {
      const [A, B] = PAIRS[p];
      el.innerHTML = `<div class="ak-axis-wrap"><svg viewBox="0 0 640 150" class="ak-axis" dir="ltr" role="slider" tabindex="0" aria-label="نشانگر بین ${fmt(A)} و ${fmt(B)}" aria-valuemin="${A}" aria-valuemax="${B}">
        <line x1="${X0}" y1="80" x2="${X1}" y2="80" class="ak-axis-line"/>
        <line x1="${X0}" y1="66" x2="${X0}" y2="94" class="ak-tick"/><line x1="${X1}" y1="66" x2="${X1}" y2="94" class="ak-tick"/><line x1="${mid}" y1="72" x2="${mid}" y2="88" class="ak-tick-m"/>
        <text x="${X0 + 6}" y="118" text-anchor="middle" class="ak-tlab">${fmt(A)}</text><text x="${X1 - 6}" y="118" text-anchor="middle" class="ak-tlab">${fmt(B)}</text><text x="${mid}" y="140" text-anchor="middle" class="ak-cap">وسط</text>
        <line y1="58" y2="58" x1="${X0}" class="ak-dist ak-dist-a"/><line y1="50" y2="50" x2="${X1}" class="ak-dist ak-dist-b"/>
        <g class="ak-pointer"><path d="M0 76 L-11 54 H11 Z"/></g>
        <text y="24" text-anchor="middle" class="ak-pval"></text>
        <rect x="0" y="0" width="640" height="150" fill="transparent"/>
      </svg></div>
      <div class="ak-explain" role="status"></div>
      <div class="ak-tools"><button type="button" class="btn-soft" data-l aria-label="به چپ">◀</button><button type="button" class="btn-soft" data-g aria-label="به راست">▶</button><button type="button" class="btn-gold" data-p>🔁 مثال ${p === 0 ? 'دوم' : 'اول'} کتاب</button></div>`;
      const svg = el.querySelector('svg');
      const set = (nv) => { const snap = PAIRS[p][3]; nv = Math.max(A, Math.min(B, A + Math.round((nv - A) / snap) * snap)); if (nv !== v) { v = nv; paint(); emit(); } };
      const from = (e) => { const r = svg.getBoundingClientRect(); return A + ((((e.clientX - r.left) / r.width) * 640 - X0) / (X1 - X0)) * (B - A); };
      let drag = false;
      svg.addEventListener('pointerdown', (e) => { drag = true; try { svg.setPointerCapture(e.pointerId); } catch (_) {} set(from(e)); });
      svg.addEventListener('pointermove', (e) => { if (drag) set(from(e)); });
      svg.addEventListener('pointerup', () => { drag = false; });
      svg.addEventListener('pointercancel', () => { drag = false; });
      svg.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') { e.preventDefault(); set(v + PAIRS[p][3]); } if (e.key === 'ArrowLeft') { e.preventDefault(); set(v - PAIRS[p][3]); } });
      el.querySelector('[data-l]').onclick = () => set(v - PAIRS[p][3]);
      el.querySelector('[data-g]').onclick = () => set(v + PAIRS[p][3]);
      el.querySelector('[data-p]').onclick = () => { p = 1 - p; v = PAIRS[p][2]; build(); emit(); };
      paint();
    }
    function paint() {
      const [A, B] = PAIRS[p];
      const x = X0 + ((v - A) / (B - A)) * (X1 - X0);
      const svg = el.querySelector('svg');
      svg.querySelector('.ak-dist-a').setAttribute('x2', x.toFixed(1));
      svg.querySelector('.ak-dist-b').setAttribute('x1', x.toFixed(1));
      svg.querySelector('.ak-pointer').setAttribute('transform', `translate(${x.toFixed(1)} 0)`);
      const pv = svg.querySelector('.ak-pval'); pv.setAttribute('x', String(Math.max(100, Math.min(540, x)))); pv.textContent = fmt(v);
      svg.setAttribute('aria-valuenow', String(v)); svg.setAttribute('aria-valuetext', fmt(v));
      const dA = v - A, dB = B - v;
      el.querySelector('.ak-explain').innerHTML = `فاصله تا ${fmt(A)}: <b class="ak-ta">${mil(dA)}</b> · فاصله تا ${fmt(B)}: <b class="ak-tb">${mil(dB)}</b><br>${dA === dB ? 'درست وسط است! فاصله‌ها برابرند.' : `پس به <b>${fmt(dA < dB ? A : B)}</b> نزدیک‌تر است.`}`;
    }
    build();
    return { value: () => v };
  };

  /* bar: مدل نواری هزینهٔ مدرسه (صفحهٔ ۲۱) */
  W.bar = function (el, cfg, emit) {
    let clinic = false;
    function draw() {
      const total = clinic ? 1000 : 870, have = 700, need = total - have;
      const pHave = (have / 1000) * 100, pNeed = (need / 1000) * 100;
      el.innerHTML = `<div class="ak-bar-box">
        <div class="ak-bar-total" style="width:${(total / 1000) * 100}%"><span>${clinic ? 'مدرسه + درمانگاه: یک میلیارد = ۱۰۰۰ میلیون تومان' : 'هزینهٔ مدرسه: ۸۷۰ میلیون تومان'}</span></div>
        <div class="ak-bar">
          <div class="ak-bar-have" style="width:${pHave}%"><span>اهدای خیّران: ۷۰۰ میلیون</span></div>
          <div class="ak-bar-need" style="width:${pNeed}%"><span>؟ ${fa(need)} میلیون</span></div>
        </div>
        <div class="ak-bar-scale" dir="ltr">${[0, 200, 400, 600, 800, 1000].map((x) => `<span style="left:${x / 10}%">${fa(x)}</span>`).join('')}</div>
      </div>
      <div class="ak-explain" role="status">${clinic ? '۱۰۰۰ میلیون − ۷۰۰ میلیون = <b>۳۰۰ میلیون</b> تومان دیگر لازم است.' : '۸۷۰ میلیون − ۷۰۰ میلیون = <b>۱۷۰ میلیون</b> تومان دیگر لازم است.'}</div>
      <div class="ak-tools"><button type="button" class="btn-gold" data-c>${clinic ? '↩ فقط مدرسه' : '🏥 درمانگاه را هم اضافه کن'}</button></div>`;
      el.querySelector('[data-c]').onclick = () => { clinic = !clinic; draw(); emit(); };
    }
    draw();
    return { value: () => (clinic ? 300000000 : 170000000) };
  };

  function mount(el, type, cfg, onChange) {
    if (!el || !W[type]) return null;
    el.classList.add('ak-root', 'ak-t-' + type);
    const api = W[type](el, cfg || {}, () => { try { onChange && onChange(api ? api.value() : null); } catch (_) {} });
    return api;
  }


  /* ───────────── آیکون‌های اختصاصی ایستگاه‌ها (SVG یکدست؛ مستقل از ایموجیِ دستگاه) ───────────── */
  const IC_INK = '#1e2a4a';
  const icSvg = (body) => `<svg class="ak-icon" viewBox="0 0 48 48" aria-hidden="true" focusable="false" fill="none" stroke="${IC_INK}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
  const cubeGrid = () => {
    const L = [];
    for (const t of [1 / 3, 2 / 3]) {
      L.push([24 + 16 * t, 6 + 9 * t, 8 + 16 * t, 15 + 9 * t], [24 - 16 * t, 6 + 9 * t, 40 - 16 * t, 15 + 9 * t]);
      L.push([8 + 16 * t, 15 + 9 * t, 8 + 16 * t, 33 + 9 * t], [8, 15 + 18 * t, 24, 24 + 18 * t]);
      L.push([24 + 16 * t, 24 - 9 * t, 24 + 16 * t, 42 - 9 * t], [24, 24 + 18 * t, 40, 15 + 18 * t]);
    }
    return L.map(([a, b, c, d]) => `<line x1="${a.toFixed(1)}" y1="${b.toFixed(1)}" x2="${c.toFixed(1)}" y2="${d.toFixed(1)}"/>`).join('');
  };
  const ICONS = {
    'pv-table': () => icSvg(`<polygon points="24,4.5 40.9,14.25 40.9,33.75 24,43.5 7.1,33.75 7.1,14.25" fill="#dbeafe"/>
      <polygon points="24,15 31.8,19.5 31.8,28.5 24,33 16.2,28.5 16.2,19.5" fill="#93c5fd"/>
      <g stroke-width="1.6"><line x1="24" y1="4.5" x2="24" y2="15"/><line x1="40.9" y1="14.25" x2="31.8" y2="19.5"/><line x1="40.9" y1="33.75" x2="31.8" y2="28.5"/><line x1="24" y1="43.5" x2="24" y2="33"/><line x1="7.1" y1="33.75" x2="16.2" y2="28.5"/><line x1="7.1" y1="14.25" x2="16.2" y2="19.5"/></g>
      <circle cx="24" cy="24" r="3.8" fill="#fbbf24"/><circle cx="30.4" cy="13.6" r="3.2" fill="#f472b6"/><circle cx="11.8" cy="24" r="3.2" fill="#2dd4bf"/>`),
    'times-ten': () => icSvg(`<rect x="19" y="5" width="10" height="6" rx="2" fill="#fbbf24"/>
      <rect x="10" y="11" width="28" height="26" rx="6" fill="#c7d2fe"/>
      <text x="24" y="29" text-anchor="middle" direction="ltr" style="unicode-bidi:bidi-override;direction:ltr" font-size="12.5" font-weight="900" fill="${IC_INK}" stroke="none" font-family="Vazirmatn, Tahoma, sans-serif">×۱۰</text>
      <path d="M2.5 24h6"/><circle cx="3.5" cy="24" r="1.6" fill="${IC_INK}"/>
      <path d="M38 24h8m-3.5-4 3.5 4-3.5 4" stroke-width="2.6"/>
      <path d="M15 37v4m18-4v4" stroke-width="2.6"/>`),
    'bundles-axis': () => icSvg(`${[14.5, 19, 23.5, 28, 32.5].map((x) => `<rect x="${x - 1.9}" y="6" width="3.8" height="24" rx="1.9" fill="#fbbf24" stroke-width="1.6"/>`).join('')}
      <rect x="11.5" y="15.5" width="25" height="5.5" rx="2" fill="#f472b6"/>
      <path d="M4 39.5h40m-3.5-3.2 3.5 3.2-3.5 3.2"/>
      <path d="M9 36.5v6M19 36.5v6M29 36.5v6" stroke-width="1.8"/><circle cx="29" cy="39.5" r="2.6" fill="#2dd4bf"/>`),
    'add-compare': () => icSvg(`<path d="M24 10v29"/><rect x="15" y="39" width="18" height="4.5" rx="2.2" fill="#c7d2fe"/>
      <path d="M8 13.5 40 11.5" stroke-width="2.6"/><circle cx="24" cy="12.5" r="3.2" fill="#fbbf24"/>
      <path d="M8 13.5 3 28M8 13.5 13 28M40 11.5 35 26M40 11.5 45 26" stroke-width="1.5"/>
      <path d="M2 28h12a6 4.2 0 0 1-12 0Z" fill="#2dd4bf"/><path d="M34 26h12a6 4.2 0 0 1-12 0Z" fill="#f472b6"/>`),
    'zeros': () => icSvg(`<rect x="6" y="7" width="36" height="34" rx="5" fill="#fef3c7"/>
      <path d="M6 16h36M6 24h36M6 32h36" stroke-width="1.6"/>
      ${[[12, 16, '#f472b6'], [18, 16, '#f472b6'], [35, 16, '#93c5fd'], [12, 24, '#2dd4bf'], [29, 24, '#93c5fd'], [35, 24, '#93c5fd'], [12, 32, '#fbbf24'], [18, 32, '#fbbf24'], [24, 32, '#fbbf24']].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="3.1" fill="${c}" stroke-width="1.6"/>`).join('')}
      <path d="M11 41v3.5M37 41v3.5" stroke-width="2.6"/>`),
    'billion': () => icSvg(`<polygon points="24,6 40,15 24,24 8,15" fill="#bfdbfe"/><polygon points="8,15 24,24 24,42 8,33" fill="#60a5fa"/><polygon points="24,24 40,15 40,33 24,42" fill="#93c5fd"/>
      <g stroke-width="1" stroke="${IC_INK}" opacity=".55">${cubeGrid()}</g>
      <polygon points="24,6 40,15 40,33 24,42 8,33 8,15" fill="none"/><path d="M8 15l16 9 16-9M24 24v18"/>
      <path d="M41.5 2.5l1.2 2.8 2.8 1.2-2.8 1.2-1.2 2.8-1.2-2.8-2.8-1.2 2.8-1.2Z" fill="#fbbf24" stroke-width="1.2"/>`),
    'read-write': () => icSvg(`<circle cx="24" cy="24" r="18" fill="#bae6fd"/>
      <path d="M13 13.5c3 1 5.5-.5 8 1.2 2 1.4.6 4.2-1.6 5-2.4.9-2.6 3.4-5.2 3.6-2.2.2-4.4-1.6-5.6-3.6 1-2.4 2.6-4.6 4.4-6.2ZM27 26c2.6-.6 5.2.2 6.4 2.4 1 1.9-.4 4.2-2.2 5.6-1.6 1.2-1.8 3.6-3.6 4.6-1.8-.8-2-3.2-1.6-5.2.4-2.2-1.6-3.6-1.4-5.2.2-1 1.4-1.9 2.4-2.2ZM30 9.5c2.8.6 5.6 2.4 7.2 4.8-1.6.8-3.8.4-5.2-.8-1-.9-2.2-2.4-2-4Z" fill="#34d399" stroke-width="1.5"/>
      <ellipse cx="24" cy="24" rx="7.5" ry="18" stroke-width="1.3" opacity=".6"/><path d="M6 24h36" stroke-width="1.3" opacity=".6"/>
      <circle cx="24" cy="24" r="18"/>`),
    'compare-axis': () => icSvg(`<path d="M3 36h42M6.5 32.8 3 36l3.5 3.2M41.5 32.8 45 36l-3.5 3.2"/>
      <path d="M10 33v6M18 33v6M26 33v6M34 33v6" stroke-width="1.8"/>
      <path d="M30 31s-8.5-8.6-8.5-14.4a8.5 8.5 0 0 1 17 0C38.5 22.4 30 31 30 31Z" fill="#f472b6"/><circle cx="30" cy="16.6" r="3.3" fill="#fff"/>
      <rect x="5" y="8" width="11" height="9" rx="3" fill="#fbbf24"/><path d="M12.4 10.2 8.8 12.5l3.6 2.3" stroke-width="1.8"/>`),
    'rounding': () => icSvg(`<path d="M3 44h42" stroke-dasharray="3 3.4" stroke-width="1.8"/>
      <path d="M18.4 30.6 31.2 5.4l3.2 2.2-12.2 24.6Z" fill="#e2e8f0"/><path d="M29.6 30.6 16.8 5.4l-3.2 2.2 12.2 24.6Z" fill="#cbd5e1"/>
      <circle cx="14.5" cy="35.5" r="6" fill="#f472b6"/><circle cx="33.5" cy="35.5" r="6" fill="#f472b6"/><circle cx="14.5" cy="35.5" r="2.4" fill="#fff"/><circle cx="33.5" cy="35.5" r="2.4" fill="#fff"/>
      <circle cx="24" cy="19.8" r="2.2" fill="#fbbf24"/>`),
    'problems': () => icSvg(`<path d="M24 12V3"/><path d="M24 3.5h9.5l-2.4 3 2.4 3H24" fill="#2dd4bf" stroke-width="1.8"/>
      <rect x="8.5" y="22" width="31" height="20" fill="#fde68a"/><polygon points="5.5,23.5 24,12 42.5,23.5" fill="#f472b6"/>
      <circle cx="24" cy="19" r="2.4" fill="#fff" stroke-width="1.6"/>
      <rect x="12" y="26.5" width="6" height="5" rx="1" fill="#93c5fd" stroke-width="1.6"/><rect x="30" y="26.5" width="6" height="5" rx="1" fill="#93c5fd" stroke-width="1.6"/>
      <path d="M20 42v-8.5a4 4 0 0 1 8 0V42" fill="#93c5fd"/><path d="M3 42h42"/>`)
  };
  const UI_ICONS = {
    map: () => icSvg(`<path d="M5 12l12-5 14 5 12-5v29l-12 5-14-5-12 5Z" fill="#dbeafe"/><path d="M17 7v29M31 12v29" stroke-width="1.8"/><path d="M31 12l12-5v29l-12 5Z" fill="#bfdbfe"/>
      <path d="M8 31c4-1 6-6 10-6s6 4 10 3" stroke-dasharray="2.6 3" stroke-width="1.8"/><path d="M36 26s-5-5-5-8.6a5 5 0 0 1 10 0C41 21 36 26 36 26Z" fill="#f472b6" stroke-width="1.8"/><circle cx="36" cy="17.6" r="1.8" fill="#fff" stroke-width="1.2"/>`)
  };
  const icon = (id, fallback = '') => (UI_ICONS[id] ? UI_ICONS[id]() : ICONS[id] ? ICONS[id]() : fallback);

  root.AdadKit = { mount, icon, ICON_IDS: Object.keys(ICONS), words, fmt, fa, pvTable, digitsOf, PLACE, PLACE_VALUE, types: Object.keys(W), reduce };
})(typeof window !== 'undefined' ? window : globalThis);
