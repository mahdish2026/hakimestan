/*!
 * math-film/lozi/anim.js — پویانمایی صحنه‌های فیلم «مساحت لوزی و ذوزنقه» (صفحه‌های ۱۵۸ تا ۱۶۴ ریاضی پنجم)
 * ابزارها: ../anim-kit.js → tools()
 * قاعده: هیچ چیز یکهو نه. قطرها با خط‌کشِ سانتی‌متری و مداد کشیده می‌شوند (۳۰ پیکسل = ۱ سانتی‌متر، پس خط‌کش درست می‌خواند)؛
 * گوشهٔ قائمه با گونیا امتحان می‌شود؛ لوزی با قیچی از روی قطرها بریده می‌شود و تکه‌ها واقعاً جابه‌جا می‌شوند؛
 * ذوزنقهٔ دوم نیم‌دور می‌چرخد تا متوازی‌الاضلاع بسازد؛ هر حساب، یک قدم و یک برچسب هم‌زمان با گفتار.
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
  function eqc(sv, p, s, col, sz) { return ch(sv, p, s, { size: sz || 19, bg: '#fff', fill: col || INK, stroke: col || '#ced4da' }); }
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
    var c = g(L), l = S(c, 'path', { fill: 'none', stroke: col || INK, 'stroke-width': 2.2, 'stroke-linecap': 'round' }), t = eqc(sv, L, s, col || INK, 17); op(c, 0);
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

  /* ───────── شروع ───────── */
  A.intro = function (sv, cx) {
    var W = Wm(cx), bd = K.board(sv);
    var rib = g(sv); K.rr(rib, -250, -42, 500, 84, 42, C.teal); T(rib, 0, 2, 'مساحت لوزی و ذوزنقه', { size: 36, fill: '#fff', w: 900 });
    var chp = g(sv); K.rr(chp, -265, -22, 530, 44, 22, GOLD); T(chp, 0, 1, 'ریاضی پنجم · فصل ۶ · صفحه‌های ۱۵۸ تا ۱۶۴', { size: 20, fill: '#5c3d00', w: 900 });
    var R0 = rhom([250, 340], 95, 58), Z0 = [[465, 290], [575, 290], [640, 395], [400, 395]], pr = poly(sv, PUR, LPUR, 4), pz = poly(sv, ORA, LORA, 4);
    function card(w, h, fill, stroke, title, ty) { var c = K.card(sv, sv, w, h, { fill: fill, stroke: stroke }); T(c, 0, ty, title, { size: 18, w: 900, fill: stroke }); return c; }
    var k1 = card(150, 130, '#e7f5ff', BLUE, 'مستطیل', -46), k2 = card(150, 130, '#ebfbee', GRN, 'مثلث', -46), k3 = card(150, 130, '#fff4e6', ORA, 'متوازی‌الاضلاع', -46);
    S(k1, 'rect', { x: -45, y: -22, width: 90, height: 56, fill: '#a5d8ff', stroke: BLUE, 'stroke-width': 3 });
    S(k2, 'path', { d: 'M-50 34 L50 34 L-10 -24 Z', fill: '#b2f2bb', stroke: GRN, 'stroke-width': 3, 'stroke-linejoin': 'round' });
    S(k3, 'path', { d: 'M-25 -22 L55 -22 L25 34 L-55 34 Z', fill: '#ffd8a8', stroke: ORA, 'stroke-width': 3, 'stroke-linejoin': 'round' });
    var n1 = card(250, 190, '#f3f0ff', PUR, 'لوزی', -72), n2 = card(250, 190, '#fff4e6', ORA, 'ذوزنقه', -72);
    var RR = rhom([0, 12], 80, 46), rbox = S(n1, 'rect', { x: -80, y: -34, width: 160, height: 92, fill: 'none', stroke: INK, 'stroke-width': 2.5, 'stroke-dasharray': '7 5' });
    var cor = [[RR[0], [80, -34], RR[1]], [RR[1], [80, 58], RR[2]], [RR[2], [-80, 58], RR[3]], [RR[3], [-80, -34], RR[0]]].map(function (q) { return S(n1, 'path', { d: pathL(q, true), fill: LGRY, stroke: '#fff', 'stroke-width': 2 }); });
    S(n1, 'path', { d: pathL(RR, true), fill: LPUR, stroke: PUR, 'stroke-width': 3.5, 'stroke-linejoin': 'round' });
    var Zt = [[-60, -14], [-10, -14], [10, 40], [-90, 40]], Mz = mid(Zt[1], Zt[2]);
    S(n2, 'path', { d: pathL(Zt, true), fill: LYEL, stroke: '#e8a200', 'stroke-width': 3.5, 'stroke-linejoin': 'round' });
    var zc = piece(n2, Zt, LORA, ORA, 3.5);
    var road = ln(sv, '#ced4da', 9), cK = pc(sv, sv, 'کار در کلاس', BLUE, '#fff', 17), cT = pc(sv, sv, 'شش تمرین', GRN, '#fff', 17);
    var tb = [1, 2, 3, 4, 5, 6].map(function (k) { return eqc(sv, sv, String(k), GRN, 14); }), sc = scis(sv);
    var note = K.card(sv, sv, 360, 116, { fill: '#fff', stroke: C.teal });
    T(note, 0, -22, 'اول خودت فکر کن', { size: 26, w: 900, raw: true }); T(note, 0, 24, 'جوابت را بنویس، بعد «ادامه»', { size: 22, fill: C.green, w: 900, raw: true });
    var bs = K.burst(sv, 18);
    return function (t, P, x) {
      var p = PPf(P, W); bd.set(x.clk);
      var o0 = 1 - p(1, 0, .6);
      pop(rib, 380, 150, P(0, .03, .8) * o0); pop(chp, 380, 222, P(0, .2, .7) * o0);
      pr.set(p(0, 'لوزی', 1.4) * o0 > 0 ? p(0, 'لوزی', 1.4) : 0, R0, null, o0); pz.set(p(0, 'ذوزنقه', 1.4) * o0 > 0 ? p(0, 'ذوزنقه', 1.4) : 0, Z0, null, o0);
      var o1 = 1 - p(2, 0, .6);
      pop(k1, 590, 140, p(1, 'مستطیل', .6) * o1); pop(k2, 380, 140, p(1, 'مثلث', .6) * o1); pop(k3, 170, 140, p(1, 'متوازی', .6) * o1);
      var aN = p(1, 'بریدن', .7) * o1; pop(n1, 530, 360, aN); pop(n2, 230, 360, p(1, 'جابه‌جا', .7) * o1);
      /* لوزی: سه بار گوشه‌ها چشمک می‌زنند (لوزی نصف مستطیل) */
      var ph = (x.clk % 4) / 4; cor.forEach(function (e, k) { op(e, aN > 0 ? .35 + .65 * glow(cl(ph * 2 - k * .15)) : 0); }); op(rbox, aN);
      cutAlong(sc, [[610, 316], [450, 408]], cl((p(1, 'بریدن', 2.2) - .2) / .8) * o1, x.clk);
      /* ذوزنقه: نسخهٔ نارنجی آرام نیم‌دور می‌چرخد و برمی‌گردد */
      var aZ = p(1, 'جابه‌جا', .7) * o1, u = (1 - Math.cos(Math.max(0, x.clk - 1) * 1.1)) / 2;
      pcAt(zc, Mz, Mz, 180 * eio(u), aZ);
      var o3 = 1 - p(3, 0, .6), aR = p(2, 0, .8) * o3;
      lnSet(road, aR, 660, 250, 100, 250);
      chipAt(cK, 560, 200, p(2, 'کار در کلاس', .6) * o3); chipAt(cT, 270, 200, p(2, 'شش تمرین', .6) * o3);
      tb.forEach(function (e, k) { chipAt(e, 370 - k * 40, 300, p(2, 'شش تمرین', .5, .02 + k * .015) * o3); });
      pop(note, 380, 280, p(3, 'هر جا فیلم', .7));
      bAt(bs, 380, 280, t, x, 3, W(3, 'ادامه'));
    };
  };

  /* ───────── ص۱۵۸ فعالیت ۱: لوزی در شیرینی، ذوزنقه در چراغ و سقف ───────── */
  A.shapes = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['کدام شکل هندسی؟', 0, W(0, 'کدام شکل')]] }), L = Q.layer, kit = rk(L, 30, 8);
    var R1 = rhom([600, 205], 52, 84), pr = poly(L, '#b7791f', '#f6c56b', 4);
    var tk = [0, 1, 2, 3].map(function () { return tks(L, RED); }), dA = rseg(L, BLUE, 3, '8 5'), dB = rseg(L, PNK, 3, '8 5');
    var lamp = g(L); S(lamp, 'path', { d: 'M372 237 Q352 262 360 300 Q368 322 390 324 Q412 322 420 300 Q428 262 408 237 Z', fill: '#c0562b', stroke: '#8a3a17', 'stroke-width': 2.5 }); K.rr(lamp, 362, 322, 56, 9, 3, '#8a3a17'); op(lamp, 0);
    var Z1 = [[355, 145], [425, 145], [460, 237], [320, 237]], pz = poly(L, '#c08a2a', '#ffe8a3', 4);
    var house = g(L); S(house, 'rect', { x: 120, y: 236, width: 120, height: 88, fill: '#a5d8ff', stroke: '#1971c2', 'stroke-width': 2.5 }); S(house, 'rect', { x: 166, y: 274, width: 28, height: 50, fill: '#c92a2a' }); S(house, 'rect', { x: 132, y: 256, width: 24, height: 22, fill: '#fff', stroke: '#1971c2', 'stroke-width': 2 }); S(house, 'rect', { x: 204, y: 256, width: 24, height: 22, fill: '#fff', stroke: '#1971c2', 'stroke-width': 2 }); op(house, 0);
    var Z2 = [[145, 180], [215, 180], [252, 236], [108, 236]], ph = poly(L, '#a61e4d', '#ff8787', 4);
    var pa = [parr(L, BLUE), parr(L, BLUE), parr(L, BLUE), parr(L, BLUE)], hs = halo(L, RED, 8), hT = halo(L, GOLD, 10);
    var cL = pc(sv, L, 'لوزی: ۴ ضلع برابر', '#b7791f', '#fff9db', 16), cZ = pc(sv, L, 'ذوزنقه', '#c08a2a', '#fff9db', 17), cH = pc(sv, L, 'ذوزنقه', '#a61e4d', '#fff0f6', 17);
    var Zb = [[305, 175], [455, 175], [565, 375], [195, 375]], pb = poly(L, ORA, LYEL, 4), pb2 = [parr(L, BLUE), parr(L, BLUE)];
    var gn = gonE(L, 200), hl = sgm(L, PNK, 3.5, '8 6'), rt = rtm(L, PNK), pen2 = pencilE(L);
    var bK = pc(sv, L, 'قاعدهٔ کوچک', BLUE, '#e7f5ff', 17), bB = pc(sv, L, 'قاعدهٔ بزرگ', BLUE, '#e7f5ff', 17), bH = pc(sv, L, 'ارتفاع', PNK, '#fff0f6', 17);
    var thk = think(sv, L);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x); kit.begin();
      var o = 1 - p(5, 0, .6);
      pr.set(p(1, 0, 1) * o > 0 ? p(1, 0, 1) : 0, R1, null, o);
      tk.forEach(function (e, k) { e.set(p(1, 'هر چهار ضلعش', .5, k * .03) * o, R1[k], R1[(k + 1) % 4], 1); });
      chipAt(cL, 600, 322, p(1, 'لوزی است', .6) * o);
      dA.set(kit, p(2, 'دو گوشهٔ روبه‌روی', 2.2), R1[0], R1[2], o); dB.set(kit, p(2, 'قطر دیگر', 2.2), R1[3], R1[1], o);
      var aL = p(3, 0, .8) * o; op(lamp, aL); pz.set(aL > 0 ? p(3, 0, .8) : 0, Z1, null, o);
      pa[0].set(p(3, 'موازی‌اند', .6) * o, Z1[0], Z1[1], 1); pa[1].set(p(3, 'موازی‌اند', .6, .02) * o, Z1[3], Z1[2], 1);
      haloSet(hT, 'M' + f2(Z1[0]) + ' L' + f2(Z1[1]), glow(p(3, 'کوتاه‌تر', 1.6)) * o);
      haloSet(hs, 'M' + f2(Z1[0]) + ' L' + f2(Z1[3]) + ' M' + f2(Z1[1]) + ' L' + f2(Z1[2]), glow(p(3, 'کج‌اند', 1.6)) * o);
      chipAt(cZ, 390, 352, p(3, 'ذوزنقه است', .6) * o);
      var aH = p(4, 0, .8) * o; op(house, aH); ph.set(aH > 0 ? p(4, 0, .8) : 0, Z2, null, o);
      pa[2].set(p(4, 'لبهٔ بالا', .6) * o, Z2[0], Z2[1], 2); pa[3].set(p(4, 'لبهٔ بالا', .6, .02) * o, Z2[3], Z2[2], 2);
      chipAt(cH, 180, 352, p(4, 'طولشان', .6) * o);
      /* ذوزنقهٔ بزرگ: قاعده‌ها و ارتفاع با گونیا */
      var aB = p(5, 0, 1); pb.set(aB, Zb);
      pb2[0].set(p(5, 'دو ضلع موازی', .6), Zb[0], Zb[1], 1); pb2[1].set(p(5, 'دو ضلع موازی', .6, .02), Zb[3], Zb[2], 1);
      chipAt(bK, 380, 148, p(5, 'قاعدهٔ کوچک', .6)); chipAt(bB, 380, 402, p(5, 'قاعدهٔ بزرگ', .6));
      var aG = p(5, 'فاصلهٔ دو قاعده', 2.6), Ft = [335, 375], Hd = [335, 175];
      gonAt(gn, cl(aG * 3), Ft, [600, 375], cl((aG - .85) / .15)); var uH = cl((aG - .3) / .5);
      hl.set(uH, Ft, Hd); penAt(pen2, l2(Ft, Hd, eio(uH)), uH > 0 && uH < 1 ? 1 : 0);
      rt.set(p(5, 'ارتفاع می‌گوییم', .5), Ft, [600, 375], Hd, 16); chipAt(bH, 390, 290, p(5, 'ارتفاع می‌گوییم', .6));
      kit.end(); thk(x, shw, 640, 300);
    };
  };

  /* ───────── فعالیت ۲: جدول ویژگی‌ها (مقایسهٔ قطرها با چرخاندن، نصف شدن، گونیا) ───────── */
  A.table = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['متوازی‌الاضلاع · مربع · لوزی', 0, W(0, 'ستون‌ها')]], cs: 21 }), L = Q.layer;
    var XS = [490, 370, 250], Y0 = 128, O = XS.map(function (xx) { return [xx, Y0]; });
    var SH = [[[-35, -30], [55, -30], [35, 30], [-55, 30]], [[-42, -42], [42, -42], [42, 42], [-42, 42]], [[0, -52], [34, 0], [0, 52], [-34, 0]]].map(function (q, k) { return sh(q, XS[k], Y0); });
    var COL = [ORA, BLUE, PUR], FIL = ['#ffe8cc', '#d0ebff', '#e5dbff'];
    var tbl = g(L), RY = [240, 296, 352, 408], LAB = ['ضلع‌های روبه‌رو برابرند', 'قطرها برابرند', 'قطرها یکدیگر را نصف می‌کنند', 'قطرها بر هم عمودند'];
    K.rr(tbl, 190, 172, 555, 40, 6, '#ffc9c9'); T(tbl, 650, 192, 'ویژگی', { size: 17, w: 900 });
    ['متوازی‌الاضلاع', 'مربع', 'لوزی'].forEach(function (s, k) { T(tbl, XS[k], 192, s, { size: 15, w: 900, fill: COL[k] }); });
    RY.forEach(function (yy, r) { K.rr(tbl, 555, yy - 25, 190, 50, 6, '#e5dbff', '#fff', 2); T(tbl, 650, yy, LAB[r], { size: r === 2 ? 13 : 15, w: 800 }); XS.forEach(function (xx) { K.rr(tbl, xx - 59, yy - 25, 118, 50, 6, '#fff3bf', '#fff', 2); }); });
    var shp = SH.map(function (q, k) { return poly(L, COL[k], FIL[k], 3.5); });
    var dg = SH.map(function () { return [sgm(L, BLUE, 3), sgm(L, PNK, 3)]; }), cp = SH.map(function () { return sgm(L, ORA, 5); });
    var tk = SH.map(function () { return [tks(L, BLUE), tks(L, BLUE), tks(L, PNK), tks(L, PNK)]; }), dO = SH.map(function () { return dotE(L, RED, 5); });
    var gn = gonE(L, 44), rt = [rtm(L, GRN), rtm(L, GRN)], ag = ang(L, { col: RED, r: 20, fo: .3 });
    var YES = { t: 'بله', c: GRN, bg: '#ebfbee' }, NO = { t: 'نه', c: RED, bg: '#fff5f5' };
    var ans = [[YES, YES, YES], [NO, YES, NO], [YES, YES, YES], [NO, YES, YES]].map(function (row) { return row.map(function (q) { return pc(sv, L, q.t, q.c, q.bg, 17); }); });
    var hR = S(L, 'rect', { x: 190, y: 82, width: 120, height: 352, rx: 12, fill: 'none', stroke: GOLD, 'stroke-width': 6, opacity: 0 }), cS = pc(sv, L, 'لوزی: قطرها همدیگر را نصف می‌کنند و بر هم عمودند', PUR, '#f3f0ff', 16);
    var thk = think(sv, L);
    var N2 = [['متوازی‌الاضلاع یک قطر', 'یکی کوتاه', 'کوتاه است'], ['در مربع', 'هم‌اندازه‌اند', ': بله'], ['در لوزی هم', 'یکی بلندتر', 'بلندتر است']];
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      op(tbl, 1);
      shp.forEach(function (e, k) { e.set(1, SH[k]); });
      ans[0].forEach(function (e, k) { chipAt(e, XS[k], RY[0], p(0, 'برای هر سه', .5, k * .01)); });
      /* ردیف ۲: دو قطر، بعد قطر صورتی دور مرکز می‌چرخد و روی آبی می‌خوابد */
      SH.forEach(function (q, k) {
        var a = p(1, N2[k][0], 2.4); dg[k][0].set(cl(a * 2), q[0], q[2]); dg[k][1].set(cl(a * 2 - 1), q[1], q[3]);
        var r = p(1, N2[k][1], 1.6), oc = 1 - p(1, N2[k][2], .8, .04), h2 = Math.hypot(q[1][0] - q[3][0], q[1][1] - q[3][1]) / 2, a0 = svgA(q[3], q[1]), a1 = svgA(q[0], q[2]), an = lerp(a0, a1 + (Math.abs(a1 - a0) > 90 ? 180 : 0), eio(r)) * RAD;
        var Ok = O[k]; cp[k].set(r > 0 && oc > 0 ? 1 : 0, [Ok[0] - h2 * Math.cos(an), Ok[1] - h2 * Math.sin(an)], [Ok[0] + h2 * Math.cos(an), Ok[1] + h2 * Math.sin(an)], .75 * oc);
        chipAt(ans[1][k], XS[k], RY[1], p(1, N2[k][2], .5));
        /* ردیف ۳ */
        dotAt(dO[k], Ok, p(2, 'نقطهٔ برخورد', .5, k * .02));
        var aT = p(2, 'وسط هر دو', .6, k * .02); tk[k][0].set(aT, q[0], Ok, 1); tk[k][1].set(aT, Ok, q[2], 1); tk[k][2].set(aT, q[1], Ok, 2); tk[k][3].set(aT, Ok, q[3], 2);
        chipAt(ans[2][k], XS[k], RY[2], p(2, 'پس برای هر سه', .5, k * .01));
        chipAt(ans[3][k], XS[k], RY[3], k === 0 ? p(3, 'قائمه نیست', .5) : p(3, 'درست جا می‌افتد', .5, k * .02));
      });
      /* ردیف ۴: گونیا روی محل برخورد، شکل به شکل */
      var g0 = p(3, 'در متوازی‌الاضلاع', 1), g1 = p(3, 'در مربع و لوزی', 1), g2 = p(3, 'گوشهٔ گونیا', 1), gk = g2 > 0 ? 2 : g1 > 0 ? 1 : 0, ga = gk === 2 ? 1 : gk === 1 ? 1 : g0, gout = p(4, 0, .6);
      var PIV = [[O[0], SH[0][1]], [O[1], SH[1][1]], [O[2], SH[2][1]]];
      if (ga > 0 && gout < 1) {
        var from = gk === 0 ? [O[0][0] + 60, O[0][1] + 40] : O[gk - 1], to = O[gk], u = gk === 0 ? 1 : eio(gk === 1 ? g1 : g2), V = l2(from, to, u);
        var ang0 = gk === 0 ? svgA(O[0], SH[0][1]) : lerp(svgA(O[gk - 1], SH[gk - 1][1]), svgA(O[gk], SH[gk][1]), u);
        gn.place(gk === 0 ? g0 : 1, V, ang0, gout);
      } else gn.place(0);
      ag.set(p(3, 'قائمه نیست', .7), O[0], SH[0][1], SH[0][0]);
      rt[0].set(p(3, 'در مربع و لوزی', .5, .04), O[1], SH[1][1], SH[1][0], 10); rt[1].set(p(3, 'گوشهٔ گونیا', .5, .04), O[2], SH[2][1], SH[2][0], 10);
      op(hR, p(4, 0, .6) * (.6 + .4 * Math.sin(x.clk * 4)));
      chipAt(cS, 450, 482, p(4, 'دو قطر دارد', .6));
      thk(x, shw, 640, 300);
    };
  };
