/*!
 * math-film/markazi/anim.js — پویانمایی صحنه‌های فیلم «تقارن مرکزی» (صفحه‌های ۱۱۰ تا ۱۱۲ ریاضی پنجم)
 * هر پرسش: تصویر رنگی تازه (img/aNN.jpg) ← صحنهٔ زنده و هم‌گام با گفتار. ابزارها: ../anim-kit.js → tools()
 * قاعده: هیچ چیز یکهو نه. کاغذ شفاف واقعاً دور نوک مداد نیم دور می‌چرخد؛ قرینهٔ هر نقطه با «شمردن خانه‌ها از مرکز»
 * یا «خطی از روی مرکز، همان اندازه آن طرف» (با دو خط کوچکِ هم‌اندازه) ساخته می‌شود؛ هر خانه بعد از رسیدن خط رنگ می‌گیرد؛
 * و در پایان، کل شکل نیم دور می‌چرخد تا امتحان شود که روی خودش می‌افتد.
 */
MATHFILM.anims(function (K) {
  'use strict';
  var C = K.C, g = K.g, S = K.S, T = K.T, at = K.at, op = K.op, pop = K.pop, cl = K.cl, eio = K.eio, eo = K.eo, lerp = K.lerp;
  var A = {};
  var TB = K.tools(), Wf = TB.Wf, wb = TB.wb, setT = TB.setT, fillc = TB.fillc, ch = TB.ch, lab = TB.lab, bAt = TB.bAt, qs = TB.qs;
  var GOLD = '#ffd43b', BLUE = '#4dabf7', YEL = '#ffe066', ORA = '#ff922b', GRN = '#51cf66', PNK = '#f783ac', PUR = '#9c36b5', RED = '#fa5252';

  /* ───── ابزارهای مشترک ───── */
  /* کاغذ شطرنجی (یا نقطه‌ای با o.dots)؛ P(ستون، ردیف) گره‌های شطرنجی */
  function GR(sv, p, o) {
    var c = g(p), cs = o.cs, x0 = o.x0, y0 = o.y0, nc = o.nc, nr = o.nr, Wd = nc * cs, Ht = nr * cs, i, j;
    var paper = K.rr(c, x0 - 10, y0 - 10, Wd + 20, Ht + 20, 10, o.bg || '#fff', '#ced4da', 2); paper.setAttribute('filter', K.shadow(sv, 3));
    if (o.dots) { for (i = 0; i <= nc; i++) for (j = 0; j <= nr; j++) S(c, 'circle', { cx: x0 + i * cs, cy: y0 + j * cs, r: 2.6, fill: '#4dabf7' }); }
    else {
      for (i = 0; i <= nc; i++) S(c, 'line', { x1: x0 + i * cs, x2: x0 + i * cs, y1: y0, y2: y0 + Ht, stroke: '#c5d3e6', 'stroke-width': 1.3 });
      for (i = 0; i <= nr; i++) S(c, 'line', { y1: y0 + i * cs, y2: y0 + i * cs, x1: x0, x2: x0 + Wd, stroke: '#c5d3e6', 'stroke-width': 1.3 });
    }
    function P(q, r) { return [x0 + q * cs, y0 + r * cs]; }
    return { g: c, P: P, cs: cs, x0: x0, y0: y0, W: Wd, H: Ht, PP: function (pts) { return pts.map(function (q) { return P(q[0], q[1]); }); } };
  }
  function pd(pts) { return 'M' + pts.map(function (q) { return q[0].toFixed(1) + ' ' + q[1].toFixed(1); }).join(' L') + ' Z'; }
  /* چندضلعی که ضلع‌به‌ضلع کشیده می‌شود و بعد رنگ می‌گیرد */
  function poly(p, pts, col, fill, w) {
    var c = g(p), d = pd(pts);
    var f = S(c, 'path', { d: d, fill: fill || 'none', stroke: 'none' }), s = S(c, 'path', { d: d, fill: 'none', stroke: col, 'stroke-width': w || 4, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' });
    var len = 0; for (var i = 0; i < pts.length; i++) { var a = pts[i], b = pts[(i + 1) % pts.length]; len += Math.hypot(b[0] - a[0], b[1] - a[1]); }
    s.setAttribute('stroke-dasharray', len.toFixed(1));
    return { g: c, f: f, s: s, set: function (aS, aF) { s.setAttribute('stroke-dashoffset', (len * (1 - cl(aS))).toFixed(1)); op(s, aS > 0 ? 1 : 0); op(f, aF == null ? (aS >= 1 ? 1 : 0) : aF); } };
  }
  function ln(p, col, w, dash) { var e = S(p, 'line', { stroke: col || C.ink, 'stroke-width': w || 4, 'stroke-linecap': 'round', 'stroke-dasharray': dash || null }); op(e, 0); return e; }
  function lnSet(e, a, x1, y1, x2, y2) { if (a <= 0) { op(e, 0); return; } op(e, 1); var u = eio(a); e.setAttribute('x1', x1); e.setAttribute('y1', y1); e.setAttribute('x2', lerp(x1, x2, u).toFixed(1)); e.setAttribute('y2', lerp(y1, y2, u).toFixed(1)); }
  /* نقطهٔ نام‌دار */
  function dot(p, lbl, col, dx, dy, r) {
    var c = g(p); S(c, 'circle', { r: r || 8, fill: col || C.pink, stroke: '#fff', 'stroke-width': 2.5 });
    if (lbl) T(c, dx == null ? 18 : dx, dy == null ? -17 : dy, lbl, { size: 22, w: 900, fill: col || C.pink, stroke: '#fff', sw: 5, raw: true });
    op(c, 0); return c;
  }
  /* چرخاندن یک گروه دور (px،py) — مثبت یعنی مثل عقربهٔ ساعت روی صفحه */
  function rot(el, deg, px, py, dx, dy) { el.setAttribute('transform', (dx || dy ? 'translate(' + (dx || 0).toFixed(1) + ' ' + (dy || 0).toFixed(1) + ') ' : '') + 'rotate(' + deg.toFixed(2) + ' ' + px.toFixed(1) + ' ' + py.toFixed(1) + ')'); }
  /* کمانِ چرخش دور (cx،cy) از زاویهٔ a0 به اندازهٔ sw درجه (زاویه‌ها مثل SVG: صفر = راست، مثبت = پایین) */
  function arcA(p, cx0, cy0, r, a0, sw, col) {
    var c = g(p), pts = [], N = 36, i;
    for (i = 0; i <= N; i++) { var a = (a0 + sw * i / N) * Math.PI / 180; pts.push([cx0 + r * Math.cos(a), cy0 + r * Math.sin(a)]); }
    var pa = S(c, 'path', { d: 'M' + pts.map(function (q) { return q[0].toFixed(1) + ' ' + q[1].toFixed(1); }).join(' L'), fill: 'none', stroke: col, 'stroke-width': 4, 'stroke-linecap': 'round', pathLength: 1, 'stroke-dasharray': 1, 'stroke-dashoffset': 1 });
    var hd = S(c, 'path', { d: 'M-11 -8 L4 0 L-11 8 Z', fill: col }); op(c, 0);
    return { g: c, set: function (a, fd) {
      if (a <= 0) { op(c, 0); return; } op(c, fd == null ? 1 : fd); var e = eio(a); pa.setAttribute('stroke-dashoffset', (1 - e).toFixed(3));
      var k = Math.max(1, Math.round(N * e)), q = pts[k], q0 = pts[k - 1]; at(hd, q[0], q[1], 1, Math.atan2(q[1] - q0[1], q[0] - q0[0]) * 180 / Math.PI); op(hd, e > .08 ? 1 : 0);
    } };
  }
  /* شمردن خانه‌ها: n پرش کوچک از (x1،y1) تا (x2،y2) با شمارهٔ هر پرش و یک انگشت زرد */
  function hops(sv, p, col, sm) {
    var c = g(p), arcs = [], nums = [], R = sm ? 8 : 10.5, i;
    for (i = 0; i < 12; i++) {
      arcs.push(S(c, 'path', { fill: 'none', stroke: col || C.orange, 'stroke-width': sm ? 2.5 : 3.2, 'stroke-linecap': 'round' }));
      var b = g(c); S(b, 'circle', { r: R, fill: col || C.orange, stroke: '#fff', 'stroke-width': 1.5 }); b.t = T(b, 0, 1, '', { size: sm ? 11 : 14, fill: '#fff', w: 900, ltr: true }); nums.push(b);
    }
    var fing = S(c, 'circle', { r: sm ? 5 : 7, fill: GOLD, stroke: '#f08c00', 'stroke-width': 2 });
    return { g: c, set: function (a, x1, y1, x2, y2, n, side, fd) {
      if (a <= 0 || !n) { op(c, 0); return; } op(c, fd == null ? 1 : fd);
      var u = a * n, dx = (x2 - x1) / n, dy = (y2 - y1) / n, L = Math.hypot(dx, dy) || 1, nx = -dy / L * (side || -1), ny = dx / L * (side || -1), fx = x1, fy = y1;
      for (var k = 0; k < 12; k++) {
        var q = k < n ? cl(u - k) : 0, Ar = arcs[k], B = nums[k];
        if (q <= 0) { op(Ar, 0); op(B, 0); continue; }
        var ax = x1 + dx * k, ay = y1 + dy * k, bx = ax + dx, by = ay + dy, hx = ax + dx / 2 + nx * L * .6, hy = ay + dy / 2 + ny * L * .6;
        var q1x = lerp(ax, hx, q), q1y = lerp(ay, hy, q), ex = lerp(q1x, lerp(hx, bx, q), q), ey = lerp(q1y, lerp(hy, by, q), q);
        Ar.setAttribute('d', 'M' + ax.toFixed(1) + ' ' + ay.toFixed(1) + ' Q' + q1x.toFixed(1) + ' ' + q1y.toFixed(1) + ' ' + ex.toFixed(1) + ' ' + ey.toFixed(1)); op(Ar, 1);
        setT(B.t, String(k + 1)); pop(B, ax + dx / 2 + nx * L * .3 + nx * (R + 4), ay + dy / 2 + ny * L * .3 + ny * (R + 4), cl((q - .45) * 2.2), 1);
        if (q < 1 || k === Math.min(n, Math.ceil(u)) - 1) { fx = ex; fy = ey; }
      }
      at(fing, fx, fy); op(fing, a < 1 ? 1 : 0);
    } };
  }
  /* خط از روی مرکز: از a تا مرکز m (u1)، همان اندازه آن طرف تا b (u2)؛ دو خط کوچکِ هم‌اندازه و نقطهٔ آخر */
  function thru(p, col, w) {
    var c = g(p), l1 = ln(c, col, w || 3, '8 5'), l2 = ln(c, col, w || 3, '8 5');
    var k1 = S(c, 'line', { stroke: col, 'stroke-width': 3.5, 'stroke-linecap': 'round' }), k2 = S(c, 'line', { stroke: col, 'stroke-width': 3.5, 'stroke-linecap': 'round' });
    var d0 = S(c, 'circle', { r: 6, fill: col, stroke: '#fff', 'stroke-width': 2 }), d1 = S(c, 'circle', { r: 6, fill: col, stroke: '#fff', 'stroke-width': 2 }); op(c, 0);
    function tk(e, x1, y1, x2, y2, a) { var mx = (x1 + x2) / 2, my = (y1 + y2) / 2, L = Math.hypot(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1) / L * 7, ny = (x2 - x1) / L * 7; e.setAttribute('x1', mx - nx); e.setAttribute('y1', my - ny); e.setAttribute('x2', mx + nx); e.setAttribute('y2', my + ny); op(e, a); }
    return { g: c, set: function (u1, u2, a, m, b, fd) {
      if (u1 <= 0) { op(c, 0); return; } op(c, fd == null ? 1 : fd);
      lnSet(l1, u1, a[0], a[1], m[0], m[1]); lnSet(l2, u2, m[0], m[1], b[0], b[1]);
      at(d0, a[0], a[1], 1); op(d0, cl(u1 * 4)); at(d1, b[0], b[1], 1); op(d1, cl((u2 - .85) * 7));
      tk(k1, a[0], a[1], m[0], m[1], cl((u1 - .8) * 5)); tk(k2, m[0], m[1], b[0], b[1], cl((u2 - .8) * 5));
    } };
  }
  /* پیکان دوسر برای اندازه‌ها */
  function dbl(sv, p, col, txt, sz) {
    var c = g(p), l = S(c, 'line', { stroke: col, 'stroke-width': 3, 'stroke-linecap': 'round' }), h1 = S(c, 'path', { d: 'M-8 -5 L1 0 L-8 5 Z', fill: col }), h2 = S(c, 'path', { d: 'M-8 -5 L1 0 L-8 5 Z', fill: col });
    var lb = txt ? lab(sv, c, txt, { size: sz || 15, bg: '#fff', fill: col, stroke: col }) : null; op(c, 0);
    return { g: c, set: function (a, x1, y1, x2, y2, lx, ly, o) {
      if (a <= 0 || o === 0) { op(c, 0); return; } op(c, o == null ? 1 : o); var e = eio(a), mx = (x1 + x2) / 2, my = (y1 + y2) / 2, ax = lerp(mx, x1, e), ay = lerp(my, y1, e), bx = lerp(mx, x2, e), by = lerp(my, y2, e);
      l.setAttribute('x1', ax); l.setAttribute('y1', ay); l.setAttribute('x2', bx); l.setAttribute('y2', by);
      var ang = Math.atan2(by - ay, bx - ax) * 180 / Math.PI; at(h2, bx, by, 1, ang); at(h1, ax, ay, 1, ang + 180);
      if (lb) pop(lb, lx == null ? mx : lx, ly == null ? my - 20 : ly, cl((a - .5) * 2), 1);
    } };
  }
  /* خط‌کش با عدد (cm پیکسل برای هر واحد، n واحد)؛ صفر در (۰،۰)، درجه‌ها رو به پایین */
  function ruler(p, cm, n) {
    var c = g(p); K.rr(c, -16, 0, cm * n + 32, 40, 5, 'rgba(255,224,150,.95)', '#e0b04a', 2);
    for (var i = 0; i <= n * 2; i++) { var X = i * cm / 2; S(c, 'line', { x1: X, x2: X, y1: 0, y2: i % 2 ? 8 : 14, stroke: '#7a4b00', 'stroke-width': i % 2 ? 1.2 : 1.8 }); }
    for (i = 0; i <= n; i++) T(c, i * cm, 27, String(i), { size: 13, w: 800, fill: '#7a4b00', ltr: true });
    op(c, 0); return c;
  }
  /* نوک مداد روی مرکز چرخش */
  function pin(p) {
    var c = g(p), b = g(c, { transform: 'rotate(28)' });
    S(b, 'path', { d: 'M0 0 L-7 -18 L7 -18 Z', fill: '#f4d19b', stroke: '#c0873f', 'stroke-width': 1.5, 'stroke-linejoin': 'round' });
    S(b, 'path', { d: 'M0 0 L-2.6 -6.5 L2.6 -6.5 Z', fill: '#343a40' });
    K.rr(b, -7, -70, 14, 52, 2, '#fcc419', '#e67700', 1.5); K.rr(b, -7.5, -79, 15, 10, 2, '#adb5bd', '#868e96', 1.5); K.rr(b, -7, -90, 14, 12, 4, '#f783ac', '#d6336c', 1.5);
    op(c, 0); return c;
  }
  /* کاغذ شفاف: مستطیل آبی کم‌رنگ + رد مداد روی آن (پیش‌کشیده‌شدن با trace) + فلش کوچک */
  function tpaper(p, G, o) {
    var c = g(p), a = G.P(o.r[0], o.r[1]), b = G.P(o.r[2], o.r[3]);
    var rect = K.rr(c, a[0], a[1], b[0] - a[0], b[1] - a[1], 6, 'rgba(165,216,255,.42)', '#4dabf7', 2.5);
    var tr = poly(c, G.PP(o.pts), '#1864ab', 'none', 2.6);
    var ar = g(c); S(ar, 'path', { d: 'M0 -13 L10 0 L4 0 L4 11 L-4 11 L-4 0 L-10 0 Z', fill: '#1971c2' }); var ap = G.P(o.ar[0], o.ar[1]); at(ar, ap[0], ap[1], 1, o.dir || 0);
    op(c, 0);
    return { g: c, set: function (show, trace, arrow, ang, px, py, slide) {
      if (show <= 0) { op(c, 0); return; } op(c, show); tr.set(trace, 0); op(ar, arrow);
      rot(c, ang || 0, px, py, (1 - eo(cl(slide == null ? 1 : slide))) * 260, 0);
    } };
  }
  /* خانهٔ رنگی شطرنجی */
  function cellR(p, G, q, r, col) { var a = G.P(q, r); var e = K.rr(p, a[0] + 1.5, a[1] + 1.5, G.cs - 3, G.cs - 3, 3, col, 'none', 0); op(e, 0); return e; }
  function cellC(G, q, r) { return G.P(q + .5, r + .5); }
  function fillA(e, a) { op(e, cl(a)); if (a > 0 && a < 1) e.setAttribute('transform', ''); }
  function glow(u) { return u > 0 && u < 1 ? Math.sin(u * Math.PI) : 0; }
  function tick(p, s) { return K.check(p, s || .8); }
  function cross(p, s) {
    var c = g(p); S(c, 'circle', { r: 20 * (s || 1), fill: C.red });
    S(c, 'path', { d: 'M-8 -8 L8 8 M8 -8 L-8 8', stroke: '#fff', 'stroke-width': 5, 'stroke-linecap': 'round', transform: s ? 'scale(' + s + ')' : null });
    return c;
  }
  /* «؟» لحظهٔ فکر کردن */
  function think(sv, L) { var q = K.qmark(sv, L); return function (x, sh, k0, X, Y) { pop(q, X || 380, Y || 300, (x.wait && x.k <= (k0 || 0) ? 1 : 0) * sh); }; }
  /* بازتاب گروه el روی خطی که از (cx،cy) با زاویهٔ ang (درجهٔ SVG) می‌گذرد؛ u=۱ یعنی کامل آن طرف */
  function flipL(el, cx0, cy0, ang, u) {
    var k = Math.cos(Math.PI * cl(u)); if (Math.abs(k) < .01) k = .01;
    el.setAttribute('transform', 'translate(' + cx0 + ' ' + cy0 + ') rotate(' + ang + ') scale(1 ' + k.toFixed(3) + ') rotate(' + (-ang) + ') translate(' + (-cx0) + ' ' + (-cy0) + ')');
    op(el, u > 0 ? 1 : 0);
  }
  /* بخش دایره (چرخنده): زاویه‌ها به درجهٔ ریاضی (پادساعتگرد، بالا مثبت) */
  function sectorD(cx0, cy0, r, a0, a1) {
    var p0 = [cx0 + r * Math.cos(a0 * Math.PI / 180), cy0 - r * Math.sin(a0 * Math.PI / 180)], p1 = [cx0 + r * Math.cos(a1 * Math.PI / 180), cy0 - r * Math.sin(a1 * Math.PI / 180)];
    return 'M' + cx0 + ' ' + cy0 + ' L' + p0[0].toFixed(1) + ' ' + p0[1].toFixed(1) + ' A' + r + ' ' + r + ' 0 0 0 ' + p1[0].toFixed(1) + ' ' + p1[1].toFixed(1) + ' Z';
  }
  function polar(cx0, cy0, r, a) { return [cx0 + r * Math.cos(a * Math.PI / 180), cy0 - r * Math.sin(a * Math.PI / 180)]; }
  /* ستون برچسب‌ها: برچسب i در y[i] ظاهر و در خروج محو می‌شود */
  function chipAt(el, x, y, a, out) { pop(el, x, y, cl(a) * (out == null ? 1 : 1 - cl(out))); }

  /* ───────── شروع فیلم: کارت درس ───────── */
  A.intro = function (sv, cx) {
    var W = Wf(cx), bd = K.board(sv), art = K.art(sv, cx.art);
    var rib = g(sv); K.rr(rib, -200, -40, 400, 80, 40, C.teal); T(rib, 0, 2, 'تقارن مرکزی', { size: 44, fill: '#fff', w: 900 });
    var chp = g(sv); K.rr(chp, -255, -22, 510, 44, 22, '#ffd43b'); T(chp, 0, 1, 'ریاضی پنجم · فصل ۴ · صفحه‌های ۱۱۰ تا ۱۱۲', { size: 20, fill: '#5c3d00', w: 900 });
    /* کارت ۱: تا کردن روی خط (درس قبل) */
    var c1 = K.card(sv, sv, 250, 210, { fill: '#e7f5ff', stroke: '#74c0fc' }); T(c1, 0, -80, 'درس قبل: تا کردن', { size: 22, w: 900, fill: C.blue });
    S(c1, 'line', { x1: 0, x2: 0, y1: -58, y2: 78, stroke: C.red, 'stroke-width': 3, 'stroke-dasharray': '7 5' });
    var HP = 'M0 -30 L52 -30 L52 -6 L22 -6 L22 50 L0 50 Z';
    S(c1, 'path', { d: HP, fill: '#74c0fc', stroke: '#1c7ed6', 'stroke-width': 2.5 });
    var flap = g(c1); S(flap, 'path', { d: HP, fill: 'rgba(116,192,252,.75)', stroke: '#1c7ed6', 'stroke-width': 2.5 });
    /* کارت ۲: نیم دور دور نقطه (امروز) */
    var c2 = K.card(sv, sv, 250, 210, { fill: '#fff0f6', stroke: '#f783ac' }); T(c2, 0, -80, 'امروز: نیم دور دور نقطه', { size: 21, w: 900, fill: C.pink });
    var ZP = 'M-50 -40 L10 -40 L10 -12 L-22 -12 L-22 0 L0 0 Z', ZQ = 'M50 40 L-10 40 L-10 12 L22 12 L22 0 L0 0 Z';
    S(c2, 'path', { d: ZP, fill: '#ffc9c9', stroke: '#e03131', 'stroke-width': 2.5 }); S(c2, 'path', { d: ZQ, fill: 'rgba(255,201,201,.45)', stroke: '#e03131', 'stroke-width': 2, 'stroke-dasharray': '6 4' });
    var ghost = g(c2); S(ghost, 'path', { d: ZP, fill: 'rgba(165,216,255,.55)', stroke: '#1c7ed6', 'stroke-width': 2.5 });
    var cdot = S(c2, 'circle', { r: 7, fill: C.pink, stroke: '#fff', 'stroke-width': 2.5 });
    var sp2 = arcA(c2, 0, 0, 34, -150, 180, C.pink);
    /* ابزارها */
    var tools = [['کاغذ شفاف', '#d0ebff', '#1c7ed6'], ['مداد', '#fff3bf', '#f08c00'], ['خط‌کش', '#fff4e6', '#e8590c']].map(function (q, i) {
      var c = K.card(sv, sv, 180, 150, { fill: q[1], stroke: q[2] }); T(c, 0, 50, q[0], { size: 22, w: 900, fill: q[2] });
      if (i === 0) { K.rr(c, -50, -50, 100, 72, 6, 'rgba(165,216,255,.6)', '#4dabf7', 2.5); S(c, 'path', { d: 'M30 -40 L38 -30 L33 -30 L33 -20 L27 -20 L27 -30 L22 -30 Z', fill: '#1971c2' }); }
      else if (i === 1) { var pc = pin(c); at(pc, 10, 20, 1.05); op(pc, 1); }
      else { var ru = ruler(c, 26, 4); at(ru, -52, -36); op(ru, 1); }
      return c;
    });
    var boy = K.kid(sv, sv, 150, 300, { s: .85, shirt: '#2f9e44' }), girl = K.kid(sv, sv, 610, 300, { s: .85, girl: true, shirt: '#1c7ed6', ph: 1.3 });
    var note = K.card(sv, sv, 330, 120, { fill: '#fff9db', stroke: '#fab005' });
    T(note, 0, -22, 'اول خودت فکر کن', { size: 26, w: 900, raw: true }); T(note, 0, 26, 'جوابت را بنویس، بعد «ادامه»', { size: 24, fill: C.green, w: 900, raw: true });
    var bs = K.burst(sv, 18);
    var fF = W(1, 'روی یک خط تا'), fT = W(1, 'یک کار تازه'), fR = W(1, 'نیم دور دور'), fP = W(2, 'کاغذ شفاف'), fM = W(2, 'یک مداد'), fK = W(2, 'یک خط‌کش');
    return function (t, P, x) {
      bd.set(x.clk);
      var sh = P(1, 0, 1.1); art.set(1 - sh, t);
      pop(rib, 380, 372, P(0, .1, .8) * (1 - sh)); pop(chp, 380, 436, P(0, .3, .7) * (1 - sh));
      var out = 1 - P(2, 0, .8);
      pop(c1, 230, 270, P(1, fF - .04, .7) * out); pop(c2, 530, 270, P(1, fT, .7) * out);
      var fo = P(1, fF, 1.3), un = P(1, fF + .12, 1.3); flipL(flap, 0, 0, 90, fo * (1 - un) > 0 ? fo * (1 - un) : 0.0001); op(flap, fo > 0 && un < 1 ? 1 : 0);
      var r = P(1, fR, 2.2); rot(ghost, 180 * eio(r), 0, 0); op(ghost, r > 0 ? 1 : 0); sp2.set(P(1, fR, 2.2)); op(cdot, 1);
      var k2 = P(2, 0, .8), k3 = 1 - P(3, 0, .6);
      pop(tools[0], 590, 270, P(2, fP, .6) * k3); pop(tools[1], 380, 270, P(2, fM, .6) * k3); pop(tools[2], 170, 270, P(2, fK, .6) * k3);
      var kd = P(3, 0, .8); op(boy.g, kd); op(girl.g, kd); boy.set(x.clk, { arm: 140 + Math.sin(x.clk * 5) * 18 }); girl.set(x.clk, { arm2: -140 + Math.sin(x.clk * 5 + 1) * 18 });
      pop(note, 380, 300, P(3, .15, .7));
      bAt(bs, 530, 270, t, x, 1, fR + .15);
      void k2;
    };
  };

  /* ───────── ص۱۱۰ فعالیت ۱: چرخ‌فلک و مثال‌های چرخش ───────── */
  A.wheel = function (sv, cx) {
    var W = Wf(cx), Q = qs(sv, cx, { chips: [['حول مرکز', 0, W(0, 'حول مرکز')], ['مثال برای چرخش', 0, W(0, 'چند مثال')]], gap: 230 }), L = Q.layer;
    var WX = 232, WY = 300, R = 130;
    var stand = g(L); S(stand, 'path', { d: 'M' + (WX - 70) + ' 490 L' + WX + ' ' + WY + ' L' + (WX + 70) + ' 490', fill: 'none', stroke: '#868e96', 'stroke-width': 9, 'stroke-linecap': 'round' }); K.rr(stand, WX - 110, 486, 220, 12, 6, '#adb5bd');
    var wh = g(L); S(wh, 'circle', { cx: WX, cy: WY, r: R, fill: 'none', stroke: '#f08c00', 'stroke-width': 7 }); S(wh, 'circle', { cx: WX, cy: WY, r: R - 18, fill: 'none', stroke: '#ffd43b', 'stroke-width': 3 });
    var i, cabs = [], CC = ['#ff6b6b', '#4dabf7', '#51cf66', '#cc5de8', '#ffa94d', '#20c997', '#f06595', '#5c7cfa'];
    for (i = 0; i < 8; i++) { var a0 = i * 45 * Math.PI / 180; S(wh, 'line', { x1: WX, y1: WY, x2: WX + R * Math.cos(a0), y2: WY + R * Math.sin(a0), stroke: '#f59f00', 'stroke-width': 3.5 }); }
    for (i = 0; i < 8; i++) { var cb = g(L); S(cb, 'line', { x1: 0, y1: 0, x2: 0, y2: 12, stroke: '#495057', 'stroke-width': 2.5 }); K.rr(cb, -16, 12, 32, 24, 7, CC[i], '#343a40', 2); K.rr(cb, -11, 16, 22, 9, 3, '#e7f5ff'); cabs.push(cb); }
    var hub = S(L, 'circle', { cx: WX, cy: WY, r: 11, fill: C.pink, stroke: '#fff', 'stroke-width': 3 });
    var hubL = lab(sv, L, 'مرکز ثابت', { size: 17, bg: '#fff0f6', fill: C.pink, stroke: C.pink });
    var rad = ln(L, C.violet, 3.5, '7 5'), radL = lab(sv, L, 'فاصلهٔ ثابت', { size: 15, bg: '#f3f0ff', fill: C.violet, stroke: C.violet });
    /* سه کارت مثال */
    function mcard(title, col, bg) { var c = K.card(sv, L, 300, 112, { fill: bg, stroke: col }); T(c, 50, -36, title, { size: 19, w: 900, fill: col }); return c; }
    var cF = mcard('پره‌های پنکه', '#1c7ed6', '#e7f5ff'), fan = g(cF); at(fan, -90, 4);
    for (i = 0; i < 3; i++) S(fan, 'ellipse', { cx: 0, cy: -24, rx: 12, ry: 24, fill: '#74c0fc', stroke: '#1c7ed6', 'stroke-width': 2, transform: 'rotate(' + i * 120 + ')' });
    S(fan, 'circle', { r: 7, fill: C.pink, stroke: '#fff', 'stroke-width': 2 });
    var cK = mcard('عقربه‌های ساعت', '#e8590c', '#fff4e6'), clk = g(cK); at(clk, -90, 4); S(clk, 'circle', { r: 40, fill: '#fff', stroke: '#e8590c', 'stroke-width': 3 });
    for (i = 0; i < 12; i++) { var aa = i * 30 * Math.PI / 180; S(clk, 'line', { x1: 33 * Math.cos(aa), y1: 33 * Math.sin(aa), x2: 38 * Math.cos(aa), y2: 38 * Math.sin(aa), stroke: '#495057', 'stroke-width': 2 }); }
    var hm = S(clk, 'line', { x1: 0, y1: 0, x2: 0, y2: -30, stroke: '#343a40', 'stroke-width': 3.5, 'stroke-linecap': 'round' }), hh = S(clk, 'line', { x1: 0, y1: 0, x2: 0, y2: -20, stroke: '#343a40', 'stroke-width': 5, 'stroke-linecap': 'round' });
    var trail = S(clk, 'circle', { r: 30, fill: 'none', stroke: GOLD, 'stroke-width': 3, pathLength: 1, 'stroke-dasharray': 1, 'stroke-dashoffset': 1, transform: 'rotate(-90)' });
    S(clk, 'circle', { r: 5, fill: C.pink, stroke: '#fff', 'stroke-width': 2 });
    var cB = mcard('چرخ دوچرخه و فرفره', '#2b8a3e', '#ebfbee'), bike = g(cB); at(bike, -100, 4); S(bike, 'circle', { r: 38, fill: 'none', stroke: '#343a40', 'stroke-width': 5 });
    for (i = 0; i < 6; i++) S(bike, 'line', { x1: 0, y1: 0, x2: 36 * Math.cos(i * Math.PI / 3), y2: 36 * Math.sin(i * Math.PI / 3), stroke: '#868e96', 'stroke-width': 1.8 });
    S(bike, 'circle', { r: 5, fill: C.pink, stroke: '#fff', 'stroke-width': 2 });
    /* فرفره: بدنهٔ گرد، دستهٔ بالا، نوک روی نقطهٔ صورتی؛ نوارها دور بدنه می‌لغزند تا چرخش دیده شود */
    var top = g(cB), TOPD = 'M-26 -4 Q-26 -16 0 -16 Q26 -16 26 -4 Q22 10 0 28 Q-22 10 -26 -4 Z'; at(top, -10, 6);
    var clp = S(top, 'clipPath', { id: 'mzTopClip' }); S(clp, 'path', { d: TOPD });
    S(top, 'rect', { x: -3.5, y: -30, width: 7, height: 16, rx: 3, fill: '#8d5524', stroke: '#5c3310', 'stroke-width': 1.5 });
    S(top, 'path', { d: TOPD, fill: '#ffa94d', stroke: 'none' });
    var stripes = g(top); stripes.setAttribute('clip-path', 'url(#mzTopClip)'); var stR = [];
    for (i = 0; i < 4; i++) stR.push(S(stripes, 'rect', { x: 0, y: -18, width: 6, height: 48, fill: i % 2 ? '#fff' : '#d9480f', opacity: .85 }));
    S(top, 'path', { d: TOPD, fill: 'none', stroke: '#d9480f', 'stroke-width': 2 });
    S(top, 'path', { d: 'M-34 -2 A34 9 0 0 0 30 4', fill: 'none', stroke: '#2b8a3e', 'stroke-width': 2.2, 'stroke-dasharray': '5 4' });
    S(top, 'path', { d: 'M30 4 l-8 -1 l4 6 z', fill: '#2b8a3e' });
    S(top, 'circle', { cx: 0, cy: 29, r: 4.5, fill: C.pink, stroke: '#fff', 'stroke-width': 1.5 });
    var cen = ch(sv, L, 'نقطهٔ ثابت = مرکز چرخش', { size: 21, ltr: false, bg: C.pink, fill: '#fff' });
    var half = ch(sv, L, 'نیم دور = 180 درجه', { size: 21, ltr: false, bg: '#fff', fill: C.violet, stroke: C.violet });
    var thk = think(sv, L), bs = K.burst(L, 16);
    var f = { ax: W(1, 'یک محور'), cab: W(1, 'همهٔ اتاقک‌ها'), dist: W(1, 'به یک فاصله'), clT: W(3, 'نوک عقربه'), top: W(4, 'فرفره'), cen: W(5, 'مرکز چرخش'), half: W(5, 'نیم دور') };
    return function (t, P, x) {
      var sh = Q.draw(t, P, x), ang = (x.clk * 22) % 360;
      op(stand, sh); op(wh, sh); rot(wh, ang, WX, WY);
      cabs.forEach(function (cb, k) { var a = (k * 45 + ang) * Math.PI / 180; at(cb, WX + R * Math.cos(a), WY + R * Math.sin(a)); op(cb, sh); });
      op(hub, sh); var hg = P(1, f.ax, .6); hub.setAttribute('r', (11 + 5 * glow(P(1, f.ax, 1.4))).toFixed(1));
      pop(hubL, WX, WY + 34, hg * (1 - P(5, 0, .5)));
      var a2 = ang * Math.PI / 180, rd = P(1, f.dist, .8) * (1 - P(2, 0, .5)); lnSet(rad, rd, WX, WY, WX + R * Math.cos(a2), WY + R * Math.sin(a2)); pop(radL, WX + R * .5 * Math.cos(a2), WY + R * .5 * Math.sin(a2) - 18, rd);
      pop(cF, 590, 152, P(2, 0, .6)); rot(fan, x.clk * 220, 0, 0, -90, 4);
      pop(cK, 590, 272, P(3, 0, .6)); var mm = x.clk * 40; hm.setAttribute('transform', 'rotate(' + mm.toFixed(1) + ')'); hh.setAttribute('transform', 'rotate(' + (mm / 12).toFixed(1) + ')');
      trail.setAttribute('stroke-dashoffset', (1 - P(3, f.clT, 3)).toFixed(3));
      pop(cB, 590, 392, P(4, 0, .6)); rot(bike, x.clk * 90, 0, 0, -100, 4); stR.forEach(function (r, k) { var u = ((x.clk * 0.9 + k / 4) % 1), xx = -26 + 52 * (0.5 - 0.5 * Math.cos(u * Math.PI)); r.setAttribute('x', (xx - 3).toFixed(1)); r.setAttribute('width', (2 + 6 * Math.sin(u * Math.PI)).toFixed(1)); }); op(top, P(4, f.top, .5));
      pop(cen, 590, 478, P(5, f.cen, .6)); wb(half, 240, 136, P(5, f.half, 1.2));
      thk(x, sh, 0, 590, 270);
      bAt(bs, WX, WY, t, x, 5, f.cen);
    };
  };

  /* ───────── ص۱۱۰ فعالیت ۲ (ردیف بالا): تاج و کاغذ شفاف ───────── */
  A.crown = function (sv, cx) {
    var W = Wf(cx), Q = qs(sv, cx, { chips: [['کاغذ شفاف', 0, W(0, 'یک کاغذ شفاف')], ['نوک مداد روی آ', 0, W(0, 'نوک مداد')], ['نیم دور', 0, W(0, 'نیم دور چرخاندیم')]], gap: 200 }), L = Q.layer;
    var G = GR(sv, L, { x0: 56, y0: 120, cs: 36, nc: 10, nr: 10 }), CR = [[1, 5], [1, 2], [2, 3], [3, 2], [4, 4], [5, 2], [5, 5]], AX = 5, AY = 5;
    var IM = CR.map(function (q) { return [2 * AX - q[0], 2 * AY - q[1]]; }), Ap = G.P(AX, AY);
    var crown = poly(L, G.PP(CR), '#2b8a3e', '#b2d8a0', 3.5), img = poly(L, G.PP(IM), '#1c7ed6', 'rgba(116,192,252,.35)', 3.5);
    var tp = tpaper(L, G, { r: [.4, .6, 5.6, 6.3], ar: [5.05, 1.15], dir: 0, pts: CR });
    var pn = pin(L), dA = dot(L, 'آ', C.pink, 16, 24);
    var sp = arcA(L, Ap[0], Ap[1], 46, -150, 180, C.pink);
    var q1 = ch(sv, L, 'ربع دور', { size: 19, ltr: false, bg: '#fff', fill: C.blue, stroke: '#a5d8ff' }), q2 = ch(sv, L, 'ربع دور دیگر = نیم دور', { size: 19, ltr: false, bg: '#fff', fill: C.blue, stroke: '#a5d8ff' });
    var c180 = ch(sv, L, 'نیم دور = 180 درجه', { size: 21, ltr: false, bg: C.pink, fill: '#fff' });
    var mB1 = dbl(sv, L, '#2b8a3e', '4 خانه'), mB2 = dbl(sv, L, '#1c7ed6', '4 خانه'), mH1 = dbl(sv, L, '#2b8a3e', '3'), mH2 = dbl(sv, L, '#1c7ed6', '3');
    var sim = [['هم‌شکل', '#2b8a3e', '#ebfbee'], ['هم‌اندازه', '#2b8a3e', '#ebfbee'], ['فقط سر و ته شده', C.pink, '#fff0f6']].map(function (q) { var c = lab(sv, L, q[0], { size: 20, bg: q[2], fill: q[1], stroke: q[1] }); return c; });
    var ticks = [tick(L, .6), tick(L, .6)];
    var tip = G.P(1, 2), tipM = G.P(9, 8), h1 = hops(sv, L, C.orange, true), h2 = hops(sv, L, C.orange, true), h3 = hops(sv, L, '#1c7ed6', true), h4 = hops(sv, L, '#1c7ed6', true);
    var tD = dot(L, 'نوک', C.orange, -6, -20, 7), tM = dot(L, 'تصویر نوک', '#1c7ed6', -4, 28, 7);
    var cTip = lab(sv, L, 'نوک: 4 خانه چپ، 3 خانه بالا', { size: 16, bg: '#fff4e6', fill: '#d9480f', stroke: ORA }), cIm = lab(sv, L, 'تصویر: 4 خانه راست، 3 خانه پایین', { size: 16, bg: '#e7f5ff', fill: '#1864ab', stroke: BLUE });
    var ANG = Math.atan2(tipM[1] - tip[1], tipM[0] - tip[0]) * 180 / Math.PI, ru = ruler(L, G.cs, 10), seg = thru(L, C.violet, 3);
    var g5 = S(L, 'circle', { r: 11, fill: 'rgba(255,212,59,.6)', stroke: '#f08c00', 'stroke-width': 2 }), g10 = S(L, 'circle', { r: 11, fill: 'rgba(255,212,59,.6)', stroke: '#f08c00', 'stroke-width': 2 }); op(g5, 0); op(g10, 0);
    var d5a = dbl(sv, L, C.violet, '5 خانه'), d5b = dbl(sv, L, C.violet, '5 خانه');
    var fin = ch(sv, L, 'نقطه و تصویرش: دو طرف آ، به یک فاصله', { size: 16, ltr: false, bg: C.teal, fill: '#fff' });
    var thk = think(sv, L), bs = K.burst(L, 16);
    var f = { put: W(1, 'کاغذ شفاف را روی'), tr: W(1, 'دور تاج را'), ar: W(1, 'فلش آبی'), pin: W(2, 'نوک مداد را روی'), r1: W(2, 'یک ربع دور'), r2: W(2, 'یک ربع دیگر'), d180: W(2, 'صد و هشتاد'),
      base: W(3, 'قاعدهٔ تاج'), baseI: W(3, 'قاعدهٔ تصویر'), hgt: W(3, 'بلندی تاج'), hgtI: W(3, 'بلندی تصویر'), s1: W(4, 'هم‌شکل'), s2: W(4, 'هم‌اندازهٔ'), s3: W(4, 'سر و ته'),
      tip: W(5, 'نوک چپ تاج'), l4: W(5, 'چهار خانه چپ'), u3: W(5, 'سه خانه بالاست'), im: W(5, 'چهار خانه راست'), d3: W(5, 'سه خانه پایین'),
      ru: W(6, 'با خط‌کش'), thr: W(6, 'از نقطهٔ آ می‌گذرد'), r5: W(6, 'پنج خانه است'), r10: W(6, 'از آ تا تصویر'), fin: W(7, 'دو طرف نقطهٔ آ') };
    return function (t, P, x) {
      var sh = Q.draw(t, P, x);
      crown.set(P(0, 0, 1) * sh, sh); pop(dA, Ap[0], Ap[1], P(1, 0, .5));
      /* کاغذ می‌لغزد، رد تاج کشیده می‌شود، فلش؛ بعد نیم دور در دو ربع */
      var rA = 90 * eio(P(2, f.r1, 1.3)) + 90 * eio(P(2, f.r2, 1.3)), fadeTP = 1 - .55 * P(3, 0, .8) - .45 * P(5, 0, .6);
      tp.set(P(1, f.put, .5) * fadeTP, P(1, f.tr, 2.2), P(1, f.ar, .5), rA, Ap[0], Ap[1], P(1, f.put, 1.1));
      at(pn, Ap[0], Ap[1]); op(pn, P(2, f.pin, .5) * (1 - P(3, .1, .6)));
      sp.set(P(2, f.r1, 3.6), 1 - P(3, 0, .6));
      chipAt(q1, 610, 150, P(2, f.r1, .5), P(3, 0, .5)); chipAt(q2, 610, 192, P(2, f.r2, .5), P(3, 0, .5)); chipAt(c180, 610, 238, P(2, f.d180, .6), P(4, 0, .5));
      img.set(P(3, 0, 1.2), P(3, .05, .8));
      /* اندازه‌ها: قاعده ۴، بلندی ۳ */
      var mo = 1 - P(5, 0, .5), b1 = G.P(1, 5), b2 = G.P(5, 5), i1 = G.P(5, 5), i2 = G.P(9, 5);
      mB1.set(P(3, f.base, .9), b1[0], b1[1] + 22, b2[0], b2[1] + 22, (b1[0] + b2[0]) / 2, b1[1] + 44, mo);
      mB2.set(P(3, f.baseI, .9), i1[0], i1[1] - 22, i2[0], i2[1] - 22, (i1[0] + i2[0]) / 2, i1[1] - 44, mo);
      var e1 = G.P(1, 2), e2 = G.P(1, 5), e3 = G.P(9, 5), e4 = G.P(9, 8);
      mH1.set(P(3, f.hgt, .9), e1[0] - 22, e1[1], e2[0] - 22, e2[1], e1[0] - 38, (e1[1] + e2[1]) / 2, mo); mH2.set(P(3, f.hgtI, .9), e3[0] + 22, e3[1], e4[0] + 22, e4[1], e3[0] + 38, (e3[1] + e4[1]) / 2, mo);
      chipAt(sim[0], 610, 290, P(4, f.s1, .5)); chipAt(sim[1], 610, 334, P(4, f.s2, .5)); chipAt(sim[2], 610, 378, P(4, f.s3, .5));
      pop(ticks[0], 690, 290, P(4, f.s1 + .03, .4), .6); pop(ticks[1], 700, 334, P(4, f.s2 + .03, .4), .6);
      /* شمردن خانه‌ها از آ: ۴ چپ ۳ بالا ← ۴ راست ۳ پایین */
      var ho = 1 - P(6, f.ru, .6), L4 = G.P(1, 5), R4 = G.P(9, 5);
      h1.set(P(5, f.l4, 1.6), Ap[0], Ap[1], L4[0], L4[1], 4, 1, ho); h2.set(P(5, f.u3, 1.3), L4[0], L4[1], tip[0], tip[1], 3, 1, ho);
      h3.set(P(5, f.im, 1.6), Ap[0], Ap[1], R4[0], R4[1], 4, -1, ho); h4.set(P(5, f.d3, 1.3), R4[0], R4[1], tipM[0], tipM[1], 3, -1, ho);
      pop(tD, tip[0], tip[1], P(5, f.tip, .5)); pop(tM, tipM[0], tipM[1], P(5, f.d3 + .06, .5));
      chipAt(cTip, 592, 430, P(5, f.u3, .6)); chipAt(cIm, 592, 470, P(5, f.d3, .6));
      /* خط‌کش: صفر روی نوک، آ روی ۵، تصویر روی ۱۰ */
      var ra = P(6, f.ru, 1), rOut = P(7, .5, .8);
      at(ru, tip[0] + 60 * (1 - eo(ra)) * Math.sin(ANG * Math.PI / 180), tip[1] - 60 * (1 - eo(ra)) * Math.cos(ANG * Math.PI / 180), 1, ANG); op(ru, cl(ra * 3) * (1 - rOut));
      seg.set(P(6, f.thr - .08, 1.2), P(6, f.thr + .02, 1.2), tip, Ap, tipM);
      at(g5, Ap[0], Ap[1]); op(g5, glow(P(6, f.r5, 1.6))); at(g10, tipM[0], tipM[1]); op(g10, glow(P(6, f.r10 + .1, 1.6)));
      var nx = Math.sin(ANG * Math.PI / 180) * 28, ny = -Math.cos(ANG * Math.PI / 180) * 28;
      d5a.set(P(6, f.r5, .9), tip[0] + nx, tip[1] + ny, Ap[0] + nx, Ap[1] + ny, (tip[0] + Ap[0]) / 2 + nx * 1.9, (tip[1] + Ap[1]) / 2 + ny * 1.9);
      d5b.set(P(6, f.r10, .9), Ap[0] + nx, Ap[1] + ny, tipM[0] + nx, tipM[1] + ny, (Ap[0] + tipM[0]) / 2 + nx * 1.9, (Ap[1] + tipM[1]) / 2 + ny * 1.9);
      wb(fin, 590, 160, P(7, f.fin, 1.4));
      thk(x, sh, 2, 610, 300);
      bAt(bs, Ap[0], Ap[1], t, x, 7, f.fin);
    };
  };

  /* ───────── ص۱۱۰ فعالیت ۲ (ردیف پایین): شش‌ضلعی و نتیجه ───────── */
  A.hexa = function (sv, cx) {
    var W = Wf(cx), Q = qs(sv, cx, { chips: [['شش‌ضلعی', 0, W(0, 'یک شش‌ضلعی')], ['آ بیرون شکل', 0, W(0, 'روی شکل نیست')]], gap: 220 }), L = Q.layer;
    var G = GR(sv, L, { x0: 56, y0: 120, cs: 36, nc: 10, nr: 10 }), HX = [[3, 6], [4, 6.6], [4, 8.4], [3, 9], [2, 8.4], [2, 6.6]], AX = 5, AY = 6;
    var IM = HX.map(function (q) { return [2 * AX - q[0], 2 * AY - q[1]]; }), Ap = G.P(AX, AY);
    var hex = poly(L, G.PP(HX), '#a87c2a', '#e8d6a8', 3.5), img = poly(L, G.PP(IM), '#1c7ed6', 'rgba(116,192,252,.35)', 3.5);
    var tp = tpaper(L, G, { r: [.4, 5.2, 6.5, 9.6], ar: [1.0, 9.1], dir: -90, pts: HX });
    var pn = pin(L), dA = dot(L, 'آ', C.pink, 18, -18);
    var sp = arcA(L, Ap[0], Ap[1], 46, 30, 180, C.pink);
    var cL = lab(sv, L, 'فلش: چپ', { size: 18, bg: '#fff', fill: C.blue, stroke: '#a5d8ff' }), cR = lab(sv, L, 'بعد از نیم دور: راست', { size: 18, bg: '#fff', fill: C.blue, stroke: '#a5d8ff' });
    var where1 = lab(sv, L, 'پایین و چپ آ', { size: 17, bg: '#fff8e1', fill: '#a87c2a', stroke: '#e0b04a' }), where2 = lab(sv, L, 'بالا و راست آ', { size: 17, bg: '#e7f5ff', fill: '#1864ab', stroke: BLUE });
    var bot = G.P(3, 9), botM = G.P(7, 3), L2 = G.P(3, 6), R2 = G.P(7, 6);
    var h1 = hops(sv, L, C.orange, true), h2 = hops(sv, L, C.orange, true), h3 = hops(sv, L, '#1c7ed6', true), h4 = hops(sv, L, '#1c7ed6', true), seg = thru(L, C.violet, 3);
    var cV = lab(sv, L, 'رأس: 2 خانه چپ، 3 خانه پایین', { size: 16, bg: '#fff4e6', fill: '#d9480f', stroke: ORA }), cM = lab(sv, L, 'تصویر: 2 خانه راست، 3 خانه بالا', { size: 16, bg: '#e7f5ff', fill: '#1864ab', stroke: BLUE });
    var sim = lab(sv, L, 'هم‌شکل و هم‌اندازه؛ فقط جایش عوض شده', { size: 14, bg: '#ebfbee', fill: '#2b8a3e', stroke: '#69db7c' });
    var book = K.card(sv, L, 300, 118, { fill: '#fff9db', stroke: '#fab005' }); T(book, 0, -32, 'چرخش 180 درجه دور آ', { size: 20, w: 900, fill: '#7a4b00' }); T(book, 0, 4, 'تصویر = قرینهٔ شکل', { size: 22, w: 900, fill: C.pink }); T(book, 0, 38, 'نسبت به نقطهٔ آ', { size: 20, w: 900, fill: C.pink });
    var rule = ch(sv, L, 'هر نقطه: از روی آ، همان اندازه آن طرف', { size: 14, ltr: false, bg: C.teal, fill: '#fff' });
    var thk = think(sv, L), bs = K.burst(L, 16);
    var f = { tr: W(1, 'روی کاغذ شفاف'), ar: W(1, 'رو به چپ'), pin: W(1, 'نوک مداد'), rot: W(1, 'نیم دور می‌چرخانیم'), right: W(1, 'رو به راست'), w1: W(2, 'پایین و چپ'), w2: W(2, 'بالا و راست'),
      bot: W(3, 'پایین‌ترین رأس'), l2: W(3, 'دو خانه چپ'), d3: W(3, 'سه خانه پایین'), r2: W(3, 'دو خانه راست'), u3: W(3, 'سه خانه بالای'), ru: W(3, 'خط‌کش'), s: W(4, 'هم‌شکل'), bk: W(5, 'قرینهٔ شکل'), rule: W(6, 'همان اندازه') };
    return function (t, P, x) {
      var sh = Q.draw(t, P, x);
      hex.set(P(0, 0, 1) * sh, sh); pop(dA, Ap[0], Ap[1], P(0, W(0, 'نقطهٔ آ'), .5) * sh);
      var rA = 180 * eio(P(1, f.rot, 2.4)), fadeTP = 1 - .6 * P(2, .3, .8) - .4 * P(3, 0, .5);
      tp.set(P(1, 0, .5) * fadeTP, P(1, f.tr, 2), P(1, f.ar, .5), rA, Ap[0], Ap[1], P(1, 0, 1.1));
      at(pn, Ap[0], Ap[1]); op(pn, P(1, f.pin, .5) * (1 - P(2, 0, .6))); sp.set(P(1, f.rot, 2.4), 1 - P(2, .4, .6));
      chipAt(cL, 610, 150, P(1, f.ar, .5), P(2, 0, .5)); chipAt(cR, 610, 192, P(1, f.right, .5), P(2, 0, .5));
      img.set(P(2, 0, 1.1), P(2, .05, .8));
      var wo = 1 - P(3, 0, .5); pop(where1, G.P(3, 9.8)[0], G.P(3, 9.8)[1], P(2, f.w1, .5) * wo); pop(where2, G.P(7, 2.2)[0], G.P(7, 2.2)[1], P(2, f.w2, .5) * wo);
      var ho = 1 - P(4, 0, .6);
      h1.set(P(3, f.l2, 1.1), Ap[0], Ap[1], L2[0], L2[1], 2, 1, ho); h2.set(P(3, f.d3, 1.3), L2[0], L2[1], bot[0], bot[1], 3, 1, ho);
      h3.set(P(3, f.r2, 1.1), Ap[0], Ap[1], R2[0], R2[1], 2, -1, ho); h4.set(P(3, f.u3, 1.3), R2[0], R2[1], botM[0], botM[1], 3, -1, ho);
      seg.set(P(3, f.ru, 1), P(3, f.ru + .05, 1), bot, Ap, botM);
      chipAt(cV, 592, 250, P(3, f.d3, .5), P(5, 0, .5)); chipAt(cM, 592, 292, P(3, f.u3, .5), P(5, 0, .5));
      chipAt(sim, 592, 350, P(4, f.s, .6), P(5, f.bk - .2, .4));
      pop(book, 600, lerp(330, 205, eio(P(6, 0, .8))), P(5, f.bk - .15, .7));
      wb(rule, 585, 330, P(6, f.rule - .2, 1.4));
      thk(x, sh, 0, 610, 300);
      bAt(bs, 600, 210, t, x, 5, f.bk);
    };
  };

  /* ───────── ص۱۱۱ کار در کلاس: کدام جفت‌ها قرینهٔ نقطه‌ای‌اند؟ ───────── */
  A.pairs = function (sv, cx) {
    var W = Wf(cx), Q = qs(sv, cx, { chips: [['قرینه نسبت به نقطه؟', 0, W(0, 'کدام تصویرها')], ['کاغذ شفاف', 0, W(0, 'کاغذ شفاف')]], gap: 240 }), L = Q.layer;
    var G = GR(sv, L, { x0: 196, y0: 96, cs: 30, nc: 18, nr: 12, dots: true });
    var PR = [
      { a: [[2, 1], [2, 4], [4, 2]], b: [[6, 0], [6, 3], [4, 2]], c: [4, 2], fill: '#fffbe0', ok: true, i: 2, mk: [5, 4.8] },
      { a: [[10, 0], [10, 4], [12, 4]], b: [[12, 2], [16, 2], [12, 4]], c: [12, 4], fill: '#f8c8dc', ok: false, i: 3, mk: [16.6, 5.2] },
      { a: [[11, 6], [12, 6], [12, 7], [13, 7], [13, 8], [10, 8], [10, 7], [11, 7]], b: [[15, 10], [18, 10], [18, 11], [17, 11], [17, 12], [16, 12], [16, 11], [15, 11]], c: [14, 9], fill: '#ffd43b', ok: true, i: 4, mk: [16.5, 7.5] },
      { a: [[1, 8], [0, 9], [.5, 9], [.5, 10], [1.5, 10], [1.5, 9], [2, 9]], b: [[5, 8], [4, 9], [4.5, 9], [4.5, 10], [5.5, 10], [5.5, 9], [6, 9]], c: [3, 9], fill: '#c0d930', ok: false, i: 5, mk: [3, 6.6] }];
    PR.forEach(function (q) {
      q.pa = poly(L, G.PP(q.a), '#868e96', q.fill, 2.5); q.pb = poly(L, G.PP(q.b), '#868e96', q.fill, 2.5);
      q.cp = G.P(q.c[0], q.c[1]); q.dt = dot(L, null, C.pink, 0, 0, 6.5);
      q.gh = g(L); S(q.gh, 'path', { d: pd(G.PP(q.a)), fill: 'rgba(165,216,255,.55)', stroke: '#1c7ed6', 'stroke-width': 3, 'stroke-dasharray': '7 5' }); op(q.gh, 0);
      q.land = S(L, 'path', { d: pd(G.PP(q.a.map(function (p) { return [2 * q.c[0] - p[0], 2 * q.c[1] - p[1]]; }))), fill: 'none', stroke: '#e8590c', 'stroke-width': 3.5, 'stroke-dasharray': '8 6' }); op(q.land, 0);
      q.sp = arcA(L, q.cp[0], q.cp[1], 26, -150, 180, C.pink); q.mark = q.ok ? tick(L, .75) : cross(L, .8);
    });
    var bw = PR[0], hv = G.P(2, 4), hc = G.P(4, 4), hm = G.P(6, 0), hc2 = G.P(4, 0);
    var h1 = hops(sv, L, C.orange, true), h2 = hops(sv, L, C.orange, true), h3 = hops(sv, L, '#1c7ed6', true), h4 = hops(sv, L, '#1c7ed6', true);
    var meth = ch(sv, L, 'نیم دور بچرخان؛ روی دیگری افتاد؟', { size: 20, ltr: false, bg: C.teal, fill: '#fff' });
    var sign = ch(sv, L, 'شکل دوم = سر و تهِ شکل اول', { size: 20, ltr: false, bg: '#fff', fill: C.pink, stroke: C.pink });
    var thk = think(sv, L), bs = K.burst(L, 18);
    var f = [{ r: W(2, 'مثلث چپ را نیم دور'), h: W(2, 'دو خانه چپ'), m: W(2, 'دو خانه راست'), ok: W(2, 'پس قرینه‌اند') },
      { r: W(3, 'مثلث ایستاده را'), ok: W(3, 'پس قرینه نیستند') }, { r: W(4, 'تی ایستاده را'), ok: W(4, 'پس قرینه‌اند') }, { r: W(5, 'فلش چپ را نیم دور'), ok: W(5, 'پس قرینه نیستند') }];
    var fM = W(1, 'روش ما'), fA = W(6, 'جواب'), fS = W(6, 'یک نشانهٔ ساده');
    return function (t, P, x) {
      var sh = Q.draw(t, P, x);
      PR.forEach(function (q, k) {
        q.pa.set(sh, sh); q.pb.set(sh, sh); pop(q.dt, q.cp[0], q.cp[1], sh);
        var r = P(q.i, f[k].r, 2.4), fin = P(q.i, f[k].ok, .5), keep = 1 - P(6, 0, .6) * (q.ok ? .4 : .0);
        rot(q.gh, 180 * eio(r), q.cp[0], q.cp[1]); op(q.gh, r > 0 ? (1 - .7 * P(q.i + 1, 0, .6)) * keep : 0);
        op(q.land, q.ok ? 0 : P(q.i, f[k].r + .12, .6));
        q.sp.set(r, 1 - P(q.i + 1, 0, .5));
        var mp = G.P(q.mk[0], q.mk[1]); pop(q.mark, mp[0], mp[1], fin * (1 + .15 * glow(P(6, fA, 1.2))), .75);
      });
      var ho = 1 - P(3, 0, .6);
      h1.set(P(2, f[0].h, 1), hv[0], hv[1], hc[0], hc[1], 2, 1, ho); h2.set(P(2, f[0].h + .03, 1), hc[0], hc[1], bw.cp[0], bw.cp[1], 2, 1, ho);
      h3.set(P(2, f[0].m, 1), bw.cp[0], bw.cp[1], hc2[0], hc2[1], 2, -1, ho); h4.set(P(2, f[0].m + .03, 1), hc2[0], hc2[1], hm[0], hm[1], 2, -1, ho);
      chipAt(meth, 466, 494, P(1, fM, .6), P(2, 0, .5)); chipAt(sign, 466, 494, P(6, fS, .6));
      thk(x, sh, 0, 466, 300);
      bAt(bs, 466, 494, t, x, 6, fS);
    };
  };

  /* ───────── ص۱۱۱ فعالیت: شکل‌های دو نیمه (شکل خاکستری و فرفره) ───────── */
  A.halves = function (sv, cx) {
    var W = Wf(cx), Q = qs(sv, cx, { chips: [['دو نیمه', 0, W(0, 'دو نیمه')], ['قرینه نسبت به نقطه', 0, W(0, 'قرینهٔ نیمهٔ دیگر')]], gap: 240 }), L = Q.layer;
    var G = GR(sv, L, { x0: 92, y0: 116, cs: 36, nc: 4, nr: 9 }), Cp = G.P(2, 4.5);
    var bar = ln(L, '#212529', 5), t1 = poly(L, G.PP([[0, 0], [2, 0], [2, 1]]), '#495057', '#ced4da', 2.5), t2 = poly(L, G.PP([[2, 8], [4, 9], [2, 9]]), '#495057', '#ced4da', 2.5);
    var cdot = dot(L, null, C.pink, 0, 0, 7.5);
    var gh = g(L), gT = G.P(2, 0); S(gh, 'line', { x1: gT[0], y1: gT[1], x2: Cp[0], y2: Cp[1], stroke: '#1c7ed6', 'stroke-width': 5, 'stroke-linecap': 'round' }); S(gh, 'path', { d: pd(G.PP([[0, 0], [2, 0], [2, 1]])), fill: 'rgba(165,216,255,.6)', stroke: '#1c7ed6', 'stroke-width': 2.5 }); op(gh, 0);
    var sp = arcA(L, Cp[0], Cp[1], 40, -90, 180, C.pink);
    var cA = lab(sv, L, 'بالا و چپ', { size: 16, bg: '#fff', fill: '#495057', stroke: '#adb5bd' }), cB = lab(sv, L, 'پایین و راست', { size: 16, bg: '#fff', fill: '#495057', stroke: '#adb5bd' });
    /* فرفره */
    var FX = 500, FY = 300, U = 52, pw = g(L), pwIn, PT = [[0, -2.3], [0, -1.15], [1.1, -1.15]];
    function rp(pts, k) { return pts.map(function (q) { var x = q[0], y = q[1]; for (var j = 0; j < k; j++) { var t2 = x; x = -y; y = t2; } return [FX + x * U, FY + y * U]; }); }
    var bgp = K.rr(pw, FX - 160, FY - 150, 320, 300, 14, '#ffe3ec', 'none', 0); pwIn = g(pw);
    S(pwIn, 'line', { x1: FX - 2.3 * U, x2: FX + 2.3 * U, y1: FY, y2: FY, stroke: '#4dabf7', 'stroke-width': 4 }); S(pwIn, 'line', { y1: FY - 2.3 * U, y2: FY + 2.3 * U, x1: FX, x2: FX, stroke: '#4dabf7', 'stroke-width': 4 });
    var TR = [[0, PUR], [1, YEL], [2, PUR], [3, YEL]].map(function (q) { return S(pwIn, 'path', { d: pd(rp(PT, q[0])), fill: q[1] === PUR ? '#862e9c' : '#fcc419', stroke: '#4dabf7', 'stroke-width': 3 }); });
    var pdt = S(pw, 'circle', { cx: FX, cy: FY, r: 7.5, fill: C.pink, stroke: '#fff', 'stroke-width': 2.5 });
    var pgh = g(L); S(pgh, 'line', { x1: FX - 2.3 * U, x2: FX + 2.3 * U, y1: FY, y2: FY, stroke: '#1c7ed6', 'stroke-width': 3, 'stroke-dasharray': '7 5' }); S(pgh, 'line', { y1: FY - 2.3 * U, y2: FY + 2.3 * U, x1: FX, x2: FX, stroke: '#1c7ed6', 'stroke-width': 3, 'stroke-dasharray': '7 5' });
    [0, 1, 2, 3].forEach(function (k) { S(pgh, 'path', { d: pd(rp(PT, k)), fill: 'rgba(165,216,255,.5)', stroke: '#1c7ed6', 'stroke-width': 2.5, 'stroke-dasharray': '6 4' }); }); op(pgh, 0);
    var psp = arcA(L, FX, FY, 34, -150, 180, C.pink);
    var lp = lab(sv, L, 'بنفش بالا و بنفش پایین', { size: 17, bg: '#f8f0fc', fill: '#862e9c', stroke: '#cc5de8' }), ly = lab(sv, L, 'زرد چپ و زرد راست', { size: 17, bg: '#fff9db', fill: '#e67700', stroke: '#fcc419' });
    var mk1 = tick(L, .8), mk2 = tick(L, .8);
    var fin = ch(sv, L, 'با نیم دور، هر نیمه روی نیمهٔ دیگر می‌افتد', { size: 17, ltr: false, bg: C.teal, fill: '#fff' });
    var thk = think(sv, L), bs = K.burst(L, 16);
    var f = { bar: W(1, 'خط عمودی بلند'), dot: W(1, 'نقطهٔ صورتی'), t1: W(1, 'بالای خط'), t2: W(1, 'پایین خط'), rot: W(2, 'نیم دور دور نقطه'), up: W(2, 'بالا و چپ بود'), lnd: W(2, 'روی مثلث پایینی'),
      pw: W(3, 'مثل فرفره'), tri: W(3, 'چهار مثلث'), prot: W(4, 'نیم دور می‌چرخانیم'), pp: W(4, 'بنفش بالا'), py: W(4, 'زرد چپ'), fin: W(5, 'هر نیمه') };
    return function (t, P, x) {
      var sh = Q.draw(t, P, x), top = G.P(2, 0), btm = G.P(2, 9);
      lnSet(bar, P(1, f.bar, 1.2) * sh, top[0], top[1], btm[0], btm[1]); pop(cdot, Cp[0], Cp[1], P(1, f.dot, .5));
      t1.set(P(1, f.t1, .8), P(1, f.t1 + .05, .5)); t2.set(P(1, f.t2, .8), P(1, f.t2 + .05, .5));
      var r = P(2, f.rot, 2.6); rot(gh, 180 * eio(r), Cp[0], Cp[1]); op(gh, r > 0 ? 1 - .75 * P(3, 0, .6) : 0); sp.set(r, 1 - P(3, 0, .5));
      var a = G.P(1, -.5), b = G.P(3, 9.5); pop(cA, a[0] - 20, a[1] + 4, P(2, f.up, .5) * (1 - P(3, 0, .5))); pop(cB, b[0] + 10, b[1] + 6, P(2, f.lnd, .5) * (1 - P(3, 0, .5)));
      var pv = P(3, f.pw, .7); op(bgp, pv); op(pwIn, pv); op(pdt, pv); TR.forEach(function (e, k) { op(e, P(3, f.tri + k * .04, .4)); });
      var pr = P(4, f.prot, 2.8); rot(pgh, 180 * eio(pr), FX, FY); op(pgh, pr > 0 ? 1 - .8 * P(5, 0, .6) : 0); psp.set(pr, 1 - P(5, 0, .5));
      pop(lp, FX, FY - 2.3 * U - 26, P(4, f.pp, .5)); pop(ly, FX, FY + 2.3 * U + 26, P(4, f.py, .5));
      pop(mk1, 200, 470, P(5, f.fin, .5), .8); pop(mk2, 680, 300, P(5, f.fin + .04, .5), .8);
      wb(fin, 470, 494, P(5, f.fin - .1, 1.4));
      thk(x, sh, 0, 300, 300);
      bAt(bs, FX, FY, t, x, 5, f.fin);
    };
  };

  /* ───────── ص۱۱۱ فعالیت: کامل کردن رنگ‌آمیزی پرچم ───────── */
  A.flag = function (sv, cx) {
    var W = Wf(cx), Q = qs(sv, cx, { chips: [['قرینهٔ نیمهٔ رنگی', 0, W(0, 'با قرینه کردن')], ['رنگ‌آمیزی را کامل کن', 0, W(0, 'رنگ‌آمیزی شکل')]], gap: 250 }), L = Q.layer;
    var G = GR(sv, L, { x0: 170, y0: 120, cs: 50, nc: 9, nr: 6 }), Cp = G.P(4, 3), ROW = ['#f25f4c', '#ffffff', '#12b464'], i, j;
    var empty = poly(L, G.PP([[0, 0], [4, 0], [4, 3], [0, 3]]), '#212529', 'none', 3), full = poly(L, G.PP([[4, 3], [8, 3], [8, 6], [4, 6]]), '#212529', 'none', 3);
    var src = [], dst = [];
    for (j = 0; j < 3; j++) { src.push([]); dst.push([]); for (i = 0; i < 4; i++) { src[j].push(cellR(L, G, 4 + i, 3 + j, ROW[j])); dst[j].push(cellR(L, G, 3 - i, 2 - j, ROW[j])); } }
    [src, dst].forEach(function (M) { M[1].forEach(function (e) { e.setAttribute('stroke', '#dee2e6'); e.setAttribute('stroke-width', 1); }); });
    var cdot = dot(L, null, C.pink, 0, 0, 9);
    var gh = g(L); for (j = 0; j < 3; j++) { var a0 = G.P(4, 3 + j); K.rr(gh, a0[0], a0[1], G.cs * 4, G.cs, 0, j === 1 ? 'rgba(255,255,255,.6)' : (j ? 'rgba(18,180,100,.45)' : 'rgba(242,95,76,.45)'), '#1c7ed6', 2); } op(gh, 0);
    var sp = arcA(L, Cp[0], Cp[1], 44, 0, 180, C.pink);
    var lr = [lab(sv, L, 'چسبیده به نقطه', { size: 15, bg: '#fff5f5', fill: '#e03131', stroke: '#ffa8a8' }), lab(sv, L, 'وسط', { size: 15, bg: '#fff', fill: '#495057', stroke: '#ced4da' }), lab(sv, L, 'دورتر', { size: 15, bg: '#ebfbee', fill: '#2b8a3e', stroke: '#8ce99a' })];
    var dd = [['0 تا 1 پایین', '0 تا 1 بالا'], ['1 تا 2 پایین', '1 تا 2 بالا'], ['2 تا 3 پایین', '2 تا 3 بالا']].map(function (q, k) {
      return [lab(sv, L, q[0], { size: 15, bg: '#fff', fill: k ? (k === 1 ? '#495057' : '#2b8a3e') : '#e03131', stroke: '#ced4da' }), lab(sv, L, q[1], { size: 15, bg: '#fff', fill: k ? (k === 1 ? '#495057' : '#2b8a3e') : '#e03131', stroke: '#ced4da' })];
    });
    var where = lab(sv, L, 'جای قرینه: بالا و چپ نقطه', { size: 18, bg: '#e7f5ff', fill: '#1864ab', stroke: BLUE });
    var gh2 = g(L); [[0, 0, 4, 3], [4, 3, 8, 6]].forEach(function (r) { var a = G.P(r[0], r[1]); K.rr(gh2, a[0], a[1], G.cs * 4, G.cs * 3, 0, 'rgba(165,216,255,.25)', '#1c7ed6', 3).setAttribute('stroke-dasharray', '8 6'); }); op(gh2, 0);
    var sp2 = arcA(L, Cp[0], Cp[1], 60, -150, 180, C.violet), mk = tick(L, .9);
    var ord = ch(sv, L, 'از نقطه دور شو: قرمز، سفید، سبز', { size: 19, ltr: false, bg: '#fff', fill: C.ink, stroke: '#ffd43b' });
    var thk = think(sv, L), bs = K.burst(L, 18);
    var f = { red: W(1, 'ردیف قرمز'), wh: W(1, 'ردیف سفید'), gr: W(1, 'ردیف سبز'), loc: W(2, 'مستطیل خالی'), rd: W(3, 'صفر تا یک خانه پایین'), ru: W(3, 'صفر تا یک خانه بالاتر'), rf: W(3, 'قرمز می‌کنیم'),
      wd: W(4, 'یک تا دو خانه پایین'), wu: W(4, 'یک تا دو خانه بالای'), wf: W(4, 'سفید می‌ماند'), gd: W(4, 'دو تا سه خانه پایین'), gu: W(4, 'دو تا سه خانه بالا'), gf: W(4, 'سبز می‌شود'), ord: W(5, 'اول قرمز'), rot: W(5, 'نیم دور بچرخانیم') };
    return function (t, P, x) {
      var sh = Q.draw(t, P, x);
      empty.set(sh, 0); full.set(sh, 0); pop(cdot, Cp[0], Cp[1], sh);
      src.forEach(function (rw) { rw.forEach(function (e) { op(e, sh); }); });
      var RF = [f.red, f.wh, f.gr], lo = 1 - P(3, 0, .5);
      lr.forEach(function (e, k) { pop(e, 685, G.P(8, 3.5 + k)[1], P(1, RF[k], .5) * lo); });
      var r = P(2, 0, 2.4); rot(gh, 180 * eio(r), Cp[0], Cp[1]); op(gh, r > 0 ? 1 - P(3, .3, .6) : 0); sp.set(r, 1 - P(3, 0, .5));
      pop(where, 380, 470, P(2, f.loc, .5) * lo);
      var D = [[f.rd, f.ru, f.rf, 3], [f.wd, f.wu, f.wf, 4], [f.gd, f.gu, f.gf, 4]];
      D.forEach(function (q, k) {
        var s = q[3], out = 1 - P(5, 0, .5), l1 = G.P(8, 3.5 + k), l2 = G.P(0, 2.5 - k);
        pop(dd[k][0], 680, l1[1], P(s, q[0], .5) * out); pop(dd[k][1], 108, l2[1], P(s, q[1], .5) * out);
        dst[k].forEach(function (e, c) { op(e, P(s, q[2] - .04 + c * .02, .45)); });
      });
      var rr = P(5, f.rot, 2.6); rot(gh2, 180 * eio(rr), Cp[0], Cp[1]); op(gh2, rr > 0 ? 1 - P(5, f.rot + .5, .6) * .8 : 0); sp2.set(rr, 1 - P(5, f.rot + .5, .6));
      pop(mk, 640, 160, P(5, f.rot + .3, .5), .9);
      wb(ord, 380, 470, P(5, f.ord - .1, 1.4));
      thk(x, sh, 1, 380, 470);
      bAt(bs, Cp[0], Cp[1], t, x, 5, f.rot + .3);
    };
  };

  /* ───────── ص۱۱۲ تعریف: تقارن مرکزی و مرکز تقارن ───────── */
  A.define = function (sv, cx) {
    var W = Wf(cx), Q = qs(sv, cx, { chips: [['نیم دور حول نقطه', 0, W(0, 'نیم دور حول')], ['روی خودش منطبق', 0, W(0, 'منطبق شود')]], gap: 240 }), L = Q.layer;
    var def = K.card(sv, L, 560, 64, { fill: '#fff9db', stroke: '#fab005' }); T(def, 0, 2, 'نیم دور + روی خودش بیفتد = تقارن مرکزی', { size: 23, w: 900, fill: '#7a4b00' });
    var PX = 235, PY = 285, PG = [[-90, 45], [30, 45], [90, -45], [-30, -45]].map(function (q) { return [PX + q[0], PY + q[1]]; });
    var par = g(L); S(par, 'path', { d: pd(PG), fill: '#d0bfff', stroke: '#7048e8', 'stroke-width': 3.5 }); var pc = S(L, 'circle', { cx: PX, cy: PY, r: 7.5, fill: C.pink, stroke: '#fff', 'stroke-width': 2.5 });
    var pgh = g(L); S(pgh, 'path', { d: pd(PG), fill: 'rgba(165,216,255,.5)', stroke: '#1c7ed6', 'stroke-width': 3, 'stroke-dasharray': '7 5' }); op(pgh, 0);
    var psp = arcA(L, PX, PY, 30, -150, 180, C.pink), pok = lab(sv, L, 'منطبق شد', { size: 18, bg: '#ebfbee', fill: '#2b8a3e', stroke: '#69db7c' }), pmk = tick(L, .7);
    var AXp = 535, AYp = 285, AR = [[0, -70], [42, -20], [16, -20], [16, 66], [-16, 66], [-16, -20], [-42, -20]].map(function (q) { return [AXp + q[0], AYp + q[1]]; });
    var arw = g(L); S(arw, 'path', { d: pd(AR), fill: '#b2f2bb', stroke: '#2b8a3e', 'stroke-width': 3.5 }); var ac = S(L, 'circle', { cx: AXp, cy: AYp, r: 7.5, fill: C.pink, stroke: '#fff', 'stroke-width': 2.5 });
    var agh = g(L); S(agh, 'path', { d: pd(AR), fill: 'rgba(165,216,255,.5)', stroke: '#1c7ed6', 'stroke-width': 3, 'stroke-dasharray': '7 5' }); op(agh, 0);
    var asp = arcA(L, AXp, AYp, 30, -150, 180, C.pink), ano = lab(sv, L, 'منطبق نشد', { size: 18, bg: '#fff5f5', fill: '#e03131', stroke: '#ffa8a8' }), amk = cross(L, .7);
    /* سه شکل صفحهٔ قبل */
    var minis = [0, 1, 2].map(function (k) {
      var c = K.card(sv, L, 120, 96, { fill: '#fff', stroke: '#dee2e6' }), m = g(c);
      if (k === 0) { S(m, 'line', { x1: 0, x2: 0, y1: -38, y2: 38, stroke: '#212529', 'stroke-width': 3 }); S(m, 'path', { d: 'M-16 -38 L0 -38 L0 -30 Z', fill: '#ced4da', stroke: '#495057', 'stroke-width': 1.5 }); S(m, 'path', { d: 'M16 38 L0 38 L0 30 Z', fill: '#ced4da', stroke: '#495057', 'stroke-width': 1.5 }); }
      else if (k === 1) { [[0, '#862e9c'], [1, '#fcc419'], [2, '#862e9c'], [3, '#fcc419']].forEach(function (q) { var pts = [[0, -36], [0, -18], [17, -18]].map(function (p) { var x2 = p[0], y2 = p[1]; for (var j = 0; j < q[0]; j++) { var tt = x2; x2 = -y2; y2 = tt; } return [x2, y2]; }); S(m, 'path', { d: pd(pts), fill: q[1], stroke: '#4dabf7', 'stroke-width': 1.5 }); }); }
      else { [['#12b464', -30], ['#fff', -20], ['#f25f4c', -10], ['#f25f4c', 0], ['#fff', 10], ['#12b464', 20]].forEach(function (q, j) { K.rr(m, j < 3 ? -40 : 0, q[1], 40, 10, 0, q[0], '#adb5bd', 1); }); }
      S(c, 'circle', { r: 4.5, fill: C.pink, stroke: '#fff', 'stroke-width': 1.5 }); return c;
    });
    var mt = [tick(L, .55), tick(L, .55), tick(L, .55)];
    var cen = lab(sv, L, 'مرکز تقارن', { size: 19, bg: C.pink, fill: '#fff' }), pr = thru(L, C.orange, 3);
    var cmp1 = K.card(sv, L, 300, 120, { fill: '#e7f5ff', stroke: '#74c0fc' }); T(cmp1, 0, -40, 'محوری: تا کردن روی خط', { size: 19, w: 900, fill: C.blue });
    S(cmp1, 'line', { x1: 0, x2: 0, y1: -22, y2: 50, stroke: C.red, 'stroke-width': 3, 'stroke-dasharray': '6 4' }); S(cmp1, 'path', { d: 'M0 -14 L36 -14 L36 4 L14 4 L14 42 L0 42 Z', fill: '#74c0fc', stroke: '#1c7ed6', 'stroke-width': 2 }); var fl = g(cmp1); S(fl, 'path', { d: 'M0 -14 L36 -14 L36 4 L14 4 L14 42 L0 42 Z', fill: 'rgba(116,192,252,.7)', stroke: '#1c7ed6', 'stroke-width': 2 });
    var cmp2 = K.card(sv, L, 300, 120, { fill: '#fff0f6', stroke: '#f783ac' }); T(cmp2, 0, -40, 'مرکزی: نیم دور دور نقطه', { size: 19, w: 900, fill: C.pink });
    var zz = 'M-36 -16 L6 -16 L6 0 L0 0 Z', zq = 'M36 16 L-6 16 L-6 0 L0 0 Z'; S(cmp2, 'path', { d: zz, fill: '#ffc9c9', stroke: '#e03131', 'stroke-width': 2, transform: 'translate(0 14)' }); S(cmp2, 'path', { d: zq, fill: '#ffc9c9', stroke: '#e03131', 'stroke-width': 2, transform: 'translate(0 14)' });
    var zg = g(cmp2); S(zg, 'path', { d: zz, fill: 'rgba(165,216,255,.6)', stroke: '#1c7ed6', 'stroke-width': 2 }); S(cmp2, 'circle', { cx: 0, cy: 14, r: 4.5, fill: C.pink });
    var both = lab(sv, L, 'مستطیل: هر دو نوع تقارن', { size: 18, bg: '#fff', fill: C.violet, stroke: C.violet });
    /* مستطیل: دو خط تقارن (تا کردن) و یک مرکز تقارن (نیم دور) */
    var RX = 380, RY = 418, rcG = g(L), rcR = g(rcG); K.rr(rcR, RX - 62, RY - 32, 124, 64, 3, '#e5dbff', C.violet, 3); S(rcR, 'circle', { cx: RX - 44, cy: RY - 16, r: 6, fill: C.violet });
    var rcV = ln(rcG, '#1c7ed6', 2.5, '6 4'), rcH = ln(rcG, '#1c7ed6', 2.5, '6 4'), rcD = S(rcG, 'circle', { cx: RX, cy: RY, r: 6, fill: C.pink, stroke: '#fff', 'stroke-width': 2 }), rcA = arcA(L, RX, RY, 24, -150, 180, C.pink); op(rcG, 0);
    var thk = think(sv, L), bs = K.burst(L, 18);
    var f = { pr: W(1, 'این متوازی‌الأضلاع'), prot: W(1, 'نیم دور دور وسطش'), pok: W(1, 'روی جای خودش'), arw: W(2, 'این فلش'), arot: W(2, 'نیم دور بچرخانیم'), ano: W(2, 'نمی‌افتد'),
      m0: W(3, 'شکل خاکستری'), m1: W(3, 'فرفره'), m2: W(3, 'پرچم'), cen: W(4, 'مرکز تقارن آن شکل'), pair: W(4, 'یک جفت'), c1: W(5, 'تقارن محوری'), c2: W(5, 'در تقارن مرکزی'), both: W(5, 'مثل مستطیل') };
    return function (t, P, x) {
      var sh = Q.draw(t, P, x), o3 = 1 - P(5, 0, .6);
      pop(def, 420, 142, P(0, 0, .6) * sh);
      var pv = P(1, f.pr - .05, .6) * o3; op(par, pv); op(pc, pv);
      var r = P(1, f.prot, 2.4); rot(pgh, 180 * eio(r), PX, PY); op(pgh, r > 0 ? o3 : 0); psp.set(r, o3);
      pop(pok, PX, PY + 84, P(1, f.pok, .5) * o3); pop(pmk, PX + 112, PY - 36, P(1, f.pok + .03, .5) * o3, .7);
      var av = P(2, f.arw - .05, .6) * o3; op(arw, av); op(ac, av);
      var ra = P(2, f.arot, 2.4); rot(agh, 180 * eio(ra), AXp, AYp); op(agh, ra > 0 ? o3 : 0); asp.set(ra, o3);
      pop(ano, AXp, AYp + 96, P(2, f.ano, .5) * o3); pop(amk, AXp + 86, AYp - 52, P(2, f.ano + .03, .5) * o3, .7);
      var MF = [f.m0, f.m1, f.m2]; minis.forEach(function (c, k) { pop(c, 230 + k * 150, 462, P(3, MF[k] - .03, .5) * o3); pop(mt[k], 280 + k * 150, 424, P(3, MF[k] + .05, .4) * o3, .55); });
      pop(cen, PX, PY - 70, P(4, f.cen, .5) * o3);
      pr.set(P(4, f.pair, 1.1) * o3, P(4, f.pair + .06, 1.1), PG[3], [PX, PY], PG[1], o3);
      var cv = P(5, 0, .6); pop(cmp1, 225, 300, P(5, f.c1, .6)); pop(cmp2, 535, 300, P(5, f.c2, .6));
      var fo = P(5, f.c1 + .05, 1.4), un = P(5, f.c1 + .2, 1.4); flipL(fl, 0, 0, 90, fo * (1 - un) || .0001); op(fl, fo > 0 && un < 1 ? 1 : 0);
      var zr = P(5, f.c2 + .03, 2); rot(zg, 180 * eio(zr), 0, 0, 0, 14); op(zg, zr > 0 ? 1 : 0);
      pop(both, 380, 476, P(5, f.both - .1, .08)); void cv;
      var rv = P(5, f.both - .1, .06); op(rcG, rv); lnSet(rcV, P(5, f.both - .03, .06), RX, RY - 44, RX, RY + 44); lnSet(rcH, P(5, f.both + .02, .06), RX - 76, RY, RX + 76, RY);
      var rr2 = P(5, f.both + .09, .1); op(rcD, P(5, f.both + .06, .03)); rot(rcR, 180 * eio(rr2), RX, RY); rcA.set(rr2, rv);
      thk(x, sh, 0, 380, 440);
      bAt(bs, PX, PY, t, x, 1, f.pok);
    };
  };

  /* ───── کار در کلاس ص۱۱۲: ابزار «رنگ کردن خانهٔ قرینه» ─────
     هر جفت = خانهٔ رنگی (q،r) و قرینه‌اش؛ خط از وسط خانه، از روی مرکز، همان اندازه آن طرف؛ بعد خانهٔ قرینه رنگ می‌گیرد */
  function colorTask(sv, L, G, o) {
    var Cp = G.P(o.c[0], o.c[1]), outl = o.out.map(function (pts) { return poly(L, G.PP(pts), '#212529', 'none', 3.2); });
    var src = o.cells.map(function (q) { return cellR(L, G, q[0], q[1], q[2]); });
    var dst = o.cells.map(function (q) { return cellR(L, G, 2 * o.c[0] - q[0] - 1, 2 * o.c[1] - q[1] - 1, q[2]); });
    var lines = o.cells.map(function () { return thru(L, C.violet, 2.6); });
    var cd = dot(L, null, C.pink, 0, 0, 8);
    var whole = g(L); o.cells.forEach(function (q) { var a = G.P(q[0], q[1]); K.rr(whole, a[0] + 2, a[1] + 2, G.cs - 4, G.cs - 4, 3, q[2], 'none', 0).setAttribute('opacity', .55); var b = G.P(2 * o.c[0] - q[0] - 1, 2 * o.c[1] - q[1] - 1); K.rr(whole, b[0] + 2, b[1] + 2, G.cs - 4, G.cs - 4, 3, q[2], 'none', 0).setAttribute('opacity', .55); });
    o.out.forEach(function (pts) { S(whole, 'path', { d: pd(G.PP(pts)), fill: 'none', stroke: '#1c7ed6', 'stroke-width': 3, 'stroke-dasharray': '8 6' }); }); op(whole, 0);
    var sp = arcA(L, Cp[0], Cp[1], 48, -150, 180, C.violet);
    return { Cp: Cp, set: function (sh, st) {
      /* st.l[k] = [u1,u2] خط خانهٔ k ، st.f[k] = رنگ قرینه ، st.w = چرخش کل ، st.hl[k] = درخشش خانهٔ مبدأ */
      outl.forEach(function (p) { p.set(sh, 0); }); pop(cd, Cp[0], Cp[1], sh);
      src.forEach(function (e, k) { op(e, sh); var h = st.hl ? glow(st.hl[k] || 0) : 0; e.setAttribute('stroke', h > 0 ? '#f08c00' : 'none'); e.setAttribute('stroke-width', (4 * h).toFixed(1)); });
      lines.forEach(function (ln2, k) { var q = o.cells[k], a = cellC(G, q[0], q[1]), b = cellC(G, 2 * o.c[0] - q[0] - 1, 2 * o.c[1] - q[1] - 1), l = st.l[k] || [0, 0]; ln2.set(l[0], l[1], a, Cp, b, st.lo == null ? 1 : st.lo); });
      dst.forEach(function (e, k) { op(e, st.f[k] || 0); });
      var w = st.w || 0; rot(whole, 180 * eio(w), Cp[0], Cp[1]); op(whole, w > 0 ? (st.wo == null ? 1 : st.wo) : 0); sp.set(w, st.wo == null ? 1 : st.wo);
    } };
  }

  /* ───────── ص۱۱۲ کار در کلاس (شکل راست): مربع آبی و زرد ───────── */
  A.color1 = function (sv, cx) {
    var W = Wf(cx), Q = qs(sv, cx, { chips: [['نقطه = مرکز تقارن', 0, W(0, 'مرکز تقارن باشد')], ['مربع 4 در 4', 0, W(0, 'چهار در چهار')]], gap: 230 }), L = Q.layer;
    var G = GR(sv, L, { x0: 92, y0: 130, cs: 70, nc: 4, nr: 4 });
    var cells = [[0, 0, BLUE], [1, 0, BLUE], [0, 1, BLUE], [1, 1, BLUE], [0, 2, YEL], [1, 2, YEL], [0, 3, YEL], [1, 3, YEL]];
    var CT = colorTask(sv, L, G, { c: [2, 2], out: [[[0, 0], [4, 0], [4, 4], [0, 4]]], cells: cells });
    var steps = [['از وسط خانه', '#fff4e6', '#d9480f'], ['از روی نقطه', '#fff0f6', C.pink], ['همان اندازه آن طرف', '#f3f0ff', C.violet], ['خانهٔ قرینه', '#ebfbee', '#2b8a3e']].map(function (q) { return lab(sv, L, q[0], { size: 19, bg: q[1], fill: q[2], stroke: q[2] }); });
    var cBl = lab(sv, L, 'بالا و چپ: آبی، پس پایین و راست: آبی', { size: 15, bg: '#e7f5ff', fill: '#1864ab', stroke: BLUE }), cYl = lab(sv, L, 'پایین و چپ: زرد، پس بالا و راست: زرد', { size: 15, bg: '#fff9db', fill: '#e67700', stroke: '#fcc419' });
    var mk = tick(L, .9), fin = ch(sv, L, 'آبی روی آبی، زرد روی زرد', { size: 20, ltr: false, bg: C.teal, fill: '#fff' });
    var thk = think(sv, L), bs = K.burst(L, 16);
    var f = { s1: W(1, 'از وسط خانه'), s2: W(1, 'از نقطهٔ صورتی بگذرد'), s3: W(1, 'همان اندازه آن طرف'), s4: W(1, 'خانهٔ قرینه است'), c0: W(2, 'خانهٔ آبی گوشهٔ'), c0b: W(2, 'از نقطه می‌گذرد'), c0f: W(2, 'آن گوشه آبی'), c3: W(2, 'به نقطه چسبیده'),
      bl: W(3, 'هر چهار خانهٔ آبی'), yl: W(3, 'هر چهار خانهٔ زرد'), w: W(4, 'نیم دور می‌چرخانیم'), ok: W(4, 'مرکز تقارن است') };
    return function (t, P, x) {
      var sh = Q.draw(t, P, x), l = [], fl = [], hl = [];
      /* جملهٔ ۱: نمایش روش روی خانهٔ گوشه؛ جملهٔ ۲: رنگ گوشه و خانهٔ چسبیده؛ جملهٔ ۳: بقیه */
      l[0] = [Math.max(P(1, f.s1, .8) * .35 + P(1, f.s2, 1) * .65, 0), P(1, f.s3, 1.2)]; fl[0] = P(2, f.c0f, .5); hl[0] = P(1, f.s1, 1.4) + P(2, f.c0, 1.4) * 0;
      l[3] = [P(2, f.c3, 1), P(2, f.c3 + .04, 1)]; fl[3] = P(2, f.c3 + .1, .5);
      [1, 2].forEach(function (k, j) { l[k] = [P(3, f.bl + j * .05, .8), P(3, f.bl + .03 + j * .05, .8)]; fl[k] = P(3, f.bl + .1 + j * .05, .4); });
      [4, 5, 6, 7].forEach(function (k, j) { l[k] = [P(3, f.yl + j * .04, .7), P(3, f.yl + .03 + j * .04, .7)]; fl[k] = P(3, f.yl + .1 + j * .04, .4); });
      var lo = 1 - P(4, 0, .6) * .8;
      CT.set(sh, { l: l, f: fl, hl: hl, lo: lo, w: P(4, f.w, 2.6), wo: 1 - P(4, f.ok, .6) });
      var SF = [f.s1, f.s2, f.s3, f.s4]; steps.forEach(function (e, k) { chipAt(e, 590, 150 + k * 46, P(1, SF[k], .5), P(3, 0, .5)); });
      chipAt(cBl, 560, 300, P(3, f.bl, .5)); chipAt(cYl, 560, 346, P(3, f.yl, .5));
      pop(mk, 400, 140, P(4, f.ok, .5), .9); wb(fin, 560, 420, P(4, f.ok - .1, 1.3));
      thk(x, sh, 0, 590, 300);
      bAt(bs, CT.Cp[0], CT.Cp[1], t, x, 4, f.ok);
    };
  };

  /* ───────── ص۱۱۲ کار در کلاس (شکل وسط): زرد و نارنجی ───────── */
  A.color2 = function (sv, cx) {
    var W = Wf(cx), Q = qs(sv, cx, { chips: [['نیمهٔ پایین و راست رنگی', 0, W(0, 'نیمهٔ پایین و راست')]], gap: 230 }), L = Q.layer;
    var G = GR(sv, L, { x0: 150, y0: 150, cs: 58, nc: 8, nr: 4 });
    var cells = [[4, 2, '#ffe600'], [5, 2, '#ffe600'], [6, 2, '#ffe600'], [7, 2, '#ffe600'], [6, 3, '#f4845f'], [7, 3, '#f4845f']];
    var CT = colorTask(sv, L, G, { c: [4, 2], out: [[[0, 0], [2, 0], [2, 1], [4, 1], [4, 2], [0, 2]], [[4, 2], [8, 2], [8, 4], [6, 4], [6, 3], [4, 3]]], cells: cells });
    var cY = lab(sv, L, 'زرد کنار نقطه، سمت راست؛ قرینه: کنار نقطه، سمت چپ', { size: 16, bg: '#fff9db', fill: '#e67700', stroke: '#fcc419' }), cO = lab(sv, L, 'نارنجی پایین و دور؛ قرینه: بالا و دور', { size: 16, bg: '#fff4e6', fill: '#d9480f', stroke: ORA });
    var mk = tick(L, .9), fin = ch(sv, L, 'زرد روی زرد، نارنجی روی نارنجی', { size: 20, ltr: false, bg: C.teal, fill: '#fff' });
    var thk = think(sv, L), bs = K.burst(L, 16);
    var f = { y0: W(1, 'خانهٔ اولش'), yc: W(1, 'قرینه‌اش هم'), ya: W(1, 'پس چهار خانهٔ'), o: W(2, 'دو خانهٔ نارنجی'), ol: W(2, 'خط را از وسطشان'), of: W(2, 'نارنجی می‌کنیم'), out: W(3, 'خط دور نیمهٔ بالا'), w: W(3, 'با نیم دور') };
    return function (t, P, x) {
      var sh = Q.draw(t, P, x), l = [], fl = [], hl = [];
      l[0] = [P(1, f.y0, 1), P(1, f.yc, 1)]; fl[0] = P(1, f.yc + .08, .5); hl[0] = P(1, f.y0 - .05, 1.4);
      [1, 2, 3].forEach(function (k, j) { l[k] = [P(1, f.ya + j * .04, .7), P(1, f.ya + .03 + j * .04, .7)]; fl[k] = P(1, f.ya + .1 + j * .04, .4); });
      [4, 5].forEach(function (k, j) { l[k] = [P(2, f.ol + j * .06, 1), P(2, f.ol + .05 + j * .06, 1)]; fl[k] = P(2, f.of + j * .03, .5); hl[k] = P(2, f.o, 1.4); });
      CT.set(sh, { l: l, f: fl, hl: hl, lo: 1 - P(3, 0, .6) * .8, w: P(3, f.w, 2.6), wo: 1 - P(3, f.w + .3, .6) });
      chipAt(cY, 380, 420, P(1, f.yc, .5), P(2, 0, .5)); chipAt(cO, 380, 420, P(2, f.ol, .5), P(3, 0, .5));
      pop(mk, 640, 120, P(3, f.w + .25, .5), .9); wb(fin, 380, 440, P(3, f.out, 1.4));
      thk(x, sh, 0, 380, 440);
      bAt(bs, CT.Cp[0], CT.Cp[1], t, x, 3, f.w + .25);
    };
  };

  /* ───────── ص۱۱۲ کار در کلاس (شکل چپ): سبز و صورتی ───────── */
  A.color3 = function (sv, cx) {
    var W = Wf(cx), Q = qs(sv, cx, { chips: [['نیمهٔ بالا رنگی', 0, W(0, 'نیمهٔ بالا')]], gap: 230 }), L = Q.layer;
    var G = GR(sv, L, { x0: 170, y0: 112, cs: 54, nc: 8, nr: 6 }), GG = '#a9d18e', PK = '#f285b8';
    var cells = [[4, 2, GG], [5, 2, PK], [3, 1, GG], [4, 1, PK], [5, 1, GG], [6, 1, PK]];
    var CT = colorTask(sv, L, G, { c: [4, 3], out: [[[3, 1], [7, 1], [7, 2], [6, 2], [6, 3], [4, 3], [4, 2], [3, 2]], [[2, 3], [4, 3], [4, 4], [5, 4], [5, 5], [1, 5], [1, 4], [2, 4]]], cells: cells });
    var r1 = lab(sv, L, 'ردیف زیر نقطه، از چپ: صورتی، سبز', { size: 17, bg: '#fff', fill: C.ink, stroke: '#ffd43b' }), r2 = lab(sv, L, 'ردیف پایین، از چپ: صورتی، سبز، صورتی، سبز', { size: 17, bg: '#fff', fill: C.ink, stroke: '#ffd43b' });
    var rev = lab(sv, L, 'راست، چپ می‌شود: ترتیب برعکس', { size: 16, bg: '#f3f0ff', fill: C.violet, stroke: C.violet });
    var mk = tick(L, .9), thk = think(sv, L), bs = K.burst(L, 16);
    var f = { g: W(1, 'خانهٔ سبز'), gq: W(1, 'قرینه‌اش درست'), p: W(1, 'خانهٔ صورتی'), pq: W(1, 'یک خانه چپ‌تر'), row: W(1, 'ردیف کنار نقطه در پایین'), top: W(2, 'ردیف بالا'), rev: W(2, 'برعکس'), rw: W(2, 'پس ردیف پایین'),
      ck: W(3, 'خانهٔ صورتی گوشهٔ'), ckl: W(3, 'با خطی که'), ckf: W(3, 'صورتی کرده‌ایم'), w: W(3, 'با نیم دور') };
    return function (t, P, x) {
      var sh = Q.draw(t, P, x), l = [], fl = [], hl = [];
      l[0] = [P(1, f.g, 1), P(1, f.gq, 1)]; fl[0] = P(1, f.gq + .06, .5); hl[0] = P(1, f.g - .03, 1.4);
      l[1] = [P(1, f.p, 1), P(1, f.pq, 1)]; fl[1] = P(1, f.pq + .04, .5); hl[1] = P(1, f.p - .03, 1.4);
      [2, 3, 4].forEach(function (k, j) { l[k] = [P(2, f.rw + j * .05, .7), P(2, f.rw + .03 + j * .05, .7)]; fl[k] = P(2, f.rw + .08 + j * .05, .4); });
      l[5] = [Math.max(P(2, f.rw + .15, .7) * (1 - P(3, 0, .3)), P(3, f.ckl, 1.2)), Math.max(P(2, f.rw + .18, .7) * (1 - P(3, 0, .3)), P(3, f.ckl + .06, 1.2))]; fl[5] = P(2, f.rw + .23, .4); hl[5] = P(3, f.ck, 1.4);
      CT.set(sh, { l: l, f: fl, hl: hl, lo: 1 - P(3, f.w, .6) * .8, w: P(3, f.w, 2.4), wo: 1 - P(3, f.w + .35, .6) });
      chipAt(r1, 380, 470, P(1, f.row, .5), P(2, 0, .5)); chipAt(rev, 380, 470, P(2, f.rev, .5), P(2, f.rw, .4)); chipAt(r2, 380, 470, P(2, f.rw + .05, .5), P(3, 0, .5));
      pop(mk, 650, 140, P(3, f.w + .3, .5), .9);
      thk(x, sh, 0, 380, 470);
      bAt(bs, CT.Cp[0], CT.Cp[1], t, x, 3, f.w + .3);
    };
  };

  /* ───── چرخندهٔ ده‌قسمتی ───── */
  function spinner(L, X, Y, R) {
    var c = g(L), secs = [], i;
    for (i = 0; i < 10; i++) secs.push(S(c, 'path', { d: sectorD(X, Y, R, -18 + 36 * i, 18 + 36 * i), fill: '#fff', stroke: '#868e96', 'stroke-width': 2 }));
    S(c, 'circle', { cx: X, cy: Y, r: R, fill: 'none', stroke: '#495057', 'stroke-width': 3 });
    return { g: c, secs: secs, col: function (k, col) { fillc(secs[k], col); } };
  }
  var SB = '#a5d8ff', SO = '#ffc078';
  function baseCol(k) { return k === 0 ? SO : k <= 4 ? SB : '#fff'; }

  /* ───────── ص۱۱۲ تمرین الف: چرخنده با خط تقارن (تا کردن) ───────── */
  A.spin1 = function (sv, cx) {
    var W = Wf(cx), Q = qs(sv, cx, { chips: [['10 قسمت مساوی', 0, W(0, 'ده قسمت')], ['خط تقارن', 0, W(0, 'خط تقارن آن')]], gap: 220 }), L = Q.layer;
    var X = 300, Y = 300, R = 150, sp = spinner(L, X, Y, R), i;
    var e0 = polar(X, Y, R + 40, -18), e1 = polar(X, Y, R + 40, 162), axl = ln(L, '#e64980', 4.5);
    var fold = g(L); for (i = 0; i <= 4; i++) S(fold, 'path', { d: sectorD(X, Y, R, -18 + 36 * i, 18 + 36 * i), fill: i ? 'rgba(165,216,255,.8)' : 'rgba(255,192,120,.85)', stroke: '#1c7ed6', 'stroke-width': 2 }); op(fold, 0);
    var hA = S(L, 'path', { d: sectorD(X, Y, R + 8, -18, 162), fill: 'none', stroke: '#fab005', 'stroke-width': 5 }), hB = S(L, 'path', { d: sectorD(X, Y, R + 8, 162, 342), fill: 'none', stroke: '#adb5bd', 'stroke-width': 5, 'stroke-dasharray': '8 6' }); op(hA, 0); op(hB, 0);
    var cA = lab(sv, L, 'یک طرف: 1 نارنجی و 4 آبی', { size: 17, bg: '#fff9db', fill: '#e67700', stroke: '#fcc419' }), cB = lab(sv, L, 'طرف دیگر: 5 سفید', { size: 17, bg: '#fff', fill: '#495057', stroke: '#ced4da' });
    var arcs = [0, 1, 2, 3, 4].map(function () { return S(L, 'path', { fill: 'none', stroke: C.violet, 'stroke-width': 2.5, 'stroke-dasharray': '5 4' }); });
    var nm = lab(sv, L, 'تا کردن، نه چرخاندن', { size: 19, bg: '#e7f5ff', fill: C.blue, stroke: C.blue });
    var c1 = lab(sv, L, 'چسبیده به خط: نارنجی', { size: 18, bg: '#fff4e6', fill: '#d9480f', stroke: ORA }), c2 = lab(sv, L, 'چهار قسمت بعدی: آبی', { size: 18, bg: '#e7f5ff', fill: '#1864ab', stroke: BLUE });
    var pair = S(L, 'path', { d: sectorD(X, Y, R + 10, -54, 18), fill: 'none', stroke: C.pink, 'stroke-width': 6 }); op(pair, 0);
    var fin = ch(sv, L, 'دو نارنجی کنار هم، دو طرف خط', { size: 20, ltr: false, bg: C.teal, fill: '#fff' });
    var thk = think(sv, L), bs = K.burst(L, 16);
    var f = { ax: W(1, 'تقارن محوری'), nm: W(1, 'تا کردن، نه'), side: W(1, 'یک طرف خط'), oth: W(1, 'طرف دیگر'), fold: W(2, 'روی خط تا می‌کنیم'), of: W(2, 'نارنجی می‌کنیم'), bl: W(3, 'چهار قسمت آبی'), bf: W(3, 'آبی می‌کنیم'), fin: W(4, 'دو قسمت نارنجی') };
    return function (t, P, x) {
      var sh = Q.draw(t, P, x);
      op(sp.g, sh); lnSet(axl, P(0, W(0, 'خط مشخص'), 1) * sh, e1[0], e1[1], e0[0], e0[1]);
      var ho = 1 - P(2, 0, .5); op(hA, P(1, f.side, .5) * ho); op(hB, P(1, f.oth, .5) * ho);
      chipAt(cA, 600, 200, P(1, f.side, .5), P(2, 0, .5)); chipAt(cB, 600, 244, P(1, f.oth, .5), P(2, 0, .5)); chipAt(nm, 600, 150, P(1, f.nm, .5), P(3, 0, .5));
      var fo = P(2, f.fold, 2.6), un = P(2, f.of, .6); flipL(fold, X, Y, 18, fo); op(fold, fo > 0 ? 1 - un : 0);
      var FS = [P(2, f.of - .02, .5), P(3, f.bf - .3, .5), P(3, f.bf - .2, .5), P(3, f.bf - .1, .5), P(3, f.bf, .5)];
      for (var k = 0; k < 5; k++) { sp.col(k, baseCol(k)); sp.col(9 - k, FS[k] > .5 ? baseCol(k) : '#fff'); }
      [0, 1, 2, 3, 4].forEach(function (k) { var a = polar(X, Y, R * .62, 36 * k), b = polar(X, Y, R * .62, -36 - 36 * k), u = (k ? P(3, f.bl + (k - 1) * .06, .8) : P(2, f.of - .1, .8)) * (1 - P(4, 0, .5));
        arcs[k].setAttribute('d', 'M' + a[0].toFixed(1) + ' ' + a[1].toFixed(1) + ' L' + b[0].toFixed(1) + ' ' + b[1].toFixed(1)); op(arcs[k], u); });
      chipAt(c1, 600, 300, P(2, f.of, .5)); chipAt(c2, 600, 344, P(3, f.bf - .1, .5));
      op(pair, P(4, f.fin, .5) * (.6 + .4 * Math.sin(x.clk * 5))); wb(fin, 600, 420, P(4, f.fin - .1, 1.3));
      thk(x, sh, 0, 600, 300);
      bAt(bs, X, Y, t, x, 4, f.fin);
    };
  };

  /* ───────── ص۱۱۲ تمرین ب: چرخنده با مرکز تقارن (نیم دور) ───────── */
  A.spin2 = function (sv, cx) {
    var W = Wf(cx), Q = qs(sv, cx, { chips: [['مرکز تقارن', 0, W(0, 'مرکز تقارن آن')], ['مثل چرخندهٔ الف', 0, W(0, 'رنگ‌های اولیه')]], gap: 230 }), L = Q.layer;
    var X = 300, Y = 300, R = 145, main = g(L), sp = spinner(main, X, Y, R);
    var cd = S(main, 'circle', { cx: X, cy: Y, r: 7.5, fill: C.pink, stroke: '#fff', 'stroke-width': 2.5 });
    var lines = [0, 1, 2, 3, 4].map(function () { return thru(main, C.violet, 2.6); });
    var gO = g(main); S(gO, 'path', { d: sectorD(X, Y, R, -18, 18), fill: 'rgba(255,192,120,.85)', stroke: '#e8590c', 'stroke-width': 2.5 }); op(gO, 0);
    var whole = g(main); for (var i = 0; i < 10; i++) S(whole, 'path', { d: sectorD(X, Y, R, -18 + 36 * i, 18 + 36 * i), fill: i === 0 || i === 5 ? 'rgba(255,192,120,.5)' : 'rgba(165,216,255,.5)', stroke: '#1c7ed6', 'stroke-width': 2, 'stroke-dasharray': '6 4' }); op(whole, 0);
    var wsp = arcA(main, X, Y, R + 22, -150, 180, C.violet);
    var c1 = lab(sv, L, 'روبه‌روی نارنجی: نارنجی', { size: 18, bg: '#fff4e6', fill: '#d9480f', stroke: ORA }), c2 = lab(sv, L, 'روبه‌روی آبی‌ها: آبی', { size: 18, bg: '#e7f5ff', fill: '#1864ab', stroke: BLUE });
    var nm = lab(sv, L, 'نیم دور، نه تا کردن', { size: 19, bg: '#fff0f6', fill: C.pink, stroke: C.pink }), mk = tick(L, .9);
    /* چرخندهٔ الف برای مقایسه */
    var mini = g(L), ms = spinner(mini, 0, 0, 92); for (var k = 0; k < 10; k++) ms.col(k, k === 0 || k === 9 ? SO : SB);
    var ml = S(mini, 'line', { x1: polar(0, 0, 112, 162)[0], y1: polar(0, 0, 112, 162)[1], x2: polar(0, 0, 112, -18)[0], y2: polar(0, 0, 112, -18)[1], stroke: '#e64980', 'stroke-width': 3.5 }); void ml;
    var tA = lab(sv, L, 'الف) کنار هم', { size: 19, bg: '#e7f5ff', fill: C.blue, stroke: C.blue }), tB = lab(sv, L, 'ب) روبه‌روی هم', { size: 19, bg: '#fff0f6', fill: C.pink, stroke: C.pink });
    var fin = ch(sv, L, 'تا کردن: کنار هم ؛ نیم دور: روبه‌رو', { size: 20, ltr: false, bg: C.teal, fill: '#fff' });
    var thk = think(sv, L), bs = K.burst(L, 16);
    var f = { o: W(1, 'قسمت نارنجی سمت راست'), ol: W(1, 'از روی مرکز خط'), of: W(1, 'نارنجی می‌کنیم'), b: W(2, 'هر قسمت آبی'), bf: W(2, 'آبی می‌کنیم'), w: W(3, 'نیم دور می‌چرخانیم'), cmp: W(4, 'کنار هم ببین'), a: W(4, 'در الف'), bb: W(4, 'و در ب'), fin: W(4, 'فرق تقارن') };
    return function (t, P, x) {
      var sh = Q.draw(t, P, x), cm = P(4, f.cmp - .05, 1);
      op(main, sh); main.setAttribute('transform', 'translate(' + (lerp(0, 270, eio(cm))).toFixed(1) + ' 0) ' + 'translate(' + X + ' ' + Y + ') scale(' + lerp(1, .68, eio(cm)).toFixed(3) + ') translate(' + (-X) + ' ' + (-Y) + ')');
      var lo = 1 - P(3, 0, .5);
      lines[0].set(P(1, f.ol, 1), P(1, f.ol + .06, 1), polar(X, Y, R * .62, 0), [X, Y], polar(X, Y, R * .62, 180), lo);
      var ro = P(1, f.ol, 2.2); rot(gO, 180 * eio(ro), X, Y); op(gO, ro > 0 ? 1 - P(1, f.of + .05, .5) : 0);
      for (var k = 1; k <= 4; k++) lines[k].set(P(2, f.b + (k - 1) * .07, .8), P(2, f.b + .04 + (k - 1) * .07, .8), polar(X, Y, R * .62, 36 * k), [X, Y], polar(X, Y, R * .62, 36 * k + 180), lo);
      for (k = 0; k < 10; k++) {
        var c0 = baseCol(k); if (k >= 5) { var u = k === 5 ? P(1, f.of, .5) : P(2, f.b + .07 + (k - 6) * .07, .5); c0 = u > .5 ? baseCol(k - 5) : '#fff'; } sp.col(k, c0);
      }
      var w = P(3, f.w, 2.6); rot(whole, 180 * eio(w), X, Y); op(whole, w > 0 ? 1 - P(4, 0, .5) : 0); wsp.set(w, 1 - P(4, 0, .5));
      pop(mk, 472, 196, P(3, f.w + .4, .5) * (1 - cm), .9);
      chipAt(nm, 600, 150, P(1, f.o, .5), P(4, 0, .5)); chipAt(c1, 600, 250, P(1, f.of, .5), P(4, 0, .5)); chipAt(c2, 600, 294, P(2, f.bf, .5), P(4, 0, .5));
      pop(mini, 190, 300, cm); pop(tA, 190, 440, P(4, f.a, .5)); pop(tB, 570, 440, P(4, f.bb, .5));
      wb(fin, 380, 494, P(4, f.fin, 1.4));
      thk(x, sh, 0, 600, 300);
      bAt(bs, 380, 494, t, x, 4, f.fin);
    };
  };

  /* ───────── جمع‌بندی ───────── */
  A.summary = function (sv, cx) {
    var W = Wf(cx), bd = K.board(sv, { c1: '#fffdf5', c2: '#fff0f6' });
    var rows = [['#fff0f6', C.pink, 74], ['#f3f0ff', C.violet, 180], ['#ebfbee', C.green, 286], ['#e7f5ff', C.blue, 392]].map(function (r, i) {
      var c = K.card(sv, sv, 716, 96, { fill: r[0], stroke: r[1] });
      var n = g(c); S(n, 'circle', { cx: 318, cy: 0, r: 22, fill: r[1] }); T(n, 318, 2, String(i + 1), { size: 24, fill: '#fff', w: 900 });
      return { c: c, y: r[2] };
    });
    var lay = g(sv), i;
    var t1 = lab(sv, lay, 'نیم دور دور نقطه = قرینه نسبت به نقطه (سر و ته)', { size: 15, bg: '#fff', fill: C.pink, stroke: C.pink });
    var Z = 'M-34 -22 L4 -22 L4 -8 L-14 -8 L-14 0 L0 0 Z'; var z1 = g(lay); S(z1, 'path', { d: Z, fill: '#ffc9c9', stroke: '#e03131', 'stroke-width': 2 }); var z2 = g(lay); S(z2, 'path', { d: Z, fill: 'rgba(165,216,255,.7)', stroke: '#1c7ed6', 'stroke-width': 2 });
    var zc = S(lay, 'circle', { r: 5, fill: C.pink }), zsp = arcA(lay, 130, 74, 28, -150, 180, C.pink);
    var t2 = lab(sv, lay, 'از روی مرکز، همان اندازه آن طرف', { size: 18, bg: '#fff', fill: C.violet, stroke: C.violet }), th = thru(lay, C.violet, 3);
    var t3 = lab(sv, lay, 'روی خودش بیفتد: تقارن مرکزی و مرکز تقارن', { size: 16, bg: '#fff', fill: C.green, stroke: C.green });
    var pg = [[-40, 20], [16, 20], [40, -20], [-16, -20]]; var p1 = g(lay); S(p1, 'path', { d: pd(pg), fill: '#d0bfff', stroke: '#7048e8', 'stroke-width': 2.5 }); var p2 = g(lay); S(p2, 'path', { d: pd(pg), fill: 'none', stroke: '#1c7ed6', 'stroke-width': 2.5, 'stroke-dasharray': '6 4' });
    var t4 = lab(sv, lay, 'محوری: تا کردن ؛ مرکزی: نیم دور', { size: 18, bg: '#fff', fill: C.blue, stroke: C.blue });
    var fl0 = g(lay); S(fl0, 'line', { x1: 0, x2: 0, y1: -30, y2: 30, stroke: C.red, 'stroke-width': 2.5, 'stroke-dasharray': '5 4' }); S(fl0, 'path', { d: 'M0 -18 L26 -18 L26 0 L10 0 L10 24 L0 24 Z', fill: '#74c0fc', stroke: '#1c7ed6', 'stroke-width': 2 });
    var flp = g(fl0); S(flp, 'path', { d: 'M0 -18 L26 -18 L26 0 L10 0 L10 24 L0 24 Z', fill: 'rgba(116,192,252,.7)', stroke: '#1c7ed6', 'stroke-width': 2 });
    var bye = K.card(sv, sv, 520, 64, { fill: C.teal, stroke: '#e0b04a', sw: 4 }); T(bye, 0, 2, 'خسته نباشی! آموزگارت، مهدی شریفیان', { size: 26, fill: '#fff', w: 900, raw: true });
    var bs = K.burst(sv, 22);
    var f = { r1: W(1, 'نیم دور'), r2: W(2, 'خطی بکش'), r3: W(3, 'روی خودش'), r4: W(4, 'تا می‌کنیم') };
    return function (t, P, x) {
      bd.set(x.clk);
      rows.forEach(function (r, k) { pop(r.c, 380, r.y, P(k + 1, 0, .6)); });
      pop(t1, 450, 74, P(1, .1, .6)); var a1 = P(1, f.r1, 2.2); at(z1, 130, 74); op(z1, P(1, 0, .5)); rot(z2, 180 * eio(a1), 0, 0, 130, 74); op(z2, a1 > 0 ? 1 : 0); at(zc, 130, 74); op(zc, P(1, 0, .5)); zsp.set(a1);
      pop(t2, 450, 180, P(2, .1, .6)); var u = P(2, f.r2, 1.2); th.set(u, P(2, f.r2 + .1, 1.2), [70, 196], [130, 180], [190, 164]);
      pop(t3, 450, 286, P(3, .1, .6)); var a3 = P(3, f.r3, 2.2); at(p1, 130, 286); op(p1, P(3, 0, .5)); rot(p2, 180 * eio(a3), 0, 0, 130, 286); op(p2, a3 > 0 ? 1 : 0);
      pop(t4, 450, 392, P(4, .1, .6)); at(fl0, 130, 392); op(fl0, P(4, 0, .5)); var fo = P(4, f.r4, 1.2), un = P(4, f.r4 + .15, 1.2); flipL(flp, 0, 0, 90, fo * (1 - un) || .0001); op(flp, fo > 0 && un < 1 ? 1 : 0);
      pop(bye, 380, 488, P(5, 0, .7));
      bs.set(380, 488, x.cues[5] == null ? 0 : cl((t - x.cues[5] - .2) / 1.6));
      void i;
    };
  };

  /* ═════════ روند حل: نقشهٔ قدم‌ها ═════════ */
  var EX = {
    crown: { st: [['کاغذ شفاف', 1, 'کاغذ شفاف را روی'], ['نیم دور', 2, 'یک ربع دور'], ['مقایسه', 3, 'اندازه‌ها'], ['شمردن از آ', 5, 'چهار خانه چپ'], ['خط‌کش', 6, 'با خط‌کش']] },
    hexa: { st: [['نیم دور', 1, 'نیم دور می‌چرخانیم'], ['کجا افتاد؟', 2, 'بالا و راست'], ['شمردن از آ', 3, 'پایین‌ترین رأس'], ['نتیجهٔ کتاب', 5, 'کتاب نتیجه']] },
    pairs: { st: [['روش', 1, 'روش ما'], ['پاپیون', 2, 'پاپیون'], ['مثلث‌ها', 3, 'دو مثلث صورتی'], ['شکل تی', 4, 'شبیه حرف تی'], ['فلش‌ها', 5, 'دو فلش سبز'], ['جواب', 6, 'جواب']] },
    halves: { st: [['شکل خاکستری', 1, 'شکل سمت چپ'], ['نیم دور نیمهٔ بالا', 2, 'نیم دور دور نقطه'], ['فرفره', 3, 'مثل فرفره'], ['نتیجه', 5, 'هر نیمه']] },
    flag: { st: [['سه ردیف', 1, 'سه ردیف'], ['جای قرینه', 2, 'مستطیل خالی'], ['قرمز', 3, 'ردیف قرمز'], ['سفید و سبز', 4, 'ردیف سفید'], ['امتحان', 5, 'نیم دور بچرخانیم']] },
    color1: { st: [['روش', 1, 'روش ما'], ['خانهٔ گوشه', 2, 'خانهٔ آبی گوشهٔ'], ['بقیهٔ خانه‌ها', 3, 'با همین روش'], ['امتحان', 4, 'برای امتحان']] },
    color2: { st: [['ردیف زرد', 1, 'اول ردیف زرد'], ['نارنجی‌ها', 2, 'دو خانهٔ نارنجی'], ['امتحان', 3, 'با نیم دور']] },
    color3: { st: [['ردیف کنار نقطه', 1, 'ردیف دوم'], ['ردیف بالا', 2, 'ردیف بالا'], ['امتحان', 3, 'برای امتحان']] },
    spin1: { st: [['تا کردن', 1, 'تقارن محوری'], ['نارنجی', 2, 'روی خط تا'], ['آبی‌ها', 3, 'چهار قسمت آبی'], ['نتیجه', 4, 'مثل تصویر آینه']] },
    spin2: { st: [['نارنجی روبه‌رو', 1, 'قسمت نارنجی سمت راست'], ['آبی‌ها', 2, 'هر قسمت آبی'], ['امتحان', 3, 'برای امتحان'], ['مقایسه', 4, 'کنار هم ببین']] }
  };
  TB.solve(A, EX);
  return A;
});
