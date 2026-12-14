/*!
 * math-film/yadavari/anim.js — پویانمایی صحنه‌های فیلم «یادآوری عددنویسی و محاسبات عددی» (صص ۱۲–۱۷ ریاضی پنجم)
 * ابزارها: ../anim-kit.js → K.tools()
 * قاعده: هیچ چیز یکهو نه. مهره‌های صفحهٔ بازی دانه‌دانه روی جدول ارزش مکانی می‌نشینند و عدد ۱٬۳۲۰٬۰۱۱ رقم‌به‌رقم ساخته می‌شود؛
 * اسکناس‌های فاطمه گروه‌گروه ضرب و جمع می‌شوند تا ۳٬۴۵۰٬۰۰۰ ریال؛ قیمت‌ها جفت‌جفت با پول فاطمه مقایسه می‌شوند؛
 * رقم‌های جدول با ×۱۰ یک خانه به چپ می‌لغزند؛ رقم ۷ عدد ۷۳۰ با دو پرش صدبرابری به ده‌هزارگان می‌پرد؛
 * جدول نفت با چهار پرتابهٔ ×۱۰ و ÷۱۰ و ÷۱۰۰ و ÷۱۰۰۰ چهار جواب می‌سازد؛ کارت‌های ضرب جمع‌به‌جمع حاصل می‌گیرند؛
 * ترازوها عددها را مقایسه می‌کنند؛ هشتصد مهره به ده دسته و بعد بیست دسته تقسیم می‌شود؛ تقسیم‌های عمودی رقم‌به‌رقم پر می‌شوند؛
 * ستون‌های جمع و تفریق و ضرب کار در کلاس یکی‌یکی جواب می‌گیرند و صلیب‌های سه‌عددی سه حالت مجموع را نشان می‌دهند.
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
  /* جدول ارزش مکانی: ستون‌ها از چپ (بزرگ‌ترین) به راست (یک‌ها) — heads به همان ترتیب */
  function pvRow(L, x0, y, heads, cw, hh) {
    var c = g(L), H = [], F = [], D = [], w = heads.length * cw;
    heads.forEach(function (h, i) {
      var x = x0 + cw * i + cw / 2;
      var hd = lab(c, c, h, { size: 13, bg: '#ffe9c8', fill: '#7c4a03', stroke: 'none' }); hd.__x = x; hd.__y = y; pop(hd, x, y, 0); H.push(hd);
      var fr = K.rr(c, x0 + cw * i + 3, y + hh / 2 + 4, cw - 6, hh, 6, '#f1f3f5', '#adb5bd', 1.5); op(fr, 0); F.push(fr);
      var dg = T(c, x, y + hh + 30, '', { size: 25, ltr: true, w: 900, fill: INK }); D.push(dg);
    });
    return { g: c, H: H, F: F, D: D, cx: function (i) { return x0 + cw * i + cw / 2; }, y: y, hh: hh,
      show: function (a) { if (a <= 0) { op(c, 0); return; } op(c, 1); H.forEach(function (e, i) { pop(e, e.__x, e.__y, cl(a * 3 - i * .25)); }); F.forEach(function (fr, i) { op(fr, cl(a * 3 - .4 - i * .12)); }); },
      marble: function (i, k, n, a, col) { if (a <= 0) return; var x = this.cx(i), y0 = y + hh / 2 + 4 + hh - 9 - k * 15; var d = dot(c, col || PUR, x, y0, 6.5); op(d, cl(a * 2)); },
      digit: function (i, s, a, col) { var e = D[i]; if (a <= 0) { op(e, 0); return; } if (e.__s !== s) { e.__s = s; e.textContent = s; } e.setAttribute('fill', col || INK); op(e, cl(a * 2)); } };
  }

  /* ───────── s00: شروع فیلم ───────── */
  A.intro = function (sv, cx) {
    var W = Wm(cx), bd = K.board(sv);
    var rib = g(sv); K.rr(rib, -230, -44, 460, 88, 44, C.teal); T(rib, 0, 2, 'یادآوری عددنویسی و محاسبات', { size: 30, fill: '#fff', w: 900 });
    var chp = g(sv); K.rr(chp, -270, -22, 540, 44, 22, GOLD); T(chp, 0, 1, 'ریاضی پنجم · فصل ۱: عددنویسی و الگوها · صفحه‌های ۱۲ تا ۱۷', { size: 19, fill: '#5c3d00', w: 900 });
    var cards = [];
    [['جدول ارزش مکانی', '#a5d8ff'], ['عددهای میلیون', '#b2f2bb'], ['محاسبه‌های هوشمند', '#ffec99']].forEach(function (q, i) {
      var c = g(sv); K.rr(c, -105, -26, 210, 52, 14, q[1], '#e8590c', 2); T(c, 0, 2, q[0], { size: 17, w: 900, fill: INK, raw: true }); op(c, 0); cards.push(c);
    });
    var introTip = txtE(sv, 'ضرب در ده: همه‌چی یه خانه به چپ می‌لغزه', TEAL, 19);
    var note = K.card(sv, sv, 380, 120, { fill: '#fff', stroke: C.teal });
    T(note, 0, -24, 'اول خودت فکر کن', { size: 26, w: 900, raw: true }); T(note, 0, 26, 'جوابت را بنویس؛ بعد ادامه را بزن', { size: 18, w: 900, fill: INK, raw: true });
    return function (t, P, x) {
      var p = PPf(P, W); bd.set(x.clk);
      pop(rib, 380, 165, p(0, 0, .8));
      pop(chp, 380, 235, p(0, 0, .8, .1));
      cards.forEach(function (c, i) { pop(c, 160 + i * 220, 300, p(1, 'یادگاری', .7, i * .15)); });
      pcoT(introTip, 380, 385, p(2, 'محاسبه‌های بزرگ', .9));
      pop(note, 280, 460, p(2, 'دکمهٔ ادامه', .7));
    };
  };

  /* ───────── s01: فعالیت ۱ — بازی دو نفره با جدول ارزش مکانی ───────── */
  A.game = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['فعالیت ۱: بازی ارزش مکانی', 0, 0]], gap: 300, cs: 19, until: 0 }), L = Q.layer;
    var tb = pvRow(L, 121, 180, ['میلیون', 'صد‌هزار', 'ده‌هزار', 'هزار', 'صد', 'ده', 'یک'], 74, 52);
    var counts = [1, 3, 2, 0, 0, 1, 1], dots = [];
    counts.forEach(function (n, i) { for (var j = 0; j < n; j++) dots.push({e: dot(L, PUR, tb.cx(i), 245 - j * 15, 6), i: i, j: j}); });
    var result = ch(L, L, '۱٬۳۲۰٬۰۱۱', { size: 38, bg: '#fff9db', fill: '#e67700', stroke: 'none' });
    var note = pc(L, L, '۸ مهره: ۱ + ۳ + ۲ + ۱ + ۱', GRN, '#ebfbee', 18);
    return function (t, P, x) {
      var p = PPf(P, W); Q.draw(t, P, x);
      tb.show(p(1, 0, .7));
      dots.forEach(function (d) { op(d.e, cl(p(1, 'در نمونهٔ کتاب', 1, d.i * .06 + d.j * .03) * 2)); });
      tb.D.forEach(function (_, i) { tb.digit(i, '۱۳۲۰۰۱۱'.charAt(i), p(2, 0, .6, i * .04)); });
      chipAt(result, 380, 355, p(2, 'عدد می‌شه', .7));
      pcoT(note, 380, 425, p(1, 'تعداد مهره‌ها', .7));
    };
  };

  /* ───────── s02: فعالیت ۲ — پول‌های فاطمه ───────── */
  A.money = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['فعالیت ۲ ص۱۲: پول فاطمه', 0, 0]], gap: 280, cs: 19, until: 0 }), L = Q.layer;
    var groups = [
      {n: 3, title: '۳ × ۱٬۰۰۰٬۰۰۰', total: '۳٬۰۰۰٬۰۰۰', bg: '#d0ebff', col: BLUE},
      {n: 4, title: '۴ × ۱۰۰٬۰۰۰', total: '۴۰۰٬۰۰۰', bg: '#ffe8cc', col: ORA},
      {n: 2, title: '۲ × ۲۰٬۰۰۰', total: '۴۰٬۰۰۰', bg: '#e5dbff', col: PUR},
      {n: 1, title: '۱ × ۱۰٬۰۰۰', total: '۱۰٬۰۰۰', bg: '#d3f9d8', col: GRN}
    ];
    groups.forEach(function(q) {
      q.notes = [];
      for (var i = 0; i < q.n; i++) { var n = g(L); K.rr(n, -18, -12, 36, 24, 4, q.bg, q.col, 2); T(n, 0, 0, '●', {size: 12, fill: q.col}); op(n, 0); q.notes.push(n); }
      q.head = ch(L, L, q.title, {size: 15, bg: q.bg, fill: q.col, stroke: 'none', ltr: true});
      q.result = ch(L, L, q.total, {size: 18, bg: '#fff9db', fill: '#87510d', stroke: 'none'});
    });
    var sum = ch(L, L, '۳٬۰۰۰٬۰۰۰ + ۴۰۰٬۰۰۰ + ۴۰٬۰۰۰ + ۱۰٬۰۰۰ = ۳٬۴۵۰٬۰۰۰ ریال', {size: 20, bg: '#fff9db', fill: '#87510d', stroke: 'none'});
    var convert = ch(L, L, '۳٬۴۵۰٬۰۰۰ ÷ ۱۰ = ۳۴۵٬۰۰۰', {size: 20, bg: '#d3f9d8', fill: '#2b8a3e', stroke: 'none', ltr: true});
    var unit = pc(L, L, 'تبدیل ریال به تومان: تقسیم بر ۱۰', GRN, '#ebfbee', 15);
    return function(t, P, x) {
      var p = PPf(P, W); Q.draw(t, P, x);
      var a = [p(1, 'سه اسکناس یک میلیون', .7), p(1, 'چهار اسکناس صد هزار', .7), p(2, 'دو اسکناس بیست هزار', .7), p(2, 'یک اسکناس ده هزار', .7)];
      groups.forEach(function(q, i) {
        var X = 110 + i * 178; chipAt(q.head, X, 190, a[i]);
        q.notes.forEach(function(n, j) { pop(n, X + (j - (q.n - 1) / 2) * 37, 240, cl(a[i] * 3 - j * .45)); });
        chipAt(q.result, X, 290, cl(a[i] * 1.5 - .4));
      });
      chipAt(sum, 380, 380, p(2, 'سه میلیون به‌علاوه', .7));
      chipAt(convert, 380, 440, p(3, 'سیصد و چهل و پنج هزار تومان', .7));
      pcoT(unit, 380, 485, p(3, 'هر تومان ده ریال', .7));
    };
  };

  /* ───────── s03: فعالیت ۱ ص۱۳ — سؤال‌های خرید فاطمه ───────── */
  A.shop = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['ص۱۳: خرید فاطمه', 0, 0]], gap: 280, cs: 19, until: 0 }), L = Q.layer;
    var prices = [['کوله ۶۰۰٬۰۰۰', '#fff3bf'], ['پالتو ۲٬۷۰۰٬۰۰۰', '#d3f9d8'], ['کفش ۲٬۰۰۰٬۰۰۰', '#ffdeeb'], ['کتاب ۳۰٬۰۰۰', '#d0ebff']];
    var pl = prices.map(function(q) { return pc(L, L, q[0] + ' ریال', INK, q[1], 14); });
    var funds = pc(L, L, 'پول فاطمه: ۳٬۴۵۰٬۰۰۰ ریال', BLUE, '#e7f5ff', 17);
    var sum = ch(L, L, '۶۰۰٬۰۰۰ + ۲٬۷۰۰٬۰۰۰ = ۳٬۳۰۰٬۰۰۰ ریال', {size: 21, bg: '#fff9db', fill: '#87510d', stroke: 'none'});
    var yes = pc(L, L, 'بله؛ ۱۵۰٬۰۰۰ ریال باقی می‌ماند', GRN, '#ebfbee', 17);
    var remain = ch(L, L, '۳٬۴۵۰٬۰۰۰ − ۲٬۰۰۰٬۰۰۰ = ۱٬۴۵۰٬۰۰۰ ریال', {size: 21, bg: '#e7f5ff', fill: '#1864ab', stroke: 'none'});
    var items = ch(L, L, '۶۰۰٬۰۰۰ + ۳۰٬۰۰۰ = ۶۳۰٬۰۰۰ ریال', {size: 19, bg: '#d3f9d8', fill: '#2b8a3e', stroke: 'none'});
    var left = pc(L, L, 'کوله + کتاب؛ باقی‌مانده: ۸۲۰٬۰۰۰ ریال', GRN, '#ebfbee', 16);
    var coat = pc(L, L, 'پالتو گران‌تر از باقی‌ماندهٔ پس از کفش است', RED, '#fff0f6', 15);
    return function(t, P, x) {
      var p = PPf(P, W); Q.draw(t, P, x);
      pl.forEach(function(e,i) { chipAt(e, 155 + i * 150, 150, p(1, 0, .8, i * .06)); });
      pcoT(funds, 380, 200, p(1, 'پول فاطمه', .7));
      chipAt(sum, 380, 250, p(1, 'سه میلیون و سیصد هزار', .7));
      pcoT(yes, 380, 295, p(1, 'صد و پنجاه هزار', .7));
      chipAt(remain, 380, 350, p(2, 'یک میلیون و چهارصد و پنجاه هزار', .7));
      chipAt(items, 380, 400, p(3, 'ششصد و سی هزار', .7));
      pcoT(left, 380, 450, p(3, 'هشتصد و بیست هزار', .7));
      pcoT(coat, 380, 492, p(3, 'پالتو به تنهایی', .7));
    };
  };

  /* ───────── s04: فعالیت ۳ ص۱۳ — جدول ارزش مکانی و ×۱۰ ───────── */
  A.table10 = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['فعالیت ۳: ضرب در ۱۰', 0, 0]], gap: 280, cs: 19, until: 0 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    var t1 = pvRow(L, 165, 175, ['صد', 'ده', 'یک'], 90, 46), t2 = pvRow(L, 455, 175, ['صد', 'ده', 'یک'], 90, 46);
    var ar = ln(L, ORA, 5), arH = S(L, 'path', { d: 'M-9 -7 L0 0 L-9 7', fill: 'none', stroke: ORA, 'stroke-width': 5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
    var mul = pc(L, L, '× ۱۰', ORA, '#fff4e6', 18);
    var law = pc(L, L, 'ضرب در ده: ارزش هر رقم ۱۰ برابر و یه خانه به چپ', GRN, '#ebfbee', 16);
    var inv = pc(L, L, 'تقسیم بر ده: یه خانه به راست و یک‌دهم', BLUE, '#e7f5ff', 16);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      t1.show(p(1, 'تو جدول عدد بیست‌وپنج', .7));
      t1.digit(1, '۲', p(1, 'رقم دو تو خانۀ ده‌ها', .6), BLUE); t1.digit(2, '۵', p(1, 'رقم پنج تو خانۀ یک‌ها', .6, .1), GRN);
      var sa = p(2, 'نتیجه می‌شه دویست‌وپنجاه', .5);
      t2.show(sa);
      t2.digit(0, '۲', cl(sa * 2 - .4), BLUE); t2.digit(1, '۵', cl(sa * 2 - .7), GRN); t2.digit(2, '۰', cl(sa * 2 - 1), '#868e96');
      lnSet(ar, sa, 345, 222, 448, 222); at(arH, lerp(345, 448, eio(cl(sa))), 222, sa > 0 ? 1 : 0); op(arH, cl(sa));
      pcoT(mul, 396, 195, cl(sa * 2 - .3));
      pcoT(law, 380, 395, cl(p(2, 'قانون طلاییه', .7) * 1.2 - .1));
      pcoT(inv, 380, 445, cl(p(3, 'برعکسش هم درسته', .7)));
      thk(x, shw, 660, 250); bAt(bs, 660, 250, t, x, 0, W(0, 'تغییر می‌کنه'));
    };
  };

  /* ───────── s05: فعالیت ۴ و ۵ ص۱۳ — رقم ۷ و جاهای خالی ───────── */
  A.rank = function (sv, cx) {
    var W = Wm(cx), bd = K.board(sv), L = g(sv);
    var thk = think(sv, L), bs = K.burst(L, 16);
    var t1 = pvRow(L, 265, 170, ['صد', 'ده', 'یک'], 90, 46);
    var t2 = pvRow(L, 165, 265, ['ده‌هزار', 'هزار', 'صد', 'ده', 'یک'], 90, 46);
    var jump = pc(L, L, '× ۱۰۰ = ده برابر، دوباره ده برابر', ORA, '#fff4e6', 16);
    var b1 = ch(L, L, '۷ در مرتبۀ صد‌ها', { size: 20, bg: '#fff9db', fill: '#87510d', stroke: 'none' });
    var e1 = ch(L, L, '۷۳۰ × ۱۰۰ = ۷۳٬۰۰۰', { size: 22, bg: '#fff3bf', fill: '#8a0d0d', stroke: 'none' });
    var b2 = ch(L, L, '۷ در مرتبۀ ده‌هزارها', { size: 20, bg: '#fff9db', fill: '#87510d', stroke: 'none' });
    var f1 = ch(L, L, '۱۰۰ تا ۱۰۰تایی = ۱۰٬۰۰۰', { size: 19, bg: '#d3f9d8', fill: '#2b8a3e', stroke: 'none' });
    var f2 = ch(L, L, '۱۰۰ تا ۱۰٬۰۰۰تایی = ۱٬۰۰۰٬۰۰۰', { size: 19, bg: '#d3f9d8', fill: '#2b8a3e', stroke: 'none' });
    return function (t, P, x) {
      var p = PPf(P, W); bd.set(x.clk);
      t1.show(p(1, 'عدد ۷۳۰ رو تو جدول', .7));
      t1.digit(0, '۷', p(1, 'هفت صد‌تا', .6), PUR); t1.digit(1, '۳', cl(p(1, 'هفت صد‌تا', .6) * 2 - .5), BLUE); t1.digit(2, '۰', cl(p(1, 'هفت صد‌تا', .6) * 2 - .9), '#868e96');
      pcoT(b1, 560, 195, cl(p(1, 'مرتبۀ صد‌هاست', .7) * 1.4 - .4));
      var sa = p(2, 'حالا صد برابر می‌کنیم', .5);
      t2.show(sa);
      t2.digit(0, '۷', cl(sa * 2 - .4), PUR); t2.digit(1, '۳', cl(sa * 2 - .7), BLUE); t2.digit(2, '۰', cl(sa * 2 - 1), '#868e96'); t2.digit(3, '۰', cl(sa * 2 - 1.2), '#868e96'); t2.digit(4, '۰', cl(sa * 2 - 1.4), '#868e96');
      pcoT(jump, 380, 235, cl(sa * 1.6 - .3));
      pcoT(e1, 380, 355, cl(p(2, 'هفتاد و سه هزار', .7)));
      pcoT(b2, 560, 300, cl(p(2, 'خانۀ ده‌هزارهاست', .7) * 1.4 - .4));
      chipAt(f1, 240, 430, p(3, 'فعالیت پنج', .6)); chipAt(f2, 540, 430, cl(p(3, 'صد تا صد‌تایی', .7) * 3 - 1.2));
      thk(x, 1, 660, 180); bAt(bs, 660, 180, t, x, 0, W(0, 'پیدا می‌کنه'));
    };
  };

  /* ص۱۳ کار در کلاس ۱: فاصله‌های برابر روی دو محور */
  A.axes13 = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['محورهای عددی ص۱۳', 0, 0]], cs: 19, until: 0 }), L = Q.layer;
    var lines = [], marks = [], values = [], thinkMark = think(sv, L);
    [200, 365].forEach(function (y, row) {
      var x0 = 65, step = row ? 44 : 106, n = row ? 14 : 7;
      var axis = ln(L, row ? PUR : BLUE, 3);
      lines.push([axis, x0, y, x0 + step * (n - 1), y]);
      for (var i = 0; i < n; i++) {
        var x = x0 + i * step, mark = ln(L, row ? PUR : BLUE, 2);
        marks.push([mark, x, y - 8, x, y + 8]);
      }
    });
    function value(text, x, y, word, given) {
      values.push({el: ch(L, L, text, {size: 16, bg: given ? '#e7f5ff' : '#fff3bf', fill: INK, stroke:'none'}), x:x, y:y, word:word, given:given});
    }
    value('۰',65,235,'',true); value('۱۰٬۰۰۰',171,235,'',true); value('۴۰٬۰۰۰',489,235,'',true);
    value('۲۰٬۰۰۰',277,235,'بیست هزار است',false); value('۵۰٬۰۰۰',595,235,'پنجاه هزار',false);
    value('۰',65,400,'',true); value('۲۰۰٬۰۰۰',153,400,'',true);
    value('۶۰۰٬۰۰۰',329,400,'ششصد هزار',false); value('۱٬۰۰۰٬۰۰۰',505,400,'یک میلیون،',false); value('۱٬۳۰۰٬۰۰۰',637,400,'یک میلیون و سیصد هزار',false);
    var label1 = pc(L,L,'هر فاصله: ۱۰٬۰۰۰',BLUE,'#e7f5ff',16), label2 = pc(L,L,'هر فاصله: ۱۰۰٬۰۰۰',PUR,'#f3f0ff',16);
    return function(t,P,x) {
      var p=PPf(P,W), show=Q.draw(t,P,x);
      lines.forEach(function(l){lnSet(l[0],show,l[1],l[2],l[3],l[4]);});
      marks.forEach(function(l){lnSet(l[0],show,l[1],l[2],l[3],l[4]);});
      values.forEach(function(v){ chipAt(v.el,v.x,v.y,v.given ? show : p(1,v.word,.5)); });
      pcoT(label1,380,145,p(1,'هر فاصله ده هزار است',.5));
      pcoT(label2,380,310,p(1,'هر فاصله صد هزار است',.5));
      thinkMark(x,show,680,280);
    };
  };

  /* ───────── s06: ص۱۴ فعالیت ۲ — جدول‌های ارزش مکانی ───────── */
  A.oil = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['فعالیت ۲ ص۱۴: جدول ارزش مکانی', 0, 0]], gap: 280, cs: 19, until: 0 }), L = Q.layer;
    var left = ['۵۴٬۰۰۰ ÷ ۱۰ = ۵٬۴۰۰', '۵۴٬۰۰۰ ÷ ۱۰۰ = ۵۴۰', '۵۴٬۰۰۰ ÷ ۱۰۰۰ = ۵۴'].map(function (v) { return ch(L, L, v, {size: 20, bg: '#e7f5ff', fill: '#1864ab', stroke: 'none'}); });
    var right = ['۲۷۰ × ۱۰ = ۲٬۷۰۰', '۲۷۰ × ۱۰۰ = ۲۷٬۰۰۰', '۲۷۰ × ۱۰۰۰ = ۲۷۰٬۰۰۰'].map(function (v) { return ch(L, L, v, {size: 20, bg: '#d3f9d8', fill: '#2b8a3e', stroke: 'none'}); });
    var warning = pc(L, L, 'حذف صفر پایانی، بدون تقسیم، مقدار عدد را تغییر می‌دهد', RED, '#fff0f6', 16);
    return function (t, P, x) {
      var p = PPf(P, W); Q.draw(t, P, x);
      ['تقسیم بر ده', 'تقسیم بر صد', 'تقسیم بر هزار'].forEach(function (k, i) { chipAt(left[i], 380, 145 + i * 55, p(1, k, .65)); });
      ['ضربدر ده', 'ضربدر صد', 'ضربدر هزار'].forEach(function (k, i) { chipAt(right[i], 380, 325 + i * 55, p(2, k, .65)); });
      pcoT(warning, 380, 500, p(2, 'دقت کن', .7));
    };
  };

  /* ───────── s07: ص۱۴ فعالیت ۲ — عددسازی با میلیون‌ها ───────── */
  A.compose = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['ص۱۴ فعالیت ۳: دسته‌های عددی', 0, 0]], gap: 300, cs: 19, until: 0 }), L = Q.layer;
    var a = ch(L, L, '۳۲۰٬۰۰۰٬۰۰۰ = ۳۲۰ × ۱٬۰۰۰٬۰۰۰', {size: 22, bg: '#fff9db', fill: '#87510d', stroke: 'none'});
    var b = ch(L, L, '۲٬۷۰۰٬۵۰۰ = ۲ × ۱٬۰۰۰٬۰۰۰ + ۷ × ۱۰۰٬۰۰۰ + ۵ × ۱۰۰', {size: 19, bg: '#e7f5ff', fill: '#1864ab', stroke: 'none'});
    var c1 = ch(L, L, '۱٬۰۰۰ × ۱٬۰۰۰ = ۱٬۰۰۰٬۰۰۰', {size: 20, bg: '#d3f9d8', fill: '#2b8a3e', stroke: 'none'});
    var c2 = ch(L, L, '۱۰۰ × ۱۰٬۰۰۰ = ۱٬۰۰۰٬۰۰۰', {size: 20, bg: '#d3f9d8', fill: '#2b8a3e', stroke: 'none'});
    var c3 = ch(L, L, '۱۰ × ۱۰۰٬۰۰۰ = ۱٬۰۰۰٬۰۰۰', {size: 20, bg: '#d3f9d8', fill: '#2b8a3e', stroke: 'none'});
    return function(t, P, x) {
      var p = PPf(P, W); Q.draw(t, P, x);
      chipAt(a, 380, 170, p(1, 'سیصد و بیست میلیون یعنی', .7));
      chipAt(b, 380, 235, p(1, 'دو تا یک میلیون', .7));
      chipAt(c1, 380, 320, p(2, 'هزار تا هزارتایی', .7));
      chipAt(c2, 380, 375, p(2, 'صد تا ده هزارتایی', .7));
      chipAt(c3, 380, 430, p(2, 'ده تا صد هزارتایی', .7));
    };
  };

  /* ───────── s08: ص۱۴ فعالیت ۴ — چند برابر میلیون‌ها ───────── */
  A.mult = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['ص۱۴ فعالیت ۴: دسته‌های عددی', 0, 0]], gap: 280, cs: 19, until: 0 }), L = Q.layer;
    var row1 = ch(L, L, '۸ × ۱۰۰٬۰۰۰ − ۴ × ۱۰۰٬۰۰۰ = ۴۰۰٬۰۰۰', {size: 21, bg: '#fff9db', fill: '#87510d', stroke: 'none', ltr: true});
    var word1 = pc(L, L, '۸ دسته − ۴ دسته = ۴ دستهٔ صدهزارتایی', SKY, '#e3fafc', 16);
    var row2 = ch(L, L, '۶٬۰۰۰٬۰۰۰ ÷ ۲ = ۳٬۰۰۰٬۰۰۰', {size: 21, bg: '#e7f5ff', fill: BLUE, stroke: 'none', ltr: true});
    var row3 = ch(L, L, '۵٬۰۰۰٬۰۰۰ + ۴٬۰۰۰٬۰۰۰ = ۹٬۰۰۰٬۰۰۰', {size: 21, bg: '#d3f9d8', fill: GRN, stroke: 'none', ltr: true});
    var tip = pc(L, L, 'واحد مشترک را نگه دار و تعداد دسته‌ها را حساب کن', GRN, '#ebfbee', 16);
    return function(t, P, x) {
      var p = PPf(P, W); Q.draw(t, P, x);
      chipAt(row1, 380, 205, p(1, 'تکهٔ اول', .7));
      pcoT(word1, 380, 260, p(1, 'مثل هشت سیب', .7));
      chipAt(row2, 380, 325, p(2, 'تکهٔ دوم', .7));
      chipAt(row3, 380, 385, p(2, 'تکهٔ سوم', .7));
      pcoT(tip, 380, 455, p(3, 'نکتهٔ کلیدی این تمرین', .7));
    };
  };

  /* ───────── s09: ص۱۴ فعالیت ۵ — کشتی نفت‌کش ───────── */
  A.ship = function (sv, cx) {
    var W = Wm(cx), bd = K.board(sv), L = g(sv);
    var thk = think(sv, L), bs = K.burst(L, 16);
    var day = ch(L, L, 'روزانه: ۲٬۴۰۰٬۰۰۰ بشکه', { size: 22, bg: '#e3fafc', fill: '#0b7285', stroke: 'none' });
    var m1 = ch(L, L, '۱۰ × ۲٬۴۰۰٬۰۰۰ = ۲۴٬۰۰۰٬۰۰۰', { size: 25, bg: '#fff9db', fill: '#87510d', stroke: 'none' });
    var m2 = ch(L, L, '۲ × ۲٬۴۰۰٬۰۰۰ = ۴٬۸۰۰٬۰۰۰', { size: 25, bg: '#fff9db', fill: '#87510d', stroke: 'none' });
    var w1 = pc(L, L, 'ده روز از ماه آبان: ۲۴٬۰۰۰٬۰۰۰ بشکه', GRN, '#ebfbee', 16);
    var w2 = pc(L, L, 'فروش دوبرابر: روزانه ۴٬۸۰۰٬۰۰۰ بشکه', GRN, '#ebfbee', 16); w2.setAttribute('data-ship-double', ''); op(w2, 0);
    var chk = pc(L, L, 'چکِ منطقی: دو برابر باید از خودش بزرگ‌تر باشد', TEAL, '#ebfbee', 15);
    /* ده بشکهٔ کوچک و دو بشکهٔ بزرگ */
    var brs = [], bb = [];
    for (var i = 0; i < 10; i++) { var c = g(L); K.rr(c, -14, -9, 28, 18, 4, '#ffc9c9', '#e03131', 2); op(c, 0); brs.push(c); }
    for (var j = 0; j < 2; j++) { var c2 = g(L); K.rr(c2, -26, -14, 52, 28, 6, '#ffd8a8', '#e8590c', 3); op(c2, 0); bb.push(c2); }
    return function (t, P, x) {
      var p = PPf(P, W); bd.set(x.clk);
      chipAt(day, 380, 140, p(0, 'روزانه دو میلیون و چهارصد هزار بشکه', .7));
      var a1 = p(1, 'یعنی ضرب در ده', .5);
      brs.forEach(function (c, i) { pop(c, 130 + i * 55, 225, cl(a1 * 3 - i * .25)); });
      chipAt(m1, 380, 285, a1); pcoT(w1, 380, 335, cl(a1 * 1.5 - .5));
      var a2 = p(2, 'دو برابرِ فروشِ روزانه', .5);
      bb.forEach(function (c, i) { pop(c, 320 + i * 120, 385, cl(a2 * 2 - i * .3)); });
      chipAt(m2, 380, 435, a2);
      var checking = p(3, 'چکِ منطقی', .7);
      pcoT(w2, 380, 478, cl(a2 * 1.5 - .5) * (1 - checking));
      pcoT(chk, 380, 478, cl(checking));
      thk(x, 1, 660, 190); bAt(bs, 660, 190, t, x, 0, W(0, 'باید بفروشیم'));
    };
  };

  /* ───────── s10: ص۱۵ فعالیت ۱ — کارت‌های ضرب ───────── */
  A.cards = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['فعالیت ۱ ص۱۵: کارت‌های ضرب', 0, 0]], gap: 300, cs: 19, until: 0 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    var split = ch(L, L, '۱۷ = ۷ + ۱۰', { size: 18, bg: '#e7f5ff', fill: INK, stroke: 'none' });
    var s1 = ch(L, L, '۹۴ × ۷ = ۶۵۸', { size: 19, bg: '#fff', fill: INK, stroke: '#ced4da' });
    var s2 = ch(L, L, '۹۴ × ۱۰ = ۹۴۰', { size: 19, bg: '#fff', fill: INK, stroke: '#ced4da' });
    var s3 = ch(L, L, '۶۵۸ + ۹۴۰ = ۱٬۵۹۸', { size: 21, bg: '#fff9db', fill: '#87510d', stroke: 'none' });
    var m1 = ch(L, L, '۴۷ × ۱ = ۴۷', { size: 19, bg: '#fff', fill: INK, stroke: '#ced4da' });
    var m2 = ch(L, L, '۴۷ × ۹۰ = ۴٬۲۳۰', { size: 19, bg: '#fff', fill: INK, stroke: '#ced4da' });
    var m3 = ch(L, L, '۴۷ + ۴٬۲۳۰ = ۴٬۲۷۷', { size: 21, bg: '#fff9db', fill: '#87510d', stroke: 'none' });
    var cmp = pc(L, L, 'الف) حاصل ضرب مائده بزرگ‌تر است', GRN, '#ebfbee', 16);
    var cmpEq = ch(L, L, '۴٬۲۷۷ > ۱٬۵۹۸', { size: 19, bg: '#ebfbee', fill: GRN, stroke: 'none' });
    var e1 = ch(L, L, '۱۴ × ۹۷ = ۱٬۳۵۸', { size: 19, bg: '#e7f5ff', fill: '#1864ab', stroke: 'none' });
    var e2 = ch(L, L, '۹۱ × ۷۴ = ۶٬۷۳۴', { size: 20, bg: GOLD, fill: '#5c3d00', stroke: 'none' });
    var e3 = pc(L, L, 'پ) رقم‌های بزرگ در دهگان‌ها: بزرگ‌ترین حاصل', TEAL, '#ebfbee', 15);
    var labelS = txtE(L, 'صدیقه: ۹۴ × ۱۷', INK, 18), labelM = txtE(L, 'مائده: ۴۷ × ۹۱', INK, 18);
    var arrow7 = K.flow(sv, L, {x1:100,y1:190,x2:100,y2:235,bend:-.3,col:BLUE,w:3});
    var arrow10 = K.flow(sv, L, {x1:100,y1:190,x2:100,y2:280,bend:-.4,col:ORA,w:3});
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      pcoT(labelS, 190, 140, p(1, 'صدیقه عددهای نود و چهار', .6));
      pop(split, 190, 185, p(1, 'هفده را به هفت و ده', .6));
      var seven=p(1, 'اول هفت ضربدر نود و چهار', 1), ten=p(1, 'بعد ده ضربدر نود و چهار', 1);
      arrow7.set(seven); arrow10.set(ten);
      chipAt(s1, 190, 245, seven); chipAt(s2, 190, 290, ten);
      chipAt(s3, 190, 335, p(1, 'پاسخ، هزار و پانصد', .7));
      pcoT(labelM, 570, 140, p(2, 'مائده عددهای چهل و هفت', .6));
      chipAt(m1, 570, 245, p(2, 'یک ضربدر چهل و هفت', .6));
      chipAt(m2, 570, 290, p(2, 'نود ضربدر چهل و هفت', .7));
      chipAt(m3, 570, 335, p(2, 'این دو را جمع می‌کنیم', .7));
      pcoT(cmp, 380, 385, p(2, 'حالا مقایسه کنیم', .7));
      chipAt(cmpEq, 380, 425, p(2, 'چهار هزار و دویست و هفتاد و هفت از', .7));
      chipAt(e1, 210, 470, p(3, 'مثلاً نود و هفت', .6));
      chipAt(e2, 550, 470, p(3, 'نود و یک ضربدر هفتاد و چهار', .7));
      pcoT(e3, 550, 510, p(3, 'در میان حالت‌های ممکن', .8));
      thk(x, shw, 660, 250); bAt(bs, 660, 250, t, x, 0, W(0, 'حاصل ضرب'));
    };
  };

  /* ───────── s11: ص۱۵ فعالیت ۲ — حسابِ هوشمند جمع و تفریق ───────── */
  A.smart = function (sv, cx) {
    var W = Wm(cx), bd = K.board(sv), L = g(sv);
    var thk = think(sv, L), bs = K.burst(L, 16);
    var ex = ch(L, L, '۳۰۰ یعنی ۳ تا صدتایی: ۵۲۷ + ۳۰۰ = ۸۲۷', { size: 20, bg: '#fff9db', fill: '#87510d', stroke: 'none' });
    var s1 = ch(L, L, '۵۲۷ + ۴۰۰ = ۹۲۷', { size: 22, bg: '#e7f5ff', fill: '#1864ab', stroke: 'none' });
    var s2 = ch(L, L, '۹۲۷ − ۱ = ۹۲۶', { size: 22, bg: '#d3f9d8', fill: '#2b8a3e', stroke: 'none' });
    var t1 = ch(L, L, '۷۰۱ − ۶۰۰ = ۱۰۱', { size: 22, bg: '#d3f9d8', fill: '#2b8a3e', stroke: 'none' });
    var t1x = pc(L, L, 'ششصد را از هفتصد کم کن؛ یکِ تنها سر جایش می‌ماند', SKY, '#e3fafc', 15);
    var tip = pc(L, L, 'رازِ روش: عددهای رند را جدا حساب کن؛ بقیه سرِ جایشان', GRN, '#ebfbee', 16);
    var checkMark = K.check(L, .9);
    return function (t, P, x) {
      var p = PPf(P, W); bd.set(x.clk);
      chipAt(ex, 380, 145, p(0, 'نمونهٔ کتاب می‌گه', .7));
      chipAt(s1, 250, 235, p(1, 'چهارصد یعنی چهار تا صد‌تایی', .6)); chipAt(s2, 250, 290, cl(p(1, 'حالا منهای یک', .7) * 2 - .7));
      chipAt(t1, 550, 235, p(2, 'هفتصد و یک منهای ششصد', .6)); pcoT(t1x, 550, 290, cl(p(2, 'صد به‌علاوهٔ یک', .7) * 1.4 - .4));
      pcoT(tip, 380, 390, cl(p(3, 'رازِ این روش', .7)));
      pcoT(checkMark, 380, 440, cl(p(3, 'خطا خیلی کم می‌شه', .8) * 1.4 - .4));
      thk(x, 1, 660, 210); bAt(bs, 660, 210, t, x, 0, W(0, 'روش کار خودتون'));
    };
  };

  /* ───────── s12: ص۱۵ فعالیت ۳ — مقایسهٔ دو عدد ───────── */
  A.compare = function (sv, cx) {
    var W = Wm(cx), bd = K.board(sv), L = g(sv);
    var thk = think(sv, L), bs = K.burst(L, 16);
    var p1 = ch(L, L, '۸۰۰۱۰۱ > ۸۰۰۰۱۱', { size: 26, bg: '#fff9db', fill: '#87510d', stroke: 'none' });
    var p1x = pc(L, L, 'اولین اختلاف در صدگان: ۱ در برابر ۰', SKY, '#e3fafc', 15);
    var p2 = ch(L, L, '۷۰۰۰۰ > ۶۹۹۷', { size: 26, bg: '#e7f5ff', fill: '#1864ab', stroke: 'none' });
    var p2x = pc(L, L, '۵ رقم در برابر ۴ رقم', BLUE, '#e7f5ff', 15);
    var p3 = ch(L, L, '۲۰۰۲۰۰ < ۲۰۰۰۲۰۰', { size: 26, bg: '#d3f9d8', fill: '#2b8a3e', stroke: 'none' });
    var p3x = pc(L, L, '۶ رقم در برابر ۷ رقم (میلیون‌ها: ۲)', GRN, '#ebfbee', 15);
    var law = pc(L, L, 'اول تعداد رقم‌ها؛ بعد از بزرگ‌ترین مرتبه رقم‌به‌رقم', TEAL, '#ebfbee', 17);
    var checkMark = K.check(L, .9);
    return function (t, P, x) {
      var p = PPf(P, W); bd.set(x.clk);
      chipAt(p1, 380, 170, p(1, 'جفت اول', .6)); pcoT(p1x, 380, 218, cl(p(1, 'حالا به صدگان می‌رسیم', .7) * 1.4 - .4));
      chipAt(p2, 220, 290, p(2, 'جفت دوم', .6)); pcoT(p2x, 220, 338, cl(p(2, 'عدد اول پنج رقم دارد', .7) * 1.4 - .4));
      chipAt(p3, 550, 290, p(2, 'جفت سوم', .55, .2)); pcoT(p3x, 550, 338, cl(p(2, 'دو میلیون و دویست بزرگ‌تر است', .7) * 1.6 - .6));
      pcoT(law, 380, 415, cl(p(3, 'قانون مقایسه', .7)));
      pcoT(checkMark, 380, 465, cl(p(3, 'عددی که آنجا رقم بزرگ‌تری دارد', .8) * 1.4 - .4));
      thk(x, 1, 660, 200); bAt(bs, 660, 200, t, x, 0, W(0, 'توضیح دهید'));
    };
  };

  /* ───────── s13: ص۱۵ فعالیت ۴ — هشتصد مهره ───────── */
  A.marbles = function (sv, cx) {
    var W = Wm(cx), bd = K.board(sv), L = g(sv);
    var thk = think(sv, L), bs = K.burst(L, 16);
    var c0 = ch(L, L, '۸۰۰ مهره', { size: 22, bg: '#f8f9fa', fill: INK, stroke: '#ced4da' });
    var c1 = ch(L, L, '÷ ۱۰: ده دسته', { size: 20, bg: '#e7f5ff', fill: '#1864ab', stroke: 'none' });
    var c2 = ch(L, L, 'هر دسته ۸۰', { size: 20, bg: '#e7f5ff', fill: '#1864ab', stroke: 'none' });
    var c3 = ch(L, L, '÷ ۲: نصفِ هر دسته', { size: 20, bg: '#fff4e6', fill: '#e8590c', stroke: 'none' });
    var c4 = ch(L, L, 'هر دسته ۴۰', { size: 24, bg: GOLD, fill: '#5c3d00', stroke: 'none' });
    var b = ch(L, L, '۸۰۰÷۱۰=۸۰ سپس ۸۰÷۲=۴۰', { size: 20, bg: '#fff9db', fill: '#87510d', stroke: 'none' }); b.setAttribute('data-marbles-summary', '');
    var d1 = ch(L, L, '۴۰۰۰÷۲۰۰ = ۲۰', { size: 21, bg: '#d3f9d8', fill: '#2b8a3e', stroke: 'none' });
    var d2 = ch(L, L, '۶۰۰۰۰÷۳۰۰ = ۲۰۰', { size: 21, bg: '#d3f9d8', fill: '#2b8a3e', stroke: 'none' });
    var d2x = pc(L, L, 'شصت هزار = ششصد تا صدتا؛ تقسیم بر سه تا صدتا', SKY, '#e3fafc', 14);
    var tip = pc(L, L, 'تقسیم دو مرحله‌ای یا تکه‌های صدتایی: حساب را ساده می‌کند', GRN, '#ebfbee', 16);
    /* ده دستهٔ مهره */
    var ms = [];
    for (var i = 0; i < 10; i++) { var c = g(L); S(c, 'circle', { r: 13, fill: '#d0bfff', stroke: '#7048e8', 'stroke-width': 2 }); op(c, 0); ms.push(c); }
    return function (t, P, x) {
      var p = PPf(P, W); bd.set(x.clk);
      chipAt(c0, 380, 135, p(1, 'قدم اول', .5));
      ms.forEach(function (c, i) { pop(c, 130 + i * 55, 200, cl(p(1, 'هشتصد مهره رو به ده دسته', .6) * 3 - i * .25)); });
      chipAt(c1, 380, 255, cl(p(1, 'هشتصد تقسیم بر ده', .7) * 1.4 - .3));
      chipAt(c2, 380, 300, cl(p(1, 'هر دسته هشتاد تا مهره', .7) * 1.5 - .4));
      chipAt(c3, 380, 345, cl(p(1, 'مهره‌های هر دسته نصف می‌شه', .7) * 1.5 - .4));
      chipAt(c4, 380, 395, cl(p(1, 'هشتاد تقسیم بر دو', .8) * 1.5 - .4));
      pcoT(b, 380, 455, cl(p(1, 'تو هر دسته چهل تا مهره‌ست', .8) * 1.4 - .4) * (1 - p(2, 'تقسیم اول پایین', .4)));
      chipAt(d1, 220, 430, p(2, 'تقسیم اول پایین', .6)); chipAt(d2, 540, 430, cl(p(2, 'تقسیم دوم', .6) * 2 - .6));
      pcoT(d2x, 540, 470, cl(p(2, 'ششصد تا صدتا', .7) * 1.4 - .4));
      pcoT(tip, 380, 500, cl(p(3, 'پیام این تمرین', .7)));
      thk(x, 1, 660, 190); bAt(bs, 660, 190, t, x, 0, W(0, '۸۰۰ مهره'));
    };
  };

  /* ───────── s14: ص۱۶ فعالیت ۵ — تقسیم‌های عمودی ───────── */
  A.divcol = function (sv, cx) {
    var W=Wm(cx), Q=qs(sv,cx,{chips:[['تقسیم‌های عمودی ص۱۶',0,0]],gap:280,cs:19,until:0}), L=Q.layer;
    var first=g(L),second=g(L),check=g(L);
    function table(parent, digits, divisor, xs){
      var bracketX=365, digitNodes=digits.split('').map(function(v,i){return T(parent,xs[i],145,v,{size:31,ltr:true,fill:INK});});
      S(parent,'path',{d:'M '+bracketX+' 117 L '+bracketX+' 172 L 465 172',fill:'none',stroke:PNK,'stroke-width':4,'stroke-linecap':'round'});
      var divisorNode=T(parent,415,145,divisor,{size:31,ltr:true,fill:INK});divisorNode.setAttribute('data-division-divisor',divisor);
      return {digits:digitNodes};
    }
    function item(parent,label,x,y,size,role){var e=T(parent,x,y,label,{size:size||27,ltr:true,fill:INK});if(role)e.setAttribute('data-division',role);op(e,0);return e;}
    function bar(parent,x1,x2,y,role){var e=S(parent,'line',{x1:x1,y1:y,x2:x2,y2:y,stroke:'#516067','stroke-width':2.5,'data-division':role});op(e,0);return e;}
    table(first,'۴۷۵','۹',[237,272,307]);table(second,'۴۳۲۸','۱۱',[202,237,272,307]);
    var q1=[item(first,'۵',401,202,30,'first-q1'),item(first,'۲',432,202,30,'first-q2')];
    var a45=item(first,'−۴۵',247,211,26,'first-product1'),aLine1=bar(first,218,289,231,'first-line1');
    var a2=item(first,'۲',272,252,27,'first-rem1'),a5=item(first,'۵',307,252,27,'first-down');
    var a18=item(first,'−۱۸',282,293,26,'first-product2'),aLine2=bar(first,253,324,313,'first-line2'),a7=item(first,'۷',307,335,27,'first-rem2');
    var q2=[item(second,'۳',391,202,30,'second-q1'),item(second,'۹',420,202,30,'second-q2'),item(second,'۳',449,202,30,'second-q3')];
    var b33=item(second,'−۳۳',212,211,26,'second-product1'),bLine1=bar(second,183,254,231,'second-line1');
    var b10=item(second,'۱۰',219,252,27,'second-rem1'),b2=item(second,'۲',272,252,27,'second-down1');
    var b99=item(second,'−۹۹',247,293,26,'second-product2'),bLine2=bar(second,218,289,313,'second-line2');
    var b3=item(second,'۳',272,334,27,'second-rem2'),b8=item(second,'۸',307,334,27,'second-down2');
    var b33b=item(second,'−۳۳',282,375,26,'second-product3'),bLine3=bar(second,253,324,395,'second-line3'),b5=item(second,'۵',307,416,27,'second-rem3');
    var title1=pc(L,first,'۴۷۵ تقسیم بر ۹',TEAL,'#ebfbee',19),title2=pc(L,second,'۴۳۲۸ تقسیم بر ۱۱',TEAL,'#ebfbee',19);
    var hint1=pc(L,first,'ابتدا ۴۷ را بر ۹ تقسیم می‌کنیم',BLUE,'#e7f5ff',17),hint2=pc(L,second,'ابتدا ۴۳ را بر ۱۱ تقسیم می‌کنیم',BLUE,'#e7f5ff',17);
    var answer1=ch(L,first,'خارج‌قسمت ۵۲، باقی‌مانده ۷',{size:19,bg:'#d3f9d8',fill:'#087f5b',stroke:'none'});
    var answer2=ch(L,second,'خارج‌قسمت ۳۹۳، باقی‌مانده ۵',{size:19,bg:'#d3f9d8',fill:'#087f5b',stroke:'none'});
    var checkTitle=pc(L,check,'بررسی با ضرب و باقی‌مانده',TEAL,'#ebfbee',20);
    var check1=ch(L,check,'۵۲ × ۹ + ۷ = ۴۷۵',{size:23,bg:'#d3f9d8',fill:'#087f5b',stroke:'none'}),check2=ch(L,check,'۳۹۳ × ۱۱ + ۵ = ۴٬۳۲۸',{size:23,bg:'#e7f5ff',fill:'#1864ab',stroke:'none'});
    return function(t,P,x){
      var p=PPf(P,W);Q.draw(t,P,x);
      var two=P(2,0,.5),review=P(3,0,.5);op(first,(1-two)*(1-review));op(second,two*(1-review));op(check,review);
      pop(title1,570,130,p(1,'تقسیم اول',.5));pop(hint1,570,300,p(1,'از چهل‌وهفت ده‌تا شروع',.5));
      var a=p(1,'می‌شه پنج؛ پنج ضربدر',.6),b=p(1,'نُه می‌شه چهل و پنج',.6),c=p(1,'چهل‌وپنج می‌شه دو',.6),d=p(1,'پایین میاریم پنج',.6),e=p(1,'می‌شه دو؛ دو ضربدر',.6),f=p(1,'نُه می‌شه هجده',.6),g1=p(1,'هجده می‌شه هفت',.6);
      op(q1[0],a);op(a45,b);op(aLine1,b);op(a2,c);op(a5,d);op(q1[1],e);op(a18,f);op(aLine2,f);op(a7,g1);pop(answer1,385,475,p(1,'می‌شه ۵۲ باقی‌مانده ۷',.7));
      pop(title2,570,130,p(2,'تقسیم دوم',.5));pop(hint2,570,300,p(2,'چهل و سه تقسیم بر یازده',.5));
      var h=p(2,'می‌شه سه؛ سه ضربدر یازده می‌شه',.6),i=p(2,'یازده می‌شه سی‌وسه',.6),j=p(2,'سی‌وسه می‌شه ده',.6),k=p(2,'پایین میاریم دو',.6),l=p(2,'می‌شه نُه؛ نُه ضربدر',.6),m=p(2,'یازده نود و نه',.6),n=p(2,'نودونه می‌شه سه',.6),o=p(2,'پایین میاریم هشت',.6),r=p(2,'می‌شه سه؛ سه ضربدر یازده سی‌وسه',.6),u=p(2,'یازده سی‌وسه',.6),v=p(2,'سی‌وسه می‌شه پنج',.6);
      op(q2[0],h);op(b33,i);op(bLine1,i);op(b10,j);op(b2,k);op(q2[1],l);op(b99,m);op(bLine2,m);op(b3,n);op(b8,o);op(q2[2],r);op(b33b,u);op(bLine3,u);op(b5,v);pop(answer2,385,475,p(2,'می‌شه ۳۹۳ باقی‌مانده ۵',.7));
      pop(checkTitle,380,155,p(3,'چکِ سریع',.6));pop(check1,380,245,p(3,'پنجاه‌ودو ضربدر',.7));pop(check2,380,335,p(3,'شما هم این چک',.7));
    };
  };

  /* ───────── s15: ص۱۶ کار در کلاس ۱ — جمع و تفریق ستونی ───────── */
  A.addcol = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['کار در کلاس ۱ ص۱۶', 0, 0]], gap: 280, cs: 19, until: 0 }), L = Q.layer;
    var r1 = ch(L, L, '۳۰۲٬۰۴۰ + ۷۰٬۹۰۳ = ۳۷۲٬۹۴۳', { size: 23, bg: '#fff9db', fill: '#87510d', stroke: 'none' });
    var n1 = pc(L, L, 'یکان ۳، دهگان ۴، صدگان ۹، بخش هزارها ۳۷۲', SKY, '#e3fafc', 17);
    var r2 = ch(L, L, '۹۰۰٬۰۰۰ − ۲۵٬۰۰۰ = ۸۷۵٬۰۰۰', { size: 23, bg: '#d3f9d8', fill: '#2b8a3e', stroke: 'none' });
    var n2 = pc(L, L, '۹۰۰ هزار − ۲۵ هزار = ۸۷۵ هزار', TEAL, '#ebfbee', 17);
    var r3 = ch(L, L, '۸٬۰۴۰٬۰۰۰ − ۷۳۰٬۰۰۰ = ۷٬۳۱۰٬۰۰۰', { size: 23, bg: '#e7f5ff', fill: '#1864ab', stroke: 'none' });
    var n3 = pc(L, L, '۸٬۰۴۰ هزار − ۷۳۰ هزار = ۷٬۳۱۰ هزار', TEAL, '#ebfbee', 17);
    return function (t, P, x) {
      var p = PPf(P, W); Q.draw(t, P, x);
      pcoT(n1, 380, 155, p(1, 'یکان سه', .7));
      chipAt(r1, 380, 200, p(1, 'پس جواب', .7));
      pcoT(n2, 380, 260, p(2, 'یعنی نهصد', .7));
      chipAt(r2, 380, 305, p(2, 'می‌شود هشتصد', .7));
      pcoT(n3, 380, 365, p(3, 'در واحد هزار', .7));
      chipAt(r3, 380, 410, p(3, 'پس جواب', .7));
    };
  };

  /* ───────── s16: ص۱۶ کار در کلاس ۲ و ۳ — ضرب و تقسیم ───────── */
  A.muldiv = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['کار در کلاس ۲ و ۳ ص۱۶', 0, 0]], gap: 300, cs: 19, until: 0 }), L = Q.layer;
    function line(v, color, bg, size) { return ch(L, L, v, { size: size || 19, bg: bg, fill: color, stroke: 'none' }); }
    var m1 = line('۴۳۰٬۰۰۰ × ۲۰۰ = ۸۶٬۰۰۰٬۰۰۰', '#87510d', '#fff9db');
    var m2 = line('۸۰٬۰۰۰ × ۲٬۰۰۰ = ۱۶۰٬۰۰۰٬۰۰۰', '#87510d', '#fff9db');
    var m3 = line('۸۰٬۰۲۰ × ۵۰ = ۴٬۰۰۱٬۰۰۰', '#87510d', '#fff9db');
    var d1 = line('۸۰٬۰۰۰ ÷ ۴٬۰۰۰ = ۲۰', '#2b8a3e', '#d3f9d8');
    var d2 = line('۹۰٬۰۰۰ ÷ ۳۰۰ = ۳۰۰', '#2b8a3e', '#d3f9d8');
    var v1 = line('۸۰٬۰۰۰ ÷ ۳۰٬۰۰۰ = ۲، باقی ۲۰٬۰۰۰', '#1864ab', '#e7f5ff');
    var v2 = line('۷٬۰۰۰٬۰۰۰ ÷ ۴٬۰۰۰٬۰۰۰ = ۱، باقی ۳٬۰۰۰٬۰۰۰', '#1864ab', '#e7f5ff', 18);
    return function (t, P, x) {
      var p = PPf(P, W); Q.draw(t, P, x);
      chipAt(m1, 380, 125, p(1, 'هشتاد و شش میلیون', .6));
      chipAt(m2, 380, 175, p(1, 'صد و شصت میلیون', .6));
      chipAt(m3, 380, 225, p(1, 'چهار میلیون و هزار', .6));
      chipAt(d1, 380, 285, p(2, 'می‌شود بیست', .6));
      chipAt(d2, 380, 335, p(2, 'می‌شود سیصد', .6));
      chipAt(v1, 380, 395, p(3, 'خارج قسمت دو', .6));
      chipAt(v2, 380, 445, p(3, 'خارج قسمت یک', .6));
    };
  };

  /* ───────── s17: ص۱۷ تمرین ۱ — صلیب‌های سه‌عددی ───────── */
  A.cross = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['تمرین ۱ ص۱۷: صلیب سه‌عددی', 0, 0]], gap: 300, cs: 19, until: 0 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    /* صلیب: خانهٔ وسط + بالا + پایین + چپ + راست */
    function sq(x, y) { var c = g(L); K.rr(c, x - 27, y - 27, 54, 54, 8, '#fff', '#7048e8', 3); op(c, 0); var t = T(c, x, y + 1, '', { size: 26, ltr: true, w: 900, fill: INK }); c.setAttribute('data-cross-cell', x + ',' + y); return { g: c, t: t, set: function (a, s, col) { if (a <= 0) { op(c, 0); return; } op(c, cl(a * 3)); if (t.__s !== s) { t.__s = s; t.textContent = s; } t.setAttribute('fill', col || INK); op(t, cl(a * 3)); } }; }
    var up = sq(380, 175), mid = sq(380, 235), dn = sq(380, 295), lf = sq(316, 235), rt = sq(444, 235);
    var eq = pc(L, L, 'جمع بالا و پایین = جمع چپ و راست', TEAL, '#ebfbee', 17);
    var st8 = pc(L, L, '۲ + ۱ + ۵ = ۳ + ۱ + ۴ = ۸', GRN, '#ebfbee', 18);
    var st9 = pc(L, L, '۱ + ۳ + ۵ = ۲ + ۳ + ۴ = ۹', BLUE, '#e7f5ff', 18);
    var st10 = pc(L, L, '۱ + ۵ + ۴ = ۲ + ۵ + ۳ = ۱۰', ORA, '#fff4e6', 18);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      var frame = p(1, 0, .6);
      var eight = p(2, 'برای مجموع هشت', .5);
      var nine = p(3, 'برای مجموع نه', .5);
      var ten = p(3, 'برای مجموع ده', .5);
      var vals = ten > 0 ? ['۱', '۵', '۴', '۲', '۳'] : nine > 0 ? ['۱', '۳', '۵', '۲', '۴'] : eight > 0 ? ['۲', '۱', '۵', '۳', '۴'] : ['', '', '', '', ''];
      [up, mid, dn, lf, rt].forEach(function (cell, i) { cell.set(frame, vals[i], i === 1 ? PUR : BLUE); });
      pcoT(eq, 380, 365, cl(frame * 1.4 - .4));
      pcoT(st8, 380, 410, eight);
      pcoT(st9, 380, 450, nine);
      pcoT(st10, 380, 490, ten);
      thk(x, shw, 660, 190); bAt(bs, 660, 190, t, x, 0, W(0, 'سه حالت رو بررسی می‌کنیم'));
    };
  };

  /* ───────── s18: ص۱۷ تمرین ۲ و ۳ — عددها و الگوها ───────── */
  A.pattern = function (sv, cx) {
    var W = Wm(cx), bd = K.board(sv), L = g(sv);
    var e1 = ch(L, L, '۱۲ × ۱۰۰ = ۱٬۲۰۰', { size: 21, bg: '#e7f5ff', fill: '#1864ab', stroke: 'none' });
    var e2 = ch(L, L, '۱۰ × ۱۰۰۰ = ۱۰٬۰۰۰', { size: 21, bg: '#e7f5ff', fill: '#1864ab', stroke: 'none' });
    var e3 = ch(L, L, '۱٬۲۰۰ + ۱۰٬۰۰۰ = ۱۱٬۲۰۰', { size: 23, bg: '#fff9db', fill: '#87510d', stroke: 'none' });
    var e4 = ch(L, L, '۱۷ × ۱۰۰ − ۵۰۰ = ۱٬۲۰۰', { size: 22, bg: '#d3f9d8', fill: '#2b8a3e', stroke: 'none' });
    var vals = ['۵٬۰۰۰٬۰۰۰', '۶٬۰۰۰٬۰۰۰', '۷٬۰۰۰٬۰۰۰', '۸٬۰۰۰٬۰۰۰', '۹٬۰۰۰٬۰۰۰', '۱۰٬۰۰۰٬۰۰۰'];
    var vl = vals.map(function(v, i) { return ch(L, L, v, {size: 18, bg: i < 3 ? '#f8f9fa' : GOLD, fill: INK, stroke: 'none'}); });
    var plus = pc(L, L, 'گام الگو: + ۱٬۰۰۰٬۰۰۰', ORA, '#fff4e6', 17);
    return function (t, P, x) {
      var p = PPf(P, W); bd.set(x.clk);
      chipAt(e1, 240, 145, p(1, 'هزار و دویست', .6));
      chipAt(e2, 520, 145, p(1, 'ده هزار', .6));
      chipAt(e3, 380, 205, p(1, 'جمعشان', .6));
      chipAt(e4, 380, 265, p(1, 'هفده تا صدتایی', .6));
      vl.forEach(function(e, i) { var needle = i < 3 ? 'تمرین سه' : i === 3 ? 'هشت میلیون' : i === 4 ? 'نه میلیون' : 'ده میلیون'; chipAt(e, 85 + i * 118, 355, p(1, needle, .6)); });
      pcoT(plus, 380, 425, p(1, 'گام یک میلیون', .6));
    };
  };

  /* ───────── s19: ص۱۷ تمرین ۴ — ضرب و تقسیم پایانی ───────── */
  A.final = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['تمرین ۴ ص۱۷: ضرب و تقسیم', 0, 0]], gap: 300, cs: 19, until: 0 }), L = Q.layer;
    function pill(s, bg, fill, size) { return ch(L, L, s, {size: size || 18, bg: bg, fill: fill, stroke: 'none'}); }
    var split = pill('۲۳ = ۲۰ + ۳', '#f3f0ff', PUR, 20);
    var f1a = pill('۳۷۱ × ۳ = ۱٬۱۱۳', '#e7f5ff', BLUE);
    var f1b = pill('۳۷۱ × ۲۰ = ۷٬۴۲۰', '#e7f5ff', BLUE);
    var f1c = pill('۳۷۱ × ۲۳ = ۸٬۵۳۳', '#fff9db', '#87510d', 20);
    var f2a = pill('۲۴۱ × ۱۰۰ = ۲۴٬۱۰۰', '#d3f9d8', GRN);
    var f2b = pill('۲۴۱ × ۵ = ۱٬۲۰۵', '#d3f9d8', GRN);
    var f2c = pill('۲۴۱ × ۱۰۵ = ۲۵٬۳۰۵', '#fff9db', '#87510d', 20);
    var d1a = pill('۲۴۳ − ۲۰۸ = ۳۵ ← ۳۵۷', '#f3f0ff', PUR);
    var d1b = pill('۳۵۷ − ۳۱۲ = ۴۵', '#f3f0ff', PUR);
    var dv1 = pill('۲۴۳۷ ÷ ۵۲ = ۴۶، باقی ۴۵', '#e7f5ff', BLUE, 20);
    var d2a = pill('۱۴۲ − ۱۳۸ = ۴ ← ۴۸', '#fff4e6', ORA);
    var d2b = pill('۴۸ − ۴۶ = ۲', '#fff4e6', ORA);
    var dv2 = pill('۱۴۲۸ ÷ ۲۳ = ۶۲، باقی ۲', '#e7f5ff', BLUE, 20);
    var chk = pill('۶۲ × ۲۳ + ۲ = ۱٬۴۲۸', '#d3f9d8', GRN);
    return function (t, P, x) {
      var p = PPf(P, W); Q.draw(t, P, x);
      chipAt(split, 380, 120, p(1, 'بیست و سه یعنی', .6));
      chipAt(f1a, 190, 160, p(1, 'هزار و صد و سیزده', .6));
      chipAt(f1b, 190, 200, p(1, 'هفت هزار و چهارصد و بیست', .6));
      chipAt(f1c, 190, 240, p(1, 'هشت هزار و پانصد', .6));
      chipAt(f2a, 570, 160, p(2, 'بیست و چهار هزار و صد', .6));
      chipAt(f2b, 570, 200, p(2, 'هزار و دویست و پنج', .6));
      chipAt(f2c, 570, 240, p(2, 'بیست و پنج هزار', .6));
      chipAt(d1a, 190, 305, p(3, 'سی و پنج می‌ماند', .6));
      chipAt(d1b, 190, 345, p(3, 'سیصد و دوازده', .6));
      chipAt(dv1, 190, 390, p(3, 'جواب چهل و شش', .6));
      chipAt(d2a, 570, 305, p(4, 'چهار می‌ماند', .6));
      chipAt(d2b, 570, 345, p(4, 'چهل و شش است', .6));
      chipAt(dv2, 570, 390, p(4, 'پس خارج قسمت', .6));
      chipAt(chk, 380, 465, p(4, 'برای بررسی', .6));
    };
  };

  /* ───────── s20: پایان و جمع‌بندی ───────── */
  A.summary = function (sv, cx) {
    var W = Wm(cx), bd = K.board(sv);
    var hd = g(sv); K.rr(hd, -190, -40, 380, 80, 40, C.teal); T(hd, 0, 2, 'جمع‌بندی یادآوری', { size: 30, fill: '#fff', w: 900 });
    var n1 = pc(sv, sv, '۱: جدول ارزش مکانی نقشهٔ هر عدد؛ ×۱۰ یعنی یک خانه به چپ', TEAL, '#ebfbee', 15);
    var n2 = pc(sv, sv, '۲: میلیون = هزار تا هزار؛ با صد‌هزارتا و ده‌هزارتا هم ساخته می‌شود', BLUE, '#e7f5ff', 15);
    var n3 = pc(sv, sv, '۳: عددهای بزرگ را به تکه‌های راحت بشکن؛ تقسیم را با چکِ خارج‌قسمت تمام کن', PUR, '#f3f0ff', 15);
    var end = g(sv); K.rr(end, -170, -34, 340, 68, 34, '#fff'); T(end, 0, -2, 'خسته نباشی!', { size: 26, fill: C.teal, w: 900, raw: true }); T(end, 0, 24, 'آموزگارت، مهدی شریفیان', { size: 16, fill: INK, w: 900, raw: true });
    return function (t, P, x) {
      var p = PPf(P, W); bd.set(x.clk);
      var oB = 1 - p(2, 'تا فیلم بعدی', .55);
      pop(hd, 380, 240, p(0, .05, .7) * (1 - p(2, 0, .5)));
      chipAt(n1, 380, 255, p(0, 'یادگاری', .6) * oB);
      chipAt(n2, 380, 305, p(1, 'دوی', .6) * oB);
      chipAt(n3, 380, 355, p(1, 'به‌علاوهٔ باقی‌مانده چک کنید', .6) * oB);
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
