/*!
 * math-film/taqaron/anim.js — پویانمایی صحنه‌های فیلم «تقارن محوری» (صفحه‌های ۱۰۳ تا ۱۰۹ ریاضی پنجم)
 * هر پرسش: تصویر رنگی تازه (img/aNN.jpg) ← صحنهٔ زنده و هم‌گام با گفتار. ابزارها: ../anim-kit.js → tools()
 * قاعده: هیچ نقطه یا عددی یکهو ظاهر نمی‌شود؛ قرینهٔ هر نقطه با «پرش خانه‌به‌خانه» تا خط و همان‌قدر آن طرف ساخته می‌شود،
 * تا کردن کاغذ با چرخیدن واقعی نیمهٔ کاغذ روی خط نشان داده می‌شود، و شکل قرینه ضلع‌به‌ضلع کشیده می‌شود.
 */
MATHFILM.anims(function (K) {
  'use strict';
  var C = K.C, g = K.g, S = K.S, T = K.T, at = K.at, op = K.op, pop = K.pop, cl = K.cl, eio = K.eio, eo = K.eo, lerp = K.lerp;
  var A = {};
  var TB = K.tools(), Wf = TB.Wf, wb = TB.wb, setT = TB.setT, fillc = TB.fillc, ch = TB.ch, lab = TB.lab, bAt = TB.bAt,
    qs = TB.qs, brace = TB.brace;

  /* ───── ابزارهای تقارن ───── */
  var GOLD = '#ffd43b';
  /* کاغذ شطرنجی با خط تقارن (o.v = ستون خط عمودی، o.h = ردیف خط افقی). نقطه‌ها روی گره‌های شطرنجی‌اند: P(ستون، ردیف) */
  function SG(sv, p, o) {
    var c = g(p), cs = o.cs, x0 = o.x0, y0 = o.y0, nc = o.nc, nr = o.nr, Wd = nc * cs, Ht = nr * cs, i;
    var paper = K.rr(c, x0 - 8, y0 - 8, Wd + 16, Ht + 16, 10, o.bg || '#fff', '#ced4da', 2); paper.setAttribute('filter', K.shadow(sv, 3));
    for (i = 0; i <= nc; i++) S(c, 'line', { x1: x0 + i * cs, x2: x0 + i * cs, y1: y0, y2: y0 + Ht, stroke: '#c5d3e6', 'stroke-width': 1.3 });
    for (i = 0; i <= nr; i++) S(c, 'line', { y1: y0 + i * cs, y2: y0 + i * cs, x1: x0, x2: x0 + Wd, stroke: '#c5d3e6', 'stroke-width': 1.3 });
    var vert = o.v != null, av = vert ? o.v : o.h;
    var axl = S(c, 'line', { stroke: C.red, 'stroke-width': 4.5, 'stroke-dasharray': '12 8', 'stroke-linecap': 'round' }); op(axl, 0);
    function P(q, r) { return [x0 + q * cs, y0 + r * cs]; }
    function M(q, r) { return vert ? [2 * av - q, r] : [q, 2 * av - r]; }
    return { g: c, P: P, M: M, cs: cs, vert: vert, av: av, x0: x0, y0: y0, W: Wd, H: Ht, ax: vert ? x0 + av * cs : y0 + av * cs,
      PP: function (pts) { return pts.map(function (q) { return P(q[0], q[1]); }); },
      MP: function (pts) { return pts.map(function (q) { var m = M(q[0], q[1]); return P(m[0], m[1]); }); },
      axis: function (a) {
        if (a <= 0) { op(axl, 0); return; } op(axl, 1); var e = eio(a);
        if (vert) { var X = x0 + av * cs; axl.setAttribute('x1', X); axl.setAttribute('x2', X); axl.setAttribute('y1', y0 - 16); axl.setAttribute('y2', (y0 - 16 + e * (Ht + 32)).toFixed(1)); }
        else { var Y = y0 + av * cs; axl.setAttribute('y1', Y); axl.setAttribute('y2', Y); axl.setAttribute('x1', x0 - 16); axl.setAttribute('x2', (x0 - 16 + e * (Wd + 32)).toFixed(1)); }
      } };
  }
  /* نقطهٔ نام‌دار */
  function dot(p, lbl, col, dx, dy) {
    var c = g(p); S(c, 'circle', { r: 8, fill: col || C.blue, stroke: '#fff', 'stroke-width': 2.5 });
    if (lbl) T(c, dx == null ? 18 : dx, dy == null ? -17 : dy, lbl, { size: 20, w: 900, fill: col || C.blue, stroke: '#fff', sw: 5, raw: true });
    op(c, 0); return c;
  }
  /* شمردن خانه‌ها: n پرش کوچک از (x1،y1) تا (x2،y2) با شمارهٔ هر پرش و یک انگشت زرد که می‌پرد */
  function hops(sv, p, col, sm) {
    var c = g(p), arcs = [], nums = [], R = sm ? 7 : 10.5, i;
    for (i = 0; i < 12; i++) {
      arcs.push(S(c, 'path', { fill: 'none', stroke: col || C.orange, 'stroke-width': sm ? 2.2 : 3.2, 'stroke-linecap': 'round' }));
      var b = g(c); S(b, 'circle', { r: R, fill: col || C.orange, stroke: '#fff', 'stroke-width': 1.5 }); b.t = T(b, 0, 1, '', { size: sm ? 10 : 14, fill: '#fff', w: 900, ltr: true }); nums.push(b);
    }
    var fing = S(c, 'circle', { r: sm ? 4.5 : 7, fill: GOLD, stroke: '#f08c00', 'stroke-width': 2 });
    return { g: c, set: function (a, x1, y1, x2, y2, n, n0, side, fd) {
      if (a <= 0 || !n) { op(c, 0); return; } op(c, fd == null ? 1 : fd);
      var u = a * n, dx = (x2 - x1) / n, dy = (y2 - y1) / n, L = Math.hypot(dx, dy) || 1, nx = -dy / L * (side || -1), ny = dx / L * (side || -1), fx = x1, fy = y1;
      for (var k = 0; k < 12; k++) {
        var q = k < n ? cl(u - k) : 0, Ar = arcs[k], B = nums[k];
        if (q <= 0) { op(Ar, 0); op(B, 0); continue; }
        var ax = x1 + dx * k, ay = y1 + dy * k, bx = ax + dx, by = ay + dy, hx = ax + dx / 2 + nx * L * .6, hy = ay + dy / 2 + ny * L * .6;
        var q1x = lerp(ax, hx, q), q1y = lerp(ay, hy, q), ex = lerp(q1x, lerp(hx, bx, q), q), ey = lerp(q1y, lerp(hy, by, q), q);
        Ar.setAttribute('d', 'M' + ax.toFixed(1) + ' ' + ay.toFixed(1) + ' Q' + q1x.toFixed(1) + ' ' + q1y.toFixed(1) + ' ' + ex.toFixed(1) + ' ' + ey.toFixed(1)); op(Ar, 1);
        setT(B.t, String(n0 + k + 1)); pop(B, ax + dx / 2 + nx * L * .3 + nx * (R + 4), ay + dy / 2 + ny * L * .3 + ny * (R + 4), cl((q - .45) * 2.2), 1);
        if (q < 1 || k === Math.min(n, Math.ceil(u)) - 1) { fx = ex; fy = ey; }
      }
      at(fing, fx, fy); op(fing, a < 1 ? 1 : 0);
    } };
  }
  /* قرینهٔ یک رأس: پرش‌ها تا خط (a1)، همان‌قدر آن طرف (a2)، و نقطهٔ قرینه */
  function mir(sv, p, G, q, r, col, lbl, sm) {
    var m = G.M(q, r), A0 = G.P(q, r), B0 = G.P(m[0], m[1]), X = G.vert ? [G.ax, A0[1]] : [A0[0], G.ax];
    var n = Math.round(Math.abs(G.vert ? G.av - q : G.av - r)), side = G.vert ? (X[0] > A0[0] ? -1 : 1) : (X[1] > A0[1] ? -1 : 1);
    var h1 = hops(sv, p, col, sm), h2 = hops(sv, p, col, sm), d = dot(p, lbl, col, lbl && G.vert ? 18 : null);
    return { d: d, P: B0, A: A0, n: n, set: function (a1, a2, fd) {
      fd = fd == null ? 1 : fd;
      h1.set(a1, A0[0], A0[1], X[0], X[1], n, 0, side, fd); h2.set(a2, X[0], X[1], B0[0], B0[1], n, 0, side, fd);
      pop(d, B0[0], B0[1], n ? cl((a2 - .8) / .2) : cl(a1 * 3));
    } };
  }
  /* چندضلعی که ضلع‌به‌ضلع کشیده می‌شود و بعد رنگ می‌گیرد */
  function poly(p, pts, col, fill, w) {
    var c = g(p), d = 'M' + pts.map(function (q) { return q[0].toFixed(1) + ' ' + q[1].toFixed(1); }).join(' L') + ' Z';
    var f = S(c, 'path', { d: d, fill: fill || 'none', stroke: 'none' }), s = S(c, 'path', { d: d, fill: 'none', stroke: col, 'stroke-width': w || 4, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' });
    var len = 0; for (var i = 0; i < pts.length; i++) { var a = pts[i], b = pts[(i + 1) % pts.length]; len += Math.hypot(b[0] - a[0], b[1] - a[1]); }
    s.setAttribute('stroke-dasharray', len.toFixed(1));
    return { g: c, f: f, s: s, set: function (aS, aF) { s.setAttribute('stroke-dashoffset', (len * (1 - cl(aS))).toFixed(1)); op(s, aS > 0 ? 1 : 0); op(f, aF == null ? (aS >= 1 ? 1 : 0) : aF); } };
  }
  /* پاره‌خطی که از سر اول تا سر دوم کشیده می‌شود */
  function ln(p, col, w, dash) { var e = S(p, 'line', { stroke: col || C.ink, 'stroke-width': w || 4, 'stroke-linecap': 'round', 'stroke-dasharray': dash || null }); op(e, 0); return e; }
  function lnSet(e, a, x1, y1, x2, y2) { if (a <= 0) { op(e, 0); return; } op(e, 1); var u = eio(a); e.setAttribute('x1', x1); e.setAttribute('y1', y1); e.setAttribute('x2', lerp(x1, x2, u).toFixed(1)); e.setAttribute('y2', lerp(y1, y2, u).toFixed(1)); }
  /* تا کردن: گروه el روی خط (عمودی در x=ax یا افقی در y=ax) می‌چرخد؛ u=۱ یعنی کاملاً آن طرف خط */
  function flip(el, ax, vert, u) {
    var k = Math.cos(Math.PI * cl(u));
    el.setAttribute('transform', vert ? 'translate(' + ax + ' 0) scale(' + (Math.abs(k) < .01 ? .01 : k).toFixed(3) + ' 1) translate(' + (-ax) + ' 0)' : 'translate(0 ' + ax + ') scale(1 ' + (Math.abs(k) < .01 ? .01 : k).toFixed(3) + ') translate(0 ' + (-ax) + ')');
    op(el, u > 0 ? 1 : 0);
  }
  /* پیکان دوسر برای فاصله‌ها */
  function dbl(sv, p, col, txt) {
    var c = g(p), l = S(c, 'line', { stroke: col, 'stroke-width': 3.5, 'stroke-linecap': 'round' }), h1 = S(c, 'path', { d: 'M-9 -6 L1 0 L-9 6 Z', fill: col }), h2 = S(c, 'path', { d: 'M-9 -6 L1 0 L-9 6 Z', fill: col });
    var lb = txt ? lab(sv, c, txt, { size: 15, bg: '#fff', fill: col, stroke: col }) : null; op(c, 0);
    return { g: c, lb: lb, set: function (a, x1, y1, x2, y2, lx, ly, o) {
      if (a <= 0 || o === 0) { op(c, 0); return; } op(c, o == null ? 1 : o); var e = eio(a), mx = (x1 + x2) / 2, my = (y1 + y2) / 2, ax = lerp(mx, x1, e), ay = lerp(my, y1, e), bx = lerp(mx, x2, e), by = lerp(my, y2, e);
      l.setAttribute('x1', ax); l.setAttribute('y1', ay); l.setAttribute('x2', bx); l.setAttribute('y2', by);
      var ang = Math.atan2(by - ay, bx - ax) * 180 / Math.PI; at(h2, bx, by, 1, ang); at(h1, ax, ay, 1, ang + 180);
      if (lb) pop(lb, lx == null ? mx : lx, ly == null ? my - 20 : ly, cl((a - .5) * 2), 1);
    } };
  }
  function tick(p, s) { return K.check(p, s || .8); }
  function cross(p, s) {
    var c = g(p); S(c, 'circle', { r: 20 * (s || 1), fill: C.red });
    S(c, 'path', { d: 'M-8 -8 L8 8 M8 -8 L-8 8', stroke: '#fff', 'stroke-width': 5, 'stroke-linecap': 'round', transform: s ? 'scale(' + s + ')' : null });
    return c;
  }
  function glow(u) { return u > 0 && u < 1 ? Math.sin(u * Math.PI) : 0; }
  /* «؟» لحظهٔ فکر کردن */
  function think(sv, L) { var q = K.qmark(sv, L); return function (x, sh, k0, X, Y) { pop(q, X || 380, Y || 300, (x.wait && x.k <= (k0 || 0) ? 1 : 0) * sh); }; }
  /* نیم‌قلب (سمت راست خط x=0) */
  var HEART = 'M0 -14 C8 -34 44 -30 42 -2 C40 20 16 34 0 48 Z';
  function mirPath(d) { return d.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, function (m, a, b) { return (-parseFloat(a)) + ' ' + b; }); }

  /* ───────── شروع فیلم: کارت درس ───────── */
  A.intro = function (sv, cx) {
    var W = Wf(cx), bd = K.board(sv), art = K.art(sv, cx.art);
    var rib = g(sv); K.rr(rib, -210, -40, 420, 80, 40, C.teal); T(rib, 0, 2, 'تقارن محوری', { size: 44, fill: '#fff', w: 900 });
    var chp = g(sv); K.rr(chp, -255, -22, 510, 44, 22, '#ffd43b'); T(chp, 0, 1, 'ریاضی پنجم · فصل ۴ · صفحه‌های ۱۰۳ تا ۱۰۹', { size: 20, fill: '#5c3d00', w: 900 });
    /* کارت ۱: تا کردن کاغذ */
    var c1 = K.card(sv, sv, 200, 190, { fill: '#fff4e6', stroke: '#ffa94d' }); T(c1, 0, -72, 'تا کردن', { size: 24, w: 900, fill: C.orange });
    K.rr(c1, -62, -50, 124, 112, 6, '#fff', '#ced4da', 2);
    var imp = S(c1, 'path', { d: mirPath(HEART), fill: '#f783ac', transform: 'translate(0 2)' }); S(c1, 'path', { d: HEART, fill: C.pink, transform: 'translate(0 2)' });
    S(c1, 'line', { x1: 0, x2: 0, y1: -56, y2: 68, stroke: C.red, 'stroke-width': 3, 'stroke-dasharray': '7 5' });
    var flap = g(c1); K.rr(flap, 0, -50, 62, 112, 6, '#fff8e1', '#ced4da', 1.5); S(flap, 'path', { d: HEART, fill: '#f783ac', transform: 'translate(0 2)' });
    /* کارت ۲: شمردن خانه‌ها */
    var c2 = K.card(sv, sv, 200, 190, { fill: '#e7f5ff', stroke: '#74c0fc' }); T(c2, 0, -72, 'شمردن خانه‌ها', { size: 22, w: 900, fill: C.blue });
    var mg = SG(sv, c2, { x0: -72, y0: -32, cs: 24, nc: 6, nr: 3, v: 3 });
    var md = mir(sv, c2, mg, 0, 2, C.blue, null, true), d0 = dot(c2, null, C.blue);
    /* کارت ۳: گونیا و خط‌کش */
    var c3 = K.card(sv, sv, 200, 190, { fill: '#ebfbee', stroke: '#69db7c' }); T(c3, 0, -72, 'گونیا و خط‌کش', { size: 22, w: 900, fill: C.green });
    var rul = g(c3); K.rr(rul, -78, 34, 156, 22, 4, '#ffe8a3', '#e0b04a', 2); for (var i = 0; i < 14; i++) S(rul, 'line', { x1: -72 + i * 11, x2: -72 + i * 11, y1: 34, y2: i % 2 ? 41 : 46, stroke: '#7a4b00', 'stroke-width': 1.5 });
    var sq = S(c3, 'path', { d: 'M0 0 L0 -78 L44 0 Z', fill: 'rgba(116,192,252,.55)', stroke: '#1c7ed6', 'stroke-width': 2 });
    var pl = ln(c3, C.green, 3, '6 5'), pd = dot(c3, null, C.green);
    var boy = K.kid(sv, sv, 150, 300, { s: .85, shirt: '#2f9e44' }), girl = K.kid(sv, sv, 610, 300, { s: .85, girl: true, shirt: '#1c7ed6', ph: 1.3 });
    var note = K.card(sv, sv, 330, 120, { fill: '#fff9db', stroke: '#fab005' });
    T(note, 0, -22, 'اول خودت فکر کن', { size: 26, w: 900, raw: true }); T(note, 0, 26, 'جوابت را بنویس، بعد «ادامه»', { size: 24, fill: C.green, w: 900, raw: true });
    var bs = K.burst(sv, 18);
    var fF = W(1, 'تا کردن کاغذ'), fC = W(1, 'شمردن خانه‌های'), fR = W(1, 'گونیا و خط‌کش'), fNow = W(1, 'خط تقارن چیست');
    return function (t, P, x) {
      bd.set(x.clk);
      var sh = P(1, 0, 1.1); art.set(1 - sh, t);
      pop(rib, 380, 372, P(0, .1, .8) * (1 - sh)); pop(chp, 380, 436, P(0, .3, .7) * (1 - sh));
      var out = 1 - P(2, 0, .8), pul = P(1, fNow, .5) * (1 - P(1, fNow + .12, .5));
      pop(c1, 610, 250, P(1, fF - .03, .7) * out * (1 + .06 * pul)); pop(c2, 380, 250, P(1, fC - .03, .7) * out * (1 + .06 * pul)); pop(c3, 150, 250, P(1, fR - .03, .7) * out * (1 + .06 * pul));
      /* کاغذ تا می‌شود، نیم‌قلب روی آن طرف می‌افتد و جایش می‌ماند */
      var fo = P(1, fF, 1.3), un = P(1, fF + .1, 1.3); flip(flap, 0, true, fo * (1 - un)); op(imp, un);
      pop(d0, mg.P(0, 2)[0], mg.P(0, 2)[1], P(1, fC - .02, .4)); mg.axis(P(1, fC - .02, .6));
      md.set(P(1, fC, 1.2), P(1, fC + .06, 1.2));
      var sl = P(1, fR, 1.2); at(sq, lerp(-70, 0, sl), 34); lnSet(pl, P(1, fR + .06, .8), 0, 34, 0, -36); pop(pd, 0, -36, P(1, fR + .1, .4));
      var k2 = P(2, 0, .8);
      op(boy.g, k2); op(girl.g, k2); boy.set(x.clk, { arm: 140 + Math.sin(x.clk * 5) * 18 }); girl.set(x.clk, { arm2: -140 + Math.sin(x.clk * 5 + 1) * 18 });
      pop(note, 380, 300, P(2, .25, .7));
      bAt(bs, 380, 250, t, x, 1, fNow);
    };
  };

  /* ───────── ص۱۰۳: تقارن در هنر ایرانی — نمای بنا و گل کاشی ───────── */
  function facadeHalf(p, s) {
    var c = g(p), X = 300;
    function x(d) { return X + s * d; }
    S(c, 'path', { d: 'M' + X + ' 160 L' + x(195) + ' 160 L' + x(195) + ' 420 L' + X + ' 420 Z', fill: '#f3d9a4', stroke: '#c9a26b', 'stroke-width': 2 });
    S(c, 'path', { d: 'M' + X + ' 146 L' + x(203) + ' 146 L' + x(203) + ' 162 L' + X + ' 162 Z', fill: '#1971c2' });
    S(c, 'path', { d: 'M' + X + ' 420 L' + x(72) + ' 420 L' + x(72) + ' 262 Q' + x(72) + ' 196 ' + X + ' 172 Z', fill: '#1864ab' });
    S(c, 'path', { d: 'M' + X + ' 420 L' + x(46) + ' 420 L' + x(46) + ' 278 Q' + x(46) + ' 228 ' + X + ' 210 Z', fill: '#0b2e55' });
    S(c, 'circle', { cx: x(130), cy: 178, r: 9, fill: '#e0b04a' });
    var wins = [];
    [110, 162].forEach(function (d) {
      [192, 300].forEach(function (y) {
        var xx = x(d);
        wins.push(S(c, 'path', { d: 'M' + (xx - 15) + ' ' + (y + 62) + ' L' + (xx - 15) + ' ' + (y + 15) + ' Q' + (xx - 15) + ' ' + y + ' ' + xx + ' ' + (y - 2) + ' Q' + (xx + 15) + ' ' + y + ' ' + (xx + 15) + ' ' + (y + 15) + ' L' + (xx + 15) + ' ' + (y + 62) + ' Z', fill: '#74c0fc', stroke: '#1864ab', 'stroke-width': 2.5 }));
      });
    });
    S(c, 'path', { d: 'M' + X + ' 422 L' + x(200) + ' 422 L' + x(200) + ' 442 L' + X + ' 442 Z', fill: '#a5d8ff' });
    c.wins = wins; return c;
  }
  function rosette(p) {
    var c = g(p), i;
    S(c, 'circle', { r: 92, fill: '#0b7285', stroke: '#e0b04a', 'stroke-width': 4 });
    for (i = 0; i < 8; i++) S(c, 'ellipse', { cx: 0, cy: -48, rx: 15, ry: 34, fill: i % 2 ? '#ffd43b' : '#ffa8a8', stroke: '#fff', 'stroke-width': 2, transform: 'rotate(' + i * 45 + ')' });
    for (i = 0; i < 8; i++) S(c, 'circle', { cx: 0, cy: -80, r: 6, fill: '#fff', transform: 'rotate(' + (i * 45 + 22.5) + ')' });
    S(c, 'circle', { r: 18, fill: '#e0b04a', stroke: '#fff', 'stroke-width': 3 });
    return c;
  }
  A.art = function (sv, cx) {
    var W = Wf(cx), Q = qs(sv, cx, { chips: [['تقارن', 0, W(0, 'تقارن،'), '#fff0f6', C.pink], ['نظم و هماهنگی', 0, W(0, 'نظم و'), '#e7f5ff', C.blue], ['هنر ایرانی', 0, W(0, 'هنر ایرانی'), '#ebfbee', C.green]], gap: 210 }), L = Q.layer;
    var left = facadeHalf(L, -1), right = facadeHalf(L, 1);
    var axl = ln(L, C.red, 5, '13 8');
    var hw = [], i; for (i = 0; i < 2; i++) { var r0 = K.rr(L, 0, 0, 44, 80, 12, 'none', GOLD, 5); op(r0, 0); hw.push(r0); }
    var dA = dbl(sv, L, C.orange), dB = dbl(sv, L, C.orange), eqc = lab(sv, L, 'هم‌فاصله', { size: 16, bg: '#fff4e6', fill: C.orange });
    var flapG = g(L); K.rr(flapG, 300, 140, 205, 306, 6, 'rgba(255,248,225,.75)'); facadeHalf(flapG, 1);
    var spark = []; for (i = 0; i < 4; i++) { var s0 = S(L, 'circle', { r: 26, fill: 'none', stroke: GOLD, 'stroke-width': 5 }); op(s0, 0); spark.push(s0); }
    var ros = rosette(L), rl = [0, 1, 2, 3].map(function () { return ln(L, C.red, 4, '10 7'); });
    var nR = lab(sv, L, 'چند خط تقارن', { size: 17, bg: '#fff', fill: C.red, stroke: '#ffa8a8' });
    var def = K.card(sv, L, 600, 54, { fill: '#fff9db', stroke: '#fab005' }); T(def, 0, 1, 'خط تقارن: اگر شکل را از روی آن تا کنیم، دو نیمه روی هم می‌افتند', { size: 19, w: 900, fill: '#5c3d00' });
    var thk = think(sv, L), bs = K.burst(L, 16);
    var f = { ax: W(1, 'خط عمودی'), win: W(1, 'هر پنجره'), dist: W(1, 'به همان فاصله'), fold: W(2, 'تا کنیم'), land: W(2, 'روی هم قرار'), ros: W(3, 'کاشی‌کاری'), many: W(3, 'حتی چند خط'), def: W(4, 'خط تقارن می‌گوییم'), art: W(4, 'هنرمندان') };
    var WP = [[300 + 162, 192], [300 - 162, 192]];
    return function (t, P, x) {
      var sh = Q.draw(t, P, x);
      lnSet(axl, P(1, f.ax, 1.1), 300, 118, 300, 470);
      var hg = P(1, f.win, .6) * (1 - P(2, 0, .5));
      hw.forEach(function (r0, k) { r0.setAttribute('x', WP[k][0] - 22); r0.setAttribute('y', WP[k][1] - 12); op(r0, k ? P(1, f.win + .06, .5) * hg : hg); });
      var dd = P(1, f.dist, .9), dOut = 1 - P(2, 0, .5);
      dA.set(dd * dOut, 300, 284, 462, 284); dB.set(dd * dOut, 300, 284, 138, 284); pop(eqc, 300, 258, P(1, f.dist + .05, .5) * dOut);
      /* تا کردن: نیمهٔ راست روی نیمهٔ چپ می‌چرخد، پنجره‌ها روی هم می‌افتند و برمی‌گردد */
      var fo = P(2, f.fold, 1.5), un = P(3, 0, 1.2); flip(flapG, 300, true, fo * (1 - un));
      var lnd = P(2, f.land, .9);
      spark.forEach(function (s0, k) { var w = left.wins[k]; var bb = [[138, 222], [138, 330], [190, 222], [190, 330]][k]; s0.setAttribute('cx', bb[0]); s0.setAttribute('cy', bb[1]); s0.setAttribute('r', 22 + 14 * lnd); op(s0, glow(lnd)); });
      /* گل کاشی سقف با چند خط تقارن */
      var ra = P(3, f.ros, .8); pop(ros, 635, 290, ra * .95);
      rl.forEach(function (l, k) { var an = [90, 0, 45, 135][k] * Math.PI / 180, a = P(3, f.many + k * .07, .7), R = 112; lnSet(l, a, 635 - Math.cos(an) * R, 290 - Math.sin(an) * R, 635 + Math.cos(an) * R, 290 + Math.sin(an) * R); });
      pop(nR, 635, 418, P(3, f.many + .2, .6));
      pop(def, 380, 488, P(4, f.def, .7));
      thk(x, sh, 0, 640, 140);
      bAt(bs, 300, 300, t, x, 2, f.land);
    };
  };

  /* ───────── ص۱۰۴: برگ و خط تقارن ───────── */
  function leafHalf(p, s, col, edge) {
    var c = g(p), X = 300; function x(d) { return X + s * d; }
    S(c, 'path', { d: 'M' + X + ' 108 C' + x(84) + ' 158 ' + x(126) + ' 262 ' + x(62) + ' 362 C' + x(42) + ' 396 ' + x(20) + ' 416 ' + X + ' 432 Z', fill: col || '#69db7c', stroke: edge || '#2b8a3e', 'stroke-width': 3, 'stroke-linejoin': 'round' });
    [[170, 70, 140], [240, 92, 205], [310, 80, 280], [370, 46, 345]].forEach(function (v) { S(c, 'path', { d: 'M' + X + ' ' + v[0] + ' Q' + x(v[1] * .5) + ' ' + (v[0] - 6) + ' ' + x(v[1]) + ' ' + v[2], fill: 'none', stroke: '#2f9e44', 'stroke-width': 2.5, 'stroke-linecap': 'round' }); });
    return c;
  }
  function icon(p, k) {
    var c = g(p);
    if (k === 0) { /* پروانه */
      [-1, 1].forEach(function (s) { S(c, 'path', { d: 'M0 -4 C' + s * 30 + ' -40 ' + s * 44 + ' -10 ' + s * 30 + ' 6 C' + s * 40 + ' 20 ' + s * 20 + ' 34 0 10 Z', fill: s < 0 ? '#9775fa' : '#9775fa', stroke: '#5f3dc4', 'stroke-width': 2 }); S(c, 'circle', { cx: s * 22, cy: -10, r: 5, fill: '#ffd43b' }); });
      K.rr(c, -3, -18, 6, 36, 3, '#343a40');
    } else if (k === 1) { /* صورت */
      S(c, 'circle', { r: 30, fill: '#f6c79f', stroke: '#c08a5b', 'stroke-width': 2 }); S(c, 'circle', { cx: -11, cy: -6, r: 4, fill: '#343a40' }); S(c, 'circle', { cx: 11, cy: -6, r: 4, fill: '#343a40' });
      S(c, 'path', { d: 'M-12 11 Q0 21 12 11', fill: 'none', stroke: '#a61e4d', 'stroke-width': 3, 'stroke-linecap': 'round' }); S(c, 'path', { d: 'M0 -2 L-3 6 L3 6', fill: 'none', stroke: '#c08a5b', 'stroke-width': 2 });
    } else if (k === 2) { /* در */
      K.rr(c, -24, -36, 48, 72, 4, '#b5651d', '#7f4310', 2.5); K.rr(c, -17, -29, 14, 26, 2, '#d9a066'); K.rr(c, 3, -29, 14, 26, 2, '#d9a066'); K.rr(c, -17, 3, 14, 26, 2, '#d9a066'); K.rr(c, 3, 3, 14, 26, 2, '#d9a066');
    } else if (k === 3) { /* تخته */
      K.rr(c, -38, -26, 76, 52, 4, '#2b8a3e', '#7f4310', 5); S(c, 'line', { x1: -20, x2: 20, y1: 34, y2: 34, stroke: '#7f4310', 'stroke-width': 4 });
    } else { /* کتاب باز */
      S(c, 'path', { d: 'M0 -18 Q-20 -28 -40 -20 L-40 22 Q-20 14 0 24 Z', fill: '#fff', stroke: '#1c7ed6', 'stroke-width': 2.5 }); S(c, 'path', { d: 'M0 -18 Q20 -28 40 -20 L40 22 Q20 14 0 24 Z', fill: '#fff', stroke: '#1c7ed6', 'stroke-width': 2.5 });
      [-8, 0, 8].forEach(function (y) { S(c, 'line', { x1: -32, x2: -8, y1: y, y2: y + 1, stroke: '#a5d8ff', 'stroke-width': 2 }); S(c, 'line', { x1: 8, x2: 32, y1: y + 1, y2: y, stroke: '#a5d8ff', 'stroke-width': 2 }); });
    }
    var axl = S(c, 'line', { x1: 0, x2: 0, y1: -44, y2: 44, stroke: C.red, 'stroke-width': 3, 'stroke-dasharray': '6 4' }); c.ax = axl; return c;
  }
  A.leaf = function (sv, cx) {
    var W = Wf(cx), Q = qs(sv, cx, { chips: [['خط تقارن', 0, W(0, 'خط قرمز'), '#fff5f5', C.red], ['قسمت چپ و راست', 0, W(0, 'قسمت چپ'), '#ebfbee', C.green]], gap: 230 }), L = Q.layer;
    var lf = g(L); leafHalf(lf, -1); leafHalf(lf, 1); S(lf, 'line', { x1: 300, x2: 300, y1: 432, y2: 476, stroke: '#8d6e63', 'stroke-width': 6, 'stroke-linecap': 'round' });
    var axl = ln(L, C.red, 5, '13 8');
    var flapG = g(L); leafHalf(flapG, 1, '#b2f2bb', '#2f9e44');
    var axT = lab(sv, L, 'خط تقارن', { size: 18, bg: C.red, fill: '#fff' }), qL = lab(sv, L, 'قرینه', { size: 18, bg: '#fff', fill: C.green, stroke: '#69db7c' }), qR = lab(sv, L, 'قرینه', { size: 18, bg: '#fff', fill: C.green, stroke: '#69db7c' });
    var PR = [[370, 196], [392, 282], [340, 372]], pr = PR.map(function (q, k) { var col = [C.orange, C.blue, C.violet][k]; return { a: dot(L, null, col), b: dot(L, null, col), l: ln(L, col, 3, '6 5'), d1: dbl(sv, L, col), d2: dbl(sv, L, col) }; });
    var hint = lab(sv, L, 'هم‌ارتفاع و هم‌فاصله از خط', { size: 18, bg: '#fff4e6', fill: C.orange });
    var ics = [0, 1, 2, 3, 4].map(function (k) { return icon(L, k); }), IP = [[600, 150], [700, 150], [600, 275], [700, 275], [650, 395]];
    var IN = ['بال‌های پروانه', 'صورت ما', 'در و پنجره', 'تخته', 'کتابِ باز'];
    /* آزمایش تا کردن: قلب (دارد) و پرچم (ندارد) */
    var tH = g(L); S(tH, 'path', { d: HEART, fill: C.pink, transform: 'scale(1.7)' }); S(tH, 'path', { d: mirPath(HEART), fill: C.pink, transform: 'scale(1.7)' });
    var tHf = g(tH); S(tHf, 'path', { d: HEART, fill: '#f783ac', stroke: '#fff', 'stroke-width': 1, transform: 'scale(1.7)' });
    var tHa = S(tH, 'line', { x1: 0, x2: 0, y1: -70, y2: 96, stroke: C.red, 'stroke-width': 3.5, 'stroke-dasharray': '8 5' });
    var FLAG = 'M0 -50 L60 -50 L30 -10 L60 30 L0 30 Z', FLAGL = 'M0 -50 L-30 -50 L-30 60 L0 60 Z';
    var tF = g(L); S(tF, 'path', { d: FLAGL, fill: C.blue }); S(tF, 'path', { d: FLAG, fill: C.blue });
    var tFf = g(tF); S(tFf, 'path', { d: FLAG, fill: 'rgba(116,192,252,.85)', stroke: '#fff', 'stroke-width': 1.5 });
    S(tF, 'line', { x1: 0, x2: 0, y1: -66, y2: 76, stroke: C.red, 'stroke-width': 3.5, 'stroke-dasharray': '8 5' });
    var okH = tick(L, .9), noF = cross(L, .9), yes = lab(sv, L, 'خط تقارن دارد', { size: 17, bg: '#ebfbee', fill: C.green }), no = lab(sv, L, 'خط تقارن ندارد', { size: 17, bg: '#fff5f5', fill: C.red });
    var thk = think(sv, L), bs = K.burst(L, 16);
    var f = { ax: W(0, 'خط قرمز'), fold: W(0, 'تا کنیم'), on: W(0, 'روی هم قرار'), name: W(1, 'خط تقارن می‌گویند'), qr: W(1, 'قرینهٔ یکدیگرند'), pt: W(2, 'هر نقطه از'), eq: W(2, 'هم‌ارتفاع‌اند'), ic: [W(3, 'بال‌های'), W(3, 'صورت ما'), W(3, 'در و پنجره'), W(3, 'تخته'), W(3, 'کتابِ باز')], test: W(4, 'راه آزمایش'), yes: W(4, 'آن شکل خط تقارن دارد'), no: W(4, 'اگر نشود') };
    return function (t, P, x) {
      var sh = Q.draw(t, P, x), o4 = 1 - P(4, 0, .6);
      op(lf, o4 * .999 + .001 * 0); lnSet(axl, P(0, f.ax, 1) * o4, 300, 92, 300, 486);
      var fo = P(0, f.fold, 1.4), un = P(1, 0, 1.2); flip(flapG, 300, true, fo * (1 - un) * o4);
      pop(axT, 300, 498, P(1, f.name, .6) * (1 - P(2, 0, .5)));
      pop(qL, 225, 250, P(1, f.qr, .6) * (1 - P(2, 0, .5))); pop(qR, 375, 250, P(1, f.qr + .03, .6) * (1 - P(2, 0, .5)));
      pr.forEach(function (o, k) {
        var a = P(2, f.pt + k * .1, .5), b = P(2, f.pt + .05 + k * .1, 1.1), q = PR[k], m = [600 - q[0], q[1]], out = 1 - P(3, 0, .5);
        pop(o.a, q[0], q[1], a * out); lnSet(o.l, b * out, q[0], q[1], m[0], m[1]); pop(o.b, m[0], m[1], cl((b - .8) / .2) * out);
        var e = P(2, f.eq + k * .04, .7) * out; o.d1.set(e, 300, q[1] + 14, q[0], q[1] + 14); o.d2.set(e, 300, q[1] + 14, m[0], m[1] + 14);
      });
      pop(hint, 300, 498, P(2, f.eq, .6) * (1 - P(3, 0, .5)));
      ics.forEach(function (c, k) { var a = P(3, f.ic[k], .6); pop(c, IP[k][0], IP[k][1], a * o4); c.ax.setAttribute('opacity', P(3, f.ic[k] + .05, .5)); });
      /* آزمایش */
      var ta = P(4, f.test, .7); pop(tH, 230, 270, ta); pop(tF, 520, 270, ta);
      var fh = P(4, f.yes - .06, 1.3); flip(tHf, 0, true, fh); var ff = P(4, f.no - .14, 1.3); flip(tFf, 0, true, ff);
      pop(okH, 230, 430, P(4, f.yes + .02, .5)); pop(yes, 230, 485, P(4, f.yes + .04, .5));
      pop(noF, 520, 430, P(4, f.no, .5)); pop(no, 520, 485, P(4, f.no + .02, .5));
      thk(x, sh, 1, 600, 300);
      bAt(bs, 300, 270, t, x, 0, f.on);
    };
  };

  /* ───────── فعالیت ۱: دو روش برای قرینهٔ نقطه — تا کردن و شمردن ───────── */
  A.twoways = function (sv, cx) {
    var W = Wf(cx), Q = qs(sv, cx, { chips: [['قرینهٔ نقطهٔ آ', 0, W(0, 'قرینهٔ نقطهٔ'), '#e7f5ff', C.blue], ['دو روش', 0, W(0, 'دو روش'), '#fff4e6', C.orange]], gap: 230 }), L = Q.layer;
    var G = SG(sv, L, { x0: 130, y0: 100, cs: 50, nc: 10, nr: 4, v: 5 });
    var pA = G.P(2, 2), pM = G.P(8, 2);
    var dA = dot(L, 'آ', C.blue);
    var flapG = g(L); K.rr(flapG, 130, 92, 250, 216, 6, 'rgba(255,244,214,.88)', '#e0b04a', 2); S(flapG, 'circle', { cx: pA[0], cy: pA[1], r: 8, fill: C.blue });
    var ring = S(L, 'circle', { r: 15, fill: 'none', stroke: C.orange, 'stroke-width': 4 }); op(ring, 0);
    var h1 = hops(sv, L, C.green), h2 = hops(sv, L, C.green), dM = dot(L, 'آ′', C.green, 22);
    var cA = K.card(sv, L, 300, 96, { fill: '#fff4e6', stroke: '#ffa94d' }); T(cA, 0, -24, 'روش محمدمهدی: تا کردن', { size: 19, w: 900, fill: C.orange });
    var tA = T(cA, 0, 16, 'معنی قرینه را با دست نشان می‌دهد', { size: 16, w: 800, fill: '#5c3d00' });
    var cB = K.card(sv, L, 300, 96, { fill: '#ebfbee', stroke: '#69db7c' }); T(cB, 0, -24, 'روش علی: شمردن خانه‌ها', { size: 19, w: 900, fill: C.green });
    var tB = T(cB, 0, 16, 'دقیق‌تر و سریع‌تر، بدون چروک', { size: 16, w: 800, fill: '#1b5e20' });
    var same = lab(sv, L, 'شمردن = تا کردن، بدون تا کردن کاغذ', { size: 18, bg: '#fff9db', fill: '#7a4b00' });
    var bL = brace(L, C.violet), bR = brace(L, C.violet), b3a = lab(sv, L, '3 خانه', { size: 15, bg: '#f3f0ff', fill: C.violet }), b3b = lab(sv, L, '3 خانه', { size: 15, bg: '#f3f0ff', fill: C.violet });
    var seg = ln(L, C.violet, 3, '7 5'), ra = S(L, 'path', { d: 'M380 196 L394 196 L394 210', fill: 'none', stroke: C.violet, 'stroke-width': 3 }); op(ra, 0);
    var perp = lab(sv, L, 'عمود بر خط', { size: 15, bg: '#f3f0ff', fill: C.violet });
    var thk = think(sv, L), bs = K.burst(L, 16);
    var f = { a: W(0, 'نقطهٔ آ'), fold: W(1, 'تا کرد'), land: W(1, 'نیمهٔ دیگر'), mark: W(1, 'علامت زد'), c1: W(2, 'یک، دو، سه'), c2: W(3, 'یک، دو، سه'), same: W(5, 'یک نقطه رسیدند'), fold2: W(5, 'در تا کردن هم'), diff: W(6, 'تا کردن، معنی'), diff2: W(6, 'شمردن روی'), r1: W(7, 'به یک فاصله'), r2: W(7, 'عمود است') };
    return function (t, P, x) {
      var sh = Q.draw(t, P, x);
      G.axis(P(0, f.a - .05, 1)); pop(dA, pA[0], pA[1], P(0, f.a, .5));
      /* روش ۱: نیمهٔ چپ کاغذ روی خط تا می‌شود و آ روی نیمهٔ دیگر می‌افتد */
      var fo = P(1, f.fold, 1.4), un = P(1, f.mark + .08, 1.2), fo2 = P(5, f.fold2, 1.2) * (1 - P(5, f.fold2 + .2, 1.2));
      flip(flapG, 380, true, Math.max(fo * (1 - un), fo2));
      var rg = P(1, f.mark, .5); ring.setAttribute('cx', pM[0]); ring.setAttribute('cy', pM[1]); ring.setAttribute('r', 15 + 4 * Math.sin(x.clk * 4) * (rg >= 1 ? 1 : 0)); op(ring, rg);
      /* روش ۲: پرش‌های خانه‌به‌خانه */
      var a1 = P(2, f.c1 - .05, 2.2), a2 = P(3, f.c2 - .05, 2.2), fd = 1 - .6 * P(5, 0, .6);
      h1.set(a1, pA[0], pA[1], 380, pA[1], 3, 0, -1, fd); h2.set(a2, 380, pA[1], pM[0], pM[1], 3, 0, -1, fd);
      pop(dM, pM[0], pM[1], cl((a2 - .85) / .15));
      pop(cA, 560, 392, P(1, 0, .6)); op(tA, P(6, f.diff, .6));
      pop(cB, 200, 392, P(2, 0, .6)); op(tB, P(6, f.diff2, .6));
      pop(same, 380, 480, P(5, f.same, .6) * (1 - P(7, 0, .5)));
      var r1 = P(7, f.r1, .9); bL.set(r1, pA[0], 380, 238, false); bR.set(r1, 380, pM[0], 238, false);
      pop(b3a, 305, 268, P(7, f.r1 + .05, .5)); pop(b3b, 455, 268, P(7, f.r1 + .05, .5));
      lnSet(seg, P(7, f.r2 - .15, .8), pA[0], pA[1], pM[0], pM[1]); op(ra, P(7, f.r2, .5)); pop(perp, 380, 480, P(7, f.r2, .6));
      thk(x, sh, 4, 380, 210);
      bAt(bs, pM[0], pM[1], t, x, 5, f.same);
    };
  };

  /* ───────── ص۱۰۵ پرسش ۲: قرینهٔ پاره‌خط آب ───────── */
  A.segment = function (sv, cx) {
    var W = Wf(cx), Q = qs(sv, cx, { chips: [['پاره‌خط آب', 0, W(0, 'پاره‌خط آ'), '#e7f5ff', C.blue], ['قرینه نسبت به خط', 0, W(0, 'نسبت به'), '#fff5f5', C.red]], gap: 240 }), L = Q.layer;
    var G = SG(sv, L, { x0: 150, y0: 92, cs: 46, nc: 10, nr: 6, v: 5 });
    var pA = G.P(3, 1), pB = G.P(1, 3);
    var hl = ln(L, GOLD, 14), sg = ln(L, C.blue, 5), dA = dot(L, 'آ', C.blue), dB = dot(L, 'ب', C.blue, -20);
    var mA = mir(sv, L, G, 3, 1, C.green, 'آ′'), mB = mir(sv, L, G, 1, 3, C.green, 'ب′');
    var two = lab(sv, L, 'برای رسم پاره‌خط: فقط دو سرش', { size: 18, bg: '#fff9db', fill: '#7a4b00' });
    var rul = g(L); K.rr(rul, -140, -12, 280, 24, 4, 'rgba(255,232,163,.92)', '#e0b04a', 2); for (var i = 0; i < 26; i++) S(rul, 'line', { x1: -130 + i * 10.4, x2: -130 + i * 10.4, y1: -12, y2: i % 5 ? -5 : 0, stroke: '#7a4b00', 'stroke-width': 1.4 });
    var sg2 = ln(L, C.green, 5);
    var flapG = g(L); S(flapG, 'line', { x1: pA[0], y1: pA[1], x2: pB[0], y2: pB[1], stroke: 'rgba(28,126,214,.55)', 'stroke-width': 7, 'stroke-linecap': 'round' });
    var eq = lab(sv, L, 'هم‌اندازه، مثل آینه', { size: 18, bg: '#ebfbee', fill: C.green }), up1 = lab(sv, L, 'رو به خط بالا می‌رود', { size: 15, bg: '#fff', fill: C.blue, stroke: '#a5d8ff' });
    var thk = think(sv, L), bs = K.burst(L, 16);
    var f = { s: W(0, 'پاره‌خط آ'), two: W(1, 'دو سرش'), a1: W(2, 'یک، دو'), a2: W(2, 'آن طرف خط'), b1: W(3, 'یک، دو، سه، چهار'), b2: W(3, 'آن طرف خط'), r: W(4, 'با خط‌کش'), d: W(4, 'این پاره‌خط'), chk: W(5, 'امتحانش'), up: W(5, 'به خط نزدیک'), eq: W(5, 'هم‌اندازه') };
    return function (t, P, x) {
      var sh = Q.draw(t, P, x);
      G.axis(P(0, .05, 1)); lnSet(sg, P(0, f.s, 1), pB[0], pB[1], pA[0], pA[1]);
      pop(dA, pA[0], pA[1], P(0, f.s + .02, .5)); pop(dB, pB[0], pB[1], P(0, f.s, .5));
      var gw = P(1, f.two, .6) * (1 - P(2, 0, .6)); lnSet(hl, gw, pB[0], pB[1], pA[0], pA[1]); op(hl, gw * .6);
      pop(two, 380, 430, P(1, f.two, .6) * (1 - P(4, 0, .5)));
      mA.set(P(2, f.a1 - .03, 1.6), P(2, f.a2 - .08, 1.6), 1 - .65 * P(4, 0, .6));
      mB.set(P(3, f.b1 - .03, 2.4), P(3, f.b2 - .08, 2.4), 1 - .65 * P(4, 0, .6));
      /* خط‌کش روی دو نقطهٔ تازه می‌نشیند و پاره‌خط قرینه کشیده می‌شود */
      var ra = P(4, f.r, 1), rOut = 1 - P(4, f.d + .1, .6), ang = Math.atan2(mB.P[1] - mA.P[1], mB.P[0] - mA.P[0]) * 180 / Math.PI;
      var mx = (mA.P[0] + mB.P[0]) / 2, my = (mA.P[1] + mB.P[1]) / 2;
      at(rul, mx + 8 * Math.sin(ang * Math.PI / 180) + (1 - eo(ra)) * 180, my - 8 * Math.cos(ang * Math.PI / 180) + 26 * 0, 1, ang); op(rul, cl(ra * 3) * rOut);
      lnSet(sg2, P(4, f.r + .12, 1.4), mA.P[0], mA.P[1], mB.P[0], mB.P[1]);
      /* امتحان: پاره‌خط اصلی روی خط تا می‌شود و روی قرینه‌اش می‌افتد */
      flip(flapG, G.ax, true, P(5, f.chk, 1.6) * (1 - P(5, f.eq + .05, 1)));
      pop(up1, 380, 400, P(5, f.up - .1, .6)); pop(eq, 380, 455, P(5, f.eq, .6));
      thk(x, sh, 0, 380, 450);
      bAt(bs, mx, my, t, x, 4, f.d);
    };
  };

  /* ───────── پرسش ۳: قرینهٔ مثلث آبپ ───────── */
  A.triangle = function (sv, cx) {
    var W = Wf(cx), Q = qs(sv, cx, { chips: [['مثلث آبپ', 0, W(0, 'مثلث آ'), '#e7f5ff', C.blue], ['قرینه نسبت به خط', 0, W(0, 'نسبت به'), '#fff5f5', C.red]], gap: 240 }), L = Q.layer;
    var G = SG(sv, L, { x0: 128, y0: 96, cs: 42, nc: 12, nr: 6, v: 6 });
    var V = [[3, 1], [1, 4], [5, 5]], N = ['آ', 'ب', 'پ'], VP = G.PP(V), MP = G.MP(V);
    var tri = poly(L, VP, C.blue, 'rgba(116,192,252,.35)', 4.5), hl = poly(L, VP, GOLD, 'none', 12);
    var vd = V.map(function (v, k) { return dot(L, N[k], C.blue, k === 1 ? -20 : 18); });
    var M = V.map(function (v, k) { return mir(sv, L, G, v[0], v[1], C.green, N[k] + '′'); });
    var ed = [0, 1, 2].map(function () { return ln(L, C.green, 4.5); }), fil = poly(L, MP, 'none', 'rgba(105,219,124,.35)');
    var flapG = g(L); S(flapG, 'path', { d: 'M' + VP.map(function (q) { return q.join(' '); }).join(' L') + ' Z', fill: 'rgba(116,192,252,.45)', stroke: C.blue, 'stroke-width': 3 });
    var near = lab(sv, L, 'نزدیک بود، نزدیک ماند: 1 و 1 خانه', { size: 17, bg: '#fff4e6', fill: C.orange }), far = lab(sv, L, 'دور بود، دور ماند: 5 و 5 خانه', { size: 17, bg: '#f3f0ff', fill: C.violet });
    var same = lab(sv, L, 'دو مثلث هم‌اندازه‌اند؛ فقط آینه‌ای برگشته‌اند', { size: 17, bg: '#ebfbee', fill: C.green });
    var three = lab(sv, L, 'مثلث = سه رأس', { size: 18, bg: '#fff9db', fill: '#7a4b00' });
    var thk = think(sv, L), bs = K.burst(L, 16);
    var f = { s: W(0, 'مثلث آ'), v3: W(1, 'سه رأسش'), a1: W(2, 'سه خانه فاصله'), a2: W(2, 'پس قرینه‌اش'), b1: W(3, 'پنج خانه؛'), b2: W(3, 'پس قرینه‌اش هم'), p1: W(3, 'یک خانه؛'), p2: W(3, 'قرینه‌اش یک خانه'), e1: W(4, 'قرینهٔ آ به'), e2: W(4, 'قرینهٔ ب به'), e3: W(4, 'و قرینهٔ پ'), near: W(5, 'نزدیک بود'), far: W(5, 'دور بود'), same: W(5, 'هم‌اندازه‌اند') };
    return function (t, P, x) {
      var sh = Q.draw(t, P, x), fd = 1 - .65 * P(4, 0, .6);
      G.axis(P(0, .05, 1)); tri.set(P(0, f.s, 1.2));
      vd.forEach(function (d, k) { pop(d, VP[k][0], VP[k][1], P(0, f.s + .05 * k, .5)); });
      var gw = P(1, f.v3, 1.2); hl.set(gw, 0); op(hl.g, .55 * (1 - P(2, 0, .5)));
      pop(three, 380, 420, P(1, f.v3, .6) * (1 - P(2, 0, .5)));
      M[0].set(P(2, f.a1 - .1, 2), P(2, f.a2, 2), fd);
      M[1].set(P(3, f.b1 - .12, 2.6), P(3, f.b2, 2.6), fd);
      M[2].set(P(3, f.p1 - .06, .8), P(3, f.p2, .8), fd);
      lnSet(ed[0], P(4, f.e1, 1), MP[0][0], MP[0][1], MP[1][0], MP[1][1]); lnSet(ed[1], P(4, f.e2, 1), MP[1][0], MP[1][1], MP[2][0], MP[2][1]); lnSet(ed[2], P(4, f.e3, 1), MP[2][0], MP[2][1], MP[0][0], MP[0][1]);
      fil.set(0, P(4, f.e3 + .12, .8));
      pop(near, 380, 400, P(5, f.near, .6)); pop(far, 380, 448, P(5, f.far, .6));
      flip(flapG, G.ax, true, P(5, f.same - .08, 1.6) * (1 - P(5, f.same + .1, 1)));
      pop(same, 380, 496, P(5, f.same, .6));
      thk(x, sh, 0, 380, 440);
      bAt(bs, 506, 236, t, x, 4, f.e3 + .1);
    };
  };

  /* ───────── پرسش ۴: خط تقارن افقی — قرینهٔ شکل آبی و مثلث سبز ───────── */
  A.horiz = function (sv, cx) {
    var W = Wf(cx), Q = qs(sv, cx, { chips: [['قرینهٔ شکل‌ها', 0, W(0, 'قرینهٔ شکل‌های'), '#e7f5ff', C.blue], ['راهنما: قرینهٔ یک نقطه', 0, W(0, 'برای راهنمایی'), '#fff4e6', C.orange]], gap: 250 }), L = Q.layer;
    var GA = SG(sv, L, { x0: 160, y0: 104, cs: 38, nc: 6, nr: 10, h: 5 }), GB = SG(sv, L, { x0: 440, y0: 104, cs: 38, nc: 6, nr: 10, h: 5 });
    var BV = [[1, 0], [2, 0], [2, 1], [4, 1], [5, 3], [1, 3]], GV = [[1, 1], [5, 1], [1, 3]];
    var bS = poly(L, GA.PP(BV), C.blue, 'rgba(116,192,252,.45)'), gS = poly(L, GB.PP(GV), C.green, 'rgba(105,219,124,.45)');
    var hint = mir(sv, L, GA, 4, 1, C.orange, null, true), hd = ln(L, C.orange, 2.5, '5 5');
    var MB = BV.map(function (v) { return mir(sv, L, GA, v[0], v[1], C.blue, null, true); }), MG = GV.map(function (v) { return mir(sv, L, GB, v[0], v[1], C.green, null, true); });
    var bM = poly(L, GA.MP(BV), C.blue, 'rgba(116,192,252,.3)'), gM = poly(L, GB.MP(GV), C.green, 'rgba(105,219,124,.3)');
    var rule = lab(sv, L, 'خط افقی: بالا و پایین را بشمار', { size: 18, bg: '#fff9db', fill: '#7a4b00' });
    var tE = ln(L, GOLD, 10), bE = ln(L, GOLD, 10), inv = lab(sv, L, 'بالا و پایین عوض شد؛ چپ و راست نه', { size: 18, bg: '#fff0f6', fill: C.pink });
    var thk = think(sv, L), bs = K.burst(L, 16);
    var f = { ax: W(1, 'خط تقارن افقی'), dn: W(1, 'مستقیم پایین'), h1: W(2, 'چهار خانه بالای'), h2: W(2, 'چهار خانه پایین'), dash: W(2, 'نقطه‌چین'), t1: W(3, 'دو رأس بالایی'), t2: W(3, 'پنج خانه پایین'), m1: W(3, 'دو رأس وسط'), b1: W(3, 'دو رأس پایینی'), b2: W(3, 'دو خانه پایین'), con: W(3, 'به همان ترتیب'),
      g1: W(4, 'دو رأس بالایی'), g2: W(4, 'چهار خانه پایین'), g3: W(4, 'رأس پایینی'), g4: W(4, 'دو خانه پایین'), inv: W(5, 'وارونه'), top: W(5, 'بالای شکل'), lr: W(5, 'چپ و راست') };
    return function (t, P, x) {
      var sh = Q.draw(t, P, x), fd = 1 - .7 * P(4, 0, .6), fg = 1 - .7 * P(5, 0, .6);
      GA.axis(P(0, .05, 1)); GB.axis(P(0, .1, 1)); bS.set(P(0, .2, 1.2)); gS.set(P(0, .3, 1.2));
      pop(rule, 380, 505, P(1, f.ax, .6) * (1 - P(5, 0, .5)));
      /* راهنمای کتاب */
      var hA = P(2, f.h1 - .05, 1.6), hB = P(2, f.h2 - .05, 1.6); hint.set(hA, hB, fd); lnSet(hd, P(2, f.dash, 1), hint.A[0], hint.A[1], hint.P[0], hint.P[1]);
      /* بقیهٔ رأس‌های شکل آبی، دسته‌دسته */
      var top1 = P(3, f.t1, 1.8), top2 = P(3, f.t2 - .02, 1.8), mid1 = P(3, f.m1, 1.4), mid2 = P(3, f.m1 + .04, 1.4), lo1 = P(3, f.b1, 1), lo2 = P(3, f.b2 - .02, 1);
      MB[0].set(top1, top2, fd); MB[1].set(top1, top2, fd); MB[2].set(mid1, mid2, fd); MB[3].set(hA > 0 ? 0 : 0, 0, 0); MB[4].set(lo1, lo2, fd); MB[5].set(lo1, lo2, fd);
      bM.set(P(3, f.con, 1.6));
      MG[0].set(P(4, f.g1, 1.6), P(4, f.g2 - .05, 1.6), fg); MG[1].set(P(4, f.g1, 1.6), P(4, f.g2 - .05, 1.6), fg); MG[2].set(P(4, f.g3, 1), P(4, f.g4 - .02, 1), fg);
      gM.set(P(4, f.g4 + .08, 1.4));
      var a = GA.P(1, 0), b = GA.P(2, 0), c = GA.P(1, 10), d = GA.P(2, 10), te = P(5, f.top, .7);
      lnSet(tE, te, a[0], a[1], b[0], b[1]); lnSet(bE, P(5, f.top + .06, .7), c[0], c[1], d[0], d[1]); op(tE, te * .8); op(bE, P(5, f.top + .06, .7) * .8);
      pop(inv, 380, 505, P(5, f.inv, .6));
      thk(x, sh, 0, 380, 300);
      bAt(bs, 300, 400, t, x, 3, f.con + .1);
    };
  };

  /* ───────── پرسش ۵: پیدا کردن خط تقارن — پیکان‌های زرد و مثلث‌های نارنجی ───────── */
  A.findline = function (sv, cx) {
    var W = Wf(cx), Q = qs(sv, cx, { chips: [['شکل و قرینه‌اش', 0, W(0, 'قرینهٔ هر شکل'), '#fff9db', '#7a4b00'], ['خط تقارن کجاست؟', 0, W(0, 'محل خط'), '#fff5f5', C.red]], gap: 240 }), L = Q.layer;
    var GA = SG(sv, L, { x0: 80, y0: 112, cs: 40, nc: 7, nr: 6, h: 3 }), GB = SG(sv, L, { x0: 392, y0: 146, cs: 34, nc: 10, nr: 5, v: 5 });
    var AR = [[0, 1], [4, 1], [4, 0], [6, 2], [0, 2]];
    var a1 = poly(L, GA.PP(AR), '#f59f00', 'rgba(255,224,102,.85)'), a2 = poly(L, GA.MP(AR), '#f59f00', 'rgba(255,224,102,.85)');
    var t1 = poly(L, GB.PP([[0, 1], [4, 1], [2, 4]]), '#e8590c', 'rgba(255,169,77,.8)'), t2 = poly(L, GB.PP([[6, 1], [10, 1], [8, 4]]), '#e8590c', 'rgba(255,169,77,.8)');
    var rule = lab(sv, L, 'خط تقارن درست وسطِ هر نقطه و قرینه‌اش است', { size: 18, bg: '#fff9db', fill: '#7a4b00' });
    var gA = dbl(sv, L, C.violet, '2 خانه'), hA1 = dbl(sv, L, C.red, '1'), hA2 = dbl(sv, L, C.red, '1');
    var tipU = dot(L, null, '#e67700'), tipD = dot(L, null, '#e67700'), tl = lab(sv, L, 'نوک بالا رفت، قرینه‌اش پایین', { size: 16, bg: '#fff4e6', fill: '#e67700' });
    var gB = dbl(sv, L, C.violet, '2 خانه'), hB1 = dbl(sv, L, C.red, '1'), hB2 = dbl(sv, L, C.red, '1');
    var apL = hops(sv, L, C.green, true), apR = hops(sv, L, C.green, true), okA = tick(L, .7), okB = tick(L, .7), chk = lab(sv, L, 'نوک‌ها: 3 و 3 خانه', { size: 16, bg: '#ebfbee', fill: C.green });
    var thk = think(sv, L), bs = K.burst(L, 16);
    var f = { rule: W(1, 'قاعده را'), mid: W(1, 'درست وسطِ'), g: W(2, 'دو خانه با هم'), h: W(2, 'یک خانه از هر'), ax: W(2, 'از همان‌جا'), tip: W(3, 'نوک پیکان بالا'), tip2: W(3, 'نوک پیکان پایین'), gb: W(4, 'دو خانه از هم'), hb: W(4, 'یک خانه از هر'), axb: W(4, 'خط تقارن عمودی'), ap: W(5, 'نوک پایینی'), ok: W(5, 'پس خط درست') };
    return function (t, P, x) {
      var sh = Q.draw(t, P, x);
      a1.set(P(0, .1, 1)); a2.set(P(0, .2, 1)); t1.set(P(0, .4, 1)); t2.set(P(0, .5, 1));
      pop(rule, 380, 420, P(1, f.rule, .6) * (1 - P(2, 0, .5)));
      /* پیکان‌ها: فاصلهٔ ۲ خانه، نصفش ۱، خط افقی */
      var X1 = GA.P(2, 0)[0], yT = GA.P(0, 2)[1], yB = GA.P(0, 4)[1], yM = GA.ax;
      gA.set(P(2, f.g, .8) * (1 - P(2, f.h + .05, .5)), X1, yT, X1, yB, X1 + 52, (yT + yB) / 2);
      var hh = P(2, f.h, .8); hA1.set(hh, X1 + 40, yT, X1 + 40, yM, X1 + 64, (yT + yM) / 2); hA2.set(hh, X1 + 40, yM, X1 + 40, yB, X1 + 64, (yM + yB) / 2);
      GA.axis(P(2, f.ax, 1));
      var tp = P(3, f.tip, .5), u = GA.P(4, 0), dn = GA.P(4, 6); pop(tipU, u[0], u[1], tp); pop(tipD, dn[0], dn[1], P(3, f.tip2, .5)); pop(tl, 220, 470, P(3, f.tip, .6) * (1 - P(4, 0, .5)));
      /* مثلث‌ها */
      var y1 = GB.P(0, 1)[1] - 24, xL = GB.P(4, 0)[0], xR = GB.P(6, 0)[0];
      gB.set(P(4, f.gb, .8) * (1 - P(4, f.hb + .05, .5)), xL, y1, xR, y1, (xL + xR) / 2, y1 - 20);
      var hb = P(4, f.hb, .8); hB1.set(hb, xL, y1, GB.ax, y1, (xL + GB.ax) / 2, y1 - 20); hB2.set(hb, GB.ax, y1, xR, y1, (xR + GB.ax) / 2, y1 - 20);
      GB.axis(P(4, f.axb, 1));
      var aL = GB.P(2, 4), aR = GB.P(8, 4), ap = P(5, f.ap, 1.6);
      apL.set(ap, aL[0], aL[1], GB.ax, aL[1], 3, 0, 1); apR.set(ap, aR[0], aR[1], GB.ax, aR[1], 3, 0, 1);
      pop(okA, 360, 230, P(2, f.ax + .15, .5)); pop(okB, GB.ax + 40, 352, P(5, f.ok, .5)); pop(chk, 560, 420, P(5, f.ap + .1, .6));
      thk(x, sh, 0, 380, 470);
      bAt(bs, GB.ax, 260, t, x, 4, f.axb + .1);
    };
  };

  /* ───── تا کردن روی خطی با زاویهٔ دلخواه (برای خط‌های مورب): ang=0 خط افقی، ang=90 خط عمودی ───── */
  function flipA(el, cx0, cy0, ang, u) {
    var k = Math.cos(Math.PI * cl(u)); k = Math.abs(k) < .01 ? .01 : k;
    el.setAttribute('transform', 'translate(' + cx0 + ' ' + cy0 + ') rotate(' + ang + ') scale(1 ' + k.toFixed(3) + ') rotate(' + (-ang) + ') translate(' + (-cx0) + ' ' + (-cy0) + ')');
    op(el, u > 0 ? 1 : 0);
  }
  function pth(p, d, fill, stroke, w) { return S(p, 'path', { d: d, fill: fill || 'none', stroke: stroke || 'none', 'stroke-width': w || 0, 'stroke-linejoin': 'round' }); }
  function pd(pts) { return 'M' + pts.map(function (q) { return (+q[0]).toFixed(1) + ' ' + (+q[1]).toFixed(1); }).join(' L') + ' Z'; }
  /* خط تقارن آزمایشی در یک کارت: کشیده می‌شود؛ اگر نشد قرمز و کم‌رنگ می‌شود */
  function tryLine(p, R) { var l = ln(p, C.green, 4, '9 6'); return function (a, ang, ok, fail) {
    var r = ang * Math.PI / 180, dx = Math.cos(r) * R, dy = -Math.sin(r) * R; lnSet(l, a, -dx, -dy, dx, dy);
    l.setAttribute('stroke', ok ? C.green : C.red); if (!ok) op(l, a > 0 ? 1 - .85 * cl(fail || 0) : 0); }; }
  function badgeN(sv, p, s, col) { return lab(sv, p, s, { size: 18, bg: col || C.teal, fill: '#fff' }); }
  /* کتاب‌نگار: شبکه و رأس‌های شکل‌ها با مختصات خانه‌های واقعی صفحه رسم می‌شوند؛ نه با تصویرِ برش‌خورده. */
  function bookGrid(p, x0, y0, nc, nr, cs, bg) {
    var c = g(p), w = nc * cs, h = nr * cs, i;
    K.rr(c, x0, y0, w, h, 2, bg || '#fff', '#aab3bc', 1.2);
    for (i = 1; i < nc; i++) S(c, 'line', { x1: x0 + i * cs, x2: x0 + i * cs, y1: y0, y2: y0 + h, stroke: '#c9cdd1', 'stroke-width': 1 });
    for (i = 1; i < nr; i++) S(c, 'line', { x1: x0, x2: x0 + w, y1: y0 + i * cs, y2: y0 + i * cs, stroke: '#c9cdd1', 'stroke-width': 1 });
    return { g: c, x0: x0, y0: y0, nc: nc, nr: nr, cs: cs,
      P: function (q, r) { return [x0 + q * cs, y0 + r * cs]; } };
  }
  function bookDots(p, pts, col, r) {
    return pts.map(function (q) { return S(p, 'circle', { cx: q[0], cy: q[1], r: r || 4, fill: col, stroke: '#fff', 'stroke-width': 1.6 }); });
  }
  function showDots(items, a) { items.forEach(function (e) { op(e, a); }); }

  /* ───────── ص۱۰۶ کار در کلاس ۱: کدام قرینه است؟ ───────── */
  A.which = function (sv, cx) {
    var W = Wf(cx), bd = K.board(sv), L = g(sv);
    var titleA = T(L, 380, 56, 'الف · کدام شکل قرینهٔ شکل داده‌شده است؟', { size: 18, fill: '#7a4b00', w: 900 });
    var grid = bookGrid(L, 188, 98, 16, 6, 24), axisX = grid.P(8, 0)[0];
    S(L, 'line', { x1: axisX, x2: axisX, y1: 91, y2: 248, stroke: '#ec168c', 'stroke-width': 2.5 });
    T(L, 278, 83, 'شکل داده‌شده', { size: 15, fill: '#495057', w: 800 });
    T(L, axisX, 83, 'خط تقارن', { size: 15, fill: '#c2255c', w: 800 });
    var optionsLabel = T(L, 380, 294, 'شکل‌های پیشنهادی', { size: 16, fill: '#495057', w: 800 });

    var ORANGE = '#f47721';
    var sourceCells = [[6, 1], [4, 1], [4, 3], [2, 3], [2, 5], [6, 5]];
    var sourcePts = sourceCells.map(function (q) { return grid.P(q[0], q[1]); });
    var source = poly(L, sourcePts, ORANGE, 'none', 4);
    source.set(1, 1);
    var sourceNodes = bookDots(L, sourcePts, ORANGE, 4.2);
    showDots(sourceNodes, 1);

    var tall = S(L, 'rect', { x: grid.P(4, 1)[0], y: grid.P(4, 1)[1], width: 2 * grid.cs, height: 4 * grid.cs,
      fill: 'rgba(255,146,43,.12)', stroke: '#f08c00', 'stroke-width': 3 }); op(tall, 0);
    var base = S(L, 'rect', { x: grid.P(2, 3)[0], y: grid.P(2, 3)[1], width: 2 * grid.cs, height: 2 * grid.cs,
      fill: 'rgba(255,146,43,.12)', stroke: '#f08c00', 'stroke-width': 3 }); op(base, 0);
    var orientation = lab(sv, L, 'ستون بلند: راست  ·  پایه: چپ', { size: 15, bg: '#fff4e6', fill: '#a34b00' });
    var mirrorCue = lab(sv, L, 'در قرینه: ستون چپ  ·  پایه راست', { size: 15, bg: '#ebfbee', fill: C.green });

    var optDefs = [
      { n: '۴', pts: [[0, 0], [2, 0], [2, 2], [4, 2], [4, 4], [0, 4]] },
      { n: '۳', pts: [[0, 0], [4, 0], [4, 4], [2, 4], [2, 2], [0, 2]] },
      { n: '۲', pts: [[0, 0], [4, 0], [4, 2], [2, 2], [2, 4], [0, 4]] },
      { n: '۱', pts: [[2, 0], [4, 0], [4, 4], [0, 4], [0, 2], [2, 2]] }
    ];
    var centers = [104, 288, 472, 656], optY = 316, optCS = 24;
    var options = optDefs.map(function (d, k) {
      var ox = centers[k] - 2 * optCS, og = g(L);
      var pts = d.pts.map(function (q) { return [ox + q[0] * optCS, optY + q[1] * optCS]; });
      var line = poly(og, pts, ORANGE, 'none', 3.4); line.set(1, 1);
      var nodes = bookDots(og, pts, ORANGE, 3.8); showDots(nodes, 1);
      var label = T(og, centers[k], 421, 'شکل ' + d.n, { size: 16, fill: '#d63384', w: 800 });
      return { g: og, line: line, nodes: nodes, label: label, n: d.n };
    });
    var answerFrame = S(L, 'rect', { x: centers[0] - 52, y: 306, width: 104, height: 126, rx: 11,
      fill: 'rgba(64,192,87,.08)', stroke: C.green, 'stroke-width': 3.5 }); op(answerFrame, 0);
    var reasons = [
      null,
      lab(sv, L, 'چرخیده', { size: 13, bg: '#fff5f5', fill: C.red }),
      lab(sv, L, 'چرخیده', { size: 13, bg: '#fff5f5', fill: C.red }),
      lab(sv, L, 'فقط جابه‌جا شده', { size: 13, bg: '#fff5f5', fill: C.red })
    ];
    var answer = lab(sv, L, 'پاسخ: شکل ۴', { size: 18, bg: C.green, fill: '#fff' });

    var mirrorCells = [[10, 1], [12, 1], [12, 3], [14, 3], [14, 5], [10, 5]];
    var mirrorPts = mirrorCells.map(function (q) { return grid.P(q[0], q[1]); });
    var reflected = poly(L, mirrorPts, C.green, 'none', 4); reflected.set(0, 0);
    var reflectedNodes = bookDots(L, mirrorPts, C.green, 4.2); showDots(reflectedNodes, 0);
    var edgeGlow = poly(L, mirrorPts, '#ffd43b', 'none', 8); edgeGlow.set(0, 0);
    var moves = [
      { q: [6, 1], m: [10, 1], n: 2, side: -1 },
      { q: [4, 3], m: [12, 3], n: 4, side: -1 },
      { q: [2, 5], m: [14, 5], n: 6, side: 1 }
    ].map(function (d) {
      var a = grid.P(d.q[0], d.q[1]), b = grid.P(d.m[0], d.m[1]);
      return { d: d, a: a, b: b, left: ln(L, C.blue, 2, '4 5'), right: ln(L, C.blue, 2, '4 5') };
    });
    var rings = sourcePts.map(function (q) {
      var c = S(L, 'circle', { cx: q[0], cy: q[1], r: 9, fill: 'none', stroke: '#ffd43b', 'stroke-width': 3 }); op(c, 0); return c;
    });
    var mirrorRings = mirrorPts.map(function (q) {
      var c = S(L, 'circle', { cx: q[0], cy: q[1], r: 9, fill: 'none', stroke: '#ffd43b', 'stroke-width': 3 }); op(c, 0); return c;
    });
    var partBTitle = lab(sv, L, 'ب · قرینهٔ یک نقطه چطور به رسم قرینهٔ شکل کمک می‌کند؟', { size: 16, bg: '#fff9db', fill: '#7a4b00' });
    var formula = lab(sv, L, 'قرینهٔ شکل = قرینهٔ رأس‌ها + وصل کردن', { size: 17, bg: C.green, fill: '#fff' });
    var thk = think(sv, L);
    var f = {
      tall: W(1, 'ستون بلند'), base: W(1, 'پایهٔ کوتاه'),
      mirror: W(2, 'پس در قرینه'), choice: W(2, 'شکل چهار'),
      wrong1: W(3, 'شکل یک'), wrong23: W(3, 'شکل‌های دو'),
      distance: W(4, 'دو، چهار و شش خانه'), vertices: W(4, 'قرینهٔ هر رأس'), connect: W(4, 'به همان ترتیب'),
      partB: W(5, 'قسمت بِ'),
      made: W(6, 'هر شکل از'), corresponding: W(6, 'اگر قرینهٔ هر رأس'), connected: W(6, 'به همان ترتیب'), whole: W(6, 'یعنی قرینهٔ رأس‌هایش')
    };
    return function (t, P, x) {
      bd.set(x.clk);
      var bStage = P(5, f.partB, .65), fadeOptions = 1 - bStage;
      op(titleA, fadeOptions);
      op(optionsLabel, fadeOptions);
      options.forEach(function (o, k) { op(o.g, fadeOptions); });
      op(answerFrame, P(2, f.choice, .55) * fadeOptions);
      pop(orientation, 380, 264, P(1, f.tall, .55) * (1 - P(2, 0, .5)));
      pop(mirrorCue, 380, 264, P(2, f.mirror, .55) * (1 - P(4, 0, .5)) * fadeOptions);
      op(tall, P(1, f.tall, .55) * (1 - P(2, 0, .5)));
      op(base, P(1, f.base, .55) * (1 - P(2, 0, .5)));
      reasons.forEach(function (r, k) {
        if (r) pop(r, centers[k], 455, (k === 3 ? P(3, f.wrong1, .5) : P(3, f.wrong23 + (k === 2 ? .07 : 0), .5)) * fadeOptions);
      });
      pop(answer, 380, 487, P(2, f.choice, .55) * fadeOptions * (1 - P(5, 0, .4)));

      var dim = 1 - P(4, f.connect, .45);
      moves.forEach(function (m, k) {
        var a = P(4, f.distance + k * .09, .65), y = m.a[1], x0 = m.a[0], x1 = axisX, x2 = m.b[0];
        lnSet(m.left, a * dim, x0, y, x1, y);
        lnSet(m.right, a * dim, x1, y, x2, y);
      });
      reflectedNodes.forEach(function (d, k) { op(d, P(4, f.vertices + k * .035, .32)); });
      reflected.set(P(4, f.connect, 1.05), 0);
      edgeGlow.set(P(6, f.connected, .9) * (1 - P(6, f.whole, .45)), 0);
      rings.forEach(function (r, k) { op(r, P(6, f.made + k * .025, .35)); });
      mirrorRings.forEach(function (r, k) { op(r, P(6, f.corresponding + k * .025, .35)); });
      pop(partBTitle, 380, 56, bStage);
      pop(formula, 380, 487, P(6, f.whole, .6));
      thk(x, 1, 1, 380, 340);
      thk(x, 1, 6, 380, 340);
    };
  };
  /* ───────── کار در کلاس ۲: اول تصور کن، بعد رسم کن ───────── */
  A.imagine = function (sv, cx) {
    var W = Wf(cx), Q = qs(sv, cx, { chips: [['اول تصور کن', 0, W(0, 'تصور کنید'), '#f3f0ff', C.violet], ['بعد رسم کن', 0, W(0, 'رسم کنید'), '#ebfbee', C.green]], gap: 220 }), L = Q.layer;
    var G1 = SG(sv, L, { x0: 556, y0: 150, cs: 28, nc: 6, nr: 6, v: 3 }), G2 = SG(sv, L, { x0: 346, y0: 150, cs: 28, nc: 6, nr: 6, h: 3 }), G3 = SG(sv, L, { x0: 40, y0: 164, cs: 26, nc: 10, nr: 5, v: 5 });
    /* رأس‌های سبز و قرمز با خانه‌های تصویر q09 تطبیق داده شده‌اند؛ آبی از قبل با کتاب هم‌اندازه بود. */
    var S1 = [[3, 1], [1, 1], [0, 2], [0, 4], [1, 5], [3, 5]], S2 = [[1, 1], [5, 1], [5, 3], [1, 3]], S3 = [[0, 4], [1, 3], [3, 3], [4, 4], [4, 5], [0, 5]];
    var D = [[G1, S1, C.green, 'rgba(105,219,124,.5)'], [G2, S2, C.blue, 'rgba(116,192,252,.5)'], [G3, S3, C.red, 'rgba(255,135,135,.5)']].map(function (o) {
      var Gx = o[0], org = poly(L, Gx.PP(o[1]), o[2], o[3]), fg = g(L); pth(fg, pd(Gx.PP(o[1])), o[3], o[2], 2); var mp = poly(L, Gx.MP(o[1]), o[2], o[3].replace('.5)', '.3)'));
      return { G: Gx, org: org, fg: fg, mp: mp };
    });
    var on1 = [[3, 1], [3, 5]].map(function (q) { return dot(L, null, C.orange); });
    var z0 = lab(sv, L, 'روی خط: فاصله صفر، قرینه خودش', { size: 15, bg: '#fff4e6', fill: C.orange });
    var oct = lab(sv, L, 'هشت‌ضلعی', { size: 16, bg: C.green, fill: '#fff' }), big = lab(sv, L, 'مستطیل بزرگ‌تر', { size: 16, bg: C.blue, fill: '#fff' }), dims = lab(sv, L, 'ارتفاع 2، پهنا 4', { size: 15, bg: '#e7f5ff', fill: C.blue });
    var h3a = mir(sv, L, G3, 4, 4, C.red, null, true), h3b = mir(sv, L, G3, 4, 5, C.red, null, true), near = lab(sv, L, '1 خانه، 1 خانه', { size: 15, bg: '#fff5f5', fill: C.red });
    var n1 = lab(sv, L, 'چسبیده: یک شکل متقارنِ بزرگ‌تر', { size: 16, bg: '#ebfbee', fill: C.green }), n2 = lab(sv, L, 'فاصله‌دار: دو شکل جدا', { size: 16, bg: '#fff5f5', fill: C.red });
    var cloud = g(L); [[-30, 0, 26], [0, -12, 30], [32, 0, 24], [0, 12, 24]].forEach(function (q) { S(cloud, 'circle', { cx: q[0], cy: q[1], r: q[2], fill: '#f3f0ff', stroke: '#b197fc', 'stroke-width': 2 }); }); T(cloud, 0, 0, 'تصور کن', { size: 16, w: 900, fill: C.violet });
    var thk = think(sv, L), bs = K.burst(L, 16);
    var f = { g: W(1, 'شکل سبز'), z: W(1, 'فاصله‌شان صفر'), gm: W(1, 'قرینهٔ شکل سبز'), oct: W(1, 'هشت‌ضلعی'), b: W(2, 'مستطیل آبی'), bm: W(2, 'قرینه زیر خط'), dim: W(2, 'دو خانه ارتفاع'), big: W(2, 'مستطیل بزرگ‌تر'), r: W(3, 'شکل قرمز'), rm: W(3, 'پس قرینه‌اش'), rd: W(3, 'ضلعی که رو به خط'), n1: W(4, 'وقتی شکل به خط چسبیده'), n2: W(4, 'وقتی فاصله') };
    return function (t, P, x) {
      var sh = Q.draw(t, P, x);
      D.forEach(function (o, k) { o.G.axis(P(0, .1 + k * .05, 1)); o.org.set(P(0, .2 + k * .08, 1.2)); });
      pop(cloud, 380, 92, P(0, .5, .6) * (1 - P(1, 0, .6)));
      /* سبز */
      on1.forEach(function (d, k) { var q = G1.P(3, k ? 5 : 1); pop(d, q[0], q[1], P(1, f.z, .5) * (1 - P(2, 0, .5))); });
      pop(z0, 642, 360, P(1, f.z, .6) * (1 - P(1, f.oct - .04, .4)));
      flip(D[0].fg, G1.ax, true, P(1, f.gm - .05, 1.4) * (1 - P(1, f.gm + .15, .5))); D[0].mp.set(P(1, f.gm + .08, 1.2));
      pop(oct, 640, 362, P(1, f.oct, .6));
      /* آبی */
      flip(D[1].fg, G2.ax, false, P(2, f.bm - .04, 1.4) * (1 - P(2, f.bm + .16, .5))); D[1].mp.set(P(2, f.bm + .08, 1.2));
      pop(dims, 430, 340, P(2, f.dim, .6) * (1 - P(2, f.big, .4))); pop(big, 430, 362, P(2, f.big, .6));
      /* قرمز */
      h3a.set(P(3, f.r + .05, .8), P(3, f.rm, .8)); h3b.set(P(3, f.r + .05, .8), P(3, f.rm, .8)); pop(near, 170, 340, P(3, f.rm, .6) * (1 - P(4, 0, .5)));
      flip(D[2].fg, G3.ax, true, P(3, f.rm + .1, 1.4) * (1 - P(3, f.rd, .5))); D[2].mp.set(P(3, f.rd - .05, 1.4));
      pop(n1, 540, 430, P(4, f.n1, .6)); pop(n2, 170, 430, P(4, f.n2, .6));
      thk(x, sh, 0, 380, 440);
      bAt(bs, 640, 250, t, x, 1, f.oct);
    };
  };

  /* ───────── کار در کلاس ۳: خط تقارن را رسم کن ───────── */
  A.drawline = function (sv, cx) {
    var W = Wf(cx), Q = qs(sv, cx, { chips: [['خط تقارن را رسم کن', 0, W(0, 'خط تقارن را'), '#fff5f5', C.red], ['توضیح بده چگونه', 0, W(0, 'توضیح دهید'), '#e7f5ff', C.blue]], gap: 240 }), L = Q.layer;
    var DEF = [
      { x: 640, col: C.violet, fill: 'rgba(151,117,250,.55)', d: pd([[-50, -14], [10, -14], [10, -34], [50, 0], [10, 34], [10, 14], [-50, 14]]), h: pd([[-50, -14], [10, -14], [10, -34], [50, 0], [-50, 0]]), cx0: 0, cy0: 0, ang: 0, t: 'افقی' },
      { x: 470, col: C.blue, fill: 'rgba(116,192,252,.6)', d: 'M-40 40 L-40 -40 A80 80 0 0 1 40 40 Z', h: 'M-40 40 L-40 -40 A80 80 0 0 1 16.57 -16.57 Z', cx0: -40, cy0: 40, ang: -45, t: 'مورب' },
      { x: 300, col: C.orange, fill: 'rgba(255,169,77,.6)', d: pd([[-14, 50], [-14, -10], [-34, -10], [0, -50], [34, -10], [14, -10], [14, 50]]), h: pd([[0, 50], [0, -50], [34, -10], [14, -10], [14, 50]]), cx0: 0, cy0: 0, ang: 90, t: 'عمودی' },
      { x: 130, col: C.pink, fill: 'rgba(247,131,172,.6)', d: 'M-50 25 A50 50 0 0 1 50 25 Z', h: 'M0 25 L0 -25 A50 50 0 0 1 50 25 Z', cx0: 0, cy0: 0, ang: 90, t: 'عمودی' }];
    var cards = DEF.map(function (o) {
      var c = K.card(sv, L, 150, 160, { fill: '#fff', stroke: '#e9dfc9' }); pth(c, o.d, o.fill, o.col, 3);
      var fg = g(c); pth(fg, o.h, 'rgba(255,255,255,.55)', o.col, 2.5);
      var r = o.ang * Math.PI / 180, R = 78, l = ln(c, C.red, 4, '9 6');
      var tg = lab(sv, L, o.t, { size: 16, bg: C.red, fill: '#fff' });
      var R0 = o.ang === -45 ? 0 : R, R1 = o.ang === -45 ? 113 : R;
      return { c: c, fg: fg, l: l, tg: tg, o: o, x1: o.cx0 - Math.cos(r) * R0, y1: o.cy0 - Math.sin(r) * R0, x2: o.cx0 + Math.cos(r) * R1, y2: o.cy0 + Math.sin(r) * R1 };
    });
    var m1 = lab(sv, L, 'روش: در ذهن تا کن؛ کجا دو نیمه روی هم می‌افتند؟', { size: 17, bg: '#fff9db', fill: '#7a4b00' }), m2 = lab(sv, L, 'راهنما: از نوک یا از وسط شکل', { size: 16, bg: '#fff4e6', fill: C.orange });
    var thk = think(sv, L), bs = K.burst(L, 16);
    var N = [[2, 'پیکان بنفش', 'تا کنیم', 'پس خط تقارنش'], [3, 'ربع دایرهٔ', 'خط تقارنش مورب', 'دو ضلع راستش'], [4, 'پیکان نارنجی', 'خط تقارنش عمودی', 'از نوکش'], [4, 'نیم‌دایرهٔ', 'یک خط تقارن عمودی', 'از مرکز']];
    var F = N.map(function (n) { return { i: n[0], a: W(n[0], n[1]), f: W(n[0], n[2]), l: W(n[0], n[3]) }; });
    var f = { m1: W(1, 'روش ما'), m2: W(1, 'یک راه کمکی') };
    return function (t, P, x) {
      var sh = Q.draw(t, P, x);
      cards.forEach(function (o, k) {
        var F0 = F[k]; pop(o.c, o.o.x, 250, P(0, .2 + k * .08, .6));
        var fo = P(F0.i, F0.f - .04, 1.3) * (1 - P(F0.i, F0.f + (k === 2 ? .1 : .2), .6)); flipA(o.fg, o.o.cx0, o.o.cy0, o.o.ang, fo);
        var la = P(F0.i, F0.l - .04, .9); lnSet(o.l, la, o.x1, o.y1, o.x2, o.y2);
        pop(o.tg, o.o.x, 362, la);
      });
      pop(m1, 380, 440, P(1, f.m1, .6)); pop(m2, 380, 490, P(1, f.m2, .6));
      thk(x, sh, 0, 380, 440);
      bAt(bs, 130, 250, t, x, 4, F[3].l + .1);
    };
  };

  /* ───────── کار در کلاس ۴: چند خط تقارن؟ صفر، یک، دو ───────── */
  A.howmany = function (sv, cx) {
    var W = Wf(cx), bd = K.board(sv), L = g(sv);
    T(L, 380, 56, 'کار در کلاس ۴ · چند خط تقارن؟', { size: 18, fill: '#7a4b00', w: 900 });
    T(L, 380, 80, 'خط‌چین‌های شکل‌ها، خط‌های تقارن را نشان می‌دهند', { size: 15, fill: '#495057', w: 800 });
    var grid = bookGrid(L, 39, 108, 29, 6, 23.5);
    var defs = [
      { key: 'rect', name: 'مستطیل صورتی', n: '۲ خط', col: '#d90078', fill: 'rgba(231,45,133,.42)',
        cells: [[2, 2], [6, 2], [6, 4], [2, 4]] },
      { key: 'green', name: 'شکل سبز', n: '۲ خط', col: '#128b48', fill: 'rgba(42,157,79,.48)',
        cells: [[11, 1], [13, 2], [12, 3], [13, 4], [11, 5], [9, 4], [10, 3], [9, 2]] },
      { key: 'triangle', name: 'مثلث نارنجی', n: '۱ خط', col: '#f05b35', fill: 'rgba(255,117,74,.46)',
        cells: [[18, 1], [20, 5], [16, 5]] },
      { key: 'trap', name: 'ذوزنقهٔ بنفش', n: '۰ خط', col: '#713694', fill: 'rgba(128,82,155,.34)',
        cells: [[23, 2], [26, 2], [28, 5], [23, 5]] }
    ];
    defs.forEach(function (d) { d.pts = d.cells.map(function (q) { return grid.P(q[0], q[1]); }); });
    /* Translucent fills are laid over the measured grid, then the printed dashed axes and outlines. */
    defs.forEach(function (d) { S(L, 'path', { d: pd(d.pts), fill: d.fill, stroke: 'none' }); });
    function axis(a, b, col, width, dash) {
      var e = S(L, 'line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: col,
        'stroke-width': width, 'stroke-dasharray': dash || null, 'stroke-linecap': 'butt' });
      return e;
    }
    var rectV = axis(grid.P(4, 0), grid.P(4, 6), '#262626', 2.3, '8 7');
    var rectH = axis(grid.P(1.5, 3), grid.P(6.5, 3), '#262626', 2.3, '8 7');
    var greenV = axis(grid.P(11, 0), grid.P(11, 6), '#262626', 2.3, '8 7');
    var greenH = axis(grid.P(8.5, 3), grid.P(13.5, 3), '#262626', 2.3, '8 7');
    var triV = axis(grid.P(18, 0), grid.P(18, 6), '#262626', 2.3, '8 7');
    var rv = axis(grid.P(4, 0), grid.P(4, 6), '#51a86b', 4, '8 7'); op(rv, 0);
    var rh = axis(grid.P(1.5, 3), grid.P(6.5, 3), '#51a86b', 4, '8 7'); op(rh, 0);
    var gv = axis(grid.P(11, 0), grid.P(11, 6), '#51a86b', 4, '8 7'); op(gv, 0);
    var gh = axis(grid.P(8.5, 3), grid.P(13.5, 3), '#51a86b', 4, '8 7'); op(gh, 0);
    var tv = axis(grid.P(18, 0), grid.P(18, 6), '#51a86b', 4, '8 7'); op(tv, 0);
    defs.forEach(function (d) { var p = poly(L, d.pts, d.col, 'none', 3.4); p.set(1, 1); });
    var focus = defs.map(function (d) {
      var p = poly(L, d.pts, '#ffd43b', 'none', 7); p.set(0, 0); return p;
    });
    var xName = [grid.P(4, 0)[0], grid.P(11, 0)[0], grid.P(18, 0)[0], grid.P(25.5, 0)[0]];
    defs.forEach(function (d, k) { T(L, xName[k], 278, d.name, { size: 14, fill: d.col, w: 800 }); });
    var counts = defs.map(function (d) { return lab(sv, L, d.n, { size: 17, bg: d.col, fill: '#fff' }); });
    var notes = [
      lab(sv, L, 'قاعده‌ها ناهم‌اندازه‌اند؛ تا نمی‌شوند', { size: 15, bg: '#fff5f5', fill: C.red }),
      lab(sv, L, 'یک محور عمودی و یک محور افقی', { size: 15, bg: '#ebfbee', fill: C.green }),
      lab(sv, L, 'دو ضلع برابر؛ یک محور عمودی', { size: 15, bg: '#fff4e6', fill: '#a34b00' }),
      lab(sv, L, 'از وسطِ ضلع‌های روبه‌رو: دو محور', { size: 15, bg: '#f3f0ff', fill: C.violet })
    ];
    var badDiagonal = ln(L, C.red, 3.5, '7 5'), badMark = cross(L, .58); op(badMark, 0);
    var diagonalNote = lab(sv, L, 'قطرِ مستطیل خط تقارن نیست؛ گوشه‌ها بیرون می‌زنند', { size: 15, bg: '#fff5f5', fill: C.red });
    var final = lab(sv, L, 'از راست به چپ: ذوزنقه ۰  ·  مثلث ۱  ·  شکل سبز ۲  ·  مستطیل ۲', { size: 16, bg: C.teal, fill: '#fff' });
    var thk = think(sv, L);
    var f = {
      trap: W(1, 'ذوزنقهٔ بنفش'), trapSide: W(1, 'ضلع روبه‌رویش کج'), trapNo: W(1, 'خط تقارن ندارد'),
      tri: W(2, 'مثلث نارنجی'), triFold: W(2, 'اگر از رأس بالا'), triOne: W(2, 'یک خط تقارن'),
      green: W(3, 'شکل سبز'), greenV: W(3, 'از خط عمودی'), greenH: W(3, 'هم از خط افقی'), greenTwo: W(3, 'دو خط تقارن'),
      rect: W(4, 'مستطیل صورتی'), rectTwo: W(4, 'دو خط تقارن'),
      diagonal: W(5, 'از روی قطر'), corners: W(5, 'گوشه‌ها بیرون'), not: W(5, 'خط تقارن نیست')
    };
    return function (t, P, x) {
      bd.set(x.clk);
      var aTrap = P(1, f.trap, .6), aTri = P(2, f.tri, .6), aGreen = P(3, f.green, .6), aRect = P(4, f.rect, .6);
      var trapNo = P(1, f.trapNo, .55), triOne = P(2, f.triOne, .55);
      var greenTwo = P(3, f.greenTwo, .55), rectTwo = P(4, f.rectTwo, .55);
      var fadeTrap = 1 - P(2, 0, .4), fadeTri = 1 - P(3, 0, .4);
      var fadeGreen = 1 - P(4, 0, .4), fadeRect = 1 - P(5, 0, .4);
      focus[3].set(aTrap * fadeTrap, 0);
      focus[2].set(aTri * fadeTri, 0);
      focus[1].set(aGreen * fadeGreen, 0);
      focus[0].set(aRect * fadeRect, 0);
      op(rv, P(4, f.rect, .45) * fadeRect);
      op(rh, P(4, f.rect, .45) * fadeRect);
      op(gv, P(3, f.greenV, .45) * fadeGreen);
      op(gh, P(3, f.greenH, .45) * fadeGreen);
      op(tv, P(2, f.triFold, .45) * fadeTri);
      [rectV, rectH, greenV, greenH, triV].forEach(function (e) { op(e, 1); });
      pop(counts[3], xName[3], 308, trapNo);
      pop(counts[2], xName[2], 308, triOne);
      pop(counts[1], xName[1], 308, greenTwo);
      pop(counts[0], xName[0], 308, rectTwo);
      pop(notes[0], 380, 390, P(1, f.trapSide, .6) * fadeTrap);
      pop(notes[1], 380, 390, P(3, f.greenH, .6) * fadeGreen);
      pop(notes[2], 380, 390, P(2, f.triOne, .6) * fadeTri);
      pop(notes[3], 380, 390, P(4, f.rectTwo, .6) * fadeRect * (1 - P(5, f.diagonal, .4)));
      var d = grid.P(2, 2), e = grid.P(6, 4), dd = P(5, f.diagonal, .6);
      lnSet(badDiagonal, dd, d[0], d[1], e[0], e[1]);
      at(badMark, grid.P(5.4, 3.7)[0], grid.P(5.4, 3.7)[1]);
      op(badMark, P(5, f.corners, .45));
      pop(diagonalNote, 380, 438, P(5, f.not, .6));
      pop(final, 380, 486, P(5, f.not, .6));
      thk(x, 1, 1, 380, 350);
    };
  };
  /* ───────── ص۱۰۷: همهٔ خط‌های تقارن — ستاره، شش‌ضلعی، مربع چرخیده ───────── */
  A.alllines = function (sv, cx) {
    var W = Wf(cx), Q = qs(sv, cx, { chips: [['همهٔ خط‌های تقارن', 0, W(0, 'همهٔ خط‌های'), '#fff5f5', C.red]], gap: 220 }), L = Q.layer;
    /* همان نوار شطرنجیِ تصویر کتاب: ۲۹ ستون و ۸ ردیف؛ شکل‌ها هم روی همان خانه‌ها می‌نشینند. */
    var grid = bookGrid(L, 32, 196, 29, 8, 24, '#fff8eb'), cs = grid.cs;
    var starCells = [[0, -3], [1, -2], [2, -2], [2, -1], [3, 0], [2, 1], [2, 2], [1, 2],
      [0, 3], [-1, 2], [-2, 2], [-2, 1], [-3, 0], [-2, -1], [-2, -2], [-1, -2]];
    var star = starCells.map(function (q) { return [q[0] * cs, q[1] * cs]; });
    /* شش‌ضلعیِ کتاب کمی کشیده است؛ هنگام معرفیِ منتظم، به‌آرامی به شش‌ضلعیِ واقعی تبدیل می‌شود. */
    var HX = [[-2, 0], [-1, -2], [1, -2], [2, 0], [1, 2], [-1, 2]].map(function (q) { return [q[0] * cs, q[1] * cs]; });
    var RH = [0, 1, 2, 3, 4, 5].map(function (k) { var a = Math.PI - k * Math.PI / 3; return [Math.cos(a) * 2 * cs, -Math.sin(a) * 2 * cs]; });
    var diamond = [[0, -2], [2, 0], [0, 2], [-2, 0]].map(function (q) { return [q[0] * cs, q[1] * cs]; });
    var DEF = [
      { x: grid.P(24, 4)[0], y: grid.P(24, 4)[1], d: pd(star), col: '#1c9fd2', fill: 'rgba(116,192,252,.6)', axisR: 3 * cs + 10, ok: [1, 1, 1, 1] },
      { x: grid.P(14, 4)[0], y: grid.P(14, 4)[1], d: pd(HX), col: '#f0b13b', fill: 'rgba(255,194,74,.34)', axisR: 2 * cs + 9, ok: [1, 1, 0, 0] },
      { x: grid.P(5, 4)[0], y: grid.P(5, 4)[1], d: pd(diamond), col: '#633392', fill: 'rgba(103,60,160,.5)', axisR: 2 * cs + 9, ok: [1, 1, 1, 1] }
    ];
    var ANG = [90, 0, 45, 135];
    var cards = DEF.map(function (o) {
      var c = g(L), sp = pth(c, o.d, o.fill, o.col, 3);
      var tl = ANG.map(function () { return tryLine(c, o.axisR); });
      return { c: c, sp: sp, tl: tl, o: o };
    });
    var hx6 = [0, 1, 2, 3, 4, 5].map(function () { return tryLine(cards[1].c, 2 * cs + 9); });
    var cnt = ['4 خط', '2 خط', '4 خط'].map(function (s, k) { return lab(sv, L, s, { size: 19, bg: [C.blue, '#f08c00', C.violet][k], fill: '#fff' }); });
    var c6 = lab(sv, L, 'منتظم: 6 خط', { size: 19, bg: C.green, fill: '#fff' });
    var wheel = g(L); S(wheel, 'circle', { r: 46, fill: '#fff', stroke: '#ced4da', 'stroke-width': 2 }); ANG.forEach(function (a, k) { var r = a * Math.PI / 180; S(wheel, 'line', { x1: -Math.cos(r) * 40, y1: Math.sin(r) * 40, x2: Math.cos(r) * 40, y2: -Math.sin(r) * 40, stroke: [C.red, C.blue, C.green, C.orange][k], 'stroke-width': 4, 'stroke-linecap': 'round' }); });
    var wl = lab(sv, L, 'عمودی، افقی، دو مورب', { size: 17, bg: '#fff9db', fill: '#7a4b00' });
    var thk = think(sv, L), bs = K.burst(L, 16);
    var f = { w: W(1, 'چهار جهت'), s: W(2, 'از وسطِ عمودی'), sh: W(2, 'از وسطِ افقی'), sd: W(2, 'از دو قطر'), s4: W(2, 'چهار خط تقارن دارد'), h: W(3, 'خط عمودی از وسط'), hd: W(3, 'ولی مورب‌ها نه'), h2: W(3, 'پس دو خط'), d: W(4, 'چهار خط تقارن'), dd: W(4, 'دو قطرش'), dm: W(4, 'دو خطی که'), r: W(5, 'شش‌ضلعیِ منتظم'), r6: W(5, 'شش خط تقارن') };
    var TM = [[[2, f.s], [2, f.sh], [2, f.sd], [2, f.sd + .06]], [[3, f.h], [3, f.h + .1], [3, f.hd - .03], [3, f.hd + .03]], [[4, f.dd], [4, f.dd + .06], [4, f.dm], [4, f.dm + .06]]];
    return function (t, P, x) {
      var sh = Q.draw(t, P, x);
      pop(wheel, 380, 126, P(1, f.w, .6) * (1 - P(2, 0, .5))); pop(wl, 380, 190, P(1, f.w + .1, .6) * (1 - P(2, 0, .5)));
      var morph = P(5, f.r, 1.4);
      cards.forEach(function (o, k) {
        pop(o.c, o.o.x, o.o.y, P(0, .3 + k * .1, .6));
        o.tl.forEach(function (fn, j) { var tm = TM[k][j], a = P(tm[0], tm[1], .8); fn(k === 1 ? a * (1 - morph) : a, ANG[j], o.o.ok[j], P(tm[0], tm[1] + .1, .6)); });
        pop(cnt[k], o.o.x, 410, P([2, 3, 4][k], [f.s4, f.h2, f.d][k], .6) * (k === 1 ? 1 - morph : 1));
      });
      if (morph > 0) cards[1].sp.setAttribute('d', pd(HX.map(function (q, j) { return [lerp(q[0], RH[j][0], eio(morph)), lerp(q[1], RH[j][1], eio(morph))]; })));
      else cards[1].sp.setAttribute('d', DEF[1].d);
      hx6.forEach(function (fn, j) { fn(P(5, f.r6 - .1 + j * .03, .6), j * 30 + (j % 2 ? 0 : 0), true); });
      pop(c6, 380, 410, P(5, f.r6, .6));
      thk(x, sh, 0, 380, 460);
      bAt(bs, DEF[0].x, DEF[0].y, t, x, 2, f.s4);
    };
  };

  /* ───── ابزارهای اندازه‌گیری (بدون شطرنجی): خط‌کش، گونیا، علامت قائمه، پیکان چرخش ───── */
  /* خط‌کش: صفرش در (۰،۰)، لبهٔ بالایی‌اش روی y=۰، cm پیکسل در هر سانتی‌متر */
  function ruler(p, cm, n, rev) {
    var c = g(p), sg = rev ? -1 : 1; K.rr(c, rev ? -cm * n - 20 : -20, 0, cm * n + 40, 42, 5, 'rgba(255,224,150,.96)', '#e0b04a', 2);
    for (var i = 0; i <= n * 10; i++) { var X = sg * i * cm / 10; S(c, 'line', { x1: X, x2: X, y1: 0, y2: i % 10 ? (i % 5 ? 7 : 11) : 16, stroke: '#7a4b00', 'stroke-width': i % 10 ? 1 : 1.8 }); }
    for (i = 0; i <= n; i++) T(c, sg * i * cm, 29, String(i), { size: 14, w: 800, fill: '#7a4b00', ltr: true });
    op(c, 0); return c;
  }
  /* گونیا: گوشهٔ قائمه در (۰،۰)، یک ضلع رو به بالا (روی خط تقارن) و یک ضلع رو به چپ (روی خط عمود) */
  function gonia(p, s) {
    s = s || 1; var c = g(p);
    pth(c, pd([[0, 0], [0, -92 * s], [-132 * s, 0]]), 'rgba(255,135,80,.55)', '#e8590c', 2.5);
    pth(c, pd([[-16 * s, -16 * s], [-16 * s, -46 * s], [-60 * s, -16 * s]]), 'rgba(255,255,255,.75)', '#e8590c', 1.5);
    op(c, 0); return c;
  }
  /* علامت قائمه در (۰،۰) که با at(…, زاویه) می‌چرخد */
  function rmark(p, col, s) { var c = g(p); S(c, 'path', { d: 'M0 -' + (s || 13) + ' L-' + (s || 13) + ' -' + (s || 13) + ' L-' + (s || 13) + ' 0', fill: 'none', stroke: col || C.red, 'stroke-width': 2.5 }); op(c, 0); return c; }
  /* پیکان چرخش دور (cx،cy): cw=true مثل عقربهٔ ساعت */
  function spin(p, cx0, cy0, r, cw, col) {
    var c = g(p), pts = [], i, N = 40, a0 = 110 * Math.PI / 180, sw = 290 * Math.PI / 180;
    for (i = 0; i <= N; i++) { var a = a0 + sw * i / N; pts.push([cx0 + r * Math.cos(a), cy0 + (cw ? 1 : -1) * r * Math.sin(a)]); }
    var d = 'M' + pts.map(function (q) { return q[0].toFixed(1) + ' ' + q[1].toFixed(1); }).join(' L');
    var pa = S(c, 'path', { d: d, fill: 'none', stroke: col, 'stroke-width': 4, 'stroke-linecap': 'round', pathLength: 1, 'stroke-dasharray': 1, 'stroke-dashoffset': 1 });
    var e = pts[N], e0 = pts[N - 2], hd = S(c, 'path', { d: 'M-11 -8 L4 0 L-11 8 Z', fill: col }); at(hd, e[0], e[1], 1, Math.atan2(e[1] - e0[1], e[0] - e0[0]) * 180 / Math.PI);
    op(c, 0);
    return { g: c, set: function (a) { op(c, a > 0 ? 1 : 0); pa.setAttribute('stroke-dashoffset', (1 - eio(a)).toFixed(3)); op(hd, a > .95 ? 1 : 0); } };
  }
  /* راهنمای قرینه: از a عمود تا b کشیده می‌شود؛ دو خط کوچکِ «هم‌اندازه» روی دو نیمه، و نقطهٔ قرینه در b */
  function mdot(p, a, b, colB, rB) {
    var c = g(p), gl = ln(c, '#868e96', 2.5, '6 5'), mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / L * 6, ny = (b[0] - a[0]) / L * 6;
    var tk = [.25, .75].map(function (q) { var x0 = lerp(a[0], b[0], q), y0 = lerp(a[1], b[1], q); return S(c, 'line', { x1: x0 - nx, y1: y0 - ny, x2: x0 + nx, y2: y0 + ny, stroke: C.orange, 'stroke-width': 3, 'stroke-linecap': 'round' }); });
    var d2 = g(c); S(d2, 'circle', { r: rB || 7, fill: colB || C.green, stroke: '#fff', 'stroke-width': 2 });
    return { g: c, d2: d2, m: [mx, my], set: function (u, fd) {
      fd = fd == null ? 1 : fd; lnSet(gl, u, a[0], a[1], b[0], b[1]); op(gl, u > 0 ? fd : 0);
      op(tk[0], cl((u - .3) * 6) * fd); op(tk[1], cl((u - .85) * 8) * fd); pop(d2, b[0], b[1], cl((u - .82) / .18));
    } };
  }
  function pdot(p, x, y, col, r) { var c = g(p); S(c, 'circle', { cx: x, cy: y, r: r || 7, fill: col || C.blue, stroke: '#fff', 'stroke-width': 2 }); return c; }

  /* ساخت با ابزار: a نقطه، f پای عمود روی خط تقارن، m قرینه. مراحل با st = {g,p,r,rd,x,s,mk,fo} (هر کدام ۰ تا ۱):
     g گونیا می‌لغزد و گوشه‌اش روی خط می‌نشیند؛ p خط عمود؛ r خط‌کش با صفر روی نقطه؛ rd خواندن فاصله؛ x ادامه آن طرف؛ s جمع؛ mk علامت؛ fo محو ابزارها */
  function cons(sv, L, o) {
    var a = o.a, f = o.f, m = o.m, th = Math.atan2(m[1] - a[1], m[0] - a[0]), thd = th * 180 / Math.PI, pr = Math.atan2(a[1] - f[1], a[0] - f[0]);
    var rev = Math.cos(th) < -.01, sg = rev ? -1 : 1, nx = -Math.sin(th), ny = Math.cos(th), ux = Math.cos(pr), uy = Math.sin(pr), OF = sg * (o.off || -26), LO = sg * (o.loff || -50);
    var go = gonia(L, o.gs || .7), pp = ln(L, C.ink, o.w || 3), ex = ln(L, C.ink, o.w || 3, '8 6'), rm = rmark(L, C.red, o.rs || 11);
    var ru = ruler(L, o.cm, o.n, rev), z0 = S(L, 'circle', { r: 11, fill: 'none', stroke: GOLD, 'stroke-width': 4 }), rd = S(L, 'circle', { r: 9, fill: 'rgba(255,212,59,.65)', stroke: '#f08c00', 'stroke-width': 2 }); op(z0, 0); op(rd, 0);
    var d1 = dbl(sv, L, C.violet, o.d1), d2 = dbl(sv, L, C.green, o.d2 || o.d1);
    var sm = o.sum ? ch(sv, o.sl || L, o.sum, { size: o.ss || 19, bg: '#fff', fill: C.ink, stroke: '#ffd43b' }) : null;
    var mk = S(L, 'line', { stroke: C.green, 'stroke-width': o.w ? o.w + 1 : 4, 'stroke-linecap': 'round' }); op(mk, 0);
    function P2(q, k) { return [q[0] + nx * k, q[1] + ny * k]; }
    return function (st) {
      var fo = 1 - (st.fo || 0), g0 = st.g || 0, r0 = st.r || 0;
      at(go, f[0] + ux * (1 - eo(g0)) * 120, f[1] + uy * (1 - eo(g0)) * 120, 1, pr * 180 / Math.PI - 180); op(go, cl(g0 * 3) * (1 - cl(r0 * 2)) * fo);
      lnSet(pp, st.p || 0, a[0], a[1], f[0], f[1]); if ((st.p || 0) > 0) op(pp, .4 + .6 * fo);
      at(rm, f[0], f[1], 1, pr * 180 / Math.PI - 180); op(rm, cl(((st.p || 0) - .7) * 4) * fo);
      at(ru, a[0] + sg * nx * (1 - eo(r0)) * 70, a[1] + sg * ny * (1 - eo(r0)) * 70, 1, rev ? thd - 180 : thd); op(ru, cl(r0 * 3) * fo);
      at(z0, a[0], a[1]); op(z0, glow(cl(r0 * 1.6 - .4)) * fo);
      var b1 = P2(a, OF), b2 = P2(f, OF), b3 = P2(m, OF), l1 = P2([(a[0] + f[0]) / 2, (a[1] + f[1]) / 2], LO), l2 = P2([(f[0] + m[0]) / 2, (f[1] + m[1]) / 2], o.loff2 ? sg * o.loff2 : LO);
      at(rd, f[0] + nx * 12, f[1] + ny * 12); op(rd, cl((st.rd || 0) * 3) * fo);
      d1.set(st.rd || 0, b1[0], b1[1], b2[0], b2[1], l1[0], l1[1], fo);
      lnSet(ex, st.x || 0, f[0], f[1], m[0], m[1]); if ((st.x || 0) > 0) op(ex, .4 + .6 * fo);
      d2.set(st.x || 0, b2[0], b2[1], b3[0], b3[1], l2[0], l2[1], fo);
      if (sm) wb(sm, o.sx, o.sy, st.s || 0, fo);
      var k = st.mk || 0, q1 = P2(m, -12), q2 = P2(m, -12 + 28 * eo(k)); mk.setAttribute('x1', q1[0]); mk.setAttribute('y1', q1[1]); mk.setAttribute('x2', q2[0]); mk.setAttribute('y2', q2[1]); op(mk, k > 0 ? fo : 0);
    };
  }

  /* ───────── ص۱۰۷ فعالیت ۱: روش آموزگار با گونیا و خط‌کش ───────── */
  A.ruler = function (sv, cx) {
    var W = Wf(cx), Q = qs(sv, cx, { chips: [['قرینهٔ نقطهٔ آ', 0, W(0, 'قرینهٔ نقطهٔ آ'), '#e7f5ff', C.blue], ['سه مرحله', 0, W(0, 'مانند'), '#fff4e6', C.orange]], gap: 240 }), L = Q.layer;
    var CM = 64, AX = 400, Y = 250, XA = AX - 2.5 * CM, XM = AX + 2.5 * CM;
    var paper = K.card(sv, L, 690, 300, { fill: '#fffef8', stroke: '#e9dfc9' });
    var axl = ln(L, C.blue, 4.5), dA = dot(L, 'آ', C.red, -4, -20);
    var noG = g(L); for (var i = 0; i <= 4; i++) { S(noG, 'line', { x1: -40 + i * 20, x2: -40 + i * 20, y1: -40, y2: 40, stroke: '#c5d3e6', 'stroke-width': 2 }); S(noG, 'line', { y1: -40 + i * 20, y2: -40 + i * 20, x1: -40, x2: 40, stroke: '#c5d3e6', 'stroke-width': 2 }); }
    var noX = cross(noG, .9); at(noX, 30, -30);
    var meas = lab(sv, L, 'به جای شمردن: اندازه می‌گیریم', { size: 17, bg: '#fff9db', fill: '#7a4b00' });
    var go = gonia(L), perp = ln(L, C.ink, 3.5), ext = ln(L, C.ink, 3.5, '9 6'), rm = rmark(L, C.red);
    var why = lab(sv, L, 'نقطه و قرینه‌اش روی یک خطِ عمودند', { size: 16, bg: '#fff5f5', fill: C.red });
    var rul = ruler(L, CM, 6), zr = S(L, 'circle', { r: 13, fill: 'none', stroke: GOLD, 'stroke-width': 5 }); op(zr, 0);
    var d1 = dbl(sv, L, C.violet, '2٫5 سانتی‌متر'), d2 = dbl(sv, L, C.green, '2٫5 سانتی‌متر');
    var g25 = S(L, 'circle', { r: 11, fill: 'rgba(255,212,59,.6)', stroke: '#f08c00', 'stroke-width': 2 }); op(g25, 0);
    var sum = ch(sv, L, '2٫5 + 2٫5 = 5', { size: 22, bg: '#fff', fill: C.ink, stroke: '#ffd43b' });
    var mk5 = S(L, 'line', { stroke: C.green, 'stroke-width': 4, 'stroke-linecap': 'round' }); op(mk5, 0);
    var dM = dot(L, 'قرینهٔ آ', C.green, 0, 68);
    var thk = think(sv, L), bs = K.burst(L, 16);
    var f = { ng: W(1, 'شطرنجی نداریم'), ms: W(1, 'پس به جای شمردن'), gn: W(1, 'با گونیا'), g1: W(2, 'گونیا را روی'), pp: W(2, 'خطی عمود'), why: W(2, 'چرا عمود'), al: W(2, 'همیشه روی'),
      r: W(3, 'را روی این خط'), z: W(3, 'صفر روی'), n25: W(3, 'عدد دو و نیم'), dist: W(3, 'پس فاصلهٔ'), ex: W(4, 'آن طرف خط ادامه'), sm: W(4, 'دو و نیم به'), m5: W(4, 'روی عدد پنج'), q: W(4, 'این، قرینهٔ') };
    return function (t, P, x) {
      var sh = Q.draw(t, P, x);
      pop(paper, 380, 262, P(0, 0, .6)); lnSet(axl, P(0, .05, 1), AX, 120, AX, 400); pop(dA, XA, Y, P(0, .15, .5));
      var gOut = 1 - P(1, f.gn, .6);
      pop(noG, 140, 170, P(1, f.ng, .6) * gOut); pop(noX, 30, -30, P(1, f.ng + .08, .5) * gOut, .9);
      pop(meas, 380, 448, P(1, f.ms, .6) * (1 - P(2, 0, .5)));
      /* مرحلهٔ اول: گونیا از چپ می‌لغزد و گوشهٔ قائمه‌اش روی خط تقارن می‌نشیند */
      var ga = P(2, f.g1, 1.2), gOff = 1 - P(3, 0, .6); at(go, AX - (1 - eo(ga)) * 200, Y); op(go, cl(ga * 3) * gOff);
      lnSet(perp, P(2, f.pp, 1.2), XA, Y, AX, Y); at(rm, AX, Y); op(rm, P(2, f.pp + .1, .5));
      pop(why, 380, 448, P(2, f.why, .6) * (1 - P(3, 0, .5)));
      /* مرحلهٔ دوم: خط‌کش زیر خط، صفر روی آ، خط تقارن روی ۲٫۵ */
      var ra = P(3, f.r, 1); at(rul, XA, Y + (1 - eo(ra)) * 110); op(rul, cl(ra * 3));
      at(zr, XA, Y); op(zr, glow(P(3, f.z, 1.4)));
      at(g25, AX, Y + 14); op(g25, P(3, f.n25, .5));
      d1.set(P(3, f.n25 + .05, 1.1), XA, Y - 40, AX, Y - 40, (XA + AX) / 2, Y - 66);
      /* مرحلهٔ سوم: همان ۲٫۵ آن طرف خط → ۵ */
      lnSet(ext, P(4, f.ex, 1.2), AX, Y, XM, Y); d2.set(P(4, f.ex + .05, 1.1), AX, Y - 40, XM, Y - 40, (AX + XM) / 2, Y - 66);
      wb(sum, 380, 146, P(4, f.sm, 1.6));
      var m5 = P(4, f.m5, .6); mk5.setAttribute('x1', XM); mk5.setAttribute('x2', XM); mk5.setAttribute('y1', Y - 12); mk5.setAttribute('y2', Y + 18 * m5); op(mk5, m5);
      pop(dM, XM, Y, P(4, f.m5 + .06, .5));
      thk(x, sh, 0, 380, 450);
      bAt(bs, XM, Y, t, x, 4, f.m5 + .08);
    };
  };

  /* ───────── ص۱۰۷ فعالیت ۲: قرینهٔ آ و ب با روش آموزگار ───────── */
  A.ruler2 = function (sv, cx) {
    var W = Wf(cx), Q = qs(sv, cx, { chips: [['قرینهٔ آ و ب', 0, W(0, 'نقطه‌های آ'), '#e7f5ff', C.blue], ['به روش آموزگار', 0, W(0, 'به روش'), '#fff4e6', C.orange]], gap: 240 }), L = Q.layer;
    var CM = 60, AX = 430, pA = [340, 150], pB = [250, 330], mA = [520, 150], mB = [610, 330];
    var paper = K.card(sv, L, 690, 330, { fill: '#fffef8', stroke: '#e9dfc9' });
    var flap = g(L); K.rr(flap, 35, 97, AX - 35, 330, 14, 'rgba(116,192,252,.28)', '#74c0fc', 2); pdot(flap, pA[0], pA[1], C.red, 9); pdot(flap, pB[0], pB[1], C.blue, 9); op(flap, 0);
    var axl = ln(L, C.pink, 4.5), dA = dot(L, 'آ', C.red, -4, -20), dB = dot(L, 'ب', C.blue, -4, -20);
    var goA = gonia(L, .8), goB = gonia(L, .8), pAl = ln(L, C.ink, 3), pBl = ln(L, C.ink, 3), eAl = ln(L, C.ink, 3, '8 6'), eBl = ln(L, C.ink, 3, '8 6');
    var rA = ruler(L, CM, 4), rB = ruler(L, CM, 7);
    var a1 = dbl(sv, L, C.violet, '1٫5'), a2 = dbl(sv, L, C.green, '1٫5'), b1 = dbl(sv, L, C.violet, '3'), b2 = dbl(sv, L, C.green, '3');
    var dMA = dot(L, 'آ′', C.green, 0, -22), dMB = dot(L, 'ب′', C.green, 0, -22);
    var cA = lab(sv, L, 'آ تا خط: 1٫5 سانتی‌متر', { size: 17, bg: '#f3f0ff', fill: C.violet }), cB = lab(sv, L, 'ب تا خط: 3 سانتی‌متر', { size: 17, bg: '#f3f0ff', fill: C.violet });
    var x2 = ch(sv, L, '1٫5 × 2 = 3', { size: 18, bg: '#fff4e6', fill: C.orange, stroke: '#ffc078' });
    var okA = tick(L, .65), okB = tick(L, .65);
    var bad = ln(L, C.red, 3, '8 6'), bx = cross(L, .6), badL = lab(sv, L, 'خط‌کش کج، جای غلط', { size: 16, bg: '#fff5f5', fill: C.red }), gd = S(L, 'circle', { r: 16, fill: 'none', stroke: GOLD, 'stroke-width': 5 }); op(gd, 0);
    var thk = think(sv, L), bs = K.burst(L, 16);
    var f = { g: W(1, 'اول با گونیا'), pp: W(1, 'خطی عمود'), r: W(1, 'بعد با خط'), s: W(1, 'همان اندازه را'), far: W(2, 'از خط دورتر'), x2: W(2, 'دو برابر آ'), st: W(2, 'همان سه مرحله'), m: W(2, 'پس قرینهٔ ب'),
      ch: W(3, 'امتحان کن'), fold: W(3, 'تا کنی'), bb: W(3, 'و ب روی'), rem: W(4, 'یادت باشد'), same: W(4, 'همان خط عمود'), kj: W(4, 'اگر کج'), wr: W(4, 'ولی قرینه') };
    return function (t, P, x) {
      var sh = Q.draw(t, P, x), fd = 1 - .7 * P(3, 0, .6), fo = 1 - P(3, 0, .6);
      pop(paper, 380, 262, P(0, 0, .6)); lnSet(axl, P(0, .05, 1), AX, 110, AX, 415); pop(dA, pA[0], pA[1], P(0, .12, .5)); pop(dB, pB[0], pB[1], P(0, .18, .5));
      /* نقطهٔ آ: گونیا، خط عمود، خط‌کش، همان اندازه آن طرف */
      var ga = P(1, f.g, 1); at(goA, AX - (1 - eo(ga)) * 160, pA[1]); op(goA, cl(ga * 3) * (1 - P(1, f.r, .5)));
      lnSet(pAl, P(1, f.pp, 1), pA[0], pA[1], AX, pA[1]); op(pAl, P(1, f.pp, 1) > 0 ? fd : 0);
      var ra = P(1, f.r, .9); at(rA, pA[0], pA[1] + (1 - eo(ra)) * 80); op(rA, cl(ra * 3) * (1 - P(2, 0, .6)));
      a1.set(P(1, f.r + .08, 1), pA[0], pA[1] - 28, AX, pA[1] - 28, (pA[0] + AX) / 2, pA[1] - 52, fo);
      lnSet(eAl, P(1, f.s, 1), AX, pA[1], mA[0], mA[1]); op(eAl, P(1, f.s, 1) > 0 ? fd : 0);
      a2.set(P(1, f.s + .04, 1), AX, pA[1] - 28, mA[0], pA[1] - 28, (AX + mA[0]) / 2, pA[1] - 52, fo);
      pop(dMA, mA[0], mA[1], P(1, f.s + .14, .5));
      /* نقطهٔ ب: دو برابر دورتر */
      var fb = 1 - P(4, 0, .5); pop(cA, 600, 470, P(2, f.far, .6) * fb);
      var gb = P(2, f.st, 1); at(goB, AX - (1 - eo(gb)) * 160, pB[1]); op(goB, cl(gb * 3) * (1 - P(2, f.st + .15, .5)));
      lnSet(pBl, P(2, f.far, 1), pB[0], pB[1], AX, pB[1]); op(pBl, P(2, f.far, 1) > 0 ? fd : 0);
      var rb = P(2, f.st + .12, .9); at(rB, pB[0], pB[1] + (1 - eo(rb)) * 80); op(rB, cl(rb * 3) * (1 - P(3, 0, .6)));
      b1.set(P(2, f.far + .05, 1), pB[0], pB[1] - 28, AX, pB[1] - 28, (pB[0] + AX) / 2, pB[1] - 52, fo);
      pop(cB, 160, 470, P(2, f.x2, .6) * fb); wb(x2, 380, 470, P(2, f.x2 + .04, 1.4), fb);
      lnSet(eBl, P(2, f.m, 1.2), AX, pB[1], mB[0], mB[1]); op(eBl, P(2, f.m, 1.2) > 0 ? fd : 0);
      b2.set(P(2, f.m + .04, 1.2), AX, pB[1] - 28, mB[0], pB[1] - 28, (AX + mB[0]) / 2, pB[1] - 52, fo);
      pop(dMB, mB[0], mB[1], P(2, f.m + .16, .5));
      /* امتحان: نیمهٔ چپ کاغذ تا می‌شود و آ و ب روی قرینه‌هایشان می‌افتند */
      flip(flap, AX, true, P(3, f.fold, 1.6) * (1 - P(3, f.bb + .2, 1)));
      pop(okA, mA[0] + 34, mA[1] + 30, P(3, f.fold + .2, .5)); pop(okB, mB[0] + 34, mB[1] + 30, P(3, f.bb, .5));
      /* خط‌کش کج: قرینه جای غلط می‌افتد */
      var tl = 22 * Math.PI / 180, ex2 = [pB[0] + 360 * Math.cos(tl), pB[1] - 360 * Math.sin(tl)];
      lnSet(bad, P(4, f.kj, 1.2), pB[0], pB[1], ex2[0], ex2[1]); pop(bx, ex2[0], ex2[1], P(4, f.wr, .5), .6);
      pop(badL, 380, 470, P(4, f.wr, .6)); at(gd, mB[0], mB[1]); op(gd, P(4, f.same, .5) * (1 - P(4, f.kj, .4)) + P(4, f.wr + .1, .5));
      thk(x, sh, 0, 380, 450);
      bAt(bs, mB[0], mB[1], t, x, 2, f.m + .18);
    };
  };

  /* ───────── ص۱۰۷ فعالیت ۳: مثلث آبپ؛ قرینهٔ هر رأس با گونیا و خط‌کش؛ جهت چرخش برعکس ───────── */
  A.twotri = function (sv, cx) {
    var W = Wf(cx), Q = qs(sv, cx, { chips: [['آبپ را وصل کن', 0, W(0, 'به هم وصل'), '#e7f5ff', C.blue], ['رابطهٔ دو شکل؟', 0, W(0, 'چه رابطه'), '#ebfbee', C.green]], gap: 240 }), L = Q.layer;
    var CM = 50, AX = 400, DS = [1.5, 3.5, 1.5], YV = [138, 258, 372];
    var V = DS.map(function (d, k) { return [AX - d * CM, YV[k]]; }), N = ['آ', 'ب', 'پ'], M = V.map(function (v) { return [2 * AX - v[0], v[1]]; });
    var paper = K.card(sv, L, 690, 370, { fill: '#fffef8', stroke: '#e9dfc9' });
    var flapG = g(L); S(flapG, 'path', { d: pd(V), fill: 'rgba(116,192,252,.5)', stroke: C.blue, 'stroke-width': 3 }); op(flapG, 0);
    var axl = ln(L, C.pink, 4.5), fT = poly(L, V, 'none', 'rgba(116,192,252,.35)'), fM = poly(L, M, 'none', 'rgba(105,219,124,.35)');
    var eT = [0, 1, 2].map(function () { return ln(L, C.blue, 4.5); }), eM = [0, 1, 2].map(function () { return ln(L, C.green, 4.5); });
    var HC = [GOLD, '#f783ac', '#66d9e8'], hT = [0, 1, 2].map(function (k) { return ln(L, HC[k], 12); }), hM = [0, 1, 2].map(function (k) { return ln(L, HC[k], 12); });
    var vd = V.map(function (v, k) { return dot(L, N[k], C.blue, -24, k === 2 ? 26 : -20); });
    var DT = ['1٫5', '3٫5', '1٫5'], SUM = ['1٫5 + 1٫5 = 3', '3٫5 + 3٫5 = 7', '1٫5 + 1٫5 = 3'];
    var CS = V.map(function (v, k) { return cons(sv, L, { a: v, f: [AX, v[1]], m: M[k], cm: CM, n: k === 1 ? 8 : 4, d1: DT[k], sum: SUM[k], sx: 380, sy: 470, off: -24, loff: -46 }); });
    var md = M.map(function (m, k) { return dot(L, N[k] + '′', C.green, 24, k === 2 ? 26 : -20); });
    var vh = [0, 1, 2].map(function () { var c = S(L, 'circle', { r: 20, fill: 'none', stroke: GOLD, 'stroke-width': 5 }); op(c, 0); return c; });
    var step = ['مرحلهٔ ۱: گونیا و خط عمود', 'مرحلهٔ ۲: اندازه با خط‌کش', 'مرحلهٔ ۳: همان اندازه آن طرف'].map(function (q, k) { return lab(sv, L, q, { size: 15, bg: ['#fff4e6', '#f3f0ff', '#ebfbee'][k], fill: [C.orange, C.violet, C.green][k] }); });
    var cT = [(V[0][0] + V[1][0] + V[2][0]) / 3, (V[0][1] + V[1][1] + V[2][1]) / 3], cM = [2 * AX - cT[0], cT[1]];
    var sT = spin(L, cT[0], cT[1], 26, false, C.blue), sM = spin(L, cM[0], cM[1], 26, true, C.green);
    var trav = S(L, 'circle', { r: 9, fill: GOLD, stroke: '#f08c00', 'stroke-width': 2 }), trav2 = S(L, 'circle', { r: 9, fill: GOLD, stroke: '#f08c00', 'stroke-width': 2 }); op(trav, 0); op(trav2, 0);
    var tri = lab(sv, L, 'مثلث آبپ', { size: 17, bg: '#e7f5ff', fill: C.blue }), tri2 = lab(sv, L, 'باز هم مثلث', { size: 17, bg: '#ebfbee', fill: C.green });
    var rel = lab(sv, L, 'قرینهٔ یکدیگرند: ضلع‌ها و زاویه‌ها برابر', { size: 17, bg: '#fff9db', fill: '#7a4b00' });
    var ccw = lab(sv, L, 'برعکسِ عقربهٔ ساعت', { size: 16, bg: '#e7f5ff', fill: C.blue }), cw = lab(sv, L, 'مثل عقربهٔ ساعت', { size: 16, bg: '#ebfbee', fill: C.green });
    var thk = think(sv, L), bs = K.burst(L, 16);
    /* سوزن‌ها: برای هر رأس [گونیا، عمود، خط‌کش، صفر، خواندن، ادامه، جمع، علامت، قرینه] */
    var T3 = [
      [W(2, 'گونیا را روی'), W(2, 'خطی عمود'), W(2, 'خط‌کش را روی'), W(2, 'صفرش روی'), W(2, 'روی عدد یک و نیم'), W(2, 'آن طرف خط ادامه'), W(2, 'یک و نیم به'), W(2, 'روی عدد سه علامت'), W(2, 'این، قرینهٔ آ')],
      [W(3, 'گونیا روی خط'), W(3, 'خط عمود از ب'), W(3, 'خط‌کش با صفر'), W(3, 'خط‌کش با صفر') + .03, W(3, 'روی عدد سه و نیم'), W(3, 'از آ دورتر'), W(3, 'سه و نیم به'), W(3, 'روی عدد هفت'), W(3, 'این، قرینهٔ ب')],
      [W(4, 'گونیا و خط'), W(4, 'خط عمود از پ'), W(4, 'خط‌کش نشان'), W(4, 'خط‌کش نشان') + .03, W(4, 'یک و نیم سانتی'), W(4, 'یک و نیم سانتی') + .1, W(4, 'یک و نیم به'), W(4, 'روی عدد سه'), W(4, 'این، قرینهٔ پ')]];
    var f = { cn: W(1, 'به هم وصل'), tr: W(1, 'یک مثلث'), sep: W(1, 'جداگانه'), con: W(5, 'سه قرینه را'), e0: W(5, 'قرینهٔ آ به'), e1: W(5, 'قرینهٔ ب به'), e2: W(5, 'قرینهٔ پ به'), tr2: W(5, 'باز هم یک مثلث'),
      rel: W(6, 'قرینهٔ یکدیگرند'), dd: W(6, 'دو به دو برابر'), fold: W(6, 'تا کنیم'), on: W(6, 'روی هم می'), go: W(7, 'از آ به ب'), cw: W(7, 'مثل عقربه') };
    function walk(el, pts, a) { if (a <= 0 || a >= 1) { op(el, 0); return; } op(el, 1); var u = a * 3, k = Math.min(2, Math.floor(u)), q = eio(u - k), p0 = pts[k], p1 = pts[(k + 1) % 3]; at(el, lerp(p0[0], p1[0], q), lerp(p0[1], p1[1], q)); }
    return function (t, P, x) {
      var sh = Q.draw(t, P, x), fd = 1 - .8 * P(6, 0, .6);
      pop(paper, 380, 255, P(0, 0, .6)); lnSet(axl, P(0, .05, 1), AX, 78, AX, 432);
      vd.forEach(function (d, k) { pop(d, V[k][0], V[k][1], P(0, .1 + .05 * k, .5)); });
      /* سه نقطه به هم وصل می‌شوند */
      [0, 1, 2].forEach(function (k) { var a = V[k], b = V[(k + 1) % 3]; lnSet(eT[k], P(1, f.cn + k * .06, .7), a[0], a[1], b[0], b[1]); op(eT[k], P(1, f.cn + k * .06, .7) > 0 ? 1 - .55 * P(2, 0, .6) * (1 - P(5, 0, .6)) : 0); });
      fT.set(0, P(1, f.tr, .6) * (1 - .7 * P(2, 0, .6) * (1 - P(5, 0, .6)))); pop(tri, 160, 470, P(1, f.tr, .6) * (1 - P(2, 0, .5)));
      /* هر رأس جداگانه: سه مرحلهٔ گونیا و خط‌کش */
      CS.forEach(function (c, k) {
        var i = 2 + k, n = T3[k];
        c({ g: P(i, n[0], 1), p: P(i, n[1], 1), r: P(i, n[2], .9), rd: P(i, n[4], 1), x: P(i, n[5], 1.1), s: P(i, n[6], 1.4), mk: P(i, n[7], .5), fo: P(i + 1, 0, .6) });
        pop(md[k], M[k][0], M[k][1], P(i, n[8], .5));
        at(vh[k], V[k][0], V[k][1]); op(vh[k], glow(P(i, 0, 1.4)));
      });
      /* برچسب مرحله‌ها فقط برای رأس آ */
      var s0 = T3[0];
      step.forEach(function (e, k) { var a = P(2, [s0[0], s0[2], s0[5]][k], .5) * (1 - P(2, [s0[2], s0[5], s0[8]][k], .4)); pop(e, 160, 470, a); });
      /* قرینه‌ها به همان ترتیب وصل می‌شوند */
      [0, 1, 2].forEach(function (k) { var a = M[k], b = M[(k + 1) % 3]; lnSet(eM[k], P(5, [f.e0, f.e1, f.e2][k], .8), a[0], a[1], b[0], b[1]); });
      fM.set(0, P(5, f.tr2, .6)); pop(tri2, 600, 470, P(5, f.tr2, .6) * (1 - P(6, 0, .5)));
      /* ضلع‌های دو به دو برابر: هر جفت با یک رنگ می‌درخشد */
      [0, 1, 2].forEach(function (k) { var gw = glow(P(6, f.dd + k * .06, 1.4)), a = V[k], b = V[(k + 1) % 3], c = M[k], d = M[(k + 1) % 3]; lnSet(hT[k], gw > 0 ? 1 : 0, a[0], a[1], b[0], b[1]); lnSet(hM[k], gw > 0 ? 1 : 0, c[0], c[1], d[0], d[1]); op(hT[k], gw * .7); op(hM[k], gw * .7); });
      flip(flapG, AX, true, P(6, f.fold, 1.6) * (1 - P(6, f.on + .12, 1)));
      pop(rel, 380, 470, P(6, f.rel, .6) * (1 - P(7, 0, .5)));
      /* جهت: نقطهٔ زرد آ، ب، پ را می‌پیماید */
      var wk = P(7, f.go, 2.4); walk(trav, V, wk); sT.set(P(7, f.go, 2)); pop(ccw, 200, 470, P(7, f.go + .1, .6));
      walk(trav2, M, P(7, f.cw - .04, 2.4)); sM.set(P(7, f.cw - .04, 2)); pop(cw, 580, 470, P(7, f.cw, .6));
      thk(x, sh, 0, 380, 460);
      bAt(bs, cM[0], cM[1], t, x, 5, f.tr2 + .05);
    };
  };

  /* ───────── ص۱۰۸ کار در کلاس ۱: نقطهٔ رنگی روی کاغذ مستطیل؛ دو قرینه با گونیا و خط‌کش ───────── */
  A.paper = function (sv, cx) {
    var W = Wf(cx), Q = qs(sv, cx, { chips: [['قرینه نسبت به خط‌های تقارن', 0, W(0, 'قرینهٔ این نقطه'), '#fff0f6', C.pink], ['روش‌های دیگر؟', 0, W(0, 'روش'), '#e7f5ff', C.blue]], gap: 280 }), L = Q.layer;
    var CM = 48, X0 = 140, X1 = 620, Y0 = 108, Y1 = 382, AV = 380, AH = 245, D = [AV - 2.5 * CM, AH + 2 * CM], MV = [AV + 2.5 * CM, D[1]], MH = [D[0], AH - 2 * CM];
    var pap = g(L); var pr = K.rr(pap, X0, Y0, X1 - X0, Y1 - Y0, 6, '#fff', '#f783ac', 3); pr.setAttribute('filter', K.shadow(sv, 4)); op(pap, 0);
    var flap = g(L); K.rr(flap, X0, Y0, AV - X0, Y1 - Y0, 4, 'rgba(255,240,246,.92)', '#f783ac', 2); pdot(flap, D[0], D[1], C.pink, 8); op(flap, 0);
    var aV = ln(L, C.red, 4, '10 7'), aH = ln(L, C.red, 4, '10 7'), hV = ln(L, GOLD, 11), hH = ln(L, GOLD, 11);
    var dD = pdot(L, D[0], D[1], C.pink, 8); op(dD, 0);
    var n2 = lab(sv, L, 'مستطیل: 2 خط تقارن', { size: 18, bg: C.teal, fill: '#fff' });
    var qq = [MV, MH].map(function (m) { var c = g(L); S(c, 'circle', { r: 16, fill: 'none', stroke: '#adb5bd', 'stroke-width': 2.5, 'stroke-dasharray': '5 4' }); T(c, 0, 2, '؟', { size: 18, fill: '#868e96', w: 900 }); op(c, 0); return c; });
    var cV = cons(sv, L, { a: D, f: [AV, D[1]], m: MV, cm: CM, n: 6, d1: '2٫5', sum: '2٫5 + 2٫5 = 5', sx: 380, sy: 420, off: -24, loff: -46 });
    var cH = cons(sv, L, { a: D, f: [D[0], AH], m: MH, cm: CM, n: 5, d1: '2', sum: '2 + 2 = 4', sx: 380, sy: 420, off: -24, loff: -44 });
    var mV = dot(L, null, C.green), mH = dot(L, null, C.blue);
    var gh = ln(L, '#ced4da', 2.5, '3 6'), gv = ln(L, '#ced4da', 2.5, '3 6');
    var hl1 = lab(sv, L, 'ارتفاع عوض نشد', { size: 16, bg: '#ebfbee', fill: C.green }), hl2 = lab(sv, L, 'چپ و راست عوض نشد', { size: 16, bg: '#e7f5ff', fill: C.blue });
    var step = ['مرحلهٔ ۱: گونیا و خط عمود', 'مرحلهٔ ۲: اندازه با خط‌کش', 'مرحلهٔ ۳: همان اندازه آن طرف'].map(function (q, k) { return lab(sv, L, q, { size: 15, bg: ['#fff4e6', '#f3f0ff', '#ebfbee'][k], fill: [C.orange, C.violet, C.green][k] }); });
    var pen = g(L); K.rr(pen, -6, -86, 12, 70, 3, '#ffd43b', '#e67700', 2); S(pen, 'path', { d: 'M-6 -16 L0 0 L6 -16 Z', fill: '#f8c291', stroke: '#e67700', 'stroke-width': 1.5 }); op(pen, 0);
    var mir = g(L); K.rr(mir, -7, -140, 14, 280, 4, 'rgba(165,216,255,.75)', '#4dabf7', 2); S(mir, 'line', { x1: -2, x2: -2, y1: -130, y2: 130, stroke: '#fff', 'stroke-width': 2.5 }); op(mir, 0);
    var M3 = [['تا کردن و فشار مداد', 540], ['آینه روی خط', 220]].map(function (q) { return [lab(sv, L, q[0], { size: 16, bg: '#fff', fill: C.ink, stroke: '#dee2e6' }), q[1]]; });
    var thk = think(sv, L), bs = K.burst(L, 16);
    var f = { n2: W(1, 'دو خط تقارن دارد'), av: W(1, 'یک خط عمودی'), ah: W(1, 'یک خط افقی'), dq: W(1, 'دو قرینه دارد'),
      v: W(2, 'نسبت به خط عمودی'), vg: W(2, 'گونیا را روی'), vp: W(2, 'خطی عمود'), vr: W(2, 'خط‌کش با صفر'), vn: W(2, 'روی عدد دو و نیم'), vx: W(2, 'مرحلهٔ سوم'), vs: W(2, 'دو و نیم به'), vm: W(2, 'روی عدد پنج'), vh: W(2, 'ارتفاع نقطه'),
      h: W(3, 'نسبت به خط افقی'), hg: W(3, 'گونیا را روی'), hp: W(3, 'عمود رو به بالا'), hr: W(3, 'خط‌کش با صفر'), hn: W(3, 'روی عدد دو'), hs: W(3, 'دو به‌علاوه'), hm: W(3, 'روی عدد چهار'), hl: W(3, 'چپ و راستِ'),
      fold: W(4, 'تا کنیم'), pen: W(4, 'با نوک مداد'), pr: W(4, 'محکم فشار'), mr: W(4, 'یا از یک آینه') };
    return function (t, P, x) {
      var sh = Q.draw(t, P, x);
      op(pap, P(0, 0, .6)); op(dD, P(0, .1, .5));
      lnSet(aV, P(1, f.av, 1), AV, Y0 - 14, AV, Y1 + 14); lnSet(aH, P(1, f.ah, 1), X0 - 14, AH, X1 + 14, AH);
      pop(n2, 380, 420, P(1, f.n2, .6) * (1 - P(2, 0, .5)));
      qq.forEach(function (q, k) { var m = [MV, MH][k]; pop(q, m[0], m[1], P(1, f.dq + k * .05, .5) * (1 - P(2 + k, k ? f.hm : f.vm, .4))); });
      /* نسبت به خط عمودی: گونیا، عمود افقی، خط‌کش ۲٫۵، ادامه تا ۵ */
      var gV = glow(P(2, f.v, 1.6)); lnSet(hV, gV > 0 ? 1 : 0, AV, Y0, AV, Y1); op(hV, gV * .55);
      cV({ g: P(2, f.vg, 1), p: P(2, f.vp, 1), r: P(2, f.vr, .9), rd: P(2, f.vn, 1), x: P(2, f.vx, 1.1), s: P(2, f.vs, 1.4), mk: P(2, f.vm, .5), fo: P(3, 0, .6) });
      pop(mV, MV[0], MV[1], P(2, f.vm + .04, .5));
      step.forEach(function (e, k) { var a = P(2, [f.vg, f.vr, f.vx][k], .5) * (1 - P(2, [f.vr, f.vx, f.vh][k], .4)); pop(e, 380, 465, a); });
      lnSet(gh, P(2, f.vh, 1), X0, D[1], X1, D[1]); op(gh, P(2, f.vh, 1) > 0 ? (1 - P(3, 0, .5)) : 0); pop(hl1, 380, 465, P(2, f.vh, .6) * (1 - P(3, 0, .5)));
      /* نسبت به خط افقی: گونیا، عمود رو به بالا، خط‌کش ۲، ادامه تا ۴ */
      var gH = glow(P(3, f.h, 1.6)); lnSet(hH, gH > 0 ? 1 : 0, X0, AH, X1, AH); op(hH, gH * .55);
      cH({ g: P(3, f.hg, 1), p: P(3, f.hp, 1), r: P(3, f.hr, .9), rd: P(3, f.hn, 1), x: P(3, f.hn + .08, 1.1), s: P(3, f.hs, 1.4), mk: P(3, f.hm, .5), fo: P(4, 0, .6) });
      pop(mH, MH[0], MH[1], P(3, f.hm + .04, .5));
      lnSet(gv, P(3, f.hl, 1), D[0], Y0, D[0], Y1); op(gv, P(3, f.hl, 1) > 0 ? (1 - P(4, 0, .5)) : 0); pop(hl2, 380, 465, P(3, f.hl, .6) * (1 - P(4, 0, .5)));
      /* روش دیگر: تا کردن و فشار مداد؛ آینه */
      var fo = P(4, f.fold, 1.4), un = P(4, f.mr - .03, 1.2); flip(flap, AV, true, fo * (1 - un));
      var pa = P(4, f.pen, .8), pp = glow(P(4, f.pr, 1)); at(pen, MV[0], MV[1] - (1 - eo(pa)) * 80 + pp * 10, 1, 14); op(pen, cl(pa * 3) * (1 - un));
      pop(M3[0][0], M3[0][1], 450, P(4, f.pen, .6)); pop(M3[1][0], M3[1][1], 450, P(4, f.mr, .6));
      var ma = P(4, f.mr, 1); at(mir, AV, AH, 1); op(mir, ma * .95);
      thk(x, sh, 0, 380, 420);
      bAt(bs, MV[0], MV[1], t, x, 2, f.vm + .06);
    };
  };

  /* ───────── ص۱۰۸ کار در کلاس ۲: قرینهٔ نقطه‌های رنگی در چهار شکل؛ ذوزنقه و مربع با گونیا و خط‌کش ───────── */
  A.dots = function (sv, cx) {
    var W = Wf(cx), Q = qs(sv, cx, { chips: [['قرینهٔ نقطه‌های رنگی', 0, W(0, 'قرینهٔ نقاط'), '#e7f5ff', C.blue], ['نسبت به خط رسم‌شده', 0, W(0, 'نسبت به خط'), '#fff0f6', C.pink]], gap: 260 }), L = Q.layer;
    var XS = [650, 470, 290, 110], YC = 245, CY = '#22b8cf';
    var cards = XS.map(function () { return K.card(sv, L, 164, 164, { fill: '#fbf8e6', stroke: '#e9e3b0' }); });
    var c0 = cards[0], c1 = cards[1], c2 = cards[2], c3 = cards[3];
    /* ذوزنقه: نقطهٔ پایین ۲ سانتی‌متر، نقطهٔ بالا ۱ سانتی‌متر تا خط (هر سانتی‌متر ۲۳ واحد) */
    pth(c0, pd([[-66, 44], [66, 44], [36, -38], [-36, -38]]), '#fff', C.ink, 2.5); var ax0 = ln(c0, C.pink, 3);
    pdot(c0, -46, 28, CY, 6); pdot(c0, 23, -18, CY, 6);
    var k0a = cons(sv, c0, { a: [-46, 28], f: [0, 28], m: [46, 28], cm: 23, n: 4, d1: '2', sum: '2 + 2 = 4', sl: L, sx: 380, sy: 470, gs: .38, w: 2, rs: 7, off: -12, loff: -28, ss: 20 });
    var k0b = cons(sv, c0, { a: [23, -18], f: [0, -18], m: [-23, -18], cm: 23, n: 2, d1: '1', sum: '1 + 1 = 2', sl: L, sx: 380, sy: 470, gs: .38, w: 2, rs: 7, off: -12, loff: -26, loff2: -52, ss: 20 });
    var m0a = pdot(c0, 0, 0, C.green, 6), m0b = pdot(c0, 0, 0, C.green, 6); op(m0a, 0); op(m0b, 0);
    /* لوزی */
    pth(c1, pd([[0, -66], [40, 0], [0, 66], [-40, 0]]), '#fff', C.ink, 2.5); var ax1 = ln(c1, C.pink, 3);
    pdot(c1, -15, 6, CY, 6); var m1 = mdot(c1, [-15, 6], [15, 6]);
    /* دایره */
    S(c2, 'circle', { r: 56, fill: '#fff', stroke: C.ink, 'stroke-width': 2.5 }); var ax2 = ln(c2, C.pink, 3);
    pdot(c2, -16, -14, CY, 6); pdot(c2, 16, -14, CY, 6); var m2a = mdot(c2, [-16, -14], [-16, 14]), m2b = mdot(c2, [16, -14], [16, 14]);
    /* مربع با قطر مورب: نقطه ۱ سانتی‌متر تا قطر */
    S(c3, 'rect', { x: -50, y: -50, width: 100, height: 100, fill: '#fff', stroke: C.ink, 'stroke-width': 2.5 });
    var eB = ln(c3, GOLD, 9), eR = ln(c3, GOLD, 9);
    var fl3 = g(c3); pth(fl3, pd([[-50, -50], [-50, 50], [50, 50]]), 'rgba(255,212,59,.45)', '#f08c00', 2); pdot(fl3, -25, 38, CY, 6); op(fl3, 0);
    var ax3 = ln(c3, C.pink, 3); pdot(c3, -25, 38, CY, 6);
    var k3 = cons(sv, c3, { a: [-25, 38], f: [6.5, 6.5], m: [38, -25], cm: 44.5, n: 2, d1: '1', sum: '1 + 1 = 2', sl: L, sx: 640, sy: 400, gs: .3, w: 1.6, rs: 6, off: -9, loff: -20, ss: 20 });
    var m3 = pdot(c3, 0, 0, C.green, 6); op(m3, 0);
    var rule = ['گونیا: خط عمود', 'خط‌کش: اندازه', 'همان اندازه آن طرف'].map(function (q, k) { return lab(sv, L, q, { size: 16, bg: ['#fff4e6', '#f3f0ff', '#ebfbee'][k], fill: [C.orange, C.violet, C.green][k] }); });
    var cap5 = lab(sv, L, 'ضلع پایین روی ضلع راست افتاد', { size: 17, bg: '#fff4e6', fill: C.orange });
    var oks = XS.map(function () { return tick(L, .55); });
    var thk = think(sv, L), bs = K.burst(L, 16);
    var f = { rule: W(1, 'برای همهٔ شکل‌ها'), r1: W(1, 'با گونیا'), r2: W(1, 'با خط‌کش'), r3: W(1, 'همان اندازه را'), dir: W(1, 'فقط جهت خط'),
      tz: W(2, 'ذوزنقه'), hz: W(2, 'خط عمود افقی'), lo: W(2, 'نقطهٔ پایینی'), lo2: W(2, 'دو سانتی‌متر تا خط'), los: W(2, 'دو به‌علاوهٔ دو'), lom: W(2, 'روی عدد چهار'), up: W(2, 'نقطهٔ بالایی'), up2: W(2, 'یک سانتی‌متر تا خط'), up3: W(2, 'یک سانتی‌متر آن طرف'), upm: W(2, 'روی عدد دو.'),
      rh: W(3, 'لوزی'), rh2: W(3, 'نیم سانتی‌متر راستِ'), ci: W(3, 'دایره'), ci2: W(3, 'زیر خط'),
      sq: W(4, 'مربع'), dg: W(4, 'قطر مربع'), g4: W(4, 'گونیا را روی همین قطر'), kj: W(4, 'خط عمود کج'), r4: W(4, 'خط‌کش نشان'), n4: W(4, 'یک سانتی‌متر تا قطر'), x4: W(4, 'آن طرف قطر'), m4: W(4, 'علامت می‌زنیم'),
      see: W(5, 'ببین'), bot: W(5, 'ضلع پایین بود'), rgt: W(5, 'ضلع راست است'), fold: W(5, 'قطر، ضلع') };
    return function (t, P, x) {
      var sh = Q.draw(t, P, x);
      /* ذوزنقه در جملهٔ ۲ و مربع از جملهٔ ۴ بزرگ می‌شوند و به وسط می‌آیند */
      var z0 = P(2, 0, 1) * (1 - P(3, 0, 1)), z = P(4, 0, 1.2), zz = Math.max(z0, z), others = 1 - .8 * zz;
      cards.forEach(function (c, k) {
        var a = P(0, .2 + k * .06, .6), zk = k === 0 ? z0 : k === 3 ? z : 0, sc = k === 0 ? 1.05 : 1.15;
        if (zk > 0) { at(c, lerp(XS[k], 380, eio(zk)), lerp(YC, 262, eio(zk)), 1 + sc * eio(zk)); op(c, 1); }
        else { pop(c, XS[k], YC, a); if (a >= 1) op(c, others); }
      });
      lnSet(ax0, P(0, .5, .8), 0, -62, 0, 62); lnSet(ax1, P(0, .55, .8), 0, -76, 0, 76); lnSet(ax2, P(0, .6, .8), -70, 0, 70, 0); lnSet(ax3, P(0, .65, .8), -66, -66, 66, 66);
      [ax0, ax1, ax2, ax3].forEach(function (a, k) { a.setAttribute('stroke-width', 3 + 4 * glow(P(1, f.dir + k * .05, 1))); });
      rule.forEach(function (e, k) { pop(e, [600, 380, 160][k], 420, P(1, [f.r1, f.r2, f.r3][k], .6) * (1 - P(2, 0, .5))); });
      /* ذوزنقه: دو نقطه، هر کدام با سه مرحله */
      k0a({ g: P(2, f.hz, 1), p: P(2, f.lo, 1), r: P(2, f.lo2 - .05, .9), rd: P(2, f.lo2, 1), x: P(2, f.los - .04, 1), s: P(2, f.los, 1.2), mk: P(2, f.lom, .5), fo: P(2, f.up, .5) });
      pop(m0a, 46, 28, P(2, f.lom + .03, .5));
      k0b({ g: P(2, f.up, .8), p: P(2, f.up + .03, .8), r: P(2, f.up2 - .03, .8), rd: P(2, f.up2, .9), x: P(2, f.up3, 1), s: P(2, f.up3 + .02, 1), mk: P(2, f.upm, .5), fo: P(3, 0, .6) });
      pop(m0b, -23, -18, P(2, f.upm + .02, .5)); pop(oks[0], XS[0] + 62, YC + 66, P(3, 0, .5) * others);
      m1.set(P(3, f.rh + .05, 1.2)); pop(oks[1], XS[1] + 62, YC + 66, P(3, f.rh2 + .1, .5) * others);
      m2a.set(P(3, f.ci2 - .12, 1.2)); m2b.set(P(3, f.ci2 - .06, 1.2)); pop(oks[2], XS[2] + 62, YC + 66, P(3, f.ci2 + .08, .5) * others);
      /* مربع: گونیا روی قطر، عمود کج، خط‌کش ۱، ادامه ۱ */
      k3({ g: P(4, f.g4, 1), p: P(4, f.kj, 1), r: P(4, f.r4, .9), rd: P(4, f.n4, 1), x: P(4, f.x4, 1), s: P(4, f.x4 + .02, 1.2), mk: P(4, f.m4, .5), fo: P(5, 0, .6) });
      pop(m3, 38, -25, P(4, f.m4 + .02, .5));
      lnSet(eB, P(5, f.bot, .8), -50, 50, 50, 50); lnSet(eR, P(5, f.rgt, .8), 50, 50, 50, -50); op(eB, .8 * P(5, f.bot, .8)); op(eR, .8 * P(5, f.rgt, .8));
      flipA(fl3, 0, 0, 45, P(5, f.fold, 1.8) * (1 - P(5, f.fold + .35, .8)));
      pop(cap5, 380, 470, P(5, f.rgt, .6)); pop(oks[3], 560, 420, P(4, f.m4 + .06, .5));
      thk(x, sh, 0, 380, 420);
      bAt(bs, 380 + 38 * 2.15, 262 - 25 * 2.15, t, x, 4, f.m4 + .05);
    };
  };

  /* پنج‌ضلعی منتظم روی ضلع (a،b)، بیرون از مرکز ctr: پنج رأس به ترتیب از a */
  function pent(a, b, ctr) {
    var s = Math.hypot(b[0] - a[0], b[1] - a[1]), mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, nx = -(b[1] - a[1]) / s, ny = (b[0] - a[0]) / s;
    if ((mx - ctr[0]) * nx + (my - ctr[1]) * ny < 0) { nx = -nx; ny = -ny; }
    var ap = s / (2 * Math.tan(Math.PI / 5)), R = s / (2 * Math.sin(Math.PI / 5)), pc = [mx + nx * ap, my + ny * ap], a0 = Math.atan2(a[1] - pc[1], a[0] - pc[0]), a1 = Math.atan2(b[1] - pc[1], b[0] - pc[0]);
    var dir = ((a1 - a0 + 3 * Math.PI) % (2 * Math.PI)) - Math.PI > 0 ? 1 : -1, out = [];
    for (var k = 0; k < 5; k++) { var an = a0 + dir * k * 2 * Math.PI / 5; out.push([pc[0] + R * Math.cos(an), pc[1] + R * Math.sin(an)]); }
    return out;
  }
  function pl(pts) { return 'M' + pts.map(function (q) { return (+q[0]).toFixed(1) + ' ' + (+q[1]).toFixed(1); }).join(' L'); }
  function badge(sv, p, s, col) { var c = g(p); S(c, 'circle', { r: 19, fill: col }); c.t = T(c, 0, 1, s, { size: 20, fill: '#fff', w: 900 }); return c; }

  /* ───────── ص۱۰۸ کار در کلاس ۳: همهٔ خط‌های تقارن هفت نشانه ───────── */
  A.symbols = function (sv, cx) {
    var W = Wf(cx), Q = qs(sv, cx, { chips: [['همهٔ خط‌های تقارن', 0, W(0, 'همهٔ خط‌های'), '#fff5f5', C.red], ['هفت شکل', 0, W(0, 'هر یک از'), '#e7f5ff', C.blue]], gap: 240, cy: 494 }), L = Q.layer;
    var PL = 'M-12 -46 L12 -46 L12 -12 L46 -12 L46 12 L12 12 L12 46 L-12 46 L-12 12 L-46 12 L-46 -12 L-12 -12 Z';
    var DEF = [
      { x: 650, y: 192, ang: [0, 90], ok: [1, 1], n: '2', col: '#9c36b5', draw: function (c) { S(c, 'rect', { x: -52, y: -13, width: 104, height: 26, fill: '#9c36b5' }); } },
      { x: 475, y: 192, ang: [0, 90], ok: [0, 1], n: '1', col: '#82a83a', draw: function (c) { S(c, 'circle', { r: 50, fill: '#fff', stroke: '#adb5bd', 'stroke-width': 2 }); [-14, 14].forEach(function (X) { S(c, 'rect', { x: X - 4, y: -12, width: 8, height: 42, fill: '#94b84a' }); pth(c, pd([[X - 11, -12], [X, -34], [X + 11, -12]]), '#94b84a'); }); } },
      { x: 300, y: 192, ang: [0, 90], ok: [1, 1], n: '2', col: '#e64980', draw: function (c) { S(c, 'circle', { r: 50, fill: '#fff', stroke: '#adb5bd', 'stroke-width': 2 }); S(c, 'rect', { x: -28, y: -8, width: 56, height: 16, fill: '#e64980' }); } },
      { x: 125, y: 192, ang: [90], ok: [1], n: '1', col: '#e57fa8', draw: function (c) { S(c, 'rect', { x: -32, y: -52, width: 64, height: 104, fill: '#fff', stroke: '#adb5bd', 'stroke-width': 2 }); S(c, 'rect', { x: -11, y: -6, width: 22, height: 48, fill: '#e57fa8' }); pth(c, pd([[-24, -6], [0, -44], [24, -6]]), '#e57fa8'); } },
      { x: 600, y: 380, ang: [0, 90, 45, 135], ok: [1, 1, 1, 1], n: '4', col: '#f03e3e', draw: function (c) { pth(c, PL, '#f03e3e'); } },
      { x: 380, y: 380, ang: [45, 135, 0, 90], ok: [1, 1, 1, 1], n: '4', col: '#1098ad', draw: function (c) { var q = g(c); pth(q, PL, '#1098ad'); q.setAttribute('transform', 'rotate(45)'); } },
      { x: 160, y: 380, ang: [0, 90], ok: [1, 1], n: '2', col: '#40c057', draw: function (c) { S(c, 'rect', { x: -42, y: -7, width: 84, height: 14, fill: '#40c057' }); S(c, 'circle', { cy: -28, r: 9, fill: '#40c057' }); S(c, 'circle', { cy: 28, r: 9, fill: '#40c057' }); } }];
    var cards = DEF.map(function (o) {
      var c = K.card(sv, L, 150, 146, { fill: '#fff', stroke: '#e9dfc9' }); o.draw(c);
      var tl = o.ang.map(function () { return tryLine(c, 64); }), nb = badge(sv, L, o.n, o.col); return { c: c, tl: tl, nb: nb, o: o };
    });
    /* دو پیکان: اگر افقی تا شود، نوک‌ها پایین می‌آیند */
    var gh = g(cards[1].c); [-14, 14].forEach(function (X) { S(gh, 'rect', { x: X - 4, y: -12, width: 8, height: 42, fill: 'rgba(250,82,82,.45)' }); pth(gh, pd([[X - 11, -12], [X, -34], [X + 11, -12]]), 'rgba(250,82,82,.45)'); }); op(gh, 0);
    var tips = g(cards[1].c); [-14, 14].forEach(function (X) { S(tips, 'circle', { cx: X, cy: -26, r: 12, fill: 'none', stroke: GOLD, 'stroke-width': 4 }); }); op(tips, 0);
    var x1 = cross(L, .6);
    /* به‌علاوهٔ کم‌رنگ روی ضرب می‌چرخد */
    var rg = g(cards[5].c); pth(rg, PL, 'none', '#f03e3e', 2.5); op(rg, 0);
    var turn = lab(sv, L, 'ضرب = به‌علاوهٔ چرخیده', { size: 16, bg: '#fff', fill: '#1098ad', stroke: '#99e9f2' });
    var thk = think(sv, L), bs = K.burst(L, 16);
    var f = { b: W(1, 'مستطیل بنفش'), bh: W(1, 'یکی افقی'), bv: W(1, 'یکی عمودی'), ar: W(2, 'دو پیکان'), up: W(2, 'رو به بالا'), hz: W(2, 'اگر افقی'), no: W(2, 'درست نیست'), v1: W(2, 'فقط یک خط عمودی'),
      mn: W(3, 'منفی دو خط'), m1: W(3, 'یکی روی خود'), m2: W(3, 'یکی عمود'), cd: W(3, 'کارت پیکان'), cd2: W(3, 'از نوک پیکان'),
      pl: W(4, 'چهار بازوی'), p2: W(4, 'افقی، عمودی'), p3: W(4, 'دو خط مورب'), tm: W(4, 'علامت ضرب'), tr: W(4, 'که چرخیده'), t4: W(4, 'پس آن هم'), dv: W(5, 'علامت تقسیم'), d1: W(5, 'یک خط افقی'), d2: W(5, 'یک خط عمودی') };
    /* [جمله، سوزن] برای هر خطِ آزمایشی */
    var TM = [[[1, f.bh], [1, f.bv]], [[2, f.hz], [2, f.v1]], [[3, f.m1], [3, f.m2]], [[3, f.cd2]], [[4, f.p2], [4, f.p2 + .05], [4, f.p3], [4, f.p3 + .05]], [[4, f.t4 - .04], [4, f.t4], [4, f.t4 + .04], [4, f.t4 + .08]], [[5, f.d1], [5, f.d2]]];
    var NB = [[1, f.bv + .12], [2, f.v1 + .12], [3, f.m2 + .12], [3, f.cd2 + .1], [4, f.p3 + .12], [4, f.t4 + .14], [5, f.d2 + .14]];
    return function (t, P, x) {
      var sh = Q.draw(t, P, x);
      cards.forEach(function (o, k) {
        pop(o.c, o.o.x, o.o.y, P(0, .15 + k * .05, .6));
        o.tl.forEach(function (fn, j) { var tm = TM[k][j], a = P(tm[0], tm[1], .8); fn(a, o.o.ang[j], o.o.ok[j], P(tm[0], tm[1] + .14, .6)); });
        pop(o.nb, o.o.x + 58, o.o.y + 56, P(NB[k][0], NB[k][1], .5));
      });
      op(tips, glow(P(2, f.up, 1.4)));
      var fa2 = P(2, f.hz + .04, 1) * (1 - P(2, f.v1, .6)); gh.setAttribute('transform', 'scale(1 ' + (1 - 2 * eio(fa2)).toFixed(3) + ')'); op(gh, fa2 > 0 ? 1 : 0);
      pop(x1, 475 - 50, 192 - 50, P(2, f.no, .5) * (1 - P(3, 0, .5)), .6);
      var rt = P(4, f.tr, 1.2); rg.setAttribute('transform', 'rotate(' + (45 * eio(rt)).toFixed(1) + ')'); op(rg, rt > 0 ? 1 - P(4, f.t4 + .1, .6) : 0);
      pop(turn, 380, 488, P(4, f.tr, .6) * (1 - P(5, 0, .5)));
      thk(x, sh, 0, 380, 250);
      bAt(bs, 600, 380, t, x, 4, f.p3 + .12);
    };
  };

  /* ───────── ص۱۰۸ کار در کلاس ۴: نیمهٔ دیگر هر شکل؛ هر رأس با خط عمود و همان فاصله ───────── */
  A.half = function (sv, cx) {
    var W = Wf(cx), Q = qs(sv, cx, { chips: [['نیمهٔ دیگر را بکش', 0, W(0, 'نیمهٔ دیگر'), '#ebfbee', C.green], ['خط آبی = خط تقارن', 0, W(0, 'خط آبی'), '#e7f5ff', C.blue]], gap: 250 }), L = Q.layer;
    var XS = [650, 472, 294, 110], YC = 240, BL = '#22b8cf';
    var cards = XS.map(function (X, k) { return K.card(sv, L, 166, 210, { fill: '#fff0f6', stroke: '#fcc2d7' }); });
    function half(c, d, col) { var h = g(c); S(h, 'path', { d: d, fill: 'none', stroke: col, 'stroke-width': 3.5, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }); return h; }
    function copy(c, d, col) { var h = g(c); S(h, 'path', { d: d, fill: 'none', stroke: col, 'stroke-width': 3.5, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', 'stroke-dasharray': '1 0' }); op(h, 0); return h; }
    function vdots(c, pts, col) { return pts.map(function (q) { var d = pdot(c, 0, 0, col, 5); op(d, 0); d.q = q; return d; }); }
    function mds(c, pts) { return pts.map(function (q) { return mdot(c, q, [-q[0], q[1]], C.green, 5); }); }
    /* ۱: گوشهٔ قائمه با خط مورب؛ رأس گوشه با گونیا و خط‌کش قرینه می‌شود */
    var c0 = cards[0], a0 = ln(c0, BL, 3.5); half(c0, 'M-45 -45 L-45 45 L45 45', '#e64980');
    var c0b = copy(c0, 'M-45 45 L45 45', C.green), c0l = copy(c0, 'M-45 -45 L-45 45', C.green), v0 = vdots(c0, [[-45, -45], [-45, 45], [45, 45]], '#e64980');
    var k0 = cons(sv, c0, { a: [-45, 45], f: [0, 0], m: [45, -45], cm: 21.2, n: 6, d1: '3', cmn: 1, gs: .36, w: 2, rs: 7, off: -11, loff: -26 });
    var m0 = pdot(c0, 0, 0, C.green, 6); op(m0, 0);
    var e0 = g(c0); [[-45, -45], [45, 45]].forEach(function (q) { S(e0, 'circle', { cx: q[0], cy: q[1], r: 11, fill: 'none', stroke: GOLD, 'stroke-width': 4 }); }); op(e0, 0);
    /* ۲: نیم شش‌ضلعی؛ سه رأس بیرون از خط */
    var HX = 'M0 -46 L-26 -46 L-52 0 L-26 46 L0 46', c1 = cards[1], a1 = ln(c1, BL, 3.5); half(c1, HX, '#5f3dc4'); var c1c = copy(c1, HX, C.green), v1 = vdots(c1, [[0, -46], [-26, -46], [-52, 0], [-26, 46], [0, 46]], '#5f3dc4');
    var g1 = mds(c1, [[-26, -46], [-52, 0], [-26, 46]]);
    /* ۳: سه ضلع مستطیل؛ دو گوشهٔ دور */
    var RC = 'M0 -30 L-40 -30 L-40 30 L0 30', c2 = cards[2], a2 = ln(c2, BL, 3.5); half(c2, RC, '#74b816'); var c2c = copy(c2, RC, C.green), v2 = vdots(c2, [[0, -30], [-40, -30], [-40, 30], [0, 30]], '#74b816');
    var g2 = mds(c2, [[-40, -30], [-40, 30]]);
    /* ۴: نیم گل — پنج‌ضلعی وسط با گلبرگ‌های پنج‌ضلعی */
    var c3 = cards[3], a3 = ln(c3, BL, 3.5), PR = 22, PV = [0, 1, 2, 3, 4].map(function (k) { var an = (-90 + k * 72) * Math.PI / 180; return [PR * Math.cos(an), PR * Math.sin(an)]; });
    var pL1 = pent(PV[4], PV[0], [0, 0]), pL2 = pent(PV[3], PV[4], [0, 0]), pBt = pent(PV[2], PV[3], [0, 0]);
    var yb = PV[2][1], bApex = pBt.reduce(function (m, q) { return q[1] > m[1] ? q : m; }, [0, -99]), bLeft = pBt.filter(function (q) { return q[0] < -1 && Math.abs(q[1] - yb) > 1; })[0];
    var FP = [pl([PV[0], PV[4], PV[3], [0, yb]]), pl(pL1), pl(pL2), pl([[0, yb], PV[3], bLeft, bApex])];
    FP[1] += ' Z'; FP[2] += ' Z';
    FP.forEach(function (d) { half(c3, d, '#e03131'); });
    var c3c = FP.map(function (d) { return copy(c3, d, C.green); });
    var g3 = mds(c3, pL1.filter(function (q) { return q[0] < -1; }));
    var nm = ['مربع', 'شش‌ضلعی', 'مستطیل', 'گل'].map(function (s) { return lab(sv, L, s, { size: 17, bg: C.green, fill: '#fff' }); });
    var rule = ['گونیا: خط عمود', 'خط‌کش: اندازه', 'همان اندازه آن طرف'].map(function (q, k) { return lab(sv, L, q, { size: 16, bg: ['#fff4e6', '#f3f0ff', '#ebfbee'][k], fill: [C.orange, C.violet, C.green][k] }); });
    var stay = lab(sv, L, 'رأسِ روی خط، سر جایش می‌ماند', { size: 16, bg: '#e7f5ff', fill: C.blue });
    var x2 = K.arc(sv, L, 254, 334, 128, true, '× 2', C.orange);
    var thk = think(sv, L), bs = K.burst(L, 16);
    var f = { r: W(1, 'همان سه مرحله'), r1: W(1, 'با گونیا'), r2: W(1, 'با خط‌کش'), r3: W(1, 'همان اندازه آن طرف'), st: W(1, 'سر جایشان'), cn: W(1, 'به همان ترتیب وصل'),
      s1: W(2, 'شکل اول از راست'), dg: W(2, 'مورب است'), ends: W(2, 'دو سرِ ضلع'), cr: W(2, 'فقط رأس گوشه'), g: W(2, 'گونیا روی خط آبی'), kj: W(2, 'خط عمود کج'), r: W(2, 'اندازه با خط‌کش'), x: W(2, 'همان اندازه آن طرف'), jn: W(2, 'حالا وصل'), sq: W(2, 'یک مربع کامل'),
      s2: W(3, 'شکل دوم'), on2: W(3, 'دو رأسش روی'), h3: W(3, 'سه رأس دیگر'), hr: W(3, 'به همان ترتیب وصل'), hx: W(3, 'کامل ساخته'),
      s3: W(4, 'شکل سوم'), at: W(4, 'چسبیده'), fc: W(4, 'دو گوشهٔ دورش'), rd: W(4, 'وصل که کنیم'), w2: W(4, 'دو برابر'),
      s4: W(5, 'شکل چهارم'), cut: W(5, 'وسط را نصف'), pe: W(5, 'هر گلبرگ'), pj: W(5, 'یکی‌یکی وصل'), fl: W(5, 'تا گل کامل') };
    return function (t, P, x) {
      var sh = Q.draw(t, P, x), z0 = P(2, 0, 1) * (1 - P(3, 0, 1)), others = 1 - .8 * z0;
      cards.forEach(function (c, k) {
        var a = P(0, .2 + k * .06, .6);
        if (k === 0 && z0 > 0) { at(c, lerp(XS[0], 380, eio(z0)), lerp(YC, 250, eio(z0)), 1 + .7 * eio(z0)); op(c, 1); }
        else { pop(c, XS[k], YC, a); if (a >= 1) op(c, k === 0 ? 1 : others); }
      });
      lnSet(a0, P(0, .5, .8), -64, -64, 64, 64); lnSet(a1, P(0, .55, .8), 0, -80, 0, 80); lnSet(a2, P(0, .6, .8), 0, -66, 0, 66); lnSet(a3, P(0, .65, .8), 0, -88, 0, 88);
      rule.forEach(function (e, k) { pop(e, [600, 380, 160][k], 420, P(1, [f.r1, f.r2, f.r3][k], .6) * (1 - P(2, 0, .5))); });
      pop(stay, 380, 470, P(1, f.st, .6) * (1 - P(2, 0, .5)));
      /* رأس‌ها روشن می‌شوند؛ رأس‌های روی خط آبی درخشش زرد می‌گیرند */
      [v0, v1, v2].forEach(function (vs, k) { vs.forEach(function (d, j) { var on = Math.abs(d.q[0]) < 1 && k > 0; pop(d, d.q[0], d.q[1], P(1, f.r1 + j * .03, .4) * (1 - P(2 + k, .9, .6)), on ? 1 + .8 * glow(P(1, f.st, 1.6)) : 1); }); });
      /* ۱: دو سرِ ضلع‌ها روی خط می‌مانند؛ رأس گوشه با سه مرحله؛ بعد وصل */
      op(e0, glow(P(2, f.ends, 1.4)));
      k0({ g: P(2, f.g, 1), p: P(2, f.kj, 1), r: P(2, f.r, .9), rd: P(2, f.r + .03, 1), x: P(2, f.x, 1), mk: P(2, f.x + .05, .5), fo: P(2, f.jn, .6) });
      pop(m0, 45, -45, P(2, f.x + .07, .5));
      flipA(c0b, 0, 0, 45, P(2, f.jn, 1.4)); flipA(c0l, 0, 0, 45, P(2, f.jn + .06, 1.4));
      pop(nm[0], lerp(XS[0], 380, eio(z0)), lerp(YC + 132, 466, eio(z0)), P(2, f.sq, .6));
      /* ۲: سه رأس یکی‌یکی، بعد وصل */
      g1.forEach(function (m, k) { m.set(P(3, f.h3 + k * .07, .9), 1 - P(4, 0, .6)); });
      flipA(c1c, 0, 0, 90, P(3, f.hr, 1.6)); pop(nm[1], XS[1], YC + 132, P(3, f.hx, .6));
      /* ۳: دو گوشهٔ دور، بعد وصل */
      g2.forEach(function (m, k) { m.set(P(4, f.fc + k * .08, .9), 1 - P(5, 0, .6)); });
      flipA(c2c, 0, 0, 90, P(4, f.rd, 1.6)); pop(nm[2], XS[2], YC + 132, P(4, f.w2, .6)); x2.set(P(4, f.w2, 1) * (1 - P(5, 0, .5)));
      /* ۴: رأس‌های یک گلبرگ، بعد گلبرگ‌ها یکی‌یکی */
      g3.forEach(function (m, k) { m.set(P(5, f.pe + k * .05, .8), 1 - P(5, f.fl, .6)); });
      c3c.forEach(function (h, k) { flipA(h, 0, 0, 90, P(5, f.pj - .05 + k * .06, 1.2)); }); pop(nm[3], XS[3], YC + 132, P(5, f.fl, .6));
      thk(x, sh, 0, 380, 430);
      bAt(bs, 380, 250, t, x, 2, f.sq + .02);
    };
  };

  /* ───────── ص۱۰۸ کار در کلاس ۵: نقطه‌های قرینه → خط تقارن کجاست؟ ───────── */
  A.pairs = function (sv, cx) {
    var W = Wf(cx), Q = qs(sv, cx, { chips: [['نقطه‌های قرینه', 0, W(0, 'نقطه‌های رنگی'), '#ebfbee', C.green], ['خط تقارن کجاست؟', 0, W(0, 'محل خط'), '#fff5f5', C.red]], gap: 240 }), L = Q.layer;
    var XS = [630, 380, 130], YC = 245, GR = '#74b816';
    var cards = XS.map(function () { return K.card(sv, L, 200, 196, { fill: '#f3f0ff', stroke: '#d0bfff' }); });
    /* یافتن خط: پاره‌خط وصل‌کننده، نقطهٔ وسط، خط عمود */
    function finder(c, a, b, len, col) {
      var cn = ln(c, '#868e96', 2.5, '5 5'), mid = S(c, 'circle', { r: 7, fill: GOLD, stroke: '#f08c00', 'stroke-width': 2 }), ax = ln(c, col || C.red, 4), rm = rmark(c, col || C.red, 9); op(mid, 0);
      var mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, an = Math.atan2(b[1] - a[1], b[0] - a[0]), px = -Math.sin(an) * len, py = Math.cos(an) * len;
      return function (u1, u2, u3, fd) { fd = fd == null ? 1 : fd; lnSet(cn, u1, a[0], a[1], b[0], b[1]); op(cn, u1 > 0 ? fd : 0); pop(mid, mx, my, u2 * fd); lnSet(ax, u3, mx - px, my - py, mx + px, my + py); at(rm, mx, my, 1, an * 180 / Math.PI); op(rm, cl((u3 - .5) * 3) * fd); };
    }
    var c0 = cards[0]; pth(c0, pd([[0, -62], [84, 0], [0, 62], [-84, 0]]), '#fff', C.ink, 2.5); pdot(c0, -58, 0, GR, 7); pdot(c0, 58, 0, GR, 7); var F0 = finder(c0, [-58, 0], [58, 0], 80);
    var c1 = cards[1]; pth(c1, pd([[0, -64], [72, 54], [-72, 54]]), '#fff', C.ink, 2.5); pdot(c1, -46, 42, GR, 7); pdot(c1, 46, 42, GR, 7); var F1 = finder(c1, [-46, 42], [46, 42], 108);
    var c2 = cards[2]; S(c2, 'rect', { x: -62, y: -62, width: 124, height: 124, fill: '#fff', stroke: C.ink, 'stroke-width': 2.5 });
    var SQ = [[30, -48], [48, -30], [-48, 30], [-30, 48]];
    var fl2 = g(c2); pdot(fl2, 30, -48, 'rgba(116,184,22,.55)', 8); pdot(fl2, 48, -30, 'rgba(116,184,22,.55)', 8); op(fl2, 0);
    SQ.forEach(function (q) { pdot(c2, q[0], q[1], GR, 7); });
    var Fa = finder(c2, SQ[0], SQ[2], 0), Fb = finder(c2, SQ[1], SQ[3], 0), d1 = ln(c2, C.red, 4), Fc = finder(c2, SQ[0], SQ[1], 0, C.teal), Fd = finder(c2, SQ[2], SQ[3], 0, C.teal), d2 = ln(c2, C.teal, 4, '10 6');
    var r1 = lab(sv, L, 'از وسط', { size: 17, bg: GOLD, fill: '#5c3d00' }), r2 = lab(sv, L, 'عمود', { size: 17, bg: C.red, fill: '#fff' });
    /* ابزار: خط‌کش روی پاره‌خط، نصف طول، گونیا در وسط */
    function meas(c, a, len, cm, n, half, sum, X) {
      var ru = ruler(c, cm, n), go = gonia(c, .42), d = dbl(sv, c, C.violet, half), k = ch(sv, L, sum, { size: 18, bg: '#fff', fill: C.ink, stroke: '#ffd43b' });
      return function (ur, ud, us, ug, fo) {
        at(ru, a[0], a[1] + (1 - eo(ur)) * 50); op(ru, cl(ur * 3) * fo);
        d.set(ud, a[0], a[1] - 14, a[0] + len / 2, a[1] - 14, a[0] + len / 4, a[1] - 34, fo);
        wb(k, X, 414, us, fo);
        at(go, a[0] + len / 2 - (1 - eo(ug)) * 60, a[1]); op(go, cl(ug * 3) * fo);
      };
    }
    var T0 = meas(c0, [-58, 0], 116, 38.67, 3, '1٫5', '3 ÷ 2 = 1٫5', XS[0]), T1 = meas(c1, [-46, 42], 92, 46, 2, '1', '2 ÷ 2 = 1', XS[1]);
    var nm = ['قطر عمودی', 'رأس تا وسط قاعده', 'قطر'].map(function (s) { return lab(sv, L, s, { size: 16, bg: '#fff', fill: C.red, stroke: '#ffc9c9' }); }), nm2 = lab(sv, L, 'قطر دوم هم', { size: 16, bg: '#fff', fill: C.teal, stroke: '#99e9f2' });
    var thk = think(sv, L), bs = K.burst(L, 16);
    var f = { r: W(1, 'دو نکته'), mid: W(1, 'از وسط'), pp: W(1, 'عمود است'),
      rh: W(2, 'لوزی:'), cn: W(2, 'با خط‌کش به هم وصل'), ln: W(2, 'طولش سه'), hf: W(2, 'نصفِ سه'), mk: W(2, 'وسط را علامت'), gn: W(2, 'گونیا را روی'), ax: W(2, 'خطی عمود'), dg: W(2, 'همان قطر عمودی'),
      tr: W(3, 'مثلث:'), tcn: W(3, 'دو نقطهٔ پایین را وصل'), tln: W(3, 'طول پاره‌خط دو'), thf: W(3, 'نصفِ دو'), tmk: W(3, 'یک سانتی‌متر از نقطهٔ اول'), tax: W(3, 'با گونیا خطی عمود'), tv: W(3, 'از رأس بالا'),
      sq: W(4, 'مربع:'), bl: W(4, 'به جفتش'), bm: W(4, 'وسط هر پاره‌خط'), bd: W(4, 'هر دو وسط'), if4: W(4, 'اگر مربع را'), fold: W(4, 'تا کنیم'), d4: W(4, 'پس این قطر'), nt: W(5, 'یک نکته'), od: W(5, 'نسبت به قطر دیگر'), lo: W(5, 'و دو نقطه'), d5: W(5, 'پس قطر دوم') };
    return function (t, P, x) {
      var sh = Q.draw(t, P, x), z = P(4, 0, 1.2), others = 1 - .8 * z;
      cards.forEach(function (c, k) {
        if (k === 2 && z > 0) { at(c, lerp(XS[2], 380, eio(z)), lerp(YC, 262, eio(z)), 1 + .6 * eio(z)); op(c, 1); }
        else { var a = P(0, .2 + k * .07, .6); pop(c, XS[k], YC, a); if (a >= 1) op(c, k === 2 ? 1 : others); }
      });
      pop(r1, 470, 440, P(1, f.mid, .6) * (1 - P(2, 0, .5))); pop(r2, 290, 440, P(1, f.pp, .6) * (1 - P(2, 0, .5)));
      /* لوزی: وصل با خط‌کش، طول ۳، نصف ۱٫۵، علامت وسط، گونیا و خط عمود */
      F0(P(2, f.cn, .8), P(2, f.mk, .5), P(2, f.ax, 1), 1); pop(nm[0], XS[0], YC + 126, P(2, f.dg, .6) * others);
      T0(P(2, f.cn + .03, .8), P(2, f.hf + .03, 1), P(2, f.hf, 1.3), P(2, f.gn, 1) * (1 - P(2, f.dg, .5)), 1 - P(3, 0, .6));
      /* مثلث: طول ۲، نصف ۱ */
      F1(P(3, f.tcn, .8), P(3, f.tmk, .5), P(3, f.tax + .03, 1)); pop(nm[1], XS[1], YC + 126, P(3, f.tv, .6) * (1 - z));
      T1(P(3, f.tcn + .03, .8), P(3, f.thf + .03, 1), P(3, f.thf, 1.3), P(3, f.tax, 1) * (1 - P(3, f.tv + .05, .5)), 1 - P(4, 0, .6));
      /* مربع: دو جفت، وسط‌ها روی یک قطر؛ تا کردن روی همان قطر */
      Fa(P(4, f.bl, .8), P(4, f.bm, .5), 0); Fb(P(4, f.bl + .04, .8), P(4, f.bm + .04, .5), 0);
      lnSet(d1, P(4, f.bd, 1.2), -76, -76, 76, 76); flipA(fl2, 0, 0, 45, P(4, f.fold, 1.6) * (1 - P(4, f.d4 + .1, .8)));
      Fc(P(5, f.od, .8), P(5, f.od + .08, .5), 0); Fd(P(5, f.lo, .8), P(5, f.lo + .08, .5), 0); lnSet(d2, P(5, f.d5, 1.2), 76, -76, -76, 76);
      pop(nm[2], 470, 470, P(4, f.d4, .6)); pop(nm2, 290, 470, P(5, f.d5, .6));
      thk(x, sh, 0, 380, 420);
      bAt(bs, 380, 262, t, x, 4, f.d4 + .05);
    };
  };

  /* ───────── ص۱۰۹ تمرین ۱: کدام خط قرمز خط تقارن است؟ ───────── */
  A.whichline = function (sv, cx) {
    var W = Wf(cx), Q = qs(sv, cx, { chips: [['کدام خط قرمز؟', 0, W(0, 'کدام یک'), '#fff5f5', C.red]], gap: 220 }), L = Q.layer;
    var POS = [[570, 168], [192, 168], [570, 392], [192, 392]];
    var cards = POS.map(function () { return K.card(sv, L, 350, 206, { fill: '#fff', stroke: '#e9dfc9' }); });
    var GP = SG(sv, cards[0], { x0: -102, y0: -51, cs: 17, nc: 12, nr: 6, v: 6 }), GC = SG(sv, cards[1], { x0: -102, y0: -51, cs: 17, nc: 12, nr: 6, v: 6 }),
      GR2 = SG(sv, cards[2], { x0: -96, y0: -80, cs: 16, nc: 12, nr: 10, h: 5 }), GT = SG(sv, cards[3], { x0: -85, y0: -51, cs: 17, nc: 10, nr: 6, v: 5 });
    /* متوازی‌الأضلاع‌ها */
    var PLp = [[1, 4], [2, 2], [5, 2], [4, 4]], PRp = [[7, 4], [8, 2], [11, 2], [10, 4]];
    var p1 = poly(cards[0], GP.PP(PLp), '#82a83a', 'rgba(148,184,74,.25)', 3), p2 = poly(cards[0], GP.PP(PRp), '#82a83a', 'rgba(148,184,74,.25)', 3), pg = poly(cards[0], GP.MP(PLp), C.green, 'none', 3);
    pg.s.setAttribute('stroke-dasharray', '6 5');
    var lean = [ln(cards[0], C.orange, 5), ln(cards[0], C.orange, 5)];
    /* مستطیل‌های دنباله‌دار */
    var RT = [[4, 2], [8, 2], [8, 4], [4, 4]], RB = [[4, 6], [8, 6], [8, 8], [4, 8]];
    var r1 = poly(cards[2], GR2.PP(RT), '#4dabf7', 'none', 3), r2 = poly(cards[2], GR2.PP(RB), '#4dabf7', 'none', 3), tl1 = ln(cards[2], '#4dabf7', 3), tl2 = ln(cards[2], '#4dabf7', 3), tg = ln(cards[2], C.green, 3.5, '5 4');
    var tR = S(cards[2], 'circle', { r: 14, fill: 'none', stroke: C.red, 'stroke-width': 3 }), tO = S(cards[2], 'circle', { r: 14, fill: 'none', stroke: C.orange, 'stroke-width': 3 }); op(tR, 0); op(tO, 0);
    /* خانه‌های شطرنجی */
    function cell(G, p, q, r, fill, dash) { var a = G.P(q, r); return S(p, 'rect', { x: a[0], y: a[1], width: G.cs, height: G.cs, fill: fill, stroke: dash ? C.green : 'none', 'stroke-width': dash ? 2.5 : 0, 'stroke-dasharray': dash ? '4 3' : null }); }
    var CLs = [[1, 1], [3, 1], [2, 2], [1, 3], [3, 3]], CRs = [[7, 2], [9, 2], [8, 3], [7, 4], [9, 4]];
    var cl1 = g(cards[1]), cr1 = g(cards[1]), cg1 = g(cards[1]); CLs.forEach(function (q) { cell(GC, cl1, q[0], q[1], '#74c0fc'); }); CRs.forEach(function (q) { cell(GC, cr1, q[0], q[1], '#74c0fc'); }); CLs.forEach(function (q) { cell(GC, cg1, 11 - q[0], q[1], 'rgba(105,219,124,.18)', true); }); op(cg1, 0);
    var dL = dbl(sv, cards[1], C.violet, '2'), dR = dbl(sv, cards[1], C.orange, '1'), rowA = ln(cards[1], GOLD, 6);
    /* دو مثلث باریک */
    var TL = [[5, 1], [1, 4], [2, 5]], TR = [[5, 1], [9, 4], [8, 5]];
    var t1 = poly(cards[3], GT.PP(TL), '#22b8cf', 'rgba(102,217,232,.2)', 3), t2 = poly(cards[3], GT.PP(TR), '#22b8cf', 'rgba(102,217,232,.2)', 3);
    var tf = g(cards[3]); S(tf, 'path', { d: pd(GT.PP(TL)), fill: 'rgba(255,212,59,.5)', stroke: '#f08c00', 'stroke-width': 2.5 }); op(tf, 0);
    var mds = TL.map(function (v, k) { return mdot(cards[3], GT.P(v[0], v[1]), GT.P(TR[k][0], TR[k][1]), C.green, k ? 6 : .1); });
    var X = [0, 1, 2].map(function () { return cross(L, .65); }), ok = tick(L, .8);
    var les = lab(sv, L, 'شبیه بودن کافی نیست؛ هر نقطه جفت قرینه‌اش را بخواهد', { size: 17, bg: '#fff9db', fill: '#7a4b00', stroke: '#ffd43b' });
    var thk = think(sv, L), bs = K.burst(L, 16);
    var f = { s1: W(1, 'هر دو به یک طرف'), m1: W(1, 'در قرینه، خم'), j1: W(1, 'فقط جاب'), n1: W(1, 'پس این خط'), t2: W(2, 'بالا راست بیرون'), m2: W(2, 'در قرینه، دنباله'), w2: W(2, 'ولی از گوشه'), n2: W(2, 'پس نه'),
      l3: W(3, 'طرح چپ'), r3: W(3, 'ولی طرح راست'), row: W(3, 'تازه یک ردیف'), m3: W(3, 'قرینه باید'), n3: W(3, 'پس نه'), t4: W(4, 'دو مثلث باریک'), v4: W(4, 'هر رأس سمت چپ'), pr: W(4, 'جفت دارد'), tp: W(4, 'از نوک بالا'), ok: W(4, 'پس فقط این'),
      les: W(5, 'شبیه بودن'), en: W(5, 'کافی نیست'), ev: W(5, 'باید هر نقطه') };
    return function (t, P, x) {
      var sh = Q.draw(t, P, x);
      cards.forEach(function (c, k) { pop(c, POS[k][0], POS[k][1], P(0, .2 + k * .06, .6)); });
      GP.axis(P(0, .5, .8)); GC.axis(P(0, .55, .8)); GR2.axis(P(0, .6, .8)); GT.axis(P(0, .65, .8));
      p1.set(P(0, .4, 1)); p2.set(P(0, .45, 1)); r1.set(P(0, .5, 1)); r2.set(P(0, .55, 1)); t1.set(P(0, .6, 1)); t2.set(P(0, .65, 1));
      var ta = GR2.P(8, 2), tb = GR2.P(9, 1), tc = GR2.P(4, 8), td = GR2.P(3, 9), te = GR2.P(8, 8), tf2 = GR2.P(9, 9);
      lnSet(tl1, P(0, .55, 1), ta[0], ta[1], tb[0], tb[1]); lnSet(tl2, P(0, .6, 1), tc[0], tc[1], td[0], td[1]);
      op(cl1, P(0, .5, .6)); op(cr1, P(0, .55, .6));
      /* ۱: هر دو به یک طرف خم شده‌اند */
      var la = P(1, f.s1, .8) * (1 - P(1, f.n1 + .1, .6)), a = GP.P(1, 4), b = GP.P(2, 2), c = GP.P(7, 4), d = GP.P(8, 2);
      lnSet(lean[0], la, a[0], a[1], b[0], b[1]); lnSet(lean[1], P(1, f.s1 + .04, .8) * (1 - P(1, f.n1 + .1, .6)), c[0], c[1], d[0], d[1]);
      pg.set(P(1, f.m1, 1.2), 0); op(pg.g, 1 - .7 * P(2, 0, .6));
      pop(X[0], POS[0][0] + 150, POS[0][1] - 78, P(1, f.n1, .5), .65);
      /* ۲: دنبالهٔ قرینه باید پایین راست باشد */
      at(tO, (ta[0] + tb[0]) / 2, (ta[1] + tb[1]) / 2); op(tO, P(2, f.t2, .5) * (1 - P(3, 0, .5)));
      lnSet(tg, P(2, f.m2, 1), te[0], te[1], tf2[0], tf2[1]); op(tg, P(2, f.m2, 1) > 0 ? 1 - .6 * P(3, 0, .6) : 0);
      at(tR, (tc[0] + td[0]) / 2, (tc[1] + td[1]) / 2); op(tR, P(2, f.w2, .5));
      pop(X[1], POS[2][0] + 150, POS[2][1] - 78, P(2, f.n2, .5), .65);
      /* ۳: فاصله‌ها ۲ و ۱، و یک ردیف پایین‌تر */
      var y0 = GC.P(0, 1)[1] - 8; dL.set(P(3, f.l3, .9) * (1 - P(4, 0, .5)), GC.P(4, 0)[0], y0, GC.ax, y0, (GC.P(4, 0)[0] + GC.ax) / 2, y0 - 16);
      var y1 = GC.P(0, 2)[1] - 8; dR.set(P(3, f.r3, .9) * (1 - P(4, 0, .5)), GC.ax, y1, GC.P(7, 0)[0], y1, (GC.ax + GC.P(7, 0)[0]) / 2 + 6, y1 - 16);
      var rw = glow(P(3, f.row, 1.4)), ry = GC.P(0, 1.5)[1]; lnSet(rowA, rw > 0 ? 1 : 0, GC.x0, ry, GC.x0 + GC.W, ry); op(rowA, rw * .7);
      op(cg1, P(3, f.m3, .8) * (1 - .6 * P(4, 0, .6))); pop(X[2], POS[1][0] + 150, POS[1][1] - 78, P(3, f.n3, .5), .65);
      /* ۴: هر رأس جفت دارد؛ تا کردن روی خط */
      mds.forEach(function (m, k) { m.set(P(4, f.v4 + k * .06, .9), 1 - .6 * P(4, f.tp, .6)); });
      flip(tf, GT.ax, true, P(4, f.tp, 1.6) * (1 - P(4, f.ok + .1, 1)));
      pop(ok, POS[3][0] + 150, POS[3][1] - 78, P(4, f.ok, .5), .8);
      pop(les, 380, 280, P(5, f.les, .6));
      thk(x, sh, 0, 380, 280);
      bAt(bs, POS[3][0], POS[3][1], t, x, 4, f.ok + .05);
    };
  };

  /* ───────── ص۱۰۹ تمرین ۲: ستارهٔ ده‌پر و گل شش‌گلبرگ ───────── */
  A.starflower = function (sv, cx) {
    var W = Wf(cx), Q = qs(sv, cx, { chips: [['همهٔ خط‌های تقارن', 0, W(0, 'همهٔ خط‌های'), '#fff5f5', C.red], ['ستاره و گل', 0, W(0, 'روبه'), '#fff4e6', C.orange]], gap: 240 }), L = Q.layer;
    var cS = K.card(sv, L, 330, 330, { fill: '#ffe8cc', stroke: '#ffd8a8' }), cF = K.card(sv, L, 330, 330, { fill: '#ffe8cc', stroke: '#ffd8a8' });
    var ST = [], k; for (k = 0; k < 20; k++) { var an = (90 + k * 18) * Math.PI / 180, R = k % 2 ? 84 : 116; ST.push([Math.cos(an) * R, -Math.sin(an) * R]); }
    pth(cS, pd(ST), '#fff', '#40c057', 3.5);
    var tips = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (j) { var c = g(cS); S(c, 'circle', { r: 11, fill: '#40c057' }); T(c, 0, 1, String(j + 1), { size: 12, fill: '#fff', w: 900, ltr: true }); op(c, 0); c.q = ST[2 * j]; return c; });
    var sl = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (j) { return ln(cS, j < 5 ? C.red : C.violet, 3, j < 5 ? null : '8 5'); });
    /* گل: شش‌ضلعی وسط و شش گلبرگ پنج‌ضلعی */
    var HX = [0, 1, 2, 3, 4, 5].map(function (j) { var an = j * Math.PI / 3; return [Math.cos(an) * 40, -Math.sin(an) * 40]; });
    var pets = HX.map(function (a, j) { var p = pent(a, HX[(j + 1) % 6], [0, 0]); return pth(cF, pd(p), '#fff', '#e64980', 3); });
    pth(cF, pd(HX), '#fff', '#e64980', 3);
    var fl = [0, 1, 2, 3, 4, 5].map(function (j) { return ln(cF, j < 3 ? C.red : C.violet, 3, j < 3 ? null : '8 5'); });
    var nS = lab(sv, L, '0 خط', { size: 19, bg: '#40c057', fill: '#fff' }), nF = lab(sv, L, '0 خط', { size: 19, bg: '#e64980', fill: '#fff' });
    var rS = lab(sv, L, '10 نوک، 10 خط', { size: 17, bg: '#fff', fill: '#2b8a3e', stroke: '#b2f2bb' }), rF = lab(sv, L, '6 گلبرگ، 6 خط', { size: 17, bg: '#fff', fill: '#c2255c', stroke: '#fcc2d7' });
    var thk = think(sv, L), bs = K.burst(L, 16);
    var kS = ['10 ÷ 2 = 5', '10 ÷ 2 = 5', '5 + 5 = 10'].map(function (q) { return ch(sv, L, q, { size: 18, bg: '#fff', fill: '#2b8a3e', stroke: '#b2f2bb' }); });
    var kF = ['6 ÷ 2 = 3', '6 ÷ 2 = 3', '3 + 3 = 6'].map(function (q) { return ch(sv, L, q, { size: 18, bg: '#fff', fill: '#c2255c', stroke: '#fcc2d7' }); });
    var pr = g(cS), prL = ln(pr, GOLD, 9); op(pr, 0);
    var f = { st: W(1, 'ستاره ده نوک'), tt: W(1, 'از هر نوک'), dd: W(1, 'هر خط، دو نوک'), d2: W(1, 'تقسیم بر دو'), p5: W(1, 'پنج خط'), vl: W(2, 'از هر فرورفتگی'), vd: W(2, 'ده تقسیم'), v5: W(2, 'پنج خط دیگر'), vs: W(2, 'پنج به‌علاوهٔ'), t10: W(2, 'ده خط تقارن'),
      gl: W(3, 'گل صورتی'), pt: W(3, 'دورش شش'), cr: W(3, 'شش گوشه'), c2: W(3, 'شش تقسیم'), md: W(3, 'شش ضلع هم'), md2: W(3, 'سه خط دیگر'), s6: W(3, 'سه به‌علاوهٔ'), rl: W(4, 'یک قاعده'), r10: W(4, 'ده نوک، ده'), r6: W(4, 'شش گلبرگ، شش') };
    return function (t, P, x) {
      var sh = Q.draw(t, P, x);
      pop(cS, 560, 255, P(0, .2, .6)); pop(cF, 200, 255, P(0, .3, .6));
      /* نوک‌ها شمرده می‌شوند */
      tips.forEach(function (c, j) { pop(c, c.q[0] * 1.15, c.q[1] * 1.15, P(1, f.st + j * .02, .4) * (1 - P(2, f.t10 + .1, .6))); });
      var cnt = 0;
      for (k = 0; k < 10; k++) {
        var j = k < 5 ? 2 * k : 2 * (k - 5) + 1, a0 = ST[j], a1 = ST[j + 10], u = k < 5 ? P(1, f.tt + k * (f.p5 - f.tt) / 5, .9) : P(2, f.vl + (k - 5) * (f.v5 - f.vl) / 5, .9);
        lnSet(sl[k], u, a0[0] * 1.08, a0[1] * 1.08, a1[0] * 1.08, a1[1] * 1.08); if (u >= .99) cnt++;
      }
      nS.set(cnt + ' خط'); pop(nS, 560, 440, P(1, f.tt, .5));
      /* هر خط دو نوک روبه‌رو را با هم می‌گیرد: نوک ۱ و ۶ می‌درخشند */
      var gd = glow(P(1, f.dd, 1.6)); op(pr, gd); lnSet(prL, gd > 0 ? 1 : 0, ST[0][0] * 1.08, ST[0][1] * 1.08, ST[10][0] * 1.08, ST[10][1] * 1.08); op(prL, .6);
      var fS = 1 - P(3, 0, .5); wb(kS[0], 470, 482, P(1, f.d2, 1.2), (1 - P(2, 0, .5))); wb(kS[1], 470, 482, P(2, f.vd, 1.2), (1 - P(2, f.vs - .02, .4)) * fS); wb(kS[2], 470, 482, P(2, f.vs, 1.2), fS);
      /* گلبرگ‌ها یکی‌یکی می‌درخشند، بعد سه خط گوشه‌به‌گوشه و سه خط وسط‌به‌وسط */
      pets.forEach(function (p, j) { p.setAttribute('fill', glow(P(3, f.pt + j * .025, .7)) > .3 ? '#ffdeeb' : '#fff'); });
      var cf = 0;
      for (k = 0; k < 6; k++) {
        var ang = k < 3 ? k * 60 : 30 + (k - 3) * 60, r = ang * Math.PI / 180, dx = Math.cos(r) * 150, dy = -Math.sin(r) * 150;
        var uf = k < 3 ? P(3, f.c2 + .04 + k * .04, .9) : P(3, f.md2 + (k - 3) * .04, .9);
        lnSet(fl[k], uf, -dx, -dy, dx, dy); if (uf >= .99) cf++;
      }
      nF.set(cf + ' خط'); pop(nF, 200, 440, P(3, f.cr, .5));
      var fF = 1 - P(4, 0, .5); wb(kF[0], 290, 482, P(3, f.c2, 1.2), 1 - P(3, f.md, .4)); wb(kF[1], 290, 482, P(3, f.md2 - .04, 1.2), 1 - P(3, f.s6 - .02, .4)); wb(kF[2], 290, 482, P(3, f.s6, 1.2), fF);
      pop(rS, 560, 482, P(4, f.r10, .6)); pop(rF, 200, 482, P(4, f.r6, .6));
      thk(x, sh, 0, 380, 255);
      bAt(bs, 560, 255, t, x, 2, f.t10 + .05);
    };
  };

  /* ───────── ص۱۰۹ تمرین ۳: شکلی با بیش از دو خط تقارن ───────── */
  A.more2 = function (sv, cx) {
    var W = Wf(cx), Q = qs(sv, cx, { chips: [['بیش از دو خط تقارن', 0, W(0, 'بیش از دو'), '#ebfbee', C.green], ['رسم کن', 0, W(0, 'رسم کنید'), '#e7f5ff', C.blue]], gap: 240 }), L = Q.layer;
    var XS = [650, 472, 294, 116], YC = 228;
    var cards = XS.map(function () { return K.card(sv, L, 166, 176, { fill: '#fff', stroke: '#e9dfc9' }); });
    pth(cards[0], pd([[-56, -32], [56, -32], [56, 32], [-56, 32]]), 'rgba(247,131,172,.45)', C.pink, 3);
    var TR = [[0, -60], [52, 30], [-52, 30]]; pth(cards[1], pd(TR), 'rgba(255,169,77,.5)', C.orange, 3);
    pth(cards[2], pd([[-48, -48], [48, -48], [48, 48], [-48, 48]]), 'rgba(151,117,250,.45)', C.violet, 3);
    S(cards[3], 'circle', { r: 56, fill: 'rgba(116,192,252,.45)', stroke: C.blue, 'stroke-width': 3 });
    function lines(c, angs, R, col) { return angs.map(function () { return ln(c, col || C.red, 3.5, '9 6'); }); }
    var l0 = lines(cards[0], [0, 90]), l1 = lines(cards[1], [0, 1, 2]), l2 = lines(cards[2], [0, 1, 2, 3]), l3 = lines(cards[3], [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
    var eqT = TR.map(function (a, j) { var b = TR[(j + 1) % 3], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], an = Math.atan2(b[1] - a[1], b[0] - a[0]), nx = -Math.sin(an) * 8, ny = Math.cos(an) * 8; var e = S(cards[1], 'line', { x1: m[0] - nx, y1: m[1] - ny, x2: m[0] + nx, y2: m[1] + ny, stroke: '#c92a2a', 'stroke-width': 3.5, 'stroke-linecap': 'round' }); op(e, 0); return e; });
    var bd = [['2', C.pink], ['3', C.orange], ['4', C.violet], ['بی‌شمار', C.blue]].map(function (q) { return lab(sv, L, q[0], { size: 19, bg: q[1], fill: '#fff' }); });
    var x0 = cross(L, .6), oks = [1, 2, 3].map(function () { return tick(L, .6); });
    var def = lab(sv, L, 'بیش از 2 یعنی 3، 4، 5، …', { size: 18, bg: '#fff9db', fill: '#7a4b00' });
    var mini = [[560, 'star'], [380, 'hex'], [200, 'flower']].map(function (q) {
      var c = g(L), d;
      if (q[1] === 'star') { d = []; for (var j = 0; j < 10; j++) { var a = (90 + j * 36) * Math.PI / 180, R = j % 2 ? 13 : 30; d.push([Math.cos(a) * R, -Math.sin(a) * R]); } pth(c, pd(d), '#ffe066', '#f08c00', 2.5); }
      else if (q[1] === 'hex') { d = [0, 1, 2, 3, 4, 5].map(function (j) { var a = j * Math.PI / 3; return [Math.cos(a) * 28, Math.sin(a) * 28]; }); pth(c, pd(d), '#b2f2bb', '#2f9e44', 2.5); }
      else { for (var j2 = 0; j2 < 6; j2++) { var a2 = j2 * Math.PI / 3; S(c, 'circle', { cx: Math.cos(a2) * 16, cy: Math.sin(a2) * 16, r: 12, fill: '#ffdeeb', stroke: '#e64980', 'stroke-width': 2 }); } S(c, 'circle', { r: 9, fill: '#ffd43b' }); }
      return [c, q[0]];
    });
    var thk = think(sv, L), bs = K.burst(L, 16);
    var f = { d: W(1, 'بیش از دو'), rc: W(1, 'پس مستطیل'), no: W(1, 'کافی نیست'), eq: W(1, 'برابر و منظم'), tr: W(2, 'مثلث متساوی'), ts: W(2, 'هر سه ضلعش'), tv: W(2, 'از هر رأس'), t3: W(2, 'سه خط.'),
      sq: W(3, 'مربع است'), sm: W(3, 'دو خط از وسط'), sd: W(3, 'دو خط روی قطرها'), s4: W(3, 'چهار خط تقارن'), ci: W(4, 'دایره هم'), cq: W(4, 'هر قطری'), ci2: W(4, 'پس بی'), you: W(4, 'تو هم می') };
    return function (t, P, x) {
      var sh = Q.draw(t, P, x);
      cards.forEach(function (c, k) { pop(c, XS[k], YC, P(0, .2 + k * .06, .6)); });
      pop(def, 380, 420, P(1, f.d, .6) * (1 - P(2, 0, .5)));
      lnSet(l0[0], P(1, f.rc, .8), -74, 0, 74, 0); lnSet(l0[1], P(1, f.rc + .05, .8), 0, -50, 0, 50); pop(bd[0], XS[0], YC + 122, P(1, f.rc + .1, .5)); pop(x0, XS[0] + 60, YC - 64, P(1, f.no, .5), .6);
      /* مثلث: سه ضلع برابر، سه خط از رأس به وسط ضلع روبه‌رو */
      eqT.forEach(function (e, j) { op(e, P(2, f.ts + j * .03, .4)); });
      TR.forEach(function (a, j) { var b = TR[(j + 1) % 3], c = TR[(j + 2) % 3], m = [(b[0] + c[0]) / 2, (b[1] + c[1]) / 2]; lnSet(l1[j], P(2, f.tv + j * .07, .8), a[0] + (a[0] - m[0]) * .15, a[1] + (a[1] - m[1]) * .15, m[0] + (m[0] - a[0]) * .25, m[1] + (m[1] - a[1]) * .25); });
      pop(bd[1], XS[1], YC + 122, P(2, f.t3, .5)); pop(oks[0], XS[1] + 60, YC - 64, P(2, f.t3 + .05, .5), .6);
      /* مربع */
      lnSet(l2[0], P(3, f.sm, .7), 0, -66, 0, 66); lnSet(l2[1], P(3, f.sm + .05, .7), -66, 0, 66, 0); lnSet(l2[2], P(3, f.sd, .7), -62, -62, 62, 62); lnSet(l2[3], P(3, f.sd + .05, .7), 62, -62, -62, 62);
      pop(bd[2], XS[2], YC + 122, P(3, f.s4, .5)); pop(oks[1], XS[2] + 60, YC - 64, P(3, f.s4 + .05, .5), .6);
      /* دایره: هر قطری؛ خط‌ها یکی پس از دیگری، بی‌پایان */
      l3.forEach(function (e, j) { var r = j * 15 * Math.PI / 180, dx = Math.cos(r) * 70, dy = -Math.sin(r) * 70; lnSet(e, P(4, f.cq + j * .025, .6), -dx, -dy, dx, dy); });
      pop(bd[3], XS[3], YC + 122, P(4, f.ci2, .5)); pop(oks[2], XS[3] + 60, YC - 64, P(4, f.ci2 + .05, .5), .6);
      mini.forEach(function (m, j) { pop(m[0], m[1], 440, P(4, f.you + j * .06, .5)); });
      thk(x, sh, 0, 380, 420);
      bAt(bs, XS[3], YC, t, x, 4, f.ci2 + .05);
    };
  };

  /* ───────── ص۱۰۹ تمرین ۴: مساحت با کمک خط‌های تقارن ───────── */
  A.area = function (sv, cx) {
    var W = Wf(cx), Q = qs(sv, cx, { chips: [['مساحت کل شکل', 0, W(0, 'مساحت کل'), '#f3f0ff', C.violet], ['هر خانه = 1 واحد مربع', 0, W(0, 'یک واحد مربع'), '#fff9db', '#7a4b00']], gap: 260 }), L = Q.layer;
    var CS = 22, X0 = 28, Y0 = 92, NC = 32, NR = 8, gr = g(L), i;
    var bg = K.rr(gr, X0 - 6, Y0 - 6, NC * CS + 12, NR * CS + 12, 8, '#fff', '#ced4da', 2); bg.setAttribute('filter', K.shadow(sv, 3));
    for (i = 0; i <= NC; i++) S(gr, 'line', { x1: X0 + i * CS, x2: X0 + i * CS, y1: Y0, y2: Y0 + NR * CS, stroke: '#dee2e6', 'stroke-width': 1.2 });
    for (i = 0; i <= NR; i++) S(gr, 'line', { y1: Y0 + i * CS, y2: Y0 + i * CS, x1: X0, x2: X0 + NC * CS, stroke: '#dee2e6', 'stroke-width': 1.2 });
    op(gr, 0);
    /* هر شکل ۶×۶ خانه؛ گوشهٔ بالا چپ شکل در ستون c0، ردیف ۱ */
    var SH = [
      { c0: 25, col: '#4dabf7', fill: 'rgba(165,216,255,.6)', P: [[0, 0], [2, 0], [3, 1], [4, 0], [6, 0], [6, 2], [5, 3], [6, 4], [6, 6], [4, 6], [3, 5], [2, 6], [0, 6], [0, 4], [1, 3], [0, 2]], Qd: [[0, 0], [2, 0], [3, 1], [3, 3], [1, 3], [0, 2]], cut: [[[2, 0], [3, 0], [3, 1]], [[0, 2], [0, 3], [1, 3]]], cells: 9, ch: '0٫5 + 0٫5 = 1', c1: '9 − 1 = 8', c2: '8 × 4 = 32' },
      { c0: 17, col: '#74b816', fill: 'rgba(192,235,117,.6)', P: [[1, 0], [5, 0], [6, 1], [6, 5], [5, 6], [1, 6], [0, 5], [0, 1]], hole: [[2, 2], [4, 2], [4, 4], [2, 4]], Qd: [[1, 0], [3, 0], [3, 2], [2, 2], [2, 3], [0, 3], [0, 1]], cut: [[[0, 0], [1, 0], [0, 1]], [[2, 2], [3, 2], [3, 3], [2, 3]]], cells: 9, ch: '9 − 0٫5 = 8٫5', c1: '8٫5 − 1 = 7٫5', c2: '7٫5 × 4 = 30' },
      { c0: 9, col: '#e64980', fill: 'rgba(250,162,193,.6)', P: [[2, 0], [4, 0], [4, 2], [6, 2], [6, 4], [4, 4], [4, 6], [2, 6], [2, 4], [0, 4], [0, 2], [2, 2]], Qd: [[2, 0], [3, 0], [3, 3], [0, 3], [0, 2], [2, 2]], cut: [], cells: [[2, 0], [2, 1], [0, 2], [1, 2], [2, 2]], c1: null, c2: '5 × 4 = 20' },
      { c0: 1, col: '#7048e8', fill: 'rgba(177,151,252,.55)', P: [[2, 0], [4, 0], [4, 1], [5, 1], [5, 2], [6, 2], [6, 4], [5, 4], [5, 5], [4, 5], [4, 6], [2, 6], [2, 5], [1, 5], [1, 4], [0, 4], [0, 2], [1, 2], [1, 1], [2, 1]], Qd: [[2, 0], [3, 0], [3, 3], [0, 3], [0, 2], [1, 2], [1, 1], [2, 1]], cut: [], cells: [[2, 0], [1, 1], [2, 1], [0, 2], [1, 2], [2, 2]], c1: '1 + 2 + 3 = 6', c2: '6 × 4 = 24' }];
    var SHS = SH.map(function (o) {
      var ox = X0 + o.c0 * CS, oy = Y0 + CS, cx0 = ox + 3 * CS, cy0 = oy + 3 * CS;
      function tp(q) { return [ox + q[0] * CS, oy + q[1] * CS]; }
      var c = g(L), d = pd(o.P.map(tp)) + (o.hole ? ' ' + pd(o.hole.map(tp)) : '');
      var body = S(c, 'path', { d: d, fill: o.fill, stroke: o.col, 'stroke-width': 3, 'fill-rule': 'evenodd', 'stroke-linejoin': 'round' }); op(c, 0);
      var av = ln(L, C.red, 3.5, '8 5'), ah = ln(L, C.red, 3.5, '8 5');
      var qd = pth(L, pd(o.Qd.map(tp)), 'rgba(255,212,59,.75)', '#f08c00', 3); op(qd, 0);
      var cuts = o.cut.map(function (cp) { var e = pth(L, pd(cp.map(tp)), 'rgba(250,82,82,.35)', C.red, 2.5); e.setAttribute('stroke-dasharray', '4 3'); op(e, 0); return e; });
      var cl0 = Array.isArray(o.cells) ? o.cells : [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1], [0, 2], [1, 2], [2, 2]];
      var nums = cl0.map(function (q, j) { var e = g(L); T(e, 0, 1, String(o.c0 === 1 ? [1, 1, 2, 1, 2, 3][j] : j + 1), { size: 13, w: 900, fill: '#5c3d00', ltr: true }); op(e, 0); e.q = [ox + (q[0] + .5) * CS, oy + (q[1] + .5) * CS]; return e; });
      /* سه نسخهٔ دیگر از همان قسمت: قرینه نسبت به خط عمودی، افقی، و هر دو */
      function cp(par) { var e = pth(par, pd(o.Qd.map(tp)), 'rgba(255,212,59,.55)', '#f08c00', 2); return e; }
      var gV = g(L), gH = g(L), gHo = g(L), gHV = g(gHo); cp(gV); cp(gH); cp(gHV); op(gV, 0); op(gH, 0); op(gHo, 0);
      var kh = o.ch ? ch(sv, L, o.ch, { size: 15, bg: '#fff', fill: C.ink, stroke: '#ffd43b' }) : null, k1 = o.c1 ? ch(sv, L, o.c1, { size: 15, bg: '#fff', fill: C.ink, stroke: '#ffd43b' }) : null, k2 = ch(sv, L, o.c2, { size: 17, bg: '#fff', fill: o.col, stroke: o.col });
      return { o: o, c: c, av: av, ah: ah, qd: qd, cuts: cuts, nums: nums, gV: gV, gH: gH, gHo: gHo, gHV: gHV, kh: kh, k1: k1, k2: k2, cx: cx0, cy: cy0, ox: ox, oy: oy };
    });
    var form = lab(sv, L, 'مساحت کل = یک قسمت × 4', { size: 18, bg: C.teal, fill: '#fff' });
    var fin = lab(sv, L, 'به جای همهٔ خانه‌ها، فقط یک‌چهارم را شمردیم', { size: 17, bg: '#fff9db', fill: '#7a4b00', stroke: '#ffd43b' });
    var thk = think(sv, L), bs = K.burst(L, 16);
    var f = { id: W(1, 'ایده این است'), dv: W(1, 'تقسیم می'), no: W(1, 'لازم نیست'), one: W(1, 'یک قسمت را'), mul: W(1, 'ضرب می'),
      x: W(2, 'ضربدری'), x4: W(2, 'چهار قسمت مساوی'), x9: W(2, 'سه در سه'), xc: W(2, 'دو نیم'), xh: W(2, 'یعنی یک خانه'), x8: W(2, 'نُه منهای یک'), xm: W(2, 'هشت ضرب در'), xa: W(2, 'سی و دو'),
      g: W(3, 'شکل سبز'), g9: W(3, 'یک قسمت'), gc: W(3, 'گوشه بریده'), gh: W(3, 'سوراخ وسط'), gn: W(3, 'نُه منهای نیم'), g7: W(3, 'منهای یک'), gm: W(3, 'هفت و نیم ضرب'), ga: W(3, 'سی واحد'),
      p: W(4, 'شکل صورتی'), p5: W(4, 'یک، دو'), pm: W(4, 'پنج ضرب'), pa: W(4, 'بیست واحد'), v: W(5, 'شکل بنفش'), v6: W(5, 'یک و دو و سه'), vs: W(5, 'یک به‌علاوهٔ'), vm: W(5, 'شش ضرب'), va: W(5, 'بیست و چهار'),
      see: W(6, 'دیدی'), ez: W(6, 'آسان کردند'), q: W(6, 'فقط یک'), x4b: W(6, 'چهار برابر') };
    /* زمان‌بندی هر شکل: [جمله، شروع شمارش، بریده‌ها، جمع، ×۴، جواب] */
    var TM = [[2, f.x9, f.xc, f.x8 + .06, f.xm, f.xa, f.xh], [3, f.g9, f.gc, f.g7 + .06, f.gm, f.ga, f.gn], [4, f.p5, null, null, f.pm, f.pa], [5, f.v6 - .02, null, f.vs + .06, f.vm, f.va]];
    return function (t, P, x) {
      var sh = Q.draw(t, P, x);
      op(gr, P(0, 0, .6));
      SHS.forEach(function (s, k) {
        var tm = TM[k], i0 = tm[0], ox = s.ox, oy = s.oy;
        op(s.c, P(0, .1 + k * .05, .6));
        /* خط‌های تقارن: همه در جملهٔ ۱ کشیده می‌شوند */
        lnSet(s.av, P(1, f.dv + k * .04, .8), s.cx, oy - 12, s.cx, oy + 6 * CS + 12); lnSet(s.ah, P(1, f.dv + .02 + k * .04, .8), ox - 12, s.cy, ox + 6 * CS + 12, s.cy);
        var qa = P(i0, tm[1] - .04, .6), qOut = 1 - .5 * P(i0 + 1, 0, .6); op(s.qd, Math.max(qa * qOut, glow(P(6, f.q, 1.6)) * .9));
        /* شماره‌گذاری خانه‌ها */
        var nN = s.nums.length; s.nums.forEach(function (e, j) { pop(e, e.q[0], e.q[1], P(i0, tm[1] + j * .022, .35) * (1 - P(i0 + 1, 0, .6))); });
        s.cuts.forEach(function (e, j) { op(e, tm[2] == null ? 0 : P(i0, tm[2] + j * .06, .5) * (1 - P(i0 + 1, 0, .6))); });
        if (s.kh) wb(s.kh, s.cx, 292, P(i0, tm[6], 1.4));
        if (s.k1) wb(s.k1, s.cx, s.kh ? 334 : 314, P(i0, tm[3] != null ? tm[3] - .06 : 0, 1.4));
        /* ×۴: یک قسمت سه بار قرینه می‌شود */
        var u1 = P(i0, tm[4] - .1, 1), u2 = P(i0, tm[4] - .05, 1), u3 = P(i0, tm[4], 1), fo = 1 - P(i0 + 1, 0, .6);
        flip(s.gV, s.cx, true, u1); op(s.gV, u1 > 0 ? fo : 0); flip(s.gH, s.cy, false, u2); op(s.gH, u2 > 0 ? fo : 0);
        flip(s.gHo, s.cy, false, u3); flip(s.gHV, s.cx, true, u3 > 0 ? 1 : 0); op(s.gHo, u3 > 0 ? fo : 0);
        wb(s.k2, s.cx, s.kh ? 376 : 362, P(i0, tm[4], 1.4));
      });
      pop(form, 380, 440, P(1, f.mul, .6));
      pop(fin, 380, 486, P(6, f.q, .6));
      thk(x, sh, 0, 380, 440);
      bAt(bs, SHS[0].cx, 362, t, x, 2, f.xa);
    };
  };

  /* ───────── پایان: سه نکتهٔ مهم ───────── */
  A.summary = function (sv, cx) {
    var W = Wf(cx), bd = K.board(sv, { c1: '#fffdf5', c2: '#eef7f3' });
    var rows = [['#e7f5ff', C.blue, 84, 150], ['#fff4e6', C.orange, 236, 126], ['#f3f0ff', C.violet, 378, 126]].map(function (r, i) {
      var c = K.card(sv, sv, 716, r[3], { fill: r[0], stroke: r[1] });
      var n = g(c); S(n, 'circle', { cx: 318, cy: 0, r: 22, fill: r[1] }); T(n, 318, 2, String(i + 1), { size: 24, fill: '#fff', w: 900 });
      return { c: c, y: r[2] };
    });
    var lay = g(sv);
    /* ۱: نیم‌قلب روی خط تا می‌شود */
    var HX = 160, ha = ln(lay, C.red, 3.5, '8 6'), h1 = g(lay); S(h1, 'path', { d: HEART, fill: '#ff8787', stroke: '#c92a2a', 'stroke-width': 2.5, transform: 'translate(' + HX + ' 80)' }); op(h1, 0);
    var h2 = g(lay); S(h2, 'path', { d: HEART, fill: 'rgba(255,135,135,.7)', stroke: '#c92a2a', 'stroke-width': 2.5, transform: 'translate(' + HX + ' 80)' }); op(h2, 0);
    var t1 = lab(sv, lay, 'خط تقارن: تا کنی، دو نیمه روی هم می‌افتند', { size: 17, bg: '#fff', fill: C.blue, stroke: C.blue });
    /* ۲: قرینهٔ نقطه */
    var ax2 = ln(lay, C.red, 3.5, '8 6'), pA = pdot(lay, 100, 236, C.blue, 8), m2 = mdot(lay, [100, 236], [220, 236], C.green, 8); op(pA, 0);
    var r2 = rmark(lay, C.red, 10);
    var t2 = lab(sv, lay, 'قرینهٔ نقطه: عمود بر خط، همان فاصله', { size: 17, bg: '#fff', fill: C.orange, stroke: C.orange }), t2b = lab(sv, lay, 'قرینهٔ شکل: قرینهٔ رأس‌ها، به همان ترتیب', { size: 15, bg: '#fff', fill: C.orange, stroke: '#ffd8a8' });
    /* ۳: تعداد خط‌ها */
    var mini = [[250, 'r', '2'], [160, 's', '4'], [70, 'c', 'بی‌شمار']].map(function (q) {
      var c = g(lay); if (q[1] === 'r') S(c, 'rect', { x: -34, y: -20, width: 68, height: 40, fill: 'rgba(247,131,172,.5)', stroke: C.pink, 'stroke-width': 2.5 });
      else if (q[1] === 's') S(c, 'rect', { x: -26, y: -26, width: 52, height: 52, fill: 'rgba(151,117,250,.5)', stroke: C.violet, 'stroke-width': 2.5 });
      else S(c, 'circle', { r: 28, fill: 'rgba(116,192,252,.5)', stroke: C.blue, 'stroke-width': 2.5 });
      var ls = (q[1] === 'r' ? [0, 90] : q[1] === 's' ? [0, 90, 45, 135] : [0, 30, 60, 90, 120, 150]).map(function (a) { var r = a * Math.PI / 180, R = q[1] === 'r' ? (a ? 28 : 44) : 38, e = S(c, 'line', { x1: -Math.cos(r) * R, y1: Math.sin(r) * R, x2: Math.cos(r) * R, y2: -Math.sin(r) * R, stroke: C.red, 'stroke-width': 2.5, 'stroke-dasharray': '5 4' }); op(e, 0); return e; });
      var b = lab(sv, lay, q[2], { size: 15, bg: C.violet, fill: '#fff' }); op(c, 0);
      return { c: c, ls: ls, b: b, x: q[0] };
    });
    var t3 = lab(sv, lay, 'مستطیل 2 خط، مربع 4 خط، دایره بی‌شمار', { size: 17, bg: '#fff', fill: C.violet, stroke: C.violet });
    var bye = K.card(sv, sv, 520, 78, { fill: C.teal, stroke: '#e0b04a', sw: 4 });
    T(bye, 0, -12, 'خسته نباشی! آموزگارت، مهدی شریفیان', { size: 23, fill: '#fff', w: 900, raw: true });
    T(bye, 0, 22, 'تا دیدار بعد، خداحافظ!', { size: 20, fill: '#fff9db', w: 900, raw: true });
    var bs = K.burst(sv, 22);
    var f = { fold: W(1, 'تا کنیم'), pp: W(2, 'روی خطی عمود'), ord: W(2, 'به همان ترتیب'), r: W(3, 'مستطیل دو'), s: W(3, 'مربع چهار'), c: W(3, 'دایره بی') };
    return function (t, P, x) {
      bd.set(x.clk);
      rows.forEach(function (r, i) { pop(r.c, 380, r.y, P(i + 1, 0, .6)); });
      lnSet(ha, P(1, .05, .8), HX, 26, HX, 142); op(h1, P(1, .1, .5)); flip(h2, HX, true, P(1, f.fold - .05, 1.6)); pop(t1, 470, 84, P(1, .15, .6));
      lnSet(ax2, P(2, .05, .8), 160, 186, 160, 286); op(pA, P(2, .08, .5)); m2.set(P(2, f.pp, 1.6)); at(r2, 160, 236); op(r2, P(2, f.pp + .1, .5));
      pop(t2, 470, 220, P(2, .1, .6)); pop(t2b, 470, 262, P(2, f.ord, .6));
      var TT = [f.r, f.s, f.c];
      mini.forEach(function (m, k) { pop(m.c, m.x, 372, P(3, TT[k] - .05, .5)); m.ls.forEach(function (e, j) { op(e, P(3, TT[k] + j * .02, .3)); }); pop(m.b, m.x, 420, P(3, TT[k] + .05, .5)); });
      pop(t3, 500, 378, P(3, .1, .6));
      pop(bye, 380, 488, P(4, 0, .7));
      bs.set(380, 488, x.cues[4] == null ? 0 : cl((t - x.cues[4] - .2) / 1.6));
    };
  };

  /* ═════════ روند حل: نقشهٔ قدم‌ها + مداد معلم + دور جواب ═════════ */
  var EX = {
    which: { st: [['ستون و پایه', 1, 'ستون بلند'], ['حدس با آینه', 2, 'پس در قرینه'], ['چرا بقیه نه؟', 3, 'بقیه چرا نه'], ['رسم', 4, 'حالا رسم'], ['قسمت ب', 6, 'هر شکل از']] },
    imagine: { st: [['سبز: چسبیده', 1, 'شکل سبز'], ['آبی: خط افقی', 2, 'مستطیل آبی'], ['قرمز: فاصله‌دار', 3, 'شکل قرمز'], ['نتیجه', 4, 'یک نکته']],
      pt: [[1, 'فاصله‌شان صفر', 640, 150], [1, 'هشت‌ضلعی', 640, 250], [2, 'قرینه زیر خط', 430, 250], [2, 'مستطیل بزرگ‌تر', 430, 300], [3, 'یک خانه با خط', 144, 216], [3, 'ضلعی که رو به خط', 196, 216], [4, 'وقتی شکل به خط چسبیده', 540, 430], [4, 'وقتی فاصله', 170, 430]],
      ans: [[1, 'هشت‌ضلعی', 640, 234, 74, 96, null, C.green, 0], [2, 'مستطیل بزرگ‌تر', 430, 234, 70, 46, null, C.blue, 0], [3, 'در قرینه هم دور', 170, 242, 140, 52, null, C.red, 0]] },
    drawline: { st: [['در ذهن تا کن', 1, 'روش ما'], ['پیکان بنفش', 2, 'پیکان بنفش'], ['ربع دایره', 3, 'ربع دایرهٔ'], ['پیکان و نیم‌دایره', 4, 'پیکان نارنجی']],
      pt: [[1, 'یک راه کمکی', 380, 490, 'hide'], [2, 'تا کنیم', 640, 240], [2, 'از نوک پیکان', 690, 250], [3, 'گوشهٔ قائمه‌اش', 430, 290], [3, 'کمان را درست', 497, 223], [4, 'از نوکش', 300, 200], [4, 'از مرکز', 130, 275]],
      ans: [[2, 'پس خط تقارنش', 640, 362, 40, 22, null, C.red, 0], [3, 'خط تقارنش مورب', 470, 362, 40, 22, null, C.red, 0], [4, 'خط تقارنش عمودی', 300, 362, 44, 22, null, C.red, 0], [4, 'از مرکز', 130, 362, 44, 22, null, C.red, 0]] },
    howmany: { st: [['ذوزنقه', 1, 'ذوزنقهٔ بنفش'], ['مثلث', 2, 'مثلث نارنجی'], ['شکل سبز', 3, 'شکل سبز'], ['مستطیل', 4, 'مستطیل صورتی'], ['دام: قطر', 5, 'یک اشتباه رایج']] },
    alllines: { st: [['چهار جهت', 1, 'چهار جهت'], ['ستاره', 2, 'ستارهٔ آبی'], ['شش‌ضلعی', 3, 'شش‌ضلعی زرد'], ['مربع چرخیده', 4, 'مربع بنفش'], ['نکته', 5, 'یک نکتهٔ جالب']],
      pt: [[1, 'عمودی، افقی', 380, 126], [2, 'از وسطِ عمودی', 630, 190], [2, 'از دو قطر', 690, 220], [3, 'خط عمودی از وسط', 380, 190], [3, 'ولی مورب‌ها نه', 440, 220], [4, 'دو قطرش', 130, 190], [4, 'دو خطی که', 160, 250], [5, 'شش خط تقارن', 380, 410]],
      ans: [[2, 'چهار خط تقارن دارد', 630, 410, 46, 24, null, C.blue, 0], [3, 'پس دو خط', 380, 410, 46, 24, 5, '#f08c00', 0], [4, 'چهار خط تقارن', 130, 410, 46, 24, null, C.violet, 0], [5, 'شش خط تقارن', 380, 410, 72, 26, null, C.green, 0]] },
    ruler: { st: [['شطرنجی نداریم', 1, 'شطرنجی نداریم'], ['گونیا: خط عمود', 2, 'گونیا را روی'], ['خط‌کش: 2٫5', 3, 'را روی این خط'], ['همان 2٫5 آن طرف', 4, 'آن طرف خط ادامه']],
      pt: [[2, 'خطی عمود', 320, 250], [2, 'همیشه روی', 400, 250], [3, 'صفر روی', 240, 262], [3, 'عدد دو و نیم', 400, 268], [4, 'آن طرف خط ادامه', 480, 250], [4, 'روی عدد پنج', 560, 266]],
      ans: [[4, 'روی عدد پنج', 380, 146, 92, 28, null, C.orange, 0], [4, 'این، قرینهٔ', 560, 250, 34, 34, null, C.green, 0]] },
    ruler2: { st: [['آ: عمود و اندازه', 1, 'اول با گونیا'], ['ب: دو برابر', 2, 'از خط دورتر'], ['امتحان با تا کردن', 3, 'امتحان کن'], ['خط‌کش صاف', 4, 'یادت باشد']],
      pt: [[1, 'خطی عمود', 385, 150], [1, 'همان اندازه را', 475, 150], [2, 'از خط دورتر', 340, 330], [2, 'دو برابر آ', 385, 440], [2, 'پس قرینهٔ ب', 610, 330], [3, 'تا کنی', 430, 262], [4, 'اگر کج', 420, 266]],
      ans: [[2, 'همان سه مرحله', 520, 150, 30, 30, null, C.green, 0], [3, 'امتحان کن', 610, 330, 30, 30, null, C.green, 0]] },
    twotri: { st: [['وصل: مثلث', 1, 'به هم وصل'], ['رأس آ', 2, 'رأس آ'], ['رأس ب', 3, 'رأس ب'], ['رأس پ', 4, 'رأس پ'], ['وصل قرینه‌ها', 5, 'سه قرینه را'], ['رابطه', 6, 'قرینهٔ یکدیگرند'], ['جهت', 7, 'جهتشان']],
      pt: [[1, 'یک مثلث', 290, 255], [2, 'صفرش روی', 325, 138], [2, 'روی عدد سه علامت', 475, 138], [3, 'خط‌کش با صفر', 225, 258], [3, 'روی عدد هفت', 575, 258], [4, 'روی عدد سه', 475, 372], [5, 'قرینهٔ آ به', 475, 138], [6, 'دو به دو برابر', 275, 198], [7, 'از آ به ب', 325, 138]],
      ans: [[2, 'این، قرینهٔ آ', 366, 470, 92, 24, 3, C.orange, 0], [3, 'این، قرینهٔ ب', 366, 470, 92, 24, 4, C.orange, 0], [4, 'این، قرینهٔ پ', 366, 470, 92, 24, 5, C.orange, 0], [5, 'باز هم یک مثلث', 600, 470, 66, 22, 6, C.green, 0]] },
    paper: { st: [['2 خط تقارن', 1, 'دو خط تقارن دارد'], ['خط عمودی: 2٫5', 2, 'نسبت به خط عمودی'], ['خط افقی: 2', 3, 'نسبت به خط افقی'], ['روش‌های دیگر', 4, 'روش']],
      pt: [[1, 'یک خط عمودی', 380, 130], [1, 'یک خط افقی', 600, 245], [2, 'صفر روی', 260, 341], [2, 'روی عدد پنج', 500, 341], [3, 'خط‌کش با صفر', 260, 341], [3, 'روی عدد چهار', 260, 149], [4, 'با نوک مداد', 500, 341], [4, 'یا از یک آینه', 380, 200]],
      ans: [[2, 'روی عدد پنج', 366, 420, 92, 24, 3, C.orange, 0], [2, 'ارتفاع نقطه', 500, 341, 26, 26, null, C.green, 0], [3, 'روی عدد چهار', 366, 420, 80, 24, 4, C.orange, 0], [3, 'چپ و راستِ', 260, 149, 26, 26, null, C.blue, 0]] },
    dots: { st: [['سه مرحله', 1, 'برای همهٔ شکل‌ها'], ['ذوزنقه', 2, 'ذوزنقه'], ['لوزی و دایره', 3, 'لوزی'], ['مربع: مورب', 4, 'مربع'], ['چه شد؟', 5, 'ببین']],
      pt: [[2, 'دو سانتی‌متر تا خط', 286, 319], [2, 'روی عدد چهار', 474, 319], [2, 'یک سانتی‌متر تا خط', 427, 225], [3, 'لوزی', 455, 251], [3, 'زیر خط', 274, 259], [4, 'خط عمود کج', 326, 344], [4, 'آن طرف قطر', 462, 208], [5, 'ضلع پایین بود', 380, 370], [5, 'ضلع راست است', 487, 262]],
      ans: [[2, 'روی عدد دو.', 366, 470, 80, 24, 3, C.orange, 0], [4, 'علامت می‌زنیم', 462, 208, 26, 26, null, C.green, 0]] },
    symbols: { st: [['مستطیل', 1, 'مستطیل بنفش'], ['دو پیکان', 2, 'دو پیکان'], ['منفی و کارت', 3, 'منفی دو خط'], ['به‌علاوه و ضرب', 4, 'چهار بازوی'], ['تقسیم', 5, 'علامت تقسیم']],
      pt: [[1, 'یکی افقی', 650, 192], [2, 'رو به بالا', 475, 166], [2, 'اگر افقی', 475, 192], [3, 'یکی روی خود', 300, 192], [3, 'از نوک پیکان', 125, 148], [4, 'دو خط مورب', 620, 360], [4, 'که چرخیده', 380, 380], [5, 'یک خط افقی', 160, 380]],
      ans: [[2, 'فقط یک خط عمودی', 533, 248, 26, 26, null, C.green, 0], [4, 'علامت ضرب', 658, 436, 26, 26, null, C.green, 0], [5, 'علامت تقسیم', 438, 436, 26, 26, null, C.green, 0]] },
    half: { st: [['سه مرحله', 1, 'همان سه مرحله'], ['مربع', 2, 'شکل اول از راست'], ['شش‌ضلعی', 3, 'شکل دوم'], ['مستطیل', 4, 'شکل سوم'], ['گل', 5, 'شکل چهارم']],
      pt: [[2, 'فقط رأس گوشه', 304, 327], [2, 'همان اندازه آن طرف', 457, 174], [3, 'سه رأس دیگر', 446, 240], [4, 'دو گوشهٔ دورش', 254, 210], [5, 'هر گلبرگ', 85, 220]],
      ans: [[2, 'یک مربع کامل', 380, 466, 40, 22, 3, C.green, 0], [3, 'کامل ساخته', 472, 372, 58, 22, null, C.green, 0], [4, 'دو برابر', 294, 372, 52, 22, null, C.green, 0], [5, 'تا گل کامل', 110, 372, 32, 22, null, C.green, 0]] },
    pairs: { st: [['وسط و عمود', 1, 'دو نکته'], ['لوزی: 3 ÷ 2', 2, 'لوزی:'], ['مثلث: 2 ÷ 2', 3, 'مثلث:'], ['مربع: قطر', 4, 'مربع:'], ['قطر دوم', 5, 'یک نکته']],
      pt: [[2, 'طولش سه', 630, 245], [2, 'خطی عمود', 630, 185], [3, 'طول پاره‌خط دو', 380, 287], [3, 'از رأس بالا', 380, 181], [4, 'به جفتش', 303, 310], [4, 'تا کنیم', 380, 262], [5, 'نسبت به قطر دیگر', 442, 200]],
      ans: [[2, 'وسط را علامت', 630, 414, 80, 24, 3, C.orange, 0], [2, 'همان قطر عمودی', 630, 371, 56, 22, null, C.red, 0], [3, 'یک سانتی‌متر از', 380, 414, 70, 24, 4, C.orange, 0], [4, 'پس این قطر', 470, 470, 40, 22, null, C.red, 0], [5, 'پس قطر دوم', 290, 470, 58, 22, null, C.teal, 0]] },
    whichline: { st: [['متوازی‌الأضلاع‌ها', 1, 'هر دو به یک طرف'], ['مستطیل‌ها', 2, 'بالا راست بیرون'], ['شطرنجی‌ها', 3, 'طرح چپ'], ['دو مثلث', 4, 'دو مثلث باریک'], ['درس', 5, 'شبیه بودن']],
      pt: [[1, 'هر دو به یک طرف', 494, 168], [1, 'در قرینه، خم', 612, 168], [2, 'بالا راست بیرون', 610, 336], [2, 'ولی از گوشه', 530, 448], [3, 'طرح چپ', 175, 134], [3, 'ولی طرح راست', 201, 151], [4, 'هر رأس سمت چپ', 124, 409], [4, 'جفت دارد', 260, 409]],
      ans: [[4, 'پس فقط این', 192, 392, 30, 92, null, C.green, 0]] },
    starflower: { st: [['نوک به نوک', 1, 'از هر نوک'], ['فرورفتگی‌ها', 2, 'از هر فرورفتگی'], ['گل: 6 خط', 3, 'گل صورتی'], ['قاعده', 4, 'یک قاعده']],
      pt: [[1, 'ستاره ده نوک', 560, 139], [1, 'هر خط، دو نوک', 560, 371], [2, 'از هر فرورفتگی', 600, 180], [3, 'دورش شش', 200, 180], [3, 'شش گوشه', 290, 255]],
      ans: [[1, 'پنج خط', 466, 482, 72, 24, 2, C.green, 0], [2, 'ده خط تقارن', 560, 440, 48, 24, null, C.green, 0], [3, 'شش خط تقارن', 200, 440, 44, 24, null, C.pink, 0]] },
    more2: { st: [['بیش از 2', 1, 'بیش از دو'], ['مثلث متساوی‌الأضلاع', 2, 'مثلث متساوی'], ['مربع', 3, 'مربع است'], ['دایره', 4, 'دایره هم']],
      pt: [[1, 'پس مستطیل', 650, 228], [2, 'هر سه ضلعش', 498, 213], [2, 'از هر رأس', 472, 168], [3, 'دو خط روی قطرها', 342, 180], [4, 'هر قطری', 116, 228]],
      ans: [[2, 'سه خط.', 472, 350, 26, 24, null, C.orange, 0], [3, 'چهار خط تقارن', 294, 350, 26, 24, null, C.violet, 0], [4, 'پس بی', 116, 350, 54, 24, null, C.blue, 0]] },
    area: { st: [['یک قسمت × 4', 1, 'ایده این است'], ['آبی: 32', 2, 'ضربدری'], ['سبز: 30', 3, 'شکل سبز'], ['صورتی: 20', 4, 'شکل صورتی'], ['بنفش: 24', 5, 'شکل بنفش']],
      pt: [[1, 'تقسیم می', 644, 180], [2, 'سه در سه', 611, 147], [2, 'دو نیم', 666, 103], [3, 'سوراخ وسط', 457, 169], [4, 'یک، دو', 281, 147], [5, 'یک و دو و سه', 105, 147]],
      ans: [[2, 'سی و دو', 634, 376, 64, 22, null, '#4dabf7', 0], [3, 'سی واحد', 458, 376, 70, 22, null, '#74b816', 0], [4, 'بیست واحد', 282, 362, 64, 22, null, '#e64980', 0], [5, 'بیست و چهار', 106, 362, 64, 22, null, '#7048e8', 0]] },
    art: { st: [['خط وسط', 1, 'خط عمودی'], ['تا کن', 2, 'تا کنیم'], ['چند خط؟', 3, 'کاشی‌کاری'], ['تعریف', 4, 'خط تقارن می‌گوییم']],
      pt: [[1, 'خط عمودی', 300, 128], [1, 'هر پنجره', 462, 196], [1, 'به همان فاصله', 220, 284], [2, 'روی هم قرار', 138, 222], [3, 'کاشی‌کاری', 635, 290], [3, 'حتی چند خط', 700, 230], [4, 'خط تقارن می‌گوییم', 650, 488, 'hide']],
      ans: [[3, 'حتی چند خط', 635, 290, 104, 104, 4, C.orange, 0]] },
    leaf: { st: [['تا کن', 0, 'تا کنیم'], ['نام‌گذاری', 1, 'خط تقارن می‌گویند'], ['نقطه‌های قرینه', 2, 'هر نقطه از'], ['مثال‌ها', 3, 'در اطراف'], ['آزمایش', 4, 'راه آزمایش']],
      pt: [[0, 'خط قرمز', 300, 110], [1, 'قرینهٔ یکدیگرند', 375, 250], [2, 'هر نقطه از', 370, 196], [2, 'هم‌ارتفاع‌اند', 300, 300], [3, 'بال‌های', 600, 150], [3, 'کتابِ باز', 650, 395], [4, 'آن شکل خط تقارن دارد', 230, 300], [4, 'اگر نشود', 520, 300]],
      ans: [[4, 'آن شکل خط تقارن دارد', 230, 485, 76, 24, null, C.green, 0], [4, 'اگر نشود', 520, 485, 78, 24, null, C.red, 0]] },
    twoways: { st: [['تا کردن', 1, 'روش محمدمهدی'], ['شمردن تا خط', 2, 'روش علی'], ['همان‌قدر آن طرف', 3, 'بعد به همان'], ['مقایسه', 5, 'هر دو روش'], ['دو قانون', 7, 'دو نکتهٔ مهم']],
      pt: [[1, 'تا کرد', 300, 150], [1, 'علامت زد', 530, 210], [2, 'روش علی', 230, 210], [2, 'یک، دو، سه', 330, 200], [3, 'یک، دو، سه', 480, 200], [5, 'یک نقطه رسیدند', 530, 210], [6, 'تا کردن، معنی', 560, 408], [6, 'شمردن روی', 200, 408], [7, 'به یک فاصله', 380, 262], [7, 'عمود است', 394, 210]],
      ans: [[3, 'قرینهٔ آ است', 530, 214, 30, 30], [7, 'عمود است', 380, 480, 90, 24, null, C.violet, 0]] },
    segment: { st: [['دو سر', 1, 'دو سرش'], ['قرینهٔ آ', 2, 'نقطهٔ آ'], ['قرینهٔ ب', 3, 'نقطهٔ ب'], ['وصل کن', 4, 'با خط‌کش'], ['امتحان', 5, 'امتحانش']],
      pt: [[1, 'دو سرش', 288, 138], [2, 'یک، دو', 334, 128], [2, 'آن طرف خط', 472, 138], [3, 'یک، دو، سه، چهار', 288, 220], [3, 'آن طرف خط', 564, 230], [4, 'این پاره‌خط', 518, 184], [5, 'به خط نزدیک', 380, 400], [5, 'هم‌اندازه', 380, 455, 'hide']],
      ans: [[4, 'این پاره‌خط', 518, 184, 82, 34, null, C.green, 45]] },
    triangle: { st: [['سه رأس', 1, 'سه رأسش'], ['قرینهٔ آ', 2, 'رأس آ'], ['قرینهٔ ب و پ', 3, 'رأس ب'], ['به ترتیب وصل کن', 4, 'سه نقطهٔ تازه'], ['مقایسه', 5, 'ببین']],
      pt: [[1, 'سه رأسش', 254, 138], [2, 'سه خانه فاصله', 317, 128], [2, 'پس قرینه‌اش', 506, 138], [3, 'پنج خانه؛', 275, 254], [3, 'پس قرینه‌اش هم', 590, 264], [3, 'یک خانه؛', 359, 296], [3, 'قرینه‌اش یک خانه', 422, 306], [4, 'قرینهٔ آ به', 548, 200], [4, 'قرینهٔ ب به', 506, 285], [4, 'و قرینهٔ پ', 464, 222], [5, 'هم‌اندازه‌اند', 380, 496, 'hide']],
      ans: [[4, 'و قرینهٔ پ', 506, 236, 100, 90, null, C.green, 0]] },
    horiz: { st: [['بالا و پایین بشمار', 1, 'خط تقارن افقی'], ['راهنما', 2, 'راهنمای کتاب'], ['شکل آبی', 3, 'بقیهٔ رأس‌های'], ['مثلث سبز', 4, 'مثلث سبز'], ['وارونه', 5, 'دقت کن']],
      pt: [[1, 'مستقیم پایین', 312, 290], [2, 'چهار خانه بالای', 312, 142], [2, 'چهار خانه پایین', 312, 446], [3, 'دو رأس بالایی', 217, 104], [3, 'دو رأس پایینی', 350, 218], [3, 'به همان ترتیب', 255, 400], [4, 'دو رأس بالایی', 478, 142], [4, 'رأس پایینی', 478, 218], [4, 'دو خانه پایین', 478, 362], [5, 'بالای شکل', 217, 104], [5, 'حالا پایینِ', 217, 484]],
      ans: [[3, 'به همان ترتیب', 270, 410, 84, 72, null, C.blue, 0], [4, 'دو خانه پایین', 535, 396, 84, 62, null, C.green, 0]] },
    findline: { st: [['قاعده: وسطِ دو نقطه', 1, 'قاعده را'], ['پیکان‌ها', 2, 'دو پیکان'], ['امتحان', 3, 'امتحان کن'], ['مثلث‌ها', 4, 'دو مثلث'], ['اطمینان', 5, 'برای اطمینان']],
      pt: [[1, 'درست وسطِ', 380, 420, 'hide'], [2, 'دو خانه با هم', 160, 232], [2, 'از همان‌جا', 330, 232], [3, 'نوک پیکان بالا', 240, 112], [3, 'نوک پیکان پایین', 240, 352], [4, 'دو خانه از هم', 528, 180], [4, 'خط تقارن عمودی', 562, 300], [5, 'نوک پایینی', 460, 282], [5, 'پس خط درست', 605, 352]],
      ans: [[2, 'از همان‌جا', 220, 232, 150, 22, null, C.red, 0], [4, 'خط تقارن عمودی', 562, 228, 22, 100, null, C.red, 0]] }
  };
  TB.solve(A, EX);
  return A;
});
