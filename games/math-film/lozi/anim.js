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
    var dO = dotE(L, INK, 5), t1 = [tks(L, BLUE), tks(L, BLUE)], t2 = [tks(L, RED), tks(L, RED)], l5 = dim(sv, L, '5', BLUE), l2_ = nl(L, '2', RED, 22);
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
      l5.set(p(1, 'پنج سانتی‌متر', .8), RO, RR_, 44);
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
      var aS = p(2, 'با قیچی', 3.4); cutAlong(sc, [RG[1], RG[3]], cl(aS * 2), x.clk); if (aS >= .5) cutAlong(sc, [RG[0], RG[2]], cl(aS * 2 - 1), x.clk);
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
      ps.set(1, S2); dq1.set(1, S2[0], S2[2]); var oq = 1 - p(7, 'چهار مثلث مساوی', .5); segLab(lq1, S2[0], S2[2], -14, oq, .28);
      tq.forEach(function (e, k) { e.set(p(5, 'هر چهار ضلع', .5, k * .02), S2[k], S2[(k + 1) % 4], 1); });
      dq2.set(kit, p(5, 'دو قطر هم‌اندازه', 2.2), S2[1], S2[3], null, 4); segLab(lq2, S2[1], S2[3], 14, p(5, 'هر دو چهار', .6) * oq, .28);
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
      put(e6, 630, 345, p(6, 'قاعده‌های شش', .5)); put(e4, 630, 200, p(6, 'و چهار', .5)); put(e5, 601, 266, p(6, 'ارتفاع پنج', .5));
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
    var vl = labs(V, [['6', 3, 4.45, 4, 'قاعدهٔ بالا'], ['4', 3, -.5, 4, 'قاعدهٔ پایین'], ['4', 1.75, 2, 4, 'ارتفاع چهار']], PUR), vH = sgm(V.g, PNK, 3.5, '8 6'), vGn = gonE(V.g, 180), vPen = pencilE(V.g), vFill = poly(V.g, 'none', LPUR, 0);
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
      { t: '10 + 8 + 1 + 2 = 21', i: 7, n: 'همه با هم', x: 600, y: 463, c: PNK, z: 20, o: 8 },
      { t: '4 + 5 = 9', i: 8, n: 'چهار به اضافهٔ', x: X1, y: 150, c: INK }, { t: '9 × 7 = 63', i: 8, n: 'نه ضرب', x: X1, y: 196, c: INK }, { t: '63 ÷ 2 = 31.5', i: 8, n: 'سی و یک', x: X1, y: 244, c: ORA, z: 21 },
      { t: 'سبز: 29.5', i: 4, n: 0, x: 650, y: 510, c: GRN, r: 1, bg: '#ebfbee' }, { t: 'بنفش: 20', i: 5, n: 0, x: 500, y: 510, c: PUR, r: 1, bg: '#f3f0ff' },
      { t: 'صورتی: 21', i: 8, n: 0, x: 350, y: 510, c: PNK, r: 1, bg: '#fff0f6' }, { t: 'نارنجی: 31.5', i: 8, n: 'سی و یک', x: 195, y: 510, c: ORA, r: 1, bg: '#fff4e6', d: .05 }]);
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

  /* لبه‌های شمرده‌شده: {a:[P1,P2], t برچسب، i، n، d، c} ← نوار پررنگ روی لبه و عدد بیرونِ شکل */
  function edges(L, list, col, C0) {
    var E = list.map(function (q) { return { s: sgm(L, q.c || col, 8), t: q.t ? nl(L, q.t, q.c || col, 17) : null, q: q }; });
    return function (p, fd) {
      var f = fd == null ? 1 : fd;
      E.forEach(function (e) { var q = e.q, a = p(q.i, q.n, .6, q.d || 0) * f; e.s.set(a, q.a[0], q.a[1], a > 0 ? .55 * f : 0);
        if (e.t) { var m = mid(q.a[0], q.a[1]), dx = m[0] - C0[0], dy = m[1] - C0[1], Ln = Math.hypot(dx, dy) || 1; put(e.t, m[0] + dx / Ln * 15, m[1] + dy / Ln * 15 + 6, a); } });
    };
  }
  function tileD(par, pts, fill) { return S(par, 'path', { d: pathL(pts, true), fill: fill, stroke: '#1c7ed6', 'stroke-width': 2.5, 'stroke-linejoin': 'round' }); }

  /* ───────── ص۱۶۳ تمرین ۱: کاشی‌های امین، ایمان و نیما (مساحت برابر، محیط با شمردن لبه‌های بیرونی) ───────── */
  A.tiles = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['ضلع مربع: ۲', 0, W(0, 'ضلع مربع')], ['قاعدهٔ کوچک: ۲', 0, W(0, 'قاعدهٔ کوچک')], ['الف) مساحت', 0, W(0, 'الف')], ['ب) محیط', 0, W(0, 'ب:')]], gap: 175, cs: 19 }), L = Q.layer;
    var r3 = Math.sqrt(3), s = 26;
    function UFn(o) { return function (u, v) { return [o[0] + u * s, o[1] - v * s]; }; }
    var PX = [615, 390, 165], BG = ['#f4f1c1', '#ffdde3', '#e5e0f5'], NMS = ['امین', 'ایمان', 'نیما'];
    var pan = g(L); PX.forEach(function (xx, k) { K.rr(pan, xx - 106, 112, 212, 168, 14, BG[k]); T(pan, xx, 130, NMS[k], { size: 18, w: 900, fill: PNK }); });
    var UA = UFn([615, 192]), UI = UFn([390, 200]), UN = UFn([176, 236]);
    var AM = { sqL: [UA(-2, 0), UA(-1, -r3), UA(-1 - r3, -r3 - 1), UA(-2 - r3, -1)], sqR: [UA(2, 0), UA(1, -r3), UA(1 + r3, -r3 - 1), UA(2 + r3, -1)], tz: [UA(-2, 0), UA(2, 0), UA(1, -r3), UA(-1, -r3)] };
    var IM = { s1: [UI(-2, 0), UI(0, 0), UI(0, 2), UI(-2, 2)], s2: [UI(0, 0), UI(2, 0), UI(2, 2), UI(0, 2)], tz: [UI(-2, 0), UI(2, 0), UI(1, -r3), UI(-1, -r3)] };
    var NI = { s1: [UN(-4, 0), UN(-2, 0), UN(-2, 2), UN(-4, 2)], s2: [UN(-2, 0), UN(0, 0), UN(0, 2), UN(-2, 2)], tz: [UN(0, 0), UN(2 * r3, 2), UN(r3, 3), UN(0, 2)] };
    var TL3 = [[AM.sqL, AM.sqR, AM.tz], [IM.s1, IM.s2, IM.tz], [NI.s1, NI.s2, NI.tz]];
    TL3.forEach(function (row) { row.forEach(function (q, j) { tileD(L, q, j < 2 ? '#d0ebff' : '#e5dbff'); }); });
    var hl = TL3.map(function (row) { return row.map(function () { return halo(L, GOLD, 7); }); });
    var CEN = [cen(AM.tz.concat(AM.sqL, AM.sqR)), cen(IM.tz.concat(IM.s1, IM.s2)), cen(NI.tz.concat(NI.s1, NI.s2))];
    var OUT = [[AM.tz[1], AM.tz[0], AM.sqL[3], AM.sqL[2], AM.sqL[1], AM.tz[2], AM.sqR[2], AM.sqR[3]], [IM.s1[3], IM.s2[2], IM.s2[1], IM.tz[2], IM.tz[3], IM.s1[0]], [NI.s1[0], NI.s2[1], NI.tz[1], NI.tz[2], NI.tz[3], NI.s1[3]]];
    var op3 = OUT.map(function () { return poly(L, TEAL, 'none', 5); });
    var SHR = [[[AM.tz[0], AM.tz[3]], [AM.tz[1], AM.tz[2]]], [[IM.s1[1], IM.s1[2]], [IM.tz[0], IM.tz[1]]], [[NI.s1[1], NI.s1[2]], [NI.s2[1], NI.s2[2]]]];
    var shr = SHR.map(function (r) { return r.map(function () { return sgm(L, RED, 5, '6 5'); }); });
    var la = [nl(L, '2', BLUE, 17), nl(L, '2', ORA, 17), nl(L, '2', ORA, 17)], hLeg = halo(L, ORA, 8), hBase = halo(L, ORA, 8);
    var eA = edges(L, [{ a: [AM.sqL[1], AM.sqL[2]], t: '2', i: 4, n: 'سه ضلع' }, { a: [AM.sqL[2], AM.sqL[3]], t: '2', i: 4, n: 'سه ضلع', d: .03 }, { a: [AM.sqL[3], AM.sqL[0]], t: '2', i: 4, n: 'سه ضلع', d: .06 },
      { a: [AM.sqR[0], AM.sqR[3]], t: '2', i: 4, n: 'دو مربع' }, { a: [AM.sqR[3], AM.sqR[2]], t: '2', i: 4, n: 'دو مربع', d: .02 }, { a: [AM.sqR[2], AM.sqR[1]], t: '2', i: 4, n: 'دو مربع', d: .04 },
      { a: [AM.tz[0], AM.tz[1]], t: '4', i: 4, n: 'چهار و دو', c: PUR }, { a: [AM.tz[2], AM.tz[3]], t: '2', i: 4, n: 'چهار و دو', d: .03, c: PUR }], GRN, CEN[0]);
    var eI = edges(L, [{ a: [IM.s1[3], IM.s1[2]], t: '2', i: 5, n: 'بالای دو مربع' }, { a: [IM.s2[3], IM.s2[2]], t: '2', i: 5, n: 'بالای دو مربع', d: .03 },
      { a: [IM.s1[0], IM.s1[3]], t: '2', i: 5, n: 'کنارهٔ مربع‌ها' }, { a: [IM.s2[1], IM.s2[2]], t: '2', i: 5, n: 'کنارهٔ مربع‌ها', d: .03 },
      { a: [IM.tz[0], IM.tz[3]], t: '2', i: 5, n: 'ساق‌های ذوزنقه', c: PUR }, { a: [IM.tz[1], IM.tz[2]], t: '2', i: 5, n: 'ساق‌های ذوزنقه', d: .03, c: PUR }, { a: [IM.tz[2], IM.tz[3]], t: '2', i: 5, n: 'قاعدهٔ کوچک', c: PUR }], GRN, CEN[1]);
    var eN = edges(L, [{ a: [NI.s1[0], NI.s2[1]], t: '4', i: 6, n: 'یک مستطیل' }, { a: [NI.s1[0], NI.s1[3]], t: '2', i: 6, n: 'یک مستطیل', d: .02 }, { a: [NI.s1[3], NI.s2[2]], t: '4', i: 6, n: 'یک مستطیل', d: .04 },
      { a: [NI.tz[0], NI.tz[1]], t: '4', i: 6, n: 'قاعدهٔ بزرگ چهار', c: PUR }, { a: [NI.tz[3], NI.tz[2]], t: '2', i: 6, n: 'قاعدهٔ کوچک دو', c: PUR }, { a: [NI.tz[2], NI.tz[1]], t: '2', i: 6, n: 'ساق دیگر', c: PUR }], GRN, CEN[2]);
    var nRE = sgm(L, GRN, 8), xR = cross(L, .55), hP = S(L, 'rect', { x: 284, y: 112, width: 212, height: 168, rx: 14, fill: 'none', stroke: GOLD, 'stroke-width': 7, opacity: 0 });
    var CA = CS(sv, L, [{ t: 'دو مربع + یک ذوزنقه', i: 1, n: 'همان سه کاشی', x: 615, y: 300, c: INK, r: 1, o: 2, z: 15 }, { t: 'دو مربع + یک ذوزنقه', i: 1, n: 'همان سه کاشی', x: 390, y: 300, c: INK, r: 1, o: 2, z: 15, d: .02 }, { t: 'دو مربع + یک ذوزنقه', i: 1, n: 'همان سه کاشی', x: 165, y: 300, c: INK, r: 1, o: 2, z: 15, d: .04 },
      { t: 'مساحت همهٔ شکل‌ها برابر است', i: 1, n: 'مساحت همهٔ', x: 390, y: 492, c: GRN, r: 1, bg: '#ebfbee', o: 7 },
      { t: '2 + 2 = 4', i: 2, n: 'دو به اضافهٔ دو', x: 390, y: 312, c: ORA },
      { t: '3 × 2 = 6', i: 4, n: 'سه ضرب', x: 615, y: 312, c: GRN }, { t: '2 × 6 = 12', i: 4, n: 'دو مربع', x: 615, y: 354, c: GRN }, { t: '4 + 2 = 6', i: 4, n: 'چهار و دو', x: 615, y: 396, c: PUR }, { t: '12 + 6 = 18', i: 4, n: 'دوازده به اضافهٔ', x: 615, y: 442, c: INK, z: 21 },
      { t: '7 × 2 = 14', i: 5, n: 'هفت تا دو', x: 390, y: 442, c: INK, z: 21 },
      { t: '4 + 2 + 4 + 2 = 12', i: 6, n: 'محیط دوازده', x: 165, y: 312, c: GRN }, { t: '12 − 2 = 10', i: 6, n: 'زیر ساق', x: 165, y: 354, c: RED }, { t: '4 + 2 + 2 = 8', i: 6, n: 'دو: هشت', x: 165, y: 396, c: PUR }, { t: '10 + 8 = 18', i: 6, n: 'ده به اضافهٔ', x: 165, y: 442, c: INK, z: 21 },
      { t: 'چسبیدگی بیشتر، محیط کمتر', i: 7, n: 'چرا', x: 390, y: 378, c: TEAL, r: 1, bg: '#e6fcf5', z: 15 },
      { t: 'کمترین محیط: ایمان، ۱۴ سانتی‌متر', i: 7, n: 'از همه کمتر', x: 390, y: 492, c: PNK, r: 1, bg: '#fff0f6', z: 19 }]);
    var thk = think(sv, L), bs = K.burst(L, 16);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      TL3.forEach(function (row, k) { row.forEach(function (q, j) { haloSet(hl[k][j], pathL(q, true), glow(p(1, 'همان سه کاشی', 1.2, j * .05))); }); });
      put(la[0], (AM.sqL[2][0] + AM.sqL[3][0]) / 2 - 12, (AM.sqL[2][1] + AM.sqL[3][1]) / 2 + 2, p(2, 'ضلع مربع دو', .5));
      haloSet(hLeg, 'M' + f2(AM.tz[0]) + ' L' + f2(AM.tz[3]) + ' M' + f2(AM.tz[1]) + ' L' + f2(AM.tz[2]), glow(p(2, 'هر ساق هم دو', 1.6)));
      haloSet(hBase, 'M' + f2(IM.tz[0]) + ' L' + f2(IM.tz[1]), glow(p(2, 'قاعدهٔ بزرگ', 1.8)));
      put(la[1], 362, 222, p(2, 'دو به اضافهٔ دو', .5)); put(la[2], 418, 222, p(2, 'دو به اضافهٔ دو', .5, .02));
      var oS = 1 - p(4, 0, .6);
      SHR.forEach(function (r, k) { r.forEach(function (q, j) { var a = p(3, 'روی هم گذاشته‌اند', .6, j * .02) * oS + glow(p(7, 'روی ضلع‌های بیشتری', 1.8)) * (k === 1 ? 1 : .5); shr[k][j].set(a > 0 ? 1 : 0, q[0], q[1], cl(a)); }); });
      op3.forEach(function (e, k) { e.set(p(3, 'لبه‌های بیرونی', 1.4, k * .03) * (oS > 0 ? 1 : 0), OUT[k], null, oS); });
      eA(p); eI(p); eN(p, 1);
      var aRe = p(6, 'یک مستطیل', .6, .06), oRe = 1 - p(6, 'زیر ساق', .8); nRE.set(aRe, NI.s2[1], NI.s2[2], aRe > 0 ? .55 * (.3 + .7 * oRe) : 0);
      pop(xR, NI.s2[1][0] + 14, (NI.s2[1][1] + NI.s2[2][1]) / 2, p(6, 'زیر ساق', .5));
      op(hP, p(7, 0, .6) * (.6 + .4 * Math.sin(x.clk * 4)));
      CA.draw(p); thk(x, shw, 640, 330);
      bAt(bs, 390, 492, t, x, 7, W(7, 'از همه کمتر'));
    };
  };

  /* ───────── ص۱۶۴ تمرین ۲: قطر دیگر (برعکس رفتن: ×۲ بعد ÷۵) ───────── */
  A.diag = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['مساحت: ۱۵', 0, W(0, 'پانزده')], ['یک قطر: ۵', 0, W(0, 'پنج سانتی‌متر')]], gap: 220, cs: 22 }), L = Q.layer, kit = rk(L, 40, 7);
    var O = [250, 270], R = rhom(O, 100, 120), pr = poly(L, PUR, LPUR, 4), dh = sgm(L, BLUE, 3.5), dvq = sgm(L, '#adb5bd', 3, '6 6'), dv = rseg(L, RED, 3.5, '8 5');
    var l5 = nl(L, '5', BLUE, 22), lq = nl(L, '؟', RED, 26), l6 = nl(L, '6', RED, 24), cA = pc(sv, L, 'مساحت = ۱۵', PUR, '#f3f0ff', 17);
    var back = S(L, 'path', { d: 'M668 200 C712 208 712 242 668 250', fill: 'none', stroke: ORA, 'stroke-width': 4, 'stroke-linecap': 'round' }), bh = S(L, 'path', { d: 'M0 0 L13 -7 L13 7 Z', fill: ORA }), bl = nl(L, '× 2', ORA, 17);
    var HX = function (v) { return 222 + v * 16; }, ax = ln(L, INK, 2.5), hp = [0, 1, 2, 3, 4, 5].map(function () { return S(L, 'path', { fill: 'none', stroke: PNK, 'stroke-width': 3 }); }), hn = [0, 1, 2, 3, 4, 5].map(function (k) { return nl(L, String(k + 1), PNK, 15); }), hv = [0, 1, 2, 3, 4, 5, 6].map(function (k) { return nl(L, String(k * 5), INK, 13); });
    var CA = CS(sv, L, [{ t: 'مساحت = قطر اول × قطر دوم ÷ ۲', i: 1, n: 'دستور', x: 560, y: 150, c: PUR, r: 1, bg: '#f3f0ff' }, { t: '5 × ؟ ÷ 2 = 15', i: 1, n: 'نمی‌دانیم', x: 560, y: 200, c: INK },
      { t: '15 × 2 = 30', i: 2, n: 'پانزده را در دو', x: 560, y: 250, c: ORA }, { t: '5 × ؟ = 30', i: 2, n: 'پس حاصل ضرب', x: 560, y: 298, c: INK },
      { t: '30 ÷ 5 = 6', i: 3, n: 'سی تقسیم', x: 560, y: 346, c: RED, z: 22 },
      { t: '5 × 6 = 30', i: 4, n: 'پنج ضرب', x: 640, y: 405, c: INK }, { t: '30 ÷ 2 = 15', i: 4, n: 'سی تقسیم', x: 470, y: 405, c: GRN }]);
    var ok = tick(L, .7), thk = think(sv, L), bs = K.burst(L, 16);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x); kit.begin();
      pr.set(1, R); dh.set(1, R[3], R[1]); put(l5, 300, 290, 1); chipAt(cA, 250, 128, 1);
      var aQ = 1 - p(3, 'قطر دیگر شش', .5); dvq.set(aQ > 0 ? 1 : 0, R[0], R[2], aQ); put(lq, 268, 222, aQ);
      dv.set(kit, p(3, 'قطر دیگر شش', 2.4), R[0], R[2], null, 6); put(l6, 268, 222, p(3, 'قطر دیگر شش', .6, .05));
      var aB = p(2, 'خنثی', 1); if (aB > 0) { back.setAttribute('stroke-dasharray', '90'); back.setAttribute('stroke-dashoffset', f1(90 * (1 - eio(aB)))); op(back, 1); } else op(back, 0);
      at(bh, 668, 250, 1, 180); op(bh, aB >= 1 ? 1 : 0); put(bl, 728, 228, p(2, 'خنثی', .5, .03));
      var aX = p(3, 0, .6); lnSet(ax, aX, HX(0), 492, HX(30) + 10, 492);
      hv.forEach(function (e, k) { put(e, HX(k * 5), 512, aX); });
      hp.forEach(function (e, k) { var a = p(3, 0, .7, .06 + k * .07); if (a <= 0) { op(e, 0); op(hn[k], 0); return; } var x0 = HX(k * 5), x1 = HX(k * 5 + 5 * eio(a)); e.setAttribute('d', 'M' + x0 + ' 488 Q' + f1((x0 + x1) / 2) + ' ' + f1(488 - 46 * eio(a)) + ' ' + f1(x1) + ' 488'); op(e, 1); put(hn[k], HX(k * 5 + 2.5), 456, a); });
      CA.draw(p); pop(ok, 360, 405, p(4, 'درست است', .5));
      kit.end(); thk(x, shw, 640, 300);
      bAt(bs, 560, 346, t, x, 3, W(3, 'قطر دیگر شش'));
    };
  };

  /* ───────── تمرین ۳: سه جفت قطر با حاصل ضرب ۱۲ (هر لوزی از روی قطرهایش ساخته می‌شود) ───────── */
  A.three = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['مساحت: ۶', 0, W(0, 'شش سانتی‌متر')], ['سه جواب مختلف', 0, W(0, 'سه جواب')]], gap: 240, cs: 22 }), L = Q.layer, kit = rk(L, 25, 13);
    var CX = 380, YS = [185, 290, 400], PR = [[12, 1], [6, 2], [4, 3]], COL = [BLUE, GRN, PUR], FIL = [LSKY, LGRN, LPUR];
    var rows = PR.map(function (q, k) { var hx = q[0] * 12.5, hy = q[1] * 12.5, O = [CX, YS[k]], Rr = rhom(O, hx, hy);
      return { R: Rr, O: O, d1: rseg(L, COL[k], 3, '7 5'), d2: rseg(L, RED, 3, '7 5'), pl: poly(L, COL[k], FIL[k], 3.5), a: nl(L, String(q[0]), COL[k], 18), b: nl(L, String(q[1]), RED, 18), h: halo(L, GOLD, 8) }; });
    var CA = CS(sv, L, [{ t: 'حاصل ضرب دو قطر = ۱۲', i: 1, n: 'پس حاصل ضرب', x: 380, y: 100, c: ORA, r: 1, bg: '#fff4e6' }, { t: '6 × 2 = 12', i: 1, n: 'شش ضرب', x: 600, y: 100, c: INK },
      { t: '1 × 12 = 12', i: 2, n: 'یک و دوازده', x: 655, y: YS[0], c: BLUE }, { t: '2 × 6 = 12', i: 3, n: 'دو و شش', x: 655, y: YS[1], c: GRN }, { t: '3 × 4 = 12', i: 4, n: 'سه و چهار', x: 655, y: YS[2], c: PUR },
      { t: '12 ÷ 2 = 6', i: 5, n: 'تقسیم بر دو', x: 600, y: 475, c: INK }, { t: 'مساحت همه: ۶', i: 5, n: 'مساحت همه', x: 410, y: 475, c: GRN, r: 1, bg: '#ebfbee' }, { t: '1.5 × 8 = 12', i: 5, n: 'یک و نیم و هشت', x: 220, y: 475, c: ORA }]);
    var thk = think(sv, L), bs = K.burst(L, 16);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x); kit.begin();
      rows.forEach(function (r, k) {
        var i = 2 + k, a = p(i, 0, 3), q = PR[k];
        r.d1.set(kit, cl(a * 2), r.R[3], r.R[1], null, q[0]); r.d2.set(kit, cl(a * 2 - 1), r.R[0], r.R[2], null, q[1]);
        r.pl.set(p(i, 'لوزی', 1.2), r.R);
        put(r.a, r.R[3][0] - 20, r.O[1] + 6, cl(a * 2 - .6)); put(r.b, r.O[0] + 16, r.R[0][1] - 6, cl(a * 2 - 1.6));
        haloSet(r.h, pathL(r.R, true), glow(p(5, 'مساحت همه', 1.8, k * .02)) + (k === 2 ? glow(p(5, 'امتحان یکی', 1.6)) : 0));
      });
      CA.draw(p); kit.end(); thk(x, shw, 640, 300);
      bAt(bs, 410, 475, t, x, 5, W(5, 'مساحت همه'));
    };
  };

  /* ───────── تمرین ۴: دیوارهٔ استخر (ذوزنقهٔ خوابیده) و کاشی‌های لوزی ───────── */
  A.pool = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['طول ۳۰ متر', 0, W(0, 'سی متر')], ['عمق ۲ و ۵ متر', 0, W(0, 'دو و پنج')], ['کاشی: قطرها ۱۰ سانتی‌متر', 0, W(0, 'ده سانتی‌متر')]], gap: 230, cs: 19 }), L = Q.layer;
    var WT = [[200, 140], [520, 140], [520, 200], [200, 290]], pw = poly(L, '#e8a200', '#ffe066', 4), wat = S(L, 'rect', { x: 200, y: 132, width: 320, height: 8, fill: '#74c0fc', opacity: 0 });
    var l5 = pc(sv, L, '۵ متر', ORA, '#fff4e6', 16), l2 = pc(sv, L, '۲ متر', ORA, '#fff4e6', 16), dT = dim(sv, L, '۳۰ متر', PNK), pa = [parr(L, BLUE), parr(L, BLUE)], rt = [rtm(L, INK), rtm(L, INK)], hS = halo(L, BLUE, 9), hT = halo(L, PNK, 10);
    var lA = pc(sv, L, '۱۰۵ متر مربع', GRN, '#ebfbee', 18), lH = pc(sv, L, 'ارتفاعِ خوابیده', PNK, '#fff0f6', 15);
    var TO = [655, 180], TR_ = rhom(TO, 32, 32), pt = poly(L, BLUE, LSKY, 3), td = [sgm(L, INK, 2, '4 4'), sgm(L, INK, 2, '4 4')], t10 = [nl(L, '10', INK, 14), nl(L, '10', INK, 14)];
    var MQ = [585, 380, 110], mq = S(L, 'rect', { x: MQ[0], y: MQ[1], width: MQ[2], height: MQ[2], fill: '#fff', stroke: INK, 'stroke-width': 2.5, opacity: 0 }), m1 = pc(sv, L, '۱ متر', INK, '#fff', 14);
    var rowsD = []; for (var r = 0; r < 10; r++) { var d = ''; for (var c = 0; c < 10; c++) { var x0 = MQ[0] + c * 11, y0 = MQ[1] + r * 11; d += 'M' + (x0 + 5.5) + ' ' + y0 + ' L' + (x0 + 11) + ' ' + (y0 + 5.5) + ' L' + (x0 + 5.5) + ' ' + (y0 + 11) + ' L' + x0 + ' ' + (y0 + 5.5) + ' Z '; } rowsD.push(S(L, 'path', { d: d, fill: '#74c0fc', stroke: '#1971c2', 'stroke-width': .6, opacity: 0 })); }
    var CA = CS(sv, L, [{ t: '2 + 5 = 7', i: 3, n: 'دو به اضافهٔ', x: 580, y: 340, c: INK }, { t: '7 × 30 = 210', i: 3, n: 'هفت ضرب', x: 400, y: 340, c: INK }, { t: '210 ÷ 2 = 105', i: 3, n: 'دویست و ده تقسیم', x: 210, y: 340, c: GRN, z: 20 },
      { t: '10 × 10 = 100', i: 4, n: 'ده ضرب', x: 655, y: 245, c: BLUE }, { t: '100 ÷ 2 = 50', i: 4, n: 'صد تقسیم', x: 655, y: 290, c: BLUE, z: 20 },
      { t: '۱ متر = ۱۰۰ سانتی‌متر', i: 5, n: 'یک متر صد', x: 390, y: 410, c: INK, r: 1, o: 7 }, { t: '100 × 100 = 10000', i: 5, n: 'صد ضرب در صد', x: 390, y: 455, c: INK, o: 7 },
      { t: '105 × 10000 = 1050000', i: 6, n: 'صد و پنج ضرب', x: 390, y: 500, c: INK, o: 7 },
      { t: '1050000 ÷ 50 = ؟', i: 7, n: 'تعداد کاشی', x: 390, y: 410, c: INK, d: .02 }, { t: '10000 ÷ 50 = 200', i: 7, n: 'ده هزار تقسیم', x: 390, y: 455, c: BLUE }, { t: '105 × 200 = 21000', i: 7, n: 'صد و پنج ضرب', x: 390, y: 500, c: GRN, z: 20 },
      { t: '۲۱۰۰۰ کاشی', i: 7, n: 'بیست و یک هزار', x: 200, y: 500, c: PNK, r: 1, bg: '#fff0f6', z: 19 }]);
    var thk = think(sv, L), bs = K.burst(L, 16);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x);
      var aW = p(1, 0, 1.2); pw.set(aW, WT); op(wat, aW);
      chipAt(l2, 562, 170, p(1, 'دو متر', .6)); chipAt(l5, 160, 215, p(1, 'پنج متر', .6));
      var aR = p(1, 'عمودی‌اند', .5); rt[0].set(aR, WT[0], WT[1], WT[3], 14); rt[1].set(aR, WT[1], WT[2], WT[0], 14);
      var aP = p(1, 'موازی‌اند', .6); pa[0].set(aP, WT[3], WT[0], 1); pa[1].set(aP, WT[2], WT[1], 1);
      haloSet(hS, 'M200 140 L200 290 M520 140 L520 200', glow(p(1, 'قاعده‌های ذوزنقه', 1.6)));
      dT.set(p(2, 'سی متر', .9), WT[0], WT[1], -26); haloSet(hT, 'M200 140 L520 140', glow(p(2, 'ارتفاع ذوزنقه', 1.8))); chipAt(lH, 360, 168, p(2, 'خوابیده', .6), p(3, 0, .5));
      chipAt(lA, 360, 200, p(3, 'صد و پنج متر', .6));
      var aT = p(4, 0, 1); pt.set(aT, TR_); td[0].set(p(4, 0, .6, .04), TR_[3], TR_[1]); td[1].set(p(4, 0, .6, .07), TR_[0], TR_[2]);
      put(t10[0], TO[0] + 18, TO[1] - 4, p(4, 0, .5, .08)); put(t10[1], TO[0] - 10, TO[1] + 24, p(4, 0, .5, .1));
      var aM = p(5, 'یک متر مربع', .7); op(mq, aM); chipAt(m1, MQ[0] + 55, MQ[1] - 14, p(5, 'یک متر صد', .6));
      rowsD.forEach(function (e, k) { op(e, p(7, 'در هر متر مربع', .4, k * .015) * .9); });
      CA.draw(p); thk(x, shw, 640, 300);
      bAt(bs, 200, 500, t, x, 7, W(7, 'بیست و یک هزار'));
    };
  };

  /* ───────── تمرین ۵: ستاره، شکل وسط، دو ذوزنقهٔ روی هم ───────── */
  A.combo = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['ستاره: قطرها ۳ و ۱', 0, W(0, 'یک ستارهٔ')], ['مستطیل و چهار ذوزنقه', 0, W(0, 'مستطیل سبز')], ['دو ذوزنقهٔ روی هم', 0, W(0, 'دو ذوزنقهٔ روی')]], gap: 230, cs: 19 }), L = Q.layer;
    /* ستاره */
    var SC = [330, 270], u = 45, gS = g(L), kit = rk(gS, 45, 4);
    var RS = [0, 1, 2, 3, 4, 5, 6, 7].map(function (k) { var th = 45 * k + 22.5; return [SC, pol(SC, 1.581 * u, th - 18.43), pol(SC, 3 * u, th), pol(SC, 1.581 * u, th + 18.43)]; });
    var ps = RS.map(function () { return poly(gS, '#1971c2', '#74c0fc', 2.5); }), hs = RS.map(function () { return halo(gS, GOLD, 7); }), cn = RS.map(function (q, k) { return nl(gS, String(k + 1), INK, 15); });
    var K7 = RS[7], dl = rseg(gS, INK, 2.5, '6 4'), ds = rseg(gS, INK, 2.5, '6 4'), l3 = nl(gS, '3', RED, 18), l1 = nl(gS, '1', RED, 18);
    /* شکل وسط (y رو به پایین) */
    var gM = g(L), MC = [330, 270], m = 32; function MU(a, b) { return [MC[0] + a * m, MC[1] + b * m]; }
    var MR = [MU(-2, -1), MU(2, -1), MU(2, 1), MU(-2, 1)], PT = [MU(-2, -1), MU(2, -1), MU(3, -3), MU(-3, -3)], PB = [MU(-2, 1), MU(2, 1), MU(3, 3), MU(-3, 3)], YR = [MU(2, -1), MU(4, -2.5), MU(4, 2.5), MU(2, 1)], YL = [MU(-2, -1), MU(-4, -2.5), MU(-4, 2.5), MU(-2, 1)];
    var pm = [poly(gM, '#2b8a3e', '#a9e34b', 3), poly(gM, PNK, LPNK, 3), poly(gM, PNK, LPNK, 3), poly(gM, '#e8a200', LYEL, 3), poly(gM, '#e8a200', LYEL, 3)], MP = [MR, PT, PB, YR, YL];
    var mh = [sgm(gM, SKY, 2.5, '5 4'), sgm(gM, SKY, 2.5, '5 4')], ml = [['4', MU(0, -.62)], ['2', MU(1.6, .1)], ['6', MU(0, 3.5)], ['2', MU(.35, -2)], ['5', MU(4.45, .2)], ['2', MU(-3, .5)]].map(function (q) { var e = nl(gM, q[0], INK, 17); e.__p = q[1]; return e; });
    /* شکل سوم */
    var gL = g(L), LT = [[209, 150], [451, 150], [407, 260], [253, 260]], LB = [[253, 260], [407, 260], [451, 348], [209, 348]];
    var pl = [poly(gL, SKY, 'rgba(165,216,255,.55)', 3), poly(gL, SKY, 'rgba(165,216,255,.55)', 3)], lh = [sgm(gL, PNK, 2.5, '6 5'), sgm(gL, PNK, 2.5, '6 5')], lr = [rtm(gL, PNK), rtm(gL, PNK)], hs7 = halo(gL, GOLD, 9);
    var ll = [['11', 330, 138], ['7', 330, 250], ['11', 330, 368], ['5', 268, 210], ['4', 268, 308]].map(function (q) { var e = nl(gL, q[0], INK, 18); e.__p = [q[1], q[2]]; return e; });
    var X1 = 615, CA = CS(sv, L, [
      { t: '3 × 1 = 3', i: 1, n: 'سه ضرب', x: X1, y: 150, c: INK, o: 3 }, { t: '3 ÷ 2 = 1.5', i: 1, n: 'سه تقسیم', x: X1, y: 195, c: BLUE, o: 3 }, { t: '8 × 1.5 = 12', i: 2, n: 'هشت ضرب', x: X1, y: 250, c: BLUE, z: 21, o: 3 },
      { t: '4 × 2 = 8', i: 3, n: 'مساحتش هشت', x: X1, y: 110, c: GRN, o: 7 },
      { t: '4 + 6 = 10', i: 4, n: 'چهار به اضافهٔ', x: X1, y: 150, c: INK, o: 7 }, { t: '10 × 2 = 20', i: 4, n: 'ضرب در دو', x: X1, y: 190, c: INK, o: 7 }, { t: '20 ÷ 2 = 10', i: 4, n: 'تقسیم بر دو', x: X1, y: 230, c: INK, o: 7 }, { t: '2 × 10 = 20', i: 4, n: 'دو تا', x: X1, y: 270, c: PNK, o: 7 },
      { t: '2 + 5 = 7', i: 5, n: 'دو به اضافهٔ', x: X1, y: 310, c: INK, o: 7 }, { t: '7 × 2 = 14', i: 5, n: 'ضرب در دو', x: X1, y: 350, c: INK, o: 7 }, { t: '14 ÷ 2 = 7', i: 5, n: 'تقسیم بر دو', x: X1, y: 390, c: INK, o: 7 }, { t: '2 × 7 = 14', i: 5, n: 'دو تا', x: X1, y: 430, c: '#c08a2a', o: 7 },
      { t: '8 + 20 + 14 = 42', i: 6, n: 'هشت به اضافهٔ', x: 600, y: 465, c: GRN, z: 20, o: 7 },
      { t: '11 + 7 = 18', i: 7, n: 'یازده به اضافهٔ', x: X1, y: 150, c: INK }, { t: '18 × 5 = 90', i: 7, n: 'ضرب در پنج', x: X1, y: 192, c: INK }, { t: '90 ÷ 2 = 45', i: 7, n: 'تقسیم بر دو', x: X1, y: 234, c: SKY },
      { t: '18 × 4 = 72', i: 8, n: 'هجده ضرب', x: X1, y: 282, c: INK }, { t: '72 ÷ 2 = 36', i: 8, n: 'تقسیم بر دو', x: X1, y: 324, c: SKY }, { t: '45 + 36 = 81', i: 8, n: 'کل شکل', x: X1, y: 372, c: PUR, z: 21 },
      { t: 'ستاره: 12', i: 3, n: 0, x: 630, y: 511, c: BLUE, r: 1, bg: '#e7f5ff' }, { t: 'شکل وسط: 42', i: 7, n: 0, x: 440, y: 511, c: GRN, r: 1, bg: '#ebfbee' }, { t: 'شکل سوم: 81', i: 8, n: 'کل شکل', x: 250, y: 511, c: PUR, r: 1, bg: '#f3f0ff', d: .06 }]);
    var thk = think(sv, L), bs = K.burst(L, 16);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x); kit.begin();
      var oS = 1 - p(3, 0, .6); op(gS, oS > 0 ? oS : 0);
      if (oS > 0) {
        RS.forEach(function (q, k) { ps[k].set(p(1, 0, .7, k * .025), q); haloSet(hs[k], pathL(q, true), glow(p(2, 'هشت لوزی', 1.2, k * .05))); put(cn[k], pol(SC, 1.6 * u, 45 * k + 22.5)[0], pol(SC, 1.6 * u, 45 * k + 22.5)[1] + 5, p(2, 'هشت لوزی', .4, k * .05)); });
        dl.set(kit, p(1, 'مساحت یک لوزی', 1.8), K7[0], K7[2], null, 3); ds.set(kit, p(1, 'مساحت یک لوزی', 1.8, .1), K7[1], K7[3], null, 1);
        put(l3, mid(K7[0], K7[2])[0] + 14, mid(K7[0], K7[2])[1] + 22, p(1, 'سه ضرب', .5)); put(l1, K7[3][0] + 14, K7[3][1] + 4, p(1, 'سه ضرب', .5, .02));
      }
      var aM = p(3, 0, .6), oM = 1 - p(7, 0, .6); op(gM, aM * oM);
      if (aM * oM > 0) {
        var AM2 = [p(3, 0, 1), p(4, 0, 1), p(4, 0, 1, .02), p(5, 0, 1), p(5, 0, 1, .02)], FM = [p(3, 'مساحتش هشت', .5), p(4, 'دو تا', .5), p(4, 'دو تا', .5), p(5, 'دو تا', .5), p(5, 'دو تا', .5)];
        pm.forEach(function (e, k) { e.set(AM2[k], MP[k], FM[k] > 0 ? FM[k] : (AM2[k] >= 1 ? .35 : 0)); });
        mh[0].set(p(4, 'ارتفاع دو', .6), MU(0, -1), MU(0, -3)); mh[1].set(p(5, 'ارتفاع دو', .6), MU(-2, 0), MU(-4, 0));
        var LA = [p(3, 'چهار در دو', .5), p(3, 'چهار در دو', .5, .03), p(4, 'قاعدهٔ بزرگ شش', .5), p(4, 'ارتفاع دو', .5), p(5, 'قاعدهٔ بزرگ پنج', .5), p(5, 'ارتفاع دو', .5)];
        ml.forEach(function (e, k) { put(e, e.__p[0], e.__p[1] + 6, LA[k]); });
      }
      var aL = p(7, 0, .6); op(gL, aL);
      if (aL > 0) {
        pl[0].set(p(7, 0, 1), LT, p(7, 'بالایی', .5)); pl[1].set(p(7, 0, 1, .03), LB, p(8, 0, .5));
        haloSet(hs7, 'M253 260 L407 260', glow(p(7, 'قاعدهٔ هفت', 1.6)));
        lh[0].set(p(7, 'ارتفاع پنج', .6), [253, 150], [253, 260]); lh[1].set(p(8, 'ارتفاع چهار', .6), [253, 348], [253, 260]);
        lr[0].set(p(7, 'ارتفاع پنج', .5, .03), [253, 260], [407, 260], [253, 150], 11); lr[1].set(p(8, 'ارتفاع چهار', .5, .03), [253, 348], [451, 348], [253, 260], 11);
        var LL = [p(7, 'یازده و هفت', .5), p(7, 'قاعدهٔ هفت', .5), p(8, 'همان قاعده‌ها', .5), p(7, 'ارتفاع پنج', .5), p(8, 'ارتفاع چهار', .5)];
        ll.forEach(function (e, k) { put(e, e.__p[0], e.__p[1] + 6, LL[k]); });
      }
      CA.draw(p); kit.end(); thk(x, shw, 640, 300);
      bAt(bs, 250, 508, t, x, 8, W(8, 'هشتاد و یک'));
    };
  };

  /* ───────── تمرین ۶: نوار لوزی‌ها (با محاسبه و بدون محاسبه) ───────── */
  A.strip = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['نوار ۴۰ در ۵', 0, W(0, 'چهل سانتی‌متر')], ['چه کسری رنگی است؟', 0, W(0, 'چه کسری')], ['بدون محاسبه؟', 0, W(0, 'بدون محاسبه')]], gap: 230, cs: 19 }), L = Q.layer, kit = rk(L, 15, 9);
    var X0 = 80, Y0 = 200, SW = 600, SH = 75, cw = 120, COL = ['#ffc94d', '#ff922b', '#ff6b3d', '#f03e3e', '#be2b9b'];
    var bg = S(L, 'rect', { x: X0, y: Y0, width: SW, height: SH, fill: '#adb5bd', stroke: INK, 'stroke-width': 2.5 });
    var RHS = [0, 1, 2, 3, 4].map(function (k) { return rhom([X0 + cw * k + cw / 2, Y0 + SH / 2], cw / 2, SH / 2); });
    RHS.forEach(function (q, k) { S(L, 'path', { d: pathL(q, true), fill: COL[k], stroke: '#fff', 'stroke-width': 2 }); });
    var dW = dim(sv, L, '40', INK), dH = dim(sv, L, '5', INK), hr = RHS.map(function () { return halo(L, GOLD, 7); }), cnt = RHS.map(function (q, k) { return nl(L, String(k + 1), INK, 16); });
    var Rf = RHS[4], d8 = rseg(L, INK, 3), d5 = rseg(L, INK, 3), l8 = nl(L, '8', INK, 17), l5 = nl(L, '5', INK, 17), l20 = RHS.map(function () { return nl(L, '20', '#fff', 17); });
    var vl = [1, 2, 3, 4].map(function () { return sgm(L, INK, 3, '7 5'); }), gn = gonE(L, 75), pen = pencilE(L);
    var corners = []; RHS.forEach(function (q, k) { var x0 = X0 + cw * k, x1 = x0 + cw, y0 = Y0, y1 = Y0 + SH; [[q[0], [x1, y0], q[1]], [q[1], [x1, y1], q[2]], [q[2], [x0, y1], q[3]], [q[3], [x0, y0], q[0]]].forEach(function (tr) { corners.push({ tr: tr, e: piece(L, tr, '#868e96', '#fff', 1.5), M: mid(tr[0], tr[2]) }); }); });
    var FC = TB.fchain(sv, L, { x: [130, 260], y: 418, size: 30, items: [[100, 200], [1, 2]], ops: [null, '÷ 100'], hl: 1, keep: true, ls: 12 });
    var CA = CS(sv, L, [{ t: '40 × 5 = 200', i: 1, n: 'چهل ضرب', x: 610, y: 330, c: INK }, { t: '40 ÷ 5 = 8', i: 2, n: 'چهل تقسیم', x: 610, y: 374, c: INK },
      { t: '8 × 5 = 40', i: 3, n: 'هشت ضرب', x: 420, y: 330, c: INK }, { t: '40 ÷ 2 = 20', i: 3, n: 'تقسیم بر دو', x: 420, y: 374, c: INK }, { t: '5 × 20 = 100', i: 3, n: 'پنج لوزی', x: 420, y: 418, c: ORA, z: 20 },
      { t: 'هر لوزی = نصف مستطیل خودش', i: 6, n: 'نصف مستطیل', x: 540, y: 466, c: PUR, r: 1, bg: '#f3f0ff' }, { t: 'کل رنگی = نصف نوار', i: 6, n: 'نصف نوار', x: 540, y: 508, c: GRN, r: 1, bg: '#ebfbee', z: 18 }]);
    var thk = think(sv, L), bs = K.burst(L, 16);
    return function (t, P, x) {
      var p = PPf(P, W), shw = Q.draw(t, P, x); kit.begin();
      dW.set(p(1, 'مساحت نوار', .9), [X0, Y0 + SH], [X0 + SW, Y0 + SH], 24); dH.set(p(1, 'پنج', .9), [X0 + SW, Y0], [X0 + SW, Y0 + SH], -24);
      RHS.forEach(function (q, k) { var j = 4 - k; haloSet(hr[k], pathL(q, true), glow(p(2, 'پنج لوزی', 1.2, j * .04))); put(cnt[k], q[0][0], Y0 - 14, p(2, 'پنج لوزی', .4, j * .04) * (1 - p(3, 0, .5))); put(l20[k], q[0][0], Y0 + SH / 2 + 6, p(3, 'پنج لوزی', .5, j * .02)); });
      d8.set(kit, p(2, 'قطر افقی', 2), Rf[3], Rf[1], null, 8); put(l8, Rf[0][0] + 26, Y0 + SH / 2 - 8, p(2, 'هشت است', .5) * (1 - p(3, 'پنج لوزی', .4)));
      d5.set(kit, p(2, 'قطر عمودی', 1.8), Rf[0], Rf[2], null, 5); put(l5, Rf[0][0] - 12, Y0 + 22, p(2, 'پهنای نوار', .5) * (1 - p(3, 'پنج لوزی', .4)));
      FC.show(p(4, 'صد دویستم', 1.2), p(4, 'صد دویستم', 1.2)); FC.step(1, p(4, 'صورت و مخرج', 2.2), p(4, 'صورت و مخرج', 2.2));
      /* خط‌های عمودی با گونیا و مداد، یکی‌یکی */
      var aV = p(5, 'خط‌های عمودی', 5);
      vl.forEach(function (e, k) { var a = cl(aV * 4 - k), xk = X0 + cw * (4 - k), F0 = [xk, Y0 + SH], F1 = [xk, Y0], uu = cl((a - .3) / .5); e.set(uu, F0, F1); if (a > 0 && a < 1) { gn.place(cl(a * 3), F0, 0, cl((a - .85) / .15)); penAt(pen, l2(F0, F1, eio(uu)), uu > 0 && uu < 1 ? 1 : 0); } });
      if (aV <= 0 || aV >= 1) { gn.place(0); op(pen, 0); }
      /* چهار گوشهٔ خاکستری هر مستطیل نیم‌دور می‌چرخند و درست روی لوزی می‌نشینند، بعد برمی‌گردند */
      var go = eio(p(6, 'چهار مثلث خاکستری', 1.8)), bk = eio(p(6, 'پس هر لوزی', 1.4)), r = 180 * go * (1 - bk);
      corners.forEach(function (c, k) { pcAt(c.e, c.M, c.M, r, go > 0 && bk < 1 ? .92 : 0); });
      CA.draw(p); kit.end(); thk(x, shw, 640, 330);
      bAt(bs, 260, 440, t, x, 4, W(4, 'یک‌دوم'));
    };
  };

  /* ───────── جمع‌بندی ───────── */
  A.summary = function (sv, cx) {
    var W = Wm(cx), bd = K.board(sv);
    function rowC(col, bg) { return K.card(sv, sv, 660, 112, { fill: bg, stroke: col }); }
    var r1 = rowC(BLUE, '#e7f5ff'), r2 = rowC(ORA, '#fff4e6'), r3 = rowC(PUR, '#f3f0ff');
    T(r1, 110, -24, 'لوزی = نصف مستطیلِ دورش', { size: 21, w: 900, fill: BLUE }); T(r1, 110, 18, 'مساحت = حاصل ضرب دو قطر ÷ ۲', { size: 18, w: 900, fill: INK });
    T(r2, 110, -24, 'دو ذوزنقه = یک متوازی‌الاضلاع', { size: 20, w: 900, fill: ORA }); T(r2, 110, 18, 'مساحت = مجموع دو قاعده × ارتفاع ÷ ۲', { size: 17, w: 900, fill: INK });
    T(r3, 110, -24, 'شکل پیچیده: تکه‌تکه کن', { size: 21, w: 900, fill: PUR }); T(r3, 110, 18, 'مساحت تکه‌ها را جمع کن', { size: 18, w: 900, fill: INK });
    var RR1 = rhom([-220, 0], 70, 36); S(r1, 'rect', { x: -290, y: -36, width: 140, height: 72, fill: 'none', stroke: INK, 'stroke-width': 2, 'stroke-dasharray': '6 4' });
    var c1 = [[RR1[0], [-150, -36], RR1[1]], [RR1[1], [-150, 36], RR1[2]], [RR1[2], [-290, 36], RR1[3]], [RR1[3], [-290, -36], RR1[0]]].map(function (q) { return S(r1, 'path', { d: pathL(q, true), fill: LGRY, stroke: '#fff', 'stroke-width': 1.5 }); });
    S(r1, 'path', { d: pathL(RR1, true), fill: LYEL, stroke: '#e8a200', 'stroke-width': 3 });
    var Zs = [[-278, -20], [-250, -20], [-236, 20], [-292, 20]], Mz = mid(Zs[1], Zs[2]);
    S(r2, 'path', { d: pathL(Zs, true), fill: LYEL, stroke: '#e8a200', 'stroke-width': 3, 'stroke-linejoin': 'round' }); var zc = piece(r2, Zs, LORA, ORA, 3);
    var LP = [[[-290, 30], [-190, 30], [-190, 6], [-290, 6]], [[-290, 6], [-250, 6], [-250, -36], [-290, -36]], [[-250, -36], [-290, -36], [-250, -48]]], lpc = LP.map(function (q, k) { return S(r3, 'path', { d: pathL(q, true), fill: [LSKY, LGRN, LYEL][k], stroke: PNK, 'stroke-width': 2.5, 'stroke-linejoin': 'round' }); });
    var bye = K.card(sv, sv, 520, 110, { fill: '#fff9db', stroke: '#fab005' });
    T(bye, 0, -18, 'خسته نباشی!', { size: 30, w: 900, raw: true }); T(bye, 0, 26, 'آموزگارت، مهدی شریفیان', { size: 22, fill: C.green, w: 900, raw: true });
    var bs = K.burst(sv, 22), hd = g(sv); K.rr(hd, -210, -40, 420, 80, 40, C.teal); T(hd, 0, 2, 'مساحت لوزی و ذوزنقه', { size: 32, fill: '#fff', w: 900 });
    return function (t, P, x) {
      var p = PPf(P, W); bd.set(x.clk); pop(hd, 380, 260, P(0, .05, .7) * (1 - p(1, 0, .5)));
      var oB = 1 - p(4, 0, .6);
      pop(r1, 380, 130, p(1, 0, .6) * oB); pop(r2, 380, 262, p(2, 0, .6) * oB); pop(r3, 380, 394, p(3, 0, .6) * oB);
      var ph = (x.clk % 3) / 3; c1.forEach(function (e, k) { op(e, .35 + .65 * glow(cl(ph * 2 - k * .2))); });
      var uz = (1 - Math.cos(Math.max(0, x.clk) * 1.2)) / 2; pcAt(zc, Mz, Mz, 180 * eio(uz), p(2, 0, .6));
      lpc.forEach(function (e, k) { var a = p(3, 'تکه‌های آشنا', .5, k * .04); e.setAttribute('transform', 'translate(' + f1((k - 1) * 10 * glow(cl((x.clk % 4) / 2))) + ' 0)'); op(e, a); });
      pop(bye, 380, 280, p(4, 0, .7));
      bs.set(380, 280, x.cues[4] == null ? 0 : cl((t - x.cues[4] - .2) / 1.6));
    };
  };

  /* ═════════ روند حل: نقشهٔ قدم‌ها ═════════ */
  var EX = {
    shapes: { st: [['لوزی', 1, 'لوزی است'], ['قطرها', 2, 'قطر لوزی'], ['چراغ', 3, 'کلاهک'], ['سقف', 4, 'سقف'], ['قاعده و ارتفاع', 5, 'قاعده می‌گوییم']] },
    table: { st: [['قطرها برابر؟', 1, 'ردیف دوم'], ['نصف هم؟', 2, 'ردیف سوم'], ['عمود؟', 3, 'ردیف چهارم'], ['نتیجه', 4, 'پس لوزی']] },
    parnian: { st: [['نیم‌قطر ۵', 1, 'قطر بزرگ'], ['نیم‌قطر ۲', 2, 'قطر کوچک'], ['گوشهٔ قائمه', 3, 'قطرها بر هم'], ['مثلث ۵', 4, 'مساحت مثلث'], ['چرا نصف؟', 5, 'چرا'], ['۴ مثلث', 6, 'لوزی از چهار']] },
    parastoo: { st: [['دو مثلث', 1, 'پرستو'], ['قاعده و ارتفاع', 2, 'قاعدهٔ مثلث'], ['مثلث ۱۰', 3, 'مساحت مثلث'], ['لوزی ۲۰', 4, 'دو مثلث مساوی'], ['مستطیل دور', 5, 'راه دیگر'], ['نصف', 6, 'لوزی درست']] },
    cut: { st: [['دو لوزی', 1, 'مرحلهٔ یک'], ['بریدن', 2, 'مرحلهٔ دو'], ['چیدن', 3, 'مرحلهٔ سه'], ['مستطیل', 4, 'شکل تازه'], ['دو برابر؟', 5, 'چرا'], ['نتیجه', 6, 'پس مستطیل']] },
    rule: { st: [['قطر بزرگ = طول', 1, 'قطر بزرگ'], ['قطر کوچک = عرض', 2, 'قطر کوچک'], ['مستطیل', 3, 'مساحت مستطیل'], ['دستور', 4, 'لوزی نصف'], ['ساده‌تر', 5, 'به زبان'], ['مثال', 6, 'لوزی فعالیت']] },
    class1: { st: [['نیم‌قطر', 1, 'لوزی'], ['قطر ۱۲', 2, 'قطرها'], ['قطر ۶', 3, 'عدد سه'], ['۳۶', 4, 'مساحت لوزی'], ['مربع = لوزی', 5, 'مربع'], ['۸', 6, 'مساحت'], ['امتحان', 7, 'امتحان']] },
    trap1: { st: [['دو ذوزنقه', 1, 'دو ذوزنقهٔ'], ['همان‌طور', 2, 'همان‌طور'], ['برعکس', 3, 'برعکس'], ['نیم دور', 4, 'نیم دور'], ['متوازی‌الاضلاع', 5, 'موازی شدند']] },
    trap2: { st: [['نصف', 1, 'دو ذوزنقهٔ'], ['ارتفاع', 2, 'ارتفاع'], ['قاعده', 3, 'قاعدهٔ پایین'], ['متوازی‌الاضلاع', 4, 'مساحت متوازی'], ['دستور', 5, 'ذوزنقه نصف'], ['مثال', 6, 'یک مثال']] },
    class2: { st: [['سبز: تکه‌ها', 1, 'شکل سبز'], ['مربع و نوار', 2, 'مربع'], ['۲۹٫۵', 3, 'مساحت نوار'], ['بنفش ۲۰', 4, 'شکل بنفش'], ['صورتی', 5, 'شکل صورتی'], ['۲۱', 7, 'همه با هم'], ['نارنجی', 8, 'شکل نارنجی']] },
    tiles: { st: [['مساحت', 1, 'هر سه نفر'], ['ضلع‌ها', 2, 'اندازهٔ ضلع‌ها'], ['لبهٔ بیرونی', 3, 'محیط یعنی'], ['امین ۱۸', 4, 'امین'], ['ایمان ۱۴', 5, 'ایمان'], ['نیما ۱۸', 6, 'نیما'], ['کمترین', 7, 'پس محیط']] },
    diag: { st: [['دستور', 1, 'دستور'], ['برعکس: ×۲', 2, 'برعکس'], ['÷۵', 3, 'پنج ضرب'], ['امتحان', 4, 'امتحان']] },
    three: { st: [['حاصل ضرب ۱۲', 1, 'مثل تمرین'], ['۱ و ۱۲', 2, 'جفت اول'], ['۲ و ۶', 3, 'جفت دوم'], ['۳ و ۴', 4, 'جفت سوم'], ['امتحان', 5, 'امتحان']] },
    pool: { st: [['قاعده‌ها', 1, 'دیواره'], ['ارتفاع', 2, 'فاصلهٔ'], ['الف: ۱۰۵', 3, 'الف'], ['کاشی ۵۰', 4, 'ب:'], ['واحد', 5, 'واحدها'], ['تعداد', 7, 'تعداد کاشی']] },
    combo: { st: [['یک لوزی', 1, 'ستاره'], ['ستاره ۱۲', 2, 'هشت لوزی'], ['مستطیل', 3, 'شکل وسط'], ['صورتی‌ها', 4, 'صورتی'], ['زردها', 5, 'زرد'], ['۴۲', 6, 'کل شکل'], ['بالایی', 7, 'شکل سوم'], ['پایینی', 8, 'پایینی']] },
    strip: { st: [['نوار ۲۰۰', 1, 'مساحت نوار'], ['قطرها', 2, 'پنج لوزی'], ['لوزی‌ها ۱۰۰', 3, 'مساحت یک لوزی'], ['کسر', 4, 'کسر رنگی'], ['بی‌حساب', 5, 'بدون محاسبه'], ['نصف', 6, 'مثل فعالیت']] }
  };
  TB.solve(A, EX);
  return A;
});
