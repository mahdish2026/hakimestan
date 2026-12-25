/*!
 * math-film/engine.js — پخش‌کنندهٔ «فیلم حل تمرین» ریاضی پنجم (حکیمستان)
 *
 * ظاهر و چیدمان: همان پخش‌کنندهٔ افقی برنامه‌های ریاضی صفحه‌های ۸۶ تا ۹۲ (games/riazi5) — صفحه، riazi5/engine.css را هم بار می‌کند.
 * هر فیلم = صحنه‌هایی به ترتیب کتاب (پس از صحنهٔ «بسم الله و شناسهٔ درس»)؛ هر صحنه یک پرسش کتاب است:
 *   کارت پرسش (برش همان صفحهٔ کتاب) → مکث «فکر کن» (فیلم واقعاً می‌ایستد تا «ادامه» زده شود)
 *   → حل قدم‌به‌قدم روی تخته، هم‌زمان با صدای گوینده، با شکل (جدول صدتایی، نوار ده‌قسمتی، نمودار…) → جواب پررنگ.
 * دادهٔ هر فیلم: games/math-film/<id>/data.js (ساختهٔ tools/math-film/build.py از tools/math-film/<id>.json)
 * پنل معلم: HakimCompanion.reportStage (game_id = math-film-<id>) — ردیاب بازدید: js/hakim-visit.js
 * پیشرفت روی همین دستگاه: localStorage «hakim.mathfilm.v1»
 */
