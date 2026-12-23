/*!
 * farsi-film/engine.js — پخش‌کنندهٔ «فیلم حل تمرین» فارسی پنجم (حکیمستان)
 *
 * ظاهر و چیدمان: قاب مرکزیِ تصویر/روایت/پویانمایی + ستون مرجع در سمت راست؛ کنترل‌های پخش از riazi5/engine.css می‌آیند.
 * این موتور از math-film/engine.js جداست تا فیلم‌های ریاضی دست‌نخورده بمانند؛ هر صحنهٔ فارسی، تصویر و حرکت ویژهٔ خودش را دارد.
 * هر فیلم = صحنه‌هایی به ترتیب کتاب (پس از صحنهٔ «بسم الله و شناسهٔ درس»)؛ هر صحنه یک بخش از کتاب است:
 *   تصویر و پویانماییِ روایت در قاب مرکزی؛ متن مرجع و پاسخ‌ها در ستون راست، هم‌زمان با صدای گوینده
 *   برش همان صفحهٔ کتاب هم از قاب مرکزی بزرگ‌نمایی می‌شود؛ فیلم برای فکرکردن واقعاً می‌ایستد تا «ادامه» زده شود.
 * دادهٔ هر فیلم: games/farsi-film/<id>/data.js (ساختهٔ tools/farsi-film/build.py از tools/farsi-film/<id>.json)
 * پنل معلم: HakimCompanion.reportStage (game_id = farsi-film-<id>) — ردیاب بازدید: js/hakim-visit.js
 * پیشرفت، نشانک‌ها و یادداشت‌های شخصی فقط روی همین دستگاه ذخیره می‌شوند: localStorage «hakim.farsifilm.v1»
 */
(function (G) {
  'use strict';
  var D = null, GAME_ID = '', KEY = 'hakim.farsifilm.v1';
  var doc = G.document;
  var FA = '۰۱۲۳۴۵۶۷۸۹';
  function fa(s) { return String(s).replace(/[0-9]/g, function (d) { return FA[+d]; }); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function el(tag, cls, html) { var e = doc.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function $(sel, root) { return (root || doc).querySelector(sel); }

  /* ───────── نوشتن ریاضی روی تخته ─────────
     متن فارسی راست‌به‌چپ است؛ هر چیزی داخل {…} عبارت ریاضی چپ‌به‌راست است:
     a/b → کسر روی هم، 16% → ٪۱۶ (مثل کتاب)، عددهای پنج‌رقمی و بیشتر با جداکنندهٔ هزارگان. */
  function num(n) {
    var s = String(n);
    if (s.length >= 5) s = s.replace(/\B(?=(\d{3})+(?!\d))/g, '٬');
    return fa(s);
  }
  function mathHtml(m) {
    var out = esc(m)
      .replace(/(\d+|\?)\/(\d+|\?)/g, function (_, a, b) { return '<span class="mf-fr"><span>' + num(a) + '</span><span>' + num(b) + '</span></span>'; })
      .replace(/(\d+)%/g, function (_, a) { return '<span class="mf-pc">٪' + num(a) + '</span>'; })
      .replace(/\d+/g, function (d) { return num(d); })
      .replace(/ ([=+−×÷]) /g, ' <b class="mf-op">$1</b> ');
    out = out.replace(/\?/g, '<i class="mf-un">؟</i>');   // خانهٔ خالی (عدد نامعلوم)
    return '<span class="mf-m" dir="ltr">' + out + '</span>';
  }
  function fmt(s) {
    var html = '', re = /\{([^}]*)\}/g, last = 0, m;
    while ((m = re.exec(s))) { html += fa(esc(s.slice(last, m.index))) + mathHtml(m[1]); last = re.lastIndex; }
    return html + fa(esc(s.slice(last)));
  }

  /* ───────── شکل‌ها (SVG) ───────── */
  var NS = 'http://www.w3.org/2000/svg';
  // «درصد» در جدول ۲۰×۱۰ صفحهٔ ۹۴ (ردیف، ستون از چپ) — ۳۶ خانه
  var WORD = [[3, 16], [3, 17], [3, 18], [4, 2], [4, 14], [4, 18], [5, 2], [5, 6], [5, 7], [5, 8], [5, 9], [5, 14], [5, 18],
    [6, 2], [6, 4], [6, 6], [6, 9], [6, 14], [6, 18]].concat([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 12, 13, 14, 16, 17, 18].map(function (c) { return [7, c]; }));
  // نمونهٔ کار در کلاس ۳ صفحهٔ ۹۶: یک قلب در مربع ۱۰×۱۰ — ۵۲ خانه
  var HEART = ['0110000110', '1111001111', '1111111111', '1111111111', '0111111110', '0011111100', '0001111000', '0000110000'];
  function heartCells() { var o = []; HEART.forEach(function (row, r) { row.split('').forEach(function (v, c) { if (v === '1') o.push([r + 1, c]); }); }); return o; }

  // جهت SVG چپ‌به‌راست است تا x و text-anchor در همهٔ مرورگرها یکسان باشد؛ متن فارسی خودش درست شکل می‌گیرد
  function svg(w, h, body) { return '<svg xmlns="' + NS + '" viewBox="0 0 ' + w + ' ' + h + '" direction="ltr" style="direction:ltr" role="img" aria-hidden="true">' + body + '</svg>'; }
  function txt(x, y, s, o) { o = o || {}; var t = String(s).replace(/[۰-۹]/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'.indexOf(d); }).replace(/\d{5,}/g, function (d) { return num(d); }); return '<text x="' + x + '" y="' + y + '" text-anchor="' + (o.a || 'middle') + '" font-size="' + (o.fs || 16) + '"' + (o.fill ? ' fill="' + o.fill + '"' : '') + (o.w ? ' font-weight="' + o.w + '"' : '') + ' dominant-baseline="middle" direction="rtl" unicode-bidi="plaintext">' + esc(fa(t)) + '</text>'; }

  function figGrid(f, prog) {
    var c = f.c || 10, r = f.r || 10, cs = c > 10 ? 22 : 30, W = c * cs + 20, H = r * cs + (f.cap ? 46 : 20);
    var on = {}, color = f.green ? '#2f9e44' : (f.word ? '#e03131' : '#1c7ed6');
    if (f.word) WORD.forEach(function (p) { on[p[0] + ':' + p[1]] = 1; });
    else if (f.heart) heartCells().forEach(function (p) { on[p[0] + ':' + p[1]] = 1; });
    else for (var i = 0; i < (f.fill || 0); i++) { var rr = Math.floor(i / c), cc = c - 1 - (i % c); on[rr + ':' + cc] = 1; }
    var hr = -1;
    if (f.seq && f.seq.length) hr = f.seq[Math.min(f.seq.length - 1, Math.floor((prog || 0) * f.seq.length))];
    var b = '';
    for (var y = 0; y < r; y++) for (var x = 0; x < c; x++) {
      var k = y + ':' + x, fill = on[k] ? color : (f.white ? '#fff3bf' : '#fff');
      b += '<rect x="' + (10 + x * cs) + '" y="' + (10 + y * cs) + '" width="' + cs + '" height="' + cs + '" fill="' + fill + '" stroke="#74c0fc" stroke-width="1"/>';
    }
    if (hr >= 0) b += '<rect class="mf-hl" x="7" y="' + (7 + hr * cs) + '" width="' + (c * cs + 6) + '" height="' + (cs + 6) + '" fill="none" stroke="#f08c00" stroke-width="4" rx="4"/>';
    var n = Object.keys(on).length;
    if (f.cap) b += txt(W / 2, H - 18, f.cap + (f.word || f.heart || !f.fill ? '' : ' — رنگی: ' + n), { fs: 17, w: 700, fill: '#1e293b' });
    return svg(W, H, b);
  }

  var PIE = [[33, 'فوتبال', '#e03131'], [20, 'والیبال', '#94d82d'], [17, 'بسکتبال', '#9775fa'], [16, 'تنیس روی میز', '#3bc9db'], [8, 'بدمینتون', '#1c7ed6'], [6, 'شطرنج', '#fd7e14']];
  function figPie(f) {
    var cx = 170, cy = 170, R = 130, a0 = -Math.PI / 2, b = '';
    PIE.forEach(function (p, i) {
      var a1 = a0 + p[0] / 100 * 2 * Math.PI, mid = (a0 + a1) / 2, off = f.hl === i ? 14 : 0;
      var ox = Math.cos(mid) * off, oy = Math.sin(mid) * off;
      var x0 = cx + ox + R * Math.cos(a0), y0 = cy + oy + R * Math.sin(a0), x1 = cx + ox + R * Math.cos(a1), y1 = cy + oy + R * Math.sin(a1);
      var dim = f.hl >= 0 && f.hl < 9 && f.hl !== i;
      b += '<path d="M' + (cx + ox) + ',' + (cy + oy) + ' L' + x0 + ',' + y0 + ' A' + R + ',' + R + ' 0 ' + (p[0] > 50 ? 1 : 0) + ' 1 ' + x1 + ',' + y1 + ' Z" fill="' + p[2] + '" stroke="#fff" stroke-width="2" opacity="' + (dim ? 0.35 : 1) + '"/>';
      b += txt(cx + ox + R * 0.66 * Math.cos(mid), cy + oy + R * 0.66 * Math.sin(mid), '٪' + p[0], { fs: 18, w: 800, fill: '#fff' });
      b += '<rect x="350" y="' + (40 + i * 44) + '" width="22" height="22" rx="4" fill="' + p[2] + '"/>' + txt(384, 52 + i * 44, p[1], { a: 'end', fs: 17, fill: '#1e293b', w: f.hl === i ? 800 : 400 });
      a0 = a1;
    });
    if (f.hl === 9) b += '<circle cx="' + cx + '" cy="' + cy + '" r="44" fill="#fff" stroke="#1e293b" stroke-width="2"/>' + txt(cx, cy, '٪۱۰۰', { fs: 22, w: 800, fill: '#1e293b' });
    return svg(520, 340, b);
  }

  var SEG = ['#1c7ed6', '#f08c00', '#2f9e44', '#e64980', '#7048e8'];
  function figBar(f) {
    var n = f.n || 10, W = 560, pw = 520 / n, x0 = 20, y0 = 60, h = 64, b = '';
    var colors = [], labels = [];
    var k = 0;
    (f.segs || []).forEach(function (s, si) { var c = s[2] || SEG[si % SEG.length]; for (var j = 0; j < s[0]; j++) colors[k + j] = c; labels.push([k, s[0], s[1], c]); k += s[0]; });
    for (var i = 0; i < n; i++) {
      var x = x0 + 520 - (i + 1) * pw;   // راست‌به‌چپ: قسمت اول سمت راست
      b += '<rect x="' + x + '" y="' + y0 + '" width="' + pw + '" height="' + h + '" fill="' + (colors[i] || '#fff') + '" stroke="#1e293b" stroke-width="2"/>';
      if (f.lab) b += txt(x + pw / 2, y0 - 16, f.lab, { fs: n > 6 ? 14 : 17, fill: '#475569' });
      if (f.val) b += txt(x + pw / 2, y0 + h / 2, f.val, { fs: n > 6 ? 15 : 19, w: 800, fill: colors[i] ? '#fff' : '#1e293b' });
    }
    labels.forEach(function (L) {
      var xr = x0 + 520 - L[0] * pw, xl = xr - L[1] * pw;
      b += '<path d="M' + (xl + 3) + ',' + (y0 + h + 10) + ' q0,10 10,10 H' + (xr - 13) + ' q10,0 10,-10" fill="none" stroke="' + L[3] + '" stroke-width="3"/>';
      b += txt((xl + xr) / 2, y0 + h + 36, L[2], { fs: 17, w: 800, fill: L[3] });
    });
    if (f.tot) {
      b += '<path d="M' + x0 + ',' + (y0 + h + 62) + ' v8 H' + (x0 + 520) + ' v-8" fill="none" stroke="#1e293b" stroke-width="2"/>';
      b += txt(x0 + 260, y0 + h + 92, f.tot + ' (۱۰۰٪)', { fs: 19, w: 800, fill: '#1e293b' });
    }
    return svg(W, 270, b);
  }

  function figShapes(f) {
    // به ترتیب کتاب از راست: مستطیل ۲×۴ (۴ رنگی)، نوار ۵تایی (۲ رنگی)، دایرهٔ ۸قسمتی (۲ رنگی)، مربع ۲×۲ (۱ رنگی)
    var b = '', box = function (i, inner) { var x = 450 - i * 145, dim = f.hl >= 0 && f.hl !== i; return '<g transform="translate(' + x + ',30)" opacity="' + (dim ? 0.3 : 1) + '">' + (f.hl === i ? '<rect x="-8" y="-8" width="146" height="136" rx="10" fill="#fff9db" stroke="#f08c00" stroke-width="3"/>' : '') + inner + '</g>'; };
    var r = '';
    for (var y = 0; y < 2; y++) for (var x = 0; x < 4; x++) { var o = (y === 0 ? x % 2 === 0 : x % 2 === 1); r += '<rect x="' + (2 + x * 32) + '" y="' + (32 + y * 30) + '" width="32" height="30" fill="' + (o ? '#ff922b' : '#fff') + '" stroke="#1e293b"/>'; }
    b += box(0, r);
    r = ''; for (x = 0; x < 5; x++) r += '<rect x="' + (5 + x * 24) + '" y="45" width="24" height="30" fill="' + (x === 2 || x === 3 ? '#cc9fd1' : '#fff') + '" stroke="#1e293b"/>';
    b += box(1, r);
    r = ''; var cx = 65, cy = 60, R = 52;
    for (var i = 0; i < 8; i++) { var a0 = -Math.PI / 2 + i * Math.PI / 4, a1 = a0 + Math.PI / 4; r += '<path d="M' + cx + ',' + cy + ' L' + (cx + R * Math.cos(a0)) + ',' + (cy + R * Math.sin(a0)) + ' A' + R + ',' + R + ' 0 0 1 ' + (cx + R * Math.cos(a1)) + ',' + (cy + R * Math.sin(a1)) + ' Z" fill="' + (i === 0 || i === 4 ? '#d8f000' : '#fff') + '" stroke="#1e293b"/>'; }
    b += box(2, r);
    r = ''; for (y = 0; y < 2; y++) for (x = 0; x < 2; x++) r += '<rect x="' + (25 + x * 40) + '" y="' + (20 + y * 40) + '" width="40" height="40" fill="' + (y === 1 && x === 1 ? '#e6007e' : '#fff') + '" stroke="#1e293b"/>';
    b += box(3, r);
    var labs = ['٪۵۰', '٪۴۰', '٪۲۵', '٪۲۵'];
    for (i = 0; i <= Math.min(3, f.hl); i++) b += txt(450 - i * 145 + 65, 160, labs[i], { fs: 22, w: 800, fill: '#c2255c' });
    return svg(600, 180, b);
  }

  function figRects(f) {
    var w = 120, h = 50, b = '', pos;
    if (f.k === 4) pos = f.lay === '1x4' ? [[0, 0], [1, 0], [2, 0], [3, 0]] : [[0, 0], [1, 0], [0, 1], [1, 1]];
    else pos = [[0, 0]];
    var cols = f.lay === '1x4' ? 4 : (f.k === 4 ? 2 : 1), rows = f.k === 4 && f.lay !== '1x4' ? 2 : 1;
    var W = 40 + 4 * w, ox = (W - cols * w) / 2, oy = 30;
    pos.forEach(function (p, i) {
      var x = ox + (cols - 1 - p[0]) * w, y = oy + p[1] * h;
      b += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + (i === 0 ? '#ffe600' : '#fff9c4') + '" stroke="#1e293b" stroke-width="2"' + (i ? ' stroke-dasharray="6 4"' : '') + '/>';
      b += txt(x + w / 2, y + h / 2, '٪۲۵', { fs: 17, w: 700, fill: '#1e293b' });
    });
    if (f.k === 4) b += txt(W / 2, oy + rows * h + 30, 'مستطیل کامل = ٪۱۰۰', { fs: 19, w: 800, fill: '#c2255c' });
    return svg(W, oy + 2 * h + 60, b);
  }

  /* جدول تناسب: head = عنوان ستون‌ها، rows = سطرها (خانهٔ اول عنوان سطر)؛ «?» خانهٔ نامعلوم است؛
     hl = [سطر، ستون] خانهٔ پررنگ؛ cap = نوشتهٔ زیر جدول. ستون اول سمت راست است (مثل کتاب). */
  function figTbl(f) {
    var rows = f.rows || [], head = f.head || null, nc = 0;
    rows.concat(head ? [head] : []).forEach(function (r) { nc = Math.max(nc, r.length); });
    var cw = nc > 4 ? 96 : 120, c0 = 150, ch = 54, W = c0 + (nc - 1) * cw + 20, y = 14, b = '';
    function cell(ci, ri, v, isHead) {
      var w = ci === 0 ? c0 : cw, x = W - 10 - c0 - ci * cw;
      var unk = v === '?', hl = !!(f.hl && f.hl[0] === ri && f.hl[1] === ci);
      var fill = isHead ? '#e7f5ff' : (ci === 0 ? '#fff4e6' : (hl ? '#fff3bf' : '#fff'));
      b += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + ch + '" fill="' + fill + '" stroke="' + (hl ? '#f08c00' : '#94a3b8') + '" stroke-width="' + (hl ? 4 : 1.5) + '"' + (hl ? ' class="mf-hl"' : '') + '/>';
      if (v !== '' && v != null) b += txt(x + w / 2, y + ch / 2, unk ? '؟' : v, { fs: ci === 0 || isHead ? 16 : 22, w: ci === 0 || isHead ? 700 : 800, fill: unk ? '#e03131' : (hl ? '#c2255c' : '#1e293b') });
    }
    if (head) { head.forEach(function (v, ci) { cell(ci, -1, v, true); }); y += ch; }
    rows.forEach(function (r, ri) { r.forEach(function (v, ci) { cell(ci, ri, v, false); }); y += ch; });
    if (f.cap) { b += txt(W / 2, y + 26, f.cap, { fs: 18, w: 800, fill: '#c2255c' }); y += 44; }
    return svg(W, y + 14, b);
  }

  /* شمردنی‌ها: rows = [[تعداد، رنگ، نام]، …] — هر سطر یک ردیف گل رنگی؛ cap = نوشتهٔ زیر */
  function figDots(f) {
    var rows = f.rows || [], W = 520, b = '', y = 20;
    rows.forEach(function (r) {
      b += txt(W - 20, y + 22, r[2] + ': ' + r[0], { a: 'start', fs: 20, w: 800, fill: r[1] });   // متن راست‌به‌چپ: start = لبهٔ راست
      for (var i = 0; i < r[0]; i++) {
        var cx = W - 170 - i * 58, cy = y + 22;
        for (var p = 0; p < 6; p++) { var an = p * Math.PI / 3; b += '<circle cx="' + (cx + 12 * Math.cos(an)).toFixed(1) + '" cy="' + (cy + 12 * Math.sin(an)).toFixed(1) + '" r="11" fill="' + r[1] + '" stroke="#1e293b" stroke-width="1"/>'; }
        b += '<circle cx="' + cx + '" cy="' + cy + '" r="8" fill="#ffd43b" stroke="#1e293b" stroke-width="1"/>';
      }
      y += 66;
    });
    if (f.cap) { b += txt(W / 2, y + 18, f.cap, { fs: 20, w: 800, fill: '#c2255c' }); y += 42; }
    return svg(W, y + 10, b);
  }


  /* ── شکل‌های هندسی روی شطرنجی (تقارن و…) ──
     {t:'geo', c, r (اندازه به خانه), grid (پیش‌فرض true), cs (پیکسل هر خانه), show (چند عضو اول دیده شوند), wide, tall, items:[…]}
     اعضا: {p:[[x,y]…], c, fill, open, dash, w} چندضلعی/خط شکسته · {l:[[x,y],[x,y]], c, w, dash, ax} پاره‌خط (ax = خط تقارن)
           {pt:[x,y], c, lb, at} نقطه با نام · {tx:[x,y], s, c, fs} نوشته · {cell:[[x,y]…], fill} خانه‌های رنگی
           {sec:[cx,cy,r,a0,a1], c, fill, pie} کمان/قطاع (درجه، پادساعتگرد) · {ci:[cx,cy,r], c, fill} دایره
           {img:'q01', box:[x,y,w,h]} تصویر برش کتاب · hl:true ← چشمک (مهم)، تازه‌ها آرام پیدا می‌شوند */
  var GEO_AX = '#e64980', FIGBASE = '';
  function figGeo(f) {
    var c = f.c || 10, r = f.r || 6, grid = f.grid !== false, cs = f.cs || (grid ? 30 : 4), pad = f.pad != null ? f.pad : (grid ? 14 : 18);
    var W = c * cs + 2 * pad, H = r * cs + 2 * pad, X = function (x) { return (pad + x * cs).toFixed(1); }, Y = function (y) { return (pad + y * cs).toFixed(1); };
    var b = '';
    if (grid) {
      b += '<rect x="' + pad + '" y="' + pad + '" width="' + c * cs + '" height="' + r * cs + '" fill="#fff"/>';
      for (var i = 0; i <= c; i++) b += '<line x1="' + X(i) + '" y1="' + Y(0) + '" x2="' + X(i) + '" y2="' + Y(r) + '" stroke="#b8c2cc" stroke-width="1"/>';
      for (var j = 0; j <= r; j++) b += '<line x1="' + X(0) + '" y1="' + Y(j) + '" x2="' + X(c) + '" y2="' + Y(j) + '" stroke="#b8c2cc" stroke-width="1"/>';
    }
    var items = f.items || [], n = f.show != null ? Math.min(f.show, items.length) : items.length, nw = f._nw != null ? f._nw : n;
    var top = '';
    for (var k = 0; k < n; k++) {
      var it = items[k], col = it.c || '#1c7ed6', w = it.w || (it.ax ? 3.5 : 3), cls = (k >= nw ? 'mf-gn' : '') + (it.hl ? ' mf-hl' : '');
      var st = ' stroke="' + (it.ax ? (it.c || GEO_AX) : col) + '" stroke-width="' + w + '" stroke-linejoin="round" stroke-linecap="round"' + (it.dash || it.ax === 'd' ? ' stroke-dasharray="' + (it.ax ? '10 7' : '7 6') + '"' : '');
      var g = '';
      if (it.cell) it.cell.forEach(function (q) { g += '<rect x="' + X(q[0]) + '" y="' + Y(q[1]) + '" width="' + cs + '" height="' + cs + '" fill="' + (it.fill || '#74c0fc') + '" stroke="#8aa0b4" stroke-width="1"/>'; });
      if (it.img) { var bx = it.box || [0, 0, c, r]; g += '<image href="' + FIGBASE + 'img/' + it.img + '.jpg" x="' + X(bx[0]) + '" y="' + Y(bx[1]) + '" width="' + (bx[2] * cs).toFixed(1) + '" height="' + (bx[3] * cs).toFixed(1) + '" preserveAspectRatio="xMidYMid meet"/>'; }
      if (it.p) g += '<' + (it.open ? 'polyline' : 'polygon') + ' points="' + it.p.map(function (q) { return X(q[0]) + ',' + Y(q[1]); }).join(' ') + '" fill="' + (it.open ? 'none' : (it.fill || 'none')) + '"' + st + '/>';
      if (it.l) g += '<line x1="' + X(it.l[0][0]) + '" y1="' + Y(it.l[0][1]) + '" x2="' + X(it.l[1][0]) + '" y2="' + Y(it.l[1][1]) + '"' + st + '/>';
      if (it.ci) g += '<circle cx="' + X(it.ci[0]) + '" cy="' + Y(it.ci[1]) + '" r="' + (it.ci[2] * cs).toFixed(1) + '" fill="' + (it.fill || 'none') + '"' + st + '/>';
      if (it.sec) {
        var q = it.sec, rad = function (a) { return a * Math.PI / 180; }, px = function (a) { return X(q[0] + q[2] * Math.cos(rad(a))); }, py = function (a) { return Y(q[1] - q[2] * Math.sin(rad(a))); };
        var large = Math.abs(q[4] - q[3]) > 180 ? 1 : 0;
        g += '<path d="M' + (it.pie ? X(q[0]) + ' ' + Y(q[1]) + ' L' : '') + px(q[3]) + ' ' + py(q[3]) + ' A' + (q[2] * cs).toFixed(1) + ' ' + (q[2] * cs).toFixed(1) + ' 0 ' + large + ' 0 ' + px(q[4]) + ' ' + py(q[4]) + (it.open ? '' : ' Z') + '" fill="' + (it.fill || 'none') + '"' + st + '/>';
      }
      if (it.ru) {   /* خط‌کش: {ru:[x0, y, طول]} — هر واحد یک سانتی‌متر */
        var r0 = it.ru, rh = (it.h || .9);
        g += '<rect x="' + X(r0[0] - .35) + '" y="' + Y(r0[1]) + '" width="' + ((r0[2] + .7) * cs).toFixed(1) + '" height="' + (rh * cs).toFixed(1) + '" rx="5" fill="#ffd8a8" stroke="#d9a35b" stroke-width="2"/>';
        for (var m = 0; m <= r0[2] * 2; m++) { var mx = r0[0] + m / 2, big = m % 2 === 0; g += '<line x1="' + X(mx) + '" y1="' + Y(r0[1]) + '" x2="' + X(mx) + '" y2="' + Y(r0[1] + (big ? .38 : .22) * rh) + '" stroke="#7a4b12" stroke-width="1.5"/>'; if (big) top += '<g class="' + cls + '">' + txt(X(mx), (+Y(r0[1] + .66 * rh)).toFixed(1), String(m / 2), { fs: 13, w: 700, fill: '#7a4b12' }) + '</g>'; }
      }
      if (it.pt) {
        var ox = { n: [0, -1], s: [0, 1], e: [1, 0], w: [-1, 0], ne: [.8, -.8], nw: [-.8, -.8], se: [.8, .8], sw: [-.8, .8] }[it.at || 'n'] || [0, -1], d = 17 + (it.lb ? it.lb.length * 3 : 0);
        g += '<circle cx="' + X(it.pt[0]) + '" cy="' + Y(it.pt[1]) + '" r="' + (it.r || 6.5) + '" fill="' + col + '" stroke="#fff" stroke-width="2"/>';
        if (it.lb) top += '<g class="' + cls + '">' + txt((+X(it.pt[0]) + ox[0] * d).toFixed(1), (+Y(it.pt[1]) + ox[1] * d).toFixed(1), it.lb, { fs: it.fs || 19, w: 800, fill: it.lc || '#1e293b' }) + '</g>';
      }
      if (it.tx) top += '<g class="' + cls + '">' + (it.bg ? '<circle cx="' + X(it.tx[0]) + '" cy="' + Y(it.tx[1]) + '" r="' + ((it.fs || 18) * .72).toFixed(1) + '" fill="#fff" stroke="' + (it.c || '#1e293b') + '" stroke-width="2.5"/>' : '') + txt(X(it.tx[0]), Y(it.tx[1]), it.s, { fs: it.fs || 18, w: 800, fill: it.c || '#1e293b', a: it.a }) + '</g>';
      if (g) b += '<g class="' + cls + '">' + g + '</g>';
    }
    return svg(W, H, b + top);
  }
  function figChain(f, prog) {
    var nodes = f.nodes || [], n = nodes.length, W = 760, H = 172;
    if (!n) return '';
    var slot = W / n, nw = Math.min(98, slot - 12), active = f.seq && f.seq.length ? f.seq[Math.min(f.seq.length - 1, Math.floor(Math.max(0, Math.min(.999, prog || 0)) * f.seq.length))] : (f.hl || 0), body = '';
    for (var i = 0; i < n; i++) {
      var cx = W - slot * (i + .5), y = 72, x = cx - nw / 2, on = i === active;
      if (i < n - 1) {
        var nx = W - slot * (i + 1.5) + nw / 2, sx = x;
        body += '<path class="mf-chain-link" d="M' + sx + ' ' + (y + 24) + ' H' + (nx + 8) + ' M' + (nx + 8) + ' ' + (y + 18) + ' L' + nx + ' ' + (y + 24) + ' L' + (nx + 8) + ' ' + (y + 30) + '"/>';
      }
      body += '<g class="mf-chain-node' + (on ? ' active' : '') + '"><rect x="' + x + '" y="' + y + '" width="' + nw + '" height="48" rx="14"/><text x="' + cx + '" y="' + (y + 25) + '" text-anchor="middle" dominant-baseline="middle" direction="rtl" unicode-bidi="plaintext">' + esc(nodes[i]) + '</text><circle cx="' + cx + '" cy="142" r="12"/><text class="mf-chain-num" x="' + cx + '" y="142" text-anchor="middle" dominant-baseline="middle">' + fa(i + 1) + '</text></g>';
    }
    return svg(W, H, body);
  }
  function figPairs(f, prog) {
    var pairs = f.pairs || [], W = 760, rowH = 44, H = Math.max(58, pairs.length * rowH + 12), body = '';
    if (!pairs.length) return '';
    var active = f.seq && f.seq.length ? f.seq[Math.min(f.seq.length - 1, Math.floor(Math.max(0, Math.min(.999, prog || 0)) * f.seq.length))] : (f.hl || 0);
    pairs.forEach(function (pair, i) {
      var y = 7 + i * rowH, on = i === active;
      body += '<g class="mf-pair-row' + (on ? ' active' : '') + '"><rect x="410" y="' + y + '" width="338" height="36" rx="11"/><text class="mf-pair-right" x="579" y="' + (y + 18) + '" text-anchor="middle" dominant-baseline="middle" direction="rtl" unicode-bidi="plaintext">' + esc(pair[0]) + '</text>';
      body += '<circle cx="380" cy="' + (y + 18) + '" r="15"/><text class="mf-pair-rel" x="380" y="' + (y + 18) + '" text-anchor="middle" dominant-baseline="middle">' + esc(f.rel || '↔') + '</text>';
      body += '<rect x="12" y="' + y + '" width="338" height="36" rx="11"/><text class="mf-pair-left" x="181" y="' + (y + 18) + '" text-anchor="middle" dominant-baseline="middle" direction="rtl" unicode-bidi="plaintext">' + esc(pair[1]) + '</text></g>';
    });
    return svg(W, H, body);
  }
  function d01GuideSvg(guide, prog) {
    if (!guide || !['chain', 'pairs'].includes(guide.t)) return '';
    var W = 760, p = Math.max(0, Math.min(.999, Number(prog) || 0)), seq = guide.seq && guide.seq.length ? guide.seq : null;
    var count = guide.t === 'pairs' ? (guide.pairs || []).length : (guide.nodes || []).length;
    if (count < 2) return '';
    var step = Math.min(count - 1, Math.floor(p * (seq ? seq.length : count))), active = seq && seq[step] != null ? seq[step] : step;
    var body = '<rect class="mf-d01-guide-bg" x="8" y="178" width="744" height="66" rx="12"/>';
    if (guide.t === 'chain') {
      var nodes = guide.nodes || [], slot = (W - 36) / nodes.length, nw = Math.min(160, slot - 22), cy = 211, nh = 38;
      nodes.forEach(function (label, i) {
        var cx = W - 18 - slot * (i + .5), x = cx - nw / 2, on = i === active;
        if (i < nodes.length - 1) {
          var nx = W - 18 - slot * (i + 1.5), end = nx + nw / 2;
          body += '<path class="mf-d01-guide-link" d="M' + (x - 5) + ' ' + cy + ' H' + (end + 8) + ' M' + (end + 8) + ' ' + (cy - 5) + ' L' + end + ' ' + cy + ' L' + (end + 8) + ' ' + (cy + 5) + '"/>';
        }
        body += '<g class="mf-d01-guide-node' + (on ? ' active' : '') + '"><rect x="' + x.toFixed(1) + '" y="' + (cy - nh / 2) + '" width="' + nw.toFixed(1) + '" height="' + nh + '" rx="11"/>' + txt(cx.toFixed(1), cy + 1, label, { fs: nodes.length > 4 ? 12 : 14, w: 800 }) + '</g>';
      });
    } else {
      var pairs = guide.pairs || [], cols = pairs.length >= 4 ? 2 : pairs.length, rows = Math.ceil(pairs.length / cols), gap = 6, left = 18, usable = W - 36, itemW = (usable - gap * (cols - 1)) / cols, rowH = 62 / rows;
      pairs.forEach(function (pair, i) {
        var col = i % cols, row = Math.floor(i / cols), x = left + col * (itemW + gap), h = Math.min(34, rowH - 3), y = 181 + row * rowH + (rowH - h) / 2, cy = y + h / 2, on = i === active;
        body += '<g class="mf-d01-guide-pair' + (on ? ' active' : '') + '"><rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + itemW.toFixed(1) + '" height="' + h.toFixed(1) + '" rx="9"/>' +
          txt((x + itemW * .72).toFixed(1), cy, pair[0], { fs: rows > 1 ? 13 : 14, w: 800 }) +
          txt((x + itemW * .5).toFixed(1), cy, guide.rel || '↔', { fs: 15, w: 900, fill: '#0f6f7d' }) +
          txt((x + itemW * .28).toFixed(1), cy, pair[1], { fs: rows > 1 ? 13 : 14, w: 800 }) + '</g>';
      });
    }
    return body;
  }

  /* D01: روایت تصویریِ هر بند؛ اجسام خودِ صحنه حرکت می‌کنند، نه اینکه فقط یک نشان روی عکس بلغزد. */
  function figD01Storyboard(s, f, prog) {
    var W = 760, H = 172, b = '';
    function base(mode) {
      var pal = {
        day: ['#7bcff1','#fff3cd','#bfdcac','#70a978','#548c75','#a8c6b6'],
        spring: ['#8cddf3','#fff2c8','#d1e7ae','#7ab86c','#538e68','#a9c8bb'],
        water: ['#82d4ef','#f7f3cf','#b9d8ac','#62a99a','#317e88','#a0c7c0'],
        autumn: ['#9bc9e9','#ffe2ae','#e8c777','#b77948','#7c704b','#c4b27b'],
        winter: ['#9ecce2','#eef8fc','#d5e9e8','#b2d2d0','#789ba4','#d7e4da'],
        night: ['#172b55','#554a82','#344b70','#566d85','#344b64','#7589a4'],
        dawn: ['#8bbad9','#ffe2b3','#c4d9b4','#82b68a','#5b9579','#a7c8bb']
      }[mode] || ['#7bcff1','#fff3cd','#bfdcac','#70a978','#548c75','#a8c6b6'];
      var sun = mode === 'night'
        ? '<g class="mf-d01-moon"><circle cx="662" cy="34" r="16" fill="#fff0b4"/><circle cx="668" cy="28" r="15" fill="#26345f"/></g><g fill="#fff6cf"><circle class="mf-d01-star mf-d01-star-one mf-d01-ambient" cx="96" cy="27" r="1.7"/><circle class="mf-d01-star mf-d01-star-two mf-d01-ambient" cx="190" cy="42" r="1.2"/><circle class="mf-d01-star mf-d01-star-three mf-d01-ambient" cx="482" cy="23" r="1.5"/></g>'
        : '<circle cx="665" cy="31" r="19" fill="#ffe58a"/><circle class="mf-d01-sun-halo mf-d01-ambient" cx="665" cy="31" r="27" fill="#ffe58a" opacity=".18"/>';
      return '<defs><linearGradient id="mfD01Sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + pal[0] + '"/><stop offset="1" stop-color="' + pal[1] + '"/></linearGradient><linearGradient id="mfD01Water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#72c9cc"/><stop offset="1" stop-color="#3193a1"/></linearGradient></defs>' +
        '<rect width="760" height="172" fill="url(#mfD01Sky)"/>' + sun +
        '<path d="M0 111L78 57 132 97 225 30 318 103 395 51 473 105 565 38 663 102 718 65 760 91V144H0Z" fill="' + pal[5] + '"/>' +
        '<path d="M0 126Q82 104 162 124T322 118T490 125T650 115T760 119V172H0Z" fill="' + pal[2] + '"/>' +
        '<path d="M0 151Q93 130 187 151T377 145T560 151T760 140V172H0Z" fill="' + pal[3] + '"/>' +
        '<path d="M0 164Q106 151 204 164T398 157T600 164T760 155V172H0Z" fill="' + pal[4] + '" opacity=".72"/>';
    }
    function cloud(x,y,z,cls) {
      return '<g class="mf-d01-cloud ' + (cls || '') + '" style="--mf-d01-motion-delay:-' + (Math.abs(x) % 620 / 100).toFixed(2) + 's" transform="translate(' + x + ' ' + y + ') scale(' + z + ')" fill="#fffdf6" stroke="#a8c8cb" stroke-width="1.5"><g class="mf-d01-cloud-body mf-d01-ambient"><path d="M-31 7Q-34-2-24-5Q-21-18-8-15Q0-28 12-17Q26-19 28-7Q40-2 34 8Z"/><path d="M-27 7H30" fill="none" stroke="#fff" stroke-width="2" opacity=".8"/></g></g>';
    }
    function tree(x,y,z,season,cls) {
      var leaf = season === 'autumn' ? '#d9954e' : season === 'winter' ? '#a9bbc0' : season === 'blossom' ? '#8bb968' : '#4e956a';
      var light = season === 'autumn' ? '#f0bd67' : season === 'winter' ? '#d5e3e3' : season === 'blossom' ? '#f2b8bd' : '#91c878';
      return '<g class="mf-d01-tree ' + (cls || '') + '" style="--mf-d01-motion-delay:-' + (Math.abs(x) % 440 / 100).toFixed(2) + 's" transform="translate(' + x + ' ' + y + ') scale(' + z + ')"><path d="M0 0V-61M0-29L-22-49M0-39L23-59M0-47L-4-70" fill="none" stroke="#765339" stroke-width="8" stroke-linecap="round"/><g class="mf-d01-canopy mf-d01-ambient"><path d="M-2-58Q-32-92-47-70Q-57-53-31-46Q-15-35-2-48Q10-79 31-70Q50-63 32-46Q12-35 2-49Q-4-92 9-94Q24-94 15-71" fill="' + leaf + '" stroke="#5d784c" stroke-width="2"/><circle cx="-31" cy="-65" r="14" fill="' + light + '" opacity=".9"/><circle cx="27" cy="-64" r="13" fill="' + light + '" opacity=".85"/><circle cx="1" cy="-80" r="13" fill="' + leaf + '"/><path d="M-18-50Q0-60 16-49" fill="none" stroke="#b8db8c" stroke-width="2" opacity=".7"/></g></g>';
    }
    function flower(x,y,z,color,cls) {
      color = color || '#f07b91';
      return '<g class="mf-d01-flower ' + (cls || '') + '" style="--mf-d01-bloom-delay:-' + (Math.abs(x) % 340 / 100).toFixed(2) + 's" transform="translate(' + x + ' ' + y + ') scale(' + z + ')"><path d="M0 19Q-2 8 0-5" fill="none" stroke="#397f4d" stroke-width="3" stroke-linecap="round"/><path d="M-1 10Q-12 2-16 8Q-12 16-1 14M1 6Q11-2 15 3Q12 11 1 11" fill="#68a95b" stroke="#4a8549" stroke-width="1.3"/><g class="mf-d01-bloom mf-d01-ambient"><ellipse cx="0" cy="-12" rx="4" ry="9" fill="' + color + '"/><ellipse cx="0" cy="-12" rx="4" ry="9" fill="' + color + '" transform="rotate(60 0 -12)"/><ellipse cx="0" cy="-12" rx="4" ry="9" fill="' + color + '" transform="rotate(120 0 -12)"/><circle cy="-12" r="4.3" fill="#ffd46e" stroke="#d29532" stroke-width="1"/></g></g>';
    }
    function kid(x,y,shirt,cls) {
      return '<g class="mf-d01-kid ' + (cls || '') + '" transform="translate(' + x + ' ' + y + ')"><ellipse cy="3" rx="13" ry="3.5" fill="#35554b" opacity=".25"/><path d="M-7-21L-10-2M7-21L10-2" stroke="#38534c" stroke-width="5" stroke-linecap="round"/><path d="M-10-42Q0-47 10-42L12-21H-12Z" fill="' + (shirt || '#1d8190') + '" stroke="#42675b" stroke-width="1.5"/><path d="M-9-38L-17-25M9-38L18-29" fill="none" stroke="#d49b74" stroke-width="4" stroke-linecap="round"/><circle cy="-54" r="10" fill="#dfa980" stroke="#805944" stroke-width="1.2"/><path d="M-10-56Q-7-68 2-66Q11-65 10-55L4-59L-2-56L-7-60Z" fill="#3b302d"/><circle cx="4" cy="-54" r="1.2" fill="#342b27"/><path d="M3-49Q6-47 8-49" fill="none" stroke="#9e514d" stroke-width="1.3" stroke-linecap="round"/></g>';
    }
    function butterfly(cls) {
      return '<g class="mf-d01-butterfly ' + (cls || '') + '"><g class="mf-d01-wingbeat"><g class="mf-d01-wing mf-d01-butterfly-wing-left mf-d01-ambient"><path d="M0 1Q-7-17-22-16Q-29-13-20-2Q-12 7-1 4Q-12 10-10 20Q-5 25 0 6Z" fill="#ffbf59" stroke="#8b5d37" stroke-width="1.6"/><circle cx="-18" cy="-9" r="2.5" fill="#4aa6a0"/></g><g class="mf-d01-wing mf-d01-butterfly-wing-right mf-d01-ambient"><path d="M0 1Q7-17 22-16Q29-13 20-2Q12 7 1 4Q12 10 10 20Q5 25 0 6Z" fill="#ffbf59" stroke="#8b5d37" stroke-width="1.6"/><circle cx="18" cy="-9" r="2.5" fill="#4aa6a0"/></g></g><path d="M0 0V12M0 1Q-5-8-8-9M0 1Q5-8 8-9" fill="none" stroke="#4e5a4a" stroke-width="1.5" stroke-linecap="round"/></g>';
    }
    function bird(cls) {
      return '<g class="mf-d01-bird ' + (cls || '') + '"><g class="mf-d01-wingbeat"><path class="mf-d01-wing mf-d01-bird-wing-left mf-d01-ambient" d="M0 2Q-8-10-17 2" fill="none" stroke="#344f59" stroke-width="3.5" stroke-linecap="round"/><path class="mf-d01-wing mf-d01-bird-wing-right mf-d01-ambient" d="M0 2Q8-10 17 2" fill="none" stroke="#344f59" stroke-width="3.5" stroke-linecap="round"/></g><path d="M-2 2Q0-1 3 2" fill="none" stroke="#efb34d" stroke-width="2"/></g>';
    }
    function leaf(cls,color) {
      return '<g class="mf-d01-leaf ' + (cls || '') + '"><g class="mf-d01-leaf-sway mf-d01-ambient"><path d="M0 0Q-16-11-10-25Q5-23 9-10Q12 0 0 0Z" fill="' + (color || '#d99a50') + '" stroke="#805d39" stroke-width="1.3"/><path d="M-1-1L5-17M0-7L-5-12" fill="none" stroke="#84613b" stroke-width="1"/></g></g>';
    }
    function drop(cls) {
      return '<g class="mf-d01-drop ' + (cls || '') + '"><path d="M0-13Q-9-1-9 5A9 9 0 009 5Q9-1 0-13Z" fill="#71d6e2" stroke="#247d91" stroke-width="2"/><path d="M-3 3Q-2 7 2 7" fill="none" stroke="#e7ffff" stroke-width="1.6" stroke-linecap="round"/></g>';
    }
    function book(cls) {
      return '<g class="mf-d01-book ' + (cls || '') + '"><path d="M-46-24Q-20-33 0-22V26Q-22 13-46 22Z" fill="#fff9e6" stroke="#785d42" stroke-width="2.5"/><path d="M46-24Q20-33 0-22V26Q22 13 46 22Z" fill="#fffdf1" stroke="#785d42" stroke-width="2.5"/><path d="M0-22V26M-36-13Q-20-18-8-12M8-12Q22-18 36-13M-34-3Q-20-8-8-2M8-2Q22-8 34-3" fill="none" stroke="#c9b78d" stroke-width="2" stroke-linecap="round"/></g>';
    }
    function waterline(cls) {
      return '<path class="mf-d01-waterline ' + (cls || '') + '" d="M0 0Q30-8 60 0T120 0T180 0T240 0T300 0" fill="none" stroke="#efffff" stroke-width="3" stroke-linecap="round" opacity=".8"/>';
    }
    function flowerGarden() { return flower(575,151,.8,'#ed7183') + flower(627,153,.62,'#f6c454') + flower(685,151,.7,'#a977ca'); }
    function mountainScene(mode) {
      return base(mode || 'day') + cloud(145,38,.78,'mf-d01-cloud-one') + cloud(454,50,.62,'mf-d01-cloud-two');
    }
    if (s === 'd01-gratitude') {
      b = mountainScene('spring') + tree(650,146,.82,'blossom','mf-d01-giving-tree') +
        '<path d="M0 145Q115 132 229 149T458 145T760 142V172H0Z" fill="#5f9f61"/>' +
        '<g class="mf-d01-seed"><ellipse cx="278" cy="145" rx="7" ry="4" fill="#9b6c3f"/><path d="M278 145Q276 153 270 158M278 145Q282 153 288 158" fill="none" stroke="#bd9864" stroke-width="2"/></g>' +
        flower(280,143,1.12,'#ed6f8c','mf-d01-gratitude-flower') + flower(337,146,.66,'#f4c257') + flower(388,144,.82,'#9e7cce') +
        '<path d="M290 122C352 73 428 84 488 57" class="mf-d01-route mf-d01-gratitude-path"/><g class="mf-d01-gratitude-butterfly">' + butterfly('') + '</g>' + bird('mf-d01-gratitude-bird') +
        '<path d="M221 136Q247 116 269 133" fill="none" stroke="#f7e9a8" stroke-width="2" stroke-dasharray="3 5"/>';
    } else if (s === 'd01-wonder') {
      b = mountainScene('day') + '<path d="M0 143Q142 114 256 144T490 139T760 132V172H0Z" fill="#6cae69"/>' +
        tree(690,151,.64,'spring') + flower(622,148,1.05,'#ed7590','mf-d01-wonder-flower') + flower(578,151,.6,'#f2c451') +
        kid(104,151,'#197c91','mf-d01-wonder-child') +
        '<path class="mf-d01-route mf-d01-wonder-path" d="M152 116C225 62 332 70 410 112S532 113 610 68"/>' +
        '<g class="mf-d01-wonder-glass"><circle r="17" fill="#e3fbff" fill-opacity=".55" stroke="#fff" stroke-width="4"/><path d="M12 12L27 27" stroke="#75573c" stroke-width="6" stroke-linecap="round"/><circle r="5" fill="none" stroke="#58a7a7" stroke-width="1.5"/></g>' +
        '<path d="M590 132Q622 118 653 133" fill="none" stroke="#f9e9a1" stroke-width="2" stroke-dasharray="3 5"/>' + butterfly('mf-d01-wonder-butterfly');
    } else if (s === 'd01-compare') {
      b = '<defs><linearGradient id="mfD01CardA" x2="0" y2="1"><stop stop-color="#bce9f5"/><stop offset="1" stop-color="#eff6dc"/></linearGradient><linearGradient id="mfD01CardB" x2="0" y2="1"><stop stop-color="#fff0cc"/><stop offset="1" stop-color="#d8e9bf"/></linearGradient></defs>' +
        '<rect width="760" height="172" rx="14" fill="#f9f5e7"/><g class="mf-d01-compare-card card-0"><rect x="10" y="12" width="238" height="148" rx="14" fill="url(#mfD01CardA)" stroke="#86b6b4" stroke-width="2"/><path d="M20 127L81 46 127 111 164 59 238 130V155H20Z" fill="#79a59d"/><path d="M21 135Q66 112 111 138T235 130V159H21Z" fill="#81b36f"/><path d="M72 153Q115 129 145 151" fill="none" stroke="#6bc1d0" stroke-width="7"/></g>' +
        '<g class="mf-d01-compare-card card-1"><rect x="261" y="12" width="238" height="148" rx="14" fill="url(#mfD01CardB)" stroke="#d9b37a" stroke-width="2"/><path d="M270 143H490" stroke="#7ca766" stroke-width="12" stroke-linecap="round"/><g transform="translate(339 118)">' + flower(0,0,.9,'#e77487') + '</g><path d="M405 144V93M405 111L382 99M405 120L431 100M405 104L425 86" fill="none" stroke="#785739" stroke-width="5" stroke-linecap="round"/><path d="M382 99L388 104 380 105M431 100L423 104 428 109M425 86L416 90 423 94" fill="#735335"/></g>' +
        '<g class="mf-d01-compare-card card-2"><rect x="512" y="12" width="238" height="148" rx="14" fill="#eef6f5" stroke="#9ebabb" stroke-width="2"/><g transform="translate(572 145) scale(.55)"><path d="M0 0V-65" stroke="#765339" stroke-width="9"/><circle cx="0" cy="-76" r="29" fill="#83b870"/><circle cx="-24" cy="-69" r="20" fill="#a2cb78"/></g><g transform="translate(685 145) scale(.55)"><path d="M0 0V-65" stroke="#775c49" stroke-width="8"/><path d="M-34-78Q0-111 34-78Q42-55 0-53Q-42-55-34-78Z" fill="#d9e7e7" stroke="#b6cbcf" stroke-width="2"/><circle cx="0" cy="-81" r="21" fill="#eef6f6"/></g><path d="M528 147H735" stroke="#8caf88" stroke-width="8"/></g>' +
        '<path d="M248 85H260M499 85H511" stroke="#d19b43" stroke-width="4" stroke-linecap="round"/>';
    } else if (s === 'd01-observe') {
      b = mountainScene('spring') + '<path d="M0 144Q138 128 272 146T520 141T760 137V172H0Z" fill="#6daa62"/>' +
        flower(375,150,1.05,'#e86f8d','mf-d01-observe-flower') + flower(439,151,.72,'#f6cb5c') +
        '<path class="mf-d01-route mf-d01-observe-path" d="M145 93C213 55 304 63 365 102S468 89 521 55"/>' + kid(126,151,'#df9a36','mf-d01-observer') +
        '<g class="mf-d01-observe-glass"><circle r="18" fill="#d9fcff" fill-opacity=".64" stroke="#fff" stroke-width="4"/><path d="M13 13L30 30" stroke="#71533a" stroke-width="6" stroke-linecap="round"/></g>' +
        '<g class="mf-d01-notebook" transform="translate(570 132) rotate(-7)"><rect x="-25" y="-19" width="55" height="38" rx="5" fill="#fff6dc" stroke="#8d6d47" stroke-width="2"/><path d="M-15-9H20M-15 0H15M-15 9H8" stroke="#91b8a2" stroke-width="2" stroke-linecap="round"/></g>' +
        '<g class="mf-d01-observe-ant"><ellipse rx="5" ry="3" fill="#43352e"/><circle cx="-5" cy="-1" r="2.8" fill="#543a30"/><circle cx="5" cy="-1" r="2.8" fill="#543a30"/><path d="M-4 2L-9 7M0 2V8M4 2L9 7" stroke="#50372d" stroke-width="1.5"/></g>';
    } else if (s === 'd01-why') {
      b = '<defs><linearGradient id="mfD01Room" x2="0" y2="1"><stop stop-color="#f4e2bc"/><stop offset="1" stop-color="#f8f2df"/></linearGradient></defs><rect width="760" height="172" rx="14" fill="url(#mfD01Room)"/><path d="M0 135H760" stroke="#9b754f" stroke-width="5"/><rect x="29" y="28" width="149" height="105" rx="10" fill="#d7ece1" stroke="#9a7952" stroke-width="4"/><path d="M103 29V133" stroke="#9a7952" stroke-width="3"/><circle cx="93" cy="80" r="4" fill="#c48b40"/><circle cx="120" cy="57" r="21" fill="#ffe18d"/><path d="M120 21V13M120 101V93M84 57H76M164 57H156M95 32L89 26M151 88L145 82" stroke="#d9a244" stroke-width="3" stroke-linecap="round"/><path d="M196 135Q277 118 352 135T510 131T760 135V172H196Z" fill="#b6d49d"/><g class="mf-d01-routine-loop"><path d="M230 73C275 26 348 30 369 76S342 131 291 114" fill="none" stroke="#77a9a0" stroke-width="4" stroke-dasharray="5 7"/><circle cx="232" cy="73" r="17" fill="#fff8e5" stroke="#74a79f" stroke-width="2"/><circle cx="371" cy="76" r="17" fill="#fff8e5" stroke="#74a79f" stroke-width="2"/><circle cx="295" cy="115" r="17" fill="#fff8e5" stroke="#74a79f" stroke-width="2"/><path d="M223 78L232 62 241 78ZM364 82V69H378V82ZM286 118L295 105 304 118Z" fill="#e5ad54" stroke="#805c37" stroke-width="1.5"/></g>' +
        kid(579,146,'#1e8391','mf-d01-habit-child') +
        '<g class="mf-d01-why-bubble"><path d="M466 25Q466 16 479 16H548Q561 16 561 29V53Q561 66 548 66H504L486 79V66H479Q466 66 466 53Z" fill="#fffefa" stroke="#d09b40" stroke-width="3"/><text x="514" y="43" text-anchor="middle" font-size="30" font-weight="900" fill="#bf6e4b" direction="rtl">؟</text></g>';
    } else if (s === 'd01-water') {
      b = mountainScene('water') + '<path d="M0 136Q111 119 230 139T451 133T760 128V172H0Z" fill="#66a66f"/><path d="M235 83Q300 106 331 117T435 137T566 150T760 143" fill="none" stroke="url(#mfD01Water)" stroke-width="25" stroke-linecap="round"/><path d="M235 83Q300 106 331 117T435 137T566 150T760 143" class="mf-d01-water-glint mf-d01-ambient" fill="none" stroke="#f4ffff" stroke-width="4" stroke-linecap="round" opacity=".42"/><path d="M235 83Q300 106 331 117T435 137T566 150T760 143" fill="none" stroke="#d8ffff" stroke-width="3" stroke-linecap="round" stroke-dasharray="5 9" class="mf-d01-water-current"/>' +
        '<path d="M219 82Q238 49 256 82" fill="#c6d8d5" stroke="#6e9997" stroke-width="2"/><path d="M239 81V110" stroke="#51bbd1" stroke-width="8" stroke-linecap="round"/><g class="mf-d01-water-drop-token">' + drop('') + '</g>' +
        '<path d="M574 119V146Q574 154 585 154H629Q640 154 640 146V119Z" fill="#fff8e4" stroke="#9c805a" stroke-width="3"/><path d="M583 127H631" stroke="#55b6c5" stroke-width="12"/><path d="M640 125Q657 119 657 131V142Q657 150 640 147" fill="none" stroke="#9c805a" stroke-width="4"/>' + kid(686,151,'#db923c','mf-d01-water-child') +
        '<path class="mf-d01-water-route mf-d01-route" d="M238 70C335 55 414 90 490 112S586 124 619 135"/>';
    } else if (s === 'd01-worldbook') {
      b = mountainScene('spring') + '<path d="M0 143Q140 127 280 145T520 137T760 143V172H0Z" fill="#5d9f68"/>' + tree(142,153,.68,'blossom') + flowerGarden() +
        '<path d="M252 159V77Q252 20 380 13Q508 20 508 77V159" fill="none" stroke="#bc9563" stroke-width="11" opacity=".85"/><path d="M264 157V79Q264 33 380 24Q496 33 496 79V157" fill="none" stroke="#f5e4c3" stroke-width="3"/>' +
        '<g class="mf-d01-worldbook-book" transform="translate(380 120)">' + book('') + '</g>' +
        '<path class="mf-d01-ink-path mf-d01-route" d="M336 112C305 81 319 54 357 48S404 75 437 51"/><g class="mf-d01-ink-star"><path d="M0-10L3-3 10 0 3 3 0 10-3 3-10 0-3-3Z" fill="#ffd668" stroke="#fff5ca" stroke-width="2"/></g>';
    } else if (s === 'd01-sprout' || s === 'd01-false-sprout') {
      b = '<defs><linearGradient id="mfD01Soil" x2="0" y2="1"><stop stop-color="#77533a"/><stop offset="1" stop-color="#49392f"/></linearGradient></defs><rect width="760" height="172" fill="#bde9fa"/><circle cx="659" cy="30" r="19" fill="#ffe18a"/><path d="M0 79Q140 66 285 81T560 76T760 77V172H0Z" fill="#80bd72"/><path d="M0 91Q178 85 320 92T590 88T760 91V172H0Z" fill="url(#mfD01Soil)"/><path d="M0 84Q100 80 170 86T335 82T500 88T760 82" fill="none" stroke="#523c2f" stroke-width="8"/>' +
        '<g class="mf-d01-rock-left"><path d="M244 81L257 53 286 47 315 66 320 88Z" fill="#8d9992" stroke="#5c6a68" stroke-width="3"/><path d="M260 62L281 54 299 65" fill="none" stroke="#bec9bd" stroke-width="3"/></g><g class="mf-d01-rock-right"><path d="M440 84L452 57 480 51 513 67 527 86Z" fill="#8e9b94" stroke="#5c6966" stroke-width="3"/><path d="M458 65L480 58 500 69" fill="none" stroke="#c4d0c5" stroke-width="3"/></g>' +
        '<ellipse cx="382" cy="130" rx="9" ry="6" fill="#e0bd74" stroke="#695137" stroke-width="2"/><path class="mf-d01-root" d="M382 135Q376 149 366 160M382 135Q389 148 399 158M380 140Q375 152 377 162M384 140Q392 150 390 164" fill="none" stroke="#e7ca8b" stroke-width="2"/>' +
        '<g class="mf-d01-sprout-stalk"><path d="M382 126Q376 106 383 82Q389 64 383 45" fill="none" stroke="#27824f" stroke-width="7" stroke-linecap="round"/><path d="M382 93Q354 84 347 65Q369 60 383 82M384 77Q410 72 421 51Q400 48 383 66" fill="#70ba59" stroke="#3a874d" stroke-width="2"/><path d="M383 55Q377 39 384 27" fill="none" stroke="#399456" stroke-width="5" stroke-linecap="round"/><path d="M383 32Q364 17 353 28Q363 42 383 39Q399 18 412 26Q405 40 384 41" fill="#87c957" stroke="#4d9149" stroke-width="2"/></g>' +
        '<path class="mf-d01-rock-crack" d="M320 82L345 79 359 85 375 80 389 86 407 80 422 85 440 82" fill="none" stroke="#ead99f" stroke-width="3" stroke-linecap="round"/>' +
        (s === 'd01-false-sprout' ? '<g class="mf-d01-answer-x"><circle cx="129" cy="52" r="22" fill="#fff7e9" stroke="#d65357" stroke-width="4"/><path d="M119 42L139 62M139 42L119 62" stroke="#d65357" stroke-width="5" stroke-linecap="round"/></g>' : '');
    } else if (s === 'd01-butterfly-rain') {
      b = '<defs><linearGradient id="mfD01Pond" x2="0" y2="1"><stop stop-color="#80d4d4"/><stop offset="1" stop-color="#348a9a"/></linearGradient></defs><rect width="760" height="172" fill="#d5f1f4"/><path d="M0 90Q120 64 234 93T470 89T760 94V172H0Z" fill="url(#mfD01Pond)"/><path d="M0 86Q123 59 234 88T470 84T760 89" fill="none" stroke="#f1ffff" stroke-width="4"/><path d="M0 157Q98 144 194 160T382 156" fill="none" stroke="#65a866" stroke-width="25"/><path d="M608 155Q661 130 760 151V172H608Z" fill="#69a769"/><path d="M176 94Q174 63 194 46M172 63Q156 54 148 58M190 55Q202 42 211 47" fill="none" stroke="#468b59" stroke-width="5" stroke-linecap="round"/><g class="mf-d01-ripples"><ellipse class="ripple-one" cx="385" cy="112" rx="22" ry="6" fill="none" stroke="#e6ffff" stroke-width="2"/><ellipse class="ripple-two" cx="385" cy="112" rx="35" ry="10" fill="none" stroke="#d0ffff" stroke-width="2"/><ellipse class="ripple-three" cx="385" cy="112" rx="49" ry="14" fill="none" stroke="#b7f4f7" stroke-width="1.5"/></g>' +
        '<path class="mf-d01-rain-path mf-d01-route" d="M373 17C365 44 390 63 385 99"/><g class="mf-d01-rain-token">' + drop('') + '</g><path class="mf-d01-butterfly-path mf-d01-route" d="M90 79C181 25 253 44 306 78S457 62 592 37"/>' + butterfly('mf-d01-flying-butterfly') + flower(95,154,.8,'#e97791');
    } else if (s === 'd01-quiet-world') {
      b = '<rect width="760" height="172" rx="14" fill="#d6f1f6"/><rect y="75" width="760" height="97" fill="#82cfd0"/><path d="M0 81Q119 68 248 82T490 79T760 82" fill="none" stroke="#f5ffff" stroke-width="4"/><path d="M0 147Q133 131 252 147T520 144T760 151V172H0Z" fill="#665746"/><path d="M0 135Q84 126 152 138T296 135" fill="none" stroke="#66a95d" stroke-width="8"/><path d="M89 133V102M89 113L76 103M89 110L104 96" fill="none" stroke="#4b9250" stroke-width="4" stroke-linecap="round"/>' +
        cloud(150,32,.8,'mf-d01-quiet-cloud') + '<g class="mf-d01-underwater"><path d="M42 120Q58 103 75 120Q58 139 42 120Z" fill="#f7a650" stroke="#315f73" stroke-width="2"/><path d="M42 120L29 111V129Z" fill="#ee9750" stroke="#315f73" stroke-width="2"/><circle cx="66" cy="118" r="2" fill="#183a4d"/><path d="M196 124Q211 111 226 124Q211 139 196 124Z" fill="#ffd067" stroke="#376d75" stroke-width="2"/><path d="M196 124L185 116V132Z" fill="#f4b951" stroke="#376d75" stroke-width="2"/></g>' +
        '<g class="mf-d01-underground-bug"><ellipse cx="437" cy="150" rx="10" ry="6" fill="#5a3e30"/><circle cx="427" cy="148" r="4" fill="#694a38"/><path d="M430 153L424 160M437 155V163M444 153L451 160" stroke="#533a2e" stroke-width="2"/><path d="M426 146L422 141M431 145L433 139" stroke="#533a2e" stroke-width="1.4"/></g>' +
        '<path d="M294 44Q317 24 338 44T380 44" fill="none" stroke="#f9ffff" stroke-width="2" opacity=".7"/><path d="M540 129Q555 119 570 129" fill="none" stroke="#d6ffff" stroke-width="2"/>';
    } else if (s === 'd01-wind-web-dew') {
      b = mountainScene('spring') + '<path d="M0 143Q126 127 250 148T506 140T760 143V172H0Z" fill="#5fa766"/>' +
        '<path d="M0 138Q104 121 208 140T417 135T636 139" fill="none" stroke="#b6d782" stroke-width="4"/>' +
        '<path d="M422 120Q410 89 424 58M422 91L403 76M422 82L441 66M422 72L410 57M422 98L441 88" fill="none" stroke="#d6e5e7" stroke-width="2"/><path d="M411 72Q430 76 440 66M403 76Q422 82 441 88M410 57Q420 66 424 58" fill="none" stroke="#fff" stroke-width="1.6"/>' +
        '<g class="mf-d01-spider"><circle r="5" fill="#44362f"/><path d="M-4-3L-10-8M-5 0L-11 1M-3 3L-8 8M4-3L10-8M5 0L11 1M3 3L8 8" stroke="#44362f" stroke-width="1.7"/></g>' +
        '<path class="mf-d01-spider-path mf-d01-route" d="M405 93C422 81 430 70 422 60"/>' + drop('mf-d01-dew-drop') +
        '<g class="mf-d01-wind-lines"><path d="M66 58Q145 39 212 53M97 72Q184 54 249 68M62 86Q118 75 158 83" fill="none" stroke="#f7ffff" stroke-width="2.3" stroke-linecap="round" opacity=".75"/></g>';
    } else if (s === 'd01-night-day') {
      b = '<rect width="760" height="172" rx="14" fill="#ecf3ee"/><g class="mf-d01-time-night"><rect x="8" y="9" width="239" height="154" rx="12" fill="#26345f"/><circle cx="199" cy="37" r="16" fill="#fff0b8"/><circle cx="205" cy="31" r="15" fill="#26345f"/><circle cx="68" cy="38" r="2" fill="#fff"/><circle cx="126" cy="23" r="1.8" fill="#fff"/><path d="M12 119Q76 93 132 119T243 114V161H12Z" fill="#496b72"/><path d="M36 140V104M37 116L22 108M37 112L52 103" stroke="#7db376" stroke-width="4"/></g>' +
        '<g class="mf-d01-time-dawn"><rect x="260" y="9" width="239" height="154" rx="12" fill="#d8eaf0"/><circle class="mf-d01-rising-sun" cx="379" cy="118" r="22" fill="#ffd56b"/><path d="M266 120Q325 93 381 120T493 116V161H266Z" fill="#82b389"/><path d="M283 142H477" stroke="#4e9668" stroke-width="8"/></g>' +
        '<g class="mf-d01-time-dew"><rect x="512" y="9" width="239" height="154" rx="12" fill="#d6eff4"/><circle cx="697" cy="36" r="18" fill="#ffe28a"/><path d="M518 119Q577 92 632 119T745 116V161H518Z" fill="#7fba78"/><path d="M594 137V83M594 100L577 89M594 95L611 81" stroke="#4a9258" stroke-width="5"/><g class="mf-d01-morning-dew"><circle cx="583" cy="97" r="4" fill="#dfffff" stroke="#7dc4d0" stroke-width="1.5"/><circle cx="608" cy="86" r="3.4" fill="#e7ffff" stroke="#7dc4d0" stroke-width="1.5"/></g></g>' +
        '<path d="M248 86H261M500 86H513" stroke="#d0a14a" stroke-width="4" stroke-linecap="round"/>';
    } else if (s === 'd01-true-observation') {
      b = mountainScene('day') + '<path d="M0 144Q136 121 271 144T502 139T760 142V172H0Z" fill="#65aa6a"/>' +
        kid(190,151,'#207f91','mf-d01-evidence-child') + flower(503,151,.94,'#e8758b') + tree(628,151,.58,'spring') +
        '<path d="M226 91C302 44 401 58 499 103" class="mf-d01-route mf-d01-evidence-path"/><g class="mf-d01-answer-check"><circle cx="587" cy="57" r="22" fill="#f4ffea" stroke="#469d64" stroke-width="4"/><path d="M576 57L584 65L600 47" fill="none" stroke="#338d55" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></g>';
    } else if (s === 'd01-silent-creations') {
      b = '<rect width="760" height="172" rx="14" fill="#f1f6e9"/><g class="mf-d01-silent-night"><rect x="12" y="12" width="231" height="148" rx="13" fill="#34446d"/><circle cx="190" cy="36" r="15" fill="#fff0ba"/><circle cx="196" cy="31" r="14" fill="#34446d"/><path d="M18 121Q70 99 126 120T237 116V156H18Z" fill="#6c827e"/><text x="130" y="145" font-size="23" fill="#fff8dc">✦</text></g>' +
        '<g class="mf-d01-silent-day"><rect x="264" y="12" width="231" height="148" rx="13" fill="#bfe9f4"/><circle cx="444" cy="37" r="18" fill="#ffe184"/><path d="M269 119Q327 97 380 119T489 116V156H269Z" fill="#78ae70"/><path d="M282 65Q296 50 309 65T337 65" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/></g>' +
        '<g class="mf-d01-silent-dew"><rect x="516" y="12" width="231" height="148" rx="13" fill="#d8f0eb"/><path d="M521 122Q580 101 632 122T741 117V156H521Z" fill="#76b574"/><path d="M627 138V79M627 101L610 91M627 95L643 82" stroke="#4e9257" stroke-width="5"/><circle cx="613" cy="92" r="5" fill="#eaffff" stroke="#70bac5" stroke-width="1.5"/><circle cx="641" cy="83" r="4" fill="#eaffff" stroke="#70bac5" stroke-width="1.5"/></g>' +
        '<path d="M244 86H263M495 86H515" stroke="#d0a34d" stroke-width="4"/>';
    } else if (s === 'd01-knowledge') {
      b = mountainScene('spring') + '<path d="M0 143Q146 124 288 144T533 139T760 139V172H0Z" fill="#67aa68"/>' + tree(664,153,.56,'spring') + flower(408,151,.82,'#ec758c') + flower(453,151,.67,'#f4ca57') +
        kid(132,151,'#1a8092','mf-d01-researcher') + '<g class="mf-d01-open-notes" transform="translate(231 131)">' + book('') + '</g>' +
        '<path class="mf-d01-route mf-d01-knowledge-path" d="M170 103C244 59 329 70 404 111"/><g class="mf-d01-knowledge-glass"><circle r="15" fill="#ddfcff" fill-opacity=".55" stroke="#fff" stroke-width="4"/><path d="M11 11L25 25" stroke="#775b3e" stroke-width="5" stroke-linecap="round"/></g>';
    } else if (s === 'd01-theatre-world') {
      b = mountainScene('day') + '<path d="M0 144Q124 120 261 145T492 137T760 143V172H0Z" fill="#62a86a"/>' +
        tree(112,153,.62,'blossom') + tree(650,153,.69,'spring') + flowerGarden() +
        '<path d="M247 159V82Q247 16 380 9Q513 16 513 82V159" fill="none" stroke="#d4ad78" stroke-width="10"/><path d="M260 159V83Q260 30 380 22Q500 30 500 83V159" fill="none" stroke="#fff7df" stroke-width="3"/>' +
        kid(379,151,'#df963a','mf-d01-world-viewer') + '<g class="mf-d01-view-rays"><path d="M378 77L295 40M380 75L380 28M383 77L465 41M370 80L281 73M390 80L480 73" stroke="#fff6c9" stroke-width="3" stroke-dasharray="4 7" opacity=".82"/></g>' +
        '<path class="mf-d01-theatre-bird-path mf-d01-route" d="M192 48C278 18 398 45 518 27"/><path class="mf-d01-theatre-butterfly-path mf-d01-route" d="M258 84C311 53 424 65 482 89"/>' +
        butterfly('mf-d01-world-butterfly') + bird('mf-d01-world-bird');
    } else if (s === 'd01-thinking-stop') {
      b = mountainScene('water') + '<path d="M0 143Q118 125 246 146T498 138T760 143V172H0Z" fill="#6aaa70"/><path d="M0 158Q120 144 235 159T450 153" fill="none" stroke="#54b9c7" stroke-width="11"/>' +
        '<g class="mf-d01-big-dew"><circle cx="382" cy="91" r="33" fill="#d9fbff" fill-opacity=".8" stroke="#fff" stroke-width="5"/><path d="M370 91Q381 68 394 91Q399 108 382 114Q366 108 370 91Z" fill="#8cdae4" stroke="#338aa0" stroke-width="2"/><path d="M375 90Q378 82 383 81" stroke="#fff" stroke-width="3" stroke-linecap="round"/></g>' +
        '<g class="mf-d01-magnify"><circle r="20" fill="#f6ffff" fill-opacity=".28" stroke="#fff" stroke-width="5"/><path d="M14 14L34 34" stroke="#75573b" stroke-width="7" stroke-linecap="round"/><circle cx="-4" cy="-5" r="5" fill="#ffe27a"/></g>' +
        '<path class="mf-d01-route mf-d01-think-path" d="M215 112C280 45 356 43 416 81S507 115 560 69"/><g class="mf-d01-question-spark"><path d="M0-12L4-4 12 0 4 4 0 12-4 4-12 0-4-4Z" fill="#ffd46d" stroke="#fff6c6" stroke-width="2"/></g>';
    } else if (s === 'd01-world-page') {
      b = mountainScene('spring') + '<path d="M0 142Q100 125 217 144T450 138T760 141V172H0Z" fill="#65a96b"/>' +
        tree(116,153,.56,'spring') + tree(647,154,.58,'blossom') + flower(210,151,.7,'#eb748d') +
        '<g class="mf-d01-world-sheet"><path d="M252 150Q317 114 380 145V160Q317 135 252 161ZM380 145Q445 114 508 150V161Q445 135 380 160Z" fill="#fff8e6" stroke="#9b815c" stroke-width="2.5"/><path d="M380 145V159" stroke="#c6b087" stroke-width="2"/><path d="M271 151Q316 133 352 149M407 148Q451 132 490 151" fill="none" stroke="#80b889" stroke-width="2"/></g>' +
        '<path class="mf-d01-world-page-path mf-d01-route" d="M380 128C332 100 300 77 277 53M380 128C428 100 460 77 484 52"/><g class="mf-d01-writing-star"><path d="M0-10L3-3 10 0 3 3 0 10-3 3-10 0-3-3Z" fill="#ffd46f"/></g>';
    } else if (s === 'd01-opposites') {
      b = '<rect width="760" height="172" rx="14" fill="#f7f4e8"/><g class="mf-d01-antonym-card card-0"><rect x="10" y="13" width="177" height="146" rx="13" fill="#fff4d8" stroke="#d6bd83" stroke-width="2"/><g transform="translate(89 126)">' + flower(0,0,.9,'#ed7088') + '</g><path d="M138 137V74M138 92L120 81M138 106L155 89" stroke="#78563a" stroke-width="5"/><path d="M120 81L126 88 116 87M155 89L147 92 152 99" fill="#735438"/><circle cx="70" cy="50" r="18" fill="#fff"/><path d="M62 53Q70 39 78 53" fill="none" stroke="#3d9b67" stroke-width="3"/></g>' +
        '<g class="mf-d01-antonym-card card-1"><rect x="198" y="13" width="177" height="146" rx="13" fill="#d9f0f7" stroke="#9bbfc1" stroke-width="2"/><circle cx="336" cy="43" r="16" fill="#ffe285"/><path d="M204 120Q267 95 369 120V158H204Z" fill="#72ab70"/><path d="M204 47Q256 28 295 44" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round"/><path d="M211 78L230 58M230 78L211 58" stroke="#638d9d" stroke-width="3"/></g>' +
        '<g class="mf-d01-antonym-card card-2"><rect x="386" y="13" width="177" height="146" rx="13" fill="#eef6ec" stroke="#b2c99c" stroke-width="2"/><path d="M472 39V131" stroke="#8b7956" stroke-width="4"/><path d="M448 49H496M453 69H491M458 89H486" stroke="#d49d4f" stroke-width="4"/><path d="M448 127H496" stroke="#8b7956" stroke-width="4"/><path d="M448 44L472 31L496 44" fill="#8bbd77"/></g>' +
        '<g class="mf-d01-antonym-card card-3"><rect x="574" y="13" width="176" height="146" rx="13" fill="#e9f4f2" stroke="#a6c9bd" stroke-width="2"/><circle cx="618" cy="80" r="19" fill="#ffd581"/><path d="M604 81Q618 96 632 81" fill="none" stroke="#966344" stroke-width="3" stroke-linecap="round"/><circle cx="700" cy="80" r="19" fill="#c8e7ef"/><path d="M687 88Q700 72 713 88" fill="none" stroke="#557f8d" stroke-width="3" stroke-linecap="round"/><path d="M656 62V101" stroke="#c2a36a" stroke-width="2" stroke-dasharray="3 5"/></g>' +
        '<path d="M187 86H198M375 86H386M563 86H574" stroke="#d1a449" stroke-width="4"/>';
    } else if (s === 'd01-words-in-life') {
      b = '<rect width="760" height="172" rx="14" fill="#f3f7ee"/><g class="mf-d01-word-card card-0"><rect x="10" y="12" width="238" height="148" rx="13" fill="#ecf3f4" stroke="#aac2c4" stroke-width="2"/><path d="M19 128Q92 107 164 130T238 127V157H19Z" fill="#8fb889"/><circle cx="87" cy="62" r="22" fill="#fff3ce"/><path d="M68 63Q88 83 107 63" fill="none" stroke="#9a6c4b" stroke-width="3"/><circle cx="172" cy="62" r="22" fill="#d7e7eb"/><path d="M152 70Q172 48 192 70" fill="none" stroke="#5e7781" stroke-width="3"/><path d="M127 57H135" stroke="#d0a04d" stroke-width="4"/></g>' +
        '<g class="mf-d01-word-card card-1"><rect x="261" y="12" width="238" height="148" rx="13" fill="#fff2df" stroke="#d1b181" stroke-width="2"/><path d="M271 139H489" stroke="#72a76a" stroke-width="14"/><g transform="translate(347 118)">' + flower(0,0,.95,'#e96d85') + '</g><path d="M414 140V87M414 106L396 94M414 113L436 98" fill="none" stroke="#7a593c" stroke-width="5"/><path d="M396 94L403 101 392 100M436 98L428 102 433 109" fill="#745539"/></g>' +
        '<g class="mf-d01-word-card card-2"><rect x="512" y="12" width="238" height="148" rx="13" fill="#e5f2f5" stroke="#96b9c2" stroke-width="2"/><path d="M530 125C562 86 590 64 619 61" fill="none" stroke="#6aa3a9" stroke-width="2" stroke-dasharray="4 6"/><g class="mf-d01-dragonfly"><path d="M0 0L-10-12M0 0L10-12M0 0L-12 10M0 0L12 10" stroke="#abdde0" stroke-width="4"/><ellipse rx="9" ry="3" fill="#317c87"/><circle cx="9" cy="0" r="3" fill="#324f56"/></g><path d="M550 131H718" stroke="#74a96e" stroke-width="8"/><path d="M720 129V52" stroke="#90b2b5" stroke-width="2" stroke-dasharray="4 5"/></g>' +
        '<path d="M248 86H261M499 86H512" stroke="#d1a449" stroke-width="4"/>';
    } else if (s === 'd01-antonym-pairs') {
      b = '<rect width="760" height="172" rx="14" fill="#f6f4e9"/><g class="mf-d01-pair-card card-0"><rect x="10" y="12" width="238" height="148" rx="13" fill="#e8f3f6" stroke="#a6c4c5" stroke-width="2"/><path d="M32 125H225" stroke="#7bac73" stroke-width="10"/><path d="M75 124V75M75 77L58 93M75 77L94 94" stroke="#725339" stroke-width="5"/><path d="M180 125V104M180 106L170 114M180 106L191 113" stroke="#725339" stroke-width="5"/><circle cx="75" cy="68" r="11" fill="#ed9d65"/><circle cx="180" cy="97" r="8" fill="#f1c45c"/></g>' +
        '<g class="mf-d01-pair-card card-1"><rect x="261" y="12" width="238" height="148" rx="13" fill="#e2e9f4" stroke="#a5b4cf" stroke-width="2"/><path d="M272 132H488" stroke="#8b8d82" stroke-width="8"/><path d="M294 123V66M294 84L275 72M294 80L312 64" stroke="#78553c" stroke-width="4"/><circle cx="443" cy="54" r="20" fill="#ffe38b"/><path d="M269 35H326" stroke="#fff" stroke-width="8" stroke-linecap="round"/><path d="M411 111Q442 92 480 110" fill="none" stroke="#455779" stroke-width="4"/></g>' +
        '<g class="mf-d01-pair-card card-2"><rect x="512" y="12" width="238" height="148" rx="13" fill="#fff1d7" stroke="#d1b37c" stroke-width="2"/><path d="M626 133V53" stroke="#84694e" stroke-width="5"/><path d="M609 125H643M613 108H639M617 91H635M621 74H631" stroke="#db9350" stroke-width="5"/><path d="M595 132Q626 115 657 132" fill="none" stroke="#5aa3b4" stroke-width="5"/><path d="M578 44Q601 26 621 44T663 44" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/></g>' +
        '<path d="M248 86H261M499 86H512" stroke="#d1a449" stroke-width="4"/>';
    } else if (s === 'd01-lake-look' || s === 'd01-lake-links') {
      b = '<defs><linearGradient id="mfD01Lake" x2="0" y2="1"><stop stop-color="#83d1d8"/><stop offset="1" stop-color="#328f9c"/></linearGradient></defs><rect width="760" height="172" fill="#b9e4ed"/><circle cx="667" cy="30" r="18" fill="#ffe390"/><path d="M0 106L74 39 132 100 218 20 301 102 377 45 465 105 566 35 653 97 710 51 760 79V138H0Z" fill="#7f9e92"/><path d="M0 119Q106 97 208 117T412 113T618 121T760 108V172H0Z" fill="#78ad74"/><path d="M67 111Q239 92 366 110T630 105T760 110V172H67Z" fill="url(#mfD01Lake)"/><path d="M112 119Q230 105 355 120M209 139Q336 123 461 139M392 115Q507 103 629 117" fill="none" stroke="#d8ffff" stroke-width="2" opacity=".72"/><path d="M0 158Q105 135 203 159T395 154T570 160T760 151V172H0Z" fill="#54a765"/><path d="M73 150L116 137 167 148" fill="none" stroke="#8b6341" stroke-width="10" stroke-linecap="round"/><path d="M47 154V123M47 136L34 127M47 133L60 119" stroke="#449157" stroke-width="4"/><g class="mf-d01-deer"><ellipse cx="0" cy="-13" rx="17" ry="8" fill="#b77b46" stroke="#704c34" stroke-width="1.5"/><path d="M13-15L23-25 31-21 27-12 18-10M-10-8L-13 5M0-7L1 6M10-8L12 4" fill="none" stroke="#704c34" stroke-width="3.5" stroke-linecap="round"/><circle cx="26" cy="-23" r="2" fill="#3b3029"/><path d="M27-29L30-39M27-32L20-39M30-39L34-44M20-39L18-44" fill="none" stroke="#6f4b35" stroke-width="2.3" stroke-linecap="round"/></g><g class="mf-d01-lake-focus"><circle r="24" fill="none" stroke="#fff7c5" stroke-width="3" stroke-dasharray="4 5"/><circle r="7" fill="#fff5ca" fill-opacity=".65"/></g>' +
        (s === 'd01-lake-links' ? '<path class="mf-d01-lake-water-path mf-d01-route" d="M218 63C243 85 258 94 283 103S352 118 398 124"/><g class="mf-d01-lake-drop">' + drop('') + '</g><path class="mf-d01-deer-path mf-d01-route" d="M607 107C580 121 551 130 519 140"/>' : '<path class="mf-d01-lake-focus-path mf-d01-route" d="M96 75C230 42 334 88 449 72S596 55 668 91"/>');
    } else if (s === 'd01-choose-theme') {
      b = mountainScene('spring') + '<path d="M0 143Q124 126 260 144T511 137T760 143V172H0Z" fill="#67a96d"/>' +
        kid(143,151,'#208293','mf-d01-theme-child') + '<g class="mf-d01-theme-book" transform="translate(308 128)">' + book('') + '</g>' +
        '<path d="M371 111C396 80 443 67 474 48" class="mf-d01-route mf-d01-theme-path"/><g class="mf-d01-theme-cloud" transform="translate(526 34)"><path d="M-39 8Q-44-4-30-8Q-26-22-10-16Q2-31 17-15Q32-18 37-4Q51-1 44 12Z" fill="#fffdf3" stroke="#d0a147" stroke-width="2.5"/><path d="M-6 0L-2-9L3 0L12 3L3 7L-1 16L-5 7L-13 4Z" fill="#f2c75d"/></g>' +
        '<g class="mf-d01-topic-glow"><circle cx="526" cy="34" r="36" fill="#ffe28b" opacity=".24"/><circle cx="526" cy="34" r="25" fill="none" stroke="#fff4bb" stroke-width="2" stroke-dasharray="3 5"/></g>';
    } else if (s === 'd01-share-story') {
      b = '<defs><linearGradient id="mfD01RoomLight" x2="0" y2="1"><stop stop-color="#cceaf1"/><stop offset="1" stop-color="#fff0d4"/></linearGradient></defs><rect width="760" height="172" fill="url(#mfD01RoomLight)"/><path d="M0 142Q140 127 276 143T530 137T760 142V172H0Z" fill="#83b771"/><rect x="239" y="96" width="281" height="13" rx="6" fill="#9b6b43"/><path d="M257 108V158M502 108V158" stroke="#8a5c3c" stroke-width="7"/><g class="mf-d01-share-notebook" transform="translate(380 92) rotate(-3)"><rect x="-42" y="-18" width="84" height="37" rx="4" fill="#fff9e6" stroke="#896844" stroke-width="2"/><path d="M-31-8H-5M-31 0H-7M-31 8H-13" stroke="#8ab39b" stroke-width="2"/><path d="M8 7Q17-10 27 7M8 7H28" fill="none" stroke="#6fa46d" stroke-width="2"/></g>' +
        kid(188,151,'#df9637','mf-d01-story-teller') + kid(575,151,'#258496','mf-d01-story-friend') +
        '<path d="M222 92Q247 64 274 90M544 88Q516 61 490 87" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/><g class="mf-d01-sharing-rays"><path d="M282 58L298 51M286 69L305 69M477 55L462 48M471 69L452 69" stroke="#e0ad50" stroke-width="3" stroke-linecap="round"/></g>';
    } else if (s === 'd01-poem-seasons') {
      b = '<rect width="760" height="172" rx="14" fill="#f4f2e9"/><g class="mf-d01-season-card season-autumn"><rect x="9" y="10" width="180" height="151" rx="12" fill="#d8edf2" stroke="#c99d69" stroke-width="2"/><path d="M12 128Q80 103 186 126V157H12Z" fill="#a6b76e"/>' + tree(101,143,.78,'autumn','mf-d01-poem-tree') + leaf('mf-d01-poem-leaf leaf-one','#df9950') + leaf('mf-d01-poem-leaf leaf-two','#bd7545') + '</g>' +
        '<g class="mf-d01-season-card season-winter"><rect x="199" y="10" width="180" height="151" rx="12" fill="#d9edf5" stroke="#aec7ca" stroke-width="2"/><path d="M203 126Q283 106 375 126V157H203Z" fill="#d7e8e3"/><path d="M227 148V102M227 112L208 120M227 115L246 103M227 104L221 91" stroke="#785840" stroke-width="6"/><path d="M207 150Q291 135 369 151" stroke="#8ccbd2" stroke-width="8"/><g class="mf-d01-poem-farmer"><circle cx="318" cy="122" r="7" fill="#d39b73"/><path d="M310 130H326L329 147H307Z" fill="#b36e3d"/><path d="M313 147L310 156M324 147L327 156" stroke="#4e4c41" stroke-width="3"/></g><g class="mf-d01-poem-snow"><path d="M273 42V62M264 52H282M266 45L280 59M280 45L266 59" stroke="#fff" stroke-width="2.5"/></g></g>' +
        '<g class="mf-d01-season-card season-spring"><rect x="389" y="10" width="180" height="151" rx="12" fill="#c4eaf4" stroke="#8ebbb3" stroke-width="2"/><path d="M393 126Q480 102 565 126V157H393Z" fill="#7dbd6a"/><path d="M397 147Q459 126 514 144" fill="none" stroke="#54bac9" stroke-width="8"/><path class="mf-d01-poem-sprout" d="M478 142Q474 119 480 98M480 121Q456 114 451 99M480 111Q502 106 508 88" fill="none" stroke="#4c9e58" stroke-width="5" stroke-linecap="round"/><g class="mf-d01-poem-blossom"><circle cx="520" cy="132" r="8" fill="#ed8aa0"/><circle cx="541" cy="141" r="7" fill="#ffcf67"/><circle cx="449" cy="139" r="7" fill="#f2a4b3"/></g></g>' +
        '<g class="mf-d01-season-card season-swallow"><rect x="579" y="10" width="172" height="151" rx="12" fill="#b7e4f2" stroke="#82b8b7" stroke-width="2"/><path d="M583 128Q665 105 747 127V157H583Z" fill="#7bb96f"/><path d="M691 133V77M691 92L674 77M691 88L710 72" stroke="#71513a" stroke-width="5"/><path d="M678 78Q692 63 705 78Q700 89 690 85Q680 92 678 78Z" fill="#987054" stroke="#654b36" stroke-width="2"/><path class="mf-d01-swallow-path mf-d01-route" d="M598 76C626 43 678 43 730 70"/><g class="mf-d01-poem-swallow"><path d="M-13 1Q-7-9 0 0Q8-10 14 0L20 8 5 5 0 12-5 5-20 8Z" fill="#344d5b"/><path d="M-2 1L2 1" stroke="#f1c85f" stroke-width="2"/></g></g>' +
        '<path d="M188 85H199M378 85H389M568 85H579" stroke="#d5a447" stroke-width="4" stroke-linecap="round"/>';
    } else if (s === 'd01-autumn-winter') {
      b = '<defs><linearGradient id="mfD01AutumnSky" x2="0" y2="1"><stop stop-color="#b4d8e6"/><stop offset="1" stop-color="#ffe4bc"/></linearGradient><linearGradient id="mfD01WinterSky" x2="0" y2="1"><stop stop-color="#c2e3ee"/><stop offset="1" stop-color="#f7fbf2"/></linearGradient></defs><rect width="760" height="172" fill="url(#mfD01AutumnSky)"/><path d="M0 118Q130 97 260 119T520 115T760 118V172H0Z" fill="#c5a66b"/><path d="M364 0V172" stroke="#fff8e7" stroke-width="5" stroke-dasharray="5 7"/><g class="mf-d01-autumn-scene"><path d="M31 137V53M31 81L9 60M32 74L55 53" stroke="#76543a" stroke-width="8"/><circle cx="31" cy="49" r="28" fill="#d58c48"/><circle cx="12" cy="65" r="17" fill="#e7ae58"/><circle cx="53" cy="65" r="18" fill="#bc7441"/><path d="M17 150Q115 138 194 152T351 147" fill="none" stroke="#bb8a4f" stroke-width="8"/><path class="mf-d01-autumn-leaf-path mf-d01-route" d="M54 54C125 48 201 78 314 134"/><g class="mf-d01-autumn-leaf-token">' + leaf('','#df9950') + '</g></g>' +
        '<g class="mf-d01-winter-scene"><path d="M396 122Q498 102 615 123T755 115V172H396Z" fill="#e6f2ef"/><path d="M456 135V59M456 81L433 65M456 90L481 66" stroke="#7b6751" stroke-width="7"/><path d="M424 65Q454 34 488 65Q493 82 455 79Q421 82 424 65Z" fill="#d9e7e5" stroke="#b9cdce" stroke-width="2"/><path d="M406 145Q513 129 625 146" fill="none" stroke="#82cbd5" stroke-width="8"/><g class="mf-d01-winter-farmer"><circle cx="651" cy="116" r="7" fill="#d39b73"/><path d="M643 124H659L662 144H640Z" fill="#bc7740"/><path d="M646 144L644 155M656 144L660 155" stroke="#514b41" stroke-width="3"/><path d="M640 111Q650 98 661 111" fill="#a95d40"/></g><g class="mf-d01-winter-snow"><path d="M527 43V61M519 52H535M521 46L533 58M533 46L521 58" stroke="#fff" stroke-width="2.5"/></g></g>';
    } else if (s === 'd01-spring-homecoming') {
      b = mountainScene('spring') + '<path d="M0 141Q129 120 252 143T501 136T760 141V172H0Z" fill="#70b96e"/><path d="M0 151Q97 132 184 151T354 147T532 153" fill="none" stroke="#55bdca" stroke-width="10" stroke-linecap="round"/><path class="mf-d01-spring-stream mf-d01-route" d="M67 146C155 126 226 139 306 151S438 153 497 139"/>' +
        tree(197,154,.74,'blossom','mf-d01-spring-tree') + tree(596,154,.63,'spring') + flowerGarden() +
        '<path class="mf-d01-spring-bird-path mf-d01-route" d="M476 86C527 34 606 46 704 34"/>' + bird('mf-d01-spring-swallow') +
        '<g class="mf-d01-spring-nest"><path d="M644 86Q667 103 695 86M648 92Q671 108 692 92" fill="none" stroke="#82613f" stroke-width="4" stroke-linecap="round"/></g>';
    } else if (s === 'd01-flower-smile') {
      b = '<defs><linearGradient id="mfD01FlowerSky" x2="0" y2="1"><stop stop-color="#a8e1f1"/><stop offset="1" stop-color="#fff1d0"/></linearGradient></defs><rect width="760" height="172" fill="url(#mfD01FlowerSky)"/><path d="M0 138Q120 119 238 140T479 133T760 137V172H0Z" fill="#63aa6a"/><circle cx="649" cy="31" r="19" fill="#ffe48b"/><path d="M0 157H760" stroke="#4e985b" stroke-width="8"/>' +
        '<g class="mf-d01-bud"><path d="M381 143Q379 108 382 74" fill="none" stroke="#33854d" stroke-width="7" stroke-linecap="round"/><path d="M380 109Q352 96 344 76Q366 73 383 95M383 99Q409 88 420 66Q397 63 382 87" fill="#79b95a" stroke="#448a4b" stroke-width="2"/><g class="mf-d01-bud-head"><path d="M382 75Q365 64 372 46Q381 33 390 46Q398 62 382 75Z" fill="#f18aa0" stroke="#b75b72" stroke-width="2"/><path d="M382 71V49" stroke="#ffcad3" stroke-width="2"/></g></g>' +
        '<g class="mf-d01-open-flower" transform="translate(382 52) scale(.1)"><circle r="8" fill="#ffd063" stroke="#b47c2d" stroke-width="2"/><ellipse cy="-17" rx="9" ry="18" fill="#f47992"/><ellipse cy="-17" rx="9" ry="18" fill="#f47992" transform="rotate(45)"/><ellipse cy="-17" rx="9" ry="18" fill="#f47992" transform="rotate(90)"/><ellipse cy="-17" rx="9" ry="18" fill="#f47992" transform="rotate(135)"/><ellipse cy="-17" rx="9" ry="18" fill="#f47992" transform="rotate(180)"/><ellipse cy="-17" rx="9" ry="18" fill="#f47992" transform="rotate(225)"/><ellipse cy="-17" rx="9" ry="18" fill="#f47992" transform="rotate(270)"/><ellipse cy="-17" rx="9" ry="18" fill="#f47992" transform="rotate(315)"/></g>' +
        '<g class="mf-d01-smile"><path d="M348 35Q382 6 416 35" fill="none" stroke="#fff9d9" stroke-width="3" stroke-linecap="round"/><circle cx="344" cy="33" r="3" fill="#fff9d9"/><circle cx="420" cy="33" r="3" fill="#fff9d9"/></g>' +
        '<path class="mf-d01-flower-butterfly-path mf-d01-route" d="M140 65C212 34 271 53 325 72S442 52 533 34"/>' + butterfly('mf-d01-flower-butterfly');
    } else if (s === 'd01-falling-leaves') {
      b = mountainScene('autumn') + '<path d="M0 139Q131 117 259 142T509 135T760 140V172H0Z" fill="#91a65f"/>' +
        tree(372,158,1.0,'autumn','mf-d01-leaf-tree') + '<path d="M0 154Q125 141 246 156T496 151T760 155" fill="none" stroke="#d2a15e" stroke-width="7"/>' +
        '<path class="mf-d01-leaf-route mf-d01-route" d="M334 74C292 94 309 125 365 135"/>' + leaf('mf-d01-falling-leaf leaf-a','#df9650') + leaf('mf-d01-falling-leaf leaf-b','#bb7044') + leaf('mf-d01-falling-leaf leaf-c','#e6b55e') +
        '<path d="M42 75Q121 55 192 73M61 89Q138 73 204 89" fill="none" stroke="#f9ffff" stroke-width="2.5" stroke-linecap="round" opacity=".8"/>';
    } else {
      b = mountainScene('spring') + tree(365,154,.82,'blossom') + flowerGarden() + butterfly('');
    }
    var guide = f && f.guide, boardH = guide ? 250 : H;
    return svg(W, boardH, '<g class="mf-d01-storyboard" data-story="' + esc(s) + '">' + b + '</g>' + (guide ? d01GuideSvg(guide, prog) : ''));
  }

  /* D02–D08: هر درس یک مجموعهٔ قابِ داستانیِ مستقل دارد؛ تابلوهای زنجیره/جفتِ آموزشی در نوار پایین حفظ می‌شوند. */
  function figLessonStoryboard(did, story, f, prog) {
    var W = 760, H = 172, n = parseInt(String(story).slice(-2), 10) || 0, b = '', bg = '', guide = f && f.guide;
    function label(x, y, text, fill, size) { return txt(x, y, text, { fs: size || 14, w: 900, fill: fill || '#43534b' }); }
    function person(x, y, role, shirt, cls) {
      var hair = role === 'elder' || role === 'king' ? '#d6d5c7' : '#372d2b', skin = role === 'elder' || role === 'king' ? '#d4a47e' : '#dfae83';
      var hat = role === 'soldier' ? '<path d="M-10-39Q-7-52 0-53Q8-51 10-39Z" fill="#8d754d" stroke="#4f584c" stroke-width="1.5"/><path d="M-12-39H12" stroke="#d9b75d" stroke-width="2"/>' : role === 'king' ? '<path d="M-9-43L-12-55L-3-49L1-61L6-48L13-55L10-40Z" fill="#e4bd54" stroke="#8a642d" stroke-width="1.5"/>' : '';
      var beard = role === 'elder' || role === 'king' ? '<path d="M-5-30Q0-24 5-30L4-22Q0-18-4-22Z" fill="#d7d5c7" stroke="#80654d" stroke-width=".8"/>' : '';
      return '<g class="mf-ls-person ' + (cls || '') + '" transform="translate(' + x + ' ' + y + ')"><ellipse cy="-1" rx="11" ry="3.2" fill="#334a40" opacity=".24"/><path d="M-5-17L-7-2M5-17L7-2" stroke="#4a4b43" stroke-width="3.5" stroke-linecap="round"/><path d="M-9-29Q0-33 9-29L11-16H-11Z" fill="' + (shirt || '#258293') + '" stroke="#536656" stroke-width="1.3"/><path d="M-7-27L-15-17M7-27L15-17" fill="none" stroke="' + skin + '" stroke-width="3.5" stroke-linecap="round"/><circle cy="-40" r="8" fill="' + skin + '" stroke="#805f49" stroke-width="1.1"/><path d="M-8-41Q-7-52 1-50Q9-49 8-40L4-44L-2-41L-6-44Z" fill="' + hair + '"/>' + hat + beard + '<circle cx="3" cy="-40" r="1" fill="#392f2b"/><path d="M1-36Q4-34 6-36" fill="none" stroke="#985d51" stroke-width="1" stroke-linecap="round"/></g>';
    }
    function d08Warrior(x, y, side, scale, pose, cls) {
      var persian = side === 'persian', tunic = persian ? '#8e4b43' : '#506875', cloak = persian ? '#713d3a' : '#9a7447', bronze = persian ? '#b88c52' : '#a7a58f';
      var headgear = persian
        ? '<path d="M-8-42Q-7-51 0-52Q7-51 8-42L5-38H-6Z" fill="#806845" stroke="#473f35" stroke-width="1.2"/><path d="M-8-43H8" stroke="#d3b36e" stroke-width="2"/>'
        : '<path d="M-9-41Q-9-53 0-56Q9-53 9-41L6-37H-6Z" fill="#a5a58e" stroke="#565b55" stroke-width="1.4"/><path d="M-5-52Q2-63 10-58" fill="none" stroke="#805c43" stroke-width="2.2" stroke-linecap="round"/><path d="M-7-39V-33M7-39V-33" stroke="#746d58" stroke-width="1.5"/>';
      var arm = pose === 'signal'
        ? '<path d="M7-28L14-30L23-40" fill="none" stroke="#d5a47e" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="24" cy="-41" r="2.2" fill="#d5a47e"/>'
        : '<path d="M7-28L13-21L13-14" fill="none" stroke="#d5a47e" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>';
      var shield = persian
        ? '<path d="M-10-31Q-18-30-19-22L-17-12Q-14-8-9-12L-7-25Z" fill="#997447" stroke="#e0c287" stroke-width="1.5"/><path d="M-16-27L-11-14" stroke="#715838" stroke-width="1.2"/>'
        : '<circle cx="-14" cy="-21" r="9" fill="#8f805e" stroke="#d5bd83" stroke-width="1.5"/><circle cx="-14" cy="-21" r="2" fill="#d7c18b"/><path d="M-14-29V-13M-22-21H-6" stroke="#695e48" stroke-width="1"/>';
      var mantle = persian
        ? '<path d="M-6-31Q-14-28-15-13L-10-10L-5-28Z" fill="' + cloak + '" stroke="#563a34" stroke-width="1"/>'
        : '<path d="M-7-30Q-12-25-10-11L-5-12L-3-28Z" fill="' + cloak + '" stroke="#665039" stroke-width="1"/>';
      var belt = persian
        ? '<path d="M-9-17Q0-15 9-17" fill="none" stroke="#e0bd78" stroke-width="2"/><path d="M-4-18L0-14L4-18" fill="none" stroke="#76563c" stroke-width="1.2"/>'
        : '<path d="M-9-17H9" stroke="#c1aa72" stroke-width="2"/>';
      return '<g class="mf-ls-person mf-d08-warrior ' + (persian ? 'mf-d08-persian' : 'mf-d08-macedonian') + ' ' + (cls || '') + '" transform="translate(' + x + ' ' + y + ') scale(' + (scale || 1) + ')"><ellipse cy="-1" rx="11" ry="3" fill="#1d2930" opacity=".3"/><path d="M15-58L18-1" stroke="#6b5136" stroke-width="1.8"/><path d="M13-60L18-61L16-52Z" fill="' + bronze + '" stroke="#5d4d39" stroke-width=".8"/>' + mantle + '<path d="M-4-17L-7-2M4-17L7-2" stroke="#4b4a43" stroke-width="3.2" stroke-linecap="round"/><path d="M-8-31Q0-34 8-31L10-15Q0-12-10-15Z" fill="' + tunic + '" stroke="#473f35" stroke-width="1.2"/><path d="M-7-28L-12-20" fill="none" stroke="#d5a47e" stroke-width="3.5" stroke-linecap="round"/>' + arm + belt + '<circle cy="-40" r="7" fill="#d5a47e" stroke="#72533f" stroke-width="1"/><path d="M-7-42Q-6-51 1-51Q8-49 7-41L4-43L0-40L-5-42Z" fill="#342d29"/>' + headgear + '<path d="M2-40L6-39L3-37" fill="none" stroke="#825a48" stroke-width="1" stroke-linecap="round"/><circle cx="3" cy="-41" r=".9" fill="#352d29"/>' + shield + '</g>';
    }
    function d08Troop(side, compact) {
      var unit = compact ? .43 : .52;
      return '<g class="mf-d08-troop mf-d08-troop-' + side + '">' +
        d08Warrior(-22, 6, side, unit, 'march', '') + d08Warrior(0, 2, side, unit * 1.08, 'march', '') + d08Warrior(22, -3, side, unit, 'march', '') +
        '</g>';
    }
    function d08Boulder(color, scale) {
      return '<g class="mf-d08-boulder" transform="scale(' + (scale || 1) + ')"><path d="M-16 3L-13-9L-5-16L7-14L16-5L13 7L3 15L-10 12Z" fill="' + (color || '#9da39a') + '" stroke="#4e5b57" stroke-width="2.2" stroke-linejoin="round"/><path d="M-13-9L-3-5L7-14M-3-5L-1 6L3 15M-1 6L13 7M-3-5L-10 12" fill="none" stroke="#d0d0c0" stroke-width="1.1" opacity=".72"/></g>';
    }
    function d08CaptiveGuide(x, y, scale) {
      return '<g class="mf-ls-person mf-d08-captive-guide" transform="translate(' + x + ' ' + y + ') scale(' + (scale || 1) + ')"><ellipse cy="-1" rx="8" ry="2.5" fill="#18252c" opacity=".35"/><path d="M-3-12L-5-1M3-12L6-1" stroke="#51483e" stroke-width="3" stroke-linecap="round"/><path d="M-6-24Q0-27 6-24L8-11H-8Z" fill="#89745d" stroke="#493e34" stroke-width="1.2"/><path d="M5-21L11-24L20-32" fill="none" stroke="#c99c79" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><circle cx="21" cy="-33" r="1.8" fill="#c99c79"/><circle cy="-31" r="5.5" fill="#c99c79" stroke="#70533e" stroke-width="1"/><path d="M-5-32Q-3-39 3-37L5-32L1-34L-2-31Z" fill="#463832"/><path d="M1-30L5-29L2-28" fill="none" stroke="#805a47" stroke-width=".8"/></g>';
    }
    function tree(x, y, scale, color, cls) {
      return '<g class="mf-ls-tree ' + (cls || '') + '" transform="translate(' + x + ' ' + y + ') scale(' + (scale || 1) + ')"><path d="M0 0V-67M0-28L-22-48M0-39L21-57M0-51L-4-72" fill="none" stroke="#79543a" stroke-width="8" stroke-linecap="round"/><circle cx="-24" cy="-65" r="22" fill="' + (color || '#6eaa68') + '"/><circle cx="5" cy="-83" r="24" fill="' + (color || '#6eaa68') + '"/><circle cx="27" cy="-63" r="21" fill="' + (color || '#6eaa68') + '"/><circle cx="-3" cy="-57" r="20" fill="' + (color || '#6eaa68') + '"/><path d="M-30-63Q-8-75 13-63" fill="none" stroke="#badd8b" stroke-width="2" opacity=".7"/></g>';
    }
    function blossom(x, y, scale, color, cls) {
      return '<g class="mf-ls-blossom ' + (cls || '') + '" transform="translate(' + x + ' ' + y + ') scale(' + (scale || 1) + ')"><path d="M0 16V-3" stroke="#398151" stroke-width="3" stroke-linecap="round"/><path d="M0 8Q-9 1-13 6Q-10 12 0 11M0 4Q9-3 13 2Q10 8 0 8" fill="#70ae62"/><circle cy="-9" r="6" fill="' + (color || '#ed8291') + '"/><circle cx="-6" cy="-9" r="5" fill="' + (color || '#ed8291') + '"/><circle cx="6" cy="-9" r="5" fill="' + (color || '#ed8291') + '"/><circle cy="-9" r="2.5" fill="#ffd46a"/></g>';
    }
    function book(x, y, cls) {
      return '<g class="mf-ls-book ' + (cls || '') + '" transform="translate(' + x + ' ' + y + ')"><path d="M-31-20Q-14-27 0-18V19Q-16 9-31 16ZM31-20Q14-27 0-18V19Q16 9 31 16Z" fill="#fff9e8" stroke="#806847" stroke-width="2"/><path d="M0-18V19M-24-10Q-14-13-5-8M5-8Q15-13 24-10M-24-2H-7M7-2H24" fill="none" stroke="#c5ae7d" stroke-width="1.6" stroke-linecap="round"/></g>';
    }
    function pot(x, y, cls, color) {
      return '<g class="mf-ls-pot ' + (cls || '') + '" transform="translate(' + x + ' ' + y + ')"><path d="M-22-15H22L17 8Q14 18 0 19Q-14 18-17 8Z" fill="' + (color || '#c77a4f') + '" stroke="#744c39" stroke-width="2"/><path d="M-25-17H25V-11H-25Z" fill="#e7b77a" stroke="#744c39" stroke-width="1.5"/><path d="M-11-7H11" stroke="#e8b77b" stroke-width="2" opacity=".8"/></g>';
    }
    function bird(x, y, cls) {
      return '<g class="mf-ls-bird ' + (cls || '') + '" transform="translate(' + x + ' ' + y + ')"><ellipse cx="0" cy="0" rx="9" ry="5" fill="#435f67"/><path d="M-3 0Q-8-11-14-5Q-12 1-3 3M2 0Q8-10 14-5Q12 1 3 3" fill="#edf1e5" stroke="#52656a" stroke-width="1.3"/><path d="M8 0L15 2L8 4Z" fill="#e7a449"/><circle cx="5" cy="-1" r="1" fill="#26383c"/></g>';
    }
    function flower(x, y, scale, color, cls) { return blossom(x, y, scale, color, cls); }
    function cloud(x, y, cls) {
      return '<g class="mf-ls-cloud ' + (cls || '') + '" transform="translate(' + x + ' ' + y + ')"><path d="M-38 9Q-45-2-31-8Q-26-23-10-17Q2-33 18-16Q34-19 39-4Q52 0 45 11Z" fill="#fffdf3" stroke="#aac4c2" stroke-width="1.6"/></g>';
    }
    function butterfly(x, y, cls) {
      return '<g class="mf-ls-butterfly ' + (cls || '') + '" transform="translate(' + x + ' ' + y + ')"><g class="mf-ls-wing left"><path d="M0 0Q-5-18-19-15Q-28-10-17 0Q-10 8-1 4Z" fill="#ffc65b" stroke="#86583e" stroke-width="1.5"/></g><g class="mf-ls-wing right"><path d="M0 0Q5-18 19-15Q28-10 17 0Q10 8 1 4Z" fill="#ff9eb5" stroke="#86583e" stroke-width="1.5"/></g><path d="M0-1V11M0 1Q-5-8-8-8M0 1Q5-8 8-8" fill="none" stroke="#485048" stroke-width="1.5"/></g>';
    }
    function mover(pathClass, tokenClass, d, contents, start, end, grow, spin) {
      return '<path class="mf-ls-route ' + pathClass + '" d="' + d + '"/><g class="mf-ls-mover ' + tokenClass + '" data-mf-path="' + pathClass + '" data-mf-start="' + (start == null ? 0 : start) + '" data-mf-end="' + (end == null ? 1 : end) + '" data-mf-grow="' + (grow ? '1' : '0') + '" data-mf-spin="' + (Number(spin) || 0) + '" style="opacity:0">' + contents + '</g>';
    }
    function reveal(cls, contents, start, end) {
      return '<g class="mf-ls-reveal ' + cls + '" data-mf-reveal="' + (start == null ? 0 : start) + ',' + (end == null ? 1 : end) + '" style="opacity:0">' + contents + '</g>';
    }
    function seed() { return '<ellipse rx="7" ry="4" fill="#9b6d3d" stroke="#644a34" stroke-width="1.4"/><path d="M0 3Q-4 10-9 13M0 3Q4 10 9 13" fill="none" stroke="#c3a070" stroke-width="1.5"/>'; }
    function rose(x, y, cls) {
      return '<g class="mf-ls-rose ' + (cls || '') + '" transform="translate(' + x + ' ' + y + ')"><path d="M0 1V35M0 19Q-15 10-18 19Q-11 27 0 23M0 14Q12 4 18 11Q14 20 0 19" fill="#65a95f" stroke="#397e4c" stroke-width="1.5"/><circle cy="-7" r="11" fill="#d95372"/><circle cx="-8" cy="-8" r="8" fill="#ec7d8f"/><circle cx="8" cy="-8" r="8" fill="#e66e81"/><circle cy="-8" r="4" fill="#f4c45c"/></g>';
    }
    function flag(x, y, cls) {
      return '<g class="mf-ls-flag ' + (cls || '') + '" transform="translate(' + x + ' ' + y + ')"><path d="M0 0V-104" stroke="#806044" stroke-width="4"/><path d="M3-101Q29-111 58-99V-64Q29-76 3-65Z" fill="#fff" stroke="#866c4a" stroke-width="1.4"/><path d="M4-98Q29-106 57-96V-87Q29-98 4-89ZM4-77Q29-87 57-76V-66Q29-77 4-68Z" fill="#3c9b65"/><circle cx="31" cy="-83" r="5" fill="#da5455"/></g>';
    }
    function house(x, y, cls, color) {
      return '<g class="mf-ls-house ' + (cls || '') + '" transform="translate(' + x + ' ' + y + ')"><path d="M-33-27L0-53L33-27V0H-33Z" fill="' + (color || '#f3d6a8') + '" stroke="#8b694b" stroke-width="2"/><path d="M-40-27L0-59L40-27" fill="none" stroke="#925d42" stroke-width="6" stroke-linecap="round"/><rect x="-8" y="-21" width="16" height="21" rx="3" fill="#956b46"/><rect x="-25" y="-28" width="10" height="12" rx="2" fill="#b4dce2" stroke="#8b694b" stroke-width="1.5"/></g>';
    }
    function wordTile(x, y, text, color, cls) {
      return '<g class="mf-ls-word ' + (cls || '') + '" transform="translate(' + x + ' ' + y + ')"><rect x="-48" y="-16" width="96" height="32" rx="10" fill="' + (color || '#fff8e5') + '" stroke="#987b53" stroke-width="1.7"/>' + label(0, 0, text, '#374d4b', 14) + '</g>';
    }
    function humanLabel(x,y,text){ return label(x,y,text,'#fff8df',13); }
    function background() {
      if (did === 'd02') return '<defs><linearGradient id="mfLsSky" x2="0" y2="1"><stop stop-color="#9cddf2"/><stop offset="1" stop-color="#fff1c9"/></linearGradient></defs><rect width="760" height="172" fill="url(#mfLsSky)"/><circle cx="664" cy="30" r="19" fill="#ffe18a"/><path d="M0 107L80 55L148 101L238 36L324 105L403 50L492 103L576 41L679 101L730 64L760 83V147H0Z" fill="#a8c5b2"/><path d="M0 127Q110 107 218 128T432 121T630 127T760 117V172H0Z" fill="#72ae71"/><path d="M0 157Q150 144 292 157T566 153T760 151V172H0Z" fill="#528d65"/>';
      if (did === 'd03') return '<defs><linearGradient id="mfLsSky" x2="0" y2="1"><stop stop-color="#b4e3ee"/><stop offset="1" stop-color="#f8edcf"/></linearGradient></defs><rect width="760" height="172" fill="url(#mfLsSky)"/><circle cx="680" cy="31" r="17" fill="#ffe18c"/><path d="M0 118Q110 99 232 118T478 112T760 109V172H0Z" fill="#a9c69d"/><path d="M0 151H760" stroke="#d5b985" stroke-width="18"/><path d="M0 155H760" stroke="#f7e7c8" stroke-width="3" stroke-dasharray="18 16"/><path d="M250 112L280 70L310 112M314 112L347 56L382 112M386 112L415 77L443 112" fill="#91a69d" opacity=".85"/>' + house(93,139,'','#f0d5a7') + house(554,140,'','#f0d5a7');
      if (did === 'd04') return '<defs><linearGradient id="mfLsSky" x2="0" y2="1"><stop stop-color="#a7d9e9"/><stop offset="1" stop-color="#fff0c8"/></linearGradient></defs><rect width="760" height="172" fill="url(#mfLsSky)"/><circle cx="680" cy="27" r="17" fill="#ffe18a"/><path d="M0 124L94 60L172 114L284 39L390 118L490 59L589 118L692 46L760 93V172H0Z" fill="#b5c4a0"/><path d="M0 140Q139 123 262 143T503 137T760 137V172H0Z" fill="#83ad70"/><path d="M0 160Q156 148 330 160T620 155T760 158V172H0Z" fill="#608f5e"/>';
      if (did === 'd05') {
        var palace = n >= 5 ? '<path d="M568 97V55Q568 32 607 32H717Q749 32 749 56V97Z" fill="#f0ddb2" stroke="#8a6746" stroke-width="2.5"/><path d="M557 56L625 24L733 56" fill="#b84942" stroke="#75493a" stroke-width="3"/><path d="M585 68H728" stroke="#c79b54" stroke-width="5"/><rect x="641" y="66" width="26" height="31" fill="#90623e"/>' : '';
        return '<defs><linearGradient id="mfLsSky" x2="0" y2="1"><stop stop-color="#a8dfe9"/><stop offset="1" stop-color="#ffedca"/></linearGradient></defs><rect width="760" height="172" fill="url(#mfLsSky)"/><circle cx="87" cy="31" r="17" fill="#ffe28c"/><path d="M0 115Q132 98 250 116T477 112T760 111V172H0Z" fill="#a8c49a"/><path d="M0 147Q132 129 252 148T510 141T760 146V172H0Z" fill="#76a96d"/><path d="M0 161H760" stroke="#578c5d" stroke-width="12"/>' + (n >= 5 ? '<g>' + palace + '</g>' : '');
      }
      if (did === 'd06') return '<defs><linearGradient id="mfLsSky" x2="0" y2="1"><stop stop-color="#91cee6"/><stop offset="1" stop-color="#fff0c8"/></linearGradient></defs><rect width="760" height="172" fill="url(#mfLsSky)"/><circle cx="669" cy="28" r="18" fill="#ffe18b"/><path d="M0 123L83 72L164 119L267 35L354 122L452 54L536 119L627 47L760 112V172H0Z" fill="#93ada3"/><path d="M0 135Q138 115 270 138T530 129T760 133V172H0Z" fill="#82ae70"/><path d="M0 159Q148 145 320 160T610 154T760 158V172H0Z" fill="#558d63"/>';
      if (did === 'd08' && n >= 11) return '<defs><linearGradient id="mfLsSky" x2="0" y2="1"><stop stop-color="#9bd8e6"/><stop offset="1" stop-color="#ffe8c2"/></linearGradient></defs><rect width="760" height="172" fill="url(#mfLsSky)"/><circle cx="676" cy="27" r="17" fill="#ffe18a"/><path d="M0 117L107 67L188 115L315 47L418 120L523 66L629 117L718 54L760 82V172H0Z" fill="#9aa99a"/><path d="M0 129Q160 112 278 132T506 125T760 128V172H0Z" fill="#4c9d9d"/><path d="M0 156Q124 140 249 159T478 153T760 158V172H0Z" fill="#267d8c"/><path d="M0 111Q130 100 257 112M373 116Q516 101 760 112" fill="none" stroke="#f0ffff" stroke-width="3" opacity=".75"/>';
      if (did === 'd08') return '<defs><linearGradient id="mfLsSky" x2="0" y2="1"><stop stop-color="#a9d7e3"/><stop offset="1" stop-color="#ffe7bd"/></linearGradient></defs><rect width="760" height="172" fill="url(#mfLsSky)"/><circle cx="680" cy="30" r="17" fill="#ffe18a"/><path d="M0 138L130 34L224 118L340 16L467 122L585 42L760 136V172H0Z" fill="#758c85"/><path d="M0 150L130 93L222 150L340 70L462 152L585 99L760 150V172H0Z" fill="#91a28f"/><path d="M295 94Q355 109 411 98L464 137Q387 149 312 131Z" fill="#d8c39a" stroke="#8c795f" stroke-width="2"/><path d="M0 160Q156 149 310 160T620 156T760 160V172H0Z" fill="#6b9270"/>';
      return '';
    }
    bg = background();
    if (did === 'd02') {
      if (n === 2) {
        b += tree(615,158,.78,'#69a76a') + flower(520,155,.75,'#e77590') + flower(564,156,.55,'#ffd063') + person(134,156,'elder','#765a8c','mf-d02-saad') + book(145,121,'') + label(142,91,'سعدی؛ سپاس و شگفتی','#fff8df',13) +
          mover('d02-s02-blessing-path','d02-s02-blessing','M222 57C305 25 437 39 532 96','<path d="M0-11L4-3L12 0L4 3L0 11L-4 3L-12 0L-4-3Z" fill="#ffe17d" stroke="#fff8cf" stroke-width="1.5"/>',0,.92,false) + label(380,38,'نعمت‌ها بی‌شمارند','#fffdf2',13);
      } else if (n === 3) {
        b += '<path d="M30 132Q98 111 180 132V159H30Z" fill="#b39a72"/><path d="M30 135L96 145L161 135" fill="none" stroke="#886d4d" stroke-width="3"/><path d="M383 137Q500 122 628 137V160H383Z" fill="#68aa68"/>' + tree(560,155,.73,'#69a76a') +
          mover('d02-s03-sun-path','d02-s03-sunbeam','M210 72C300 44 421 57 526 103','<circle r="11" fill="#ffe18a" stroke="#d89d36" stroke-width="2"/><path d="M0-18V-12M0 12V18M-18 0H-12M12 0H18M-13-13L-9-9M13-13L9-9" stroke="#d89d36" stroke-width="2"/>',.04,.82,false) +
          reveal('d02-s03-new-garden',flower(430,151,.75,'#ee7890')+flower(475,153,.62,'#f8ca59')+flower(523,151,.7,'#a67bc5'),.43,.78) + label(88,100,'خاکِ خشک','#fff8e4',13) + label(556,103,'باغ و چمن','#fff8e4',13);
      } else if (n === 4) {
        b += cloud(141,41,'mf-d02-rain-cloud') + '<path d="M494 154V94M494 112L467 91M494 104L523 82M494 123L531 108" fill="none" stroke="#78553d" stroke-width="7" stroke-linecap="round"/>' +
          reveal('d02-s04-blossoms',flower(467,92,.65,'#f6b0c1')+flower(523,82,.65,'#f2b2bf')+flower(531,108,.6,'#ffd267'),.4,.76) +
          mover('d02-s04-rain-path','d02-s04-rain','M176 65C255 86 332 87 477 119','<path d="M0-12Q-9 0-8 5A8 8 0 008 5Q9 0 0-12Z" fill="#63c7d8" stroke="#257b91" stroke-width="1.5"/>',.05,.65,false) +
          mover('d02-s04-bird-path','d02-s04-nightingale','M320 70C390 28 457 50 511 82',bird(0,0,''),.35,1,false) + label(121,22,'ابر؛ باران؛ ریشه','#fffdf2',12);
      } else if (n === 5) {
        b += person(151,156,'kid','#208394','mf-d02-s05-reader') + book(258,127,'') + '<rect x="218" y="105" width="80" height="42" rx="8" fill="#fffdf2" stroke="#9e835a" stroke-width="2"/><path d="M231 118H284M231 128H274M231 138H267" stroke="#bda97b" stroke-width="2" stroke-linecap="round"/>' +
          mover('d02-s05-evidence-path','d02-s05-loupe','M224 120C260 88 326 92 390 116','<circle r="14" fill="#e2fbff" fill-opacity=".78" stroke="#177b8b" stroke-width="3"/><path d="M10 10L22 22" stroke="#72553a" stroke-width="5" stroke-linecap="round"/>',.05,.76,false) +
          reveal('d02-s05-answer-check','<circle cx="430" cy="82" r="20" fill="#f4ffed" stroke="#429566" stroke-width="3"/><path d="M420 82L428 90L441 72" fill="none" stroke="#31865c" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>',.65,.88) + label(369,49,'شاهد از بیت','#fff8e5',12);
      } else if (n === 6) {
        b += person(169,156,'kid','#d28c3e','mf-d02-s06-reader') + '<path d="M184 111Q205 94 224 110T263 109" fill="none" stroke="#fff8df" stroke-width="3"/><path d="M203 101Q223 84 243 101M215 92Q223 84 231 92" fill="none" stroke="#2b9094" stroke-width="2.5"/>' +
          [[355,'نیایش','#e6d9f2'],[475,'شادمانی','#ffe7a7'],[595,'همدلی','#d9eddf']].map(function (x) { return '<g><rect x="' + (x[0]-46) + '" y="47" width="92" height="69" rx="13" fill="' + x[2] + '" stroke="#927b59" stroke-width="2"/><path d="M' + (x[0]-26) + ' 91Q' + x[0] + ' 67 ' + (x[0]+26) + ' 91" fill="none" stroke="#347d78" stroke-width="3"/><circle cx="' + x[0] + '" cy="71" r="6" fill="#e5a84f"/></g>' + label(x[0],104,x[1],'#47544c',12); }).join('') + mover('d02-s06-melody-path','d02-s06-note','M264 87C330 41 408 40 475 73S539 104 595 87','<text x="0" y="7" text-anchor="middle" fill="#d6a348" font-size="23" font-weight="900">♫</text>',.05,.94,false) + label(470,29,'آهنگ، هماهنگ با معنی','#fffdf2',13);
      } else if (n === 7) {
        b += '<path d="M72 137C194 97 275 150 383 113S559 83 692 119" fill="none" stroke="#f9e7bd" stroke-width="17" stroke-linecap="round"/>' +
          [[180,'اندیشیدن','#8e9b66'],[384,'یافتن','#d19e49'],[586,'خواندن','#378b88']].map(function (x) { return '<g><ellipse cx="' + x[0] + '" cy="143" rx="64" ry="21" fill="' + x[2] + '" stroke="#fff4d2" stroke-width="3"/>' + label(x[0],142,x[1],'#fffdf2',14) + '</g>'; }).join('') +
          mover('d02-s07-reading-path','d02-s07-reader','M112 120C243 84 325 151 430 110S566 91 651 102',person(0,0,'kid','#258493',''),.02,.96,true) + book(375,49,'') + label(375,25,'سه گامِ شعرخوانی','#fffdf2',13);
      } else if (n === 8) {
        b += '<path d="M0 97Q154 75 305 98T603 94T760 99V149H0Z" fill="#55a9b2"/><path d="M0 96Q150 75 305 96T603 92T760 96" fill="none" stroke="#e7ffff" stroke-width="4"/><ellipse cx="249" cy="122" rx="38" ry="8" fill="none" stroke="#d8ffff" stroke-width="2"/><circle cx="249" cy="91" r="18" fill="#e7fbfb" fill-opacity=".45" stroke="#fff" stroke-width="2"/>' +
          butterfly(250,71,'mf-d02-s08-reflection') + person(106,156,'kid','#8a6094','mf-d02-s08-bystander') + rose(640,117,'') +
          mover('d02-s08-butterfly-path','d02-s08-butterfly','M272 83C364 45 448 58 526 85S599 91 640 111',butterfly(0,0,''),.04,.96,false) +
          reveal('d02-s08-breeze','<path d="M190 64Q244 50 297 64M180 75Q235 62 284 74" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>',.28,.47) + label(103,102,'غرور','#fffdf2',13) + label(647,78,'شگفتی و فهم','#fffdf2',12);
      } else if (n === 9) {
        b += '<path d="M20 137H740" stroke="#79533a" stroke-width="22"/><path d="M40 146Q134 136 212 149T378 146T550 150T730 145" fill="none" stroke="#49372f" stroke-width="17"/><path d="M388 139V83M388 109L350 95M388 104L427 87M388 92L370 72" fill="none" stroke="#41834f" stroke-width="8" stroke-linecap="round"/>' + rose(388,84,'mf-d02-s09-rose') + '<path d="M387 138C344 150 350 160 324 164M389 140C425 150 425 160 454 164M386 140C375 153 382 158 379 167" fill="none" stroke="#e0c18a" stroke-width="3"/>' +
          mover('d02-s09-water-path','d02-s09-water','M123 129C219 112 290 157 379 142','<path d="M0-10Q-8 1-7 5A7 7 0 007 5Q8 1 0-10Z" fill="#7ce3e5" stroke="#217a8a" stroke-width="1.4"/>',0,.82,false) +
          mover('d02-s09-sun-path','d02-s09-sunray','M598 40C527 43 466 63 405 87','<circle r="7" fill="#ffe08a"/><path d="M0-13V-9M0 9V13M-13 0H-9M9 0H13" stroke="#f5cb5e" stroke-width="2"/>',.12,.86,false) + label(622,61,'نور و گرما','#fffdf2',12) + label(119,104,'آب از زمین','#fffdf2',12) + label(385,38,'راز گل سرخ','#fffdf2',13);
      } else if (n === 10) {
        b += '<path d="M0 124Q113 104 224 126T451 119T760 120V172H0Z" fill="#8bab74"/><path d="M81 151H680" stroke="#71523a" stroke-width="16"/><path d="M264 149V73M264 101L232 79M264 89L297 64" stroke="#745439" stroke-width="8" stroke-linecap="round"/><circle cx="264" cy="61" r="22" fill="#6f984b"/><circle cx="245" cy="68" r="15" fill="#7faa54"/><circle cx="284" cy="67" r="15" fill="#80a957"/>' +
          mover('d02-s10-walnut-path','d02-s10-walnut','M276 75C351 85 399 116 455 143','<path d="M0-11C-9-16-16-8-14 1C-16 9-8 15 0 11C8 15 16 8 14 1C16-8 9-16 0-11Z" fill="#876141" stroke="#553b2a" stroke-width="2"/><path d="M0-10V10M-7-7L-3-2M7-7L3-2" stroke="#d8b17a" stroke-width="1.5"/>',.04,.72,false) +
          person(586,156,'kid','#258391','mf-d02-questioner') + book(620,119,'') + reveal('d02-s10-proverb','<rect x="420" y="36" width="214" height="36" rx="12" fill="#fff7df" stroke="#a07a45" stroke-width="2"/><text x="527" y="54" text-anchor="middle" fill="#67513d" font-size="13" font-weight="900">ظاهر کافی نیست؛ دلیل بجوی</text>',.58,.9) + label(269,25,'حکایتِ درختِ گردکان؛ دیدنِ علت','#fffdf2',13);
      }
    } else if (did === 'd03') {
      if (n === 2) {
        b += house(140,143,'','#eddaa9') + house(612,142,'','#efdaad') + person(133,153,'kid','#d18c38','') + person(211,153,'kid','#258794','') + person(294,153,'kid','#a05d72','') +
          '<path d="M101 72Q101 55 119 55H256Q274 55 274 72V94H101Z" fill="#fffaf0" stroke="#a58356" stroke-width="2"/><path d="M518 66Q518 49 536 49H672Q690 49 690 66V91H518Z" fill="#fffaf0" stroke="#a58356" stroke-width="2"/>' +
          label(188,74,'نزدیک خانهٔ من؟','#776145',12) + label(604,67,'نیازِ همه','#356d65',12) + person(430,151,'elder','#6e6787','mf-d03-razi') +
          mover('d03-s02-observe-path','d03-s02-razi','M350 132C390 87 437 105 487 130',person(0,0,'elder','#6e6787',''),.04,.78,false) + label(421,63,'رازی می‌پرسد: چه نشانه‌ای؟','#fff8e5',12);
      } else if (n === 3) {
        [[177,'#86b8a0'],[379,'#c39366'],[579,'#8cb59a']].forEach(function (x) { b += '<path d="M' + x[0] + ' 132V77" stroke="#76583d" stroke-width="4"/><path d="M' + (x[0]-18) + ' 79H' + (x[0]+18) + '" stroke="#76583d" stroke-width="3"/><path d="M' + (x[0]-9) + ' 81Q' + x[0] + ' 69 ' + (x[0]+9) + ' 81L' + (x[0]+6) + ' 98H' + (x[0]-6) + 'Z" fill="' + x[1] + '" stroke="#735f48" stroke-width="2"/>'; });
        b += person(89,156,'elder','#6e6787','') + '<circle class="mf-ls-clock" cx="675" cy="45" r="24" fill="#fff5d8" stroke="#a88650" stroke-width="2"/><path d="M675 29V45L687 52" fill="none" stroke="#795f3f" stroke-width="3" stroke-linecap="round"/>' +
          mover('d03-s03-time-path','d03-s03-hourglass','M172 67C282 29 461 30 578 67','<path d="M-10-14H10M-10 14H10M-7-12Q0-5 0-2Q0 4 7 12M7-12Q0-5 0-2Q0 4-7 12" fill="none" stroke="#8c6a3f" stroke-width="2.5"/><circle cy="3" r="3" fill="#d9a348"/>',.03,.96,false) + label(376,24,'چند نقطه؛ چند روز؛ مقایسه','#fffdf2',13);
      } else if (n === 4) {
        [[187,'#7fbb85','تازه'],[379,'#c99a67','خشک'],[571,'#777d75','فاسد']].forEach(function (x) { b += '<g><ellipse cx="' + x[0] + '" cy="119" rx="53" ry="13" fill="#b99e7d" stroke="#755b43" stroke-width="2"/><path d="M' + (x[0]-36) + ' 119Q' + x[0] + ' 101 ' + (x[0]+36) + ' 119" fill="' + x[1] + '" stroke="#785e46" stroke-width="2"/><circle cx="' + x[0] + '" cy="110" r="9" fill="' + x[1] + '"/><text x="' + x[0] + '" y="146" text-anchor="middle" fill="#fff" font-size="12" font-weight="900">' + x[2] + '</text></g>'; });
        b += person(86,157,'elder','#716486','') + reveal('d03-s04-hospital','<g><path d="M640 115V71H696V115Z" fill="#f6f8ef" stroke="#588b83" stroke-width="2.5"/><path d="M657 71V58H679V71M668 84V102M659 93H677" fill="none" stroke="#3e918f" stroke-width="3"/><path d="M648 115V105M687 115V105" stroke="#765c44" stroke-width="3"/></g>',.62,.9) + label(670,43,'بیمارستان','#fff8e4',12) +
          mover('d03-s04-clue-path','d03-s04-clue','M560 106C466 61 320 65 198 108','<circle r="12" fill="#fff4bd" stroke="#b78b35" stroke-width="2"/><path d="M-5 0L-1 5L7-6" fill="none" stroke="#397c58" stroke-width="2.5"/>',.1,.78,false) + label(381,32,'نشانهٔ گوشتِ سالم؛ هوای پاکیزه‌تر','#fffdf2',12);
      } else if (n === 5) {
        b += '<rect x="36" y="104" width="201" height="43" rx="5" fill="#94653d"/><path d="M52 104V82H219V104" fill="#b57a45" stroke="#775437" stroke-width="2"/><circle cx="93" cy="79" r="12" fill="#f3d36f"/><path d="M84 89Q93 78 102 89" fill="none" stroke="#6d5036" stroke-width="3"/>' + label(137,62,'کارگاه زرگری','#fff8e5',12) +
          person(302,157,'kid','#bf6b54','mf-d03-young-razi') + book(426,115,'mf-d03-study-book') + '<circle cx="525" cy="49" r="23" fill="#ffe08b"/><path d="M525 24V16M525 82V74M500 49H492M558 49H550" stroke="#dbab4e" stroke-width="3"/>' +
          person(650,157,'elder','#4a7380','') + label(651,99,'گوش دادن به استاد','#fff8e5',12) + mover('d03-s05-book-path','d03-s05-book-token','M208 93C286 64 358 88 425 107','<path d="M-14-11Q-5-16 0-10V12Q-7 7-14 10ZM14-11Q5-16 0-10V12Q7 7 14 10Z" fill="#fff4d6" stroke="#765b3d" stroke-width="1.5"/>',.08,.85,true);
      } else if (n === 6) {
        b += book(183,122,'') + person(92,158,'kid','#258394','') + '<path d="M235 74Q330 43 431 74" fill="none" stroke="#c69b54" stroke-width="3" stroke-dasharray="5 7"/>' +
          [[310,'۱','#e5f2e6'],[420,'۲','#fff1c9'],[530,'۳','#e4eef5']].map(function (x) { return '<g><rect x="' + (x[0]-34) + '" y="47" width="68" height="52" rx="12" fill="' + x[2] + '" stroke="#8c9c83" stroke-width="2"/><circle cx="' + x[0] + '" cy="69" r="13" fill="#fff" stroke="#76a18b" stroke-width="2"/><text x="' + x[0] + '" y="74" text-anchor="middle" fill="#346a5c" font-size="14" font-weight="900">' + x[1] + '</text></g>'; }).join('') +
          mover('d03-s06-evidence-path','d03-s06-pointer','M199 105C287 71 405 63 530 79','<circle r="9" fill="#ffe184" stroke="#9a742e" stroke-width="2"/><path d="M0-17V-9M-17 0H-9M17 0H9" stroke="#c39234" stroke-width="2"/>',.05,.9,false) + reveal('d03-s06-check','<circle cx="604" cy="70" r="17" fill="#f4ffed" stroke="#469466" stroke-width="3"/><path d="M596 70L602 76L613 63" fill="none" stroke="#358a5c" stroke-width="3"/>',.72,.95) + label(416,28,'پاسخ با شاهدِ داستان','#fffdf2',13);
      } else if (n === 7) {
        b += wordTile(190,88,'زر + گر','#fff0cc','') + wordTile(386,88,'رفت + گر','#e4f2e8','') + wordTile(584,88,'روز + گار','#e5eff6','') +
          mover('d03-s07-word-path','d03-s07-word-token','M190 111C306 142 452 142 584 111','<circle r="10" fill="#ffe184" stroke="#93713b" stroke-width="2"/><path d="M-4 0H4M0-4V4" stroke="#6e6e4c" stroke-width="2"/>',.04,.95,false) +
          label(190,139,'زرگر؛ سازندهٔ زیور','#fff8e5',11) + label(386,139,'رفتگر؛ پاکیزه‌کننده','#fff8e5',11) + label(584,139,'روزگار؛ زمانه','#fff8e5',11);
      } else if (n === 8) {
        b += '<rect x="82" y="111" width="596" height="42" rx="11" fill="#f1e4c9" stroke="#9a7c56" stroke-width="2"/><path d="M106 111V84H655V111" fill="#f5e8cf" stroke="#987854" stroke-width="2"/><circle cx="129" cy="69" r="10" fill="#e3ad7e"/><path d="M119 82H139V111H119Z" fill="#3b8290"/><path d="M149 70Q173 51 197 70M154 84Q178 67 202 84M159 98Q180 84 204 98" fill="none" stroke="#2f9197" stroke-width="3"/>' + person(338,153,'kid','#d3983e','mf-d03-listener') + person(586,153,'elder','#4a7580','') + book(473,118,'') +
          mover('d03-s08-listen-path','d03-s08-sound','M198 75C282 47 387 47 467 85','<path d="M-8-10V10M-1-15V15M6-9V9" stroke="#fff5d6" stroke-width="3" stroke-linecap="round"/>',.08,.9,false) + label(335,36,'شنیدن → گوش‌دادن → فهمیدن','#fffdf2',12);
      } else if (n === 9) {
        b += '<rect x="66" y="28" width="628" height="121" rx="18" fill="#f4e9cf" stroke="#ad8b57" stroke-width="2.5"/><path d="M87 112Q200 82 305 113T520 107T673 111V145H87Z" fill="#9eaf87"/><path d="M381 112V66M381 85L353 68M381 81L408 60" stroke="#76543b" stroke-width="6"/><circle cx="381" cy="54" r="17" fill="#ffe295"/><text x="382" y="62" text-anchor="middle" fill="#614821" font-size="20" font-weight="900">خرد</text>' + person(157,153,'elder','#697182','') + person(600,153,'kid','#248395','') + book(378,122,'') +
          mover('d03-s09-idea-path','d03-s09-idea','M193 83C271 45 324 74 379 83','<path d="M0-13L4-4L13 0L4 4L0 13L-4 4L-13 0L-4-4Z" fill="#ffe08a" stroke="#98733a" stroke-width="1.5"/>',.12,.85,false) + label(575,62,'اندیشه و یادگیری','#fff8e5',12) + label(381,32,'خرد راهنماست؛ دانش دلگشاست','#fffdf2',13);
      } else if (n === 10) {
        b += '<path d="M72 141H687" stroke="#d9c391" stroke-width="9" stroke-linecap="round"/><circle cx="174" cy="89" r="37" fill="#edf5dc" stroke="#7d985d" stroke-width="2"/><circle cx="380" cy="89" r="37" fill="#fff0c8" stroke="#b18a48" stroke-width="2"/><circle cx="586" cy="89" r="37" fill="#e5eff2" stroke="#5e8c8e" stroke-width="2"/>' +
          '<path d="M159 96Q174 69 189 96V107H159Z" fill="#b97a5b" stroke="#77513e" stroke-width="2"/><circle cx="174" cy="77" r="8" fill="#d9a37b"/><path d="M366 102V80M366 87L353 76M366 86L380 71" stroke="#658e57" stroke-width="3"/><circle cx="366" cy="70" r="8" fill="#82aa66"/><rect x="570" y="78" width="31" height="23" rx="3" fill="#fffdf0" stroke="#8c7353" stroke-width="2"/><path d="M575 84H596M575 90H592M575 96H589" stroke="#ba9e70" stroke-width="1.5"/>' +
          label(174,137,'مشاهده','#fffdf2',12) + label(380,137,'واژه‌سازی','#fffdf2',12) + label(586,137,'خِرَد','#fffdf2',12) + person(381,159,'elder','#6a7183','mf-d03-razi-summary') +
          mover('d03-s10-reason-path','d03-s10-wisdom','M174 89C255 46 301 49 380 89S505 132 586 89','<path d="M0-12L4-4L12 0L4 4L0 12L-4 4L-12 0L-4-4Z" fill="#ffe18a" stroke="#98733a" stroke-width="1.5"/>',.03,.96,false) + label(380,26,'رازی؛ دلیل‌آوری؛ واژه؛ دانش','#fffdf2',13);
      }
    } else if (did === 'd04') {
      if (n === 2) {
        b += person(372,157,'elder','#875c48','mf-d04-merchant') + '<path d="M316 111Q372 87 428 111V131H316Z" fill="#fff4d6" stroke="#8b6a48" stroke-width="2"/>' + label(372,121,'پندِ بازرگان','#75563d',12) +
          person(151,157,'kid','#278a91','') + person(591,157,'kid','#a66a88','') + person(224,157,'kid','#d39642','') +
          [[137,'آسایش','#e4f1df'],[380,'مقام','#fff0bf'],[621,'پاداش نیک','#e8e1f4']].map(function(x){return '<g><rect x="'+(x[0]-55)+'" y="47" width="110" height="40" rx="12" fill="'+x[2]+'" stroke="#9a805c" stroke-width="2"/>'+label(x[0],67,x[1],'#53634f',12)+'</g>';}).join('') + mover('d04-s02-choice-path','d04-s02-choice','M359 96C285 66 213 64 137 68S302 92 380 68S535 69 621 68','<path d="M0-10L4-3L11 0L4 3L0 10L-4 3L-11 0L-4-3Z" fill="#ffe18a" stroke="#94743d" stroke-width="1.5"/>',.04,.96,false) + label(378,28,'سه خواسته؛ سه راهِ پسندیده','#fffdf2',13);
      } else if (n === 3) {
        b += '<path d="M420 144L533 40L659 144Z" fill="#879b81" stroke="#6f806f" stroke-width="2"/><path d="M420 144L533 40L490 145Z" fill="#a9b6a0"/>' + person(107,157,'kid','#638691','mf-d04-resting') + person(316,157,'kid','#d7943e','mf-d04-worker') +
          '<path d="M122 119Q151 96 179 119" fill="none" stroke="#fff5d9" stroke-width="3"/><path d="M308 130L329 107L347 130" fill="none" stroke="#f7e5bd" stroke-width="4"/><path d="M338 72L350 51L362 72L350 69Z" fill="#ef9b4e" stroke="#a85c38" stroke-width="2"/>' +
          mover('d04-s03-effort-path','d04-s03-stone','M531 54C480 88 445 114 403 141','<path d="M-10 0L-6-8L3-10L10-4L8 5L0 10L-9 6Z" fill="#b5b9a9" stroke="#6f766d" stroke-width="2"/>',.06,.84,false) + label(151,74,'کاهلی؛ بی‌حرکتی','#fffdf2',12) + label(563,31,'کوششِ پیوسته','#fffdf2',12);
      } else if (n === 4) {
        [[177,'عقل','#b88335'],[382,'هنر','#287e81'],[586,'فضیلت','#87629b']].forEach(function(x){b+='<g><path d="M'+(x[0]-56)+' 120Q'+x[0]+' 82 '+(x[0]+56)+' 120V145H'+(x[0]-56)+'Z" fill="#8a5d3d" stroke="#f1d391" stroke-width="2"/><path d="M'+(x[0]-43)+' 118Q'+x[0]+' 91 '+(x[0]+43)+' 118V137H'+(x[0]-43)+'Z" fill="'+x[2]+'"/><path d="M'+x[0]+' 96L'+(x[0]+7)+' 109L'+(x[0]+20)+' 111L'+(x[0]+10)+' 120L'+(x[0]+12)+' 133L'+x[0]+' 127L'+(x[0]-12)+' 133L'+(x[0]-10)+' 120L'+(x[0]-20)+' 111L'+(x[0]-7)+' 109Z" fill="#ffe58d"/>'+label(x[0],154,x[1],'#fff8e5',12)+'</g>';});
        b += '<path d="M64 55Q150 30 231 55M527 55Q609 29 694 55" fill="none" stroke="#fff6cf" stroke-width="3" stroke-dasharray="4 7"/>' + mover('d04-s04-values-path','d04-s04-values','M177 91C248 45 311 48 382 91S511 137 586 91','<path d="M0-11L4-4L11 0L4 4L0 11L-4 4L-11 0L-4-4Z" fill="#ffe18a" stroke="#97713b" stroke-width="1.5"/>',.03,.96,false) + person(379,159,'elder','#8a614a','') + label(380,25,'سرمایهٔ ماندگار، فراتر از پول','#fffdf2',13);
      } else if (n === 5) {
        b += '<rect x="0" y="111" width="760" height="61" fill="#705039"/><path d="M0 111Q120 100 249 113T500 108T760 112" fill="none" stroke="#d6bc8a" stroke-width="5"/><path d="M315 110V148" stroke="#39824d" stroke-width="4"/>' + seed() +
          reveal('d04-s05-sprout','<path d="M0 0Q-3-18 2-33M1-20Q-15-24-17-37M3-24Q17-27 22-39" fill="none" stroke="#378b4e" stroke-width="4" stroke-linecap="round"/><path d="M-17-37Q-9-43 2-33M22-39Q12-45 3-34" fill="#83c15f"/>',.4,.78) +
          '<g class="mf-ls-mouse" transform="translate(546 137)"><ellipse rx="16" ry="9" fill="#8f8274"/><circle cx="13" cy="-5" r="8" fill="#a69b8e"/><circle cx="8" cy="-12" r="5" fill="#cbb3ac"/><circle cx="17" cy="-7" r="1.5" fill="#292727"/><path d="M-15 3Q-28 8-31 3" fill="none" stroke="#70655e" stroke-width="2"/></g>' +
          '<path d="M516 146H586V95H516Z" fill="#f2e3c3" stroke="#855f42" stroke-width="2"/><path d="M508 96L551 68L594 96" fill="#b77847" stroke="#80573c" stroke-width="2"/>' + label(291,74,'توانایی را بشناسان؛ با نیکی بکوش','#fffdf2',12) + label(547,58,'رفتارِ آزاردهنده؟','#fffdf2',11);
      } else if (n === 6) {
        b += '<rect x="61" y="35" width="638" height="107" rx="18" fill="#f4ead2" stroke="#ad936a" stroke-width="2"/>' +
          [[167,'دانهٔ پنهان','در خاک'],[318,'هنر و خرد','سرمایه'],[469,'کوشش','پایداری'],[620,'بخشش','راه پسندیده']].map(function(x,i){return '<g><rect x="'+(x[0]-62)+'" y="53" width="124" height="48" rx="12" fill="'+(['#e6f1df','#fff1c8','#e7edf4','#f3e3e7'][i])+'" stroke="#9e8860" stroke-width="2"/>'+label(x[0],76,x[1],'#4d5c52',11)+'</g>'+label(x[0],121,x[2],'#fffdf2',11);}).join('') +
          mover('d04-s06-evidence-path','d04-s06-pointer','M105 126C223 107 383 111 655 124','<circle r="8" fill="#ffe18b" stroke="#8e723b" stroke-width="2"/>',.04,.96,false) + label(380,23,'درست‌ونادرست؛ هر بار یک شاهد','#fffdf2',13);
      } else if (n === 7) {
        b += wordTile(198,84,'کوشیدن','#e8f1e2','') + wordTile(564,84,'کوشش','#fff0c8','') + '<path d="M253 84H506M506 84L492 75M506 84L492 93" fill="none" stroke="#bf8b42" stroke-width="4" stroke-linecap="round"/>' +
          '<path d="M195 106V137M184 116Q195 101 206 116M562 106V137M550 118Q562 100 574 118" stroke="#4a8a55" stroke-width="4" stroke-linecap="round"/>' + mover('d04-s07-suffix-path','d04-s07-suffix','M198 84C324 84 443 84 564 84','<circle r="8" fill="#ffe18a" stroke="#927240" stroke-width="2"/>',.04,.95,false) + person(380,157,'kid','#258493','') + label(380,27,'بُنِ واژه؛ راهی برای ساختنِ معنا','#fffdf2',13);
      } else if (n === 8) {
        b += '<rect x="61" y="103" width="638" height="45" rx="12" fill="#f1e5cf" stroke="#947959" stroke-width="2"/><path d="M79 103V77H681V103" fill="#fff6e2" stroke="#947959" stroke-width="2"/>' + person(204,151,'kid','#d18c3e','mf-d04-listener') + person(578,151,'elder','#277e89','mf-d04-teacher') +
          '<path d="M228 77Q269 48 309 76M240 88Q276 65 312 87M258 99Q282 83 308 98" fill="none" stroke="#fff7df" stroke-width="3"/>' + book(389,122,'') +
          reveal('d04-s08-focused-ear','<path d="M430 65Q446 43 463 63Q475 79 461 92Q450 101 451 111" fill="none" stroke="#ab6c78" stroke-width="6" stroke-linecap="round"/><circle cx="452" cy="111" r="3" fill="#ab6c78"/>',.25,.7) + label(382,33,'توجه؛ دنبال‌کردن؛ یادگرفتن','#fffdf2',12);
      } else if (n === 9) {
        b += '<rect width="760" height="172" fill="#24304d" opacity=".9"/><circle cx="672" cy="29" r="17" fill="#fff0b8"/><path d="M0 122L100 67L186 119L300 42L402 123L521 61L642 120L760 77V172H0Z" fill="#526378"/><path d="M0 151Q158 130 306 152T604 147T760 151V172H0Z" fill="#394d58"/><path d="M189 136V91M189 104L164 88M189 104L215 83" stroke="#735739" stroke-width="5"/><circle cx="189" cy="79" r="15" fill="#77a869"/>' +
          [person(346,158,'kid','#757b57','mf-d04-monkey-one'),person(399,158,'kid','#927b57','mf-d04-monkey-two'),person(451,158,'kid','#788b66','mf-d04-monkey-three')].join('') +
          reveal('d04-s09-firefly-glow','<circle cx="190" cy="86" r="31" fill="#ffdf72" opacity=".2"/><circle cx="190" cy="86" r="8" fill="#fff29c" stroke="#e6b94f" stroke-width="2"/><circle cx="190" cy="86" r="3" fill="#fff"/>',.1,.38) +
          mover('d04-s09-traveler-path','d04-s09-traveler','M574 139C532 112 501 124 470 141',person(0,0,'elder','#b47748',''),.45,.94,false) +
          mover('d04-s09-warning-path','d04-s09-bird','M195 80C260 39 329 60 378 92',bird(0,0,''),.3,.78,false) + label(380,22,'کرم شب‌تاب؛ مرغ هشدار می‌دهد','#fff8e5',13) + label(190,58,'نور؛ نه آتش','#fff6d5',11);
      } else if (n === 10) {
        b += '<rect x="55" y="42" width="650" height="102" rx="18" fill="#f3ead7" stroke="#ac8e61" stroke-width="2"/><path d="M115 116H646" stroke="#ccaa70" stroke-width="5"/><path d="M115 115V82M115 92L99 79M115 88L132 73" stroke="#775639" stroke-width="4"/><circle cx="115" cy="71" r="13" fill="#81ac66"/><path d="M299 114Q343 88 386 114" fill="none" stroke="#328d80" stroke-width="6"/><circle cx="343" cy="86" r="14" fill="#f7db77"/><path d="M570 114V77M570 91L551 77M570 87L591 70" stroke="#775639" stroke-width="4"/><circle cx="570" cy="66" r="14" fill="#77a766"/>' +
          [wordTile(116,114,'پایداری','#e6f0da',''),wordTile(343,127,'درستکاری','#fff0c3',''),wordTile(570,114,'زیرکی','#e4edf1','')].join('') + person(380,158,'elder','#865d46','mf-d04-merchant-summary') +
          mover('d04-s10-lessons-path','d04-s10-spark','M115 74C206 42 267 62 343 86S494 130 570 66','<path d="M0-11L4-4L11 0L4 4L0 11L-4 4L-11 0L-4-4Z" fill="#ffe28a" stroke="#9a773b" stroke-width="1.5"/>',.04,.96,false) + label(380,25,'پایداری؛ راست‌گویی؛ زیرکی','#fffdf2',13);
      }
    } else if (did === 'd05') {
      if (n === 2) {
        b += tree(390,161,1.08,'#507d4f','mf-d05-chenar') + '<path d="M83 160C135 148 157 133 177 111C196 88 180 68 211 55C245 39 263 72 289 63C320 52 311 21 347 20C371 19 384 34 397 49" fill="none" stroke="#65a14f" stroke-width="8" stroke-linecap="round"/><g class="mf-ls-gourd"><path d="M0-15C-14-20-22-7-18 7C-16 19-7 25 0 16C7 25 16 19 18 7C22-7 14-20 0-15Z" fill="#7fa64b" stroke="#456b3f" stroke-width="2"/><path d="M0-15Q3-25 11-27" fill="none" stroke="#79553a" stroke-width="3"/></g>' +
          mover('d05-s02-vine-path','d05-s02-gourd','M87 151C135 142 156 123 178 99S193 65 220 58S269 67 294 54S321 25 365 28', '<path d="M0-15C-14-20-22-7-18 7C-16 19-7 25 0 16C7 25 16 19 18 7C22-7 14-20 0-15Z" fill="#8cad4b" stroke="#456b3f" stroke-width="2"/><path d="M0-15Q3-25 11-27" fill="none" stroke="#79553a" stroke-width="3"/>',0,.89,true) +
          reveal('d05-s02-autumn-leaves','<path d="M0-12Q-9-4-2 7Q9 9 12-2Z" fill="#d88a4a" stroke="#80523a" stroke-width="1.5"/>',.66,.95) + label(389,33,'بیست روز؛ دویست سال','#fffdf2',13);
      } else if (n === 3) {
        b += tree(216,157,.76,'#527c4d','') + '<path d="M460 146C493 130 507 104 526 84C545 63 525 47 553 37" fill="none" stroke="#70a84f" stroke-width="8"/><path d="M549 38C534 24 539 10 554 10C570 10 572 28 560 38" fill="#88aa4c" stroke="#486a3f" stroke-width="2"/>' +
          '<rect x="80" y="32" width="183" height="49" rx="12" fill="#f4e6c9" stroke="#967653" stroke-width="2"/>'+label(171,56,'چنار؛ کهن‌سال','#72563a',13)+'<rect x="487" y="32" width="183" height="49" rx="12" fill="#ecf3df" stroke="#82955d" stroke-width="2"/>'+label(578,56,'کدو؛ زودبالارونده','#536342',13)+
          mover('d05-s03-evidence-path','d05-s03-loupe','M174 102C292 72 438 77 580 102','<circle r="13" fill="#e3fbff" fill-opacity=".72" stroke="#167889" stroke-width="3"/><path d="M10 10L22 22" stroke="#795b3a" stroke-width="5"/>',.04,.93,false) + label(378,135,'بادِ مهرگان؛ آزمونِ پایداری','#fffdf2',12);
      } else if (n === 4) {
        b += '<path d="M64 42Q91 22 118 42V139H64ZM642 42Q669 22 696 42V139H642Z" fill="#b84d4c"/><path d="M119 43Q380 4 641 43V140H119Z" fill="#f6e8ca" stroke="#9b7851" stroke-width="2"/>' +
          tree(275,139,.58,'#4f7e4e','') + '<path d="M469 137C494 116 483 94 507 79S531 54 545 41" fill="none" stroke="#6ca34e" stroke-width="6"/>' + label(380,27,'صحنهٔ نمایش؛ بُنِ گیاه و واژه','#715c44',13) +
          wordTile(377,104,'سَرو + بُن','#fff0ca','mf-d05-root-word') + mover('d05-s04-root-path','d05-s04-root-marker','M267 116C325 77 430 77 488 116','<circle r="8" fill="#ffe18a" stroke="#94743d" stroke-width="2"/>',.05,.94,false) + person(168,156,'kid','#278790','') + person(592,156,'kid','#d5953c','');
      } else if (n === 5) {
        b += '<path d="M579 97V55Q579 32 617 32H714Q746 32 746 56V97Z" fill="#f0ddb2" stroke="#8a6746" stroke-width="2.5"/><path d="M567 57L630 25L733 57" fill="#bd4e45" stroke="#75493a" stroke-width="3"/><path d="M596 69H727" stroke="#c79b54" stroke-width="5"/>' + person(643,101,'king','#965340','mf-d05-emperor') + person(220,156,'kid','#338491','mf-d05-ping') + pot(221,151,'','') +
          [[141,'گلِ سرخ','#d65566'],[317,'گلِ زرد','#f2ca54'],[477,'لاله','#d8799c']].map(function(x){return flower(x[0],151,.8,x[2],'');}).join('') +
          mover('d05-s05-seed-path','d05-s05-seed','M622 99C514 66 380 69 250 121',seed(),.1,.91,false) + label(382,24,'فرمانِ امپراتور؛ یک سال فرصت','#fffdf2',13);
      } else if (n === 6) {
        b += person(226,156,'kid','#338491','mf-d05-ping') + pot(339,148,'','') + '<path d="M339 129V104M339 113Q323 104 319 93M340 112Q355 101 359 88" fill="none" stroke="#438251" stroke-width="4" stroke-linecap="round" opacity=".4"/><path d="M603 45A34 34 0 11602 44" fill="none" stroke="#b99552" stroke-width="3"/><path d="M603 45L618 50L607 58" fill="none" stroke="#b99552" stroke-width="3"/><text x="605" y="42" text-anchor="middle" fill="#fff4d0" font-size="20" font-weight="900">یک سال</text>' +
          mover('d05-s06-water-path','d05-s06-water','M129 66C214 76 275 103 334 127','<path d="M0-11Q-8 0-7 5A7 7 0 007 5Q8 0 0-11Z" fill="#67c6d1" stroke="#25788b" stroke-width="1.5"/>',.08,.83,false) + label(348,78,'هر روز آب داد؛ جوانه‌ای نرویید','#fffdf2',12);
      } else if (n === 7) {
        b += '<path d="M530 90V46Q530 20 573 20H720Q752 20 752 47V90Z" fill="#f2dfb7" stroke="#8d6b46" stroke-width="2.5"/><path d="M520 46L608 9L743 46" fill="#bd4e45" stroke="#75493a" stroke-width="3"/>' + person(656,100,'king','#965340','') +
          [flower(190,152,.82,'#e6596d',''),flower(304,152,.82,'#ecc45b',''),flower(420,152,.8,'#a97bc0','')].join('') + person(126,157,'kid','#338491','mf-d05-ping') + pot(124,154,'mf-d05-empty-pot','#bd764f') +
          mover('d05-s07-palace-path','d05-s07-ping','M74 137C200 112 337 118 482 126',person(0,0,'kid','#338491',''),.08,.75,false) + label(377,29,'دیگران گل آوردند؛ پینگ گلدانِ خالی','#fffdf2',12);
      } else if (n === 8) {
        b += '<path d="M0 145H760" stroke="#805b40" stroke-width="5"/><rect x="295" y="96" width="170" height="51" rx="18" fill="#fff8e8" stroke="#9b7a4d" stroke-width="2"/><path d="M319 105L440 138M440 105L319 138" stroke="#b7a488" stroke-width="2" stroke-dasharray="5 5"/>' +
          person(270,155,'kid','#338491','mf-d05-ping') + person(576,155,'king','#965340','mf-d05-emperor') + pot(365,98,'mf-d05-empty-pot','#bd764f') +
          reveal('d05-s08-crown','<path d="M498 91L504 70L519 83L533 62L546 82L562 70L568 94Z" fill="#f0cb5d" stroke="#9a6c2a" stroke-width="2"/><circle cx="533" cy="78" r="4" fill="#d4565f"/>',.62,.9) +
          mover('d05-s08-truth-path','d05-s08-truth','M389 79C448 50 489 57 531 75','<path d="M0-10L3-3L10 0L3 3L0 10L-3 3L-10 0L-3-3Z" fill="#fff0a1" stroke="#aa8135" stroke-width="1.5"/>',.28,.92,false) + label(384,29,'دانه‌ها پخته بودند؛ درستکاری پیروز شد','#fffdf2',12);
      } else if (n === 9) {
        b += book(137,126,'') + pot(352,147,'mf-d05-empty-pot','#bd764f') + '<circle cx="561" cy="77" r="33" fill="#fff4d4" stroke="#af8c54" stroke-width="2"/><text x="561" y="88" text-anchor="middle" fill="#b04d56" font-size="30" font-weight="900">؟</text>' +
          mover('d05-s09-evidence-path','d05-s09-clue','M184 116C247 82 299 92 348 119S453 112 520 85','<circle r="10" fill="#fff0a1" stroke="#a17a34" stroke-width="2"/><path d="M-4 0L-1 4L6-5" fill="none" stroke="#327c56" stroke-width="2"/>',.04,.92,false) + label(354,36,'چرا پینگ را برگزیدند؟','#fffdf2',13) + label(557,128,'راست‌گویی','#fff8e5',12);
      } else if (n === 10) {
        b += tree(213,156,.67,'#587e4c','') + '<path d="M126 150Q210 139 302 151V172H126Z" fill="#72513a"/><path d="M172 149V162M250 149V162" stroke="#a88151" stroke-width="2"/><rect x="184" y="143" width="37" height="12" rx="3" fill="#e4b75d" stroke="#8b6737" stroke-width="2"/>' +
          person(102,156,'kid','#b47a4b','') + person(567,156,'elder','#477c87','mf-d05-judge') + '<path d="M520 111Q570 83 621 111V128H520Z" fill="#fff3d0" stroke="#8b7655" stroke-width="2"/>' +
          mover('d05-s10-clue-path','d05-s10-clue','M215 143C311 68 430 76 536 117','<circle r="11" fill="#ffe18a" stroke="#966d36" stroke-width="2"/><path d="M-5 0H5M0-5V5" stroke="#795d37" stroke-width="2"/>',.02,.94,false) + label(379,27,'سرنخِ زیر درخت؛ زر به صاحبش بازگشت','#fffdf2',12);
      } else if (n === 11) {
        b += '<path d="M68 145Q190 126 316 145T548 140T708 145" fill="none" stroke="#d7c292" stroke-width="11"/><path d="M175 145V73M175 98L146 78M175 91L205 68" stroke="#745339" stroke-width="7"/><circle cx="175" cy="60" r="22" fill="#6f994d"/><circle cx="157" cy="67" r="14" fill="#83a958"/><circle cx="194" cy="67" r="14" fill="#82a957"/>' +
          '<path d="M380 143C399 126 411 103 430 92C448 80 442 61 463 52" fill="none" stroke="#70a84f" stroke-width="7"/><g transform="translate(463 68)"><path d="M0-13C-12-17-19-6-15 6C-12 18-5 22 0 13C5 22 12 18 15 6C19-6 12-17 0-13Z" fill="#8cab4d" stroke="#4e713e" stroke-width="2"/></g><g transform="translate(591 127)"><path d="M-20-12H20L15 8Q0 19-15 8Z" fill="#bd764f" stroke="#76523e" stroke-width="2"/><path d="M-23-14H23" stroke="#e6c28f" stroke-width="5"/></g>' +
          mover('d05-s11-truth-path','d05-s11-gold','M208 87C311 43 429 78 562 125','<path d="M-13-6L0-12L13-6L13 7L0 13L-13 7Z" fill="#f2c957" stroke="#9d762b" stroke-width="2"/><path d="M-7 0H7M0-5V5" stroke="#a47729" stroke-width="1.5"/>',.15,.88,false) + label(380,25,'شعرِ استوار؛ پینگِ راستگو؛ حکایتِ زر','#fffdf2',13);
      }
    } else if (did === 'd06') {
      if (n === 2) {
        b += '<path d="M40 92Q100 59 159 92T278 92T397 92T516 92T700 92V147H40Z" fill="#496a77"/><path d="M55 106H700" stroke="#d4b778" stroke-width="4"/><path d="M68 126V90M78 126V90M88 126V90M98 126V90M108 126V90" stroke="#fff" stroke-width="2" opacity=".62"/>' +
          flag(378,149,'mf-d06-flag') + person(569,155,'kid','#d28c3d','mf-d06-champion') + person(196,155,'kid','#258392','') +
          mover('d06-s02-music-path','d06-s02-note','M350 88C421 52 491 63 558 90','<text x="0" y="0" text-anchor="middle" fill="#fff1a8" font-size="31" font-weight="900">♫</text>',.02,.92,false) + label(384,26,'پرچم برافراشته؛ سرود در ورزشگاه','#fffdf2',13) + reveal('d06-s02-medal','<circle cx="569" cy="113" r="13" fill="#f3cb59" stroke="#946b31" stroke-width="2"/>',.62,.9);
      } else if (n === 3) {
        b += flag(378,151,'') + '<rect x="245" y="39" width="270" height="91" rx="20" fill="#fffaf0" fill-opacity=".8" stroke="#b58b49" stroke-width="2"/><path d="M266 51H494V117H266Z" fill="#f1e6cb"/><path d="M275 102L325 61L365 101L411 55L485 105" fill="none" stroke="#6f988a" stroke-width="4"/><path d="M275 108Q376 81 485 108" fill="none" stroke="#4594a3" stroke-width="5"/><circle cx="382" cy="76" r="14" fill="#e6b958"/>' +
          person(164,155,'kid','#22858f','') + person(598,155,'kid','#a76b82','') + mover('d06-s03-mirror-path','d06-s03-reflection','M176 91C254 50 326 74 381 88','<circle r="9" fill="#fff2a6"/><path d="M0-15V-10M-15 0H-10M15 0H10" stroke="#cf9e3e" stroke-width="2"/>',.08,.85,false) + label(382,25,'گذشته، آرزوها و پیروزی‌ها','#fffdf2',13);
      } else if (n === 4) {
        b += '<path d="M0 118L115 54L207 118L304 29L416 119L519 60L620 119L716 46L760 73V172H0Z" fill="#879f91"/><path d="M0 140Q177 119 320 141T600 134T760 137V172H0Z" fill="#74a568"/><path d="M57 147Q163 126 277 144T498 139" fill="none" stroke="#4ba5ac" stroke-width="9"/><circle cx="632" cy="37" r="18" fill="#ffe390"/>' +
          person(377,157,'kid','#268394','mf-d06-poet') + book(376,112,'') + mover('d06-s04-poem-path','d06-s04-line','M281 78C344 50 429 52 487 79','<path d="M-17-6H17M-14 0H14M-11 6H11" stroke="#fff3c0" stroke-width="2.2" stroke-linecap="round"/>',.03,.95,false) + label(382,25,'خوشا مرز ایران؛ تصویرِ خاک و گل','#fffdf2',13);
      } else if (n === 5) {
        b += book(385,119,'') + person(154,157,'kid','#287f8e','') + person(613,157,'kid','#d18c3d','') + person(266,157,'kid','#a36d8c','') + person(504,157,'kid','#51896a','') +
          mover('d06-s05-language-path','d06-s05-ribbon','M191 79C285 29 465 30 578 77','<path d="M-14-7Q0 0 14-7M-14 0Q0 7 14 0M-14 7Q0 14 14 7" fill="none" stroke="#fff0a8" stroke-width="3" stroke-linecap="round"/>',.04,.93,false) + label(382,25,'فارسی؛ پیوندِ مردم و فرهنگ','#fffdf2',13);
      } else if (n === 6) {
        b += '<path d="M67 136C165 104 235 139 321 111S496 82 679 111" fill="none" stroke="#f5e2bc" stroke-width="13" stroke-linecap="round"/>' +
          [[148,'اندیشیدن'],[302,'یافتن'],[458,'شناختن'],[617,'خواندن']].map(function(x,i){return '<g><circle cx="'+x[0]+'" cy="'+(125-i%2*17)+'" r="25" fill="'+(['#488985','#c39545','#8672a4','#518a62'][i])+'" stroke="#fff4d1" stroke-width="3"/>'+label(x[0],125-i%2*17,x[1],'#fffdf2',10)+'</g>';}).join('') +
          mover('d06-s06-four-steps','d06-s06-reader','M81 131C180 102 234 132 321 111S499 82 672 109',person(0,0,'kid','#21818f',''),.02,.97,true) + book(382,47,'') + label(382,23,'چهار گام؛ از اندیشه تا خواندن','#fffdf2',13);
      } else if (n === 7) {
        b += flag(380,154,'') + '<path d="M0 138L92 82L167 136L252 60L337 138L444 72L536 139L642 58L760 134V172H0Z" fill="#8ba596"/>' + person(225,156,'kid','#248592','') + person(540,156,'kid','#d3913d','') + person(380,156,'kid','#a86683','') +
          mover('d06-s07-voice-path','d06-s07-voice','M230 83C309 39 449 39 531 83','<circle r="8" fill="#fff2b1"/><circle r="18" fill="none" stroke="#fff3c3" stroke-width="2"/><circle r="29" fill="none" stroke="#fff3c3" stroke-width="1.5"/>',.05,.92,false) + label(380,25,'ای ایران؛ صدای هم‌خوانی','#fffdf2',13);
      } else if (n === 8) {
        b += '<path d="M0 127L103 52L186 119L301 24L405 127L520 45L617 120L714 54L760 81V172H0Z" fill="#778e83"/><path d="M0 140Q180 120 348 143T650 136T760 140V172H0Z" fill="#baa36e"/><path d="M0 157Q146 143 282 159T550 154T760 157" fill="none" stroke="#c99e59" stroke-width="11"/><path d="M0 105Q99 92 186 104" fill="none" stroke="#68b7c0" stroke-width="7"/><path d="M305 106L330 67L365 102L399 53L435 105" fill="#b8b6a3" stroke="#747d72" stroke-width="2"/>' + person(584,155,'kid','#298492','') + label(382,26,'سنگِ کوه؛ خاکِ دشت؛ ارزشِ سرزمین','#fffdf2',13) + mover('d06-s08-gem-path','d06-s08-gem','M310 89C385 55 473 66 557 97','<path d="M0-12L10-4L7 9H-7L-10-4Z" fill="#f2cf6e" stroke="#906e38" stroke-width="2"/>',.08,.88,false);
      } else if (n === 9) {
        b += '<path d="M0 118L98 71L177 120L286 57L366 118L480 62L566 118L683 59L760 90V172H0Z" fill="#91a895"/><path d="M0 135Q123 117 245 136T484 130T760 132V172H0Z" fill="#65a76b"/><path d="M0 157Q114 142 241 158T485 154T760 158" fill="none" stroke="#4ca7ae" stroke-width="10"/><path d="M363 151V96M363 116L340 104M363 112L388 96" stroke="#477e4e" stroke-width="5"/><circle cx="363" cy="83" r="13" fill="#e97d8e"/>' + person(179,157,'kid','#268390','mf-d06-home-child') + person(575,157,'kid','#bb704e','') + mover('d06-s09-song-path','d06-s09-song','M203 84C271 49 323 64 365 88','<circle r="9" fill="#ffe18b"/><circle r="20" fill="none" stroke="#fff4c6" stroke-width="2"/>',.05,.8,false) + label(380,26,'ایران؛ خرّم‌بهشتِ شعر','#fffdf2',13);
      } else if (n === 10) {
        b += '<rect x="94" y="39" width="570" height="99" rx="13" fill="#fff9e9" stroke="#a98a5c" stroke-width="2"/><path d="M123 70H435M123 87H410M123 104H462" stroke="#c8b58d" stroke-width="3" stroke-linecap="round"/>' + person(110,157,'kid','#278591','') +
          mover('d06-s10-write-path','d06-s10-pen','M126 105C226 62 344 89 440 70','<path d="M0 0L42-38L49-31L9 8L-2 11Z" fill="#d8a04c" stroke="#765637" stroke-width="2"/><path d="M42-38L49-31" stroke="#fff1c7" stroke-width="2"/>',.03,.84,true) +
          reveal('d06-s10-check','<circle cx="540" cy="78" r="20" fill="#edfae7" stroke="#458d5c" stroke-width="3"/><path d="M529 78L537 86L552 66" fill="none" stroke="#347b51" stroke-width="4"/>',.56,.84) + label(380,24,'پاسخِ کامل؛ آمادهٔ نوشتن','#fffdf2',13);
      } else if (n === 11) {
        b += '<rect x="246" y="37" width="277" height="99" rx="12" fill="#f6ecd4" stroke="#9b815e" stroke-width="2"/><path d="M384 46V129" stroke="#c8ae7b" stroke-width="2"/>' + book(384,100,'') + person(154,157,'kid','#258391','mf-d06-reader-one') + person(604,157,'kid','#d3913d','mf-d06-reader-two') +
          mover('d06-s11-understanding-path','d06-s11-meaning','M215 80C284 47 345 59 384 78S485 91 555 74','<circle r="10" fill="#fff0a1" stroke="#ad8037" stroke-width="2"/><path d="M-5 0H5M0-5V5" stroke="#836437" stroke-width="2"/>',.03,.96,false) + label(382,24,'از بیتِ شعر تا دلیلِ پاسخ','#fffdf2',13);
      } else if (n === 12) {
        b += '<path d="M75 141H683" stroke="#d5bd87" stroke-width="8" stroke-linecap="round"/><circle cx="190" cy="82" r="40" fill="#e6f0e3" stroke="#8ca47e" stroke-width="2"/><circle cx="380" cy="82" r="40" fill="#f4e7cc" stroke="#af8c55" stroke-width="2"/><circle cx="570" cy="82" r="40" fill="#e5eef3" stroke="#77929d" stroke-width="2"/>' +
          flag(190,144,'mf-d06-summary-flag') + book(380,105,'') + '<path d="M570 105V69M570 84L551 70M570 82L590 64" stroke="#74553b" stroke-width="4"/><circle cx="570" cy="57" r="11" fill="#86ad68"/><circle cx="557" cy="66" r="8" fill="#92b977"/><circle cx="583" cy="65" r="8" fill="#92b977"/>' +
          label(190,135,'سرود','#fffdf2',11) + label(380,138,'فارسی','#fffdf2',11) + label(570,135,'همکاری','#fffdf2',11) + person(380,159,'kid','#358595','mf-d06-summary-reader') +
          mover('d06-s12-summary-path','d06-s12-note','M190 82C268 41 319 50 380 82S494 122 570 82','<text x="0" y="7" text-anchor="middle" fill="#c28c37" font-size="26" font-weight="900">♫</text>',.04,.96,false) + label(380,25,'سرود؛ زبان؛ همکاری؛ خواندن','#fffdf2',13);
      }
    } else if (did === 'd08') {
      if (n === 2) {
        b += '<defs><linearGradient id="mfD08PassSky" x2="0" y2="1"><stop stop-color="#b6d5df"/><stop offset=".64" stop-color="#f3d9b4"/><stop offset="1" stop-color="#e9c99a"/></linearGradient></defs><rect width="760" height="172" fill="url(#mfD08PassSky)"/><circle cx="653" cy="35" r="17" fill="#ffe2a0"/><path d="M0 104L70 63L142 100L218 52L286 103L352 58L428 103L508 48L578 101L650 51L760 98V145H0Z" fill="#b5b3a5"/><path d="M0 0H159L207 29L180 56L239 87L206 117L269 172H0Z" fill="#747b75" stroke="#535e5a" stroke-width="3"/><path d="M0 0H82L121 35L101 59L154 89L129 116L186 162" fill="none" stroke="#aeb0a2" stroke-width="7" opacity=".58"/><path d="M760 0H616L580 27L610 53L553 80L582 107L516 139L548 172H760Z" fill="#687570" stroke="#4b5955" stroke-width="3"/><path d="M760 0H695L663 38L685 63L631 91L661 118L612 151" fill="none" stroke="#a6aca1" stroke-width="7" opacity=".48"/><path d="M0 160C108 146 197 156 279 145S399 132 471 145S633 158 760 150" fill="none" stroke="#766d5d" stroke-width="25" stroke-linecap="round"/><path d="M0 159C108 146 197 156 279 145S399 132 471 145S633 158 760 150" fill="none" stroke="#d4bd91" stroke-width="16" stroke-linecap="round"/><path d="M473 106L521 91L584 98L632 114L648 124" fill="none" stroke="#a9aa9d" stroke-width="12" stroke-linecap="round"/><path d="M486 106L537 100L587 108" fill="none" stroke="#d7c79f" stroke-width="3" stroke-linecap="round"/>';
        b += d08Warrior(557, 107, 'persian', .76, 'signal', 'mf-d08-ariobarzan') + d08Warrior(511, 114, 'persian', .55, 'march', 'mf-d08-s02-guard') + d08Warrior(607, 118, 'persian', .56, 'march', 'mf-d08-s02-guard');
        b += mover('d08-s02-army-path', 'd08-s02-scout', 'M31 157C110 145 196 157 291 141', d08Troop('alexander', true), .02, .72, false) + label(186, 119, 'سپاهِ اسکندر در راهِ پارس', '#fff8e5', 11) + label(555, 48, 'آریوبرزن بر بلندیِ گذرگاه', '#fff8e5', 11);
      } else if (n === 3) {
        b += '<defs><linearGradient id="mfD08DawnSky" x2="0" y2="1"><stop stop-color="#25334f"/><stop offset=".52" stop-color="#665b69"/><stop offset="1" stop-color="#edb98e"/></linearGradient></defs><rect width="760" height="172" fill="url(#mfD08DawnSky)"/>' +
          reveal('mf-d08-s03-sunrise', '<circle cx="651" cy="103" r="28" fill="#ffd782"/><path d="M651 65V57M616 79L611 73M685 79L691 73" stroke="#ffe8ae" stroke-width="3" stroke-linecap="round"/>', .4, .82) +
          '<path d="M0 109L76 73L145 104L228 65L304 111L373 74L451 108L534 65L611 107L678 72L760 104V172H0Z" fill="#8d8f8b"/><path d="M0 0H163L201 33L180 59L230 87L194 118L254 172H0Z" fill="#58645f" stroke="#424f4f" stroke-width="3"/><path d="M760 0H617L582 29L610 54L555 82L581 109L505 143L541 172H760Z" fill="#53625f" stroke="#3f4c4d" stroke-width="3"/><path d="M0 158C103 148 195 158 276 146S399 134 478 145S628 158 760 150" fill="none" stroke="#5d574f" stroke-width="24" stroke-linecap="round"/><path d="M0 158C103 148 195 158 276 146S399 134 478 145S628 158 760 150" fill="none" stroke="#baa27b" stroke-width="14" stroke-linecap="round"/><path d="M301 144C336 129 354 115 375 99S420 79 466 72" fill="none" stroke="#c5b184" stroke-width="6" stroke-dasharray="4 5" stroke-linecap="round"/><path d="M411 75L454 58L506 68L528 81L500 94L443 91Z" fill="#64716b" stroke="#424e4d" stroke-width="2"/><path d="M427 75L467 67L506 77" fill="none" stroke="#c5bda6" stroke-width="2" opacity=".7"/>';
        b += mover('d08-s03-column-path', 'd08-s03-soldier', 'M37 158C124 145 208 157 301 144', d08Troop('alexander', true), .02, .52, false) +
          mover('d08-s03-ascent-path', 'd08-s03-defenders', 'M294 145C335 130 352 116 376 99S419 80 468 72', '<g class="mf-d08-ascent-party">' + d08Warrior(-13, 4, 'persian', .65, 'signal', 'mf-d08-ariobarzan') + d08Warrior(14, 1, 'persian', .48, 'march', '') + d08Warrior(31, -4, 'persian', .44, 'march', '') + '</g>', .24, .78, false) +
          label(468, 46, 'آماده‌باش بر فرازِ کوه', '#fff8e5', 11) + label(650, 27, 'سپیده‌دم', '#fff5d6', 11);
      } else if (n === 4) {
        b += '<defs><linearGradient id="mfD08StoneSky" x2="0" y2="1"><stop stop-color="#a9c6ce"/><stop offset="1" stop-color="#efd5ac"/></linearGradient></defs><rect width="760" height="172" fill="url(#mfD08StoneSky)"/><path d="M0 0H164L204 32L179 54L231 76L210 102L286 120L258 172H0Z" fill="#727c77" stroke="#4e5a58" stroke-width="3"/><path d="M0 0H96L130 31L114 53L162 81L145 108L207 158" fill="none" stroke="#b3b4a5" stroke-width="7" opacity=".53"/><path d="M760 0H604L566 28L594 53L542 78L520 109L470 143L511 172H760Z" fill="#697570" stroke="#4c5855" stroke-width="3"/><path d="M760 0H694L655 39L674 65L622 94L645 118L600 154" fill="none" stroke="#afb0a1" stroke-width="7" opacity=".48"/><path d="M248 77L337 20L407 63L454 112L475 145" fill="#858d85" stroke="#596460" stroke-width="3"/><path d="M337 21L362 58L388 77L421 101L454 137" fill="none" stroke="#c7c5b6" stroke-width="9" stroke-linecap="round"/><path d="M0 158C114 148 213 160 301 149S421 135 500 145S641 158 760 150" fill="none" stroke="#6b6255" stroke-width="26" stroke-linecap="round"/><path d="M0 158C114 148 213 160 301 149S421 135 500 145S641 158 760 150" fill="none" stroke="#c6ad82" stroke-width="15" stroke-linecap="round"/><path d="M173 101L213 88L256 94L286 109" fill="none" stroke="#a6a89c" stroke-width="12" stroke-linecap="round"/>';
        b += d08Warrior(204, 101, 'persian', .72, 'signal', 'mf-d08-ariobarzan') + d08Warrior(164, 106, 'persian', .51, 'march', 'mf-d08-s04-guard') + d08Warrior(244, 105, 'persian', .52, 'march', 'mf-d08-s04-guard');
        b += mover('d08-s04-army-in-path', 'd08-s04-army-in', 'M711 153C640 139 595 141 531 145', d08Troop('alexander', true), .02, .34, false) +
          mover('d08-s04-rock-one-path', 'd08-s04-rock-one mf-d08-rolling-rock', 'M342 30C376 66 410 104 459 139', d08Boulder('#9ca39a', 1.02), .18, .75, false, 540) +
          mover('d08-s04-rock-two-path', 'd08-s04-rock-two mf-d08-rolling-rock', 'M384 49C409 78 439 111 486 145', d08Boulder('#b1b2a6', .77), .3, .84, false, -420) +
          mover('d08-s04-retreat-path', 'd08-s04-retreating-column', 'M527 145C593 134 649 140 714 153', d08Troop('alexander', true), .62, .98, false) +
          label(384, 20, 'فرمانِ آریوبرزن؛ راهِ تنگ با سنگ‌ها بسته می‌شود', '#fff8e5', 12) + label(621, 123, 'بازگشتِ سپاهِ مهاجم', '#fff8e5', 10);
      } else if (n === 5) {
        b += '<defs><linearGradient id="mfD08NightSky" x2="0" y2="1"><stop stop-color="#17253b"/><stop offset=".7" stop-color="#344456"/><stop offset="1" stop-color="#5a5c5c"/></linearGradient></defs><rect width="760" height="172" fill="url(#mfD08NightSky)"/><circle cx="671" cy="29" r="13" fill="#e4dfc1"/><circle cx="121" cy="34" r="1.8" fill="#e7e5d8"/><circle cx="282" cy="26" r="1.5" fill="#e7e5d8"/><circle cx="478" cy="38" r="1.7" fill="#e7e5d8"/><circle cx="552" cy="22" r="1.3" fill="#e7e5d8"/><path d="M0 104L80 70L145 101L227 62L303 105L387 71L466 103L552 64L630 102L700 68L760 91V172H0Z" fill="#45535a"/><path d="M0 0H169L208 34L185 62L244 90L216 120L273 172H0Z" fill="#313e45" stroke="#202c35" stroke-width="3"/><path d="M760 0H618L579 31L605 58L551 84L581 111L509 146L546 172H760Z" fill="#303c44" stroke="#202b34" stroke-width="3"/><path d="M263 101L323 76L387 80L440 70L503 89L535 109L494 126L330 126Z" fill="#59635f" stroke="#303e40" stroke-width="3"/><path d="M290 103Q345 89 398 98T495 100" fill="none" stroke="#9e9e8d" stroke-width="3"/><path d="M57 151C111 134 152 139 182 119S221 106 250 98S281 81 323 84" fill="none" stroke="#aaa48f" stroke-width="5" stroke-dasharray="4 5" stroke-linecap="round"/><path d="M57 151C111 134 152 139 182 119S221 106 250 98S281 81 323 84" fill="none" stroke="#495155" stroke-width="2" stroke-dasharray="5 6" stroke-linecap="round"/><path d="M326 89C352 62 390 60 425 76M505 140C486 118 465 104 433 98" fill="none" stroke="#d6c69f" stroke-width="3" stroke-dasharray="4 6" stroke-linecap="round"/>';
        b += d08CaptiveGuide(83, 156, .72) + d08Warrior(126, 159, 'alexander', .43, 'march', 'mf-d08-s05-escort') +
          d08Warrior(370, 117, 'persian', .72, 'stand', 'mf-d08-ariobarzan mf-d08-s05-defender') + d08Warrior(333, 119, 'persian', .52, 'stand', 'mf-d08-s05-defender') + d08Warrior(410, 121, 'persian', .5, 'stand', 'mf-d08-s05-defender');
        b += mover('d08-s05-hidden-path', 'd08-s05-scout', 'M112 147C155 128 175 121 198 111S231 97 254 95S287 81 323 84', d08Troop('alexander', true), .08, .58, false) +
          mover('d08-s05-west-flank-path', 'd08-s05-west-flank', 'M181 120C219 101 258 91 309 94', d08Troop('alexander', true), .48, .9, false) +
          mover('d08-s05-east-flank-path', 'd08-s05-east-flank', 'M618 143C572 117 534 102 482 98', d08Troop('alexander', true), .56, .96, false) +
          label(382, 20, 'شب؛ راهِ پنهان؛ محاصرهٔ سپاهِ آریوبرزن', '#fff5da', 12) + label(105, 115, 'اسیر، راه را نشان می‌دهد', '#fff5da', 9) + label(374, 63, 'ایستادگی در محاصره', '#fff5da', 10);
      } else if (n === 6) {
        b += '<path d="M92 136H668" stroke="#876343" stroke-width="5"/><path d="M122 132V79H278V132M305 132V79H461V132M488 132V79H644V132" fill="#f2e3c8" stroke="#8a6b49" stroke-width="2"/><path d="M122 79L200 49L278 79M305 79L383 49L461 79M488 79L566 49L644 79" fill="#b97847" stroke="#775639" stroke-width="2"/><circle cx="200" cy="94" r="15" fill="#d6ad65"/><circle cx="383" cy="94" r="15" fill="#448b84"/><circle cx="566" cy="94" r="15" fill="#ab6279"/>' + person(185,157,'kid','#258391','') + person(383,157,'kid','#d18f3f','') + person(581,157,'kid','#8a6394','') +
          mover('d08-s06-remembrance-path','d08-s06-reader','M183 112C285 75 473 77 578 112','<path d="M0-10L3-3L10 0L3 3L0 10L-3 3L-10 0L-3-3Z" fill="#ffe28b"/>',.02,.96,false) + label(381,26,'یادِ دلاوران؛ پایداری و فداکاری','#fffdf2',13);
      } else if (n === 7) {
        b += book(381,126,'') + person(165,156,'kid','#258391','') + '<rect x="480" y="45" width="202" height="87" rx="14" fill="#f3e8d0" stroke="#987a56" stroke-width="2"/><path d="M502 66H659M502 81H636M502 96H650" stroke="#bba57d" stroke-width="3" stroke-linecap="round"/>' +
          mover('d08-s07-evidence-path','d08-s07-loupe','M190 110C298 59 411 67 518 83','<circle r="14" fill="#e2fcff" fill-opacity=".75" stroke="#167c8b" stroke-width="3"/><path d="M10 10L22 22" stroke="#775b3a" stroke-width="5"/>',.02,.92,false) + label(579,30,'شاهدِ متن','#fff8e5',12) + label(379,27,'درست‌ونادرست را با عبارتِ کتاب بسنج','#fffdf2',12);
      } else if (n === 8) {
        b += person(267,157,'soldier','#8b4b42','mf-d08-s08-hero') + flag(381,153,'') + '<path d="M448 133L522 57L597 133" fill="#8f9a8e"/><circle cx="522" cy="57" r="23" fill="#ffe18a" opacity=".22"/><path d="M102 132Q172 114 240 133" fill="none" stroke="#d6c28e" stroke-width="8"/>' +
          reveal('d08-s08-courage-spark','<path d="M0-14L4-4L14 0L4 4L0 14L-4 4L-14 0L-4-4Z" fill="#ffe18a"/>',.42,.75) + label(523,31,'شجاعت','#fff8e5',12) + label(162,99,'میهن‌دوستی','#fff8e5',12);
      } else if (n === 9) {
        b += '<rect x="101" y="37" width="314" height="103" rx="13" fill="#fff8e9" stroke="#927854" stroke-width="2"/><path d="M116 62H396M116 79H367M116 96H383M116 113H344" stroke="#c3ae83" stroke-width="2.5" stroke-linecap="round"/>' + book(255,130,'') + person(527,156,'kid','#258391','') +
          '<path d="M486 138L558 108L620 138M486 138L558 79L620 138" fill="none" stroke="#fff1c4" stroke-width="2.5" stroke-dasharray="5 6"/>' +
          mover('d08-s09-question-path','d08-s09-question','M442 69C492 51 550 61 592 101','<circle r="14" fill="#fff4d1" stroke="#bd8b35" stroke-width="2"/><text x="0" y="7" text-anchor="middle" fill="#a65b4d" font-size="22" font-weight="900">؟</text>',.02,.94,false) + label(260,25,'نامِ دلاوران؛ یک پرسشِ تازه','#fffdf2',13);
      } else if (n === 10) {
        b += '<rect x="73" y="46" width="614" height="86" rx="18" fill="#f5ead2" stroke="#ad9065" stroke-width="2"/><circle cx="151" cy="89" r="28" fill="#ddefe4" stroke="#578d6e" stroke-width="2"/><circle cx="609" cy="89" r="28" fill="#e8e2f2" stroke="#8670a4" stroke-width="2"/>' +
          label(151,90,'ایران','#3a725a',12) + label(609,90,'هنر','#705b8d',12) + wordTile(377,89,'دوست','#fff0c3','') +
          mover('d08-s10-word-path','d08-s10-link','M181 89C252 42 308 48 330 82M426 94C473 134 533 130 579 91','<circle r="7" fill="#f3cb5d" stroke="#987236" stroke-width="2"/>',.06,.93,false) + label(380,25,'میهن‌دوست؛ انسان‌دوست؛ هنردوست','#fffdf2',13);
      } else if (n === 11) {
        b += '<path d="M0 111Q145 90 290 113T580 107T760 112V172H0Z" fill="#4d9c9e"/><path d="M0 125Q150 107 281 128T560 120T760 126" fill="none" stroke="#e8ffff" stroke-width="3"/><path d="M531 126L580 105L636 124" fill="#7f5739" stroke="#543f32" stroke-width="2"/><path d="M552 118V81L592 95V117" fill="#f2d8a9" stroke="#7f5739" stroke-width="2"/><path d="M90 139L140 120L195 139" fill="#895f3d" stroke="#604432" stroke-width="2"/><path d="M108 130V102L151 117V133" fill="#f4e2be" stroke="#805d3d" stroke-width="2"/>' + person(302,155,'elder','#7d624f','mf-d08-s11-father') + '<g class="mf-d08-baby"><circle cx="367" cy="131" r="10" fill="#dfa880" stroke="#805944" stroke-width="1.4"/><path d="M354 143Q367 135 380 143L386 158H348Z" fill="#f2d4a7" stroke="#8c6f54" stroke-width="1.5"/></g>' +
          mover('d08-s11-growing-path','d08-s11-ali','M394 144C452 107 497 90 551 108','<path d="M0-12V10M-8-7L0-13L8-7M-7 4H7" fill="none" stroke="#356e74" stroke-width="3" stroke-linecap="round"/>',.18,.9,true) + label(383,25,'دلوار؛ کودکی کنار موج و پدر','#fffdf2',13);
      } else if (n === 12) {
        b += '<path d="M250 129L331 83L408 129" fill="#d9c7a6" stroke="#846e54" stroke-width="2"/><path d="M300 129V95H373V129" fill="#f0dfbf" stroke="#8b6d4b" stroke-width="2"/>' + flag(394,146,'mf-d08-s12-flag') + person(223,157,'soldier','#835643','mf-d08-s12-raisi') + person(551,157,'soldier','#536f7b','mf-d08-s12-officer') +
          reveal('d08-s12-water-cup','<path d="M471 116H498L495 134H474Z" fill="#fff6df" stroke="#7a6045" stroke-width="2"/><path d="M474 122H496" stroke="#56b7c8" stroke-width="6"/>',.48,.76) +
          mover('d08-s12-letter-path','d08-s12-letter','M257 113C345 64 438 80 535 123','<path d="M-12-8H12V8H-12Z" fill="#fff4d5" stroke="#8c7250" stroke-width="1.5"/><path d="M-8-3H8M-8 2H5" stroke="#b09165" stroke-width="1.2"/>',.64,.98,false) + label(386,24,'شجاعت در دفاع؛ جوانمردی با اسیر','#fffdf2',13);
      } else if (n === 13) {
        b += '<path d="M92 125Q189 103 281 125T469 121T668 123" fill="none" stroke="#e4d1a7" stroke-width="8" stroke-dasharray="7 8"/><circle cx="153" cy="93" r="23" fill="#f2e4c7" stroke="#8e7653" stroke-width="2"/><circle cx="382" cy="93" r="23" fill="#e2eff0" stroke="#548c8c" stroke-width="2"/><circle cx="610" cy="93" r="23" fill="#f5e5ca" stroke="#9b7449" stroke-width="2"/>' +
          person(153,145,'kid','#258391','') + person(382,145,'soldier','#8c4b42','') + book(610,119,'') + label(153,54,'کودکی در دلوار','#fffdf2',11) + label(382,54,'جوانی و پایداری','#fffdf2',11) + label(610,54,'پاسخ با شاهد','#fffdf2',11) +
          mover('d08-s13-life-path','d08-s13-reader','M153 93C243 63 295 63 382 93S517 123 610 93',person(0,0,'kid','#278391',''),.02,.96,false) + label(382,26,'شش پرسش؛ یک زندگیِ پُرماجرا','#fffdf2',13);
      } else if (n === 14) {
        b += '<path d="M99 143Q171 116 238 143T373 139V172H99Z" fill="#9d7950"/><path d="M117 136Q177 118 231 136" fill="none" stroke="#ead0a3" stroke-width="6"/><g class="mf-d08-hen"><ellipse cx="174" cy="111" rx="37" ry="23" fill="#f1e7cf" stroke="#9a7b54" stroke-width="2"/><circle cx="206" cy="98" r="13" fill="#f4e9d0" stroke="#9a7b54" stroke-width="2"/><path d="M217 99L230 104L217 108Z" fill="#db9b3b"/><path d="M198 86Q202 76 207 87Q213 75 215 91" fill="#d86558"/><path d="M143 130L137 144M194 130L201 143" stroke="#a4723e" stroke-width="3"/></g>' +
          '<ellipse cx="176" cy="139" rx="10" ry="8" fill="#d9ae67"/><ellipse cx="198" cy="139" rx="10" ry="8" fill="#d9ae67"/><ellipse cx="219" cy="137" rx="10" ry="8" fill="#d9ae67"/>' + person(473,156,'kid','#258391','') + '<path d="M276 77Q328 52 381 77" fill="none" stroke="#fff3c7" stroke-width="3" stroke-dasharray="4 6"/>' + label(380,26,'مهر به خانه؛ آموختنِ وطن‌داری','#fffdf2',13) + reveal('d08-s14-protection-glow','<circle cx="176" cy="117" r="52" fill="none" stroke="#ffe28b" stroke-width="3" stroke-dasharray="5 6"/>',.22,.65);
      } else if (n === 15) {
        b += '<path d="M0 125L96 55L172 120L268 28L356 127V172H0Z" fill="#87998d"/><path d="M404 121Q500 104 601 123T760 119V172H404Z" fill="#4a9da1"/><path d="M405 139Q515 124 615 140T760 135" fill="none" stroke="#e8ffff" stroke-width="3"/><path d="M504 132L553 110L602 132" fill="#80583a" stroke="#543f32" stroke-width="2"/><path d="M520 127V89L554 102V128" fill="#f3dfb7" stroke="#7b5b3d" stroke-width="2"/>' +
          person(271,157,'soldier','#8c4d43','mf-d08-summary-hero') + flag(345,151,'mf-d08-summary-flag') + person(487,157,'kid','#258391','mf-d08-summary-reader') + book(630,127,'') +
          mover('d08-s15-legacy-path','d08-s15-legacy','M284 113C365 64 432 76 501 116S593 123 633 110','<path d="M0-13L4-4L13 0L4 4L0 13L-4 4L-13 0L-4-4Z" fill="#ffe18a" stroke="#98733a" stroke-width="1.5"/>',.02,.96,false) + label(382,24,'دفاع از میهن؛ دانش؛ مهربانی؛ یادمانِ دلاوران','#fffdf2',12);
      }
    }
    if (!b) return '';
    var boardH = guide ? 250 : H;
    return svg(W, boardH, '<g class="mf-lesson-storyboard mf-lesson-storyboard-' + esc(did) + '" data-story="' + esc(story) + '">' + bg + b + '</g>' + (guide ? d01GuideSvg(guide, prog) : ''));
  }

  function figD10Storyboard(f, prog) {
    var W = 760, H = 172, s = f.scene || '', b = '';
    function label(x, y, text, fill, size, weight) { return txt(x, y, text, { fill: fill || '#315b58', fs: size || 13, w: weight || 800 }); }
    function track(name, d) {
      return '<path class="mf-d10-path mf-d10-' + name + '-path" d="' + d + '"/><path class="mf-d10-progress mf-d10-' + name + '-progress" d="' + d + '"/>';
    }
    function person(x, y, shirt, cls) {
      return '<g class="mf-d10-person ' + (cls || '') + '" transform="translate(' + x + ' ' + y + ')"><ellipse cx="0" cy="1" rx="16" ry="4" fill="#39534c" opacity=".16"/><circle cx="0" cy="-34" r="9" fill="#d9a77e" stroke="#805e47" stroke-width="1.2"/><path d="M-9-37Q-6-49 3-46Q10-44 9-35L4-39L-3-37L-7-40Z" fill="#46352e"/><path d="M-11-24Q0-30 11-24L13-4H-13Z" fill="' + shirt + '" stroke="#41645e" stroke-width="1.5"/><path d="M-8-5L-7 4M8-5L7 4" stroke="#57483d" stroke-width="4" stroke-linecap="round"/><path d="M-10-22L-17-11M10-22L17-13" stroke="#d9a77e" stroke-width="3.5" stroke-linecap="round"/></g>';
    }
    function deer(x, y, scale, turn, cls) {
      return '<g class="mf-d10-deer ' + (cls || '') + '" transform="translate(' + x + ' ' + y + ') rotate(' + (turn || 0) + ') scale(' + (scale || 1) + ')"><ellipse cx="0" cy="0" rx="22" ry="11" fill="#b97948" stroke="#704d36" stroke-width="1.8"/><path d="M12-5Q20-20 29-17L35-9Q30-4 20-3L13 3M-13 7L-15 22M-3 8L-1 22M10 7L12 21M18 1L20 17" fill="none" stroke="#704d36" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M27-16Q31-23 37-19L38-11Q34-7 30-9Z" fill="#c78b59" stroke="#704d36" stroke-width="1.5"/><circle cx="34" cy="-15" r="1.5" fill="#312b28"/><path d="M33-21L31-29M31-25L26-29M31-28L35-33M31-25L37-28" fill="none" stroke="#704d36" stroke-width="2" stroke-linecap="round"/></g>';
    }
    if (s === 'observe') {
      b += '<defs><linearGradient id="mfD10ObserveSky" x2="0" y2="1"><stop stop-color="#9bd4e0"/><stop offset=".7" stop-color="#f5ddb0"/><stop offset="1" stop-color="#f6c98c"/></linearGradient></defs>' +
        '<rect width="760" height="172" rx="16" fill="url(#mfD10ObserveSky)"/><circle cx="107" cy="39" r="21" fill="#ffe18b"/><circle cx="107" cy="39" r="32" fill="#ffe18b" opacity=".16"/><path d="M0 115L83 75L154 111L241 63L326 112L404 77L475 111L557 68L646 113L708 78L760 103V172H0Z" fill="#9bb69c"/><path d="M0 130Q125 109 251 128T501 124T760 119V172H0Z" fill="#72a978"/><path d="M418 125V84L438 68L458 84V125M466 125V72L488 53L510 72V125M520 125V87L540 68L560 87V125" fill="#f6ead0" stroke="#668676" stroke-width="2"/><path d="M426 84Q438 66 450 84M476 73Q488 51 500 73M530 87Q540 66 550 87" fill="#d4a958" stroke="#668676" stroke-width="2"/><path d="M441 125V101M488 125V95M540 125V103" stroke="#d7a45d" stroke-width="3"/><path d="M12 14V148M748 14V148M12 14H748M12 148H748" fill="none" stroke="#fff9e8" stroke-width="5" opacity=".9"/><path d="M380 14V148M12 81H748" stroke="#fff9e8" stroke-width="4" opacity=".85"/><path d="M254 59Q265 49 276 59Q287 49 298 59M327 48Q336 39 345 48Q354 39 363 48" fill="none" stroke="#385a69" stroke-width="2.8" stroke-linecap="round"/>' +
        track('observe', 'M54 129C134 112 210 117 279 96S418 73 493 88S615 91 704 48') +
        '<g class="mf-d10-observe-pencil"><path d="M-13 1L8-9L14-3L-7 7Z" fill="#fff0b2" stroke="#745936" stroke-width="2"/><path d="M8-9L14-3L18-13Z" fill="#d58453" stroke="#745936" stroke-width="1.5"/><path d="M-10 3L-7 7" stroke="#297f81" stroke-width="3"/></g>' +
        label(380, 25, 'ستاره‌ها · غروب · کبوتران · مسجدهای اصفهان', '#315d63', 13, 900);
    } else if (s === 'studio') {
      b += '<rect width="760" height="172" rx="16" fill="#f0e4d0"/><path d="M0 119H760V172H0Z" fill="#af8053"/><path d="M0 130H760" stroke="#e0bd8d" stroke-width="5"/><rect x="62" y="25" width="169" height="84" rx="11" fill="#fff9e9" stroke="#b49162" stroke-width="3"/><path d="M77 45H213M77 57H195" stroke="#e0cfaa" stroke-width="3"/><circle cx="96" cy="82" r="10" fill="#cb5f52"/><circle cx="126" cy="82" r="10" fill="#e7b84e"/><circle cx="156" cy="82" r="10" fill="#4f9a92"/><circle cx="186" cy="82" r="10" fill="#718bb0"/>' +
        person(282, 163, '#257f88', 'mf-d10-master') + person(472, 163, '#d68a3d', 'mf-d10-student') +
        '<path d="M378 147L392 63L461 63L475 147M382 121H470" fill="none" stroke="#765b41" stroke-width="5" stroke-linecap="round"/><rect class="mf-d10-studio-canvas" x="390" y="42" width="72" height="77" rx="3" fill="#fff9e9" stroke="#80684a" stroke-width="3"/><path d="M401 103Q418 78 430 93T453 76" fill="none" stroke="#4d9a8e" stroke-width="3" stroke-dasharray="4 4"/><path d="M291 147H516" stroke="#78563e" stroke-width="7" stroke-linecap="round"/><path d="M552 143Q577 122 599 143T644 143" fill="#e6c27b" stroke="#80654a" stroke-width="2"/><circle cx="573" cy="139" r="6" fill="#b95152"/><circle cx="591" cy="136" r="6" fill="#4b9a8d"/><circle cx="609" cy="139" r="6" fill="#d59a45"/>' +
        track('studio', 'M80 126C174 116 246 130 329 105S468 89 536 111S629 123 700 85') +
        '<g class="mf-d10-studio-brush"><path d="M-3 11L9-11" stroke="#795d40" stroke-width="5" stroke-linecap="round"/><path d="M7-8L14-16L18-12L12-5Z" fill="#d99a4d" stroke="#765b41" stroke-width="1.4"/><path d="M-4 12L-10 17" stroke="#c65b61" stroke-width="4" stroke-linecap="round"/></g>' +
        label(145, 21, 'استاد امامی', '#594b3c', 13, 900) + label(425, 21, 'از رنگ و قلم‌مو تا طراحی', '#594b3c', 13, 900);
    } else if (s === 'deer') {
      b += '<rect width="760" height="172" rx="16" fill="#263956"/><circle cx="671" cy="37" r="18" fill="#ffe6a0"/><circle cx="671" cy="37" r="29" fill="#ffe6a0" opacity=".12"/><path d="M0 126L72 94L137 124L215 77L296 125L365 89L448 126L520 75L602 123L685 86L760 111V172H0Z" fill="#657b78"/><path d="M0 142Q148 124 286 143T554 139T760 132V172H0Z" fill="#476954"/><path d="M0 143H760" stroke="#d0b77e" stroke-width="2" opacity=".55"/>';
      var dx = [111, 292, 473, 654], captions = ['روبه‌رو', 'نیم‌رخ', 'از پشت', 'در حالِ فرار'];
      for (var di = 0; di < dx.length; di++) {
        b += '<g class="mf-d10-deer-card card-' + di + '"><rect x="' + (dx[di]-76) + '" y="38" width="152" height="99" rx="14" fill="' + (di % 2 ? '#f5ecd9' : '#fff7e5') + '" stroke="#d5bd8a" stroke-width="2"/><circle cx="' + dx[di] + '" cy="83" r="28" fill="#e4d3af" opacity=".25"/>';
        b += deer(dx[di], 85, .72, di === 1 ? 0 : (di === 2 ? 180 : (di === 3 ? -8 : 25)), 'deer-' + di);
        if (di === 0) b += '<path d="M101 65L104 76M121 65L118 76" stroke="#704d36" stroke-width="2"/><circle cx="104" cy="80" r="1.6" fill="#312b28"/><circle cx="118" cy="80" r="1.6" fill="#312b28"/>';
        if (di === 3) b += '<path d="M577 77H594M575 86H588M580 95H597" stroke="#f1d896" stroke-width="2" stroke-linecap="round" opacity=".8"/>';
        b += label(dx[di], 126, captions[di], '#5e4e3a', 11, 900) + '</g>';
      }
      b += track('deer', 'M44 151C151 145 218 153 300 147S463 142 548 149S664 148 716 140') +
        '<g class="mf-d10-deer-pencil"><path d="M-13 1L8-9L14-3L-7 7Z" fill="#fff0b2" stroke="#745936" stroke-width="2"/><path d="M8-9L14-3L18-13Z" fill="#d58453" stroke="#745936" stroke-width="1.5"/></g>' +
        label(380, 22, 'یک آهو؛ چهار زاویه؛ یک طرح از ذهن', '#fff3d2', 13, 900);
    } else if (s === 'legacy') {
      b += '<defs><linearGradient id="mfD10Legacy" x2="0" y2="1"><stop stop-color="#f9e5b2"/><stop offset="1" stop-color="#e4bd79"/></linearGradient></defs><rect width="760" height="172" rx="16" fill="url(#mfD10Legacy)"/><path d="M0 133Q133 111 267 132T523 126T760 123V172H0Z" fill="#95a77b"/><path d="M188 139V58Q188 25 224 25H536Q572 25 572 58V139Z" fill="#8d6239" stroke="#fff1c8" stroke-width="3"/><rect class="mf-d10-legacy-frame" x="203" y="41" width="354" height="86" rx="9" fill="#fff6df" stroke="#d5a34e" stroke-width="4"/><path d="M217 110Q264 85 307 111T399 103T495 109T543 91" fill="none" stroke="#73a28a" stroke-width="7"/><circle cx="490" cy="67" r="17" fill="#f2c967"/><path d="M217 96Q270 71 320 94M425 91Q467 75 533 93" fill="none" stroke="#b7804e" stroke-width="4" stroke-linecap="round"/><path d="M260 145H504" stroke="#815c3b" stroke-width="5" stroke-linecap="round"/>' +
        track('legacy', 'M62 147C154 138 219 151 296 145S445 133 529 144S651 148 708 136') +
        '<g class="mf-d10-legacy-star"><path d="M0-13L4-4L13 0L4 4L0 13L-4 4L-13 0L-4-4Z" fill="#fff0a5" stroke="#9c7337" stroke-width="1.5"/></g>' +
        label(380, 18, 'از تمرینِ کارگاه تا نگارهٔ «عصر عاشورا»', '#5b482f', 13, 900) +
        label(380, 158, 'نام نیکو · یادگارِ ماندگار', '#fdf3d1', 12, 900);
    } else if (s === 'evidence') {
      b += '<rect width="760" height="172" rx="16" fill="#eaf2e9"/><path d="M0 143Q152 126 306 143T584 139T760 132V172H0Z" fill="#c5d8b9"/><path d="M62 145H698" stroke="#bea77b" stroke-width="4" stroke-linecap="round"/>';
      var facts = [
        ['حافظ و مولوی؛ در کارگاه', 'درست', '✓', '#2e8064'],
        ['نگارهٔ «عصر عاشورا»', 'درست', '✓', '#2e8064'],
        ['پدر، استعداد را شناخت', 'نادرست', '×', '#bd5b55']
      ];
      for (var ei = 0; ei < facts.length; ei++) {
        var ex = 155 + ei * 225;
        b += '<g class="mf-d10-evidence-card card-' + ei + '"><rect x="' + (ex-99) + '" y="34" width="198" height="91" rx="14" fill="#fffdf5" stroke="#9bb5a0" stroke-width="2.5"/><circle cx="' + (ex-75) + '" cy="57" r="15" fill="#f4e8ca" stroke="#c4a45f" stroke-width="1.5"/>' + label(ex-75, 58, String(ei+1), '#75572c', 13, 900) + label(ex+8, 61, facts[ei][0], '#35594f', 12, 800) + '<g class="mf-d10-evidence-mark mark-' + ei + '" opacity="0"><rect x="' + (ex-50) + '" y="82" width="100" height="27" rx="13" fill="' + facts[ei][3] + '"/><text x="' + ex + '" y="96" text-anchor="middle" dominant-baseline="middle" direction="rtl" fill="#fff" font-size="12" font-weight="900">' + facts[ei][2] + ' ' + facts[ei][1] + '</text></g></g>';
      }
      b += track('evidence', 'M49 149C130 141 209 151 281 145S436 142 510 148S636 150 711 142') +
        '<g class="mf-d10-loupe"><circle r="12" fill="#dff8f3" fill-opacity=".9" stroke="#246f74" stroke-width="3"/><path d="M9 10L20 21" stroke="#755637" stroke-width="5" stroke-linecap="round"/><path d="M-4 0L-1 3L5-4" fill="none" stroke="#2e8064" stroke-width="2"/></g>' +
        label(380, 18, 'درست‌ونادرست؛ هر پاسخ با شاهدِ متن', '#315b52', 13, 900);
    } else if (s === 'clues') {
      b += '<rect width="760" height="172" rx="16" fill="#f1eadb"/><path d="M0 139Q171 125 332 141T630 137T760 132V172H0Z" fill="#c2d4bb"/>';
      var qs = [
        ['رنگ را از چه کسی؟', 'استاد امامی'],
        ['چرا از غرور؟', 'آفتِ هنر'],
        ['آهو را چگونه کشید؟', 'از ذهن؛ چند حرکت'],
        ['ویژگیِ آغازِ درس؟', 'کنجکاوی و دقت']
      ];
      for (var qi = 0; qi < qs.length; qi++) {
        var qx = 101 + qi * 186;
        b += '<g class="mf-d10-clue-card card-' + qi + '"><rect x="' + (qx-84) + '" y="36" width="168" height="99" rx="14" fill="#fffdf7" stroke="#b9a57f" stroke-width="2"/><circle cx="' + (qx+58) + '" cy="54" r="12" fill="#e9f3ee" stroke="#689a7e" stroke-width="1.5"/>' + label(qx+58, 55, String(qi+1), '#41775e', 11, 900) + label(qx, 72, qs[qi][0], '#4e5249', 11, 800) + '<path d="M' + (qx-55) + ' 91H' + (qx+55) + '" stroke="#e0d3b6" stroke-width="1.5"/>' + label(qx, 111, qs[qi][1], '#247b79', 11, 900) + '</g>';
      }
      b += track('clues', 'M40 153C140 147 208 157 301 151S475 147 555 153S674 155 720 148') +
        '<g class="mf-d10-clues-token"><circle r="11" fill="#fff3c8" stroke="#8b6638" stroke-width="2.5"/><text x="0" y="1" text-anchor="middle" dominant-baseline="middle" fill="#85643d" font-size="14" font-weight="900">؟</text></g>' +
        label(380, 19, 'درکِ مطلب؛ سرنخ را در داستان پیدا کن', '#544b3c', 13, 900);
    } else if (s === 'words') {
      b += '<rect width="760" height="172" rx="16" fill="#f5f0e5"/><path d="M0 146Q124 131 250 146T502 141T760 135V172H0Z" fill="#d9e1c9"/>';
      var words = [
        ['تحسین‌آمیز', 'آمیخته به تحسین'],
        ['افتخارآمیز', 'همراه با افتخار'],
        ['خیال‌انگیز', 'برانگیزانندهٔ خیال'],
        ['شگفت‌انگیز', 'پدیدآورندهٔ شگفتی']
      ], wordColors = ['#e8f2eb','#fff0dc','#e9eff8','#f6e8ef'];
      for (var wi = 0; wi < words.length; wi++) {
        var wx = 98 + wi * 188;
        b += '<g class="mf-d10-word-card card-' + wi + '"><rect x="' + (wx-86) + '" y="31" width="172" height="104" rx="16" fill="' + wordColors[wi] + '" stroke="#b3aa92" stroke-width="2"/><circle cx="' + (wx+61) + '" cy="52" r="12" fill="#fffdf6" stroke="#d0b26d" stroke-width="1.5"/>' + label(wx+61, 53, String(wi+1), '#80653b', 11, 900) + label(wx, 70, words[wi][0], '#344f49', 14, 900) + '<path d="M' + (wx-59) + ' 87H' + (wx+59) + '" stroke="#cfc3a7" stroke-width="1.4"/>' + label(wx, 108, words[wi][1], '#68604f', 11, 700) + '</g>';
      }
      b += track('words', 'M40 155C138 148 208 158 301 152S475 149 555 155S675 157 720 150') +
        '<g class="mf-d10-word-token"><path d="M-12 4L6-9L12-3L-6 10Z" fill="#fff1bd" stroke="#795d3d" stroke-width="2"/><path d="M6-9L12-3L17-13Z" fill="#ca6a59" stroke="#795d3d" stroke-width="1.5"/></g>' +
        label(380, 16, 'واژه‌آموزی؛ پسوندِ «ـآمیز» معنی می‌سازد', '#564d3d', 13, 900);
    } else if (s === 'stage') {
      b += '<rect width="760" height="172" rx="16" fill="#322b45"/><path d="M0 0H111L80 137H0ZM760 0H649L680 137H760Z" fill="#a64e62"/><path d="M0 0Q124 26 242 0T480 0T760 0V28H0Z" fill="#d18562"/><path d="M52 137Q380 119 708 137V172H52Z" fill="#8c623f"/><path d="M52 141Q380 125 708 141" fill="none" stroke="#e7c48a" stroke-width="3"/><ellipse class="mf-d10-stage-spotlight spotlight-0" cx="120" cy="73" rx="74" ry="45" fill="#ffe9a6" opacity=".16"/><ellipse class="mf-d10-stage-spotlight spotlight-1" cx="293" cy="73" rx="74" ry="45" fill="#ffe9a6" opacity=".12"/><ellipse class="mf-d10-stage-spotlight spotlight-2" cx="467" cy="73" rx="74" ry="45" fill="#ffe9a6" opacity=".1"/><ellipse class="mf-d10-stage-spotlight spotlight-3" cx="640" cy="73" rx="74" ry="45" fill="#ffe9a6" opacity=".08"/>';
      var steps = ['صحنه‌پردازی', 'انتخابِ نقش', 'اجرای شخصیت', 'گفت‌وگو و جمع‌بندی'];
      for (var si = 0; si < steps.length; si++) {
        var sx = 120 + si * 173;
        b += '<g class="mf-d10-stage-card card-' + si + '"><rect x="' + (sx-72) + '" y="42" width="144" height="67" rx="13" fill="#fff8e7" stroke="#d9b665" stroke-width="2"/><circle cx="' + sx + '" cy="59" r="12" fill="#e8c36c"/><text x="' + sx + '" y="60" text-anchor="middle" dominant-baseline="middle" fill="#59442c" font-size="12" font-weight="900">' + String(si+1).replace(/[0-9]/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'[+d]; }) + '</text>' + label(sx, 86, steps[si], '#564b3b', 11, 900) + '</g>';
      }
      b += '<path d="M325 149V128M315 137Q325 119 335 137M435 149V128M425 137Q435 119 445 137" stroke="#f2d9a1" stroke-width="3" stroke-linecap="round"/><circle cx="325" cy="123" r="8" fill="#d8a67e"/><circle cx="435" cy="123" r="8" fill="#d8a67e"/>' +
        track('stage', 'M40 154C138 148 208 158 301 152S475 149 555 155S675 157 720 150') +
        '<g class="mf-d10-stage-token"><path d="M0-12L4-4L12-2L6 3L8 11L0 7L-8 11L-6 3L-12-2L-4-4Z" fill="#ffe08a" stroke="#8c663b" stroke-width="1.5"/></g>' +
        label(380, 19, 'نمایشِ گروهی؛ چهار گام از طراحی تا گفت‌وگو', '#fff0c9', 13, 900);
    }
    if (!b) return '';
    return svg(W, H, '<g class="mf-d10-storyboard" data-story="' + esc(s) + '">' + b + '</g>');
  }

  function figStoryboard(f, prog) {
    var W = 760, H = 172, s = f.scene || '', b = '', p = clamp(prog || 0);
    if (D && D.id === 'd01' && s.indexOf('d01-') === 0) return figD01Storyboard(s, f, prog);
    if (D && ['d02', 'd03', 'd04', 'd05', 'd06', 'd08'].indexOf(D.id) >= 0 && s.indexOf(D.id + '-s') === 0) return figLessonStoryboard(D.id, s, f, prog);
    if (D && D.id === 'd10') return figD10Storyboard(f, prog);
    function boy(cls, shirt, hair) {
      return '<g class="mf-d09-walker ' + cls + '"><ellipse cx="0" cy="2" rx="10" ry="3" fill="#34514b" opacity=".25"/><circle cx="0" cy="-39" r="9" fill="#d7a47b"/><path d="M-9 -40Q-6 -52 3 -49Q10 -47 9 -39L4 -42L-2 -40L-6 -43Z" fill="' + hair + '"/><path d="M-9 -29Q0 -33 9 -29L11 -8H-11Z" fill="' + shirt + '" stroke="#38544e" stroke-width="1.5"/><path d="M-7 -9L-5 0M7 -9L5 0" stroke="#394e4a" stroke-width="4" stroke-linecap="round"/><path d="M-9 -26L-16 -14M9 -26L16 -18" stroke="#d7a47b" stroke-width="3.5" stroke-linecap="round"/></g>';
    }
    if (s === 'walk') {
      b += '<rect width="760" height="172" rx="18" fill="#eaf6ed"/><circle cx="76" cy="36" r="21" fill="#ffd978"/><path d="M0 118Q120 91 238 116T478 109T760 105V172H0Z" fill="#bed9a5"/><path d="M0 145Q120 126 230 145T460 139T760 132" fill="none" stroke="#f7e9c8" stroke-width="24" stroke-linecap="round"/><path class="mf-d09-walk-path" d="M24 135C118 126 188 132 268 137S430 132 538 124" fill="none" stroke="#bf9e6e" stroke-width="3" stroke-dasharray="6 9"/>';
      b += '<g class="mf-d09-tree"><path d="M113 101V68" stroke="#735536" stroke-width="7"/><circle cx="112" cy="61" r="20" fill="#77ad6c"/><circle cx="98" cy="69" r="12" fill="#91c67a"/><circle cx="127" cy="70" r="12" fill="#8bc577"/></g><g class="mf-d09-shop"><path d="M581 124V55Q581 23 620 23H713V124Z" fill="#f8e4c2" stroke="#956e47" stroke-width="3"/><path d="M594 62V53Q594 34 614 34H682Q700 34 700 53V62Z" fill="#0f6f7d"/><text x="647" y="52" text-anchor="middle" fill="#fff7df" font-size="13" font-weight="800" direction="rtl">خانهٔ فرهنگ</text><rect x="604" y="66" width="82" height="58" rx="8" fill="#d7eee2" stroke="#755a3d" stroke-width="3"/><g class="mf-d09-door"><rect x="610" y="70" width="31" height="54" rx="4" fill="#9d673f"/><circle cx="634" cy="98" r="2.5" fill="#f7dc89"/></g><path d="M589 56H706L696 70H599Z" fill="#d79b50" stroke="#9a713b" stroke-width="2"/></g>';
      b += boy('mf-d09-walker-one', '#1e8391', '#3e2d27') + boy('mf-d09-walker-two', '#d28f3d', '#382923');
    } else if (s === 'shelf') {
      b += '<rect width="760" height="172" rx="18" fill="#f7ead1"/><rect x="58" y="23" width="644" height="126" rx="14" fill="#8b5d37"/><path d="M58 63H702M58 105H702M58 148H702" stroke="#e2b66f" stroke-width="7"/>';
      var cols = ['#1f7b83','#e39a3d','#bd5363','#5b6f9b','#729d55','#9367a2'];
      for (var r = 0; r < 3; r++) for (var i = 0; i < 13; i++) {
        var x = 73 + i * 47, y = 31 + r * 42, h = 26 + ((i + r) % 3) * 5;
        if (r === 1 && i === 7) continue;
        b += '<rect x="' + x + '" y="' + (y + 31 - h) + '" width="' + (20 + (i % 2) * 4) + '" height="' + h + '" rx="3" fill="' + cols[(i + r) % cols.length] + '" stroke="#f3d9a3" stroke-width="1"/>';
      }
      b += '<path class="mf-d09-shelf-path" d="M421 83C450 68 484 68 510 93S550 123 587 120" fill="none" stroke="#e7ba5d" stroke-width="3" stroke-dasharray="5 7"/><g class="mf-d09-book-token"><rect x="-17" y="-26" width="34" height="48" rx="4" fill="#cc6b55" stroke="#74482f" stroke-width="2"/><path d="M0 -24V19" stroke="#f5d893" stroke-width="2"/><path d="M-11 -16H-3M-11 -9H-3" stroke="#f5d893" stroke-width="2"/></g><g class="mf-d09-openbook"><path d="M374 134Q415 117 453 134V160Q415 144 374 158ZM453 134Q490 117 531 134V158Q490 144 453 160Z" fill="#fff7df" stroke="#6c5b42" stroke-width="2"/><path d="M453 135V157" stroke="#c5a978" stroke-width="2"/></g>';
    } else if (s === 'reveal') {
      b += '<rect width="760" height="172" rx="18" fill="#eaf4ec"/><path d="M22 126Q120 111 198 126T360 118T510 126T760 117V172H22Z" fill="#cee0b9"/><path d="M228 139Q308 116 380 139V163Q307 145 228 163ZM380 139Q451 116 532 139V163Q451 145 380 163Z" fill="#fff7e4" stroke="#9d8358" stroke-width="2"/><path d="M380 140V161" stroke="#bca37a" stroke-width="2"/><path class="mf-d09-reveal-path" d="M380 135C325 100 273 80 217 71M380 135C380 88 380 68 380 46M380 135C439 100 490 80 545 71" fill="none" stroke="#d6a644" stroke-width="3" stroke-dasharray="4 7"/>';
      [['mf-d09-era-one',216,67,'#8e6648'],['mf-d09-era-two',380,43,'#287d78'],['mf-d09-era-three',546,67,'#cc8d37']].forEach(function (it) { b += '<g class="' + it[0] + '"><circle cx="' + it[1] + '" cy="' + it[2] + '" r="24" fill="' + it[3] + '" opacity=".18"/><circle cx="' + it[1] + '" cy="' + it[2] + '" r="16" fill="' + it[3] + '"/><path d="M' + (it[1]-7) + ' ' + (it[2]+2) + 'L' + it[1] + ' ' + (it[2]-8) + 'L' + (it[1]+7) + ' ' + (it[2]+2) + 'V' + (it[2]+9) + 'H' + (it[1]-7) + 'Z" fill="#fff7df"/></g>'; });
      b += '<text x="216" y="107" text-anchor="middle" fill="#694d35" font-size="14" font-weight="800">دیروز</text><text x="380" y="82" text-anchor="middle" fill="#1f615e" font-size="14" font-weight="800">امروز</text><text x="546" y="107" text-anchor="middle" fill="#95601f" font-size="14" font-weight="800">فردا</text>';
    } else if (s === 'evidence') {
      b += '<rect width="760" height="172" rx="18" fill="#eef6f0"/><path d="M70 130H690" stroke="#ccb78d" stroke-width="5" stroke-linecap="round"/>';
      for (var e = 0; e < 3; e++) { var ex = 150 + e * 230; b += '<g class="mf-d09-evidence-card card-' + e + '"><rect x="' + (ex-68) + '" y="35" width="136" height="82" rx="16" fill="#fffdf6" stroke="#9bb5a0" stroke-width="3"/><circle cx="' + ex + '" cy="60" r="16" fill="#e3f2e7" stroke="#34745b" stroke-width="2"/><text x="' + ex + '" y="65" text-anchor="middle" font-size="16" font-weight="900" fill="#225b47">' + (e+1) + '</text><path d="M' + (ex-32) + ' 91H' + (ex+32) + '" stroke="#d3c8b3" stroke-width="4" stroke-linecap="round"/><path d="M' + (ex-22) + ' 102H' + (ex+22) + '" stroke="#e5ddcf" stroke-width="3" stroke-linecap="round"/></g>'; }
      b += '<path class="mf-d09-evidence-path" d="M111 73C180 28 275 28 340 73S495 118 649 68" fill="none" stroke="#c39547" stroke-width="3" stroke-dasharray="5 7"/><g class="mf-d09-loupe"><circle cx="0" cy="0" r="15" fill="#dff4ef" fill-opacity=".76" stroke="#1b7280" stroke-width="4"/><path d="M11 11L27 27" stroke="#72553a" stroke-width="6" stroke-linecap="round"/></g>';
    } else if (s === 'clues') {
      b += '<rect width="760" height="172" rx="18" fill="#f5eee0"/><path d="M75 34Q75 22 93 22H257Q275 22 275 40V110Q275 128 257 128H153L125 148V128H93Q75 128 75 110Z" fill="#fffdf7" stroke="#a88b5c" stroke-width="3"/><text x="175" y="66" text-anchor="middle" fill="#946536" font-size="18" font-weight="800">«من»</text><text x="175" y="96" text-anchor="middle" fill="#315e5a" font-size="19" font-weight="900">راوی: پوریا</text><path d="M311 116Q380 64 445 116V158H311Z" fill="#fff7df" stroke="#9f8357" stroke-width="3"/><path d="M380 116V154" stroke="#cfb583" stroke-width="2"/><g class="mf-d09-clue-book"><path d="M356 86Q376 78 380 86V113Q370 107 356 113ZM380 86Q391 78 405 86V113Q392 107 380 113Z" fill="#fff" stroke="#54756a" stroke-width="2"/></g><circle class="mf-d09-clue-glow" cx="561" cy="85" r="39" fill="#f7d977" opacity=".52"/><path d="M535 87Q561 59 587 87M541 100Q561 77 581 100" fill="none" stroke="#a37a32" stroke-width="4" stroke-linecap="round"/><text x="561" y="143" text-anchor="middle" fill="#735533" font-size="14" font-weight="800">شاهد از متن</text>';
    } else if (s === 'expand') {
      b += '<rect width="760" height="172" rx="18" fill="#f7f1e7"/><rect class="mf-d09-short-frame" x="42" y="43" width="150" height="84" rx="14" fill="#e5f1e8" stroke="#79a68c" stroke-width="3"/><path d="M55 103Q82 76 111 100T180 98V124H55Z" fill="#b8d7ad"/><circle cx="81" cy="65" r="12" fill="#f5c85e"/><path d="M205 85H288" stroke="#d1943d" stroke-width="5" stroke-linecap="round"/><path d="M275 75L291 85L275 95" fill="none" stroke="#d1943d" stroke-width="5" stroke-linecap="round"/><rect class="mf-d09-wide-frame" x="316" y="27" width="395" height="116" rx="16" fill="#e5f4e8" stroke="#5d9b83" stroke-width="3"/><path d="M329 102Q388 77 445 102T562 96T698 97V132H329Z" fill="#b9d6a5"/><path d="M359 96V65M344 72Q359 47 374 72M634 94V54M615 69Q634 36 653 69" stroke="#6f8753" stroke-width="5" stroke-linecap="round"/><circle cx="548" cy="58" r="18" fill="#ffd878"/><path d="M400 44V24M388 30L400 18L412 30M675 58V38M663 44L675 32L687 44" fill="none" stroke="#cb9b42" stroke-width="3" stroke-linecap="round"/><g class="mf-d09-detail-one"><circle cx="463" cy="86" r="8" fill="#7b9e68"/><circle cx="484" cy="90" r="6" fill="#d68570"/></g>';
    } else if (s === 'flight') {
      b += '<rect width="760" height="172" rx="18" fill="#e7f3f7"/><path d="M0 124Q130 104 259 126T520 117T760 121V172H0Z" fill="#cde4e9"/><path d="M48 62C168 20 257 29 367 69S566 115 694 64" class="mf-d09-flight-path" fill="none" stroke="#8eb9c4" stroke-width="3" stroke-dasharray="6 8"/><g class="mf-d09-plane"><path d="M-42 2Q-28-6-10-4L10-20Q17-22 14-15L6-4L32-2Q39 1 33 5L5 7L-5 20Q-11 23-12 16L-9 7Q-31 8-42 2Z" fill="#f5f1df" stroke="#527985" stroke-width="2"/><circle cx="-5" cy="1" r="2" fill="#79a8ae"/><circle cx="5" cy="1" r="2" fill="#79a8ae"/></g><g class="mf-d09-flight-cloud"><path d="M90 111Q80 100 94 95Q98 78 117 85Q130 67 145 85Q163 82 167 99Q181 103 172 113Z" fill="#fff" opacity=".85"/><path d="M520 43Q510 33 524 28Q528 12 545 20Q558 4 572 21Q590 18 594 34Q608 38 599 47Z" fill="#fff" opacity=".82"/></g><g class="mf-d09-wing"><path d="M323 116Q332 98 344 116Q356 99 367 116" fill="none" stroke="#327a73" stroke-width="4" stroke-linecap="round"/></g>';
    } else if (s === 'dawn') {
      b += '<rect width="760" height="172" rx="18" fill="#e9eef7"/><path d="M0 110Q105 94 215 112T431 104T760 110V172H0Z" fill="#9db9a6"/><path d="M0 127Q158 115 291 132T530 122T760 130V172H0Z" fill="#739577"/><circle class="mf-d09-sun" cx="380" cy="129" r="30" fill="#ffd45d"/><path d="M330 138Q380 84 430 138" fill="none" stroke="#f5c44e" stroke-width="4"/><path class="mf-d09-bird-path" d="M74 64C169 24 251 42 326 56S497 79 650 32" fill="none" stroke="#638292" stroke-width="2" stroke-dasharray="3 8"/><g class="mf-d09-birds"><path d="M-15 0Q-6-10 0 0Q7-10 15 0" fill="none" stroke="#385b69" stroke-width="3" stroke-linecap="round"/><path d="M18 8Q27-2 33 8Q40-2 48 8" fill="none" stroke="#385b69" stroke-width="3" stroke-linecap="round"/></g><path d="M36 154Q49 129 62 154M63 154Q75 132 89 154M672 153Q683 129 695 153" fill="none" stroke="#fff" stroke-width="3" opacity=".8"/>';
    } else {
      b += '<rect width="760" height="172" rx="18" fill="#f4eee0"/><path d="M242 140Q242 70 380 70Q518 70 518 140" fill="#fff8e9" stroke="#9d845c" stroke-width="3"/><path d="M380 71V141" stroke="#c4a776" stroke-width="2"/><path d="M258 102Q286 83 314 102T370 102M390 102Q418 83 446 102T502 102" fill="none" stroke="#1b8582" stroke-width="5" stroke-linecap="round"/><g class="mf-d09-voice-wave"><circle cx="380" cy="74" r="32" fill="none" stroke="#d5a344" stroke-width="3"/><circle cx="380" cy="74" r="52" fill="none" stroke="#d5a344" stroke-width="2"/><circle cx="380" cy="74" r="72" fill="none" stroke="#d5a344" stroke-width="1.5"/></g><path d="M120 143V100M110 116Q120 90 130 116M620 143V100M610 116Q620 90 630 116" stroke="#326e5d" stroke-width="4" stroke-linecap="round"/><circle cx="120" cy="94" r="13" fill="#e3b080"/><circle cx="620" cy="94" r="13" fill="#d6a37a"/>';
    }
    return svg(W, H, '<g class="mf-d09-storyboard" data-story="' + esc(s) + '">' + b + '</g>');
  }
  function figHtml(f, prog) {
    if (!f) return '';
    switch (f.t) {
      case 'grid': return figGrid(f, prog);
      case 'pie': return figPie(f);
      case 'bar': return figBar(f);
      case 'shapes': return figShapes(f);
      case 'rects': return figRects(f);
      case 'tbl': return figTbl(f);
      case 'dots': return figDots(f);
      case 'geo': return figGeo(f);
      case 'chain': return figChain(f, prog);
      case 'pairs': return figPairs(f, prog);
      case 'storyboard': return figStoryboard(f, prog);
    }
    return '';
  }

  /* ───────── وضعیت هر لحظه از روی جمله‌های گفته‌شده ───────── */
  function textCuesFromAnchors(beat, field) {
    var anchors = beat && beat[field], spoken = beat && (beat.say || beat.s);
    if (!Array.isArray(anchors) || !anchors.length || !spoken) return null;
    var cues = [], cursor = -1;
    for (var i = 0; i < anchors.length; i++) {
      var anchor = String(anchors[i] || ''), at = anchor ? spoken.indexOf(anchor, cursor + 1) : -1;
      if (at < 0) return null;
      cues.push(i === 0 ? 0 : at / Math.max(1, spoken.length));
      cursor = at;
    }
    return cues;
  }
  function stepCuesFromAnchors(beat) { return textCuesFromAnchors(beat, 'stepAnchors'); }
  function figureCuesFromAnchors(beat) { return textCuesFromAnchors(beat, 'figAnchors'); }
  function stateAt(sc, k) {
    // k = چند جمله شروع شده (۰ = هنوز هیچ)
    var st = { view: sc.card ? 'card' : 'q', fig: sc.fig ? JSON.parse(JSON.stringify(sc.fig)) : null, lines: [], stepCues: null, figCues: null, k: k };
    var n = 0;
    for (var i = 0; i < sc.beats.length && n < k; i++) {
      var b = sc.beats[i];
      if (!('s' in b)) continue;
      n++;
      if (b.v === 's') st.view = 'solve';
      if (b.clr) st.lines = [];
      if (st.fig) delete st.fig._nw;
      if (b.f && st.fig) { var sh0 = st.fig.show != null ? st.fig.show : (st.fig.items ? st.fig.items.length : 0); Object.keys(b.f).forEach(function (key) { st.fig[key] = b.f[key]; }); if (b.f.show != null || b.f.items) st.fig._nw = b.f.items ? 0 : sh0; }
      var lineStart = st.lines.length;
      [['b', 0], ['a', 1]].forEach(function (p) {
        var v = b[p[0]]; if (!v) return;
        (Array.isArray(v) ? v : [v]).forEach(function (t) { st.lines.push({ t: t, ans: p[1], at: n }); });
      });
      if (b.stepAnchors) {
        var cues = stepCuesFromAnchors(b);
        st.stepCues = lineStart === 0 && cues && cues.length === st.lines.length ? cues : null;
      } else if (b.b || b.a) st.stepCues = null;
      if (b.figAnchors) {
        var figCues = figureCuesFromAnchors(b), seq = st.fig && st.fig.seq;
        st.figCues = figCues && Array.isArray(seq) && figCues.length === seq.length ? figCues : null;
      } else if (b.f) st.figCues = null;
      if ((b.b || b.a) && st.view === 'q') st.view = 'solve';
    }
    return st;
  }

  /* ───────── ذخیرهٔ پیشرفت ───────── */
  function loadStore() { try { return JSON.parse(G.localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; } }
  function saveStore(s) { try { G.localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }

  /* ───────── پنل معلم و حکیم ───────── */
  var HC = function () { return G.HakimCompanion; };
  function kidName() { try { return (G.HakimStudent && G.HakimStudent.name('')) || ''; } catch (e) { return ''; } }
  function reportStage(o) { try { HC() && HC().reportStage(Object.assign({ gameId: GAME_ID, name: kidName() || 'دانش‌آموز' }, o)); } catch (e) {} }

  /* ═══════════ پخش‌کنندهٔ فیلم فارسی ═══════════
     جلد شروع ← صحنهٔ افقی ۱۲۸۰×۷۲۰: قاب مرکزیِ تصویر/روایت/پویانمایی + متن مرجع در ستون راست + راویِ روی قاب.
     زیرنویس و کنترل‌های پخش بیرون قاب می‌مانند؛ فهرست صحنه‌ها زیر فیلم است.
     صحنهٔ اول: «بسم‌الله» با تلاوت استاد مشاری العفاسی و شناسهٔ درس (بی‌صدا). */
  var W = 1280, H = 720;
  var clamp = function (x) { return x < 0 ? 0 : x > 1 ? 1 : x; };
  var eo = function (x) { x = clamp(x); return 1 - Math.pow(1 - x, 3); };
  var eio = function (x) { x = clamp(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  var ap = function (t, t0, d) { return eo((t - t0) / (d || .55)); };
  var lerp = function (a, b, p) { return a + (b - a) * p; };
  var reduced = function () { try { return G.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
  function $$(s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); }
  function box(parent, cls, x, y, w, h, html) {
    var e = el('div', 'bx ' + (cls || ''), html);
    e.style.left = x + 'px'; e.style.top = y + 'px';
    if (w != null) e.style.width = w + 'px'; if (h != null) e.style.height = h + 'px';
    parent.appendChild(e); return e;
  }
  function show(e, a, dy, sc) {
    e.style.opacity = a.toFixed(3); e.style.visibility = a <= 0.001 ? 'hidden' : 'visible';
    var tr = ''; if (dy) tr += 'translateY(' + ((1 - a) * dy).toFixed(1) + 'px) '; if (sc) tr += 'scale(' + lerp(sc, 1, a).toFixed(3) + ') ';
    e.style.transform = tr;
  }
  /* پوسته: همان انتخاب برنامه‌های ریاضی («hakim.riazi5.theme»): روشن · کاغذی · شب */
  var THEMES = [['light', '☀️', 'روشن'], ['paper', '📜', 'کاغذی'], ['night', '🌙', 'شب']], TKEY = 'hakim.farsifilm.theme';
  function themeNow() {
    var v = null, lob = '';
    try { v = G.localStorage.getItem(TKEY); lob = G.localStorage.getItem('hakimestan_lobby_theme') || ''; } catch (e) {}
    if (v === 'light' || v === 'paper' || v === 'night') return v;
    if (/^(night|ocean|forest)$/.test(lob)) return 'night';
    try { if (G.matchMedia('(prefers-color-scheme: dark)').matches) return 'night'; } catch (e) {}
    return 'light';
  }
  function applyTheme(v) {
    var r = doc.documentElement;
    if (v === 'light') r.removeAttribute('data-theme'); else r.setAttribute('data-theme', v);
    var m = doc.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute('content', v === 'night' ? '#101a2e' : v === 'paper' ? '#f4ecdc' : '#2b59c3');
  }
  try { applyTheme(themeNow()); } catch (e) {}

  /* ───── صحنهٔ اول: بسم‌الله (همان خط‌ها و قاب‌های برنامه‌های ریاضی) ───── */
  var BSM = [
    { f: 'olAmiri', c1: '#0f4c81', c2: '#d4a017', bg: ['#fffaf0', '#f3e7c9'], frame: 'arch', anim: 'write' },
    { f: 'olNastaliq', c1: '#1d5e3a', c2: '#c8962e', bg: ['#f4fbf6', '#dcefe2'], frame: 'shamse', anim: 'words' },
    { f: 'olRuqaa', c1: '#5b2a86', c2: '#e0a526', bg: ['#fbf7ff', '#eadcf7'], frame: 'corners', anim: 'glow' },
    { f: 'olScheherazade', c1: '#7a2e1d', c2: '#d9a441', bg: ['#fff8f1', '#f6e0c8'], frame: 'tile', anim: 'blur' },
    { f: 'olMirza', c1: '#0e6b78', c2: '#e2b13c', bg: ['#f1fbfc', '#d3eef1'], frame: 'arch', anim: 'words' },
    { f: 'olNotoNastaliq', c1: '#8a1c3b', c2: '#cf9b2e', bg: ['#fff5f8', '#f7dbe3'], frame: 'shamse', anim: 'write' },
    { f: 'olAmiri', c1: '#284b9c', c2: '#e2a93b', bg: ['#f5f8ff', '#dde6fb'], frame: 'tile', anim: 'glow' },
    { f: 'olRuqaa', c1: '#2f6b2a', c2: '#d8a12c', bg: ['#f7fcf3', '#e0f0d4'], frame: 'corners', anim: 'blur' },
    { f: 'olNastaliq', c1: '#6b3a12', c2: '#c9962f', bg: ['#fffaf3', '#f2e2c9'], frame: 'arch', anim: 'glow' },
    { f: 'olScheherazade', c1: '#174f5f', c2: '#d6a33a', bg: ['#f2fafc', '#d6ebf1'], frame: 'shamse', anim: 'words' },
    { f: 'olMirza', c1: '#4a2a7a', c2: '#e3b03e', bg: ['#f8f5ff', '#e3dbf6'], frame: 'tile', anim: 'write' },
    { f: 'olNotoNastaliq', c1: '#0f5a46', c2: '#d4a53b', bg: ['#f2fbf7', '#d5eee4'], frame: 'corners', anim: 'blur' }
  ];
  function frameSvg(kind, c1, c2) {
    var g = '';
    if (kind === 'arch') g = '<path d="M140 640 V300 Q140 110 640 70 Q1140 110 1140 300 V640 Z" fill="none" stroke="' + c2 + '" stroke-width="10"/><path d="M170 640 V310 Q170 140 640 102 Q1110 140 1110 310 V640" fill="none" stroke="' + c1 + '" stroke-width="3" stroke-dasharray="2 12" stroke-linecap="round"/>';
    else if (kind === 'shamse') { g = '<g transform="translate(640 360)">'; for (var i = 0; i < 24; i++) g += '<path d="M0 -330 L18 -300 L0 -270 L-18 -300 Z" fill="' + (i % 2 ? c1 : c2) + '" opacity=".75" transform="rotate(' + (i * 15) + ')"/>'; g += '<circle r="262" fill="none" stroke="' + c2 + '" stroke-width="6"/><circle r="250" fill="none" stroke="' + c1 + '" stroke-width="2"/></g>'; }
    else if (kind === 'corners') { [[90, 90, 0], [1190, 90, 90], [1190, 630, 180], [90, 630, 270]].forEach(function (p) { g += '<g transform="translate(' + p[0] + ' ' + p[1] + ') rotate(' + p[2] + ')"><path d="M0 120 Q0 0 120 0" fill="none" stroke="' + c2 + '" stroke-width="10"/><path d="M26 120 Q26 26 120 26" fill="none" stroke="' + c1 + '" stroke-width="3"/><circle cx="34" cy="34" r="12" fill="' + c2 + '"/></g>'; }); g += '<rect x="70" y="70" width="1140" height="580" rx="40" fill="none" stroke="' + c1 + '" stroke-width="2" opacity=".5"/>'; }
    else { g = '<rect x="60" y="60" width="1160" height="600" rx="30" fill="none" stroke="' + c2 + '" stroke-width="12"/><rect x="84" y="84" width="1112" height="552" rx="20" fill="none" stroke="' + c1 + '" stroke-width="3"/>'; for (var j = 0; j < 22; j++) g += '<path d="M' + (120 + j * 50) + ' 60 l12 -14 l12 14 l-12 14 Z" fill="' + c1 + '"/><path d="M' + (120 + j * 50) + ' 660 l12 -14 l12 14 l-12 14 Z" fill="' + c1 + '"/>'; }
    return '<svg width="1280" height="720" viewBox="0 0 1280 720" aria-hidden="true">' + g + '</svg>';
  }
  var IDINFO = { teacher: 'مهدی شریفیان', grade: 'پنجم دبستان', school: 'دبستان حکمت', place: 'استان گلستان، شهرستان گنبدکاووس', placeShort: 'گلستان — گنبدکاووس', year: '۱۴۰۵–۱۴۰۶' };
  var IDIC = {
    teacher: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 4-7 8-7s7 2 8 7"/>',
    grade: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2 9 2 12 0v-5"/>',
    school: '<path d="M3 21V10l9-6 9 6v11z"/><path d="M9 21v-6h6v6"/>',
    place: '<path d="M12 22s7-7 7-12a7 7 0 10-14 0c0 5 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/>',
    year: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    pages: '<path d="M3 5c3-1 6-1 9 1 3-2 6-2 9-1v14c-3-1-6-1-9 1-3-2-6-2-9-1z"/><path d="M12 6v14"/>'
  };
  var AFASY = { src: 'quran5-bagh/audio/afasy/L01-0.mp3', adur: 6.02 }, LEAD0 = 0.8, BISM_TAIL = 1.6, ID_DUR = 9;
  /* هر فیلم فقط با فایل واقعیِ تلاوت مشاری العفاسی آغاز می‌شود؛ دادهٔ درس حقِ جایگزین‌کردنش را ندارد. */
  function bismAudio() {
    return { src: 'a/s00.mp3', adur: AFASY.adur, own: true };
  }
  function introScene(root, sty, title, sub, pagesTxt) {
    var bg = box(root, 'ol-bsmbg', 0, 0, W, H); bg.style.background = 'radial-gradient(900px 520px at 50% 45%, ' + sty.bg[0] + ', ' + sty.bg[1] + ')';
    var fr = box(root, '', 0, 0, W, H, frameSvg(sty.frame, sty.c1, sty.c2));
    var words = ['بِسْمِ', 'اللّٰهِ', 'الرَّحْمٰنِ', 'الرَّحِیمِ'];
    var bs = box(root, 'ol-bsm', 140, 215, 1000, 220, '<div class="in">' + words.map(function (w) { return '<span>' + w + '</span>'; }).join(' ') + '</div>');
    var inn = bs.firstChild, maxW = sty.frame === 'shamse' ? 470 : sty.frame === 'arch' ? 860 : 920, fitted = 0;
    bs.style.fontFamily = sty.f + ', olAmiri, serif'; bs.style.color = sty.c1; bs.style.textShadow = '0 3px 0 ' + sty.c2 + '55';
    var ws = $$('span', bs);
    var sh = box(root, 'ol-bsmsh', 140, 215, 1000, 220);
    var tr = box(root, 'ol-bsmf', 140, 450, 1000, null, 'به نام خداوند بخشندهٔ مهربان'); tr.style.color = sty.c1;
    var card = box(root, 'ol-id', 110, 64, 1060, 592);
    var top = el('div', 'idtop', '<span class="ids">' + IDINFO.school + '</span><span class="idp">' + IDINFO.place + '</span>'); card.appendChild(top);
    top.style.background = 'linear-gradient(90deg,' + sty.c1 + ',' + sty.c1 + 'bb)';
    var ttl = el('div', 'idttl', '<div class="s" style="color:' + sty.c1 + '">' + esc(title) + '</div><div class="l" style="border-color:' + sty.c2 + '">' + esc(sub) + '</div>'); card.appendChild(ttl);
    var grid = el('div', 'idgrid', ''); card.appendChild(grid);
    var rows = [['teacher', 'آموزگار', IDINFO.teacher], ['grade', 'پایه', IDINFO.grade], ['pages', 'محتوا', pagesTxt],
      ['school', 'آموزشگاه', IDINFO.school], ['place', 'استان / شهرستان', IDINFO.placeShort], ['year', 'سال تحصیلی', IDINFO.year]];
    var items = rows.map(function (r) {
      var e = el('div', 'iditem', '<svg viewBox="0 0 24 24">' + IDIC[r[0]] + '</svg><div><small>' + r[1] + '</small><b>' + esc(r[2]) + '</b></div>'); grid.appendChild(e);
      e.querySelector('svg').style.background = sty.c1; return e;
    });
    return function (t, tm) {
      if (!fitted && inn.offsetWidth) { fitted = 1; var k = Math.min(1, maxW / inn.offsetWidth); inn.style.transform = 'scale(' + k.toFixed(3) + ')'; }
      var a0 = tm.adur, B = tm.bism, end = tm.dur, lead = tm.off;
      var out = 1 - ap(t, B - .9, .8);
      show(bg, 1); show(fr, ap(t, .1, 1.2) * out, 0, .94);
      var p = clamp((t - lead) / (a0 * .85));
      ws.forEach(function (w) { w.style.opacity = 1; w.style.transform = ''; });
      bs.style.clipPath = ''; bs.style.filter = ''; bs.style.transform = '';
      if (sty.anim === 'write') { bs.style.clipPath = 'inset(0 0 0 ' + ((1 - eio(p)) * 100).toFixed(1) + '%)'; bs.style.opacity = ((p > 0 ? 1 : 0) * out).toFixed(3); }
      else if (sty.anim === 'words') { bs.style.opacity = out.toFixed(3); ws.forEach(function (w, i) { var q = ap(t, lead + i * a0 * .85 / 4, .55); w.style.opacity = q.toFixed(3); w.style.transform = 'translateY(' + ((1 - q) * 30).toFixed(1) + 'px)'; }); }
      else if (sty.anim === 'glow') { var g = ap(t, lead - .3, 1.6); bs.style.opacity = (g * out).toFixed(3); bs.style.transform = 'scale(' + lerp(.86, 1, g).toFixed(3) + ')'; bs.style.textShadow = '0 0 ' + (30 * (1 - g) + 8).toFixed(0) + 'px ' + sty.c2 + ', 0 3px 0 ' + sty.c2 + '55'; }
      else { var b = ap(t, lead - .3, 1.5); bs.style.opacity = (b * out).toFixed(3); bs.style.filter = 'blur(' + (12 * (1 - b)).toFixed(1) + 'px)'; }
      show(tr, ap(t, lead + a0 * .6, .8) * out, 14);
      var sx = clamp((t - lead - a0 * .85) / 1.2); sh.style.opacity = (sx > 0 && sx < 1 ? .9 : 0) * out; sh.style.background = 'linear-gradient(100deg, transparent ' + (sx * 120 - 30).toFixed(0) + '%, rgba(255,255,255,.7) ' + (sx * 120 - 15).toFixed(0) + '%, transparent ' + (sx * 120).toFixed(0) + '%)';
      var u = t - B, cout = 1 - ap(t, end - .7, .6);
      show(card, ap(u, .05, .6) * cout, 30, .97);
      show(top, ap(u, .3, .5)); show(ttl, ap(u, .55, .6), 16);
      items.forEach(function (e, k) { show(e, ap(u, 1.1 + k * .28, .5), 18); });
    };
  }
  /* پس‌زمینهٔ صحنه: حباب‌های رنگی و نمادهای ریاضی شناور (مثل برنامه‌های ریاضی) */
  function mathBg(sv) {
    var cols = ['#bbdefb', '#c8e6c9', '#fff9c4', '#f8bbd0', '#d1c4e9', '#b2ebf2'], bub = [], sy = [], b = '';
    var SYM = ['ا', 'ب', 'پ', 'ت', 'ث', 'ج', 'ح', 'خ', 'د', 'ر', 'س', 'ص', 'ط', 'ع', 'ق', 'ک', 'گ', 'ل', 'م', 'ن', 'و', 'ه', 'ی'];
    for (var i = 0; i < 10; i++) b += '<circle r="' + (40 + (i * 37) % 80) + '" fill="' + cols[i % cols.length] + '" opacity=".33"/>';
    for (var j = 0; j < 16; j++) b += '<text text-anchor="middle" dominant-baseline="central" direction="ltr" font-size="' + (34 + (j * 13) % 30) + '" font-weight="900" font-family="Vazirmatn, Tahoma, sans-serif" fill="' + ['#0f6f7d', '#b8860b', '#7d4b8f', '#1f7a63', '#a03c2e'][j % 5] + '">' + SYM[j % SYM.length] + '</text>';
    sv.innerHTML = b; bub = $$('circle', sv); sy = $$('text', sv);
    return function (t) {
      bub.forEach(function (c, i) { c.setAttribute('cx', ((i * 151 + t * (10 + i * 2)) % 1400 - 60).toFixed(1)); c.setAttribute('cy', (90 + (i * 97) % 560 + Math.sin(t * .5 + i) * 26).toFixed(1)); });
      sy.forEach(function (s, j) {
        var x = (j * 83 + 40 + Math.sin(t * .3 + j) * 30) % 1280, y = 720 - ((t * (14 + j % 5 * 4) + j * 61) % 760);
        s.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') rotate(' + (Math.sin(t * .7 + j) * 18).toFixed(1) + ')');
        s.setAttribute('opacity', (.16 + .1 * Math.sin(t + j)).toFixed(2));
      });
    };
  }
  /* نمایی کوتاه از نوع شکل برای چیدمان واکنش‌گرا؛ همهٔ شکل‌ها اکنون در قاب رسانهٔ مرکزی جا می‌گیرند. */
  function wideFig(f) { if (f && f.t === 'geo') return f.wide != null ? !!f.wide : (f.c || 10) / (f.r || 6) >= 1.6; return !!f && (f.t === 'storyboard' || f.t === 'chain' || f.t === 'pairs' || f.t === 'bar' || f.t === 'tbl' || f.t === 'dots' || f.t === 'shapes' || (f.t === 'grid' && (f.c || 10) / (f.r || 10) >= 1.6)); }

  function start(opts) {
    if (!D) return;
    GAME_ID = (opts && opts.gameId) || D.gameId;
    var BASE = 'farsi-film/' + D.id + '/'; FIGBASE = BASE;
    var store = loadStore(), rec = store[D.id] = store[D.id] || { seen: {}, last: 0 };
    rec.seen = rec.seen || {};
    rec.marked = rec.marked && typeof rec.marked === 'object' && !Array.isArray(rec.marked) ? rec.marked : {};
    rec.notes = rec.notes && typeof rec.notes === 'object' && !Array.isArray(rec.notes) ? rec.notes : {};
    var p0 = D.pages[0], p1 = D.pages[1], PG = fa(p0) + ' تا ' + fa(p1);
    var NAME = D.cardTitle || D.title, LESSON = D.cardTitle ? '«' + D.cardTitle + '»' : 'درس «' + D.title + '»';
    var COURSE = 'فارسی پنجم' + (D.chapter ? ' · ' + D.chapter : '');
    var TITLE = NAME + ' — حل تمرین صفحه‌های ' + PG;
    var BISM = { id: 's0', name: 'بسم الله و شناسهٔ درس', page: p0, card: true, bism: true, beats: [] };
    var SC = [BISM].concat(D.scenes), N = SC.length;
    var TLm = {}; D.timeline.forEach(function (x) { TLm[x.id] = x; });
    var BA = bismAudio();
    var B0 = LEAD0 + BA.adur + BISM_TAIL;
    TLm.s0 = { id: 's0', src: BA.own ? (BASE + BA.src) : BA.src, off: LEAD0, adur: BA.adur, bism: B0, dur: B0 + ID_DUR, cues: [], ends: [], pauses: [] };
    var TL = SC.map(function (s) { return TLm[s.id]; }), TOTAL = 0;
    TL.forEach(function (x) { x.start = TOTAL; TOTAL += x.dur; });
    var QS = D.scenes.filter(function (s) { return !s.card; });
    var t0 = Date.now(), reported = {};
    try { HC() && HC().mount({ gameId: GAME_ID, intro: 'سلام! من حکیمم. در این فیلم با هم درس فارسی پنجم را می‌خوانیم و پرسش‌های کتاب را حل می‌کنیم. هر جا فیلم ایستاد، اول خودت فکر کن و جوابت را در دفترت بنویس؛ بعد دکمهٔ ادامه را بزن.' }); } catch (e) {}

    var main = $('#main');
    main.innerHTML = '<section class="ol-pane on" id="p-lesson" aria-label="فیلم حل تمرین"><div id="olHolder"><div id="olStage" aria-hidden="true"></div>' +
      '<div class="ol-cover" id="olCover"><span class="cv-n">' + esc(COURSE) + '</span><span class="cv-t">' + esc(TITLE) + '</span>' +
      '<button type="button" class="cv-play" id="olCvPlay" aria-label="پخش فیلم حل تمرین">▶</button><span class="cv-p" id="olCvSub"></span><div class="cv-res" id="olCvRes" hidden></div></div>' +
      '<div class="ol-note" id="olNote" role="status"></div>' +
      '<div class="mf-zoom" id="mfZoom" hidden><img alt="تصویر کتاب"><button type="button" aria-label="بستن">✕</button></div></div>' +
      '<div class="ol-sub" id="olSub" aria-live="off"></div>' +
      '<div class="ol-ctl"><button type="button" class="ol-btn" id="olPlay">▶ پخش</button>' +
      '<button type="button" class="ol-btn ghost" id="olPrev" aria-label="بخش قبل">→</button>' +
      '<button type="button" class="ol-btn ghost" id="olNext" aria-label="بخش بعد">←</button>' +
      '<div class="ol-prog" id="olBar" role="slider" tabindex="0" aria-label="جای پخش فیلم" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i></i></div>' +
      '<span class="ol-time" id="olTime"></span></div>' +
      '<div class="ol-wait" id="olWait" role="status"><span>⏸ وقت فکر کردن! <b id="olWaitQ"></b> جوابت را در دفترت بنویس، بعد ادامه بده.</span><button type="button" class="ol-btn green" id="olGo">ادامه</button></div>' +
      '<div class="ol-sw mf-review-tools" style="margin-top:8px"><button type="button" id="olStop" aria-pressed="true">⏸ سر هر پرسش صبر کن</button><button type="button" id="olSubBtn" aria-pressed="true">💬 زیرنویس</button><button type="button" id="olTranscriptBtn" aria-expanded="false" aria-controls="olTranscript">📝 متن روایت</button><button type="button" id="olMarkBtn" class="mf-mark-button" aria-pressed="false" title="نشانک‌ها فقط روی همین دستگاه ذخیره می‌شوند" disabled>☆ برای مرور نشان کن</button><button type="button" id="olReviewBtn" class="mf-review-button" disabled>🔁 مرور نشان‌دارها <span id="olMarkCount">۰</span></button><button type="button" id="olRate" aria-pressed="false"></button><button type="button" id="olFull" aria-pressed="false">⛶ تمام‌صفحه (برای ضبط فیلم)</button><span id="olMarkStatus" class="mf-mark-status" role="status" aria-live="polite"></span></div>' +
      '<section class="mf-transcript" id="olTranscript" aria-label="متن کامل روایت" hidden><div class="mf-transcript-head"><div><h3 id="olTranscriptHeading" tabindex="-1">متن روایت صحنه</h3><span id="olTranscriptPage"></span></div><button type="button" class="mf-transcript-close" id="olTranscriptClose" aria-label="بستن متن روایت">بستن ✕</button></div><p class="mf-transcript-hint">روی متن هر بند بزن تا به آغاز همان بخش بروی؛ اگر فیلم در حال پخش باشد، پخش ادامه می‌یابد.</p><ol class="mf-transcript-list" id="olTranscriptBody" aria-label="بخش‌های روایت"></ol></section>' +
      '<details class="mf-study-notes" id="olStudyNotes"><summary><span>📓 دفترچهٔ یادداشت</span><small>فکر و پاسخ خودت را بنویس</small></summary><div class="mf-study-notes-body"><label id="olStudyNoteLabel" for="olStudyNoteInput">یادداشت من برای این بخش</label><p id="olStudyNoteHelp" class="mf-study-note-help">پاسخ، فکر یا نکته‌ات را اینجا بنویس؛ یادداشت هر بخش جداگانه نگه‌داری می‌شود.</p><textarea id="olStudyNoteInput" maxlength="1000" rows="4" aria-describedby="olStudyNoteHelp olStudyNoteCount" placeholder="اینجا بنویس…"></textarea><div class="mf-study-note-footer"><span id="olStudyNoteCount">۰ / ۱۰۰۰ نویسه</span><button type="button" id="olStudyNoteClear" disabled>پاک‌کردن یادداشت این بخش</button></div><p class="mf-study-note-privacy">ذخیرهٔ خودکار، فقط روی همین دستگاه؛ یادداشت‌ها جایی فرستاده نمی‌شوند.</p><span id="olStudyNoteStatus" class="mf-study-note-status" role="status" aria-live="polite"></span></div></details>' +
      '<div class="ol-scenes" id="olScenes"></div></section>';

    /* صحنه */
    var stage = $('#olStage'); stage.classList.add('stage'); stage.classList.remove('mf-playing');
    var bgs = doc.createElementNS(NS, 'svg'); bgs.setAttribute('class', 'bx ol-fx'); bgs.setAttribute('width', W); bgs.setAttribute('height', H); bgs.setAttribute('viewBox', '0 0 ' + W + ' ' + H); bgs.style.left = '0px'; bgs.style.top = '0px'; stage.appendChild(bgs);
    var bgUpd = mathBg(bgs);
    var hdr = box(stage, 'hdr', 0, 0, W, 64, '<span class="hn"></span><span class="hp"></span><span class="hb">' + esc('فارسی پنجم · فیلم حل تمرین · ' + NAME) + '</span><span class="ht"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 4-7 8-7s7 2 8 7"/></svg>آموزگار: <b>' + esc(IDINFO.teacher) + '</b></span>');
    var panel = box(stage, 'ol-mp mf-mp', 36, 86, 760, 528);
    var side = box(stage, 'ol-side mf-side mf-reference-panel', 820, 86, 424, 528,
      '<div class="sh"></div><div class="mf-ref-heading"><b class="mf-ref-title">متن مرجع</b><span class="mf-ref-page"></span></div><ul class="mf-reference-list" aria-label="متن مرجع و پاسخ‌ها" tabindex="0"></ul><div class="mf-sv"></div>');
    var hk = box(stage, 'ol-hk mf-narrator-dock', 572, 94, 214, 72, '<div class="hf"></div><div class="hw"><b>حکیم</b><small class="tn">راویِ فیلم</small><span class="wv"><i></i><i></i><i></i><i></i><i></i></span></div>');
    var hf = $('.hf', hk), wv = $$('.wv i', hk), mood = '';
    var introEl = el('div', 'scene'); stage.appendChild(introEl);
    var sty = BSM[(((D.style != null ? D.style : p0 - 1) % BSM.length) + BSM.length) % BSM.length];
    var introDraw = introScene(introEl, sty, COURSE, 'فیلم حل تمرین ' + LESSON, 'صفحه‌های ' + PG + ' کتاب');
    var ov = box(stage, 'pause', 300, 632, 680, 76, '<svg width="54" height="54" viewBox="0 0 54 54"><circle cx="27" cy="27" r="23" class="pr0"/><circle cx="27" cy="27" r="23" class="pr1"/><text x="27" y="36">؟</text></svg><div><b>فکر کن…</b><span class="pq"></span></div>');
    show(ov, 0);
    var zoom = $('#mfZoom');

    /* فهرست بخش‌ها (زیر فیلم، مثل برنامه‌ها) */
    var lsc = $('#olScenes'), sceneButtons = [];
    SC.forEach(function (s, i) {
      var b = el('button', 'ol-sc'); b.type = 'button';
      b.innerHTML = '<b>' + fa(i + 1) + '</b><span>' + esc(fa(s.name)) + '<small>صفحهٔ ' + pageText(s) + ' کتاب</small></span><span class="mf-scene-bookmark" aria-hidden="true">★</span>';
      b.onclick = function () { go(i, 0); lessonPlay(); G.scrollTo({ top: 0, behavior: reduced() ? 'auto' : 'smooth' }); };
      sceneButtons.push(b);
      lsc.appendChild(b);
    });

    var VO = new Audio(); VO.preload = 'auto';
    var cur = 0, t = 0, playing = false, waitFor = null, hold = null, doneP = {}, stopAtQ = true, lastKey = '', lastSub = null, lastList = '';
    var transcriptOpen = false, transcriptSceneId = '', transcriptEntries = [], transcriptActive = -1;
    var bookmarkButton = $('#olMarkBtn'), reviewButton = $('#olReviewBtn'), markCount = $('#olMarkCount'), markStatus = $('#olMarkStatus');
    var studyNoteInput = $('#olStudyNoteInput'), studyNoteLabel = $('#olStudyNoteLabel'), studyNoteCount = $('#olStudyNoteCount');
    var studyNoteClear = $('#olStudyNoteClear'), studyNoteStatus = $('#olStudyNoteStatus');
    var RATES = [0.75, 1, 1.25], RATE = 1, HOLD = 5, posT = 0, cvReady = false, last = 0, clock = 0;
    var voWait = 0, voFree = false, voErrAt = 0, voTap = false, voPend = false, voNote = '';

    function paintStudyNoteCount() {
      studyNoteCount.textContent = fa(studyNoteInput.value.length) + ' / ' + fa(studyNoteInput.maxLength) + ' نویسه';
      studyNoteClear.disabled = !studyNoteInput.value.length;
    }

    function paintStudyNotes() {
      var current = SC[cur], noteable = !!current && !current.bism;
      studyNoteInput.disabled = !noteable;
      studyNoteLabel.textContent = noteable ? 'یادداشت من برای بخش «' + current.name + '»' : 'یادداشت من برای درس';
      studyNoteInput.value = noteable && rec.notes[current.id] ? String(rec.notes[current.id]).slice(0, 1000) : '';
      paintStudyNoteCount();
    }

    function paintBookmarks() {
      var current = SC[cur], markable = !!current && !current.card && !current.bism;
      var isMarked = markable && !!rec.marked[current.id], marked = [];
      SC.forEach(function (s, i) {
        var on = !s.card && !s.bism && !!rec.marked[s.id];
        if (on) marked.push(i);
        if (sceneButtons[i]) sceneButtons[i].classList.toggle('marked', on);
      });
      bookmarkButton.disabled = !markable;
      bookmarkButton.setAttribute('aria-pressed', String(isMarked));
      bookmarkButton.textContent = isMarked ? '🔖 نشان‌دار شد' : (markable ? '☆ نشان‌گذاری برای مرور' : '☆ فقط بخش‌های آموزشی');
      bookmarkButton.setAttribute('aria-label', markable
        ? (isMarked ? 'برداشتن نشان مرور از بخش: ' + current.name : 'نشان‌گذاری بخش برای مرور: ' + current.name)
        : 'فقط بخش‌های آموزشی را می‌توان برای مرور نشان‌گذاری کرد');
      reviewButton.disabled = marked.length === 0;
      reviewButton.setAttribute('aria-label', marked.length
        ? 'رفتن به بخش نشان‌دار بعدی؛ ' + fa(marked.length) + ' بخش برای مرور'
        : 'هنوز بخشی برای مرور نشان‌گذاری نشده است');
      markCount.textContent = fa(marked.length);
    }

    function markSeen(i) {
      var s = SC[i]; if (rec.seen[s.id]) return;
      rec.seen[s.id] = 1; saveStore(store);
      var n = QS.filter(function (q) { return rec.seen[q.id]; }).length;
      rec.n = n; rec.total = QS.length; saveStore(store);   // برای کارت فیلم در مدرسهٔ فارسی
      // گزارش به پنل معلم در نقطه‌های ۲۵٪، ۵۰٪، ۷۵٪ و ۱۰۰٪ دیدن پرسش‌ها
      [0.25, 0.5, 0.75, 1].forEach(function (m) {
        var need = Math.ceil(m * QS.length);
        if (n >= need && !reported[m] && (n === need || m === 1)) {
          reported[m] = 1;
          reportStage({ stage: 'فیلم فارسی پنجم: ' + D.title + (m < 1 ? ' (' + fa(Math.round(m * 100)) + '٪ دیده شد)' : ''), stageId: 'film', solved: n, total: QS.length, stars: m === 1 ? 3 : Math.round(m * 3), durationSec: (Date.now() - t0) / 1000, startedAt: t0 });
        }
      });
      if (n === QS.length && !rec.done) {
        rec.done = 1; saveStore(store);
        try { HC() && HC().finish('همهٔ پرسش‌های ' + (D.cardTitle ? '«' + D.cardTitle + '»' : 'درس «' + D.title + '»') + ' را با هم حل کردیم. خسته نباشی!'); } catch (e) {}
      }
    }
    function savePos(end) { rec.pos = end ? null : { s: cur, t: Math.round(t * 10) / 10 }; rec.last = Math.max(0, cur - 1); saveStore(store); }

    function curK(tt, tl) { var k = 0; while (k < tl.cues.length && tl.cues[k] <= tt + 0.02) k++; return k; }
    function sceneProgress(tl, tt) {
      if (!tl) return 0;
      if (!tl.cues || !tl.cues.length || !tl.ends || !tl.ends.length) return clamp(tt / Math.max(.1, tl.dur || 1));
      return clamp((tt - tl.cues[0]) / Math.max(.1, tl.ends[tl.ends.length - 1] - tl.cues[0]));
    }
    function sentence(sc, k) { var n = -1; for (var i = 0; i < sc.beats.length; i++) if ('s' in sc.beats[i] && ++n === k) return sc.beats[i].s; return ''; }
    function imgSrc(s) { return s && s.img ? BASE + 'img/' + s.img + '.jpg' : ''; }
    function pageText(sc) {
      var pages = sc && Array.isArray(sc.bookPages) && sc.bookPages.length ? sc.bookPages : [sc && sc.page];
      return pages.filter(function (p) { return p !== undefined && p !== null; }).map(fa).join('–');
    }
    function transcriptRows(sc, tl) {
      var entries = [], spoken = 0;
      if (!sc || sc.bism) return entries;
      (sc.beats || []).forEach(function (beat) {
        if (!Object.prototype.hasOwnProperty.call(beat, 's')) return;
        var rawParts = Array.isArray(beat.sayParts) ? beat.sayParts.map(function (part) { return String(part == null ? '' : part); }) : [];
        var text = beat.say || (rawParts.length ? rawParts.join(' ') : beat.s);
        text = String(text == null ? '' : text).trim();
        var parts = [], separator = '';
        if (rawParts.length > 1) {
          if (rawParts.join('') === text) parts = rawParts;
          else if (rawParts.join(' ') === text) { parts = rawParts; separator = ' '; }
        }
        var cue = tl && tl.cues ? Number(tl.cues[spoken]) : NaN;
        if (text) entries.push({ text: text, time: Number.isFinite(cue) ? cue : 0, parts: parts, separator: separator });
        spoken++;
      });
      return entries;
    }
    function renderTranscript(sc, tl) {
      transcriptEntries = transcriptRows(sc, tl);
      transcriptSceneId = sc.id;
      transcriptActive = -1;
      $('#olTranscriptHeading').textContent = sc.bism ? 'متن روایت' : 'متن روایت: ' + sc.name;
      $('#olTranscriptPage').textContent = sc.bism ? 'فارسی پنجم' : 'کتاب فارسی پنجم · صفحهٔ ' + pageText(sc);
      $('#olTranscriptBody').innerHTML = transcriptEntries.length
        ? transcriptEntries.map(function (entry, i) {
          var textHtml = entry.parts.length > 1
            ? entry.parts.map(function (part) { return '<span class="mf-transcript-part">' + esc(part) + '</span>'; }).join(entry.separator)
            : esc(entry.text);
          return '<li><button type="button" class="mf-transcript-item" data-transcript-index="' + i + '" data-transcript-time="' + entry.time + '"><span class="mf-transcript-number" aria-hidden="true">' + fa(i + 1) + '</span><span class="mf-transcript-copy"><span class="mf-transcript-jump">▶ رفتن به آغاز این بخش</span><span class="mf-transcript-text">' + textHtml + '</span></span></button></li>';
        }).join('')
        : '<li class="mf-transcript-empty">برای این بخش، متن روایت جداگانه‌ای در دسترس نیست.</li>';
    }
    function paintTranscript(sc, tl) {
      if (!transcriptOpen) return;
      if (transcriptSceneId !== sc.id) renderTranscript(sc, tl);
      var active = -1;
      for (var i = 0; i < transcriptEntries.length; i++) {
        if (t >= transcriptEntries[i].time - .02) active = i;
        else break;
      }
      if (active === transcriptActive) return;
      transcriptActive = active;
      $$('.mf-transcript-item', $('#olTranscriptBody')).forEach(function (button, i) {
        if (i === active) { button.classList.add('is-current'); button.setAttribute('aria-current', 'location'); }
        else { button.classList.remove('is-current'); button.removeAttribute('aria-current'); }
      });
    }
    function bookImageRefs(sc) {
      if (!sc) return [];
      var refs = [];
      if (sc.img) refs.push({ file: sc.img, page: sc.page });
      (Array.isArray(sc.extraImgs) ? sc.extraImgs : []).forEach(function (ref) {
        if (typeof ref === 'string') refs.push({ file: ref, page: null });
        else if (ref && ref.file) refs.push({ file: ref.file, page: ref.page });
      });
      return refs.filter(function (ref) { return /^[a-z0-9][a-z0-9-]*$/.test(String(ref.file || '')); }).sort(function (a, b) {
        var ap = a.page == null ? NaN : Number(a.page), bp = b.page == null ? NaN : Number(b.page);
        if (!Number.isFinite(ap)) return Number.isFinite(bp) ? 1 : 0;
        if (!Number.isFinite(bp)) return -1;
        return ap - bp;
      });
    }
    function bookThumbs(sc) {
      var refs = bookImageRefs(sc);
      return refs.map(function (ref, i) {
        var page = ref.page === undefined || ref.page === null ? '' : fa(ref.page);
        var label = page ? 'بزرگ‌نمایی برش کتاب، صفحهٔ ' + page : 'بزرگ‌نمایی تصویر کتاب';
        var left = 9 + (refs.length - 1 - i) * 78;   // چیدمان از راست به چپ، مطابق ترتیب صفحه‌های کتاب
        return '<button type="button" class="mf-story-book" data-book-image="' + esc(ref.file) + '" aria-label="' + esc(label) + '" title="' + esc(label) + '" style="left:' + left + 'px"><img class="mf-thumb" src="' + BASE + 'img/' + esc(ref.file) + '.jpg" alt=""></button>';
      }).join('');
    }
    /* تصویرهای تازهٔ هر درس؛ برش کتاب جدا می‌ماند تا متن اصلی کنار تصویر هنری در دسترس باشد. */
    /* تصویر، احساس و نوع حرکت در منبع همان صحنه نگه‌داری می‌شوند. */
    function storyArt(sc) { return sc && sc.art ? sc.art : null; }
    function resourceHtml(sc) {
      var list = sc && sc.resource ? (Array.isArray(sc.resource) ? sc.resource : [sc.resource]) : [];
      return list.map(function (r) {
        var url = String(r && r.url || ''), label = String(r && r.label || 'منبع رسمی کتاب');
        if (!/^https:\/\/[a-z0-9.-]+(?:\/|$)/i.test(url)) return '';
        return '<a class="mf-resource" href="' + esc(url) + '" target="_blank" rel="noopener noreferrer"><span aria-hidden="true">🎧</span><span>' + esc(label) + '</span><span class="mf-resource-arrow" aria-hidden="true">↗</span></a>';
      }).join('');
    }
    function d09ArtMotionHtml(motion) {
      var p = '', extra = '';
      if (motion === 'd09-walk') {
        p = 'M24 118C84 94 143 105 202 78S321 51 378 69';
        extra = '<g class="mf-d09-art-walk-token"><circle r="11" fill="#f8df9b" stroke="#735936" stroke-width="3"/><path d="M-6 2L0 -6L6 2V7H-6Z" fill="#38756a"/></g><g class="mf-d09-art-walk-token two"><circle r="8" fill="#e9b66b" stroke="#735936" stroke-width="2"/></g>';
      } else if (motion === 'd09-shelf') {
        p = 'M32 102C96 75 144 112 205 82S306 57 383 40';
        extra = '<g class="mf-d09-art-book-token"><path d="M-12 -15Q0 -20 0 -14V15Q-7 9 -12 13ZM0 -14Q7 -20 12 -15V13Q6 9 0 15Z" fill="#fff1c7" stroke="#755a37" stroke-width="2"/><path d="M0 -14V14" stroke="#c89336" stroke-width="1.5"/></g>';
      } else if (motion === 'd09-reveal') {
        p = 'M25 110C93 70 145 48 204 71S312 111 393 39';
        extra = '<g class="mf-d09-art-glimmer"><path d="M0 -15L4 -4L15 0L4 4L0 15L-4 4L-15 0L-4 -4Z" fill="#ffe28c" stroke="#fff8df" stroke-width="2"/></g><circle cx="210" cy="76" r="42" fill="none" stroke="#fff3c6" stroke-width="2" stroke-dasharray="4 7"/>';
      } else if (motion === 'd09-evidence') {
        p = 'M30 106C95 48 160 48 210 102S312 136 390 54';
        extra = '<g class="mf-d09-art-loupe"><circle r="13" fill="#e3f7f2" fill-opacity=".82" stroke="#fff" stroke-width="3"/><path d="M9 10L22 24" stroke="#8c6130" stroke-width="5" stroke-linecap="round"/><path d="M-5 0L-1 4L6 -5" fill="none" stroke="#34765b" stroke-width="2.5"/></g>';
      } else if (motion === 'd09-expand') {
        p = 'M28 105C81 105 93 84 145 84S219 97 261 68S337 39 393 43';
        extra = '<g class="mf-d09-art-window"><rect x="-13" y="-12" width="26" height="24" rx="4" fill="#fff7df" stroke="#3b7771" stroke-width="2"/><path d="M0 -10V10M-11 0H11" stroke="#3b7771" stroke-width="1.5"/></g>';
      } else if (motion === 'd09-flight') {
        p = 'M26 87C87 47 145 49 196 80S302 119 394 42';
        extra = '<g class="mf-d09-art-plane"><path d="M-18 1L-4 -3L4 -12L8 -11L5 -2L18 0L20 3L4 4L-2 12L-6 12L-5 4L-18 3Z" fill="#fff4d8" stroke="#775b34" stroke-width="2"/><path d="M-8 1H7" stroke="#257a79" stroke-width="2"/></g>';
      } else if (motion === 'd09-dawn') {
        p = 'M32 114C91 85 145 58 207 75S312 107 390 43';
        extra = '<g class="mf-d09-art-sun"><circle r="15" fill="#ffd46a" stroke="#fff4c7" stroke-width="3"/><path d="M0 -25V-20M25 0H20M-25 0H-20M18 -18L14 -14M-18 -18L-14 -14" stroke="#fff4c7" stroke-width="2"/></g><g class="mf-d09-art-birds"><path d="M-14 0Q-6 -9 0 0Q6 -9 14 0" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/></g>';
      } else {
        p = 'M25 80C79 38 133 118 190 78S301 37 394 90';
        extra = '<g class="mf-d09-art-wave"><circle r="12" fill="none" stroke="#ffe08a" stroke-width="3"/><circle r="25" fill="none" stroke="#fff5ce" stroke-width="2"/><circle r="39" fill="none" stroke="#d8f5e9" stroke-width="1.5"/></g>';
      }
      return '<svg class="mf-art-overlay mf-d09-art-overlay" viewBox="0 0 420 148" aria-hidden="true"><path class="mf-d09-art-track" d="' + p + '"/><path class="mf-d09-art-progress" d="' + p + '"/>' + extra + '</svg>';
    }
    function storyMotionHtml(sc, art) {
      if (!sc || !art) return '';
      var motion = art.motion || '';
      if (D && D.id === 'd09') return d09ArtMotionHtml(motion);
      if (motion === 'gourd') {
        var vine = 'M22 143 C45 122 64 117 56 99 C47 81 74 68 95 80 C116 92 140 79 131 57 C122 35 148 22 170 33 C192 44 214 33 209 14 C204 3 227 1 252 15';
        return '<svg class="mf-art-overlay mf-art-vine" viewBox="0 0 420 148" aria-hidden="true"><path class="mf-vine-track" d="' + vine + '"/><path class="mf-vine-progress" d="' + vine + '"/><g class="mf-vine-fruit"><path d="M0 -9C-10 -14 -16 -6 -13 3C-12 12 -5 17 0 12C5 17 12 12 13 3C16 -6 10 -14 0 -9Z"/><path d="M0 -9C1 -16 6 -18 10 -17"/></g></svg>';
      }
      if (motion === 'ping') {
        var ping = 'M24 118 C67 99 92 37 147 44 C190 50 203 118 250 105 C292 93 302 49 342 60 C363 66 382 91 396 119';
        return '<svg class="mf-art-overlay mf-art-ping" viewBox="0 0 420 148" aria-hidden="true"><path class="mf-ping-track" d="' + ping + '"/><path class="mf-ping-progress" d="' + ping + '"/><ellipse class="mf-ping-halo" cx="210" cy="102" rx="61" ry="26"/><g class="mf-ping-token"><circle r="10"/><path d="M-4 -1Q0 -7 4 -1Q7 4 0 8Q-7 4 -4 -1Z"/></g><path class="mf-ping-award" d="M210 29L216 40L229 42L220 51L222 64L210 58L198 64L200 51L191 42L204 40Z"/></svg>';
      }
      if (motion === 'clue') {
        var clue = 'M27 119 C61 79 98 51 140 67 S205 131 245 91 S316 23 393 36';
        return '<svg class="mf-art-overlay mf-art-clue" viewBox="0 0 420 148" aria-hidden="true"><path class="mf-clue-track" d="' + clue + '"/><path class="mf-clue-progress" d="' + clue + '"/><g class="mf-clue-token"><circle r="11"/><path d="M-5 -2H5M-4 2H4"/></g></svg>';
      }
      var routes = {
        explore: 'M26 116 C67 88 84 102 119 81 S177 48 214 67 S276 116 311 88 S361 53 396 36',
        growth: 'M202 137 C197 117 207 106 193 92 C178 77 187 59 207 51 C224 45 231 31 223 13',
        lake: 'M22 105 C70 89 92 111 137 99 S211 83 251 96 S326 113 394 82',
        seasons: 'M23 115 C62 75 94 55 138 77 S203 118 245 84 S321 34 395 53',
        hospital: 'M22 112 C72 99 88 56 143 66 S203 118 254 91 S334 48 396 64',
        listen: 'M30 77 C74 47 107 107 149 76 S223 46 263 77 S333 107 390 68',
        study: 'M25 119 C73 106 99 64 145 70 S210 104 246 74 S324 42 395 35',
        mentor: 'M24 109 C73 83 99 43 145 57 S208 111 252 92 S324 49 397 64',
        anthem: 'M22 105 C58 71 94 75 128 98 S196 124 226 87 S286 44 319 66 S365 99 398 43',
        language: 'M22 116 C61 70 97 53 136 77 S204 122 245 87 S321 39 398 54',
        calligraphy: 'M25 116 C62 89 87 110 125 81 S187 44 220 71 S275 116 316 78 S359 46 397 37',
        poem: 'M24 115 C57 91 80 54 122 65 S187 118 222 94 S285 46 321 61 S365 93 396 46',
        garden: 'M22 111 C72 91 98 51 143 66 S207 114 254 89 S329 43 397 54',
        butterfly: 'M25 117 C64 83 95 61 134 77 S205 114 246 80 S326 41 397 64',
        walnut: 'M26 113 C65 87 97 58 139 71 S205 108 248 85 S322 47 394 45',
        firefly: 'M24 115 C68 88 98 99 132 69 S201 42 239 74 S321 116 396 58',
        wisdom: 'M25 112 C76 97 101 56 146 68 S205 112 248 83 S327 46 397 43',
        pass: 'M22 115 C58 104 67 76 105 82 S159 111 193 89 S251 48 290 65 S351 99 398 31',
        stones: 'M25 35 C62 54 80 91 120 104 S183 127 222 102 S305 67 395 115',
        encircle: 'M52 77 C51 33 106 17 160 31 C222 47 275 88 267 119 C258 148 187 145 126 128 C78 115 52 99 52 77',
        heroes: 'M24 112 C70 90 100 54 143 68 S207 112 249 84 S328 44 397 54',
        kindness: 'M24 85 C67 49 110 50 148 75 S219 119 262 99 S336 53 397 64',
        home: 'M24 113 C74 88 111 100 154 76 S228 42 274 66 S343 103 397 49',
        word: 'M24 115 C68 99 93 63 138 68 S207 108 248 87 S325 43 397 52',
        coast: 'M24 104 C65 73 105 119 147 89 S228 58 269 91 S337 122 397 69',
        'd10-observe': 'M24 110 C72 91 101 103 145 84 S219 52 257 67 S319 107 357 79 S379 49 397 34',
        'd10-studio': 'M23 116 C64 91 100 99 142 73 S215 53 249 78 S301 114 346 92 S370 57 397 45',
        'd10-deer': 'M25 117 C70 82 108 70 149 83 S219 111 257 84 S325 48 397 59',
        'd10-legacy': 'M24 114 C70 93 103 109 146 93 S220 57 258 74 S323 112 359 81 S379 51 398 43',
        'd10-evidence': 'M24 108 C68 68 109 54 151 73 S218 118 260 95 S326 49 397 39',
        'd10-clues': 'M25 116 C66 97 103 65 145 76 S209 118 252 91 S321 52 397 57',
        'd10-words': 'M24 112 C67 83 101 55 143 70 S211 113 253 91 S325 49 397 46',
        'd10-stage': 'M24 107 C62 68 105 68 145 92 S212 119 254 88 S324 47 398 61'
      };
      var d = routes[motion];
      if (!d) return '';
      var glyphs = {
        explore: '<circle cx="-2" cy="-2" r="5.5"/><path d="M2 2L8 8"/>',
        growth: '<path d="M-5 5C-7 -5 2 -10 9 -9C8 -1 4 5 -5 5ZM-4 5Q0 0 6 -5"/>',
        lake: '<path d="M0 -7C-4 -1 -7 2 -7 5A7 7 0 0014 5C14 2 10 -1 7 -7L3 -13Z"/>',
        seasons: '<path d="M0 -11C8 -7 8 3 0 12C-8 3 -8 -7 0 -11ZM0 -8V9"/>',
        listen: '<path d="M-3 -5V5M2 -8V8M7 -4V4"/>',
        hospital: '<path d="M-5 0H5M0 -5V5"/>',
        study: '<path d="M-6 5Q0 -1 6 5M-4 1Q0 -3 4 1M0 -6V-5"/>',
        mentor: '<path d="M-8-6Q-3-9 0-4Q3-9 8-6V7Q3 5 0 9Q-3 5-8 7Z M0-4V9M-5-2L-2-1M5-2L2-1"/>',
        wisdom: '<path d="M0-9C-4-9-6-6-6-3C-6 0-3 1-3 4H3C3 1 6 0 6-3C6-6 4-9 0-9Z M-3 6H3M-2 9H2M0-12V-10"/>',
        garden: '<path d="M0-10L2-6L7-7L4-3L8 0L3 1L3 6L0 3L-3 6L-3 1L-8 0L-4-3L-7-7L-2-6Z M0 3V10M0 7L-4 5M0 8L4 6"/>',
        butterfly: '<path d="M0 1C-2-2-2-7-7-8C-12-8-11-1-4 2C-9 3-9 9-5 9C-1 9 0 4 0 2C0 4 1 9 5 9C9 9 9 3 4 2C11-1 12-8 7-8C2-7 2-2 0 1ZM0 0V10"/>',
        walnut: '<path d="M0-9C-5-12-9-7-8-2C-10 3-6 9 0 8C6 9 10 3 8-2C9-7 5-12 0-9Z M0-8V8M-5-5Q-2-2-4 3M5-5Q2-2 4 3"/>',
        firefly: '<path d="M-5-4H5Q8 0 5 4H-5Q-8 0-5-4ZM-3 5L-5 8M3 5L5 8M-6-3Q-11-8-12-4Q-10-1-6 0M6-3Q11-8 12-4Q10-1 6 0M-2-7L-4-10M2-7L4-10"/>',
        anthem: '<path d="M-5 -9V9M-4 -8H7L4 -3H-4M-4 -2H5L2 3H-4"/>',
        language: '<path d="M-8 -6Q-2 -10 0 -4V7Q-3 2 -8 5ZM8 -6Q2 -10 0 -4V7Q3 2 8 5ZM-5 -1H-2M2 -1H5"/>',
        calligraphy: '<path d="M-6 7L5 -8L8 -5L-3 10L-7 11ZM3 -5L6 -2M-2 7L2 8"/>',
        poem: '<path d="M-6 7L5 -8L8 -5L-3 10L-7 11ZM3 -5L6 -2M-2 7L2 8"/>',
        pass: '<path d="M-10 7L-4-4L0 2L4-7L10 7Z M-6 7V-9M-5-8H4L1-4H-5"/>',
        stones: '<path d="M-8 2L-5 -6L1 -9L8 -5L9 2L3 8L-5 7Z"/>',
        encircle: '<circle r="7"/><path d="M-3-10L2-10L0-6M3 10L-2 10L0 6"/>',
        heroes: '<path d="M0-9L2.5-3L9-2L4 2L5 9L0 6L-5 9L-4 2L-9-2L-2.5-3Z M-4 8L-5 11M4 8L5 11"/>',
        kindness: '<path d="M0 8L-8 1C-12-3-8-8-4-6L0-3L4-6C8-8 12-3 8 1Z M-10 6Q-5 11 0 10Q5 11 10 6"/>',
        home: '<path d="M-9 -1L0 -9L9 -1V8H-7V-1M-2 8V2H2V8"/>',
        word: '<path d="M0 -7Q-5 -10 -9 -6V7Q-5 4 0 8M0 -7Q5 -10 9 -6V7Q5 4 0 8M0 -7V8"/>',
        coast: '<path d="M-10 -2Q-5 -8 0 -2T10 -2M-10 5Q-5 -1 0 5T10 5"/>',
        'd10-observe': '<circle cx="-2" cy="-2" r="5.5"/><path d="M2 2L9 9M-8-9L-4-6M-9-4L-6-1"/>',
        'd10-studio': '<path d="M-6 7L4-7L8-3L-2 10L-7 11ZM4-7L7-10L11-6L8-3M-2 10L-8 13"/>',
        'd10-deer': '<path d="M-8 2Q-3-5 4-2L8 2L4 4L-5 4M2-2L6-8M6-8L4-12M6-8L10-11M-2-1L-4-8M-4-8L-8-11"/>',
        'd10-legacy': '<path d="M0-10L3-3L10 0L3 3L0 10L-3 3L-10 0L-3-3ZM-7-8L-5-8M7 8L9 8"/>',
        'd10-evidence': '<circle cx="-2" cy="-2" r="6"/><path d="M2 2L9 9M-4-2L-2 0L2-5"/>',
        'd10-clues': '<path d="M-4-4Q-4-9 1-9Q7-9 7-4Q7-1 2 2V4M2 8V9"/>',
        'd10-words': '<path d="M-8-7Q-2-10 0-5V8Q-3 3-8 6ZM8-7Q2-10 0-5V8Q3 3 8 6ZM0-5V8"/>',
        'd10-stage': '<path d="M-9-8H9V7H-9ZM-9-8L-3-2L0-8L3-2L9-8M-5 7V10M5 7V10"/>'
      };
      var glyph = glyphs[motion] || '<path d="M0 -10L3 -3L10 0L3 3L0 10L-3 3L-10 0L-3 -3Z"/>';
      var shape = '<circle class="mf-motion-halo" r="18"/><circle r="12"/><g class="mf-motion-glyph">' + glyph + '</g>';
      return '<svg class="mf-art-overlay mf-art-motion mf-art-motion-' + esc(motion) + '" viewBox="0 0 420 148" aria-hidden="true"><path class="mf-motion-track" d="' + d + '"/><path class="mf-motion-progress mf-motion-' + esc(motion) + '-progress" d="' + d + '"/><g class="mf-motion-token mf-motion-' + esc(motion) + '-token">' + shape + '</g></svg>';
    }
    function butterflyHtml(className, sc) {
      var id = 'mf-butterfly-' + esc((D && D.id || 'film') + '-' + (sc && sc.id || 'scene'));
      var garden = className.indexOf('garden') !== -1;
      var colors = garden ? ['#fff0c2', '#f5a86d', '#d86f91', '#a85370'] : ['#fff2bd', '#f2bd5f', '#63c7b1', '#31796f'];
      return '<svg class="' + className + '" viewBox="0 0 80 64" aria-hidden="true"><defs><linearGradient id="' + id + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="' + colors[0] + '"/><stop offset="52%" stop-color="' + colors[1] + '"/><stop offset="100%" stop-color="' + colors[2] + '"/></linearGradient></defs>' +
        '<g class="mf-art-wing left"><path d="M39 31C27 8 7 7 8 24c1 12 15 16 30 12-13 8-18 20-8 22 10 2 12-12 10-24Z" fill="url(#' + id + ')" stroke="#fff4cd" stroke-width="1.6" stroke-linejoin="round"/><path class="mf-art-wing-vein" d="M38 32Q27 27 15 18M38 35Q26 36 13 31M39 37Q31 44 29 53"/><circle class="mf-art-wing-spot" cx="19" cy="23" r="2.2"/><circle class="mf-art-wing-spot" cx="29" cy="31" r="1.5"/></g>' +
        '<g class="mf-art-wing right"><path d="M41 31C53 8 73 7 72 24c-1 12-15 16-30 12 13 8 18 20 8 22-10 2-12-12-10-24Z" fill="url(#' + id + ')" stroke="#fff4cd" stroke-width="1.6" stroke-linejoin="round"/><path class="mf-art-wing-vein" d="M42 32Q53 27 65 18M42 35Q54 36 67 31M41 37Q49 44 51 53"/><circle class="mf-art-wing-spot" cx="61" cy="23" r="2.2"/><circle class="mf-art-wing-spot" cx="51" cy="31" r="1.5"/></g>' +
        '<path class="mf-art-body" d="M40 27c-2 6-2 16 0 24m0-21-5-5m5 5 5-5" fill="none" stroke="#175e62" stroke-width="2.6" stroke-linecap="round"/><circle cx="40" cy="26" r="2.2" fill="' + colors[3] + '"/></svg>';
    }
    function artMotion(art, sc) {
      var base = '';
      if (art.kind === 'water') base = '<span class="mf-art-rings" aria-hidden="true"><i></i><i></i></span>' + butterflyHtml('mf-art-butterfly', sc);
      else if (art.kind === 'lake') base = '<span class="mf-art-lake-ripple" aria-hidden="true"><i></i><i></i><i></i></span><span class="mf-art-sun" aria-hidden="true"></span>';
      else if (art.kind === 'sprout') base = '<span class="mf-art-seedlight" aria-hidden="true"></span><i class="mf-art-firefly one" aria-hidden="true"></i><i class="mf-art-firefly two" aria-hidden="true"></i>';
      else if (art.kind === 'garden') base = '<span class="mf-art-sun" aria-hidden="true"></span><i class="mf-art-petal one" aria-hidden="true"></i><i class="mf-art-petal two" aria-hidden="true"></i><i class="mf-art-petal three" aria-hidden="true"></i>';
      else if (art.kind === 'seasons') base = '<span class="mf-art-sun" aria-hidden="true"></span><i class="mf-art-season-leaf one" aria-hidden="true"></i><i class="mf-art-season-leaf two" aria-hidden="true"></i><i class="mf-art-petal one" aria-hidden="true"></i>';
      else if (art.kind === 'listening') base = '<span class="mf-art-listen-glow" aria-hidden="true"></span><span class="mf-art-listen-waves" aria-hidden="true"><i></i><i></i><i></i></span>';
      else if (art.kind === 'rose') base = '<span class="mf-art-seedlight" aria-hidden="true"></span>' + butterflyHtml('mf-art-butterfly mf-art-butterfly-garden', sc);
      else if (art.kind === 'walnut') base = '<span class="mf-art-walnut-drop" aria-hidden="true">🌰</span><span class="mf-art-sun" aria-hidden="true"></span>';
      else if (art.kind === 'hospital') base = '<span class="mf-art-airflow" aria-hidden="true"><i></i><i></i><i></i></span>';
      else if (art.kind === 'study') base = '<span class="mf-art-seedlight" aria-hidden="true"></span><i class="mf-art-firefly one" aria-hidden="true"></i><i class="mf-art-firefly two" aria-hidden="true"></i>';
      else if (art.kind === 'wisdom') base = '<span class="mf-art-wisdom-glow" aria-hidden="true"></span><i class="mf-art-wisdom-star one" aria-hidden="true">✦</i><i class="mf-art-wisdom-star two" aria-hidden="true">✧</i>';
      else if (art.kind === 'mountain') base = '<span class="mf-art-sun" aria-hidden="true"></span><i class="mf-art-mote one" aria-hidden="true"></i><i class="mf-art-mote two" aria-hidden="true"></i>';
      else if (art.kind === 'rocks') base = '<span class="mf-art-stone-glow" aria-hidden="true"></span><i class="mf-art-mote one" aria-hidden="true"></i>';
      else if (art.kind === 'coast') base = '<span class="mf-art-coast-waves" aria-hidden="true"><i></i><i></i><i></i></span>';
      else if (art.kind === 'night') base = '';
      else if (art.kind === 'henhouse') base = '<span class="mf-art-home-glow" aria-hidden="true"></span><i class="mf-art-mote one" aria-hidden="true"></i><i class="mf-art-mote two" aria-hidden="true"></i>';
      else base = '<i class="mf-art-mote one" aria-hidden="true"></i><i class="mf-art-mote two" aria-hidden="true"></i><i class="mf-art-mote three" aria-hidden="true"></i>';
      var lesson = '';
      if (D && D.id === 'd06') {
        if (sc.id === 's02') lesson = '<i class="mf-d06-note one" aria-hidden="true">♫</i><i class="mf-d06-note two" aria-hidden="true">♪</i><i class="mf-d06-medal-glint" aria-hidden="true">✦</i>';
        else if (sc.id === 's03' || sc.id === 's04' || sc.id === 's10') lesson = '<i class="mf-d06-answer-glow one" aria-hidden="true">✦</i><i class="mf-d06-answer-glow two" aria-hidden="true">✧</i>';
        else if (sc.id === 's05') lesson = '<span class="mf-d06-language-ribbon one" aria-hidden="true"></span><span class="mf-d06-language-ribbon two" aria-hidden="true"></span><span class="mf-d06-language-ribbon three" aria-hidden="true"></span>';
        else if (sc.id === 's06' || sc.id === 's11') lesson = '<i class="mf-d06-ink-spark one" aria-hidden="true">✧</i><i class="mf-d06-ink-spark two" aria-hidden="true">✦</i>';
        else if (sc.id === 's07' || sc.id === 's08' || sc.id === 's09' || sc.id === 's12') lesson = '<i class="mf-d06-poem-petal one" aria-hidden="true">✿</i><i class="mf-d06-poem-petal two" aria-hidden="true">✧</i>';
      }
      if (D && D.id === 'd10' && sc.id === 's04') {
        lesson = '<svg class="mf-art-overlay mf-d10-sketch-overlay" viewBox="0 0 420 148" aria-hidden="true">' +
          '<path class="mf-d10-sketch-line sketch-one" d="M38 112C74 91 99 96 126 76S181 48 218 70S274 111 316 82S365 48 394 57"/>' +
          '<path class="mf-d10-sketch-line sketch-two" d="M70 119C112 105 145 111 177 91S238 61 278 83S337 105 374 82"/>' +
          '<path class="mf-d10-sketch-line sketch-three" d="M102 126C151 116 190 121 226 105S295 82 337 99"/>' +
          '<circle class="mf-d10-sketch-spark spark-one" cx="74" cy="91" r="3"/>' +
          '<circle class="mf-d10-sketch-spark spark-two" cx="337" cy="99" r="3"/></svg>';
      }
      if (D && D.id === 'd11' && sc.id === 's04') {
        lesson = '<svg class="mf-art-overlay mf-d11-basin-overlay" viewBox="0 0 420 148" aria-hidden="true">' +
          '<g transform="translate(210 38)"><g class="mf-d11-basin-token"><path d="M-20-8H20L14 10H-14Z" fill="#d6a24e" stroke="#6e4b2c" stroke-width="2"/><ellipse cx="0" cy="-8" rx="20" ry="5" fill="#f3d58b" stroke="#6e4b2c" stroke-width="2"/></g></g>' +
          '<ellipse class="mf-d11-ripple ripple-one" cx="210" cy="116" rx="24" ry="7"/>' +
          '<ellipse class="mf-d11-ripple ripple-two" cx="210" cy="116" rx="43" ry="11"/>' +
          '<ellipse class="mf-d11-ripple ripple-three" cx="210" cy="116" rx="65" ry="15"/>' +
          '<path class="mf-d11-sound-wave" d="M78 105Q105 91 132 105T186 105M234 105Q260 91 287 105T342 105"/></svg>';
      }
      if (D && D.id === 'd12' && sc.id === 's05') {
        lesson = '<svg class="mf-art-overlay mf-d12-simorgh-overlay" viewBox="0 0 420 148" aria-hidden="true">' +
          '<ellipse class="mf-d12-nest-glow" cx="285" cy="111" rx="70" ry="22"/>' +
          '<g transform="translate(92 42)"><g class="mf-d12-feather"><path d="M0-20C14-12 16 4 0 20C-16 4-14-12 0-20Z" fill="#ffe6a0" stroke="#9c7337" stroke-width="1.5"/><path d="M0-16V16M0-8L-8-2M0 0L8-6" fill="none" stroke="#9c7337" stroke-width="1.2" stroke-linecap="round"/></g></g>' +
          '<path class="mf-d12-feather-trail" d="M42 112C82 91 119 105 153 82S221 49 257 70S323 105 378 60"/></svg>';
      }
      if (D && D.id === 'd13' && sc.id === 's03') {
        lesson = '<svg class="mf-art-overlay mf-d13-message-overlay" viewBox="0 0 420 148" aria-hidden="true">' +
          '<ellipse class="mf-d13-empty-glow" cx="310" cy="105" rx="54" ry="25"/>' +
          '<path class="mf-d13-message-trail" d="M42 112C82 91 119 105 153 82S221 49 257 70S323 105 378 60"/>' +
          '<g transform="translate(92 42)"><g class="mf-d13-message"><path d="M-18-12H18V12H-18Z" fill="#fff0c2" stroke="#8b5a2b" stroke-width="1.5"/><path d="M-18-12L0 2L18-12M-10 7H10" fill="none" stroke="#8b5a2b" stroke-width="1.5" stroke-linecap="round"/></g></g>' +
          '<path class="mf-d13-message-spark" d="M310 38V50M304 44H316M337 72V80M333 76H341" fill="none" stroke="#fff0b0" stroke-width="2.5" stroke-linecap="round"/></svg>';
      }
      if (D && D.id === 'd14' && sc.id === 's05') {
        lesson = '<svg class="mf-art-overlay mf-d14-light-overlay" viewBox="0 0 420 148" aria-hidden="true">' +
          '<ellipse class="mf-d14-lamp-glow" cx="82" cy="52" rx="62" ry="42"/>' +
          '<path class="mf-d14-light-ray" d="M82 52L210 132M82 52L318 126M82 52L370 82"/>' +
          '<g transform="translate(300 82)"><g class="mf-d14-shadow-coat"><path d="M-18-26L-30-12L-22 28H22L30-12L18-26L8-18H-8Z"/><path d="M-8-18L0-4L8-18M0-4V24" fill="none" stroke="#fff0b0" stroke-width="1.5" stroke-linecap="round"/></g></g>' +
          '<circle class="mf-d14-light-spark" cx="82" cy="52" r="5"/></svg>';
      }
      if (D && D.id === 'd15' && sc.id === 's04') {
        lesson = '<svg class="mf-art-overlay mf-d15-rain-overlay" viewBox="0 0 420 148" aria-hidden="true">' +
          '<ellipse class="mf-d15-root-glow" cx="210" cy="116" rx="104" ry="22"/>' +
          '<g transform="translate(210 96)"><g class="mf-d15-roots"><path d="M0-22V22M0 0L-28 24M0 0L28 24M0 10L-48 30M0 10L48 30"/></g></g>' +
          '<g transform="translate(80 22)"><g class="mf-d15-rain-drop drop-one"><path d="M0-10C8-2 8 5 0 10C-8 5-8-2 0-10Z"/></g></g>' +
          '<g transform="translate(210 18)"><g class="mf-d15-rain-drop drop-two"><path d="M0-10C8-2 8 5 0 10C-8 5-8-2 0-10Z"/></g></g>' +
          '<g transform="translate(340 24)"><g class="mf-d15-rain-drop drop-three"><path d="M0-10C8-2 8 5 0 10C-8 5-8-2 0-10Z"/></g></g></svg>';
      }
      if (D && D.id === 'd16' && sc.id === 's04') {
        lesson = '<svg class="mf-art-overlay mf-d16-study-overlay" viewBox="0 0 420 148" aria-hidden="true">' +
          '<ellipse class="mf-d16-idea-glow" cx="210" cy="48" rx="70" ry="35"/>' +
          '<g transform="translate(210 82)"><g class="mf-d16-book-page"><path d="M-42-18Q-20-26 0-18Q20-26 42-18V20Q20 12 0 20Q-20 12-42 20Z" fill="#fff0c2" stroke="#8b5a2b" stroke-width="1.5"/><path d="M0-18V20M-32-10Q-18-15-6-10M6-10Q18-15 32-10" fill="none" stroke="#8b5a2b" stroke-width="1.2" stroke-linecap="round"/></g></g>' +
          '<path class="mf-d16-idea-spark" d="M210 14L214 24L224 28L214 32L210 42L206 32L196 28L206 24Z" fill="#fff4bd" stroke="#b9893d" stroke-width="1"/></svg>';
      }
      if (D && D.id === 'd17' && sc.id === 's08') {
        lesson = '<svg class="mf-art-overlay mf-d17-honesty-overlay" viewBox="0 0 420 148" aria-hidden="true">' +
          '<ellipse class="mf-d17-honesty-glow" cx="210" cy="94" rx="108" ry="34"/>' +
          '<path class="mf-d17-honesty-track" d="M62 112C110 82 151 105 194 82S278 48 348 72"/>' +
          '<g transform="translate(104 82)"><g class="mf-d17-coin"><circle r="9" fill="#ffe6a0" stroke="#9c7337" stroke-width="1.5"/><circle r="3" fill="none" stroke="#9c7337" stroke-width="1"/></g></g>' +
          '<path class="mf-d17-honesty-spark" d="M315 28L319 38L329 42L319 46L315 56L311 46L301 42L311 38Z" fill="#fff4bd" stroke="#b9893d" stroke-width="1"/></svg>';
      }
      return base + lesson + storyMotionHtml(sc, art);
    }
    function artMood(sc) {
      var moods = { proud: ['🏅', 'افتخار'], wonder: ['✨', 'شگفتی'], thoughtful: ['🤔', 'اندیشه'], gratitude: ['💛', 'سپاس'], curious: ['🔎', 'کنجکاوی'], concern: ['😟', 'نگرانی'], courage: ['🦁', 'شجاعت'], joy: ['😊', 'شادی'] };
      var mood = sc && moods[sc.emotion];
      return mood ? '<span class="mf-art-emotion" data-mood="' + esc(sc.emotion) + '" aria-hidden="true"><span>' + mood[0] + '</span><small>' + mood[1] + '</small></span>' : '';
    }
    function storyArtHtml(sc, art, phase) {
      var film = D ? D.id : '';
      return '<div class="mf-story-art" data-kind="' + esc(art.kind) + '" data-motion="' + esc(art.motion || '') + '" data-film="' + esc(film) + '" data-scene="' + esc(sc.id) + '" style="--mf-art-delay:' + phase + '"><img class="mf-story-image" src="' + artSrc(art) + '" alt="' + esc(art.caption || 'تصویر داستانی') + '"><span class="mf-art-glass" aria-hidden="true"></span><span class="mf-art-sweep" aria-hidden="true"></span>' + artMotion(art, sc) + artMood(sc) + bookThumbs(sc) + '<span class="mf-story-caption">' + esc(art.caption) + '</span></div>';
    }
    function mediaDiagramLabel(fig) {
      var labels = { storyboard: 'صحنهٔ متحرکِ روایت', chain: 'مسیرِ دیداریِ روایت', pairs: 'مقایسه و پیوندِ دیداری', grid: 'الگوی دیداری', geo: 'شکلِ دیداری', tbl: 'جدولِ دیداری', bar: 'نمودارِ دیداری', dots: 'شمارشِ دیداری', shapes: 'شکل‌های دیداری', rects: 'چیدمانِ دیداری', pie: 'نمودارِ دیداری' };
      return labels[fig && fig.t] || 'نقشهٔ دیداریِ بخش';
    }
    function mediaMarkup(sc, fig, progress, phase) {
      var art = storyArt(sc), diagram = fig ? figHtml(fig, progress) : '', classes = ['mf-media-layout'];
      var kind = art ? art.kind : 'book', motion = art ? art.motion || '' : '';
      if (art) classes.push('has-art');
      if (diagram) classes.push('has-graphic');
      if (fig && fig.t === 'storyboard') classes.push('mf-media-layout--storyboard');
      else if (fig && fig.t === 'chain') classes.push('mf-media-layout--chain');
      else if (fig && fig.t === 'pairs') classes.push((fig.pairs || []).length >= 6 ? 'mf-media-layout--dense-pairs' : 'mf-media-layout--pairs');
      else if (diagram) classes.push('mf-media-layout--diagram');
      if (D && D.id === 'd01' && fig && fig.guide) classes.push('mf-media-layout--d01-guide');
      var html = '';
      if (art) html += '<div class="mf-media-art">' + storyArtHtml(sc, art, phase) + '</div>';
      else if (imgSrc(sc)) html += '<div class="mf-media-art mf-media-book"><img src="' + imgSrc(sc) + '" alt="تصویر کتاب، صفحهٔ ' + esc(pageText(sc)) + '"></div>';
      if (diagram) html += '<div class="mf-media-diagram-wrap"><div class="mf-media-diagram-head"><b>' + mediaDiagramLabel(fig) + '</b><small>هم‌گام با روایت</small></div><div class="mf-band mf-media-diagram">' + diagram + '</div></div>';
      if (!html) html = '<div class="mf-media-fallback"><span aria-hidden="true">✦</span><b>' + esc(sc.name || 'روایت درس') + '</b></div>';
      return '<div class="' + classes.join(' ') + '" data-film="' + esc(D ? D.id : '') + '" data-scene="' + esc(sc.id) + '" data-kind="' + esc(kind) + '" data-motion="' + esc(motion) + '">' + html + '</div>';
    }
    function refLineHtml(lines, sc, k, poemStep, guidedStep) {
      return lines.map(function (line, i) {
        var active = sc.poemVoice ? i === poemStep : sc.animateSteps ? i === guidedStep : line.at === k;
        var classes = ['mf-ref-line'];
        if (line.ans) classes.push('ans');
        if (active) classes.push('now');
        if (sc.poemVoice) classes.push('mf-poem-line', i === poemStep ? 'mf-verse-now' : '');
        if (sc.animateSteps) classes.push('mf-guided-step', i === guidedStep ? 'mf-guided-now' : '');
        return '<li class="' + classes.filter(Boolean).join(' ') + '">' + (line.ans ? '<span class="mf-chk">پاسخ</span>' : '') + fmt(line.t) + '</li>';
      }).join('');
    }
    function questionRows(items) { return items.map(function (item) { return '<li class="mf-ref-question">' + item[0] + '</li>'; }).join(''); }
    function followArtPath(art, pathClass, tokenClass, progress, grow, motion) {
      var path = $('.' + pathClass, art), token = $('.' + tokenClass, art);
      if (!path || !token || !path.getTotalLength || !path.getPointAtLength) return;
      motion = motion || {};
      var raw = clamp(progress), p = motion.ease ? eio(raw) : raw, len = path._mfMotionLength || path.getTotalLength();
      if (!len) return;
      path._mfMotionLength = len;
      path.style.strokeDasharray = len.toFixed(1);
      path.style.strokeDashoffset = (len * (1 - p)).toFixed(1);
      var distance = Math.max(.01, len * p), point = path.getPointAtLength(distance), x = point.x;
      var phase = Number(motion.phase) || 0, cycles = motion.cycles || 1.6, envelope = Math.sin(raw * Math.PI);
      var bobWave = Math.sin((raw * cycles + phase) * Math.PI * 2) * .68 + Math.sin((raw * cycles * .53 + phase * .7) * Math.PI * 2) * .32;
      var y = point.y + (motion.bob ? bobWave * envelope * motion.bob : 0);
      var transform = 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ')';
      if (motion.orient) {
        var ahead = path.getPointAtLength(Math.min(len, distance + 2)), behind = path.getPointAtLength(Math.max(0, distance - 2));
        transform += ' rotate(' + (Math.atan2(ahead.y - behind.y, ahead.x - behind.x) * 180 / Math.PI + (motion.angleOffset || 0)).toFixed(1) + ')';
      }
      if (motion.roll) transform += ' rotate(' + (Math.sin((raw + phase) * Math.PI * 2) * motion.roll * envelope).toFixed(1) + ')';
      var scale = (grow ? .5 + .55 * p : 1).toFixed(2);
      token.setAttribute('transform', transform + ' scale(' + scale + ')');
    }
    function updateD09ArtMotion(art, sc, progress) {
      if (!art || !sc || !sc.art) return;
      var m = sc.art.motion, p = clamp(progress), path = 'mf-d09-art-track';
      var tokens = {
        'd09-walk': 'mf-d09-art-walk-token', 'd09-shelf': 'mf-d09-art-book-token',
        'd09-reveal': 'mf-d09-art-glimmer', 'd09-evidence': 'mf-d09-art-loupe',
        'd09-expand': 'mf-d09-art-window', 'd09-flight': 'mf-d09-art-plane',
        'd09-dawn': 'mf-d09-art-sun', 'd09-chorus': 'mf-d09-art-wave'
      };
      if (!tokens[m]) return;
      followArtPath(art, 'mf-d09-art-progress', tokens[m], p, m === 'd09-expand', artTokenMotion[m] || artTokenMotion.default);
      if (m === 'd09-walk') {
        var second = $('.mf-d09-art-walk-token.two', art);
        if (second) {
          var route = $('.' + path, art), len = route && route.getTotalLength && route.getTotalLength();
          if (len && route.getPointAtLength) {
            var pt = route.getPointAtLength(len * clamp(p - .13));
            second.setAttribute('transform', 'translate(' + pt.x.toFixed(1) + ' ' + pt.y.toFixed(1) + ') scale(.82)');
          }
        }
      } else if (m === 'd09-dawn') {
        var birds = $('.mf-d09-art-birds', art), route2 = $('.' + path, art), len2 = route2 && route2.getTotalLength && route2.getTotalLength();
        if (birds && len2 && route2.getPointAtLength) {
          var pt2 = route2.getPointAtLength(len2 * clamp(p - .18));
          birds.setAttribute('transform', 'translate(' + pt2.x.toFixed(1) + ' ' + pt2.y.toFixed(1) + ') scale(.72)');
        }
      }
    }
    function updateD09BoardMotion(sc, tl) {
      if (!D || D.id !== 'd09' || !sc || !sc.fig || sc.fig.t !== 'storyboard') return;
      var root = $('.mf-d09-storyboard', panel);
      if (!root) return;
      var p = reduced() ? 1 : eio(sceneProgress(tl, t)), s = sc.fig.scene;
      if (s === 'walk') {
        followArtPath(root, 'mf-d09-walk-path', 'mf-d09-walker-one', p, true);
        followArtPath(root, 'mf-d09-walk-path', 'mf-d09-walker-two', clamp(p - .14), true);
        var door = $('.mf-d09-door', root);
        if (door) door.setAttribute('transform', 'rotate(' + (-48 * clamp((p - .72) / .28)).toFixed(1) + ' 610 70)');
      } else if (s === 'shelf') {
        followArtPath(root, 'mf-d09-shelf-path', 'mf-d09-book-token', p, true);
        var openbook = $('.mf-d09-openbook', root);
        if (openbook) openbook.setAttribute('transform', 'translate(0 ' + (-8 * p).toFixed(1) + ') scale(' + (.85 + .15 * p).toFixed(3) + ')');
      } else if (s === 'reveal') {
        ['.mf-d09-era-one','.mf-d09-era-two','.mf-d09-era-three'].forEach(function (sel, i) {
          var node = $(sel, root), q = clamp((p - i * .28) / .25);
          if (node) { node.style.opacity = q.toFixed(3); node.setAttribute('transform', 'scale(' + (.72 + .28 * q).toFixed(3) + ')'); }
        });
      } else if (s === 'evidence') {
        followArtPath(root, 'mf-d09-evidence-path', 'mf-d09-loupe', p, false);
        var card = Math.min(2, Math.floor(p * 3));
        $$('.mf-d09-evidence-card', root).forEach(function (node, i) { node.style.filter = i === card ? 'drop-shadow(0 4px 7px rgba(181,132,41,.38))' : ''; });
      } else if (s === 'clues') {
        var glow = $('.mf-d09-clue-glow', root), book = $('.mf-d09-clue-book', root);
        if (glow) { glow.setAttribute('r', (28 + 13 * p).toFixed(1)); glow.setAttribute('opacity', (.25 + .42 * p).toFixed(2)); }
        if (book) book.setAttribute('transform', 'translate(0 ' + (-6 * Math.sin(p * Math.PI)).toFixed(1) + ')');
      } else if (s === 'expand') {
        var small = $('.mf-d09-short-frame', root), wide = $('.mf-d09-wide-frame', root), detail = $('.mf-d09-detail-one', root);
        if (small) { small.style.opacity = (1 - .58 * p).toFixed(2); small.setAttribute('transform', 'scale(' + (1 - .22 * p).toFixed(3) + ')'); }
        if (wide) { wide.style.opacity = (.35 + .65 * p).toFixed(2); wide.setAttribute('transform', 'translate(' + (-22 * (1 - p)).toFixed(1) + ' 0) scale(' + (.82 + .18 * p).toFixed(3) + ')'); }
        if (detail) detail.style.opacity = clamp((p - .35) / .4).toFixed(2);
      } else if (s === 'flight') {
        followArtPath(root, 'mf-d09-flight-path', 'mf-d09-plane', p, true);
        var clouds = $('.mf-d09-flight-cloud', root);
        if (clouds) clouds.setAttribute('transform', 'translate(' + (14 * Math.sin(p * Math.PI * 2)).toFixed(1) + ' 0)');
      } else if (s === 'dawn') {
        var sun = $('.mf-d09-sun', root), birdsPath = $('.mf-d09-bird-path', root), birds = $('.mf-d09-birds', root);
        if (sun) sun.setAttribute('cy', (143 - 88 * p).toFixed(1));
        if (birdsPath && birds) {
          var len3 = birdsPath.getTotalLength(), pt3 = birdsPath.getPointAtLength(len3 * p);
          birds.setAttribute('transform', 'translate(' + pt3.x.toFixed(1) + ' ' + pt3.y.toFixed(1) + ')');
          birdsPath.style.strokeDasharray = len3.toFixed(1); birdsPath.style.strokeDashoffset = (len3 * (1 - p)).toFixed(1);
        }
      } else if (s === 'chorus') {
        var waves = $$('.mf-d09-voice-wave circle', root);
        waves.forEach(function (node, i) { node.setAttribute('r', (14 + i * 19 + 18 * p).toFixed(1)); node.style.opacity = (1 - .22 * p).toFixed(2); });
      }
    }
    function updateD10BoardMotion(sc, tl) {
      if (!D || D.id !== 'd10' || !sc || !sc.fig || sc.fig.t !== 'storyboard') return;
      var root = $('.mf-d10-storyboard', panel);
      if (!root) return;
      var raw = reduced() ? 1 : sceneProgress(tl, t), p = eio(raw), story = sc.fig.scene;
      function follow(name, token, grow, motion) { followArtPath(root, 'mf-d10-' + name + '-progress', 'mf-d10-' + token, p, !!grow, motion); }
      function highlight(selector, count) {
        var active = Math.min(count - 1, Math.floor(raw * count));
        $$(selector, root).forEach(function (node, i) {
          node.style.filter = i === active ? 'drop-shadow(0 4px 7px rgba(190,145,58,.4))' : '';
          node.setAttribute('transform', i === active ? 'translate(0 -3)' : '');
        });
        return active;
      }
      if (story === 'observe') {
        follow('observe', 'observe-pencil', false);
      } else if (story === 'studio') {
        follow('studio', 'studio-brush', false);
        var canvas = $('.mf-d10-studio-canvas', root);
        if (canvas) { canvas.style.filter = 'drop-shadow(0 0 ' + (2 + 5 * Math.sin(p * Math.PI)) + 'px rgba(236,187,89,.72))'; }
      } else if (story === 'deer') {
        follow('deer', 'deer-pencil', false, { bob: .25, roll: 1.4, phase: .18, cycles: 1.1 });
        highlight('.mf-d10-deer-card', 4);
      } else if (story === 'legacy') {
        follow('legacy', 'legacy-star', false);
        var frame = $('.mf-d10-legacy-frame', root);
        if (frame) frame.style.filter = 'drop-shadow(0 0 ' + (2 + 7 * Math.sin(p * Math.PI)) + 'px rgba(255,231,158,.8))';
      } else if (story === 'evidence') {
        follow('evidence', 'loupe', false);
        var evidenceIndex = highlight('.mf-d10-evidence-card', 3);
        $$('.mf-d10-evidence-mark', root).forEach(function (mark, i) {
          mark.style.opacity = i <= evidenceIndex ? '1' : '0';
          mark.setAttribute('transform', i === evidenceIndex ? 'scale(1.04)' : 'scale(1)');
        });
      } else if (story === 'clues') {
        follow('clues', 'clues-token', false);
        highlight('.mf-d10-clue-card', 4);
      } else if (story === 'words') {
        follow('words', 'word-token', false, { bob: .2, roll: 1, phase: .18, cycles: 1.1 });
        highlight('.mf-d10-word-card', 4);
      } else if (story === 'stage') {
        follow('stage', 'stage-token', false);
        var stageIndex = highlight('.mf-d10-stage-card', 4);
        $$('.mf-d10-stage-spotlight', root).forEach(function (spot, i) { spot.style.opacity = i === stageIndex ? '.34' : '.08'; });
      }
    }
    function updateD01BoardMotion(sc, tl) {
      if (!D || D.id !== 'd01' || !sc || !sc.fig || sc.fig.t !== 'storyboard') return;
      var root = $('.mf-d01-storyboard', panel);
      if (!root) return;
      var raw = reduced() ? 1 : sceneProgress(tl, t), p = eio(raw), story = sc.fig.scene;
      function node(sel) { return $(sel, root); }
      function reveal(sel, q) { var n = node(sel); if (n) n.style.opacity = clamp(q).toFixed(3); }
      function follow(path, token, q, grow, motion) { followArtPath(root, path, token, clamp(q), !!grow, motion); }
      function setTransform(sel, value) { var n = node(sel); if (n) n.setAttribute('transform', value); }
      if (story === 'd01-gratitude') {
        var g = clamp((p - .08) / .65);
        setTransform('.mf-d01-gratitude-flower', 'translate(280 143) scale(' + (.08 + .92 * g).toFixed(3) + ')');
        reveal('.mf-d01-seed', 1 - .8 * g);
        follow('mf-d01-gratitude-path', 'mf-d01-gratitude-butterfly', p, false, { bob: 1.2, roll: 2.4, orient: true, angleOffset: 90, phase: .12, cycles: 1.35 });
      } else if (story === 'd01-wonder') {
        follow('mf-d01-wonder-path', 'mf-d01-wonder-glass', p, false);
        follow('mf-d01-wonder-path', 'mf-d01-wonder-butterfly', clamp(p - .18), false, { bob: 1.4, roll: 3, orient: true, angleOffset: 90, phase: .34, cycles: 1.55 });
      } else if (story === 'd01-compare') {
        var active = Math.min(2, Math.floor(raw * 3));
        $$('.mf-d01-compare-card', root).forEach(function (n, i) {
          n.style.filter = i === active ? 'drop-shadow(0 4px 8px rgba(178,126,40,.4))' : '';
          n.setAttribute('transform', i === active ? 'translate(0 -2)' : '');
        });
      } else if (story === 'd01-observe') {
        follow('mf-d01-observe-path', 'mf-d01-observe-glass', p, false);
        var ant = node('.mf-d01-observe-ant');
        if (ant) ant.setAttribute('transform', 'translate(' + (444 + 44 * p).toFixed(1) + ' ' + (135 - 7 * Math.sin(p * Math.PI)).toFixed(1) + ')');
        var note = node('.mf-d01-notebook');
        if (note) note.setAttribute('transform', 'translate(570 132) rotate(' + (-7 + 7 * p).toFixed(1) + ')');
      } else if (story === 'd01-why') {
        var why = clamp((p - .2) / .3), wb = node('.mf-d01-why-bubble');
        if (wb) { var ws = (.78 + .22 * why).toFixed(3); wb.style.opacity = why.toFixed(3); wb.setAttribute('transform', 'translate(0 ' + ((1 - why) * 9).toFixed(1) + ') translate(514 43) scale(' + ws + ') translate(-514 -43)'); }
        var loop = node('.mf-d01-routine-loop');
        if (loop) loop.style.opacity = (.48 + .42 * Math.sin(p * Math.PI * 4)).toFixed(3);
      } else if (story === 'd01-water') {
        follow('mf-d01-water-route', 'mf-d01-water-drop-token', p, true, { bob: .35, orient: true, angleOffset: 90, phase: .2, cycles: 1.2 });
        var current = node('.mf-d01-water-current');
        if (current) { current.style.strokeDasharray = '7 12'; current.style.strokeDashoffset = (-p * 96).toFixed(1); }
      } else if (story === 'd01-worldbook') {
        var book = node('.mf-d01-worldbook-book');
        if (book) book.setAttribute('transform', 'translate(380 120) rotate(' + (2 * Math.sin(p * Math.PI)).toFixed(1) + ') scale(' + (.68 + .32 * p).toFixed(3) + ')');
        follow('mf-d01-ink-path', 'mf-d01-ink-star', p, true, { bob: 3, roll: 12 });
      } else if (story === 'd01-sprout' || story === 'd01-false-sprout') {
        var grow = clamp((p - .04) / .75), stalk = node('.mf-d01-sprout-stalk');
        if (stalk) { stalk.style.transformBox = 'fill-box'; stalk.style.transformOrigin = 'center bottom'; stalk.style.transform = 'scaleY(' + (.12 + .88 * grow).toFixed(3) + ')'; }
        var crack = node('.mf-d01-rock-crack');
        if (crack && crack.getTotalLength) { var len = crack.getTotalLength(); crack.style.strokeDasharray = len.toFixed(1); crack.style.strokeDashoffset = (len * (1 - grow)).toFixed(1); }
        var left = node('.mf-d01-rock-left'), right = node('.mf-d01-rock-right');
        if (left) left.setAttribute('transform', 'translate(' + (-7 * grow).toFixed(1) + ' 0)');
        if (right) right.setAttribute('transform', 'translate(' + (7 * grow).toFixed(1) + ' 0)');
        var x = node('.mf-d01-answer-x'); if (x) x.style.opacity = clamp((p - .22) / .16).toFixed(3);
      } else if (story === 'd01-butterfly-rain') {
        follow('mf-d01-butterfly-path', 'mf-d01-flying-butterfly', p, false, { bob: 1.7, roll: 3.4, orient: true, angleOffset: 90, phase: .2, cycles: 1.5 });
        follow('mf-d01-rain-path', 'mf-d01-rain-token', p, false);
        $$('.mf-d01-ripples ellipse', root).forEach(function (n, i) {
          n.setAttribute('rx', (18 + i * 15 + 9 * p).toFixed(1));
          n.style.opacity = (.82 - i * .18).toFixed(2);
        });
      } else if (story === 'd01-quiet-world') {
        var fish = node('.mf-d01-underwater');
        if (fish) fish.setAttribute('transform', 'translate(' + (8 + 25 * p).toFixed(1) + ' ' + (2 * Math.sin(p * Math.PI * 2)).toFixed(1) + ')');
        var bug = node('.mf-d01-underground-bug');
        if (bug) bug.setAttribute('transform', 'translate(' + (-8 + 30 * p).toFixed(1) + ' 0)');
      } else if (story === 'd01-wind-web-dew') {
        follow('mf-d01-spider-path', 'mf-d01-spider', p, false);
        reveal('.mf-d01-dew-drop', clamp((p - .35) / .4));
        var wind = node('.mf-d01-wind-lines');
        if (wind) wind.setAttribute('transform', 'translate(' + (8 * Math.sin(p * Math.PI * 3)).toFixed(1) + ' 0)');
      } else if (story === 'd01-night-day') {
        ['.mf-d01-time-night','.mf-d01-time-dawn','.mf-d01-time-dew'].forEach(function (sel, i) {
          var n = node(sel), q = clamp((p - i * .28) / .24);
          if (n) { n.style.opacity = i === 0 ? (1 - .38 * q).toFixed(3) : q.toFixed(3); n.setAttribute('transform', 'translate(0 ' + ((1 - q) * 7).toFixed(1) + ')'); }
        });
        var sun = node('.mf-d01-rising-sun'); if (sun) sun.setAttribute('cy', (128 - 55 * clamp((p - .18) / .7)).toFixed(1));
      } else if (story === 'd01-true-observation') {
        var check = node('.mf-d01-answer-check'), q = clamp((p - .26) / .18);
        if (check) { var cs = (.72 + .28 * q).toFixed(3); check.style.opacity = q.toFixed(3); check.setAttribute('transform', 'translate(587 57) scale(' + cs + ') translate(-587 -57)'); }
        follow('mf-d01-evidence-path', 'mf-d01-evidence-child', p, false);
      } else if (story === 'd01-silent-creations') {
        ['.mf-d01-silent-night','.mf-d01-silent-day','.mf-d01-silent-dew'].forEach(function (sel, i) {
          var n = node(sel), q = clamp((p - i * .3) / .22);
          if (n) n.style.filter = i === Math.min(2, Math.floor(raw * 3)) ? 'drop-shadow(0 3px 8px rgba(193,145,55,.42))' : '';
          if (n && i > 0) n.style.opacity = q.toFixed(3);
        });
      } else if (story === 'd01-knowledge') {
        follow('mf-d01-knowledge-path', 'mf-d01-knowledge-glass', p, false);
        var notes = node('.mf-d01-open-notes'); if (notes) notes.setAttribute('transform', 'translate(231 131) rotate(' + (-5 + 5 * p).toFixed(1) + ')');
      } else if (story === 'd01-theatre-world') {
        follow('mf-d01-theatre-bird-path', 'mf-d01-world-bird', p, false, { bob: 1.5, roll: 3 });
        var rays = node('.mf-d01-view-rays'); if (rays) rays.style.opacity = (.25 + .65 * Math.sin(p * Math.PI)).toFixed(3);
        follow('mf-d01-theatre-butterfly-path', 'mf-d01-world-butterfly', clamp(p - .22), false, { bob: 1.5, roll: 3, orient: true, angleOffset: 90, phase: .39, cycles: 1.4 });
      } else if (story === 'd01-thinking-stop') {
        follow('mf-d01-think-path', 'mf-d01-magnify', p, true);
        var dew = node('.mf-d01-big-dew'); if (dew) { var ds = (.85 + .2 * p).toFixed(3); dew.setAttribute('transform', 'translate(382 91) scale(' + ds + ') translate(-382 -91)'); }
        follow('mf-d01-think-path', 'mf-d01-question-spark', clamp(p - .35), false);
      } else if (story === 'd01-world-page') {
        follow('mf-d01-world-page-path', 'mf-d01-writing-star', p, false);
        var page = node('.mf-d01-world-sheet'); if (page) page.setAttribute('transform', 'translate(0 ' + (-7 * p).toFixed(1) + ')');
      } else if (story === 'd01-opposites') {
        var pair = Math.min(3, Math.floor(raw * 4));
        $$('.mf-d01-antonym-card', root).forEach(function (n, i) {
          n.style.filter = i === pair ? 'drop-shadow(0 5px 9px rgba(178,126,40,.42))' : '';
          n.setAttribute('transform', i === pair ? 'translate(0 -2)' : '');
        });
      } else if (story === 'd01-words-in-life') {
        var wordCard = Math.min(2, Math.floor(raw * 3));
        $$('.mf-d01-word-card', root).forEach(function (n, i) {
          n.style.filter = i === wordCard ? 'drop-shadow(0 5px 9px rgba(178,126,40,.42))' : '';
          n.setAttribute('transform', i === wordCard ? 'translate(0 -2)' : '');
        });
        var dragon = node('.mf-d01-dragonfly'); if (dragon) dragon.setAttribute('transform', 'translate(' + (535 + 150 * p).toFixed(1) + ' ' + (72 - 38 * Math.sin(p * Math.PI * 2)).toFixed(1) + ')');
      } else if (story === 'd01-antonym-pairs') {
        var wordPair = Math.min(2, Math.floor(raw * 3));
        $$('.mf-d01-pair-card', root).forEach(function (n, i) {
          n.style.filter = i === wordPair ? 'drop-shadow(0 5px 9px rgba(178,126,40,.42))' : '';
          n.setAttribute('transform', i === wordPair ? 'translate(0 -2)' : '');
        });
      } else if (story === 'd01-lake-look' || story === 'd01-lake-links') {
        var deer = node('.mf-d01-deer');
        if (deer) deer.setAttribute('transform', 'translate(' + (story === 'd01-lake-links' ? 607 - 88 * p : 647 - 65 * p).toFixed(1) + ' ' + (story === 'd01-lake-links' ? 107 + 30 * p : 124 + 8 * p).toFixed(1) + ') scale(.82)');
        if (story === 'd01-lake-look') follow('mf-d01-lake-focus-path', 'mf-d01-lake-focus', p, false);
        else {
          follow('mf-d01-lake-water-path', 'mf-d01-lake-drop', p, false);
          var water = node('.mf-d01-lake-water-path'); if (water) { var wl = water.getTotalLength(); water.style.strokeDasharray = wl.toFixed(1); water.style.strokeDashoffset = (wl * (1 - p)).toFixed(1); }
        }
      } else if (story === 'd01-choose-theme') {
        follow('mf-d01-theme-path', 'mf-d01-theme-cloud', p, false);
        reveal('.mf-d01-theme-cloud', clamp((p - .08) / .35));
        var glow = node('.mf-d01-topic-glow'); if (glow) glow.style.opacity = clamp((p - .2) / .55).toFixed(3);
      } else if (story === 'd01-share-story') {
        var share = node('.mf-d01-share-notebook'); if (share) share.setAttribute('transform', 'translate(380 92) rotate(' + (-4 + 4 * p).toFixed(1) + ')');
        var rays2 = node('.mf-d01-sharing-rays'); if (rays2) rays2.style.opacity = clamp((p - .25) / .45).toFixed(3);
      } else if (story === 'd01-poem-seasons') {
        var verse = sc.poemVoice ? poemIndex(sc, raw) : Math.min(9, Math.floor(raw * 10));
        var activeSeason = verse < 2 ? 0 : verse < 5 ? 1 : verse < 8 ? 2 : 3;
        $$('.mf-d01-season-card', root).forEach(function (n, i) {
          n.style.filter = i === activeSeason ? 'drop-shadow(0 4px 8px rgba(175,124,37,.48))' : '';
          n.setAttribute('transform', i === activeSeason ? 'translate(0 -2)' : '');
        });
        var leafA = node('.mf-d01-poem-leaf.leaf-one'), leafB = node('.mf-d01-poem-leaf.leaf-two');
        if (leafA) { var q1 = clamp((p - .08) / .3); leafA.setAttribute('transform', 'translate(' + (90 + 35 * q1).toFixed(1) + ' ' + (54 + 76 * q1).toFixed(1) + ') rotate(' + (30 + 250 * q1).toFixed(1) + ')'); }
        if (leafB) { var q2 = clamp((p - .15) / .34); leafB.setAttribute('transform', 'translate(' + (116 + 22 * q2).toFixed(1) + ' ' + (62 + 69 * q2).toFixed(1) + ') rotate(' + (-20 - 220 * q2).toFixed(1) + ')'); }
        reveal('.mf-d01-poem-snow', verse >= 3 ? clamp((p - .28) / .14) : 0);
        var sprout = node('.mf-d01-poem-sprout'); if (sprout) { sprout.style.transformBox = 'fill-box'; sprout.style.transformOrigin = 'center bottom'; sprout.style.transform = 'scaleY(' + (.18 + .82 * clamp((p - .52) / .28)).toFixed(3) + ')'; }
        reveal('.mf-d01-poem-blossom', verse >= 7 ? clamp((p - .69) / .2) : 0);
        follow('mf-d01-swallow-path', 'mf-d01-poem-swallow', verse >= 8 ? clamp((p - .76) / .22) : 0, false, { bob: 1.5, roll: 3 });
      } else if (story === 'd01-autumn-winter') {
        follow('mf-d01-autumn-leaf-path', 'mf-d01-autumn-leaf-token', clamp(p * 1.4), false, { bob: 1.2, roll: 22, orient: true, angleOffset: 90 });
        reveal('.mf-d01-winter-snow', clamp((p - .38) / .28));
        var farmer = node('.mf-d01-winter-farmer'); if (farmer) farmer.setAttribute('transform', 'translate(' + (-12 + 12 * clamp((p - .45) / .4)).toFixed(1) + ' 0)');
        var river = node('.mf-d01-winter-scene'); if (river) river.style.opacity = (.72 + .28 * p).toFixed(3);
      } else if (story === 'd01-spring-homecoming') {
        var stream = node('.mf-d01-spring-stream'); if (stream && stream.getTotalLength) { var sl = stream.getTotalLength(); stream.style.strokeDasharray = sl.toFixed(1); stream.style.strokeDashoffset = (sl * (1 - p)).toFixed(1); }
        var bloom = node('.mf-d01-spring-tree'); if (bloom) bloom.style.filter = 'brightness(' + (.86 + .24 * p).toFixed(2) + ')';
        follow('mf-d01-spring-bird-path', 'mf-d01-spring-swallow', clamp((p - .2) / .75), false, { bob: 1.5, roll: 4 });
        reveal('.mf-d01-spring-nest', clamp((p - .72) / .2));
      } else if (story === 'd01-flower-smile') {
        var bud = node('.mf-d01-bud-head'), open = node('.mf-d01-open-flower'), q3 = clamp((p - .18) / .6);
        if (bud) bud.style.opacity = (1 - q3).toFixed(3);
        if (open) { open.setAttribute('transform', 'translate(382 52) scale(' + (.08 + .92 * q3).toFixed(3) + ')'); open.style.opacity = q3.toFixed(3); }
        var smile = node('.mf-d01-smile'); if (smile) smile.style.opacity = clamp((p - .48) / .25).toFixed(3);
        follow('mf-d01-flower-butterfly-path', 'mf-d01-flower-butterfly', clamp((p - .3) / .65), false, { bob: 1.6, roll: 3.2, orient: true, angleOffset: 90, phase: .28, cycles: 1.45 });
      } else if (story === 'd01-falling-leaves') {
        follow('mf-d01-leaf-route', 'mf-d01-falling-leaf.leaf-a', p, false, { bob: 1.2, roll: 26, orient: true, angleOffset: 90 });
        follow('mf-d01-leaf-route', 'mf-d01-falling-leaf.leaf-b', clamp(p - .22), false, { bob: 1.3, roll: -22, orient: true, angleOffset: 90 });
        follow('mf-d01-leaf-route', 'mf-d01-falling-leaf.leaf-c', clamp(p - .42), false, { bob: 1, roll: 30, orient: true, angleOffset: 90 });
      }
    }
    function updateLessonStoryboard(sc, tl) {
      if (!D || ['d02', 'd03', 'd04', 'd05', 'd06', 'd08'].indexOf(D.id) < 0 || !sc || !sc.fig || sc.fig.t !== 'storyboard') return;
      var root = $('.mf-lesson-storyboard', panel);
      if (!root) return;
      var raw = reduced() ? 1 : sceneProgress(tl, t), progress = eio(raw);
      $$('.mf-ls-mover[data-mf-path]', root).forEach(function (token) {
        var pathClass = token.getAttribute('data-mf-path'), route = pathClass && $('.' + pathClass, root);
        if (!route || !route.getTotalLength || !route.getPointAtLength) return;
        var length = route._mfLessonLength || route.getTotalLength();
        if (!length) return;
        route._mfLessonLength = length;
        var start = Number(token.getAttribute('data-mf-start')) || 0;
        var end = Number(token.getAttribute('data-mf-end')) || 1;
        var local = clamp((progress - start) / Math.max(.001, end - start));
        route.style.strokeDasharray = length.toFixed(1);
        route.style.strokeDashoffset = (length * (1 - local)).toFixed(1);
        var point = route.getPointAtLength(Math.max(.01, length * local));
        var scale = token.getAttribute('data-mf-grow') === '1' ? .48 + .58 * local : 1, spin = Number(token.getAttribute('data-mf-spin')) || 0;
        var transform = 'translate(' + point.x.toFixed(1) + ' ' + point.y.toFixed(1) + ') scale(' + scale.toFixed(3) + ')';
        if (spin) transform += ' rotate(' + (spin * local).toFixed(1) + ')';
        token.setAttribute('transform', transform);
        token.style.opacity = local > 0 ? clamp(.12 + local * 1.5).toFixed(3) : '0';
      });
      $$('.mf-ls-reveal[data-mf-reveal]', root).forEach(function (group) {
        var range = (group.getAttribute('data-mf-reveal') || '0,1').split(','), start = Number(range[0]) || 0, end = Number(range[1]) || 1;
        var local = clamp((progress - start) / Math.max(.001, end - start));
        group.style.opacity = local.toFixed(3);
        group.style.transformBox = 'fill-box';
        group.style.transformOrigin = 'center';
        group.style.transform = 'translateY(' + ((1 - local) * 5).toFixed(1) + 'px) scale(' + (.84 + .16 * local).toFixed(3) + ')';
      });
    }
    /* مسیر دوربینِ خودِ تصویر هم از موضوع درس می‌آید؛ به‌جای یک زومِ یکسان برای همهٔ فصل‌ها. */
    var artCameraMotion = {
      explore: { zoom: .105, panX: 3.2, panY: -1.2, swayX: .42, swayY: .32, origin: '54% 52%', phase: .12, cycles: 1.15 },
      growth: { zoom: .155, panX: -1.4, panY: -2.2, swayX: .38, swayY: .3, origin: '43% 68%', phase: .18, cycles: 1.2 },
      lake: { zoom: .075, panX: 3.5, panY: .35, swayX: .58, swayY: .22, origin: '56% 58%', phase: .27, cycles: 1.35 },
      listen: { zoom: .07, panX: 1.2, panY: -.55, swayX: .3, swayY: .42, origin: '50% 46%', phase: .3, cycles: 1.45 },
      seasons: { zoom: .12, panX: -3.1, panY: 1.35, swayX: .62, swayY: .38, origin: '54% 54%', phase: .34, cycles: 1.2 },
      hospital: { zoom: .115, panX: 1.8, panY: -.55, swayX: .24, swayY: .2, origin: '54% 50%', phase: .1, cycles: 1.05 },
      study: { zoom: .105, panX: -1.8, panY: -1.1, swayX: .32, swayY: .34, origin: '47% 49%', phase: .22, cycles: 1.12 },
      wisdom: { zoom: .1, panX: .45, panY: -1.65, swayX: .27, swayY: .48, origin: '50% 46%', phase: .32, cycles: 1.15 },
      mentor: { zoom: .09, panX: -1.6, panY: -.45, swayX: .34, swayY: .36, origin: '49% 52%', phase: .16, cycles: 1.1 },
      garden: { zoom: .105, panX: -1.8, panY: -1, swayX: .48, swayY: .5, origin: '50% 60%', phase: .11, cycles: 1.22 },
      butterfly: { zoom: .09, panX: 2.5, panY: -.4, swayX: .88, swayY: .48, origin: '55% 50%', phase: .36, cycles: 1.42 },
      walnut: { zoom: .13, panX: .65, panY: 2.1, swayX: .34, swayY: .62, origin: '51% 68%', phase: .2, cycles: 1.28 },
      firefly: { zoom: .115, panX: 1.8, panY: -1.45, swayX: .68, swayY: .58, origin: '53% 46%', phase: .39, cycles: 1.5 },
      gourd: { zoom: .145, panX: -1.25, panY: -1.8, swayX: .38, swayY: .28, origin: '47% 67%', phase: .13, cycles: 1.16 },
      ping: { zoom: .095, panX: 2, panY: -.25, swayX: .56, swayY: .36, origin: '55% 55%', phase: .36, cycles: 1.08 },
      clue: { zoom: .1, panX: 1.35, panY: -.75, swayX: .32, swayY: .3, origin: '53% 52%', phase: .25, cycles: 1.3 },
      anthem: { zoom: .065, panX: .2, panY: -1.35, swayX: .52, swayY: .28, origin: '50% 45%', phase: .2, cycles: 1.2 },
      language: { zoom: .08, panX: -2.1, panY: -.35, swayX: .36, swayY: .24, origin: '47% 50%', phase: .08, cycles: 1.08 },
      calligraphy: { zoom: .12, panX: -1.05, panY: -1.5, swayX: .28, swayY: .22, origin: '50% 43%', phase: .28, cycles: 1.3 },
      poem: { zoom: .075, panX: 1.8, panY: -1.25, swayX: .48, swayY: .46, origin: '50% 47%', phase: .41, cycles: 1.22 },
      pass: { zoom: .13, panX: 2.55, panY: -1.2, swayX: .52, swayY: .32, origin: '56% 55%', phase: .19, cycles: 1.18 },
      stones: { zoom: .12, panX: -1.4, panY: -1.75, swayX: .28, swayY: .24, origin: '48% 65%', phase: .37, cycles: 1.12 },
      encircle: { zoom: .09, panX: .2, panY: .1, swayX: .62, swayY: .42, origin: '50% 52%', phase: .1, cycles: 1.08 },
      heroes: { zoom: .095, panX: 1.65, panY: -1.2, swayX: .52, swayY: .3, origin: '55% 47%', phase: .33, cycles: 1.2 },
      kindness: { zoom: .09, panX: -1.55, panY: .38, swayX: .44, swayY: .36, origin: '48% 55%', phase: .17, cycles: 1.25 },
      home: { zoom: .075, panX: 1.05, panY: -1, swayX: .32, swayY: .28, origin: '54% 50%', phase: .23, cycles: 1.08 },
      word: { zoom: .075, panX: -1, panY: -1.25, swayX: .32, swayY: .28, origin: '48% 49%', phase: .29, cycles: 1.2 },
      coast: { zoom: .065, panX: 3.1, panY: .42, swayX: .68, swayY: .28, origin: '55% 56%', phase: .22, cycles: 1.4 },
      'd09-walk': { zoom: .1, panX: 3.4, panY: -.45, swayX: .38, swayY: .22, origin: '52% 56%', phase: .2, cycles: 1.35 },
      'd09-shelf': { zoom: .12, panX: -1.8, panY: -1.4, swayX: .28, swayY: .24, origin: '47% 46%', phase: .31, cycles: 1.12 },
      'd09-reveal': { zoom: .14, panX: .2, panY: -.6, swayX: .36, swayY: .34, origin: '50% 48%', phase: .12, cycles: 1.3 },
      'd09-evidence': { zoom: .115, panX: 1.4, panY: -.65, swayX: .28, swayY: .22, origin: '53% 51%', phase: .27, cycles: 1.16 },
      'd09-expand': { zoom: .035, panX: -.6, panY: .45, swayX: .25, swayY: .22, origin: '50% 52%', phase: .18, cycles: 1.05 },
      'd09-flight': { zoom: .08, panX: 3.2, panY: -1.15, swayX: .7, swayY: .42, origin: '56% 47%', phase: .24, cycles: 1.35 },
      'd09-dawn': { zoom: .055, panX: .5, panY: -1.7, swayX: .3, swayY: .25, origin: '52% 44%', phase: .32, cycles: 1.15 },
      'd09-chorus': { zoom: .065, panX: 1.1, panY: -.6, swayX: .42, swayY: .35, origin: '50% 50%', phase: .15, cycles: 1.12 },
      'd10-observe': { zoom: .1, panX: 2.4, panY: -1.1, swayX: .55, swayY: .3, origin: '52% 48%', phase: .14, cycles: 1.2 },
      'd10-studio': { zoom: .12, panX: -1.6, panY: -.55, swayX: .32, swayY: .25, origin: '50% 53%', phase: .21, cycles: 1.12 },
      'd10-deer': { zoom: .105, panX: 2.6, panY: .3, swayX: .72, swayY: .35, origin: '54% 55%', phase: .31, cycles: 1.34 },
      'd10-legacy': { zoom: .09, panX: .5, panY: -1, swayX: .4, swayY: .3, origin: '50% 48%', phase: .12, cycles: 1.16 },
      'd10-evidence': { zoom: .09, panX: 1.3, panY: -.5, swayX: .3, swayY: .26, origin: '52% 51%', phase: .27, cycles: 1.18 },
      'd10-clues': { zoom: .08, panX: -1.1, panY: -.4, swayX: .34, swayY: .24, origin: '48% 51%', phase: .25, cycles: 1.22 },
      'd10-words': { zoom: .075, panX: 1.7, panY: -.3, swayX: .32, swayY: .25, origin: '53% 51%', phase: .18, cycles: 1.12 },
      'd10-stage': { zoom: .085, panX: 1.1, panY: -.6, swayX: .38, swayY: .28, origin: '52% 50%', phase: .29, cycles: 1.18 },
      default: { zoom: .095, panX: 2.2, panY: -1, swayX: .32, swayY: .3, origin: '50% 50%', phase: .2, cycles: 1.1 }
    };
    var artTokenMotion = {
      explore: { bob: .35, roll: 1, phase: .12, cycles: 1.2 },
      growth: { bob: .8, roll: 3, orient: true, angleOffset: 90, phase: .18, cycles: 1.3 },
      lake: { bob: .4, roll: 1.2, orient: true, angleOffset: 90, phase: .27, cycles: 1.4 },
      seasons: { bob: .8, roll: 8, orient: true, angleOffset: 90, phase: .34, cycles: 1.25 },
      hospital: { bob: .25, roll: .8, phase: .1, cycles: 1.1 },
      study: { bob: .3, roll: .7, phase: .22, cycles: 1.15 },
      wisdom: { bob: .5, roll: 2, phase: .32, cycles: 1.25 },
      mentor: { bob: .45, roll: 1.7, phase: .16, cycles: 1.2 },
      listen: { bob: .7, roll: 1.3, phase: .3, cycles: 1.5 },
      garden: { bob: .4, roll: 1.2, phase: .11, cycles: 1.25 },
      butterfly: { bob: 1.05, roll: 2.7, orient: true, angleOffset: 90, phase: .36, cycles: 1.5 },
      walnut: { bob: .55, roll: 7, phase: .2, cycles: 1.35 },
      firefly: { bob: 1.35, roll: 3.5, phase: .39, cycles: 1.6 },
      gourd: { bob: .25, roll: 1.8, phase: .13, cycles: 1.2 },
      ping: { bob: .18, roll: .6, phase: .36, cycles: 1.1 },
      clue: { bob: .38, roll: 1.3, phase: .25, cycles: 1.35 },
      anthem: { bob: .3, roll: 1, phase: .2, cycles: 1.3 },
      language: { bob: .22, roll: .6, phase: .08, cycles: 1.1 },
      calligraphy: { bob: .35, roll: 2.6, phase: .28, cycles: 1.35 },
      poem: { bob: .4, roll: 2.2, phase: .41, cycles: 1.25 },
      pass: { bob: .32, roll: 1.4, phase: .19, cycles: 1.2 },
      stones: { bob: .2, roll: 2.8, phase: .37, cycles: 1.15 },
      encircle: { bob: .3, roll: 1, phase: .1, cycles: 1.1 },
      heroes: { bob: .45, roll: 2, phase: .33, cycles: 1.25 },
      kindness: { bob: .42, roll: 1.5, phase: .17, cycles: 1.3 },
      home: { bob: .22, roll: .8, phase: .23, cycles: 1.1 },
      word: { bob: .3, roll: 1.4, phase: .29, cycles: 1.25 },
      coast: { bob: .72, roll: .9, phase: .22, cycles: 1.45 },
      'd09-walk': { bob: .42, roll: .7, phase: .2, cycles: 1.4 },
      'd09-shelf': { bob: .32, roll: 1.2, phase: .31, cycles: 1.15 },
      'd09-reveal': { bob: .5, roll: 2.2, phase: .12, cycles: 1.35 },
      'd09-evidence': { bob: .3, roll: 1.1, phase: .27, cycles: 1.2 },
      'd09-expand': { bob: .22, roll: .7, phase: .18, cycles: 1.1 },
      'd09-flight': { bob: .9, roll: 1.6, orient: true, angleOffset: 0, phase: .24, cycles: 1.4 },
      'd09-dawn': { bob: .18, phase: .32, cycles: 1.2 },
      'd09-chorus': { bob: .24, phase: .15, cycles: 1.15 },
      'd10-observe': { bob: .32, roll: 1.6, phase: .14, cycles: 1.25 },
      'd10-studio': { bob: .24, roll: 2, phase: .21, cycles: 1.14 },
      'd10-deer': { bob: .78, roll: 2.2, orient: true, angleOffset: 0, phase: .31, cycles: 1.34 },
      'd10-legacy': { bob: .35, roll: 1.8, phase: .12, cycles: 1.2 },
      'd10-evidence': { bob: .24, roll: 1.1, phase: .27, cycles: 1.2 },
      'd10-clues': { bob: .3, roll: .8, phase: .25, cycles: 1.22 },
      'd10-words': { bob: .26, roll: 2.2, phase: .18, cycles: 1.14 },
      'd10-stage': { bob: .42, roll: 1.4, phase: .29, cycles: 1.2 },
      default: { bob: .3, roll: 1, phase: .2, cycles: 1.2 }
    };
    /* حرکت اصلی با پیشرفتِ گفتار پیش می‌رود؛ لرزشِ دوربین و بازتابِ نرم، برای هر صحنه فازِ جدا دارند و با مکث/کاهش حرکت ثابت می‌مانند. */
    function updateStoryMotion(sc, tl) {
      if (!sc) return;
      var progress = reduced() ? 1 : eio(sceneProgress(tl, t)), art = $('.mf-story-art', panel), hero = $('.mf-lesson-hero', panel), lowMotion = reduced();
      var sourceArt = storyArt(sc), motion = art ? art.getAttribute('data-motion') || '' : (sourceArt && sourceArt.motion || '');
      var camera = artCameraMotion[motion] || artCameraMotion.default;
      var frame = art || hero;
      if (!frame) return;
      if (!playing && art) { frame.style.animation = 'none'; frame.style.opacity = '1'; }
      frame.style.setProperty('--mf-art-progress', progress.toFixed(4));
      if (D && D.id === 'd09') updateD09ArtMotion(art, sc, progress);
      var p = clamp(progress), seed = sceneMotionSeed(sc), phase = camera.phase + seed, phaseRad = phase * Math.PI * 2;
      var artKind = art ? art.getAttribute('data-kind') : (sourceArt && sourceArt.kind || '');
      var coolTone = /^(water|lake|coast|listening|hospital)$/.test(artKind);
      var frameGlow = lowMotion ? .16 : .13 + .08 * (.5 + .5 * Math.sin(clock * .16 + phaseRad));
      frame.style.setProperty('--mf-frame-glow-color', coolTone ? '126, 222, 214' : '255, 217, 135');
      frame.style.setProperty('--mf-frame-glow', frameGlow.toFixed(3));
      var envelope = Math.sin(p * Math.PI), wave = Math.sin((p * camera.cycles + phase) * Math.PI * 2) * envelope;
      var drift = Math.sin((p * camera.cycles * .53 + phase * .7) * Math.PI * 2) * envelope;
      var img = art ? $('.mf-story-image', art) : $('.mf-hero-img', hero);
      if (img) {
        img.style.animation = 'none';
        var ambientX = lowMotion ? 0 : (Math.sin(clock * .14 + phaseRad) * camera.swayX * .42 + Math.sin(clock * .071 + phaseRad * 1.73) * camera.swayX * .16);
        var ambientY = lowMotion ? 0 : (Math.sin(clock * .11 + phaseRad * .83) * camera.swayY * .46 + Math.sin(clock * .059 + phaseRad * 1.41) * camera.swayY * .2);
        var ambientZoom = lowMotion ? 0 : Math.sin(clock * .095 + phaseRad * .63) * .0018;
        var ambientRoll = lowMotion ? 0 : Math.sin(clock * .081 + phaseRad * 1.17) * .12;
        var scale = 1.035 + camera.zoom * p + .002 * wave + ambientZoom * envelope;
        var x = camera.panX * (p - .5) + camera.swayX * wave + ambientX * envelope;
        var y = camera.panY * (p - .5) + camera.swayY * drift + ambientY * envelope;
        img.style.transformOrigin = camera.origin;
        img.style.transform = 'scale(' + scale.toFixed(4) + ') translate3d(' + x.toFixed(2) + '%, ' + y.toFixed(2) + '%, 0) rotate(' + (ambientRoll * envelope).toFixed(3) + 'deg)';
      }
      var glass = art && $('.mf-art-glass', art);
      if (glass) {
        var lightX = (3.2 * (p - .5) + (lowMotion ? 0 : Math.sin(clock * .12 + phaseRad) * 1.15)).toFixed(2);
        var lightY = (Math.sin((p * camera.cycles + phase) * Math.PI * 2) * .9 + (lowMotion ? 0 : Math.sin(clock * .087 + phaseRad * 1.31) * .45)).toFixed(2);
        var lightAlpha = lowMotion ? .24 : .3 + .035 * Math.sin(clock * .08 + phaseRad);
        glass.style.setProperty('--mf-light-drift-x', lightX + '%');
        glass.style.setProperty('--mf-light-drift-y', lightY + '%');
        glass.style.setProperty('--mf-light-opacity', lightAlpha.toFixed(3));
      }
      var sweep = art ? $('.mf-art-sweep', art) : $('.mf-hero-sweep', hero);
      if (sweep) {
        sweep.style.animation = 'none';
        sweep.style.transform = 'translate3d(' + (-160 + progress * 650).toFixed(1) + '%,0,0) skewX(-18deg)';
        sweep.style.opacity = lowMotion ? '.1' : (.12 + .3 * progress + .035 * Math.sin(clock * .1 + phaseRad)).toFixed(2);
      }
      var mood = art ? $('.mf-art-emotion', art) : $('.mf-art-emotion', hero);
      if (mood) mood.style.filter = 'brightness(' + (.9 + .18 * progress).toFixed(2) + ')';
      if (!art) return;
      var tokenMotion = artTokenMotion[motion] || artTokenMotion.default;
      if (D && D.id === 'd05') {
        followArtPath(art, 'mf-vine-progress', 'mf-vine-fruit', progress, true, tokenMotion);
        followArtPath(art, 'mf-ping-progress', 'mf-ping-token', progress, false, tokenMotion);
        followArtPath(art, 'mf-clue-progress', 'mf-clue-token', progress, false, tokenMotion);
        var halo = $('.mf-ping-halo', art), award = $('.mf-ping-award', art), seed = $('.mf-ping-token', art);
        if (halo) halo.style.opacity = (sc.id === 's08' ? .25 + .75 * progress : (sc.id === 's07' ? .18 + .36 * progress : .12 + .2 * progress)).toFixed(2);
        if (award) award.style.opacity = (sc.id === 's08' ? progress : 0).toFixed(2);
        if (seed && sc.id === 's06') seed.style.opacity = (1 - .55 * progress).toFixed(2);
      } else if (motion) {
        followArtPath(art, 'mf-motion-' + motion + '-progress', 'mf-motion-' + motion + '-token', progress, motion === 'growth', tokenMotion);
      }
      var fallingNut = $('.mf-art-walnut-drop', art);
      if (fallingNut) {
        var drop = clamp((progress - .2) / .44), gravity = drop * drop;
        var bounce = drop > .84 ? Math.sin((drop - .84) / .16 * Math.PI * 2) * 4 * (1 - drop) / .16 : 0;
        var nutWind = Math.sin(progress * Math.PI * 2 + phaseRad) * 3.2 * drop;
        fallingNut.style.animation = 'none';
        fallingNut.style.transform = 'translate3d(' + nutWind.toFixed(1) + 'px,' + (84 * gravity - bounce).toFixed(1) + 'px,0) rotate(' + (260 * gravity).toFixed(1) + 'deg)';
        fallingNut.style.opacity = '1';
      }
      var glow = $('.mf-art-seedlight, .mf-art-listen-glow, .mf-art-sun, .mf-art-stone-glow, .mf-art-home-glow', art);
      if (glow) glow.style.opacity = (.35 + .5 * progress).toFixed(2);
    }
    function artSrc(art) { return art ? BASE + 'img/' + art.file : ''; }
    function sceneMotionSeed(sc) {
      var key = (D && D.id || '') + ':' + (sc && sc.id || ''), hash = 5381;
      for (var i = 0; i < key.length; i++) hash = ((hash << 5) + hash + key.charCodeAt(i)) | 0;
      return (hash >>> 0) / 4294967295;
    }
    function artDelay(sc) {
      var phase = sceneMotionSeed(sc) * 18;
      return (-(((t + phase) % 18) || 0)).toFixed(2) + 's';
    }
    function anchoredStepIndex(count, progress, cues) {
      if (!count || !Array.isArray(cues) || cues.length !== count) return -1;
      var active = 0, previous = -1;
      for (var i = 0; i < cues.length; i++) {
        var cue = Number(cues[i]);
        if (!Number.isFinite(cue) || cue < 0 || cue > 1 || cue < previous) return -1;
        if (progress + .00001 >= cue) active = i;
        previous = cue;
      }
      return active;
    }
    function progressAtCues(progress, cues) {
      var active = anchoredStepIndex(cues && cues.length, progress, cues);
      return active < 0 ? clamp(progress) : clamp((active + .001) / cues.length);
    }
    function boardStepIndex(lines, progress, stepCues) {
      if (!lines || !lines.length) return -1;
      var anchored = anchoredStepIndex(lines.length, progress, stepCues);
      if (anchored >= 0) return anchored;
      var weights = lines.map(function (v) { return Math.max(1, String(v).length); });
      var total = weights.reduce(function (a, b) { return a + b; }, 0), mark = clamp(progress) * total, sum = 0;
      for (var i = 0; i < weights.length; i++) { sum += weights[i]; if (mark < sum) return i; }
      return weights.length - 1;
    }
    function poemVerses(sc) {
      if (!sc || !sc.poemVoice) return [];
      for (var i = 0; i < sc.beats.length; i++) if ('s' in sc.beats[i] && Array.isArray(sc.beats[i].b)) return sc.beats[i].b;
      return [];
    }
    function poemIndex(sc, progress) { return boardStepIndex(poemVerses(sc), progress); }
    function poemCaption(sc, progress) { var verses = poemVerses(sc); return verses.length ? fa(verses[poemIndex(sc, progress)] || '') : ''; }
    function pts(list, k) { return list.map(function (p, i) { return '<li class="' + (i === k ? 'now' : '') + (p[1] ? ' tone-' + p[1] : '') + '">' + p[0] + '</li>'; }).join(''); }

    /* متن هر بخش در ستون راست می‌آید؛ قاب مرکزی فقط روایت تصویری، کتاب و نمودارِ همگام را نشان می‌دهد. */
    function build(sc, tl, k, prg, st, prevK, same) {
      var ul = $('ul', side), sv = $('.mf-sv', side), art = storyArt(sc), artPhase = artDelay(sc);
      var visualProgress = sceneProgress(tl, t), diagramProgress = st.figCues ? progressAtCues(visualProgress, st.figCues) : visualProgress;
      var voiceProgress = k > 0 && t >= tl.ends[k - 1] ? 1 : prg;
      var guidedStep = sc.animateSteps && k > 0 ? boardStepIndex(st.lines.map(function (l) { return l.t; }), visualProgress, st.stepCues) : -1;
      var poemStep = sc.poemVoice && k > 0 ? poemIndex(sc, voiceProgress) : -1;
      hdr.querySelector('.hn').textContent = fa(sc.name);
      hdr.querySelector('.hp').textContent = 'صفحهٔ ' + pageText(sc) + ' کتاب';
      $('.sh', side).textContent = fa(sc.name);
      $('.mf-ref-title', side).textContent = st.view === 'q' ? 'صفحهٔ کتاب' : st.view === 'card' ? (sc.id === D.scenes[0].id ? 'راهنمای فیلم' : 'جمع‌بندی درس') : 'متن مرجع و پاسخ‌ها';
      $('.mf-ref-page', side).textContent = st.view === 'card' ? 'فارسی پنجم · صفحه‌های ' + PG : 'کتاب فارسی پنجم · صفحهٔ ' + pageText(sc);
      side.classList.remove('nopts', 'mf-art-roomy');
      hk.style.visibility = st.view === 'q' ? 'hidden' : 'visible';
      ul.classList.toggle('mf-poem', !!sc.poemVoice);
      ul.classList.toggle('mf-guided-steps', !!sc.animateSteps);
      sv.innerHTML = '';
      var asked = tl.pauses.filter(function (p) { return t >= p.t - .05; }).map(function (p) { return ['🤔 ' + esc(fa(p.q))]; });
      var askedHtml = questionRows(asked);
      if (st.view === 'card' && sc.id === D.scenes[0].id) {
        if (art) {
          panel.innerHTML = '<div class="mf-lesson-hero mf-in" data-kind="' + esc(art.kind) + '" data-motion="' + esc(art.motion || '') + '" data-film="' + esc(D.id) + '" data-scene="' + esc(sc.id) + '" style="--mf-art-delay:' + artPhase + '"><img class="mf-hero-img" src="' + artSrc(art) + '" alt="' + esc(art.caption || 'تصویر آغاز درس') + '"><span class="mf-hero-shade"></span><span class="mf-hero-sweep"></span><div class="mf-hero-copy"><span class="mf-hero-kicker">فیلم فارسی پنجم · آغاز سفر</span><h2>' + esc(D.title) + '</h2><p>جهانی برای دیدن، شنیدن و اندیشیدن</p><span class="mf-hero-pages">📖 صفحه‌های ' + PG + '</span></div><span class="mf-hero-orbit" aria-hidden="true"><i></i><i></i><i></i></span>' + artMood(sc) + '</div>';
        } else {
          panel.innerHTML = '<div class="ol-ly big tone-blue mf-in"><div class="em">🎬</div><div class="bt">' + esc('فیلم حل تمرین ' + LESSON) + '</div><div class="bs">صفحه‌های ' + PG + ' کتاب فارسی پنجم<br>' + esc(D.chapter || '') + '</div></div>';
        }
        var L0 = [['📖 صفحه‌های ' + PG + ' کتاب'], ['🎧 روایت هر بخش با تصویر همراه است'], ['📍 مرجع و نکته‌ها در ستون همین صفحه می‌آید'], ['🤔 در مکث‌ها، خودت پاسخ بده', 'ok']];
        ul.innerHTML = sc.animateSteps && st.lines.length ? refLineHtml(st.lines, sc, k, poemStep, guidedStep) : pts(L0.slice(0, Math.max(1, Math.min(L0.length, k + 1))), Math.min(L0.length - 1, k));
      } else if (st.view === 'card') {
        panel.innerHTML = mediaMarkup(sc, st.fig, diagramProgress, artPhase);
        ul.innerHTML = refLineHtml(st.lines, sc, k, poemStep, guidedStep) + askedHtml;
      } else if (st.view === 'q') {
        var src = imgSrc(sc);
        panel.innerHTML = src ? '<div class="ol-ly mf-in"><div class="ph"><img src="' + src + '" alt="تصویر کتاب، صفحهٔ ' + pageText(sc) + '"><i class="shine"></i></div><div class="ly-cap">صفحهٔ ' + pageText(sc) + ' کتاب</div></div>' : '';
        ul.innerHTML = pts([['📖 صفحهٔ ' + pageText(sc) + ' کتاب را با دقّت بخوان']].concat(asked), asked.length);
      } else {
        if (st.fig && !(same && k > prevK)) delete st.fig._nw;   /* تغییرهای شکل با جملهٔ تازه هماهنگ می‌شوند */
        panel.innerHTML = mediaMarkup(sc, st.fig, diagramProgress, artPhase);
        var refLines = refLineHtml(st.lines, sc, k, poemStep, guidedStep);
        ul.innerHTML = (refLines || pts([['📖 صفحهٔ ' + pageText(sc) + ' کتاب']], -1)) + askedHtml;
      }
      var links = resourceHtml(sc);
      if (links) {
        sv.insertAdjacentHTML('beforeend', links);
        $$('.mf-resource', sv).forEach(function (a) { a.addEventListener('click', function (e) { e.stopPropagation(); }); });
      }
      var zoomThumb = function (e) { e.stopPropagation(); openZoom(); };
      var th = $('.mf-thumb', panel);
      if (th && !th.closest('.mf-story-book')) th.addEventListener('click', zoomThumb);
      $$('.mf-story-book', panel).forEach(function (button) {
        button.addEventListener('click', function (e) {
          e.stopPropagation(); openZoom(button.getAttribute('data-book-image'));
        });
      });
      ul.scrollTop = ul.scrollHeight;
    }
    function openZoom(file) {
      var s = SC[cur], selected = file || (bookImageRefs(s)[0] || {}).file;
      if (!selected) return;
      $('img', zoom).src = BASE + 'img/' + selected + '.jpg'; zoom.hidden = false;
    }
    zoom.addEventListener('click', function () { zoom.hidden = true; });
    var transcriptPanel = $('#olTranscript'), transcriptButton = $('#olTranscriptBtn');
    function setTranscriptOpen(open, restoreFocus) {
      transcriptOpen = !!open;
      transcriptPanel.hidden = !transcriptOpen;
      transcriptButton.setAttribute('aria-expanded', String(transcriptOpen));
      if (transcriptOpen) {
        renderTranscript(SC[cur], TL[cur]);
        paintTranscript(SC[cur], TL[cur]);
        $('#olTranscriptHeading').focus();
      } else if (restoreFocus) transcriptButton.focus();
    }
    transcriptButton.addEventListener('click', function () { setTranscriptOpen(!transcriptOpen, false); });
    $('#olTranscriptClose').addEventListener('click', function () { setTranscriptOpen(false, true); });
    transcriptPanel.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.preventDefault(); setTranscriptOpen(false, true); }
    });
    $('#olTranscriptBody').addEventListener('click', function (e) {
      var button = e.target.closest && e.target.closest('.mf-transcript-item');
      if (!button || !this.contains(button)) return;
      var target = Number(button.getAttribute('data-transcript-time'));
      if (!Number.isFinite(target) || transcriptSceneId !== SC[cur].id) return;
      var wasPlaying = playing;
      lessonPause();
      go(cur, Math.max(0, Math.min(TL[cur].dur - .05, target)));
      if (wasPlaying) lessonPlay();
      else savePos();
    });

    function paint() {
      var sc = SC[cur], tl = TL[cur], captionStep = -1;
      if (sc.bism) {
        introEl.style.display = 'block'; [hdr, panel, side, hk].forEach(function (e) { e.style.visibility = 'hidden'; });
        introDraw(t, tl); lastKey = 'bism';
      } else {
        introEl.style.display = 'none'; [hdr, panel, side, hk].forEach(function (e) { e.style.visibility = 'visible'; });
        var k = curK(t, tl), prg = 0;
        if (k > 0) { var a = tl.cues[k - 1], e2 = tl.ends[k - 1]; prg = clamp((t - a) / Math.max(0.1, e2 - a)); }
        var st = stateAt(sc, k), scenePrg = sceneProgress(tl, t), poemPrg = (t >= tl.ends[k - 1] ? 1 : prg), boardSeq = st.fig && (st.fig.seq || (st.fig.guide && st.fig.guide.seq));
        var diagramPrg = st.figCues ? progressAtCues(scenePrg, st.figCues) : scenePrg;
        var seqStep = boardSeq && boardSeq.length ? Math.floor(diagramPrg * boardSeq.length) : (sc.poemVoice && k > 0 ? poemIndex(sc, poemPrg) : -1);
        captionStep = sc.animateSteps && k > 0 ? boardStepIndex(st.lines.map(function (l) { return l.t; }), scenePrg, st.stepCues) : -1;
        var asked = tl.pauses.filter(function (p) { return t >= p.t - .05; }).length;
        var key = cur + '|' + k + '|' + seqStep + '|' + captionStep + '|' + asked;
        if (key !== lastKey) {
          var lk = lastKey.split('|'), same = lk[0] === String(cur), prevK = +(lk[1] || 0);
          lastKey = key; build(sc, tl, k, prg, st, prevK, same);
        }
        /* حکیم: هنگام گفتن سر تکان می‌دهد و موج صدا دارد؛ سر پرسش‌ها به فکر فرو می‌رود */
        var talk = false, think = !!(waitFor || hold);
        for (var q = 0; q < tl.cues.length; q++) if (t >= tl.cues[q] && t <= tl.ends[q]) talk = playing && !think;
        var m = think ? 'thinking' : talk ? 'happy' : 'wise';
        if (m !== mood && G.Hakim && G.Hakim.renderFace) { mood = m; try { G.Hakim.renderFace(m, hf); } catch (er) {} }
        var tt = clock;
        hf.style.transform = 'translateY(' + (talk ? -Math.abs(Math.sin(tt * 7)) * 5 : Math.sin(tt * 1.6) * 3).toFixed(1) + 'px) rotate(' + (talk ? Math.sin(tt * 5) * 4 : think ? -8 : 0).toFixed(1) + 'deg)';
        wv.forEach(function (b, j) { b.style.transform = 'scaleY(' + (talk ? .25 + .75 * Math.abs(Math.sin(tt * (9 + j * 2.3) + j)) : .18).toFixed(3) + ')'; });
        hk.classList.toggle('talk', talk); hk.classList.toggle('think', think);
      }
      paintTranscript(sc, tl);
      updateStoryMotion(sc, tl);
      updateLessonStoryboard(sc, tl);
      updateD09BoardMotion(sc, tl);
      updateD10BoardMotion(sc, tl);
      updateD01BoardMotion(sc, tl);
      bgUpd(reduced() ? 0 : clock);
      var pz = waitFor || (hold && hold.p);
      if (pz) {
        ov.querySelector('.pq').textContent = fa(pz.q);
        ov.querySelector('.pr1').style.strokeDashoffset = (144.5 * (hold ? hold.left / HOLD : 0)).toFixed(1);
        show(ov, 1, 0);
      } else show(ov, 0);
      var g = tl.start + t, f = 100 * g / TOTAL;
      $('#olBar i').style.width = f.toFixed(2) + '%'; $('#olBar').setAttribute('aria-valuenow', String(Math.round(f)));
      var mm = function (x) { return fa(Math.floor(x / 60) + ':' + ('0' + Math.floor(x % 60)).slice(-2)); };
      $('#olTime').textContent = mm(g) + ' / ' + mm(TOTAL);
      var kk = sc.bism ? 0 : curK(t, tl), poemSubPrg = tl && t >= tl.ends[kk - 1] ? 1 : prg;
      var sub = kk > 0 ? (sc.poemVoice ? poemCaption(sc, poemSubPrg) : (captionStep >= 0 ? fa(st.lines[captionStep].t) : fa(sentence(sc, kk - 1)))) : '';
      if (sub !== lastSub) { $('#olSub').textContent = sub || '…'; lastSub = sub; }
      var lkey = cur + ':' + Object.keys(rec.seen).length;
      if (lkey !== lastList) {
        lastList = lkey;
        $$('.ol-sc', lsc).forEach(function (b, i) { b.classList.toggle('on', i === cur); b.classList.toggle('seen', !!rec.seen[SC[i].id] && i !== cur); if (i === cur) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
      }
    }

    /* گوینده: یک پخش‌کنندهٔ ثابت (برای آیفون)؛ اگر صدا دیر برسد، فیلم با زیرنویس جلو می‌رود و بعد هم‌گام می‌شود */
    function audioUrl(i) { return TL[i].src || (BASE + 'a/' + TL[i].id + '.mp3'); }
    function aud() {
      var u = audioUrl(cur);
      if (VO.__u !== u) { VO.__u = u; voWait = 0; voFree = false; voErrAt = 0; VO.src = u; try { VO.defaultPlaybackRate = RATE; } catch (e) {} }
      return VO;
    }
    VO.addEventListener('error', function () { voErrAt = Date.now(); });
    function playA(a) {
      if (voPend) return; voPend = true;
      var pr; try { a.playbackRate = RATE; pr = a.play(); } catch (e) { voPend = false; }
      if (pr && pr.then) pr.then(function () { voPend = false; }, function (e) { voPend = false; if (e && e.name === 'NotAllowedError' && playing) { lessonPause(); voTap = true; } });
      else voPend = false;
    }
    function setNote(m) {
      if (m === voNote) return; voNote = m; var n = $('#olNote');
      n.textContent = m; n.classList.toggle('on', !!m); n.classList.toggle('tap', m !== '' && voTap);
    }
    function go(i, tt) {
      try { VO.pause(); } catch (e) {}
      cur = Math.max(0, Math.min(N - 1, i)); t = tt || 0; doneP = {}; waitFor = null; hold = null; $('#olWait').classList.remove('on');
      TL[cur].pauses.forEach(function (p, k) { if (p.t < t - .05) doneP[k] = 1; });
      if (cvReady) $('#olCover').hidden = true;
      markStatus.textContent = '';
      studyNoteStatus.textContent = '';
      paintBookmarks(); paintStudyNotes();
      aud(); lastKey = ''; zoom.hidden = true; paint();
    }
    function lessonPlay() {
      playing = true; stage.classList.add('mf-playing'); voTap = false; waitFor = null; hold = null; $('#olWait').classList.remove('on'); $('#olCover').hidden = true;
      var a = aud(); if (a.paused && !voPend) { try { var pr = a.play(); if (pr && pr.catch) pr.catch(function () {}); a.pause(); } catch (e) {} }
      $('#olPlay').textContent = '❚❚ توقف';
    }
    function lessonPause() { var was = playing; playing = false; stage.classList.remove('mf-playing'); try { VO.pause(); } catch (e) {} $('#olPlay').textContent = '▶ پخش'; if (was) savePos(); }
    function tick(now) {
      var dt = Math.min(.1, Math.max(0, (now - last) / 1000)); last = now; if (playing) clock += dt * RATE;
      if (playing) {
        var tl = TL[cur], a = aud(), off = tl.off || 0;
        if (hold) { if (!a.paused) a.pause(); if ((hold.left -= dt * RATE) <= 0) hold = null; }
        else {
          var at = t - off, inA = at >= 0 && at < tl.adur - .05 && !a.ended;
          if (inA) {
            if (a.error) { if (Date.now() - voErrAt > 6000) { voErrAt = Date.now(); try { a.load(); } catch (e) {} } voWait += dt; t += dt * RATE; }
            else {
              if (a.paused) { if (a.readyState >= 1 && Math.abs(a.currentTime - at) > .3) try { a.currentTime = at; } catch (e) {} playA(a); }
              if (!a.paused && a.readyState >= 3 && !a.seeking) {
                if (voFree || Math.abs(a.currentTime - at) > .6) { voFree = false; try { a.currentTime = at; } catch (e) {} }   /* پس از پرش یا دیر رسیدن صدا: صدا به جای فیلم می‌رود */
                else t = a.currentTime + off;
                voWait = 0;
              } else if ((voWait += dt) > 3) { voFree = true; t += dt * RATE; }
            }
          } else { if (!a.paused) a.pause(); t += dt * RATE; }
          for (var k = 0; k < tl.pauses.length; k++) {
            var p = tl.pauses[k];
            if (!doneP[k] && t >= p.t) {
              doneP[k] = 1; t = p.t; try { a.pause(); } catch (e) {}
              if (stopAtQ) { lessonPause(); waitFor = p; $('#olWaitQ').textContent = fa(p.q); $('#olWait').classList.add('on'); }
              else hold = { p: p, left: HOLD };
              break;
            }
          }
          if (playing && !hold && t >= tl.dur) {
            markSeen(cur);
            if (cur < N - 1) go(cur + 1, 0);
            else { t = tl.dur; lessonPause(); savePos(true); }
          }
        }
        if ((posT += dt) > 5) { posT = 0; savePos(); }
        var inA2 = t - off >= 0 && t - off < tl.adur;
        setNote(a.error && inA2 ? '🔇 صدا هنوز نرسیده؛ با زیرنویس ادامه می‌دهیم…' : inA2 && !hold && voWait > .6 ? '⏳ صدا در راه است…' : '');
      } else setNote(voTap ? '🔈 برای شنیدن صدا اینجا را بزن' : '');
      paint();
      G.requestAnimationFrame(tick);
    }
    function seekFrac(f) {
      f = clamp(f); var g = f * TOTAL, i = 0;
      while (i < N - 1 && g >= TL[i].start + TL[i].dur) i++;
      var p = playing; lessonPause(); go(i, Math.max(0, Math.min(TL[i].dur - .05, g - TL[i].start)));
      if (p) lessonPlay(); else savePos();
    }
    function fit() {
      var holder = $('#olHolder'); if (!holder || !holder.parentNode.clientWidth) return;
      var w = holder.parentNode.clientWidth, k = Math.min(w, 1176, (G.innerHeight - 200) * 16 / 9) / W;
      k = Math.max(k, Math.min(w, 1176) / W * .62);
      if (holder.classList.contains('fs')) k = Math.min(G.innerWidth / W, G.innerHeight / H);
      stage.style.transform = 'scale(' + k + ')'; holder.style.width = W * k + 'px'; holder.style.height = H * k + 'px';
    }

    $('#olPlay').onclick = function () {
      if (playing) { lessonPause(); return; }
      if (cur === N - 1 && t >= TL[cur].dur - .05) go(0, 0);
      lessonPlay();
    };
    $('#olGo').onclick = function () { lessonPlay(); };
    $('#olPrev').onclick = function () { var p = playing; go(t > 2 ? cur : cur - 1, 0); if (p) lessonPlay(); };
    $('#olNext').onclick = function () { var p = playing; go(cur + 1, 0); if (p) lessonPlay(); };
    bookmarkButton.addEventListener('click', function () {
      var s = SC[cur]; if (!s || s.card || s.bism) return;
      if (rec.marked[s.id]) {
        delete rec.marked[s.id];
        markStatus.textContent = 'نشان مرور از بخش «' + s.name + '» در همین دستگاه برداشته شد.';
      } else {
        rec.marked[s.id] = 1;
        markStatus.textContent = 'بخش «' + s.name + '» برای مرور در همین دستگاه ذخیره شد.';
      }
      saveStore(store); paintBookmarks();
    });
    reviewButton.addEventListener('click', function () {
      var marked = [];
      SC.forEach(function (s, i) { if (!s.card && !s.bism && rec.marked[s.id]) marked.push(i); });
      if (!marked.length) { paintBookmarks(); return; }
      var target = marked.find(function (i) { return i > cur; });
      if (target == null) target = marked[0];
      var wasPlaying = playing;
      go(target, 0);
      if (wasPlaying) lessonPlay();
      markStatus.textContent = 'برای مرور، بخش «' + SC[target].name + '» باز شد.';
      G.scrollTo({ top: 0, behavior: reduced() ? 'auto' : 'smooth' });
    });
    studyNoteInput.addEventListener('input', function () {
      var s = SC[cur]; if (!s || s.bism) return;
      var value = this.value.slice(0, 1000);
      if (value !== this.value) this.value = value;
      if (value.trim()) rec.notes[s.id] = value;
      else delete rec.notes[s.id];
      studyNoteStatus.textContent = '';
      saveStore(store); paintStudyNoteCount();
    });
    studyNoteClear.addEventListener('click', function () {
      var s = SC[cur]; if (!s || s.bism) return;
      studyNoteInput.value = ''; delete rec.notes[s.id];
      saveStore(store); paintStudyNoteCount();
      studyNoteStatus.textContent = 'یادداشت این بخش پاک شد.';
    });
    $('#olBar').onclick = function (e) { var r = this.getBoundingClientRect(); seekFrac((r.right - e.clientX) / r.width); };   // نوار راست‌به‌چپ پر می‌شود
    $('#olBar').onkeydown = function (e) {
      var g = TL[cur].start + t;
      if (e.key === 'ArrowLeft') { e.preventDefault(); seekFrac((g + 5) / TOTAL); } else if (e.key === 'ArrowRight') { e.preventDefault(); seekFrac((g - 5) / TOTAL); }
    };
    $('#olStop').onclick = function () { stopAtQ = !stopAtQ; this.setAttribute('aria-pressed', String(stopAtQ)); };
    $('#olSubBtn').onclick = function () { var on = this.getAttribute('aria-pressed') !== 'true'; this.setAttribute('aria-pressed', String(on)); $('#olSub').hidden = !on; };
    $('#olFull').onclick = function () {
      var h = $('#olHolder');
      if (doc.fullscreenElement) { doc.exitFullscreen && doc.exitFullscreen(); return; }
      try { var pr = h.requestFullscreen ? h.requestFullscreen() : (h.webkitRequestFullscreen && h.webkitRequestFullscreen()); if (pr && pr.catch) pr.catch(function () {}); } catch (e) {}
    };
    doc.addEventListener('fullscreenchange', function () { var on = doc.fullscreenElement === $('#olHolder'); $('#olHolder').classList.toggle('fs', on); $('#olFull').setAttribute('aria-pressed', String(on)); fit(); });
    /* سرعت پخش: ۰٫۷۵ / ۱ / ۱٫۲۵ (صدا با همان زیر و بمی) */
    try { RATE = parseFloat(G.localStorage.getItem('hakim.farsifilm.rate')) || 1; } catch (e) {}
    if (RATES.indexOf(RATE) < 0) RATE = 1;
    var paintRate = function () { var b = $('#olRate'), r = fa(String(RATE).replace('.', '٫')); b.textContent = (RATE < 1 ? '🐢' : RATE > 1 ? '🐇' : '⏱') + ' سرعت: ' + r + '×'; b.setAttribute('aria-pressed', String(RATE !== 1)); b.setAttribute('aria-label', 'سرعت پخش فیلم: ' + r + ' برابر — برای تغییر بزن'); };
    $('#olRate').onclick = function () { RATE = RATES[(RATES.indexOf(RATE) + 1) % RATES.length]; try { G.localStorage.setItem('hakim.farsifilm.rate', String(RATE)); } catch (e) {} paintRate(); try { VO.playbackRate = RATE; VO.defaultPlaybackRate = RATE; } catch (e) {} };
    paintRate();
    stage.addEventListener('click', function () { $('#olPlay').click(); });
    $('#olNote').addEventListener('click', function () { if (voTap) $('#olPlay').click(); });
    G.addEventListener('resize', fit); fit();
    G.addEventListener('keydown', function (e) {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'Escape' && !zoom.hidden) { zoom.hidden = true; return; }
      var free = e.target === doc.body || e.target === $('#main') || e.target === stage;
      if (!free) return;
      if (e.code === 'Space') { e.preventDefault(); $('#olPlay').click(); }
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); seekFrac((TL[cur].start + t + (e.key === 'ArrowLeft' ? 5 : -5)) / TOTAL); }
      else if (e.code === 'KeyF') { e.preventDefault(); $('#olFull').click(); }
    });

    /* پردهٔ شروع: پخش از اول یا ادامه از جای قبلی */
    var mins = Math.max(1, Math.round(TOTAL / 60));
    $('#olCvSub').textContent = 'صفحه‌های ' + PG + ' کتاب · ' + fa(N) + ' بخش · ' + fa(mins) + ' دقیقه';
    var hm = (G.location.hash || '').match(/^#(s\d+)$/), hi = -1;
    if (hm) SC.forEach(function (s, i) { if (s.id === hm[1]) hi = i; });
    var pos = rec.pos;
    if (hi >= 0) go(hi, 0);
    else if (pos && pos.s >= 0 && pos.s < N && (pos.s > 0 || pos.t > 5)) {
      go(pos.s, Math.min(pos.t || 0, TL[pos.s].dur - .1));
      var cvRes = $('#olCvRes'); cvRes.hidden = false;
      cvRes.innerHTML = '<span>دفعهٔ قبل تا «' + esc(fa(SC[pos.s].name)) + '» دیدی.</span><button type="button" id="olCvAgain">↺ از اول ببین</button>';
      $('#olCvPlay').setAttribute('aria-label', 'ادامهٔ فیلم از «' + fa(SC[pos.s].name) + '»');
      $('#olCvAgain').onclick = function (e) { e.stopPropagation(); go(0, 0); lessonPlay(); };
    } else go(0, 0);
    $('#olCvPlay').onclick = function () { lessonPlay(); };
    cvReady = true;
    initTop();
    G.requestAnimationFrame(function (n) { last = n; tick(n); });
    G.FARSIFILM._debug = {
      go: go, audio: VO, scenes: SC,
      at: function (i, tt) { lessonPause(); go(i, tt); },
      play: lessonPlay, pause: lessonPause,
      state: function () { return { cur: cur, id: SC[cur].id, t: t, playing: playing, waiting: !!waitFor, hold: !!hold, k: SC[cur].bism ? 0 : curK(t, TL[cur]), total: TOTAL }; }
    };
  }

  /* نوار بالا: دکمهٔ پوسته، نشانه و متن جدا (در گوشی فقط نشانه)، راهنما */
  function initTop() {
    var nav = $('.top-nav'), hbtn = $('#helpBtn');
    if (nav && !$('#themeBtn')) {
      var tb = doc.createElement('button'); tb.type = 'button'; tb.id = 'themeBtn';
      nav.insertBefore(tb, hbtn && hbtn.parentNode === nav ? hbtn : null);
      var tpaint = function () {
        var v = themeNow(), th = THEMES.filter(function (x) { return x[0] === v; })[0];
        tb.innerHTML = '<span class="ic" aria-hidden="true">' + th[1] + '</span><span class="tx">پوسته: ' + th[2] + '</span>';
        tb.setAttribute('aria-label', 'پوستهٔ صفحه: ' + th[2] + ' — برای تغییر بزن'); tb.title = 'پوستهٔ صفحه: روشن، کاغذی یا شب';
      };
      tb.onclick = function () {
        var v = themeNow(), i = 0; THEMES.forEach(function (x, k) { if (x[0] === v) i = k; });
        var n = THEMES[(i + 1) % THEMES.length][0];
        try { G.localStorage.setItem(TKEY, n); } catch (e) {}
        applyTheme(n); tpaint();
        try { G.HakimA11y && G.HakimA11y.announce && G.HakimA11y.announce('پوستهٔ ' + THEMES[(i + 1) % THEMES.length][2]); } catch (e) {}
      };
      tpaint();
    }
    $$('.top-nav > a, .top-nav > button').forEach(function (b) {
      if (b.id === 'themeBtn' || b.querySelector('.tx')) return;
      var m = (b.textContent || '').trim().match(/^([^\s\u0621-\u064A\u0660-\u06FFa-zA-Z0-9]+)\s+(.+)$/);
      if (!m) return;
      b.innerHTML = '<span class="ic" aria-hidden="true">' + esc(m[1]) + '</span><span class="tx">' + esc(m[2]) + '</span>';
      if (!b.getAttribute('aria-label')) b.setAttribute('aria-label', m[2]);
    });
    var d = $('#helpDialog');
    if (hbtn && d) hbtn.addEventListener('click', function () { if (d.showModal) d.showModal(); else d.setAttribute('open', ''); });
    var cb = $('#closeHelpBtn'); if (cb && d) cb.addEventListener('click', function () { if (d.close) d.close(); else d.removeAttribute('open'); });
  }

  G.FARSIFILM = { data: function (d) { D = d; }, start: start, _fmt: fmt, _stateAt: stateAt, _figStoryboard: figStoryboard };
})(window);
