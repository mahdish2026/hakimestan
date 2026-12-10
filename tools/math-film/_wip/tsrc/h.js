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
    if (aPiece > 0 && aPiece < 1) { op(S1.pc, 1); flyTo(S1.pc, from[0], from[1], S1.cx, S1.A.Y(1), aPiece, 50); } else if (aPiece >= 1) op(S1.pc, 0);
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
