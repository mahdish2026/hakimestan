/*!
 * math-film/morur4/anim.js — پویانمایی صحنه‌های فیلم «مرور فصل ۴» (صفحه‌های ۱۲۴ تا ۱۲۸ ریاضی پنجم)
 * هر پرسش: تصویر رنگی تازه (img/aNN.jpg) ← صحنهٔ زنده و هم‌گام با گفتار. ابزارها: ../anim-kit.js → tools()
 * قاعده: هیچ چیز یکهو نه. هر خط تقارن با تا کردنِ واقعی نیمهٔ شکل روی خط امتحان می‌شود (جور شدن یا جور نشدن)؛
 * نقاله رأس‌به‌رأس می‌رود و گوشه‌های بریده‌شده کنار هم می‌نشینند؛ حساب‌ها روی خودِ شکل و نوارِ درجه انجام می‌شوند؛
 * رسم‌ها با گونیا، خط‌کش سانتی‌متری و مداد، علامت‌به‌علامت؛ چوب‌کبریت‌ها واقعاً برداشته می‌شوند و قرینهٔ جای خالی نشان داده می‌شود.
 */
MATHFILM.anims(function (K) {
  'use strict';
  var C = K.C, g = K.g, S = K.S, T = K.T, at = K.at, op = K.op, pop = K.pop, cl = K.cl, eio = K.eio, eo = K.eo, lerp = K.lerp;
  var A = {};
  var TB = K.tools(), Wf = TB.Wf, wb = TB.wb, setT = TB.setT, fillc = TB.fillc, ch = TB.ch, lab = TB.lab, bAt = TB.bAt, qs = TB.qs;
  var GOLD = '#ffd43b', BLUE = '#1c7ed6', ORA = '#f76707', GRN = '#2b8a3e', PNK = '#e64980', PUR = '#7048e8', RED = '#e03131', INK = '#343a40', TEAL = '#0ca678', SKY = '#1098ad';
  var RAD = Math.PI / 180;

  /* ───── هندسه (زاویه‌ها به درجهٔ ریاضی: صفر = راست، پادساعتگرد مثبت) ───── */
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
  /* شکل‌های نمونه: ترتیب رأس‌ها بالا چپ، بالا راست، پایین راست، پایین چپ */
  function shp(kind, cx0, cy0, s) {
    var q = { sq: [[-1, -1], [1, -1], [1, 1], [-1, 1]], rect: [[-1.5, -.9], [1.5, -.9], [1.5, .9], [-1.5, .9]], para: [[-.7, -.85], [1.4, -.85], [.7, .85], [-1.4, .85]],
      trap: [[-.75, -.85], [.75, -.85], [1.5, .85], [-1.5, .85]], rhom: [[0, -1.25], [.85, 0], [0, 1.25], [-.85, 0]] }[kind];
    return q.map(function (v) { return [cx0 + v[0] * s, cy0 + v[1] * s]; });
  }

  /* ───── اجزای رسم ───── */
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
  /* کمان زاویه در رأس v بین نیم‌خط‌های رو به p1 و p2 (زاویهٔ کوچک‌تر)، با پرشدگی کم‌رنگ و برچسب وسط کمان */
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
  /* نشان زاویهٔ راست */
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
  /* نام نقطه / برچسب عدد */
  function nm(p, s, col, size) { var e = T(p, 0, 0, s, { size: size || 22, w: 900, fill: col || INK, stroke: col === '#fff' ? 'rgba(0,0,0,.45)' : '#fff', sw: col === '#fff' ? 3 : 5, raw: true }); op(e, 0); return e; }
  function nmAt(e, P1, dx, dy, a) { at(e, P1[0] + dx, P1[1] + dy); op(e, a); }
  function nl(p, s, col, size) { var e = T(p, 0, 0, s, { size: size || 20, w: 900, fill: col || INK, stroke: col === '#fff' ? 'rgba(0,0,0,.45)' : '#fff', sw: col === '#fff' ? 3 : 5, ltr: true }); op(e, 0); return e; }
  /* برچسب کنار پاره‌خط (فاصلهٔ off از وسط، عمود بر پاره‌خط) */
  function segLab(e, P1, P2, off, a, pos) { var m = l2(P1, P2, pos == null ? .5 : pos), dx = P2[0] - P1[0], dy = P2[1] - P1[1], L = Math.hypot(dx, dy) || 1; at(e, m[0] - dy / L * off, m[1] + dx / L * off, .6 + .4 * eo(cl(a))); op(e, cl(a * 2)); }
  function dotE(p, col, r) { var e = S(p, 'circle', { r: r || 6.5, fill: col || PNK, stroke: '#fff', 'stroke-width': 2.5 }); op(e, 0); return e; }
  function dotAt(e, P1, a, sc) { at(e, P1[0], P1[1], sc || 1); op(e, a); }
  /* نشانهٔ برابری روی پاره‌خط: n خط کوچک عمود در وسط */
  function tks(p, col) {
    var e = S(p, 'path', { fill: 'none', stroke: col || INK, 'stroke-width': 2.8, 'stroke-linecap': 'round' }); op(e, 0);
    return { g: e, set: function (a, P1, P2, n, pos) {
      if (a <= 0) { op(e, 0); return; } op(e, cl(a * 2));
      var m = l2(P1, P2, pos == null ? .5 : pos), dx = P2[0] - P1[0], dy = P2[1] - P1[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, h = 8 * eo(cl(a)), d = '';
      for (var k = 0; k < n; k++) { var o = (k - (n - 1) / 2) * 6, x0 = m[0] + ux * o, y0 = m[1] + uy * o; d += 'M' + (x0 + uy * h).toFixed(1) + ' ' + (y0 - ux * h).toFixed(1) + ' L' + (x0 - uy * h).toFixed(1) + ' ' + (y0 + ux * h).toFixed(1) + ' '; }
      e.setAttribute('d', d);
    } };
  }
  /* فلش‌های موازی روی پاره‌خط: n هشتک «>» در جهت پاره‌خط */
  function parr(p, col) {
    var e = S(p, 'path', { fill: 'none', stroke: col || BLUE, 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }); op(e, 0);
    return { g: e, set: function (a, P1, P2, n) {
      if (a <= 0) { op(e, 0); return; } op(e, cl(a * 2));
      var m = mid(P1, P2), dx = P2[0] - P1[0], dy = P2[1] - P1[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, h = 7 * eo(cl(a)), d = '';
      for (var k = 0; k < n; k++) { var o = (k - (n - 1) / 2) * 9, tx = m[0] + ux * (o + 4), ty = m[1] + uy * (o + 4); d += 'M' + (tx - ux * 8 + uy * h).toFixed(1) + ' ' + (ty - uy * 8 - ux * h).toFixed(1) + ' L' + tx.toFixed(1) + ' ' + ty.toFixed(1) + ' L' + (tx - ux * 8 - uy * h).toFixed(1) + ' ' + (ty - uy * 8 + ux * h).toFixed(1) + ' '; }
      e.setAttribute('d', d);
    } };
  }
  /* چیپ‌ها */
  function eqc(sv, p, s, col, sz) { return ch(sv, p, s, { size: sz || 19, bg: '#fff', fill: col || INK, stroke: col || '#ced4da' }); }
  function pc(sv, p, s, col, bg, sz) { return lab(sv, p, s, { size: sz || 17, bg: bg || '#fff', fill: col || INK, stroke: col || '#ced4da' }); }
  function chipAt(el, x, y, a, out) { pop(el, x, y, cl(a) * (out == null ? 1 : 1 - cl(out))); }
  function tick(p, s) { return K.check(p, s || .8); }
  function cross(p, s) {
    var c = g(p); S(c, 'circle', { r: 20 * (s || 1), fill: RED });
    S(c, 'path', { d: 'M-8 -8 L8 8 M8 -8 L-8 8', stroke: '#fff', 'stroke-width': 5, 'stroke-linecap': 'round', transform: s ? 'scale(' + s + ')' : null });
    return c;
  }
  /* تیک و ضربدرِ خانهٔ جدول (بی‌دایره) */
  function vmark(p) { var e = S(p, 'path', { d: 'M-10 0 L-3 8 L11 -9', fill: 'none', stroke: GRN, 'stroke-width': 4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }); op(e, 0); return e; }
  function xmark(p) { var e = S(p, 'path', { d: 'M-8 -8 L8 8 M8 -8 L-8 8', fill: 'none', stroke: RED, 'stroke-width': 4, 'stroke-linecap': 'round' }); op(e, 0); return e; }
  function think(sv, L) { var q = K.qmark(sv, L); return function (x, sh, X, Y) { pop(q, X || 620, Y || 300, (x.wait ? 1 : 0) * sh); }; }
  /* بازتاب گروه el روی خطی که از (cx،cy) با زاویهٔ angS (درجهٔ SVG) می‌گذرد؛ u=۱ یعنی کامل آن طرف */
  function flipL(el, cx0, cy0, angS, u) {
    var k = Math.cos(Math.PI * cl(u)); if (Math.abs(k) < .01) k = .01;
    el.setAttribute('transform', 'translate(' + cx0.toFixed(1) + ' ' + cy0.toFixed(1) + ') rotate(' + angS.toFixed(2) + ') scale(1 ' + k.toFixed(3) + ') rotate(' + (-angS).toFixed(2) + ') translate(' + (-cx0).toFixed(1) + ' ' + (-cy0).toFixed(1) + ')');
  }
  /* گروه را بچرخان دور نقطهٔ v (درجهٔ ریاضی r) و ببر به نقطهٔ q */
  function rotTo(el, v, q, r) { el.setAttribute('transform', 'translate(' + q[0].toFixed(1) + ' ' + q[1].toFixed(1) + ') rotate(' + (-r).toFixed(2) + ') translate(' + (-v[0]).toFixed(1) + ' ' + (-v[1]).toFixed(1) + ')'); }

  /* ───── ابزارها ───── */
  /* خط‌کش واقعی با سانتی‌متر و میلی‌متر (pxcm پیکسل در هر سانتی‌متر)؛ place(a, صفر, زاویهٔ SVG, بیرون رفتن) ← لبهٔ خط‌کش روی خط */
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
  /* مداد: نوکش در (x،y) */
  function pencilE(p) {
    var c = g(p), b = g(c, { transform: 'rotate(28)' });
    S(b, 'path', { d: 'M0 0 L-7 -18 L7 -18 Z', fill: '#f4d19b', stroke: '#c0873f', 'stroke-width': 1.5, 'stroke-linejoin': 'round' });
    S(b, 'path', { d: 'M0 0 L-2.6 -6.5 L2.6 -6.5 Z', fill: INK });
    K.rr(b, -7, -70, 14, 52, 2, '#fcc419', '#e67700', 1.5); K.rr(b, -7.5, -79, 15, 10, 2, '#adb5bd', '#868e96', 1.5); K.rr(b, -7, -90, 14, 12, 4, '#f783ac', '#d6336c', 1.5);
    op(c, 0); return c;
  }
  function penAt(pen, P1, a) { at(pen, P1[0], P1[1]); op(pen, cl(a)); }
  /* مسیر مداد روی چند پاره‌خط پشت سر هم: u در [۰،۱] ← نقطهٔ نوک */
  function along(pts, u) { var n = pts.length - 1, k = Math.min(n - 1, Math.floor(cl(u) * n)), f = cl(u) * n - k; return l2(pts[k], pts[k + 1], f); }

  /* ───── ابزارهای ویژهٔ این فیلم ───── */
  var CID = 0;
  /* نسخهٔ تاشونده: نیمهٔ یک طرفِ خط P1→P2 از رسمِ draw(par) بریده می‌شود و روی خط برمی‌گردد (u=۱ ← کامل آن طرف).
     side=۱: سمت چپِ خطی که رو به پایین است / زیرِ خطی که رو به راست است؛ side=-۱ طرف دیگر */
  function foldCopy(p, P1, P2, draw, side, alpha) {
    var o = g(p), id = 'mr4cp' + (++CID), cp = S(o, 'clipPath', { id: id });
    var dx = P2[0] - P1[0], dy = P2[1] - P1[1], L = Math.hypot(dx, dy), d = [dx / L, dy / L], s = side || 1, n = [-d[1] * s, d[0] * s];
    var a = add(P1, d, -900), b = add(P1, d, 900);
    S(cp, 'path', { d: pathL([a, b, add(b, n, 900), add(a, n, 900)], true) });
    var inner = g(o, { 'clip-path': 'url(#' + id + ')' }); draw(inner); op(o, 0);
    var A0 = svgA(P1, P2), al = alpha == null ? .78 : alpha;
    return { g: o, set: function (a, u) { if (a <= 0) { op(o, 0); return; } op(o, cl(a) * al); flipL(o, P1[0], P1[1], A0, u); } };
  }
  /* تا شدن: از ۰ تا ۱ و بعد ماندن؛ «out» محو */
  function foldU(p, i, n, dur, off) { return eio(cl(p(i, n, dur || 1.4, off))); }
  /* خط تقارن نقطه‌چین */
  function axis(p, col, w) { return sgm(p, col || PUR, w || 3.5, '10 7'); }
  /* گونیا: رأس قائمه در (۰،۰)، یک ضلع رو به راست و یک ضلع رو به بالا */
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
  /* نقاله: مرکز روی رأس، خط صفر روی یک ضلع */
  function protE(p, R) {
    var c = g(p); R = R || 62;
    S(c, 'path', { d: 'M' + (-R) + ' 0 A' + R + ' ' + R + ' 0 0 1 ' + R + ' 0 Z', fill: 'rgba(165,216,255,.5)', stroke: '#1971c2', 'stroke-width': 2 });
    for (var k = 0; k <= 18; k++) { var q1 = pol([0, 0], R, k * 10), q2 = pol([0, 0], R - (k % 3 === 0 ? 12 : 7), k * 10); S(c, 'line', { x1: q1[0].toFixed(1), y1: q1[1].toFixed(1), x2: q2[0].toFixed(1), y2: q2[1].toFixed(1), stroke: '#1864ab', 'stroke-width': 1.3 }); }
    S(c, 'circle', { r: 3.5, fill: '#1971c2' }); S(c, 'line', { x1: -R, x2: R, y1: 0, y2: 0, stroke: '#1971c2', 'stroke-width': 2 });
    op(c, 0); return c;
  }
  /* نقاله روی رأس v، خط صفر روی نیم‌خط v→p1 و کمانش رو به p2 */
  function protRot(v, p1, p2) {
    var r = svgA(v, p1), th = r * RAD, ly = -(p2[0] - v[0]) * Math.sin(th) + (p2[1] - v[1]) * Math.cos(th);
    return ly > 0 ? r + 180 : r;
  }
  function lerpAng(a, b, u) { var d = ((b - a) % 360 + 540) % 360 - 180; return a + d * eio(cl(u)); }
  function protAt(e, v, r, a) { if (a <= 0) { op(e, 0); return; } at(e, v[0], v[1] - (1 - eo(a)) * 40, 1, r); op(e, cl(a * 2) * .95); }
  /* قیچی کوچک */
  function scisE(p) {
    var c = g(p);
    S(c, 'path', { d: 'M0 0 L30 -6 M0 0 L30 6', stroke: '#868e96', 'stroke-width': 4, 'stroke-linecap': 'round' });
    S(c, 'circle', { cx: -9, cy: -7, r: 7, fill: 'none', stroke: RED, 'stroke-width': 3.5 }); S(c, 'circle', { cx: -9, cy: 7, r: 7, fill: 'none', stroke: RED, 'stroke-width': 3.5 });
    op(c, 0); return c;
  }
  /* هاله برای برجسته کردن */
  function halo(p, col, w) { var e = S(p, 'path', { fill: 'none', stroke: col || GOLD, 'stroke-width': w || 10, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', opacity: 0 }); op(e, 0); return e; }
  function haloSet(e, d, a) { if (a <= 0) { op(e, 0); return; } if (e.__d !== d) { e.__d = d; e.setAttribute('d', d); } op(e, a); }
  function archD(x0, x1, yb, yt) { var w = x1 - x0, ys = yt + w * .55, xm = (x0 + x1) / 2; return 'M' + x0 + ' ' + yb + ' L' + x0 + ' ' + ys + ' Q' + x0 + ' ' + (yt + w * .12) + ' ' + xm + ' ' + yt + ' Q' + x1 + ' ' + (yt + w * .12) + ' ' + x1 + ' ' + ys + ' L' + x1 + ' ' + yb + ' Z'; }
  function rectD(x0, y0, x1, y1) { return 'M' + x0 + ' ' + y0 + ' L' + x1 + ' ' + y0 + ' L' + x1 + ' ' + y1 + ' L' + x0 + ' ' + y1 + ' Z'; }
  function starD(c, r1, r2, n) { var o = []; for (var k = 0; k < n * 2; k++) o.push(pol(c, k % 2 ? r2 : r1, 90 + k * 180 / n)); return pathL(o, true); }

  /* ───── رسم بناها (قرینه نسبت به خط عمودی cx) ───── */
  function drawFacade(p, cx) {
    var gg = g(p);
    S(gg, 'circle', { cx: cx, cy: 190, r: 56, fill: '#4dabf7', stroke: '#1864ab', 'stroke-width': 2.5 });
    S(gg, 'line', { x1: cx, x2: cx, y1: 134, y2: 116, stroke: '#f59f00', 'stroke-width': 3 }); S(gg, 'circle', { cx: cx, cy: 113, r: 5, fill: '#f59f00' });
    K.rr(gg, cx - 170, 255, 340, 175, 4, '#f1c27d', '#a0622d', 2.5);
    K.rr(gg, cx - 170, 255, 340, 14, 2, '#20c997', '#0b7285', 1.5);
    [-1, 1].forEach(function (sg) {
      var mx = cx + sg * 66;
      K.rr(gg, mx - 9, 112, 18, 318, 3, '#63e6be', '#0b7285', 2); S(gg, 'path', { d: 'M' + (mx - 13) + ' 116 L' + mx + ' 92 L' + (mx + 13) + ' 116 Z', fill: '#1c7ed6', stroke: '#0b7285', 'stroke-width': 1.5 });
      K.rr(gg, mx - 12, 150, 24, 7, 2, '#0b7285');
      [105, 145].forEach(function (dx, k) { var x0 = cx + sg * dx - (k ? 15 : 17), x1 = cx + sg * dx + (k ? 15 : 17); S(gg, 'path', { d: archD(x0, x1, 386, 306 + k * 6), fill: '#1864ab', stroke: '#fff', 'stroke-width': 2.5 }); });
    });
    K.rr(gg, cx - 45, 185, 90, 245, 3, '#12b886', '#0b7285', 2.5);
    S(gg, 'path', { d: archD(cx - 27, cx + 27, 430, 262), fill: '#1864ab', stroke: '#ffd43b', 'stroke-width': 3 });
    S(gg, 'path', { d: archD(cx - 14, cx + 14, 430, 350), fill: '#5c3d00' });
    return gg;
  }
  function drawCarpet(p, cx, cy) {
    var gg = g(p);
    K.rr(gg, cx - 75, cy - 105, 150, 210, 4, '#8d1f2d', '#5c0f18', 2);
    K.rr(gg, cx - 64, cy - 94, 128, 188, 2, '#b02e3c', '#f4a261', 5);
    S(gg, 'path', { d: pathL([[cx, cy - 62], [cx + 44, cy], [cx, cy + 62], [cx - 44, cy]], true), fill: '#1d3557', stroke: '#ffd166', 'stroke-width': 3 });
    S(gg, 'path', { d: pathL([[cx, cy - 26], [cx + 18, cy], [cx, cy + 26], [cx - 18, cy]], true), fill: '#ffd166' });
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (q) {
      var x0 = cx + q[0] * 62, y0 = cy + q[1] * 92;
      S(gg, 'path', { d: 'M' + x0 + ' ' + y0 + ' L' + (x0 - q[0] * 30) + ' ' + y0 + ' A30 30 0 0 ' + (q[0] * q[1] > 0 ? 0 : 1) + ' ' + x0 + ' ' + (y0 - q[1] * 30) + ' Z', fill: '#1d3557' });
      S(gg, 'circle', { cx: cx + q[0] * 34, cy: cy + q[1] * 58, r: 7, fill: '#e9c46a' });
    });
    [-1, 1].forEach(function (sg) { S(gg, 'circle', { cx: cx, cy: cy + sg * 80, r: 6, fill: '#e9c46a' }); S(gg, 'circle', { cx: cx + sg * 52, cy: cy, r: 6, fill: '#e9c46a' }); });
    return gg;
  }
  function drawTower(p, cx) {
    var gg = g(p);
    S(gg, 'path', { d: 'M' + (cx - 82) + ' 400 C' + (cx - 46) + ' 330 ' + (cx - 22) + ' 232 ' + (cx - 19) + ' 166 L' + (cx + 19) + ' 166 C' + (cx + 22) + ' 232 ' + (cx + 46) + ' 330 ' + (cx + 82) + ' 400 Z', fill: '#f1f3f5', stroke: '#868e96', 'stroke-width': 2.5 });
    S(gg, 'path', { d: 'M' + (cx - 36) + ' 400 L' + (cx - 36) + ' 336 Q' + (cx - 33) + ' 296 ' + cx + ' 274 Q' + (cx + 33) + ' 296 ' + (cx + 36) + ' 336 L' + (cx + 36) + ' 400 Z', fill: '#a5d8ff', stroke: '#868e96', 'stroke-width': 2 });
    K.rr(gg, cx - 25, 150, 50, 17, 3, '#ced4da', '#868e96', 2);
    [-1, 1].forEach(function (sg) { S(gg, 'path', { d: 'M' + (cx + sg * 10) + ' 200 L' + (cx + sg * 12) + ' 240', stroke: '#adb5bd', 'stroke-width': 3 }); S(gg, 'path', { d: 'M' + (cx + sg * 50) + ' 360 L' + (cx + sg * 30) + ' 300', stroke: '#adb5bd', 'stroke-width': 3 }); });
    K.rr(gg, cx - 90, 400, 180, 8, 3, '#adb5bd');
    return gg;
  }
  function drawFlower(p, cx, cy) {
    var gg = g(p);
    K.rr(gg, cx - 82, cy - 100, 164, 200, 14, '#2f9e44', '#1b6f2f', 2);
    [0, 90, 180, 270].forEach(function (a) { var q = pol([cx, cy], 40, a); S(gg, 'ellipse', { cx: q[0].toFixed(1), cy: q[1].toFixed(1), rx: a % 180 ? 21 : 36, ry: a % 180 ? 36 : 21, fill: '#fff', stroke: '#dee2e6', 'stroke-width': 2 }); });
    S(gg, 'circle', { cx: cx, cy: cy, r: 15, fill: '#fcc419', stroke: '#f08c00', 'stroke-width': 2 });
    return gg;
  }
  /* ───── چوب کبریت: ۱۲ چوب، چهار مربع؛ cell = طول چوب ─────
     شماره‌ها: افقی ۰،۱ بالا، ۲،۳ وسط، ۴،۵ پایین (چپ،راست)؛ عمودی ۶،۷ چپ، ۸،۹ وسط، ۱۰،۱۱ راست (بالا،پایین) */
  function stickPos(k, cx, cy, s) {
    if (k < 6) { var r = Math.floor(k / 2) - 1, c = k % 2 - 1; return [cx + (c + .5) * s, cy + r * s, 0]; }
    var j = k - 6, cc = Math.floor(j / 2) - 1, rr2 = j % 2 - 1; return [cx + cc * s, cy + (rr2 + .5) * s, 90];
  }
  function mgrid(p, cx, cy, s) {
    var c = g(p), st = [];
    for (var k = 0; k < 12; k++) {
      var e = g(c), w = s * .86, h = Math.max(6, s * .1);
      K.rr(e, -w / 2, -h / 2, w, h, h / 2, '#f0c27b', '#a8742c', 1.5);
      S(e, 'ellipse', { cx: w / 2 - h * .3, cy: 0, rx: h * .95, ry: h * .78, fill: '#e03131', stroke: '#a61e1e', 'stroke-width': 1.2 });
      st.push(e);
    }
    op(c, 0);
    return { g: c, st: st, cx: cx, cy: cy, s: s,
      pos: function (k) { return stickPos(k, cx, cy, s); },
      /* a: ظاهر شدن؛ off: [dx,dy,محو] برای بلند شدن و رفتن */
      set: function (a, offs) {
        if (a <= 0) { op(c, 0); return; } op(c, 1);
        st.forEach(function (e, k) {
          var q = stickPos(k, cx, cy, s), o = offs && offs[k], u = o ? eio(cl(o[0])) : 0, ak = cl(a * 12 - k * .9);
          var tx = o ? o[1] : 0, ty = o ? o[2] : -60, ro = o ? (o[3] || 0) : 0;
          at(e, q[0] + tx * u, q[1] + ty * u - (1 - eo(ak)) * 18, 1, q[2] + ro * u);
          op(e, ak * (o && o[4] != null ? 1 - u * (1 - o[4]) : 1));
        });
      },
      lineP: function (kind) {
        var L1 = 1.55 * s, D1 = 1.32 * s;
        return { V: [[cx, cy - L1], [cx, cy + L1]], H: [[cx - L1, cy], [cx + L1, cy]], D1: [[cx - D1, cy - D1], [cx + D1, cy + D1]], D2: [[cx + D1, cy - D1], [cx - D1, cy + D1]] }[kind];
      } };
  }
  /* نقش ساده (شبح) چوب‌های موجود برای تا کردن */
  function drawSticks(p, cx, cy, s, keep, col) {
    var gg = g(p);
    for (var k = 0; k < 12; k++) { if (keep && !keep[k]) continue; var q = stickPos(k, cx, cy, s), w = s * .86, h = Math.max(7, s * .12), e = K.rr(gg, -w / 2, -h / 2, w, h, h / 2, col || 'rgba(28,126,214,.7)', '#1864ab', 1.5); at(e, q[0], q[1], 1, q[2]); }
    return gg;
  }
  /* ───── زرافه (پاها در (۰،۰)، سر رو به راست و بالا) ───── */
  function drawGiraffe(p) {
    var gg = g(p), Y = '#f2b84b', B = '#a0522d';
    [[-40, -1], [-27, 1], [17, -1], [30, 1]].forEach(function (l) { K.rr(gg, l[0] - 4.5, -112, 9, 112, 4, Y, B, 1.2); K.rr(gg, l[0] - 5, -8, 10, 8, 2, '#5c3d00'); });
    S(gg, 'path', { d: 'M-50 -128 Q-60 -110 -62 -92', fill: 'none', stroke: B, 'stroke-width': 3, 'stroke-linecap': 'round' });
    S(gg, 'ellipse', { cx: 0, cy: -126, rx: 54, ry: 30, fill: Y, stroke: B, 'stroke-width': 1.5 });
    S(gg, 'path', { d: 'M24 -142 L44 -150 L76 -248 L60 -254 Z', fill: Y, stroke: B, 'stroke-width': 1.5, 'stroke-linejoin': 'round' });
    S(gg, 'ellipse', { cx: 76, cy: -256, rx: 23, ry: 12, fill: Y, stroke: B, 'stroke-width': 1.5, transform: 'rotate(12 76 -256)' });
    S(gg, 'path', { d: 'M66 -265 L63 -282 M75 -266 L75 -284', stroke: B, 'stroke-width': 3, 'stroke-linecap': 'round' });
    S(gg, 'circle', { cx: 63, cy: -283, r: 3, fill: B }); S(gg, 'circle', { cx: 75, cy: -285, r: 3, fill: B }); S(gg, 'circle', { cx: 82, cy: -258, r: 2.6, fill: INK });
    [[-22, -132, 8], [6, -118, 9], [26, -134, 7], [-34, -114, 6], [54, -196, 6], [64, -228, 5], [-6, -140, 6]].forEach(function (s) { S(gg, 'circle', { cx: s[0], cy: s[1], r: s[2], fill: B, opacity: .75 }); });
    return gg;
  }

  /* ───────── شروع فیلم: کارت درس ───────── */
  A.intro = function (sv, cx) {
    var W = Wm(cx), bd = K.board(sv), art = K.art(sv, cx.art);
    var rib = g(sv); K.rr(rib, -200, -40, 400, 80, 40, C.teal); T(rib, 0, 2, 'مرور فصل ۴', { size: 42, fill: '#fff', w: 900 });
    var chp = g(sv); K.rr(chp, -255, -22, 510, 44, 22, GOLD); T(chp, 0, 1, 'ریاضی پنجم · فصل ۴ · صفحه‌های ۱۲۴ تا ۱۲۸', { size: 20, fill: '#5c3d00', w: 900 });
    function tcard(fill, stroke, title) { var c = K.card(sv, sv, 162, 168, { fill: fill, stroke: stroke }); T(c, 0, 62, title, { size: 18, w: 900, fill: stroke }); return c; }
    /* ۱) تقارن: پروانه‌ای که روی خط وسط تا می‌شود */
    var c1 = tcard('#f3f0ff', PUR, 'تقارن');
    function bfly(par) { var gg = g(par); [-1, 1].forEach(function (s) { S(gg, 'path', { d: 'M0 -30 Q' + (s * 58) + ' -62 ' + (s * 50) + ' -6 Q' + (s * 40) + ' 4 0 0 Z', fill: '#ff922b', stroke: '#d9480f', 'stroke-width': 2 }); S(gg, 'path', { d: 'M0 2 Q' + (s * 44) + ' 8 ' + (s * 30) + ' 34 Q' + (s * 12) + ' 38 0 14 Z', fill: '#fcc419', stroke: '#d9480f', 'stroke-width': 2 }); S(gg, 'circle', { cx: s * 28, cy: -22, r: 6, fill: '#fff' }); }); K.rr(gg, -4, -36, 8, 74, 4, '#5c3d00'); return gg; }
    var bf = g(c1); at(bf, 0, -14); bfly(bf); var bfx = axis(bf, PUR, 2.5), bff = foldCopy(bf, [0, -50], [0, 50], bfly, 1, .85);
    /* ۲) نیمساز */
    var c2 = tcard('#fff4e6', ORA, 'نیمساز'), V2 = [-52, 30], R2a = [52, 30], R2b = pol(V2, 105, 64), R2m = pol(V2, 100, 32);
    S(c2, 'path', { d: 'M' + f2(R2a) + ' L' + f2(V2) + ' L' + f2(R2b), fill: 'none', stroke: INK, 'stroke-width': 3.5, 'stroke-linecap': 'round' });
    var b2 = sgm(c2, ORA, 3, '7 5'), a2a = ang(c2, { col: PNK, r: 34, fo: .3 }), a2b = ang(c2, { col: PNK, r: 42, fo: .3 });
    /* ۳) مثلث ۱۸۰ */
    var c3 = tcard('#e7f5ff', BLUE, 'مثلث ۱۸۰°'), TR3 = [[-55, 32], [55, 32], [5, -52]];
    S(c3, 'path', { d: pathL(TR3, true), fill: '#fff', stroke: BLUE, 'stroke-width': 3.5, 'stroke-linejoin': 'round' });
    var a3 = [GRN, ORA, PNK].map(function (col) { return ang(c3, { col: col, r: 18, fo: .45 }); });
    /* ۴) چهارضلعی ۳۶۰ */
    var c4 = tcard('#ebfbee', GRN, 'چهارضلعی ۳۶۰°'), Q4 = [[-50, -40], [45, -50], [55, 34], [-58, 28]];
    S(c4, 'path', { d: pathL(Q4, true), fill: '#fff', stroke: GRN, 'stroke-width': 3.5, 'stroke-linejoin': 'round' });
    var d4 = sgm(c4, INK, 2.5, '6 4'), t4a = poly(c4, 'none', 'rgba(255,212,59,.55)', 0), t4b = poly(c4, 'none', 'rgba(116,192,252,.5)', 0);
    /* معما و ذره‌بین */
    var mg = mgrid(sv, 250, 300, 62), lensC = g(sv);
    S(lensC, 'circle', { r: 58, fill: 'rgba(165,216,255,.45)', stroke: '#495057', 'stroke-width': 9 }); K.rr(lensC, 52, -9, 80, 18, 8, '#7950f2'); S(lensC, 'path', { d: 'M-30 -22 Q-20 -38 0 -40', fill: 'none', stroke: '#fff', 'stroke-width': 6, 'stroke-linecap': 'round' }); at(lensC, 0, 0, 1, 30);
    var boy = K.kid(sv, sv, 150, 300, { s: .85, shirt: '#2f9e44' }), girl = K.kid(sv, sv, 610, 300, { s: .85, girl: 1, shirt: '#1c7ed6', ph: 1.3 });
    var note = K.card(sv, sv, 330, 120, { fill: '#fff9db', stroke: '#fab005' });
    T(note, 0, -22, 'اول خودت فکر کن', { size: 26, w: 900, raw: true }); T(note, 0, 26, 'جوابت را بنویس، بعد «ادامه»', { size: 24, fill: C.green, w: 900, raw: true });
    var bs = K.burst(sv, 18);
    return function (t, P, x) {
      var p = PPf(P, W); bd.set(x.clk);
      var sh = P(1, 0, 1.1); art.set(1 - sh, t);
      pop(rib, 380, 372, P(0, .1, .8) * (1 - sh)); pop(chp, 380, 436, P(0, .3, .7) * (1 - sh));
      var o1 = 1 - p(2, 0, .6);
      [[c1, 'تقارن'], [c2, 'نیمساز'], [c3, 'مثلث'], [c4, 'چهارضلعی']].forEach(function (q, k) { pop(q[0], 128 + k * 168, 270, p(1, q[1], .6) * o1); });
      bfx.set(p(1, 'تقارن', 1, .04), [0, -50], [0, 50]);
      var fu = p(1, 'نیمساز', 1.2) * (1 - p(1, 'مثلث', 1)); bff.set(cl(fu * 3), fu);
      b2.set(p(1, 'نیمساز', 1, .03), V2, R2m); a2a.set(p(1, 'نیمساز', .8, .06), V2, R2a, R2m); a2b.set(p(1, 'نیمساز', .8, .08), V2, R2m, R2b);
      [[0, 1, 2], [1, 2, 0], [2, 0, 1]].forEach(function (q, k) { a3[k].set(p(1, 'مثلث', .7, .02 + k * .02), TR3[q[0]], TR3[q[1]], TR3[q[2]]); });
      d4.set(p(1, 'چهارضلعی', 1, .02), Q4[0], Q4[2]); t4a.set(p(1, 'چهارضلعی', .6, .05), [Q4[0], Q4[1], Q4[2]], p(1, 'چهارضلعی', .6, .05)); t4b.set(p(1, 'چهارضلعی', .6, .07), [Q4[0], Q4[2], Q4[3]], p(1, 'چهارضلعی', .6, .07));
      var o2 = 1 - p(3, 0, .6);
      mg.set(p(2, 'چوب‌کبریتی', 1.4) * o2); if (o2 <= 0) op(mg.g, 0);
      pop(lensC, 520, 300, p(2, 'ذره‌بین', .7) * o2);
      var kd = p(3, 0, .8); op(boy.g, kd); op(girl.g, kd); boy.set(x.clk, { arm: 140 + Math.sin(x.clk * 5) * 18 }); girl.set(x.clk, { arm2: -140 + Math.sin(x.clk * 5 + 1) * 18 });
      pop(note, 380, 300, p(3, .15, .7));
      bAt(bs, 520, 300, t, x, 2, W(2, 'جادویی'));
    };
  };

  /* ───────── ص۱۲۴ فرهنگ نوشتن ۱: بنای متقارن (تا کردن روی خط وسط) ───────── */
  A.bana = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['بنای تاریخی متقارن', 0, W(0, 'بنای تاریخی')], ['به کمک معلم', 0, W(0, 'به کمک')]], gap: 280 }), L = Q.layer;
    var X0 = 290, fac = g(L); drawFacade(fac, X0); op(fac, 0);
    var ax = axis(L, PUR, 4), pen = pencilE(L), fc = foldCopy(L, [X0, 90], [X0, 450], function (pp) { drawFacade(pp, X0); }, 1, .8);
    var hA = halo(L, GOLD, 9), hW = halo(L, PNK, 7), hM = halo(L, ORA, 7);
    var dW = [sgm(L, PNK, 3), sgm(L, PNK, 3)], tW = [tks(L, PNK), tks(L, PNK)], dM = [sgm(L, ORA, 3), sgm(L, ORA, 3)], tM = [tks(L, ORA), tks(L, ORA)];
    var ok = tick(L, .9);
    var NM = [['گنبد قابوس', 'گنبد قابوس'], ['نقش جهان', 'نقش جهان'], ['سی و سه پل', 'سی و سه پل'], ['گنبد سلطانیه', 'سلطانیه'], ['برج آزادی', 'برج آزادی'], ['امیرچخماق', 'امیرچخماق']];
    var nc = NM.map(function (q, k) { return pc(sv, L, q[0], [TEAL, BLUE, ORA, PUR, PNK, GRN][k], '#fff', 17); });
    var cS = pc(sv, L, 'هر جزء ← قرینه‌اش آن طرف', PNK, '#fff0f6', 16), cA = pc(sv, L, 'دو طرف خط وسط: قرینهٔ هم', GRN, '#ebfbee', 17);
    var thk = think(sv, L), bs = K.burst(L, 16);
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x);
      op(fac, p(1, 0, .8));
      var aA = p(1, 'یک خط عمودی', 1.4); ax.set(aA, [X0, 92], [X0, 448]); penAt(pen, [X0, lerp(92, 448, eio(aA))], aA > 0 && aA < 1 ? 1 : 0);
      var fu = foldU(p, 1, 'تا کنیم', 1.6), fo = 1 - p(2, 0, .8); fc.set(cl(p(1, 'نیمهٔ چپ', .4)) * fo, fu);
      pop(ok, X0 + 120, 120, p(1, 'باید درست', .5) * fo);
      haloSet(hA, archD(X0 - 27, X0 + 27, 430, 262), glow(p(2, 'طاق وسط', 1.8)));
      var aw = glow(p(2, 'دو پنجرهٔ', 1.8)) + p(2, 'به یک فاصله', .6) * (1 - p(3, 0, .6)) * .6;
      haloSet(hW, archD(X0 - 122, X0 - 88, 386, 306) + archD(X0 + 88, X0 + 122, 386, 306), aw);
      var am = glow(p(2, 'دو مناره', 1.8)) + p(2, 'به یک فاصله', .6) * (1 - p(3, 0, .6)) * .6;
      haloSet(hM, rectD(X0 - 75, 112, X0 - 57, 430) + rectD(X0 + 57, 112, X0 + 75, 430), am);
      var ad = p(2, 'به یک فاصله', .9), od = 1 - p(3, 0, .6);
      [-1, 1].forEach(function (sg, k) {
        dW[k].set(ad, [X0, 400], [X0 + sg * 105, 400], od); tW[k].set(ad * od, [X0, 400], [X0 + sg * 105, 400], 1);
        dM[k].set(ad, [X0, 205], [X0 + sg * 66, 205], od); tM[k].set(ad * od, [X0, 205], [X0 + sg * 66, 205], 2);
      });
      chipAt(cS, 600, 300, p(2, 'یک اندازه', .5), p(3, 0, .5));
      nc.forEach(function (c, k) { chipAt(c, 610, 140 + k * 50, p(3, NM[k][1], .5)); });
      ax.g.setAttribute('stroke-width', (4 + 4 * glow(p(4, 'یک خط تقارن', 1.8))).toFixed(1));
      chipAt(cA, 290, 478, p(4, 'قرینهٔ هم', .6));
      thk(x, sh, 600, 300);
      bAt(bs, X0, 300, t, x, 4, W(4, 'قرینهٔ هم'));
    };
  };

  /* ───────── فرهنگ نوشتن ۲: مجموع زاویه‌های مثلث (نقاله، بریدن گوشه‌ها) ───────── */
  A.tri = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['مجموع زاویه‌های مثلث', 0, W(0, 'مجموع')], ['روش خود را توضیح دهید', 0, W(0, 'روش خود')]], gap: 300 }), L = Q.layer;
    var B0 = [120, 420], B1 = [370, 420], AP = inter(B0, pol(B0, 100, 60), B1, pol(B1, 100, 110)), TR = [B0, B1, AP];
    var tri = poly(L, INK, '#fff', 4);
    /* سه گوشه: [رأس، به سوی، به سوی، رنگ، اندازه] */
    var CN = [[B0, B1, AP, GRN, 60], [B1, AP, B0, ORA, 70], [AP, B0, B1, PNK, 50]];
    var ag = CN.map(function (c) { return ang(L, { col: c[3], r: 40, fo: .3, txt: c[4] + '°' }); });
    var pr = protE(L, 70), PR = CN.map(function (c) { return protRot(c[0], c[1], c[2]); });
    var O = [585, 438], TG = [120, 0, 70];   /* جای گوشه‌ها کنار هم: سبز ۱۲۰ تا ۱۸۰، نارنجی ۰ تا ۷۰، صورتی ۷۰ تا ۱۲۰ */
    var pcs = CN.map(function (c) { var e = g(L), s = span(c[0], c[1], c[2]); S(e, 'path', { d: wedge(c[0], 66, s[0], s[1]), fill: c[3], opacity: .8, stroke: '#fff', 'stroke-width': 2 }); T(e, pol(c[0], 44, s[0] + s[1] / 2)[0], pol(c[0], 44, s[0] + s[1] / 2)[1], c[4] + '°', { size: 15, w: 900, fill: '#fff', ltr: true }); op(e, 0); return { e: e, s: s }; });
    var cuts = CN.map(function () { return S(L, 'path', { fill: 'none', stroke: RED, 'stroke-width': 2.5, 'stroke-dasharray': '6 5', opacity: 0 }); });
    var sc = scisE(L), base = sgm(L, INK, 4), semi = S(L, 'path', { fill: 'none', stroke: GOLD, 'stroke-width': 6, 'stroke-linecap': 'round', opacity: 0 }), dO = dotE(L, RED, 6);
    var c1 = eqc(sv, L, '60° + 70° + 50° = 180°', BLUE, 18), c2 = pc(sv, L, 'سه گوشه کنار هم ← خط راست', ORA, '#fff4e6', 16), c3 = eqc(sv, L, '= 180°', RED, 20);
    var thk = think(sv, L), bs = K.burst(L, 16);
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x);
      tri.set(p(1, 0, 1), TR);
      /* نقاله: اول روی رأس چپ، بعد رأس‌به‌رأس می‌رود */
      var m1 = p(2, 'هفتاد', .9), m2 = p(2, 'پنجاه', .9), pv = m2 > 0 ? l2(B1, AP, eio(m2)) : l2(B0, B1, eio(m1));
      var prr = m2 > 0 ? lerpAng(PR[1], PR[2], m2) : lerpAng(PR[0], PR[1], m1);
      protAt(pr, pv, prr, p(1, 'نقاله', .8) * (1 - p(2, 'شصت و هفتاد', .6)));
      var fd3 = 1 - p(3, 'سه گوشهٔ', .6) * .7;
      ag[0].set(p(1, 'عددی', 1), B0, B1, AP, fd3); ag[1].set(p(2, 'هفتاد', .8, .03), B1, AP, B0, fd3); ag[2].set(p(2, 'پنجاه', .8, .03), AP, B0, B1, fd3);
      wb(c1, 585, 150, p(2, 'شصت و هفتاد', 2.2), 1 - p(5, 0, .6) * .4);
      /* بریدن */
      CN.forEach(function (c, k) {
        var s = pcs[k].s, cutA = p(3, 'با قیچی', .6, k * .05);
        haloSet(cuts[k], pathL(arcPts(c[0], 66, s[0], s[1])), cutA * (1 - p(3, 'رأس‌هایشان', .5)));
        var mvk = eio(p(3, 'کنار هم می‌چینیم', 1.6, k * .02)), q = l2(c[0], O, mvk);
        rotTo(pcs[k].e, c[0], q, (TG[k] - s[0]) * mvk); op(pcs[k].e, cl(p(3, 'با قیچی', .6, k * .05 + .03) * 2));
      });
      var sa = p(3, 'با قیچی', .5), ci = 0; for (var k = 0; k < 3; k++) if (p(3, 'با قیچی', .05, k * .05) > 0) ci = k;
      var spn = pcs[ci].s, sp = pol(CN[ci][0], 66, spn[0] + spn[1] / 2); at(sc, sp[0], sp[1], 1, 20 * Math.sin(x.clk * 14)); op(sc, sa * (1 - p(3, 'رأس‌هایشان', .5)));
      base.set(p(3, 'روی یک نقطه', 1), [O[0] - 120, O[1]], [O[0] + 120, O[1]]); dotAt(dO, O, p(3, 'روی یک نقطه', .5));
      var sm = p(4, 'یک خط راست', 1.2); haloSet(semi, pathL(arcPts(O, 84, 0, 180 * eio(sm))), sm);
      base.g.setAttribute('stroke-width', (4 + 4 * glow(p(4, 'یک خط راست', 1.6))).toFixed(1));
      chipAt(c2, 585, 205, p(4, 'یک خط راست', .5)); wb(c3, O[0], O[1] - 108, p(4, 'صد و هشتاد', 1));
      thk(x, sh, 600, 300);
      bAt(bs, O[0], O[1] - 40, t, x, 5, W(5, 'صد و هشتاد'));
    };
  };

  /* ───────── فرهنگ نوشتن ۳: مجموع زاویه‌های چهارضلعی (قطر ← دو مثلث) ───────── */
  A.quad = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['مجموع زاویه‌های چهارضلعی', 0, W(0, 'مجموع')], ['روش خود را توضیح دهید', 0, W(0, 'روش خود')]], gap: 310 }), L = Q.layer;
    var QQ = [[110, 175], [370, 150], [420, 400], [90, 380]];
    var q = poly(L, INK, '#fff', 4), tA = poly(L, 'none', 'rgba(255,212,59,.5)', 0), tB = poly(L, 'none', 'rgba(116,192,252,.45)', 0);
    var dg = sgm(L, INK, 3.5, '9 6'), rul = mrul(L, 34, 9), pen = pencilE(L);
    /* زاویه‌های دو مثلث: بالا (۰،۱،۲) زرد و پایین (۰،۲،۳) آبی */
    var aT = [ang(L, { col: '#f08c00', r: 30, fo: .4 }), ang(L, { col: '#f08c00', r: 30, fo: .4 }), ang(L, { col: '#f08c00', r: 30, fo: .4 })];
    var aB = [ang(L, { col: BLUE, r: 38, fo: .35 }), ang(L, { col: BLUE, r: 38, fo: .35 }), ang(L, { col: BLUE, r: 38, fo: .35 })];
    var l1 = nl(L, '180°', '#e67700', 22), l2b = nl(L, '180°', BLUE, 22);
    var cl0 = [0, 1, 2, 3].map(function () { return halo(L, PNK, 6); });
    /* چهار گوشه دور یک نقطه */
    var O = [600, 335], cols = [GRN, ORA, PUR, SKY], spans = QQ.map(function (v, k) { return span(v, QQ[(k + 1) % 4], QQ[(k + 3) % 4]); }), cum = 0;
    var pcs = QQ.map(function (v, k) { var e = g(L), s = spans[k]; S(e, 'path', { d: wedge(v, 54, s[0], s[1]), fill: cols[k], opacity: .82, stroke: '#fff', 'stroke-width': 2 }); op(e, 0); var tg = cum; cum += s[1]; return { e: e, s: s, tg: tg }; });
    var dO = dotE(L, RED, 6), ring = S(L, 'path', { fill: 'none', stroke: GOLD, 'stroke-width': 5, opacity: 0 });
    var c1 = pc(sv, L, 'یک قطر ← دو مثلث', INK, '#fff', 16), c2 = eqc(sv, L, '180° + 180° = 360°', RED, 18), c3 = pc(sv, L, 'یک دور کامل = ۳۶۰°', GRN, '#ebfbee', 16);
    var thk = think(sv, L), bs = K.burst(L, 16);
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x);
      q.set(p(1, 0, 1), QQ);
      var ru = p(1, 'با خط‌کش', .8), ro = p(1, 'این پاره‌خط', .6);
      rul.place(ru, QQ[0], svgA(QQ[0], QQ[2]), ro);
      var dA = p(1, 'وصل می‌کنیم', 1.3); dg.set(dA, QQ[0], QQ[2]); penAt(pen, l2(QQ[0], QQ[2], eio(dA)), dA > 0 && dA < 1 ? 1 : 0);
      chipAt(c1, 600, 140, p(1, 'دو مثلث', .5));
      tA.set(p(1, 'دو مثلث', .6), [QQ[0], QQ[1], QQ[2]], p(1, 'دو مثلث', .6)); tB.set(p(1, 'دو مثلث', .6, .03), [QQ[0], QQ[2], QQ[3]], p(1, 'دو مثلث', .6, .03));
      var fa1 = 1 - p(4, 'چهار گوشه', .6) * .6;
      [[0, 1, 2], [1, 2, 0], [2, 0, 1]].forEach(function (z, k) { aT[k].set(p(2, 'مثلث بالا', .7, k * .03), QQ[[0, 1, 2][z[0]]], QQ[[0, 1, 2][z[1]]], QQ[[0, 1, 2][z[2]]], fa1); });
      [[0, 1, 2], [1, 2, 0], [2, 0, 1]].forEach(function (z, k) { aB[k].set(p(2, 'مثلث پایین', .7, k * .03), QQ[[0, 2, 3][z[0]]], QQ[[0, 2, 3][z[1]]], QQ[[0, 2, 3][z[2]]], fa1); });
      /* دو زاویه‌ای که قطر دو تکه کرده: هالهٔ صورتی دور هر دو تکه */
      [0, 2].forEach(function (v, j) { var s = spans[v]; haloSet(cl0[j], pathL(arcPts(QQ[v], 46, s[0], s[1])), glow(p(2, 'دو تکه', 2, j * .02)) + glow(p(2, 'همان زاویه', 1.6))); });
      var m1 = [(QQ[0][0] + QQ[1][0] + QQ[2][0]) / 3, (QQ[0][1] + QQ[1][1] + QQ[2][1]) / 3], m2 = [(QQ[0][0] + QQ[2][0] + QQ[3][0]) / 3, (QQ[0][1] + QQ[2][1] + QQ[3][1]) / 3];
      pop(l1, m1[0], m1[1], p(3, 'صد و هشتاد', .5)); pop(l2b, m2[0], m2[1], p(3, 'به اضافهٔ', .5));
      wb(c2, 600, 195, p(3, 'صد و هشتاد', 2.4));
      QQ.forEach(function (v, k) { var it = pcs[k], mv = eio(p(4, 'دور یک نقطه', 1.6, k * .025)); rotTo(it.e, v, l2(v, O, mv), (it.tg - it.s[0]) * mv); op(it.e, p(4, 'می‌بُریم', .5, k * .02)); });
      dotAt(dO, O, p(4, 'دور یک نقطه', .5)); var rg = p(4, 'یک دور کامل', 1.4); haloSet(ring, pathL(arcPts(O, 64, 0, 359.9 * eio(rg))), rg);
      chipAt(c3, 600, 250, p(4, 'یک دور کامل', .5));
      thk(x, sh, 600, 300);
      bAt(bs, O[0], O[1], t, x, 4, W(4, 'سیصد و شصت'));
    };
  };

  /* ───────── تمرین ۱: تعداد خط‌های تقارن (فرش، برج آزادی، گل) ───────── */
  A.count = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['تعداد خط‌های تقارن؟', 0, W(0, 'جاهای خالی')], ['نمونه: فرش ← بیش از یکی', 0, W(0, 'برای فرش')]], gap: 300 }), L = Q.layer;
    var XC = 125, YC = 268, XT = 380, XF = 630, YF = 268;
    var cp = g(L); drawCarpet(cp, XC, YC); op(cp, 0);
    var tw = g(L); drawTower(tw, XT); op(tw, 0);
    var fl = g(L); drawFlower(fl, XF, YF); op(fl, 0);
    var cV = axis(L), cH = axis(L), tV = axis(L), tH = axis(L, RED), fV = axis(L), fH = axis(L);
    var fcV = foldCopy(L, [XC, 150], [XC, 390], function (pp) { drawCarpet(pp, XC, YC); }, 1), fcH = foldCopy(L, [XC - 95, YC], [XC + 95, YC], function (pp) { drawCarpet(pp, XC, YC); }, -1);
    var ftV = foldCopy(L, [XT, 140], [XT, 415], function (pp) { drawTower(pp, XT); }, 1), ftH = foldCopy(L, [XT - 100, 283], [XT + 100, 283], function (pp) { drawTower(pp, XT); }, -1, .7);
    var ffV = foldCopy(L, [XF, 155], [XF, 380], function (pp) { drawFlower(pp, XF, YF); }, 1), ffH = foldCopy(L, [XF - 100, YF], [XF + 100, YF], function (pp) { drawFlower(pp, XF, YF); }, -1);
    var okC = tick(L, .7), okC2 = tick(L, .7), okT = tick(L, .7), noT = cross(L, .8), okF = tick(L, .7), okF2 = tick(L, .7);
    var a1 = pc(sv, L, 'بیش از یکی', INK, '#fff9db', 17), a2 = pc(sv, L, 'یکی', PNK, '#fff0f6', 19), a3 = pc(sv, L, 'بیش از یکی', GRN, '#ebfbee', 18), sm = pc(sv, L, 'نمونه', '#868e96', '#f1f3f5', 13);
    var thk = think(sv, L), bs = K.burst(L, 16);
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x);
      op(cp, p(1, 0, .6)); op(tw, p(1, 0, .6, .03)); op(fl, p(1, 0, .6, .06));
      chipAt(a1, XC, 440, p(1, 0, .6)); chipAt(sm, XC, 405, p(1, 0, .6));
      /* فرش: عمودی، بعد افقی */
      var o1 = 1 - p(2, 0, .6) * .65;
      cV.set(p(1, 'خط عمودی', 1), [XC, 150], [XC, 390], o1); var u1 = foldU(p, 1, 'تا کنیم', 1.3), x1 = 1 - p(1, 'روی خط افقی', .5); fcV.set(cl(p(1, 'تا کنیم', .3)) * x1, u1); pop(okC, XC + 62, 140, p(1, 'روی هم', .5) * x1);
      cH.set(p(1, 'روی خط افقی', 1), [XC - 95, YC], [XC + 95, YC], o1); var u2 = foldU(p, 1, 'همین‌طور', 1.3), x2 = 1 - p(2, 0, .5); fcH.set(cl(p(1, 'همین‌طور', .3)) * x2, u2); pop(okC2, XC + 62, 140, p(1, 'پس فرش', .5) * x2);
      /* برج: عمودی جور، افقی جور نه */
      var o2 = 1 - p(4, 0, .6) * .65;
      tV.set(p(2, 'خط عمودیِ وسط', 1), [XT, 140], [XT, 415], o2); var u3 = foldU(p, 2, 'دو نیمهٔ قرینه', 1.3), x3 = 1 - p(3, 0, .5); ftV.set(cl(p(2, 'دو نیمهٔ قرینه', .3)) * x3, u3); pop(okT, XT + 70, 150, p(2, 'مثل هم‌اند', .5) * x3);
      tH.set(p(3, 'روی یک خط افقی', 1), [XT - 100, 283], [XT + 100, 283], (1 - p(3, 'پس برج', .5) * .7) * o2); var u4 = foldU(p, 3, 'تا کنیم', 1.5), x4 = 1 - p(4, 0, .5); ftH.set(cl(p(3, 'تا کنیم', .3)) * x4, u4); pop(noT, XT + 80, 300, p(3, 'جور نمی‌شوند', .5) * x4);
      chipAt(a2, XT, 440, p(3, 'فقط یک', .6));
      /* گل: عمودی و افقی */
      fV.set(p(4, 'خط عمودی', 1), [XF, 155], [XF, 380]); var u5 = foldU(p, 4, 'گلبرگ چپ', 1.3), x5 = 1 - p(4, 'خط افقی', .5); ffV.set(cl(p(4, 'گلبرگ چپ', .3)) * x5, u5); pop(okF, XF + 62, 150, p(4, 'گلبرگ راست', .5) * x5);
      fH.set(p(4, 'خط افقی', 1), [XF - 100, YF], [XF + 100, YF]); var u6 = foldU(p, 4, 'گلبرگ بالا', 1.3), x6 = 1 - p(5, 0, .5); ffH.set(cl(p(4, 'گلبرگ بالا', .3)) * x6, u6); pop(okF2, XF + 62, 150, p(4, 'گلبرگ پایین', .5) * x6);
      chipAt(a3, XF, 440, p(5, 'بیش از یکی', .6));
      thk(x, sh, 380, 300);
      bAt(bs, XF, 440, t, x, 5, W(5, 'بیش از یکی'));
    };
  };

  /* ───────── تمرین ۲: نیمساز و زاویهٔ ت (حساب روی شکل) ───────── */
  A.bis = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['آ ب نیمساز زاویهٔ آ', 0, W(0, 'نیمساز')], ['زاویهٔ ت = ؟', 0, W(0, 'اندازهٔ زاویهٔ ت')]], gap: 280 }), L = Q.layer;
    var Pp = [80, 410], B = [220, 410], Tt = [360, 410], Aa = [220, 210], E = [455, 410];
    var tri = poly(L, '#1c7ed6', 'none', 4), ext = sgm(L, '#1c7ed6', 4), sml = poly(L, 'none', 'rgba(255,212,59,.45)', 0), big = halo(L, GOLD, 10), str = halo(L, GOLD, 12);
    var ab = ray(L, INK, 3, '8 6'), rB = rtm(L, INK);
    var nA = nm(L, 'آ', PNK), nB = nm(L, 'ب', PNK), nP = nm(L, 'پ', PNK), nT = nm(L, 'ت', PNK);
    var aP = ang(L, { col: INK, r: 42, fo: .12, txt: '55°' }), aQ = ang(L, { col: RED, r: 34, fo: .15, txt: '؟' });
    var aA1 = ang(L, { col: ORA, r: 52, fo: .35, txt: '35°' }), aA2g = g(L), aA2 = ang(aA2g, { col: ORA, r: 52, fo: .35 }), lA2 = nl(L, '35°', ORA, 18);
    var aT = ang(L, { col: GRN, r: 42, fo: .3, txt: '55°' }), semi = S(L, 'path', { fill: 'none', stroke: PUR, 'stroke-width': 3, 'stroke-dasharray': '5 4', opacity: 0 });
    var fh = foldCopy(L, [220, 180], [220, 440], function (pp) { S(pp, 'path', { d: pathL([Aa, Pp, B], true), fill: 'rgba(255,212,59,.55)', stroke: '#f08c00', 'stroke-width': 3 }); }, 1, .9);
    var c1 = eqc(sv, L, '180 − (90 + 55) = 35°', ORA, 17), c2 = eqc(sv, L, '35 + 35 = 70°', ORA, 17), c3 = eqc(sv, L, '180 − (70 + 55) = 55°', GRN, 17), c4 = eqc(sv, L, '180 − 55 = 125°', RED, 19);
    var thk = think(sv, L), bs = K.burst(L, 16);
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x);
      tri.set(p(1, 0, 1.2), [Aa, Pp, Tt]); ext.set(p(1, 0, 1, .02), Tt, E);
      nmAt(nA, Aa, 0, -24, p(1, 0, .6)); nmAt(nP, Pp, -16, 18, p(1, 0, .6)); nmAt(nT, Tt, 4, 24, p(1, 0, .6)); nmAt(nB, B, -14, 26, p(1, 0, .6));
      ab.set(p(1, 'نیم‌خط', 1), Aa, [220, 448]);
      aP.set(p(1, 'پنجاه و پنج', .8), Pp, Tt, Aa); rB.set(p(1, 'عمود', .6), B, Aa, Pp, 15);
      aQ.set(p(1, 'علامت سؤال', .8), Tt, E, Aa, 1, p(5, 'صد و بیست و پنج درجه', .3) > .5 ? '125°' : '؟', 30);
      sml.set(p(2, 'مثلث کوچکِ', .6), [Aa, B, Pp], p(2, 'مثلث کوچکِ', .6) * (1 - p(4, 0, .6)));
      wb(c1, 600, 150, p(2, 'نود و پنجاه', 3.5));
      aA1.set(p(2, 'نیمهٔ چپ', .8), Aa, Pp, B);
      /* نیمهٔ راست: کمانِ چپ روی نیمساز برمی‌گردد */
      var fu = eio(p(3, 'دو قسمت مساوی', 1.4)); aA2.set(fu > 0 ? 1 : 0, Aa, B, Tt); if (fu > 0) flipL(aA2g, 220, 210, 90, 1 - fu); var lq = pol(Aa, 76, 287.5); pop(lA2, lq[0], lq[1], p(3, 'نیمهٔ راست', .5));
      wb(c2, 600, 205, p(3, 'کل زاویهٔ آ', 2));
      haloSet(big, pathL([Aa, Pp, Tt], true), glow(p(4, 'مثلث بزرگِ', 1.8)));
      wb(c3, 600, 260, p(4, 'هفتاد و پنجاه', 3.6));
      aT.set(p(4, 'زاویهٔ داخلی ت', .8), Tt, Pp, Aa);
      var fv = foldU(p, 4, 'خط تقارن', 1.5); fh.set(cl(p(4, 'خط تقارن', .3)) * (1 - p(5, 0, .6)), fv);
      haloSet(str, 'M' + f2(Pp) + ' L' + f2(E), glow(p(5, 'روی یک خط راست', 2)) * .7);
      var sm2 = p(5, 'صد و هشتاد درجه می‌شوند', 1.2); haloSet(semi, pathL(arcPts(Tt, 60, 0, 180 * eio(sm2))), sm2 * (1 - p(5, 'صد و بیست و پنج درجه', .6) * .6));
      wb(c4, 600, 315, p(5, 'منهای', 2.2));
      thk(x, sh, 600, 330);
      bAt(bs, Tt[0] + 30, Tt[1] - 30, t, x, 5, W(5, 'صد و بیست و پنج درجه'));
    };
  };

  /* مسیر مداد به نسبت طول (برای چندضلعی‌ای که با dasharray کشیده می‌شود) */
  function alongL(pts, u) {
    var Ls = [], tot = 0, i; for (i = 0; i < pts.length - 1; i++) { var d = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]); Ls.push(d); tot += d; }
    var r = eio(cl(u)) * tot; for (i = 0; i < Ls.length; i++) { if (r <= Ls[i] || i === Ls.length - 1) return l2(pts[i], pts[i + 1], Ls[i] ? cl(r / Ls[i]) : 1); r -= Ls[i]; }
    return pts[pts.length - 1];
  }

  /* ───────── تمرین ۳: باغچهٔ ذوزنقه‌ای (نوار ۳۶۰ درجه) ───────── */
  A.garden = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['باغچهٔ ذوزنقه‌ای', 0, W(0, 'ذوزنقه')], ['یک زاویه = 100°', 0, W(0, 'صد درجه')], ['مجموع سه زاویهٔ دیگر؟', 0, W(0, 'مجموع')]], gap: 245 }), L = Q.layer;
    var BL = [90, 360], BR = [430, 360], TR = [330, 150], TL = [127, 150], G4 = [TL, TR, BR, BL];
    var gd = poly(L, '#c2410c', '#b2f2bb', 7), fl = g(L);
    [[215, 178, '#e64980'], [265, 172, '#fab005'], [370, 288, '#7048e8'], [140, 300, '#fab005'], [180, 250, '#e64980'], [262, 300, '#1c7ed6'], [250, 345, '#e64980'], [315, 345, '#fab005']].forEach(function (f) {
      for (var k = 0; k < 5; k++) { var q = pol([f[0], f[1]], 7, k * 72 + 90); S(fl, 'circle', { cx: q[0].toFixed(1), cy: q[1].toFixed(1), r: 5, fill: f[2] }); } S(fl, 'circle', { cx: f[0], cy: f[1], r: 4, fill: '#fff3bf' });
    }); op(fl, 0);
    var sd = [0, 1, 2, 3].map(function () { return halo(L, GOLD, 12); }), sn = [0, 1, 2, 3].map(function (k) { return nm(L, String(k + 1), '#c2410c', 20); });
    var a100 = ang(L, { col: ORA, r: 36, fo: .4, txt: '100°' }), aO = [0, 1, 2].map(function () { return ang(L, { col: GRN, r: 30, fo: .35, txt: '؟' }); });
    var dg = sgm(L, INK, 3, '8 6'), t1 = nl(L, '180°', INK, 19), t2 = nl(L, '180°', INK, 19);
    /* نوار ۳۶۰ درجه: ۱٫۵ پیکسل برای هر درجه */
    var X0 = 60, X1 = 600, BY = 440, BH = 34, sc = (X1 - X0) / 360;
    var bar = g(L); K.rr(bar, X0, BY - BH / 2, X1 - X0, BH, 8, '#fff', INK, 2.5); T(bar, X1, BY - BH / 2 - 16, '360°', { size: 18, w: 900, fill: INK, ltr: true }); op(bar, 0);
    var s100 = K.rr(L, X0, BY - BH / 2, 0, BH, 8, ORA), s3 = [115.5, 64.5, 80].map(function (v, k) { return K.rr(L, 0, BY - BH / 2, 0, BH, 4, ['#40c057', '#69db7c', '#2f9e44'][k], '#fff', 2); });
    var l100 = nl(L, '100°', ORA, 18), l260 = nl(L, '260°', GRN, 20), q3 = [0, 1, 2].map(function () { return nl(L, '؟', GRN, 18); });
    var fy = K.fly(sv, L, '100°', { size: 18, fill: ORA, stroke: ORA });
    var c1 = pc(sv, L, 'ذوزنقه = چهارضلعی ← ۳۶۰°', INK, '#fff', 16), c2 = eqc(sv, L, '360 − 100 = 260°', GRN, 19);
    var thk = think(sv, L), bs = K.burst(L, 16);
    function wset(e, x0, w) { e.setAttribute('x', x0.toFixed(1)); e.setAttribute('width', Math.max(0, w).toFixed(1)); op(e, w > .5 ? 1 : 0); }
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x);
      gd.set(p(1, 0, 1), G4); op(fl, p(1, 0, .8, .03));
      G4.forEach(function (v, k) { var w = G4[(k + 1) % 4]; haloSet(sd[k], 'M' + f2(v) + ' L' + f2(w), glow(p(1, 'چهار ضلع', 1.2, k * .025)) * .8); var m = mid(v, w), c = [260, 255], dd = [m[0] - c[0], m[1] - c[1]], Lm = Math.hypot(dd[0], dd[1]); nmAt(sn[k], [m[0] + dd[0] / Lm * 22, m[1] + dd[1] / Lm * 22], 0, 0, p(1, 'چهار ضلع', .4, k * .025) * (1 - p(1, 'چهار زاویه', .5))); });
      a100.set(Math.max(p(1, 'چهار زاویه', .8), p(1, 0, .8, .02)), TL, TR, BL);
      [[TR, BR, TL], [BR, BL, TR], [BL, TL, BR]].forEach(function (q, k) { aO[k].set(p(1, 'چهار زاویه', .8, .03 + k * .02), q[0], q[1], q[2], 1, '؟'); });
      var od = 1 - p(2, 0, .6); dg.set(p(1, 'مثل هر', 1), TL, BR, od);
      pop(t1, 335, 240, p(1, 'مثل هر', .5, .03) * od); pop(t2, 200, 318, p(1, 'مثل هر', .5, .05) * od);
      chipAt(c1, 600, 150, p(1, 'سیصد و شصت', .5));
      op(bar, p(2, 'نوار', .6));
      var f1 = p(2, 'صد درجهٔ', 1.2); fy.set(f1 < 1 ? f1 : 0, 182, 224, X0 + 75, BY, 80);
      wset(s100, X0, 150 * eio(p(2, 'مال زاویهٔ', .9)));
      pop(l100, X0 + 75, BY + 34, p(2, 'مال زاویهٔ', .5, .05));
      var gx = X0 + 150, gu = eio(p(3, 'بقیهٔ نوار', 1.6)), tot = 260 * sc * gu, used = 0;
      s3.forEach(function (e, k) { var w = [115.5, 64.5, 80][k] * sc, ww = Math.max(0, Math.min(w, tot - used)); wset(e, gx + used, ww); used += w; });
      var acc = gx; [115.5, 64.5, 80].forEach(function (v, k) { pop(q3[k], acc + v * sc / 2, BY + 34, p(4, 'تک‌تک', .5, k * .03) * (1 - p(4, 'مجموعشان', .5))); acc += v * sc; });
      pop(l260, gx + 130 * sc, BY + 34, p(3, 'دویست و شصت', .5) * (1 - p(4, 'تک‌تک', .4)) + p(4, 'مجموعشان', .5));
      aO.forEach(function (a) { var gw = glow(p(3, 'سه زاویهٔ دیگر', 1.6)) + glow(p(4, 'تک‌تک', 1.6)); a.g.style.filter = gw > .05 ? 'drop-shadow(0 0 ' + (6 * gw).toFixed(1) + 'px #2f9e44)' : ''; });
      wb(c2, 600, 205, p(3, 'سیصد و شصت منهای', 2.6));
      thk(x, sh, 600, 300);
      bAt(bs, gx + 130 * sc, BY, t, x, 4, W(4, 'دویست و شصت'));
    };
  };

  /* ───────── تمرین ۴: خط‌های تقارن شش شکل (تا کردن هر شکل) ───────── */
  A.six = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['شکل‌هایی که خط تقارن دارند', 0, W(0, 'شکل‌هایی')], ['همهٔ خط‌ها را رسم کنید', 0, W(0, 'همهٔ خط‌های')]], gap: 300 }), L = Q.layer;
    function sh2(c, pts) { return pts.map(function (v) { return [c[0] + v[0], c[1] + v[1]]; }); }
    var CC = [[120, 205], [300, 205], [480, 205], [120, 378], [300, 378], [480, 378]];
    var SH = [
      { pts: [[-55, -55], [55, -55], [55, 55], [-55, 55]], col: '#2b8a3e', fill: '#8ce99a', ln: [[[0, -75], [0, 75]], [[-75, 0], [75, 0]], [[-70, -70], [70, 70]], [[70, -70], [-70, 70]]] },
      { pts: [[-55, 55], [55, 55], [-55, -55]], col: '#c2255c', fill: '#fcc2d7', ln: [[[-72, 72], [22, -22]]] },
      { pts: [[-18, -58], [18, -58], [18, -18], [58, -18], [58, 18], [18, 18], [18, 58], [-18, 58], [-18, 18], [-58, 18], [-58, -18], [-18, -18]], col: '#a61e4d', fill: '#e64980', ln: [[[0, -75], [0, 75]], [[-75, 0], [75, 0]], [[-62, -62], [62, 62]], [[62, -62], [-62, 62]]] },
      { pts: [[-66, 10], [0, -48], [66, 10], [44, 56], [-44, 56]], col: '#d9480f', fill: '#ffa94d', ln: [[[0, -66], [0, 72]]] },
      { pts: [[-58, -42], [18, -42], [60, 50], [-58, 50]], col: '#5f3dc4', fill: '#b197fc', ln: [[[1, -62], [1, 70]]] },
      { pts: [[-52, -28], [40, -56], [62, 44], [-36, 52]], col: '#1864ab', fill: '#74c0fc', ln: [[[-52, -28], [62, 44]]] }
    ];
    var bg = CC.map(function (c) { var e = K.rr(L, c[0] - 84, c[1] - 80, 168, 160, 16, '#fff9db', '#fab005', 2.5); op(e, 0); return e; });
    var shp2 = SH.map(function (s, k) { var e = S(L, 'path', { d: pathL(sh2(CC[k], s.pts), true), fill: s.fill, stroke: s.col, 'stroke-width': 3, 'stroke-linejoin': 'round' }); op(e, 0); return e; });
    var lines = SH.map(function (s, k) { return s.ln.map(function () { return axis(L, k >= 4 ? RED : PUR, 3); }); });
    function fc(k, li, side) { var s = SH[k], c = CC[k], a = sh2(c, [s.ln[li][0]])[0], b = sh2(c, [s.ln[li][1]])[0]; return foldCopy(L, a, b, function (pp) { S(pp, 'path', { d: pathL(sh2(c, s.pts), true), fill: s.fill, stroke: s.col, 'stroke-width': 3, 'stroke-linejoin': 'round' }); }, side, .8); }
    var F = { sqV: fc(0, 0, 1), sqD: fc(0, 2, 1), tri: fc(1, 0, 1), plV: fc(2, 0, 1), plD: fc(2, 2, -1), pen: fc(3, 0, 1), trp: fc(4, 0, 1), blu: fc(5, 0, 1) };
    var rT = rtm(L, INK), tT = [tks(L, INK), tks(L, INK)];
    var cnt = ['۴ خط', '۱ خط', '۴ خط', '۱ خط', 'ندارد', 'ندارد'].map(function (s, k) { return pc(sv, L, s, k >= 4 ? RED : GRN, k >= 4 ? '#fff5f5' : '#ebfbee', 16); });
    var no1 = cross(L, .65), no2 = cross(L, .65), ok = [0, 1, 2, 3].map(function () { return tick(L, .6); });
    var thk = think(sv, L), bs = K.burst(L, 16);
    function LP(k, li) { var s = SH[k], c = CC[k]; return [[c[0] + s.ln[li][0][0], c[1] + s.ln[li][0][1]], [c[0] + s.ln[li][1][0], c[1] + s.ln[li][1][1]]]; }
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x);
      shp2.forEach(function (e, k) { op(e, p(1, 0, .5, k * .015)); });
      for (var k = 0; k < 6; k++) { var si = k < 4 ? k + 1 : 5; op(bg[k], p(si, 0, .5) * (1 - p(si + 1, 0, .5)) * .9); }
      var fsq = 1 - p(2, 0, .6) * .55, ftr = 1 - p(3, 0, .6) * .55, fpl = 1 - p(4, 0, .6) * .55, fpe = 1 - p(5, 0, .6) * .55;
      /* مربع */
      var l = LP(0, 0); lines[0][0].set(p(1, 'خط عمودی', 1), l[0], l[1], fsq); l = LP(0, 1); lines[0][1].set(p(1, 'خط افقی', 1), l[0], l[1], fsq);
      l = LP(0, 2); lines[0][2].set(p(1, 'دو قطرش', 1), l[0], l[1], fsq); l = LP(0, 3); lines[0][3].set(p(1, 'دو قطرش', 1, .02), l[0], l[1], fsq);
      F.sqV.set(cl(p(1, 'دو مستطیل', .3)) * (1 - p(1, 'دو قطرش', .5)), foldU(p, 1, 'دو مستطیل', 1.2));
      F.sqD.set(cl(p(1, 'دو مثلث', .3)) * (1 - p(2, 0, .5)), foldU(p, 1, 'دو مثلث', 1.2));
      chipAt(cnt[0], CC[0][0], CC[0][1] + 92, p(1, 'چهار خط', .5));
      /* مثلث قائم‌الزاویهٔ متساوی‌الساقین */
      var T0 = sh2(CC[1], SH[1].pts); rT.set(p(2, 'زاویهٔ راست', .6) * ftr, T0[0], T0[1], T0[2], 14);
      tT[0].set(p(2, 'برابرند', .6) * ftr, T0[0], T0[1], 1); tT[1].set(p(2, 'برابرند', .6) * ftr, T0[0], T0[2], 1);
      l = LP(1, 0); lines[1][0].set(p(2, 'نیمساز', 1), l[0], l[1], ftr);
      F.tri.set(cl(p(2, 'یک ضلع را', .3)) * (1 - p(3, 0, .5)), foldU(p, 2, 'یک ضلع را', 1.3));
      pop(ok[0], CC[1][0] + 62, CC[1][1] - 62, p(2, 'می‌اندازد', .5) * (1 - p(3, 0, .5)));
      chipAt(cnt[1], CC[1][0], CC[1][1] + 92, p(2, 'یک خط', .5));
      /* بعلاوه */
      l = LP(2, 0); lines[2][0].set(p(3, 'یک خط عمودی', 1), l[0], l[1], fpl); l = LP(2, 1); lines[2][1].set(p(3, 'یک خط افقی', 1), l[0], l[1], fpl);
      l = LP(2, 2); lines[2][2].set(p(3, 'دو خط مورب', 1), l[0], l[1], fpl); l = LP(2, 3); lines[2][3].set(p(3, 'دو خط مورب', 1, .02), l[0], l[1], fpl);
      F.plV.set(cl(p(3, 'مثل هم', .3)) * (1 - p(3, 'مثل مربع', .5)), foldU(p, 3, 'مثل هم', 1.2));
      F.plD.set(cl(p(3, 'دو خط مورب', .3, .03)) * (1 - p(4, 0, .5)), foldU(p, 3, 'دو خط مورب', 1.2, .03));
      chipAt(cnt[2], CC[2][0], CC[2][1] + 92, p(3, 'چهار خط', .5));
      /* پنج‌ضلعی */
      l = LP(3, 0); lines[3][0].set(p(4, 'فقط خطی', 1), l[0], l[1], fpe);
      F.pen.set(cl(p(4, 'دو نیمهٔ قرینه', .3)) * (1 - p(5, 0, .5)), foldU(p, 4, 'دو نیمهٔ قرینه', 1.3));
      pop(ok[1], CC[3][0] + 66, CC[3][1] - 58, p(4, 'می‌سازد', .5) * (1 - p(5, 0, .5)));
      chipAt(cnt[3], CC[3][0], CC[3][1] + 92, p(4, 'خط دیگری', .5));
      /* ذوزنقهٔ قائم و چهارضلعی آبی: تا کردن جور نمی‌شود */
      l = LP(4, 0); lines[4][0].set(p(5, 'روی هر خطی', .8), l[0], l[1], 1 - p(5, 'پس خط تقارن', .5) * .7);
      F.trp.set(cl(p(5, 'روی هر خطی', .3)), foldU(p, 5, 'روی هر خطی', 1.3));
      pop(no1, CC[4][0] + 62, CC[4][1] - 58, p(5, 'بیرون می‌زند', .5));
      l = LP(5, 0); lines[5][0].set(p(5, 'یک گوشه', .8), l[0], l[1], 1 - p(5, 'پس خط تقارن', .5) * .7);
      F.blu.set(cl(p(5, 'یک گوشه', .3)), foldU(p, 5, 'یک گوشه', 1.3));
      pop(no2, CC[5][0] + 62, CC[5][1] - 58, p(5, 'روی هم نمی‌افتند', .5));
      chipAt(cnt[4], CC[4][0], CC[4][1] + 92, p(5, 'ندارند', .5)); chipAt(cnt[5], CC[5][0], CC[5][1] + 92, p(5, 'ندارند', .5, .02));
      thk(x, sh, 640, 300);
      bAt(bs, 300, 300, t, x, 5, W(5, 'ندارند'));
    };
  };

  /* ───────── تمرین ۵: کدام سه عدد، زاویه‌های یک مثلث‌اند؟ (نوار ۱۸۰ درجه) ───────── */
  A.sums = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['زاویه‌های یک مثلث؟', 0, W(0, 'کدام')]], gap: 260 }), L = Q.layer;
    /* فهرست چهار دسته (به ترتیب دیداری کتاب: از چپ به راست) */
    var RY = [150, 212, 274, 336], RX = 610;
    var rows = RY.map(function (y, k) {
      var c = g(L), r = K.rr(c, -135, -24, 270, 48, 14, '#fff', '#ced4da', 2.5);
      T(c, 112, 0, ['الف)', 'ب)', 'پ)', 'ت)'][k], { size: 19, w: 900, fill: PUR });
      var vals = [['80°', '67.5°', '33.5°'], ['72°', null, null], ['178°', '1°', '1°'], ['90°', '90°', '0°']][k];
      vals.forEach(function (v, j) { if (v) T(c, -88 + j * 70, 0, v, { size: 18, w: 800, fill: INK, ltr: true }); });
      if (k === 1) {
        T(c, -26, 1, '72', { size: 18, w: 800, fill: INK, ltr: true }); T(c, -6, -8, '1', { size: 12, w: 800, ltr: true }); S(c, 'line', { x1: -11, x2: -1, y1: 0, y2: 0, stroke: INK, 'stroke-width': 1.5 }); T(c, -6, 9, '2', { size: 12, w: 800, ltr: true });
        T(c, 52, -9, '71', { size: 14, w: 800, ltr: true }); S(c, 'line', { x1: 42, x2: 62, y1: 0, y2: 0, stroke: INK, 'stroke-width': 1.8 }); T(c, 52, 10, '2', { size: 14, w: 800, ltr: true });
      }
      op(c, 0); return { c: c, r: r, y: y };
    });
    var mk = [xmark(L), vmark(L), vmark(L), xmark(L)];
    /* نوار ۱۸۰ درجه: ۲ پیکسل برای هر درجه */
    var X0 = 60, BY = 160, BH = 30, sc = 2, bar = g(L);
    K.rr(bar, X0, BY - BH / 2, 180 * sc, BH, 6, '#f8f9fa', '#adb5bd', 2); S(bar, 'line', { x1: X0 + 360, x2: X0 + 360, y1: BY - 30, y2: BY + 30, stroke: RED, 'stroke-width': 3, 'stroke-dasharray': '5 4' });
    T(bar, X0 + 360, BY - 42, '180°', { size: 17, w: 900, fill: RED, ltr: true }); op(bar, 0);
    var segs = [0, 1, 2].map(function (k) { return K.rr(L, 0, BY - BH / 2, 0, BH, 3, [GRN, ORA, PNK][k], '#fff', 1.5); }), sl = [0, 1, 2].map(function () { return nl(L, '', '#fff', 14); });
    var VAL = [[80, 67.5, 33.5], [72.5, 35.5, 72], [1, 1, 178], [90, 90, 0]];
    var NE = [['هشتاد،', 'شصت و هفت', 'سی و سه'], ['هفتاد و دو و نیم', 'دو نیم با هم', 'با هفتاد و دو'], ['یک،', 'یک و', 'صد و هفتاد'], ['نود و نود', 'و نود و', 'صفر']];
    var over = halo(L, RED, 8), oL = pc(sv, L, '۱۸۱ > ۱۸۰ ، یک درجه زیادی', RED, '#fff5f5', 15);
    var cA = pc(sv, L, 'جمع سه زاویه = دقیقاً ۱۸۰°', BLUE, '#e7f5ff', 17), cB = pc(sv, L, 'هر زاویه بیشتر از صفر', BLUE, '#e7f5ff', 17);
    var EQ = [[['0.5 + 0.5 = 1', 'دو نیم'], ['67.5 + 33.5 = 101', 'صد و یک'], ['80 + 101 = 181', 'با هشتاد']], [['71 ÷ 2 = 35.5', 'یعنی'], ['72.5 + 35.5 = 108', 'صد و هشت'], ['72 + 108 = 180', 'با هفتاد و دو']], [['1 + 1 + 178 = 180', 'جمعشان']], [['90 + 90 + 0 = 180', 'صد و هشتاد']]];
    var eqs = EQ.map(function (r, k) { return r.map(function (q) { return eqc(sv, L, q[0], [RED, GRN, GRN, RED][k], 18); }); });
    /* پ: مثلث خیلی پهن */
    var flat = poly(L, '#d9480f', 'rgba(255,169,77,.35)', 3), fl1 = nl(L, '1°', '#d9480f', 15), fl2 = nl(L, '1°', '#d9480f', 15), fl3 = nl(L, '178°', '#d9480f', 15), cF = pc(sv, L, 'خیلی پهن و کم‌ارتفاع', '#d9480f', '#fff4e6', 15);
    /* ت: زاویهٔ صفر و دو ضلع موازی */
    var Z0 = [70, 400], z1 = sgm(L, INK, 4), z2 = sgm(L, PNK, 4), zA = ang(L, { col: PNK, r: 34, fo: .25 });
    var pb = sgm(L, INK, 4), pr1 = ray(L, PUR, 4), pr2 = ray(L, PUR, 4), pm1 = rtm(L, RED), pm2 = rtm(L, RED), pq = nm(L, '؟', RED, 34);
    var hl = [halo(L, GRN, 8), halo(L, GRN, 8)];
    var thk = think(sv, L), bs = K.burst(L, 16);
    function wset(e, x0, w) { e.setAttribute('x', x0.toFixed(1)); e.setAttribute('width', Math.max(0, w).toFixed(1)); op(e, w > .3 ? 1 : 0); }
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x);
      rows.forEach(function (r, k) {
        op(r.c, p(1, 0, .5, k * .03)); at(r.c, RX, r.y);
        var act = x.cues[k + 2] != null ? p(k + 2, 0, .4) * (1 - p(k + 3, 0, .4)) : 0;
        r.r.setAttribute('stroke', act > .5 ? PUR : '#ced4da'); r.r.setAttribute('stroke-width', act > .5 ? 4 : 2.5);
      });
      var MKN = ['نمی‌تواند', 'پس می‌تواند', 'پس می‌تواند', 'ساخته نمی‌شود'];
      mk.forEach(function (e, k) { at(e, RX - 160, RY[k], 1.3); op(e, p(k + 2, MKN[k], .5)); });
      [1, 2].forEach(function (k, j) { haloSet(hl[j], rectD(RX - 137, RY[k] - 26, RX + 137, RY[k] + 26), p(6, 0, .6) * (.6 + .4 * Math.sin(x.clk * 4))); });
      op(bar, p(1, 'صد و هشتاد', .6));
      chipAt(cA, 250, 245, p(1, 'دقیقاً', .5), p(2, 0, .5)); chipAt(cB, 250, 300, p(1, 'از صفر', .5), p(2, 0, .5));
      /* دستهٔ فعلی روی نوار */
      var cur = -1; for (var k = 0; k < 4; k++) if (x.cues[k + 2] != null && p(k + 2, 0, .01) > 0) cur = k;
      if (cur >= 0 && p(6, 0, .01) <= 0) {
        var acc = X0; segs.forEach(function (e, j) { var w = VAL[cur][j] * sc * eio(p(cur + 2, NE[cur][j], .8)); wset(e, acc, w); var lb = sl[j]; setT(lb, VAL[cur][j]); pop(lb, acc + w / 2, BY, w > 34 ? 1 : 0); acc += VAL[cur][j] * sc; });
      } else { segs.forEach(function (e) { op(e, 0); }); sl.forEach(function (e) { op(e, 0); }); }
      haloSet(over, 'M' + (X0 + 360) + ' ' + (BY - 22) + ' L' + (X0 + 362) + ' ' + (BY - 22) + ' L' + (X0 + 362) + ' ' + (BY + 22), cur === 0 ? p(2, 'یک درجه زیادی', .5) : 0);
      chipAt(oL, 320, 210, p(2, 'یک درجه زیادی', .5), p(3, 0, .5));
      eqs.forEach(function (r, k) { r.forEach(function (e, j) { wb(e, 250, 260 + j * 52, p(k + 2, EQ[k][j][1], 1.6), 1 - p(k + 3, 0, .5)); }); });
      /* پ */
      var fo = 1 - p(5, 0, .5), fa3 = p(4, 'یک مثلث', 1); flat.set(fa3 * fo, [[70, 420], [420, 420], [245, 417]]);
      pop(fl1, 108, 404, p(4, 'یک مثلث', .5, .03) * fo); pop(fl2, 382, 404, p(4, 'یک مثلث', .5, .03) * fo); pop(fl3, 245, 398, p(4, 'یک مثلث', .5, .05) * fo); chipAt(cF, 245, 458, p(4, 'خیلی پهن', .5), p(5, 0, .5));
      /* ت: زاویه‌ای که بسته می‌شود تا صفر */
      var zo = 1 - p(5, 'دو ضلعی', .5), zr = 30 * (1 - eio(p(5, 'روی هم افتاده‌اند', 1.6, -.04))), Z1 = [200, 400], Z2 = pol(Z0, 130, zr);
      z1.set(p(5, 'زاویهٔ صفر', .7) * zo, Z0, Z1); z2.set(p(5, 'زاویهٔ صفر', .7, .02) * zo, Z0, Z2); zA.set(p(5, 'زاویهٔ صفر', .7) * zo * (zr > 1 ? 1 : 0), Z0, Z1, Z2, 1, null, 44);
      var B1 = [150, 460], B2 = [330, 460], ro = 1 - p(6, 0, .5) * .6;
      pb.set(p(5, 'دو ضلعی', .8) * ro, B1, B2); pr1.set(p(5, 'موازی بالا', 1.6), B1, [150, 285], ro); pr2.set(p(5, 'موازی بالا', 1.6), B2, [330, 285], ro);
      pm1.set(p(5, 'عمودند', .5) * ro, B1, B2, [150, 300], 15); pm2.set(p(5, 'عمودند', .5) * ro, B2, B1, [330, 300], 15);
      nmAt(pq, [240, 300], 0, 0, p(5, 'هیچ‌وقت', .5) * ro * (.8 + .2 * Math.sin(x.clk * 5)));
      thk(x, sh, 250, 330);
      bAt(bs, RX, 243, t, x, 6, W(6, 'دستهٔ پ'));
    };
  };

  /* ───────── تمرین ۶: رسم ذوزنقهٔ متقارن با گونیا و خط‌کش ───────── */
  A.trap = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['ذوزنقه با خط تقارن', 0, W(0, 'ذوزنقه‌ای')]], gap: 260 }), L = Q.layer;
    var X = 300, YB = 410, YT = 250, M1 = [420, YB], M2 = [180, YB], M3 = [380, YT], M4 = [220, YT];
    var ax = axis(L, PUR, 4), pen = pencilE(L), gon = gonE(L, 105), rul = mrul(L, 40, 7);
    var bR = sgm(L, '#868e96', 2.5), bLf = sgm(L, '#868e96', 2.5), tR = sgm(L, '#868e96', 2.5), tLf = sgm(L, '#868e96', 2.5), rB = rtm(L, RED), rT2 = rtm(L, RED);
    var pa = [parr(L, BLUE), parr(L, BLUE)], dots = [M1, M2, M3, M4].map(function () { return dotE(L, PNK, 6.5); });
    var tz = poly(L, BLUE, 'rgba(116,192,252,.35)', 4.5), tk = [tks(L, ORA), tks(L, ORA)];
    var fc = foldCopy(L, [X, 120], [X, 450], function (pp) { S(pp, 'path', { d: pathL([M2, M4, M3, M1], true), fill: 'rgba(255,212,59,.55)', stroke: '#f08c00', 'stroke-width': 4 }); }, 1, .85);
    var dD = dotE(L, ORA, 6), dD2 = dotE(L, ORA, 6), sD = [sgm(L, ORA, 2.5, '5 4'), sgm(L, ORA, 2.5, '5 4')], tD = [tks(L, ORA), tks(L, ORA)];
    var ok = tick(L, .9);
    var c1 = pc(sv, L, 'قاعدهٔ پایین: ۳ + ۳ سانتی‌متر', INK, '#fff', 16), c2 = pc(sv, L, 'قاعدهٔ بالا: ۲ + ۲ سانتی‌متر', INK, '#fff', 16), c3 = pc(sv, L, 'دو ساق برابر', ORA, '#fff4e6', 17), c4 = pc(sv, L, 'ذوزنقهٔ متساوی‌الساقین', BLUE, '#e7f5ff', 17);
    var thk = think(sv, L), bs = K.burst(L, 16);
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x);
      var aA = p(1, 'یک خط عمودی', 1.4); ax.set(aA, [X, 120], [X, 450]);
      /* نمونه: هر نقطه این طرف، قرینه‌اش آن طرف به همان فاصله */
      var dd = 1 - p(2, 0, .5); dotAt(dD, [235, 180], p(1, 'هر چه این طرف', .5) * dd); dotAt(dD2, [365, 180], p(1, 'آن طرف خط', .5) * dd);
      sD[0].set(p(1, 'هر چه این طرف', .7, .03), [235, 180], [X, 180], dd); sD[1].set(p(1, 'آن طرف خط', .7, .03), [365, 180], [X, 180], dd);
      tD[0].set(p(1, 'همان فاصله', .5) * dd, [235, 180], [X, 180], 1); tD[1].set(p(1, 'همان فاصله', .5) * dd, [365, 180], [X, 180], 1);
      /* قاعدهٔ پایین */
      gon.place(p(2, 'گونیا', .9), [X, YB], 0, p(2, 'با خط‌کش', .7));
      var h1 = p(2, 'خط افقیِ', 1), h2 = p(2, 'خط افقیِ', 1, .06), hf = 1 - p(4, 'ذوزنقه‌ای ساخته', .8) * .6;
      bR.set(h1, [X, YB], [470, YB], hf); bLf.set(h2, [X, YB], [130, YB], hf); rB.set(p(2, 'عمود', .5) * (1 - p(3, 0, .5)), [X, YB], [470, YB], [X, 120], 14);
      var r1 = p(2, 'با خط‌کش', .8), mv1 = eio(p(2, 'سه سانتی‌متر به چپ', 1)), rOut1 = p(2, 'علامت می‌زنیم', .6, .08);
      var rul2 = p(3, 'این بار', .8), mv2 = eio(p(3, 'به هر طرف', 1)), rOut2 = p(3, 'علامت می‌زنیم', .6, .08);
      if (rul2 > 0) { rul.place(rul2, l2([X, YT], [220, YT], mv2), 0, rOut2); rul.read(rul2 * (1 - rOut2), 2); }
      else { rul.place(r1, l2([X, YB], [180, YB], mv1), 0, rOut1); rul.read(r1 * (1 - rOut1), 3); }
      dotAt(dots[0], M1, p(2, 'به راست', .4)); dotAt(dots[1], M2, p(2, 'به چپ', .4, .04));
      chipAt(c1, 610, 150, p(2, 'به چپ', .5));
      /* قاعدهٔ بالا */
      if (p(3, 'یک خط عمود دیگر', .01) > 0) gon.place(p(3, 'یک خط عمود دیگر', .9), [X, YT], 0, p(3, 'این بار', .7));
      tR.set(p(3, 'می‌کشیم', 1), [X, YT], [440, YT], hf); tLf.set(p(3, 'می‌کشیم', 1, .05), [X, YT], [160, YT], hf); rT2.set(p(3, 'می‌کشیم', .5) * (1 - p(4, 0, .5)), [X, YT], [440, YT], [X, 120], 14);
      pa[0].set(p(3, 'موازی', .6) * (1 - p(4, 0, .5)), [130, YB], [470, YB], 1); pa[1].set(p(3, 'موازی', .6) * (1 - p(4, 0, .5)), [160, YT], [440, YT], 1);
      dotAt(dots[2], M3, p(3, 'دو سانتی‌متر', .4, .06)); dotAt(dots[3], M4, p(3, 'به هر طرف', .4, .08));
      chipAt(c2, 610, 205, p(3, 'به هر طرف', .5));
      /* وصل کردن رأس‌به‌رأس */
      var cu = p(4, 'به ترتیب وصل', 3); tz.set(cu, [M2, M4, M3, M1], cu >= 1 ? 1 : 0);
      penAt(pen, alongL([M2, M4, M3, M1, M2], cu), cu > 0 && cu < 1 ? 1 : 0); if (aA > 0 && aA < 1) penAt(pen, [X, lerp(120, 450, eio(aA))], 1);
      tk[0].set(p(4, 'دو ساقش', .6), M2, M4, 2); tk[1].set(p(4, 'دو ساقش', .6), M1, M3, 2);
      chipAt(c3, 610, 260, p(4, 'برابرند', .5)); chipAt(c4, 610, 315, p(4, 'متساوی‌الساقین', .5));
      fc.set(cl(p(5, 'تا کنیم', .3)), foldU(p, 5, 'تا کنیم', 1.5)); pop(ok, 420, 370, p(5, 'کاملاً', .5));
      ax.g.setAttribute('stroke-width', (4 + 4 * glow(p(5, 'خط تقارن آن', 1.8))).toFixed(1));
      thk(x, sh, 600, 300);
      bAt(bs, X, 330, t, x, 5, W(5, 'خط تقارن آن'));
    };
  };

  /* ───────── تمرین ۷: مثلث متساوی‌الساقین (فقط یک خط تقارن) ───────── */
  A.iso = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['مثلث با فقط یک خط تقارن', 0, W(0, 'مثلثی')]], gap: 260 }), L = Q.layer;
    var X = 300, YB = 410, M1 = [380, YB], M2 = [220, YB], AP = [X, 210];
    var ax = axis(L, PUR, 4), pen = pencilE(L), gon = gonE(L, 100), rul = mrul(L, 40, 7);
    var bR = sgm(L, '#868e96', 2.5), bLf = sgm(L, '#868e96', 2.5), rB = rtm(L, RED), dots = [M1, M2, AP].map(function () { return dotE(L, PNK, 6.5); });
    var s1 = sgm(L, BLUE, 4.5), s2 = sgm(L, BLUE, 4.5), base = sgm(L, BLUE, 4.5), tk = [tks(L, ORA), tks(L, ORA)], hb = halo(L, GOLD, 9), hx = halo(L, GRN, 9);
    var fc = foldCopy(L, [X, 150], [X, 450], function (pp) { S(pp, 'path', { d: pathL([AP, M2, M1], true), fill: 'rgba(255,212,59,.55)', stroke: '#f08c00', 'stroke-width': 4 }); }, 1, .85);
    var eqC = K.card(sv, L, 190, 170, { fill: '#f8f9fa', stroke: '#adb5bd' }), EC = [610, 372], ET = [[610, 310], [550, 412], [670, 412]];
    var et = poly(L, PNK, 'rgba(252,194,215,.5)', 3.5), el = [0, 1, 2].map(function () { return axis(L, PUR, 2.5); });
    var c1 = pc(sv, L, 'قاعده: ۲ + ۲ سانتی‌متر', INK, '#fff', 16), c2 = pc(sv, L, 'رأس: ۵ سانتی‌متر بالاتر', INK, '#fff', 16), c3 = pc(sv, L, 'متساوی‌الساقین ← ۱ خط', GRN, '#ebfbee', 17), c4 = pc(sv, L, 'متساوی‌الاضلاع ← ۳ خط', PNK, '#fff0f6', 16);
    var thk = think(sv, L), bs = K.burst(L, 16);
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x);
      var aA = p(1, 'یک خط عمودی', 1.3); ax.set(aA, [X, 130], [X, 450]);
      gon.place(p(1, 'با گونیا', .9), [X, YB], 0, p(1, 'با خط‌کش', .7));
      var hf = 1 - p(2, 'وصل', .8) * .6; bR.set(p(1, 'قاعدهٔ افقی', 1), [X, YB], [450, YB], hf); bLf.set(p(1, 'قاعدهٔ افقی', 1, .05), [X, YB], [150, YB], hf);
      rB.set(p(1, 'عمود بر آن', .5) * (1 - p(2, 0, .5)), [X, YB], [450, YB], [X, 130], 14);
      var r1 = p(1, 'با خط‌کش', .8), mv = eio(p(1, 'به هر طرف', 1)), ro1 = p(1, 'علامت می‌زنیم', .6, .06);
      var r2 = p(2, 'پنج سانتی‌متر', .8), ro2 = p(2, 'وصل', .6);
      if (r2 > 0) { rul.place(r2, [X, YB], -90, ro2); rul.read(p(2, 'بالاتر از قاعده', .6) * (1 - ro2), 5); }
      else { rul.place(r1, l2([X, YB], [220, YB], mv), 0, ro1); rul.read(r1 * (1 - ro1), 2); }
      dotAt(dots[0], M1, p(1, 'دو سانتی‌متر', .4, .05)); dotAt(dots[1], M2, p(1, 'به هر طرف', .4, .07)); dotAt(dots[2], AP, p(2, 'رأس بالا', .4));
      chipAt(c1, 610, 150, p(1, 'به هر طرف', .5)); chipAt(c2, 610, 205, p(2, 'رأس بالا', .5));
      var w1 = p(2, 'وصل', 1.2), w2 = p(2, 'وصل', 1.2, .06); s1.set(w1, AP, M1); s2.set(w2, AP, M2); base.set(p(2, 'دو سر قاعده', 1), M2, M1);
      penAt(pen, w2 > 0 ? l2(AP, M2, eio(w2)) : l2(AP, M1, eio(w1)), (w1 > 0 && w1 < 1) || (w2 > 0 && w2 < 1) ? 1 : 0); if (aA > 0 && aA < 1) penAt(pen, [X, lerp(130, 450, eio(aA))], 1);
      tk[0].set(p(3, 'برابر شدند', .6), AP, M1, 2); tk[1].set(p(3, 'برابر شدند', .6), AP, M2, 2);
      haloSet(hb, 'M' + f2(M2) + ' L' + f2(M1), glow(p(3, 'کوتاه‌تر', 1.6)));
      haloSet(hx, 'M' + f2(AP) + ' L' + X + ' ' + YB, glow(p(3, 'خطی که از رأس', 2)));
      fc.set(cl(p(3, 'تنها خط', .3)) * (1 - p(4, 0, .5)), foldU(p, 3, 'تنها خط', 1.4));
      chipAt(c3, 610, 260, p(3, 'تنها خط', .5));
      pop(eqC, EC[0], EC[1], p(4, 'متساوی‌الاضلاع', .6)); et.set(p(4, 'متساوی‌الاضلاع', 1, .03), ET);
      ET.forEach(function (v, k) { var m = mid(ET[(k + 1) % 3], ET[(k + 2) % 3]); el[k].set(p(4, 'سه خط', 1, k * .06), add(v, [v[0] - m[0], v[1] - m[1]], -.08), add(m, [m[0] - v[0], m[1] - v[1]], .12)); });
      chipAt(c4, 610, 478, p(4, 'نه یکی', .5));
      thk(x, sh, 600, 300);
      bAt(bs, X, 320, t, x, 3, W(3, 'تنها خط'));
    };
  };

  /* ───── امیرچخماق و سردر ارگ سمنان (ساده‌شده، قرینه نسبت به cx) ───── */
  var NX = [62, 92, 122, 152], NR = [[262, 310], [322, 370], [382, 428]];
  function drawAmir(p, cx) {
    var gg = g(p);
    [-1, 1].forEach(function (sg) { var mx = cx + sg * 32; K.rr(gg, mx - 7, 96, 14, 80, 3, '#e8b98a', '#8a5a2b', 1.8); S(gg, 'path', { d: 'M' + (mx - 9) + ' 98 Q' + mx + ' 78 ' + (mx + 9) + ' 98 Z', fill: '#4dabf7', stroke: '#1864ab', 'stroke-width': 1.5 }); K.rr(gg, mx - 10, 128, 20, 6, 2, '#8a5a2b'); });
    K.rr(gg, cx - 170, 250, 340, 180, 3, '#e0a96d', '#8a5a2b', 2.5);
    [-1, 1].forEach(function (sg) { NX.forEach(function (dx) { NR.forEach(function (r) { var x0 = cx + sg * dx - 12; S(gg, 'path', { d: archD(x0, x0 + 24, r[1], r[0]), fill: '#7a4a24', stroke: '#f6dcb0', 'stroke-width': 1.8 }); }); }); });
    K.rr(gg, cx - 44, 172, 88, 258, 3, '#d9935a', '#8a5a2b', 2.5);
    K.rr(gg, cx - 38, 178, 76, 10, 2, '#1c7ed6');
    S(gg, 'path', { d: archD(cx - 28, cx + 28, 430, 214), fill: '#4a2c14', stroke: '#f6dcb0', 'stroke-width': 2.5 });
    return gg;
  }
  function drawSemnan(p, cx) {
    var gg = g(p);
    [-1, 1].forEach(function (sg) { var tx = cx + sg * 110; K.rr(gg, tx - 16, 205, 32, 225, 6, '#c9a57a', '#7a5230', 2); for (var k = -1; k <= 1; k++) K.rr(gg, tx + k * 11 - 4, 193, 8, 14, 1, '#c9a57a', '#7a5230', 1.5); });
    K.rr(gg, cx - 92, 225, 184, 205, 3, '#dcc196', '#7a5230', 2.5);
    K.rr(gg, cx - 50, 282, 100, 148, 2, 'none', '#1c7ed6', 4);
    S(gg, 'path', { d: archD(cx - 30, cx + 30, 430, 300), fill: '#5c3d1e', stroke: '#fff', 'stroke-width': 2 });
    [-60, -30, 0, 30, 60].forEach(function (dx) { S(gg, 'path', { d: pathL([[cx + dx, 240], [cx + dx + 13, 252], [cx + dx, 264], [cx + dx - 13, 252]], true), fill: '#1c7ed6', stroke: '#fff', 'stroke-width': 1.5 }); });
    [-1, 1].forEach(function (sg) { S(gg, 'path', { d: starD([cx + sg * 70, 330], 19, 9, 8), fill: '#fab005', stroke: '#e67700', 'stroke-width': 1.5 }); });
    return gg;
  }

  /* ───────── ص۱۲۷ آیا می‌دانید: امیرچخماق و ارگ سمنان ───────── */
  A.arch = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['امیرچخماق یزد', 1, W(1, 'امیرچخماق')], ['هندسه و تقارن در معماری', 0, W(0, 'هندسه')], ['ارگ سمنان', 1, W(1, 'سمنان')]], gap: 250, until: 1 }), L = Q.layer;
    var XA = 215, XS = 590, am = g(L); drawAmir(am, XA); op(am, 0); var se = g(L); drawSemnan(se, XS); op(se, 0);
    var hP = poly(L, PNK, 'none', 5), hN = [0, 1, 2, 3].map(function () { return halo(L, GOLD, 6); }), nN = [];
    for (var k = 0; k < 8; k++) nN.push(nm(L, String(k % 4 + 1), '#fff', 15));
    var hM = halo(L, ORA, 7), dM = [sgm(L, ORA, 3), sgm(L, ORA, 3)], tM = [tks(L, ORA), tks(L, ORA)];
    var hR = halo(L, PNK, 6), hRh = halo(L, '#1971c2', 5), hSt = halo(L, '#e67700', 5), hT = halo(L, ORA, 6);
    var axA = axis(L, PUR, 4), axS = axis(L, PUR, 4);
    var fA = foldCopy(L, [XA, 80], [XA, 445], function (pp) { drawAmir(pp, XA); }, 1, .75), fS = foldCopy(L, [XS, 180], [XS, 445], function (pp) { drawSemnan(pp, XS); }, 1, .75);
    var c44 = eqc(sv, L, '4 = 4', GRN, 20), c1 = pc(sv, L, 'مستطیل و طاق‌نما', PNK, '#fff0f6', 16), c2 = pc(sv, L, 'مستطیل، لوزی، ستاره', '#1971c2', '#e7f5ff', 16), c3 = pc(sv, L, 'خط تقارن عمودی از وسط درِ اصلی', PUR, '#f3f0ff', 17);
    var thk = think(sv, L), bs = K.burst(L, 16);
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x);
      op(am, p(2, 0, .6));
      hP.set(p(2, 'یک مستطیل بلند', 1.4), [[XA - 44, 172], [XA + 44, 172], [XA + 44, 430], [XA - 44, 430]], 0, 1 - p(3, 0, .6) * .7);
      NX.forEach(function (dx, j) {
        var a = p(2, 'طاق‌نماها', .5, .04 + j * .05), o = 1 - p(3, 0, .6) * .8, x0 = XA - dx - 12, x1 = XA + dx - 12;
        haloSet(hN[j], archD(x0, x0 + 24, 310, 262) + archD(x1, x1 + 24, 310, 262), a * o);
        nmAt(nN[j], [XA - dx, 292], 0, 0, a * o); nmAt(nN[j + 4], [XA + dx, 292], 0, 0, a * o);
      });
      wb(c44, XA + 112, 226, p(2, 'هم‌تعداد', 1), 1 - p(3, 0, .5));
      chipAt(c1, XA, 478, p(2, 'قوسی', .5), p(5, 0, .5));
      var am2 = glow(p(3, 'دو منارهٔ', 1.6)) + p(3, 'به یک فاصله', .5) * (1 - p(4, 0, .5)) * .6;
      haloSet(hM, rectD(XA - 39, 96, XA - 25, 176) + rectD(XA + 25, 96, XA + 39, 176), am2);
      var ad = p(3, 'به یک فاصله', .9), od = 1 - p(4, 0, .6);
      [-1, 1].forEach(function (sg, j) { dM[j].set(ad, [XA, 150], [XA + sg * 32, 150], od); tM[j].set(ad * od, [XA, 150], [XA + sg * 32, 150], 1); });
      op(se, p(4, 0, .7));
      haloSet(hR, rectD(XS - 92, 225, XS + 92, 430) + rectD(XS - 50, 282, XS + 50, 430), glow(p(4, 'مستطیل‌ها', 1.8)));
      var rh = ''; [-60, -30, 0, 30, 60].forEach(function (dx) { rh += pathL([[XS + dx, 240], [XS + dx + 13, 252], [XS + dx, 264], [XS + dx - 13, 252]], true); }); haloSet(hRh, rh, glow(p(4, 'لوزی', 1.8)));
      haloSet(hSt, starD([XS - 70, 330], 19, 9, 8) + starD([XS + 70, 330], 19, 9, 8), glow(p(4, 'ستاره', 1.8)));
      haloSet(hT, rectD(XS - 126, 205, XS - 94, 430) + rectD(XS + 94, 205, XS + 126, 430), glow(p(4, 'مناره‌ها', 1.8)));
      chipAt(c2, XS, 478, p(4, 'ستاره', .5), p(5, 0, .5));
      axA.set(p(5, 'خط تقارن عمودی', 1.2), [XA, 80], [XA, 445]); axS.set(p(5, 'خط تقارن عمودی', 1.2, .03), [XS, 180], [XS, 445]);
      var fu = foldU(p, 5, 'نیمهٔ چپ', 1.6); fA.set(cl(p(5, 'نیمهٔ چپ', .3)), fu); fS.set(cl(p(5, 'نیمهٔ چپ', .3)), fu);
      chipAt(c3, 400, 478, p(5, 'از وسط', .5));
      thk(x, sh, 600, 300);
      bAt(bs, 400, 300, t, x, 5, W(5, 'قرینهٔ هم'));
    };
  };

  /* ───────── معما: چوب‌کبریت‌ها ───────── */
  var MX = 290, MY = 290, MS = 100;
  function gapE(p) { var e = S(p, 'rect', { x: -MS * .43, y: -7, width: MS * .86, height: 14, rx: 7, fill: 'none', stroke: RED, 'stroke-width': 2.5, 'stroke-dasharray': '6 4' }); op(e, 0); return e; }
  function gapAt(e, k, a, cx0, cy0, s) { var q = stickPos(k, cx0 || MX, cy0 || MY, s || MS); at(e, q[0], q[1], (s || MS) / MS, q[2]); op(e, a); }
  function stickHalo(p) { var e = S(p, 'rect', { x: -MS * .5, y: -13, width: MS, height: 26, rx: 13, fill: 'rgba(250,82,82,.35)', stroke: RED, 'stroke-width': 2 }); op(e, 0); return e; }
  function keepArr(rm) { var k = []; for (var i = 0; i < 12; i++) k.push(rm.indexOf(i) < 0); return k; }

  /* الف: چهار خط تقارن */
  A.m4 = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['۱۲ چوب ← ۴ مربع کوچک', 0, W(0, 'دوازده')], ['۴ خط تقارن را رسم کنید', 0, W(0, 'چهار خط')]], gap: 300 }), L = Q.layer;
    var sq = [[-1, -1], [0, -1], [0, 0], [-1, 0]].map(function (o, k) { var e = K.rr(L, MX + o[0] * MS, MY + o[1] * MS, MS, MS, 4, ['#d0ebff', '#fff3bf', '#d3f9d8', '#ffdeeb'][k]); op(e, 0); return e; });
    var big = halo(L, GOLD, 16), mids = halo(L, PNK, 12), G = mgrid(L, MX, MY, MS);
    var ln = ['V', 'H', 'D1', 'D2'].map(function () { return axis(L, PUR, 4); });
    var dS = function (pp) { drawSticks(pp, MX, MY, MS); };
    var fV = foldCopy(L, G.lineP('V')[0], G.lineP('V')[1], dS, 1, .75), fH = foldCopy(L, G.lineP('H')[0], G.lineP('H')[1], dS, -1, .75), fD = foldCopy(L, G.lineP('D1')[0], G.lineP('D1')[1], dS, -1, .75);
    var ok = [tick(L, .7), tick(L, .7), tick(L, .7)], cnt = pc(sv, L, 'چوب‌ها: ۰', INK, '#fff', 17), c4 = pc(sv, L, '۴ خط تقارن', GRN, '#ebfbee', 19);
    var thk = think(sv, L), bs = K.burst(L, 16);
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x);
      var ga = p(1, 0, 2.4); G.set(ga);
      var n = 0; for (var k = 0; k < 12; k++) if (ga * 12 - k * .9 > .5) n++; cnt.set('چوب‌ها: ' + n); chipAt(cnt, 610, 150, p(1, 0, .5));
      haloSet(big, rectD(MX - MS, MY - MS, MX + MS, MY + MS), glow(p(1, 'یک مربع بزرگ', 1.8)) * .8);
      haloSet(mids, 'M' + (MX - MS) + ' ' + MY + ' L' + (MX + MS) + ' ' + MY + ' M' + MX + ' ' + (MY - MS) + ' L' + MX + ' ' + (MY + MS), glow(p(1, 'چوب‌های وسط', 1.8)) * .8);
      sq.forEach(function (e, k) { op(e, p(1, 'چهار مربع کوچک', .5, k * .03) * (1 - p(2, 0, .6) * .6)); });
      var pV = G.lineP('V'), pH = G.lineP('H'), pD1 = G.lineP('D1'), pD2 = G.lineP('D2');
      ln[0].set(p(2, 'خط عمودی وسط', 1), pV[0], pV[1]); ln[1].set(p(2, 'خط افقی وسط', 1), pH[0], pH[1]);
      ln[2].set(p(3, 'دو قطر', 1), pD1[0], pD1[1]); ln[3].set(p(3, 'دو قطر', 1, .03), pD2[0], pD2[1]);
      var o1 = 1 - p(2, 'خط افقی وسط', .5); fV.set(cl(p(2, 'تا کنیم', .3)) * o1, foldU(p, 2, 'تا کنیم', 1.4)); pop(ok[0], MX + 150, MY - 140, p(2, 'هر چوب چپ', .5) * o1);
      var o2 = 1 - p(3, 0, .5); fH.set(cl(p(2, 'همین‌طور', .3)) * o2, foldU(p, 2, 'همین‌طور', 1.3)); pop(ok[1], MX + 150, MY - 140, p(2, 'همین‌طور', .5, .1) * o2);
      var o3 = 1 - p(3, 'این دو', .5); fD.set(cl(p(3, 'با تا کردن', .3)) * o3, foldU(p, 3, 'با تا کردن', 1.4)); pop(ok[2], MX + 150, MY - 140, p(3, 'چوب‌های عمودی', .5) * o3);
      chipAt(c4, 610, 205, p(3, 'سوم و چهارم', .5));
      thk(x, sh, 610, 330);
      bAt(bs, MX, MY, t, x, 3, W(3, 'سوم و چهارم'));
    };
  };

  /* ب: یک چوب ← بدون خط تقارن */
  A.m1 = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['یک چوب بردار', 0, W(0, 'یک چوب')], ['بدون خط تقارن', 0, W(0, 'خط تقارن')]], gap: 260 }), L = Q.layer;
    var G = mgrid(L, MX, MY, MS), gp = gapE(L), gp8 = gapE(L), axV = axis(L, GRN, 4), ok1 = tick(L, .7);
    var KS = ['V', 'H', 'D1', 'D2'], MIR = [1, 4, 6, 11], ln = KS.map(function () { return axis(L, RED, 3.5); }), hs = KS.map(function () { return stickHalo(L); });
    var fl = KS.map(function () { return K.flow(sv, L, { col: RED, w: 3, bend: .35 }); }), no = KS.map(function () { return cross(L, .55); });
    var c1 = pc(sv, L, 'چوب وسط ← یک خط می‌ماند', '#868e96', '#f8f9fa', 15), c2 = pc(sv, L, 'یک چوب کناری', ORA, '#fff4e6', 16), c3 = pc(sv, L, 'هیچ خطی جور نیست', RED, '#fff5f5', 16), c4 = pc(sv, L, 'بدون خط تقارن', GRN, '#ebfbee', 19);
    var thk = think(sv, L), bs = K.burst(L, 16);
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x);
      var u8 = p(1, 'یکی از چوب‌های وسط', .9) * (1 - p(1, 'به درد نمی‌خورد', .9)), u0 = p(2, 'بالاییِ سمت چپ', 1.4);
      var offs = {}; offs[8] = [u8, 70, -30, 25, .45]; offs[0] = [u0, 290, 150, 20, 0];
      G.set(p(1, 0, 1.6), offs);
      gapAt(gp8, 8, u8 > .3 ? 1 : 0);
      var aV = p(1, 'هنوز خط تقارن', .8) * (1 - p(1, 'به درد نمی‌خورد', .6)); var pV = G.lineP('V'); axV.set(aV, pV[0], pV[1]); pop(ok1, MX + 150, MY - 140, aV);
      chipAt(c1, 610, 150, p(1, 'به درد نمی‌خورد', .5), p(2, 0, .5) * .5);
      gapAt(gp, 0, p(2, 'بالاییِ سمت چپ', .5, .05));
      chipAt(c2, 610, 205, p(2, 'هشت چوب', .5));
      var q0 = stickPos(0, MX, MY, MS);
      KS.forEach(function (kd, j) {
        var f0 = .04 + j * .22, a = p(3, f0, .8), nx = j < 3 ? p(3, f0 + .22, .5) : p(4, 0, .5), fd = 1 - nx * .75;
        var lp = G.lineP(kd); ln[j].set(a, lp[0], lp[1], fd);
        var qm = stickPos(MIR[j], MX, MY, MS); fl[j].set(p(3, f0 + .03, 1) * (1 - nx), q0[0], q0[1], qm[0], qm[1]);
        at(hs[j], qm[0], qm[1], 1, qm[2]); op(hs[j], p(3, f0 + .05, .5) * (1 - nx));
        pop(no[j], lp[1][0] + (j === 3 ? -16 : 16), lp[1][1] + 14, p(3, f0 + .08, .5) * (1 - nx * .5), .9);
      });
      chipAt(c3, 610, 260, p(3, .9, .5)); chipAt(c4, 610, 330, p(4, 'هیچ', .5));
      thk(x, sh, 610, 330);
      bAt(bs, 610, 330, t, x, 4, W(4, 'هیچ'));
    };
  };

  /* پ: دو چوب ← فقط یک خط تقارن */
  A.m2 = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['دو چوب بردار', 0, W(0, 'دو چوب')], ['فقط یک خط تقارن', 0, W(0, 'فقط یک')]], gap: 260 }), L = Q.layer;
    var G = mgrid(L, MX, MY, MS), g0 = gapE(L), g1 = gapE(L), axV = axis(L, GRN, 4), ok = tick(L, .7);
    var fV = foldCopy(L, G.lineP('V')[0], G.lineP('V')[1], function (pp) { drawSticks(pp, MX, MY, MS, keepArr([0, 1])); }, 1, .75);
    var lH = axis(L, RED, 3.5), lD = [axis(L, RED, 3.5), axis(L, RED, 3.5)], hs = [stickHalo(L), stickHalo(L)], fl = [K.flow(sv, L, { col: RED, w: 3, bend: .3 }), K.flow(sv, L, { col: RED, w: 3, bend: -.3 })], no = [cross(L, .55), cross(L, .55), cross(L, .55)];
    var X2 = 610, Y2 = 360, S2 = 58, G2 = mgrid(L, X2, Y2, S2), g2a = gapE(L), g2b = gapE(L), lD2 = axis(L, GRN, 3), ok2 = tick(L, .6);
    var c1 = pc(sv, L, 'دو چوب بالایی', ORA, '#fff4e6', 16), c2 = pc(sv, L, 'فقط خط عمودی', GRN, '#ebfbee', 17), c3 = pc(sv, L, 'یا: دو چوبِ یک گوشه', PUR, '#f3f0ff', 15);
    var thk = think(sv, L), bs = K.burst(L, 16);
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x);
      var u = p(1, 'دو چوب بالایی', 1.4), offs = {}; offs[0] = [u, 260, 190, 15, 0]; offs[1] = [p(1, 'دو چوب بالایی', 1.4, .04), 200, 200, -15, 0];
      G.set(p(1, 0, 1.6), offs); gapAt(g0, 0, p(1, 'دو چوب بالایی', .5, .06)); gapAt(g1, 1, p(1, 'دو چوب بالایی', .5, .08));
      chipAt(c1, 610, 150, p(1, 'قرینهٔ هم‌اند', .5));
      var pV = G.lineP('V'); axV.set(p(2, 'خط عمودی', 1), pV[0], pV[1]);
      fV.set(cl(p(2, 'نیمهٔ چپ و راست', .3)) * (1 - p(3, 0, .5)), foldU(p, 2, 'نیمهٔ چپ و راست', 1.4)); pop(ok, MX + 150, MY - 140, p(2, 'باز مثل هم', .5));
      chipAt(c2, 610, 205, p(2, 'باز مثل هم', .5));
      var pH = G.lineP('H'), od = 1 - p(4, 0, .5) * .7; lH.set(p(3, 'خط افقی', 1), pH[0], pH[1], od);
      [0, 1].forEach(function (j) { var q0 = stickPos(j, MX, MY, MS), qm = stickPos(4 + j, MX, MY, MS); fl[j].set(p(3, 'پایین شکل', 1, j * .03) * (1 - p(3, 'دو قطر', .5)), q0[0], q0[1], qm[0], qm[1]); at(hs[j], qm[0], qm[1], 1, 0); op(hs[j], p(3, 'پایین شکل', .5, .04) * (1 - p(3, 'دو قطر', .5))); });
      pop(no[0], pH[1][0] + 16, pH[1][1] + 16, p(3, 'بالایش ندارد', .5) * od, .9);
      ['D1', 'D2'].forEach(function (kd, j) { var lp = G.lineP(kd); lD[j].set(p(3, 'دو قطر', 1, j * .04), lp[0], lp[1], od); pop(no[1 + j], lp[1][0] + (j ? -16 : 16), lp[1][1] + 14, p(3, 'همین‌طور', .5) * od, .9); });
      /* راه دیگر: دو چوبِ یک گوشه */
      var a2 = p(4, 'راه دیگر', .8), o2 = {}; o2[0] = [p(4, 'یک گوشه', 1), 0, -40, 0, 0]; o2[6] = [p(4, 'یک گوشه', 1, .03), -40, 0, 0, 0];
      G2.set(a2, o2); gapAt(g2a, 0, p(4, 'یک گوشه', .5, .06), X2, Y2, S2); gapAt(g2b, 6, p(4, 'یک گوشه', .5, .08), X2, Y2, S2);
      var d2 = G2.lineP('D1'); lD2.set(p(4, 'قطری که', 1), d2[0], d2[1]); pop(ok2, X2 + 75, Y2 + 75, p(4, 'خط تقارن می‌ماند', .5));
      chipAt(c3, 610, 260, p(4, 'یک گوشه', .5));
      thk(x, sh, 610, 330);
      bAt(bs, MX, MY, t, x, 2, W(2, 'باز مثل هم'));
    };
  };

  /* ت: دوباره چهار خط تقارن */
  A.m3 = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['چند چوب برداریم؟', 0, W(0, 'چند چوب')], ['دوباره ۴ خط تقارن', 0, W(0, 'دوباره')]], gap: 280 }), L = Q.layer;
    var G = mgrid(L, MX, MY, MS), ln = ['V', 'H', 'D1', 'D2'].map(function () { return axis(L, GRN, 4); });
    var X2 = 610, Y2 = 350, S2 = 58, G2 = mgrid(L, X2, Y2, S2), ln2 = ['V', 'H', 'D1', 'D2'].map(function () { return axis(L, GRN, 2.5); });
    var c1 = pc(sv, L, '۴ چوب وسط را برداریم', ORA, '#fff4e6', 16), c2 = pc(sv, L, 'مربع بزرگ ← ۴ خط', GRN, '#ebfbee', 17), c3 = pc(sv, L, 'یا ۸ چوب دور ← بعلاوه', PUR, '#f3f0ff', 15), c4 = pc(sv, L, 'کمترین: ۴ چوب', RED, '#fff5f5', 20);
    var thk = think(sv, L), bs = K.burst(L, 16);
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x);
      var offs = {}; [2, 3, 8, 9].forEach(function (k, j) { offs[k] = [p(1, 'چهار چوبِ وسط', 1.4, j * .03), 250 - j * 20, 170 - (k === 2 || k === 3 ? 0 : 50), 30 + j * 10, 0]; });
      G.set(p(1, 0, 1.6), offs);
      chipAt(c1, 610, 150, p(1, 'چهار چوبِ وسط', .5));
      [['V', 'عمودی', 0], ['H', 'افقی', 0], ['D1', 'دو قطر', 0], ['D2', 'دو قطر', .03]].forEach(function (q, j) { var lp = G.lineP(q[0]); ln[j].set(p(2, q[1], 1, q[2]), lp[0], lp[1]); });
      chipAt(c2, 610, 205, p(2, 'مربع چهار', .5));
      var o2 = {}; [0, 1, 4, 5, 6, 7, 10, 11].forEach(function (k, j) { var q = stickPos(k, 0, 0, 1); o2[k] = [p(3, 'هشت چوب دور', 1.2, j * .012), q[0] * 70, q[1] * 70, 0, 0]; });
      G2.set(p(3, 'راه دیگر', .8), o2);
      [['V', 0], ['H', .02], ['D1', .04], ['D2', .06]].forEach(function (q, j) { var lp = G2.lineP(q[0]); ln2[j].set(p(3, 'چهار خط تقارن', 1, q[1]), lp[0], lp[1]); });
      chipAt(c3, 610, 260, p(3, 'یک بعلاوه', .5));
      chipAt(c4, 380, 478, p(4, 'کمترین', .5));
      thk(x, sh, 610, 330);
      bAt(bs, 380, 478, t, x, 4, W(4, 'چهار چوب'));
    };
  };

  /* ───────── فرهنگ خواندن: ذره‌بین و مرکز تقارن ───────── */
  A.lens = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['هم‌اندازه', 0, W(0, 'هم‌اندازه')], ['قرینه و وارونه', 0, W(0, 'وارونه')], ['وسط ذره‌بین = مرکز تقارن', 0, W(0, 'مرکز تقارن')]], gap: 250 }), L = Q.layer;
    var O = [380, 310], F0 = [130, 445], gi = g(L), im = g(L), gh = g(L);
    var g1 = g(gi); drawGiraffe(g1); at(g1, F0[0], F0[1]); op(gi, 0);
    var g2 = g(im); drawGiraffe(g2); at(g2, F0[0], F0[1]); im.setAttribute('transform', 'rotate(180 ' + O[0] + ' ' + O[1] + ')'); op(im, 0);
    var g3 = g(gh); drawGiraffe(g3); at(g3, F0[0], F0[1]); op(gh, 0);
    var ln = g(L); S(ln, 'ellipse', { cx: 0, cy: 0, rx: 15, ry: 72, fill: 'rgba(165,216,255,.6)', stroke: '#74c0fc', 'stroke-width': 3 }); S(ln, 'path', { d: 'M-5 -50 Q-9 -10 -5 30', fill: 'none', stroke: '#fff', 'stroke-width': 4, 'stroke-linecap': 'round' }); at(ln, O[0], O[1]); op(ln, 0);
    function refl(q) { return [2 * O[0] - q[0], 2 * O[1] - q[1]]; }
    var H = [F0[0] + 78, F0[1] - 262], Fe = [F0[0] - 5, F0[1] - 2], Tl = [F0[0] - 62, F0[1] - 92], Hp = refl(H), Fp = refl(Fe), Tp = refl(Tl);
    var sH = [sgm(L, SKY, 3, '7 5'), sgm(L, SKY, 3, '7 5')], sF = [sgm(L, PNK, 3, '7 5'), sgm(L, PNK, 3, '7 5')], sT = [sgm(L, GRN, 2.5, '5 4'), sgm(L, GRN, 2.5, '5 4')];
    var tH = [tks(L, SKY), tks(L, SKY)], tF = [tks(L, PNK), tks(L, PNK)], tT = [tks(L, GRN), tks(L, GRN)];
    var dH = dotE(L, SKY, 7), dHp = dotE(L, SKY, 7), dF = dotE(L, PNK, 7), dFp = dotE(L, PNK, 7), dT = dotE(L, GRN, 6), dTp = dotE(L, GRN, 6), dO = dotE(L, RED, 8);
    var c1 = pc(sv, L, 'سر ← از وسط ← همان فاصله آن طرف', SKY, '#e3fafc', 16), c2 = pc(sv, L, 'پا بالا ، سر پایین: وارونه', PNK, '#fff0f6', 16), c3 = pc(sv, L, 'فاصلهٔ هر نقطه = فاصلهٔ قرینه‌اش', GRN, '#ebfbee', 16), c4 = pc(sv, L, 'وسط ذره‌بین = مرکز تقارن', RED, '#fff5f5', 19);
    var thk = think(sv, L), bs = K.burst(L, 18);
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x);
      op(gi, p(1, 0, .6)); op(ln, p(1, 0, .6, .02)); op(im, p(1, 0, .6, .04) * (1 - p(4, 'تقارن مرکزی', .4) * .65 * (1 - p(4, 'مرکز تقارن است', .6))));
      dotAt(dO, O, p(1, 0, .5, .05), 1 + .25 * glow(p(4, 'مرکز تقارن است', 1.8)));
      /* سر */
      dotAt(dH, H, p(1, 'از سرِ زرافه', .5)); sH[0].set(p(1, 'یک خط راست', 1.2), H, O); sH[1].set(p(1, 'به همان اندازه', 1.2), O, Hp);
      tH[0].set(p(1, 'به همان اندازه', .5, .06), H, O, 1); tH[1].set(p(1, 'به همان اندازه', .5, .1), O, Hp, 1); dotAt(dHp, Hp, p(1, 'سرِ تصویر', .5));
      chipAt(c1, 380, 488, p(1, 'سرِ تصویر', .5), p(2, 0, .5));
      /* پاها */
      dotAt(dF, Fe, p(2, 'برای پاها', .5)); sF[0].set(p(2, 'همین کار', 1.2), Fe, O); sF[1].set(p(2, 'همین کار', 1.2, .1), O, Fp);
      tF[0].set(p(2, 'پایین سمت چپ', .5), Fe, O, 2); tF[1].set(p(2, 'پایین سمت چپ', .5, .03), O, Fp, 2); dotAt(dFp, Fp, p(2, 'بالا سمت راست', .5));
      chipAt(c2, 380, 488, p(2, 'بالا سمت راست', .5), p(3, 0, .5));
      /* دم: یک نقطهٔ دیگر */
      dotAt(dT, Tl, p(3, 'هر نقطه', .5)); sT[0].set(p(3, 'هر نقطه', 1), Tl, O); sT[1].set(p(3, 'هر نقطه', 1, .06), O, Tp); dotAt(dTp, Tp, p(3, 'هر نقطه', .5, .12));
      tT[0].set(p(3, 'به یک فاصله', .5), Tl, O, 3); tT[1].set(p(3, 'به یک فاصله', .5), O, Tp, 3);
      var gw = glow(p(3, 'به یک فاصله', 2)); [tH, tF, tT].forEach(function (pp) { pp.forEach(function (e) { e.g.setAttribute('stroke-width', (2.8 + 2.5 * gw).toFixed(1)); }); });
      chipAt(c3, 380, 488, p(3, 'به یک فاصله', .5), p(4, 0, .5));
      /* چرخش نیم‌دور دور مرکز: شکل درست روی تصویر می‌نشیند */
      var ru = eio(p(4, 'تقارن مرکزی', 2.6)); op(gh, ru > 0 ? .55 : 0); gh.setAttribute('transform', 'rotate(' + (180 * ru).toFixed(1) + ' ' + O[0] + ' ' + O[1] + ')');
      chipAt(c4, 380, 488, p(4, 'مرکز تقارن است', .5));
      thk(x, sh, 600, 140);
      bAt(bs, O[0], O[1], t, x, 4, W(4, 'مرکز تقارن است'));
    };
  };

  /* ───────── جمع‌بندی ───────── */
  A.summary = function (sv, cx) {
    var W = Wm(cx), bd = K.board(sv, { c1: '#fffdf5', c2: '#fff0f6' });
    var rows = [['#f3f0ff', C.violet || PUR, 74], ['#fff4e6', C.orange, 180], ['#e7f5ff', C.blue, 286], ['#ebfbee', C.green, 392]].map(function (r, i) {
      var c = K.card(sv, sv, 716, 96, { fill: r[0], stroke: r[1] });
      var n = g(c); S(n, 'circle', { cx: 318, cy: 0, r: 22, fill: r[1] }); T(n, 318, 2, String(i + 1), { size: 24, fill: '#fff', w: 900 });
      return { c: c, y: r[2] };
    });
    var lay = g(sv);
    var t1 = lab(sv, lay, 'خط تقارن: مربع ۴ خط ، متساوی‌الساقین ۱ خط', { size: 18, bg: '#fff', fill: PUR, stroke: PUR });
    var S1 = poly(lay, GRN, '#d3f9d8', 2.5), s1l = [0, 1, 2, 3].map(function () { return axis(lay, PUR, 2); }), I1 = poly(lay, PNK, '#ffdeeb', 2.5), i1l = axis(lay, PUR, 2);
    var t2 = lab(sv, lay, 'نیمساز: زاویه را دو نیمهٔ مساوی می‌کند', { size: 18, bg: '#fff', fill: C.orange, stroke: C.orange });
    var V2 = [70, 205], a2 = sgm(lay, INK, 3), b2 = sgm(lay, INK, 3), m2 = sgm(lay, ORA, 2.5, '6 4'), q2 = [ang(lay, { col: PNK, r: 26, fo: .35 }), ang(lay, { col: PNK, r: 32, fo: .35 })];
    var t3 = lab(sv, lay, 'مثلث ۱۸۰° ، چهارضلعی ۳۶۰°', { size: 18, bg: '#fff', fill: C.blue, stroke: C.blue });
    var TR3 = [[60, 312], [120, 312], [92, 262]], tr3 = poly(lay, BLUE, '#fff', 2.5), ta3 = [GRN, ORA, PNK].map(function (col) { return ang(lay, { col: col, r: 12, fo: .5 }); });
    var Q3 = [[138, 268], [184, 262], [192, 314], [134, 310]], q3 = poly(lay, GRN, '#fff', 2.5), q3d = sgm(lay, INK, 2, '5 4');
    var t4 = lab(sv, lay, 'مرکز تقارن: نقطه و قرینه‌اش هم‌فاصله از مرکز', { size: 18, bg: '#fff', fill: C.green, stroke: C.green });
    var C4 = [122, 392], P4 = [70, 372], P4b = [174, 412], s4 = [sgm(lay, GRN, 2.5, '6 4'), sgm(lay, GRN, 2.5, '6 4')], t4k = [tks(lay, GRN), tks(lay, GRN)], d4 = [dotE(lay, PNK, 5), dotE(lay, PNK, 5), dotE(lay, RED, 6)];
    var bye = K.card(sv, sv, 520, 64, { fill: C.teal, stroke: '#e0b04a', sw: 4 }); T(bye, 0, 2, 'خسته نباشی! آموزگارت، مهدی شریفیان', { size: 26, fill: '#fff', w: 900, raw: true });
    var bs = K.burst(sv, 22);
    return function (t, P, x) {
      var p = PPf(P, W); bd.set(x.clk);
      rows.forEach(function (r, k) { pop(r.c, 380, r.y, p(k + 1, 0, .6)); });
      pop(t1, 440, 74, p(1, .1, .6));
      var SQ = [[62, 52], [106, 52], [106, 96], [62, 96]], c1 = [84, 74]; S1.set(p(1, 0, .8), SQ);
      [[[84, 44], [84, 104]], [[54, 74], [114, 74]], [[56, 46], [112, 102]], [[112, 46], [56, 102]]].forEach(function (l, k) { s1l[k].set(p(1, 'چهار خط', .8, k * .03), l[0], l[1]); }); void c1;
      var IS = [[150, 98], [190, 98], [170, 48]]; I1.set(p(1, 0, .8, .03), IS); i1l.set(p(1, 'یک خط', .8), [170, 40], [170, 106]);
      pop(t2, 440, 180, p(2, .1, .6));
      var R2a = [190, 205], R2b = pol(V2, 125, 36), R2m = pol(V2, 118, 18);
      a2.set(p(2, 0, .7), V2, R2a); b2.set(p(2, 0, .7, .03), V2, R2b); m2.set(p(2, 'نیمساز', 1), V2, R2m);
      q2[0].set(p(2, 'دو قسمت', .8), V2, R2a, R2m); q2[1].set(p(2, 'دو قسمت', .8, .04), V2, R2m, R2b);
      pop(t3, 440, 286, p(3, .1, .6)); tr3.set(p(3, 0, .8), TR3);
      [[0, 1, 2], [1, 2, 0], [2, 0, 1]].forEach(function (z, k) { ta3[k].set(p(3, 'صد و هشتاد', .7, k * .02), TR3[z[0]], TR3[z[1]], TR3[z[2]]); });
      q3.set(p(3, 'چهارضلعی', .8), Q3); q3d.set(p(3, 'سیصد و شصت', .8), Q3[0], Q3[2]);
      pop(t4, 440, 392, p(4, .1, .6));
      dotAt(d4[2], C4, p(4, 0, .5)); dotAt(d4[0], P4, p(4, 'هر نقطه', .5)); dotAt(d4[1], P4b, p(4, 'قرینه‌اش', .5));
      s4[0].set(p(4, 'دو طرف', .8), P4, C4); s4[1].set(p(4, 'دو طرف', .8, .03), C4, P4b);
      t4k[0].set(p(4, 'یک فاصله', .5), P4, C4, 1); t4k[1].set(p(4, 'یک فاصله', .5), C4, P4b, 1);
      pop(bye, 380, 488, p(5, 0, .7));
      bs.set(380, 488, x.cues[5] == null ? 0 : cl((t - x.cues[5] - .2) / 1.6));
    };
  };

  /* ═════════ روند حل: نقشهٔ قدم‌ها ═════════ */
  var EX = {
    bana: { st: [['تا کردن', 1, 'تا کنیم'], ['اجزای قرینه', 2, 'طاق وسط'], ['نمونه‌ها', 3, 'چند نمونه'], ['نتیجه', 4, 'یک خط تقارن']] },
    tri: { st: [['نقاله', 1, 'نقاله'], ['جمع', 2, 'شصت و هفتاد'], ['بریدن گوشه‌ها', 3, 'با قیچی'], ['خط راست', 4, 'یک خط راست'], ['۱۸۰°', 5, 'صد و هشتاد']] },
    quad: { st: [['رسم قطر', 1, 'وصل می‌کنیم'], ['دو مثلث', 2, 'مثلث بالا'], ['۱۸۰ + ۱۸۰', 3, 'صد و هشتاد'], ['چهار گوشه', 4, 'چهار گوشه']] },
    count: { st: [['نمونهٔ فرش', 1, 'نمونه را'], ['برج: عمودی', 2, 'خط عمودیِ'], ['برج: افقی', 3, 'روی یک خط افقی'], ['گل', 4, 'گل سفید'], ['جواب', 5, 'بیش از یکی']] },
    bis: { st: [['داده‌ها', 1, 'از روی شکل'], ['مثلث کوچک', 2, 'مثلث کوچکِ'], ['نیمساز', 3, 'نیمساز است'], ['مثلث بزرگ', 4, 'مثلث بزرگِ'], ['زاویهٔ بیرونی', 5, 'روی یک خط راست']] },
    garden: { st: [['چهارضلعی', 1, 'چهار ضلع'], ['نوار ۳۶۰', 2, 'نوار'], ['تفریق', 3, 'سیصد و شصت منهای'], ['مجموع', 4, 'مجموعشان']] },
    six: { st: [['مربع', 1, 'مربع سبز'], ['مثلث', 2, 'مثلث صورتی'], ['بعلاوه', 3, 'شکل بعلاوه'], ['پنج‌ضلعی', 4, 'پنج‌ضلعی'], ['بی‌تقارن', 5, 'ذوزنقهٔ بنفش']] },
    sums: { st: [['محک', 1, 'محک'], ['الف', 2, 'الف'], ['ب', 3, 'کسر'], ['پ', 4, 'جمعشان'], ['ت', 5, 'زاویهٔ صفر'], ['جواب', 6, 'دستهٔ ب']] },
    trap: { st: [['خط تقارن', 1, 'یک خط عمودی'], ['قاعدهٔ پایین', 2, 'گونیا'], ['قاعدهٔ بالا', 3, 'کمی بالاتر'], ['وصل کردن', 4, 'به ترتیب وصل'], ['تا کردن', 5, 'تا کنیم']] },
    iso: { st: [['خط و قاعده', 1, 'یک خط عمودی'], ['رأس', 2, 'پنج سانتی‌متر'], ['یک خط', 3, 'برابر شدند'], ['مواظب باش', 4, 'مواظب']] },
    arch: { st: [['مستطیل و طاق‌نما', 2, 'یک مستطیل'], ['مناره‌ها', 3, 'دو منارهٔ'], ['ارگ سمنان', 4, 'سردر'], ['خط تقارن', 5, 'خط تقارن عمودی']] },
    m4: { st: [['مربع بزرگ', 1, 'یک مربع بزرگ'], ['عمودی و افقی', 2, 'خط عمودی'], ['دو قطر', 3, 'دو قطر']] },
    m1: { st: [['چوب وسط؟', 1, 'چوب‌های وسط'], ['چوب کناری', 2, 'هشت چوب'], ['آزمون ۴ خط', 3, 'تا کن'], ['جواب', 4, 'هیچ']] },
    m2: { st: [['دو چوب بالا', 1, 'دو چوب بالایی'], ['عمودی می‌ماند', 2, 'خط عمودی'], ['بقیه نه', 3, 'خط افقی'], ['راه دیگر', 4, 'راه دیگر']] },
    m3: { st: [['۴ چوب وسط', 1, 'چهار چوبِ وسط'], ['مربع: ۴ خط', 2, 'مربع چهار'], ['بعلاوه', 3, 'راه دیگر'], ['کمترین', 4, 'کمترین']] },
    lens: { st: [['سرِ زرافه', 1, 'از سرِ زرافه'], ['پاها', 2, 'برای پاها'], ['هم‌فاصله', 3, 'هر نقطه'], ['مرکز تقارن', 4, 'تقارن مرکزی']] }
  };
  TB.solve(A, EX);
  return A;
});
