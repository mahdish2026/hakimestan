/*!
 * math-film/morur7/anim.js — پویانمایی صحنه‌های فیلم «مرور فصل ۷» (صص ۲۰۳–۲۰۷ ریاضی پنجم)
 * ابزارها: ../anim-kit.js → K.tools()
 * قاعده: هیچ چیز یکهو نه. نمودار خط‌شکسته نقطه‌به‌نقطه می‌آید و خط‌به‌خط وصل می‌شود، معادلهٔ میانگین قدم‌به‌قدم پر می‌شود،
 * نردبان عددها پله‌پله جمع می‌شود، زمین آسفالت خانه‌خانه پر می‌شود، میله‌های ثنا با شرط مرحلهٔ چهارم می‌آیند،
 * جدول غایب‌ها ستون‌به‌ستون میانگین را می‌سازد، جدول والیبال با هالهٔ ۱۲۰ و ۱۵۵ و دو میلهٔ میانگین مقایسه می‌شود،
 * کیسهٔ تیله چهار شرط را چهارترکیب نشان می‌دهد، گستردهٔ تاس وجه‌به‌وجه چهره می‌گیرد،
 * بازی خودروها ستون‌به‌ستون شمارش حالت‌ها را بالا می‌برد و ستون هفت هاله می‌گیرد، و پنل داده‌های زندهٔ جهانی ضربدر می‌شود.
 */
