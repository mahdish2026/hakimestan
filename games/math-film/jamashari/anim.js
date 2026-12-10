/*!
 * math-film/jamashari/anim.js — پویانمایی صحنه‌های فیلم «جمع عددهای اعشاری» (صفحه‌های ۱۳۹ تا ۱۴۲ ریاضی پنجم)
 * قاعدهٔ تازه: عکس فقط برای مدل واقعی (زعفران، ترازو)؛ بقیهٔ صحنه‌ها اول تصویر پرسش کتاب (artBook) و بعد پویانمایی.
 * هیچ چیز یکهو نه: جهش‌های بزرگ و کوچک روی محور شمرده می‌شوند؛ رقم‌ها در جدول ارزش مکانی می‌نشینند؛ جمع ستون‌به‌ستون
 * با چراغ روی ستون، حاصل که پیدا می‌شود و «یکی» که پرواز می‌کند و گوشهٔ ستون بعد می‌نشیند؛ حدس تقریبی پیش از هر جمع.
 */
MATHFILM.anims(function (K) {
  'use strict';
  var C = K.C, g = K.g, S = K.S, T = K.T, at = K.at, op = K.op, pop = K.pop, cl = K.cl, eio = K.eio, eo = K.eo, lerp = K.lerp;
  var A = {};
  var TB = K.tools(), Wf = TB.Wf, wb = TB.wb, setT = TB.setT, fillc = TB.fillc, ch = TB.ch, lab = TB.lab, bAt = TB.bAt, qs = TB.qs, roll = TB.roll;
  var GOLD = '#ffd43b', BLUE = '#1c7ed6', ORA = '#f76707', GRN = '#2b8a3e', PNK = '#e64980', PUR = '#7048e8', RED = '#e03131', INK = '#343a40', TEAL = '#0ca678', SKY = '#1098ad';
  var LBLU = '#74c0fc', LGRN = '#8ce99a', LORA = '#ffc078', LPNK = '#faa2c1', LPUR = '#b197fc', LYEL = '#ffe066';

  function Wm(cx) { var W = Wf(cx), m = {}; return function (i, n, off) { var k = i + '|' + n + '|' + (off || 0); if (!(k in m)) m[k] = W(i, n, off); return m[k]; }; }
  function PPf(P, W) { return function (i, n, d, off) { return P(i, typeof n === 'string' ? W(i, n, off) : (n || 0), d); }; }
  function glow(u) { return u > 0 && u < 1 ? Math.sin(u * Math.PI) : 0; }
  function f1(v) { return (+v).toFixed(1); }

  /* ───── اجزای رسم ───── */
  function ln(p, col, w, dash) { var e = S(p, 'line', { stroke: col || INK, 'stroke-width': w || 4, 'stroke-linecap': 'round', 'stroke-dasharray': dash || null }); op(e, 0); return e; }
  function lnSet(e, a, x1, y1, x2, y2) { if (a <= 0) { op(e, 0); return; } op(e, 1); var u = eio(a); e.setAttribute('x1', f1(x1)); e.setAttribute('y1', f1(y1)); e.setAttribute('x2', f1(lerp(x1, x2, u))); e.setAttribute('y2', f1(lerp(y1, y2, u))); }
  function nl(p, s, col, size) { var e = T(p, 0, 0, s, { size: size || 20, w: 900, fill: col || INK, stroke: '#fff', sw: 5, ltr: true }); op(e, 0); return e; }
  function nr(p, s, col, size) { var e = T(p, 0, 0, s, { size: size || 20, w: 900, fill: col || INK, stroke: '#fff', sw: 5 }); op(e, 0); return e; }
  function put(e, x, y, a, sc) { if (a <= 0) { op(e, 0); return e; } at(e, x, y, sc == null ? .6 + .4 * eo(cl(a * 1.5)) : sc); op(e, cl(a * 2)); return e; }
  function dotE(p, col, r) { var e = S(p, 'circle', { r: r || 7, fill: col || PNK, stroke: '#fff', 'stroke-width': 2.5 }); op(e, 0); return e; }
  function eqc(sv, p, s, col, sz) { return ch(sv, p, s, { size: sz || 19, bg: '#fff', fill: col || INK, stroke: col || '#ced4da' }); }
  function pc(sv, p, s, col, bg, sz) { return lab(sv, p, s, { size: sz || 17, bg: bg || '#fff', fill: col || INK, stroke: col || '#ced4da' }); }
  function chipAt(el, x, y, a, out) { pop(el, x, y, cl(a) * (out == null ? 1 : 1 - cl(out))); }
  function tick(p, s) { return K.check(p, s || .8); }
  function cross(p, s) {
    var c = g(p); S(c, 'circle', { r: 20 * (s || 1), fill: RED });
    S(c, 'path', { d: 'M-8 -8 L8 8 M8 -8 L-8 8', stroke: '#fff', 'stroke-width': 5, 'stroke-linecap': 'round', transform: s ? 'scale(' + s + ')' : null });
    return c;
  }
  function think(sv, L) { var q = K.qmark(sv, L); return function (x, sh, X, Y) { pop(q, X || 640, Y || 300, (x.wait ? 1 : 0) * sh); }; }
  function halo(p, col, w) { var e = S(p, 'rect', { fill: 'none', stroke: col || GOLD, 'stroke-width': w || 5, rx: 10 }); op(e, 0); return e; }
  function haloAt(e, x, y, w, h, a) { if (a <= 0) { op(e, 0); return; } e.setAttribute('x', f1(x - w / 2)); e.setAttribute('y', f1(y - h / 2)); e.setAttribute('width', f1(w)); e.setAttribute('height', f1(h)); op(e, a); }
  /* پیکان کوچک رو به پایین (مثل پیکان‌های کتاب) که نوکش روی (x،y) است */
  function arrE(p, col) { var e = S(p, 'path', { d: 'M0 0 L-9 -14 L-3.5 -14 L-3.5 -30 L3.5 -30 L3.5 -14 L9 -14 Z', fill: col || RED, stroke: '#fff', 'stroke-width': 1.5 }); op(e, 0); return e; }
  function arrAt(e, x, y, a) { if (a <= 0) { op(e, 0); return; } at(e, x, y - (1 - eo(a)) * 26); op(e, cl(a * 2)); }

  /* ───── نوار n قسمتی از چپ به راست ─────
     o: {x, y, w, h, n, col, fill, unit: قسمت در هر واحد (خط پررنگ و عدد زیرش)}
     set(aBox, aDiv, k): قاب ← تقسیم‌ها از چپ به راست ← k قسمت رنگی (کسری = قسمت آخر در حال پر شدن) */
  function strip(p, o) {
    var c = g(p), pw = o.w / o.n, parts = [], divs = [], labs = [];
    var box = K.rr(c, o.x, o.y - o.h / 2, o.w, o.h, 6, '#fff', o.stroke || INK, 2.5);
    for (var i = 0; i < o.n; i++) parts.push(S(c, 'rect', { x: f1(o.x + i * pw + 1.5), y: f1(o.y - o.h / 2 + 1.5), width: f1(Math.max(0, pw - 3)), height: o.h - 3, rx: 3, fill: o.col || LBLU }));
    var hat = S(c, 'path', { fill: 'none', stroke: o.hcol || INK, 'stroke-width': 2 }); op(hat, 0);
    for (var j = 1; j < o.n; j++) { var big = o.unit && j % o.unit === 0; divs.push(S(c, 'line', { x1: f1(o.x + j * pw), x2: f1(o.x + j * pw), y1: f1(o.y - o.h / 2 - (big ? 7 : 0)), y2: f1(o.y + o.h / 2 + (big ? 7 : 0)), stroke: big ? INK : '#495057', 'stroke-width': big ? 3 : 1.6 })); }
    if (o.unit) for (var u = 0; u * o.unit <= o.n; u++) labs.push(T(c, o.x + u * o.unit * pw, o.y + o.h / 2 + 18, String(u), { size: o.ls || 18, w: 900, fill: INK, ltr: true }));
    op(c, 0);
    return { g: c, pw: pw, X: function (k) { return o.x + k * pw; }, y: o.y, h: o.h,
      set: function (aBox, aDiv, k, col) {
        if (aBox <= 0) { op(c, 0); return; } op(c, cl(aBox * 2));
        box.setAttribute('width', f1(o.w * eio(aBox)));
        divs.forEach(function (d, i) { op(d, cl(aDiv * (o.n - 1) - i + .5)); });
        labs.forEach(function (l, i) { op(l, cl(aDiv * 1.5 - i * .3)); });
        parts.forEach(function (r, i) { var f = cl((k || 0) - i); op(r, f > 0 ? 1 : 0); if (f > 0) r.setAttribute('width', f1(Math.max(0, (pw - 3) * f))); if (col) fillc(r, col); });
      },
      /* هاشور روی k قسمت اول */
      hatch: function (k) {
        if (k <= 0) { op(hat, 0); return; } op(hat, 1); var x1 = o.x + k * pw, d = '', y0 = o.y - o.h / 2, y1 = o.y + o.h / 2;
        for (var xx = o.x - o.h; xx < x1; xx += 9) { var a0 = Math.max(xx, o.x), a1 = Math.min(xx + o.h, x1); if (a1 <= a0) continue; d += 'M' + f1(a0) + ' ' + f1(y1 - (a0 - xx)) + ' L' + f1(a1) + ' ' + f1(y1 - (a1 - xx)) + ' '; }
        hat.setAttribute('d', d); void y0;
      } };
  }
  /* ───── پرش‌ها: کمان‌های کوچک پشت سر هم با شمارهٔ ۱، ۲، ۳… ─────  set(u, X(k), y, n, col): u از ۰ تا n */
  function hops(p, max, col, lab) {
    var c = g(p), arcs = [], nums = [];
    for (var i = 0; i < max; i++) { arcs.push(S(c, 'path', { fill: 'none', stroke: col || ORA, 'stroke-width': 3, 'stroke-linecap': 'round' })); nums.push(T(c, 0, 0, lab ? lab(i) : String(i + 1), { size: 15, w: 900, fill: col || ORA, stroke: '#fff', sw: 4, ltr: true })); }
    var hd = S(c, 'circle', { r: 5, fill: col || ORA, stroke: '#fff', 'stroke-width': 2 });
    op(c, 0);
    return { g: c, set: function (u, X, y, n, fade, hgt) {
      if (u <= 0 || fade === 0) { op(c, 0); return; } op(c, fade == null ? 1 : fade);
      for (var i = 0; i < max; i++) {
        var f = i < n ? cl(u - i) : 0; if (f <= 0) { op(arcs[i], 0); op(nums[i], 0); continue; }
        var x1 = X(i), x2 = X(i + 1), h = hgt || Math.min(34, Math.max(14, Math.abs(x2 - x1) * .7)), m = (x1 + x2) / 2, e = eio(f), pts = [];
        for (var s = 0; s <= 12; s++) { var tt = s / 12 * e, bx = (1 - tt) * (1 - tt) * x1 + 2 * (1 - tt) * tt * m + tt * tt * x2, by = (1 - tt) * (1 - tt) * y + 2 * (1 - tt) * tt * (y - h * 2) + tt * tt * y; pts.push(f1(bx) + ' ' + f1(by)); }
        arcs[i].setAttribute('d', 'M' + pts.join(' L')); op(arcs[i], 1);
        at(nums[i], m, y - h - 10); op(nums[i], f >= 1 ? 1 : 0);
        if (i === Math.min(n, Math.ceil(u)) - 1) { var last = pts[pts.length - 1].split(' '); at(hd, +last[0], +last[1]); op(hd, f < 1 ? 1 : 0); }
      }
    } };
  }
  /* ───── محور عددی ─────  o: {x0, x1, y, n: تعداد قسمت کوچک, major: هر چند قسمت یک خط بلند, labs: function(k) → متن یا null, col, size} */
  function axisN(p, o) {
    var c = g(p), base = S(c, 'line', { y1: o.y, y2: o.y, x1: o.x0 - 10, stroke: o.col || INK, 'stroke-width': 3, 'stroke-linecap': 'round' }), tk = [], lb = [];
    var hd = S(c, 'path', { d: 'M0 -7 L12 0 L0 7 Z', fill: o.col || INK }), dx = (o.x1 - o.x0) / o.n;
    for (var k = 0; k <= o.n; k++) {
      var big = o.major ? k % o.major === 0 : true, mid = o.half && k % o.half === 0;
      tk.push(S(c, 'line', { x1: f1(o.x0 + k * dx), x2: f1(o.x0 + k * dx), y1: o.y - (big ? 12 : mid ? 9 : 6), y2: o.y + (big ? 12 : mid ? 9 : 6) * (o.below === false ? 0 : 1), stroke: big ? (o.tcol || INK) : (o.mcol || '#868e96'), 'stroke-width': big ? 2.6 : 1.4 }));
      var s = o.labs ? o.labs(k) : null; lb.push(s != null ? T(c, o.x0 + k * dx, o.y + (o.ly || 28), s, { size: o.size || 17, w: 900, fill: o.lcol || INK, ltr: true }) : null);
    }
    op(c, 0);
    return { g: c, X: function (k) { return o.x0 + k * dx; }, dx: dx, y: o.y,
      set: function (aB, aT, aL) {
        if (aB <= 0) { op(c, 0); return; } op(c, cl(aB * 3));
        var xe = lerp(o.x0, o.x1 + 24, eio(aB)); base.setAttribute('x2', f1(xe)); at(hd, xe, o.y); 
        tk.forEach(function (t, k) { op(t, cl((aT * (o.n + 4) - k))); });
        lb.forEach(function (l, k) { if (l) op(l, cl(((aL == null ? aT : aL) * (o.n + 4) - k))); });
      } };
  }
  /* ───── مربع واحد: ۱۰ نوار عمودی (دهم)، هر نوار ۱۰ خانه (صدم) ─────
     set(aBox, aCol, aRow, nh, col): nh = تعداد صدم‌های رنگی (نوار به نوار از چپ، در هر نوار از بالا) */
  function usq(p, x, y, s, o) {
    o = o || {}; var c = g(p), cs = s / 10, fills = [], cols = [], rows = [];
    var bg = K.rr(c, x, y, s, s, 2, '#fff', 'none', 0);
    for (var i = 0; i < 10; i++) fills.push(S(c, 'rect', { x: f1(x + i * cs), y: y, width: f1(cs), height: s, fill: o.col || LBLU }));
    var part = S(c, 'rect', { width: f1(cs), fill: o.col || LBLU });
    for (var j = 1; j < 10; j++) cols.push(S(c, 'line', { x1: f1(x + j * cs), x2: f1(x + j * cs), y1: y, y2: y + s, stroke: '#495057', 'stroke-width': 1.5 }));
    for (var r = 1; r < 10; r++) rows.push(S(c, 'line', { x1: x, x2: x + s, y1: f1(y + r * cs), y2: f1(y + r * cs), stroke: '#868e96', 'stroke-width': 1 }));
    var fr = K.rr(c, x, y, s, s, 2, 'none', INK, 3);
    op(c, 0);
    return { g: c, cs: cs, x: x, y: y, s: s,
      cell: function (k) { return [x + Math.floor(k / 10) * cs + cs / 2, y + (k % 10) * cs + cs / 2]; },
      colX: function (i) { return x + i * cs + cs / 2; },
      set: function (aBox, aCol, aRow, nh, col) {
        if (aBox <= 0) { op(c, 0); return; } op(c, cl(aBox * 2)); at(c, 0, 0);
        cols.forEach(function (l, i) { op(l, cl(aCol * 10 - i)); }); rows.forEach(function (l, i) { op(l, cl(aRow * 10 - i)); });
        nh = nh || 0; var full = Math.floor(nh / 10 + 1e-6), rem = nh - full * 10;
        fills.forEach(function (f, i) { op(f, i < full ? 1 : 0); if (col) fillc(f, col); });
        if (rem > .001 && full < 10) { op(part, 1); part.setAttribute('x', f1(x + full * cs)); part.setAttribute('y', y); part.setAttribute('height', f1(rem * cs)); if (col) fillc(part, col); } else op(part, 0);
      } };
  }
  /* ───── جدول ارزش مکانی ─────  o: {x, y, cw, hh, rh, rows, cols: [نام…], dot: ممیز بعد از ستون شمارهٔ dot, hcol} */
  function pvt(sv, p, o) {
    var c = g(p), n = o.cols.length, cl2 = [];
    o.cols.forEach(function (nmS, i) {
      var cc = g(c), x = o.x + i * o.cw;
      K.rr(cc, x + 2, o.y, o.cw - 4, o.hh, 8, o.hcol ? o.hcol[i] : '#ffd8a8', 'none', 0);
      T(cc, x + o.cw / 2, o.y + o.hh / 2 + 1, nmS, { size: o.hs || 17, w: 900, fill: '#5c3d00' });
      for (var r = 0; r < (o.rows || 1); r++) K.rr(cc, x + 2, o.y + o.hh + 4 + r * (o.rh + 4), o.cw - 4, o.rh, 8, '#fff3bf', '#fab005', 1.5);
      op(cc, 0); cl2.push(cc);
    });
    var dot = o.dot != null ? S(c, 'line', { stroke: RED, 'stroke-width': 3.5, 'stroke-linecap': 'round' }) : null;
    if (dot) { var xd = o.x + (o.dot + 1) * o.cw; dot.setAttribute('x1', xd - 5); dot.setAttribute('x2', xd + 5); dot.setAttribute('y1', o.y + o.hh + 4 + (o.rows || 1) * (o.rh + 4) - 8); dot.setAttribute('y2', o.y + o.hh + 8); op(dot, 0); }
    return { g: c, X: function (i) { return o.x + i * o.cw + o.cw / 2; }, Y: function (r) { return o.y + o.hh + 4 + r * (o.rh + 4) + o.rh / 2; }, hy: o.y + o.hh / 2,
      /* a[i]: پیدا شدن ستون i (از بالا یا از راست سُر می‌خورد) */
      set: function (aCols, aDot, slide) {
        cl2.forEach(function (cc, i) { var a = typeof aCols === 'number' ? aCols : (aCols[i] || 0); if (a <= 0) { op(cc, 0); return; } op(cc, cl(a * 2)); at(cc, slide && slide[i] ? (1 - eo(a)) * 120 : 0, slide && slide[i] ? 0 : (1 - eo(a)) * -16); });
        if (dot) op(dot, aDot || 0);
      } };
  }
  /* رقم پرنده: از (x1،y1) با کمان به (x2،y2) */
  function flyTo(e, x1, y1, x2, y2, a, h, keep) {
    if (a <= 0) { op(e, keep ? 1 : 0); if (keep) at(e, x1, y1); return; } var u = eio(a);
    at(e, lerp(x1, x2, u), lerp(y1, y2, u) - Math.sin(u * Math.PI) * (h == null ? 40 : h), 1 + .25 * Math.sin(u * Math.PI)); op(e, 1);
  }
  /* ذره‌بین (عدسی + دسته) */
  function lensE(p, r) {
    var c = g(p); S(c, 'circle', { r: r, fill: 'rgba(165,216,255,.28)', stroke: '#c99a2e', 'stroke-width': 6 });
    S(c, 'path', { d: 'M' + (-r * .5) + ' ' + (-r * .45) + ' Q' + (-r * .3) + ' ' + (-r * .72) + ' 0 ' + (-r * .75), fill: 'none', stroke: '#fff', 'stroke-width': 4, 'stroke-linecap': 'round' });
    var hd = g(c, { transform: 'rotate(-45)' }); K.rr(hd, -5, -r - 52, 10, 50, 4, '#8d5524', '#5c3d00', 1.5);
    op(c, 0); return c;
  }
  /* مخروط بزرگ‌نمایی: از پاره‌خط کوچک [xa،xb] روی y1 به پاره‌خط بزرگ [Xa،Xb] روی y2 */
  function zoomC(p, col) {
    var c = g(p), f = S(c, 'path', { fill: col || 'rgba(151,117,250,.16)' }), l1 = ln(c, '#4dabf7', 2.2, '6 5'), l2 = ln(c, '#4dabf7', 2.2, '6 5'); op(c, 0);
    return { g: c, set: function (a, xa, xb, y1, Xa, Xb, y2) {
      if (a <= 0) { op(c, 0); return; } op(c, 1); var u = eio(a), ya = lerp(y1, y2, u), XA = lerp(xa, Xa, u), XB = lerp(xb, Xb, u);
      f.setAttribute('d', 'M' + f1(xa) + ' ' + f1(y1) + ' L' + f1(xb) + ' ' + f1(y1) + ' L' + f1(XB) + ' ' + f1(ya) + ' L' + f1(XA) + ' ' + f1(ya) + ' Z');
      lnSet(l1, 1, xa, y1, XA, ya); lnSet(l2, 1, xb, y1, XB, ya);
    } };
  }
  /* عدد با رقم‌های جدا (برای پرواز رقم‌ها به جدول): پوسته‌ای روی K.digits */
  function dnum(p, s, o) { var d = K.digits(p, s, o || {}); op(d, 0); return d; }
  function dpos(d, k, x, y) { return [x + d.chars[k].x, y]; }
  /* آکولاد عمودی در x، از y1 تا y2، نوکش رو به راست */
  function vbrace(p, col) {
    var e = S(p, 'path', { fill: 'none', stroke: col || PUR, 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }); op(e, 0);
    return { g: e, set: function (a, x, y1, y2) {
      if (a <= 0) { op(e, 0); return; } op(e, 1); var m = (y1 + y2) / 2, u = eio(a), ya = lerp(m - 8, Math.min(y1, y2), u), yb = lerp(m + 8, Math.max(y1, y2), u);
      e.setAttribute('d', 'M' + x + ' ' + f1(ya) + ' l9 0 L' + (x + 9) + ' ' + f1(m - 8) + ' l9 8 l-9 8 L' + (x + 9) + ' ' + f1(yb) + ' l-9 0');
    } };
  }

  /* پیشرفت خطی بین دو «سوزن» در جملهٔ i (برای شمردن هم‌گام با «یک، دو، سه…») */
  function spanT(cx, t, x, i, n1, n2, d1) {
    var c0 = x.cues[i], e0 = x.ends[i]; if (c0 == null) return 0;
    var a = c0 + K.when(cx, i, n1) * (e0 - c0), b = n2 ? c0 + K.when(cx, i, n2) * (e0 - c0) : a + (d1 || 1.5);
    return cl((t - a) / Math.max(.3, b - a));
  }
  /* کسر یا عدد مخلوط عمودی (مثل کتاب) */
  function fracE(p, w, n, d, col, fs) {
    var c = g(p), f = K.frac(c, n, d, { size: fs || 20, fill: col || INK });
    if (w) { T(c, -f.__w / 2 - (fs || 20) * .45, 2, w, { size: (fs || 20) * 1.15, w: 900, fill: col || INK, ltr: true }); at(f, (fs || 20) * .15, 0); }
    op(c, 0); return c;
  }
  function stopW(p) { var c = g(p); S(c, 'circle', { r: 30, fill: '#fff', stroke: INK, 'stroke-width': 4 }); K.rr(c, -6, -42, 12, 9, 3, INK); S(c, 'line', { x1: 0, y1: 0, x2: 0, y2: -22, stroke: RED, 'stroke-width': 3.5, 'stroke-linecap': 'round', transform: 'rotate(140)' }); S(c, 'circle', { r: 3.5, fill: INK }); return c; }
  function scaleI(p) { var c = g(p); K.rr(c, -32, 4, 64, 28, 6, '#adb5bd', INK, 2.5); S(c, 'path', { d: 'M-34 0 Q0 18 34 0 Z', fill: '#ffd43b', stroke: INK, 'stroke-width': 2.5 }); S(c, 'circle', { cx: -8, cy: -6, r: 9, fill: RED }); S(c, 'circle', { cx: 9, cy: -7, r: 9, fill: '#fd7e14' }); return c; }
  function rulerI(p) { var c = g(p); K.rr(c, -38, -12, 76, 24, 3, '#ffe8a3', '#e0b04a', 2); for (var i = 0; i <= 15; i++) S(c, 'line', { x1: -34 + i * 4.5, x2: -34 + i * 4.5, y1: -12, y2: i % 5 ? -6 : -1, stroke: '#7a4b00', 'stroke-width': i % 5 ? .9 : 1.6 }); return c; }


  /* ═════════ ابزارهای تازهٔ این فیلم ═════════ */
  /* رقم‌های یک عدد در ستون‌ها: dot = شمارهٔ ستون یکان (ممیز بعد از آن) */
  function digs(str, nc, dot) {
    var a = String(str).split('.'), ip = a[0], fp = a[1] || '', out = [], c;
    for (c = 0; c < nc; c++) out.push('');
    for (var k = 0; k < ip.length; k++) { c = dot - (ip.length - 1 - k); if (c >= 0) out[c] = ip.charAt(k); }
    for (var j = 0; j < fp.length; j++) if (dot + 1 + j < nc) out[dot + 1 + j] = fp.charAt(j);
    return out;
  }
  /* ───── جمع ستونی در جدول ارزش مکانی ─────
     o: {x, y, cw, hh, rh, cols, dot, rows: ['13.001', …], res: '50.000', fs}
     set(aT, aDot, aRow[], zero[], aBar) ؛ out(c, a) رقم حاصل ؛ carry(c, a) «یکی» از ستون c به ستون c−1 ؛ hl(c, a) چراغ ستون */
  function colAdd(sv, p, o) {
    var n = o.rows.length, nc = o.cols.length, fs = o.fs || 26, rh = o.rh || 40, hh = o.hh || 32;
    var tb = pvt(sv, p, { x: o.x, y: o.y, cw: o.cw, hh: hh, rh: rh, rows: n + 1, cols: o.cols, dot: o.dot, hs: o.hs || 15, hcol: o.hcol });
    var hl = halo(p, ORA, 4), bar = ln(p, INK, 3.5), plus = nl(p, '+', INK, 30);
    var D = [], R = [], Cy = [], r, c;
    for (r = 0; r < n; r++) { D.push([]); for (c = 0; c < nc; c++) D[r].push(nl(p, '', INK, fs)); }
    for (c = 0; c < nc; c++) { R.push(nl(p, '', GRN, fs + 2)); Cy.push(nl(p, '1', ORA, 16)); }
    var rows = o.rows.map(function (s) { return digs(s, nc, o.dot); }), res = digs(o.res || '', nc, o.dot);
    var yB = function () { return tb.Y(n - 1) + rh / 2 + 2; };
    var me = { tb: tb, n: n, nc: nc, rows: rows, res: res, D: D, R: R, Cy: Cy,
      cyX: function (c) { return tb.X(c) + o.cw / 2 - 12; }, cyY: function () { return tb.Y(0) - rh / 2 + 10; },
      set: function (aT, aDot, aRow, zero, aBar) {
        tb.set(aT, aDot);
        lnSet(bar, aBar || 0, o.x, yB(), o.x + nc * o.cw, yB()); put(plus, o.x - 18, tb.Y(n - 1), aBar || 0, 1);
        for (var r = 0; r < n; r++) for (var c = 0; c < nc; c++) {
          var s = rows[r][c], z = !s && c > o.dot && zero && zero[r] > 0, e = D[r][c];
          setT(e, s || (z ? '0' : '')); fillc(e, s ? (o.rcol ? o.rcol[r] : INK) : '#adb5bd');
          put(e, tb.X(c), tb.Y(r), s ? cl(((aRow && aRow[r]) || 0) * (nc + 1) - c) : (z ? zero[r] : 0), 1);
        }
      },
      out: function (c, a, s) { var e = R[c]; setT(e, s != null ? s : res[c]); fillc(e, GRN); put(e, tb.X(c), tb.Y(n), a); },
      carry: function (c, a) { var e = Cy[c - 1]; if (a <= 0) { op(e, 0); return; } flyTo(e, tb.X(c), tb.Y(n), me.cyX(c - 1), me.cyY(), a, 70); },
      hl: function (c, a) { haloAt(hl, tb.X(c), (tb.Y(0) + tb.Y(n)) / 2, o.cw - 2, (n + 1) * (rh + 4) + 4, a); },
      X: function (c) { return tb.X(c); }, Y: function (r) { return tb.Y(r); }, bottom: function () { return tb.Y(n) + rh / 2; }
    };
    return me;
  }
  /* همهٔ حاصل‌های یک جمع ستونی، ستون‌به‌ستون از راست (zs = [[ستون, جمله, سوزن]] ؛ ستونی که ده یا بیشتر شد carry دارد) */
  function colRun(A2, p, steps, carries) {
    steps.forEach(function (s) { A2.out(s[0], p(s[1], s[2], .6, s[3] || 0)); });
    (carries || []).forEach(function (s) { A2.carry(s[0], p(s[1], s[2], 1.1, s[3] || 0)); });
  }
  /* تکه‌چوب (چوب پرده) از x1 تا x2 */
  function rodE(p, col) {
    var c = g(p), r = K.rr(c, 0, -9, 10, 18, 9, col || '#c08552', '#7f5539', 2);
    var k1 = S(c, 'circle', { r: 11, fill: '#ffd43b', stroke: '#b08900', 'stroke-width': 2 }), k2 = S(c, 'circle', { r: 11, fill: '#ffd43b', stroke: '#b08900', 'stroke-width': 2 });
    op(c, 0);
    return { g: c, set: function (a, x1, x2, y) { if (a <= 0) { op(c, 0); return; } op(c, cl(a * 2)); var xe = lerp(x1, x2, eio(cl(a))); at(c, 0, y); r.setAttribute('x', f1(x1)); r.setAttribute('width', f1(Math.max(2, xe - x1))); at(k1, x1, 0); at(k2, xe, 0); } };
  }
  /* کمان بزرگ از x1 به x2 بالای خط y (برای عدد اول روی محور) */
  function bigArc(p, col, w) {
    var e = S(p, 'path', { fill: 'none', stroke: col || PNK, 'stroke-width': w || 3.5, 'stroke-linecap': 'round' }), hd = S(p, 'path', { d: 'M0 0 L-11 -6 L-11 6 Z', fill: col || PNK }); op(e, 0); op(hd, 0);
    return { set: function (a, x1, x2, y, h) {
      if (a <= 0) { op(e, 0); op(hd, 0); return; } op(e, 1); op(hd, 1); var u = eio(cl(a)), pts = [], bx, by, px = x1, py = y;
      for (var s = 0; s <= 24; s++) { var tt = s / 24 * u; px = bx; py = by; bx = (1 - tt) * (1 - tt) * x1 + 2 * (1 - tt) * tt * (x1 + x2) / 2 + tt * tt * x2; by = (1 - tt) * (1 - tt) * y + 2 * (1 - tt) * tt * (y - 2 * h) + tt * tt * y; pts.push(f1(bx) + ' ' + f1(by)); }
      e.setAttribute('d', 'M' + pts.join(' L')); var ang = Math.atan2(by - (py == null ? y : py), bx - (px == null ? x1 : px)) * 180 / Math.PI; hd.setAttribute('transform', 'translate(' + f1(bx) + ' ' + f1(by) + ') rotate(' + ang.toFixed(1) + ')');
    } };
  }
  /* جعبهٔ جواب سبز با پیکان از محور (مثل کتاب) */
  function boxE(sv, p, s, col) { var c = eqc(sv, p, s, col || GRN, 19), l = ln(p, col || GRN, 2.5); return { set: function (a, x, yAxis, yBox) { lnSet(l, a, x, yAxis + (yBox > yAxis ? 14 : -14), x, yBox + (yBox > yAxis ? -16 : 16)); chipAt(c, x, yBox, a); } }; }

  /* ───────── شروع فیلم ───────── */
  A.intro = function (sv, cx) {
    var W = Wm(cx), bd = K.board(sv);
    var rib = g(sv); K.rr(rib, -235, -42, 470, 84, 42, C.teal); T(rib, 0, 2, 'جمع عددهای اعشاری', { size: 42, fill: '#fff', w: 900 });
    var chp = g(sv); K.rr(chp, -255, -22, 510, 44, 22, GOLD); T(chp, 0, 1, 'ریاضی پنجم · فصل ۵ · صفحه‌های ۱۳۹ تا ۱۴۲', { size: 20, fill: '#5c3d00', w: 900 });
    /* جملهٔ ۱: جدول درس قبل، و جمع دو عدد در آن */
    var L1 = g(sv);
    var CA = colAdd(sv, L1, { x: 230, y: 130, cw: 92, hh: 34, rh: 46, cols: ['یکان', 'دهم', 'صدم', 'هزارم'], dot: 0, rows: ['2.945', '1.032'], res: '3.977', fs: 28 });
    var tl = [pc(sv, L1, 'یک دهم', PUR), pc(sv, L1, 'یک صدم', PNK), pc(sv, L1, 'یک هزارم', TEAL)];
    /* جملهٔ ۲: سه راه */
    function tcard(fill, stroke, title) { var c = K.card(sv, sv, 214, 200, { fill: fill, stroke: stroke }); T(c, 0, 76, title, { size: 20, w: 900, fill: stroke }); return c; }
    var c1 = tcard('#e7f5ff', BLUE, 'روی محور'), c2 = tcard('#fff4e6', ORA, 'مرحله‌به‌مرحله'), c3 = tcard('#ebfbee', GRN, 'جمع ستونی');
    var ax = axisN(c1, { x0: -88, x1: 82, y: 10, n: 20, major: 10, labs: function (k) { return k % 10 ? null : String(k / 10); }, size: 14 });
    var hp = hops(c1, 4, BLUE), hs = hops(c1, 5, ORA, function () { return ''; });
    var mini = [0, 1, 2].map(function (k) { var m = g(c2); K.rr(m, -26, -34, 52, 66, 8, '#fff', ORA, 2); for (var r = 0; r < 3; r++) S(m, 'line', { x1: -26, x2: 26, y1: -12 + r * 18, y2: -12 + r * 18, stroke: '#ffc078', 'stroke-width': 1.5 }); T(m, 0, -44, String(k + 1), { size: 16, w: 900, fill: ORA, ltr: true }); at(m, -66 + k * 66, 0); return m; });
    var lines3 = [nl(c3, '2.5', INK, 24), nl(c3, '1.7', INK, 24), nl(c3, '4.2', GRN, 26)], pl3 = nl(c3, '+', INK, 24), br3 = ln(c3, INK, 3);
    var gs = pc(sv, sv, 'پیش از هر جمع: حدس تقریبی', PUR, '#fff', 20);
    var boy = K.kid(sv, sv, 150, 300, { s: .85, shirt: '#2f9e44' }), girl = K.kid(sv, sv, 610, 300, { s: .85, girl: 1, shirt: '#1c7ed6', ph: 1.3 });
    var note = K.card(sv, sv, 330, 120, { fill: '#fff9db', stroke: '#fab005' });
    T(note, 0, -22, 'اول خودت فکر کن', { size: 26, w: 900, raw: true }); T(note, 0, 26, 'جوابت را بنویس، بعد «ادامه»', { size: 24, fill: C.green, w: 900, raw: true });
    var bs = K.burst(sv, 18);
    return function (t, P, x) {
      var p = PPf(P, W), sp = function (i, a, b, d) { return spanT(cx, t, x, i, a, b, d); }; bd.set(x.clk);
      var sh = p(1, 0, .8);
      pop(rib, 380, 220, P(0, .05, .8) * (1 - sh)); pop(chp, 380, 300, P(0, .3, .7) * (1 - sh));
      var o1 = 1 - p(2, 0, .6);
      op(L1, o1);
      CA.set(p(1, 'جدول ارزش', .8), p(1, 'جدول ارزش', .8), [p(1, 'هر رقم', 1), p(1, 'با هم جمع', 1)], null, p(1, 'با هم جمع', .6));
      tl.forEach(function (e, k) { chipAt(e, CA.X(k + 1), 108, p(1, ['دهم', 'صدم', 'هزارم'][k], .5)); });
      var u = sp(1, 'با هم جمع', null, 2.2) * 4;
      [3, 2, 1, 0].forEach(function (c, k) { CA.out(c, cl(u - k)); });
      /* سه کارت */
      var o2 = 1 - p(3, 0, .6);
      [[c1, 'روی محور'], [c2, 'مرحله‌به‌مرحله'], [c3, 'جمع ستونی']].forEach(function (q, k) { pop(q[0], 150 + k * 230, 260, p(2, q[1], .6) * o2); });
      var lp = (x.clk % 4) / 4;
      ax.set(p(2, 'روی محور', .6), p(2, 'روی محور', 1), p(2, 'روی محور', 1));
      hp.set(cl(lp * 3) , function (k) { return ax.X(k * 5); }, 10, 1, 1, 22);
      hs.set(cl(lp * 6 - 1) * 5, function (k) { return ax.X(5 + k); }, 10, 5, cl(lp * 6 - 1) > 0 ? 1 : 0, 8);
      mini.forEach(function (m, k) { var on = Math.floor((x.clk * .8) % 3) === k; op(m, p(2, 'مرحله‌به‌مرحله', .5) * (on ? 1 : .45)); });
      var a3 = p(2, 'جمع ستونی', .6);
      put(lines3[0], 10, -40, a3, 1); put(lines3[1], 10, -8, a3, 1); put(pl3, -40, -8, a3, 1); lnSet(br3, a3, -50, 10, 60, 10); put(lines3[2], 10, 32, p(2, 'زیر هم', .6), 1);
      chipAt(gs, 380, 420, p(2, 'تقریبی حدس', .5) * o2);
      var kd = p(3, 0, .8); op(boy.g, kd); op(girl.g, kd); boy.set(x.clk, { arm: 140 + Math.sin(x.clk * 5) * 18 }); girl.set(x.clk, { arm2: -140 + Math.sin(x.clk * 5 + 1) * 18 });
      pop(note, 380, 300, p(3, .15, .7));
      bAt(bs, CA.X(0), CA.Y(2), t, x, 1, W(1, 'با هم جمع', .25));
    };
  };

  /* ───────── ص۱۳۹ فعالیت ۱: چوب پرده (دو چوب کنار هم، بعد جهش روی محور) ───────── */
  A.rod = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['۴٫۳ متر برای اتاق', 0, W(0, 'چهار و سه')], ['۲٫۵ متر برای آشپزخانه', 0, W(0, 'دو و پنج')]], gap: 300 }), L = Q.layer;
    var AX = { x0: 50, x1: 710, y: 300 };
    var ax1 = axisN(L, { x0: AX.x0, x1: AX.x1, y: AX.y, n: 8, labs: function (k) { return String(k); }, size: 18 });
    var ax2 = axisN(L, { x0: AX.x0, x1: AX.x1, y: AX.y, n: 80, major: 10, half: 5, labs: function () { return null; } });
    var X = function (v) { return ax2.X(v * 10); };
    var r1 = rodE(L, '#c08552'), r2 = rodE(L, '#a47148'), rl1 = nr(L, '۴٫۳ متر', '#7f5539', 18), rl2 = nr(L, '۲٫۵ متر', '#7f5539', 18);
    var sum = eqc(sv, L, '4.3 + 2.5 = ?', PNK, 22);
    var band = S(L, 'rect', { y: AX.y - 16, height: 32, rx: 8, fill: 'rgba(64,192,87,.22)', stroke: GRN, 'stroke-width': 2 }); op(band, 0);
    var gch = pc(sv, L, 'جواب: بین ۶ و ۸', GRN, '#fff', 19), g4 = pc(sv, L, 'کمی بیشتر از ۴', PNK, '#fff', 15), g25 = pc(sv, L, 'بین ۲ و ۳', BLUE, '#fff', 15);
    var zc = zoomC(L), zs = strip(L, { x: 230, y: 440, w: 300, h: 30, n: 10, col: LBLU }), cnt = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(function (k) { return nl(L, String(k), BLUE, 14); }), tenth = eqc(sv, L, '1/10 = 0.1', BLUE, 18);
    var arc = bigArc(L, PNK), a43 = nl(L, '4.3', PNK, 22), d43 = dotE(L, PNK, 7);
    var spl = eqc(sv, L, '2.5 = 2 + 0.5', BLUE, 20);
    var hU = hops(L, 2, BLUE, function () { return '1'; }), b53 = boxE(sv, L, '5.3'), b63 = boxE(sv, L, '6.3');
    var zc2 = zoomC(L), mx = axisN(L, { x0: 210, x1: 610, y: 450, n: 10, labs: function (k) { return k === 0 ? '6' : k === 10 ? '7' : null; }, size: 17 });
    var hT = hops(L, 5, ORA), hT0 = hops(L, 5, ORA, function () { return ''; }), b68 = boxE(sv, L, '6.8', PNK);
    var ans = eqc(sv, L, '4.3 + 2.5 = 6.8', GRN, 24), thk = think(sv, L), bs = K.burst(L, 18);
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x), sp = function (i, a, b, d) { return spanT(cx, t, x, i, a, b, d); };
      /* ۱: دو چوب، دومی کنار اولی می‌آید */
      var a1 = p(1, 0, .9), slide = eio(p(1, 'جمع کنیم', 1.2)), oR = 1 - p(3, 0, .6);
      r1.set(a1 * oR, X(0), X(4.3), 150); r2.set(a1 * oR, lerp(X(0), X(4.3), slide), lerp(X(2.5), X(6.8), slide), lerp(196, 150, slide));
      put(rl1, (X(0) + X(4.3)) / 2, 124, a1 * oR, 1); put(rl2, lerp((X(0) + X(2.5)) / 2, (X(4.3) + X(6.8)) / 2, slide), lerp(222, 124, slide), a1 * oR, 1);
      chipAt(sum, 380, 236, p(1, 'چهار و سه دهم به', .5) * (1 - p(4, 0, .5)));
      /* ۲: حدس */
      ax1.set(p(2, 0, .8), p(2, 0, 1), p(2, 0, 1));
      chipAt(g4, X(4.3), 196, p(2, 'کمی بیشتر', .5) * oR); chipAt(g25, X(5.55), 196, p(2, 'بین دو و سه', .5) * oR);
      var aB = p(2, 'بین شش و هشت', .6) * (1 - p(4, 0, .6));
      if (aB > 0) { op(band, aB); band.setAttribute('x', f1(X(6))); band.setAttribute('width', f1(X(8) - X(6))); } else op(band, 0);
      chipAt(gch, X(7), 360, aB);
      /* ۳: دهم‌ها */
      ax2.set(p(3, 'محور', .5), p(3, 'ده قسمت', 1.6), 0);
      var oz = 1 - p(4, 0, .6), az = p(3, 'ده قسمت', .8);
      zc.set(az * oz, X(0), X(1), AX.y + 12, 230, 530, 425); zs.set(az * oz, az * oz, sp(3, 'ده قسمت', 'یک دهم') * 10 * oz);
      cnt.forEach(function (e, k) { put(e, 230 + (k + .5) * 30, 470, (sp(3, 'ده قسمت', 'یک دهم') * 10 > k ? 1 : 0) * oz, 1); });
      chipAt(tenth, 640, 440, p(3, 'یک دهم', .5) * oz);
      /* ۴: کمان بزرگ تا ۴٫۳ */
      var a4 = p(4, 'خط خمیده', 1.6); arc.set(a4, X(0), X(4.3), AX.y, 55); put(a43, X(2.15), AX.y - 72, p(4, 'چهار و سه', .5), 1); put(d43, X(4.3), AX.y, p(4, 'سه قسمت', .5), 1);
      /* ۵ و ۶: دو جهش یک‌واحدی */
      chipAt(spl, 600, 160, p(5, 'دو تکه', .5) * (1 - p(8, 0, .5)));
      var u = p(5, 'یک جهش', 1.2) + p(6, 'یک جهش', 1.2);
      hU.set(u, function (k) { return X(4.3 + k); }, AX.y, 2, 1, 26);
      b53.set(p(5, 'به پنج و سه', .5), X(5.3), AX.y, 372); b63.set(p(6, 'به شش و سه', .5), X(6.3), AX.y, 372);
      /* ۷: پنج قسمت کوچک، با ذره‌بین روی ۶ تا ۷ */
      var o8 = 1 - p(8, 0, .6), a7 = p(7, 'پنج قسمت', .8);
      zc2.set(a7 * o8, X(6), X(7), AX.y + 12, 210, 610, 438); mx.set(a7 * o8, a7 * o8, a7 * o8);
      var u7 = sp(7, 'یک، دو', 'به شش و هشت') * 5;
      hT.set(u7, function (k) { return mx.X(3 + k); }, 450, 5, o8, 22); hT0.set(u7, function (k) { return X(6.3 + k / 10); }, AX.y, 5, 1, 7);
      b68.set(p(7, 'به شش و هشت', .5), X(6.8), AX.y, 200);
      /* ۸ */
      chipAt(ans, 380, 450, p(8, 'حسین آقا', .6));
      thk(x, sh, 640, 230);
      bAt(bs, X(6.8), 200, t, x, 7, W(7, 'به شش و هشت'));
    };
  };

  /* ───────── فعالیت ۲: ۱٫۸ + ۳٫۴ روی محور ───────── */
  A.axis2 = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['۱٫۸ + ۳٫۴', 0, W(0, 'یک و هشت')], ['روی محور نشان بده', 0, W(0, 'روی محور')]], gap: 280 }), L = Q.layer;
    var ax = axisN(L, { x0: 60, x1: 700, y: 290, n: 60, major: 10, half: 5, labs: function (k) { return k % 10 ? null : String(k / 10); }, size: 19 });
    var X = function (v) { return ax.X(Math.round(v * 10)); };
    var cnt = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(function (k) { return nl(L, String(k), PUR, 12); }), tenth = eqc(sv, L, '1/10 = 0.1', PUR, 19);
    var hU0 = hops(L, 1, ORA, function () { return '1'; }), hT8 = hops(L, 8, ORA), d18 = dotE(L, ORA, 7), l18 = nl(L, '1.8', ORA, 20);
    var spl = eqc(sv, L, '3.4 = 3 + 0.4', BLUE, 21);
    var hU = hops(L, 3, BLUE, function () { return '1'; }), lv = ['2.8', '3.8', '4.8'].map(function (s) { return nl(L, s, BLUE, 17); });
    var hT4 = hops(L, 4, PNK), ring5 = S(L, 'circle', { r: 16, fill: 'none', stroke: GOLD, 'stroke-width': 4 }), d52 = dotE(L, PNK, 8), l52 = nl(L, '5.2', PNK, 24); op(ring5, 0);
    var sA = strip(L, { x: 110, y: 430, w: 300, h: 32, n: 10, col: LPUR }), extra = [0, 1].map(function (k) { var r = S(L, 'rect', { x: f1(110 + (8 + k) * 30 + 1.5), y: 415.5, width: 27, height: 29, rx: 3, fill: LORA }); op(r, 0); return r; });
    var sB = strip(L, { x: 450, y: 430, w: 300, h: 32, n: 10, col: LORA });
    var tA = pc(sv, L, 'ده دهم = یک واحد کامل', PUR, '#fff', 16), tB = pc(sv, L, 'دو دهم ماند', ORA, '#fff', 16), t12 = eqc(sv, L, '8 + 4 = 12', INK, 18);
    var ans = eqc(sv, L, '1.8 + 3.4 = 5.2', GRN, 24), thk = think(sv, L), bs = K.burst(L, 18);
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x), sp = function (i, a, b, d) { return spanT(cx, t, x, i, a, b, d); };
      ax.set(p(1, 0, .8), p(1, 0, 1.4), p(1, 0, 1.4));
      var n10 = sp(1, 'ده قسمت', 'پس هر') * 10, o2 = 1 - p(2, 0, .5);
      cnt.forEach(function (e, k) { put(e, (X(k / 10) + X((k + 1) / 10)) / 2, 268, (n10 > k ? 1 : 0) * o2, 1); });
      chipAt(tenth, 200, 180, p(1, 'یک دهم', .5) * (1 - p(2, 0, .5)));
      /* ۲: ۱٫۸ */
      hU0.set(p(2, 'یک واحد کامل', 1.2), function (k) { return X(k); }, 290, 1, 1, 30);
      var u8 = sp(2, 'یک، دو', 'هشت.', 3) * 8;
      hT8.set(u8, function (k) { return X(1 + k / 10); }, 290, 8, 1, 9);
      put(d18, X(1.8), 290, u8 >= 8 ? 1 : 0, 1); put(l18, X(1.8), 330, u8 >= 8 ? 1 : 0, 1);
      /* ۳ */
      chipAt(spl, 520, 170, p(3, 'دو تکه', .5) * (1 - p(6, 0, .5)));
      /* ۴: سه جهش یک‌واحدی */
      var u3 = sp(4, 'دو و هشت', 'چهار و هشت', 1.2) * 2 + p(4, 'چهار و هشت', .8);
      hU.set(u3, function (k) { return X(1.8 + k); }, 290, 3, 1, 34);
      lv.forEach(function (e, k) { put(e, X(2.8 + k), 330, u3 >= k + 1 ? 1 : 0, 1); });
      /* ۵: چهار دهم، رد شدن از ۵ */
      var u4 = sp(5, 'یک، دو', 'به پنج و دو', 3) * 4;
      hT4.set(u4, function (k) { return X(4.8 + k / 10); }, 290, 4, 1, 10);
      var gw = p(5, 'به پنج رسیدیم', .5) * (1 - p(5, 'از پنج هم', .6)); if (gw > 0) { op(ring5, gw); at(ring5, X(5), 290); } else op(ring5, 0);
      put(d52, X(5.2), 290, p(5, 'به پنج و دو', .5), 1); put(l52, X(5.2), 362, p(5, 'به پنج و دو', .5), 1);
      /* ۶: دوازده دهم */
      var o7 = 1 - p(7, 0, .5), a6 = p(6, 0, .6);
      sA.set(a6 * o7, a6 * o7, sp(6, 'هشت دهم', 'چهار دهم') * 8 * o7);
      extra.forEach(function (r, k) { op(r, (sp(6, 'چهار دهم', 'دوازده', 1.2) * 4 > k ? 1 : 0) * o7); });
      sB.set(p(6, 'دو دهم ماند', .6) * o7, p(6, 'دو دهم ماند', .6) * o7, (sp(6, 'چهار دهم', 'دوازده', 1.2) * 4 > 2 ? 1 : 0) + (sp(6, 'چهار دهم', 'دوازده', 1.2) * 4 > 3 ? 1 : 0));
      chipAt(t12, 380, 380, p(6, 'دوازده دهم', .5) * o7); chipAt(tA, 260, 482, p(6, 'یک واحد کامل', .5) * o7); chipAt(tB, 600, 482, p(6, 'دو دهم ماند', .5) * o7);
      chipAt(ans, 380, 440, p(7, 'می‌شود', .6));
      thk(x, sh, 640, 220);
      bAt(bs, X(5.2), 290, t, x, 5, W(5, 'به پنج و دو'));
    };
  };

  /* ───────── جمع مرحله‌به‌مرحله: چند جدول کوچک، حاصل هر مرحله به ردیف بالای مرحلهٔ بعد پرواز می‌کند ───────── */
  function stages(sv, L, cfg) {
    return cfg.st.map(function (s, k) {
      var A2 = colAdd(sv, L, { x: cfg.xs[k], y: cfg.ys[k], cw: cfg.cw, hh: cfg.hh || 28, rh: cfg.rh || 38, cols: cfg.cols, dot: cfg.dot, rows: s.rows, res: s.res, fs: cfg.fs || 24, hs: cfg.hs || 13 });
      var tag = pc(sv, L, 'مرحلهٔ ' + ['۱', '۲', '۳', '۴'][k], cfg.tcol[k], '#fff', 15);
      var gh = A2.res.map(function (d) { return nl(L, d, GRN, (cfg.fs || 24) + 2); });
      var pcE = eqc(sv, L, s.pc, cfg.tcol[k], 20);
      return { A: A2, tag: tag, gh: gh, pc: pcE, w: cfg.cw * cfg.cols.length, x: cfg.xs[k], cx: cfg.xs[k] + cfg.cw * cfg.cols.length / 2, col: cfg.tcol[k] };
    });
  }
  /* حاصل مرحلهٔ S1 به ردیف بالای S2 پرواز می‌کند؛ وقتی رسید ۱ برمی‌گرداند */
  function passOn(S1, S2, a) {
    S1.gh.forEach(function (e, c) { if (!S1.A.res[c] || a <= 0 || a >= 1) { op(e, 0); return; } flyTo(e, S1.A.X(c), S1.A.Y(S1.A.n), S2.A.X(c), S2.A.Y(0), cl(a * 1.15 - c * .05), 46); });
    return a >= 1 ? 1 : 0;
  }
  /* یک مرحله: جدول، ردیف بالا (از مرحلهٔ قبل)، تکهٔ تازه که از بالا پرواز می‌کند و در ردیف دوم می‌نشیند */
  function stageRun(ST, k, a, aPass, aPiece, from) {
    var S1 = ST[k], row0 = k === 0 ? aPass : passOn(ST[k - 1], S1, aPass);
    S1.A.set(a, a, [row0, aPiece >= 1 ? 1 : 0], [0, aPiece >= 1 ? 1 : 0], a);
    chipAt(S1.tag, S1.cx, S1.A.bottom() + 20, a);
    if (aPiece > 0 && aPiece < 1) { op(S1.pc, 1); flyTo(S1.pc, from[0], from[1], S1.cx, S1.A.Y(1), aPiece, 50); } else if (aPiece >= 1) op(S1.pc, 0);
  }
  A.fuel = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['رفتن ۱٫۴۷ لیتر', 0, W(0, 'یک و چهل')], ['برگشتن ۲٫۲۸ لیتر', 0, W(0, 'دو و بیست')]], gap: 280 }), L = Q.layer;
    var sum = eqc(sv, L, '2.28 + 1.47 = ?', PNK, 24), g1 = eqc(sv, L, '2 + 1 = 3', PUR, 20), g2 = pc(sv, L, 'جواب کمی بیشتر از ۳', PUR, '#fff', 18), badge = pc(sv, L, 'حدس: کمی بیشتر از ۳', PUR, '#f3f0ff', 15);
    var whole = eqc(sv, L, '1.47', BLUE, 28), pcsL = [['1', BLUE, 'یک واحد'], ['0.4', GRN, 'چهار دهم'], ['0.07', ORA, 'هفت صدم']].map(function (q) { var c = g(L); var e = eqc(sv, c, q[0], q[1], 24); pop(e, 0, 0, 1); var t2 = T(c, 0, 34, q[2], { size: 15, w: 900, fill: q[1] }); op(c, 0); return c; });
    var ST = stages(sv, L, { xs: [196, 384, 572], ys: [200, 200, 200], cw: 52, cols: ['یکان', 'دهم', 'صدم'], dot: 0, tcol: [ORA, GRN, BLUE],
      st: [{ rows: ['2.28', '0.07'], res: '2.35', pc: '0.07' }, { rows: ['2.35', '0.4'], res: '2.75', pc: '0.4' }, { rows: ['2.75', '1'], res: '3.75', pc: '1' }] });
    var c15 = eqc(sv, L, '8 + 7 = 15', ORA, 20), c10 = pc(sv, L, 'ده صدم = یک دهم', ORA, '#fff', 17), c7 = eqc(sv, L, '3 + 4 = 7', GRN, 20), c3 = eqc(sv, L, '2 + 1 = 3', BLUE, 20);
    var ans = eqc(sv, L, '2.28 + 1.47 = 3.75', GRN, 26), thk = think(sv, L), bs = K.burst(L, 18);
    var PX = [ST[2].cx, ST[1].cx, ST[0].cx], PY = 130;
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x);
      /* ۱: حدس */
      var o2 = 1 - p(2, 0, .5);
      chipAt(sum, 380, 170, p(1, 0, .5) * o2); chipAt(g1, 290, 250, p(1, 'دو و یک', .5) * o2); chipAt(g2, 500, 250, p(1, 'کمی بیشتر', .5) * o2);
      chipAt(badge, 640, 76, p(2, 0, .5));
      /* ۲: ۱٫۴۷ سه تکه می‌شود و هر تکه بالای مرحلهٔ خودش می‌ایستد */
      var a2 = p(2, 'یک و چهل', .5), spl = eio(p(2, 'یعنی یک واحد', 1.2));
      pop(whole, 380, 300, a2 * (1 - spl));
      pcsL.forEach(function (c, k) {
        var a = p(2, ['یک واحد', 'چهار دهم', 'هفت صدم'][k], .5), go = p([6, 5, 3][k], 0, .4);
        pop(c, lerp(380, PX[k], spl), lerp(300, PY, spl), a * (1 - go));
      });
      /* مرحله‌ها */
      stageRun(ST, 0, p(3, 0, .7), p(3, 0, .9), p(3, .1, 1), [PX[2], PY]);
      stageRun(ST, 1, p(5, 0, .7), p(5, 0, 1.4), p(5, .2, 1), [PX[1], PY]);
      stageRun(ST, 2, p(6, 0, .7), p(6, 0, 1.4), p(6, .2, 1), [PX[0], PY]);
      ST[0].A.hl(2, p(3, .1, .5) * (1 - p(5, 0, .5))); ST[1].A.hl(1, p(5, .2, .5) * (1 - p(6, 0, .5))); ST[2].A.hl(0, p(6, .2, .5) * (1 - p(7, 0, .5)));
      /* مرحلهٔ ۱: ۸ و ۷ = ۱۵ ← ۵ و یکی */
      chipAt(c15, ST[0].cx, 420, p(3, 'پانزده صدم', .5) * (1 - p(4, 'ده صدم همان', .4)));
      chipAt(c10, ST[0].cx, 420, p(4, 'ده صدم همان', .5) * (1 - p(5, 0, .5)));
      ST[0].A.out(2, p(4, 'پنج را در', .6)); ST[0].A.carry(2, p(4, 'یک دهم به', 1.1)); ST[0].A.out(1, p(4, 'سه دهم', .6)); ST[0].A.out(0, p(4, 'حاصل مرحلهٔ یک', .6));
      /* مرحلهٔ ۲ و ۳ */
      ST[1].A.out(1, p(5, 'هفت دهم', .6)); ST[1].A.out(0, p(5, 'حاصل', .6)); ST[1].A.out(2, p(5, 'حاصل', .6));
      chipAt(c7, ST[1].cx, 420, p(5, 'سه دهم و', .5) * (1 - p(6, 0, .5)));
      ST[2].A.out(0, p(6, 'دو و یک', .6)); ST[2].A.out(1, p(6, 'حاصل', .6)); ST[2].A.out(2, p(6, 'حاصل', .6));
      chipAt(c3, ST[2].cx, 420, p(6, 'دو و یک', .5) * (1 - p(7, 0, .5)));
      chipAt(ans, 380, 470, p(7, 'آقای تهرانی', .6));
      thk(x, sh, 640, 230);
      bAt(bs, ST[2].A.X(1), ST[2].A.Y(2), t, x, 6, W(6, 'سه و هفتاد'));
    };
  };

  /* ───────── ص۱۴۰ فعالیت ۴: زعفران — چهار مرحله (یکان ← دهم ← صدم ← هزارم) ───────── */
  A.saffron = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['ماه قبل ۱٫۴۷۴ کیلوگرم', 0, W(0, 'یک و چهارصد')], ['این ماه ۳٫۳۲۵ کیلوگرم', 0, W(0, 'سه و سیصد')]], gap: 300 }), L = Q.layer;
    var sum = eqc(sv, L, '3.325 + 1.474 = ?', PNK, 24), g1 = eqc(sv, L, '3 + 1 = 4', PUR, 20), g2 = pc(sv, L, 'جواب کمی بیشتر از ۴', PUR, '#fff', 18), badge = pc(sv, L, 'حدس: کمی بیشتر از ۴', PUR, '#f3f0ff', 15);
    var whole = eqc(sv, L, '1.474', BLUE, 28);
    var PC = [['1', ORA, 'یک واحد'], ['0.4', GRN, 'چهار دهم'], ['0.07', BLUE, 'هفت صدم'], ['0.004', PUR, 'چهار هزارم']].map(function (q) { var c = g(L); pop(eqc(sv, c, q[0], q[1], 22), 0, 0, 1); T(c, 0, 32, q[2], { size: 14, w: 900, fill: q[1] }); op(c, 0); return c; });
    var ST = stages(sv, L, { xs: [214, 484, 214, 484], ys: [112, 112, 300, 300], cw: 46, hh: 26, rh: 34, fs: 22, hs: 12, cols: ['یکان', 'دهم', 'صدم', 'هزارم'], dot: 0, tcol: [ORA, GRN, BLUE, PUR],
      st: [{ rows: ['3.325', '1'], res: '4.325', pc: '1' }, { rows: ['4.325', '0.4'], res: '4.725', pc: '0.4' }, { rows: ['4.725', '0.07'], res: '4.795', pc: '0.07' }, { rows: ['4.795', '0.004'], res: '4.799', pc: '0.004' }] });
    var sc = [eqc(sv, L, '3 + 1 = 4', ORA, 18), eqc(sv, L, '3 + 4 = 7', GRN, 18), eqc(sv, L, '2 + 7 = 9', BLUE, 18), eqc(sv, L, '5 + 4 = 9', PUR, 18)];
    var down = pc(sv, L, 'بقیهٔ رقم‌ها پایین می‌آیند', ORA, '#fff', 15);
    var no10 = pc(sv, L, 'هیچ ستونی به ۱۰ نرسید', TEAL, '#fff', 18), gr = pc(sv, L, 'تقریباً ۴ کیلو و ۸۰۰ گرم', ORA, '#fff', 18);
    var ans = eqc(sv, L, '3.325 + 1.474 = 4.799', GRN, 24), thk = think(sv, L), bs = K.burst(L, 18);
    var SI = [3, 4, 5, 6], NE = ['سه و یک', 'هفت دهم', 'نه صدم', 'نه هزارم'];
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x);
      var o2 = 1 - p(2, 0, .5);
      chipAt(sum, 380, 170, p(1, 0, .5) * o2); chipAt(g1, 290, 250, p(1, 'سه و یک', .5) * o2); chipAt(g2, 500, 250, p(1, 'کمی بیشتر', .5) * o2);
      chipAt(badge, 640, 76, p(2, 0, .5) * (1 - p(7, 0, .5)));
      /* ۲: چهار تکه */
      var spl = eio(p(2, 'یک واحد', 1.2)), o3 = 1 - p(3, 0, .5);
      pop(whole, 380, 260, p(2, 'چهار تکه', .5) * (1 - spl));
      PC.forEach(function (c, k) { pop(c, lerp(380, 160 + k * 150, spl), 300, p(2, ['یک واحد', 'چهار دهم', 'هفت صدم', 'چهار هزارم'][k], .5) * o3); });
      /* مرحله‌ها: تکه از پایین صفحه به ردیف دوم جدولش پرواز می‌کند */
      var aEnd = 1 - p(7, 0, .6);
      ST.forEach(function (S1, k) {
        var i = SI[k], a = p(i, 0, .7) * aEnd;
        stageRun(ST, k, a, k === 0 ? p(3, 0, .9) : p(i, 0, 1.4), p(i, .12, 1), [160 + k * 150, 300]);
        S1.A.hl(k, p(i, .15, .5) * (1 - p(i + 1, 0, .5)));
        var aK = p(i, NE[k], .6); S1.A.out(k, aK);
        for (var c = 0; c < 4; c++) if (c !== k) S1.A.out(c, k === 0 ? p(3, 'پایین می‌آیند', .6, c * .04) : p(i, 'حاصل', .6));
        chipAt(sc[k], S1.cx, S1.A.bottom() + 52, p(i, .3, .5) * (1 - p(i + 1, 0, .5)));
        if (aEnd <= 0) { S1.A.set(0, 0, [0, 0], null, 0); op(S1.tag, 0); for (var c2 = 0; c2 < 4; c2++) S1.A.out(c2, 0); }
      });
      chipAt(down, 600, 230, p(3, 'پایین می‌آیند', .5) * (1 - p(4, 0, .5)));
      /* ۷ */
      chipAt(no10, 380, 190, p(7, 'هیچ ستونی', .5)); chipAt(ans, 380, 270, p(7, 'آقای حسینی', .6)); chipAt(gr, 380, 350, p(7, 'تقریباً', .5));
      thk(x, sh, 640, 230);
      bAt(bs, ST[3].A.X(3), ST[3].A.Y(2), t, x, 6, W(6, 'نه هزارم'));
    };
  };

  /* ───────── فعالیت ۵: جمع ستونی سه عدد در جدول ───────── */
  A.col3 = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['۲٫۱۸۷ ، ۵٫۹ ، ۱٫۶۴۳', 0, W(0, 'دو و صد')], ['اول در جدول ارزش مکانی', 0, W(0, 'جدول ارزش')]], gap: 300 }), L = Q.layer;
    var CA = colAdd(sv, L, { x: 230, y: 120, cw: 76, hh: 32, rh: 44, cols: ['یکان', 'دهم', 'صدم', 'هزارم'], dot: 0, rows: ['2.187', '5.9', '1.643'], res: '9.730', fs: 28, rcol: [BLUE, ORA, PUR] });
    var rl = [['2.187', BLUE], ['5.9', ORA], ['1.643', PUR]].map(function (q) { return eqc(sv, L, q[0], q[1], 22); });
    var hl = halo(L, PNK, 4), qa = [pc(sv, L, 'رقم دهم: ۱', BLUE, '#fff', 16), pc(sv, L, '۵ در یکان', ORA, '#fff', 16), pc(sv, L, 'رقم هزارم: ۰', ORA, '#fff', 16), pc(sv, L, 'رقم صدم: ۴', PUR, '#fff', 16)];
    var cs = [eqc(sv, L, '7 + 0 + 3 = 10', PUR, 19), eqc(sv, L, '8 + 0 + 4 + 1 = 13', BLUE, 19), eqc(sv, L, '1 + 9 + 6 + 1 = 17', GRN, 19), eqc(sv, L, '2 + 5 + 1 + 1 = 9', ORA, 19)];
    var cm = [pc(sv, L, 'ده هزارم = یک صدم', PUR, '#fff', 16), pc(sv, L, '۳ می‌نویسیم، یکی می‌بریم', BLUE, '#fff', 16), pc(sv, L, '۷ می‌نویسیم، یکی می‌بریم', GRN, '#fff', 16), pc(sv, L, 'ممیز روی خط قرمز', RED, '#fff', 16)];
    var r973 = eqc(sv, L, '9.730 = 9.73', GRN, 22), est = eqc(sv, L, '2 + 5 + 1 = 8', PUR, 20), ok8 = pc(sv, L, '۹٫۷۳ کمی بیشتر از ۸: معقول', GRN, '#fff', 17);
    /* جملهٔ ۱۰: یک دهم ده برابر یک صدم */
    var bT = strip(L, { x: 230, y: 210, w: 300, h: 34, n: 1, col: LBLU }), bH = strip(L, { x: 230, y: 290, w: 300, h: 34, n: 10, col: LPNK });
    var lT = pc(sv, L, 'یک دهم', BLUE, '#fff', 17), lH = pc(sv, L, 'یک صدم', PNK, '#fff', 17), nx = cross(L, 1), same = pc(sv, L, 'فقط رقم‌های هم‌مرتبه با هم', GRN, '#fff', 19);
    /* جملهٔ ۱۱: دو روش */
    var m1 = K.card(sv, L, 300, 170, { fill: '#fff4e6', stroke: ORA }), m2 = K.card(sv, L, 300, 170, { fill: '#ebfbee', stroke: GRN });
    T(m1, 0, -60, 'تکه‌تکه اضافه کردن', { size: 19, w: 900, fill: ORA }); T(m2, 0, -60, 'زیر هم و ستون‌به‌ستون', { size: 19, w: 900, fill: GRN });
    var mi1 = [0, 1, 2].map(function (k) { var e = eqc(sv, m1, ['+ 1', '+ 0.4', '+ 0.07'][k], ORA, 18); return e; });
    var mi2 = ['2.187', '5.900', '1.643'].map(function (s) { return nl(m2, s, INK, 20); }), mb = ln(m2, INK, 2.5), mr = nl(m2, '9.730', GRN, 22);
    var thk = think(sv, L), bs = K.burst(L, 18);
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x);
      var oT = 1 - p(10, 0, .6);
      CA.set([p(1, 'یکان', .5) * oT, p(1, 'دهم', .5) * oT, p(1, 'صدم', .5) * oT, p(1, 'هزارم', .5) * oT], p(1, 'خط قرمز', .5) * oT,
        [p(2, 'دو در یکان', 1.4) * oT, p(3, 'پنج در یکان', .9) * oT, p(4, 'یک در یکان', 1.4) * oT], [0, p(3, 'صفر می‌گذاریم', .5) * oT, 0], p(5, 0, .5) * oT);
      rl.forEach(function (e, k) { chipAt(e, 640, CA.Y(k), p(k + 2, 0, .5) * oT); });
      /* پاسخ پرسش‌های کتاب: دور رقم */
      var hs = [[1, 0, 2, 'رقم یک را'], [0, 1, 3, 'رقم پنج'], [3, 1, 3, 'رقم هزارمش'], [2, 2, 4, 'رقم صدم']], hon = -1;
      hs.forEach(function (h, k) { var a = p(h[2], h[3], .4) * (1 - p(k === 1 ? 3 : h[2] + 1, k === 1 ? 'رقم هزارمش' : 0, .4)); if (a > 0) { haloAt(hl, CA.X(h[0]), CA.Y(h[1]), 68, 44, a); hon = k; } chipAt(qa[k], 100, 220 + k * 50, p(h[2], h[3], .5) * (1 - p(5, 0, .5))); });
      if (hon < 0) op(hl, 0);
      /* ستون‌ها از راست */
      var SI = [5, 6, 7, 8];
      SI.forEach(function (i, k) { var c = 3 - k; CA.hl(c, p(i, 0, .5) * (1 - p(i + 1, 0, .5)) * oT); chipAt(cs[k], 380, CA.bottom() + 36, p(i, .05, .5) * (1 - p(i + 1, 0, .5)) * oT); chipAt(cm[k], 380, CA.bottom() + 80, p(i, k === 3 ? 'ممیز' : k === 0 ? 'ده هزارم یعنی' : 'می‌نویسیم', .5) * (1 - p(i + 1, 0, .5)) * oT); });
      CA.out(3, p(5, 'صفر را می‌نویسیم', .6) * oT); CA.carry(3, p(5, 'یکی را بالای', 1.1) * oT);
      CA.out(2, p(6, 'سه را می‌نویسیم', .6) * oT); CA.carry(2, p(6, 'یکی را به ستون', 1.1) * oT);
      CA.out(1, p(7, 'هفت را می‌نویسیم', .6) * oT); CA.carry(1, p(7, 'یکی را به یکان', 1.1) * oT);
      CA.out(0, p(8, 'نه.', .6) * oT);
      chipAt(r973, 600, 470, p(8, 'همان نه', .5) * (1 - p(9, 0, .5)));
      chipAt(est, 380, 470, p(9, 'دو و پنج', .5) * oT); chipAt(ok8, 600, 470, p(9, 'معقول', .5) * oT);
      /* ۱۰ */
      var o11 = 1 - p(11, 0, .5), a10 = p(10, 0, .7) * o11;
      bT.set(a10, 0, p(10, 'ده برابر', .6) * o11); bH.set(p(10, 'هر دهم', .7) * o11, p(10, 'ده برابر', 1.2) * o11, p(10, 'ده برابر', .6) * o11 * 1);
      chipAt(lT, 620, 210, a10); chipAt(lH, 620, 290, p(10, 'هر دهم', .5) * o11);
      pop(nx, 380, 140, p(10, 'نه!', .5) * o11); chipAt(same, 380, 380, p(10, 'فقط رقم', .5) * o11);
      /* ۱۱ */
      pop(m1, 220, 280, p(11, 'آن‌جا', .6)); pop(m2, 540, 280, p(11, 'این‌جا', .6));
      mi1.forEach(function (e, k) { chipAt(e, -80 + k * 80, 10 + (k % 2) * 30, p(11, 'تکه‌تکه', .5, k * .03)); });
      mi2.forEach(function (e, k) { put(e, 10, -26 + k * 28, p(11, 'زیر هم', .5), 1); }); lnSet(mb, p(11, 'ستون‌به‌ستون', .5), -50, 34, 70, 34); put(mr, 10, 56, p(11, 'ده‌تاها', .6), 1);
      thk(x, sh, 640, 240);
      bAt(bs, CA.X(0), CA.Y(3), t, x, 8, W(8, 'نه.'));
    };
  };

  /* ───────── کار در کلاس ۱: تقریبی و دقیق (جدول با دهگان) ───────── */
  function coverE(sv, L, s, col, x, y, dec) {
    /* عدد که قسمت اعشاری‌اش زیر یک کاغذ خاکستری پوشانده می‌شود: set(a, aCover) */
    var c = g(L), e = nl(c, s, col, 26), w = s.length * 15.6, dw = dec * 15.6 + 4;
    op(e, 1); at(e, 0, 0);
    var cv = K.rr(c, w / 2 - dw, -18, dw + 6, 36, 6, '#dee2e6', '#adb5bd', 1.5); op(cv, 0);
    op(c, 0);
    return { set: function (a, aC) { pop(c, x, y, a); op(cv, aC); cv.setAttribute('transform', 'translate(' + f1((1 - eio(aC)) * 40) + ' 0)'); } };
  }
  function bigCol(sv, L, rows, res, rcol) { return colAdd(sv, L, { x: 225, y: 118, cw: 70, hh: 32, rh: 44, cols: ['دهگان', 'یکان', 'دهم', 'صدم', 'هزارم'], dot: 1, rows: rows, res: res, fs: 28, rcol: rcol || [BLUE, ORA, PUR], hs: 15 }); }
  A.cls1 = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['۱۳٫۰۰۱ + ۲۵٫۰۸۹ + ۱۱٫۹۱', 0, W(0, 'سیزده و یک')], ['تقریبی ، بعد دقیق', 0, W(0, 'تقریبی')]], gap: 320 }), L = Q.layer;
    var CA = bigCol(sv, L, ['13.001', '25.089', '11.91'], '50.000');
    var cov = [['13.001', 3], ['25.089', 3], ['11.91', 2]].map(function (q, k) { return coverE(sv, L, q[0], [BLUE, ORA, PUR][k], 300, 190 + k * 70, q[1]); });
    var e1 = eqc(sv, L, '13 + 25 = 38', PUR, 20), e2 = eqc(sv, L, '38 + 11 = 49', PUR, 20), est = pc(sv, L, 'تقریبی: ۴۹', PUR, '#f3f0ff', 16);
    var cs = [eqc(sv, L, '1 + 9 + 0 = 10', PUR, 18), eqc(sv, L, '0 + 8 + 1 + 1 = 10', BLUE, 18), eqc(sv, L, '0 + 0 + 9 + 1 = 10', GRN, 18), eqc(sv, L, '3 + 5 + 1 + 1 = 10', ORA, 18), eqc(sv, L, '1 + 2 + 1 + 1 = 5', RED, 18)];
    var fin = eqc(sv, L, '50.000 = 50', GRN, 24), cmp = pc(sv, L, 'تقریبی ۴۹ ، دقیق ۵۰: خیلی نزدیک', GRN, '#fff', 18);
    var thk = think(sv, L), bs = K.burst(L, 20);
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x);
      var oE = 1 - p(3, 0, .5);
      CA.set([p(1, 'دهگان', .5), p(1, 'یکان', .5), p(1, 'دهم', .5), p(1, 'صدم', .5), p(1, 'هزارم', .5)], p(1, 'خط قرمز', .5),
        [p(3, 'یک و سه', 1.4), p(4, 'دو و پنج', 1.4), p(4, 'یک و یک', 1.4)], [0, 0, p(4, 'پس صفر', .5)], p(5, 0, .5));
      op(CA.tb.g, 1 - p(2, 0, .5) * oE);
      chipAt(est, 640, 76, p(3, 0, .5));
      /* ۲: پوشاندن رقم‌های اعشاری */
      cov.forEach(function (c, k) { c.set(p(2, 0, .5) * oE, p(2, 'می‌پوشانیم', .8)); });
      chipAt(e1, 560, 225, p(2, 'سی و هشت', .5) * oE); chipAt(e2, 560, 295, p(2, 'چهل و نه', .5) * oE);
      /* ستون‌ها از هزارم تا دهگان */
      var seq = [[4, 5, 'صفر می‌نویسیم', 'یکی به صدم'], [3, 6, 'باز صفر', 'یکی به دهم'], [2, 7, 'صفر می‌نویسیم', 'یکی به یکان'], [1, 8, 'صفر می‌نویسیم و یکی', 'یکی به دهگان']];
      seq.forEach(function (q, k) { CA.hl(q[0], p(q[1], 0, .5) * (1 - p(q[1], k === 3 ? 'دهگان:' : 1, .5)) * (k === 3 ? 1 : 1 - p(q[1] + 1, 0, .5))); CA.out(q[0], p(q[1], q[2], .6)); CA.carry(q[0], p(q[1], q[3], 1.1)); chipAt(cs[k], 380, CA.bottom() + 34, p(q[1], .05, .5) * (1 - (k === 3 ? p(8, 'دهگان:', .4) : p(q[1] + 1, 0, .5)))); });
      CA.hl(0, p(8, 'دهگان:', .5) * (1 - p(9, 0, .5))); CA.out(0, p(8, 'پنج.', .6)); chipAt(cs[4], 380, CA.bottom() + 34, p(8, 'دهگان:', .5) * (1 - p(9, 0, .5)));
      chipAt(fin, 380, CA.bottom() + 34, p(9, 'درست پنجاه', .6)); chipAt(cmp, 380, CA.bottom() + 84, p(9, 'نزدیک', .6));
      thk(x, sh, 640, 240);
      bAt(bs, CA.X(1), CA.Y(3), t, x, 9, W(9, 'درست پنجاه'));
    };
  };

  /* ───────── کار در کلاس ۱: جمع دوم ───────── */
  A.cls2 = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['۷٫۱ + ۵٫۱۲۷ + ۲٫۰۶', 0, W(0, 'هفت و یک')], ['تقریبی و دقیق نزدیک‌اند؟', 0, W(0, 'نزدیک')]], gap: 320 }), L = Q.layer;
    var CA = bigCol(sv, L, ['7.1', '5.127', '2.06'], '14.287');
    var cov = [['7.1', 1], ['5.127', 3], ['2.06', 2]].map(function (q, k) { return coverE(sv, L, q[0], [BLUE, ORA, PUR][k], 300, 190 + k * 70, q[1]); });
    var e1 = eqc(sv, L, '7 + 5 = 12', PUR, 20), e2 = eqc(sv, L, '12 + 2 = 14', PUR, 20), est = pc(sv, L, 'تقریبی: ۱۴', PUR, '#f3f0ff', 16);
    var cs = [eqc(sv, L, '0 + 7 + 0 = 7', PUR, 18), eqc(sv, L, '0 + 2 + 6 = 8', BLUE, 18), eqc(sv, L, '1 + 1 + 0 = 2', GRN, 18)], no10 = pc(sv, L, 'هیچ‌کدام به ۱۰ نرسید', TEAL, '#fff', 17);
    var c14 = eqc(sv, L, '7 + 5 + 2 = 14', ORA, 19), mv = pc(sv, L, '۴ در یکان ، ۱ در دهگان', ORA, '#fff', 16);
    var fin = eqc(sv, L, '14.287', GRN, 26);
    var row1 = eqc(sv, L, '14  ≈  14.287', GRN, 22), row2 = eqc(sv, L, '49  ≈  50', GRN, 22), close = pc(sv, L, 'حدس، جواب دقیق را بررسی می‌کند', PUR, '#fff', 18), ok1 = tick(L, .7), ok2 = tick(L, .7);
    var thk = think(sv, L), bs = K.burst(L, 18);
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x);
      var oE = 1 - p(3, 0, .5), o8 = 1 - p(8, 0, .6);
      CA.set([p(1, 'دهگان', .5) * o8, p(1, 'یکان و هزارم', .5) * o8, p(1, 'دهم و صدم', .5) * o8, p(1, 'دهم و صدم', .5) * o8, p(1, 'یکان و هزارم', .5) * o8], p(1, 'ممیز', .5) * o8,
        [p(3, 'هفت، ممیز', 1) * o8, p(4, 'پنج، ممیز', 1.4) * o8, p(4, 'دو، ممیز', 1.2) * o8], [p(3, 'دو صفر', .5) * o8, 0, p(4, 'و صفر در', .5) * o8], p(5, 0, .5) * o8);
      op(CA.tb.g, 1 - p(2, 0, .5) * oE);
      chipAt(est, 640, 76, p(3, 0, .5));
      cov.forEach(function (c) { c.set(p(2, 0, .5) * oE, p(2, 0, 1)); });
      chipAt(e1, 560, 225, p(2, 'دوازده', .5) * oE); chipAt(e2, 560, 295, p(2, 'چهارده', .5) * oE);
      /* ۵: سه ستون پشت هم */
      [[4, 'هزارم:'], [3, 'صدم:'], [2, 'دهم:']].forEach(function (q, k) {
        var nx = k < 2 ? [[3, 'صدم:'], [2, 'دهم:']][k][1] : 'هیچ‌کدام';
        CA.hl(q[0], p(5, q[1], .4) * (1 - p(5, nx, .4)) * o8); CA.out(q[0], p(5, q[1], .6, .08) * o8);
        chipAt(cs[k], 380, CA.bottom() + 34, p(5, q[1], .4) * (1 - p(5, nx, .4)) * o8);
      });
      chipAt(no10, 380, CA.bottom() + 34, p(5, 'هیچ‌کدام', .5) * (1 - p(6, 0, .5)) * o8);
      CA.hl(1, p(6, 0, .5) * (1 - p(7, 0, .5)) * o8); chipAt(c14, 380, CA.bottom() + 34, p(6, 'چهارده', .5) * (1 - p(7, 0, .5)) * o8);
      CA.out(1, p(6, 'چهار را', .6) * o8); CA.out(0, p(6, 'یک را در', .6) * o8); chipAt(mv, 380, CA.bottom() + 78, p(6, 'یک را در', .5) * (1 - p(7, 0, .5)) * o8);
      chipAt(fin, 380, CA.bottom() + 40, p(7, 0, .6) * o8);
      /* ۸: مقایسه */
      chipAt(row1, 380, 190, p(8, 'بله', .6)); pop(ok1, 520, 190, p(8, 'بله', .6, .05));
      chipAt(row2, 380, 270, p(8, 'در جمع اول', .6)); pop(ok2, 500, 270, p(8, 'در جمع اول', .6));
      chipAt(close, 380, 370, p(8, 'کمک می‌کند', .6));
      thk(x, sh, 640, 240);
      bAt(bs, 380, CA.bottom() + 40, t, x, 7, 0);
    };
  };

  /* ═════════ ابزار راه رفتن روی ستون‌ها ═════════
     steps: [[ستون, جمله, سوزنِ شروع, سوزنِ نوشتن|null, سوزنِ «یکی»|null, متن چیپ|null]] ؛ چراغ ستون تا شروع قدم بعد روشن می‌ماند */
  function mkWalk(sv, L, CA, steps, cy, col) {
    var chs = steps.map(function (s) { return s[5] ? eqc(sv, L, s[5], col || ORA, 18) : null; });
    return function (p, f) {
      f = f == null ? 1 : f; var on = 0;
      steps.forEach(function (s, k) {
        var nx = steps[k + 1], a = p(s[1], s[2], .4), b = nx ? p(nx[1], nx[2], .4) : p(s[1] + 1, 0, .4), w = a * (1 - b) * f;
        if (w > 0) { CA.hl(s[0], w); on = 1; }
        CA.out(s[0], (s[3] ? p(s[1], s[3], .6) : p(s[1], s[2], .6, .05)) * f);
        if (s[4]) CA.carry(s[0], p(s[1], s[4], 1.1) * f);
        if (chs[k]) chipAt(chs[k], (CA.X(0) + CA.X(CA.nc - 1)) / 2, cy || CA.bottom() + 32, w);
      });
      if (!on) CA.hl(0, 0);
    };
  }
  /* رقم‌های آزاد (برای نوشتن اشتباهِ کتاب): ردیف‌ها از راست چیده می‌شوند، با فاصلهٔ sp ؛ ممیز قرمز */
  function cgrid(L, xr, y, rows, sp, rh, cols) {
    var R = rows.map(function (s, r) {
      var chs = s.split('').reverse().map(function (c, k) { var e = nl(L, c, c === '.' ? RED : (cols ? cols[r] : INK), c === '.' ? 30 : 28); return { e: e, x: xr - k * sp, c: c }; });
      return chs;
    });
    return { R: R, set: function (aR) { R.forEach(function (row, r) { row.forEach(function (o, k) { put(o.e, o.x, y + r * rh, cl(((aR[r] || 0) * (row.length + 1)) - (row.length - 1 - k)), 1); }); }); },
      pos: function (r, k) { var o = R[r][R[r].length - 1 - k]; return [o.x, y + r * rh]; } };
  }

  /* ───────── کار در کلاس ۲: دو جمع اشتباه ───────── */
  A.errors = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['۹٫۳۲ + ۴٫۶ ← ۹٫۷۸ ؟', 0, W(0, 'نه و سی')], ['۵٫۸ + ۱٫۵ ← ۶٫۱۳ ؟', 0, W(0, 'پنج و هشت')]], gap: 300 }), L = Q.layer;
    /* بخش ۱ */
    var est1 = eqc(sv, L, '9 + 4 = 13', PUR, 21), wr1 = eqc(sv, L, '9.78', RED, 26), lt10 = pc(sv, L, 'به ۱۰ هم نرسیده!', RED, '#fff', 17), x1 = cross(L, 1);
    var G1 = cgrid(L, 340, 196, ['9.32', '4.6', '9.78'], 38, 52, [INK, INK, RED]), gb1 = ln(L, INK, 3), gp1 = nl(L, '+', INK, 28);
    var ar6 = halo(L, ORA, 3.5), ar4 = halo(L, BLUE, 3.5), dr1 = S(L, 'ellipse', { rx: 26, ry: 30, fill: 'none', stroke: RED, 'stroke-width': 3, 'stroke-dasharray': '6 4' }); op(dr1, 0);
    var nd = pc(sv, L, 'ممیزها زیر هم نیستند', RED, '#fff', 18), as46 = eqc(sv, L, '4.6 → 0.46', ORA, 22), cal = eqc(sv, L, '9.32 + 0.46 = 9.78', ORA, 20);
    var C1 = colAdd(sv, L, { x: 440, y: 150, cw: 64, hh: 30, rh: 44, cols: ['دهگان', 'یکان', 'دهم', 'صدم'], dot: 1, rows: ['9.32', '4.6'], res: '13.92', fs: 27, hs: 14 });
    var ok1 = tick(L, .8), good1 = pc(sv, L, 'درست: ۱۳٫۹۲ ، نزدیک ۱۳', GRN, '#fff', 18);
    /* بخش ۲ */
    var est2 = eqc(sv, L, '5 + 1 = 6', PUR, 21), wr2 = eqc(sv, L, '6.13', RED, 26), why = pc(sv, L, 'نزدیک ۶ ، ولی چرا اشتباه؟', RED, '#fff', 17);
    var C2w = colAdd(sv, L, { x: 200, y: 150, cw: 64, hh: 30, rh: 44, cols: ['یکان', 'دهم', 'صدم'], dot: 0, rows: ['5.8', '1.5'], res: '6.13', fs: 27, hs: 14 });
    var c13 = eqc(sv, L, '8 + 5 = 13', ORA, 20), two = pc(sv, L, '۱۳ دهم را ۱۳ صدم نوشته‌اند', RED, '#fff', 16), x2 = cross(L, .9), hl2 = halo(L, RED, 4);
    var s13 = strip(L, { x: 120, y: 420, w: 390, h: 32, n: 13, col: LORA }), uBar = K.rr(L, 0, 0, 300, 32, 6, LGRN, GRN, 2.5); op(uBar, 0);
    var l10 = pc(sv, L, 'ده دهم = یک واحد', GRN, '#fff', 16), l3 = pc(sv, L, 'سه دهم', ORA, '#fff', 16);
    var C2 = colAdd(sv, L, { x: 470, y: 150, cw: 64, hh: 30, rh: 44, cols: ['یکان', 'دهم', 'صدم'], dot: 0, rows: ['5.8', '1.5'], res: '7.3', fs: 27, hs: 14 });
    var one = pc(sv, L, 'در هر ستون فقط یک رقم', GRN, '#fff', 18), ok2 = tick(L, .8);
    var thk = think(sv, L), bs = K.burst(L, 18);
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x);
      var o5 = 1 - p(5, 0, .6);
      /* ۱: حدس و جواب نوشته‌شده */
      chipAt(est1, 240, 150, p(1, 'نه و چهار', .5) * o5 * (1 - p(2, 0, .4))); chipAt(wr1, 470, 150, p(1, 'جواب نوشته‌شده', .5) * (1 - p(2, 0, .4)));
      chipAt(lt10, 470, 210, p(1, 'به ده هم', .5) * (1 - p(2, 0, .4))); pop(x1, 560, 150, p(1, 'اشتباه است', .5) * (1 - p(2, 0, .4)));
      /* ۲: نوشتن اشتباهِ کتاب */
      var aG = p(2, 0, .5) * o5;
      G1.set([p(2, 'از سمت راست', 1) * o5, p(2, 'از سمت راست', 1, .08) * o5, p(2, 'از سمت راست', 1, .16) * o5]);
      lnSet(gb1, aG, 190, 274, 356, 274); put(gp1, 178, 248, aG, 1);
      var q6 = G1.pos(1, 0), q4 = G1.pos(1, 2);
      haloAt(ar6, q6[0], q6[1] - 26, 36, 96, p(2, 'شش زیر دو', .5) * o5 * (1 - p(4, 0, .4))); haloAt(ar4, q4[0], q4[1] - 26, 36, 96, p(2, 'چهار زیر سه', .5) * o5 * (1 - p(4, 0, .4)));
      var dd = p(2, 'ممیزها', .5) * o5; if (dd > 0) { op(dr1, dd); var d1 = G1.pos(0, 1), d2 = G1.pos(1, 1); at(dr1, (d1[0] + d2[0]) / 2, (d1[1] + d2[1]) / 2); dr1.setAttribute('rx', f1(Math.abs(d1[0] - d2[0]) / 2 + 22)); } else op(dr1, 0);
      chipAt(nd, 270, 340, p(2, 'ممیزها', .5) * o5);
      /* ۳ */
      chipAt(as46, 270, 400, p(3, 'چهل و شش', .5) * o5); chipAt(cal, 270, 460, p(3, 'همان نه', .5) * o5);
      /* ۴: درست */
      var a4 = p(4, 0, .6) * o5;
      C1.set(a4, a4, [p(4, 'زیر هم', 1) * o5, p(4, 'زیر هم', 1, .06) * o5], [0, p(4, 'صفر می‌گذاریم', .5) * o5], p(4, 'صدم:', .5) * o5);
      [[3, 'صدم:'], [2, 'دهم:'], [1, 'یکان:']].forEach(function (q, k) { var nx = ['دهم:', 'یکان:', 'حاصل'][k]; C1.hl(q[0], p(4, q[1], .4) * (1 - p(4, nx, .4)) * o5); C1.out(q[0], p(4, q[1], .6, .06) * o5); });
      C1.out(0, p(4, 'سیزده.', .6) * o5); if (p(4, 'سیزده.', .1) <= 0) C1.out(0, 0);
      pop(ok1, 700, C1.Y(2), p(4, 'نزدیک سیزده', .5) * o5); chipAt(good1, 580, C1.bottom() + 40, p(4, 'نزدیک سیزده', .5) * o5);
      /* ۵ */
      var o9 = 1, a5 = p(5, 0, .6);
      chipAt(est2, 560, 150, p(5, 'پنج و یک', .5) * (1 - p(6, 0, .4))); chipAt(wr2, 560, 220, p(5, 'شش و سیزده', .5) * (1 - p(6, 0, .4))); chipAt(why, 560, 290, p(5, 'باز هم', .5) * (1 - p(6, 0, .4)));
      /* ۶: جدول اشتباه با ۱۳ در دو خانه */
      var a6 = p(6, 0, .6);
      C2w.set(a6, a6, [p(6, 0, 1), p(6, 0, 1, .1)], null, p(6, 'سیزده دهم', .5));
      C2w.hl(1, p(6, 'هشت دهم', .4) * (1 - p(6, 'سیزده را', .4)));
      chipAt(c13, 296, C2w.bottom() + 34, p(6, 'سیزده دهم', .5) * (1 - p(7, 0, .5)));
      var aw = p(6, 'سیزده را', .6); C2w.out(1, aw, '1'); C2w.out(2, aw, '3'); C2w.out(0, p(6, 'سیزده را', .6, .05), '6');
      if (aw > 0) haloAt(hl2, (C2w.X(1) + C2w.X(2)) / 2, C2w.Y(2), 130, 46, aw * (1 - p(7, 0, .5))); else op(hl2, 0);
      chipAt(two, 296, C2w.bottom() + 80, p(6, 'انگار', .5) * (1 - p(7, 0, .5))); pop(x2, 400, C2w.Y(2), p(6, 'انگار', .5) * (1 - p(7, 0, .5)));
      /* ۷: ۱۳ دهم = یک واحد و ۳ دهم */
      var a7 = p(7, 0, .6), mg = p(7, 'ده دهم، یک', 1), o8 = 1 - p(8, 'حاصل درست', .5);
      s13.set(a7 * o8, a7 * o8, 13 * a7);
      if (mg > 0) { op(uBar, mg * o8); uBar.setAttribute('x', 121.5); uBar.setAttribute('y', 404); uBar.setAttribute('width', f1(297 * eio(mg))); } else op(uBar, 0);
      chipAt(l10, 270, 470, mg * o8); chipAt(l3, 465, 470, p(7, 'سه دهم', .5) * o8);
      C2.set(p(7, 'سه را', .6), p(7, 'سه را', .6), [p(7, 'سه را', 1), p(7, 'سه را', 1, .06)], null, p(7, 'سه را', .6));
      C2.hl(1, p(7, 'سه را', .5) * (1 - p(8, 0, .5))); C2.out(1, p(7, 'سه را در', .6)); C2.carry(1, p(7, 'یکی به یکان', 1.1));
      C2.hl(0, p(8, 0, .5) * (1 - p(8, 'حاصل درست', .5))); C2.out(0, p(8, 'هفت.', .6)); pop(ok2, 700, C2.Y(2), p(8, 'حاصل درست', .5));
      chipAt(one, 560, C2.bottom() + 40, p(8, 'یادت باشد', .6));
      thk(x, sh, 640, 260); void o9; void a5;
      bAt(bs, C2.X(0), C2.Y(2), t, x, 8, W(8, 'هفت.'));
    };
  };

  /* ───────── تمرین ۱: سه جمع تقریبی و دقیق ───────── */
  A.approx = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['اول تقریبی', 0, W(0, 'تقریبی')], ['بعد دقیق', 0, W(0, 'دقیق')]], gap: 260 }), L = Q.layer;
    var cfg = { x: 250, y: 124, cw: 64, hh: 30, rh: 42, cols: ['دهگان', 'یکان', 'دهم', 'صدم', 'هزارم'], dot: 1, fs: 26, hs: 14, rcol: [BLUE, ORA, PUR] };
    function mk(rows, res) { var o = {}; for (var k in cfg) o[k] = cfg[k]; o.rows = rows; o.res = res; return colAdd(sv, L, o); }
    var CA = [mk(['2.78', '3.4', '51.009'], '57.189'), mk(['1.2', '25.96', '41.019'], '68.179'), mk(['2.125', '13.049'], '15.174')];
    var EST = [['2 + 3 + 51 = 56', 1, 'پنجاه و شش'], ['1 + 25 + 41 = 67', 4, 'شصت و هفت'], ['2 + 13 = 15', 7, 'پانزده.']].map(function (q) { return { e: eqc(sv, L, q[0], PUR, 21), i: q[1], n: q[2] }; });
    var NUMS = [[['2.78', 2], ['3.4', 1], ['51.009', 3]], [['1.2', 1], ['25.96', 2], ['41.019', 3]], [['2.125', 3], ['13.049', 3]]].map(function (r) { return r.map(function (q, k) { return coverE(sv, L, q[0], [BLUE, ORA, PUR][k], 380, 190 + k * 64, q[1]); }); });
    var WK = [
      mkWalk(sv, L, CA[0], [[4, 2, 'هزارم:', null, null, '0 + 0 + 9 = 9'], [3, 2, 'صدم:', null, null, '8 + 0 + 0 = 8'], [2, 2, 'دهم:', 'یک را می‌نویسیم', 'یکی به یکان', '7 + 4 + 0 = 11'], [1, 3, 'یکان:', 'هفت.', null, '2 + 3 + 1 + 1 = 7'], [0, 3, 'دهگان:', null, null, '5']], null, ORA),
      mkWalk(sv, L, CA[1], [[4, 5, 'هزارم:', null, null, '9'], [3, 5, 'صدم:', null, null, '6 + 1 = 7'], [2, 5, 'دهم:', 'یک را می‌نویسیم', 'یکی به یکان', '2 + 9 + 0 = 11'], [1, 5, 'یکان:', 'هشت.', null, '1 + 5 + 1 + 1 = 8'], [0, 5, 'دهگان:', null, null, '2 + 4 = 6']], null, ORA),
      mkWalk(sv, L, CA[2], [[4, 8, 'هزارم:', 'چهار را', 'یکی به صدم', '5 + 9 = 14'], [3, 8, 'صدم:', 'هفت.', null, '2 + 4 + 1 = 7'], [2, 8, 'دهم:', null, null, '1 + 0 = 1'], [1, 8, 'یکان:', null, null, '2 + 3 = 5'], [0, 8, 'دهگان:', null, null, '1']], null, ORA)];
    var RES = [['57.189', 3, 'پنجاه و هفت'], ['68.179', 6, 'شصت و هشت'], ['15.174', 8, 'حاصل:']].map(function (q) { return { e: eqc(sv, L, q[0], GRN, 22), i: q[1], n: q[2] }; });
    var tb = [0, 1, 2].map(function (k) { var c = g(L); K.rr(c, -150, -24, 300, 48, 24, '#fff', '#dee2e6', 2); op(c, 0); return c; });
    var tbE = [['56', '57.189'], ['67', '68.179'], ['15', '15.174']].map(function (q) { return [nl(L, q[0], PUR, 24), nl(L, q[1], GRN, 24), nl(L, '<', INK, 24)]; });
    var why = pc(sv, L, 'دقیق کمی بیشتر: رقم‌های اعشاری هم چیزی اضافه می‌کنند', GRN, '#fff', 16);
    var thk = think(sv, L), bs = K.burst(L, 18);
    var SEG = [[1, 4], [4, 7], [7, 9]];
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x);
      CA.forEach(function (C, k) {
        var s0 = SEG[k][0], f = p(s0 + 1, 0, .6) * (1 - p(SEG[k][1], 0, .6)), oe = p(s0, 0, .5) * (1 - p(s0 + 1, 0, .5));
        NUMS[k].forEach(function (n) { n.set(oe, p(s0, 'تقریبی', .8)); });
        chipAt(EST[k].e, 380, 400, p(EST[k].i, EST[k].n, .5) * (1 - p(s0 + 1, 0, .5)));
        var rr = C.rows.map(function (_, r) { return p(s0 + 1, 'دقیق', 1.2, r * .03) * (1 - p(SEG[k][1], 0, .6)); });
        C.set(f, f, rr, rr.map(function (a) { return a; }), f);
        WK[k](p, 1 - p(SEG[k][1], 0, .6));
        chipAt(RES[k].e, 640, C.Y(C.n), p(RES[k].i, RES[k].n, .5) * (1 - p(SEG[k][1], 0, .6)));
      });
      /* ۹: جدول مقایسه */
      tb.forEach(function (c, k) { var a = p(9, 0, .5, 0) * cl(p(9, 0, .5 + k * .3)); pop(c, 380, 190 + k * 70, a); put(tbE[k][0], 300, 190 + k * 70, a, 1); put(tbE[k][2], 352, 190 + k * 70, a, 1); put(tbE[k][1], 430, 190 + k * 70, a, 1); });
      chipAt(why, 380, 420, p(9, 'چون', .6));
      thk(x, sh, 640, 240);
      bAt(bs, 380, 260, t, x, 9, 0);
    };
  };

  /* ───────── تمرین ۲: ماشین‌های + ۱٫۹۹ ───────── */
  function machE(sv, p) { var c = g(p); K.rr(c, -27, -28, 54, 56, 10, '#e7f5ff', BLUE, 3); var gr = S(c, 'path', { d: 'M0 -11 L4 -4 L11 -4 L6 2 L8 10 L0 6 L-8 10 L-6 2 L-11 -4 L-4 -4 Z', fill: LBLU, stroke: BLUE, 'stroke-width': 1.5 }); T(c, 0, 19, '+1.99', { size: 12, w: 900, fill: BLUE, ltr: true }); at(gr, 0, -6); c.gear = gr; op(c, 0); return c; }
  A.machines = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['هر ماشین: به اضافهٔ ۱٫۹۹', 0, W(0, 'کار تمام')], ['شروع: ۲٫۰۱', 0, W(0, 'عدد اول')]], gap: 300 }), L = Q.layer;
    var NX = [52, 211, 370, 529, 688], MX = [131, 290, 449, 608], Y0 = 150;
    var M = MX.map(function () { return machE(sv, L); }), ar = MX.map(function () { return [ln(L, BLUE, 2.5), ln(L, BLUE, 2.5)]; });
    var NV = ['2.01', '4', '5.99', '7.98', '9.97'].map(function (s, k) { return eqc(sv, L, s, k ? GRN : INK, k ? 20 : 19); });
    /* ۱: محور ۱ تا ۲ */
    var ax = axisN(L, { x0: 140, x1: 640, y: 330, n: 100, major: 100, half: 10, labs: function (k) { return k === 0 ? '1' : k === 100 ? '2' : null; }, size: 22 });
    var d199 = dotE(L, PNK, 8), l199 = nl(L, '1.99', PNK, 22), sF = ln(L, '#868e96', 3), sN = ln(L, PNK, 6), lF = pc(sv, L, '۰٫۹۹ فاصله', '#868e96', '#fff', 15), lN = pc(sv, L, '۰٫۰۱', PNK, '#fff', 15), near = pc(sv, L, '۱٫۹۹ به ۲ نزدیک‌تر است', PNK, '#fff', 18);
    /* ۲: حدس */
    var ax2 = axisN(L, { x0: 140, x1: 640, y: 380, n: 10, major: 2, labs: function (k) { return k % 2 ? null : String(k); }, size: 19 }), hp = hops(L, 5, ORA, function () { return '≈2'; }), g10 = pc(sv, L, 'حدس: حدود ۱۰', PUR, '#f3f0ff', 16);
    /* ۳ و ۵: جمع ستونی */
    var C1 = colAdd(sv, L, { x: 250, y: 230, cw: 64, hh: 30, rh: 42, cols: ['یکان', 'دهم', 'صدم'], dot: 0, rows: ['2.01', '1.99'], res: '4.00', fs: 26, hs: 14 });
    var C3 = colAdd(sv, L, { x: 250, y: 230, cw: 64, hh: 30, rh: 42, cols: ['یکان', 'دهم', 'صدم'], dot: 0, rows: ['5.99', '1.99'], res: '7.98', fs: 26, hs: 14 });
    var W1 = mkWalk(sv, L, C1, [[2, 3, 'صدم:', 'صفر و یکی', 'صفر و یکی', '1 + 9 = 10'], [1, 3, 'دهم:', 'صفر و یکی به یکان', 'یکی به یکان', '0 + 9 + 1 = 10'], [0, 3, 'یکان:', 'چهار.', null, '2 + 1 + 1 = 4']], 470, ORA);
    var W3 = mkWalk(sv, L, C3, [[2, 5, 'صدم:', 'هشت و یکی', 'هشت و یکی', '9 + 9 = 18'], [1, 5, 'دهم:', 'نه و یکی', 'نه و یکی', '9 + 9 + 1 = 19'], [0, 5, 'یکان:', 'هفت.', null, '5 + 1 + 1 = 7']], 470, ORA);
    var four = pc(sv, L, 'درست ۴!', GRN, '#fff', 20), m2 = eqc(sv, L, '4 + 1.99 = 5.99', GRN, 22), m4 = eqc(sv, L, '7.98 + 1.99 = 9.97', GRN, 22), cl10 = pc(sv, L, 'خیلی نزدیک به حدس ۱۰', PUR, '#fff', 18);
    var thk = think(sv, L), bs = K.burst(L, 18);
    var SI = [3, 4, 5, 6];
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x);
      /* زنجیرهٔ ماشین‌ها همیشه بالا */
      put(NV[0], NX[0], Y0, p(1, 0, .5), 1);
      M.forEach(function (m, k) {
        var a = p(1, 0, .5, 0) * cl(p(1, 0, .6 + k * .15)), run = p(SI[k], 0, 1.2);
        pop(m, MX[k], Y0, a); if (run > 0 && run < 1) m.gear.setAttribute('transform', 'translate(0 -6) rotate(' + (run * 360).toFixed(0) + ')');
        lnSet(ar[k][0], a, NX[k] + 33, Y0, MX[k] - 29, Y0); lnSet(ar[k][1], a, MX[k] + 29, Y0, NX[k + 1] - 33, Y0);
        put(NV[k + 1], NX[k + 1], Y0, p(SI[k], k === 0 ? 'درست چهار' : k === 1 ? 'می‌شود' : k === 2 ? 'حاصل:' : 'می‌شود', .6), 1);
      });
      /* ۱ */
      var o2 = 1 - p(2, 0, .5), a1 = p(1, 0, .7) * o2;
      ax.set(a1, p(1, 'بین یک و دو', 1.4) * o2, p(1, 'بین یک و دو', 1) * o2);
      put(d199, ax.X(99), 330, p(1, 'بین یک و دو', .5) * o2, 1); put(l199, ax.X(99), 280, p(1, 'بین یک و دو', .5) * o2, 1);
      lnSet(sN, p(1, 'تا دو فقط', .6) * o2, ax.X(99), 380, ax.X(100), 380); chipAt(lN, ax.X(99.5) + 20, 410, p(1, 'تا دو فقط', .5) * o2);
      lnSet(sF, p(1, 'تا یک', .8) * o2, ax.X(99), 380, ax.X(0), 380); chipAt(lF, ax.X(50), 410, p(1, 'تا یک', .5) * o2);
      chipAt(near, 380, 460, p(1, 'نزدیک‌تر', .5) * o2);
      /* ۲ */
      var o3 = 1 - p(3, 0, .5);
      ax2.set(p(2, 0, .6) * o3, p(2, 0, 1) * o3, p(2, 0, 1) * o3);
      hp.set(spanT(cx, t, x, 2, 'دو، چهار', 'پس جواب', 2.4) * 5, function (k) { return ax2.X(k * 2); }, 380, 5, o3, 26);
      chipAt(g10, 640, 76, p(2, 'تقریباً ده', .5));
      /* ۳: ماشین اول */
      var o4 = 1 - p(4, 0, .5), a3 = p(3, 'ماشین اول', .6) * o4;
      C1.set(a3, a3, [p(3, 'دو و یک صدم', 1) * o4, p(3, 'یک و نود', 1) * o4], null, a3);
      W1(p, o4); chipAt(four, 560, C1.Y(2), p(3, 'درست چهار', .5) * o4);
      /* ۴ */
      chipAt(m2, 380, 320, p(4, 'می‌شود', .6) * (1 - p(5, 0, .5)));
      /* ۵ */
      var o6 = 1 - p(6, 0, .5), a5 = p(5, 0, .6) * o6;
      C3.set(a5, a5, [p(5, 'پنج و نود', 1) * o6, p(5, 'یک و نود', 1) * o6], null, a5);
      W3(p, o6);
      /* ۶ */
      chipAt(m4, 380, 300, p(6, 'می‌شود', .6)); chipAt(cl10, 380, 380, p(6, 'خیلی نزدیک', .6));
      thk(x, sh, 640, 260);
      bAt(bs, NX[4], Y0, t, x, 6, W(6, 'می‌شود'));
    };
  };

  /* ───────── تمرین ۳: هرم‌های جمع ───────── */
  function pyr(sv, L, n, cw, chh, cx0, yb, gap) {
    /* هرم n‌تایی: ردیف r (۰ = پایین) دارای n−r خانه ؛ C[r][k] = {x,y,box,tx} */
    var C = [];
    for (var r = 0; r < n; r++) { C.push([]); for (var k = 0; k < n - r; k++) {
      var xx = cx0 + (k - (n - r - 1) / 2) * (cw + gap), yy = yb - r * (chh + gap), bx = g(L);
      K.rr(bx, -cw / 2, -chh / 2, cw, chh, 8, r === 0 ? '#fff3bf' : '#fff', r === 0 ? '#fab005' : '#adb5bd', 2); at(bx, xx, yy); op(bx, 0);
      C[r].push({ x: xx, y: yy, box: bx, tx: nl(L, '', INK, 19), es: nl(L, '', PUR, 17) });
    } }
    return C;
  }
  function cellSet(c, a, s, col) { pop(c.box, c.x, c.y, a); setT(c.tx, s); fillc(c.tx, col || INK); put(c.tx, c.x, c.y + 1, a > 0 && s ? a : 0, 1); }
  A.pyramid = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['هر خانه = جمع دو خانهٔ زیرش', 0, W(0, 'دو خانهٔ')], ['اول حدس بزن', 0, W(0, 'حدس')]], gap: 310 }), L = Q.layer;
    var R = pyr(sv, L, 4, 76, 42, 580, 450, 6), Lp = pyr(sv, L, 5, 62, 40, 560, 456, 5);
    var base = ['5.19', '2.2', '3.4', '5.06'], EST = [['5', '2', '3', '5'], ['7', '5', '8'], ['12', '13'], ['25']], EXA = [base, ['7.39', '5.6', '8.46'], ['12.99', '14.06'], ['27.05']];
    var rule = g(L), ra = ln(rule, ORA, 3), rb = ln(rule, ORA, 3), rp = nl(rule, '+', ORA, 22); op(rule, 1);
    var est = pc(sv, L, 'حدس: حدود ۲۵', PUR, '#f3f0ff', 16), est2 = pc(sv, L, 'حدس: حدود ۱۶', PUR, '#f3f0ff', 16);
    var cfg = function (rows, res) { return colAdd(sv, L, { x: 40, y: 140, cw: 56, hh: 28, rh: 40, cols: ['دهگان', 'یکان', 'دهم', 'صدم'], dot: 1, rows: rows, res: res, fs: 24, hs: 13 }); };
    var M1 = cfg(['5.19', '2.2'], '7.39'), M2 = cfg(['5.6', '8.46'], '14.06'), M3 = cfg(['12.99', '14.06'], '27.05'), M4 = cfg(['8.8', '8.8'], '17.6');
    var W1 = mkWalk(sv, L, M1, [[3, 4, 'صدم نه', null, null, null], [2, 4, 'دهم یک', null, null, '1 + 2 = 3'], [1, 4, 'یکان پنج', null, null, '5 + 2 = 7']], 360, ORA);
    var W2 = mkWalk(sv, L, M2, [[3, 6, 'هشت و چهل', null, null, '0 + 6 = 6'], [2, 6, 'دهم شش', 'صفر و یکی', 'صفر و یکی', '6 + 4 = 10'], [1, 6, 'چهارده و', null, null, '5 + 8 + 1 = 14']], 360, ORA);
    var W3 = mkWalk(sv, L, M3, [[3, 7, 'صدم:', 'پنج و یکی', 'پنج و یکی', '9 + 6 = 15'], [2, 7, 'دهم:', 'صفر و یکی', 'صفر و یکی', '9 + 0 + 1 = 10'], [1, 7, 'یکان:', null, null, '2 + 4 + 1 = 7'], [0, 7, 'دهگان:', null, null, '1 + 1 = 2']], 360, ORA);
    var W4 = mkWalk(sv, L, M4, [[2, 9, 'دهم‌ها', 'شش و یکی', 'شش و یکی', '8 + 8 = 16'], [1, 9, 'یکان هشت', null, null, '8 + 8 + 1 = 17']], 360, ORA);
    var e56 = eqc(sv, L, '2.2 + 3.4 = 5.6', GRN, 18), e846 = eqc(sv, L, '3.4 + 5.06 = 8.46', GRN, 18), e1299 = eqc(sv, L, '7.39 + 5.6 = 12.99', GRN, 18);
    var l44 = eqc(sv, L, '2.2 + 2.2 = 4.4', GRN, 18), l88 = eqc(sv, L, '4.4 + 4.4 = 8.8', GRN, 18);
    var thk = think(sv, L), bs = K.burst(L, 20);
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x);
      var oR = 1 - p(8, 0, .6);
      /* قاعده: دو خانه ← خانهٔ بالایی (جملهٔ ۱) */
      var ru = p(1, 'هر خانه', .8) * (1 - p(1, 'ردیف پایین', .5));
      lnSet(ra, ru, R[0][0].x, R[0][0].y - 20, R[1][0].x - 6, R[1][0].y + 22); lnSet(rb, ru, R[0][1].x, R[0][1].y - 20, R[1][0].x + 6, R[1][0].y + 22); put(rp, R[1][0].x, (R[0][0].y + R[1][0].y) / 2, ru, 1);
      /* ردیف‌ها: اول خالی، بعد حدس (بنفش)، بعد دقیق (سبز) */
      R.forEach(function (row, r) { row.forEach(function (c, k) {
        var aBox = p(1, 0, .5, 0) * cl(p(1, 0, .4 + r * .15)) * oR, s = '', col = INK;
        if (r === 0) { var ab = p(1, 'ردیف پایین', .5, k * .05); s = ab > 0 ? base[k] : ''; col = INK; }
        else {
          var eN = [['پنج و دو', 'دو و سه', 'سه و پنج، هشت'], ['هفت و پنج', 'پنج و هشت'], ['بیست و پنج.']][r - 1][k], ei = r === 1 ? 2 : 3;
          var xN = [['هفت و سی', 'پنج و شش دهم.', 'هشت و چهل و شش صدم.'], ['دوازده و نود', 'چهارده و شش'], ['بیست و هفت و پنج']][r - 1][k], xi = [[4, 5, 5], [6, 6], [7]][r - 1][k];
          if (p(xi, xN, .3) > 0) { s = EXA[r][k]; col = GRN; } else if (p(ei, eN, .3) > 0) { s = EST[r][k]; col = PUR; }
        }
        cellSet(c, aBox, s, col);
      }); });
      chipAt(est, 640, 76, p(3, 'حدود بیست', .5) * oR);
      /* کارهای دقیق در سمت چپ */
      var f1a = p(4, 0, .6) * (1 - p(5, 0, .5)); M1.set(f1a, f1a, [f1a, p(4, 'و دو و دو', .8) * (1 - p(5, 0, .5))], [0, f1a], f1a); W1(p, 1 - p(5, 0, .5));
      chipAt(e56, 200, 220, p(5, 'خانهٔ دوم', .5) * (1 - p(6, 0, .5))); chipAt(e846, 200, 290, p(5, 'خانهٔ سوم', .5) * (1 - p(6, 0, .5)));
      chipAt(e1299, 200, 470, p(6, 0, .5) * (1 - p(7, 0, .5)));
      var f2a = p(6, 'پنج و شش دهم و', .6) * (1 - p(7, 0, .5)); M2.set(f2a, f2a, [f2a, f2a], [f2a, 0], f2a); W2(p, 1 - p(7, 0, .5)); M2.out(0, p(6, 'چهارده و', .6) * (1 - p(7, 0, .5)));
      var f3a = p(7, 0, .6) * oR; M3.set(f3a, f3a, [f3a, f3a], null, f3a); W3(p, oR);
      /* هرم چپ */
      Lp.forEach(function (row, r) { row.forEach(function (c, k) {
        var aBox = p(8, 0, .5, 0) * cl(p(8, 0, .4 + r * .12)), s = '', col = INK;
        if (r === 0) s = p(8, 'پنج تا', .3) > 0 ? '1.1' : '';
        else if (r === 1 && k === 0 && p(8, 'دو و دو', .3) > 0 && p(9, 0, .1) <= 0) s = '2.2';
        if (r > 0 && p(8, 'حدس', .3) > 0 && p(9, 0, .1) <= 0 && !(r === 1 && k === 0)) { s = ['2', '4', '8', '16'][r - 1]; col = PUR; }
        if (r > 0 && p(9, ['همهٔ خانه', 'ردیف سوم', 'ردیف چهارم', 'هفده و شش'][r - 1], .3) > 0) { s = ['2.2', '4.4', '8.8', '17.6'][r - 1]; col = GRN; }
        if (r === 1 && k === 0 && p(9, 0, .1) <= 0 && p(8, 'دو و دو', .3) > 0) { s = '2.2'; col = INK; }
        cellSet(c, aBox, s, col);
      }); });
      chipAt(est2, 640, 76, p(8, 'بالا شانزده', .5));
      chipAt(l44, 200, 200, p(9, 'ردیف سوم', .5) * (1 - p(9, 'و بالا', .4))); chipAt(l88, 200, 260, p(9, 'ردیف چهارم', .5) * (1 - p(9, 'و بالا', .4)));
      var f4a = p(9, 'و بالا', .6); M4.set(f4a, f4a, [f4a, f4a], [0, 0], f4a); W4(p, 1); M4.out(0, p(9, 'هفده.', .6));
      thk(x, sh, 640, 260);
      bAt(bs, R[3][0].x, R[3][0].y, t, x, 7, W(7, 'بیست و هفت و پنج'));
    };
  };

  /* ───────── تمرین ۴: کارت‌های رنگی ───────── */
  var CC = { y: ['#ffe066', '#e8a400'], b: ['#a5d8ff', '#1c7ed6'], r: ['#ffa8a8', '#e03131'], g: ['#b2f2bb', '#2f9e44'] };
  function cardE(p, d, k) { var c = g(p), q = CC[k]; K.rr(c, -17, -23, 34, 46, 7, q[0], q[1], 2.5); T(c, 0, 2, d, { size: 24, w: 900, fill: '#212529', ltr: true }); op(c, 0); return c; }
  A.cards = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['از هر ۸ کارت استفاده کن', 0, W(0, 'هشت کارت')], ['بزرگ‌ترین و کوچک‌ترین', 0, W(0, 'بزرگ‌ترین')]], gap: 300 }), L = Q.layer;
    var KEY = ['y', 'b', 'r', 'g'], PL = ['یکان', 'دهم', 'صدم', 'هزارم'], GX = [250, 380, 510, 640], GY = 150;
    var sw = KEY.map(function (k, i) { var c = g(L); K.rr(c, -50, -20, 100, 40, 10, CC[k][0], CC[k][1], 2.5); T(c, 0, 1, PL[i], { size: 17, w: 900, fill: '#212529' }); op(c, 0); return c; });
    /* کارت‌ها: [رقم, رنگ, جای شروع پراکنده] */
    var D = [['8', 'y'], ['2', 'y'], ['7', 'b'], ['3', 'b'], ['6', 'r'], ['4', 'r'], ['9', 'g'], ['1', 'g']];
    var SC = [[300, 300], [520, 350], [420, 260], [230, 400], [600, 280], [360, 420], [480, 430], [650, 400]];
    var CD = D.map(function (q) { return cardE(L, q[0], q[1]); });
    var CD2 = D.map(function (q) { return cardE(L, q[0], q[1]); });
    var hcol = ['#e9ecef', CC.y[0], CC.b[0], CC.r[0], CC.g[0]];
    var mk = function (rows, res) { return colAdd(sv, L, { x: 190, y: 222, cw: 64, hh: 30, rh: 44, cols: ['دهگان', 'یکان', 'دهم', 'صدم', 'هزارم'], dot: 1, rows: rows, res: res, fs: 27, hs: 14, hcol: hcol }); };
    var T1 = mk(['8.361', '2.749'], '11.110'), T2 = mk(['8.769', '2.341'], '11.110');
    var W1 = mkWalk(sv, L, T1, [[4, 5, 'هزارم:', 'صفر و یکی', 'صفر و یکی', '1 + 9 = 10'], [3, 5, 'صدم:', 'یک و یکی به دهم', 'یک و یکی به دهم', '6 + 4 + 1 = 11'], [2, 5, 'دهم:', 'یک و یکی به یکان', 'یک و یکی به یکان', '3 + 7 + 1 = 11'], [1, 5, 'یکان:', 'یازده.', null, '8 + 2 + 1 = 11']], 470, ORA);
    var W2 = mkWalk(sv, L, T2, [[4, 7, 'هزارم:', null, 'صدم:', '9 + 1 = 10'], [3, 7, 'صدم:', null, 'دهم:', '6 + 4 + 1 = 11'], [2, 7, 'دهم:', null, 'یکان:', '7 + 3 + 1 = 11'], [1, 7, 'یکان:', 'یازده.', null, '8 + 2 + 1 = 11']], 470, ORA);
    var est = pc(sv, L, 'حدس: کمی بیشتر از ۱۰', PUR, '#f3f0ff', 16), e10 = eqc(sv, L, '8 + 2 = 10', PUR, 20);
    var big = pc(sv, L, 'بزرگ‌ترین: کارت‌های بزرگ‌تر', PNK, '#fff', 16), sml = pc(sv, L, 'کوچک‌ترین: کارت‌های کوچک‌تر', BLUE, '#fff', 16);
    var again = pc(sv, L, 'باز هم ۱۱٫۱۱۰!', GRN, '#fff', 19);
    var why = [['8 + 2 = 10', 'یکان‌ها: ده'], ['0.7 + 0.3 = 1', 'ده دهم = یک'], ['0.06 + 0.04 = 0.1', 'ده صدم = یک دهم'], ['0.009 + 0.001 = 0.01', 'ده هزارم = یک صدم']].map(function (q, i) { var c = g(L); pop(eqc(sv, c, q[0], CC[KEY[i]][1], 19), -90, 0, 1); pop(pc(sv, c, q[1], CC[KEY[i]][1], CC[KEY[i]][0], 15), 135, 0, 1); op(c, 0); return c; });
    var tot = eqc(sv, L, '10 + 1 + 0.1 + 0.01 = 11.11', GRN, 22);
    var thk = think(sv, L), bs = K.burst(L, 20);
    /* جای کارت در گروه رنگی، و در جدول */
    function gpos(i) { var k = Math.floor(i / 2), s = i % 2; return [GX[k] - 20 + s * 40, GY + 60]; }
    var R1 = [[0, 0, 1], [3, 0, 2], [4, 0, 3], [7, 0, 4], [1, 1, 1], [2, 1, 2], [5, 1, 3], [6, 1, 4]];   /* [کارت, ردیف, ستون] — ۸٫۳۶۱ و ۲٫۷۴۹ */
    var R2 = [[0, 0, 1], [2, 0, 2], [4, 0, 3], [6, 0, 4], [1, 1, 1], [3, 1, 2], [5, 1, 3], [7, 1, 4]];   /* ۸٫۷۶۹ و ۲٫۳۴۱ */
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x);
      var o8 = 1 - p(8, 0, .6);
      /* ۱: جدول رنگ‌ها */
      sw.forEach(function (c, i) { pop(c, GX[i], GY, p(1, ['زرد', 'آبی', 'قرمز', 'سبز'][i], .5) * o8); });
      /* کارت‌ها: پراکنده ← گروه رنگی ← جدول ۱ */
      var srt = p(2, 'بر اساس رنگ', .4, 0), into1 = p(4, 0, 1.4), o5 = 1 - p(6, 0, .5);
      CD.forEach(function (c, i) {
        var a = p(1, 'هر عدد ما', .5, i * .02) * o5;
        var gp = gpos(i), su = eio(cl(p(2, ['زردها', 'زردها', 'آبی‌ها', 'آبی‌ها', 'قرمزها', 'قرمزها', 'سبزها', 'سبزها'][i], .7))) * (srt > 0 ? 1 : 0);
        var xx = lerp(SC[i][0], gp[0], su), yy = lerp(SC[i][1], gp[1], su), rot = (1 - su) * ((i * 37) % 30 - 15);
        var rr = R1.filter(function (q) { return q[0] === i; })[0], go = cl(into1 * 1.6 - (rr[1] * 4 + rr[2] - 1) * .1);
        if (go > 0) { xx = lerp(xx, T1.X(rr[2]), eio(go)); yy = lerp(yy, T1.Y(rr[1]), eio(go)) - Math.sin(go * Math.PI) * 40; rot = 0; }
        if (a > 0 && go < 1) { op(c, cl(a * 2)); c.setAttribute('transform', 'translate(' + f1(xx) + ' ' + f1(yy) + ') rotate(' + rot.toFixed(0) + ')'); } else op(c, 0);
      });
      var a4 = p(4, 0, .6) * o5, landed = into1 >= .9 ? 1 : 0;
      T1.set(a4, a4, [landed * o5, landed * o5], null, a4); W1(p, o5); T1.out(0, p(5, 'یازده.', .6) * o5);
      /* ۳ */
      chipAt(e10, 380, 330, p(3, 'هشت و دو', .5) * (1 - p(4, 0, .5))); chipAt(est, 640, 76, p(3, 'کمی بیشتر', .5) * o8);
      /* ۶: کارت‌های دوم از گروه‌ها به جدول ۲ */
      var into2 = p(6, 'هشت، هفت', 2.2) * 0 + Math.max(p(6, 'هشت، هفت', 1.6) * .5, p(6, 'کوچک‌ترین عدد', 1.6) * 1);
      CD2.forEach(function (c, i) {
        var a = p(6, 0, .5) * o8, rr = R2.filter(function (q) { return q[0] === i; })[0];
        var go = rr[1] === 0 ? cl(p(6, 'هشت، هفت', 1.6) * 1.6 - (rr[2] - 1) * .15) : cl(p(6, 'کوچک‌ترین عدد', 1.6) * 1.6 - (rr[2] - 1) * .15);
        var gp = gpos(i), xx = lerp(gp[0], T2.X(rr[2]), eio(go)), yy = lerp(gp[1], T2.Y(rr[1]), eio(go)) - Math.sin(go * Math.PI) * 40;
        if (a > 0 && go < 1) { op(c, cl(a * 2)); at(c, xx, yy); } else op(c, 0);
      });
      void into2;
      var a6 = p(6, 0, .6) * o8;
      T2.set(a6, a6, [p(6, 'هشت، هفت', 1.6) >= .99 ? o8 : 0, p(6, 'کوچک‌ترین عدد', 1.6) >= .99 ? o8 : 0], null, a6); W2(p, o8); T2.out(0, p(7, 'یازده.', .6) * o8);
      chipAt(big, 270, 470, p(6, 'بزرگ‌ترین', .5) * (1 - p(7, 0, .5))); chipAt(sml, 520, 470, p(6, 'کوچک‌ترین', .5) * (1 - p(7, 0, .5)));
      chipAt(again, 640, T2.Y(2), p(7, 'باز هم', .6) * o8);
      /* ۸: چرا همیشه ۱۱٫۱۱ */
      why.forEach(function (c, i) { pop(c, 380, 160 + i * 66, p(8, ['یکان‌ها', 'دهم‌ها', 'صدم‌ها', 'هزارم‌ها'][i], .5)); });
      chipAt(tot, 380, 440, p(8, 'یازده و یازده', .6));
      thk(x, sh, 640, 260);
      bAt(bs, T1.X(1), T1.Y(2), t, x, 5, W(5, 'یازده و صد'));
    };
  };

  /* ───────── تمرین ۵: محیط — مورچه دور شکل راه می‌رود ───────── */
  function polyW(L, pts, labs, col) {
    var n = pts.length, ed = [], lb = [], c = g(L);
    var fill = S(c, 'path', { d: 'M' + pts.map(function (q) { return q.join(' '); }).join(' L') + ' Z', fill: '#fff9db', stroke: '#ced4da', 'stroke-width': 2 });
    for (var i = 0; i < n; i++) ed.push(ln(c, col || ORA, 6));
    var cxm = pts.reduce(function (s, q) { return s + q[0]; }, 0) / n, cym = pts.reduce(function (s, q) { return s + q[1]; }, 0) / n;
    labs.forEach(function (s, i) { var a = pts[i], b = pts[(i + 1) % n], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = mx - cxm, dy = my - cym, d = Math.sqrt(dx * dx + dy * dy) || 1; lb.push({ e: nl(c, s, INK, 19), x: mx + dx / d * 26, y: my + dy / d * 22 }); });
    var ant = g(c); S(ant, 'circle', { cx: -7, r: 4.5, fill: '#5c3d00' }); S(ant, 'circle', { cx: 0, r: 4, fill: '#5c3d00' }); S(ant, 'circle', { cx: 7, r: 5, fill: '#5c3d00' }); S(ant, 'path', { d: 'M-2 -3 L-5 -9 M2 -3 L4 -9 M-2 3 L-5 9 M2 3 L4 9', stroke: '#5c3d00', 'stroke-width': 1.5 }); op(ant, 0);
    op(c, 0);
    return { lb: lb, set: function (a, u, aL, hot) {
      if (a <= 0) { op(c, 0); return; } op(c, cl(a * 2));
      for (var i = 0; i < n; i++) { var f = cl(u - i), q1 = pts[i], q2 = pts[(i + 1) % n]; lnSet(ed[i], f, q1[0], q1[1], q2[0], q2[1]); fillc(ed[i], i === hot ? PNK : (col || ORA)); ed[i].setAttribute('stroke', i === hot ? PNK : (col || ORA)); }
      if (u > 0 && u < n) { var k = Math.floor(u), ff = eio(u - k), A1 = pts[k], B1 = pts[(k + 1) % n]; op(ant, 1); ant.setAttribute('transform', 'translate(' + f1(lerp(A1[0], B1[0], ff)) + ' ' + f1(lerp(A1[1], B1[1], ff)) + ') rotate(' + (Math.atan2(B1[1] - A1[1], B1[0] - A1[0]) * 180 / Math.PI).toFixed(0) + ')'); } else op(ant, 0);
      lb.forEach(function (l, i) { put(l.e, l.x, l.y, typeof aL === 'number' ? aL : (aL[i] || 0), 1); });
    } };
  }
  A.perim = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['محیط چندضلعی‌ها', 0, W(0, 'محیط')], ['واحد: متر', 0, W(0, 'واحد')]], gap: 260 }), L = Q.layer;
    var P5 = polyW(L, [[150, 400], [330, 410], [400, 290], [290, 190], [140, 270]], ['4.3', '3.1', '3.6', '2.1', '2.7'], ORA);
    var P4 = polyW(L, [[120, 400], [360, 400], [440, 220], [200, 220]], ['5.75', '3.82', '5.75', '3.82'], BLUE);
    var PQ = polyW(L, [[140, 410], [380, 400], [420, 220], [190, 200]], ['5.6', '7.2', '4.1', '3.5'], GRN);
    var rule = pc(sv, L, 'محیط = جمع همهٔ ضلع‌ها', ORA, '#fff', 19);
    var e5 = eqc(sv, L, '2 + 4 + 3 + 3 + 2 = 14', PUR, 19), t5 = eqc(sv, L, '0.7 + 0.3 + 0.1 + 0.6 + 0.1 = 1.8', ORA, 17), u5 = eqc(sv, L, '14 + 1 = 15', ORA, 19), r5 = eqc(sv, L, '15.8', GRN, 26), m5 = pc(sv, L, 'پنج‌ضلعی: ۱۵٫۸ متر', GRN, '#fff', 18);
    var s18 = pc(sv, L, '۱۸ دهم = ۱ و ۸ دهم', ORA, '#fff', 16);
    var opp = pc(sv, L, 'ضلع‌های روبه‌رو برابرند', BLUE, '#fff', 17);
    var CP = colAdd(sv, L, { x: 480, y: 130, cw: 58, hh: 28, rh: 40, cols: ['دهگان', 'یکان', 'دهم', 'صدم'], dot: 1, rows: ['3.82', '5.75'], res: '9.57', fs: 24, hs: 13 });
    var CP2 = colAdd(sv, L, { x: 480, y: 130, cw: 58, hh: 28, rh: 40, cols: ['دهگان', 'یکان', 'دهم', 'صدم'], dot: 1, rows: ['9.57', '9.57'], res: '19.14', fs: 24, hs: 13 });
    var WP = mkWalk(sv, L, CP, [[3, 5, 'صدم:', null, null, '2 + 5 = 7'], [2, 5, 'دهم:', 'پنج و یکی', 'پنج و یکی', '8 + 7 = 15'], [1, 5, 'یکان:', 'نه.', null, '3 + 5 + 1 = 9']], 340, BLUE);
    var WP2 = mkWalk(sv, L, CP2, [[3, 6, 'صدم:', 'چهار و یکی', 'چهار و یکی', '7 + 7 = 14'], [2, 6, 'دهم:', 'یک و یکی', 'یک و یکی', '5 + 5 + 1 = 11'], [1, 6, 'یکان:', 'نوزده.', null, '9 + 9 + 1 = 19']], 340, BLUE);
    var half = pc(sv, L, 'نصف محیط: ۹٫۵۷', BLUE, '#fff', 17), m4 = pc(sv, L, 'متوازی‌الاضلاع: ۱۹٫۱۴ متر', GRN, '#fff', 18);
    var eq = eqc(sv, L, '3 + 5 + 7 + 4 = 19', PUR, 19), tq = eqc(sv, L, '0.5 + 0.6 + 0.2 + 0.1 = 1.4', GRN, 17), uq = eqc(sv, L, '19 + 1 = 20', GRN, 19), rq = pc(sv, L, 'چهارضلعی: ۲۰٫۴ متر', GRN, '#fff', 18);
    var all = [pc(sv, L, '۱۵٫۸ متر', ORA, '#fff', 17), pc(sv, L, '۱۹٫۱۴ متر', BLUE, '#fff', 17), pc(sv, L, '۲۰٫۴ متر', GRN, '#fff', 17)];
    var thk = think(sv, L), bs = K.burst(L, 18);
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x), sp = function (i, a, b, d) { return spanT(cx, t, x, i, a, b, d); };
      /* ۱ تا ۳: پنج‌ضلعی */
      var o4 = 1 - p(4, 0, .6), a1 = p(1, 0, .6) * o4;
      var u1 = sp(1, 'مورچه‌ای', 'پس محیط', 3) * 5;
      var hot = -1, u2 = sp(2, 'دو و هفت', 'حدس', 4) * 5; if (u2 > 0 && u2 < 5) hot = (Math.floor(u2) + 4) % 5;
      P5.set(a1, p(2, 0, .1) > 0 ? 5 : u1, p(2, 0, .1) > 0 ? [0, 1, 2, 3, 4].map(function (i) { return cl(u2 - ((i + 1) % 5)); }) : 0, hot);
      chipAt(rule, 600, 140, p(1, 'پس محیط', .5) * o4);
      chipAt(e5, 580, 220, p(2, 'حدس', .5) * o4);
      chipAt(t5, 560, 290, p(3, 'دهم‌ها', .5) * o4); chipAt(s18, 600, 340, p(3, 'هشت را', .5) * o4); chipAt(u5, 600, 390, p(3, 'با یکی', .5) * o4); chipAt(m5, 580, 450, p(3, 'محیط:', .6) * o4);
      /* ۴ تا ۶: متوازی‌الاضلاع */
      var o7 = 1 - p(7, 0, .6), a4 = p(4, 0, .6) * o7;
      P4.set(a4, a4 * 4, [p(4, 'سه و هشتاد', .5), p(4, 'سه و هشتاد', .5), p(4, 'چهار ضلع داریم', .6), p(4, 'چهار ضلع داریم', .6)].map(function (v, i) { return [p(4, 'پنج و هفتاد', .5), p(4, 'سه و هشتاد', .5), p(4, 'چهار ضلع داریم', .6), p(4, 'چهار ضلع داریم', .6)][i] * o7; }), p(5, 0, .1) > 0 && p(6, 0, .1) <= 0 ? 0 : -1);
      chipAt(opp, 280, 470, p(4, 'روبه‌رو', .5) * o7);
      var f5 = p(5, 0, .6) * (1 - p(6, 0, .5)); CP.set(f5, f5, [f5, p(5, 0, 1, .03) * (1 - p(6, 0, .5))], null, f5); WP(p, 1 - p(6, 0, .5));
      chipAt(half, 600, 400, p(5, 'نصف محیط', .5) * (1 - p(6, 0, .5)));
      var f6 = p(6, 0, .6) * o7; CP2.set(f6, f6, [f6, p(6, 'با خودش', .8) * o7], null, f6); WP2(p, o7); CP2.out(0, p(6, 'نوزده.', .6) * o7);
      chipAt(m4, 600, 400, p(6, 'محیط:', .6) * o7);
      /* ۷ و ۸: چهارضلعی */
      var a7 = p(7, 0, .6), u7 = sp(7, 'سه و پنج', 'حدس', 3) * 4;
      PQ.set(a7, u7, [0, 1, 2, 3].map(function (i) { return cl(u7 - ((i + 1) % 4)); }), -1);
      chipAt(eq, 590, 160, p(7, 'حدس', .5));
      chipAt(tq, 580, 230, p(8, 'دهم‌ها', .5)); chipAt(uq, 600, 290, p(8, 'با یکی', .5)); chipAt(rq, 590, 350, p(8, 'محیط:', .6));
      all.forEach(function (c, i) { chipAt(c, 480 + i * 100, 440, p(8, 'محیط:', .5, i * .02)); });
      thk(x, sh, 640, 260);
      bAt(bs, 590, 350, t, x, 8, W(8, 'محیط:'));
    };
  };

  /* ───────── تمرین ۶: ترازو ───────── */
  A.scale = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['میوه‌ها تقریباً چند کیلوگرم‌اند؟', 0, W(0, 'تقریباً')]], gap: 300 }), L = Q.layer;
    var OX = 290, OY = 300, R0 = 150;
    var dial = g(L); S(dial, 'circle', { r: R0 + 14, fill: '#e9ecef', stroke: '#495057', 'stroke-width': 5 }); S(dial, 'circle', { r: R0, fill: '#fff' }); at(dial, OX, OY); op(dial, 0);
    function ang(v) { return (v * 360 - 90) * Math.PI / 180; }
    function pt(v, r) { return [OX + Math.cos(ang(v)) * r, OY + Math.sin(ang(v)) * r]; }
    var tk = []; for (var k = 0; k < 50; k++) { var a1 = pt(k / 50, R0 - (k % 10 ? 10 : k % 5 ? 0 : 22)), a2 = pt(k / 50, R0); var e = S(L, 'line', { x1: f1(a1[0]), y1: f1(a1[1]), x2: f1(a2[0]), y2: f1(a2[1]), stroke: INK, 'stroke-width': k % 10 ? 1.4 : 3 }); op(e, 0); tk.push(e); }
    var lbs = ['0', '0.2', '0.4', '0.6', '0.8'].map(function (s, k) { var q = pt(k / 5, R0 - 44); var e = nl(L, s, INK, 22); return { e: e, x: q[0], y: q[1] }; });
    var lap = S(L, 'path', { fill: 'none', stroke: PNK, 'stroke-width': 7, 'stroke-linecap': 'round' }); op(lap, 0);
    var mid = pt(.7, R0 - 44), m07 = nl(L, '0.7', ORA, 20), mt = pt(.7, R0 - 24), mtk = dotE(L, ORA, 6);
    var needle = g(L); S(needle, 'path', { d: 'M-5 0 L0 -' + (R0 - 18) + ' L5 0 Z', fill: RED }); S(needle, 'circle', { r: 10, fill: INK }); at(needle, OX, OY); op(needle, 0);
    var kg = pc(sv, L, 'یک دور کامل = ۱ کیلوگرم', PNK, '#fff', 18), md = pc(sv, L, 'وسط ۰٫۶ و ۰٫۸ ← ۰٫۷', ORA, '#fff', 17), ab = pc(sv, L, 'تقریباً ۰٫۶ کیلوگرم', GRN, '#fff', 20);
    var bar = strip(L, { x: 500, y: 334, w: 240, h: 36, n: 10, col: LGRN }), b0 = nr(L, '۱۰۰۰ گرم', INK, 17), hund = pc(sv, L, 'هر قسمت ۱۰۰ گرم', GRN, '#fff', 15), g600 = pc(sv, L, '۶ قسمت = ۶۰۰ گرم', GRN, '#fff', 19);
    var cnt = [1, 2, 3, 4, 5, 6].map(function (k) { return nl(L, String(k), GRN, 14); });
    var thk = think(sv, L), bs = K.burst(L, 18);
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x), sp = function (i, a, b, d) { return spanT(cx, t, x, i, a, b, d); };
      var a1 = p(1, 0, .7); pop(dial, OX, OY, a1);
      tk.forEach(function (e, k) { op(e, cl(p(1, 0, 1.5) * 52 - k)); });
      lbs.forEach(function (l, k) { put(l.e, l.x, l.y, p(1, ['صفر بالای', 'دو دهم', 'چهار دهم', 'شش دهم', 'هشت دهم'][k], .5), 1); });
      /* ۲: یک دور کامل */
      var lp = sp(2, 'یک دور کامل', 'یک کیلوگرم', 2.2), oL = 1 - p(3, 0, .5);
      if (lp > 0 && oL > 0) { var d = '', N = Math.max(2, Math.round(lp * 60)); for (var i = 0; i <= N; i++) { var q = pt(lp * i / N, R0 + 26); d += (i ? ' L' : 'M') + f1(q[0]) + ' ' + f1(q[1]); } lap.setAttribute('d', d); op(lap, oL); } else op(lap, 0);
      chipAt(kg, 610, 150, p(2, 'یک کیلوگرم', .5));
      /* ۳: وسط ۰٫۶ و ۰٫۸ */
      put(m07, mid[0], mid[1], p(3, 'هفت دهم', .5) * (1 - p(4, 0, .5)), 1); put(mtk, mt[0], mt[1], p(3, 'درست وسط', .5) * (1 - p(4, 0, .5)), 1);
      chipAt(md, 610, 200, p(3, 'هفت دهم', .5) * (1 - p(6, 0, .5)));
      /* ۴: عقربه */
      var sw = sp(4, 'راه می‌افتد', 'می‌ایستد', 3), v = .64 * eio(sw);
      op(needle, p(4, 0, .5)); needle.setAttribute('transform', 'translate(' + OX + ' ' + OY + ') rotate(' + (v * 360).toFixed(1) + ')');
      chipAt(ab, 610, 254, p(5, 0, .6));
      /* ۶: ۶۰۰ گرم */
      var a6 = p(6, 0, .6);
      bar.set(a6, p(6, 'صد گرم', 1), sp(6, 'شش دهمش', 'پس میوه', 1.6) * 6);
      put(b0, 620, 376, p(6, 'هزار گرم', .5), 1); chipAt(hund, 620, 414, p(6, 'صد گرم', .5));
      cnt.forEach(function (e, k) { put(e, 512 + k * 24, 334, sp(6, 'شش دهمش', 'پس میوه', 1.6) * 6 > k + .5 ? 1 : 0, 1); });
      chipAt(g600, 620, 462, p(6, 'ششصد گرم', .6));
      thk(x, sh, 640, 300);
      bAt(bs, pt(.64, R0 - 40)[0], pt(.64, R0 - 40)[1], t, x, 4, W(4, 'می‌ایستد'));
    };
  };

  /* ───────── جمع‌بندی ───────── */
  A.summary = function (sv, cx) {
    var W = Wm(cx), bd = K.board(sv);
    function rowC(col, bg, y) { var c = K.card(sv, sv, 660, 104, { fill: bg, stroke: col }); return c; }
    var r1 = rowC(BLUE, '#e7f5ff'), r2 = rowC(ORA, '#fff4e6'), r3 = rowC(PUR, '#f3f0ff');
    T(r1, 150, -26, 'ممیزها زیر هم', { size: 22, w: 900, fill: BLUE }); T(r1, 150, 14, 'جای خالی: صفر', { size: 19, w: 900, fill: INK });
    T(r2, 150, -26, 'از کوچک‌ترین مرتبه', { size: 22, w: 900, fill: ORA }); T(r2, 150, 14, 'ده یا بیشتر: یکی می‌بریم', { size: 19, w: 900, fill: INK });
    T(r3, 150, -26, 'اول حدس تقریبی', { size: 22, w: 900, fill: PUR }); T(r3, 150, 14, 'دور بود؟ دوباره حساب کن', { size: 19, w: 900, fill: INK });
    /* مینی‌پویانمایی هر ردیف (سمت چپ کارت) */
    var DG = [['9', -217, -22], ['.', -205, -22], ['3', -193, -22], ['2', -180, -22], ['4', -217, 20], ['.', -205, 20], ['6', -193, 20]].map(function (q) { return { e: nl(r1, q[0], q[0] === '.' ? RED : INK, 24), x: q[1], y: q[2] }; }), z = nl(r1, '0', '#adb5bd', 24), dl = ln(r1, RED, 3, '4 3');
    var st = strip(r2, { x: -300, y: 0, w: 260, h: 28, n: 13, col: LORA }), ub = K.rr(r2, -298.5, -12.5, 197, 25, 5, LGRN, GRN, 2); op(ub, 0); var l13 = nl(r2, '13 = 10 + 3', ORA, 15);
    var e13 = eqc(sv, r3, '≈ 13', PUR, 20), ok = eqc(sv, r3, '13.92', GRN, 20), bad = eqc(sv, r3, '9.78', RED, 20), xx = cross(r3, .7), tk2 = tick(r3, .6);
    var bye = K.card(sv, sv, 520, 110, { fill: '#fff9db', stroke: '#fab005' });
    T(bye, 0, -18, 'خسته نباشی!', { size: 30, w: 900, raw: true }); T(bye, 0, 26, 'آموزگارت، مهدی شریفیان', { size: 22, fill: C.green, w: 900, raw: true });
    var bs = K.burst(sv, 22);
    return function (t, P, x) {
      var p = PPf(P, W); bd.set(x.clk);
      var oB = 1 - p(4, 0, .6);
      pop(r1, 380, 130, p(1, 0, .6) * oB); pop(r2, 380, 260, p(2, 0, .6) * oB); pop(r3, 380, 390, p(3, 0, .6) * oB);
      var lp = (x.clk % 5) / 5;
      DG.forEach(function (d, k) { put(d.e, d.x, d.y, p(1, 'زیر هم', .5, k * .01), 1); }); void lp;
      put(z, -180, 20, p(1, 'صفر', .5), 1); lnSet(dl, p(1, 'ممیزها', .6), -205, -46, -205, 42);
      var m = p(2, 'سیزده دهم', 1); st.set(p(2, 0, .6), p(2, 0, 1), 13 * p(2, 0, 1));
      op(ub, m); ub.setAttribute('width', f1(197 * eio(m))); put(l13, -170, 34, p(2, 'یک واحد و سه', .5), 1);
      chipAt(e13, -260, -18, p(3, 'حدس بزن', .5)); chipAt(bad, -150, -18, p(3, 'نه و هفتاد', .5)); pop(xx, -100, -18, p(3, 'جور درنمی‌آمد', .5));
      chipAt(ok, -150, 26, p(3, 'جور درنمی‌آمد', .5, .05)); pop(tk2, -100, 26, p(3, 'جور درنمی‌آمد', .5, .08));
      pop(bye, 380, 280, p(4, 0, .7));
      bs.set(380, 280, x.cues[4] == null ? 0 : cl((t - x.cues[4] - .2) / 1.6));
    };
  };

  /* ═════════ روند حل: نقشهٔ قدم‌ها ═════════ */
  var EX = {
    rod: { st: [['جمع', 1, 'جمع کنیم'], ['حدس ۶ تا ۸', 2, 'بین شش و هشت'], ['دهم‌ها', 3, 'ده قسمت'], ['شروع ۴٫۳', 4, 'خط خمیده'], ['دو جهش', 5, 'یک جهش'], ['۵ دهم', 7, 'پنج قسمت'], ['۶٫۸', 8, 'حسین آقا']] },
    axis2: { st: [['هر قسمت ۰٫۱', 1, 'ده قسمت'], ['۱٫۸', 2, 'یک واحد کامل'], ['۳ جهش', 4, 'سه جهش'], ['۴ دهم', 5, 'چهار قسمت'], ['۱۲ دهم', 6, 'دوازده دهم'], ['۵٫۲', 7, 'می‌شود']] },
    fuel: { st: [['حدس', 1, 'حدس'], ['سه تکه', 2, 'یک واحد'], ['مرحلهٔ ۱', 3, 'مرحلهٔ یک'], ['یکی می‌رود', 4, 'یک دهم به'], ['مرحلهٔ ۲', 5, 'مرحلهٔ دو'], ['مرحلهٔ ۳', 6, 'مرحلهٔ سه'], ['۳٫۷۵', 7, 'آقای تهرانی']] },
    saffron: { st: [['حدس', 1, 'حدس'], ['چهار تکه', 2, 'چهار تکه'], ['یکان', 3, 'مرحلهٔ یک'], ['دهم', 4, 'مرحلهٔ دو'], ['صدم', 5, 'مرحلهٔ سه'], ['هزارم', 6, 'مرحلهٔ چهار'], ['۴٫۷۹۹', 7, 'آقای حسینی']] },
    col3: { st: [['جدول', 1, 'جدول'], ['جای رقم‌ها', 2, 'عدد اول'], ['هزارم', 5, 'هزارم'], ['صدم', 6, 'ستون صدم'], ['دهم', 7, 'ستون دهم'], ['یکان', 8, 'ستون یکان'], ['حدس', 9, 'حدس'], ['هم‌مرتبه', 10, 'فقط رقم']] },
    cls1: { st: [['سرستون‌ها', 1, 'ردیف بالای'], ['تقریبی ۴۹', 2, 'چهل و نه'], ['در جدول', 3, 'در جدول'], ['هزارم', 5, 'هزارم'], ['صدم و دهم', 6, 'صدم'], ['یکان و دهگان', 8, 'یکان'], ['۵۰', 9, 'درست پنجاه']] },
    cls2: { st: [['سرستون‌ها', 1, 'جدول'], ['تقریبی ۱۴', 2, 'چهارده'], ['زیر هم', 3, 'زیر هم'], ['سه ستون', 5, 'هزارم:'], ['یکان ۱۴', 6, 'چهارده'], ['۱۴٫۲۸۷', 7, 'حاصل دقیق'], ['نزدیک‌اند', 8, 'بله']] },
    errors: { st: [['حدس ۱۳', 1, 'حاصل تقریبی'], ['ممیزها', 2, 'ممیزها'], ['درستش', 4, 'درستش'], ['حدس ۶', 5, 'حاصل تقریبی'], ['۱۳ دهم', 6, 'سیزده دهم'], ['یکی می‌بریم', 7, 'یکی به یکان'], ['۷٫۳', 8, 'هفت و سه']] },
    approx: { st: [['تقریبی ۵۶', 1, 'پنجاه و شش'], ['۵۷٫۱۸۹', 3, 'پنجاه و هفت'], ['تقریبی ۶۷', 4, 'شصت و هفت'], ['۶۸٫۱۷۹', 6, 'شصت و هشت'], ['تقریبی ۱۵', 7, 'پانزده'], ['۱۵٫۱۷۴', 8, 'حاصل:'], ['مقایسه', 9, 'حاصل دقیق']] },
    machines: { st: [['نزدیک ۲', 1, 'نزدیک‌تر'], ['حدس ۱۰', 2, 'تقریباً ده'], ['ماشین ۱', 3, 'ماشین اول'], ['ماشین ۲', 4, 'ماشین دوم'], ['ماشین ۳', 5, 'ماشین سوم'], ['ماشین ۴', 6, 'ماشین چهارم']] },
    pyramid: { st: [['قاعده', 1, 'قاعده'], ['حدس', 2, 'حدس'], ['بالا ≈ ۲۵', 3, 'بالای هرم'], ['ردیف دوم', 4, 'ردیف دوم'], ['ردیف سوم', 6, 'ردیف سوم'], ['۲۷٫۰۵', 7, 'بالای هرم'], ['هرم چپ', 8, 'هرم سمت چپ'], ['۱۷٫۶', 9, 'هفده و شش']] },
    cards: { st: [['رنگ‌ها', 1, 'جدول رنگ‌ها'], ['جدا کردن', 2, 'بر اساس رنگ'], ['حدس', 3, 'حدس'], ['نمونه', 4, 'نمونه'], ['جمع', 5, 'جمع ستونی'], ['بزرگ و کوچک', 6, 'بزرگ‌ترین'], ['چرا ۱۱٫۱۱؟', 8, 'چرا همیشه']] },
    perim: { st: [['محیط', 1, 'دور تا دور'], ['پنج‌ضلعی', 2, 'پنج‌ضلعی'], ['۱۵٫۸', 3, 'محیط:'], ['روبه‌رو', 4, 'روبه‌رو'], ['نصف محیط', 5, 'نصف محیط'], ['۱۹٫۱۴', 6, 'محیط:'], ['چهارضلعی', 7, 'چهارضلعی'], ['۲۰٫۴', 8, 'محیط:']] },
    scale: { st: [['عددها', 1, 'صفحهٔ ترازو'], ['یک دور', 2, 'یک دور کامل'], ['وسط', 3, 'درست وسط'], ['عقربه', 4, 'عقربه'], ['≈ ۰٫۶', 5, 'تقریباً'], ['۶۰۰ گرم', 6, 'ششصد گرم']] }
  };
  TB.solve(A, EX);
  return A;
});
