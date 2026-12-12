/*!
 * math-film/ertemal/anim.js — پویانمایی صحنه‌های فیلم «احتمال» (درس ۳ فصل ۷، صص ۱۹۷–۲۰۲)
 * ابزارها: ../anim-kit.js → K.tools()
 * قاعده: هیچ چیز یکهو نه. عبارت‌های احتمال یکی‌یکی روشن می‌شوند، دکمه‌های پاکت شمرده و روی نوار علامت نشانه‌گذاری می‌شوند،
 * چرخنده‌های هشت‌قسمتی به‌تدریج رنگ می‌گیرند و برچسب می‌خورند، نمودار دایرهٔ ده‌هزار چرخش رَد‌به‌رَد پر می‌شود،
 * گستردهٔ تاس روی‌به‌روی ساخته می‌شود، مسیر بازی سکه خانه‌به‌خانه می‌آید، تیله‌ها در کیسه می‌ریزند،
 * نمودار تاس مسعود میله‌به‌میله بالا می‌آید و چرخنده‌های تمرین با شرط‌ها رنگ می‌شوند.
 */
MATHFILM.anims(function (K) {
  'use strict';
  var C = K.C, g = K.g, S = K.S, T = K.T, at = K.at, op = K.op, pop = K.pop, cl = K.cl, eio = K.eio, eo = K.eo, lerp = K.lerp;
  var A = {};
  var TB = K.tools(), Wf = TB.Wf, fillc = TB.fillc, ch = TB.ch, lab = TB.lab, bAt = TB.bAt, qs = TB.qs;
  var GOLD = '#ffd43b', BLUE = '#1c7ed6', ORA = '#f76707', GRN = '#2b8a3e', PNK = '#e64980', PUR = '#7048e8', RED = '#e03131', INK = '#343a40', TEAL = '#0ca678', SKY = '#1098ad';
  var RAD = Math.PI / 180;

  /* ───── هندسهٔ مشترک ───── */
  function pol(c, r, a) { return [c[0] + r * Math.cos(a * RAD), c[1] - r * Math.sin(a * RAD)]; }
  function f1(v) { return (+v).toFixed(1); }
  function f2(p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }
  function arcPts(c, r, a0, sw) { var o = [], n = Math.max(3, Math.ceil(Math.abs(sw) / 5)); for (var i = 0; i <= n; i++) o.push(pol(c, r, a0 + sw * i / n)); return o; }
  function piePath(c, r, a0, sw) { return 'M' + f2(c) + ' L' + arcPts(c, r, a0, sw).map(f2).join(' L') + ' Z'; }
  function pathL(pts, z) { return 'M' + pts.map(f2).join(' L') + (z ? ' Z' : ''); }
  function Wm(cx) { var W = Wf(cx), m = {}; return function (i, n, off) { var k = i + '|' + n + '|' + (off || 0); if (!(k in m)) m[k] = W(i, n, off); return m[k]; }; }
  function PPf(P, W) { return function (i, n, d, off, dl) { return P(i, typeof n === 'string' ? W(i, n, off) : (n || 0), d, dl); }; }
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
  function CS(sv, L, arr) {
    var E = arr.map(function (q) { return q.r ? pc(sv, L, q.t, q.c || INK, q.bg || '#fff', q.z || 17) : eqc(sv, L, q.t, q.c || INK, q.z || 19); });
    return { els: E, draw: function (p) { arr.forEach(function (q, k) { chipAt(E[k], q.x, q.y, p(q.i, q.n == null ? 0 : q.n, .6, q.d || 0), out(p, q.o)); }); } };
  }
  function txtE(p, s, col, size) { var e = T(p, 0, 0, s, { size: size || 17, w: 900, fill: col || INK, stroke: '#fff', sw: 4 }); op(e, 0); return e; }
  function pcoT(e, x, y, a) { at(e, x, y); op(e, cl(a)); }
  function faNum(v) { return String(v).replace(/[0-9]/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'[d]; }); }
  function halo(p, col, w) { var e = S(p, 'path', { fill: 'none', stroke: col || GOLD, 'stroke-width': w || 10, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', opacity: 0 }); op(e, 0); return e; }
  function haloSet(e, d, a) { if (a <= 0) { op(e, 0); return; } if (e.__d !== d) { e.__d = d; e.setAttribute('d', d); } op(e, a); }
  /* برشِ چرخنده: کacker pie با پر شدن تدریجی */
  function wedge(L, c, r, a0, sw, col) {
    var e = S(g(L), 'path', { d: piePath(c, r, a0, sw), fill: col, stroke: '#fff', 'stroke-width': 3, 'stroke-linejoin': 'round' }); op(e, 0);
    return { g: e, set: function (a) { if (a <= 0) { op(e, 0); return; } op(e, cl(a)); e.setAttribute('d', piePath(c, r, a0, sw * eio(cl(a)))); } };
  }
  /* عقربهٔ چرخنده */
  function needle(L, c, r, ang) {
    var gnd = g(L); op(gnd, 0);
    var lne = S(gnd, 'line', { stroke: INK, 'stroke-width': 5, 'stroke-linecap': 'round' });
    var hd = S(gnd, 'path', { fill: INK });
    S(gnd, 'circle', { cx: c[0], cy: c[1], r: 7, fill: INK, stroke: '#fff', 'stroke-width': 2 });
    return { g: gnd, set: function (a, aa) { if (a <= 0) { op(gnd, 0); return; } op(gnd, a); var p1 = pol(c, 18, aa), p2 = pol(c, r - 8, aa); lne.setAttribute('x1', p1[0]); lne.setAttribute('y1', p1[1]); lne.setAttribute('x2', p2[0]); lne.setAttribute('y2', p2[1]); var t1 = pol(c, r - 20, aa), L1 = pol(c, r - 6, aa + 8), L2 = pol(c, r - 6, aa - 8); hd.setAttribute('d', pathL([t1, L1, L2], true)); } };
  }
  /* چرخندهٔ کامل: برش‌ها + قاب + عقربه */
  function spinner(L, c, r, cols, na) {
    var ws = cols.map(function (col, i) { return wedge(L, c, r, -90 - (i + 1) * 360 / cols.length, 360 / cols.length, col); });
    var rim = S(g(L), 'circle', { cx: c[0], cy: c[1], r: r + 6, fill: 'none', stroke: BLUE, 'stroke-width': 9 }); op(rim, 0);
    var nd = needle(L, c, r, na == null ? 20 : na);
    return { ws: ws, rim: rim, nd: nd, set: function (a, per, na2) {
      ws.forEach(function (w, i) { w.set(per ? per(i, a) : a); });
      rim && op(rim, cl(a)); nd.set(cl(a), na2 == null ? 20 : na2);
    } };
  }
  /* دکمهٔ رنگی */
  function button(L, col, x, y) {
    var c = g(L); S(c, 'circle', { cx: x, cy: y, r: 17, fill: col, stroke: '#fff', 'stroke-width': 2.5 });
    S(c, 'circle', { cx: x, cy: y, r: 10, fill: 'none', stroke: '#fff9', 'stroke-width': 3 });
    op(c, 0); return c;
  }
  /* تیله */
  function marble(L, col, x, y) {
    var c = g(L); S(c, 'circle', { cx: x, cy: y, r: 11, fill: col, stroke: '#fff', 'stroke-width': 2 });
    S(c, 'circle', { cx: x - 3, cy: y - 3, r: 3.5, fill: '#ffffffb0' });
    op(c, 0); return c;
  }
  /* میلهٔ ستونی */
  function bar(L, col) {
    var c = g(L), f = S(c, 'rect', { width: 36, rx: 5, fill: col, stroke: '#fff', 'stroke-width': 2 }); op(c, 0);
    return { g: c, set: function (a, x, h, y0) { if (a <= 0) { op(c, 0); return; } op(c, a); var hh = Math.max(2, h * eio(cl(a))); f.setAttribute('x', x - 18); f.setAttribute('height', hh.toFixed(1)); f.setAttribute('y', (y0 - hh).toFixed(1)); } };
  }
  /* خانهٔ مسیر بازی */
  function cell(L, x, y, w, h, col, lb, lbc) {
    var c = g(L); K.rr(c, x - w / 2, y - h / 2, w, h, 8, col, '#e8590c', 2);
    if (lb) T(c, 0, 1, lb, { size: 15, w: 900, fill: lbc || INK, raw: true });
    op(c, 0); return c;
  }

  /* ───────── s00: شروع درس ۳ فصل ۷ ───────── */
  A.intro = function (sv, cx) {
    var W = Wm(cx), bd = K.board(sv);
    var rib = g(sv); K.rr(rib, -170, -44, 340, 88, 44, C.teal); T(rib, 0, 2, 'احتمال', { size: 38, fill: '#fff', w: 900 });
    var chp = g(sv); K.rr(chp, -280, -22, 560, 44, 22, GOLD); T(chp, 0, 1, 'ریاضی پنجم · فصل ۷: آمار و احتمال · صفحه‌های ۱۹۷ تا ۲۰۲', { size: 19, fill: '#5c3d00', w: 900 });
    var cards = [];
    [['به طور حتم', '#ffd8a8'], ['به احتمال برابر', '#a5d8ff'], ['شانسی', '#b2f2bb'], ['بازی عادلانه', '#ffec99']].forEach(function (q, i) {
      var c = g(sv); K.rr(c, -90, -26, 180, 52, 14, q[1], '#e8590c', 2); T(c, 0, 2, q[0], { size: 17, w: 900, fill: INK, raw: true }); op(c, 0); cards.push(c);
    });
    var note = K.card(sv, sv, 380, 120, { fill: '#fff', stroke: C.teal });
    T(note, 0, -24, 'اول خودت فکر کن', { size: 26, w: 900, raw: true }); T(note, 0, 26, 'جوابت را بنویس؛ بعد ادامه را بزن', { size: 18, w: 900, fill: INK, raw: true });
    return function (t, P, x) {
      var p = PPf(P, W); bd.set(x.clk);
      pop(rib, 380, 165, p(0, 0, .8));
      pop(chp, 380, 235, p(0, 0, .8, .1));
      cards.forEach(function (c, i) { pop(c, 130 + i * 167, 300, p(1, 0, .7, i * .12)); });
      pcoT(txtE(sv, 'احتمال را با عبارت‌های خاصّ می‌گوییم!', TEAL, 20), 380, 385, p(2, 0, .9));
      pop(note, 280, 460, p(3, 'هر جا فیلم ایستاد', .7));
    };
  };

  /* ───────── s01: فعالیت ص۱۹۷ — عبارت‌های احتمال ───────── */
  A.phrases = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['فعالیت: عبارت‌های احتمال', 0, W(0, 'عبارت‌های خاصّ')]], gap: 290, cs: 19 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    var items = [
      ['به طور حتم', '#ffd8a8'], ['به احتمال برابر', '#a5d8ff'], ['ممکن است', '#ffec99'], ['به طور حتم اتفاق نمی‌افتد', '#ffc9c9'],
      ['احتمالش کم است', '#d0ebff'], ['احتمال دارد', '#b2f2bb'], ['احتمالش زیاد است', '#d3f9d8']
    ];
    var CH = items.map(function (q, i) {
      var c = g(L); K.rr(c, -120, -21, 240, 42, 12, q[1], '#e8590c', 2); T(c, 0, 2, q[0], { size: 15, w: 900, fill: INK, raw: true }); op(c, 0); return c;
    });
    var hi = halo(L, GOLD, 9);
    var tk = tick(L, .9);
    /* جمله‌های نمونه کنار هر عبارت */
    var ex = [
      ['چهار ضلع دارد', 5], ['برد و باخت', 6], ['باران ببارد', 7],
      ['پنجاه متر', 4], ['به مدرسه بیاید', 3], ['باران ببارد', 7], ['مسئلهٔ بعدی', 2]
    ];
    var EX = ex.map(function (q) { return txtE(L, '← ' + q[0], INK, 13); });
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      pcoT(txtE(L, 'با هر عبارت، یک جملهٔ نمونه', TEAL, 16), 250, 105, p(0, 0, .7));
      CH.forEach(function (c, i) { pop(c, 160, 155 + i * 48, cl(p(1, 'جمله بسازید', .8) * 7 - i)); });
      var hl = [[2, 6], [3, 4], [4, 2], [5, 0], [6, 1], [7, 5]];
      hl.forEach(function (q) {
        var a = cl(p(q[0], ex[q[1]][0], .7) * 2 - 1);
        var i = q[1]; haloSet(hi, 'M' + f2([52, 155 + i * 48 - 22]) + ' L' + f2([288, 155 + i * 48 - 22]) + ' L' + f2([288, 155 + i * 48 + 22]) + ' L' + f2([52, 155 + i * 48 + 22]) + ' Z', a);
      });
      EX.forEach(function (e, i) { var sn = ex[i][1]; pcoT(e, 345, 155 + i * 48, cl(p(sn, ex[i][0], .8) * 1.4 - .4)); });
      pcoT(tk, 470, 480, cl(p(7, 'باران ببارد', .8) * 1.6 - .6));
      thk(x, shw, 640, 270); bAt(bs, 470, 480, t, x, 7, W(7, 'باران ببارد'));
    };
  };

  /* ───────── s02: فعالیت ص۱۹۸ — پاکت دکمه‌ها ───────── */
  A.buttons = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['فعالیت: پاکت دکمه‌ها', 0, W(0, 'فعالیت دو')]], gap: 290, cs: 19 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    /* دکمه‌ها: ۴ آبی، ۵ قرمز، ۱ زرد */
    var cols = [BLUE, BLUE, BLUE, BLUE, RED, RED, RED, RED, RED, GOLD];
    var pos = cols.map(function (_, i) { return i < 4 ? [80 + i * 52, 170] : i < 9 ? [80 + (i - 4) * 52, 225] : [80, 280]; });
    var BT = cols.map(function (col, i) { return button(L, col, pos[i][0], pos[i][1]); });
    var cnts = ['۴ آبی', '۵ قرمز', '۱ زرد'].map(function (s) { return pc(L, L, s, INK, '#fff4e6', 15); });
    var ans = [
      ['قرمز: احتمال بیشتر', RED, '#fff0f6'], ['زرد: احتمال کمتر', ORA, '#fff4e6'], ['آبی: احتمال برابر', BLUE, '#e7f5ff']
    ].map(function (q) { return pc(L, L, q[0], q[1], q[2], 16); });
    var bE = pc(L, L, 'ب: بیست بار می‌کشیم و با چوب‌خط جدول را پر می‌کنیم', INK, '#fff', 14);
    var pE = pc(L, L, 'پ و ت: جمع کلّ کلاس؛ مقایسه با حدسِ الف', TEAL, '#ebfbee', 14);
    var tk = tick(L, .9);
    var hi = halo(L, GOLD, 9);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      pcoT(txtE(L, 'دکمه‌های پاکت: هم‌شکل و هم‌اندازه', TEAL, 16), 250, 110, p(0, 0, .7));
      BT.forEach(function (c, i) { pop(c, 0, 0, cl(p(1, 'چهار دکمهٔ آبی', .8) * 10 - i)); });
      pcoT(cnts[0], 320, 170, cl(p(1, 'چهار دکمهٔ آبی', .8)));
      pcoT(cnts[1], 320, 225, cl(p(1, 'چهار دکمهٔ آبی', .8) * 1.4 - .4));
      pcoT(cnts[2], 320, 280, cl(p(1, 'چهار دکمهٔ آبی', .8) * 1.8 - .8));
      var a3 = p(3, 'احتمالش بیشتر است', .8);
      pcoT(ans[0], 430, 200, cl(a3 * 1.6 - .6));
      haloSet(hi, 'M' + f2([52, 195]) + ' L' + f2([292, 195]) + ' L' + f2([292, 252]) + ' L' + f2([52, 252]), a3);
      pcoT(ans[1], 430, 260, cl(p(4, 'احتمالش کمتر است', .8) * 1.6 - .6));
      pcoT(ans[2], 430, 320, cl(p(5, 'احتمال برابر می‌زنیم', .8) * 1.6 - .6));
      pcoT(bE, 260, 400, cl(p(6, 'بیست بار', .8) * 1.5 - .5));
      pcoT(pE, 270, 450, cl(p(7, 'مقایسه کنید', .8) * 1.5 - .5));
      pcoT(tk, 480, 450, cl(p(7, 'مقایسه کنید', .8) * 1.7 - .7));
      thk(x, shw, 640, 270); bAt(bs, 480, 450, t, x, 7, W(7, 'مقایسه کنید'));
    };
  };

  /* ───────── s03: ک۱ ص۱۹۹ — چرخنده‌ها و عبارت درست ───────── */
  A.spinners8 = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['ک۱: چرخنده‌ها', 0, W(0, 'تمرین یک')]], gap: 290, cs: 19 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    var greens = [0, 1, 2, 0, 4];
    var CXS = [95, 190, 285, 380, 475];
    var SP = greens.map(function (gn, i) {
      var cols = [];
      for (var k = 0; k < 8; k++) cols.push(k < gn ? '#69db7c' : '#ffdeeb');
      return spinner(L, [CXS[i], 230], 44, cols, 20 + i * 18);
    });
    var badges = greens.map(function (gn, i) { return pc(L, L, 'سبز: ' + faNum(gn) + ' از ۸', GRN, '#ebfbee', 13); });
    var phr = ['حتم نمی‌افتد', 'احتمال کمتر', 'احتمال برابر', 'حتم نمی‌افتد', 'احتمال برابر'].map(function (s, i) { return pc(L, L, s, PUR, '#f3f0ff', 13); });
    var rule = pc(L, L, 'قاعده: صفر=حتم نمی‌افتد ؛ نصف یا بیشتر=برابر/بیشتر ؛ کم=کمتر', PUR, '#f3f0ff', 14);
    var tk = tick(L, .9);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      pcoT(txtE(L, 'عقربه روی رنگ سبز بایستد؟', TEAL, 16), 280, 115, p(0, 0, .7));
      SP.forEach(function (sp, i) { sp.set(cl(p(0, 0, .8) * 5 - i)); });
      badges.forEach(function (e, i) { pcoT(e, CXS[i], 300, cl(p(1, 'هشت قسمت مساوی', .8) * 5 - i)); });
      var seq = [p(2, 'به طور حتم اتفاق نمی‌افتد', .8), p(3, 'احتمالش کمتر است', .8), p(4, 'احتمال برابر', .8), p(5, 'به طور حتم اتفاق نمی‌افتد', .8), p(6, 'به احتمال برابر', .8)];
      phr.forEach(function (e, i) { pcoT(e, CXS[i], 335, cl(seq[i] * 1.6 - .6)); });
      pcoT(rule, 280, 420, cl(p(7, 'قاعدهٔ طلایی', .8) * 1.5 - .5));
      pcoT(tk, 500, 420, cl(p(7, 'قاعدهٔ طلایی', .8) * 1.7 - .7));
      thk(x, shw, 640, 270); bAt(bs, 500, 420, t, x, 7, W(7, 'قاعدهٔ طلایی'));
    };
  };

  /* ───────── s04: ک۲ ص۱۹۹ — ۱۰۰۰۰ چرخش و نمودار دایره ───────── */
  A.spinner10k = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['ک۲: ۱۰۰۰۰ چرخش', 0, W(0, 'ده هزار بار')]], gap: 290, cs: 19 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    /* ۱۰ برش ۳۶°: ۵ زرد، ۳ سبز، ۲ نارنجی (تقریب ۵۱۲۶/۲۹۱۹/۱۹۵۵) */
    var cols = [GOLD, GOLD, GOLD, '#69db7c', '#69db7c', '#69db7c', ORA, ORA, GOLD, '#ffe066'];
    var SP = spinner(L, [150, 265], 92, cols, 15);
    var hd = pc(L, L, 'الف: نمودار دایرهٔ همین داده‌ها', TEAL, '#ebfbee', 15);
    var ys = [['زرد ≈ ۵۲٪ ؛ ۵۱۲۶ بار', GOLD], ['سبز ≈ ۲۹٪ ؛ ۲۹۱۹ بار', GRN], ['نارنجی ≈ ۲۰٪ ؛ ۱۹۵۵ بار', ORA]].map(function (q) { return pc(L, L, q[0], q[1], '#fff', 15); });
    var sim = pc(L, L, 'شباهت: هر رنگ، هم‌اندازهٔ احتمالش جا می‌گیرد', TEAL, '#ebfbee', 14);
    var tk = tick(L, .9);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      pcoT(txtE(L, 'جدولِ ده هزار چرخش', TEAL, 16), 270, 105, p(0, 0, .7));
      SP.set(cl(p(0, 0, .8)));
      pcoT(hd, 400, 165, cl(p(1, 'نمودار دایره', .8)));
      var a2 = p(2, 'پنجاه و دو و نیم', .8), a3 = p(3, 'بیست و نه قسمت از صد', .8), a4 = p(4, 'حدود بیست درصد', .8);
      pcoT(ys[0], 400, 225, cl(a2 * 1.5 - .5));
      pcoT(ys[1], 400, 280, cl(a3 * 1.5 - .5));
      pcoT(ys[2], 400, 335, cl(a4 * 1.5 - .5));
      /* پر شدن برش‌ها با حرف هر رنگ */
      SP.set(cl(p(0, 0, .8)), function (i, a) { return i < 5 ? cl(a2 * 5 - i) : i < 8 ? cl(a3 * 3 - (i - 5)) : cl(a4 * 2 - (i - 8)); });
      pcoT(sim, 280, 425, cl(p(6, 'پیش‌بینی شد', .8) * 1.5 - .5));
      pcoT(tk, 510, 425, cl(p(6, 'پیش‌بینی شد', .8) * 1.7 - .7));
      thk(x, shw, 640, 270); bAt(bs, 510, 425, t, x, 6, W(6, 'پیش‌بینی شد'));
    };
  };

  /* ───────── s05: ک۳ ص۱۹۹ — گستردهٔ تاس ───────── */
  A.dice = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['ک۳: گستردهٔ تاس', 0, W(0, 'گسترده')]], gap: 290, cs: 19 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    /* گستردهٔ صلیبی: مربع ۱، مثلث ۲، دایره ۳ */
    var faces = [[120, 210, 'sq'], [180, 210, 'tri'], [240, 210, 'ci'], [300, 210, 'tri'], [240, 150, 'ci'], [240, 270, 'ci']];
    var FC = faces.map(function (q) {
      var c = g(L); K.rr(c, q[0] - 27, q[1] - 27, 54, 54, 8, '#fff', '#495057', 2); op(c, 0);
      if (q[2] === 'sq') S(c, 'rect', { x: q[0] - 12, y: q[1] - 12, width: 24, height: 24, fill: RED, stroke: '#fff', 'stroke-width': 2 });
      else if (q[2] === 'ci') { S(c, 'circle', { cx: q[0], cy: q[1], r: 13, fill: SKY, stroke: '#fff', 'stroke-width': 2 }); }
      else { S(c, 'path', { d: pathL([[q[0], q[1] - 14], [q[0] + 14, q[1] + 10], [q[0] - 14, q[1] + 10]], true), fill: GOLD, stroke: '#e67700', 'stroke-width': 2 }); }
      return c;
    });
    var cnts = [['مربع: ۱ روی', RED], ['مثلث: ۲ روی', '#e67700'], ['دایره: ۳ روی', SKY]].map(function (q) { return pc(L, L, q[0], q[1], '#fff', 15); });
    var ans = pc(L, L, 'دایره بیشتر است: ۳ روی از ۶ (نصف!)', GRN, '#ebfbee', 16);
    var rank = pc(L, L, 'بعدش مثلث (۲/۶) و کم‌شانس‌تر: مربع (۱/۶)', INK, '#fff', 14);
    var tk = tick(L, .9);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      pcoT(txtE(L, 'گسترده را تا بزنیم: تاسِ شکل‌ها', TEAL, 16), 240, 95, p(0, 0, .7));
      FC.forEach(function (c, i) { pop(c, 0, 0, cl(p(1, 'شش رویِ تاس', .8) * 6 - i)); });
      pcoT(cnts[0], 440, 165, cl(p(1, 'شش رویِ تاس', .8) * 1.3 - .3));
      pcoT(cnts[1], 440, 215, cl(p(1, 'شش رویِ تاس', .8) * 1.6 - .6));
      pcoT(cnts[2], 440, 265, cl(p(1, 'شش رویِ تاس', .8) * 1.9 - .9));
      pcoT(ans, 260, 345, cl(p(2, 'احتمال دایره بیشتر است', .85) * 1.5 - .5));
      pcoT(rank, 270, 400, cl(p(3, 'مربع با یک روی', .85) * 1.5 - .5));
      pcoT(tk, 490, 345, cl(p(3, 'مربع با یک روی', .85) * 1.7 - .7));
      thk(x, shw, 640, 270); bAt(bs, 490, 345, t, x, 3, W(3, 'مربع با یک روی'));
    };
  };

  /* ───────── s06: فعالیت ص۲۰۰ ف۱ — بازی سکه و مهره ───────── */
  A.coinpath = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['ف۱: بازی سکه و مهره', 0, W(0, 'فعالیت یک')]], gap: 290, cs: 19 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    /* مسیر: ۳ خانه چپ، شروع، ۳ خانه راست */
    var xs = [110, 180, 250, 320, 390, 460, 530];
    var CE = xs.map(function (x0, i) { return cell(L, x0, 235, 60, 44, i === 3 ? '#c3fae8' : '#ffec99', i === 3 ? 'شروع' : null, TEAL); });
    var pl = [pc(L, L, 'بازیکن چپ', PUR, '#f3f0ff', 14), pc(L, L, 'بازیکن راست', PNK, '#fff0f6', 14)];
    var pawn = S(g(L), 'circle', { cx: 320, cy: 235, r: 13, fill: INK, stroke: '#fff', 'stroke-width': 2 }); op(pawn, 0);
    var rr = [pc(L, L, 'رو → یک خانه راست', PNK, '#fff0f6', 14), pc(L, L, 'پشت → یک خانه چپ', PUR, '#f3f0ff', 14)];
    var res = pc(L, L, 'نتیجهٔ گروه‌ها را اعلام و مقایسه کنید', INK, '#fff', 13);
    var q1 = pc(L, L, 'به نظر شما بازی عادلانه است؟', GOLD, '#fff9db', 15);
    var box = pc(L, L, 'بازی عادلانه = احتمال بردن بازیکنان مساوی', PUR, '#f3f0ff', 14);
    var ans = pc(L, L, 'بله؛ عادلانه است (رو و پشت شانس مساوی)', GRN, '#ebfbee', 15);
    var tk = tick(L, .9);
    var CA = CS(sv, L, [
      { t: 'تمرین یک: علامت ✓ برای عادلانه‌ها', i: 8, n: 'تمرین یک', x: 640, y: 130, c: INK, r: 1, z: 14, bg: '#fff9db' },
      { t: 'الف سکه: ✓ عادلانه', i: 9, n: 'شانس مساوی', x: 640, y: 170, c: GRN, r: 1, z: 14, bg: '#ebfbee' },
      { t: 'ب تاس: ۱و۲ در برابر ۳تا۶', i: 10, n: 'بازیکن دوم با چهار عدد', x: 640, y: 210, c: ORA, r: 1, z: 14, bg: '#fff4e6' },
      { t: 'ب: شانس دوم بیشتر → ناعادلانه', i: 11, n: 'بازیکن دوم بیشتر است', x: 640, y: 250, c: RED, r: 1, z: 14, bg: '#fff0f6' }
    ]);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      pcoT(txtE(L, 'مسیر بازی: شروع در وسط، سه خانه هر طرف', TEAL, 15), 280, 110, p(0, 0, .7));
      CE.forEach(function (c, i) { pop(c, 0, 0, cl(p(1, 'شش خانهٔ زرد', .8) * 7 - i)); });
      pcoT(pl[0], 110, 285, cl(p(2, 'خانهٔ وسط', .8)));
      pcoT(pl[1], 530, 285, cl(p(2, 'خانهٔ وسط', .8) * 1.3 - .3));
      op(pawn, cl(p(2, 'خانهٔ وسط', .8) * 1.6 - .6));
      pcoT(rr[0], 440, 170, cl(p(3, 'خانه به سمت راست', .8)));
      pcoT(rr[1], 140, 170, cl(p(3, 'خانه به سمت راست', .8) * 1.3 - .3));
      pcoT(res, 300, 330, cl(p(4, 'گروه‌های دیگر', .8)));
      pcoT(q1, 300, 375, cl(p(5, 'عادلانه است', .8)));
      pcoT(box, 300, 420, cl(p(6, 'بازی عادلانه است', .8)));
      pcoT(ans, 310, 462, cl(p(7, 'دقیقاً مساوی است', .8)));
      pcoT(tk, 480, 462, cl(p(7, 'دقیقاً مساوی است', .8) * 1.7 - .7));
      CA.draw(p); thk(x, shw, 640, 240); bAt(bs, 640, 250, t, x, 11, W(11, 'بازیکن دوم بیشتر است'));
    };
  };

  /* ───────── s07: فعالیت ص۲۰۰ ف۲ — تیله‌های آبی و سبز ───────── */
  A.marbles = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['ف۲: ۲۰ تیله', 0, W(0, '۲۰ تیله')]], gap: 290, cs: 19 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    /* کیسه */
    var bag = g(L); S(bag, 'path', { d: pathL([[90, 190], [230, 190], [250, 240], [215, 350], [105, 350], [70, 240]], true), fill: '#fff4e6', stroke: '#84643c', 'stroke-width': 4 }); op(bag, 0);
    var MB = [];
    for (var i = 0; i < 20; i++) {
      var col = i % 2 ? '#4dabf7' : '#69db7c';
      MB.push(marble(L, col, 105 + (i % 5) * 26 + (i % 3) * 4, 225 + Math.floor(i / 5) * 26));
    }
    var lab = pc(L, L, '۲۰ تیله؛ بدون نگاه یکی را می‌کشیم', INK, '#fff', 14);
    var ans = pc(L, L, 'آبی = سبز → بازی عادلانه', GRN, '#ebfbee', 17);
    var ex = pc(L, L, 'مثلاً ۱۰ آبی و ۱۰ سبز', TEAL, '#ebfbee', 15);
    var rule = pc(L, L, 'قاعده: از هر رنگ تعداد مساوی', TEAL, '#ebfbee', 15);
    var tk = tick(L, .9);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      pcoT(txtE(L, 'کیسهٔ تیله‌ها', TEAL, 16), 160, 120, p(0, 0, .7));
      op(bag, cl(p(0, 0, .8)));
      MB.forEach(function (c, i) { op(c, cl(p(0, 0, .8) * 21 - i)); });
      pcoT(lab, 160, 385, cl(p(0, 0, .8) * 1.4 - .4));
      pcoT(ans, 400, 240, cl(p(1, 'ده آبی و ده سبز', .85) * 1.5 - .5));
      pcoT(ex, 410, 285, cl(p(1, 'ده آبی و ده سبز', .85) * 1.9 - .9));
      pcoT(rule, 420, 345, cl(p(2, 'تعداد مساوی از هر رنگ', .85) * 1.5 - .5));
      pcoT(tk, 545, 420, cl(p(2, 'تعداد مساوی از هر رنگ', .85) * 1.7 - .7));
      thk(x, shw, 640, 270); bAt(bs, 400, 420, t, x, 2, W(2, 'تعداد مساوی از هر رنگ'));
    };
  };

  /* ───────── s08: ت۱ ص۲۰۱ — تاس مسعود ───────── */
  A.masud = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['ت۱: تاس مسعود', 0, W(0, 'مسعود')]], gap: 290, cs: 19 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    var cnt = [3, 7, 1, 4, 8, 7];
    var B = cnt.map(function () { return bar(L, '#a5d8ff'); });
    var nE = cnt.map(function (_, i) { return pc(L, L, faNum(i + 1), INK, '#fff', 15); });
    var cE = cnt.map(function (v, i) { return pc(L, L, faNum(v), BLUE, '#e7f5ff', 15); });
    var sumE = eqc(L, L, '۳+۷+۱+۴+۸+۷ = ۳۰ بار', INK, 21);
    var moreE = pc(L, L, 'بیشترین: عدد ۵ (۸ بار)', ORA, '#fff4e6', 16);
    var eqE = pc(L, L, 'پ: ۲ و ۶ مساوی‌اند (هر دو ۷ بار)', TEAL, '#ebfbee', 16);
    var tk = tick(L, .9);
    var hi5 = halo(L, GOLD, 9), hi26 = halo(L, TEAL, 9);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      pcoT(txtE(L, 'خلاصهٔ یادداشت تاس‌های مسعود', TEAL, 16), 280, 110, p(0, 0, .7));
      B.forEach(function (e, i) { e.set(cl(p(1, 'عدد یک، سه بار', .8) * 6 - i), 100 + i * 72, cnt[i] * 21, 350); });
      nE.forEach(function (e, i) { pcoT(e, 100 + i * 72, 375, cl(p(1, 'عدد یک، سه بار', .8) * 6 - i)); });
      cE.forEach(function (e, i) { pcoT(e, 100 + i * 72, 350 - cnt[i] * 21 - 20, cl(p(1, 'عدد یک، سه بار', .8) * 6 - i)); });
      pcoT(sumE, 280, 415, cl(p(2, 'سی بار', .85) * 1.5 - .5));
      haloSet(hi5, 'M' + f2([100 + 4 * 72 - 24, 350 - 8 * 21]) + ' L' + f2([100 + 4 * 72 + 24, 350 - 8 * 21]) + ' L' + f2([100 + 4 * 72 + 24, 350]) + ' L' + f2([100 + 4 * 72 - 24, 350]) + ' Z', cl(p(3, 'مال عدد پنج', .85) * 1.6 - .6));
      pcoT(moreE, 170, 460, cl(p(3, 'مال عدد پنج', .85) * 1.6 - .6));
      haloSet(hi26, 'M' + f2([100 + 1 * 72 - 24, 350 - 7 * 21]) + ' L' + f2([100 + 5 * 72 + 24, 350 - 7 * 21]) + ' L' + f2([100 + 5 * 72 + 24, 350]) + ' L' + f2([100 + 1 * 72 - 24, 350]) + ' Z', cl(p(4, 'دو و شش', .85) * 1.6 - .6) * .8);
      pcoT(eqE, 415, 460, cl(p(4, 'دو و شش', .85) * 1.6 - .6));
      pcoT(tk, 520, 160, cl(p(4, 'دو و شش', .85) * 1.8 - .8));
      thk(x, shw, 640, 270); bAt(bs, 440, 460, t, x, 4, W(4, 'دو و شش'));
    };
  };

  /* ───────── s09: پ و ت ص۲۰۱ — چرخندهٔ دو بازیکن ───────── */
  A.spin2 = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['پ و ت: چرخندهٔ دو بازیکن', 0, W(0, 'بازیکن دوم')]], gap: 290, cs: 19 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    var spP = spinner(L, [160, 270], 76, ['#69db7c', '#b197fc', '#69db7c', '#b197fc', '#69db7c', '#b197fc', '#69db7c', '#b197fc'], 15);
    var spT = spinner(L, [430, 270], 76, ['#69db7c', '#69db7c', '#69db7c', '#ffdeeb', '#ffdeeb', '#ffdeeb', '#ffdeeb', '#ffdeeb'], 15);
    var l1 = pc(L, L, 'پ: سبز در برابر بنفش', PUR, '#f3f0ff', 15);
    var l2 = pc(L, L, 'ت: سبز در برابر بقیهٔ رنگ‌ها', INK, '#fff', 15);
    var a1 = pc(L, L, 'پ: ناحیه‌ها مساوی → عادلانه', GRN, '#ebfbee', 15);
    var a2 = pc(L, L, 'ت: سبز از بقیه کوچک‌تر → شانس دوم بیشتر', RED, '#fff0f6', 15);
    var tk = tick(L, .9);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      pcoT(txtE(L, 'دو چرخنده، دو بازیکن', TEAL, 16), 280, 115, p(0, 0, .7));
      spP.set(cl(p(0, 0, .8)));
      pcoT(l1, 160, 165, cl(p(0, 0, .8)));
      pcoT(a1, 160, 385, cl(p(1, 'بازی عادلانه است', .85) * 1.5 - .5));
      spT.set(cl(p(2, 'در غیر این صورت', .85)));
      pcoT(l2, 430, 165, cl(p(2, 'در غیر این صورت', .85)));
      pcoT(a2, 430, 385, cl(p(3, 'ناعادلانه', .85) * 1.5 - .5));
      pcoT(tk, 530, 270, cl(p(3, 'ناعادلانه', .85) * 1.7 - .7));
      thk(x, shw, 640, 270); bAt(bs, 530, 270, t, x, 3, W(3, 'ناعادلانه'));
    };
  };

  /* ───────── s10: ت۲ ص۲۰۲ — سکه و «هر بار رو» ───────── */
  A.coin2 = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['ت۲: همیشه رو؟', 0, W(0, 'هر بار رو بیاید')]], gap: 290, cs: 19 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    /* سکهٔ بزرگ */
    var coin = g(L); S(coin, 'circle', { cx: 150, cy: 260, r: 72, fill: GOLD, stroke: '#e67700', 'stroke-width': 5 });
    T(coin, 0, -6, 'رو', { size: 30, w: 900, fill: '#8a4d00', raw: true }); T(coin, 0, 30, 'یا پشت؟', { size: 16, w: 900, fill: '#8a4d00', raw: true });
    op(coin, 0);
    var seq = ['رو', 'پشت', 'رو', 'رو', 'پشت'].map(function (s, i) {
      var c = g(L); K.rr(c, -26, -26, 52, 52, 26, s === 'رو' ? GOLD : '#dee2e6', '#e67700', 3);
      T(c, 0, 1, s, { size: 16, w: 900, fill: s === 'رو' ? '#8a4d00' : INK, raw: true }); op(c, 0); return c;
    });
    var a1 = pc(L, L, 'ممکن است؛ ولی احتمالش کم است', INK, '#fff', 16);
    var a2 = pc(L, L, 'معمولاً ترکیبی از رو و پشت می‌شود', TEAL, '#ebfbee', 16);
    var tk = tick(L, .9);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      pcoT(txtE(L, 'سکه را پنج بار بیندازیم', TEAL, 16), 280, 115, p(0, 0, .7));
      op(coin, cl(p(0, 0, .8)));
      seq.forEach(function (c, i) { pop(c, 320 + i * 52, 240, cl(p(1, 'احتمالش کم است', .85) * 5 - i)); });
      pcoT(a1, 400, 320, cl(p(1, 'احتمالش کم است', .85) * 1.5 - .5));
      pcoT(a2, 400, 380, cl(p(2, 'ترکیبی از رو و پشت', .85) * 1.5 - .5));
      pcoT(tk, 560, 190, cl(p(2, 'ترکیبی از رو و پشت', .85) * 1.7 - .7));
      thk(x, shw, 640, 270); bAt(bs, 400, 445, t, x, 2, W(2, 'ترکیبی از رو و پشت'));
    };
  };

  /* ───────── s11: ت۳ ص۲۰۲ — سینا و مینا ───────── */
  A.wheel3 = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['ت۳: کدام درست می‌گوید؟', 0, W(0, 'درست می‌گویند')]], gap: 290, cs: 19 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    /* چرخندهٔ کتاب: زرد یک برش بزرگ (۱۲۰°)، سبز دو برش باریک، آبی یک برش، بقیه سفید */
    var plan = [[120, GOLD], [40, '#69db7c'], [40, '#69db7c'], [40, SKY], [30, '#f8f9fa'], [30, '#f8f9fa'], [30, '#f8f9fa'], [30, '#f8f9fa']];
    var wedges = []; var a0 = -90;
    plan.forEach(function (q) { wedges.push(wedge(L, [170, 275], 88, a0, q[0], q[1])); a0 -= q[0]; });
    var rim = S(g(L), 'circle', { cx: 170, cy: 275, r: 94, fill: 'none', stroke: BLUE, 'stroke-width': 9 }); op(rim, 0);
    var nd = needle(L, [170, 275], 88, 30);
    var s1 = pc(L, L, 'سینا: سبز ۲ قسمت، زرد ۱، آبی ۱', INK, '#fff', 14);
    var s2 = pc(L, L, 'مینا: کسریِ زرد بیشتر است', INK, '#fff', 14);
    var ans = pc(L, L, 'مینا درست می‌گوید: زرد ≈ ⅓ چرخنده', GRN, '#ebfbee', 16);
    var les = pc(L, L, 'ناحیهٔ بزرگ‌تر = احتمال بیشتر؛ نه شمارهٔ قسمت', PUR, '#f3f0ff', 15);
    var tk = tick(L, .9);
    var hi = halo(L, GOLD, 9);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      pcoT(txtE(L, 'چرخندهٔ سینا و مینا', TEAL, 16), 250, 115, p(0, 0, .7));
      var aw = cl(p(0, 0, .8));
      wedges.forEach(function (w) { w.set(aw); });
      op(rim, aw); nd.set(aw, 30);
      pcoT(s1, 430, 205, cl(p(1, 'دو قسمت چرخنده، سبز رنگ است', .85)));
      pcoT(s2, 430, 265, cl(p(2, 'کسرهای دیگر است', .85)));
      var a4 = p(3, 'مینا درست می‌گوید', .85);
      haloSet(hi, 'M' + f2(pol([170, 275], 80, -90)) + ' L' + f2(pol([170, 275], 80, -210)) + ' L' + f2(pol([170, 275], 44, -210)) + ' L' + f2(pol([170, 275], 44, -90)) + ' Z', cl(a4 * 1.5 - .5));
      pcoT(ans, 430, 325, cl(a4 * 1.5 - .5));
      pcoT(les, 290, 420, cl(p(4, 'اندازهٔ ناحیه', .85) * 1.5 - .5));
      pcoT(tk, 500, 420, cl(p(4, 'اندازهٔ ناحیه', .85) * 1.7 - .7));
      thk(x, shw, 640, 270); bAt(bs, 500, 420, t, x, 4, W(4, 'اندازهٔ ناحیه'));
    };
  };

  /* ───────── s12: ت۴ ص۲۰۲ — رنگ‌کردن چرخنده ───────── */
  A.paint8 = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['ت۴: رنگ‌کردن چرخنده', 0, W(0, 'رنگ کنید')]], gap: 290, cs: 19 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    /* ۸ برش خالی ۴۵° */
    var plan = [[BLUE, '#4dabf7'], [BLUE, '#4dabf7'], ['#69db7c', '#69db7c'], ['#69db7c', '#69db7c'], '#f8f9fa', '#f8f9fa', '#f8f9fa', '#f8f9fa'];
    var SP = spinner(L, [280, 265], 86, plan.map(function (q) { return Array.isArray(q) ? q[1] : q; }), 20);
    var l1 = pc(L, L, 'آبی ۲ = سبز ۲ → احتمال مساوی', BLUE, '#e7f5ff', 15);
    var l2 = pc(L, L, 'سفید ۴ از ۸ → از همه بیشتر', INK, '#fff', 15);
    var alt = pc(L, L, 'جواب‌های دیگر: ۱و۱و۶ یا ۳و۳و۲', TEAL, '#ebfbee', 14);
    var tk = tick(L, .9);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      pcoT(txtE(L, 'هشت قسمت خالی؛ با شرط رنگ کن', TEAL, 16), 280, 115, p(0, 0, .7));
      var a2 = p(1, 'دو قسمت آبی، دو قسمت سبز', .85);
      SP.set(cl(p(0, 0, .8)), function (i, a) { return i < 2 ? cl(a2 * 2.4 - i) : i < 4 ? cl(a2 * 2.4 - i) : cl(p(2, 'چهار قسمت سفید', .85) * 4.4 - (i - 4)); });
      pcoT(l1, 150, 410, cl(a2 * 1.5 - .5));
      pcoT(l2, 420, 410, cl(p(2, 'چهار قسمت سفید', .85) * 1.5 - .5));
      pcoT(alt, 280, 465, cl(p(3, 'آبی و سبز مساوی، سفید از هر دو بیشتر', .85) * 1.4 - .4));
      pcoT(tk, 510, 465, cl(p(3, 'آبی و سبز مساوی، سفید از هر دو بیشتر', .85) * 1.6 - .6));
      thk(x, shw, 640, 270); bAt(bs, 510, 465, t, x, 3, W(3, 'آبی و سبز مساوی، سفید از هر دو بیشتر'));
    };
  };

  /* ───────── s13: گفت‌وگوی سینا و مینا — ناحیه‌نگاه ───────── */
  A.dialog = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['سینا و مینا', 0, W(0, 'دو قسمت چرخنده، سبز رنگ است')]], gap: 290, cs: 19 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    var plan = [[120, GOLD], [40, '#69db7c'], [40, '#69db7c'], [40, SKY], [30, '#f8f9fa'], [30, '#f8f9fa'], [30, '#f8f9fa'], [30, '#f8f9fa']];
    var wedges = []; var a0 = -90;
    plan.forEach(function (q) { wedges.push(wedge(L, [170, 275], 88, a0, q[0], q[1])); a0 -= q[0]; });
    var rim = S(g(L), 'circle', { cx: 170, cy: 275, r: 94, fill: 'none', stroke: BLUE, 'stroke-width': 9 }); op(rim, 0);
    var nd = needle(L, [170, 275], 88, 55);
    var s1 = pc(L, L, 'سینا: «دو قسمت سبز است؛ زرد و آبی هر کدام یک قسمت»', INK, '#fff', 14);
    var s2 = pc(L, L, 'مینا: «کسری که زرد است، بیشتر از بقیه است»', INK, '#fff', 14);
    var rule = pc(L, L, 'ملاک: کسری از چرخنده؛ زرد ≈ ⅓ → مینا دربارهٔ بیشترین درست است', GRN, '#ebfbee', 14);
    var les = pc(L, L, 'قانون: ناحیهٔ بزرگ‌تر = احتمال بیشتر؛ حتی با قسمت‌های کمتر', TEAL, '#ebfbee', 15);
    var tk = tick(L, .9);
    var hi = halo(L, GOLD, 9);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      pcoT(txtE(L, 'دوباره گفت‌وگو، این بار با ناحیه‌نگاه', TEAL, 16), 270, 110, p(0, 0, .7));
      var aw = cl(p(0, 0, .8));
      wedges.forEach(function (w) { w.set(aw); });
      op(rim, aw); nd.set(aw, 55);
      pcoT(s1, 440, 195, cl(p(0, 0, .8) * 1.5 - .5));
      pcoT(s2, 440, 255, cl(p(1, 'کسرهای دیگر است', .85)));
      var a3 = p(2, 'کسری از چرخنده', .85);
      haloSet(hi, 'M' + f2(pol([170, 275], 80, -90)) + ' L' + f2(pol([170, 275], 80, -210)) + ' L' + f2(pol([170, 275], 44, -210)) + ' L' + f2(pol([170, 275], 44, -90)) + ' Z', cl(a3 * 1.5 - .5));
      pcoT(rule, 440, 320, cl(a3 * 1.5 - .5));
      pcoT(les, 290, 420, cl(p(3, 'کلید تمرین سه', .85) * 1.5 - .5));
      pcoT(tk, 500, 420, cl(p(3, 'کلید تمرین سه', .85) * 1.7 - .7));
      thk(x, shw, 640, 270); bAt(bs, 500, 420, t, x, 3, W(3, 'کلید تمرین سه'));
    };
  };

  /* ───────── s14: جمع‌بندی درس ۳ ───────── */
  A.summary = function (sv, cx) {
    var W = Wm(cx), bd = K.board(sv);
    var hd = g(sv); K.rr(hd, -190, -40, 380, 80, 40, C.teal); T(hd, 0, 2, 'جمع‌بندی درس احتمال', { size: 30, fill: '#fff', w: 900 });
    var n1 = pc(sv, sv, '۱: عبارت‌های احتمال: حتم، برابر، شاید، ممکن است، کم، زیاد', TEAL, '#ebfbee', 15);
    var n2 = pc(sv, sv, '۲: احتمال = کسری از حالت‌های مطلوب (دایره ۳/۶ تاس؛ زرد ۱/۱۰ دکمه)', BLUE, '#e7f5ff', 15);
    var n3 = pc(sv, sv, '۳: بازی عادلانه = شانس برنده شدن مساوی (رو/پشت؛ ناحیه‌های مساوی)', PUR, '#f3f0ff', 15);
    var end = g(sv); K.rr(end, -170, -34, 340, 68, 34, '#fff'); T(end, 0, -2, 'خسته نباشی!', { size: 26, fill: C.teal, w: 900, raw: true }); T(end, 0, 24, 'آموزگارت، مهدی شریفیان', { size: 16, fill: INK, w: 900, raw: true });
    return function (t, P, x) {
      var p = PPf(P, W); bd.set(x.clk);
      var oB = 1 - p(4, 0, .55);
      pop(hd, 380, 240, p(0, .05, .7) * (1 - p(1, 0, .5)));
      chipAt(n1, 380, 255, p(1, 'نکتهٔ یک', .6) * oB);
      chipAt(n2, 380, 305, p(2, 'نکتهٔ دو', .6) * oB);
      chipAt(n3, 380, 355, p(3, 'نکتهٔ سه', .6) * oB);
      pop(end, 380, 265, p(4, 0, .8));
    };
  };

  TB.solve(A, {});
  return A;
});
