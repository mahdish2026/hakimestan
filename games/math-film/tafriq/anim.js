/*!
 * math-film/tafriq/anim.js — پویانمایی صحنه‌های فیلم «تفریق عددهای اعشاری» (صفحه‌های ۱۴۳ تا ۱۴۶ ریاضی پنجم)
 * قاعدهٔ تازه: بدون عکس تازه؛ هر صحنه اول تصویر پرسش کتاب (artBook) و بعد پویانمایی هم‌گام با گفتار.
 * هیچ چیز یکهو نه: جهش‌های رو به عقب روی محور شمرده می‌شوند؛ هزارم‌ها مهره‌های شمردنی‌اند و برداشته می‌شوند؛
 * قرض گرفتن با خط زدن رقم، نوشتن رقم کوچک تازه و «۱۰+» که از ستون کناری پرواز می‌کند؛ حدس پیش از تفریق و امتحان با جمع.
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

  /* ───────── جمع مرحله‌به‌مرحله: چند جدول کوچک، حاصل هر مرحله به ردیف بالای مرحلهٔ بعد پرواز می‌کند ───────── */
  function stages(sv, L, cfg) {
    return cfg.st.map(function (s, k) {
      var A2 = colAdd(sv, L, { x: cfg.xs[k], y: cfg.ys[k], cw: cfg.cw, hh: cfg.hh || 28, rh: cfg.rh || 38, cols: cfg.cols, dot: cfg.dot, rows: s.rows, res: s.res, fs: cfg.fs || 24, hs: cfg.hs || 13, op: cfg.op });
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
    if (aPiece > 0 && aPiece < 1) { op(S1.pc, 1); flyTo(S1.pc, from[0], from[1], S1.cx, S1.A.Y(1), aPiece, 50); } else op(S1.pc, 0);
  }
  function coverE(sv, L, s, col, x, y, dec) {
    /* عدد که قسمت اعشاری‌اش زیر یک کاغذ خاکستری پوشانده می‌شود: set(a, aCover) */
    var c = g(L), e = nl(c, s, col, 26), w = s.length * 15.6, dw = dec * 15.6 + 4;
    op(e, 1); at(e, 0, 0);
    var cv = K.rr(c, w / 2 - dw, -18, dw + 6, 36, 6, '#dee2e6', '#adb5bd', 1.5); op(cv, 0);
    op(c, 0);
    return { set: function (a, aC) { pop(c, x, y, a); op(cv, aC); cv.setAttribute('transform', 'translate(' + f1((1 - eio(aC)) * 40) + ' 0)'); } };
  }
  function bigCol(sv, L, rows, res, rcol) { return colAdd(sv, L, { x: 225, y: 118, cw: 70, hh: 32, rh: 44, cols: ['دهگان', 'یکان', 'دهم', 'صدم', 'هزارم'], dot: 1, rows: rows, res: res, fs: 28, rcol: rcol || [BLUE, ORA, PUR], hs: 15 }); }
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

  /* ═════════ ابزارهای تازهٔ فیلم تفریق ═════════ */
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
  /* ───── مهره‌های شمردنی (هر مهره = یک هزارم): صفحه‌های صدتایی، میله‌های ده‌تایی، مهرهٔ تکی ─────
     set({a, F, R, U, bF, bR, rmF:[k,a], rmR:[k,a], rmU:[k,a]}) ؛ bF: یک صفحه به ده میله می‌شکند ، bR: یک میله به ده مهره */
  function beads(L, o) {
    var c = g(L), FL = [], RD = [], UN = [], x0 = o.x, y0 = o.y;
    for (var i = 0; i < 9; i++) {
      var f = g(c); K.rr(f, -20, -20, 40, 40, 4, LYEL, '#e8a400', 2);
      for (var j = 1; j < 5; j++) { S(f, 'line', { x1: -20 + j * 8, x2: -20 + j * 8, y1: -20, y2: 20, stroke: '#e8a400', 'stroke-width': .8 }); S(f, 'line', { y1: -20 + j * 8, y2: -20 + j * 8, x1: -20, x2: 20, stroke: '#e8a400', 'stroke-width': .8 }); }
      op(f, 0); FL.push(f);
    }
    for (var r = 0; r < 24; r++) { var rd = g(c); K.rr(rd, -4, -20, 8, 40, 3, LBLU, BLUE, 1.6); for (var k2 = 1; k2 < 5; k2++) S(rd, 'line', { x1: -4, x2: 4, y1: -20 + k2 * 8, y2: -20 + k2 * 8, stroke: BLUE, 'stroke-width': .7 }); op(rd, 0); RD.push(rd); }
    for (var u = 0; u < 24; u++) { var un = S(c, 'circle', { r: 5.5, fill: LPNK, stroke: PNK, 'stroke-width': 1.6 }); op(un, 0); UN.push(un); }
    var lb = [nr(c, 'صدتایی', '#b08900', 14), nr(c, 'ده‌تایی', BLUE, 14), nr(c, 'تکی', PNK, 14)];
    function fx(i) { return x0 + i * 46; } function rx(i) { return x0 - 16 + i * 12; } function ux(i) { return x0 - 16 + i * 14; }
    var YF = y0, YR = y0 + 60, YU = y0 + 112;
    function rm(el, k, n, rmv) {   /* k‌امین از n تا: اگر جزو rmv[0] تای آخر باشد سرخ می‌شود و بالا می‌رود */
      if (!rmv || rmv[1] <= 0 || k < n - rmv[0]) return [0, 1];
      var a = cl(rmv[1]); return [-40 * eio(cl(a * 1.4 - .4)), 1 - cl(a * 1.4 - .4)];
    }
    function tint(el, red, isCircle) { if (el.__red === red) return; el.__red = red; var t0 = isCircle ? el : el.firstChild; t0.setAttribute('fill', red ? '#ffa8a8' : isCircle ? LPNK : (el.__r ? LBLU : LYEL)); t0.setAttribute('stroke', red ? RED : isCircle ? PNK : (el.__r ? BLUE : '#e8a400')); }
    RD.forEach(function (e) { e.__r = 1; });
    return { g: c, YF: YF, YR: YR, YU: YU, fx: fx, rx: rx, ux: ux,
      set: function (s) {
        var a = s.a || 0; op(c, a > 0 ? 1 : 0); if (a <= 0) return;
        var bF = s.bF || 0, bR = s.bR || 0, F = s.F, R = s.R, U = s.U;
        lb.forEach(function (l, k) { put(l, x0 - 60, [YF, YR, YU][k], a, 1); });
        /* صفحه‌ها */
        FL.forEach(function (e, i) {
          if (i >= F) { op(e, 0); return; }
          var nF = F - (bF >= 1 ? 1 : 0), brk = (i === F - 1 && bF > 0) ? bF : 0;
          if (bF >= 1 && i === F - 1) { op(e, 0); return; }
          var red = s.rmF && s.rmF[1] > 0 && i >= nF - s.rmF[0], m = rm(e, i, nF, s.rmF);
          tint(e, red, false);
          at(e, lerp(fx(i), rx(R + 5), eio(brk)), lerp(YF, YR, eio(brk)) + m[0], 1 - .3 * brk); op(e, cl(a * 2 - i * .15) * m[1] * (1 - cl(brk * 1.6 - .6)));
        });
        /* میله‌ها: R میلهٔ اول (منهای میله‌ای که به مهره شکست) + ده میلهٔ تازه از شکستن صفحه */
        var IR = [];
        for (var i = 0; i < R; i++) { if (bR >= 1 && i === R - 1) continue; IR.push({ e: RD[i], fresh: 0, brk: i === R - 1 && bR > 0 ? bR : 0 }); }
        if (bF > 0) for (var k = 0; k < 10; k++) IR.push({ e: RD[R + k], fresh: 1, brk: 0 });
        RD.forEach(function (e) { op(e, 0); });
        var nR2 = IR.filter(function (q) { return !q.brk; }).length;
        IR.forEach(function (q, j) {
          var e = q.e, aa = q.fresh ? cl(bF * 1.6 - .6) : cl(a * 2 - j * .08), red = !q.brk && s.rmR && s.rmR[1] > 0 && j >= nR2 - s.rmR[0], m = q.brk ? [0, 1] : rm(e, j, nR2, s.rmR);
          tint(e, red, false);
          var xs = q.fresh ? lerp(rx(R + 5), rx(j), eio(aa)) : rx(j);
          at(e, lerp(xs, ux(U + 5), eio(q.brk)), lerp(YR, YU, eio(q.brk)) + m[0], 1 - .4 * q.brk); op(e, aa * m[1] * (1 - cl(q.brk * 1.6 - .6)));
        });
        var nU = U + (bR > 0 ? 10 : 0);
        UN.forEach(function (e, i) {
          if (i >= nU) { op(e, 0); return; }
          var fresh = i >= U && bR > 0, aa = fresh ? cl(bR * 1.6 - .6) : cl(a * 2 - i * .05);
          var red = s.rmU && s.rmU[1] > 0 && i >= nU - s.rmU[0], m = rm(e, i, nU, s.rmU);
          tint(e, red, true);
          var xs = fresh ? lerp(ux(U + 5), ux(i), eio(aa)) : ux(i);
          e.setAttribute('cx', f1(xs)); e.setAttribute('cy', f1(YU + m[0])); op(e, aa * m[1]);
        });
      } };
  }
  /* ماشین منها */
  function machE(sv, p, lbl) { var c = g(p); K.rr(c, -30, -30, 60, 60, 10, '#fff4e6', ORA, 3); var gr = S(c, 'path', { d: 'M0 -11 L4 -4 L11 -4 L6 2 L8 10 L0 6 L-8 10 L-6 2 L-11 -4 L-4 -4 Z', fill: LORA, stroke: ORA, 'stroke-width': 1.5 }); T(c, 0, 20, lbl || '−1.9', { size: 14, w: 900, fill: ORA, ltr: true }); at(gr, 0, -7); c.gear = gr; op(c, 0); return c; }
  /* نوار ده‌قسمتی با رنگ جداگانهٔ هر قسمت: set(a, aDiv, cols[] یا null) */
  function seg10(p, x, y, w, h) {
    var c = g(p), pw = w / 10, R = [], D = [];
    K.rr(c, x, y - h / 2, w, h, 6, '#fff', INK, 2.5);
    for (var i = 0; i < 10; i++) R.push(S(c, 'rect', { x: f1(x + i * pw + 1.5), y: f1(y - h / 2 + 1.5), width: f1(pw - 3), height: h - 3, rx: 3, fill: '#fff' }));
    for (var j = 1; j < 10; j++) D.push(S(c, 'line', { x1: f1(x + j * pw), x2: f1(x + j * pw), y1: y - h / 2, y2: y + h / 2, stroke: '#495057', 'stroke-width': 1.6 }));
    op(c, 0);
    return { g: c, X: function (k) { return x + k * pw; }, pw: pw,
      set: function (a, aDiv, fills) { if (a <= 0) { op(c, 0); return; } op(c, cl(a * 2)); D.forEach(function (d, i) { op(d, cl(aDiv * 9 - i + .5)); });
        R.forEach(function (r, i) { var f = fills ? fills[i] : null; if (f) { fillc(r, f[0]); op(r, cl(f[1])); } else op(r, 0); }); } };
  }
  /* شناگر کوچک در خط مسابقه */
  function swimmer(p, col) { var c = g(p); S(c, 'ellipse', { rx: 18, ry: 7, fill: col, opacity: .35 }); S(c, 'circle', { cx: 12, cy: -3, r: 8, fill: '#ffd8a8', stroke: '#7f5539', 'stroke-width': 1.5 }); K.rr(c, 3, -12, 18, 7, 3, col); var arm = S(c, 'path', { d: 'M0 0 Q-10 -16 -20 -4', fill: 'none', stroke: '#ffd8a8', 'stroke-width': 4, 'stroke-linecap': 'round' }); c.arm = arm; op(c, 0); return c; }
  /* چراغ ستون: از چند [ستون, شدت] پررنگ‌ترین روشن می‌شود */
  function hlMax(CA, arr) { var b = null; arr.forEach(function (q) { if (q[1] > 0 && (!b || q[1] > b[1])) b = q; }); CA.hl(b ? b[0] : 0, b ? b[1] : 0); }

  /* خانه و مدرسه (آیکون ساده) */
  function houseI(p) { var c = g(p); S(c, 'path', { d: 'M-22 0 L0 -20 L22 0 Z', fill: '#e8590c', stroke: '#a33d05', 'stroke-width': 2 }); K.rr(c, -17, 0, 34, 24, 2, '#fff4e6', '#a33d05', 2); K.rr(c, -5, 9, 10, 15, 2, '#a47148'); op(c, 0); return c; }
  function schoolI(p) { var c = g(p); K.rr(c, -26, -16, 52, 40, 3, '#e7f5ff', BLUE, 2); S(c, 'path', { d: 'M-30 -16 L0 -32 L30 -16 Z', fill: BLUE }); S(c, 'line', { x1: 0, y1: -32, x2: 0, y2: -50, stroke: INK, 'stroke-width': 2 }); S(c, 'path', { d: 'M0 -50 L14 -46 L0 -42 Z', fill: GRN }); for (var i = 0; i < 3; i++) K.rr(c, -20 + i * 15, -8, 10, 10, 2, '#a5d8ff'); K.rr(c, -6, 8, 12, 16, 2, '#1864ab'); op(c, 0); return c; }

  /* ───────── شروع فیلم ───────── */
  A.intro = function (sv, cx) {
    var W = Wm(cx), bd = K.board(sv);
    var rib = g(sv); K.rr(rib, -250, -42, 500, 84, 42, C.teal); T(rib, 0, 2, 'تفریق عددهای اعشاری', { size: 40, fill: '#fff', w: 900 });
    var chp = g(sv); K.rr(chp, -255, -22, 510, 44, 22, GOLD); T(chp, 0, 1, 'ریاضی پنجم · فصل ۵ · صفحه‌های ۱۴۳ تا ۱۴۶', { size: 20, fill: '#5c3d00', w: 900 });
    /* ۱: جمع درس قبل ← تفریق؛ راه مانده و مسابقه */
    var L1 = g(sv);
    var old = eqc(sv, L1, '1.6 + 1.2 = 2.8', '#868e96', 22), nw = eqc(sv, L1, '2.8 − 1.2 = ?', PNK, 26);
    var road = ln(L1, '#adb5bd', 10), done = ln(L1, ORA, 10), left = ln(L1, GRN, 4, '8 6'), hs = houseI(L1), sc0 = schoolI(L1);
    var kg = g(L1), kd = K.kid(sv, kg, 0, 0, { s: .42, shirt: '#2f9e44' }); op(kg, 0);
    var qL = pc(sv, L1, 'چقدر از راه مانده؟', GRN, '#fff', 18);
    var lanes = [0, 1].map(function (k) { var l = K.rr(L1, 200, 360 + k * 50, 420, 36, 10, k ? '#e7f5ff' : '#fff4e6', k ? BLUE : ORA, 2); op(l, 0); return l; });
    var sw = [swimmer(L1, ORA), swimmer(L1, BLUE)], flag = pc(sv, L1, 'کدام زودتر رسید؟', BLUE, '#fff', 17);
    /* ۲: سه راه */
    function tcard(fill, stroke, title) { var c = K.card(sv, sv, 214, 210, { fill: fill, stroke: stroke }); T(c, 0, 80, title, { size: 19, w: 900, fill: stroke }); return c; }
    var c1 = tcard('#e7f5ff', BLUE, 'روی محور، رو به عقب'), c2 = tcard('#fff4e6', ORA, 'مرحله‌به‌مرحله'), c3 = tcard('#ebfbee', GRN, 'تفریق ستونی و قرض');
    var ax = axisN(c1, { x0: -88, x1: 82, y: 10, n: 20, major: 10, labs: function (k) { return k % 10 ? null : String(k / 10); }, size: 14 });
    var hp = hops(c1, 1, PNK, function () { return '−1'; }), hs2 = hops(c1, 4, ORA, function () { return ''; });
    var mini = [0, 1, 2].map(function (k) { var m = g(c2); K.rr(m, -26, -34, 52, 66, 8, '#fff', ORA, 2); for (var r = 0; r < 3; r++) S(m, 'line', { x1: -26, x2: 26, y1: -12 + r * 18, y2: -12 + r * 18, stroke: '#ffc078', 'stroke-width': 1.5 }); T(m, 0, -44, String(k + 1), { size: 16, w: 900, fill: ORA, ltr: true }); at(m, -66 + k * 66, 0); return m; });
    var d3 = [nl(c3, '3.6', INK, 26), nl(c3, '2.9', INK, 26), nl(c3, '0.7', GRN, 26)], mi3 = nl(c3, '−', INK, 26), br3 = ln(c3, INK, 3), st3 = ln(c3, RED, 3), s2 = nl(c3, '2', ORA, 15), s16 = nl(c3, '16', PNK, 15);
    /* ۳: قانون طلایی */
    var gold = K.card(sv, sv, 470, 150, { fill: '#fff9db', stroke: '#fab005' });
    T(gold, 0, -46, 'قانون طلایی', { size: 24, w: 900, fill: '#b08900' });
    var gq = eqc(sv, gold, 'جواب + عدد دوم = عدد اول', INK, 19), g1 = eqc(sv, gold, '2.8 − 1.2 = 1.6', PNK, 20), g2 = eqc(sv, gold, '1.6 + 1.2 = 2.8', GRN, 20), gt = tick(gold, .6);
    var note = K.card(sv, sv, 330, 116, { fill: '#fff', stroke: C.teal });
    T(note, 0, -22, 'اول خودت فکر کن', { size: 26, w: 900, raw: true }); T(note, 0, 24, 'جوابت را بنویس، بعد «ادامه»', { size: 22, fill: C.green, w: 900, raw: true });
    var bs = K.burst(sv, 18);
    return function (t, P, x) {
      var p = PPf(P, W); bd.set(x.clk);
      var sh = p(1, 0, .8);
      pop(rib, 380, 220, P(0, .05, .8) * (1 - sh)); pop(chp, 380, 300, P(0, .3, .7) * (1 - sh));
      var o1 = 1 - p(2, 'روی محور', .6); op(L1, o1);
      chipAt(old, 380, 140, p(1, 0, .5) * (1 - p(1, 'از هم کم', .5)));
      chipAt(nw, 380, 140, p(1, 'از هم کم', .6));
      var aR = p(1, 'از راه مانده', .6), walk = eio(p(1, 'از راه مانده', 2.2));
      put(hs, 170, 250, aR, 1); put(sc0, 600, 246, aR, 1); lnSet(road, aR, 200, 268, 566, 268);
      var kx = lerp(566, 420, walk); lnSet(done, walk > 0 ? 1 : 0, 566, 268, kx, 268); lnSet(left, p(1, 'از راه مانده', .5, .08), kx, 252, 200, 252);
      op(kg, aR); at(kg, kx, 214); kd.set(x.clk, { arm: 140 + Math.sin(x.clk * 6) * 20 });
      chipAt(qL, 310, 222, p(1, 'از راه مانده', .5, .1));
      var aS = p(1, 'کدام گروه', .6), race = cl(sp0(t, x, 1, 'کدام گروه', 3.5));
      lanes.forEach(function (l) { op(l, aS); });
      sw.forEach(function (s, k) { var u = race * (k ? 1 : .82); op(s, aS); at(s, 225 + 370 * eio(u), 378 + k * 50); s.arm.setAttribute('transform', 'rotate(' + (Math.sin(x.clk * 7 + k) * 40).toFixed(0) + ' 0 0)'); });
      chipAt(flag, 380, 470, p(1, 'زودتر رسید', .5));
      /* سه کارت */
      var o2 = 1 - p(3, 0, .6);
      [[c1, 'روی محور'], [c2, 'مرحله‌به‌مرحله'], [c3, 'تفریق ستونی']].forEach(function (q, k) { pop(q[0], 150 + k * 230, 250, p(2, q[1], .6) * o2); });
      var lp = (x.clk % 4) / 4;
      ax.set(p(2, 'روی محور', .6), p(2, 'روی محور', 1), p(2, 'روی محور', 1));
      hp.set(cl(lp * 3), function (k) { return ax.X(18 - k * 10); }, 10, 1, 1, 22);
      hs2.set(cl(lp * 6 - 2) * 4, function (k) { return ax.X(8 - k); }, 10, 4, cl(lp * 6 - 2) > 0 ? 1 : 0, 8);
      mini.forEach(function (m, k) { var on = Math.floor((x.clk * .8) % 3) === k; op(m, p(2, 'مرحله‌به‌مرحله', .5) * (on ? 1 : .45)); });
      var a3 = p(2, 'تفریق ستونی', .6), l3 = (x.clk % 5) / 5;
      put(d3[0], 10, -46, a3, 1); put(d3[1], 10, -10, a3, 1); put(mi3, -44, -10, a3, 1); lnSet(br3, a3, -50, 10, 60, 10);
      var b3 = p(2, 'قرض می‌گیریم', .5) * cl(l3 * 4);
      lnSet(st3, b3, -8, -36, 4, -56); put(s2, -14, -66, b3, 1); put(s16, 34, -66, cl(l3 * 4 - 1), 1); put(d3[2], 10, 30, cl(l3 * 4 - 2), 1);
      /* ۳ */
      var o3 = 1 - p(3, 'هر جا فیلم', .6);
      pop(gold, 380, 250, p(3, 0, .6) * o3);
      chipAt(gq, 0, -6, p(3, 'جواب به اضافه', .5)); chipAt(g1, -110, 42, p(3, 'باید عدد اول', .5)); chipAt(g2, 100, 42, p(3, 'با جمع امتحان', .5)); pop(gt, 205, 42, p(3, 'با جمع امتحان', .5, .05));
      pop(note, 380, 280, p(3, 'هر جا فیلم', .7));
      bAt(bs, 480, 292, t, x, 3, W(3, 'با جمع امتحان', .06));
    };
    function sp0(t, x, i, n1, d) { return spanT(cx, t, x, i, n1, null, d); }
  };

  /* ───────── ص۱۴۳ فعالیت ۱: راه مدرسه (دو جهش رو به عقب) ───────── */
  A.walk = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['خانه تا مدرسه ۲٫۸ کیلومتر', 0, W(0, 'دو و هشت')], ['رفته: ۱٫۲ کیلومتر', 0, W(0, 'یک و دو دهم')]], gap: 290 }), L = Q.layer;
    var ax = axisN(L, { x0: 70, x1: 690, y: 330, n: 30, major: 10, half: 5, labs: function (k) { return k % 10 ? null : String(k / 10); }, size: 20 });
    var X = function (v) { return ax.X(Math.round(v * 10)); };
    var road = ln(L, '#ced4da', 10), done = ln(L, ORA, 10), rest = ln(L, GRN, 4, '8 6'), hs = houseI(L), scI = schoolI(L);
    var kg = g(L), kd = K.kid(sv, kg, 0, 0, { s: .36, shirt: '#2f9e44' }); op(kg, 0);
    var lW = pc(sv, L, 'رفته: ۱٫۲', ORA, '#fff', 15), lR = pc(sv, L, 'مانده: ؟', GRN, '#fff', 15);
    var eq = eqc(sv, L, '2.8 − 1.2 = ?', PNK, 24);
    var g28 = eqc(sv, L, '2.8 ≈ 3', PUR, 19), g12 = eqc(sv, L, '1.2 ≈ 1', PUR, 19), g31 = eqc(sv, L, '3 − 1 = 2', PUR, 20), gl = pc(sv, L, 'جواب کمی کمتر از ۲', PUR, '#fff', 17), badge = pc(sv, L, 'حدس: کمی کمتر از ۲', PUR, '#f3f0ff', 15);
    var band = S(L, 'rect', { y: 314, height: 32, rx: 8, fill: 'rgba(151,117,250,.2)', stroke: PUR, 'stroke-width': 2 }); op(band, 0);
    var cnt = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(function (k) { return nl(L, String(k), PUR, 12); }), tenth = eqc(sv, L, '1/10 = 0.1', PUR, 19);
    var arc = bigArc(L, PNK), a28 = nl(L, '2.8', PNK, 22), d28 = dotE(L, PNK, 7);
    var spl = eqc(sv, L, '1.2 = 1 + 0.2', BLUE, 21);
    var hU = hops(L, 1, BLUE, function () { return '−1'; }), hT = hops(L, 2, ORA), b18 = boxE(sv, L, '1.8', BLUE), b16 = boxE(sv, L, '1.6');
    var chk = bigArc(L, GRN), lchk = eqc(sv, L, '1.6 + 1.2 = 2.8', GRN, 17), tk = tick(L, .7);
    var ans = eqc(sv, L, '2.8 − 1.2 = 1.6', GRN, 26), thk = think(sv, L), bs = K.burst(L, 18);
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x), sp = function (i, a, b, d) { return spanT(cx, t, x, i, a, b, d); };
      /* ۱: راه و احمد */
      var a1 = p(1, 0, .7), oRd = 1 - .65 * p(3, 0, .6);
      put(hs, X(0), 190, a1 * oRd, 1); put(scI, X(2.8), 186, a1 * oRd, 1); lnSet(road, a1 * oRd, X(0), 208, X(2.8), 208);
      var wk = eio(p(1, 'از مدرسه آمده', 2)), home = eio(p(8, 'تا به خانه', 2.4)), kx = lerp(lerp(X(2.8), X(1.6), wk), X(0) + 30, home);
      lnSet(done, wk > 0 ? oRd : 0, X(2.8), 208, lerp(X(2.8), X(1.6), wk), 208); lnSet(rest, p(1, 'باقی‌مانده', .6) * oRd * (1 - home), X(1.6), 226, X(0), 226);
      op(kg, a1 * (home > 0 ? 1 : oRd)); at(kg, kx, 150); kd.set(x.clk, { arm: 140 + Math.sin(x.clk * 6) * 20 });
      chipAt(lW, (X(2.8) + X(1.6)) / 2, 248, p(1, 'از مدرسه آمده', .5) * oRd * (1 - p(2, 0, .5))); chipAt(lR, (X(1.6) + X(0)) / 2 + 20, 248, p(1, 'باقی‌مانده', .5) * oRd * (1 - p(2, 0, .5)));
      chipAt(eq, 380, 270, p(1, 'تفریق کنیم', .5) * (1 - p(2, 0, .5)));
      /* ۲: حدس */
      ax.set(p(2, 0, .8), p(3, 0, 1.4), p(2, 0, 1));
      var o3 = 1 - p(3, 0, .5);
      chipAt(g28, 250, 270, p(2, 'نزدیک سه', .5) * o3); chipAt(g12, 380, 270, p(2, 'نزدیک یک', .5) * o3); chipAt(g31, 510, 270, p(2, 'سه منهای یک', .5) * o3);
      var aB = p(2, 'کمی کمتر از دو', .6) * o3; if (aB > 0) { op(band, aB); band.setAttribute('x', f1(X(1.4))); band.setAttribute('width', f1(X(2) - X(1.4))); } else op(band, 0);
      chipAt(gl, X(1.7), 400, aB); chipAt(badge, 640, 76, p(3, 0, .5));
      /* ۳: دهم‌ها و کمان بزرگ */
      var n10 = sp(3, 'ده قسمت', 'پس هر') * 10, o4 = 1 - p(4, 0, .5);
      cnt.forEach(function (e, k) { put(e, (X(k / 10) + X((k + 1) / 10)) / 2, 308, (n10 > k ? 1 : 0) * o4, 1); });
      chipAt(tenth, 300, 400, p(3, 'یک دهم', .5) * o4);
      arc.set(p(3, 'خط خمیده', 1.6), X(0), X(2.8), 330, 46); put(a28, X(1.4), 262, p(3, 'خط خمیده', .5) * (1 - p(5, 0, .5)), 1); put(d28, X(2.8), 330, p(3, 'همهٔ راه', .5), 1);
      /* ۴ */
      chipAt(spl, 380, 262, p(4, 0, .5) * (1 - p(7, 0, .5)));
      /* ۵: جهش یک‌واحدی رو به عقب */
      hU.set(p(5, 'یک جهش', 1.3), function (k) { return X(2.8 - k); }, 330, 1, 1, 30);
      b18.set(p(5, 'در خانهٔ خالی', .5), X(1.8), 330, 410);
      /* ۶: دو دهم */
      var u6 = sp(6, 'یک، دو', 'به یک و شش', 1.2) * 2; hT.set(u6, function (k) { return X(1.8 - k / 10); }, 330, 2, 1, 9);
      b16.set(p(6, 'به یک و شش', .5), X(1.6), 330, 460);
      /* ۷: امتحان */
      var o8 = 1 - p(8, 0, .5);
      chk.set(p(7, 0, 1.4) * o8, X(1.6), X(2.8), 330, -34); chipAt(lchk, 560, 420, p(7, 'دو و هشت دهم', .5) * o8); pop(tk, 660, 420, p(7, 'درست است', .5) * o8);
      chipAt(ans, 470, 470, p(8, 'پس احمد', .6));
      thk(x, sh, 640, 250);
      bAt(bs, X(1.6), 460, t, x, 6, W(6, 'به یک و شش'));
    };
  };

  /* ───────── فعالیت ۲: ۳٫۶ − ۲٫۹ روی محور ───────── */
  A.axis2 = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['۳٫۶ − ۲٫۹', 0, W(0, 'سه و شش')], ['روی محور ، حدس؟', 0, W(0, 'حدس')]], gap: 260 }), L = Q.layer;
    var ax = axisN(L, { x0: 60, x1: 700, y: 300, n: 40, major: 10, half: 5, labs: function (k) { return k % 10 ? null : String(k / 10); }, size: 20 });
    var X = function (v) { return ax.X(Math.round(v * 10)); };
    var g1 = eqc(sv, L, '3.6 ≈ 4', PUR, 19), g2 = eqc(sv, L, '2.9 ≈ 3', PUR, 19), g3 = eqc(sv, L, '4 − 3 = 1', PUR, 20), badge = pc(sv, L, 'حدس: تقریباً ۱', PUR, '#f3f0ff', 15);
    var fU = hops(L, 3, BLUE, function () { return '1'; }), fT = hops(L, 6, BLUE, function () { return ''; }), d36 = dotE(L, BLUE, 8), l36 = pc(sv, L, 'شروع ۳٫۶', BLUE, '#fff', 16);
    var spl = eqc(sv, L, '2.9 = 2 + 0.9', PNK, 21);
    var bU = hops(L, 2, PNK, function () { return '−1'; }), lv = ['2.6', '1.6'].map(function (s) { return nl(L, s, PNK, 18); });
    var bT = hops(L, 9, ORA), ring = S(L, 'circle', { r: 15, fill: 'none', stroke: GOLD, 'stroke-width': 4 }), d07 = dotE(L, GRN, 8), l07 = nl(L, '0.7', GRN, 26); op(ring, 0);
    var big = bigArc(L, PUR), l3 = pc(sv, L, 'یک‌جا ۳ به عقب', PUR, '#fff', 16), d06 = dotE(L, PUR, 7), l06 = nl(L, '0.6', PUR, 20);
    var z29 = eqc(sv, L, '2.9 ≈ 3', PUR, 22), c31 = eqc(sv, L, '3 = 2.9 + 0.1', PUR, 20), fw = hops(L, 1, GRN, function () { return '+0.1'; });
    var k1 = eqc(sv, L, '0.7 + 0.9 = 1.6', GRN, 20), k2 = eqc(sv, L, '1.6 + 2 = 3.6', GRN, 20), tk = tick(L, .7);
    var ans = eqc(sv, L, '3.6 − 2.9 = 0.7', GRN, 26), thk = think(sv, L), bs = K.burst(L, 18);
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x), sp = function (i, a, b, d) { return spanT(cx, t, x, i, a, b, d); };
      ax.set(p(1, 0, .8), p(1, 0, 1.4), p(1, 0, 1.4));
      var o2 = 1 - p(2, 0, .5);
      chipAt(g1, 230, 180, p(1, 'نزدیک چهار', .5) * o2); chipAt(g2, 380, 180, p(1, 'نزدیک سه', .5) * o2); chipAt(g3, 530, 180, p(1, 'چهار منهای سه', .5) * o2);
      chipAt(badge, 640, 76, p(2, 0, .5));
      /* ۲: رسیدن به ۳٫۶ */
      var o3 = 1 - p(3, 0, .6), uU = sp(2, 'سه واحد جلو', 'شش قسمت', 1.6) * 3, uT = sp(2, 'شش قسمت', 'این‌جا', 1.6) * 6;
      fU.set(uU, function (k) { return X(k); }, 300, 3, o3, 34); fT.set(uT, function (k) { return X(3 + k / 10); }, 300, 6, uT > 0 ? o3 : 0, 8);
      put(d36, X(3.6), 300, p(2, 'این‌جا', .5), 1); chipAt(l36, X(3.6), 250, p(2, 'نقطهٔ شروع', .5) * (1 - p(5, 0, .5)));
      /* ۳: دو جهش یک‌واحدی رو به عقب */
      var o5 = 1 - p(5, 0, .6);
      chipAt(spl, 380, 180, p(3, 'دو تکه', .5) * (1 - p(5, 0, .5)));
      var u3 = sp(3, 'دو جهش', 'و بعد یک و شش', 1.2) + p(3, 'و بعد یک و شش', .9);
      bU.set(u3, function (k) { return X(3.6 - k); }, 300, 2, o5, 34);
      lv.forEach(function (e, k) { put(e, X(2.6 - k), 345, (u3 >= k + 1 ? 1 : 0) * o5, 1); });
      /* ۴: نه دهم رو به عقب، رد شدن از ۱ */
      var u4 = sp(4, 'یک، دو', 'به هفت دهم', 4) * 9;
      bT.set(u4, function (k) { return X(1.6 - k / 10); }, 300, 9, o5, 10);
      var gw = p(4, 'به یک رسیدیم', .4) * (1 - p(4, 'هفت، هشت', .5)); if (gw > 0) { op(ring, gw); at(ring, X(1), 300); } else op(ring, 0);
      put(d07, X(0.7), 300, p(4, 'به هفت دهم', .5), 1); put(l07, X(0.7), 378, p(4, 'به هفت دهم', .5), 1);
      /* ۵: راه زرنگ */
      big.set(p(5, 'سه واحد به عقب', 1.6), X(3.6), X(0.6), 300, -55); chipAt(l3, X(2.1), 430, p(5, 'سه واحد به عقب', .5) * (1 - p(7, 0, .5)));
      put(d06, X(0.6), 300, p(5, 'به شش دهم', .5) * (1 - p(6, 'برمی‌گردیم', .6)), 1); put(l06, X(0.6), 250, p(5, 'به شش دهم', .5) * (1 - p(6, 'برمی‌گردیم', .6)), 1);
      /* ۶ */
      chipAt(c31, 380, 180, p(6, 'یک دهم بیشتر', .5) * (1 - p(7, 0, .5))); chipAt(z29, 380, 180, p(5, 'تقریباً سه', .5) * (1 - p(6, 0, .5)));
      fw.set(p(6, 'برمی‌گردیم جلو', 1), function (k) { return X(0.6 + k / 10); }, 300, 1, 1 - p(7, 0, .5), 26);
      /* ۷ */
      chipAt(k1, 250, 180, p(7, 'شانزده دهم', .5)); chipAt(k2, 480, 180, p(7, 'سه و شش دهم. درست', .5, -.05)); pop(tk, 620, 180, p(7, 'درست است', .5));
      chipAt(ans, 470, 470, p(7, 'نزدیک یک', .6));
      thk(x, sh, 640, 220);
      bAt(bs, X(0.7), 300, t, x, 4, W(4, 'به هفت دهم'));
    };
  };

  /* ───────── فعالیت ۳: بنزین — سه مرحله (یکان ← دهم ← صدم) ───────── */
  A.fuel = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['خودرو: ۳٫۶۵ لیتر', 0, W(0, 'سه و شصت')], ['تاکسی: ۱٫۴۲ لیتر', 0, W(0, 'یک و چهل')]], gap: 280 }), L = Q.layer;
    var SC = 120, BX = 250;
    var barC = K.rr(L, BX, 150, 10, 34, 8, LBLU, BLUE, 2.5), barT = K.rr(L, BX, 210, 10, 34, 8, LORA, ORA, 2.5), gap = S(L, 'rect', { x: BX + 1.42 * SC, y: 210, height: 34, rx: 8, fill: 'rgba(64,192,87,.25)', stroke: GRN, 'stroke-width': 2.5, 'stroke-dasharray': '7 5' }); op(barC, 0); op(barT, 0); op(gap, 0);
    var lC = pc(sv, L, 'خودرو ۳٫۶۵', BLUE, '#fff', 15), lT = pc(sv, L, 'تاکسی ۱٫۴۲', ORA, '#fff', 15), lG = pc(sv, L, 'صرفه‌جویی ؟', GRN, '#fff', 15);
    var sum = eqc(sv, L, '3.65 − 1.42 = ?', PNK, 24), g1 = eqc(sv, L, '3 − 1 = 2', PUR, 20), g2 = pc(sv, L, 'جواب کمی بیشتر از ۲', PUR, '#fff', 18), badge = pc(sv, L, 'حدس: کمی بیشتر از ۲', PUR, '#f3f0ff', 15);
    var whole = eqc(sv, L, '1.42', ORA, 28), pcs = [['1', ORA, 'یک واحد'], ['0.4', GRN, 'چهار دهم'], ['0.02', BLUE, 'دو صدم']].map(function (q) { var c = g(L); pop(eqc(sv, c, q[0], q[1], 22), 0, 0, 1); T(c, 0, 32, q[2], { size: 14, w: 900, fill: q[1] }); op(c, 0); return c; });
    var ST = stages(sv, L, { xs: [196, 384, 572], ys: [200, 200, 200], cw: 52, cols: ['یکان', 'دهم', 'صدم'], dot: 0, tcol: [ORA, GRN, BLUE], op: '−',
      st: [{ rows: ['3.65', '1'], res: '2.65', pc: '1' }, { rows: ['2.65', '0.4'], res: '2.25', pc: '0.4' }, { rows: ['2.25', '0.02'], res: '2.23', pc: '0.02' }] });
    var cs = [eqc(sv, L, '3 − 1 = 2', ORA, 19), eqc(sv, L, '6 − 4 = 2', GRN, 19), eqc(sv, L, '5 − 2 = 3', BLUE, 19)], down = pc(sv, L, 'دهم و صدم پایین می‌آیند', ORA, '#fff', 15);
    var chk = eqc(sv, L, '2.23 + 1.42 = 3.65', GRN, 21), tk = tick(L, .7);
    var ans = eqc(sv, L, '3.65 − 1.42 = 2.23', GRN, 26), thk = think(sv, L), bs = K.burst(L, 18);
    var PX = [ST[0].cx, ST[1].cx, ST[2].cx], PY = 140;
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x);
      /* ۱: دو نوار و فاصلهٔ سبز */
      var o3 = 1 - p(3, 0, .6), a1 = p(1, 0, .8) * o3;
      if (a1 > 0) { op(barC, a1); barC.setAttribute('width', f1(3.65 * SC * eio(a1))); op(barT, a1); barT.setAttribute('width', f1(1.42 * SC * eio(a1))); } else { op(barC, 0); op(barT, 0); }
      var aG = p(1, 'اختلاف', .8) * o3; if (aG > 0) { op(gap, aG); gap.setAttribute('width', f1(2.23 * SC * eio(aG))); } else op(gap, 0);
      chipAt(lC, BX + 3.65 * SC / 2, 128, a1); chipAt(lT, BX + 1.42 * SC / 2, 268, a1); chipAt(lG, BX + 1.42 * SC + 2.23 * SC / 2, 268, aG);
      chipAt(sum, 380, 320, p(1, 'سه و شصت و پنج صدم منهای', .5) * (1 - p(2, 0, .5)));
      /* ۲: حدس */
      chipAt(g1, 290, 320, p(2, 'سه منهای یک', .5) * o3); chipAt(g2, 500, 320, p(2, 'کمی بیشتر', .5) * o3); chipAt(badge, 640, 76, p(2, 'کمی بیشتر', .5));
      /* ۳: سه تکه */
      var spl = eio(p(3, 'سه تکه', 1.2)), a3 = p(3, 0, .5);
      pop(whole, 380, 300, a3 * (1 - spl));
      pcs.forEach(function (c, k) { var go = p([4, 5, 6][k], 0, .4); pop(c, lerp(380, PX[k], spl), lerp(300, PY, spl), p(3, ['یک واحد', 'چهار دهم', 'دو صدم'][k], .5) * (1 - go)); });
      /* مرحله‌ها */
      stageRun(ST, 0, p(4, 0, .7), p(4, 0, .9), p(4, .08, 1), [PX[0], PY]);
      stageRun(ST, 1, p(5, 0, .7), p(5, 0, 1.4), p(5, .2, 1), [PX[1], PY]);
      stageRun(ST, 2, p(6, 0, .7), p(6, 0, 1.4), p(6, .25, 1), [PX[2], PY]);
      ST[0].A.hl(0, p(4, .1, .5) * (1 - p(4, 'دهم و صدم', .5))); ST[1].A.hl(1, p(5, .2, .5) * (1 - p(6, 0, .5))); ST[2].A.hl(2, p(6, .25, .5) * (1 - p(7, 0, .5)));
      ST[0].A.out(0, p(4, 'دو. دهم', .6, -.04)); ST[0].A.out(1, p(4, 'پایین می‌آیند', .6)); ST[0].A.out(2, p(4, 'پایین می‌آیند', .6, .03));
      chipAt(down, ST[0].cx, 482, p(4, 'دست نمی‌خورند', .5) * (1 - p(5, 0, .5)));
      ST[1].A.out(1, p(5, 'دو دهم.', .6)); ST[1].A.out(0, p(5, 'حاصل', .6)); ST[1].A.out(2, p(5, 'حاصل', .6, .03));
      ST[2].A.out(2, p(6, 'سه صدم.', .6)); ST[2].A.out(0, p(6, 'حاصل', .6)); ST[2].A.out(1, p(6, 'حاصل', .6, .03));
      [[0, 4], [1, 5], [2, 6]].forEach(function (q) { chipAt(cs[q[0]], ST[q[0]].cx, 444, p(q[1], .3, .5) * (1 - p(q[1] + 1, 0, .5))); });
      chipAt(chk, 360, 430, p(7, 0, .6)); pop(tk, 520, 430, p(7, 'درست است', .5));
      chipAt(ans, 380, 480, p(8, 'پس آقای احمدی', .6));
      thk(x, sh, 640, 260);
      bAt(bs, ST[2].A.X(1), ST[2].A.Y(2), t, x, 6, W(6, 'دو و بیست و سه'));
    };
  };

  /* ───────── ص۱۴۴ فعالیت ۴: ۰٫۸۴۷ − ۰٫۳۸۲ با مهره‌های یک‌هزارم ───────── */
  A.thou = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['۰٫۸۴۷', 0, W(0, 'هشتصد و چهل')], ['۰٫۳۸۲', 0, W(0, 'سیصد و هشتاد')]], gap: 220 }), L = Q.layer;
    var B = beads(L, { x: 130, y: 160 });
    var leg = pc(sv, L, 'هر مهره = ۰٫۰۰۱', PNK, '#fff', 16);
    var c1 = eqc(sv, L, '0.847 = 847 × 0.001', BLUE, 20), c2 = eqc(sv, L, '0.382 = 382 × 0.001', ORA, 20), same = pc(sv, L, 'هر دو از یک جنس: یک‌هزارم', GRN, '#fff', 17);
    var CA = colSub(sv, L, { x: 500, y: 120, cw: 72, hh: 32, rh: 48, cols: ['صدگان', 'دهگان', 'یکان'], dot: null, rows: ['847', '382'], res: '465', fs: 30, rcol: [BLUE, ORA], hs: 15, bs: 18, bx: 13 });
    var tk1 = tokE(sv, L, '+10');
    var cs = [eqc(sv, L, '7 − 2 = 5', PNK, 20), pc(sv, L, '۴ کم آورد!', RED, '#fff', 18), eqc(sv, L, '14 − 8 = 6', BLUE, 20), eqc(sv, L, '7 − 3 = 4', '#b08900', 20)];
    var brk = pc(sv, L, 'یک صدتایی = ده تا ده‌تایی', '#b08900', '#fff', 17), r465 = eqc(sv, L, '847 − 382 = 465', GRN, 22);
    var conv = eqc(sv, L, '465 × 0.001 = 0.465', GRN, 22), chk = eqc(sv, L, '465 + 382 = 847', GRN, 21), tk = tick(L, .7);
    var thk = think(sv, L), bs = K.burst(L, 18);
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x);
      var o7 = 1 - p(8, 0, .5);
      B.set({ a: p(1, 'یعنی هشتصد', .8), F: 8, R: 4, U: 7, bF: p(4, 'ده تا ده‌تایی', 1.8), rmU: [2, p(3, 'هفت منهای دو', 1.6)], rmR: [8, p(5, 'چهارده منهای هشت', 1.8)], rmF: [3, p(6, 'هفت منهای سه', 1.6)] });
      chipAt(leg, 300, 330, p(1, 'مهرهٔ کوچک', .5) * (1 - p(3, 0, .5)));
      chipAt(c1, 300, 390, p(1, 'یعنی هشتصد', .5) * (1 - p(3, 0, .5))); chipAt(c2, 300, 440, p(2, 0, .5) * (1 - p(3, 0, .5)));
      chipAt(same, 600, 400, p(2, 'از یک جنس', .5) * (1 - p(3, 0, .5)));
      /* جدول */
      var aT = p(2, 'مثل عددهای', .7);
      CA.set(aT, 0, [p(2, 'مثل عددهای', 1), p(2, 'مثل عددهای', 1, .06)], null, p(3, 0, .6));
      var hs = [[2, 3, 0, 4, 0], [1, 4, 0, 6, 0], [0, 6, 0, 7, 0]];
      hlMax(CA, hs.map(function (h) { return [h[0], p(h[1], h[2], .5) * (1 - p(h[3], h[4], .5))]; }));
      CA.out(2, p(3, 'دو، پنج', .6)); CA.out(1, p(5, 'شش.', .6)); CA.out(0, p(6, 'چهار. پس', .6));
      CA.bor(0, p(4, 'هفت می‌شود', .8), '7', 0); tokFly(tk1, CA, 0, 1, p(4, 'یک صدتایی', 1.2)); CA.bor(1, p(4, 'چهارده.', .8), '14', 0);
      chipAt(cs[0], 300, 400, p(3, 'هفت منهای دو', .5) * (1 - p(4, 0, .5)));
      chipAt(cs[1], 300, 400, p(4, 'کم آورد', .5) * (1 - p(4, 'از صدگان', .5)));
      chipAt(brk, 300, 400, p(4, 'یک صدتایی', .5) * (1 - p(5, 0, .5)));
      chipAt(cs[2], 300, 400, p(5, 0, .5) * (1 - p(6, 0, .5))); chipAt(cs[3], 300, 400, p(6, 0, .5) * (1 - p(6, 'پس حاصل', .5)));
      chipAt(r465, 300, 400, p(6, 'پس حاصل', .6) * (1 - p(8, 0, .5)));
      chipAt(conv, 560, 400, p(7, 'یعنی صفر', .6) * o7);
      chipAt(chk, 300, 400, p(8, 0, .6)); pop(tk, 440, 400, p(8, 'درست است', .5));
      thk(x, sh, 640, 260);
      bAt(bs, CA.X(1), CA.Y(2), t, x, 6, W(6, 'چهار. پس'));
    };
  };

  /* ───────── فعالیت ۵: ۰٫۸۲ − ۰٫۴۵۶ (اول صفر، بعد دو بار قرض) ───────── */
  A.thou2 = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['۰٫۸۲', 0, W(0, 'هشتاد و دو')], ['۰٫۴۵۶', 0, W(0, 'چهارصد و پنجاه')]], gap: 220 }), L = Q.layer;
    /* ۱: مقایسهٔ اشتباه */
    var w82 = nl(L, '82', BLUE, 46), w456 = nl(L, '456', ORA, 46), wlt = nl(L, '<', INK, 40), wx = cross(L, 1.1), wn = pc(sv, L, 'هنوز از یک جنس نیستند!', RED, '#fff', 18);
    /* ۲: صفر در هزارم */
    var PV = colSub(sv, L, { x: 240, y: 130, cw: 72, hh: 30, rh: 46, cols: ['یکان', 'دهم', 'صدم', 'هزارم'], dot: 0, rows: ['0.82', '0.456'], res: '', fs: 30, rcol: [BLUE, ORA], hs: 15 });
    var z0 = nl(L, '0', GRN, 30), eqz = eqc(sv, L, '0.82 = 0.820', GRN, 22), same = pc(sv, L, 'صفر آخر، مقدار را عوض نمی‌کند', GRN, '#fff', 16);
    /* ۳: دو مربع واحد */
    var U1 = usq(L, 210, 140, 150, { col: LBLU }), U2 = usq(L, 420, 140, 150, { col: LORA });
    var u1 = pc(sv, L, '۸۲۰ تا هزارم', BLUE, '#fff', 17), u2 = pc(sv, L, '۴۵۶ تا هزارم', ORA, '#fff', 17), big = pc(sv, L, '۰٫۸۲ بزرگ‌تر است', GRN, '#fff', 18);
    /* ۴ تا ۶ */
    var B = beads(L, { x: 130, y: 160 });
    var CA = colSub(sv, L, { x: 500, y: 120, cw: 72, hh: 32, rh: 48, cols: ['صدگان', 'دهگان', 'یکان'], dot: null, rows: ['820', '456'], res: '364', fs: 30, rcol: [BLUE, ORA], hs: 15, bs: 18, bx: 13 });
    var tk1 = tokE(sv, L, '+10'), tk2 = tokE(sv, L, '+10');
    var cs = [eqc(sv, L, '10 − 6 = 4', PNK, 20), eqc(sv, L, '11 − 5 = 6', BLUE, 20), eqc(sv, L, '7 − 4 = 3', '#b08900', 20)];
    var r364 = eqc(sv, L, '820 − 456 = 364', GRN, 21), r364b = pc(sv, L, 'یعنی ۰٫۳۶۴', GRN, '#fff', 19), chk = eqc(sv, L, '364 + 456 = 820', GRN, 21), tk = tick(L, .7);
    var thk = think(sv, L), bs = K.burst(L, 18);
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x);
      var o2 = 1 - p(2, 0, .5);
      put(w82, 270, 220, p(1, 'بعضی‌ها', .5) * o2, 1); put(wlt, 360, 220, p(1, 'بزرگ‌تر است', .5) * o2, 1); put(w456, 460, 220, p(1, 'بعضی‌ها', .5, .03) * o2, 1);
      pop(wx, 580, 220, p(1, 'ولی', .5) * o2); chipAt(wn, 380, 320, p(1, 'از یک جنس', .5) * o2);
      /* ۲ */
      var o3 = 1 - p(3, 0, .5), a2 = p(2, 0, .6) * o3;
      PV.set(a2, a2, [p(2, 'هشت دهم', 1) * o3, p(2, 'هشت دهم', 1, .05) * o3 * 0], null, 0);
      var dz = eio(p(2, 'یک صفر', 1)); if (dz > 0) { put(z0, PV.X(3), lerp(PV.Y(0) - 90, PV.Y(0), dz), o3, 1); } else op(z0, 0);
      chipAt(eqz, 384, 358, p(2, 'صفر و هشتصد و بیست', .6) * o3); chipAt(same, 384, 414, p(2, 'عوض نمی‌شود', .5) * o3);
      /* ۳ */
      var o4 = 1 - p(4, 0, .5), a3 = p(3, 0, .6) * o4;
      U1.set(a3, a3, a3, 82 * p(3, 'هشتصد و بیست تا', 1.4) * o4); U2.set(p(3, 'چهارصد و پنجاه', .6) * o4, a3, a3, 45.6 * p(3, 'چهارصد و پنجاه', 1.4) * o4);
      chipAt(u1, 285, 320, p(3, 'هشتصد و بیست تا', .5) * o4); chipAt(u2, 495, 320, p(3, 'چهارصد و پنجاه', .5) * o4); chipAt(big, 390, 380, p(3, 'معلوم است', .5) * o4);
      /* ۴ تا ۶ */
      B.set({ a: p(4, 0, .8), F: 8, R: 2, U: 0, bR: p(4, 'از دهگان', 1.8), bF: p(5, 'از صدگان', 1.8), rmU: [6, p(4, 'ده منهای شش', 1.6)], rmR: [5, p(5, 'یازده منهای پنج', 1.6)], rmF: [4, p(6, 'هفت منهای چهار', 1.6)] });
      var aT = p(4, 0, .7);
      CA.set(aT, 0, [p(4, 0, 1), p(4, 0, 1, .03)], null, aT);
      hlMax(CA, [[2, p(4, 0, .5) * (1 - p(5, 0, .5))], [1, p(5, 0, .5) * (1 - p(6, 0, .5))], [0, p(6, 0, .5) * (1 - p(7, 0, .5))]]);
      CA.bor(1, p(4, 'دو، یک می‌شود', .8), '1', 0); tokFly(tk1, CA, 1, 2, p(4, 'دو، یک می‌شود', 1.2, .03)); CA.bor(2, p(4, 'صفر، ده', .8), '10', 0);
      CA.out(2, p(4, 'شش، چهار', .6));
      CA.bor(0, p(5, 'هشت، هفت', .8), '7', 0); tokFly(tk2, CA, 0, 1, p(5, 'هشت، هفت', 1.2, .03)); CA.bor(1, p(5, 'یک، یازده', .8), '11', 1);
      CA.out(1, p(5, 'پنج، شش', .6)); CA.out(0, p(6, 'چهار، سه', .6));
      chipAt(cs[0], 300, 400, p(4, 'ده منهای شش', .5) * (1 - p(5, 0, .5))); chipAt(cs[1], 300, 400, p(5, 'یازده منهای', .5) * (1 - p(6, 0, .5))); chipAt(cs[2], 300, 400, p(6, 0, .5) * (1 - p(6, 'حاصل', .5)));
      chipAt(r364, 290, 400, p(6, 'حاصل', .6) * (1 - p(7, 0, .5))); chipAt(r364b, 500, 400, p(6, 'یعنی صفر', .6) * (1 - p(7, 0, .5)));
      chipAt(chk, 300, 400, p(7, 0, .6)); pop(tk, 440, 400, p(7, 'درست است', .5));
      thk(x, sh, 640, 260);
      bAt(bs, CA.X(1), CA.Y(2), t, x, 6, W(6, 'چهار، سه'));
    };
  };

  /* ───────── فعالیت ۶: چهار مرحله، ستون‌به‌ستون از هزارم ───────── */
  A.stages4 = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['۵٫۷۲۶ − ۰٫۳۰۴', 0, W(0, 'پنج و هفتصد')], ['جاهای خالی مرحله‌ها', 0, W(0, 'جاهای خالی')]], gap: 280 }), L = Q.layer;
    var XS = [572, 392, 212, 32], COLS = ['یکان', 'دهم', 'صدم', 'هزارم'], TC = [PNK, BLUE, GRN, ORA];
    var ST = XS.map(function (x0) { return colSub(sv, L, { x: x0, y: 140, cw: 39, hh: 26, rh: 40, cols: COLS, dot: 0, rows: ['5.726', '0.304'], res: '5.422', fs: 22, hs: 11 }); });
    var tags = TC.map(function (c, k) { return pc(sv, L, 'مرحلهٔ ' + ['۱', '۲', '۳', '۴'][k], c, '#fff', 15); });
    var GH = [1, 2, 3].map(function (k) { return ['5', '4', '2', '2'].map(function (d) { return nl(L, d, GRN, 24); }); });
    var est = eqc(sv, L, '5.7 − 0.3 = 5.4', PUR, 21), badge = pc(sv, L, 'حدس: نزدیک ۵٫۴', PUR, '#f3f0ff', 15);
    var sweep = halo(L, ORA, 3.5), from = pc(sv, L, 'از هزارم شروع ، ستون‌به‌ستون', ORA, '#fff', 17), dl = ln(L, RED, 3, '6 5');
    var cs = [eqc(sv, L, '6 − 4 = 2', ORA, 18), eqc(sv, L, '2 − 0 = 2', GRN, 18), eqc(sv, L, '7 − 3 = 4', BLUE, 18), eqc(sv, L, '5 − 0 = 5', PNK, 18)];
    var chk = eqc(sv, L, '5.422 + 0.304 = 5.726', GRN, 21), tk = tick(L, .7), ans = eqc(sv, L, '5.726 − 0.304 = 5.422', GRN, 24);
    var thk = think(sv, L), bs = K.burst(L, 18);
    var NE = ['چهار، دو', 'صفر، دو', 'سه، چهار', 'صفر، پنج'];
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x);
      chipAt(est, 380, 400, p(1, 0, .5) * (1 - p(2, 0, .5))); chipAt(badge, 640, 76, p(1, 'نزدیک پنج', .5));
      /* جدول‌ها یکی‌یکی */
      ST.forEach(function (S1, k) {
        var a = p(2, 0, .5, k * .06);
        S1.set(a, a, [a, a], [0, p(2, 'ممیزها', .5)], a);
        chipAt(tags[k], XS[k] + 78, 345, a);
      });
      /* نوار جست‌وجو از راست به چپ */
      var sw = p(2, 'کوچک‌ترین ستون', 2.2); if (sw > 0 && sw < 1) haloAt(sweep, ST[0].X(3 - Math.min(3, Math.floor(sw * 4))), 230, 37, 190, glow(sw) * 1.4); else op(sweep, 0);
      chipAt(from, 380, 400, p(2, 'کوچک‌ترین', .5) * (1 - p(3, 0, .5)));
      lnSet(dl, p(2, 'ممیزها', .7) * (1 - p(3, 0, .5)), 600, ST[0].Y(0) + 2, 30, ST[0].Y(0) + 2);
      /* مرحله‌ها */
      ST.forEach(function (S1, k) {
        var i = 3 + k, c = 3 - k, aP = k ? p(i, 0, 1.1) : 1;
        S1.hl(c, p(i, 0, .5) * (1 - p(i + 1, 0, .5)));
        for (var cc = 3; cc > c; cc--) {
          var e = GH[k - 1][cc]; if (aP > 0 && aP < 1) { op(e, 1); flyTo(e, ST[k - 1].X(cc), ST[k - 1].Y(2), S1.X(cc), S1.Y(2), cl(aP * 1.2 - (3 - cc) * .08), 40); } else op(e, 0);
          S1.out(cc, aP >= 1 ? 1 : 0);
        }
        S1.out(c, p(i, NE[k], .6));
        chipAt(cs[k], XS[k] + 78, 390, p(i, .2, .5) * (1 - p(i + 1, 0, .5)));
      });
      chipAt(chk, 300, 432, p(7, 'امتحان', .6)); pop(tk, 470, 432, p(7, 'درست است', .5));
      chipAt(ans, 560, 478, p(7, 'مثل حدسمان', .6));
      thk(x, sh, 640, 260);
      bAt(bs, ST[3].X(0), ST[3].Y(2), t, x, 6, W(6, 'صفر، پنج'));
    };
  };

  /* ───────── ص۱۴۵ کار در کلاس ۱: جدول اول ۲۶٫۲ − ۳٫۸۵۶ (قرض زنجیره‌ای) ───────── */
  A.tbl1 = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['اول ردیف بالای جدول', 0, W(0, 'ردیف بالای')], ['بعد حاصل تفریق', 0, W(0, 'حاصل تفریق')]], gap: 260 }), L = Q.layer;
    var CA = bigSub(sv, L, ['26.2', '3.856'], '22.344');
    var t1 = tokE(sv, L, '+10'), t2 = tokE(sv, L, '+10'), t3 = tokE(sv, L, '+10');
    var dn = pc(sv, L, 'ممیز بعد از ستون دوم', RED, '#fff', 16), z = eqc(sv, L, '26.2 = 26.200', GRN, 22), est = eqc(sv, L, '26 − 4 = 22', PUR, 21), badge = pc(sv, L, 'حدس: ۲۲', PUR, '#f3f0ff', 15);
    var no1 = pc(sv, L, 'هزارم: ۰ منهای ۶ نمی‌شود', RED, '#fff', 17), no2 = pc(sv, L, 'صدم هم صفر است', RED, '#fff', 17), go3 = pc(sv, L, 'سراغ دهم!', ORA, '#fff', 17);
    var ch5 = [pc(sv, L, '۱ دهم = ۱۰ صدم', ORA, '#fff', 17), pc(sv, L, '۱ صدم = ۱۰ هزارم', PNK, '#fff', 17)];
    var c6 = eqc(sv, L, '10 − 6 = 4 ,  9 − 5 = 4', GRN, 20), c7 = eqc(sv, L, '11 − 8 = 3', GRN, 20), c8 = eqc(sv, L, '5 − 3 = 2', GRN, 20);
    var res = eqc(sv, L, '26.2 − 3.856 = 22.344', GRN, 23), chk = eqc(sv, L, '22.344 + 3.856 = 26.2', GRN, 21), tk = tick(L, .7);
    var thk = think(sv, L), bs = K.burst(L, 18);
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x);
      CA.set([p(1, 'یکان و دهگان', .5, .02), p(1, 'یکان و دهگان', .5), p(1, 'به ترتیب دهم', .5), p(1, 'به ترتیب دهم', .5, .04), p(1, 'به ترتیب دهم', .5, .08)], p(1, 'ممیز بعد', .5),
        [p(2, 'عدد بالا', 1.2), p(2, 'عدد پایین', 1.2)], [p(2, 'جای خالی را صفر', .6), 0], p(2, 'عدد پایین', .6));
      chipAt(dn, 400, 400, p(1, 'ممیز بعد', .5) * (1 - p(2, 0, .5)));
      chipAt(z, 400, 400, p(2, 'جای خالی را صفر', .6) * (1 - p(3, 0, .5)));
      chipAt(est, 400, 400, p(3, 0, .5) * (1 - p(4, 0, .5))); chipAt(badge, 640, 76, p(3, 0, .5));
      /* ۴: هزارم کم آورد، صدم هم صفر */
      var HL = [[4, p(4, 0, .5) * (1 - p(4, 'ستون صدم', .4))], [3, p(4, 'ستون صدم', .4) * (1 - p(4, 'سراغ ستون دهم', .4))], [2, p(4, 'سراغ ستون دهم', .4) * (1 - p(6, 0, .4))]];
      chipAt(no1, 400, 400, p(4, 0, .5) * (1 - p(4, 'ستون صدم', .4))); chipAt(no2, 400, 400, p(4, 'ستون صدم', .5) * (1 - p(4, 'سراغ ستون دهم', .4))); chipAt(go3, 400, 400, p(4, 'سراغ ستون دهم', .5) * (1 - p(5, 0, .4)));
      /* ۵: زنجیرهٔ قرض */
      CA.bor(2, p(5, 'دو، یک می‌شود', .8), '1', 0); tokFly(t1, CA, 2, 3, p(5, 'ده صدم', 1.2)); CA.bor(3, p(5, 'حالا صدم ده', .8), '10', 0);
      tokFly(t2, CA, 3, 4, p(5, 'یعنی ده هزارم', 1.2)); CA.bor(3, p(5, 'صدم نه', .8), '9', 1); CA.bor(4, p(5, 'و هزارم ده', .8), '10', 0);
      chipAt(ch5[0], 400, 400, p(5, 'ده صدم', .5) * (1 - p(5, 'یعنی ده هزارم', .4))); chipAt(ch5[1], 400, 400, p(5, 'یعنی ده هزارم', .5) * (1 - p(6, 0, .4)));
      /* ۶ تا ۸ */
      HL.push([4, p(6, 0, .4) * (1 - p(6, 'صدم:', .4))], [3, p(6, 'صدم:', .4) * (1 - p(7, 0, .4))]);
      CA.out(4, p(6, 'شش، چهار', .6)); CA.out(3, p(6, 'پنج، چهار', .6)); chipAt(c6, 400, 400, p(6, 0, .5) * (1 - p(7, 0, .5)));
      HL.push([2, p(7, 0, .4) * (1 - p(8, 0, .4))]);
      CA.bor(1, p(7, 'شش، پنج', .8), '5', 0); tokFly(t3, CA, 1, 2, p(7, 'از یکان قرض', 1.2)); CA.bor(2, p(7, 'دهم، یازده', .8), '11', 1);
      CA.out(2, p(7, 'هشت، سه', .6)); chipAt(c7, 400, 400, p(7, 'یازده منهای', .5) * (1 - p(8, 0, .5)));
      HL.push([1, p(8, 0, .4) * (1 - p(8, 'دهگان:', .4))], [0, p(8, 'دهگان:', .4) * (1 - p(8, 'حاصل', .4))]); hlMax(CA, HL);
      CA.out(1, p(8, 'سه، دو', .6)); CA.out(0, p(8, 'پس دو', .6)); chipAt(c8, 400, 400, p(8, 0, .5) * (1 - p(8, 'حاصل', .5)));
      chipAt(res, 400, 400, p(8, 'حاصل', .6));
      chipAt(chk, 340, 455, p(9, 'امتحان', .6)); pop(tk, 520, 455, p(9, 'درست است', .5));
      thk(x, sh, 640, 250);
      bAt(bs, CA.X(1), CA.Y(2), t, x, 8, W(8, 'حاصل'));
    };
  };

  /* ───────── کار در کلاس ۱: جدول دوم و سوم ───────── */
  A.tbl23 = function (sv, cx) {
    var W = Wm(cx), bd = K.board(sv), AR = K.art(sv, cx.art, cx.artBook ? { book: 1 } : null), L = g(sv);
    var T2 = bigSub(sv, L, ['14.3', '2.183'], '12.117');
    var T3 = colSub(sv, L, { x: 250, y: 118, cw: 72, hh: 32, rh: 48, cols: ['یکان', 'دهم', 'صدم', 'هزارم'], dot: 0, rows: ['7.269', '4.035'], res: '3.234', fs: 28, rcol: [BLUE, ORA], hs: 15 });
    var t1 = tokE(sv, L, '+10'), t2 = tokE(sv, L, '+10');
    var z = eqc(sv, L, '14.3 = 14.300', GRN, 22), c2 = eqc(sv, L, '10 − 3 = 7', GRN, 20);
    var cs3 = [eqc(sv, L, '9 − 8 = 1', GRN, 19), eqc(sv, L, '2 − 1 = 1', GRN, 19), eqc(sv, L, '4 − 2 = 2', GRN, 19), eqc(sv, L, '1', GRN, 19)];
    var r2 = eqc(sv, L, '14.3 − 2.183 = 12.117', GRN, 22), k2 = eqc(sv, L, '12.117 + 2.183 = 14.3', GRN, 20), tk2 = tick(L, .7);
    var oks = [0, 1, 2, 3].map(function () { return tick(L, .45); }), nob = pc(sv, L, 'قرض لازم نیست', TEAL, '#fff', 18);
    var cs7 = [eqc(sv, L, '9 − 5 = 4', GRN, 19), eqc(sv, L, '6 − 3 = 3', GRN, 19), eqc(sv, L, '2 − 0 = 2', GRN, 19), eqc(sv, L, '7 − 4 = 3', GRN, 19)];
    var r3 = eqc(sv, L, '7.269 − 4.035 = 3.234', GRN, 22), k3 = eqc(sv, L, '3.234 + 4.035 = 7.269', GRN, 20), tk3 = tick(L, .7);
    var bs = K.burst(L, 18);
    return function (t, P, x) {
      var p = PPf(P, W); bd.set(x.clk); AR.set(0, t); op(L, 1);
      var o5 = 1 - p(5, 0, .6);
      /* جدول دوم */
      var aG = p(0, 'دهگان و هزارم', .5) * o5, aM = p(0, 'بین آن‌ها', .5) * o5;
      T2.set([aG, aM, p(0, 'بین آن‌ها', .5, .04) * o5, p(0, 'بین آن‌ها', .5, .08) * o5, aG], p(0, 'ممیز هم', .5) * o5, [p(1, 'عدد بالا', 1.2) * o5, p(1, 'عدد پایین', 1.2) * o5], [p(1, 'چهارده و سیصد', .6) * o5, 0], p(1, 'عدد پایین', .6) * o5);
      chipAt(z, 400, 400, p(1, 'چهارده و سیصد', .6) * (1 - p(2, 0, .5)));
      T2.bor(2, p(2, 'دو شده', .8) * o5, '2', 0); tokFly(t1, T2, 2, 3, p(2, 'دو شده', 1.2, .03) * o5); T2.bor(3, p(2, 'اول ده شده', .8) * o5, '10', 0);
      tokFly(t2, T2, 3, 4, p(2, 'و بعد نه', 1.2) * o5); T2.bor(3, p(2, 'و بعد نه', .8) * o5, '9', 1); T2.bor(4, p(2, 'هزارم، ده', .8) * o5, '10', 0);
      var HL = [[4, p(2, 'ده منهای سه', .4) * (1 - p(3, 0, .4)) * o5]]; T2.out(4, p(2, 'سه، هفت', .6) * o5); chipAt(c2, 400, 400, p(2, 'ده منهای سه', .5) * (1 - p(3, 0, .5)));
      [[3, 'هشت، یک', 'صدم:'], [2, 'یک، یک', 'دهم:'], [1, 'دو، دو', 'یکان:'], [0, 'دهگان: یک', 'دهگان:']].forEach(function (q, k, arr) {
        var nx = k < 3 ? arr[k + 1][2] : null; HL.push([q[0], p(3, q[2], .4) * (1 - (nx ? p(3, nx, .4) : p(4, 0, .4))) * o5]); T2.out(q[0], p(3, q[1], .6) * o5);
        chipAt(cs3[k], 400, 400, p(3, q[2], .4) * (1 - (nx ? p(3, nx, .4) : p(4, 0, .4))));
      });
      hlMax(T2, HL); chipAt(r2, 400, 400, p(4, 0, .6) * o5); chipAt(k2, 340, 455, p(4, 'امتحان', .6) * o5); pop(tk2, 520, 455, p(4, 'درست است', .5) * o5);
      /* جدول سوم */
      var a5 = p(5, 'یکان و صدم', .5);
      T3.set([a5, p(5, 'بین آن‌ها دهم', .5), a5, p(5, 'ستون آخر', .5)], p(5, 'ستون آخر', .5), [p(6, 0, 1.2), p(6, 'منهای چهار', 1.2)], null, p(6, 'منهای چهار', .6));
      var scan = p(6, 'در هیچ ستونی', 2.4);
      oks.forEach(function (e, k) { pop(e, T3.X(3 - k), T3.Y(2) + 46, cl(scan * 4 - k) * (1 - p(7, 0, .5))); });
      if (scan > 0 && scan < 1) T3.hl(3 - Math.min(3, Math.floor(scan * 4)), 1); else T3.hl(0, 0);
      chipAt(nob, 400, 400, p(6, 'قرض لازم', .5) * (1 - p(7, 0, .5)));
      [[3, 'پنج، چهار', 'هزارم:'], [2, 'سه، سه', 'صدم:'], [1, 'صفر، دو', 'دهم:'], [0, 'چهار، سه', 'یکان:']].forEach(function (q, k, arr) {
        var nx = k < 3 ? arr[k + 1][2] : null, w = p(7, q[2], .4) * (1 - (nx ? p(7, nx, .4) : p(8, 0, .4)));
        if (w > 0) T3.hl(q[0], w); T3.out(q[0], p(7, q[1], .6)); chipAt(cs7[k], 400, 400, w);
      });
      chipAt(r3, 400, 400, p(8, 0, .6)); chipAt(k3, 340, 455, p(8, 'امتحان', .6)); pop(tk3, 520, 455, p(8, 'درست است', .5));
      bAt(bs, T3.X(1), T3.Y(2), t, x, 8, W(8, 'درست است'));
    };
  };

  /* ───────── کار در کلاس ۲: دو تفریق اشتباه ───────── */
  A.errors = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['7.4 − 1.189 = 6.389 ?', 0, W(0, 'تفریق‌های زیر'), null, null, 1], ['4.579 − 2.35 = 43.44 ?', 0, W(0, 'اشکال هر یک'), null, null, 1]], gap: 330, cs: 20 }), L = Q.layer;
    var CO = ['یکان', 'دهم', 'صدم', 'هزارم'];
    /* بخش ۱ */
    var est1 = eqc(sv, L, '7 − 1 = 6', PUR, 21), wr1 = eqc(sv, L, '6.389', RED, 24), q1 = pc(sv, L, 'نزدیک ۶ ، پس اشتباه کجاست؟', RED, '#fff', 17);
    var Cw = colSub(sv, L, { x: 196, y: 130, cw: 58, hh: 30, rh: 46, cols: CO, dot: 0, rows: ['7.4', '1.189'], res: '6.389', fs: 27, rcol: [BLUE, ORA], hs: 13 });
    var bl = [blankE(L, 34, 38), blankE(L, 34, 38)], hw = halo(L, RED, 3.5), as1 = pc(sv, L, 'انگار جمع کرده‌اند!', RED, '#fff', 16), z1 = pc(sv, L, 'جای خالی = صفر', GRN, '#fff', 16), xw = cross(L, .8);
    var Cr = colSub(sv, L, { x: 470, y: 130, cw: 58, hh: 30, rh: 46, cols: CO, dot: 0, rows: ['7.4', '1.189'], res: '6.211', fs: 27, rcol: [BLUE, ORA], hs: 13, bs: 15, bx: 12 });
    var t1 = tokE(sv, L, '+10'), t2 = tokE(sv, L, '+10'), ok1 = tick(L, .7), good1 = eqc(sv, L, '7.4 − 1.189 = 6.211', GRN, 21);
    /* بخش ۲ */
    var est2 = eqc(sv, L, '4 − 2 = 2', PUR, 21), wr2 = eqc(sv, L, '43.44 > 4.579 !', RED, 22), x2 = cross(L, .9), nb = pc(sv, L, 'تفریق، عدد را بزرگ‌تر نمی‌کند', RED, '#fff', 17);
    var G = cgrid(L, 330, 190, ['4.579', '2.35', '43.44'], 36, 54, [BLUE, ORA, RED]), gb = ln(L, INK, 3), gm = nl(L, '−', INK, 28);
    var dd = S(L, 'ellipse', { rx: 30, ry: 40, fill: 'none', stroke: RED, 'stroke-width': 3, 'stroke-dasharray': '6 4' }), r5 = S(L, 'circle', { r: 20, fill: 'none', stroke: PNK, 'stroke-width': 3.5 }); op(dd, 0); op(r5, 0);
    var nd = pc(sv, L, 'ممیزها زیر هم نیستند', RED, '#fff', 17), l5 = pc(sv, L, '۵ صدم است ، زیر هزارم رفته!', PNK, '#fff', 15);
    var Cr2 = colSub(sv, L, { x: 450, y: 130, cw: 62, hh: 30, rh: 46, cols: CO, dot: 0, rows: ['4.579', '2.35'], res: '2.229', fs: 27, rcol: [BLUE, ORA], hs: 13 });
    var ok2 = tick(L, .7), good2 = eqc(sv, L, '4.579 − 2.35 = 2.229', GRN, 21);
    /* ۸: چهار قاعده */
    var RU = [['ممیزها زیر هم', BLUE, '#e7f5ff'], ['جای خالی: صفر', GRN, '#ebfbee'], ['اول حدس', PUR, '#f3f0ff'], ['امتحان با جمع', ORA, '#fff4e6']].map(function (q, k) { var c = K.card(sv, L, 250, 74, { fill: q[2], stroke: q[1] }); T(c, 0, 2, (k + 1) + ') ' + q[0], { size: 22, w: 900, fill: q[1] }); return c; });
    var thk = think(sv, L), bs = K.burst(L, 18);
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x), clk = x.clk;
      var o5 = 1 - p(5, 0, .6), o2 = 1 - p(2, 0, .5);
      chipAt(est1, 250, 170, p(1, 'حدس', .5) * o2); chipAt(wr1, 470, 170, p(1, 'نوشته‌اند', .5) * o2); chipAt(q1, 380, 250, p(1, 'اشتباه کجاست', .5) * o2);
      /* ۲: کار اشتباه با جای خالی */
      var a2 = p(2, 0, .6) * o5, zr = p(2, 'جای خالی یعنی صفر', .6);
      Cw.set(a2, a2, [a2, a2], [zr * o5, 0], a2);
      [2, 3].forEach(function (c) { Cw.out(c, a2); fillc(Cw.R[c], RED); }); Cw.out(1, a2); fillc(Cw.R[1], RED); Cw.out(0, a2); fillc(Cw.R[0], RED);
      bl.forEach(function (b, k) { blankAt(b, Cw.X(2 + k), Cw.Y(0), p(2, 'بالای هشت', .5) * o5, zr, clk); });
      var hw1 = p(2, 'پایین آورده‌اند', .5) * (1 - zr) * o5; if (hw1 > 0) haloAt(hw, (Cw.X(2) + Cw.X(3)) / 2, (Cw.Y(1) + Cw.Y(2)) / 2, 124, 104, hw1); else op(hw, 0);
      chipAt(as1, 312, 395, p(2, 'انگار جمع', .5) * (1 - p(3, 0, .5)) * o5); chipAt(z1, 312, 395, p(3, 0, .5) * o5);
      pop(xw, Cw.X(3) + 46, Cw.Y(2), p(2, 'انگار جمع', .5) * o5);
      /* ۳ و ۴: درستش */
      var a3 = p(3, 0, .6) * o5;
      Cr.set(a3, a3, [a3, a3], [a3, 0], a3);
      Cr.bor(1, p(3, 'چهار، سه', .8) * o5, '3', 0); tokFly(t1, Cr, 1, 2, p(3, 'چهار، سه', 1.2, .03) * o5); Cr.bor(2, p(3, 'صدم ده', .8) * o5, '10', 0);
      tokFly(t2, Cr, 2, 3, p(3, 'و بعد نه', 1.2) * o5); Cr.bor(2, p(3, 'و بعد نه', .8) * o5, '9', 1); Cr.bor(3, p(3, 'هزارم ده', .8) * o5, '10', 0);
      hlMax(Cr, [[3, p(3, 'ده منهای نه', .4) * (1 - p(4, 0, .4))], [2, p(4, 0, .4) * (1 - p(4, 'دهم:', .4))], [1, p(4, 'دهم:', .4) * (1 - p(4, 'یکان:', .4))], [0, p(4, 'یکان:', .4) * (1 - p(4, 'جواب درست', .4))]].map(function (q) { return [q[0], q[1] * o5]; }));
      Cr.out(3, p(3, 'نه، یک', .6) * o5); Cr.out(2, p(4, 'هشت، یک', .6) * o5); Cr.out(1, p(4, 'یک، دو', .6) * o5); Cr.out(0, p(4, 'یک، شش', .6) * o5);
      pop(ok1, Cr.X(3) + 50, Cr.Y(2), p(4, 'جواب درست', .5) * o5); chipAt(good1, 588, 395, p(4, 'جواب درست', .6) * o5);
      /* ۵ */
      var o6 = 1 - p(6, 0, .5);
      chipAt(est2, 260, 170, p(5, 'حدس', .5) * o6); chipAt(wr2, 500, 170, p(5, 'بزرگ‌تر است', .5) * o6); pop(x2, 640, 170, p(5, 'بزرگ‌تر است', .5) * o6); chipAt(nb, 380, 260, p(5, 'نمی‌کند', .5) * o6);
      /* ۶: نوشتن نازیر هم */
      var o8 = 1 - p(8, 0, .6), a6 = p(6, 0, .6) * o8, sh7 = eio(p(7, 'ممیزها را زیر هم', 1.2)), oW = 1 - p(7, 'ممیزها را زیر هم', .5);
      G.set([p(6, 0, 1) * o8, p(6, 'از سمت راست', 1) * o8, p(6, 'از سمت راست', 1, .06) * o8 * oW]);
      G.R[1].forEach(function (q) { if (sh7 > 0 && a6 > 0) at(q.e, q.x - 36 * sh7, 190 + 54); });
      lnSet(gb, a6, 150, 271, 350, 271); put(gm, 140, 244, a6, 1);
      var dA = p(6, 'ممیزها زیر هم نیستند', .5) * (1 - sh7) * o8; if (dA > 0) { var d0 = G.pos(0, 1), d1 = G.pos(1, 1); op(dd, dA); at(dd, (d0[0] + d1[0]) / 2, (d0[1] + d1[1]) / 2); dd.setAttribute('rx', f1(Math.abs(d0[0] - d1[0]) / 2 + 22)); } else op(dd, 0);
      chipAt(nd, 250, 400, dA);
      var r5a = p(6, 'پنج زیر هزارم', .5) * (1 - sh7) * o8; if (r5a > 0) { var q5 = G.pos(1, 3); op(r5, r5a); at(r5, q5[0], q5[1]); } else op(r5, 0);
      chipAt(l5, 250, 450, r5a);
      /* ۷: درستش */
      var a7 = p(7, 'جای خالی را صفر', .6) * o8;
      Cr2.set(a7, a7, [a7, a7], [0, a7], a7);
      var S7 = [[3, 'نه منهای صفر', 'صفر، نه'], [2, 'هفت منهای پنج', 'پنج، دو'], [1, 'پنج منهای سه', 'سه، دو'], [0, 'چهار منهای دو', 'دو، دو']];
      hlMax(Cr2, S7.map(function (q, k) { var nx = S7[k + 1]; return [q[0], p(7, q[1], .4) * (1 - (nx ? p(7, nx[1], .4) : p(8, 0, .4)))]; }));
      S7.forEach(function (q) { Cr2.out(q[0], p(7, q[2], .6) * o8); });
      pop(ok2, Cr2.X(3) + 52, Cr2.Y(2), p(7, 'دو، دو', .5, .04) * o8); chipAt(good2, 590, 400, p(7, 'دو، دو', .6, .04) * o8);
      /* ۸ */
      var NE = ['ممیزها را زیر هم', 'جای خالی را صفر', 'اول حدس', 'با جمع امتحان'];
      RU.forEach(function (c, k) { pop(c, 245 + (k % 2) * 270, 190 + Math.floor(k / 2) * 110, p(8, NE[k], .6)); });
      thk(x, sh, 640, 250);
      bAt(bs, Cr.X(1), Cr.Y(2), t, x, 4, W(4, 'جواب درست'));
    };
  };

  /* ───────── کار در کلاس ۳: سه عدد متفاوت که جمعشان ۱ است ───────── */
  A.one = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['۱ = ؟ + ؟ + ؟', 0, W(0, 'یک مساوی')], ['سه عدد متفاوت', 0, W(0, 'سه عدد متفاوت')]], gap: 260 }), L = Q.layer;
    var SB = seg10(L, 180, 200, 400, 52), cnt = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(function (k) { return nl(L, String(k), PUR, 14); });
    var one = pc(sv, L, 'یک واحد = ده دهم', PUR, '#fff', 18), br = vbrace(L, PUR);
    var eqL = nl(L, '1 =', INK, 34), BX = [330, 460, 590], boxes = BX.map(function () { var c = g(L); K.rr(c, -46, -26, 92, 52, 10, '#fff', '#adb5bd', 2.5); op(c, 0); return c; }), plus = [0, 1].map(function () { return nl(L, '+', INK, 30); });
    var VAL = [['0.5', '0.3', '0.2'], ['0.1', '0.4', '0.5'], ['0.5', '0.5', '0']], VC = [BLUE, ORA, GRN];
    var vals = VAL.map(function (row, r) { return row.map(function (s, k) { return nl(L, s, r === 2 ? RED : VC[k], 28); }); });
    var segL = [['0.5', BLUE, 2.5], ['0.3', ORA, 6.5], ['0.2', GRN, 9]].map(function (q) { return { e: nl(L, q[0], q[1], 20), x: q[2] }; });
    var dif = pc(sv, L, 'هیچ دو عددی مثل هم نباشند', ORA, '#fff', 17);
    var s1 = eqc(sv, L, '0.5 + 0.3 = 0.8', INK, 20), s2 = eqc(sv, L, '0.8 + 0.2 = 1', GRN, 21), full = pc(sv, L, 'نوار کامل پر شد!', GRN, '#fff', 18);
    var o1 = eqc(sv, L, '0.1 + 0.4 + 0.5 = 1', BLUE, 20), o2 = eqc(sv, L, '0.15 + 0.35 + 0.5 = 1', TEAL, 20);
    var bad = pc(sv, L, 'دو عدد مثل هم: قبول نیست', RED, '#fff', 17), xx = cross(L, .8);
    var ans = eqc(sv, L, '1 = 0.5 + 0.3 + 0.2', GRN, 24), thk = think(sv, L), bs = K.burst(L, 20);
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x), sp = function (i, a, b, d) { return spanT(cx, t, x, i, a, b, d); };
      /* ۱ */
      var a1 = p(1, 0, .7), n10 = sp(1, 'ده قسمت', 'هر قسمت', 2) * 10;
      /* رنگ‌ها */
      var c3 = sp(3, 'پنج قسمت', 'سه قسمت', 1.5) * 5, c3b = sp(3, 'سه قسمت', 'دو قسمت', 1.2) * 3, c3c = sp(3, 'دو قسمت', 'دو دهم.', 1.2) * 2;
      var re5 = p(5, 'یک دهم، چهار', 1), re6 = p(6, 0, 1);
      var fills = [];
      for (var i = 0; i < 10; i++) {
        var f = null;
        if (i < 5) f = [LBLU, cl(c3 - i)]; else if (i < 8) f = [LORA, cl(c3b - (i - 5))]; else f = [LGRN, cl(c3c - (i - 8))];
        var fin = p(6, 'امتحان کن', .5) >= 1;
        if (re5 > 0 && !fin) f = i < 1 ? [LBLU, 1] : i < 5 ? [LORA, 1] : [LGRN, 1];
        if (re6 > 0 && !fin) f = [LBLU, 1];
        if (f[1] <= 0 && n10 > 0 && n10 >= i + 1 && c3 <= 0) f = ['#f3f0ff', 1];
        fills.push(f[1] > 0 ? f : null);
      }
      SB.set(a1, n10 / 10 + (p(1, 'ده قسمت', .1) > 0 ? .02 : 0), fills);
      cnt.forEach(function (e, k) { put(e, SB.X(k) + SB.pw / 2, 160, (n10 > k ? 1 : 0) * (1 - p(3, 0, .5)), 1); });
      br.set(p(1, 'یک یعنی', .6) * (1 - p(3, 0, .5)), 590, 176, 224); chipAt(one, 380, 262, p(1, 'یک یعنی', .5) * (1 - p(3, 0, .5)));
      /* ۲: سه خانه */
      var a2 = p(2, 0, .6);
      put(eqL, 230, 330, a2, 1); boxes.forEach(function (b, k) { pop(b, BX[k], 330, p(2, 'سه عدد', .5, k * .04)); }); plus.forEach(function (e, k) { put(e, (BX[k] + BX[k + 1]) / 2, 330, p(2, 'سه عدد', .5), 1); });
      chipAt(dif, 460, 410, p(2, 'هیچ دو', .5) * (1 - p(3, 0, .5)));
      /* مقدارها */
      var NV = [['پنج دهم.', 'سه دهم.', 'دو دهم.'], null, null];
      vals.forEach(function (row, r) { row.forEach(function (e, k) {
        var a = r === 0 ? p(3, NV[0][k], .8) * (1 - re5) : r === 1 ? re5 * (1 - re6) : re6 * (1 - p(6, 'امتحان کن', .5));
        var fx = r === 0 ? SB.X(segL[k].x) : BX[k], fy = r === 0 ? 250 : 330;
        if (r === 0 && a > 0 && a < 1) { op(e, 1); flyTo(e, fx, fy, BX[k], 330, a, 50); } else put(e, BX[k], 330, a >= 1 || r > 0 ? a : 0, 1);
        if (r === 0 && re5 >= 1 && p(6, 'امتحان کن', .5) > 0) put(e, BX[k], 330, p(6, 'امتحان کن', .5), 1);
      }); });
      segL.forEach(function (q, k) { put(q.e, SB.X(q.x), 250, p(3, NV[0][k], .5) * (1 - re5), 1); });
      /* ۴ */
      chipAt(s1, 240, 420, p(4, 'هشت دهم', .5) * (1 - p(5, 0, .5))); chipAt(s2, 520, 420, p(4, 'یعنی یک', .5) * (1 - p(5, 0, .5))); chipAt(full, 380, 120, p(4, 'نوار کامل', .5) * (1 - p(5, 0, .5)));
      /* ۵ */
      chipAt(o1, 200, 420, p(5, 'یک دهم، چهار', .5) * (1 - p(6, 0, .5))); chipAt(o2, 565, 420, p(5, 'پانزده صدم', .5) * (1 - p(6, 0, .5)));
      /* ۶ */
      chipAt(bad, 380, 420, p(6, 'مثل هم‌اند', .5) * (1 - p(6, 'امتحان کن', .5))); pop(xx, 660, 330, p(6, 'مثل هم‌اند', .5) * (1 - p(6, 'امتحان کن', .5)));
      chipAt(ans, 420, 440, p(6, 'امتحان کن', .6));
      thk(x, sh, 640, 260);
      bAt(bs, 380, 200, t, x, 4, W(4, 'نوار کامل'));
    };
  };

  /* ───────── ص۱۴۶ تمرین ۱: خانه‌های خالی دو تفریق ───────── */
  A.blank1 = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['جاهای خالی را پر کنید', 0, W(0, 'جاهای خالی')], ['اول دو تفریق سمت راست', 0, W(0, 'سمت راست')]], gap: 330, cs: 21 }), L = Q.layer;
    var T1 = colSub(sv, L, { x: 250, y: 125, cw: 72, hh: 32, rh: 50, cols: ['دهگان', 'یکان', 'دهم', 'صدم'], dot: 1, rows: ['10.42', '5.27'], res: '5.15', fs: 30, rcol: [BLUE, ORA], hs: 15, bs: 17 });
    var B1 = [blankE(L), blankE(L), blankE(L)], tk1 = tokE(sv, L, '+10'), h10 = halo(L, PNK, 4);
    var c2 = [eqc(sv, L, '? − 7 = 5', PNK, 21), eqc(sv, L, '9 − 7 = 2', RED, 20), eqc(sv, L, '12 − 7 = 5', GRN, 21)], x9 = cross(L, .6);
    var c3 = eqc(sv, L, '3 − 2 = 1', GRN, 21), c4 = eqc(sv, L, '10 − ? = 5', PNK, 21), c4b = eqc(sv, L, '5 + 5 = 10', GRN, 21);
    var k1 = eqc(sv, L, '5.15 + 5.27 = 10.42', GRN, 21), ok1 = tick(L, .7);
    var T2 = colSub(sv, L, { x: 290, y: 125, cw: 72, hh: 32, rh: 50, cols: ['یکان', 'دهم', 'صدم'], dot: 0, rows: ['3.76', '2.3'], res: '1.46', fs: 30, rcol: [BLUE, ORA], hs: 15 });
    var B2 = [blankE(L), blankE(L), blankE(L)];
    var z2 = eqc(sv, L, '2.3 = 2.30', GRN, 21), c7 = [eqc(sv, L, '6 − 0 = 6', GRN, 20), eqc(sv, L, '? − 3 = 4', PNK, 20), eqc(sv, L, '4 + 3 = 7', GRN, 20), eqc(sv, L, '3 − 2 = 1', GRN, 20)];
    var k2 = eqc(sv, L, '3.76 − 2.3 = 1.46', GRN, 23), k2b = eqc(sv, L, '1.46 + 2.30 = 3.76', GRN, 20), ok2 = tick(L, .7);
    var thk = think(sv, L), bs = K.burst(L, 18);
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x), clk = x.clk;
      var o6 = 1 - p(6, 0, .6), a1 = p(1, 0, .6) * o6;
      T1.set(a1, a1, [a1, a1], null, a1);
      var rv = [p(2, 'خانهٔ خالی بالا', .8), p(4, 'خانهٔ خالی پایین', .8), p(3, 'خانهٔ خالی حاصل', .8)];
      [[0, 3, 0], [1, 1, 1]].forEach(function (q) { var r = rv[q[2]] * o6; if (r > 0) revealD(T1, q[0], q[1], r); else op(T1.D[q[0]][q[1]], 0); });
      T1.out(1, a1); fillc(T1.R[1], INK); T1.out(3, a1); fillc(T1.R[3], INK);
      if (rv[2] > 0) revealD(T1, 2, 2, rv[2] * o6); else op(T1.R[2], 0);
      blankAt(B1[0], T1.X(3), T1.Y(0), p(1, 'جای خالی صدم', .5) * o6, rv[0], clk); blankAt(B1[1], T1.X(1), T1.Y(1), p(1, 'منهای جای خالی', .5) * o6, rv[1], clk); blankAt(B1[2], T1.X(2), T1.Y(2), p(1, 'پنج و جای خالی', .5) * o6, rv[2], clk);
      hlMax(T1, [[3, p(2, 0, .4) * (1 - p(3, 0, .4)) * o6], [2, p(3, 0, .4) * (1 - p(4, 0, .4)) * o6]]);
      var hA = p(4, 0, .5) * (1 - p(5, 0, .5)) * o6; if (hA > 0) haloAt(h10, (T1.X(0) + T1.X(1)) / 2, T1.Y(0), 140, 50, hA); else op(h10, 0);
      chipAt(c2[0], 400, 420, p(2, 'چه رقمی', .5) * (1 - p(2, 'حتی نه', .4))); chipAt(c2[1], 400, 420, p(2, 'حتی نه', .5) * (1 - p(2, 'پس رقم بالا', .4))); pop(x9, 500, 420, p(2, 'فقط دو', .5) * (1 - p(2, 'پس رقم بالا', .4)));
      chipAt(c2[2], 400, 420, p(2, 'دوازده منهای', .5) * (1 - p(3, 0, .4)));
      T1.bor(2, p(2, 'از دهم قرض', .8) * o6, '3', 0); tokFly(tk1, T1, 2, 3, p(2, 'از دهم قرض', 1.2, .03) * o6); T1.bor(3, p(2, 'خانهٔ خالی بالا', .8, .05) * o6, '12', 0);
      chipAt(c3, 400, 420, p(3, 'سه منهای دو', .5) * (1 - p(4, 0, .4)));
      chipAt(c4, 400, 420, p(4, 'ده منهای چه', .5) * (1 - p(4, 'چون پنج', .4))); chipAt(c4b, 400, 420, p(4, 'چون پنج', .5) * (1 - p(5, 0, .4)));
      chipAt(k1, 380, 420, p(5, 0, .6) * o6); pop(ok1, 560, 420, p(5, 'درست است', .5) * o6);
      /* تفریق دوم */
      var a6 = p(6, 0, .6);
      T2.set(a6, a6, [a6, a6], [0, p(6, 'دو و سی صدم', .6)], a6);
      var rw = [p(7, 'هفت؛ چون', .8), p(7, 'دو، یک', .8), p(7, 'رقم صدم حاصل', .8)];
      if (rw[0] > 0) revealD(T2, 0, 1, rw[0]); else op(T2.D[0][1], 0);
      T2.out(1, a6); fillc(T2.R[1], INK);
      if (rw[1] > 0) revealD(T2, 2, 0, rw[1]); else op(T2.R[0], 0);
      if (rw[2] > 0) revealD(T2, 2, 2, rw[2]); else op(T2.R[2], 0);
      blankAt(B2[0], T2.X(1), T2.Y(0), a6, rw[0], clk); blankAt(B2[1], T2.X(0), T2.Y(2), a6, rw[1], clk); blankAt(B2[2], T2.X(2), T2.Y(2), a6, rw[2], clk);
      chipAt(z2, 400, 420, p(6, 'دو و سی صدم', .5) * (1 - p(7, 0, .4)));
      hlMax(T2, [[2, p(7, 0, .4) * (1 - p(7, 'دهم:', .4))], [1, p(7, 'دهم:', .4) * (1 - p(7, 'یکان:', .4))], [0, p(7, 'یکان:', .4) * (1 - p(8, 0, .4))]]);
      chipAt(c7[0], 400, 420, p(7, 0, .5) * (1 - p(7, 'دهم:', .4))); chipAt(c7[1], 400, 420, p(7, 'دهم:', .5) * (1 - p(7, 'هفت؛ چون', .4)));
      chipAt(c7[2], 400, 420, p(7, 'هفت؛ چون', .5) * (1 - p(7, 'یکان:', .4))); chipAt(c7[3], 400, 420, p(7, 'یکان:', .5) * (1 - p(8, 0, .4)));
      chipAt(k2, 380, 410, p(8, 0, .6)); chipAt(k2b, 340, 465, p(8, 'امتحان', .6)); pop(ok2, 520, 465, p(8, 'درست است', .5));
      thk(x, sh, 640, 250);
      bAt(bs, T1.X(2), T1.Y(2), t, x, 3, W(3, 'خانهٔ خالی حاصل'));
    };
  };

  /* ───────── تمرین ۱: خانه‌های خالی دو جمع ───────── */
  A.blank2 = function (sv, cx) {
    var W = Wm(cx), bd = K.board(sv), AR = K.art(sv, cx.art, cx.artBook ? { book: 1 } : null), L = g(sv);
    var J1 = colAdd(sv, L, { x: 225, y: 125, cw: 70, hh: 32, rh: 50, cols: ['دهگان', 'یکان', 'دهم', 'صدم', 'هزارم'], dot: 1, rows: ['14.552', '0.733'], res: '15.285', fs: 30, rcol: [BLUE, ORA], hs: 15 });
    var B1 = [0, 1, 2, 3, 4].map(function () { return blankE(L); });
    var from = pc(sv, L, 'از کوچک‌ترین ستون', ORA, '#fff', 19), sweep = halo(L, ORA, 3.5);
    var c2 = [eqc(sv, L, '2 + 3 = 5', GRN, 20), eqc(sv, L, '5 + 3 = 8', GRN, 20)], c3 = eqc(sv, L, '5 + 7 = 12', GRN, 21), c4 = eqc(sv, L, '4 + 0 + 1 = 5', GRN, 20);
    var k1 = eqc(sv, L, '15.285 − 0.733 = 14.552', GRN, 20), ok1 = tick(L, .7);
    var J2 = colAdd(sv, L, { x: 260, y: 125, cw: 70, hh: 32, rh: 50, cols: ['دهگان', 'یکان', 'دهم', 'صدم'], dot: 1, rows: ['12.39', '4.66'], res: '17.05', fs: 30, rcol: [BLUE, ORA], hs: 15 });
    var B2 = [0, 1, 2, 3].map(function () { return blankE(L); });
    var c6 = eqc(sv, L, '9 + 6 = 15', GRN, 20), c7 = eqc(sv, L, '4 + 6 = 10', GRN, 20), c8 = [eqc(sv, L, '3 + 4 = 7', GRN, 20)];
    var ans = eqc(sv, L, '12.39 + 4.66 = 17.05', GRN, 23), bs = K.burst(L, 18);
    return function (t, P, x) {
      var p = PPf(P, W), clk = x.clk; bd.set(x.clk); AR.set(0, t);
      var o5 = 1 - p(5, 0, .6), a1 = p(1, 0, .6) * o5;
      chipAt(from, 400, 420, p(0, 'کوچک‌ترین', .5) * (1 - p(1, 0, .5)));
      var sw = p(0, 'کوچک‌ترین', 2.4) * (1 - p(1, 0, .3)); if (sw > 0 && sw < 1) haloAt(sweep, J1.X(4 - Math.min(4, Math.floor(sw * 5))), 230, 68, 200, glow(sw) * 1.3); else op(sweep, 0);
      J1.set(p(0, 0, .6) * o5, p(0, 0, .6) * o5, [a1, a1], null, a1);
      /* خانه‌های خالی: [ردیف, ستون, آشکار] */
      var R1 = [[0, 3, p(2, 'پنج.', .8)], [1, 2, p(3, 'خانهٔ خالی، هفت', .8)], [1, 4, p(2, 'سه. صدم', .8)], [2, 0, p(4, 'دهگان: یک', .8)], [2, 1, p(4, 'آمده، پنج', .8)]];
      R1.forEach(function (q, k) { var r = q[2] * o5; if (r > 0) revealD(J1, q[0], q[1], r); else op(q[0] < 2 ? J1.D[q[0]][q[1]] : J1.R[q[1]], 0); blankAt(B1[k], J1.X(q[1]), J1.Y(q[0]), a1, q[2], clk); });
      [2, 3, 4].forEach(function (c) { J1.out(c, a1); fillc(J1.R[c], INK); });
      J1.carry(2, p(3, 'یکی به یکان', 1.1) * o5);
      hlMax(J1, [[4, p(2, 0, .4) * (1 - p(2, 'صدم:', .4))], [3, p(2, 'صدم:', .4) * (1 - p(3, 0, .4))], [2, p(3, 0, .4) * (1 - p(4, 0, .4))], [1, p(4, 0, .4) * (1 - p(4, 'دهگان', .4))], [0, p(4, 'دهگان', .4) * (1 - p(4, 'حاصل', .4))]].map(function (q) { return [q[0], q[1] * o5]; }));
      chipAt(c2[0], 400, 420, p(2, 'سه. صدم', .5) * (1 - p(2, 'صدم:', .4))); chipAt(c2[1], 400, 420, p(2, 'پنج.', .5) * (1 - p(3, 0, .4)));
      chipAt(c3, 400, 420, p(3, 'دوازده', .5) * (1 - p(4, 0, .4))); chipAt(c4, 400, 420, p(4, 0, .5) * (1 - p(4, 'امتحان', .4)));
      chipAt(k1, 380, 420, p(4, 'امتحان', .6) * o5); pop(ok1, 600, 420, p(4, 'درست است', .5) * o5);
      /* جمع دوم */
      var a5 = p(5, 0, .6);
      J2.set(a5, a5, [a5, a5], null, a5);
      var R2 = [[1, 1, p(8, 'چهار. دهگان', .8)], [1, 2, p(7, 'شش؛', .8)], [2, 0, p(8, 'دهگان: یک', .8)], [2, 3, p(6, 'رقم صدم حاصل', .8)]];
      R2.forEach(function (q, k) { if (q[2] > 0) revealD(J2, q[0], q[1], q[2]); else op(q[0] < 2 ? J2.D[q[0]][q[1]] : J2.R[q[1]], 0); blankAt(B2[k], J2.X(q[1]), J2.Y(q[0]), p(5, 'جای خالی', .5, k * .03), q[2], clk); });
      J2.out(1, a5); fillc(J2.R[1], INK); J2.out(2, a5); fillc(J2.R[2], INK);
      J2.carry(3, p(6, 'یکی به دهم', 1.1)); J2.carry(2, p(7, 'یکی به یکان', 1.1));
      hlMax(J2, [[3, p(6, 0, .4) * (1 - p(7, 0, .4))], [2, p(7, 0, .4) * (1 - p(8, 0, .4))], [1, p(8, 0, .4) * (1 - p(8, 'دهگان', .4))], [0, p(8, 'دهگان', .4) * (1 - p(8, 'پس دوازده', .4))]]);
      chipAt(c6, 400, 420, p(6, 0, .5) * (1 - p(7, 0, .4))); chipAt(c7, 400, 420, p(7, 'چهار به اضافهٔ', .5) * (1 - p(8, 0, .4)));
      chipAt(c8[0], 400, 420, p(8, 'سه به اضافهٔ', .5) * (1 - p(8, 'پس دوازده', .4)));
      chipAt(ans, 400, 420, p(8, 'پس دوازده', .6));
      bAt(bs, J2.X(1), J2.Y(2), t, x, 8, W(8, 'پس دوازده'));
    };
  };

  /* ───────── تمرین ۲: ماشین‌های منهای ۱٫۹ ───────── */
  A.machines = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['هر ماشین: منهای ۱٫۹', 0, W(0, 'منهای یک و نه')], ['شروع: ۱۷٫۶', 0, W(0, 'حدس')]], gap: 280 }), L = Q.layer;
    var NX = [56, 214, 372, 530, 688], MX = [135, 293, 451, 609], Y0 = 150;
    var M = MX.map(function () { return machE(sv, L, '−1.9'); }), ar = MX.map(function () { return [ln(L, ORA, 2.5), ln(L, ORA, 2.5)]; });
    var NV = ['17.6', '15.7', '13.8', '11.9', '10'].map(function (s, k) { return eqc(sv, L, s, k ? GRN : INK, k === 4 ? 22 : 19); });
    /* ۱: محور ۱ تا ۲ */
    var ax = axisN(L, { x0: 150, x1: 630, y: 320, n: 10, major: 10, labs: function (k) { return k === 0 ? '1' : k === 10 ? '2' : null; }, size: 22 });
    var d19 = dotE(L, PNK, 8), l19 = nl(L, '1.9', PNK, 22), sF = ln(L, '#868e96', 3), sN = ln(L, PNK, 6), lF = pc(sv, L, '۰٫۹ فاصله', '#868e96', '#fff', 15), lN = pc(sv, L, '۰٫۱', PNK, '#fff', 15), near = pc(sv, L, '۱٫۹ به ۲ نزدیک‌تر است', PNK, '#fff', 18);
    /* ۲: حدس روی محور ۸ تا ۱۸ */
    var ax2 = axisN(L, { x0: 110, x1: 670, y: 340, n: 10, major: 2, labs: function (k) { return k % 2 ? null : String(k + 8); }, size: 18 });
    var hp = hops(L, 4, ORA, function () { return '≈2'; }), g8 = eqc(sv, L, '17.6 − 8 = 9.6', PUR, 20), g10 = pc(sv, L, 'حدس: حدود ۱۰', PUR, '#f3f0ff', 16);
    /* ۳ تا ۶: تفریق ستونی هر ماشین */
    var cfg = function (r, res) { return colSub(sv, L, { x: 270, y: 222, cw: 70, hh: 28, rh: 42, cols: ['دهگان', 'یکان', 'دهم'], dot: 1, rows: r, res: res, fs: 26, rcol: [BLUE, ORA], hs: 14, bs: 16, bx: 13 }); };
    var C = [cfg(['17.6', '1.9'], '15.7'), cfg(['15.7', '1.9'], '13.8'), cfg(['13.8', '1.9'], '11.9'), cfg(['11.9', '1.9'], '10.0')];
    var TK = [0, 1, 2].map(function () { return tokE(sv, L, '+10'); });
    var BR = [['6', '16', 'از یکان قرض', 'شانزده منهای'], ['4', '17', 'هفده دهم', 'هفده دهم'], ['2', '18', 'هجده دهم', 'هجده دهم']];
    var OUT = [['نه، هفت', 'یک، پنج', 'پانزده و هفت'], ['هشت دهم؛', 'سیزده.', 'سیزده.'], ['نه دهم؛', 'یازده.', 'یازده.'], ['صفر؛', 'یک، ده', 'یک، ده']];
    var cc = [eqc(sv, L, '16 − 9 = 7', GRN, 19), eqc(sv, L, '17 − 9 = 8', GRN, 19), eqc(sv, L, '18 − 9 = 9', GRN, 19), eqc(sv, L, '9 − 9 = 0', GRN, 19)];
    var same = pc(sv, L, 'همان که کتاب نوشته', GRN, '#fff', 16), ten = pc(sv, L, 'درست ۱۰!', GRN, '#fff', 20);
    /* ۷: راه زرنگ */
    var z1 = eqc(sv, L, '4 × 2 = 8', ORA, 20), z2 = eqc(sv, L, '4 × 0.1 = 0.4', BLUE, 20), z3 = eqc(sv, L, '17.6 − 8 + 0.4 = 10', GRN, 23);
    var thk = think(sv, L), bs = K.burst(L, 18);
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x), sp = function (i, a, b, d) { return spanT(cx, t, x, i, a, b, d); };
      put(NV[0], NX[0], Y0, p(1, 0, .5), 1);
      M.forEach(function (m, k) {
        var a = p(1, 0, .5, 0) * cl(p(1, 0, .6 + k * .15)), run = p(3 + k, 0, 1.4), glw = p(7, 'هر بار دو', .5) * (1 - p(7, 'هفده و شش دهم منهای هشت', .5));
        pop(m, MX[k], Y0, a * (1 + .08 * glw * Math.sin(x.clk * 6 + k))); if (run > 0 && run < 1) m.gear.setAttribute('transform', 'translate(0 -7) rotate(' + (run * 360).toFixed(0) + ')');
        lnSet(ar[k][0], a, NX[k] + 30, Y0, MX[k] - 32, Y0); lnSet(ar[k][1], a, MX[k] + 32, Y0, NX[k + 1] - 30, Y0);
        put(NV[k + 1], NX[k + 1], Y0, p(3 + k, OUT[k][2], .6, .03), 1);
      });
      /* ۱ */
      var o2 = 1 - p(2, 0, .5), a1 = p(1, 0, .7) * o2;
      ax.set(a1, a1, a1);
      put(d19, ax.X(9), 320, p(1, 'یک و نه دهم', .5) * o2, 1); put(l19, ax.X(9), 280, p(1, 'یک و نه دهم', .5) * o2, 1);
      lnSet(sN, p(1, 'با دو فاصله', .6) * o2, ax.X(9), 365, ax.X(10), 365); chipAt(lN, ax.X(9.5) + 24, 395, p(1, 'با دو فاصله', .5) * o2);
      lnSet(sF, p(1, 'نه دهم با یک', .8) * o2, ax.X(9), 365, ax.X(0), 365); chipAt(lF, ax.X(4.5), 395, p(1, 'نه دهم با یک', .5) * o2);
      chipAt(near, 380, 450, p(1, 'نزدیک‌تر', .5) * o2);
      /* ۲ */
      var o3 = 1 - p(3, 0, .5);
      ax2.set(p(2, 0, .6) * o3, p(2, 0, 1) * o3, p(2, 0, 1) * o3);
      hp.set(sp(2, 'هر کدام', 'یعنی روی هم', 2) * 4, function (k) { return ax2.X(9.6 - 2 * k); }, 340, 4, o3, 26);
      chipAt(g8, 380, 430, p(2, 'هفده و شش دهم منهای هشت', .5) * o3); chipAt(g10, 640, 76, p(2, 'حدود ده', .5));
      /* ۳ تا ۶ */
      C.forEach(function (T1, k) {
        var i = 3 + k, of = 1 - p(i + 1, 0, .5), a = p(i, 0, .6) * of;
        T1.set(a, a, [p(i, 0, 1) * of, p(i, 'منهای یک و نه', 1) * of], null, a);
        if (k < 3) { T1.bor(1, p(i, BR[k][2], .8) * of, BR[k][0], 0); tokFly(TK[k], T1, 1, 2, p(i, BR[k][2], 1.2, .02) * of); T1.bor(2, p(i, BR[k][3], .8, .02) * of, BR[k][1], 0); }
        hlMax(T1, [[2, p(i, k ? BR[Math.min(k, 2)][2] : 'دهم:', .4) * (1 - p(i, OUT[k][0], .4, .04))], [1, p(i, OUT[k][0], .4, .04) * (1 - p(i, OUT[k][2], .4, .04))]].map(function (q) { return [q[0], q[1] * of]; }));
        T1.out(2, p(i, OUT[k][0], .6) * of); T1.out(1, p(i, OUT[k][1], .6) * of); T1.out(0, p(i, OUT[k][2], .6) * of);
        if (k === 3) { op(T1.R[0], p(i, OUT[k][2], .6) * of > 0 ? .9 : 0); }
        chipAt(cc[k], 380, 430, p(i, k ? BR[Math.min(k, 2)][2] : 'شانزده', .5) * (1 - p(i, OUT[k][1], .5)) * (k === 3 ? 0 : 1));
      });
      chipAt(cc[3], 380, 430, p(6, 'نه دهم منهای', .5) * (1 - p(6, 'یک، ده', .5)));
      chipAt(same, 600, 260, p(3, 'همان که کتاب', .5) * (1 - p(4, 0, .5))); chipAt(ten, 600, 260, p(6, 'درست ده', .6) * (1 - p(7, 0, .5)));
      /* ۷ */
      chipAt(z1, 250, 300, p(7, 'چهار بار دو', .5)); chipAt(z2, 500, 300, p(7, 'چهار بار یک دهم', .5)); chipAt(z3, 380, 380, p(7, 'هفده و شش دهم منهای هشت', .6));
      thk(x, sh, 640, 260);
      bAt(bs, NX[4], Y0, t, x, 6, W(6, 'درست ده'));
    };
  };

  /* ───────── تمرین ۳: هرم‌ها ───────── */
  A.pyramid = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['هر خانه = جمع دو خانهٔ زیرش', 0, W(0, 'هر خانهٔ بالایی')], ['دو هرم', 0, W(0, 'جدول‌ها را')]], gap: 300 }), L = Q.layer;
    var R = pyr(sv, L, 4, 64, 40, 560, 450, 6), Lp = pyr(sv, L, 4, 64, 40, 205, 450, 6);
    var RV = [['0.87', '0.78', '1', '0.69'], ['1.65', '1.78', '1.69'], ['3.43', '3.47'], ['6.9']];
    var LV = [['5.9', '4.7', '2.3', '6.5'], ['10.6', '7', '8.8'], ['17.6', '15.8'], ['33.4']], LB = { '0,3': 1, '1,1': 1, '2,1': 1 };
    var BLK = [blankE(L, 50, 34), blankE(L, 50, 34), blankE(L, 50, 34)], BKEY = [[0, 3], [1, 1], [2, 1]];
    var j1 = ln(L, ORA, 3), j2 = ln(L, ORA, 3), jp = nl(L, '+', ORA, 20);
    var SR = [[1, 2, 2, 0, 'یک، یک و شصت', '0.69 + 1 = 1.69'], [1, 1, 2, 'یک و هفتاد و هشت صدم، یک', 'صدم، یک و هفتاد و هشت صدم.', '1 + 0.78 = 1.78'], [1, 0, 2, 'هفتاد و هشت صدم و هشتاد', 'یعنی یک و شصت', '0.78 + 0.87 = 1.65'],
      [2, 1, 3, 'ردیف بعد', 'سه و چهل و هفت', '1.69 + 1.78 = 3.47'], [2, 0, 3, 'یک و هفتاد و هشت صدم و یک و شصت', 'سه و چهل و سه', '1.78 + 1.65 = 3.43'], [3, 0, 4, 'بالای هرم', 'شش و نه دهم', '3.47 + 3.43 = 6.90']];
    SR[0] = [1, 2, 2, 'شصت و نه صدم و یک', 'یک، یک و شصت', '0.69 + 1 = 1.69'];
    var SC = SR.map(function (q) { return eqc(sv, L, q[5], GRN, 20); });
    var TOP = colAdd(sv, L, { x: 300, y: 112, cw: 54, hh: 24, rh: 32, cols: ['یکان', 'دهم', 'صدم'], dot: 0, rows: ['3.47', '3.43'], res: '6.90', fs: 22, hs: 12, rcol: [BLUE, ORA] });
    var lc = eqc(sv, L, '4.7 + 2.3 = 7', GRN, 20), q6 = eqc(sv, L, '? + 2.3 = 8.8', PNK, 21);
    var SUB = colSub(sv, L, { x: 320, y: 112, cw: 56, hh: 24, rh: 32, cols: ['یکان', 'دهم'], dot: 0, rows: ['8.8', '2.3'], res: '6.5', fs: 22, hs: 12, rcol: [BLUE, ORA] });
    var k7 = [eqc(sv, L, '5.9 + 4.7 = 10.6', GRN, 19), eqc(sv, L, '10.6 + 7 = 17.6', GRN, 19), eqc(sv, L, '7 + 8.8 = 15.8', GRN, 19)], t7 = [tick(L, .55), tick(L, .55)];
    var k8 = eqc(sv, L, '17.6 + 15.8 = 33.4', GRN, 21), t8 = tick(L, .7), fit = pc(sv, L, 'همه چیز جور درآمد!', GRN, '#fff', 18);
    var thk = think(sv, L), bs = K.burst(L, 20);
    function join(Pm, r, k, a) { if (a <= 0) { op(j1, 0); op(j2, 0); op(jp, 0); return; } var c = Pm[r][k], d1 = Pm[r - 1][k], d2 = Pm[r - 1][k + 1]; lnSet(j1, a, d1.x, d1.y - 18, c.x - 8, c.y + 18); lnSet(j2, a, d2.x, d2.y - 18, c.x + 8, c.y + 18); put(jp, c.x, (c.y + d1.y) / 2, a, 1); }
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x);
      var jA = null;
      /* هرم راست */
      R.forEach(function (row, r) { row.forEach(function (c, k) {
        var aBox = p(1, 0, .4, 0) * cl(p(1, 0, .4 + r * .15)), s = '', col = INK;
        if (r === 0) { if (p(1, 'پایین از راست', .3, (3 - k) * .06) > 0) s = RV[0][k]; }
        else SR.forEach(function (q) { if (q[0] === r && q[1] === k && p(q[2], q[4], .3) > 0) { s = RV[r][k]; col = GRN; } });
        cellSet(c, aBox, s, col);
      }); });
      SR.forEach(function (q, j) {
        var nx = SR[j + 1], a = p(q[2], q[3], .4) * (1 - (nx ? p(nx[2], nx[3], .4) : p(5, 0, .4)));
        if (a > 0) jA = [R, q[0], q[1], a];
        chipAt(SC[j], 380, j === 5 ? 290 : 160, a * (j === 5 ? 0 : 1));
      });
      var aT = p(4, 0, .6) * (1 - p(5, 0, .5));
      TOP.set(aT, aT, [aT, aT], null, aT); TOP.out(2, p(4, 'صفر می‌نویسیم', .6) * (1 - p(5, 0, .5))); TOP.carry(2, p(4, 'یکی می‌بریم', 1.1) * (1 - p(5, 0, .5)));
      TOP.out(1, p(4, 'حاصل', .6) * (1 - p(5, 0, .5))); TOP.out(0, p(4, 'حاصل', .6, .03) * (1 - p(5, 0, .5)));
      /* هرم چپ */
      var rvL = { '1,1': p(5, 'جمعشان، هفت', .8), '0,3': p(6, 'شش و پنج دهم.', .8), '2,1': p(7, 'پانزده و هشت دهم', .8) };
      Lp.forEach(function (row, r) { row.forEach(function (c, k) {
        var aBox = p(5, 0, .4, 0) * cl(p(5, 0, .4 + r * .15)), key = r + ',' + k, s = LB[key] ? (rvL[key] > 0 ? LV[r][k] : '') : (aBox > 0 ? LV[r][k] : '');
        cellSet(c, aBox, s, LB[key] ? GRN : INK);
      }); });
      BKEY.forEach(function (q, j) { var c = Lp[q[0]][q[1]]; blankAt(BLK[j], c.x, c.y, p(5, 0, .6, .04), rvL[q[0] + ',' + q[1]], x.clk); });
      if (p(5, 'بالای چهار', .4) > 0 && p(6, 0, .4) < 1) jA = [Lp, 1, 1, p(5, 'بالای چهار', .4) * (1 - p(6, 0, .4))];
      chipAt(lc, 380, 160, p(5, 'جمعشان', .5) * (1 - p(6, 0, .5)));
      var a6 = p(6, 'هشت و هشت دهم، جمع', .5) * (1 - p(7, 0, .5)); if (a6 > 0) jA = [Lp, 1, 2, a6];
      chipAt(q6, 560, 160, p(6, 'چه عددی', .5) * (1 - p(7, 0, .5)));
      var aS = p(6, 'باید تفریق', .6) * (1 - p(7, 0, .5));
      SUB.set(aS, aS, [aS, aS], null, aS); SUB.out(1, p(6, 'شش و پنج دهم.', .6, -.04) * (1 - p(7, 0, .5))); SUB.out(0, p(6, 'شش و پنج دهم.', .6) * (1 - p(7, 0, .5)));
      /* ۷ و ۸: امتحان */
      var a71 = p(7, 0, .4) * (1 - p(7, 'ده و شش دهم و هفت', .4)), a72 = p(7, 'ده و شش دهم و هفت', .4) * (1 - p(7, 'خانهٔ دیگر', .4)), a73 = p(7, 'خانهٔ دیگر', .4) * (1 - p(8, 0, .4));
      if (a71 > 0) jA = [Lp, 1, 0, a71]; if (a72 > 0) jA = [Lp, 2, 0, a72]; if (a73 > 0) jA = [Lp, 2, 1, a73];
      chipAt(k7[0], 300, 160, p(7, 0, .5) * (1 - p(8, 0, .5))); pop(t7[0], 420, 160, p(7, 'درست است', .5) * (1 - p(8, 0, .5)));
      chipAt(k7[1], 300, 215, p(7, 'ده و شش دهم و هفت', .5) * (1 - p(8, 0, .5))); pop(t7[1], 420, 215, p(7, 'این هم درست', .5) * (1 - p(8, 0, .5)));
      chipAt(k7[2], 560, 190, p(7, 'خانهٔ دیگر', .5) * (1 - p(8, 0, .5)));
      if (p(8, 0, .4) > 0) jA = [Lp, 3, 0, p(8, 0, .4)];
      chipAt(k8, 360, 170, p(8, 0, .6)); pop(t8, 510, 170, p(8, 'درست همان', .5)); chipAt(fit, 380, 230, p(8, 'جور درآمد', .6));
      if (jA) join(jA[0], jA[1], jA[2], jA[3]); else join(R, 1, 0, 0);
      thk(x, sh, 640, 250);
      bAt(bs, Lp[3][0].x, Lp[3][0].y, t, x, 8, W(8, 'درست همان'));
    };
  };

  /* ───────── تمرین ۴: مسابقهٔ شنا ───────── */
  A.swim = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['گروه تلاش و گروه امید', 0, W(0, 'گروه تلاش')], ['زمان کمتر برنده است', 0, W(0, 'زمان کمتری')]], gap: 330, cs: 21 }), L = Q.layer;
    var lanes = [0, 1].map(function (k) { var l = K.rr(L, 150, 190 + k * 80, 500, 46, 12, k ? '#e7f5ff' : '#fff4e6', k ? BLUE : ORA, 2.5); op(l, 0); return l; });
    var sw = [swimmer(L, ORA), swimmer(L, BLUE)], ln1 = [pc(sv, L, 'تلاش', ORA, '#fff', 16), pc(sv, L, 'امید', BLUE, '#fff', 16)], fin = ln(L, RED, 4, '8 6'), less = pc(sv, L, 'زمان کمتر = برنده', GRN, '#fff', 19);
    var cf = function (x0, rows, res, col) { return colAdd(sv, L, { x: x0, y: 112, cw: 54, hh: 26, rh: 34, cols: ['دهگان', 'یکان', 'دهم', 'صدم'], dot: 1, rows: rows, res: res, fs: 22, hs: 12, rcol: [col, col, col, col] }); };
    var TA = cf(196, ['20.03', '11.18', '14.09', '12.45'], '57.75', ORA), TB = cf(476, ['18.5', '12.36', '10.2', '15.17'], '56.23', BLUE);
    var hA = pc(sv, L, 'گروه تلاش', ORA, '#fff4e6', 16), hB = pc(sv, L, 'گروه امید', BLUE, '#e7f5ff', 16);
    var gA = eqc(sv, L, '20 + 11 + 14 + 12 = 57', PUR, 18), gB = eqc(sv, L, '18 + 12 + 10 + 15 = 55', PUR, 18);
    var cA = [eqc(sv, L, '3 + 8 + 9 + 5 = 25', ORA, 17), eqc(sv, L, '0 + 1 + 0 + 4 + 2 = 7', ORA, 17)], cB = [eqc(sv, L, '0 + 6 + 0 + 7 = 13', BLUE, 17), eqc(sv, L, '5 + 3 + 2 + 1 + 1 = 12', BLUE, 17)];
    var bA = nl(L, '57.75', ORA, 40), bB = nl(L, '56.23', BLUE, 40), gt = nl(L, '<', INK, 40), win = pc(sv, L, 'امید زودتر رسید ، برنده!', BLUE, '#fff', 19), star = S(L, 'path', { d: 'M0 -26 L7 -8 L26 -8 L11 4 L16 23 L0 12 L-16 23 L-11 4 L-26 -8 L-7 -8 Z', fill: GOLD, stroke: '#e8a400', 'stroke-width': 2 }); op(star, 0);
    var D = colSub(sv, L, { x: 250, y: 130, cw: 66, hh: 30, rh: 46, cols: ['دهگان', 'یکان', 'دهم', 'صدم'], dot: 1, rows: ['57.75', '56.23'], res: '01.52', fs: 28, rcol: [ORA, BLUE], hs: 14 });
    var dS = [[3, 'سه، دو', 'صدم:'], [2, 'دو، پنج', 'دهم:'], [1, 'شش، یک', 'یکان:'], [0, 'پنج، صفر', 'دهگان:']];
    var dif = eqc(sv, L, '57.75 − 56.23 = 1.52', GRN, 22), chk = eqc(sv, L, '1.52 + 56.23 = 57.75', GRN, 20), tk = tick(L, .7), ans = pc(sv, L, 'امید با ۱٫۵۲ ثانیه اختلاف برنده شد', GRN, '#fff', 19);
    var thk = think(sv, L), bs = K.burst(L, 20);
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x);
      /* ۱: مسابقه */
      var o2 = 1 - p(2, 0, .5), a1 = p(1, 0, .6) * o2, race = cl(spanT(cx, t, x, 1, 'گروهی برنده', null, 4.5));
      lanes.forEach(function (l) { op(l, a1); }); lnSet(fin, a1, 630, 180, 630, 326);
      sw.forEach(function (s, k) { var u = race * (k ? 1 : .9); op(s, a1); at(s, 180 + 440 * eio(u), 213 + k * 80); s.arm.setAttribute('transform', 'rotate(' + (Math.sin(x.clk * 7 + k) * 40).toFixed(0) + ' 0 0)'); });
      ln1.forEach(function (e, k) { chipAt(e, 112, 213 + k * 80, a1); }); chipAt(less, 400, 400, p(1, 'زمان کمتر', .5) * o2);
      /* ۲ و ۳: تلاش */
      var o6 = 1 - p(6, 0, .6), aA = p(2, 0, .6) * o6;
      TA.set(aA, aA, [0, 1, 2, 3].map(function (r) { return p(2, ['بیست ثانیه', 'یازده و هجده', 'چهارده و نه', 'دوازده و چهل'][r], .9) * o6; }), null, p(2, 'حدس', .5) * o6);
      chipAt(hA, TA.X(0) + 81, 370, aA); chipAt(gA, 380, 420, p(2, 'حدس', .5) * (1 - p(3, 0, .5)));
      setT(TA.Cy[2], '2');
      hlMax(TA, [[3, p(3, 'صدم:', .4) * (1 - p(3, 'دهم:', .4))], [2, p(3, 'دهم:', .4) * (1 - p(3, 'یکان و دهگان', .4))]].map(function (q) { return [q[0], q[1] * o6]; }));
      TA.out(3, p(3, 'پنج را می‌نویسیم', .6) * o6); TA.carry(3, p(3, 'دو به دهم', 1.1) * o6); TA.out(2, p(3, 'دو، هفت', .6) * o6); TA.out(1, p(3, 'یکان و دهگان', .6, .03) * o6); TA.out(0, p(3, 'یکان و دهگان', .6, .03) * o6);
      chipAt(cA[0], 380, 420, p(3, 'صدم:', .5) * (1 - p(3, 'دهم:', .4))); chipAt(cA[1], 380, 420, p(3, 'دهم:', .5) * (1 - p(4, 0, .4)));
      /* ۴ و ۵: امید */
      var aB = p(4, 0, .6) * o6;
      TB.set(aB, aB, [0, 1, 2, 3].map(function (r) { return p(4, ['هجده و پنج', 'دوازده و سی', 'ده و دو', 'پانزده و هفده'][r], .9) * o6; }), [p(4, 'هجده و پنجاه', .5) * o6, 0, p(4, 'ده و بیست', .5) * o6, 0], p(4, 'حدس', .5) * o6);
      chipAt(hB, TB.X(0) + 81, 370, aB); chipAt(gB, 380, 420, p(4, 'حدس', .5) * (1 - p(5, 0, .5)));
      hlMax(TB, [[3, p(5, 0, .4) * (1 - p(5, 'دهم:', .4))], [2, p(5, 'دهم:', .4) * (1 - p(5, 'یکان و دهگان', .4))]].map(function (q) { return [q[0], q[1] * o6]; }));
      TB.out(3, p(5, 'سه را می‌نویسیم', .6) * o6); TB.carry(3, p(5, 'یکی به دهم', 1.1) * o6); TB.out(2, p(5, 'دو را می‌نویسیم', .6) * o6); TB.carry(2, p(5, 'یکی به یکان', 1.1) * o6);
      TB.out(1, p(5, 'و یک، پنجاه و شش', .6) * o6); TB.out(0, p(5, 'و یک، پنجاه و شش', .6) * o6);
      chipAt(cB[0], 380, 420, p(5, 0, .5) * (1 - p(5, 'دهم:', .4))); chipAt(cB[1], 380, 420, p(5, 'دهم:', .5) * (1 - p(6, 0, .4)));
      /* ۶: مقایسه */
      var o7 = 1 - p(7, 0, .5), a6 = p(6, 0, .6) * o7;
      put(bB, 250, 230, a6, 1); put(gt, 380, 230, p(6, 'کمتر از', .5) * o7, 1); put(bA, 510, 230, a6, 1); gt.setAttribute('transform', gt.getAttribute('transform') || '');
      chipAt(win, 380, 320, p(6, 'برنده است', .6) * o7); var sA = p(6, 'برنده است', .6) * o7; if (sA > 0) { op(star, sA); at(star, 250, 170, .8 + .1 * Math.sin(x.clk * 4)); } else op(star, 0);
      /* ۷: اختلاف */
      var a7 = p(7, 0, .6);
      D.set(a7, a7, [a7, a7], null, a7);
      hlMax(D, dS.map(function (q, k) { var nx = dS[k + 1]; return [q[0], p(7, q[2], .4) * (1 - (nx ? p(7, nx[2], .4) : p(7, 'اختلاف: یک', .4)))]; }));
      dS.forEach(function (q) { D.out(q[0], p(7, q[1], .6)); }); if (p(7, 'پنج، صفر', .6) > 0) fillc(D.R[0], '#adb5bd');
      chipAt(dif, 380, 420, p(7, 'اختلاف: یک', .6));
      var kA = 1 - p(8, 'پس گروه امید', .4); chipAt(chk, 320, 470, p(8, 0, .6) * kA); pop(tk, 500, 470, p(8, 'درست است', .5) * kA); chipAt(ans, 380, 470, p(8, 'پس گروه امید', .6, .04));
      thk(x, sh, 640, 250);
      bAt(bs, D.X(1), D.Y(2), t, x, 7, W(7, 'اختلاف: یک'));
    };
  };

  /* ───────── جمع‌بندی ───────── */
  A.summary = function (sv, cx) {
    var W = Wm(cx), bd = K.board(sv);
    function rowC(col, bg) { return K.card(sv, sv, 660, 104, { fill: bg, stroke: col }); }
    var r1 = rowC(BLUE, '#e7f5ff'), r2 = rowC(ORA, '#fff4e6'), r3 = rowC(PUR, '#f3f0ff');
    T(r1, 150, -26, 'ممیزها زیر هم', { size: 22, w: 900, fill: BLUE }); T(r1, 150, 14, 'جای خالی: صفر', { size: 19, w: 900, fill: INK });
    T(r2, 150, -26, 'از کوچک‌ترین ستون', { size: 22, w: 900, fill: ORA }); T(r2, 150, 14, 'کم آورد؟ یکی از کناری، ده تا این‌جا', { size: 19, w: 900, fill: INK });
    T(r3, 150, -26, 'اول حدس', { size: 22, w: 900, fill: PUR }); T(r3, 150, 14, 'آخر امتحان با جمع', { size: 19, w: 900, fill: INK });
    var G1 = cgrid(r1, -150, -18, ['26.200', '3.856'], 17, 34, [BLUE, ORA]), dl = ln(r1, RED, 3, '4 3');
    var G2 = cgrid(r2, -170, -16, ['3.6', '2.9'], 22, 32, [BLUE, ORA]), st = ln(r2, RED, 3), l2 = nl(r2, '2', ORA, 14), l16 = nl(r2, '16', PNK, 14), res2 = nl(r2, '= 0.7', GRN, 22);
    var e1 = eqc(sv, r3, '2.8 − 1.2 = 1.6', PNK, 17), e2 = eqc(sv, r3, '1.6 + 1.2 = 2.8', GRN, 17), tk2 = tick(r3, .5);
    var bye = K.card(sv, sv, 520, 110, { fill: '#fff9db', stroke: '#fab005' });
    T(bye, 0, -18, 'خسته نباشی!', { size: 30, w: 900, raw: true }); T(bye, 0, 26, 'آموزگارت، مهدی شریفیان', { size: 22, fill: C.green, w: 900, raw: true });
    var bs = K.burst(sv, 22), hd = g(sv); K.rr(hd, -170, -40, 340, 80, 40, C.teal); T(hd, 0, 2, 'مرور درس', { size: 36, fill: '#fff', w: 900 });
    return function (t, P, x) {
      var p = PPf(P, W); bd.set(x.clk); pop(hd, 380, 260, P(0, .05, .7) * (1 - p(1, 0, .5)));
      var oB = 1 - p(4, 0, .6);
      pop(r1, 380, 130, p(1, 0, .6) * oB); pop(r2, 380, 260, p(2, 0, .6) * oB); pop(r3, 380, 390, p(3, 0, .6) * oB);
      var a1 = p(1, 'زیر هم', .6), az = p(1, 'صفر می‌گذاریم', .6);
      G1.set([a1, a1]); [0, 1].forEach(function (k) { var e = G1.R[0][k].e; fillc(e, '#adb5bd'); put(e, G1.R[0][k].x, -18, az, 1); });
      lnSet(dl, p(1, 'ممیزها', .6), -150 - 3 * 17, -40, -150 - 3 * 17, 30);
      var a2 = p(2, 0, .6), b2 = p(2, 'قرض می‌گیریم', .8);
      G2.set([a2, a2]); var q3 = G2.pos(0, 0), q6 = G2.pos(0, 2);
      lnSet(st, b2, q3[0] - 8, q3[1] + 9, q3[0] + 8, q3[1] - 11); put(l2, q3[0] - 4, q3[1] - 24, b2, 1); put(l16, q6[0] + 4, q6[1] - 24, p(2, 'ده تا به این', .6), 1); put(res2, -105, 0, p(2, 'ده تا به این', .6, .04), 1);
      chipAt(e1, -230, -18, p(3, 'حدس بزن', .5)); chipAt(e2, -230, 24, p(3, 'با جمع امتحان', .5)); pop(tk2, -120, 24, p(3, 'عدد اول بشود', .5));
      pop(bye, 380, 280, p(4, 0, .7));
      bs.set(380, 280, x.cues[4] == null ? 0 : cl((t - x.cues[4] - .2) / 1.6));
    };
  };

  /* ═════════ روند حل: نقشهٔ قدم‌ها ═════════ */
  var EX = {
    walk: { st: [['تفریق', 1, 'تفریق کنیم'], ['حدس', 2, 'کمی کمتر از دو'], ['همهٔ راه', 3, 'خط خمیده'], ['دو تکه', 4, 'دو تکه'], ['۱ به عقب', 5, 'یک جهش'], ['۲ دهم', 6, 'یک، دو'], ['امتحان', 7, 'امتحان'], ['۱٫۶', 8, 'پس احمد']] },
    axis2: { st: [['حدس ۱', 1, 'تقریباً یک'], ['شروع ۳٫۶', 2, 'نقطهٔ شروع'], ['۲ به عقب', 3, 'دو جهش'], ['۹ دهم', 4, 'یک، دو'], ['راه زرنگ', 5, 'راه زرنگ'], ['۰٫۱ جلو', 6, 'برمی‌گردیم'], ['۰٫۷', 7, 'امتحان']] },
    fuel: { st: [['اختلاف', 1, 'اختلاف'], ['حدس', 2, 'حدس'], ['سه تکه', 3, 'سه تکه'], ['مرحلهٔ ۱', 4, 'مرحلهٔ یک'], ['مرحلهٔ ۲', 5, 'مرحلهٔ دو'], ['مرحلهٔ ۳', 6, 'مرحلهٔ سه'], ['امتحان', 7, 'امتحان'], ['۲٫۲۳', 8, 'پس آقای']] },
    thou: { st: [['۸۴۷ مهره', 1, 'یعنی هشتصد'], ['۳۸۲ مهره', 2, 'سیصد و هشتاد'], ['یکان', 3, 'یکان:'], ['قرض', 4, 'از صدگان'], ['دهگان', 5, 'چهارده منهای'], ['صدگان', 6, 'صدگان:'], ['۰٫۴۶۵', 7, 'یعنی صفر'], ['امتحان', 8, 'امتحان']] },
    thou2: { st: [['اشتباه رایج', 1, 'اشتباه رایج'], ['صفر در هزارم', 2, 'یک صفر'], ['۸۲۰ و ۴۵۶', 3, 'معلوم است'], ['قرض اول', 4, 'از دهگان'], ['قرض دوم', 5, 'از صدگان'], ['۰٫۳۶۴', 6, 'یعنی صفر'], ['امتحان', 7, 'امتحان']] },
    stages4: { st: [['حدس', 1, 'حدس'], ['از هزارم', 2, 'کوچک‌ترین'], ['مرحلهٔ ۱', 3, 'مرحلهٔ یک'], ['مرحلهٔ ۲', 4, 'مرحلهٔ دو'], ['مرحلهٔ ۳', 5, 'مرحلهٔ سه'], ['مرحلهٔ ۴', 6, 'مرحلهٔ چهار'], ['امتحان', 7, 'امتحان']] },
    tbl1: { st: [['نام ستون‌ها', 1, 'اسم ستون‌ها'], ['صفر', 2, 'جای خالی را صفر'], ['حدس', 3, 'حدس'], ['کم آورد', 4, 'نمی‌شود'], ['قرض زنجیره‌ای', 5, 'دو، یک می‌شود'], ['هزارم و صدم', 6, 'هزارم:'], ['قرض از یکان', 7, 'از یکان'], ['۲۲٫۳۴۴', 8, 'حاصل'], ['امتحان', 9, 'امتحان']] },
    tbl23: { st: [['جدول ۲', 0, 'جدول دوم'], ['قرض کتاب', 2, 'قرض گرفتن'], ['بقیهٔ ستون‌ها', 3, 'بقیه'], ['۱۲٫۱۱۷', 4, 'حاصل'], ['جدول ۳', 5, 'جدول سوم'], ['بی قرض', 6, 'قرض لازم'], ['۳٫۲۳۴', 8, 'حاصل']] },
    errors: { st: [['حدس ۶', 1, 'حدس'], ['جای خالی', 2, 'جای خالی یعنی'], ['قرض', 3, 'قرض می‌گیریم'], ['۶٫۲۱۱', 4, 'جواب درست'], ['۴۳٫۴۴ ؟', 5, 'بزرگ‌تر است'], ['ممیزها', 6, 'ممیزها زیر هم نیستند'], ['۲٫۲۲۹', 7, 'درستش'], ['چهار قاعده', 8, 'برای اینکه']] },
    one: { st: [['ده دهم', 1, 'ده دهم'], ['سه عدد', 2, 'سه عدد'], ['۵ ، ۳ ، ۲', 3, 'پنج قسمت'], ['جمعشان ۱', 4, 'یعنی یک'], ['راه‌های دیگر', 5, 'جواب‌های دیگری'], ['مثل هم؟ نه', 6, 'مراقب باش']] },
    blank1: { st: [['سه خانه', 1, 'سه خانهٔ خالی'], ['صدم: ۲', 2, 'صدم:'], ['دهم: ۱', 3, 'دهم:'], ['یکان: ۵', 4, 'یکان:'], ['امتحان', 5, 'امتحان'], ['۲٫۳۰', 6, 'دو و سی صدم'], ['۷ ، ۱ ، ۶', 7, 'صدم:'], ['۱٫۴۶', 8, 'امتحان']] },
    blank2: { st: [['کوچک‌ترین ستون', 0, 'کوچک‌ترین'], ['جمع اول', 1, 'جمع اول'], ['۳ و ۵', 2, 'هزارم:'], ['۷', 3, 'دهم:'], ['۱۵٫۲۸۵', 4, 'حاصل'], ['جمع دوم', 5, 'جمع دوم'], ['صدم', 6, 'صدم:'], ['دهم', 7, 'دهم:'], ['۱۷٫۰۵', 8, 'پس دوازده']] },
    machines: { st: [['نزدیک ۲', 1, 'نزدیک‌تر'], ['حدس ۱۰', 2, 'حدود ده'], ['ماشین ۱', 3, 'ماشین اول'], ['ماشین ۲', 4, 'ماشین دوم'], ['ماشین ۳', 5, 'ماشین سوم'], ['ماشین ۴', 6, 'ماشین چهارم'], ['راه زرنگ', 7, 'راه زرنگ']] },
    pyramid: { st: [['هرم راست', 1, 'هرم سمت راست'], ['ردیف دوم', 2, 'شصت و نه'], ['ردیف سوم', 3, 'ردیف بعد'], ['۶٫۹', 4, 'بالای هرم'], ['۷', 5, 'جمعشان'], ['۸٫۸ − ۲٫۳', 6, 'باید تفریق'], ['امتحان', 7, 'امتحان'], ['۳۳٫۴', 8, 'و بالا']] },
    swim: { st: [['زمان کمتر', 1, 'زمان کمتر'], ['حدس تلاش', 2, 'حدس'], ['۵۷٫۷۵', 3, 'جمع تلاش'], ['حدس امید', 4, 'حدس'], ['۵۶٫۲۳', 5, 'جمع امید'], ['مقایسه', 6, 'مقایسه'], ['۱٫۵۲', 7, 'اختلاف'], ['امتحان', 8, 'امتحان']] }
  };
  TB.solve(A, EX);
  return A;
});
