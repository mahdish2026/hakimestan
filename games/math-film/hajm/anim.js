/*!
 * math-film/hajm/anim.js — پویانمایی صحنه‌های فیلم «حجم» (صفحه‌های ۱۷۰ تا ۱۷۶ ریاضی پنجم)
 * ابزارها: ../anim-kit.js → tools()
 * قاعده: هیچ چیز یکهو نه. هر مکعب از بالا می‌افتد و سر جایش می‌نشیند؛ شمارش طبقه به طبقه و ردیف به ردیف با رنگ نشان داده می‌شود؛
 * جعبه‌ها لایه لایه پر می‌شوند تا «طول × عرض × ارتفاع» دیده شود؛ شکل‌های پله‌ای واقعاً بریده و جدا می‌شوند یا با جعبهٔ خط‌چین کامل و بعد کم می‌شوند؛
 * گسترده با خط‌کش کشیده، با قیچی بریده و لبه‌هایش تا می‌شود.
 */
MATHFILM.anims(function (K) {
  'use strict';
  var C = K.C, g = K.g, S = K.S, T = K.T, at = K.at, op = K.op, pop = K.pop, cl = K.cl, eio = K.eio, eo = K.eo, lerp = K.lerp;
  var A = {};
  var TB = K.tools(), Wf = TB.Wf, setT = TB.setT, fillc = TB.fillc, ch = TB.ch, lab = TB.lab, bAt = TB.bAt, qs = TB.qs;
  var GOLD = '#ffd43b', BLUE = '#1c7ed6', ORA = '#f76707', GRN = '#2b8a3e', PNK = '#e64980', PUR = '#7048e8', RED = '#e03131', INK = '#343a40', TEAL = '#0ca678', SKY = '#1098ad';
  var LYEL = 'rgba(255,224,102,.85)', LGRN = 'rgba(140,233,154,.85)', LSKY = 'rgba(116,192,252,.75)', LPNK = 'rgba(250,162,193,.8)', LORA = 'rgba(255,169,77,.85)', LPUR = 'rgba(177,151,252,.7)', LGRY = 'rgba(173,181,189,.75)';
  var RAD = Math.PI / 180;

  /* ───── هندسه و اجزای رسم (هم‌شکلِ محیط دایره) ───── */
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
  function pcoT(e, x, y, a) { at(e, x, y); op(e, cl(a)); }

  /* ═════════ ابزارهای حجم ═════════
     تصویر مایل مثل کتاب: x طول (به راست)، y عمق (مایل به بالا و راست)، z ارتفاع (به بالا). مبدأ = گوشهٔ جلو، پایین، چپ. */
  var DX = .5, DY = .36;
  function prj(O, s) { return function (x, y, z) { return [O[0] + s * (x + DX * y), O[1] - s * (z + DY * y)]; }; }
  /* رنگ‌ها: [روبه‌رو، رو، پهلو، خط] */
  var PAL = { y: ['#ffe066', '#fff3bf', '#fcc419', '#b07d00'], g: ['#69db7c', '#b2f2bb', '#40c057', '#2b8a3e'], lg: ['#c0eb75', '#e9fac8', '#94d82d', '#5c940d'],
    p: ['#b197fc', '#e5dbff', '#9775fa', '#5f3dc4'], pk: ['#faa2c1', '#ffdeeb', '#f06595', '#a61e4d'], o: ['#ffa94d', '#ffe8cc', '#fd7e14', '#c2410c'],
    b: ['#74c0fc', '#d0ebff', '#339af0', '#1864ab'], w: ['#f8f9fa', '#ffffff', '#dee2e6', '#868e96'], gy: ['#ced4da', '#f1f3f5', '#adb5bd', '#495057'],
    r: ['#ff8787', '#ffe3e3', '#fa5252', '#c92a2a'], k: ['#e8590c', '#ffd8a8', '#d9480f', '#7c2d12'] };
  function fpts(s) { var dx = DX * s, dy = DY * s; return { F: [[0, 0], [s, 0], [s, -s], [0, -s]], T: [[0, -s], [s, -s], [s + dx, -s - dy], [dx, -s - dy]], R: [[s, 0], [s + dx, -dy], [s + dx, -s - dy], [s, -s]] }; }
  /* یک مکعب: g گروه، h لایهٔ پررنگ‌کردن (برای شمردن) */
  function cubeE(p, s, pal) {
    var c = g(p), q = fpts(s), w = s > 30 ? 2 : 1.5, o = { stroke: pal[3], 'stroke-width': w, 'stroke-linejoin': 'round' };
    S(c, 'path', Object.assign({ d: pathL(q.F, true), fill: pal[0] }, o)); S(c, 'path', Object.assign({ d: pathL(q.T, true), fill: pal[1] }, o)); S(c, 'path', Object.assign({ d: pathL(q.R, true), fill: pal[2] }, o));
    var h = S(c, 'path', { d: pathL(q.F, true) + ' ' + pathL(q.T, true) + ' ' + pathL(q.R, true), fill: GOLD, stroke: '#e67700', 'stroke-width': 2.5, 'stroke-linejoin': 'round' }); op(h, 0);
    op(c, 0); return { g: c, h: h };
  }
  function srt(cells) { return cells.slice().sort(function (a, b) { return b[1] - a[1] || a[2] - b[2] || a[0] - b[0]; }); }
  /* دسته‌ای از مکعب‌ها؛ cells = [[x, y, z, pal?], …]. set(k, a, o): o = {dx, dy, dz, drop, f محو, hl پررنگ} */
  function stk(L, O, s, cells, pal) {
    var C0 = srt(cells), pr = prj(O, s), E = C0.map(function (c) { return cubeE(L, s, c[3] || pal); });
    return { cells: C0, E: E, pr: pr, n: C0.length,
      set: function (k, a, o) {
        o = o || {}; var c = C0[k], e = E[k], F = o.f == null ? 1 : o.f; if (a <= 0 || F <= 0) { op(e.g, 0); return; }
        var q = pr(c[0] + (o.dx || 0), c[1] + (o.dy || 0), c[2] + (o.dz || 0)); op(e.g, cl(a * 2.5) * F); at(e.g, q[0], q[1] - (o.drop == null ? 46 : o.drop) * (1 - eo(cl(a)))); op(e.h, (o.hl || 0) * .75);
      },
      idx: function (fn) { var r = []; C0.forEach(function (c, k) { if (fn(c)) r.push(k); }); return r; } };
  }
  /* جعبهٔ توپر با سه وجه دیدنی و (در صورت نیاز) خط‌های واحد روی وجه‌ها */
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
  /* جعبهٔ شیشه‌ای (فقط لبه‌ها): لبه‌های پنهان خط‌چین */
  function wbox(p, col, w) {
    var c = g(p), v = S(c, 'path', { fill: 'none', stroke: col || INK, 'stroke-width': w || 2.5, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }), hd = S(c, 'path', { fill: 'none', stroke: col || INK, 'stroke-width': 1.6, 'stroke-dasharray': '6 5' }); op(c, 0);
    return { g: c, set: function (a, pr, x0, y0, z0, l, d, h, fd) {
      if (a <= 0 || fd === 0) { op(c, 0); return; } op(c, cl(a * 2) * (fd == null ? 1 : fd));
      var P0 = function (x, y, z) { return pr(x0 + x, y0 + y, z0 + z); }, ed = [[[0, 0, 0], [l, 0, 0]], [[l, 0, 0], [l, 0, h]], [[l, 0, h], [0, 0, h]], [[0, 0, h], [0, 0, 0]], [[0, 0, h], [0, d, h]], [[l, 0, h], [l, d, h]], [[0, d, h], [l, d, h]], [[l, 0, 0], [l, d, 0]], [[l, d, 0], [l, d, h]]],
        hdn = [[[0, 0, 0], [0, d, 0]], [[0, d, 0], [l, d, 0]], [[0, d, 0], [0, d, h]]], u = eio(cl(a)), D = '', E = '';
      ed.forEach(function (q) { var A1 = P0.apply(null, q[0]), B1 = P0.apply(null, q[1]); D += 'M' + f2(A1) + ' L' + f2(l2(A1, B1, u)) + ' '; });
      hdn.forEach(function (q) { var A1 = P0.apply(null, q[0]), B1 = P0.apply(null, q[1]); E += 'M' + f2(A1) + ' L' + f2(l2(A1, B1, u)) + ' '; });
      v.setAttribute('d', D); hd.setAttribute('d', E);
    } };
  }
  /* مکعب‌های یک جعبهٔ l×d×h به ترتیب پر شدن: طبقه به طبقه، در هر طبقه ردیف جلو اول */
  function fillCells(l, d, h, pal) { var o = []; for (var z = 0; z < h; z++) for (var y = d - 1; y >= 0; y--) for (var x = 0; x < l; x++) o.push([x, y, z, pal]); return o; }
  /* شماره‌ای که با پیشرفت u از a تا b بالا می‌رود (عدد صحیح) */
  function cnt(e, u, a, b, suf) { var v = Math.round(lerp(a, b, cl(u))); setT(e, String(v) + (suf || '')); }
  /* ستارهٔ کوچک برای «درست» در کنار هر جواب */
  function okAt(e, x, y, a) { put(e, x, y, a); }
  /* هندوانه: نیمهٔ چپ (sd = -1) یا راست (sd = 1) */
  function melonHalf(p, R, sd) {
    var c = g(p), arc = pathL(arcPts([0, 0], R, 90, sd < 0 ? 180 : -180), true);
    S(c, 'path', { d: arc, fill: '#2f9e44', stroke: '#1b5e20', 'stroke-width': 3 });
    for (var k = -2; k <= 2; k++) S(c, 'path', { d: 'M' + (sd * 4) + ' ' + (-R + 6) + ' Q' + (sd * R * (.35 + Math.abs(k) * .14)) + ' ' + (k * R * .32) + ' ' + (sd * 4) + ' ' + (R - 6), fill: 'none', stroke: '#1b5e20', 'stroke-width': 4, opacity: .55 });
    var fl = g(c); S(fl, 'ellipse', { cx: 0, cy: 0, rx: 16, ry: R - 3, fill: '#ff6b6b', stroke: '#e9ecef', 'stroke-width': 4 });
    for (var j = -2; j <= 2; j++) S(fl, 'ellipse', { cx: (j % 2) * 4, cy: j * R * .3, rx: 2.2, ry: 3.5, fill: '#212529' });
    op(c, 0); return { g: c, fl: fl };
  }
  function knifeE(p) { var c = g(p); S(c, 'path', { d: 'M-6 0 L-6 -120 Q10 -110 12 -70 L12 0 Z', fill: '#dee2e6', stroke: '#868e96', 'stroke-width': 2 }); K.rr(c, -8, 0, 22, 58, 6, '#8c5a2b', '#5c3d1e', 2); op(c, 0); return c; }

  /* ───────── شروع ───────── */
  A.intro = function (sv, cx) {
    var W = Wm(cx), bd = K.board(sv);
    var rib = g(sv); K.rr(rib, -150, -42, 300, 84, 42, C.teal); T(rib, 0, 2, 'حجم', { size: 40, fill: '#fff', w: 900 });
    var chp = g(sv); K.rr(chp, -265, -22, 530, 44, 22, GOLD); T(chp, 0, 1, 'ریاضی پنجم · فصل ۶ · صفحه‌های ۱۷۰ تا ۱۷۶', { size: 20, fill: '#5c3d00', w: 900 });
    var pB = prj([150, 330], 26), pM = prj([520, 330], 26), big = boxE(sv, PAL.k), mt = boxE(sv, PAL.b), lB = pc(sv, sv, 'جای زیاد', ORA, '#fff', 17), lM = pc(sv, sv, 'جای کم', BLUE, '#fff', 17);
    var pF = prj([300, 400], 30), shell = wbox(sv, INK, 2.5), FC = stk(sv, [300, 400], 30, fillCells(4, 2, 3, PAL.y), PAL.y), cN = nl(sv, '0', ORA, 30);
    var die = stk(sv, [600, 330], 46, [[0, 0, 0, PAL.w]], PAL.w), dl = pc(sv, sv, 'مکعب: شش وجه مربع', INK, '#fff', 16);
    var fm = eqc(sv, sv, 'حجم = طول × عرض × ارتفاع', PUR, 22);
    var note = K.card(sv, sv, 360, 116, { fill: '#fff', stroke: C.teal });
    T(note, 0, -22, 'اول خودت فکر کن', { size: 26, w: 900, raw: true }); T(note, 0, 24, 'جوابت را بنویس، بعد «ادامه»', { size: 22, fill: C.green, w: 900, raw: true });
    var bs = K.burst(sv, 18);
    return function (t, P, x) {
      var p = PPf(P, W); bd.set(x.clk);
      var o0 = 1 - p(1, 0, .6); pop(rib, 380, 150, P(0, .03, .8) * o0); pop(chp, 380, 222, P(0, .2, .7) * o0);
      /* کارتن بزرگ و قوطی کبریت: یکی جای زیاد، یکی جای کم */
      var o1 = 1 - p(2, 0, .6), aB = p(1, 'کارتن', .9) * o1, aM = p(1, 'قوطی', .9) * o1;
      big.set(aB, pB, 0, 0, 0, 8 * eio(aB) + .01, 4, 6 * eio(aB) + .01, 0, o1); mt.set(aM, pM, 0, 0, 0, 2.4, 1.4, .9, 0, o1);
      chipAt(lB, 280, 380, p(1, 'جای زیادی', .5) * o1); chipAt(lM, 570, 380, p(1, 'جای کمی', .5) * o1);
      /* مکعب‌های هم‌اندازه یکی‌یکی جعبه را پر می‌کنند و شمرده می‌شوند */
      var o2 = 1 - p(3, 0, .6), aD = p(2, 'مثل تاس', .7) * o2; die.set(0, aD, { f: o2 }); chipAt(dl, 640, 410, p(2, 'شش وجه', .5) * o2);
      shell.set(p(2, 'می‌شماریم', .8) * o2, pF, 0, 0, 0, 4, 2, 3, o2);
      var aF = p(2, 'می‌شماریم', 3.2, .1), nF = 0;
      for (var k = 0; k < FC.n; k++) { var u = cl(aF * FC.n - k); FC.set(k, u, { f: o2 }); if (u >= 1) nF++; }
      setT(cN, String(nF)); put(cN, 380, 470, (aF > 0 ? 1 : 0) * o2);
      /* با یک ضرب */
      var o3 = 1 - p(4, 0, .6), aT = p(3, 0, .8) * o3; big.set(aT > 0 ? aT : aB, aT > 0 ? prj([250, 380], 34) : pB, 0, 0, 0, aT > 0 ? 6 : 8 * eio(aB) + .01, aT > 0 ? 3 : 4, aT > 0 ? 4 : 6 * eio(aB) + .01, aT > 0 ? p(3, 'ضرب ساده', .8) : 0, aT > 0 ? o3 : o1);
      chipAt(fm, 380, 150, p(3, 'ضرب ساده', .6) * o3);
      pop(note, 380, 280, p(4, 'هر جا فیلم', .7));
      bAt(bs, 380, 280, t, x, 4, W(4, 'ادامه'));
    };
  };

  /* ───────── ص۱۷۰ فعالیت ۱: حدس و شمارش ───────── */
  A.guess = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['اول حدس', 0, W(0, 'حدس بزنید')], ['بعد شمارش', 0, W(0, 'بشمارید')]], gap: 300, cs: 21 }), L = Q.layer, s = 30;
    var YE = stk(L, [560, 330], s, [[0, 0, 0], [1, 0, 0], [2, 0, 0], [3, 0, 0], [3, 0, 1]], PAL.y);
    var LG = [], z, xx; for (xx = 0; xx < 2; xx++) { for (z = 0; z < 3; z++) LG.push([xx, 2, z]); for (z = 0; z < 2; z++) LG.push([xx, 1, z]); LG.push([xx, 0, 0]); }
    var SG = stk(L, [395, 330], s, LG, PAL.lg), GR = stk(L, [255, 330], s, fillCells(2, 2, 3), PAL.g), PU = stk(L, [115, 330], s, fillCells(2, 2, 2), PAL.p);
    var ST = [YE, SG, GR, PU], XC = [628, 455, 300, 160];
    var ghost = cubeE(L, s, PAL.gy), hid = halo(L, RED, 4), qm = K.qmark(sv, L);
    var nums = [5, 12, 12, 8].map(function (v, k) { return nl(L, '0', [ORA, GRN, TEAL, PUR][k], 28); });
    var CA = CS(sv, L, [{ t: 'حدس: سبز؟', i: 1, n: 'شکل سبز', x: 300, y: 130, c: TEAL, r: 1, o: 2 }, { t: 'مکعب در هوا نمی‌ماند', i: 2, n: 'در هوا', x: 380, y: 130, c: RED, r: 1, o: 3 },
      { t: '2 + 3 = 5', i: 3, n: 'دو به‌علاوهٔ سه', x: 600, y: 440 }, { t: '6 + 4 + 2 = 12', i: 4, n: 'شش و چهار و دو', x: 440, y: 440, c: GRN },
      { t: '4 + 4 + 4 = 12', i: 5, n: 'چهار و چهار و چهار', x: 280, y: 480, c: TEAL }, { t: '4 + 4 = 8', i: 6, n: 'چهار و چهار،', x: 130, y: 440, c: PUR },
      { t: 'سبز = سبز روشن = ۱۲', i: 7, n: 'هر دو دوازده', x: 380, y: 130, c: GRN, r: 1, bg: '#ebfbee' }]);
    var tkA = tick(L, .7), tkB = tick(L, .7), thk = think(sv, L), bs = K.burst(L, 16);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      /* شکل‌ها مکعب به مکعب ساخته می‌شوند */
      ST.forEach(function (S0, j) { for (var k = 0; k < S0.n; k++) S0.set(k, p(1, 0, .5, j * .06 + k * .006)); });
      pop(qm, 300, 205, glow(p(1, 'سبز از همه', 1.6)));
      /* مکعب پنهان: مکعب بالای ستون را بلند می‌کنیم؛ زیرش خالی نیست */
      var aG = p(2, 'نمی‌تواند', 1), aH = p(2, 'حتماً', 1.2), lift = glow(aG) * 1.2;
      YE.set(4, 1, { dz: lift, drop: 0 });
      var gq = YE.pr(3, 0, 0); op(ghost.g, glow(aH) * .9); at(ghost.g, gq[0], gq[1]); haloSet(hid, pathL([gq, [gq[0] + s, gq[1]], [gq[0] + s, gq[1] - s], [gq[0], gq[1] - s]], ), glow(aH));
      /* زرد: ستون دوتایی، بعد سه مکعب روی زمین */
      var y1 = p(3, 'دو مکعب روی هم', .6), y2 = p(3, 'سه مکعب دیگر', .6), oY = 1 - p(4, 0, .5);
      YE.idx(function (c) { return c[0] === 3; }).forEach(function (k) { YE.set(k, 1, { drop: 0, hl: y1 * (1 - y2) * oY }); });
      YE.idx(function (c) { return c[0] < 3; }).forEach(function (k) { YE.set(k, 1, { drop: 0, hl: y2 * oY }); });
      cnt(nums[0], p(3, 'می‌شود پنج', .6), 0, 5);
      /* سبز روشن: ستون‌های عقب، وسط، جلو */
      var b1 = p(4, 'عقب‌ترین', .5), b2 = p(4, 'ستون‌های وسط', .5), b3 = p(4, 'ستون‌های جلو', .5), oS = 1 - p(5, 0, .5);
      for (var k = 0; k < SG.n; k++) { var c = SG.cells[k], h = c[1] === 2 ? b1 * (1 - b2) : c[1] === 1 ? b2 * (1 - b3) : b3 * (1 - p(4, 'روی هم دوازده', .5)); SG.set(k, 1, { drop: 0, hl: h * oS }); }
      cnt(nums[1], b1 * 6 / 12 + b2 * 4 / 12 + b3 * 2 / 12, 0, 12);
      /* سبز و بنفش: طبقه‌ها از هم باز می‌شوند و هر طبقه چهار مکعب */
      var gO = p(5, 'طبقه به طبقه', .8) * (1 - p(5, 'دوازده مکعب', .8)), gC = p(5, 'سه طبقه', 1.4);
      for (k = 0; k < GR.n; k++) { var cz = GR.cells[k][2]; GR.set(k, 1, { drop: 0, dz: cz * .5 * gO, hl: cl(gC * 3 - cz) * (1 - cl(gC * 3 - cz - 1)) * (1 - p(6, 0, .4)) }); }
      cnt(nums[2], gC, 0, 12);
      var pO = p(6, 0, .8) * (1 - p(6, 'هشت مکعب', .8)), pC = p(6, 'دو طبقه', 1);
      for (k = 0; k < PU.n; k++) { var pz = PU.cells[k][2]; PU.set(k, 1, { drop: 0, dz: pz * .5 * pO, hl: cl(pC * 2 - pz) * (1 - cl(pC * 2 - pz - 1)) * (1 - p(7, 0, .4)) }); }
      cnt(nums[3], pC, 0, 8);
      [3, 4, 5, 6].forEach(function (i, j) { put(nums[j], XC[j], 395, p(i, 0, .5)); });
      okAt(tkA, 300, 210, p(7, 'هر دو دوازده', .5)); okAt(tkB, 455, 210, p(7, 'هر دو دوازده', .5, .05));
      CA.draw(p); thk(x, shw, 640, 120);
      bAt(bs, 380, 130, t, x, 7, W(7, 'هر دو دوازده'));
    };
  };

  /* ───────── فعالیت ۲: ده چینهٔ مسعود ───────── */
  A.tower = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['۱۰ چینه', 0, W(0, 'ده چینه')], ['شکل؟ حجم؟', 0, W(0, 'حجم آن')]], gap: 300, cs: 21 }), L = Q.layer, s = 46, O = [270, 400];
    var PY = [[0, 0, 0], [1, 0, 0], [2, 0, 0], [3, 0, 0], [.5, 0, 1], [1.5, 0, 1], [2.5, 0, 1], [1, 0, 2], [2, 0, 2], [1.5, 0, 3]], WL = [];
    for (var k = 0; k < 10; k++) WL.push([k % 5, 0, Math.floor(k / 5)]);
    var TW = stk(L, O, s, PY, PAL.o), rows = [4, 3, 2, 1].map(function (v) { return nl(L, String(v), ORA, 24); }), bigN = nl(L, '10', ORA, 34);
    var mini = stk(L, [560, 230], 16, PY, PAL.o), lbM = pc(sv, L, 'قبل: هرم', ORA, '#fff', 15), lbW = pc(sv, L, 'حالا: دیوار', BLUE, '#fff', 15);
    var CA = CS(sv, L, [{ t: '4 + 3 + 2 + 1 = 10', i: 1, n: 'چهار و سه', x: 380, y: 120, c: ORA, o: 2 }, { t: '5 + 5 = 10', i: 2, n: 'پنج و پنج', x: 380, y: 120, c: BLUE },
      { t: 'حجم: همان ۱۰ مکعب', i: 3, n: 'ولی حجم', x: 380, y: 470, c: GRN, r: 1, bg: '#ebfbee' }, { t: 'شکل عوض شد، حجم نه', i: 4, n: 'ولی حجم عوض', x: 380, y: 165, c: PUR, r: 1, bg: '#f3f0ff' }]);
    var tk = tick(L, .8), thk = think(sv, L), bs = K.burst(L, 16);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      /* ردیف‌ها یکی‌یکی رنگ و شمرده می‌شوند */
      var rA = [p(1, 'ردیف پایین', .5), p(1, 'ردیف بعدی', .5), p(1, 'بعدی دو', .5), p(1, 'بالای همه', .5)], aM = p(2, 'جور دیگری', 2.4);
      for (k = 0; k < 10; k++) {
        var c = TW.cells[k], z = c[2], u = cl(aM * 1.6 - k * .06), tg = WL[k];
        var hl = rA[z] * (1 - (z < 3 ? rA[z + 1] : p(1, 'روی هم می‌شود', .5)));
        TW.set(k, p(1, 0, .5, k * .015), { drop: 46, dx: (tg[0] - c[0]) * eio(u), dz: (tg[2] - c[2]) * eio(u) + Math.sin(Math.PI * u) * 1.2, hl: hl });
      }
      rows.forEach(function (e, j) { var q = TW.pr(-.6 + j * .5, 0, j + .5); put(e, q[0], q[1], rA[j] * (1 - p(2, 0, .4))); });
      setT(bigN, '10'); put(bigN, 600, 330, p(1, 'روی هم می‌شود', .5) * (1 - p(2, 0, .4)));
      /* قبل و بعد کنار هم */
      var aC = p(3, 'قبلاً', .7); for (k = 0; k < 10; k++) mini.set(k, aC, { drop: 10 }); chipAt(lbM, 600, 260, aC); chipAt(lbW, 390, 270, p(3, 'حالا', .6));
      okAt(tk, 520, 470, p(3, 'ولی حجم', .5));
      CA.draw(p); thk(x, shw, 640, 120);
      bAt(bs, 380, 470, t, x, 3, W(3, 'ولی حجم'));
    };
  };

  /* ───────── فعالیت ۳: هندوانه ───────── */
  A.melon = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['قبل و بعد از بریدن', 0, W(0, 'قبل و بعد')]], gap: 300, cs: 21 }), L = Q.layer, R = 105, M0 = [380, 300];
    var hl = melonHalf(L, R, -1), hr = melonHalf(L, R, 1), kn = knifeE(L), cutL = sgm(L, '#fff', 4, '8 6');
    var CA = CS(sv, L, [{ t: 'یک تکهٔ گرد', i: 1, n: 'یک هندوانهٔ', x: 380, y: 140, c: GRN, r: 1, o: [1, 'دو نیمه'] }, { t: 'دو تکهٔ نیم‌گرد', i: 1, n: 'دو تکهٔ', x: 380, y: 140, c: RED, r: 1, o: 2 },
      { t: 'نیمه + نیمه = همان هندوانه', i: 2, n: 'دوباره کنار هم', x: 380, y: 140, c: BLUE, r: 1, o: 3 }, { t: 'حجم فرق نکرده', i: 3, n: 'فرق نکرده', x: 380, y: 140, c: GRN, r: 1, bg: '#ebfbee' }]);
    var tk = tick(L, .8), thk = think(sv, L), bs = K.burst(L, 16);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      var aK = p(1, 'با چاقو', 1.6), sp = eio(p(1, 'دو نیمه', 1)) * (1 - eio(p(2, 'دوباره کنار هم', 1.2)));
      [hl, hr].forEach(function (h, j) { var sd = j ? 1 : -1; op(h.g, 1); at(h.g, M0[0] + sd * 70 * sp, M0[1] + 12 * sp, 1, sd * 14 * sp); op(h.fl, sp > .05 ? cl(sp * 3) : 0); h.fl.setAttribute('transform', 'translate(' + f1(-sd * 2) + ' 0) scale(' + f1(sp) + ' 1)'); });
      /* چاقو از بالا تا پایین وسط هندوانه پایین می‌آید */
      op(kn, aK > 0 && aK < 1 ? 1 : 0); at(kn, M0[0] - 3, M0[1] - R - 20 + (2 * R + 40) * eio(aK));
      cutL.set(aK, [M0[0], M0[1] - R], [M0[0], M0[1] + R], 1 - sp);
      okAt(tk, 560, 140, p(3, 'فرق نکرده', .5));
      CA.draw(p); thk(x, shw, 640, 120);
      bAt(bs, 380, 140, t, x, 3, W(3, 'فرق نکرده'));
    };
  };

  /* ───────── فعالیت ۴: مکعب روبیک ───────── */
  A.rubik = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['حجم فرق می‌کند؟', 0, W(0, 'فرق می‌کند')]], gap: 300, cs: 21 }), L = Q.layer;
    var RB = ['#e03131', '#ffffff', '#1c7ed6', '#212529'], RB2 = ['#2f9e44', '#fcc419', '#f76707', '#212529'];
    var CU = stk(L, [300, 420], 50, fillCells(3, 3, 3, RB), RB), cN = nl(L, '0', INK, 30);
    var sm = [0, 1, 2].map(function (j) { return stk(L, [130 + j * 200, 470], 22, fillCells(3, 3, 3, j ? RB2 : RB), RB); }), n27 = [0, 1, 2].map(function () { return nl(L, '27', GRN, 20); });
    var CA = CS(sv, L, [{ t: '9 + 9 + 9 = 27', i: 1, n: 'نه و نه و نه', x: 600, y: 200, c: INK }, { t: 'چرخاندن: همان ۲۷', i: 2, n: 'هنوز همان', x: 600, y: 260, c: BLUE, r: 1 },
      { t: 'حجم هر سه یکسان', i: 3, n: 'فرق نمی‌کند', x: 380, y: 120, c: GRN, r: 1, bg: '#ebfbee' }]);
    var thk = think(sv, L), bs = K.burst(L, 16);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x), o3 = 1 - p(3, 0, .6);
      /* طبقه‌ها از هم باز می‌شوند و نه‌تا نه‌تا شمرده می‌شوند؛ بعد طبقهٔ بالا می‌چرخد (کج می‌شود) و برمی‌گردد */
      var oL = p(1, 'هر طبقه', .8) * (1 - p(1, 'بیست و هفت', .8)), aC = p(1, 'سه طبقه', 1.6), tw = glow(p(2, 'چرخانده', 2.4));
      for (var k = 0; k < CU.n; k++) { var c = CU.cells[k], z = c[2], top = z === 2; CU.set(k, p(1, 0, .6, k * .004), { f: o3, dz: z * .45 * oL + (top ? .15 * tw : 0), dx: top ? .55 * tw : 0, dy: top ? -.4 * tw : 0, hl: cl(aC * 3 - z) * (1 - cl(aC * 3 - z - 1)) * (1 - p(1, 'بیست و هفت', .5)) }); }
      cnt(cN, aC, 0, 27); put(cN, 600, 320, p(1, 'سه طبقه', .5) * o3 * (1 - p(2, 'چرخانده', .4)) + p(2, 'هنوز همان', .5) * o3);
      /* سه مکعب کوچک: درست، طبقهٔ بالا چرخیده، طبقهٔ وسط چرخیده */
      sm.forEach(function (S0, j) { for (k = 0; k < S0.n; k++) { var z = S0.cells[k][2], m = (j === 1 && z === 2) || (j === 2 && z === 1); S0.set(k, p(3, 0, .6, j * .1), { drop: 20, dx: m ? .5 : 0, dy: m ? -.35 : 0 }); } put(n27[j], 165 + j * 200, 505, p(3, 'همه همان', .5, j * .05)); });
      CA.draw(p); thk(x, shw, 640, 120);
      bAt(bs, 380, 120, t, x, 3, W(3, 'فرق نمی‌کند'));
    };
  };

  /* ───────── ص۱۷۱ فعالیت ۱: دو واحد برای یک حجم ───────── */
  A.units = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['الف: حجم با هر واحد', 0, W(0, 'الف')], ['ب: چرا دو جواب؟', 0, W(0, 'چرا')]], gap: 300, cs: 21 }), L = Q.layer;
    var s = 36, pR = prj([440, 350], s), pL = prj([80, 350], s), sR = wbox(L, PNK, 2.5), sL = wbox(L, PNK, 2.5);
    var SM = stk(L, [440, 350], s, fillCells(4, 2, 2, PAL.pk), PAL.pk), BG = stk(L, [80, 350], 2 * s, [[0, 0, 0], [1, 0, 0]], PAL.pk), nS = nl(L, '0', PNK, 30), nB = nl(L, '0', PNK, 30);
    var ex = stk(L, [250, 470], 30, fillCells(2, 2, 2, PAL.pk), PAL.pk), ub = stk(L, [520, 470], 40, [[0, 0, 0, PAL.y]], PAL.y), d1 = dim(sv, L, '1', ORA), d2 = dim(sv, L, '1', ORA), d3 = dim(sv, L, '1', ORA);
    var CA = CS(sv, L, [{ t: 'مکعب مستطیل: شش وجه مستطیل', i: 1, n: 'مکعب مستطیل چیست', x: 380, y: 130, c: PNK, r: 1, o: 2 },
      { t: '8 + 8 = 16', i: 2, n: 'هشت و هشت', x: 560, y: 470, c: PNK, o: 4 }, { t: '۲ مکعب بزرگ', i: 3, n: 'دو مکعب بزرگ', x: 180, y: 470, c: PNK, r: 1, o: 4 },
      { t: 'هر مکعب بزرگ = ۸ مکعب کوچک', i: 4, n: 'هشت مکعب کوچک', x: 380, y: 130, c: PUR, r: 1, o: 5 }, { t: '2 × 8 = 16', i: 4, n: 'همان شانزده', x: 580, y: 470, c: PUR, o: 5 },
      { t: 'واحد حجم: ۱ سانتی‌متر مکعب', i: 5, n: 'سانتی‌متر مکعب می‌نامیم', x: 380, y: 130, c: ORA, r: 1, bg: '#fff4e6' }, { t: 'طول: سانتی‌متر', i: 5, n: 'برای طول', x: 160, y: 300, c: INK, r: 1 },
      { t: 'مساحت: سانتی‌متر مربع', i: 5, n: 'برای مساحت', x: 160, y: 350, c: INK, r: 1 }, { t: 'حجم: سانتی‌متر مکعب', i: 5, n: 'برای حجم', x: 160, y: 400, c: ORA, r: 1 }]);
    var thk = think(sv, L), bs = K.burst(L, 16);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x), o4 = 1 - p(4, 0, .6), o5 = 1 - p(5, 0, .6);
      sR.set(p(1, 0, .9) * o4, pR, 0, 0, 0, 4, 2, 2, o4); sL.set(p(1, 0, .9, .05) * o4, pL, 0, 0, 0, 4, 2, 2, o4);
      /* ردیف جلو و دو طبقه: هشت؛ بعد لایهٔ پشتی هشت تای دیگر */
      var aF = p(2, 'ردیف جلو', 1.6), aK = p(2, 'لایهٔ', 1.4), nS0 = 0;
      for (var k = 0; k < SM.n; k++) { var c = SM.cells[k], back = c[1] === 1, ord = c[2] * 4 + c[0], u = back ? cl(aK * 8 - ord) : cl(aF * 8 - ord); SM.set(k, u, { f: o4 }); if (u >= 1) nS0++; }
      setT(nS, String(nS0)); put(nS, 600, 410, (aF > 0 ? 1 : 0) * o4);
      var aBg = p(3, 'دو تا از این', 1.4); BG.set(0, cl(aBg * 2), { f: o4, drop: 70 }); BG.set(1, cl(aBg * 2 - 1), { f: o4, drop: 70 });
      cnt(nB, aBg, 0, 2); put(nB, 230, 410, (aBg > 0 ? 1 : 0) * o4);
      /* یک مکعب بزرگ از هم باز می‌شود: هشت مکعب کوچک (۲ در ۲ در ۲) */
      var aE = p(4, 'هشت مکعب کوچک', 1) * (1 - p(4, 'همان شانزده', .8));
      for (k = 0; k < ex.n; k++) { var e = ex.cells[k]; ex.set(k, p(4, 'به اندازهٔ', .6, k * .02), { f: o5, dx: (e[0] - .5) * .5 * aE, dy: (e[1] - .5) * .5 * aE, dz: e[2] * .5 * aE }); }
      /* مکعب یک سانتی‌متری با سه لبهٔ ۱ */
      var aU = p(5, 'هر لبه‌اش', .7); ub.set(0, aU); var u0 = prj([520, 470], 40);
      d1.set(p(5, 'یک سانتی‌متر است', .6), u0(0, 0, 0), u0(1, 0, 0), 16); d2.set(p(5, 'یک سانتی‌متر است', .6, .03), u0(1, 0, 0), u0(1, 1, 0), 14); d3.set(p(5, 'یک سانتی‌متر است', .6, .06), u0(0, 0, 0), u0(0, 0, 1), -16);
      CA.draw(p); thk(x, shw, 640, 120);
      bAt(bs, 380, 130, t, x, 5, W(5, 'سانتی‌متر مکعب می‌نامیم'));
    };
  };

  /* ───────── فعالیت ۲: جدول واحدها ───────── */
  A.table = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['جدول را کامل کنید', 0, W(0, 'کامل کنید')]], gap: 300, cs: 21 }), L = Q.layer;
    var CO = [[600, 190], [400, 210], [200, 190]], YS = [150, 205, 260, 315, 370, 425], tb = tbl(L, CO, YS, 52, '#d0bfff');
    var HD = ['واحد', 'مثال', 'اندازه می‌گیرد'], RW = [['سانتی‌متر', 'طول مداد', 'طول'], ['متر', 'طول کلاس', 'طول'], ['سانتی‌متر مربع', 'صفحهٔ کتاب', 'مساحت'], ['لیتر', 'شیر', 'حجم مایع'], ['سانتی‌متر مکعب', 'قوطی کبریت', 'حجم جامد']];
    var hd = HD.map(function (s0) { return txtE(L, s0, PUR, 18); }), cells = RW.map(function (r) { return r.map(function (s0) { return txtE(L, s0, INK, 17); }); });
    /* خانه‌هایی که جوابند: [ردیف، ستون، جمله، سوزن] */
    var ANS = [[0, 1, 2, 'طول مداد'], [1, 1, 2, 'طول کلاس'], [2, 0, 3, 'واحد مساحت'], [3, 1, 4, 'آب یا شیر'], [4, 1, 4, 'قوطی کبریت']];
    function isAns(r, c) { return ANS.some(function (q) { return q[0] === r && q[1] === c; }); }
    var pen = pencilE(L), ic1 = sgm(L, ORA, 6), ic2 = poly(L, BLUE, LSKY, 3), ic3 = stk(L, [655, 505], 26, [[0, 0, 0, PAL.y]], PAL.y), icl = [['طول', ORA], ['مساحت', BLUE], ['حجم', '#b07d00']].map(function (q) { return pc(sv, L, q[0], q[1], '#fff', 14); });
    var thk = think(sv, L), bs = K.burst(L, 16);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x), aT = p(1, 0, .8); op(tb, aT);
      hd.forEach(function (e, c) { put(e, CO[c][0], YS[0], aT); });
      /* سه شکل کوچک: خط (طول)، مربع (مساحت)، مکعب (حجم) */
      ic1.set(p(1, 'درازی', .6), [250, 505], [330, 505]); ic2.set(p(1, 'اندازهٔ سطح', .6), [[420, 480], [470, 480], [470, 515], [420, 515]]); ic3.set(0, p(1, 'در فضا', .6));
      chipAt(icl[0], 290, 480, p(1, 'درازی', .5)); chipAt(icl[1], 445, 466, p(1, 'اندازهٔ سطح', .5)); chipAt(icl[2], 620, 466, p(1, 'در فضا', .5));
      var pw = 0;
      RW.forEach(function (r, ri) { r.forEach(function (s0, c) {
        var e = cells[ri][c], q = ANS.filter(function (a) { return a[0] === ri && a[1] === c; })[0];
        if (!isAns(ri, c)) { put(e, CO[c][0], YS[ri + 1], p(1, 0, .6, .2 + ri * .03)); return; }
        var a = p(q[2], q[3], .7); put(e, CO[c][0], YS[ri + 1], a); fillc(e, a > 0 && a < 1 ? ORA : GRN);
        if (a > 0 && a < 1) { pw = 1; penAt(pen, [CO[c][0] - 50 + 100 * a, YS[ri + 1] + 8], 1); }
      }); });
      if (!pw) op(pen, 0);
      thk(x, shw, 640, 120);
      bAt(bs, 200, 425, t, x, 4, W(4, 'قوطی کبریت'));
    };
  };

  /* ───────── ص۱۷۲ فعالیت ۳: سه راه معین، مهدی و ایلیا ───────── */
  A.three = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['سه راه، یک جواب: ۶۰', 0, W(0, 'جواب شصت')], ['کدام سریع‌تر؟', 0, W(0, 'سریع‌تر')]], gap: 300, cs: 21 }), L = Q.layer;
    var O = [110, 440], s = 34, BX = stk(L, O, s, fillCells(5, 3, 4, PAL.lg), PAL.lg), pr = BX.pr, cN = nl(L, '0', ORA, 34);
    var d5 = dim(sv, L, '5', GRN), d3 = dim(sv, L, '3', GRN), d4 = dim(sv, L, '4', GRN);
    var who = [['معین', ORA], ['مهدی', BLUE], ['ایلیا', PUR]].map(function (q) { return pc(sv, L, q[0], q[1], '#fff', 18); });
    var CA = CS(sv, L, [{ t: 'یکی‌یکی تا ۶۰', i: 2, n: 'از یک شمرد', x: 560, y: 175, c: ORA, r: 1 }, { t: '15 + 15 + 15 + 15', i: 3, n: 'چهار بار', x: 560, y: 255, c: BLUE },
      { t: '4 × 15 = 60', i: 3, n: 'که می‌شود شصت', x: 560, y: 295, c: BLUE }, { t: '3 × 5 = 15', i: 4, n: 'یعنی پانزده', x: 560, y: 375, c: PUR }, { t: '15 × 4 = 60', i: 4, n: 'ضرب در چهار کرد', x: 560, y: 415, c: PUR },
      { t: 'سریع‌ترین: ایلیا', i: 5, n: 'راه ایلیا', x: 560, y: 470, c: PUR, r: 1, bg: '#f3f0ff' }, { t: 'حجم = ۶۰ سانتی‌متر مکعب', i: 5, n: 'شصت سانتی', x: 230, y: 490, c: GRN, r: 1, bg: '#ebfbee' }]);
    var tk = tick(L, .7), slow = cross(L, .6), thk = think(sv, L), bs = K.burst(L, 16);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      /* نگاه به جعبه: ردیف جلوی پنج‌تایی، سه ردیف، چهار طبقه */
      var r1 = p(1, 'ردیف جلو پنج', .5), r2 = p(1, 'سه ردیف', .5), r3 = p(1, 'چهار طبقه', .8), e1 = 1 - p(2, 0, .4);
      d5.set(r1, pr(0, 0, 0), pr(5, 0, 0), 18); d3.set(r2, pr(5, 0, 0), pr(5, 3, 0), 16); d4.set(r3, pr(0, 0, 0), pr(0, 0, 4), -18);
      /* معین: یکی‌یکی؛ مهدی: طبقه به طبقه؛ ایلیا: ردیف، طبقه، ضرب */
      var aMo = p(2, 'از یک شمرد', 3.6), nMo = Math.min(60, Math.floor(aMo * 60.5));
      var m1 = p(3, 'یک طبقه را شمرد', .6), m2 = p(3, 'چهار بار', 1.6), oM = 1 - p(4, 0, .4);
      var i1 = p(4, 'سه ردیف پنج', .6), i2 = p(4, 'یعنی پانزده', .6), i3 = p(4, 'ضرب در چهار کرد', 1), oI = 1 - p(5, 0, .4);
      for (var k = 0; k < BX.n; k++) {
        var c = BX.cells[k], ord = c[2] * 15 + (2 - c[1]) * 5 + c[0], h = 0;
        if (r1 > 0 && e1 > 0) h = Math.max(h, (c[2] === 0 && c[1] === 0 ? r1 * (1 - r2) : 0), (c[2] === 0 ? r2 * (1 - r3) : 0)) * e1;
        if (aMo > 0 && aMo < 1.2 && m1 <= 0) h = ord < nMo ? .55 : 0;
        if (m1 > 0 && oM > 0) h = (c[2] === 0 ? m1 : 0) * (1 - m2) + (c[2] < m2 * 4 ? m2 : 0) * oM * (m2 < 1 ? 1 : 0);
        if (i1 > 0 && oI > 0) h = ((c[2] === 0 && c[1] === 0 ? i1 * (1 - i2) : 0) + (c[2] === 0 ? i2 * (1 - i3) : 0) + (c[2] < i3 * 4 && i3 < 1 ? 1 : 0)) * oI;
        BX.set(k, p(1, 0, .5, ord * .003), { hl: h, dz: c[2] * .3 * glow(m2) });
      }
      setT(cN, String(nMo)); put(cN, 380, 260, (aMo > 0 ? 1 : 0) * (1 - p(3, 0, .4)));
      chipAt(who[0], 680, 175, p(2, 0, .5)); chipAt(who[1], 680, 275, p(3, 0, .5)); chipAt(who[2], 680, 395, p(4, 0, .5));
      put(slow, 440, 175, p(2, 'خیلی طول', .5)); okAt(tk, 440, 470, p(5, 'راه ایلیا', .5));
      CA.draw(p); thk(x, shw, 640, 120);
      bAt(bs, 560, 470, t, x, 5, W(5, 'راه ایلیا'));
    };
  };

  /* ───────── دستور کلی حجم ───────── */
  A.formula = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['دستور کلی حجم؟', 0, W(0, 'دستور کلی')]], gap: 300, cs: 21 }), L = Q.layer;
    var O = [140, 430], s = 40, pr = prj(O, s), bx = boxE(L, PAL.lg), fl = boxE(L, PAL.y);
    var dl = dim(sv, L, 'طول', ORA), dw = dim(sv, L, 'عرض', BLUE), dh = dim(sv, L, 'ارتفاع', PNK), n5 = nl(L, '5', ORA, 24), n3 = nl(L, '3', BLUE, 24), n4 = nl(L, '4', PNK, 24), nf = nl(L, '15', '#b07d00', 26);
    var CA = CS(sv, L, [{ t: 'طول × عرض = یک طبقه', i: 3, n: 'یک طبقه', x: 560, y: 200, c: '#b07d00', r: 1 }, { t: '5 × 3 = 15', i: 3, n: 'کف جعبه', x: 560, y: 245, c: '#b07d00' },
      { t: '15 × 4 = 60', i: 3, n: 'ضرب در ارتفاع', x: 560, y: 290, c: PNK }, { t: 'حجم = طول × عرض × ارتفاع', i: 4, n: 'طول ضرب در عرض ضرب', x: 560, y: 400, c: PUR, z: 22 },
      { t: 'واحد: سانتی‌متر مکعب', i: 4, n: 'برحسب سانتی', x: 560, y: 455, c: GRN, r: 1, bg: '#ebfbee' }]);
    var thk = think(sv, L), bs = K.burst(L, 16);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x), a3 = p(3, 0, .4);
      /* جعبه با خط‌های واحد؛ در قدم سوم، کف زرد (یک طبقه) پر می‌شود و طبقه‌ها روی هم بالا می‌روند */
      var hU = p(3, 'ضرب در ارتفاع', 2.4), hNow = a3 > 0 ? Math.max(1, Math.min(4, 1 + Math.floor(hU * 3.99))) : 4;
      bx.set(p(1, 0, .6) * (1 - a3), pr, 0, 0, 0, 5, 3, 4, p(2, 0, .6), 1 - a3);
      fl.set(a3, pr, 0, 0, 0, 5, 3, hNow, 1);
      dl.set(p(1, 'طول، درازی', .7), pr(0, 0, 0), pr(5, 0, 0), 20); dw.set(p(1, 'عرض، پهنای', .7), pr(5, 0, 0), pr(5, 3, 0), 22); dh.set(p(1, 'ارتفاع، بلندی', .7), pr(0, 0, 0), pr(0, 0, 4), -26);
      var q = pr(2.5, 0, 0); put(n5, q[0], q[1] + 50, p(2, 'طول پنج', .5)); q = pr(5.6, 1.5, 0); put(n3, q[0] + 30, q[1] + 10, p(2, 'عرض سه', .5)); q = pr(0, 0, 3.3); put(n4, q[0] - 26, q[1], p(2, 'ارتفاع چهار', .5));
      q = pr(2.5, 1.5, 1); put(nf, q[0], q[1] - 6, p(3, 'کف جعبه', .5) * (1 - p(3, 'ضرب در ارتفاع', .4)));
      CA.draw(p); thk(x, shw, 640, 120);
      bAt(bs, 560, 400, t, x, 4, W(4, 'طول ضرب در عرض ضرب'));
    };
  };

  /* ───────── ص۱۷۳ کار در کلاس ۱: سه جعبه ───────── */
  A.kk1 = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['حجم هر شکل', 0, W(0, 'حجم هر شکل')]], gap: 300, cs: 21 }), L = Q.layer, s = 13;
    var BX = [{ O: [520, 330], l: 10, d: 5, h: 6, pal: PAL.pk, c: PNK, i: 1, eq: ['10 × 5 = 50', '50 × 6 = 300'], n: ['ده ضرب در پنج', 'پنجاه ضرب در شش'] },
      { O: [345, 330], l: 4, d: 4, h: 4, pal: PAL.b, c: BLUE, i: 2, eq: ['4 × 4 = 16', '16 × 4 = 64'], n: ['چهار ضرب در چهار', 'شانزده ضرب در چهار'] },
      { O: [150, 330], l: 6, d: 5, h: 10, pal: PAL.g, c: GRN, i: 3, eq: ['6 × 5 = 30', '30 × 10 = 300'], n: ['شش ضرب در پنج', 'سی ضرب در ده'] }];
    BX.forEach(function (b) { b.pr = prj(b.O, s); b.e = boxE(L, b.pal, 2); b.dl = dim(sv, L, String(b.l), b.c); b.dw = dim(sv, L, String(b.d), b.c); b.dh = dim(sv, L, String(b.h), b.c); });
    var arr = []; BX.forEach(function (b, j) { arr.push({ t: b.eq[0], i: b.i, n: b.n[0], x: b.O[0] + 50, y: 400, c: b.c, z: 17 }, { t: b.eq[1], i: b.i, n: b.n[1], x: b.O[0] + 50, y: 438, c: b.c, z: 17 }); });
    arr.push({ t: '۳۰۰ سانتی‌متر مکعب', i: 1, n: 'سیصد سانتی', x: 570, y: 476, c: PNK, r: 1, z: 15 }, { t: '۶۴ سانتی‌متر مکعب', i: 2, n: 'شصت و چهار سانتی', x: 395, y: 476, c: BLUE, r: 1, z: 15 },
      { t: '۳۰۰ سانتی‌متر مکعب', i: 3, n: 'سیصد سانتی', x: 200, y: 476, c: GRN, r: 1, z: 15 }, { t: 'صورتی = سبز', i: 4, n: 'حجمشان برابر', x: 380, y: 140, c: PUR, r: 1, bg: '#f3f0ff' });
    var CA = CS(sv, L, arr), hP = halo(L, GOLD, 9), hG = halo(L, GOLD, 9), thk = think(sv, L), bs = K.burst(L, 16);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      BX.forEach(function (b) {
        /* اول کف (یک طبقه) پر می‌شود، بعد طبقه‌ها یکی‌یکی روی هم بالا می‌روند */
        var a0 = p(b.i, 0, .5), aF = p(b.i, b.n[0], .8), aH = p(b.i, b.n[1], 1.8), h = aF <= 0 ? 0 : 1 + Math.floor(Math.min(.999, aH) * b.h) * (aH > 0 ? 1 : 0);
        if (aH >= 1) h = b.h; if (aH > 0 && h < 1) h = 1;
        var pr = b.pr; b.e.set(aF > 0 ? 1 : 0, pr, 0, 0, 0, b.l * eio(cl(aF * 1.5)) + .01, b.d, Math.max(.15, h), 1);
        b.dl.set(a0, pr(0, 0, 0), pr(b.l, 0, 0), 14); b.dw.set(a0, pr(b.l, 0, 0), pr(b.l, b.d, 0), 14); b.dh.set(a0, pr(0, 0, 0), pr(0, 0, b.h), -14);
      });
      var g4 = glow(p(4, 'حجمشان برابر', 1.6)), P0 = BX[0].pr, G0 = BX[2].pr;
      haloSet(hP, pathL([P0(0, 0, 0), P0(10, 0, 0), P0(10, 5, 0), P0(10, 5, 6), P0(0, 5, 6), P0(0, 0, 6)], true), g4); haloSet(hG, pathL([G0(0, 0, 0), G0(6, 0, 0), G0(6, 5, 0), G0(6, 5, 10), G0(0, 5, 10), G0(0, 0, 10)], true), g4);
      CA.draw(p); thk(x, shw, 640, 120);
      bAt(bs, 380, 140, t, x, 4, W(4, 'حجمشان برابر'));
    };
  };

  /* خط‌کش ریزمقیاس (هر ev سانتی‌متر یک عدد) + مداد: مثل rk */
  function rk2(L, pxcm, ncm, ev) {
    var ru = mrulE(L, pxcm, ncm, ev), pen = pencilE(L), used = 0;
    return { begin: function () { used = 0; }, end: function () { if (!used) { op(ru.g, 0); op(pen, 0); } },
      use: function (a, P1, P2, rd) { if (a <= 0 || a >= 1) return; used = 1; ru.place(cl(a * 3.5), P1, svgA(P1, P2), cl((a - .86) / .14)); var u = cl((a - .28) / .56); penAt(pen, l2(P1, P2, eio(u)), a < .9 ? 1 : 0); ru.read(rd != null && u >= 1 ? 1 : 0, rd || 0); } };
  }

  /* ───────── کار در کلاس ۲: گسترده، بریدن، تا کردن ───────── */
  A.net = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['گسترده را بکش', 0, W(0, 'روی مقوا')], ['جعبه بساز، حجم؟', 0, W(0, 'حجم آن')]], gap: 300, cs: 21 }), L = Q.layer;
    var k8 = 8, N0 = [300, 360], pr = prj([290, 430], k8);
    function n2(u, v) { return [N0[0] + k8 * u, N0[1] - k8 * v]; }
    /* [گوشه‌های گسترده، گوشه‌های سه‌بعدی، رنگ، شمارهٔ ترتیب تا شدن] */
    var FC = [[[[0, 0], [20, 0], [20, 10], [0, 10]], [[0, 0, 0], [20, 0, 0], [20, 10, 0], [0, 10, 0]], '#ffe8cc'],
      [[[0, 10], [20, 10], [20, 15], [0, 15]], [[0, 10, 0], [20, 10, 0], [20, 10, 5], [0, 10, 5]], '#ffd8a8'],
      [[[0, 0], [0, 10], [-5, 10], [-5, 0]], [[0, 0, 0], [0, 10, 0], [0, 10, 5], [0, 0, 5]], '#ffc078'],
      [[[20, 0], [20, 10], [25, 10], [25, 0]], [[20, 0, 0], [20, 10, 0], [20, 10, 5], [20, 0, 5]], '#ffa94d'],
      [[[0, 0], [20, 0], [20, -5], [0, -5]], [[0, 0, 0], [20, 0, 0], [20, 0, 5], [0, 0, 5]], '#ffd8a8'],
      [[[0, 15], [20, 15], [20, 25], [0, 25]], [[0, 10, 5], [20, 10, 5], [20, 0, 5], [0, 0, 5]], '#fff4e6']];
    var LID1 = [[0, 10, 5], [20, 10, 5], [20, 10, 15], [0, 10, 15]];
    var FE = FC.map(function (f) { var e = S(L, 'path', { fill: f[2], stroke: '#d9480f', 'stroke-width': 2.5, 'stroke-linejoin': 'round' }); op(e, 0); return e; });
    var nums = FC.map(function (f, k) { return nl(L, String(k + 1), '#d9480f', 18); });
    var OUT = [[-5, 0], [-5, 10], [0, 10], [0, 25], [20, 25], [20, 10], [25, 10], [25, 0], [20, 0], [20, -5], [0, -5], [0, 0], [-5, 0]].map(function (q) { return n2(q[0], q[1]); });
    var kit = rk2(L, k8, 22, 5), sB = [0, 1, 2, 3].map(function () { return rseg(L, INK, 3); }), sc = scis(L);
    var d20 = dim(sv, L, '20', ORA), d10 = dim(sv, L, '10', BLUE), d5 = dim(sv, L, '5', PNK), e20 = dim(sv, L, '20', ORA), e10 = dim(sv, L, '10', BLUE), e5 = dim(sv, L, '5', PNK);
    var CA = CS(sv, L, [{ t: '۶ مستطیل = ۶ وجه', i: 1, n: 'شش مستطیل', x: 600, y: 160, c: '#d9480f', r: 1, o: 3 }, { t: 'کف: ۲۰ در ۱۰', i: 2, n: 'کف جعبه', x: 600, y: 210, c: ORA, r: 1, o: 3 },
      { t: 'لبه: ۵', i: 2, n: 'پهنای پنج', x: 600, y: 255, c: PNK, r: 1, o: 3 }, { t: '20 × 10 = 200', i: 4, n: 'دویست', x: 580, y: 180, c: ORA }, { t: '200 × 5 = 1000', i: 4, n: 'دویست ضرب', x: 580, y: 230, c: PNK },
      { t: 'حجم = ۱۰۰۰ سانتی‌متر مکعب', i: 4, n: 'جعبه هزار', x: 520, y: 290, c: GRN, r: 1, bg: '#ebfbee' }]);
    var thk = think(sv, L), bs = K.burst(L, 16);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x); kit.begin();
      /* تا کردن: دیواره‌ها با هم بالا می‌آیند؛ در پایان در (وجه ۶) روی جعبه می‌خوابد */
      var uW = p(3, 'تا می', 1.8), uL1 = uW, uL2 = p(3, 'با چسب', 1.4), aN = p(1, 0, .7);
      FC.forEach(function (f, k) {
        var flat = f[0].map(function (q) { return n2(q[0], q[1]); }), d3 = f[1].map(function (q) { return pr(q[0], q[1], q[2]); }), pts;
        if (k === 0) pts = morph(flat, d3, uW);
        else if (k === 5) { var mid1 = LID1.map(function (q) { return pr(q[0], q[1], q[2]); }); pts = uL2 > 0 ? morph(mid1, d3, uL2) : morph(flat, mid1, uL1); }
        else pts = morph(flat, d3, uW);
        FE[k].setAttribute('d', pathL(pts, true)); op(FE[k], cl(aN * 6 - k));
        var cc = cen(pts); put(nums[k], cc[0], cc[1], cl(p(1, 'شش مستطیل', .6) * 6 - k) * (1 - p(2, 0, .4)));
      });
      /* کف با خط‌کش کشیده می‌شود؛ اندازه‌ها؛ قیچی دور گسترده را می‌بُرد */
      var BB = [n2(0, 0), n2(20, 0), n2(20, 10), n2(0, 10)], aR = p(2, 'مستطیل بزرگ وسط', 3.2), oR = 1 - p(3, 0, .4);
      for (var k = 0; k < 4; k++) sB[k].set(kit, cl(aR * 4 - k), BB[k], BB[(k + 1) % 4], oR, k % 2 ? 10 : 20);
      d20.set(p(2, 'مستطیل بزرگ وسط', .6, .3) * oR, n2(0, 10), n2(20, 10), 0, oR); d10.set(p(2, 'مستطیل بزرگ وسط', .6, .5) * oR, n2(0, 0), n2(0, 10), 0, oR); d5.set(p(2, 'پهنای پنج', .6) * oR, n2(25, 0), n2(25, 10), 26, oR);
      cutAlong(sc, OUT, p(2, 'با قیچی', 2.2), x.clk);
      kit.end();
      var a4 = p(3, 'طولش بیست', .6); e20.set(a4, pr(0, 0, 0), pr(20, 0, 0), 18); e10.set(a4, pr(20, 0, 0), pr(20, 10, 0), 18); e5.set(a4, pr(0, 0, 0), pr(0, 0, 5), -18);
      CA.draw(p); thk(x, shw, 640, 120);
      bAt(bs, 520, 290, t, x, 4, W(4, 'جعبه هزار'));
    };
  };

  /* ═════════ شکل پله‌ای ص۱۷۳ و ۱۷۴: پایه ۷ × ۲ × ۱ و برج ۳ × ۲ × ۴ در سمت راست ═════════ */
  function stepFig(sv, L, O, s) {
    var pr = prj(O, s), F = { pr: pr, A: boxE(L, PAL.y), B: boxE(L, PAL.o), C: boxE(L, PAL.o), D: boxE(L, PAL.o), wb: wbox(L, BLUE, 3) };
    F.d7 = dim(sv, L, '7', INK); F.d2 = dim(sv, L, '2', INK); F.d1 = dim(sv, L, '1', INK); F.d3 = dim(sv, L, '3', INK); F.d4 = dim(sv, L, '4', INK);
    F.dims = function (a, fd) { F.d7.set(a, pr(0, 0, 0), pr(7, 0, 0), 18, fd); F.d2.set(a, pr(7, 0, 0), pr(7, 2, 0), 18, fd); F.d1.set(a, pr(0, 0, 0), pr(0, 0, 1), -16, fd); F.d3.set(a, pr(4, 0, 4), pr(7, 0, 4), -16, fd); F.d4.set(a, pr(7, 0, 0), pr(7, 0, 4), 18 + s * DX * 2, fd); };
    return F;
  }

  /* ───────── فعالیت ص۱۷۳: راه پوریا (برش افقی) ───────── */
  A.pourya = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['حجم شکل پله‌ای؟', 0, W(0, 'حجم آن')], ['راه هر دانش‌آموز', 0, W(0, 'راه‌حل')]], gap: 300, cs: 21 }), L = Q.layer;
    var F = stepFig(sv, L, [130, 420], 46), pr = F.pr, cut = sgm(L, RED, 4, '10 7'), hl = halo(L, GOLD, 10);
    var CA = CS(sv, L, [{ t: 'مکعب مستطیل ساده نیست', i: 1, n: 'شبیه یک پله', x: 560, y: 130, c: RED, r: 1, o: 2 }, { t: 'پایینی: 1 × 7 × 2 = 14', i: 2, n: 'یک ضرب در هفت', x: 560, y: 130, c: '#b07d00' },
      { t: '4 − 1 = 3', i: 3, n: 'چهار منهای یک', x: 600, y: 180, c: ORA }, { t: 'بالایی: 3 × 2 × 3 = 18', i: 3, n: 'یعنی هجده', x: 560, y: 225, c: ORA },
      { t: '14 + 18 = 32', i: 4, n: 'چهارده به', x: 560, y: 290, c: GRN, z: 24 }]);
    var thk = think(sv, L), bs = K.burst(L, 16);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x), a1 = p(1, 0, .6);
      /* برش افقی روی خط z = ۱؛ تکهٔ نارنجی بالا بلند می‌شود */
      var aC = p(2, 'افقی برید', 1), up = eio(p(2, 'افقی برید', 1, .25)) * .9;
      F.A.set(a1, pr, 0, 0, 0, 7, 2, 1, 0); F.B.set(a1, pr, 4, 0, 1 + up, 3, 2, 3, 0);
      cut.set(aC, pr(-.6, 0, 1), pr(7.6, 0, 1), 1 - p(2, 'افقی برید', .5, .3));
      F.dims(p(1, 'طول کل شکل هفت', .8), 1 - cl(up * 1.5));
      var gY = glow(p(2, 'زرد پایینی', 1.6)), gO = glow(p(3, 'پهنایش سه', 1.6));
      haloSet(hl, gY > 0 ? pathL([pr(0, 0, 0), pr(7, 0, 0), pr(7, 2, 0), pr(7, 2, 1), pr(0, 2, 1), pr(0, 0, 1)], true) : pathL([pr(4, 0, 1 + up), pr(7, 0, 1 + up), pr(7, 2, 1 + up), pr(7, 2, 4 + up), pr(4, 2, 4 + up), pr(4, 0, 4 + up)], true), Math.max(gY, gO));
      CA.draw(p); thk(x, shw, 640, 120);
      bAt(bs, 560, 290, t, x, 4, W(4, 'چهارده به'));
    };
  };

  /* ───────── ص۱۷۴: راه کوروش (برش ایستاده) ───────── */
  A.kourosh = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['راست و چپ', 0, W(0, 'سمت راست')], ['حجم کل؟', 0, W(0, 'حجم کل')]], gap: 300, cs: 21 }), L = Q.layer;
    var F = stepFig(sv, L, [130, 420], 46), pr = F.pr, cut = sgm(L, RED, 4, '10 7'), hl = halo(L, GOLD, 10);
    var CA = CS(sv, L, [{ t: 'راست: 3 × 2 × 4 = 24', i: 1, n: 'بیست و چهار', x: 560, y: 130, c: ORA }, { t: '7 − 3 = 4', i: 2, n: 'هفت منهای سه', x: 600, y: 180, c: '#b07d00' },
      { t: 'چپ: 4 × 2 × 1 = 8', i: 2, n: 'ضرب در یک', x: 560, y: 225, c: '#b07d00' }, { t: '24 + 8 = 32', i: 3, n: 'بیست و چهار به', x: 560, y: 290, c: GRN, z: 24 },
      { t: 'همان جواب پوریا', i: 3, n: 'همان جواب', x: 560, y: 340, c: PUR, r: 1, bg: '#f3f0ff' }]);
    var tk = tick(L, .7), thk = think(sv, L), bs = K.burst(L, 16);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x), a0 = p(0, 0, .6);
      var aC = p(1, 'ایستاده', 1), sp = eio(p(1, 'ایستاده', 1, .25)) * .8;
      F.A.set(a0, pr, -sp, 0, 0, 4, 2, 1, 0); F.B.set(a0, pr, 4, 0, 0, 3, 2, 4, 0);
      cut.set(aC, pr(4, 0, -.5), pr(4, 0, 4.6), 1 - p(1, 'ایستاده', .5, .3));
      F.dims(a0, 1 - cl(sp * 1.6));
      var gO = glow(p(1, 'از کف تا بالا', 1.6)), gY = glow(p(2, 'هفت منهای سه', 1.6));
      haloSet(hl, gO > 0 ? pathL([pr(4, 0, 0), pr(7, 0, 0), pr(7, 2, 0), pr(7, 2, 4), pr(4, 2, 4), pr(4, 0, 4)], true) : pathL([pr(-sp, 0, 0), pr(4 - sp, 0, 0), pr(4 - sp, 2, 0), pr(4 - sp, 2, 1), pr(-sp, 2, 1), pr(-sp, 0, 1)], true), Math.max(gO, gY));
      okAt(tk, 690, 340, p(3, 'همان جواب', .5));
      CA.draw(p); thk(x, shw, 640, 120);
      bAt(bs, 560, 290, t, x, 3, W(3, 'بیست و چهار به'));
    };
  };

  /* ───────── راه طاها: کامل کردن و کم کردن؛ و راه طبقه‌ای ───────── */
  A.taha = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['کامل کن، بعد کم کن', 0, W(0, 'کامل کنیم')], ['راه دیگر؟', 0, W(0, 'راه حل دیگری')]], gap: 300, cs: 21 }), L = Q.layer;
    var F = stepFig(sv, L, [130, 420], 46), pr = F.pr, ghost = boxE(L, ['rgba(116,192,252,.35)', 'rgba(208,235,255,.5)', 'rgba(51,154,240,.35)', BLUE], 2), hl = halo(L, GOLD, 10);
    var CA = CS(sv, L, [{ t: 'بزرگ: 7 × 2 × 4 = 56', i: 1, n: 'پنجاه و شش', x: 560, y: 130, c: BLUE }, { t: 'خط‌چین: 4 × 3 × 2 = 24', i: 2, n: 'چهار ضرب در سه', x: 560, y: 180, c: RED },
      { t: '56 − 24 = 32', i: 3, n: 'منهای بیست و چهار', x: 560, y: 240, c: GRN, z: 24, o: 4 }, { t: '14 + 6 + 6 + 6 = 32', i: 4, n: 'چهارده و هجده', x: 540, y: 240, c: GRN, z: 22 }]);
    var lay = [0, 1, 2, 3].map(function (k) { return nl(L, k ? '6' : '14', k ? ORA : '#b07d00', 22); });
    var thk = think(sv, L), bs = K.burst(L, 16);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x), a0 = p(0, 0, .6);
      /* راه طبقه‌ای: چهار طبقهٔ یک‌واحدی از هم باز می‌شوند */
      var ex = p(4, 'راه دیگر', 1) * (1 - p(4, 'چهارده و هجده', 1)), sh = .35 * ex;
      F.A.set(a0, pr, 0, 0, 0, 7, 2, 1, 0);
      if (ex > 0) { F.B.set(1, pr, 4, 0, 1 + sh, 3, 2, 1, 0); F.C.set(1, pr, 4, 0, 2 + 2 * sh, 3, 2, 1, 0); F.D.set(1, pr, 4, 0, 3 + 3 * sh, 3, 2, 1, 0); }
      else { F.B.set(a0, pr, 4, 0, 1, 3, 2, 3, 0); F.C.set(0); F.D.set(0); }
      F.dims(a0, 1 - p(4, 0, .5));
      /* جعبهٔ خط‌چین جای خالی را پر می‌کند؛ بعد برداشته (کم) می‌شود */
      var aW = p(1, 'جای خالی', 1), oW = 1 - p(3, 0, .8), lift = eio(p(2, 'باید کمش', 1.2)) * 1.2;
      F.wb.set(aW * oW, pr, 0, 0, 1 + lift, 4, 2, 3, oW); ghost.set(aW * oW, pr, 0, 0, 1 + lift, 4, 2, 3, 0, oW * .9);
      var g1 = glow(p(1, 'پنجاه و شش', 1.6)); haloSet(hl, pathL([pr(0, 0, 0), pr(7, 0, 0), pr(7, 2, 0), pr(7, 2, 4), pr(0, 2, 4), pr(0, 0, 4)], true), g1);
      lay.forEach(function (e, k) { var q = pr(k ? 7.4 + DX * 2 : -.9, 0, k ? k + .5 + k * sh : .5); put(e, q[0] + (k ? 20 : 0), q[1], p(4, k ? 'سه در دو' : 'هفت در دو', .5, k * .04) * (ex > 0 ? 1 : 0)); });
      CA.draw(p); thk(x, shw, 640, 120);
      bAt(bs, 560, 240, t, x, 3, W(3, 'منهای بیست و چهار'));
    };
  };

  /* جعبه‌های هم‌اندازهٔ چیده‌شده: list = [[x, y, z]] با اندازهٔ l×d×h؛ ترتیب رسم: عقب به جلو، پایین به بالا */
  function bstk(L, pal, list, l, d, h) {
    var C0 = srt(list), E = C0.map(function () { return boxE(L, pal, 1.8); });
    return { cells: C0, n: C0.length, set: function (k, a, pr, o) { o = o || {}; var c = C0[k]; if (a <= 0) { E[k].set(0); return; } E[k].set(a, pr, c[0] * l + (o.dx || 0), c[1] * d + (o.dy || 0), c[2] * h + (o.dz || 0) + (o.drop == null ? 2 : o.drop) * (1 - eo(cl(a))), l, d, h, 0, o.f); } };
  }
  /* بازچینی DOM برای ترتیب درست رسم مکعب‌های متحرک */
  function reorder(par, els, keys) { var ix = els.map(function (e, k) { return k; }).sort(function (a, b) { return keys(a) - keys(b); }), sig = ix.join(','); if (par.__sig === sig) return; par.__sig = sig; ix.forEach(function (k) { par.appendChild(els[k]); }); }

  /* ───────── ص۱۷۴ کار در کلاس: شکل پله‌ای ده در نه در شش ───────── */
  A.lshape = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['حجم شکل پله‌ای', 0, W(0, 'شکل پله')], ['واحد: سانتی‌متر', 0, W(0, 'برحسب')]], gap: 300, cs: 21 }), L = Q.layer;
    var pr = prj([110, 470], 30), TA = boxE(L, PAL.b), SH = boxE(L, PAL.lg), gh = wbox(L, RED, 2.5), cut = sgm(L, RED, 4, '10 7');
    var D = [['10', [0, 0, 0], [10, 0, 0], 18], ['9', [0, 0, 0], [0, 0, 9], -18], ['6', [10, 0, 0], [10, 6, 0], 18], ['4', [0, 0, 9], [4, 0, 9], -16], ['5', [10, 0, 0], [10, 0, 5], 18 + 30 * DX * 6]].map(function (q) { return { e: dim(sv, L, q[0], INK), q: q }; });
    var n6 = dim(sv, L, '6', ORA);
    var CA = CS(sv, L, [{ t: 'بلند: 4 × 6 × 9 = 216', i: 2, n: 'روی هم دویست', x: 560, y: 130, c: BLUE }, { t: '10 − 4 = 6', i: 3, n: 'ده منهای چهار', x: 610, y: 175, c: ORA },
      { t: 'کوتاه: 6 × 6 × 5 = 180', i: 3, n: 'صد و هشتاد', x: 560, y: 220, c: GRN }, { t: '216 + 180 = 396', i: 4, n: 'سیصد و نود و شش', x: 560, y: 280, c: PUR, z: 23 },
      { t: '540 − 144 = 396', i: 4, n: 'باز سیصد', x: 560, y: 330, c: RED }]);
    var tk = tick(L, .7), thk = think(sv, L), bs = K.burst(L, 16);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x), a0 = p(0, 0, .6), sp = eio(p(2, 'ایستاده می', 1, .2)) * .8 * (1 - eio(p(4, 'راه طاها', 1)));
      TA.set(a0, pr, -sp, 0, 0, 4, 6, 9, 0); SH.set(a0, pr, 4, 0, 0, 6, 6, 5, 0);
      cut.set(p(2, 'ایستاده می', 1), pr(4, 0, -.5), pr(4, 0, 9.6), 1 - p(2, 'ایستاده می', .5, .3));
      var nd = ['طول کل ده', 'بلندی کل نه', 'عرض از جلو', 'پهنایش چهار', 'سمت راست بلندی'];
      D.forEach(function (o, k) { o.e.set(p(1, nd[k], .6), pr.apply(null, o.q[1]), pr.apply(null, o.q[2]), o.q[3], 1 - cl(sp * 1.6)); });
      n6.set(p(3, 'ده منهای چهار', .6), pr(4, 0, 5), pr(10, 0, 5), -14, 1 - p(4, 0, .5));
      /* راه طاها: جعبهٔ کامل ده در شش در نه و گوشهٔ خالی شش در شش در چهار */
      var aG = p(4, 'پانصد و چهل است', .8) * (1 - p(4, 'باز سیصد', .6)); gh.set(aG, pr, 4, 0, 5, 6, 6, 4);
      okAt(tk, 690, 330, p(4, 'باز سیصد', .5));
      CA.draw(p); thk(x, shw, 640, 120);
      bAt(bs, 560, 280, t, x, 4, W(4, 'سیصد و نود و شش'));
    };
  };

  /* ───────── جعبهٔ سوراخ‌دار ───────── */
  A.frame = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['جعبهٔ سوراخ‌دار', 0, W(0, 'سوراخ مستطیلی')]], gap: 300, cs: 21 }), L = Q.layer;
    var pr = prj([130, 400], 44), c0 = PAL.p, wi = S(L, 'path', { fill: '#7950f2', stroke: c0[3], 'stroke-width': 2 }), wb = S(L, 'path', { fill: '#5f3dc4', stroke: c0[3], 'stroke-width': 2 });
    var fr = S(L, 'path', { fill: c0[0], stroke: c0[3], 'stroke-width': 2.5, 'stroke-linejoin': 'round' }), rs = S(L, 'path', { fill: c0[2], stroke: c0[3], 'stroke-width': 2.5, 'stroke-linejoin': 'round' }), tp = S(L, 'path', { fill: c0[1], stroke: c0[3], 'stroke-width': 2.5, 'stroke-linejoin': 'round', 'fill-rule': 'evenodd' });
    [wi, wb, fr, rs, tp].forEach(function (e) { op(e, 0); });
    var plug = boxE(L, ['rgba(116,192,252,.75)', 'rgba(208,235,255,.85)', 'rgba(51,154,240,.75)', BLUE], 2);
    var dd = [['8', [0, 0, 0], [8, 0, 0], 18], ['5', [8, 0, 0], [8, 5, 0], 18], ['2', [0, 0, 0], [0, 0, 2], -18]].map(function (q) { return { e: dim(sv, L, q[0], INK), q: q }; }), h4 = dim(sv, L, '4', BLUE), h3 = dim(sv, L, '3', BLUE);
    var CA = CS(sv, L, [{ t: 'کامل: 8 × 5 × 2 = 80', i: 1, n: 'چهل ضرب در دو', x: 560, y: 150, c: PUR }, { t: 'سوراخ: 4 × 3 × 2 = 24', i: 2, n: 'بیست و چهار', x: 560, y: 205, c: BLUE },
      { t: '80 − 24 = 56', i: 3, n: 'پنجاه و شش', x: 560, y: 270, c: GRN, z: 24 }, { t: 'کامل کن، بعد کم کن', i: 3, n: 'همان راه', x: 560, y: 325, c: PUR, r: 1, bg: '#f3f0ff' }]);
    var thk = think(sv, L), bs = K.burst(L, 16);
    function P2(q) { return pathL(q.map(function (v) { return pr(v[0], v[1], v[2]); }), true); }
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x), a0 = p(0, 'سوراخ مستطیلی', .7);
      wi.setAttribute('d', P2([[2, 1, 0], [2, 4, 0], [2, 4, 2], [2, 1, 2]])); wb.setAttribute('d', P2([[2, 4, 0], [6, 4, 0], [6, 4, 2], [2, 4, 2]]));
      fr.setAttribute('d', P2([[0, 0, 0], [8, 0, 0], [8, 0, 2], [0, 0, 2]])); rs.setAttribute('d', P2([[8, 0, 0], [8, 5, 0], [8, 5, 2], [8, 0, 2]]));
      tp.setAttribute('d', P2([[0, 0, 2], [8, 0, 2], [8, 5, 2], [0, 5, 2]]) + ' ' + P2([[2, 1, 2], [6, 1, 2], [6, 4, 2], [2, 4, 2]]));
      [wi, wb, fr, rs, tp].forEach(function (e) { op(e, a0); });
      dd.forEach(function (o, k) { o.e.set(p(1, 0, .6, k * .05), pr.apply(null, o.q[1]), pr.apply(null, o.q[2]), o.q[3], 1 - p(2, 0, .4)); });
      /* سوراخ پر می‌شود (جعبهٔ آبی پایین می‌رود)؛ بعد بیرون کشیده می‌شود و کم می‌شود */
      var aF = p(1, 'سوراخ را پر', 1), up = eio(p(3, 'کم می', 1.4)) * 3.5;
      plug.set(aF, pr, 2, 1, 2 * (1 - eio(aF)) + up, 4, 3, 2, 0, 1 - p(3, 'پنجاه و شش', .6));
      /* وقتی درپوش درون سوراخ نشسته، پشت دیواره‌ها و وجه بالا رسم می‌شود تا فقط رویش از سوراخ دیده شود */
      var inside = aF >= 1 && up <= 0; if (inside !== plug.__in) { plug.__in = inside; if (inside) L.insertBefore(plug.g, fr); else L.appendChild(plug.g); }
      h4.set(p(2, 'طولش چهار', .6), pr(2, 1, 2 + up), pr(6, 1, 2 + up), 16, 1 - p(3, 'کم می', .4)); h3.set(p(2, 'طولش چهار', .6, .05), pr(6, 1, 2 + up), pr(6, 4, 2 + up), 16, 1 - p(3, 'کم می', .4));
      CA.draw(p); thk(x, shw, 640, 120);
      bAt(bs, 560, 270, t, x, 3, W(3, 'پنجاه و شش'));
    };
  };

  /* ───────── ص۱۷۵ تمرین ۱: کتاب ───────── */
  A.book = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['۲۵ ، ۲۰ ، ۱ سانتی‌متر', 0, W(0, 'بیست و پنج')], ['یک، سه، ده جلد', 0, W(0, 'ده جلد')]], gap: 300, cs: 21 }), L = Q.layer;
    var pr = prj([130, 470], 8.5), BK = ['#c92a2a', '#ffe3e3', '#f8f9fa', '#7f1d1d'], bks = [], k;
    for (k = 0; k < 10; k++) bks.push(boxE(L, BK, 1.8));
    var d25 = dim(sv, L, '25', INK), d20 = dim(sv, L, '20', INK), d1 = dim(sv, L, '1', INK), hL = sgm(L, RED, 3), hT = nl(L, '1', RED, 22);
    var CA = CS(sv, L, [{ t: '25 × 20 = 500', i: 1, n: 'بیست و پنج ضرب در بیست', x: 580, y: 140, c: INK }, { t: 'الف: 500 × 1 = 500', i: 1, n: 'حجم کتاب پانصد', x: 580, y: 185, c: RED },
      { t: 'ب: 500 × 3 = 1500', i: 2, n: 'هزار و پانصد', x: 580, y: 245, c: ORA }, { t: 'پ: 500 × 10 = 5000', i: 3, n: 'پنج هزار', x: 580, y: 305, c: PUR },
      { t: 'سانتی‌متر مکعب', i: 3, n: 'پنج هزار', x: 580, y: 350, c: GRN, r: 1, d: .3 }]);
    var thk = think(sv, L), bs = K.burst(L, 16);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x), a0 = p(1, 0, .6);
      /* کتاب‌ها یکی‌یکی روی هم: اول سه، بعد ده */
      var n3 = p(2, 'سه کتاب', 1.2), n10 = p(3, 'ده کتاب', 2), nb = 1 + Math.round(2 * cl(n3)) + Math.round(7 * cl(n10));
      for (k = 0; k < 10; k++) { var a = k === 0 ? a0 : k < 3 ? cl(n3 * 2 - (k - 1) * .5) : cl(n10 * 7 - (k - 3)); bks[k].set(a, pr, 0, 0, k + 1.5 * (1 - eo(cl(a))), 25, 20, 1, 0); }
      d25.set(a0, pr(0, 0, 0), pr(25, 0, 0), 18); d20.set(a0, pr(25, 0, 0), pr(25, 20, 0), 18); d1.set(p(1, 'کلفتی', .6) * (1 - p(2, 0, .4)), pr(0, 0, 0), pr(0, 0, 1), -18);
      /* ارتفاع دسته: ۱، بعد ۳، بعد ۱۰ سانتی‌متر */
      var hh = n10 > 0 ? 3 + 7 * eio(cl(n10)) : n3 > 0 ? 1 + 2 * eio(cl(n3)) : 1, b0 = pr(0, 0, 0), b1 = pr(0, 0, hh);
      hL.set(n3 > 0 ? 1 : 0, [b0[0] - 18, b0[1]], [b1[0] - 18, b1[1]]); setT(hT, String(nb)); put(hT, b0[0] - 40, (b0[1] + b1[1]) / 2, n3 > 0 ? 1 : 0);
      CA.draw(p); thk(x, shw, 640, 120);
      bAt(bs, 580, 305, t, x, 3, W(3, 'پنج هزار'));
    };
  };

  /* ───────── تمرین ۲: دو بسته‌بندی پودر ───────── */
  A.powder = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['اول حدس', 0, W(0, 'بدون محاسبه')], ['بعد حساب', 0, W(0, 'حساب کنید')], ['کدام را انتخاب می‌کند؟', 0, W(0, 'انتخاب می')]], gap: 230, cs: 19 }), L = Q.layer;
    var s = 10, pT = prj([330, 440], s), pC = prj([100, 440], s), lo = boxE(L, PAL.b), hi = boxE(L, PAL.b), cu = boxE(L, PAL.o);
    var DT = [['10', [0, 0, 0], [10, 0, 0], 16], ['5', [10, 0, 0], [10, 5, 0], 16], ['20', [0, 0, 0], [0, 0, 20], -16]].map(function (q) { return { e: dim(sv, L, q[0], BLUE), q: q }; });
    var DC = [['10', [0, 0, 0], [10, 0, 0], 16], ['10', [10, 0, 0], [10, 10, 0], 16], ['10', [0, 0, 0], [0, 0, 10], -16]].map(function (q) { return { e: dim(sv, L, q[0], ORA), q: q }; });
    var CA = CS(sv, L, [{ t: 'حدس: بلندتر؟', i: 1, n: 'با نگاه کردن', x: 600, y: 130, c: BLUE, r: 1, o: 2 }, { t: '10 × 5 × 20 = 1000', i: 2, n: 'دو صفر جلویش', x: 600, y: 130, c: BLUE },
      { t: '10 × 10 × 10 = 1000', i: 3, n: 'صد ضرب در ده', x: 600, y: 175, c: ORA }, { t: 'هر دو ۱۰۰۰ سانتی‌متر مکعب', i: 4, n: 'هر دو هزار', x: 600, y: 230, c: GRN, r: 1, bg: '#ebfbee' },
      { t: 'بلند: راحت در دست، جای کم', i: 5, n: 'با یک دست', x: 590, y: 300, c: BLUE, r: 1, z: 15 }, { t: 'مکعب: مقوای کمتر', i: 5, n: 'مقوای کمتری', x: 590, y: 345, c: ORA, r: 1, z: 15 }]);
    var cr = cross(L, .6), thk = think(sv, L), bs = K.burst(L, 16);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x), a0 = p(1, 0, .6);
      /* نیمهٔ بالای جعبهٔ بلند پایین می‌آید و پشت نیمهٔ پایینی می‌نشیند: یک مکعب ده در ده در ده می‌شود */
      var m = p(4, 'دو برابر بلندتر', 2.4) * (1 - p(5, 0, .8)), u1 = eio(cl(m * 2)), u2 = eio(cl(m * 2 - 1));
      hi.set(a0, pT, 0, 5 * u1, 10 - 10 * u2, 10, 5, 10, 0); lo.set(a0, pT, 0, 0, 0, 10, 5, 10, 0);
      /* نیمهٔ بالایی وقتی پشت نیمهٔ پایینی رفت، زودتر رسم می‌شود */
      var back = u1 > .5; if (back !== hi.__b) { hi.__b = back; if (back) L.insertBefore(hi.g, lo.g); else L.insertBefore(lo.g, hi.g); }
      cu.set(a0, pC, 0, 0, 0, 10, 10, 10, 0);
      DT.forEach(function (o, k) { o.e.set(p(2, ['طول ده', 'عرض پنج', 'ارتفاع بیست'][k], .6), pT.apply(null, o.q[1]), pT.apply(null, o.q[2]), o.q[3], 1 - cl(m * 3)); });
      DC.forEach(function (o, k) { o.e.set(p(3, 0, .6, k * .06), pC.apply(null, o.q[1]), pC.apply(null, o.q[2]), o.q[3]); });
      put(cr, 480, 130, p(4, 'درست نبود', .5) * (1 - p(5, 0, .4)));
      CA.draw(p); thk(x, shw, 640, 120);
      bAt(bs, 600, 230, t, x, 4, W(4, 'هر دو هزار'));
    };
  };

  /* ───────── تمرین ۳: جعبهٔ دستمال کاغذی ───────── */
  A.tissue = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['۲۰ ، ۱۱ ، ۵', 0, W(0, 'بیست، یازده')], ['بزرگ: ۴۰ ، ۲۲ ، ۲۰', 0, W(0, 'چهل، بیست')], ['چند تا جا می‌شود؟', 0, W(0, 'جا بدهیم')]], gap: 230, cs: 19 }), L = Q.layer;
    var s = 6.5, pB = prj([120, 460], s), sh = wbox(L, INK, 2.5), list = [];
    for (var z = 0; z < 4; z++) for (var y = 0; y < 2; y++) for (var xx = 0; xx < 2; xx++) list.push([xx, y, z]);
    var TB2 = bstk(L, ['#e599f7', '#f8f0fc', '#cc5de8', '#862e9c'], list, 20, 11, 5), one = boxE(L, ['#e599f7', '#f8f0fc', '#cc5de8', '#862e9c']), pO = prj([520, 470], 6.5);
    var DB = [['40', [0, 0, 0], [40, 0, 0], 18], ['22', [40, 0, 0], [40, 22, 0], 18], ['20', [0, 0, 0], [0, 0, 20], -18]].map(function (q) { return { e: dim(sv, L, q[0], INK), q: q }; });
    var c2a = nl(L, '2', PUR, 24), c2b = nl(L, '2', PUR, 24), c4 = nl(L, '4', PUR, 24), cN = nl(L, '0', PUR, 30);
    var CA = CS(sv, L, [{ t: 'الف: 20 × 11 × 5 = 1100', i: 1, n: 'هزار و صد سانتی', x: 560, y: 130, c: PUR }, { t: '40 ÷ 20 = 2', i: 2, n: 'در طول چهل', x: 600, y: 180, c: INK },
      { t: '22 ÷ 11 = 2', i: 2, n: 'در عرض بیست و دو', x: 600, y: 220, c: INK }, { t: '20 ÷ 5 = 4', i: 3, n: 'در ارتفاع بیست', x: 600, y: 260, c: INK },
      { t: 'ب: 2 × 2 × 4 = 16', i: 3, n: 'شانزده جعبه', x: 580, y: 305, c: PUR, z: 22 }, { t: '16 × 1100 = 17600', i: 4, n: 'هفده هزار و ششصد', x: 580, y: 355, c: GRN }]);
    var thk = think(sv, L), bs = K.burst(L, 16);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x), o2 = 1 - p(2, 0, .5);
      /* الف: یک جعبهٔ دستمال کاغذی */
      one.set(p(1, 0, .6) * o2, pO, 0, 0, 0, 20, 11, 5, 0, o2);
      /* ب: جعبهٔ بزرگ؛ دو در طول، دو در عرض، بعد طبقه‌ها تا چهار */
      var aS = p(2, 0, .8); sh.set(aS, pB, 0, 0, 0, 40, 22, 20);
      DB.forEach(function (o, k) { o.e.set(aS, pB.apply(null, o.q[1]), pB.apply(null, o.q[2]), o.q[3]); });
      var aL = p(2, 'در طول چهل', 1), aW = p(2, 'در عرض بیست و دو', 1), aH = p(3, 'در ارتفاع بیست', 2.4), nIn = 0;
      for (var k = 0; k < TB2.n; k++) { var c = TB2.cells[k], a = c[2] === 0 ? (c[1] === 0 ? cl(aL * 2 - c[0]) : cl(aW * 2 - c[0])) : cl(aH * 3 - (c[2] - 1)); TB2.set(k, a, pB, { drop: 6 }); if (a >= 1) nIn++; }
      var q1 = pB(20, 0, 0); put(c2a, q1[0] + 60, q1[1] + 22, aL); q1 = pB(40, 11, 0); put(c2b, q1[0] + 34, q1[1] + 8, aW); q1 = pB(0, 0, 10); put(c4, q1[0] - 48, q1[1], p(3, 'چهار طبقه', .5));
      setT(cN, String(nIn)); put(cN, 340, 160, aL > 0 ? 1 : 0);
      CA.draw(p); thk(x, shw, 640, 120);
      bAt(bs, 580, 305, t, x, 3, W(3, 'شانزده جعبه'));
    };
  };

  /* ───────── ص۱۷۶ تمرین ۴: پله‌های سه‌تایی ───────── */
  A.stairs = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['حجم شکل پله‌ای', 0, W(0, 'شکل پله')]], gap: 300, cs: 21 }), L = Q.layer;
    var s = 56, CB = stk(L, [130, 450], s, [[0, 0, 0], [0, 0, 1], [0, 0, 2], [1, 0, 0], [1, 0, 1], [2, 0, 0]], PAL.k), pr = CB.pr, d2 = [0, 1, 2].map(function () { return dim(sv, L, '2', INK); });
    var nums = ['24', '16', '8'].map(function (v, k) { return nl(L, v, [PUR, BLUE, GRN][k], 24); }), eights = [0, 1, 2, 3, 4, 5].map(function () { return nl(L, '8', '#fff', 18); });
    var CA = CS(sv, L, [{ t: 'همه‌جا ۲', i: 1, n: 'سه پله', x: 590, y: 130, c: INK, r: 1 }, { t: '2 × 2 × 2 = 8', i: 2, n: 'ستون راست', x: 590, y: 185, c: GRN }, { t: '2 × 2 × 4 = 16', i: 2, n: 'ستون وسط', x: 590, y: 225, c: BLUE },
      { t: '2 × 2 × 6 = 24', i: 2, n: 'ستون چپ', x: 590, y: 265, c: PUR }, { t: '8 + 16 + 24 = 48', i: 3, n: 'چهل و هشت', x: 590, y: 320, c: ORA, z: 23 }, { t: '6 × 8 = 48', i: 3, n: 'شش ضرب در هشت', x: 590, y: 370, c: RED }]);
    var thk = think(sv, L), bs = K.burst(L, 16);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      /* سه ستون از هم جدا می‌شوند؛ بعد هر مکعب ۲ در ۲ در ۲ (هشت) شمرده می‌شود */
      var sp = p(2, 0, 1) * (1 - p(3, 0, 1)), cs = [p(2, 'ستون چپ', .5), p(2, 'ستون وسط', .5), p(2, 'ستون راست', .5)];
      for (var k = 0; k < CB.n; k++) { var c = CB.cells[k]; CB.set(k, p(0, 0, .5, k * .04), { dx: c[0] * .35 * sp, hl: cs[c[0]] * (1 - p(3, 0, .4)) }); var q = pr(c[0] + .5, 0, c[2] + .5); put(eights[k], q[0], q[1], p(3, 'راه دیگر', .5, k * .03)); }
      d2[0].set(p(1, 'پهنای هر پله', .6), pr(2, 0, 0), pr(3, 0, 0), 18); d2[1].set(p(1, 'بلندی هر پله', .6), pr(3, 0, 0), pr(3, 0, 1), 18 + s * DX); d2[2].set(p(1, 'عرض کل', .6), pr(3, 0, 0), pr(3, 1, 0), 18);
      nums.forEach(function (e, j) { var q = pr(j * 1.35 + .5, 0, 0); put(e, q[0], q[1] + 40, cs[j] * (1 - p(3, 0, .4))); });
      CA.draw(p); thk(x, shw, 640, 120);
      bAt(bs, 590, 320, t, x, 3, W(3, 'چهل و هشت'));
    };
  };

  /* ───────── شکل شکاف‌دار ───────── */
  A.ushape = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['شکاف وسط جعبه', 0, W(0, 'شکاف')]], gap: 300, cs: 21 }), L = Q.layer;
    var pr = prj([110, 450], 26), LW = boxE(L, PAL.p), MF = boxE(L, PAL.p), RW = boxE(L, PAL.p), plug = boxE(L, ['rgba(140,233,154,.8)', 'rgba(211,249,216,.9)', 'rgba(64,192,87,.8)', GRN], 2);
    var DD = [['9', [0, 0, 0], [9, 0, 0], 18, 'طول کل نه'], ['6', [0, 0, 0], [0, 0, 6], -18, 'بلندی شش'], ['5', [9, 0, 0], [9, 5, 0], 18, 'جلو به عقب پنج'], ['2', [0, 0, 6], [2, 0, 6], -14, 'سمت چپ پهنایش'], ['3', [6, 0, 6], [9, 0, 6], -14, 'سمت راست پهنایش'], ['4', [6, 0, 2], [6, 0, 6], -14, 'گودی']].map(function (q) { return { e: dim(sv, L, q[0], INK), q: q }; });
    var w4 = dim(sv, L, '4', GRN);
    var CA = CS(sv, L, [{ t: 'کامل: 9 × 6 × 5 = 270', i: 2, n: 'دویست و هفتاد', x: 580, y: 140, c: PUR }, { t: '9 − 2 − 3 = 4', i: 3, n: 'نه منهای دو', x: 600, y: 190, c: GRN },
      { t: 'شکاف: 4 × 4 × 5 = 80', i: 3, n: 'شانزده در پنج', x: 580, y: 235, c: GRN }, { t: '270 − 80 = 190', i: 4, n: 'صد و نود', x: 580, y: 295, c: ORA, z: 24 }, { t: '60 + 90 + 40 = 190', i: 4, n: 'باز صد و نود', x: 580, y: 345, c: RED }]);
    var tk = tick(L, .7), thk = think(sv, L), bs = K.burst(L, 16);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x), a0 = p(0, 0, .7), sp = eio(p(4, 'امتحان با بریدن', 1)) * .7;
      LW.set(a0, pr, -sp, 0, 0, 2, 5, 6, 0); MF.set(a0, pr, 2, 0, 0, 4, 5, 2, 0); RW.set(a0, pr, 6 + sp, 0, 0, 3, 5, 6, 0);
      DD.forEach(function (o) { o.e.set(p(1, o.q[4], .6), pr.apply(null, o.q[1]), pr.apply(null, o.q[2]), o.q[3], 1 - cl(sp * 3)); });
      /* شکاف پر می‌شود؛ بعد بیرون می‌آید و کم می‌شود */
      var aP = p(2, 'شکاف را پر', 1), up = eio(p(4, 0, 1.2)) * 4;
      plug.set(aP, pr, 2, 0, 2 + 4 * (1 - eio(aP)) + up, 4, 5, 4, 0, 1 - p(4, 'صد و نود', .6));
      w4.set(p(3, 'نه منهای دو', .6), pr(2, 0, 2), pr(6, 0, 2), 16, 1 - p(4, 0, .4));
      okAt(tk, 700, 345, p(4, 'باز صد و نود', .5));
      CA.draw(p); thk(x, shw, 640, 120);
      bAt(bs, 580, 295, t, x, 4, W(4, 'صد و نود'));
    };
  };

  /* ───────── تمرین ۵: جعبه‌های دور و بر ما ───────── */
  A.around = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['الف: سه جعبهٔ اطراف', 0, W(0, 'الف')], ['ب: ۱۰۰ ، ۱۰۰۰ ، ۱۰۰۰۰۰', 0, W(0, 'صد هزار')]], gap: 300, cs: 20 }), L = Q.layer;
    var pM = prj([300, 330], 30), mb = boxE(L, ['#ffd43b', '#fff3bf', '#fab005', '#b07d00']), kit = rk2(L, 30, 6, 1), sg = [0, 1, 2].map(function () { return rseg(L, RED, 3); }), md = ['5', '4', '2'].map(function (v) { return dim(sv, L, v, RED); });
    var soap = boxE(L, PAL.pk), milk = boxE(L, PAL.w), crt = boxE(L, PAL.k), pS = prj([560, 470], 6), pK = prj([340, 470], 6), pX = prj([90, 470], 2.6);
    var mlab = txtE(L, 'شیر', BLUE, 18);
    var CA = CS(sv, L, [{ t: 'کبریت: 5 × 4 × 2 = 40', i: 1, n: 'چهل سانتی', x: 560, y: 150, c: '#b07d00', o: 2 }, { t: '10 × 5 × 2 = 100', i: 2, n: 'ده در پنج در دو', x: 600, y: 340, c: PNK, z: 16 },
      { t: '10 × 10 × 10 = 1000', i: 3, n: 'ده در ده در ده', x: 380, y: 300, c: BLUE, z: 16 }, { t: '50 × 50 × 40 = 100000', i: 4, n: 'پنجاه در پنجاه در چهل', x: 160, y: 200, c: ORA, z: 16 },
      { t: 'صابون', i: 2, n: 'قالب صابون', x: 600, y: 380, c: PNK, r: 1, z: 15 }, { t: 'پاکت شیر', i: 3, n: 'پاکت شیر', x: 380, y: 340, c: BLUE, r: 1, z: 15 }, { t: 'کارتن', i: 4, n: 'کارتن بزرگ', x: 160, y: 240, c: ORA, r: 1, z: 15 }]);
    var thk = think(sv, L), bs = K.burst(L, 16);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x), o2 = 1 - p(2, 0, .5); kit.begin();
      /* قوطی کبریت با خط‌کش: طول ۵، عرض ۴، ارتفاع ۲ */
      mb.set(p(1, 0, .6) * o2, pM, 0, 0, 0, 5, 4, 2, 0, o2);
      var aR = p(1, 'صفرش را', 3);
      sg[0].set(kit, cl(aR * 3), pM(0, 0, 0), pM(5, 0, 0), o2, 5); sg[1].set(kit, cl(aR * 3 - 1), pM(5, 0, 0), pM(5, 4, 0), o2, 4); sg[2].set(kit, cl(aR * 3 - 2), pM(0, 0, 0), pM(0, 0, 2), o2, 2);
      kit.end();
      md[0].set(cl(aR * 3 - .85) * o2, pM(0, 0, 0), pM(5, 0, 0), 20, o2); md[1].set(cl(aR * 3 - 1.85) * o2, pM(5, 0, 0), pM(5, 4, 0), 20, o2); md[2].set(cl(aR * 3 - 2.85) * o2, pM(0, 0, 0), pM(0, 0, 2), -20, o2);
      soap.set(p(2, 'ده در پنج در دو', .7), pS, 0, 0, 0, 10, 5, 2, 0); milk.set(p(3, 'ده در ده در ده', .7), pK, 0, 0, 0, 10, 10, 10, 0); crt.set(p(4, 'پنجاه در پنجاه در چهل', .7), pX, 0, 0, 0, 50, 50, 40, 0);
      var q = pK(5, 0, 5); put(mlab, q[0], q[1], p(3, 'پاکت شیر', .5));
      CA.draw(p); thk(x, shw, 640, 120);
      bAt(bs, 160, 200, t, x, 4, W(4, 'پنجاه در پنجاه در چهل'));
    };
  };

  /* ───────── تمرین ۶: حجم ۴۸، سه جعبهٔ مختلف ───────── */
  A.fortyeight = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['حجم = ۴۸', 0, W(0, 'چهل و هشت')], ['سه جواب', 0, W(0, 'سه جواب')]], gap: 300, cs: 21 }), L = Q.layer;
    var s = 24, pr = prj([170, 440], s), cg = g(L), E = [], k;
    function arr(l, d, h) { var o = []; for (var z = 0; z < h; z++) for (var y = 0; y < d; y++) for (var x0 = 0; x0 < l; x0++) o.push([x0, y, z]); return o; }
    var A1 = arr(6, 4, 2), A2 = arr(4, 4, 3), A3 = arr(12, 2, 2);
    for (k = 0; k < 48; k++) E.push(cubeE(cg, s, PAL.y));
    var cur = A1.map(function (q) { return q.slice(); });
    var CA = CS(sv, L, [{ t: 'سه عدد که ضربشان ۴۸', i: 1, n: 'ضربشان چهل و هشت', x: 520, y: 130, c: INK, r: 1, o: 2 }, { t: '6 × 4 × 2 = 48', i: 2, n: 'امتحان', x: 580, y: 130, c: ORA },
      { t: '4 × 4 × 3 = 48', i: 3, n: 'شانزده در سه', x: 580, y: 175, c: BLUE }, { t: '12 × 2 × 2 = 48', i: 4, n: 'دوازده در دو در دو', x: 580, y: 220, c: GRN }, { t: '8 × 3 × 2 = 48', i: 4, n: 'هشت در سه در دو', x: 580, y: 265, c: PUR },
      { t: 'شکل فرق، حجم ۴۸', i: 5, n: 'حجم همه یکی', x: 520, y: 470, c: GRN, r: 1, bg: '#ebfbee' }]);
    var thk = think(sv, L), bs = K.burst(L, 16);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x), a0 = p(2, 0, 1.6), u2 = p(3, 0, 2), u3 = p(4, 0, 2);
      /* همان ۴۸ مکعب از یک جعبه به جعبهٔ بعدی پرواز می‌کنند */
      for (k = 0; k < 48; k++) {
        var v2 = eio(cl(u2 * 1.5 - k / 96)), v3 = eio(cl(u3 * 1.5 - k / 96)), c = [0, 1, 2].map(function (j) { return A1[k][j] + (A2[k][j] - A1[k][j]) * v2 + (A3[k][j] - A2[k][j]) * v3; });
        var hop = Math.sin(Math.PI * v2) * .8 + Math.sin(Math.PI * v3) * .8; cur[k] = c;
        var q = pr(c[0], c[1], c[2] + hop), aa = cl(a0 * 3 - k / 24); op(E[k].g, cl(aa * 2.5)); at(E[k].g, q[0], q[1] - 30 * (1 - eo(aa)));
      }
      reorder(cg, E.map(function (e) { return e.g; }), function (k) { var c = cur[k]; return -Math.round(c[1] * 4) * 1e4 + Math.round(c[2] * 4) * 100 + c[0]; });
      CA.draw(p); thk(x, shw, 640, 120);
      bAt(bs, 520, 470, t, x, 5, W(5, 'حجم همه یکی'));
    };
  };

  /* ───────── جمع‌بندی ───────── */
  A.summary = function (sv, cx) {
    var W = Wm(cx), bd = K.board(sv);
    function rowC(col, bg) { return K.card(sv, sv, 660, 96, { fill: bg, stroke: col }); }
    var r1 = rowC(ORA, '#fff4e6'), r2 = rowC(PNK, '#fff0f6'), r3 = rowC(GRN, '#ebfbee'), r4 = rowC(PUR, '#f3f0ff');
    T(r1, 70, -18, 'حجم: اندازهٔ جایی که جسم می‌گیرد', { size: 20, w: 900, fill: ORA }); T(r1, 70, 18, 'جابه‌جا کنی یا ببری، حجم عوض نمی‌شود', { size: 17, w: 900, fill: INK });
    T(r2, 70, -18, 'واحد: ۱ سانتی‌متر مکعب', { size: 20, w: 900, fill: PNK }); T(r2, 70, 18, 'مکعبی که هر لبه‌اش ۱ سانتی‌متر است', { size: 17, w: 900, fill: INK });
    T(r3, 70, -18, 'حجم = طول × عرض × ارتفاع', { size: 20, w: 900, fill: GRN }); T(r3, 70, 18, 'یک طبقه × تعداد طبقه‌ها', { size: 17, w: 900, fill: INK });
    T(r4, 70, -18, 'ببر و جمع کن ، کامل کن و کم کن', { size: 20, w: 900, fill: PUR }); T(r4, 70, 18, 'برای شکل‌های پله‌ای و سوراخ‌دار', { size: 17, w: 900, fill: INK });
    var i1 = stk(r1, [-290, 30], 13, [[0, 0, 0], [1, 0, 0], [2, 0, 0], [.5, 0, 1], [1.5, 0, 1], [1, 0, 2]], PAL.o), i2 = stk(r2, [-275, 22], 36, [[0, 0, 0]], PAL.y);
    var p3 = prj([-292, 30], 11), i3 = boxE(r3, PAL.lg, 1.5), p4 = prj([-300, 30], 11), i4a = boxE(r4, PAL.y, 1.5), i4b = boxE(r4, PAL.o, 1.5);
    var bye = K.card(sv, sv, 520, 110, { fill: '#fff9db', stroke: '#fab005' });
    T(bye, 0, -18, 'خسته نباشی!', { size: 30, w: 900, raw: true }); T(bye, 0, 26, 'آموزگارت، مهدی شریفیان', { size: 22, fill: C.green, w: 900, raw: true });
    var bs = K.burst(sv, 22), hd = g(sv); K.rr(hd, -150, -40, 300, 80, 40, C.teal); T(hd, 0, 2, 'حجم', { size: 34, fill: '#fff', w: 900 });
    return function (t, P, x) {
      var p = PPf(P, W); bd.set(x.clk); pop(hd, 380, 260, P(0, .05, .7) * (1 - p(1, 0, .5)));
      var oB = 1 - p(5, 0, .6);
      pop(r1, 380, 105, p(1, 0, .6) * oB); pop(r2, 380, 210, p(2, 0, .6) * oB); pop(r3, 380, 315, p(3, 0, .6) * oB); pop(r4, 380, 420, p(4, 0, .6) * oB);
      var w = (1 - Math.cos(Math.max(0, x.clk) * 1.2)) / 2; for (var k = 0; k < 6; k++) i1.set(k, 1, { drop: 0, dz: k === 5 ? .3 * w : 0 }); i2.set(0, 1, { drop: 0 });
      var hh = 1 + Math.floor(((x.clk * .8) % 3)); i3.set(1, p3, 0, 0, 0, 4, 2, hh, 1);
      var sp = .5 * w; i4a.set(1, p4, -sp, 0, 0, 3, 2, 1, 0); i4b.set(1, p4, 3, 0, 0, 2, 2, 3, 0);
      pop(bye, 380, 280, p(5, 0, .7));
      bs.set(380, 280, x.cues[5] == null ? 0 : cl((t - x.cues[5] - .2) / 1.6));
    };
  };

  /* ═════════ روند حل: نقشهٔ قدم‌ها ═════════ */
  var EX = {
    guess: { st: [['حدس', 1, 'حدس زدن'], ['زرد', 3, 'شکل زرد'], ['سبز روشن', 4, 'سبز روشن'], ['سبز', 5, 'طبقه به طبقه'], ['بنفش', 6, 'شکل بنفش'], ['مقایسه', 7, 'هر دو دوازده']] },
    tower: { st: [['شمردن', 1, 'ردیف به ردیف'], ['چیدن تازه', 2, 'جور دیگری'], ['شکل و حجم', 3, 'ولی حجم'], ['نتیجه', 4, 'ولی حجم عوض']] },
    melon: { st: [['بریدن', 1, 'با چاقو'], ['کنار هم', 2, 'دوباره کنار هم'], ['نتیجه', 3, 'فرق نکرده']] },
    rubik: { st: [['۲۷ مکعب', 1, 'نه و نه و نه'], ['چرخاندن', 2, 'چرخانده'], ['نتیجه', 3, 'فرق نمی']] },
    units: { st: [['مکعب مستطیل', 1, 'مکعب مستطیل چیست'], ['واحد کوچک', 2, 'هشت و هشت'], ['واحد بزرگ', 3, 'دو مکعب بزرگ'], ['چرا؟', 4, 'هشت مکعب کوچک'], ['سانتی‌متر مکعب', 5, 'سانتی‌متر مکعب می']] },
    table: { st: [['ستون‌ها', 1, 'سه ستون'], ['طول', 2, 'ردیف اول'], ['مساحت', 3, 'ردیف سوم'], ['حجم', 4, 'ردیف چهارم']] },
    three: { st: [['جعبه', 1, 'ردیف جلو پنج'], ['معین', 2, 'از یک شمرد'], ['مهدی', 3, 'یک طبقه را شمرد'], ['ایلیا', 4, 'سه ردیف پنج'], ['سریع‌ترین', 5, 'راه ایلیا']] },
    formula: { st: [['سه اندازه', 1, 'طول، درازی'], ['۵ ، ۳ ، ۴', 2, 'طول پنج'], ['یک طبقه', 3, 'یک طبقه'], ['دستور', 4, 'طول ضرب در عرض ضرب']] },
    kk1: { st: [['صورتی', 1, 'ده ضرب در پنج'], ['آبی', 2, 'چهار ضرب در چهار'], ['سبز', 3, 'شش ضرب در پنج'], ['برابر', 4, 'حجمشان برابر']] },
    net: { st: [['گسترده', 1, 'شش مستطیل'], ['کشیدن', 2, 'مستطیل بزرگ وسط'], ['تا کردن', 3, 'تا می'], ['حجم', 4, 'دویست ضرب']] },
    pourya: { st: [['اندازه‌ها', 1, 'طول کل شکل هفت'], ['پایینی', 2, 'یک ضرب در هفت'], ['بالایی', 3, 'یعنی هجده'], ['جمع', 4, 'چهارده به']] },
    kourosh: { st: [['راست', 1, 'بیست و چهار'], ['چپ', 2, 'ضرب در یک'], ['جمع', 3, 'بیست و چهار به']] },
    taha: { st: [['کامل کردن', 1, 'پنجاه و شش'], ['تکهٔ اضافه', 2, 'چهار ضرب در سه'], ['کم کردن', 3, 'منهای بیست و چهار'], ['طبقه‌ها', 4, 'راه دیگر']] },
    lshape: { st: [['اندازه‌ها', 1, 'طول کل ده'], ['تکهٔ بلند', 2, 'روی هم دویست'], ['تکهٔ کوتاه', 3, 'صد و هشتاد'], ['جمع', 4, 'سیصد و نود و شش']] },
    frame: { st: [['کامل', 1, 'چهل ضرب در دو'], ['سوراخ', 2, 'بیست و چهار'], ['کم کردن', 3, 'پنجاه و شش']] },
    book: { st: [['الف', 1, 'حجم کتاب پانصد'], ['ب', 2, 'هزار و پانصد'], ['پ', 3, 'پنج هزار']] },
    powder: { st: [['حدس', 1, 'با نگاه کردن'], ['جعبهٔ بلند', 2, 'دو صفر جلویش'], ['مکعب', 3, 'صد ضرب در ده'], ['مقایسه', 4, 'هر دو هزار'], ['انتخاب', 5, 'با یک دست']] },
    tissue: { st: [['الف', 1, 'هزار و صد سانتی'], ['یک طبقه', 2, 'چهار جعبه'], ['طبقه‌ها', 3, 'شانزده جعبه'], ['امتحان', 4, 'هفده هزار و ششصد']] },
    stairs: { st: [['اندازه‌ها', 1, 'سه پله'], ['سه ستون', 2, 'ستون راست'], ['جمع', 3, 'چهل و هشت']] },
    ushape: { st: [['اندازه‌ها', 1, 'طول کل نه'], ['کامل', 2, 'دویست و هفتاد'], ['شکاف', 3, 'شانزده در پنج'], ['کم کردن', 4, 'صد و نود']] },
    around: { st: [['الف', 1, 'چهل سانتی'], ['۱۰۰', 2, 'ده در پنج در دو'], ['۱۰۰۰', 3, 'ده در ده در ده'], ['۱۰۰۰۰۰', 4, 'پنجاه در پنجاه در چهل']] },
    fortyeight: { st: [['برعکس', 1, 'برعکس'], ['جواب اول', 2, 'امتحان'], ['جواب دوم', 3, 'شانزده در سه'], ['جواب سوم', 4, 'دوازده در دو در دو'], ['نتیجه', 5, 'حجم همه یکی']] }
  };
  TB.solve(A, EX);
  return A;
});
