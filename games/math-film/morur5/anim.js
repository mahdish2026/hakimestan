/*!
 * math-film/morur5/anim.js — پویانمایی صحنه‌های فیلم «مرور فصل ۵: عددهای اعشاری» (صفحه‌های ۱۵۳ تا ۱۵۵ ریاضی پنجم)
 * هر صحنه اول تصویر پرسش کتاب و بعد پویانمایی هم‌گام با گفتار. هیچ چیز یکهو نه:
 * نوار و متر برای صفر آخر؛ ممیزهای زیر هم در جدول؛ ضرب بی‌ممیز و شمردن رقم‌های اعشاری؛ محورهای ذره‌بینی؛
 * رقم‌هایی که به جدول ارزش مکانی پرواز می‌کنند؛ تقریب تا دهم با نگاه به رقم صدم؛ ممیزی که با هر ×۱۰ یک خانه می‌پرد؛ کارت‌های رقم.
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
    var hl = halo(p, ORA, 4), bar = ln(p, INK, 3.5), plus = nl(p, o.op || '+', INK, 30);
    var D = [], R = [], Cy = [], r, c;
    for (r = 0; r < n; r++) { D.push([]); for (c = 0; c < nc; c++) D[r].push(nl(p, '', INK, fs)); }
    for (c = 0; c < nc; c++) { R.push(nl(p, '', GRN, fs + 2)); Cy.push(nl(p, '1', ORA, 16)); }
    var BS = [], BL = [];   /* خط‌های قرض (روی رقم بالا و روی برچسب اول) و برچسب‌های کوچک */
    for (var q = 0; q < o.cols.length; q++) { BS.push([ln(p, RED, 3), ln(p, RED, 2.5)]); BL.push([nl(p, '', ORA, o.bs || 17), nl(p, '', PNK, o.bs || 17)]); }
    var dP = o.dot == null ? nc - 1 : o.dot, rows = o.rows.map(function (s) { return digs(s, nc, dP); }), res = digs(o.res || '', nc, dP);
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
      /* قرض: lv0 رقم بالای ستون c خط می‌خورد و s کوچک گوشهٔ راست بالایش نوشته می‌شود؛ lv1 همان برچسب خط می‌خورد و s تازه گوشهٔ چپ */
      bor: function (c, a, s, lv) {
        var X0 = tb.X(c), Y0 = tb.Y(0), fz = o.fs || 26, ln0 = BS[c][lv || 0], lb = BL[c][lv || 0];
        var lx = X0 + (lv ? -1 : 1) * (o.cw / 2 - (o.bx || 15)), ly = Y0 - rh / 2 + 8;
        if (!lv) lnSet(ln0, cl(a * 2), X0 - fz * .32, Y0 + fz * .34, X0 + fz * .32, Y0 - fz * .38);
        else lnSet(ln0, cl(a * 2), X0 + o.cw / 2 - (o.bx || 15) - 11, ly + 6, X0 + o.cw / 2 - (o.bx || 15) + 11, ly - 6);
        setT(lb, s || ''); put(lb, lx, ly, cl(a * 2 - .6), 1);
      },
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

  /* رقم‌های آزاد (برای نوشتن اشتباهِ کتاب): ردیف‌ها از راست چیده می‌شوند، با فاصلهٔ sp ؛ ممیز قرمز */
  function cgrid(L, xr, y, rows, sp, rh, cols) {
    var R = rows.map(function (s, r) {
      var chs = s.split('').reverse().map(function (c, k) { var e = nl(L, c, c === '.' ? RED : (cols ? cols[r] : INK), c === '.' ? 30 : 28); return { e: e, x: xr - k * sp, c: c }; });
      return chs;
    });
    return { R: R, set: function (aR) { R.forEach(function (row, r) { row.forEach(function (o, k) { put(o.e, o.x, y + r * rh, cl(((aR[r] || 0) * (row.length + 1)) - (row.length - 1 - k)), 1); }); }); },
      pos: function (r, k) { var o = R[r][R[r].length - 1 - k]; return [o.x, y + r * rh]; } };
  }

  /* تفریق ستونی = همان جدول با علامت منها */
  function colSub(sv, p, o) { o.op = '−'; return colAdd(sv, p, o); }
  function bigSub(sv, L, rows, res, o) {
    var q = { x: 225, y: 118, cw: 70, hh: 32, rh: 48, cols: ['دهگان', 'یکان', 'دهم', 'صدم', 'هزارم'], dot: 1, rows: rows, res: res, fs: 28, rcol: [BLUE, ORA], hs: 15, bs: 17, bx: 13 };
    for (var k in (o || {})) q[k] = o[k];
    return colSub(sv, L, q);
  }
  /* «۱۰+» که از بالای ستون c1 به بالای ستون c2 پرواز می‌کند (قرض) */
  function tokE(sv, L, s) { return eqc(sv, L, s || '+10', ORA, 15); }
  function tokFly(e, CA, c1, c2, a) {
    if (a <= 0 || a >= 1) { op(e, 0); return; }
    var y = CA.Y(0) - 34; flyTo(e, CA.X(c1), y, CA.X(c2), y, a, 34);
  }
  /* خانهٔ خالی کتاب: مربع صورتی خط‌چین با «؟» که با پیدا شدن رقم کنار می‌رود */
  function blankE(L, w, h) {
    var c = g(L); K.rr(c, -(w || 30) / 2, -(h || 36) / 2, w || 30, h || 36, 7, '#fff0f6', PNK, 2.5);
    T(c, 0, 2, '؟', { size: 20, w: 900, fill: PNK }); op(c, 0); return c;
  }
  function blankAt(b, x, y, a, rev, clk) {
    var v = cl(a) * (1 - cl(rev || 0)); if (v <= 0) { op(b, 0); return; }
    at(b, x, y - cl(rev || 0) * 20, 1 + .06 * Math.sin((clk || 0) * 5)); op(b, v);
  }
  /* رقم آشکارشده در جدول: سبز و با جهش کوچک */
  function revealD(CA, r, c, a) {
    var e = r < CA.n ? CA.D[r][c] : CA.R[c]; if (a <= 0) { op(e, 0); return; } if (r >= CA.n) setT(e, CA.res[c]);
    fillc(e, GRN); at(e, CA.X(c), CA.Y(r) - Math.sin(cl(a) * Math.PI) * 10, .7 + .3 * eo(cl(a * 1.5))); op(e, cl(a * 2));
  }
  function hlMax(CA, arr) { var b = null; arr.forEach(function (q) { if (q[1] > 0 && (!b || q[1] > b[1])) b = q; }); CA.hl(b ? b[0] : 0, b ? b[1] : 0); }


  /* ═════════ ابزارهای فیلم مرور فصل ۵ ═════════ */
  /* کارت رقم مثل کتاب (هر رقم یک رنگ؛ کارت آخر = ممیز) */
  var CARD = [['#e64980', '#ffdeeb'], ['#2f9e44', '#d3f9d8'], ['#6741d9', '#e5dbff'], ['#e03131', '#fff3bf'], ['#1971c2', '#d0ebff'], ['#0ca678', '#f4e4bc'], ['#fa5252', '#ffe3e3'], ['#7048e8', '#e5dbff'], ['#f76707', '#ffe066'], ['#37b24d', '#ffdeeb'], ['#1864ab', '#d0ebff']];
  function cardE(p, d, s) {
    var k = d === '.' ? 10 : +d, c = g(p), sz = s || 44;
    K.rr(c, -sz / 2, -sz / 2, sz, sz, sz * .22, CARD[k][1], CARD[k][0], 3.5);
    T(c, 0, 2, d === '.' ? '٫' : d, { size: sz * .55, w: 900, fill: INK, ltr: true, raw: d === '.' });
    op(c, 0); c.d = d; return c;
  }
  function slotE(p, s) { var c = g(p), sz = s || 48; K.rr(c, -sz / 2, -sz / 2, sz, sz, sz * .22, '#fff', '#adb5bd', 4); op(c, 0); return c; }
  /* کارت رنگ‌شده (انتخاب) پشت یک گزینه */
  function hiE(p, w, h, col) { var e = K.rr(p, -w / 2, -h / 2, w, h, 12, col || LYEL, '#fab005', 2.5); op(e, 0); return e; }
  function hiAt(e, x, y, a) { if (a <= 0) { op(e, 0); return; } at(e, x, y, .7 + .3 * eo(cl(a))); op(e, cl(a * 1.5) * .9); }
  function rulerV(p) { var c = g(p); K.rr(c, -12, -46, 24, 92, 3, '#ffe8a3', '#e0b04a', 2); for (var i = 0; i <= 18; i++) S(c, 'line', { y1: -42 + i * 4.7, y2: -42 + i * 4.7, x1: -12, x2: i % 5 ? -6 : 0, stroke: '#7a4b00', 'stroke-width': i % 5 ? .9 : 1.6 }); op(c, 0); return c; }

  /* ───────── شروع فیلم ───────── */
  A.intro = function (sv, cx) {
    var W = Wm(cx), bd = K.board(sv);
    var rib = g(sv); K.rr(rib, -270, -42, 540, 84, 42, C.teal); T(rib, 0, 2, 'مرور فصل ۵: عددهای اعشاری', { size: 34, fill: '#fff', w: 900 });
    var chp = g(sv); K.rr(chp, -255, -22, 510, 44, 22, GOLD); T(chp, 0, 1, 'ریاضی پنجم · فصل ۵ · صفحه‌های ۱۵۳ تا ۱۵۵', { size: 20, fill: '#5c3d00', w: 900 });
    var big = dnum(sv, '3.159', { size: 58, colors: [BLUE, RED, ORA, GRN, PUR] });
    /* ۱: پنج مهارت فصل */
    function tcard(fill, stroke, title) { var c = K.card(sv, sv, 132, 176, { fill: fill, stroke: stroke }); T(c, 0, -62, title, { size: 16, w: 900, fill: stroke }); return c; }
    var c1 = tcard('#e7f5ff', BLUE, 'خواندن و نوشتن'), c2 = tcard('#f3f0ff', PUR, 'روی محور'), c3 = tcard('#fff4e6', ORA, 'مقایسه'), c4 = tcard('#ebfbee', GRN, 'جمع و تفریق'), c5 = tcard('#fff0f6', PNK, 'ضرب');
    var r1 = nl(c1, '0.6', BLUE, 34), w1 = nr(c1, 'شش دهم', INK, 17);
    var ax = axisN(c2, { x0: -50, x1: 50, y: 0, n: 10, major: 10, labs: function (k) { return k % 10 ? null : String(k / 10); }, size: 14 }), d2 = dotE(c2, PNK, 6), l2 = nl(c2, '0.7', PNK, 16);
    var e3a = nl(c3, '0.36', ORA, 22), e3b = nl(c3, '3.6', ORA, 22), lt3 = nl(c3, '<', INK, 24);
    var e4a = nl(c4, '2.50', INK, 20), e4b = nl(c4, '0.38', INK, 20), pl4 = nl(c4, '+', INK, 20), br4 = ln(c4, INK, 2.5), e4c = nl(c4, '2.88', GRN, 20);
    var e5 = nl(c5, '0.3 × 0.9', INK, 18), e5r = nl(c5, '0.27', PNK, 26);
    /* ۲: راه مرور */
    var road = ln(sv, '#ced4da', 9), done = ln(sv, ORA, 9), mk = dotE(sv, ORA, 11);
    var st1 = pc(sv, sv, 'سه پرسش «فرهنگ نوشتن»', BLUE, '#fff', 16), st2 = pc(sv, sv, 'هشت تمرین', GRN, '#fff', 16), st3 = pc(sv, sv, 'معمای کارت‌ها', PNK, '#fff', 16);
    var qb = [0, 1, 2].map(function (k) { return eqc(sv, sv, String(k + 1), BLUE, 15); }), tb8 = [0, 1, 2, 3, 4, 5, 6, 7].map(function (k) { return eqc(sv, sv, String(k + 1), GRN, 12); });
    var cds = ['5', '.', '1', '2'].map(function (d) { return cardE(sv, d, 34); });
    var note = K.card(sv, sv, 360, 116, { fill: '#fff', stroke: C.teal });
    T(note, 0, -22, 'اول خودت فکر کن', { size: 26, w: 900, raw: true }); T(note, 0, 24, 'جوابت را بنویس، بعد «ادامه»', { size: 22, fill: C.green, w: 900, raw: true });
    var bs = K.burst(sv, 18);
    return function (t, P, x) {
      var p = PPf(P, W); bd.set(x.clk);
      var o0 = 1 - p(1, 0, .6);
      pop(rib, 380, 170, P(0, .03, .8) * o0); pop(chp, 380, 250, P(0, .25, .7) * o0);
      op(big, o0 > 0 ? 1 : 0); at(big, 380, 350);
      big.chars.forEach(function (k, i) { var a = P(0, .45 + i * .06, .5) * o0; op(k.el, a); k.el.setAttribute('y', f1(-(1 - eo(a)) * 30)); });
      /* پنج کارت */
      var o2 = 1 - p(2, 0, .6), lp = (x.clk % 4) / 4;
      [[c1, 'بخوانیم'], [c2, 'روی محور'], [c3, 'مقایسه'], [c4, 'جمع و تفریق'], [c5, 'ضرب کنیم']].forEach(function (q, k) { pop(q[0], 100 + k * 140, 260, p(1, q[1], .6) * o2); });
      put(r1, 0, -6, p(1, 'بخوانیم', .5), 1); put(w1, 0, 40, p(1, 'بنویسیم', .5), 1);
      var a2 = p(1, 'روی محور', .6); ax.set(a2, a2, a2); var u2 = eio(cl(lp * 2)); put(d2, -50 + 70 * u2, 0, a2, 1); put(l2, -50 + 70 * u2, -26, a2 * cl(lp * 2 - .9) * 3, 1);
      var a3 = p(1, 'مقایسه', .6); put(e3a, -30, 0, a3, 1); put(e3b, 34, 0, a3, 1); put(lt3, 2, 0, p(1, 'مقایسه', .5, .04), 1);
      var a4 = p(1, 'جمع و تفریق', .6); put(e4a, 6, -30, a4, 1); put(e4b, 6, 2, a4, 1); put(pl4, -40, 2, a4, 1); lnSet(br4, a4, -46, 22, 46, 22); put(e4c, 6, 44, p(1, 'جمع و تفریق', .5, .06), 1);
      var a5 = p(1, 'ضرب کنیم', .6); put(e5, 0, -8, a5, 1); put(e5r, 0, 36, p(1, 'ضرب کنیم', .5, .03), 1);
      /* راه مرور */
      var o3 = 1 - p(3, 0, .6), aR = p(2, 0, .8) * o3;
      lnSet(road, aR, 660, 230, 110, 230);
      var X1 = 610, X2 = 390, X3 = 160, tgo = (p(2, 'هشت تمرین', 1.2) + p(2, 'معمای شیرین', 1.2)) / 2, xm = lerp(X1, X3, eio(tgo));
      lnSet(done, p(2, 'سه پرسش', .6) * o3, X1, 230, xm, 230); put(mk, xm, 230, p(2, 'سه پرسش', .6) * o3, 1);
      chipAt(st1, X1, 180, p(2, 'سه پرسش', .6) * o3); chipAt(st2, X2, 180, p(2, 'هشت تمرین', .6) * o3); chipAt(st3, X3, 180, p(2, 'معمای شیرین', .6) * o3);
      qb.forEach(function (e, k) { chipAt(e, X1 - 44 + k * 44, 290, p(2, 'سه پرسش', .5, .02 + k * .02) * o3); });
      tb8.forEach(function (e, k) { chipAt(e, X2 - 105 + k * 30, 290, p(2, 'هشت تمرین', .5, .01 + k * .012) * o3); });
      cds.forEach(function (e, k) { pop(e, X3 - 60 + k * 40, 292, p(2, 'معمای شیرین', .5, .03 + k * .02) * o3); });
      pop(note, 380, 270, p(3, 'هر جا فیلم', .7));
      bAt(bs, 380, 270, t, x, 3, W(3, 'ادامه'));
    };
  };

  /* ───────── فرهنگ نوشتن ۱: صفر آخر (نوار و متر) ───────── */
  A.zeros = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['0.6', 0, W(0, 'شش دهم'), null, null, true], ['0.60', 0, W(0, 'شصت صدم'), null, null, true], ['0.600', 0, W(0, 'ششصد هزارم'), null, null, true]], gap: 170 }), L = Q.layer;
    var st = strip(L, { x: 80, y: 150, w: 600, h: 52, n: 10, col: LBLU });
    var l0 = nl(L, '0', INK, 18), l1 = nl(L, '1', INK, 18), lv = nl(L, '0.6', BLUE, 24);
    var fine = g(L), FL = []; for (var j = 1; j < 100; j++) if (j % 10) FL.push(S(fine, 'line', { x1: 80 + j * 6, x2: 80 + j * 6, y1: 130, y2: 170, stroke: '#1c7ed6', 'stroke-width': .9 }));
    var sweep = ln(L, GOLD, 5), cnt = eqc(sv, L, '0', PNK, 22), cntL = pc(sv, L, 'تکهٔ رنگی:', PNK, '#fff', 16);
    var zc = zoomC(L), zp = g(L); K.rr(zp, 200, 236, 360, 44, 6, LBLU, INK, 2.5); var zd = []; for (var q = 1; q < 10; q++) zd.push(S(zp, 'line', { x1: 200 + q * 36, x2: 200 + q * 36, y1: 236, y2: 280, stroke: INK, 'stroke-width': 1.6 })); op(zp, 0);
    var zl = pc(sv, L, 'یک صدم = ۱۰ هزارم', PUR, '#fff', 17);
    var v1 = eqc(sv, L, '6/10 = 0.6', BLUE, 20), v2 = eqc(sv, L, '60/100 = 0.60', BLUE, 20), v3 = eqc(sv, L, '600/1000 = 0.600', BLUE, 20);
    /* متر */
    var ru = g(L); K.rr(ru, 80, 250, 600, 46, 4, '#ffe8a3', '#e0b04a', 2.5); op(ru, 0);
    var DM = [], CM = [], DL = []; for (var k = 0; k <= 100; k++) { var big = k % 10 === 0, e = S(ru, 'line', { x1: 80 + k * 6, x2: 80 + k * 6, y1: 250, y2: big ? 272 : 260, stroke: '#7a4b00', 'stroke-width': big ? 2 : .9 }); (big ? DM : CM).push(e); if (big) DL.push(T(ru, 80 + k * 6, 284, String(k), { size: 12, w: 800, fill: '#7a4b00', ltr: true })); }
    var mbar = ln(L, ORA, 8), mL = pc(sv, L, '۱ متر = ۱۰۰ سانتی‌متر', '#b08900', '#fff', 14);
    var m1 = pc(sv, L, '۶ دسی‌متر', ORA, '#fff', 17), m2 = pc(sv, L, '۶۰ سانتی‌متر', ORA, '#fff', 17), m3 = pc(sv, L, '۶۰۰ میلی‌متر', ORA, '#fff', 17), meq = [nl(L, '=', INK, 22), nl(L, '=', INK, 22)];
    /* صفر آخر و صفر وسط */
    var dz = dnum(L, '0.600', { size: 60 }), zr = pc(sv, L, 'صفر آخر، مقدار را عوض نمی‌کند', GRN, '#fff', 18);
    var st2 = strip(L, { x: 80, y: 300, w: 600, h: 40, n: 10, col: LPNK }), lv2 = nl(L, '0.06', PNK, 24), neq = eqc(sv, L, '0.6 ≠ 0.06', RED, 24);
    var thk = think(sv, L);
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x), sp = function (i, a, b, d) { return spanT(cx, t, x, i, a, b, d); };
      /* ۱: ده قسمت و شش رنگی */
      var kCol = sp(1, 'شش قسمتش', 'شش دهم', 1.5) * 6;
      st.set(p(1, 0, .8), p(1, 'ده قسمت', 1.2), kCol);
      put(l0, 80, 196, sh, 1); put(l1, 680, 196, sh, 1); put(lv, 722, 150, p(1, 'شش دهم', .5), 1);
      chipAt(v1, 170, 420, p(1, 'شش دهم', .6));
      /* ۲: صد تکه و شمردن */
      var aF = p(2, 'ده تکهٔ کوچک‌تر', 2.2); FL.forEach(function (l, i) { op(l, cl(aF * 90 - i)); }); op(fine, aF > 0 ? 1 : 0);
      var u2 = sp(2, 'بشمار', 'یعنی شصت', 2.5), n3 = sp(3, 'ششصد تکه', null, 1.8);
      var oC = 1 - p(4, 0, .5), nC = n3 > 0 ? Math.round(lerp(60, 600, eo(n3))) : Math.round(60 * u2);
      if (cnt.__n !== nC) { cnt.__n = nC; cnt.set(String(nC)); }
      chipAt(cnt, 560, 222, p(2, 'بشمار', .5) * oC); chipAt(cntL, 660, 222, p(2, 'بشمار', .5) * oC);
      lnSet(sweep, u2 > 0 && u2 < 1 ? 1 : 0, 80 + 360 * u2, 120, 80 + 360 * u2, 180);
      chipAt(v2, 380, 420, p(2, 'شصت صدم', .6));
      /* ۳: ذره‌بین روی یک صدم */
      var aZ = p(3, 'باز هم ده تکه', 1.2) * oC; zc.set(aZ, 266, 272, 172, 200, 560, 236);
      op(zp, cl(aZ * 2 - 1)); zd.forEach(function (d, i) { op(d, cl(p(3, 'هزار تکه', 1.5) * 9 - i)); });
      chipAt(zl, 380, 312, p(3, 'هزار تکه', .6) * oC); chipAt(v3, 590, 420, p(3, 'ششصد هزارم', .6));
      /* ۴: متر */
      var oR = 1 - p(5, 0, .5), aRu = p(4, 0, .8) * oR; op(ru, aRu);
      DM.forEach(function (e, i) { op(e, cl(p(4, 'شش دسی‌متر', 1.2) * 11 - i)); }); DL.forEach(function (e, i) { op(e, cl(p(4, 'شش دسی‌متر', 1.2) * 11 - i)); });
      CM.forEach(function (e, i) { op(e, cl(p(4, 'شصت سانتی‌متر', 1.4) * 90 - i)); });
      lnSet(mbar, p(4, 'شش دهم متر', 1) * oR, 80, 244, 440, 244); chipAt(mL, 600, 226, aRu);
      chipAt(m1, 170, 340, p(4, 'شش دسی‌متر', .6) * oR); chipAt(m2, 380, 340, p(4, 'شصت سانتی‌متر', .6) * oR); chipAt(m3, 590, 340, p(4, 'ششصد میلی‌متر', .6) * oR);
      put(meq[0], 272, 340, p(4, 'شصت سانتی‌متر', .5) * oR, 1); put(meq[1], 484, 340, p(4, 'ششصد میلی‌متر', .5) * oR, 1);
      /* ۵: صفرهای آخر */
      var o6 = 1 - p(6, 0, .5), a5 = p(5, 0, .7) * o6; op(dz, a5); at(dz, 380, 280);
      var pl = .5 + .5 * Math.sin(x.clk * 5);
      dz.chars.forEach(function (c, i) { fillc(c.el, i >= 3 ? (p(5, 'سمت راستِ', .5) > 0 ? (pl > .5 ? '#adb5bd' : GRN) : INK) : INK); });
      chipAt(zr, 380, 346, p(5, 'عوض نمی‌کند', .6) * o6);
      /* ۶: صفر وسط */
      st2.set(p(6, 'شش صدم', .8), p(6, 'شش صدم', 1), cl(sp(6, 'یکی نیست', null, 1.4)) * .6);
      put(lv2, 722, 300, p(6, 'یکی نیست', .5), 1); chipAt(neq, 380, 360, p(6, 'یکی نیست', .6));
      thk(x, sh, 700, 300);
    };
  };

  /* ───────── فرهنگ نوشتن ۲: نکته‌های جمع و تفریق ───────── */
  A.addsub = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['ممیزها؟', 0, W(0, 'نکته')], ['جای خالی؟', 0, W(0, 'توجه')]], gap: 220 }), L = Q.layer;
    var eq = eqc(sv, L, '2.5 + 0.38 = ?', PNK, 24);
    var ax = axisN(L, { x0: 190, x1: 610, y: 210, n: 30, major: 10, half: 5, labs: function (k) { return k % 10 ? null : String(k / 10); }, size: 18 });
    var XA = function (v) { return 190 + v * 140; }, arc = bigArc(L, BLUE), arc2 = bigArc(L, ORA), band = S(L, 'rect', { y: 194, height: 32, rx: 8, fill: 'rgba(151,117,250,.2)', stroke: PUR, 'stroke-width': 2 }); op(band, 0);
    var g25 = nl(L, '2.5', BLUE, 18), gl = pc(sv, L, 'جواب: کمی کمتر از ۳', PUR, '#fff', 17), badge = pc(sv, L, 'حدس: کمی کمتر از ۳', PUR, '#f3f0ff', 15);
    var WG = cgrid(L, 420, 170, ['2.5', '0.38'], 30, 44, [BLUE, ORA]), wbar = ln(L, INK, 3), wpl = nl(L, '+', INK, 28), wres = cgrid(L, 420, 268, ['0.63'], 30, 44, [RED]), wx = cross(L, .9), wl = pc(sv, L, 'اشتباه: رقم‌ها از راست زیر هم', RED, '#fff', 17), h1 = halo(L, RED, 4);
    var CA = colAdd(sv, L, { x: 250, y: 112, cw: 90, hh: 32, rh: 46, cols: ['یکان', 'دهم', 'صدم'], dot: 0, rows: ['2.5', '0.38'], res: '2.88', fs: 30, rcol: [BLUE, ORA], hs: 16 });
    var ring = S(L, 'circle', { r: 12, fill: 'none', stroke: RED, 'stroke-width': 3.5 }); op(ring, 0);
    var t1 = pc(sv, L, 'جمع: ده یا بیشتر شد، یکی می‌بریم', GRN, '#fff', 16), t2 = pc(sv, L, 'تفریق: کم آورد، قرض می‌گیریم', ORA, '#fff', 16), x1 = eqc(sv, L, '0.7 + 0.5 = 1.2', GRN, 18), x2 = eqc(sv, L, '1.2 − 0.5 = 0.7', ORA, 18);
    var c1 = eqc(sv, L, '2.88 ≈ 3', PUR, 20), tk = tick(L, .6), c2 = eqc(sv, L, '2.88 − 0.38 = 2.5', GRN, 20), tk2 = tick(L, .6), thk = think(sv, L), bs = K.burst(L, 18);
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x);
      chipAt(eq, 420, 82, p(1, 0, .6));
      /* ۱: حدس روی محور */
      var o2 = 1 - p(2, 0, .5); ax.set(p(1, 'اول حدس', .8) * o2, p(1, 'اول حدس', 1.2), p(1, 'اول حدس', 1.2));
      arc.set(p(1, 'دو و نیم', 1.2) * o2, XA(0), XA(2.5), 210, 40); put(g25, XA(2.5), 262, p(1, 'دو و نیم', .5, .03) * o2, 1);
      arc2.set(p(1, 'کمتر از نیم', 1) * o2, XA(2.5), XA(2.88), 210, 22);
      var aB = p(1, 'کمی کمتر از سه', .6) * o2; if (aB > 0) { op(band, aB); band.setAttribute('x', f1(XA(2.7))); band.setAttribute('width', f1(XA(3) - XA(2.7))); } else op(band, 0);
      chipAt(gl, 470, 300, aB); chipAt(badge, 640, 82, p(2, 0, .5));
      /* ۲: اشتباه رایج */
      var o3 = 1 - p(3, 0, .5), a2 = p(2, 'از سمت راست', 1);
      WG.set([a2 * o3, p(2, 'از سمت راست', 1, .04) * o3]);
      var q5 = WG.pos(0, 2), q8 = WG.pos(1, 3); haloAt(h1, q5[0], (q5[1] + q8[1]) / 2, 36, 86, p(2, 'پنج دهم زیر', .5) * o3);
      lnSet(wbar, p(2, 'جواب شصت', .6) * o3, 300, 246, 440, 246); put(wpl, 280, 214, p(2, 'جواب شصت', .5) * o3, 1);
      wres.set([p(2, 'جواب شصت', 1) * o3]); pop(wx, 500, 268, p(2, 'خیلی کمتر', .5) * o3); chipAt(wl, 380, 340, p(2, 'خیلی کمتر', .6) * o3);
      /* ۳ تا ۵: جدول */
      var aT = p(3, 0, .8), r1 = p(3, 'ممیزها را زیر هم', 1), z = p(4, 'با صفر پر', .8), aBar = p(5, 0, .6);
      CA.set(aT, p(3, 'ممیزها را زیر هم', .6), [p(3, 0, 1), r1], [z, 0], aBar);
      var W5 = function (n) { return p(5, n, .6); };
      CA.out(2, W5('صفر به اضافهٔ هشت')); CA.out(1, W5('پنج به اضافهٔ سه')); CA.out(0, W5('دو به اضافهٔ صفر'));
      hlMax(CA, [[0, glow(p(3, 'یکان زیر یکان', 1.4))], [1, glow(p(3, 'دهم زیر دهم', 1.4))], [2, glow(p(3, 'صدم زیر صدم', 1.4))], [2, glow(p(5, 'صفر به اضافهٔ هشت', 1.6))], [1, glow(p(5, 'پنج به اضافهٔ سه', 1.6))], [0, glow(p(5, 'دو به اضافهٔ صفر', 1.6))]]);
      var gr = glow(p(5, 'ممیز جواب', 1.6)); if (gr > 0) { op(ring, gr); at(ring, 250 + 90, CA.Y(2) + 14); } else op(ring, 0);
      /* ۶: یکی بردن و قرض */
      var o7 = 1 - p(7, 0, .5);
      chipAt(t1, 520, 340, p(6, 'یکی می‌بریم', .6) * o7); chipAt(x1, 220, 340, p(6, 'یکی می‌بریم', .6, .03) * o7);
      chipAt(t2, 520, 396, p(6, 'قرض می‌گیریم', .6) * o7); chipAt(x2, 220, 396, p(6, 'قرض می‌گیریم', .6, .03) * o7);
      /* ۷: حدس و امتحان */
      chipAt(c1, 300, 350, p(7, 'کمی کمتر از سه', .6)); pop(tk, 390, 350, p(7, 'جور است', .5));
      chipAt(c2, 330, 410, p(7, 'با جمع امتحان', .6)); pop(tk2, 470, 410, p(7, 'با جمع امتحان', .5, .05));
      bAt(bs, 390, 350, t, x, 7, W(7, 'جور است'));
      thk(x, sh, 680, 300);
    };
  };

  /* ───────── فرهنگ نوشتن ۳: ضرب دو عدد اعشاری ───────── */
  A.mult = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['0.3 × 0.9 = ?', 0, W(0, 'ضرب'), null, null, true]], gap: 200 }), L = Q.layer;
    var jar = g(L); K.rr(jar, -46, -32, 92, 64, 14, '#fff9db', '#fab005', 2.5); T(jar, 0, 44, 'ممیزها این‌جا', { size: 14, w: 900, fill: '#b08900' }); op(jar, 0);
    var m1 = K.dmul(sv, L, { a: '0.3', b: '0.9', p: '27', r: '0.27', n: 2, size: 46 }), m2 = K.dmul(sv, L, { a: '1.2', b: '3.5', p: '420', r: '4.20', n: 2, size: 46 });
    var b1 = nl(L, '1', ORA, 20), b2 = nl(L, '1', ORA, 20), bsum = eqc(sv, L, '1 + 1 = 2', ORA, 20), bl = pc(sv, L, 'رقم اعشاری', ORA, '#fff', 15);
    var F1 = fracE(L, '', '3', '10', BLUE, 26), F2 = fracE(L, '', '9', '10', BLUE, 26), F3 = fracE(L, '', '27', '100', GRN, 26), fx = nl(L, '×', INK, 26), fe = nl(L, '=', INK, 26), fe2 = nl(L, '=', INK, 26), f27 = nl(L, '0.27', GRN, 30);
    var hN = halo(L, ORA, 4), hD = halo(L, PUR, 4);
    var gs = pc(sv, L, 'حدس: کمی بیشتر از ۴', PUR, '#fff', 17), g42 = eqc(sv, L, '4.20 = 4.2', PNK, 22);
    var ax = axisN(L, { x0: 200, x1: 600, y: 400, n: 10, major: 10, labs: function (k) { return k % 10 ? null : String(k / 10); }, size: 18 });
    var DV = [[0.27, PNK, '0.27'], [0.3, BLUE, '0.3'], [0.9, BLUE, '0.9']].map(function (q) { return { v: q[0], d: dotE(L, q[1], 8), l: nl(L, q[2], q[1], 18) }; });
    var lt = pc(sv, L, 'ضرب در عدد کمتر از ۱: جواب کوچک‌تر', PNK, '#fff', 16), thk = think(sv, L), bs = K.burst(L, 18);
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x);
      var o5 = 1 - p(5, 0, .6);
      pop(jar, 150, 300, sh * (1 - p(6, 0, .6)));
      op(m1.g, sh * o5); at(m1.g, 430, 150);
      m1.set(p(1, 'ممیزها را فعلاً', 1.2), p(1, 'سه ضرب در نه', 1.6), p(3, 'از سمت راست', 1.4), p(3, 'ممیز را می‌گذاریم', .8), { x: 150 - 430, y: 300 - 150 });
      /* ۲: شمردن رقم‌های اعشاری */
      var o3 = 1 - p(3, 0, .5);
      put(b1, 430 - 66, 200, p(2, 'سه دهم یک رقم', .5) * o3, 1); put(b2, 430 + 66, 200, p(2, 'نه دهم هم یک', .5) * o3, 1);
      chipAt(bl, 640, 200, p(2, 'سه دهم یک رقم', .5) * o3); chipAt(bsum, 660, 150, p(2, 'روی هم دو', .6) * o5);
      /* ۴: چرا؟ با کسر */
      put(F1, 230, 370, p(4, 'سه تقسیم بر ده', .5) * o5, 1); put(fx, 285, 370, p(4, 'نه تقسیم بر ده', .5) * o5, 1); put(F2, 340, 370, p(4, 'نه تقسیم بر ده', .5) * o5, 1);
      put(fe, 395, 370, p(4, 'صورت‌ها', .5) * o5, 1); put(F3, 460, 370, p(4, 'صورت‌ها', .5) * o5, 1);
      var aN = p(4, 'بیست و هفت؛', .5), aD = p(4, 'صد. پس', .5);
      haloAt(hN, 345, 350, 290, 34, glow(p(4, 'صورت‌ها', 2.2)) * o5); haloAt(hD, 345, 392, 290, 34, glow(p(4, 'مخرج‌ها', 2.2)) * o5);
      F3.childNodes[0].num.setAttribute('opacity', aN); F3.childNodes[0].den.setAttribute('opacity', aD);
      put(fe2, 520, 370, p(4, 'پس بیست و هفت صدم', .5) * o5, 1); put(f27, 585, 370, p(4, 'پس بیست و هفت صدم', .5) * o5, 1);
      /* ۵: مثال دوم */
      var o6 = 1 - p(6, 0, .5);
      op(m2.g, p(5, 0, .6)); at(m2.g, 430, 150);
      m2.set(p(5, 'دوازده ضرب', 1.2), p(5, 'دوازده ضرب', 2, .03), p(5, 'دو رقم اعشاری', 1.2), p(5, 'پس چهار', .8), { x: 150 - 430, y: 300 - 150 });
      chipAt(gs, 380, 350, p(5, 'حدس', .6) * o6); chipAt(g42, 380, 410, p(5, 'همان چهار و دو دهم', .6) * o6);
      /* ۶: جواب کوچک‌تر */
      ax.set(p(6, 0, .8), p(6, 0, 1.2), p(6, 0, 1.2));
      DV.forEach(function (q, k) { var a = p(6, k ? 'از سه دهم' : 'بیست و هفت صدم', .6, k * .04); put(q.d, 200 + q.v * 400, 400, a, 1); put(q.l, 200 + q.v * 400 + (k === 0 ? -22 : k === 1 ? 20 : 0), 366, a, 1); });
      chipAt(lt, 400, 450, p(6, 'کوچک‌تر می‌شود', .6));
      bAt(bs, 300, 400, t, x, 6, W(6, 'هر دو کمتر'));
      thk(x, sh, 680, 320);
    };
  };

  /* ───────── تمرین ۱: کدام نوشتن رایج‌تر است؟ ───────── */
  A.common = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['کسری یا اعشاری؟', 0, W(0, 'دو جور')], ['کدام رایج‌تر؟', 0, W(0, 'رایج‌تر')]], gap: 230 }), L = Q.layer;
    var Y = [138, 210, 282, 354], XD = 420, XF = 545, XT = 668, XI = 285;
    var rows = [
      { t: 'دمای اتاق', d: '28.4', f: ['28', '4', '10'], pick: 'd', i: 1, n: 'اعشاری رایج‌تر' },
      { t: 'گونی برنج', d: '0.25', f: ['', '1', '5'], pick: 'f', i: 2, n: 'کسر رایج‌تر' },
      { t: 'خمس', d: '0.2', f: ['', '1', '5'], pick: 'f', i: 4, n: 'کسر رایج‌تر' },
      { t: 'قد عمو', d: '1.76', f: ['1', '76', '100'], pick: 'd', i: 5, n: 'اعشاری رایج‌تر' }];
    var act = halo(L, '#4dabf7', 3);
    rows.forEach(function (r) { r.hi = hiE(L, 108, 64); r.tl = pc(sv, L, r.t, INK, '#f8f9fa', 16); r.de = nl(L, r.d, BLUE, 26); r.fe = fracE(L, r.f[0], r.f[1], r.f[2], ORA, 18); r.or = nr(L, 'یا', '#868e96', 15); });
    /* آیکون‌ها */
    var th = g(L); K.rr(th, -7, -30, 14, 52, 7, '#fff', INK, 2); S(th, 'circle', { cy: 26, r: 10, fill: RED, stroke: INK, 'stroke-width': 2 }); var mer = S(th, 'rect', { x: -3.5, width: 7, rx: 3, fill: RED }); op(th, 0);
    var sk = g(L); S(sk, 'path', { d: 'M-22 -22 Q-30 0 -24 26 L24 26 Q30 0 22 -22 Z', fill: '#e9d8a6', stroke: '#8d6e3f', 'stroke-width': 2.5 }); S(sk, 'path', { d: 'M-16 -22 L16 -22 L10 -30 L-10 -30 Z', fill: '#d4b483', stroke: '#8d6e3f', 'stroke-width': 2 });
    var bands = []; for (var b = 0; b < 5; b++) bands.push(K.rr(sk, -20, -18 + b * 8.6, 40, 7.6, 2, '#fff3bf', 'none', 0)); op(sk, 0);
    var co = g(L), coins = []; for (var c = 0; c < 5; c++) { var cc = g(co); S(cc, 'circle', { r: 10, fill: GOLD, stroke: '#b08900', 'stroke-width': 2 }); at(cc, -44 + c * 22, 0); coins.push(cc); } op(co, 0);
    var rv = rulerV(L), mkH = ln(L, RED, 3);
    var ne = nl(L, '≠', RED, 30), eqG = nl(L, '=', GRN, 30);
    var n1 = eqc(sv, L, '1/5 = 0.2', PUR, 19), n2 = eqc(sv, L, '0.25 = 1/4', PUR, 19), n3 = pc(sv, L, 'این دو برابر نیستند!', RED, '#fff', 16);
    var s1 = pc(sv, L, 'اندازه‌گیری (دما، طول): اعشاری', BLUE, '#fff', 16), s2 = pc(sv, L, 'قسمتی از یک چیز: کسر', ORA, '#fff', 16), thk = think(sv, L);
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x);
      var cur = -1; rows.forEach(function (r, k) { if (p(r.i, 0, .3) > 0) cur = k; }); if (p(6, 0, .3) > 0) cur = -1;
      haloAt(act, 475, Y[Math.max(0, cur)], 530, 68, cur >= 0 ? 1 : 0);
      rows.forEach(function (r, k) {
        var a = cl(sh * 1.8 - k * .25), pk = p(r.i, r.n, .6), xp = r.pick === 'd' ? XD : XF;
        hiAt(r.hi, xp, Y[k], pk); chipAt(r.tl, XT, Y[k], a);
        put(r.de, XD, Y[k], a, 1); put(r.fe, XF, Y[k], a, 1);
        op(r.pick === 'd' ? r.fe : r.de, a * (1 - .55 * pk));
        var hideOr = (k === 1 && p(3, 'برابر نیستند', .3) > 0 && p(4, 0, .3) < 1) || (k === 2 && p(4, 'واقعاً برابرند', .3) > 0);
        put(r.or, 482, Y[k], a * (hideOr ? 0 : 1), 1);
      });
      /* آیکون‌ها */
      var aI = cl(sh * 1.5);
      pop(th, XI, Y[0], aI); var hm = lerp(6, 44, eio(p(1, 'دماسنج', 1.5))); mer.setAttribute('y', f1(26 - hm)); mer.setAttribute('height', f1(hm));
      pop(sk, XI, Y[1], aI); op(bands[0], 1 - p(2, 'یک‌پنجم گونی', .8));
      pop(co, XI, Y[2], aI); var ck = p(4, 'یعنی یک‌پنجم', .8); at(coins[4], 44, -12 * eio(ck), 1 + .2 * glow(ck)); coins[4].firstChild.setAttribute('fill', ck > .5 ? LGRN : GOLD);
      pop(rv, XI, Y[3], aI); var hr = p(5, 'با متر', 1.2); lnSet(mkH, hr, XI + 14, Y[3] + 42, XI + 14, Y[3] + 42 - 76 * eio(hr));
      /* ۳: نکتهٔ دقیق */
      var o4 = 1 - p(4, 0, .5);
      put(ne, 482, Y[1], p(3, 'برابر نیستند', .5) * o4, 1);
      chipAt(n1, 290, 430, p(3, 'یک‌پنجم برابر دو دهم', .6) * o4); chipAt(n2, 470, 430, p(3, 'یک‌چهارم', .6) * o4); chipAt(n3, 640, 430, p(3, 'برابر نیستند', .6) * o4);
      put(eqG, 482, Y[2], p(4, 'واقعاً برابرند', .5), 1);
      chipAt(s1, 250, 430, p(6, 'اندازه‌گیری', .6)); chipAt(s2, 540, 430, p(6, 'برای قسمتی', .6));
      thk(x, sh, 120, 300);
    };
  };

  /* ───────── تمرین ۲: عدد ۳٫۱۵۹ ───────── */
  A.num3159 = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['3.159', 0, W(0, 'سه و صد'), null, null, true], ['به حروف؟ بین؟ گسترده؟', 0, W(0, 'گستردهٔ')]], gap: 250 }), L = Q.layer;
    var dn = dnum(L, '3.159', { size: 46, colors: [BLUE, RED, ORA, GRN, PUR] }), DC = [BLUE, ORA, GRN, PUR];
    var tb = pvt(sv, L, { x: 230, y: 160, cw: 75, hh: 30, rh: 46, rows: 1, cols: ['یکان', 'دهم', 'صدم', 'هزارم'], dot: 0, hs: 15 });
    var fd = ['3', '1', '5', '9'].map(function (d, k) { return nl(L, d, DC[k], 30); }), fi = [0, 2, 3, 4];
    var hz = halo(L, ORA, 4), rd = pc(sv, L, 'سه و صد و پنجاه و نه هزارم', GRN, '#fff', 20);
    var ax = axisN(L, { x0: 200, x1: 600, y: 370, n: 10, major: 10, half: 5, labs: function (k) { return k === 0 ? '3' : k === 10 ? '4' : null; }, size: 20 });
    var dt = dotE(L, PNK, 8), dl = nl(L, '3.159', PNK, 18), bt = pc(sv, L, 'بین ۳ و ۴', BLUE, '#fff', 17), l35 = nl(L, '3.5', PUR, 17), m35 = ln(L, PUR, 3), dG = ln(L, GRN, 5), dO = ln(L, '#adb5bd', 5), nr3 = pc(sv, L, 'نزدیک‌تر به ۳', GRN, '#fff', 17);
    var EX2 = ['(3 × 1)', '(1 × 0.1)', '(5 × 0.01)', '(9 × 0.001)'].map(function (s, k) { return eqc(sv, L, s, DC[k], 17); }), XS = [135, 295, 455, 615], pls = [0, 1, 2].map(function () { return nl(L, '+', INK, 24); });
    var ft = ['3', '1', '5', '9'].map(function (d, k) { return nl(L, d, DC[k], 24); });
    var VS = ['3', '0.1', '0.05', '0.009'].map(function (s, k) { return eqc(sv, L, s, DC[k], 18); }), vp = [0, 1, 2].map(function () { return nl(L, '+', INK, 22); });
    var tot = eqc(sv, L, '3 + 0.1 + 0.05 + 0.009 = 3.159', GRN, 20), tk = tick(L, .6), thk = think(sv, L), bs = K.burst(L, 18);
    var NF = ['سه در یکان', 'یک در دهم', 'پنج در صدم', 'نه در هزارم'], NE = ['سه ضرب در یک', 'یک ضرب در یک دهم', 'پنج ضرب در یک صدم', 'نه ضرب در یک هزارم'], NV = ['امتحان: سه', 'به اضافهٔ یک دهم', 'به اضافهٔ پنج صدم', 'به اضافهٔ نه هزارم'];
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x);
      op(dn, sh); at(dn, 380, 100);
      tb.set(p(1, 0, .8), p(1, 0, .8));
      fd.forEach(function (e, k) { var a = p(1, NF[k], .9); if (a >= 1) { op(e, 1); at(e, tb.X(k), tb.Y(0)); } else flyTo(e, 380 + dn.chars[fi[k]].x, 100, tb.X(k), tb.Y(0), a, 50); });
      /* ۲: خواندن */
      var o3 = 1 - p(3, 0, .5);
      haloAt(hz, tb.X(3), 160 + 41, 72, 86, glow(p(2, 0, 2.5)));
      chipAt(rd, 380, 290, p(2, 'می‌خوانیم', .6) * o3);
      /* ۳ و ۴: روی محور */
      var o5 = 1 - p(5, 0, .6), aA = p(3, 0, .8) * o5;
      ax.set(aA, p(3, 0, 1.2), p(3, 0, 1.2));
      var u = eio(p(3, 'از سه بیشتر', 1.6)), xd = lerp(200, 263.6, u);
      put(dt, xd, 370, p(3, 'قسمت صحیحش', .5) * o5, 1); put(dl, xd, 404, p(3, 'از سه بیشتر', .5, .05) * o5, 1);
      chipAt(bt, 400, 300, p(3, 'پس بین', .6) * o5 * (1 - p(4, 0, .4)));
      lnSet(m35, p(4, 'سه و نیم', .5) * o5, 400, 352, 400, 388); put(l35, 400, 404, p(4, 'سه و نیم', .5) * o5, 1);
      lnSet(dG, p(4, 'از نیم کمتر', 1) * o5, 200, 340, 263.6, 340); lnSet(dO, p(4, 'از نیم کمتر', 1, .04) * o5, 263.6, 334, 600, 334);
      chipAt(nr3, 300, 300, p(4, 'به سه نزدیک‌تر', .6) * o5);
      /* ۵: گسترده */
      EX2.forEach(function (e, k) { var a = p(5, NE[k], .9); flyTo(ft[k], tb.X(k), tb.Y(0), XS[k], 320, a < 1 ? a : 0, 60); chipAt(e, XS[k], 320, cl(a * 2.2 - 1.2)); });
      pls.forEach(function (e, k) { put(e, (XS[k] + XS[k + 1]) / 2, 320, p(5, NE[k + 1], .5), 1); });
      /* ۶: امتحان */
      VS.forEach(function (e, k) { chipAt(e, XS[k], 382, p(6, NV[k], .6)); });
      vp.forEach(function (e, k) { put(e, (XS[k] + XS[k + 1]) / 2, 382, p(6, NV[k + 1], .5), 1); });
      chipAt(tot, 380, 444, p(6, 'دوباره همان', .6)); pop(tk, 600, 444, p(6, 'دوباره همان', .5, .1));
      bAt(bs, 600, 444, t, x, 6, W(6, 'دوباره همان', .1));
      thk(x, sh, 680, 300);
    };
  };

  /* ───────── تمرین ۳: ۴٫۲۵۶ روی سه محور (ذره‌بین) ───────── */
  A.zoom = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['4.256', 0, W(0, 'چهار و دویست'), null, null, true], ['روی هر سه محور', 0, W(0, 'هر یک از محورهای')]], gap: 240 }), L = Q.layer;
    var X0 = 150, X1 = 610, Y = [150, 275, 400];
    var a1 = axisN(L, { x0: X0, x1: X1, y: Y[0], n: 5, labs: function (k) { return String(k); }, size: 18, col: PUR });
    var a2 = axisN(L, { x0: X0, x1: X1, y: Y[1], n: 10, labs: function (k) { return k === 10 ? '5' : '4.' + k; }, size: 15, col: PUR });
    var a3 = axisN(L, { x0: X0, x1: X1, y: Y[2], n: 10, labs: function (k) { return (4.2 + k / 100).toFixed(2); }, size: 13, col: PUR });
    var x1v = function (v) { return X0 + v * 92; }, x2v = function (v) { return X0 + (v - 4) * 460; }, x3v = function (v) { return X0 + (v - 4.2) * 4600; };
    function bandE() { var e = S(L, 'rect', { height: 30, rx: 8, fill: 'rgba(255,212,59,.35)', stroke: '#fab005', 'stroke-width': 2 }); op(e, 0); return e; }
    function bandAt(e, xa, xb, y, a) { if (a <= 0) { op(e, 0); return; } op(e, a); e.setAttribute('x', f1(xa)); e.setAttribute('width', f1(xb - xa)); e.setAttribute('y', y - 15); }
    var B = [bandE(), bandE(), bandE()], D = [dotE(L, PNK, 8), dotE(L, PNK, 8), dotE(L, PNK, 8)], DL = [nl(L, '4.256', PNK, 17), nl(L, '4.256', PNK, 17), nl(L, '4.256', PNK, 17)];
    var q1 = ln(L, '#868e96', 2.5, '4 4'), q1l = nl(L, '1/4', '#868e96', 14), m2 = ln(L, '#868e96', 2.5, '4 4'), m3 = ln(L, '#868e96', 2.5, '4 4');
    var z1 = zoomC(L), z2 = zoomC(L), lens = lensE(L, 26);
    var t1 = pc(sv, L, 'بین ۴ و ۵', BLUE, '#fff', 15), t2 = pc(sv, L, 'بین ۴٫۲ و ۴٫۳', BLUE, '#fff', 13), t3 = pc(sv, L, '۴٫۲۵ تا ۴٫۲۶', BLUE, '#fff', 13);
    var e1 = pc(sv, L, 'هر قسمت ۰٫۱', ORA, '#fff', 14), e2 = pc(sv, L, 'هر قسمت ۰٫۰۱', ORA, '#fff', 14);
    var R = ['یکان', 'دهم', 'صدم'].map(function (s) { return pc(sv, L, s, GRN, '#ebfbee', 15); }), thk = think(sv, L);
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x);
      a1.set(p(1, 0, .8) || (sh > .99 ? .01 : 0), p(1, 0, 1), p(1, 0, 1));
      bandAt(B[0], x1v(4), x1v(5), Y[0], p(1, 'بین چهار و پنج', .6) * (1 - p(3, 0, .5)));
      chipAt(t1, 690, Y[0], p(1, 'بین چهار و پنج', .6) * (1 - p(7, 0, .4)));
      lnSet(q1, p(2, 'یک‌چهارم است', .6) * (1 - p(3, 0, .5)), x1v(4.25), Y[0] - 22, x1v(4.25), Y[0] + 4); put(q1l, x1v(4.25), Y[0] - 32, p(2, 'یک‌چهارم است', .5) * (1 - p(3, 0, .5)), 1);
      var u1 = eio(p(2, 'کمی جلوتر', 1.2)); put(D[0], lerp(x1v(4), x1v(4.256), u1), Y[0], p(2, 'کمی جلوتر', .5), 1); put(DL[0], x1v(4.256) + 6, Y[0] - 54, p(2, 'می‌گذاریم', .5) * (1 - p(2, 'یک‌چهارم است', .1) * 0) * (p(3, 0, .1) > 0 ? 0 : 1), 1);
      /* ۳: ذره‌بین اول */
      var aL = p(3, 'با ذره‌بین', 1), aL2 = p(5, 'باز هم ذره‌بین', 1), lx = aL2 > 0 ? lerp(x1v(4.5), x2v(4.25), eio(aL2)) : x1v(4.5), ly = aL2 > 0 ? lerp(Y[0], Y[1], eio(aL2)) : Y[0];
      var lv = (aL > 0 ? 1 : 0) * (1 - p(5, 'ده قسمت', .5)); if (lv > 0) { op(lens, lv * cl(aL * 2)); at(lens, lx, ly, aL2 > 0 ? .7 : 1); } else op(lens, 0);
      z1.set(p(3, 'بزرگ می‌کنیم', 1.2), x1v(4), x1v(5), Y[0] + 14, X0, X1, Y[1] - 14);
      a2.set(p(3, 'محور دوم', .8), p(3, 'چهار، چهار و یک', 1.6), p(3, 'چهار، چهار و یک', 1.6));
      chipAt(e1, 690, Y[1] - 40, p(3, 'ده قسمت', .5) * (1 - p(7, 0, .4)));
      /* ۴ */
      bandAt(B[1], x2v(4.2), x2v(4.3), Y[1], p(4, 'بین چهار و دو دهم', .6) * (1 - p(5, 'ده قسمت', .5)));
      chipAt(t2, 682, Y[1], p(4, 'بین چهار و دو دهم', .6) * (1 - p(7, 0, .4)));
      lnSet(m2, p(4, 'از وسط', .5), x2v(4.25), Y[1] - 20, x2v(4.25), Y[1] + 4);
      var u2 = eio(p(4, 'کمی از وسط', 1)); put(D[1], lerp(x2v(4.2), x2v(4.256), u2), Y[1], p(4, 'رقم دهم', .5), 1); put(DL[1], x2v(4.256), Y[1] - 30, p(4, 'کمی از وسط', .5), 1);
      /* ۵ */
      z2.set(p(5, 'ده قسمت', 1.2), x2v(4.2), x2v(4.3), Y[1] + 14, X0, X1, Y[2] - 14);
      a3.set(p(5, 'محور سوم', .8), p(5, 'چهار و بیست و چهار', 1.8), p(5, 'چهار و بیست و چهار', 1.8));
      chipAt(e2, 690, Y[2] - 40, p(5, 'هر قسمت یک صدم', .5) * (1 - p(7, 0, .4)));
      /* ۶ */
      bandAt(B[2], x3v(4.25), x3v(4.26), Y[2], p(6, 'پس بین', .6));
      chipAt(t3, 682, Y[2], p(6, 'پس بین', .6) * (1 - p(7, 0, .4)));
      lnSet(m3, p(6, 'کمی از وسط', .5), x3v(4.255), Y[2] - 20, x3v(4.255), Y[2] + 4);
      var u3 = eio(p(6, 'کمی از وسط', 1)); put(D[2], lerp(x3v(4.25), x3v(4.256), u3), Y[2], p(6, 'عدد ما', .5), 1); put(DL[2], x3v(4.256) + 10, Y[2] - 30, p(6, 'کمی از وسط', .5), 1);
      /* ۷ */
      R.forEach(function (e, k) { chipAt(e, 690, Y[k], p(7, ['اول یکان', 'بعد دهم', 'بعد صدم'][k], .6)); });
      thk(x, sh, 690, 300);
    };
  };

  /* ───────── تمرین ۴: نوشتن گسترده در جدول ارزش مکانی ───────── */
  A.expand = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['خط اول: عدد چند است؟', 0, W(0, 'خط اول')], ['23.048 = ?', 0, W(0, 'خط دوم'), null, null, true]], gap: 330, cs: 20 }), L = Q.layer;
    var tb = pvt(sv, L, { x: 200, y: 120, cw: 72, hh: 30, rh: 46, rows: 1, cols: ['دهگان', 'یکان', 'دهم', 'صدم', 'هزارم'], dot: 1, hs: 15 });
    var XS = [135, 295, 455, 615], C4 = [BLUE, ORA, GRN, PUR];
    var E1 = ['(5 × 1)', '(6 × 0.1)', '(3 × 0.01)', '(9 × 0.001)'].map(function (s, k) { return eqc(sv, L, s, C4[k], 17); }), P1 = [0, 1, 2].map(function () { return nl(L, '+', INK, 22); });
    var D1 = ['5', '6', '3', '9'].map(function (d, k) { return nl(L, d, C4[k], 28); }), col1 = [1, 2, 3, 4];
    var hr = halo(L, GRN, 4), r1 = eqc(sv, L, '= 5.639', GRN, 26), r1w = pc(sv, L, 'پنج و ششصد و سی و نه هزارم', GRN, '#fff', 16);
    var dn = dnum(L, '23.048', { size: 40, colors: [BLUE, ORA, RED, '#868e96', GRN, PUR] }), D2 = ['2', '3', '0', '4', '8'].map(function (d, k) { return nl(L, d, [BLUE, ORA, '#868e96', GRN, PUR][k], 28); }), fi2 = [0, 1, 3, 4, 5];
    var E2 = ['(2 × 10)', '(3 × 1)', '(4 × 0.01)', '(8 × 0.001)'].map(function (s, k) { return eqc(sv, L, s, [BLUE, '#868e96', GRN, PUR][k], 17); }), P2 = [0, 1, 2].map(function () { return nl(L, '+', INK, 22); });
    var F2 = ['2', '3', '4', '8'].map(function (d, k) { return nl(L, d, [BLUE, ORA, GRN, PUR][k], 22); }), c2 = [0, 1, 3, 4];
    var bk = pc(sv, L, 'کتاب نوشته', '#868e96', '#f8f9fa', 13), zx = cross(L, .55), z0 = eqc(sv, L, '0 × 0.1 = 0', RED, 19), z3 = pc(sv, L, 'پس فقط سه پرانتز خالی', RED, '#fff', 15);
    var NF2 = ['دو در دهگان', 'سه در یکان', 'صفر در دهم', 'چهار در صدم', 'هشت در هزارم'];
    var tot = eqc(sv, L, '20 + 3 + 0.04 + 0.008 = 23.048', GRN, 20), tk = tick(L, .6), thk = think(sv, L), bs = K.burst(L, 18);
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x);
      tb.set(sh, sh);
      /* خط اول: پرانتزها پیدا می‌شوند، رقم‌ها به ستون‌ها می‌پرند */
      var o4 = 1 - p(4, 0, .6), N1 = [[1, 'پنج ضرب در یک'], [2, 'شش ضرب در یک دهم'], [2, 'سه ضرب در یک صدم'], [2, 'نه ضرب در یک هزارم']];
      E1.forEach(function (e, k) { chipAt(e, XS[k], 290, cl(sh * 2 - k * .3) * o4); });
      P1.forEach(function (e, k) { put(e, (XS[k] + XS[k + 1]) / 2, 290, cl(sh * 2 - k * .3) * o4, 1); });
      D1.forEach(function (e, k) { var a = p(N1[k][0], N1[k][1], 1); if (a >= 1) { put(e, tb.X(col1[k]), tb.Y(0), o4, 1); } else flyTo(e, XS[k] - 30, 290, tb.X(col1[k]), tb.Y(0), a, 60); });
      haloAt(hr, 200 + 72 * 2.5, tb.Y(0), 72 * 4 + 6, 52, glow(p(3, 0, 2.4)) * o4);
      chipAt(r1, 380, 350, p(3, 'پنج و ششصد', .6) * o4); chipAt(r1w, 380, 400, p(3, 'پنج و ششصد', .6, .05) * o4);
      /* خط دوم */
      var a4 = p(4, 0, .7); op(dn, a4 * (1 - p(5, 0, .5))); at(dn, 380, 270);
      D2.forEach(function (e, k) { var a = p(4, NF2[k], .9); if (a >= 1) { put(e, tb.X(k), tb.Y(0), 1, 1); } else flyTo(e, 380 + dn.chars[fi2[k]].x, 270, tb.X(k), tb.Y(0), a, 60); });
      var N2 = [[5, 'دو در دهگان'], [5, 'سه در یکان'], [7, 'چهار ضرب'], [7, 'هشت ضرب']];
      E2.forEach(function (e, k) { var a = p(N2[k][0], N2[k][1], .9); flyTo(F2[k], tb.X(c2[k]), tb.Y(0), XS[k] - 32, 300, a < 1 ? a : 0, 60); chipAt(e, XS[k], 300, cl(a * 2.2 - 1.2)); });
      P2.forEach(function (e, k) { put(e, (XS[k] + XS[k + 1]) / 2, 300, p(N2[k + 1][0], N2[k + 1][1], .5, .03), 1); });
      chipAt(bk, XS[1], 340, p(5, 'کتاب نوشته', .5));
      var o8 = 1 - p(8, 0, .5); pop(zx, tb.X(2), tb.Y(0), p(6, 'لازم نیست', .5));
      chipAt(z0, 300, 395, p(6, 'صفر ضرب در یک دهم', .6) * o8); chipAt(z3, 520, 395, p(6, 'سه پرانتز', .6) * o8);
      chipAt(tot, 380, 420, p(8, 'می‌شود بیست', .6)); pop(tk, 600, 420, p(8, 'درست است', .5));
      bAt(bs, 600, 420, t, x, 8, W(8, 'درست است'));
      thk(x, sh, 690, 230);
    };
  };

  /* ───────── تمرین ۵: محور ۲٫۹ تا ۳٫۱ ───────── */
  A.line29 = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['2.9 … 3 … 3.1', 0, W(0, 'روی محور'), null, null, true], ['چهار خانهٔ خالی', 0, W(0, 'چهار فلش')]], gap: 240 }), L = Q.layer;
    var ax = axisN(L, { x0: 130, x1: 630, y: 190, n: 20, major: 10, labs: function (k) { return k === 0 ? '2.9' : k === 10 ? '3' : k === 20 ? '3.1' : null; }, size: 19, col: PUR, ly: -30 });
    var X = function (k) { return 130 + k * 25; }, KS = [5, 9, 13, 18], AN = ['2.95', '2.99', '3.03', '3.08'];
    var arr = KS.map(function () { return arrE(L, GRN); }), bl = KS.map(function () { return blankE(L, 70, 36); }), an = AN.map(function (s) { return eqc(sv, L, s, GRN, 20); });
    var h1 = hops(L, 10, ORA, function (i) { return i === 9 ? '' : String(i + 1); }), h2 = hops(L, 10, ORA, function (i) { return i === 9 ? '' : String(i + 1); }), hA = hops(L, 5, PNK), hB = hops(L, 1, PNK, function () { return '−1'; }), hC = hops(L, 3, PNK), hD = hops(L, 8, PNK), hE = hops(L, 2, BLUE, function (i) { return '−' + (i + 1); });
    var c1 = eqc(sv, L, '0.1 ÷ 10 = 0.01', ORA, 20), c1l = pc(sv, L, 'هر قسمت = ۰٫۰۱', ORA, '#fff', 17), z1 = eqc(sv, L, '2.9 = 2.90', PUR, 17), z2 = eqc(sv, L, '3.1 = 3.10', PUR, 17);
    var mid = pc(sv, L, 'درست وسط', PNK, '#fff', 15), s290 = eqc(sv, L, '2.90 + 0.09 = 2.99', PNK, 17), w33 = eqc(sv, L, '3.03 ≠ 3.3', RED, 20), w33l = pc(sv, L, '۳٫۳ خیلی دورتر است', RED, '#fff', 15), thk = think(sv, L), bs = K.burst(L, 18);
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x), sp = function (i, a, b, d) { return spanT(cx, t, x, i, a, b, d); };
      ax.set(sh, sh, sh);
      KS.forEach(function (k, i) { arrAt(arr[i], X(k), 258, sh); var rv = p(3 + i, AN[i] === '2.95' ? 'دو و نود و پنج' : AN[i] === '2.99' ? 'دو و نود و نه' : AN[i] === '3.03' ? 'سه و سه صدم' : 'سه و هشت صدم', .6); blankAt(bl[i], X(k), 286, sh, rv, x.clk); chipAt(an[i], X(k), 286, rv); });
      /* ۱ و ۲: شمردن قسمت‌ها */
      var o3 = 1 - p(3, 0, .5);
      h1.set(sp(1, 'ده قسمت', 'فاصلهٔ', 2.5) * 10, function (k) { return X(k); }, 190, 10, o3, 12);
      h2.set(sp(2, 'ده قسمت', 'پس آن‌جا', 2) * 10, function (k) { return X(10 + k); }, 190, 10, o3, 12);
      chipAt(c1, 300, 380, p(1, 'یک دهم تقسیم', .6) * o3); chipAt(c1l, 520, 380, p(1, 'پس هر قسمت', .6) * (1 - p(7, 0, .3)));
      chipAt(z1, X(0) + 10, 128, p(2, 0, .5) * o3); chipAt(z2, X(20) - 10, 128, p(2, 0, .5, .03) * o3);
      /* ۳ تا ۶: چهار فلش */
      var o = function (i) { return 1 - p(i + 1, 0, .5); };
      hA.set(sp(3, 'پنج قسمت', 'دو و نود', 1.6) * 5, function (k) { return X(k); }, 190, 5, o(3), 14); chipAt(mid, X(5), 120, p(3, 'درست وسط', .5) * o(3));
      hB.set(p(4, 'یک قسمت مانده', 1), function (k) { return X(10 - k); }, 190, 1, o(4), 30); chipAt(s290, 400, 432, p(4, 'نه قسمت جلوتر', .6) * o(4));
      hC.set(sp(5, 'سه قسمت جلو', 'سه و سه صدم', 1.4) * 3, function (k) { return X(10 + k); }, 190, 3, o(5), 14);
      chipAt(w33, 300, 380, p(5, 'حواست باشد', .6) * o(5)); chipAt(w33l, 520, 380, p(5, 'خیلی دورتر', .6) * o(5));
      hD.set(sp(6, 'هشت قسمت', 'یا دو', 2) * 8, function (k) { return X(10 + k); }, 190, 8, 1, 14);
      hE.set(p(6, 'دو قسمت مانده', 1.4) * 2, function (k) { return X(20 - k); }, 190, 2, 1, 30);
      bAt(bs, X(18), 286, t, x, 6, W(6, 'سه و هشت صدم'));
      thk(x, sh, 690, 380);
    };
  };

  /* ───────── تمرین ۶: مرتب کردن از کوچک به بزرگ ───────── */
  A.order = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['از کوچک به بزرگ', 0, W(0, 'از کوچک به بزرگ')]], gap: 200 }), L = Q.layer;
    /* ترتیب کتاب (از راست): سه ششم، ۳ و ۳/۵، ۰٫۳۶، سیصد و شش، ۳٫۶۱، ۰٫۰۳۶ */
    var XB = [650, 545, 440, 335, 230, 125], DEC = ['0.5', '3.6', '0.36', '306', '3.61', '0.036'], GRP = [0, 1, 0, 2, 1, 0], GC = [BLUE, ORA, RED];
    var it = [fracE(L, '', '3', '6', INK, 20), fracE(L, '3', '3', '5', INK, 20), nl(L, '0.36', INK, 24), nr(L, 'سیصد و شش', INK, 18), nl(L, '3.61', INK, 24), nl(L, '0.036', INK, 24)];
    var dc = DEC.map(function (s) { return nl(L, s, INK, 24); }), arrow = [0, 1, 2, 3, 4, 5].map(function () { return ln(L, '#ced4da', 2.5, '3 4'); });
    var fc1 = TB.fchain(sv, L, { x: [300, 420], y: 300, size: 26, items: [[3, 6], [1, 2]], ops: [null, '÷ 3'], keep: true }), fe1 = nl(L, '= 0.5', GRN, 26);
    var fc2 = TB.fchain(sv, L, { x: [320, 440], y: 300, size: 26, items: [[3, 5], [6, 10]], ops: [null, '× 2'], keep: true }), w3a = nl(L, '3', INK, 32), w3b = nl(L, '3', INK, 32), fe2 = nl(L, '= 3.6', GRN, 26);
    var nat = pc(sv, L, 'عدد طبیعی، بدون ممیز', RED, '#fff', 15);
    var GT = ['صحیح: ۰', 'صحیح: ۳', 'بزرگ‌ترین'], GB = ['#e7f5ff', '#fff4e6', '#fff5f5'], GL = GRP.map(function (q) { return pc(sv, L, GT[q], GC[q], GB[q], 13); });
    var cA = eqc(sv, L, '0.036 < 0.36 < 0.5', BLUE, 22), cB = eqc(sv, L, '3.60 < 3.61', ORA, 22);
    /* ردیف مرتب */
    var SO = [5, 2, 0, 1, 4, 3], XS = [130, 230, 330, 430, 530, 640], lts = [0, 1, 2, 3, 4].map(function () { var e = g(L); S(e, 'path', { d: 'M6 -8 L-6 0 L6 8', fill: 'none', stroke: PNK, 'stroke-width': 3.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }); op(e, 0); return e; });
    var axl = ln(L, INK, 3), axh = S(L, 'path', { d: 'M0 -7 L12 0 L0 7 Z', fill: INK }), axt = pc(sv, L, 'بزرگ‌تر', INK, '#fff', 14); op(axh, 0);
    var thk = think(sv, L), bs = K.burst(L, 18);
    var NI = ['سه ششم همان', 'سه و سه پنجم:', 'سیصد و شش یک', 'سی و شش صدم،', 'سه و شصت و یک صدم،', 'سی و شش هزارم.'], IX = [1, 2, 3, 3, 3, 3], ID = [0, 1, 3, 2, 4, 5];
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x), s7 = p(7, 0, .3) > 0;
      var fly = function (j) { return p(7, ['سی و شش هزارم،', 'سی و شش صدم،', 'سه ششم،', 'سه و سه پنجم،', 'سه و شصت و یک صدم،', 'و سیصد و شش'][SO.indexOf(j)], .9); };
      it.forEach(function (e, j) { var a = cl(sh * 2 - j * .15), f = fly(j); if (f > 0) { op(e, 1); flyTo(e, XB[j], 125, XS[SO.indexOf(j)], 390, f, 50); } else put(e, XB[j], 125, a, 1); });
      /* تبدیل به اعشاری */
      var ON = 1 - p(7, 0, .5);
      ID.forEach(function (j, q) { var a = p(IX[q], NI[q], .6, j === 0 ? .25 : j === 1 ? .35 : 0) * ON; lnSet(arrow[j], a, XB[j], 154, XB[j], 172); put(dc[j], XB[j], 196, a, 1);
        var gA = p(4, 0, .5); fillc(dc[j], gA > 0 ? GC[GRP[j]] : INK); });
      var o2 = 1 - p(2, 0, .4);
      fc1.show(p(1, 'سه ششم', .6) * o2, p(1, 'سه ششم', .6) * o2); fc1.step(1, p(1, 'بر سه تقسیم', 1.2), p(1, 'بر سه تقسیم', 1.2)); fc1.fade(o2);
      put(fe1, 530, 300, p(1, 'پنج دهم', .5) * o2, 1);
      var o3 = 1 - p(3, 0, .4), a2 = p(2, 0, .6) * o3;
      fc2.show(a2, a2); fc2.step(1, p(2, 'در دو', 1.2), p(2, 'در دو', 1.2)); fc2.fade(o3);
      put(w3a, 278, 300, a2, 1); put(w3b, 398, 300, p(2, 'در دو', .5) * o3, 1); put(fe2, 550, 300, p(2, 'پس سه و شش', .5) * o3, 1);
      chipAt(nat, XB[3], 250, p(3, 'بدون ممیز', .6) * (1 - p(4, 0, .4)));
      /* ۴: گروه‌ها */
      var o5 = 1 - p(5, 0, .4);
      GL.forEach(function (e, j) { chipAt(e, XB[j], 240, p(4, ['صفر است', 'دو تا سه', 'از همه بزرگ‌تر'][GRP[j]], .6) * o5); });
      chipAt(cA, 380, 290, p(5, 'از همه کوچک‌تر', .6) * ON); chipAt(cB, 380, 340, p(6, 'کمتر است', .6) * ON);
      /* ۷: ردیف مرتب و محور */
      lts.forEach(function (e, k) { put(e, (XS[k] + XS[k + 1]) / 2, 390, p(7, ['سی و شش صدم،', 'سه ششم،', 'سه و سه پنجم،', 'سه و شصت و یک صدم،', 'و سیصد و شش'][k], .5, .02), 1); });
      var aX = p(7, 'روی محور', 1.2); lnSet(axl, aX, 100, 440, 680, 440); if (aX > 0) { op(axh, 1); at(axh, lerp(100, 680, eio(aX)), 440); } else op(axh, 0); chipAt(axt, 640, 468, p(7, 'بزرگ‌تر می‌شوند', .5));
      bAt(bs, 640, 390, t, x, 7, W(7, 'و سیصد و شش'));
      thk(x, sh, 690, 300); void s7;
    };
  };

  /* ═════════ تقریب تا دهم: رقم صدم در حلقه، محور یک‌دهمی کوچک، نقطه به نزدیک‌ترین سر می‌رود ═════════ */
  function rndE(sv, L, s, hk, v, lo, hi, res, lbl, col) {
    var d = dnum(L, s, { size: 34, fill: col || INK }), ring = S(L, 'circle', { r: 18, fill: 'rgba(255,212,59,.3)', stroke: '#fab005', 'stroke-width': 3 }); op(ring, 0);
    var ag = g(L), ax = axisN(ag, { x0: -90, x1: 90, y: 0, n: 10, major: 10, half: 5, labs: function (k) { return k === 0 ? lo : k === 10 ? hi : null; }, size: 14 });
    var dt = dotE(ag, PNK, 7), lb = pc(sv, L, lbl, ORA, '#fff', 14), rc = eqc(sv, L, s + ' ≈ ' + res, GRN, 19);
    var xv = -90 + 180 * (v - +lo) / (+hi - +lo), xr = res === hi || +res === +hi ? 90 : -90;
    return { set: function (a, aR, aS, aRes, x, y) {
      op(d, a); at(d, x, y);
      if (aR > 0 && a > 0) { op(ring, cl(aR * 2) * a); at(ring, x + d.chars[hk].x, y); } else op(ring, 0);
      at(ag, x, y + 60); ax.set(aR * a, aR, aR);
      put(dt, lerp(xv, xr, eio(aS)), 0, aR * a, 1); chipAt(lb, x, y + 112, aR * a); chipAt(rc, x, y + 154, aRes * a);
    } };
  }
  function bigCol(sv, L, rows, res, rcol) { return colAdd(sv, L, { x: 225, y: 118, cw: 70, hh: 32, rh: 44, cols: ['دهگان', 'یکان', 'دهم', 'صدم', 'هزارم'], dot: 1, rows: rows, res: res, fs: 28, rcol: rcol || [BLUE, ORA, PUR], hs: 15 }); }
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
  function jarE(L) { var c = g(L); K.rr(c, -46, -30, 92, 60, 14, '#fff9db', '#fab005', 2.5); T(c, 0, 42, 'ممیزها این‌جا', { size: 13, w: 900, fill: '#b08900' }); op(c, 0); return c; }
  function ruleE(sv, L) { return [pc(sv, L, 'رقم صدم پنج یا بیشتر: دهم یکی بالا', GRN, '#ebfbee', 16), pc(sv, L, 'رقم صدم کمتر از پنج: دهم همان', BLUE, '#e7f5ff', 16)]; }

  /* ───────── تمرین ۷ (۱): ۴٫۸ × ۳٫۰۲۵ ───────── */
  A.est1 = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['4.8 × 3.025', 0, W(0, 'اولی'), null, null, true], ['تقریب، بعد دقیق، بعد مقایسه', 0, W(0, 'مقایسه')]], gap: 300, cs: 21 }), L = Q.layer;
    var hd = eqc(sv, L, '4.8 × 3.025', PNK, 22), RU = ruleE(sv, L), badge = pc(sv, L, 'تقریبی: ۱۴٫۴', PUR, '#f3f0ff', 15);
    var n48 = nl(L, '4.8', INK, 34), s48 = pc(sv, L, 'خودش تا دهم است', BLUE, '#fff', 14), r3 = rndE(sv, L, '3.025', 3, 3.025, '3.0', '3.1', '3.0', 'رقم صدم ۲، کمتر از پنج');
    var jar = jarE(L), m = K.dmul(sv, L, { a: '4.8', b: '3', p: '144', r: '14.4', n: 1, size: 44 }), ap = eqc(sv, L, '4.8 × 3.025 ≈ 4.8 × 3', PUR, 19);
    var e48 = eqc(sv, L, '48 × 3025', ORA, 22), VG = cgrid(L, 470, 140, ['3025', '48', '24200', '121000', '145200'], 26, 40, [INK, INK, BLUE, ORA, GRN]);
    var vx = nl(L, '×', INK, 26), vp = nl(L, '+', INK, 26), vl1 = ln(L, INK, 3), vl2 = ln(L, INK, 3);
    var c13 = eqc(sv, L, '1 + 3 = 4', ORA, 20), c13l = pc(sv, L, 'رقم اعشاری', ORA, '#fff', 14), dr = dnum(L, '14.5200', { size: 40, colors: [GRN, GRN, RED, GRN, GRN, GRN, GRN] }), hp = hops(L, 4, ORA), res = eqc(sv, L, '14.5200 = 14.52', GRN, 22);
    var ax = axisN(L, { x0: 160, x1: 600, y: 300, n: 30, major: 10, half: 5, labs: function (k) { return k % 10 ? null : (14.3 + k / 100).toFixed(1); }, size: 17 });
    var XA = function (v) { return 160 + (v - 14.3) * 1466.7; }, dA = dotE(L, PUR, 9), dE = dotE(L, GRN, 9), lA = pc(sv, L, 'تقریبی ۱۴٫۴', PUR, '#fff', 15), lE = pc(sv, L, 'دقیق ۱۴٫۵۲', GRN, '#fff', 15);
    var gap = ln(L, ORA, 5), gl = eqc(sv, L, '14.52 − 14.4 = 0.12', ORA, 20), why = pc(sv, L, 'چون به جای ۳٫۰۲۵، ۳ را گرفتیم', '#868e96', '#fff', 15), thk = think(sv, L), bs = K.burst(L, 18);
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x);
      chipAt(hd, 420, 82, sh); chipAt(badge, 640, 82, p(3, 'پس چهارده', .5));
      /* ۱ و ۲: تقریب تا دهم */
      var o3 = 1 - p(3, 0, .5);
      chipAt(RU[0], 420, 128, p(1, 'پنج یا بیشتر', .6) * o3); chipAt(RU[1], 420, 168, p(1, 'اگر کمتر', .6) * o3);
      put(n48, 200, 240, p(2, 0, .5) * o3, 1); chipAt(s48, 200, 290, p(2, 'همان می‌ماند', .5) * o3);
      r3.set(p(2, 'سه و بیست و پنج', .6) * o3, p(2, 'رقم صدمش دو', .6), p(2, 'کمتر از پنج', 1), p(2, 'پس می‌شود سه', .6), 500, 234);
      /* ۳: حاصل تقریبی */
      var o4 = 1 - p(4, 0, .5);
      chipAt(ap, 380, 130, p(3, 0, .6) * o4); pop(jar, 150, 330, p(3, 0, .6) * o4);
      op(m.g, p(3, 0, .6) * o4); at(m.g, 420, 210);
      m.set(p(3, 'چهل و هشت ضرب', 1), p(3, 'چهل و هشت ضرب', 1.6, .03), p(3, 'یک رقم اعشاری', 1), p(3, 'پس چهارده', .8), { x: 150 - 420, y: 330 - 210 });
      /* ۴ تا ۶: ضرب دقیق */
      var o7 = 1 - p(7, 0, .5);
      chipAt(e48, 200, 140, p(4, 'کنار می‌گذاریم', .6) * o7);
      VG.set([p(4, 'چهل و هشت ضرب', 1) * o7, p(4, 'چهل و هشت ضرب', 1, .05) * o7, p(5, 'بیست و چهار هزار', 1.2) * o7, p(5, 'صد و بیست و یک', 1.4) * o7, p(5, 'جمعشان', 1.4) * o7]);
      put(vx, 300, 180, p(4, 'چهل و هشت ضرب', .5) * o7, 1); lnSet(vl1, p(4, 'چهل و هشت ضرب', .8) * o7, 300, 200, 490, 200);
      put(vp, 300, 260, p(5, 'صد و بیست و یک', .5) * o7, 1); lnSet(vl2, p(5, 'جمعشان', .8) * o7, 300, 280, 490, 280);
      chipAt(c13, 200, 220, p(6, 'روی هم چهار', .6) * o7); chipAt(c13l, 200, 262, p(6, 'رقم‌های اعشاری', .6) * o7);
      var aD = p(6, 'روی هم چهار', .6) * o7; op(dr, aD); at(dr, 380, 360);
      var dd = dr.chars[2], drop = p(6, 'پس چهارده', .8); at(dd.el, 0, -(1 - eio(drop)) * 50); op(dd.el, drop > 0 ? 1 : 0); dd.el.setAttribute('x', f1(dd.x));
      var cw = 40 * .62; hp.set(spanT(cx, t, x, 6, 'روی هم چهار', 'پس چهارده', 1.6) * 4, function (i) { return 380 + (i ? dr.chars[7 - i].x - cw / 2 : dr.chars[6].x + cw / 2); }, 340, 4, aD, 12);
      chipAt(res, 380, 430, p(6, 'یعنی چهارده', .6) * o7);
      /* ۷: مقایسه روی محور */
      var a7 = p(7, 0, .8); ax.set(a7, a7, a7);
      put(dA, XA(14.4), 300, p(7, 'تقریبی چهارده', .5), 1); chipAt(lA, XA(14.4), 250, p(7, 'تقریبی چهارده', .5));
      put(dE, XA(14.52), 300, p(7, 'دقیق چهارده', .5), 1); chipAt(lE, XA(14.52) + 40, 350, p(7, 'دقیق چهارده', .5));
      lnSet(gap, p(7, 'دوازده صدم بیشتر', 1), XA(14.4), 300, XA(14.52), 300); chipAt(gl, 380, 410, p(7, 'دوازده صدم بیشتر', .6)); chipAt(why, 380, 455, p(7, 'کمی کوچک‌تر', .6));
      bAt(bs, 380, 410, t, x, 7, W(7, 'خیلی نزدیک'));
      thk(x, sh, 690, 300);
    };
  };

  /* ───────── تمرین ۷ (۲): ۵٫۲۹۸ + ۱۳٫۲ + ۴٫۰۰۲ ───────── */
  A.est2 = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['5.298 + 13.2 + 4.002', 0, W(0, 'دومی'), null, null, true]], gap: 200, cs: 22 }), L = Q.layer;
    var hd = eqc(sv, L, '5.298 + 13.2 + 4.002', PNK, 20), badge = pc(sv, L, 'تقریبی: ۲۲٫۵', PUR, '#f3f0ff', 15);
    var rA = rndE(sv, L, '5.298', 3, 5.298, '5.2', '5.3', '5.3', 'رقم صدم ۹، پنج یا بیشتر'), rC = rndE(sv, L, '4.002', 3, 4.002, '4.0', '4.1', '4.0', 'رقم صدم ۰، کمتر از پنج');
    var n13 = nl(L, '13.2', INK, 34), s13 = pc(sv, L, 'خودش تا دهم است', BLUE, '#fff', 14), k1 = eqc(sv, L, '5.3 + 13.2 = 18.5', PUR, 20), k2 = eqc(sv, L, '18.5 + 4 = 22.5', PUR, 20);
    var CA = bigCol(sv, L, ['5.298', '13.2', '4.002'], '22.500', [BLUE, ORA, PUR]);
    var walk = mkWalk(sv, L, CA, [[4, 5, 'هزارم‌ها:', 'صفر می‌نویسیم', 'یکی می‌بریم', '8 + 0 + 2 = 10'], [3, 5, 'صدم‌ها:', 'ده؛ باز', 'باز صفر', '9 + 0 + 0 + 1 = 10'], [2, 5, 'دهم‌ها:', 'و یکی، پنج', null, '2 + 2 + 0 + 1 = 5'], [1, 6, 'یکان‌ها:', 'دو می‌نویسیم', 'یکی می‌بریم', '5 + 3 + 4 = 12'], [0, 6, 'دهگان:', 'و یکی، دو', null, '1 + 1 = 2']], 380, ORA);
    var res = eqc(sv, L, '22.500 = 22.5', GRN, 24), u1 = eqc(sv, L, '5.298 + 0.002 = 5.3', GRN, 18), u2 = eqc(sv, L, '4.002 − 0.002 = 4', ORA, 18), eqx = pc(sv, L, 'این دو هم را خنثی کردند: تقریبی = دقیق', PNK, '#fff', 16), thk = think(sv, L), bs = K.burst(L, 18);
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x);
      chipAt(hd, 420, 82, sh); chipAt(badge, 640, 82, p(3, 'بیست و دو و پنج', .5));
      var o4 = 1 - p(4, 0, .5);
      rA.set(p(1, 0, .6) * o4, p(1, 'رقم صدمش نه', .6), p(1, 'یکی بالا', 1.2), p(1, 'می‌شود پنج و سه', .6), 170, 140);
      put(n13, 380, 140, p(2, 0, .5) * o4, 1); chipAt(s13, 380, 190, p(2, 'همان می‌ماند', .5) * o4);
      rC.set(p(2, 'چهار و دو هزارم', .6) * o4, p(2, 'رقم صدمش صفر', .6), p(2, 'رقم صدمش صفر', 1.2, .05), p(2, 'پس می‌شود چهار', .6), 590, 140);
      chipAt(k1, 380, 360, p(3, 'هجده و پنج', .6) * o4); chipAt(k2, 380, 410, p(3, 'به اضافهٔ چهار', .6) * o4);
      /* دقیق: جدول */
      var aT = p(4, 0, .8), z = p(4, 'سیزده و دویست', .8);
      CA.set(aT, aT, [p(4, 'زیر هم', 1), p(4, 'زیر هم', 1, .04), p(4, 'زیر هم', 1, .08)], [0, z, 0], p(5, 0, .6));
      walk(p, 1);
      var o7 = 1 - p(7, 0, .4); chipAt(res, 380, 432, p(6, 'جواب:', .6) * o7);
      chipAt(u1, 220, 405, p(7, 'دو هزارم بالا', .6)); chipAt(u2, 540, 405, p(7, 'دو هزارم پایین', .6)); chipAt(eqx, 380, 452, p(7, 'خنثی', .6));
      bAt(bs, 380, 452, t, x, 7, W(7, 'خنثی'));
      thk(x, sh, 690, 300);
    };
  };

  /* ───────── تمرین ۷ (۳): ۱۷٫۳ − ۴٫۱۵۶ ───────── */
  A.est3 = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['17.3 − 4.156', 0, W(0, 'سومی'), null, null, true]], gap: 200, cs: 24 }), L = Q.layer;
    var hd = eqc(sv, L, '17.3 − 4.156', PNK, 22), badge = pc(sv, L, 'تقریبی: ۱۳٫۱', PUR, '#f3f0ff', 15);
    var n17 = nl(L, '17.3', INK, 34), s17 = pc(sv, L, 'همان می‌ماند', BLUE, '#fff', 14), rB = rndE(sv, L, '4.156', 3, 4.156, '4.1', '4.2', '4.2', 'رقم صدم ۵، پنج یا بیشتر');
    var k1 = eqc(sv, L, '17.3 − 4.2 = 13.1', PUR, 22);
    var CA = bigSub(sv, L, ['17.3', '4.156'], '13.144'), tk1 = tokE(sv, L), tk2 = tokE(sv, L), nope = pc(sv, L, '۰ − ۶ نمی‌شود', RED, '#fff', 15);
    var ck = eqc(sv, L, '13.144 + 4.156 = 17.3', GRN, 21), ckt = tick(L, .6), cm = eqc(sv, L, '13.144 − 13.1 = 0.044', ORA, 20), cml = pc(sv, L, 'تقریب می‌گوید جواب دقیق معقول است', PUR, '#fff', 15), thk = think(sv, L), bs = K.burst(L, 18);
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x);
      chipAt(hd, 420, 82, sh); chipAt(badge, 640, 82, p(2, 'سیزده و یک', .5));
      var o3 = 1 - p(3, 0, .5);
      put(n17, 220, 160, p(1, 0, .5) * o3, 1); chipAt(s17, 220, 210, p(1, 'همان می‌ماند', .5) * o3);
      rB.set(p(1, 'چهار و صد', .6) * o3, p(1, 'رقم صدمش پنج', .6), p(1, 'یعنی بالا', 1.2), p(1, 'پس می‌شود', .6), 520, 160);
      chipAt(k1, 380, 420, p(2, 'سیزده و یک', .6) * o3);
      /* دقیق */
      var aT = p(3, 0, .8);
      CA.set(aT, aT, [p(3, 'ممیزها زیر هم', 1), p(3, 'ممیزها زیر هم', 1, .05)], [p(3, 'هفده و سیصد', .8), 0], p(3, 'هفده و سیصد', .6, .05));
      chipAt(nope, 675, 205, glow(p(4, 'نمی‌شود', 2.5)));
      var b1 = p(4, 'از دهم قرض', 1), b2 = p(4, 'یکی از صدم‌ها', 1);
      CA.bor(2, b1, '2', 0); CA.bor(3, p(4, 'ده صدم می‌آید', .8), '10', 0); tokFly(tk1, CA, 2, 3, p(4, 'ده صدم می‌آید', 1.1));
      CA.bor(3, p(4, 'صدم نه', .8), '9', 1); CA.bor(4, p(4, 'هزارم ده', .8), '10', 0); tokFly(tk2, CA, 3, 4, p(4, 'هزارم ده', 1.1));
      var W5 = function (n) { return p(5, n, .6); };
      CA.out(4, W5('ده منهای شش')); CA.out(3, W5('نه منهای پنج')); CA.out(2, W5('دو منهای یک')); CA.out(1, W5('هفت منهای چهار')); CA.out(0, W5('یک دهگان'));
      hlMax(CA, [[2, glow(b1 * .999)], [3, glow(b2 * .999)], [4, glow(p(5, 'ده منهای شش', 1.4))], [3, glow(p(5, 'نه منهای پنج', 1.4))], [2, glow(p(5, 'دو منهای یک', 1.4))], [1, glow(p(5, 'هفت منهای چهار', 1.4))], [0, glow(p(5, 'یک دهگان', 1.4))]]);
      chipAt(ck, 360, 370, p(6, 'امتحان', .6)); pop(ckt, 560, 370, p(6, 'درست است', .5));
      chipAt(cm, 380, 420, p(7, 'فقط چهل', .6)); chipAt(cml, 380, 462, p(7, 'تقریب به ما', .6));
      bAt(bs, 560, 370, t, x, 6, W(6, 'درست است'));
      thk(x, sh, 690, 300);
    };
  };

  /* ───────── تمرین ۸: چند برابر ۰٫۴۲۷؟ (ممیز با هر ×۱۰ یک خانه می‌پرد) ───────── */
  A.times = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['427 ، 4270 ، 4.27 ، 42.7', 0, W(0, 'چهارصد و بیست و هفت،'), null, null, true], ['چند برابر 0.427؟', 0, W(0, 'چند برابر'), null, null, false]], gap: 290, cs: 21 }), L = Q.layer;
    var sl = K.slider(sv, L, '04270', { size: 62 }); op(sl.g, 0);
    var mul = eqc(sv, L, '× 1', PNK, 24), rule = pc(sv, L, 'ضرب در ۱۰: ممیز یک خانه به راست', BLUE, '#fff', 17);
    var pvH = ['یکان', 'دهم', 'صدم', 'هزارم'].map(function (s) { return pc(sv, L, s, '#b08900', '#fff3bf', 11); });
    var R = ['0.427 × 10 = 4.27', '0.427 × 100 = 42.7', '0.427 × 1000 = 427', '0.427 × 10000 = 4270'].map(function (s) { return eqc(sv, L, s, GRN, 19); }), RX = [230, 530, 230, 530], RY = [330, 330, 380, 380];
    var zero = pc(sv, L, 'یک صفر هم آمد', ORA, '#fff', 14);
    var fr = fracE(L, '', '427', '1000', INK, 22), fx = nl(L, '× 1000 = 427', GRN, 24), ftk = tick(L, .6), thk = think(sv, L), bs = K.burst(L, 18);
    var MS = ['× 1', '× 10', '× 100', '× 1000', '× 10000'];
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x);
      var st = [p(2, 'ضرب در ده:', 1.2), p(3, 'ضرب در ده:', 1.2), p(4, 'ضرب در ده:', 1.2), p(5, 0, 1.4)];
      op(sl.g, sh); at(sl.g, 380, 200); sl.set(1 + st[0] + st[1] + st[2] + st[3], p(1, 'هر رقم', .3) > 0);
      var n = Math.round(st[0]) + Math.round(st[1]) + Math.round(st[2]) + Math.round(st[3]); if (mul.__n !== n) { mul.__n = n; mul.set(MS[n]); }
      chipAt(mul, 380, 120, p(2, 0, .5));
      chipAt(rule, 380, 280, p(1, 'یک قاعدهٔ مهم', .6) * (1 - p(2, 0, .5)));
      /* سرستون‌های ارزش مکانی زیر رقم‌ها در قاعده */
      var cw = 62 * .64; pvH.forEach(function (e, k) { chipAt(e, 380 - 2.5 * cw + cw * (k + .5) + (k ? 62 * .55 / 2 : -62 * .55 / 2), 252, p(1, 'هر رقم', .5, k * .02) * (1 - p(2, 0, .5))); });
      var NR = [[2, 'ده برابر'], [3, 'صد برابر'], [4, 'هزار برابر'], [5, 'ده هزار برابر']];
      R.forEach(function (e, k) { chipAt(e, RX[k], RY[k], p(NR[k][0], NR[k][1], .6)); });
      chipAt(zero, 620, 150, p(5, 'یک صفر', .6) * (1 - p(6, 0, .5)));
      put(fr, 260, 440, p(6, 'تقسیم بر هزار', .5), 1); put(fx, 400, 440, p(6, 'در هزار ضرب', .5), 1); pop(ftk, 520, 440, p(6, 'درست است', .5));
      bAt(bs, 520, 440, t, x, 6, W(6, 'درست است'));
      thk(x, sh, 690, 300);
    };
  };

  /* ═════════ کارت‌های رقم: دسته بالای صحنه، کارت‌ها به خانه‌ها پرواز می‌کنند ═════════ */
  var DX = function (d) { return 212 + (d === '.' ? 10 : +d) * 47; }, DY = 98;
  function deckE(L) { return '0123456789.'.split('').map(function (d) { return cardE(L, d, 40); }); }
  /* builds: کارت‌هایی که از دسته برداشته شده‌اند کم‌رنگ می‌شوند */
  function deckSet(D, a, builds) {
    D.forEach(function (c) { var dim = 0; (builds || []).forEach(function (b) { b.C.forEach(function (q) { if (q.d === c.d) dim = Math.max(dim, q.u || 0); }); }); pop(c, DX(c.d), DY, a); if (a > 0) op(c, a * (1 - .65 * dim)); });
  }
  function buildE(L, str, sz) {
    sz = sz || 40; var n = str.length, sp = sz + 8, SL = [], C2;
    for (var i = 0; i < n; i++) SL.push(slotE(L, sz + 6));
    C2 = str.split('').map(function (d) { return cardE(L, d, sz); });
    return { C: C2, w: n * sp, set: function (a, x, y, fade) {
      fade = fade == null ? 1 : fade;
      SL.forEach(function (s, k) { var u = typeof a === 'number' ? a : a[0]; if (u <= 0 || fade <= 0) { op(s, 0); return; } at(s, x - (n - 1) * sp / 2 + k * sp, y); op(s, cl(u * 4) * fade); });
      C2.forEach(function (c, k) {
        var u = typeof a === 'number' ? cl(a * (n + 1) - k) : a[k]; c.u = u > 0 ? fade : 0;
        if (u <= 0 || fade <= 0) { op(c, 0); return; } var e = eio(u);
        at(c, lerp(DX(c.d), x - (n - 1) * sp / 2 + k * sp, e), lerp(DY, y, e) - Math.sin(e * Math.PI) * 40, 1 + .15 * Math.sin(e * Math.PI)); op(c, fade);
      });
    } };
  }
  function gapE(sv, L, s, col) { var l = ln(L, col, 5), c = eqc(sv, L, s, col, 16); return { set: function (a, xa, xb, y, lx, ly) { lnSet(l, a, xa, y, xb, y); chipAt(c, lx, ly, cl(a * 1.5 - .3)); } }; }

  /* ───────── معما: نزدیک‌ترین به یک ───────── */
  A.cards1 = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['نزدیک‌ترین به ۱ (ولی نه خود ۱)', 0, W(0, 'نزدیک‌ترین عدد')], ['از هر رقم یک کارت', 0, W(0, 'یک رقم نوشته')]], gap: 300, cs: 21 }), L = Q.layer;
    var D = deckE(L);
    var ax = axisN(L, { x0: 160, x1: 600, y: 350, n: 40, major: 10, half: 5, labs: function (k) { return k % 10 ? null : k === 20 ? '1' : (0.8 + k / 100).toFixed(1); }, size: 16 });
    var XA = function (v) { return 160 + (v - 0.8) * 1100; };
    var b10 = buildE(L, '1.0'), x10 = cross(L, .7), l10 = pc(sv, L, '۱٫۰ همان ۱ است؛ قبول نیست', RED, '#fff', 15);
    var b09 = buildE(L, '0.9'), b12 = buildE(L, '1.2'), n11 = pc(sv, L, '۱٫۱ دو کارت ۱ می‌خواهد', RED, '#fff', 14);
    var DT = [0.9, 1.2, 0.98, 1.02].map(function (v, k) { return dotE(L, [BLUE, ORA, BLUE, ORA][k], 8); });
    var g09 = gapE(sv, L, '0.1', BLUE), g12 = gapE(sv, L, '0.2', ORA), g98 = gapE(sv, L, '0.02', BLUE), g02 = gapE(sv, L, '0.02', ORA);
    var hA = halo(L, GOLD, 5), ansA = pc(sv, L, 'الف: ۰٫۹', GRN, '#ebfbee', 18);
    var b098 = buildE(L, '0.98'), b102 = buildE(L, '1.02'), n99 = pc(sv, L, '۰٫۹۹ دو کارت ۹ می‌خواهد', RED, '#fff', 14), n101 = pc(sv, L, '۱٫۰۱ دو کارت ۱ می‌خواهد', RED, '#fff', 14);
    var ansB = pc(sv, L, 'ب: ۰٫۹۸ یا ۱٫۰۲', GRN, '#ebfbee', 18), cmp = eqc(sv, L, '0.02 < 0.1', PNK, 22), cmpl = pc(sv, L, 'پ: عدد دومی نزدیک‌تر بود', PNK, '#fff', 16), thk = think(sv, L), bs = K.burst(L, 18);
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x);
      var oA = 1 - p(4, 0, .5), o2 = 1 - p(2, 0, .5);
      b10.set(p(1, 'یک و صفر دهم', 1.4), 380, 200, o2); pop(x10, 470, 200, p(1, 'قبول نیست', .5) * o2); chipAt(l10, 380, 252, p(1, 'قبول نیست', .6) * o2);
      b09.set(p(2, 'صفر و نه دهم', 1.4), 220, 200, oA); b12.set(p(2, 'یک و دو دهم', 1.4), 540, 200, oA);
      chipAt(n11, 540, 252, p(2, 'دو کارت یک', .6) * (1 - p(3, 0, .4)));
      deckSet(D, sh, [b10, b09, b12, b098, b102]);
      ax.set(sh, sh, sh);
      put(DT[0], XA(0.9), 350, p(2, 'صفر و نه دهم', .5) * oA, 1); g09.set(p(2, 'فاصله‌اش تا یک', 1) * oA, XA(0.9), XA(1), 322, (XA(0.9) + XA(1)) / 2, 296);
      put(DT[1], XA(1.2), 350, p(2, 'یک و دو دهم', .5) * oA, 1); g12.set(p(2, 'فاصله‌اش دو دهم', 1) * oA, XA(1), XA(1.2), 322, (XA(1) + XA(1.2)) / 2, 296);
      haloAt(hA, 220, 200, 150, 62, p(3, 'جواب الف', .5) * oA); chipAt(ansA, 220, 252, p(3, 'جواب الف', .6) * oA);
      /* ب */
      var oB = 1 - p(6, 0, .4);
      b098.set(p(4, 'صفر و نود و هشت', 1.6), 190, 200); chipAt(n99, 190, 252, p(4, 'دو کارت نه', .6) * (1 - p(4, 'صفر و نود و هشت', .4)));
      put(DT[2], XA(0.98), 350, p(4, 'صفر و نود و هشت', .5), 1); g98.set(p(4, 'فاصله دو صدم', 1), XA(0.98), XA(1), 322, XA(0.98) - 40, 296);
      b102.set(p(5, 'یک و دو صدم', 1.6), 570, 200); chipAt(n101, 570, 252, p(5, 'دو کارت یک', .6) * (1 - p(5, 'یک و دو صدم', .4)));
      put(DT[3], XA(1.02), 350, p(5, 'یک و دو صدم', .5), 1); g02.set(p(5, 'باز هم دو صدم', 1), XA(1), XA(1.02), 322, XA(1.02) + 40, 296);
      chipAt(ansB, 380, 252, p(6, 'دو جواب', .6)); void oB;
      chipAt(cmp, 280, 430, p(7, 'از یک دهم کمتر', .6)); chipAt(cmpl, 500, 430, p(7, 'دومی', .6));
      bAt(bs, 380, 252, t, x, 6, W(6, 'دو جواب'));
      thk(x, sh, 690, 300);
    };
  };

  /* ───────── معما: نزدیک‌ترین به ۵۰ ───────── */
  A.cards2 = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['چهار کارت ، ممیز وسط', 0, W(0, 'چهار کارت')], ['نزدیک‌ترین به ۵۰', 0, W(0, 'پنجاه')]], gap: 260 }), L = Q.layer;
    var D = deckE(L);
    var ax = axisN(L, { x0: 160, x1: 600, y: 340, n: 40, major: 10, half: 5, labs: function (k) { return k % 10 ? null : k === 20 ? '50' : (49.8 + k / 100).toFixed(1); }, size: 16 });
    var XA = function (v) { return 160 + (v - 49.8) * 1100; };
    var bad = eqc(sv, L, '50.00', '#868e96', 26), bx = cross(L, .7), bl = pc(sv, L, 'دو کارت صفر نداریم؛ خودش هم ۵۰ است', RED, '#fff', 15);
    var bL = buildE(L, '49.87'), bR = buildE(L, '50.12'), u9 = pc(sv, L, '۹ را قبلاً برداشته‌ایم', '#868e96', '#fff', 13), u0 = pc(sv, L, '۰ را قبلاً برداشته‌ایم', '#868e96', '#fff', 13);
    var dL = dotE(L, BLUE, 8), dR = dotE(L, ORA, 8), gL = gapE(sv, L, '0.13', BLUE), gR = gapE(sv, L, '0.12', ORA);
    var sL = eqc(sv, L, '50 − 49.87 = 0.13', BLUE, 19), sR = eqc(sv, L, '50.12 − 50 = 0.12', ORA, 19), cmp = eqc(sv, L, '0.12 < 0.13', PNK, 22), hR = halo(L, GOLD, 5), ans = pc(sv, L, 'ت: ۵۰٫۱۲', GRN, '#ebfbee', 18), thk = think(sv, L), bs = K.burst(L, 18);
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x);
      var o2 = 1 - p(2, 0, .5);
      chipAt(bad, 380, 200, p(1, 'پنجاه و صفر صفر', .6) * o2); pop(bx, 460, 200, p(1, 'نمی‌شود', .5) * o2); chipAt(bl, 380, 252, p(1, 'دو کارت صفر', .6) * o2);
      var a49 = p(2, 'با چهل و نه', 1.2), a87 = p(2, 'هشت و هفت', 1.2);
      bL.set([a49, cl(a49 * 1.4 - .2), cl(a49 * 1.4 - .4), a87, cl(a87 * 1.4 - .3)], 215, 200);
      chipAt(u9, 215, 252, p(2, 'نه را قبلاً', .6) * (1 - p(3, 0, .4)));
      var a50 = p(4, 'پنجاه و بعد', 1.2), a12 = p(4, 'یک و دو', 1.2);
      bR.set([a50, cl(a50 * 1.4 - .2), cl(a50 * 1.4 - .4), a12, cl(a12 * 1.4 - .3)], 545, 200);
      chipAt(u0, 545, 252, p(4, 'صفر را برداشته', .6) * (1 - p(5, 0, .4)));
      deckSet(D, sh, p(4, 0, .3) > 0 ? [bR] : [bL]);
      ax.set(p(2, 0, .8), p(2, 0, 1.2), p(2, 0, 1.2));
      put(dL, XA(49.87), 340, p(2, 'چهل و نه و هشتاد', .5), 1); gL.set(p(3, 'سیزده صدم', 1), XA(49.87), XA(50), 312, (XA(49.87) + XA(50)) / 2 - 10, 286); chipAt(sL, 215, 410, p(3, 'سیزده صدم', .6));
      put(dR, XA(50.12), 340, p(4, 'پنجاه و دوازده', .5), 1); gR.set(p(5, 'دوازده صدم', 1), XA(50), XA(50.12), 312, (XA(50) + XA(50.12)) / 2 + 10, 286); chipAt(sR, 545, 410, p(5, 'دوازده صدم', .6));
      chipAt(cmp, 380, 458, p(6, 'کمتر است', .6)); haloAt(hR, 545, 200, 250, 62, p(6, 'نزدیک‌ترین عدد', .5)); chipAt(ans, 545, 252, p(6, 'نزدیک‌ترین عدد', .6));
      bAt(bs, 545, 252, t, x, 6, W(6, 'نزدیک‌ترین عدد'));
      thk(x, sh, 690, 300);
    };
  };

  /* ───────── معما: کوچک‌ترین و بزرگ‌ترین، و ۰٫۱۲۳ ───────── */
  A.cards3 = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['سه کارت و ممیز', 0, W(0, 'با سه کارت')], ['۰٫۱۲۳ با کارت‌ها', 0, W(0, 'ج:')]], gap: 240 }), L = Q.layer;
    var D = deckE(L);
    var bS = buildE(L, '0.12'), bB = buildE(L, '98.7'), lS = pc(sv, L, 'کوچک‌ترین', BLUE, '#e7f5ff', 15), lB = pc(sv, L, 'بزرگ‌ترین', ORA, '#fff4e6', 15), gt = eqc(sv, L, '98.7 > 9.87', ORA, 19);
    var CS = colSub(sv, L, { x: 150, y: 285, cw: 60, hh: 26, rh: 38, cols: ['دهگان', 'یکان', 'دهم', 'صدم'], dot: 1, rows: ['98.70', '0.12'], res: '98.58', fs: 24, hs: 13, rcol: [ORA, BLUE], bs: 14, bx: 11 }), tk1 = tokE(sv, L);
    var df = eqc(sv, L, '98.70 − 0.12 = 98.58', GRN, 19), ck = eqc(sv, L, '98.58 + 0.12 = 98.70', GRN, 19), ckt = tick(L, .55);
    var bJ = buildE(L, '0.123'), tb = pvt(sv, L, { x: 230, y: 250, cw: 75, hh: 28, rh: 42, rows: 1, cols: ['یکان', 'دهم', 'صدم', 'هزارم'], dot: 0, hs: 14 });
    var TD = ['0', '1', '2', '3'].map(function (d) { return nl(L, d, PUR, 26); }), hz = halo(L, ORA, 4), fj = eqc(sv, L, '123/1000 = 0.123', PUR, 21), wj = pc(sv, L, 'صد و بیست و سه هزارم', GRN, '#ebfbee', 22), thk = think(sv, L), bs = K.burst(L, 18);
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x), o5 = 1 - p(5, 0, .5);
      var a0 = p(1, 'صفر.', .9), a12 = p(1, 'یک و دو', 1.2);
      bS.set([a0, cl(a0 * 1.3 - .3), a12, cl(a12 * 1.4 - .3)], 220, 190, o5); chipAt(lS, 220, 240, p(1, 'صفر و دوازده', .6) * o5);
      var a98 = p(2, 'نه و هشت', 1.2), a7 = p(2, 'بعد هفت', .9);
      bB.set([a98, cl(a98 * 1.4 - .3), a7, cl(a7 * 1.3 - .3)], 540, 190, o5); chipAt(lB, 540, 240, p(2, 'نود و هشت و هفت دهم', .6) * o5);
      chipAt(gt, 540, 285, p(2, 'خیلی بزرگ‌تر', .6) * (1 - p(3, 0, .4)));
      deckSet(D, sh, p(5, 0, .3) > 0 ? [bJ] : p(2, 0, .3) > 0 ? [bB] : [bS]);
      /* اختلاف */
      var a3 = p(3, 0, .8) * o5;
      CS.set(a3, a3, [p(3, 'نود و هشت و هفت دهم', 1) * o5, p(3, 'دوازده صدم را', 1) * o5], [p(3, 'هفتاد صدم', .8) * o5, 0], p(3, 'دوازده صدم را', .6) * o5);
      var br = p(3, 'کم می‌کنیم', .8) * o5; CS.bor(2, br, '6', 0); CS.bor(3, p(3, 'کم می‌کنیم', .8, .03) * o5, '10', 0); tokFly(tk1, CS, 2, 3, p(3, 'کم می‌کنیم', 1.1, .01));
      [3, 2, 1, 0].forEach(function (c, k) { CS.out(c, p(3, 'کم می‌کنیم', .6, .08 + k * .05) * o5); });
      chipAt(df, 560, 340, p(3, 'نود و هشت و پنجاه', .6) * o5); chipAt(ck, 560, 395, p(4, 'به اضافهٔ', .6) * o5); pop(ckt, 690, 395, p(4, 'درست است', .5) * o5);
      /* ج */
      var a5 = p(5, 0, .8); tb.set(a5, a5);
      ['0', '1', '2', '3'].forEach(function (d, k) { put(TD[k], tb.X(k), tb.Y(0), k ? p(5, 'سه رقم بعد', .6, (k - 1) * .03) : p(5, 'قسمت صحیح ندارد', .6), 1); });
      haloAt(hz, tb.X(3), 250 + 37, 72, 80, glow(p(5, 'ستون هزارم', 2)));
      bJ.set([p(5, 'صفر، ممیز', .8), p(5, 'ممیز، یک', .8), p(5, 'یک، دو', .8), p(5, 'دو، سه', .8), p(5, 'دو، سه', .8, .04)], 380, 180);
      chipAt(fj, 380, 380, p(5, 'یعنی سه رقم', .6)); chipAt(wj, 380, 440, p(6, 'به حروف', .6));
      bAt(bs, 380, 440, t, x, 6, W(6, 'به حروف'));
      thk(x, sh, 690, 300);
    };
  };

  /* ───────── جمع‌بندی ───────── */
  A.summary = function (sv, cx) {
    var W = Wm(cx), bd = K.board(sv);
    function rowC(col, bg) { return K.card(sv, sv, 660, 104, { fill: bg, stroke: col }); }
    var r1 = rowC(BLUE, '#e7f5ff'), r2 = rowC(ORA, '#fff4e6'), r3 = rowC(PUR, '#f3f0ff');
    T(r1, 160, -26, 'صفر آخر: مقدار همان', { size: 22, w: 900, fill: BLUE }); T(r1, 160, 14, 'ولی جای ممیز خیلی مهم است', { size: 18, w: 900, fill: INK });
    T(r2, 160, -26, 'جمع و تفریق: ممیزها زیر هم', { size: 20, w: 900, fill: ORA }); T(r2, 160, 14, 'ضرب: بی‌ممیز، بعد شمردن رقم‌ها', { size: 17, w: 900, fill: INK });
    T(r3, 160, -26, 'اول تقریب', { size: 22, w: 900, fill: PUR }); T(r3, 160, 14, 'آخر امتحان', { size: 19, w: 900, fill: INK });
    var e1 = eqc(sv, r1, '0.6 = 0.60 = 0.600', BLUE, 17), e2 = eqc(sv, r1, '0.6 ≠ 0.06', RED, 17);
    var G = cgrid(r2, -200, -18, ['2.50', '0.38'], 18, 32, [BLUE, ORA]), dl = ln(r2, RED, 3, '4 3'), e3 = eqc(sv, r2, '0.3 × 0.9 = 0.27', PNK, 16);
    var e4 = eqc(sv, r3, '4.156 ≈ 4.2', PUR, 17), e5 = eqc(sv, r3, '13.144 + 4.156 = 17.3', GRN, 16), tk = tick(r3, .5);
    var bye = K.card(sv, sv, 520, 110, { fill: '#fff9db', stroke: '#fab005' });
    T(bye, 0, -18, 'خسته نباشی!', { size: 30, w: 900, raw: true }); T(bye, 0, 26, 'آموزگارت، مهدی شریفیان', { size: 22, fill: C.green, w: 900, raw: true });
    var bs = K.burst(sv, 22), hd = g(sv); K.rr(hd, -170, -40, 340, 80, 40, C.teal); T(hd, 0, 2, 'مرور فصل ۵', { size: 36, fill: '#fff', w: 900 });
    return function (t, P, x) {
      var p = PPf(P, W); bd.set(x.clk); pop(hd, 380, 260, P(0, .05, .7) * (1 - p(1, 0, .5)));
      var oB = 1 - p(4, 0, .6);
      pop(r1, 380, 130, p(1, 0, .6) * oB); pop(r2, 380, 260, p(2, 0, .6) * oB); pop(r3, 380, 390, p(3, 0, .6) * oB);
      chipAt(e1, -170, -18, p(1, 'صفر آخر', .6)); chipAt(e2, -170, 24, p(1, 'جای ممیز', .6));
      var a2 = p(2, 'ممیزها زیر هم', .8); G.set([a2, a2]); lnSet(dl, p(2, 'ممیزها زیر هم', .6, .03), -200 - 2.5 * 18, -40, -200 - 2.5 * 18, 30);
      chipAt(e3, -60, 0, p(2, 'بدون ممیز', .6));
      chipAt(e4, -220, -18, p(3, 'تقریب بزن', .6)); chipAt(e5, -140, 24, p(3, 'امتحان کن', .6)); pop(tk, 0, 24, p(3, 'امتحان کن', .5, .03));
      pop(bye, 380, 280, p(4, 0, .7));
      bs.set(380, 280, x.cues[4] == null ? 0 : cl((t - x.cues[4] - .2) / 1.6));
    };
  };

  /* ═════════ روند حل: نقشهٔ قدم‌ها ═════════ */
  var EX = {
    zeros: { st: [['۶ دهم', 1, 'شش دهم'], ['۶۰ صدم', 2, 'شصت صدم'], ['۶۰۰ هزارم', 3, 'ششصد هزارم'], ['با متر', 4, 'با متر'], ['صفر آخر', 5, 'عوض نمی‌کند'], ['صفر وسط', 6, 'صفر وسط']] },
    addsub: { st: [['حدس', 1, 'اول حدس'], ['اشتباه رایج', 2, 'اشتباه رایج'], ['ممیزها زیر هم', 3, 'ممیزها را زیر هم'], ['صفر', 4, 'با صفر پر'], ['از کوچک‌ترین', 5, 'کوچک‌ترین ستون'], ['یکی و قرض', 6, 'یکی می‌بریم'], ['امتحان', 7, 'آخر امتحان']] },
    mult: { st: [['بی‌ممیز', 1, 'ممیزها را فعلاً'], ['شمردن', 2, 'رقم‌های اعشاری'], ['ممیز', 3, 'ممیز را می‌گذاریم'], ['چرا؟', 4, 'چرا'], ['مثال دوم', 5, 'یک مثال دیگر'], ['جواب کوچک‌تر', 6, 'کوچک‌تر می‌شود']] },
    common: { st: [['دما', 1, 'دمای اتاق'], ['گونی', 2, 'گونی برنج'], ['برابر نیستند', 3, 'برابر نیستند'], ['خمس', 4, 'خمس'], ['قد', 5, 'قد عمو'], ['خلاصه', 6, 'خلاصه']] },
    num3159: { st: [['جدول', 1, 'جدول ارزش'], ['به حروف', 2, 'می‌خوانیم'], ['بین ۳ و ۴', 3, 'پس بین'], ['نزدیک‌تر', 4, 'نزدیک‌تر'], ['گسترده', 5, 'گسترده'], ['امتحان', 6, 'امتحان']] },
    zoom: { st: [['۴ تا ۵', 1, 'بین چهار و پنج'], ['یک‌چهارم', 2, 'یک‌چهارم است'], ['ذره‌بین ۱', 3, 'با ذره‌بین'], ['۴٫۲ تا ۴٫۳', 4, 'بین چهار و دو دهم'], ['ذره‌بین ۲', 5, 'باز هم ذره‌بین'], ['۴٫۲۵ تا ۴٫۲۶', 6, 'پس بین'], ['یک رقم بیشتر', 7, 'یک رقم بیشتر']] },
    expand: { st: [['۵ یکان', 1, 'پنج یکان'], ['دهم تا هزارم', 2, 'شش دهم'], ['۵٫۶۳۹', 3, 'پنج و ششصد'], ['جدول خط ۲', 4, 'در جدول'], ['دهگان و یکان', 5, 'دو ضرب در ده'], ['دهم صفر', 6, 'رقم دهم صفر'], ['صدم و هزارم', 7, 'چهار ضرب'], ['امتحان', 8, 'امتحان']] },
    line29: { st: [['هر قسمت ۰٫۰۱', 1, 'پس هر قسمت'], ['۳ تا ۳٫۱', 2, 'از سه تا'], ['۲٫۹۵', 3, 'دو و نود و پنج'], ['۲٫۹۹', 4, 'دو و نود و نه'], ['۳٫۰۳', 5, 'سه و سه صدم'], ['۳٫۰۸', 6, 'سه و هشت صدم']] },
    order: { st: [['سه ششم', 1, 'سه ششم همان'], ['سه و سه پنجم', 2, 'سه و سه پنجم'], ['بقیه', 3, 'بقیه'], ['قسمت صحیح', 4, 'قسمت صحیح'], ['رقم دهم', 5, 'رقم دهم'], ['۳٫۶۰ و ۳٫۶۱', 6, 'شصت صدم'], ['ترتیب', 7, 'پس ترتیب']] },
    est1: { st: [['قاعدهٔ تقریب', 1, 'رقم صدم'], ['تقریب ۳٫۰۲۵', 2, 'پس می‌شود سه'], ['۱۴٫۴', 3, 'حاصل تقریبی'], ['بی‌ممیز', 4, 'کنار می‌گذاریم'], ['۱۴۵۲۰۰', 5, 'جمعشان'], ['۴ رقم اعشاری', 6, 'روی هم چهار'], ['مقایسه', 7, 'مقایسه']] },
    est2: { st: [['۵٫۳', 1, 'پنج و سه دهم'], ['۴٫۰', 2, 'پس می‌شود چهار'], ['تقریبی ۲۲٫۵', 3, 'حاصل تقریبی'], ['زیر هم', 4, 'زیر هم'], ['هزارم تا دهم', 5, 'هزارم‌ها'], ['یکان و دهگان', 6, 'یکان‌ها'], ['مقایسه', 7, 'مقایسه']] },
    est3: { st: [['۴٫۲', 1, 'پس می‌شود'], ['تقریبی ۱۳٫۱', 2, 'حاصل تقریبی'], ['زیر هم', 3, 'ممیزها زیر هم'], ['قرض زنجیره‌ای', 4, 'از دهم قرض'], ['تفریق', 5, 'ده منهای شش'], ['امتحان', 6, 'امتحان'], ['مقایسه', 7, 'مقایسه']] },
    times: { st: [['قاعده', 1, 'یک قاعدهٔ مهم'], ['۱۰ برابر', 2, 'ده برابر'], ['۱۰۰ برابر', 3, 'صد برابر'], ['۱۰۰۰ برابر', 4, 'هزار برابر'], ['۱۰۰۰۰ برابر', 5, 'ده هزار برابر'], ['امتحان', 6, 'امتحان']] },
    cards1: { st: [['۱٫۰ نه', 1, 'قبول نیست'], ['۰٫۹ و ۱٫۲', 2, 'از زیر یک'], ['الف: ۰٫۹', 3, 'جواب الف'], ['۰٫۹۸', 4, 'صفر و نود و هشت'], ['۱٫۰۲', 5, 'یک و دو صدم'], ['ب: دو جواب', 6, 'دو جواب'], ['پ: دومی', 7, 'دومی']] },
    cards2: { st: [['۵۰٫۰۰ نه', 1, 'نمی‌شود'], ['۴۹٫۸۷', 2, 'چهل و نه و هشتاد'], ['فاصلهٔ ۰٫۱۳', 3, 'سیزده صدم'], ['۵۰٫۱۲', 4, 'پنجاه و دوازده'], ['فاصلهٔ ۰٫۱۲', 5, 'دوازده صدم'], ['ت: ۵۰٫۱۲', 6, 'نزدیک‌ترین']] },
    cards3: { st: [['کوچک‌ترین', 1, 'صفر و دوازده'], ['بزرگ‌ترین', 2, 'نود و هشت و هفت دهم'], ['اختلاف', 3, 'اختلاف'], ['امتحان', 4, 'امتحان'], ['ج: ۰٫۱۲۳', 5, 'صفر، ممیز'], ['به حروف', 6, 'به حروف']] }
  };
  TB.solve(A, EX);
  return A;
});
