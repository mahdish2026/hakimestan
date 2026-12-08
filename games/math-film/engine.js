/*!
 * math-film/engine.js — پخش‌کنندهٔ «فیلم حل تمرین» ریاضی پنجم (حکیمستان)
 *
 * هر فیلم = صحنه‌هایی به ترتیب کتاب؛ هر صحنه یک پرسش کتاب است:
 *   کارت پرسش (برش همان صفحهٔ کتاب) → مکث «فکر کن» (فیلم واقعاً می‌ایستد تا «ادامه» زده شود)
 *   → حل قدم‌به‌قدم روی تخته، هم‌زمان با صدای گوینده، با شکل (جدول صدتایی، نوار ده‌قسمتی، نمودار…) → جواب پررنگ.
 * دادهٔ هر فیلم: games/math-film/<id>/data.js (ساختهٔ tools/math-film/build.py از tools/math-film/<id>.json)
 * پنل معلم: HakimCompanion.reportStage (game_id = math-film-<id>) — ردیاب بازدید: js/hakim-visit.js
 * پیشرفت روی همین دستگاه: localStorage «hakim.mathfilm.v1»
 */
(function (G) {
  'use strict';
  var D = null, GAME_ID = '', KEY = 'hakim.mathfilm.v1';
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
  var ICON = {
    prev: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 5v14l9-7zM17 5h2v14h-2z" fill="currentColor"/></svg>',
    next: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 5v14l-9-7zM5 5h2v14H5z" fill="currentColor"/></svg>',
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>',
    pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z" fill="currentColor"/></svg>',
    fs: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h6v2H6v4H4zM14 4h6v6h-2V6h-4zM4 14h2v4h4v2H4zM18 14h2v6h-6v-2h4z" fill="currentColor"/></svg>'
  };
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
      if (b.f && st.fig) Object.keys(b.f).forEach(function (key) { st.fig[key] = b.f[key]; });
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

  /* ───────── پخش‌کننده ───────── */
  function start(opts) {
    if (!D) return;
    GAME_ID = (opts && opts.gameId) || D.gameId;
    var BASE = 'math-film/' + D.id + '/';
    var store = loadStore(), rec = store[D.id] = store[D.id] || { seen: {}, last: 0 };
    var scenes = D.scenes, TL = {}; D.timeline.forEach(function (t) { TL[t.id] = t; });
    var QS = scenes.filter(function (s) { return !s.card; });
    var t0 = Date.now(), reported = {};
    try { HC() && HC().mount({ gameId: GAME_ID, intro: 'سلام! من حکیمم. هر جا فیلم ایستاد، اول خودت فکر کن و جوابت را در دفترت بنویس؛ بعد «ادامه» را بزن.' }); } catch (e) {}

    var main = $('#main');
    main.innerHTML = '';
    var p0 = D.pages[0], p1 = D.pages[1];
    var wrap = el('div', 'mf-wrap');
    wrap.innerHTML =
      '<section class="mf-player" aria-label="فیلم حل تمرین">' +
      '  <div class="mf-stage">' +
      '    <div class="mf-card" hidden></div>' +
      '    <div class="mf-q" hidden><div class="mf-tag"></div><img class="mf-qimg" alt=""></div>' +
      '    <div class="mf-solve" hidden>' +
      '      <div class="mf-board"><div class="mf-bhead"><img class="mf-thumb" alt="پرسش کتاب" title="بزرگ کردن پرسش کتاب"><span class="mf-btitle"></span></div><ol class="mf-lines" aria-live="polite"></ol></div>' +
      '      <div class="mf-fig"></div>' +
      '    </div>' +
      '    <div class="mf-teacher" aria-label="آموزگار">👨‍🏫 آموزگار: مهدی شریفیان</div>' +
      '    <div class="mf-cap" aria-live="off"></div>' +
      '    <div class="mf-think" hidden role="dialog" aria-label="فکر کن"><div class="mf-think-box"><div class="mf-think-ico" aria-hidden="true">🤔</div><b>فکر کن!</b><p class="mf-think-q"></p><small>اول جوابت را در دفترت بنویس، بعد «ادامه» را بزن.</small><button type="button" class="mf-go">ادامه ▶</button></div></div>' +
      '    <button type="button" class="mf-big" aria-label="پخش فیلم">'+ICON.play+'</button>' +
      '    <div class="mf-zoom" hidden><img alt="پرسش کتاب"><button type="button" aria-label="بستن">✕</button></div>' +
      '  </div>' +
      '  <div class="mf-ctrl">' +
      '    <button type="button" class="mf-prev" aria-label="پرسش قبلی" title="پرسش قبلی">'+ICON.prev+'</button>' +
      '    <button type="button" class="mf-play" aria-label="پخش">'+ICON.play+'</button>' +
      '    <button type="button" class="mf-next" aria-label="پرسش بعدی" title="پرسش بعدی">'+ICON.next+'</button>' +
      '    <div class="mf-prog" role="slider" tabindex="0" aria-label="جای فیلم در این پرسش" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><div class="mf-pbar"></div></div>' +
      '    <span class="mf-time" dir="ltr">۰:۰۰</span>' +
      '    <button type="button" class="mf-rate" title="سرعت گفتار">۱×</button>' +
      '    <button type="button" class="mf-cc" aria-pressed="true" title="زیرنویس">زیرنویس</button>' +
      '    <button type="button" class="mf-fs" aria-label="تمام‌صفحه" title="تمام‌صفحه">'+ICON.fs+'</button>' +
      '  </div>' +
      '</section>' +
      '<aside class="mf-side">' +
      '  <h2>فهرست پرسش‌ها <small>(صفحه‌های ' + fa(p0) + ' تا ' + fa(p1) + ')</small></h2>' +
      '  <div class="mf-meter"><div></div></div><p class="mf-meter-t"></p>' +
      '  <ol class="mf-list"></ol>' +
      '</aside>';
    main.appendChild(wrap);

    var stage = $('.mf-stage', wrap), card = $('.mf-card', wrap), qv = $('.mf-q', wrap), sv = $('.mf-solve', wrap);
    var linesEl = $('.mf-lines', wrap), figEl = $('.mf-fig', wrap), cap = $('.mf-cap', wrap), think = $('.mf-think', wrap);
    var big = $('.mf-big', wrap), playBtn = $('.mf-play', wrap), pbar = $('.mf-pbar', wrap), prog = $('.mf-prog', wrap), timeEl = $('.mf-time', wrap);
    var list = $('.mf-list', wrap), zoom = $('.mf-zoom', wrap);

    var audio = new Audio(); audio.preload = 'auto';
    var cur = -1, playing = false, waiting = false, doneP = {}, lastKey = '', RATE = 1, ccOn = true, endTimer = 0, started = false;

    // فهرست
    scenes.forEach(function (s, i) {
      var li = el('li'), b = el('button', 'mf-li');
      b.type = 'button';
      b.innerHTML = '<span class="mf-li-p">ص ' + fa(s.page) + '</span><span class="mf-li-n">' + esc(fa(s.name)) + '</span><span class="mf-li-ok" aria-hidden="true"></span>';
      b.addEventListener('click', function () { go(i, true); });
      li.appendChild(b); list.appendChild(li);
    });
    function paintList() {
      var n = 0;
      [].forEach.call(list.querySelectorAll('.mf-li'), function (b, i) {
        var s = scenes[i], seen = !!rec.seen[s.id];
        if (seen && !s.card) n++;
        b.classList.toggle('on', i === cur); b.classList.toggle('seen', seen);
        b.setAttribute('aria-current', i === cur ? 'true' : 'false');
        b.querySelector('.mf-li-ok').textContent = seen ? '✓' : '';
      });
      $('.mf-meter > div', wrap).style.width = Math.round(100 * n / QS.length) + '%';
      $('.mf-meter-t', wrap).textContent = fa(n) + ' از ' + fa(QS.length) + ' پرسش دیده شده';
    }

    function markSeen(i) {
      var s = scenes[i]; if (rec.seen[s.id]) return;
      rec.seen[s.id] = 1; saveStore(store); paintList();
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

    function curK(t, tl) { var k = 0; while (k < tl.cues.length && tl.cues[k] <= t + 0.02) k++; return k; }

    function render(force) {
      var sc = scenes[cur], tl = TL[sc.id], t = audio.currentTime || 0;
      var k = curK(t, tl), prg = 0;
      if (k > 0) { var a = tl.cues[k - 1], e = tl.ends[k - 1]; prg = Math.max(0, Math.min(1, (t - a) / Math.max(0.1, e - a))); }
      var st = stateAt(sc, k);
      var seqStep = st.fig && st.fig.seq ? Math.floor(prg * st.fig.seq.length) : -1;
      var key = cur + '|' + k + '|' + seqStep;
      if (key !== lastKey || force) {
        var prevK = +(lastKey.split('|')[1] || 0), sameScene = lastKey.split('|')[0] === String(cur);
        lastKey = key;
        card.hidden = st.view !== 'card'; qv.hidden = st.view !== 'q'; sv.hidden = st.view !== 'solve';
        if (st.view === 'card') {
          card.innerHTML = sc.id === scenes[0].id
            ? '<div class="mf-card-in"><div class="mf-card-k">فیلم حل تمرین — ریاضی پنجم</div><h2>' + esc(D.cardTitle || ('درس «' + D.title + '»')) + '</h2><p>صفحه‌های ' + fa(p0) + ' تا ' + fa(p1) + ' کتاب</p><p class="mf-card-ch">' + esc(D.chapter) + '</p><p class="mf-card-t">آموزگار: مهدی شریفیان</p><p class="mf-card-s">دبستان حکمت، گنبدکاووس — سال تحصیلی ۱۴۰۵–۱۴۰۶</p></div>'
            : '<div class="mf-card-in mf-card-end"><h2>' + esc(fa(sc.name)) + '</h2><ol>' + st.lines.map(function (l) { return '<li>' + fmt(l.t.replace(/^[۱-۳]\)\s*/, '')) + '</li>'; }).join('') + '</ol><p class="mf-card-t">آموزگار: مهدی شریفیان</p></div>';
        }
        if (st.view === 'q' || st.view === 'solve') {
          var tag = 'صفحهٔ ' + fa(sc.page) + ' — ' + esc(fa(sc.name));
          $('.mf-tag', qv).innerHTML = tag; $('.mf-btitle', sv).innerHTML = tag;
          var src = sc.img ? BASE + 'img/' + sc.img + '.jpg' : '';
          var qi = $('.mf-qimg', qv), th = $('.mf-thumb', sv);
          if (src) { if (qi.getAttribute('src') !== src) { qi.src = src; th.src = src; } qi.hidden = th.hidden = false; qi.alt = 'پرسش کتاب: ' + sc.name; }
          else { qi.hidden = th.hidden = true; }
        }
        if (st.view === 'solve') {
          linesEl.innerHTML = st.lines.map(function (l) {
            var fresh = sameScene && l.at > prevK && l.at === k;
            return '<li class="' + (l.ans ? 'ans' : '') + (fresh ? ' fresh' : '') + '">' + (l.ans ? '<span class="mf-chk" aria-hidden="true">✔</span>' : '') + fmt(l.t) + '</li>';
          }).join('');
          linesEl.scrollTop = linesEl.scrollHeight;
          sv.classList.toggle('nofig', !st.fig);
          figEl.innerHTML = figHtml(st.fig, prg);
          figEl.hidden = !st.fig;
        }
        if (st.view === 'q') { figEl.innerHTML = ''; }
        cap.textContent = ccOn && k > 0 ? fa(sentence(sc, k - 1)) : '';
        cap.hidden = !cap.textContent;
      }
      var dur = tl.adur || audio.duration || 1;
      pbar.style.width = Math.min(100, 100 * t / dur) + '%';
      prog.setAttribute('aria-valuenow', String(Math.round(100 * t / dur)));
      timeEl.textContent = fa(mmss(t)) + ' / ' + fa(mmss(dur));
    }
    function sentence(sc, k) { var n = -1; for (var i = 0; i < sc.beats.length; i++) if ('s' in sc.beats[i] && ++n === k) return sc.beats[i].s; return ''; }
    function mmss(t) { t = Math.max(0, Math.floor(t)); return Math.floor(t / 60) + ':' + ('0' + t % 60).slice(-2); }

    function loop() {
      if (cur >= 0 && playing && !waiting) {
        var tl = TL[scenes[cur].id], t = audio.currentTime;
        for (var i = 0; i < tl.pauses.length; i++) {
          var p = tl.pauses[i];
          if (!doneP[cur + ':' + i] && t >= p.t && t < p.t + 1.5) { doneP[cur + ':' + i] = 1; askThink(p); break; }
        }
        render(false);
      }
      G.requestAnimationFrame(loop);
    }

    function askThink(p) {
      waiting = true; audio.pause();
      $('.mf-think-q', think).textContent = fa(p.q);
      think.hidden = false;
      setTimeout(function () { try { $('.mf-go', think).focus({ preventScroll: true }); } catch (e) {} }, 60);
    }
    $('.mf-go', think).addEventListener('click', function () {
      think.hidden = true; waiting = false;
      if (playing) playAudio();
    });

    function playAudio() {
      try { audio.playbackRate = RATE; } catch (e) {}
      var pr = audio.play(); if (pr && pr.catch) pr.catch(function () { setPlaying(false); });
    }
    function setPlaying(on) {
      playing = on;
      playBtn.innerHTML = on ? ICON.pause : ICON.play; playBtn.setAttribute('aria-label', on ? 'توقف' : 'پخش');
      big.hidden = on || waiting;
      if (on && !waiting) playAudio(); else if (!on) audio.pause();
      stage.classList.toggle('paused', !on);
    }

    function go(i, autoplay) {
      clearTimeout(endTimer);
      if (i < 0 || i >= scenes.length) return;
      cur = i; rec.last = i; saveStore(store);
      var tl = TL[scenes[i].id];
      think.hidden = true; waiting = false;
      Object.keys(doneP).forEach(function (k) { if (k.indexOf(i + ':') === 0) delete doneP[k]; });
      audio.src = BASE + 'a/' + tl.id + '.mp3';
      try { audio.currentTime = 0; } catch (e) {}
      lastKey = ''; render(true); paintList();
      var li = list.querySelectorAll('.mf-li')[i]; if (li && li.scrollIntoView && started) try { li.scrollIntoView({ block: 'nearest' }); } catch (e) {}
      if (autoplay) { started = true; setPlaying(true); } else setPlaying(false);
    }

    audio.addEventListener('ended', function () {
      if (cur < 0) return;
      render(true);
      markSeen(cur);
      var tl = TL[scenes[cur].id];
      endTimer = setTimeout(function () {
        if (!playing) return;
        if (cur + 1 < scenes.length) go(cur + 1, true);
        else { setPlaying(false); }
      }, Math.max(300, (tl.dur - tl.adur) * 1000));
    });
    audio.addEventListener('error', function () { cap.hidden = false; cap.textContent = 'صدای این بخش بار نشد؛ اینترنت را بررسی کن و دوباره «پخش» را بزن.'; setPlaying(false); });

    big.addEventListener('click', function () { started = true; setPlaying(true); });
    playBtn.addEventListener('click', function () { started = true; if (waiting) { $('.mf-go', think).click(); return; } setPlaying(!playing); });
    $('.mf-prev', wrap).addEventListener('click', function () { go(Math.max(0, cur - 1), playing || started); });
    $('.mf-next', wrap).addEventListener('click', function () { go(Math.min(scenes.length - 1, cur + 1), playing || started); });
    function seekTo(frac) {
      var tl = TL[scenes[cur].id], t = Math.max(0, Math.min(tl.adur - 0.05, frac * tl.adur));
      // مکث‌هایی که از رویشان رد می‌شویم دوباره نمی‌پرسند؛ مکث‌های جلوتر باز می‌پرسند
      tl.pauses.forEach(function (p, i) { if (p.t < t) doneP[cur + ':' + i] = 1; else delete doneP[cur + ':' + i]; });
      think.hidden = true; waiting = false;
      try { audio.currentTime = t; } catch (e) {}
      render(true); if (playing) playAudio();
    }
    prog.addEventListener('click', function (e) {
      var r = prog.getBoundingClientRect();
      seekTo((r.right - e.clientX) / r.width);   // نوار راست‌به‌چپ پر می‌شود
    });
    prog.addEventListener('keydown', function (e) {
      var tl = TL[scenes[cur].id], f = (audio.currentTime || 0) / tl.adur;
      if (e.key === 'ArrowLeft') { seekTo(f + 5 / tl.adur); e.preventDefault(); }
      if (e.key === 'ArrowRight') { seekTo(f - 5 / tl.adur); e.preventDefault(); }
    });
    var RATES = [1, 0.85, 1.15];
    $('.mf-rate', wrap).addEventListener('click', function () {
      RATE = RATES[(RATES.indexOf(RATE) + 1) % RATES.length];
      this.textContent = fa(String(RATE).replace('.', '٫')) + '×';
      try { audio.playbackRate = RATE; } catch (e) {}
    });
    $('.mf-cc', wrap).addEventListener('click', function () { ccOn = !ccOn; this.setAttribute('aria-pressed', String(ccOn)); lastKey = ''; render(true); });
    $('.mf-fs', wrap).addEventListener('click', function () {
      var pl = $('.mf-player', wrap);
      if (doc.fullscreenElement) doc.exitFullscreen && doc.exitFullscreen();
      else if (pl.requestFullscreen) pl.requestFullscreen().catch(function () {});
      else if (pl.webkitRequestFullscreen) pl.webkitRequestFullscreen();
    });
    function openZoom() { var s = scenes[cur]; if (!s.img) return; $('img', zoom).src = BASE + 'img/' + s.img + '.jpg'; zoom.hidden = false; }
    $('.mf-thumb', wrap).addEventListener('click', openZoom);
    $('.mf-qimg', wrap).addEventListener('click', openZoom);
    zoom.addEventListener('click', function () { zoom.hidden = true; });
    doc.addEventListener('keydown', function (e) {
      if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
      if (e.key === ' ' && !(e.target && e.target.tagName === 'BUTTON')) { e.preventDefault(); playBtn.click(); }
      if (e.key === 'Escape' && !zoom.hidden) zoom.hidden = true;
    });

    paintList();
    var hm = (G.location.hash || '').match(/^#s(\d+)$/);
    var startAt = hm ? Math.min(scenes.length - 1, +hm[1]) : (rec.last > 0 && rec.last < scenes.length ? rec.last : 0);
    go(startAt, false);
    G.requestAnimationFrame(loop);
    G.MATHFILM._debug = { go: go, audio: audio, at: function (i, t) { if (i !== cur) go(i, false); try { audio.currentTime = t; } catch (e) {} render(true); }, state: function () { return { cur: cur, playing: playing, waiting: waiting, k: curK(audio.currentTime || 0, TL[scenes[cur].id]) }; } };
  }

  G.MATHFILM = { data: function (d) { D = d; }, start: start, _fmt: fmt, _stateAt: stateAt };
})(window);
