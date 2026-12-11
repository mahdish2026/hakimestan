/*!
 * math-film/miangin/anim.js — پویانمایی صحنه‌های فیلم «میانگین» (درس ۲ فصل ۷، صص ۱۹۳–۱۹۶)
 * ابزارها: ../anim-kit.js → K.tools()
 * قاعده: هیچ چیز یکهو نه. حلقه‌های دو ستون قدم‌به‌قدم هم‌تراز می‌شوند،
 * حساب ۴۲۰÷۶=۷۰ جمله‌به‌جمله ساخته می‌شود، ستون‌های نمودار بریده و هم‌قد می‌شوند،
 * بطری هفت‌صدی با سیب‌های هفتادی پر می‌شود، اختلاف‌های روش حکیمی تخم‌مرغ‌به‌تخم‌مرغ می‌آیند
 * و ستون‌های تخم‌مرغ و برگه‌ها با خط میانگین هم‌قد می‌شوند.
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
  function faNum(v) { return String(v).replace(/[0-9]/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'[d]; }); }
  /* حلقهٔ اسباب‌بازی */
  function ring(L, col, w, h) {
    var e = S(g(L), 'ellipse', { rx: w || 30, ry: h || 10, fill: col, stroke: '#fff', 'stroke-width': 2 }); op(e, 0); return e;
  }
  /* سیب کوچک */
  function apple(L, r) {
    var c = g(L); S(c, 'circle', { r: r || 16, fill: '#94d82d', stroke: '#5c940d', 'stroke-width': 2 });
    S(c, 'path', { d: 'M0 -' + (r || 16) + ' q4 -8 10 -9', stroke: '#5c940d', 'stroke-width': 3, fill: 'none', 'stroke-linecap': 'round' });
    op(c, 0); return c;
  }
  /* تخم‌مرغ */
  function egg(L, col) {
    var c = g(L); S(c, 'ellipse', { rx: 17, ry: 23, fill: col || '#fff4e6', stroke: '#e8590c', 'stroke-width': 2 }); op(c, 0); return c;
  }

  /* ───────── s00: شروع درس ۲ فصل ۷ ───────── */
  A.intro = function (sv, cx) {
    var W = Wm(cx), bd = K.board(sv);
    var rib = g(sv); K.rr(rib, -170, -44, 340, 88, 44, C.teal); T(rib, 0, 2, 'میانگین', { size: 38, fill: '#fff', w: 900 });
    var chp = g(sv); K.rr(chp, -280, -22, 560, 44, 22, GOLD); T(chp, 0, 1, 'ریاضی پنجم · فصل ۷: آمار و احتمال · صفحه‌های ۱۹۳ تا ۱۹۶', { size: 19, fill: '#5c3d00', w: 900 });
    /* چهار مفهوم */
    var cards = [];
    [['مجموع', '#ffd8a8'], ['تقسیم', '#a5d8ff'], ['هم‌ترازی', '#b2f2bb'], ['متوسّط', '#ffec99']].forEach(function (q, i) {
      var c = g(sv); K.rr(c, -80, -26, 160, 52, 14, q[1], '#e8590c', 2); T(c, 0, 2, q[0], { size: 18, w: 900, fill: INK, raw: true }); op(c, 0); cards.push(c);
    });
    var note = K.card(sv, sv, 380, 120, { fill: '#fff', stroke: C.teal });
    T(note, 0, -24, 'اول خودت فکر کن', { size: 26, w: 900, raw: true }); T(note, 0, 26, 'جوابت را بنویس؛ بعد ادامه را بزن', { size: 18, w: 900, fill: INK, raw: true });
    return function (t, P, x) {
      var p = PPf(P, W); bd.set(x.clk);
      pop(rib, 380, 165, p(0, 0, .8));
      pop(chp, 380, 235, p(0, 0, .8, .1));
      cards.forEach(function (c, i) { pop(c, 130 + i * 167, 300, p(1, 0, .7, i * .12)); });
      pcoT(txtE(sv, 'میانگین یعنی هم‌تراز کردن!', TEAL, 20), 380, 385, p(2, 0, .9));
      pop(note, 280, 460, p(3, 'هر جا فیلم ایستاد', .7));
    };
  };

  /* ───────── s01: فعالیت ص۱۹۳ — حلقه‌های دو ستون ───────── */
  A.rings = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['فعالیت: آب شش سیب', 0, W(0, 'کارخانهٔ تولید آب میوه')]], gap: 290, cs: 19 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    var names = ['اوّل', 'دوم', 'سوم', 'چهارم', 'پنجم', 'ششم'], vals = [60, 80, 75, 55, 65, 85];
    function XX(i) { return 105 + i * 58; }
    var Y0 = 330, U = 1.9;
    var bE = vals.map(function (v) { return bar(L, '#94d82d'); });
    var vE = vals.map(function (v) { return eqc(L, L, faNum(v), PUR, 15); });
    var nE = names.map(function (s) { return pc(L, L, s, INK, '#fff', 13); });
    var apE = names.map(function () { return apple(L, 13); });
    /* دو برج حلقه */
    var RC = ['#e8590c', '#94d82d', '#4dabf7', '#ffd43b', '#e64980', '#7048e8', '#0ca678'];
    var T1 = [], T2 = [];
    for (var i = 0; i < 7; i++) T1.push(ring(L, RC[i % 7], 34, 11));
    for (var i2 = 0; i2 < 4; i2++) T2.push(ring(L, RC[(i2 + 3) % 7], 34, 11));
    var fly = ring(L, '#fff', 30, 10);
    var tk = tick(L, .9);
    var CA = CS(sv, L, [
      { t: 'میانگین = تعداد حلقهٔ مساوی', i: 2, n: 'میانگین تعداد حلقه‌های این دو ستون', x: 640, y: 130, c: TEAL, r: 1, z: 15, bg: '#ebfbee' },
      { t: 'قاطی کن و دوباره بساز', i: 3, n: 'قاطی می‌کنیم', x: 640, y: 165, c: ORA, r: 1, z: 15, bg: '#fff4e6' }
    ]);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      var a0 = p(0, 0, .7);
      pcoT(txtE(L, 'حجم آب شش سیب (سی‌سی)', TEAL, 16), 250, 120, a0);
      bE.forEach(function (e, i) { e.set(cl(a0 * 6 - i), XX(i), vals[i] * U, Y0); });
      vE.forEach(function (e, i) { pcoT(e, XX(i), Y0 - vals[i] * U - 16, cl(a0 * 6 - i)); });
      nE.forEach(function (e, i) { pcoT(e, XX(i), Y0 + 20, cl(a0 * 6 - i)); });
      apE.forEach(function (e, i) { pcoT(e, XX(i), Y0 + 44, cl(a0 * 6 - i)); });
      var a1 = p(1, 0, .8);
      T1.forEach(function (e, i) { pcoT(e, 170, 560 - i * 22, cl(a1 * 7 - i)); });
      T2.forEach(function (e, i) { pcoT(e, 400, 560 - i * 22, cl(a1 * 8 - i)); });
      pcoT(txtE(L, '۷ حلقه', INK, 14), 170, 408, cl(a1 * 1.5 - .5)); pcoT(txtE(L, '۴ حلقه', INK, 14), 400, 474, cl(a1 * 1.8 - .8));
      var a3 = p(2, 'میانگین تعداد حلقه‌های این دو ستون', .85);
      var fl = cl(a3 * 2 - 1);
      if (fl > 0) { var src = [400, 494], dst = [170, 420]; pcoT(fly, lerp(src[0], dst[0], eio(fl)), lerp(src[1], dst[1], eio(fl)) - 30 * Math.sin(fl * Math.PI), 1); } else op(fly, 0);
      var a4 = p(3, 'قاطی می‌کنیم', .9);
      pcoT(txtE(L, '۷ حلقه و ۴ حلقه را قاطی می‌کنیم و دوباره می‌سازیم تا مساوی شوند', INK, 13), 280, 545, cl(a4 * 1.5 - .5));
      pcoT(tk, 285, 520, cl(a3 * 2.2 - 1.2));
      CA.draw(p); thk(x, shw, 640, 240); bAt(bs, 640, 200, t, x, 3, W(3, 'قاطی می‌کنیم'));
    };
  };

  /* ───────── s02: ص۱۹۳ — ۴۲۰÷۶=۷۰ ───────── */
  A.mean420 = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['محاسبهٔ میانگین', 0, W(0, 'به روش زیر محاسبه شده')]], gap: 290, cs: 19 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    var vals = [60, 80, 75, 55, 65, 85];
    var sT = ['۶۰', '+۸۰', '+۷۵', '+۵۵', '+۶۵', '+۸۵'];
    var sumE = sT.map(function (s) { return eqc(L, L, s, INK, 26); });
    var res1 = eqc(L, L, '= ۴۲۰', RED, 30), res2 = eqc(L, L, '۴۲۰ ÷ ۶ = ۷۰', PUR, 34);
    /* شش لیوان */
    var GL = [], GW = [];
    for (var i = 0; i < 6; i++) {
      var gp = g(L); S(gp, 'path', { d: 'M-22 0 L-22 -46 Q-22 -52 -16 -52 L16 -52 Q22 -52 22 -46 L22 0 Z', fill: '#e7f5ff', stroke: '#1098ad', 'stroke-width': 2.5 }); op(gp, 0); GL.push(gp);
      var gw = S(g(L), 'rect', { width: 36, fill: '#94d82d', opacity: .85 }); op(gw, 0); GW.push(gw);
    }
    var tk = tick(L, .9);
    var CA = CS(sv, L, [
      { t: 'مجموع = ۴۲۰ سی‌سی', i: 1, n: 'مجموع حجم آب سیب‌ها', x: 640, y: 130, c: ORA, r: 1, z: 16, bg: '#fff4e6' },
      { t: '۴۲۰ ÷ ۶ = ۷۰ سی‌سی', i: 2, n: 'هفتاد سی‌سی است', x: 640, y: 165, c: PUR, r: 1, z: 16 },
      { t: 'شش لیوان مساویِ ۷۰تایی', i: 3, n: 'شش لیوان مساوی', x: 640, y: 200, c: TEAL, r: 1, z: 15, bg: '#ebfbee' }
    ]);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      pcoT(txtE(L, 'روش کتاب: مجموع ÷ تعداد', TEAL, 17), 280, 120, p(0, 0, .7));
      var a2 = p(1, 'مجموع حجم آب سیب‌ها', .85);
      sumE.forEach(function (e, i) { pcoT(e, 460 - i * 76, 195, cl(a2 * 7 - i)); });
      pcoT(res1, 280, 250, cl(a2 * 1.6 - .6));
      var a3 = p(2, 'هفتاد سی‌سی است', .85);
      pcoT(res2, 280, 315, cl(a3 * 1.5 - .5) * (1 - cl(p(3, 'شش لیوان مساوی', .6) * 2 - 1.6) * .4));
      var a4 = p(3, 'شش لیوان مساوی', .9);
      GL.forEach(function (e, i) { var a = cl(a4 * 7 - i) * a4; pcoT(e, 110 + i * 92, 480, a); });
      GW.forEach(function (e, i) { var f = eo(cl(a4 * 8 - i)); if (f <= 0) { op(e, 0); return; } e.setAttribute('x', (110 + i * 92 - 18).toFixed(1)); e.setAttribute('y', (480 - 46 * f).toFixed(1)); e.setAttribute('height', (46 * f).toFixed(1)); op(e, .85 * cl(a4 * 7 - i)); });
      pcoT(txtE(L, 'هر لیوان ۷۰ سی‌سی؛ ۶×۷۰=۴۲۰ ✓', GRN, 15), 280, 512, cl(a4 * 2.2 - 1.2));
      pcoT(tk, 450, 315, cl(a4 * 2.4 - 1.4));
      CA.draw(p); thk(x, shw, 640, 250); bAt(bs, 280, 315, t, x, 2, W(2, 'هفتاد سی‌سی است'));
    };
  };

  /* ───────── s03: ص۱۹۴ ب — هم‌تراز کردن روی نمودار ───────── */
  A.levels = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['میانگین روی نمودار', 0, W(0, 'به نمودارهای زیر')]], gap: 290, cs: 19 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    var names = ['اوّل', 'دوم', 'سوم', 'چهارم', 'پنجم', 'ششم'], vals = [60, 80, 75, 55, 65, 85];
    var Y0 = 340, U = 2.1;
    var b1E = vals.map(function (v) { return bar(L, '#69db7c'); });
    var b2E = vals.map(function () { return bar(L, '#40c057'); });
    var mean1 = ln(L, RED, 3.5, '8 7'), mean2 = ln(L, RED, 3.5, '8 7');
    var lab1 = pc(L, L, 'میانگین: ۷۰', RED, '#fff5f5', 14), lab2 = pc(L, L, 'همه: ۷۰', RED, '#fff5f5', 14);
    var ax1 = sgm(L, INK, 3), ax2 = sgm(L, INK, 3);
    var arc1 = opl(L, ORA, 5), arc2 = opl(L, SKY, 5);
    var nE = names.map(function (s) { return pc(L, L, s, INK, '#fff', 12); });
    var tk = tick(L, .9);
    var CA = CS(sv, L, [
      { t: 'خط‌چین روی ۷۰', i: 1, n: 'خط‌چین افقی', x: 640, y: 130, c: RED, r: 1, z: 15, bg: '#fff5f5' },
      { t: 'همهٔ ستون‌های نمودار دوم: ۷۰', i: 2, n: 'دقیقاً هفتاد سی‌سی است', x: 640, y: 165, c: GRN, r: 1, z: 15, bg: '#ebfbee' },
      { t: 'از بلند بگیر، به کوتاه بده', i: 3, n: 'هم‌تراز شوند', x: 640, y: 200, c: ORA, r: 1, z: 15, bg: '#fff4e6' },
      { t: 'میانگین = هم‌ترازی', i: 4, n: 'میانگین یعنی هم‌تراز کردن', x: 640, y: 235, c: PUR, r: 1, z: 15 }
    ]);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      pcoT(txtE(L, 'نمودار اوّل: ستون‌های نامرتب', INK, 15), 175, 125, p(0, 0, .7));
      pcoT(txtE(L, 'نمودار دوم: ستون‌های مساوی', INK, 15), 480, 125, p(0, 0, .7));
      var a1 = p(1, 'خط‌چین افقی', .8);
      b1E.forEach(function (e, i) { e.set(cl(a1 * 7 - i), 60 + i * 36, vals[i] * U, Y0); });
      ax1.set(a1, [45, Y0], [270, Y0]);
      lnSet(mean1, cl(a1 * 1.5 - .5), 45, Y0 - 70 * U, 270, Y0 - 70 * U);
      pcoT(lab1, 155, Y0 - 70 * U - 18, cl(a1 * 1.8 - .8));
      nE.forEach(function (e, i) { pcoT(e, 60 + i * 36, Y0 + 18, cl(a1 * 7 - i)); });
      var a2 = p(2, 'دقیقاً هفتاد سی‌سی است', .85);
      b2E.forEach(function (e, i) { e.set(cl(a2 * 7 - i) * a2, 370 + i * 36, 70 * U, Y0); });
      ax2.set(cl(a2 * 1.3 - .3), [355, Y0], [585, Y0]);
      lnSet(mean2, cl(a2 * 1.6 - .6), 355, Y0 - 70 * U, 585, Y0 - 70 * U);
      pcoT(lab2, 470, Y0 - 70 * U - 18, cl(a2 * 1.9 - .9));
      var a4 = p(3, 'هم‌تراز شوند', .85);
      arc1.set(cl(a4 * 1.4 - .4), [[96, Y0 - 80 * U], [120, Y0 - 80 * U - 34], [66, Y0 - 80 * U - 34], [66, Y0 - 55 * U]]);
      arc2.set(cl(a4 * 2 - 1), [[505, Y0 - 70 * U - 8], [490, Y0 - 70 * U - 40], [400, Y0 - 70 * U - 40], [400, Y0 - 65 * U]]);
      pcoT(txtE(L, 'از پرآب‌تر کمی بگیر؛ به کم‌آب‌تر بده', ORA, 14), 280, 155, a4);
      var a5 = p(4, 'میانگین یعنی هم‌تراز کردن', .9);
      pcoT(txtE(L, 'مجموع همان ۴۲۰ می‌ماند؛ فقط مساوی می‌شود', PUR, 15), 280, 505, cl(a5 * 1.5 - .5));
      pcoT(tk, 500, 155, cl(a5 * 1.6 - .6));
      CA.draw(p); thk(x, shw, 640, 270); bAt(bs, 500, 155, t, x, 4, W(4, 'میانگین یعنی هم‌تراز کردن'));
    };
  };

  /* ───────── s04: ص۱۹۴ پ — بطری ۷۰۰ سی‌سی ───────── */
  A.bottle = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['بطری ۷۰۰ سی‌سی', 0, W(0, 'بسته‌بندی کند')]], gap: 290, cs: 19 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    /* بطری */
    var bottle = poly(L, '#1098ad', '#e7f5ff', 3.5);
    var water = S(g(L), 'rect', { width: 74, fill: '#94d82d', opacity: .8 }); op(water, 0);
    var cap = S(g(L), 'rect', { width: 40, height: 16, rx: 4, fill: '#1098ad' }); op(cap, 0);
    var capL = eqc(L, L, '۷۰۰ سی‌سی', SKY, 17);
    var meanC = eqc(L, L, 'میانگین هر سیب: ۷۰', TEAL, 16);
    var div = eqc(L, L, '۷۰۰ ÷ ۷۰ = ۱۰', PUR, 30);
    var aps = [];
    for (var i = 0; i < 10; i++) aps.push(apple(L, 14));
    var tk = tick(L, .9);
    var CA = CS(sv, L, [
      { t: 'میانگین هر سیب ۷۰ سی‌سی', i: 1, n: 'میانگین آب هر سیب هفتاد سی‌سی است', x: 640, y: 130, c: TEAL, r: 1, z: 15, bg: '#ebfbee' },
      { t: '۷۰۰÷۷۰ = ۱۰ سیب', i: 2, n: 'تقریبًا ده سیب', x: 640, y: 165, c: PUR, r: 1, z: 16 },
      { t: 'با میانگین تخمین می‌زنیم', i: 3, n: 'با میانگین می‌توانیم تخمین بزنیم', x: 640, y: 200, c: ORA, r: 1, z: 15, bg: '#fff4e6' }
    ]);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      var a0 = p(0, 0, .7);
      bottle.set(a0, [[270, 210], [270, 350], [280, 470], [380, 470], [390, 350], [390, 210], [375, 210], [375, 190], [285, 190], [285, 210]], a0);
      pcoT(cap, 330, 183, a0); pcoT(capL, 330, 150, a0);
      var a1 = p(1, 'میانگین آب هر سیب هفتاد سی‌سی است', .8);
      pcoT(meanC, 140, 240, a1);
      var lvl = cl(a1 * 1.5 - .5);
      if (lvl > 0) { water.setAttribute('x', 276); water.setAttribute('y', (464 - 254 * lvl).toFixed(1)); water.setAttribute('height', (254 * lvl).toFixed(1)); op(water, .8 * lvl); }
      var a3 = p(2, 'تقریبًا ده سیب', .85);
      pcoT(div, 140, 330, cl(a3 * 1.4 - .4));
      aps.forEach(function (e, i) {
        var u = cl(a3 * 11 - i);
        if (u <= 0) { op(e, 0); return; }
        var drop = eio(u);
        var tx = 330, ty = 442 - Math.floor(i / 2) * 38;
        pcoT(e, lerp(140, tx, drop), lerp(120, ty, drop) - 46 * Math.sin(drop * Math.PI), 1);
      });
      var full = cl(a3 * 2.2 - 1.2);
      if (full > 0) { water.setAttribute('y', (464 - 254 * eo(full)).toFixed(1)); water.setAttribute('height', (254 * eo(full)).toFixed(1)); }
      var a4 = p(3, 'با میانگین می‌توانیم تخمین بزنیم', .9);
      pcoT(txtE(L, 'آب سیب‌ها دقیقاً ۷۰ نیست؛ ولی میانگین تصمیم‌گیری را ممکن می‌کند', ORA, 14), 280, 520, cl(a4 * 1.5 - .5));
      pcoT(tk, 330, 130, cl(a4 * 1.7 - .7));
      CA.draw(p); thk(x, shw, 640, 250); bAt(bs, 640, 235, t, x, 3, W(3, 'با میانگین می‌توانیم تخمین بزنیم'));
    };
  };

  /* ───────── s05: ص۱۹۴ ک۱ — کتاب‌های دوستان زهرا ───────── */
  A.books = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['کتاب‌های دوستان زهرا', 0, W(0, 'زهرا از پنج نفر')]], gap: 290, cs: 19 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    var names = ['سحر', 'شادی', 'فاطمه', 'مهتا', 'نیلوفر'], vals = [5, 7, 3, 9, 6];
    var grid = tbl(L, [[300, 120], [170, 120]], [150, 182, 214, 246, 278, 310], 30, '#ffa8a8');
    var hd1 = pc(L, L, 'اسم', INK, '#ffd8a8', 15), hd2 = pc(L, L, 'تعداد کتاب', INK, '#ffd8a8', 14);
    var nE = names.map(function (s) { return pc(L, L, s, INK, '#fff', 15); });
    var vE = vals.map(function (v) { return eqc(L, L, faNum(v), PUR, 17); });
    /* نمودار کوچک با خط میانگین */
    var bE = vals.map(function (v) { return bar(L, '#4dabf7'); });
    var mln = ln(L, RED, 3.5, '8 7'), mlab = pc(L, L, 'میانگین: ۶', RED, '#fff5f5', 14);
    var hi = halo(L, GOLD, 8);
    var sumE = eqc(L, L, '۵+۷+۳+۹+۶ = ۳۰', INK, 21), divE = eqc(L, L, '۳۰ ÷ ۵ = ۶', PUR, 26);
    var n10 = [eqc(L, L, '۹', INK, 20), eqc(L, L, '۱۰', PUR, 22), eqc(L, L, '۱۱', INK, 20)];
    var tk = tick(L, .9);
    var CA = CS(sv, L, [
      { t: '۳۰÷۵ = ۶ کتاب', i: 1, n: 'میانگین تعداد این کتاب‌ها', x: 640, y: 130, c: PUR, r: 1, z: 16, bg: '#f3f0ff' },
      { t: 'شادی (۷) و مهتا (۹) بالاتر از ۶', i: 2, n: 'شادی و مهتا بیشتر از میانگین‌اند', x: 640, y: 165, c: BLUE, r: 1, z: 15, bg: '#e7f5ff' },
      { t: 'میانگین = متوسّط', i: 3, n: 'متوسّط آن داده‌ها', x: 640, y: 200, c: TEAL, r: 1, z: 15, bg: '#ebfbee' },
      { t: 'مثلاً ۹ و ۱۰ و ۱۱ → ۳۰÷۳=۱۰', i: 4, n: 'میانگین آنها ۱۰ باشد', x: 640, y: 235, c: ORA, r: 1, z: 15, bg: '#fff4e6' }
    ]);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      var a0 = p(0, 0, .7); op(grid, a0);
      pcoT(hd1, 300, 150, a0); pcoT(hd2, 170, 150, a0);
      nE.forEach(function (e, i) { pcoT(e, 300, ys_(i), cl(a0 * 6 - i)); });
      vE.forEach(function (e, i) { pcoT(e, 170, ys_(i), cl(a0 * 6 - i)); });
      function ys_(i) { return 182 + i * 32; }
      var a2 = p(1, 'میانگین تعداد این کتاب‌ها', .85);
      pcoT(sumE, 240, 415, cl(a2 * 1.4 - .4));
      pcoT(divE, 240, 465, cl(a2 * 1.8 - .8));
      var a3 = p(2, 'شادی و مهتا بیشتر از میانگین‌اند', .85);
      bE.forEach(function (e, i) { e.set(cl(a3 * 6 - i), 380 + i * 30, vals[i] * 10, 360); });
      lnSet(mln, cl(a3 * 1.6 - .6), 355, 360 - 6 * 10, 530, 360 - 6 * 10);
      pcoT(mlab, 455, 360 - 6 * 10 - 16, cl(a3 * 1.8 - .8));
      haloSet(hi, 'M' + f2([402, 360]) + ' L' + f2([422, 360]) + ' L' + f2([422, 290]) + ' L' + f2([402, 290]) + ' M' + f2([462, 360]) + ' L' + f2([482, 360]) + ' L' + f2([482, 268]) + ' L' + f2([462, 268]), cl(a3 * 2.2 - 1.2));
      var a4 = p(3, 'متوسّط آن داده‌ها', .8);
      var a5 = p(4, 'میانگین آنها ۱۰ باشد', .85);
      n10.forEach(function (e, i) { pcoT(e, 440 + i * 62, 430, cl(a5 * 4 - i)); });
      pcoT(txtE(L, 'مثال دیگر: ۵ و ۱۰ و ۱۵ یا ۴ و ۱۰ و ۱۲', ORA, 14), 240, 505, cl(a5 * 1.8 - .8));
      pcoT(tk, 560, 430, cl(a5 * 2 - 1));
      CA.draw(p); thk(x, shw, 640, 270); bAt(bs, 240, 465, t, x, 4, W(4, 'میانگین آنها ۱۰ باشد'));
    };
  };

  /* ───────── s06: ص۱۹۵ ت۳ — امتیازهای بازی دومرحله‌ای ───────── */
  A.scores = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['بازی دومرحله‌ای', 0, W(0, 'بازی دومرحله‌ای')]], gap: 290, cs: 19 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    var names = ['علی', 'سروش', 'احمد', 'کیوان'];
    var r1 = [30, 22, 30, 18], r2 = [35, 32, 31, 42];
    var grid = tbl(L, [[460, 80], [370, 80], [280, 80], [190, 80], [60, 110]], [150, 190, 230, 274], 36, '#ffa8a8');
    var hdE = [pc(L, L, 'نام بازیکن', INK, '#ffd8a8', 13)].concat(names.map(function (s) { return pc(L, L, s, INK, '#ffd8a8', 15); }));
    var NX = [190, 280, 370, 460];
    var rl = [pc(L, L, 'امتیاز مرحله‌ی اول', INK, '#fff', 12), pc(L, L, 'امتیاز مرحله‌ی دوم', INK, '#fff', 12), pc(L, L, 'میانگین دو مرحله', INK, '#fff', 12)];
    var v1 = r1.map(function (v) { return eqc(L, L, faNum(v), INK, 16); });
    var v2 = r2.map(function (v) { return eqc(L, L, faNum(v), INK, 16); });
    var vm = ['۳۲٫۵', '۲۷', '۳۰٫۵', '۳۰'].map(function (v) { return eqc(L, L, v, PUR, 17); });
    var hiAli = halo(L, GOLD, 8);
    var chain = eqc(L, L, '۳۰+۳۵=۶۵ ؛ ۶۵÷۲=۳۲٫۵', PUR, 18);
    /* خط کوچک کیوان */
    var ax = sgm(L, INK, 2.5), d18 = eqc(L, L, '۱۸', INK, 13), d42 = eqc(L, L, '۴۲', INK, 13), d30 = eqc(L, L, '۳۰', PUR, 16);
    var tk = tick(L, .9);
    var CA = CS(sv, L, [
      { t: 'سطر مرحلهٔ اول و دوم', i: 1, n: 'امتیاز مرحله‌ی اول', x: 640, y: 130, c: INK, r: 1, z: 14 },
      { t: 'جمع کن و بر ۲ تقسیم کن', i: 2, n: 'میانگین امتیازها در دو مرحله', x: 640, y: 165, c: PUR, r: 1, z: 15, bg: '#f3f0ff' },
      { t: 'سروش ۲۷ ؛ احمد ۳۰٫۵ ؛ کیوان ۳۰', i: 3, n: 'بیست و هفت', x: 640, y: 200, c: BLUE, r: 1, z: 15, bg: '#e7f5ff' },
      { t: 'میانگین وسطِ کمترین و بیشترین', i: 4, n: 'درست وسطِ این دو عدد', x: 640, y: 235, c: TEAL, r: 1, z: 15, bg: '#ebfbee' }
    ]);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      var a0 = p(0, 0, .7); op(grid, a0);
      hdE.forEach(function (e, i) { pcoT(e, [60, 190, 280, 370, 460][i], 150, a0); });
      var a1 = p(1, 'امتیاز مرحله‌ی اول', .8);
      rl.forEach(function (e, i) { pcoT(e, 60, [190, 230, 274][i], [a1, cl(a1 * 1.6 - .6), cl(p(2, 'میانگین امتیازها در دو مرحله', .7) * 1.5 - .5)][i]); });
      v1.forEach(function (e, i) { pcoT(e, NX[i], 190, cl(a1 * 5 - i)); });
      var a2 = p(1, 'امتیاز مرحله‌ی اول', .8, .35);
      v2.forEach(function (e, i) { pcoT(e, NX[i], 230, cl(a2 * 5 - i)); });
      var a3 = p(2, 'میانگین امتیازها در دو مرحله', .8);
      haloSet(hiAli, 'M' + f2([422, 172]) + ' L' + f2([500, 172]) + ' L' + f2([500, 292]) + ' L' + f2([422, 292]), cl(a3 * 1.4 - .4));
      pcoT(chain, 300, 330, cl(a3 * 1.8 - .8));
      pcoT(vm[0], 460, 274, cl(a3 * 2.4 - 1.4));
      var a4 = p(3, 'بیست و هفت', .85);
      vm.forEach(function (e, i) { if (i > 0) pcoT(e, NX[i], 274, cl(a4 * 4 - (i - 1))); });
      var a5 = p(4, 'درست وسطِ این دو عدد', .9);
      ax.set(cl(a5 * 1.5 - .5), [140, 380], [420, 380]);
      pcoT(d18, 160, 402, cl(a5 * 1.7 - .7)); pcoT(d42, 400, 402, cl(a5 * 1.9 - .9)); pcoT(d30, 280, 380, cl(a5 * 2.2 - 1.2));
      pcoT(txtE(L, 'کیوان: ۱۸ و ۴۲ داشت؛ میانگین ۳۰ دقیقاً وسط', TEAL, 14), 280, 430, cl(a5 * 2.4 - 1.4));
      pcoT(tk, 300, 330, cl(a5 * 2.6 - 1.6));
      CA.draw(p); thk(x, shw, 640, 270); bAt(bs, 300, 330, t, x, 4, W(4, 'درست وسطِ این دو عدد'));
    };
  };

  /* ───────── s07: ص۱۹۵ ک۲ الف — روش جالب آقای حکیمی ───────── */
  A.eggs1 = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['دفتر آقای حکیمی', 0, W(0, 'مرغداری کوچک')]], gap: 290, cs: 19 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    var vals = [53, 58, 58, 56, 55];
    var XX = function (i) { return 120 + i * 80; };
    var eg = vals.map(function () { return egg(L); });
    var vE = vals.map(function (v) { return eqc(L, L, faNum(v), INK, 17); });
    var base = pc(L, L, 'کوچک‌ترین: ۵۳ گرم', RED, '#fff5f5', 15);
    var dE = [0, 5, 5, 3, 2].map(function (d) { return eqc(L, L, faNum(d), GRN, 19); });
    var sum15 = eqc(L, L, '۰+۵+۵+۳+۲ = ۱۵', GRN, 22);
    var step = eqc(L, L, '۱۵ ÷ ۵ = ۳', PUR, 26), fin = eqc(L, L, '۵۳ + ۳ = ۵۶ گرم', RED, 30);
    var tk = tick(L, .9);
    var CA = CS(sv, L, [
      { t: 'شنبه: ۵۳ و ۵۸ و ۵۸ و ۵۶ و ۵۵', i: 1, n: 'پنجاه و سه گرم', x: 640, y: 130, c: INK, r: 1, z: 14, bg: '#fff4e6' },
      { t: 'اضافه‌ها روی ۵۳: جمع ۱۵', i: 2, n: 'در مجموع ۱۵ گرم', x: 640, y: 165, c: GRN, r: 1, z: 15, bg: '#ebfbee' },
      { t: '۵۳ + (۱۵÷۵) = ۵۶ گرم', i: 3, n: 'پنجاه و شش گرم', x: 640, y: 200, c: RED, r: 1, z: 16 },
      { t: 'راه حکیمی: اختلاف با کوچک‌ترین', i: 4, n: 'اختلافِ هر عدد با کوچک‌ترین', x: 640, y: 235, c: PUR, r: 1, z: 15, bg: '#f3f0ff' }
    ]);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      pcoT(txtE(L, 'جرم پنج تخم‌مرغ روز شنبه', TEAL, 16), 260, 120, p(0, 0, .7));
      var a1 = p(1, 'پنجاه و سه گرم', .8);
      eg.forEach(function (e, i) { pcoT(e, XX(i), 250, cl(a1 * 6 - i)); });
      vE.forEach(function (e, i) { pcoT(e, XX(i), 295, cl(a1 * 6 - i)); });
      pcoT(base, 260, 330, cl(a1 * 1.5 - .5));
      var a3 = p(2, 'در مجموع ۱۵ گرم', .85);
      dE.forEach(function (e, i) { pcoT(e, XX(i), 200, cl(a3 * 6 - i)); });
      pcoT(sum15, 260, 165, cl(a3 * 1.7 - .7));
      var a4 = p(3, 'پنجاه و شش گرم', .85);
      pcoT(step, 180, 390, cl(a4 * 1.4 - .4));
      pcoT(fin, 400, 390, cl(a4 * 2 - 1));
      var a5 = p(4, 'اختلافِ هر عدد با کوچک‌ترین', .9);
      pcoT(txtE(L, 'کلک حکیمی: جمعِ بزرگ نشو؛ اختلاف‌ها را جمع کن، تقسیم کن، روی کوچک‌ترین بگذار', PUR, 14), 280, 450, cl(a5 * 1.5 - .5));
      pcoT(tk, 400, 335, cl(a5 * 1.7 - .7));
      CA.draw(p); thk(x, shw, 640, 270); bAt(bs, 400, 390, t, x, 4, W(4, 'اختلافِ هر عدد با کوچک‌ترین'));
    };
  };

  /* ───────── s08: ص۱۹۵ ب/پ/ت — مقایسهٔ دو روش و یکشنبه ───────── */
  A.eggs2 = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['مقایسهٔ دو روش', 0, W(0, 'پیش از این یاد گرفته')]], gap: 290, cs: 19 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    var sat = [53, 55, 56, 58, 58];
    var sumE = eqc(L, L, '۵۳+۵۵+۵۶+۵۸+۵۸ = ۲۸۰', INK, 21), divE = eqc(L, L, '۲۸۰ ÷ ۵ = ۵۶', PUR, 28);
    var same = pc(L, L, 'دقیقاً همان پاسخ روش حکیمی!', GRN, '#ebfbee', 16);
    /* نمودار کوچک هم‌ترازی */
    var b1 = sat.map(function (v) { return bar(L, '#ffa8a8'); });
    var b2 = sat.map(function () { return bar(L, '#ff8787'); });
    var mln = ln(L, PNK, 3.5, '8 7'), mlab = pc(L, L, '۵۶', PNK, '#fff0f6', 14);
    /* یکشنبه */
    var yk = [58, 56, 54, 53, 54];
    var yE = yk.map(function (v) { return eqc(L, L, faNum(v), INK, 16); });
    var yDiv = eqc(L, L, '۵۸+۵۶+۵۴+۵۳+۵۴ = ۲۷۵ ؛ ۲۷۵÷۵ = ۵۵', TEAL, 19);
    var tk = tick(L, .9);
    var CA = CS(sv, L, [
      { t: 'روش قدیمی: ۲۸۰÷۵=۵۶', i: 1, n: 'پنجاه و شش گرم', x: 640, y: 130, c: PUR, r: 1, z: 15, bg: '#f3f0ff' },
      { t: 'ستون‌ها را هم‌قدِ ۵۶ کن', i: 2, n: 'هم‌قدِ پنجاه و شش', x: 640, y: 165, c: PNK, r: 1, z: 15, bg: '#fff0f6' },
      { t: 'یکشنبه: ۲۷۵÷۵=۵۵ گرم', i: 3, n: 'پنجاه و پنج گرم', x: 640, y: 200, c: TEAL, r: 1, z: 15, bg: '#ebfbee' }
    ]);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      pcoT(txtE(L, 'ب: روش قدیمی برای روز شنبه', TEAL, 16), 260, 120, p(0, 0, .7));
      var a1 = p(1, 'پنجاه و شش گرم', .8);
      pcoT(sumE, 280, 175, cl(a1 * 1.4 - .4));
      pcoT(divE, 170, 235, cl(a1 * 1.8 - .8));
      pcoT(same, 460, 235, cl(a1 * 2.2 - 1.2));
      var a3 = p(2, 'هم‌قدِ پنجاه و شش', .85);
      pcoT(txtE(L, 'پ: دلیلِ درستی با نمودار', PNK, 15), 440, 285, cl(a3 * 1.2 - .2));
      b1.forEach(function (e, i) { e.set(cl(a3 * 6 - i), 100 + i * 32, (sat[i] - 50) * 9, 470); });
      b2.forEach(function (e, i) { e.set(cl((a3 - .3) * 4 - i * .25), 100 + i * 32, (56 - 50) * 9, 470); });
      lnSet(mln, cl(a3 * 2 - 1), 80, 470 - 6 * 9, 250, 470 - 6 * 9);
      pcoT(mlab, 265, 470 - 6 * 9 - 20, cl(a3 * 2.2 - 1.2));
      var a4 = p(3, 'پنجاه و پنج گرم', .85);
      pcoT(txtE(L, 'ت: روز یکشنبه', TEAL, 15), 430, 330, cl(a4 * 1.2 - .2));
      yE.forEach(function (e, i) { pcoT(e, 340 + i * 42, 365, cl(a4 * 6 - i)); });
      pcoT(yDiv, 430, 455, cl(a4 * 2 - 1));
      pcoT(tk, 615, 415, cl(a4 * 2.6 - 1.6));
      CA.draw(p); thk(x, shw, 640, 240); bAt(bs, 430, 455, t, x, 3, W(3, 'پنجاه و پنج گرم'));
    };
  };

  /* ───────── s09: ص۱۹۶ ت۱ — طول قدم علی ───────── */
  A.steps = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['طول قدم علی', 0, W(0, '۴۶۰ سانتی‌متر')]], gap: 290, cs: 19 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    var path = sgm(L, '#adb5bd', 8);
    var feet = [];
    for (var i = 0; i < 10; i++) { var e = S(g(L), 'ellipse', { rx: 15, ry: 8, fill: '#495057', stroke: '#fff', 'stroke-width': 2, transform: 'rotate(' + (i % 2 ? -14 : 14) + ')' }); op(e, 0); feet.push(e); }
    var dist = eqc(L, L, 'کل راه: ۴۶۰ سانتی‌متر', TEAL, 17), cnt = eqc(L, L, 'تعداد قدم: ۱۰', INK, 17);
    var div = eqc(L, L, '۴۶۰ ÷ ۱۰ = ۴۶', PUR, 32);
    var chk = pc(L, L, 'چک: ۱۰ قدمِ ۴۶تایی = ۴۶۰ ✓', GRN, '#ebfbee', 16);
    var eqF = [];
    for (var i2 = 0; i2 < 10; i2++) { var e2 = S(g(L), 'ellipse', { rx: 15, ry: 8, fill: '#7048e8', stroke: '#fff', 'stroke-width': 2, transform: 'rotate(' + (i2 % 2 ? -14 : 14) + ')' }); op(e2, 0); eqF.push(e2); }
    var tk = tick(L, .9);
    var CA = CS(sv, L, [
      { t: 'قدم‌ها مساوی نیستند', i: 1, n: 'همان چهارصد و شصت می‌شد', x: 640, y: 130, c: INK, r: 1, z: 15, bg: '#fff4e6' },
      { t: '۴۶۰÷۱۰ = ۴۶ سانتی‌متر', i: 2, n: 'میانگین طول قدم‌های او', x: 640, y: 165, c: PUR, r: 1, z: 16, bg: '#f3f0ff' },
      { t: 'چک: ۱۰×۴۶ = ۴۶۰', i: 3, n: 'چهارصد و شصت سانتی‌متر می‌شود', x: 640, y: 200, c: GRN, r: 1, z: 15, bg: '#ebfbee' }
    ]);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      var a0 = p(0, 0, .7);
      path.set(a0, [70, 250], [540, 250]);
      feet.forEach(function (e, i) { pcoT(e, 95 + i * 48, i % 2 ? 236 : 264, cl(a0 * 11 - i)); });
      pcoT(dist, 300, 190, cl(a0 * 1.5 - .5)); pcoT(cnt, 520, 190, cl(a0 * 1.8 - .8));
      var a2 = p(1, 'همان چهارصد و شصت می‌شد', .8);
      pcoT(txtE(L, 'اگر همهٔ قدم‌ها هم‌اندازه می‌شدند، هر کدام چند؟', ORA, 15), 300, 310, a2);
      var a3 = p(2, 'میانگین طول قدم‌های او', .85);
      pcoT(div, 280, 375, cl(a3 * 1.5 - .5));
      var a4 = p(3, 'چهارصد و شصت سانتی‌متر می‌شود', .9);
      eqF.forEach(function (e, i) { pcoT(e, 95 + i * 48, i % 2 ? 226 : 294, cl(a4 * 11 - i) * a4); });
      pcoT(chk, 280, 440, cl(a4 * 1.7 - .7));
      pcoT(tk, 520, 375, cl(a4 * 2 - 1));
      CA.draw(p); thk(x, shw, 640, 250); bAt(bs, 280, 375, t, x, 3, W(3, 'چهارصد و شصت سانتی‌متر می‌شود'));
    };
  };

  /* ───────── s10: ص۱۹۶ ت۲ — کاغذهای دورریخته ───────── */
  A.paper = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['کاغذهای دورریخته', 0, W(0, 'جمع‌آوری کرده')]], gap: 290, cs: 19 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    var days = ['شنبه', 'یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه'];
    var vals = [110, 90, 110, 70, 150];
    function XX(i) { return 115 + i * 85; }
    var Y0 = 430, U = 1.6;
    var bE = vals.map(function (v) { return bar(L, '#339af0'); });
    var dE = days.map(function (s) { return pc(L, L, s, INK, '#fff', 12); });
    var hi = halo(L, GOLD, 8);
    var lab150 = eqc(L, L, '≈۱۵۰', RED, 18);
    var sumE = eqc(L, L, '۱۱۰+۹۰+۱۱۰+۷۰+۱۵۰ = ۵۳۰', INK, 19), divE = eqc(L, L, '۵۳۰ ÷ ۵ = ۱۰۶', PUR, 26);
    var mln = ln(L, PNK, 3.5, '8 7'), mlab = pc(L, L, 'میانگین ≈ ۱۰۶', PNK, '#fff0f6', 14);
    var tree = poly(L, '#2b8a3e', '#69db7c', 3);
    S(tree.g, 'rect', { x: 552, y: 335, width: 16, height: 16, fill: '#84643c' }); op(tree.g, 0);
    var tk = tick(L, .9);
    var CA = CS(sv, L, [
      { t: 'شنبه تا چهارشنبه روی نمودار', i: 1, n: 'حدود صد و پنجاه برگه', x: 640, y: 130, c: INK, r: 1, z: 14 },
      { t: 'بیشترین: چهارشنبه ≈ ۱۵۰', i: 2, n: 'روز چهارشنبه', x: 640, y: 165, c: RED, r: 1, z: 15, bg: '#fff5f5' },
      { t: '۵۳۰÷۵ = ۱۰۶ برگه در روز', i: 3, n: 'حدوداً ۱۰۶ برگه', x: 640, y: 200, c: PUR, r: 1, z: 15, bg: '#f3f0ff' },
      { t: 'بازیافت = نجات درخت‌ها', i: 4, n: 'درخت‌های زیادی را نجات می‌دهد', x: 640, y: 235, c: GRN, r: 1, z: 15, bg: '#ebfbee' }
    ]);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      pcoT(txtE(L, 'برگه‌های دورریخته در یک هفته', TEAL, 16), 260, 120, p(0, 0, .7));
      var a1 = p(1, 'حدود صد و پنجاه برگه', .8);
      bE.forEach(function (e, i) { e.set(cl(a1 * 6 - i), XX(i), vals[i] * U, Y0); });
      dE.forEach(function (e, i) { pcoT(e, XX(i), Y0 + 18, cl(a1 * 6 - i)); });
      var a3 = p(2, 'روز چهارشنبه', .85);
      haloSet(hi, 'M' + f2([XX(4) - 22, Y0]) + ' L' + f2([XX(4) + 22, Y0]) + ' L' + f2([XX(4) + 22, Y0 - 150 * U]) + ' L' + f2([XX(4) - 22, Y0 - 150 * U]), cl(a3 * 1.4 - .4));
      pcoT(lab150, XX(4), Y0 - 150 * U - 20, cl(a3 * 1.6 - .6));
      var a4 = p(3, 'حدوداً ۱۰۶ برگه', .85);
      pcoT(sumE, 400, 505, cl(a4 * 1.4 - .4));
      pcoT(divE, 140, 505, cl(a4 * 1.8 - .8));
      lnSet(mln, cl(a4 * 2.2 - 1.2), 70, Y0 - 106 * U, 510, Y0 - 106 * U);
      pcoT(mlab, 450, Y0 - 106 * U - 18, cl(a4 * 2.4 - 1.4));
      var a5 = p(4, 'درخت‌های زیادی را نجات می‌دهد', .9);
      tree.set(cl(a5 * 1.5 - .5), [[560, 290], [585, 335], [535, 335]], cl(a5 * 1.5 - .5));
      pcoT(txtE(L, 'هزاران برگه در سال یعنی درخت‌های نجات‌یافته!', GRN, 14), 280, 545, cl(a5 * 1.8 - .8));
      pcoT(tk, 610, 505, cl(a5 * 2 - 1));
      CA.draw(p); thk(x, shw, 640, 270); bAt(bs, 400, 505, t, x, 4, W(4, 'درخت‌های زیادی را نجات می‌دهد'));
    };
  };

  /* ───────── s11: ص۱۹۶ ت۳ و ت۴ — چهار عدد و گل‌های تیم ───────── */
  A.numbers = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['تمرین‌های ۳ و ۴', 0, W(0, 'تمرین سه')]], gap: 290, cs: 19 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    var q3 = ['۷۲', '۲۰', '۹۱', '۸۱'].map(function (s) { return eqc(L, L, s, INK, 22); });
    var sum3 = [eqc(L, L, '۷۲+۲۰=۹۲', INK, 17), eqc(L, L, '۹۲+۹۱=۱۸۳', INK, 17), eqc(L, L, '۱۸۳+۸۱=۲۶۴', INK, 17)];
    var div3 = eqc(L, L, '۲۶۴ ÷ ۴ = ۶۶', PUR, 28);
    var goals = ['۲', '۴', '۳', '۰', '۵', '۲'].map(function (s) { return eqc(L, L, s, BLUE, 20); });
    var cum = [eqc(L, L, '۶', INK, 15), eqc(L, L, '۹', INK, 15), eqc(L, L, '۹', INK, 15), eqc(L, L, '۱۴', INK, 15), eqc(L, L, '۱۶', RED, 17)];
    var g7 = eqc(L, L, '۳ × ۷ = ۲۱', TEAL, 22), need = eqc(L, L, '۲۱ − ۱۶ = ۵ گل', RED, 28), chk = eqc(L, L, '۲۱ ÷ ۷ = ۳ ✓', GRN, 19);
    var ball7 = eqc(L, L, '۵', RED, 24);
    var tk = tick(L, .9);
    var CA = CS(sv, L, [
      { t: 'ت۳: ۲۶۴÷۴ = ۶۶', i: 1, n: 'می‌شود شصت و شش', x: 640, y: 130, c: PUR, r: 1, z: 15, bg: '#f3f0ff' },
      { t: 'ت۴: گل‌های ۶ بازی', i: 2, n: 'تیم فوتبال مدرسه', x: 640, y: 165, c: BLUE, r: 1, z: 15, bg: '#e7f5ff' },
      { t: 'مجموع ۶ بازی: ۱۶ گل', i: 3, n: 'می‌شود شانزده گل', x: 640, y: 200, c: RED, r: 1, z: 15, bg: '#fff5f5' },
      { t: 'بازی هفتم: ۵ گل', i: 4, n: 'یعنی پنج گل', x: 640, y: 235, c: GRN, r: 1, z: 15, bg: '#ebfbee' }
    ]);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      pcoT(txtE(L, 'ت۳: میانگین چهار عدد', TEAL, 16), 180, 120, p(0, 0, .7));
      q3.forEach(function (e, i) { pcoT(e, 300 - i * 75, 170, cl(p(0, 0, .8) * 5 - i) * p(0, 0, .8)); });
      var a1 = p(1, 'می‌شود شصت و شش', .85);
      sum3.forEach(function (e, i) { pcoT(e, 220, 225 + i * 30, cl(a1 * 4 - i)); });
      pcoT(div3, 450, 265, cl(a1 * 1.9 - .9));
      var a3 = p(2, 'تیم فوتبال مدرسه', .8);
      pcoT(txtE(L, 'ت۴: گل‌های شش بازیِ آخر', BLUE, 16), 450, 330, cl(a3 * 1.2 - .2));
      goals.forEach(function (e, i) { pcoT(e, 560 - i * 55, 365, cl(a3 * 7 - i)); });
      var a4 = p(3, 'می‌شود شانزده گل', .85);
      cum.forEach(function (e, i) { pcoT(e, 560 - i * 55, 402, cl(a4 * 6 - i)); });
      var a5 = p(4, 'یعنی پنج گل', .9);
      pcoT(g7, 150, 430, cl(a5 * 1.4 - .4));
      pcoT(need, 150, 478, cl(a5 * 1.8 - .8));
      pcoT(ball7, 230, 365, cl(a5 * 2.2 - 1.2));
      pcoT(chk, 420, 478, cl(a5 * 2.6 - 1.6));
      pcoT(tk, 560, 265, cl(a5 * 2.8 - 1.8));
      CA.draw(p); thk(x, shw, 640, 270); bAt(bs, 150, 478, t, x, 4, W(4, 'یعنی پنج گل'));
    };
  };

  /* ───────── s12: ص۱۹۶ ت۵ — میانگین ۱۰ و دو عدد گمشده ───────── */
  A.find40 = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['تمرین ۵', 0, W(0, 'میانگین چهار عدد مختلف')]], gap: 290, cs: 19 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    var boxes = [];
    for (var i = 0; i < 4; i++) { var c = g(L); K.rr(c, -45, -45, 90, 90, 12, '#fff3bf', '#7048e8', 2.5); op(c, 0); boxes.push(c); }
    var tens = [10, 10, 10, 10].map(function (v) { return eqc(L, L, faNum(v), PUR, 30); });
    var mul = eqc(L, L, '۱۰ × ۴ = ۴۰', RED, 28);
    var add27 = eqc(L, L, '۲۵ + ۲ = ۲۷', INK, 20), sub = eqc(L, L, '۴۰ − ۲۷ = ۱۳', ORA, 28);
    var cells = ['۲۵', '۲', '؟', '؟'].map(function (s) { return eqc(L, L, s, INK, 22); });
    var fill6 = eqc(L, L, '۶', GRN, 24), fill7 = eqc(L, L, '۷', GRN, 24);
    var full = eqc(L, L, '۲۵+۲+۶+۷ = ۴۰ ؛ ۴۰÷۴ = ۱۰ ✓', GRN, 19);
    var alt = pc(L, L, 'جواب‌های دیگر: ۵ و ۸ یا ۴ و ۹ (جمع سیزده)', ORA, '#fff4e6', 15);
    var tk = tick(L, .9);
    var CA = CS(sv, L, [
      { t: '۱۰×۴ = ۴۰ (مجموع)', i: 1, n: 'چهار قسمتِ ده‌تایی', x: 640, y: 130, c: RED, r: 1, z: 15, bg: '#fff5f5' },
      { t: '۴۰−۲۷ = ۱۳ (جمع دو عدد)', i: 2, n: 'روی هم سیزده', x: 640, y: 165, c: ORA, r: 1, z: 15, bg: '#fff4e6' },
      { t: 'مثلاً ۶ و ۷', i: 3, n: 'مثلاً شش و هفت', x: 640, y: 200, c: GRN, r: 1, z: 15, bg: '#ebfbee' }
    ]);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      pcoT(txtE(L, 'میانگین چهار عدد مختلف: ۱۰', TEAL, 16), 200, 120, p(0, 0, .7));
      var a2 = p(1, 'چهار قسمتِ ده‌تایی', .85);
      boxes.forEach(function (e, i) { pcoT(e, 130 + i * 115, 210, cl(a2 * 5 - i)); });
      tens.forEach(function (e, i) { pcoT(e, 130 + i * 115, 210, cl(a2 * 6 - i)); });
      pcoT(mul, 340, 290, cl(a2 * 1.9 - .9));
      var a3 = p(2, 'روی هم سیزده', .85);
      pcoT(txtE(L, 'ب: بزرگ‌ترین ۲۵ و کوچک‌ترین ۲', INK, 15), 200, 340, cl(a3 * 1.2 - .2));
      pcoT(add27, 170, 380, cl(a3 * 1.5 - .5));
      pcoT(sub, 350, 380, cl(a3 * 1.9 - .9));
      var a4 = p(3, 'مثلاً شش و هفت', .9);
      cells.forEach(function (e, i) { pcoT(e, 130 + i * 115, 460, cl(a4 * 5 - i)); });
      pcoT(fill6, 130 + 2 * 115, 460, cl(a4 * 2 - 1));
      pcoT(fill7, 130 + 3 * 115, 460, cl(a4 * 2.4 - 1.4));
      pcoT(full, 300, 515, cl(a4 * 2.8 - 1.8));
      pcoT(alt, 300, 545, cl(a4 * 3.2 - 2.2));
      pcoT(tk, 520, 290, cl(a4 * 3 - 2));
      CA.draw(p); thk(x, shw, 640, 240); bAt(bs, 300, 515, t, x, 3, W(3, 'مثلاً شش و هفت'));
    };
  };

  /* ───────── s13: جمع‌بندی درس ۲ ───────── */
  A.summary = function (sv, cx) {
    var W = Wm(cx), bd = K.board(sv);
    var hd = g(sv); K.rr(hd, -190, -40, 380, 80, 40, C.teal); T(hd, 0, 2, 'جمع‌بندی درس ۲ فصل ۷', { size: 30, fill: '#fff', w: 900 });
    var n1 = pc(sv, sv, '۱: میانگین = مجموع همهٔ داده‌ها ÷ تعدادشان (متوسّط)', TEAL, '#ebfbee', 16);
    var n2 = pc(sv, sv, '۲: روی نمودار: ستون‌ها را هم‌تراز کن؛ ارتفاعِ مساوی = میانگین', BLUE, '#e7f5ff', 16);
    var go = pc(sv, sv, 'حالا خودت میانگین یک چیز واقعی را حساب کن!', GOLD, '#fff9db', 18);
    var end = g(sv); K.rr(end, -170, -34, 340, 68, 34, '#fff'); T(end, 0, -2, 'خسته نباشی!', { size: 26, fill: C.teal, w: 900, raw: true }); T(end, 0, 24, 'آموزگارت، مهدی شریفیان', { size: 16, fill: INK, w: 900, raw: true });
    return function (t, P, x) {
      var p = PPf(P, W); bd.set(x.clk);
      var oB = 1 - p(4, 0, .55);
      pop(hd, 380, 240, p(0, .05, .7) * (1 - p(1, 0, .5)));
      chipAt(n1, 380, 255, p(1, 'نکتهٔ یک', .6) * oB);
      chipAt(n2, 380, 305, p(2, 'نکتهٔ دو', .6) * oB);
      chipAt(go, 380, 355, p(3, 'چیز واقعی', .6) * oB);
      pop(end, 380, 265, p(4, 0, .8));
    };
  };

  TB.solve(A, {});
  return A;
});