MATHFILM.anims(function (K) {
  'use strict';
  var C = K.C, g = K.g, S = K.S, T = K.T, at = K.at, op = K.op, pop = K.pop, cl = K.cl, eio = K.eio, eo = K.eo, lerp = K.lerp;
  var A = {};
  var TB = K.tools(), Wf = TB.Wf, ch = TB.ch, lab = TB.lab, bAt = TB.bAt, qs = TB.qs;
  var GOLD = '#ffd43b', BLUE = '#1c7ed6', ORA = '#f76707', GRN = '#2b8a3e', PNK = '#e64980', PUR = '#7048e8', RED = '#e03131', INK = '#343a40', TEAL = '#0ca678', SKY = '#1098ad';
  var RAD = Math.PI / 180;

  /* ───── هندسهٔ مشترک ───── */
  function pol(c, r, a) { return [c[0] + r * Math.cos(a * RAD), c[1] - r * Math.sin(a * RAD)]; }
  function f1(v) { return (+v).toFixed(1); }
  function f2(p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }
  function pathL(pts, z) { return 'M' + pts.map(f2).join(' L') + (z ? ' Z' : ''); }
  function Wm(cx) { var W = Wf(cx), m = {}; return function (i, n, off) { var k = i + '|' + n + '|' + (off || 0); if (!(k in m)) m[k] = W(i, n, off); return m[k]; }; }
  function PPf(P, W) { return function (i, typeof_n, d, dl) { return P(i, typeof_n === 'string' ? W(i, typeof_n, 0) : (typeof_n || 0), d, dl); }; }
  function out(p, o) { return o == null ? 0 : typeof o === 'number' ? p(o, 0, .5) : p(o[0], o[1], .5, o[2] || 0); }
  function put(e, x, y, a) { if (a <= 0) { op(e, 0); return; } at(e, x, y, .6 + .4 * eo(cl(a))); op(e, cl(a * 2)); }
  function ln(p, col, w, dash) { var e = S(p, 'line', { stroke: col || INK, 'stroke-width': w || 4, 'stroke-linecap': 'round', 'stroke-dasharray': dash || null }); op(e, 0); return e; }
  function lnSet(e, a, x1, y1, x2, y2) { if (a <= 0) { op(e, 0); return; } op(e, 1); var u = eio(a); e.setAttribute('x1', x1); e.setAttribute('y1', y1); e.setAttribute('x2', lerp(x1, x2, u).toFixed(1)); e.setAttribute('y2', lerp(y1, y2, u).toFixed(1)); }
  function poly(p, col, fill, w, dash) {
    var c = g(p), f = S(c, 'path', { fill: fill || 'none' }), s = S(c, 'path', { fill: 'none', stroke: col, 'stroke-width': w || 4, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }); op(c, 0);
    return { g: c, f: f, s: s, set: function (aS, pts, aF, fd) {
      if (aS <= 0 || fd === 0 || !pts) { op(c, 0); return; } op(c, fd == null ? 1 : fd);
      s.setAttribute('d', pathL(pts, true)); f.setAttribute('d', pathL(pts, true));
      if (dash) { s.setAttribute('stroke-dasharray', dash); op(s, cl(aS * 2)); } else { s.removeAttribute('stroke-dasharray'); op(s, 1); }
      op(f, aF == null ? (aS >= 1 ? 1 : 0) : aF);
    } };
  }
  function eqc(sv, p, s, col, sz) { return ch(sv, p, '\u200E' + String(s).replace(/؟/g, '\u200E؟\u200E'), { size: sz || 19, bg: '#fff', fill: col || INK, stroke: col || '#ced4da' }); }
  function pc(sv, p, s, col, bg, sz) { return lab(sv, p, s, { size: sz || 17, bg: bg || '#fff', fill: col || INK, stroke: col || '#ced4da' }); }
  function chipAt(el, x, y, a, o2) { pop(el, x, y, cl(a) * (o2 == null ? 1 : 1 - cl(o2))); }
  function tick(p, s) { return K.check(p, s || .8); }
  function think(sv, L) { var q = K.qmark(L, L); return function (x, sh, X, Y) { pop(q, X || 620, Y || 300, (x.wait ? 1 : 0) * sh); }; }
  function txtE(p, s, col, size) { var e = T(p, 0, 0, s, { size: size || 17, w: 900, fill: col || INK, stroke: '#fff', sw: 4 }); op(e, 0); return e; }
  function pcoT(e, x, y, a) { at(e, x, y); op(e, cl(a)); }
  function faNum(v) { return String(v).replace(/[0-9]/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'[d]; }); }
  function halo(p, col, w) { var e = S(p, 'path', { fill: 'none', stroke: col || GOLD, 'stroke-width': w || 10, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', opacity: 0 }); op(e, 0); return e; }
  function haloSet(e, d, a) { if (a <= 0) { op(e, 0); return; } if (e.__d !== d) { e.__d = d; e.setAttribute('d', d); } op(e, a); }
  function bar(L, col) {
    var c = g(L), f = S(c, 'rect', { width: 36, rx: 5, fill: col, stroke: '#fff', 'stroke-width': 2 }); op(c, 0);
    return { g: c, set: function (a, x, h, y0) { if (a <= 0) { op(c, 0); return; } op(c, a); var hh = Math.max(2, h * eio(cl(a))); f.setAttribute('x', x - 18); f.setAttribute('height', hh.toFixed(1)); f.setAttribute('y', (y0 - hh).toFixed(1)); } };
  }
  function dot(L, col, x, y) { var c = g(L); S(c, 'circle', { cx: x, cy: y, r: 8, fill: col, stroke: '#fff', 'stroke-width': 2.5 }); op(c, 0); return c; }
  function facec(p, x, y, r, kind, col) {
    var c = g(p); S(c, 'circle', { cx: x, cy: y, r: r, fill: col || '#ffe066', stroke: '#e8590c', 'stroke-width': 2.5 });
    var eye = { stroke: INK, 'stroke-width': 3, 'stroke-linecap': 'round' };
    S(c, 'line', Object.assign({ x1: x - r * .45, y1: y - r * .3, x2: x - r * .18, y2: y - r * .3 }, eye));
    S(c, 'line', Object.assign({ x1: x + r * .18, y1: y - r * .3, x2: x + r * .45, y2: y - r * .3 }, eye));
    var my = y + r * .28, sw = r * .5;
    var m = S(c, 'path', { fill: 'none', stroke: INK, 'stroke-width': 3.5, 'stroke-linecap': 'round' });
    if (kind === 'h') m.setAttribute('d', 'M' + f2([x - sw, my - 4]) + ' Q' + f2([x, my + 10]) + ' ' + f2([x + sw, my - 4]));
    else if (kind === 's') m.setAttribute('d', 'M' + f2([x - sw, my + 2]) + ' L' + f2([x + sw, my + 2]));
    else m.setAttribute('d', 'M' + f2([x - sw, my + 8]) + ' Q' + f2([x, my - 6]) + ' ' + f2([x + sw, my + 8]));
    op(c, 0); return c;
  }

  /* ───────── s00: شروع فیلم ───────── */
  A.intro = function (sv, cx) {
    var W = Wm(cx), bd = K.board(sv);
    var rib = g(sv); K.rr(rib, -180, -44, 360, 88, 44, C.teal); T(rib, 0, 2, 'مرور فصل ۷', { size: 38, fill: '#fff', w: 900 });
    var chp = g(sv); K.rr(chp, -280, -22, 560, 44, 22, GOLD); T(chp, 0, 1, 'ریاضی پنجم · فصل ۷: آمار و احتمال · صفحه‌های ۲۰۳ تا ۲۰۷', { size: 19, fill: '#5c3d00', w: 900 });
    var cards = [];
    [['نمودارها و جدول‌ها', '#a5d8ff'], ['میانگین', '#b2f2bb'], ['احتمال', '#ffec99']].forEach(function (q, i) {
      var c = g(sv); K.rr(c, -100, -26, 200, 52, 14, q[1], '#e8590c', 2); T(c, 0, 2, q[0], { size: 17, w: 900, fill: INK, raw: true }); op(c, 0); cards.push(c);
    });
    var note = K.card(sv, sv, 380, 120, { fill: '#fff', stroke: C.teal });
    T(note, 0, -24, 'اول خودت فکر کن', { size: 26, w: 900, raw: true }); T(note, 0, 26, 'جوابت را بنویس؛ بعد ادامه را بزن', { size: 18, w: 900, fill: INK, raw: true });
    return function (t, P, x) {
      var p = PPf(P, W); bd.set(x.clk);
      pop(rib, 380, 165, p(0, 0, .8));
      pop(chp, 380, 235, p(0, 0, .8, .1));
      cards.forEach(function (c, i) { pop(c, 160 + i * 220, 300, p(1, 'سه تا یادگاری داریم', .7, i * .15)); });
      pcoT(txtE(sv, 'بازی عادلانه = شانسِ همه مساوی', TEAL, 19), 380, 385, p(2, 'عادلانه', .9));
      pop(note, 280, 460, p(3, 'دکمهٔ ادامه', .7));
    };
  };

  /* ───────── s01: فرهنگ نوشتن ۱ — نمودار خط شکسته ───────── */
  A.freq = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['فرهنگ نوشتن ۱: نمودار خط شکسته', 0, W(0, 'خطّ شکسته')]], gap: 290, cs: 19 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    /* محورها */
    var ax = g(L); op(ax, 0);
    S(ax, 'line', { x1: 90, y1: 130, x2: 90, y2: 400, stroke: INK, 'stroke-width': 3.5, 'stroke-linecap': 'round' });
    S(ax, 'line', { x1: 90, y1: 400, x2: 560, y2: 400, stroke: INK, 'stroke-width': 3.5, 'stroke-linecap': 'round' });
    /* سه نقطهٔ دما: صبح ۷، ظهر ۱۴، عصر ۱۰ — مقیاس ۱ درجه=۱۸px از کف ۴۰۰ */
    var P1 = [170, 400 - 7 * 18], P2 = [320, 400 - 14 * 18], P3 = [470, 400 - 10 * 18];
    var d1 = dot(L, ORA, P1[0], P1[1]), d2 = dot(L, RED, P2[0], P2[1]), d3 = dot(L, SKY, P3[0], P3[1]);
    var l1 = ln(L, ORA, 5), l2 = ln(L, RED, 5);
    var n1 = pc(L, L, 'صبح: ۷ درجه', ORA, '#fff4e6', 14), n2 = pc(L, L, 'ظهر: ۱۴ درجه', RED, '#fff5f5', 14), n3 = pc(L, L, 'عصر: ۱۰ درجه', SKY, '#e3fafc', 14);
    var ex = ['قدّ من در ۶ ماه', 'وزن توله‌سگ', 'قیمت کالا در هفته‌ها', 'امتیازهای هفتگی تیم'].map(function (s, i) {
      var c = g(L); K.rr(c, -110, -20, 220, 40, 10, ['#d0ebff', '#ffec99', '#d3f9d8', '#ffd8a8'][i], '#e8590c', 2); T(c, 0, 2, s, { size: 14, w: 900, fill: INK, raw: true }); op(c, 0); return c;
    });
    var warn = pc(L, L, 'دادهٔ بدون زمان؟ نمودار شکسته نه؛ ستونی یا دایره‌ای', PNK, '#fff0f6', 15);
    var tk = tick(L, .9);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      pcoT(txtE(L, 'خط شکسته: نقاط را با خط راست به هم وصل می‌کند', TEAL, 16), 330, 105, p(0, 0, .7));
      op(ax, cl(p(1, 'خط راست', .8)));
      put(d1, P1[0], P1[1], p(2, 'صبح هفت درجه', .7));
      lnSet(l1, cl(p(2, 'صبح هفت درجه', .7) * 1.6 - .6), P1[0], P1[1], P2[0], P2[1]);
      put(d2, P2[0], P2[1], p(2, 'ظهر چهارده درجه', .7, .2));
      lnSet(l2, cl(p(2, 'عصر ده درجه', .7) * 1.6 - .6), P2[0], P2[1], P3[0], P3[1]);
      put(d3, P3[0], P3[1], p(2, 'عصر ده درجه', .7, .35));
      pcoT(n1, P1[0] + 52, P1[1] - 22, cl(p(2, 'صبح هفت درجه', .7) * 1.8 - .8));
      pcoT(n2, P2[0] + 55, P2[1] - 22, cl(p(2, 'ظهر چهارده درجه', .7) * 1.8 - .8));
      pcoT(n3, P3[0] + 52, P3[1] + 28, cl(p(2, 'عصر ده درجه', .7) * 1.8 - .8));
      ex.forEach(function (c, i) { pop(c, 640, 170 + i * 55, cl(p(3, 'مثال‌های دیگه', .8) * 4 - i)); });
      pcoT(warn, 620, 405, cl(p(4, 'ستونی یا دایره‌ای', .85) * 1.5 - .5));
      pcoT(tk, 620, 460, cl(p(4, 'ستونی یا دایره‌ای', .85) * 1.7 - .7));
      thk(x, shw, 640, 260); bAt(bs, 620, 460, t, x, 4, W(4, 'ستونی یا دایره‌ای'));
    };
  };

  /* ───────── s02: فرهنگ نوشتن ۲ — تعریف میانگین ───────── */
  A.avgdef = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['فرهنگ نوشتن ۲: میانگین', 0, W(0, 'میانگین')]], gap: 290, cs: 19 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    var fEq = eqc(L, L, 'میانگین = جمعِ همهٔ عددها ÷ تعدادشان', BLUE, 20);
    var m = [18, 16, 20];
    var B = m.map(function (v, i) { var b = bar(L, '#b2f2bb'); return { b: b, v: v }; });
    var sE = eqc(L, L, '۱۸ + ۱۶ + ۲۰ = ۵۴', INK, 19);
    var dE = eqc(L, L, '۵۴ ÷ ۳ = ۱۸', GRN, 22);
    var nE = pc(L, L, 'یعنی اگر سه نمره مساوی می‌شد، هر کدام ۱۸ می‌شد', TEAL, '#ebfbee', 15);
    var rg = pc(L, L, 'چک: میانگین همیشه بین کوچک‌ترین و بزرگ‌ترین عدد است', ORA, '#fff4e6', 15);
    var tk = tick(L, .9);
    var hi = halo(L, GOLD, 9);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      pcoT(txtE(L, 'میانگین یعنی سهمِ مساویِ هر کس', TEAL, 17), 300, 110, p(1, 'سهمِ مساویِ هر کس', .8) * 1.6 - .6);
      pcoT(fEq, 580, 165, cl(p(1, 'سهمِ مساویِ هر کس', .8) * 2 - 1));
      B.forEach(function (q, i) {
        q.b.set(cl(p(2, 'هجده به‌علاوهٔ شانزده', .8) * 3 - i), 110 + i * 70, q.v * 6, 330);
        pcoT(pc(L, L, faNum(q.v), INK, '#fff', 14), 110 + i * 70, 350, cl(p(2, 'هجده به‌علاوهٔ شانزده', .8) * 3 - i));
      });
      pcoT(sE, 180, 390, cl(p(2, 'پنجاه‌وچهار', .85) * 1.4 - .4));
      haloSet(hi, 'M' + f2([430, 408]) + ' L' + f2([700, 408]) + ' L' + f2([700, 448]) + ' L' + f2([430, 448]) + ' Z', cl(p(2, 'پنجاه‌وچهار تقسیم بر سه', .85) * 1.6 - .6));
      pcoT(dE, 565, 428, cl(p(2, 'پنجاه‌وچهار تقسیم بر سه', .85) * 1.6 - .6));
      pcoT(nE, 560, 380, cl(p(2, 'پنجاه‌وچهار تقسیم بر سه', .85) * 2.2 - 1.2));
      pcoT(rg, 240, 460, cl(p(3, 'بین کوچک‌ترین و بزرگ‌ترین', .85) * 1.5 - .5));
      pcoT(tk, 620, 460, cl(p(3, 'بین کوچک‌ترین و بزرگ‌ترین', .85) * 1.7 - .7));
      thk(x, shw, 640, 260); bAt(bs, 240, 460, t, x, 3, W(3, 'بین کوچک‌ترین و بزرگ‌ترین'));
    };
  };

  /* ───────── s03: تمرین ۱ — پنج عدد با میانگین ۱۲ ───────── */
  A.p5avg = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['تمرین ۱: پنج عدد با میانگین ۱۲', 0, W(0, 'پنج تا عدد')]], gap: 290, cs: 19 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    var eq = eqc(L, L, '۱۲ × ۵ = ۶۰ (مجموع لازم)', BLUE, 21);
    var lad = ['۱۰', '۱۱', '۱۲', '۱۳', '۱۴'].map(function (s, i) {
      var c = g(L); K.rr(c, -44, -30, 88, 60, 12, '#d3f9d8', '#2b8a3e', 2.5); T(c, 0, 2, s, { size: 22, w: 900, fill: GRN, raw: true }); op(c, 0); return c;
    });
    var ladS = pc(L, L, 'جمع: ۱۰+۱۱+۱۲+۱۳+۱۴ = ۶۰', GRN, '#ebfbee', 15);
    var eql = ['۱۲', '۱۲', '۱۲', '۱۲', '۱۲'].map(function (s, i) {
      var c = g(L); K.rr(c, -44, -30, 88, 60, 12, '#ffec99', '#e8590c', 2.5); T(c, 0, 2, s, { size: 22, w: 900, fill: '#9a6d00', raw: true }); op(c, 0); return c;
    });
    var eqlS = pc(L, L, 'پنج تا دوازده: ۱۲×۵ = ۶۰', '#9a6d00', '#fff9db', 15);
    var irr = ['۸', '۱۲', '۱۵', '۱۰', '۱۵'].map(function (s, i) {
      var c = g(L); K.rr(c, -44, -30, 88, 60, 12, '#d0ebff', '#1c7ed6', 2.5); T(c, 0, 2, s, { size: 22, w: 900, fill: BLUE, raw: true }); op(c, 0); return c;
    });
    var irrS = pc(L, L, '۸+۱۲+۱۵+۱۰+۱۵ = ۶۰', BLUE, '#e7f5ff', 15);
    var note = pc(L, L, 'جواب بی‌شمار است؛ فقط جمع باید ۶۰ باشد', PUR, '#f3f0ff', 15);
    var tk = tick(L, .9);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      pcoT(eq, 210, 130, cl(p(1, 'دوازده ضربدر پنج', .8) * 1.5 - .5));
      lad.forEach(function (c, i) { pop(c, 100 + i * 100, 215, cl(p(2, 'نردبانی', .85) * 5 - i)); });
      pcoT(ladS, 300, 275, cl(p(2, 'نردبانی', .85) * 2 - 1));
      eql.forEach(function (c, i) { pop(c, 100 + i * 100, 330, cl(p(3, 'پنج تا دوازده', .85) * 5 - i)); });
      pcoT(eqlS, 300, 385, cl(p(3, 'پنج تا دوازده', .85) * 2 - 1));
      irr.forEach(function (c, i) { pop(c, 100 + i * 100, 445, cl(p(4, 'نامنظم', .85) * 5 - i)); });
      pcoT(irrS, 300, 495, cl(p(4, 'نامنظم', .85) * 2 - 1));
      pcoT(note, 560, 170, cl(p(5, 'بی‌شمایه', .85) * 1.5 - .5));
      pcoT(tk, 620, 240, cl(p(5, 'بی‌شمایه', .85) * 1.7 - .7));
      thk(x, shw, 640, 300); bAt(bs, 620, 240, t, x, 5, W(5, 'بی‌شمایه'));
    };
  };

  /* ───────── s04: تمرین ۲ — سه عدد متوالی با میانگین ۱۵ ───────── */
  A.consec = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['تمرین ۲: سه عدد متوالی با میانگین ۱۵', 0, W(0, 'متوالی')]], gap: 290, cs: 19 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    var st = ['۱۴', '۱۵', '۱۶'].map(function (s, i) {
      var c = g(L); K.rr(c, -52, -36, 104, 72, 14, i === 1 ? '#ffec99' : '#d3f9d8', i === 1 ? '#e8590c' : '#2b8a3e', 3); T(c, 0, 2, s, { size: 26, w: 900, fill: i === 1 ? '#9a6d00' : GRN, raw: true }); op(c, 0); return c;
    });
    var mid = pc(L, L, 'عدد وسط = خودِ میانگین', ORA, '#fff4e6', 16);
    var pl = pc(L, L, '۱۴ یک پله پایین، ۱۶ یک پله بالا → همدیگر را جبران می‌کنند', TEAL, '#ebfbee', 14);
    var eq = eqc(L, L, '۱۴ + ۱۵ + ۱۶ = ۴۵ ، ۴۵ ÷ ۳ = ۱۵', GRN, 21);
    var ex = ['۱۸', '۱۹', '۲۰', '۲۱', '۲۲'].map(function (s, i) {
      var c = g(L); K.rr(c, -40, -26, 80, 52, 10, '#d0ebff', '#1c7ed6', 2); T(c, 0, 2, s, { size: 19, w: 900, fill: BLUE, raw: true }); op(c, 0); return c;
    });
    var exS = pc(L, L, 'پنج عدد متوالی با میانگین ۲۰: وسطِ‌شان ۲۰ است', BLUE, '#e7f5ff', 14);
    var tk = tick(L, .9);
    var hi = halo(L, GOLD, 9);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      st.forEach(function (c, i) { pop(c, 170 + i * 120, 190, cl(p(1, 'عددِ وسط دقیقاً خودِ میانگینه', .8) * 3 - i)); });
      haloSet(hi, 'M' + f2([170 + 1 * 120 - 60, 148]) + ' L' + f2([170 + 1 * 120 + 60, 148]) + ' L' + f2([170 + 1 * 120 + 60, 232]) + ' L' + f2([170 + 1 * 120 - 60, 232]) + ' Z', cl(p(1, 'عددِ وسط دقیقاً خودِ میانگینه', .8) * 1.8 - .8));
      pcoT(mid, 170, 265, cl(p(1, 'عددِ وسط دقیقاً خودِ میانگینه', .8) * 2 - 1));
      pcoT(pl, 210, 310, cl(p(1, 'عددِ وسط دقیقاً خودِ میانگینه', .8) * 2.6 - 1.6));
      pcoT(eq, 470, 190, cl(p(2, 'چهل‌وپنج تقسیم بر سه', .85) * 1.5 - .5));
      ex.forEach(function (c, i) { pop(c, 420 + i * 92, 280, cl(p(3, 'هجده، نوزده، بیست', .85) * 5 - i)); });
      pcoT(exS, 520, 340, cl(p(3, 'هجده، نوزده، بیست', .85) * 1.6 - .6));
      pcoT(tk, 560, 420, cl(p(3, 'هجده، نوزده، بیست', .85) * 1.8 - .8));
      thk(x, shw, 640, 420); bAt(bs, 560, 420, t, x, 3, W(3, 'هجده، نوزده، بیست'));
    };
  };

  /* ───────── s05: تمرین ۳ — آسفالت کوچه ───────── */
  A.asphalt = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['تمرین ۳: آسفالت کوچه', 0, W(0, 'آسفالت')]], gap: 290, cs: 19 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    /* زمین ۱۰۰×۵: ۱۰ ستون × ۲ ردیف خانه */
    var CELLS = [];
    for (var r = 0; r < 2; r++) for (var c = 0; c < 10; c++) {
      var cc = g(L); S(cc, 'rect', { x: 90 + c * 42, y: 165 + r * 42, width: 40, height: 40, rx: 6, fill: '#ffe8cc', stroke: '#e8590c', 'stroke-width': 2 }); op(cc, 0); CELLS.push(cc);
    }
    var aEq = eqc(L, L, '۱۰۰ × ۵ = ۵۰۰ مترمربع', BLUE, 21);
    var cv = eqc(L, L, '۴۰ تُن = ۴۰٬۰۰۰ کیلوگرم', ORA, 20);
    var dEq = eqc(L, L, '۴۰٬۰۰۰ ÷ ۵۰۰ = ۸۰ کیلوگرم', GRN, 22);
    var chk = pc(L, L, 'چک منطقی: ۸۰ کیلوگرم برای لایهٔ آسفالت منطقی است', TEAL, '#ebfbee', 15);
    var tk = tick(L, .9);
    var hi = halo(L, GOLD, 9);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      pcoT(txtE(L, 'گام اول: مساحت کوچه', TEAL, 16), 240, 130, p(1, 'صد ضربدر پنج', .8) * 1.6 - .6);
      CELLS.forEach(function (c, i) { op(c, cl(p(1, 'صد ضربدر پنج', .8) * 20 - i)); });
      pcoT(aEq, 560, 180, cl(p(1, 'صد ضربدر پنج', .8) * 1.5 - .5));
      pcoT(cv, 560, 250, cl(p(2, 'هر تُن هزار کیلوگرمه', .8) * 1.5 - .5));
      haloSet(hi, 'M' + f2([430, 415]) + ' L' + f2([720, 415]) + ' L' + f2([720, 460]) + ' L' + f2([430, 460]) + ' Z', cl(p(3, 'می‌شه هشتاد', .85) * 1.6 - .6));
      pcoT(dEq, 575, 320, cl(p(3, 'می‌شه هشتاد', .85) * 1.5 - .5));
      pcoT(chk, 300, 480, cl(p(4, 'چکِ منطقی', .85) * 1.5 - .5));
      pcoT(tk, 620, 480, cl(p(4, 'چکِ منطقی', .85) * 1.7 - .7));
      thk(x, shw, 640, 430); bAt(bs, 620, 480, t, x, 4, W(4, 'چکِ منطقی'));
    };
  };

  /* ───────── s06: تمرین ۴ — امتیازهای ثنا ───────── */
  A.sana = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['تمرین ۴: امتیازهای ثنا', 0, W(0, 'ثنا')]], gap: 290, cs: 19 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    var vals = [18, 15, 27, 20];
    var B = vals.map(function () { return bar(L, '#a5d8ff'); });
    var vE = vals.map(function (v, i) { return pc(L, L, faNum(v), BLUE, '#e7f5ff', 15); });
    var sE = eqc(L, L, '۱۸ + ۱۵ + ۲۷ = ۶۰ ، ۶۰ ÷ ۳ = ۲۰', INK, 19);
    var s4 = eqc(L, L, '۸۰ ÷ ۴ = ۲۰ (میانگین همان ۲۰ ماند)', GRN, 20);
    var why = pc(L, L, 'عددی که خودِ میانگین باشد، تعادل را به هم نمی‌زند', PUR, '#f3f0ff', 15);
    var tk = tick(L, .9);
    var hi = halo(L, GOLD, 9);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      pcoT(txtE(L, 'سه مرحلهٔ مسابقه، بعد مرحلهٔ چهارم', TEAL, 16), 260, 115, p(0, 0, .7));
      B.forEach(function (b, i) {
        var a = i < 3 ? cl(p(1, 'هجده به‌علاوهٔ پانزده', .8) * 3 - i) : cl(p(2, 'مرحلهٔ چهارم هم بیست', .85) * 1.6 - .6);
        b.set(a, 130 + i * 110, vals[i] * 6.5, 330);
        pcoT(vE[i], 130 + i * 110, 350, a);
      });
      pcoT(pc(L, L, 'مرحلهٔ ۱', INK, '#fff', 12), 130, 375, cl(p(1, 'هجده به‌علاوهٔ پانزده', .8)));
      pcoT(pc(L, L, 'مرحلهٔ ۴', INK, '#fff', 12), 460, 375, cl(p(2, 'مرحلهٔ چهارم هم بیست', .85)));
      pcoT(sE, 570, 175, cl(p(1, 'شصت تقسیم بر سه', .85) * 1.5 - .5));
      haloSet(hi, 'M' + f2([430, 412]) + ' L' + f2([720, 412]) + ' L' + f2([720, 455]) + ' L' + f2([430, 455]) + ' Z', cl(p(2, 'هشتاد تقسیم بر چهار', .85) * 1.6 - .6));
      pcoT(s4, 575, 433, cl(p(2, 'هشتاد تقسیم بر چهار', .85) * 1.6 - .6));
      pcoT(why, 250, 480, cl(p(3, 'تعادل رو به هم نمی‌زنه', .85) * 1.5 - .5));
      pcoT(tk, 600, 480, cl(p(3, 'تعادل رو به هم نمی‌زنه', .85) * 1.7 - .7));
      thk(x, shw, 640, 270); bAt(bs, 250, 480, t, x, 3, W(3, 'تعادل رو به هم نمی‌زنه'));
    };
  };

  /* ───────── s07: تمرین ۵ — غایب‌های کلاس مینا ───────── */
  A.absent = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['تمرین ۵: غایب‌های هفتهٔ مینا', 0, W(0, 'مینا')]], gap: 290, cs: 19 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    var days = ['شنبه', 'یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه'], vals = [0, 1, 0, 3, 1];
    var heads = days.map(function (d, i) {
      var c = g(L); K.rr(c, -50, -19, 100, 38, 9, '#ffd8a8', '#e8590c', 2); T(c, 0, 2, d, { size: 13, w: 900, fill: INK, raw: true }); op(c, 0); return c;
    });
    var marks = vals.map(function (v, i) {
      var arr = [];
      for (var j = 0; j < Math.max(1, v); j++) {
        var c = g(L);
        if (v === 0) { T(c, 0, 0, '۰', { size: 20, w: 900, fill: '#adb5bd', raw: true }); }
        else S(c, 'circle', { cy: 0, r: 10, fill: PNK, stroke: '#fff', 'stroke-width': 2 });
        op(c, 0); arr.push(c);
      }
      return arr;
    });
    var sums = ['۰', '۱', '۱', '۴', '۵'].map(function (s) { return pc(L, L, s, BLUE, '#e7f5ff', 15); });
    var tot = eqc(L, L, 'جمع = ۵ ، ۵ ÷ ۵ روز = ۱', GRN, 21);
    var ob = pc(L, L, 'میانگین فراز و نشیب را یک عدد آرام می‌کند: ۱ نفر در روز', TEAL, '#ebfbee', 15);
    var tk = tick(L, .9);
    var hi = halo(L, GOLD, 9);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      heads.forEach(function (c, i) { pop(c, 110 + i * 108, 165, cl(p(1, 'شنبه صفر', .8) * 5 - i)); });
      marks.forEach(function (arr, i) { arr.forEach(function (c, j) { op(c, cl(p(1, 'شنبه صفر', .8) * 5 - i)); at(c, 110 + i * 108, 205 + j * 26); }); });
      sums.forEach(function (e, i) { pcoT(e, 110 + i * 108, 295, cl(p(2, 'به‌علاوهٔ سه، چهار', .85) * 5 - i)); });
      haloSet(hi, 'M' + f2([400, 320]) + ' L' + f2([690, 320]) + ' L' + f2([690, 365]) + ' L' + f2([400, 365]) + ' Z', cl(p(2, 'پنج تقسیم بر پنج', .85) * 1.6 - .6));
      pcoT(tot, 545, 342, cl(p(2, 'پنج تقسیم بر پنج', .85) * 1.6 - .6));
      pcoT(ob, 300, 430, cl(p(3, 'عددِ آروم', .85) * 1.5 - .5));
      pcoT(tk, 620, 430, cl(p(3, 'عددِ آروم', .85) * 1.7 - .7));
      thk(x, shw, 640, 400); bAt(bs, 300, 430, t, x, 3, W(3, 'عددِ آروم'));
    };
  };

  /* ───────── s08: تمرین ۶ — میانگین عددهای اعشاری ───────── */
  A.decavg = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['تمرین ۶: میانگین اعشاری', 0, W(0, 'عددها')]], gap: 290, cs: 19 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    var rows = ['۰٫۷', '۱٫۱', '۷٫۲', '۳٫۵'].map(function (s, i) {
      var c = g(L); K.rr(c, -70, -22, 140, 44, 10, '#d0ebff', '#1c7ed6', 2); T(c, 0, 2, s, { size: 19, w: 900, fill: BLUE, raw: true }); op(c, 0); return c;
    });
    var s1 = eqc(L, L, '۰٫۷ + ۱٫۱ = ۱٫۸ ،  + ۷٫۲ = ۹', INK, 19);
    var s2 = eqc(L, L, '۹ + ۳٫۵ = ۱۲٫۵', INK, 19);
    var dEq = eqc(L, L, '۱۲٫۵ ÷ ۴ = ۳٫۱۲۵', GRN, 22);
    var tip = pc(L, L, 'ترفند: عددها را ستونی بنویس و ممیزها را زیر هم بگذار', ORA, '#fff4e6', 15);
    var tk = tick(L, .9);
    var hi = halo(L, GOLD, 9);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      rows.forEach(function (c, i) { pop(c, 130, 165 + i * 62, cl(p(1, 'صفر و هفت‌دهم به‌علاوهٔ', .8) * 4 - i)); });
      pcoT(s1, 430, 200, cl(p(1, 'می‌شه نه کامل', .85) * 1.5 - .5));
      pcoT(s2, 430, 260, cl(p(2, 'دوازده و پنج‌دهم', .85) * 1.5 - .5));
      pcoT(dEq, 500, 340, cl(p(2, 'سه ممیز یک‌دوپنج', .85) * 1.5 - .5));
      haloSet(hi, 'M' + f2([370, 312]) + ' L' + f2([660, 312]) + ' L' + f2([660, 368]) + ' L' + f2([370, 368]) + ' Z', cl(p(2, 'سه ممیز یک‌دوپنج', .85) * 1.6 - .6));
      pcoT(tip, 300, 440, cl(p(3, 'زیر هم بذار', .85) * 1.5 - .5));
      pcoT(tk, 620, 440, cl(p(3, 'زیر هم بذار', .85) * 1.7 - .7));
      thk(x, shw, 640, 380); bAt(bs, 300, 440, t, x, 3, W(3, 'زیر هم بذار'));
    };
  };

  /* ───────── s09: تمرین ۷ — قدهای دو تیم والیبال ───────── */
  A.volley = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['تمرین ۷: قدهای دو تیم', 0, W(0, 'والیبال')]], gap: 290, cs: 19 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    var AZ = [140, 155, 130, 125, 125, 135], FJ = [120, 145, 145, 140, 150, 140];
    var azH = pc(L, L, 'مدرسهٔ آزادی', BLUE, '#e7f5ff', 14), fjH = pc(L, L, 'مدرسهٔ فجر', ORA, '#fff4e6', 14);
    var azC = AZ.map(function (v) { return pc(L, L, faNum(v), BLUE, '#e7f5ff', 14); });
    var fjC = FJ.map(function (v) { return pc(L, L, faNum(v), ORA, '#fff4e6', 14); });
    var h120 = halo(L, RED, 8), h155 = halo(L, GOLD, 8);
    var azB = bar(L, '#a5d8ff'), fjB = bar(L, '#ffc078');
    var azE = eqc(L, L, 'آزادی: ۸۱۰ ÷ ۶ = ۱۳۵', BLUE, 18);
    var fjE = eqc(L, L, 'فجر: ۸۴۰ ÷ ۶ = ۱۴۰', ORA, 18);
    var cmp = pc(L, L, 'فجر ۱۴۰ > آزادی ۱۳۵؛ با اینکه بلندترینِ جدول در آزادی بود!', GRN, '#ebfbee', 15);
    var les = pc(L, L, 'میانگین با همهٔ عددها ساخته می‌شود؛ یک عددِ تنهایی معنای کل را نمی‌دهد', TEAL, '#ebfbee', 15);
    var tk = tick(L, .9);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      pcoT(txtE(L, 'جدول قدها (سانتی‌متر)', TEAL, 16), 220, 110, p(1, 'از جدول می‌خونیم', .8) * 1.6 - .6);
      pcoT(azH, 100, 148, cl(p(1, 'مدرسهٔ آزادی', .8) * 1.6 - .6));
      azC.forEach(function (e, i) { pcoT(e, 250 + i * 62, 148, cl(p(1, 'مدرسهٔ آزادی', .8) * 1.8 - .8 - i * .05)); });
      pcoT(fjH, 100, 200, cl(p(1, 'مدرسهٔ فجر', .8) * 1.6 - .6));
      fjC.forEach(function (e, i) { pcoT(e, 250 + i * 62, 200, cl(p(1, 'مدرسهٔ فجر', .8) * 1.8 - .8 - i * .05)); });
      haloSet(h120, 'M' + f2([250 - 24, 176]) + ' L' + f2([250 + 24, 176]) + ' L' + f2([250 + 24, 224]) + ' L' + f2([250 - 24, 224]) + ' Z', cl(p(2, 'صد و بیست‌سته و مال تیم فجره', .85) * 1.6 - .6));
      pcoT(pc(L, L, 'الف: کوتاه‌ترین = ۱۲۰ (فجر)', RED, '#fff0f6', 15), 480, 240, cl(p(2, 'صد و بیست‌سته و مال تیم فجره', .85) * 1.6 - .6));
      haloSet(h155, 'M' + f2([250 + 62 - 24, 124]) + ' L' + f2([250 + 62 + 24, 124]) + ' L' + f2([250 + 62 + 24, 172]) + ' L' + f2([250 + 62 - 24, 172]) + ' Z', cl(p(3, 'مال تیم آزادیه', .85) * 1.6 - .6));
      pcoT(pc(L, L, 'ب: بلندترین = ۱۵۵ (آزادی)', '#9a6d00', '#fff9db', 15), 480, 175, cl(p(3, 'مال تیم آزادیه', .85) * 1.6 - .6));
      azB.set(cl(p(4, 'هشتصدوده تقسیم بر شش', .85) * 1.5 - .5), 180, 135 * 1.3, 440);
      pcoT(pc(L, L, 'میانگین ۱۳۵', BLUE, '#e7f5ff', 14), 180, 440 - 135 * 1.3 - 20, cl(p(4, 'هشتصدوده تقسیم بر شش', .85) * 1.5 - .5));
      pcoT(azE, 180, 462, cl(p(4, 'هشتصدوده تقسیم بر شش', .85) * 1.6 - .6));
      fjB.set(cl(p(5, 'هشتصدوچهل تقسیم بر شش', .85) * 1.5 - .5), 400, 140 * 1.3, 440);
      pcoT(pc(L, L, 'میانگین ۱۴۰', ORA, '#fff4e6', 14), 400, 440 - 140 * 1.3 - 20, cl(p(5, 'هشتصدوچهل تقسیم بر شش', .85) * 1.5 - .5));
      pcoT(fjE, 400, 462, cl(p(5, 'هشتصدوچهل تقسیم بر شش', .85) * 1.6 - .6));
      pcoT(cmp, 560, 290, cl(p(6, 'مقایسه کن', .85) * 1.5 - .5));
      pcoT(les, 560, 350, cl(p(6, 'میانگین با همهٔ عددها ساخته می‌شه', .85) * 1.8 - .8));
      pcoT(tk, 560, 415, cl(p(6, 'میانگین با همهٔ عددها ساخته می‌شه', .85) * 2 - 1));
      thk(x, shw, 640, 400); bAt(bs, 560, 415, t, x, 6, W(6, 'میانگین با همهٔ عددها ساخته می‌شه'));
    };
  };

  /* ───────── s10: تمرین ۸ — چهار تیله در کیسه ───────── */
  A.bag4 = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['تمرین ۸: چهار تیله در کیسه', 0, W(0, 'تیله')]], gap: 290, cs: 19 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    function bag(x0, y0, wArr, oArr, title) {
      var c = g(L);
      S(c, 'path', { d: pathL([[x0 - 55, y0 - 55], [x0 + 55, y0 - 55], [x0 + 75, y0 - 15], [x0 + 52, y0 + 62], [x0 - 52, y0 + 62], [x0 - 75, y0 - 15]], true), fill: '#fff4e6', stroke: '#84643c', 'stroke-width': 4 });
      var ms = [];
      wArr.forEach(function (_, i) { ms.push({ col: '#f8f9fa', x: x0 - 28 + (i % 2) * 36, y: y0 - 22 + Math.floor(i / 2) * 26 }); });
      oArr.forEach(function (_, i) { ms.push({ col: '#f76707', x: x0 - 28 + ((wArr.length + i) % 2) * 36, y: y0 - 22 + Math.floor((wArr.length + i) / 2) * 26 }); });
      ms.forEach(function (m) { S(c, 'circle', { cx: m.x, cy: m.y, r: 12, fill: m.col, stroke: '#dee2e6', 'stroke-width': 2 }); });
      var t = pc(L, L, title, INK, '#fff', 14);
      op(c, 0); op(t, 0);
      return { c: c, t: t, n: wArr.length + oArr.length };
    }
    var B1 = bag(150, 235, [0, 1, 2, 3], [], 'الف: ۴ سفید + ۰ نارنجی');
    var B2 = bag(340, 235, [0], [1, 2, 3], 'ب: ۱ سفید + ۳ نارنجی');
    var B3 = bag(150, 430, [0, 1], [2, 3], 'پ: ۲ سفید + ۲ نارنجی');
    var B4 = bag(340, 430, [], [0, 1, 2, 3], 'ت: ۰ سفید + ۴ نارنجی');
    var pat = pc(L, L, 'الگو: با ۴ تیله هر ترکیبی از ۰ تا ۴ سفید ممکن است؛ حتم = همه یک رنگ، برابر = دووتو', PUR, '#f3f0ff', 15);
    var eq = pc(L, L, 'احتمال‌ها: ۴/۴ مطمئن، ۱/۴، ۲/۴ نصف، ۰/۴', TEAL, '#ebfbee', 15);
    var tk = tick(L, .9);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      [[B1, 'چهار سفید و صفر نارنجی'], [B2, 'یه سفید و سه نارنجی'], [B3, 'دو سفید و دو نارنجی'], [B4, 'چهار نارنجی می‌ریزیم']].forEach(function (q, i) {
        var a = cl(p(i + 1, q[1], .85) * 1.6 - .6);
        op(q[0].c, a); pcoT(q[0].t, i % 2 ? 340 : 150, (i < 2 ? 330 : 522), a);
      });
      pcoT(eq, 520, 180, cl(p(5, 'دو‌وتو', .85) * 1.5 - .5));
      pcoT(pat, 520, 240, cl(p(5, 'دو‌وتو', .85) * 1.9 - .9));
      pcoT(tk, 560, 300, cl(p(5, 'دو‌وتو', .85) * 2.1 - 1.1));
      thk(x, shw, 640, 400); bAt(bs, 520, 300, t, x, 5, W(5, 'دو‌وتو'));
    };
  };

  /* ───────── s11: تمرین ۹ — تاس چهره‌دار ───────── */
  A.die = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['تمرین ۹: تاس چهره‌دار', 0, W(0, 'تاس')]], gap: 290, cs: 19 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    /* گستردهٔ تاس: ۶ خانه در خط با چهره‌ها: ۳ خندان، ۲ بی‌تفاوت، ۱ غمگین */
    var plan = ['h', 'h', 'h', 's', 's', 'f'];
    var cells = plan.map(function (k, i) {
      var c = g(L); S(c, 'rect', { x: 0, y: 0, width: 84, height: 84, rx: 12, fill: '#fff', stroke: '#7048e8', 'stroke-width': 3 });
      op(c, 0); at(c, 120 + i * 92, 200); return { c: c, k: k };
    });
    var FC = cells.map(function (q, i) { var f = facec(L, 120 + i * 92, 200, 22, q.k); return f; });
    var frE = eqc(L, L, 'خندان ۳ از ۶ > بی‌تفاوت ۲ از ۶ > غمگین ۱ از ۶', GRN, 18);
    var ok = pc(L, L, 'هر دو شرطِ کتاب برقرار است: خندان بیشترین، غمگین کمترین', TEAL, '#ebfbee', 15);
    var alt = pc(L, L, '۳-۲-۱ ساده‌ترین تقسیم است؛ مهم فقط بیشتر و کمتر بودن است', PUR, '#f3f0ff', 15);
    var tk = tick(L, .9);
    var hi = halo(L, GOLD, 9);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      pcoT(txtE(L, 'شش وجه تاس: سه خندان، دو بی‌تفاوت، یک غمگین', TEAL, 16), 290, 110, p(1, 'یه غمگین', .8) * 1.6 - .6);
      cells.forEach(function (q, i) { op(q.c, cl(p(1, 'یه غمگین', .8) * 6 - i)); });
      FC.forEach(function (f, i) { op(f, cl(p(1, 'یه غمگین', .8) * 6 - i)); });
      haloSet(hi, 'M' + f2([330, 320]) + ' L' + f2([660, 320]) + ' L' + f2([660, 365]) + ' L' + f2([330, 365]) + ' Z', cl(p(2, 'هر دو شرطِ کتاب دقیق برقراره', .85) * 1.6 - .6));
      pcoT(frE, 495, 342, cl(p(2, 'هر دو شرطِ کتاب دقیق برقراره', .85) * 1.6 - .6));
      pcoT(ok, 510, 395, cl(p(2, 'هر دو شرطِ کتاب دقیق برقراره', .85) * 2 - 1));
      pcoT(alt, 280, 450, cl(p(3, 'ساده‌ترین و طبیعی‌ترین تقسیمه', .85) * 1.5 - .5));
      pcoT(tk, 620, 450, cl(p(3, 'ساده‌ترین و طبیعی‌ترین تقسیمه', .85) * 1.7 - .7));
      thk(x, shw, 640, 300); bAt(bs, 280, 450, t, x, 3, W(3, 'ساده‌ترین و طبیعی‌ترین تقسیمه'));
    };
  };

  /* ───────── s12: معما — بازی خودروها ───────── */
  A.cars = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['معما: بازی خودروها با دو تاس', 0, W(0, 'خودرو')]], gap: 290, cs: 19 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    var nums = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
    var ways = [1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1];
    var lanes = nums.map(function (n, i) {
      var c = g(L); K.rr(c, -30, -17, 60, 34, 8, n === 7 ? '#ffec99' : '#d0ebff', n === 7 ? '#e8590c' : '#1c7ed6', 2);
      T(c, 0, 2, faNum(n), { size: 16, w: 900, fill: n === 7 ? '#9a6d00' : BLUE, raw: true }); op(c, 0); return c;
    });
    var B = ways.map(function () { return bar(L, '#b2f2bb'); });
    var wE = ways.map(function (v, i) { return pc(L, L, faNum(v), GRN, '#ebfbee', 13); });
    var hi7 = halo(L, GOLD, 9);
    var verd = pc(L, L, 'بازی عادلانه نیست: ۷ بیشترین شانس را دارد؛ ۲ و ۱۲ تقریباً هیچ‌وقت', RED, '#fff0f6', 15);
    var fix = pc(L, L, 'برای عادلانه کردن: مسیرهای کم‌شانس را کوتاه‌تر کن', TEAL, '#ebfbee', 15);
    var tk = tick(L, .9);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      pcoT(txtE(L, 'جمع دو تاس: از ۲ تا ۱۲ — یازده خودرو', TEAL, 16), 280, 110, p(1, 'دو تا دوازده', .8) * 1.6 - .6);
      lanes.forEach(function (c, i) { pop(c, 90 + i * 55, 175, cl(p(1, 'دو تا دوازده', .8) * 11 - i)); });
      B.forEach(function (b, i) {
        var a = i < 4 ? cl(p(2, 'جمعِ پنج چهار راه', .85) * 4 - i) : cl(p(3, 'بیشترین', .85) * 4.5 - (i - 4) * .7);
        b.set(a, 90 + i * 55, ways[i] * 34, 400);
        pcoT(wE[i], 90 + i * 55, 400 - ways[i] * 34 - 18, a);
      });
      haloSet(hi7, 'M' + f2([90 + 5 * 55 - 26, 400 - 6 * 34 - 4]) + ' L' + f2([90 + 5 * 55 + 26, 400 - 6 * 34 - 4]) + ' L' + f2([90 + 5 * 55 + 26, 404]) + ' L' + f2([90 + 5 * 55 - 26, 404]) + ' Z', cl(p(3, 'بیشترین', .85) * 1.8 - .8));
      pcoT(pc(L, L, '۷: شش راه — بیشترین!', '#9a6d00', '#fff9db', 15), 470, 150, cl(p(3, 'بیشترین', .85) * 1.8 - .8));
      pcoT(verd, 300, 445, cl(p(4, 'عادلانه کردنش', .85) * 1.5 - .5));
      pcoT(fix, 300, 485, cl(p(4, 'عادلانه کردنش', .85) * 1.9 - .9));
      pcoT(tk, 620, 465, cl(p(4, 'عادلانه کردنش', .85) * 2.1 - 1.1));
      thk(x, shw, 640, 330); bAt(bs, 300, 445, t, x, 4, W(4, 'عادلانه کردنش'));
    };
  };

  /* ───────── s13: فرهنگ خواندن — داده‌های جهانی ───────── */
  A.reading = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['فرهنگ خواندن: داده‌های زندهٔ جهانی', 0, W(0, 'داده‌ها')]], gap: 290, cs: 19 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    var panel = g(L); K.rr(panel, 90, 130, 300, 300, 16, '#f8f9fa', '#1098ad', 3); op(panel, 0);
    var rows = [
      ['جمعیت جهان', '۸٬۰۰۰٬۰۰۰٬۰۰۰+', PNK],
      ['کتاب‌های امسال', '۲٬۰۰۰٬۰۰۰+', BLUE],
      ['جنگل ازدست‌رفته', '۱۰٬۰۰۰٬۰۰۰ هکتار', GRN]
    ].map(function (q, i) {
      var c = g(L); K.rr(c, -130, -33, 260, 66, 12, '#fff', q[2], 2.5);
      T(c, 0, -14, q[0], { size: 14, w: 900, fill: INK, raw: true }); T(c, 0, 16, q[1], { size: 17, w: 900, fill: q[2], raw: true });
      op(c, 0); return c;
    });
    var live = pc(L, L, 'لحظه‌ای = همون لحظه؛ عددها همش بالا می‌روند: دادهٔ زنده', ORA, '#fff4e6', 15);
    var link = pc(L, L, 'این داده‌ها هم جدول و نمودار می‌شوند و میانگین می‌گیرند؛ آمار از کلاس ما تا کل جهان ادامه دارد', TEAL, '#ebfbee', 15);
    var tk = tick(L, .9);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      pcoT(txtE(L, 'وبگاه‌های دادهٔ لحظه‌ای جهان', TEAL, 17), 280, 105, p(1, 'لحظه‌ای', .8) * 1.6 - .6);
      op(panel, cl(p(1, 'لحظه‌ای', .8)));
      rows.forEach(function (c, i) { pop(c, 240, 193 + i * 88, cl(p(2, 'جمعیت کنونی جهان', .85) * 3 - i)); });
      pcoT(live, 560, 175, cl(p(2, 'جمعیت کنونی جهان', .85) * 1.8 - .8));
      pcoT(link, 520, 290, cl(p(3, 'کلاس ما تا کلّ جهان', .85) * 1.5 - .5));
      pcoT(tk, 560, 380, cl(p(3, 'کلاس ما تا کلّ جهان', .85) * 1.8 - .8));
      thk(x, shw, 640, 250); bAt(bs, 560, 380, t, x, 3, W(3, 'کلاس ما تا کلّ جهان'));
    };
  };

  /* ───────── s14: پایان و جمع‌بندی فصل ───────── */
  A.summary = function (sv, cx) {
    var W = Wm(cx), bd = K.board(sv);
    var hd = g(sv); K.rr(hd, -190, -40, 380, 80, 40, C.teal); T(hd, 0, 2, 'جمع‌بندی فصل ۷', { size: 30, fill: '#fff', w: 900 });
    var n1 = pc(sv, sv, '۱: نمودار خط شکسته برای داده‌های زمان‌دار', TEAL, '#ebfbee', 15);
    var n2 = pc(sv, sv, '۲: میانگین = جمع همه ÷ تعداد (فجر ۱۴۰، آزادی ۱۳۵)', BLUE, '#e7f5ff', 15);
    var n3 = pc(sv, sv, '۳: احتمال = کسر حالت‌ها؛ بازی عادلانه = شانس مساوی', PUR, '#f3f0ff', 15);
    var end = g(sv); K.rr(end, -170, -34, 340, 68, 34, '#fff'); T(end, 0, -2, 'خسته نباشی!', { size: 26, fill: C.teal, w: 900, raw: true }); T(end, 0, 24, 'آموزگارت، مهدی شریفیان', { size: 16, fill: INK, w: 900, raw: true });
    return function (t, P, x) {
      var p = PPf(P, W); bd.set(x.clk);
      var oB = 1 - p(1, 'تا فیلم بعدی', .55);
      pop(hd, 380, 240, p(0, .05, .7) * (1 - p(1, 0, .5)));
      chipAt(n1, 380, 255, p(0, 'سه یادگاری', .6) * oB);
      chipAt(n2, 380, 305, p(0, 'میانگین یعنی جمعِ همه', .6) * oB);
      chipAt(n3, 380, 355, p(0, 'کسر حساب می‌شه', .6) * oB);
      pop(end, 380, 265, p(1, 'تا فیلم بعدی', .8));
    };
  };

  TB.solve(A, {});
  return A;
});
