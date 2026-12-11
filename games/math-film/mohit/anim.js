/*!
 * math-film/mohit/anim.js — پویانمایی صحنه‌های فیلم «محیط دایره» (صفحه‌های ۱۶۵ تا ۱۶۹ ریاضی پنجم)
 * ابزارها: ../anim-kit.js → tools()
 * قاعده: هیچ چیز یکهو نه. هر دایره با پرگار کشیده می‌شود (دهانهٔ پرگار روی خط‌کش باز می‌شود)؛ نوار متر دور دایره می‌پیچد و
 * دایره روی زمین می‌غلتد تا محیطش صاف روی زمین بماند؛ قطر سه بار و کمی بیشتر روی محیط صاف‌شده جا می‌افتد (عدد پی)؛
 * عقربهٔ ساعت واقعاً می‌چرخد و ردّش رنگ می‌شود؛ دور شکل‌های نیم‌دایره‌ای را نقطه‌ای دنبال می‌کند و هر تکه جدا رنگ و حساب می‌شود.
 */
MATHFILM.anims(function (K) {
  'use strict';
  var C = K.C, g = K.g, S = K.S, T = K.T, at = K.at, op = K.op, pop = K.pop, cl = K.cl, eio = K.eio, eo = K.eo, lerp = K.lerp;
  var A = {};
  var TB = K.tools(), Wf = TB.Wf, setT = TB.setT, fillc = TB.fillc, ch = TB.ch, lab = TB.lab, bAt = TB.bAt, qs = TB.qs;
  var GOLD = '#ffd43b', BLUE = '#1c7ed6', ORA = '#f76707', GRN = '#2b8a3e', PNK = '#e64980', PUR = '#7048e8', RED = '#e03131', INK = '#343a40', TEAL = '#0ca678', SKY = '#1098ad';
  var LYEL = 'rgba(255,224,102,.85)', LGRN = 'rgba(140,233,154,.85)', LSKY = 'rgba(116,192,252,.75)', LPNK = 'rgba(250,162,193,.8)', LORA = 'rgba(255,169,77,.85)', LPUR = 'rgba(177,151,252,.7)', LGRY = 'rgba(173,181,189,.75)';
  var RAD = Math.PI / 180;

  /* ───── هندسه و اجزای رسم (هم‌شکلِ مرور فصل ۴) ───── */
  function pol(c, r, a) { return [c[0] + r * Math.cos(a * RAD), c[1] - r * Math.sin(a * RAD)]; }
  function dirA(p, q) { return Math.atan2(p[1] - q[1], q[0] - p[0]) / RAD; }
  function svgA(p, q) { return Math.atan2(q[1] - p[1], q[0] - p[0]) / RAD; }
  function nrm(a) { a %= 360; return a < 0 ? a + 360 : a; }
  function f2(p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }
  function span(v, p1, p2) { var a1 = nrm(dirA(v, p1)), a2 = nrm(dirA(v, p2)), d = nrm(a2 - a1); return d <= 180 ? [a1, d] : [a2, 360 - d]; }
  function arcPts(c, r, a0, sw) { var o = [], n = Math.max(3, Math.ceil(Math.abs(sw) / 5)); for (var i = 0; i <= n; i++) o.push(pol(c, r, a0 + sw * i / n)); return o; }
  function pathL(pts, z) { return 'M' + pts.map(f2).join(' L') + (z ? ' Z' : ''); }
  function wedge(c, r, a0, sw) { return pathL([c].concat(arcPts(c, r, a0, sw)), true); }
  function inter(p1, p2, p3, p4) {
    var d = (p1[0] - p2[0]) * (p3[1] - p4[1]) - (p1[1] - p2[1]) * (p3[0] - p4[0]), a = p1[0] * p2[1] - p1[1] * p2[0], b = p3[0] * p4[1] - p3[1] * p4[0];
    return [(a * (p3[0] - p4[0]) - (p1[0] - p2[0]) * b) / d, (a * (p3[1] - p4[1]) - (p1[1] - p2[1]) * b) / d];
  }
  function mid(p, q) { return [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; }
  function l2(p, q, u) { return [lerp(p[0], q[0], u), lerp(p[1], q[1], u)]; }
  function add(p, v, k) { k = k == null ? 1 : k; return [p[0] + v[0] * k, p[1] + v[1] * k]; }
  function Wm(cx) { var W = Wf(cx), m = {}; return function (i, n, off) { var k = i + '|' + n + '|' + (off || 0); if (!(k in m)) m[k] = W(i, n, off); return m[k]; }; }
  function PPf(P, W) { return function (i, n, d, off) { return P(i, typeof n === 'string' ? W(i, n, off) : (n || 0), d); }; }
  function glow(u) { return u > 0 && u < 1 ? Math.sin(u * Math.PI) : 0; }
  function ln(p, col, w, dash) { var e = S(p, 'line', { stroke: col || INK, 'stroke-width': w || 4, 'stroke-linecap': 'round', 'stroke-dasharray': dash || null }); op(e, 0); return e; }
  function lnSet(e, a, x1, y1, x2, y2) { if (a <= 0) { op(e, 0); return; } op(e, 1); var u = eio(a); e.setAttribute('x1', x1); e.setAttribute('y1', y1); e.setAttribute('x2', lerp(x1, x2, u).toFixed(1)); e.setAttribute('y2', lerp(y1, y2, u).toFixed(1)); }
  function sgm(p, col, w, dash) { var e = ln(p, col, w, dash); return { g: e, set: function (a, P1, P2, fd) { if (!P1) { op(e, 0); return; } lnSet(e, a, P1[0], P1[1], P2[0], P2[1]); if (a > 0 && fd != null) op(e, fd); } }; }
  function ray(p, col, w, dash) {
    var c = g(p), l = ln(c, col, w || 3.5, dash), h = S(c, 'path', { d: 'M-13 -7 L2 0 L-13 7 Z', fill: col }); op(c, 0);
    return { g: c, set: function (a, P1, P2, fd) {
      if (a <= 0 || fd === 0) { op(c, 0); return; } op(c, fd == null ? 1 : fd); lnSet(l, a, P1[0], P1[1], P2[0], P2[1]);
      var u = eio(a); at(h, lerp(P1[0], P2[0], u), lerp(P1[1], P2[1], u), 1, svgA(P1, P2)); op(h, a > .15 ? 1 : 0);
    } };
  }
  function ang(p, o) {
    o = o || {}; var c = g(p), col = o.col || PNK;
    var wd = S(c, 'path', { fill: col, opacity: o.fo == null ? .16 : o.fo, stroke: 'none' }), ar = S(c, 'path', { fill: 'none', stroke: col, 'stroke-width': o.w || 3.2, 'stroke-linecap': 'round' });
    var lb = o.txt != null ? T(c, 0, 0, o.txt, { size: o.size || 19, w: 900, fill: o.tcol || col, stroke: '#fff', sw: 5, ltr: true }) : null;
    op(c, 0);
    return { g: c, lb: lb, set: function (a, v, p1, p2, fd, txt, r) {
      if (a <= 0 || fd === 0) { op(c, 0); return; } op(c, fd == null ? 1 : fd);
      var s = span(v, p1, p2), R = r || o.r || 36, sw = s[1] * eio(a);
      ar.setAttribute('d', pathL(arcPts(v, R, s[0], sw))); wd.setAttribute('d', o.nofill ? 'M0 0' : wedge(v, R, s[0], sw));
      if (lb) { if (txt != null) setT(lb, txt); var q = pol(v, R + (o.lr || 21), s[0] + s[1] / 2 + (o.la || 0)); at(lb, q[0], q[1]); op(lb, cl((a - .55) * 3)); }
    } };
  }
  function rtm(p, col) {
    var e = S(p, 'path', { fill: 'none', stroke: col || INK, 'stroke-width': 2.5 }); op(e, 0);
    return { g: e, set: function (a, v, p1, p2, s) {
      if (a <= 0) { op(e, 0); return; } op(e, cl(a)); s = s || 16;
      var q1 = pol(v, s, dirA(v, p1)), q2 = pol(v, s, dirA(v, p2)), q3 = [q1[0] + q2[0] - v[0], q1[1] + q2[1] - v[1]]; e.setAttribute('d', 'M' + f2(q1) + ' L' + f2(q3) + ' L' + f2(q2));
    } };
  }
  function poly(p, col, fill, w, dash) {
    var c = g(p), f = S(c, 'path', { fill: fill || 'none' }), s = S(c, 'path', { fill: 'none', stroke: col, 'stroke-width': w || 4, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }); op(c, 0);
    return { g: c, f: f, s: s, set: function (aS, pts, aF, fd) {
      if (aS <= 0 || fd === 0) { op(c, 0); return; } op(c, fd == null ? 1 : fd);
      var d = pathL(pts, true), Ln = 0; for (var i = 0; i < pts.length; i++) { var q = pts[i], r = pts[(i + 1) % pts.length]; Ln += Math.hypot(r[0] - q[0], r[1] - q[1]); }
      s.setAttribute('d', d); f.setAttribute('d', d);
      if (dash) { s.setAttribute('stroke-dasharray', dash); op(s, cl(aS * 2)); } else { s.setAttribute('stroke-dasharray', Ln.toFixed(1)); s.setAttribute('stroke-dashoffset', (Ln * (1 - eio(aS))).toFixed(1)); }
      op(f, aF == null ? (aS >= 1 ? 1 : 0) : aF);
    } };
  }
  function nl(p, s, col, size) { var e = T(p, 0, 0, s, { size: size || 20, w: 900, fill: col || INK, stroke: col === '#fff' ? 'rgba(0,0,0,.45)' : '#fff', sw: col === '#fff' ? 3 : 5, ltr: true }); op(e, 0); return e; }
  function segLab(e, P1, P2, off, a, pos) { var m = l2(P1, P2, pos == null ? .5 : pos), dx = P2[0] - P1[0], dy = P2[1] - P1[1], L = Math.hypot(dx, dy) || 1; at(e, m[0] - dy / L * off, m[1] + dx / L * off, .6 + .4 * eo(cl(a))); op(e, cl(a * 2)); }
  function dotE(p, col, r) { var e = S(p, 'circle', { r: r || 6.5, fill: col || PNK, stroke: '#fff', 'stroke-width': 2.5 }); op(e, 0); return e; }
  function dotAt(e, P1, a, sc) { at(e, P1[0], P1[1], sc || 1); op(e, a); }
  function tks(p, col) {
    var e = S(p, 'path', { fill: 'none', stroke: col || INK, 'stroke-width': 2.8, 'stroke-linecap': 'round' }); op(e, 0);
    return { g: e, set: function (a, P1, P2, n, pos) {
      if (a <= 0) { op(e, 0); return; } op(e, cl(a * 2));
      var m = l2(P1, P2, pos == null ? .5 : pos), dx = P2[0] - P1[0], dy = P2[1] - P1[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, h = 8 * eo(cl(a)), d = '';
      for (var k = 0; k < n; k++) { var o = (k - (n - 1) / 2) * 6, x0 = m[0] + ux * o, y0 = m[1] + uy * o; d += 'M' + (x0 + uy * h).toFixed(1) + ' ' + (y0 - ux * h).toFixed(1) + ' L' + (x0 - uy * h).toFixed(1) + ' ' + (y0 + ux * h).toFixed(1) + ' '; }
      e.setAttribute('d', d);
    } };
  }
  function parr(p, col) {
    var e = S(p, 'path', { fill: 'none', stroke: col || BLUE, 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }); op(e, 0);
    return { g: e, set: function (a, P1, P2, n) {
      if (a <= 0) { op(e, 0); return; } op(e, cl(a * 2));
      var m = mid(P1, P2), dx = P2[0] - P1[0], dy = P2[1] - P1[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, h = 7 * eo(cl(a)), d = '';
      for (var k = 0; k < n; k++) { var o = (k - (n - 1) / 2) * 9, tx = m[0] + ux * (o + 4), ty = m[1] + uy * (o + 4); d += 'M' + (tx - ux * 8 + uy * h).toFixed(1) + ' ' + (ty - uy * 8 - ux * h).toFixed(1) + ' L' + tx.toFixed(1) + ' ' + ty.toFixed(1) + ' L' + (tx - ux * 8 - uy * h).toFixed(1) + ' ' + (ty - uy * 8 + ux * h).toFixed(1) + ' '; }
      e.setAttribute('d', d);
    } };
  }
  function eqc(sv, p, s, col, sz) { return ch(sv, p, '\u200E' + String(s).replace(/؟/g, '\u200E؟\u200E'), { size: sz || 19, bg: '#fff', fill: col || INK, stroke: col || '#ced4da' }); }
  function pc(sv, p, s, col, bg, sz) { return lab(sv, p, s, { size: sz || 17, bg: bg || '#fff', fill: col || INK, stroke: col || '#ced4da' }); }
  function chipAt(el, x, y, a, out) { pop(el, x, y, cl(a) * (out == null ? 1 : 1 - cl(out))); }
  function tick(p, s) { return K.check(p, s || .8); }
  function cross(p, s) {
    var c = g(p); S(c, 'circle', { r: 20 * (s || 1), fill: RED });
    S(c, 'path', { d: 'M-8 -8 L8 8 M8 -8 L-8 8', stroke: '#fff', 'stroke-width': 5, 'stroke-linecap': 'round', transform: s ? 'scale(' + s + ')' : null });
    return c;
  }
  function think(sv, L) { var q = K.qmark(sv, L); return function (x, sh, X, Y) { pop(q, X || 620, Y || 300, (x.wait ? 1 : 0) * sh); }; }
  function rotTo(el, v, q, r) { el.setAttribute('transform', 'translate(' + q[0].toFixed(1) + ' ' + q[1].toFixed(1) + ') rotate(' + (-r).toFixed(2) + ') translate(' + (-v[0]).toFixed(1) + ' ' + (-v[1]).toFixed(1) + ')'); }
  function mrul(p, pxcm, ncm) {
    var c = g(p), len = pxcm * ncm; K.rr(c, -9, -31, len + 18, 31, 5, 'rgba(255,224,150,.94)', '#e0b04a', 2);
    for (var i = 0; i <= ncm * 10; i++) { var xx = i * pxcm / 10, big = i % 10 === 0, half = i % 5 === 0; S(c, 'line', { x1: xx.toFixed(1), x2: xx.toFixed(1), y1: -1, y2: big ? -12 : half ? -8 : -5, stroke: '#7a4b00', 'stroke-width': big ? 1.6 : .8 }); if (big) T(c, xx, -21, String(i / 10), { size: 11, w: 800, fill: '#7a4b00', ltr: true }); }
    var rd = S(c, 'path', { d: 'M0 0 L-6 -12 L6 -12 Z', fill: ORA }); op(rd, 0);
    op(c, 0);
    return { g: c, len: len,
      place: function (a, P0, deg, out) {
        if (a <= 0 || (out || 0) >= 1) { op(c, 0); return; } var u = 1 - eo(a), o2 = eio(out || 0);
        op(c, cl(a * 2) * (1 - o2)); at(c, P0[0] + u * 40 + o2 * 60, P0[1] - u * 90 - o2 * 90, 1, deg);
      },
      /* نشانگر خواندن روی cm سانتی‌متر */
      read: function (a, cm) { if (a <= 0) { op(rd, 0); return; } op(rd, cl(a * 2)); at(rd, cm * pxcm, 0); } };
  }
  function pencilE(p) {
    var c = g(p), b = g(c, { transform: 'rotate(28)' });
    S(b, 'path', { d: 'M0 0 L-7 -18 L7 -18 Z', fill: '#f4d19b', stroke: '#c0873f', 'stroke-width': 1.5, 'stroke-linejoin': 'round' });
    S(b, 'path', { d: 'M0 0 L-2.6 -6.5 L2.6 -6.5 Z', fill: INK });
    K.rr(b, -7, -70, 14, 52, 2, '#fcc419', '#e67700', 1.5); K.rr(b, -7.5, -79, 15, 10, 2, '#adb5bd', '#868e96', 1.5); K.rr(b, -7, -90, 14, 12, 4, '#f783ac', '#d6336c', 1.5);
    op(c, 0); return c;
  }
  function penAt(pen, P1, a) { at(pen, P1[0], P1[1]); op(pen, cl(a)); }
  function along(pts, u) { var n = pts.length - 1, k = Math.min(n - 1, Math.floor(cl(u) * n)), f = cl(u) * n - k; return l2(pts[k], pts[k + 1], f); }
  function gonE(p, s) {
    var c = g(p); s = s || 110;
    S(c, 'path', { d: 'M0 0 L' + s + ' 0 L0 ' + (-s) + ' Z', fill: 'rgba(140,233,154,.55)', stroke: GRN, 'stroke-width': 2.5, 'stroke-linejoin': 'round' });
    S(c, 'path', { d: 'M18 -18 L' + (s * .52) + ' -18 L18 ' + (-s * .52) + ' Z', fill: 'rgba(255,255,255,.75)', stroke: GRN, 'stroke-width': 1.5 });
    S(c, 'path', { d: 'M0 -13 L13 -13 L13 0', fill: 'none', stroke: RED, 'stroke-width': 2.2 });
    for (var i = 1; i < 10; i++) S(c, 'line', { x1: i * s / 10, x2: i * s / 10, y1: 0, y2: -5, stroke: '#2b8a3e', 'stroke-width': 1 });
    op(c, 0);
    return { g: c, place: function (a, P0, deg, out) {
      if (a <= 0 || (out || 0) >= 1) { op(c, 0); return; } var u = 1 - eo(a), o2 = eio(out || 0);
      op(c, cl(a * 2) * (1 - o2)); at(c, P0[0] + u * 60 + o2 * 70, P0[1] + u * 30 - o2 * 40, 1, deg || 0);
    } };
  }
  function halo(p, col, w) { var e = S(p, 'path', { fill: 'none', stroke: col || GOLD, 'stroke-width': w || 10, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', opacity: 0 }); op(e, 0); return e; }
  function haloSet(e, d, a) { if (a <= 0) { op(e, 0); return; } if (e.__d !== d) { e.__d = d; e.setAttribute('d', d); } op(e, a); }

  /* ═════════ ابزارهای این فیلم ═════════ */
  function put(e, x, y, a) { if (a <= 0) { op(e, 0); return; } at(e, x, y, .6 + .4 * eo(cl(a))); op(e, cl(a * 2)); }
  function f1(v) { return (+v).toFixed(1); }
  function out(p, o) { return o == null ? 0 : typeof o === 'number' ? p(o, 0, .5) : p(o[0], o[1], .5, o[2] || 0); }
  /* خط‌کش و مدادِ مشترک صحنه: هر پاره‌خط «use» می‌کند؛ در هر فریم فقط یکی فعال است */
  function rk(L, pxcm, ncm) {
    var ru = mrul(L, pxcm || 30, ncm || 12), pen = pencilE(L), used = 0;
    return { ru: ru, pen: pen, begin: function () { used = 0; },
      use: function (a, P1, P2, rd) {
        if (a <= 0 || a >= 1) return; used = 1;
        ru.place(cl(a * 3.5), P1, svgA(P1, P2), cl((a - .86) / .14));
        var u = cl((a - .28) / .56); penAt(pen, l2(P1, P2, eio(u)), a < .9 ? 1 : 0);
        ru.read(rd != null && u >= 1 ? 1 : 0, rd || 0);
      },
      end: function () { if (!used) { op(ru.g, 0); op(pen, 0); } } };
  }
  /* پاره‌خطی که با خط‌کش کشیده می‌شود: a از ۰ تا ۱ (ورود خط‌کش، کشیدن، رفتن) */
  function rseg(L, col, w, dash) { var s = sgm(L, col, w, dash); return { g: s.g, set: function (kit, a, P1, P2, fd, rd) { kit.use(a, P1, P2, rd); s.set(cl((a - .28) / .56), P1, P2, fd); } }; }
  /* گونیا با رأس قائمه روی v، یک ضلع رو به p1 */
  function gonAt(gn, a, v, p1, outA) { gn.place(a, v, svgA(v, p1), outA); }
  /* قیچی با دو تیغهٔ باز و بسته‌شونده */
  function scis(p) {
    var c = g(p), b1 = g(c), b2 = g(c);
    [[b1, -1], [b2, 1]].forEach(function (q) { S(q[0], 'path', { d: 'M0 0 L34 ' + (q[1] * 3) + ' L34 ' + (q[1] * -1) + ' Z', fill: '#adb5bd', stroke: '#495057', 'stroke-width': 1.5, 'stroke-linejoin': 'round' }); S(q[0], 'ellipse', { cx: -12, cy: q[1] * 9, rx: 9, ry: 7, fill: 'none', stroke: RED, 'stroke-width': 4 }); S(q[0], 'line', { x1: -4, y1: q[1] * 5, x2: 0, y2: 0, stroke: RED, 'stroke-width': 4 }); });
    S(c, 'circle', { r: 3, fill: '#495057' }); op(c, 0);
    return { g: c, set: function (a, P0, deg, clk) { if (a <= 0) { op(c, 0); return; } op(c, cl(a)); at(c, P0[0], P0[1], 1, deg); var o = 10 * Math.abs(Math.sin((clk || 0) * 9)); b1.setAttribute('transform', 'rotate(' + (-o).toFixed(1) + ')'); b2.setAttribute('transform', 'rotate(' + o.toFixed(1) + ')'); } };
  }
  /* بریدن روی مسیر pts با u (۰..۱) */
  function cutAlong(sc, pts, u, clk, a) { if (u <= 0 || u >= 1) { sc.set(0); return; } var n = pts.length - 1, k = Math.min(n - 1, Math.floor(u * n)); sc.set(a == null ? 1 : a, along(pts, u), svgA(pts[k], pts[k + 1]) + 180, clk); }
  /* تکهٔ متحرک: چندضلعی در مختصات اصلی؛ at(c0 → c1، چرخش r درجه، دور مرکز c0) */
  function piece(p, pts, fill, stroke, w) { var c = g(p); S(c, 'path', { d: pathL(pts, true), fill: fill, stroke: stroke || '#fff', 'stroke-width': w || 2.5, 'stroke-linejoin': 'round' }); op(c, 0); return c; }
  function pcAt(e, c0, c1, r, a) { if (a <= 0) { op(e, 0); return; } op(e, cl(a)); e.setAttribute('transform', 'translate(' + f1(c1[0]) + ' ' + f1(c1[1]) + ') rotate(' + f1(r) + ') translate(' + f1(-c0[0]) + ' ' + f1(-c0[1]) + ')'); }
  function cen(pts) { var x = 0, y = 0; pts.forEach(function (q) { x += q[0]; y += q[1]; }); return [x / pts.length, y / pts.length]; }
  function rot180(q, M) { return [2 * M[0] - q[0], 2 * M[1] - q[1]]; }
  function sh(pts, dx, dy) { return pts.map(function (q) { return [q[0] + dx, q[1] + dy]; }); }
  /* پشتهٔ برچسب‌ها: {t متن، i جمله، n سوزن، x، y، c رنگ، r راست‌به‌چپ، z اندازه، bg، o محو (جمله یا [جمله، سوزن])، d تأخیر} */
  function CS(sv, L, arr) {
    var E = arr.map(function (q) { return q.r ? pc(sv, L, q.t, q.c || INK, q.bg || '#fff', q.z || 17) : eqc(sv, L, q.t, q.c || INK, q.z || 19); });
    return { els: E, draw: function (p) { arr.forEach(function (q, k) { chipAt(E[k], q.x, q.y, p(q.i, q.n == null ? 0 : q.n, .6, q.d || 0), out(p, q.o)); }); } };
  }
  /* خط اندازه با دو سرِ کوتاه و برچسب */
  function dim(sv, L, s, col) {
    var c = g(L), l = S(c, 'path', { fill: 'none', stroke: col || INK, 'stroke-width': 2.2, 'stroke-linecap': 'round' }), t = /[آ-ی]/.test(s) ? pc(sv, L, s, col || INK, '#fff', 15) : eqc(sv, L, s, col || INK, 17); op(c, 0);
    return { set: function (a, P1, P2, off, fd) {
      if (a <= 0 || fd === 0) { op(c, 0); op(t, 0); return; } var f = fd == null ? 1 : fd; op(c, f);
      var dx = P2[0] - P1[0], dy = P2[1] - P1[1], Ln = Math.hypot(dx, dy) || 1, nx = -dy / Ln * off, ny = dx / Ln * off, u = eio(cl(a * 1.6)), Q1 = [P1[0] + nx, P1[1] + ny], Q2 = l2(Q1, [P2[0] + nx, P2[1] + ny], u), tx = -dy / Ln * 7, ty = dx / Ln * 7;
      l.setAttribute('d', 'M' + f2(add(Q1, [tx, ty], -1)) + ' L' + f2(add(Q1, [tx, ty])) + ' M' + f2(Q1) + ' L' + f2(Q2) + (u >= 1 ? ' M' + f2(add(Q2, [tx, ty], -1)) + ' L' + f2(add(Q2, [tx, ty])) : ''));
      var m = mid(Q1, [P2[0] + nx, P2[1] + ny]); chipAt(t, m[0], m[1], cl((a - .5) * 2) * f);
    } };
  }
  /* لوزی با مرکز و دو نیم‌قطر (افقی hx، عمودی hy): بالا، راست، پایین، چپ */
  function rhom(c0, hx, hy) { return [[c0[0], c0[1] - hy], [c0[0] + hx, c0[1]], [c0[0], c0[1] + hy], [c0[0] - hx, c0[1]]]; }
  function txtE(p, s, col, size, raw) { var e = T(p, 0, 0, s, { size: size || 17, w: 900, fill: col || INK, stroke: '#fff', sw: 4, raw: raw }); op(e, 0); return e; }


  /* ═════════ ابزارهای محیط دایره ═════════ */
  /* کمان: از زاویهٔ a0 (درجهٔ ریاضی، پادساعتگرد) به اندازهٔ sw؛ a پیشرفت کشیدن */
  function arcE(p, col, w, dash) {
    var e = S(p, 'path', { fill: 'none', stroke: col || INK, 'stroke-width': w || 4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-dasharray': dash || null }); op(e, 0);
    return { g: e, set: function (a, c, r, a0, sw, fd) { if (a <= 0 || fd === 0 || !sw) { op(e, 0); return; } op(e, fd == null ? 1 : fd); e.setAttribute('d', pathL(arcPts(c, r, a0, sw * eio(a)))); } };
  }
  /* خط‌کشِ با برچسب هر ev سانتی‌متر (برای مقیاس‌های کوچک) */
  function mrulE(p, pxcm, ncm, ev) {
    var c = g(p), len = pxcm * ncm, dn = pxcm >= 20 ? 10 : 2; ev = ev || 1; K.rr(c, -9, -31, len + 18, 31, 5, 'rgba(255,224,150,.94)', '#e0b04a', 2);
    for (var i = 0; i <= ncm * dn; i++) { var xx = i * pxcm / dn, big = i % dn === 0, half = dn === 10 && i % 5 === 0; S(c, 'line', { x1: xx.toFixed(1), x2: xx.toFixed(1), y1: -1, y2: big ? -12 : half ? -8 : -5, stroke: '#7a4b00', 'stroke-width': big ? 1.6 : .8 }); if (big && (i / dn) % ev === 0) T(c, xx, -21, String(i / dn), { size: 11, w: 800, fill: '#7a4b00', ltr: true }); }
    var rd = S(c, 'path', { d: 'M0 0 L-6 -12 L6 -12 Z', fill: ORA }); op(rd, 0); op(c, 0);
    return { g: c, len: len,
      place: function (a, P0, deg, o) { if (a <= 0 || (o || 0) >= 1) { op(c, 0); return; } var u = 1 - eo(a), o2 = eio(o || 0); op(c, cl(a * 2) * (1 - o2)); at(c, P0[0] + u * 40 + o2 * 60, P0[1] - u * 90 - o2 * 90, 1, deg || 0); },
      read: function (a, cm) { if (a <= 0) { op(rd, 0); return; } op(rd, cl(a * 2)); at(rd, cm * pxcm, 0); } };
  }
  /* پرگار: سوزن روی C، نوک مداد روی P؛ لولا بالای وسطِ دو پایه */
  function compE(p) {
    var c = g(p), lN = S(c, 'path', { fill: 'none', stroke: '#495057', 'stroke-width': 5, 'stroke-linecap': 'round' }), lP = S(c, 'path', { fill: 'none', stroke: '#f08c00', 'stroke-width': 6, 'stroke-linecap': 'round' });
    var tp = S(c, 'circle', { r: 3.5, fill: INK }), nd = S(c, 'circle', { r: 2.5, fill: '#868e96' }), kb = S(c, 'rect', { x: -4, y: -24, width: 8, height: 17, rx: 3, fill: '#495057' }), hd = S(c, 'circle', { r: 7.5, fill: '#adb5bd', stroke: '#495057', 'stroke-width': 2 });
    op(c, 0);
    return { g: c, draw: function (C0, P, fd) {
      if (fd <= 0) { op(c, 0); return; } op(c, fd);
      var d = Math.hypot(P[0] - C0[0], P[1] - C0[1]), Lg = Math.max(78, d * .6 + 14), h = Math.sqrt(Math.max(0, Lg * Lg - d * d / 4)), m = mid(C0, P), ux = d ? (P[0] - C0[0]) / d : 1, uy = d ? (P[1] - C0[1]) / d : 0, H = [m[0] + uy * h, m[1] - ux * h];
      lN.setAttribute('d', 'M' + f2(H) + ' L' + f2(C0)); lP.setAttribute('d', 'M' + f2(H) + ' L' + f2(P));
      at(tp, P[0], P[1]); at(nd, C0[0], C0[1]); at(hd, H[0], H[1]); at(kb, H[0], H[1], 1, svgA(m, H) + 90);
    } };
  }
  /* ابزار پرگار و خط‌کشِ صحنه: use(a, مرکز, شعاع پیکسلی, زاویهٔ شروع, عدد خط‌کش) → پیشرفت کمان (۰..۱)
     a: ۰–۰٫۳ دهانه روی خط‌کش باز می‌شود، ۰٫۳–۰٫۸۸ پرگار می‌چرخد، ۰٫۸۸–۱ می‌رود */
  function ckit(L, pxcm, ncm, ev) {
    var cp = compE(L), ru = ncm ? mrulE(L, pxcm, ncm, ev) : null, used = 0;
    return { cp: cp, ru: ru, begin: function () { used = 0; }, end: function () { if (!used) { cp.draw(0, 0, 0); if (ru) op(ru.g, 0); } },
      use: function (a, C0, r, a0, rd) {
        if (a <= 0) return 0; if (a >= 1) return 1; used = 1; a0 = a0 || 0;
        var uO = eio(cl((a - .06) / .22)), uR = eio(cl((a - .3) / .58)), uX = cl((a - .88) / .12);
        cp.draw(C0, pol(C0, Math.max(2, r * uO), a0 + 360 * uR), cl(a * 8) * (1 - uX));
        if (ru) { if (a < .4) { ru.place(cl(a * 6), C0, -a0, cl((a - .3) / .1)); ru.read(uO >= 1 ? 1 : 0, rd || 0); } else op(ru.g, 0); }
        return uR;
      } };
  }
  /* دایره‌ای که با پرگار کشیده می‌شود (خط و رنگ داخلش) */
  /* پرگار دو مرحله‌ای: a1 باز شدن دهانه روی خط‌کش و ماندن با خط‌کش، a2 چرخیدن و کشیدن */
  function c2(a1, a2) { return a2 > 0 ? .29 + .71 * a2 : .29 * a1; }
  function ccirc(L, col, w, fill, dash) {
    var f = S(L, 'circle', { fill: fill || 'none', stroke: 'none' }), e = arcE(L, col, w, dash); op(f, 0);
    return { e: e, f: f, set: function (kit, a, C0, r, a0, rd, fd) {
      var u = kit.use(a, C0, r, a0, rd), F = fd == null ? 1 : fd; e.set(u > 0 ? 1 : 0, C0, r, a0 || 0, 360 * u, F);
      f.setAttribute('cx', C0[0]); f.setAttribute('cy', C0[1]); f.setAttribute('r', r); op(f, a > 0 ? cl((a - .82) / .18) * F : 0);
    } };
  }
  /* طول، بریدن و نقطهٔ روی مسیر شکسته */
  function plen(pts) { var s = 0; for (var i = 1; i < pts.length; i++) s += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return s; }
  function cutP(pts, u) {
    if (u >= 1) return pts.slice(); var T0 = plen(pts) * cl(u), s = 0, o = [pts[0]];
    for (var i = 1; i < pts.length; i++) { var d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); if (s + d >= T0) { o.push(l2(pts[i - 1], pts[i], d ? (T0 - s) / d : 0)); return o; } s += d; o.push(pts[i]); }
    return o;
  }
  function walkP(pts, u) { var q = cutP(pts, u); return q[q.length - 1]; }
  /* همان مسیر، صاف‌شده روی خطی از Q در جهت deg (درجهٔ svg) */
  function strP(pts, Q, deg) { var ux = Math.cos((deg || 0) * RAD), uy = Math.sin((deg || 0) * RAD), s = 0, o = [Q]; for (var i = 1; i < pts.length; i++) { s += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); o.push([Q[0] + ux * s, Q[1] + uy * s]); } return o; }
  function morph(A1, B1, u) { var e = eio(u); return A1.map(function (q, k) { return l2(q, B1[k], e); }); }
  /* خط شکستهٔ باز که کم‌کم کشیده می‌شود */
  function opl(p, col, w, dash) {
    var e = S(p, 'path', { fill: 'none', stroke: col || INK, 'stroke-width': w || 5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-dasharray': dash || null }); op(e, 0);
    return { g: e, set: function (a, pts, fd) { if (a <= 0 || fd === 0) { op(e, 0); return; } op(e, fd == null ? 1 : fd); e.setAttribute('d', pathL(cutP(pts, eio(a)))); } };
  }
  /* دنبال کردن دور شکل: تکه‌ها [مسیر، رنگ]؛ نقطه‌ای که راه می‌رود و ردّ رنگی هر تکه */
  function tracer(L, parts, w) {
    var tr = parts.map(function (q) { return opl(L, q[1], w || 7); }), dt = dotE(L, RED, 7), Ls = parts.map(function (q) { return plen(q[0]); }), tot = Ls.reduce(function (u, v) { return u + v; }, 0);
    return { set: function (a, fd) {
      var F = fd == null ? 1 : fd, s = cl(a) * tot, acc = 0, cur = null;
      parts.forEach(function (q, k) { var u = Ls[k] ? cl((s - acc) / Ls[k]) : 0; tr[k].set(u > 0 ? 1 : 0, cutP(q[0], u), F); if (u > 0 && u < 1) cur = walkP(q[0], u); acc += Ls[k]; });
      if (cur && a < 1) { at(dt, cur[0], cur[1]); op(dt, F); } else op(dt, 0);
    } };
  }
  /* دایرهٔ غلتان: محیط رنگی‌اش روی زمین باز می‌شود. set(a, x0, زمین, u پیشرفت غلتیدن، محو) */
  function roller(L, R, col, fill) {
    var gr = S(L, 'line', { stroke: col, 'stroke-width': 7, 'stroke-linecap': 'round' }), st = S(L, 'line', { stroke: RED, 'stroke-width': 3 }), c = g(L);
    var dk = S(c, 'circle', { r: R, fill: fill || 'rgba(255,224,102,.55)', stroke: '#ced4da', 'stroke-width': 2, 'stroke-dasharray': '5 4' }), rim = S(c, 'path', { fill: 'none', stroke: col, 'stroke-width': 7, 'stroke-linecap': 'round' });
    var sp = S(c, 'line', { x1: 0, y1: 0, stroke: '#868e96', 'stroke-width': 2.5 }), hb = S(c, 'circle', { r: 4, fill: INK }), mk = S(c, 'circle', { r: 6.5, fill: RED, stroke: '#fff', 'stroke-width': 2 });
    op(c, 0); op(gr, 0); op(st, 0);
    return { R: R, set: function (a, x0, G, u, fd) {
      var F = (fd == null ? 1 : fd) * cl(a * 2); if (F <= 0) { op(c, 0); op(gr, 0); op(st, 0); return x0; }
      var th = 360 * eio(cl(u)), cxp = x0 + R * th * RAD; at(c, cxp, G - R); op(c, F);
      rim.setAttribute('d', th >= 359.5 ? 'M0 0' : pathL(arcPts([0, 0], R, -90 - th, -(360 - th))));
      var m = pol([0, 0], R, -90 - th); sp.setAttribute('x2', f1(m[0])); sp.setAttribute('y2', f1(m[1])); at(mk, m[0], m[1]);
      st.setAttribute('x1', x0); st.setAttribute('x2', x0); st.setAttribute('y1', G - 12); st.setAttribute('y2', G + 12); op(st, F);
      if (th > 0) { gr.setAttribute('x1', x0); gr.setAttribute('y1', G); gr.setAttribute('x2', f1(cxp)); gr.setAttribute('y2', G); op(gr, F); } else op(gr, 0);
      return cxp;
    } };
  }
  /* نوار متر: نوار زرد پهن با خط‌های ریز */
  function tapeE(p) {
    var c = g(p), b = S(c, 'path', { fill: 'none', stroke: '#fcc419', 'stroke-width': 12, 'stroke-linecap': 'butt', 'stroke-linejoin': 'round' }), t = S(c, 'path', { fill: 'none', stroke: '#7a4b00', 'stroke-width': 6, 'stroke-dasharray': '1.4 7.6' });
    op(c, 0); return { g: c, set: function (pts, fd) { if (!pts || fd <= 0) { op(c, 0); return; } var d = pathL(pts); b.setAttribute('d', d); t.setAttribute('d', d); op(c, fd); } };
  }
  /* میله: عرض متغیر */
  function barE(p, fill, stroke) { var e = S(p, 'rect', { fill: fill, stroke: stroke || 'none', 'stroke-width': 2, rx: 3 }); op(e, 0); return e; }
  function barSet(e, a, x, y, w, h) { if (a <= 0 || w <= .5) { op(e, 0); return; } op(e, cl(a * 3)); e.setAttribute('x', f1(x)); e.setAttribute('y', f1(y - h / 2)); e.setAttribute('width', f1(w)); e.setAttribute('height', h); }
  /* محیط (میلهٔ صورتی به طول C) و قطرها (میله‌های آبی به طول D) که یکی‌یکی رویش می‌نشینند */
  function fitBar(L, n) {
    var pk = barE(L, LPNK, PNK), lf = barE(L, 'rgba(255,212,59,.95)', '#f08c00'), bl = [], nb = [];
    for (var j = 0; j < n; j++) { bl.push(barE(L, LSKY, BLUE)); nb.push(nl(L, String(j + 1), BLUE, 14)); }
    return { set: function (aC, aF, x0, y, Cp, Dp, aL, fd) {
      var F = fd == null ? 1 : fd; barSet(pk, aC * F, x0, y, Cp * eio(aC), 18);
      for (var j = 0; j < n; j++) { var u = cl(aF * n - j), xx = x0 + j * Dp; barSet(bl[j], u * F, lerp(x0, xx, eio(u)), y - 22 * (1 - eio(u)) - 0, Dp, 10); put(nb[j], xx + Dp / 2, y - 18, u >= 1 ? F : 0); }
      barSet(lf, (aL || 0) * F, x0 + n * Dp, y, Math.max(0, Cp - n * Dp), 18);
    } };
  }
  /* جدول ساده: ستون‌ها (مرکز x، پهنا)، ردیف‌ها (y)، ارتفاع ردیف */
  function tbl(L, cols, ys, h, head) {
    var c = g(L);
    ys.forEach(function (y, r) { cols.forEach(function (q) { K.rr(c, q[0] - q[1] / 2, y - h / 2, q[1], h, 0, r === 0 ? (head || '#ffa8a8') : r % 2 ? '#fff3bf' : '#ffec99', '#7048e8', 1.5); }); });
    op(c, 0); return c;
  }
  /* گلدان و فواره و چیزهای کوچک */
  function potE(p) { var c = g(p); S(c, 'circle', { r: 12, fill: '#8c5a2b', stroke: '#5c3d1e', 'stroke-width': 2 }); for (var k = 0; k < 5; k++) { var q = pol([0, 0], 7, k * 72 + 90); S(c, 'circle', { cx: f1(q[0]), cy: f1(q[1]), r: 4.5, fill: '#e03131' }); } S(c, 'circle', { r: 3, fill: '#ffd43b' }); op(c, 0); return c; }
  function pcoT(e, x, y, a) { at(e, x, y); op(e, cl(a)); }

  /* ───────── شروع ───────── */
  A.intro = function (sv, cx) {
    var W = Wm(cx), bd = K.board(sv);
    var rib = g(sv); K.rr(rib, -200, -42, 400, 84, 42, C.teal); T(rib, 0, 2, 'محیط دایره', { size: 38, fill: '#fff', w: 900 });
    var chp = g(sv); K.rr(chp, -265, -22, 530, 44, 22, GOLD); T(chp, 0, 1, 'ریاضی پنجم · فصل ۶ · صفحه‌های ۱۶۵ تا ۱۶۹', { size: 20, fill: '#5c3d00', w: 900 });
    var sq = poly(sv, BLUE, LSKY, 4), rc = poly(sv, GRN, LGRN, 4), SQ = [[150, 130], [250, 130], [250, 230], [150, 230]], RC = [[320, 150], [480, 150], [480, 230], [320, 230]];
    var sl = [0, 1, 2, 3].map(function () { return sgm(sv, ORA, 7); }), rl = [0, 1, 2, 3].map(function () { return sgm(sv, ORA, 7); });
    var O = [190, 360], cr = arcE(sv, PNK, 5), cf = S(sv, 'circle', { cx: O[0], cy: O[1], r: 40, fill: LPNK }); op(cf, 0);
    var qm = K.qmark(sv, sv), ro = roller(sv, 40, PNK), pib = g(sv); K.rr(pib, -120, -26, 240, 52, 26, '#f3f0ff', PUR, 2.5); T(pib, 0, 1, 'عدد پی ≈ ۳٫۱۴', { size: 24, w: 900, fill: PUR });
    var road = ln(sv, '#ced4da', 9), cK = pc(sv, sv, 'کار در کلاس', BLUE, '#fff', 17), cT = pc(sv, sv, 'پنج تمرین', GRN, '#fff', 17);
    var tb = [1, 2, 3, 4, 5].map(function (k) { return eqc(sv, sv, String(k), GRN, 14); });
    var note = K.card(sv, sv, 360, 116, { fill: '#fff', stroke: C.teal });
    T(note, 0, -22, 'اول خودت فکر کن', { size: 26, w: 900, raw: true }); T(note, 0, 24, 'جوابت را بنویس، بعد «ادامه»', { size: 22, fill: C.green, w: 900, raw: true });
    var bs = K.burst(sv, 18);
    return function (t, P, x) {
      var p = PPf(P, W); bd.set(x.clk);
      var o0 = 1 - p(1, 0, .6); pop(rib, 380, 150, P(0, .03, .8) * o0); pop(chp, 380, 222, P(0, .2, .7) * o0);
      var o1 = 1 - p(2, 0, .6), aS = p(1, 'مربع و مستطیل', .8) * o1;
      sq.set(aS, SQ, aS * .8); rc.set(aS, RC, aS * .8);
      /* ضلع‌ها یکی‌یکی رنگ می‌شوند: جمع ضلع‌ها */
      for (var k = 0; k < 4; k++) { var u = p(1, 'مربع و مستطیل', .4, .08 + k * .05) * o1; sl[k].set(u, SQ[k], SQ[(k + 1) % 4]); rl[k].set(u, RC[k], RC[(k + 1) % 4]); }
      var aC = p(1, 'دایره ضلع', 1) * o1; cr.set(aC, O, 40, -90, 360, o1); op(cf, aC * o1 * .8);
      pop(qm, 300, 330, p(1, 'ضلع ندارد', .6) * o1 * (1 - p(1, 'اندازه گرفت', .5)));
      var aR = p(1, 'اندازه گرفت', 2) * o1; op(cf, aC * o1 * .8 * (1 - cl(aR * 4))); if (aR > 0) op(cr.g, 0);
      ro.set(aR > 0 ? 1 : 0, O[0], O[1] + 40, aR, o1);
      pop(pib, 560, 450, p(1, 'عدد پی', .7) * o1);
      var o3 = 1 - p(3, 0, .6), aRd = p(2, 0, .8) * o3;
      lnSet(road, aRd, 660, 250, 100, 250);
      chipAt(cK, 540, 200, p(2, 'کار در کلاس', .6) * o3); chipAt(cT, 260, 200, p(2, 'پنج تمرین', .6) * o3);
      tb.forEach(function (e, k) { chipAt(e, 340 - k * 40, 300, p(2, 'پنج تمرین', .5, .02 + k * .015) * o3); });
      pop(note, 380, 280, p(3, 'هر جا فیلم', .7));
      bAt(bs, 380, 280, t, x, 3, W(3, 'ادامه'));
    };
  };

  /* ───────── ص۱۶۵ فعالیت ۱: حوض خانهٔ پارسا ───────── */
  A.pool = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['دور حوض با متر', 0, W(0, 'دورتادور حوض')], ['جاهای خالی', 0, W(0, 'جاهای خالی')]], gap: 300, cs: 21 }), L = Q.layer;
    var O = [490, 275], R = 150;
    S(L, 'circle', { cx: O[0], cy: O[1], r: R + 6, fill: 'none', stroke: '#dee2e6', 'stroke-width': 12 }); S(L, 'circle', { cx: O[0], cy: O[1], r: R, fill: 'rgba(116,192,252,.4)' });
    var fn = S(L, 'circle', { cx: O[0], cy: O[1], r: 9, fill: '#a5d8ff', stroke: SKY, 'stroke-width': 2 }), ring = S(L, 'circle', { cx: O[0], cy: O[1], r: 10, fill: 'none', stroke: SKY, 'stroke-width': 2.5 }); op(ring, 0);
    var PA = [150, -30, 70, 230, 280, 10], pots = PA.map(function () { return potE(L); }), P1 = pol(O, R, 150), P2 = pol(O, R, -30), P3 = pol(O, R, 70);
    var n1 = nl(L, '1', INK, 18), n2 = nl(L, '2', INK, 18), rim = arcE(L, PNK, 6), sp = [0, 1, 2, 3, 4, 5].map(function () { return sgm(L, GOLD, 3, '6 5'); }), tk = sp.map(function () { return tks(L, ORA); });
    var cD = dotE(L, INK, 7), rad = sgm(L, RED, 5), dia = sgm(L, BLUE, 5), tA = tks(L, BLUE), tB = tks(L, BLUE), hA = halo(L, GOLD, 12), hB = halo(L, GOLD, 12);
    var walk = arcE(L, PUR, 9), wd = dotE(L, PUR, 8);
    var CA = CS(sv, L, [{ t: 'الف: دایره', i: 1, n: 'دایره است', x: 135, y: 170, c: PNK, r: 1 }, { t: 'ب: مرکز', i: 2, n: 'مرکز دایره', x: 135, y: 230, c: INK, r: 1 },
      { t: 'پ: شعاع', i: 3, n: 'شعاع دایره', x: 135, y: 290, c: RED, r: 1 }, { t: 'ت: قطر = دو شعاع', i: 4, n: 'دو شعاع', x: 135, y: 350, c: BLUE, r: 1 },
      { t: 'ث: محیط', i: 5, n: 'محیط دایره', x: 135, y: 410, c: PUR, r: 1 }]);
    var thk = think(sv, L), bs = K.burst(L, 16);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      pots.forEach(function (e, k) { var q = pol(O, R + 4, PA[k]); pcoT(e, q[0], q[1], 1); });
      segLab(n1, P1, pol(O, R + 40, 150), 0, 1); segLab(n2, P2, pol(O, R + 40, -30), 0, 1);
      /* الف: لبهٔ حوض رنگ می‌شود؛ شش خط از فواره تا لبه، همه هم‌اندازه */
      var o2 = 1 - p(2, 0, .5); rim.set(p(1, 0, 1.6), O, R, 90, 360, o2 * .9 + .1 * cl(p(1, 0, 1.6)));
      sp.forEach(function (s, k) { var q = pol(O, R, k * 60 + 40), u = p(1, 'یک فاصله', .6, k * .03) * o2; s.set(u, O, q); tk[k].set(u, O, q, 1); });
      /* ب: مرکز؛ فواره موج می‌زند */
      dotAt(cD, O, p(2, 0, .5)); var fr = (x.clk * .9) % 1; ring.setAttribute('r', f1(10 + 26 * fr)); op(ring, p(2, 'مرکز', .5) * (1 - fr));
      rad.set(p(3, 0, 1), O, P3);
      /* ت: قطر از گلدان ۱ تا ۲؛ دو نیمه‌اش دو شعاع */
      dia.set(p(4, 0, 1.2), P1, P2); var aH = p(4, 'دو شعاع', .6); tA.set(aH, P1, O, 2); tB.set(aH, O, P2, 2);
      haloSet(hA, pathL([P1, O]), glow(p(4, 'هر قطر', 1.2))); haloSet(hB, pathL([O, P2]), glow(p(4, 'هر قطر', 1.2, .1)));
      /* ث: پارسا دورتادور حوض را با متر می‌رود */
      var aW = p(5, 'دورتادور', 2.6); walk.set(aW > 0 ? 1 : 0, O, R + 2, 150, -360 * eio(aW)); var wq = pol(O, R + 2, 150 - 360 * eio(aW)); dotAt(wd, wq, aW > 0 && aW < 1 ? 1 : 0);
      CA.draw(p); thk(x, shw, 640, 120);
      bAt(bs, 135, 410, t, x, 5, W(5, 'محیط دایره'));
    };
  };

  /* ───────── فعالیت ۲: چندضلعی درون دایره (هرچه ضلع بیشتر، نزدیک‌تر) ───────── */
  A.poly = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['کدام نزدیک‌تر؟', 0, W(0, 'نزدیک')], ['چه پیشنهادی؟', 0, W(0, 'پیشنهادی')]], gap: 300, cs: 21 }), L = Q.layer;
    var R = 100, C1 = [560, 220], C2 = [250, 220], K1 = .34;
    function ngon(c, n) { var o = []; for (var k = 0; k < n; k++) o.push(pol(c, R, 90 + k * 360 / n)); return o; }
    function gaps(c, n) { var o = []; for (var k = 0; k < n; k++) o.push(pathL(arcPts(c, R, 90 + k * 360 / n, 360 / n), true)); return o; }
    var c1 = arcE(L, INK, 3), c2 = arcE(L, INK, 3), H6 = ngon(C1, 6), g6 = gaps(C1, 6);
    var gp = g6.map(function (d) { return S(L, 'path', { d: d, fill: 'rgba(250,82,82,.55)', stroke: 'none' }); }); gp.forEach(function (e) { op(e, 0); });
    var g2 = S(L, 'path', { fill: 'rgba(250,82,82,.55)', stroke: 'none' }); op(g2, 0);
    var s6 = H6.map(function () { return sgm(L, BLUE, 4); }), d6 = H6.map(function () { return dotE(L, BLUE, 5); }), pn = S(L, 'path', { fill: 'none', stroke: TEAL, 'stroke-width': 4, 'stroke-linejoin': 'round' }); op(pn, 0);
    var ha = arcE(L, GOLD, 10), hc = halo(L, BLUE, 9);
    var bC1 = barE(L, LPNK, PNK), bC2 = barE(L, LPNK, PNK), b6 = H6.map(function () { return barE(L, LSKY, BLUE); }), bN = barE(L, 'rgba(99,230,190,.8)', TEAL);
    var lb1 = pc(sv, L, 'محیط دایره', PNK, '#fff', 14), lb2 = pc(sv, L, 'محیط چندضلعی', BLUE, '#fff', 14), nN = pc(sv, L, '۱۲ ضلع', TEAL, '#fff', 15), tk1 = tick(L, .7), cr1 = cross(L, .7);
    var CA = CS(sv, L, [{ t: 'محیط چندضلعی = جمع ضلع‌ها', i: 1, n: 'جمع کردن', x: 380, y: 75, c: BLUE, r: 1, o: 2 }, { t: 'ضلع، کوتاه‌تر از کمان', i: 2, n: 'میان', x: 380, y: 75, c: RED, r: 1, o: 3 },
      { t: 'نقطه‌های بیشتر، ضلع‌های کوتاه‌تر', i: 5, n: 'پیشنهاد', x: 380, y: 75, c: GRN, r: 1, bg: '#ebfbee' }]);
    var thk = think(sv, L), bs = K.burst(L, 16);
    var Cp = 2 * Math.PI * R * K1, side6 = R * K1;
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      c1.set(p(1, 0, .9), C1, R, 90, 360); c2.set(p(1, 0, .9, .05), C2, R, 90, 360);
      /* شش نقطه و شش ضلع یکی‌یکی؛ هر ضلع روی میلهٔ پایین می‌نشیند */
      for (var k = 0; k < 6; k++) { var u = p(1, 'جمع کردن', .45, k * .06); dotAt(d6[k], H6[k], cl(u * 3)); s6[k].set(u, H6[k], H6[(k + 1) % 6]); barSet(b6[k], u, 500 + k * side6, 420, side6 * eio(u), 14); }
      barSet(bC1, p(1, 'خط', .8), 500, 445, Cp * eio(p(1, 'خط', .8)), 14); chipAt(lb2, 400, 420, p(1, 'خط', .5)); chipAt(lb1, 400, 446, p(1, 'خط', .5, .1));
      /* یک ضلع و کمانش: کمان بیرون‌تر است */
      ha.set(p(2, 'کمان دایره', 1), C1, R + 1, 90, 60, 1 - p(3, 0, .5)); haloSet(hc, pathL([H6[0], H6[1]]), glow(p(2, 'کمان دایره', 1.6)));
      /* شکل اول: شش فاصلهٔ قرمز بزرگ */
      var ph = (x.clk % 2.4) / 2.4; gp.forEach(function (e, k) { op(e, p(3, 0, .6, k * .02) * (.55 + .45 * glow(cl(ph * 1.6 - k * .1)))); });
      put(cr1, 680, 360, p(3, 'زیاد', .5) * (1 - p(5, 0, .5)));
      /* شکل دوم: ۱۲ ضلع، بعد ۲۴ و ۴۸ (پیشنهاد) */
      var a12 = p(4, 0, 1.2), n = a12 <= 0 ? 0 : 12, aM = p(5, 'نقطه‌های بیشتری', 1.5), aM2 = p(5, 'بیشتر شبیه', 1.5);
      if (aM > 0) n = aM2 > 0 ? 48 : 24;
      if (n) { var Hn = ngon(C2, n), gN = gaps(C2, n).join(' '); pn.setAttribute('d', pathL(cutP(Hn.concat([Hn[0]]), eio(a12)))); op(pn, 1); g2.setAttribute('d', gN); op(g2, a12 * (n === 12 ? .9 : n === 24 ? .6 : .35)); setT(nN.querySelector('text'), n + ' ضلع'); }
      else { op(pn, 0); op(g2, 0); }
      chipAt(nN, 250, 360, a12);
      var Pn = n ? 2 * n * R * Math.sin(Math.PI / n) * K1 : 0;
      barSet(bN, a12, 90, 420, Pn * eio(a12), 14); barSet(bC2, a12, 90, 445, Cp * eio(a12), 14);
      put(tk1, 330, 360, p(4, 'پس محیط', .5));
      CA.draw(p); thk(x, shw, 400, 330);
      bAt(bs, 250, 220, t, x, 5, W(5, 'بیشتر شبیه'));
    };
  };

  /* ───────── فعالیت ۳ الف: مرکز، شعاع، قطر، محیط (هر کدام با ابزار) ───────── */
  A.names = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['کلمه‌های مناسب', 0, W(0, 'کلمه')]], cs: 22 }), L = Q.layer, ck = ckit(L), kit = rk(L, 30, 10);
    var O = [450, 270], R = 140, cc = ccirc(L, INK, 4, 'rgba(255,255,255,.6)'), cD = dotE(L, INK, 7), Pr = pol(O, R, 215), Pa = pol(O, R, 130), Pb = pol(O, R, -50);
    var rad = rseg(L, RED, 5), dia = rseg(L, BLUE, 5), brc = arcE(L, ORA, 4), per = arcE(L, PNK, 4, '9 7'), pen = pencilE(L);
    var CA = CS(sv, L, [{ t: 'مرکز', i: 1, n: 'مرکز', x: 505, y: 240, c: INK, r: 1, z: 18 }, { t: 'شعاع', i: 2, n: 'شعاع', x: 405, y: 338, c: RED, r: 1, z: 18 },
      { t: 'قطر', i: 3, n: 'قطر', x: 600, y: 410, c: BLUE, r: 1, z: 18 }, { t: 'شعاع', i: 3, n: 'همان شعاع', x: 590, y: 270, c: ORA, r: 1, z: 15 },
      { t: 'قطر = ۲ × شعاع', i: 3, n: 'همان شعاع', x: 160, y: 200, c: BLUE, r: 1, d: .1 }, { t: 'محیط', i: 4, n: 'محیط دایره', x: 640, y: 130, c: PNK, r: 1, z: 18 }]);
    var thk = think(sv, L), bs = K.burst(L, 16);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x); ck.begin(); kit.begin();
      /* مرکز: سوزن پرگار همین‌جاست؛ همهٔ نقطه‌های دایره یک فاصله دارند */
      cc.set(ck, p(1, 0, 2.6), O, R, 0); dotAt(cD, O, p(1, 0, .4));
      rad.set(kit, p(2, 0, 2), O, Pr);
      dia.set(kit, p(3, 0, 2.2), Pa, Pb);
      /* کمانک نارنجی روی نیمهٔ قطر */
      var aB = p(3, 'کمانک', 1); if (aB > 0) { var m = mid(O, Pb); brc.set(aB, m, R / 2, dirA(m, O), -180); } else brc.set(0);
      /* محیط: مداد دور دایره را خط‌چین می‌کشد */
      var aP = p(4, 0, 2.2); per.set(aP, O, R + 14, 90, 360); var pq = pol(O, R + 14, 90 + 360 * eio(aP)); penAt(pen, pq, aP > 0 && aP < 1 ? 1 : 0);
      CA.draw(p); ck.end(); kit.end(); thk(x, shw, 640, 300);
      bAt(bs, 640, 130, t, x, 4, W(4, 'محیط دایره'));
    };
  };

  /* ───────── ص۱۶۶ ب: دایرهٔ شعاع ۱۰ با پرگار، متر دورش، بعد صاف (۹ پیکسل = ۱ سانتی‌متر) ───────── */
  A.tape = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['شعاع ۱۰ سانتی‌متر', 0, W(0, 'شعاع ده')], ['متر دور دایره', 0, W(0, 'متر را')]], gap: 300, cs: 21 }), L = Q.layer;
    var px = 9, R = 10 * px, O = [430, 205], ck = ckit(L, px, 12, 2), cc = ccirc(L, '#b07a3a', 4, 'rgba(230,190,130,.75)'), cD = dotE(L, INK, 5);
    var rd = dim(sv, L, '10', RED), dd = dim(sv, L, '20', BLUE), dl = sgm(L, BLUE, 3, '7 5'), rl = sgm(L, RED, 4);
    var tp = tapeE(L), cs0 = g(L); K.rr(cs0, -15, -15, 30, 30, 7, '#495057', '#212529', 2); S(cs0, 'circle', { r: 6, fill: '#fcc419' }); op(cs0, 0);
    var st = dotE(L, RED, 6), Pb = [O[0], O[1] + R], ARC = arcPts(O, R + 6, -90, -360), LN = strP(ARC, [110, 420], 0);
    var tn = [0, 1, 2, 3, 4, 5, 6].map(function (k) { return nl(L, String(k * 10), '#7a4b00', 13); }), mk = S(L, 'path', { d: 'M0 0 L-7 -14 L7 -14 Z', fill: RED }); op(mk, 0);
    var ck2 = ckit(L, 9, 6, 2), s1 = ccirc(L, PNK, 3, LPNK), s2 = ccirc(L, PUR, 3, LPUR), O1 = [620, 150], O2 = [640, 270];
    var CA = CS(sv, L, [{ t: 'محیط دایره', i: 2, n: 'محیط دایره', x: 640, y: 380, c: PNK, r: 1, o: 3 }, { t: 'حدود ۶۲٫۸ سانتی‌متر', i: 3, n: 'شصت و دو', x: 560, y: 470, c: GRN, r: 1, bg: '#ebfbee', z: 18 },
      { t: '۱۸٫۶', i: 4, n: 'هجده', x: 690, y: 105, c: PNK, r: 1 }, { t: '۳۱٫۴', i: 4, n: 'سی و یک', x: 640, y: 340, c: PUR, r: 1 }]);
    var thk = think(sv, L), bs = K.burst(L, 16);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x); ck.begin(); ck2.begin();
      var o4 = 1 - p(4, 0, .6) * .0;
      /* دهانهٔ پرگار روی خط‌کش ۱۰ سانتی‌متر؛ دایره کشیده می‌شود */
      cc.set(ck, c2(p(1, 'دهانهٔ پرگار', 2.6), p(1, 'آرام می‌چرخانیم', 3)), O, R, 0, 10); dotAt(cD, O, p(1, 'مرکز است', .4));
      var aRl = p(1, 'فاصله دارد', .7); rl.set(aRl, O, pol(O, R, 0)); rd.set(p(1, 'فاصله دارد', .8), O, pol(O, R, 0), -14);
      dl.set(p(1, 'قطرش', .8), pol(O, R, 90), pol(O, R, 270)); dd.set(p(1, 'قطرش', .9, .05), pol(O, R, 90), pol(O, R, 270), 22);
      /* متر از نقطهٔ پایین دور دایره می‌پیچد */
      dotAt(st, Pb, p(2, 0, .5) * (1 - p(3, 'صاف', .5)));
      var aW = p(2, 'دور دایره', 2.6), aS = p(3, 'صاف', 2);
      if (aS > 0) { var Mp = morph(ARC, LN, aS); tp.set(Mp, 1); at(cs0, Mp[Mp.length - 1][0] + 18, Mp[Mp.length - 1][1]); op(cs0, 1); }
      else if (aW > 0) { var cp = cutP(ARC, eio(aW)); tp.set(cp, 1); var e = cp[cp.length - 1]; at(cs0, e[0], e[1]); op(cs0, 1); }
      else { tp.set(null, 0); op(cs0, 0); }
      /* عددهای متر و نشانگر روی ۶۲٫۸ */
      tn.forEach(function (e, k) { put(e, 110 + k * 10 * px, 445, p(3, 'شصت و دو', .5, k * .02)); });
      var aM = p(3, 'شصت و دو', .8); if (aM > 0) { at(mk, 110 + 62.8 * px, 412); op(mk, aM); } else op(mk, 0);
      /* دایره‌های شعاع ۳ و ۵ هم با پرگار */
      s1.set(ck2, p(4, 'شعاع سه', 2.2), O1, 3 * px, 0, 3); s2.set(ck2, p(4, 'پنج', 2.4, .1), O2, 5 * px, 0, 5);
      CA.draw(p); ck.end(); ck2.end(); thk(x, shw, 640, 300);
      bAt(bs, 560, 470, t, x, 3, W(3, 'شصت و دو'));
    };
  };

  /* ───────── فعالیت ۳ پ: محیط ÷ قطر (جدول؛ زیرش قطرها روی میلهٔ محیط می‌نشینند) ───────── */
  A.ratio = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['محیط ÷ قطر', 0, W(0, 'تقسیم کنید')], ['تا یک رقم اعشار', 0, W(0, 'یک رقم')]], gap: 300, cs: 21 }), L = Q.layer;
    var CO = [[650, 90], [560, 90], [460, 110], [300, 210]], YS = [135, 180, 225, 270], tb = tbl(L, CO, YS, 45);
    ['شعاع دایره', 'قطر دایره', 'محیط دایره', 'محیط ÷ قطر'].forEach(function (h, k) { T(tb, CO[k][0], YS[0] + 1, h, { size: 15, w: 900, fill: '#5c3d00' }); });
    [['3', '6', '18.6'], ['5', '10', '31.4'], ['10']].forEach(function (r, i) { r.forEach(function (v, k) { T(tb, CO[k][0], YS[i + 1] + 1, v, { size: 18, w: 900, fill: INK, ltr: true }); }); });
    var c20 = txtE(L, '20', BLUE, 19), c62 = txtE(L, '62.8', BLUE, 19), q = [0, 1, 2].map(function () { return txtE(L, '3.1', GRN, 21); });
    var hr = halo(L, ORA, 5), hc = halo(L, GRN, 8), fb = [0, 1, 2].map(function () { return fitBar(L, 3); }), BY = [335, 385, 435], X0 = 110, sc = 5;
    var DT = [[18.6, 6], [31.4, 10], [62.8, 20]];
    var CA = CS(sv, L, [{ t: 'محیط', i: 1, n: 0, x: 475, y: 335, c: PNK, r: 1, z: 14, d: .1 }, { t: 'قطر', i: 1, n: 'سه بار', x: 475, y: 372, c: BLUE, r: 1, z: 14 }, { t: '18.6 ÷ 6 = 3.1', i: 1, n: 'پس سه', x: 600, y: 335, c: INK }, { t: '31.4 ÷ 10 = 3.14', i: 2, n: 'سه و چهارده', x: 600, y: 385, c: INK },
      { t: '62.8 ÷ 20 = 3.14', i: 4, n: 'سه و چهارده', x: 600, y: 435, c: INK }, { t: 'همیشه کمی بیشتر از ۳', i: 5, n: 'کمی بیشتر', x: 380, y: 484, c: GRN, r: 1, bg: '#ebfbee', z: 18 }]);
    var thk = think(sv, L), bs = K.burst(L, 16);
    function rowBox(i) { return pathL([[CO[3][0] - 105, YS[i] - 22], [CO[0][0] + 45, YS[i] - 22], [CO[0][0] + 45, YS[i] + 22], [CO[3][0] - 105, YS[i] + 22]], true); }
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x); op(tb, 1);
      var act = p(4, 0, .1) > 0 ? 3 : p(3, 0, .1) > 0 ? 3 : p(2, 0, .1) > 0 ? 2 : p(1, 0, .1) > 0 ? 1 : 0;
      haloSet(hr, act ? rowBox(act) : '', act && p(5, 0, .5) < 1 ? 1 - p(5, 0, .5) : 0);
      /* ردیف سوم: قطر و محیط را خودمان می‌نویسیم */
      put(c20, CO[1][0], YS[3] + 1, p(3, 'قطر بیست', .5)); put(c62, CO[2][0], YS[3] + 1, p(3, 'شصت و دو', .5));
      var A1 = [[p(1, 0, .8), p(1, 'سه بار', 1.2), p(1, 'شش دهم تقسیم', .5)], [p(2, 0, .8), p(2, 'تقسیم بر ده', 1.2), p(2, 'ممیز', .5)], [p(3, 'شصت و دو', .8), p(4, 0, 1.4), p(4, 'سه و چهارده', .5)]];
      fb.forEach(function (f, i) { f.set(A1[i][0], A1[i][1], X0, BY[i], DT[i][0] * sc, DT[i][1] * sc, A1[i][2]); });
      put(q[0], CO[3][0], YS[1] + 1, p(1, 'پس سه', .5)); put(q[1], CO[3][0], YS[2] + 1, p(2, 'تا یک رقم', .5)); put(q[2], CO[3][0], YS[3] + 1, p(4, 'باز هم', .5));
      haloSet(hc, pathL([[CO[3][0] - 40, YS[1] - 18], [CO[3][0] + 40, YS[1] - 18], [CO[3][0] + 40, YS[3] + 18], [CO[3][0] - 40, YS[3] + 18]], true), p(5, 0, .6));
      CA.draw(p); thk(x, shw, 640, 400);
      bAt(bs, 380, 484, t, x, 5, W(5, 'کمی بیشتر'));
    };
  };

  /* ───────── کادر کتاب: عدد پی (دایره می‌غلتد؛ قطر سه بار و کمی بیشتر روی محیطش جا می‌شود) ───────── */
  A.pi = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['محیط ÷ قطر ≈ ۳٫۱۴', 0, W(0, 'تقریباً')], ['محیط = ؟ × ؟', 0, W(0, 'بنابراین')]], gap: 300, cs: 21 }), L = Q.layer;
    var R = 60, D = 120, x0 = 140, G = 300, ro = roller(L, R, PNK), Ce = [x0 + Math.PI * D, G - R], dl = sgm(L, BLUE, 6), Ds = [Ce[0] - R, Ce[1]], De = [Ce[0] + R, Ce[1]];
    var cp = [0, 1, 2].map(function () { return sgm(L, BLUE, 7); }), cn = [0, 1, 2].map(function (k) { return nl(L, String(k + 1), BLUE, 18); }), lf = halo(L, GOLD, 14), lt = nl(L, '0.14', ORA, 16);
    var r1 = sgm(L, RED, 6), r2c = g(L), r2 = S(r2c, 'line', { x1: Ce[0], y1: Ce[1], x2: Ce[0] + R, y2: Ce[1], stroke: RED, 'stroke-width': 6, 'stroke-linecap': 'round', 'stroke-dasharray': '10 6' }); op(r2c, 0);
    var CA = CS(sv, L, [{ t: 'محیط ÷ قطر ≈ ۳٫۱۴', i: 3, n: 0, x: 250, y: 400, c: PUR, r: 1 }, { t: 'عدد پی', i: 3, n: 'پی', x: 560, y: 400, c: PUR, r: 1, bg: '#f3f0ff', z: 20 },
      { t: 'محیط دایره = قطر × ۳٫۱۴', i: 4, n: 'محیط دایره برابر', x: 380, y: 455, c: GRN, r: 1, bg: '#ebfbee', z: 21 }, { t: 'قطر = شعاع × ۲', i: 5, n: 'دو برابر', x: 400, y: 95, c: RED, r: 1 }]);
    var thk = think(sv, L), bs = K.burst(L, 16);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      /* دایره روی زمین می‌غلتد و محیطش صورتی روی زمین می‌ماند */
      var aR = p(1, 'می‌غلتانیم', 3.2); ro.set(1, x0, G, aR);
      var o5 = 1 - p(5, 0, .5); dl.set(p(1, 'نخ صاف', .8), Ds, De, o5);
      /* قطر یک بار، دو بار، سه بار */
      ['یک بار', 'دو بار', 'سه بار'].forEach(function (nd, j) {
        var u = p(2, nd, 1), e = eio(u), d1 = [x0 + j * D, G + 16], d2 = [x0 + (j + 1) * D, G + 16], hop = -70 * Math.sin(e * Math.PI);
        cp[j].set(u > 0 ? 1 : 0, add(l2(Ds, d1, e), [0, hop]), add(l2(De, d2, e), [0, hop])); put(cn[j], x0 + j * D + R, G + 38, u >= 1 ? 1 : 0);
      });
      var aL = p(2, 'چهارده صدم', .6); haloSet(lf, pathL([[x0 + 3 * D, G + 16], [x0 + Math.PI * D, G + 16]]), aL > 0 ? .5 + .5 * glow(cl((x.clk % 1.5) / 1.5)) : 0); put(lt, x0 + 3 * D + 9, G + 40, aL);
      /* شعاع دو برابر: قطر */
      r1.set(p(5, 0, .7), Ce, [Ce[0] + R, Ce[1]]); pcAt(r2c, Ce, Ce, 180 * eio(p(5, 'دو برابر', 1)), p(5, 'دو برابر', .4));
      CA.draw(p); thk(x, shw, 640, 140);
      bAt(bs, 380, 455, t, x, 4, W(4, 'محیط دایره برابر'));
    };
  };

  /* ───────── فعالیت ۳ ت: قطر ۲ سانتی‌متر (۳۰ پیکسل = ۱ سانتی‌متر؛ دایره روی خط‌کش می‌غلتد) و حوض ۲ متری ───────── */
  A.two = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['قطر ۲ سانتی‌متر', 0, W(0, 'دو سانتی')], ['قطر ۲ متر', 0, W(0, 'دو متر')]], gap: 300, cs: 21 }), L = Q.layer;
    var px = 30, R = 30, O = [200, 230], G = 260, ck = ckit(L, px, 3), cc = ccirc(L, PNK, 4, LPNK), ro = roller(L, R, PNK, LPNK), ru = mrulE(L, px, 7, 1);
    var O2 = [570, 225], R2 = 100, pl = S(L, 'circle', { cx: O2[0], cy: O2[1], r: R2, fill: 'rgba(116,192,252,.4)', stroke: '#dee2e6', 'stroke-width': 6 }); op(pl, 0);
    var dm = dim(sv, L, '۲ متر', BLUE), dl = sgm(L, BLUE, 3, '7 5'), ma = [0, 1, 2, 3, 4, 5].map(function (k) { return arcE(L, k % 2 ? ORA : GRN, 8); }), mn = ma.map(function (e, k) { return nl(L, String(k + 1), k % 2 ? ORA : GRN, 15); }), ml = arcE(L, RED, 8);
    var pots = [0, 1, 2, 3, 4, 5].map(function () { return potE(L); });
    var CA = CS(sv, L, [{ t: '2 × 3.14', i: 1, n: 0, x: 270, y: 345, c: INK }, { t: '2 × 314 = 628', i: 2, n: 'ششصد', x: 270, y: 390, c: INK },
      { t: 'دو رقم اعشار', i: 2, n: 'دو رقم اعشار', x: 270, y: 435, c: ORA, r: 1 }, { t: '۶٫۲۸ سانتی‌متر', i: 2, n: 'شش و بیست', x: 270, y: 480, c: GRN, r: 1, bg: '#ebfbee', z: 18 },
      { t: '۶٫۲۸ متر', i: 3, n: 'شش و بیست', x: 570, y: 380, c: GRN, r: 1, bg: '#ebfbee', z: 18 }, { t: 'کمی بیشتر از ۶ متر', i: 4, n: 'بیشتر از شش', x: 570, y: 430, c: ORA, r: 1 }]);
    var thk = think(sv, L), bs = K.burst(L, 16);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x); ck.begin();
      /* دایرهٔ قطر ۲ (دهانهٔ ۱ سانتی‌متر) کشیده می‌شود، بعد روی لبهٔ خط‌کش یک دور می‌غلتد */
      var aD = p(1, 0, 2.6), aR = p(2, 0, 2.6); cc.set(ck, aD, O, R, 0, 1, aR > 0 ? 0 : 1);
      ro.set(aR > 0 ? 1 : 0, O[0], G, aR); ru.place(p(1, 'سه و چهارده', .6), [O[0], G + 33], 0); ru.read(aR >= 1 ? 1 : 0, 6.28);
      /* حوض دو متری: قطر، بعد شش تکهٔ یک‌متری روی لبه و یک تکهٔ کوچک */
      op(pl, p(3, 0, .6)); dl.set(p(3, 0, .8), pol(O2, R2, 180), pol(O2, R2, 0)); dm.set(p(3, 0, .9), pol(O2, R2, 180), pol(O2, R2, 0), -16);
      var sw = 180 / Math.PI;
      ma.forEach(function (e, k) { var u = p(4, 0, .4, k * .05); e.set(u, O2, R2, 90 - k * sw, -sw); var mq = pol(O2, R2 - 22, 90 - (k + .5) * sw); put(mn[k], mq[0], mq[1], u); var pq = pol(O2, R2 + 4, 90 - k * sw); pcoT(pots[k], pq[0], pq[1], cl(u * 3)); });
      ml.set(p(4, 'بیشتر از شش', .6), O2, R2, 90 - 6 * sw, -(360 - 6 * sw));
      CA.draw(p); ck.end(); thk(x, shw, 640, 120);
      bAt(bs, 270, 480, t, x, 2, W(2, 'شش و بیست'));
    };
  };

  /* ───────── ص۱۶۷ کار در کلاس ۱: اشیای گرد؛ پیدا کردن قطر با چرخاندن خط‌کش ───────── */
  A.objects = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['قطر را چطور؟', 0, W(0, 'قطر آن')], ['قطر بزرگ‌تر، محیط؟', 0, W(0, 'بزرگ')]], gap: 300, cs: 21 }), L = Q.layer;
    var IX = [610, 490, 370, 250], IY = 150, ic = IX.map(function () { return g(L); });
    S(ic[0], 'circle', { r: 30, fill: '#fff', stroke: '#e64980', 'stroke-width': 7 }); S(ic[0], 'path', { d: 'M0 0 L0 -18 M0 0 L12 4', stroke: INK, 'stroke-width': 3, 'stroke-linecap': 'round' });
    S(ic[1], 'circle', { r: 32, fill: '#e9ecef', stroke: '#adb5bd', 'stroke-width': 2 }); S(ic[1], 'circle', { r: 20, fill: 'none', stroke: 'rgba(116,192,252,.8)', 'stroke-width': 6 }); S(ic[1], 'circle', { r: 6, fill: '#fff', stroke: '#adb5bd', 'stroke-width': 2 });
    S(ic[2], 'circle', { r: 30, fill: '#ffd8a8', stroke: '#e8590c', 'stroke-width': 6 }); S(ic[2], 'circle', { r: 18, fill: '#e8590c', opacity: .5 });
    S(ic[3], 'circle', { r: 28, fill: '#74c0fc', stroke: '#1864ab', 'stroke-width': 4 }); S(ic[3], 'circle', { r: 9, fill: '#fff', stroke: '#1864ab', 'stroke-width': 2 });
    ic.forEach(function (e) { op(e, 0); });
    var hl = IX.map(function () { return arcE(L, ORA, 5); });
    var O = [290, 340], R = 95, px = 190 / 12, cd = g(L); S(cd, 'circle', { cx: O[0], cy: O[1], r: R, fill: '#e9ecef', stroke: '#adb5bd', 'stroke-width': 2 }); S(cd, 'circle', { cx: O[0], cy: O[1], r: 60, fill: 'none', stroke: 'rgba(177,151,252,.6)', 'stroke-width': 30 }); S(cd, 'circle', { cx: O[0], cy: O[1], r: 14, fill: '#fff', stroke: '#adb5bd', 'stroke-width': 2 }); op(cd, 0);
    var Aq = [O[0] - R, O[1]], ru = mrulE(L, px, 13, 2), ch_ = sgm(L, RED, 3), rv = nl(L, '', RED, 18), zd = dotE(L, RED, 5), cdr = arcE(L, ORA, 6);
    var cs = arcE(L, BLUE, 4), cb = arcE(L, PUR, 4), bS = barE(L, LSKY, BLUE), bB = barE(L, LPUR, PUR), Os = [520, 300], Ob = [640, 300];
    var CA = CS(sv, L, [{ t: 'ساعت ، سی‌دی ، لیوان ، تراش', i: 1, n: 'تراش', x: 430, y: 210, c: ORA, r: 1, o: 2 }, { t: 'قطر = بلندترین فاصله', i: 2, n: 'بلندترین', x: 560, y: 220, c: RED, r: 1, o: 4 },
      { t: '12 × 3.14 = 37.68', i: 3, n: 'سی و هفت', x: 560, y: 280, c: INK, o: 4 }, { t: 'قطر دو برابر', i: 4, n: 'دو برابر', x: 600, y: 455, c: PUR, r: 1 }, { t: 'محیط دو برابر', i: 4, n: 'دو برابر', x: 600, y: 490, c: PUR, r: 1, d: .15 }]);
    var thk = think(sv, L), bs = K.burst(L, 16);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      ic.forEach(function (e, k) { put(e, IX[k], IY, p(1, 0, .5, k * .05)); hl[k].set(p(1, 0, .7, .1 + k * .06), [IX[k], IY], 36, 90, -360, 1 - p(2, 0, .5)); });
      /* سی‌دی بزرگ: صفر خط‌کش روی لبه، سر دیگر می‌چرخد؛ بیشترین عدد = قطر */
      var aC = p(2, 0, .6); op(cd, aC); var aS = p(2, 'صفر', 4.5), dg = aS < .55 ? lerp(-42, 38, eio(aS / .55)) : lerp(38, 0, eio((aS - .55) / .4));
      ru.place(aS > 0 ? cl(aS * 6) : 0, Aq, dg, p(4, 0, .5)); dotAt(zd, Aq, aS > 0 ? 1 - p(4, 0, .5) : 0);
      var Lc = 2 * R * Math.cos(dg * RAD), Bq = [Aq[0] + Lc * Math.cos(dg * RAD), Aq[1] + Lc * Math.sin(dg * RAD)];
      ch_.set(aS > 0 ? 1 : 0, Aq, Bq, 1 - p(4, 0, .5)); if (aS > 0) setT(rv, (Lc / px).toFixed(1).replace(/\.0$/, '')); segLab(rv, Aq, Bq, 22, aS * (1 - p(4, 0, .5)), .8);
      cdr.set(p(3, 0, 1.6), O, R + 4, 180, -360, 1 - p(4, 0, .5));
      /* قطر دو برابر، محیط دو برابر */
      cs.set(p(4, 0, .8), Os, 30, 90, 360); cb.set(p(4, 0, .8, .05), Ob, 60, 90, 360);
      barSet(bS, p(4, 'محیط هم', .8), 470, 390, 2 * Math.PI * 30 * .5 * eio(p(4, 'محیط هم', .8)), 14); barSet(bB, p(4, 'محیط هم', .8, .05), 470, 415, 2 * Math.PI * 60 * .5 * eio(p(4, 'محیط هم', .8, .05)), 14);
      CA.draw(p); thk(x, shw, 640, 300);
      bAt(bs, 600, 490, t, x, 4, W(4, 'دو برابر'));
    };
  };

  /* ───────── کار در کلاس ۲: چرخ (قطر ۳۶) و سکه (شعاع ۱٫۵) ───────── */
  A.wheel = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['چرخ: ۳۶', 0, W(0, 'سی و شش')], ['سکه: ۱٫۵', 0, W(0, 'یک و پنج')]], gap: 300, cs: 21 }), L = Q.layer;
    var O = [250, 230], R = 110, wh = g(L); S(wh, 'circle', { cx: O[0], cy: O[1], r: R - 6, fill: '#f8f9fa', stroke: '#343a40', 'stroke-width': 14 });
    var spk = g(wh); for (var k = 0; k < 16; k++) { var q = pol([0, 0], R - 12, k * 22.5); S(spk, 'line', { x1: 0, y1: 0, x2: f1(q[0]), y2: f1(q[1]), stroke: '#adb5bd', 'stroke-width': 1.5 }); } S(spk, 'circle', { r: 12, fill: '#adb5bd', stroke: '#495057', 'stroke-width': 2 }); op(wh, 0);
    var Wa = pol(O, R, 150), Wb = pol(O, R, -30), wd = sgm(L, BLUE, 5), w36 = nl(L, '36', PNK, 20), wr = arcE(L, ORA, 7);
    var O2 = [570, 210], R2 = 75, cn = g(L); S(cn, 'circle', { cx: O2[0], cy: O2[1], r: R2, fill: '#dee2e6', stroke: '#868e96', 'stroke-width': 4 }); S(cn, 'circle', { cx: O2[0], cy: O2[1], r: R2 - 12, fill: 'none', stroke: '#ced4da', 'stroke-width': 2 }); op(cn, 0);
    var cr = sgm(L, RED, 5), c15 = nl(L, '1.5', RED, 18), cpc = g(L); S(cpc, 'line', { x1: O2[0], y1: O2[1], x2: O2[0] + R2, y2: O2[1], stroke: RED, 'stroke-width': 5, 'stroke-dasharray': '8 5', 'stroke-linecap': 'round' }); op(cpc, 0);
    var cdm = dim(sv, L, '3', RED), crr = arcE(L, ORA, 6), xx = cross(L, .7);
    var CA = CS(sv, L, [{ t: 'قطر: ۳۶', i: 1, n: 'قطر است', x: 250, y: 380, c: BLUE, r: 1, o: 2 }, { t: '36 × 314 = 11304', i: 2, n: 'یازده هزار', x: 250, y: 380, c: INK },
      { t: '36 × 3.14 = 113.04', i: 2, n: 'صد و سیزده', x: 250, y: 425, c: GRN, z: 20 }, { t: 'قطر: ۲ × ۱٫۵ = ۳', i: 3, n: 'سه است', x: 570, y: 335, c: RED, r: 1 },
      { t: '3 × 3.14 = 9.42', i: 4, n: 'نه و چهل', x: 570, y: 380, c: GRN, z: 20 }, { t: '1.5 × 3.14 = 4.71', i: 5, n: 'جواب نصف', x: 560, y: 430, c: '#868e96' },
      { t: 'اول بپرس: قطر یا شعاع؟', i: 5, n: 'قطر داده', x: 380, y: 478, c: ORA, r: 1, bg: '#fff4e6' }]);
    var thk = think(sv, L), bs = K.burst(L, 16);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      op(wh, 1); op(cn, 1); spk.setAttribute('transform', 'translate(' + O[0] + ' ' + O[1] + ') rotate(' + f1(x.clk * 12) + ')');
      wd.set(p(1, 'خط آبی', 1), Wa, Wb); put(w36, O[0] + 14, O[1] + 34, p(1, 'سی و شش', .5));
      wr.set(p(2, 0, 2.6), O, R + 6, 150, -360);
      /* سکه: شعاع قرمز؛ نسخه‌اش نیم‌دور می‌چرخد و قطر ۳ می‌سازد */
      cr.set(p(3, 'خط قرمز', .7), O2, [O2[0] + R2, O2[1]]); put(c15, O2[0] + R2 / 2, O2[1] - 16, p(3, 'یک و پنج', .5));
      var aF = p(3, 'قطر، دو', 1.2); pcAt(cpc, O2, O2, -180 * eio(aF), cl(aF * 4)); cdm.set(p(3, 'سه است', .8), [O2[0] - R2, O2[1]], [O2[0] + R2, O2[1]], 30);
      crr.set(p(4, 0, 1.6), O2, R2 + 6, 0, -360);
      put(xx, 690, 430, p(5, 'جواب نصف', .5));
      CA.draw(p); thk(x, shw, 400, 120);
      bAt(bs, 570, 380, t, x, 4, W(4, 'نه و چهل'));
    };
  };

  /* ───────── کار در کلاس ۳: جدول شعاع، قطر، محیط (برای هر ردیف یک دایرهٔ کوچک) ───────── */
  A.table = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['شعاع ، قطر ، محیط', 0, W(0, 'ستون')]], cs: 22 }), L = Q.layer;
    var CO = [[600, 150], [450, 150], [280, 190]], YS = [130, 175, 220, 265], tb = tbl(L, CO, YS, 45);
    ['شعاع دایره', 'قطر دایره', 'محیط دایره'].forEach(function (h, k) { T(tb, CO[k][0], YS[0] + 1, h, { size: 16, w: 900, fill: '#5c3d00' }); });
    T(tb, CO[0][0], YS[1] + 1, '۱ سانتی‌متر', { size: 17, w: 900, fill: INK }); T(tb, CO[1][0], YS[2] + 1, '۸ سانتی‌متر', { size: 17, w: 900, fill: INK }); T(tb, CO[1][0], YS[3] + 1, '۲ متر', { size: 17, w: 900, fill: INK });
    var F = [['۲ سانتی‌متر', 1, 1], ['۶٫۲۸ سانتی‌متر', 1, 2], ['۴ سانتی‌متر', 2, 0], ['۲۵٫۱۲ سانتی‌متر', 2, 2], ['۱ متر', 3, 0], ['۶٫۲۸ متر', 3, 2]].map(function (q) { return { e: txtE(L, q[0], BLUE, 17), r: q[1], c: q[2] }; });
    var hr = halo(L, ORA, 5);
    /* دایره‌های کوچک: ردیف ۱ (شعاع ۱)، ردیف ۲ (قطر ۸)، ردیف ۳ (قطر ۲ متر) */
    var D0 = [200, 400], c1 = arcE(L, INK, 3), c2 = arcE(L, INK, 3), c3 = arcE(L, INK, 3), r1 = sgm(L, RED, 4), r1b = g(L), d2 = sgm(L, BLUE, 4), t2a = tks(L, BLUE), t2b = tks(L, BLUE), r3 = sgm(L, RED, 4), d3 = sgm(L, BLUE, 3, '6 4');
    S(r1b, 'line', { x1: D0[0], y1: D0[1], x2: D0[0] + 35, y2: D0[1], stroke: RED, 'stroke-width': 4, 'stroke-dasharray': '6 4' }); op(r1b, 0);
    var l1 = nl(L, '1', RED, 15), l2b = nl(L, '2', BLUE, 15), l8 = nl(L, '8', BLUE, 16), l4 = nl(L, '4', RED, 15), l3a = pc(sv, L, '۱ متر', RED, '#fff', 13), l3b = pc(sv, L, '۲ متر', BLUE, '#fff', 13);
    var CA = CS(sv, L, [{ t: 'قطر: ۲ × ۱ = ۲', i: 1, n: 'دو ضرب در یک', x: 540, y: 340, c: BLUE, r: 1, o: 2 }, { t: '2 × 3.14 = 6.28', i: 1, n: 'شش و بیست', x: 540, y: 385, c: GRN, o: 2 },
      { t: '8 ÷ 2 = 4', i: 2, n: 'چهار سانتی', x: 540, y: 340, c: RED, o: 4 }, { t: '8 × 314 = 2512', i: 3, n: 'دو هزار', x: 540, y: 385, c: INK, o: 4 }, { t: '8 × 3.14 = 25.12', i: 3, n: 'بیست و پنج', x: 540, y: 430, c: GRN, o: 4 },
      { t: 'مثل ردیف اول، با واحد متر', i: 4, n: 'واحد متر', x: 540, y: 385, c: GRN, r: 1, bg: '#ebfbee' }]);
    var thk = think(sv, L), bs = K.burst(L, 16);
    function rowBox(i) { return pathL([[CO[2][0] - 95, YS[i] - 22], [CO[0][0] + 75, YS[i] - 22], [CO[0][0] + 75, YS[i] + 22], [CO[2][0] - 95, YS[i] + 22]], true); }
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x); op(tb, 1);
      var act = p(4, 0, .1) > 0 ? 3 : p(2, 0, .1) > 0 ? 2 : p(1, 0, .1) > 0 ? 1 : 0; haloSet(hr, act ? rowBox(act) : '', act ? 1 : 0);
      var NE = [['دو ضرب در یک', 1], ['شش و بیست', 1], ['چهار سانتی', 2], ['بیست و پنج', 3], ['شعاع یک متر', 4], ['واحد متر', 4]];
      F.forEach(function (f, k) { put(f.e, CO[f.c][0], YS[f.r] + 1, p(NE[k][1], NE[k][0], .5)); });
      /* ردیف ۱: شعاع ۱ دو برابر می‌شود */
      var o1 = 1 - p(2, 0, .5), aR = p(1, 0, .8);
      c1.set(aR, D0, 35, 90, 360, o1); r1.set(p(1, 0, .6, .1), D0, [D0[0] + 35, D0[1]], o1); put(l1, D0[0] + 18, D0[1] - 12, aR * o1);
      var aF = p(1, 'دو ضرب در یک', 1); pcAt(r1b, D0, D0, -180 * eio(aF), cl(aF * 4) * o1); put(l2b, D0[0], D0[1] + 18, cl((aF - .8) * 5) * o1);
      /* ردیف ۲: قطر ۸ نصف می‌شود */
      var o2 = 1 - p(4, 0, .5), aD = p(2, 0, .8);
      c2.set(aD, D0, 80, 90, 360, o2); d2.set(p(2, 0, .7, .1), [D0[0] - 80, D0[1]], [D0[0] + 80, D0[1]], o2); put(l8, D0[0], D0[1] + 22, aD * o2);
      var aH = p(2, 'چهار سانتی', .6) * o2; t2a.set(aH, [D0[0] - 80, D0[1]], D0, 2); t2b.set(aH, D0, [D0[0] + 80, D0[1]], 2); put(l4, D0[0] + 40, D0[1] - 14, aH);
      /* ردیف ۳: همان ردیف اول با متر */
      var aT = p(4, 0, .8); c3.set(aT, D0, 35, 90, 360); d3.set(aT, [D0[0] - 35, D0[1]], [D0[0] + 35, D0[1]]); r3.set(p(4, 'شعاع یک متر', .6), D0, [D0[0] + 35, D0[1]]);
      chipAt(l3a, D0[0] + 30, D0[1] - 50, p(4, 'شعاع یک متر', .5)); chipAt(l3b, D0[0], D0[1] + 55, aT);
      CA.draw(p); thk(x, shw, 640, 420);
      bAt(bs, 280, 265, t, x, 4, W(4, 'واحد متر'));
    };
  };

  /* ───────── ص۱۶۸ فعالیت: نوک عقربهٔ دقیقه‌شمار (پی = ۳) ───────── */
  A.clock = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['یک دور؟', 0, W(0, 'دور کامل')], ['نیم ساعت؟', 0, W(0, 'نیم ساعت')], ['ربع ساعت؟', 0, W(0, 'یک ربع')]], gap: 200, cs: 21 }), L = Q.layer;
    var O = [470, 265], R = 150, rt = 132, fc = g(L); S(fc, 'circle', { cx: O[0], cy: O[1], r: R, fill: '#fff', stroke: '#495057', 'stroke-width': 8 });
    for (var k = 1; k <= 12; k++) { var q = pol(O, 108, 90 - k * 30); T(fc, q[0], q[1] + 1, String(k), { size: 20, w: 900, fill: INK, ltr: true }); }
    for (var j = 0; j < 60; j++) { var a1 = pol(O, R - 6, j * 6), a2 = pol(O, R - (j % 5 ? 11 : 17), j * 6); S(fc, 'line', { x1: f1(a1[0]), y1: f1(a1[1]), x2: f1(a2[0]), y2: f1(a2[1]), stroke: '#868e96', 'stroke-width': j % 5 ? 1 : 2.5 }); }
    op(fc, 0);
    var tc = arcE(L, '#ced4da', 2, '4 4'), dl = sgm(L, BLUE, 3, '8 5'), dm = pc(sv, L, '۴۰ سانتی‌متر', BLUE, '#fff', 15), hh = sgm(L, INK, 8), mh = sgm(L, RED, 5), hub = dotE(L, INK, 7), tip = dotE(L, RED, 6);
    var t1 = arcE(L, ORA, 9), t2 = arcE(L, GRN, 9), t3 = arcE(L, PUR, 9);
    var CA = CS(sv, L, [{ t: 'یک دور', i: 2, n: 'یک دور کامل', x: 150, y: 175, c: ORA, r: 1 }, { t: '40 × 3 = 120', i: 2, n: 'صد و بیست', x: 150, y: 215, c: ORA },
      { t: 'نیم دور', i: 3, n: 'نصف دور', x: 150, y: 285, c: GRN, r: 1 }, { t: '120 ÷ 2 = 60', i: 3, n: 'شصت سانتی', x: 150, y: 325, c: GRN },
      { t: 'یک‌چهارم دور', i: 4, n: 'ربع ساعت', x: 150, y: 395, c: PUR, r: 1 }, { t: '120 ÷ 4 = 30', i: 4, n: 'سی سانتی', x: 150, y: 435, c: PUR }]);
    var thk = think(sv, L), bs = K.burst(L, 16);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x); op(fc, 1);
      tc.set(p(1, 0, 1), O, rt, 90, 360); var o2 = 1 - p(2, 0, .5) * .7;
      dl.set(p(1, 'آبی', .9), pol(O, rt, 150), pol(O, rt, -30), o2); chipAt(dm, 655, 405, p(1, 'چهل سانتی', .6));
      /* عقربه: یک دور، بعد نیم دور، بعد برمی‌گردد سر دوازده و یک‌چهارم دور */
      var u1 = p(2, 'یک دور کامل', 3.2), u2 = p(3, 'دوازده تا شش', 2.2), uB = p(4, 0, 1), u3 = p(4, 'دوازده تا سه', 1.6);
      var ang = 90 - 360 * eio(u1) - 180 * eio(u2) - 180 * eio(uB) - 90 * eio(u3);
      t1.set(u1, O, rt, 90, -360, 1 - p(3, 0, .5)); t2.set(u2, O, rt, 90, -180, 1 - p(4, 0, .5)); t3.set(u3, O, rt, 90, -90);
      hh.set(1, O, pol(O, 62, 30)); mh.set(1, O, pol(O, rt, ang)); dotAt(hub, O, 1); dotAt(tip, pol(O, rt, ang), 1);
      CA.draw(p); thk(x, shw, 680, 120);
      bAt(bs, 150, 435, t, x, 4, W(4, 'سی سانتی'));
    };
  };

  /* ───────── کار در کلاس: نیم‌دایرهٔ زرد (۱۰ پیکسل = ۱ واحد) ───────── */
  A.semi = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['قطر + نصف محیط', 0, W(0, 'قطر دایره به')]], cs: 22 }), L = Q.layer;
    var O = [380, 320], R = 100, ARC = arcPts(O, R, 180, -180), BASE = [[O[0] + R, O[1]], [O[0] - R, O[1]]];
    var fl = S(L, 'path', { d: pathL(ARC, true), fill: 'rgba(255,224,102,.9)', stroke: '#495057', 'stroke-width': 3 }); op(fl, 0);
    var trc = tracer(L, [[ARC, ORA], [BASE, BLUE]]), rr_ = sgm(L, RED, 4), l10 = nl(L, '10', RED, 18), rc = g(L); S(rc, 'line', { x1: O[0], y1: O[1], x2: O[0] + R, y2: O[1], stroke: RED, 'stroke-width': 4, 'stroke-dasharray': '7 5' }); op(rc, 0);
    var dd = dim(sv, L, '20', BLUE), gh = arcE(L, '#adb5bd', 3, '7 6'), uA = opl(L, ORA, 7), uB = opl(L, BLUE, 7), n30 = nl(L, '30', ORA, 18), n20 = nl(L, '20', BLUE, 18);
    var Lp = strP(ARC, [110, 465], 0), Bp = strP(BASE, [110 + plen(ARC), 465], 0);
    var CA = CS(sv, L, [{ t: 'کمان + خط صاف', i: 1, n: 'یک کمان', x: 620, y: 110, c: ORA, r: 1, o: 2 }, { t: '2 × 10 = 20', i: 2, n: 'بیست', x: 620, y: 150, c: BLUE },
      { t: '20 × 3 = 60', i: 3, n: 'شصت می', x: 620, y: 195, c: INK }, { t: '60 ÷ 2 = 30', i: 3, n: 'شصت تقسیم', x: 620, y: 240, c: ORA },
      { t: '20 + 30 = 50', i: 4, n: 'پنجاه', x: 620, y: 290, c: GRN, z: 21 }]);
    var thk = think(sv, L), bs = K.burst(L, 16);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x); op(fl, 1);
      trc.set(p(1, 'دور شکل', 3));
      /* ده، شعاع است؛ دو شعاع، قطر بیست */
      rr_.set(p(2, 0, .6), O, [O[0] + R, O[1]]); put(l10, O[0] + R / 2, O[1] - 16, p(2, 0, .5, .05));
      var aF = p(2, 'قطر', 1); pcAt(rc, O, O, -180 * eio(aF), cl(aF * 4)); dd.set(p(2, 'بیست', .8), [O[0] - R, O[1]], [O[0] + R, O[1]], 26);
      /* دایرهٔ کامل (نیمهٔ پایین خط‌چین)، بعد کمان صاف می‌شود */
      gh.set(p(3, 0, 1.2), O, R, 0, -180, 1 - p(4, 0, .5) * .6);
      var aU = p(3, 'کمان، نصف', 1.8); uA.set(aU > 0 ? 1 : 0, morph(ARC, Lp, aU)); put(n30, 110 + plen(ARC) / 2, 445, p(3, 'شصت تقسیم', .5));
      var aB = p(4, 0, 1.4); uB.set(aB > 0 ? 1 : 0, morph(BASE, Bp, aB)); put(n20, 110 + plen(ARC) + R, 445, p(4, 'قطر بیست', .5));
      CA.draw(p); thk(x, shw, 640, 400);
      bAt(bs, 620, 290, t, x, 4, W(4, 'پنجاه'));
    };
  };

  /* ───────── کار در کلاس: شکل صورتی (دو نیم‌دایره و یک خط ۵؛ ۲۰ پیکسل = ۱ واحد) ───────── */
  A.snail = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['نصف محیط بزرگ + ؟ + ؟', 0, W(0, 'دو چیز')]], cs: 22 }), L = Q.layer;
    var O = [400, 250], R = 100, Os = [450, 250], r = 50, BIG = arcPts(O, R, 180, -180), SM = arcPts(Os, r, 0, -180), LN = [[400, 250], [300, 250]];
    var fl = S(L, 'path', { d: pathL(BIG.concat(SM), true), fill: 'rgba(247,131,172,.75)', stroke: '#495057', 'stroke-width': 3 }); op(fl, 0);
    var trc = tracer(L, [[BIG, ORA], [SM, GRN], [LN, BLUE]]), n5 = nl(L, '5', BLUE, 18), n5b = nl(L, '5', GRN, 18), tB = sgm(L, GRN, 4, '7 5'), g1 = arcE(L, '#adb5bd', 3, '7 6'), g2 = arcE(L, '#adb5bd', 3, '6 5');
    var uA = opl(L, ORA, 7), uS = opl(L, GRN, 7), uL = opl(L, BLUE, 7), X0 = 100, l1 = plen(BIG), l2_ = plen(SM);
    var PA = strP(BIG, [X0, 440], 0), PS = strP(SM, [X0 + l1, 440], 0), PL = strP(LN, [X0 + l1 + l2_, 440], 0);
    var m15 = nl(L, '15', ORA, 17), m75 = nl(L, '7.5', GRN, 17), m5 = nl(L, '5', BLUE, 17);
    var CA = CS(sv, L, [{ t: '10 × 3 = 30', i: 2, n: 'ده ضرب', x: 625, y: 130, c: INK }, { t: '30 ÷ 2 = 15', i: 2, n: 'پانزده', x: 625, y: 175, c: ORA },
      { t: '5 × 3 = 15', i: 3, n: 'پنج ضرب', x: 625, y: 230, c: INK }, { t: '15 ÷ 2 = 7.5', i: 3, n: 'هفت و نیم', x: 625, y: 275, c: GRN },
      { t: '15 + 5 + 7.5 = 27.5', i: 4, n: 'بیست و هفت', x: 380, y: 485, c: PNK, z: 21 }]);
    var thk = think(sv, L), bs = K.burst(L, 16);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x); op(fl, 1);
      trc.set(p(1, 'دور شکل', 3.4));
      /* خط ۵ = شعاع بزرگ = قطر کوچک */
      put(n5, 350, 234, p(2, 'خط پنج', .5)); tB.set(p(3, 'همان شعاع', .8), O, [500, 250]); put(n5b, 450, 236, p(3, 'همان شعاع', .5, .05));
      g1.set(p(2, 'نصف محیط', 1.2), O, R, 0, -180, 1 - p(3, 0, .5) * .7); g2.set(p(3, 'نصف محیط', 1.2), Os, r, 0, 180, 1 - p(4, 0, .5) * .7);
      /* سه تکه صاف می‌شوند و پشت هم می‌نشینند */
      var a1 = p(4, 0, 1.4), a2 = p(4, 0, 1.4, .08), a3 = p(4, 0, 1.4, .16);
      uA.set(a1 > 0 ? 1 : 0, morph(BIG, PA, a1)); uS.set(a2 > 0 ? 1 : 0, morph(SM, PS, a2)); uL.set(a3 > 0 ? 1 : 0, morph(LN, PL, a3));
      put(m15, X0 + l1 / 2, 420, cl((a1 - .8) * 5)); put(m75, X0 + l1 + l2_ / 2, 420, cl((a2 - .8) * 5)); put(m5, X0 + l1 + l2_ + 50, 420, cl((a3 - .8) * 5));
      CA.draw(p); thk(x, shw, 640, 400);
      bAt(bs, 380, 485, t, x, 4, W(4, 'بیست و هفت'));
    };
  };

  /* ───────── ص۱۶۹ تمرین ۱: شعاع ۴ و قطر ۴ با پرگار (۲۵ پیکسل = ۱ سانتی‌متر) ───────── */
  A.r4 = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['الف: شعاع ۴', 0, W(0, 'شعاع آن')], ['ب: قطر ۴', 0, W(0, 'قطر آن')]], gap: 300, cs: 21 }), L = Q.layer;
    var px = 25, OA = [250, 220], OB = [580, 220], ck = ckit(L, px, 5), cA = ccirc(L, BLUE, 4, 'rgba(165,216,255,.4)'), cB = ccirc(L, PUR, 4, 'rgba(177,151,252,.35)'), dA = dotE(L, INK, 5), dB = dotE(L, INK, 5);
    var lA = sgm(L, BLUE, 3, '7 5'), lB = sgm(L, PUR, 3, '7 5'), mA = dim(sv, L, '8', BLUE), mB = dim(sv, L, '4', PUR);
    var bA = barE(L, LSKY, BLUE), bB = barE(L, LPUR, PUR), bB2 = barE(L, LPUR, PUR), k12 = 12;
    var CA = CS(sv, L, [{ t: 'قطر: ۲ × ۴ = ۸', i: 1, n: 'هشت', x: 250, y: 360, c: BLUE, r: 1 }, { t: '8 × 3.14 = 25.12', i: 2, n: 'بیست و پنج', x: 250, y: 405, c: GRN, z: 20 },
      { t: 'شعاع: ۴ ÷ ۲ = ۲', i: 3, n: 'دو سانتی', x: 580, y: 320, c: PUR, r: 1 }, { t: '4 × 3.14 = 12.56', i: 3, n: 'دوازده', x: 580, y: 365, c: GRN, z: 20 },
      { t: '12.56 × 2 = 25.12', i: 4, n: 'ضرب در دو', x: 590, y: 462, c: INK }]);
    var thk = think(sv, L), bs = K.burst(L, 16);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x); ck.begin();
      cA.set(ck, c2(p(1, 'دهانهٔ پرگار', 2.4), p(1, 'می‌چرخانیم', 2.6)), OA, 4 * px, 0, 4); dotAt(dA, OA, p(1, 'روی کاغذ', .4));
      lA.set(p(1, 'هشت', .7), [OA[0] - 100, OA[1]], [OA[0] + 100, OA[1]]); mA.set(p(1, 'هشت', .9), [OA[0] - 100, OA[1]], [OA[0] + 100, OA[1]], -22);
      cB.set(ck, c2(p(3, 'روی خط‌کش', 2.2), p(3, 'دایره را می‌کشیم', 2.4)), OB, 2 * px, 0, 2); dotAt(dB, OB, p(3, 'روی خط‌کش', .4));
      lB.set(p(3, 'محیط: قطر چهار', .7), [OB[0] - 50, OB[1]], [OB[0] + 50, OB[1]]); mB.set(p(3, 'محیط: قطر چهار', .9), [OB[0] - 50, OB[1]], [OB[0] + 50, OB[1]], -22);
      /* محیط‌ها کنار هم: دو تا محیط کوچک = محیط بزرگ */
      var a4 = p(4, 0, .8), cA_ = 25.12 * k12, cB_ = 12.56 * k12, aC = p(4, 'ضرب در دو', 1);
      barSet(bA, a4, 110, 448, cA_ * eio(a4), 14); barSet(bB, a4, 110, 476, cB_ * eio(a4), 14); barSet(bB2, aC, lerp(110, 110 + cB_, eio(aC)), 476 - 26 * (1 - eio(aC)), cB_, 14);
      CA.draw(p); ck.end(); thk(x, shw, 640, 120);
      bAt(bs, 590, 462, t, x, 4, W(4, 'ضرب در دو'));
    };
  };

  /* ───────── تمرین ۲: نوار دور رومیزی (۶۰ پیکسل ≈ ۱ متر) ───────── */
  A.cloth = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['شعاع ۱٫۵ متر', 0, W(0, 'یک و پنج')], ['چند متر نوار؟', 0, W(0, 'چند متر')]], gap: 300, cs: 21 }), L = Q.layer;
    var O = [450, 220], R = 85, cl0 = g(L); S(cl0, 'circle', { cx: O[0], cy: O[1], r: R, fill: '#fff0f6', stroke: '#faa2c1', 'stroke-width': 2 }); S(cl0, 'circle', { cx: O[0], cy: O[1], r: R - 16, fill: 'none', stroke: '#fcc2d7', 'stroke-width': 2, 'stroke-dasharray': '3 5' });
    for (var k = 0; k < 8; k++) { var q = pol(O, 42, k * 45); S(cl0, 'circle', { cx: f1(q[0]), cy: f1(q[1]), r: 9, fill: 'rgba(250,162,193,.5)' }); } op(cl0, 0);
    var RB = arcPts(O, R + 5, 90, -360), LNp = strP(RB, [120, 450], 0), rb1 = opl(L, '#fab005', 10), rb2 = opl(L, RED, 10, '6 8'), nd = dotE(L, INK, 5);
    var rr_ = sgm(L, RED, 4), l15 = pc(sv, L, '۱٫۵ متر', RED, '#fff', 14), rc = g(L); S(rc, 'line', { x1: O[0], y1: O[1], x2: O[0] + R, y2: O[1], stroke: RED, 'stroke-width': 4, 'stroke-dasharray': '7 5' }); op(rc, 0);
    var dd = dim(sv, L, '۳ متر', BLUE), mt = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (k) { return nl(L, String(k), '#7a4b00', 12); }), mk = S(L, 'path', { d: 'M0 0 L-7 -14 L7 -14 Z', fill: GRN }); op(mk, 0);
    var mpx = plen(RB) / 9.42;
    var CA = CS(sv, L, [{ t: 'نوار = محیط', i: 1, n: 'محیط دایره', x: 150, y: 150, c: ORA, r: 1 }, { t: '2 × 1.5 = 3', i: 2, n: 'سه متر', x: 150, y: 200, c: BLUE },
      { t: '3 × 3.14 = 9.42', i: 3, n: 'نه و چهل', x: 150, y: 250, c: GRN, z: 20 }, { t: 'حدود ۹٫۵ متر بخرد', i: 4, n: 'نه و نیم', x: 150, y: 300, c: ORA, r: 1, bg: '#fff4e6' }]);
    var thk = think(sv, L), bs = K.burst(L, 16);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x); op(cl0, 1);
      /* سوزن دور رومیزی می‌رود و نوار دوخته می‌شود؛ بعد نوار صاف می‌شود */
      var aS = p(1, 0, 2.8), aU = p(3, 'نه و چهل', 2);
      var pts = aU > 0 ? morph(RB, LNp, aU) : cutP(RB, eio(aS)); rb1.set(aS > 0 ? 1 : 0, pts); rb2.set(aS > 0 ? 1 : 0, pts); var e = pts[pts.length - 1]; dotAt(nd, e, aS > 0 && aS < 1 ? 1 : 0);
      rr_.set(p(2, 0, .6), O, [O[0] + R, O[1]]); chipAt(l15, O[0] + R / 2, O[1] - 18, p(2, 0, .5, .05));
      var aF = p(2, 'قطر', 1); pcAt(rc, O, O, -180 * eio(aF), cl(aF * 4)); dd.set(p(2, 'سه متر', .8), [O[0] - R, O[1]], [O[0] + R, O[1]], 24);
      mt.forEach(function (m, k) { put(m, 120 + k * mpx, 475, aU >= 1 ? p(3, 'نه و چهل', .4, .12 + k * .02) : 0); });
      if (aU >= 1) { at(mk, 120 + 9.42 * mpx, 440); op(mk, 1); } else op(mk, 0);
      CA.draw(p); thk(x, shw, 640, 120);
      bAt(bs, 150, 250, t, x, 3, W(3, 'نه و چهل'));
    };
  };

  /* ───────── تمرین ۳: مثلث + نیم‌دایره، و سه‌چهارم دایره (پی = ۳) ───────── */
  A.shapes = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['محیط هر شکل', 0, W(0, 'محیط هر')], ['پی = ۳', 0, W(0, 'سه در نظر')]], gap: 300, cs: 21 }), L = Q.layer;
    var C1 = [230, 200], L1 = [160, 200], R1 = [300, 200], V = [160 + 3.6 * 14, 200 + 4.8 * 14], ARC1 = arcPts(C1, 70, 0, 180);
    var f1_ = S(L, 'path', { d: pathL(ARC1.concat([V]), true), fill: 'rgba(208,191,255,.7)', stroke: '#495057', 'stroke-width': 2.5 }); op(f1_, 0);
    var dl = sgm(L, INK, 2.5, '6 5'), n10 = nl(L, '10', INK, 16), n6 = nl(L, '6', GRN, 17), n8 = nl(L, '8', GRN, 17), xx = cross(L, .55), hd = halo(L, RED, 8);
    var tr1 = tracer(L, [[ARC1, ORA], [[L1, V], GRN], [[V, R1], GRN]]);
    var C2 = [560, 250], R2 = 90, ARC2 = arcPts(C2, R2, 180, 270), TOP = pol(C2, R2, 90), LEF = pol(C2, R2, 180);
    var f2_ = S(L, 'path', { d: pathL(ARC2.concat([C2]), true), fill: 'rgba(255,169,77,.75)', stroke: '#495057', 'stroke-width': 2.5 }); op(f2_, 0);
    var m10 = nl(L, '10', INK, 16), tr2 = tracer(L, [[ARC2, ORA], [[TOP, C2], BLUE], [[C2, LEF], BLUE]]), gq = arcE(L, '#adb5bd', 3, '7 6');
    var qa = [0, 1, 2].map(function (k) { return arcE(L, k % 2 ? PUR : PNK, 9); }), qn = [0, 1, 2].map(function (k) { return nl(L, String(k + 1), k % 2 ? PUR : PNK, 16); });
    var CA = CS(sv, L, [{ t: '10 × 3 = 30', i: 2, n: 'ده ضرب', x: 230, y: 330, c: INK }, { t: '30 ÷ 2 = 15', i: 2, n: 'پانزده', x: 230, y: 372, c: ORA },
      { t: '6 + 8 + 15 = 29', i: 2, n: 'بیست و نه', x: 230, y: 414, c: GRN, z: 20 },
      { t: '20 × 3 = 60', i: 4, n: 'قطر بیست', x: 560, y: 375, c: INK, o: 5 }, { t: '60 ÷ 4 = 15', i: 4, n: 'پانزده', x: 560, y: 415, c: PNK, o: 5 },
      { t: '15 × 3 = 45', i: 4, n: 'چهل و پنج', x: 560, y: 455, c: ORA }, { t: '45 + 10 + 10 = 65', i: 5, n: 'شصت و پنج', x: 560, y: 395, c: GRN, z: 20 }]);
    var thk = think(sv, L), bs = K.burst(L, 16);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x); op(f1_, 1); op(f2_, 1);
      dl.set(1, L1, R1); segLab(n10, L1, R1, -12, 1, .3); segLab(n6, L1, V, 16, 1); segLab(n8, V, R1, 16, 1); segLab(m10, LEF, C2, 14, 1);
      /* شکل اول: دور شکل؛ ضلع ده داخل است */
      tr1.set(p(1, 0, 3)); haloSet(hd, pathL([L1, R1]), glow(p(1, 'ضلع ده', 1.6))); put(xx, 262, 180, p(1, 'جزو محیط', .5) * (1 - p(3, 0, .5)));
      /* شکل دوم: کمان و دو شعاع؛ یک‌چهارم بریده؛ سه تکهٔ یک‌چهارم */
      tr2.set(p(3, 0, 3)); gq.set(p(3, 'یک‌چهارم', 1), C2, R2, 90, 90);
      qa.forEach(function (e, k) { var u = p(4, 'سه‌چهارمش', .6, k * .05); e.set(u, C2, R2 + 6, 180 + 90 * k, 90); var q = pol(C2, R2 + 26, 225 + 90 * k); put(qn[k], q[0], q[1], u); });
      CA.draw(p); thk(x, shw, 400, 120);
      bAt(bs, 560, 395, t, x, 5, W(5, 'شصت و پنج'));
    };
  };

  /* ───────── تمرین ۴: قطر ۲۰ (پی = ۳) و دایره‌ای با محیط ۱۰۰ (۴ پیکسل = ۱ سانتی‌متر) ───────── */
  A.hundred = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['قطر ۲۰ ، پی ۳', 0, W(0, 'بیست سانتی')], ['محیط ۱۰۰', 0, W(0, 'صد سانتی')]], gap: 300, cs: 21 }), L = Q.layer;
    var px = 4, OA = [200, 230], ck = ckit(L), cA = ccirc(L, BLUE, 4, 'rgba(165,216,255,.4)'), lA = sgm(L, BLUE, 3, '6 4'), mA = dim(sv, L, '20', BLUE), th = arcE(L, PNK, 6);
    var Oc = [520, 240], Rc = 100 * px / (2 * Math.PI), CP = arcPts(Oc, Rc, -90, 360), SP = strP(CP, [320, 420], 0), rp = opl(L, PNK, 6), r100 = nl(L, '100', PNK, 18);
    var dc = sgm(L, BLUE, 3, '6 4'), md = dim(sv, L, '32', BLUE), tq = g(L); S(tq, 'circle', { r: 46, fill: '#e9ecef', stroke: '#868e96', 'stroke-width': 5 }); S(tq, 'circle', { r: 36, fill: 'none', stroke: '#ced4da', 'stroke-width': 2 }); op(tq, 0);
    var tt = arcE(L, PNK, 5), TQ = [200, 395];
    var CA = CS(sv, L, [{ t: '20 × 3 = 60', i: 1, n: 'شصت', x: 200, y: 320, c: GRN, z: 20 }, { t: 'قطر = محیط ÷ پی', i: 2, n: 'قطر برابر', x: 520, y: 345, c: BLUE, r: 1 },
      { t: '100 ÷ 3.14 ≈ 32', i: 3, n: 'سی و دو', x: 520, y: 390, c: GRN }, { t: '100 ÷ 3 ≈ 33', i: 3, n: 'سی و سه', x: 520, y: 432, c: '#868e96' },
      { t: 'سینی: قطر حدود ۳۲', i: 4, n: 'سینی', x: 200, y: 472, c: ORA, r: 1, bg: '#fff4e6' }]);
    var thk = think(sv, L), bs = K.burst(L, 16);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x); ck.begin();
      cA.set(ck, p(1, 0, 2.4), OA, 10 * px, 0); lA.set(p(1, 0, .6, .25), [OA[0] - 40, OA[1]], [OA[0] + 40, OA[1]]); mA.set(p(1, 0, .8, .25), [OA[0] - 40, OA[1]], [OA[0] + 40, OA[1]], -20);
      th.set(p(1, 'شصت', 1.4), OA, 46, 90, -360);
      /* نخ صد سانتی‌متری حلقه می‌شود؛ قطرش را می‌خوانیم */
      var aR = p(2, 0, .6), aC = p(2, 'محیط تقسیم', 2.2); rp.set(aR > 0 ? 1 : 0, aC > 0 ? morph(SP, CP, aC) : SP); put(r100, 520, 445, aR * (1 - cl(aC * 3)));
      dc.set(p(3, 0, .7), [Oc[0] - Rc, Oc[1]], [Oc[0] + Rc, Oc[1]]); md.set(p(3, 'سی و دو', .8), [Oc[0] - Rc, Oc[1]], [Oc[0] + Rc, Oc[1]], -22);
      put(tq, TQ[0], TQ[1], p(4, 0, .6)); tt.set(p(4, 'نخ', 1.6), TQ, 50, 90, -360);
      CA.draw(p); ck.end(); thk(x, shw, 640, 120);
      bAt(bs, 520, 390, t, x, 3, W(3, 'سی و دو'));
    };
  };

  /* ───────── تمرین ۵: جدول دور میدان (قطر ۱۰۰ متر، هر متر ۸۰ هزار تومان) ───────── */
  A.square = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['قطر ۱۰۰ متر', 0, W(0, 'صد متر')], ['هر متر ۸۰ هزار تومان', 0, W(0, 'هشتاد هزار')]], gap: 300, cs: 21 }), L = Q.layer;
    var O = [540, 215], R = 95, sq = g(L); S(sq, 'circle', { cx: O[0], cy: O[1], r: R + 22, fill: 'none', stroke: '#868e96', 'stroke-width': 40 }); S(sq, 'circle', { cx: O[0], cy: O[1], r: R + 22, fill: 'none', stroke: '#fff', 'stroke-width': 2, 'stroke-dasharray': '10 10' });
    S(sq, 'circle', { cx: O[0], cy: O[1], r: R, fill: '#8ce99a' }); S(sq, 'circle', { cx: O[0], cy: O[1], r: 22, fill: '#74c0fc', stroke: '#1c7ed6', 'stroke-width': 2 }); op(sq, 0);
    var cb1 = arcE(L, '#fff', 9), cb2 = arcE(L, RED, 9, '9 9'), dl = sgm(L, BLUE, 3, '7 5'), dm = dim(sv, L, '۱۰۰ متر', BLUE), dg = nl(L, '3.14', PUR, 26), zr = nl(L, '2512', GRN, 26);
    var CA = CS(sv, L, [{ t: 'طول جدول = محیط', i: 1, n: 'محیط دایره', x: 200, y: 135, c: ORA, r: 1 }, { t: '100 × 3.14 = 314', i: 2, n: 'سیصد و چهارده', x: 200, y: 180, c: PUR },
      { t: '314 × 8 = 2512', i: 3, n: 'دو هزار', x: 200, y: 230, c: INK }, { t: '314 × 80000', i: 4, n: 0, x: 200, y: 280, c: INK },
      { t: '۲۵ میلیون و ۱۲۰ هزار تومان', i: 4, n: 'بیست و پنج میلیون', x: 380, y: 470, c: GRN, r: 1, bg: '#ebfbee', z: 21 }]);
    var thk = think(sv, L), bs = K.burst(L, 16);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x); op(sq, 1);
      /* جدول‌ها دور میدان چیده می‌شوند */
      var aC = p(1, 0, 2.8); cb1.set(aC, O, R, 90, -360); cb2.set(aC, O, R, 90, -360);
      dl.set(p(1, 'محیط دایره', .8), pol(O, R, 180), pol(O, R, 0)); dm.set(p(1, 'محیط دایره', .9), pol(O, R, 180), pol(O, R, 0), 0);
      /* ضرب در ۱۰۰: ممیز دو قدم به راست */
      var aD = p(2, 'دو رقم', 1.6), kD = aD <= 0 ? 0 : Math.min(2, Math.floor(aD * 2.99)); setT(dg, ['3.14', '31.4', '314'][kD]); put(dg, 540, 390, p(2, 0, .5) * (1 - p(3, 0, .5)));
      /* چهار صفر یکی‌یکی جلوی ۲۵۱۲ */
      var aZ = p(4, 'چهار صفر', 1.8), kZ = aZ <= 0 ? 0 : Math.min(4, Math.floor(aZ * 4.99)); setT(zr, '2512' + '0000'.slice(0, kZ)); put(zr, 200, 340, p(4, 'چهار صفر', .5));
      CA.draw(p); thk(x, shw, 640, 400);
      bAt(bs, 380, 470, t, x, 4, W(4, 'بیست و پنج میلیون'));
    };
  };

  /* ───────── جمع‌بندی ───────── */
  A.summary = function (sv, cx) {
    var W = Wm(cx), bd = K.board(sv);
    function rowC(col, bg) { return K.card(sv, sv, 660, 112, { fill: bg, stroke: col }); }
    var r1 = rowC(RED, '#fff5f5'), r2 = rowC(PUR, '#f3f0ff'), r3 = rowC(ORA, '#fff4e6');
    T(r1, 90, -24, 'قطر = شعاع × ۲', { size: 22, w: 900, fill: RED }); T(r1, 90, 18, 'شعاع داده شد؟ اول قطر را پیدا کن', { size: 18, w: 900, fill: INK });
    T(r2, 90, -24, 'محیط دایره = قطر × ۳٫۱۴', { size: 22, w: 900, fill: PUR }); T(r2, 90, 18, 'این عدد، پی است: کمی بیشتر از ۳', { size: 18, w: 900, fill: INK });
    T(r3, 90, -24, 'کمان‌ها + خط‌های صاف', { size: 22, w: 900, fill: ORA }); T(r3, 90, 18, 'دور شکل را دنبال کن، تکه‌تکه حساب کن', { size: 18, w: 900, fill: INK });
    S(r1, 'circle', { cx: -220, cy: 0, r: 38, fill: '#fff', stroke: INK, 'stroke-width': 3 }); S(r1, 'line', { x1: -220, y1: 0, x2: -182, y2: 0, stroke: RED, 'stroke-width': 4 });
    var rr2 = S(r1, 'line', { x1: -220, y1: 0, x2: -182, y2: 0, stroke: RED, 'stroke-width': 4, 'stroke-dasharray': '6 4' });
    S(r2, 'circle', { cx: -220, cy: 0, r: 38, fill: LPNK, stroke: '#ced4da', 'stroke-width': 2 }); S(r2, 'line', { x1: -258, y1: 0, x2: -182, y2: 0, stroke: BLUE, 'stroke-width': 4 }); var rim = S(r2, 'path', { fill: 'none', stroke: PNK, 'stroke-width': 6, 'stroke-linecap': 'round' });
    S(r3, 'path', { d: pathL(arcPts([-220, 18], 44, 180, -180), true), fill: 'rgba(255,224,102,.9)', stroke: 'none' }); var sa = S(r3, 'path', { fill: 'none', stroke: ORA, 'stroke-width': 5, 'stroke-linecap': 'round' }); S(r3, 'line', { x1: -264, y1: 18, x2: -176, y2: 18, stroke: BLUE, 'stroke-width': 5 });
    var bye = K.card(sv, sv, 520, 110, { fill: '#fff9db', stroke: '#fab005' });
    T(bye, 0, -18, 'خسته نباشی!', { size: 30, w: 900, raw: true }); T(bye, 0, 26, 'آموزگارت، مهدی شریفیان', { size: 22, fill: C.green, w: 900, raw: true });
    var bs = K.burst(sv, 22), hd = g(sv); K.rr(hd, -180, -40, 360, 80, 40, C.teal); T(hd, 0, 2, 'محیط دایره', { size: 32, fill: '#fff', w: 900 });
    return function (t, P, x) {
      var p = PPf(P, W); bd.set(x.clk); pop(hd, 380, 260, P(0, .05, .7) * (1 - p(1, 0, .5)));
      var oB = 1 - p(4, 0, .6);
      pop(r1, 380, 130, p(1, 0, .6) * oB); pop(r2, 380, 262, p(2, 0, .6) * oB); pop(r3, 380, 394, p(3, 0, .6) * oB);
      var u = (1 - Math.cos(Math.max(0, x.clk) * 1.3)) / 2; rr2.setAttribute('transform', 'rotate(' + f1(180 * u) + ' -220 0)');
      var v = (x.clk % 3) / 3; rim.setAttribute('d', pathL(arcPts([-220, 0], 38, 90, -360 * eio(cl(v * 1.4)))));
      sa.setAttribute('d', pathL(arcPts([-220, 18], 44, 180, -180 * eio(cl(((x.clk + 1) % 3) / 3 * 1.4)))));
      pop(bye, 380, 280, p(4, 0, .7));
      bs.set(380, 280, x.cues[4] == null ? 0 : cl((t - x.cues[4] - .2) / 1.6));
    };
  };

  /* ═════════ روند حل: نقشهٔ قدم‌ها ═════════ */
  var EX = {
    pool: { st: [['دایره', 1, 'دایره است'], ['مرکز', 2, 'مرکز دایره'], ['شعاع', 3, 'شعاع دایره'], ['قطر', 4, 'قطر دایره'], ['محیط', 5, 'محیط دایره']] },
    poly: { st: [['جمع ضلع‌ها', 1, 'جمع کردن'], ['ضلع و کمان', 2, 'کمان دایره'], ['شکل اول', 3, 'شکل اول'], ['شکل دوم', 4, 'شکل دوم'], ['پیشنهاد', 5, 'پیشنهاد']] },
    names: { st: [['مرکز', 1, 'مرکز'], ['شعاع', 2, 'شعاع'], ['قطر', 3, 'قطر'], ['محیط', 4, 'محیط دایره']] },
    tape: { st: [['پرگار ۱۰', 1, 'ده سانتی'], ['متر دور دایره', 2, 'دور دایره'], ['صاف کردن', 3, 'صاف'], ['شعاع ۳ و ۵', 4, 'شعاع سه']] },
    ratio: { st: [['ردیف اول', 1, 'ردیف اول'], ['ردیف دوم', 2, 'ردیف دوم'], ['ردیف سوم', 3, 'ردیف سوم'], ['تقسیم', 4, 'تقسیم بر بیست'], ['همیشه ۳٫۱', 5, 'کمی بیشتر']] },
    pi: { st: [['محیط باز', 1, 'نخ صاف'], ['سه قطر و کمی', 2, 'سه بار'], ['عدد پی', 3, 'پی'], ['دستور', 4, 'برعکس'], ['از شعاع', 5, 'شعاع']] },
    two: { st: [['دستور', 1, 'دو ضرب'], ['۶٫۲۸', 2, 'ششصد'], ['دو متر', 3, 'دو متر'], ['حوض', 4, 'حوض']] },
    objects: { st: [['دایره‌ها', 1, 'تراش'], ['قطر', 2, 'بلندترین'], ['محیط سی‌دی', 3, 'سی و هفت'], ['بزرگ‌تر', 4, 'دو برابر']] },
    wheel: { st: [['قطر چرخ', 1, 'قطر است'], ['۱۱۳٫۰۴', 2, 'صد و سیزده'], ['شعاع سکه', 3, 'سکه'], ['۹٫۴۲', 4, 'نه و چهل'], ['قطر یا شعاع؟', 5, 'قطر داده']] },
    table: { st: [['ردیف اول', 1, 'ردیف اول'], ['ردیف دوم', 2, 'ردیف دوم'], ['۲۵٫۱۲', 3, 'بیست و پنج'], ['ردیف سوم', 4, 'ردیف سوم']] },
    clock: { st: [['قطر ۴۰', 1, 'چهل سانتی'], ['یک دور', 2, 'یک دور کامل'], ['نیم دور', 3, 'نصف دور'], ['ربع دور', 4, 'ربع ساعت']] },
    semi: { st: [['دور شکل', 1, 'دور شکل'], ['قطر ۲۰', 2, 'بیست'], ['کمان ۳۰', 3, 'شصت تقسیم'], ['۵۰', 4, 'پنجاه']] },
    snail: { st: [['سه تکه', 1, 'دور شکل'], ['کمان بزرگ', 2, 'پانزده'], ['کمان کوچک', 3, 'هفت و نیم'], ['۲۷٫۵', 4, 'بیست و هفت']] },
    r4: { st: [['شعاع ۴', 1, 'هشت'], ['۲۵٫۱۲', 2, 'بیست و پنج'], ['قطر ۴', 3, 'دو سانتی'], ['دو برابر', 4, 'دو برابر']] },
    cloth: { st: [['نوار = محیط', 1, 'محیط دایره'], ['قطر ۳', 2, 'سه متر'], ['۹٫۴۲', 3, 'نه و چهل'], ['در عمل', 4, 'نه و نیم']] },
    shapes: { st: [['شکل اول', 1, 'شکل اول'], ['۲۹', 2, 'بیست و نه'], ['شکل دوم', 3, 'شکل دوم'], ['سه‌چهارم', 4, 'چهل و پنج'], ['۶۵', 5, 'شصت و پنج']] },
    hundred: { st: [['الف: ۶۰', 1, 'شصت'], ['برعکس', 2, 'قطر برابر'], ['قطر ۳۲', 3, 'سی و دو'], ['پیدا کن', 4, 'سینی']] },
    square: { st: [['طول جدول', 1, 'محیط دایره'], ['۳۱۴ متر', 2, 'سیصد و چهارده'], ['۳۱۴ × ۸', 3, 'دو هزار'], ['چهار صفر', 4, 'چهار صفر']] }
  };
  TB.solve(A, EX);
  return A;
});
