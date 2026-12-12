/*!
 * math-film/yadavari/anim.js — پویانمایی صحنه‌های فیلم «یادآوری عددنویسی و محاسبات عددی» (صص ۱۲–۱۷ ریاضی پنجم)
 * ابزارها: ../anim-kit.js → K.tools()
 * قاعده: هیچ چیز یکهو نه. مهره‌های صفحهٔ بازی دانه‌دانه روی جدول ارزش مکانی می‌نشینند و عدد ۱٬۳۲۰٬۰۱۱ رقم‌به‌رقم ساخته می‌شود؛
 * اسکناس‌های فاطمه گروه‌گروه ضرب و جمع می‌شوند تا ۶٬۰۸۰٬۰۰۰ ریال؛ قیمت‌ها جفت‌جفت با پول فاطمه مقایسه می‌شوند؛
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
  /* تقسیم عمودی: مقسوم | مقسوم‌علیه با خارج‌قسمت رشدکننده */
  function divCol(p, x, y, dv, ds, o) {
    o = o || {}; var c = g(p), fs = o.fs || 24;
    var n1 = T(c, x, y, dv, { size: fs, ltr: true, w: 900, fill: INK }), n2 = T(c, x + 64, y + fs * .8, ds, { size: fs, ltr: true, w: 900, fill: INK });
    var br = S(c, 'path', { d: 'M' + (x + 56) + ' ' + (y - fs * .75) + ' L' + (x + 58) + ' ' + (y + fs * .55) + ' L' + (x + 108) + ' ' + (y + fs * .55), fill: 'none', stroke: PNK, 'stroke-width': 3, 'stroke-linecap': 'round' });
    var q = T(c, x + 66, y - fs * .8, '', { size: fs, ltr: true, w: 900, fill: PUR });
    op(c, 0);
    return { g: c, set: function (a, qs2) { if (a <= 0) { op(c, 0); return; } op(c, cl(a * 3)); if (q.__s !== qs2) { q.__s = qs2; q.textContent = qs2; } op(q, cl(a * 3 - 1) * (qs2 ? 1 : 0)); } };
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
    var note = K.card(sv, sv, 380, 120, { fill: '#fff', stroke: C.teal });
    T(note, 0, -24, 'اول خودت فکر کن', { size: 26, w: 900, raw: true }); T(note, 0, 26, 'جوابت را بنویس؛ بعد ادامه را بزن', { size: 18, w: 900, fill: INK, raw: true });
    return function (t, P, x) {
      var p = PPf(P, W); bd.set(x.clk);
      pop(rib, 380, 165, p(0, 0, .8));
      pop(chp, 380, 235, p(0, 0, .8, .1));
      cards.forEach(function (c, i) { pop(c, 160 + i * 220, 300, p(1, 'یادگاری', .7, i * .15)); });
      pcoT(txtE(sv, 'ضرب در ده: همه‌چی یه خانه به چپ می‌لغزه', TEAL, 19), 380, 385, p(2, 'محاسبه‌های بزرگ', .9));
      pop(note, 280, 460, p(2, 'دکمهٔ ادامه', .7));
    };
  };

  /* ───────── s01: فعالیت ۱ — بازی دو نفره با جدول ارزش مکانی ───────── */
  A.game = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['فعالیت ۱: بازی دو نفره', 0, 0]], gap: 300, cs: 19, until: 0 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    var tb = pvRow(L, 121, 165, ['میلیون', 'صد‌هزار', 'ده‌هزار', 'هزار', 'صد', 'ده', 'یک'], 74, 52);
    var cnt = [1, 3, 2, 0, 0, 0, 1];
    var big = ch(L, L, '۱٬۳۲۰٬۰۱۱', { size: 40, bg: '#fff9db', fill: '#e67700', stroke: 'none' });
    var rd = pc(L, L, 'یک میلیون و سیصدوبیست‌هزار و یازده', GRN, '#ebfbee', 17);
    var zero = pc(L, L, 'جای خالی هر خانه صفر است؛ از خانۀ بزرگ‌تر رد می‌شویم', BLUE, '#e7f5ff', 15);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      tb.show(p(1, 'بذارید با هم نمونهٔ کتاب', .7));
      for (var i = 0; i < 7; i++) { (function (i) { for (var k = 0; k < cnt[i]; k++) tb.marble(i, k, cnt[i], p(1, 'سه مهره تو خانۀ صدهزار', .8, i * .1 + k * .08)); })(i); }
      tb.D.forEach(function (e, i) { tb.digit(i, '۱۳۲۰۰۰۱'.charAt(i), p(2, 'حالا عدد رو از بزرگ‌ترین', .6, i * .07)); });
      var ba = p(2, 'یک میلیون و سیصد و بیست هزار و یازده', .6);
      chipAt(big, 380, 368, ba);
      pcoT(rd, 380, 428, cl(p(2, 'عدد ۱٬۳۲۰٬۰۱۱', .6) * 1.4 - .4));
      pcoT(zero, 380, 476, cl(p(3, 'نکتهٔ مهم بازی', .7)));
      thk(x, shw, 640, 260); bAt(bs, 640, 260, t, x, 0, W(0, 'عدد بزرگ‌تری بیاره'));
    };
  };

  /* ───────── s02: فعالیت ۲ — پول‌های فاطمه ───────── */
  A.money = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['فعالیت ۲: پول فاطمه', 0, 0]], gap: 280, cs: 19, until: 0 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    var G1 = [['۳ تا ۱۰٬۰۰۰', '۳ × ۱۰٬۰۰۰ = ۳۰٬۰۰۰'], ['۴ تا ۵۰۰٬۰۰۰', '۴ × ۵۰۰٬۰۰۰ = ۲٬۰۰۰٬۰۰۰'], ['۲ تا ۲٬۰۰۰٬۰۰۰', '۲ × ۲٬۰۰۰٬۰۰۰ = ۴٬۰۰۰٬۰۰۰'], ['۱ تا ۵۰٬۰۰۰', '۵۰٬۰۰۰']];
    var gl = [], rl = [];
    G1.forEach(function (gg, i) {
      gl.push(pc(L, L, gg[0], i % 2 ? BLUE : SKY, i % 2 ? '#e7f5ff' : '#e3fafc', 15));
      rl.push(ch(L, L, gg[1], { size: 20, bg: '#fff9db', fill: '#87510d', stroke: 'none' }));
    });
    var sum = ch(L, L, '۳۰٬۰۰۰ + ۲٬۰۰۰٬۰۰۰ + ۴٬۰۰۰٬۰۰۰ + ۵۰٬۰۰۰ = ۶٬۰۸۰٬۰۰۰', { size: 24, bg: '#fff3bf', fill: '#8a0d0d', stroke: 'none' });
    var tom = ch(L, L, '۶٬۰۸۰٬۰۰۰ ریال = ۶۰۸٬۰۰۰ تومان', { size: 26, bg: GOLD, fill: '#5c3d00', stroke: 'none' });
    var way = pc(L, L, 'گروه‌بندی، بعد ضربِ تعداد در ارزش، آخرش جمعِ همه', GRN, '#ebfbee', 16);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      gl.forEach(function (e, i) { chipAt(e, [180, 500, 180, 500][i], 160 + (i % 2) * 74, p(1, 'می‌شمریم و گروه می‌کنیم', .7, i * .18)); });
      rl.forEach(function (e, i) { chipAt(e, [180, 500, 180, 500][i], 160 + (i % 2) * 74 + 38, cl(p(1, 'چهار ضربدر پانصد هزار', .8) * 4 - i)); });
      chipAt(sum, 380, 360, p(2, 'جمع می‌کنیم', .7));
      chipAt(tom, 380, 420, p(2, 'شش میلیون و هشتاد هزار ریال', .6));
      pcoT(way, 380, 462, cl(p(3, 'روش کار ما همین بود', .7)));
      thk(x, shw, 640, 240); bAt(bs, 640, 240, t, x, 0, W(0, 'چند ریال'));
    };
  };

  /* ───────── s03: فعالیت ۱ ص۱۳ — سؤال‌های خرید فاطمه ───────── */
  A.shop = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['فعالیت ۱ ص۱۳: خرید', 0, 0]], gap: 280, cs: 19, until: 0 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    var prices = [['کفش ۲٬۰۰۰٬۰۰۰', '#ffdeeb'], ['کوله ۶۰۰٬۰۰۰', '#fff3bf'], ['پالتو ۲٬۷۰۰٬۰۰۰', '#d3f9d8'], ['کتاب ۳۰٬۰۰۰', '#d0ebff']];
    var pl = prices.map(function (q) { return pc(L, L, q[0], INK, q[1], 15); });
    var q1 = ch(L, L, 'کوله ۶۰۰٬۰۰۰ کوچک‌تر از ۶٬۰۸۰٬۰۰۰: بله', { size: 20, bg: '#d3f9d8', fill: '#2b8a3e', stroke: 'none' });
    var r1 = ch(L, L, '۶٬۰۸۰٬۰۰۰ − ۶۰۰٬۰۰۰ = ۵٬۴۸۰٬۰۰۰', { size: 18, bg: '#fff', fill: INK, stroke: '#ced4da' });
    var s1 = ch(L, L, '۶٬۰۸۰٬۰۰۰ − ۲٬۰۰۰٬۰۰۰ = ۴٬۰۸۰٬۰۰۰', { size: 19, bg: '#fff9db', fill: '#87510d', stroke: 'none' });
    var s2 = ch(L, L, '۴٬۰۸۰٬۰۰۰ − ۲٬۷۰۰٬۰۰۰ = ۱٬۳۸۰٬۰۰۰', { size: 19, bg: '#fff9db', fill: '#87510d', stroke: 'none' });
    var s3 = ch(L, L, '۱٬۳۸۰٬۰۰۰ = ۴۶ × ۳۰٬۰۰۰', { size: 18, bg: '#fff', fill: INK, stroke: '#ced4da' });
    var q2 = pc(L, L, 'کفش + پالتو + ۴۶ کتاب', GRN, '#ebfbee', 16);
    var s4 = ch(L, L, '۶۰۰٬۰۰۰ + ۲٬۰۰۰٬۰۰۰ + ۳۰٬۰۰۰ = ۲٬۶۳۰٬۰۰۰', { size: 18, bg: '#e7f5ff', fill: '#1864ab', stroke: 'none' });
    var s5 = ch(L, L, '۶٬۰۸۰٬۰۰۰ − ۲٬۶۳۰٬۰۰۰ = ۳٬۴۵۰٬۰۰۰', { size: 18, bg: '#e7f5ff', fill: '#1864ab', stroke: 'none' });
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      pl.forEach(function (e, i) { chipAt(e, 170 + i * 140, 155, p(0, 'قیمت‌ها رو ببینید', .7, i * .12)); });
      chipAt(q1, 380, 210, p(1, 'سؤال اول', .6)); chipAt(r1, 380, 252, cl(p(1, 'سؤال اول', .6) * 3 - 1));
      chipAt(s1, 200, 315, p(2, 'سؤال دوم', .6)); chipAt(s2, 200, 357, cl(p(2, 'پالتو دو میلیون و هفتصد', .7) * 3 - 1)); chipAt(s3, 200, 399, cl(p(2, 'چهل‌وشش تا کتاب', .8) * 3 - 1.4)); chipAt(q2, 200, 441, cl(p(2, 'تقریباً چهل‌وشش', .8) * 2 - .8));
      chipAt(s4, 560, 315, p(3, 'طرحِ خودمون', .6)); chipAt(s5, 560, 357, cl(p(3, 'ششصد هزار به‌علاوهٔ دو میلیون', .7) * 3 - 1));
      pcoT(txtE(L, 'شما هم یه سؤال مال خودتون بسازید', PNK, 16), 560, 410, cl(p(3, 'شما هم حتماً', .8) * 1.5 - .5));
      thk(x, shw, 660, 240); bAt(bs, 660, 240, t, x, 0, W(0, 'طرح کنید'));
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

  /* ───────── s06: ص۱۴ فعالیت ۱ — جدول فروش نفت ───────── */
  A.oil = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['فعالیت ۱ ص۱۴: جدول نفت', 0, 0]], gap: 280, cs: 19, until: 0 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    var tb = pvRow(L, 121, 165, ['میلیون', 'صد‌هزار', 'ده‌هزار', 'هزار', 'صد', 'ده', 'یک'], 74, 46);
    var steps = [['× ۱۰', '۲۴٬۰۰۰٬۰۰۰', '#fff4e6', ORA], ['÷ ۱۰', '۲۴۰٬۰۰۰', '#e7f5ff', BLUE], ['÷ ۱۰۰', '۲۴٬۰۰۰', '#e7f5ff', BLUE], ['÷ ۱۰۰۰', '۲٬۴۰۰', '#e7f5ff', BLUE]];
    var sl = [], rl = [];
    steps.forEach(function (st) {
      sl.push(pc(L, L, st[0], st[3], st[2], 18));
      rl.push(ch(L, L, st[1], { size: 24, bg: '#fff9db', fill: '#87510d', stroke: 'none' }));
    });
    var q = pc(L, L, 'روزانه ۲٬۴۰۰٬۰۰۰ بشکه در ماه آبان', INK, '#f8f9fa', 16);
    var zero = pc(L, L, 'صفرهای آخر راهنمای خانه‌ها هستند', GRN, '#ebfbee', 15);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      pcoT(q, 380, 120, cl(p(0, 'دو میلیون و چهارصد هزار بشکه', .7)));
      tb.show(p(1, 'عدد ۲٬۴۰۰٬۰۰۰ رو می‌چینیم', .7));
      tb.digit(0, '۲', p(1, 'دو تا در خانۀ میلیون‌ها', .6), PUR); tb.digit(1, '۴', cl(p(1, 'دو تا در خانۀ میلیون‌ها', .6) * 2 - .4), BLUE);
      ['۲', '۳', '۴', '۵', '۶'].forEach(function (s, k) { tb.digit(k + 2, '۰', cl(p(1, 'بقیهٔ خانواده صفر', .7) * 3 - .5 - k * .3), '#868e96'); });
      sl.forEach(function (e, i) { chipAt(e, 600, 318 + i * 55, p(2, 'حالا پرتابه‌ها', .6, i * .15)); });
      rl.forEach(function (e, i) { chipAt(e, 320, 314 + i * 54, cl(p(2, 'حالا پرتابه‌ها', .6) * 6 - i * 1.2 - 1)); });
      pcoT(zero, 380, 520, cl(p(3, 'حواستون باشه', .7)));
      thk(x, shw, 660, 240); bAt(bs, 660, 240, t, x, 0, W(0, 'پر کنید'));
    };
  };

  /* ───────── s07: ص۱۴ فعالیت ۲ — عددسازی با میلیون‌ها ───────── */
  A.compose = function (sv, cx) {
    var W = Wm(cx), bd = K.board(sv), L = g(sv);
    var thk = think(sv, L), bs = K.burst(L, 16);
    var c1 = ch(L, L, '۳۲۰٬۰۰۰٬۰۰۰ = ۳۲۰ تا یک میلیون', { size: 26, bg: '#fff9db', fill: '#87510d', stroke: 'none' });
    var c2 = ch(L, L, '۲٬۷۰۰٬۵۰۰ = ۲ میلیون + ۷ صد‌هزار + ۵۰۰', { size: 24, bg: '#e7f5ff', fill: '#1864ab', stroke: 'none' });
    var c3a = ch(L, L, '۱٬۰۰۰٬۰۰۰ = ۱۰ تا صد‌هزارتا', { size: 21, bg: '#d3f9d8', fill: '#2b8a3e', stroke: 'none' });
    var c3b = ch(L, L, '۱٬۰۰۰٬۰۰۰ = ۱۰۰ تا ده‌هزارتا', { size: 21, bg: '#d3f9d8', fill: '#2b8a3e', stroke: 'none' });
    var c3c = ch(L, L, '۱٬۰۰۰٬۰۰۰ = ۱۰۰۰ تا هزارتا', { size: 21, bg: '#d3f9d8', fill: '#2b8a3e', stroke: 'none' });
    return function (t, P, x) {
      var p = PPf(P, W); bd.set(x.clk);
      pcoT(txtE(L, 'جاهای خالی را پر کنید: هر عدد از چند تا واحد ساخته شده؟', INK, 17), 380, 120, p(0, 'جاهای خالی رو پر کنید', .7));
      chipAt(c1, 380, 195, p(1, 'جواب اول', .6));
      chipAt(c2, 380, 275, p(2, 'جواب دوم', .6));
      chipAt(c3a, 250, 370, p(3, 'جواب سوم', .55)); chipAt(c3b, 380, 415, cl(p(3, 'صد تا ده‌هزارتا', .7) * 2 - .7)); chipAt(c3c, 520, 370, cl(p(3, 'هزار تا هزارتا', .7) * 3 - 1.4));
      pcoT(K.check(L, .9), 380, 462, cl(p(3, 'سه جواب، سه واحد', .8) * 1.4 - .4));
      thk(x, 1, 660, 200); bAt(bs, 660, 200, t, x, 0, W(0, 'ساخته شده'));
    };
  };

  /* ───────── s08: ص۱۴ فعالیت ۳ — چند برابر میلیون‌ها ───────── */
  A.mult = function (sv, cx) {
    var W = Wm(cx), bd = K.board(sv), L = g(sv);
    var thk = think(sv, L), bs = K.burst(L, 16);
    var c1 = ch(L, L, '۸ صد‌هزار − ۴ صد‌هزار = ۴ صد‌هزار', { size: 24, bg: '#fff9db', fill: '#87510d', stroke: 'none' });
    var c1x = pc(L, L, 'مثل هشت سیب منهای چهار سیب', SKY, '#e3fafc', 15);
    var c2a = ch(L, L, 'نصف ۶ میلیون = ۳ میلیون', { size: 22, bg: '#e7f5ff', fill: '#1864ab', stroke: 'none' });
    var c2b = ch(L, L, '۵ میلیون + ۴ میلیون = ۹ میلیون', { size: 22, bg: '#e7f5ff', fill: '#1864ab', stroke: 'none' });
    var tip = pc(L, L, 'واحدِ مشترک را نگه دار؛ با عددهای کوچک حساب کن', GRN, '#ebfbee', 17);
    return function (t, P, x) {
      var p = PPf(P, W); bd.set(x.clk);
      pcoT(txtE(L, 'جدول‌ها را مانند نمونه پر کنید', INK, 17), 380, 120, p(0, 'مثل نمونه پر کنید', .7));
      chipAt(c1, 380, 200, p(1, 'تکهٔ اول', .6)); pcoT(c1x, 380, 245, cl(p(1, 'مثل هشت سیب', .7) * 1.3 - .3));
      chipAt(c2a, 220, 320, p(2, 'تکهٔ دوم', .55)); chipAt(c2b, 550, 320, cl(p(2, 'تکهٔ سوم', .6) * 2 - .6));
      pcoT(tip, 380, 405, cl(p(3, 'نکتهٔ کلیدی این تمرین', .7)));
      pcoT(K.check(L, .9), 380, 455, cl(p(3, 'کم‌خطاترین راهه', .8) * 1.4 - .4));
      thk(x, 1, 660, 200); bAt(bs, 660, 200, t, x, 0, W(0, 'می‌شود چند'));
    };
  };

  /* ───────── s09: ص۱۴ فعالیت ۴ — کشتی نفت‌کش ───────── */
  A.ship = function (sv, cx) {
    var W = Wm(cx), bd = K.board(sv), L = g(sv);
    var thk = think(sv, L), bs = K.burst(L, 16);
    var day = ch(L, L, 'روزانه: ۲٬۴۰۰٬۰۰۰ بشکه', { size: 22, bg: '#e3fafc', fill: '#0b7285', stroke: 'none' });
    var m1 = ch(L, L, '۱۰ × ۲٬۴۰۰٬۰۰۰ = ۲۴٬۰۰۰٬۰۰۰', { size: 25, bg: '#fff9db', fill: '#87510d', stroke: 'none' });
    var m2 = ch(L, L, '۲ × ۲٬۴۰۰٬۰۰۰ = ۴٬۸۰۰٬۰۰۰', { size: 25, bg: '#fff9db', fill: '#87510d', stroke: 'none' });
    var w1 = pc(L, L, 'ده روز از ماه آبان: ۲۴٬۰۰۰٬۰۰۰ بشکه', GRN, '#ebfbee', 16);
    var w2 = pc(L, L, 'فروش دوبرابر: روزانه ۴٬۸۰۰٬۰۰۰ بشکه', GRN, '#ebfbee', 16);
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
      pcoT(chk, 380, 478, cl(p(3, 'چکِ منطقی', .7)));
      thk(x, 1, 660, 190); bAt(bs, 660, 190, t, x, 0, W(0, 'باید بفروشیم'));
    };
  };

  /* ───────── s10: ص۱۵ فعالیت ۱ — کارت‌های ضرب ───────── */
  A.cards = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['فعالیت ۱ ص۱۵: کارت‌های ضرب', 0, 0]], gap: 300, cs: 19, until: 0 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    var s1 = ch(L, L, '۴۹ × ۷ = ۳۴۳', { size: 19, bg: '#fff', fill: INK, stroke: '#ced4da' });
    var s2 = ch(L, L, '۴۹ × ۱۰ = ۴۹۰', { size: 19, bg: '#fff', fill: INK, stroke: '#ced4da' });
    var s3 = ch(L, L, '۳۴۳ + ۴۹۰ = ۸۳۳', { size: 22, bg: '#fff9db', fill: '#87510d', stroke: 'none' });
    var m1 = ch(L, L, '۴۷ × ۱ = ۴۷', { size: 19, bg: '#fff', fill: INK, stroke: '#ced4da' });
    var m2 = ch(L, L, '۴۷ × ۹۰ = ۴٬۲۳۰', { size: 19, bg: '#fff', fill: INK, stroke: '#ced4da' });
    var m3 = ch(L, L, '۴۷ + ۴٬۲۳۰ = ۴٬۲۷۷', { size: 22, bg: '#fff9db', fill: '#87510d', stroke: 'none' });
    var cmp = pc(L, L, 'الف) ۴٬۲۷۷ از ۸۳۳ خیلی بزرگ‌تر است: عدد مائده', GRN, '#ebfbee', 16);
    var e1 = ch(L, L, '۱۴ × ۹۷ = ۱٬۳۵۸', { size: 19, bg: '#e7f5ff', fill: '#1864ab', stroke: 'none' });
    var e2 = ch(L, L, '۹۱ × ۷۴ = ۶٬۷۳۴', { size: 20, bg: GOLD, fill: '#5c3d00', stroke: 'none' });
    var e3 = pc(L, L, 'پ) رقم‌های بزرگ در ده‌گان‌ها: بزرگ‌ترین حاصل', TEAL, '#ebfbee', 15);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      pcoT(txtE(L, 'صدیقه: ۴۹ × ۱۷', INK, 18), 190, 140, p(1, 'صدیقه عددهای چهل‌ونُه', .6));
      chipAt(s1, 190, 200, p(1, 'هفت ضربدر نُه', .6)); chipAt(s2, 190, 245, cl(p(1, 'ده ضربدر چهل‌ونُه', .7) * 2 - .7)); chipAt(s3, 190, 295, cl(p(1, 'می‌شه هشتصد و سی‌وسه', .7) * 2 - .9));
      pcoT(txtE(L, 'مائده: ۴۷ × ۹۱', INK, 18), 570, 140, p(2, 'مائده عددهای چهل‌وهفت', .6));
      chipAt(m1, 570, 200, p(2, 'یک ضربدر چهل‌وهفت', .6)); chipAt(m2, 570, 245, cl(p(2, 'نود ضربدر چهل‌وهفت', .7) * 2 - .7)); chipAt(m3, 570, 295, cl(p(2, 'جمع می‌کنیم', .7) * 2 - .9));
      pcoT(cmp, 380, 350, cl(p(2, 'حاصل ضرب کدوم بزرگ‌تره', .7) * 1.3 - .3));
      chipAt(e1, 210, 410, p(3, 'مثلاً چهارده و نودوهفت', .6)); chipAt(e2, 550, 410, cl(p(3, 'بزرگ‌ترین حاصل', .7) * 2 - .6));
      pcoT(e3, 550, 455, cl(p(3, 'نودویک ضربدر هفتاد‌وچهار', .8) * 1.4 - .4));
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
    return function (t, P, x) {
      var p = PPf(P, W); bd.set(x.clk);
      chipAt(ex, 380, 145, p(0, 'نمونهٔ کتاب می‌گه', .7));
      chipAt(s1, 250, 235, p(1, 'چهارصد یعنی چهار تا صد‌تایی', .6)); chipAt(s2, 250, 290, cl(p(1, 'حالا منهای یک', .7) * 2 - .7));
      chipAt(t1, 550, 235, p(2, 'هفتصد و یک منهای ششصد', .6)); pcoT(t1x, 550, 290, cl(p(2, 'صد به‌علاوهٔ یک', .7) * 1.4 - .4));
      pcoT(tip, 380, 390, cl(p(3, 'رازِ این روش', .7)));
      pcoT(K.check(L, .9), 380, 440, cl(p(3, 'خطا خیلی کم می‌شه', .8) * 1.4 - .4));
      thk(x, 1, 660, 210); bAt(bs, 660, 210, t, x, 0, W(0, 'روش کار خودتون'));
    };
  };

  /* ───────── s12: ص۱۵ فعالیت ۳ — مقایسهٔ دو عدد ───────── */
  A.compare = function (sv, cx) {
    var W = Wm(cx), bd = K.board(sv), L = g(sv);
    var thk = think(sv, L), bs = K.burst(L, 16);
    var p1 = ch(L, L, '۸۰۰۱۰۱ > ۸۰۰۰۱۱', { size: 26, bg: '#fff9db', fill: '#87510d', stroke: 'none' });
    var p1x = pc(L, L, 'تا ده‌ها یکی است؛ ده‌ها: ۱ برابر ۰', SKY, '#e3fafc', 15);
    var p2 = ch(L, L, '۷۰۰۰۰ > ۶۹۹۷', { size: 26, bg: '#e7f5ff', fill: '#1864ab', stroke: 'none' });
    var p2x = pc(L, L, '۵ رقم در برابر ۴ رقم', BLUE, '#e7f5ff', 15);
    var p3 = ch(L, L, '۲۰۰۲۰۰ < ۲۰۰۰۲۰۰', { size: 26, bg: '#d3f9d8', fill: '#2b8a3e', stroke: 'none' });
    var p3x = pc(L, L, '۶ رقم در برابر ۷ رقم (میلیون‌ها: ۲)', GRN, '#ebfbee', 15);
    var law = pc(L, L, 'اول تعداد رقم‌ها؛ بعد از بزرگ‌ترین مرتبه رقم‌به‌رقم', TEAL, '#ebfbee', 17);
    return function (t, P, x) {
      var p = PPf(P, W); bd.set(x.clk);
      chipAt(p1, 380, 170, p(1, 'جفت اول', .6)); pcoT(p1x, 380, 218, cl(p(1, 'حالا ده‌ها', .7) * 1.4 - .4));
      chipAt(p2, 220, 290, p(2, 'جفت دوم', .6)); pcoT(p2x, 220, 338, cl(p(2, 'عدد اول پنج رقم‌ه', .7) * 1.4 - .4));
      chipAt(p3, 550, 290, p(2, 'جفت سوم', .55, .2)); pcoT(p3x, 550, 338, cl(p(2, 'دو میلیون و دویست بزرگ‌تره', .7) * 1.6 - .6));
      pcoT(law, 380, 415, cl(p(3, 'قانون مقایسه', .7)));
      pcoT(K.check(L, .9), 380, 465, cl(p(3, 'برنده‌ست', .8) * 1.4 - .4));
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
    var b = ch(L, L, '۸۰۰÷۱۰=۸۰ سپس ۸۰÷۲=۴۰', { size: 20, bg: '#fff9db', fill: '#87510d', stroke: 'none' });
    var d1 = ch(L, L, '۴۰۰۰÷۲۰۰ = ۲۰', { size: 21, bg: '#d3f9d8', fill: '#2b8a3e', stroke: 'none' });
    var d2 = ch(L, L, '۶۰۰۰۰÷۳۰۰ = ۲۰۰', { size: 21, bg: '#d3f9d8', fill: '#2b8a3e', stroke: 'none' });
    var d2x = pc(L, L, 'شصت هزار = شصت تا صدتا؛ تقسیم بر سه تا صدتا', SKY, '#e3fafc', 14);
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
      pcoT(b, 660, 300, cl(p(1, 'تو هر دسته چهل تا مهره‌ست', .8) * 1.4 - .4));
      chipAt(d1, 220, 430, p(2, 'تقسیم اول پایین', .6)); chipAt(d2, 540, 430, cl(p(2, 'تقسیم دوم', .6) * 2 - .6));
      pcoT(d2x, 540, 470, cl(p(2, 'شصت تا صدتا', .7) * 1.4 - .4));
      pcoT(tip, 380, 500, cl(p(3, 'پیام این تمرین', .7)));
      thk(x, 1, 660, 190); bAt(bs, 660, 190, t, x, 0, W(0, '۸۰۰ مهره'));
    };
  };

  /* ───────── s14: ص۱۶ فعالیت ۵ — تقسیم‌های عمودی ───────── */
  A.divcol = function (sv, cx) {
    var W = Wm(cx), bd = K.board(sv), L = g(sv);
    var thk = think(sv, L), bs = K.burst(L, 16);
    var dv1 = divCol(L, 150, 200, '۴۷۵', '۹');
    var d1 = ch(L, L, '۴۷۵÷۹ = ۵۲ و باقی ۷', { size: 21, bg: '#fff9db', fill: '#87510d', stroke: 'none' });
    var d1x = pc(L, L, '۴۷÷۹=۵؛ ۵×۹=۴۵؛ ۴۷−۴۵=۲؛ پایین میاریم ۵؛ ۲۵÷۹=۲؛ ۲۵−۱۸=۷', SKY, '#e3fafc', 13);
    var dv2 = divCol(L, 460, 200, '۴۳۲۸', '۱۱');
    var d2 = ch(L, L, '۴۳۲۸÷۱۱ = ۳۹۳ و باقی ۵', { size: 21, bg: '#fff9db', fill: '#87510d', stroke: 'none' });
    var d2x = pc(L, L, '۴۳÷۱۱=۳؛ ۴۳−۳۳=۱۰؛ پایین ۲؛ ۱۰۲÷۱۱=۹؛ ۱۰۲−۹۹=۳؛ پایین ۸؛ ۳۸÷۱۱=۳؛ ۳۸−۳۳=۵', SKY, '#e3fafc', 13);
    var chk = ch(L, L, '۵۲ × ۹ + ۷ = ۴۷۵', { size: 20, bg: '#d3f9d8', fill: '#2b8a3e', stroke: 'none' });
    var chk2 = ch(L, L, '۳۹۳ × ۱۱ + ۵ = ۴٬۳۲۸', { size: 20, bg: '#d3f9d8', fill: '#2b8a3e', stroke: 'none' });
    var tip = pc(L, L, 'چکِ سریع: خارج‌قسمت × مقسوم‌علیه + باقی‌مانده = مقسوم', TEAL, '#ebfbee', 16);
    return function (t, P, x) {
      var p = PPf(P, W); bd.set(x.clk);
      dv1.set(p(1, 'تقسیم اول', .5), '۵۲');
      chipAt(d1, 190, 290, cl(p(1, 'می‌شه ۵۲ باقی‌مانده ۷', .7) * 1.5 - .5)); pcoT(d1x, 190, 335, cl(p(1, 'بیست‌وپنج تقسیم بر نُه', .7) * 1.6 - .6));
      dv2.set(p(2, 'تقسیم دوم', .5), '۳۹۳');
      chipAt(d2, 560, 290, cl(p(2, 'می‌شه ۳۹۳ باقی‌مانده ۵', .7) * 1.5 - .5)); pcoT(d2x, 560, 335, cl(p(2, 'پایین میاریم هشت', .7) * 1.6 - .6));
      chipAt(chk, 220, 410, p(3, 'چکِ سریع', .6)); chipAt(chk2, 550, 410, cl(p(3, 'شما هم این چک', .7) * 2 - .6));
      pcoT(tip, 380, 460, cl(p(3, 'امتحان کنید', .8) * 1.3 - .3));
      thk(x, 1, 660, 190); bAt(bs, 660, 190, t, x, 0, W(0, 'عمودیِ کامل'));
    };
  };

  /* ───────── s15: ص۱۶ کار در کلاس ۱ — جمع و تفریق ستونی ───────── */
  A.addcol = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['کار در کلاس ۱ ص۱۶', 0, 0]], gap: 280, cs: 19, until: 0 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    var r1 = ch(L, L, '۳۰۲۴۰ + ۷۰۹۰۳ = ۱۰۱٬۱۴۳', { size: 23, bg: '#fff9db', fill: '#87510d', stroke: 'none' });
    var r1x = pc(L, L, 'از راست: ۳، ۴، یازده (ذخیره ۱)، صفر به‌علاوهٔ ذخیره، ده (ذخیره)، دو', SKY, '#e3fafc', 14);
    var r2 = ch(L, L, '۹۰٬۰۰۰ − ۲۵٬۰۰۰ = ۶۵٬۰۰۰', { size: 22, bg: '#d3f9d8', fill: '#2b8a3e', stroke: 'none' });
    var r3 = ch(L, L, '۸٬۰۴۰٬۰۰۰ − ۷۳۰٬۰۰۰ = ۷٬۳۱۰٬۰۰۰', { size: 22, bg: '#d3f9d8', fill: '#2b8a3e', stroke: 'none' });
    var bw = pc(L, L, 'قرض: هر واحد مرتبۀ بالا ده تا از این مرتبه است', TEAL, '#ebfbee', 16);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      chipAt(r1, 380, 190, p(1, 'جمع اول', .6)); pcoT(r1x, 380, 238, cl(p(1, 'یک ذخیره می‌ذاریم', .7) * 1.5 - .5));
      chipAt(r2, 220, 310, p(2, 'تفریق دوم', .55)); chipAt(r3, 550, 310, cl(p(2, 'تفریق سوم', .6) * 2 - .6));
      pcoT(txtE(L, 'قرض از میلیون: ۴۰ صدتا می‌شود ۱۴ صدتا', PNK, 15), 550, 360, cl(p(2, 'از میلیون قرض می‌گیریم', .7) * 1.5 - .5));
      pcoT(bw, 380, 420, cl(p(3, 'روش قرض رو مرور کنیم', .7)));
      pcoT(K.check(L, .9), 380, 465, cl(p(3, 'جواب سبز شد', .8) * 1.4 - .4));
      thk(x, shw, 660, 250); bAt(bs, 660, 250, t, x, 0, W(0, 'به‌دست بیارید'));
    };
  };

  /* ───────── s16: ص۱۶ کار در کلاس ۲ و ۳ — ضرب و تقسیم ───────── */
  A.muldiv = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['کار در کلاس ۲ و ۳ ص۱۶', 0, 0]], gap: 300, cs: 19, until: 0 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    var m1 = ch(L, L, '۴۳۰٬۰۰۰ × ۲۰۰ = ۸۶٬۰۰۰٬۰۰۰', { size: 21, bg: '#fff9db', fill: '#87510d', stroke: 'none' });
    var m2 = ch(L, L, '۸٬۰۰۰ × ۲٬۰۰۰ = ۱۶٬۰۰۰٬۰۰۰', { size: 21, bg: '#fff9db', fill: '#87510d', stroke: 'none' });
    var m3 = ch(L, L, '۸٬۰۲۰ × ۵۰ = ۴۰۱٬۰۰۰', { size: 21, bg: '#fff9db', fill: '#87510d', stroke: 'none' });
    var d1 = ch(L, L, '۸۰٬۰۰۰÷۴٬۰۰۰ = ۲۰', { size: 20, bg: '#d3f9d8', fill: '#2b8a3e', stroke: 'none' });
    var d2 = ch(L, L, '۹۰٬۰۰۰÷۳۰۰ = ۳۰۰', { size: 20, bg: '#d3f9d8', fill: '#2b8a3e', stroke: 'none' });
    var v1 = ch(L, L, '۸۰٬۰۰۰|۳۰٬۰۰۰: ۲ و باقی ۲۰٬۰۰۰', { size: 19, bg: '#e7f5ff', fill: '#1864ab', stroke: 'none' });
    var v2 = ch(L, L, '۷٬۰۰۰٬۰۰۰|۴٬۰۰۰٬۰۰۰: ۱ و باقی ۳٬۰۰۰٬۰۰۰', { size: 19, bg: '#e7f5ff', fill: '#1864ab', stroke: 'none' });
    var tip = pc(L, L, 'صفرها را بشمار؛ صدتاها را بشکن؛ خارج‌قسمت را بیاب', GRN, '#ebfbee', 16);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      chipAt(m1, 210, 170, p(1, 'ضرب اول', .55)); chipAt(m2, 550, 170, cl(p(1, 'ضرب دوم', .6) * 2 - .6));
      chipAt(m3, 210, 225, p(2, 'ضرب سوم', .55));
      chipAt(d1, 550, 225, cl(p(2, 'تقسیم‌ها', .6) * 2 - .5)); chipAt(d2, 550, 275, cl(p(2, 'نود تا صدتا', .7) * 2 - .8));
      chipAt(v1, 220, 330, p(3, 'تقسیم‌های عمودی', .55)); chipAt(v2, 550, 330, cl(p(3, 'خارج‌قسمت یکه', .7) * 2 - .6));
      pcoT(tip, 380, 400, cl(p(3, 'تقسیم تمام می‌شه', .8) * 1.3 - .3));
      pcoT(K.check(L, .9), 380, 450, cl(p(3, 'تقسیم تمام می‌شه', .8) * 1.5 - .5));
      thk(x, shw, 660, 250); bAt(bs, 660, 250, t, x, 0, W(0, 'به‌دست بیارید'));
    };
  };

  /* ───────── s17: ص۱۷ تمرین ۱ — صلیب‌های سه‌عددی ───────── */
  A.cross = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['تمرین ۱ ص۱۷: صلیب سه‌عددی', 0, 0]], gap: 300, cs: 19, until: 0 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    /* صلیب: خانهٔ وسط + بالا + پایین + چپ + راست */
    function sq(x, y) { var c = g(L); K.rr(c, x - 27, y - 27, 54, 54, 8, '#fff', '#7048e8', 3); op(c, 0); var t = T(c, 0, 1, '', { size: 26, ltr: true, w: 900, fill: INK }); return { g: c, t: t, set: function (a, s, col) { if (a <= 0) { op(c, 0); return; } op(c, cl(a * 3)); if (t.__s !== s) { t.__s = s; t.textContent = s; } t.setAttribute('fill', col || INK); op(t, cl(a * 3)); } }; }
    var up = sq(380, 175), mid = sq(380, 235), dn = sq(380, 295), lf = sq(316, 235), rt = sq(444, 235);
    var eq = pc(L, L, 'بالا + وسط + پایین: چپ + وسط + راست', TEAL, '#ebfbee', 16);
    var st80 = pc(L, L, '۸۰: وسط ۲۰ و هر چهار بازو ۳۰', GRN, '#ebfbee', 16);
    var st90 = pc(L, L, '۹۰: هر پنج خانه ۳۰', BLUE, '#e7f5ff', 16);
    var st100 = pc(L, L, '۱۰۰: وسط ۴۰ و بازوها ۳۰', ORA, '#fff4e6', 16);
    var alt = pc(L, L, 'جواب دیگه: حالت ۹۰ با وسط ۵۰ و بازوهای ۲۰', PNK, '#fff0f6', 15);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      var str = p(1, 'توی صلیب', .6);
      up.set(str, ''); mid.set(str, ''); dn.set(str, ''); lf.set(str, ''); rt.set(str, '');
      pcoT(eq, 380, 360, cl(str * 1.4 - .4));
      var s80 = p(2, 'حالت هشتاد', .5);
      up.set(cl(s80 * 2 - .3), '۳۰', BLUE); mid.set(cl(s80 * 2 - .6), '۲۰', PUR); dn.set(cl(s80 * 2 - .9), '۳۰', BLUE); lf.set(cl(s80 * 2 - 1.2), '۳۰', BLUE); rt.set(cl(s80 * 2 - 1.5), '۳۰', BLUE);
      pcoT(st80, 620, 180, cl(s80 * 1.5 - .4));
      var s90 = p(2, 'حالت نود', .5, .25);
      up.set(cl(s90 * 2 - .3), '۳۰', GRN); mid.set(cl(s90 * 2 - .6), '۳۰', GRN); dn.set(cl(s90 * 2 - .9), '۳۰', GRN); lf.set(cl(s90 * 2 - 1.2), '۳۰', GRN); rt.set(cl(s90 * 2 - 1.5), '۳۰', GRN);
      pcoT(st90, 620, 230, cl(s90 * 1.5 - .4));
      var s100 = p(3, 'حالت صد', .5);
      up.set(cl(s100 * 2 - .3), '۳۰', BLUE); mid.set(cl(s100 * 2 - .6), '۴۰', PUR); dn.set(cl(s100 * 2 - .9), '۳۰', BLUE); lf.set(cl(s100 * 2 - 1.2), '۳۰', BLUE); rt.set(cl(s100 * 2 - 1.5), '۳۰', BLUE);
      pcoT(st100, 620, 280, cl(s100 * 1.5 - .4));
      pcoT(alt, 620, 340, cl(p(3, 'جواب‌های دیگه‌ای هم هست', .7) * 1.4 - .4));
      thk(x, shw, 660, 190); bAt(bs, 660, 190, t, x, 0, W(0, 'سه حالت حل کنید'));
    };
  };

  /* ───────── s18: ص۱۷ تمرین ۲ و ۳ — عددها و الگوها ───────── */
  A.pattern = function (sv, cx) {
    var W = Wm(cx), bd = K.board(sv), L = g(sv);
    var thk = think(sv, L), bs = K.burst(L, 16);
    var e1 = ch(L, L, '۱۲ × ۱۰۰ + ۱ × ۱۰۰۰ = ۲٬۲۰۰', { size: 22, bg: '#e7f5ff', fill: '#1864ab', stroke: 'none' });
    var e2 = ch(L, L, '۱۷ × ۱۰۰ − ۵۰۰ = ۱٬۲۲۰', { size: 22, bg: '#e7f5ff', fill: '#1864ab', stroke: 'none' });
    var vals = ['۵٬۰۰۰٬۰۰۰', '۶٬۰۰۰٬۰۰۰', '۷٬۰۰۰٬۰۰۰', '۸٬۰۰۰٬۰۰۰', '۹٬۰۰۰٬۰۰۰', '۱۰٬۰۰۰٬۰۰۰'];
    var vl = vals.map(function (v, i) { return ch(L, L, v, { size: i < 3 ? 18 : 20, bg: i < 3 ? '#f8f9fa' : GOLD, fill: i < 3 ? '#495057' : '#5c3d00', stroke: 'none' }); });
    var plus = pc(L, L, 'هر قدم + ۱٬۰۰۰٬۰۰۰', ORA, '#fff4e6', 17);
    var word = pc(L, L, 'هشت میلیون، نه میلیون، ده میلیون', GRN, '#ebfbee', 17);
    var tip = pc(L, L, 'نکتهٔ الگوها: قدم ثابت را پیدا کن و ادامه بده', TEAL, '#ebfbee', 16);
    return function (t, P, x) {
      var p = PPf(P, W); bd.set(x.clk);
      chipAt(e1, 220, 150, p(1, 'سؤال اول', .6)); chipAt(e2, 550, 150, cl(p(1, 'سؤال دوم', .6) * 2 - .6));
      vl.forEach(function (e, i) { chipAt(e, 140 + i * 95, 265, p(2, 'الگوی اول', .55, i * .18)); });
      pcoT(plus, 380, 320, cl(p(2, 'هر قدم یه میلیون بیشتر', .7) * 1.4 - .4));
      pcoT(word, 380, 385, cl(p(3, 'الگوی دوم با واژه‌ها', .6) * 1.4 - .4));
      pcoT(tip, 380, 440, cl(p(3, 'نکتهٔ الگوها', .7)));
      pcoT(K.check(L, .9), 380, 485, cl(p(3, 'همون قدم رو ادامه بدید', .8) * 1.4 - .4));
      thk(x, 1, 660, 200); bAt(bs, 660, 200, t, x, 0, W(0, 'ادامه دهید'));
    };
  };

  /* ───────── s19: ص۱۷ تمرین ۴ — ضرب و تقسیم پایانی ───────── */
  A.final = function (sv, cx) {
    var W = Wm(cx), bd = K.board(sv), L = g(sv);
    var thk = think(sv, L), bs = K.burst(L, 16);
    var f1a = ch(L, L, '۳۷۱ × ۳ = ۱٬۱۱۳', { size: 17, bg: '#fff', fill: INK, stroke: '#ced4da' });
    var f1b = ch(L, L, '۳۷۱ × ۲۰ = ۷٬۴۲۰', { size: 17, bg: '#fff', fill: INK, stroke: '#ced4da' });
    var f1c = ch(L, L, '۳۷۱ × ۲۳ = ۸٬۵۳۳', { size: 22, bg: '#fff9db', fill: '#87510d', stroke: 'none' });
    var f2a = ch(L, L, '۲۴۱ × ۱۰۰ = ۲۴٬۱۰۰', { size: 17, bg: '#fff', fill: INK, stroke: '#ced4da' });
    var f2b = ch(L, L, '۲۴۱ × ۵ = ۱٬۲۰۵', { size: 17, bg: '#fff', fill: INK, stroke: '#ced4da' });
    var f2c = ch(L, L, '۲۴۱ × ۱۰۵ = ۲۵٬۳۰۵', { size: 22, bg: '#fff9db', fill: '#87510d', stroke: 'none' });
    var dv1 = ch(L, L, '۲۴۳۷÷۵۲ = ۴۶ و باقی ۴۵', { size: 21, bg: '#e7f5ff', fill: '#1864ab', stroke: 'none' });
    var dv2 = ch(L, L, '۱۴۲۸÷۲۳ = ۶۲ و باقی ۲', { size: 21, bg: '#e7f5ff', fill: '#1864ab', stroke: 'none' });
    var chk = ch(L, L, '۶۲ × ۲۳ + ۲ = ۱٬۴۲۸', { size: 20, bg: '#d3f9d8', fill: '#2b8a3e', stroke: 'none' });
    var tip = pc(L, L, 'عدد بزرگ‌تر را تجزیه کن؛ تقسیم را رقم‌به‌رقم جلو ببر', GRN, '#ebfbee', 16);
    return function (t, P, x) {
      var p = PPf(P, W); bd.set(x.clk);
      chipAt(f1a, 190, 155, p(1, 'سه ضربدر سیصد و هفتاد و یک', .6)); chipAt(f1b, 190, 200, cl(p(1, 'بیست ضربدر سیصد و هفتاد و یک', .7) * 2 - .7));
      chipAt(f1c, 190, 255, cl(p(1, 'جمع می‌کنیم', .7) * 2 - .9));
      chipAt(f2a, 560, 155, p(2, 'صد ضربدر دویست‌وچهل‌ویک', .6)); chipAt(f2b, 560, 200, cl(p(2, 'پنج ضربدر دویست‌وچهل‌ویک', .7) * 2 - .7));
      chipAt(f2c, 560, 255, cl(p(2, 'جمع', .7) * 2 - .9));
      chipAt(dv1, 220, 330, p(3, 'تقسیم اول', .6)); chipAt(dv2, 550, 330, p(4, 'تقسیم دوم', .55));
      chipAt(chk, 550, 385, cl(p(4, 'چک کنید', .7) * 2 - .5));
      pcoT(tip, 380, 445, cl(p(4, 'درسته', .8) * 1.3 - .3));
      thk(x, 1, 660, 210); bAt(bs, 660, 210, t, x, 0, W(0, 'انجام دهید'));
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
  return A;
});
