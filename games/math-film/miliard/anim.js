/*!
 * math-film/miliard/anim.js — پویانمایی صحنه‌های فیلم «معرفی میلیارد» (صص ۱۸–۲۴ ریاضی پنجم)
 * ابزارها: ../anim-kit.js → K.tools()
 * قاعده: هیچ چیز یکهو نه. مکعب‌های پایه‌ده پله‌پله تا مکعب یک‌میلیاردی بزرگ می‌شوند؛ زنجیرهٔ ۱۱خانه‌ای ×۱۰ خانه‌به‌خانه پر می‌شود؛
 * چهار ردیف الگو که هر سه ردیف بالایی به یک میلیارد می‌رسند؛ پنج جمعیت روی نقشه دانه‌دانه در جدول ۱۲ستونی می‌نشینند؛
 * چک‌پول‌ها دسته‌دسته جمع می‌شوند؛ ترازوی فاصله دو ردیف نزدیک‌تر را می‌سنجد؛ کادرهای علی و احمد یکی‌یکی باز می‌شوند؛
 * سه محور تقریب با مقیاس تیک‌ها و فلش سبز کامل می‌شوند؛ دو عدد رقم‌به‌رقم مقایسه می‌شوند؛ کادر تفریق مدرسه و درمانگاه سبز می‌شود؛
 * صفرهای ضرب خودرو می‌چسبند؛ برج کاغذ تا ۱۰۰ کیلومتر بالا می‌رود؛ سه کارت عددنویسی تیک درست/غلط می‌گیرند؛
 * محور نابرابری با پرتابهٔ +۱۰۰ میلیون چهار مثال می‌سازد؛ جدول چهار کشور با گردکردن پر می‌شود؛ ماشین‌حساب دو آپارتمان را می‌زند؛
 * و هفت حقیقت «آیا می‌دانید؟» کارت‌کارت باز می‌شوند.
 */
