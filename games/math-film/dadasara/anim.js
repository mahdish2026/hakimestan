/*!
 * math-film/dadasara/anim.js — پویانمایی صحنه‌های فیلم «جمع‌آوری و نمایش داده‌ها» (درس ۱ فصل ۷، صص ۱۸۶–۱۹۲)
 * ابزارها: ../anim-kit.js → K.tools()
 * قاعده: هیچ چیز یکهو نه. جدول‌ها خانه‌به‌خانه پر می‌شوند، ستون‌ها با شمردن بلند می‌شوند،
 * دایره قسمت‌به‌قسمت رنگ می‌گیرد، قطعه‌های خط شکسته با سه رنگ کشیده می‌شوند و تغییر هر فاصله جدا حساب می‌شود.
 */
MATHFILM.anims(function (K) {
  'use strict';
  var C = K.C, g = K.g, S = K.S, T = K.T, at = K.at, op = K.op, pop = K.pop, cl = K.cl, eio = K.eio, eo = K.eo, lerp = K.lerp, seg = K.seg;
  var A = {};
  var TB = K.tools(), Wf = TB.Wf, setT = TB.setT, fillc = TB.fillc, ch = TB.ch, lab = TB.lab, bAt = TB.bAt, qs = TB.qs;
  var GOLD = '#ffd43b', BLUE = '#1c7ed6', ORA = '#f76707', GRN = '#2b8a3e', PNK = '#e64980', PUR = '#7048e8', RED = '#e03131', INK = '#343a40', TEAL = '#0ca678', SKY = '#1098ad';
  var RAD = Math.PI / 180;

  /* ───── هندسهٔ مشترک ───── */
  function pol(c, r, a) { return [c[0] + r * Math.cos(a * RAD), c[1] - r * Math.sin(a * RAD)]; }
  function svgA(p, q) { return Math.atan2(q[1] - p[1], q[0] - p[0]) / RAD; }
  function f1(v) { return (+v).toFixed(1); }
  function f2(p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }
  function mid(p, q) { return [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; }
  function l2(p, q, u) { return [lerp(p[0], q[0], u), lerp(p[1], q[1], u)]; }
  function add(p, v, k) { k = k == null ? 1 : k; return [p[0] + v[0] * k, p[1] + v[1] * k]; }
  function arcPts(c, r, a0, sw) { var o = [], n = Math.max(3, Math.ceil(Math.abs(sw) / 5)); for (var i = 0; i <= n; i++) o.push(pol(c, r, a0 + sw * i / n)); return o; }
  function piePath(c, r, a0, sw) { return 'M' + f2(c) + ' L' + arcPts(c, r, a0, sw).map(f2).join(' L') + ' Z'; }
  function pathL(pts, z) { return 'M' + pts.map(f2).join(' L') + (z ? ' Z' : ''); }
  function glow(u) { return u > 0 && u < 1 ? Math.sin(u * Math.PI) : 0; }
  function Wm(cx) { var W = Wf(cx), m = {}; return function (i, n, off) { var k = i + '|' + n + '|' + (off || 0); if (!(k in m)) m[k] = W(i, n, off); return m[k]; }; }
  function PPf(P, W) { return function (i, n, d, off, dl) { return P(i, typeof n === 'string' ? W(i, n, off) : (n || 0), d, dl); }; }
  function out(p, o) { return o == null ? 0 : typeof o === 'number' ? p(o, 0, .5) : p(o[0], o[1], .5, o[2] || 0); }
  function put(e, x, y, a) { if (a <= 0) { op(e, 0); return; } at(e, x, y, .6 + .4 * eo(cl(a))); op(e, cl(a * 2)); }
  function ln(p, col, w, dash) { var e = S(p, 'line', { stroke: col || INK, 'stroke-width': w || 4, 'stroke-linecap': 'round', 'stroke-dasharray': dash || null }); op(e, 0); return e; }
  function lnSet(e, a, x1, y1, x2, y2) { if (a <= 0) { op(e, 0); return; } op(e, 1); var u = eio(a); e.setAttribute('x1', x1); e.setAttribute('y1', y1); e.setAttribute('x2', lerp(x1, x2, u).toFixed(1)); e.setAttribute('y2', lerp(y1, y2, u).toFixed(1)); }
  function sgm(p, col, w, dash) { var e = ln(p, col, w, dash); return { g: e, set: function (a, P1, P2, fd) { if (!P1 || a <= 0 || fd === 0) { op(e, 0); return; } op(e, fd == null ? 1 : fd); lnSet(e, a, P1[0], P1[1], P2[0], P2[1]); } }; }
  function opl(p, col, w, dash) {
    var e = S(p, 'path', { fill: 'none', stroke: col || INK, 'stroke-width': w || 5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-dasharray': dash || null }); op(e, 0);
    return { g: e, set: function (a, pts, fd) { if (a <= 0 || fd === 0 || !pts) { op(e, 0); return; } op(e, fd == null ? 1 : fd); e.setAttribute('d', pathL(pts)); } };
  }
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
  function cross(p, s) {
    var c = g(p); S(c, 'circle', { r: 20 * (s || 1), fill: RED });
    S(c, 'path', { d: 'M-8 -8 L8 8 M8 -8 L-8 8', stroke: '#fff', 'stroke-width': 5, 'stroke-linecap': 'round', transform: s ? 'scale(' + s + ')' : null });
    return c;
  }
  function think(sv, L) { var q = K.qmark(L, L); return function (x, sh, X, Y) { pop(q, X || 620, Y || 300, (x.wait ? 1 : 0) * sh); }; }
  function CS(sv, L, arr) {
    var E = arr.map(function (q) { return q.r ? pc(sv, L, q.t, q.c || INK, q.bg || '#fff', q.z || 17) : eqc(sv, L, q.t, q.c || INK, q.z || 19); });
    return { els: E, draw: function (p) { arr.forEach(function (q, k) { chipAt(E[k], q.x, q.y, p(q.i, q.n == null ? 0 : q.n, .6, q.d || 0), out(p, q.o)); }); } };
  }
  function nl(p, s, col, size) { var e = T(p, 0, 0, s, { size: size || 20, w: 900, fill: col || INK, stroke: '#fff', sw: 5, ltr: true }); op(e, 0); return e; }
  function txtE(p, s, col, size) { var e = T(p, 0, 0, s, { size: size || 17, w: 900, fill: col || INK, stroke: '#fff', sw: 4 }); op(e, 0); return e; }
  function tbl(L, cols, ys, h, head) {
    var c = g(L);
    ys.forEach(function (y, r) { cols.forEach(function (q) { K.rr(c, q[0] - q[1] / 2, y - h / 2, q[1], h, 0, r === 0 ? (head || '#ffa8a8') : r % 2 ? '#fff3bf' : '#ffec99', '#7048e8', 1.5); }); });
    op(c, 0); return c;
  }
  function pcoT(e, x, y, a) { at(e, x, y); op(e, cl(a)); }
  /* ستونِ نمودار ستونی: از کف بلند می‌شود */
  function bar(L, col) {
    var c = g(L), f = S(c, 'rect', { width: 34, rx: 5, fill: col, stroke: '#fff', 'stroke-width': 2 }); op(c, 0);
    return { g: c, set: function (a, x, h, y0) { if (a <= 0) { op(c, 0); return; } op(c, a); var hh = Math.max(2, h * eo(cl(a))); f.setAttribute('x', x - 17); f.setAttribute('height', hh.toFixed(1)); f.setAttribute('y', (y0 - hh).toFixed(1)); } };
  }
  function pieSec(L, c, r, a0, sw, col) {
    var e = S(g(L), 'path', { d: piePath(c, r, a0, sw), fill: col, stroke: '#fff', 'stroke-width': 3, 'stroke-linejoin': 'round' }); op(e, 0);
    return e;
  }
  function halo(p, col, w) { var e = S(p, 'path', { fill: 'none', stroke: col || GOLD, 'stroke-width': w || 10, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', opacity: 0 }); op(e, 0); return e; }
  function haloSet(e, d, a) { if (a <= 0) { op(e, 0); return; } if (e.__d !== d) { e.__d = d; e.setAttribute('d', d); } op(e, a); }

  /* ───────── s00: شروع درس ۱ فصل ۷ ───────── */
  A.intro = function (sv, cx) {
    var W = Wm(cx), bd = K.board(sv);
    var rib = g(sv); K.rr(rib, -210, -44, 420, 88, 44, C.teal); T(rib, 0, 2, 'جمع‌آوری و نمایش داده‌ها', { size: 34, fill: '#fff', w: 900 });
    var chp = g(sv); K.rr(chp, -280, -22, 560, 44, 22, GOLD); T(chp, 0, 1, 'ریاضی پنجم · فصل ۷: آمار و احتمال · صفحه‌های ۱۸۶ تا ۱۹۲', { size: 19, fill: '#5c3d00', w: 900 });
    /* چهار نوع نمایش */
    var cards = [];
    [['جدول داده‌ها', '#ffd8a8'], ['نمودار ستونی', '#a5d8ff'], ['نمودار خط شکسته', '#b2f2bb'], ['نمودار دایره‌ای', '#ffec99']].forEach(function (q, i) {
      var c = g(sv); K.rr(c, -80, -26, 160, 52, 14, q[1], '#e8590c', 2); T(c, 0, 2, q[0], { size: 17, w: 900, fill: INK, raw: true }); op(c, 0); cards.push(c);
    });
    var note = K.card(sv, sv, 360, 120, { fill: '#fff', stroke: C.teal });
    T(note, 0, -24, 'اول خودت فکر کن', { size: 26, w: 900, raw: true }); T(note, 0, 26, 'جوابت را بنویس؛ بعد ادامه را بزن', { size: 18, w: 900, fill: INK, raw: true });
    return function (t, P, x) {
      var p = PPf(P, W); bd.set(x.clk);
      pop(rib, 380, 200, p(0, 0, .8));
      pop(chp, 380, 290, p(0, 0, .8, .1));
      cards.forEach(function (c, i) { pop(c, 130 + i * 167, 370, p(2, 'نمودار ستونی', .7, i * .12)); });
      pop(note, 380, 265, p(3, 'هر جا فیلم ایستاد', .7));
    };
  };

  /* ───────── s01: فعالیت ص۱۸۶ — جدول بازی‌ها ───────── */
  A.table = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['جدول بازی‌ها', 0, W(0, 'جدول می‌گوید')]], gap: 290, cs: 19 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    var names = ['پویا', 'مبین', 'مانی', 'آرمان', 'امیر'], vals = ['۶', '۴٫۵', '۵', '۵', '۵٫۵'];
    var grid = tbl(L, [[300, 150], [170, 150]], [150, 190, 230, 270, 310, 350], 36, '#ffa8a8');
    var hd1 = pc(L, 'نام', INK, '#ffd8a8', 17), hd2 = pc(L, 'مدت بازی (ساعت)', INK, '#ffd8a8', 14);
    var nE = names.map(function (s) { return pc(L, s, INK, '#fff', 16); });
    var vE = vals.map(function (s) { return eqc(L, s, PUR, 18); });
    var hiA = halo(L, GOLD, 8), hiB = halo(L, SKY, 8), hiR = halo(L, RED, 8);
    var dA = 'M' + f2([225, 170]) + ' L' + f2([385, 170]) + ' L' + f2([385, 370]) + ' L' + f2([225, 370]) + ' Z';
    var dB = 'M' + f2([225, 210]) + ' L' + f2([385, 210]) + ' L' + f2([385, 250]) + ' L' + f2([225, 250]) + ' Z';
    var dR = 'M' + f2([225, 290]) + ' L' + f2([385, 290]) + ' L' + f2([385, 330]) + ' L' + f2([225, 330]) + ' Z';
    var tk = tick(L, .85);
    var CA = CS(sv, L, [
      { t: 'داده و جدول داده‌ها', i: 1, n: 'جدول داده‌ها گفته', x: 560, y: 150, c: TEAL, r: 1, bg: '#ebfbee' },
      { t: 'امیر: ۵٫۵ ساعت (بیشتر از همه)', i: 2, n: 'پس امیر بیشتر از بقیه بازی می‌کند', x: 565, y: 215, c: ORA, r: 1, z: 16 },
      { t: 'مبین: ۴٫۵ ساعت (کمتر از همه)', i: 3, n: 'پس مبین کمتر از بقیه بازی می‌کند', x: 565, y: 255, c: SKY, r: 1, z: 16 },
      { t: 'عدد ۵: دو بار (مانی و آرمان)', i: 4, n: 'دو بار آمده', x: 565, y: 300, c: RED, r: 1, z: 16, bg: '#fff5f5' }
    ]);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      var a0 = p(0, 'جدول می‌گوید', .7); op(grid, a0);
      pcoT(hd1, 300, 150, a0); pcoT(hd2, 170, 150, a0);
      nE.forEach(function (e, i) { pcoT(e, 300, ys_(i), cl(a0 * 6 - i) * a0); });
      vE.forEach(function (e, i) { pcoT(e, 170, ys_(i), cl(a0 * 6 - i) * a0); });
      function ys_(i) { return 190 + i * 40; }
      var a1 = p(1, 'جدول داده‌ها گفته', .7);
      haloSet(hiA, dA, p(2, 'بزرگ‌ترین‌شان', .8)); haloSet(hiB, dB, p(3, 'کوچک‌ترین عدد', .8)); haloSet(hiR, dR, p(4, 'دو بار آمده', .8));
      var a4 = p(4, 'می‌شماریم', .8);
      CA.draw(p); pcoT(tk, 300, 405, a4);
      thk(x, shw, 620, 130); bAt(bs, 300, 405, t, x, 4, W(4, 'می‌شماریم'));
    };
  };

  /* ───────── s02: دو نمودار با دو مقیاس ───────── */
  A.scales = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['دو نمودار مانی و مبین', 0, W(0, 'به دقت نگاه')]], gap: 290, cs: 19 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    var names = ['پویا', 'مبین', 'مانی', 'آرمان', 'امیر'], hrs = [6, 4.5, 5, 5, 5.5];
    /* نمودار مانی (راست): محور ۰..۷ هر خانه ۱ ؛ نمودار مبین (چپ): محور ۴..۷ هر خانه ۰٫۵ */
    function chart(bx, y0, lo, hi, step, col, title) {
      var g0 = g(L);
      var unit = 30, ph = (hi - lo) * unit;
      var ax = sgm(g0, INK, 3.5), ay = sgm(g0, INK, 3.5);
      var ticks = [];
      for (var v = lo; v <= hi + 1e-9; v += step) { ticks.push(nl(g0, String(v).replace('4.5', '۴٫۵').replace('5.5', '۵٫۵').replace(/[0-9]/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'[d]; }), '#495057', 14)); }
      var bars = [], labs = [];
      return { g: g0, ticks: ticks, bars: bars, labs: labs, ax: ax, ay: ay,
        build: function () {
          var X0 = bx + 20, X1 = bx + 200, y0b = y0;
          ax.set(1, [X0, y0b], [X1 + 24, y0b]); ay.set(1, [X0, y0b], [X0, y0b - ph - 14]);
          ticks.forEach(function (e, i) { var v = lo + i * step; pcoT(e, X0 - 14, y0b - (v - lo) * unit, 0); });
          names.forEach(function (n, i) { var e = pc(L, n, INK, '#fff', 13); labs.push(e); pcoT(e, X0 + 20 + i * 34, y0b + 22, 0); });
          hrs.forEach(function (h, i) { var e = bar(L, col); bars.push(e); e.set(0, 0, 0, 0); });
        },
        draw: function (aT, aB, aBars) {
          var ph2 = (hi - lo) * unit;
          ticks.forEach(function (e, i) { var v = lo + i * step; pcoT(e, bx + 6, y0 - (v - lo) * unit, aT * cl(aB * 9 - i)); });
          names.forEach(function (n, i) { pcoT(labs[i], bx + 40 + i * 34, y0 + 22, aT); });
          hrs.forEach(function (h, i) { bars[i].set(cl(aBars * 5 - i), bx + 40 + i * 34, h * unit, y0); });
        }, X0: bx + 20, X1: bx + 200 };
    }
    var MA = chart(420, 460, 0, 7, 1, ORA), MB = chart(90, 460, 4, 7, 0.5, SKY);
    MA.build(); MB.build();
    var t1 = pc(L, 'نمودار مانی (ستونی)', TEAL, '#e7f5ff', 15), t2 = pc(L, 'نمودار مبین (ستونی)', SKY, '#e7f5ff', 15);
    var ax1 = pc(L, 'محور افقی: نام بچه‌ها', INK, '#fff', 13), ax2 = pc(L, 'محور عمودی: مدت بازی (ساعت)', INK, '#fff', 13);
    var r1 = sgm(L, RED, 3.5), r2 = sgm(L, RED, 3.5);
    var tk = tick(L, .9);
    var CA = CS(sv, L, [
      { t: 'مبین: از ۴، هر خانه ۰٫۵', i: 1, n: 'از چهار شروع', x: 200, y: 115, c: SKY, r: 1, z: 15 },
      { t: 'مانی: از ۰، هر خانه ۱', i: 1, n: 'عددها از صفر شروع می‌شوند', x: 570, y: 115, c: ORA, r: 1, z: 15 },
      { t: 'ستون‌های مبین بلندتر دیده می‌شوند', i: 2, n: 'بلندتر دیده', x: 200, y: 145, c: RED, r: 1, z: 15, bg: '#fff5f5' },
      { t: 'شباهت: هر دو همین داده‌ها را نشان می‌دهند', i: 3, n: 'شباهت', x: 380, y: 95, c: GRN, r: 1, z: 15, bg: '#ebfbee' },
      { t: 'تفاوت: محور عمودی', i: 4, n: 'همان محور عمودی است', x: 380, y: 65, c: PUR, r: 1, z: 15 },
      { t: 'اول محورها را بخوان، بعد نتیجه بگیر', i: 5, n: 'اول محورها را بخوان', x: 380, y: 515, c: TEAL, r: 1, z: 16, bg: '#ebfbee' }
    ]);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      var a0 = p(0, 'به دقت نگاه', .8);
      pcoT(t1, 540, 145, a0); pcoT(t2, 205, 145, a0);
      var aT = p(0, 'محور افقی', .8); pcoT(ax1, 380, 510, aT); pcoT(ax2, 380, 130, p(0, 'مدت بازی', .8));
      var a1 = p(1, 'از چهار شروع', .8);
      MA.draw(a0, a1, p(2, 'بلندتر دیده', .7)); MB.draw(a0, a1, p(2, 'بلندتر دیده', .7));
      var a2 = p(2, 'بلندتر دیده', .8);
      r1.set(a2, [404, 350], [404, 250]); r2.set(a2, [549, 350], [549, 265]);
      var a3 = p(3, 'شباهت', .8);
      var a4 = p(4, 'همان محور عمودی است', .8);
      var a5 = p(5, 'اول محورها را بخوان', .85);
      CA.draw(p); pcoT(tk, 620, 515, a5);
      thk(x, shw, 380, 250); bAt(bs, 620, 515, t, x, 5, W(5, 'نتیجه بگیر'));
    };
  };

  /* ───────── s03: جدول درصدها و دایرهٔ امیر ───────── */
  A.pieamir = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['نمودار دایره‌ای امیر', 0, W(0, 'دایره‌ای از همین داده‌ها')]], gap: 300, cs: 19 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    var C0 = [225, 300], R0 = 100;
    /* شش‌قسمتی: ۴٫۵ آبی (۶۰)، ۵ قرمز (۱۲۰)، ۵٫۵ سبز (۶۰)، ۶ بنفش (۶۰) — از بالا ساعتگرد */
    var secs = [
      pieSec(L, C0, R0, 90, -60, '#4dabf7'), pieSec(L, C0, R0, 30, -120, '#fa5252'),
      pieSec(L, C0, R0, -90, -60, '#51cf66'), pieSec(L, C0, R0, -150, -60, '#9775fa'),
      pieSec(L, C0, R0, -210, -60, '#adb5bd'), pieSec(L, C0, R0, -270, -60, '#adb5bd')];
    var pl1 = pc(L, '۴٫۵ ساعت: ۲۰٪', '#1864ab', '#d0ebff', 14), pl2 = pc(L, '۵ ساعت: ۴۰٪', '#c92a2a', '#ffe3e3', 14),
      pl3 = pc(L, '۵٫۵ ساعت: ۲۰٪', '#2b8a3e', '#ebfbee', 14), pl4 = pc(L, '۶ ساعت: ۲۰٪', '#5f3dc4', '#e5dbff', 14);
    var cols = [[560, 130], [440, 120], [320, 120]], ys = [160, 200, 240, 280, 320, 360];
    var grid = tbl(L, cols, ys, 34, '#ffa8a8');
    var hE = [pc(L, 'مدت بازی (ساعت)', INK, '#ffd8a8', 13), pc(L, 'تعداد افراد', INK, '#ffd8a8', 14), pc(L, 'درصد افراد', INK, '#ffd8a8', 14)];
    var rows = [['۴٫۵', '۱'], ['۵', '۲'], ['۵٫۵', '۱'], ['۶', '۱'], ['مجموع', '۵']];
    var rE = rows.map(function (r) { return [pc(L, r[0], INK, '#fff', 15), eqc(L, r[1], PUR, 17)]; });
    var pE = ['۲۰٪', '۴۰٪', '۲۰٪', '۲۰٪', '۱۰۰٪'].map(function (s) { return eqc(L, s, GRN, 17); });
    var tk = tick(L, .9);
    var CA = CS(sv, L, [
      { t: 'از داده‌های صفحهٔ قبل: پنج نفر', i: 1, n: 'پنج نفرند', x: 570, y: 120, c: TEAL, r: 1, bg: '#ebfbee' },
      { t: 'یک‌پنجم = ۲۰ درصد', i: 3, n: 'یک‌پنجم', x: 570, y: 155, c: ORA, r: 1, bg: '#fff4e6' },
      { t: 'روی دایره: همین درصدها', i: 4, n: 'همین درصدها', x: 570, y: 190, c: PUR, r: 1, z: 15 },
      { t: 'مجموع: ۵ نفر و ۱۰۰٪', i: 5, n: 'جدول کامل می‌شود', x: 570, y: 225, c: GRN, r: 1, z: 16, bg: '#ebfbee' }
    ]);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      var a0 = p(0, 'دایره‌ای از همین داده‌ها', .8);
      op(grid, a0); hE.forEach(function (e, i) { pcoT(e, cols[i][0], 160, a0); });
      rE.forEach(function (r, i) { pcoT(r[0], 560, ys[i + 1], cl(a0 * 6 - i) * a0); });
      var a1 = p(1, 'پنج نفرند', .85); rE.forEach(function (r, i) { pcoT(r[1], 440, ys[i + 1], cl(a1 * 5 - i) * a1); });
      var a2 = p(3, 'یک‌پنجم', .85); pE.forEach(function (e, i) { pcoT(e, 320, ys[i + 1], cl(a2 * 5 - i) * a2); });
      var a3 = p(4, 'همین درصدها', .85);
      [1, 0, 3, 2].forEach(function (si, k) { op(secs[si], cl(a3 * 4 - k) * a3); });
      chipAt(pl1, 128, 195, cl(a3 * 4)); chipAt(pl2, 320, 380, cl(a3 * 4 - 1)); chipAt(pl3, 118, 400, cl(a3 * 4 - 2)); chipAt(pl4, 330, 200, cl(a3 * 4 - 3));
      var a4 = p(5, 'جدول کامل می‌شود', .9); CA.draw(p); pcoT(tk, 225, 425, a4);
      thk(x, shw, 570, 120); bAt(bs, 225, 425, t, x, 5, W(5, 'جدول کامل می‌شود'));
    };
  };

  /* ───────── s04: فروش بستنی — دایرهٔ شش‌قسمتی ───────── */
  A.icecream = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['بستنی‌فروشی آقای بهاری', 0, W(0, 'بستنی‌فروشی')]], gap: 300, cs: 19 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    var C0 = [520, 290], R0 = 112;
    var grid = tbl(L, [[190, 140], [190, 130]], [160, 200, 240, 280, 320], 34, '#ffa8a8');
    var hE = [pc(L, 'نوع بستنی', INK, '#ffd8a8', 15), pc(L, 'تعداد تقریبی', INK, '#ffd8a8', 14)];
    var rows = [['لیوانی', '۱۰۰'], ['قیفی', '۲۰۰'], ['چوبی', '۳۰۰'], ['مجموع', '۶۰۰']];
    var rE = rows.map(function (r) { return [pc(L, r[0], INK, '#fff', 15), eqc(L, r[1], PUR, 17)]; });
    /* شش قسمت: چوبی ۳ (قرمز)، قیفی ۲ (سبز)، لیوانی ۱ (آبی) — از بالا ساعتگرد */
    var chobi = [pieSec(L, C0, R0, 90, -60, '#fa5252'), pieSec(L, C0, R0, 30, -60, '#fa5252'), pieSec(L, C0, R0, -30, -60, '#fa5252')];
    var qifi = [pieSec(L, C0, R0, -90, -60, '#51cf66'), pieSec(L, C0, R0, -150, -60, '#51cf66')];
    var liw = [pieSec(L, C0, R0, -210, -60, '#4dabf7')];
    var c1 = eqc(L, 'چوبی: نصف دایره = ۵۰٪', '#c92a2a', 17), c2 = eqc(L, 'قیفی: یک‌سوم ≈ ۳۳٪', '#2b8a3e', 17), c3 = eqc(L, 'لیوانی: یک‌ششم ≈ ۱۷٪', '#1864ab', 17);
    var c4 = eqc(L, '۳۳٪ + ۵۰٪ + ۱۷٪ = ۱۰۰٪', GRN, 18);
    var tk = tick(L, .9);
    var CA = CS(sv, L, [
      { t: 'مجموع: ۶۰۰ بستنی', i: 1, n: 'ششصد بستنی', x: 190, y: 120, c: PUR, r: 1, bg: '#f3f0ff' },
      { t: 'دایره: ۶ قسمت مساوی', i: 2, n: 'یک‌ششمِ ششصد', x: 520, y: 130, c: TEAL, r: 1, bg: '#ebfbee' },
      { t: 'فایدهٔ یادداشت: تصمیم برای خرید بعدی', i: 6, n: 'جواب باز است', x: 190, y: 455, c: GRN, r: 1, z: 15, bg: '#ebfbee' }
    ]);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      var a0 = p(0, 'بستنی‌فروشی', .8);
      op(grid, a0); hE.forEach(function (e, i) { pcoT(e, 190, 160, a0); });
      rE.forEach(function (r, i) { pcoT(r[0], 190, [200, 240, 280, 320][i], cl(a0 * 5 - i) * a0); });
      var a1 = p(1, 'ششصد بستنی', .85); rE.forEach(function (r, i) { pcoT(r[1], 190, [200, 240, 280, 320][i], cl(a1 * 5 - i) * a1); });
      var a2 = p(2, 'یک‌ششمِ ششصد', .8);
      [0, 1, 2, 3, 4, 5].forEach(function (k) {
        var seg2 = k < 3 ? chobi[k] : k < 5 ? qifi[k - 3] : liw[0];
        var u = k === 5 ? p(5, 'یک‌ششم دایره', .8) : a2;
        op(seg2, cl(u * 6 - k) * .35 + cl(p(3, 'نصف دایره', .85) * 3 - k) * .65);
      });
      var a3 = p(3, 'نصف دایره', .85); chipAt(c1, 520, 400, a3);
      var a4 = p(4, 'یک‌سوم دایره', .85); chipAt(c2, 520, 435, a4);
      var a5 = p(5, 'یک‌ششم دایره', .9); chipAt(c3, 520, 470, a5); chipAt(c4, 190, 415, cl(a5 * 1.3 - .4) * a5); pcoT(tk, 300, 415, a5);
      CA.draw(p); thk(x, shw, 520, 130); bAt(bs, 300, 415, t, x, 5, W(5, 'یک‌ششم دایره'));
    };
  };

  /* ───────── s05: سفالگری و نجّاری ───────── */
  A.pottery = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['دوره‌های سفالگری و نجّاری', 0, W(0, 'ثبت‌نام کرده‌اند')]], gap: 300, cs: 19 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    /* نمودار دایره‌ای سفالگری (چپ) */
    var C0 = [205, 290], R0 = 88;
    var s75 = pieSec(L, C0, R0, 90, -270, '#fcc419'), s25 = pieSec(L, C0, R0, -180, -90, '#fd7e14');
    var sT = pc(L, 'سفالگری', TEAL, '#e7f5ff', 16);
    var l75 = pc(L, '۷۵٪ کلاس پنجمی', '#e67700', '#fff9db', 14), l25 = pc(L, '۲۵٪ کلاس ششمی', '#c2410c', '#ffe8cc', 14);
    /* نمودار ستونی نجّاری (راست): پنجمی ۲۵، ششمی ۱۵ */
    var b1 = bar(L, '#339af0'), b2 = bar(L, '#74c0fc');
    var nT = pc(L, 'نجّاری', BLUE, '#e7f5ff', 16);
    var l1 = eqc(L, '۲۵', BLUE, 17), l2 = eqc(L, '۱۵', BLUE, 17);
    var bE = [pc(L, 'کلاس پنجمی', INK, '#fff', 14), pc(L, 'کلاس ششمی', INK, '#fff', 14)];
    var ax1 = sgm(L, INK, 3), ax2 = sgm(L, INK, 3);
    var c40 = eqc(L, '۲۵ + ۱۵ = ۴۰', INK, 18), c30 = eqc(L, '۷۵٪ از ۴۰ = ۳۰', GRN, 17), c10 = eqc(L, '۲۵٪ از ۴۰ = ۱۰', ORA, 17);
    var cmp = eqc(L, 'پنجمی‌ها در هر دو رشته بیشتر', PUR, 18);
    var nt = pc(L, 'هر قسمت، نسبتِ یکی از داده‌ها به کلّ داده‌هاست', INK, '#fff9db', 15);
    var tk = tick(L, .9);
    var CA = CS(sv, L, [
      { t: 'هر رشته: ۴۰ نفر', i: 1, n: 'چهل نفر ثبت‌نام‌شده‌اند', x: 380, y: 110, c: TEAL, r: 1, bg: '#ebfbee' },
      { t: 'مقایسهٔ پنجمی‌ها: ۲۵ و ۳۰', i: 4, n: 'کلاس پنجمی‌ها در هر دو', x: 380, y: 145, c: PUR, r: 1, z: 16 }
    ]);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      var a0 = p(0, 'ثبت‌نام کرده‌اند', .8);
      pcoT(sT, 205, 175, a0); pcoT(nT, 580, 175, a0);
      var a1 = p(1, 'چهل نفر ثبت‌نام‌شده‌اند', .9); CA.draw(p);
      var a2 = p(2, 'پانزده نفر کلاس ششمی', .85);
      ax1.set(a2, [470, 440], [690, 440]); ax2.set(a2, [470, 440], [470, 250]);
      b1.set(a2, 545, 25 * 7, 440); b2.set(cl(a2 * 1.4 - .4), 625, 15 * 7, 440);
      pcoT(l1, 545, 440 - 25 * 7 - 18, cl(a2 * 2 - .6)); pcoT(l2, 625, 440 - 15 * 7 - 18, cl(a2 * 2.6 - 1.2));
      bE.forEach(function (e, i) { pcoT(e, 545 + i * 80, 458, a2); });
      chipAt(c40, 580, 225, cl(a2 * 2.4 - 1.4));
      var a3 = p(3, 'سی نفر', .85);
      op(s75, cl(a3 * 2 - .5)); op(s25, cl(a3 * 2 - 1));
      chipAt(l75, 175, 385, cl(a3 * 2 - .6)); chipAt(l25, 250, 205, cl(a3 * 2 - 1.1));
      chipAt(c30, 380, 480, cl(a3 * 2 - 1.2)); chipAt(c10, 380, 512, cl(a3 * 2.4 - 1.6));
      var a4 = p(4, 'کلاس پنجمی‌ها در هر دو', .9); chipAt(cmp, 380, 205, a4); pcoT(tk, 240, 470, cl(a4 * 1.5 - .5));
      var a5 = p(5, 'نسبتِ یکی از داده‌ها', .85); chipAt(nt, 380, 545, a5);
      thk(x, shw, 380, 250); bAt(bs, 380, 205, t, x, 4, W(4, 'کلاس پنجمی‌ها در هر دو'));
    };
  };

  /* ───────── s06: دمای کرمان با سه رنگ ───────── */
  A.kerman = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['حداکثر دمای کرمان', 0, W(0, 'حداکثر دما')]], gap: 290, cs: 19 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    var days = ['شنبه', 'یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنجشنبه', 'جمعه'];
    var T0 = [32, 32, 35, 34, 37, 37, 33];
    function XX(i) { return 170 + i * 78; }
    function YY(v) { return 470 - (v - 30) * 38; }
    var grid = g(L); for (var v = 30; v <= 38; v += 2) ln(grid, '#74c0fc', 1.5, '4 6'); op(grid, 0);
    var gd = g(L); for (var v2 = 30; v2 <= 38; v2 += 2) { var e = ln(gd, '#74c0fc', 1.5, '4 6'); e.setAttribute('x1', 140); e.setAttribute('y1', YY(v2)); e.setAttribute('x2', 660); e.setAttribute('y2', YY(v2)); } op(gd, 0);
    var axX = sgm(L, INK, 3.5), axY = sgm(L, INK, 3.5);
    var dE = days.map(function (s) { return pc(L, s, INK, '#fff', 13); });
    var yE = [30, 32, 34, 36, 38].map(function (v) { return eqc(L, String(v).replace(/[0-9]/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'[d]; }), '#495057', 14); });
    var aL = pc(L, 'حداکثر دما (درجهٔ سانتی‌گراد)', INK, '#fff', 14), xL = pc(L, 'روزهای هفته', INK, '#fff', 14);
    var dots = T0.map(function (v, i) { var e = S(g(L), 'circle', { r: 6, fill: INK, stroke: '#fff', 'stroke-width': 2 }); op(e, 0); return e; });
    var segs = [[0, INK], [1, RED], [2, '#1864ab'], [3, RED], [4, INK], [5, '#1864ab']].map(function (q) {
      var e = S(g(L), 'path', { fill: 'none', stroke: q[1], 'stroke-width': 5, 'stroke-linecap': 'round' }); op(e, 0);
      return { e: e, i: q[0], set: function (a) { if (a <= 0) { op(e, 0); return; } op(e, a); var u = eio(a), P1 = [XX(q[0]), YY(T0[q[0]])], P2 = [XX(q[0] + 1), YY(T0[q[0] + 1])]; e.setAttribute('d', 'M' + f2(P1) + ' L' + f2(l2(P1, P2, u))); } };
    });
    var sw = pieSec(L, [0, 0], 1, 0, 0, 'none');
    var tk = tick(L, .9);
    var CA = CS(sv, L, [
      { t: 'محور افقی: روزها · عمودی: دما', i: 1, n: 'روزهای هفته', x: 380, y: 105, c: TEAL, r: 1, z: 15, bg: '#ebfbee' },
      { t: 'افزایش: قرمز · کاهش: آبی · صاف: مشکی', i: 2, n: 'رنگ قرمز', x: 380, y: 140, c: INK, r: 1, z: 15 },
      { t: 'شنبه تا یکشنبه: بدون تغییر', i: 3, n: 'قطعهٔ مشکی و صاف', x: 380, y: 175, c: INK, r: 1, z: 15 },
      { t: 'یکشنبه تا دوشنبه: قرمز · دوشنبه تا سه‌شنبه: آبی', i: 4, n: 'قطعهٔ قرمز رو به بالا', x: 380, y: 210, c: INK, r: 1, z: 14 },
      { t: 'چهارشنبه تا پنجشنبه: مشکی · پنجشنبه تا جمعه: آبی', i: 5, n: 'آبی رو به پایین', x: 380, y: 245, c: INK, r: 1, z: 14 },
      { t: 'پ: توصیف هفته با سه عبارت', i: 6, n: 'توصیف می‌کنیم', x: 380, y: 280, c: PUR, r: 1, z: 15 },
      { t: 'بیشترین: ۳۷ درجه (چهارشنبه و پنجشنبه)', i: 7, n: 'سی‌وهفت درجه', x: 380, y: 315, c: GRN, r: 1, z: 15, bg: '#ebfbee' }
    ]);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      var a0 = p(0, 'حداکثر دما', .8);
      op(gd, a0); axX.set(a0, [140, 470], [665, 470]); axY.set(a0, [140, 470], [140, 140]);
      yE.forEach(function (e, i) { pcoT(e, 118, YY(30 + i * 2), cl(a0 * 5 - i) * a0); });
      var a1 = p(1, 'روزهای هفته', .8); pcoT(xL, 400, 500, a1); pcoT(aL, 400, 120, p(1, 'درجهٔ سانتی‌گراد', .8));
      dE.forEach(function (e, i) { pcoT(e, XX(i), 492, cl(a1 * 7 - i) * a1); });
      CA.draw(p);
      var a3 = p(3, 'قطعهٔ مشکی و صاف', .85);
      segs[0].set(cl(a3 * 1.6 - .4)); pcoT(dots[0], XX(0), YY(32), a3); pcoT(dots[1], XX(1), YY(32), a3);
      var a4 = p(4, 'قطعهٔ قرمز رو به بالا', .85);
      segs[1].set(cl(a4 * 1.6 - .4)); segs[2].set(cl(a4 * 2.2 - 1));
      pcoT(dots[2], XX(2), YY(35), cl(a4 * 1.4 - .2)); pcoT(dots[3], XX(3), YY(34), cl(a4 * 2 - .8));
      var a5 = p(5, 'آبی رو به پایین', .85);
      segs[3].set(cl(a5 * 1.6 - .4)); segs[4].set(cl(a5 * 2.2 - 1)); segs[5].set(cl(a5 * 2.8 - 1.6));
      pcoT(dots[4], XX(4), YY(37), cl(a5 * 1.4 - .2)); pcoT(dots[5], XX(5), YY(37), cl(a5 * 2 - .8)); pcoT(dots[6], XX(6), YY(33), cl(a5 * 2.6 - 1.4));
      var a6 = p(6, 'توصیف می‌کنیم', .8);
      var a7 = p(7, 'سی‌وهفت درجه', .9); pcoT(tk, XX(4), YY(37) - 28, cl(a7 * 1.5 - .5));
      thk(x, shw, 380, 250); bAt(bs, 380, 315, t, x, 7, W(7, 'سی‌وهفت درجه'));
    };
  };

  /* ───────── s07: رشد گیاه محیا ───────── */
  A.plant = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['پایش گیاه محیا', 0, W(0, 'پایش')]], gap: 290, cs: 19 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    var days = [0, 2, 4, 6, 8, 10, 12, 14], hh = [0, 0, 0, 1, 2, 4.5, 6.5, 7.5], dd = ['', '۰', '۰', '۱', '۱', '۲٫۵', '۲', '۱'];
    function XX(i) { return 130 + i * 70; }
    function YY(v) { return 455 - v * 33; }
    var gd = g(L); for (var v = 0; v <= 8; v += 2) { var e = ln(gd, '#74c0fc', 1.5, '4 6'); e.setAttribute('x1', 110); e.setAttribute('y1', YY(v)); e.setAttribute('x2', 630); e.setAttribute('y2', YY(v)); } op(gd, 0);
    var axX = sgm(L, INK, 3.5), axY = sgm(L, INK, 3.5);
    var dE = days.map(function (d) { return eqc(L, String(d).replace(/[0-9]/g, function (x) { return '۰۱۲۳۴۵۶۷۸۹'[x]; }), '#495057', 13); });
    var yE = [0, 2, 4, 6, 8].map(function (v) { return eqc(L, String(v).replace(/[0-9]/g, function (x) { return '۰۱۲۳۴۵۶۷۸۹'[x]; }), '#495057', 13); });
    var dots = hh.map(function (v, i) { var e = S(g(L), 'circle', { r: 5.5, fill: INK, stroke: '#fff', 'stroke-width': 2 }); op(e, 0); return e; });
    var line = opl(L, ORA, 4.5);
    var hi = S(g(L), 'path', { fill: 'none', stroke: RED, 'stroke-width': 9, 'stroke-linecap': 'round' }); op(hi, 0);
    /* جدول سه‌ردیفی */
    var grid = tbl(L, [[380, 62], [318, 62], [256, 62], [194, 62], [132, 62], [570, 62], [508, 62], [442, 62]], [150, 185, 220], 30, '#ffa8a8');
    var rE = [];
    days.forEach(function (d, i) { rE.push([eqc(L, String(d).replace(/[0-9]/g, function (x) { return '۰۱۲۳۴۵۶۷۸۹'[x]; }), INK, 14), eqc(L, String(hh[i]).replace(/[0-9]/g, function (x) { return '۰۱۲۳۴۵۶۷۸۹'[x]; }).replace('.', '٫'), PUR, 14), dd[i] ? eqc(L, dd[i], GRN, 14) : null]); });
    var rl = [pc(L, 'روز', INK, '#ffd8a8', 13), pc(L, 'طول گیاه (سانتی‌متر)', INK, '#ffd8a8', 12), pc(L, 'تغییر طول', INK, '#ffd8a8', 12)];
    var pT = pc(L, 'عنوان: تغییر طول گیاه', TEAL, '#e7f5ff', 15), yL = pc(L, 'طول گیاه (سانتی‌متر)', INK, '#fff', 13), xL = pc(L, 'روز', INK, '#fff', 13);
    /* گلدان و گیاه */
    var pot = poly(L, '#b07d3a', 'rgba(176,125,58,.35)', 3.5), potP = [[150, 455], [205, 455], [198, 505], [157, 505]];
    var stem = sgm(L, GRN, 6), stem2 = sgm(L, GRN, 6), stem3 = sgm(L, GRN, 6), stem4 = sgm(L, GRN, 6);
    var leaf = S(g(L), 'ellipse', { rx: 16, ry: 7, fill: '#69db7c', stroke: '#2b8a3e', 'stroke-width': 2 }); op(leaf, 0);
    var seed = S(g(L), 'ellipse', { rx: 9, ry: 12, fill: '#a9865b', stroke: '#84643c', 'stroke-width': 2 }); op(seed, 0);
    var tk = tick(L, .9);
    var CA = CS(sv, L, [
      { t: 'محیا هر دو روز یک‌بار اندازه می‌گرفت', i: 1, n: 'خط شکسته‌ی روبه‌رو', x: 620, y: 260, c: TEAL, r: 1, z: 15, bg: '#ebfbee' },
      { t: 'عنوان، محور عمودی و محور افقی', i: 2, n: 'محور عمودی', x: 620, y: 295, c: INK, r: 1, z: 15 },
      { t: 'تغییر هر فاصله: جدا حساب می‌شود', i: 3, n: 'ستون تغییر طول', x: 620, y: 330, c: ORA, r: 1, z: 15, bg: '#fff4e6' },
      { t: 'بیشترین تغییر: روز ۸ تا ۱۰ (۲٫۵)', i: 4, n: 'پررنگ می‌کنیم', x: 620, y: 365, c: RED, r: 1, z: 16, bg: '#fff5f5' },
      { t: 'خط شکسته: برای تغییرات مهم', i: 5, n: 'تغییرات داده‌ها', x: 620, y: 400, c: GRN, r: 1, z: 15 }
    ]);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      var a0 = p(0, 'پایش', .8);
      pot.set(a0, potP, a0); pcoT(seed, 177, 445, p(0, 'یک دانه‌ی لوبیا', .8));
      op(grid, p(1, 'خط شکسته‌ی روبه‌رو', .8));
      rE.forEach(function (r, i) {
        pcoT(r[0], XX_(i), 150, cl(p(1, 'خط شکسته‌ی روبه‌رو', .8) * 8 - i));
        pcoT(r[1], XX_(i), 185, cl(p(1, 'خط شکسته‌ی روبه‌رو', .8) * 8 - i) * p(2, 'محور عمودی', .8));
      });
      function XX_(i) { return [570, 508, 442, 380, 318, 256, 194, 132][i]; }
      rl.forEach(function (e, i) { pcoT(e, 632, [150, 185, 220][i], p(1, 'خط شکسته‌ی روبه‌رو', .8)); });
      var a2 = p(2, 'محور عمودی', .85);
      op(gd, a2 * .9); axX.set(a2, [110, 455], [640, 455]); axY.set(a2, [110, 455], [110, 170]);
      yE.forEach(function (e, i) { pcoT(e, 92, YY(i * 2), cl(a2 * 5 - i) * a2); });
      pcoT(pT, 380, 120, p(2, 'محور عمودی', .8)); pcoT(yL, 90, 260, p(2, 'محور عمودی', .9)); pcoT(xL, 375, 478, p(2, 'محور عمودی', .95));
      dE.forEach(function (e, i) { pcoT(e, XX(i), 477, cl(a2 * 8 - i) * a2); });
      var grow = cl(a2);
      var H0 = 7.5 * 33 * eio(grow);
      stem.set(grow, [177, 452], [177, 452 - H0 * .35]); stem2.set(cl(grow * 1.3 - .2), [177, 452 - H0 * .3], [177, 452 - H0 * .62]);
      stem3.set(cl(grow * 1.5 - .45), [177, 452 - H0 * .58], [177, 452 - H0 * .85]); stem4.set(cl(grow * 1.7 - .65), [177, 452 - H0 * .82], [177, 452 - H0]);
      pcoT(leaf, 196, 452 - H0 * .5, cl(grow * 1.6 - .5));
      var a4 = p(3, 'ستون تغییر طول', .85);
      rE.forEach(function (r, i) { if (r[2]) pcoT(r[2], XX_(i), 220, cl(a4 * 8 - i)); });
      var a5 = p(4, 'پررنگ می‌کنیم', .9);
      haloSet(hi, 'M' + f2([XX(4), YY(2)]) + ' L' + f2([XX(5), YY(4.5)]), a5);
      line.set(cl(a2), days.map(function (d, i) { return [XX(i), YY(hh[i])]; }), a2);
      dots.forEach(function (e, i) { pcoT(e, XX(i), YY(hh[i]), cl(a2 * 8 - i)); });
      pcoT(tk, XX(5), YY(4.5) - 30, a5);
      CA.draw(p); thk(x, shw, 620, 250); bAt(bs, 620, 365, t, x, 4, W(4, 'پررنگ می‌کنیم'));
    };
  };

  /* ───────── s08: مصرف برق خانگی ───────── */
  A.power = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['مصرف برق ده سال', 0, W(0, 'مصرف برق')]], gap: 290, cs: 19 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    var yrs = [67, 68, 69, 70, 71, 72, 73, 74, 75, 76];
    var vals = [14, 16, 17, 19, 20, 22, 22, 23, 24, 27];
    function XX(i) { return 140 + i * 55; }
    function YY(v) { return 460 - (v - 14) * 21.5; }
    var gd = g(L); for (var v = 14; v <= 28; v += 2) { var e = ln(gd, '#74c0fc', 1.5, '4 6'); e.setAttribute('x1', 120); e.setAttribute('y1', YY(v)); e.setAttribute('x2', 650); e.setAttribute('y2', YY(v)); } op(gd, 0);
    var axX = sgm(L, INK, 3.5), axY = sgm(L, INK, 3.5);
    var yE = [14, 16, 18, 20, 22, 24, 26, 28].map(function (v) { return nl(L, faNum(v) + 'هزار', '#495057', 12); });
    var xE = yrs.map(function (y) { return eqc(L, faNum(y), '#495057', 13); });
    var dots = vals.map(function (v, i) { var e = S(g(L), 'circle', { r: 5.5, fill: PUR, stroke: '#fff', 'stroke-width': 2 }); op(e, 0); return e; });
    var line = opl(L, PUR, 4.5);
    var hi = S(g(L), 'path', { fill: 'none', stroke: INK, 'stroke-width': 9, 'stroke-linecap': 'round' }); op(hi, 0);
    var cS = eqc(L, 'شروع محور: ۱۴۰۰۰', TEAL, 16), cU = eqc(L, 'هر خانه: ۲۰۰۰', TEAL, 16);
    var up = eqc(L, 'همهٔ سال‌ها: افزایشی', GRN, 18), flat = pc(L, 'فقط ۷۲ تا ۷۳: بدون تغییر', INK, '#fff9db', 15);
    var tk = tick(L, .9);
    function faNum(v) { return String(v).replace(/[0-9]/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'[d]; }); }
    var CA = CS(sv, L, [
      { t: 'جدول: از ۶۷ تا ۷۶', i: 1, n: 'هزار و سیصد و شصت و هفت', x: 620, y: 110, c: INK, r: 1, z: 15 },
      { t: 'شروع: ۱۴۰۰۰ · خانه: ۲۰۰۰', i: 2, n: 'هر خانه را دو هزار', x: 620, y: 145, c: TEAL, r: 1, z: 15, bg: '#ebfbee' },
      { t: 'نقطه‌ها را وصل می‌کنیم', i: 3, n: 'به هم وصل', x: 620, y: 180, c: PUR, r: 1, z: 15 },
      { t: 'توصیف: افزایشی، جز ۷۲–۷۳', i: 4, n: 'افزایشی بوده', x: 620, y: 215, c: GRN, r: 1, z: 15, bg: '#ebfbee' },
      { t: 'شروع از نزدیک کوچک‌ترین داده', i: 5, n: 'نقطه‌ی شروع', x: 620, y: 250, c: ORA, r: 1, z: 15 }
    ]);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      var a0 = p(0, 'مصرف برق', .7);
      op(gd, a0); axX.set(a0, [120, 460], [655, 460]); axY.set(a0, [120, 460], [120, 150]);
      var a1 = p(1, 'هزار و سیصد و شصت و هفت', .85);
      xE.forEach(function (e, i) { pcoT(e, XX(i), 482, cl(a1 * 10 - i) * a1); });
      var a2 = p(2, 'هر خانه را دو هزار', .85);
      yE.forEach(function (e, i) { pcoT(e, 95, YY(14 + i * 2), cl(a2 * 8 - i) * a2); });
      chipAt(cS, 300, 120, a2); chipAt(cU, 300, 150, cl(a2 * 1.3 - .3));
      var a3 = p(3, 'به هم وصل', .9);
      line.set(cl(a3), vals.map(function (v, i) { return [XX(i), YY(v)]; }), a3);
      dots.forEach(function (e, i) { pcoT(e, XX(i), YY(vals[i]), cl(a3 * 10 - i)); });
      var a4 = p(4, 'افزایشی بوده', .85);
      haloSet(hi, 'M' + f2([XX(5), YY(22)]) + ' L' + f2([XX(6), YY(22)]), a4);
      chipAt(up, 380, 120, a4); chipAt(flat, 480, YY(22) - 26, cl(a4 * 1.4 - .4)); pcoT(tk, 380, 150, cl(a4 * 1.6 - .6));
      CA.draw(p); thk(x, shw, 620, 250); bAt(bs, 380, 150, t, x, 4, W(4, 'افزایشی بوده'));
    };
  };

  /* ───────── s09: روش‌های جمع‌آوری داده ───────── */
  A.methods = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['روش‌های جمع‌آوری داده', 0, W(0, 'پرسش‌نامه')]], gap: 290, cs: 19 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    var cards = [['پرسیدن', '#ffec99'], ['پرسش‌نامه', '#ffd8a8'], ['مشاهده‌کردن', '#b2f2bb'], ['کتاب‌ها و سایت‌ها', '#a5d8ff'], ['اندازه‌گیری', '#d0bfff']];
    var CE = cards.map(function (q, i) {
      var c = g(L); K.rr(c, -85, -24, 170, 48, 14, q[1], '#e8590c', 2); T(c, 0, 2, q[0], { size: 16, w: 900, fill: INK, raw: true }); op(c, 0); return c;
    });
    var PX = [[170, 160], [380, 160], [590, 160], [280, 240], [480, 240]];
    var items = ['الف: خواهر و برادرها', 'ب: فاصلهٔ سیاره‌ها', 'پ: با کاله آمدن', 'ت: بارندگی ماه‌ها', 'ث: فعالیت‌ها و زمان', 'ج: گازهای هوا'];
    var IE = items.map(function (s) { return pc(L, s, INK, '#fff', 15); });
    var hl = cards.map(function () { return halo(L, GOLD, 7); });
    var tk = tick(L, .9);
    var CA = CS(sv, L, [
      { t: 'الف: پرسیدن', i: 1, n: 'پرسیدن یا پرسش‌نامه', x: 620, y: 320, c: INK, r: 1, z: 15 },
      { t: 'ب: کتاب‌ها و سایت‌ها', i: 2, n: 'کتاب‌ها یا سایت‌ها', x: 620, y: 355, c: INK, r: 1, z: 15 },
      { t: 'پ: مشاهده‌کردن', i: 3, n: 'مشاهده‌کردن', x: 620, y: 390, c: INK, r: 1, z: 15 },
      { t: 'ت: اندازه‌گیری و سایت', i: 4, n: 'سایت هواشناسی', x: 620, y: 425, c: INK, r: 1, z: 15 },
      { t: 'ث: پرسیدن و پرسش‌نامه', i: 5, n: 'پرسیدن و پرسش‌نامه', x: 620, y: 460, c: INK, r: 1, z: 15 },
      { t: 'ج: کتاب‌ها و سایت‌ها', i: 6, n: 'کتاب‌های علوم', x: 620, y: 495, c: INK, r: 1, z: 15 }
    ]);
    var IX = [160, 380, 600, 160, 380, 600], IY = [330, 330, 330, 400, 400, 400];
    var HD = ['M' + f2([170, 184]) + ' L' + f2([255, 184]), 'M' + f2([380, 184]) + ' L' + f2([465, 184]), 'M' + f2([590, 184]) + ' L' + f2([675, 184]), 'M' + f2([280, 264]) + ' L' + f2([365, 264]), 'M' + f2([480, 264]) + ' L' + f2([565, 264])];
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      var a0 = p(0, 'پرسش‌نامه', .8);
      CE.forEach(function (c, i) { pop(c, PX[i][0], PX[i][1], cl(a0 * 5 - i)); });
      var map = [[0, 1], [3, 2], [2, 3], [4, 4], [0, 5], [3, 6]];
      map.forEach(function (mq, i) {
        var a = p(mq[1], ['پرسیدن یا پرسش‌نامه', 'کتاب‌ها یا سایت‌ها', 'مشاهده‌کردن', 'سایت هواشناسی', 'پرسیدن و پرسش‌نامه', 'کتاب‌های علوم'][i], .8);
        haloSet(hl[mq[0]], HD[mq[0]], a * (i === 0 || i === 3 ? 1 : 1));
        pcoT(IE[i], IX[i], IY[i], cl(a * 1.4 - .4));
      });
      CA.draw(p);
      thk(x, shw, 620, 250); bAt(bs, 380, 330, t, x, 6, W(6, 'کتاب‌های علوم'));
    };
  };

  /* ───────── s10: کدام نوع نمایش؟ ───────── */
  A.charts = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['چه نوع نمایشی؟', 0, W(0, 'چه نوع نمایشی')]], gap: 290, cs: 19 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    /* چهار کارت: جدول، ستونی، خط شکسته، دایره‌ای */
    var PX = [155, 300, 450, 595];
    /* مینی‌جدول */
    var tb = tbl(L, [[PX[0], 110]], [215, 245], 26, '#ffd8a8');
    var tbL = pc(L, 'جدول داده‌ها', TEAL, '#e7f5ff', 14);
    /* مینی‌ستونی */
    var b1 = bar(L, '#339af0'), b2 = bar(L, '#74c0fc'), b3 = bar(L, '#a5d8ff');
    var sbL = pc(L, 'نمودار ستونی و تصویری', BLUE, '#e7f5ff', 13);
    /* مینی‌خط شکسته */
    var pl = opl(L, ORA, 4), plD = [0, 1, 2].map(function () { var e = S(g(L), 'circle', { r: 4.5, fill: ORA }); op(e, 0); return e; });
    var lnL = pc(L, 'نمودار خط شکسته', ORA, '#fff4e6', 14);
    /* مینی‌دایره */
    var pc1 = pieSec(L, [PX[3], 235], 40, 90, -180, '#fa5252'), pc2 = pieSec(L, [PX[3], 235], 40, -90, -120, '#51cf66'), pc3 = pieSec(L, [PX[3], 235], 40, -210, -60, '#4dabf7');
    var piL = pc(L, 'نمودار دایره‌ای', PUR, '#f3f0ff', 14);
    var rL = ['مقایسه', 'تغییر در گذر زمان', 'قسمت‌های یک کل'].map(function (s) { return pc(L, s, INK, '#fff9db', 13); });
    var items = ['الف: خواهر و برادرها', 'ب: فاصلهٔ سیاره‌ها', 'پ: با کاله آمدن', 'ت: بارندگی', 'ث: فعالیت‌ها', 'ج: گازهای هوا'];
    var IE = items.map(function (s) { return pc(L, s, INK, '#fff', 14); });
    var IX = [155, 300, 450, 155, 300, 450], IY = [400, 400, 400, 465, 465, 465];
    var halos = [PX.map(function () { return halo(L, GOLD, 7); })][0];
    var HD = ['M' + f2([PX[1] - 60, 300]) + ' L' + f2([PX[1] + 60, 300]), 'M' + f2([PX[0] - 55, 262]) + ' L' + f2([PX[0] + 55, 262]), 'M' + f2([PX[1] - 60, 300]) + ' L' + f2([PX[1] + 60, 300]), 'M' + f2([PX[2] - 60, 262]) + ' L' + f2([PX[2] + 60, 262]), 'M' + f2([PX[0] - 55, 262]) + ' L' + f2([PX[0] + 55, 262]), 'M' + f2([PX[3], 278]) + ' L' + f2([PX[3], 192])];
    var tk = tick(L, .9);
    var CA = CS(sv, L, [
      { t: 'الف: ستونی یا تصویری', i: 1, n: 'ستونی یا تصویری', x: 620, y: 380, c: BLUE, r: 1, z: 15 },
      { t: 'ب: جدول داده‌ها', i: 2, n: 'جدول داده‌ها', x: 620, y: 415, c: TEAL, r: 1, z: 15 },
      { t: 'پ: ستونی', i: 3, n: 'مقایسهٔ روزها', x: 620, y: 450, c: BLUE, r: 1, z: 15 },
      { t: 'ت: خط شکسته', i: 4, n: 'خط شکسته', x: 620, y: 485, c: ORA, r: 1, z: 15 },
      { t: 'ث: جدول (فعالیت و زمان)', i: 5, n: 'فعالیت و زمان', x: 620, y: 520, c: TEAL, r: 1, z: 14 },
      { t: 'ج: دایره‌ای', i: 6, n: 'نمودار دایره‌ای', x: 620, y: 555, c: PUR, r: 1, z: 15 }
    ]);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      var a0 = p(0, 'چه نوع نمایشی', .8);
      op(tb, a0); pcoT(tbL, PX[0], 175, a0);
      var a1 = p(1, 'ستونی یا تصویری', .8);
      b1.set(cl(a1 * 2 - .4), PX[1] - 30, 100, 290); b2.set(cl(a1 * 2.4 - .8), PX[1], 62, 290); b3.set(cl(a1 * 2.8 - 1.2), PX[1] + 30, 80, 290);
      pcoT(sbL, PX[1], 175, a1);
      var a2 = p(2, 'جدول داده‌ها', .85);
      pl.set(cl(a2 * 2 - .4), [[PX[2] - 42, 282], [PX[2] - 14, 258], [PX[2] + 14, 270], [PX[2] + 42, 236]], 1);
      plD.forEach(function (e, i) { pcoT(e, [PX[2] - 42, PX[2] - 14, PX[2] + 14, PX[2] + 42][i === 3 ? 2 : i], [282, 258, 270, 236][i === 3 ? 2 : i], cl(a2 * 3 - i - .5)); });
      pcoT(lnL, PX[2], 175, a2);
      var a3 = p(3, 'مقایسهٔ روزها', .8);
      op(pc1, cl(a3 * 2 - .4)); op(pc2, cl(a3 * 2.4 - .8)); op(pc3, cl(a3 * 2.8 - 1.2)); pcoT(piL, PX[3], 175, a3);
      var a7 = p(7, 'قسمت‌های یک کل', .9);
      rL.forEach(function (e, i) { pcoT(e, [PX[1], PX[2], PX[3]][i], 320, cl(a7 * 3 - i) * a7); });
      var map = [1, 0, 1, 2, 0, 3];
      map.forEach(function (mi, i) {
        var a = p(i + 1, ['ستونی یا تصویری', 'جدول داده‌ها', 'مقایسهٔ روزها', 'خط شکسته', 'فعالیت و زمان', 'نمودار دایره‌ای'][i], .8);
        haloSet(halos[mi], HD[i], cl(a * 1.6 - .6) * .8);
        pcoT(IE[i], IX[i], IY[i], cl(a * 1.5 - .5));
      });
      CA.draw(p); pcoT(tk, 620, 320, a7);
      thk(x, shw, 620, 130); bAt(bs, 380, 400, t, x, 7, W(7, 'قسمت‌های یک کل'));
    };
  };

  /* ───────── s11: شماره‌های تلفن فاطمه ───────── */
  A.phones = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['شماره‌های تلفن ضروری', 0, W(0, 'شماره‌های تلفن')]], gap: 290, cs: 19 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    var labs = ['آتش‌نشانی', 'فوریت‌های پلیسی', 'داده‌های تلفنی', 'ساعت گویا', 'اورژانس تهران', 'اورژانس اجتماعی'];
    var vals = [20, 19, 17, 14, 5, 1];
    function XX(i) { return 585 - i * 88; }
    var bE = vals.map(function () { return bar(L, '#339af0'); });
    var vE = vals.map(function (v) { return eqc(L, faNum(v), BLUE, 16); });
    var lE = labs.map(function (s) { return pc(L, s, INK, '#fff', 12); });
    var axX = sgm(L, INK, 3.5), axY = sgm(L, INK, 3.5);
    var yE = [0, 4, 8, 12, 16, 20].map(function (v) { return eqc(L, faNum(v), '#495057', 13); });
    var xL = pc(L, 'عنوان شماره‌های تلفن', INK, '#fff', 14), yL = pc(L, 'تعداد دانش‌آموزانی که می‌دانند', INK, '#fff', 14);
    var cH = pc(L, 'هر خانه: دو نفر', TEAL, '#ebfbee', 14);
    /* پاره‌خط اشتباه روی ستون‌ها */
    var wr = opl(L, RED, 5, null), cr = cross(L, .9);
    var no = eqc(L, 'نمودار خط شکسته: مناسب نیست', RED, 18), why = pc(L, 'داده‌ها در گذر زمان تغییر نمی‌کنند', INK, '#fff9db', 15);
    var tk = tick(L, .9);
    function faNum(v) { return String(v).replace(/[0-9]/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'[d]; }); }
    var CA = CS(sv, L, [
      { t: 'از ۲۰ نفر پرسش‌نامه گرفتن', i: 1, n: 'جدول می‌گوید', x: 620, y: 110, c: TEAL, r: 1, z: 15, bg: '#ebfbee' },
      { t: 'محور افقی: عنوان · عمودی: تعداد', i: 2, n: 'هر خانه دو نفر', x: 620, y: 145, c: INK, r: 1, z: 15 },
      { t: 'ستون‌ها از راست به چپ', i: 3, n: 'اورژانس اجتماعی یک', x: 620, y: 180, c: BLUE, r: 1, z: 15 },
      { t: 'خط شکسته برای تغییر در گذر زمان است', i: 4, n: 'در گذر زمان تغییر', x: 620, y: 215, c: ORA, r: 1, z: 15, bg: '#fff4e6' },
      { t: 'وصل‌کردن این ستون‌ها معنا ندارد', i: 5, n: 'معنا ندارد', x: 620, y: 250, c: RED, r: 1, z: 16, bg: '#fff5f5' }
    ]);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      var a0 = p(0, 'شماره‌های تلفن', .8);
      axX.set(a0, [70, 460], [655, 460]); axY.set(a0, [70, 460], [70, 150]);
      yE.forEach(function (e, i) { pcoT(e, 50, 460 - i * 74, cl(a0 * 6 - i) * a0); });
      pcoT(xL, 360, 500, p(2, 'هر خانه دو نفر', .8)); pcoT(yL, 90, 130, p(2, 'هر خانه دو نفر', .9));
      lE.forEach(function (e, i) { pcoT(e, XX(i), 480, cl(p(1, 'جدول می‌گوید', .8) * 6 - i)); });
      var a1 = p(1, 'جدول می‌گوید', .85);
      var a2 = p(2, 'هر خانه دو نفر', .85); chipAt(cH, 360, 130, cl(a2 * 1.5 - .5));
      var a3 = p(3, 'اورژانس اجتماعی یک', .9);
      bE.forEach(function (e, i) { e.set(cl(a3 * 6 - i), XX(i), vals[i] * 37, 460); });
      vE.forEach(function (e, i) { pcoT(e, XX(i), 460 - vals[i] * 37 - 20, cl(a3 * 6 - i) * a3); });
      var a4 = p(4, 'در گذر زمان تغییر', .85); chipAt(no, 360, 110, a4); chipAt(why, 360, 145, cl(a4 * 1.4 - .4));
      var a5 = p(5, 'معنا ندارد', .9);
      wr.set(a5, vals.map(function (v, i) { return [XX(i), 460 - v * 37]; }), 1);
      pcoT(cr, XX(2), 460 - 17 * 37 - 4, cl(a5 * 1.6 - .6)); pcoT(tk, 620, 285, a5);
      CA.draw(p); thk(x, shw, 620, 250); bAt(bs, 620, 250, t, x, 5, W(5, 'معنا ندارد'));
    };
  };

  /* ───────── s12: جمع‌بندی درس ۱ ───────── */
  A.summary = function (sv, cx) {
    var W = Wm(cx), bd = K.board(sv);
    var hd = g(sv); K.rr(hd, -190, -40, 380, 80, 40, C.teal); T(hd, 0, 2, 'جمع‌بندی درس ۱ فصل ۷', { size: 30, fill: '#fff', w: 900 });
    var n1 = pc(sv, sv, '۱: داده = بشمار، بپرس، اندازه بگیر ؛ جدول داده‌ها', TEAL, '#ebfbee', 16);
    var n2 = pc(sv, sv, '۲: ستونی/تصویری: مقایسه · خط شکسته: تغییر زمان · دایره‌ای: قسمت‌های کل', BLUE, '#e7f5ff', 16);
    var n3 = pc(sv, sv, '۳: اول محورها را بخوان؛ محور از صفر = اندازهٔ واقعی', PUR, '#f3f0ff', 16);
    var go = pc(sv, sv, 'حالا خودت یک جدول داده بساز و با دو نمودار نشان بده!', GOLD, '#fff9db', 18);
    var end = g(sv); K.rr(end, -170, -34, 340, 68, 34, '#fff'); T(end, 0, -2, 'خسته نباشی!', { size: 26, fill: C.teal, w: 900, raw: true }); T(end, 0, 24, 'آموزگارت، مهدی شریفیان', { size: 16, fill: INK, w: 900, raw: true });
    return function (t, P, x) {
      var p = PPf(P, W); bd.set(x.clk);
      var oB = 1 - p(5, 0, .55);
      pop(hd, 380, 240, p(0, .05, .7) * (1 - p(1, 0, .5)));
      chipAt(n1, 380, 250, p(1, 'جدول داده‌ها', .6) * oB);
      chipAt(n2, 380, 300, p(2, 'نمودار ستونی', .6) * oB);
      chipAt(n3, 380, 350, p(3, 'اندازهٔ واقعی', .6) * oB);
      chipAt(go, 380, 400, p(4, 'دو نوع نمودار', .6) * oB);
      pop(end, 380, 265, p(5, 'خسته نباشی', .8));
    };
  };

  TB.solve(A, {});
  return A;
});
