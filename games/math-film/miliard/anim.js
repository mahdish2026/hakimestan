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
        var dg = T(c, x, y + hh + 30, '', { size: 21, ltr: true, w: 900, fill: INK }); D.push(dg);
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
    var note = K.card(sv, sv, 380, 120, { fill: '#fff', stroke: C.teal });
    T(note, 0, -24, 'اول خودت فکر کن', { size: 26, w: 900, raw: true }); T(note, 0, 26, 'جوابت را بنویس؛ بعد ادامه را بزن', { size: 18, w: 900, fill: INK, raw: true });
    return function (t, P, x) {
      var p = PPf(P, W); bd.set(x.clk);
      pop(rib, 380, 165, p(0, .05, .8));
      pop(chp, 380, 235, p(0, .05, .8, .1));
      cards.forEach(function (c, i) { pop(c, 160 + i * 220, 300, p(1, 'یادگاری', .7, i * .15)); });
      pcoT(txtE(sv, 'ده تا صد میلیون می‌شود یک میلیارد', TEAL, 19), 380, 385, p(1, 'می‌شه یک میلیارد', .9));
      pop(note, 280, 460, p(2, 'دکمهٔ ادامه', .7));
    };
  };

  /* ───────── s01: فعالیت ۱ ص۱۸ — شکل‌های مکعبی ───────── */
  A.blocks = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['فعالیت ۱ ص۱۸: شکل‌ها', 0, 0]], gap: 280, cs: 19, until: 0 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    function cube(x, y, s, col) { var c = g(L); K.rr(c, x - s / 2, y - s / 2, s, s, 3, col || '#ffec99', '#e67700', 2); op(c, 0); return c; }
    function stack(x, y, n, s, col) { var c = g(L); for (var i = 0; i < n; i++) K.rr(c, x - s / 2, y - s * n / 2 + i * s, s, s, 2, col || '#ffec99', '#e67700', 1.5); op(c, 0); return c; }
    function slab(x, y, n, s, col) { var c = g(L); for (var r = 0; r < n; r++) for (var q = 0; q < n; q++) K.rr(c, x - n * s / 2 + q * s, y - n * s / 2 + r * s, s, s, 2, col || '#ffec99', '#e67700', 1); op(c, 0); return c; }
    var k1 = cube(150, 165, 26), k2 = stack(280, 165, 10, 9), k3 = slab(440, 165, 10, 8), k4 = slab(610, 165, 16, 7, '#ffe8cc');
    var r1 = pc(L, L, '۱۰ تا یکی = ۱۰؛ ۱۰ تا ۱۰تایی = ۱۰۰؛ ۱۰ تا ۱۰۰تایی = ۱٬۰۰۰', GRN, '#ebfbee', 15);
    var r2 = pc(L, L, '۱۰ تا ۱۰۰۰تایی = ۱۰٬۰۰۰؛ ۱۰ تا ۱۰٬۰۰۰تایی = ۱۰۰٬۰۰۰؛ ۱۰ تا ۱۰۰٬۰۰۰تایی = ۱٬۰۰۰٬۰۰۰', BLUE, '#e7f5ff', 14);
    var big = ch(L, L, '۱۰ تا ۱۰ میلیون = یک میلیارد (۱٬۰۰۰٬۰۰۰٬۰۰۰)', { size: 24, bg: GOLD, fill: '#5c3d00', stroke: 'none' });
    var big2 = ch(L, L, '۱۰۰۰ تا یک میلیون = یک میلیارد', { size: 20, bg: '#fff3bf', fill: '#8a0d0d', stroke: 'none' });
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      pop(k1, 150, 165, p(0, 'سه تا ردیف شکل داریم', .7)); pop(k2, 280, 165, cl(p(0, 'سه تا ردیف شکل داریم', .7) * 2 - .7));
      pop(k3, 440, 165, cl(p(0, 'سه تا ردیف شکل داریم', .7) * 3 - 1.4)); pop(k4, 610, 165, cl(p(0, 'سه تا ردیف شکل داریم', .7) * 4 - 2.1));
      pcoT(r1, 380, 265, cl(p(1, 'ردیف اول', .7)));
      pcoT(r2, 380, 325, cl(p(2, 'ردیف دوم', .7) * 1.4 - .4));
      chipAt(big, 380, 400, cl(p(3, 'ردیف سوم، قلب درسه', .7) * 1.2 - .2));
      chipAt(big2, 380, 460, cl(p(3, 'مهم‌ترینش', .8) * 1.4 - .4));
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
    var thk = think(sv, L), bs = K.burst(L, 16);
    var tb = pv12(L, 55, 205, ['میلیاردها', 'میلیون‌ها', 'هزارها', 'یک‌ها'], 57, 44);
    var D = tb.D;
    function putNum(nums, key, col) {
      return function () { nums.forEach(function (q) { tb.digit(q[0], q[1], cl(p(2, key, .7) * (q[2] + 1) - .3), col); }); };
    }
    var tags = [
      ['زمین ۷٬۲۹۶٬۵۴۳٬۵۷۰', '#fff9db', '#87510d'], ['آسیا ۴٬۱۶۴٬۲۵۲٬۰۰۰', '#e7f5ff', '#1864ab'],
      ['مسلمانان ۱٬۶۰۰٬۰۰۰٬۰۰۰', '#d3f9d8', '#2b8a3e'], ['ایران ۷۸٬۴۲۰٬۰۰۰', '#fff4e6', '#e8590c'], ['تهران ۱۲٬۵۵۰٬۰۰۰', '#f3f0ff', '#7048e8']
    ];
    var tg = tags.map(function (q, i) { return ch(L, L, q[0], { size: 17, bg: q[1], fill: q[2], stroke: 'none' }); });
    var ord = pc(L, L, 'تهران < ایران < مسلمانان < آسیا < کرهٔ زمین', GRN, '#ebfbee', 17);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      tb.show(p(1, 'عدد اول، کرهٔ زمین', .7));
      var a1 = p(1, 'عدد اول، کرهٔ زمین', .6);
      ['۷', '۲', '۹', '۶', '۵', '۴', '۳', '۵', '۷', '۰'].forEach(function (s, k) { tb.digit([2, 3, 4, 5, 6, 7, 8, 9, 10, 11][k], s, cl(a1 * 2 - .3 - k * .14), '#87510d'); });
      tb.digit(0, '۰', cl(a1 * 2 - 1.7), '#868e96'); tb.digit(1, '۰', cl(a1 * 2 - 1.8), '#868e96');
      var a2 = p(2, 'عدد دوم، آسیا', .5);
      ['۴', '۱', '۶', '۴', '۲', '۵', '۲', '۰', '۰', '۰'].forEach(function (s, k) { tb.digit([2, 3, 4, 5, 6, 7, 8, 9, 10, 11][k], s, cl(a2 * 2 - .3 - k * .12), '#1864ab'); });
      tb.digit(0, '۰', cl(a2 * 2 - 1.5), '#868e96'); tb.digit(1, '۰', cl(a2 * 2 - 1.6), '#868e96');
      chipAt(tg[0], 200, 375, cl(a1 * 1.2 - .2)); chipAt(tg[1], 560, 375, cl(a2 * 1.2 - .2));
      var a3 = p(2, 'مسلمانان', .5, .3);
      tb.digit(2, '۱', cl(a3 * 2 - .3), '#2b8a3e'); tb.digit(3, '۶', cl(a3 * 2 - .5), '#2b8a3e');
      ['۰', '۰', '۰', '۰', '۰', '۰', '۰', '۰'].forEach(function (s, k) { tb.digit([4, 5, 6, 7, 8, 9, 10, 11][k], s, cl(a3 * 2 - .7 - k * .08), '#868e96'); });
      var a4 = p(3, 'ایران', .5);
      tb.digit(3, '۷', cl(a4 * 2 - .3), '#e8590c'); tb.digit(4, '۸', cl(a4 * 2 - .4), '#e8590c'); tb.digit(5, '۴', cl(a4 * 2 - .55), '#e8590c'); tb.digit(6, '۲', cl(a4 * 2 - .7), '#e8590c');
      ['۰', '۰', '۰', '۰', '۰', '۰', '۰'].forEach(function (s, k) { tb.digit([0, 1, 2, 7, 8, 9, 10, 11][k], s, cl(a4 * 2 - .85 - k * .07), '#868e96'); });
      tb.digit(11, '۰', cl(a4 * 2 - 1.4), '#868e96');
      chipAt(tg[2], 200, 425, cl(a3 * 1.2 - .2)); chipAt(tg[3], 560, 425, cl(a4 * 1.2 - .2));
      var a5 = p(3, 'تهران', .5, .3);
      tb.digit(3, '۱', cl(a5 * 2 - .3), '#7048e8'); tb.digit(4, '۲', cl(a5 * 2 - .4), '#7048e8'); tb.digit(5, '۵', cl(a5 * 2 - .55), '#7048e8'); tb.digit(6, '۵', cl(a5 * 2 - .7), '#7048e8'); tb.digit(7, '۰', cl(a5 * 2 - .85), '#868e96');
      ['۰', '۰', '۰', '۰', '۰', '۰'].forEach(function (s, k) { tb.digit([0, 1, 2, 8, 9, 10, 11][k], s, cl(a5 * 2 - 1 - k * .07), '#868e96'); });
      chipAt(tg[4], 380, 475, cl(a5 * 1.2 - .2));
      pcoT(ord, 380, 520, cl(p(3, 'حالا مقایسه کنید', .8) * 1.3 - .3));
      thk(x, shw, 660, 230); bAt(bs, 660, 230, t, x, 0, W(0, 'کرهٔ زمین'));
    };
  };

  /* ───────── s06: فعالیت ۲ ص۲۰ — چک‌پول‌ها ───────── */
  A.checks = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['فعالیت ۲ ص۲۰: چک‌پول‌ها', 0, 0]], gap: 280, cs: 19, until: 0 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    function check(x, y) { var c = g(L); K.rr(c, x - 55, y - 27, 110, 54, 7, '#d3f9d8', '#2b8a3e', 2.5); T(c, 0, -8, 'چک پول', { size: 14, fill: '#2b8a3e', w: 900, raw: true }); T(c, 0, 12, '۵۰۰٬۰۰۰ ریال', { size: 15, ltr: true, fill: INK, w: 900, raw: true }); op(c, 0); return c; }
    var cs1 = [check(180, 170), check(300, 170)], cs2 = [], cs3 = [];
    for (var i = 0; i < 4; i++) cs2.push(check(110 + i * 115, 300));
    for (var j = 0; j < 6; j++) cs3.push(check(110 + (j % 3) * 115, 430 + Math.floor(j / 3) * 62));
    var a1 = ch(L, L, '۲ × ۵۰۰٬۰۰۰ = ۱٬۰۰۰٬۰۰۰ ریال', { size: 22, bg: '#fff9db', fill: '#87510d', stroke: 'none' });
    var a2 = ch(L, L, '۲٬۰۰۰ × ۵۰۰٬۰۰۰ = ۱٬۰۰۰٬۰۰۰٬۰۰۰ ریال', { size: 22, bg: '#fff9db', fill: '#87510d', stroke: 'none' });
    var a3 = ch(L, L, '۱۰۰ × ۵۰۰٬۰۰۰ = ۵۰٬۰۰۰٬۰۰۰ ریال = ۵۰٬۰۰۰ تومان', { size: 19, bg: '#e7f5ff', fill: '#1864ab', stroke: 'none' });
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      cs1.forEach(function (c, i) { pop(c, 180 + i * 120, 170, p(1, 'سؤال اول', .7, i * .2)); });
      chipAt(a1, 560, 170, cl(p(1, 'سؤال اول', .7) * 1.5 - .4));
      cs2.forEach(function (c, i) { pop(c, 110 + i * 115, 300, cl(p(2, 'سؤال دوم', .7) * 4 - i * .3)); });
      chipAt(a2, 560, 300, cl(p(2, 'سؤال دوم', .7) * 1.5 - .3));
      cs3.forEach(function (c, i) { pop(c, 110 + (i % 3) * 115, 430 + Math.floor(i / 3) * 62, cl(p(3, 'سؤال سوم', .7) * 6 - i * .25)); });
      chipAt(a3, 560, 430, cl(p(3, 'سؤال سوم', .7) * 1.5 - .3));
      thk(x, shw, 660, 230); bAt(bs, 660, 230, t, x, 0, W(0, 'می‌توانیم بخریم'));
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
      var f1 = pc(L, L, tag === '#fff9db' ? 'فاصله تا ' + right.slice(0, 7) : 'فاصله تا ' + left.slice(0, 7), SKY, '#e3fafc', 13);
      return { lc: lc, mc: mc, rc: rc, ring: ring, f1: f1 };
    }
    var r1 = row(190, '۴٬۹۰۰٬۰۰۰٬۰۰۰', '۴٬۹۷۵٬۰۰۰٬۰۰۰', '۵٬۰۰۰٬۰۰۰٬۰۰۰', 'R', '#fff9db');
    var r2 = row(330, '۷٬۳۸۰٬۰۰۰٬۰۰۰', '۷٬۳۸۴٬۰۰۰٬۰۰۰', '۷٬۳۹۰٬۰۰۰٬۰۰۰', 'L', '#fff9db');
    var tip = pc(L, L, 'قاعدهٔ تقریب: فاصله‌ها را حساب کن؛ کوچک‌ترین را انتخاب کن', TEAL, '#ebfbee', 17);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      chipAt(r1.lc, 150, 190, p(0, 'ردیف اول', .6)); chipAt(r1.mc, 380, 190, cl(p(0, 'ردیف اول', .6) * 1.5 - .4)); chipAt(r1.rc, 620, 190, cl(p(0, 'ردیف اول', .6) * 2 - .8));
      pcoT(r1.f1, 380, 240, cl(p(1, 'فاصله تا سمت راست', .7) * 1.4 - .4));
      at(r1.ring, 620, 190, 0); r1.ring.setAttribute('width', 210); r1.ring.setAttribute('height', 60); r1.ring.setAttribute('x', -105); r1.ring.setAttribute('y', -30); op(r1.ring, cl(p(1, 'بیست‌وپنج از هفتاد‌وپنج کوچک‌تره', .8) * 1.5 - .5));
      chipAt(r2.lc, 150, 330, p(2, 'ردیف دوم', .6)); chipAt(r2.mc, 380, 330, cl(p(2, 'ردیف دوم', .6) * 1.5 - .4)); chipAt(r2.rc, 620, 330, cl(p(2, 'ردیف دوم', .6) * 2 - .8));
      pcoT(r2.f1, 380, 380, cl(p(2, 'فاصله تا راست', .7) * 1.4 - .4));
      at(r2.ring, 150, 330, 0); r2.ring.setAttribute('width', 210); r2.ring.setAttribute('height', 60); r2.ring.setAttribute('x', -105); r2.ring.setAttribute('y', -30); op(r2.ring, cl(p(2, 'چهار کوچک‌تره', .8) * 1.5 - .5));
      pcoT(tip, 380, 450, cl(p(2, 'این همون ایدهٔ تقریبه', .8)));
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
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['فعالیت ۱ ص۲۱: محورها', 0, 0]], gap: 300, cs: 19, until: 0 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    var ax1 = axis(L, 90, 700, 175, 8, ['۶۰۰م', '۷۰۰م', '', '', '', '', '', '']);
    var ax2 = axis(L, 90, 700, 300, 8, ['۱ میلیارد', '۲ میلیارد', '', '', '', '', '', '']);
    var ax3 = axis(L, 90, 700, 425, 8, ['۱۰ میلیارد', '۲۰ میلیارد', '', '', '', '', '', '']);
    function tickLbl(ax, idx, s) { ax.tl[idx].e.textContent = s; }
    tickLbl(ax1, 1, '۷۰۰م'); tickLbl(ax1, 5, '۱٬۱۰۰م'); tickLbl(ax1, 6, '۱٬۲۰۰م'); tickLbl(ax1, 7, '۱٬۳۰۰م');
    tickLbl(ax2, 5, '۶ میلیارد'); tickLbl(ax2, 6, '۷ میلیارد'); tickLbl(ax2, 7, '۸ میلیارد');
    tickLbl(ax3, 6, '۷۰ میلیارد'); tickLbl(ax3, 7, '۸۰ میلیارد');
    var c1 = ch(L, L, '۱٬۲۵۰٬۰۰۰٬۰۰۰ بین ۱٬۲۰۰ و ۱٬۳۰۰', { size: 16, bg: '#fff9db', fill: '#87510d', stroke: 'none' });
    var c2 = ch(L, L, '۳٬۲۹۴٬۶۷۰٬۰۰۰ بین تیک ۳ و ۴', { size: 16, bg: '#fff9db', fill: '#87510d', stroke: 'none' });
    var c3 = ch(L, L, '۴۳٬۹۷۵٬۰۰۰٬۰۰۰ بین ۴۰ و ۵۰ میلیارد', { size: 16, bg: '#fff9db', fill: '#87510d', stroke: 'none' });
    var f1 = ch(L, L, 'فلش ≈ ۹۵۰٬۰۰۰٬۰۰۰', { size: 17, bg: '#d3f9d8', fill: '#2b8a3e', stroke: 'none' });
    var f2 = ch(L, L, 'فلش ≈ ۵٬۰۰۰٬۰۰۰٬۰۰۰', { size: 17, bg: '#d3f9d8', fill: '#2b8a3e', stroke: 'none' });
    var f3 = ch(L, L, 'فلش ≈ ۷۰٬۰۰۰٬۰۰۰٬۰۰۰', { size: 17, bg: '#d3f9d8', fill: '#2b8a3e', stroke: 'none' });
    var gv = S(g(L), 'path', { d: 'M0 -12 L0 8 M-6 1 L0 10 L6 1', fill: 'none', stroke: GRN, 'stroke-width': 5, 'stroke-linecap': 'round' }); op(gv, 0);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      ax1.show(p(1, 'محور اول', .6)); ax2.show(p(3, 'محور دوم', .5)); ax3.show(p(4, 'محور سوم', .5));
      chipAt(c1, 380, 135, cl(p(1, 'کادر زرد', .7) * 1.3 - .3));
      chipAt(c2, 380, 260, cl(p(3, 'کادر زرد', .7) * 2 - .5));
      chipAt(c3, 380, 385, cl(p(4, 'کادر زرد', .7) * 2.5 - .8));
      chipAt(f1, 760, 175, cl(p(2, 'فلش سبز محور اول', .7) * 1.5 - .5));
      chipAt(f2, 760, 300, cl(p(3, 'فلش سبز روی تیک پنجم', .7) * 2 - .3));
      chipAt(f3, 760, 425, cl(p(4, 'فلش سبز هم نزدیک تیک هفتمه', .7) * 2.5 - .6));
      var ga = cl(p(4, 'نکتهٔ این فعالیت', .7) * 2 - 1.8); at(gv, 500, 175); op(gv, ga);
      pcoT(tick(L, .9), 380, 500, cl(p(4, 'اول مقیاس تیک‌ها', .8)));
      thk(x, shw, 660, 230); bAt(bs, 660, 230, t, x, 0, W(0, 'مشخص کنید'));
    };
  };

  /* ───────── s10: ص۲۱ فعالیت ۲ — مقایسهٔ دو عدد ───────── */
  A.cmp21 = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['فعالیت ۲ ص۲۱: مقایسه', 0, 0]], gap: 280, cs: 19, until: 0 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    var n1 = ch(L, L, '۹۹۹٬۷۸۵٬۰۰۰ — ۹ رقم', { size: 23, bg: '#fff9db', fill: '#87510d', stroke: 'none' });
    var n1x = pc(L, L, 'گروه‌ها: ۹۹۹ | ۷۸۵ | ۰۰۰', SKY, '#e3fafc', 15);
    var n2 = ch(L, L, '۱٬۰۰۰٬۷۵۳٬۰۰۰ — ۱۰ رقم', { size: 23, bg: '#d3f9d8', fill: '#2b8a3e', stroke: 'none' });
    var n2x = pc(L, L, 'گروه‌ها: ۱ | ۰۰۰ | ۷۵۳ | ۰۰۰', GRN, '#ebfbee', 15);
    var res = ch(L, L, '۹۹۹٬۷۸۵٬۰۰۰ < ۱٬۰۰۰٬۷۵۳٬۰۰۰', { size: 26, bg: GOLD, fill: '#5c3d00', stroke: 'none' });
    var law = pc(L, L, 'هر عدد ده‌رقمی از هر نه‌رقمی بزرگ‌تر است', TEAL, '#ebfbee', 17);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      chipAt(n1, 250, 170, p(1, 'گام اول، تعداد رقم‌ها', .6)); pcoT(n1x, 250, 218, cl(p(1, 'گام اول، تعداد رقم‌ها', .7) * 1.4 - .4));
      chipAt(n2, 540, 170, cl(p(1, 'گام اول، تعداد رقم‌ها', .6) * 2 - .7)); pcoT(n2x, 540, 218, cl(p(1, 'گام اول، تعداد رقم‌ها', .7) * 2 - 1));
      chipAt(res, 380, 290, cl(p(1, 'کوچک‌تر از', .7) * 1.3 - .3));
      pcoT(law, 380, 350, cl(p(1, 'چون خانۀ میلیارد داره', .8) * 1.4 - .4));
      pcoT(txtE(L, '۹۹۹٬۷۸۵٬۰۰۰ فقط یک میلیون و دویست‌وهشتاد‌وپنج هزار مونده به یک میلیارد', PNK, 15), 380, 420, cl(p(2, 'یه نگاه قشنگ دیگه', .7) * 1.4 - .4));
      thk(x, shw, 660, 240); bAt(bs, 660, 240, t, x, 0, W(0, 'توضیح دهید'));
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
      pcoT(st, 380, 150, p(1, 'توضیح راه دانش‌آموز', .6));
      chipAt(dv, 380, 215, cl(p(1, 'توضیح راه دانش‌آموز', .7) * 1.3 - .3)); pcoT(dvx, 380, 262, cl(p(1, 'پولی که هنوز لازمه', .7) * 1.5 - .5));
      pcoT(q2, 380, 325, cl(p(2, 'حالا سؤال ادامهٔ کتاب', .7)));
      chipAt(a2, 380, 385, cl(p(2, 'پس دیگر لازمه', .7) * 1.3 - .3));
      pcoT(way, 380, 445, cl(p(2, 'اگه خیّران مقدار دیگه‌ای', .8) * 1.4 - .4));
      thk(x, shw, 660, 240); bAt(bs, 660, 240, t, x, 0, W(0, 'نیاز است'));
    };
  };

  /* ───────── s12: فعالیت ۲ ص۲۲ — فروش روزانهٔ خودرو ───────── */
  A.cars = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['فعالیت ۲ ص۲۲: فروش خودرو', 0, 0]], gap: 280, cs: 19, until: 0 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    var st = pc(L, L, 'قیمت هر خودرو: ۲۹۵٬۰۰۰٬۰۰۰ ریال؛ روزانه ۶۰ دستگاه', INK, '#f8f9fa', 15);
    var s1 = ch(L, L, '۲۹۵ × ۶ = ۱٬۷۷۰', { size: 21, bg: '#e7f5ff', fill: '#1864ab', stroke: 'none' });
    var s2 = ch(L, L, '۲۹۵ × ۶۰ = ۱۷٬۷۰۰', { size: 21, bg: '#e7f5ff', fill: '#1864ab', stroke: 'none' });
    var s3 = ch(L, L, '۷ تا صفر می‌چسبد → ۱۷٬۷۰۰٬۰۰۰٬۰۰۰ ریال', { size: 22, bg: GOLD, fill: '#5c3d00', stroke: 'none' });
    var chk = pc(L, L, 'چکِ تقریبی: ۶۰ × ~۳۰۰ میلیون ≈ ۱۸ میلیارد', TEAL, '#ebfbee', 15);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      pcoT(st, 380, 150, p(1, 'فروش روزانه', .6));
      chipAt(s1, 250, 220, p(1, 'راز ضرب‌های صفردار', .6)); chipAt(s2, 250, 280, cl(p(2, 'حالا ضربدر شیشده', .7) * 2 - .7));
      chipAt(s3, 550, 250, cl(p(2, 'صفرهای خود عددها', .7) * 1.3 - .3));
      pcoT(txtE(L, 'هفده میلیارد و هفتصد میلیون ریال در روز!', '#8a0d0d', 17), 380, 340, cl(p(2, 'هفت تا صفر', .8) * 1.4 - .4));
      pcoT(chk, 380, 410, cl(p(3, 'چک تقریبی', .7)));
      pcoT(tick(L, .9), 380, 460, cl(p(3, 'حسابمون سالمه', .8) * 1.4 - .4));
      thk(x, shw, 660, 240); bAt(bs, 660, 240, t, x, 0, W(0, 'می‌شود'));
    };
  };

  /* ───────── s13: تمرین ۱ ص۲۲ — برج کاغذ ───────── */
  A.paper = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['تمرین ۱ ص۲۲: برج کاغذ', 0, 0]], gap: 300, cs: 19, until: 0 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    var p1 = ch(L, L, '۵۰۰ برگ = ۵ سانتی‌متر → ۱۰۰ برگ ≈ ۱ سانتی‌متر', { size: 20, bg: '#e7f5ff', fill: '#1864ab', stroke: 'none' });
    var p2 = ch(L, L, '۱٬۰۰۰٬۰۰۰٬۰۰۰ ÷ ۱۰۰ = ۱۰٬۰۰۰٬۰۰۰ دستهٔ صدتایی', { size: 19, bg: '#fff9db', fill: '#87510d', stroke: 'none' });
    var p3 = ch(L, L, '۱۰٬۰۰۰٬۰۰۰ سانتی‌متر = ۱۰۰٬۰۰۰ متر', { size: 19, bg: '#fff9db', fill: '#87510d', stroke: 'none' });
    var p4 = ch(L, L, '۱۰۰٬۰۰۰ متر = ۱۰۰ کیلومتر!', { size: 24, bg: GOLD, fill: '#5c3d00', stroke: 'none' });
    var cmp = pc(L, L, 'حدوداً نصفِ راهِ تهران تا اصفهان', PNK, '#fff0f6', 16);
    var stack = g(L); for (var i = 0; i < 14; i++) K.rr(stack, -40, -i * 9, 80, 8, 2, '#ffec99', '#e67700', 1.5); op(stack, 0);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      pop(stack, 130, 190, p(1, 'قدم اول', .6));
      chipAt(p1, 470, 165, p(1, 'قدم اول', .6));
      chipAt(p2, 470, 225, cl(p(2, 'قدم دوم', .7) * 1.3 - .3));
      chipAt(p3, 470, 285, cl(p(3, 'قدم سوم', .7) * 1.3 - .3));
      chipAt(p4, 380, 350, cl(p(3, 'می‌شه صد کیلومتر', .8) * 1.3 - .3));
      pcoT(cmp, 380, 410, cl(p(3, 'نصفِ فاصلهٔ تهران', .7) * 1.4 - .4));
      thk(x, shw, 660, 240); bAt(bs, 660, 240, t, x, 0, W(0, 'چند سانتی‌متر'));
    };
  };

  /* ───────── s14: تمرین ۲ ص۲۲ — سه کارت عددنویسی ───────── */
  A.cards = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['تمرین ۲ ص۲۲: کارت‌ها', 0, 0]], gap: 280, cs: 19, until: 0 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    var tgt = ch(L, L, 'دویست و هفتاد میلیون و هفده هزار = ۲۷۰٬۰۱۷٬۰۰۰', { size: 20, bg: '#e7f5ff', fill: '#1864ab', stroke: 'none' });
    var c1 = K.card(L, L, 160, 240, { fill: '#fff', stroke: RED }); T(c1, 0, -20, 'کارت ۱', { size: 16, w: 900, fill: RED, raw: true }); T(c1, 0, 16, '۲۷۰۱۷۰۰۰', { size: 24, ltr: true, w: 900, fill: INK, raw: true });
    var c2 = K.card(L, L, 380, 240, { fill: '#fff', stroke: GRN }); T(c2, 0, -20, 'کارت ۲', { size: 16, w: 900, fill: GRN, raw: true }); T(c2, 0, 16, '۲۷۰۰۱۷۰۰۰', { size: 24, ltr: true, w: 900, fill: INK, raw: true });
    var c3 = K.card(L, L, 600, 240, { fill: '#fff', stroke: RED }); T(c3, 0, -20, 'کارت ۳', { size: 16, w: 900, fill: RED, raw: true }); T(c3, 0, 16, '۲۷۰۱۷۰۰۰۰', { size: 24, ltr: true, w: 900, fill: INK, raw: true });
    var e1 = pc(L, L, '۸ رقم! می‌شود ۲۷٬۰۱۷٬۰۰۰ — عدد را کوچک کرده', RED, '#fff5f5', 14);
    var e3 = pc(L, L, 'می‌شود ۲۷۰٬۱۷۰٬۰۰۰ — یک صفر اضافه در هزارها', ORA, '#fff4e6', 14);
    var ok = ch(L, L, 'کارت ۲ درست است', { size: 22, bg: '#d3f9d8', fill: '#2b8a3e', stroke: 'none' });
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      chipAt(tgt, 380, 150, p(1, 'عدد کتابی', .6));
      pop(c1, 160, 240, p(2, 'کارت اول', .6)); pop(c2, 380, 240, cl(p(3, 'کارت دوم', .6) * 2 - .6)); pop(c3, 600, 240, cl(p(2, 'کارت سوم', .6) * 3 - 1.2));
      pcoT(e1, 160, 315, cl(p(2, 'هشت رقمه', .7) * 1.4 - .4));
      pcoT(e3, 600, 315, cl(p(2, 'کارت سوم', .7) * 1.4 - .4));
      chipAt(ok, 380, 380, cl(p(3, 'این کارت درسته', .8) * 1.3 - .3));
      pcoT(txtE(L, 'گروه‌گروه سه‌سه‌تا بخوانید؛ یک صفر جابه‌جا = صد برابر تفاوت', TEAL, 15), 380, 440, cl(p(3, 'درسِ این تمرین', .8) * 1.3 - .3));
      thk(x, shw, 660, 240); bAt(bs, 660, 240, t, x, 0, W(0, 'درست است'));
    };
  };

  /* ───────── s15: تمرین ۳ ص۲۲ — نابرابری ───────── */
  A.ineq = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['تمرین ۳ ص۲۲: نابرابری', 0, 0]], gap: 280, cs: 19, until: 0 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    var ex = ch(L, L, '؟ + ۹۰۰٬۰۰۰٬۰۰۰ < ۱٬۰۰۰٬۰۰۰٬۰۰۰', { size: 25, bg: '#fff9db', fill: '#87510d', stroke: 'none' });
    var b1 = pc(L, L, '۹۰۰ + ۱۰۰ = ۱٬۰۰۰ میلیون: برابر می‌شود؛ پس باید کمتر از ۱۰۰ میلیون باشد', TEAL, '#ebfbee', 15);
    var e1 = ch(L, L, '۰ + ۹۰۰م = ۹۰۰م < ۱٬۰۰۰م', { size: 18, bg: '#d3f9d8', fill: '#2b8a3e', stroke: 'none' });
    var e2 = ch(L, L, '۱۰٬۰۰۰٬۰۰۰: می‌شود ۹۱۰٬۰۰۰٬۰۰۰', { size: 18, bg: '#d3f9d8', fill: '#2b8a3e', stroke: 'none' });
    var e3 = ch(L, L, '۵۰٬۰۰۰٬۰۰۰: می‌شود ۹۵۰٬۰۰۰٬۰۰۰', { size: 18, bg: '#d3f9d8', fill: '#2b8a3e', stroke: 'none' });
    var e4 = ch(L, L, '۹۹٬۹۹۹٬۹۹۹: می‌شود ۹۹۹٬۹۹۹٬۹۹۹ (بزرگ‌ترین)', { size: 18, bg: GOLD, fill: '#5c3d00', stroke: 'none' });
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      chipAt(ex, 380, 165, p(1, 'بیایید مرز رو پیدا کنیم', .6));
      pcoT(b1, 380, 225, cl(p(1, 'بیایید مرز رو پیدا کنیم', .7) * 1.3 - .3));
      chipAt(e1, 190, 300, p(2, 'چهار تا مثال', .55)); chipAt(e2, 560, 300, cl(p(2, 'چهار تا مثال', .55) * 2 - .6));
      chipAt(e3, 190, 360, cl(p(2, 'چهار تا مثال', .55) * 3 - 1.3)); chipAt(e4, 560, 360, cl(p(2, 'چهار تا مثال', .55) * 4 - 2));
      pcoT(txtE(L, 'جای خالی: هر عددی از ۰ تا ۹۹٬۹۹۹٬۹۹۹', PUR, 16), 380, 425, cl(p(2, 'بزرگ‌ترین ممکن', .8) * 1.3 - .3));
      thk(x, shw, 660, 240); bAt(bs, 660, 240, t, x, 0, W(0, 'مثال بزنید'));
    };
  };

  /* ───────── s16: تمرین ۴ ص۲۳ — جمعیت چهار کشور ───────── */
  A.t4 = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['تمرین ۴ ص۲۳: چهار کشور', 0, 0]], gap: 300, cs: 19, until: 0 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    var rows = [['ایران', '۷۸٬۴۲۰٬۰۰۰'], ['افغانستان', '۳۱٬۳۰۰٬۰۰۰'], ['پاکستان', '۱۸۰٬۲۳۰٬۰۰۰'], ['قزاقستان', '۱۷٬۶۱۰٬۰۰۰']];
    var nm = rows.map(function (q) { return pc(L, L, q[0] + ' ' + q[1], INK, '#f8f9fa', 15); });
    var g1 = ['۷۸م', '۳۱م', '۱۸۰م', '۱۸م'].map(function (v, i) { return ch(L, L, v, { size: 17, bg: '#e7f5ff', fill: '#1864ab', stroke: 'none' }); });
    var s1 = ch(L, L, 'الف) ۷۸ + ۳۱ + ۱۸۰ + ۱۸ = ۳۰۷ → ۳۰۷٬۰۰۰٬۰۰۰', { size: 20, bg: '#fff9db', fill: '#87510d', stroke: 'none' });
    var g2 = ['۷۸٬۴۰۰', '۳۱٬۳۰۰', '۱۸۰٬۲۰۰', '۱۷٬۶۰۰'].map(function (v) { return ch(L, L, v, { size: 16, bg: '#d3f9d8', fill: '#2b8a3e', stroke: 'none' }); });
    var s2 = ch(L, L, 'ب) ۳۰۷٬۵۰۰٬۰۰۰ (دقیق‌تر از الف)', { size: 20, bg: GOLD, fill: '#5c3d00', stroke: 'none' });
    var tip = pc(L, L, 'تقریبِ ریزتر، جابه‌جاییِ کمتر', TEAL, '#ebfbee', 16);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      nm.forEach(function (e, i) { chipAt(e, 150, 150 + i * 52, p(1, 'گام الف', .55, i * .15)); });
      g1.forEach(function (e, i) { chipAt(e, 390, 150 + i * 52, cl(p(1, 'گام الف', .55) * 4 - i * .35)); });
      chipAt(s1, 590, 210, cl(p(2, 'جمع الف', .7) * 1.3 - .3));
      g2.forEach(function (e, i) { chipAt(e, 390, 150 + i * 52, cl(p(3, 'گام ب، مثل نمونهٔ کتاب', .6) * 6 - i * .4 - 2.2)); });
      chipAt(s2, 590, 320, cl(p(3, 'گام ب', .7) * 1.6 - .6));
      pcoT(tip, 590, 375, cl(p(3, 'جواب ب دقیق‌تره', .8) * 1.3 - .3));
      thk(x, shw, 660, 230); bAt(bs, 660, 230, t, x, 0, W(0, 'پیدا کنید'));
    };
  };

  /* ───────── s17: ص۲۴ با ماشین‌حساب کار کن ───────── */
  A.calc = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['ص۲۴: ماشین‌حساب', 0, 0]], gap: 280, cs: 19, until: 0 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    var s1a = ch(L, L, '۱٬۵۰۰٬۰۰۰ × ۱۰۰ = ۱۵۰٬۰۰۰٬۰۰۰', { size: 17, bg: '#fff', fill: INK, stroke: '#ced4da' });
    var s1b = ch(L, L, '× ۱۰ = ۱۵٬۰۰۰٬۰۰۰؛ × ۳ = ۴٬۵۰۰٬۰۰۰', { size: 17, bg: '#fff', fill: INK, stroke: '#ced4da' });
    var s1 = ch(L, L, 'الف) ۱٬۵۰۰٬۰۰۰ × ۱۱۳ = ۱۶۹٬۵۰۰٬۰۰۰ تومان', { size: 20, bg: '#fff9db', fill: '#87510d', stroke: 'none' });
    var s2a = ch(L, L, '۵۰ × ۱٬۰۰۰٬۰۰۰ = ۵۰٬۰۰۰٬۰۰۰', { size: 17, bg: '#fff', fill: INK, stroke: '#ced4da' });
    var s2b = ch(L, L, '۵۰ × ۷۰۰٬۰۰۰ = ۳۵٬۰۰۰٬۰۰۰', { size: 17, bg: '#fff', fill: INK, stroke: '#ced4da' });
    var s2 = ch(L, L, 'ب) ۸۵٬۰۰۰٬۰۰۰ تومان = ۸۵۰٬۰۰۰٬۰۰۰ ریال', { size: 20, bg: '#fff9db', fill: '#87510d', stroke: 'none' });
    var tip = pc(L, L, 'هر تومان = ۱۰ ریال؛ صفرها را با ذهن چک کنید', TEAL, '#ebfbee', 16);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      chipAt(s1a, 220, 165, p(1, 'مسئلهٔ الف', .55)); chipAt(s1b, 220, 212, cl(p(1, 'مسئلهٔ الف', .55) * 2 - .7)); chipAt(s1, 220, 265, cl(p(1, 'مسئلهٔ الف', .6) * 2 - .9));
      chipAt(s2a, 550, 165, p(2, 'مسئلهٔ ب', .55)); chipAt(s2b, 550, 212, cl(p(2, 'مسئلهٔ ب', .55) * 2 - .7)); chipAt(s2, 550, 265, cl(p(2, 'مسئلهٔ ب', .6) * 2 - .9));
      pcoT(tip, 380, 330, cl(p(3, 'نکتهٔ ماشین‌حساب', .7)));
      pcoT(tick(L, .9), 380, 380, cl(p(3, 'سرعت می‌ده', .8) * 1.4 - .4));
      thk(x, shw, 660, 240); bAt(bs, 660, 240, t, x, 0, W(0, 'چقدر است'));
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
      pcoT(end, 380, 420, cl(p(2, 'پس یک میلیارد چقدر بزرگه', .8) * 1.3 - .3));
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
  return A;
});