MATHFILM.anims(function (K) {
  'use strict';
  var C = K.C, g = K.g, S = K.S, T = K.T, at = K.at, op = K.op, pop = K.pop, cl = K.cl, eio = K.eio, eo = K.eo, lerp = K.lerp;
  var A = {};
  var TB = K.tools(), Wf = TB.Wf, ch = TB.ch, lab = TB.lab, bAt = TB.bAt, qs = TB.qs;
  var GOLD = '#ffd43b', BLUE = '#1c7ed6', ORA = '#f76707', GRN = '#2b8a3e', PNK = '#e64980', PUR = '#7048e8', RED = '#e03131', INK = '#343a40', TEAL = '#0ca678', SKY = '#1098ad';
  var RAD = Math.PI / 180;

  /* ───── هندسهٔ مشترک ───── */
  function f1(v) { return (+v).toFixed(1); }
  function f2(p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }
  function Wm(cx) { var W = Wf(cx), m = {}; return function (i, n, off) { var k = i + '|' + n + '|' + (off || 0); if (!(k in m)) m[k] = W(i, n, off); return m[k]; }; }
  function PPf(P, W) { return function (i, n, d, off, dl) { return P(i, typeof n === 'string' ? W(i, n, off) : (n || 0), d, dl); }; }
  function put(e, x, y, a) { if (a <= 0) { op(e, 0); return; } at(e, x, y, .6 + .4 * eo(cl(a))); op(e, cl(a * 2)); }
  function ln(p, col, w, dash) { var e = S(p, 'line', { stroke: col || INK, 'stroke-width': w || 4, 'stroke-linecap': 'round', 'stroke-dasharray': dash || null }); op(e, 0); return e; }
  function lnSet(e, a, x1, y1, x2, y2) { if (a <= 0) { op(e, 0); return; } op(e, 1); var u = eio(a); e.setAttribute('x1', x1); e.setAttribute('y1', y1); e.setAttribute('x2', lerp(x1, x2, u).toFixed(1)); e.setAttribute('y2', lerp(y1, y2, u).toFixed(1)); }
  function pc(sv, p, s, col, bg, sz) { return lab(sv, p, s, { size: sz || 17, bg: bg || '#fff', fill: col || INK, stroke: col || '#ced4da' }); }
  function chipAt(el, x, y, a) { pop(el, x, y, cl(a)); }
  function tick(p, s) { return K.check(p, s || .8); }
  function think(sv, L) { var q = K.qmark(L, L); return function (x, sh, X, Y) { pop(q, X || 620, Y || 300, (x.wait ? 1 : 0) * sh); }; }
  function txtE(p, s, col, size) { var e = T(p, 0, 0, s, { size: size || 17, w: 900, fill: col || INK, stroke: '#fff', sw: 4 }); op(e, 0); return e; }
  function pcoT(e, x, y, a) { at(e, x, y); op(e, cl(a)); }
  function dot(L, col, x, y, r) { var c = g(L); S(c, 'circle', { cx: x, cy: y, r: r || 8, fill: col, stroke: '#fff', 'stroke-width': 2.5 }); op(c, 0); return c; }
  function arrow(p, col) { var e = S(p, 'path', { d: 'M-9 -7 L0 0 L-9 7', fill: 'none', stroke: col, 'stroke-width': 5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }); op(e, 0); return e; }
  /* جدول ارزش مکانی ۱۲ستونی با سرگروه‌ها: heads = sub-labels، groups = برچسب بالای هر سه ستون */
  function pv12(L, x0, y, groups, cw, hh) {
    var c = g(L), n = groups.length * 3, H = [], G = [], F = [], D = [], w = n * cw;
    groups.forEach(function (gm, gi) {
      var gx = x0 + cw * gi * 3 + cw * 1.5;
      var gl = lab(c, c, gm, { size: 13, bg: '#d0ebff', fill: '#1864ab', stroke: 'none' }); gl.__x = gx; gl.__y = y - 26; pop(gl, gx, y - 26, 0); G.push(gl);
      for (var j = 0; j < 3; j++) {
        var i = gi * 3 + j, x = x0 + cw * i + cw / 2;
        var sub = lab(c, c, ['صدگان', 'ده‌گان', 'یکان'][j], { size: 11, bg: '#ffe9c8', fill: '#7c4a03', stroke: 'none' }); sub.__x = x; sub.__y = y; pop(sub, x, y, 0); H.push(sub);
        var fr = K.rr(c, x0 + cw * i + 3, y + hh / 2 + 4, cw - 6, hh, 6, '#f1f3f5', '#adb5bd', 1.5); op(fr, 0); F.push(fr);
        var dg = T(c, x, y + hh + 4, '', { size: 21, ltr: true, w: 900, fill: INK }); D.push(dg);
      }
    });
    return { g: c, H: H, G: G, F: F, D: D, cx: function (i) { return x0 + cw * i + cw / 2; }, y: y, hh: hh,
      show: function (a) { if (a <= 0) { op(c, 0); return; } op(c, 1); G.forEach(function (e, i) { pop(e, e.__x, e.__y, cl(a * 3 - i * .3)); }); H.forEach(function (e, i) { pop(e, e.__x, e.__y, cl(a * 3 - .3 - i * .08)); }); F.forEach(function (fr, i) { op(fr, cl(a * 3 - .4 - i * .05)); }); },
      digit: function (i, s, a, col) { var e = D[i]; if (a <= 0) { op(e, 0); return; } if (e.__s !== s) { e.__s = s; e.textContent = s; } e.setAttribute('fill', col || INK); op(e, cl(a * 2)); } };
  }
  /* محور تقریب: تیک‌ها + برچسب + فلش سبز */
  function axis(L, x1, x2, y, n, lbl) {
    var c = g(L), main = ln(c, '#9c36b5', 3.5); lnSet(main, 1, x1, y, x2, y); op(main, 0);
    var ah = arrow(c, '#9c36b5'); at(ah, x2, y); op(ah, 0);
    var tk = [], tl = [];
    for (var i = 0; i < n; i++) {
      var x = lerp(x1, x2, i / (n - 1));
      var e = ln(c, '#e64980', 2.5); lnSet(e, 1, x, y - 7, x, y + 7); op(e, 0); tk.push(e);
      var l = T(c, x, y + 26, (lbl && lbl[i]) || '', { size: 13, w: 700, fill: INK }); op(l, 0); tl.push({ e: l, x: x });
    }
    return { g: c, main: main, ah: ah, tk: tk, tl: tl, show: function (a) { if (a <= 0) { op(c, 0); return; } op(c, 1); op(main, cl(a * 3)); op(ah, cl(a * 3 - .5)); tk.forEach(function (e, i) { op(e, cl(a * 3 - .3 - i * .06)); }); tl.forEach(function (q, i) { op(q.e, cl(a * 3 - .5 - i * .1)); }); } };
  }

  /* ───────── s00: شروع فیلم ───────── */
  A.intro = function (sv, cx) {
    var W = Wm(cx), bd = K.board(sv);
    var rib = g(sv); K.rr(rib, -230, -44, 460, 88, 44, C.teal); T(rib, 0, 2, 'معرفی میلیارد', { size: 30, fill: '#fff', w: 900 });
    var chp = g(sv); K.rr(chp, -270, -22, 540, 44, 22, GOLD); T(chp, 0, 1, 'ریاضی پنجم · فصل ۱: عددنویسی و الگوها · صفحه‌های ۱۸ تا ۲۴', { size: 19, fill: '#5c3d00', w: 900 });
    var cards = [];
    [['یک میلیارد = هزار میلیون', '#b2f2bb'], ['×۱۰: یه خانه به چپ', '#a5d8ff'], ['تقریب عددهای بزرگ', '#ffec99']].forEach(function (q, i) {
      var c = g(sv); K.rr(c, -120, -26, 240, 52, 14, q[1], '#e8590c', 2); T(c, 0, 2, q[0], { size: 17, w: 900, fill: INK, raw: true }); op(c, 0); cards.push(c);
    });
    var introTip = txtE(sv, 'ده تا صد میلیون می‌شود یک میلیارد', TEAL, 19);
    var note = K.card(sv, sv, 380, 120, { fill: '#fff', stroke: C.teal });
    T(note, 0, -24, 'اول خودت فکر کن', { size: 26, w: 900, raw: true }); T(note, 0, 26, 'جوابت را بنویس؛ بعد ادامه را بزن', { size: 18, w: 900, fill: INK, raw: true });
    return function (t, P, x) {
      var p = PPf(P, W); bd.set(x.clk);
      pop(rib, 380, 165, p(0, .05, .8));
      pop(chp, 380, 235, p(0, .05, .8, .1));
      cards.forEach(function (c, i) { pop(c, 160 + i * 220, 300, p(1, 'یادگاری', .7, i * .15)); });
      pcoT(introTip, 380, 385, p(1, 'می‌شه یک میلیارد', .9));
      pop(note, 280, 460, p(2, 'دکمهٔ ادامه', .7));
    };
  };

  /* ───────── s01: فعالیت ۱ ص۱۸ — شکل‌های مکعبی ───────── */
  A.blocks = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['فعالیت ۱ ص۱۸: شکل‌ها', 0, 0]], gap: 280, cs: 19, until: 0 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    function cube(s, col) { var c = g(L); K.rr(c, -s / 2, -s / 2, s, s, 3, col || '#ffec99', '#e67700', 2); op(c, 0); return c; }
    function stack(n, s, col) { var c = g(L); for (var i = 0; i < n; i++) K.rr(c, -s / 2, -s * n / 2 + i * s, s, s, 2, col || '#ffec99', '#e67700', 1.5); op(c, 0); return c; }
    function slab(n, s, col) { var c = g(L); for (var r = 0; r < n; r++) for (var q = 0; q < n; q++) K.rr(c, -n * s / 2 + q * s, -n * s / 2 + r * s, s, s, 2, col || '#ffec99', '#e67700', 1); op(c, 0); return c; }
    var k1 = cube(26), k2 = stack(10, 9), k3 = slab(10, 8), k4 = cube(94, '#ffe8cc'); T(k4, 0, 0, '۱٬۰۰۰', { size: 20, w: 900, fill: INK, raw: true });
    var r1 = pc(L, L, 'ده یکی، ده است؛ ده ده‌تایی، صد است؛ ده صدتایی، هزار است', GRN, '#ebfbee', 15);
    var r2 = pc(L, L, 'ده هزارتایی، ده‌هزار است؛ ده صدهزارتایی، یک میلیون است', BLUE, '#e7f5ff', 14);
    var big = ch(L, L, 'ده دستهٔ صد میلیونی، یک میلیارد', { size: 24, bg: GOLD, fill: '#5c3d00', stroke: 'none' });
    var big2 = ch(L, L, 'هزار دستهٔ یک میلیونی، یک میلیارد', { size: 20, bg: '#fff3bf', fill: '#8a0d0d', stroke: 'none' });
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      pop(k1, 150, 165, p(0, 'سه تا ردیف شکل داریم', .7)); pop(k2, 280, 165, cl(p(0, 'سه تا ردیف شکل داریم', .7) * 2 - .7));
      pop(k3, 440, 165, cl(p(0, 'سه تا ردیف شکل داریم', .7) * 3 - 1.4)); pop(k4, 610, 165, cl(p(0, 'سه تا ردیف شکل داریم', .7) * 4 - 2.1));
      pcoT(r1, 380, 265, cl(p(1, 'ردیف اول', .7)));
      pcoT(r2, 380, 325, cl(p(2, 'ردیف دوم', .7) * 1.4 - .4));
      chipAt(big, 380, 400, cl(p(3, 'ده تا صد میلیون', .7) * 1.2 - .2));
      chipAt(big2, 380, 460, cl(p(3, 'هزار تا یک میلیون', .8) * 1.4 - .4));
      thk(x, shw, 640, 240); bAt(bs, 640, 240, t, x, 0, W(0, 'پر کنید'));
    };
  };

  /* ───────── s02: فعالیت ۲ ص۱۸ — جدول ×۱۰ ───────── */
  A.chain = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['فعالیت ۲ ص۱۸: ×۱۰', 0, 0]], gap: 280, cs: 19, until: 0 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    var vals = ['۱', '۱۰', '۱۰۰', '۱٬۰۰۰', '۱۰٬۰۰۰', '۱۰۰٬۰۰۰', '۱٬۰۰۰٬۰۰۰', '۱۰٬۰۰۰٬۰۰۰', '۱۰۰٬۰۰۰٬۰۰۰', 'یک میلیارد'];
    var boxes = [], ars = [], ah = [];
    vals.forEach(function (v, i) {
      var c = g(L); K.rr(c, 0, 0, 118, 56, 10, i === 9 ? GOLD : (i === 6 ? '#fff9db' : '#fff'), i === 9 ? '#e67700' : '#e8590c', 2);
      T(c, 0, 1, v, { size: i === 9 ? 20 : 19, fill: i === 9 ? '#5c3d00' : INK, w: 900, raw: true }); op(c, 0); boxes.push(c);
      if (i < 9) { var a = ln(L, GRN, 3.5), h = arrow(L, GRN); ars.push({ a: a, i: i }); ah.push(h); }
    });
    var tip = pc(L, L, 'از یک تا یک میلیارد: دقیقاً ۹ تا صفر اضافه می‌شود', TEAL, '#ebfbee', 17);
    var tip2 = pc(L, L, '۳ صفر = هزار؛ ۶ صفر = میلیون؛ ۹ صفر = میلیارد', PUR, '#f3f0ff', 16);
    var xs = [70, 192, 314, 436, 558, 680, 380, 380, 380, 380], ys = [180, 180, 180, 180, 180, 180, 265, 265, 265, 265];
    xs[6] = 70; xs[7] = 192; xs[8] = 314; ys[6] = 265; ys[7] = 265; ys[8] = 265; ys[9] = 265; xs[9] = 436;
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      boxes.forEach(function (c, i) { pop(c, xs[i], ys[i], p(1, 'خانه‌به‌خانه جلو می‌ریم', .6, i * .1)); });
      ars.forEach(function (q, k) {
        var a = cl(p(1, 'خانه‌به‌خانه جلو می‌ریم', .6) * 12 - k - 1.5);
        if (k < 5) { lnSet(q.a, a, xs[k] + 62, 180, xs[k + 1] - 62, 180); at(ah[k], xs[k + 1] - 62, 180, a > 0 ? 1 : 0); op(ah[k], cl(a)); }
        else { lnSet(q.a, a, xs[k] + 62, ys[k], xs[k + 1] - 62, ys[k]); at(ah[k], xs[k + 1] - 62, ys[k], a > 0 ? 1 : 0); op(ah[k], cl(a)); }
      });
      pcoT(tip, 380, 360, cl(p(2, 'حالا کل ردیف رو', .7)));
      pcoT(tip2, 380, 420, cl(p(2, 'ترفند شمردن', .7) * 1.3 - .3));
      thk(x, shw, 660, 230); bAt(bs, 660, 230, t, x, 0, W(0, 'کامل کنید'));
    };
  };

  /* ───────── s03: فعالیت ۳ ص۱۹ — چهار الگو ───────── */
  A.pat4 = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['فعالیت ۳ ص۱۹: الگوها', 0, 0]], gap: 300, cs: 19, until: 0 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    var rows = [
      [['۵۰۰٬۰۰۰٬۰۰۰', '#f8f9fa'], ['۶۰۰٬۰۰۰٬۰۰۰', '#f8f9fa'], ['۷۰۰٬۰۰۰٬۰۰۰', '#f8f9fa'], ['۸۰۰٬۰۰۰٬۰۰۰', '#fff9db'], ['۹۰۰٬۰۰۰٬۰۰۰', '#fff9db'], ['۱٬۰۰۰٬۰۰۰٬۰۰۰', GOLD]],
      [['۹۵۰٬۰۰۰٬۰۰۰', '#f8f9fa'], ['۹۶۰٬۰۰۰٬۰۰۰', '#f8f9fa'], ['۹۷۰٬۰۰۰٬۰۰۰', '#f8f9fa'], ['۹۸۰٬۰۰۰٬۰۰۰', '#fff9db'], ['۹۹۰٬۰۰۰٬۰۰۰', '#fff9db'], ['۱٬۰۰۰٬۰۰۰٬۰۰۰', GOLD]],
      [['۹۹۵٬۰۰۰٬۰۰۰', '#f8f9fa'], ['۹۹۶٬۰۰۰٬۰۰۰', '#f8f9fa'], ['۹۹۷٬۰۰۰٬۰۰۰', '#f8f9fa'], ['۹۹۸٬۰۰۰٬۰۰۰', '#fff9db'], ['۹۹۹٬۰۰۰٬۰۰۰', '#fff9db'], ['۱٬۰۰۰٬۰۰۰٬۰۰۰', GOLD]],
      [['۷۰۰٬۰۰۰٬۰۰۰', '#f8f9fa'], ['۶۰۰٬۰۰۰٬۰۰۰', '#f8f9fa'], ['۵۰۰٬۰۰۰٬۰۰۰', '#f8f9fa'], ['۴۰۰٬۰۰۰٬۰۰۰', '#fff9db'], ['۳۰۰٬۰۰۰٬۰۰۰', '#fff9db'], ['۲۰۰٬۰۰۰٬۰۰۰', '#fff9db']]
    ];
    var cells = [];
    rows.forEach(function (rw, ri) {
      rw.forEach(function (q, ci) { var c = ch(L, L, q[0], { size: 17, bg: q[1], fill: q[1] === GOLD ? '#5c3d00' : (q[1] === '#fff9db' ? '#87510d' : '#495057'), stroke: 'none' }); cells.push({ e: c, x: 130 + ci * 100, y: 165 + ri * 72 }); });
    });
    var st1 = pc(L, L, 'قدم‌ها: +۱۰۰ میلیون؛ +۱۰ میلیون؛ +۱ میلیون؛ و آخرین ردیف −۱۰۰ میلیون', TEAL, '#ebfbee', 15);
    var msg = pc(L, L, 'سه ردیف از پایین به بالا به یک میلیارد می‌رسند!', GRN, '#ebfbee', 16);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      cells.forEach(function (q, i) { chipAt(q.e, q.x, q.y, p(1 + Math.floor(i / 6), 'ردیف', .55, (i % 6) * .14 + Math.floor(i / 6) * .1)); });
      pcoT(st1, 380, 470, cl(p(4, 'ردیف آخر برعکسه', .7)));
      pcoT(msg, 380, 520, cl(p(4, 'قدم‌ها همیشه ثابتن', .8) * 1.3 - .3));
      thk(x, shw, 660, 230); bAt(bs, 660, 230, t, x, 0, W(0, 'ادامه دهید'));
    };
  };

  /* ───────── s04: فعالیت ۴ ص۱۹ — جدول ۱۲ستونی ───────── */
  A.pv9 = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['فعالیت ۴ ص۱۹: جدول ارزش مکانی', 0, 0]], gap: 280, cs: 19, until: 0 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    var tb = pv12(L, 55, 190, ['میلیاردها', 'میلیون‌ها', 'هزارها', 'یک‌ها'], 57, 44);
    var w1 = ch(L, L, 'یک‌هزار = ۱٬۰۰۰ (یکانِ هزارها)', { size: 19, bg: '#e7f5ff', fill: '#1864ab', stroke: 'none' });
    var w2 = ch(L, L, 'یک‌میلیون = ۱٬۰۰۰٬۰۰۰ (یکانِ میلیون‌ها)', { size: 19, bg: '#d3f9d8', fill: '#2b8a3e', stroke: 'none' });
    var w3 = ch(L, L, 'یک‌میلیارد = ۱٬۰۰۰٬۰۰۰٬۰۰۰ (یکانِ میلیاردها)', { size: 19, bg: GOLD, fill: '#5c3d00', stroke: 'none' });
    var eq = pc(L, L, 'همیشه یک مهره؛ فرق فقط جای مهره است', TEAL, '#ebfbee', 16);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      tb.show(p(1, 'عدد اول، یک‌هزار', .7));
      tb.digit(8, '۱', p(1, 'در ستون یکانِ هزارها', .7), BLUE); ['۰', '۰', '۰', '۰', '۰', '۰', '۰', '۰'].forEach(function (s, k) { tb.digit(k < 6 ? k + 2 : k - 6, s, cl(p(1, 'در ستون یکانِ هزارها', .7) * 2 - .6 - k * .12), '#868e96'); });
      var a2 = p(1, 'عدد دوم، یک میلیون', .5);
      tb.digit(5, '۱', cl(a2 * 2 - .3), GRN); ['۰'].forEach(function () {}); tb.digit(2, '۰', cl(a2 * 2 - .5), '#868e96'); tb.digit(3, '۰', cl(a2 * 2 - .6), '#868e96'); tb.digit(4, '۰', cl(a2 * 2 - .7), '#868e96'); tb.digit(6, '۰', cl(a2 * 2 - .8), '#868e96'); tb.digit(7, '۰', cl(a2 * 2 - .9), '#868e96'); tb.digit(8, '۰', cl(a2 * 2 - 1), '#868e96'); tb.digit(9, '۰', cl(a2 * 2 - 1.1), '#868e96'); tb.digit(10, '۰', cl(a2 * 2 - 1.2), '#868e96'); tb.digit(11, '۰', cl(a2 * 2 - 1.3), '#868e96');
      chipAt(w1, 240, 335, cl(a2 * 1.2 - .2));
      var a3 = p(1, 'و عدد سوم، یک میلیارد', .5);
      tb.digit(2, '۱', cl(a3 * 2 - .3), '#e67700'); tb.digit(3, '۰', cl(a3 * 2 - .5), '#868e96'); tb.digit(4, '۰', cl(a3 * 2 - .6), '#868e96'); tb.digit(5, '۰', cl(a3 * 2 - .7), '#868e96'); tb.digit(6, '۰', cl(a3 * 2 - .8), '#868e96'); tb.digit(7, '۰', cl(a3 * 2 - .9), '#868e96'); tb.digit(8, '۰', cl(a3 * 2 - 1), '#868e96'); tb.digit(9, '۰', cl(a3 * 2 - 1.1), '#868e96'); tb.digit(10, '۰', cl(a3 * 2 - 1.2), '#868e96'); tb.digit(11, '۰', cl(a3 * 2 - 1.3), '#868e96');
      chipAt(w2, 610, 335, cl(a3 * 1.2 - .2)); chipAt(w3, 380, 395, cl(a3 * 1.4 - .4));
      pcoT(eq, 380, 450, cl(p(2, 'یک مقایسهٔ قشنگ', .8) * 1.3 - .3));
      thk(x, shw, 660, 230); bAt(bs, 660, 230, t, x, 0, W(0, 'بنویسید'));
    };
  };

  /* ───────── s05: کار در کلاس ص۱۹ — جمعیت‌ها در جدول ───────── */
  A.pop = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['کار در کلاس ص۱۹: جمعیت‌ها', 0, 0]], gap: 300, cs: 19, until: 0 }), L = Q.layer;
    var tb = pv12(L, 38, 190, ['میلیاردها', 'میلیون‌ها', 'هزارها', 'یک‌ها'], 57, 44);
    var rows = [
      ['زمین: ۷٬۲۹۶٬۵۴۳٬۵۷۰', '۰۰۷۲۹۶۵۴۳۵۷۰'], ['آسیا: ۴٬۱۶۴٬۲۵۲٬۰۰۰', '۰۰۴۱۶۴۲۵۲۰۰۰'],
      ['مسلمانان: ۱٬۶۰۰٬۰۰۰٬۰۰۰', '۰۰۱۶۰۰۰۰۰۰۰۰'], ['ایران: ۷۸٬۴۲۰٬۰۰۰', '۰۰۰۰۷۸۴۲۰۰۰۰'], ['تهران: ۱۲٬۵۵۰٬۰۰۰', '۰۰۰۰۱۲۵۵۰۰۰۰']
    ];
    var labels = rows.map(function(r, i) { return ch(L, L, r[0], {size: 17, bg: i % 2 ? '#e7f5ff' : '#fff9db', fill: i % 2 ? BLUE : '#87510d', stroke: 'none'}); });
    var hint = pc(L, L, 'از راست: یک‌ها ← هزارها ← میلیون‌ها ← میلیاردها', GRN, '#ebfbee', 16);
    return function (t, P, x) {
      var p = PPf(P, W); Q.draw(t, P, x);
      var a = [p(1, 'جمعیت کره زمین', .6), p(2, 'جمعیت آسیا', .6), p(2, 'جمعیت مسلمانان', .6), p(3, 'جمعیت ایران', .6), p(3, 'جمعیت تهران', .6)];
      var active = -1; for (var j = 0; j < a.length; j++) if (a[j] > 0) active = j;
      tb.show(a[0]);
      for (var k = 0; k < 12; k++) tb.digit(k, active < 0 ? '' : rows[active][1].charAt(k), active < 0 ? 0 : cl(a[active] * 2 - k * .06), active < 0 ? INK : (rows[active][1].charAt(k) === '۰' ? '#868e96' : BLUE));
      labels.forEach(function(e, i) { chipAt(e, i % 2 ? 560 : 200, 335 + Math.floor(i / 2) * 50, a[i]); });
      pcoT(hint, 380, 505, p(3, 'از راست گروه یکان', .6));
    };
  };

  /* ───────── s06: فعالیت ۲ ص۲۰ — چک‌پول‌ها ───────── */
  A.checks = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, {chips: [['فعالیت ۲ ص۲۰: چک‌پول‌ها', 0, 0]], gap: 280, cs: 19, until: 0}), L = Q.layer;
    function row(t,c){ return ch(L,L,t,{size:21,bg:c || '#e7f5ff',fill:INK,stroke:'none'}); }
    var a = row('۲ × ۵۰۰٬۰۰۰ = ۱٬۰۰۰٬۰۰۰');
    var b = row('۱٬۰۰۰٬۰۰۰٬۰۰۰ ÷ ۵۰۰٬۰۰۰ = ۲٬۰۰۰', '#fff9db');
    var c = row('۱۰۰ × ۵۰۰٬۰۰۰ = ۵۰٬۰۰۰٬۰۰۰');
    var d = row('۵۰٬۰۰۰٬۰۰۰ ÷ ۱۰ = ۵٬۰۰۰٬۰۰۰', '#d3f9d8');
    var r = pc(L,L,'ریال به تومان: تقسیم بر ده',GRN,'#ebfbee',17);
    return function(t,P,x) { var p=PPf(P,W); Q.draw(t,P,x);
      chipAt(a,380,160,p(1,'سؤال اول',.6));
      chipAt(b,380,235,p(2,'یک میلیارد را',.6));
      chipAt(c,380,310,p(3,'صد چک',.6));
      chipAt(d,380,385,p(3,'بر ده تقسیم',.6));
      pcoT(r,380,450,p(3,'هر تومان ده ریال',.6));
    };
  };

  /* ───────── s07: فعالیت ۳ ص۲۰ — نزدیک‌تر است ───────── */
  A.near = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['فعالیت ۳ ص۲۰: نزدیک‌تر', 0, 0]], gap: 280, cs: 19, until: 0 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    function row(y, left, mid, right, win, tag) {
      var lc = ch(L, L, left, { size: 18, bg: '#f8f9fa', fill: INK, stroke: '#ced4da' });
      var mc = ch(L, L, mid, { size: 19, bg: tag, fill: '#87510d', stroke: 'none' });
      var rc = ch(L, L, right, { size: 18, bg: '#f8f9fa', fill: INK, stroke: '#ced4da' });
      var ring = K.rr(g(L), 0, 0, 0, 0, 10, 'none', win === 'R' ? ORA : GRN, 4);
      var f1 = pc(L, L, y === 190 ? 'فاصله‌ها: ۷۵ میلیون و ۲۵ میلیون' : 'فاصلهٔ چپ: ۴ میلیون؛ فاصلهٔ راست: ۶ میلیون', SKY, '#e3fafc', 15);
      return { lc: lc, mc: mc, rc: rc, ring: ring, f1: f1 };
    }
    var r1 = row(190, '۴٬۹۰۰٬۰۰۰٬۰۰۰', '۴٬۹۷۵٬۰۰۰٬۰۰۰', '۵٬۰۰۰٬۰۰۰٬۰۰۰', 'R', '#fff9db');
    var r2 = row(330, '۷٬۳۸۰٬۰۰۰٬۰۰۰', '۷٬۳۸۴٬۰۰۰٬۰۰۰', '۷٬۳۹۰٬۰۰۰٬۰۰۰', 'L', '#fff9db');
    var tip = pc(L, L, 'قاعدهٔ تقریب: فاصله‌ها را حساب کن؛ کوچک‌ترین را انتخاب کن', TEAL, '#ebfbee', 17);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      chipAt(r1.lc, 150, 190, p(0, 'ردیف اول', .6)); chipAt(r1.mc, 380, 190, cl(p(0, 'ردیف اول', .6) * 1.5 - .4)); chipAt(r1.rc, 620, 190, cl(p(0, 'ردیف اول', .6) * 2 - .8));
      pcoT(r1.f1, 380, 240, cl(p(1, 'فاصله تا سمت راست', .7) * 1.4 - .4));
      at(r1.ring, 620, 190, 1); r1.ring.setAttribute('width', 210); r1.ring.setAttribute('height', 60); r1.ring.setAttribute('x', -105); r1.ring.setAttribute('y', -30); op(r1.ring, cl(p(1, 'بیست‌وپنج از هفتاد‌وپنج کوچک‌تره', .8) * 1.5 - .5));
      chipAt(r2.lc, 150, 330, p(2, 'ردیف دوم', .6)); chipAt(r2.mc, 380, 330, cl(p(2, 'ردیف دوم', .6) * 1.5 - .4)); chipAt(r2.rc, 620, 330, cl(p(2, 'ردیف دوم', .6) * 2 - .8));
      pcoT(r2.f1, 380, 380, cl(p(2, 'فاصلهٔ عدد وسط تا سمت چپ', .7) * 1.4 - .4));
      at(r2.ring, 150, 330, 1); r2.ring.setAttribute('width', 210); r2.ring.setAttribute('height', 60); r2.ring.setAttribute('x', -105); r2.ring.setAttribute('y', -30); op(r2.ring, cl(p(2, 'چون چهار کمتر از شش است', .8) * 1.5 - .5));
      pcoT(tip, 380, 450, cl(p(2, 'نزدیک‌تر است', .8)));
      thk(x, shw, 660, 240); bAt(bs, 660, 240, t, x, 0, W(0, 'رنگ کنید'));
    };
  };

  /* ───────── s08: فعالیت ۴ ص۲۰ — علی و احمد ───────── */
  A.ali = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['فعالیت ۴ ص۲۰: دو روش', 0, 0]], gap: 280, cs: 19, until: 0 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    var ka = K.card(L, L, 190, 230, { fill: '#fff', stroke: BLUE }); T(ka, 0, -22, 'روش علی', { size: 20, w: 900, fill: '#1864ab', raw: true }); T(ka, 0, 20, '۱۲ × ۱۰۰٬۰۰۰ = ۱٬۲۰۰٬۰۰۰', { size: 18, ltr: true, fill: INK, w: 900, raw: true });
    var kb = K.card(L, L, 570, 230, { fill: '#fff', stroke: GRN }); T(kb, 0, -22, 'روش احمد', { size: 20, w: 900, fill: '#2b8a3e', raw: true }); T(kb, 0, 20, '۱٬۰۰۰٬۰۰۰ + ۲۰۰٬۰۰۰ = ۱٬۲۰۰٬۰۰۰', { size: 17, ltr: true, fill: INK, w: 900, raw: true });
    var x1 = pc(L, L, 'علی: دوازده ضربدر صد هزار = دوازده و پنج صفر', SKY, '#e3fafc', 15);
    var x2 = pc(L, L, 'احمد: ده تا صدهزار = یک میلیون؛ دو تا صدهزار = دویست هزار', GRN, '#ebfbee', 15);
    var same = ch(L, L, 'دو روش، یک جواب: ۱٬۲۰۰٬۰۰۰ = ۱۲ تا صدهزار', { size: 21, bg: GOLD, fill: '#5c3d00', stroke: 'none' });
    var tip = pc(L, L, 'تجزیه: شکستن عدد به تکه‌های راحت‌تر', TEAL, '#ebfbee', 16);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      pop(ka, 190, 230, p(1, 'توضیح روش علی', .7)); pop(kb, 570, 230, cl(p(2, 'توضیح روش احمد', .7) * 1.5 - .4));
      pcoT(x1, 190, 310, cl(p(1, 'توضیح روش علی', .7) * 1.4 - .3));
      pcoT(x2, 570, 310, cl(p(2, 'توضیح روش احمد', .7) * 1.4 - .3));
      chipAt(same, 380, 380, cl(p(2, 'دقیقاً همون جواب علی', .8) * 1.3 - .3));
      pcoT(tip, 380, 440, cl(p(3, 'پیام این تمرین', .7)));
      thk(x, shw, 660, 230); bAt(bs, 660, 230, t, x, 0, W(0, 'توضیح دهید'));
    };
  };

  /* ───────── s09: ص۲۱ فعالیت ۱ — سه محور تقریب ───────── */
  A.axes = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, {chips: [['فعالیت ۱ ص۲۱: محورهای عددی', 0, 0]], gap: 300, cs: 19, until: 0}), L = Q.layer;
    var xs = 75, xe = 685, step = (xe - xs) / 8, y = 300;
    function makeAxis(labels, title) {
      var root = g(L), line = S(root, 'line', {x1: xs, y1:y, x2:xe, y2:y, stroke: PUR, 'stroke-width': 4});
      var ticks = [], nums = [];
      labels.forEach(function(v,i) { var x=xs+i*step;
        ticks.push(S(root, 'line', {x1:x, y1:y-9, x2:x, y2:y+9, stroke:PNK, 'stroke-width':3}));
        nums.push(T(root,x,y+34,v,{size:15,w:900,fill:INK,ltr:true,raw:true}));
      });
      var head=pc(L,L,title,BLUE,'#e7f5ff',17);
      op(root,0); return {root:root,ticks:ticks,nums:nums,head:head};
    }
    var a=makeAxis(['۶۰۰','۷۰۰','۸۰۰','۹۰۰','۱٬۰۰۰','۱٬۱۰۰','۱٬۲۰۰','۱٬۳۰۰','۱٬۴۰۰'],'محور اول: عددها به میلیون؛ گام صد میلیون');
    var b=makeAxis(['۱','۲','۳','۴','۵','۶','۷','۸','۹'],'محور دوم: عددها به میلیارد؛ گام یک میلیارد');
    var c=makeAxis(['۱۰','۲۰','۳۰','۴۰','۵۰','۶۰','۷۰','۸۰','۹۰'],'محور سوم: عددها به میلیارد؛ گام ده میلیارد');
    function marker(color) { var r=g(L); S(r,'circle',{cx:0,cy:0,r:8,fill:color,stroke:'#fff','stroke-width':2}); op(r,0); return r; }
    function arrow() { var r=g(L); S(r,'path',{d:'M0 -32 L0 -10 M-7 -17 L0 -9 L7 -17',fill:'none',stroke:GRN,'stroke-width':5,'stroke-linecap':'round','stroke-linejoin':'round'}); op(r,0); return r; }
    var d1=marker(ORA), d2=marker(ORA), d3=marker(ORA), f1=arrow(), f2=arrow(), f3=arrow();
    function msg(text,bg) {return ch(L,L,text,{size:18,bg:bg||'#fff9db',fill:INK,stroke:'none'});}
    var a1=msg('۱٬۲۰۰٬۰۰۰٬۰۰۰ < ۱٬۲۵۰٬۰۰۰٬۰۰۰ < ۱٬۳۰۰٬۰۰۰٬۰۰۰');
    var a2=pc(L,L,'پیکان بین نهصد میلیون و یک میلیارد؛ تخمین: نهصد و هشتاد میلیون',GRN,'#ebfbee',14);
    var b1=msg('۳٬۰۰۰٬۰۰۰٬۰۰۰ < ۳٬۷۹۴٬۶۷۰٬۰۰۰ < ۴٬۰۰۰٬۰۰۰٬۰۰۰');
    var b2=pc(L,L,'پیکان بین پنج و شش میلیارد؛ تخمین: پنج میلیارد و دویست و پنجاه میلیون',GRN,'#ebfbee',14);
    var c1=msg('۴۰٬۰۰۰٬۰۰۰٬۰۰۰ < ۴۳٬۹۷۵٬۰۰۰٬۰۰۰ < ۵۰٬۰۰۰٬۰۰۰٬۰۰۰');
    var c2=pc(L,L,'پیکان بین هفتاد و هشتاد میلیارد؛ تخمین: هفتاد و هشت میلیارد',GRN,'#ebfbee',14);
    var legend=pc(L,L,'نقطهٔ نارنجی: عدد زرد کتاب   •   پیکان سبز: مقدار تقریبی',TEAL,'#ebfbee',14);
    function showAxis(ax,alpha,fill) {op(ax.root,alpha); pcoT(ax.head,380,180,alpha);
      ax.nums.forEach(function(n,i){op(n,i<2?1:cl(fill*9-(i-2)*.75));});
      ax.ticks.forEach(function(n,i){op(n,i<2?1:cl(fill*9-(i-2)*.75));});
    }
    function markerAt(m,index,alpha) {at(m,xs+step*index,y);op(m,cl(alpha));}
    return function(t,P,x) {
      var p=PPf(P,W); Q.draw(t,P,x);
      var aVis=cl(p(1,0,.6))*(1-cl(p(4,0,.3))), bVis=cl(p(4,0,.5))*(1-cl(p(5,0,.3))), cVis=cl(p(5,0,.5));
      showAxis(a,aVis,p(1,'هر تیک صد میلیون',.7));showAxis(b,bVis,p(4,'هر تیک یک میلیارد',.7));showAxis(c,cVis,p(5,'هر تیک ده میلیارد',.7));
      markerAt(d1,6.5,aVis*p(2,'وسط تیک',.6)); markerAt(f1,3.82,aVis*p(3,'پیکان سبز محور اول',.6));
      markerAt(d2,2.795,bVis*p(4,'نزدیک‌تر به چهار میلیارد',.6));markerAt(f2,4.25,bVis*p(4,'پیکان سبز بین پنج',.6));
      markerAt(d3,3.3975,cVis*p(5,'بین چهل و پنجاه میلیارد',.6));markerAt(f3,6.8,cVis*p(5,'پیکان سبز بین هفتاد',.6));
      chipAt(a1,380,400,aVis*p(2,'درست وسط تیک',.6));pcoT(a2,380,455,aVis*p(3,'نهصد و هشتاد میلیون',.6));
      chipAt(b1,380,400,bVis*p(4,'بین سه و چهار میلیارد',.6));pcoT(b2,380,455,bVis*p(4,'پنج میلیارد و دویست و پنجاه',.6));
      chipAt(c1,380,400,cVis*p(5,'بین چهل و پنجاه میلیارد',.6));pcoT(c2,380,455,cVis*p(5,'هفتاد و هشت میلیارد',.6));
      pcoT(legend,380,495,cl(p(2,'نقطه را',.6)));
    };
  };

  /* ───────── s10: ص۲۱ فعالیت ۲ — مقایسهٔ دو عدد ───────── */
  A.cmp21 = function (sv, cx) {
    var W=Wm(cx), Q=qs(sv,cx,{chips:[['فعالیت ۲ ص۲۱: مقایسه',0,0]],gap:280,cs:19,until:0}), L=Q.layer;
    function row(t,c){return ch(L,L,t,{size:21,bg:c||'#e7f5ff',fill:INK,stroke:'none'});}
    var a=row('۹۹۹٬۷۸۵٬۰۰۰ < ۱٬۰۰۰٬۷۵۳٬۰۰۰','#fff9db');
    var b=pc(L,L,'عدد اول: نه رقم؛ عدد دوم: ده رقم',BLUE,'#e7f5ff',18);
    var c=row('۱٬۰۰۰٬۰۰۰٬۰۰۰ − ۹۹۹٬۷۸۵٬۰۰۰ = ۲۱۵٬۰۰۰');
    var d=row('۱٬۰۰۰٬۷۵۳٬۰۰۰ − ۱٬۰۰۰٬۰۰۰٬۰۰۰ = ۷۵۳٬۰۰۰','#d3f9d8');
    var note=pc(L,L,'اولی کمتر و دومی بیشتر از یک میلیارد است',GRN,'#ebfbee',17);
    return function(t,P,x){var p=PPf(P,W);Q.draw(t,P,x);
      chipAt(a,380,170,p(1,'بزرگ‌تر است',.6));pcoT(b,380,230,p(1,'نه رقم دارد',.6));
      chipAt(c,380,310,p(2,'دویست و پانزده هزار',.6));chipAt(d,380,375,p(2,'هفتصد و پنجاه و سه هزار',.6));
      pcoT(note,380,440,p(2,'پس عدد اول',.6));
    };
  };

  /* ───────── s11: کار در کلاس ص۲۱ — هزینهٔ مدرسه ───────── */
  A.school = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['کار در کلاس ص۲۱: مدرسه', 0, 0]], gap: 280, cs: 19, until: 0 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    var st = pc(L, L, 'هزینهٔ مدرسه: ۸۷۰٬۰۰۰٬۰۰۰ تومان؛ اهدای خیّران: ۷۰۰٬۰۰۰٬۰۰۰ تومان', INK, '#f8f9fa', 15);
    var dv = ch(L, L, '۸۷۰ − ۷۰۰ = ۱۷۰ میلیون تومان دیگر لازم است', { size: 22, bg: '#d3f9d8', fill: '#2b8a3e', stroke: 'none' });
    var dvx = pc(L, L, 'ستونی: هفتاد منهای صفر = ۷۰؛ هشتصد منهای هفتصد = ۱۰۰', SKY, '#e3fafc', 14);
    var q2 = pc(L, L, 'ادامه: با درمانگاه، جمع هزینه‌ها = ۱٬۰۰۰٬۰۰۰٬۰۰۰ تومان', ORA, '#fff4e6', 15);
    var a2 = ch(L, L, '۱٬۰۰۰ − ۷۰۰ = ۳۰۰ میلیون تومان دیگر', { size: 21, bg: '#fff9db', fill: '#87510d', stroke: 'none' });
    var way = pc(L, L, 'روش همیشه یکی است: هزینه منهای اهدا', TEAL, '#ebfbee', 16);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      pcoT(st, 380, 150, p(1, 'هزینه کل', .6));
      chipAt(dv, 380, 215, cl(p(1, 'هشتصد و هفتاد منهای', .7) * 1.3 - .3)); pcoT(dvx, 380, 262, cl(p(1, 'از کل کم می‌کنیم', .7) * 1.5 - .5));
      pcoT(q2, 380, 325, cl(p(2, 'حالا سؤال ادامهٔ کتاب', .7)));
      chipAt(a2, 380, 385, cl(p(2, 'پس دیگر لازمه', .7) * 1.3 - .3));
      pcoT(way, 380, 445, cl(p(2, 'اگه خیّران مقدار دیگه‌ای', .8) * 1.4 - .4));
      thk(x, shw, 660, 240); bAt(bs, 660, 240, t, x, 0, W(0, 'نیاز است'));
    };
  };

  /* ───────── s12: فعالیت ۲ ص۲۲ — فروش روزانهٔ خودرو ───────── */
  A.cars = function (sv, cx) {
    var W=Wm(cx), Q=qs(sv,cx,{chips:[['کار در کلاس ص۲۲: فروش خودرو',0,0]],gap:280,cs:19,until:0}), L=Q.layer;
    function row(t,c){return ch(L,L,t,{size:20,bg:c||'#e7f5ff',fill:INK,stroke:'none'});}
    var a=row('۲۹۵ × ۶ = ۱٬۷۷۰');
    var b=row('۱٬۷۷۰ × ۱۰٬۰۰۰٬۰۰۰ = ۱۷٬۷۰۰٬۰۰۰٬۰۰۰','#fff9db');
    var c=row('۲۹۵٬۰۰۰٬۰۰۰ × ۶۰ = ۱۷٬۷۰۰٬۰۰۰٬۰۰۰','#d3f9d8');
    var d=pc(L,L,'فروش روزانه به ریال',GRN,'#ebfbee',17);
    var e=row('۳۰۰٬۰۰۰٬۰۰۰ × ۶۰ = ۱۸٬۰۰۰٬۰۰۰٬۰۰۰');
    var difference=row('۱۸٬۰۰۰٬۰۰۰٬۰۰۰ − ۱۷٬۷۰۰٬۰۰۰٬۰۰۰ = ۳۰۰٬۰۰۰٬۰۰۰','#fff9db');
    return function(t,P,x){var p=PPf(P,W);Q.draw(t,P,x);
      chipAt(a,380,160,p(1,'هزار و هفتصد و هفتاد',.6));
      chipAt(b,380,235,p(2,'هزار و هفتصد و هفتاد را',.6));
      chipAt(c,380,310,p(2,'هفده میلیارد و هفتصد میلیون',.6));
      pcoT(d,380,355,p(2,'هفده میلیارد و هفتصد میلیون',.6));
      chipAt(e,380,420,p(2,'سیصد میلیون ضربدر شصت',.6));
      chipAt(difference,380,480,p(3,'فاصله این دو عدد',.6));
    };
  };

  /* ───────── s13: تمرین ۱ ص۲۲ — برج کاغذ ───────── */
  A.paper = function (sv, cx) {
    var W=Wm(cx), Q=qs(sv,cx,{chips:[['تمرین ۱ ص۲۲: برج کاغذ',0,0]],gap:280,cs:19,until:0}), L=Q.layer;
    function row(text,color){return ch(L,L,text,{size:20,bg:color||'#e7f5ff',fill:INK,stroke:'none'});}
    var a=row('۵۰۰ ÷ ۱۰۰ = ۵');
    var a2=row('۵ ÷ ۵ = ۱','#d3f9d8');
    var b=row('۱٬۰۰۰٬۰۰۰٬۰۰۰ ÷ ۱۰۰ = ۱۰٬۰۰۰٬۰۰۰','#fff9db');
    var c=row('۱۰٬۰۰۰٬۰۰۰ ÷ ۱۰۰ = ۱۰۰٬۰۰۰');
    var d=row('۱۰۰٬۰۰۰ ÷ ۱٬۰۰۰ = ۱۰۰','#d3f9d8');
    var l1=pc(L,L,'پنج دستهٔ صدبرگی؛ هر دسته تقریباً یک سانتی‌متر',BLUE,'#e7f5ff',15);
    var l2=pc(L,L,'تبدیل سانتی‌متر به متر و سپس کیلومتر',GRN,'#ebfbee',15);
    return function(t,P,x){var p=PPf(P,W);Q.draw(t,P,x);
      chipAt(a,380,135,p(1,'قدم اول',.6));chipAt(a2,380,195,p(1,'یک سانتی',.6));
      pcoT(l1,380,240,p(1,'یک‌پنجم',.6));chipAt(b,380,300,p(2,'تقسیم بر صد',.6));
      chipAt(c,380,360,p(3,'بر صد تقسیم',.6));chipAt(d,380,420,p(3,'تقسیم بر هزار',.6));
      pcoT(l2,380,470,p(3,'تبدیل واحد',.6));
    };
  };

  /* ───────── s14: تمرین ۲ ص۲۲ — سه کارت عددنویسی ───────── */
  A.cards = function (sv, cx) {
    var W=Wm(cx), Q=qs(sv,cx,{chips:[['تمرین ۲ ص۲۲: ارزش مکانی کارت‌ها',0,0]],gap:280,cs:19,until:0}), L=Q.layer;
    var xs=[250,410,570], titleY=155;
    var heads=['میلیون‌ها','هزارها','یکان'].map(function(t,i){var e=pc(L,L,t,BLUE,'#e7f5ff',16); at(e,xs[i],titleY);op(e,0);return e;});
    function makeRow(label, groups, y, bad, bg) {
      var out={label:pc(L,L,label,INK,'#f8f9fa',15), cells:[],y:y};
      groups.forEach(function(v,i){
        var g0=g(L), fill=i===bad ? '#fff0f0' : bg;
        K.rr(g0,-65,-23,130,46,12,fill,i===bad ? RED : '#adb5bd',i===bad ? 3 : 1.5);
        T(g0,0,0,v,{size:23,ltr:true,w:900,fill:i===bad?RED:INK,raw:true});op(g0,0);out.cells.push(g0);
      });
      return out;
    }
    var target=makeRow('عدد درست',['۲۷۰','۰۱۷','۰۰۰'],225,-1,'#d3f9d8');
    var left=makeRow('کارت چپ',['۲۷','۰۱۷','۰۰۰'],300,0,'#fff');
    var mid=makeRow('کارت وسط',['۲۷۰','۰۱۷','۰۰۰'],375,-1,'#d3f9d8');
    var right=makeRow('کارت راست',['۲۷۰','۱۷۰','۰۰۰'],450,1,'#fff');
    var explain=pc(L,L,'از راست سه‌تا سه‌تا جدا کن؛ هر گروه را در جای خودش بخوان',TEAL,'#ebfbee',15);
    function show(row,alpha,parts) {pcoT(row.label,100,row.y,alpha); row.cells.forEach(function(c,i){pop(c,xs[i],row.y,alpha*parts[i]);});}
    return function(t,P,x){var p=PPf(P,W); Q.draw(t,P,x);
      var stage=cl(p(1,0,.6));heads.forEach(function(h){op(h,stage);});
      show(target,stage,[p(1,'دویست و هفتاد می‌نویسیم',.5),p(1,'صفر، یک، هفت',.5),p(1,'سه صفر می‌گذاریم',.5)]);
      var l=p(2,'کارت سمت چپ',.6), m=p(3,'کارت وسط',.6), r=p(4,'کارت سمت راست',.6);
      show(left,l,[1,1,1]);show(mid,m,[1,1,1]);show(right,r,[1,1,1]);
      pcoT(explain,380,510,p(4,'جای هر رقم',.6));
    };
  };

  /* ───────── s15: تمرین ۳ ص۲۲ — نابرابری ───────── */
  A.ineq = function (sv, cx) {
    var W=Wm(cx), Q=qs(sv,cx,{chips:[['تمرین ۳ ص۲۲: نابرابری',0,0]],gap:280,cs:19,until:0}), L=Q.layer;
    function row(t,c){return ch(L,L,t,{size:20,bg:c||'#e7f5ff',fill:INK,stroke:'none'});}
    var q=pc(L,L,'یک میلیارد از جمع نهصد میلیون و جای خالی کوچک‌تر است',TEAL,'#ebfbee',16);
    var b=row('۹۰۰٬۰۰۰٬۰۰۰ + ۱۰۰٬۰۰۰٬۰۰۰ = ۱٬۰۰۰٬۰۰۰٬۰۰۰','#fff9db');
    var tip=pc(L,L,'برابری کافی نیست؛ جای خالی باید بزرگ‌تر از صد میلیون باشد',ORA,'#fff4e6',16);
    var e=row('۹۰۰٬۰۰۰٬۰۰۰ + ۱۱۰٬۰۰۰٬۰۰۰ = ۱٬۰۱۰٬۰۰۰٬۰۰۰','#d3f9d8');
    var r=row('۱٬۰۰۰٬۰۰۰٬۰۰۰ < ۱٬۰۱۰٬۰۰۰٬۰۰۰','#d3f9d8');
    var note=pc(L,L,'در عددهای طبیعی، کوچک‌ترین جواب: صد میلیون و یک',BLUE,'#e7f5ff',16);
    return function(t,P,x){var p=PPf(P,W);Q.draw(t,P,x);
      pcoT(q,380,145,p(0,'در کتاب',.6)); chipAt(b,380,215,p(1,'دقیقاً یک میلیارد',.6));
      pcoT(tip,380,275,p(1,'برابری کافی نیست',.6)); chipAt(e,380,340,p(2,'برای نمونه',.6));
      chipAt(r,380,400,p(2,'کوچک‌تر است',.6));pcoT(note,380,455,p(1,'کوچک‌ترین جواب',.6));
    };
  };

  /* ───────── s16: تمرین ۴ ص۲۳ — جمعیت چهار کشور ───────── */
  A.t4 = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['تمرین ۴ ص۲۳: جمعیت چهار کشور', 0, 0]], gap: 280, cs: 19, until: 0 }), L = Q.layer;
    var rows = ['ایران: ۷۸٬۴۲۰٬۰۰۰', 'افغانستان: ۳۱٬۳۰۰٬۰۰۰', 'پاکستان: ۱۸۰٬۲۲۰٬۰۰۰', 'قزاقستان: ۱۷٬۶۱۰٬۰۰۰'];
    var names = rows.map(function(v) { return pc(L, L, v, INK, '#f8f9fa', 16); });
    var sum = ch(L, L, 'مجموع دقیق: ۳۰۷٬۵۵۰٬۰۰۰', {size: 22, bg: '#e7f5ff', fill: '#1864ab', stroke: 'none'});
    var partA = ch(L, L, 'الف) با حذف: ۳۰۷٬۰۰۰٬۰۰۰', {size: 22, bg: '#fff9db', fill: '#87510d', stroke: 'none'});
    var partB = ch(L, L, 'ب) ۷۸٬۴۰۰٬۰۰۰ + ۳۱٬۳۰۰٬۰۰۰', {size: 18, bg: '#d3f9d8', fill: '#2b8a3e', stroke: 'none'});
    var partB2 = ch(L, L, '+ ۱۸۰٬۲۰۰٬۰۰۰ + ۱۷٬۶۰۰٬۰۰۰', {size: 18, bg: '#d3f9d8', fill: '#2b8a3e', stroke: 'none'});
    var result = ch(L, L, '= ۳۰۷٬۵۰۰٬۰۰۰', {size: 22, bg: GOLD, fill: '#5c3d00', stroke: 'none'});
    return function (t, P, x) {
      var p = PPf(P, W); Q.draw(t, P, x);
      names.forEach(function(e,i) { chipAt(e, 380, 130 + i * 38, p(1, 0, .6, i * .08)); });
      chipAt(sum, 380, 310, p(1, 'می‌شه سیصد', .7));
      chipAt(partA, 380, 355, p(2, 'سیصد و هفت میلیون می‌نویسیم', .7));
      chipAt(partB, 380, 400, p(3, 0, .7));
      chipAt(partB2, 380, 440, p(3, 'پاکستان', .7));
      chipAt(result, 380, 485, p(3, 'جمع این چهار عدد', .7));
    };
  };

  /* ───────── s17: ص۲۴ با ماشین‌حساب کار کن ───────── */
  A.calc = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['ص۲۴: ماشین‌حساب', 0, 0]], gap: 280, cs: 19, until: 0 }), L = Q.layer;
    function row(text, color) { return ch(L, L, text, {size: 19, bg: color || '#e7f5ff', fill: INK, stroke: 'none'}); }
    var a1 = row('۱٬۵۰۰٬۰۰۰ × ۱۰۰ = ۱۵۰٬۰۰۰٬۰۰۰');
    var a2 = row('۱۵٬۰۰۰٬۰۰۰ + ۴٬۵۰۰٬۰۰۰ + ۱۵۰٬۰۰۰٬۰۰۰ = ۱۶۹٬۵۰۰٬۰۰۰', '#fff9db');
    var b1 = row('۵۰ × ۱٬۷۰۰٬۰۰۰ = ۸۵٬۰۰۰٬۰۰۰');
    var b2 = row('۸۵٬۰۰۰٬۰۰۰ × ۱۰ = ۸۵۰٬۰۰۰٬۰۰۰', '#d3f9d8');
    var noteA = pc(L, L, 'قیمت بخش الف به تومان', BLUE, '#e7f5ff', 15);
    var noteB = pc(L, L, 'تومان به ریال: ضرب در ده', GRN, '#ebfbee', 15);
    return function (t, P, x) {
      var p = PPf(P, W); Q.draw(t, P, x);
      chipAt(a1, 380, 150, p(1, 'ضربدر صد', .6));
      chipAt(a2, 380, 215, p(1, 'جمع این سه', .6));
      pcoT(noteA, 380, 260, p(1, 'جمع این سه', .6));
      chipAt(b1, 380, 320, p(2, 'هشتاد و پنج میلیون تومان', .6));
      chipAt(b2, 380, 390, p(2, 'در ده ضرب', .6));
      pcoT(noteB, 380, 440, p(2, 'هر تومان ده ریال', .6));
    };
  };

  /* ───────── s18: ص۲۴ آیا می‌دانید؟ ───────── */
  A.fun = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['ص۲۴: آیا می‌دانید؟', 0, 0]], gap: 300, cs: 19, until: 0 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    var F = [
      ['۱۰۰ میلیارد گلبول قرمز در روز', '#fff5f5', '#e03131'],
      ['مسلمانان (۱۳۹۳): ۱٬۶۰۰٬۰۰۰٬۰۰۰', '#ebfbee', '#2b8a3e'],
      ['کلّ انسان‌ها تا ۱۳۹۰: ~۱۰۰ میلیارد', '#e7f5ff', '#1864ab'],
      ['جمعیت جهان ۱۴۰۴: بیش از ۸ میلیارد', '#fff9db', '#87510d'],
      ['مغز: بیش از ۱۰۰ میلیارد سلول عصبی', '#f3f0ff', '#7048e8'],
      ['ضربان قلب در طول عمر: ~۳٬۰۰۰٬۰۰۰٬۰۰۰', '#fff4e6', '#e8590c'],
      ['رگ‌های بدن: ۱۶۰ میلیون متر = ۱۶۰٬۰۰۰ کیلومتر', '#e3fafc', '#0b7285']
    ];
    var fl = F.map(function (q) { return ch(L, L, q[0], { size: 17, bg: q[1], fill: q[2], stroke: 'none' }); });
    var end = pc(L, L, 'یک میلیارد ثانیه ≈ ۳۲ سال!', PNK, '#fff0f6', 17);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      var fk = ['گلبول قرمز', 'مسلمانان دنیا', 'کلّ انسان‌ها', 'جمعیت جهان', 'سلّول عصبی', 'ضربان قلب', 'رگ‌های بدن'], fj = [0, 0, 1, 1, 1, 1, 1];
      fl.forEach(function (e, i) { chipAt(e, i % 2 ? 570 : 190, 160 + Math.floor(i / 2) * 78, p(fj[i], fk[i], .6, (i % 2) * .2 + Math.floor(i / 2) * .12)); });
      pcoT(end, 380, 420, cl(p(2, 'یک میلیارد ثانیه', .8) * 1.3 - .3));
      thk(x, shw, 660, 220); bAt(bs, 660, 220, t, x, 0, W(0, 'می‌دونید'));
    };
  };

  /* ───────── s19: پایان و جمع‌بندی ───────── */
  A.summary = function (sv, cx) {
    var W = Wm(cx), bd = K.board(sv);
    var hd = g(sv); K.rr(hd, -190, -40, 380, 80, 40, C.teal); T(hd, 0, 2, 'جمع‌بندی معرفی میلیارد', { size: 28, fill: '#fff', w: 900 });
    var n1 = pc(sv, sv, '۱: میلیارد = هزار تا میلیون = ۱٬۰۰۰٬۰۰۰٬۰۰۰؛ ×۱۰ یعنی یک خانه به چپ', TEAL, '#ebfbee', 14);
    var n2 = pc(sv, sv, '۲: عددهای بزرگ را ۳تایی گروه‌بندی و بخوان؛ مقایسه: اول تعداد رقم‌ها', BLUE, '#e7f5ff', 14);
    var n3 = pc(sv, sv, '۳: تقریب = نزدیک‌ترین عدد رند؛ ضرب بزرگ: صفرها را بشمار و چکِ تقریبی کن', PUR, '#f3f0ff', 14);
    var end = g(sv); K.rr(end, -170, -34, 340, 68, 34, '#fff'); T(end, 0, -2, 'خسته نباشی!', { size: 26, fill: C.teal, w: 900, raw: true }); T(end, 0, 24, 'آموزگارت، مهدی شریفیان', { size: 16, fill: INK, w: 900, raw: true });
    return function (t, P, x) {
      var p = PPf(P, W); bd.set(x.clk);
      var oB = 1 - p(2, 'تا فیلم بعدی', .55);
      pop(hd, 380, 240, p(0, .05, .7) * (1 - p(2, 0, .5)));
      chipAt(n1, 380, 255, p(0, 'یادگاری', .6) * oB);
      chipAt(n2, 380, 305, p(0, 'دوی', .6) * oB);
      chipAt(n3, 380, 355, p(1, 'سه‌می', .6) * oB);
      pop(end, 380, 265, p(2, 'تا فیلم بعدی', .8));
    };
  };

  TB.solve(A, {});
  /* برش کتاب در تمام خوانش صورت سؤال و مکث دیده می‌شود؛ پس از آغاز حل، محو می‌شود.
     فقط برای همین فیلم است و جست‌وجوی زمانی هم مستقیماً به زمان صدا وابسته است. */
  Object.keys(A).forEach(function (name) {
    var original = A[name];
    A[name] = function (sv, cx) {
      var draw = original(sv, cx);
      if (!cx.artBook || !cx.art || cx.scene.card) return draw;
      var book = K.art(sv, cx.art, { book: 1 }), ready = false;
      var image = book.g.querySelector('image');
      if (image) {
        image.addEventListener('load', function () { ready = true; });
        image.addEventListener('error', function () { ready = false; });
      }
      return function (t, P, x) {
        draw(t, P, x);
        var next = x.cues[1];
        var fade = next == null ? cl((t - x.ends[0]) / .65) : cl((t - next) / .65);
        book.set(1, t);
        op(book.g, ready ? 1 - fade : 0);
      };
    };
  });
  return A;
});
