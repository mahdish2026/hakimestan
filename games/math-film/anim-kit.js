/*!
 * math-film/anim-kit.js — جعبه‌ابزار پویانمایی فیلم‌های حل تمرین ریاضی (حکیمستان)
 *
 * هر فیلمِ «پویانمایی‌دار» یک فایل games/math-film/<id>/anim.js دارد که با
 *   MATHFILM.anims(function (K) { return { نام: function (sv, cx) { … return function draw(t, P, x) {…}; } }; });
 * برای هر پرسش یک صحنهٔ SVG ۷۶۰×۵۲۸ (تابلوی سفید فیلم) می‌سازد. موتور (engine.js) در هر فریم draw را صدا می‌زند:
 *   t  ← ثانیه از آغاز صحنه (با صدا هم‌گام؛ با جلو و عقب بردن فیلم هم درست می‌ماند)
 *   P(i, f, d) ← پیشرفت ۰ تا ۱ کاری که از f درصدِ جملهٔ iام (۰ = خواندن پرسش) شروع شود و d ثانیه طول بکشد
 *   x  ← { k: شمارهٔ جملهٔ در حال گفتن، talk: گوینده حرف می‌زند، wait: فیلم سر «فکر کن» ایستاده، clk: ساعت آزاد برای حرکت‌های آرام }
 * این فایل ابزار مشترک است: متن و عدد فارسی، کارت، کسر، برچسب، بچه‌های سخن‌گو (پسر، دختر با مقنعه)، جرقه و ستاره،
 * و «تصویر پرسش» (تصویر رنگی تازهٔ هر پرسش که اول بزرگ می‌آید و بعد گوشهٔ تابلو می‌نشیند).
 */
