/*!
 * math-film/zavieh/anim.js — پویانمایی صحنه‌های فیلم «زاویه و نیمساز» (صفحه‌های ۱۱۳ تا ۱۱۷ ریاضی پنجم)
 * هر پرسش: تصویر رنگی تازه (img/aNN.jpg) ← صحنهٔ زنده و هم‌گام با گفتار. ابزارها: ../anim-kit.js → tools()
 * قاعده: هیچ چیز یکهو نه. گوشه‌های مثلث واقعاً بریده می‌شوند و روی یک خط راست کنار هم می‌نشینند؛ نقاله روی رأس می‌نشیند،
 * درجه‌ها را از صفر می‌شمارد، نصف می‌شود و نیم‌خط با خط‌کش و مداد کشیده می‌شود؛ هر حساب روی نوار ۱۸۰ درجه و با چیپ‌های
 * جزءبه‌جزء نشان داده می‌شود؛ و نیمساز با تا کردن واقعی امتحان می‌شود.
 */
MATHFILM.anims(function (K) {
  'use strict';
  var C = K.C, g = K.g, S = K.S, T = K.T, at = K.at, op = K.op, pop = K.pop, cl = K.cl, eio = K.eio, eo = K.eo, lerp = K.lerp;
  var A = {};
  var TB = K.tools(), Wf = TB.Wf, wb = TB.wb, setT = TB.setT, fillc = TB.fillc, ch = TB.ch, lab = TB.lab, bAt = TB.bAt, qs = TB.qs;
  var GOLD = '#ffd43b', BLUE = '#1c7ed6', ORA = '#f76707', GRN = '#2b8a3e', PNK = '#e64980', PUR = '#7048e8', RED = '#e03131', INK = '#343a40';
  var PK = '#f783ac', PV = '#9775fa', PB = '#4dabf7';
  var RAD = Math.PI / 180;

  /* ───── هندسه (زاویه‌ها به درجهٔ ریاضی: صفر = راست، پادساعتگرد مثبت) ───── */
  function pol(c, r, a) { return [c[0] + r * Math.cos(a * RAD), c[1] - r * Math.sin(a * RAD)]; }
  function dirA(p, q) { return Math.atan2(p[1] - q[1], q[0] - p[0]) / RAD; }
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
  /* مثلث با رأس چپ A، قاعدهٔ len به راست، زاویه‌های aA (چپ) و aB (راست) */
  function triFrom(A0, len, aA, aB) { var B = [A0[0] + len, A0[1]], b = len * Math.sin(aB * RAD) / Math.sin((aA + aB) * RAD); return [A0, B, pol(A0, b, aA)]; }
  function Wm(cx) { var W = Wf(cx), m = {}; return function (i, n, off) { var k = i + '|' + n + '|' + (off || 0); if (!(k in m)) m[k] = W(i, n, off); return m[k]; }; }
  function PPf(P, W) { return function (i, n, d, off) { return P(i, typeof n === 'string' ? W(i, n, off) : (n || 0), d); }; }
  function glow(u) { return u > 0 && u < 1 ? Math.sin(u * Math.PI) : 0; }

  /* ───── اجزای رسم ───── */
  function ln(p, col, w, dash) { var e = S(p, 'line', { stroke: col || INK, 'stroke-width': w || 4, 'stroke-linecap': 'round', 'stroke-dasharray': dash || null }); op(e, 0); return e; }
  function lnSet(e, a, x1, y1, x2, y2) { if (a <= 0) { op(e, 0); return; } op(e, 1); var u = eio(a); e.setAttribute('x1', x1); e.setAttribute('y1', y1); e.setAttribute('x2', lerp(x1, x2, u).toFixed(1)); e.setAttribute('y2', lerp(y1, y2, u).toFixed(1)); }
  function sgm(p, col, w, dash) { var e = ln(p, col, w, dash); return { g: e, set: function (a, P1, P2, fd) { lnSet(e, a, P1[0], P1[1], P2[0], P2[1]); if (a > 0 && fd != null) op(e, fd); } }; }
  function ray(p, col, w, dash) {
    var c = g(p), l = ln(c, col, w || 3.5, dash), h = S(c, 'path', { d: 'M-13 -7 L2 0 L-13 7 Z', fill: col }); op(c, 0);
    return { g: c, set: function (a, P1, P2, fd) {
      if (a <= 0 || fd === 0) { op(c, 0); return; } op(c, fd == null ? 1 : fd); lnSet(l, a, P1[0], P1[1], P2[0], P2[1]);
      var u = eio(a); at(h, lerp(P1[0], P2[0], u), lerp(P1[1], P2[1], u), 1, Math.atan2(P2[1] - P1[1], P2[0] - P1[0]) / RAD); op(h, a > .15 ? 1 : 0);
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
  function poly(p, col, fill, w) {
    var c = g(p), f = S(c, 'path', { fill: fill || 'none' }), s = S(c, 'path', { fill: 'none', stroke: col, 'stroke-width': w || 4, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }); op(c, 0);
    return { g: c, f: f, s: s, set: function (aS, pts, aF, fd) {
      if (aS <= 0 || fd === 0) { op(c, 0); return; } op(c, fd == null ? 1 : fd);
      var d = pathL(pts, true), Ln = 0; for (var i = 0; i < pts.length; i++) { var q = pts[i], r = pts[(i + 1) % pts.length]; Ln += Math.hypot(r[0] - q[0], r[1] - q[1]); }
      s.setAttribute('d', d); f.setAttribute('d', d); s.setAttribute('stroke-dasharray', Ln.toFixed(1)); s.setAttribute('stroke-dashoffset', (Ln * (1 - eio(aS))).toFixed(1)); op(f, aF == null ? (aS >= 1 ? 1 : 0) : aF);
    } };
  }
  /* نام نقطه */
  function nm(p, s, col, size) { var e = T(p, 0, 0, s, { size: size || 22, w: 900, fill: col || INK, stroke: '#fff', sw: 5, raw: true }); op(e, 0); return e; }
  function nmAt(e, P1, dx, dy, a) { at(e, P1[0] + dx, P1[1] + dy); op(e, a); }
  function dotE(p, col, r) { var e = S(p, 'circle', { r: r || 6.5, fill: col || PNK, stroke: '#fff', 'stroke-width': 2.5 }); op(e, 0); return e; }
  function dotAt(e, P1, a, sc) { at(e, P1[0], P1[1], sc || 1); op(e, a); }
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
  function think(sv, L) { var q = K.qmark(sv, L); return function (x, sh, X, Y) { pop(q, X || 620, Y || 300, (x.wait ? 1 : 0) * sh); }; }
  /* بازتاب گروه el روی خطی که از (cx،cy) با زاویهٔ ang (درجهٔ SVG) می‌گذرد؛ u=۱ یعنی کامل آن طرف */
  function flipL(el, cx0, cy0, angS, u) {
    var k = Math.cos(Math.PI * cl(u)); if (Math.abs(k) < .01) k = .01;
    el.setAttribute('transform', 'translate(' + cx0.toFixed(1) + ' ' + cy0.toFixed(1) + ') rotate(' + angS.toFixed(2) + ') scale(1 ' + k.toFixed(3) + ') rotate(' + (-angS).toFixed(2) + ') translate(' + (-cx0).toFixed(1) + ' ' + (-cy0).toFixed(1) + ')');
  }

  /* ───── ابزارها ───── */
  /* نقاله: نیم‌دایره با درجه‌بندی ۰ تا ۱۸۰ (صفر سمت راست)؛ place(a, رأس, زاویهٔ ضلع صفر) ، mark(a, درجه) نشانگر نارنجی روی لبه */
  function protr(p, R, step) {
    var c = g(p), d;
    S(c, 'path', { d: 'M' + (-R) + ' 0 A' + R + ' ' + R + ' 0 0 1 ' + R + ' 0 Z', fill: 'rgba(208,235,255,.74)', stroke: BLUE, 'stroke-width': 2.5 });
    K.rr(c, -R - 6, -1, 2 * R + 12, 15, 3, 'rgba(208,235,255,.88)', BLUE, 2);
    for (d = 0; d <= 180; d += 5) { var big = d % 10 === 0, q1 = pol([0, 0], R, d), q2 = pol([0, 0], R - (big ? 13 : 7), d); S(c, 'line', { x1: q1[0].toFixed(1), y1: q1[1].toFixed(1), x2: q2[0].toFixed(1), y2: q2[1].toFixed(1), stroke: '#1864ab', 'stroke-width': big ? 1.8 : 1 }); }
    for (d = 0; d <= 180; d += step || 10) { var q = pol([0, 0], R - 25, d); T(c, q[0], q[1], String(d), { size: R > 130 ? 12 : 11, w: 800, fill: '#1864ab', ltr: true }); }
    S(c, 'path', { d: 'M' + (-R + 38) + ' 0 A' + (R - 38) + ' ' + (R - 38) + ' 0 0 1 ' + (R - 38) + ' 0', fill: 'none', stroke: '#74c0fc', 'stroke-width': 1.2 });
    S(c, 'line', { x1: -R, y1: 0, x2: R, y2: 0, stroke: '#1864ab', 'stroke-width': 1.6 });
    S(c, 'circle', { r: 5, fill: 'none', stroke: RED, 'stroke-width': 2 }); S(c, 'line', { x1: 0, y1: -12, x2: 0, y2: 5, stroke: RED, 'stroke-width': 1.6 });
    var mk = g(c); S(mk, 'path', { d: 'M0 0 L-8 -15 L8 -15 Z', fill: ORA, stroke: '#fff', 'stroke-width': 1.5 }); op(mk, 0);
    op(c, 0);
    return { g: c, R: R,
      place: function (a, v, th, out) {
        if (a <= 0 || (out || 0) >= 1) { op(c, 0); return; } var u = 1 - eo(a), o2 = eio(out || 0);
        op(c, cl(a * 2) * (1 - o2)); at(c, v[0] + u * 60 + o2 * 200, v[1] - u * 150 - o2 * 140, 1, -th);
      },
      mark: function (a, d0) { if (a <= 0) { op(mk, 0); return; } op(mk, cl(a)); var q = pol([0, 0], R + 2, d0); at(mk, q[0], q[1], 1, -(d0 - 90)); } };
  }
  /* خط‌کش با شماره (بی‌عدد بزرگ) که لبه‌اش روی خط می‌نشیند */
  function rulerE(p, len) {
    var c = g(p); K.rr(c, -10, -34, len + 20, 34, 5, 'rgba(255,224,150,.95)', '#e0b04a', 2);
    for (var i = 0; i <= len; i += 10) S(c, 'line', { x1: i, x2: i, y1: -1, y2: i % 50 ? -7 : -13, stroke: '#7a4b00', 'stroke-width': i % 50 ? 1 : 1.8 });
    op(c, 0); return c;
  }
  /* مداد */
  function pencilE(p) {
    var c = g(p), b = g(c, { transform: 'rotate(28)' });
    S(b, 'path', { d: 'M0 0 L-7 -18 L7 -18 Z', fill: '#f4d19b', stroke: '#c0873f', 'stroke-width': 1.5, 'stroke-linejoin': 'round' });
    S(b, 'path', { d: 'M0 0 L-2.6 -6.5 L2.6 -6.5 Z', fill: INK });
    K.rr(b, -7, -70, 14, 52, 2, '#fcc419', '#e67700', 1.5); K.rr(b, -7.5, -79, 15, 10, 2, '#adb5bd', '#868e96', 1.5); K.rr(b, -7, -90, 14, 12, 4, '#f783ac', '#d6336c', 1.5);
    op(c, 0); return c;
  }
  /* گوشهٔ کاغذ: مربع زرد که یک گوشه‌اش زاویهٔ راست است؛ at(c, رأس, …, -زاویهٔ ضلع اول) ← ضلع دوم ۹۰ درجه پادساعتگرد */
  function pcorner(p, s) {
    var c = g(p); S(c, 'path', { d: 'M0 0 L' + s + ' 0 L' + s + ' ' + (-s) + ' L0 ' + (-s) + ' Z', fill: 'rgba(255,236,153,.82)', stroke: '#f08c00', 'stroke-width': 2.5 });
    S(c, 'path', { d: 'M13 0 L13 -13 L0 -13', fill: 'none', stroke: '#e8590c', 'stroke-width': 2.5 }); op(c, 0); return c;
  }
  /* قیچی کوچک */
  function scis(p) {
    var c = g(p);
    S(c, 'path', { d: 'M0 0 L26 -5 L27 -1 Z', fill: '#adb5bd', stroke: '#495057', 'stroke-width': 1.2 }); S(c, 'path', { d: 'M0 0 L26 5 L27 1 Z', fill: '#ced4da', stroke: '#495057', 'stroke-width': 1.2 });
    S(c, 'circle', { cx: -9, cy: -6, r: 6, fill: 'none', stroke: RED, 'stroke-width': 3 }); S(c, 'circle', { cx: -9, cy: 6, r: 6, fill: 'none', stroke: RED, 'stroke-width': 3 });
    op(c, 0); return c;
  }
  /* نوار ۱۸۰ درجه: قاب ثابت، تکه‌ها از راست پر می‌شوند؛ اگر جمع بیشتر شود از قاب بیرون می‌زند و قاب قرمز می‌شود
     set(a, [[مقدار, رنگ, پیشرفت, برچسب?, رنگ متن?], …], محو) */
  function bar180(p, x0, y, w) {
    var c = g(p), segs = [], i;
    K.rr(c, x0, y - 17, w, 34, 7, '#fff', 'none', 0);
    for (i = 0; i < 4; i++) { var r = K.rr(c, 0, y - 14, 0, 28, 5, '#ccc'); var t = T(c, 0, y + 1, '', { size: 16, w: 900, fill: '#fff', ltr: true }); segs.push({ r: r, t: t }); }
    var fr = K.rr(c, x0, y - 17, w, 34, 7, 'none', '#495057', 2.5);
    T(c, x0 + w / 2, y - 32, '180°', { size: 17, w: 900, fill: INK, ltr: true });
    S(c, 'path', { d: 'M' + x0 + ' ' + (y - 21) + ' L' + x0 + ' ' + (y - 25) + ' L' + (x0 + w / 2 - 26) + ' ' + (y - 25) + ' M' + (x0 + w / 2 + 26) + ' ' + (y - 25) + ' L' + (x0 + w) + ' ' + (y - 25) + ' L' + (x0 + w) + ' ' + (y - 21), fill: 'none', stroke: '#868e96', 'stroke-width': 2 });
    op(c, 0);
    return { g: c, set: function (a, list, fd) {
      if (a <= 0 || fd === 0) { op(c, 0); return; } op(c, (fd == null ? 1 : fd) * cl(a * 3));
      var xr = x0 + w;
      segs.forEach(function (s2, k) {
        var it = list[k]; if (!it || it[2] <= 0) { op(s2.r, 0); op(s2.t, 0); return; }
        var wd = it[0] * w / 180 * eio(it[2]); s2.r.setAttribute('x', (xr - wd).toFixed(1)); s2.r.setAttribute('width', Math.max(0, wd).toFixed(1)); fillc(s2.r, it[1]); op(s2.r, 1);
        setT(s2.t, it[3] == null ? it[0] + '°' : it[3]); s2.t.setAttribute('x', (xr - wd / 2).toFixed(1)); fillc(s2.t, it[4] || '#fff'); op(s2.t, wd > 24 ? cl((it[2] - .6) * 3) : 0);
        xr -= wd;
      });
      fr.setAttribute('stroke', xr < x0 - 1.5 ? RED : '#495057'); fr.setAttribute('stroke-width', xr < x0 - 1.5 ? 4 : 2.5);
    } };
  }
  /* تکهٔ گوشه (قطاع رنگی) که جای خود و جهتش را عوض می‌کند */
  function piece(p, col, r) {
    var e = S(p, 'path', { fill: col, stroke: 'rgba(0,0,0,.35)', 'stroke-width': 1.5, 'stroke-linejoin': 'round' }); op(e, 0);
    return { g: e, set: function (a, c0, st, sw) { if (a <= 0) { op(e, 0); return; } op(e, cl(a)); e.setAttribute('d', wedge(c0, r, st, sw)); } };
  }

  /* ───────── شروع فیلم: کارت درس ───────── */
  A.intro = function (sv, cx) {
    var W = Wm(cx), bd = K.board(sv), art = K.art(sv, cx.art);
    var rib = g(sv); K.rr(rib, -210, -40, 420, 80, 40, C.teal); T(rib, 0, 2, 'زاویه و نیمساز', { size: 44, fill: '#fff', w: 900 });
    var chp = g(sv); K.rr(chp, -255, -22, 510, 44, 22, GOLD); T(chp, 0, 1, 'ریاضی پنجم · فصل ۴ · صفحه‌های ۱۱۳ تا ۱۱۷', { size: 20, fill: '#5c3d00', w: 900 });
    /* کارت ۱: سه گوشهٔ مثلث روی یک خط */
    var c1 = K.card(sv, sv, 260, 220, { fill: '#fff0f6', stroke: PK }); T(c1, 0, -86, 'سه زاویهٔ مثلث', { size: 22, w: 900, fill: PNK });
    var TR = triFrom([-70, 20], 120, 60, 40), tb = S(c1, 'path', { d: pathL(TR, true), fill: '#fff', stroke: INK, 'stroke-width': 2.5 }); void tb;
    var cps = [piece(c1, PK, 20), piece(c1, PV, 20), piece(c1, PB, 20)], LN = S(c1, 'line', { x1: -80, x2: 80, y1: 80, y2: 80, stroke: INK, 'stroke-width': 2.5 }); void LN;
    /* کارت ۲: زاویه و نیمساز */
    var c2 = K.card(sv, sv, 260, 220, { fill: '#e7f5ff', stroke: '#74c0fc' }); T(c2, 0, -86, 'نصف کردن زاویه', { size: 22, w: 900, fill: BLUE });
    var V2 = [-70, 70]; S(c2, 'line', { x1: V2[0], y1: V2[1], x2: 90, y2: 70, stroke: INK, 'stroke-width': 3 }); var e2 = pol(V2, 150, 70); S(c2, 'line', { x1: V2[0], y1: V2[1], x2: e2[0], y2: e2[1], stroke: INK, 'stroke-width': 3 });
    var bis2 = ray(c2, PNK, 3, '7 5'), h1 = ang(c2, { col: GRN, r: 46, nofill: true }), h2 = ang(c2, { col: PUR, r: 56, nofill: true });
    var tools = [['نقاله', '#d0ebff', BLUE], ['خط‌کش', '#fff4e6', '#e8590c'], ['قیچی و کاغذ رنگی', '#fff0f6', PNK]].map(function (q, i) {
      var c = K.card(sv, sv, 190, 150, { fill: q[1], stroke: q[2] }); T(c, 0, 50, q[0], { size: i === 2 ? 18 : 22, w: 900, fill: q[2] });
      if (i === 0) { var pr = protr(c, 62, 30); pr.place(1, [0, 22], 0); }
      else if (i === 1) { var ru = rulerE(c, 120); at(ru, -60, 6); op(ru, 1); }
      else { var sc = scis(c); at(sc, -30, -10, 1.3); op(sc, 1); K.rr(c, 10, -40, 50, 50, 4, PV); K.rr(c, 20, -30, 50, 50, 4, PK); }
      return c;
    });
    var boy = K.kid(sv, sv, 150, 300, { s: .85, shirt: '#2f9e44' }), girl = K.kid(sv, sv, 610, 300, { s: .85, girl: true, shirt: '#1c7ed6', ph: 1.3 });
    var note = K.card(sv, sv, 330, 120, { fill: '#fff9db', stroke: '#fab005' });
    T(note, 0, -22, 'اول خودت فکر کن', { size: 26, w: 900, raw: true }); T(note, 0, 26, 'جوابت را بنویس، بعد «ادامه»', { size: 24, fill: C.green, w: 900, raw: true });
    var bs = K.burst(sv, 18);
    var fS = W(1, 'سه زاویهٔ هر مثلث'), fH = W(1, 'از وسط نصف'), fP = W(2, 'یک نقاله'), fK = W(2, 'یک خط‌کش'), fQ = W(2, 'قیچی');
    return function (t, P, x) {
      bd.set(x.clk);
      var sh = P(1, 0, 1.1); art.set(1 - sh, t);
      pop(rib, 380, 372, P(0, .1, .8) * (1 - sh)); pop(chp, 380, 436, P(0, .3, .7) * (1 - sh));
      var out = 1 - P(2, 0, .8);
      pop(c1, 225, 270, P(1, fS - .05, .7) * out); pop(c2, 535, 270, P(1, fH - .05, .7) * out);
      /* سه گوشه پرواز می‌کنند و روی خط کنار هم می‌نشینند */
      var A0 = TR[0], B0 = TR[1], C0 = TR[2], O = [0, 80], k1 = P(1, fS, 1.3), k2 = P(1, fS + .05, 1.3), k3 = P(1, fS + .1, 1.3);
      cps[0].set(1, l2(A0, O, k1), 0, 60); cps[1].set(1, l2(C0, O, k2), lerp(240, 420, k2), 80); cps[2].set(1, l2(B0, O, k3), 140, 40);
      bis2.set(P(1, fH, 1.2), V2, pol(V2, 140, 35)); h1.set(P(1, fH + .05, 1), V2, [90, 70], pol(V2, 10, 35)); h2.set(P(1, fH + .1, 1), V2, pol(V2, 10, 35), e2);
      var k3o = 1 - P(3, 0, .6);
      pop(tools[0], 590, 270, P(2, fP, .6) * k3o); pop(tools[1], 380, 270, P(2, fK, .6) * k3o); pop(tools[2], 170, 270, P(2, fQ, .6) * k3o);
      var kd = P(3, 0, .8); op(boy.g, kd); op(girl.g, kd); boy.set(x.clk, { arm: 140 + Math.sin(x.clk * 5) * 18 }); girl.set(x.clk, { arm2: -140 + Math.sin(x.clk * 5 + 1) * 18 });
      pop(note, 380, 300, P(3, .15, .7));
      bAt(bs, 225, 330, t, x, 1, fS + .2);
    };
  };

  /* ───────── ص۱۱۳: دکل برق و سه نوع زاویه (با گوشهٔ کاغذ) ───────── */
  A.tower = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['کاملاً متقارن', 0, W(0, 'متقارن')], ['آب و برف جمع نمی‌شود', 0, W(0, 'جمع نمی‌شود')], ['انواع زاویه', 0, W(0, 'انواع زاویه')]], gap: 230, cs: 20 }), L = Q.layer;
    var py = g(L), ST = '#495057', k;
    function br(a, b, w) { S(py, 'line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: ST, 'stroke-width': w || 4, 'stroke-linecap': 'round' }); }
    function lx(y) { return lerp(240, 180, (y - 270) / 220); } function rx(y) { return lerp(260, 320, (y - 270) / 220); }
    /* سیم‌ها */
    [[120, 214, 20, 250], [380, 214, 480, 250], [145, 192, 20, 222], [355, 192, 480, 222]].forEach(function (w) { S(py, 'path', { d: 'M' + w[0] + ' ' + w[1] + ' Q' + ((w[0] + w[2]) / 2) + ' ' + (w[3] + 18) + ' ' + w[2] + ' ' + w[3], fill: 'none', stroke: '#adb5bd', 'stroke-width': 1.8 }); });
    br([240, 110], [240, 270], 5); br([260, 110], [260, 270], 5); br([240, 110], [250, 86]); br([260, 110], [250, 86]);
    for (var y = 110; y < 270; y += 32) { br([240, y], [260, y + 32], 1.8); br([260, y], [240, y + 32], 1.8); }
    br([240, 270], [180, 490], 5); br([260, 270], [320, 490], 5);
    var ys = [270, 325, 380, 435, 490];
    for (k = 0; k < 4; k++) { br([lx(ys[k]), ys[k]], [rx(ys[k + 1]), ys[k + 1]], 2.4); br([rx(ys[k]), ys[k]], [lx(ys[k + 1]), ys[k + 1]], 2.4); }
    br([115, 200], [385, 200], 5); br([240, 140], [140, 178], 4.5); br([260, 140], [360, 178], 4.5);
    [[120, 200], [380, 200], [145, 176], [355, 176]].forEach(function (q) { S(py, 'line', { x1: q[0], y1: q[1], x2: q[0], y2: q[1] + 16, stroke: '#868e96', 'stroke-width': 3 }); for (var j = 0; j < 3; j++) S(py, 'ellipse', { cx: q[0], cy: q[1] + 5 + j * 5, rx: 5, ry: 2, fill: '#74c0fc' }); });
    K.rr(py, 150, 488, 200, 8, 4, '#8ce99a');
    var VR = [240, 200], VA = [180, 490], VAb = [rx(435), 435], VO = [240, 140], HOME = [560, 400];
    var thA = dirA(VA, VAb);
    var aR = ang(L, { col: GRN, r: 26, nofill: false }), mR = rtm(L, GRN), aA = ang(L, { col: BLUE, r: 52 }), aO = ang(L, { col: ORA, r: 30 });
    var pcr = pcorner(L, 62), tk = tick(L, .55);
    var gA = pc(sv, L, 'تنگ‌تر از گوشهٔ کاغذ', BLUE, '#e7f5ff', 14), gO = pc(sv, L, 'بازتر از گوشهٔ کاغذ', ORA, '#fff4e6', 14);
    var c1 = pc(sv, L, 'گوشهٔ کاغذ = زاویهٔ راست = ۹۰°', '#e8590c', '#fff9db', 15), cR = pc(sv, L, 'راست: درست ۹۰°', GRN, '#ebfbee'), cA = pc(sv, L, 'تند: کمتر از ۹۰°', BLUE, '#e7f5ff'), cO = pc(sv, L, 'باز: بیشتر از ۹۰°', ORA, '#fff4e6');
    var cF = ch(sv, L, 'در دکل: تند، راست و باز', { size: 18, ltr: false, bg: C.teal, fill: '#fff' });
    var drops = []; for (k = 0; k < 6; k++) { var dr = S(L, 'path', { d: 'M0 -7 Q5 0 0 5 Q-5 0 0 -7 Z', fill: '#339af0' }); op(dr, 0); drops.push(dr); }
    var thk = think(sv, L), bs = K.burst(L, 16);
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x);
      op(py, sh);
      var m0 = p(1, 'گوشهٔ یک کاغذ', .6), m1 = p(2, 'گوشهٔ کاغذ درست', 1.3), m2 = p(3, 'گوشهٔ این مثلث‌ها', 1.3), m3 = p(4, 'از گوشهٔ کاغذ بازتر', 1.3), m4 = p(5, 0, 1);
      var pos = HOME, th = 0;
      pos = l2(pos, VR, m1); th = lerp(th, 90, m1); pos = l2(pos, VA, m2); th = lerp(th, thA, m2); pos = l2(pos, VO, m3); th = lerp(th, 90, m3); pos = l2(pos, HOME, m4); th = lerp(th, 0, m4);
      var hop = -Math.sin(Math.PI * (m1 < 1 ? m1 : m2 < 1 ? m2 : m3 < 1 ? m3 : m4)) * 40;
      at(pcr, pos[0], pos[1] + hop, 1, -th); op(pcr, m0 * (1 - m4) * sh);
      aR.set(p(2, 'گوشهٔ کاغذ درست', .8, .08), VR, [240, 150], [160, 200]); mR.set(p(2, 'زاویهٔ راست است', .5), VR, [240, 150], [160, 200], 14);
      pop(tk, 205, 168, p(2, 'درست جا می‌شود', .5) * (1 - p(3, 0, .5)), .55);
      aA.set(p(3, 'تنگ‌تر', 1), VA, [240, 270], VAb); chipAt(gA, 300, 520 - 22, p(3, 'تنگ‌تر', .5), p(4, 0, .5));
      aO.set(p(4, 'بازتر', 1), VO, [240, 100], [140, 178]); chipAt(gO, 92, 178, p(4, 'بازتر', .5), p(5, 0, .5));
      chipAt(c1, 600, 150, m0); chipAt(cR, 600, 205, p(2, 'زاویهٔ راست است', .5)); chipAt(cA, 600, 255, p(3, 'زاویهٔ تند', .5)); chipAt(cO, 600, 305, p(4, 'زاویهٔ باز', .5));
      wb(cF, 600, 380, p(5, 'هر سه نوع', 1.3));
      /* قطره‌ها روی بازوهای شیب‌دار سر می‌خورند و می‌افتند */
      var rn = p(5, 'قطره', .5);
      drops.forEach(function (d, j) {
        var side = j % 2, u = (x.clk * .45 + j / 6) % 1, a0 = side ? [262, 136] : [238, 136], a1 = side ? [360, 173] : [140, 173];
        var q = u < .7 ? l2(a0, a1, u / .7) : [a1[0], a1[1] + (u - .7) / .3 * 90];
        at(d, q[0], q[1] - 6); op(d, rn * sh * (u > .92 ? (1 - u) / .08 : 1));
      });
      thk(x, sh, 600, 300);
      bAt(bs, 600, 380, t, x, 5, W(5, 'هر سه نوع'));
    };
  };

  /* ───────── ص۱۱۳ فعالیت: بریدن سه گوشهٔ مثلث و چیدن روی خط راست ───────── */
  A.tear = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { until: 1, cs: 17, gap: 146, chips: [['الف) رسم مثلث', 0, W(0, 'الف')], ['ب) رنگ گوشه‌ها', 0, W(0, 'رنگ‌های')], ['پ) جدا کردن', 0, W(0, 'جدا کنید')], ['ت) کنار هم', 1, W(1, 'کنار هم')], ['ث) چه زاویه‌ای؟', 1, W(1, 'چه نوع')]] }), L = Q.layer;
    var A0 = [70, 330], LEN = 320, RP = 56, O = [255, 455];
    var body = S(L, 'path', { fill: '#fff', stroke: INK, 'stroke-width': 3.5, 'stroke-linejoin': 'round' }), cut = S(L, 'path', { fill: '#fff', stroke: INK, 'stroke-width': 3.5, 'stroke-linejoin': 'round' });
    var line = sgm(L, INK, 4), oD = dotE(L, INK, 6);
    var half = S(L, 'path', { fill: 'none', stroke: '#868e96', 'stroke-width': 2, 'stroke-dasharray': '6 5' }); op(half, 0);
    var dash = [0, 1, 2].map(function () { var e = S(L, 'path', { fill: 'none', stroke: INK, 'stroke-width': 2, 'stroke-dasharray': '6 5' }); op(e, 0); return e; });
    var pcs = [piece(L, PK, RP), piece(L, PV, RP), piece(L, PB, RP)];
    var plab = [0, 1, 2].map(function () { return nm(L, '', INK, 17); });
    var sc = scis(L), l180 = T(L, 0, 0, '180°', { size: 20, w: 900, fill: INK, stroke: '#fff', sw: 5, ltr: true }); op(l180, 0);
    var nA = nm(L, 'صورتی', PNK, 15), nC = nm(L, 'بنفش', PUR, 15), nB = nm(L, 'آبی', BLUE, 15);
    var c3 = pc(sv, L, 'سه تکه = سه زاویهٔ مثلث', INK), c5 = pc(sv, L, 'رأس‌ها روی هم، ضلع‌ها کنار هم', PUR, '#f3f0ff', 15), c6 = pc(sv, L, 'سه گوشه با هم: یک خط راست', GRN, '#ebfbee', 15), c7 = pc(sv, L, 'زاویهٔ نیم‌صفحه = ۱۸۰°', '#fff', PNK, 17);
    var e1 = eqc(sv, L, '60 + 80 = 140', INK), e2 = eqc(sv, L, '140 + 40 = 180', PNK);
    var box = K.card(sv, L, 300, 84, { fill: '#fff9db', stroke: '#fab005' }); T(box, 0, -18, 'مجموع زاویه‌های هر مثلث', { size: 18, w: 900, raw: true });
    var bl = T(box, 0, 18, '', { size: 19, w: 900, fill: PNK, raw: true }), tkO = tick(L, .6);
    var thk = think(sv, L), bs = K.burst(L, 18);
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x);
      /* شکل مثلث: در جملهٔ آخر کمی تغییر می‌کند تا ببینیم برای هر مثلثی جمع ۱۸۰ می‌ماند */
      var ph = p(9, 0, 6), wv = Math.sin(ph * Math.PI * 2) * (ph > 0 && ph < 1 ? 1 : 0), aA = 60 + 14 * wv, aB = 40 - 8 * wv, aC = 180 - aA - aB;
      var TRi = triFrom(A0, LEN, aA, aB), Av = TRi[0], Bv = TRi[1], Cv = TRi[2];
      var cen = [(Av[0] + Bv[0] + Cv[0]) / 3, (Av[1] + Bv[1] + Cv[1]) / 3];
      var draw = p(2, 0, 1.4), cu = p(3, 'هر گوشه را جدا', .6);
      body.setAttribute('d', pathL(TRi, true)); op(body, draw > 0 ? (1 - cu) * sh : 0);
      var bp = [pol(Av, RP, 0)].concat(arcPts(Bv, RP, 180, -aB), arcPts(Cv, RP, 360 - aB, -aC), arcPts(Av, RP, aA, -aA));
      cut.setAttribute('d', pathL(bp, true)); op(cut, cu * sh);
      body.setAttribute('stroke-dasharray', '1400'); body.setAttribute('stroke-dashoffset', (1400 * (1 - draw)).toFixed(0));
      /* خط‌چین‌های بریدن و قیچی */
      var spans = [[Av, 0, aA], [Cv, 180 + aA, aC], [Bv, 180 - aB, aB]], kc = p(3, 'با قیچی', 3.2), cutP = [cl(kc * 3), cl(kc * 3 - 1), cl(kc * 3 - 2)];
      dash.forEach(function (e, j) { var s2 = spans[j]; e.setAttribute('d', pathL(arcPts(s2[0], RP, s2[1], s2[2]))); op(e, p(3, 'از روی خط‌چین‌ها', .5) * (1 - cu) * sh); });
      var ac = kc < 1 ? Math.min(2, Math.floor(kc * 3)) : 2, sp = spans[ac], spq = pol(sp[0], RP, sp[1] + sp[2] * cutP[ac]);
      at(sc, spq[0], spq[1], 1, -(sp[1] + sp[2] * cutP[ac]) - 90); op(sc, kc > 0 && kc < 1 ? sh : 0);
      /* تکه‌ها: رنگ، جدا شدن، پرواز به خط */
      var sep = p(3, 'هر گوشه را جدا', 1), fl = [p(4, 'رأس تکهٔ صورتی', 1.6), p(5, 'تکهٔ بنفش', 1.9), p(6, 'تکهٔ آبی', 1.6)];
      var tgt = [0, aA, aA + aC], org = [0, 180 + aA, 180 - aB], sw = [aA, aC, aB], vv = [Av, Cv, Bv], cols = [p(2, 'صورتی', .6), p(2, 'بنفش', .6), p(2, 'آبی', .6)];
      pcs.forEach(function (pp, j) {
        var v = vv[j], dx = v[0] - cen[0], dy = v[1] - cen[1], dl = Math.hypot(dx, dy) || 1, s0 = [v[0] + dx / dl * 16 * eio(sep), v[1] + dy / dl * 16 * eio(sep)], e = eio(fl[j]);
        var pos = l2(s0, O, e); pos[1] -= Math.sin(Math.PI * e) * 60;
        var st = lerp(org[j], j === 1 ? tgt[j] + 360 : tgt[j], e);
        pp.set(cols[j] * sh, pos, st, sw[j]);
        var lp = pol(pos, RP * .6, st + sw[j] / 2); setT(plab[j], Math.round(sw[j]) + '°'); at(plab[j], lp[0], lp[1]); op(plab[j], p(8, ['صورتی شصت', 'بنفش هشتاد', 'آبی چهل'][j], .5) * sh);
      });
      nmAt(nA, Av, -22, 22, p(2, 'صورتی', .5) * (1 - p(3, 0, .4))); nmAt(nC, Cv, 0, -26, p(2, 'بنفش', .5) * (1 - p(3, 0, .4))); nmAt(nB, Bv, 22, 22, p(2, 'آبی', .5) * (1 - p(3, 0, .4)));
      line.set(p(4, 0, .9), [60, 455], [450, 455]); var gl = glow(p(6, 'درست روی خط', 1.4)); line.g.setAttribute('stroke-width', (4 + 4 * gl).toFixed(1)); line.g.setAttribute('stroke', gl > .05 ? GRN : INK);
      dotAt(oD, O, p(4, 'یک نقطه', .5) * sh);
      half.setAttribute('d', pathL(arcPts(O, RP + 12, 0, 180 * p(7, 0, 1.6)))); op(half, p(7, 0, .4) * sh);
      var lq = pol(O, RP + 30, 90); at(l180, lq[0], lq[1]); op(l180, p(7, 'صد و هشتاد درجه', .5) * sh);
      chipAt(c3, 600, 150, p(3, 'هر تکه', .5)); chipAt(c5, 600, 195, p(5, 'بدون فاصله', .5)); chipAt(c6, 600, 240, p(6, 'روی خط افتاد', .5)); chipAt(c7, 600, 285, p(7, 'صد و هشتاد درجه', .5));
      wb(e1, 600, 335, p(8, 'شصت و هشتاد', 1.2)); wb(e2, 600, 380, p(8, 'صد و چهل و چهل', 1.2));
      pop(box, 595, 460, p(9, 'جای خالی', .6)); var fillB = p(9, 'صد و هشتاد درجه است', .5); bl.textContent = fillB > .5 ? K.fa('۱۸۰ درجه است') : '…… درجه است';
      pop(tkO, 735, 380, p(8, 'صد و چهل و چهل', .5, .2), .6);
      thk(x, sh, 600, 300);
      bAt(bs, 595, 470, t, x, 9, W(9, 'صد و هشتاد درجه است'));
    };
  };

  /* ───────── ص۱۱۴ کار در کلاس ۱: دکل و دو سیم عمود بر هم ───────── */
  A.wires = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['دو سیم عمود بر هم', 0, W(0, 'عمود بر هم')], ['سیم اول با زمین: ۶۰°', 0, W(0, 'شصت درجه')], ['سیم دوم با زمین: ؟', 0, W(0, 'سیم دوم')]], gap: 235, cs: 19 }), L = Q.layer;
    var h = 170, F = [330, 440], Pt = [330, 270], R = [330 + h / Math.tan(60 * RAD), 440], Lf = [330 - h / Math.tan(30 * RAD), 440];
    var ground = sgm(L, '#2f9e44', 5), pole = sgm(L, '#868e96', 9), w1 = sgm(L, BLUE, 3.5), w2 = sgm(L, ORA, 3.5);
    var tri = poly(L, 'none', 'rgba(255,212,59,.28)', 0);
    var a60 = ang(L, { col: BLUE, r: 44, txt: '60°' }), mP = rtm(L, PUR), l90 = nm(L, '90°', PUR, 19), aQ = ang(L, { col: ORA, r: 60, txt: '؟', lr: 24 });
    var bar = bar180(L, 60, 497, 360);
    var c1 = pc(sv, L, 'بین دو سیم: ۹۰°', PUR, '#f3f0ff'), c2 = pc(sv, L, 'سیم اول با زمین: ۶۰°', BLUE, '#e7f5ff');
    var cT = pc(sv, L, 'مثلث: ۹۰° ، ۶۰° ، ؟', INK, '#fff9db');
    var e1 = eqc(sv, L, '90 + 60 = 150', INK), e2 = eqc(sv, L, '180 − 150 = 30', ORA), e3 = eqc(sv, L, '30 + 60 + 90 = 180', GRN, 17), tk = tick(L, .6);
    var thk = think(sv, L), bs = K.burst(L, 16);
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x);
      ground.set(sh, [20, 440], [470, 440]); pole.set(p(1, 0, 1), F, Pt);
      w1.set(p(1, 'سیم اول', 1.2), Pt, R); a60.set(p(1, 'شصت درجه', 1), R, Lf, Pt);
      w2.set(p(1, 'سیم دوم', 1.2), Pt, Lf);
      var gm = glow(p(1, 'عمود بر هم', 1.6)); mP.set(p(1, 'عمود بر هم', .5), Pt, R, Lf, 18 + 6 * gm); nmAt(l90, Pt, 0, 40, p(1, 'نود درجه است', .5));
      tri.set(p(2, 'یک مثلث بزرگ', 1), [Lf, Pt, R], p(2, 'یک مثلث بزرگ', 1));
      var solved = p(4, 'سی درجه است', .5); aQ.set(p(2, 'زاویهٔ مجهول', 1), Lf, R, Pt, 1, solved > .5 ? '30°' : '؟');
      bar.set(p(2, 'سه زاویه', .6), [[90, PUR, p(2, 'نود درجه بالا', 1)], [60, BLUE, p(2, 'شصت درجه پایین', 1)], [30, solved > .5 ? ORA : '#fff3bf', p(2, 'زاویهٔ مجهول', 1), solved > .5 ? '30°' : '؟', solved > .5 ? '#fff' : '#e8590c']]);
      chipAt(c1, 610, 150, p(1, 'نود درجه است', .5)); chipAt(c2, 610, 195, p(1, 'شصت درجه', .5));
      chipAt(cT, 610, 245, p(2, 'سه زاویه', .5));
      wb(e1, 610, 300, p(3, 'نود به اضافهٔ', 1.4)); wb(e2, 610, 350, p(4, 'کم می‌کنیم', 1.4)); wb(e3, 610, 410, p(5, 0, 1.6)); pop(tk, 735, 410, p(5, 'می‌شود صد و هشتاد', .5), .6);
      thk(x, sh, 610, 300);
      bAt(bs, Lf[0] + 80, 420, t, x, 4, W(4, 'سی درجه است'));
    };
  };

  /* ───────── ص۱۱۴ کار در کلاس ۲: سه مثلث، زاویهٔ خواسته‌شده ───────── */
  A.three = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['زاویه‌های خواسته‌شده', 0, W(0, 'خواسته‌شده')], ['روش خود را توضیح دهید', 0, W(0, 'روش خود')]], gap: 280 }), L = Q.layer;
    /* شکل راست: زاویهٔ بیرونی ۶۰ */
    var V1 = [585, 320], V2 = [735, 320], Tp = pol(V1, 150, 120), EX = [490, 320];
    var gR = g(L), triR = poly(gR, PNK, 'rgba(255,255,255,.9)', 3.5), exR = sgm(gR, PNK, 3.5);
    var aE = ang(gR, { col: PNK, r: 30, txt: '60°' }), aT = ang(gR, { col: INK, r: 40, txt: '30°', lr: 18 }), aQr = ang(gR, { col: ORA, r: 38, txt: '؟' });
    var aSt = ang(gR, { col: '#868e96', r: 52, nofill: true, txt: '180°', lr: 16 }), aIn = ang(gR, { col: GRN, r: 22, txt: '؟', lr: 16 });
    /* شکل وسط */
    var M1 = [320, 320], M2 = [450, 320], M3 = [320, 320 - 130 / Math.tan(40 * RAD)];
    var gM = g(L), triM = poly(gM, '#0ca678', 'rgba(255,255,255,.9)', 3.5), rM = rtm(gM, INK), a40 = ang(gM, { col: INK, r: 40, txt: '40°' }), aQm = ang(gM, { col: ORA, r: 40, txt: '؟' });
    /* شکل چپ */
    var E1 = [60, 320], E2 = [230, 320], E3 = pol(E1, 170, 60);
    var gL = g(L), triL = poly(gL, PUR, 'rgba(255,255,255,.9)', 3.5), aL1 = ang(gL, { col: INK, r: 36, txt: '60°' }), aL2 = ang(gL, { col: INK, r: 34, txt: '60°' }), aQl = ang(gL, { col: ORA, r: 36, txt: '؟' });
    var meth = pc(sv, L, 'زاویهٔ مجهول = ۱۸۰ − جمع دو زاویهٔ داخلی', INK, '#fff9db', 17), q1 = pc(sv, L, 'داخل مثلث یا بیرون؟', PNK, '#fff0f6', 16);
    var eR = [eqc(sv, L, '180 − 60 = 120', GRN, 16), eqc(sv, L, '120 + 30 = 150', INK, 16), eqc(sv, L, '180 − 150 = 30', ORA, 16)];
    var eM = [eqc(sv, L, '90 + 40 = 130', INK, 16), eqc(sv, L, '180 − 130 = 50', ORA, 16)], eL = [eqc(sv, L, '60 + 60 = 120', INK, 16), eqc(sv, L, '180 − 120 = 60', ORA, 16)];
    var cIn = pc(sv, L, 'بیرونی + داخلی کنارش = ۱۸۰°', PNK, '#fff0f6', 14), cEq = pc(sv, L, 'هر سه برابر', PUR, '#f3f0ff', 15);
    var thk = think(sv, L), bs = K.burst(L, 16);
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x);
      var fR = p(2, 0, .6) * (1 - p(5, 0, .6)), fM = p(5, 0, .6) * (1 - p(6, 0, .6)), fL = p(6, 0, .6), any = p(2, 0, .6);
      op(gR, 1 - .62 * any + .62 * fR); op(gM, 1 - .62 * any + .62 * fM); op(gL, 1 - .62 * any + .62 * fL);
      triR.set(sh, [V1, V2, Tp]); var ge = glow(p(2, 'امتداد قاعده', 1.6)); exR.set(sh, V1, EX); exR.g.setAttribute('stroke-width', (3.5 + 4 * ge).toFixed(1));
      aE.set(sh, V1, EX, Tp, 1); aT.set(sh, Tp, V1, V2); 
      var sR = p(4, 'سی درجه. علامت', .5); aQr.set(sh, V2, V1, Tp, 1, sR > .5 ? '30°' : '؟');
      aSt.set(p(2, 'روی یک خط راست', 1.4), V1, EX, V2, 1 - p(3, 'صد و بیست درجه', .6));
      var sIn = p(3, 'صد و بیست درجه', .5); aIn.set(p(2, 'زاویهٔ داخلی کنارش', 1), V1, V2, Tp, 1, sIn > .5 ? '120°' : '؟');
      triM.set(sh, [M1, M2, M3]); rM.set(sh, M1, M2, M3, 14 + 5 * glow(p(5, 'مربع کوچک', 1.4))); a40.set(sh, M3, M1, M2);
      var sM = p(5, 'پنجاه درجه', .5); aQm.set(sh, M2, M1, M3, 1, sM > .5 ? '50°' : '؟');
      triL.set(sh, [E1, E2, E3]); aL1.set(sh, E3, E1, E2); aL2.set(sh, E1, E2, E3);
      var sL = p(6, 'شصت درجه. پس', .5), eqg = glow(p(6, 'با هم برابرند', 1.6)); aQl.set(sh, E2, E1, E3, 1, sL > .5 ? '60°' : '؟');
      [aL1, aL2, aQl].forEach(function (a) { a.g.setAttribute('transform', eqg > 0 ? 'translate(0 ' + (-4 * eqg).toFixed(1) + ')' : ''); });
      chipAt(meth, 380, 350, p(1, 0, .6), p(2, 0, .5)); chipAt(q1, 380, 397, p(1, 'داخل مثلث', .5), p(2, 0, .5));
      chipAt(cIn, 620, 135, p(2, 'صد و هشتاد درجه', .5), p(5, 0, .5));
      wb(eR[0], 640, 385, p(3, 'منهای شصت', 1.2)); wb(eR[1], 640, 425, p(4, 'به اضافهٔ سی', 1.2)); wb(eR[2], 640, 465, p(4, 'صد و هشتاد منهای', 1.2));
      wb(eM[0], 385, 385, p(5, 'نود و چهل', 1.2)); wb(eM[1], 385, 425, p(5, 'صد و هشتاد منهای', 1.2));
      wb(eL[0], 145, 385, p(6, 'با هم صد و بیست', 1.2)); wb(eL[1], 145, 425, p(6, 'صد و هشتاد منهای', 1.2)); chipAt(cEq, 145, 470, p(6, 'با هم برابرند', .5));
      thk(x, sh, 380, 160);
      bAt(bs, 145, 470, t, x, 6, W(6, 'با هم برابرند'));
    };
  };

  /* ───────── ص۱۱۴ کار در کلاس ۳: مثال سه زاویه با نوار ۱۸۰ ───────── */
  A.example = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['سه زاویه', 0, W(0, 'سه زاویه')], ['زاویه‌های یک مثلث', 0, W(0, 'زاویه‌های یک مثلث')]], gap: 260 }), L = Q.layer;
    var X0 = 80, BW = 360, Y = 205, PX = BW / 180;
    var st = g(L); K.rr(st, X0, Y - 20, BW, 40, 6, '#e9ecef', '#495057', 2.5); var stT = T(st, X0 + BW / 2, Y + 1, '180°', { size: 19, w: 900, fill: INK, ltr: true });
    T(st, X0 + BW / 2, Y - 36, 'نوار ۱۸۰ درجه', { size: 16, w: 800, fill: '#868e96' });
    function sp(col) { var c = g(L), r = K.rr(c, 0, -20, 10, 40, 6, col, 'rgba(0,0,0,.25)', 1.5), t2 = T(c, 0, 1, '', { size: 18, w: 900, fill: '#fff', ltr: true }); op(c, 0); return { g: c, r: r, t: t2 }; }
    var s50 = sp(ORA), s60 = sp(GRN), s70 = sp(PUR), cutL = [ln(L, RED, 3, '5 4'), ln(L, RED, 3, '5 4')], sc = scis(L);
    var Av = [120, 470], TRi = triFrom(Av, 290, 50, 60), Bv = TRi[1], Cv = TRi[2];
    var b1 = sgm(L, INK, 3.5), r1 = sgm(L, INK, 3.5), r2 = sgm(L, INK, 3.5);
    var aa = ang(L, { col: ORA, r: 40, txt: '50°' }), ab = ang(L, { col: GRN, r: 40, txt: '60°' }), ac = ang(L, { col: PUR, r: 34, txt: '70°' });
    var c1 = pc(sv, L, 'شرط: جمع سه زاویه = ۱۸۰°', '#fff', PNK, 17), e1 = eqc(sv, L, '180 − 50 = 130', ORA), e2 = eqc(sv, L, '130 − 60 = 70', GRN), e3 = eqc(sv, L, '50 + 60 = 110', INK), e4 = eqc(sv, L, '110 + 70 = 180', PNK), tk = tick(L, .6);
    function mini(a1, a2, cols, txt) { var c = g(L), tr = triFrom([0, 0], 96, a1, a2); S(c, 'path', { d: pathL(tr, true), fill: '#fff', stroke: INK, 'stroke-width': 2.5 }); var aE = [ang(c, { col: cols, r: 18, nofill: false }), ang(c, { col: cols, r: 18 }), ang(c, { col: cols, r: 16 })]; aE[0].set(1, tr[0], tr[1], tr[2]); aE[1].set(1, tr[1], tr[0], tr[2]); aE[2].set(1, tr[2], tr[0], tr[1]); var l = pc(sv, c, txt, cols, '#fff', 14); at(l, 48, 30); op(c, 0); return c; }
    var m1 = mini(90, 45, BLUE, '۹۰، ۴۵، ۴۵'), m2 = mini(60, 60, PUR, '۶۰، ۶۰، ۶۰');
    var thk = think(sv, L), bs = K.burst(L, 16);
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x);
      op(st, p(2, 0, .6) * sh);
      var k1 = p(2, 'تکهٔ اول', 1.2), k2 = p(3, 'تکهٔ دوم', 1.2), xr = X0 + BW, xc1 = xr - 50 * PX, xc2 = xc1 - 60 * PX;
      lnSet(cutL[0], k1, xc1, Y - 34, xc1, Y + 34); lnSet(cutL[1], k2, xc2, Y - 34, xc2, Y + 34); op(cutL[0], k1 * (1 - p(4, 0, .5)) * sh); op(cutL[1], k2 * (1 - p(4, 0, .5)) * sh);
      var scu = k2 > 0 ? k2 : k1, scx = k2 > 0 ? xc2 : xc1; at(sc, scx, lerp(Y - 40, Y + 30, scu), 1, 90); op(sc, scu > 0 && scu < 1 ? sh : 0);
      /* تکه‌ها جدا می‌شوند و پایین می‌روند */
      var d1 = p(2, 'تکهٔ اول', 1, .06), d2 = p(3, 'تکهٔ دوم', 1, .06), fly = p(4, 'مثلثش را هم', .8);
      function place(s2, x1, w, dy, val, col) { at(s2.g, x1, Y + dy); s2.r.setAttribute('x', 0); s2.r.setAttribute('width', w.toFixed(1)); setT(s2.t, val); s2.t.setAttribute('x', (w / 2).toFixed(1)); void col; }
      /* هر تکهٔ نوار به گوشهٔ خودش در مثلث می‌رود و همان‌جا زاویه می‌شود */
      function toC(s2, x1, w, dy, Cn) { if (fly <= 0) return; var u = eio(fly); at(s2.g, lerp(x1, Cn[0] - w * .25, u), lerp(Y + dy, Cn[1] - 10, u), 1 - .5 * u); }
      place(s50, xc1, 50 * PX, 58 * eio(d1), '50°'); op(s50.g, k1 > .5 ? sh * (1 - fly) : 0); toC(s50, xc1, 50 * PX, 58 * eio(d1), Av);
      place(s60, xc2, 60 * PX, 58 * eio(d2), '60°'); op(s60.g, k2 > .5 ? sh * (1 - fly) : 0); toC(s60, xc2, 60 * PX, 58 * eio(d2), Bv);
      place(s70, X0, 70 * PX, 0, '70°'); op(s70.g, d2 > 0 ? sh * (1 - fly) : 0); toC(s70, X0, 70 * PX, 0, Cv);
      setT(stT, d1 > .3 ? (d2 > .3 ? '' : '130°') : '180°');
      /* ساختن مثلث ۵۰، ۶۰، ۷۰ */
      b1.set(fly, Av, Bv); r1.set(p(4, 'مثلثش را هم', .8, .02), Av, Cv); r2.set(p(4, 'مثلثش را هم', .8, .04), Bv, Cv);
      aa.set(p(4, 'مثلثش را هم', .6, .05), Av, Bv, Cv); ab.set(p(4, 'مثلثش را هم', .6, .065), Bv, Av, Cv); ac.set(p(4, 'مثلثش را هم', .6, .08), Cv, Av, Bv);
      chipAt(c1, 610, 150, p(1, 0, .6)); wb(e1, 610, 200, p(2, 'صد و سی می‌ماند', 1.2)); wb(e2, 610, 245, p(3, 'هفتاد می‌ماند', 1.2));
      wb(e3, 610, 295, p(4, 'پنجاه و شصت', 1.2)); wb(e4, 610, 340, p(4, 'صد و ده و هفتاد', 1.2)); pop(tk, 730, 340, p(4, 'زاویه‌های یک مثلث', .5), .6);
      pop(m1, 455, 470, p(5, 'نود، چهل و پنج', .6)); pop(m2, 590, 470, p(5, 'یا شصت', .6));
      thk(x, sh, 610, 300);
      bAt(bs, 610, 340, t, x, 4, W(4, 'زاویه‌های یک مثلث'));
    };
  };

  /* ───────── ص۱۱۴ کار در کلاس ۴: کدام سه‌تایی زاویه‌های یک مثلث است؟ ───────── */
  A.which = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['جمع سه عدد؟', 0, W(0, 'کدام یک')], ['توضیح دهید', 0, W(0, 'توضیح دهید')]], gap: 260 }), L = Q.layer;
    var CD = [['الف)', [30, 40, 120], '#f3d9fa', 670, 'بیشتر از ۱۸۰ ← نه', ['سی و چهل', 'سی و چهل', 'هفتاد و صد'], 'بیشتر'],
      ['ب)', [40, 40, 90], '#ffe3e3', 530, 'کمتر از ۱۸۰ ← نه', ['چهل و چهل', 'چهل و چهل', 'هشتاد و نود'], 'کمتر'],
      ['پ)', [30, 70, 80], '#d0ebff', 390, 'درست ۱۸۰ ← بله', ['سی و هفتاد', 'سی و هفتاد', 'صد به اضافهٔ'], 'درست صد'],
      ['ت)', [50, 50, 50], '#ffe8cc', 250, 'کمتر از ۱۸۰ ← نه', ['سه تا پنجاه', 'سه تا پنجاه', 'سه تا پنجاه'], 'کمتر'],
      ['ث)', [10, 90, 90], '#e3fafc', 110, 'بیشتر از ۱۸۰ ← نه', ['ده و نود', 'ده و نود', 'ده و نود'], 'نمی‌شود']];
    var cards = CD.map(function (d, k) {
      var c = K.card(sv, L, 128, 66, { fill: d[2], stroke: '#adb5bd', sw: 2 }); T(c, 40, -15, d[0], { size: 17, w: 900, fill: '#495057' });
      T(c, -6, 13, d[1][0] + '°، ' + d[1][1] + '°، ' + d[1][2] + '°', { size: 16, w: 900, fill: INK });
      var st = k === 2 ? tick(c, .55) : cross(c, .55); at(st, -54, -26); op(st, 0); c.st = st; return c;
    });
    var bar = bar180(L, 200, 330, 360), cols = [ORA, GRN, PUR];
    var eqs = CD.map(function (d) { return eqc(sv, L, d[1].join(' + ') + ' = ' + (d[1][0] + d[1][1] + d[1][2]), d[1][0] + d[1][1] + d[1][2] === 180 ? GRN : RED, 19); });
    var vds = CD.map(function (d, k) { return pc(sv, L, d[4], k === 2 ? '#fff' : RED, k === 2 ? GRN : '#fff5f5', 17); });
    var meth = pc(sv, L, 'جمع = ۱۸۰ ← زاویه‌های یک مثلث', INK, '#fff9db', 17);
    /* دو زاویهٔ راست: دو ضلع موازی که به هم نمی‌رسند */
    var pg = g(L); S(pg, 'line', { x1: 590, y1: 490, x2: 710, y2: 490, stroke: INK, 'stroke-width': 3.5 });
    var pr1 = ray(pg, RED, 3.5), pr2 = ray(pg, RED, 3.5), pm1 = rtm(pg, INK), pm2 = rtm(pg, INK), pl = pc(sv, pg, 'موازی؛ به هم نمی‌رسند', RED, '#fff5f5', 14); op(pg, 0);
    var ans = pc(sv, L, 'جواب: فقط «پ»', '#fff', GRN, 20), lp = S(L, 'ellipse', { rx: 76, ry: 44, fill: 'none', stroke: PNK, 'stroke-width': 4.5 }); op(lp, 0);
    var thk = think(sv, L), bs = K.burst(L, 16);
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x), act = -1;
      for (var k = 0; k < 5; k++) if (x.cues[2 + k] != null && t >= x.cues[2 + k]) act = k;
      if (x.cues[7] != null && t >= x.cues[7]) act = -1;
      cards.forEach(function (c, k) { var on = act === k ? 1 : 0, s = 1 + .14 * on; pop(c, CD[k][3], 152 + 6 * on, sh * cl(p(0, 0, .1) + 1), s); op(c.st, p(2 + k, CD[k][6], .5) * sh); });
      chipAt(meth, 380, 240, p(1, 0, .6), p(2, 0, .5));
      var s0 = act >= 0 ? act : 4, d = CD[s0], ai = 2 + s0, fd = act >= 0 ? 1 : 0;
      bar.set(p(2, 0, .6) * fd * sh, [[d[1][0], cols[0], p(ai, d[5][0], .9)], [d[1][1], cols[1], p(ai, d[5][1], .9, .04)], [d[1][2], cols[2], p(ai, d[5][2], .9, .08)]]);
      eqs.forEach(function (e, k) { var a = act === k ? p(2 + k, CD[k][5][2], 1.4) : 0; wb(e, 380, 400, a, act === k ? 1 : 0); });
      vds.forEach(function (v, k) { chipAt(v, 380, 452, act === k ? p(2 + k, CD[k][6], .5) : 0); });
      var pa = p(6, 'دو زاویهٔ راست', .6) * (act === 4 ? 1 : 0); op(pg, pa * sh);
      pr1.set(p(6, 'موازی', 1.4), [590, 490], [590, 395]); pr2.set(p(6, 'موازی', 1.4), [710, 490], [710, 395]); pm1.set(pa, [590, 490], [710, 490], [590, 400], 14); pm2.set(pa, [710, 490], [590, 490], [710, 400], 14); at(pl, 650, 372);
      var af = p(7, 0, .6); pop(ans, 380, 330, af); lp.setAttribute('cx', 390); lp.setAttribute('cy', 152); op(lp, af * sh); lp.setAttribute('stroke-dasharray', '480'); lp.setAttribute('stroke-dashoffset', (480 * (1 - p(7, 'فقط مورد', .9))).toFixed(0));
      thk(x, sh, 380, 300);
      bAt(bs, 390, 152, t, x, 7, W(7, 'فقط مورد'));
    };
  };

  /* ───────── ص۱۱۴ فعالیت ۱: نیمساز با نقاله (چهار گام) ───────── */
  A.protr = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['نیم‌خط ب ت', 0, W(0, 'نیم‌خط')], ['زاویهٔ ب را نصف کرده', 0, W(0, 'نصف کرده')], ['با نقاله چگونه؟', 0, W(0, 'با نقاله')]], gap: 230, cs: 20 }), L = Q.layer;
    var V = [250, 430], Aa = [560, 430], Ss = pol(V, 300, 80), Tt = pol(V, 285, 40), Dt = pol(V, 179, 40);
    var rA = sgm(L, BLUE, 4.5), rS = sgm(L, BLUE, 4.5), vD = dotE(L, PNK, 8), nB = nm(L, 'ب', PNK), nA = nm(L, 'آ', INK), nS = nm(L, 'س', INK), nT = nm(L, 'ت', INK);
    var sw = ang(L, { col: GOLD, r: 120, fo: .35, nofill: false }), pr = protr(L, 165, 10), ring = S(L, 'circle', { r: 12, fill: 'none', stroke: RED, 'stroke-width': 3 }); op(ring, 0);
    var rd = ch(sv, L, '0°', { size: 18, bg: ORA, fill: '#fff' }), mD = dotE(L, ORA, 7);
    var ru = rulerE(L, 300), pn = pencilE(L), bis = ray(L, PNK, 3.5, '9 6');
    var a1 = ang(L, { col: GRN, r: 74, txt: '40°' }), a2 = ang(L, { col: PUR, r: 98, txt: '40°' });
    var s1 = pc(sv, L, '۱) مرکز نقاله روی ب ، صفر روی ب آ', BLUE, '#e7f5ff', 14), s2 = pc(sv, L, '۲) زاویهٔ ب = ۸۰°', INK, '#fff', 16), s3 = eqc(sv, L, '80 ÷ 2 = 40', ORA, 18), s4 = pc(sv, L, '۴) نیم‌خط ب ت با خط‌کش', PNK, '#fff0f6', 15), s5 = pc(sv, L, '۴۰° = ۴۰° ← دو قسمت برابر', GRN, '#ebfbee', 15);
    var def = ch(sv, L, 'نیمساز: زاویه را دو قسمت مساوی می‌کند', { size: 19, ltr: false, bg: C.teal, fill: '#fff' }), tk = tick(L, .6);
    var thk = think(sv, L), bs = K.burst(L, 16);
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x);
      rA.set(p(1, 'بِ آ که افقی', 1) || sh * .999, V, Aa); rS.set(p(1, 'بِ سین که', 1) || sh * .999, V, Ss);
      dotAt(vD, V, sh, 1 + .5 * glow(p(1, 'رأس زاویه', 1.4))); nmAt(nB, V, -8, 28, sh); nmAt(nA, Aa, 18, 0, sh); nmAt(nS, Ss, -16, -8, sh);
      /* گام ۱: نقاله روی رأس */
      var pin = p(2, 'مرکز نقاله', 1.6), pout = p(5, 'نقاله را برمی‌داریم', 1.1); pr.place(pin * sh, V, 0, pout);
      var rg = glow(p(2, 'روی رأس', 1.4)); at(ring, V[0], V[1], 1 + rg); op(ring, rg * sh);
      /* گام ۲: شمردن درجه‌ها از صفر تا ۸۰ ؛ گام ۳: برگشت به ۴۰ */
      var m3 = p(3, 'شروع می‌کنیم', 4.6), m4 = p(4, 'روی نقاله', 1.4), d = 80 * m3 - 40 * m4;
      pr.mark(m3 * (1 - pout), d);
      sw.set(m3 > 0 ? (1 - pout) * sh : 0, V, Aa, pol(V, 10, Math.max(.5, d)), 1);
      var rq = pol(V, 196, d); pop(rd, rq[0] + 10, rq[1] - 8, m3 * (1 - pout) * sh * (d > 1 ? 1 : 0)); setT(rd.text, Math.round(d) + '°'); rd.set(Math.round(d) + '°');
      dotAt(mD, Dt, p(4, 'نقطهٔ کوچک', .5) * sh * (1 - p(6, 0, .5)));
      /* گام ۴: خط‌کش و مداد */
      var ra = p(5, 'با خط‌کش', 1), rOut = p(6, 0, .8);
      at(ru, V[0], V[1], 1, -40); op(ru, ra * (1 - rOut) * sh);
      var dr = p(5, 'یک نیم‌خط', 1.6); bis.set(dr, V, Tt); var pq = l2(V, Tt, eio(dr)); at(pn, pq[0], pq[1]); op(pn, dr > 0 && dr < 1 ? sh : 0);
      nmAt(nT, Tt, 14, -12, p(5, 'همان نیم‌خط', .5) * sh);
      a1.set(p(6, 'چهل درجه است', 1), V, Aa, Tt); a2.set(p(6, 'یعنی چهل', 1), V, Tt, Ss);
      chipAt(s1, 610, 150, p(2, 'مرکز نقاله', .5)); chipAt(s2, 610, 195, p(3, 'هشتاد می‌گذرد', .5)); wb(s3, 610, 240, p(4, 'نصف هشتاد', 1.2)); chipAt(s4, 610, 285, p(5, 'یک نیم‌خط', .5)); chipAt(s5, 610, 330, p(6, 'دو قسمت برابرند', .5));
      pop(tk, 735, 330, p(6, 'دو قسمت برابرند', .5, .1), .6);
      wb(def, 380, 497, p(7, 'نیم‌خطی که', 1.6));
      thk(x, sh, 610, 300);
      bAt(bs, 380, 497, t, x, 7, W(7, 'نیمساز نامیده'));
    };
  };

  /* ───────── ص۱۱۵ فعالیت ۲: رسم نیمساز سه زاویه (نقاله از رأسی به رأس دیگر می‌رود) ───────── */
  A.draw3 = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['نیمساز زاویه‌ها', 0, W(0, 'نیمساز')], ['رسم کنید', 0, W(0, 'رسم کنید')]], gap: 260 }), L = Q.layer;
    var FG = [
      { V: [575, 440], a: 120, i: 2, inN: [2, 'نقاله را روی'], ms: [2, 'ضلع دیگر', 2.4], rd: [2, 'صد و بیست درجه'], hf: [3, 'نصف صد و بیست', 1.3], dt: [3, 'کنار شصت'], out: [3, 'نیم‌خط را از رأس'], arc: [3, 'هر قسمت'], eq: '120 ÷ 2 = 60' },
      { V: [315, 440], a: 90, i: 4, inN: [4, 'نصف نود'], ms: [4, 'نصف نود', 1.6], rd: null, hf: null, dt: [4, 'کنار چهل'], out: [4, 'نیم‌خط را می‌کشیم'], arc: [4, 'از وسط گوشه'], eq: '90 ÷ 2 = 45' },
      { V: [60, 440], a: 60, i: 5, inN: [5, 'نقاله نشان'], ms: [5, 'نقاله نشان', 2.2], rd: [5, 'شصت درجه است'], hf: [5, 'نصف شصت', 1.3], dt: [5, 'کنار سی'], out: [5, 'نیم‌خط را می‌کشیم'], arc: [5, 'دو قسمت سی'], eq: '60 ÷ 2 = 30' }];
    var pr = protr(L, 100, 30);
    FG.forEach(function (f) {
      f.h = f.a / 2; f.E0 = pol(f.V, 160, 0); f.E1 = pol(f.V, 160, f.a); f.BE = pol(f.V, 170, f.h);
      f.l0 = sgm(L, '#51cf66', 4.5); f.l1 = sgm(L, '#51cf66', 4.5); f.bis = ray(L, PNK, 3.2, '8 6');
      f.a1 = ang(L, { col: GRN, r: 44, txt: f.h + '°', size: 16 }); f.a2 = ang(L, { col: PUR, r: 58, txt: f.h + '°', size: 16 });
      f.dot = dotE(L, ORA, 6); f.eqE = eqc(sv, L, f.eq, PNK, 17);
      f.gh = g(L); S(f.gh, 'line', { x1: f.V[0], y1: f.V[1], x2: f.E1[0].toFixed(1), y2: f.E1[1].toFixed(1), stroke: ORA, 'stroke-width': 5, 'stroke-linecap': 'round', 'stroke-dasharray': '2 9' }); op(f.gh, 0);
      f.tk = tick(L, .55);
    });
    var rd = ch(sv, L, '0°', { size: 16, bg: ORA, fill: '#fff' }), pn = pencilE(L), pcr = pcorner(L, 70), tk2 = tick(L, .5);
    var steps = [['۱) نقاله روی رأس', 'نقاله روی رأس', 650], ['۲) خواندن اندازه', 'خواندن اندازه', 470], ['۳) نصف کردن', 'نصف کردن', 290], ['۴) کشیدن نیم‌خط', 'کشیدن نیم‌خط', 110]].map(function (s) { return { e: pc(sv, L, s[0], BLUE, '#e7f5ff', 16), n: s[1], x: s[2] }; });
    var cF = pc(sv, L, 'تا کردن روی نیمساز: دو ضلع روی هم', ORA, '#fff4e6', 17);
    var thk = think(sv, L), bs = K.burst(L, 16);
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x), act = null, pin = 0, pout = 0;
      steps.forEach(function (s) { chipAt(s.e, s.x, 140, p(1, s.n, .5)); });
      FG.forEach(function (f) {
        f.l0.set(sh, f.V, f.E0); f.l1.set(sh, f.V, f.E1);
        var a = p(f.inN[0], f.inN[1], 1.3), o = p(f.out[0], f.out[1], 1);
        if (a > 0 && o < 1) { act = f; pin = a; pout = o; }
        var m = p(f.ms[0], f.ms[1], f.ms[2]), hv = f.hf ? p(f.hf[0], f.hf[1], f.hf[2]) : 0;
        f.d = f.hf ? f.a * m - f.h * hv : f.h * m; f.m = m;
        dotAt(f.dot, pol(f.V, 112, f.h), p(f.dt[0], f.dt[1], .5) * sh * (1 - p(6, 0, .5)));
        var dr = p(f.out[0], f.out[1], 1.6, .03); f.bis.set(dr, f.V, f.BE); f.dr = dr;
        f.a1.set(p(f.arc[0], f.arc[1], 1), f.V, f.E0, f.BE); f.a2.set(p(f.arc[0], f.arc[1], 1, .05), f.V, f.BE, f.E1);
        wb(f.eqE, f.V[0] + 80, 492, f.hf ? p(f.hf[0], f.hf[1], 1.3) : p(f.dt[0], f.dt[1], 1.3, -.1));
        /* امتحان با تا کردن: ضلع دوم روی نیمساز تا می‌شود و روی ضلع اول می‌افتد */
        var u = p(6, 'تا کنی', 1.6); flipL(f.gh, f.V[0], f.V[1], -f.h, u); op(f.gh, u > 0 ? sh : 0);
        pop(f.tk, f.V[0] + 150, 410, p(6, 'روی هم می‌افتند', .5), .55);
      });
      if (act) { pr.place(pin * sh, act.V, 0, pout); pr.mark(act.m * (1 - pout), act.d); var rq = pol(act.V, 128, act.d); pop(rd, rq[0], rq[1] - 6, act.m * (1 - pout) * sh * (act.d > 1 ? 1 : 0)); rd.set(Math.round(act.d) + '°'); }
      else { pr.place(0); pop(rd, 0, 0, 0); }
      var dw = null; FG.forEach(function (f) { if (f.dr > 0 && f.dr < 1) dw = f; });
      if (dw) { var q = l2(dw.V, dw.BE, eio(dw.dr)); at(pn, q[0], q[1]); op(pn, sh); } else op(pn, 0);
      /* گوشهٔ کاغذ در زاویهٔ وسط */
      var ci = p(4, 'گوشهٔ کاغذ', 1), co = p(4, 'نصف نود', .8), cp = l2([380, 250], FG[1].V, ci); at(pcr, cp[0], cp[1] - Math.sin(Math.PI * ci) * 30, 1, 0); op(pcr, ci * (1 - co) * sh);
      pop(tk2, 400, 330, p(4, 'درست جا می‌شود', .5) * (1 - co), .5);
      chipAt(cF, 380, 200, p(6, 'تا کنی', .5));
      thk(x, sh, 380, 220);
      bAt(bs, 380, 200, t, x, 6, W(6, 'روی هم می‌افتند'));
    };
  };

  /* ───────── ص۱۱۵ فعالیت ۳: زاویه‌ها با نیمساز (سه شکل، یکی‌یکی) ───────── */
  A.bis3 = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['ب س نیمساز زاویهٔ ب', 0, W(0, 'نیمساز')], ['زاویه‌های مشخص‌شده؟', 0, W(0, 'مشخص‌شده')]], gap: 280 }), L = Q.layer;
    /* شکل ۱ */
    var B1 = [110, 420], A1 = [440, 420], P1 = triFrom(B1, 330, 100, 30)[2], S1 = pol(B1, 270, 50);
    var G1 = g(L), t1 = poly(G1, BLUE, 'rgba(255,255,255,.92)', 3.5), r1 = ray(G1, INK, 3, '8 6');
    var a1l = ang(G1, { col: ORA, r: 50, txt: '50°' }), a1u = ang(G1, { col: PUR, r: 50, txt: '؟' }), a1t = ang(G1, { col: C.teal, r: 92, nofill: true, txt: '100°', lr: 22 }), a1a = ang(G1, { col: GRN, r: 52, txt: '30°' }), a1p = ang(G1, { col: RED, r: 40, txt: '؟' });
    var n1 = [nm(G1, 'ب'), nm(G1, 'آ'), nm(G1, 'پ', PNK), nm(G1, 'س')];
    /* شکل ۲ */
    var B2 = [110, 450], P2 = [110, 250], A2 = [110 + 200 / Math.tan(30 * RAD), 450], S2 = pol(B2, 320, 45), X2 = inter(B2, S2, P2, A2);
    var G2 = g(L), t2 = poly(G2, RED, 'rgba(255,255,255,.92)', 3.5), r2 = ray(G2, INK, 3, '8 6'), m2 = rtm(G2, INK), sm2 = poly(G2, 'none', 'rgba(255,212,59,.4)', 0);
    var a2p = ang(G2, { col: INK, r: 40, txt: '60°' }), a2a = ang(G2, { col: INK, r: 60, txt: '30', lr: 18 }), a2h1 = ang(G2, { col: GRN, r: 54, txt: '45°', size: 16 }), a2h2 = ang(G2, { col: PUR, r: 66, txt: '45°', size: 16 }), a2x = ang(G2, { col: ORA, r: 30, txt: '؟', lr: 24 });
    var n2 = [nm(G2, 'ب'), nm(G2, 'آ'), nm(G2, 'پ'), nm(G2, 'س')];
    /* شکل ۳ */
    var B3 = [250, 140], P3 = pol(B3, 300, 240), A3 = pol(B3, 300, 300), S3 = pol(B3, 330, 270);
    var G3 = g(L), l3a = sgm(G3, PNK, 4), l3b = sgm(G3, PNK, 4), r3 = ray(G3, INK, 3, '8 6'), a3t = ang(G3, { col: ORA, r: 84, nofill: true, txt: '60°', lr: 18, la: -22 }), a3q = ang(G3, { col: PUR, r: 56, txt: '؟' });
    var n3 = [nm(G3, 'ب', PNK), nm(G3, 'آ'), nm(G3, 'پ'), nm(G3, 'س')];
    var key = pc(sv, L, 'کل زاویه = ۲ × یک قسمت', '#fff', C.teal, 18);
    var E = [eqc(sv, L, '50 + 50 = 100', PUR, 18), eqc(sv, L, '30 + 100 = 130', INK, 18), eqc(sv, L, '180 − 130 = 50', RED, 18), eqc(sv, L, '90 ÷ 2 = 45', GRN, 18), eqc(sv, L, '45 + 30 = 75', INK, 18), eqc(sv, L, '180 − 75 = 105', ORA, 18), eqc(sv, L, '60 ÷ 2 = 30', PUR, 18)];
    var R = [pc(sv, L, 'شکل راست: ۵۰°', BLUE, '#e7f5ff', 16), pc(sv, L, 'شکل چپ: ۱۰۵°', RED, '#fff5f5', 16), pc(sv, L, 'شکل پایین: ۳۰°', PNK, '#fff0f6', 16)];
    var thk = think(sv, L), bs = K.burst(L, 16);
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x);
      var o1 = sh * (1 - p(4, 0, .7)), o2 = p(4, 0, .7) * (1 - p(7, 0, .7)), o3 = p(7, 0, .7);
      op(G1, o1); op(G2, o2); op(G3, o3);
      /* ۱ */
      t1.set(1, [B1, A1, P1]); r1.set(1, B1, S1); a1l.set(1, B1, A1, S1, 1 + .3 * glow(p(2, 'یک قسمت پنجاه', 1.4)));
      a1u.set(p(2, 'قسمت دیگر', 1), B1, S1, P1, 1, p(2, 'قسمت دیگر', .5, .08) > .5 ? '50°' : '؟'); a1t.set(p(2, 'صد درجه', 1), B1, A1, P1);
      a1a.set(1, A1, B1, P1); a1p.set(1, P1, B1, A1, 1, p(3, 'پنجاه درجه است', .5) > .5 ? '50°' : '؟');
      nmAt(n1[0], B1, -14, 22, 1); nmAt(n1[1], A1, 18, 6, 1); nmAt(n1[2], P1, -10, -18, 1); nmAt(n1[3], S1, 14, -10, 1);
      /* ۲ */
      t2.set(1, [B2, A2, P2]); m2.set(1 + glow(p(4, 'زاویهٔ بِ راست', 1.4)), B2, A2, P2, 16); a2p.set(1, P2, B2, A2); a2a.set(1, A2, B2, P2);
      r2.set(p(4, 'نیمساز آن را', 1.2), B2, S2); a2h1.set(p(4, 'چهل و پنج', 1), B2, A2, S2); a2h2.set(p(4, 'چهل و پنج', 1, .04), B2, S2, P2);
      var xq = p(5, 'علامت سؤال', 1); a2x.set(xq, X2, B2, A2, 1, p(6, 'صد و پنج درجه', .5) > .5 ? '105°' : '؟', 30 + 6 * glow(p(5, 'علامت سؤال', 1.6)));
      sm2.set(p(5, 'مثلث کوچک', 1), [B2, A2, X2], p(5, 'مثلث کوچک', 1) * (1 - p(7, 0, .5)));
      nmAt(n2[0], B2, -14, 20, 1); nmAt(n2[1], A2, 16, 8, 1); nmAt(n2[2], P2, -16, -6, 1); nmAt(n2[3], S2, 14, -10, 1);
      /* ۳ */
      l3a.set(1, B3, P3); l3b.set(1, B3, A3); r3.set(1, B3, S3);
      a3t.set(p(7, 'کمان بزرگ', 1.2), B3, P3, A3); a3q.set(p(7, 'علامت سؤال', 1), B3, S3, A3, 1, p(7, 'یعنی سی', .5) > .5 ? '30°' : '؟');
      nmAt(n3[0], B3, 0, -22, 1); nmAt(n3[1], A3, 18, 6, 1); nmAt(n3[2], P3, -18, 6, 1); nmAt(n3[3], S3, 18, 0, 1);
      chipAt(key, 610, 150, p(1, 'کل زاویه', .6));
      wb(E[0], 610, 205, p(2, 'پنجاه و پنجاه', 1.2), 1 - p(4, 0, .5)); wb(E[1], 610, 250, p(3, 'با هم صد و سی', 1.2), 1 - p(4, 0, .5)); wb(E[2], 610, 295, p(3, 'صد و هشتاد منهای', 1.2), 1 - p(4, 0, .5));
      wb(E[3], 610, 205, p(4, 'چهل و پنج', 1.2), 1 - p(7, 0, .5)); wb(E[4], 610, 250, p(6, 'جمعشان', 1.2), 1 - p(7, 0, .5)); wb(E[5], 610, 295, p(6, 'صد و هشتاد منهای', 1.2), 1 - p(7, 0, .5));
      wb(E[6], 610, 250, p(7, 'نصف شصت', 1.2));
      chipAt(R[0], 610, 400, p(4, 0, .6)); chipAt(R[1], 610, 440, p(7, 0, .6)); chipAt(R[2], 610, 480, p(7, 'یعنی سی', .6));
      thk(x, sh, 610, 330);
      bAt(bs, 610, 480, t, x, 7, W(7, 'یعنی سی'));
    };
  };

  /* ───────── ص۱۱۵ کار در کلاس: در کدام شکل آ ب نیمساز است؟ ───────── */
  A.whichbis = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['آ ب نیمساز زاویهٔ آ؟', 0, W(0, 'نیمساز')], ['کدام شکل؟', 0, W(0, 'کدام یک')]], gap: 260 }), L = Q.layer;
    /* راست: مثلث متساوی‌الاضلاع */
    var Zr = [560, 350], Ar = [740, 350], Rr = pol(Zr, 180, 60), Br = pol(Ar, 230, 135), Mr = mid(Zr, Rr), Kr = pol(Ar, 200, 150);
    var GR = g(L), tR = poly(GR, BLUE, 'rgba(255,255,255,.9)', 3.5), rR = ray(GR, INK, 3, '8 6'), okR = ray(GR, GRN, 3, '4 5');
    var aRz = ang(GR, { col: INK, r: 30, txt: '60°', size: 16 }), aRr = ang(GR, { col: INK, r: 26, txt: '60°', size: 16, lr: 20 }), aRa = ang(GR, { col: PNK, r: 40, txt: '؟', size: 16 });
    var aRs = ang(GR, { col: RED, r: 64, nofill: false }), aRb = ang(GR, { col: BLUE, r: 64 });
    var nR = [nm(GR, 'آ'), nm(GR, 'ز'), nm(GR, 'ر'), nm(GR, 'ب')];
    /* وسط: مثلث قائم‌الزاویهٔ متساوی‌الساقین */
    var Zm = [270, 350], Rm = [510, 350], Am = [390, 230], Bm = [390, 350];
    var GM = g(L), tM = poly(GM, PUR, 'rgba(255,255,255,.9)', 3.5), rM = ray(GM, INK, 3, '8 6'), mA = rtm(GM, INK), mB = rtm(GM, INK), smM = poly(GM, 'none', 'rgba(255,212,59,.4)', 0);
    var aMr = ang(GM, { col: INK, r: 34, txt: '45°', size: 16 }), aM1 = ang(GM, { col: GRN, r: 46, txt: '45°', size: 15 }), aM2 = ang(GM, { col: GRN, r: 46, txt: '45°', size: 15 });
    var nM = [nm(GM, 'آ'), nm(GM, 'ز'), nm(GM, 'ر'), nm(GM, 'ب')];
    /* چپ: زاویهٔ ۱۲۰ */
    var Vl = [95, 350], Rl = pol(Vl, 150, 0), Zl = pol(Vl, 150, 120), Bl = pol(Vl, 150, 70);
    var GL = g(L), lR = sgm(GL, '#2f9e44', 4), lZ = sgm(GL, '#2f9e44', 4), rL = ray(GL, INK, 3, '8 6');
    var aL5 = ang(GL, { col: ORA, r: 40, txt: '50°', size: 16 }), aLt = ang(GL, { col: PUR, r: 70, nofill: true, txt: '120°', size: 16, lr: 16, la: 26 }), aLq = ang(GL, { col: PNK, r: 30, txt: '؟', size: 16 });
    var nL = [nm(GL, 'آ'), nm(GL, 'ز'), nm(GL, 'ر'), nm(GL, 'ب')];
    var meth = pc(sv, L, 'دو قسمت برابر ← نیمساز', '#fff', C.teal, 18);
    var eR1 = eqc(sv, L, '180 − 120 = 60', PNK, 16), eR2 = pc(sv, L, 'باید: ۳۰° و ۳۰°', GRN, '#ebfbee', 15), eR3 = pc(sv, L, 'قسمت‌ها برابر نیستند', RED, '#fff5f5', 14);
    var eM1 = eqc(sv, L, '180 − 135 = 45', INK, 16), eM2 = eqc(sv, L, '90 − 45 = 45', GRN, 16);
    var eL1 = eqc(sv, L, '120 − 50 = 70', PNK, 16), eL2 = pc(sv, L, '۵۰ و ۷۰ برابر نیستند', RED, '#fff5f5', 14);
    var xR = cross(L, .6), tM2 = tick(L, .6), xL = cross(L, .6);
    var ans = pc(sv, L, 'جواب: فقط شکل وسط', '#fff', GRN, 19), lp = S(L, 'ellipse', { rx: 150, ry: 88, fill: 'none', stroke: PNK, 'stroke-width': 4.5, 'stroke-dasharray': 760 }); op(lp, 0);
    var thk = think(sv, L), bs = K.burst(L, 16);
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x), any = p(2, 0, .6);
      var fR = p(2, 0, .6) * (1 - p(4, 0, .6)), fM = p(4, 0, .6) * (1 - p(7, 0, .6)), fL = p(7, 0, .6) * (1 - p(8, 0, .6)), fin = p(8, 0, .6);
      op(GR, 1 - .6 * any + .6 * Math.max(fR, fin)); op(GM, 1 - .6 * any + .6 * Math.max(fM, fin)); op(GL, 1 - .6 * any + .6 * Math.max(fL, fin));
      tR.set(1, [Zr, Ar, Rr]); rR.set(1, Ar, Br); aRz.set(1, Zr, Ar, Rr); aRr.set(1, Rr, Zr, Ar);
      aRa.set(p(2, 'زاویهٔ آ', 1), Ar, Zr, Rr, 1, p(2, 'شصت درجه است', .5) > .5 ? '60°' : '؟', 40);
      okR.set(p(3, 'نیمساز درست', 1.4), Ar, Kr); var cmp = p(3, 'خیلی کوچک‌تر', 1); aRs.set(cmp, Ar, Rr, Br, 1, null, 70); aRb.set(cmp, Ar, Br, Zr, 1, null, 84);
      nmAt(nR[0], Ar, 14, 18, 1); nmAt(nR[1], Zr, -14, 18, 1); nmAt(nR[2], Rr, 0, -20, 1); nmAt(nR[3], Br, -14, -10, 1);
      tM.set(1, [Zm, Rm, Am]); rM.set(1, Am, [390, 385]); mA.set(1 + glow(p(4, 'علامت گوشه', 1.4)), Am, Zm, Rm, 14); mB.set(1 + glow(p(4, 'علامت پایین', 1.4)), Bm, Am, Rm, 12); aMr.set(1, Rm, Zm, Am);
      smM.set(p(5, 'مثلث کوچک', 1), [Am, Bm, Rm], p(5, 'مثلث کوچک', 1) * (1 - p(7, 0, .5)));
      aM1.set(p(5, 'قسمت راستِ', 1), Am, Bm, Rm); aM2.set(p(6, 'قسمت دیگر', 1), Am, Zm, Bm);
      nmAt(nM[0], Am, 0, -22, 1); nmAt(nM[1], Zm, -16, 8, 1); nmAt(nM[2], Rm, 16, 8, 1); nmAt(nM[3], [390, 385], 16, 8, 1);
      lR.set(1, Vl, Rl); lZ.set(1, Vl, Zl); rL.set(1, Vl, Bl); aL5.set(1, Vl, Bl, Zl); aLt.set(1 + .4 * glow(p(7, 'کمان بزرگ', 1.6)), Vl, Rl, Zl);
      aLq.set(p(7, 'قسمت دیگر', 1), Vl, Rl, Bl, 1, p(7, 'هفتاد درجه', .5) > .5 ? '70°' : '؟');
      nmAt(nL[0], Vl, -6, 22, 1); nmAt(nL[1], Zl, -10, -14, 1); nmAt(nL[2], Rl, 14, 8, 1); nmAt(nL[3], Bl, 10, -12, 1);
      chipAt(meth, 380, 150, p(1, 0, .6), p(2, 0, .5));
      wb(eR1, 650, 400, p(2, 'صد و هشتاد منهای', 1.2)); chipAt(eR2, 650, 440, p(2, 'سی درجه بسازد', .5)); chipAt(eR3, 650, 480, p(3, 'خیلی کوچک‌تر', .5));
      wb(eM1, 390, 400, p(5, 'صد و هشتاد منهای', 1.2)); wb(eM2, 390, 440, p(6, 'نود منهای', 1.2));
      wb(eL1, 140, 400, p(7, 'صد و بیست منهای', 1.2)); chipAt(eL2, 140, 440, p(7, 'برابر نیستند', .5));
      pop(xR, 715, 205, p(3, 'پس نیمساز نیست', .5), .6); pop(tM2, 470, 230, p(6, 'آ بِ نیمساز است', .5), .6); pop(xL, 215, 230, p(7, 'پس نیمساز نیست', .5), .6);
      lp.setAttribute('cx', 390); lp.setAttribute('cy', 300); op(lp, fin * sh); lp.setAttribute('stroke-dashoffset', (760 * (1 - p(8, 'شکل وسط', 1))).toFixed(0));
      chipAt(ans, 390, 492, p(8, 0, .6));
      thk(x, sh, 380, 200);
      bAt(bs, 390, 492, t, x, 8, W(8, 'شکل وسط'));
    };
  };

  /* ───────── ص۱۱۶ تمرین ۱: زاویهٔ ج س د ───────── */
  A.ex1 = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['س ج نیمساز زاویهٔ ر س د', 0, W(0, 'نیمساز')], ['زاویهٔ ج س د = ؟', 0, W(0, 'اندازهٔ زاویهٔ')]], gap: 290 }), L = Q.layer;
    var D = [445, 380], Rv = [730, 380], Sv = triFrom(D, 285, 30, 50)[2], Jd = pol(Sv, 10, 260), J = inter(Sv, Jd, D, Rv), JE = pol(Sv, 175, 260);
    var GR = g(L), tR = poly(GR, PNK, 'rgba(255,255,255,.92)', 3.5), rR = ray(GR, INK, 3, '8 6');
    var aD = ang(GR, { col: INK, r: 62, txt: '30°' }), aRr = ang(GR, { col: INK, r: 44, txt: '50°' }), aSt = ang(GR, { col: C.teal, r: 50, nofill: true, txt: '؟', lr: 18, la: 30 }), aH1 = ang(GR, { col: PNK, r: 36, txt: '؟', size: 16, lr: 22 }), aH2 = ang(GR, { col: GRN, r: 36, txt: '50°', size: 16, lr: 22 });
    var nR = [nm(GR, 'س'), nm(GR, 'د'), nm(GR, 'ر'), nm(GR, 'ج')];
    var Vl = [180, 380], Rl = pol(Vl, 165, 0), Jl = pol(Vl, 220, 70), Dl = pol(Vl, 200, 140);
    var GL = g(L), lR = sgm(GL, PUR, 4), lD = sgm(GL, PUR, 4), rL = ray(GL, INK, 3, '8 6'), aL7 = ang(GL, { col: GRN, r: 50, txt: '70°' }), aLq = ang(GL, { col: PNK, r: 50, txt: '؟' }), aLt = ang(GL, { col: PUR, r: 86, nofill: true, txt: '140°', lr: 18, la: 34 });
    var nL = [nm(GL, 'س'), nm(GL, 'د'), nm(GL, 'ر'), nm(GL, 'ج')];
    var rel = pc(sv, L, 'ج س د = ر س ج = نصف زاویهٔ س', '#fff', C.teal, 17);
    var e1 = eqc(sv, L, '30 + 50 = 80', INK, 16), e2 = eqc(sv, L, '180 − 80 = 100', C.teal, 16), e3 = eqc(sv, L, '100 ÷ 2 = 50', PNK, 16), e4 = eqc(sv, L, '70 + 70 = 140', PUR, 16);
    var c4 = pc(sv, L, 'ج س د = ۷۰°', PNK, '#fff0f6', 16), r1 = pc(sv, L, 'ج س د = ۵۰°', PNK, '#fff0f6', 16);
    var thk = think(sv, L), bs = K.burst(L, 16);
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x), any = p(2, 0, .6), fR = p(2, 0, .6) * (1 - p(4, 0, .6)), fL = p(4, 0, .6);
      op(GR, 1 - .6 * any + .6 * fR); op(GL, 1 - .6 * any + .6 * fL);
      tR.set(1, [D, Rv, Sv]); rR.set(1, Sv, JE); aD.set(1, D, Rv, Sv); aRr.set(1, Rv, D, Sv);
      var tot = p(2, 'کل زاویهٔ سین', 1); aSt.set(tot, Sv, D, Rv, 1 - p(3, 'نصف می‌کند', .6), p(2, 'صد درجه', .5) > .5 ? '100°' : '؟');
      var hv = p(3, 'نصف می‌کند', 1); aH1.set(hv, Sv, J, D, 1, p(3, 'پنجاه درجه است', .5) > .5 ? '50°' : '؟'); aH2.set(hv, Sv, Rv, J);
      nmAt(nR[0], Sv, 0, -22, 1); nmAt(nR[1], D, -18, 4, 1); nmAt(nR[2], Rv, 18, 4, 1); nmAt(nR[3], J, 18, 14, 1);
      lR.set(1, Vl, Rl); lD.set(1, Vl, Dl); rL.set(1, Vl, Jl); aL7.set(1, Vl, Rl, Jl);
      aLq.set(1, Vl, Jl, Dl, 1, p(4, 'هم هفتاد درجه', .5) > .5 ? '70°' : '؟'); aLt.set(p(5, 'صد و چهل', 1.2), Vl, Rl, Dl);
      nmAt(nL[0], Vl, 0, 22, 1); nmAt(nL[1], Dl, -12, -10, 1); nmAt(nL[2], Rl, 16, 4, 1); nmAt(nL[3], Jl, 12, -10, 1);
      chipAt(rel, 380, 140, p(1, 0, .6), p(2, 0, .5));
      wb(e1, 575, 430, p(2, 'سی و پنجاه', 1.2)); wb(e2, 575, 466, p(2, 'صد و هشتاد منهای', 1.2)); wb(e3, 575, 502, p(3, 'صد تقسیم', 1.2));
      chipAt(r1, 640, 150, p(3, 'پنجاه درجه است', .5));
      chipAt(c4, 180, 440, p(4, 'هم هفتاد درجه', .5)); wb(e4, 180, 485, p(5, 'هفتاد و هفتاد', 1.2));
      thk(x, sh, 380, 200);
      bAt(bs, 180, 440, t, x, 4, W(4, 'هم هفتاد درجه'));
    };
  };

  /* ───────── ص۱۱۶ تمرین ۲: زاویهٔ س (نیمساز عمود بر ضلع) ───────── */
  A.ex2 = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['ب د نیمساز زاویهٔ آ ب س', 0, W(0, 'نیمساز')], ['زاویهٔ س = ؟', 0, W(0, 'اندازهٔ زاویهٔ سین')]], gap: 290 }), L = Q.layer;
    var B = [150, 450], Sv = pol(B, 300, 100), Av = pol(B, 300, 10), Dm = mid(Sv, Av), DE = pol(B, 330, 55);
    var tr = poly(L, PNK, 'rgba(255,255,255,.92)', 3.5), bis = ray(L, INK, 3, '8 6'), mB = rtm(L, INK), mD = rtm(L, INK);
    var up = poly(L, 'none', 'rgba(255,212,59,.42)', 0), dn = poly(L, 'none', 'rgba(116,192,252,.35)', 0);
    var aLo = ang(L, { col: GRN, r: 54, txt: '45°' }), aUp = ang(L, { col: PUR, r: 54, txt: '؟' }), aS = ang(L, { col: RED, r: 42, txt: '؟' }), aA = ang(L, { col: BLUE, r: 50, txt: '45°' });
    var l90 = nm(L, '90°', INK, 17), n = [nm(L, 'ب'), nm(L, 'س'), nm(L, 'آ'), nm(L, 'د')];
    var c1 = pc(sv, L, 'زاویهٔ ب = ۹۰° ؛ نیمساز عمود بر س آ', INK, '#fff9db', 15), e1 = eqc(sv, L, '90 ÷ 2 = 45', PUR, 18), c3 = pc(sv, L, 'مثلث بالا: ۹۰° ، ۴۵° ، ؟', INK, '#fff3bf', 16);
    var e2 = eqc(sv, L, '90 + 45 = 135', INK, 18), e3 = eqc(sv, L, '180 − 135 = 45', RED, 18), e4 = eqc(sv, L, '90 + 45 + 45 = 180', GRN, 17), tk = tick(L, .6);
    var thk = think(sv, L), bs = K.burst(L, 16);
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x);
      tr.set(sh, [B, Av, Sv]); bis.set(sh, B, DE);
      mB.set(sh * (1 + glow(p(1, 'در رأس بِ', 1.4))), B, Av, Sv, 16 + 8 * glow(p(1, 'در رأس بِ', 1.4))); nmAt(l90, B, 40, -26, p(1, 'نود درجه است', .5) * (1 - p(2, 0, .5)));
      mD.set(sh, Dm, B, Sv, 14 + 8 * glow(p(1, 'جایی که نیمساز', 1.4)));
      aLo.set(p(2, 'نصف می‌کند', 1), B, Av, DE); aUp.set(p(2, 'نصف می‌کند', 1, .05), B, DE, Sv, 1, p(2, 'پس زاویهٔ سین', .5) > .5 ? '45°' : '؟');
      up.set(p(3, 'مثلث بالایی', 1), [Sv, B, Dm], p(3, 'مثلث بالایی', 1) * (1 - p(5, 0, .6)));
      aS.set(sh, Sv, B, Av, 1, p(4, 'زاویهٔ سین چهل', .5) > .5 ? '45°' : '؟', 42 + 6 * glow(p(3, 'زاویهٔ مجهول', 1.4)));
      dn.set(p(5, 'مثلث پایینی', 1), [Av, B, Dm], p(5, 'مثلث پایینی', 1)); aA.set(p(5, 'زاویهٔ آ هم', 1), Av, B, Sv);
      nmAt(n[0], B, -14, 20, sh); nmAt(n[1], Sv, -16, -8, sh); nmAt(n[2], Av, 18, 6, sh); nmAt(n[3], DE, 12, -10, sh);
      chipAt(c1, 600, 150, p(1, 0, .6)); wb(e1, 600, 200, p(2, 'نصف می‌کند', 1.2)); chipAt(c3, 600, 250, p(3, 'زاویه‌هایش', .5));
      wb(e2, 600, 300, p(4, 0, 1.2)); wb(e3, 600, 345, p(4, 'صد و هشتاد منهای', 1.2)); wb(e4, 600, 400, p(5, 'نود و چهل و پنج و', 1.4)); pop(tk, 725, 400, p(5, 'درست است', .5), .6);
      thk(x, sh, 600, 300);
      bAt(bs, Sv[0] + 20, Sv[1] + 40, t, x, 4, W(4, 'زاویهٔ سین چهل'));
    };
  };

  /* ───────── ص۱۱۶ تمرین ۳: درخت کاج کج و میلهٔ آهنی عمود ───────── */
  A.tree = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['درخت با زمین: ۷۰°', 0, W(0, 'هفتاد درجه')], ['میله عمود بر زمین', 0, W(0, 'عمود')], ['میله با تنه: ؟', 0, W(0, 'چه زاویه‌ای')]], gap: 230, cs: 20 }), L = Q.layer;
    var T0 = [150, 450], TOP = pol(T0, 380, 70), F = [250, 450], R = [250, 450 - 100 * Math.tan(70 * RAD)];
    var ground = sgm(L, '#2f9e44', 5), trunk = sgm(L, '#8d5524', 9), fol = g(L), k;
    for (k = 0; k < 7; k++) { var q = pol(T0, 110 + k * 38, 70), w = 58 - k * 6; S(fol, 'path', { d: 'M' + (q[0] - w).toFixed(1) + ' ' + (q[1] + 22).toFixed(1) + ' L' + (q[0] - 6).toFixed(1) + ' ' + (q[1] - 30).toFixed(1) + ' L' + (q[0] + 8).toFixed(1) + ' ' + (q[1] + 8).toFixed(1) + ' Z', fill: k % 2 ? '#2b8a3e' : '#37b24d', opacity: .9 }); }
    op(fol, 0);
    var rod = g(L); K.rr(rod, -5, 0, 10, F[1] - R[1] + 40, 3, '#adb5bd', '#495057', 2); op(rod, 0);
    var ham = g(L); K.rr(ham, -4, -4, 46, 8, 3, '#8d5524'); K.rr(ham, -14, -14, 20, 26, 4, '#495057'); op(ham, 0);
    var tri = poly(L, 'none', 'rgba(255,212,59,.35)', 0), a70 = ang(L, { col: BLUE, r: 52, txt: '70°' }), mF = rtm(L, PUR), aQ = ang(L, { col: RED, r: 70, txt: '؟', lr: 20 }), rD = dotE(L, RED, 7);
    var zoom = g(L), ZC = [450, 210]; S(zoom, 'circle', { cx: ZC[0], cy: ZC[1], r: 72, fill: '#fff', stroke: RED, 'stroke-width': 3 });
    var zA = pol([ZC[0], ZC[1] - 50], 120, 270), zB = pol([ZC[0], ZC[1] - 50], 120, 250);
    S(zoom, 'line', { x1: ZC[0], y1: ZC[1] - 50, x2: zA[0], y2: Math.min(zA[1], ZC[1] + 60), stroke: '#868e96', 'stroke-width': 6 }); S(zoom, 'line', { x1: ZC[0], y1: ZC[1] - 50, x2: zB[0].toFixed(1), y2: (ZC[1] + 58).toFixed(1), stroke: '#8d5524', 'stroke-width': 7 });
    var za = ang(zoom, { col: RED, r: 60, txt: '20°', lr: 20 }); za.set(1, [ZC[0], ZC[1] - 50], zA, zB); op(zoom, 0);
    var zl = S(L, 'line', { stroke: RED, 'stroke-width': 2, 'stroke-dasharray': '5 4' }); op(zl, 0);
    var c1 = pc(sv, L, 'درخت با زمین: ۷۰°', BLUE, '#e7f5ff'), c2 = pc(sv, L, 'میله با زمین: ۹۰°', PUR, '#f3f0ff'), c3 = pc(sv, L, 'مثلث: ۷۰° ، ۹۰° ، ؟', INK, '#fff3bf');
    var e1 = eqc(sv, L, '70 + 90 = 160', INK), e2 = eqc(sv, L, '180 − 160 = 20', RED), c4 = pc(sv, L, '۲۰° = زاویهٔ خیلی تند', RED, '#fff5f5', 16);
    var thk = think(sv, L), bs = K.burst(L, 16);
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x);
      ground.set(sh, [40, 450], [540, 450]); trunk.set(p(1, 'تنهٔ درخت', 1.2) || 0, T0, TOP); op(fol, p(1, 'تنهٔ درخت', 1.2, .05) * sh);
      a70.set(p(1, 'هفتاد درجه', 1), T0, F, TOP);
      /* میله از بالا پایین می‌آید و با چکش در زمین فرو می‌رود */
      var dn = p(1, 'میلهٔ آهنی', 2.2), hit = dn > 0 && dn < 1 ? Math.abs(Math.sin(dn * Math.PI * 4)) : 0;
      at(rod, F[0], R[1] - 90 * (1 - dn)); op(rod, cl(dn * 4) * sh);
      at(ham, F[0] + 8, R[1] - 90 * (1 - dn) - 10 - 18 * hit, 1, -20 + 30 * hit); op(ham, dn > 0 && dn < 1 ? sh : 0);
      mF.set(p(1, 'نود درجه است', .5), F, T0, R, 18); dotAt(rD, R, p(1, 'به تنهٔ درخت می‌رسد', .5) * sh, 1 + .6 * glow(p(1, 'به تنهٔ درخت می‌رسد', 1.4)));
      tri.set(p(2, 0, 1), [T0, F, R], p(2, 0, 1));
      aQ.set(p(2, 'زاویهٔ سوم', 1), R, F, T0, 1, p(3, 'بیست درجه می‌سازد', .5) > .5 ? '20°' : '؟');
      chipAt(c1, 625, 150, p(1, 'هفتاد درجه', .5)); chipAt(c2, 625, 195, p(1, 'نود درجه است', .5)); chipAt(c3, 625, 245, p(2, 'دو زاویه‌اش', .5));
      wb(e1, 625, 300, p(3, 0, 1.2)); wb(e2, 625, 345, p(3, 'صد و هشتاد منهای', 1.2));
      var zo = p(4, 0, .8); pop(zoom, 0, 0, zo); zl.setAttribute('x1', R[0]); zl.setAttribute('y1', R[1] + 30); zl.setAttribute('x2', ZC[0] - 70); zl.setAttribute('y2', ZC[1] + 10); op(zl, zo * sh);
      chipAt(c4, 625, 420, p(4, 'خیلی تند', .5));
      thk(x, sh, 625, 300);
      bAt(bs, 625, 345, t, x, 3, W(3, 'بیست درجه می‌سازد'));
    };
  };

  /* ───────── ص۱۱۷ تمرین ۴: نیمساز روی خط تقارن (با تا کردن واقعی) ───────── */
  function foldT(sv, L, B, Av, Sv, col, fill, ext) {
    var c = g(L), bA = (nrm(dirA(B, Av)) + nrm(dirA(B, Sv))) / 2, D = inter(B, pol(B, 10, bA), Av, Sv), BE = pol(B, Math.hypot(D[0] - B[0], D[1] - B[1]) + 40, bA);
    var Ar = (function () { var d = bA * RAD, ux = Math.cos(d), uy = -Math.sin(d), vx = Av[0] - B[0], vy = Av[1] - B[1], k = vx * ux + vy * uy; return [B[0] + 2 * k * ux - vx, B[1] + 2 * k * uy - vy]; })();
    var tr = poly(c, col, fill, 3.5), ex = ext ? sgm(c, col, 3.5) : null, bis = ray(c, INK, 3, '8 6');
    var gh = g(c); S(gh, 'path', { d: pathL([B, Av, D], true), fill: 'rgba(255,146,43,.45)', stroke: ORA, 'stroke-width': 2.5, 'stroke-dasharray': '6 4' }); op(gh, 0);
    var ad = dotE(c, ORA, 7), n = [nm(c, 'ب'), nm(c, 'آ'), nm(c, 'س')];
    op(c, 0);
    return { g: c, B: B, A: Av, S: Sv, Ar: Ar, set: function (show, fold) {
      op(c, show); if (show <= 0) return;
      tr.set(1, [B, Av, Sv]); if (ex) ex.set(1, Sv, ext); bis.set(1, B, BE);
      flipL(gh, B[0], B[1], -bA, fold); op(gh, fold > 0 ? 1 : 0); dotAt(ad, Ar, fold > .9 ? 1 : 0);
      nmAt(n[0], B, 0, -22, 1); nmAt(n[1], Av, Av[0] < B[0] ? -18 : 18, 12, 1); nmAt(n[2], Sv, Sv[0] < B[0] ? -18 : 18, 12, 1);
    } };
  }
  A.symm = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['نیمساز زاویهٔ ب', 0, W(0, 'نیمساز')], ['روی خط تقارن؟', 0, W(0, 'خط تقارن')], ['دلیل بیاورید', 0, W(0, 'دلیل')]], gap: 220, cs: 20 }), L = Q.layer;
    var G0 = foldT(sv, L, [260, 150], [60, 430], [400, 430], '#868e96', 'rgba(241,243,245,.95)');
    var T1 = foldT(sv, L, [250, 150], [90, 427], [410, 427], RED, 'rgba(255,245,245,.95)', [490, 427]);
    var T2v = triFrom([80, 430], 360, 30, 50), T2 = foldT(sv, L, T2v[2], T2v[0], T2v[1], BLUE, 'rgba(231,245,255,.95)');
    var T3 = foldT(sv, L, [260, 250], [440, 430], [80, 430], '#364fc7', 'rgba(219,228,255,.95)');
    var a1A = ang(L, { col: INK, r: 40, txt: '60°' }), a1E = ang(L, { col: INK, r: 30, txt: '120°', lr: 22 }), a1S = ang(L, { col: GRN, r: 40, txt: '؟' });
    var a2A = ang(L, { col: INK, r: 60, txt: '30°' }), a2S = ang(L, { col: INK, r: 48, txt: '50°' });
    var a3A = ang(L, { col: INK, r: 44, txt: '45°' }), a3S = ang(L, { col: INK, r: 44, txt: '45°' });
    var gA = ang(L, { col: GRN, r: 40 }), gS = ang(L, { col: GRN, r: 40 });
    var miss = pc(sv, L, 'آ روی س نیفتاد!', RED, '#fff5f5', 15);
    var rule = pc(sv, L, 'خط تقارن ← زاویهٔ آ = زاویهٔ س', '#fff', C.teal, 16);
    var e1 = eqc(sv, L, '180 − 120 = 60', GRN, 18), e2 = pc(sv, L, '۳۰ و ۵۰ برابر نیستند', RED, '#fff5f5', 16), e3 = pc(sv, L, '۴۵ = ۴۵ برابرند', GRN, '#ebfbee', 16);
    var r1 = pc(sv, L, 'مثلث راست: بله', GRN, '#ebfbee', 16), r2 = pc(sv, L, 'مثلث چپ: نه', RED, '#fff5f5', 16), r3 = pc(sv, L, 'مثلث پایین: بله', GRN, '#ebfbee', 16);
    var st1 = tick(L, .6), st2 = cross(L, .6), st3 = tick(L, .6), ans = pc(sv, L, 'جواب: مثلث راست و مثلث پایین', '#fff', GRN, 17);
    var thk = think(sv, L), bs = K.burst(L, 16);
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x);
      var o0 = sh * (1 - p(3, 0, .6)), o1 = p(3, 0, .6) * (1 - p(5, 0, .6)), o2 = p(5, 0, .6) * (1 - p(6, 0, .6)), o3 = p(6, 0, .6);
      G0.set(o0, p(1, 'تا کنیم', 1.8)); T1.set(o1, p(4, 'تا کنیم', 1.8)); T2.set(o2, p(5, 'اگر تا کنیم', 1.8)); T3.set(o3, p(6, 'برابرند', 1.8));
      gA.set(p(2, 'زاویهٔ آ و', .8) * o0, G0.A, G0.B, G0.S, o0); gS.set(p(2, 'زاویهٔ سین باید', .8) * o0, G0.S, G0.B, G0.A, o0);
      chipAt(miss, 300, 470, p(2, 'گوشهٔ آ هم', .5) * o0);
      a1A.set(o1, T1.A, T1.S, T1.B, o1); a1E.set(o1, T1.S, [490, 427], T1.B, o1); a1S.set(p(3, 'زاویهٔ داخلی', 1) * o1, T1.S, T1.A, T1.B, o1, p(3, 'منهای صد و بیست', .5, .1) > .5 ? '60°' : '؟');
      a2A.set(o2, T2.A, T2.S, T2.B, o2); a2S.set(o2, T2.S, T2.A, T2.B, o2);
      a3A.set(o3, T3.A, T3.S, T3.B, o3); a3S.set(o3, T3.S, T3.A, T3.B, o3);
      chipAt(rule, 610, 150, p(2, 'باید برابر', .5));
      wb(e1, 610, 210, p(3, 'منهای صد و بیست', 1.2), 1 - p(5, 0, .5)); chipAt(e2, 610, 210, p(5, 'برابر نیستند', .5), p(6, 0, .5)); chipAt(e3, 610, 210, p(6, 'برابرند', .5));
      chipAt(r1, 610, 300, p(4, 'روی خط تقارن است', .5)); chipAt(r2, 610, 345, p(5, 'خط تقارن نیست', .5)); chipAt(r3, 610, 390, p(6, 'روی خط تقارن است', .5));
      pop(st1, 400, 200, p(4, 'روی هم می‌افتند', .5) * o1, .6); pop(st2, 420, 260, p(5, 'روی هم نمی‌افتند', .5) * o2, .6); pop(st3, 420, 260, p(6, 'روی خط تقارن است', .5) * o3, .6);
      chipAt(ans, 610, 470, p(7, 0, .6));
      thk(x, sh, 610, 300);
      bAt(bs, 610, 470, t, x, 7, .2);
    };
  };

  /* ───────── ص۱۱۷ تمرین ۵: در کدام شکل ب س نیمساز است؟ (چهار قاب مثل کتاب) ───────── */
  A.ex5 = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['ب س نیمساز زاویهٔ ب؟', 0, W(0, 'نیمساز')], ['کدام شکل؟', 0, W(0, 'کدام شکل')]], gap: 260 }), L = Q.layer;
    var PN = [[565, 212, '#e5dbff'], [195, 212, '#fff9c4'], [565, 385, '#ffe8dd'], [195, 385, '#dff3fb']];
    var pans = PN.map(function (q) { var c = g(L); var r = K.rr(c, q[0] - 172, q[1] - 82, 344, 164, 14, q[2], '#ced4da', 2); c.r = r; return c; });
    function o(k, q) { return [PN[k][0] + q[0], PN[k][1] + q[1]]; }
    function fig(k, B0, pts, col) {
      var c = pans[k], B = o(k, B0), out = { B: B }; Object.keys(pts).forEach(function (n2) { out[n2] = o(k, pts[n2]); });
      out.c = c; out.col = col; return out;
    }
    var F0 = fig(0, [-60, 55], { D: [110, 55], S: [-60, -66], A: [-60 - 65, 55 - 112.6] }, RED);
    var F1 = fig(1, [-40, 55], { D: [130, 55], A: [-40 - 65, 55 - 112.6], S: [-40 + 70, 55 - 121.2] }, BLUE);
    var F2 = fig(2, [0, -66], { A: [-110, 44], D: [110, 44], S: [0, 62], F: [0, 44] }, '#ae3ec9');
    var F3 = fig(3, [-55, 50], { A: [-115, -54], S: [5, -54], D: [105, 50] }, '#74b816');
    function line(f, a, b, w, dash) { var e = S(f.c, 'line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: dash ? INK : f.col, 'stroke-width': w || 3.5, 'stroke-linecap': 'round', 'stroke-dasharray': dash ? '7 5' : null }); return e; }
    function names(f, list) { list.forEach(function (q) { var e = nm(f.c, q[0], INK, 17); nmAt(e, f[q[1]], q[2], q[3], 1); }); }
    line(F0, F0.B, F0.D); line(F0, F0.B, F0.A); line(F0, F0.B, F0.S, 3, true); names(F0, [['ب', 'B', 0, 16], ['د', 'D', 14, 0], ['آ', 'A', -10, -10], ['س', 'S', 0, -12]]);
    line(F1, F1.B, F1.D); line(F1, F1.B, F1.A); line(F1, F1.B, F1.S, 3, true); names(F1, [['ب', 'B', 0, 16], ['د', 'D', 14, 0], ['آ', 'A', -10, -10], ['س', 'S', 12, -8]]);
    S(F2.c, 'path', { d: pathL([F2.B, F2.A, F2.D], true), fill: 'none', stroke: F2.col, 'stroke-width': 3.5 }); line(F2, F2.B, F2.S, 3, true); names(F2, [['ب', 'B', 0, -14], ['آ', 'A', -14, 0], ['د', 'D', 14, 0], ['س', 'F', -12, 14]]);
    line(F3, F3.A, F3.S); line(F3, F3.A, F3.B); line(F3, F3.B, F3.D); line(F3, F3.B, F3.S, 3, true); names(F3, [['آ', 'A', -12, -6], ['س', 'S', 12, -10], ['ب', 'B', -4, 16], ['د', 'D', 14, 0]]);
    /* داده‌های کتاب */
    var g0a = ang(pans[0], { col: INK, r: 38, txt: '30°', size: 15, lr: 16 }), g0r = rtm(pans[0], INK);
    var g1a = ang(pans[1], { col: INK, r: 30, txt: '60°', size: 15, lr: 14 }), g1t = ang(pans[1], { col: INK, r: 64, nofill: true, txt: '120°', size: 15, lr: 14, la: 22 }), g1q = ang(pans[1], { col: PNK, r: 36, txt: '؟', size: 15, lr: 14 });
    var g2r = rtm(pans[2], INK), g2f = rtm(pans[2], INK), g2a = ang(pans[2], { col: INK, r: 30, txt: '45°', size: 14, lr: 14 }), g2q = ang(pans[2], { col: PNK, r: 30, txt: '؟', size: 14, lr: 14 });
    var g3a = ang(pans[3], { col: INK, r: 22, txt: '60°', size: 14, lr: 14 }), g3s = ang(pans[3], { col: INK, r: 22, txt: '60°', size: 14, lr: 14 }), g3t = ang(pans[3], { col: INK, r: 58, nofill: true, txt: '120°', size: 14, lr: 13, la: -24 });
    var g3u = ang(pans[3], { col: ORA, r: 28, txt: '؟', size: 14, lr: 12 }), g3q = ang(pans[3], { col: PNK, r: 30, txt: '؟', size: 14, lr: 14 }), g3tri = poly(pans[3], 'none', 'rgba(255,212,59,.45)', 0);
    var stamps = [cross(L, .55), tick(L, .55), tick(L, .55), tick(L, .55)];
    var meth = pc(sv, L, 'دو قسمت برابر؟ ← نیمساز', '#fff', C.teal, 17);
    var E = [[pc(sv, L, '۳۰ و ۹۰ برابر نیستند', RED, '#fff5f5', 16), null], [eqc(sv, L, '120 − 60 = 60', GRN, 17), null], [eqc(sv, L, '90 − 45 = 45', GRN, 17), null], [eqc(sv, L, '180 − 120 = 60', ORA, 17), eqc(sv, L, '120 − 60 = 60', GRN, 17)]];
    var ans = pc(sv, L, 'جواب: همه به جز شکل بالا و راست', '#fff', GRN, 17);
    var thk = think(sv, L), bs = K.burst(L, 16), SI = [2, 3, 4, 5];
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x), act = -1;
      for (var k = 0; k < 4; k++) if (x.cues[SI[k]] != null && t >= x.cues[SI[k]]) act = k;
      if (x.cues[7] != null && t >= x.cues[7]) act = -1;
      pans.forEach(function (c, k) { op(c, sh); c.r.setAttribute('stroke', act === k ? ORA : '#ced4da'); c.r.setAttribute('stroke-width', act === k ? 4.5 : 2); });
      g0a.set(1, F0.B, F0.A, F0.S, 1 + .4 * glow(p(2, 'سی درجه است', 1.4))); g0r.set(1, F0.B, F0.D, F0.S, 13 + 6 * glow(p(2, 'با علامت گوشه', 1.4)));
      g1a.set(1, F1.B, F1.A, F1.S); g1t.set(1, F1.B, F1.D, F1.A, 1 + .4 * glow(p(3, 'کمان بزرگ', 1.4))); g1q.set(p(3, 'قسمت دیگر', 1), F1.B, F1.D, F1.S, 1, p(3, 'شصت درجه. برابرند', .5) > .5 ? '60°' : '؟');
      g2r.set(1 + glow(p(4, 'علامت گوشه', 1.4)), F2.B, F2.A, F2.D, 12); g2f.set(1, F2.F, F2.B, F2.D, 10); g2a.set(1, F2.B, F2.A, F2.F);
      g2q.set(p(4, 'قسمت دیگر', 1), F2.B, F2.F, F2.D, 1, p(4, 'برابرند', .5) > .5 ? '45°' : '؟');
      g3a.set(1, F3.A, F3.S, F3.B); g3s.set(1, F3.S, F3.A, F3.B); g3t.set(1, F3.B, F3.D, F3.A);
      g3tri.set(p(5, 'مثلث بالایی', 1), [F3.A, F3.S, F3.B], p(5, 'مثلث بالایی', 1) * (1 - p(6, 0, .6)));
      g3u.set(p(5, 'زاویهٔ آ بِ سین', 1), F3.B, F3.A, F3.S, 1, p(5, 'شصت درجه است', .5) > .5 ? '60°' : '؟');
      g3q.set(p(6, 'قسمت دیگر', 1), F3.B, F3.D, F3.S, 1, p(6, 'برابرند', .5) > .5 ? '60°' : '؟');
      var ST = [[2, 'پس نیمساز نیست'], [3, 'پس نیمساز است'], [4, 'پس نیمساز است'], [6, 'پس نیمساز است']];
      stamps.forEach(function (s, k) { pop(s, PN[k][0] + 145, PN[k][1] - 56, p(ST[k][0], ST[k][1], .5) * sh, .55); });
      chipAt(meth, 380, 298, p(1, 0, .6), p(2, 0, .5));
      E.forEach(function (e, k) {
        var on = act === k ? 1 : 0, i0 = SI[k], a1 = k === 0 ? p(2, 'برابر نیستند', .5) : k === 3 ? p(5, 'صد و هشتاد منهای', 1.2) : p(i0, 'منهای', 1.2);
        if (k === 0) chipAt(e[0], 380, 492, a1 * on); else wb(e[0], k === 3 ? 520 : 380, 492, a1, on);
        if (e[1]) wb(e[1], 240, 492, p(6, 'منهای', 1.2), on);
      });
      chipAt(ans, 380, 492, p(7, 0, .6));
      thk(x, sh, 380, 298);
      bAt(bs, 380, 492, t, x, 7, .3);
    };
  };

  /* ───────── جمع‌بندی ───────── */
  A.summary = function (sv, cx) {
    var W = Wm(cx), bd = K.board(sv, { c1: '#fffdf5', c2: '#fff0f6' });
    var rows = [['#fff0f6', C.pink, 74], ['#f3f0ff', C.violet, 180], ['#ebfbee', C.green, 286], ['#e7f5ff', C.blue, 392]].map(function (r, i) {
      var c = K.card(sv, sv, 716, 96, { fill: r[0], stroke: r[1] });
      var n = g(c); S(n, 'circle', { cx: 318, cy: 0, r: 22, fill: r[1] }); T(n, 318, 2, String(i + 1), { size: 24, fill: '#fff', w: 900 });
      return { c: c, y: r[2] };
    });
    var lay = g(sv);
    var t1 = lab(sv, lay, 'مجموع زاویه‌های هر مثلث = ۱۸۰°', { size: 19, bg: '#fff', fill: C.pink, stroke: C.pink });
    var O1 = [120, 100], ps = [piece(lay, PK, 34), piece(lay, PV, 34), piece(lay, PB, 34)], l1 = S(lay, 'line', { x1: 60, x2: 180, y1: 100, y2: 100, stroke: INK, 'stroke-width': 3 }); op(l1, 0);
    var t2 = lab(sv, lay, 'داخلی + بیرونی کنارش = ۱۸۰°', { size: 19, bg: '#fff', fill: C.violet, stroke: C.violet });
    var O2 = [120, 205], l2a = S(lay, 'line', { x1: 50, x2: 190, y1: 205, y2: 205, stroke: INK, 'stroke-width': 3 }), r2 = S(lay, 'line', { x1: O2[0], y1: O2[1], x2: pol(O2, 70, 60)[0], y2: pol(O2, 70, 60)[1], stroke: INK, 'stroke-width': 3 });
    var e2a = ang(lay, { col: PNK, r: 30 }), e2b = ang(lay, { col: GRN, r: 26 });
    var t3 = lab(sv, lay, 'نیمساز: زاویه را دو قسمت مساوی می‌کند', { size: 18, bg: '#fff', fill: C.green, stroke: C.green });
    var V3 = [80, 316], b3 = ray(lay, PNK, 2.5, '6 4'), h3a = ang(lay, { col: GRN, r: 40, nofill: true }), h3b = ang(lay, { col: PUR, r: 48, nofill: true });
    var g3s = g(lay); S(g3s, 'line', { x1: V3[0], y1: V3[1], x2: 190, y2: 316, stroke: INK, 'stroke-width': 3 }); var e3 = pol(V3, 82, 70); S(g3s, 'line', { x1: V3[0], y1: V3[1], x2: e3[0].toFixed(1), y2: e3[1].toFixed(1), stroke: INK, 'stroke-width': 3 }); op(g3s, 0);
    var t4 = lab(sv, lay, 'دو زاویهٔ برابر ← نیمساز = خط تقارن', { size: 18, bg: '#fff', fill: C.blue, stroke: C.blue });
    var B4 = [120, 352], A4 = [70, 424], S4 = [170, 424], g4s = g(lay); S(g4s, 'path', { d: pathL([B4, A4, S4], true), fill: '#fff', stroke: BLUE, 'stroke-width': 3 }); op(g4s, 0); S(g4s, 'line', { x1: 120, y1: 345, x2: 120, y2: 432, stroke: INK, 'stroke-width': 2, 'stroke-dasharray': '5 4' });
    var gh4 = g(lay); S(gh4, 'path', { d: pathL([B4, A4, [120, 424]], true), fill: 'rgba(255,146,43,.45)', stroke: ORA, 'stroke-width': 2 });
    var bye = K.card(sv, sv, 520, 64, { fill: C.teal, stroke: '#e0b04a', sw: 4 }); T(bye, 0, 2, 'خسته نباشی! آموزگارت، مهدی شریفیان', { size: 26, fill: '#fff', w: 900, raw: true });
    var bs = K.burst(sv, 22);
    return function (t, P, x) {
      var p = PPf(P, W); bd.set(x.clk);
      rows.forEach(function (r, k) { pop(r.c, 380, r.y, p(k + 1, 0, .6)); });
      pop(t1, 450, 74, p(1, .1, .6)); op(l1, p(1, 0, .5));
      var k1 = p(1, 'سه گوشه', 1.4); ps[0].set(p(1, 0, .5), l2([70, 60], O1, k1), 0, 60); ps[1].set(p(1, 0, .5), l2([120, 40], O1, k1), lerp(240, 420, k1), 80); ps[2].set(p(1, 0, .5), l2([170, 60], O1, k1), 140, 40);
      pop(t2, 450, 180, p(2, .1, .6)); op(l2a, p(2, 0, .5)); op(r2, p(2, 0, .5)); e2a.set(p(2, 'زاویهٔ بیرونی', 1), O2, [190, 205], pol(O2, 70, 60)); e2b.set(p(2, 'زاویهٔ داخلی', 1), O2, pol(O2, 70, 60), [50, 205]);
      pop(t3, 450, 286, p(3, .1, .6)); op(g3s, p(3, 0, .5)); b3.set(p(3, 'نیم‌خطی', 1.2), V3, pol(V3, 112, 35)); h3a.set(p(3, 'دو زاویهٔ مساوی', 1), V3, [190, 316], pol(V3, 10, 35)); h3b.set(p(3, 'دو زاویهٔ مساوی', 1, .04), V3, pol(V3, 10, 35), e3);
      pop(t4, 450, 392, p(4, .1, .6)); op(g4s, p(4, 0, .5)); var fo = p(4, 'نیمساز زاویهٔ سوم', 1.4); flipL(gh4, 120, 380, 90, fo); op(gh4, fo > 0 ? 1 : 0);
      pop(bye, 380, 488, p(5, 0, .7));
      bs.set(380, 488, x.cues[5] == null ? 0 : cl((t - x.cues[5] - .2) / 1.6));
    };
  };

  /* ═════════ روند حل: نقشهٔ قدم‌ها ═════════ */
  var EX = {
    tower: { st: [['گوشهٔ کاغذ', 1, 'گوشهٔ یک کاغذ'], ['راست', 2, 'گوشهٔ کاغذ درست'], ['تند', 3, 'تنگ‌تر'], ['باز', 4, 'بازتر'], ['نتیجه', 5, 'هر سه نوع']] },
    tear: { st: [['رسم و رنگ', 2, 'یک مثلث'], ['بریدن', 3, 'با قیچی'], ['چیدن روی خط', 4, 'یک خط راست'], ['۱۸۰ درجه', 7, 'صد و هشتاد'], ['نقاله', 8, 'با نقاله'], ['نتیجه', 9, 'جای خالی']] },
    wires: { st: [['خواندن شکل', 1, 'اول شکل'], ['مثلث', 2, 'یک مثلث'], ['جمع', 3, 'جمع می‌کنیم'], ['کم از ۱۸۰', 4, 'کم می‌کنیم'], ['امتحان', 5, 'امتحان']] },
    three: { st: [['روش', 1, 'روش ما'], ['زاویهٔ بیرونی', 2, 'بیرون مثلث'], ['شکل راست', 4, 'حالا در مثلث'], ['شکل وسط', 5, 'شکل وسط'], ['شکل چپ', 6, 'شکل سمت چپ']] },
    example: { st: [['شرط', 1, 'شرط'], ['تکهٔ اول', 2, 'تکهٔ اول'], ['تکهٔ دوم', 3, 'تکهٔ دوم'], ['امتحان', 4, 'امتحان'], ['مثال دیگر', 5, 'مثال‌های دیگر']] },
    which: { st: [['روش', 1, 'برای هر مورد'], ['الف', 2, 'الف'], ['ب', 3, 'چهل و چهل'], ['پ', 4, 'سی و هفتاد'], ['ت', 5, 'سه تا'], ['ث', 6, 'ده و نود'], ['جواب', 7, 'جواب']] },
    protr: { st: [['نقاله روی رأس', 2, 'مرکز نقاله'], ['اندازه', 3, 'شروع می‌کنیم'], ['نصف', 4, 'نصف هشتاد'], ['نیم‌خط', 5, 'با خط‌کش'], ['امتحان', 6, 'امتحان']] },
    draw3: { st: [['روش', 1, 'چهار گام'], ['۱۲۰ درجه', 2, 'زاویهٔ سمت راست'], ['۹۰ درجه', 4, 'زاویهٔ وسط'], ['۶۰ درجه', 5, 'زاویهٔ سمت چپ'], ['تا کردن', 6, 'تا کنی']] },
    bis3: { st: [['کلید', 1, 'کلید'], ['شکل راست', 2, 'شکل سمت راست'], ['شکل چپ', 4, 'شکل سمت چپ'], ['شکل پایین', 7, 'شکل پایین']] },
    whichbis: { st: [['روش', 1, 'وقتی نیمساز'], ['شکل راست', 2, 'شکل سمت راست'], ['شکل وسط', 4, 'شکل وسط'], ['شکل چپ', 7, 'شکل سمت چپ'], ['جواب', 8, 'جواب']] },
    ex1: { st: [['رابطه', 1, 'نیمساز است'], ['کل زاویهٔ س', 2, 'کل زاویهٔ سین'], ['نصف', 3, 'نصف می‌کند'], ['شکل چپ', 4, 'شکل سمت چپ']] },
    ex2: { st: [['علامت‌ها', 1, 'دو علامت'], ['نصف ۹۰', 2, 'نصف می‌کند'], ['مثلث بالا', 3, 'مثلث بالایی'], ['حساب', 4, 'نود و چهل'], ['امتحان', 5, 'امتحان']] },
    tree: { st: [['ساختن شکل', 1, 'اول شکل'], ['مثلث', 2, 'یک مثلث'], ['حساب', 3, 'هفتاد و نود'], ['معنی', 4, 'یعنی']] },
    symm: { st: [['تا کردن', 1, 'تا کنیم'], ['شرط', 2, 'باید برابر'], ['مثلث راست', 3, 'مثلث سمت راست'], ['مثلث چپ', 5, 'مثلث سمت چپ'], ['مثلث پایین', 6, 'مثلث پایین'], ['جواب', 7, 'جواب']] },
    ex5: { st: [['آزمون', 1, 'همان آزمون'], ['بالا راست', 2, 'شکل بالا و راست'], ['بالا چپ', 3, 'شکل بالا و چپ'], ['پایین راست', 4, 'شکل پایین و راست'], ['پایین چپ', 5, 'شکل پایین و چپ'], ['جواب', 7, 'جواب']] }
  };
  TB.solve(A, EX);
  return A;
});