(function (G) {
  'use strict';
  var D = null, GAME_ID = '', KEY = 'hakim.mathfilm.v1';
  var ANIMF = [];   /* پویانمایی‌های صحنه‌ها (games/math-film/<id>/anim.js با جعبه‌ابزار anim-kit.js) */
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
    }
    return '';
  }

  /* ───────── وضعیت هر لحظه از روی جمله‌های گفته‌شده ───────── */
  function stateAt(sc, k) {
    // k = چند جمله شروع شده (۰ = هنوز هیچ)
    var st = { view: sc.card ? 'card' : 'q', fig: sc.fig ? JSON.parse(JSON.stringify(sc.fig)) : null, lines: [], k: k };
    var n = 0;
    for (var i = 0; i < sc.beats.length && n < k; i++) {
      var b = sc.beats[i];
      if (!('s' in b)) continue;
      n++;
      if (b.v === 's') st.view = 'solve';
      if (b.clr) st.lines = [];
      if (st.fig) delete st.fig._nw;
      if (b.f && st.fig) { var sh0 = st.fig.show != null ? st.fig.show : (st.fig.items ? st.fig.items.length : 0); Object.keys(b.f).forEach(function (key) { st.fig[key] = b.f[key]; }); if (b.f.show != null || b.f.items) st.fig._nw = b.f.items ? 0 : sh0; }
      [['b', 0], ['a', 1]].forEach(function (p) {
        var v = b[p[0]]; if (!v) return;
        (Array.isArray(v) ? v : [v]).forEach(function (t) { st.lines.push({ t: t, ans: p[1], at: n }); });
      });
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

  /* ═══════════ پخش‌کننده — همان چیدمان و ظاهر برنامه‌های ریاضی صفحه‌های ۸۶ تا ۹۲ (games/riazi5/engine.js) ═══════════
     پرده‌ٔ شروع (چیپ قرمز، عنوان، دکمهٔ گرد پخش) ← صحنهٔ افقی ۱۲۸۰×۷۲۰ (سرتیتر آبی، تابلوی سفید، ستون کنار، حکیم)
     ← زیرنویس ← دکمه‌ها (پخش، بخش قبل و بعد، نوار کل فیلم) ← «سر هر پرسش صبر کن / زیرنویس / سرعت / تمام‌صفحه» ← فهرست بخش‌ها.
     صحنهٔ اول مثل برنامه‌ها: «بسم الله الرحمن الرحیم» با تلاوت استاد مشاری العفاسی و شناسهٔ درس (بی‌صدا). */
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
  var THEMES = [['light', '☀️', 'روشن'], ['paper', '📜', 'کاغذی'], ['night', '🌙', 'شب']], TKEY = 'hakim.riazi5.theme';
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
  function mathBg(sv, social) {
    var cols = ['#bbdefb', '#c8e6c9', '#fff9c4', '#f8bbd0', '#d1c4e9', '#b2ebf2'], bub = [], sy = [], b = '';
    var SYM = social ? ['✦', '♡', '✿', '◌', '☆', '✧', '❋', '☼', '✦', '♡', '✿', '◌', '☆'] : ['+', '−', '×', '÷', '=', '½', '⅓', '¾', '٪', '۲', '۳', '۵', '۷'];
    for (var i = 0; i < 10; i++) b += '<circle r="' + (40 + (i * 37) % 80) + '" fill="' + cols[i % cols.length] + '" opacity=".33"/>';
    for (var j = 0; j < 16; j++) b += '<text text-anchor="middle" dominant-baseline="central" direction="ltr" font-size="' + (34 + (j * 13) % 30) + '" font-weight="900" font-family="Vazirmatn, Tahoma, sans-serif" fill="' + ['#5c6bc0', '#26a69a', '#ef6c00', '#ec407a', '#7e57c2'][j % 5] + '">' + SYM[j % SYM.length] + '</text>';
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
  /* شکل‌های پهن (نوار، جدول، شمردنی‌ها، شکل‌ها، جدول ۲۰×۱۰) بالای تابلو؛ شکل‌های چهارگوش در ستون کنار */
  function wideFig(f) { if (f && f.t === 'geo') return f.wide != null ? !!f.wide : (f.c || 10) / (f.r || 6) >= 1.6; return !!f && (f.t === 'bar' || f.t === 'tbl' || f.t === 'dots' || f.t === 'shapes' || (f.t === 'grid' && (f.c || 10) / (f.r || 10) >= 1.6)); }

  function start(opts) {
    if (!D) return;
    GAME_ID = (opts && opts.gameId) || D.gameId;
    var BASE = 'math-film/' + D.id + '/'; FIGBASE = BASE;
    var store = loadStore(), rec = store[D.id] = store[D.id] || { seen: {}, last: 0 };
    // The page-13 number-line scene was inserted before s06. Older resume
    // positions were numeric indexes (including the opening card), so migrate once.
    if (D.id === 'yadavari' && D.scenes.some(function (s) { return s.id === 's21'; }) && !rec.axes13PositionV1) {
      if (rec.pos && Number.isInteger(rec.pos.s) && rec.pos.s >= 7) rec.pos.s++;
      if (Number.isInteger(rec.last) && rec.last >= 6) rec.last++;
      rec.axes13PositionV1 = 1;
      saveStore(store);
    }
    rec.seen = rec.seen || {};
    var p0 = D.pages[0], p1 = D.pages[1], PG = fa(p0) + ' تا ' + fa(p1);
    var NAME = D.cardTitle || D.title, LESSON = D.cardTitle ? '«' + D.cardTitle + '»' : 'درس «' + D.title + '»';
    var SUBJECT = D.subject || 'ریاضی پنجم';
    var COURSE = SUBJECT + (D.chapter ? ' · ' + D.chapter : '');
    var FILM_LABEL = D.subject ? 'فیلم آموزش و حل فعالیت‌ها' : 'فیلم حل تمرین';
    var TITLE = NAME + ' — حل تمرین صفحه‌های ' + PG;
    var BISM = { id: 's0', name: 'بسم الله و شناسهٔ درس', page: p0, card: true, bism: true, beats: [] };
    var SC = [BISM].concat(D.scenes), N = SC.length;
    var TLm = {}; D.timeline.forEach(function (x) { TLm[x.id] = x; });
    var B0 = LEAD0 + AFASY.adur + BISM_TAIL;
    TLm.s0 = { id: 's0', src: AFASY.src, off: LEAD0, adur: AFASY.adur, bism: B0, dur: B0 + ID_DUR, cues: [], ends: [], pauses: [] };
    var TL = SC.map(function (s) { return TLm[s.id]; }), TOTAL = 0;
    TL.forEach(function (x) { x.start = TOTAL; TOTAL += x.dur; });
    var QS = D.scenes.filter(function (s) { return !s.card; });
    var ANIMS = {}; ANIMF.forEach(function (f) { try { var o = f(G.MATHFILM_KIT); for (var k in o) ANIMS[k] = o[k]; } catch (e) { if (G.console) G.console.error(e); } });
    var animFor = -1, animDraw = null;
    var t0 = Date.now(), reported = {};
    try { HC() && HC().mount({ gameId: GAME_ID, intro: 'سلام! من حکیمم. هر جا فیلم ایستاد، اول خودت فکر کن و جوابت را در دفترت بنویس؛ بعد «ادامه» را بزن.' }); } catch (e) {}

    var main = $('#main');
    main.innerHTML = '<section class="ol-pane on" id="p-lesson" aria-label="فیلم حل تمرین">' + ((['yadavari','miliard','morakab','morakab27','morakab28','morakab29','olgo30','olgo32','olgo34','morur135','morur137'].indexOf(D.id) !== -1 || /-preview$/.test(D.id)) ? '<div class="ol-sw"><button type="button" id="mfBoardFocus" aria-pressed="false" disabled>🔍 بزرگ‌نمایی تابلو</button></div>' : '') + '<div id="olHolder"><div id="olStage" aria-hidden="true"></div>' +
      '<div class="ol-cover" id="olCover"><span class="cv-n">' + esc(COURSE) + '</span><span class="cv-t">' + esc(TITLE) + '</span>' +
      '<button type="button" class="cv-play" id="olCvPlay" aria-label="پخش فیلم حل تمرین">▶</button><span class="cv-p" id="olCvSub"></span><div class="cv-res" id="olCvRes" hidden></div></div>' +
      '<div class="ol-note" id="olNote" role="status"></div>' +
      '<div class="mf-zoom" id="mfZoom" hidden><img alt="پرسش کتاب"><button type="button" aria-label="بستن">✕</button></div></div>' +
      '<div class="ol-sub" id="olSub" aria-live="off"></div>' +
      '<div class="ol-ctl"><button type="button" class="ol-btn" id="olPlay">▶ پخش</button>' +
      '<button type="button" class="ol-btn ghost" id="olPrev" aria-label="بخش قبل">→</button>' +
      '<button type="button" class="ol-btn ghost" id="olNext" aria-label="بخش بعد">←</button>' +
      '<div class="ol-prog" id="olBar" role="slider" tabindex="0" aria-label="جای پخش فیلم" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i></i></div>' +
      '<span class="ol-time" id="olTime"></span></div>' +
      '<div class="ol-wait" id="olWait" role="status"><span>⏸ وقت فکر کردن! <b id="olWaitQ"></b> جوابت را در دفترت بنویس، بعد ادامه بده.</span><button type="button" class="ol-btn green" id="olGo">ادامه ←</button></div>' +
      '<div class="ol-sw" style="margin-top:8px">' + ((D.id === 'ertebat' || D.id === 'ehsasat') ? '<button type="button" id="mfBookZoom" hidden>🔍 بزرگ کردن پرسش کتاب</button>' : '') + '<button type="button" id="olStop" aria-pressed="true">⏸ سر هر پرسش صبر کن</button><button type="button" id="olSubBtn" aria-pressed="true">💬 زیرنویس</button><button type="button" id="olRate" aria-pressed="false"></button><button type="button" id="olFull" aria-pressed="false">⛶ تمام‌صفحه (برای ضبط فیلم)</button></div>' +
      '<div class="ol-scenes" id="olScenes"></div></section>';

    /* صحنه */
    var stage = $('#olStage'), focusBoard = false; stage.classList.add('stage');
    var bgs = doc.createElementNS(NS, 'svg'); bgs.setAttribute('class', 'bx ol-fx'); bgs.setAttribute('width', W); bgs.setAttribute('height', H); bgs.setAttribute('viewBox', '0 0 ' + W + ' ' + H); bgs.style.left = '0px'; bgs.style.top = '0px'; stage.appendChild(bgs);
    var bgUpd = mathBg(bgs, D.id === 'ertebat' || D.id === 'ehsasat');
    var hdr = box(stage, 'hdr', 0, 0, W, 64, '<span class="hn"></span><span class="hp"></span><span class="hb">' + esc(SUBJECT + ' · ' + FILM_LABEL + ' · ' + NAME) + '</span><span class="ht"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 4-7 8-7s7 2 8 7"/></svg>آموزگار: <b>' + esc(IDINFO.teacher) + '</b></span>');
    var panel = box(stage, 'ol-mp mf-mp', 36, 86, 760, 528);
    var side = box(stage, 'ol-side mf-side', 820, 86, 424, 528, '<div class="sh"></div><div class="mf-sv"></div><ul></ul>');
    var hk = box(stage, 'ol-hk', 836, 486, 392, 118, '<div class="hf"></div><div class="hw"><b>حکیم</b><small class="tn">آموزگار: ' + esc(IDINFO.teacher) + '</small><span class="wv"><i></i><i></i><i></i><i></i><i></i></span></div>');
    var hf = $('.hf', hk), wv = $$('.wv i', hk), mood = '';
    var introEl = el('div', 'scene'); stage.appendChild(introEl);
    var sty = BSM[(((D.style != null ? D.style : p0 - 1) % BSM.length) + BSM.length) % BSM.length];
    var introDraw = introScene(introEl, sty, COURSE, FILM_LABEL + ' ' + LESSON, 'صفحه‌های ' + PG + ' کتاب');
    var ov = box(stage, 'pause', 300, 632, 680, 76, '<svg width="54" height="54" viewBox="0 0 54 54"><circle cx="27" cy="27" r="23" class="pr0"/><circle cx="27" cy="27" r="23" class="pr1"/><text x="27" y="36">؟</text></svg><div><b>فکر کن…</b><span class="pq"></span></div>');
    show(ov, 0);
    var zoom = $('#mfZoom');

    /* فهرست بخش‌ها (زیر فیلم، مثل برنامه‌ها) */
    var lsc = $('#olScenes');
    SC.forEach(function (s, i) {
      var b = el('button', 'ol-sc'); b.type = 'button';
      b.innerHTML = '<b>' + fa(i + 1) + '</b><span>' + esc(fa(s.name)) + '<small>صفحهٔ ' + fa(s.page) + ' کتاب</small></span>';
      b.onclick = function () { go(i, 0); lessonPlay(); G.scrollTo({ top: 0, behavior: reduced() ? 'auto' : 'smooth' }); };
      lsc.appendChild(b);
    });

    var VO = new Audio(); VO.preload = 'auto';
    var cur = 0, t = 0, playing = false, waitFor = null, hold = null, doneP = {}, stopAtQ = true, lastKey = '', lastSub = null, lastList = '';
    var RATES = [0.75, 1, 1.25], RATE = 1, HOLD = 5, posT = 0, cvReady = false, last = 0, clock = 0;
    var voWait = 0, voFree = false, voErrAt = 0, voTap = false, voPend = false, voNote = '';

    function markSeen(i) {
      var s = SC[i]; if (rec.seen[s.id]) return;
      rec.seen[s.id] = 1; saveStore(store);
      var n = QS.filter(function (q) { return rec.seen[q.id]; }).length;
      rec.n = n; rec.total = QS.length; saveStore(store);   // برای کارت فیلم در مدرسهٔ ریاضی
      // گزارش به پنل معلم در نقطه‌های ۲۵٪، ۵۰٪، ۷۵٪ و ۱۰۰٪ دیدن پرسش‌ها
      [0.25, 0.5, 0.75, 1].forEach(function (m) {
        var need = Math.ceil(m * QS.length);
        if (n >= need && !reported[m] && (n === need || m === 1)) {
          reported[m] = 1;
          reportStage({ stage: 'فیلم حل تمرین: ' + D.title + (m < 1 ? ' (' + fa(Math.round(m * 100)) + '٪ دیده شد)' : ''), stageId: 'film', solved: n, total: QS.length, stars: m === 1 ? 3 : Math.round(m * 3), durationSec: (Date.now() - t0) / 1000, startedAt: t0 });
        }
      });
      if (n === QS.length && !rec.done) {
        rec.done = 1; saveStore(store);
        try { HC() && HC().finish('همهٔ پرسش‌های ' + (D.cardTitle ? '«' + D.cardTitle + '»' : 'درس «' + D.title + '»') + ' را با هم حل کردیم. خسته نباشی!'); } catch (e) {}
      }
    }
    function savePos(end) { rec.pos = end ? null : { s: cur, t: Math.round(t * 10) / 10 }; rec.last = Math.max(0, cur - 1); saveStore(store); }

    function curK(tt, tl) { var k = 0; while (k < tl.cues.length && tl.cues[k] <= tt + 0.02) k++; return k; }
    function sentence(sc, k) { var n = -1; for (var i = 0; i < sc.beats.length; i++) if ('s' in sc.beats[i] && ++n === k) return sc.beats[i].s; return ''; }
    function imgSrc(s) { return s.img ? BASE + 'img/' + s.img + '.jpg' : ''; }
    // Art is optional and only comes from the lesson's own local asset directory.
    function storySymbol(mode) {
      // Motion conveys the lesson concept (not just decorative camera movement).
      var shapes = {
        joy: '<circle class="mf-sym-a" cx="52" cy="39" r="19"/><path class="mf-sym-link" d="M52 7v7 M52 64v7 M20 39h7 M77 39h7 M29 16l5 5 M70 57l5 5 M75 16l-5 5 M34 57l-5 5"/>',
        feel: '<circle class="mf-sym-a" cx="52" cy="40" r="28"/><circle class="mf-detail" cx="42" cy="34" r="3"/><circle class="mf-detail" cx="62" cy="34" r="3"/><path class="mf-sym-lock" d="M40 46q12 13 24 0"/>',
        see: '<path class="mf-sym-a" d="M11 40Q52 -3 94 40Q52 83 11 40z"/><circle class="mf-sym-b" cx="52" cy="40" r="13"/><circle class="mf-detail" cx="52" cy="40" r="5"/>',
        hear: '<path class="mf-sym-a" d="M38 56c0 13 20 15 22 2 1-8 12-11 12-25C72 8 34 7 30 30"/><path class="mf-sym-link" d="M39 30c0-13 23-13 23 0 0 9-13 11-13 21 M83 24q12 15 0 30 M90 16q18 23 0 46"/>',
        act: '<path class="mf-sym-a" d="M20 57 58 19l13 13-38 38H20z"/><path class="mf-sym-b" d="M58 19l9-9 13 13-9 9z"/><path class="mf-sym-link" d="M17 69h65"/>',
        think: '<path class="mf-sym-a" d="M22 49C12 45 15 30 26 29 26 17 40 12 48 21 55 10 73 16 74 27 89 28 92 47 79 52H22z"/><circle class="mf-sym-b" cx="28" cy="61" r="6"/><circle class="mf-sym-b" cx="17" cy="70" r="4"/>',
        warning: '<path class="mf-sym-a" d="M52 9 95 70H9z"/><path class="mf-sym-lock" d="M52 29v20 M52 58v1"/>',
        support: '<path class="mf-sym-a" d="M52 63C41 55 25 45 25 31c0-12 16-14 27-2 11-12 27-10 27 2 0 14-16 24-27 32z"/><path class="mf-sym-link" d="M13 61q13-12 24-4 M91 61Q78 49 67 57"/>',
        dialogue: '<path class="mf-sym-a" d="M12 16h31a9 9 0 0 1 9 9v11a9 9 0 0 1-9 9H29l-9 7v-7h-8a9 9 0 0 1-9-9V25a9 9 0 0 1 9-9z"/><path class="mf-sym-b" d="M64 30h29a9 9 0 0 1 9 9v10a9 9 0 0 1-9 9h-6v7l-9-7H64a9 9 0 0 1-9-9V39a9 9 0 0 1 9-9z"/><path class="mf-sym-link" d="M44 56 Q53 64 64 25"/>',
        privacy: '<path class="mf-sym-a" d="M52 7 82 19v21c0 19-13 28-30 34C35 68 22 59 22 40V19z"/><rect x="40" y="33" width="24" height="22" rx="5" class="mf-sym-b"/><path class="mf-sym-lock" d="M45 33v-5a7 7 0 0 1 14 0v5"/>',
        connect: '<circle class="mf-sym-a" cx="52" cy="39" r="12"/><circle class="mf-sym-b" cx="18" cy="18" r="8"/><circle class="mf-sym-b" cx="87" cy="19" r="8"/><circle class="mf-sym-b" cx="20" cy="63" r="8"/><circle class="mf-sym-b" cx="84" cy="62" r="8"/><path class="mf-sym-link" d="M27 23 41 32 M64 32 78 23 M28 58 41 46 M63 46 76 58"/>',
        empathy: '<path class="mf-sym-a" d="M52 67 C38 57 20 45 20 29 C20 13 40 10 52 26 C64 10 84 13 84 29 C84 45 66 57 52 67z"/><path class="mf-sym-link" d="M29 39h14l5-8 7 15 6-7h14"/>',
        gesture: '<path class="mf-sym-a" d="M31 64 23 46c-2-5 4-9 8-5l6 7V20c0-6 8-6 8 0v19-25c0-6 8-6 8 0v25-20c0-6 8-6 8 0v20-13c0-6 8-6 8 0v22c0 13-7 20-19 20H44c-6 0-10-2-13-4z"/><path class="mf-sym-link" d="M17 16l-7-6 M16 28H7 M88 16l7-6 M88 28h9"/>'
      };
      return '<svg class="mf-concept" viewBox="0 0 105 80" aria-hidden="true">' + (shapes[mode] || shapes.connect) + '</svg>';
    }
    function storyArt(sc, small) {
      var art = sc.art;
      if (!art || !/^[a-z0-9-]+$/.test(art.file || '')) return '';
      var focus = /^(see|hear|act|think)$/.test(art.focus || '') ? ' mf-focus-' + art.focus : '';
      return '<div class="mf-story' + (small ? ' mf-story-small' : '') + focus + '">' +
        '<img class="mf-story-backdrop" src="' + BASE + 'art/' + esc(art.file) + '.jpg" alt="">' +
        '<img class="mf-story-img" src="' + BASE + 'art/' + esc(art.file) + '.jpg" alt="">' +
        '<div class="mf-story-glow"></div>' + storySymbol(art.mode) + '<svg class="mf-story-path" viewBox="0 0 300 100" aria-hidden="true">' +
        '<path d="M20 75 C80 8 205 100 280 25"/><circle cx="20" cy="75" r="6"/><circle cx="280" cy="25" r="6"/></svg>' +
        '<span class="mf-story-badge"><i>' + esc(art.icon || '✦') + '</i>' + esc(art.label || 'داستان درس') + '</span>' +
        '<span class="mf-story-spark mf-story-spark-a">✦</span><span class="mf-story-spark mf-story-spark-b">✧</span></div>';
    }
    // Simple safe-action diagrams for cases where a photograph-like story would be misleading.
    function storyVector(sc, small) {
      var v = sc.visual || {}, inner;
      if (v.kind === 'crossing') {
        inner = '<rect x="0" y="0" width="760" height="230" fill="#d8f2e6"/><rect x="0" y="230" width="760" height="260" fill="#667d87"/>' +
          '<path d="M0 270H760M0 450H760" stroke="#e9f5ec" stroke-width="8" stroke-dasharray="24 18"/>' +
          '<path d="M280 250h200 M280 295h200 M280 340h200 M280 385h200 M280 430h200 M280 475h200" stroke="#fff" stroke-width="26" opacity=".85"/>' +
          '<rect x="30" y="120" width="175" height="110" rx="8" fill="#f7dfaf"/><path d="M18 120l99-72 100 72z" fill="#e7a880"/>' +
          '<rect x="632" y="123" width="30" height="107" rx="6" fill="#507264"/><rect x="612" y="48" width="70" height="105" rx="18" fill="#31584e"/>' +
          '<circle cx="647" cy="78" r="14" fill="#758f82"/><circle class="mf-vector-light" cx="647" cy="122" r="14" fill="#8ee0a8"/>' +
          '<g class="mf-vector-walker"><circle cx="380" cy="145" r="19" fill="#f7c296"/><path d="M380 166v45m0-32-20 15m20-15 20 15m-20 17-16 30m16-30 16 30" fill="none" stroke="#166c60" stroke-width="10" stroke-linecap="round"/></g>' +
          '<g transform="translate(50 348)"><rect width="150" height="46" rx="19" fill="#f2ba79"/><path d="M36 0l17-27h58l23 27" fill="#f2ba79"/><circle cx="32" cy="47" r="15" fill="#324b4c"/><circle cx="120" cy="47" r="15" fill="#324b4c"/></g>';
      } else if (v.kind === 'trusted') {
        inner = '<rect width="760" height="490" fill="#dcefe6"/><circle cx="380" cy="230" r="162" fill="#eef8e8"/>' +
          '<path d="M515 245l93-82 94 82v132H515z" fill="#ffdda6"/><path d="M503 245l105-94 105 94" fill="none" stroke="#a75d48" stroke-width="16" stroke-linecap="round"/>' +
          '<rect x="587" y="290" width="42" height="87" rx="5" fill="#7ebca1"/>' +
          '<g transform="translate(143 176)"><circle cx="55" cy="38" r="32" fill="#f6be8a"/><path d="M55 72v90m0-65-49 30m49-30 42-42m-42 107-36 62m36-62 36 62" stroke="#176f61" stroke-width="18" stroke-linecap="round" fill="none"/></g>' +
          '<path class="mf-vector-route" d="M293 302Q382 235 497 289" fill="none" stroke="#248e70" stroke-width="9" stroke-linecap="round" stroke-dasharray="14 13"/>' +
          '<path d="M476 271l29 19-31 13" fill="none" stroke="#248e70" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>' +
          '<g transform="translate(350 77)"><circle cx="38" cy="38" r="37" fill="#fff5df" stroke="#e8af55" stroke-width="5"/><path d="M38 18v26m0 12v1" stroke="#c9784a" stroke-width="7" stroke-linecap="round"/></g>';
      } else return '';
      return '<div class="mf-vector' + (small ? ' mf-vector-small' : '') + '"><svg viewBox="0 0 760 490" preserveAspectRatio="xMidYMid meet" aria-hidden="true">' + inner + '</svg><span class="mf-story-badge">' + esc(v.label || '') + '</span></div>';
    }
    function emotionStrip(k) {
      // Right-to-left order exactly follows the seven faces in the book.
      var faces = [
        ['ترس','۱','M35 44 a5 6 0 1 0 0.01 0','M24 28 L30 24 M40 24 L46 28'],
        ['اخم','۶','M27 49 L43 49','M24 26 L31 30 M39 30 L46 26'],
        ['عصبانیت','۷','M27 50 Q35 43 43 50','M24 25 L31 30 M39 30 L46 25'],
        ['اندوه','۵','M27 51 Q35 43 43 51','M24 29 L31 26 M39 26 L46 29'],
        ['خجالت','۲','M29 48 Q35 52 41 48','M25 27 L31 27 M39 27 L45 27'],
        ['شادی','۳','M26 45 Q35 57 44 45','M25 27 L31 27 M39 27 L45 27'],
        ['تعجب','۴','M35 44 a5 6 0 1 0 0.01 0','M25 25 L31 25 M39 25 L45 25']
      ];
      return '<div class="mf-emotions">' + faces.map(function(f,i) {
        var revealed = i < 4 || k >= 4;
        return '<div class="mf-emotion' + (revealed ? ' on' : '') + '"><svg viewBox="0 0 70 70" aria-hidden="true"><circle cx="35" cy="35" r="31" fill="#ffe6a2" stroke="#d99f2b" stroke-width="2"/><path d="' + f[3] + '" stroke="#614127" stroke-width="2.5" stroke-linecap="round" fill="none"/><circle cx="28" cy="35" r="3" fill="#423124"/><circle cx="42" cy="35" r="3" fill="#423124"/><path d="' + f[2] + '" stroke="#9c5137" stroke-width="3" stroke-linecap="round" fill="none"/></svg><span>' + (revealed ? esc(f[0] + ' ' + f[1]) : '؟') + '</span></div>';
      }).join('') + '</div>';
    }
    function pts(list, k) { return list.map(function (p, i) { return '<li class="' + (i === k ? 'now' : '') + (p[1] ? ' tone-' + p[1] : '') + '">' + p[0] + '</li>'; }).join(''); }

    /* محتوای صحنه — فقط وقتی جملهٔ تازه‌ای شروع شود دوباره ساخته می‌شود */
    function build(sc, tl, k, prg, st, prevK, same) {
      var ul = $('ul', side), sv = $('.mf-sv', side);
      hdr.querySelector('.hn').textContent = fa(sc.name);
      hdr.querySelector('.hp').textContent = 'صفحهٔ ' + fa(sc.page) + ' کتاب';
      $('.sh', side).textContent = fa(sc.name);
      side.classList.remove('nopts');
      var asked = tl.pauses.filter(function (p) { return t >= p.t - .05; }).map(function (p) { return ['🤔 ' + esc(fa(p.q))]; });
      /* صحنهٔ پویانمایی‌دار: تابلو یک SVG زنده است (تصویر رنگی پرسش + حرکت‌ها)؛ کنارش: تصویر کوچک صفحهٔ کتاب و خط‌های راه‌حل */
      var anF = sc.an && ANIMS[sc.an];
      side.classList.toggle('an', !!anF);
      if (anF) {
        if (animFor !== cur) {
          panel.innerHTML = '<svg class="mf-an" xmlns="' + NS + '" viewBox="0 0 760 528" direction="ltr" aria-hidden="true"></svg>';
          animFor = cur; animDraw = null;
          try {
            var sceneArt = '';
            if (typeof sc.art === 'string' && sc.art) sceneArt = BASE + 'img/' + sc.art + '.jpg';
            else if (sc.art && typeof sc.art === 'object' && /^[a-z0-9-]+$/.test(sc.art.file || '')) sceneArt = BASE + 'art/' + sc.art.file + '.jpg';
            else if (sc.img && !sc.card) sceneArt = BASE + 'img/' + sc.img + '.jpg';
            animDraw = anF($('svg', panel), { art: sceneArt, artBook: !sc.art && !!sc.img && !sc.card, base: BASE, scene: sc });   /* صحنهٔ بی‌عکس: تصویر پرسش کتاب جای عکس */
          } catch (e) { if (G.console) G.console.error(e); }
        }
        if (st.view === 'card' && sc.id === D.scenes[0].id) {
          sv.innerHTML = '';
          var L1 = [['📖 صفحه‌های ' + PG + ' کتاب'], ['✏️ همهٔ پرسش‌ها، به ترتیب کتاب'], ['🤔 هر جا فیلم ایستاد، اول خودت فکر کن'], ['📒 جوابت را در دفترت بنویس، بعد «ادامه»', 'ok']];
          ul.innerHTML = pts(L1.slice(0, Math.max(1, Math.min(L1.length, k + 1))), Math.min(L1.length - 1, k));
        } else {
          var s3 = imgSrc(sc);
          sv.innerHTML = s3 ? '<img class="mf-thumb" src="' + s3 + '" alt="پرسش کتاب" title="بزرگ کردن پرسش کتاب">' : '';
          var lines = st.lines.map(function (l, i) { return [fmt(l.t), l.ans ? 'ok' : '']; });
          var list = lines.length ? lines : [['📖 پرسش صفحهٔ ' + fa(sc.page) + ' کتاب']].concat(asked);
          ul.innerHTML = pts(list, list.length - 1);
          fitLines(ul, 20, 15);
        }
        var th2 = $('.mf-thumb', side); if (th2) th2.addEventListener('click', function (e) { e.stopPropagation(); openZoom(); });
        return;
      }
      animFor = -1; animDraw = null;
      if (st.view === 'card' && sc.id === D.scenes[0].id) {
        if (sc.art) panel.innerHTML = '<div class="mf-opening">' + storyArt(sc, false) + '<div class="mf-opening-copy"><div class="mf-opening-kicker">' + (D.id === 'ehsasat' ? 'سفری برای شناخت احساس‌ها' : 'یک سفر برای با هم بودن') + '</div><div class="bt">' + esc(FILM_LABEL + ' ' + LESSON) + '</div><div class="bs">صفحه‌های ' + PG + ' کتاب ' + esc(SUBJECT) + '</div></div></div>';
        else panel.innerHTML = '<div class="ol-ly big tone-blue mf-in"><div class="em">🎬</div><div class="bt">' + esc(FILM_LABEL + ' ' + LESSON) + '</div><div class="bs">صفحه‌های ' + PG + ' کتاب ' + esc(SUBJECT) + '<br>' + esc(D.chapter || '') + '</div></div>';
        sv.innerHTML = '';
        var L0 = [['📖 صفحه‌های ' + PG + ' کتاب'], ['✏️ همهٔ پرسش‌ها، به ترتیب کتاب'], ['🤔 هر جا فیلم ایستاد، اول خودت فکر کن'], ['📒 جوابت را در دفترت بنویس، بعد «ادامه»', 'ok']];
        ul.innerHTML = pts(L0.slice(0, Math.max(1, Math.min(L0.length, k + 1))), Math.min(L0.length - 1, k));
      } else if (st.view === 'card') {
        panel.innerHTML = '<div class="mf-end mf-in"><h3>✅ آنچه با هم یاد گرفتیم</h3><ol>' + st.lines.map(function (l) { return '<li>' + fmt(l.t.replace(/^[۱-۹]\)\s*/, '')) + '</li>'; }).join('') + '</ol></div>';
        sv.innerHTML = '';
        ul.innerHTML = pts([['🎉 همهٔ پرسش‌های صفحه‌های ' + PG + ' را با هم حل کردیم', 'ok'], ['🔁 هر بخشی را خواستی، از فهرست زیر فیلم دوباره ببین'], ['👨‍🏫 آموزگار: ' + esc(IDINFO.teacher)]], k > 0 ? 0 : -1);
        fitLines($('.mf-end ol', panel), 25, 18);
      } else if (st.view === 'q') {
        var src = imgSrc(sc);
        var picture = sc.visual ? storyVector(sc, false) : (sc.art && !sc.artAfterOnly ? storyArt(sc, false) : '');
        panel.innerHTML = picture || (src ? '<div class="ol-ly mf-in"><div class="ph"><img src="' + src + '" alt=""><i class="shine"></i></div><div class="ly-cap">صفحهٔ ' + fa(sc.page) + ' کتاب</div></div>' : '');
        sv.innerHTML = picture && src ? '<img class="mf-thumb" src="' + src + '" alt="پرسش کتاب" title="بزرگ کردن پرسش کتاب">' : '';
        ul.innerHTML = pts([['📖 پرسش صفحهٔ ' + fa(sc.page) + ' کتاب را با دقّت بخوان']].concat(asked), asked.length);
      } else {
        if (st.fig && !(same && k > prevK)) delete st.fig._nw;   /* تازه‌ها فقط وقتی جملهٔ نو شروع شود آرام پیدا می‌شوند */
        var wide = wideFig(st.fig), fh = st.fig ? figHtml(st.fig, prg) : '';
        var tall = fh && wide && st.fig.tall ? ' tall' : '';
        var story = !fh && sc.emotionStrip ? emotionStrip(k) : (!fh && sc.visual ? storyVector(sc, true) : (!fh && sc.art ? storyArt(sc, true) : ''));
        panel.innerHTML = (fh && wide ? '<div class="mf-band' + tall + '">' + fh + '</div>' : story) + '<ol class="mf-bd' + (fh && wide ? ' under' + tall : story ? ' under-story' : '') + '">' + st.lines.map(function (l) {
          var fresh = same && l.at > prevK && l.at === k;
          return '<li class="' + (l.ans ? 'ans' : '') + (fresh ? ' fresh' : '') + '">' + (l.ans ? '<span class="mf-chk" aria-hidden="true">✔</span>' : '') + fmt(l.t) + '</li>';
        }).join('') + '</ol>';
        if (fh && !wide) { sv.innerHTML = '<div class="mf-sfig">' + fh + '</div>'; side.classList.add('nopts'); }
        else { var s2 = imgSrc(sc); sv.innerHTML = s2 ? '<img class="mf-thumb" src="' + s2 + '" alt="پرسش کتاب" title="بزرگ کردن پرسش کتاب">' : ''; }
        if (sc.card) ul.innerHTML = pts([['🎉 همهٔ پرسش‌های صفحه‌های ' + PG + ' را با هم حل کردیم', 'ok'], ['🔁 هر بخشی را خواستی، از فهرست زیر فیلم دوباره ببین'], ['👨‍🏫 آموزگار: ' + esc(IDINFO.teacher)]], -1);
        else ul.innerHTML = pts(asked.length || sv.innerHTML ? asked : [['📖 صفحهٔ ' + fa(sc.page) + ' کتاب']], asked.length - 1);
        var bd = $('.mf-bd', panel); fitLines(bd, 27, 20); bd.scrollTop = bd.scrollHeight;
      }
      var th = $('.mf-thumb', side); if (th) th.addEventListener('click', function (e) { e.stopPropagation(); openZoom(); });
    }
    /* اگر خط‌ها در تابلو جا نشوند، نوشته کمی ریزتر می‌شود */
    function fitLines(box2, big, small) {
      if (!box2) return; var f = big; box2.style.fontSize = f + 'px';
      while (box2.scrollHeight > box2.clientHeight + 2 && f > small) { f -= 1; box2.style.fontSize = f + 'px'; }
      /* باز هم جا نشد: خط‌های اوّل (که پیش‌تر گفته شده‌اند) کنار می‌روند تا هیچ خطی نیمه‌بریده نماند */
      var li = $$('li', box2), h = 0;
      while (box2.scrollHeight > box2.clientHeight + 2 && h < li.length - 1) li[h++].style.display = 'none';
    }
    function openZoom() { var s = SC[cur]; if (!s.img) return; $('img', zoom).src = imgSrc(s); zoom.hidden = false; if (doc.activeElement === $('#mfBookZoom')) $('button', zoom).focus(); }
    zoom.addEventListener('click', function () { zoom.hidden = true; if (doc.activeElement === $('button', zoom) && $('#mfBookZoom')) $('#mfBookZoom').focus(); });
    if ($('#mfBookZoom')) $('#mfBookZoom').onclick = openZoom;

    function paint() {
      var sc = SC[cur], tl = TL[cur];
      if ($('#mfBookZoom')) $('#mfBookZoom').hidden = !sc.img;
      if (sc.bism) {
        introEl.style.display = 'block'; [hdr, panel, side, hk].forEach(function (e) { e.style.visibility = 'hidden'; });
        introDraw(t, tl); lastKey = 'bism';
      } else {
        introEl.style.display = 'none'; [hdr, panel, side, hk].forEach(function (e) { e.style.visibility = 'visible'; });
        var k = curK(t, tl), prg = 0;
        if (k > 0) { var a = tl.cues[k - 1], e2 = tl.ends[k - 1]; prg = clamp((t - a) / Math.max(0.1, e2 - a)); }
        var st = stateAt(sc, k), seqStep = st.fig && st.fig.seq ? Math.floor(prg * st.fig.seq.length) : -1;
        var asked = tl.pauses.filter(function (p) { return t >= p.t - .05; }).length;
        var key = cur + '|' + k + '|' + seqStep + '|' + asked;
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
        if (animDraw && animFor === cur) {
          var P = function (i, f, d) { var a0 = tl.cues[i], e0 = tl.ends[i]; if (a0 == null) return 0; return eio(clamp((t - (a0 + (f || 0) * (e0 - a0))) / (d || .6))); };
          try { animDraw(t, P, { k: k, talk: talk, wait: think, clk: reduced() ? 0 : clock, e0: tl.ends[0] || 0, cues: tl.cues, ends: tl.ends, pauses: tl.pauses }); } catch (er2) { animDraw = null; if (G.console) G.console.error(er2); }
        }
      }
      stage.classList.toggle('mf-motion-paused', !playing || !!waitFor || !!hold);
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
      var kk = sc.bism ? 0 : curK(t, tl), sub = kk > 0 ? fa(sentence(sc, kk - 1)) : '';
      // Optional short subtitle cues are independent of the animation beat clock.
      // Existing films without these cues retain their original sentence display.
      if (!sc.bism && tl.subtitles && tl.subtitles.length) {
        sub = '';
        for (var si = 0; si < tl.subtitles.length && tl.subtitles[si].t <= t + .02; si++) sub = fa(tl.subtitles[si].s);
      }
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
      aud(); lastKey = ''; zoom.hidden = true; paint(); if ($('#mfBoardFocus')) fit();
    }
    function lessonPlay() {
      playing = true; voTap = false; waitFor = null; hold = null; $('#olWait').classList.remove('on'); $('#olCover').hidden = true;
      var a = aud(); if (a.paused && !voPend) { try { var pr = a.play(); if (pr && pr.catch) pr.catch(function () {}); a.pause(); } catch (e) {} }
      $('#olPlay').textContent = '❚❚ توقف';
    }
    function lessonPause() { var was = playing; playing = false; try { VO.pause(); } catch (e) {} $('#olPlay').textContent = '▶ پخش'; if (was) savePos(); }
    function tick(now) {
      var dt = Math.min(.1, Math.max(0, (now - last) / 1000)); last = now; if (playing) clock += dt;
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
      var fs = holder.classList.contains('fs'), canFocus = !!(SC[cur] && !SC[cur].card && SC[cur].an && ANIMS[SC[cur].an]);
      var focus = focusBoard && canFocus && !fs;
      var focusButton = $('#mfBoardFocus');
      if (focusButton) { focusButton.disabled = !canFocus || fs; focusButton.title = 'در حالت بزرگ‌نمایی، حاشیهٔ کنار تابلو پنهان می‌شود؛ پرسش و دکمه‌های پخش زیر فیلم در دسترس‌اند.'; focusButton.setAttribute('aria-pressed', String(focus)); focusButton.textContent = focus ? '↩ نمایش کامل فیلم' : '🔍 بزرگ‌نمایی تابلو'; }
      if (fs) k = Math.min(G.innerWidth / W, G.innerHeight / H);
      if (focus) k = Math.min(w / 760, Math.max(1, G.innerHeight - 200) / 528, 1176 / 760);
      stage.style.transform = (focus ? 'translate(' + (-36 * k) + 'px,' + (-86 * k) + 'px) ' : '') + 'scale(' + k + ')';
      holder.style.width = (focus ? 760 : W) * k + 'px'; holder.style.height = (focus ? 528 : H) * k + 'px';
    }

    $('#olPlay').onclick = function () {
      if (playing) { lessonPause(); return; }
      if (cur === N - 1 && t >= TL[cur].dur - .05) go(0, 0);
      lessonPlay();
    };
    $('#olGo').onclick = function () { lessonPlay(); };
    $('#olPrev').onclick = function () { var p = playing; go(t > 2 ? cur : cur - 1, 0); if (p) lessonPlay(); };
    $('#olNext').onclick = function () { var p = playing; go(cur + 1, 0); if (p) lessonPlay(); };
    $('#olBar').onclick = function (e) { var r = this.getBoundingClientRect(); seekFrac((r.right - e.clientX) / r.width); };   // نوار راست‌به‌چپ پر می‌شود
    $('#olBar').onkeydown = function (e) {
      var g = TL[cur].start + t;
      if (e.key === 'ArrowLeft') { e.preventDefault(); seekFrac((g + 5) / TOTAL); } else if (e.key === 'ArrowRight') { e.preventDefault(); seekFrac((g - 5) / TOTAL); }
    };
    if ($('#mfBoardFocus')) $('#mfBoardFocus').onclick = function () { focusBoard = !focusBoard; fit(); };
    $('#olStop').onclick = function () { stopAtQ = !stopAtQ; this.setAttribute('aria-pressed', String(stopAtQ)); };
    $('#olSubBtn').onclick = function () { var on = this.getAttribute('aria-pressed') !== 'true'; this.setAttribute('aria-pressed', String(on)); $('#olSub').hidden = !on; };
    $('#olFull').onclick = function () {
      var h = $('#olHolder');
      if (doc.fullscreenElement) { doc.exitFullscreen && doc.exitFullscreen(); return; }
      try { var pr = h.requestFullscreen ? h.requestFullscreen() : (h.webkitRequestFullscreen && h.webkitRequestFullscreen()); if (pr && pr.catch) pr.catch(function () {}); } catch (e) {}
    };
    doc.addEventListener('fullscreenchange', function () { var on = doc.fullscreenElement === $('#olHolder'); $('#olHolder').classList.toggle('fs', on); $('#olFull').setAttribute('aria-pressed', String(on)); fit(); });
    /* سرعت پخش: ۰٫۷۵ / ۱ / ۱٫۲۵ (صدا با همان زیر و بمی) */
    try { RATE = parseFloat(G.localStorage.getItem('hakim.mathfilm.rate')) || 1; } catch (e) {}
    if (RATES.indexOf(RATE) < 0) RATE = 1;
    var paintRate = function () { var b = $('#olRate'), r = fa(String(RATE).replace('.', '٫')); b.textContent = (RATE < 1 ? '🐢' : RATE > 1 ? '🐇' : '⏱') + ' سرعت: ' + r + '×'; b.setAttribute('aria-pressed', String(RATE !== 1)); b.setAttribute('aria-label', 'سرعت پخش فیلم: ' + r + ' برابر — برای تغییر بزن'); };
    $('#olRate').onclick = function () { RATE = RATES[(RATES.indexOf(RATE) + 1) % RATES.length]; try { G.localStorage.setItem('hakim.mathfilm.rate', String(RATE)); } catch (e) {} paintRate(); try { VO.playbackRate = RATE; VO.defaultPlaybackRate = RATE; } catch (e) {} };
    paintRate();
    stage.addEventListener('click', function () { $('#olPlay').click(); });
    $('#olNote').addEventListener('click', function () { if (voTap) $('#olPlay').click(); });
    G.addEventListener('resize', fit); fit();
    G.addEventListener('keydown', function (e) {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'Escape' && !zoom.hidden) { zoom.hidden = true; if (doc.activeElement === $('button', zoom) && $('#mfBookZoom')) $('#mfBookZoom').focus(); return; }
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
    G.MATHFILM._debug = {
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

  G.MATHFILM = { data: function (d) { D = d; }, anims: function (f) { ANIMF.push(f); }, start: start, _fmt: fmt, _stateAt: stateAt };
})(window);