(function (G) {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg', XL = 'http://www.w3.org/1999/xlink';
  var FAD = '۰۱۲۳۴۵۶۷۸۹';
  /* فونت کوچک پیکان‌ها (engine.css) را از همان اول بار کن تا ← → وسط فیلم نامرئی نماند */
  try { if (G.document && G.document.fonts && G.document.fonts.load) { G.document.fonts.load('900 24px MFArrows', '←→⇐⇒'); G.document.fonts.load('400 24px MFArrows', '←→'); } } catch (e) {}
  var cl = function (x) { return x < 0 ? 0 : x > 1 ? 1 : x; };
  var eio = function (x) { x = cl(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  var eo = function (x) { x = cl(x); return 1 - Math.pow(1 - x, 3); };
  var back = function (x) { x = cl(x); var c = 1.70158; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
  var lerp = function (a, b, p) { return a + (b - a) * p; };
  var seg = function (u, a, d) { return eio(cl((u - a) / (d || .6))); };
  var uid = 0;
  var C = { ink: '#1f2a44', red: '#e03131', pink: '#c2255c', green: '#2b8a3e', teal: '#17614f', gold: '#e0b04a', blue: '#1c7ed6', violet: '#7048e8', orange: '#f76707', soft: '#f8f4ea' };

  function fa(s) { return String(s).replace(/[0-9]/g, function (d) { return FAD[+d]; }).replace(/(\d|[۰-۹])\.(?=[0-9۰-۹])/g, '$1٫').replace(/\*/g, '×'); }
  function S(p, tag, a) { var e = G.document.createElementNS(NS, tag); if (a) for (var k in a) if (a[k] != null) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; }
  function g(p, a) { return S(p, 'g', a); }
  function at(el, x, y, s, r) { el.setAttribute('transform', 'translate(' + (+x).toFixed(1) + ' ' + (+y).toFixed(1) + ')' + (s != null && s !== 1 ? ' scale(' + Math.max(.001, s).toFixed(3) + ')' : '') + (r ? ' rotate(' + (+r).toFixed(1) + ')' : '')); return el; }
  function op(el, a) { el.setAttribute('opacity', cl(a).toFixed(3)); el.style.display = a <= .002 ? 'none' : ''; return el; }
  /* پیدا شدن با جهش کوچک (برای کارت‌ها، عددها، برچسب‌ها) */
  function pop(el, x, y, a, base) { at(el, x, y, Math.max(.001, back(a) * (base || 1))); op(el, a * 3); return el; }
  /* بالا آمدن نرم */
  function rise(el, x, y, a, dy) { at(el, x, y + (1 - eo(a)) * (dy == null ? 24 : dy)); op(el, a); return el; }
  function defs(sv) { var d = sv.querySelector('defs'); if (!d) { d = S(null, 'defs'); sv.insertBefore(d, sv.firstChild); } return d; }
  function grad(sv, stops, o) {
    o = o || {}; var id = 'mfk' + (++uid);
    var gr = S(defs(sv), o.radial ? 'radialGradient' : 'linearGradient', o.radial ? { id: id, cx: o.cx || '50%', cy: o.cy || '45%', r: o.r || '65%' } : { id: id, x1: o.x1 || 0, y1: o.y1 || 0, x2: o.x2 != null ? o.x2 : 0, y2: o.y2 != null ? o.y2 : 1 });
    stops.forEach(function (s, k) { S(gr, 'stop', { offset: s[1] != null ? s[1] : k / Math.max(1, stops.length - 1), 'stop-color': s[0], 'stop-opacity': s[2] != null ? s[2] : 1 }); });
    return 'url(#' + id + ')';
  }
  var shadowId = {};
  function shadow(sv, v) {
    var key = (sv.__mfk || (sv.__mfk = 'sv' + (++uid))) + ':' + (v || 5);
    if (shadowId[key]) return shadowId[key];
    var id = 'mfk' + (++uid), f = S(defs(sv), 'filter', { id: id, x: '-30%', y: '-30%', width: '160%', height: '160%' });
    S(f, 'feDropShadow', { dx: 0, dy: v || 5, stdDeviation: (v || 5) * .9, 'flood-color': '#0b1d3a', 'flood-opacity': .2 });
    return (shadowId[key] = 'url(#' + id + ')');
  }
  /* متن: فارسی راست‌به‌چپ؛ عبارت ریاضی (ltr) چپ‌به‌راست مثل کتاب */
  function T(p, x, y, s, o) {
    o = o || {};
    var t = S(p, 'text', { x: x, y: y, 'text-anchor': o.anchor || 'middle', 'dominant-baseline': 'central', direction: o.ltr ? 'ltr' : 'rtl', 'unicode-bidi': o.ltr ? 'isolate' : 'plaintext',
      'font-size': o.size || 26, 'font-weight': o.w || 800, fill: o.fill || C.ink, 'font-family': 'Vazirmatn, MFArrows, Tahoma, sans-serif' });
    if (o.stroke) { t.setAttribute('stroke', o.stroke); t.setAttribute('stroke-width', o.sw || 6); t.setAttribute('paint-order', 'stroke'); t.setAttribute('stroke-linejoin', 'round'); }
    t.textContent = o.raw ? s : (o.ltr ? fa(s) : iso(fa(s)));
    return t;
  }
  /* عبارت ریاضیِ درون جملهٔ فارسی، چپ‌به‌راست بماند (مثل کتاب): «کلسیم: ۹٫۶ × ۳۰ = ۲۸۸ میلی‌گرم» */
  function iso(s) {
    if (!/[\u0600-\u06FF]/.test(s.replace(/[۰-۹٫]/g, ''))) return s;
    var hit = false, r = s.replace(/[۰-۹][۰-۹٫\s×=+<>−\-÷]*[۰-۹]/g, function (m) { if (!/[×=+<>−÷]/.test(m)) return m; hit = true; return '\u2066' + m + '\u2069'; });
    return hit ? '\u200F' + r : r;   /* RLM: پاراگراف راست‌به‌چپ بماند حتی وقتی جمله با عبارت ریاضی شروع می‌شود */
  }
  function rr(p, x, y, w, h, r, fill, stroke, sw) { return S(p, 'rect', { x: x, y: y, width: w, height: h, rx: r, fill: fill || '#fff', stroke: stroke || 'none', 'stroke-width': sw || 0 }); }
  /* کارت گرد سفید با سایه، مرکزش (۰،۰) */
  function card(sv, p, w, h, o) {
    o = o || {}; var c = g(p);
    var r = rr(c, -w / 2, -h / 2, w, h, o.r || 18, o.fill || '#fff', o.stroke || '#e7dcc4', o.sw != null ? o.sw : 3);
    if (o.shadow !== false) r.setAttribute('filter', shadow(sv));
    return c;
  }
  /* برچسب گرد با متن (اندازه‌اش با متن عوض می‌شود) */
  function chip(sv, p, s, o) {
    o = o || {}; var fs = o.size || 24, c = g(p);
    var r = S(c, 'rect', { y: -fs * .95, height: fs * 1.9, rx: fs * .95, fill: o.bg || '#fff', stroke: o.stroke || 'none', 'stroke-width': o.sw || 3 });
    if (o.shadow !== false) r.setAttribute('filter', shadow(sv, 4));
    var t = T(c, 0, fs * .06, s, { size: fs, fill: o.fill || C.ink, ltr: o.ltr, w: o.w || 900 });
    function set(s2) { t.textContent = o.ltr ? fa(s2) : iso(fa(s2)); var n = fa(s2).length, w = Math.max(fs * 2, n * fs * (o.ltr ? .6 : .55) + fs * 1.3); r.setAttribute('x', (-w / 2).toFixed(1)); r.setAttribute('width', w.toFixed(1)); c.__w = w; }
    set(s); c.set = set; c.text = t; c.rect = r; c.full = s; return c;
  }
  /* کسر عمودی */
  function frac(p, n, d, o) {
    o = o || {}; var fs = o.size || 34, c = g(p), col = o.fill || C.ink;
    var a = T(c, 0, -fs * .62, n, { size: fs, fill: col, ltr: true, w: 900 }), b = T(c, 0, fs * .66, d, { size: fs, fill: col, ltr: true, w: 900 });
    var w = Math.max(String(n).length, String(d).length) * fs * .62 + fs * .4;
    var l = S(c, 'line', { x1: -w / 2, x2: w / 2, y1: 0, y2: 0, stroke: col, 'stroke-width': Math.max(3, fs / 10), 'stroke-linecap': 'round' });
    c.num = a; c.den = b; c.bar = l; c.__w = w; return c;
  }
  /* عدد رقم‌به‌رقم (برای جابه‌جا کردن ممیز و رقم‌ها): هر نویسه یک text جدا، چپ‌به‌راست */
  function digits(p, s, o) {
    o = o || {}; var fs = o.size || 40, c = g(p), cw = o.cw || fs * .62, pw = o.pw || fs * .3, chars = [], x = 0;
    String(s).split('').forEach(function (ch) {
      var dot = ch === '.' || ch === '٫', w = dot ? pw : cw;
      var t = T(c, x + w / 2, 0, dot ? '٫' : ch, { size: fs, fill: (o.colors && o.colors[chars.length]) || o.fill || C.ink, ltr: true, w: 900, raw: false });
      chars.push({ el: t, x: x + w / 2, ch: ch, dot: dot }); x += w;
    });
    var W = x; chars.forEach(function (k) { k.x -= W / 2; k.el.setAttribute('x', k.x.toFixed(1)); });
    c.chars = chars; c.__w = W; return c;
  }
  /* کمان پیکان‌دار با برچسب (مثل ×۱۰) — set(a) آن را می‌کشد */
  function arc(sv, p, x1, x2, y, up, label, col, lsz) {
    var c = g(p), h = Math.max(26, Math.abs(x2 - x1) * .38) * (up ? -1 : 1), mx = (x1 + x2) / 2;
    var d = 'M' + x1 + ' ' + y + ' Q' + mx + ' ' + (y + h * 1.6) + ' ' + x2 + ' ' + y;
    var path = S(c, 'path', { d: d, fill: 'none', stroke: col || C.orange, 'stroke-width': 4, 'stroke-linecap': 'round' });
    var len = Math.abs(x2 - x1) * 1.35 + 40; path.setAttribute('stroke-dasharray', len); path.setAttribute('stroke-dashoffset', len);
    var hd = S(c, 'path', { d: 'M-9 -7 L3 0 L-9 7 Z', fill: col || C.orange });
    var lb = label ? chip(sv, c, label, { size: lsz || 20, bg: col || C.orange, fill: '#fff', ltr: true, shadow: false }) : null;
    return { g: c, lb: lb, set: function (a) {
      path.setAttribute('stroke-dashoffset', (len * (1 - a)).toFixed(1));
      var ang = Math.atan2(y - (y + h * 1.6), x2 - mx) * 180 / Math.PI;
      at(hd, x2, y, 1, ang); op(hd, a > .92 ? 1 : 0);
      if (lb) pop(lb, mx, y + h * .8 + (up ? -12 : 12), cl((a - .4) / .6), 1);
      op(c, a > 0 ? 1 : 0);
    } };
  }
  /* جرقه و کاغذرنگی جشن: set(x, y, a) با a از ۰ تا ۱ */
  function burst(p, n, cols) {
    var c = g(p), parts = []; cols = cols || ['#f59f00', '#e64980', '#4dabf7', '#51cf66', '#845ef7', '#ff922b'];
    for (var i = 0; i < (n || 14); i++) {
      var star = i % 3 === 0;
      parts.push({ el: star ? S(c, 'path', { d: 'M0 -9 L2.6 -2.6 L9 0 L2.6 2.6 L0 9 L-2.6 2.6 L-9 0 L-2.6 -2.6 Z', fill: cols[i % cols.length] }) : S(c, 'rect', { x: -4, y: -2.5, width: 8, height: 5, rx: 1.5, fill: cols[i % cols.length] }),
        a: i / (n || 14) * Math.PI * 2 + (i % 2) * .3, r: 70 + (i * 37) % 60, sp: 1 + (i % 4) * .2 });
    }
    return { g: c, set: function (x, y, a) {
      if (a <= 0 || a >= 1) { op(c, 0); return; } op(c, 1);
      parts.forEach(function (q) { var e = eo(a * q.sp), rr2 = q.r * e; at(q.el, x + Math.cos(q.a) * rr2, y + Math.sin(q.a) * rr2 + a * a * 40, 1 - a * .6, a * 400 * q.sp); q.el.setAttribute('opacity', (1 - a).toFixed(2)); });
    } };
  }
  /* تیک سبز درشت (پاسخ درست) */
  function check(p, s) {
    var c = g(p); S(c, 'circle', { r: 22 * (s || 1), fill: '#2b8a3e' });
    var pa = S(c, 'path', { d: 'M-10 0 L-3 8 L11 -8', fill: 'none', stroke: '#fff', 'stroke-width': 5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', transform: s ? 'scale(' + s + ')' : null });
    return c;
  }
  /* بچه (پسر یا دختر با مقنعه) — set(t, {talk, arm, arm2, look, jump, sad}) — همان بچه‌های برنامه‌های ریاضی صفحهٔ ۸۶ */
  function kid(sv, p, x, y, o) {
    o = o || {}; var s = o.s || 1;
    var root = g(p), b = g(root);
    var skin = grad(sv, [['#ffe0c2', 0], ['#f6c79f', 1]], { radial: 1, cx: '40%', cy: '35%', r: '75%' });
    S(b, 'ellipse', { cx: 0, cy: 150, rx: 44, ry: 8, fill: 'rgba(0,0,0,.12)' });
    S(b, 'rect', { x: -22, y: 92, width: 18, height: 56, rx: 8, fill: o.pants || '#37474f' }); S(b, 'rect', { x: 4, y: 92, width: 18, height: 56, rx: 8, fill: o.pants || '#37474f' });
    S(b, 'ellipse', { cx: -13, cy: 148, rx: 14, ry: 7, fill: '#263238' }); S(b, 'ellipse', { cx: 13, cy: 148, rx: 14, ry: 7, fill: '#263238' });
    var arm2 = g(b, { transform: 'translate(24 30)' }); S(arm2, 'rect', { x: -7, y: 0, width: 14, height: 50, rx: 7, fill: o.shirt || '#42a5f5' }); S(arm2, 'circle', { cx: 0, cy: 52, r: 8, fill: '#f6c79f' });
    S(b, 'path', { d: 'M-30 34 Q-32 22 -18 20 H18 Q32 22 30 34 L28 100 H-28 Z', fill: o.shirt || '#42a5f5' });
    if (o.girl) S(b, 'path', { d: 'M-34 -30 Q-40 30 -26 40 L26 40 Q40 30 34 -30 Q30 -70 0 -70 Q-30 -70 -34 -30 Z', fill: o.scarf || '#f1f3f5', stroke: o.scarf ? 'none' : '#ced4da', 'stroke-width': 2 });
    var head = g(b);
    S(head, 'circle', { cx: 0, cy: -22, r: 30, fill: skin });
    if (o.girl) S(head, 'path', { d: 'M-30 -26 Q-30 -56 0 -56 Q30 -56 30 -26 Q24 -44 0 -44 Q-24 -44 -30 -26 Z', fill: o.scarf || '#f1f3f5', stroke: o.scarf ? 'none' : '#ced4da', 'stroke-width': 2 });
    else S(head, 'path', { d: 'M-31 -22 Q-34 -58 0 -56 Q30 -58 31 -24 Q24 -40 6 -38 Q-10 -46 -31 -22 Z', fill: o.hair || '#4e342e' });
    var eyes = [S(head, 'ellipse', { cx: -10, cy: -22, rx: 3.6, ry: 4.6, fill: '#2b1a10' }), S(head, 'ellipse', { cx: 10, cy: -22, rx: 3.6, ry: 4.6, fill: '#2b1a10' })];
    S(head, 'circle', { cx: -18, cy: -12, r: 4.5, fill: '#ff8a80', opacity: .45 }); S(head, 'circle', { cx: 18, cy: -12, r: 4.5, fill: '#ff8a80', opacity: .45 });
    var mouth = S(head, 'path', { fill: '#b23b2e', stroke: '#8d2a1f', 'stroke-width': 2, 'stroke-linecap': 'round' });
    var arm = g(b, { transform: 'translate(-24 30)' }); S(arm, 'rect', { x: -7, y: 0, width: 14, height: 50, rx: 7, fill: o.shirt || '#42a5f5' }); S(arm, 'circle', { cx: 0, cy: 52, r: 8, fill: '#f6c79f' });
    var ph = o.ph || 0;
    function set(t, q) {
      q = q || {};
      var jump = q.jump ? Math.abs(Math.sin(t * 5)) * 12 * q.jump : 0, bob = Math.sin(t * 2 + ph) * 2;
      root.setAttribute('transform', 'translate(' + (q.x != null ? q.x : x) + ' ' + ((q.y != null ? q.y : y) - jump + bob).toFixed(1) + ') scale(' + (o.flip ? -s : s) + ' ' + s + ')');
      head.setAttribute('transform', 'rotate(' + ((q.look || 0) + Math.sin(t * 1.3 + ph) * 3).toFixed(1) + ' 0 -10)');
      var bl = ((t * .3 + ph) % 1) < .05 ? .12 : 1; eyes.forEach(function (e) { e.setAttribute('ry', (4.6 * bl).toFixed(2)); });
      var open = q.talk ? (.5 + .5 * Math.sin(t * 16)) * 6 : 0, smile = q.sad ? -4 : 6;
      mouth.setAttribute('d', 'M-9 -6 Q0 ' + (-6 + smile + open) + ' 9 -6' + (open > .5 ? ' Q0 ' + (-6 + open * .4) + ' -9 -6' : ''));
      mouth.setAttribute('fill', open > .5 ? '#b23b2e' : 'none');
      arm.setAttribute('transform', 'translate(-24 30) rotate(' + (q.arm != null ? q.arm : 8) + ')');
      arm2.setAttribute('transform', 'translate(24 30) rotate(' + (q.arm2 != null ? q.arm2 : -8) + ')');
    }
    set(0);
    return { g: root, set: set };
  }
  /* حباب گفت‌وگو کنار بچه: set(s) متن، show(a) */
  function bubble(sv, p, o) {
    o = o || {}; var c = g(p), fs = o.size || 22;
    var r = S(c, 'rect', { y: -fs * 1.1, height: fs * 2.2, rx: fs, fill: '#fff', stroke: o.stroke || '#ffd43b', 'stroke-width': 3 }); r.setAttribute('filter', shadow(sv, 4));
    var tail = S(c, 'path', { fill: '#fff', stroke: o.stroke || '#ffd43b', 'stroke-width': 3 });
    var t = T(c, 0, 1, '', { size: fs, ltr: o.ltr, w: 900, fill: o.fill || C.ink });
    c.set = function (s, ltr) {
      t.textContent = ltr ? fa(s) : iso(fa(s)); t.setAttribute('direction', ltr ? 'ltr' : 'rtl');
      var w = Math.max(fs * 2.4, fa(s).length * fs * .56 + fs * 1.4); r.setAttribute('x', -w / 2); r.setAttribute('width', w);
      var tx = o.tail === 'right' ? w / 2 - 26 : -w / 2 + 26; tail.setAttribute('d', 'M' + (tx - 9) + ' ' + (fs * 1.05) + ' L' + tx + ' ' + (fs * 1.05 + 16) + ' L' + (tx + 11) + ' ' + (fs * 1.05) + ' Z');
    };
    return c;
  }
  /* تصویر رنگی پرسش: اول بزرگ وسط تابلو (با زوم آرام)، بعد کوچک به گوشهٔ بالا می‌رود و تا آخر صحنه یادآور می‌ماند */
  function art(sv, src, o) {
    o = o || {}; var c = g(sv), id = 'mfk' + (++uid);
    var cp = S(defs(sv), 'clipPath', { id: id }); var cr = rr(cp, 0, 0, 700, 391, 24);
    var frame = rr(c, -6, -6, 712, 403, 28, '#fff', '#e9dfc9', 3); frame.setAttribute('filter', shadow(sv, 6));
    var holder = g(c, { 'clip-path': 'url(#' + id + ')' });
    rr(holder, 0, 0, 700, 391, 24, o.book ? '#fff' : '#eef6ff');
    var im = S(holder, 'image', { width: 700, height: 391, preserveAspectRatio: o.book ? 'xMidYMid meet' : 'xMidYMid slice' });   /* o.book: برش صفحهٔ کتاب، کامل و بی‌برش */
    if (src) { im.addEventListener('error', function () { im.style.display = 'none'; }); im.setAttribute('href', src); im.setAttributeNS(XL, 'xlink:href', src); }   /* تصویر نرسید: قاب آبی ساده بماند، نه نماد شکسته */
    var sheen = null;   /* درخشش آرام نور روی تصویر */
    if (!o.book) {
      var sid = 'mfs' + uid;
      var lg = S(defs(sv), 'linearGradient', { id: sid, x1: '0', y1: '0', x2: '1', y2: '0' });
      S(lg, 'stop', { offset: '0', 'stop-color': '#fff', 'stop-opacity': '0' });
      S(lg, 'stop', { offset: '.5', 'stop-color': '#fff', 'stop-opacity': '.55' });
      S(lg, 'stop', { offset: '1', 'stop-color': '#fff', 'stop-opacity': '0' });
      sheen = S(holder, 'rect', { x: 0, y: -70, width: 190, height: 540, fill: 'url(#' + sid + ')', opacity: '.16' });
    }
    var small = o.small || { x: 14, y: 14, w: 168 };
    /* روی نمایشگر باریک (موبایل) کارت گوشه کمی بزرگ‌تر می‌شود تا دیده شود،
       و لبهٔ راستش سر جایش می‌ماند (کارت‌های سمت راست به چپ کشیده می‌شوند). */
    if (!o.book && (G.innerWidth || 1024) < 620) {
      var w2 = Math.min(238, Math.round(small.w * 1.34)), dx2 = w2 - small.w;
      small = { x: small.x - (small.x > 380 ? dx2 : 0), y: small.y, w: w2 };
    }
    return { g: c, set: function (big, t) {
      big = cl(big);
      var x = lerp(small.x, 30, big), y = lerp(small.y, o.top != null ? o.top : 20, big), s = lerp(small.w / 700, 1, big);
      at(c, x, y, s);
      if (sheen) { var sx = -240 + (((t || 0) * 62) % 1180); sheen.setAttribute('transform', 'translate(' + sx.toFixed(1) + ' 0) skewX(-15)'); }
      var z = 1.05 + .07 * Math.sin((t || 0) * .1);      /* زوم و جابه‌جایی آرام تصویر */
      if (!o.book) im.setAttribute('transform', 'translate(350 195) scale(' + z.toFixed(4) + ') translate(' + (-350 + 8 * Math.sin((t || 0) * .17)).toFixed(2) + ' -195)');
      op(c, o.hide != null ? 1 - o.hide : 1);
    } };
  }
  /* پس‌زمینهٔ نرم تابلو: کاغذ شطرنجی کم‌رنگ و نمادهای شناور */
  function board(sv, o) {
    o = o || {}; var c = g(sv);
    rr(c, 0, 0, 760, 528, 0, grad(sv, [[o.c1 || '#fffdf7', 0], [o.c2 || '#f3f8ff', 1]]));
    for (var x = 20; x < 760; x += 40) S(c, 'line', { x1: x, x2: x, y1: 0, y2: 528, stroke: '#e9eef7', 'stroke-width': 1 });
    for (var y = 24; y < 528; y += 40) S(c, 'line', { x1: 0, x2: 760, y1: y, y2: y, stroke: '#e9eef7', 'stroke-width': 1 });
    var sy = [], SYM = ['×', '٫', '+', '=', '۰٫۱', '×'];
    for (var j = 0; j < 7; j++) sy.push(T(c, 0, 0, SYM[j % SYM.length], { size: 30 + (j * 11) % 24, fill: ['#748ffc', '#20c997', '#ff922b', '#f06595', '#9775fa'][j % 5], ltr: true, raw: true }));
    return { g: c, set: function (t) { sy.forEach(function (s, j) { at(s, (j * 117 + 50 + Math.sin(t * .3 + j) * 18) % 760, 528 - ((t * (8 + j % 3 * 3) + j * 83) % 560), 1, Math.sin(t * .6 + j) * 15); s.setAttribute('opacity', (.12 + .06 * Math.sin(t + j)).toFixed(2)); }); } };
  }
  /* «؟» تپنده برای لحظهٔ فکر کردن */
  function qmark(sv, p) {
    var c = g(p); var r = S(c, 'circle', { r: 30, fill: '#ffd43b', stroke: '#f08c00', 'stroke-width': 3 }); r.setAttribute('filter', shadow(sv, 4));
    T(c, 0, 2, '؟', { size: 38, fill: '#7a4b00', w: 900, raw: true });
    return c;
  }
  /* خورشید خندان کوچک (برای صحنه‌های بیرون) */
  function sun(sv, p, x, y, r) {
    var c = g(p), rays = g(c);
    for (var i = 0; i < 10; i++) S(rays, 'path', { d: 'M' + (-r * .17) + ' ' + (-r * 1.2) + ' L0 ' + (-r * 1.7) + ' L' + (r * .17) + ' ' + (-r * 1.2) + ' Z', fill: '#fcc419', transform: 'rotate(' + i * 36 + ')' });
    S(c, 'circle', { r: r, fill: grad(sv, [['#fff3bf', 0], ['#ffd43b', .6], ['#fab005', 1]], { radial: 1, cx: '38%', cy: '35%' }) });
    S(c, 'circle', { cx: -r * .33, cy: -r * .1, r: r * .1, fill: '#7a4b00' }); S(c, 'circle', { cx: r * .33, cy: -r * .1, r: r * .1, fill: '#7a4b00' });
    S(c, 'path', { d: 'M' + (-r * .35) + ' ' + (r * .2) + ' Q0 ' + (r * .55) + ' ' + (r * .35) + ' ' + (r * .2), fill: 'none', stroke: '#7a4b00', 'stroke-width': 3, 'stroke-linecap': 'round' });
    return { g: c, set: function (t) { at(c, x, y); rays.setAttribute('transform', 'rotate(' + (t * 12).toFixed(1) + ')'); } };
  }

  /* الگوی آماده برای صحنهٔ پرسش:
     ① هنگام خواندن پرسش، تصویر رنگی بزرگ است و برچسب‌های دادهٔ پرسش (o.chips) یکی‌یکی رویش می‌نشینند؛
     ② نزدیک پایان پرسش (یا از o.shrink درصدِ آن) تصویر به گوشه می‌رود و صحنهٔ اصلی (layer) پیدا می‌شود.
     خروجی: { layer, show(t,P) → میزان پیدایی صحنهٔ اصلی } */
  function qscene(sv, cx, o) {
    o = o || {};
    var bd = board(sv, o.board), main = g(sv), A = art(sv, cx.art, o.art), chips = [];
    (o.chips || []).forEach(function (s, i) { var c2 = chip(sv, sv, s[0], { size: 24, bg: s[2] || '#fff', fill: s[3] || C.ink, stroke: s[2] ? 'none' : '#ffd43b', ltr: s[4] }); chips.push({ el: c2, f: s[1] }); });
    var ql = o.qlabel ? chip(sv, sv, o.qlabel, { size: 22, bg: C.teal, fill: '#fff', shadow: true }) : null;
    return { layer: main, art: A, draw: function (t, P, x) {
      bd.set(x.clk);
      var sh = o.shrink != null ? P(0, o.shrink, 1.1) : cl((t - (x.e0 - .9)) / 1.1);
      sh = eio(sh);
      A.set(1 - sh, t);
      var n = chips.length;
      chips.forEach(function (c2, i) {
        var a = P(0, c2.f, .6) * (1 - sh);
        var cx2 = 380 + (i - (n - 1) / 2) * (o.chipGap || 190);
        pop(c2.el, cx2, 444 - (i % 2) * 0, a);
      });
      if (ql) pop(ql, 380, 444 + (n ? 0 : 0), P(0, .02, .6) * (1 - sh) * (n ? 0 : 1));
      op(main, sh);
      return sh;
    } };
  }

  /* هم‌گامی با گفتار: کسری از جملهٔ iام که «needle» در آن گفته می‌شود (گفتار تقریباً یکنواخت است) */
  function when(cx, i, needle, off) {
    var ss = cx.scene.beats.filter(function (b) { return 's' in b; }).map(function (b) { return b.s; }), s = ss[i] || '', j = s.indexOf(needle);
    if (j < 0) { if (G.console) G.console.warn('anim-kit: «' + needle + '» در جملهٔ ' + i + ' نیست'); return off || 0; }
    // Optional ASR-derived timing for this exact phrase; older films retain the character-ratio fallback.
    var map = cx.scene.motionTimes && cx.scene.motionTimes[i], calibrated = map && map[needle];
    if (typeof calibrated === 'number' && isFinite(calibrated) && calibrated >= 0 && calibrated <= 1) return cl(calibrated + (off || 0));
    return cl(j / Math.max(1, s.length) + (off || 0));
  }
  /* لغزندهٔ ممیز: رقم‌ها ثابت‌اند و ممیز بین آنها جابه‌جا می‌شود؛ صفرهای بی‌اثرِ اول و آخر کم‌رنگ می‌شوند.
     ds = رقم‌ها بی ممیز (مثلاً '0002')، set(pos) = تعداد رقم‌های پیش از ممیز (می‌تواند کسری باشد، برای حرکت) */
  function slider(sv, p, ds, o) {
    o = o || {}; var fs = o.size || 64, cw = fs * .64, c = g(p), n = ds.length, W = n * cw;
    var els = ds.split('').map(function (d, i) { return T(c, -W / 2 + cw * (i + .5), 0, d, { size: fs, ltr: true, w: 900, fill: o.fill || C.ink }); });
    var dot = T(c, 0, 0, '٫', { size: fs * .85, fill: o.dot || C.orange, w: 900, raw: true, ltr: true }), dotRing = S(c, 'circle', { r: fs * .22, fill: 'rgba(255,146,43,.12)', stroke: o.dot || C.orange, 'stroke-width': 2, opacity: .45 });
    function vis(pos) {
      var first = n, last = -1; for (var i = 0; i < n; i++) if (ds[i] !== '0') { first = Math.min(first, i); last = i; }
      return els.map(function (e, i) { return i < pos ? (i >= first || i === pos - 1 ? 1 : 0) : (i <= last ? 1 : 0); });
    }
    return { g: c, set: function (pos, hl) {
      var f = Math.floor(pos), k = pos - f, v0 = vis(f), v1 = vis(Math.min(n, f + 1));
      els.forEach(function (e, i) { var v = v0[i] + (v1[i] - v0[i]) * k; e.setAttribute('opacity', (.12 + .88 * v).toFixed(2)); e.setAttribute('fill', hl && v > .5 && ds[i] !== '0' ? (o.hl || C.pink) : (o.fill || C.ink)); });
      var gp = (pos >= n - .001 ? 0 : fs * .55) * (1 - cl((pos - (n - 1)) / 1) * 0);
      els.forEach(function (e, i) { var side = cl(i + 1 - pos); e.setAttribute('x', (-W / 2 + cw * (i + .5) + gp * (side - .5)).toFixed(1)); });
      var x = -W / 2 + cw * pos, y = fs * .12, endA = 1;
      var hop = Math.sin(k * Math.PI) * fs * .6;
      at(dot, x, y - hop); at(dotRing, x, y - hop, 1 + .15 * Math.sin(pos * 9));
      var hide = pos >= n - .001 ? 0 : 1; dot.setAttribute('opacity', hide * endA); dotRing.setAttribute('opacity', (.45 * hide).toFixed(2));
    }, width: W };
  }
  /* ضرب اعشاری «ممیزها کنار، ضرب، ممیز برمی‌گردد»:
     o = {a:'12.4', b:'3.5', p:'4340', r:'43.40', n:2, size}
     set(a1 ممیزها بیرون، a2 ضرب بی‌ممیز، a3 شمردن رقم‌ها از راست، a4 ممیز سر جایش) */
  function dmul(sv, p, o) {
    var fs = o.size || 46, c = g(p), cw = fs * .62, pw = fs * .34;
    function num(par, str, x0, col, dotCol) {   /* x0 = لبهٔ چپ؛ خروجی: نویسه‌ها با جای باز و بسته */
      var out = [], x = x0, gap = 0;
      str.split('').forEach(function (ch) {
        if (ch === '.') { var d = T(par, 0, 0, '٫', { size: fs * 1.05, fill: dotCol || C.orange, w: 900, raw: true, ltr: true }); out.push({ el: d, x: x + pw / 2, dot: true }); x += pw; gap = 1; return; }
        out.push({ el: T(par, x + cw / 2, 0, ch, { size: fs, ltr: true, w: 900, fill: col || C.ink }), x: x + cw / 2, after: gap, lead: !gap && ch === '0' && out.length === 0 && str.charAt(1) === '.' }); x += cw;
      });
      return { ch: out, w: x - x0 };
    }
    var top = g(c), bot = g(c);
    var wa = o.a.replace('.', '').length * cw + (o.a.indexOf('.') >= 0 ? pw : 0), wb = o.b.replace('.', '').length * cw + (o.b.indexOf('.') >= 0 ? pw : 0);
    var tw = wa + wb + fs * 1.3, x0 = -tw / 2;
    var A = num(top, o.a, x0), X = T(top, x0 + wa + fs * .65, 0, '×', { size: fs * .9, fill: C.violet, w: 900, raw: true }), B = num(top, o.b, x0 + wa + fs * 1.3);
    /* ردیف دوم: ضرب بی‌ممیز و حاصل */
    var ia = o.a.replace('.', '').replace(/^0+(?=\d)/, ''), ib = o.b.replace('.', '').replace(/^0+(?=\d)/, ''), pr = o.p;
    var row2 = ia + ' × ' + ib + ' = ';
    var r2 = T(bot, 0, 0, row2, { size: fs * .8, ltr: true, w: 800, fill: '#495057', anchor: 'end' });
    var r2b = T(bot, -6, 0, '=', { size: fs * .8, ltr: true, w: 800, fill: '#495057', anchor: 'end' });
    var R = num(bot, o.r, 0, C.ink, C.pink);
    var rw = R.w, hops = [], marks = [];
    for (var h = 0; h < o.n; h++) { var hp = S(bot, 'path', { fill: 'none', stroke: C.orange, 'stroke-width': 3, 'stroke-linecap': 'round' }); hops.push(hp); marks.push(T(bot, 0, 0, String(h + 1), { size: fs * .42, fill: C.orange, w: 900, ltr: true })); }
    var digitsR = R.ch.filter(function (k) { return !k.dot; }), dotR = R.ch.filter(function (k) { return k.dot; })[0];
    var flyA = A.ch.filter(function (k) { return k.dot; }), flyB = B.ch.filter(function (k) { return k.dot; });
    var ok = check(c, .8);
    return { g: c, top: top, bot: bot, set: function (a1, a2, a3, a4, jar) {
      jar = jar || { x: -260, y: 120 };
      /* ① ممیزها بالا می‌پرند و به سمت شیشه می‌روند؛ جای خالی بسته می‌شود. ④ وقتی ممیز حاصل گذاشته شد، ممیزها از شیشه به عامل‌ها برمی‌گردند */
      var back = eio(a4), e1 = eio(a1) * (1 - back);
      [A, B].forEach(function (N) {
        N.ch.forEach(function (k) {
          if (k.dot) { var e = e1, x = lerp(k.x, jar.x, e), y = lerp(0, jar.y, e) - Math.sin(e * Math.PI) * 70; at(k.el, x, y, 1 - .3 * e); op(k.el, a4 > 0 ? 1 : 1 - cl((a1 - .85) / .15)); }
          else { k.el.setAttribute('x', (k.x - (k.after ? pw / 2 * e1 : -pw / 2 * e1 * (N.ch.some(function (q) { return q.dot; }) ? 1 : 0))).toFixed(1)); if (k.lead) op(k.el, 1 - e1); }
        });
      });
      /* ② ردیف دوم */
      op(bot, a2); at(bot, 0, fs * 2.3 + (1 - eo(a2)) * 16);
      var shift = (fs * .8 * row2.length * .27);
      r2.setAttribute('x', (-6).toFixed(1));
      /* حاصل: اول بی‌ممیز (جای ممیز بسته)، بعد باز می‌شود */
      var open = eio(a4);
      R.ch.forEach(function (k) { if (!k.dot) k.el.setAttribute('x', (k.x + (k.after ? -pw * (1 - open) : 0)).toFixed(1)); });
      at(dotR.el, dotR.x, -(1 - open) * 60, 1); op(dotR.el, a4 > 0 ? 1 : 0);
      R.ch.forEach(function (k) { if (!k.dot) k.el.setAttribute('fill', a4 > .5 ? C.pink : C.ink); });
      /* حاصلِ بی‌ممیز رقم‌به‌رقم از راست نوشته می‌شود (مثل ضرب روی کاغذ) */
      var ndg = digitsR.length; digitsR.forEach(function (k, i) { var q = cl(a2 * (ndg + 1) - (ndg - i)); if (k === R.ch[0] && R.ch[1] && R.ch[1].dot && k.el.textContent === '۰') q *= cl(a4 * 2); op(k.el, q); });
      op(r2, cl(a2 * 3) * (1 - cl(a4 * 2))); op(r2b, cl(a4 * 2 - 1));
      /* ③ شمردن رقم‌های اعشاری از راست */
      var nd = digitsR.length;
      hops.forEach(function (hp, i) {
        var q = cl(a3 * o.n - i), d1 = digitsR[nd - 1 - i], xr = d1.x + cw / 2 - (d1.after ? pw * (1 - open) : 0), xl = d1.x - cw / 2 - (d1.after ? pw * (1 - open) : 0);
        if (q <= 0) { op(hp, 0); op(marks[i], 0); return; }
        var xm = lerp(xr, xl, q);
        hp.setAttribute('d', 'M' + xr.toFixed(1) + ' ' + (-fs * .62) + ' Q' + ((xr + xm) / 2).toFixed(1) + ' ' + (-fs * 1.25) + ' ' + xm.toFixed(1) + ' ' + (-fs * .62));
        op(hp, 1 - .5 * open); pop(marks[i], (xr + xl) / 2, -fs * 1.25, cl(q * 1.4), 1); op(marks[i], (1 - .4 * open) * cl(q * 3));
      });
      pop(ok, rw + 30, 0, cl((a4 - .6) / .4), 1); op(ok, a4 > .6 ? 1 : 0);
      ok.parentNode !== bot && bot.appendChild(ok);
    } };
  }

  /* ───── نوشتن تدریجی: عبارت جزءبه‌جزء نوشته می‌شود و حاصلِ بعد از «=» از صفر تا جواب می‌شمارد ───── */
  function rollTok(tok, k) {
    var m = /^(\d+)(?:\.(\d+))?$/.exec(tok); if (!m || k >= 1) return tok;
    var dec = m[2] ? m[2].length : 0; return (parseFloat(tok) * eo(k)).toFixed(dec);
  }
  function buildStr(str, a) {
    if (a <= 0) return ''; if (a >= 1) return str;
    var tk = String(str).split(' '), eq = tk.lastIndexOf('=');
    if (eq < 0 && tk.length <= 2 && /^\d[\d.]*$/.test(tk[0])) { var r0 = cl(a * 1.15); return [rollTok(tk[0], r0)].concat(r0 >= 1 ? tk.slice(1) : []).join(' '); }   /* «۸۵۰۰ تومان»: فقط شمردن */
    var nPre = eq >= 0 ? eq + 1 : tk.length, aPre = eq >= 0 ? .55 : 1;
    var out = tk.slice(0, Math.min(nPre, Math.floor(cl(a / aPre) * nPre) + 1));
    if (eq >= 0 && a > aPre) {
      var r = cl((a - aPre) / (1 - aPre) * 1.15), rolled = false;
      tk.slice(eq + 1).forEach(function (q) { if (!rolled && /^\d/.test(q)) { out.push(rollTok(q, r)); rolled = true; } else if (!rolled || r >= 1) out.push(q); });
    }
    return out.join(' ');
  }
  /* build(el, str, a): el = چیپ (با set) یا text ساده */
  function build(el, str, a) {
    var s2 = buildStr(str, a); if (el.__b === s2) return el; el.__b = s2;
    if (el.set) el.set(s2); else el.textContent = el.getAttribute('direction') === 'ltr' ? fa(s2) : iso(fa(s2));
    return el;
  }
  /* پیکان خمیده که از نقطهٔ ۱ تا ۲ کشیده می‌شود (نوکش همراه خط جلو می‌رود) و برچسبش وسط راه ظاهر می‌شود
     o = {x1,y1,x2,y2, bend(۰٫۳), col, w, label, ls, lbg, lfill, lltr} — set(a [,x1,y1,x2,y2]) */
  function flow(sv, p, o) {
    o = o || {}; var c = g(p), col = o.col || C.orange;
    var path = S(c, 'path', { fill: 'none', stroke: col, 'stroke-width': o.w || 4, 'stroke-linecap': 'round' });
    var hd = S(c, 'path', { d: 'M-12 -7.5 L3 0 L-12 7.5 Z', fill: col });
    var lb = o.label ? chip(sv, c, o.label, { size: o.ls || 18, bg: o.lbg || col, fill: o.lfill || '#fff', ltr: o.lltr, shadow: false }) : null;
    function set(a, x1, y1, x2, y2) {
      if (x1 == null) { x1 = o.x1; y1 = o.y1; x2 = o.x2; y2 = o.y2; }
      if (a <= 0) { op(c, 0); return; } op(c, 1);
      var dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, b = (o.bend == null ? .3 : o.bend) * L;
      var qx = (x1 + x2) / 2 - dy / L * b, qy = (y1 + y2) / 2 + dx / L * b;
      function pt(t) { var u = 1 - t; return [u * u * x1 + 2 * u * t * qx + t * t * x2, u * u * y1 + 2 * u * t * qy + t * t * y2]; }
      var len = 0, pr = pt(0); for (var i = 1; i <= 16; i++) { var q = pt(i / 16); len += Math.hypot(q[0] - pr[0], q[1] - pr[1]); pr = q; }
      var e = eio(cl(a));
      path.setAttribute('d', 'M' + x1.toFixed(1) + ' ' + y1.toFixed(1) + ' Q' + qx.toFixed(1) + ' ' + qy.toFixed(1) + ' ' + x2.toFixed(1) + ' ' + y2.toFixed(1));
      path.setAttribute('stroke-dasharray', len.toFixed(1)); path.setAttribute('stroke-dashoffset', (len * (1 - e)).toFixed(1));
      var tip = pt(e), te = Math.max(.001, e), u = 1 - te, tx = 2 * u * (qx - x1) + 2 * te * (x2 - qx), ty = 2 * u * (qy - y1) + 2 * te * (y2 - qy);
      at(hd, tip[0], tip[1], 1, Math.atan2(ty, tx) * 180 / Math.PI);
      if (lb) { var m = pt(.5), nx = -dy / L, ny = dx / L, sg = b >= 0 ? 1 : -1; pop(lb, m[0] + nx * sg * 16, m[1] + ny * sg * 16, cl((a - .35) / .5), 1); }
    }
    return { g: c, set: set, label: lb };
  }
  /* عددی که از جای خودش بلند می‌شود و روی کمان به جای تازه پرواز می‌کند: set(a, x1,y1,x2,y2, h) */
  function fly(sv, p, str, o) {
    o = o || {}; var c = chip(sv, p, str, { size: o.size || 20, ltr: o.ltr !== false, bg: o.bg || '#fff', fill: o.fill || C.ink, stroke: o.stroke || '#ffd43b', shadow: false });
    return { g: c, set: function (a, x1, y1, x2, y2, h) {
      if (a <= 0 || a >= 1) { op(c, 0); return; }
      var e = eio(a); at(c, lerp(x1, x2, e), lerp(y1, y2, e) - Math.sin(e * Math.PI) * (h == null ? 60 : h), 1 + .18 * Math.sin(e * Math.PI)); op(c, 1);
    } };
  }

  /* ═════════ جعبه‌ابزار فیلم‌های سبک تازه (از فیلم «درصد»): K.tools() ═════════
     چیپ‌ها و ساختن جزءبه‌جزء (wb/ch/lab)، صحنهٔ پرسش (qs)، زنجیرهٔ کسرهای مساوی با کمان‌های ×k و ÷k و
     نمایش خودِ حساب روی کمان (fchain)، جدول (grid)، نوار (bar)، آکولاد، و لایهٔ «روند حل»:
     K.tools().solve(A, EX) روی هر صحنه نقشهٔ قدم‌ها، مداد معلم و دور جواب می‌گذارد.
     EX[name] = { st: [[برچسب قدم, جمله, سوزن]], pt: [[جمله, سوزن, x, y, 'hide'?]], ans: [[جمله, سوزن, cx, cy, rx, ry, جملهٔ پنهان‌شدن?, رنگ?]] } */
  function tools() {
    var K = G.MATHFILM_KIT;
  function Wf(cx) { return function (i, n, off) { return K.when(cx, i, n, off); }; }
  /* چیپ عبارت: کوچک پیدا می‌شود، بعد جزءبه‌جزء نوشته می‌شود و جوابش از صفر می‌شمارد */
  function wb(el, x, y, a, fade) { pop(el, x, y, cl(a * 4) * (fade == null ? 1 : fade)); K.build(el, el.full, a); return el; }
  function wt(el, a) { K.build(el, el.full, a); op(el, cl(a * 4)); return el; }
  function txt(p, x, y, s, o) { var e = T(p, x, y, s, o); e.full = s; return e; }
  function setT(el, s) { s = fa(s); if (el.__s !== s) { el.__s = s; el.textContent = s; } }
  function fillc(el, col) { if (el.__f !== col) { el.__f = col; el.setAttribute('fill', col); } }
  function roll(v0, v1, a) { return Math.round(lerp(v0, v1, eo(a))); }
  function ch(sv, p, s, o) { o = o || {}; var c = K.chip(sv, p, s, { size: o.size || 22, ltr: o.ltr !== false, bg: o.bg || '#fff', fill: o.fill || C.ink, stroke: o.stroke || 'none', shadow: o.shadow }); c.full = s; return c; }
  function lab(sv, p, s, o) { o = o || {}; o.ltr = false; return ch(sv, p, s, o); }
  /* جرقه درست در لحظهٔ (جملهٔ i، درصد f) */
  function bAt(bs, x0, y0, t, x, i, f) { var c0 = x.cues[i]; if (c0 == null) { bs.set(0, 0, 0); return; } bs.set(x0, y0, cl((t - (c0 + (f || 0) * (x.ends[i] - c0))) / 1.6)); }

  /* صحنهٔ پرسش: تصویر بزرگ + برچسب‌های داده (از چند جمله)، بعد تصویر به گوشه می‌رود.  o.chips = [[متن, جمله, درصد, bg, fill, ltr]] ، o.until = جمله‌ای که با پایانش تصویر کوچک می‌شود */
  function qs(sv, cx, o) {
    o = o || {};
    var bd = K.board(sv, o.board), main = g(sv), AR = K.art(sv, cx.art, cx.artBook ? { book: 1 } : null), chips = [];
    (o.chips || []).forEach(function (s) { chips.push({ el: K.chip(sv, sv, s[0], { size: o.cs || 24, bg: s[3] || '#fff', fill: s[4] || C.ink, stroke: s[3] ? 'none' : '#ffd43b', ltr: s[5] }), i: s[1], f: s[2] }); });
    var u = o.until || 0;
    return { layer: main, draw: function (t, P, x) {
      bd.set(x.clk);
      var e = x.ends[u] != null ? x.ends[u] : x.e0, sh = eio(cl((t - (e - .9)) / 1.1));
      AR.set(1 - sh, t);
      var n = chips.length;
      chips.forEach(function (c, k) { pop(c.el, 380 + (k - (n - 1) / 2) * (o.gap || 200), o.cy || 448, P(c.i, c.f, .6) * (1 - sh)); });
      op(main, sh); return sh;
    } };
  }

  /* ───── زنجیرهٔ کسرهای مساوی: کمان ×k یا ÷k بالای صورت و زیر مخرج کشیده می‌شود و عدد تازه روی کمان می‌پرد و می‌شمارد ─────
     o = {x:[…], y, size, items:[[صورت, مخرج], …], ops:[null, '÷ 2', …], hl: شمارهٔ کسر پررنگ,
        keep: حساب روی کمان بماند («۱۸ ÷ ۶ = ۳») ، ls: اندازهٔ برچسب کمان} */
  function fchain(sv, p, o) {
    var fs = o.size || 34, y = o.y, xs = o.x, c = g(p), F = [], yN = y - fs * .62, yD = y + fs * .66;
    o.items.forEach(function (it, k) {
      var col = k === o.hl ? C.pink : C.ink;
      var w = Math.max(String(it[0]).length, String(it[1]).length) * fs * .62 + fs * .4;
      /* هالهٔ زرد پشت صورت و مخرج: وقتی همین عدد دارد ضرب یا تقسیم می‌شود روشن می‌شود */
      var gN = K.rr(c, xs[k] - w / 2 - 6, yN - fs * .62, w + 12, fs * 1.24, fs * .45, '#ffe066'), gD = K.rr(c, xs[k] - w / 2 - 6, yD - fs * .62, w + 12, fs * 1.24, fs * .45, '#ffe066');
      op(gN, 0); op(gD, 0);
      var l = S(c, 'line', { y1: y, y2: y, stroke: col, 'stroke-width': Math.max(3, fs / 10), 'stroke-linecap': 'round' });
      var eq = k ? T(c, (xs[k - 1] + xs[k]) / 2 + (o.eqd || 0), y, '=', { size: fs * .9, ltr: true, w: 900, fill: '#868e96', raw: true }) : null;
      var ocol = (o.ops[k] || '').charAt(0) === '÷' ? C.blue : C.orange;
      var aT = k && o.ops[k] ? K.arc(sv, c, xs[k - 1] + 8, xs[k] - 8, y - fs * 1.32, true, o.ops[k], ocol, o.ls) : null;
      var aB = k && o.ops[k] ? K.arc(sv, c, xs[k - 1] + 8, xs[k] - 8, y + fs * 1.38, false, o.ops[k], ocol, o.ls) : null;
      var n = T(c, xs[k], yN, '', { size: fs, ltr: true, w: 900, fill: col }), d = T(c, xs[k], yD, '', { size: fs, ltr: true, w: 900, fill: col });
      F.push({ n: n, d: d, l: l, w: w, eq: eq, aT: aT, aB: aB, v: it, x: xs[k], col: col, gN: gN, gD: gD, opS: o.ops[k] });
    });
    function calc(ar, a, v0, opS, v1) { if (!ar || !ar.lb) return; var s2 = a > .3 && (o.keep || a < .995) ? v0 + ' ' + opS + ' = ' + v1 : opS; if (ar.lb.__c !== s2) { ar.lb.__c = s2; ar.lb.set(s2); } }
    function line(f, a) { var h = f.w / 2 * eio(a); f.l.setAttribute('x1', (f.x - h).toFixed(1)); f.l.setAttribute('x2', (f.x + h).toFixed(1)); op(f.l, a > 0 ? 1 : 0); }
    function hop(el, a, x1, y1, x2, y2, v0, v1, dir, col) {
      if (a <= 0) { op(el, 0); return; }
      var e = eio(a); el.setAttribute('x', lerp(x1, x2, e).toFixed(1)); el.setAttribute('y', (lerp(y1, y2, e) + dir * Math.sin(e * Math.PI) * fs * 1.05).toFixed(1));
      setT(el, v0 == null ? v1 : roll(v0, v1, a)); op(el, 1); fillc(el, a < 1 ? C.orange : col);
    }
    return { g: c, F: F, yN: yN, yD: yD, fs: fs,
      /* کسر اول: خط کسری کشیده می‌شود؛ صورت و مخرج یا از جای داده (src) پرواز می‌کنند یا از صفر می‌شمارند */
      show: function (aN, aD, src) {
        var f = F[0]; line(f, cl(Math.max(aN, aD) * 2.5));
        if (src && src.n) hop(f.n, aN, src.n[0], src.n[1], f.x, yN, null, f.v[0], -1, f.col); else hop(f.n, aN, f.x, yN, f.x, yN, 0, f.v[0], 0, f.col);
        if (src && src.d) hop(f.d, aD, src.d[0], src.d[1], f.x, yD, null, f.v[1], 1, f.col); else hop(f.d, aD, f.x, yD, f.x, yD, 0, f.v[1], 0, f.col);
      },
      /* قدم k: aD = کمان پایین و مخرج تازه، aN = کمان بالا و صورت تازه */
      step: function (k, aD, aN) {
        var f = F[k], pf = F[k - 1], m = Math.max(aD, aN);
        if (f.eq) op(f.eq, cl(m * 4));
        if (f.aB) f.aB.set(cl(aD / .45)); if (f.aT) f.aT.set(cl(aN / .45));
        /* عدد مبدأ می‌درخشد و برچسب کمان، خودِ حساب را نشان می‌دهد: «۲۴ ÷ ۲ = ۱۲» */
        var glow = function (u) { return u > 0 && u < .62 ? Math.sin(u / .62 * Math.PI) : 0; };
        op(pf.gN, .85 * glow(aN)); op(pf.gD, .85 * glow(aD));
        calc(f.aT, aN, pf.v[0], f.opS, f.v[0]); calc(f.aB, aD, pf.v[1], f.opS, f.v[1]);
        hop(f.d, cl((aD - .4) / .6), pf.x, yD, f.x, yD, pf.v[1], f.v[1], 1, f.col);
        hop(f.n, cl((aN - .4) / .6), pf.x, yN, f.x, yN, pf.v[0], f.v[0], -1, f.col);
        line(f, cl((m - .35) / .3));
      },
      fade: function (a) { op(c, a); }
    };
  }
  /* «۱۶٪» از صورتِ کسر بلند می‌شود و سر جایش می‌نشیند */
  function flyChip(sv, p, str, o) {
    o = o || {}; var c = K.chip(sv, p, str, { size: o.size || 26, ltr: true, bg: o.bg || C.pink, fill: o.fill || '#fff', stroke: 'none' });
    return { g: c, set: function (a, x1, y1, x2, y2, h) { if (a <= 0) { op(c, 0); return; } var e = eio(a); at(c, lerp(x1, x2, e), lerp(y1, y2, e) - Math.sin(e * Math.PI) * (h == null ? 50 : h), lerp(.55, 1, e)); op(c, 1); } };
  }
  /* جدول خانه‌ای: cells به ترتیب ردیف‌به‌ردیف (از چپ)؛ rtl(i) = شمارهٔ خانه برای پر شدن از راست */
  function grid(p, x0, y0, nc, nr, cs, o) {
    o = o || {}; var c = g(p), cells = [], gp = o.gap == null ? 2 : o.gap;
    if (o.frame !== false) K.rr(c, x0 - 4, y0 - 4, nc * cs + 8 - gp, nr * cs + 8 - gp, 6, '#fff', o.stroke || '#adb5bd', 2);
    for (var r = 0; r < nr; r++) for (var q = 0; q < nc; q++) cells.push(S(c, 'rect', { x: x0 + q * cs, y: y0 + r * cs, width: cs - gp, height: cs - gp, rx: o.rx == null ? 3 : o.rx, fill: o.fill || '#f1f3f5' }));
    c.cells = cells; c.nc = nc; c.nr = nr; c.cs = cs; c.x0 = x0; c.y0 = y0;
    c.rtl = function (i) { var r = Math.floor(i / nc), q = nc - 1 - i % nc; return cells[r * nc + q]; };
    c.pos = function (r, q) { return [x0 + q * cs + (cs - gp) / 2, y0 + r * cs + (cs - gp) / 2]; };
    return c;
  }
  /* نوار n قسمتی (قسمت ۰ سمت راست، مثل خواندن فارسی) با برچسب هر قسمت */
  function bar(sv, p, x0, y, w, h, n, o) {
    o = o || {}; var c = g(p), pw = w / n, parts = [], labs = [];
    K.rr(c, x0 - 4, y - h / 2 - 4, w + 8, h + 8, 12, '#fff', o.stroke || '#495057', 3);
    for (var i = 0; i < n; i++) {
      var xx = x0 + w - (i + 1) * pw;
      parts.push(S(c, 'rect', { x: xx + 2, y: y - h / 2 + 2, width: pw - 4, height: h - 4, rx: 6, fill: o.fill || '#f1f3f5' }));
      labs.push(T(c, xx + pw / 2, y + (o.ly || 0), '', { size: o.ls || 15, ltr: true, w: 900, fill: o.lc || C.ink }));
    }
    c.parts = parts; c.labs = labs; c.pw = pw; c.cx = function (i) { return x0 + w - (i + .5) * pw; }; c.y = y; c.h = h;
    c.edge = function (i) { return x0 + w - i * pw; };
    return c;
  }
  /* آکولاد افقی که از وسط باز می‌شود */
  function brace(p, col) {
    var c = g(p), pa = S(c, 'path', { fill: 'none', stroke: col || C.violet, 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
    return { g: c, set: function (a, x1, x2, y, up) {
      if (a <= 0) { op(c, 0); return; } op(c, 1);
      var s = up ? -1 : 1, m = (x1 + x2) / 2, e = eio(a), xa = lerp(m - 9, Math.min(x1, x2), e), xb = lerp(m + 9, Math.max(x1, x2), e), h = 9 * s;
      pa.setAttribute('d', 'M' + xa.toFixed(1) + ' ' + y + ' l0 ' + h + ' L' + (m - 9) + ' ' + (y + h) + ' l9 ' + h + ' l9 ' + (-h) + ' L' + xb.toFixed(1) + ' ' + (y + h) + ' l0 ' + (-h));
    } };
  }
  /* خط قرمز رویِ یک جواب نادرست */
  function strike(p) { var c = g(p), l1 = S(c, 'line', { stroke: C.red, 'stroke-width': 5, 'stroke-linecap': 'round' }); return { g: c, set: function (a, x1, y1, x2, y2) { if (a <= 0) { op(c, 0); return; } op(c, 1); var e = eio(a); l1.setAttribute('x1', x1); l1.setAttribute('y1', y1); l1.setAttribute('x2', lerp(x1, x2, e).toFixed(1)); l1.setAttribute('y2', lerp(y1, y2, e).toFixed(1)); } }; }

  /* ───────── شروع فیلم: کارت درس ───────── */
  /* ═════════ لایهٔ «روند حل»: نقشهٔ قدم‌ها بالای صحنه + مداد معلم + دور جواب (روی همهٔ صحنه‌های پرسش) ═════════
     EX[name] = { st: [[برچسب قدم, جمله, سوزن]], pt: [[جمله, سوزن, x, y]], ans: [[جمله, سوزن, cx, cy, rx, ry]] } */
  function tAt(cx, x, i, needle) { var c0 = x.cues[i], e0 = x.ends[i]; if (c0 == null) return Infinity; return c0 + K.when(cx, i, needle) * (e0 - c0); }
  function roadmap(sv, cx, st) {
    /* قدم‌های آینده فقط دایرهٔ شماره‌دارند؛ قدم فعلی قرص نارنجی بزرگ با نامش؛ قدم‌های تمام‌شده تیک سبز و نامشان می‌مانند */
    var c = g(sv), items = [], FA = 19, FD = 15, GAP = 14;
    var head = g(c); K.rr(head, -40, -15, 80, 30, 15, C.teal); T(head, 0, 1, 'روند حل', { size: 15, fill: '#fff', w: 900 });
    st.forEach(function (s, k) {
      var it = g(c), n = fa(s[0]).length;
      var box = K.rr(it, -15, -15, 30, 30, 15, '#fff', '#ced4da', 2);
      var dot = S(it, 'circle', { cx: 0, cy: 0, r: 12, fill: '#e9ecef' });
      var num = T(it, 0, 1, String(k + 1), { size: 14, fill: '#868e96', w: 900 });
      var tick = S(it, 'path', { d: 'M-5 0 l4 4 l7 -8', fill: 'none', stroke: '#fff', 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
      var lbl = T(it, -15, 1, s[0], { size: FA, fill: '#fff', w: 900 });
      var arr = k ? S(c, 'path', { d: 'M4 -6 L-3 0 L4 6', fill: 'none', stroke: '#adb5bd', 'stroke-width': 2.5, 'stroke-linecap': 'round' }) : null;
      items.push({ g: it, box: box, dot: dot, num: num, tick: tick, lbl: lbl, arr: arr, i: s[1], n: s[2], wA: n * FA * .55 + 56, wD: n * FD * .55 + 46 });
    });
    var mk = S(c, 'path', { d: 'M-8 0 L8 0 L0 9 Z', fill: C.orange }), Y = 27;
    function wOf(it, k, act) { return k < act ? it.wD : k === act ? it.wA : 30; }
    return function (t, x) {
      var T0 = items.map(function (it) { return tAt(cx, x, it.i, it.n); });
      var show = cl((t - (T0[0] - 1.6)) / .8); op(c, show); if (show <= 0) return;
      var act = -1; T0.forEach(function (tt, k) { if (t >= tt) act = k; });
      var a = act >= 0 ? eio(cl((t - T0[act]) / .6)) : 1;
      var W = items.map(function (it, k) { return lerp(wOf(it, k, act - 1), wOf(it, k, act), a); });
      var tot = W.reduce(function (u, v) { return u + v; }, 0) + GAP * (items.length - 1), avail = 748 - 196 - 96, sc = Math.min(1, avail / tot);
      at(head, 748 - 40, Y);
      var xx = 748 - 92;
      items.forEach(function (it, k) {
        var st2 = k < act ? 2 : k === act ? 1 : 0, w = W[k], h = st2 === 1 ? 34 : 30, ent = cl((t - (T0[0] - 1.6) - k * .12) / .5);
        if (k) { at(it.arr, xx - GAP * sc / 2, Y, sc); op(it.arr, ent); it.arr.setAttribute('stroke', k <= act ? C.green : '#adb5bd'); xx -= GAP * sc; }
        var cxi = xx - w * sc / 2; xx -= w * sc; it.cx = cxi;
        var pul = st2 === 1 ? 1 + .04 * Math.sin(x.clk * 5) : 1;
        at(it.g, cxi, Y + (1 - eo(ent)) * -14, sc * pul); op(it.g, ent);
        it.box.setAttribute('x', (-w / 2).toFixed(1)); it.box.setAttribute('width', w.toFixed(1)); it.box.setAttribute('y', -h / 2); it.box.setAttribute('height', h); it.box.setAttribute('rx', h / 2);
        fillc(it.box, st2 === 1 ? C.orange : st2 === 2 ? '#d3f9d8' : '#fff'); it.box.setAttribute('stroke', st2 === 1 ? '#e8590c' : st2 === 2 ? '#69db7c' : '#ced4da');
        at(it.dot, w / 2 - 15, 0); at(it.num, w / 2 - 15, 0); at(it.tick, w / 2 - 15, 0);
        fillc(it.dot, st2 === 1 ? '#fff' : st2 === 2 ? C.green : '#e9ecef'); fillc(it.num, st2 === 1 ? '#e8590c' : '#868e96');
        op(it.num, st2 === 2 ? 0 : 1); op(it.tick, st2 === 2 ? 1 : 0);
        var lw = st2 === 0 ? 0 : (k === act ? a : k === act - 1 ? 1 : 1);
        it.lbl.setAttribute('font-size', st2 === 1 ? FA : FD); fillc(it.lbl, st2 === 1 ? '#fff' : C.green); op(it.lbl, st2 === 0 ? 0 : cl((lw - .5) * 2));
      });
      if (act < 0) { op(mk, 0); return; }
      at(mk, items[act].cx, Y + 22 + Math.sin(x.clk * 6) * 2); op(mk, a);
    };
  }
  /* مداد معلم: نوکش روی چیزی است که الان درباره‌اش حرف می‌زنیم؛ با رسیدن، یک ضربهٔ موجی می‌زند */
  function pencil(sv, cx, pts) {
    var c = g(sv), body = g(c, { transform: 'rotate(34)' });
    S(body, 'ellipse', { cx: 0, cy: 6, rx: 10, ry: 4, fill: '#000', opacity: .12, transform: 'rotate(-34)' });
    S(body, 'path', { d: 'M0 0 L-8 -20 L8 -20 Z', fill: '#f4d19b', stroke: '#c0873f', 'stroke-width': 1.5, 'stroke-linejoin': 'round' });
    S(body, 'path', { d: 'M0 0 L-3 -7 L3 -7 Z', fill: '#343a40' });
    K.rr(body, -8, -78, 16, 58, 2, '#fcc419', '#e67700', 1.5); S(body, 'line', { x1: -2.7, y1: -78, x2: -2.7, y2: -20, stroke: '#f59f00', 'stroke-width': 1.5 }); S(body, 'line', { x1: 2.7, y1: -78, x2: 2.7, y2: -20, stroke: '#ffe066', 'stroke-width': 1.5 });
    K.rr(body, -8.5, -88, 17, 11, 2, '#adb5bd', '#868e96', 1.5); K.rr(body, -8, -100, 16, 13, 5, '#f783ac', '#d6336c', 1.5);
    var rip = S(sv, 'circle', { r: 8, fill: 'none', stroke: C.pink, 'stroke-width': 3 }), rip2 = S(sv, 'circle', { r: 8, fill: 'none', stroke: C.orange, 'stroke-width': 2 });
    sv.appendChild(c);
    return function (t, x) {
      var T0 = pts.map(function (p) { return tAt(cx, x, p[0], p[1]); }), k = -1;
      T0.forEach(function (tt, j) { if (t >= tt) k = j; });
      if (k < 0) { op(c, 0); op(rip, 0); op(rip2, 0); return; }
      var p = pts[k], q = k ? pts[k - 1] : [0, 0, p[2] + 60, p[3] - 70], a = eio(cl((t - T0[k]) / .75));
      var hop = Math.sin(a * Math.PI) * -36, bob = a >= 1 ? Math.sin(x.clk * 3) * 2.5 : 0;
      var X = lerp(q[2], p[2], a), Y = lerp(q[3], p[3], a) + hop + bob;
      var fade = p[4] === 'hide' ? 1 - cl((t - T0[k]) / .5) : cl((t - T0[0]) / .4);
      var rest = cl((t - T0[k] - 2.4) / .6); at(c, X, Y, .8); op(c, fade * (1 - .7 * rest));
      var r = cl((t - T0[k] - .7) / .65);
      if (r > 0 && r < 1 && p[4] !== 'hide') { rip.setAttribute('cx', p[2]); rip.setAttribute('cy', p[3]); rip.setAttribute('r', (6 + 26 * eo(r)).toFixed(1)); op(rip, 1 - r); rip2.setAttribute('cx', p[2]); rip2.setAttribute('cy', p[3]); rip2.setAttribute('r', (4 + 14 * eo(r)).toFixed(1)); op(rip2, (1 - r) * .8); }
      else { op(rip, 0); op(rip2, 0); }
    };
  }
  /* دور جواب: مثل معلم که با ماژیک دور جواب خط می‌کشد */
  function loops(sv, cx, ans) {
    var L = ans.map(function (a) {
      var rx = a[4] > 50 ? a[4] * 1.1 : a[4], ry = a[5], d = 'M' + (rx * .95) + ' ' + (-ry * .25) + ' C' + (rx * 1.05) + ' ' + (ry * 1.1) + ' ' + (-rx * 1.1) + ' ' + (ry * 1.15) + ' ' + (-rx) + ' 0 C' + (-rx * 1.05) + ' ' + (-ry * 1.2) + ' ' + (rx * 1.15) + ' ' + (-ry * 1.25) + ' ' + (rx * 1.02) + ' ' + (ry * .35);
      var c = g(sv), pa = S(c, 'path', { d: d, fill: 'none', stroke: a[7] || C.pink, 'stroke-width': 4.5, 'stroke-linecap': 'round', opacity: .95 });
      var len = 4.2 * (rx + ry) * 1.1; pa.setAttribute('stroke-dasharray', len.toFixed(0)); at(c, a[2], a[3], 1, a[8] != null ? a[8] : -4);
      return { c: c, pa: pa, len: len, a: a };
    });
    return function (t, x) {
      L.forEach(function (o) { var u = cl((t - tAt(cx, x, o.a[0], o.a[1])) / .8), hd = o.a[6] != null && x.cues[o.a[6]] != null ? 1 - cl((t - x.cues[o.a[6]]) / .5) : 1; op(o.c, u > 0 ? hd : 0); o.pa.setAttribute('stroke-dashoffset', (o.len * (1 - eio(u))).toFixed(1)); });
    };
  }
  function enhance(A, name, ex) {
    var orig = A[name]; if (!orig) return;
    A[name] = function (sv, cx) {
      var f = orig(sv, cx), lp = ex.ans ? loops(sv, cx, ex.ans) : null, rm = ex.st ? roadmap(sv, cx, ex.st) : null, pc = ex.pt ? pencil(sv, cx, ex.pt) : null;
      return function (t, P, x) { f(t, P, x); if (lp) lp(t, x); if (rm) rm(t, x); if (pc) pc(t, x); };
    };
  }

    function solve(A, EX) { Object.keys(EX).forEach(function (k) { enhance(A, k, EX[k]); }); }
    return { Wf: Wf, wb: wb, wt: wt, txt: txt, setT: setT, fillc: fillc, roll: roll, ch: ch, lab: lab, bAt: bAt, qs: qs, fchain: fchain, flyChip: flyChip,
      grid: grid, bar: bar, brace: brace, strike: strike, tAt: tAt, roadmap: roadmap, pencil: pencil, loops: loops, solve: solve };
  }

  var K = { NS: NS, when: when, build: build, buildStr: buildStr, flow: flow, fly: fly, slider: slider, dmul: dmul, C: C, fa: fa, S: S, g: g, at: at, op: op, pop: pop, rise: rise, defs: defs, grad: grad, shadow: shadow, T: T, rr: rr, card: card, chip: chip,
    frac: frac, digits: digits, arc: arc, burst: burst, check: check, kid: kid, bubble: bubble, art: art, board: board, qmark: qmark, sun: sun, qscene: qscene,
    cl: cl, eio: eio, eo: eo, back: back, lerp: lerp, seg: seg, tools: tools };
  G.MATHFILM_KIT = K;
  if (G.MATHFILM && G.MATHFILM._kit) G.MATHFILM._kit(K);
})(typeof window !== 'undefined' ? window : this);
