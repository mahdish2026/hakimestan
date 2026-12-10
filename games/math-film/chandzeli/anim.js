/*!
 * math-film/chandzeli/anim.js — پویانمایی صحنه‌های فیلم «چندضلعی‌ها و مجموع زاویه‌های آنها» (صفحه‌های ۱۱۸ تا ۱۲۳ ریاضی پنجم)
 * هر پرسش: تصویر رنگی تازه (img/aNN.jpg) ← صحنهٔ زنده و هم‌گام با گفتار. ابزارها: ../anim-kit.js → tools()
 * قاعده: هیچ چیز یکهو نه. جدول خانه‌به‌خانه با نشانه‌های روی شکل (زاویهٔ راست، فلش‌های موازی، کمان‌های برابر، خط‌های تقارن) پر می‌شود؛
 * چهار گوشه واقعاً بریده می‌شوند و دور یک نقطه می‌نشینند؛ خط‌کش واقعی روی تکه‌های قطر می‌نشیند و می‌خواند؛ خانه‌های شطرنجی شمرده می‌شوند؛
 * شکل‌ها روی قطرشان تا می‌شوند؛ رسم‌ها با خط‌کش از محل برخورد قطرها و وصل کردن رأس‌به‌رأس انجام می‌شوند.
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
  function nm(p, s, col, size) { var e = T(p, 0, 0, s, { size: size || 22, w: 900, fill: col || INK, stroke: '#fff', sw: 5, raw: true }); op(e, 0); return e; }
  function nmAt(e, P1, dx, dy, a) { at(e, P1[0] + dx, P1[1] + dy); op(e, a); }
  function nl(p, s, col, size) { var e = T(p, 0, 0, s, { size: size || 20, w: 900, fill: col || INK, stroke: '#fff', sw: 5, ltr: true }); op(e, 0); return e; }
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

  /* ───────── شروع فیلم: کارت درس ───────── */
  A.intro = function (sv, cx) {
    var W = Wm(cx), bd = K.board(sv), art = K.art(sv, cx.art);
    var rib = g(sv); K.rr(rib, -290, -40, 580, 80, 40, C.teal); T(rib, 0, 2, 'چندضلعی‌ها و مجموع زاویه‌ها', { size: 40, fill: '#fff', w: 900 });
    var chp = g(sv); K.rr(chp, -255, -22, 510, 44, 22, GOLD); T(chp, 0, 1, 'ریاضی پنجم · فصل ۴ · صفحه‌های ۱۱۸ تا ۱۲۳', { size: 20, fill: '#5c3d00', w: 900 });
    /* پنج چهارضلعی */
    var KINDS = [['trap', 'ذوزنقه', ORA, '#fff4e6'], ['para', 'متوازی‌الاضلاع', PNK, '#fff0f6'], ['rect', 'مستطیل', BLUE, '#e7f5ff'], ['rhom', 'لوزی', GRN, '#ebfbee'], ['sq', 'مربع', PUR, '#f3f0ff']];
    var cards = KINDS.map(function (k) {
      var c = K.card(sv, sv, 136, 150, { fill: k[3], stroke: k[2] }), pts = shp(k[0], 0, -14, k[0] === 'rhom' ? 36 : 30);
      S(c, 'path', { d: pathL(pts, true), fill: '#fff', stroke: k[2], 'stroke-width': 3.5, 'stroke-linejoin': 'round' });
      T(c, 0, 52, k[1], { size: k[1].length > 8 ? 15 : 19, w: 900, fill: k[2] }); return c;
    });
    var fN = [W(1, 'ذوزنقه'), W(1, 'متوازی‌الاضلاع'), W(1, 'مستطیل'), W(1, 'لوزی'), W(1, 'مربع')];
    /* چهار زاویهٔ یک چهارضلعی: چند درجه؟ */
    var c1 = K.card(sv, sv, 300, 230, { fill: '#fff9db', stroke: '#fab005' }), Q = [[-95, -50], [-110, 60], [100, 75], [80, -70]];
    S(c1, 'path', { d: pathL(Q, true), fill: '#fff', stroke: INK, 'stroke-width': 3 });
    var aq = [GRN, ORA, PUR, SKY].map(function (col) { return ang(c1, { col: col, r: 24, fo: .35 }); }), qm = nl(c1, '؟ = جمع چهار زاویه', INK, 20);
    /* قطرها */
    var c2 = K.card(sv, sv, 300, 230, { fill: '#e7f5ff', stroke: '#74c0fc' }), PQ = shp('para', 0, -6, 62);
    S(c2, 'path', { d: pathL(PQ, true), fill: '#fff', stroke: PNK, 'stroke-width': 3.5 });
    var d1 = sgm(c2, BLUE, 3.5), d2 = sgm(c2, BLUE, 3.5), dm = dotE(c2, ORA, 6);
    T(c2, 0, 92, 'قطر: رأس به رأس روبه‌رو', { size: 18, w: 900, fill: BLUE });
    var boy = K.kid(sv, sv, 150, 300, { s: .85, shirt: '#2f9e44' }), boy2 = K.kid(sv, sv, 610, 300, { s: .85, shirt: '#1c7ed6', ph: 1.3 });
    var note = K.card(sv, sv, 330, 120, { fill: '#fff9db', stroke: '#fab005' });
    T(note, 0, -22, 'اول خودت فکر کن', { size: 26, w: 900, raw: true }); T(note, 0, 26, 'جوابت را بنویس، بعد «ادامه»', { size: 24, fill: C.green, w: 900, raw: true });
    var bs = K.burst(sv, 18);
    var fD = W(1, 'چند درجه'), fQ = W(2, 'قطرها'), fP = W(2, 'پاره‌خط‌هایی'), fR = W(2, 'رازهایی');
    return function (t, P, x) {
      bd.set(x.clk);
      var sh = P(1, 0, 1.1); art.set(1 - sh, t);
      pop(rib, 380, 372, P(0, .1, .8) * (1 - sh)); pop(chp, 380, 436, P(0, .3, .7) * (1 - sh));
      var o1 = 1 - P(1, fD - .02, .6);
      cards.forEach(function (c, k) { pop(c, 92 + k * 144, 200, P(1, fN[k], .6) * o1); });
      var o2 = 1 - P(2, 0, .6);
      pop(c1, 380, 290, P(1, fD - .02, .7) * o2);
      [[0, 1, 3], [1, 2, 0], [2, 3, 1], [3, 0, 2]].forEach(function (q, k) { aq[k].set(P(1, fD + k * .04, .9), Q[q[0]], Q[q[1]], Q[q[2]]); });
      at(qm, 0, 104); op(qm, P(1, fD + .1, .6));
      var o3 = 1 - P(3, 0, .6);
      pop(c2, 380, 290, P(2, fQ - .03, .7) * o3);
      d1.set(P(2, fP, 1.1), PQ[0], PQ[2]); d2.set(P(2, fP + .06, 1.1), PQ[1], PQ[3]);
      var M = inter(PQ[0], PQ[2], PQ[1], PQ[3]); dotAt(dm, M, P(2, fR, .5), 1 + .3 * Math.sin(x.clk * 5));
      var kd = P(3, 0, .8); op(boy.g, kd); op(boy2.g, kd); boy.set(x.clk, { arm: 140 + Math.sin(x.clk * 5) * 18 }); boy2.set(x.clk, { arm2: -140 + Math.sin(x.clk * 5 + 1) * 18 });
      pop(note, 380, 300, P(3, .15, .7));
      bAt(bs, 380, 290, t, x, 2, fR);
    };
  };

  /* ───────── ص۱۱۸: کاشی‌کاری و چندضلعی‌ها ───────── */
  A.tiles = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['کاشی در معماری ایران', 0, W(0, 'معماری سنتی')], ['شوش و تخت جمشید', 0, W(0, 'شوش')], ['از چندضلعی‌ها', 0, W(0, 'از چندضلعی‌ها')], ['کاشی مربعی: هر سطحی', 1, W(1, 'هر سطحی')]], gap: 180, cs: 19, until: 1 }), L = Q.layer;
    var O = [250, 250], s = 78, cols = ['#ffa94d', '#74c0fc', '#8ce99a', '#e599f7'];
    /* چهار مربع دور نقطهٔ O */
    var sq4 = [[-1, -1], [0, -1], [0, 0], [-1, 0]].map(function (o, k) { var e = K.rr(L, 0, 0, s, s, 3, cols[k], '#495057', 2.5); op(e, 0); return { e: e, o: o }; });
    var rm = [0, 1, 2, 3].map(function () { return rtm(L, RED); }), rm1 = [0, 1, 2, 3].map(function () { return rtm(L, '#e8590c'); }), dO = dotE(L, RED, 7);
    /* کاشی‌کاری کف: ردیف‌ها پر می‌شوند */
    var floor = [], r, q; for (r = 0; r < 4; r++) for (q = 0; q < 5; q++) { var e2 = K.rr(L, 60 + q * 76, 118 + r * 76, 74, 74, 3, (r + q) % 2 ? '#d0ebff' : '#a5d8ff', '#1971c2', 1.5); op(e2, 0); floor.push(e2); }
    /* ستاره، شش‌ضلعی و لوزی */
    var hexes = [], H = 30, hx; for (r = 0; r < 3; r++) for (q = 0; q < 4; q++) {
      hx = [110 + q * H * 1.5, 170 + r * H * 1.732 + (q % 2) * H * .866];
      var hp = []; for (var k = 0; k < 6; k++) hp.push(pol(hx, H, k * 60));
      var e3 = S(L, 'path', { d: pathL(hp, true), fill: (r + q) % 2 ? '#63e6be' : '#38d9a9', stroke: '#087f5b', 'stroke-width': 2 }); op(e3, 0); hexes.push(e3);
    }
    var star = g(L), SC = [470, 250]; for (k = 0; k < 6; k++) { var a0 = k * 60, rp = [SC, pol(SC, 50, a0 - 30), pol(SC, 86, a0), pol(SC, 50, a0 + 30)]; S(star, 'path', { d: pathL(rp, true), fill: k % 2 ? '#4dabf7' : '#1c7ed6', stroke: '#fff', 'stroke-width': 2 }); } op(star, 0);
    var rhs = g(L); for (k = 0; k < 3; k++) { var c0 = [610, 200 + k * 70]; S(rhs, 'path', { d: pathL([[c0[0], c0[1] - 32], [c0[0] + 28, c0[1]], [c0[0], c0[1] + 32], [c0[0] - 28, c0[1]]], true), fill: ['#ffd43b', '#ff8787', '#b197fc'][k], stroke: '#495057', 'stroke-width': 2 }); } op(rhs, 0);
    var lH = pc(sv, L, 'شش‌ضلعی', TEAL, '#e6fcf5', 15), lS = pc(sv, L, 'ستاره', BLUE, '#e7f5ff', 15), lR = pc(sv, L, 'لوزی', ORA, '#fff4e6', 15);
    /* چندضلعی: شکل بسته از پاره‌خط‌ها */
    var PG = [[150, 300], [240, 250], [330, 290], [310, 400], [190, 410]], pg = poly(L, PUR, 'rgba(151,117,250,.18)', 4);
    var c90 = eqc(sv, L, '90° + 90° + 90° + 90° = 360°', RED, 18), cOK = pc(sv, L, 'یک دور کامل، بی‌فاصله', GRN, '#ebfbee', 16), cF = pc(sv, L, 'کف را می‌پوشاند', BLUE, '#e7f5ff', 16);
    var cP = ch(sv, L, 'چندضلعی: شکل بسته با پاره‌خط‌ها', { size: 18, ltr: false, bg: C.teal, fill: '#fff' }), cQ = pc(sv, L, 'این درس: چهارضلعی‌ها', PUR, '#f3f0ff', 16);
    var thk = think(sv, L), bs = K.burst(L, 16);
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x);
      var a1 = p(2, 'چهار گوشهٔ مربع', 1), o1 = 1 - p(2, 'بی‌فاصله', .8, .02), o2 = 1 - p(3, 0, .6);
      var one = p(2, 'چهار گوشهٔ مربع', .7), c1 = [[O[0], O[1]], [O[0] + s, O[1]], [O[0] + s, O[1] + s], [O[0], O[1] + s]];
      c1.forEach(function (c, k) { rm1[k].set(cl(p(2, 'هر کدام نود', .5, k * .02)) * (1 - p(2, 'وقتی چهار', .5)), c, c1[(k + 1) % 4], c1[(k + 3) % 4], 16); });
      sq4.forEach(function (it, k) { var u = k === 2 ? 1 : eo(cl(p(2, 'چهار مربع', .9, k * .03))), fx = O[0] + it.o[0] * s, fy = O[1] + it.o[1] * s, dx = (it.o[0] + .5) * 160, dy = (it.o[1] + .5) * 160;
        at(it.e, fx + dx * (1 - u), fy + dy * (1 - u)); op(it.e, (k === 2 ? one : cl(u * 3)) * o1 * sh); });
      [[[O[0], O[1] - 1], [O[0] - 1, O[1]]], [[O[0] + 1, O[1]], [O[0], O[1] - 1]], [[O[0], O[1] + 1], [O[0] + 1, O[1]]], [[O[0] - 1, O[1]], [O[0], O[1] + 1]]].forEach(function (pp, k) { rm[k].set(p(2, 'دور یک نقطه', .5, k * .03) * o1, O, pp[0], pp[1], 18); });
      dotAt(dO, O, p(2, 'دور یک نقطه', .5) * o1);
      floor.forEach(function (e, k) { op(e, p(2, 'بی‌فاصله', .25, (k % 5) * .012 + Math.floor(k / 5) * .03) * o2 * sh); });
      hexes.forEach(function (e, k) { op(e, p(3, 'شش‌ضلعی‌ها', .3, k * .01) * (1 - p(4, 0, .6))); });
      pop(star, 0, 0, p(3, 'ستاره‌ها', .6) * (1 - p(4, 0, .6))); at(star, 0, 0, 1);
      op(rhs, p(3, 'لوزی‌ها', .6) * (1 - p(4, 0, .6)));
      chipAt(lH, 180, 362, p(3, 'شش‌ضلعی‌ها', .5), p(4, 0, .5)); chipAt(lS, 470, 352, p(3, 'ستاره‌ها', .5), p(4, 0, .5)); chipAt(lR, 610, 402, p(3, 'لوزی‌ها', .5), p(4, 0, .5));
      pg.set(p(4, 'شکل‌هایی بسته', 1.6), PG);
      wb(c90, 585, 150, p(2, 'چهار نود درجه', 1.2), o2); chipAt(cOK, 585, 205, p(2, 'یک دور کامل', .5), p(3, 0, .5)); chipAt(cF, 585, 255, p(2, 'بی‌فاصله', .5), p(3, 0, .5));
      wb(cP, 560, 150, p(4, 'یعنی', 1.2)); chipAt(cQ, 560, 210, p(4, 'چهارضلعی‌ها', .5));
      thk(x, sh, 380, 300);
      bAt(bs, O[0], O[1], t, x, 2, W(2, 'یک دور کامل'));
    };
  };

  /* ───────── ص۱۱۸ فعالیت ۱: جدول چهارضلعی‌ها (خانه‌به‌خانه، با نشانه‌های روی شکل بزرگ) ───────── */
  A.table = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['صبا و مبینا', 0, W(0, 'صبا')], ['جدول را کامل کنید', 0, W(0, 'جدول')]], gap: 260 }), L = Q.layer;
    var X1 = 520, CW = 98, RH = 42, Y0 = 116, HY = 48;
    var KD = ['trap', 'para', 'rect', 'rhom', 'sq'], NM = ['ذوزنقه', 'متوازی‌الاضلاع', 'مستطیل', 'لوزی', 'مربع'];
    var VAL = [['۰', 'x', 'x', 'x', '۱'], ['۰', 'v', 'v', 'x', '۰'], ['۴', 'v', 'v', 'x', '۲'], ['۰', 'v', 'v', 'v', '۲'], ['۴', 'v', 'v', 'v', '۴']];
    var PRE = { '2|0': 1, '1|1': 1, '3|2': 1, '4|0': 1, '4|1': 1, '4|2': 1, '4|3': 1, '4|4': 1 };
    function colX(k) { return X1 - CW * (k + .5); } function rowY(r) { return Y0 + HY + RH * (r + .5); }
    var tb = g(L);
    K.rr(tb, 22, Y0 - 6, 720, HY + 5 * RH + 12, 10, '#f3f0ff', '#7950f2', 3);
    K.rr(tb, X1 + 4, Y0, 210, HY - 4, 6, '#ffa94d'); T(tb, X1 + 109, Y0 + HY / 2, 'چهارضلعی', { size: 18, w: 900, fill: INK });
    var FT = ['تعداد زاویه‌های راست', 'ضلع‌های روبه‌رو باهم موازی‌اند', 'زاویه‌های روبه‌رو باهم برابرند', 'همهٔ ضلع‌ها برابرند', 'تعداد خط‌های تقارن'];
    FT.forEach(function (f, r) { K.rr(tb, X1 + 4, Y0 + HY + RH * r + 2, 210, RH - 4, 6, '#ffc078'); T(tb, X1 + 109, rowY(r), f, { size: 14, w: 800, fill: INK }); });
    for (var k = 0; k < 5; k++) { K.rr(tb, colX(k) - CW / 2 + 3, Y0, CW - 6, HY - 4, 6, '#ffa94d'); for (var r = 0; r < 5; r++) K.rr(tb, colX(k) - CW / 2 + 3, Y0 + HY + RH * r + 2, CW - 6, RH - 4, 6, '#ffe8cc'); }
    var icons = KD.map(function (kd, k) { var e = S(tb, 'path', { d: pathL(shp(kd, colX(k), Y0 + HY / 2 - 2, kd === 'rhom' ? 15 : 13), true), fill: '#fff', stroke: INK, 'stroke-width': 2 }); return e; });
    var qmk = T(tb, colX(4), Y0 + HY / 2, '؟', { size: 24, w: 900, fill: INK, raw: true });
    var hlC = K.rr(L, 0, Y0 - 3, CW - 2, HY + 5 * RH + 4, 8, 'rgba(255,212,59,.28)', '#fab005', 3); op(hlC, 0);
    var hlR = K.rr(L, 26, 0, 712, RH - 2, 8, 'none', PNK, 3); op(hlR, 0);
    var cells = KD.map(function (kd, k) { return VAL[k].map(function (v, r) {
      var e = v === 'v' ? vmark(L) : v === 'x' ? xmark(L) : nl(L, v, INK, 20);
      return { e: e, x: colX(k), y: rowY(r), pre: PRE[k + '|' + r] };
    }); });
    /* شکل بزرگ پایین: نشانه‌ها برای ستونِ در حال بررسی */
    var DX = 190, DY = 452, dem = KD.map(function (kd) {
      var pts = shp(kd, DX, DY, kd === 'rhom' ? 48 : kd === 'rect' || kd === 'trap' ? 40 : 42), c = g(L);
      var body = poly(c, INK, '#fff', 3.5), rts = [0, 1, 2, 3].map(function () { return rtm(c, RED); });
      var arcs = [0, 1, 2, 3].map(function (i) { var col = kd === 'trap' ? (i < 2 ? PNK : BLUE) : (i % 2 ? BLUE : PNK); return ang(c, { col: col, r: 20, fo: .3 }); });
      var pa = [0, 1, 2, 3].map(function () { return parr(c, BLUE); }), tk = [0, 1, 2, 3].map(function () { return tks(c, PUR); });
      var sy = [0, 1, 2, 3].map(function () { return sgm(c, GRN, 3, '8 6'); });
      var ex1 = sgm(c, RED, 2.5, '5 5'), ex2 = sgm(c, RED, 2.5, '5 5');
      op(c, 0); return { kd: kd, pts: pts, c: c, body: body, rts: rts, arcs: arcs, pa: pa, tk: tk, sy: sy, ex1: ex1, ex2: ex2 };
    });
    var res = NM.map(function (n, k) { var v = VAL[k]; return pc(sv, L, n + ': ' + [v[0], v[1] === 'v' ? '✓' : '✗', v[2] === 'v' ? '✓' : '✗', v[3] === 'v' ? '✓' : '✗', v[4]].join(' ، '), INK, '#fff9db', 16); });
    var cEnd = ch(sv, L, 'مربع = مستطیل + لوزی', { size: 20, ltr: false, bg: C.teal, fill: '#fff' });
    var thk = think(sv, L), bs = K.burst(L, 18);
    /* برای هر ستون: [جمله، سوزن‌های پنج ردیف] */
    var PLAN = { 4: [2, ['چهار زاویهٔ راست', 'موازی‌اند', 'زاویه‌های روبه‌رو برابرند', 'همهٔ ضلع‌ها برابرند', 'چهار خط تقارن']],
      0: [3, ['زاویهٔ راست ندارد', 'نه هر دو جفت', 'روبه‌رویش برابر نیستند', 'ضلع‌هایش هم برابر نیستند', 'یک خط تقارن']],
      1: [4, ['زاویهٔ راست ندارد', 'ضلع‌های روبه‌رو موازی‌اند', 'زاویه‌های روبه‌رو برابرند', 'همهٔ ضلع‌ها برابر نیستند', 'خط تقارن ندارد']],
      2: [5, ['چهار زاویهٔ راست', 'ضلع‌های روبه‌رو موازی', 'زاویه‌های روبه‌رو برابر', 'همهٔ ضلع‌ها برابر نیستند', 'دو خط تقارن']],
      3: [6, ['زاویهٔ راست ندارد', 'ضلع‌های روبه‌رو موازی', 'زاویه‌های روبه‌رو برابر', 'همهٔ ضلع‌ها برابرند', 'دو خط تقارن']] };
    var SYM = { sq: [[0, 2, 'd'], [1, 3, 'd'], ['v'], ['h']], rect: [['v'], ['h']], rhom: [[0, 2, 'd'], [1, 3, 'd']], trap: [['v']], para: [] };
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x);
      op(tb, sh);
      var sqOn = p(2, 'این شکل مربع است', .6); op(qmk, 1 - sqOn); op(icons[4], sqOn);
      /* ستون و ردیف فعال */
      var act = -1; [4, 0, 1, 2, 3].forEach(function (k) { if (x.cues[PLAN[k][0]] != null && t >= x.cues[PLAN[k][0]]) act = k; });
      if (x.cues[7] != null && t >= x.cues[7]) act = -1;
      if (act >= 0) { at(hlC, colX(act) - CW / 2 + 1, 0); op(hlC, sh); } else op(hlC, 0);
      var rowAct = -1;
      cells.forEach(function (col, k) { col.forEach(function (c, r) {
        var pl = PLAN[k], a = c.pre ? sh : p(pl[0], pl[1][r], .5), fl = c.pre ? glow(p(pl[0], pl[1][r], 1.2)) : 0;
        if (act === k && p(pl[0], pl[1][r], .01) > 0) rowAct = r;
        pop(c.e, c.x, c.y, cl(a) * (1 + .35 * fl));
      }); });
      if (rowAct >= 0 && act >= 0) { at(hlR, 0, rowY(rowAct) - RH / 2 + 1); op(hlR, .9); } else op(hlR, 0);
      /* شکل بزرگ */
      dem.forEach(function (d, k) {
        var pl = PLAN[k], on = act === k ? 1 : 0, s0 = p(pl[0], 0, .6); op(d.c, on * s0);
        if (!on) return; var pts = d.pts, kd = d.kd, a0 = p(pl[0], pl[1][0], .8), a1 = p(pl[0], pl[1][1], .8), a2 = p(pl[0], pl[1][2], .8), a3 = p(pl[0], pl[1][3], .8), a4 = p(pl[0], pl[1][4], 1.2);
        d.body.set(s0, pts);
        var nb = function (i) { return [pts[(i + 3) % 4], pts[(i + 1) % 4]]; };
        for (var i = 0; i < 4; i++) {
          var n2 = nb(i);
          if (kd === 'sq' || kd === 'rect') d.rts[i].set(a0 * (1 - a2), pts[i], n2[0], n2[1], 13); else d.rts[i].set(0);
          d.arcs[i].set(kd === 'sq' || kd === 'rect' ? a2 : Math.max(a0 * (1 - cl(a1 * 3)), a2), pts[i], n2[0], n2[1]);
          var par = kd === 'trap' ? (i === 0 || i === 2) : true;
          d.pa[i].set(par ? a1 * (1 - a2) : 0, pts[i], pts[(i + 1) % 4], i % 2 ? 2 : 1);
          var tn = kd === 'sq' || kd === 'rhom' ? 1 : kd === 'trap' ? [2, 1, 3, 1][i] : (i % 2 ? 2 : 1);
          d.tk[i].set(a3 * (1 - a4), pts[i], pts[(i + 1) % 4], tn);
        }
        if (kd === 'trap') { var X = inter(pts[0], pts[3], pts[1], pts[2]); d.ex1.set(a1 * (1 - a2), pts[3], X); d.ex2.set(a1 * (1 - a2), pts[2], X); } else { d.ex1.set(0); d.ex2.set(0); }
        var M = inter(pts[0], pts[2], pts[1], pts[3]), hv = kd === 'rhom' ? 0 : 1;
        SYM[kd].forEach(function (s2, j) {
          var u = cl(a4 * SYM[kd].length - j), P1, P2;
          if (s2[0] === 'v') { var tm = mid(pts[0], pts[1]), bm = mid(pts[3], pts[2]); P1 = [tm[0], tm[1] - 14]; P2 = [bm[0], bm[1] + 14]; }
          else if (s2[0] === 'h') { var lm = mid(pts[0], pts[3]), rmd = mid(pts[1], pts[2]); P1 = [lm[0] - 14, lm[1]]; P2 = [rmd[0] + 14, rmd[1]]; }
          else { P1 = l2(M, pts[s2[0]], 1.18); P2 = l2(M, pts[s2[1]], 1.18); }
          d.sy[j].set(u, P1, P2);
        }); void hv;
        for (var j2 = SYM[kd].length; j2 < 4; j2++) d.sy[j2].set(0);
      });
      res.forEach(function (c, k) { var pl = PLAN[k]; chipAt(c, 540, 432, act === k ? p(pl[0], pl[1][4], .6, .06) : 0); });
      wb(cEnd, 540, 432, p(7, 'همهٔ ویژگی‌ها', 1.2));
      if (x.cues[7] != null && t >= x.cues[7]) { op(hlC, 0); var gq = glow((t - x.cues[7]) / 4 % 1); at(hlC, colX(4) - CW / 2 + 1, 0); op(hlC, .5 + .5 * gq); }
      thk(x, sh, 190, 432);
      bAt(bs, colX(4), Y0 + 30, t, x, 2, W(2, 'این شکل مربع است'));
    };
  };

  /* ───────── ص۱۱۹ فعالیت ۲: روش زهرا (بریدن چهار گوشه و چیدن دور یک نقطه) ───────── */
  A.zahra = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['مجموع زاویه‌های چهارضلعی = ؟', 0, W(0, 'مجموع زاویه‌ها')], ['روش زهرا: بریدن گوشه‌ها', 1, W(1, 'جدا کردن')]], gap: 345, until: 1 }), L = Q.layer;
    /* رأس‌ها به ترتیب پادساعتگرد روی صفحه: بالا چپ، پایین چپ، پایین راست، بالا راست */
    var V = [[110, 120], [80, 330], [320, 370], [290, 95]], N = 4, Mc = [(V[0][0] + V[1][0] + V[2][0] + V[3][0]) / 4, (V[0][1] + V[1][1] + V[2][1] + V[3][1]) / 4];
    var COL = [GRN, ORA, PUR, SKY], O = [545, 285];
    var outline = poly(L, INK, 'none', 3.5), cut1 = sgm(L, INK, 2.5, '7 6'), cut2 = sgm(L, INK, 2.5, '7 6');
    var al = [], st = [], th = [], acc = 0, i;
    for (i = 0; i < N; i++) { var nx = V[(i + 1) % N], pv = V[(i + 3) % N], s0 = nrm(dirA(V[i], nx)), e0 = nrm(dirA(V[i], pv)), sw = nrm(e0 - s0); st.push(s0); al.push(sw); }
    var pcs = V.map(function (v, k) {
      var c = g(L), nx2 = V[(k + 1) % N], pv2 = V[(k + 3) % N], pts = [v, mid(v, nx2), Mc, mid(pv2, v)];
      S(c, 'path', { d: pathL(pts, true), fill: '#fff', stroke: INK, 'stroke-width': 2.5, 'stroke-linejoin': 'round' });
      S(c, 'path', { d: wedge(v, 34, st[k], al[k]), fill: COL[k], opacity: .85 });
      op(c, 0); th.push(acc); acc += al[k]; return { c: c, v: v };
    });
    var scis = g(L); S(scis, 'path', { d: 'M0 0 L26 -5 L27 -1 Z', fill: '#adb5bd', stroke: '#495057', 'stroke-width': 1.2 }); S(scis, 'path', { d: 'M0 0 L26 5 L27 1 Z', fill: '#ced4da', stroke: '#495057', 'stroke-width': 1.2 });
    S(scis, 'circle', { cx: -9, cy: -6, r: 6, fill: 'none', stroke: RED, 'stroke-width': 3 }); S(scis, 'circle', { cx: -9, cy: 6, r: 6, fill: 'none', stroke: RED, 'stroke-width': 3 }); op(scis, 0);
    var dO = dotE(L, RED, 7), ring = S(L, 'circle', { cx: O[0], cy: O[1], r: 46, fill: 'none', stroke: RED, 'stroke-width': 4, 'stroke-dasharray': '289', 'stroke-dashoffset': 289 }); op(ring, 0);
    var l360 = nl(L, '360°', RED, 26);
    var c1 = pc(sv, L, 'چهار تکه، هر کدام یک گوشه', INK, '#fff9db', 16), c2 = pc(sv, L, 'رأس‌ها روی یک نقطه', RED, '#fff5f5', 16), c3 = pc(sv, L, 'نه فاصله، نه روی هم', GRN, '#ebfbee', 16);
    var cA = ch(sv, L, 'مجموع زاویه‌های چهارضلعی = ۳۶۰°', { size: 20, ltr: false, bg: C.teal, fill: '#fff' });
    var thk = think(sv, L), bs = K.burst(L, 18);
    var m01 = mid(V[0], V[1]), m23 = mid(V[2], V[3]), m12 = mid(V[1], V[2]), m30 = mid(V[3], V[0]);
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x);
      var cutA = p(2, 'از روی دو خط‌چین', 1.4), sep = p(2, 'چهار تکه شد', .8), mv = p(3, 'رأس هر چهار', 2.6), onePt = p(3, 'روی یک نقطه', .5);
      outline.set(sh * (1 - sep), V);
      cut1.set(sh, l2(m01, m23, -.04), l2(m01, m23, 1.04), 1 - sep); cut2.set(sh, l2(m12, m30, -.04), l2(m12, m30, 1.04), 1 - sep);
      /* قیچی روی خط‌چین‌ها راه می‌رود */
      var sp = cutA < .5 ? l2(m01, m23, cutA * 2) : l2(m12, m30, (cutA - .5) * 2);
      at(scis, sp[0], sp[1], 1, cutA < .5 ? svgA(m01, m23) : svgA(m12, m30)); op(scis, cutA > 0 && cutA < 1 ? 1 : 0);
      pcs.forEach(function (pc0, k) {
        op(pc0.c, sh);
        var ex = [(pc0.v[0] - Mc[0]) * .12 * eo(sep), (pc0.v[1] - Mc[1]) * .12 * eo(sep)];
        var u = eio(cl(mv * 1.3 - k * .1)), q = l2(add(pc0.v, ex), O, u), r = lerp(0, th[k] - st[k], u);
        if (u <= 0) pc0.c.setAttribute('transform', 'translate(' + ex[0].toFixed(1) + ' ' + ex[1].toFixed(1) + ')'); else rotTo(pc0.c, pc0.v, q, r);
      });
      dotAt(dO, O, onePt * (1 - p(4, 'کامل پر کردند', .5)));
      var rg = p(4, 'یک دور کامل', 1.4); op(ring, rg > 0 ? 1 : 0); ring.setAttribute('stroke-dashoffset', (289 * (1 - eio(rg))).toFixed(1));
      nmAt(l360, O, 0, -140, p(5, 'سیصد و شصت درجه است', .6));
      chipAt(c1, 585, 440, p(2, 'هر تکه یک گوشهٔ', .5), p(3, 0, .5)); chipAt(c2, 400, 470, p(3, 'روی یک نقطه', .5), p(4, 0, .5)); chipAt(c3, 400, 470, p(4, 'نه فاصله‌ای', .5), p(5, 0, .5));
      wb(cA, 380, 480, p(5, 'پس مجموع', 1.2));
      thk(x, sh, 545, 285);
      bAt(bs, O[0], O[1], t, x, 4, W(4, 'یک دور کامل'));
    };
  };

  /* ───────── ص۱۱۹ فعالیت ۲: روش فریبا (قطر و دو مثلث) ───────── */
  A.fariba = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['روش فریبا: رسم یک قطر', 0, W(0, 'رسم یک قطر')], ['دو مثلث', 0, W(0, 'دو مثلث')]], gap: 280 }), L = Q.layer;
    var Aa = [290, 118], Bb = [470, 284], Pp = [200, 452], Tt = [80, 246], OFF = 46;
    var out = poly(L, INK, 'none', 4);
    var dg = sgm(L, INK, 3.5, '9 7'), ru = mrul(L, 40, 9), pen = pencilE(L);
    var g1 = g(L), g2 = g(L); /* هر مثلث با کمان‌هایش در گروه خودش تا بتواند جابه‌جا شود */
    var tr1 = poly(g1, '#e67700', 'rgba(255,212,59,.45)', 3), tr2 = poly(g2, BLUE, 'rgba(116,192,252,.45)', 3);
    var a1 = [ang(g1, { col: '#e67700', r: 30, fo: .35 }), ang(g1, { col: '#e67700', r: 26, fo: .35 }), ang(g1, { col: '#e67700', r: 30, fo: .35 })];
    var a2 = [ang(g2, { col: BLUE, r: 38, fo: .35 }), ang(g2, { col: BLUE, r: 26, fo: .35 }), ang(g2, { col: BLUE, r: 38, fo: .35 })];
    var n1 = g(g1); S(n1, 'circle', { r: 17, fill: '#e67700' }); T(n1, 0, 1, '۱', { size: 20, w: 900, fill: '#fff', raw: true }); op(n1, 0);
    var n2 = g(g2); S(n2, 'circle', { r: 17, fill: BLUE }); T(n2, 0, 1, '۲', { size: 20, w: 900, fill: '#fff', raw: true }); op(n2, 0);
    var nA = nm(L, 'آ'), nB = nm(L, 'ب'), nP = nm(L, 'پ'), nT = nm(L, 'ت');
    var e1 = eqc(sv, L, 'مثلث ۱: ۱۸۰°', '#e67700', 18), e2 = eqc(sv, L, 'مثلث ۲: ۱۸۰°', BLUE, 18), cS = pc(sv, L, 'زاویهٔ آ و پ: دو تکه', PNK, '#fff0f6', 16);
    var cJ = pc(sv, L, 'تکه‌ها دوباره کنار هم', GRN, '#ebfbee', 16), eq = eqc(sv, L, '180° + 180° = 360°', RED, 20), cA = ch(sv, L, 'جمع زاویه‌های چهارضلعی = ۳۶۰°', { size: 18, ltr: false, bg: C.teal, fill: '#fff' });
    var thk = think(sv, L), bs = K.burst(L, 18), cen1 = [(Aa[0] + Bb[0] + Pp[0]) / 3, (Aa[1] + Bb[1] + Pp[1]) / 3], cen2 = [(Aa[0] + Tt[0] + Pp[0]) / 3, (Aa[1] + Tt[1] + Pp[1]) / 3];
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x);
      var rIn = p(1, 'قطر آ پِ', .8), dr = p(1, 'وصل کرد', 1.4), split = p(1, 'دو مثلث شد', .8);
      out.set(sh, [Aa, Bb, Pp, Tt]);
      ru.place(rIn, Aa, svgA(Aa, Pp) + 0, dr >= 1 ? p(1, 'دو مثلث شد', .6) : 0);
      dg.set(dr, Aa, Pp, 1 - split); var tip = l2(Aa, Pp, eio(dr)); penAt(pen, tip, dr > 0 && dr < 1 ? 1 : 0);
      /* جدا شدن دو مثلث (جملهٔ ۴) و برگشتن */
      var apart = p(3, 'دو تکه کرده', 1) - p(4, 'دوباره کنار هم', 1);
      var dx = OFF * eio(cl(apart));
      g1.setAttribute('transform', 'translate(' + (dx * .55).toFixed(1) + ' ' + (-dx * .3).toFixed(1) + ')'); g2.setAttribute('transform', 'translate(' + (-dx * .55).toFixed(1) + ' ' + (dx * .3).toFixed(1) + ')');
      tr1.set(split, [Aa, Bb, Pp]); tr2.set(split, [Aa, Pp, Tt]);
      at(n1, cen1[0], cen1[1]); op(n1, split); at(n2, cen2[0], cen2[1]); op(n2, split);
      var s1 = p(2, 'مثلث یک', 1.2), s2 = p(2, 'و مثلث دو', 1.2);
      a1[0].set(s1, Aa, Bb, Pp); a1[1].set(s1, Bb, Aa, Pp); a1[2].set(s1, Pp, Aa, Bb);
      a2[0].set(s2, Aa, Pp, Tt); a2[1].set(s2, Tt, Aa, Pp); a2[2].set(s2, Pp, Aa, Tt);
      var gA = glow(p(3, 'زاویهٔ آ را', 1.4)), gP = glow(p(3, 'زاویهٔ پِ را', 1.4)), gBT = glow(p(3, 'زاویه‌های بِ و تِ', 1.4));
      [a1[0], a2[0]].forEach(function (a) { a.g.setAttribute('opacity', (1 - .5 * gP).toFixed(2)); });
      [a1[2], a2[2]].forEach(function (a) { a.g.setAttribute('opacity', (1 - .5 * gA).toFixed(2)); });
      [a1[1], a2[1]].forEach(function (a) { a.g.setAttribute('opacity', (1 - .6 * Math.max(gA, gP) + .6 * gBT).toFixed(2)); });
      nmAt(nA, Aa, 0, -22, sh); nmAt(nB, Bb, 22, 4, sh); nmAt(nP, Pp, -6, 26, sh); nmAt(nT, Tt, -22, 0, sh);
      wb(e1, 610, 130, p(2, 'مثلث یک صد و هشتاد', 1.2)); wb(e2, 610, 180, p(2, 'مثلث دو هم', 1.2));
      chipAt(cS, 610, 240, p(3, 'زاویهٔ آ را', .5), p(5, 0, .5)); chipAt(cJ, 610, 290, p(4, 'دوباره کنار هم', .5), p(5, 0, .5));
      wb(eq, 610, 360, p(5, 'صد و هشتاد به اضافهٔ', 1.4)); wb(cA, 590, 420, p(5, 'سیصد و شصت درجه است', 1.2));
      thk(x, sh, 600, 300);
      bAt(bs, 610, 360, t, x, 5, W(5, 'سیصد و شصت درجه است'));
    };
  };

  /* ───── اندازه‌گیری پشت سر هم با خط‌کش: segs = [[صفر, سر دیگر, سانتی‌متر]] ، m از ۰ تا n ← خط‌کش روی تکهٔ floor(m) ───── */
  function measure(ru, segs, m, fd) {
    if (m <= 0 || m >= segs.length + .001 || fd === 0) { ru.place(0); ru.read(0); return -1; }
    var k = Math.min(segs.length - 1, Math.floor(m)), f = m - k, s = segs[k];
    ru.place(cl(f * 3.2), s[0], svgA(s[0], s[1]), cl((f - .82) * 5.5)); ru.read(cl((f - .3) * 3), s[2]);
    return k;
  }
  /* متوازی‌الاضلاع از مرکز و دو نیم‌قطر */
  function pgram(C0, u, v) { return [add(C0, u), add(C0, v), add(C0, u, -1), add(C0, v, -1)]; }

  /* ───────── ص۱۲۰ فعالیت ۱ الف: اندازهٔ تکه‌های قطر در سه متوازی‌الاضلاع ───────── */
  A.pdiag = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['قطرها یکدیگر را قطع کرده‌اند', 0, W(0, 'قطع کرده‌اند')], ['اندازهٔ هر قسمت؟', 0, W(0, 'اندازه‌های هر قسمت')]], gap: 300 }), L = Q.layer;
    var PX = 36, F = [
      { C: [140, 245], u: pol([0, 0], 3 * PX, 20), v: pol([0, 0], 2 * PX, 125), col: '#e64980', lu: '۳', lv: '۲' },
      { C: [385, 245], u: pol([0, 0], 2.5 * PX, 78), v: pol([0, 0], 1.7 * PX, 168), col: '#e64980', lu: '۲۵', lv: '۱۷' },
      { C: [618, 245], u: pol([0, 0], 2.5 * PX, 160), v: pol([0, 0], 1.5 * PX, 62), col: '#e64980', lu: '۲۵', lv: '۱۵' }];
    F.forEach(function (f) {
      f.V = pgram(f.C, f.u, f.v); f.body = poly(L, f.col, '#fff', 3.5); f.d1 = sgm(L, BLUE, 3), f.d2 = sgm(L, BLUE, 3); f.dot = dotE(L, ORA, 5.5);
      f.lab = [0, 1, 2, 3].map(function () { return nl(L, '', BLUE, 18); }); f.tk = [0, 1, 2, 3].map(function () { return tks(L, PUR); });
    });
    F[0].lab.forEach(function (e, k) { setT(e, k % 2 ? F[0].lv : F[0].lu); });
    F[1].lab.forEach(function (e, k) { setT(e, k % 2 ? F[1].lv : F[1].lu); }); F[2].lab.forEach(function (e, k) { setT(e, k % 2 ? F[2].lv : F[2].lu); });
    var ru = mrul(L, PX, 4);
    var cS = pc(sv, L, 'نمونه: ۲ و ۲ ، ۳ و ۳ (سانتی‌متر)', INK, '#fff9db', 16), cMM = eqc(sv, L, '1 cm = 10 mm', ORA, 18), cU = pc(sv, L, 'اندازه‌های دو شکل دیگر: میلی‌متر', ORA, '#fff4e6', 15);
    var cM = pc(sv, L, 'وسط: ۲۵ و ۲۵ ، ۱۷ و ۱۷', INK, '#fff', 16), cR = pc(sv, L, 'راست: ۲۵ و ۲۵ ، ۱۵ و ۱۵', INK, '#fff', 16);
    var cA = ch(sv, L, 'دو تکهٔ هر قطر برابرند', { size: 20, ltr: false, bg: C.teal, fill: '#fff' });
    var thk = think(sv, L), bs = K.burst(L, 18);
    function halves(f) { return [[f.V[0], f.C], [f.V[1], f.C], [f.V[2], f.C], [f.V[3], f.C]]; }
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x), fin = p(5, 'دو تکهٔ هر قطر', 1.2);
      /* اندازه‌گیری: جملهٔ ۲ نمونه (نیم‌قطر کوتاه)، جملهٔ ۳ شکل وسط (۴ تکه)، جملهٔ ۴ شکل راست (۴ تکه) */
      var m2 = p(2, 'صفر خط‌کش', 2.6), m3 = p(3, 'قطر بلند', 7.5) * 4, m4 = p(4, 'قطر بلند', 7) * 4;
      var segs1 = [[F[1].V[0], F[1].C, 2.5], [F[1].V[2], F[1].C, 2.5], [F[1].V[1], F[1].C, 1.7], [F[1].V[3], F[1].C, 1.7]];
      var segs2 = [[F[2].V[0], F[2].C, 2.5], [F[2].V[2], F[2].C, 2.5], [F[2].V[1], F[2].C, 1.5], [F[2].V[3], F[2].C, 1.5]];
      if (m4 > 0) measure(ru, segs2, m4); else if (m3 > 0) measure(ru, segs1, m3); else measure(ru, [[F[0].V[1], F[0].C, 2]], m2 * .999);
      var order = [0, 2, 1, 3];
      F.forEach(function (f, k) {
        f.body.set(sh, f.V); f.d1.set(sh, f.V[0], f.V[2]); f.d2.set(sh, f.V[1], f.V[3]); dotAt(f.dot, f.C, sh, 1 + .3 * glow(fin));
        var H = halves(f);
        f.lab.forEach(function (e, j) {
          var a = k === 0 ? p(1, 'هر قطر را دو تکه', .5, j * .03) : k === 1 ? cl(m3 - order.indexOf(j) - .55) * 2 : cl(m4 - order.indexOf(j) - .55) * 2;
          segLab(e, H[j][0], H[j][1], j % 2 ? -16 : 16, cl(a));
          f.tk[j].set(fin, H[j][0], H[j][1], j % 2 ? 2 : 1, .5);
        });
      });
      chipAt(cS, 380, 400, p(1, 'دو تکهٔ دو سانتی‌متری', .5), p(2, 0, .5));
      wb(cMM, 250, 400, p(2, 'ده میلی‌متر', 1.2), 1 - p(3, 0, .5)); chipAt(cU, 520, 400, p(2, 'با میلی‌متر', .5), p(3, 0, .5));
      chipAt(cM, 385, 400, p(3, 'قطر کوتاه', .5, .1)); chipAt(cR, 618, 450, p(4, 'قطر کوتاه', .5, .1));
      wb(cA, 260, 455, fin);
      thk(x, sh, 380, 420);
      bAt(bs, 260, 455, t, x, 5, W(5, 'دو تکهٔ هر قطر'));
    };
  };

  /* ───────── ص۱۲۰ فعالیت ۱ ب و پ: متوازی‌الاضلاع روی شطرنجی و شمردن خانه‌ها ───────── */
  A.pgrid = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['متوازی‌الاضلاع دیگری رسم کنید', 0, W(0, 'دیگری رسم')], ['چه نتیجه‌ای؟', 0, W(0, 'چه نتیجه‌ای')]], gap: 300 }), L = Q.layer;
    var X0 = 70, Y0 = 124, CS = 36, NC = 10, NR = 6, i, r;
    function G2(q, rr) { return [X0 + q * CS, Y0 + rr * CS]; }
    var gr = g(L); K.rr(gr, X0 - 6, Y0 - 6, NC * CS + 12, NR * CS + 12, 6, '#fff', '#adb5bd', 2);
    for (i = 0; i <= NC; i++) S(gr, 'line', { x1: X0 + i * CS, x2: X0 + i * CS, y1: Y0, y2: Y0 + NR * CS, stroke: '#d0ebff', 'stroke-width': 1.5 });
    for (r = 0; r <= NR; r++) S(gr, 'line', { x1: X0, x2: X0 + NC * CS, y1: Y0 + r * CS, y2: Y0 + r * CS, stroke: '#d0ebff', 'stroke-width': 1.5 });
    var Aq = G2(1, 5), Bq = G2(7, 5), Dq = G2(9, 1), Cq = G2(3, 1), M = G2(5, 3);
    var bot = sgm(L, PNK, 4.5), top = sgm(L, PNK, 4.5), sl = sgm(L, PNK, 4.5), sr = sgm(L, PNK, 4.5), pen = pencilE(L);
    var cnt = [], k; for (k = 0; k < 12; k++) cnt.push(nl(L, String(k % 6 + 1), ORA, 14));
    var up4 = sgm(L, ORA, 2.5, '5 4'), fw2 = sgm(L, ORA, 2.5, '5 4'), pa1 = parr(L, BLUE), pa2 = parr(L, BLUE);
    var dL = sgm(L, ORA, 3.5), dS = sgm(L, BLUE, 3.5), dM = dotE(L, RED, 6.5);
    /* پله‌های شمارش: هر گام یک خانه */
    function stairs(start, hx, vy) { var pts = [start], p0 = start; for (var a = 0; a < Math.abs(hx); a++) { p0 = [p0[0] + Math.sign(hx) * CS, p0[1]]; pts.push(p0); } for (var b = 0; b < vy; b++) { p0 = [p0[0], p0[1] - CS]; pts.push(p0); } return pts; }
    var ST = [stairs(Aq, 4, 2), stairs(M, 4, 2), stairs(Bq, -2, 2), stairs(M, -2, 2)], SC = [ORA, ORA, BLUE, BLUE];
    var stE = ST.map(function (pts, j) { return { pl: S(L, 'path', { fill: 'none', stroke: SC[j], 'stroke-width': 5, opacity: .55, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }), n: pts.slice(1).map(function (q, m) { return nl(L, String(m < Math.abs([4, 4, -2, -2][j]) ? m + 1 : m - Math.abs([4, 4, -2, -2][j]) + 1), SC[j], 13); }), pts: pts }; });
    stE.forEach(function (s) { op(s.pl, 0); });
    var tk = [0, 1, 2, 3].map(function () { return tks(L, PUR); });
    var c1 = pc(sv, L, 'پایین ۶ خانه ، بالا ۶ خانه', PNK, '#fff0f6', 15), c2 = pc(sv, L, '۴ بالاتر ، ۲ جلوتر', ORA, '#fff4e6', 15);
    var cL1 = pc(sv, L, 'قطر بلند: ۴ جلو ، ۲ بالا', ORA, '#fff4e6', 15), cL2 = pc(sv, L, 'دوباره: ۴ جلو ، ۲ بالا', ORA, '#fff4e6', 15);
    var cS1 = pc(sv, L, 'قطر کوتاه: ۲ چپ ، ۲ بالا', BLUE, '#e7f5ff', 15), cS2 = pc(sv, L, 'دوباره: ۲ چپ ، ۲ بالا', BLUE, '#e7f5ff', 15);
    var cA = ch(sv, L, 'قطرها یکدیگر را نصف می‌کنند', { size: 18, ltr: false, bg: C.teal, fill: '#fff' });
    var thk = think(sv, L), bs = K.burst(L, 18);
    function stairSet(s, a) {
      var n = s.pts.length - 1, u = cl(a) * n, kk = Math.floor(u), pts = s.pts.slice(0, kk + 1);
      if (kk < n) pts.push(l2(s.pts[kk], s.pts[kk + 1], u - kk));
      s.pl.setAttribute('d', pathL(pts)); op(s.pl, a > 0 ? .55 : 0);
      s.n.forEach(function (e, m) { var q = s.pts[m + 1], h = m < s.n.length && s.pts[m + 1][1] === s.pts[m][1]; at(e, (s.pts[m][0] + q[0]) / 2 + (h ? 0 : 11), (s.pts[m][1] + q[1]) / 2 + (h ? -11 : 0)); op(e, u >= m + .6 ? 1 : 0); });
    }
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x);
      op(gr, sh);
      var b0 = p(1, 'ضلع پایین را شش خانه', 2.2), t0 = p(1, 'ضلع بالا را هم', 2.2), sd = p(1, 'دو سر ضلع‌ها', 1.6), fin = p(5, 'نصف می‌کنند', 1);
      bot.set(b0, Aq, Bq); top.set(t0, Cq, Dq);
      for (k = 0; k < 6; k++) { var q1 = l2(Aq, Bq, (k + .5) / 6), q2 = l2(Cq, Dq, (k + .5) / 6); at(cnt[k], q1[0], q1[1] + 16); op(cnt[k], b0 * 6 >= k + .6 ? 1 - sd : 0); at(cnt[k + 6], q2[0], q2[1] - 14); op(cnt[k + 6], t0 * 6 >= k + .6 ? 1 - sd : 0); }
      var guide = p(1, 'چهار خانه بالاتر', 1.2); up4.set(guide * (1 - sd), Aq, [Aq[0], Cq[1]]); fw2.set(p(1, 'دو خانه جلوتر', 1) * (1 - sd), [Aq[0], Cq[1]], Cq);
      sl.set(sd, Aq, Cq); sr.set(p(1, 'دو سر ضلع‌ها', 1.6, .05), Bq, Dq);
      pa1.set(p(1, 'موازی و برابرند', .6) * (1 - p(2, 0, .5)), Aq, Bq, 1); pa2.set(p(1, 'موازی و برابرند', .6) * (1 - p(2, 0, .5)), Cq, Dq, 1);
      var pTip = b0 > 0 && b0 < 1 ? l2(Aq, Bq, eio(b0)) : t0 > 0 && t0 < 1 ? l2(Cq, Dq, eio(t0)) : null; if (pTip) penAt(pen, pTip, 1); else op(pen, 0);
      var dl = p(2, 'قطر بلند', 1.4), ds = p(2, 'قطر کوتاه', 1.4);
      dL.set(dl, Aq, Dq); dS.set(ds, Bq, Cq); dotAt(dM, M, Math.min(dl, ds) * (1 + .3 * glow(fin)));
      var s1 = p(3, 'از گوشهٔ پایین چپ', 3.2), s2 = p(3, 'از محل برخورد تا گوشهٔ بالا راست', 3.2), s3 = p(4, 'هر تکه', 2.6), s4 = p(4, 'پس دو تکه‌اش', 2.4), o5 = 1 - p(5, 0, .6);
      stairSet(stE[0], s1 * o5); stairSet(stE[1], s2 * o5); stairSet(stE[2], s3 * o5); stairSet(stE[3], s4 * o5);
      tk[0].set(fin, Aq, M, 1); tk[1].set(fin, M, Dq, 1); tk[2].set(fin, Bq, M, 2); tk[3].set(fin, M, Cq, 2);
      chipAt(c1, 590, 400, p(1, 'ضلع بالا را هم', .5), p(2, 0, .5)); chipAt(c2, 590, 450, p(1, 'چهار خانه بالاتر', .5), p(2, 0, .5));
      chipAt(cL1, 200, 400, s1, p(5, 0, .5)); chipAt(cL2, 200, 450, s2, p(5, 0, .5)); chipAt(cS1, 560, 400, s3, p(5, 0, .5)); chipAt(cS2, 560, 450, s4, p(5, 0, .5));
      wb(cA, 380, 440, p(5, 'نصف می‌کنند', 1.2));
      thk(x, sh, 600, 220);
      bAt(bs, M[0], M[1], t, x, 5, W(5, 'وسط هر دو قطر'));
    };
  };

  /* ───────── ص۱۲۰ فعالیت ۲: قطرهای مربع، لوزی و مستطیل ───────── */
  A.diag3 = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['قطرها را رسم کنید', 0, W(0, 'قطرها را رسم')], ['نتیجه درست است؟', 0, W(0, 'هم درست است')]], gap: 280 }), L = Q.layer;
    var PX = 36, SQ = [[559, 189], [661, 189], [661, 291], [559, 291]], RH = [[375, 168], [422, 240], [375, 312], [328, 240]], RC = [[56, 205], [214, 205], [214, 275], [56, 275]];
    var SH = [{ V: SQ, col: PUR }, { V: RH, col: GRN }, { V: RC, col: ORA }];
    SH.forEach(function (s) { s.b = poly(L, s.col, '#fff', 3.5); s.d1 = sgm(L, INK, 3); s.d2 = sgm(L, INK, 3); s.M = inter(s.V[0], s.V[2], s.V[1], s.V[3]); s.dot = dotE(L, RED, 5); s.tk = [0, 1, 2, 3].map(function () { return tks(L, PNK); }); s.pa = [0, 1, 2, 3].map(function () { return parr(L, BLUE); }); });
    var ru = mrul(L, PX, 3), pen = pencilE(L);
    var cSq = pc(sv, L, 'مربع: ۲ و ۲ ، ۲ و ۲', PUR, '#f3f0ff', 15), cRh = pc(sv, L, 'لوزی: ۲ و ۲ ، ۱۳ و ۱۳ میلی‌متر', GRN, '#ebfbee', 15), cRc = pc(sv, L, 'مستطیل: ۲۴ و ۲۴ میلی‌متر', ORA, '#fff4e6', 15);
    var cA = ch(sv, L, 'بله؛ این‌ها هم متوازی‌الاضلاع‌اند', { size: 18, ltr: false, bg: C.teal, fill: '#fff' });
    var thk = think(sv, L), bs = K.burst(L, 18);
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x), fin = p(5, 'نوعی متوازی‌الاضلاع', 1);
      /* جملهٔ ۱: شش قطر یکی‌یکی با مداد */
      var dr = p(1, 'هر رأس را', 5.5) * 6, seq = [[2, 0], [2, 1], [1, 0], [1, 1], [0, 0], [0, 1]];
      var penOn = 0;
      seq.forEach(function (q, j) { var s = SH[q[0]], a = cl(dr - j), P1 = s.V[q[1]], P2 = s.V[q[1] + 2]; (q[1] ? s.d2 : s.d1).set(a, P1, P2); if (a > 0 && a < 1) { penAt(pen, l2(P1, P2, eio(a)), 1); penOn = 1; } });
      if (!penOn) op(pen, 0);
      SH.forEach(function (s) { s.b.set(sh, s.V); dotAt(s.dot, s.M, cl(dr / 6) >= 1 ? 1 : 0); });
      /* اندازه‌گیری */
      var mS = p(2, 'هر قطر', 4.5) * 2, mR = p(3, 'قطر بلند', 6) * 4, mC = p(4, 'هر قطر', 4) * 2;
      var sq = SH[0], rh = SH[1], rc = SH[2];
      if (mC > 0) measure(ru, [[rc.V[0], rc.M, 2.4], [rc.V[2], rc.M, 2.4]], mC); else if (mR > 0) measure(ru, [[rh.V[0], rh.M, 2], [rh.V[2], rh.M, 2], [rh.V[3], rh.M, 1.3], [rh.V[1], rh.M, 1.3]], mR); else measure(ru, [[sq.V[0], sq.M, 2], [sq.V[2], sq.M, 2]], mS);
      [[sq, mS, 2, [1, 1, 1, 1]], [rh, mR, 4, [1, 2, 1, 2]], [rc, mC, 2, [1, 1, 1, 1]]].forEach(function (q) {
        var s = q[0], done = q[1] >= q[2] - .2 ? 1 : 0, gl = q[1] > 0 ? 1 : 0;
        for (var j = 0; j < 4; j++) s.tk[j].set(Math.max(done, fin) * gl, s.V[j], s.M, q[3][j]);
      });
      var eqS = glow(p(2, 'هم با هم برابرند', 1.4)), eqC = glow(p(4, 'هم با هم برابرند', 1.4));
      sq.d1.g.setAttribute('stroke-width', (3 + 4 * eqS).toFixed(1)); sq.d2.g.setAttribute('stroke-width', (3 + 4 * eqS).toFixed(1));
      rc.d1.g.setAttribute('stroke-width', (3 + 4 * eqC).toFixed(1)); rc.d2.g.setAttribute('stroke-width', (3 + 4 * eqC).toFixed(1));
      SH.forEach(function (s) { for (var j = 0; j < 4; j++) s.pa[j].set(p(5, 'ضلع‌های روبه‌روی موازی', .8), s.V[j], s.V[(j + 1) % 4], j % 2 ? 2 : 1); });
      chipAt(cSq, 610, 380, p(2, 'دو تکهٔ دو سانتی‌متری', .5)); chipAt(cRh, 380, 414, p(3, 'سیزده میلی‌متری', .5)); chipAt(cRc, 140, 380, p(4, 'بیست و چهار میلی‌متری', .5));
      wb(cA, 380, 468, p(5, 'نتیجه در این شکل‌ها', 1.2));
      thk(x, sh, 380, 400);
      bAt(bs, 380, 450, t, x, 5, W(5, 'یکدیگر را نصف'));
    };
  };

  /* ───────── ص۱۲۱ فعالیت ۳: چهارضلعی که قطرهایش یکدیگر را نصف نکنند ───────── */
  A.nobis = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['قطرها یکدیگر را نصف نکنند', 0, W(0, 'نصف نکنند')]], gap: 300 }), L = Q.layer;
    var PX = 45, BL = [100, 420], BR = [325, 420], TL = [149.2, 280], TR = [275.8, 280], M = inter(BL, TR, BR, TL);
    var PG = pgram([590, 200], pol([0, 0], 80, 15), pol([0, 0], 55, 110)), pgB = poly(L, PNK, '#fff', 3), pgD1 = sgm(L, BLUE, 2.5), pgD2 = sgm(L, BLUE, 2.5), pgT = [0, 1, 2, 3].map(function () { return tks(L, PUR); });
    var pgX = cross(L, .8); op(pgX, 0);
    var IQ = [[540, 330], [700, 350], [660, 450], [520, 430]], iqB = poly(L, TEAL, '#fff', 3), iq1 = sgm(L, INK, 2.5), iq2 = sgm(L, INK, 2.5), iqT = [0, 1, 2, 3].map(function () { return tks(L, RED); });
    var sides = [sgm(L, BLUE, 4), sgm(L, BLUE, 4), sgm(L, BLUE, 4), sgm(L, BLUE, 4)], pen = pencilE(L), paB = parr(L, ORA), paT = parr(L, ORA);
    var dA = sgm(L, INK, 3), dB = sgm(L, INK, 3), dM = dotE(L, RED, 6), ru = mrul(L, PX, 4);
    var l32 = nl(L, '32', RED, 19), l18 = nl(L, '18', RED, 19), tA = [tks(L, RED), tks(L, RED)], tB = [tks(L, RED), tks(L, RED)];
    var c1 = pc(sv, L, 'در متوازی‌الاضلاع: نصف می‌کنند', PNK, '#fff0f6', 15), c2 = pc(sv, L, 'فقط یک جفت ضلع موازی', ORA, '#fff4e6', 15), cNe = eqc(sv, L, '32 mm ≠ 18 mm', RED, 19);
    var cA = ch(sv, L, 'ذوزنقه یا هر چهارضلعی غیر متوازی‌الاضلاع', { size: 17, ltr: false, bg: C.teal, fill: '#fff' });
    var thk = think(sv, L), bs = K.burst(L, 18);
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x);
      var pgIn = p(1, 'می‌دانیم', .8), pgOut = p(4, 'هر چهارضلعی دیگری', .6);
      pgB.set(pgIn * (1 - pgOut), PG); pgD1.set(pgIn, PG[0], PG[2], 1 - pgOut); pgD2.set(pgIn, PG[1], PG[3], 1 - pgOut);
      for (var j = 0; j < 4; j++) pgT[j].set(pgIn * (1 - pgOut), PG[j], [590, 200], j % 2 ? 2 : 1);
      pop(pgX, 590, 200, p(1, 'متوازی‌الاضلاع نباشد', .5) * (1 - pgOut), .8);
      /* ذوزنقه با مداد: قاعدهٔ پایین، قاعدهٔ بالا، دو ساق */
      var b0 = p(2, 'قاعدهٔ پایین بلند', 1.3), t0 = p(2, 'قاعدهٔ بالا کوتاه', 1.3), lg = p(2, 'قاعدهٔ بالا کوتاه', 1.4, .12);
      sides[0].set(b0, BL, BR); sides[1].set(t0, TL, TR); sides[2].set(lg, BL, TL); sides[3].set(lg, BR, TR);
      var tip = b0 > 0 && b0 < 1 ? l2(BL, BR, eio(b0)) : t0 > 0 && t0 < 1 ? l2(TL, TR, eio(t0)) : null; if (tip) penAt(pen, tip, 1); else op(pen, 0);
      paB.set(p(2, 'فقط یک جفت', .6), BL, BR, 1); paT.set(p(2, 'فقط یک جفت', .6), TL, TR, 1);
      var dr = p(3, 'دو قطرش را', 1.4); dA.set(dr, BL, TR); dB.set(p(3, 'دو قطرش را', 1.4, .04), BR, TL); dotAt(dM, M, dr >= 1 ? 1 : 0);
      var m = p(3, 'از رأس پایین', 5.5) * 2; measure(ru, [[BL, M, 3.2], [M, TR, 1.8]], m);
      segLab(l32, BL, M, 18, cl((m - .6) * 2)); segLab(l18, M, TR, 18, cl((m - 1.6) * 2));
      var ne = p(3, 'برابر نیستند', .8); tA[0].set(ne, BL, M, 1); tA[1].set(ne, M, TR, 2); tB[0].set(p(3, 'قطر دیگر', .8), BR, M, 1); tB[1].set(p(3, 'قطر دیگر', .8), M, TL, 2);
      iqB.set(p(4, 'کج و نامنظم', 1), IQ); iq1.set(p(4, 'کج و نامنظم', 1, .05), IQ[0], IQ[2]); iq2.set(p(4, 'کج و نامنظم', 1, .05), IQ[1], IQ[3]);
      var IM = inter(IQ[0], IQ[2], IQ[1], IQ[3]), ia = p(4, 'جواب درستی', .6); iqT[0].set(ia, IQ[0], IM, 1); iqT[1].set(ia, IM, IQ[2], 2); iqT[2].set(ia, IQ[1], IM, 3); iqT[3].set(ia, IM, IQ[3], 4);
      chipAt(c1, 590, 300, pgIn, pgOut + p(2, 0, .5)); chipAt(c2, 590, 120, p(2, 'فقط یک جفت', .5), p(4, 0, .5));
      wb(cNe, 590, 270, p(3, 'برابر نیستند', 1.2), 1 - pgOut);
      wb(cA, 420, 495, p(4, 'جواب درستی', 1.2));
      thk(x, sh, 210, 350);
      bAt(bs, M[0], M[1], t, x, 3, W(3, 'برابر نیستند'));
    };
  };

  /* ───────── ص۱۲۱ فعالیت ۴: تا کردن مربع و لوزی روی قطر ───────── */
  A.fold = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['از روی قطر تا کنید', 0, W(0, 'از روی قطر')], ['قطرها نیمسازند؟', 0, W(0, 'نیمساز هستند')], ['خط تقارن؟', 0, W(0, 'خط تقارن')]], gap: 220 }), L = Q.layer;
    var TLs = [135, 185], TRs = [305, 185], BRs = [305, 355], BLs = [135, 355];
    var Tr = [545, 140], Rr = [620, 270], Br = [545, 400], Lr = [470, 270];
    var sqB = poly(L, PUR, 'rgba(229,219,255,.9)', 3.5), sqD = sgm(L, INK, 2.5, '8 6'), sqD2 = sgm(L, GRN, 3, '8 6');
    var sqF = g(L), sqFp = S(sqF, 'path', { d: pathL([TLs, TRs, BLs], true), fill: 'rgba(177,151,252,.92)', stroke: PUR, 'stroke-width': 3 });
    var aSq1 = ang(L, { col: GRN, r: 46, fo: .35, txt: '45°' }), aSq2 = ang(sqF, { col: ORA, r: 46, fo: .45 }); void sqFp;
    var rhB = poly(L, GRN, 'rgba(211,249,216,.9)', 3.5), rhD = sgm(L, INK, 2.5, '8 6'), rhD2 = sgm(L, GRN, 3, '8 6');
    var rhF = g(L); S(rhF, 'path', { d: pathL([Tr, Lr, Br], true), fill: 'rgba(140,233,154,.92)', stroke: GRN, 'stroke-width': 3 });
    var aRh1 = ang(L, { col: BLUE, r: 40, fo: .35 }), aRh2 = ang(rhF, { col: ORA, r: 40, fo: .45 }), aRb1 = ang(L, { col: BLUE, r: 40, fo: .35 }), aRb2 = ang(rhF, { col: ORA, r: 40, fo: .45 });
    var r90 = rtm(L, RED);
    var cB = pc(sv, L, 'نیمساز: دو قسمت مساوی', PNK, '#fff0f6', 15), cS = pc(sv, L, 'روی هم بیفتند ← خط تقارن', GRN, '#ebfbee', 15);
    var e45 = eqc(sv, L, '90° ÷ 2 = 45°', ORA, 19), cR = pc(sv, L, 'لوزی: قطر نیمساز', BLUE, '#e7f5ff', 15);
    var cA = ch(sv, L, 'قطرهای مربع و لوزی: نیمساز و خط تقارن', { size: 17, ltr: false, bg: C.teal, fill: '#fff' });
    var thk = think(sv, L), bs = K.burst(L, 18), sqMid = mid(TRs, BLs);
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x);
      var fS = p(2, 'تا می‌کنیم', 1.8) - p(4, 0, 1), fR = p(4, 'تا می‌کنیم', 1.8) - p(5, 0, 1), sym = p(5, 'خط تقارن', 1.2);
      sqB.set(sh, [TLs, TRs, BRs, BLs]); sqD.set(sh, TRs, BLs);
      flipL(sqF, sqMid[0], sqMid[1], 135, fS); op(sqF, sh);
      r90.set(p(3, 'زاویهٔ نود درجهٔ مربع', .6) * (1 - p(3, 'دو زاویهٔ چهل و پنج', .6)), TRs, TLs, BRs, 22);
      aSq1.set(p(3, 'دو قسمتِ زاویهٔ رأس', .8), TRs, BLs, BRs); aSq2.set(p(3, 'دو قسمتِ زاویهٔ رأس', .8), TRs, TLs, BLs);
      rhB.set(sh, [Tr, Rr, Br, Lr]); rhD.set(sh, Tr, Br);
      flipL(rhF, 545, 270, 90, fR); op(rhF, sh);
      var ra = p(4, 'زاویه‌های دو سرش', .8);
      aRh1.set(ra, Tr, Br, Rr); aRh2.set(ra, Tr, Lr, Br); aRb1.set(ra, Br, Tr, Rr); aRb2.set(ra, Br, Lr, Tr);
      sqD2.set(sym, l2(TRs, BLs, -.08), l2(TRs, BLs, 1.08)); rhD2.set(sym, l2(Tr, Br, -.06), l2(Tr, Br, 1.06));
      chipAt(cB, 380, 440, p(1, 'نیمساز', .5), p(2, 0, .5)); chipAt(cS, 380, 490, p(1, 'آن خط خط تقارن', .5), p(2, 0, .5));
      wb(e45, 220, 440, p(3, 'دو زاویهٔ چهل و پنج', 1.2)); chipAt(cR, 545, 445, ra, p(5, 0, .5));
      wb(cA, 380, 490, sym);
      thk(x, sh, 380, 270);
      bAt(bs, TRs[0], TRs[1], t, x, 3, W(3, 'نیمساز است'));
    };
  };

  /* ───────── ص۱۲۱ کار در کلاس ۱ (الف): متوازی‌الاضلاع صورتی و لوزی آبی ───────── */
  A.find1 = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['اندازهٔ پاره‌خط‌ها و زاویه‌های خواسته‌شده', 0, W(0, 'خواسته‌شده')]], gap: 300 }), L = Q.layer;
    var PK = [[72, 195], [252, 195], [212, 330], [32, 330]], PM = inter(PK[0], PK[2], PK[1], PK[3]);
    var O = [480, 250], Lv = [310, 250], Rv = [650, 250], Tv = [480, 152], Bv = [480, 348];
    var pB = poly(L, PNK, '#fff', 3.5), pd1 = sgm(L, '#f783ac', 3), pd2 = sgm(L, '#f783ac', 3);
    var l3 = nl(L, '۳', INK, 20), l4 = nl(L, '۴', INK, 20), q3 = nl(L, '؟', RED, 20), q4 = nl(L, '؟', RED, 20), f3 = nl(L, '۳', GRN, 20), f4 = nl(L, '۴', GRN, 20), pt = [tks(L, PUR), tks(L, PUR), tks(L, PUR), tks(L, PUR)];
    var bB = poly(L, '#22b8cf', '#fff', 3.5), bd1 = sgm(L, '#22b8cf', 3), bd2 = sgm(L, '#22b8cf', 3);
    var aL1 = ang(L, { col: INK, r: 54, txt: '30°', nofill: true, w: 2.2 }), aL2 = ang(L, { col: RED, r: 54, txt: '؟', size: 18 }), aO = ang(L, { col: RED, r: 26, txt: '؟', size: 17 }), mO = rtm(L, RED);
    var aT = ang(L, { col: RED, r: 34, txt: '؟', size: 17 }), aR = ang(L, { col: RED, r: 54, txt: '؟', size: 17 }), aB = ang(L, { col: INK, r: 34, txt: '60°', nofill: true, w: 2.2 });
    var mir1 = g(L), mArc = ang(mir1, { col: ORA, r: 54, fo: .4 }), mir2 = g(L), mArc2 = ang(mir2, { col: ORA, r: 54, fo: .4 }), tri = poly(L, 'none', 'rgba(255,212,59,.45)', 0);
    var c1 = pc(sv, L, 'متوازی‌الاضلاع: قطرها نصف', PNK, '#fff0f6', 14), c2 = pc(sv, L, 'لوزی و مربع: قطر نیمساز', GRN, '#ebfbee', 14), c3 = pc(sv, L, 'لوزی: قطرها عمود', BLUE, '#e7f5ff', 14);
    var e1 = eqc(sv, L, '30° + 90° = 120°', INK, 18), e2 = eqc(sv, L, '180° − 120° = 60°', RED, 18), cP = pc(sv, L, 'صورتی: ۳ و ۴', PNK, '#fff0f6', 16);
    var cA = ch(sv, L, 'آبی: ۹۰° ، ۳۰° ، ۶۰° ، ۳۰°', { size: 18, ltr: false, bg: C.teal, fill: '#fff' });
    var thk = think(sv, L), bs = K.burst(L, 18);
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x);
      pB.set(sh, PK); pd1.set(sh, PK[0], PK[2]); pd2.set(sh, PK[1], PK[3]);
      segLab(l3, PK[0], PM, 15, sh); segLab(l4, PK[1], PM, -15, sh);
      var m3 = p(2, 'پس سه است', 1.2), m4 = p(2, 'چهار هم چهار', 1.2);
      segLab(q3, PM, PK[2], 15, sh * (1 - m3)); segLab(q4, PM, PK[3], -15, sh * (1 - m4));
      /* عدد سه از نیمهٔ بالا به نیمهٔ پایین می‌پرد */
      var s3 = l2(mid(PK[0], PM), mid(PM, PK[2]), eio(m3)), s4 = l2(mid(PK[1], PM), mid(PM, PK[3]), eio(m4));
      at(f3, s3[0] + 15, s3[1] - Math.sin(m3 * Math.PI) * 30); op(f3, m3 > 0 ? 1 : 0); at(f4, s4[0] - 15, s4[1] - Math.sin(m4 * Math.PI) * 30); op(f4, m4 > 0 ? 1 : 0);
      pt[0].set(m3, PK[0], PM, 1); pt[1].set(m3, PM, PK[2], 1); pt[2].set(m4, PK[1], PM, 2); pt[3].set(m4, PM, PK[3], 2);
      bB.set(sh, [Tv, Rv, Bv, Lv]); bd1.set(sh, Lv, Rv); bd2.set(sh, Tv, Bv);
      aL1.set(sh, Lv, Tv, Rv); aB.set(sh, Bv, Tv, Rv);
      var s90 = p(3, 'نود درجه است', .6); aO.set(sh, O, Tv, Rv, 1, s90 > .5 ? '90°' : '؟'); mO.set(s90, O, Tv, Rv, 14);
      /* کمان سی درجهٔ بالا روی قطر افقی بازتاب می‌شود */
      var mr = p(3, 'نیمساز زاویهٔ چپ', 1.6); mArc.set(mr > 0 ? 1 : 0, Lv, Tv, Rv); flipL(mir1, Lv[0], Lv[1], 0, mr); op(mir1, mr > 0 && mr < 1 ? 1 : 0);
      aL2.set(sh, Lv, Rv, Bv, 1, mr >= 1 ? '30°' : '؟');
      tri.set(p(4, 'در مثلث بالا و چپ', .8), [Lv, Tv, O], p(4, 'در مثلث بالا و چپ', .8) * (1 - p(5, 0, .6)));
      aT.set(sh, Tv, Lv, Bv, 1, p(4, 'شصت درجه است', .5) > .5 ? '60°' : '؟');
      var mr2 = p(5, 'متقارن است', 1.6); mArc2.set(mr2 > 0 ? 1 : 0, Lv, Tv, Rv); flipL(mir2, O[0], O[1], 90, mr2); op(mir2, mr2 > 0 && mr2 < 1 ? 1 : 0);
      aR.set(sh, Rv, Tv, Lv, 1, mr2 >= 1 ? '30°' : '؟');
      aB.g.setAttribute('opacity', (1 - .5 * glow(p(5, 'پایین شکل', 1.4))).toFixed(2));
      chipAt(c1, 150, 386, p(1, 'نصف می‌کنند', .5)); chipAt(c2, 390, 386, p(1, 'نیمسازند', .5)); chipAt(c3, 615, 386, p(1, 'بر هم عمودند', .5));
      chipAt(cP, 150, 430, p(2, 'چهار هم چهار', .5)); wb(e1, 480, 430, p(4, 'سی و نود می‌شود', 1.2)); wb(e2, 480, 472, p(4, 'صد و هشتاد منهای', 1.2), 1 - p(5, 'پایین شکل', .5));
      wb(cA, 480, 472, p(5, 'پایین شکل', 1));
      thk(x, sh, 380, 420);
      bAt(bs, Tv[0], Tv[1], t, x, 4, W(4, 'شصت درجه است'));
    };
  };

  /* ───────── ص۱۲۱ کار در کلاس ۱ (ب): لوزی سبز، مستطیل نارنجی، مربع بنفش ───────── */
  A.find2 = function (sv, cx) {
    var W = Wm(cx), bdQ = qs(sv, cx, { until: 0 }), L = bdQ.layer;
    var u = 28, GO = [125, 250], GL = [GO[0] - 3 * u, 250], GR = [GO[0] + 3 * u, 250], GT = [125, 250 - 4 * u], GB = [125, 250 + 4 * u];
    var RC = [[275, 207], [475, 207], [475, 293], [275, 293]], RM = [375, 250], SQ = [[550, 175], [700, 175], [700, 325], [550, 325]], SM = [625, 250];
    var gB = poly(L, GRN, '#fff', 3.5), gd1 = sgm(L, '#69db7c', 3), gd2 = sgm(L, '#69db7c', 3), gR = rtm(L, INK);
    var g4 = nl(L, '۴', INK, 19), g3 = nl(L, '۳', INK, 19), gq3 = nl(L, '؟', RED, 19), gq4 = nl(L, '؟', RED, 19), gf3 = nl(L, '۳', GRN, 19), gf4 = nl(L, '۴', GRN, 19);
    var g5 = nl(L, '۵', INK, 19), gs = [nl(L, '؟', RED, 19), nl(L, '؟', RED, 19)], gs5 = [nl(L, '۵', GRN, 19), nl(L, '۵', GRN, 19)], gt = [0, 1, 2, 3].map(function () { return tks(L, PUR); });
    var rB = poly(L, ORA, '#fff', 3.5), rd1 = sgm(L, '#ffc078', 3), rd2 = sgm(L, '#ffc078', 3), r3a = nl(L, '۳', INK, 19), r3b = nl(L, '۳', INK, 19), rq = nl(L, '؟', RED, 19), rf = nl(L, '۳', GRN, 19), rt = [0, 1, 2, 3].map(function () { return tks(L, PNK); });
    var sB = poly(L, PUR, '#fff', 3.5), sd1 = sgm(L, '#b197fc', 3), sd2 = sgm(L, '#b197fc', 3), s2 = nl(L, '۲', INK, 19), sq2 = nl(L, '؟', RED, 19), sf2 = nl(L, '۲', GRN, 19);
    var sA = ang(L, { col: RED, r: 34, txt: '؟', size: 17 }), sA2 = ang(L, { col: GRN, r: 26, fo: .3 }), sR = rtm(L, RED);
    var cG = pc(sv, L, 'سبز: ۳ و ۴ ؛ ضلع‌ها ۵', GRN, '#ebfbee', 15), cR = pc(sv, L, 'نارنجی: ۳', ORA, '#fff4e6', 15), cRq = pc(sv, L, 'مستطیل: قطرها برابر', ORA, '#fff4e6', 14), e45 = eqc(sv, L, '90° ÷ 2 = 45°', PUR, 18);
    var cA = ch(sv, L, 'بنفش: ۲ و ۴۵°', { size: 19, ltr: false, bg: C.teal, fill: '#fff' });
    var thk = think(sv, L), bs = K.burst(L, 18);
    function hop(e, P1, P2, a, dx) { var q = l2(P1, P2, eio(a)); at(e, q[0] + (dx || 0), q[1] - Math.sin(a * Math.PI) * 30); op(e, a > 0 ? 1 : 0); }
    return function (t, P, x) {
      var p = PPf(P, W), sh = bdQ.draw(t, P, x);
      gB.set(sh, [GT, GR, GB, GL]); gd1.set(sh, GL, GR); gd2.set(sh, GT, GB); gR.set(sh, GO, GT, GR, 12);
      segLab(g4, GT, GO, -14, sh); segLab(g3, GO, GR, -14, sh);
      var m3 = p(1, 'مثل تکهٔ راستش', 1.2), m4 = p(1, 'مثل تکهٔ بالایش', 1.2);
      segLab(gq3, GL, GO, 14, sh * (1 - m3)); segLab(gq4, GO, GB, -14, sh * (1 - m4));
      hop(gf3, mid(GO, [GR[0], GR[1] - 14]), mid(GL, [GO[0], GO[1] + 14]), m3); hop(gf4, [GT[0] + 12, mid(GT, GO)[1]], [GB[0] + 12, mid(GO, GB)[1]], m4);
      segLab(g5, GB, GR, -16, sh);
      var m5 = p(2, 'هم پنج‌اند', 1.2);
      segLab(gs[0], GL, GT, -16, sh * (1 - m5)); segLab(gs[1], GT, GR, -16, sh * (1 - m5));
      var b5 = mid(GB, GR); hop(gs5[0], b5, add(mid(GL, GT), [-12, -10]), m5); hop(gs5[1], b5, add(mid(GT, GR), [12, -10]), cl(m5 * 1.1 - .05));
      [[GT, GR], [GR, GB], [GB, GL], [GL, GT]].forEach(function (s, j) { gt[j].set(p(2, 'همهٔ ضلع‌های لوزی', .8), s[0], s[1], 1); });
      rB.set(sh, RC); rd1.set(sh, RC[0], RC[2]); rd2.set(sh, RC[1], RC[3]);
      segLab(r3a, RC[0], RM, -14, sh); segLab(r3b, RM, RC[1], -14, sh);
      var mr = p(3, 'تکهٔ خواسته‌شده', 1.2); segLab(rq, RC[3], RM, -14, sh * (1 - mr)); hop(rf, add(mid(RC[0], RM), [0, -14]), add(mid(RC[3], RM), [0, -14]), mr);
      var eqR = p(3, 'دو قطر با هم برابرند', .8); [[RC[0], RM], [RM, RC[2]], [RC[1], RM], [RM, RC[3]]].forEach(function (s, j) { rt[j].set(eqR, s[0], s[1], 1, .3); });
      var gw = glow(p(3, 'دو قطر با هم برابرند', 1.6)); rd1.g.setAttribute('stroke-width', (3 + 4 * gw).toFixed(1)); rd2.g.setAttribute('stroke-width', (3 + 4 * gw).toFixed(1));
      sB.set(sh, SQ); sd1.set(sh, SQ[0], SQ[2]); sd2.set(sh, SQ[1], SQ[3]);
      segLab(s2, SM, SQ[1], -14, sh); var ms = p(4, 'دو است', 1.2); segLab(sq2, SQ[3], SM, -14, sh * (1 - ms)); hop(sf2, add(mid(SM, SQ[1]), [-10, -10]), add(mid(SQ[3], SM), [-10, -10]), ms);
      var r90 = p(5, 'زاویهٔ مربع نود', .6); sR.set(r90 * (1 - p(5, 'چهل و پنج درجه', .5)), SQ[0], SQ[1], SQ[3], 22);
      sA.set(sh, SQ[0], SQ[1], SQ[2], 1, p(5, 'چهل و پنج درجه', .5) > .5 ? '45°' : '؟'); sA2.set(p(5, 'نیمساز است', .8), SQ[0], SQ[2], SQ[3]);
      chipAt(cG, 125, 440, p(2, 'هم پنج‌اند', .5)); chipAt(cRq, 375, 400, p(3, 'دو قطر با هم برابرند', .5)); chipAt(cR, 375, 445, mr);
      wb(e45, 625, 400, p(5, 'نود تقسیم بر دو', 1.2)); wb(cA, 625, 450, p(5, 'چهل و پنج درجه', 1));
      thk(x, sh, 380, 440);
      bAt(bs, SQ[0][0], SQ[0][1], t, x, 5, W(5, 'چهل و پنج درجه'));
    };
  };

  /* ───────── ص۱۲۲ کار در کلاس ۲: رسم متوازی‌الاضلاع با قطرهای ۴ و ۶ سانتی‌متر ───────── */
  A.drawp = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['قطرها ۴ و ۶ سانتی‌متر', 0, W(0, 'چهار و شش')], ['روی خط‌های داده‌شده', 0, W(0, 'روی خط‌های زیر')]], gap: 280 }), L = Q.layer;
    var PX = 45, O = [300, 285], a1 = 21.7, a2 = -35.4;
    var L1 = sgm(L, RED, 3), L2 = sgm(L, RED, 3), dO = dotE(L, ORA, 7);
    var m2a = pol(O, 2 * PX, a2), m2b = pol(O, 2 * PX, a2 + 180), m1a = pol(O, 3 * PX, a1), m1b = pol(O, 3 * PX, a1 + 180);
    var mk = [m2a, m2b, m1a, m1b].map(function () { return dotE(L, BLUE, 6.5); }), ru = mrul(L, PX, 4), pen = pencilE(L);
    var hl2 = sgm(L, BLUE, 6), hl1 = sgm(L, BLUE, 6);
    var ring = [m1a, m2b, m1b, m2a, m1a], pg = poly(L, 'none', 'rgba(116,192,252,.25)', 0), sides = [0, 1, 2, 3].map(function () { return sgm(L, BLUE, 4); });
    var pa = [0, 1, 2, 3].map(function () { return parr(L, PUR); }), tk = [0, 1, 2, 3].map(function () { return tks(L, ORA); });
    var cK = pc(sv, L, 'محل برخورد = وسط هر دو قطر', ORA, '#fff4e6', 15), e2 = eqc(sv, L, '4 ÷ 2 = 2', BLUE, 19), e3 = eqc(sv, L, '6 ÷ 2 = 3', BLUE, 19);
    var cA = ch(sv, L, 'چهار سر قطرها را وصل کن', { size: 18, ltr: false, bg: C.teal, fill: '#fff' });
    var thk = think(sv, L), bs = K.burst(L, 18);
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x);
      L1.set(sh, pol(O, 175, a1 + 180), pol(O, 175, a1)); L2.set(sh, pol(O, 125, a2 + 180), pol(O, 125, a2));
      dotAt(dO, O, sh, 1 + .35 * glow(p(1, 'محل برخورد', 1.4)));
      /* اندازه‌گیری و علامت زدن: جملهٔ ۲ روی خط کوتاه، جملهٔ ۳ روی خط بلند */
      var s1 = p(2, 'دو سانتی‌متر به یک طرف', 3.2), s2 = p(2, 'بعد دو سانتی‌متر', 3.2), s3 = p(3, 'سه سانتی‌متر به یک طرف', 3.2), s4 = p(3, 'سه سانتی‌متر به طرف دیگر', 3.2);
      var m = s4 > 0 ? 3 + s4 * .999 : s3 > 0 ? 2 + s3 * .999 : s2 > 0 ? 1 + s2 * .999 : s1 * .999;
      measure(ru, [[O, m2a, 2], [O, m2b, 2], [O, m1a, 3], [O, m1b, 3]], m > 0 ? m : 0);
      [s1, s2, s3, s4].forEach(function (s, k) { dotAt(mk[k], [m2a, m2b, m1a, m1b][k], cl((s - .6) * 3)); });
      hl2.set(p(2, 'این قطر چهار', .8) * (1 - p(3, 0, .6)), m2b, m2a); hl1.set(p(3, 'این قطر شش', .8) * (1 - p(4, 0, .6)), m1b, m1a);
      var cn = p(4, 'به ترتیب', 4.5) * 4, tipOn = 0;
      for (var k = 0; k < 4; k++) { var a = cl(cn - k); sides[k].set(a, ring[k], ring[k + 1]); if (a > 0 && a < 1) { penAt(pen, l2(ring[k], ring[k + 1], eio(a)), 1); tipOn = 1; } }
      if (!tipOn) op(pen, 0);
      pg.set(cl(cn - 3.6) * 2, ring.slice(0, 4)); var fin = p(4, 'موازی و برابرند', .8);
      for (k = 0; k < 4; k++) { pa[k].set(fin, ring[k], ring[k + 1], k % 2 ? 2 : 1); tk[k].set(fin, ring[k], ring[k + 1], k % 2 ? 2 : 1, .3); }
      chipAt(cK, 600, 150, p(1, 'وسط هر دو قطر', .5)); wb(e2, 600, 205, p(2, 'نصف چهار', 1)); wb(e3, 600, 255, p(3, 'نصف شش', 1));
      wb(cA, 600, 330, p(4, 'به هم وصل', 1.2));
      thk(x, sh, 600, 420);
      bAt(bs, O[0], O[1], t, x, 4, W(4, 'متوازی‌الاضلاع است'));
    };
  };

  /* ───────── ص۱۲۲ کار در کلاس ۳: رسم لوزی با قطرهای ۲ و ۴ سانتی‌متر ───────── */
  A.drawr = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['لوزی با قطرهای ۲ و ۴ سانتی‌متر', 0, W(0, 'قطر دو و چهار')]], gap: 280 }), L = Q.layer;
    var PX = 50, O = [300, 285], Rr = [O[0] + PX, O[1]], Lr = [O[0] - PX, O[1]], Tr = [O[0], O[1] - 2 * PX], Br = [O[0], O[1] + 2 * PX];
    var LH = sgm(L, SKY, 3), LV = sgm(L, SKY, 3), rO = rtm(L, RED), dO = dotE(L, ORA, 6.5), ru = mrul(L, PX, 3), pen = pencilE(L);
    var mk = [Rr, Lr, Tr, Br].map(function () { return dotE(L, BLUE, 6.5); });
    var ring = [Tr, Rr, Br, Lr, Tr], pg = poly(L, 'none', 'rgba(140,233,154,.3)', 0), sides = [0, 1, 2, 3].map(function () { return sgm(L, GRN, 4); }), tk = [0, 1, 2, 3].map(function () { return tks(L, PUR); });
    var cK = pc(sv, L, 'قطرهای لوزی: عمود و نصف', RED, '#fff5f5', 15), e1 = eqc(sv, L, '2 ÷ 2 = 1', BLUE, 19), e2 = eqc(sv, L, '4 ÷ 2 = 2', BLUE, 19);
    var cA = ch(sv, L, 'چهار ضلع برابر ← لوزی', { size: 19, ltr: false, bg: C.teal, fill: '#fff' });
    var thk = think(sv, L), bs = K.burst(L, 18);
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x);
      LH.set(sh, [O[0] - 110, O[1]], [O[0] + 110, O[1]]); LV.set(sh, [O[0], O[1] - 150], [O[0], O[1] + 150]);
      rO.set(p(1, 'بر هم عمودند', .6), O, [O[0] + 10, O[1]], [O[0], O[1] - 10], 16); dotAt(dO, O, sh);
      var s1 = p(2, 'یک سانتی‌متر به چپ', 3), s2 = p(2, 'یک سانتی‌متر به راست', 3), s3 = p(3, 'دو سانتی‌متر بالا', 3), s4 = p(3, 'دو سانتی‌متر پایین', 3);
      var m = s4 > 0 ? 3 + s4 * .999 : s3 > 0 ? 2 + s3 * .999 : s2 > 0 ? 1 + s2 * .999 : s1 * .999;
      measure(ru, [[O, Lr, 1], [O, Rr, 1], [O, Tr, 2], [O, Br, 2]], m > 0 ? m : 0);
      [s1, s2, s3, s4].forEach(function (s, k) { dotAt(mk[k], [Lr, Rr, Tr, Br][k], cl((s - .6) * 3)); });
      var cn = p(4, 'چهار علامت را', 3.6) * 4, tipOn = 0;
      for (var k = 0; k < 4; k++) { var a = cl(cn - k); sides[k].set(a, ring[k], ring[k + 1]); if (a > 0 && a < 1) { penAt(pen, l2(ring[k], ring[k + 1], eio(a)), 1); tipOn = 1; } }
      if (!tipOn) op(pen, 0);
      pg.set(cl(cn - 3.6) * 2, ring.slice(0, 4));
      var ck = p(4, 'هر چهار ضلع', 2.4) * 4; for (k = 0; k < 4; k++) tk[k].set(cl(ck - k), ring[k], ring[k + 1], 1);
      chipAt(cK, 600, 150, p(1, 'یکدیگر را نصف', .5)); wb(e1, 600, 205, p(2, 'نصف دو', 1)); wb(e2, 600, 255, p(3, 'نصف چهار', 1));
      wb(cA, 600, 330, p(4, 'لوزی ساخته شد', 1.2));
      thk(x, sh, 600, 420);
      bAt(bs, O[0], O[1], t, x, 4, W(4, 'لوزی ساخته شد'));
    };
  };

  /* ───────── ص۱۲۲ تمرین ۱: زاویهٔ خواسته‌شده در لوزی و در چهارضلعی ───────── */
  A.ex1 = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['زاویه‌های خواسته‌شده', 0, W(0, 'خواسته‌شده')]], gap: 280 }), L = Q.layer;
    var O = [560, 200], Lv = [410, 200], Rv = [710, 200], Tv = [560, 113], Bv = [560, 287];
    var TLq = [60, 300], BLq = [60, 390], TRq = [180, 300], BRq = [336, 390];
    var rB = poly(L, ORA, '#fff', 3.5), rd1 = sgm(L, '#ffc078', 3), rd2 = sgm(L, '#ffc078', 3), rO = rtm(L, INK);
    var half = g(L); S(half, 'path', { d: pathL([Tv, Rv, Bv], true), fill: 'rgba(255,192,120,.55)', stroke: ORA, 'stroke-width': 2.5 });
    var aR1 = ang(half, { col: INK, r: 56, txt: '30°', nofill: true, w: 2.2 }), aR2 = ang(half, { col: BLUE, r: 56, txt: '30°', fo: .3 }); op(half, 0);
    var aRu = ang(L, { col: INK, r: 56, txt: '30°', nofill: true, w: 2.2 }), aRd = ang(L, { col: BLUE, r: 56, txt: '30°', fo: .3 });
    var aLu = ang(L, { col: BLUE, r: 56, txt: '30°', fo: .3 }), aLd = ang(L, { col: RED, r: 56, txt: '؟', size: 18 });
    var qB = poly(L, GRN, '#fff', 3.5), m1 = rtm(L, INK), m2 = rtm(L, INK), aBR = ang(L, { col: INK, r: 50, txt: '30°', nofill: true, w: 2.2 }), aTR = ang(L, { col: RED, r: 30, txt: '؟', size: 18 });
    var c60 = eqc(sv, L, '30° + 30° = 60°', INK, 17), cL = eqc(sv, L, '60° ÷ 2 = 30°', RED, 17), c360 = pc(sv, L, 'جمع چهار زاویه = ۳۶۰°', GRN, '#ebfbee', 15);
    var e1 = eqc(sv, L, '90° + 90° + 30° = 210°', INK, 17), e2 = eqc(sv, L, '360° − 210° = 150°', RED, 18);
    var thk = think(sv, L), bs = K.burst(L, 18);
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x);
      rB.set(sh, [Tv, Rv, Bv, Lv]); rd1.set(sh, Lv, Rv); rd2.set(sh, Tv, Bv); rO.set(sh, O, Rv, Tv, 13);
      /* رأس راست: ۳۰ بالا، با نیمساز ۳۰ پایین */
      aRu.set(sh, Rv, Tv, Lv); aRd.set(p(1, 'قسمت پایینی هم', .9), Rv, Lv, Bv);
      /* تا کردن روی قطر عمودی: نیمهٔ راست روی نیمهٔ چپ */
      var fd = p(2, 'اگر تایش کنیم', 1.6) - p(2, 'قطر افقی آن را نصف', .9);
      aR1.set(1, Rv, Tv, Lv); aR2.set(1, Rv, Lv, Bv); flipL(half, O[0], O[1], 90, fd); op(half, fd > 0 ? 1 : 0);
      var lf = p(2, 'نصف می‌کند', .8); aLu.set(lf, Lv, Tv, Rv); aLd.set(sh, Lv, Rv, Bv, 1, lf > .5 ? '30°' : '؟');
      qB.set(sh, [TLq, TRq, BRq, BLq]); m1.set(sh, TLq, TRq, BLq, 16); m2.set(sh, BLq, TLq, BRq, 16);
      aBR.set(sh, BRq, BLq, TRq); aTR.set(sh, TRq, TLq, BRq, 1, p(5, 'صد و پنجاه درجه است', .5) > .5 ? '150°' : '؟');
      var gq = glow(p(3, 'دو زاویهٔ راست', 1.4)); qB.g.setAttribute('opacity', (1 - .2 * gq).toFixed(2));
      wb(c60, 600, 330, p(1, 'کل زاویهٔ راست شصت', 1.1), 1 - p(3, 0, .5)); wb(cL, 600, 380, p(2, 'شصت تقسیم بر دو', 1.1), 1 - p(3, 0, .5));
      chipAt(c360, 600, 330, p(3, 'سیصد و شصت درجه است', .5)); wb(e1, 600, 385, p(4, 'نود و نود', 1.4)); wb(e2, 600, 440, p(5, 'سیصد و شصت منهای', 1.2));
      thk(x, sh, 380, 420);
      bAt(bs, TRq[0], TRq[1], t, x, 5, W(5, 'صد و پنجاه درجه است'));
    };
  };

  /* ───────── ص۱۲۳ تمرین ۲: جدول تیک ───────── */
  A.ticks = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['گزینه‌های درست را تیک بزنید', 0, W(0, 'علامت تیک')]], gap: 300 }), L = Q.layer;
    var X1 = 520, CW = 122, RH = 42, Y0 = 116, HY = 48, KD = ['sq', 'rhom', 'rect', 'para'], NM = ['مربع', 'لوزی', 'مستطیل', 'متوازی‌الاضلاع'];
    function colX(k) { return X1 - CW * (k + .5); } function rowY(r) { return Y0 + HY + RH * (r + .5); }
    var tb = g(L); K.rr(tb, 24, Y0 - 6, 718, HY + 4 * RH + 12, 10, '#f3f0ff', '#7950f2', 3);
    K.rr(tb, X1 + 4, Y0, 210, HY - 4, 6, '#ffa8a8'); T(tb, X1 + 109, Y0 + HY / 2, 'ویژگی شکل', { size: 18, w: 900, fill: INK });
    var FT = ['ضلع‌های روبه‌رو باهم موازی‌اند', 'ضلع‌های روبه‌رو باهم مساوی‌اند', 'قطرها یکدیگر را نصف می‌کنند', 'قطرها، زاویه‌ها را نصف می‌کنند'];
    FT.forEach(function (f, r) { K.rr(tb, X1 + 4, Y0 + HY + RH * r + 2, 210, RH - 4, 6, '#ffc9c9'); T(tb, X1 + 109, rowY(r), f, { size: 13.5, w: 800, fill: INK }); });
    for (var k = 0; k < 4; k++) { K.rr(tb, colX(k) - CW / 2 + 3, Y0, CW - 6, HY - 4, 6, '#ffe066'); T(tb, colX(k), Y0 + HY / 2, NM[k], { size: NM[k].length > 8 ? 13 : 16, w: 900, fill: INK }); for (var r = 0; r < 4; r++) K.rr(tb, colX(k) - CW / 2 + 3, Y0 + HY + RH * r + 2, CW - 6, RH - 4, 6, '#fff3bf'); }
    var VAL = [['v', 'v', 'v', 'v'], ['v', 'v', 'v', 'v'], ['v', 'v', 'v', 'x'], ['v', 'v', 'v', 'x']];
    var cells = VAL.map(function (col, k) { return col.map(function (v, r) { return { e: v === 'v' ? vmark(L) : xmark(L), x: colX(k), y: rowY(r) }; }); });
    var hlR = K.rr(L, 28, 0, 710, RH - 2, 8, 'none', PNK, 3); op(hlR, 0);
    /* شکل‌های کوچک زیر هر ستون */
    var DY = 410, DM = KD.map(function (kd, k) {
      var pts = shp(kd, colX(k), DY, kd === 'rhom' ? 44 : kd === 'sq' ? 38 : 34), c = g(L), b = poly(c, INK, '#fff', 3);
      var pa = [0, 1, 2, 3].map(function () { return parr(c, BLUE); }), tk = [0, 1, 2, 3].map(function () { return tks(c, PUR); }), d1 = sgm(c, '#adb5bd', 2.5), d2 = sgm(c, '#adb5bd', 2.5);
      var ht = [0, 1, 2, 3].map(function () { return tks(c, ORA); }), ab = [ang(c, { col: GRN, r: 22, fo: .35 }), ang(c, { col: GRN, r: 22, fo: .35 })];
      op(c, 0); return { kd: kd, pts: pts, c: c, b: b, pa: pa, tk: tk, d1: d1, d2: d2, ht: ht, ab: ab, M: inter(pts[0], pts[2], pts[1], pts[3]) };
    });
    var rc = DM[2], fold = g(L), fp = S(fold, 'path', { d: pathL([rc.pts[0], rc.pts[1], rc.pts[2]], true), fill: 'rgba(255,135,135,.55)', stroke: RED, 'stroke-width': 2.5 }); op(fold, 0); void fp;
    var badge = pc(sv, L, 'هر چهار شکل = متوازی‌الاضلاع', TEAL, '#e6fcf5', 16), cN = pc(sv, L, 'روی هم نمی‌افتند', RED, '#fff5f5', 15);
    var thk = think(sv, L), bs = K.burst(L, 18);
    var RN = [[2, 'ضلع‌های روبه‌رو موازی‌اند'], [2, 'ضلع‌های روبه‌رو با هم مساوی‌اند'], [2, 'قطرها یکدیگر را نصف'], [3, 'فقط در مربع و لوزی']];
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x);
      op(tb, sh);
      var rowAct = -1; RN.forEach(function (q, r) { if (p(q[0], q[1], .01) > 0) rowAct = r; }); if (x.cues[4] != null && t >= x.cues[4]) rowAct = 3;
      if (rowAct >= 0) { at(hlR, 0, rowY(rowAct) - RH / 2 + 1); op(hlR, .9); } else op(hlR, 0);
      cells.forEach(function (col, k) { col.forEach(function (c, r) {
        var a; if (k === 1 && r === 0) a = sh;
        else if (r < 3) a = p(RN[r][0], RN[r][1], .5, k * .03);
        else a = k < 2 ? p(3, k ? 'لوزی زاویه‌ها' : 'فقط در مربع', .5) : p(4, k === 2 ? 'نصف نمی‌کند' : 'در متوازی‌الاضلاع هم', .5);
        pop(c.e, c.x, c.y, cl(a));
      }); });
      var aPar = p(1, 'نوعی متوازی‌الاضلاع', 1), r0 = p(2, 'ضلع‌های روبه‌رو موازی‌اند', .8), r1 = p(2, 'ضلع‌های روبه‌رو با هم مساوی‌اند', .8), r2 = p(2, 'قطرها یکدیگر را نصف', .8), r3 = p(3, 'زاویه‌ها را نصف', .8);
      DM.forEach(function (d, k) {
        op(d.c, sh); d.b.set(sh, d.pts);
        for (var j = 0; j < 4; j++) {
          d.pa[j].set(Math.max(aPar * (1 - r1), r0 * (1 - r1)), d.pts[j], d.pts[(j + 1) % 4], j % 2 ? 2 : 1);
          var tn = d.kd === 'sq' || d.kd === 'rhom' ? 1 : (j % 2 ? 2 : 1); d.tk[j].set(r1 * (1 - r2), d.pts[j], d.pts[(j + 1) % 4], tn);
          d.ht[j].set(r2 * (1 - r3), d.pts[j], d.M, j % 2 ? 2 : 1);
        }
        d.d1.set(r2, d.pts[0], d.pts[2]); d.d2.set(r2, d.pts[1], d.pts[3]);
        var bis = k < 2 ? r3 : 0; d.ab[0].set(bis, d.pts[0], d.pts[1], d.pts[2]); d.ab[1].set(bis, d.pts[0], d.pts[2], d.pts[3]);
      });
      /* مستطیل روی قطرش تا می‌شود و دو نیمه روی هم نمی‌افتند */
      var fu = p(4, 'از روی قطرش تا کنی', 1.6); op(fold, fu > 0 ? 1 : 0); var rm2 = rc.M; flipL(fold, rm2[0], rm2[1], svgA(rc.pts[0], rc.pts[2]), fu);
      chipAt(badge, 380, 482, aPar, p(2, 0, .5)); chipAt(cN, 380, 482, p(4, 'روی هم نمی‌افتند', .5));
      thk(x, sh, 380, 482);
      bAt(bs, colX(2), rowY(3), t, x, 4, W(4, 'نصف نمی‌کند'));
    };
  };

  /* ───────── ص۱۲۳ تمرین ۳: نیمساز زاویهٔ پ روی خط تقارن؟ ───────── */
  A.symm = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['نیمساز زاویهٔ پ', 0, W(0, 'نیمساز زاویهٔ پِ')], ['روی خط تقارن؟', 0, W(0, 'روی خط تقارن')]], gap: 260 }), L = Q.layer;
    var F = [
      { V: [[575, 170], [725, 170], [725, 260], [575, 260]], col: PNK, fill: '#fcc2d7' },
      { V: [[420, 170], [510, 170], [545, 260], [385, 260]], col: GRN, fill: '#c0eb75' },
      { V: [[250, 170], [370, 170], [320, 260], [200, 260]], col: BLUE, fill: '#a5d8ff' },
      { V: [[100, 140], [160, 250], [100, 360], [40, 250]], col: ORA, fill: '#ffc078', rh: true }];
    F.forEach(function (f) {
      f.b = poly(L, f.col, f.fill, 3); f.sy = [sgm(L, GRN, 3.5, '9 6'), sgm(L, GRN, 3.5, '9 6')]; f.bi = ray(L, PNK, 3.5);
      f.n = ['آ', 'ب', 'پ', 'ت'].map(function (s) { return nm(L, s, INK, 19); });
      f.mk = f.rh ? tick(L, .6) : cross(L, .7); op(f.mk, 0);
    });
    var c0 = pc(sv, L, 'خط تقارن ندارد', BLUE, '#e7f5ff', 15), cA = ch(sv, L, 'جواب: فقط لوزی', { size: 20, ltr: false, bg: C.teal, fill: '#fff' });
    var c1 = pc(sv, L, '۱) خط تقارن کجاست؟', INK, '#fff9db', 15), c2 = pc(sv, L, '۲) از رأس پ می‌گذرد؟', INK, '#fff9db', 15);
    var thk = think(sv, L), bs = K.burst(L, 18);
    /* برچسب‌ها: مستطیل، ذوزنقه و متوازی‌الاضلاع: آ بالا راست، ب بالا چپ، پ پایین چپ، ت پایین راست ؛ لوزی: آ بالا، ب راست، پ پایین، ت چپ */
    function labs(f, a) {
      var V = f.V; if (f.rh) { nmAt(f.n[0], V[0], 0, -18, a); nmAt(f.n[1], V[1], 18, 0, a); nmAt(f.n[2], V[2], 0, 20, a); nmAt(f.n[3], V[3], -18, 0, a); }
      else { nmAt(f.n[0], V[1], 14, -12, a); nmAt(f.n[1], V[0], -14, -12, a); nmAt(f.n[2], V[3], -14, 16, a); nmAt(f.n[3], V[2], 14, 16, a); }
    }
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x);
      F.forEach(function (f, k) { f.b.set(sh, f.V); labs(f, sh); });
      var R = F[0].V, Tz = F[1].V, Pa = F[2].V, Rh = F[3].V;
      /* مستطیل */
      var s1 = p(2, 'دو خط تقارنش', 1.2); F[0].sy[0].set(s1, [650, 155], [650, 275]); F[0].sy[1].set(p(2, 'دو خط تقارنش', 1.2, .05), [560, 215], [740, 215]);
      F[0].bi.set(p(2, 'نیمساز زاویهٔ پِ', 1.2), R[3], pol(R[3], 120, 45)); pop(F[0].mk, 650, 300, p(2, 'روی خط تقارن نیست', .5), .7);
      /* ذوزنقه */
      F[1].sy[0].set(p(3, 'تنها خط تقارنش', 1.2), [465, 155], [465, 275]); var aT = span(Tz[3], Tz[2], Tz[0]);
      F[1].bi.set(p(3, 'نه از رأس پِ', 1.2), Tz[3], pol(Tz[3], 110, aT[0] + aT[1] / 2)); pop(F[1].mk, 465, 300, p(3, 'پس نه', .5), .7);
      /* متوازی‌الاضلاع */
      var aP = span(Pa[3], Pa[2], Pa[0]); F[2].bi.set(p(4, 'اصلاً خط تقارن', 1.2), Pa[3], pol(Pa[3], 100, aP[0] + aP[1] / 2)); pop(F[2].mk, 285, 300, p(4, 'پس نه', .5), .7);
      chipAt(c0, 285, 330, p(4, 'اصلاً خط تقارن', .5), p(5, 0, .5));
      /* لوزی */
      F[3].sy[0].set(p(5, 'قطر آ پِ خط تقارن', 1.2), [100, 105], [100, 355]); F[3].bi.set(p(5, 'نیمساز زاویهٔ پِ روی', 1.4), Rh[2], [100, 140]);
      pop(F[3].mk, 165, 330, p(5, 'فقط در لوزی', .5), .6);
      chipAt(c1, 520, 400, p(1, 'خط تقارنش کجاست', .5), p(2, 0, .5)); chipAt(c2, 520, 450, p(1, 'از رأس پِ می‌گذرد', .5), p(2, 0, .5));
      wb(cA, 480, 440, p(5, 'جواب', 1.2));
      thk(x, sh, 520, 420);
      bAt(bs, 100, 230, t, x, 5, W(5, 'فقط در لوزی'));
    };
  };

  /* ───────── ص۱۲۳ تمرین ۴: کدام چهار عدد زاویه‌های یک چهارضلعی‌اند؟ (نوار ۳۶۰ درجه) ───────── */
  A.opts = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['کدام گزینه؟', 0, W(0, 'کدام یک')], ['نوع چهارضلعی', 0, W(0, 'نوع چهارضلعی')]], gap: 260 }), L = Q.layer;
    var ROWS = [
      { s: 2, v: [90, 90, 90, 90], lb: 'الف) ۹۰° ، ۹۰° ، ۹۰° ، ۹۰°', n: ['چهار زاویهٔ نود', 'نود و نود', 'با نود دویست', 'با نود سیصد'], ok: 'مربع', y: 132 },
      { s: 3, v: [120, 60, 60, 120], lb: 'ب) ۱۲۰° ، ۶۰° ، ۶۰° ، ۱۲۰°', n: ['صد و بیست و شصت', 'شصت، صد و هشتاد', 'با شصت، دویست', 'با صد و بیست، سیصد'], ok: 'ذوزنقه', y: 226, a: 60 },
      { s: 4, v: [70, 70, 90, 120], lb: 'پ) ۷۰° ، ۷۰° ، ۹۰° ، ۱۲۰°', n: ['هفتاد و هفتاد', 'هفتاد، صد و چهل', 'با نود، دویست', 'با صد و بیست، سیصد'], ok: null, y: 320 },
      { s: 5, v: [30, 30, 150, 150], lb: 'ت) ۳۰° ، ۳۰° ، ۱۵۰° ، ۱۵۰°', n: ['سی و سی', 'سی، شصت', 'با صد و پنجاه، دویست', 'با صد و پنجاه، سیصد'], ok: 'ذوزنقه', y: 414, a: 30 }];
    var BX = 225, BW = 300, COLS = ['#ff922b', '#4dabf7', '#69db7c', '#b197fc'];
    ROWS.forEach(function (R) {
      R.chip = pc(sv, L, R.lb, INK, '#fff4e6', 15);
      var c = g(L); R.g = c; K.rr(c, BX, R.y - 15, BW, 30, 7, '#fff', 'none', 0);
      R.seg = R.v.map(function () { return { r: K.rr(c, 0, R.y - 12, 0, 24, 5, '#ccc'), t: T(c, 0, R.y + 1, '', { size: 13, w: 900, fill: '#fff', ltr: true }) }; });
      R.fr = K.rr(c, BX, R.y - 15, BW, 30, 7, 'none', '#495057', 2.5); T(c, BX + BW / 2, R.y - 26, '360°', { size: 13, w: 900, fill: '#868e96', ltr: true });
      R.sum = nl(L, '', INK, 18); op(c, 0);
      R.mk = R.ok ? tick(L, .55) : cross(L, .65); op(R.mk, 0);
      R.sh = [];
    });
    /* شکل‌های کوچک نمونه: الف مستطیل و مربع ؛ ب و ت متوازی‌الاضلاع (برابرها روبه‌رو) و ذوزنقه (برابرها کنار هم) */
    function mini(kind, x0, y0, a) {
      var c = g(L), pts, b = 44, s = 30;
      if (kind === 'rect') pts = [[x0 - 30, y0 - 17], [x0 + 30, y0 - 17], [x0 + 30, y0 + 17], [x0 - 30, y0 + 17]];
      else if (kind === 'sq') pts = [[x0 - 19, y0 - 19], [x0 + 19, y0 - 19], [x0 + 19, y0 + 19], [x0 - 19, y0 + 19]];
      else if (kind === 'para') { var dx = s * Math.cos(a * RAD), dy = s * Math.sin(a * RAD); pts = [[x0 - b / 2 + dx / 2 - dx / 2 + dx - dx / 2, y0 - dy / 2], [x0 + b / 2 + dx / 2, y0 - dy / 2], [x0 + b / 2 - dx / 2, y0 + dy / 2], [x0 - b / 2 - dx / 2, y0 + dy / 2]]; }
      else { var bb = a < 45 ? 74 : 60, ss = a < 45 ? 30 : 30, ddx = ss * Math.cos(a * RAD), ddy = ss * Math.sin(a * RAD); pts = [[x0 - bb / 2 + ddx, y0 - ddy / 2], [x0 + bb / 2 - ddx, y0 - ddy / 2], [x0 + bb / 2, y0 + ddy / 2], [x0 - bb / 2, y0 + ddy / 2]]; }
      S(c, 'path', { d: pathL(pts, true), fill: '#fff', stroke: INK, 'stroke-width': 2.2, 'stroke-linejoin': 'round' });
      if (kind === 'para' || kind === 'trap') {
        var cA2 = kind === 'para' ? [ORA, BLUE, ORA, BLUE] : [BLUE, BLUE, ORA, ORA];
        for (var i = 0; i < 4; i++) { var v = pts[i], n1 = pts[(i + 1) % 4], n0 = pts[(i + 3) % 4], sp = span(v, n1, n0); S(c, 'path', { d: wedge(v, 9, sp[0], sp[1]), fill: cA2[i], opacity: .8 }); }
      }
      op(c, 0); return c;
    }
    ROWS[0].sh = [[mini('rect', 150, 132), 'یعنی مستطیل'], [mini('sq', 70, 132), 'مربع']];
    ROWS[1].sh = [[mini('para', 150, 226, 60), 'متوازی‌الاضلاع است'], [mini('trap', 65, 226, 60), 'ذوزنقه']];
    ROWS[3].sh = [[mini('para', 150, 414, 30), 'متوازی‌الاضلاع'], [mini('trap', 65, 414, 30), 'ذوزنقه']];
    var cTest = pc(sv, L, 'جمع چهار زاویه = ۳۶۰° ؟', RED, '#fff5f5', 16), cA = ch(sv, L, 'الف، ب، ت ✓ ؛ پ ✗', { size: 19, ltr: false, bg: C.teal, fill: '#fff' });
    var thk = think(sv, L), bs = K.burst(L, 18);
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x);
      ROWS.forEach(function (R, k) {
        var on = p(R.s, 0, .6); chipAt(R.chip, 640, R.y, sh); op(R.g, on);
        var xr = BX + BW, tot = 0;
        R.seg.forEach(function (sg, j) {
          var a = p(R.s, R.n[j], .9), wd = R.v[j] * BW / 360 * eio(a);
          sg.r.setAttribute('x', (xr - wd).toFixed(1)); sg.r.setAttribute('width', Math.max(0, wd).toFixed(1)); fillc(sg.r, COLS[j]); op(sg.r, a > 0 ? 1 : 0);
          setT(sg.t, String(R.v[j])); sg.t.setAttribute('x', (xr - wd / 2).toFixed(1)); op(sg.t, wd > 22 ? cl((a - .6) * 3) : 0);
          xr -= wd; if (a >= .5) tot += R.v[j];
        });
        var full = p(R.s, R.n[3], .9) >= 1; R.fr.setAttribute('stroke', full && !R.ok ? RED : '#495057'); R.fr.setAttribute('stroke-width', full && !R.ok ? 4 : 2.5);
        setT(R.sum, tot ? tot + '°' : ''); at(R.sum, BX - 30, R.y); op(R.sum, on * (tot ? 1 : 0)); fillc(R.sum, full ? (R.ok ? GRN : RED) : INK);
        pop(R.mk, BX + BW + 22, R.y - 22, p(R.s, R.ok ? R.n[3] : 'نیستند', .5, R.ok ? .12 : 0), .55);
        R.sh.forEach(function (q) { pop(q[0], 0, 0, p(R.s, q[1], .6)); at(q[0], 0, 0, 1); op(q[0], p(R.s, q[1], .6)); });
      });
      chipAt(cTest, 380, 480, p(1, 'چهار عدد را جمع', .5), p(2, 0, .5));
      wb(cA, 380, 485, p(5, 'کنار هم، ذوزنقه', 1));
      thk(x, sh, 380, 300);
      bAt(bs, BX + BW, 300, t, x, 4, W(4, 'سیصد و شصت نیست'));
    };
  };

  /* ───────── ص۱۲۳ تمرین ۵: کامل کردن مربع از یک چهارمش ───────── */
  A.sqr = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['یک چهارمِ یک مربع', 0, W(0, 'یک چهارم')], ['آن را کامل کنید', 0, W(0, 'کامل کنید')]], gap: 280 }), L = Q.layer;
    var PX = 40, O = [300, 300], Tp = [300, 180], Rt = [420, 300], Bt = [300, 420], Lf = [180, 300];
    var tri = poly(L, INK, 'rgba(255,212,59,.55)', 3.5), rO = rtm(L, RED), t1 = tks(L, PUR), t2 = tks(L, PUR);
    var Cd = [610, 250], hd = 80, a = hd / Math.SQRT2, DS = [[Cd[0] - a, Cd[1] - a], [Cd[0] + a, Cd[1] - a], [Cd[0] + a, Cd[1] + a], [Cd[0] - a, Cd[1] + a]];
    var dB = poly(L, PUR, '#fff', 3), dd1 = sgm(L, PUR, 2.5), dd2 = sgm(L, PUR, 2.5), QC = ['#ffd43b', '#74c0fc', '#8ce99a', '#ffa8a8'];
    var qt = [0, 1, 2, 3].map(function (k) { return poly(L, 'none', QC[k], 0); }), dR = rtm(L, RED), dT = [tks(L, INK), tks(L, INK)];
    var fly = g(L); S(fly, 'path', { d: pathL([[0, 0], [a, -a], [-a, -a]], true), fill: 'rgba(255,212,59,.8)', stroke: '#e67700', 'stroke-width': 3 }); op(fly, 0);
    var ru = mrul(L, PX, 4), pen = pencilE(L), eB = sgm(L, BLUE, 3.5, '8 6'), eL = sgm(L, BLUE, 3.5, '8 6'), dBt = dotE(L, BLUE, 6.5), dLf = dotE(L, BLUE, 6.5);
    var ring = [Rt, Bt, Lf, Tp], sides = [0, 1, 2].map(function () { return sgm(L, GRN, 4); }), sqF = poly(L, 'none', 'rgba(140,233,154,.25)', 0);
    var q4 = nl(L, '¼', '#e67700', 26);
    var c1 = pc(sv, L, 'یک زاویهٔ راست ، دو ضلع برابر', PUR, '#f3f0ff', 15), c2 = pc(sv, L, '۴ مثلث مساوی = ۴ ربع', PUR, '#f3f0ff', 15), c3 = pc(sv, L, 'رأس زاویهٔ راست = مرکز مربع', RED, '#fff5f5', 15);
    var c4 = pc(sv, L, 'همان اندازه آن طرف', BLUE, '#e7f5ff', 15), cA = ch(sv, L, 'چهار سر را وصل کن ← مربع', { size: 18, ltr: false, bg: C.teal, fill: '#fff' });
    var thk = think(sv, L), bs = K.burst(L, 18);
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x);
      tri.set(sh, [O, Rt, Tp]); rO.set(p(1, 'زاویهٔ راست', .6), O, Rt, Tp, 18); t1.set(p(1, 'با هم برابرند', .6), O, Tp, 1); t2.set(p(1, 'با هم برابرند', .6), O, Rt, 1);
      /* مربع نمونه با دو قطر و چهار ربع */
      var dIn = p(2, 'دو قطر', .8), dOut = 1 - p(4, 0, .6);
      dB.set(dIn * dOut, DS); dd1.set(p(2, 'دو قطر', 1.2), DS[0], DS[2], dOut); dd2.set(p(2, 'دو قطر', 1.2, .03), DS[1], DS[3], dOut);
      qt.forEach(function (q, k) { var u = p(2, 'چهار مثلث مساوی', .5, k * .03); q.set(u * dOut, [Cd, DS[k], DS[(k + 1) % 4]], .75 * u * dOut); });
      dR.set(p(2, 'بر هم عمودند', .6) * dOut, Cd, DS[0], DS[1], 14); dT[0].set(p(2, 'دو ضلعش برابرند', .6) * dOut, Cd, DS[0], 1); dT[1].set(p(2, 'دو ضلعش برابرند', .6) * dOut, Cd, DS[1], 1);
      /* ربع بالایی می‌چرخد و روی مثلث کتاب می‌نشیند */
      var fu = p(3, 'یکی از همین چهار', 2.2), fo = p(3, 'نصفِ دو قطر', .6), pos = l2(Cd, O, eio(fu));
      fly.setAttribute('transform', 'translate(' + pos[0].toFixed(1) + ' ' + (pos[1] - Math.sin(fu * Math.PI) * 50).toFixed(1) + ') rotate(' + (45 * eio(fu)).toFixed(1) + ') scale(' + lerp(1, 120 / hd, eio(fu)).toFixed(3) + ')');
      op(fly, fu > 0 ? 1 - fo : 0);
      /* خط‌کش: اندازه، بعد همان اندازه آن طرف رأس */
      var m = p(4, 'هر ضلع را اندازه', 6.5) * 4;
      measure(ru, [[O, Tp, 3], [O, Bt, 3], [O, Rt, 3], [O, Lf, 3]], m);
      eB.set(cl((m - 1.25) * 1.6), O, Bt); eL.set(cl((m - 3.25) * 1.6), O, Lf); dotAt(dBt, Bt, cl((m - 1.6) * 3)); dotAt(dLf, Lf, cl((m - 3.6) * 3));
      var cn = p(5, 'چهار سر قطرها', 3.2) * 3, tipOn = 0;
      for (var k = 0; k < 3; k++) { var u2 = cl(cn - k); sides[k].set(u2, ring[k], ring[k + 1]); if (u2 > 0 && u2 < 1) { penAt(pen, l2(ring[k], ring[k + 1], eio(u2)), 1); tipOn = 1; } }
      if (!tipOn) op(pen, 0);
      sqF.set(cl(cn - 2.6) * 2, [Tp, Rt, Bt, Lf]);
      nmAt(q4, [340, 262], 0, 0, p(5, 'یک چهارم آن است', .6));
      chipAt(c1, 600, 120, p(1, 0, .6), p(2, 0, .5)); chipAt(c2, 610, 370, p(2, 'یک چهارمِ مربع', .5), p(4, 0, .5)); chipAt(c3, 600, 420, p(3, 'مرکز مربع', .5), p(4, 0, .5));
      chipAt(c4, 600, 150, p(4, 'به همان اندازه', .5), p(5, 0, .5)); wb(cA, 600, 150, p(5, 'وصل می‌کنیم', 1.2));
      thk(x, sh, 600, 300);
      bAt(bs, O[0], O[1], t, x, 5, W(5, 'یک چهارم آن است'));
    };
  };

  /* ───────── جمع‌بندی ───────── */
  A.summary = function (sv, cx) {
    var W = Wm(cx), bd = K.board(sv, { c1: '#fffdf5', c2: '#fff0f6' });
    var rows = [['#fff4e6', C.orange, 74], ['#fff0f6', C.pink, 180], ['#e7f5ff', C.blue, 286], ['#ebfbee', C.green, 392]].map(function (r, i) {
      var c = K.card(sv, sv, 716, 96, { fill: r[0], stroke: r[1] });
      var n = g(c); S(n, 'circle', { cx: 318, cy: 0, r: 22, fill: r[1] }); T(n, 318, 2, String(i + 1), { size: 24, fill: '#fff', w: 900 });
      return { c: c, y: r[2] };
    });
    var lay = g(sv);
    var t1 = lab(sv, lay, 'مجموع زاویه‌های چهارضلعی = ۱۸۰° + ۱۸۰° = ۳۶۰°', { size: 18, bg: '#fff', fill: C.orange, stroke: C.orange });
    var Q1 = [[95, 40], [180, 52], [160, 110], [60, 100]], q1 = poly(lay, INK, '#fff', 2.5), q1a = poly(lay, 'none', 'rgba(255,212,59,.55)', 0), q1b = poly(lay, 'none', 'rgba(116,192,252,.5)', 0), q1d = sgm(lay, INK, 2.5, '6 4');
    var t2 = lab(sv, lay, 'قطرهای متوازی‌الاضلاع یکدیگر را نصف می‌کنند', { size: 18, bg: '#fff', fill: C.pink, stroke: C.pink });
    var Q2 = pgram([120, 180], pol([0, 0], 62, 15), pol([0, 0], 36, 115)), q2 = poly(lay, PNK, '#fff', 2.5), q2d1 = sgm(lay, BLUE, 2.5), q2d2 = sgm(lay, BLUE, 2.5), q2t = [0, 1, 2, 3].map(function () { return tks(lay, PUR); });
    var t3 = lab(sv, lay, 'مستطیل و مربع: قطرها برابرند', { size: 18, bg: '#fff', fill: C.blue, stroke: C.blue });
    var Q3 = [[60, 258], [180, 258], [180, 314], [60, 314]], q3 = poly(lay, BLUE, '#fff', 2.5), q3d1 = sgm(lay, ORA, 3.5), q3d2 = sgm(lay, ORA, 3.5);
    var t4 = lab(sv, lay, 'لوزی و مربع: قطرها عمود، نیمساز و خط تقارن', { size: 18, bg: '#fff', fill: C.green, stroke: C.green });
    var Q4 = [[120, 350], [170, 392], [120, 434], [70, 392]], q4 = poly(lay, GRN, '#fff', 2.5), q4d1 = sgm(lay, GRN, 2.5, '6 4'), q4d2 = sgm(lay, GRN, 2.5, '6 4'), q4r = rtm(lay, RED), q4a = [ang(lay, { col: ORA, r: 16, fo: .4 }), ang(lay, { col: ORA, r: 16, fo: .4 })];
    var bye = K.card(sv, sv, 520, 64, { fill: C.teal, stroke: '#e0b04a', sw: 4 }); T(bye, 0, 2, 'خسته نباشی! آموزگارت، مهدی شریفیان', { size: 26, fill: '#fff', w: 900, raw: true });
    var bs = K.burst(sv, 22);
    return function (t, P, x) {
      var p = PPf(P, W); bd.set(x.clk);
      rows.forEach(function (r, k) { pop(r.c, 380, r.y, p(k + 1, 0, .6)); });
      pop(t1, 455, 74, p(1, .1, .6)); q1.set(p(1, 0, .8), Q1); q1d.set(p(1, 'با یک قطر', 1), Q1[0], Q1[2]);
      q1a.set(p(1, 'دو مثلث', .6), [Q1[0], Q1[1], Q1[2]], p(1, 'دو مثلث', .6)); q1b.set(p(1, 'دو مثلث', .6, .04), [Q1[0], Q1[2], Q1[3]], p(1, 'دو مثلث', .6, .04));
      pop(t2, 455, 180, p(2, .1, .6)); q2.set(p(2, 0, .8), Q2); q2d1.set(p(2, 'قطرها', 1), Q2[0], Q2[2]); q2d2.set(p(2, 'قطرها', 1, .03), Q2[1], Q2[3]);
      for (var j = 0; j < 4; j++) q2t[j].set(p(2, 'نصف می‌کنند', .6), Q2[j], [120, 180], j % 2 ? 2 : 1);
      pop(t3, 455, 286, p(3, .1, .6)); q3.set(p(3, 0, .8), Q3); var gw = glow(p(3, 'برابرند', 1.6)); q3d1.set(p(3, 'دو قطر', 1), Q3[0], Q3[2]); q3d2.set(p(3, 'دو قطر', 1, .04), Q3[1], Q3[3]);
      q3d1.g.setAttribute('stroke-width', (3.5 + 3 * gw).toFixed(1)); q3d2.g.setAttribute('stroke-width', (3.5 + 3 * gw).toFixed(1));
      pop(t4, 455, 392, p(4, .1, .6)); q4.set(p(4, 0, .8), Q4); q4d1.set(p(4, 'قطرها', 1), Q4[0], Q4[2]); q4d2.set(p(4, 'قطرها', 1, .03), Q4[1], Q4[3]);
      q4r.set(p(4, 'بر هم عمودند', .6), [120, 392], Q4[1], Q4[0], 10); q4a[0].set(p(4, 'نیمساز', .8), Q4[0], Q4[1], Q4[2]); q4a[1].set(p(4, 'نیمساز', .8), Q4[0], Q4[2], Q4[3]);
      pop(bye, 380, 488, p(5, 0, .7));
      bs.set(380, 488, x.cues[5] == null ? 0 : cl((t - x.cues[5] - .2) / 1.6));
    };
  };

  /* ═════════ روند حل: نقشهٔ قدم‌ها ═════════ */
  var EX = {
    tiles: { st: [['چرا مربع؟', 2, 'چرا با مربع'], ['۴ × ۹۰°', 2, 'چهار نود درجه'], ['ستاره و شش‌ضلعی', 3, 'ستاره‌ها'], ['چندضلعی', 4, 'یعنی']] },
    table: { st: [['ویژگی‌ها', 1, 'پنج چیز'], ['مربع', 2, 'اول ستون'], ['ذوزنقه', 3, 'ذوزنقه'], ['متوازی‌الاضلاع', 4, 'متوازی‌الاضلاع'], ['مستطیل', 5, 'مستطیل'], ['لوزی', 6, 'لوزی'], ['نتیجه', 7, 'همهٔ ویژگی‌ها']] },
    zahra: { st: [['رنگ و بریدن', 2, 'رنگ زد'], ['چیدن دور نقطه', 3, 'جابه‌جا'], ['یک دور کامل', 4, 'یک دور کامل'], ['۳۶۰ درجه', 5, 'سیصد و شصت']] },
    fariba: { st: [['رسم قطر', 1, 'قطر آ پِ'], ['۱۸۰ + ۱۸۰', 2, 'صد و هشتاد درجه'], ['چرا؟', 3, 'چرا جمع'], ['کنار هم', 4, 'کنار هم'], ['۳۶۰ درجه', 5, 'بنابراین']] },
    pdiag: { st: [['نمونه', 1, 'در نمونهٔ'], ['میلی‌متر', 2, 'میلی‌متر'], ['شکل وسط', 3, 'شکل وسط'], ['شکل راست', 4, 'شکل سمت راست'], ['نتیجه', 5, 'دو تکهٔ هر قطر']] },
    pgrid: { st: [['رسم', 1, 'ضلع پایین'], ['قطرها', 2, 'قطر بلند'], ['شمردن قطر بلند', 3, 'خانه‌ها را می‌شماریم'], ['شمردن قطر کوتاه', 4, 'قطر کوتاه'], ['نتیجه', 5, 'نتیجه']] },
    diag3: { st: [['رسم قطرها', 1, 'هر رأس'], ['مربع', 2, 'مربع'], ['لوزی', 3, 'لوزی'], ['مستطیل', 4, 'مستطیل'], ['نتیجه', 5, 'پس بله']] },
    nobis: { st: [['شرط', 1, 'باید'], ['ذوزنقه', 2, 'یک ذوزنقه'], ['اندازه', 3, 'اندازه می‌گیریم'], ['جواب', 4, 'پس قطرهای']] },
    fold: { st: [['یادآوری', 1, 'نیمساز'], ['تا کردن مربع', 2, 'مربع را'], ['۴۵ درجه', 3, 'چهل و پنج'], ['تا کردن لوزی', 4, 'لوزی را'], ['خط تقارن', 5, 'خط تقارن']] },
    find1: { st: [['ابزارها', 1, 'ابزار ماست'], ['صورتی', 2, 'صورتی'], ['مرکز و چپ', 3, 'لوزی آبی'], ['رأس بالا', 4, 'زاویهٔ رأس بالا'], ['رأس راست', 5, 'زاویهٔ رأس راست']] },
    find2: { st: [['تکه‌های سبز', 1, 'لوزی سبز'], ['ضلع‌ها', 2, 'یک ضلع'], ['مستطیل', 3, 'مستطیل'], ['مربع', 4, 'مربع'], ['۴۵ درجه', 5, 'زاویهٔ کنار']] },
    drawp: { st: [['کلید', 1, 'کلید رسم'], ['قطر ۴', 2, 'نصف چهار'], ['قطر ۶', 3, 'نصف شش'], ['وصل کردن', 4, 'وصل']] },
    drawr: { st: [['عمود و نصف', 1, 'عمودند'], ['قطر ۲', 2, 'نصف دو'], ['قطر ۴', 3, 'نصف چهار'], ['وصل و امتحان', 4, 'وصل']] },
    ex1: { st: [['رأس راست', 1, 'لوزی سمت راست'], ['رأس چپ', 2, 'متقارن'], ['۳۶۰', 3, 'شکل سمت چپ'], ['جمع', 4, 'جمع می‌کنیم'], ['تفریق', 5, 'منهای']] },
    ticks: { st: [['نکته', 1, 'یک نکته'], ['سه ردیف', 2, 'سه ردیف'], ['ردیف آخر', 3, 'ردیف آخر'], ['مستطیل', 4, 'در مستطیل']] },
    symm: { st: [['دو سؤال', 1, 'دو سؤال'], ['مستطیل', 2, 'مستطیل'], ['ذوزنقه', 3, 'ذوزنقه'], ['متوازی‌الاضلاع', 4, 'متوازی‌الاضلاع'], ['لوزی', 5, 'لوزی']] },
    opts: { st: [['آزمون ۳۶۰', 1, 'آزمون'], ['الف', 2, 'الف'], ['ب', 3, 'گزینهٔ بِ'], ['پ', 4, 'گزینهٔ پِ'], ['ت', 5, 'گزینهٔ تِ']] },
    sqr: { st: [['ویژگی مثلث', 1, 'زاویهٔ راست'], ['چهار ربع', 2, 'چهار مثلث'], ['مرکز', 3, 'مرکز مربع'], ['همان اندازه', 4, 'همان اندازه'], ['وصل کردن', 5, 'وصل']] }
  };
  TB.solve(A, EX);
  return A;
});
