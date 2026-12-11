/*!
 * math-film/ganjayesh/anim.js — پویانمایی صحنه‌های فیلم «گنجایش» (صفحه‌های ۱۷۷ تا ۱۸۱ ریاضی پنجم)
 * ابزارها: ../anim-kit.js → K.tools()
 * قاعده: هیچ چیز یکهو نه. آب واقعاً از پارچ می‌ریزد، لیوان لبه‌لبه سرریز می‌شود، قوری خم می‌شود و لیوان‌ها یکی‌یکی پر می‌شوند؛
 * سطح آب در استوانهٔ مدرج با سنگ بالا می‌آید، جدول تبدیل سلول به سلول پر می‌شود، و عددها با شمارش جا می‌افتند.
 */
MATHFILM.anims(function (K) {
  'use strict';
  var C = K.C, g = K.g, S = K.S, T = K.T, at = K.at, op = K.op, pop = K.pop, cl = K.cl, eio = K.eio, eo = K.eo, lerp = K.lerp, seg = K.seg;
  var A = {};
  var TB = K.tools(), Wf = TB.Wf, setT = TB.setT, fillc = TB.fillc, ch = TB.ch, lab = TB.lab, bAt = TB.bAt, qs = TB.qs;
  var GOLD = '#ffd43b', BLUE = '#1c7ed6', ORA = '#f76707', GRN = '#2b8a3e', PNK = '#e64980', PUR = '#7048e8', RED = '#e03131', INK = '#343a40', TEAL = '#0ca678', SKY = '#1098ad';
  var WATER = 'rgba(77,171,247,.78)', WATER2 = 'rgba(116,192,252,.85)', TEA = 'rgba(230,119,0,.8)', SALT = 'rgba(233,236,239,.9)';
  var RAD = Math.PI / 180;

  /* ───── هندسهٔ مشترک ───── */
  function pol(c, r, a) { return [c[0] + r * Math.cos(a * RAD), c[1] - r * Math.sin(a * RAD)]; }
  function dirA(p, q) { return Math.atan2(p[1] - q[1], q[0] - p[0]) / RAD; }
  function svgA(p, q) { return Math.atan2(q[1] - p[1], q[0] - p[0]) / RAD; }
  function nrm(a) { a %= 360; return a < 0 ? a + 360 : a; }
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
  function walkP(pts, u) { var q = cutP(pts, u); return q[q.length - 1]; }
  function along(pts, u) { var n = pts.length - 1, k = Math.min(n - 1, Math.floor(cl(u) * n)), f = cl(u) * n - k; return l2(pts[k], pts[k + 1], f); }
  function morph(A1, B1, u) { var e = eio(u); return A1.map(function (q, k) { return l2(q, B1[k], e); }); }
  function glow(u) { return u > 0 && u < 1 ? Math.sin(u * Math.PI) : 0; }
  function Wm(cx) { var W = Wf(cx), m = {}; return function (i, n, off) { var k = i + '|' + n + '|' + (off || 0); if (!(k in m)) m[k] = W(i, n, off); return m[k]; }; }
  function PPf(P, W) { return function (i, n, d, off, dl) { return P(i, typeof n === 'string' ? W(i, n, off) : (n || 0), d, dl); }; }
  function out(p, o) { return o == null ? 0 : typeof o === 'number' ? p(o, 0, .5) : p(o[0], o[1], .5, o[2] || 0); }
  function put(e, x, y, a) { if (a <= 0) { op(e, 0); return; } at(e, x, y, .6 + .4 * eo(cl(a))); op(e, cl(a * 2)); }
  function cnt(e, u, a, b, suf) { var v = Math.round(lerp(a, b, cl(u))); setT(e, String(v) + (suf || '')); }
  function ln(p, col, w, dash) { var e = S(p, 'line', { stroke: col || INK, 'stroke-width': w || 4, 'stroke-linecap': 'round', 'stroke-dasharray': dash || null }); op(e, 0); return e; }
  function lnSet(e, a, x1, y1, x2, y2) { if (a <= 0) { op(e, 0); return; } op(e, 1); var u = eio(a); e.setAttribute('x1', x1); e.setAttribute('y1', y1); e.setAttribute('x2', lerp(x1, x2, u).toFixed(1)); e.setAttribute('y2', lerp(y1, y2, u).toFixed(1)); }
  function sgm(p, col, w, dash) { var e = ln(p, col, w, dash); return { g: e, set: function (a, P1, P2, fd) { if (!P1 || a <= 0 || fd === 0) { op(e, 0); return; } op(e, fd == null ? 1 : fd); lnSet(e, a, P1[0], P1[1], P2[0], P2[1]); } }; }
  /* پیکان: خط با نوک مثلثی */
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
  /* خط اندازه با دو سرِ کوتاه و برچسب */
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

  /* ───── جعبه‌های حجمی (هم‌شکل حجم) ───── */
  var DX = .5, DY = .36;
  function prj(O, s) { return function (x, y, z) { return [O[0] + s * (x + DX * y), O[1] - s * (z + DY * y)]; }; }
  var PAL = { y: ['#ffe066', '#fff3bf', '#fcc419', '#b07d00'], g: ['#69db7c', '#b2f2bb', '#40c057', '#2b8a3e'], lg: ['#c0eb75', '#e9fac8', '#94d82d', '#5c940d'],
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
  function boxE(p, pal, w) {
    var c = g(p), o = { stroke: pal[3], 'stroke-width': w || 2.5, 'stroke-linejoin': 'round' };
    var F = S(c, 'path', Object.assign({ fill: pal[0] }, o)), Tp = S(c, 'path', Object.assign({ fill: pal[1] }, o)), R = S(c, 'path', Object.assign({ fill: pal[2] }, o));
    var gr = S(c, 'path', { fill: 'none', stroke: pal[3], 'stroke-width': 1.2, opacity: .6 }); op(c, 0);
    return { g: c, set: function (a, pr, x0, y0, z0, l, d, h, gA, fd) {
      if (a <= 0 || fd === 0) { op(c, 0); return; } op(c, cl(a * 2) * (fd == null ? 1 : fd));
      var P0 = function (x, y, z) { return pr(x0 + x, y0 + y, z0 + z); };
      F.setAttribute('d', pathL([P0(0, 0, 0), P0(l, 0, 0), P0(l, 0, h), P0(0, 0, h)], true));
      Tp.setAttribute('d', pathL([P0(0, 0, h), P0(l, 0, h), P0(l, d, h), P0(0, d, h)], true));
      R.setAttribute('d', pathL([P0(l, 0, 0), P0(l, d, 0), P0(l, d, h), P0(l, 0, h)], true));
      var D = '';
      if (gA > 0) {
        var i; for (i = 1; i < l; i++) D += 'M' + f2(P0(i, 0, 0)) + ' L' + f2(P0(i, 0, h)) + ' L' + f2(P0(i, d, h)) + ' ';
        for (i = 1; i < h; i++) D += 'M' + f2(P0(0, 0, i)) + ' L' + f2(P0(l, 0, i)) + ' L' + f2(P0(l, d, i)) + ' ';
        for (i = 1; i < d; i++) D += 'M' + f2(P0(0, i, h)) + ' L' + f2(P0(l, i, h)) + ' L' + f2(P0(l, i, 0)) + ' ';
      }
      gr.setAttribute('d', D || 'M0 0'); op(gr, cl(gA || 0) * .6);
    } };
  }
  function fillCells(l, d, h, pal) { var o = []; for (var z = 0; z < h; z++) for (var y = d - 1; y >= 0; y--) for (var x = 0; x < l; x++) o.push([x, y, z, pal]); return o; }

  /* ───── ظرف‌ها و آب ───── */
  /* لیوان/استکان چهارگوش باریک‌شونده: u سطح آب ۰..۱؛ tilt خم شدن به چپ هنگام ریختن */
  function glassE(p, w, h, o) {
    o = o || {}; var c = g(p), b = g(c);
    var bw = w * (o.bottom || .74);
    var water = S(b, 'path', { fill: o.col || WATER, stroke: 'none' }), surf = S(b, 'line', { stroke: 'rgba(255,255,255,.9)', 'stroke-width': 2.5, 'stroke-linecap': 'round' });
    var glass = S(b, 'path', { fill: 'rgba(255,255,255,.42)', stroke: '#5f8ea8', 'stroke-width': 2.5, 'stroke-linejoin': 'round' });
    var sh = S(b, 'line', { stroke: 'rgba(255,255,255,.8)', 'stroke-width': 3, 'stroke-linecap': 'round' });
    if (o.mark) { var mk = S(b, 'line', { stroke: RED, 'stroke-width': 2, 'stroke-dasharray': '4 3' }); }
    op(c, 0);
    function geo(u, tilt) {
      u = cl(u || 0);
      var top = [[-w / 2, -h], [w / 2, -h], [bw / 2, 0], [-bw / 2, 0]];
      var yw = -h * u, hw = lerp(bw, w, u) / 2;
      water.setAttribute('d', 'M' + f2([-hw, yw]) + ' L' + f2([hw, yw]) + ' L' + f2([bw / 2, 0]) + ' L' + f2([-bw / 2, 0]) + ' Z');
      surf.setAttribute('x1', -hw); surf.setAttribute('x2', hw); surf.setAttribute('y1', yw); surf.setAttribute('y2', yw); op(surf, u > .02 ? 1 : 0);
      glass.setAttribute('d', 'M' + f2(top[0]) + ' L' + f2(top[1]) + ' L' + f2(top[2]) + ' L' + f2(top[3]) + ' Z');
      sh.setAttribute('x1', -w / 2 + 6); sh.setAttribute('x2', -w / 2 + 6); sh.setAttribute('y1', -h + 9); sh.setAttribute('y2', -10);
      if (mk) { var ym = -h * o.mark; mk.setAttribute('x1', -lerp(bw, w, o.mark) / 2 + 2); mk.setAttribute('x2', lerp(bw, w, o.mark) / 2 - 2); mk.setAttribute('y1', ym); mk.setAttribute('y2', ym); op(mk, u >= o.mark ? 0 : 1); }
      at(b, 0, 0, 1, tilt || 0);
    }
    geo(0);
    return { g: c, set: function (a, u, tilt, fd) { if (a <= 0 || fd === 0) { op(c, 0); return; } op(c, cl(a * 2) * (fd == null ? 1 : fd)); geo(u, tilt); } };
  }
  /* پارچ: بدنه + دسته + لبهٔ ریختن؛ pour حول نوک (pivot در مختصات صحنه) خم می‌شود؛ u سطح آب */
  function pitcherE(p, w, h, o) {
    o = o || {}; var c = g(p), b = g(c), PIV = null;
    var body = S(b, 'path', { fill: o.col || 'rgba(255,224,178,.92)', stroke: '#c0873f', 'stroke-width': 2.5, 'stroke-linejoin': 'round' });
    var water = S(b, 'path', { fill: WATER, stroke: 'none' });
    var hand = S(b, 'path', { fill: 'none', stroke: '#c0873f', 'stroke-width': 6, 'stroke-linecap': 'round' });
    var lip = S(b, 'path', { fill: o.col || 'rgba(255,224,178,.92)', stroke: '#c0873f', 'stroke-width': 2.5, 'stroke-linejoin': 'round' });
    op(c, 0);
    var SPOUT = [w * .52, -h * .96];
    function geo(u) {
      var yw = -h * (0.12 + .84 * cl(u || 0)), k = (yw + h) / h;
      body.setAttribute('d', 'M' + f2([-w / 2, -h + 6]) + ' C' + f2([-w / 2 - 3, -h * .4]) + ' ' + f2([-w * .46, -h * .18]) + ' ' + f2([-w * .42, 0]) + ' L' + f2([w * .42, 0]) + ' C' + f2([w * .46, -h * .18]) + ' ' + f2([w / 2 + 3, -h * .4]) + ' ' + f2([w / 2, -h + 6]) + ' Z');
      var hwL = lerp(w * .40, w / 2 - 2, k), hwR = hwL * .94;
      water.setAttribute('d', 'M' + f2([-hwL, yw]) + ' L' + f2([hwR, yw]) + ' L' + f2([w * .42, 0]) + ' L' + f2([-w * .42, 0]) + ' Z');
      hand.setAttribute('d', 'M' + f2([-w / 2 - 2, -h * .78]) + ' C' + f2([-w / 2 - 26, -h * .62]) + ' ' + f2([-w / 2 - 26, -h * .3]) + ' ' + f2([-w / 2 + 2, -h * .22]));
      lip.setAttribute('d', 'M' + f2([w * .44, -h + 2]) + ' L' + f2([w * .62, -h * 1.02]) + ' L' + f2([w / 2, -h + 14]) + ' Z');
    }
    geo(1);
    return { g: c,
      set: function (a, u, pour, fd, pivot) {
        if (a <= 0 || fd === 0) { op(c, 0); return; } op(c, cl(a * 2) * (fd == null ? 1 : fd));
        geo(u); PIV = pivot || null;
        if (pivot) { var e = eio(cl(pour || 0)); b.setAttribute('transform', 'translate(' + pivot[0].toFixed(1) + ' ' + pivot[1].toFixed(1) + ') rotate(' + (-e * 34).toFixed(1) + ') translate(' + (-pivot[0]).toFixed(1) + ' ' + (-pivot[1]).toFixed(1) + ')'); }
        else b.removeAttribute('transform');
      },
      spoutAt: function (pour, x, y) {
        if (!PIV) return [x + SPOUT[0], y + SPOUT[1]];
        var e = eio(cl(pour || 0)), an = -e * 34 * RAD, sn = Math.sin(an), cs = Math.cos(an);
        return [x + SPOUT[0] * cs - SPOUT[1] * sn, y + SPOUT[0] * sn + SPOUT[1] * cs];
      } };
  }
  /* جریان آب: چهارضلعی باریک‌شونده که از (x0,y0) تا (x1,y1) کشیده می‌شود؛ جلوی آن با e باز می‌شود */
  function jet(p, col) {
    var e = S(p, 'path', { fill: col || WATER2, stroke: 'none' }); op(e, 0);
    return { g: e, set: function (a, x0, y0, x1, y1, wd, fd) {
      if (a <= 0 || fd === 0) { op(e, 0); return; } op(e, cl(a * 3) * (fd == null ? 1 : fd));
      var ux = x1 - x0, uy = y1 - y0, Ln = Math.hypot(ux, uy) || 1; ux /= Ln; uy /= Ln;
      var L2 = Ln * eio(cl(a)), ex = x0 + ux * L2, ey = y0 + uy * L2, w0 = (wd || 5) * .55, w1 = (wd || 5);
      e.setAttribute('d', 'M' + f2([x0 - uy * w0, y0 + ux * w0]) + ' L' + f2([x0 + uy * w0, y0 - ux * w0]) + ' L' + f2([ex + uy * w1, ey - ux * w1]) + ' L' + f2([ex - uy * w1, ey + ux * w1]) + ' Z');
    } };
  }
  /* چلپ‌چلوپ: قطره‌های کوچک که با t می‌پرند؛ set(a, x, y, t) */
  function splash(p, col) {
    var c = g(p), ds = [];
    for (var i = 0; i < 5; i++) ds.push(S(c, 'ellipse', { rx: 2.6 + (i % 2) * 1.4, ry: 1.7, fill: col || WATER2 }));
    op(c, 0);
    return { g: c, set: function (a, x, y, t) {
      if (a <= 0) { op(c, 0); return; } op(c, cl(a * 2));
      ds.forEach(function (d, i) {
        var ph = (t * 3.2 + i * 1.7) % 1;
        at(d, x + Math.sin(i * 2.4 + Math.floor(t * 3.2 + i * 1.7)) * (7 + i * 2.4), y - Math.sin(ph * Math.PI) * (9 + i * 2.6), 1);
        op(d, (1 - ph) * .9);
      });
    } };
  }
  /* قوری: بدنهٔ بیضی + لوله + دسته + در؛ pour حول نوک لوله (pivot صحنه) خم می‌شود */
  function teapotE(p, w, h, o) {
    o = o || {}; var c = g(p), b = g(c), pivot = null;
    var body = S(b, 'ellipse', { fill: o.col || 'rgba(244,232,255,.9)', stroke: '#7048e8', 'stroke-width': 2.5 });
    var foot = S(b, 'ellipse', { fill: o.col || 'rgba(244,232,255,.9)', stroke: '#7048e8', 'stroke-width': 2 });
    var spout = S(b, 'path', { fill: o.col || 'rgba(244,232,255,.9)', stroke: '#7048e8', 'stroke-width': 2.5, 'stroke-linejoin': 'round' });
    var hand = S(b, 'path', { fill: 'none', stroke: '#7048e8', 'stroke-width': 6, 'stroke-linecap': 'round' });
    var lid = S(b, 'ellipse', { fill: '#e5dbff', stroke: '#7048e8', 'stroke-width': 2 }), knob = S(b, 'circle', { fill: '#7048e8' });
    var shine = S(b, 'path', { fill: 'none', stroke: 'rgba(255,255,255,.85)', 'stroke-width': 4, 'stroke-linecap': 'round' });
    op(c, 0);
    var SPOUT = [w * .58, -h * .73];
    return { g: c,
      set: function (a, pour, fd, pivot) {
        if (a <= 0 || fd === 0) { op(c, 0); return; } op(c, cl(a * 2) * (fd == null ? 1 : fd));
        body.setAttribute('cx', 0); body.setAttribute('cy', -h * .42); body.setAttribute('rx', w * .42); body.setAttribute('ry', h * .34);
        foot.setAttribute('cx', 0); foot.setAttribute('cy', -h * .035); foot.setAttribute('rx', w * .3); foot.setAttribute('ry', h * .05);
        spout.setAttribute('d', 'M' + f2([w * .3, -h * .5]) + ' C' + f2([w * .52, -h * .58]) + ' ' + f2([w * .58, -h * .68]) + ' ' + f2([w * .58, -h * .72]) + ' L' + f2([w * .52, -h * .74]) + ' C' + f2([w * .47, -h * .62]) + ' ' + f2([w * .4, -h * .52]) + ' ' + f2([w * .3, -h * .44]) + ' Z');
        hand.setAttribute('d', 'M' + f2([-w * .38, -h * .6]) + ' C' + f2([-w * .62, -h * .58]) + ' ' + f2([-w * .62, -h * .22]) + ' ' + f2([-w * .36, -h * .2]));
        lid.setAttribute('cx', 0); lid.setAttribute('cy', -h * .76); lid.setAttribute('rx', w * .2); lid.setAttribute('ry', h * .06);
        knob.setAttribute('cx', 0); knob.setAttribute('cy', -h * .84); knob.setAttribute('r', w * .05);
        shine.setAttribute('d', 'M' + f2([-w * .26, -h * .52]) + ' Q' + f2([-w * .3, -h * .38]) + ' ' + f2([-w * .22, -h * .26]));
        pivot = pivot || null;
        if (pivot) { var e = eio(cl(pour || 0)); b.setAttribute('transform', 'translate(' + pivot[0].toFixed(1) + ' ' + pivot[1].toFixed(1) + ') rotate(' + (-e * 30).toFixed(1) + ') translate(' + (-pivot[0]).toFixed(1) + ' ' + (-pivot[1]).toFixed(1) + ')'); }
        else b.removeAttribute('transform');
      },
      spoutAt: function (pour, x, y) {
        if (!pivot) return [x + SPOUT[0], y + SPOUT[1]];
        var e = eio(cl(pour || 0)), an = -e * 30 * RAD, sn = Math.sin(an), cs = Math.cos(an);
        return [x + SPOUT[0] * cs - SPOUT[1] * sn, y + SPOUT[0] * sn + SPOUT[1] * cs];
      } };
  }
  /* کاسه: نیم‌بیضی؛ سطح آب u */
  function bowlE(p, w, h, o) {
    o = o || {}; var c = g(p), b = g(c);
    var water = S(b, 'path', { fill: o.col || WATER, stroke: 'none' });
    var bowl = S(b, 'path', { fill: o.col2 || 'rgba(255,224,178,.9)', stroke: '#c0873f', 'stroke-width': 2.5 });
    var rim = S(b, 'ellipse', { fill: 'none', stroke: '#c0873f', 'stroke-width': 2.5 });
    op(c, 0);
    return { g: c, set: function (a, u, fd) {
      if (a <= 0 || fd === 0) { op(c, 0); return; } op(c, cl(a * 2) * (fd == null ? 1 : fd));
      var rw = w * .52, rh = h * .16;
      bowl.setAttribute('d', 'M' + f2([-rw, -rh]) + ' C' + f2([-rw * .82, rh * 2.6]) + ' ' + f2([rw * .82, rh * 2.6]) + ' ' + f2([rw, -rh]) + ' Z');
      rim.setAttribute('cx', 0); rim.setAttribute('cy', -rh); rim.setAttribute('rx', rw); rim.setAttribute('ry', rh);
      u = cl(u || 0); var yw = lerp(rh * 1.35, -rh * .6, u), hw = rw * lerp(.62, .9, u);
      water.setAttribute('d', 'M' + f2([-hw, yw]) + ' L' + f2([hw, yw]) + ' C' + f2([hw * .5, rh * 1.7]) + ' ' + f2([-hw * .5, rh * 1.7]) + ' ' + f2([-hw, yw]) + ' Z');
      water.setAttribute('opacity', u > .02 ? 1 : 0);
    } };
  }
  /* قابلمه: بدنهٔ گرد + دسته‌ها + در + بخار */
  function potE(p, w, h, o) {
    o = o || {}; var c = g(p), b = g(c);
    var body = S(b, 'path', { fill: o.col || '#adb5bd', stroke: '#495057', 'stroke-width': 2.5, 'stroke-linejoin': 'round' });
    var rim = S(b, 'rect', { fill: '#868e96', stroke: '#495057', 'stroke-width': 2, rx: 4 });
    var h1 = S(b, 'line', { stroke: '#495057', 'stroke-width': 5, 'stroke-linecap': 'round' }), h2 = S(b, 'line', { stroke: '#495057', 'stroke-width': 5, 'stroke-linecap': 'round' });
    var soup = S(b, 'ellipse', { fill: '#ffd8a8', stroke: '#e8590c', 'stroke-width': 2 });
    var st1 = S(b, 'path', { fill: 'none', stroke: 'rgba(173,181,189,.75)', 'stroke-width': 4, 'stroke-linecap': 'round' });
    var st2 = S(b, 'path', { fill: 'none', stroke: 'rgba(173,181,189,.6)', 'stroke-width': 4, 'stroke-linecap': 'round' });
    op(c, 0);
    return { g: c, set: function (a, clk, fd) {
      if (a <= 0 || fd === 0) { op(c, 0); return; } op(c, cl(a * 2) * (fd == null ? 1 : fd));
      body.setAttribute('d', 'M' + f2([-w / 2, -h * .22]) + ' C' + f2([-w / 2 - 4, -h * .05]) + ' ' + f2([-w * .42, h * .1]) + ' ' + f2([-w * .4, h * .12]) + ' L' + f2([w * .4, h * .12]) + ' C' + f2([w * .42, h * .1]) + ' ' + f2([w / 2 + 4, -h * .05]) + ' ' + f2([w / 2, -h * .22]) + ' Z');
      rim.setAttribute('x', -w / 2); rim.setAttribute('y', -h * .3); rim.setAttribute('width', w); rim.setAttribute('height', h * .1);
      h1.setAttribute('x1', -w / 2 - 3); h1.setAttribute('y1', -h * .25); h1.setAttribute('x2', -w / 2 - 14); h1.setAttribute('y2', -h * .25);
      h2.setAttribute('x1', w / 2 + 3); h2.setAttribute('y1', -h * .25); h2.setAttribute('x2', w / 2 + 14); h2.setAttribute('y2', -h * .25);
      soup.setAttribute('cx', 0); soup.setAttribute('cy', -h * .25); soup.setAttribute('rx', w * .44); soup.setAttribute('ry', h * .045);
      var s1 = Math.sin((clk || 0) * 1.7), s2 = Math.sin((clk || 0) * 1.3 + 1);
      st1.setAttribute('d', 'M-10 ' + f1(-h * .34) + ' q6 -14 ' + f1(-4 + s1 * 4) + ' -26 q7 -12 ' + f1(2 + s1 * 3) + ' -22');
      st2.setAttribute('d', 'M12 ' + f1(-h * .34) + ' q-7 -14 ' + f1(4 + s2 * 4) + ' -26 q-6 -12 ' + f1(-2 + s2 * 3) + ' -22');
    } };
  }
  /* استوانهٔ مدرج: بدنه + تیک‌ها + عدد تیک‌ها + سطح آب u (۰..۱ تا بالای بدنه) */
  function cylE(p, w, h, nT, labels, o) {
    o = o || {}; var c = g(p), b = g(c);
    var water = S(b, 'path', { fill: WATER, stroke: 'none' });
    var body = S(b, 'path', { fill: 'rgba(255,255,255,.5)', stroke: '#1971c2', 'stroke-width': 2.5, 'stroke-linejoin': 'round' });
    var base = S(b, 'ellipse', { fill: 'rgba(255,255,255,.6)', stroke: '#1971c2', 'stroke-width': 2 });
    var ticks = [], tls = [];
    for (var i = 0; i < nT; i++) {
      ticks.push(S(b, 'line', { stroke: PUR, 'stroke-width': 2.4, 'stroke-linecap': 'round' }));
      if (labels && labels[i] != null) tls.push(nl(b, String(labels[i]), PUR, o.fs || 15));
    }
    op(c, 0);
    var top = -h, bot = 0, inset = 2;
    function yT(i) { return top + (bot - top - inset) * (i + 1) / (nT + 1); }
    return { g: c, yT: yT, set: function (a, u, fd) {
      if (a <= 0 || fd === 0) { op(c, 0); return; } op(c, cl(a * 2) * (fd == null ? 1 : fd));
      body.setAttribute('d', 'M' + f2([-w / 2, top]) + ' L' + f2([w / 2, top]) + ' L' + f2([w / 2, bot - 6]) + ' Q' + f2([w / 2, bot]) + ' ' + f2([w / 2 - 6, bot]) + ' L' + f2([-w / 2 + 6, bot]) + ' Q' + f2([-w / 2, bot]) + ' ' + f2([-w / 2, bot - 6]) + ' Z');
      base.setAttribute('cx', 0); base.setAttribute('cy', bot); base.setAttribute('rx', w * .62); base.setAttribute('ry', 5);
      u = cl(u || 0); var yw = lerp(bot - inset, top + inset, u);
      water.setAttribute('d', 'M' + f2([-w / 2 + 3, yw]) + ' L' + f2([w / 2 - 3, yw]) + ' L' + f2([w / 2 - 3, bot - 6]) + ' Q' + f2([w / 2 - 3, bot - 2]) + ' ' + f2([w / 2 - 7, bot - 2]) + ' L' + f2([-w / 2 + 7, bot - 2]) + ' Q' + f2([-w / 2 + 3, bot - 2]) + ' ' + f2([-w / 2 + 3, bot - 6]) + ' Z');
      water.setAttribute('opacity', u > .01 ? 1 : 0);
      for (var i = 0; i < nT; i++) { var y = yT(i), xx = w / 2 - 4; ticks[i].setAttribute('x1', -xx); ticks[i].setAttribute('x2', xx); ticks[i].setAttribute('y1', y); ticks[i].setAttribute('y2', y); if (tls[i]) put(tls[i], xx + 17, y, 1); }
    } };
  }
  /* پاکت شیر: بدنه + بام + درِ رنگی؛ برچسب لیتر یا میلی‌لیتر */
  function cartonE(p, w, h, o) {
    o = o || {}; var c = g(p), b = g(c);
    var body = S(b, 'rect', { fill: o.col || '#d0ebff', stroke: '#1864ab', 'stroke-width': 2.5, rx: 3 });
    var roof = S(b, 'path', { fill: o.col || '#d0ebff', stroke: '#1864ab', 'stroke-width': 2.5, 'stroke-linejoin': 'round' });
    var band = S(b, 'rect', { fill: 'rgba(255,255,255,.85)', stroke: 'none', rx: 3 });
    var cap = S(b, 'circle', { fill: '#339af0', stroke: '#1864ab', 'stroke-width': 2 });
    var lbl = o.lbl ? nl(b, o.lbl, '#1864ab', o.fs || 16) : null;
    var cow = S(b, 'ellipse', { fill: '#fff', stroke: '#495057', 'stroke-width': 1.5 });
    S(cow, 'circle', { cx: -4, cy: -1, r: 1.6, fill: '#495057' }); S(cow, 'circle', { cx: 4, cy: -1, r: 1.6, fill: '#495057' });
    S(cow, 'ellipse', { cx: 0, cy: 3, rx: 3, ry: 1.6, fill: '#fa5252', opacity: .8 });
    op(c, 0);
    return { g: c, set: function (a, fd) {
      if (a <= 0 || fd === 0) { op(c, 0); return; } op(c, cl(a * 2) * (fd == null ? 1 : fd));
      body.setAttribute('x', -w / 2); body.setAttribute('y', -h * .18); body.setAttribute('width', w); body.setAttribute('height', h * .82);
      roof.setAttribute('d', 'M' + f2([-w / 2, -h * .18]) + ' L' + f2([-w * .3, -h * .52]) + ' L' + f2([w * .3, -h * .52]) + ' L' + f2([w / 2, -h * .18]) + ' Z');
      band.setAttribute('x', -w / 2 + 3); band.setAttribute('y', -h * .1); band.setAttribute('width', w - 6); band.setAttribute('height', h * .3);
      cap.setAttribute('cx', 0); cap.setAttribute('cy', -h * .52); cap.setAttribute('r', w * .1);
      if (lbl) put(lbl, 0, -h * .3, a > .5 ? 1 : 0);
      cow.setAttribute('cx', 0); cow.setAttribute('cy', h * .38); cow.setAttribute('rx', w * .22); cow.setAttribute('ry', w * .16);
    } };
  }
  /* ماهی: بدنه + دم + چشم؛ شنا با wobble */
  function fishE(p, col, s) {
    s = s || 1; var c = g(p);
    S(c, 'path', { d: 'M7 0 L17 -6 L17 6 Z', fill: col, stroke: 'none' });
    S(c, 'ellipse', { rx: 9, ry: 5, fill: col, stroke: 'none' });
    S(c, 'circle', { cx: -4.5, cy: -1, r: 1.3, fill: '#fff' }); S(c, 'circle', { cx: -4.8, cy: -1, r: .7, fill: '#212529' });
    op(c, 0);
    return { g: c, set: function (a, x, y, t, fd, flip) {
      if (a <= 0 || fd === 0) { op(c, 0); return; } op(c, cl(a * 2) * (fd == null ? 1 : fd));
      at(c, x, y + Math.sin((t || 0) * 3 + x * .1) * 2.5, s * (flip ? -1 : 1), Math.sin((t || 0) * 2.2 + x * .05) * 8);
    } };
  }
  /* آکواریوم: جعبهٔ شیشه‌ای + آب + جلبک + ماهی‌ها؛ set(a, u سطح آب, fishA تعداد ۰..n) */
  function aquaE(sv, p, w, h, n, col) {
    var c = g(p), b = g(c);
    var glass = S(b, 'path', { fill: 'rgba(255,255,255,.35)', stroke: '#1864ab', 'stroke-width': 3, 'stroke-linejoin': 'round' });
    var water = S(b, 'path', { fill: col || WATER, stroke: 'none' });
    var sand = S(b, 'path', { fill: '#ffe8cc', stroke: 'none' });
    var weed = S(b, 'path', { fill: 'none', stroke: '#2b8a3e', 'stroke-width': 3.5, 'stroke-linecap': 'round' });
    var fish = []; for (var i = 0; i < n; i++) fish.push(fishE(b, ['#fa5252', '#f59f00', '#7048e8', '#20c997', '#e64980'][i % 5], .8 + (i % 3) * .12));
    op(c, 0);
    return { g: c, fish: fish, set: function (a, u, nF, t, fd) {
      if (a <= 0 || fd === 0) { op(c, 0); return; } op(c, cl(a * 2) * (fd == null ? 1 : fd));
      var yw = lerp(-h * .1, -h * .88, cl(u || 0));
      glass.setAttribute('d', 'M' + f2([-w / 2, -h]) + ' L' + f2([w / 2, -h]) + ' L' + f2([w / 2, 0]) + ' L' + f2([-w / 2, 0]) + ' Z');
      water.setAttribute('d', 'M' + f2([-w / 2 + 3, yw]) + ' L' + f2([w / 2 - 3, yw]) + ' L' + f2([w / 2 - 3, -3]) + ' L' + f2([-w / 2 + 3, -3]) + ' Z');
      water.setAttribute('opacity', u > .01 ? 1 : 0);
      sand.setAttribute('d', 'M' + f2([-w / 2 + 3, -8]) + ' Q0 -16 ' + f2([w / 2 - 3, -8]) + ' L' + f2([w / 2 - 3, -3]) + ' L' + f2([-w / 2 + 3, -3]) + ' Z');
      weed.setAttribute('d', 'M' + f2([-w * .3, -9]) + ' q-4 -10 ' + f1(2 + Math.sin((t || 0) * 1.5) * 3) + ' -18 q4 -8 -2 -15');
      fish.forEach(function (F, i) { var on = cl(nF - i); if (on <= 0) { op(F.g ? F.g : F, 0); return; }
        var fx = lerp(w * .3, -w * .3, (i % 4) / 3) + Math.sin((t || 0) * .8 + i * 2) * 10, fy = lerp(yw + 14, -16, ((i * .37) % .8)) ;
        F.set(1, fx, fy, t, 1, i % 2 === 0); });
    } };
  }
  /* قاشق چای‌خوری: دسته + کاسهٔ بیضی با شربت */
  function spoonE(p, col) {
    var c = g(p), b = g(c);
    var hand = S(b, 'line', { stroke: '#adb5bd', 'stroke-width': 5, 'stroke-linecap': 'round' });
    var cup = S(b, 'ellipse', { fill: 'rgba(255,255,255,.7)', stroke: '#868e96', 'stroke-width': 2.5 });
    var syr = S(b, 'ellipse', { fill: col || 'rgba(250,162,193,.95)', stroke: 'none' });
    op(c, 0);
    return { g: c, set: function (a, u, tilt, fd) {
      if (a <= 0 || fd === 0) { op(c, 0); return; } op(c, cl(a * 2) * (fd == null ? 1 : fd));
      hand.setAttribute('x1', 0); hand.setAttribute('y1', -34); hand.setAttribute('x2', 0); hand.setAttribute('y2', -8);
      cup.setAttribute('cx', 0); cup.setAttribute('cy', 0); cup.setAttribute('rx', 13); cup.setAttribute('ry', 8);
      syr.setAttribute('cx', 0); syr.setAttribute('cy', .5); syr.setAttribute('rx', 10 * cl(u || 0)); syr.setAttribute('ry', 6 * cl(u || 0));
      at(b, 0, 0, 1, tilt || 0);
    } };
  }
  /* سنگ: چندضلعی نامنظم خاکستری */
  function stoneE(p, s, col) {
    var c = g(p);
    S(c, 'path', { d: 'M-9 3 L-7 -6 L-1 -10 L6 -7 L9 0 L6 6 L-4 7 Z', fill: col || '#868e96', stroke: '#495057', 'stroke-width': 2, 'stroke-linejoin': 'round' });
    op(c, 0);
    return { g: c, set: function (a, x, y, fd) { if (a <= 0 || fd === 0) { op(c, 0); return; } op(c, cl(a * 2) * (fd == null ? 1 : fd)); at(c, x, y, (s || 1) * (.6 + .4 * eo(cl(a)))); } };
  }
  /* قطره‌چکان/سرنگ کوچک */
  function dropE(p, col) {
    var c = g(p);
    S(c, 'path', { d: 'M0 -12 C5 -4 5 2 0 4 C-5 2 -5 -4 0 -12 Z', fill: col || 'rgba(250,162,193,.95)', stroke: 'none' });
    op(c, 0);
    return { g: c, set: function (a, x, y, fd) { if (a <= 0 || fd === 0) { op(c, 0); return; } op(c, cl(a * 2) * (fd == null ? 1 : fd)); at(c, x, y); } };
  }

  /* ───────── شروع ───────── */
  A.intro = function (sv, cx) {
    var W = Wm(cx), bd = K.board(sv);
    var rib = g(sv); K.rr(rib, -160, -44, 320, 88, 44, C.teal); T(rib, 0, 2, 'گنجایش', { size: 42, fill: '#fff', w: 900 });
    var chp = g(sv); K.rr(chp, -280, -22, 560, 44, 22, GOLD); T(chp, 0, 1, 'ریاضی پنجم · فصل ۶ · صفحه‌های ۱۷۷ تا ۱۸۱', { size: 20, fill: '#5c3d00', w: 900 });
    /* لیوان پر از آب در برابر استکان خالی: گنجایش لیوان بیشتر */
    var gl = glassE(sv, 96, 120), glL = pc(sv, sv, 'لیوان', TEAL, '#fff', 17), glW = pc(sv, sv, 'گنجایش بیشتر', TEAL, '#ebfbee', 16);
    var st = glassE(sv, 66, 82, { col: 'rgba(173,181,189,.4)' }), stL = pc(sv, sv, 'استکان', '#868e96', '#fff', 16), stW = pc(sv, sv, 'گنجایش کمتر', '#868e96', '#f8f9fa', 15);
    /* حجم و گنجایش: همان لیوان، جای کمی روی میز می‌گیرد */
    var vNote = K.card(sv, sv, 300, 108, { fill: '#fff', stroke: PNK });
    T(vNote, 0, -26, 'آبِ داخل لیوان: گنجایش', { size: 19, w: 900, fill: TEAL, raw: true });
    T(vNote, 0, 8, 'جایی که لیوان روی میز می‌گیرد: حجم', { size: 17, w: 900, fill: PNK, raw: true });
    T(vNote, 0, 40, 'این دو یکی نیستند!', { size: 18, w: 900, fill: RED, raw: true });
    /* گنجایش: دو استکان آب درون لیوان جا می‌شوند */
    var gV = g(sv);
    var gvGl = glassE(gV, 84, 104, {});
    var gvS = [glassE(gV, 46, 58, {}), glassE(gV, 46, 58, {})];
    var gvT = pc(sv, gV, 'گنجایش', TEAL, '#fff', 17), gvL = pc(sv, gV, 'دو لیوان آب در آن جا می‌شود', TEAL, '#ebfbee', 15);
    /* حجم: کادر خط‌چین دور جای پایهٔ همان لیوان روی میز */
    var gC = g(sv);
    var gcGl = glassE(gC, 84, 104, {});
    var gcDesk = S(gC, 'rect', { x: -120, y: 12, width: 240, height: 9, rx: 4.5, fill: '#e0b04a' });
    var gcBox = S(gC, 'rect', { x: -54, y: -14, width: 108, height: 34, rx: 9, fill: 'none', stroke: PNK, 'stroke-width': 2.5, 'stroke-dasharray': '7 5' });
    var gcT = pc(sv, gC, 'حجم', PNK, '#fff', 17), gcL = pc(sv, gC, 'جای کم روی میز', PNK, '#fff0f6', 15);
    op(gcDesk, 0); op(gcBox, 0);
    /* واحدها */
    var uChips = [pc(sv, sv, 'لیوان و استکان و کاسه', ORA, '#fff', 16), pc(sv, sv, 'لیتر', BLUE, '#fff', 18), pc(sv, sv, 'سی‌سی و میلی‌لیتر', PUR, '#fff', 17)];
    var rule = eqc(sv, sv, '۱ لیتر = ۱۰۰۰ سانتی‌متر مکعب', PUR, 21);
    var note = K.card(sv, sv, 360, 116, { fill: '#fff', stroke: C.teal });
    T(note, 0, -22, 'اول خودت فکر کن', { size: 26, w: 900, raw: true }); T(note, 0, 24, 'جوابت را بنویس، بعد «ادامه»', { size: 22, fill: C.green, w: 900, raw: true });
    var bs = K.burst(sv, 18);
    return function (t, P, x) {
      var p = PPf(P, W); bd.set(x.clk);
      var o0 = 1 - p(1, 0, .6);
      pop(rib, 380, 130, P(0, .04, .8) * o0); pop(chp, 380, 204, P(0, .22, .7) * o0);
      /* ظرف‌ها: لیوان پُر، استکان کمتر */
      var o1 = 1 - p(2, 0, .6), aG = p(1, 'مثل لیوان', .5) * o1, aS = p(1, 'استکان', .75) * o1;
      at(gl.g, 280, 332); gl.set(aG, p(1, 'مایع بریزیم', .7), 0, o1);
      at(st.g, 560, 330); st.set(aS, p(1, 'مایع بریزیم', .7) * .55, 0, o1);
      chipAt(glL, 280, 350, aG * o1); chipAt(stL, 560, 345, aS * o1);
      chipAt(glW, 280, 385, p(1, 'جا می‌دهد، گنجایش', .6) * o1); chipAt(stW, 560, 380, p(1, 'جا می‌دهد، گنجایش', .6) * o1);
      /* نکتهٔ حجم و گنجایش: دو نمودار کوچک */
      var o2 = 1 - p(3, 0, .6);
      var aV = p(2, 'دو لیوان آب', .5) * o2, aC = p(2, 'جای خیلی کمی', .55) * o2, aN = p(2, 'قاطی کنیم', .5) * o2;
      /* گنجایش: دو استکان آب به لیوان می‌روند */
      op(gV, aV > 0 ? cl(aV * 2) : 0);
      at(gvGl.g, 230, 300); gvGl.set(cl(aV * 2), cl(aV * 3), 0, aV);
      var uS = cl(aV * 4 - 1);
      gvS.forEach(function (gg, i2) { gg.set(uS, 1, 0, aV); at(gg.g, 400 + i2 * 46 - (160 - i2 * 8) * eo(uS), 330 + 6 * eo(uS)); });
      chipAt(gvT, 230, 205, aV); chipAt(gvL, 285, 385, cl(aV * 4 - 2));
      /* حجم: میز + کادر خط‌چین دور پایهٔ لیوان */
      op(gC, aC > 0 ? cl(aC * 2) : 0);
      at(gC, 530, 312); gcGl.set(cl(aC * 2), 0, 0, aC);
      op(gcDesk, cl(aC * 3)); op(gcBox, cl(aC * 4 - 2));
      chipAt(gcT, 530, 205, aC); chipAt(gcL, 530, 385, cl(aC * 3 - 1));
      pop(vNote, 380, 180, aN);
      /* واحدها یکی‌یکی */
      var o3 = 1;
      chipAt(uChips[0], 175, 455, p(3, 'لیوان و استکان و کاسه', .5) * o3);
      chipAt(uChips[1], 380, 455, p(3, 'لیتر، و سی‌سی', .35) * o3);
      chipAt(uChips[2], 585, 455, p(3, 'میلی‌لیتر', .5) * o3);
      chipAt(rule, 380, 500, p(3, 'حل می‌کنیم', .6) * o3);
      pop(note, 380, 300, p(4, 'هر جا فیلم', .7) * (1 - 0));
      bAt(bs, 380, 300, t, x, 4, W(4, 'ادامه'));
    };
  };

  /* ───────── ص۱۷۷ فعالیت ۱: آب در لیوان ───────── */
  A.pour = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['تصویر ۱: سرریز', 0, W(0, 'تصویر یک')], ['تصویر ۲: پر نشد', 0, W(0, 'تصویر دو')]], gap: 300, cs: 20 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    var GY = 430;
    /* صحنهٔ چپ: پارچ → لیوان → سرریز */
    var PJ = pitcherE(L, 108, 150), pjX = 128, pjY = 392;
    var GL = glassE(L, 88, 100, { mark: 1 });
    var JET = jet(L), SPL = splash(L);
    var pud = poly(L, '#4dabf7', 'rgba(77,171,247,.5)', 2);
    var cFull = pc(sv, L, 'لیوان پر شد؛ جا ندارد', RED, '#fff', 16), cGnd = pc(sv, L, 'آبِ اضافه روی زمین', BLUE, '#fff', 16), cOver = pc(sv, L, 'سرریز از لبه', RED, '#fff0f6', 16);
    /* صحنهٔ راست: استکان + لیوان درونش؛ آب در فاصلهٔ خالی */
    var ST = glassE(L, 74, 78, {}), GI = glassE(L, 50, 62, { col: 'rgba(255,255,255,.55)' });
    var JET2 = jet(L), SPL2 = splash(L);
    var cGap = pc(sv, L, 'آب در فاصلهٔ بین دو ظرف', BLUE, '#fff', 15), cNot = pc(sv, L, 'لیوان هنوز پر نشده', RED, '#fff0f6', 15);
    /* مقایسه: دو میلهٔ گنجایش */
    var barG = ln(L, TEAL, 16), barS = ln(L, '#868e96', 12), lgG = pc(sv, L, 'لیوان', TEAL, '#fff', 15), lgS = pc(sv, L, 'استکان', '#868e96', '#fff', 15);
    var ans = pc(sv, L, 'گنجایش لیوان از استکان بیشتر است', TEAL, '#ebfbee', 18), tk = tick(L, .9);
    var CA = CS(sv, L, [
      { t: 'لیوان کوچک است', i: 1, n: 'لیوان کوچک', x: 128, y: 130, c: RED, r: 1 },
      { t: 'لیوان پر شد؛ اضافه‌اش ریخت', i: 1, n: 'دیگر جا ندارد', x: 300, y: 150, c: RED, r: 1, o: [2, 0] },
      { t: 'آب در فاصلهٔ خالی می‌رود', i: 2, n: 'فاصلهٔ خالی', x: 590, y: 150, c: BLUE, r: 1 },
      { t: 'فاصله پر شد؛ لیوان نه', i: 2, n: 'لیوان هنوز پر نشده', x: 590, y: 185, c: RED, r: 1 },
      { t: 'اول استکان، بعد لیوان', i: 3, n: 'اول استکان را پر', x: 380, y: 120, c: ORA, r: 1 },
      { t: 'آبِ لیوان بیشتر است', i: 3, n: 'آبِ لیوان بیشتر', x: 380, y: 155, c: TEAL, r: 1 }
    ]);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      /* جملهٔ ۱: پارچ خم می‌شود، لیوان تا لبه پر و بعد سرریز */
      var oA = 1;
      var aP = p(1, 'می‌ریزد', .55), lvl = cl(p(1, 'لیوان پر می‌شود', .8)), ovf = cl(p(1, 'دیگر جا ندارد', .8));
      at(PJ.g, pjX, pjY);
      var piv = [pjX + 20, pjY - 6];
      PJ.set(aP * oA, 1 - .45 * cl(aP), aP, oA, piv);
      var sp = PJ.spoutAt(aP, pjX, pjY);
      var gx = 310, gyT = GY - 100;
      JET.set(aP * cl((aP - .25) / .75), sp[0], sp[1], gx, gyT, 7, oA);
      SPL.set(cl((lvl - .25) / .8), gx, gyT, t, oA);
      at(GL.g, gx, GY); GL.set(oA, lvl, 0, oA);
      var pw = ovf * 70;
      pud.set(ovf * oA, [[gx - 8, GY], [gx - 10 - pw, GY], [gx - 12 - pw, GY + 8], [gx - 4 - pw * .4, GY + 10], [gx + 12 + pw, GY + 9], [gx + 14 + pw, GY], [gx + 8, GY]], ovf * oA * .9);
      if (ovf > 0) SPL.set(1, gx - 20, GY - 96, t, oA * ovf);
      chipAt(cFull, 310, 120, p(1, 'دیگر جا ندارد', .5) * oA, out(p, [2, 0]));
      chipAt(cGnd, 300, 470, ovf * oA);
      chipAt(cOver, 128, 130, p(1, 'بیرون می‌ریزد', .55) * oA);
      /* جملهٔ ۲: استکان + لیوانِ درونش */
      var oB = 1;
      var bP = p(2, 'آب داریم می‌ریزیم', .6), uGap = cl(p(2, 'فاصله پر شد', .85));
      at(ST.g, 590, GY); ST.set(oB, uGap, 0, oB);
      at(GI.g, 590, GY - 2); GI.set(oB * cl(bP * 2), 0, 0, oB);
      var sp2 = [590 - 64, GY - 74];
      JET2.set(bP * oB * cl((bP - .2) / .8), sp2[0] - 46, sp2[1] - 40, 590 - 38, GY - 60, 6, oB);
      SPL2.set(uGap * oB, 590, GY - 58, t, oB);
      chipAt(cGap, 590, 120, p(2, 'فاصلهٔ خالی', .5) * oB);
      chipAt(cNot, 590, 155, p(2, 'لیوان هنوز پر نشده', .5) * oB);
      /* جملهٔ ۳: مقایسه با دو میله */
      var oC = 1, aB = p(3, 'اول استکان را پر', .7), aB2 = p(3, 'بعد لیوان', .7);
      lnSet(barG, aB2 * oC, 250, 480, 250 + 210 * eio(aB2), 480); lnSet(barS, aB * oC, 250, 505, 250 + 150 * eio(aB), 505);
      chipAt(lgG, 205, 480, aB2 * oC); chipAt(lgS, 205, 505, aB * oC);
      chipAt(ans, 520, 480, p(3, 'گنجایش لیوان از گنجایش استکان بیشتر', .55) * oC * (1 - 0));
      put(tk, 520, 510, p(4, 0, .6) * oC);
      CA.draw(p); thk(x, shw, 640, 200);
      bAt(bs, 380, 130, t, x, 4, W(4, 'بیشتر'));
    };
  };

  /* ───────── ص۱۷۷ فعالیت ۲: قوری و لیوان ───────── */
  A.teapot = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['قوری ۱: لیوان‌ها', 0, W(0, 'قوری')], ['قوری ۲: استکان‌ها', 0, W(0, 'قوری')], ['مقدار چای یکسان', 0, W(0, 'یکسان')]], gap: 250, cs: 19 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    var GY = 452;
    var T1 = teapotE(L, 120, 92), T2 = teapotE(L, 120, 92);
    at(T1.g, 170, 205); at(T2.g, 590, 205);
    var J1 = jet(L, TEA), J2 = jet(L, TEA), SP1 = splash(L, TEA), SP2 = splash(L, TEA);
    var GLS = [], STS = [], i;
    for (i = 0; i < 4; i++) GLS.push(glassE(L, 62, 74, { col: TEA }));
    for (i = 0; i < 6; i++) STS.push(glassE(L, 46, 56, { col: TEA }));
    var nG = nl(L, '0', TEAL, 26), nS = nl(L, '0', PNK, 26);
    var cG = pc(sv, L, 'گنجایش قوری: ۴ لیوان', TEAL, '#ebfbee', 17), cS = pc(sv, L, 'گنجایش قوری: ۶ استکان', PNK, '#fff0f6', 17);
    var cWhy = pc(sv, L, 'استکان از لیوان کوچک‌تر است', ORA, '#fff', 17), cSame = eqc(sv, L, 'همان مقدار چای', ORA, 16);
    var eqBar = ln(L, ORA, 10), eq2 = ln(L, ORA, 10);
    var cRule = pc(sv, L, 'واحد کوچک‌تر؛ عدد بزرگ‌تر', PUR, '#f3f0ff', 19), tkA = tick(L, .8), tkB = tick(L, .8);
    var CA = CS(sv, L, [
      { t: '۴ لیوان پُر', i: 1, n: 'چهار لیوان', x: 170, y: 320, c: TEAL, r: 1, o: [2, 0] },
      { t: '۶ استکان پُر', i: 2, n: 'شش استکان', x: 590, y: 320, c: PNK, r: 1, o: [3, 0] },
      { t: 'استکان کوچک‌تر', i: 3, n: 'کوچک‌تر است', x: 380, y: 130, c: ORA, r: 1 },
      { t: 'همین مقدار چای، دو جور شمردن', i: 4, n: 'درس بزرگ', x: 380, y: 165, c: PUR, r: 1 }
    ]);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      var oA = 1, oB = 1;
      /* قوری ۱: چهار لیوان یکی‌یکی */
      var a1 = p(1, 'چای‌اش در لیوان', .55), aP1 = cl((a1 - .15) / .75);
      T1.set(oA, aP1, oA, [170 + 12, 205 - 4]);
      var sp1 = T1.spoutAt(aP1, 170, 205);
      J1.set(oA * cl((a1 - .3) / .8), sp1[0], sp1[1], 130, GY - 80, 6, oA);
      var n1 = 0;
      for (var k = 0; k < 4; k++) { var u = cl(aP1 * 4 - k) * .999; if (u > .12) n1++; GLS[k].set(oA, u, 0, oA); at(GLS[k].g, 85 + k * 62, GY); }
      cnt(nG, aP1, 0, 4); put(nG, 170, 320, (aP1 > 0 ? 1 : 0) * oA);
      chipAt(cG, 170, 292, p(1, 'چهار لیوان است', .55) * oA);
      /* قوری ۲: شش استکان */
      var a2 = p(2, 'چای در استکان', .55), aP2 = cl((a2 - .15) / .75);
      T2.set(oB, aP2, oB, [590 - 12, 205 - 4]);
      var sp2 = T2.spoutAt(aP2, 590, 205);
      J2.set(oB * cl((a2 - .3) / .8), sp2[0], sp2[1], 648, GY - 62, 5, oB);
      var n2 = 0;
      for (k = 0; k < 6; k++) { var v = cl(aP2 * 6 - k) * .999; if (v > .12) n2++; STS[k].set(oB, v, 0, oB); at(STS[k].g, 455 + k * 52, GY); }
      cnt(nS, aP2, 0, 6); put(nS, 590, 320, (aP2 > 0 ? 1 : 0) * oB);
      chipAt(cS, 590, 292, p(2, 'شش استکان است', .55) * oB);
      /* چرا متفاوت؟ استکان کوچک‌تر */
      var oC = 1;
      chipAt(cWhy, 380, 130, p(3, 'هم‌اندازه نیستند', .5) * oC);
      var sG = p(3, 'کوچک‌تر است', .6) * oC;
      var bg1 = glassE(L, 58, 70, { col: TEA }), bg2 = glassE(L, 40, 48, { col: TEA });
      bg1.set(sG, 1, 0, oC); at(bg1.g, 322, 205); bg2.set(sG, 1, 0, oC); at(bg2.g, 428, 217);
      lnSet(eqBar, sG, 352, 172, 404, 172); lnSet(eq2, sG, 352, 178, 404, 178);
      chipAt(cSame, 380, 152, p(3, 'برای همین مقدار چای', .55) * oC);
      /* جمع‌بندی: قانون */
      chipAt(cRule, 380, 262, p(4, 'عدد بزرگ‌تر', .5) * oC);
      put(tkA, 130, 292, p(4, 'گفت، با استکان', .5) * oC); put(tkB, 630, 292, p(4, 'گفت، با استکان', .5) * oC);
      CA.draw(p); thk(x, shw, 380, 360);
      bAt(bs, 380, 262, t, x, 4, W(4, 'قابل مقایسه'));
    };
  };

  /* ───────── ص۱۷۷ فعالیت ۳: کاسهٔ مادر ───────── */
  A.bowl = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['یک کاسه آب ریخت', 0, W(0, 'یک کاسه')], ['غذا شور شد!', 0, W(0, 'شور')]], gap: 300, cs: 20 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    /* قابلمهٔ مادر روی اجاق */
    var POT = potE(L, 150, 90), atP = [590, 400]; at(POT.g, atP[0], atP[1]);
    var sTerm = pc(sv, L, 'غذا در حال پختن', '#495057', '#fff', 15);
    /* کاسهٔ بزرگ سیّد و کاسهٔ کوچک مادر */
    var BW = bowlE(L, 150, 66), BS = bowlE(L, 84, 42);
    var lW = pc(sv, L, 'کاسهٔ بزرگ (سیّد)', RED, '#fff', 15), lS = pc(sv, L, 'کاسهٔ کوچک (مادر)', GRN, '#fff', 15);
    var J = jet(L), SPL = splash(L);
    var soupU = 0.45;
    /* چهار کاسهٔ کوچک = یک کاسهٔ بزرگ */
    var SB = []; for (var i = 0; i < 4; i++) SB.push(bowlE(L, 62, 32));
    var eqTxt = eqc(sv, L, '۱ بزرگ ≈ ۴ کوچک', ORA, 18);
    /* نمک‌ها: شور شدن */
    var salts = []; for (i = 0; i < 8; i++) salts.push(S(L, 'circle', { r: 2.2, fill: '#fff' }));
    var cOne = pc(sv, L, 'دقیقاً یک کاسه؛ نه کم نه زیاد', INK, '#fff', 16), cBig = pc(sv, L, 'کاسهٔ بزرگ، آبِ بیشتر', RED, '#fff0f6', 17);
    var cStd = pc(sv, L, 'واحد استاندارد لازم است: لیتر و سی‌سی', PUR, '#f3f0ff', 19), tk = tick(L, .9);
    var CA = CS(sv, L, [
      { t: 'یک کاسه ریخت؛ شور شد؟', i: 1, n: 'دقیقاً یک کاسه', x: 380, y: 120, c: RED, r: 1 },
      { t: 'مشکل از مقدار نیست؛ از کاسه است', i: 1, n: 'مشکل از خود کاسه', x: 380, y: 155, c: INK, r: 1 },
      { t: 'کاسه‌ها هم‌اندازه نیستند', i: 2, n: 'هم‌اندازه نیستند', x: 200, y: 200, c: ORA, r: 1 },
      { t: 'آبِ بیشتری در غذا ریخت', i: 3, n: 'کاسهٔ بزرگ‌تر', x: 380, y: 155, c: RED, r: 1, bg: '#fff0f6' }
    ]);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      var oA = 1;
      POT.set(p(0, 'در حال پختن', .6) * (1 - 0), x.clk, 1);
      chipAt(sTerm, 590, 300, p(0, 'در حال پختن', .5));
      /* جملهٔ ۱: یک کاسه (بزرگ) آب در قابلمه */
      var aP = p(1, 'دقیقاً یک کاسه', .6);
      at(BW.g, 170, 375); BW.set(p(1, 'یک کاسه ریخت', .4) * oA, 1, oA);
      var pour = cl((aP - .35) / .65);
      J.set(pour * oA, 240, 350, 545, 362, 6, oA); SPL.set(pour * oA, 545, 356, t, oA);
      BW.set(p(1, 'یک کاسه ریخت', .4) * oA, 1 - .5 * pour, oA);
      var su = soupU + pour * .1;
      POT.set(1, x.clk, oA);
      /* نمک‌ها بالای سوپ: غذا شور شد */
      var sa = glow(p(3, 'شور شد', .8)) * oA;
      salts.forEach(function (d, i) { var ph = (x.clk * .9 + i * .61) % 1; put(d, 545 + Math.sin(i * 2.2) * 42, 340 - ph * 26, sa * (1 - ph)); });
      chipAt(cOne, 380, 120, p(1, 'دقیقاً یک کاسه', .5) * oA);
      /* جملهٔ ۲: کاسه‌ها هم‌اندازه نیستند؛ بزرگ ≈ ۴ کوچک */
      var oB = 1, aC = p(2, 'هم‌اندازه نیستند', .5), a4 = p(2, 'چهار کاسهٔ کوچک', .7);
      at(BS.g, 340, 408); BS.set(aC, 1, oB);
      chipAt(lW, 170, 296, aC); chipAt(lS, 340, 448, aC);
      for (i = 0; i < 4; i++) { var u4 = cl(a4 * 4 - i); SB[i].set(u4 * oB, 1, oB); at(SB[i].g, 90 + i * 74, 480); }
      chipAt(eqTxt, 380, 480, p(2, 'جا بدهد', .5) * oB);
      /* جملهٔ ۳: پس غذا شور شد چون کاسهٔ بزرگ بود */
      var oC2 = 1;
      chipAt(cBig, 380, 155, p(3, 'کاسهٔ بزرگ‌تر', .5) * oC2);
      /* جملهٔ ۴: واحد استاندارد */
      chipAt(cStd, 380, 210, p(4, 'واحدهای استاندارد', .45) * oC2);
      put(tk, 380, 255, p(4, 'می‌شناسیم', .55) * oC2);
      CA.draw(p); thk(x, shw, 590, 230);
      bAt(bs, 380, 210, t, x, 4, W(4, 'می‌شناسیم'));
    };
  };

  /* ───────── ص۱۷۸: لیتر و مکعب ده‌سانتی ───────── */
  A.liter = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['واحد مایعات: لیتر', 0, W(0, 'لیتر')]], gap: 300, cs: 21 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    /* مکعب ۱۰×۱۰×۱۰ با خط‌های واحد */
    var O = [330, 392], s2 = 15;
    var bx = boxE(L, PAL.b, 2.5);
    var d1 = dim(sv, L, '۱۰', BLUE), d2 = dim(sv, L, '۱۰', BLUE), d3 = dim(sv, L, '۱۰', BLUE);
    /* یک طبقهٔ ۱۰×۱۰ = ۱۰۰ مکعب کوچک */
    var LY = stk(L, O, s2, fillCells(10, 10, 1, PAL.lg), PAL.lg);
    var c100 = nl(L, '۰', GRN, 30), c1000 = nl(L, '۰', ORA, 34);
    var e100 = eqc(sv, L, '۱۰ × ۱۰ = ۱۰۰', GRN, 20), e1000 = eqc(sv, L, '۱۰۰ × ۱۰ = ۱۰۰۰', ORA, 22);
    /* ده طبقه که یکی‌یکی بالا می‌آیند */
    var slab = []; for (var i = 0; i < 10; i++) slab.push(boxE(L, PAL.b, 1.5));
    /* آب لیتر داخل مکعب */
    var waterF = S(L, 'path', { fill: WATER, stroke: 'none' });
    var cAns = eqc(sv, L, '۱ لیتر = ۱۰۰۰ سانتی‌متر مکعب', PUR, 22);
    var CA = CS(sv, L, [
      { t: 'مکعب ۱۰ × ۱۰ × ۱۰', i: 1, n: 'ده در ده در ده', x: 380, y: 110, c: BLUE, r: 1 },
      { t: 'یک طبقه: ۱۰۰ مکعب کوچک', i: 2, n: 'صد', x: 380, y: 145, c: GRN, r: 1 },
      { t: 'ده طبقه: ۱۰۰۰ مکعب کوچک', i: 2, n: 'هزار مکعب', x: 380, y: 180, c: ORA, r: 1 }
    ]);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      var oA = 1;
      /* مکعب کلی با سه اندازهٔ ۱۰ */
      var aB = p(1, 'مکعبی با طول', .5) * oA;
      bx.set(aB, prj(O, s2), 0, 0, 0, 10 * eio(aB) + .01, 10 * eio(aB) + .01, 10 * eio(aB) + .01, p(1, 'ده سانتی‌متر', .6) * oA, oA);
      var qA = prj(O, s2)(10, 0, 0), qB = prj(O, s2)(10, 10, 0), qC = prj(O, s2)(0, 0, 10);
      d1.set(p(1, 'طول و عرض', .5) * oA, prj(O, s2)(0, 0, 0), qA, -26, oA);
      d2.set(p(1, 'طول و عرض', .5) * oA, qA, qB, 26, oA);
      d3.set(p(1, 'ارتفاع ده', .5) * oA, prj(O, s2)(0, 0, 0), qC, -30, oA);
      /* طبقهٔ ۱۰۰تایی می‌ریزد */
      var aL = p(2, 'صد', .45) * oA, uL = cl(p(2, 'صد', .9));
      var n = 0; for (var k = 0; k < LY.n; k++) { var u = cl(uL * LY.n - k); LY.set(k, u, { f: oA }); if (u >= 1) n++; }
      cnt(c100, uL, 0, 100); put(c100, 620, 300, (uL > 0 ? 1 : 0) * oA);
      chipAt(e100, 620, 340, p(2, 'صد', .6) * oA);
      /* ده طبقه؛ شمارش تا ۱۰۰۰ */
      var aS = p(2, 'ده ضرب در ده، صد؛ صد ضرب در ده، هزار', .55), oB = 1;
      for (k = 0; k < 10; k++) { var u2 = cl(aS * 10 - k); slab[k].set(u2 * oA, prj(O, s2), 0, 0, k, 10, 10, 1, 0, oA); }
      cnt(c1000, cl(aS * 1.1), 0, 1000); put(c1000, 620, 390, (aS > 0 ? 1 : 0) * oA * oB);
      chipAt(e1000, 620, 428, p(2, 'هزار', .6) * oA * oB);
      /* آبِ یک لیتر داخل مکعب */
      var wA = p(3, 'هزار سانتی‌متر مکعب', .5) * oB;
      var z = 10 * eio(wA);
      if (wA > 0) { var pr = prj(O, s2); waterF.setAttribute('d', 'M' + f2(pr(0, 0, 0)) + ' L' + f2(pr(10, 0, 0)) + ' L' + f2(pr(10, 0, z)) + ' L' + f2(pr(0, 0, z)) + ' Z'); }
      op(waterF, wA * .55);
      chipAt(cAns, 620, 195, p(3, 'لازم داریم', .5) * oB);
      CA.draw(p); thk(x, shw, 620, 130);
      bAt(bs, 620, 195, t, x, 3, W(3, 'لازم داریم'));
    };
  };

  /* ───────── ص۱۷۸ فعالیت ۱: چیزهای لیتری ───────── */
  A.liters = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['بنزین', 1, W(1, 'بنزین')], ['شیر', 2, W(2, 'شیر و دوغ')], ['نوشابه و آبمیوه', 3, W(3, 'نوشابه')], ['گالن آب', 3, W(3, 'گالن')]], gap: 190, cs: 18, until: 3 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    /* بطری آبمیوه + گالن بزرگ (جمع‌بندی) */
    var bt = g(L); K.rr(bt, -18, -66, 36, 60, 8, 'rgba(255,224,102,.85)', '#b07d00', 2.5); K.rr(bt, -7, -78, 14, 14, 3, '#fcc419', '#b07d00', 2);
    var btL = pc(sv, L, 'نوشابه ۱/۵ لیتری', ORA, '#fff', 15);
    var ga = g(L); K.rr(ga, -34, -52, 68, 46, 12, 'rgba(116,192,252,.75)', '#1864ab', 2.5); K.rr(ga, -12, -60, 24, 10, 3, '#74c0fc', '#1864ab', 2);
    var gaL = pc(sv, L, 'گالن آب', BLUE, '#fff', 15);
    var rule = pc(sv, L, 'لیتر: برای مایع‌هایی که مقدارشان زیاد است', TEAL, '#ebfbee', 19), tk = tick(L, .9);
    var CA = CS(sv, L, [
      { t: 'مقدار زیاد ← لیتر', i: 4, n: 'زیاد است', x: 380, y: 130, c: TEAL, r: 1 }
    ]);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      var oA = 1, a1 = p(4, 'مثل بنزین', .5), a2 = p(4, 'نوشابه', .5);
      op(bt, a2); at(bt, 300, 300 + (1 - eo(a2)) * 18); op(ga, a1); at(ga, 480, 308 + (1 - eo(a1)) * 18);
      chipAt(btL, 300, 356, a2); chipAt(gaL, 480, 356, a1);
      chipAt(rule, 380, 430, p(4, 'نگاه کن', .5) * oA);
      put(tk, 380, 472, p(4, 'نگاه کن', .7) * oA);
      CA.draw(p); thk(x, shw, 620, 200);
      bAt(bs, 380, 430, t, x, 4, W(4, 'نگاه کن'));
    };
  };

  /* ───────── ص۱۷۸ فعالیت ۲: آب بدن ───────── */
  A.body = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['حداقل ۱ لیتر در روز', 0, W(0, 'یک لیتر آب نیاز')]], gap: 300, cs: 20 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    /* بدن بچه + لیوان‌هایی که در پارچ ۱ لیتری می‌ریزند */
    var body = poly(L, '#1971c2', 'rgba(116,192,252,.6)', 3);
    var BP = [[-26, -70], [26, -70], [30, -30], [20, 0], [26, 62], [10, 62], [7, 4], [-7, 4], [-10, 62], [-26, 62], [-20, 0], [-30, -30]];
    var head = g(L); S(head, 'circle', { r: 16, fill: 'rgba(116,192,252,.6)', stroke: '#1971c2', 'stroke-width': 3 });
    var gls = [], i; for (i = 0; i < 4; i++) gls.push(glassE(L, 52, 62, {}));
    var jug = g(L); K.rr(jug, -44, -96, 88, 96, 10, 'rgba(255,255,255,.6)', '#1864ab', 3);
    var jugW = S(L, 'rect', { fill: WATER, stroke: 'none', rx: 6 });
    var jugL = pc(sv, L, 'پارچ ۱ لیتری', BLUE, '#fff', 16);
    var q1 = eqc(sv, L, '۱ لیوان ≈ ۱/۴ لیتر', ORA, 19), e4 = eqc(sv, L, '۴ × ۱/۴ = ۱ لیتر', GRN, 21);
    var ans = pc(sv, L, '۱ لیتر ≈ ۴ لیوان', TEAL, '#ebfbee', 20), tk = tick(L, .9);
    var extra = pc(sv, L, 'بدن بچهٔ ۱۰ ساله ≈ ۷ لیتر = ۲۸ لیوان!', PNK, '#fff0f6', 17);
    var CA = CS(sv, L, [
      { t: 'یک لیوان چند لیتر جا دارد؟', i: 1, n: 'حدود یک‌چهارم لیتر', x: 580, y: 130, c: ORA, r: 1 },
      { t: '۴ لیوان، پارچ را پر می‌کند', i: 2, n: 'چهار لیوان است', x: 580, y: 165, c: GRN, r: 1 }
    ]);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      var oA = 1;
      var aB = p(1, 'لیوان‌های معمولی', .5);
      body.set(aB, BP.map(function (q) { return [380 + q[0], 250 + q[1]]; }), aB * .6, oA);
      head.setAttribute('cx', 380); head.setAttribute('cy', 165); op(head, cl(aB * 2) * oA);
      /* لیوان‌ها یکی‌یکی در پارچ خالی می‌شوند */
      var aP = p(2, 'چهار تا یک‌چهارم', .5), oB = 1;
      var filled = 0;
      for (i = 0; i < 4; i++) { var u = cl(aP * 4 - i), gl = cl(u * 2); if (u > .12) filled++;
        gls[i].set(oB, 1 - gl, 0, oB); at(gls[i].g, 560 + i * 56, 470); }
      var jw = cl(aP) * 74;
      jugW.setAttribute('x', 190 - 40); jugW.setAttribute('y', 476 - jw); jugW.setAttribute('width', 80); jugW.setAttribute('height', jw);
      op(jug, oB); op(jugW, oB * cl(aP * 2));
      chipAt(jugL, 190, 500, oB);
      chipAt(q1, 640, 220, p(1, 'حدود یک‌چهارم لیتر', .55) * oA);
      chipAt(e4, 640, 268, p(2, 'چهار لیوان است', .5) * oB);
      chipAt(ans, 380, 340, p(2, 'تقریباً چهار لیوان', .55) * oB);
      put(tk, 380, 380, p(2, 'تقریباً چهار لیوان', .7) * oB);
      chipAt(extra, 380, 430, p(3, 'بیست و هشت لیوان', .45) * (1 - 0));
      CA.draw(p); thk(x, shw, 640, 120);
      bAt(bs, 380, 430, t, x, 3, W(3, 'بیست و هشت لیوان'));
    };
  };

  /* ───────── ص۱۷۸ فعالیت ۳: قاشق چای‌خوری ───────── */
  A.spoon = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['۱ قاشق چای‌خوری', 0, W(0, 'قاشق چای‌خوری')], ['با لیتر می‌شود؟', 0, W(0, 'اندازه‌گیری')]], gap: 300, cs: 20 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    var GL = glassE(L, 120, 140, {}); at(GL.g, 260, 430);
    var SP = spoonE(L, 'rgba(250,162,193,.95)'); at(SP.g, 520, 300);
    var drop = dropE(L), DD = [];
    for (var i = 0; i < 3; i++) DD.push(dropE(L));
    var sliver = ln(L, PNK, 6), slL = pc(sv, L, 'فقط چند قطره!', PNK, '#fff0f6', 16);
    var dec = K.digits(L, '0.005', { size: 42, fill: '#868e96' }); op(dec, 0);
    var decLbl = pc(sv, L, 'با لیتر: صفر و ممیز چند صفر و پنج', RED, '#fff', 16), decHard = pc(sv, L, 'نوشتنش سخت و ناخوانا است', RED, '#fff0f6', 15);
    var ans = pc(sv, L, 'واحد کوچک‌تر لازم است', PUR, '#f3f0ff', 20), nxt = pc(sv, L, 'در صفحهٔ بعد: سی‌سی و میلی‌لیتر', TEAL, '#ebfbee', 17), tk = tick(L, .9);
    var CA = CS(sv, L, [
      { t: 'شربت خیلی خیلی کم است', i: 1, n: 'خیلی خیلی کم', x: 380, y: 120, c: PNK, r: 1 },
      { t: 'در لیوان راحت جا می‌شود', i: 1, n: 'جا می‌شود', x: 380, y: 155, c: BLUE, r: 1 }
    ]);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      var oA = 1;
      GL.set(oA, 0, 0, oA);
      /* قاشق خم می‌شود؛ سه قطره می‌افتد؛ سطح آب فقط کمی بالا می‌آید */
      var aT = p(1, 'نه!', .3) * oA, aD = p(1, 'چند قطره بیشتر', .6), lv = cl(p(1, 'ناخوانا است', .9));
      SP.set(aT, cl((aD - .25) / .75), cl((aD - .5) / .5) * -38, oA);
      var dy = eio(aD);
      drop.set(cl((aD - .3) / .8), 520 - 6, lerp(310, 300, dy) + dy * 150, oA);
      DD.forEach(function (d, k) { var u = cl((aD - .35 - k * .1) / .5); d.set(u * oA, 508 + k * 11, lerp(316, 296, eio(u)) + eio(u) * 158, oA); });
      lnSet(sliver, lv * oA, 216, 430 - 4, 304, 430 - 4);
      chipAt(slL, 262, 388, lv * oA * (1 - p(2, 0, .4)));
      var dA = p(1, 'صفر و ممیز', .5) * oA;
      op(dec, dA); at(dec, 620, 250 + (1 - eo(dA)) * 14, 1 + .05 * Math.sin(x.clk * 2));
      chipAt(decLbl, 620, 300, dA * (1 - p(2, 0, .35)));
      chipAt(decHard, 620, 338, p(1, 'سخت و ناخوانا', .55) * oA * (1 - p(2, 0, .35)));
      var oB = 1 - 0;
      chipAt(ans, 380, 180, p(2, 'واحد کوچک‌تری', .45) * (1 - 0));
      chipAt(nxt, 380, 230, p(2, 'صفحهٔ بعد', .5));
      put(tk, 380, 272, p(2, 'می‌رسیم', .6));
      CA.draw(p); thk(x, shw, 640, 200);
      bAt(bs, 380, 180, t, x, 2, W(2, 'مناسب باشد'));
    };
  };

  /* ───────── ص۱۷۹: سی‌سی و میلی‌لیتر ───────── */
  A.cc = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['واحد دیگر: سانتی‌متر مکعب', 0, W(0, 'سانتی‌متر مکعب')]], gap: 320, cs: 20 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    var O = [250, 380], s2 = 15;
    var big = boxE(L, PAL.b, 2.5);
    var small = cubeE(L, 26, PAL.y);
    var rr = ray(L, RED, 4.5);
    var l1000 = eqc(sv, L, '۱ لیتر = ۱۰۰۰ سانتی‌متر مکعب', BLUE, 20);
    var l1 = eqc(sv, L, '۱', INK, 20);
    var cCC = pc(sv, L, 'سی‌سی', ORA, '#fff', 20), cCM = pc(sv, L, 'سانتی‌متر مکعب', INK, '#fff', 18), cML = pc(sv, L, 'میلی‌لیتر', PUR, '#fff', 20);
    var eq1 = eqc(sv, L, '=', INK, 22), eq2 = eqc(sv, L, '=', INK, 22);
    var ans = pc(sv, L, 'سی‌سی و میلی‌لیتر: دو نامِ یک واحد', TEAL, '#ebfbee', 19), tk = tick(L, .9);
    var CA = CS(sv, L, [
      { t: 'مکعبِ هزارتایی: ۱ لیتر', i: 1, n: 'هزار سانتی‌متر مکعب', x: 250, y: 130, c: BLUE, r: 1 },
      { t: 'سی‌سی: کوتاه‌نویسیِ سانتی‌متر مکعب', i: 2, n: 'کوتاه‌نویسی', x: 590, y: 130, c: ORA, r: 1 },
      { t: 'میلی‌لیتر: هزارم لیتر', i: 3, n: 'هزارم لیتر', x: 590, y: 165, c: PUR, r: 1 }
    ]);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      var oA = 1;
      big.set(p(1, 'مکعبی که در صفحهٔ قبل', .45), prj(O, s2), 0, 0, 0, 10 * eio(p(1, 'مکعبی که در صفحهٔ قبل', .45)) + .01, 10, 10, .8, oA);
      chipAt(l1000, 250, 120, p(1, 'هزار سانتی‌متر مکعب', .5) * oA);
      /* پیکان از مکعب بزرگ به یک مکعب کوچک */
      var aR = p(1, 'هزار سانتی', .5);
      rr.set(aR, [355, 300], [505, 265], oA);
      var oS = cl(aR * 2) * oA;
      at(small.g, 560, 262); op(small.g, oS);
      chipAt(l1, 560, 305, oS);
      /* سه نام: سی‌سی ، سانتی‌متر مکعب ، میلی‌لیتر */
      var oB = 1;
      chipAt(cCC, 300, 430, p(2, 'سی‌سی یا', .5) * oB);
      chipAt(cCM, 480, 430, p(2, 'می‌گویند', .5) * oB);
      chipAt(cML, 660, 430, p(3, 'دو نامِ یک واحد', .55) * oB);
      chipAt(eq1, 390, 430, p(2, 'می‌گویند', .6) * oB);
      chipAt(eq2, 570, 430, p(3, 'دو نامِ یک واحد', .6) * oB);
      chipAt(ans, 480, 490, p(3, 'دو نامِ یک واحد', .5) * oB);
      put(tk, 480, 492, p(3, 'دو نامِ یک واحد', .7) * oB);
      CA.draw(p); thk(x, shw, 620, 200);
      bAt(bs, 480, 490, t, x, 3, W(3, 'هستند'));
    };
  };

  /* ───────── ص۱۷۹ فعالیت ۴: مثال‌های سی‌سی ───────── */
  function iconBottle(p, col) { var c = g(p); K.rr(c, -14, -30, 28, 34, 5, col, '#5c3d1e', 2); K.rr(c, -6, -40, 12, 10, 2, col, '#5c3d1e', 2); K.rr(c, -10, -22, 20, 12, 3, 'rgba(255,255,255,.9)', 'none'); op(c, 0); return c; }
  function iconGear(p) { var c = g(p); for (var i = 0; i < 8; i++) S(c, 'rect', { x: -3.5, y: -22, width: 7, height: 8, fill: '#495057', transform: 'rotate(' + i * 45 + ')' });
    S(c, 'circle', { r: 15, fill: '#868e96', stroke: '#343a40', 'stroke-width': 2.5 }); S(c, 'circle', { r: 5, fill: '#343a40' }); op(c, 0); return c; }
  function iconSyringe(p) { var c = g(p); K.rr(c, -26, -7, 34, 14, 3, 'rgba(255,255,255,.85)', '#495057', 2); S(c, 'line', { x1: 8, y1: 0, x2: 22, y2: 0, stroke: '#495057', 'stroke-width': 3 }); S(c, 'line', { x1: -18, y1: -7, x2: -18, y2: 7, stroke: '#495057', 'stroke-width': 2 });
    S(c, 'line', { x1: -38, y1: 0, x2: -26, y2: 0, stroke: '#868e96', 'stroke-width': 6 }); for (var i = 0; i < 3; i++) S(c, 'line', { x1: -14 + i * 8, y1: -7, x2: -14 + i * 8, y2: -3, stroke: '#1971c2', 'stroke-width': 1.6 }); op(c, 0); return c; }
  A.ccuse = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['سی‌سی کجاها؟', 0, W(0, 'مثال‌هایی بزنید')]], gap: 320, cs: 20 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    var cards = [K.card(L, L, 190, 210, { fill: '#fff', stroke: PNK }), K.card(L, L, 190, 210, { fill: '#fff', stroke: ORA }), K.card(L, L, 190, 210, { fill: '#fff', stroke: BLUE })];
    var b1 = iconBottle(cards[0], 'rgba(250,162,193,.9)'), g1 = iconGear(cards[1]), s1 = iconSyringe(cards[2]);
    var t1 = pc(sv, L, 'شربت و دارو', PNK, '#fff0f6', 17), t2 = pc(sv, L, 'موتور ماشین', ORA, '#fff4e6', 17), t3 = pc(sv, L, 'سرنگ و قطره‌چکان', BLUE, '#e7f5ff', 17);
    var d1 = pc(sv, L, 'هر بار ۵ سی‌سی', PNK, '#fff', 16), d2 = eqc(sv, L, 'موتور ۲۰۰۰ سی‌سی', ORA, 16), d3 = pc(sv, L, '۲ ، ۵ ، ۱۰ سی‌سی', BLUE, '#fff', 16);
    var rule = pc(sv, L, 'سی‌سی: واحد مقدارهای کم', PUR, '#f3f0ff', 20), tk = tick(L, .9);
    var CA = CS(sv, L, []);
    var XS = [150, 380, 610];
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      var oA = 1;
      var a1 = p(1, 'شربت و دارو', .4), a2 = p(2, 'موتور ماشین', .4), a3 = p(3, 'سرنگ و قطره', .4);
      cards.forEach(function (cd, i) { var a = [a1, a2, a3][i]; at(cd, XS[i], 300, .7 + .3 * eo(a)); op(cd, a > 0 ? cl(a * 2) : 0); });
      op(b1, a1); at(b1, 0, -22); op(g1, a2); at(g1, 0, -14); op(s1, a3); at(s1, 0, -8);
      chipAt(t1, XS[0], 340, a1); chipAt(t2, XS[1], 340, a2); chipAt(t3, XS[2], 340, a3);
      chipAt(d1, XS[0], 384, p(1, 'پنج سی‌سی', .55) * a1);
      chipAt(d2, XS[1], 384, p(2, 'دو هزار سی‌سی', .55) * a2);
      chipAt(d3, XS[2], 384, p(3, 'ده سی‌سی', .55) * a3);
      chipAt(rule, 380, 460, p(4, 'مقدارهای کم', .45) * oA);
      put(tk, 380, 500, p(4, 'سخت بود', .6) * oA);
      CA.draw(p); thk(x, shw, 620, 160);
      bAt(bs, 380, 460, t, x, 4, W(4, 'سخت بود'));
    };
  };

  /* ───────── ص۱۷۹ کار در کلاس ۱: آکواریوم سعید ───────── */
  A.kk1 = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['ظرف ۲۰ × ۲۰ × ۲۰', 0, W(0, 'مکعب مستطیل')], ['آکواریوم ۴۰ لیتری', 0, W(0, 'آکواریوم')]], gap: 300, cs: 20 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    var O = [250, 390], s2 = 13;
    var bx = boxE(L, PAL.p, 2.5);
    var d1 = dim(sv, L, '۲۰', PUR), d2 = dim(sv, L, '۲۰', PUR), d3 = dim(sv, L, '۲۰', PUR);
    var e1 = eqc(sv, L, '۲۰ × ۲۰ = ۴۰۰', GRN, 20), e2 = eqc(sv, L, '۴۰۰ × ۲۰ = ۸۰۰۰', ORA, 21);
    var nR = nl(L, '۰', ORA, 30);
    /* ظرف ۸ لیتری که پر می‌شود */
    var jug = g(L); K.rr(jug, -34, -78, 68, 78, 8, 'rgba(255,255,255,.6)', '#1864ab', 2.5);
    var jugW = S(L, 'rect', { fill: WATER, rx: 4 });
    var jugL = pc(sv, L, 'ظرف ۸ لیتری', BLUE, '#fff', 15), jug8 = eqc(sv, L, '۸۰۰۰ سی‌سی = ۸ لیتر', TEAL, 19);
    /* آکواریوم ۴۰ لیتری و ۵ بار پر کردن */
    var AQ = aquaE(sv, L, 190, 130, 5);
    var aqL = pc(sv, L, 'آکواریوم ۴۰ لیتری', '#1864ab', '#e7f5ff', 16);
    var nb = nl(L, '۰', TEAL, 24), barL = pc(sv, L, 'بار', TEAL, '#fff', 16);
    var e3 = eqc(sv, L, '۴۰ ÷ ۸ = ۵', PUR, 21);
    var aA = pc(sv, L, 'الف: گنجایش ظرف ۸ لیتر', TEAL, '#ebfbee', 18), aB = pc(sv, L, 'ب: ۵ بار', ORA, '#fff4e6', 19), tkA = tick(L, .85), tkB = tick(L, .85);
    var CA = CS(sv, L, [
      { t: 'گنجایش = طول × عرض × ارتفاع', i: 1, n: 'مثل حجم عمل می‌کنیم', x: 250, y: 110, c: PUR, r: 1 },
      { t: 'هر لیتر، هزار سی‌سی', i: 2, n: 'یادمان هست', x: 250, y: 145, c: BLUE, r: 1 }
    ]);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      var oA = 1;
      /* مکعب ۲۰×۲۰×۲۰ با سه اندازه */
      var aCub = p(1, 'طول ضرب در عرض', .4) * oA;
      bx.set(aCub, prj(O, s2), 0, 0, 0, 8 * eio(aCub) + .01, 8 * eio(aCub) + .01, 8 * eio(aCub) + .01, p(1, 'چهارصد', .5) * oA, oA);
      var pr = prj(O, s2);
      d1.set(p(1, 'بیست ضرب در بیست', .45) * oA, pr(0, 0, 0), pr(8, 0, 0), -24, oA);
      d2.set(p(1, 'بیست ضرب در بیست', .45) * oA, pr(8, 0, 0), pr(8, 8, 0), 26, oA);
      d3.set(p(1, 'ضرب در ارتفاع', .5) * oA, pr(0, 0, 0), pr(0, 0, 8), -30, oA);
      var u1 = p(1, 'بیست ضرب در بیست', .8), u2 = p(1, 'هشت‌هزار', .6);
      chipAt(e1, 250, 130, u1 * oA);
      chipAt(e2, 250, 168, u2 * oA);
      cnt(nR, u2, 0, 8000); put(nR, 250, 205, (u2 > 0 ? 1 : 0) * oA);
      /* تبدیل به لیتر + ظرف ۸ لیتری */
      var oB = 1, aC = p(2, 'یعنی هشت لیتر', .5);
      at(jug, 250, 470); op(jug, aC); var jw = eio(aC) * 60;
      jugW.setAttribute('x', 250 - 30); jugW.setAttribute('y', 470 - 4 - jw); jugW.setAttribute('width', 60); jugW.setAttribute('height', jw); op(jugW, aC);
      chipAt(jugL, 250, 492, aC); chipAt(jug8, 250, 240, p(2, 'هشت لیتر است', .55) * oB);
      /* آکواریوم: ۵ بار */
      var oC = 1;
      at(AQ.g, 600, 440); AQ.set(p(3, '۴۰ لیتر', .4) * oC, cl(p(3, 'می‌شود پنج', .85)), 5 * cl(p(3, 'می‌شود پنج', .9)), t, oC);
      chipAt(aqL, 600, 300, p(3, '۴۰ لیتر', .5) * oC);
      var u5 = p(3, 'می‌شود پنج', .7);
      cnt(nb, u5, 0, 5); put(nb, 600, 340, (u5 > 0 ? 1 : 0) * oC); chipAt(barL, 600, 340, (u5 > 0 ? 1 : 0) * oC);
      chipAt(e3, 600, 210, p(3, 'می‌شود پنج', .55) * oC);
      chipAt(aA, 420, 130, p(2, 'گنجایش ظرف هشت لیتر است', .5) * oB * oC);
      put(tkA, 420, 158, p(2, 'گنجایش ظرف هشت لیتر است', .7) * oB * oC);
      chipAt(aB, 420, 195, p(4, 'پنج بار ظرف', .5) * oC);
      put(tkB, 420, 223, p(4, 'پنج بار ظرف', .7) * oC);
      CA.draw(p); thk(x, shw, 620, 120);
      bAt(bs, 420, 195, t, x, 4, W(4, 'پر کند'));
    };
  };

  /* ───────── ص۱۷۹ کار در کلاس ۲: سنگ در استوانه ───────── */
  A.displace = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['دو استوانهٔ مدرج', 0, W(0, 'نشان می‌دهد')], ['کدام فرق دارد؟', 0, W(0, 'نشان می‌دهد')]], gap: 300, cs: 20 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    var LB = ['۵۰', '۴۰', '۳۰', '۲۰', '۱۰'];
    var C1 = cylE(L, 90, 210, 5, LB), C2 = cylE(L, 90, 210, 5, LB);
    var ST1 = stoneE(L, 1.6), SPL = splash(L);
    var l1 = pc(sv, L, 'فقط آب', BLUE, '#fff', 16), l2 = pc(sv, L, 'آب + سنگ', ORA, '#fff4e6', 16);
    var lv1 = eqc(sv, L, '۳۰', BLUE, 19), lv2 = eqc(sv, L, '۴۰', ORA, 19);
    var diff = eqc(sv, L, '۴۰ − ۳۰ = ۱۰', RED, 22), stL = pc(sv, L, 'حجم سنگ: ۱۰ سی‌سی', RED, '#fff0f6', 19);
    var way = pc(sv, L, 'روش جابه‌جایی آب', TEAL, '#ebfbee', 20), tk = tick(L, .9);
    var warns = [pc(sv, L, 'قند: در آب حل می‌شود', ORA, '#fff', 15), pc(sv, L, 'اسفنج: آب را می‌خورد', ORA, '#fff', 15), pc(sv, L, 'جسم بزرگ: جا نمی‌شود', ORA, '#fff', 15)];
    var not = pc(sv, L, 'همیشه مناسب نیست!', RED, '#fff0f6', 20);
    var CA = CS(sv, L, [
      { t: 'سنگ آب را بالا هُل می‌دهد', i: 2, n: 'هُل داده', x: 380, y: 120, c: ORA, r: 1 },
      { t: 'اختلاف سطح آب = حجم سنگ', i: 2, n: 'برابر حجم سنگ', x: 380, y: 155, c: RED, r: 1 }
    ]);
    var XS = [230, 530];
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      var oA = 1;
      at(C1.g, XS[0], 430); C1.set(p(1, 'روی عدد سی', .4) * oA, .5, oA);
      at(C2.g, XS[1], 430); C2.set(p(1, 'یک سنگ هم', .4) * oA, .5, oA);
      chipAt(l1, XS[0], 200, p(1, 'فقط آب داریم', .5) * oA);
      chipAt(lv1, XS[0] + 66, 430 - 105, p(1, 'روی عدد سی', .55) * oA);
      /* سنگ می‌افتد؛ سطح آب از ۳۰ به ۴۰ */
      var aS = p(1, 'یک سنگ هم', .6), uR = cl(p(1, 'روی چهل', .8));
      at(ST1.g, XS[1], 430); ST1.set(cl((aS - .5) / .5), XS[1], lerp(180, 400, eio(aS)), oA);
      C2.set(oA, lerp(.5, .667, uR), oA);
      SPL.set(cl((aS - .75) / .25), XS[1], 430 - 140 * .667, t, oA);
      chipAt(l2, XS[1], 200, p(1, 'یک سنگ هم', .5) * oA);
      chipAt(lv2, XS[1] + 66, 430 - 140, uR * oA);
      /* اختلاف = حجم سنگ */
      var oB = 1;
      chipAt(diff, 380, 200, p(2, 'چهل منهای سی، ده', .5) * oB);
      chipAt(stL, 380, 240, p(2, 'حجم سنگ ده', .55) * oB);
      chipAt(way, 380, 300, p(3, 'روش جابه‌جایی آب', .45) * oB);
      put(tk, 380, 342, p(3, 'راه خوبی است', .55) * oB);
      /* ولی همیشه مناسب نیست */
      var oC = 1 - 0, wA = p(4, 'حل شود', .5);
      chipAt(not, 380, 130, p(4, 'همیشه مناسب نیست', .4));
      chipAt(warns[0], 175, 470, wA);
      chipAt(warns[1], 380, 470, p(4, 'آب را بخورد', .5));
      chipAt(warns[2], 585, 470, p(4, 'جا نشود', .5));
      CA.draw(p); thk(x, shw, 380, 380);
      bAt(bs, 380, 300, t, x, 4, W(4, 'راه‌های دیگری'));
    };
  };

  /* ───────── ص۱۸۰ تمرین ۳: جدول تبدیل ───────── */
  A.table = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['۳ ستون', 0, W(0, 'سه ستون')], ['۵ سطر', 0, W(0, 'جاهای خالی')]], gap: 240, cs: 20 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    var cols = [[200, 210], [440, 210], [660, 200]], ys = [225, 268, 311, 354, 397, 440], h = 36;
    var tb = tbl(L, cols, ys, h, '#ffa8a8');
    var head = ['لیتر (اعشاری)', 'لیتر (کسری)', 'سانتی‌متر مکعب'].map(function (s3, i) { return pc(sv, L, s3, '#c92a2a', '#ffd8a8', 16); });
    var cells = [
      ['۰/۵', '۱/۲', '۵۰۰'],
      ['۰/۲۵', '۱/۴', '۲۵۰'],
      ['۰/۷۵', '۳/۴', '۷۵۰'],
      ['۲/۵', '۲ و ۱/۲', '۲۵۰۰'],
      ['۰/۲۵', '۱/۴', '۲۵۰']
    ];
    var CE = [];
    cells.forEach(function (row, r) { row.forEach(function (s3, cI) { CE.push({ e: T(L, cols[cI][0], ys[r + 1], s3, { size: 22, w: 900, fill: r === 0 ? '#e03131' : INK, ltr: true }), r: r, cI: cI, x: cols[cI][0], y: ys[r + 1] }); }); });
    CE.forEach(function (q) { op(q.e, 0); });
    var hi = halo(L, GOLD, 8);
    var jug = g(L); K.rr(jug, -40, -110, 80, 110, 10, 'rgba(255,255,255,.7)', '#7048e8', 2.5);
    var marks = [pc(sv, L, '۱ لیتر = ۱۰۰۰', PUR, '#fff', 13), pc(sv, L, '۳/۴ = ۷۵۰', PUR, '#fff', 13), pc(sv, L, '۱/۲ = ۵۰۰', PUR, '#fff', 13), pc(sv, L, '۱/۴ = ۲۵۰', PUR, '#fff', 13)];
    var jugL = pc(sv, L, 'مدرج‌رخ', PUR, '#f3f0ff', 15);
    var rule = pc(sv, L, 'هر لیتر = ۱۰۰۰ سی‌سی', ORA, '#fff4e6', 19);
    var CA = CS(sv, L, [
      { t: 'راز جدول: هر لیتر، هزار سی‌سی', i: 1, n: 'یاد بگیریم', x: 380, y: 105, c: ORA, r: 1 }
    ]);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      var oA = 1;
      op(tb, oA);
      head.forEach(function (e2, i) { chipAt(e2, cols[i][0], ys[0], P(0, W(0, 'سه ستون'), .7) * oA); });
      /* نمونه (سطر اول) با کتاب */
      CE.forEach(function (q) { if (q.r === 0) put(q.e, q.x, q.y, P(1, W(1, 'نصفِ هزار'), .6) * oA); });
      chipAt(rule, 380, 105, p(1, 0, .45) * oA);
      /* سطرها یکی‌یکی */
      var rows = [[2, '۰/۲۵', W(2, 'یک‌چهارمِ هزار')], [3, '۳/۴', W(3, 'سه‌چهارمِ هزار')], [4, '۲۵۰۰', W(4, 'دو و یک‌دوّم')], [5, '۱/۴', W(5, 'دویست و پنجاه سانتی')]];
      var hlR = -1;
      rows.forEach(function (q, k) {
        var u = p(k + 2, 0, .55);
        cells[k + 1].forEach(function (s3, cI) { put(CE[(k + 1) * 3 + cI].e, cols[cI][0], ys[k + 2], u * oA); });
        if (u > 0 && u < 1) hlR = k;
        if (hlR === k) { var y2 = ys[k + 2]; haloSet(hi, 'M' + f2([90, y2 - 20]) + ' L' + f2([770, y2 - 20]) + ' L' + f2([770, y2 + 20]) + ' L' + f2([90, y2 + 20]) + ' Z', .8); } else if (hlR < 0) haloSet(hi, 'M0 0', 0);
      });
      if (p(5, 0, .5) > 0) haloSet(hi, 'M0 0', 0);
      /* مدرج‌رخ: تیک‌ها با عدد */
      var oB = 1 - 0, jA = p(5, 'مدرج‌رخ', .5);
      at(jug, 70, 480); op(jug, jA);
 
      marks.forEach(function (m, i) { chipAt(m, 70 + 76, 480 - 110 + 22 + i * 26, p(5, ['علامت‌های یک‌چهارم', 'سه‌چهارم', 'یک‌دوّم', 'یک لیتر هم هست'][i], .5) * jA); });
      chipAt(jugL, 70, 496, jA);
      CA.draw(p); thk(x, shw, 380, 480);
      bAt(bs, 380, 105, t, x, 5, W(5, 'نشان می‌دهد'));
    };
  };

  /* ───────── ص۱۸۰ تمرین ۴: پاکت‌های شیر ───────── */
  A.milk = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['پاکت یک‌لیتری: ۳۵۰ تومان', 0, W(0, '۳۵۰')], ['پاکت ۲۵۰ میلی‌لیتری: ۷۰۰ تومان', 0, W(0, '۷۰۰')]], gap: 340, cs: 18 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    var BIG = cartonE(L, 74, 120, { lbl: '۱ لیتر', col: '#d0ebff' }), SM = cartonE(L, 56, 84, { lbl: '۲۵۰ میلی‌لیتر', fs: 13, col: '#ffdeeb' });
    var prB = eqc(sv, L, '۳۵۰ تومان', GRN, 18), prS = eqc(sv, L, '۷۰۰ تومان', RED, 18);
    var e1 = eqc(sv, L, '۱ لیتر = ۱۰۰۰ میلی‌لیتر', BLUE, 19), e2 = eqc(sv, L, '۱۰۰۰ ÷ ۲۵۰ = ۴', PUR, 22);
    var c4 = pc(sv, L, '۴ برابر', PUR, '#f3f0ff', 20);
    var SM4 = []; for (var i = 0; i < 4; i++) SM4.push(cartonE(L, 40, 58, { col: '#ffdeeb' }));
    var e3 = eqc(sv, L, '۴ × ۷۰۰ = ۲۸۰۰ تومان', RED, 18), vs = eqc(sv, L, '۳۵۰ تومان', GRN, 18);
    var ans = pc(sv, L, 'پاکت بزرگ خیلی به‌صرفه‌تر است', GRN, '#ebfbee', 19);
    var BIG2 = cartonE(L, 74, 120, { lbl: '۱ لیتر', col: '#d0ebff' });
    var e6 = eqc(sv, L, '۲ × ۳۵۰ = ۷۰۰ تومان', GRN, 18), e7 = eqc(sv, L, '۲ لیتر و نیم لیتر = ۲/۵ لیتر', GRN, 17);
    var a7 = pc(sv, L, 'با ۷۰۰ تومان: دو لیتر شیر', TEAL, '#ebfbee', 18), tkA = tick(L, .85), tkB = tick(L, .85), tkC = tick(L, .85), tkD = tick(L, .85);
    var CA = CS(sv, L, [
      { t: 'هر دو را به میلی‌لیتر بیاور', i: 1, n: 'هزار میلی‌لیتر', x: 380, y: 105, c: BLUE, r: 1 },
      { t: 'پ: ۲/۵ لیتر شیر لازم دارد', i: 5, n: '۲/۵ لیتر', x: 640, y: 130, c: ORA, r: 1 }
    ]);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      var oA = 1;   /* پاکت‌ها بازیگر همهٔ بخش‌ها هستند */
      at(BIG.g, 170, 330); BIG.set(p(0, '۳۵۰', .5) * oA, oA);
      at(SM.g, 520, 345); SM.set(p(0, '۷۰۰', .5) * oA, oA);
      chipAt(prB, 170, 418, p(0, '۳۵۰', .55) * oA); chipAt(prS, 520, 405, p(0, '۷۰۰', .55) * oA);
      /* تبدیل و تقسیم: ۴ برابر */
      var oB = 1 - p(3, 0, .5);
      chipAt(e1, 380, 110, p(1, 'هزار میلی‌لیتر', .45) * oB);
      chipAt(e2, 380, 150, p(1, 'می‌شود چهار', .55) * oB);
      chipAt(c4, 380, 192, p(2, 'چهار برابر', .5) * oB);
      put(tkA, 380, 224, p(2, 'چهار برابر', .7) * oB);
      /* ب: چهار کوچک در برابر یک بزرگ */
      var oC = 1, a4 = p(3, 'چهار تا پاکت کوچک', .5);
      for (i = 0; i < 4; i++) { SM4[i].set(a4, oC); at(SM4[i].g, 170 + i * 46, 480); }
      chipAt(e3, 380, 430, p(3, 'دو هزار و هشتصد', .55) * oC);
      chipAt(vs, 600, 430, p(3, 'سیصد و پنجاه تومان', .55) * oC);
      chipAt(ans, 490, 360, p(4, 'به‌صرفه‌تر', .5) * oC);
      put(tkB, 490, 392, p(4, 'به‌صرفه‌تر', .7) * oC);
      /* پ و ت: با ۷۰۰ تومان چه بخریم؟ */
      var oD = 1;

      var aS2 = p(6, 'دو پاکت بزرگ می‌خرد', .5);
      if (aS2 > 0) at(BIG.g, 170, 330, 1 + .08 * glow(aS2));
      BIG2.set(aS2 > 0 ? 1 : 0, cl(aS2 * 2));
      if (aS2 > 0) at(BIG2.g, 255, 330);
      chipAt(e6, 212, 432, aS2);
      chipAt(a7, 640, 180, aS2);
      put(tkC, 640, 212, p(6, 'خیلی بهتر است', .6));
      var aF = p(7, 'دو پاکت کوچک', .5);
      if (aF > 0 || aS2 > 0) {
        SM4[0].set(cl(aF * 2), cl(aF * 2)); at(SM4[0].g, 560, 345);
        SM4[1].set(cl(aF * 2 - 1), cl(aF * 2 - 1)); at(SM4[1].g, 608, 345);
      }
      chipAt(e7, 640, 252, p(7, 'دو و پنج‌دهم لیتر', .55));
      put(tkD, 640, 286, p(7, 'همان ۲/۵', .6));
      CA.draw(p); thk(x, shw, 380, 270);
      bAt(bs, 490, 360, t, x, 4, W(4, 'قیمت خیلی کمتر'));
    };
  };

  /* ───────── ص۱۸۱ تمرین ۱: واحد مناسب ───────── */
  function iconPlant(p) { var c = g(p); S(c, 'path', { d: 'M-16 0 L16 0 L12 18 L-12 18 Z', fill: '#e8590c', stroke: '#c2410c', 'stroke-width': 2 });
    S(c, 'path', { d: 'M0 -2 Q-14 -14 -6 -26 Q0 -20 0 -12 Q2 -22 8 -26 Q14 -14 0 -2 Z', fill: '#40c057', stroke: '#2b8a3e', 'stroke-width': 1.5 }); op(c, 0); return c; }
  A.unit = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['چه ماده‌ای؟ چه واحدی؟', 0, W(0, 'چه واحدی')]], gap: 320, cs: 20 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    var cards = [K.card(L, L, 170, 190, { fill: '#fff', stroke: BLUE }), K.card(L, L, 170, 190, { fill: '#fff', stroke: PNK }), K.card(L, L, 170, 190, { fill: '#fff', stroke: GRN }), K.card(L, L, 170, 190, { fill: '#fff', stroke: ORA })];
    var aq = aquaE(sv, cards[0], 90, 64, 3), sp2 = iconBottle(cards[1], 'rgba(250,162,193,.9)'), pl = iconPlant(cards[2]), gl3 = g(cards[3]);
    K.rr(gl3, -18, -30, 36, 34, 6, 'rgba(116,192,252,.7)', '#1864ab', 2.5);
    var names = [pc(sv, L, 'آب یک آکواریوم', BLUE, '#e7f5ff', 16), pc(sv, L, 'شربتِ هر وعده', PNK, '#fff0f6', 16), pc(sv, L, 'آب گلدان', GRN, '#ebfbee', 16), pc(sv, L, 'آبِ طول روز', ORA, '#fff4e6', 16)];
    var ans = [pc(sv, L, 'لیتر', BLUE, '#fff', 21), pc(sv, L, 'سی‌سی', PNK, '#fff', 21), pc(sv, L, 'لیتر', GRN, '#fff', 21), pc(sv, L, 'لیتر', ORA, '#fff', 21)];
    var tks = [tick(L, .7), tick(L, .7), tick(L, .7), tick(L, .7)];
    var rule = pc(sv, L, 'مقدار زیاد: لیتر ، مقدار کم: سی‌سی', PUR, '#f3f0ff', 20), tk = tick(L, .9);
    var CA = CS(sv, L, []);
    var XS = [140, 325, 510, 695];
    var SHOW = [1, 2, 3, 3];
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      var oA = 1;
      cards.forEach(function (cd, i) { var a = p(SHOW[i], 0, .5) * oA; at(cd, XS[i], 290, .7 + .3 * eo(a)); op(cd, a > 0 ? cl(a * 2) : 0); });
      at(aq.g, 0, -34); aq.set(p(1, 0, .5) * oA, .8, 3, t, oA);
      op(sp2, p(2, 0, .5) * oA); at(sp2, 0, -14);
      op(pl, p(3, 0, .5) * oA); at(pl, 0, -14);
      op(gl3, p(3, 'آبِ در طول روز', .5) * oA); at(gl3, 0, -14);
      names.forEach(function (n2, i) { chipAt(n2, XS[i], 360, p(SHOW[i], 0, .6) * oA); });
      var an = [p(1, 'پس لیتر', .5), p(2, 'پس سی‌سی', .5), p(3, 'می‌گوییم', .6), p(3, 'یا بیشتر است', .6)];
      ans.forEach(function (a2, i) { chipAt(a2, XS[i], 408, an[i] * oA); put(tks[i], XS[i], 408, an[i] * oA); });
      chipAt(rule, 380, 480, p(4, 'کیلوگرم', .45) * oA);
      put(tk, 380, 516, p(4, 'بگوییم', .6) * oA);
      CA.draw(p); thk(x, shw, 620, 150);
      bAt(bs, 380, 480, t, x, 4, W(4, 'بگوییم'));
    };
  };

  /* ───────── ص۱۸۱ تمرین ۲: کدام بیشتر؟ ───────── */
  A.compare = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['۱/۲۵ لیتر', 0, W(0, 'بیست و پنج صدم')], ['۱ و ۱/۳ لیتر', 0, W(0, 'یک‌سوم')], ['۱۲۷۵ سی‌سی', 0, W(0, 'دویست و هفتاد و پنج')]], gap: 240, cs: 19 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    var cols = [PNK, ORA, GRN], XS = [170, 400, 630];
    var boxes = cols.map(function (cI, i) { var cd = K.card(L, L, 190, 92, { fill: '#fff', stroke: cI }); return cd; });
    var vals = ['۱/۲۵ لیتر', '۱ و ۱/۳ لیتر', '۱۲۷۵ سی‌سی'];
    var vt = vals.map(function (s3, i) { return T(L, 0, 0, s3, { size: 22, w: 900, fill: cols[i], ltr: true }); });
    /* تبدیل به سی‌سی */
    var cc = ['۱۲۵۰ سی‌سی', '≈ ۱۳۳۳ سی‌سی', '۱۲۷۵ سی‌سی'];
    var ccs = cc.map(function (s3, i) { return eqc(sv, L, s3, cols[i], 18); });
    /* میله‌های مقایسه */
    var bars = [], bL = [190, 220, 205], BASE = 470, MAXH = 130;
    for (var i = 0; i < 3; i++) { var e2 = S(L, 'rect', { fill: cols[i], rx: 6, opacity: .85 }); op(e2, 0); bars.push(e2); }
    var tk = tick(L, .9);
    var ans = pc(sv, L, '۱ و ۱/۳ لیتر از همه بیشتر است', GRN, '#ebfbee', 20);
    var CA = CS(sv, L, [
      { t: 'همه را به سی‌سی بیاور', i: 1, n: 'دویست و پنجاه سی‌سی', x: 380, y: 105, c: ORA, r: 1 }
    ]);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      var oA = 1;
      boxes.forEach(function (cd, i) { at(cd, XS[i], 175, .8 + .2 * eo(P(0, 0, .6))); op(cd, P(0, 0, .6) * 3 * oA); });
      vt.forEach(function (e2, i) { at(e2, XS[i], 175); op(e2, P(0, 0, .6) * 3 * oA); });
      var conv = [p(1, 'هزار و دویست و پنجاه', .55), p(2, 'هزار و سیصد و سی و سه', .55), p(3, 'لازم نیست تبدیلش', .55)];
      ccs.forEach(function (e2, i) { chipAt(e2, XS[i], 240, conv[i] * oA); });
      /* میله‌ها با ارتفاع واقعی */
      var heights = [95, 110, 100], hs = [0, 0, 0];
      var aB = p(4, 'حالا مقایسه می‌کنیم', .5), uB = p(4, 'از همه بیشتر', .8);
      for (i = 0; i < 3; i++) { hs[i] = heights[i] * cl(uB * 3 - i * .5); var e3 = bars[i];
        e3.setAttribute('x', XS[i] - 45); e3.setAttribute('y', BASE - hs[i]); e3.setAttribute('width', 90); e3.setAttribute('height', Math.max(1, hs[i])); op(e3, cl(aB * 3) * oA); }
      var tkA = cl(uB * 3 - 1.4);
      put(tk, 400, BASE - heights[1] - 34, tkA * oA);
      chipAt(ans, 400, 300, p(4, 'یک و یک‌سوم لیتر از همه بیشتر', .5) * oA);
      CA.draw(p); thk(x, shw, 620, 130);
      bAt(bs, 400, 300, t, x, 4, W(4, 'بیشتر است'));
    };
  };

  /* ───────── ص۱۸۱ تمرین ۳: حجم با استوانه ───────── */
  A.cylinders = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['۶ پر + مدرج‌رخ', 0, W(0, 'استوانه‌های هم‌اندازه')], ['عدد مخلوط و اعشاری', 0, W(0, 'عدد مخلوط')]], gap: 290, cs: 19 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    var FULL = [], i; for (i = 0; i < 6; i++) FULL.push(glassE(L, 62, 100, { bottom: 1 }));
    var MG = cylE(L, 58, 104, 3, ['۳/۴', '۱/۲', '۱/۴']);
    var nums = []; for (i = 0; i < 6; i++) nums.push(nl(L, String(i + 1), TEAL, 20));
    var brk = ln(L, PUR, 3.5);
    var c6 = nl(L, '۰', TEAL, 30), cq = eqc(sv, L, '۶ و ۱/۴', PUR, 24), cd = eqc(sv, L, '۶/۲۵', ORA, 24);
    var eq = eqc(sv, L, '۶ و ۱/۴ = ۶/۲۵', GRN, 21);
    var a1 = pc(sv, L, 'مخلوط: ۶ و ۱/۴', PUR, '#f3f0ff', 19), a2 = pc(sv, L, 'اعشاری: ۶/۲۵', ORA, '#fff4e6', 19);
    var tkA = tick(L, .85), tkB = tick(L, .85);
    var CA = CS(sv, L, [
      { t: '۶ استوانهٔ کامل', i: 1, n: 'شش استوانهٔ کامل', x: 380, y: 105, c: TEAL, r: 1 },
      { t: 'آب تا اولین درجه: ۱/۴', i: 1, n: 'درجهٔ اول', x: 380, y: 140, c: ORA, r: 1 }
    ]);
    var XS = [90, 165, 240, 315, 390, 465];
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      var oA = 1;
      var aC = p(1, 'شمارش می‌کنیم', .5), uF = cl(p(1, 'یک‌چهارم استوانه', .8));
      for (i = 0; i < 6; i++) { var u = cl(aC * 6 - i); FULL[i].set(oA, u >= .12 ? 1 : u, 0, oA); at(FULL[i].g, XS[i], 300); put(nums[i], XS[i], 300 + 66, u >= 1 ? oA : 0); }
      at(MG.g, 590, 300); MG.set(oA, lerp(0, .25, uF), oA);
      var uB = p(2, 'شش استوانه و یک‌چهارم', .5);
      lnSet(brk, uB * oA, 60, 196, 620, 196);
      cnt(c6, cl(uF * 6 + uB * .4), 0, 6, ' و ۱/۴'); put(c6, 380, 170, (uB > 0 ? 1 : 0) * oA);
      chipAt(cq, 380, 205, p(2, 'شش و یک‌چهارم استوانه', .55) * oA * (1 - p(4, 0, .3)));
      var uD = p(3, 'بیست و پنج صدم', .5), oB = 1;
      chipAt(cd, 380, 205, uD * oB);
      chipAt(eq, 380, 258, p(4, 'واحد اعشاری', .5) * oB);
      chipAt(a1, 300, 460, p(4, 'مخلوط و', .5) * oB);
      chipAt(a2, 490, 460, p(3, 'عدد اعشاری ۶/۲۵', .5) * oB);
      put(tkA, 300, 492, p(4, 'مخلوط و', .7) * oB); put(tkB, 490, 492, p(4, 'مخلوط و', .7) * oB);
      CA.draw(p); thk(x, shw, 620, 130);
      bAt(bs, 380, 258, t, x, 4, W(4, 'واحد اعشاری'));
    };
  };

  /* ───────── ص۱۸۱ تمرین ۴: شربت جشن ───────── */
  A.party = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['هر لیوان: ۲۰۰ سی‌سی', 0, W(0, '۲۰۰ سی‌سی')], ['۲۵ دانش‌آموز', 0, W(0, '۲۵ نفر')]], gap: 300, cs: 19 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    var GLS = [], i; for (i = 0; i < 25; i++) GLS.push(glassE(L, 30, 36, { col: 'rgba(250,162,193,.85)' }));
    var cntN = nl(L, '۰', PNK, 26);
    var e1 = eqc(sv, L, '۲۵ × ۲۰۰ = ۵۰۰۰ سی‌سی', PNK, 21);
    var BOWL = bowlE(L, 260, 110, { col: 'rgba(250,162,193,.85)' });
    var marks = [pc(sv, L, '۱۰۰۰ = ۱ لیتر', PUR, '#fff', 13), pc(sv, L, '۲۵۰۰', PUR, '#fff', 13), pc(sv, L, '۴۰۰۰', PUR, '#fff', 13), pc(sv, L, '۵۰۰۰ = ۵ لیتر', GRN, '#fff', 14)];
    var e2 = eqc(sv, L, '۵۰۰۰ ÷ ۱۰۰۰ = ۵ لیتر', GRN, 21);
    var ans = pc(sv, L, 'ظرف ۵ لیتری', GRN, '#ebfbee', 21), tk = tick(L, .9);
    var CA = CS(sv, L, [
      { t: 'اول کل شربت به سی‌سی، بعد لیتر', i: 1, n: 'پنج‌هزار سی‌سی', x: 380, y: 105, c: PNK, r: 1 }
    ]);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      var oA = 1;
      var aG = p(1, 'بیست و پنج ضرب در دویست', .5), uG = cl(p(1, 'پنج‌هزار', .8));
      var n = 0;
      for (i = 0; i < 25; i++) { var u = cl(uG * 25 - i); GLS[i].set(oA, u >= .12 ? 1 : u, 0, oA); at(GLS[i].g, 105 + (i % 5) * 52, 210 + Math.floor(i / 5) * 44); if (u >= 1) n++; }
      cnt(cntN, uG, 0, 25); put(cntN, 380, 452, (uG > 0 ? 1 : 0) * oA);
      chipAt(e1, 380, 110, p(1, 'کل شربت پنج‌هزار', .55) * oA);
      /* کاسهٔ بزرگ: سطح شربت تا ۵ لیتر */
      var oB = 1, aW = p(2, 'می‌شود پنج', .6);
      at(BOWL.g, 560, 420); BOWL.set(oB, aW, oB);
      marks.forEach(function (m, i2) { chipAt(m, 560 - 92, 420 - 20 - i2 * 24, cl(aW * 4 - i2) * oB); });
      chipAt(e2, 560, 200, p(2, 'ظرف ۵ لیتری نیاز', .55) * oB);
      chipAt(ans, 380, 480, p(3, 'پارچ‌های پنج', .5) * oB);
      put(tk, 380, 514, p(3, 'گنجایش داشته باشد', .6) * oB);
      CA.draw(p); thk(x, shw, 620, 130);
      bAt(bs, 380, 480, t, x, 3, W(3, 'پنج‌لیتری'));
    };
  };

  /* ───────── ص۱۸۱ تمرین ۵: آکواریوم‌ها ───────── */
  A.fish = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['آکواریوم ۱۵۰ لیتری: ۱۵ ماهی', 0, W(0, '۱۵ ماهی')], ['آکواریوم ۵۰ لیتری: ؟', 0, W(0, '۵۰ لیتری')]], gap: 300, cs: 18 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    var A1 = aquaE(sv, L, 250, 150, 15), A2 = aquaE(sv, L, 210, 130, 5);
    var l1 = pc(sv, L, '۱۵۰ لیتری', BLUE, '#e7f5ff', 17), l2 = pc(sv, L, '۵۰ لیتری پدر متین', ORA, '#fff4e6', 17);
    var e1 = eqc(sv, L, '۱۵۰ ÷ ۱۵ = ۱۰ لیتر', GRN, 20), per = pc(sv, L, 'آبِ هر ماهی: ۱۰ لیتر', GRN, '#ebfbee', 17);
    var e2 = eqc(sv, L, '۵۰ ÷ ۱۰ = ۵', PUR, 22);
    var nb = nl(L, '۰', PUR, 26);
    var ans = pc(sv, L, 'حداکثر ۵ ماهی', PUR, '#f3f0ff', 20), tk = tick(L, .9);
    var CA = CS(sv, L, [
      { t: 'برای هر ماهی چند لیتر؟', i: 1, n: 'از آکواریوم بزرگ', x: 380, y: 105, c: GRN, r: 1 }
    ]);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      var oA = 1;
      at(A1.g, 190, 420); A1.set(p(0, '۱۵ ماهی', .5) * oA, .95, 15, t, oA);
      chipAt(l1, 190, 240, p(0, '۱۵ ماهی', .55) * oA);
      chipAt(e1, 190, 170, p(1, 'یعنی ۱۰ لیتر', .55) * oA);
      chipAt(per, 190, 205, p(1, '۱۰ لیتر آب لازم', .5) * oA);
      /* آکواریوم کوچک: ماهی‌ها یکی‌یکی می‌آیند */
      var oB = 1;
      at(A2.g, 590, 430); A2.set(p(2, '۵۰ لیتری است', .45) * oB, .95, 5 * cl(p(2, 'می‌شود ۵', .85)), t, oB);
      chipAt(l2, 590, 280, p(2, '۵۰ لیتری است', .5) * oB);
      var u5 = p(2, 'می‌شود ۵', .6);
      cnt(nb, u5, 0, 5); put(nb, 590, 320, (u5 > 0 ? 1 : 0) * oB);
      chipAt(e2, 590, 190, p(2, 'می‌شود ۵', .55) * oB);
      chipAt(ans, 590, 160, p(3, 'حداکثر ۵ ماهی', .5) * oB);
      put(tk, 590, 128, p(3, 'احتیاج دارد', .6) * oB);
      CA.draw(p); thk(x, shw, 380, 340);
      bAt(bs, 590, 160, t, x, 3, W(3, 'احتیاج دارد'));
    };
  };

  /* ───────── ص۱۸۱ تمرین ۶: شربت سرفه ───────── */
  A.cough = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['روزی ۳ بار', 0, W(0, 'روزی سه بار')], ['هر بار ۵ سی‌سی', 0, W(0, '۵ سی‌سی')]], gap: 290, cs: 19 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    var SP = []; for (var i = 0; i < 3; i++) SP.push(spoonE(L, 'rgba(250,162,193,.95)'));
    var dayL = pc(sv, L, 'یک روز', ORA, '#fff4e6', 16), e1 = eqc(sv, L, '۳ × ۵ = ۱۵ سی‌سی', PNK, 20);
    var days = [], i; for (i = 0; i < 7; i++) { var cd = g(L); K.rr(cd, -17, -17, 34, 34, 7, '#fff', '#f06595', 2); days.push(cd); }
    var weekL = pc(sv, L, 'یک هفته = ۷ روز', PNK, '#fff0f6', 16);
    var e2 = eqc(sv, L, '۷ × ۱۵ = ۱۰۵ سی‌سی', RED, 21);
    var tot = nl(L, '۰', RED, 30);
    /* ۱۰۵ سی‌سی → ۰٫۱۰۵ لیتر: ممیز می‌لغزد */
    var sl = K.digits(L, '0.105', { size: 46, fill: INK }); op(sl, 0);
    var slLbl = pc(sv, L, '۱۰۵ سی‌سی = ۰/۱۰۵ لیتر', PUR, '#f3f0ff', 19);
    var note = pc(sv, L, 'عدد خیلی کوچک شد؛ سی‌سی خواناتر است', TEAL, '#ebfbee', 17);
    var tkA = tick(L, .85), tkB = tick(L, .85);
    var a1 = pc(sv, L, 'الف: ۱۰۵ سی‌سی', RED, '#fff0f6', 18), a2 = pc(sv, L, 'ب: ۰/۱۰۵ لیتر', PUR, '#f3f0ff', 18);
    var CA = CS(sv, L, [
      { t: 'روزی چند سی‌سی؟ هفته چند روز؟', i: 1, n: 'روزی پانزده', x: 380, y: 105, c: PNK, r: 1 }
    ]);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      var oA = 1;
      /* سه قاشق در یک روز */
      var aS = p(1, 'روزی سه بار', .5) * oA;
      SP.forEach(function (sp2, i2) { sp2.set(aS, p(1, 'پانزده', .7), cl((aS - .3 - i2 * .12) / .4) * -30, oA); at(sp2.g, 190 + i2 * 84, 300); });
      chipAt(dayL, 190, 356, aS);
      chipAt(e1, 190, 175, p(1, 'پانزده سی‌سی', .5) * oA);
      /* هفت روز */
      var oB = 1, aD = p(2, 'یک هفته هفت روز', .5);
      days.forEach(function (d, i2) { put(d, 560 + i2 * 46, 300, cl(aD * 7 - i2)); });
      chipAt(weekL, 560, 356, aD);
      var u105 = p(2, 'صد و پنج', .55);
      chipAt(e2, 560, 175, u105 * oB);
      cnt(tot, u105, 0, 105); put(tot, 560, 245, (u105 > 0 ? 1 : 0) * oB);
      /* تبدیل: ممیز از ۴ به ۱ می‌لغزد */
      var oC = 1, aM = p(3, 'می‌شود صفر', .5);
      op(sl, oC); at(sl, 240 + 30 * (1 - eio(aM)), 445, 1 + .06 * Math.sin(x.clk * 2));
      chipAt(slLbl, 560, 430, p(3, '۰/۱۰۵ لیتر', .5) * oC);
      chipAt(a1, 240, 390, p(2, 'مصرف کرده است', .5) * oB * oC);
      put(tkA, 240, 392, p(2, 'مصرف کرده است', .7) * oB * oC);
      chipAt(a2, 240, 500, p(3, '۰/۱۰۵ لیتر', .55) * oC);
      put(tkB, 240, 502, p(3, '۰/۱۰۵ لیتر', .7) * oC);
      chipAt(note, 560, 480, p(4, 'واحد بهتری است', .5) * oC);
      CA.draw(p); thk(x, shw, 380, 200);
      bAt(bs, 560, 480, t, x, 4, W(4, 'واحد بهتری'));
    };
  };

  /* ───────── ص۱۸۱ تمرین ۷: شربت خانگی ───────── */
  A.syrup = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['آب: ۳ لیتر', 0, W(0, '۳ لیتر')], ['آب‌میوه: ۲/۵ لیتر', 0, W(0, '۲/۵')], ['آبلیمو: ۱/۴ لیتر', 0, W(0, '۱/۴')], ['ظرف ۵/۵ لیتری', 0, W(0, '۵/۵')]], gap: 200, cs: 17 }), L = Q.layer;
    var thk = think(sv, L), bs = K.burst(L, 16);
    var POT = potE(L, 190, 110, { col: '#74c0fc' });
    var atP = [330, 430]; at(POT.g, atP[0], atP[1]);
    var waterB = S(L, 'path', { fill: WATER, stroke: 'none' }); op(waterB, 0);
    var src = [glassE(L, 56, 84, {}), glassE(L, 56, 84, { col: 'rgba(255,169,77,.85)' }), glassE(L, 44, 62, { col: 'rgba(250,162,193,.85)' })];
    var srcL = [pc(sv, L, 'آب ۳ لیتر', BLUE, '#e7f5ff', 15), pc(sv, L, 'آب‌میوه ۲/۵', ORA, '#fff4e6', 15), pc(sv, L, 'آبلیمو ۱/۴', PNK, '#fff0f6', 15)];
    var JS = jet(L), SPL = splash(L);
    var markL = pc(sv, L, '۵ لیتر', '#495057', '#f8f9fa', 14), overL = pc(sv, L, '۵/۵۵', RED, '#fff0f6', 15);
    var barT = ln(L, RED, 14), barJ = ln(L, '#868e96', 14);
    var lT = pc(sv, L, 'شربت: ۵/۵۵', RED, '#fff', 15), lJ = pc(sv, L, 'ظرف: ۵/۵', '#868e96', '#fff', 15);
    var cross1 = cross(L, .9), noChip = pc(sv, L, 'کافی نیست!', RED, '#fff0f6', 20);
    var cc = eqc(sv, L, '۵/۵۵ لیتر = ۵۷۵۰ سی‌سی', BLUE, 20);
    var BOT = []; for (var i = 0; i < 5; i++) BOT.push(cartonE(L, 46, 66, { col: '#d3f9d8' }));
    var e3 = eqc(sv, L, '۵۷۵۰ ÷ ۵ = ۱۱۵۰ سی‌سی', GRN, 20);
    var ans = pc(sv, L, 'هر بطری ۱۱۵۰ سی‌سی', GRN, '#ebfbee', 19), tk = tick(L, .9);
    var CA = CS(sv, L, [
      { t: 'اول جمع بزن، بعد مقایسه کن', i: 1, n: 'جمع می‌کنیم', x: 380, y: 105, c: ORA, r: 1 }
    ]);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      var oA = 1;
      /* سه ظرف با مقدارهایشان */
      for (var i2 = 0; i2 < 3; i2++) { var a2 = p(0, ['۳ لیتر', '۲/۵', '۱/۴'][i2], .5) * oA; src[i2].set(a2, 1, 0, oA); at(src[i2].g, 100 + i2 * 74, 220); chipAt(srcL[i2], 100 + i2 * 74, 275, a2); }
      POT.set(p(1, 'جمع می‌کنیم', .4) * oA, x.clk, oA);
      /* یکی‌یکی در قابلمه می‌ریزند؛ سطح بالا می‌آید */
      var u1 = cl(p(1, 'پنج و پنج‌دهم', .55)), u2 = cl(p(1, 'پنج و پنجاه‌وپنج صدم', .9)), u3 = p(1, 'یعنی ۵/۵۵', .7);
      var fill = lerp(lerp(0, .78, u1), .92, u2);
      var pouring = (u1 > 0 && u1 < 1) || (u2 > 0 && u2 < 1);
      var sp = [210, 150]; JS.set(pouring ? 1 : 0, sp[0], sp[1], 322, 358, 6, oA);
      SPL.set(pouring ? 1 : 0, 322, 352, t, oA);
      var bw = 190 * .84, yw = lerp(30, -66, fill);
      waterB.setAttribute('d', 'M' + f2([330 - bw / 2, yw]) + ' L' + f2([330 + bw / 2, yw]) + ' L' + f2([330 + bw / 2 - 4, 25]) + ' L' + f2([330 - bw / 2 + 4, 25]) + ' Z');
      op(waterB, fill > .02 ? cl(fill * 2) * oA : 0);
      chipAt(markL, 330 + bw / 2 + 26, 434 - 20, p(1, '۵/۵۵ لیتر', .45) * oA);
      chipAt(overL, 330 + bw / 2 + 26, 434 - 66, u2 * oA);
      /* مقایسه: دو میله */
      var oB = 1, aB = p(2, 'حالا مقایسه', .5);
      lnSet(barT, aB, 490, 430, 490 + 150 * eio(aB), 430); lnSet(barJ, aB * .96, 490, 460, 490 + 141 * eio(aB), 460);
      chipAt(lT, 620, 430, aB); chipAt(lJ, 620, 460, aB);
      put(cross1, 700, 460, p(2, 'کافی نیست', .55) * oB);
      chipAt(noChip, 590, 380, p(2, 'کافی نیست', .5) * oB);
      /* سی‌سی و بطری‌ها */
      chipAt(cc, 590, 165, p(3, 'پنج‌هزار و پانصد و پنجاه', .55) * oB);
      var a5 = p(4, '۵ بطری یکسان', .5), uB5 = cl(p(4, 'می‌شود هزار و صد و پنجاه', .85));
      for (i2 = 0; i2 < 5; i2++) { BOT[i2].set(cl(uB5 * 5 - i2) * oB, oB); at(BOT[i2].g, 470 + i2 * 56, 480); }
      chipAt(e3, 240, 490, p(4, 'می‌شود هزار و صد و پنجاه', .55) * oB);
      chipAt(ans, 240, 524, p(4, '۱۱۵۰ سی‌سی', .55) * oB);
      put(tk, 240, 522, p(4, 'خواهد بود', .6) * oB);
      CA.draw(p); thk(x, shw, 620, 200);
      bAt(bs, 240, 490, t, x, 4, W(4, 'سی‌سی خواهد بود'));
    };
  };

  /* ───────── جمع‌بندی ───────── */
  A.summary = function (sv, cx) {
    var W = Wm(cx), bd = K.board(sv);
    function rowC(col, bg) { return K.card(sv, sv, 660, 96, { fill: bg, stroke: col }); }
    var r1 = rowC(TEAL, '#ebfbee'), r2 = rowC(ORA, '#fff4e6'), r3 = rowC(BLUE, '#e7f5ff'), r4 = rowC(PUR, '#f3f0ff');
    T(r1, 70, -18, 'گنجایش: جایی که ظرف در خودش جا می‌دهد', { size: 20, w: 900, fill: TEAL }); T(r1, 70, 18, 'حجمِ ظرف با گنجایشش فرق دارد', { size: 17, w: 900, fill: INK });
    T(r2, 70, -18, 'واحدهای استاندارد لازم‌اند', { size: 20, w: 900, fill: ORA }); T(r2, 70, 18, 'کاسه و لیوان همه‌جا هم‌اندازه نیستند', { size: 17, w: 900, fill: INK });
    T(r3, 70, -18, 'لیتر برای مقدار زیاد ، سی‌سی برای مقدار کم', { size: 19, w: 900, fill: BLUE }); T(r3, 70, 18, '۱ لیتر = ۱۰۰۰ سی‌سی = ۱۰۰۰ میلی‌لیتر', { size: 17, w: 900, fill: INK });
    T(r4, 70, -18, 'تبدیل: ضرب یا تقسیم در هزار', { size: 20, w: 900, fill: PUR }); T(r4, 70, 18, 'برای مقایسه، همه را یک واحد کن', { size: 17, w: 900, fill: INK });
    /* نمادهای کوچک هر ردیف */
    var g1 = glassE(r1, 46, 56, {}), bw1 = bowlE(r2, 60, 30), jug3 = g(r3), ar4 = ray(r4, PUR, 4);
    K.rr(jug3, -20, -34, 40, 36, 6, 'rgba(116,192,252,.7)', '#1864ab', 2); T(jug3, 0, 0, 'L', { size: 18, fill: '#1864ab', w: 900, raw: true });
    var bye = K.card(sv, sv, 520, 110, { fill: '#fff9db', stroke: '#fab005' });
    T(bye, 0, -18, 'خسته نباشی!', { size: 30, w: 900, raw: true }); T(bye, 0, 26, 'آموزگارت، مهدی شریفیان', { size: 22, fill: C.green, w: 900, raw: true });
    var bs = K.burst(sv, 22), hd = g(sv); K.rr(hd, -150, -40, 300, 80, 40, C.teal); T(hd, 0, 2, 'گنجایش', { size: 34, fill: '#fff', w: 900 });
    return function (t, P, x) {
      var p = PPf(P, W); bd.set(x.clk); pop(hd, 380, 260, P(0, .05, .7) * (1 - p(1, 0, .5)));
      var oB = 1 - p(5, 0, .6);
      pop(r1, 380, 105, p(1, 0, .6) * oB); pop(r2, 380, 210, p(2, 0, .6) * oB); pop(r3, 380, 315, p(3, 0, .6) * oB); pop(r4, 380, 420, p(4, 0, .6) * oB);
      var w2 = (1 - Math.cos(Math.max(0, x.clk) * 1.2)) / 2;
      g1.set(1, .5 + .5 * w2, 0, 1); at(g1.g, -275, 10); bw1.set(1, .4 + .4 * w2, 1); at(bw1.g, -275, 8);
      op(jug3, p(3, 0, .6) * oB); at(jug3, -280, 0); ar4.set(p(4, 0, .6), [-300, 0], [-255, 0], oB);
      pop(bye, 380, 280, p(5, 0, .7));
      bs.set(380, 280, x.cues[5] == null ? 0 : cl((t - x.cues[5] - .2) / 1.6));
    };
  };

  /* ═════════ روند حل: نقشهٔ قدم‌ها ═════════ */
  var EX = {
    pour: { st: [['تصویر ۱', 1, 'پارچ آب بیشتری'], ['تصویر ۲', 2, 'لیوان درون استکان'], ['مقایسه', 3, 'اول استکان را پر'], ['جای خالی', 4, 'بیشتر']] },
    teapot: { st: [['قوری ۱', 1, 'چای‌اش در لیوان'], ['قوری ۲', 2, 'چای در استکان'], ['چرا؟', 3, 'هم‌اندازه نیستند'], ['درس', 4, 'درس بزرگ']] },
    bowl: { st: [['یک کاسه', 1, 'دقیقاً یک کاسه'], ['کاسه‌ها', 2, 'هم‌اندازه نیستند'], ['نتیجه', 3, 'کاسهٔ بزرگ‌تر'], ['واحد', 4, 'واحدهای استاندارد']] },
    liter: { st: [['مکعب', 1, 'ده در ده در ده'], ['یک طبقه', 2, 'صد'], ['ده طبقه', 2, 'هزار'], ['لیتر', 3, 'لازم داریم']] },
    kk1: { st: [['گنجایش ظرف', 1, 'مثل حجم عمل می‌کنیم'], ['به لیتر', 2, 'یعنی هشت لیتر'], ['۵ بار', 3, 'می‌شود پنج'], ['جواب', 4, 'پنج بار ظرف']] },
    displace: { st: [['دو استوانه', 1, 'روی عدد سی'], ['حجم سنگ', 2, 'برابر حجم سنگ'], ['روش', 3, 'روش جابه‌جایی آب'], ['هشدار', 4, 'همیشه مناسب نیست']] },
    table: { st: [['نمونه', 1, 'نصفِ هزار'], ['سطر ۲', 2, 'یک‌چهارمِ هزار'], ['سطر ۳', 3, 'سه‌چهارمِ هزار'], ['سطر ۴', 4, 'دو و یک‌دوّم'], ['سطر ۵', 5, 'دویست و پنجاه سانتی']] },
    milk: { st: [['۴ برابر', 1, 'می‌شود چهار'], ['به‌صرفه', 3, 'دو هزار و هشتصد'], ['با ۷۰۰ تومان', 6, 'دو پاکت بزرگ می‌خرد'], ['دقیقاً', 7, 'دو و پنج‌دهم لیتر']] },
    unit: { st: [['آکواریوم', 1, 'پس لیتر'], ['شربت', 2, 'پس سی‌سی'], ['آب روز', 3, 'می‌گوییم'], ['قاعده', 4, 'کیلوگرم']] },
    compare: { st: [['مقدار ۱', 1, 'هزار و دویست و پنجاه'], ['مقدار ۲', 2, 'هزار و سیصد و سی و سه'], ['مقدار ۳', 3, 'لازم نیست تبدیلش'], ['مقایسه', 4, 'از همه بیشتر']] },
    cylinders: { st: [['شمردن', 1, 'شش استوانهٔ کامل'], ['مخلوط', 2, 'شش و یک‌چهارم'], ['اعشاری', 3, 'عدد اعشاری'], ['جواب', 4, 'واحد اعشاری']] },
    party: { st: [['۲۵ لیوان', 1, 'کل شربت پنج‌هزار'], ['به لیتر', 2, 'ظرف ۵ لیتری نیاز'], ['جواب', 3, 'پارچ‌های پنج']] },
    fish: { st: [['آب هر ماهی', 1, '۱۰ لیتر آب لازم'], ['آکواریوم کوچک', 2, 'می‌شود ۵'], ['جواب', 3, 'حداکثر ۵ ماهی']] },
    cough: { st: [['روزی', 1, 'روزی پانزده'], ['هفته', 2, 'صد و پنج'], ['به لیتر', 3, '۰/۱۰۵ لیتر'], ['درس', 4, 'واحد بهتری']] },
    syrup: { st: [['جمع', 1, 'پنج و پنجاه‌وپنج صدم'], ['مقایسه', 2, 'کافی نیست'], ['به سی‌سی', 3, 'پنج‌هزار و پانصد و پنجاه'], ['بطری‌ها', 4, 'می‌شود هزار و صد و پنجاه']] }
  };
  TB.solve(A, EX);
  return A;
});
