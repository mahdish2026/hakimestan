/*!
 * math-film/ashari/anim.js — پویانمایی صحنه‌های فیلم «عددهای اعشاری» (صفحه‌های ۱۳۰ تا ۱۳۸ ریاضی پنجم)
 * هر پرسش: تصویر رنگی تازه (img/aNN.jpg) ← صحنهٔ زنده و هم‌گام با گفتار. ابزارها: ../anim-kit.js → tools()
 * قاعده: هیچ چیز یکهو نه. نوارها و ظرف‌ها قسمت‌به‌قسمت شمرده و رنگ می‌شوند، شمارنده روی هر قسمت می‌پرد؛
 * ذره‌بین یک فاصله را بزرگ و ده قسمت می‌کند؛ جدول ارزش مکانی ستون‌به‌ستون ساخته می‌شود و رقم‌ها از خود عدد در خانه‌ها می‌نشینند؛
 * الگوها با پرش‌های «+۰٫۰۱» روی محور ادامه پیدا می‌کنند؛ مقایسه رقم‌به‌رقم و ستون‌به‌ستون، با چراغ روی ستونی که تصمیم می‌گیرد.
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

  /* ───────── شروع فیلم ───────── */
  A.intro = function (sv, cx) {
    var W = Wm(cx), bd = K.board(sv), art = K.art(sv, cx.art);
    var rib = g(sv); K.rr(rib, -200, -40, 400, 80, 40, C.teal); T(rib, 0, 2, 'عددهای اعشاری', { size: 42, fill: '#fff', w: 900 });
    var chp = g(sv); K.rr(chp, -255, -22, 510, 44, 22, GOLD); T(chp, 0, 1, 'ریاضی پنجم · فصل ۵ · صفحه‌های ۱۳۰ تا ۱۳۸', { size: 20, fill: '#5c3d00', w: 900 });
    function tcard(fill, stroke, title, w) { var c = K.card(sv, sv, w || 196, 190, { fill: fill, stroke: stroke }); T(c, 0, 70, title, { size: 19, w: 900, fill: stroke }); return c; }
    /* جملهٔ ۱: سه جای کاربرد */
    var u1 = tcard('#e7f5ff', BLUE, 'ورزش', 180), u2 = tcard('#fff4e6', ORA, 'خرید', 180), u3 = tcard('#ebfbee', GRN, 'اندازه‌گیری', 180);
    var i1 = stopW(u1); at(i1, 0, -30); var i2 = scaleI(u2); at(i2, 0, -30); var i3 = rulerI(u3); at(i3, 0, -30);
    var v1 = T(u1, 0, 28, '۱۲٫۵ ثانیه', { size: 22, w: 900, fill: BLUE }), v2 = T(u2, 0, 28, '۲٫۴ کیلوگرم', { size: 22, w: 900, fill: ORA }), v3 = T(u3, 0, 28, '۷٫۴ سانتی‌متر', { size: 22, w: 900, fill: GRN });
    /* جملهٔ ۲: دهم، صدم، هزارم */
    var c1 = tcard('#f3f0ff', PUR, 'یک دهم = ۰٫۱'), c2 = tcard('#fff0f6', PNK, 'یک صدم = ۰٫۰۱'), c3 = tcard('#e6fcf5', TEAL, 'یک هزارم = ۰٫۰۰۱');
    var st = strip(c1, { x: -80, y: -20, w: 160, h: 40, n: 10, col: LPUR });
    var sq = usq(c2, -55, -78, 110, { col: LPNK });
    var cell = g(c3); K.rr(cell, -50, -75, 100, 100, 4, '#fff', INK, 3); var sl = [], slf = S(cell, 'rect', { x: -50, y: -75, width: 10, height: 100, fill: '#63e6be' });
    for (var k = 1; k < 10; k++) sl.push(S(cell, 'line', { x1: -50 + k * 10, x2: -50 + k * 10, y1: -75, y2: 25, stroke: '#495057', 'stroke-width': 1.3 }));
    var tools3 = [['بخوانیم', BLUE], ['روی محور ببریم', ORA], ['مقایسه کنیم', GRN]].map(function (q) { return pc(sv, sv, q[0], q[1], '#fff', 18); });
    var boy = K.kid(sv, sv, 150, 300, { s: .85, shirt: '#2f9e44' }), girl = K.kid(sv, sv, 610, 300, { s: .85, girl: 1, shirt: '#1c7ed6', ph: 1.3 });
    var note = K.card(sv, sv, 330, 120, { fill: '#fff9db', stroke: '#fab005' });
    T(note, 0, -22, 'اول خودت فکر کن', { size: 26, w: 900, raw: true }); T(note, 0, 26, 'جوابت را بنویس، بعد «ادامه»', { size: 24, fill: C.green, w: 900, raw: true });
    var bs = K.burst(sv, 18);
    return function (t, P, x) {
      var p = PPf(P, W); bd.set(x.clk);
      var sh = P(1, 0, 1.1); art.set(1 - sh, t);
      pop(rib, 380, 372, P(0, .1, .8) * (1 - sh)); pop(chp, 380, 436, P(0, .3, .7) * (1 - sh));
      var o1 = 1 - p(2, 0, .6);
      [[u1, 'ورزشی'], [u2, 'خرید'], [u3, 'اندازه‌گیری']].forEach(function (q, k) { pop(q[0], 170 + k * 210, 290, p(1, q[1], .6) * o1); });
      [v1, v2, v3].forEach(function (v, k) { op(v, p(1, 'تکه‌ای', .6, k * .03)); });
      i1.lastChild.previousSibling.setAttribute('transform', 'rotate(' + (x.clk * 90 % 360).toFixed(0) + ')');
      var o2 = 1 - p(3, 0, .6);
      [[c1, 'ده قسمت'], [c2, 'صد قسمت'], [c3, 'هزار قسمت']].forEach(function (q, k) { pop(q[0], 160 + k * 220, 260, p(2, q[1], .6) * o2); });
      st.set(p(2, 'ده قسمت', .5), p(2, 'ده قسمت', 1.2, .02), p(2, 'یک دهم', .6));
      sq.set(p(2, 'صد قسمت', .5), p(2, 'صد قسمت', 1, .02), p(2, 'صد قسمت', 1, .05), p(2, 'یک صدم', .6));
      sl.forEach(function (l, k) { op(l, cl(p(2, 'هزار قسمت', 1, .02) * 10 - k)); }); op(slf, p(2, 'یک هزارم', .6));
      tools3.forEach(function (c, k) { chipAt(c, 160 + k * 220, 420, p(2, ['بخوانیم', 'روی محور', 'مقایسه'][k], .5) * o2); });
      var kd = p(3, 0, .8); op(boy.g, kd); op(girl.g, kd); boy.set(x.clk, { arm: 140 + Math.sin(x.clk * 5) * 18 }); girl.set(x.clk, { arm2: -140 + Math.sin(x.clk * 5 + 1) * 18 });
      pop(note, 380, 300, p(3, .15, .7));
      bAt(bs, 600, 260, t, x, 2, W(2, 'هزار قسمت'));
    };
  };

  /* ───────── ص۱۳۰ فعالیت ۱: کسرهای روی نوار (شمردن قسمت‌ها) ───────── */
  A.strips = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['نوار واحد ← قسمت‌های مساوی', 0, W(0, 'قسمت‌های مساوی')], ['کسر یا عدد مخلوط', 0, W(0, 'کسر یا')]], gap: 300 }), L = Q.layer;
    var X0 = 80, Y1 = 215, Y2 = 395;
    var s1 = strip(L, { x: X0, y: Y1, w: 300, h: 40, n: 5, unit: 5, col: LGRN }), s2 = strip(L, { x: X0, y: Y2, w: 300, h: 40, n: 7, unit: 7, col: LPNK });
    var s3 = strip(L, { x: X0, y: Y1, w: 472.5, h: 40, n: 14, unit: 8, col: LBLU }), s4 = strip(L, { x: X0, y: Y2, w: 621, h: 40, n: 23, unit: 10, col: LORA });
    var H = {}; ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k'].forEach(function (k) { H[k] = hops(L, 23, ORA); });
    function mkA(w, n, d, col) { return { ar: arrE(L, col || RED), fr: fracE(L, w, n, d, col || INK, 19) }; }
    var A1 = mkA('', 2, 5, '#868e96'), A2 = mkA('', 4, 5), A3 = mkA('', 3, 7), A4 = mkA('', 6, 7), A5 = mkA('', 5, 8), A6 = mkA('1', 1, 8), A7 = mkA('1', 6, 8), A8 = mkA('', 8, 10), A9 = mkA('1', 2, 10, '#868e96'), A10 = mkA('2', 3, 10);
    var box4 = K.rr(L, -22, -26, 44, 52, 8, '#fff', ORA, 3); op(box4, 0);
    var u5 = pc(sv, L, 'هر قسمت ۱/۵', GRN, '#fff', 18), u7 = pc(sv, L, 'هر قسمت ۱/۷', PNK, '#fff', 18), u8 = pc(sv, L, 'هر قسمت ۱/۸', BLUE, '#fff', 18), u10 = pc(sv, L, 'هر قسمت ۱/۱۰', ORA, '#fff', 18);
    var thk = think(sv, L), bs = K.burst(L, 16), hl = halo(L, GOLD, 5);
    function showA(o, sx, k, y, a, fd) { var xx = sx.X(k); arrAt(o.ar, xx, y - 24, a * fd); put(o.fr, xx, y - 80, a * fd, 1); }
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x), sp = function (i, a, b, d) { return spanT(cx, t, x, i, a, b, d); };
      var pg1 = 1 - p(4, 0, .7), pg2 = p(4, 'نوار سوم', .7);
      /* نوار ۱ */
      s1.set(p(1, 0, .8) * pg1, p(1, 'پنج قسمت', 1.2), Math.max(sp(1, 'یک پنجم', null, .8), 4 * sp(2, 'یک، دو', 'پس چهار') * (1 - 0)) , null);
      if (pg1 <= 0) op(s1.g, 0);
      H.a.set(sp(1, 'پنج قسمت', null, 2) * 5, s1.X, Y1 - 22, 5, (1 - p(2, 0, .5)) * pg1);
      chipAt(u5, 520, Y1, p(1, 'یک پنجم', .5) * pg1);
      showA(A1, s1, 2, Y1, p(2, 'نمونه', .6), pg1);
      at(box4, s1.X(4), Y1 - 74); op(box4, p(2, 'خانهٔ خالی', .5) * (1 - p(2, 'پس چهار', .4)) * pg1 * (.75 + .25 * Math.sin(x.clk * 6)));
      H.b.set(sp(2, 'یک، دو', 'پس چهار') * 4, s1.X, Y1 - 22, 4, (1 - p(2, 'پس چهار', .5)) * pg1);
      showA(A2, s1, 4, Y1, p(2, 'پس چهار', .6), pg1);
      /* نوار ۲ */
      var k2 = sp(3, 'سه قسمت', null, 1.6) * 3 + sp(3, 'شش قسمت', null, 1.6) * 3;
      s2.set(p(3, 'نوار دوم', .8) * pg1, p(3, 'هفت قسمت', 1.2), Math.max(sp(3, 'یک هفتم', null, .8), k2));
      if (pg1 <= 0) op(s2.g, 0);
      H.c.set(sp(3, 'هفت قسمت', null, 2) * 7, s2.X, Y2 - 22, 7, 1 - p(3, 'پیکان اول', .5));
      chipAt(u7, 520, Y2, p(3, 'یک هفتم', .5) * pg1);
      H.d.set(sp(3, 'سه قسمت', null, 1.6) * 3, s2.X, Y2 - 22, 3, 1 - p(3, 'سه هفتم', .4));
      showA(A3, s2, 3, Y2, p(3, 'سه هفتم', .6), pg1);
      H.e.set(sp(3, 'شش قسمت', null, 1.6) * 6, s2.X, Y2 - 22, 6, (1 - p(3, 'شش هفتم', .4)));
      showA(A4, s2, 6, Y2, p(3, 'شش هفتم', .6), pg1);
      /* نوار ۳ */
      var k3 = Math.max(sp(4, 'یک هشتم', null, .8), sp(4, 'پنج قسمت', null, 1.8) * 5, sp(5, 'هشت قسمت', null, 1.2) * 8 + sp(5, 'شش قسمت بعد', null, 1.8) * 6);
      s3.set(pg2, p(4, 'هشت قسمت', 1.2), k3);
      H.f.set(sp(4, 'هشت قسمت', null, 2) * 8, s3.X, Y1 - 22, 8, 1 - p(4, 'اولین پیکان', .4));
      chipAt(u8, 600, Y1 + 62, p(4, 'یک هشتم', .5) * (1 - p(6, 0, .5)));
      H.g.set(sp(4, 'پنج قسمت', null, 1.8) * 5, s3.X, Y1 - 22, 5, 1 - p(4, 'پنج هشتم', .4));
      showA(A5, s3, 5, Y1, p(4, 'پنج هشتم', .6), 1);
      haloAt(hl, s3.X(8), Y1 + 34, 34, 30, glow(p(5, 'به یک', 1.6)));
      H.h.set(sp(5, 'یک قسمت بعد', null, .8), function (k) { return s3.X(8 + k); }, Y1 - 22, 1, 1 - p(5, 'یک و یک هشتم', .4));
      showA(A6, s3, 9, Y1, p(5, 'یک و یک هشتم', .6), 1);
      H.i.set(sp(5, 'شش قسمت بعد', null, 1.8) * 6, function (k) { return s3.X(8 + k); }, Y1 - 22, 6, 1 - p(5, 'یک و شش هشتم', .4));
      showA(A7, s3, 14, Y1, p(5, 'یک و شش هشتم', .6), 1);
      /* نوار ۴ */
      var k4 = Math.max(sp(6, 'یک دهم', null, .8), sp(6, 'هشت قسمت', null, 1.6) * 8, sp(7, 'دو واحد', null, 1.6) * 20 + sp(7, 'سه قسمت', null, 1.4) * 3);
      s4.set(p(6, 'نوار آخر', .8), p(6, 'ده قسمت', 1.6), k4);
      H.j.set(sp(6, 'ده قسمت', null, 2.2) * 10, s4.X, Y2 - 22, 10, 1 - p(6, 'پیکان اول', .4));
      chipAt(u10, 560, Y2 + 70, p(6, 'یک دهم', .5));
      showA(A8, s4, 8, Y2, p(6, 'هشت دهم', .6), 1);
      showA(A9, s4, 12, Y2, p(6, 'نمونه', .6), 1);
      H.k.set(sp(7, 'سه قسمت', null, 1.4) * 3, function (k) { return s4.X(20 + k); }, Y2 - 22, 3, 1 - p(7, 'دو و سه دهم', .4));
      showA(A10, s4, 23, Y2, p(7, 'دو و سه دهم', .6), 1);
      thk(x, sh, 640, 300);
      bAt(bs, s4.X(23), Y2 - 74, t, x, 7, W(7, 'دو و سه دهم'));
    };
  };

  /* ───────── فعالیت ۲: کدام نوار؟ نمایش اعشاری، جای ۰٫۶ و ۱٫۷، هاشور ۲٫۱ ───────── */
  A.dstrip = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['کدام نوار مناسب‌تر است؟', 0, W(0, 'کدام نوار')], ['۰٫۶ ، ۱٫۷ ، هاشور ۲٫۱', 0, W(0, 'جای شش')]], gap: 300 }), L = Q.layer;
    var mini = [[5, 5, LGRN, '۵ قسمتی'], [7, 7, LPNK, '۷ قسمتی'], [14, 8, LBLU, '۸ قسمتی'], [23, 10, LORA, '۱۰ قسمتی']].map(function (q, k) {
      return { s: strip(L, { x: 200, y: 150 + k * 62, w: 200 * q[0] / q[1], h: 26, n: q[0], unit: q[1], col: q[2], ls: 13 }), l: pc(sv, L, q[3], INK, '#fff', 15), ok: k === 3 ? tick(L, .7) : cross(L, .7) };
    });
    var X0 = 70, Y = 330, big = strip(L, { x: X0, y: Y, w: 644, h: 46, n: 23, unit: 10, col: LORA });
    var c01 = eqc(sv, L, '1/10 = 0.1', ORA, 22);
    var dg = dnum(L, '2.3', { size: 54, fill: INK }), dl1 = pc(sv, L, 'واحد کامل', BLUE, '#e7f5ff', 16), dl2 = pc(sv, L, 'تعداد دهم‌ها', PNK, '#fff0f6', 16), dmk = ln(L, RED, 3), pk1 = ln(L, BLUE, 2.5), pk2 = ln(L, PNK, 2.5);
    var AR = [[8, '۰٫۸', 'هشت دهم'], [12, '۱٫۲', 'یک و دو دهم'], [23, '۲٫۳', 'دو و سه دهم']].map(function (q) { return { k: q[0], ar: arrE(L, RED), lb: nl(L, q[1], RED, 22), n: q[2] }; });
    var H6 = hops(L, 6, GRN), H10 = hops(L, 10, BLUE), H7 = hops(L, 7, BLUE);
    var m6 = dotE(L, GRN, 8), l6 = nl(L, '0.6', GRN, 22), m17 = dotE(L, BLUE, 8), l17 = nl(L, '1.7', BLUE, 22), n17 = pc(sv, L, '۱۰ قسمت و ۷ قسمت: روی هم ۱۷ قسمت', BLUE, '#fff', 17);
    var c21 = pc(sv, L, '۲٫۱ یعنی ۲۰ قسمت و ۱ قسمت: ۲۱ قسمت', PUR, '#f3f0ff', 18), cnt = nl(L, '', PUR, 20);
    var thk = think(sv, L), bs = K.burst(L, 16);
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x), sp = function (i, a, b, d) { return spanT(cx, t, x, i, a, b, d); };
      var om = 1 - p(2, 0, .7);
      mini.forEach(function (m, k) {
        var a = p(1, ['پنج قسمتی', 'هفت قسمتی', 'هشت قسمتی', 'ده قسمتی'][k], .6) * om;
        m.s.set(a, a, 0); if (om <= 0) op(m.s.g, 0); chipAt(m.l, 120, 150 + k * 62, a);
        pop(m.ok, 690, 150 + k * 62, p(1, k === 3 ? 'نوار آخر' : 'فقط در', .5, k * .02) * om);
      });
      var aB = p(2, 0, .8);
      chipAt(c01, big.X(.5) + 60, Y - 70, p(2, 'صفر ممیز یک', .5) * (1 - p(3, 0, .5)));
      var aD = p(2, 'سمت چپ', .6) * (1 - p(3, 0, .5)); put(dg, 380, 170, aD, 1);
      chipAt(dl1, 380 + dg.chars[0].x - 50, 238, p(2, 'واحدهای کامل', .5) * (1 - p(3, 0, .5))); lnSet(pk1, p(2, 'واحدهای کامل', .5) * (1 - p(3, 0, .5)), 380 + dg.chars[0].x, 200, 380 + dg.chars[0].x - 30, 224);
      chipAt(dl2, 380 + dg.chars[2].x + 60, 238, p(2, 'تعداد دهم', .5) * (1 - p(3, 0, .5))); lnSet(pk2, p(2, 'تعداد دهم', .5) * (1 - p(3, 0, .5)), 380 + dg.chars[2].x, 200, 380 + dg.chars[2].x + 36, 224);
      lnSet(dmk, p(2, 'ممیز', .5) * (1 - p(3, 0, .5)), 380 + dg.chars[1].x, 214, 380 + dg.chars[1].x, 200);
      var fa = 1 - .6 * p(4, 0, .6);
      AR.forEach(function (o) { var a = p(3, o.n, .6); arrAt(o.ar, big.X(o.k), Y - 28, a * fa); put(o.lb, big.X(o.k), Y - 80, a * fa, 1); });
      var u6 = sp(4, 'یک، دو', 'این نقطه') * 6; H6.set(u6, big.X, Y - 26, 6, 1 - p(5, 0, .4));
      var kF = (x.k - 1) <= 3 ? sp(2, 'صفر ممیز یک', null, .8) : (x.k - 1) === 4 ? u6 : (x.k - 1) === 5 ? sp(5, 'ده قسمت', null, 2) * 10 + sp(5, 'هفت قسمت دیگر', null, 1.6) * 7 : 0;
      big.set(aB, aB, kF, (x.k - 1) <= 3 ? LORA : (x.k - 1) === 4 ? LGRN : LBLU);
      put(m6, big.X(6), Y + 26, p(4, 'این نقطه', .5), 1); put(l6, big.X(6), Y + 58, p(4, 'صفر ممیز شش', .5), 1);
      H10.set(sp(5, 'ده قسمت', null, 2) * 10, big.X, Y - 26, 10, 1 - p(6, 0, .4));
      H7.set(sp(5, 'هفت قسمت دیگر', null, 1.6) * 7, function (k) { return big.X(10 + k); }, Y - 26, 7, 1 - p(6, 0, .4));
      put(m17, big.X(17), Y + 26, p(5, 'روی هم', .5), 1); put(l17, big.X(17), Y + 58, p(5, 'روی هم', .5), 1);
      chipAt(n17, 560, 440, p(5, 'روی هم', .5) * (1 - p(6, 0, .5)));
      var hk = sp(6, 'دو واحد', 'یک قسمت دیگر') * 20 + sp(6, 'یک قسمت دیگر', null, .8); big.hatch(hk);
      put(cnt, big.X(Math.max(hk, .5)) + 2, Y + 90, hk > 0 ? 1 : 0, 1); setT(cnt, String(Math.round(hk)));
      chipAt(c21, 380, 470, p(6, 'روی هم', .5));
      thk(x, sh, 640, 300);
      bAt(bs, big.X(21), Y, t, x, 6, W(6, 'روی هم'));
    };
  };

  /* ───────── ص۱۳۱ فعالیت ۳: خط‌کش؛ ذره‌بین روی یک سانتی‌متر ───────── */
  A.ruler = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['هر سانتی‌متر ← ۱۰ قسمت', 0, W(0, 'ده قسمت')], ['هر قسمت ۰٫۱ سانتی‌متر', 0, W(0, 'یک دهم')]], gap: 300 }), L = Q.layer;
    var RX = 48, PX = 47, RY = 372, rul = g(L);
    K.rr(rul, RX - 14, RY, 14 * PX + 28, 54, 6, '#ffe8a3', '#e0b04a', 2.5);
    for (var i = 0; i <= 140; i++) { var xx = RX + i * PX / 10, bg = i % 10 === 0, hf = i % 5 === 0; S(rul, 'line', { x1: f1(xx), x2: f1(xx), y1: RY, y2: RY + (bg ? 18 : hf ? 12 : 7), stroke: '#7a4b00', 'stroke-width': bg ? 1.8 : .9 }); if (bg) T(rul, xx, RY + 32, String(i / 10), { size: 14, w: 900, fill: '#7a4b00', ltr: true }); }
    op(rul, 0);
    function RXp(v) { return RX + v * PX; }
    /* ذره‌بینِ یک سانتی‌متر: محور بزرگ ۱۵۰..۶۱۰ */
    var ZX0 = 150, ZX1 = 610, ZY = 218, zb = g(L); K.rr(zb, ZX0 - 40, ZY - 52, ZX1 - ZX0 + 80, 110, 16, '#fff', '#4dabf7', 3); op(zb, 0);
    var zax = axisN(L, { x0: ZX0, x1: ZX1, y: ZY, n: 10, major: 10, half: 5, labs: function () { return null; }, below: false });
    var zl0 = nl(L, '', INK, 22), zl1 = nl(L, '', INK, 22), cone = zoomC(L), zh = hops(L, 10, ORA), zar = arrE(L, RED);
    var segs = [[4, 0], [0, 3], [3, 8], [6, 4], [12, 5], [11, 4]];
    var ARs = [[0.3, '۰٫۳', 1], [3.8, '۳٫۸', 2], [6.4, '۶٫۴', 3], [12.5, '۱۲٫۵', 3]].map(function (q) { return { v: q[0], ar: arrE(L, RED), lb: nl(L, q[1], RED, 20) }; });
    var mm = pc(sv, L, 'هر خط کوچک = ۰٫۱ سانتی‌متر = ۱ میلی‌متر', TEAL, '#e6fcf5', 17);
    var e1 = pc(sv, L, '۱ یعنی ۱۰ دهم', BLUE, '#e7f5ff', 18), e2 = pc(sv, L, '۲ یعنی ۲۰ دهم', BLUE, '#e7f5ff', 18), e7 = pc(sv, L, '۷ یعنی ۷۰ دهم', BLUE, '#e7f5ff', 18);
    var hb = S(L, 'rect', { y: RY - 12, height: 10, rx: 5, fill: BLUE, opacity: .55 }); op(hb, 0);
    var e74 = pc(sv, L, '۷٫۴ یعنی ۷۰ دهم و ۴ دهم: ۷۴ دهم', ORA, '#fff4e6', 18), e74b = pc(sv, L, '۷ سانتی‌متر و ۴ میلی‌متر', ORA, '#fff4e6', 18);
    var pen = g(L); K.rr(pen, 0, -11, 1, 22, 3, '#fcc419', '#e67700', 1.5); var penB = pen.firstChild, penT = S(pen, 'path', { fill: '#f4d19b', stroke: '#c0873f', 'stroke-width': 1.5 }); op(pen, 0);
    var p114 = pc(sv, L, 'طول مداد: ۱۱٫۴ سانتی‌متر', GRN, '#ebfbee', 19);
    var thk = think(sv, L), bs = K.burst(L, 16);
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x), sp = function (i, a, b, d) { return spanT(cx, t, x, i, a, b, d); };
      op(rul, p(0, 'خط‌کش زیر', .8));
      /* انتخاب بخش ذره‌بین */
      var si = null, za = 0, zn = 0, zu = 0, zstart = 0;
      if (x.k === 2) { si = 0; za = p(1, 'ذره‌بین', .8); zu = sp(1, 'ده قسمت', null, 2.2) * 10; zn = 10; }
      else if (x.k === 3) { si = 1; za = p(2, 0, .6); zu = sp(2, 'سه خط', null, 1.4) * 3; zn = 3; }
      else if (x.k === 4) { si = 2; za = p(3, 0, .6); zu = sp(3, 'هشت خط', null, 2) * 8; zn = 8; }
      else if (x.k === 5) { if (t < x.cues[4] + K.when(cx, 4, 'پیکان چهارم') * (x.ends[4] - x.cues[4])) { si = 3; za = p(4, 0, .6); zu = sp(4, 'چهار خط', null, 1.4) * 4; zn = 4; } else { si = 4; za = p(4, 'پیکان چهارم', .6); zu = sp(4, 'پنج قسمت', null, 1.6) * 5; zn = 5; } za *= 1 - p(5, 0, .5); }
      else if (x.k === 8) { si = 5; za = p(7, 'نوکش', .6); zu = sp(7, 'چهار خط', null, 1.4) * 4; zn = 4; }
      if (si != null && za > 0) {
        var cm = segs[si][0]; op(zb, cl(za * 2)); zax.set(za, za, 0); setT(zl0, String(cm)); setT(zl1, String(cm + 1));
        put(zl0, ZX0, ZY + 32, za, 1); put(zl1, ZX1, ZY + 32, za, 1);
        cone.set(za, RXp(cm), RXp(cm + 1), RY, ZX0, ZX1, ZY + 50);
        zh.set(zu, zax.X, ZY - 4, zn, 1); arrAt(zar, zax.X(segs[si][1]), ZY - 30, si > 0 && zu >= zn ? 1 : 0);
      } else { op(zb, 0); zax.set(0); op(zl0, 0); op(zl1, 0); cone.set(0); zh.set(0); arrAt(zar, 0, 0, 0); }
      chipAt(mm, 380, 312, p(1, 'یک دهم سانتی‌متر', .5) * (1 - p(2, 0, .4)));
      var fA = (1 - p(5, 0, .5) * .7) * (1 - p(7, 0, .5) * .8);
      [[2, 'صفر ممیز سه'], [3, 'سه ممیز هشت'], [4, 'شش ممیز چهار'], [4, 'دوازده ممیز پنج']].forEach(function (q, k) { var a = p(q[0], q[1], .6); arrAt(ARs[k].ar, RXp(ARs[k].v), RY - 3, a * fA); put(ARs[k].lb, RXp(ARs[k].v), RY - 48, a * fA, 1); });
      var o6 = 1 - p(6, 0, .5);
      chipAt(e1, 200, 175, p(5, 'یک، ده', .5) * o6); chipAt(e2, 380, 175, p(5, 'بیست دهم', .5) * o6); chipAt(e7, 560, 175, p(5, 'هفتاد دهم', .5) * o6);
      var hv = Math.max(p(5, 'یک، ده', .8) * 1 * (1 - p(5, 'بیست دهم', .1)), p(5, 'بیست دهم', .8) * 2 * (1 - p(5, 'هفتاد دهم', .1)), p(5, 'هفتاد دهم', 1.2) * 7, x.k >= 7 ? 7 + p(6, 'چهار دهم دیگر', .8) * .4 : 0) * (1 - p(7, 0, .5));
      if (hv > 0) { op(hb, 1); hb.setAttribute('x', RX); hb.setAttribute('width', f1(hv * PX)); fillc(hb, x.k >= 7 ? ORA : BLUE); } else op(hb, 0);
      chipAt(e74, 380, 200, p(6, 'هفتاد و چهار', .5) * (1 - p(7, 0, .5))); chipAt(e74b, 380, 250, p(6, 'هفت سانتی‌متر و', .5) * (1 - p(7, 0, .5)));
      var pa = p(7, 'این مداد', 1.2), len = 11.4 * PX;
      if (pa > 0) { op(pen, 1); at(pen, RX - (1 - eo(pa)) * 60, RY - 26); penB.setAttribute('width', f1(len - 24)); penT.setAttribute('d', 'M' + f1(len - 24) + ' -11 L' + f1(len) + ' 0 L' + f1(len - 24) + ' 11 Z'); } else op(pen, 0);
      chipAt(p114, 380, 470, p(7, 'یازده ممیز چهار', .5));
      thk(x, sh, 640, 300);
      bAt(bs, RXp(11.4), RY - 26, t, x, 7, W(7, 'یازده ممیز چهار'));
    };
  };

  /* ───────── کار در کلاس ۱: سه ظرف یک لیتری ───────── */
  function bottle(p, x, yb, w, h) {
    var c = g(p), wat = S(c, 'rect', { x: x - w / 2 + 4, width: w - 8, rx: 4, fill: '#4dabf7' }), ghost = S(c, 'rect', { x: x - w / 2 + 4, width: w - 8, rx: 4, fill: 'none', stroke: '#4dabf7', 'stroke-width': 2.5, 'stroke-dasharray': '6 5' });
    S(c, 'path', { d: 'M' + (x - w / 2) + ' ' + (yb - h) + ' L' + (x - w / 2) + ' ' + yb + ' Q' + (x - w / 2) + ' ' + (yb + 8) + ' ' + (x - w / 2 + 8) + ' ' + (yb + 8) + ' L' + (x + w / 2 - 8) + ' ' + (yb + 8) + ' Q' + (x + w / 2) + ' ' + (yb + 8) + ' ' + (x + w / 2) + ' ' + yb + ' L' + (x + w / 2) + ' ' + (yb - h), fill: 'rgba(231,245,255,.35)', stroke: '#495057', 'stroke-width': 3.5, 'stroke-linejoin': 'round' });
    K.rr(c, x - w / 2 + 10, yb - h - 26, w - 20, 26, 6, '#dee2e6', '#495057', 2.5);
    var mk = []; for (var i = 1; i < 10; i++) mk.push(S(c, 'line', { x1: x - w / 2, x2: x - w / 2 + 26, y1: f1(yb - i * h / 10), y2: f1(yb - i * h / 10), stroke: '#495057', 'stroke-width': 2 }));
    op(c, 0); op(ghost, 0);
    return { g: c, mk: mk, y: function (k) { return yb - k * h / 10; },
      set: function (a, lvl, aMk) { if (a <= 0) { op(c, 0); return; } op(c, cl(a * 2)); var hh = cl(lvl) * h; wat.setAttribute('y', f1(yb - hh)); wat.setAttribute('height', f1(Math.max(0, hh + 4))); op(wat, hh > 0 ? 1 : 0); mk.forEach(function (m, i) { op(m, aMk == null ? 1 : cl(aMk * 9 - i)); }); },
      ghost: function (a, l0, l1) { if (a <= 0) { op(ghost, 0); return; } op(ghost, a); ghost.setAttribute('y', f1(yb - l1 * h)); ghost.setAttribute('height', f1((l1 - l0) * h)); } };
  }
  A.bottles = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['هر ظرف = ۱ لیتر', 0, W(0, 'یک لیتر')], ['۲٫۶ را آبی کن', 0, W(0, 'دو و شش')], ['چند لیتر خالی؟', 0, W(0, 'خالی')]], gap: 220 }), L = Q.layer;
    var YB = 450, BH = 270, BW = 112, xs = [130, 300, 470], CX = 640;
    var B = xs.map(function (xx) { return bottle(L, xx, YB, BW, BH); });
    var lt = xs.map(function (xx, k) { var e = nr(L, k < 2 ? '۱ لیتر' : '۰٫۶ لیتر', BLUE, 19); return e; });
    var c26 = dnum(L, '2.6', { size: 40, fill: INK }), cA = pc(sv, L, '۲ ظرف کامل', BLUE, '#e7f5ff', 17), cB = pc(sv, L, '+ ۶ دهم', PNK, '#fff0f6', 17);
    var cnt = [1, 2, 3, 4, 5, 6].map(function (k) { return nl(L, String(k), BLUE, 17); });
    var c01 = pc(sv, L, 'هر قسمت = ۰٫۱ لیتر', TEAL, '#e6fcf5', 17);
    var br = vbrace(L, ORA), c4 = eqc(sv, L, '10 − 6 = 4', ORA, 20), c04 = pc(sv, L, '۰٫۴ لیتر خالی', ORA, '#fff4e6', 20), chk = eqc(sv, L, '2.6 + 0.4 = 3', GRN, 22);
    var thk = think(sv, L), bs = K.burst(L, 16);
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x), sp = function (i, a, b, d) { return spanT(cx, t, x, i, a, b, d); };
      var ab = p(1, 0, .8);
      var l3 = sp(2, 'یک، دو', 'شش.') * .6;
      B[0].set(ab, p(1, 'ظرف اول', 1.4)); B[1].set(ab, p(1, 'ظرف دوم', 1.4)); B[2].set(ab, l3 + ((x.k - 1) >= 3 ? 0 : 0), (x.k - 1) >= 2 ? p(2, 'ده قسمت', 1.6) : 1);
      put(lt[0], xs[0], YB + 32, p(1, 'ظرف اول', .6), 1); put(lt[1], xs[1], YB + 32, p(1, 'ظرف دوم', .6), 1); put(lt[2], xs[2], YB + 32, p(2, 'شش.', .6), 1);
      put(c26, CX, 170, p(1, 0, .6), 1); chipAt(cA, CX, 225, p(1, 'دو واحد', .5)); chipAt(cB, CX, 270, p(1, 'شش دهم', .5));
      var um = p(2, 'ده قسمت', 1.6); B[2].mk.forEach(function (m, i) { m.setAttribute('stroke', um > 0 && um < 1 && i < um * 9 ? ORA : '#495057'); });
      chipAt(c01, CX, 330, p(2, 'یک دهم لیتر', .5) * (1 - p(3, 0, .5)));
      cnt.forEach(function (e, k) { put(e, xs[2] - BW / 2 - 16, B[2].y(k + .5), (l3 * 10 >= k + 1 ? 1 : 0) * (1 - p(3, 0, .5)), 1); });
      br.set(p(3, 'چند قسمت', .8), xs[2] + BW / 2 + 8, B[2].y(6), B[2].y(10));
      chipAt(c4, CX, 330, p(3, 'ده منهای', .5)); chipAt(c04, CX, 390, p(3, 'چهار دهم لیتر', .5));
      B[2].ghost(p(4, 'امتحان', .6) * (.6 + .4 * Math.sin(x.clk * 5)), .6, 1);
      chipAt(chk, 380, 140, p(4, 'به اضافهٔ', .5));
      thk(x, sh, CX, 330);
      bAt(bs, 380, 140, t, x, 4, W(4, 'سه لیتر'));
    };
  };

  /* ───────── کار در کلاس ۲: مربع‌های یک کیلوگرمی ───────── */
  A.kilo = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['هر مربع = ۱ کیلوگرم', 0, W(0, 'یک کیلوگرم')], ['عددی بین ۱ و ۲', 0, W(0, 'بین یک')]], gap: 260 }), L = Q.layer;
    var S1 = usq(L, 110, 150, 220, { col: LGRN }), S2 = usq(L, 420, 150, 220, { col: LGRN });
    var Hc = hops(L, 10, ORA), cP = pc(sv, L, 'هر نوار = ۰٫۱ کیلوگرم', TEAL, '#e6fcf5', 17);
    var ax = axisN(L, { x0: 140, x1: 620, y: 466, n: 20, major: 10, labs: function (k) { return k % 10 === 0 ? String(k / 10) : null; } });
    var zone = S(L, 'rect', { y: 454, height: 24, rx: 8, fill: GOLD, opacity: .35 }); op(zone, 0);
    var q2 = nr(L, '؟', PNK, 46), no = cross(L, .7), gh = S(L, 'rect', { x: 420, y: 150, width: 220, height: 220, fill: 'none', stroke: RED, 'stroke-width': 4, 'stroke-dasharray': '10 7' }); op(gh, 0);
    var cnt = [1, 2, 3, 4, 5, 6, 7].map(function (k) { return nl(L, String(k), GRN, 16); });
    var mk = dotE(L, GRN, 8), mk2 = dotE(L, '#adb5bd', 7), c17 = pc(sv, L, 'رنگ‌شده: ۱ و ۰٫۷ ، یعنی ۱٫۷', GRN, '#ebfbee', 18), c03 = pc(sv, L, 'رنگ‌نشده: ۰٫۳', ORA, '#fff4e6', 18), c2 = eqc(sv, L, '1.7 + 0.3 = 2', PUR, 20), c14 = pc(sv, L, 'مثلاً ۱٫۴ هم درست است', INK, '#f8f9fa', 15);
    var unc = S(L, 'rect', { y: 150, height: 220, fill: 'none', stroke: ORA, 'stroke-width': 4, rx: 3 }); op(unc, 0);
    var thk = think(sv, L), bs = K.burst(L, 16);
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x), sp = function (i, a, b, d) { return spanT(cx, t, x, i, a, b, d); };
      var a1 = p(1, 0, .8), n2 = sp(3, 'یک، دو', 'هفت.') * 70;
      S1.set(a1, p(1, 'ده نوار', 1.4), 0, Math.max(p(2, 'یک مربع', 1.2) * 100, sp(1, 'یک دهم', null, .8) * 10));
      S2.set(a1, p(1, 'ده نوار', 1.4, .03), 0, n2);
      Hc.set(sp(1, 'ده نوار', null, 2.2) * 10, function (k) { return 110 + k * 22; }, 146, 10, 1 - p(2, 0, .5));
      chipAt(cP, 380, 414, p(1, 'یک دهم', .5) * (1 - p(2, 0, .5)));
      ax.set(p(2, 0, .8), p(2, 0, 1.2));
      var za = p(2, 'کمتر از دو', .6); if (za > 0) { op(zone, .35 * za); zone.setAttribute('x', ax.X(10)); zone.setAttribute('width', f1(ax.X(20) - ax.X(10))); } else op(zone, 0);
      put(q2, 530, 262, p(2, 'چند قسمت', .5) * (1 - p(3, 0, .4)), 1);
      op(gh, glow(p(2, 'نه همه‌اش', 1.4))); pop(no, 600, 175, glow(p(2, 'نه همه‌اش', 1.6)));
      cnt.forEach(function (e, k) { put(e, S2.colX(k), 384, n2 / 10 >= k + 1 ? 1 : 0, 1); op(e, (n2 / 10 >= k + 1 ? 1 : 0) * (1 - p(5, 0, .5))); });
      put(mk, ax.X(17), 466, p(3, 'یک ممیز هفت', .5), 1); chipAt(c17, 380, 414, p(3, 'یک ممیز هفت', .5) * (1 - p(4, 0, .4)));
      var ua = p(4, 0, .6) * (1 - p(5, 'هر انتخاب', .4)); if (ua > 0) { op(unc, ua * (.7 + .3 * Math.sin(x.clk * 6))); unc.setAttribute('x', 420 + 154); unc.setAttribute('width', 66); } else op(unc, 0);
      chipAt(c03, 380, 414, p(4, 'صفر ممیز سه', .5) * (1 - p(5, 0, .4)));
      chipAt(c2, 380, 414, p(5, 'می‌شود دو', .5));
      put(mk2, ax.X(14), 466, p(5, 'یک ممیز چهار', .5), 1); chipAt(c14, ax.X(14) - 40, 505, p(5, 'یک ممیز چهار', .5));
      thk(x, sh, 380, 405);
      bAt(bs, 380, 414, t, x, 5, W(5, 'می‌شود دو'));
    };
  };

  /* ───────── ص۱۳۲ فعالیت: تخته‌های محمد (دهم ← صدم) ───────── */
  A.boards = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['هر تخته = یک مربع', 0, W(0, 'شکل یک مربع')], ['بیشتر از ۲ و کمتر از ؟', 0, W(0, 'دو تخته بیشتر')]], gap: 280 }), L = Q.layer;
    var WD = '#e8b07a', S1 = usq(L, 50, 185, 150, { col: WD }), S2 = usq(L, 215, 185, 150, { col: WD }), S3 = usq(L, 400, 140, 230, { col: WD });
    var ax = axisN(L, { x0: 80, x1: 680, y: 425, n: 30, major: 10, labs: function (k) { return k % 10 === 0 ? String(k / 10) : null; } });
    var zone = S(L, 'rect', { y: 413, height: 24, rx: 8, fill: GOLD }); op(zone, 0);
    var c23 = pc(sv, L, 'بیشتر از ۲ و کمتر از ۳', ORA, '#fff4e6', 18), c45 = pc(sv, L, 'بیشتر از ۰٫۴ و کمتر از ۰٫۵', PUR, '#f3f0ff', 18), cH = pc(sv, L, 'هر خانه = ۱/۱۰۰', TEAL, '#e6fcf5', 18);
    var Hc = hops(L, 4, PUR), q5 = nr(L, '؟', RED, 30), h5 = halo(L, RED, 4);
    var tens = [1, 2, 3, 4].map(function (k) { return nl(L, String(k * 10), PUR, 17); }), ones = [1, 2, 3, 4, 5, 6, 7].map(function (k) { return nl(L, String(40 + k), RED, 11); });
    var c47 = pc(sv, L, '۴۰ خانه و ۷ خانه: ۴۷ خانه، یعنی ۴۷ صدم', RED, '#fff5f5', 18), fin = eqc(sv, L, '2 + 0.47 = 2.47', GRN, 24), mk = dotE(L, GRN, 8), mkl = nl(L, '2.47', GRN, 18);
    var thk = think(sv, L), bs = K.burst(L, 16);
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x), sp = function (i, a, b, d) { return spanT(cx, t, x, i, a, b, d); };
      var a1 = p(1, 0, .8);
      S1.set(a1, 0, 0, 100 * p(1, 'دو تخته کامل', .8)); S2.set(a1, 0, 0, 100 * p(1, 'دو تخته کامل', .8, .02));
      S3.set(a1, p(2, 'ده نوار', 1.4), p(3, 'هر نوار را هم', 1.6), 47 * p(1, 'تختهٔ سوم', 1));
      ax.set(p(1, 'بیشتر', .8), p(1, 'بیشتر', 1.4));
      var za = p(1, 'سه تخته', .6); if (za > 0) { op(zone, .35 * za); zone.setAttribute('x', ax.X(20)); zone.setAttribute('width', f1(ax.X(30) - ax.X(20))); } else op(zone, 0);
      chipAt(c23, 380, 492, p(1, 'سه تخته', .5) * (1 - p(2, 0, .5)));
      Hc.set(sp(2, 'چهار نوار', null, 1.8) * 4, function (k) { return 400 + k * 23; }, 136, 4, 1 - p(3, 0, .5));
      put(q5, 400 + 4.5 * 23, 255, p(2, 'نوار پنجم', .5) * (1 - p(3, 0, .5)), 1); haloAt(h5, 400 + 4.5 * 23, 255, 26, 234, p(2, 'نوار پنجم', .5) * (1 - p(3, 0, .5)) * (.6 + .4 * Math.sin(x.clk * 6)));
      chipAt(c45, 380, 492, p(2, 'چهار دهم بیشتر', .5) * (1 - p(3, 0, .5)));
      chipAt(cH, 380, 492, p(3, 'یک صدم', .5) * (1 - p(4, 0, .5)));
      tens.forEach(function (e, k) { put(e, 400 + (k + .5) * 23, 126, p(4, 'چهار نوار کامل', .4, k * .03) * (1 - p(5, 0, .5)), 1); });
      var u7 = sp(4, 'هفت خانهٔ', null, 2) * 7;
      ones.forEach(function (e, k) { var c = S3.cell(40 + k); put(e, c[0], c[1], (u7 >= k + 1 ? 1 : 0) * (1 - p(5, 0, .5)), 1); });
      chipAt(c47, 380, 492, p(4, 'روی هم', .5) * (1 - p(5, 0, .5)));
      chipAt(fin, 380, 492, p(5, 'دو ممیز', .6));
      put(mk, ax.X(24.7), 425, p(5, 'دو و چهل', .5), 1); put(mkl, ax.X(24.7), 398, p(5, 'دو و چهل', .5), 1);
      thk(x, sh, 660, 260);
      bAt(bs, 380, 492, t, x, 5, W(5, 'دو ممیز'));
    };
  };

  /* ───────── ص۱۳۳ فعالیت ۲: ستون صدم؛ یک صدم و یک دهم روی مربع ───────── */
  A.hundredth = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['ستون صدم: کدام سمت؟', 0, W(0, 'کدام سمت')], ['۰٫۰۱ یا ۰٫۱؟', 0, W(0, 'یک صدم کوچک')]], gap: 260 }), L = Q.layer;
    var tb = pvt(sv, L, { x: 230, y: 130, cw: 110, hh: 38, rh: 40, rows: 1, cols: ['یکان', 'دهم', 'صدم'], dot: 0, hcol: ['#ffd8a8', '#ffd8a8', '#ffc9c9'] });
    var vals = ['1', '0.1', '0.01'].map(function (s) { return nl(L, s, BLUE, 19); });
    var ar = [0, 1].map(function (k) { return K.arc(sv, L, 230 + k * 110 + 70, 230 + (k + 1) * 110 + 40, 124, true, '÷ 10', BLUE, 15); });
    var SA = usq(L, 88, 270, 160, { col: LPUR }), SB = usq(L, 472, 270, 160, { col: LPNK });
    var lA = pc(sv, L, 'یک دهم = یک نوار = ۰٫۱', PUR, '#f3f0ff', 16), lB = pc(sv, L, 'یک صدم = یک خانه = ۰٫۰۱', PNK, '#fff0f6', 16);
    var cmp = eqc(sv, L, '0.01 < 0.1', RED, 26), e1 = eqc(sv, L, '10 × 0.01 = 0.1', PNK, 19), e2 = eqc(sv, L, '10 × 0.1 = 1', PUR, 19);
    var cntB = nl(L, '', PNK, 22), cntA = nl(L, '', PUR, 22);
    var thk = think(sv, L), bs = K.burst(L, 16);
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x), sp = function (i, a, b, d) { return spanT(cx, t, x, i, a, b, d); };
      var c0 = p(1, 0, .7), c1 = p(1, 'بعد دهم', .7), c2 = p(1, 'سمت راست', .9);
      tb.set([c0, c1, c2], c1, [0, 0, 1]);
      put(vals[0], tb.X(0), 218, c0, 1); put(vals[1], tb.X(1), 218, c1, 1); put(vals[2], tb.X(2), 218, c2, 1);
      ar[0].set(p(1, 'ده برابر', .8) ); ar[1].set(p(1, 'صدم از دهم', .8));
      var a2 = p(2, 0, .8);
      SA.set(a2, p(2, 'یک نوار', 1), p(2, 'یک نوار', 1), 10 * p(2, 'یک نوار', .8) + sp(4, 'ده نوار', null, 3) * 90);
      var nB = Math.max(p(2, 'یک خانه', .5), 1 + sp(4, 'ده خانهٔ', 'یک نوار کامل') * 9);
      SB.set(a2, p(2, 'یک خانه', 1), p(2, 'یک خانه', 1), (x.k - 1) >= 2 ? nB : 0);
      chipAt(lA, 168, 466, p(2, 'یک نوار', .5)); chipAt(lB, 552, 466, p(2, 'یک خانه', .5));
      chipAt(cmp, 380, 352, p(3, 'پس یک صدم', .6) * (1 - p(4, 0, .5)));
      var nb = Math.round(nB); setT(cntB, nb > 1 ? '× ' + nb : ''); put(cntB, 668, 285, (x.k - 1) >= 4 ? 1 : 0, 1);
      chipAt(e1, 380, 330, p(4, 'یک دهم می‌شود', .5));
      var na = Math.round(1 + sp(4, 'ده نوار', null, 3) * 9); setT(cntA, na > 1 ? '× ' + na : ''); put(cntA, 60, 285, (x.k - 1) >= 4 && na > 1 ? 1 : 0, 1);
      chipAt(e2, 380, 385, p(4, 'یک واحد', .5));
      thk(x, sh, 380, 360);
      bAt(bs, 380, 385, t, x, 4, W(4, 'یک واحد'));
    };
  };

  /* الگو روی محور: o = {x0, x1, y, vals: [متن…], given, lab: برچسب پرش, col, dir: -1 برای کاهشی (از راست به چپ)} */
  function patt(sv, p, o) {
    var n = o.vals.length - 1, c = g(p), dx = (o.x1 - o.x0) / n, X = function (k) { return o.dir < 0 ? o.x1 - k * dx : o.x0 + k * dx; };
    var ax = axisN(c, { x0: o.x0, x1: o.x1, y: o.y, n: n * (o.sub || 1), major: o.sub || 1, labs: function () { return null; }, below: true });
    var lb = o.vals.map(function (v, k) { return T(c, X(k), o.y + 26, v, { size: o.size || 17, w: 900, fill: k < o.given ? INK : (o.col || BLUE), stroke: '#fff', sw: 4, ltr: true }); });
    var H = hops(c, n, o.col || ORA, function () { return o.lab; });
    op(c, 0);
    return { g: c, X: X, lb: lb, set: function (a, u, fade) {
      if (a <= 0) { op(c, 0); return; } op(c, cl(a * 2) * (fade == null ? 1 : fade)); ax.set(a, a, 0);
      lb.forEach(function (e, k) { op(e, k < o.given ? cl(a * 3 - k * .4) : cl(u - (k - 1)) >= 1 ? 1 : cl((u - (k - 1)) * 1.2 - .2)); });
      H.set(u, X, o.y - 6, n, 1, o.hh);
    } };
  }
  /* ───────── فعالیت ۳: بیست و سه صدم (جدول، مربع، محور) ───────── */
  A.twenty3 = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['۰٫۲۳ در جدول', 0, W(0, 'جدول')], ['جاهای خالی', 0, W(0, 'جاهای خالی')]], gap: 240 }), L = Q.layer;
    var dg = dnum(L, '0.23', { size: 50, fill: INK }), NX = 300, NY = 160;
    var tb = pvt(sv, L, { x: 440, y: 125, cw: 96, hh: 36, rh: 46, rows: 1, cols: ['یکان', 'دهم', 'صدم'], dot: 0 });
    var dd = ['0', '2', '3'].map(function (s) { return nl(L, s, PNK, 30); });
    var SQ = usq(L, 70, 215, 220, { col: LGRN });
    var t10 = [nl(L, '10', GRN, 15), nl(L, '20', GRN, 15)], o3 = [21, 22, 23].map(function (k) { return nl(L, String(k), RED, 10); });
    var cS = pc(sv, L, '۲۳ صدم = ۲ دهم + ۳ صدم', GRN, '#ebfbee', 18);
    var ax = axisN(L, { x0: 370, x1: 730, y: 345, n: 20, major: 10, half: 5, labs: function (k) { return k % 10 === 0 ? ['0.2', '0.3', '0.4'][k / 10] : null; } });
    var hs = ['۲۰ صدم', '۳۰ صدم', '۴۰ صدم'].map(function (s) { return nr(L, s, PUR, 14); });
    var H3 = hops(L, 3, PNK), m23 = dotE(L, PNK, 7), l23 = nl(L, '0.23', PNK, 17), c23 = eqc(sv, L, '0.2 < 0.23 < 0.3', PNK, 20);
    var zone = S(L, 'rect', { y: 333, height: 24, rx: 8, fill: GOLD }); op(zone, 0);
    var H5 = hops(L, 5, ORA), m35 = dotE(L, ORA, 7), l35 = nl(L, '0.35', ORA, 17), c35 = pc(sv, L, 'مثلاً ۰٫۳۵ بین ۰٫۳ و ۰٫۴', ORA, '#fff4e6', 18);
    var thk = think(sv, L), bs = K.burst(L, 16);
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x);
      put(dg, NX, NY, p(1, 0, .6), 1); tb.set(p(1, 0, .8), p(1, 0, .8));
      [['یکان صفر', 0], ['دهم دو', 1], ['صدم سه', 2]].forEach(function (q, k) { var c = dg.chars[k === 0 ? 0 : k + 1]; flyTo(dd[k], NX + c.x, NY, tb.X(k), tb.Y(0), p(1, q[0], .9), 50); });
      var a2 = p(2, 0, .8), n23 = 20 * p(2, 'دو نوار', 1.4) + 3 * p(2, 'سه خانهٔ', 1.2);
      SQ.set(a2, a2, a2, n23);
      t10.forEach(function (e, k) { put(e, 70 + (k + .5) * 22, 205, p(2, 'دو نوار', .4, k * .04), 1); });
      o3.forEach(function (e, k) { var c = SQ.cell(20 + k); put(e, c[0], c[1], p(2, 'سه خانهٔ', .4, k * .03), 1); });
      chipAt(cS, 545, 260, p(2, 'همان دو دهم', .5));
      ax.set(p(3, 0, .8), p(3, 0, 1.2));
      hs.forEach(function (e, k) { put(e, ax.X(k * 10), 395, p(k === 0 ? 3 : k === 1 ? 3 : 4, k === 0 ? 'بیست صدم' : k === 1 ? 'سی صدم' : 'چهل صدم', .5), 1); });
      H3.set(spanT(cx, t, x, 3, 'بیشتر', null, 1.4) * 3, function (k) { return ax.X(k); }, 339, 3, 1 - p(4, 0, .5));
      put(m23, ax.X(3), 345, p(3, 'بیشتر', .5), 1); put(l23, ax.X(3), 318, p(3, 'کمتر است', .5), 1);
      chipAt(c23, 545, 450, p(3, 'بین دو دهم', .5) * (1 - p(4, 0, .5)));
      var za = p(4, 'فاصلهٔ آن‌ها', .6); if (za > 0) { op(zone, .35 * za); zone.setAttribute('x', ax.X(10)); zone.setAttribute('width', f1(ax.X(20) - ax.X(10))); } else op(zone, 0);
      H5.set(spanT(cx, t, x, 4, 'مثلاً', null, 1.6) * 5, function (k) { return ax.X(10 + k); }, 339, 5, 1);
      put(m35, ax.X(15), 345, p(4, 'سی و پنج', .5), 1); put(l35, ax.X(15), 318, p(4, 'سی و پنج', .5), 1);
      chipAt(c35, 545, 450, p(4, 'سی و پنج', .5));
      thk(x, sh, 640, 300);
      bAt(bs, ax.X(15), 345, t, x, 4, W(4, 'سی و پنج'));
    };
  };

  /* ───────── کار در کلاس ۱: ۱٫۸۴ (مربع کامل + ۸ نوار + ۴ خانه، محور ۱٫۷ تا ۲٫۱) ───────── */
  A.onept84 = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['هر مربع = یک واحد', 0, W(0, 'یک واحد')], ['۱٫۸۴ را رنگ کن', 0, W(0, 'رنگ کردن')], ['روی محور', 0, W(0, 'روی محور')]], gap: 220 }), L = Q.layer;
    var SA = usq(L, 70, 135, 190, { col: LORA }), SB = usq(L, 290, 135, 190, { col: LORA });
    var mini = axisN(L, { x0: 520, x1: 720, y: 190, n: 3, major: 1, labs: function (k) { return String(k); } }), mz = S(L, 'rect', { y: 180, height: 20, rx: 6, fill: GOLD }); op(mz, 0);
    var c12 = eqc(sv, L, '1 < 1.84 < 2', ORA, 20);
    var tn = [1, 2, 3, 4, 5, 6, 7, 8].map(function (k) { return nl(L, String(k * 10), ORA, 13); }), o4 = [81, 82, 83, 84].map(function (k) { return nl(L, String(k), RED, 9); });
    var c8 = pc(sv, L, '۸ نوار = ۸۰ صدم = ۰٫۸', ORA, '#fff4e6', 16);
    var ex = [['1.84 =', INK], ['1', BLUE], ['+ 0.8', ORA], ['+ 0.04', RED]].map(function (q) { return nl(L, q[0], q[1], 24); });
    var ax = axisN(L, { x0: 110, x1: 690, y: 440, n: 40, major: 10, half: 5, labs: function (k) { return k % 10 === 0 ? ['1.7', '1.8', '1.9', '2', '2.1'][k / 10] : null; } });
    var seg = S(L, 'rect', { y: 428, height: 24, rx: 8, fill: GOLD }); op(seg, 0);
    var H4 = hops(L, 4, RED), mk = dotE(L, RED, 8), mkl = nl(L, '1.84', RED, 20);
    var thk = think(sv, L), bs = K.burst(L, 16);
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x), sp = function (i, a, b, d) { return spanT(cx, t, x, i, a, b, d); };
      var a1 = p(1, 0, .8);
      mini.set(a1, a1); var za = p(1, 'بزرگ‌تر', .6); if (za > 0) { op(mz, .4 * za); mz.setAttribute('x', mini.X(1)); mz.setAttribute('width', f1(mini.X(2) - mini.X(1))); } else op(mz, 0);
      chipAt(c12, 620, 245, p(1, 'کوچک‌تر است', .5));
      var n8 = sp(2, 'هشت نوار', null, 2.6) * 80, n4 = sp(3, 'چهار خانهٔ', null, 1.6) * 4;
      SA.set(a1, a1, a1, 100 * p(2, 'یک مربع', 1)); SB.set(a1, a1, a1, n8 + n4);
      tn.forEach(function (e, k) { put(e, 290 + (k + .5) * 19, 128, n8 >= (k + 1) * 10 ? 1 : 0, 1); });
      o4.forEach(function (e, k) { var c = SB.cell(80 + k); put(e, c[0], c[1], n4 >= k + 1 ? 1 : 0, 1); });
      chipAt(c8, 620, 300, p(2, 'هشت دهم', .5));
      var ew = [0, 0, 0, 0];
      ex.forEach(function (e, k) { var a = p(3, ['پس یک', 'برابر است با یک', 'هشت دهم', 'چهار صدم.'][k], .5); put(e, [512, 580, 640, 715][k] - 10, 365, a, 1); void ew; });
      ax.set(p(4, 0, .8), p(4, 0, 1.4));
      var sa = glow(p(4, 'ده قسمت', 2)) * .6 + p(4, 'جلو می‌رویم', .5) * .3; if (sa > 0) { op(seg, sa); seg.setAttribute('x', ax.X(10)); seg.setAttribute('width', f1(ax.X(20) - ax.X(10))); } else op(seg, 0);
      H4.set(sp(4, 'چهار قسمت', null, 1.8) * 4, function (k) { return ax.X(10 + k); }, 434, 4, 1);
      put(mk, ax.X(14), 440, p(4, 'یک ممیز هشتاد', .5), 1); put(mkl, ax.X(14), 495, p(4, 'یک ممیز هشتاد', .5), 1);
      thk(x, sh, 620, 330);
      bAt(bs, ax.X(14), 440, t, x, 4, W(4, 'یک ممیز هشتاد'));
    };
  };

  /* ───────── ص۱۳۴ کار در کلاس ۲: الگوهای صدم ───────── */
  A.pat2 = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['الگوها را ادامه دهید', 0, W(0, 'الگوها')]], gap: 240 }), L = Q.layer;
    var R1 = patt(sv, L, { x0: 90, x1: 690, y: 215, vals: ['15.77', '15.78', '15.79', '15.80', '15.81', '15.82', '15.83', '15.84'], given: 2, lab: '+0.01', col: BLUE });
    var R2 = patt(sv, L, { x0: 70, x1: 710, y: 400, vals: ['0.34', '0.36', '0.38', '0.40', '0.42', '0.44', '0.46', '0.48', '0.50', '0.52', '0.54'], given: 3, lab: '+0.02', col: GRN, sub: 2, size: 15 });
    var e158 = pc(sv, L, '= ۱۵٫۸', RED, '#fff5f5', 16), e04 = pc(sv, L, '= ۰٫۴', RED, '#fff5f5', 15), e05 = pc(sv, L, '= ۰٫۵', RED, '#fff5f5', 15);
    var carry = pc(sv, L, '۱۰ صدم = ۱ دهم', PUR, '#f3f0ff', 17), dg = pc(sv, L, 'رقم صدم ۷ ← ۸', BLUE, '#e7f5ff', 17);
    var rule = pc(sv, L, 'صفرِ آخر اعشار، مقدار را عوض نمی‌کند', TEAL, '#e6fcf5', 18), st = TB.strike(L);
    var thk = think(sv, L), bs = K.burst(L, 16);
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x), sp = function (i, a, b, d) { return spanT(cx, t, x, i, a, b, d); };
      var u1 = sp(1, 'هفتاد و هشت صدم', null, 1.2) + sp(2, 'هفتاد و نه', null, 1) + sp(2, 'پانزده و هشتاد', null, 1) + sp(3, 'هشتاد و یک', 'هشتاد و چهار') * 3 + sp(3, 'هشتاد و چهار', null, .8);
      R1.set(p(1, 0, .8), u1);
      chipAt(dg, 380, 140, p(1, 'رقم صدم', .5) * (1 - p(2, 0, .5)));
      chipAt(carry, 380, 140, p(2, 'ده صدم', .5) * (1 - p(3, 0, .5)));
      chipAt(e158, R1.X(3), 275, p(2, 'هشت دهم', .5));
      var u2 = sp(4, 'سی و شش', null, .4) * 0 + sp(4, 'سی و هشت، بعد', null, .1) * 0 + sp(4, 'چهل صدم', null, 1) + sp(4, 'چهل و دو', 'چهل و هشت صدم') * 3 + sp(4, 'چهل و هشت صدم', null, .8) + sp(5, 'پنجاه صدم', null, 1) + sp(5, 'پنجاه و دو', null, 1) + sp(5, 'پنجاه و چهار', null, 1);
      R2.set(p(4, 0, .8), u2);
      chipAt(e04, R2.X(3), 455, p(4, 'چهار دهم', .5)); chipAt(e05, R2.X(8), 455, p(5, 'پنج دهم', .5));
      chipAt(rule, 380, 320, p(6, 'صفر در آخر', .6));
      var sx = R1.X(3) + 18; st.set(p(6, 'برابر است', .6), sx - 7, 252, sx + 7, 230);
      thk(x, sh, 640, 320);
      bAt(bs, 380, 320, t, x, 6, W(6, 'برابر است'));
    };
  };

  /* ───────── فعالیت ۱: سکهٔ بهار آزادی ۸٫۱۳۳ (ذره‌بین‌های پی‌درپی) ───────── */
  A.coin = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['جرم سکه: ۸٫۱۳۳ گرم', 0, W(0, 'سکهٔ بهار')], ['هر بار ده قسمت مساوی', 0, W(0, 'ده قسمت')]], gap: 300 }), L = Q.layer;
    var dg = dnum(L, '8.133', { size: 38, fill: INK }), DX = 400, DY = 132, dh = halo(L, ORA, 4);
    var coinI = g(L); S(coinI, 'circle', { r: 24, fill: '#fcc419', stroke: '#e67700', 'stroke-width': 3 }); S(coinI, 'circle', { r: 16, fill: 'none', stroke: '#e67700', 'stroke-width': 1.5 }); op(coinI, 0);
    function mkA(y, n, labs, ls) { var c = g(L); var a = axisN(c, { x0: 100, x1: 660, y: y, n: n, major: 10, half: 5, labs: labs, size: ls || 15 }); op(c, 0); return { c: c, a: a }; }
    var A1 = mkA(195, 70, function (k) { return k % 10 === 0 ? String(5 + k / 10) : null; });
    var A2 = mkA(310, 10, function (k) { return k === 0 ? '8' : k === 10 ? '9' : '8.' + k; });
    var A3 = mkA(430, 10, function (k) { return k === 0 ? '8.1' : k === 10 ? '8.2' : '8.1' + k; }, 14);
    var A4 = mkA(430, 10, function (k) { return k === 0 ? '8.13' : k === 10 ? '8.14' : '8.13' + k; }, 14);
    A1.a.set(1, 1); A2.a.set(1, 1); A3.a.set(1, 1); A4.a.set(1, 1);
    var Z1 = zoomC(L), Z2 = zoomC(L), Z3 = zoomC(L), lens = lensE(L, 28);
    var zs = [0, 0, 0].map(function () { return halo(L, ORA, 4); });
    var H3 = hops(L, 3, RED), mk = dotE(L, RED, 8), lbl = pc(sv, L, '۸٫۱۳۳ گرم', RED, '#fff5f5', 18);
    var thk = think(sv, L), bs = K.burst(L, 16);
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x), sp = function (i, a, b, d) { return spanT(cx, t, x, i, a, b, d); };
      put(dg, DX, DY, p(1, 0, .6), 1); pop(coinI, 300, DY, p(1, 0, .6));
      var hk = (x.k - 1) <= 1 ? 0 : (x.k - 1) === 2 ? 1 : (x.k - 1) === 3 ? 2 : (x.k - 1) === 4 ? 3 : 4;
      if ((x.k - 1) >= 1) { var ch2 = dg.chars[hk === 0 ? 0 : hk + 1] || dg.chars[0]; haloAt(dh, DX + ch2.x, DY, 30, 46, p(1, 0, .6)); } else haloAt(dh, 0, 0, 0, 0, 0);
      var s5 = p(4, 0, 1.2);
      op(A1.c, p(1, 0, .8) * (1 - s5)); at(A1.c, 0, -120 * s5);
      op(A2.c, p(1, 'ده قسمت', .8)); at(A2.c, 0, -120 * s5);
      op(A3.c, p(2, 'ذره‌بین دوم', .8)); at(A3.c, 0, -120 * s5);
      op(A4.c, p(4, 'ده قسمت', .8));
      var y1 = 195 - 120 * s5, y2 = 310 - 120 * s5, y3 = 430 - 120 * s5;
      var l1 = p(1, 'ذره‌بین', 1); pop(lens, lerp(A1.a.X(30), A1.a.X(35), eio(l1)), y1, l1 * (1 - p(2, 0, .5)));
      Z1.set(p(1, 'بزرگ می‌کند', 1) * (1 - s5), A1.a.X(30), A1.a.X(40), y1 + 12, 100, 660, y2 - 14);
      haloAt(zs[0], (A1.a.X(30) + A1.a.X(40)) / 2, y1, A1.a.X(40) - A1.a.X(30) + 16, 30, p(1, 'بین هشت و نه', .5) * (1 - p(2, 0, .5)));
      Z2.set(p(2, 'ذره‌بین دوم', 1) * (1 - p(5, 0, .5)), A2.a.X(1), A2.a.X(2), y2 + 12, 100, 660, y3 - 14);
      haloAt(zs[1], (A2.a.X(1) + A2.a.X(2)) / 2, y2, A2.a.X(2) - A2.a.X(1) + 16, 30, p(2, 'هشت و یک دهم', .5) * (1 - p(3, 0, .5)));
      haloAt(zs[2], (A3.a.X(3) + A3.a.X(4)) / 2, y3, A3.a.X(4) - A3.a.X(3) + 16, 30, p(3, 'سیزده صدم', .5) * (1 - p(4, 'ده قسمت', .5)));
      Z3.set(p(4, 'ده قسمت', 1), A3.a.X(3), A3.a.X(4), y3 + 12, 100, 660, 430 - 14);
      H3.set(sp(4, 'سه قسمت بعد', null, 1.8) * 3, A4.a.X, 424, 3, 1);
      put(mk, A4.a.X(3), 430, p(4, 'جای سکه', .5), 1); chipAt(lbl, A4.a.X(3), 488, p(4, 'جای سکه', .5));
      thk(x, sh, 640, 260);
      bAt(bs, A4.a.X(3), 430, t, x, 4, W(4, 'جای سکه'));
    };
  };

  /* ───────── ص۱۳۵ فعالیت ۲: ستون هزارم، ۸٫۱۳۳ در جدول، گسترده ───────── */
  A.thousandth = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['ستون هزارم', 0, W(0, 'مرتبهٔ هزارم')], ['۸٫۱۳۳ در جدول', 0, W(0, 'در جدول')], ['گسترده', 0, W(0, 'گستردهٔ')]], gap: 220 }), L = Q.layer;
    var tb = pvt(sv, L, { x: 190, y: 125, cw: 100, hh: 38, rh: 44, rows: 1, cols: ['یکان', 'دهم', 'صدم', 'هزارم'], dot: 0, hcol: ['#ffd8a8', '#ffd8a8', '#ffd8a8', '#ffc9c9'] });
    var vals = ['1', '0.1', '0.01', '0.001'].map(function (s) { return nl(L, s, BLUE, 17); });
    var cell = g(L); K.rr(cell, -55, -55, 110, 110, 4, '#fff', INK, 3); var sf = S(cell, 'rect', { x: -55, y: -55, width: 11, height: 110, fill: '#ff8787' }), sls = [];
    for (var i = 1; i < 10; i++) sls.push(S(cell, 'line', { x1: -55 + i * 11, x2: -55 + i * 11, y1: -55, y2: 55, stroke: '#495057', 'stroke-width': 1.3 }));
    T(cell, 0, 76, 'یک صدم', { size: 15, w: 900, fill: PNK }); op(cell, 0);
    var cmp = eqc(sv, L, '0.001 < 0.01', RED, 20);
    var num = dnum(L, '8.133', { size: 44, fill: INK }), NX = 300, NY = 292;
    var dd = ['8', '1', '3', '3'].map(function (s) { return nl(L, s, PNK, 28); });
    var TX = [150, 250, 370, 500], terms = ['8', '+ 0.1', '+ 0.03', '+ 0.003'].map(function (s, k) { return nl(L, s, [INK, BLUE, GRN, RED][k], 26); });
    var fr = [eqc(sv, L, '100/1000 = 1/10', BLUE, 17), eqc(sv, L, '30/1000 = 3/100', GRN, 17), eqc(sv, L, '3/1000', RED, 17)];
    var ch3 = [eqc(sv, L, '10 × 0.001 = 0.01', RED, 21), eqc(sv, L, '10 × 0.01 = 0.1', GRN, 21), eqc(sv, L, '10 × 0.1 = 1', BLUE, 21)];
    var arcs = [2, 1, 0].map(function (k) { return K.arc(sv, L, 190 + (k + 1) * 100 + 30, 190 + k * 100 + 70, 120, true, '× 10', ORA, 14); });
    var thk = think(sv, L), bs = K.burst(L, 16);
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x);
      var c0 = p(1, 0, .7), c3 = p(1, 'سمت راست', .9); tb.set([c0, c0, c0, c3], c0, [0, 0, 0, 1]);
      vals.forEach(function (e, k) { put(e, tb.X(k), 232, k < 3 ? c0 : c3, 1); });
      var o1 = 1 - p(2, 0, .5); pop(cell, 640, 330, p(1, 'اگر یک صدم', .6) * o1);
      sls.forEach(function (l, k) { op(l, cl(p(1, 'ده قسمت', 1.2) * 9 - k)); }); op(sf, p(1, 'هر قسمت', .5));
      chipAt(cmp, 640, 450, p(1, 'کوچک‌تر است', .5) * o1);
      var o5 = 1 - p(5, 0, .6);
      put(num, NX, NY, p(2, 0, .6) * o5, 1);
      [['یکان هشت', 0], ['دهم یک', 2], ['صدم سه', 3], ['هزارم سه', 4]].forEach(function (q, k) { flyTo(dd[k], NX + num.chars[q[1]].x, NY, tb.X(k), tb.Y(0), p(2, q[0], .9), 60); });
      [['هشت،', 0], ['یک دهم', 1], ['سه صدم', 2], ['سه هزارم', 3]].forEach(function (q, k) { flyTo(terms[k], tb.X(k), tb.Y(0), TX[k] + 30, 372, p(3, q[0], .9) * o5, 40); if (p(3, q[0], .9) >= 1) at(terms[k], TX[k] + 30, 372); op(terms[k], p(3, q[0], .3) * o5); });
      fr.forEach(function (c, k) { chipAt(c, [190, 400, 590][k], 440, p(4, ['صد هزارم', 'سی هزارم', 'به اضافهٔ سه هزارم'][k], .5) * o5); });
      ch3.forEach(function (c, k) { chipAt(c, 380, 300 + k * 60, p(5, ['یک هزارم می‌شود', 'یک صدم می‌شود', 'یک دهم می‌شود'][k], .5)); });
      arcs.forEach(function (a, k) { a.set(p(5, ['یک هزارم می‌شود', 'یک صدم می‌شود', 'یک دهم می‌شود'][k], .8)); });
      thk(x, sh, 640, 330);
      bAt(bs, 380, 420, t, x, 5, W(5, 'یک دهم می‌شود'));
    };
  };

  /* ───────── فعالیت ۳: چهار الگوی اعشاری ───────── */
  A.pat3 = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['الگوها را ادامه دهید', 0, W(0, 'الگوها')]], gap: 240 }), L = Q.layer;
    var R = [
      patt(sv, L, { x0: 90, x1: 700, y: 160, hh: 20, vals: ['2.137', '2.138', '2.139', '2.140', '2.141', '2.142', '2.143', '2.144'], given: 3, lab: '+0.001', col: GRN, size: 16 }),
      patt(sv, L, { x0: 90, x1: 700, y: 252, hh: 20, vals: ['27.850', '27.855', '27.860', '27.865', '27.870', '27.875', '27.880', '27.885'], given: 3, lab: '+0.005', col: BLUE, size: 14, sub: 5 }),
      patt(sv, L, { x0: 90, x1: 700, y: 344, hh: 20, vals: ['0.9', '0.92', '0.94', '0.96', '0.98', '1', '1.02', '1.04'], given: 3, lab: '+0.02', col: ORA, sub: 2 }),
      patt(sv, L, { x0: 90, x1: 700, y: 436, hh: 20, vals: ['0.4', '0.35', '0.3', '0.25', '0.2', '0.15', '0.1', '0.05'], given: 3, lab: '−0.05', col: PNK, dir: -1, sub: 5 })];
    var e1 = pc(sv, L, '۱۰ هزارم = ۱ صدم', GRN, '#ebfbee', 15), e3 = pc(sv, L, '۱۰۰ صدم = ۱', ORA, '#fff4e6', 15);
    var thk = think(sv, L), bs = K.burst(L, 16);
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x), sp = function (i, a, b, d) { return spanT(cx, t, x, i, a, b, d); };
      R[0].set(p(1, 0, .8), 2 * sp(1, 'صد و سی و هشت', null, 1.6) + sp(1, 'دو و صد و چهل', null, 1) + 4 * sp(1, 'صد و چهل و یک', null, 3.2));
      chipAt(e1, R[0].X(3), 206, p(1, 'یک صدم می‌شود', .5) * (1 - p(2, 0, .5)));
      R[1].set(p(2, 0, .8), 2 * sp(2, 'پنج هزارم اضافه', null, 1.6) + 5 * sp(2, 'هشتصد و شصت و پنج', null, 6));
      R[2].set(p(3, 0, .8), 2 * sp(3, 'نود و دو', null, 1.6) + 2 * sp(3, 'نود و شش', null, 1.8) + sp(3, 'صد صدم', null, 1.2) + 2 * sp(3, 'یک و دو صدم', null, 2.4));
      chipAt(e3, R[2].X(5), 386, p(3, 'یعنی یک', .5) * (1 - p(4, 0, .5)));
      R[3].set(p(4, 0, .8), 2 * sp(4, 'سی و پنج صدم', null, 1.6) + 5 * sp(4, 'بیست و پنج صدم', null, 6));
      thk(x, sh, 640, 300);
      bAt(bs, R[3].X(7), 436, t, x, 4, W(4, 'یک دهم و پنج'));
    };
  };

  /* ───────── ص۱۳۶ کار در کلاس ۱: ۲٫۹۴۵ روی شکل و در جدول ───────── */
  A.twopt945 = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['۲٫۹۴۵ را رنگ کن', 0, W(0, 'روی شکل')], ['جدول ارزش مکانی', 0, W(0, 'جدول')]], gap: 260 }), L = Q.layer;
    var S1 = usq(L, 40, 140, 170, { col: LBLU }), S2 = usq(L, 230, 140, 170, { col: LBLU }), S3 = usq(L, 420, 140, 170, { col: LBLU });
    var cnt = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (k) { return nl(L, String(k), BLUE, 13); }), c4 = [1, 2, 3, 4].map(function (k) { return nl(L, String(k), PNK, 10); });
    var bub = g(L); S(bub, 'path', { d: 'M-62 -50 Q-62 -62 -50 -62 L50 -62 Q62 -62 62 -50 L62 50 Q62 62 50 62 L-50 62 Q-62 62 -62 50 L-62 10 L-86 0 L-62 -6 Z', fill: '#fcc2d7', stroke: PNK, 'stroke-width': 2.5 });
    K.rr(bub, -45, -45, 90, 90, 2, '#fff', INK, 2); var bs5 = [], bl = [];
    for (var i = 0; i < 10; i++) { bs5.push(S(bub, 'rect', { x: -45 + i * 9, y: -45, width: 9, height: 90, fill: '#f06595' })); if (i) bl.push(S(bub, 'line', { x1: -45 + i * 9, x2: -45 + i * 9, y1: -45, y2: 45, stroke: '#495057', 'stroke-width': 1.2 })); }
    op(bub, 0);
    var sliv = S(L, 'rect', { fill: '#f06595' }); op(sliv, 0); var lh = halo(L, PNK, 3);
    var rows = [eqc(sv, L, '9 × 1/10 = 9/10 = 0.9', BLUE, 19), eqc(sv, L, '4 × 1/100 = 4/100 = 0.04', PNK, 19), eqc(sv, L, '5 × 1/1000 = 5/1000 = 0.005', RED, 19)];
    var num = dnum(L, '2.945', { size: 40, fill: INK }), NX = 130, NY = 440;
    var tb = pvt(sv, L, { x: 290, y: 380, cw: 100, hh: 34, rh: 44, rows: 1, cols: ['یکان', 'دهم', 'صدم', 'هزارم'], dot: 0 });
    var dd = ['2', '9', '4', '5'].map(function (s) { return nl(L, s, PNK, 26); });
    var thk = think(sv, L), bs = K.burst(L, 16);
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x), sp = function (i, a, b, d) { return spanT(cx, t, x, i, a, b, d); };
      var a0 = p(1, 0, .6);
      S1.set(a0, 0, 0, 100 * p(1, 'دو مربع', 1)); S2.set(a0, 0, 0, 100 * p(1, 'کامل رنگ', 1));
      var n9 = sp(2, 'یک، دو', 'نه نوار.') * 90, n4 = sp(3, 'چهار خانه', null, 1.6) * 4;
      S3.set(a0, a0, a0, n9 + n4);
      cnt.forEach(function (e, k) { put(e, 420 + (k + .5) * 17, 132, (n9 >= (k + 1) * 10 ? 1 : 0) * (1 - p(5, 0, .5)), 1); });
      c4.forEach(function (e, k) { var c = S3.cell(90 + k); put(e, c[0], c[1], n4 >= k + 1 ? 1 : 0, 1); });
      var o5 = 1 - p(5, 0, .6);
      rows.forEach(function (c, k) { chipAt(c, 380, 360 + k * 50, p(k + 2, k === 0 ? 'نه ضرب' : k === 1 ? 'چهار ضرب' : 'پنج قسمت را', .5) * o5); });
      var cc = S3.cell(94), cs = S3.cs;
      haloAt(lh, cc[0], cc[1], cs + 6, cs + 6, p(4, 'ذره‌بین', .5) * o5);
      pop(bub, 680, 230, p(4, 'مثل حباب', .6) * o5);
      bl.forEach(function (l, k) { op(l, cl(p(4, 'ده قسمت باریک', 1) * 9 - k)); });
      var u5 = sp(4, 'پنج قسمت را', null, 1.6) * 5; bs5.forEach(function (r, k) { op(r, cl(u5 - k)); });
      if (u5 > 0) { op(sliv, 1); sliv.setAttribute('x', f1(cc[0] - cs / 2)); sliv.setAttribute('y', f1(cc[1] - cs / 2)); sliv.setAttribute('height', f1(cs)); sliv.setAttribute('width', f1(cs * Math.min(5, u5) / 10)); } else op(sliv, 0);
      put(num, NX, NY, p(5, 0, .6), 1); tb.set(p(5, 0, .8), p(5, 0, .8));
      [['یکان دو', 0], ['دهم نه', 2], ['صدم چهار', 3], ['هزارم پنج', 4]].forEach(function (q, k) { flyTo(dd[k], NX + num.chars[q[1]].x, NY, tb.X(k), tb.Y(0), p(5, q[0], .9), 50); });
      thk(x, sh, 680, 230);
      bAt(bs, tb.X(3), tb.Y(0), t, x, 5, W(5, 'هزارم پنج'));
    };
  };

  /* ───────── کار در کلاس ۲: مقایسهٔ رقم‌به‌رقم در جدول ───────── */
  A.compare = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['هر جفت را مقایسه کنید', 0, W(0, 'مقایسه')], ['جدول ارزش مکانی', 0, W(0, 'جدول')]], gap: 280 }), L = Q.layer;
    var D = [ ['3.027', '3.27', ['', '3', '0', '2', '7'], ['', '3', '2', '7', ''], 2, '<', 'رقم دهمِ اولی', 'پس اولی'],
      ['13.74', '4.215', ['1', '3', '7', '4', ''], ['', '4', '2', '1', '5'], 0, '>', 'قسمت صحیح', 'همین کافی'],
      ['0.100', '0.25', ['', '0', '1', '0', '0'], ['', '0', '2', '5', ''], 2, '<', 'رقم دهم', 'پس صد'],
      ['3.06', '3.056', ['', '3', '0', '6', ''], ['', '3', '0', '5', '6'], 3, '>', 'رقم صدم', 'پس سه'],
      ['2.450', '2.45', ['', '2', '4', '5', '0'], ['', '2', '4', '5', ''], 5, '=', 'رقم‌به‌رقم', 'مساوی'],
      ['30.07', '0.37', ['3', '0', '0', '7', ''], ['', '0', '3', '7', ''], 0, '>', 'قسمت صحیح', 'پس اولی'] ];
    var tb = pvt(sv, L, { x: 230, y: 130, cw: 86, hh: 34, rh: 46, rows: 2, cols: ['دهگان', 'یکان', 'دهم', 'صدم', 'هزارم'], dot: 1, hs: 15 });
    var dg = [0, 1].map(function () { return [0, 1, 2, 3, 4].map(function () { return nl(L, '', INK, 26); }); });
    var nm = [0, 1].map(function () { return nl(L, '', PUR, 22); }), sign = nl(L, '', RED, 46), scan = halo(L, ORA, 4), eqs = [0, 1, 2, 3, 4].map(function () { return nl(L, '=', GRN, 16); });
    var res = D.map(function (d) { return eqc(sv, L, d[0] + ' ' + d[5] + ' ' + d[1], RED, 17); });
    var thk = think(sv, L), bs = K.burst(L, 16);
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x), sp = function (i, a, b, d) { return spanT(cx, t, x, i, a, b, d); };
      tb.set(p(1, 0, .8), p(1, 0, .8));
      var k = Math.max(0, Math.min(5, (x.k - 1) - 1)), i = k + 1, d = D[k], a0 = p(i, 0, .6);
      [0, 1].forEach(function (r) {
        setT(nm[r], d[r]); put(nm[r], 150, tb.Y(r), a0, 1);
        dg[r].forEach(function (e, c) { var s = d[2 + r][c], scanned = sp(i, d[6], d[7]) * (d[4] === 5 ? 5 : d[4] + 1) > c; setT(e, s || (scanned && c > 0 ? '0' : '')); fillc(e, s ? INK : '#adb5bd'); put(e, tb.X(c), tb.Y(r), cl(a0 * 5 - c * .6), 1); });
      });
      var u = sp(i, d[6], d[7]) * (d[4] === 5 ? 5 : d[4] + 1), cc = Math.min(d[4] === 5 ? 4 : d[4], Math.floor(u));
      haloAt(scan, tb.X(cc), (tb.Y(0) + tb.Y(1)) / 2, 80, 104, u > 0 ? 1 : 0);
      eqs.forEach(function (e, c) { put(e, tb.X(c), (tb.Y(0) + tb.Y(1)) / 2, (u > c + 1 || (d[4] === 5 && u > c + .9)) && (c < d[4] || d[4] === 5) ? 1 : 0, 1); });
      setT(sign, d[5]); put(sign, 690, (tb.Y(0) + tb.Y(1)) / 2, p(i, d[7], .5), 1);
      res.forEach(function (c, j) { chipAt(c, 160 + (j % 3) * 220, 365 + Math.floor(j / 3) * 55, j < k ? 1 : j === k ? p(i, d[7], .5, .05) : 0); });
      thk(x, sh, 690, 230);
      bAt(bs, 690, 230, t, x, 6, W(6, 'پس اولی'));
    };
  };

  /* ───────── ص۱۳۷ تمرین ۱: گسترده ← عدد و عدد ← گسترده ───────── */
  A.expand = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['گسترده ← عدد', 0, W(0, 'عدد مربوط')], ['عدد ← گسترده', 0, W(0, 'گستردهٔ عددهای')]], gap: 260 }), L = Q.layer;
    var tb = pvt(sv, L, { x: 215, y: 125, cw: 90, hh: 36, rh: 46, rows: 1, cols: ['دهگان', 'یکان', 'دهم', 'صدم', 'هزارم'], dot: 1, hs: 15 });
    var D = [ { terms: ['2', '0.1', '0.04', '0.008'], col: [1, 2, 3, 4], dig: ['2', '1', '4', '8'], nd: ['دو در یکان', 'یک دهم در', 'چهار صدم در', 'هشت هزارم در'], res: '2.148', rn: 'عدد می‌شود', fwd: 1 },
      { terms: ['7', '0.1', '0.005'], col: [1, 2, 4], dig: ['7', '1', '5'], nd: ['هفت،', 'یک دهم و', 'پنج هزارم.'], res: '7.105', rn: 'هفت و صد', fwd: 1, zero: [3, 'جایش صفر'] },
      { num: '14.257', terms: ['10', '4', '0.2', '0.05', '0.007'], col: [0, 1, 2, 3, 4], dig: ['1', '4', '2', '5', '7'], nd: ['ده،', 'چهار،', 'دو دهم،', 'پنج صدم', 'هفت هزارم'], fwd: 0, put: 'در جدول' },
      { num: '10.019', terms: ['10', '0.01', '0.009'], col: [0, 3, 4], dig: ['1', '0', '0', '1', '9'], nd: ['پس ده', 'یک صدم', 'نه هزارم'], fwd: 0, put: 'ده و نوزده', zs: [1, 2, 'صفرند'] } ];
    var EX0 = [120, 250, 380, 510, 640], EY = 280;
    var tm = [0, 1, 2, 3, 4].map(function () { return nl(L, '', INK, 26); }), pl = [0, 1, 2, 3].map(function () { return nl(L, '+', '#868e96', 24); }), eq = nl(L, '=', '#868e96', 26);
    var cdig = [0, 1, 2, 3, 4].map(function () { return nl(L, '', PNK, 28); }), resE = nl(L, '', GRN, 30), xs = [0, 1].map(function () { return TB.strike(L); });
    var hist = ['2 + 0.1 + 0.04 + 0.008 = 2.148', '7 + 0.1 + 0.005 = 7.105', '14.257 = 10 + 4 + 0.2 + 0.05 + 0.007', '10.019 = 10 + 0.01 + 0.009'].map(function (s, k) { return eqc(sv, L, s, [BLUE, PUR, ORA, GRN][k], 16); });
    var thk = think(sv, L), bs = K.burst(L, 16);
    var COLS = ['', '', 'دهم', 'صدم', 'هزارم'];
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x);
      tb.set(p(1, 0, .8), p(1, 0, .8));
      var k = Math.max(0, Math.min(3, (x.k - 1) - 1)), i = k + 1, d = D[k], a0 = p(i, 0, .6), n = d.terms.length;
      var xs0 = EX0.slice(0, n).map(function (v) { return v + (5 - n) * 60; });
      cdig.forEach(function (e) { op(e, 0); });
      if (d.fwd) {
        tm.forEach(function (e, j) { if (j >= n) { op(e, 0); return; } setT(e, d.terms[j]); fillc(e, INK); put(e, xs0[j], EY, a0, 1); });
        d.terms.forEach(function (s, j) { var c = cdig[d.col[j]]; setT(c, d.dig[j]); flyTo(c, xs0[j], EY - 30, tb.X(d.col[j]), tb.Y(0), p(i, d.nd[j], .9), 50); });
        if (d.zero) { var cz = cdig[d.zero[0]]; setT(cz, '0'); fillc(cz, RED); put(cz, tb.X(d.zero[0]), tb.Y(0), p(i, d.zero[1], .5), 1); } else fillc(cdig[3], PNK);
        setT(resE, '= ' + d.res); put(resE, 380, 350, p(i, d.rn, .6), 1);
        op(eq, 0);
      } else {
        var dn = d.num.replace('.', ''); var a1 = p(i, d.put, .9);
        setT(resE, d.num); put(resE, 140, 350, a0, 1);
        d.dig.forEach(function (s, j) { var c = cdig[j]; setT(c, s); fillc(c, PNK); flyTo(c, 110 + j * 15, 350, tb.X(j), tb.Y(0), cl(a1 * 2 - j * .15), 40); }); void dn;
        put(eq, 220, 350, p(i, d.nd[0], .5), 1);
        tm.forEach(function (e, j) { if (j >= n) { op(e, 0); return; } setT(e, d.terms[j]); fillc(e, [INK, INK, BLUE, GRN, RED][d.col[j]]); var a = p(i, d.nd[j], .9); flyTo(e, tb.X(d.col[j]), tb.Y(0), 280 + j * 95, 350, a, 50); });
      }
      pl.forEach(function (e, j) { if (j >= n - 1) { op(e, 0); return; } var a = d.fwd ? a0 : p(i, d.nd[j + 1], .6); put(e, d.fwd ? (xs0[j] + xs0[j + 1]) / 2 : 280 + j * 95 + 47, d.fwd ? EY : 350, a, 1); });
      xs.forEach(function (s, j) { if (d.zs) { var c = d.zs[j]; s.set(p(i, d.zs[2], .6), tb.X(c) - 14, tb.Y(0) + 16, tb.X(c) + 14, tb.Y(0) - 16); } else s.set(0); });
      hist.forEach(function (c, j) { chipAt(c, j % 2 ? 560 : 200, 420 + Math.floor(j / 2) * 52, j < k ? 1 : j === k ? p(i, d.fwd ? d.rn : d.nd[n - 1], .5, .1) : 0); });
      void COLS;
      thk(x, sh, 640, 300);
      bAt(bs, 380, 350, t, x, 4, W(4, 'نه هزارم'));
    };
  };

  /* ───────── تمرین ۲: ابرها — رقمی کردن، زرد و بنفش، مرتب کردن ───────── */
  function cloudE(p, w) {
    var c = g(p), h = 30, r = w / 2;
    S(c, 'path', { d: 'M' + (-r) + ' 8 Q' + (-r - 10) + ' -10 ' + (-r + 14) + ' -16 Q' + (-r + 20) + ' -34 0 -30 Q' + (r - 16) + ' -36 ' + (r - 10) + ' -14 Q' + (r + 12) + ' -6 ' + r + ' 10 Q' + (r - 6) + ' ' + (h - 4) + ' 0 ' + (h - 6) + ' Q' + (-r + 4) + ' ' + (h - 2) + ' ' + (-r) + ' 8 Z', fill: '#fff', stroke: '#495057', 'stroke-width': 2.2 });
    c.bg = c.firstChild; op(c, 0); return c;
  }
  A.clouds = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['زرد: بین ۰ و ۱', 0, W(0, 'زرد')], ['بنفش: بزرگ‌تر از ۱', 0, W(0, 'بنفش')]], gap: 280 }), L = Q.layer;
    K.rr(L, 30, 118, 700, 392, 16, '#d0ebff', 'none', 0);
    var C0 = [ ['0.025', null, 110, 170, 0, 1, 'بیست و پنج هزارم'], ['2.183', null, 560, 160, 1, 6, 'دو و صد و هشتاد'], ['4.7', '۴ و ۷ دهم', 640, 240, 1, 8, 'چهار و هفت دهم،'], ['0.003', null, 380, 215, 0, 0, 'سه هزارم،'],
      ['25.1', 'بیست و پنج و یک دهم', 210, 290, 1, 9, 'بیست و پنج و یک دهم و'], ['3.05', null, 420, 315, 1, 7, 'سه و پنج صدم'], ['0.8', null, 590, 300, 0, 3, 'هشت دهم'], ['0.97', null, 95, 385, 0, 4, 'نود و هفت صدم'],
      ['1.3', null, 235, 410, 1, 5, 'یک و سه دهم'], ['2000000', 'دو میلیون', 420, 430, 1, 10, 'دو میلیون'], ['0.25', 'بیست و پنج صدم', 630, 415, 0, 2, 'بیست و پنج صدم'] ];
    var CL = C0.map(function (q) { var w = q[1] ? 150 : 100, c = cloudE(L, w), t1 = T(c, 0, 0, q[0], { size: 19, w: 900, fill: INK, ltr: true }), t2 = q[1] ? T(c, 0, 0, q[1], { size: 15, w: 900, fill: INK }) : null; return { c: c, t1: t1, t2: t2, q: q }; });
    var lt = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(function () { return nl(L, '<', RED, 20); });
    var thk = think(sv, L), bs = K.burst(L, 16);
    function sortPos(rank) { return rank < 5 ? [110 + rank * 135, 185] : [80 + (rank - 5) * 120, 360]; }
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x);
      var mv = Math.max(p(4, 0, 1.6), 0);
      CL.forEach(function (o, k) {
        var q = o.q, conv = q[1] ? p(1, [null, null, 'چهار و هفت', null, 'بیست و پنج و یک', null, null, null, null, 'دو میلیون', 'بیست و پنج صدم،'][k] || 'بیست', .8) : 1;
        if (o.t2) { op(o.t2, 1 - conv); op(o.t1, conv); } else op(o.t1, 1);
        var yel = q[4] === 0 ? p(2, q[6], .5) : 0, pur = q[4] === 1 ? p(3, q[6], .5) : 0;
        fillc(o.c.bg, yel > 0 ? '#ffe066' : pur > 0 ? '#d0bfff' : '#fff');
        var ps = sortPos(q[5]), mvk = q[5] < 5 ? p(4, q[6], .9) : p(5, q[6], .9);
        var wy = q[4] === 1 ? lerp(q[3], 300 + (q[3] - 160) * .5, eio(p(4, 0, 1))) : q[3], X = lerp(q[2], ps[0], eio(mvk)), Y = lerp(wy, ps[1], eio(mvk)), sc = lerp(1, q[1] ? .78 : .9, eio(mvk));
        at(o.c, X, Y, sc * (1 + .08 * glow(yel + pur > 0 && yel + pur < 1 ? yel + pur : 0))); op(o.c, p(1, 0, .6, k * .01));
      });
      void mv;
      lt.forEach(function (e, j) { var r = j, a = r < 4 ? p(4, C0.filter(function (q) { return q[5] === r + 1; })[0][6], .5) : r === 4 ? p(5, 0, .5) : p(5, C0.filter(function (q) { return q[5] === r + 1; })[0][6], .5);
        var A1 = sortPos(r), B1 = sortPos(r + 1); if (r === 4) put(e, 700, 272, a, 1); else put(e, (A1[0] + B1[0]) / 2, A1[1], a, 1); });
      thk(x, sh, 640, 300);
      bAt(bs, 380, 340, t, x, 5, W(5, 'دو میلیون'));
    };
  };

  /* ───────── ص۱۳۸ تمرین ۳: نقطه‌های روی محور (دهم و صدم، ذره‌بین) ───────── */
  A.axis = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['عدد هر نقطه؟', 0, W(0, 'عدد اعشاری هر')], ['س = ۰٫۹۸', 0, W(0, 'نود و هشت')], ['ج بین ۰٫۶۱ و ۰٫۶۲', 0, W(0, 'عدد جیم')]], gap: 230 }), L = Q.layer;
    var AY = 410, ax = axisN(L, { x0: 60, x1: 720, y: AY, n: 120, major: 10, half: 5, labs: function (k) { return k === 0 ? '0' : k === 100 ? '1' : null; }, size: 18 });
    var tl = [1, 2, 3, 4, 5, 6, 7, 8, 9, 11].map(function (k) { return nl(L, k === 11 ? '1.1' : '0.' + k, '#868e96', 12); });
    var Ht = hops(L, 10, PUR), ZX0 = 190, ZX1 = 590, ZY = 222, zb = g(L); K.rr(zb, ZX0 - 46, ZY - 58, ZX1 - ZX0 + 92, 116, 16, '#fff', '#4dabf7', 3); op(zb, 0);
    var zax = axisN(L, { x0: ZX0, x1: ZX1, y: ZY, n: 10, major: 10, half: 5, labs: function () { return null; } }), z0 = nl(L, '', INK, 19), z1 = nl(L, '', INK, 19), cone = zoomC(L), zh = hops(L, 10, ORA), zar = arrE(L, RED);
    var PTS = [['م', 4, '0.04', 2, 'نقطهٔ میم'], ['ب', 62, '0.62', 2, 'نقطهٔ ب'], ['ف', 118, '1.18', 3, 'نقطهٔ ف'], ['س', 98, '0.98', 4, 'آن‌جا را سین']];
    var pe = PTS.map(function (q) { return { ar: arrE(L, GRN), l: nr(L, q[0], GRN, 22), v: nl(L, q[2], GRN, 16) }; });
    var seg = S(L, 'rect', { y: AY - 10, height: 20, rx: 7, fill: GOLD }); op(seg, 0);
    var m11 = dotE(L, ORA, 7), l11 = nl(L, '1.1', ORA, 16), c11 = eqc(sv, L, '0.98 < 1.1 < 1.18', ORA, 19), cj = eqc(sv, L, '0.61 < 0.615 < 0.62', PNK, 19);
    var thk = think(sv, L), bs = K.burst(L, 16);
    /* zoom: [شروع به صدم, برچسب‌ها, تعداد پرش, جهت, شروع پرش, پیکان] */
    function zinfo(x, t) {
      var k = (x.k - 1), c0 = x.cues[k], e0 = x.ends[k]; if (c0 == null) return null; var fr = (t - c0) / Math.max(.1, e0 - c0), w = function (n) { return K.when(cx, k, n); };
      if (k === 1 && fr > w('هر دهم هم')) return { s: 60, a: '0.6', b: '0.7', n: 10, st: 'ده قسمت کوچک', ar: -1 };
      if (k === 2) return fr < w('نقطهٔ ب') ? { s: 0, a: '0', b: '0.1', n: 4, st: 'چهار قسمت', ar: 4 } : { s: 60, a: '0.6', b: '0.7', n: 2, st: 'دو صدم', ar: 2 };
      if (k === 3) return { s: 110, a: '1.1', b: '1.2', n: 8, st: 'هشت صدم', ar: 8 };
      if (k === 4) return { s: 90, a: '0.9', b: '1', n: 2, st: 'دو قسمت', ar: 8, back: 1 };
      if (k === 6 && fr > w('ذره‌بین')) return { s: 61, a: '0.61', b: '0.62', n: 5, st: 'مثلاً', ar: 5 };
      return null;
    }
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x), sp = function (i, a, b, d) { return spanT(cx, t, x, i, a, b, d); };
      ax.set(p(1, 0, .8), p(1, 0, 1.4));
      tl.forEach(function (e, k) { var kk = k < 9 ? k + 1 : 11; put(e, ax.X(kk * 10), AY + 24, p(1, 'هر قسمت یک دهم', .5, k * .01) * .9, 1); });
      Ht.set(sp(1, 'ده قسمت', null, 2.4) * 10, function (k) { return ax.X(k * 10); }, AY - 6, 10, 1 - p(1, 'هر دهم هم', .5));
      var z = zinfo(x, t), za = z ? 1 : 0;
      if (z) {
        var k = (x.k - 1), a0 = (x.k - 1) === 1 ? p(1, 'هر دهم هم', .7) : (x.k - 1) === 2 && z.s === 60 ? p(2, 'نقطهٔ ب', .7) : (x.k - 1) === 6 ? p(6, 'ذره‌بین', .7) : p(k, 0, .7);
        op(zb, a0); zax.set(a0, a0); setT(z0, z.a); setT(z1, z.b); put(z0, ZX0, ZY + 30, a0, 1); put(z1, ZX1, ZY + 30, a0, 1);
        var big = z.s === 61; cone.set(a0, ax.X(big ? 61 : z.s), ax.X(big ? 62 : z.s + 10), AY - 12, ZX0, ZX1, ZY + 56);
        var u = sp(k, z.st, null, Math.max(1, z.n * .35)) * z.n;
        zh.set(u, z.back ? function (j) { return zax.X(10 - j); } : zax.X, ZY - 4, z.n, 1);
        arrAt(zar, zax.X(z.ar), ZY - 30, z.ar >= 0 && u >= z.n ? 1 : 0);
      } else { op(zb, 0); zax.set(0); op(z0, 0); op(z1, 0); cone.set(0); zh.set(0); arrAt(zar, 0, 0, 0); }
      void za;
      PTS.forEach(function (q, k) { var o = pe[k], a = p(q[3], q[4], .6), xx = ax.X(q[1]); arrAt(o.ar, xx, AY - 4, a); put(o.l, xx, AY - 50, a, 1); put(o.v, xx, AY + 46, p(q[3], q[2] === '0.04' ? 'چهار صدم' : q[2] === '0.62' ? 'شصت و دو صدم' : q[2] === '1.18' ? 'یک و هجده' : 'سین می‌نامیم', .5), 1); });
      var sa = p(5, 'یعنی بین', .6); if (sa > 0) { op(seg, .45 * sa); seg.setAttribute('x', ax.X(98)); seg.setAttribute('width', f1(ax.X(118) - ax.X(98))); } else op(seg, 0);
      put(m11, ax.X(110), AY, p(5, 'یک و یک دهم', .5), 1); put(l11, ax.X(110), AY + 70, p(5, 'یک و یک دهم', .5), 1);
      chipAt(c11, 380, 330, p(5, 'یک و یک دهم', .5) * (1 - p(6, 0, .5)));
      chipAt(cj, 390, 136, p(6, 'درست وسط', .5));
      thk(x, sh, 640, 260);
      bAt(bs, ZX0 + 200, ZY, t, x, 6, W(6, 'درست وسط'));
    };
  };

  /* ───────── تمرین ۴: تبدیل واحد (متر، کیلوگرم، میلی‌متر) ───────── */
  A.units = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['۱۴۶ سانتی‌متر = ؟ متر', 0, W(0, 'قد مریم')], ['۳٫۵ کیلوگرم = ؟ گرم', 0, W(0, 'میوه خرید')], ['۱۵۰۷ میلی‌متر = ؟ متر', 0, W(0, 'روبان')]], gap: 235 }), L = Q.layer;
    function tape(y, n, lab) { var c = g(L); K.rr(c, 70, y - 14, 620, 28, 5, '#fff3bf', '#e0b04a', 2); for (var i = 0; i <= 20; i++) S(c, 'line', { x1: 80 + i * 30, x2: 80 + i * 30, y1: y - 14, y2: y - (i % 10 ? 6 : 0), stroke: '#7a4b00', 'stroke-width': i % 10 ? 1 : 2 }); [0, 1, 2].forEach(function (k) { T(c, 80 + k * 300, y + 26, lab[k], { size: 14, w: 900, fill: '#7a4b00' }); }); op(c, 0); void n; return c; }
    var T1 = tape(185, 200, ['۰', '۱۰۰ سانتی‌متر', '۲۰۰']), T3 = tape(445, 2000, ['۰', '۱۰۰۰ میلی‌متر', '۲۰۰۰']);
    var b1 = S(L, 'rect', { x: 80, y: 162, height: 12, rx: 5, fill: PNK }), b3 = S(L, 'rect', { x: 80, y: 422, height: 12, rx: 5, fill: PUR }); op(b1, 0); op(b3, 0);
    var br = [TB.brace(L, BLUE), TB.brace(L, PNK), TB.brace(L, BLUE), TB.brace(L, PUR)];
    var l1 = [pc(sv, L, '۱ متر', BLUE, '#e7f5ff', 15), pc(sv, L, '۴۶ صدم متر', PNK, '#fff0f6', 15)], l3 = [pc(sv, L, '۱ متر', BLUE, '#e7f5ff', 15), pc(sv, L, '۵۰۷ هزارم متر', PUR, '#f3f0ff', 15)];
    var r1 = pc(sv, L, '۱۴۶ سانتی‌متر = ۱٫۴۶ متر', PNK, '#fff', 18), r3 = pc(sv, L, '۱۵۰۷ میلی‌متر = ۱٫۵۰۷ متر', PUR, '#fff', 18);
    var bags = [0, 1, 2, 3].map(function (k) { var c = g(L); var w = k < 3 ? 60 : 34; S(c, 'path', { d: 'M' + (-w / 2) + ' 30 L' + (-w / 2 + 6) + ' -18 Q0 -34 ' + (w / 2 - 6) + ' -18 L' + (w / 2) + ' 30 Z', fill: k < 3 ? '#ffa94d' : '#ffd8a8', stroke: '#d9480f', 'stroke-width': 2.5 }); T(c, 0, 8, k < 3 ? '۱۰۰۰' : '۵۰۰', { size: k < 3 ? 15 : 12, w: 900, fill: '#5c3d00' }); op(c, 0); return c; });
    var gk = [pc(sv, L, '۳ کیلوگرم = ۳۰۰۰ گرم', ORA, '#fff4e6', 16), pc(sv, L, '۰٫۵ کیلوگرم = ۵۰۰ گرم', ORA, '#fff4e6', 16)], r2 = pc(sv, L, '۳۰۰۰ گرم و ۵۰۰ گرم: ۳۵۰۰ گرم', ORA, '#fff', 18);
    var thk = think(sv, L), bs = K.burst(L, 16);
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x);
      var d1 = 1 - .55 * p(2, 0, .6), d2 = 1 - .55 * p(3, 0, .6);
      op(T1, p(1, 0, .6) * d1); var w1 = p(1, 'قد مریم', 1.6) * 146 * 3; if (w1 > 0) { op(b1, d1); b1.setAttribute('width', f1(w1)); } else op(b1, 0);
      br[0].set(p(1, 'صد سانتی‌متر اول', .8) * d1, 80, 380, 152, true); chipAt(l1[0], 230, 128, p(1, 'یک متر کامل', .5) * d1);
      br[1].set(p(1, 'چهل و شش سانتی‌متر دیگر', .8) * d1, 380, 518, 152, true); chipAt(l1[1], 470, 128, p(1, 'چهل و شش صدم', .5) * d1);
      chipAt(r1, 600, 225, p(1, 'یک ممیز', .5) * d1);
      bags.forEach(function (c, k) { pop(c, 120 + k * 75 - (k === 3 ? 10 : 0), 310, p(2, k < 3 ? 'سه کیلوگرم، سه هزار' : 'پنج دهم', .5, k * .02) * d2); });
      chipAt(gk[0], 560, 272, p(2, 'سه هزار گرم', .5) * d2); chipAt(gk[1], 560, 308, p(2, 'پانصد گرم', .5) * d2);
      chipAt(r2, 560, 346, p(2, 'روی هم', .5) * d2);
      op(T3, p(3, 0, .6)); var w3 = p(3, 'روبان', 1.6) * 1507 * .3; if (w3 > 0) { op(b3, 1); b3.setAttribute('width', f1(w3)); } else op(b3, 0);
      br[2].set(p(3, 'هزار میلی‌متر اول', .8), 80, 380, 412, true); chipAt(l3[0], 230, 397, p(3, 'یک متر است', .5));
      br[3].set(p(3, 'پانصد و هفت میلی‌متر دیگر', .8), 380, 532, 412, true); chipAt(l3[1], 470, 397, p(3, 'پانصد و هفت هزارم', .5));
      chipAt(r3, 600, 490, p(3, 'یک ممیز', .5));
      thk(x, sh, 640, 300);
      bAt(bs, 600, 490, t, x, 3, W(3, 'یک ممیز'));
    };
  };

  /* ───────── تمرین ۵: ممیزهای جاافتاده (ممیز سر جای درست می‌لغزد) ───────── */
  A.dots = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['ممیز جا افتاده', 0, W(0, 'ممیز')], ['جای مناسب؟', 0, W(0, 'جای مناسب')]], gap: 260 }), L = Q.layer;
    var R = [ ['طول پاک‌کن', '36', 1, 'سانتی‌متر', 1, 'سی و شش', 'ممیز را'], ['ارتفاع اتاق', '34', 1, 'متر', 2, 'سی و چهار متر', 'سه ممیز چهار'], ['دمای بدن بیمار', '394', 2, 'درجه', 2, 'دمای بدن', 'سی و نه ممیز'],
      ['آب لیوان', '025', 1, 'لیتر', 3, 'بیست و پنج لیتر', 'صفر ممیز'], ['خانه تا مدرسه', '375', 1, 'کیلومتر', 4, 'سیصد و هفتاد', 'سه ممیز هفتاد'], ['بنزین ماشین', '295', 2, 'لیتر', 4, 'بنزین', 'بیست و نه ممیز'] ];
    var rows = R.map(function (q, k) {
      var y = 140 + k * 54, nm2 = pc(sv, L, q[0], INK, '#fff', 17), ds = q[1].split('').map(function (c) { return nl(L, c, INK, 32); }), dot = nl(L, '.', RED, 40), un = nr(L, q[3], '#495057', 16), ok = tick(L, .6), no = cross(L, .6);
      return { y: y, nm: nm2, ds: ds, dot: dot, un: un, ok: ok, no: no, q: q };
    });
    var WHY = [['۳۶ سانتی‌متر؟ از خط‌کش بلندتر!', 1, 'بلندتر از خط‌کش', 2, 0], ['۳۴ متر؟ ساختمان ده طبقه!', 2, 'ده طبقه', 2, 'دمای بدن'], ['دمای معمولی بدن حدود ۳۷ درجه', 2, 'دمای معمولی', 3, 0], ['۲۵ لیتر؟ یک سطل بزرگ!', 3, 'سطل بزرگ', 3, 'صفر ممیز'], ['۰٫۲۵ لیتر = یک چهارم لیتر', 3, 'یک چهارم لیتر', 4, 0], ['۳۷۵ کیلومتر؟ خیلی دور!', 4, 'خیلی دور', 4, 'و بنزین']].map(function (w) { return { c: pc(sv, L, w[0], ORA, '#fff4e6', 17), w: w }; });
    var thk = think(sv, L), bs = K.burst(L, 16);
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x);
      WHY.forEach(function (o) { var w = o.w; chipAt(o.c, 380, 470, p(w[1], w[2], .5) * (1 - (w[4] ? p(w[3], w[4], .4) : p(w[3], 0, .4)))); });
      rows.forEach(function (o, k) {
        var q = o.q, a = p(q[4], q[5], .6), m = p(q[4], q[6], 1), n = q[1].length, cw = 21, gap = 12 * eio(m), x0 = 380 - n * cw / 2;
        chipAt(o.nm, 580, o.y, a);
        o.ds.forEach(function (e, j) { put(e, x0 + j * cw + (j >= q[2] ? gap : 0) - gap / 2, o.y, a, 1); fillc(e, m > 0 ? INK : '#c92a2a'); });
        var dx = x0 + q[2] * cw - cw / 2 + 6 - gap / 2 + gap / 2; put(o.dot, dx, o.y - 40 * (1 - eio(m)) + 6, m > 0 ? 1 : 0, 1);
        put(o.un, 270, o.y, a, 1);
        pop(o.no, 170, o.y, a * (1 - m)); pop(o.ok, 170, o.y, m);
      });
      thk(x, sh, 640, 300);
      bAt(bs, 380, rows[5].y, t, x, 4, W(4, 'بیست و نه ممیز'));
    };
  };

  /* ───────── جمع‌بندی ───────── */
  A.summary = function (sv, cx) {
    var W = Wm(cx), bd = K.board(sv, { c1: '#fffdf5', c2: '#fff0f6' });
    var rows = [['#f3f0ff', PUR, 110], ['#fff4e6', C.orange, 240], ['#e7f5ff', C.blue, 370]].map(function (r, i) {
      var c = K.card(sv, sv, 716, 116, { fill: r[0], stroke: r[1] });
      var n = g(c); S(n, 'circle', { cx: 318, cy: 0, r: 22, fill: r[1] }); T(n, 318, 2, String(i + 1), { size: 24, fill: '#fff', w: 900 });
      return { c: c, y: r[2] };
    });
    var lay = g(sv);
    var st = strip(lay, { x: 44, y: 110, w: 120, h: 28, n: 10, col: LPUR }), sq = usq(lay, 182, 82, 56, { col: LPNK });
    var t1 = pc(sv, lay, 'یک دهم ۰٫۱ ، یک صدم ۰٫۰۱ ، یک هزارم ۰٫۰۰۱', PUR, '#fff', 17);
    var tb = pvt(sv, lay, { x: 40, y: 204, cw: 54, hh: 26, rh: 34, rows: 1, cols: ['یکان', 'دهم', 'صدم', 'هزارم'], dot: 0, hs: 13 });
    var dd = ['2', '9', '4', '5'].map(function (s) { return nl(lay, s, PNK, 22); });
    var t2 = pc(sv, lay, 'دهم، صدم، هزارم ؛ هر ۱۰ تا ← یکی در ستون قبلی', C.orange, '#fff', 15);
    var t3a = eqc(sv, lay, '0.25 < 0.3', C.blue, 19), t3b = eqc(sv, lay, '2.450 = 2.45', C.blue, 19), t3 = pc(sv, lay, 'اول صحیح ← بعد دهم ← صدم ← هزارم', C.blue, '#fff', 17);
    var bye = K.card(sv, sv, 520, 64, { fill: C.teal, stroke: '#e0b04a', sw: 4 }); T(bye, 0, 2, 'خسته نباشی! آموزگارت، مهدی شریفیان', { size: 26, fill: '#fff', w: 900, raw: true });
    var bs = K.burst(sv, 22);
    return function (t, P, x) {
      var p = PPf(P, W); bd.set(x.clk);
      rows.forEach(function (r, k) { pop(r.c, 380, r.y, p(k + 1, 0, .6)); });
      st.set(p(1, 0, .6), p(1, 'ده قسمت', 1), p(1, 'یک دهم', .6)); sq.set(p(1, 'صد قسمت', .6), p(1, 'صد قسمت', 1), p(1, 'صد قسمت', 1), p(1, 'یک صدم', .6));
      chipAt(t1, 470, 110, p(1, 'هزار قسمت', .6));
      tb.set(p(2, 0, .8), p(2, 'ممیز', .5)); dd.forEach(function (e, k) { put(e, tb.X(k), tb.Y(0), p(2, ['جدول', 'دهم', 'صدم', 'هزارم'][k], .5), 1); });
      chipAt(t2, 488, 240, p(2, 'ده تا', .6));
      chipAt(t3a, 110, 350, p(3, 'رقم دهم', .5)); chipAt(t3b, 110, 392, p(3, 'صفرِ آخر', .5)); chipAt(t3, 470, 370, p(3, 'اول قسمت صحیح', .5));
      pop(bye, 380, 488, p(4, 0, .7));
      bs.set(380, 488, x.cues[4] == null ? 0 : cl((t - x.cues[4] - .2) / 1.6));
    };
  };

  /* ═════════ روند حل: نقشهٔ قدم‌ها ═════════ */
  var EX = {
    strips: { st: [['نوار ۵ قسمتی', 1, 'نوار اول'], ['۴/۵', 2, 'خانهٔ خالی'], ['نوار ۷ قسمتی', 3, 'نوار دوم'], ['هشتم‌ها', 4, 'نوار سوم'], ['بعد از ۱', 5, 'به یک'], ['دهم‌ها', 6, 'نوار آخر']] },
    dstrip: { st: [['کدام نوار؟', 1, 'چهار نوار'], ['۰٫۱', 2, 'صفر ممیز یک'], ['اعشاری', 3, 'هشت دهم'], ['۰٫۶', 4, 'شش دهم'], ['۱٫۷', 5, 'یک واحد'], ['هاشور ۲٫۱', 6, 'هاشور']] },
    ruler: { st: [['ذره‌بین', 1, 'ذره‌بین'], ['پیکان‌ها', 2, 'پیکان اول'], ['دهم‌ها', 5, 'جاهای خالی'], ['۷٫۴', 6, 'هفت و چهار'], ['مداد', 7, 'مداد']] },
    bottles: { st: [['۲ ظرف پر', 1, 'دو واحد'], ['۶ قسمت', 2, 'ظرف سوم'], ['خالی', 3, 'چند قسمت'], ['امتحان', 4, 'امتحان']] },
    kilo: { st: [['هر نوار ۰٫۱', 1, 'ده نوار'], ['بین ۱ و ۲', 2, 'بیشتر'], ['رنگ‌شده', 3, 'هفت قسمت'], ['رنگ‌نشده', 4, 'سه قسمت'], ['جمع', 5, 'با هم']] },
    boards: { st: [['بین ۲ و ۳', 1, 'دو تخته'], ['دهم‌ها', 2, 'ده نوار'], ['صدم‌ها', 3, 'هر نوار را هم'], ['شمردن', 4, 'می‌شماریم'], ['۲٫۴۷', 5, 'بنابراین']] },
    hundredth: { st: [['ستون صدم', 1, 'جدول'], ['نوار و خانه', 2, 'مربع واحد'], ['مقایسه', 3, 'یک خانه'], ['۱۰ تا', 4, 'ده خانهٔ']] },
    twenty3: { st: [['جدول', 1, 'رقم‌به‌رقم'], ['مربع', 2, 'بیست و سه خانه'], ['محور', 3, 'روی محور'], ['بین ۰٫۳ و ۰٫۴', 4, 'عددی بین']] },
    onept84: { st: [['بین ۱ و ۲', 1, 'یک واحد کامل'], ['۸ نوار', 2, 'هشت نوار'], ['۴ خانه', 3, 'چهار خانهٔ'], ['محور', 4, 'روی محور']] },
    pat2: { st: [['+۰٫۰۱', 1, 'هر بار'], ['۱۰ صدم', 2, 'ده صدم'], ['ادامه', 3, 'ادامه'], ['+۰٫۰۲', 4, 'الگوی دوم'], ['صفر آخر', 6, 'دقت کن']] },
    coin: { st: [['۸ تا ۹', 1, 'قسمت صحیح'], ['دهم', 2, 'رقم دهم'], ['صدم', 3, 'رقم صدم'], ['هزارم', 4, 'هزارم']] },
    thousandth: { st: [['ستون هزارم', 1, 'ستون هزارم'], ['در جدول', 2, 'رقم‌به‌رقم'], ['گسترده', 3, 'گستردهٔ'], ['کسری', 4, 'ردیف کسری'], ['۱۰ تا', 5, 'در آخر']] },
    pat3: { st: [['+۰٫۰۰۱', 1, 'ردیف اول'], ['+۰٫۰۰۵', 2, 'ردیف دوم'], ['+۰٫۰۲', 3, 'ردیف سوم'], ['−۰٫۰۵', 4, 'ردیف چهارم']] },
    twopt945: { st: [['۲ مربع', 1, 'دو مربع'], ['۹ نوار', 2, 'نه نوار'], ['۴ خانه', 3, 'چهار خانه'], ['۵ باریکه', 4, 'ذره‌بین'], ['جدول', 5, 'جدول']] },
    compare: { st: [['نمونه', 1, 'نمونه'], ['صحیح', 2, 'قسمت صحیح'], ['دهم', 3, 'رقم دهم'], ['صدم', 4, 'رقم صدم'], ['مساوی', 5, 'مساوی'], ['صحیح', 6, 'قسمت صحیح']] },
    expand: { st: [['۲٫۱۴۸', 1, 'ردیف اول'], ['۷٫۱۰۵', 2, 'ردیف دوم'], ['۱۴٫۲۵۷', 3, 'ردیف سوم'], ['۱۰٫۰۱۹', 4, 'ردیف آخر']] },
    clouds: { st: [['رقمی کردن', 1, 'به رقم'], ['زرد', 2, 'زرد می‌شوند'], ['بنفش', 3, 'بنفش می‌شوند'], ['مرتب: زرد', 4, 'مرتب کردن'], ['مرتب: بنفش', 5, 'قسمت صحیح']] },
    axis: { st: [['دهم و صدم', 1, 'هر قسمت'], ['م و ب', 2, 'نقطهٔ میم'], ['ف', 3, 'نقطهٔ ف'], ['س', 4, 'نود و هشت'], ['بین س و ف', 5, 'عددی کوچک‌تر'], ['ج', 6, 'عدد جیم']] },
    units: { st: [['متر', 1, 'هر متر صد'], ['گرم', 2, 'هر کیلوگرم'], ['میلی‌متر', 3, 'هر متر هزار']] },
    dots: { st: [['پاک‌کن', 1, 'طول پاک‌کن'], ['اتاق و دما', 2, 'ارتفاع اتاق'], ['لیوان', 3, 'لیوان'], ['مدرسه و بنزین', 4, 'مدرسه']] }
  };
  TB.solve(A, EX);
  return A;
});
