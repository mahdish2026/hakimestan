/*!
 * math-film/morur6/anim.js — پویانمایی صحنه‌های فیلم «مرور فصل ۶» (صفحه‌های ۱۸۲ تا ۱۸۴ ریاضی پنجم)
 * ابزارها: ../anim-kit.js → K.tools()
 * قاعده: هیچ چیز یکهو نه. قطرها واقعاً کشیده می‌شوند و لوزی به دو مثلث شکسته می‌شود،
 * جدول قطر-شعاع-محیط سلول‌به‌سلول پر می‌شود، برش مثلثی جعبه از حجم کامل کم می‌شود،
 * و تفاوت‌های دو باغ بازی حلقه‌به‌حلقه پیدا می‌شوند.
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
  function pathL(pts, z) { return 'M' + pts.map(f2).join(' L') + (z ? ' Z' : ''); }
  function plen(pts) { var s = 0; for (var i = 1; i < pts.length; i++) s += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return s; }
  function cutP(pts, u) {
    if (u >= 1) return pts.slice(); var T0 = plen(pts) * cl(u), s = 0, o = [pts[0]];
    for (var i = 1; i < pts.length; i++) { var d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); if (s + d >= T0) { o.push(l2(pts[i - 1], pts[i], d ? (T0 - s) / d : 0)); return o; } s += d; o.push(pts[i]); }
    return o;
  }
  function glow(u) { return u > 0 && u < 1 ? Math.sin(u * Math.PI) : 0; }
  function Wm(cx) { var W = Wf(cx), m = {}; return function (i, n, off) { var k = i + '|' + n + '|' + (off || 0); if (!(k in m)) m[k] = W(i, n, off); return m[k]; }; }
  function PPf(P, W) { return function (i, n, d, off, dl) { return P(i, typeof n === 'string' ? W(i, n, off) : (n || 0), d, dl); }; }
  function out(p, o) { return o == null ? 0 : typeof o === 'number' ? p(o, 0, .5) : p(o[0], o[1], .5, o[2] || 0); }
  function put(e, x, y, a) { if (a <= 0) { op(e, 0); return; } at(e, x, y, .6 + .4 * eo(cl(a))); op(e, cl(a * 2)); }
  function cnt(e, u, a, b, suf) { var v = Math.round(lerp(a, b, cl(u))); setT(e, String(v) + (suf || '')); }
  function ln(p, col, w, dash) { var e = S(p, 'line', { stroke: col || INK, 'stroke-width': w || 4, 'stroke-linecap': 'round', 'stroke-dasharray': dash || null }); op(e, 0); return e; }
  function lnSet(e, a, x1, y1, x2, y2) { if (a <= 0) { op(e, 0); return; } op(e, 1); var u = eio(a); e.setAttribute('x1', x1); e.setAttribute('y1', y1); e.setAttribute('x2', lerp(x1, x2, u).toFixed(1)); e.setAttribute('y2', lerp(y1, y2, u).toFixed(1)); }
  function sgm(p, col, w, dash) { var e = ln(p, col, w, dash); return { g: e, set: function (a, P1, P2, fd) { if (!P1 || a <= 0 || fd === 0) { op(e, 0); return; } op(e, fd == null ? 1 : fd); lnSet(e, a, P1[0], P1[1], P2[0], P2[1]); } }; }
  function ray(p, col, w) {
    var c = g(p), l = ln(c, col, w || 3.5), h = S(c, 'path', { d: 'M-13 -7 L2 0 L-13 7 Z', fill: col }); op(c, 0);
    return { g: c, set: function (a, P1, P2, fd) {
      if (a <= 0 || fd === 0) { op(c, 0); return; } op(c, fd == null ? 1 : fd); lnSet(l, a, P1[0], P1[1], P2[0], P2[1]);
      var u = eio(a); at(h, lerp(P1[0], P2[0], u), lerp(P1[1], P2[1], u), 1, svgA(P1, P2)); op(h, a > .15 ? 1 : 0);
    } };
  }
  function opl(p, col, w, dash) {
    var e = S(p, 'path', { fill: 'none', stroke: col || INK, 'stroke-width': w || 5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-dasharray': dash || null }); op(e, 0);
    return { g: e, set: function (a, pts, fd) { if (a <= 0 || fd === 0 || !pts) { op(e, 0); return; } op(e, fd == null ? 1 : fd); e.setAttribute('d', pathL(cutP(pts, eio(a)))); } };
  }
  function poly(p, col, fill, w, dash) {
    var c = g(p), f = S(c, 'path', { fill: fill || 'none' }), s = S(c, 'path', { fill: 'none', stroke: col, 'stroke-width': w || 4, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }); op(c, 0);
    return { g: c, f: f, s: s, set: function (aS, pts, aF, fd) {
      if (aS <= 0 || fd === 0 || !pts) { op(c, 0); return; } op(c, fd == null ? 1 : fd);
      var d = pathL(pts, true), Ln = plen(pts.concat([pts[0]]));
      s.setAttribute('d', d); f.setAttribute('d', d);
      if (dash) { s.setAttribute('stroke-dasharray', dash); op(s, cl(aS * 2)); } else { s.setAttribute('stroke-dasharray', Ln.toFixed(1)); s.setAttribute('stroke-dashoffset', (Ln * (1 - eio(aS))).toFixed(1)); }
      op(f, aF == null ? (aS >= 1 ? 1 : 0) : aF);
    } };
  }
  function dotE(p, col, r) { var e = S(p, 'circle', { r: r || 6.5, fill: col || PNK, stroke: '#fff', 'stroke-width': 2.5 }); op(e, 0); return e; }
  function halo(p, col, w) { var e = S(p, 'path', { fill: 'none', stroke: col || GOLD, 'stroke-width': w || 10, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', opacity: 0 }); op(e, 0); return e; }
  function haloSet(e, d, a) { if (a <= 0) { op(e, 0); return; } if (e.__d !== d) { e.__d = d; e.setAttribute('d', d); } op(e, a); }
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
  /* پشتهٔ برچسب‌ها: {t متن، i جمله، n سوزن، x، y، c رنگ، r راست‌به‌چپ، z اندازه، bg، o محو، d تأخیر} */
  function CS(sv, L, arr) {
    var E = arr.map(function (q) { return q.r ? pc(sv, L, q.t, q.c || INK, q.bg || '#fff', q.z || 17) : eqc(sv, L, q.t, q.c || INK, q.z || 19); });
    return { els: E, draw: function (p) { arr.forEach(function (q, k) { chipAt(E[k], q.x, q.y, p(q.i, q.n == null ? 0 : q.n, .6, q.d || 0), out(p, q.o)); }); } };
  }
  function dim(sv, L, s, col) {
    var c = g(L), l = S(c, 'path', { fill: 'none', stroke: col || INK, 'stroke-width': 2.2, 'stroke-linecap': 'round' }), t = /[آ-ی]/.test(s) ? pc(sv, L, s, col || INK, '#fff', 15) : eqc(sv, L, s, col || INK, 17); op(c, 0);
    return { g: c, set: function (a, P1, P2, off, fd) {
      if (a <= 0 || fd === 0) { op(c, 0); op(t, 0); return; } var f = fd == null ? 1 : fd; op(c, f);
      var dx = P2[0] - P1[0], dy = P2[1] - P1[1], Ln = Math.hypot(dx, dy) || 1, nx = -dy / Ln * off, ny = dx / Ln * off, u = eio(cl(a * 1.6)), Q1 = [P1[0] + nx, P1[1] + ny], Q2 = l2(Q1, [P2[0] + nx, P2[1] + ny], u), tx = -dy / Ln * 7, ty = dx / Ln * 7;
      l.setAttribute('d', 'M' + f2(add(Q1, [tx, ty], -1)) + ' L' + f2(add(Q1, [tx, ty])) + ' M' + f2(Q1) + ' L' + f2(Q2) + (u >= 1 ? ' M' + f2(add(Q2, [tx, ty], -1)) + ' L' + f2(add(Q2, [tx, ty])) : ''));
      var m = mid(Q1, [P2[0] + nx, P2[1] + ny]); chipAt(t, m[0], m[1], cl((a - .5) * 2) * f);
    } };
  }
  function nl(p, s, col, size) { var e = T(p, 0, 0, s, { size: size || 20, w: 900, fill: col || INK, stroke: '#fff', sw: 5, ltr: true }); op(e, 0); return e; }
  function txtE(p, s, col, size) { var e = T(p, 0, 0, s, { size: size || 17, w: 900, fill: col || INK, stroke: '#fff', sw: 4 }); op(e, 0); return e; }
  function tbl(L, cols, ys, h, head) {
    var c = g(L);
    ys.forEach(function (y, r) { cols.forEach(function (q) { K.rr(c, q[0] - q[1] / 2, y - h / 2, q[1], h, 0, r === 0 ? (head || '#ffa8a8') : r % 2 ? '#fff3bf' : '#ffec99', '#7048e8', 1.5); }); });
    op(c, 0); return c;
  }
  function pcoT(e, x, y, a) { at(e, x, y); op(e, cl(a)); }

  /* ───── جعبه‌های حجمی ───── */
  var DX = .5, DY = .36;
  function prj(O, s) { return function (x, y, z) { return [O[0] + s * (x + DX * y), O[1] - s * (z + DY * y)]; }; }
  var PAL = { y: ['#ffe066', '#fff3bf', '#fcc419', '#b07d00'], g: ['#69db7c', '#b2f2bb', '#40c057', '#2b8a3e'],
    p: ['#b197fc', '#e5dbff', '#9775fa', '#5f3dc4'], pk: ['#faa2c1', '#ffdeeb', '#f06595', '#a61e4d'], o: ['#ffa94d', '#ffe8cc', '#fd7e14', '#c2410c'],
    b: ['#74c0fc', '#d0ebff', '#339af0', '#1864ab'], w: ['#f8f9fa', '#ffffff', '#dee2e6', '#868e96'], gy: ['#ced4da', '#f1f3f5', '#adb5bd', '#495057'],
    r: ['#ff8787', '#ffe3e3', '#fa5252', '#c92a2a'], k: ['#e8590c', '#ffd8a8', '#d9480f', '#7c2d12'] };
  function fpts(s) { var dx = DX * s, dy = DY * s; return { F: [[0, 0], [s, 0], [s, -s], [0, -s]], T: [[0, -s], [s, -s], [s + dx, -s - dy], [dx, -s - dy]], R: [[s, 0], [s + dx, -dy], [s + dx, -s - dy], [s, -s]] }; }
  function cubeE(p, s, pal) {
    var c = g(p), q = fpts(s), w = s > 30 ? 2 : 1.5, o = { stroke: pal[3], 'stroke-width': w, 'stroke-linejoin': 'round' };
    S(c, 'path', Object.assign({ d: pathL(q.F, true), fill: pal[0] }, o)); S(c, 'path', Object.assign({ d: pathL(q.T, true), fill: pal[1] }, o)); S(c, 'path', Object.assign({ d: pathL(q.R, true), fill: pal[2] }, o));
    var h = S(c, 'path', { d: pathL(q.F, true) + ' ' + pathL(q.T, true) + ' ' + pathL(q.R, true), fill: GOLD, stroke: '#e67700', 'stroke-width': 2.5, 'stroke-linejoin': 'round' }); op(h, 0);
    op(c, 0); return { g: c, h: h };
  }
  function srt(cells) { return cells.slice().sort(function (a, b) { return b[1] - a[1] || a[2] - b[2] || a[0] - b[0]; }); }
  function stk(L, O, s, cells, pal) {
    var C0 = srt(cells), pr = prj(O, s), E = C0.map(function (c) { return cubeE(L, s, c[3] || pal); });
    return { cells: C0, E: E, pr: pr, n: C0.length,
      set: function (k, a, o) {
        o = o || {}; var c = C0[k], e = E[k], F = o.f == null ? 1 : o.f; if (a <= 0 || F <= 0) { op(e.g, 0); return; }
        var q = pr(c[0] + (o.dx || 0), c[1] + (o.dy || 0), c[2] + (o.dz || 0)); op(e.g, cl(a * 2.5) * F); at(e.g, q[0], q[1] - (o.drop == null ? 46 : o.drop) * (1 - eo(cl(a)))); op(e.h, (o.hl || 0) * .75);
      },
      idx: function (fn) { var r = []; C0.forEach(function (c, k) { if (fn(c)) r.push(k); }); return r; } };
  }

  /* ───────── ص۱۸۲: شروع فیلم ───────── */
  A.intro = function (sv, cx) {
    var W = Wm(cx), bd = K.board(sv);
    var rib = g(sv); K.rr(rib, -180, -44, 360, 88, 44, C.teal); T(rib, 0, 2, 'مرور فصل ۶', { size: 40, fill: '#fff', w: 900 });
    var chp = g(sv); K.rr(chp, -280, -22, 560, 44, 22, GOLD); T(chp, 0, 1, 'ریاضی پنجم · فصل ۶ · صفحه‌های ۱۸۲ تا ۱۸۴', { size: 20, fill: '#5c3d00', w: 900 });
    /* سه یادگاری: لوزی با قطرها، دایره با قطر × ۳٫۱۴، مکعب و لیتر */
    var rho = poly(sv, PUR, 'rgba(112,72,232,.16)', 4), rPts = [[520, 130], [640, 220], [520, 310], [400, 220]];
    var rD1 = sgm(sv, ORA, 4), rD2 = sgm(sv, ORA, 4), rL = pc(sv, sv, 'لوزی', PUR, '#f3f0ff', 16);
    var cir = S(g(sv), 'circle', { r: 62, fill: 'rgba(28,126,214,.14)', stroke: BLUE, 'stroke-width': 4 }); op(cir, 0);
    var cirL = ln(g(sv), BLUE, 4), cirN = pc(sv, sv, 'دایره', BLUE, '#e7f5ff', 16), cirE = eqc(sv, sv, 'محیط = قطر × ۳٫۱۴', BLUE, 16);
    var cb = cubeE(sv, 34, PAL.g), cbL = pc(sv, sv, 'حجم و گنجایش', GRN, '#ebfbee', 16);
    var note = K.card(sv, sv, 360, 120, { fill: '#fff', stroke: C.teal });
    T(note, 0, -24, 'اول خودت فکر کن', { size: 26, w: 900, raw: true }); T(note, 0, 26, 'جوابت را بنویس؛ بعد ادامه را بزن', { size: 18, w: 900, fill: INK, raw: true });
    return function (t, P, x) {
      var p = PPf(P, W); bd.set(x.clk);
      pop(rib, 380, 210, p(0, 0, .8));
      pop(chp, 380, 300, p(0, 0, .8, .1));
      /* سه یادگاری، یکی‌یکی */
      rho.set(p(1, 'سه یادگاری', .7), rPts, p(1, 'سه یادگاری', 1)); chipAt(rL, 520, 350, p(1, 'سه یادگاری', .7));
      rD1.set(p(1, 'قطرهایش', .9), [400, 220], [640, 220]); rD2.set(p(1, 'قطرهایش', .95), [520, 130], [520, 310]);
      var aC = p(1, 'محیط دایره', .7); op(cir, aC); pcoT(cirL, 415, 165, 625, 165, aC); chipAt(cirN, 520, 250, aC); chipAt(cirE, 520, 105, p(1, 'سه و چهارده', .6));
      var aB = p(2, 'حجم یعنی', .7); op(cb.g, aB); at(cb.g, 650, 415); chipAt(cbL, 650, 465, aB);
      pop(note, 380, 265, p(3, 'هر جا فیلم ایستاد', .7));
    };
  };

  /* ───────── ص۱۸۲ فرهنگ نوشتن ۱: چرا نصف قطرها؟ ───────── */
  A.rhombus = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['قطرهای لوزی', 0, W(0, 'قطرها')]], gap: 290, cs: 19 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    var O = [440, 280], R = poly(L, PUR, 'rgba(112,72,232,.15)', 4.5);
    var rPts = [[440, 110], [610, 280], [440, 450], [270, 280]];
    var d1 = sgm(L, ORA, 4.5), d2 = sgm(L, ORA, 4.5);
    var up = poly(L, GOLD, 'rgba(255,212,59,.5)', 0), dn = poly(L, GOLD, 'rgba(255,212,59,.5)', 0);
    var d1L = eqc(L, L, 'قطر۱', ORA, 17), d2L = eqc(L, L, 'قطر۲', ORA, 17);
    var dmF = dim(sv, L, 'کف مثلث = قطر۱', INK), dmH = dim(sv, L, 'ارتفاع = نصف قطر۲', INK), dmH2 = dim(sv, L, 'نصف قطر۲', INK);
    var eq = eqc(L, L, 'مساحت = قطر۱ × قطر۲ ÷ ۲', PUR, 22), tk = tick(L, .9);
    var CA = CS(sv, L, [
      { t: 'دو قطر', i: 1, n: 'دو قطر', x: 620, y: 110, c: ORA, r: 1 },
      { t: 'تقسیم به مثلث', i: 2, n: 'تکه‌های سادهٔ مثلثی', x: 620, y: 150, c: PUR, r: 1 },
      { t: 'دو مثلث هم‌اندازه', i: 3, n: 'دو تا مثلث', x: 620, y: 190, c: GOLD, r: 1, bg: '#fff9db' },
      { t: 'کف = قطر ، ارتفاع = نصف قطر', i: 4, n: 'نصف قطر دیگر', x: 620, y: 230, c: INK, r: 1, z: 15 },
      { t: 'دو تا نصف، یک می‌شود', i: 5, n: 'دو تا نصف با هم یک می‌شوند', x: 620, y: 270, c: GRN, r: 1, z: 15 },
      { t: '(قطر۱ × قطر۲) ÷ ۲', i: 6, n: 'تقسیم بر دو', x: 620, y: 310, c: PUR, r: 1, z: 20 }
    ]);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      R.set(p(1, 'لوزی چیست', .7), rPts, p(1, 'لوزی چیست', 1));
      var a1 = p(3, 'یک قطر را می‌کشیم', .8);
      up.set(a1, [rPts[0], rPts[3], rPts[1]], a1 * .9); dn.set(a1, [rPts[3], rPts[2], rPts[1]], a1 * .9);
      d1.set(p(3, 'دو تا مثلث', .8), rPts[3], rPts[1]); d2.set(p(1, 'دو قطر', .7), rPts[0], rPts[2]);
      chipAt(d1L, 440, 285, a1); chipAt(d2L, 440, 100, p(1, 'دو قطر', .9));
      dmF.set(p(4, 'کف همان قطر', .7), [270, 300], [610, 300], -30);
      dmH.set(p(4, 'ارتفاعشان روی هم', .8), [440, 110], [440, 280], 24);
      dmH2.set(p(4, 'ارتفاعشان روی هم', .95), [440, 280], [440, 450], 24);
      var a5 = p(5, 'حالا حساب می‌کنیم', .7);
      chipAt(eq, 440, 490, a5); op(tk, 0); pcoT(tk, 620, 490, p(6, 'تقسیم بر دو', .8));
      CA.draw(p); thk(x, shw, 620, 130);
      bAt(bs, 620, 310, t, x, 6, W(6, 'تقسیم بر دو'));
    };
  };

  /* ───────── ص۱۸۲ فرهنگ نوشتن ۲: قطر لوح فشرده ───────── */
  A.disc = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['لوح فشرده', 0, W(0, 'لوح فشرده')]], gap: 300, cs: 19 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    var O = [330, 285], R = 130;
    var disc = S(g(L), 'circle', { r: R, fill: 'rgba(173,181,189,.30)', stroke: '#868e96', 'stroke-width': 5 }); op(disc, 0);
    var hub = S(g(L), 'circle', { r: 26, fill: '#f1f3f5', stroke: '#868e96', 'stroke-width': 3 }); op(hub, 0);
    var dia = sgm(L, RED, 5), dot1 = dotE(L, RED, 8), dot2 = dotE(L, RED, 8), cN = dotE(L, INK, 9), cL = pc(L, L, 'مرکز', INK, '#fff', 15);
    var diaL = pc(L, L, 'قطر', RED, '#fff', 17);
    var kord = sgm(L, '#868e96', 4), crX = cross(L, .8);
    var rad = sgm(L, GRN, 5), radL = pc(L, L, 'شعاع', GRN, '#fff', 16);
    var eq = eqc(L, L, 'قطر = ۲ × شعاع', PUR, 22), ex = eqc(L, L, 'مثال: شعاع ۶ ← قطر ۱۲', TEAL, 18), tk = tick(L, .85);
    var CA = CS(sv, L, [
      { t: 'لبه تا لبه، از مرکز', i: 1, n: 'پهنای کامل', x: 620, y: 120, c: RED, r: 1 },
      { t: 'بلندترین خط = قطر', i: 2, n: 'از همه بیشتر شد', x: 620, y: 160, c: INK, r: 1, z: 15 },
      { t: 'اول مرکز، بعد شعاع', i: 3, n: 'این می‌شود شعاع', x: 620, y: 200, c: GRN, r: 1 },
      { t: 'قطر = ۲ × شعاع', i: 4, n: 'دو ضرب در شش', x: 620, y: 240, c: PUR, r: 1, z: 20 }
    ]);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      var a0 = p(1, 'لوح فشرده', .8); op(disc, a0); op(hub, a0 * .9); at(disc.g || disc, O[0], O[1]); at(hub, O[0], O[1]);
      var a1 = p(1, 'پهنای کامل', .8);
      dia.set(a1, [O[0] - R, O[1]], [O[0] + R, O[1]]); pcoT(dot1, O[0] - R, O[1], a1); pcoT(dot2, O[0] + R, O[1], a1); chipAt(diaL, O[0], O[1] - 22, a1);
      pcoT(cN, O[0], O[1], p(1, 'از مرکز', .9)); chipAt(cL, O[0] + 42, O[1] + 22, p(1, 'از مرکز', .95));
      var a2 = p(2, 'راه اول', .7); kord.set(a2, [O[0] - 108, O[1] - 72], [O[0] + 44, O[1] - 118]); pcoT(crX, O[0] - 30, O[1] - 95, p(2, 'از همه بیشتر شد', .8));
      var a3 = p(3, 'راه دوم', .8);
      rad.set(a3, [O[0], O[1]], [O[0] + R * .7, O[1] - R * .71]); chipAt(radL, O[0] + 66, O[1] - 68, a3);
      var a4 = p(4, 'قطر دو برابر', .7);
      chipAt(eq, 330, 455, a4); chipAt(ex, 620, 300, p(4, 'دو ضرب در شش', .7)); pcoT(tk, 330, 500, p(4, 'دو ضرب در شش', .9));
      CA.draw(p); thk(x, shw, 620, 130);
      bAt(bs, 620, 240, t, x, 4, W(4, 'دو ضرب در شش'));
    };
  };

  /* ───────── ص۱۸۲ فرهنگ نوشتن ۳: آب آکواریوم با پارچ ───────── */
  A.pitcher = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['آکواریوم و پارچ', 0, W(0, 'آکواریوم')]], gap: 300, cs: 19 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    /* آکواریوم بزرگ با سطح آب متغیر */
    var BX = 545, BY = 455, BW = 190, BH = 170;
    var box = poly(L, SKY, 'none', 5), lid = ln(L, SKY, 5);
    var water = poly(L, 'none', 'rgba(77,171,247,.75)', 0);
    var pjar = poly(L, TEAL, 'rgba(12,166,120,.18)', 4), pwater = poly(L, 'none', 'rgba(77,171,247,.75)', 0);
    var jl = pc(L, L, 'پارچ ۲ لیتری', TEAL, '#fff', 16), bl = pc(L, L, 'آکواریوم', SKY, '#fff', 17);
    var stream = sgm(L, 'rgba(77,171,247,.85)', 6);
    var nCnt = nl(L, '۰', INK, 26), nL = pc(L, L, 'بار ریختن', INK, '#fff', 15);
    var eq = eqc(L, L, 'آب = گنجایش پارچ × تعداد بار', PUR, 20), aC = eqc(L, L, 'مثال: ۹ پارچ و نیم', GRN, 17), tk = tick(L, .85);
    var CA = CS(sv, L, [
      { t: 'تا سرِ لبه پر می‌کنیم', i: 2, n: 'تا سرِ لبه', x: 260, y: 120, c: TEAL, r: 1 },
      { t: 'می‌ریزیم و می‌شماریم', i: 3, n: 'می‌شماریم', x: 260, y: 160, c: SKY, r: 1 },
      { t: 'نیم‌پارچ آخر هم حساب است', i: 4, n: 'نیمه', x: 260, y: 200, c: ORA, r: 1, z: 15 }
    ]);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      var a0 = p(1, 'آکواریوم ظرف بزرگی', .7);
      box.set(a0, [[BX, BY - BH], [BX + BW, BY - BH], [BX + BW, BY], [BX, BY]], 0); chipAt(bl, BX + BW / 2, BY - BH - 22, a0);
      /* پارچ */
      var a1 = p(1, 'یک پارچ دو لیتری', .8);
      pjar.set(a1, [[232, 455], [232, 380], [246, 362], [274, 362], [288, 380], [288, 455]], a1 * .8); chipAt(jl, 260, 480, a1);
      var pour = cl(p(2, 'می‌کنیم', .9) * 3 + p(3, 'می‌شماریم', 1) * 6 + cl(p(4, 'نیمه', .8) * 1.2)), til = cl(pour);
      /* پارچ کج می‌شود و آب می‌ریزد */
      var tilt = pour > 0 ? Math.sin(glow(cl(pour * 3)) * Math.PI) * .4 : 0;
      at(pjar.g, 260, 418, 1, -tilt * 30);
      pwater.set(cl(pour * .7), [[246, 380 - 4], [274, 380 - 4], [274, 448], [246, 448]], pour > .1 ? 1 : 0);
      var lvl = cl(pour / 9.5);
      var wy = lerp(BY, BY - BH + 8, lvl);
      water.set(lvl > .03 ? 1 : 0, [[BX + 4, wy], [BX + BW - 4, wy], [BX + BW - 4, BY - 4], [BX + 4, BY - 4]], lvl > .03 ? 1 : 0);
      stream.set(pour > 0 && pour < 9.6 ? glow(cl((pour % 1) * 2)) : 0, [276, 368], [BX + 24, wy + 6]);
      cnt(nCnt, pour, 0, 9, ''); pcoT(nCnt, 700, 470, pour > .2 ? 1 : 0); chipAt(nL, 700, 500, pour > .2 ? 1 : 0);
      var a4 = p(4, 'نیمه', .7); chipAt(eq, 380, 505, a4); chipAt(aC, 620, 130, p(4, 'نیم‌پارچ ماند', .8)); pcoT(tk, 380, 470, a4);
      CA.draw(p); thk(x, shw, 260, 130);
      bAt(bs, 380, 505, t, x, 4, W(4, 'حساب می‌شود'));
    };
  };

  /* ───────── ص۱۸۲ تمرین ۱: جدول قطر، شعاع، محیط ───────── */
  A.circleTable = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['قطر ۲ و ۴ و ۶', 0, W(0, 'قطر دایره')]], gap: 290, cs: 19 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    var cols = [[330, 150], [500, 150], [670, 190]], ys = [140, 205, 270, 335, 400];
    var grid = tbl(L, cols, ys, 52, '#ffa8a8');
    var hd = [pc(L, L, 'قطر دایره', RED, '#ffd8a8', 18), pc(L, L, 'شعاع دایره', INK, '#fff3bf', 18), pc(L, L, 'محیط دایره', INK, '#fff3bf', 18)];
    var qds = [nl(L, '۲', RED, 24), nl(L, '۴', RED, 24), nl(L, '۶', RED, 24)];
    var sh = [nl(L, '۱', BLUE, 24), nl(L, '۲', BLUE, 24), nl(L, '۳', BLUE, 24)];
    var mh = [nl(L, '۶٫۲۸', GRN, 21), nl(L, '۱۲٫۵۶', GRN, 21), nl(L, '۱۸٫۸۴', GRN, 21)];
    var hi = halo(L, GOLD, 9);
    var eq = eqc(L, L, 'محیط = قطر × ۳٫۱۴', PUR, 21);
    var CA = CS(sv, L, [
      { t: 'شعاع = نصف قطر', i: 1, n: 'نصف قطر', x: 400, y: 470, c: BLUE, r: 1 },
      { t: 'محیط = قطر × ۳٫۱۴', i: 2, n: 'سه و چهارده صدم', x: 400, y: 505, c: GRN, r: 1, z: 16 },
      { t: 'قطر دو برابر ← محیط دو برابر', i: 3, n: 'دو برابر شد', x: 400, y: 130, c: ORA, r: 1, z: 16 },
      { t: 'ب: محیط دو برابر', i: 4, n: 'دو برابر می‌شود', x: 660, y: 470, c: GRN, r: 1 },
      { t: 'پ: محیط سه برابر', i: 5, n: 'سه برابر می‌شود', x: 660, y: 505, c: GRN, r: 1 }
    ]);
    var ROW = [[380, 240], [380, 305], [380, 370]], ROW2 = [[380, 205], [380, 270]];
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      var a0 = p(0, 'قطر دایره', .7); op(grid, a0);
      hd.forEach(function (e, i) { pcoT(e, cols[i][0], 140, a0); });
      qds.forEach(function (e, i) { pcoT(e, 330, ys[i + 1], a0); });
      var a1 = p(1, 'نصف قطر', .8);
      sh.forEach(function (e, i) { pcoT(e, 500, ys[i + 1], cl(a1 * 3 - i) * a1); });
      var a2 = p(2, 'سه و چهارده صدم', .8);
      mh.forEach(function (e, i) { pcoT(e, 670, ys[i + 1], cl(a2 * 3 - i) * a2); });
      chipAt(eq, 400, 505, p(2, 'سه و چهارده صدم', .9) * .9);
      var a3 = p(3, 'دو برابر شد', .7);
      haloSet(hi, 'M' + f2([235, 179]) + ' L' + f2([775, 179]) + ' L' + f2([775, 390]) + ' L' + f2([235, 390]) + ' Z', a3 * .8);
      var a4 = p(4, 'دو برابر می‌شود', .7);
      var a5 = p(5, 'سه برابر می‌شود', .7);
      CA.draw(p); thk(x, shw, 620, 445);
      bAt(bs, 660, 470, t, x, 5, W(5, 'سه برابر'));
    };
  };

  /* ───────── ص۱۸۳ تمرین ۲: محیط یک‌چهارم دایره ───────── */
  A.quarter = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['یک‌چهارم دایره', 0, W(0, 'یک‌چهارم')]], gap: 300, cs: 19 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    var O = [300, 430], R = 240;
    var qPts = [[O[0], O[1]], [O[0] + R, O[1]]].concat(arcPts(O, R, 0, 90).slice(1));
    var qs2 = poly(L, BLUE, 'rgba(28,126,214,.15)', 5);
    var arcG = opl(L, GOLD, 8);
    var dR = dim(sv, L, 'شعاع ۲۰۰', INK), dR2 = dim(sv, L, 'شعاع ۲۰۰', INK);
    var eq1 = eqc(L, L, '۲۰۰ + ۲۰۰ = ۴۰۰', INK, 20), eq2 = eqc(L, L, 'کامل: ۴۰۰ × ۳٫۱۴ = ۱۲۵۶', PUR, 19), eq3 = eqc(L, L, '۱۲۵۶ ÷ ۴ = ۳۱۴٫۲۸', ORA, 21), eq4 = eqc(L, L, '۴۰۰ + ۳۱۴٫۲۸ = ۷۱۴٫۲۸', GRN, 21);
    var fullC = S(g(L), 'circle', { r: R, fill: 'none', stroke: '#adb5bd', 'stroke-width': 3, 'stroke-dasharray': '10 8' }); op(fullC, 0);
    var tk = tick(L, .9);
    var CA = CS(sv, L, [
      { t: 'هر دو ضلع شعاع‌اند', i: 1, n: 'شعاع‌اند و هر دو دویست‌اند', x: 620, y: 120, c: BLUE, r: 1 },
      { t: 'دو شعاع: ۴۰۰', i: 2, n: 'یعنی چهارصد', x: 620, y: 160, c: INK, r: 1 },
      { t: 'کمان کامل: ۱۲۵۶', i: 3, n: 'یک هزار و دویست و پنجاهوشش', x: 620, y: 200, c: PUR, r: 1, z: 16 },
      { t: 'کمان ربع: ۳۱۴٫۲۸', i: 4, n: 'سیصد و چهارده صدم', x: 620, y: 240, c: ORA, r: 1, z: 17 },
      { t: 'جواب: ۷۱۴٫۲۸', i: 5, n: 'هزار و هفتصد و چهارده صدم', x: 620, y: 280, c: GRN, r: 1, z: 20 }
    ]);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      var a0 = p(1, 'شکل را بشناسیم', .8);
      qs2.set(a0, qPts, a0);
      dR.set(a0, [O[0] + 20, O[1] + 26], [O[0] + R - 10, O[1] + 26], -20);
      dR2.set(p(1, 'از مرکز به لبه', .8), [O[0] - 26, O[1] - 20], [O[0] - 26, O[1] - R + 10], 22);
      var a2 = p(2, 'یعنی چهارصد', .7); chipAt(eq1, 620, 340, a2);
      var a3 = p(3, 'حالا کمان', .6); op(fullC, a3 * .8); chipAt(eq2, 620, 380, p(3, 'یک هزار و دویست و پنجاهوشش', .7));
      var a4 = p(4, 'سیصد و چهارده صدم', .8); arcG.set(a4, arcPts(O, R, 0, 90).slice(1)); chipAt(eq3, 620, 420, a4);
      var a5 = p(5, 'هزار و هفتصد و چهارده صدم', .8); chipAt(eq4, 620, 460, a5); pcoT(tk, 340, 195, p(5, 'جواب کامل', .9));
      CA.draw(p); thk(x, shw, 620, 130);
      bAt(bs, 620, 280, t, x, 5, W(5, 'هزار و هفتصد'));
    };
  };

  /* ───────── ص۱۸۳ تمرین ۳: همیشه، هیچ‌وقت، گاهی ───────── */
  A.always = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['همیشه / هیچ‌وقت / گاهی', 0, W(0, 'کلمه‌های همیشه')]], gap: 300, cs: 19 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    /* سه واژه */
    var words = [pc(L, L, 'همیشه', GRN, '#ebfbee', 18), pc(L, L, 'هیچ‌وقت', RED, '#ffe3e3', 18), pc(L, L, 'گاهی', ORA, '#fff4e6', 18)];
    /* شکل‌های راهنما */
    var rh = poly(L, PUR, 'rgba(112,72,232,.15)', 3.5), rhD1 = sgm(L, ORA, 3), rhD2 = sgm(L, ORA, 3);
    var rhP = [[150, 205], [215, 265], [150, 325], [85, 265]];
    var rz = poly(L, BLUE, 'rgba(28,126,214,.15)', 3.5), rzP = [[110, 375], [230, 375], [200, 455], [80, 455]];
    var ar1 = ray(L, GRN, 3), ar2 = ray(L, GRN, 3);
    var sq = poly(L, GOLD, 'rgba(255,212,59,.18)', 3, '8 6');
    var rows = ['الف) قطرهای لوزی با هم برابرند؟', 'ب) دو ضلع ذوزنقه موازی‌اند؟', 'پ) قطرهای لوزی عمودند؟', 'ت) دو ضلع ذوزنقه مساوی‌اند؟', 'ث) سه زاویهٔ راست ممکن است؟', 'ج) دو زاویهٔ راست ممکن است؟'];
    var ans = ['هیچ‌وقت', 'همیشه', 'همیشه', 'گاهی', 'هیچ‌وقت', 'گاهی'];
    var ansc = [RED, GRN, GRN, ORA, RED, ORA];
    var rE = rows.map(function (s) { return pc(L, L, s, INK, '#fff', 15); });
    var aE = ans.map(function (s, i) { return pc(L, L, s, ansc[i], '#fff', 16); });
    var CA = CS(sv, L, [
      { t: 'قطر یکی بلند، یکی کوتاه', i: 1, n: 'یکی بلند و یکی کوتاه', x: 560, y: 130, c: PUR, r: 1, z: 15 },
      { t: 'قاعدهٔ ذوزنقه: دو ضلع موازی', i: 2, n: 'موازی‌اند', x: 560, y: 170, c: BLUE, r: 1, z: 15 },
      { t: 'مثل دو خط گونیا', i: 3, n: 'دو خط گونیا', x: 560, y: 210, c: GOLD, r: 1 },
      { t: 'بعضی متقارن، بعضی نه', i: 4, n: 'گاهی', x: 560, y: 250, c: ORA, r: 1 },
      { t: 'سه راست ← مستطیل، نه ذوزنقه', i: 5, n: 'مستطیل می‌شود', x: 560, y: 290, c: RED, r: 1, z: 15 },
      { t: 'ج: گاهی', i: 6, n: 'گاهی است', x: 560, y: 330, c: ORA, r: 1 }
    ]);
    var JR = [190, 250, 310, 370, 430, 490], ANX = 620;
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      words.forEach(function (e, i) { pcoT(e, 300 + i * 130, 95, p(0, 'کلمه‌های همیشه', .8)); });
      var a1 = p(1, 'جملهٔ الف', .8);
      rh.set(a1, rhP, a1); rhD1.set(a1, rhP[3], rhP[1]); rhD2.set(p(1, 'یکی بلند و یکی کوتاه', .8), rhP[0], rhP[2]);
      var a2 = p(2, 'جملهٔ ب', .8);
      rz.set(a2, rzP, a2); ar1.set(a2, [110, 400], [230, 400]); ar2.set(p(2, 'دو ضلعِ روبه‌رویش موازی‌اند', .8), [80, 430], [200, 430]);
      sq.set(p(3, 'دو خط گونیا', .7), [[150, 235], [215, 265], [150, 295], [85, 265]], 0);
      var aR = [a1, a2, p(3, 'جملهٔ پ', .8), p(4, 'جملهٔ ت', .8), p(5, 'جملهٔ ث', .8), p(6, 'جملهٔ ج', .8)];
      rE.forEach(function (e, i) { pcoT(e, 560, JR[i], aR[i]); });
      aE.forEach(function (e, i) { pcoT(e, ANX, JR[i], cl(aR[i] * 1.4 - .7) * aR[i]); });
      CA.draw(p); thk(x, shw, 560, 130);
      bAt(bs, 620, 330, t, x, 6, W(6, 'گاهی است'));
    };
  };

  /* ───────── ص۱۸۳ تمرین ۴: مساحت سه شکل ───────── */
  A.areas = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['سه شکل رنگی', 0, W(0, 'مساحت قسمت رنگی')]], gap: 290, cs: 19 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    /* ۱: متوازی‌الاضلاع ۱۲×۵ */
    var p1 = poly(L, GOLD, 'rgba(255,212,59,.55)', 4), P1 = [[135, 245], [255, 245], [225, 355], [105, 355]];
    var d12 = dim(sv, L, '۱۲', INK), d5 = dim(sv, L, '۵', INK), ht1 = sgm(L, INK, 2.5, '7 6');
    var e1 = eqc(L, L, '۱۲ × ۵ = ۶۰', ORA, 19);
    /* ۲: مربع ۸ با مربع ۲ بریده */
    var p2 = poly(L, PNK, 'rgba(230,73,128,.4)', 4), P2 = [[400, 245], [530, 245], [530, 375], [400, 375]];
    var h2 = poly(L, '#fff', '#fff', 0), P2h = [[447, 292], [482, 292], [482, 327], [447, 327]];
    var e2 = eqc(L, L, '۶۴ − ۴ = ۶۰', PNK, 19);
    /* ۳: مستطیل ۸×۵ با نوار ۲×۵ */
    var p3 = poly(L, BLUE, 'rgba(28,126,214,.32)', 4), P3 = [[615, 245], [740, 245], [740, 375], [615, 375]];
    var nb = poly(L, '#fff', '#fff', 0), P3n = [[650, 245], [688, 245], [670, 375], [632, 375]];
    var e3 = eqc(L, L, '۴۰ − ۱۰ = ۳۰', BLUE, 19);
    var t1 = tick(L, .8), t2 = tick(L, .8), t3 = tick(L, .8);
    var CA = CS(sv, L, [
      { t: 'متوازی‌الاضلاع: قاعده × ارتفاع', i: 1, n: 'قاعده ضرب در ارتفاع', x: 380, y: 110, c: ORA, r: 1, z: 16 },
      { t: 'کل منهاست مربع کوچک', i: 2, n: 'شصت‌وچهار منهاست چهار', x: 380, y: 150, c: PNK, r: 1, z: 15 },
      { t: 'کل منهاست نوار سفید', i: 3, n: 'چهل منهاست ده', x: 380, y: 190, c: BLUE, r: 1, z: 15 },
      { t: '۶۰ ، ۶۰ ، ۳۰', i: 4, n: 'شصت و شصت و سی', x: 380, y: 445, c: GRN, r: 1, z: 22 }
    ]);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      var a1 = p(1, 'شکل اول', .8);
      p1.set(a1, P1, a1); d12.set(a1, [105, 380], [225, 380], -16); ht1.set(p(1, 'خط‌چین کشیده شده', .8), [180, 240], [180, 360]); d5.set(p(1, 'پنج است', .8), [180, 245], [180, 355], 18);
      chipAt(e1, 190, 425, p(1, 'می‌شود شصت', .8)); pcoT(t1, 90, 425, p(1, 'می‌شود شصت', .95));
      var a2 = p(2, 'شکل دوم', .8);
      p2.set(a2, P2, a2); h2.set(p(2, 'بریده‌اند', .8), P2h, p(2, 'بریده‌اند', .9));
      chipAt(e2, 465, 425, p(2, 'می‌شود شصت', .8)); pcoT(t2, 365, 425, p(2, 'می‌شود شصت', .95));
      var a3 = p(3, 'شکل سوم', .8);
      p3.set(a3, P3, a3); nb.set(p(3, 'بریده‌اند', .8), P3n, p(3, 'بریده‌اند', .9));
      chipAt(e3, 677, 425, p(3, 'می‌شود سی', .8)); pcoT(t3, 580, 425, p(3, 'می‌شود سی', .95));
      CA.draw(p); thk(x, shw, 620, 110);
      bAt(bs, 380, 445, t, x, 4, W(4, 'شصت و شصت و سی'));
    };
  };

  /* ───────── ص۱۸۳ تمرین ۵: ارتفاع مکعب مستطیل ───────── */
  A.box5 = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['حجم دو شکل برابر', 0, W(0, 'حجم دو شکل')]], gap: 300, cs: 19 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    /* مکعب ۴×۴×۴ */
    var cb = cubeE(L, 56, PAL.g);
    var dm = [dim(sv, L, '۴', GRN), dim(sv, L, '۴', GRN), dim(sv, L, '۴', GRN)];
    var e1 = eqc(L, L, '۴ × ۴ × ۴ = ۶۴', GRN, 20);
    /* جعبهٔ ۸×۴×؟: دستی با prj */
    var O = [560, 400], s = 24, pr = prj(O, s);
    var faces = [poly(L, PAL.p[0], 'rgba(177,151,252,.45)', 3.5), poly(L, PAL.p[1], 'rgba(229,219,255,.6)', 3.5), poly(L, PAL.p[2], 'rgba(151,117,250,.45)', 3.5)];
    var dm8 = dim(sv, L, '۸', INK), dm4 = dim(sv, L, '۴', INK), qm = eqc(L, L, '؟', RED, 26);
    var e2 = eqc(L, L, '۸ × ۴ = ۳۲', INK, 19), e3 = eqc(L, L, '۳۲ × ? = ۶۴', PUR, 20), e4 = eqc(L, L, '۳۲ × ۲ = ۶۴', GRN, 20);
    var tk = tick(L, .9);
    var CA = CS(sv, L, [
      { t: 'حجم = طول × عرض × ارتفاع', i: 1, n: 'طول ضرب در عرض ضرب در ارتفاع', x: 380, y: 105, c: GRN, r: 1, z: 16 },
      { t: 'حجم دوم هم ۶۴', i: 2, n: 'همین شصت‌وچهار', x: 380, y: 145, c: INK, r: 1 },
      { t: '۳۲ × ? = ۶۴', i: 2, n: 'ضرب در چند', x: 380, y: 185, c: PUR, r: 1, z: 18 },
      { t: 'ارتفاع = ۲', i: 3, n: 'می‌شود دو', x: 380, y: 225, c: GRN, r: 1, z: 20 }
    ]);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      var a0 = p(1, 'حجم یعنی', .7); op(cb.g, a0); at(cb.g, 215, 330);
      dm[0].set(a0, pr0(0, 0, 0), pr0(4, 0, 0), -20); dm[1].set(p(1, 'چهار در چهار', .8), pr0(4, 0, 0), pr0(4, 0, 4), 22); dm[2].set(p(1, 'چهار در چهار', .95), pr0(0, 0, 0), pr0(0, 0, 4), -22);
      chipAt(e1, 215, 445, p(1, 'می‌شود شصت‌وچهار', .8));
      function pr0(a, b, c) { var q = prj([140, 420], 14); return q(a, b, c); }
      /* جعبهٔ راست: طول ۸، عرض ۴، ارتفاع h از ۱ به ۲ */
      var a2 = p(2, 'حجم شکل دوم', .7);
      var h = lerp(1.1, 2, eio(p(3, 'می‌شود دو', .9)));
      var F = [pr(0, 0, 0), pr(8, 0, 0), pr(8, 0, h), pr(0, 0, h)], Tt = [pr(0, 4, h), pr(8, 4, h), pr(8, 4, 0), pr(0, 4, 0)], Rf = [pr(8, 0, 0), pr(8, 4, 0), pr(8, 4, h), pr(8, 0, h)];
      faces[0].set(a2, F, a2); faces[1].set(p(2, 'حجم شکل دوم', .8), Tt, p(2, 'حجم شکل دوم', .9)); faces[2].set(p(2, 'حجم شکل دوم', .95), Rf, p(2, 'حجم شکل دوم', 1));
      dm8.set(p(2, 'هشت ضرب در چهار', .8), pr(0, 0, 0), pr(8, 0, 0), -18); dm4.set(p(2, 'ضرب در ارتفاع', .8), pr(8, 0, 0), pr(8, 4, 0), 20);
      pcoT(qm, O[0] + s * 8 + 34, O[1] - s * h / 2, p(2, 'علامت سؤال', .8));
      chipAt(e2, 640, 120, p(3, 'هشت ضرب در چهار', .7)); chipAt(e3, 640, 160, p(2, 'ضرب در چند', .8)); chipAt(e4, 640, 200, p(3, 'می‌شود دو', .8));
      pcoT(tk, 560, 470, p(3, 'جواب درست است', .9));
      CA.draw(p); thk(x, shw, 620, 250);
      bAt(bs, 380, 225, t, x, 3, W(3, 'می‌شود دو'));
    };
  };

  /* ───────── ص۱۸۳ تمرین ۶: حجم شکل بریده‌شده ───────── */
  A.uShape = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['جعبه با برش مثلثی', 0, W(0, 'برش مثلثی')]], gap: 300, cs: 19 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    var O = [170, 430], s = 26, pr = prj(O, s);
    /* جعبهٔ کامل ۷×۵×۴ */
    var Fb = [poly(L, PAL.pk[0], 'rgba(250,162,193,.45)', 3.5), poly(L, PAL.pk[1], 'rgba(255,222,235,.6)', 3.5), poly(L, PAL.pk[2], 'rgba(246,101,149,.45)', 3.5)];
    var dmL = dim(sv, L, '۷', INK), dmW = dim(sv, L, '۵', INK), dmH = dim(sv, L, '۴', INK);
    var e0 = eqc(L, L, '۷ × ۵ × ۴ = ۱۴۰', PUR, 20);
    /* برش مثلثی: کف ۲، ارتفاع ۳، عمق کامل ۵ */
    var cut = poly(L, '#fff', '#f3f8ff', 0);
    var tri = poly(L, ORA, 'rgba(247,103,7,.5)', 3.5);
    var d2 = dim(sv, L, '۲', ORA), d3 = dim(sv, L, '۳', ORA), d5 = dim(sv, L, 'عمق ۵', ORA);
    var e1 = eqc(L, L, 'مساحت مثلث: ۲ × ۳ ÷ ۲ = ۳', ORA, 18), e2 = eqc(L, L, 'حجم برش: ۳ × ۵ = ۱۵', ORA, 19), e3 = eqc(L, L, '۱۴۰ − ۱۵ = ۱۲۵', GRN, 23);
    var tk = tick(L, .9);
    var CA = CS(sv, L, [
      { t: 'نقشه: کامل منهاست برش', i: 1, n: 'تکه را از کامل کم', x: 620, y: 120, c: INK, r: 1 },
      { t: 'جعبهٔ کامل: ۱۴۰', i: 2, n: 'صدوچهل', x: 620, y: 160, c: PUR, r: 1, z: 19 },
      { t: 'مساحت مثلث: ۳', i: 3, n: 'می‌شود سه', x: 620, y: 200, c: ORA, r: 1, z: 17 },
      { t: 'حجم برش: ۳ × ۵ = ۱۵', i: 4, n: 'می‌شود پانزده', x: 620, y: 240, c: ORA, r: 1, z: 17 },
      { t: '۱۴۰ − ۱۵ = ۱۲۵', i: 5, n: 'صدوبیست‌وپنج', x: 620, y: 280, c: GRN, r: 1, z: 22 }
    ]);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      var a0 = p(2, 'حجم کامل', .8);
      var F = [pr(0, 0, 0), pr(7, 0, 0), pr(7, 0, 4), pr(0, 0, 4)], Tt = [pr(0, 5, 4), pr(7, 5, 4), pr(7, 5, 0), pr(0, 5, 0)], Rf = [pr(7, 0, 0), pr(7, 5, 0), pr(7, 5, 4), pr(7, 0, 4)];
      var a0b = p(0, 'طول جعبه هفت', .8);
      Fb[0].set(a0b, F, a0b); Fb[1].set(a0b, Tt, a0b); Fb[2].set(a0b, Rf, a0b);
      dmL.set(p(0, 'طول جعبه هفت', .8), pr(0, 0, 0), pr(7, 0, 0), -18); dmW.set(p(0, 'عرضش پنج', .8), pr(7, 0, 0), pr(7, 5, 0), 20); dmH.set(p(0, 'ارتفاعش چهار', .8), pr(0, 0, 0), pr(0, 0, 4), -20);
      chipAt(e0, 620, 320, p(2, 'صدوچهل مکعب', .8));
      /* برش: مثلث روی صفحهٔ جلو + ماسک سفید */
      var a1 = p(1, 'نقشه این است', .7);
      var triF = [pr(0, 0, 0), pr(2, 0, 0), pr(2, 0, 3)];
      cut.set(p(0, 'قاعدهٔ مثلث دو', .9), [triF[0], triF[1], triF[2], pr(2, 5, 3), pr(0, 5, 0)], p(0, 'قاعدهٔ مثلث دو', 1));
      tri.set(p(0, 'قاعدهٔ مثلث دو', .8), triF, p(0, 'قاعدهٔ مثلث دو', .9));
      d2.set(p(0, 'قاعدهٔ مثلث دو', .9), pr(0, 0, 0), pr(2, 0, 0), -14);
      d3.set(p(0, 'ارتفاع مثلث سه', .9), pr(2, 0, 0), pr(2, 0, 3), 16);
      d5.set(p(3, 'عمق پنج', .8), pr(2, 0, 3), pr(2, 5, 3), -16);
      chipAt(e1, 620, 360, p(3, 'می‌شود سه', .85));
      chipAt(e2, 620, 395, p(4, 'می‌شود پانزده', .85));
      chipAt(e3, 620, 435, p(5, 'صدوبیست‌وپنج', .9));
      pcoT(tk, 620, 470, p(5, 'صدوبیست‌وپنج', .95));
      CA.draw(p); thk(x, shw, 620, 130);
      bAt(bs, 620, 280, t, x, 5, W(5, 'صدوبیست‌وپنج'));
    };
  };

  /* ───────── ص۱۸۴ معما ۱: ده تفاوت دو باغ ───────── */
  A.park = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['دو تصویر باغ بازی', 0, W(0, 'حداقل ده اختلاف')]], gap: 290, cs: 19 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    /* دو قاب */
    var f1 = poly(L, INK, 'none', 3), f2 = poly(L, INK, 'none', 3);
    var Q1 = [[95, 160], [355, 160], [355, 400], [95, 400]], Q2 = [[415, 160], [675, 160], [675, 400], [415, 400]];
    var t1 = pc(L, L, 'تصویر ۱', INK, '#fff', 15), t2 = pc(L, L, 'تصویر ۲', INK, '#fff', 15);
    /* بخش‌بندی با خط‌های نقطه‌چین */
    var dv = [sgm(L, '#868e96', 2.5, '6 6'), sgm(L, '#868e96', 2.5, '6 6'), sgm(L, '#868e96', 2.5, '6 6')];
    /* شکل‌های باغ (جفت): [تصویر۱، تصویر۲] با تفاوت‌های کوچک */
    function cyl(cx0, cy0, w, h, col, off) {
      var c = g(L), top = S(c, 'ellipse', { rx: w / 2, ry: 9, fill: col[1], stroke: col[3], 'stroke-width': 2 }), body = S(c, 'path', { fill: col[0], stroke: col[3], 'stroke-width': 2, d: 'M' + (-w / 2) + ' 0 L' + (-w / 2) + ' ' + h + ' A' + (w / 2) + ' 9 0 0 0 ' + (w / 2) + ' ' + h + ' L' + (w / 2) + ' 0 Z' });
      op(c, 0); return { g: c, set: function (a, x, y) { if (a <= 0) { op(c, 0); return; } op(c, a); at(c, x, y, 1, off || 0); } };
    }
    function triS(cx0, w, h, col, dir) {
      var c = g(L), e = S(c, 'path', { d: 'M' + (-w / 2) + ' 0 L' + (w / 2) + ' 0 L' + (dir < 0 ? -w * .18 : w * .18) + ' ' + (-h) + ' Z', fill: col[0], stroke: col[3], 'stroke-width': 2, 'stroke-linejoin': 'round' }); op(c, 0);
      return { g: c, set: function (a, x, y) { if (a <= 0) { op(c, 0); return; } op(c, a); at(c, x, y); } };
    }
    function ball(col) { var c = g(L), e = S(c, 'circle', { r: 17, fill: col[0], stroke: col[3], 'stroke-width': 2 }); op(c, 0); return { g: c, set: function (a, x, y) { if (a <= 0) { op(c, 0); return; } op(c, a); at(c, x, y); } }; }
    function stair(col) { var c = g(L), e = S(c, 'path', { d: 'M-30 22 L-30 -22 L-6 -22 L-6 2 L22 2 L22 22 Z', fill: col[0], stroke: col[3], 'stroke-width': 2, 'stroke-linejoin': 'round' }); op(c, 0); return { g: c, set: function (a, x, y, rot) { if (a <= 0) { op(c, 0); return; } op(c, a); at(c, x, y, 1, rot || 0); } }; }
    var OC = PAL.o, BC = PAL.b, GC = PAL.g, PC2 = PAL.pk;
    var shapes = [];
    /* استوانه نارنجی، شکل پله‌ای سبز، مکعب مستطیل صورتی، توپ زرد، خیمه آبی کوچک، هرم آبی بزرگ */
    shapes.push(cyl(0, 0, 46, 40, OC), cyl(0, 0, 46, 52, OC));            /* ۰: اندازهٔ استوانه */
    shapes.push(stair(GC), stair(GC));                                    /* ۱: پله‌ای چرخیده */
    shapes.push(cyl(0, 0, 0, 0, PC2), cyl(0, 0, 0, 0, PC2));              /* ۲ (جای مکعب مستطیل: با trapezoid) */
    shapes.push(ball(PAL.y), ball(PAL.y));                                /* ۳: توپ جابه‌جا */
    shapes.push(triS(0, 46, 44, BC, 1), triS(0, 46, 44, BC, 1));          /* ۴: خیمه */
    shapes.push(triS(0, 62, 58, BC, -1), triS(0, 62, 58, BC, -1));        /* ۵: هرم */
    var rings = [0, 1, 2, 3, 4, 5].map(function () { var e = S(g(L), 'circle', { r: 24, fill: 'none', stroke: RED, 'stroke-width': 4 }); op(e, 0); return e; });
    var nums = [1, 2, 3, 4, 5, 6].map(function (i) { return nl(L, String(i), RED, 17); });
    var cntE = nl(L, '۰', INK, 26), cntL = pc(L, L, 'تفاوت پیدا شده', INK, '#fff', 15);
    var CA = CS(sv, L, [
      { t: 'بخش‌بخش بگرد: آسمان، درخت‌ها، دروازه', i: 1, n: 'بخش‌های کوچک تقسیم می‌کنیم', x: 385, y: 105, c: INK, r: 1, z: 15 },
      { t: 'درخت‌ها و دروازه یکی‌یکی', i: 2, n: 'درخت‌های دو تصویر', x: 385, y: 440, c: GRN, r: 1, z: 15 },
      { t: 'اندازه، جهت و جای هر شکل', i: 4, n: 'سه چیز را می‌سنجم', x: 385, y: 475, c: ORA, r: 1, z: 15 },
      { t: 'شماره بزن و دوباره بخوان', i: 5, n: 'دوباره از اول بخوان', x: 385, y: 510, c: GRN, r: 1, z: 15 }
    ]);
    /* مختصات شکل‌ها در دو قاب */
    var PZ = [[165, 350, 0], [500, 350, 0], [240, 335, 15], [575, 335, 90], [300, 345, 0], [635, 345, 0], [135, 250, 0], [470, 260, 0], [200, 240, 0], [540, 250, 0], [310, 235, 0], [640, 245, 0]];
    var DIF = [[165, 350, 500, 362], [240, 335, 575, 335], [135, 250, 470, 262], [200, 240, 540, 245], [310, 235, 640, 258]];
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      var a0 = p(0, 'حداقل ده اختلاف', .8);
      f1.set(a0, Q1, 0); f2.set(a0, Q2, 0); chipAt(t1, 225, 130, a0); chipAt(t2, 545, 130, a0);
      var a1 = p(1, 'بخش‌های کوچک', .7);
      dv[0].set(a1, [225, 160], [225, 400]); dv[1].set(a1, [545, 160], [545, 400]); dv[2].set(a1, [95, 300], [355, 300]);
      /* شکل‌ها: با تفاوت‌ها */
      var aS = p(3, 'شکل‌های هندسیِ درون باغ', .8);
      for (var k = 0; k < 12; k += 2) { shapes[k].set(aS, PZ[k][0], PZ[k][1], PZ[k][2]); shapes[k + 1].set(aS, PZ[k + 1][0], PZ[k + 1][1], PZ[k + 1][2]); }
      /* حلقه‌های تفاوت */
      var aD = p(4, 'سه چیز را می‌سنجم', .8);
      DIF.forEach(function (q, i) { pcoT(rings[i], (q[0] + q[2]) / 2, (q[1] + q[3]) / 2, cl(aD * 6 - i) * aD); pcoT(nums[i], (q[0] + q[2]) / 2, (q[1] + q[3]) / 2, cl(aD * 6 - i) * aD - .1); });
      cnt(cntE, cl(aD * 2 + p(5, 'دوباره از اول بخوان', .8)), 0, 9);
      pcoT(cntE, 385, 510, aD > .3 ? 1 : 0); chipAt(cntL, 385, 530, aD > .3 ? 1 : 0);
      CA.draw(p); thk(x, shw, 385, 130);
      bAt(bs, 385, 475, t, x, 5, W(5, 'دوباره از اول بخوان'));
    };
  };

  /* ───────── ص۱۸۴ معما ۲ و فرهنگ خواندن ───────── */
  A.activity = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['جعبهٔ سوراخ‌دار', 0, W(0, 'جعبهٔ دربسته')]], gap: 300, cs: 19 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    /* جعبه با سوراخ */
    var bx = poly(L, '#b07d3a', 'rgba(176,125,58,.35)', 4), BXP = [[230, 200], [420, 200], [420, 400], [230, 400]];
    var hole = S(g(L), 'circle', { r: 34, fill: '#212529', stroke: '#868e96', 'stroke-width': 3 }); op(hole, 0);
    var arm = opl(L, INK, 5);
    /* شکل‌ها با تعداد وجه */
    function face(n, col, kind) {
      var c = g(L);
      if (kind === 'cube') { var q = fpts(26); S(c, 'path', { d: pathL(q.F, true), fill: col[0], stroke: col[3], 'stroke-width': 2 }); S(c, 'path', { d: pathL(q.T, true), fill: col[1], stroke: col[3], 'stroke-width': 2 }); S(c, 'path', { d: pathL(q.R, true), fill: col[2], stroke: col[3], 'stroke-width': 2 }); }
      else if (kind === 'cyl') { S(c, 'path', { fill: col[0], stroke: col[3], 'stroke-width': 2, d: 'M-16 0 L-16 34 A16 8 0 0 0 16 34 L16 0 Z' }); S(c, 'ellipse', { rx: 16, ry: 8, fill: col[1], stroke: col[3], 'stroke-width': 2 }); }
      else if (kind === 'pyr') { S(c, 'path', { d: 'M-24 20 L24 20 L4 -22 Z', fill: col[0], stroke: col[3], 'stroke-width': 2, 'stroke-linejoin': 'round' }); }
      else { S(c, 'circle', { r: 22, fill: col[0], stroke: col[3], 'stroke-width': 2 }); }
      op(c, 0); return c;
    }
    var shp = [face(0, PAL.g, 'cube'), face(0, PAL.o, 'cyl'), face(0, PAL.b, 'pyr'), face(0, PAL.y, 'ball')];
    var shpL = [pc(L, L, 'مکعب: ۶ صورت مربع', GRN, '#ebfbee', 15), pc(L, L, 'استوانه: ۲ دایره + خمیده', ORA, '#fff4e6', 15), pc(L, L, 'هرم: قاعده + نوک', BLUE, '#e7f5ff', 15), pc(L, L, 'گوی: کاملاً گرد', GOLD, '#fff9db', 15)];
    /* بنزین */
    var bz = nl(L, '۰', RED, 30), bzL = pc(L, L, 'لیتر بنزین در روز', INK, '#fff', 15);
    var cars = [], i; for (i = 0; i < 8; i++) { var c = g(L); S(c, 'rect', { x: -26, y: -12, width: 52, height: 24, rx: 6, fill: PAL.b[0], stroke: PAL.b[3], 'stroke-width': 2 }); S(c, 'circle', { cx: -14, cy: 14, r: 5, fill: INK }); S(c, 'circle', { cx: 14, cy: 14, r: 5, fill: INK }); op(c, 0); cars.push(c); }
    var pg = eqc(L, L, 'صف: ۷۰۰۰ کیلومتر ≈ ۸ برابر تهران–مشهد', PUR, 16);
    var eq = eqc(L, L, '۲٬۴۰۰٬۰۰۰ ÷ ۴۰٬۰۰۰ = ۶۰', GRN, 21), tk = tick(L, .9);
    var CA = CS(sv, L, [
      { t: 'لمس کن: صورت‌ها، لبه‌ها، گوشه‌ها', i: 2, n: 'لمس و شمردن', x: 620, y: 120, c: INK, r: 1, z: 15 },
      { t: 'شش صورت مربع ← مکعب', i: 3, n: 'مکعب است', x: 620, y: 160, c: GRN, r: 1 },
      { t: 'ویژگی‌ها ← اسم شکل', i: 4, n: 'اسم دقیق شکل', x: 620, y: 200, c: BLUE, r: 1 },
      { t: '۲۰ میلیون لیتر در روز', i: 5, n: 'بیست میلیون لیتر', x: 620, y: 240, c: RED, r: 1, z: 17 },
      { t: 'هر خودرو: ۶۰ لیتر', i: 6, n: 'می‌شود شصت', x: 620, y: 280, c: GRN, r: 1, z: 19 }
    ]);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      var a0 = p(0, 'جعبهٔ دربسته', .8);
      bx.set(a0, BXP, a0); pcoT(hole, 300, 245, p(0, 'سوراخ کنید', .9));
      arm.set(p(1, 'لمس کند', .8), [[430, 420], [380, 360], [310, 290], [295, 255]]);
      var a2 = p(2, 'لمس و شمردن', .8);
      var SPX = [500, 565, 630, 695];
      shp.forEach(function (c, i) { pcoT(c, SPX[i], 330, cl(a2 * 4 - i) * a2); at(c, SPX[i], 330); });
      shpL.forEach(function (e, i) { chipAt(e, SPX[i], 375, cl(a2 * 4 - i - .3) * a2); });
      /* بنزین */
      var a5 = p(5, 'بیست میلیون لیتر', .8);
      cnt(bz, cl(p(5, 'بیست میلیون لیتر', .9) + p(6, 'می‌شود شصت', .4) * .3), 0, 20000000, '');
      pcoT(bz, 620, 445, a5); chipAt(bzL, 620, 470, a5);
      cars.forEach(function (c, i) { pcoT(c, 480 + i * 40, 500, cl(a5 * 8 - i) * a5); });
      chipAt(pg, 350, 445, p(5, 'هفت هزار کیلومتر', .8));
      var a6 = p(6, 'می‌شود شصت', .85); chipAt(eq, 350, 490, a6); pcoT(tk, 230, 490, a6);
      CA.draw(p); thk(x, shw, 620, 130);
      bAt(bs, 620, 280, t, x, 6, W(6, 'می‌شود شصت'));
    };
  };

  /* ───────── ص۱۸۴: جمع‌بندی فصل ۶ ───────── */
  A.summary = function (sv, cx) {
    var W = Wm(cx), bd = K.board(sv);
    var hd = g(sv); K.rr(hd, -190, -40, 380, 80, 40, C.teal); T(hd, 0, 2, 'جمع‌بندی فصل ۶', { size: 32, fill: '#fff', w: 900 });
    var n1 = pc(sv, sv, '۱: مساحت لوزی = (قطر۱ × قطر۲) ÷ ۲ ؛ ذوزنقه = (جمع قاعده‌ها ÷ ۲) × ارتفاع', PUR, '#f3f0ff', 16);
    var n2 = pc(sv, sv, '۲: محیط دایره = قطر × ۳٫۱۴ ؛ شعاع n برابر ← محیط n برابر', BLUE, '#e7f5ff', 16);
    var n3 = pc(sv, sv, '۳: حجم = طول × عرض × ارتفاع ؛ شکل بریده: کامل − برش ؛ آب: پارچ‌شمار', GRN, '#ebfbee', 16);
    var go = pc(sv, sv, 'حالا خودت یک جدول بساز و یک شکل بریده‌شده حساب کن!', GOLD, '#fff9db', 18);
    var end = g(sv); K.rr(end, -170, -34, 340, 68, 34, '#fff'); T(end, 0, -2, 'خسته نباشی!', { size: 26, fill: C.teal, w: 900, raw: true }); T(end, 0, 24, 'آموزگارت، مهدی شریفیان', { size: 16, fill: INK, w: 900, raw: true });
    return function (t, P, x) {
      var p = PPf(P, W); bd.set(x.clk);
      var oB = 1 - p(5, 0, .6);
      pop(hd, 380, 240, p(0, .05, .7) * (1 - p(1, 0, .5)));
      chipAt(n1, 380, 250, p(1, 'مساحت لوزی', .6) * oB);
      chipAt(n2, 380, 300, p(2, 'محیط دایره', .6) * oB);
      chipAt(n3, 380, 350, p(3, 'حجم مکعب مستطیل', .6) * oB);
      chipAt(go, 380, 400, p(4, 'یک جدول', .6) * oB);
      pop(end, 380, 265, p(5, 'خسته نباشی', .8));
    };
  };

  TB.solve(A, {});
  return A;
});
