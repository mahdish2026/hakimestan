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
      cutAlong(sc, [[612, 372], [448, 372]], cl((p(1, 'بریدن', 2.2) - .2) / .8) * o1, x.clk);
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
    var XS = [490, 370, 250], Y0 = 116, O = XS.map(function (xx) { return [xx, Y0]; });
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
    var hR = S(L, 'rect', { x: 190, y: 56, width: 120, height: 380, rx: 12, fill: 'none', stroke: GOLD, 'stroke-width': 6, opacity: 0 }), cS = pc(sv, L, 'لوزی: قطرها همدیگر را نصف می‌کنند و بر هم عمودند', PUR, '#f3f0ff', 16);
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
        var r = p(1, N2[k][1], 1.6), oc = 1 - p(1, N2[k][2], .8, .04), h2 = Math.hypot(q[1][0] - q[3][0], q[1][1] - q[3][1]) / 2, a0 = svgA(q[3], q[1]), a1 = svgA(q[0], q[2]), df = ((a1 - a0) % 180 + 270) % 180 - 90, an = (a0 + df * eio(r)) * RAD;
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

  /* ═════════ لوزی ۱۰ در ۴ (۳۰ پیکسل = ۱ سانتی‌متر): مرکز، چپ، راست، بالا، پایین ═════════ */
  var RO = [400, 262], RL = [250, 262], RR_ = [550, 262], RT = [400, 202], RB = [400, 322], RH = [RT, RR_, RB, RL];

  /* ───────── ص۱۵۹ فعالیت ۳: روش پرنیان (چهار مثلث) ───────── */
  A.parnian = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['قطرها: ۴ و ۱۰ سانتی‌متر', 0, W(0, 'قطرهای چهار')], ['چهار مثلث مساوی', 0, W(0, 'چهار مثلث مساوی')]], gap: 300, cs: 21 }), L = Q.layer, kit = rk(L, 30, 11);
    var TR = [[RO, RR_, RT], [RO, RT, RL], [RO, RL, RB], [RO, RB, RR_]], tf = TR.map(function (q, k) { return poly(L, 'none', k ? 'rgba(165,216,255,.45)' : LSKY, 0); });
    var rh = poly(L, PUR, 'none', 4), d1 = rseg(L, BLUE, 3.5, '9 6'), d2 = rseg(L, RED, 3.5, '9 6'), dm1 = dim(sv, L, '10', BLUE), dm2 = dim(sv, L, '4', RED);
    var dO = dotE(L, INK, 5), t1 = [tks(L, BLUE), tks(L, BLUE)], t2 = [tks(L, RED), tks(L, RED)], l5 = nl(L, '5', BLUE, 22), l2_ = nl(L, '2', RED, 22);
    var gn = gonE(L, 52), rt = rtm(L, INK), cp = piece(L, TR[0], LSKY, SKY, 2.5), hr = halo(L, GOLD, 7), a5 = nl(L, '5', SKY, 24);
    var n5 = TR.map(function () { return nl(L, '5', SKY, 20); });
    var CA = CS(sv, L, [{ t: '10 ÷ 2 = 5', i: 1, n: 'ده تقسیم', x: 620, y: 395, c: BLUE }, { t: '4 ÷ 2 = 2', i: 2, n: 'چهار تقسیم', x: 620, y: 440, c: RED },
      { t: 'قاعده: ۵', i: 3, n: 'قاعده‌اش پنج', x: 440, y: 395, c: SKY, r: 1 }, { t: 'ارتفاع: ۲', i: 3, n: 'ارتفاعش دو', x: 440, y: 440, c: SKY, r: 1 },
      { t: '5 × 2 = 10', i: 4, n: 'پنج ضرب', x: 255, y: 395, c: INK }, { t: '10 ÷ 2 = 5', i: 4, n: 'ده تقسیم', x: 255, y: 440, c: SKY },
      { t: 'مثلث = نصف مستطیل', i: 5, n: 'نصف آن', x: 430, y: 488, c: ORA, r: 1, bg: '#fff4e6', o: 6 },
      { t: '4 × 5 = 20', i: 6, n: 'چهار ضرب', x: 610, y: 488, c: PUR, z: 21 }, { t: '۲۰ سانتی‌متر مربع', i: 6, n: 'بیست سانتی‌متر', x: 330, y: 488, c: GRN, r: 1, bg: '#ebfbee', z: 19 }]);
    var thk = think(sv, L), bs = K.burst(L, 16);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x); kit.begin();
      rh.set(1, RH);
      d1.set(kit, p(1, 0, 2.4), RL, RR_, null, 10); dm1.set(p(1, 'ده سانتی‌متر', .9), RL, RR_, 80);
      dotAt(dO, RO, p(1, 'نصف می‌کنند', .5)); var aT = p(1, 'نصف می‌کنند', .6, .03); t1[0].set(aT, RL, RO, 1); t1[1].set(aT, RO, RR_, 1);
      segLab(l5, RO, RR_, -14, p(1, 'پنج سانتی‌متر', .6));
      d2.set(kit, p(2, 0, 2.2), RT, RB, null, 4); dm2.set(p(2, 'چهار سانتی‌متر', .9), RT, RB, -185);
      var aU = p(2, 'نصفش', .6); t2[0].set(aU, RT, RO, 2); t2[1].set(aU, RO, RB, 2); segLab(l2_, RT, RO, 16, p(2, 'دو سانتی‌متر', .6));
      /* مثلث رنگی و گوشهٔ قائمه با گونیا */
      var o5 = 1 - p(6, 0, .5);
      tf[0].set(p(3, 0, .7), TR[0], p(3, 0, .7));
      var aG = p(3, 'بر هم عمودند', 2); gonAt(gn, cl(aG * 3), RO, RR_, cl((aG - .8) / .2)); rt.set(p(3, 'گوشهٔ قائمه', .5), RO, RR_, RT, 14);
      var c0 = cen(TR[0]); put(a5, c0[0] + 6, c0[1] + 4, p(4, 'پنج سانتی‌متر مربع', .6) * o5);
      /* چرا ÷۲: نسخهٔ مثلث نیم‌دور دور وسط وتر می‌چرخد و مستطیل ۵ در ۲ می‌سازد */
      var M = mid(RR_, RT), aC = p(5, 'دو تا از این', 1.8), oC = 1 - p(6, 0, .6);
      pcAt(cp, M, M, 180 * eio(cl((aC - .2) / .8)), cl(aC * 4) * oC * .9);
      haloSet(hr, pathL([RO, RR_, [RR_[0], RT[1]], RT], true), glow(p(5, 'مستطیل پنج', 1.8)) + p(5, 'نصف آن', .5) * oC * .5);
      TR.forEach(function (q, k) { if (k) tf[k].set(p(6, 'چهار مثلث', .5, k * .03), q, p(6, 'چهار مثلث', .5, k * .03)); var c = cen(q); put(n5[k], c[0] + (k === 1 || k === 2 ? -6 : 6), c[1] + 4, p(6, 'چهار مثلث', .5, k * .03)); });
      CA.draw(p); kit.end(); thk(x, shw, 640, 300);
      bAt(bs, 610, 488, t, x, 6, W(6, 'بیست سانتی‌متر'));
    };
  };

  /* ───────── فعالیت ۳: روش پرستو (دو مثلث) و راه دیگر (مستطیل دور لوزی) ───────── */
  A.parastoo = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['هر قطر: دو مثلث مساوی', 0, W(0, 'دو مثلث مساوی')], ['روش دیگر؟', 0, W(0, 'روش دیگری')]], gap: 300, cs: 21 }), L = Q.layer, kit = rk(L, 30, 11);
    var tT = poly(L, 'none', LPNK, 0), tB = poly(L, 'none', LSKY, 0), fl = piece(L, [RL, RR_, RB], LSKY, SKY, 2.5);
    var rh = poly(L, PUR, 'none', 4), d1 = rseg(L, BLUE, 3.5), hB = halo(L, GOLD, 9), hH = sgm(L, RED, 3.5, '8 5'), rt = rtm(L, RED);
    var lT = nl(L, '10', PNK, 22), lB = nl(L, '10', SKY, 22), ok = tick(L, .7);
    var RC = [[250, 202], [550, 202], [550, 322], [250, 322]], rs = [0, 1, 2, 3].map(function () { return rseg(L, GRN, 3.5); }), dmT = dim(sv, L, '10', GRN), dmR = dim(sv, L, '4', GRN);
    var crn = [[RT, RC[1], RR_], [RR_, RC[2], RB], [RB, RC[3], RL], [RL, RC[0], RT]].map(function (q) { return poly(L, 'none', LGRY, 0); });
    var CA = CS(sv, L, [{ t: 'قاعده: ۱۰', i: 2, n: 'ده سانتی‌متر', x: 620, y: 395, c: PNK, r: 1 }, { t: 'ارتفاع: ۲', i: 2, n: 'دو سانتی‌متر', x: 440, y: 395, c: RED, r: 1 },
      { t: '10 × 2 = 20', i: 3, n: 'ده ضرب', x: 620, y: 440, c: INK }, { t: '20 ÷ 2 = 10', i: 3, n: 'بیست تقسیم', x: 440, y: 440, c: PNK },
      { t: '10 × 2 = 20', i: 4, n: 'ده ضرب در دو', x: 620, y: 485, c: PUR, z: 21 }, { t: 'همان جواب پرنیان', i: 4, n: 'همان جواب', x: 430, y: 485, c: GRN, r: 1, bg: '#ebfbee' },
      { t: '10 × 4 = 40', i: 5, n: 'مساحتش چهل', x: 215, y: 395, c: GRN }, { t: '40 ÷ 2 = 20', i: 6, n: 'چهل تقسیم', x: 215, y: 440, c: PUR, z: 21 },
      { t: 'چرا نصف؟', i: 6, n: 'چرا نصف', x: 215, y: 485, c: ORA, r: 1, bg: '#fff4e6' }]);
    var thk = think(sv, L);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x); kit.begin();
      var aF = p(1, 'دو مثلث', .6); tT.set(aF, [RL, RR_, RT], aF); tB.set(aF, [RL, RR_, RB], aF);
      rh.set(1, RH); d1.set(kit, p(1, 0, 2.2), RL, RR_, null, 10);
      /* مثلث پایینی روی قطر تا می‌شود و روی بالایی جور می‌افتد */
      var aW = p(1, 'هم‌اندازه', 2.4), u = Math.sin(Math.PI * aW), k = Math.cos(Math.PI * u); if (Math.abs(k) < .01) k = .01;
      if (aW > 0 && aW < 1) { op(fl, .85); fl.setAttribute('transform', 'translate(0 ' + RO[1] + ') scale(1 ' + k.toFixed(3) + ') translate(0 ' + (-RO[1]) + ')'); } else op(fl, 0);
      pop(ok, 400, 160, glow(cl((aW - .35) / .4)));
      haloSet(hB, 'M' + f2(RL) + ' L' + f2(RR_), glow(p(2, 'همان قطر بزرگ', 1.8)));
      hH.set(p(2, 'ارتفاعش', .8), RO, RT); rt.set(p(2, 'ارتفاعش', .5, .04), RO, RR_, RT, 13);
      put(lT, 455, 238, p(3, 'ده سانتی‌متر مربع', .6)); put(lB, 455, 290, p(4, 'دو مثلث مساوی', .6));
      /* راه دیگر: مستطیل دور لوزی با خط‌کش، ضلع به ضلع */
      var aR = p(5, 'یک مستطیل بکشیم', 5.2), RD = [10, 4, 10, 4];
      rs.forEach(function (e, j) { e.set(kit, cl(aR * 4 - j), RC[j], RC[(j + 1) % 4], null, RD[j]); });
      dmT.set(p(5, 'طولش ده', .8), RC[0], RC[1], -18); dmR.set(p(5, 'عرضش چهار', .8), RC[1], RC[2], -20);
      var aQ = p(6, 'چرا نصف', .6); crn.forEach(function (e, j) { e.set(aQ, [[RT, RC[1], RR_], [RR_, RC[2], RB], [RB, RC[3], RL], [RL, RC[0], RT]][j], aQ * (.5 + .5 * Math.sin(x.clk * 4 + j))); });
      CA.draw(p); kit.end(); thk(x, shw, 640, 300);
    };
  };

  /* ───────── ص۱۶۰ فعالیت ۴: لوزی سبز بریده می‌شود و دور لوزی زرد مستطیل می‌سازد ───────── */
  A.cut = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['دو لوزی هم‌اندازه', 0, W(0, 'دو لوزی')], ['برش از روی قطرها', 0, W(0, 'برش بزنید')], ['چه شکلی؟', 0, W(0, 'چه شکلی')]], gap: 240, cs: 21 }), L = Q.layer, kit = rk(L, 30, 9);
    var YC = [250, 225], GC = [565, 225], HX = 110, HY = 55, RY = rhom(YC, HX, HY), RG = rhom(GC, HX, HY);
    var py = poly(L, '#e8a200', LYEL, 4), pg = poly(L, GRN, LGRN, 4), dg = [rseg(L, '#1b5e20', 3, '7 5'), rseg(L, '#1b5e20', 3, '7 5')], sc = scis(L);
    var OG = GC, TRI = [[OG, RG[1], RG[0]], [OG, RG[0], RG[3]], [OG, RG[3], RG[2]], [OG, RG[2], RG[1]]], DIR = [[1, -1], [-1, -1], [-1, 1], [1, 1]];
    var pcs = TRI.map(function (q) { return piece(L, q, LGRN, GRN, 2.5); });
    var hr = halo(L, GOLD, 8), RCT = [[YC[0] - HX, YC[1] - HY], [YC[0] + HX, YC[1] - HY], [YC[0] + HX, YC[1] + HY], [YC[0] - HX, YC[1] + HY]], rts = RCT.map(function () { return rtm(L, RED); });
    var hy = halo(L, '#fab005', 9), gh = poly(L, GRN, 'rgba(140,233,154,.35)', 3, '7 5');
    var CA = CS(sv, L, [{ t: 'مرحلهٔ ۱', i: 1, n: 'مرحلهٔ یک', x: 640, y: 330, c: TEAL, r: 1 }, { t: 'مرحلهٔ ۲: بریدن', i: 2, n: 'مرحلهٔ دو', x: 640, y: 375, c: TEAL, r: 1 }, { t: 'مرحلهٔ ۳: چیدن', i: 3, n: 'مرحلهٔ سه', x: 640, y: 420, c: TEAL, r: 1 },
      { t: 'مستطیل', i: 4, n: 'یک مستطیل', x: 250, y: 330, c: RED, r: 1, bg: '#fff5f5', z: 19 },
      { t: 'مستطیل = لوزی زرد + چهار مثلث سبز', i: 5, n: 'مستطیل از لوزی', x: 330, y: 385, c: INK, r: 1 }, { t: 'چهار مثلث سبز = لوزی سبز', i: 5, n: 'همان لوزی سبز', x: 330, y: 430, c: GRN, r: 1, bg: '#ebfbee' },
      { t: 'مستطیل = دو لوزی', i: 6, n: 'دو لوزی هم‌اندازه', x: 560, y: 482, c: PUR, r: 1, bg: '#f3f0ff', z: 19 }, { t: 'لوزی = نصف مستطیل', i: 6, n: 'نصف مساحت', x: 270, y: 482, c: ORA, r: 1, bg: '#fff4e6', z: 19 }]);
    var thk = think(sv, L), bs = K.burst(L, 16);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x); kit.begin();
      py.set(p(1, 'لوزی زرد', .9), RY); var cutDone = p(2, 'چهار مثلث مساوی', .4);
      pg.set(p(1, 'لوزی سبز', .9), RG, null, 1 - cutDone);
      var aD = p(1, 'دو قطر را', 4); dg[0].set(kit, cl(aD * 2), RG[3], RG[1], 1 - cutDone, 7.3); dg[1].set(kit, cl(aD * 2 - 1), RG[0], RG[2], 1 - cutDone, 3.7);
      var aS = p(2, 'با قیچی', 3.4); cutAlong(sc, [RG[1], RG[3]], cl(aS * 2.05), x.clk); if (aS >= .5) cutAlong(sc, [RG[0], RG[2]], cl(aS * 2.05 - 1.05), x.clk);
      var ex = 14 * eio(p(2, 'چهار مثلث مساوی', .8)), DY = [YC[0] - GC[0], YC[1] - GC[1]];
      TRI.forEach(function (q, k) {
        var c0 = cen(q), a = p(3, 'یکی‌یکی', 1.5, k * .1), Mh = add(mid(q[1], q[2]), DY), Gy = add(c0, DY), end = rot180(Gy, Mh), st = [c0[0] + DIR[k][0] * ex, c0[1] + DIR[k][1] * ex];
        var u = eio(a), cc = l2(st, end, u); cc[1] -= Math.sin(Math.PI * u) * 70;
        pcAt(pcs[k], c0, cc, 180 * u, cutDone);
        if (cutDone > 0 && a <= 0) pcAt(pcs[k], c0, st, 0, cutDone);
      });
      haloSet(hr, pathL(RCT, true), glow(p(4, 'مستطیل ساخته شد', 1.8)) + p(4, 'مستطیل ساخته شد', .5, .05) * .35 * (1 - p(5, 0, .5)));
      rts.forEach(function (e, j) { e.set(p(4, 'چهار گوشهٔ قائمه', .5, j * .03), RCT[j], RCT[(j + 1) % 4], RCT[(j + 3) % 4], 14); });
      haloSet(hy, pathL(RY, true), glow(p(5, 'لوزی زرد', 1.6)));
      var aGh = p(5, 'همان لوزی سبز', .8) * (1 - p(6, 'نصف مساحت', .6)); gh.set(aGh, RG, aGh);
      CA.draw(p); kit.end(); thk(x, shw, 640, 300);
      bAt(bs, 270, 482, t, x, 6, W(6, 'نصف مساحت'));
    };
  };

  /* ───────── فعالیت ۴: طول و عرض مستطیل = قطرها ← دستور مساحت لوزی ───────── */
  A.rule = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['طول و عرض = ؟', 0, W(0, 'طول و عرض')], ['قطر بزرگ × ... ÷ ۲', 0, W(0, 'جای خالی')]], gap: 280, cs: 21 }), L = Q.layer, kit = rk(L, 30, 11);
    var C0 = [380, 225], RHm = rhom(C0, 150, 60), RC = [[230, 165], [530, 165], [530, 285], [230, 285]];
    var crn = [[RHm[0], RC[1], RHm[1]], [RHm[1], RC[2], RHm[2]], [RHm[2], RC[3], RHm[3]], [RHm[3], RC[0], RHm[0]]];
    var pr = poly(L, GRN, 'none', 3.5), pc4 = crn.map(function (q) { return poly(L, '#fff', LGRN, 2); }), ry = poly(L, '#e8a200', LYEL, 4);
    var d1 = rseg(L, BLUE, 4), d2 = rseg(L, RED, 4), c1 = sgm(L, BLUE, 6), c2 = sgm(L, RED, 6), hT = halo(L, BLUE, 12), hS = halo(L, RED, 12), hC = halo(L, GOLD, 8);
    var CA = CS(sv, L, [{ t: 'قطر بزرگ = طول', i: 1, n: 'هم‌اندازه‌اند', x: 625, y: 335, c: BLUE, r: 1, bg: '#e7f5ff' }, { t: 'قطر کوچک = عرض', i: 2, n: 'هم‌اندازهٔ عرض', x: 625, y: 380, c: RED, r: 1, bg: '#fff5f5' },
      { t: 'مساحت مستطیل = طول × عرض', i: 3, n: 'طول ضرب', x: 320, y: 335, c: GRN, r: 1, o: [3, 'به جای طول', .1] }, { t: 'مساحت مستطیل = قطر بزرگ × قطر کوچک', i: 3, n: 'به جای طول', x: 320, y: 335, c: GRN, r: 1, d: .12 },
      { t: 'مساحت لوزی = قطر بزرگ × قطر کوچک ÷ ۲', i: 4, n: 'قطر بزرگ ضرب', x: 320, y: 382, c: '#c08a2a', r: 1, bg: '#fff9db' },
      { t: 'مساحت لوزی = حاصل ضرب دو قطر ÷ ۲', i: 5, n: 'به زبان ساده‌تر', x: 380, y: 434, c: PUR, r: 1, bg: '#fff3bf', z: 21 },
      { t: '10 × 4 = 40', i: 6, n: 'ده ضرب', x: 560, y: 486, c: INK }, { t: '40 ÷ 2 = 20', i: 6, n: 'چهل تقسیم', x: 360, y: 486, c: PUR, z: 21 }]);
    var ok = tick(L, .7), thk = think(sv, L), bs = K.burst(L, 16);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x); kit.begin();
      pr.set(1, RC); pc4.forEach(function (e, k) { e.set(1, crn[k]); }); ry.set(1, RHm);
      d1.set(kit, p(1, 0, 2.2), RHm[3], RHm[1], null, 10);
      var u1 = eio(p(1, 'مقایسه می‌کنیم', 1.2)), y1 = lerp(C0[1], RC[0][1], u1); c1.set(u1 > 0 ? 1 : 0, [230, y1], [530, y1], .8 * (1 - p(2, 0, .5)));
      haloSet(hT, 'M230 165 L530 165', glow(p(1, 'هم‌اندازه‌اند', 1.6)));
      d2.set(kit, p(2, 0, 2), RHm[0], RHm[2], null, 4);
      var u2 = eio(p(2, 'هم‌اندازهٔ عرض', 1.2)), x2 = lerp(C0[0], 530, u2); c2.set(u2 > 0 ? 1 : 0, [x2, 165], [x2, 285], .8 * (1 - p(3, 0, .5)));
      haloSet(hS, 'M530 165 L530 285', glow(p(2, 'هم‌اندازهٔ عرض', 1.6, .1)));
      haloSet(hC, crn.map(function (q) { return pathL(q, true); }).join(' '), glow(p(4, 'نصف مستطیل', 1.8)));
      CA.draw(p); pop(ok, 220, 486, p(6, 'همان جوابی', .5));
      kit.end(); thk(x, shw, 640, 300);
      bAt(bs, 380, 434, t, x, 5, W(5, 'حاصل ضرب'));
    };
  };

  /* مختصات واحدی (y رو به بالا) ← پیکسل */
  function UF(o, s) { return function (u, v) { return [o[0] + u * s, o[1] - v * s]; }; }

  /* ───────── ص۱۶۱ کار در کلاس: لوزی با نیم‌قطرهای ۶ و ۳، مربع با قطر ۴ ───────── */
  A.class1 = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['لوزی: ۶ و ۳ روی نیم‌قطرها', 0, W(0, 'نصف قطرهایش')], ['مربع: قطر ۴', 0, W(0, 'قطرش چهار')]], gap: 300, cs: 21 }), L = Q.layer, kit = rk(L, 40, 6);
    var O1 = [250, 262], R1 = rhom(O1, 60, 120), pr = poly(L, GRN, '#ebfbee', 4), dv = sgm(L, GRN, 3, '7 5'), dh = sgm(L, GRN, 3, '7 5'), rt1 = rtm(L, GRN);
    var hT = halo(L, PNK, 9), hB = halo(L, PNK, 9), hR = halo(L, BLUE, 9), hL = halo(L, BLUE, 9);
    var l6 = nl(L, '6', PNK, 22), l6b = nl(L, '6', PNK, 22), l3 = nl(L, '3', BLUE, 22), l3b = nl(L, '3', BLUE, 22), dmV = dim(sv, L, '12', PNK), dmH = dim(sv, L, '6', BLUE);
    var S2 = [[544, 164], [656, 164], [656, 276], [544, 276]], ps = poly(L, GRN, '#ebfbee', 4), dq1 = sgm(L, PNK, 3, '7 5'), dq2 = rseg(L, PNK, 3, '7 5'), rq = rtm(L, INK);
    var lq1 = nl(L, '4', PNK, 22), lq2 = nl(L, '4', PNK, 22), tq = [0, 1, 2, 3].map(function () { return tks(L, RED); });
    var OQ = [600, 220], TQ = [[OQ, S2[0], S2[1]], [OQ, S2[1], S2[2]], [OQ, S2[2], S2[3]], [OQ, S2[3], S2[0]]], FQ = [LSKY, LYEL, LPNK, LGRN];
    var tqf = TQ.map(function () { return poly(L, '#fff', 'none', 2); }), n2 = TQ.map(function () { return nl(L, '2', INK, 17); });
    var CA = CS(sv, L, [{ t: 'نصف قطر بزرگ', i: 1, n: 'یعنی نصف', x: 425, y: 120, c: PNK, r: 1, bg: '#fff0f6' },
      { t: '6 × 2 = 12', i: 2, n: 'شش ضرب', x: 425, y: 168, c: PNK }, { t: '3 × 2 = 6', i: 3, n: 'سه ضرب', x: 425, y: 214, c: BLUE },
      { t: '12 × 6 = 72', i: 4, n: 'دوازده ضرب', x: 425, y: 260, c: INK }, { t: '72 ÷ 2 = 36', i: 4, n: 'هفتاد و دو تقسیم', x: 425, y: 306, c: GRN, z: 22 },
      { t: 'مربع هم لوزی است', i: 5, n: 'مربع هم یک لوزی', x: 600, y: 320, c: GRN, r: 1, bg: '#ebfbee' },
      { t: '4 × 4 = 16', i: 6, n: 'چهار ضرب', x: 600, y: 365, c: INK }, { t: '16 ÷ 2 = 8', i: 6, n: 'شانزده تقسیم', x: 600, y: 410, c: GRN, z: 22 },
      { t: '2 × 2 ÷ 2 = 2', i: 7, n: 'هر مثلث', x: 420, y: 410, c: INK }, { t: '4 × 2 = 8', i: 7, n: 'چهار مثلث، هشت', x: 420, y: 456, c: GRN }]);
    var ok = tick(L, .7), thk = think(sv, L), bs = K.burst(L, 16);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x); kit.begin();
      pr.set(1, R1); dv.set(1, R1[0], R1[2]); dh.set(1, R1[3], R1[1]); rt1.set(1, O1, R1[1], R1[0], 12);
      put(l6, 236, 202, 1); put(l3, 280, 278, 1);
      haloSet(hT, 'M' + f2(R1[0]) + ' L' + f2(O1), glow(p(1, 'فقط از گوشهٔ بالا', 1.8)) + p(1, 'یعنی نصف', .5) * .5 * (1 - p(2, 'شش ضرب', .5)));
      put(l6b, 236, 322, p(2, 'نصف می‌کنند', .6)); haloSet(hB, 'M' + f2(O1) + ' L' + f2(R1[2]), glow(p(2, 'نصف می‌کنند', 1.6)));
      dmV.set(p(2, 'دوازده', .9), R1[0], R1[2], 105);
      haloSet(hR, 'M' + f2(O1) + ' L' + f2(R1[1]), glow(p(3, 'از وسط تا گوشهٔ کناری', 1.6))); put(l3b, 220, 278, p(3, 'سه ضرب', .6)); haloSet(hL, 'M' + f2(R1[3]) + ' L' + f2(O1), glow(p(3, 'سه ضرب', 1.6)));
      dmH.set(p(3, 'شش است', .9), R1[3], R1[1], 150);
      /* مربع */
      ps.set(1, S2); dq1.set(1, S2[0], S2[2]); segLab(lq1, S2[0], S2[2], -16, 1);
      tq.forEach(function (e, k) { e.set(p(5, 'هر چهار ضلع', .5, k * .02), S2[k], S2[(k + 1) % 4], 1); });
      dq2.set(kit, p(5, 'دو قطر هم‌اندازه', 2.2), S2[1], S2[3], null, 4); segLab(lq2, S2[1], S2[3], -16, p(5, 'هر دو چهار', .6));
      rq.set(p(7, 'چهار مثلث مساوی', .5), OQ, S2[1], S2[2], 11);
      TQ.forEach(function (q, k) { var a = p(7, 'چهار مثلث مساوی', .5, .03 + k * .03); tqf[k].f.setAttribute('fill', FQ[k]); tqf[k].set(a, q, a * .9); var c = cen(q); put(n2[k], c[0], c[1] + 6, p(7, 'دو ضلع قائمهٔ', .5, k * .02)); });
      CA.draw(p); pop(ok, 520, 456, p(7, 'درست است', .5));
      kit.end(); thk(x, shw, 640, 300);
      bAt(bs, 425, 306, t, x, 4, W(4, 'سی و شش'));
    };
  };

  /* ═════════ ذوزنقهٔ پایه: بالا چپ، بالا راست، پایین راست، پایین چپ ═════════ */
  var ZY = [[150, 190], [250, 190], [300, 290], [110, 290]], ZM = mid(ZY[1], ZY[2]);

  /* ───────── فعالیت: دو ذوزنقهٔ هم‌اندازه را کنار هم می‌چینیم ───────── */
  A.trap1 = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['دو ذوزنقهٔ هم‌اندازه', 0, W(0, 'دو ذوزنقهٔ')], ['شکل‌های مختلف بسازید', 0, W(0, 'شکل‌های مختلف')]], gap: 280, cs: 21 }), L = Q.layer;
    function trap(fill, stroke) { var c = g(L); S(c, 'path', { d: pathL(ZY, true), fill: fill, stroke: stroke, 'stroke-width': 3.5, 'stroke-linejoin': 'round' }); S(c, 'line', { x1: ZY[0][0], y1: ZY[0][1], x2: ZY[1][0], y2: ZY[1][1], stroke: BLUE, 'stroke-width': 6, 'stroke-linecap': 'round' }); S(c, 'line', { x1: ZY[3][0], y1: ZY[3][1], x2: ZY[2][0], y2: ZY[2][1], stroke: GRN, 'stroke-width': 6, 'stroke-linecap': 'round' }); op(c, 0); return c; }
    var ty = trap('#fff3bf', '#e8a200'), to = trap('#ffc078', ORA);
    var bK = pc(sv, L, 'قاعدهٔ کوچک', BLUE, '#e7f5ff', 15), bB = pc(sv, L, 'قاعدهٔ بزرگ', GRN, '#ebfbee', 15);
    var x2 = cross(L, .8), x3 = cross(L, .8), ok = tick(L, .8), pa = [parr(L, PUR), parr(L, PUR), parr(L, RED), parr(L, RED)], hp = halo(L, GOLD, 8);
    var CA = CS(sv, L, [{ t: 'شکل نامرتب', i: 2, n: 'کج و نامرتب', x: 560, y: 390, c: RED, r: 1, bg: '#fff5f5', o: 3 }, { t: 'باز هم شکل آشنا نیست', i: 3, n: 'باز هم', x: 560, y: 390, c: RED, r: 1, bg: '#fff5f5', o: 4 },
      { t: 'نیم دور', i: 4, n: 'نیم دور', x: 560, y: 390, c: ORA, r: 1, bg: '#fff4e6', o: 5 }, { t: 'متوازی‌الاضلاع', i: 5, n: 'یک متوازی‌الاضلاع', x: 300, y: 390, c: PUR, r: 1, bg: '#f3f0ff', z: 21 },
      { t: 'مساحت متوازی‌الاضلاع را بلدیم', i: 5, n: 'بلدیم', x: 300, y: 440, c: GRN, r: 1, bg: '#ebfbee' }]);
    var thk = think(sv, L), bs = K.burst(L, 16);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      op(ty, 1); var a1 = p(1, 'نارنجی', .7);
      chipAt(bK, 200, 168, p(1, 'قاعدهٔ کوچک', .6) * (1 - p(2, 0, .5))); chipAt(bB, 205, 315, p(1, 'قاعدهٔ بزرگ', .6) * (1 - p(2, 0, .5)));
      /* حالت‌ها: ۱) کنار (همان‌طور)  ۲) برعکس (آینه)  ۳) نیم‌دور دور وسط ساق راست */
      var u2 = eio(p(2, 0, 1.4)), dx = lerp(380, 190, u2), fl = p(3, 'برعکس کنیم', 1.4), unf = p(4, 0, 1), rot = eio(p(4, 'نیم دور', 2.4));
      var k = Math.cos(Math.PI * cl(fl - unf)); if (Math.abs(k) < .02) k = k < 0 ? -.02 : .02;
      var tr = rot > 0 ? 'translate(' + f1(lerp(190, 0, rot)) + ' 0) rotate(' + f1(180 * rot) + ' ' + ZM[0] + ' ' + ZM[1] + ')' : 'translate(395 0) scale(' + k.toFixed(3) + ' 1) translate(-395 0) translate(' + f1(dx) + ' 0)';
      if (fl <= 0 || unf >= 1) { if (rot <= 0) tr = 'translate(' + f1(dx) + ' 0)'; }
      to.setAttribute('transform', tr); op(to, a1);
      pop(x2, 400, 150, p(2, 'کج و نامرتب', .5) * (1 - p(3, 0, .4))); pop(x3, 400, 150, p(3, 'باز هم', .5) * (1 - p(4, 0, .4)));
      var PG = [ZY[3], [400, 290], [440, 190], ZY[0]];
      var aP = p(5, 'موازی شدند', .6); pa[0].set(aP, PG[0], PG[1], 1); pa[1].set(aP, PG[3], PG[2], 1); pa[2].set(p(5, 'موازی شدند', .6, .03), PG[0], PG[3], 2); pa[3].set(p(5, 'موازی شدند', .6, .03), PG[1], PG[2], 2);
      haloSet(hp, pathL(PG, true), glow(p(5, 'یک متوازی‌الاضلاع', 1.8))); pop(ok, 500, 150, p(5, 'یک متوازی‌الاضلاع', .5));
      CA.draw(p); thk(x, shw, 640, 300);
      bAt(bs, 300, 390, t, x, 5, W(5, 'یک متوازی‌الاضلاع'));
    };
  };

  /* ───────── ص۱۶۲: ارتفاع و قاعدهٔ متوازی‌الاضلاع ← دستور مساحت ذوزنقه ───────── */
  A.trap2 = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['چه شکلی؟', 0, W(0, 'چه شکلی')], ['ارتفاع و قاعده را مقایسه کنید', 0, W(0, 'مقایسه کنید')]], gap: 300, cs: 21 }), L = Q.layer;
    var Y2 = [[160, 180], [280, 180], [340, 300], [110, 300]], M2 = mid(Y2[1], Y2[2]), O2 = Y2.map(function (q) { return rot180(q, M2); });
    var py = poly(L, '#e8a200', '#fff3bf', 3.5), po = piece(L, Y2, '#ffc078', ORA, 3.5), gn = gonE(L, 120), hl = sgm(L, PNK, 3.5, '8 6'), pen = pencilE(L), rt = rtm(L, PNK);
    var hB = halo(L, GRN, 9), hK = halo(L, ORA, 9), hH = halo(L, PNK, 9), dB = dim(sv, L, 'قاعدهٔ بزرگ + قاعدهٔ کوچک', INK);
    var lB = pc(sv, L, 'قاعدهٔ بزرگ', GRN, '#ebfbee', 15), lK = pc(sv, L, 'قاعدهٔ کوچک', ORA, '#fff4e6', 15), lH = pc(sv, L, 'ارتفاع', PNK, '#fff0f6', 15);
    var EZ = [[585, 215], [675, 215], [700, 325], [560, 325]], pe = poly(L, BLUE, '#e7f5ff', 3.5), he = sgm(L, PNK, 3, '7 5'), re = rtm(L, PNK), e6 = nl(L, '6', BLUE, 20), e4 = nl(L, '4', BLUE, 20), e5 = nl(L, '5', PNK, 20);
    var CA = CS(sv, L, [{ t: 'ذوزنقه = نصف متوازی‌الاضلاع', i: 1, n: 'نصف مساحت', x: 330, y: 400, c: PUR, r: 1, bg: '#f3f0ff', o: 4 },
      { t: 'مساحت متوازی‌الاضلاع = قاعده × ارتفاع', i: 4, n: 'قاعده ضرب', x: 330, y: 400, c: GRN, r: 1, o: [4, 'مجموع دو قاعده'] }, { t: 'مساحت متوازی‌الاضلاع = مجموع دو قاعده × ارتفاع', i: 4, n: 'مجموع دو قاعده', x: 330, y: 400, c: GRN, r: 1, d: .03 },
      { t: 'مساحت ذوزنقه = مجموع دو قاعده × ارتفاع ÷ ۲', i: 5, n: 'مساحت ذوزنقه', x: 330, y: 446, c: '#c08a2a', r: 1, bg: '#fff3bf', z: 19 },
      { t: '6 + 4 = 10', i: 6, n: 'شش به اضافهٔ', x: 650, y: 400, c: BLUE }, { t: '10 × 5 = 50', i: 6, n: 'ده ضرب', x: 650, y: 446, c: INK }, { t: '50 ÷ 2 = 25', i: 6, n: 'پنجاه تقسیم', x: 640, y: 492, c: GRN, z: 21 }]);
    var thk = think(sv, L), bs = K.burst(L, 16);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      py.set(1, Y2); var r = eio(p(1, 0, 1.8)); pcAt(po, M2, add(M2, [lerp(200, 0, r), 0]), 180 * r, 1);
      var aG = p(2, 'خط عمود', 2.6), Ft = [210, 300], Hd = [210, 180];
      gonAt(gn, cl(aG * 3), Ft, [400, 300], cl((aG - .85) / .15)); var uH = cl((aG - .3) / .5);
      hl.set(uH, Ft, Hd); penAt(pen, l2(Ft, Hd, eio(uH)), uH > 0 && uH < 1 ? 1 : 0); rt.set(p(2, 'همان ارتفاع', .5), Ft, [400, 300], Hd, 13);
      haloSet(hH, 'M210 180 L210 300', glow(p(2, 'همان ارتفاع', 1.6))); chipAt(lH, 255, 240, p(2, 'همان ارتفاع', .6));
      haloSet(hB, 'M' + f2(Y2[3]) + ' L' + f2(Y2[2]), glow(p(3, 'قاعدهٔ بزرگ', 1.6)) + p(3, 'قاعدهٔ بزرگ', .5) * .4 * (1 - p(5, 0, .5)));
      haloSet(hK, 'M' + f2(O2[1]) + ' L' + f2(O2[0]), glow(p(3, 'قاعدهٔ کوچک', 1.6)) + p(3, 'قاعدهٔ کوچک', .5) * .4 * (1 - p(5, 0, .5)));
      chipAt(lB, 225, 322, p(3, 'قاعدهٔ بزرگ', .6)); chipAt(lK, 400, 322, p(3, 'قاعدهٔ کوچک', .6));
      dB.set(p(3, 'قاعدهٔ کوچک', 1, .1), Y2[3], O2[0], 62);
      /* مثال */
      var aE = p(6, 0, 1); pe.set(aE, EZ); he.set(p(6, 'ارتفاع پنج', .6), [585, 325], [585, 215]); re.set(p(6, 'ارتفاع پنج', .5), [585, 325], [700, 325], [585, 215], 11);
      put(e6, 630, 345, p(6, 'قاعده‌های شش', .5)); put(e4, 630, 200, p(6, 'و چهار', .5)); put(e5, 572, 270, p(6, 'ارتفاع پنج', .5));
      CA.draw(p); thk(x, shw, 640, 300);
      bAt(bs, 330, 446, t, x, 5, W(5, 'مساحت ذوزنقه'));
    };
  };

  /* ───────── ص۱۶۳ کار در کلاس: چهار شکل، هر کدام تکه‌تکه ───────── */
  A.class2 = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['مساحت هر شکل؟', 0, W(0, 'مساحت هر')]] }), L = Q.layer;
    function stage(o) { var U = UF(o.o, o.s), st = { U: U, g: g(L), pts: o.pts.map(function (q) { return U(q[0], q[1]); }) }; st.pl = poly(st.g, o.col, 'none', 4); return st; }
    function labs(st, arr, col) { return arr.map(function (q) { var e = nl(st.g, q[0], col, 19); e.__p = st.U(q[1], q[2]); e.__i = q[3]; e.__n = q[4]; return e; }); }
    function drawLabs(p, ls) { ls.forEach(function (e) { put(e, e.__p[0], e.__p[1] + 6, e.__i == null ? 1 : p(e.__i, e.__n, .5)); }); }
    /* سبز */
    var G = stage({ o: [210, 380], s: 45, col: GRN, pts: [[0, 0], [6, 0], [6, 5], [1, 5], [0, 4]] }), U = G.U;
    var gl = labs(G, [['6', 3, -.5, 1, 'پایین شش'], ['5', 6.4, 2.5, 1, 'راست پنج'], ['5', 3.5, 5.4, 1, 'بالا پنج'], ['4', -.4, 2, 1, 'چپ چهار']], GRN);
    var gSq = poly(G.g, 'none', LGRN, 0), gSt = poly(G.g, 'none', LYEL, 0), gCut = sgm(G.g, PNK, 3.5, '8 6'), gGn = gonE(G.g, 230), gPen = pencilE(G.g), gPa = [parr(G.g, BLUE), parr(G.g, BLUE)], gDm = dim(sv, G.g, '1', PNK), g25 = nl(G.g, '25', GRN, 24);
    /* بنفش */
    var V = stage({ o: [210, 370], s: 45, col: PUR, pts: [[0, 4], [6, 4], [5, 0], [1, 0]] }), UV = V.U;
    var vl = labs(V, [['6', 3, 4.45, 4, 'قاعدهٔ بالا'], ['4', 3, -.5, 4, 'قاعدهٔ پایین'], ['4', 1.35, 2, 4, 'ارتفاع چهار']], PUR), vH = sgm(V.g, PNK, 3.5, '8 6'), vGn = gonE(V.g, 180), vPen = pencilE(V.g), vFill = poly(V.g, 'none', LPUR, 0);
    /* صورتی */
    var K_ = stage({ o: [200, 400], s: 40, col: PNK, pts: [[0, 0], [7, 0], [5, 2], [2, 2], [2, 7], [0, 6]] }), UK = K_.U;
    var kl = labs(K_, [['7', 3.5, -.55], ['6', -.45, 3], ['5', 2.4, 4.5], ['3', 3.5, 2.45], ['2', 1, 5.55], ['2', 4.65, 1]], PNK);
    var KP = [[[0, 0], [5, 0], [5, 2], [0, 2]], [[0, 2], [2, 2], [2, 6], [0, 6]], [[0, 6], [2, 6], [2, 7]], [[5, 0], [7, 0], [5, 2]]].map(function (q) { return q.map(function (r) { return UK(r[0], r[1]); }); });
    var kf = KP.map(function () { return poly(K_.g, 'none', 'none', 0); }), KF = [LSKY, LGRN, LYEL, LORA], kc = [[UK(0, 2), UK(2, 2)], [UK(0, 6), UK(2, 6)], [UK(5, 0), UK(5, 2)]].map(function (q) { var e = sgm(K_.g, INK, 2.5, '6 5'); e.__q = q; return e; });
    var kn = [['10', 2.5, 1], ['8', 1, 4], ['1', 1.35, 6.35], ['2', 5.6, .62]].map(function (q) { var e = nl(K_.g, q[0], INK, 18); e.__p = UK(q[1], q[2]); return e; });
    /* نارنجی */
    var N = stage({ o: [200, 380], s: 40, col: ORA, pts: [[0, 0], [7, 0], [7, 5], [0, 4]] }), UN = N.U;
    var nlb = labs(N, [['7', 3.5, -.55], ['4', -.45, 2], ['5', 7.45, 2.5]], ORA), nPa = [parr(N.g, BLUE), parr(N.g, BLUE)], nRt = [rtm(N.g, INK), rtm(N.g, INK)], nH = halo(N.g, PNK, 8), nF = poly(N.g, 'none', LORA, 0);
    var X1 = 615, CA = CS(sv, L, [
      { t: '5 × 5 = 25', i: 2, n: 'پنج ضرب', x: X1, y: 110, c: GRN, o: 4 }, { t: 'قاعده‌ها: ۴ و ۵', i: 2, n: 'دو قاعدهٔ موازی‌اش', x: X1, y: 152, c: BLUE, r: 1, o: 4 }, { t: '6 − 5 = 1', i: 2, n: 'شش منهای', x: X1, y: 194, c: PNK, o: 4 },
      { t: '4 + 5 = 9', i: 3, n: 'چهار به اضافهٔ', x: X1, y: 236, c: INK, o: 4 }, { t: '9 × 1 = 9', i: 3, n: 'نه ضرب', x: X1, y: 278, c: INK, o: 4 }, { t: '9 ÷ 2 = 4.5', i: 3, n: 'نه تقسیم', x: X1, y: 320, c: INK, o: 4 },
      { t: '25 + 4.5 = 29.5', i: 3, n: 'کل شکل', x: X1, y: 368, c: GRN, z: 21, o: 4 },
      { t: '6 + 4 = 10', i: 4, n: 'شش به اضافهٔ', x: X1, y: 150, c: INK, o: 5 }, { t: '10 × 4 = 40', i: 4, n: 'ده ضرب', x: X1, y: 196, c: INK, o: 5 }, { t: '40 ÷ 2 = 20', i: 4, n: 'تقسیم بر دو', x: X1, y: 244, c: PUR, z: 21, o: 5 },
      { t: '2 + 3 = 5', i: 5, n: 'دو به اضافهٔ سه', x: X1, y: 105, c: INK, o: 8 }, { t: '5 × 2 = 10', i: 5, n: 'ارتفاعش دو', x: X1, y: 145, c: BLUE, o: 8 },
      { t: '6 − 2 = 4', i: 6, n: 'شش منهای دو', x: X1, y: 185, c: INK, o: 8 }, { t: '2 × 4 = 8', i: 6, n: 'چهار؛ هشت', x: X1, y: 225, c: GRN, o: 8 },
      { t: '2 + 5 = 7', i: 6, n: 'دو به اضافهٔ پنج', x: X1, y: 265, c: INK, o: 8 }, { t: '7 − 6 = 1', i: 6, n: 'هفت منهای شش', x: X1, y: 305, c: INK, o: 8 }, { t: '2 × 1 ÷ 2 = 1', i: 6, n: 'مساحتش یک', x: X1, y: 345, c: '#c08a2a', o: 8 },
      { t: '7 − 5 = 2', i: 7, n: 'هفت منهای پنج', x: X1, y: 385, c: INK, o: 8 }, { t: '2 × 2 ÷ 2 = 2', i: 7, n: 'مساحتش دو', x: X1, y: 425, c: ORA, o: 8 },
      { t: '10 + 8 + 1 + 2 = 21', i: 7, n: 'همه با هم', x: 600, y: 467, c: PNK, z: 20, o: 8 },
      { t: '4 + 5 = 9', i: 8, n: 'چهار به اضافهٔ', x: X1, y: 150, c: INK }, { t: '9 × 7 = 63', i: 8, n: 'نه ضرب', x: X1, y: 196, c: INK }, { t: '63 ÷ 2 = 31.5', i: 8, n: 'سی و یک', x: X1, y: 244, c: ORA, z: 21 },
      { t: 'سبز: 29.5', i: 4, n: 0, x: 650, y: 503, c: GRN, r: 1, bg: '#ebfbee' }, { t: 'بنفش: 20', i: 5, n: 0, x: 500, y: 503, c: PUR, r: 1, bg: '#f3f0ff' },
      { t: 'صورتی: 21', i: 8, n: 0, x: 350, y: 503, c: PNK, r: 1, bg: '#fff0f6' }, { t: 'نارنجی: 31.5', i: 8, n: 'سی و یک', x: 195, y: 503, c: ORA, r: 1, bg: '#fff4e6', d: .05 }]);
    var thk = think(sv, L), bs = K.burst(L, 16);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      /* سبز */
      var oG = 1 - p(4, 0, .6); op(G.g, oG > 0 ? oG : 0);
      if (oG > 0) {
        G.pl.set(p(1, 0, 1.2), G.pts); drawLabs(p, gl);
        var aG = p(1, 'یک خط عمود', 2.6), F0 = U(1, 0), F1 = U(1, 5); gGn.place(cl(aG * 3), F0, 0, cl((aG - .85) / .15)); var uC = cl((aG - .3) / .5);
        gCut.set(uC, F0, F1); penAt(gPen, l2(F0, F1, eio(uC)), uC > 0 && uC < 1 ? 1 : 0);
        var aS = p(1, 'مربع پنج', .7); gSq.set(aS, [U(1, 0), U(6, 0), U(6, 5), U(1, 5)], aS); var aT = p(1, 'نوار باریک', .7); gSt.set(aT, [U(0, 0), U(1, 0), U(1, 5), U(0, 4)], aT);
        put(g25, U(3.5, 2.5)[0], U(3.5, 2.5)[1] + 8, p(2, 'بیست و پنج', .6));
        var aB = p(2, 'دو قاعدهٔ موازی‌اش', .6); gPa[0].set(aB, U(0, 0), U(0, 4), 1); gPa[1].set(aB, U(1, 0), U(1, 5), 1);
        gDm.set(p(2, 'شش منهای', .9), U(0, 0), U(1, 0), 44);
      }
      /* بنفش */
      var aV = p(4, 0, .6), oV = 1 - p(5, 0, .6); op(V.g, aV * oV);
      if (aV * oV > 0) {
        V.pl.set(p(4, 0, 1.2), V.pts); drawLabs(p, vl);
        var aH = p(4, 'ارتفاع چهار', 2.2), H0 = UV(1, 0), H1 = UV(1, 4); vGn.place(cl(aH * 3), H0, 0, cl((aH - .85) / .15)); var uH = cl((aH - .3) / .5);
        vH.set(uH, H0, H1); penAt(vPen, l2(H0, H1, eio(uH)), uH > 0 && uH < 1 ? 1 : 0);
        var aF = p(4, 'تقسیم بر دو', .6); vFill.set(aF, V.pts, aF);
      }
      /* صورتی */
      var aK = p(5, 0, .6), oK = 1 - p(8, 0, .6); op(K_.g, aK * oK);
      if (aK * oK > 0) {
        K_.pl.set(p(5, 0, 1.4), K_.pts); drawLabs(p, kl);
        kc.forEach(function (e, j) { e.set(p(5, 'چهار تکه', .7, j * .03), e.__q[0], e.__q[1]); });
        var KA = [p(5, 'مستطیل پایین', .6), p(6, 'ستون بالا', .6), p(6, 'مثلث کوچک', .6), p(7, 'مثلث سمت راست', .6)];
        kf.forEach(function (e, j) { e.f.setAttribute('fill', KF[j]); e.set(KA[j], KP[j], KA[j]); });
        var KN = [p(5, 'ارتفاعش دو', .5), p(6, 'چهار؛ هشت', .5), p(6, 'مساحتش یک', .5), p(7, 'مساحتش دو', .5)];
        kn.forEach(function (e, j) { put(e, e.__p[0], e.__p[1] + 6, KN[j]); });
      }
      /* نارنجی */
      var aN = p(8, 0, .6); op(N.g, aN);
      if (aN > 0) {
        N.pl.set(p(8, 0, 1.2), N.pts); drawLabs(p, nlb);
        var aR = p(8, 'بر پایین عمودند', .5); nRt[0].set(aR, UN(0, 0), UN(7, 0), UN(0, 4), 13); nRt[1].set(aR, UN(7, 0), UN(7, 5), UN(0, 0), 13);
        var aP = p(8, 'موازی‌اند', .6); nPa[0].set(aP, UN(0, 0), UN(0, 4), 1); nPa[1].set(aP, UN(7, 0), UN(7, 5), 1);
        haloSet(nH, 'M' + f2(UN(0, 0)) + ' L' + f2(UN(7, 0)), glow(p(8, 'ارتفاعش هفت', 1.8)));
        var aF2 = p(8, 'سی و یک', .6); nF.set(aF2, N.pts, aF2);
      }
      CA.draw(p); thk(x, shw, 640, 300);
      bAt(bs, 195, 503, t, x, 8, W(8, 'سی و یک'));
    };
  };
