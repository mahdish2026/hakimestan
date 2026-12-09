/*!
 * math-film/darsad/anim.js — پویانمایی صحنه‌های فیلم «درصد» (صفحه‌های ۹۳ تا ۹۷ ریاضی پنجم)
 * هر پرسش: تصویر رنگی تازه (img/aNN.jpg) ← صحنهٔ زنده و هم‌گام با گفتار. ابزارها: ../anim-kit.js
 * قاعده: هیچ عددی یکهو ظاهر نمی‌شود؛ کسرهای مساوی با کمان‌های ×k و ÷k ساخته می‌شوند، جدول صدتایی و نوار ده‌قسمتی هم‌زمان پر می‌شوند.
 */
MATHFILM.anims(function (K) {
  'use strict';
  var C = K.C, g = K.g, S = K.S, T = K.T, at = K.at, op = K.op, pop = K.pop, rise = K.rise, cl = K.cl, eio = K.eio, eo = K.eo, lerp = K.lerp, fa = K.fa;
  var A = {};
  function Wf(cx) { return function (i, n, off) { return K.when(cx, i, n, off); }; }
  /* چیپ عبارت: کوچک پیدا می‌شود، بعد جزءبه‌جزء نوشته می‌شود و جوابش از صفر می‌شمارد */
  function wb(el, x, y, a, fade) { pop(el, x, y, cl(a * 4) * (fade == null ? 1 : fade)); K.build(el, el.full, a); return el; }
  function wt(el, a) { K.build(el, el.full, a); op(el, cl(a * 4)); return el; }
  function txt(p, x, y, s, o) { var e = T(p, x, y, s, o); e.full = s; return e; }
  function setT(el, s) { s = fa(s); if (el.__s !== s) { el.__s = s; el.textContent = s; } }
  function fillc(el, col) { if (el.__f !== col) { el.__f = col; el.setAttribute('fill', col); } }
  function roll(v0, v1, a) { return Math.round(lerp(v0, v1, eo(a))); }
  function ch(sv, p, s, o) { o = o || {}; var c = K.chip(sv, p, s, { size: o.size || 22, ltr: o.ltr !== false, bg: o.bg || '#fff', fill: o.fill || C.ink, stroke: o.stroke || 'none', shadow: o.shadow }); c.full = s; return c; }
  function lab(sv, p, s, o) { o = o || {}; o.ltr = false; return ch(sv, p, s, o); }
  /* جرقه درست در لحظهٔ (جملهٔ i، درصد f) */
  function bAt(bs, x0, y0, t, x, i, f) { var c0 = x.cues[i]; if (c0 == null) { bs.set(0, 0, 0); return; } bs.set(x0, y0, cl((t - (c0 + (f || 0) * (x.ends[i] - c0))) / 1.6)); }

  /* صحنهٔ پرسش: تصویر بزرگ + برچسب‌های داده (از چند جمله)، بعد تصویر به گوشه می‌رود.  o.chips = [[متن, جمله, درصد, bg, fill, ltr]] ، o.until = جمله‌ای که با پایانش تصویر کوچک می‌شود */
  function qs(sv, cx, o) {
    o = o || {};
    var bd = K.board(sv, o.board), main = g(sv), AR = K.art(sv, cx.art), chips = [];
    (o.chips || []).forEach(function (s) { chips.push({ el: K.chip(sv, sv, s[0], { size: o.cs || 24, bg: s[3] || '#fff', fill: s[4] || C.ink, stroke: s[3] ? 'none' : '#ffd43b', ltr: s[5] }), i: s[1], f: s[2] }); });
    var u = o.until || 0;
    return { layer: main, draw: function (t, P, x) {
      bd.set(x.clk);
      var e = x.ends[u] != null ? x.ends[u] : x.e0, sh = eio(cl((t - (e - .9)) / 1.1));
      AR.set(1 - sh, t);
      var n = chips.length;
      chips.forEach(function (c, k) { pop(c.el, 380 + (k - (n - 1) / 2) * (o.gap || 200), 448, P(c.i, c.f, .6) * (1 - sh)); });
      op(main, sh); return sh;
    } };
  }

  /* ───── زنجیرهٔ کسرهای مساوی: کمان ×k یا ÷k بالای صورت و زیر مخرج کشیده می‌شود و عدد تازه روی کمان می‌پرد و می‌شمارد ─────
     o = {x:[…], y, size, items:[[صورت, مخرج], …], ops:[null, '÷ 2', …], hl: شمارهٔ کسر پررنگ} */
  function fchain(sv, p, o) {
    var fs = o.size || 34, y = o.y, xs = o.x, c = g(p), F = [], yN = y - fs * .62, yD = y + fs * .66;
    o.items.forEach(function (it, k) {
      var col = k === o.hl ? C.pink : C.ink;
      var w = Math.max(String(it[0]).length, String(it[1]).length) * fs * .62 + fs * .4;
      /* هالهٔ زرد پشت صورت و مخرج: وقتی همین عدد دارد ضرب یا تقسیم می‌شود روشن می‌شود */
      var gN = K.rr(c, xs[k] - w / 2 - 6, yN - fs * .62, w + 12, fs * 1.24, fs * .45, '#ffe066'), gD = K.rr(c, xs[k] - w / 2 - 6, yD - fs * .62, w + 12, fs * 1.24, fs * .45, '#ffe066');
      op(gN, 0); op(gD, 0);
      var l = S(c, 'line', { y1: y, y2: y, stroke: col, 'stroke-width': Math.max(3, fs / 10), 'stroke-linecap': 'round' });
      var eq = k ? T(c, (xs[k - 1] + xs[k]) / 2 + (o.eqd || 0), y, '=', { size: fs * .9, ltr: true, w: 900, fill: '#868e96', raw: true }) : null;
      var ocol = (o.ops[k] || '').charAt(0) === '÷' ? C.blue : C.orange;
      var aT = k && o.ops[k] ? K.arc(sv, c, xs[k - 1] + 8, xs[k] - 8, y - fs * 1.32, true, o.ops[k], ocol) : null;
      var aB = k && o.ops[k] ? K.arc(sv, c, xs[k - 1] + 8, xs[k] - 8, y + fs * 1.38, false, o.ops[k], ocol) : null;
      var n = T(c, xs[k], yN, '', { size: fs, ltr: true, w: 900, fill: col }), d = T(c, xs[k], yD, '', { size: fs, ltr: true, w: 900, fill: col });
      F.push({ n: n, d: d, l: l, w: w, eq: eq, aT: aT, aB: aB, v: it, x: xs[k], col: col, gN: gN, gD: gD, opS: o.ops[k] });
    });
    function calc(ar, a, v0, opS, v1) { if (!ar || !ar.lb) return; var s2 = a > .3 && a < .995 ? v0 + ' ' + opS + ' = ' + v1 : opS; if (ar.lb.__c !== s2) { ar.lb.__c = s2; ar.lb.set(s2); } }
    function line(f, a) { var h = f.w / 2 * eio(a); f.l.setAttribute('x1', (f.x - h).toFixed(1)); f.l.setAttribute('x2', (f.x + h).toFixed(1)); op(f.l, a > 0 ? 1 : 0); }
    function hop(el, a, x1, y1, x2, y2, v0, v1, dir, col) {
      if (a <= 0) { op(el, 0); return; }
      var e = eio(a); el.setAttribute('x', lerp(x1, x2, e).toFixed(1)); el.setAttribute('y', (lerp(y1, y2, e) + dir * Math.sin(e * Math.PI) * fs * 1.05).toFixed(1));
      setT(el, v0 == null ? v1 : roll(v0, v1, a)); op(el, 1); fillc(el, a < 1 ? C.orange : col);
    }
    return { g: c, F: F, yN: yN, yD: yD, fs: fs,
      /* کسر اول: خط کسری کشیده می‌شود؛ صورت و مخرج یا از جای داده (src) پرواز می‌کنند یا از صفر می‌شمارند */
      show: function (aN, aD, src) {
        var f = F[0]; line(f, cl(Math.max(aN, aD) * 2.5));
        if (src && src.n) hop(f.n, aN, src.n[0], src.n[1], f.x, yN, null, f.v[0], -1, f.col); else hop(f.n, aN, f.x, yN, f.x, yN, 0, f.v[0], 0, f.col);
        if (src && src.d) hop(f.d, aD, src.d[0], src.d[1], f.x, yD, null, f.v[1], 1, f.col); else hop(f.d, aD, f.x, yD, f.x, yD, 0, f.v[1], 0, f.col);
      },
      /* قدم k: aD = کمان پایین و مخرج تازه، aN = کمان بالا و صورت تازه */
      step: function (k, aD, aN) {
        var f = F[k], pf = F[k - 1], m = Math.max(aD, aN);
        if (f.eq) op(f.eq, cl(m * 4));
        if (f.aB) f.aB.set(cl(aD / .45)); if (f.aT) f.aT.set(cl(aN / .45));
        /* عدد مبدأ می‌درخشد و برچسب کمان، خودِ حساب را نشان می‌دهد: «۲۴ ÷ ۲ = ۱۲» */
        var glow = function (u) { return u > 0 && u < .62 ? Math.sin(u / .62 * Math.PI) : 0; };
        op(pf.gN, .85 * glow(aN)); op(pf.gD, .85 * glow(aD));
        calc(f.aT, aN, pf.v[0], f.opS, f.v[0]); calc(f.aB, aD, pf.v[1], f.opS, f.v[1]);
        hop(f.d, cl((aD - .4) / .6), pf.x, yD, f.x, yD, pf.v[1], f.v[1], 1, f.col);
        hop(f.n, cl((aN - .4) / .6), pf.x, yN, f.x, yN, pf.v[0], f.v[0], -1, f.col);
        line(f, cl((m - .35) / .3));
      },
      fade: function (a) { op(c, a); }
    };
  }
  /* «۱۶٪» از صورتِ کسر بلند می‌شود و سر جایش می‌نشیند */
  function flyChip(sv, p, str, o) {
    o = o || {}; var c = K.chip(sv, p, str, { size: o.size || 26, ltr: true, bg: o.bg || C.pink, fill: o.fill || '#fff', stroke: 'none' });
    return { g: c, set: function (a, x1, y1, x2, y2, h) { if (a <= 0) { op(c, 0); return; } var e = eio(a); at(c, lerp(x1, x2, e), lerp(y1, y2, e) - Math.sin(e * Math.PI) * (h == null ? 50 : h), lerp(.55, 1, e)); op(c, 1); } };
  }
  /* جدول خانه‌ای: cells به ترتیب ردیف‌به‌ردیف (از چپ)؛ rtl(i) = شمارهٔ خانه برای پر شدن از راست */
  function grid(p, x0, y0, nc, nr, cs, o) {
    o = o || {}; var c = g(p), cells = [], gp = o.gap == null ? 2 : o.gap;
    if (o.frame !== false) K.rr(c, x0 - 4, y0 - 4, nc * cs + 8 - gp, nr * cs + 8 - gp, 6, '#fff', o.stroke || '#adb5bd', 2);
    for (var r = 0; r < nr; r++) for (var q = 0; q < nc; q++) cells.push(S(c, 'rect', { x: x0 + q * cs, y: y0 + r * cs, width: cs - gp, height: cs - gp, rx: o.rx == null ? 3 : o.rx, fill: o.fill || '#f1f3f5' }));
    c.cells = cells; c.nc = nc; c.nr = nr; c.cs = cs; c.x0 = x0; c.y0 = y0;
    c.rtl = function (i) { var r = Math.floor(i / nc), q = nc - 1 - i % nc; return cells[r * nc + q]; };
    c.pos = function (r, q) { return [x0 + q * cs + (cs - gp) / 2, y0 + r * cs + (cs - gp) / 2]; };
    return c;
  }
  /* نوار n قسمتی (قسمت ۰ سمت راست، مثل خواندن فارسی) با برچسب هر قسمت */
  function bar(sv, p, x0, y, w, h, n, o) {
    o = o || {}; var c = g(p), pw = w / n, parts = [], labs = [];
    K.rr(c, x0 - 4, y - h / 2 - 4, w + 8, h + 8, 12, '#fff', o.stroke || '#495057', 3);
    for (var i = 0; i < n; i++) {
      var xx = x0 + w - (i + 1) * pw;
      parts.push(S(c, 'rect', { x: xx + 2, y: y - h / 2 + 2, width: pw - 4, height: h - 4, rx: 6, fill: o.fill || '#f1f3f5' }));
      labs.push(T(c, xx + pw / 2, y + (o.ly || 0), '', { size: o.ls || 15, ltr: true, w: 900, fill: o.lc || C.ink }));
    }
    c.parts = parts; c.labs = labs; c.pw = pw; c.cx = function (i) { return x0 + w - (i + .5) * pw; }; c.y = y; c.h = h;
    c.edge = function (i) { return x0 + w - i * pw; };
    return c;
  }
  /* آکولاد افقی که از وسط باز می‌شود */
  function brace(p, col) {
    var c = g(p), pa = S(c, 'path', { fill: 'none', stroke: col || C.violet, 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
    return { g: c, set: function (a, x1, x2, y, up) {
      if (a <= 0) { op(c, 0); return; } op(c, 1);
      var s = up ? -1 : 1, m = (x1 + x2) / 2, e = eio(a), xa = lerp(m - 9, Math.min(x1, x2), e), xb = lerp(m + 9, Math.max(x1, x2), e), h = 9 * s;
      pa.setAttribute('d', 'M' + xa.toFixed(1) + ' ' + y + ' l0 ' + h + ' L' + (m - 9) + ' ' + (y + h) + ' l9 ' + h + ' l9 ' + (-h) + ' L' + xb.toFixed(1) + ' ' + (y + h) + ' l0 ' + (-h));
    } };
  }
  /* خط قرمز رویِ یک جواب نادرست */
  function strike(p) { var c = g(p), l1 = S(c, 'line', { stroke: C.red, 'stroke-width': 5, 'stroke-linecap': 'round' }); return { g: c, set: function (a, x1, y1, x2, y2) { if (a <= 0) { op(c, 0); return; } op(c, 1); var e = eio(a); l1.setAttribute('x1', x1); l1.setAttribute('y1', y1); l1.setAttribute('x2', lerp(x1, x2, e).toFixed(1)); l1.setAttribute('y2', lerp(y1, y2, e).toFixed(1)); } }; }

  /* ───────── شروع فیلم: کارت درس ───────── */
  A.intro = function (sv, cx) {
    var W = Wf(cx), bd = K.board(sv), art = K.art(sv, cx.art);
    var rib = g(sv); K.rr(rib, -180, -40, 360, 80, 40, C.teal); T(rib, 0, 2, 'درصد', { size: 44, fill: '#fff', w: 900 });
    var chp = g(sv); K.rr(chp, -170, -22, 340, 44, 22, '#ffd43b'); T(chp, 0, 1, 'ریاضی پنجم · فصل ۳', { size: 22, fill: '#5c3d00', w: 900 });
    /* برچسب تخفیف */
    var tag = K.card(sv, sv, 200, 160, { fill: '#fff5f5', stroke: '#ff8787' });
    var tg = g(tag); S(tg, 'path', { d: 'M-62 -34 L40 -34 L72 0 L40 34 L-62 34 Z', fill: C.red, transform: 'rotate(-8)' }); S(tg, 'circle', { cx: 46, cy: -6, r: 6, fill: '#fff', transform: 'rotate(-8)' });
    T(tg, -12, -6, '10%', { size: 34, fill: '#fff', ltr: true, w: 900 }); T(tag, 0, 56, 'تخفیف', { size: 22, w: 900 });
    /* پاکت شیر */
    var milk = K.card(sv, sv, 200, 160, { fill: '#f1f8ff', stroke: '#74c0fc' });
    S(milk, 'path', { d: 'M-34 -46 L34 -46 L46 -26 L46 50 L-46 50 L-46 -26 Z', fill: '#fff', stroke: C.blue, 'stroke-width': 3 }); S(milk, 'path', { d: 'M-46 -26 L46 -26', stroke: C.blue, 'stroke-width': 3 });
    T(milk, 0, 2, '3%', { size: 30, fill: C.blue, ltr: true, w: 900 }); T(milk, 0, 32, 'چربی', { size: 18, fill: C.blue, w: 800 });
    /* باتری گوشی: پر می‌شود و عددش هم‌زمان می‌شمارد */
    var bat = K.card(sv, sv, 200, 160, { fill: '#ebfbee', stroke: '#69db7c' });
    K.rr(bat, -60, -34, 112, 54, 10, '#fff', '#2b8a3e', 4); K.rr(bat, 52, -18, 10, 22, 3, '#2b8a3e');
    var bfill = K.rr(bat, -54, -28, 0, 42, 6, '#51cf66'); var btx = T(bat, 0, 50, '', { size: 28, fill: C.green, ltr: true, w: 900 });
    var big = g(sv); S(big, 'circle', { r: 46, fill: C.pink }); T(big, 0, 3, '%', { size: 58, fill: '#fff', ltr: true, w: 900, raw: true });
    var boy = K.kid(sv, sv, 150, 300, { s: .85, shirt: '#2f9e44' }), girl = K.kid(sv, sv, 610, 300, { s: .85, girl: true, shirt: '#1c7ed6', ph: 1.3 });
    var note = K.card(sv, sv, 320, 120, { fill: '#fff9db', stroke: '#fab005' });
    T(note, 0, -22, 'اول خودت فکر کن', { size: 26, w: 900, raw: true }); T(note, 0, 26, 'جوابت را بنویس، بعد «ادامه»', { size: 24, fill: C.green, w: 900, raw: true });
    var bs = K.burst(sv, 18);
    var fTag = W(1, 'برچسب تخفیف'), fMilk = W(1, 'شیر و ماست'), fBat = W(1, 'باتری گوشی'), fWhat = W(1, 'درصد دقیقاً');
    return function (t, P, x) {
      bd.set(x.clk);
      var sh = P(1, 0, 1.1); art.set(1 - sh, t);
      pop(rib, 380, 372, P(0, .1, .8) * (1 - sh)); pop(chp, 380, 436, P(0, .3, .7) * (1 - sh));
      var out = 1 - P(2, 0, .8);
      pop(tag, 150, 230, P(1, fTag, .7) * out); pop(milk, 380, 230, P(1, fMilk, .7) * out); pop(bat, 610, 230, P(1, fBat, .7) * out);
      var bp = P(1, fBat + .02, 2.2); bfill.setAttribute('width', (100 * .8 * bp).toFixed(1)); setT(btx, Math.round(80 * eo(bp)) + '%');
      pop(big, 380, 400, P(1, fWhat, .7) * out); at(big, 380, 400, P(1, fWhat, .7) * out * (1 + .06 * Math.sin(x.clk * 4)));
      var k2 = P(2, 0, .8);
      op(boy.g, k2); op(girl.g, k2); boy.set(x.clk, { arm: 140 + Math.sin(x.clk * 5) * 18 }); girl.set(x.clk, { arm2: -140 + Math.sin(x.clk * 5 + 1) * 18 });
      pop(note, 380, 300, P(2, .25, .7));
      bAt(bs, 380, 400, t, x, 1, fWhat);
    };
  };

  /* ───────── ۱) نمودار ورزش‌ها ← جدول صدتایی ───────── */
  var SPORT = [['فوتبال', 33, '#e03131'], ['والیبال', 20, '#94d82d'], ['بسکتبال', 17, '#9c36b5'], ['تنیس روی میز', 16, '#22b8cf'], ['بدمینتون', 8, '#1c7ed6'], ['شطرنج', 6, '#f59f00']];
  function slicePath(x0, y0, r, a0, a1) {
    if (a1 - a0 < .0005) return 'M' + x0 + ' ' + y0;
    var p0 = [x0 + r * Math.cos(a0), y0 + r * Math.sin(a0)], p1 = [x0 + r * Math.cos(a1), y0 + r * Math.sin(a1)];
    return 'M' + x0 + ' ' + y0 + ' L' + p0[0].toFixed(1) + ' ' + p0[1].toFixed(1) + ' A' + r + ' ' + r + ' 0 ' + (a1 - a0 > Math.PI ? 1 : 0) + ' 1 ' + p1[0].toFixed(1) + ' ' + p1[1].toFixed(1) + ' Z';
  }
  A.chart = function (sv, cx) {
    var W = Wf(cx), Q = qs(sv, cx, { chips: [['مسابقه‌های ورزشی', 0, W(0, 'مسابقه‌های ورزشی'), '#fff3bf', '#7a4b00'], ['نمودار دایره‌ای', 0, W(0, 'نمودار دایره‌ای'), '#e7f5ff', C.blue]], gap: 260 }), L = Q.layer;
    var PX = 190, PY = 290, PR = 105;
    var pie = g(L); S(pie, 'circle', { cx: PX, cy: PY, r: PR + 4, fill: '#fff', stroke: '#ced4da', 'stroke-width': 3, 'stroke-dasharray': '8 6' });
    var sl = SPORT.map(function (s) { return S(pie, 'path', { fill: s[2], stroke: '#fff', 'stroke-width': 2 }); });
    var pl = SPORT.map(function () { return T(pie, 0, 0, '', { size: 17, fill: '#fff', ltr: true, w: 900, stroke: 'rgba(0,0,0,.35)', sw: 3 }); });
    var leg = SPORT.map(function (s) { return lab(sv, L, s[0], { size: 16, bg: s[2], fill: '#fff' }); });
    var G1 = grid(L, 420, 150, 10, 10, 26);
    var cap = lab(sv, L, '100 خانه = 100 ورزشکار', { size: 19, bg: '#fff9db', fill: '#7a4b00' });
    var c33 = lab(sv, L, '33 خانه از 100 خانه', { size: 19, bg: '#fff5f5', fill: C.red });
    var sum = ch(sv, L, '33 + 20 + 17 + 16 + 8 + 6 = 100', { size: 18, bg: '#fff', stroke: '#74c0fc' });
    var all = lab(sv, L, '100% یعنی همه', { size: 20, bg: C.green, fill: '#fff' });
    var most = lab(sv, L, 'بیشترین', { size: 17, bg: '#fff5f5', fill: C.red, stroke: C.red }), least = lab(sv, L, 'کمترین', { size: 17, bg: '#fff4e6', fill: '#e67700', stroke: '#e67700' });
    /* کارت علامت درصد */
    var pc = K.card(sv, L, 330, 230, { fill: '#fffdf5', stroke: C.pink, sw: 4 });
    var pcT = T(pc, 0, -78, 'درصد = چند تا از هر 100 تا', { size: 24, w: 900, fill: C.ink });
    var sym = g(pc), slash = S(sym, 'line', { x1: 34, y1: -40, x2: -34, y2: 80, stroke: C.pink, 'stroke-width': 12, 'stroke-linecap': 'round', 'stroke-dasharray': 140, 'stroke-dashoffset': 140 });
    var o1 = S(sym, 'circle', { cx: -30, cy: -14, r: 18, fill: 'none', stroke: C.pink, 'stroke-width': 10, 'stroke-dasharray': 114, 'stroke-dashoffset': 114 });
    var o2 = S(sym, 'circle', { cx: 30, cy: 56, r: 18, fill: 'none', stroke: C.pink, 'stroke-width': 10, 'stroke-dasharray': 114, 'stroke-dashoffset': 114 });
    var bs = K.burst(L, 18);
    var fG = W(1, 'جدول ده در ده'), fF = W(2, 'از هر صد نفر'), fS = [fF, W(3, 'والیبال'), W(3, 'بسکتبال'), W(3, 'تنیس'), W(3, 'بدمینتون'), W(3, 'شطرنج')], si = [2, 3, 3, 3, 3, 3], du = [3.4, 1.4, 1.3, 1.3, 1, 1];
    var fSum = W(4, 'سی و سه و بیست'), fAll = W(4, 'صد درصد یعنی'), fMost = W(5, 'فوتبال'), fLeast = W(5, 'شطرنج'), fSl = W(6, 'یک خط کج'), fO = W(6, 'دو دایره');
    return function (t, P, x) {
      Q.draw(t, P, x);
      var prog = SPORT.map(function (s, k) { return P(si[k], fS[k], du[k]); });
      /* جدول: خانه‌ها از راست پر می‌شوند، هر رشته با رنگ خودش */
      var gA = P(1, fG, 1.2), cum = 0, filled = [];
      SPORT.forEach(function (s, k) { filled.push([cum, cum + Math.round(s[1] * prog[k]), s[2]]); cum += s[1]; });
      for (var i = 0; i < 100; i++) {
        var el = G1.rtl(i), col = '#f1f3f5';
        filled.forEach(function (f) { if (i >= f[0] && i < f[1]) col = f[2]; });
        fillc(el, col); op(el, cl(gA * 3 - (i % 10 + Math.floor(i / 10)) / 9));
      }
      op(G1, cl(gA * 3));
      pop(cap, 550, 124, P(1, fG + .05, .6));
      pop(c33, 550, 434, P(2, fF + .1, .6) * (1 - P(4, 0, .5)));
      /* نمودار دایره‌ای هم‌زمان ساخته می‌شود */
      var a = -Math.PI / 2;
      SPORT.forEach(function (s, k) {
        var sw = s[1] / 100 * Math.PI * 2, e = prog[k], puls = (k === 0 ? P(5, fMost, .4) * (1 - P(5, fLeast, .4)) : k === 5 ? P(5, fLeast, .4) * (1 - P(6, 0, .4)) : 0);
        var mid = a + sw / 2, off = 10 * puls;
        sl[k].setAttribute('d', slicePath(PX + Math.cos(mid) * off, PY + Math.sin(mid) * off, PR + 6 * puls, a, a + sw * e));
        var rr2 = PR * (k > 3 ? .78 : .62);
        pl[k].setAttribute('x', (PX + Math.cos(mid) * rr2).toFixed(1)); pl[k].setAttribute('y', (PY + Math.sin(mid) * rr2).toFixed(1));
        setT(pl[k], e > 0 ? Math.round(s[1] * e) + '%' : ''); op(pl[k], cl(e * 3));
        pop(leg[k], 120 + (k % 2) * 140, 428 + Math.floor(k / 2) * 34, cl(e * 3));
        a += sw;
      });
      pop(most, 304, 206, P(5, fMost, .6) * (1 - P(6, 0, .4)));
      pop(least, 200, 172, P(5, fLeast, .6) * (1 - P(6, 0, .4)));
      wb(sum, 550, 470, P(4, fSum, 3.2));
      pop(all, 550, 506, P(4, fAll, .6) * (1 - P(6, 0, .4)));
      /* علامت ٪ کشیده می‌شود */
      var cp = P(6, 0, .7); pop(pc, 380, 290, cp);
      slash.setAttribute('stroke-dashoffset', (140 * (1 - P(6, fSl, .9))).toFixed(1));
      o1.setAttribute('stroke-dashoffset', (114 * (1 - P(6, fO, .7))).toFixed(1)); o2.setAttribute('stroke-dashoffset', (114 * (1 - P(6, fO + .04, .7))).toFixed(1));
      bAt(bs, 550, 280, t, x, 4, fAll);
    };
  };

  /* ───────── ۲) دبستان: ۲۴ از ۱۵۰ ← ۱۶ از ۱۰۰ ───────── */
  A.school = function (sv, cx) {
    var W = Wf(cx), Q = qs(sv, cx, { until: 1, chips: [['150 دانش‌آموز', 0, W(0, 'صد و پنجاه'), '#e7f5ff', C.blue], ['24 پنجمی', 0, W(0, 'بیست و چهار نفر'), '#fff0f6', C.pink]], gap: 240 }), L = Q.layer;
    var dAll = lab(sv, L, 'همه: 150 نفر', { size: 21, bg: '#e7f5ff', fill: C.blue }), dFif = lab(sv, L, 'پنجمی‌ها: 24 نفر', { size: 21, bg: '#fff0f6', fill: C.pink });
    var Y = 262, FC = fchain(sv, L, { x: [120, 262, 404, 546], y: Y, size: 34, items: [[24, 150], [12, 75], [4, 25], [16, 100]], ops: [null, '÷ 2', '÷ 3', '× 4'], hl: 3 });
    var lN = lab(sv, L, 'صورت', { size: 15, bg: '#fff0f6', fill: C.pink, shadow: false }), lD = lab(sv, L, 'مخرج', { size: 15, bg: '#e7f5ff', fill: C.blue, shadow: false });
    var even = lab(sv, L, 'هر دو زوج‌اند', { size: 16, bg: '#fff9db', fill: '#7a4b00' });
    var simp = lab(sv, L, 'ساده‌ترین', { size: 17, bg: C.green, fill: '#fff' }), ok = K.check(L, .7);
    var ghost = g(L); T(ghost, 0, -21, '?', { size: 34, ltr: true, w: 900, fill: '#adb5bd', raw: true }); S(ghost, 'line', { x1: -32, x2: 32, y1: 0, y2: 0, stroke: '#adb5bd', 'stroke-width': 3, 'stroke-dasharray': '6 5' }); T(ghost, 0, 22, '100', { size: 34, ltr: true, w: 900, fill: '#adb5bd' });
    var pct = flyChip(sv, L, '16%', { size: 30 });
    /* چهار دستهٔ ۲۵ نفری؛ در هر دسته ۴ پنجمی */
    var five = [2, 8, 14, 21], groups = [0, 1, 2, 3].map(function (k) {
      var c = g(L), dots = [];
      K.rr(c, -52, -52, 104, 104, 12, '#fff', '#ced4da', 2);
      for (var i = 0; i < 25; i++) dots.push(S(c, 'circle', { cx: -36 + (i % 5) * 18, cy: -36 + Math.floor(i / 5) * 18, r: 7, fill: five.indexOf(i) >= 0 ? C.pink : '#a5d8ff' }));
      T(c, 0, 66, '25 نفر', { size: 19, fill: '#495057', w: 800 });
      c.dots = dots; return c;
    });
    var gsum = lab(sv, L, '100 نفر : 16 پنجمی', { size: 20, bg: '#fff0f6', fill: C.pink, stroke: '#f783ac' });
    var rule = lab(sv, L, 'اگر مخرج 100 باشد، صورت همان درصد است', { size: 19, bg: C.teal, fill: '#fff' });
    var qmk = K.qmark(sv, L), bs = K.burst(L, 18);
    var f = { num: W(2, 'بالا در صورت'), den: W(2, 'پایین در مخرج'), ev: W(3, 'زوج'), s1: W(3, 'بر دو تقسیم'), s2n: W(4, 'دوازده تقسیم'), s2d: W(4, 'هفتاد و پنج تقسیم'), simp: W(5, 'ساده‌ترین'), g1: W(5, 'یعنی از هر'),
      gh: W(6, 'مخرجش صد'), s3d: W(7, 'بیست و پنج را در چهار'), s3n: W(7, 'صورت را هم در چهار'), g4: W(8, 'چهار دسته'), gs: W(8, 'صد نفر'), pc: W(10, 'شانزده درصد'), rule: W(10, 'یادت باشد') };
    return function (t, P, x) {
      var sh = Q.draw(t, P, x);
      pop(dFif, 300, 116, sh); pop(dAll, 560, 116, sh);
      pop(lN, 40, FC.yN, P(2, f.num, .5)); pop(lD, 40, FC.yD, P(2, f.den, .5));
      FC.show(P(2, f.num, 1.2), P(2, f.den, 1.2), { n: [300, 116], d: [560, 116] });
      pop(even, 191, 404, P(3, f.ev, .5) * (1 - P(4, 0, .5)));
      var a1 = P(3, f.s1, 2.4); FC.step(1, a1, a1);
      FC.step(2, P(4, f.s2d, 2), P(4, f.s2n, 2));
      pop(simp, 490, 214, P(5, f.simp, .6) * (1 - P(6, 0, .5))); pop(ok, 490, 262, P(5, f.simp, .6) * (1 - P(6, 0, .5)));
      var gh = P(6, f.gh, .6) * (1 - P(7, f.s3d + .1, .5)); op(ghost, gh); at(ghost, 546, Y);
      FC.step(3, P(7, f.s3d, 2.4), P(7, f.s3n, 2.4));
      /* دسته‌ها */
      groups.forEach(function (c, k) {
        var a = k === 0 ? P(5, f.g1, .7) : P(8, f.g4 + (k - 1) * .04, .7);
        pop(c, 200 + k * 120, 424, a, .74);
        var pul = P(9, 0, .4) * (1 - P(10, 0, .4));
        five.forEach(function (i) { c.dots[i].setAttribute('r', (7 + 2.5 * pul * (.5 + .5 * Math.sin(x.clk * 7))).toFixed(1)); });
      });
      pop(gsum, 380, 506, P(8, f.gs, .6) * (1 - P(10, f.rule, .5)));
      pct.set(P(10, f.pc, 1.1), 546, FC.yN, 668, Y, 70);
      pop(rule, 380, 506, P(10, f.rule, .6));
      pop(qmk, 380, 395, (x.wait && x.k <= 1 ? 1 : x.wait && x.k === 7 ? 1 : 0) * sh);
      bAt(bs, 668, Y, t, x, 10, f.pc + .08);
    };
  };

  /* ───────── ۳) پرندگان مهاجر میانکاله ───────── */
  function swan(p, s) { var c = g(p); S(c, 'ellipse', { cx: 4, cy: 10, rx: 24, ry: 13, fill: '#fff', stroke: '#adb5bd', 'stroke-width': 2 }); S(c, 'path', { d: 'M-12 6 Q-22 -6 -14 -22 Q-8 -30 -2 -24', fill: 'none', stroke: '#fff', 'stroke-width': 7, 'stroke-linecap': 'round' }); S(c, 'path', { d: 'M-12 6 Q-22 -6 -14 -22 Q-8 -30 -2 -24', fill: 'none', stroke: '#adb5bd', 'stroke-width': 1.5 }); S(c, 'path', { d: 'M-2 -24 L6 -22 L-1 -19 Z', fill: '#f76707' }); S(c, 'circle', { cx: -6, cy: -24, r: 1.8, fill: '#212529' }); at(c, 0, 0, s || 1); return c; }
  function duck(p, s) { var c = g(p); S(c, 'ellipse', { cx: 4, cy: 10, rx: 22, ry: 12, fill: '#a9744f' }); S(c, 'circle', { cx: -14, cy: -6, r: 10, fill: '#2b8a3e' }); S(c, 'path', { d: 'M-23 -5 L-32 -2 L-23 0 Z', fill: '#fab005' }); S(c, 'circle', { cx: -16, cy: -8, r: 1.8, fill: '#fff' }); S(c, 'rect', { x: -10, y: 1, width: 10, height: 3, fill: '#fff' }); at(c, 0, 0, s || 1); return c; }
  A.birds = function (sv, cx) {
    var W = Wf(cx), Q = qs(sv, cx, { until: 1, cs: 21, gap: 175, chips: [['10000 قو', 0, W(0, 'ده هزار قو'), '#f1f3f5', C.ink], ['20000 اردک', 0, W(0, 'بیست هزار اردک'), '#ebfbee', C.green], ['ماندند: 200 قو', 1, W(1, 'دویست قو'), '#fff0f6', C.pink], ['1000 اردک', 1, W(1, 'هزار اردک در'), '#fff0f6', C.pink]] }), L = Q.layer;
    var top = g(L), R = [190, 362];
    var ic = [swan(top), duck(top)];
    var rows = [[[200, 10000], [2, 100], '÷ 100', '2%', '100% − 2% = 98%'], [[1000, 20000], [5, 100], '÷ 200', '5%', '100% − 5% = 95%']].map(function (r, k) {
      var fc = fchain(sv, top, { x: [150, 290], y: R[k], size: 26, items: [r[0], r[1]], ops: [null, r[2]], hl: 1 });
      var pc = flyChip(sv, top, r[3], { size: 24 });
      var gr = grid(top, 442, R[k] - 40, 10, 10, 8, { gap: 1, rx: 1 });
      var hund = lab(sv, top, 'هر 100 تا', { size: 14, bg: '#fff9db', fill: '#7a4b00', shadow: false });
      var ret = ch(sv, top, r[4], { size: 18, bg: '#e7f5ff', fill: C.blue });
      var retL = lab(sv, top, 'برگشتند', { size: 15, bg: C.blue, fill: '#fff', shadow: false });
      return { fc: fc, pc: pc, gr: gr, hund: hund, ret: ret, retL: retL, n: r[1][0] };
    });
    /* قسمت پ */
    var low = g(L);
    var mini = [lab(sv, low, 'قو: 2% ماند', { size: 18, bg: '#f1f3f5' }), lab(sv, low, 'اردک: 5% ماند', { size: 18, bg: '#ebfbee', fill: C.green })];
    var s1 = ch(sv, low, '10000 + 20000 = 30000', { size: 21, stroke: '#74c0fc' }), s1l = lab(sv, low, 'همه', { size: 16, bg: C.blue, fill: '#fff', shadow: false });
    var s2 = ch(sv, low, '200 + 1000 = 1200', { size: 21, stroke: '#f783ac' }), s2l = lab(sv, low, 'مانده', { size: 16, bg: C.pink, fill: '#fff', shadow: false });
    var FT = fchain(sv, low, { x: [250, 410], y: 380, size: 32, items: [[1200, 30000], [4, 100]], ops: [null, '÷ 300'], hl: 1 });
    var p4 = flyChip(sv, low, '4%', { size: 30 });
    var wrong = ch(sv, low, '2% + 5% = 7%', { size: 22, bg: '#fff5f5', fill: C.red }), stk = strike(low);
    var twice = g(low); swan(twice, .7); at(duck(twice, .7), 50, 0); at(duck(twice, .7), 96, 0);
    var twL = lab(sv, low, 'اردک‌ها دو برابر قوها', { size: 15, bg: '#fff9db', fill: '#7a4b00', shadow: false });
    var qmk = K.qmark(sv, L), bs = K.burst(L, 18);
    var f = { r1s: W(2, 'دویست، ده هزارم'), r1d: W(3, 'ده هزار را بر صد'), r1n: W(3, 'صورت را هم بر صد'), h1: W(4, 'صد تا صد تا'), c1: W(4, 'فقط دو تا'), p1: W(4, 'دو درصد'),
      r2s: W(5, 'از بیست هزار'), r2d: W(5, 'بیست هزار را بر دویست'), r2n: W(5, 'هزار را هم بر دویست'), p2: W(5, 'پس پنج درصد'), all: W(6, 'صد درصد'), b1: W(7, 'قوها'), b2: W(7, 'اردک‌ها'),
      s1: W(8, 'ده هزار و بیست'), s2: W(8, 'دویست و هزار'), fs: W(9, 'هزار و دویست، سی هزارم'), fd: W(9, 'سی هزار را بر سیصد'), fn: W(9, 'هزار و دویست تقسیم'), p4: W(9, 'پس چهار درصد'), no: W(10, 'نیست'), tw: W(10, 'دو برابر') };
    return function (t, P, x) {
      var sh = Q.draw(t, P, x), out = 1 - P(8, 0, .8);
      op(top, out); op(low, P(8, 0, .8));
      at(ic[0], 52, R[0], 1.1); op(ic[0], cl(sh)); at(ic[1], 52, R[1], 1.1); op(ic[1], P(5, 0, .5));
      var r = rows[0];
      r.fc.show(P(2, f.r1s, 1), P(2, f.r1s + .1, 1)); r.fc.step(1, P(3, f.r1d, 2.2), P(3, f.r1n, 2.2));
      r.pc.set(P(4, f.p1, 1), 290, r.fc.yN, 376, R[0], 50);
      r = rows[1];
      r.fc.show(P(5, f.r2s, 1), P(5, f.r2s + .06, 1)); r.fc.step(1, P(5, f.r2d, 2), P(5, f.r2n, 2));
      r.pc.set(P(5, f.p2, 1), 290, r.fc.yN, 376, R[1], 50);
      rows.forEach(function (r, k) {
        var ga = k === 0 ? P(4, f.h1, .8) : P(5, f.p2, .8), ca = k === 0 ? P(4, f.c1, .8) : P(5, f.p2 + .03, .8), ba = P(7, k ? f.b2 : f.b1, 1.6);
        op(r.gr, ga); pop(r.hund, 482, R[k] - 54, ga * (1 - P(6, f.all, .4)));
        r.gr.cells.forEach(function (c, i) { var j = (i % 10) * 0 + i, isK = (Math.floor(i / 10) * 10 + (9 - i % 10)) < r.n; fillc(c, isK && ca > 0 ? C.pink : (ba * 98 > (99 - i) ? '#74c0fc' : '#f1f3f5')); });
        wb(r.ret, 628, R[k], ba); pop(r.retL, 628, R[k] - 32, ba);
      });
      /* «هر گروه = ۱۰۰٪» */
      var al = P(6, f.all, .5); rows.forEach(function (r, k) { r.gr.firstChild.setAttribute('stroke', al > 0 && P(7, 0, .3) < 1 ? C.violet : '#adb5bd'); r.gr.firstChild.setAttribute('stroke-width', al > 0 && P(7, 0, .3) < 1 ? 4 : 2); });
      pop(mini[0], 290, 140, P(8, 0, .7)); pop(mini[1], 520, 140, P(8, .05, .7));
      wb(s1, 330, 192, P(8, f.s1, 2)); pop(s1l, 600, 192, P(8, f.s1, .5));
      wb(s2, 330, 244, P(8, f.s2, 2)); pop(s2l, 600, 244, P(8, f.s2, .5));
      FT.show(P(9, f.fs, 1), P(9, f.fs + .06, 1), { n: [420, 244], d: [440, 192] });
      FT.step(1, P(9, f.fd, 2), P(9, f.fn, 2));
      p4.set(P(9, f.p4, 1), 410, FT.yN, 520, 380, 60);
      wb(wrong, 620, 455, P(10, 0, 1.2)); stk.set(P(10, f.no, .6), 528, 468, 712, 442);
      pop(twice, 455, 505, P(10, f.tw, .6)); pop(twL, 650, 505, P(10, f.tw, .6));
      pop(qmk, 380, 280, (x.wait && x.k <= 1 ? 1 : 0) * sh);
      bAt(bs, 520, 380, t, x, 9, f.p4 + .05);
    };
  };

  /* ───────── ۴) مستطیل «درصد» ───────── */
  var REDROWS = { 3: [16, 17, 18], 4: [2, 14, 18], 5: [2, 6, 7, 8, 9, 14, 18], 6: [2, 4, 6, 9, 14, 18], 7: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 12, 13, 14, 16, 17, 18] };
  A.grid = function (sv, cx) {
    var W = Wf(cx), Q = qs(sv, cx, { chips: [['خانه‌های مساوی', 0, W(0, 'خانه‌های مساوی'), '#f1f3f5', C.ink], ['کلمهٔ درصد', 0, W(0, 'کلمهٔ درصد'), '#fff5f5', C.red]], gap: 240 }), L = Q.layer;
    var CS = 28, GG = g(L), cells = [], red = [];
    K.rr(GG, -4, -4, 20 * CS + 6, 10 * CS + 6, 6, '#fff', '#adb5bd', 2);
    for (var r = 0; r < 10; r++) for (var q = 0; q < 20; q++) { var isR = (REDROWS[r] || []).indexOf(q) >= 0, el = S(GG, 'rect', { x: q * CS, y: r * CS, width: CS - 2, height: CS - 2, rx: 3, fill: isR ? C.red : '#f1f3f5' }); cells.push(el); if (isR) red.push({ el: el, r: r, q: q }); }
    var bandR = K.rr(GG, -3, -3, 20 * CS + 4, CS + 4, 6, 'none', '#fab005', 4), bandC = K.rr(GG, -3, -3, CS + 4, 10 * CS + 4, 6, 'none', '#1c7ed6', 4);
    var nR = T(L, 0, 0, '', { size: 22, ltr: true, w: 900, fill: '#e67700' }), nC = T(L, 0, 0, '', { size: 22, ltr: true, w: 900, fill: C.blue });
    var tot = ch(sv, L, '20 × 10 = 200', { size: 24, stroke: '#74c0fc' }), totL = lab(sv, L, 'همهٔ خانه‌ها', { size: 16, bg: C.blue, fill: '#fff', shadow: false });
    var t200 = lab(sv, L, 'همه: 200 خانه', { size: 18, bg: '#e7f5ff', fill: C.blue });
    var rk = [3, 4, 5, 6, 7], rc = rk.map(function (r) { return T(L, 0, 0, '', { size: 21, ltr: true, w: 900, fill: C.red }); });
    var sum = ch(sv, L, '3 + 3 + 7 + 6 + 17 = 36', { size: 24, stroke: '#ff8787' });
    var FC = fchain(sv, L, { x: [110, 250], y: 402, size: 30, items: [[36, 200], [18, 100]], ops: [null, '÷ 2'], hl: 1 });
    var p18 = flyChip(sv, L, '18%', { size: 28 });
    /* ۱۰۰ دستهٔ دوتایی */
    var DX = 420, DY = 138, DC = 26, dom = g(L), halves = [];
    for (var p = 0; p < 100; p++) { var dr = Math.floor(p / 10), dq = 9 - p % 10, x0 = DX + dq * DC, y0 = DY + dr * DC; halves.push([S(dom, 'rect', { x: x0, y: y0, width: 12, height: DC - 2, rx: 2, fill: '#f1f3f5' }), S(dom, 'rect', { x: x0 + 12, y: y0, width: 12, height: DC - 2, rx: 2, fill: '#f1f3f5' })]); S(dom, 'rect', { x: x0, y: y0, width: DC - 2, height: DC - 2, rx: 3, fill: 'none', stroke: '#868e96', 'stroke-width': 1.2 }); }
    var flyers = red.map(function () { return S(L, 'rect', { width: 12, height: 12, rx: 2, fill: C.red }); });
    var d100 = lab(sv, L, '200 خانه = 100 دسته', { size: 18, bg: '#fff9db', fill: '#7a4b00' }), d18 = lab(sv, L, '36 خانهٔ قرمز = 18 دسته', { size: 18, bg: '#fff5f5', fill: C.red });
    var w82 = ch(sv, L, '100% − 18% = 82%', { size: 21, bg: '#e7f5ff', fill: C.blue }), w82l = lab(sv, L, 'سفید', { size: 15, bg: C.blue, fill: '#fff', shadow: false });
    var c1 = ch(sv, L, '200 − 36 = 164', { size: 19, stroke: '#74c0fc' }), c2 = ch(sv, L, '164 ÷ 2 = 82', { size: 19, stroke: '#74c0fc' }), ok = K.check(L, .7);
    var qmk = K.qmark(sv, L), bs = K.burst(L, 18);
    var f = { row: W(1, 'هر ردیف بیست'), col: W(1, 'ده ردیف'), tot: W(1, 'بیست ضرب در ده'), rr: [W(2, 'ردیف اول'), W(2, 'ردیف دوم'), W(2, 'بعد هفت'), W(2, 'بعد شش'), W(2, 'ردیف پایین')], sum: W(2, 'روی هم'),
      fs: W(3, 'سی و شش، دویستم'), sd: W(4, 'دویست تقسیم بر دو'), sn: W(4, 'صورت را هم بر دو'), dm: W(4, 'هر دو خانه'), d100: W(4, 'صد دسته'), fl: W(4, 'سی و شش خانهٔ قرمز'), d18: W(4, 'هجده دسته'),
      p: W(5, 'هجده درصد'), w: W(6, 'صد منهای هجده'), c1: W(7, 'دویست منهای'), c2: W(7, 'تقسیم بر دو') };
    return function (t, P, x) {
      var sh = Q.draw(t, P, x);
      var mv = P(3, 0, 1.2), GX = lerp(100, 30, mv), GY = lerp(140, 150, mv), GS = lerp(1, .5, mv);
      at(GG, GX, GY, GS);
      /* شمردن بیست خانهٔ ردیف و ده ردیف */
      var aR = P(1, f.row, 1.6), aC = P(1, f.col, 1.2), hideB = 1 - P(1, f.tot, .4);
      op(bandR, cl(aR * 4) * hideB); op(bandC, cl(aC * 4) * hideB);
      nR.setAttribute('x', 100 + 20 * CS * eo(aR) - 12); nR.setAttribute('y', 126); setT(nR, Math.round(20 * eo(aR))); op(nR, cl(aR * 4) * hideB);
      nC.setAttribute('x', 80); nC.setAttribute('y', 140 + 10 * CS * eo(aC) - 14); setT(nC, Math.round(10 * eo(aC))); op(nC, cl(aC * 4) * hideB);
      wb(tot, 330, 466, P(1, f.tot, 1.8) * (1 - P(2, 0, .5))); pop(totL, 540, 466, P(1, f.tot, .5) * (1 - P(2, 0, .5)));
      pop(t200, 640, 112, P(2, 0, .6) * (1 - P(4, f.dm, .5)));
      /* ردیف‌های قرمز یکی‌یکی */
      var cur = -1;
      rk.forEach(function (r, k) {
        var a = P(2, f.rr[k], 1), n = REDROWS[r].length;
        if (a > 0 && a < 1) cur = r;
        rc[k].setAttribute('x', 688); rc[k].setAttribute('y', 140 + r * CS + 13); setT(rc[k], roll(0, n, a)); op(rc[k], cl(a * 4) * (1 - mv));
      });
      var curA = rk.map(function (r, k) { return P(2, f.rr[k], .3) * (1 - P(2, k < 4 ? f.rr[k + 1] : f.sum, .3)); });
      red.forEach(function (c) { var k = rk.indexOf(c.r), on = curA[k]; fillc(c.el, on > .5 ? '#ff6b6b' : C.red); c.el.setAttribute('stroke', on > .5 ? '#fab005' : 'none'); c.el.setAttribute('stroke-width', 3); });
      wb(sum, 380, 466, P(2, f.sum, 2) * (1 - mv));
      /* کسر */
      FC.show(P(3, f.fs, 1.1), P(3, f.fs + .08, 1.1), { n: [490, 466], d: [640, 112] });
      FC.step(1, P(4, f.sd, 2), P(4, f.sn, 2));
      /* دوتایی‌ها */
      var dA = P(4, f.dm, .7); op(dom, dA); pop(d100, 550, 424 + 0, P(4, f.d100, .5) * (1 - P(6, 0, .4)));
      var whiteA = P(6, f.w, 2.4);
      halves.forEach(function (h, p) { var land = p < 18; h.forEach(function (el, j) { var idx = p * 2 + j, la = land ? P(4, f.fl + idx * .006, .9) : 0; fillc(el, land ? (la >= 1 ? C.red : '#f1f3f5') : (whiteA * 82 > (p - 18) ? '#a5d8ff' : '#f8f9fa')); }); });
      red.forEach(function (c, j) {
        var a = P(4, f.fl + j * .006, .9), fl = flyers[j];
        if (a <= 0 || a >= 1) { op(fl, 0); return; }
        var sx = GX + (c.q * CS + 13) * GS, sy = GY + (c.r * CS + 13) * GS, p = Math.floor(j / 2), hx = DX + (9 - p % 10) * DC + (j % 2) * 12 + 6, hy = DY + Math.floor(p / 10) * DC + 12;
        var e = eio(a); at(fl, lerp(sx, hx, e) - 6, lerp(sy, hy, e) - 6 - Math.sin(e * Math.PI) * 60); op(fl, 1);
      });
      pop(d18, 550, 470, P(4, f.d18, .5) * (1 - P(6, 0, .4)));
      p18.set(P(5, f.p, 1), 250, FC.yN, 345, 402, 50);
      wb(w82, 530, 434, P(6, f.w, 2)); pop(w82l, 690, 434, P(6, f.w, .5));
      wb(c1, 530, 474, P(7, f.c1, 1.8)); wb(c2, 530, 510, P(7, f.c2, 1.8)); pop(ok, 650, 510, P(7, f.c2 + .1, .6));
      pop(qmk, 380, 300, (x.wait && x.k <= 1 ? 1 : 0) * sh);
      bAt(bs, 345, 402, t, x, 5, .3);
    };
  };


  /* صفرهای آخر عدد بلند می‌شوند و می‌پرند (تقسیم بر ۱۰ و ۱۰۰)؛ بقیهٔ رقم‌ها وسط می‌آیند و صورتی می‌شوند */
  function drop(p, str, n, o) {
    o = o || {}; var d = K.digits(p, str, { size: o.size || 40 }), cw = (o.size || 40) * .62, ch0 = d.chars;
    return { g: d, set: function (a) {
      ch0.forEach(function (k, i) {
        var gone = i >= ch0.length - n;
        if (gone) { var q = cl((a - (i - (ch0.length - n)) * .12) / .7), e = eio(q); k.el.setAttribute('x', (k.x + e * 30).toFixed(1)); k.el.setAttribute('y', (-e * 60).toFixed(1)); op(k.el, 1 - q); fillc(k.el, q > 0 ? C.red : C.ink); }
        else { k.el.setAttribute('x', (k.x + n * cw / 2 * eio(cl((a - .5) / .5))).toFixed(1)); fillc(k.el, a >= 1 ? C.pink : C.ink); }
      });
    } };
  }
  /* کارت «از هر … ، … چربی» با جای خالی */
  function stmt(sv, p, u1, u2) {
    var c = K.card(sv, p, 290, 84, { fill: '#fff', stroke: '#74c0fc' });
    T(c, 128, -18, 'از هر', { size: 18, anchor: 'start', w: 800, fill: '#495057' }); T(c, 18, -18, u1, { size: 18, anchor: 'start', w: 800 });
    T(c, 18, 20, u2, { size: 18, anchor: 'start', w: 800, fill: '#e67700' });
    S(c, 'line', { x1: 26, x2: 74, y1: 0, y2: 0, stroke: '#dee2e6', 'stroke-width': 2, 'stroke-dasharray': '4 4' }); S(c, 'line', { x1: 26, x2: 74, y1: 38, y2: 38, stroke: '#dee2e6', 'stroke-width': 2, 'stroke-dasharray': '4 4' });
    c.n1 = T(p, 0, 0, '100', { size: 26, ltr: true, w: 900, fill: C.blue }); c.n2 = T(p, 0, 0, '3', { size: 26, ltr: true, w: 900, fill: '#e67700' });
    return c;
  }
  function hopT(el, a, x1, y1, x2, y2, v0, v1) { if (a <= 0) { op(el, 0); return; } var e = eio(a); el.setAttribute('x', lerp(x1, x2, e).toFixed(1)); el.setAttribute('y', (lerp(y1, y2, e) - Math.sin(e * Math.PI) * 50).toFixed(1)); setT(el, v0 == null ? v1 : roll(v0, v1, a)); op(el, 1); }

  /* ───────── ۵) شیر ۳٪ چربی ───────── */
  A.milk = function (sv, cx) {
    var W = Wf(cx), Q = qs(sv, cx, { chips: [['3% چربی', 0, W(0, 'سه درصد چربی'), '#e7f5ff', C.blue], ['یعنی چه؟', 0, W(0, 'یعنی چه'), '#fff3bf', '#7a4b00']], gap: 220 }), L = Q.layer;
    var box = g(L); S(box, 'path', { d: 'M-40 -70 L40 -70 L56 -44 L56 90 L-56 90 L-56 -44 Z', fill: '#fff', stroke: C.blue, 'stroke-width': 4 }); S(box, 'path', { d: 'M-40 -70 L-24 -96 L24 -96 L40 -70', fill: '#d0ebff', stroke: C.blue, 'stroke-width': 4 }); S(box, 'line', { x1: -56, x2: 56, y1: -44, y2: -44, stroke: C.blue, 'stroke-width': 3 });
    T(box, 0, 0, 'شیر', { size: 24, fill: C.blue, w: 900 }); T(box, 0, 44, '3%', { size: 32, fill: '#e67700', ltr: true, w: 900 });
    var G1 = grid(L, 210, 140, 10, 10, 22), cap = T(L, 320, 382, '', { size: 18, w: 800, fill: '#495057' });
    var units = ['هر خانه = 1 گرم', 'هر خانه = 1 کیلوگرم', 'هر خانه = 1 لیتر'];
    var cards = [stmt(sv, L, 'گرم شیر', 'گرم چربی'), stmt(sv, L, 'کیلوگرم شیر', 'کیلوگرم چربی'), stmt(sv, L, 'لیتر شیر', 'لیتر چربی')];
    var fin = lab(sv, L, '3% یعنی از هر 100 قسمت، 3 قسمت', { size: 21, bg: C.teal, fill: '#fff' }), fin2 = lab(sv, L, 'واحد هر چه باشد', { size: 16, bg: '#fff9db', fill: '#7a4b00', shadow: false });
    var qmk = K.qmark(sv, L), bs = K.burst(L, 16);
    var f = { c1a: W(1, 'اگر صد گرم'), c1b: W(1, 'سه گرمش'), gr: W(1, 'صد گرم را مثل'), fat: W(1, 'سه خانه'), c2a: W(2, 'صد کیلوگرم'), c2b: W(2, 'سه کیلوگرم'), c3a: W(2, 'صد لیتر'), c3b: W(2, 'سه لیتر') };
    var CY = [170, 268, 366];
    return function (t, P, x) {
      var sh = Q.draw(t, P, x);
      at(box, 100, 290, 1 + .03 * Math.sin(x.clk * 2)); op(box, sh);
      var gA = P(1, f.gr, 1.2), fA = P(1, f.fat, 1);
      op(G1, cl(gA * 3));
      for (var i = 0; i < 100; i++) { var el = G1.rtl(i); op(el, cl(gA * 3 - (i % 10 + Math.floor(i / 10)) / 9)); fillc(el, i < 3 && fA * 3 > i ? '#ffd43b' : '#f1f3f5'); }
      var u = P(2, f.c3a, .3) > 0 ? 2 : P(2, f.c2a, .3) > 0 ? 1 : 0; setT(cap, units[u]); op(cap, gA); cap.setAttribute('fill', P(2, f.c2a, .3) > 0 && P(3, 0, .3) < 1 ? C.blue : '#495057');
      var src100 = [320, 250], src3 = [410, 150];
      cards.forEach(function (c, k) {
        var a1 = [P(1, f.c1a, 1.1), P(2, f.c2a, 1.1), P(2, f.c3a, 1.1)][k], a2 = [P(1, f.c1b, 1.1), P(2, f.c2b, 1.1), P(2, f.c3b, 1.1)][k];
        pop(c, 600, CY[k], cl(a1 * 3));
        if (k === 0) { hopT(c.n1, a1, 650, CY[k] - 18, 650, CY[k] - 18, 0, 100); hopT(c.n2, a2, 650, CY[k] + 20, 650, CY[k] + 20, 0, 3); }
        else { hopT(c.n1, a1, src100[0], src100[1], 650, CY[k] - 18, null, 100); hopT(c.n2, a2, src3[0], src3[1], 650, CY[k] + 20, null, 3); }
      });
      pop(fin, 380, 466, P(3, 0, .7)); pop(fin2, 380, 506, P(3, .1, .6));
      pop(qmk, 600, 268, (x.wait && x.k <= 0 ? 1 : 0) * sh);
      bAt(bs, 380, 466, t, x, 3, 0);
    };
  };

  /* ───────── ۶) ده درصد تخفیف ───────── */
  function bill(sv, p) {
    var c = g(p), b = bar(sv, c, -110, 0, 220, 44, 10, { stroke: '#2b8a3e' });
    var top = T(c, 0, -42, '100 تومان', { size: 18, w: 900, fill: '#2b8a3e' });
    var r10 = T(c, 99, 44, '10', { size: 18, ltr: true, w: 900, fill: C.red }), g90 = T(c, -11, 44, '90', { size: 18, ltr: true, w: 900, fill: C.green });
    c.b = b; c.r10 = r10; c.g90 = g90; return c;
  }
  A.discount = function (sv, cx) {
    var W = Wf(cx), Q = qs(sv, cx, { chips: [['10% تخفیف', 0, W(0, 'ده درصد تخفیف داده'), '#fff5f5', C.red]] }), L = Q.layer;
    var pg1 = g(L), pg2 = g(L), pg3 = g(L);
    var b1 = bill(sv, pg1), b2 = bill(sv, pg1);
    var e0 = ch(sv, pg1, '100 − 10 = 90', { size: 22, stroke: '#69db7c' });
    var e1 = ch(sv, pg1, '2 × 10 = 20', { size: 22, bg: '#fff5f5', fill: C.red }), e1l = lab(sv, pg1, 'گرفته نمی‌شود', { size: 16, bg: C.red, fill: '#fff', shadow: false });
    var e2 = ch(sv, pg1, '200 − 20 = 180', { size: 22, bg: '#ebfbee', fill: C.green }), e2l = lab(sv, pg1, 'گرفته می‌شود', { size: 16, bg: C.green, fill: '#fff', shadow: false });
    var two = lab(sv, pg1, '200 تومان = 2 تا 100 تومان', { size: 18, bg: '#fff9db', fill: '#7a4b00' });
    /* صفحهٔ ۲: صد هزار تومان = هزار تا صد تومانی */
    var stack = g(pg2); for (var i = 0; i < 9; i++) { var sb = g(stack); K.rr(sb, -70, -18, 140, 36, 6, i === 8 ? '#d3f9d8' : '#b2f2bb', '#2b8a3e', 2); if (i === 8) T(sb, 0, 1, '100 تومان', { size: 16, w: 900, fill: '#2b8a3e' }); at(sb, (i % 2) * 6, -i * 14); }
    var stx = lab(sv, pg2, '1000 تا', { size: 22, bg: '#2b8a3e', fill: '#fff' });
    var h1 = ch(sv, pg2, '100000 ÷ 100 = 1000', { size: 22, stroke: '#74c0fc' });
    var h2 = ch(sv, pg2, '1000 × 10 = 10000', { size: 22, bg: '#fff5f5', fill: C.red }), h2l = lab(sv, pg2, 'گرفته نمی‌شود', { size: 16, bg: C.red, fill: '#fff', shadow: false });
    var h3 = ch(sv, pg2, '100000 − 10000 = 90000', { size: 22, bg: '#ebfbee', fill: C.green }), h3l = lab(sv, pg2, 'گرفته می‌شود', { size: 16, bg: C.green, fill: '#fff', shadow: false });
    /* صفحهٔ ۳: میان‌بر */
    var tip = lab(sv, pg3, '10% هر عدد = یک‌دهمِ آن', { size: 24, bg: C.teal, fill: '#fff' });
    var dA = drop(pg3, '200', 1, { size: 46 }), dB = drop(pg3, '100000', 1, { size: 46 });
    var la = lab(sv, pg3, 'ده درصدِ', { size: 18, bg: '#fff9db', fill: '#7a4b00', shadow: false }), lb = lab(sv, pg3, 'ده درصدِ', { size: 18, bg: '#fff9db', fill: '#7a4b00', shadow: false });
    var zA = lab(sv, pg3, 'یک صفر برمی‌داریم', { size: 16, bg: '#fff5f5', fill: C.red, shadow: false });
    var qmk = K.qmark(sv, L), bs = K.burst(L, 16);
    var f = { r: W(0, 'ده تومان از تو'), gr: W(0, 'نود تومان'), two: W(1, 'دو تا صد'), e1: W(1, 'دو تا ده تومان'), e2: W(2, 'دویست منهای'), h1: W(3, 'صد هزار تقسیم'), stx: W(3, 'هزار تا. '), h2: W(3, 'پس هزار تا'), h3: W(4, 'صد هزار منهای'),
      sc: W(5, 'یک صفر'), dA: W(5, 'ده درصد دویست'), dB: W(5, 'ده درصد صد هزار') };
    function paint(b, rA, gA) { b.b.parts.forEach(function (p, i) { fillc(p, i === 0 ? (rA > 0 ? C.red : '#f1f3f5') : (gA * 9 > i - 1 ? '#69db7c' : '#f1f3f5')); }); op(b.r10, rA); op(b.g90, gA); }
    return function (t, P, x) {
      var sh = Q.draw(t, P, x), o2 = P(3, 0, .7), o3 = P(5, 0, .7);
      op(pg1, 1 - o2); op(pg2, o2 * (1 - o3)); op(pg3, o3);
      var tw = P(1, f.two, .9);
      pop(b1, lerp(380, 230, tw), 200, cl(t - x.e0 + .9));
      paint(b1, P(0, f.r, .5), P(0, f.gr, 1)); wb(e0, 380, 290, P(0, f.gr, 1.6) * (1 - P(1, 0, .4)));
      pop(b2, 510, 200, tw); paint(b2, tw, tw);
      pop(two, 380, 124, tw * (1 - P(2, 0, .4)));
      var pul = P(1, f.e1, .3) * (1 - P(2, 0, .3)); [b1, b2].forEach(function (b) { b.b.parts[0].setAttribute('stroke', pul > .5 ? '#fab005' : 'none'); b.b.parts[0].setAttribute('stroke-width', 4); });
      wb(e1, 340, 300, P(1, f.e1, 1.8)); pop(e1l, 560, 300, P(1, f.e1, .5));
      wb(e2, 340, 370, P(2, f.e2, 1.8)); pop(e2l, 560, 370, P(2, f.e2, .5));
      at(stack, 150, 360); op(stack, P(3, 0, .7)); pop(stx, 150, 410, P(3, f.stx, .6));
      wb(h1, 460, 180, P(3, f.h1, 2)); wb(h2, 460, 270, P(3, f.h2, 2)); pop(h2l, 460, 310, P(3, f.h2, .5));
      wb(h3, 460, 380, P(4, f.h3, 2)); pop(h3l, 460, 420, P(4, f.h3, .5));
      pop(tip, 380, 150, P(5, 0, .7));
      pop(la, 590, 270, P(5, f.dA, .5)); at(dA.g, 400, 270); op(dA.g, P(5, f.dA, .5)); dA.set(P(5, f.dA + .03, 1.6));
      pop(zA, 400, 220, P(5, f.sc, .5) * (1 - P(5, f.dB, .4)));
      pop(lb, 590, 380, P(5, f.dB, .5)); at(dB.g, 400, 380); op(dB.g, P(5, f.dB, .5)); dB.set(P(5, f.dB + .03, 1.6));
      pop(qmk, 380, 300, (x.wait && x.k <= 0 ? 1 : 0) * sh);
      bAt(bs, 460, 380, t, x, 4, .3);
    };
  };

  /* ───────── ۷) استان: ۱٪ ← جنگل و کشاورزی ───────── */
  A.forest = function (sv, cx) {
    var W = Wf(cx), Q = qs(sv, cx, { cs: 21, gap: 230, chips: [['50000 کیلومتر مربع', 0, W(0, 'پنجاه هزار'), '#fff3bf', '#7a4b00'], ['16% جنگل', 0, W(0, 'شانزده درصدش'), '#d3f9d8', C.green], ['42% کشاورزی', 0, W(0, 'چهل و دو درصدش'), '#fff4e6', '#e67700']] }), L = Q.layer;
    var G1 = grid(L, 70, 140, 10, 10, 26), cap = lab(sv, L, 'استان = 100 قسمت مساوی', { size: 17, bg: '#fff9db', fill: '#7a4b00' });
    var one = lab(sv, L, '1%', { size: 18, bg: C.violet, fill: '#fff' }), oneV = T(L, 0, 0, '', { size: 11, ltr: true, w: 900, fill: '#fff' });
    var dg = drop(L, '50000', 2, { size: 40 }), dgl = lab(sv, L, 'تقسیم بر 100: دو صفر برمی‌داریم', { size: 16, bg: '#e7f5ff', fill: C.blue, shadow: false });
    var e1 = ch(sv, L, '1% = 500', { size: 24, bg: '#f3f0ff', fill: C.violet }), e1l = lab(sv, L, 'کیلومتر مربع', { size: 15, bg: C.violet, fill: '#fff', shadow: false });
    var e2 = ch(sv, L, '16 × 500 = 8000', { size: 23, bg: '#ebfbee', fill: C.green }), e2l = lab(sv, L, 'جنگل', { size: 16, bg: C.green, fill: '#fff', shadow: false });
    var e3 = ch(sv, L, '42 × 500 = 21000', { size: 23, bg: '#fff4e6', fill: '#e67700' }), e3l = lab(sv, L, 'کشاورزی', { size: 16, bg: '#e67700', fill: '#fff', shadow: false });
    var cF = T(L, 0, 0, '', { size: 20, ltr: true, w: 900, fill: C.green }), cA = T(L, 0, 0, '', { size: 20, ltr: true, w: 900, fill: '#e67700' });
    var rule = lab(sv, L, 'قاعده: اول 1% را پیدا کن، بعد در عدد درصد ضرب کن', { size: 19, bg: C.teal, fill: '#fff' });
    var qmk = K.qmark(sv, L), bs = K.burst(L, 16);
    var f = { gr: W(1, 'صد قسمت مساوی'), one: W(1, 'یکی از آن'), dg: W(2, 'دو صفر'), e1: W(2, 'هر یک درصد'), fo: W(3, 'شانزده قسمت'), e2: W(3, 'شانزده تا پانصد'), fa2: W(4, 'چهل و دو قسمت'), e3: W(4, 'چهل و دو تا پانصد') };
    return function (t, P, x) {
      var sh = Q.draw(t, P, x);
      var gA = P(1, f.gr, 1.2), oA = P(1, f.one, .6), fo = P(3, f.fo, 2.2), fr = P(4, f.fa2, 3);
      op(G1, cl(gA * 3));
      for (var i = 0; i < 100; i++) { var el = G1.rtl(i); op(el, cl(gA * 3 - (i % 10 + Math.floor(i / 10)) / 9)); fillc(el, i < Math.round(16 * fo) ? '#2f9e44' : (i >= 16 && i < 16 + Math.round(42 * fr)) ? '#fcc419' : (i === 0 && oA > 0 ? C.violet : '#f1f3f5')); }
      var cpos = G1.pos(0, 9);
      pop(cap, 200, 418, gA); pop(one, cpos[0] + 2, cpos[1] - 34, oA * (1 - P(3, 0, .4)));
      oneV.setAttribute('x', cpos[0]); oneV.setAttribute('y', cpos[1] + 1); setT(oneV, '500'); op(oneV, P(2, f.e1, .6) * (1 - P(3, f.fo, .3)));
      at(dg.g, 560, 168); op(dg.g, P(2, 0, .6)); dg.set(P(2, f.dg, 1.6)); pop(dgl, 560, 122, P(2, .02, .6));
      wb(e1, 520, 232, P(2, f.e1, 1.4)); pop(e1l, 672, 232, P(2, f.e1, .5));
      wb(e2, 520, 310, P(3, f.e2, 2)); pop(e2l, 680, 310, P(3, f.e2, .5));
      wb(e3, 520, 388, P(4, f.e3, 2)); pop(e3l, 690, 388, P(4, f.e3, .5));
      var fp = G1.pos(1, 4); cF.setAttribute('x', 350); cF.setAttribute('y', 160); setT(cF, Math.round(16 * fo)); op(cF, cl(fo * 4) * (1 - P(4, 0, .4)));
      cA.setAttribute('x', 350); cA.setAttribute('y', 300); setT(cA, Math.round(42 * fr)); op(cA, cl(fr * 4) * (1 - P(5, 0, .4)));
      pop(rule, 380, 474, P(5, 0, .7));
      pop(qmk, 200, 270, (x.wait && x.k <= 0 ? 1 : 0) * sh);
      bAt(bs, 520, 388, t, x, 4, .85);
    };
  };

  /* ───────── ۸) پول مریم: زیرمسئله‌ها و نوار ده‌قسمتی ───────── */
  A.maryam = function (sv, cx) {
    var W = Wf(cx), Q = qs(sv, cx, { until: 1, cs: 20, gap: 178, chips: [['500000 ریال', 0, W(0, 'پانصد هزار ریال'), '#fff3bf', '#7a4b00'], ['60% خیریه', 0, W(0, 'شصت درصدش'), '#fff0f6', C.pink], ['100000 کتاب', 0, W(0, 'صد هزار ریالش'), '#e7f5ff', C.blue], ['10% قلک', 0, W(0, 'ده درصدش'), '#ebfbee', C.green]] }), L = Q.layer;
    var up = g(L);
    var head = lab(sv, up, 'مسئلهٔ بزرگ = چند مسئلهٔ کوچک', { size: 19, bg: '#fff9db', fill: '#7a4b00' });
    var nums = [0, 1, 2, 3, 4].map(function (i) { var c = g(up); S(c, 'circle', { r: 14, fill: [C.violet, C.pink, C.green, C.blue, '#e67700'][i] }); T(c, 0, 1, String(i + 1), { size: 16, fill: '#fff', w: 900 }); return c; });
    var R = [ch(sv, up, '1% = 500000 ÷ 100 = 5000', { size: 20, bg: '#f3f0ff', fill: C.violet }), ch(sv, up, '60 × 5000 = 300000', { size: 20, bg: '#fff0f6', fill: C.pink }), ch(sv, up, '10 × 5000 = 50000', { size: 20, bg: '#ebfbee', fill: C.green }),
      ch(sv, up, '300000 + 100000 + 50000 = 450000', { size: 18, bg: '#e7f5ff', fill: C.blue }), ch(sv, up, '500000 − 450000 = 50000', { size: 20, bg: '#fff4e6', fill: '#e67700' })];
    var RL = ['یک درصد', 'خیریه', 'قلک', 'همهٔ خرج‌ها', 'مانده'].map(function (s, i) { return lab(sv, up, s, { size: 15, bg: [C.violet, C.pink, C.green, C.blue, '#e67700'][i], fill: '#fff', shadow: false }); });
    var RY = [150, 212, 274, 336, 398];
    var FC = fchain(sv, L, { x: [230, 400], y: 250, size: 30, items: [[50000, 500000], [10, 100]], ops: [null, '÷ 5000'], hl: 1 });
    var p10 = flyChip(sv, L, '10%', { size: 30 }), pl = lab(sv, L, 'مانده', { size: 16, bg: '#e67700', fill: '#fff', shadow: false });
    var B = bar(sv, L, 120, 466, 520, 44, 10);
    var grp = [[0, 6, C.pink, 'خیریه'], [6, 8, C.blue, 'کتاب'], [8, 9, C.green, 'قلک'], [9, 10, '#ffd43b', 'مانده']];
    var gl = grp.map(function (q) { return lab(sv, L, q[3] + ' ' + (q[1] - q[0]), { size: 15, bg: q[2], fill: q[2] === '#ffd43b' ? '#7a4b00' : '#fff', shadow: false }); });
    var qmk = K.qmark(sv, L), bs = K.burst(L, 16);
    var f = { r: [W(2, 'پانصد هزار تقسیم'), W(3, 'شصت تا پنج'), W(4, 'ده تا پنج'), W(5, 'سیصد هزار و صد'), W(5, 'پس پانصد هزار')], fs: W(6, 'کسرش پنجاه'), st: W(6, 'بر پنج هزار'), p: W(6, 'یعنی ده درصد'),
      g: [W(7, 'شش قسمت'), W(7, 'دو قسمت'), W(7, 'یک قسمت قلک'), W(7, 'یک قسمت هم')] };
    var si = [2, 3, 4, 5, 5];
    return function (t, P, x) {
      var sh = Q.draw(t, P, x), o6 = P(6, 0, .8);
      op(up, 1 - o6);
      pop(head, 400, 120, P(1, .2, .6) * (1 - P(2, 0, .5)));
      R.forEach(function (c, i) { var a = P(si[i], f.r[i], 2.2); pop(nums[i], 60, RY[i], i < 3 ? P(1, .3 + i * .1, .6) : P(5, f.r[i], .5)); wb(c, 330, RY[i], a); pop(RL[i], 640, RY[i], cl(a * 3)); });
      /* قسمت پ */
      FC.show(P(6, f.fs, 1.1), P(6, f.fs + .06, 1.1)); FC.step(1, P(6, f.st, 2), P(6, f.st + .04, 2)); FC.fade(o6);
      p10.set(P(6, f.p, 1), 400, FC.yN, 540, 250, 50); pop(pl, 540, 212, P(6, f.p + .05, .5));
      /* نوار */
      var bA = P(7, 0, .7); op(B, bA);
      grp.forEach(function (q, k) {
        var a = P(7, f.g[k], 1.1);
        for (var i = q[0]; i < q[1]; i++) fillc(B.parts[i], a * (q[1] - q[0]) > i - q[0] ? q[2] : '#f1f3f5');
        pop(gl[k], (B.edge(q[0]) + B.edge(q[1])) / 2, 418, a);
      });
      pop(qmk, 380, 270, (x.wait && x.k <= 1 ? 1 : 0) * sh);
      bAt(bs, 540, 250, t, x, 6, f.p + .05);
    };
  };

  /* ───────── ۹) کتاب‌های کتابخانه: ۳۰٪ تخفیف = سه تا ۱۰٪ ───────── */
  A.books = function (sv, cx) {
    var W = Wf(cx), Q = qs(sv, cx, { until: 1, cs: 21, gap: 230, chips: [['1600000 ریال', 0, W(0, 'یک میلیون و ششصد'), '#e7f5ff', C.blue], ['2700000 ریال', 0, W(0, 'دو میلیون و هفتصد'), '#f3f0ff', C.violet], ['30% تخفیف', 0, W(0, 'سی درصد تخفیف'), '#fff5f5', C.red]] }), L = Q.layer;
    var M = [[1600000, 160000, 480000, 1120000, 'مدیر اول'], [2700000, 270000, 810000, 1890000, 'مدیر دوم']].map(function (m, k) {
      var y = k ? 335 : 165, B = bar(sv, L, 200, y, 520, 46, 10, { ls: 12 });
      var hd = lab(sv, L, m[4] + ': ' + m[0] + ' ریال', { size: 17, bg: k ? '#f3f0ff' : '#e7f5ff', fill: k ? C.violet : C.blue, shadow: false });
      var c1 = ch(sv, L, m[0] + ' ÷ 10 = ' + m[1], { size: 17, stroke: '#74c0fc' }), c1l = lab(sv, L, '10%', { size: 14, bg: C.blue, fill: '#fff', shadow: false });
      var c2 = ch(sv, L, '3 × ' + m[1] + ' = ' + m[2], { size: 17, bg: '#fff5f5', fill: C.red }), c2l = lab(sv, L, 'تخفیف', { size: 14, bg: C.red, fill: '#fff', shadow: false });
      var c3 = ch(sv, L, m[0] + ' − ' + m[2] + ' = ' + m[3], { size: 18, bg: '#ebfbee', fill: C.green }), c3l = lab(sv, L, 'می‌پردازد', { size: 14, bg: C.green, fill: '#fff', shadow: false });
      var fl = [1, 2].map(function () { return T(L, 0, 0, String(m[1]), { size: 12, ltr: true, w: 900, fill: '#fff' }); });
      var br = brace(L, C.red), brl = lab(sv, L, '30%', { size: 14, bg: C.red, fill: '#fff', shadow: false });
      return { B: B, y: y, hd: hd, c1: c1, c1l: c1l, c2: c2, c2l: c2l, c3: c3, c3l: c3l, fl: fl, br: br, brl: brl, v: m };
    });
    var tri = ch(sv, L, '30% = 3 × 10%', { size: 22, bg: '#fff9db', fill: '#7a4b00' }), tenth = lab(sv, L, 'ده درصد یعنی یک‌دهم: یک صفر برمی‌داریم', { size: 16, bg: '#e7f5ff', fill: C.blue, shadow: false });
    var alt = ch(sv, L, '7 × 160000 = 1120000', { size: 22, bg: '#ebfbee', fill: C.green }), altl = lab(sv, L, '70% می‌پردازد', { size: 15, bg: C.green, fill: '#fff', shadow: false }), ok = K.check(L, .7);
    var cnt7 = T(L, 0, 0, '', { size: 20, ltr: true, w: 900, fill: C.green });
    var qmk = K.qmark(sv, L), bs = K.burst(L, 16);
    var f = { tri: W(2, 'سه تا ده درصد'), ten: W(2, 'یک دهم'), a: [[W(3, 'ده درصدِ'), W(3, 'سه تا صد')], [W(4, 'ده درصدِ'), W(4, 'سه برابرش')]], pay: [W(5, 'مدیر اول'), W(6, 'مدیر دوم')], alt: W(7, 'هفتاد درصد'), al2: W(7, 'هفت تا صد') };
    return function (t, P, x) {
      var sh = Q.draw(t, P, x);
      var bA = P(2, 0, .7);
      M.forEach(function (m, k) {
        var B = m.B, s = 3 + k, a1 = P(s, f.a[k][0], 1.8), a2 = P(s, f.a[k][1], 2), pay = P(5 + k, f.pay[k], 2), red3 = P(2, f.tri, .6);
        op(B, bA); pop(m.hd, 390, m.y - 44, bA);
        m.br.set(red3, B.edge(0), B.edge(3), m.y - 28, true); pop(m.brl, (B.edge(0) + B.edge(3)) / 2, m.y - 50, red3);
        B.parts.forEach(function (p, i) {
          var landed = i === 0 ? a1 > .5 : i < 3 ? cl((a2 - (i - 1) * .12) / .35) >= 1 : false;
          fillc(p, i < 3 ? (red3 <= 0 ? '#f1f3f5' : landed ? '#ff8787' : '#ffe3e3') : (pay * 7 > i - 3 ? '#69db7c' : '#f1f3f5'));
          var lt = B.labs[i]; lt.setAttribute('x', B.cx(i)); setT(lt, m.v[1]); op(lt, i === 0 ? cl((a1 - .5) * 3) : (i < 3 ? (landed ? 1 : 0) : cl((pay - (i - 3) * .1) * 3)));
          lt.setAttribute('fill', i < 3 ? '#c92a2a' : '#2b8a3e');
        });
        m.fl.forEach(function (el, j) { var q = cl((a2 - j * .12) / .35); if (q <= 0 || q >= 1) { op(el, 0); return; } var e = eio(q); el.setAttribute('x', lerp(B.cx(0), B.cx(j + 1), e)); el.setAttribute('y', m.y - Math.sin(e * Math.PI) * 40); op(el, 1); el.setAttribute('fill', C.red); });
        var cy = m.y + 48;
        wb(m.c1, 230, cy, a1);
        wb(m.c2, 545, cy, a2); pop(m.c2l, 695, cy, cl(a2 * 3));
        wb(m.c3, 400, cy + 37, pay); pop(m.c3l, 600, cy + 37, cl(pay * 3));
      });
      wb(tri, 300, 490, P(2, f.tri, 1.4) * (1 - P(7, 0, .5))); pop(tenth, 560, 490, P(2, f.ten, .6) * (1 - P(7, 0, .5)));
      var a7 = P(7, f.al2, 2.2), B0 = M[0].B;
      for (var i = 3; i < 10; i++) { var on = a7 > 0 && a7 * 7 > i - 3 && a7 < 1; B0.parts[i].setAttribute('stroke', on ? '#fab005' : 'none'); B0.parts[i].setAttribute('stroke-width', 4); }
      cnt7.setAttribute('x', 160); cnt7.setAttribute('y', 165); setT(cnt7, Math.min(7, Math.ceil(a7 * 7)) + ' ×'); op(cnt7, cl(a7 * 5) * (1 - P(7, f.al2, 4)));
      wb(alt, 330, 490, P(7, f.al2, 2)); pop(altl, 580, 490, P(7, f.alt, .6)); pop(ok, 690, 490, P(7, f.al2 + .2, .6));
      pop(qmk, 380, 260, (x.wait && x.k <= 1 ? 1 : 0) * sh);
      bAt(bs, 400, 262, t, x, 5, .7);
    };
  };

  /* ───────── ۱۰) نفت خام ← بنزین ───────── */
  A.oil = function (sv, cx) {
    var W = Wf(cx), Q = qs(sv, cx, { cs: 21, gap: 230, chips: [['فقط 10% بنزین', 0, W(0, 'ده درصدش'), '#fff3bf', '#7a4b00'], ['200000 لیتر بنزین', 0, W(0, 'دویست هزار لیتر'), '#fff4e6', '#e67700'], ['نفت خام؟', 0, W(0, 'چند لیتر نفت'), '#f1f3f5', C.ink]] }), L = Q.layer;
    var BX = 110, BY = 150, BW = 170, BH = 320, sl = BH / 10, tank = g(L);
    K.rr(tank, BX - 6, BY - 6, BW + 12, BH + 12, 22, '#fff', '#495057', 4);
    var parts = []; for (var i = 0; i < 10; i++) parts.push(S(tank, 'rect', { x: BX, y: BY + i * sl, width: BW, height: sl, fill: '#5c3d2e' }));
    var lines = []; for (i = 1; i < 10; i++) lines.push(S(tank, 'line', { x1: BX, x2: BX + BW, y1: BY + i * sl, y2: BY + i * sl, stroke: '#fff', 'stroke-width': 2, 'stroke-dasharray': BW, 'stroke-dashoffset': BW }));
    var labs = []; for (i = 0; i < 10; i++) labs.push(T(L, BX + BW / 2, BY + i * sl + sl / 2, '200000', { size: 15, ltr: true, w: 900, fill: '#fff' }));
    var tl = lab(sv, L, 'نفت خام', { size: 17, bg: '#5c3d2e', fill: '#fff' }), gas = lab(sv, L, 'بنزین = 1 قسمت', { size: 16, bg: '#fab005', fill: '#5c3d00' });
    var p10 = ch(sv, L, '10%', { size: 30, bg: '#fff3bf', fill: '#7a4b00' });
    var FC = fchain(sv, L, { x: [500, 640], y: 200, size: 32, items: [[10, 100], [1, 10]], ops: [null, '÷ 10'], hl: 1 });
    var eqT = T(L, 440, 200, '=', { size: 30, ltr: true, w: 900, fill: '#868e96', raw: true });
    var rev = lab(sv, L, 'این بار: جزء را داریم، کل را می‌خواهیم', { size: 17, bg: '#fff9db', fill: '#7a4b00' });
    var cnt = T(L, 0, 0, '', { size: 22, ltr: true, w: 900, fill: '#e67700' });
    var mul = ch(sv, L, '200000 × 10 = 2000000', { size: 23, bg: '#fff0f6', fill: C.pink }), mull = lab(sv, L, 'لیتر نفت خام', { size: 16, bg: C.pink, fill: '#fff', shadow: false });
    var dg = drop(L, '2000000', 1, { size: 38 }), dgl = lab(sv, L, 'ده درصد: یک صفر برمی‌داریم', { size: 15, bg: '#e7f5ff', fill: C.blue, shadow: false }), ok = K.check(L, .8);
    var qmk = K.qmark(sv, L), bs = K.burst(L, 16);
    var f = { rev: W(1, 'برعکس'), ch: W(1, 'ده درصد یعنی'), st: W(1, 'یک دهم است'), sl: W(2, 'ده قسمت مساوی'), gas: W(2, 'فقط یک قسمتش'), v: W(2, 'دویست هزار لیتر'), cp: W(3, 'ده تا از این'), mul: W(3, 'دویست هزار ضرب'), ck: W(4, 'با برداشتن') };
    return function (t, P, x) {
      var sh = Q.draw(t, P, x);
      op(tank, sh); pop(tl, BX + BW / 2, BY + BH + 30, sh);
      var sA = P(2, f.sl, 1.4); lines.forEach(function (l, i) { l.setAttribute('stroke-dashoffset', (BW * (1 - cl(sA * 1.5 - i * .06))).toFixed(1)); });
      var gA = P(2, f.gas, .6), cp = P(3, f.cp, 2.6);
      parts.forEach(function (p, i) { fillc(p, i === 0 && gA > 0 ? '#fab005' : (cp * 10 > i && i > 0 ? '#7a5a3a' : '#5c3d2e')); });
      pop(gas, BX + BW / 2, BY - 26, gA * (1 - P(3, 0, .4)));
      labs.forEach(function (l, i) { if (i === 0) { op(l, P(2, f.v, .6)); l.setAttribute('fill', '#5c3d00'); return; } var q = cl(cp * 10 - i + 1) ; op(l, q > 0 ? 1 : 0); l.setAttribute('y', lerp(BY + sl / 2, BY + i * sl + sl / 2, eio(q))); });
      cnt.setAttribute('x', BX - 30); cnt.setAttribute('y', BY + BH / 2); setT(cnt, Math.max(1, Math.ceil(cp * 10))); op(cnt, cl(cp * 6));
      pop(rev, 510, 120, P(1, f.rev, .6) * (1 - P(2, 0, .4)));
      pop(p10, 390, 200, P(1, f.ch, .6)); op(eqT, P(1, f.ch + .03, .5)); eqT.setAttribute('x', 434);
      FC.show(P(1, f.ch + .05, 1), P(1, f.ch + .08, 1)); FC.step(1, P(1, f.st - .1, 1.8), P(1, f.st - .1, 1.8));
      wb(mul, 540, 330, P(3, f.mul, 2.2)); pop(mull, 540, 372, P(3, f.mul + .1, .5));
      at(dg.g, 520, 460); op(dg.g, P(4, 0, .6)); dg.set(P(4, f.ck, 1.6)); pop(dgl, 540, 418, P(4, .05, .6)); pop(ok, 660, 460, P(4, f.ck + .15, .6));
      pop(qmk, 540, 300, (x.wait && x.k <= 0 ? 1 : 0) * sh);
      bAt(bs, 540, 330, t, x, 3, .8);
    };
  };

  /* ───────── ۱۱) ۴۰٪ عددی ۲۴۰ است … نوار ده‌قسمتی ───────── */
  A.find = function (sv, cx) {
    var W = Wf(cx), Q = qs(sv, cx, { chips: [['40% = 240', 0, W(0, 'چهل درصد'), '#f3f0ff', C.violet, true], ['70% = 280', 0, W(0, 'هفتاد درصد'), '#fff4e6', '#e67700', true], ['عددها و نسبتشان؟', 0, W(0, 'نسبتشان'), '#f1f3f5', C.ink]], gap: 220 }), L = Q.layer;
    var D = [[4, 240, 60, 600, C.violet, '#d0bfff', 'عدد اول', 150], [7, 280, 40, 400, '#e67700', '#ffd8a8', 'عدد دوم', 340]].map(function (d, k) {
      var B = bar(sv, L, 180, d[7], 520, 50, 10, { ls: 16 }), nm = lab(sv, L, d[6], { size: 17, bg: d[4], fill: '#fff' });
      var bt = brace(L, d[4]), btl = ch(sv, L, (d[0] * 10) + '% = ' + d[1], { size: 18, bg: '#fff', fill: d[4], stroke: d[4] });
      var bb = brace(L, C.pink), bbl = ch(sv, L, '100% = ' + d[3], { size: 18, bg: C.pink, fill: '#fff' });
      var dv = ch(sv, L, d[1] + ' ÷ ' + d[0] + ' = ' + d[2], { size: 19, stroke: d[4] }), dvl = lab(sv, L, '10%', { size: 14, bg: d[4], fill: '#fff', shadow: false });
      var ml = ch(sv, L, d[2] + ' × 10 = ' + d[3], { size: 19, bg: '#fff0f6', fill: C.pink });
      var fl = []; for (var i = 0; i < 10; i++) fl.push(T(L, 0, 0, String(d[2]), { size: 17, ltr: true, w: 900, fill: C.orange }));
      return { B: B, d: d, nm: nm, bt: bt, btl: btl, bb: bb, bbl: bbl, dv: dv, dvl: dvl, ml: ml, fl: fl };
    });
    var FC = fchain(sv, L, { x: [110, 200], y: 440, size: 22, items: [[600, 400], [3, 2]], ops: [null, '÷ 200'], hl: 1 });
    var rl = lab(sv, L, 'نسبت عدد اول به دوم', { size: 16, bg: '#fff9db', fill: '#7a4b00', shadow: false });
    var qmk = K.qmark(sv, L), bs = K.burst(L, 16);
    var f = [{ bar: W(1, 'نوار ده قسمتی'), ten: W(1, 'هر قسمت ده درصد'), k: W(1, 'چهار قسمت'), v: W(2, 'دویست و چهل است'), dv: W(2, 'هر قسمت'), ml: W(3, 'ده تا شصت') },
      { bar: W(4, 'عدد دوم'), ten: W(4, 'عدد دوم'), k: W(4, 'هفت قسمت'), v: W(4, 'روی هم دویست'), dv: W(4, 'هر قسمت'), ml: W(5, 'ده تا چهل') }];
    var S1 = [[1, 1, 1, 2, 2, 3], [4, 4, 4, 4, 4, 5]], W6 = W(6, 'بر دویست');
    return function (t, P, x) {
      var sh = Q.draw(t, P, x);
      D.forEach(function (o, k) {
        var B = o.B, d = o.d, s = S1[k], F = f[k], y = d[7];
        var aB = P(s[0], F.bar, .7), aT = P(s[1], F.ten, 1.6), aK = P(s[2], F.k, 1), aV = P(s[3], F.v, .8), aD = P(s[4], F.dv, 2), aM = P(s[5], F.ml, 2.4);
        op(B, aB); pop(o.nm, 110, y, aB);
        B.parts.forEach(function (p, i) { fillc(p, i < d[0] && aK * d[0] > i ? d[5] : (aM * (10 - d[0]) > i - d[0] && i >= d[0] ? '#fcc2d7' : '#f1f3f5')); });
        B.labs.forEach(function (l, i) {
          l.setAttribute('x', B.cx(i));
          var newV = i < d[0] ? cl((aD - .3 - i * .05) / .3) >= 1 : cl((aM - .15 - (i - d[0]) * .08) / .25) >= 1;
          setT(l, newV ? d[2] : '10%'); l.setAttribute('fill', newV ? C.ink : '#868e96');
          op(l, newV ? 1 : cl((aT - i * .07) * 4) * (i < d[0] ? 1 - cl((aD - .3 - i * .05) / .1) : 1 - cl((aM - .15 - (i - d[0]) * .08) / .1)));
        });
        /* عددهای پرنده: از آکولاد به قسمت‌ها، بعد از قسمت اول به بقیه */
        o.fl.forEach(function (el, i) {
          var q = i < d[0] ? cl((aD - .3 - i * .05) / .3) : cl((aM - .15 - (i - d[0]) * .08) / .25), sx = i < d[0] ? (B.edge(0) + B.edge(d[0])) / 2 : B.cx(0), sy = i < d[0] ? y - 56 : y;
          if (q <= 0 || q >= 1) { op(el, 0); return; } var e = eio(q); el.setAttribute('x', lerp(sx, B.cx(i), e)); el.setAttribute('y', lerp(sy, y, e) - Math.sin(e * Math.PI) * 36); op(el, 1);
        });
        o.bt.set(aK, B.edge(0), B.edge(d[0]), y - 32, true); pop(o.btl, (B.edge(0) + B.edge(d[0])) / 2, y - 58, aV);
        o.bb.set(P(s[5], F.ml + .1, 1), B.edge(0), B.edge(10), y + 32, false); pop(o.bbl, 440, y + 58, P(s[5], F.ml + .25, .6));
        var cy = y + 94, fade6 = k ? 1 - P(6, 0, .5) : 1;
        wb(o.dv, 260, cy, aD, fade6);
        wb(o.ml, 600, cy, aM, fade6);
      });
      FC.show(P(6, 0, 1), P(6, .05, 1), { n: [440, 208], d: [440, 398] }); FC.step(1, P(6, W6, 2.4), P(6, W6 + .05, 2.4));
      pop(rl, 380, 462, P(6, 0, .6));
      pop(qmk, 440, 160, (x.wait && x.k <= 0 ? 1 : 0) * sh);
      bAt(bs, 200, 440, t, x, 6, .9);
    };
  };

  /* ───────── ۱۲) فضای سبز شهر: ۳ از ۲۵ ← ۱۲ از ۱۰۰ ───────── */
  A.green = function (sv, cx) {
    var W = Wf(cx), Q = qs(sv, cx, { chips: [['شهر: 25 کیلومتر مربع', 0, W(0, 'بیست و پنج کیلومتر'), '#f1f3f5', C.ink], ['پارک: 3 کیلومتر مربع', 0, W(0, 'سه کیلومتر مربعش'), '#d3f9d8', C.green]], gap: 300, cs: 22 }), L = Q.layer;
    var X0 = 70, Y0 = 140, CS = 52, city = g(L), plots = [], subs = [], GP = [[0, 3], [2, 0], [3, 4]];
    K.rr(city, X0 - 5, Y0 - 5, CS * 5 + 8, CS * 5 + 8, 8, '#fff', '#868e96', 2);
    for (var r = 0; r < 5; r++) for (var q = 0; q < 5; q++) plots.push({ el: S(city, 'rect', { x: X0 + q * CS, y: Y0 + r * CS, width: CS - 3, height: CS - 3, rx: 5, fill: '#e9ecef' }), r: r, q: q, gr: GP.some(function (p) { return p[0] === r && p[1] === q; }) });
    var trees = g(city); GP.forEach(function (p) { var cx0 = X0 + p[1] * CS + 24, cy0 = Y0 + p[0] * CS + 24; [[-10, -8], [10, -6], [0, 10]].forEach(function (d) { S(trees, 'circle', { cx: cx0 + d[0], cy: cy0 + d[1], r: 8, fill: '#2b8a3e', opacity: .8 }); }); });
    var sl = g(L), lines = [];
    for (var i = 0; i < 5; i++) { lines.push(S(sl, 'line', { x1: X0 + i * CS + 24, x2: X0 + i * CS + 24, y1: Y0, y2: Y0, stroke: '#fff', 'stroke-width': 2.5 })); lines.push(S(sl, 'line', { x1: X0, x2: X0, y1: Y0 + i * CS + 24, y2: Y0 + i * CS + 24, stroke: '#fff', 'stroke-width': 2.5 })); }
    var nums = []; GP.forEach(function (p, k) { for (var j = 0; j < 4; j++) nums.push(T(L, X0 + p[1] * CS + 12 + (j % 2) * 25, Y0 + p[0] * CS + 13 + Math.floor(j / 2) * 25, String(k * 4 + j + 1), { size: 13, ltr: true, w: 900, fill: '#fff', stroke: '#2b8a3e', sw: 3 })); });
    var c25 = lab(sv, L, '25 قطعه', { size: 17, bg: '#fff9db', fill: '#7a4b00' }), c100 = lab(sv, L, '100 قطعهٔ کوچک', { size: 17, bg: '#fff9db', fill: '#7a4b00' });
    var FC = fchain(sv, L, { x: [470, 620], y: 230, size: 36, items: [[3, 25], [12, 100]], ops: [null, '× 4'], hl: 1 });
    var p12 = flyChip(sv, L, '12%', { size: 32 }), pl = lab(sv, L, 'فضای سبز', { size: 17, bg: C.green, fill: '#fff' });
    var qmk = K.qmark(sv, L), bs = K.burst(L, 16);
    var f = { gr: W(1, 'بیست و پنج قطعه'), g3: W(1, 'سه قطعه'), fs: W(1, 'سه بیست و پنجم'), sd: W(2, 'بیست و پنج را در چهار'), sn: W(2, 'صورت را هم در چهار'), sub: W(2, 'صد قطعه'), cnt: W(2, 'دوازده قطعه') };
    return function (t, P, x) {
      var sh = Q.draw(t, P, x);
      var gA = P(1, f.gr, 1), g3 = P(1, f.g3, .7);
      op(city, sh);
      plots.forEach(function (p, i) { op(p.el, cl(gA * 3 - (p.r + p.q) / 6) * .999 + (gA > 0 ? .001 : 0)); fillc(p.el, p.gr && g3 > 0 ? '#69db7c' : '#e9ecef'); });
      op(trees, g3); pop(c25, 200, 418, gA * (1 - P(2, f.sub, .4)));
      var sA = P(2, f.sub, 1.2);
      lines.forEach(function (l, i) { var e = eio(cl(sA * 1.4 - (i >> 1) * .08)); if (i % 2 === 0) l.setAttribute('y2', (Y0 + 5 * CS * e).toFixed(1)); else l.setAttribute('x2', (X0 + 5 * CS * e).toFixed(1)); });
      op(sl, sA > 0 ? 1 : 0); pop(c100, 200, 418, P(2, f.sub, .6));
      var cA = P(2, f.cnt, 1.6); nums.forEach(function (n, j) { op(n, cl(cA * 12 - j)); });
      FC.show(P(1, f.fs, 1), P(1, f.fs + .05, 1)); FC.step(1, P(2, f.sd, 2), P(2, f.sn, 2));
      p12.set(P(3, 0, 1), 620, FC.yN, 545, 370, 60); pop(pl, 545, 420, P(3, .25, .6));
      pop(qmk, 545, 360, (x.wait && x.k <= 0 ? 1 : 0) * sh);
      bAt(bs, 545, 370, t, x, 3, .2);
    };
  };

  /* ───────── ۱۳) رنگ کردن قلب در جدول صدتایی ───────── */
  var HEART = [[1, 2, 7, 8], [0, 1, 2, 3, 6, 7, 8, 9], [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], [1, 2, 3, 4, 5, 6, 7, 8], [2, 3, 4, 5, 6, 7], [3, 4, 5, 6], [4, 5]];
  A.heart = function (sv, cx) {
    var W = Wf(cx), Q = qs(sv, cx, { chips: [['100 خانهٔ مساوی', 0, W(0, 'صد خانهٔ'), '#fff9db', '#7a4b00'], ['دلخواه رنگ کن', 0, W(0, 'دوست داری'), '#fff0f6', C.pink]], gap: 240 }), L = Q.layer;
    var G1 = grid(L, 80, 132, 10, 10, 28), rc = HEART.map(function () { return T(L, 0, 0, '', { size: 20, ltr: true, w: 900, fill: C.pink }); });
    var band = K.rr(L, 76, 0, 284, 32, 6, 'none', '#fab005', 4);
    var brush = g(L); S(brush, 'rect', { x: -5, y: -40, width: 10, height: 34, rx: 4, fill: '#a9744f' }); S(brush, 'path', { d: 'M-8 -8 L8 -8 L6 8 Q0 16 -6 8 Z', fill: '#e64980' });
    var sum = ch(sv, L, '4 + 8 + 10 + 10 + 8 + 6 + 4 + 2 = 52', { size: 20, stroke: '#f783ac' });
    var FC = fchain(sv, L, { x: [540], y: 230, size: 38, items: [[52, 100]], ops: [null], hl: 0 });
    var fl = lab(sv, L, 'رنگ‌شده به کل', { size: 15, bg: '#fff0f6', fill: C.pink, shadow: false });
    var p52 = flyChip(sv, L, '52%', { size: 32 }), why = lab(sv, L, '100 خانه: تعداد رنگی‌ها = درصد', { size: 17, bg: '#fff9db', fill: '#7a4b00' });
    var you = lab(sv, L, 'حالا نوبت توست!', { size: 22, bg: C.teal, fill: '#fff' });
    var bs = K.burst(L, 18);
    var f0 = W(2, 'چهار، هشت'), f1 = W(2, 'روی هم'), fP = W(1, 'یک قلب'), fs = W(3, 'پنجاه و دو صدم'), fp = W(4, 'پنجاه و دو درصد'), fw = W(4, 'درست صد خانه');
    var cells = []; HEART.forEach(function (row, r) { row.forEach(function (q) { cells.push([r + 1, q]); }); });
    return function (t, P, x) {
      var sh = Q.draw(t, P, x);
      op(G1, sh);
      /* قلم‌مو ردیف‌به‌ردیف رنگ می‌زند */
      var pA = P(1, fP, 3.2), n = Math.round(pA * cells.length);
      cells.forEach(function (c, j) { fillc(G1.cells[c[0] * 10 + c[1]], j < n ? '#f03e3e' : '#f1f3f5'); });
      if (pA > 0 && pA < 1) { var c = cells[Math.min(cells.length - 1, n)], p = G1.pos(c[0], c[1]); at(brush, p[0], p[1] - 4); op(brush, 1); } else op(brush, 0);
      var cur = -1;
      HEART.forEach(function (row, r) {
        var fr = f0 + (f1 - f0) * r / 8, a = P(2, fr, .5);
        if (a > 0 && P(2, f0 + (f1 - f0) * (r + 1) / 8, .2) < 1) cur = r;
        rc[r].setAttribute('x', 384); rc[r].setAttribute('y', 132 + (r + 1) * 28 + 13); setT(rc[r], roll(0, row.length, a)); op(rc[r], cl(a * 4));
      });
      band.setAttribute('y', 128 + (cur + 1) * 28); op(band, cur >= 0 && P(2, f1, .3) < 1 ? 1 : 0);
      wb(sum, 380, 482, P(2, f1, 2.2));
      FC.show(P(3, fs, 1.1), P(3, fs + .05, 1.1), { n: [560, 482], d: [230, 420] }); pop(fl, 540, 160, P(3, fs, .5));
      p52.set(P(4, fp, 1), 540, FC.yN, 660, 230, 50); pop(why, 580, 330, P(4, fw, .6) * (1 - P(5, 0, .4)));
      pop(you, 580, 380, P(5, 0, .7));
      bAt(bs, 660, 230, t, x, 4, fp + .05);
    };
  };

  /* ───────── ۱۴) راه مدرسهٔ نادر ───────── */
  A.road = function (sv, cx) {
    var W = Wf(cx), Q = qs(sv, cx, { chips: [['کل راه: 800 متر', 0, W(0, 'هشتصد متر'), '#f1f3f5', C.ink], ['رفته: 200 متر', 0, W(0, 'دویست متر از راه'), '#ebfbee', C.green]], gap: 240 }), L = Q.layer;
    var RX1 = 640, RX0 = 120, RY = 230, SG = (RX1 - RX0) / 4, road = g(L);
    K.rr(road, RX0 - 6, RY - 16, RX1 - RX0 + 12, 32, 16, '#868e96');
    var segs = []; for (var i = 0; i < 4; i++) segs.push(K.rr(road, RX1 - (i + 1) * SG + 3, RY - 11, SG - 6, 22, 11, '#adb5bd'));
    var ticks = [], tl = []; for (i = 0; i <= 4; i++) { ticks.push(S(road, 'line', { x1: RX1 - i * SG, x2: RX1 - i * SG, y1: RY - 24, y2: RY + 24, stroke: '#343a40', 'stroke-width': 3 })); tl.push(T(road, RX1 - i * SG, RY + 42, String(i * 200), { size: 17, ltr: true, w: 900, fill: '#495057' })); }
    var home = g(L); S(home, 'path', { d: 'M-34 0 L0 -30 L34 0 Z', fill: '#e8590c' }); K.rr(home, -26, 0, 52, 40, 3, '#ffe8cc', '#e8590c', 2); K.rr(home, -8, 16, 16, 24, 2, '#a9744f'); at(home, RX1 + 52, RY - 20);
    var sch = g(L); K.rr(sch, -40, -20, 80, 60, 4, '#d0ebff', '#1c7ed6', 2); S(sch, 'path', { d: 'M-46 -20 L0 -48 L46 -20 Z', fill: '#1c7ed6' }); [-24, 0, 24].forEach(function (d) { K.rr(sch, d - 7, -6, 14, 14, 2, '#fff'); }); at(sch, RX0 - 56, RY - 26);
    var kid = K.kid(sv, L, RX1, RY - 70, { s: .42, shirt: '#2f9e44' });
    var q4 = lab(sv, L, '4 تکهٔ 200 متری', { size: 17, bg: '#fff9db', fill: '#7a4b00' }), one = lab(sv, L, '1 تکه', { size: 15, bg: C.green, fill: '#fff', shadow: false });
    var FC = fchain(sv, L, { x: [150, 290, 430], y: 392, size: 32, items: [[200, 800], [1, 4], [25, 100]], ops: [null, '÷ 200', '× 25'], hl: 2 });
    var p25 = flyChip(sv, L, '25%', { size: 30 }), pr = lab(sv, L, 'رفته', { size: 16, bg: C.green, fill: '#fff', shadow: false });
    var rem = ch(sv, L, '100% − 25% = 75%', { size: 22, bg: '#fff4e6', fill: '#e67700' }), remL = lab(sv, L, '75% مانده', { size: 17, bg: '#e67700', fill: '#fff' });
    var qmk = K.qmark(sv, L), bs = K.burst(L, 16);
    var f = { walk: W(0, 'دویست متر از راه'), fs: W(1, 'دویست، هشتصدم'), s1: W(1, 'بر دویست'), q4: W(1, 'چهار تکهٔ'), one: W(1, 'یک تکه'), s2d: W(2, 'در بیست و پنج'), p: W(2, 'پس نادر'), rem: W(3, 'صد منهای') };
    return function (t, P, x) {
      var sh = Q.draw(t, P, x);
      var wk = P(0, f.walk, 3.5);
      kid.set(x.clk, { x: lerp(RX1, RX1 - SG, wk), y: RY - 70 + (wk > 0 && wk < 1 ? -Math.abs(Math.sin(x.clk * 9)) * 4 : 0), arm: wk > 0 && wk < 1 ? 20 * Math.sin(x.clk * 9) : 8 });
      var q4a = P(1, f.q4, .8), rA = P(3, f.rem, 1.4);
      segs.forEach(function (s, i) { fillc(s, i === 0 && wk > 0 ? '#51cf66' : (rA * 3 > i - 1 && i > 0 ? '#ffa94d' : '#adb5bd')); });
      tl.forEach(function (l, i) { op(l, i === 0 || i === 4 ? 1 : q4a); }); ticks.forEach(function (l, i) { op(l, i === 0 || i === 4 ? 1 : q4a); });
      pop(q4, 380, 140, q4a * (1 - P(2, 0, .4))); pop(one, RX1 - SG / 2, RY - 104 + 0, P(1, f.one, .5) * (1 - P(2, 0, .4)));
      FC.show(P(1, f.fs, 1), P(1, f.fs + .05, 1)); var a1 = P(1, f.s1, 2); FC.step(1, a1, a1);
      FC.step(2, P(2, f.s2d - .05, 2.2), P(2, f.s2d, 2.2));
      p25.set(P(2, f.p, 1), 430, FC.yN, 545, 392, 50); pop(pr, 545, 352, P(2, f.p + .1, .5));
      wb(rem, 610, 476, P(3, f.rem, 2)); pop(remL, (RX0 + RX1 - SG) / 2, RY - 50, rA);
      pop(qmk, 380, 340, (x.wait && x.k <= 0 ? 1 : 0) * sh);
      bAt(bs, 545, 392, t, x, 2, f.p + .1);
    };
  };

  /* ───────── ۱۵) چهار شکل رنگی ───────── */
  function shapeRect(p) { var c = g(p), hot = []; for (var i = 0; i < 8; i++) { var r = Math.floor(i / 4), q = i % 4, on = (r + q) % 2 === 1; var e = S(c, 'rect', { x: -72 + q * 36, y: -36 + r * 36, width: 36, height: 36, fill: on ? '#fd7e14' : '#fff', stroke: '#343a40', 'stroke-width': 2 }); if (on) hot.push(e); } c.hot = hot; c.n = 8; return c; }
  function shapeStrip(p) { var c = g(p), hot = []; for (var i = 0; i < 5; i++) { var on = i === 1 || i === 2; var e = S(c, 'rect', { x: -75 + i * 30, y: -18, width: 30, height: 36, fill: on ? '#da77f2' : '#fff', stroke: '#343a40', 'stroke-width': 2 }); if (on) hot.push(e); } c.hot = hot; return c; }
  function shapeCircle(p) { var c = g(p), hot = []; for (var i = 0; i < 8; i++) { var a0 = -Math.PI / 2 + i * Math.PI / 4, on = i === 0 || i === 4; var e = S(c, 'path', { d: slicePath(0, 0, 70, a0, a0 + Math.PI / 4), fill: on ? '#c0eb75' : '#fff', stroke: '#343a40', 'stroke-width': 2 }); if (on) hot.push(e); } c.hot = hot; return c; }
  function shapeSquare(p) { var c = g(p), hot = []; for (var i = 0; i < 4; i++) { var on = i === 3; var e = S(c, 'rect', { x: -50 + (i % 2) * 50, y: -50 + Math.floor(i / 2) * 50, width: 50, height: 50, fill: on ? '#e64980' : '#fff', stroke: '#343a40', 'stroke-width': 2 }); if (on) hot.push(e); } c.hot = hot; return c; }
  A.shapes = function (sv, cx) {
    var W = Wf(cx), Q = qs(sv, cx, { chips: [['اول: کسر قسمت رنگ‌شده', 0, W(0, 'اول کسر'), '#fff9db', '#7a4b00'], ['دوم: کسر با مخرج 100', 0, W(0, 'مخرج صد'), '#e7f5ff', C.blue]], gap: 310, cs: 22 }), L = Q.layer;
    var SH = [
      { mk: shapeRect, items: [[4, 8], [1, 2], [50, 100]], ops: [null, '÷ 4', '× 50'], pct: '50%', s: 1, f: [W(1, 'هشت خانه'), W(1, 'چهار تایش'), W(1, 'یعنی یک دوم'), W(1, 'یعنی پنجاه صدم'), W(1, 'پنجاه درصد')] },
      { mk: shapeStrip, items: [[2, 5], [40, 100]], ops: [null, '× 20'], pct: '40%', s: 2, f: [W(2, 'پنج خانه'), W(2, 'دو خانه'), W(2, 'در بیست ضرب'), null, W(2, 'چهل درصد')] },
      { mk: shapeCircle, items: [[2, 8], [1, 4], [25, 100]], ops: [null, '÷ 2', '× 25'], pct: '25%', s: 3, f: [W(3, 'هشت قسمت'), W(3, 'دو تایش'), W(3, 'یعنی یک چهارم'), W(3, 'و یک چهارم یعنی'), W(3, 'بیست و پنج درصد')] },
      { mk: shapeSquare, items: [[1, 4], [25, 100]], ops: [null, '× 25'], pct: '25%', s: 4, f: [W(4, 'چهار قسمت'), W(4, 'یکی‌اش'), W(4, 'باز هم'), null, W(4, 'بیست و پنج درصد')] }];
    var GX = [640, 470, 300, 130];
    SH.forEach(function (o) {
      o.g = o.mk(L);
      var xs = o.items.length === 3 ? [330, 450, 570] : [360, 500];
      o.fc = fchain(sv, L, { x: xs, y: 260, size: 30, items: o.items, ops: o.ops, hl: o.items.length - 1 });
      o.xs = xs; o.pc = flyChip(sv, L, o.pct, { size: 24 });
    });
    var same = lab(sv, L, 'شکلشان فرق دارد ولی کسرشان یکی است', { size: 18, bg: '#fff9db', fill: '#7a4b00' }), eqs = T(L, 215, 440, '=', { size: 40, ltr: true, w: 900, fill: C.pink, raw: true });
    var qmk = K.qmark(sv, L), bs = K.burst(L, 16);
    return function (t, P, x) {
      var sh = Q.draw(t, P, x);
      SH.forEach(function (o, k) {
        var s = o.s, inA = P(s, 0, .8), go = P(s + 1, 0, 1), xx = lerp(160, GX[k], go), yy = lerp(260, 430, go), sc = lerp(1.25, .62, go);
        at(o.g, xx, yy, Math.max(.001, sc * eo(inA))); op(o.g, inA);
        var pul = P(s, o.f[1], .3) * (1 - P(s, o.f[2], .3)), wob = .5 + .5 * Math.sin(x.clk * 8);
        o.g.hot.forEach(function (h) { h.setAttribute('stroke', pul > .5 && wob > .5 ? '#fab005' : '#343a40'); h.setAttribute('stroke-width', pul > .5 ? 5 : 2); });
        if (k === 2 || k === 3) { var p5 = P(5, 0, .4); o.g.setAttribute('opacity', 1); o.g.hot.forEach(function (h) { if (p5 > 0) { h.setAttribute('stroke', wob > .5 ? '#fab005' : '#343a40'); h.setAttribute('stroke-width', 4); } }); }
        o.fc.show(P(s, o.f[1], 1), P(s, o.f[0], 1)); o.fc.fade(1 - go);
        o.fc.step(1, P(s, o.f[2], 2), P(s, o.f[2], 2));
        if (o.items.length === 3) o.fc.step(2, P(s, o.f[3], 2), P(s, o.f[3], 2));
        var last = o.xs[o.xs.length - 1], pa = P(s, o.f[4], 1);
        if (go > 0) { at(o.pc.g, GX[k], 505); op(o.pc.g, 1); } else o.pc.set(pa, last, o.fc.yN, last + 110, 260, 50);
      });
      pop(same, 380, 140, P(5, 0, .6)); op(eqs, P(5, .2, .5)); eqs.setAttribute('x', 215); eqs.setAttribute('y', 432);
      pop(qmk, 450, 260, (x.wait && x.k <= 0 ? 1 : 0) * sh);
      bAt(bs, 215, 430, t, x, 5, .3);
    };
  };

  /* ───────── ۱۶) درصد ← کسر ساده ───────── */
  function pic(p, kind) {
    var c = g(p);
    if (kind === 'half' || kind === 'full') { S(c, 'circle', { r: 46, fill: '#fff', stroke: '#343a40', 'stroke-width': 2 }); S(c, 'path', { d: kind === 'full' ? 'M0 -46 A46 46 0 1 1 -0.1 -46 Z' : 'M0 -46 A46 46 0 0 1 0 46 Z', fill: '#4dabf7', stroke: '#343a40', 'stroke-width': 2 }); }
    else if (kind === 'bar5') { for (var i = 0; i < 5; i++) S(c, 'rect', { x: -70 + i * 28, y: -18, width: 28, height: 36, fill: i < 4 ? '#ffa94d' : '#fff', stroke: '#343a40', 'stroke-width': 2 }); }
    else { var n = kind; for (var j = 0; j < 100; j++) S(c, 'rect', { x: -45 + (9 - j % 10) * 9, y: -45 + Math.floor(j / 10) * 9, width: 8, height: 8, fill: j < n ? '#f06595' : '#f1f3f5' }); }
    return c;
  }
  A.tofrac = function (sv, cx) {
    var W = Wf(cx), Q = qs(sv, cx, { chips: [['درصد به کسر', 0, W(0, 'درصدها را به شکل کسر'), '#f3f0ff', C.violet], ['مخرج 100', 0, W(0, 'مخرج صد'), '#e7f5ff', C.blue]], gap: 220 }), L = Q.layer;
    var concept = g(L); var cA = ch(sv, concept, '□% = □/100', { size: 34, bg: '#fff', fill: C.violet, stroke: C.violet });
    var cL = lab(sv, concept, 'هر درصد یعنی یک کسر با مخرج 100', { size: 18, bg: C.violet, fill: '#fff', shadow: false }); at(cL, 0, 56);
    var IT = [
      { p: '50%', items: [[50, 100], [1, 2]], ops: [null, '÷ 50'], pic: 'half', s: 1, f: [0, W(1, 'بر پنجاه')], res: '50% = 1/2', note: 'نصف' },
      { p: '100%', items: [[100, 100]], ops: [null], pic: 'full', s: 2, f: [0, W(2, 'برابر یک')], res: '100% = 1', one: true, note: 'همه' },
      { p: '1%', items: [[1, 100]], ops: [null], pic: 1, s: 3, f: [0, W(3, 'ساده نمی‌شود')], res: '1% = 1/100', note: 'ساده نمی‌شود' },
      { p: '80%', items: [[80, 100], [4, 5]], ops: [null, '÷ 20'], pic: 'bar5', s: 4, f: [0, W(4, 'بر بیست')], res: '80% = 4/5' },
      { p: '38%', items: [[38, 100], [19, 50]], ops: [null, '÷ 2'], pic: 38, s: 5, f: [0, W(5, 'بر دو تقسیم')], res: '38% = 19/50' }];
    var GXs = [110, 245, 380, 515, 650];
    IT.forEach(function (o) {
      o.chip = ch(sv, L, o.p, { size: 30, bg: '#f3f0ff', fill: C.violet, stroke: C.violet });
      o.eq = T(L, 205, 262, '=', { size: 32, ltr: true, w: 900, fill: '#868e96', raw: true });
      o.fc = fchain(sv, L, { x: [300, 450], y: 262, size: 34, items: o.items, ops: o.ops, hl: o.items.length - 1 });
      o.pic = pic(L, o.pic); o.res = ch(sv, L, o.res, { size: 17, bg: '#fff0f6', fill: C.pink });
      if (o.one) { o.oneT = txt(L, 430, 262, '= 1', { size: 40, ltr: true, w: 900, fill: C.pink }); }
      if (o.note) o.nt = lab(sv, L, o.note, { size: 16, bg: '#fff9db', fill: '#7a4b00', shadow: false });
    });
    var bs = K.burst(L, 16);
    return function (t, P, x) {
      var sh = Q.draw(t, P, x);
      pop(concept, 380, 250, sh * (1 - P(1, 0, .5)));
      IT.forEach(function (o, k) {
        var s = o.s, inA = P(s, 0, .6), out = 1 - P(s + 1, 0, .6), live = inA * out;
        pop(o.chip, 130, 262, live); op(o.eq, P(s, .08, .5) * out);
        o.fc.show(P(s, .1, 1.1), P(s, .16, 1.1), { n: [118, 262], d: [150, 262] }); o.fc.fade(out);
        if (o.items.length > 1) o.fc.step(1, P(s, o.f[1] - .05, 2), P(s, o.f[1] - .05, 2));
        if (o.oneT) wt(o.oneT, P(s, o.f[1] - .1, 1.2) * out);
        pop(o.pic, 620, 262, P(s, .3, .7) * out, .95);
        if (o.nt) pop(o.nt, 620, 340, P(s, o.f[1] || .5, .6) * out);
        wb(o.res, GXs[k], 470, P(s + 1, 0, 1.6) + (s === 5 ? P(5, .9, 1.2) : 0));
      });
      bAt(bs, 450, 262, t, x, 5, .7);
    };
  };

  /* ───────── ۱۷) هندوانه: ۹۰٪ آب ───────── */
  A.melon = function (sv, cx) {
    var W = Wf(cx), Q = qs(sv, cx, { chips: [['90% آب', 0, W(0, 'نود درصد'), '#e7f5ff', C.blue], ['10 کیلوگرم', 0, W(0, 'ده کیلوگرمی'), '#ebfbee', C.green]], gap: 220 }), L = Q.layer;
    var mel = g(L); S(mel, 'circle', { r: 108, fill: '#2b8a3e' }); for (var i = 0; i < 6; i++) S(mel, 'path', { d: 'M' + (-80 + i * 32) + ' -80 Q' + (-70 + i * 30) + ' 0 ' + (-80 + i * 32) + ' 80', fill: 'none', stroke: '#51cf66', 'stroke-width': 7, opacity: .7 });
    var cut = g(L); S(cut, 'path', { d: 'M-90 0 A90 90 0 0 0 90 0 Z', fill: '#ff8787', stroke: '#2b8a3e', 'stroke-width': 8 }); [[-40, 20], [0, 34], [40, 20], [-20, 52], [22, 54]].forEach(function (d) { S(cut, 'ellipse', { cx: d[0], cy: d[1], rx: 4, ry: 6, fill: '#212529' }); });
    var B = bar(sv, L, 330, 226, 380, 60, 10, { ls: 15 }), br = brace(L, C.green), brl = lab(sv, L, '10 کیلوگرم', { size: 17, bg: C.green, fill: '#fff' });
    var drops = B.parts.map(function (p, i) { var d = S(L, 'path', { d: 'M0 -12 Q9 0 0 8 Q-9 0 0 -12 Z', fill: '#fff' }); return d; });
    var e1 = ch(sv, L, '10 ÷ 10 = 1', { size: 23, stroke: '#69db7c' }), e1l = lab(sv, L, '10% = 1 کیلوگرم', { size: 16, bg: C.green, fill: '#fff', shadow: false });
    var e2 = ch(sv, L, '9 × 1 = 9', { size: 25, bg: '#e7f5ff', fill: C.blue }), e2l = lab(sv, L, 'کیلوگرم آب', { size: 16, bg: C.blue, fill: '#fff', shadow: false });
    var cnt = T(L, 0, 0, '', { size: 22, ltr: true, w: 900, fill: C.blue });
    var e3 = ch(sv, L, '10 − 1 = 9', { size: 23, bg: '#fff4e6', fill: '#e67700' }), e3l = lab(sv, L, 'آب نیست: 1 کیلوگرم', { size: 15, bg: '#e67700', fill: '#fff', shadow: false }), ok = K.check(L, .7);
    var qmk = K.qmark(sv, L), bs = K.burst(L, 16);
    var f = { ten: W(1, 'ده درصدِ'), e1: W(1, 'یک کیلوگرم'), nine: W(2, 'نه تا ده'), e2: W(2, 'نه تا یک'), alt: W(3, 'آب نیست'), e3: W(3, 'ده منهای') };
    return function (t, P, x) {
      var sh = Q.draw(t, P, x);
      at(mel, 165, 250, 1 + .02 * Math.sin(x.clk * 2)); op(mel, sh); at(cut, 165, 390); op(cut, sh);
      op(B, sh); br.set(sh, B.edge(0), B.edge(10), 190, true); pop(brl, 520, 162, sh);
      var a1 = P(1, f.e1, .8), a9 = P(2, f.nine, 2.4), a3 = P(3, f.alt, .7);
      B.parts.forEach(function (p, i) { fillc(p, i < 9 ? (a9 * 9 > i ? '#4dabf7' : '#f1f3f5') : (a3 > 0 ? '#ffa94d' : '#f1f3f5')); });
      B.labs.forEach(function (l, i) { l.setAttribute('y', 252); setT(l, '1'); op(l, i === 0 ? P(1, f.e1, .6) : cl((a1 - .5) * 2 - i * .06)); l.setAttribute('fill', '#495057'); });
      drops.forEach(function (d, i) { at(d, B.cx(i), 218, 1); op(d, i < 9 && a9 * 9 > i ? 1 : 0); });
      wb(e1, 450, 316, P(1, f.ten, 1.8)); pop(e1l, 640, 316, a1);
      wb(e2, 450, 396, P(2, f.e2, 1.6)); pop(e2l, 620, 396, P(2, f.e2, .5));
      cnt.setAttribute('x', 300); cnt.setAttribute('y', 226); setT(cnt, Math.max(0, Math.ceil(a9 * 9))); op(cnt, cl(a9 * 5) * (1 - P(3, 0, .4)));
      wb(e3, 450, 476, P(3, f.e3, 1.6)); pop(e3l, 640, 440, a3); pop(ok, 570, 476, P(3, f.e3 + .2, .6));
      pop(qmk, 520, 316, (x.wait && x.k <= 0 ? 1 : 0) * sh);
      bAt(bs, 450, 396, t, x, 2, f.e2 + .1);
    };
  };

  /* ───────── ۱۸) منبع آب: ۴۰٪ = ۸۰۰۰ لیتر ───────── */
  A.tank = function (sv, cx) {
    var W = Wf(cx), Q = qs(sv, cx, { chips: [['40% = 8000 لیتر', 0, W(0, 'هشت هزار'), '#e7f5ff', C.blue], ['گنجایش کل؟', 0, W(0, 'گنجایش کل'), '#f1f3f5', C.ink]], gap: 240 }), L = Q.layer;
    var BX = 130, BY = 140, BW = 170, BH = 330, sl = BH / 10, tk = g(L);
    K.rr(tk, BX - 6, BY - 6, BW + 12, BH + 12, 18, '#fff', '#495057', 4);
    var parts = []; for (var i = 0; i < 10; i++) parts.push(S(tk, 'rect', { x: BX, y: BY + BH - (i + 1) * sl, width: BW, height: sl, fill: '#f8f9fa' }));
    var lines = []; for (i = 1; i < 10; i++) lines.push(S(tk, 'line', { x1: BX, x2: BX + BW, y1: BY + BH - i * sl, y2: BY + BH - i * sl, stroke: '#adb5bd', 'stroke-width': 2, 'stroke-dasharray': BW, 'stroke-dashoffset': BW }));
    var labs = parts.map(function (p, i) { return T(L, BX + BW / 2, BY + BH - (i + .5) * sl, '2000', { size: 16, ltr: true, w: 900, fill: '#fff' }); });
    var wave = S(L, 'rect', { x: BX, width: BW, fill: '#4dabf7' });
    var br = g(L), brP = S(br, 'path', { fill: 'none', stroke: C.blue, 'stroke-width': 3 }), brl = ch(sv, L, '40% = 8000', { size: 18, bg: '#e7f5ff', fill: C.blue });
    var e1 = ch(sv, L, '8000 ÷ 4 = 2000', { size: 23, stroke: '#74c0fc' }), e1l = lab(sv, L, 'هر قسمت (10%)', { size: 15, bg: C.blue, fill: '#fff', shadow: false });
    var e2 = ch(sv, L, '2000 × 10 = 20000', { size: 24, bg: '#fff0f6', fill: C.pink }), e2l = lab(sv, L, 'لیتر: گنجایش کل', { size: 15, bg: C.pink, fill: '#fff', shadow: false });
    var e3 = ch(sv, L, '4 × 2000 = 8000', { size: 22, bg: '#ebfbee', fill: C.green }), e3l = lab(sv, L, 'امتحان', { size: 15, bg: C.green, fill: '#fff', shadow: false }), ok = K.check(L, .7);
    var cnt = T(L, 0, 0, '', { size: 22, ltr: true, w: 900, fill: C.pink });
    var qmk = K.qmark(sv, L), bs = K.burst(L, 16);
    var f = { sl: W(1, 'ده قسمت مساوی'), four: W(1, 'چهار قسمت'), v: W(1, 'هشت هزار لیتر'), e1: W(2, 'هشت هزار تقسیم'), all: W(3, 'ده تا دو'), ck: W(4, 'چهار تا دو') };
    return function (t, P, x) {
      var sh = Q.draw(t, P, x);
      op(tk, sh);
      var sA = P(1, f.sl, 1.4); lines.forEach(function (l, i) { l.setAttribute('stroke-dashoffset', (BW * (1 - cl(sA * 1.5 - i * .06))).toFixed(1)); });
      var wA = P(1, f.four, 1.6), h = 4 * sl * wA; wave.setAttribute('y', (BY + BH - h).toFixed(1)); wave.setAttribute('height', h.toFixed(1)); op(wave, wA > 0 ? .9 : 0);
      var vA = P(1, f.v, .6); brP.setAttribute('d', 'M' + (BX + BW + 12) + ' ' + (BY + BH) + ' l10 0 L' + (BX + BW + 22) + ' ' + (BY + BH - 4 * sl) + ' l-10 0'); op(br, vA); pop(brl, BX + BW + 100, BY + BH - 2 * sl, vA);
      var dA = P(2, f.e1, 2), aA = P(3, f.all, 2.6);
      parts.forEach(function (p, i) { fillc(p, i >= 4 && aA * 6 > i - 4 ? '#d0ebff' : '#f8f9fa'); });
      labs.forEach(function (l, i) {
        var q = i < 4 ? cl((dA - .4 - i * .1) / .3) : cl((aA - (i - 4) * .12) / .3), sx = i < 4 ? BX + BW + 100 : BX + BW / 2, sy = i < 4 ? BY + BH - 2 * sl : BY + BH - 3.5 * sl;
        if (q <= 0) { op(l, 0); return; } var e = eio(q), ty = BY + BH - (i + .5) * sl; l.setAttribute('x', lerp(sx, BX + BW / 2, e)); l.setAttribute('y', lerp(sy, ty, e) - Math.sin(e * Math.PI) * 30); op(l, 1); l.setAttribute('fill', i < 4 ? '#fff' : C.blue);
      });
      wb(e1, 530, 200, dA); pop(e1l, 530, 160, cl(dA * 3));
      cnt.setAttribute('x', BX - 34); cnt.setAttribute('y', BY + BH / 2); setT(cnt, 4 + Math.min(6, Math.ceil(aA * 6))); op(cnt, cl(aA * 5));
      wb(e2, 530, 300, P(3, f.all, 2.2)); pop(e2l, 530, 340, P(3, f.all + .2, .5));
      wb(e3, 520, 440, P(4, f.ck, 1.8)); pop(e3l, 520, 400, P(4, 0, .5)); pop(ok, 650, 440, P(4, f.ck + .2, .6));
      pop(qmk, 530, 250, (x.wait && x.k <= 0 ? 1 : 0) * sh);
      bAt(bs, 530, 300, t, x, 3, .6);
    };
  };

  /* ───────── ۱۹) کامل کردن مستطیل از ۲۵٪ ───────── */
  A.rect = function (sv, cx) {
    var W = Wf(cx), Q = qs(sv, cx, { chips: [['این مستطیل = 25%', 0, W(0, 'بیست و پنج درصد'), '#fff9db', '#7a4b00'], ['مستطیل کامل؟', 0, W(0, 'مستطیل کامل'), '#f1f3f5', C.ink]], gap: 240 }), L = Q.layer;
    var RW = 128, RH = 58;
    function piece(main) { var c = g(L); K.rr(c, -RW / 2, -RH / 2, RW, RH, 3, main ? '#ffe500' : '#fff9c4', '#343a40', 2.5); T(c, 0, 1, main ? '25%' : '25%', { size: 18, ltr: true, w: 900, fill: main ? '#5c3d00' : '#adb5bd' }); return c; }
    var FC = fchain(sv, L, { x: [470, 620], y: 180, size: 34, items: [[25, 100], [1, 4]], ops: [null, '÷ 25'], hl: 1 });
    var p25 = ch(sv, L, '25%', { size: 28, bg: '#fff9db', fill: '#7a4b00' }), eq = T(L, 400, 180, '=', { size: 32, ltr: true, w: 900, fill: '#868e96', raw: true });
    var oneOf4 = lab(sv, L, 'یکی از 4 قسمت مساوی', { size: 17, bg: '#fff9db', fill: '#7a4b00' });
    var A1 = [piece(true), piece(false), piece(false), piece(false)], A2 = [piece(true), piece(false), piece(false), piece(false)];
    var o1 = K.rr(L, 0, 0, 2 * RW + 10, 2 * RH + 10, 6, 'none', C.pink, 3), o2 = K.rr(L, 0, 0, 4 * RW + 10, RH + 10, 6, 'none', C.pink, 3);
    o1.setAttribute('stroke-dasharray', '8 6'); o2.setAttribute('stroke-dasharray', '8 6');
    var l1 = lab(sv, L, 'دو بالا، دو پایین', { size: 16, bg: C.pink, fill: '#fff', shadow: false }), l2 = lab(sv, L, 'چهار تا در یک ردیف', { size: 16, bg: C.pink, fill: '#fff', shadow: false });
    var ok1 = K.check(L, .7), ok2 = K.check(L, .7);
    var qmk = K.qmark(sv, L), bs = K.burst(L, 16);
    var f = { fs: W(1, 'بیست و پنج صدم'), st: W(1, 'یک چهارم است'), one: W(1, 'یکی از چهار'), a1: W(2, 'چهار تا از همین'), a1b: W(2, 'دو تا بالا'), a2: W(3, 'هر چهار تا'), ok: W(3, 'هر دو شکل') };
    var P1 = [[0, 0], [1, 0], [0, 1], [1, 1]];
    return function (t, P, x) {
      var sh = Q.draw(t, P, x);
      var sx = 180, sy = 190;
      pop(p25, 330, 180, P(1, 0, .6)); op(eq, P(1, .05, .5));
      FC.show(P(1, f.fs - .05, 1), P(1, f.fs, 1), { n: [322, 180], d: [345, 180] }); FC.step(1, P(1, f.st - .12, 2), P(1, f.st - .12, 2));
      pop(oneOf4, 340, 250, P(1, f.one, .6) * (1 - P(2, 0, .4)));
      /* چیدمان ۱: ۲×۲ */
      var bx = 90, by = 282;
      A1.forEach(function (pc, i) {
        var a = i === 0 ? P(2, f.a1, 1.1) : P(2, f.a1b + (i - 1) * .06, 1.1), tx = bx + RW / 2 + 5 + P1[i][0] * RW, ty = by + RH / 2 + 5 + P1[i][1] * RH, e = eio(a);
        at(pc, lerp(sx, tx, e), lerp(sy, ty, e) - Math.sin(e * Math.PI) * 40); op(pc, i === 0 ? sh : (a > 0 ? 1 : 0));
      });
      o1.setAttribute('x', bx); o1.setAttribute('y', by); op(o1, P(2, f.a1b + .25, .6)); pop(l1, bx + RW + 5, by - 18, P(2, f.a1b + .25, .6)); pop(ok1, bx + 2 * RW + 34, by + RH, P(3, f.ok, .6));
      /* چیدمان ۲: یک ردیف */
      var cx2 = 380 + 140, ry = 478, rx0 = 150;
      A2.forEach(function (pc, i) {
        var a = P(3, f.a2 + i * .05, 1.1), e = eio(a), tx = rx0 + RW / 2 + 5 + i * RW;
        at(pc, lerp(bx + RW / 2 + 5, tx, e), lerp(by + RH / 2 + 5, ry, e) - Math.sin(e * Math.PI) * 30); op(pc, a > 0 ? 1 : 0);
      });
      o2.setAttribute('x', rx0); o2.setAttribute('y', ry - RH / 2 - 5); op(o2, P(3, f.a2 + .3, .6)); pop(l2, rx0 + 2 * RW + 5, ry - RH / 2 - 26, P(3, f.a2 + .3, .6)); pop(ok2, rx0 + 4 * RW + 34, ry, P(3, f.ok, .6));
      pop(qmk, 545, 300, (x.wait && x.k <= 0 ? 1 : 0) * sh);
      bAt(bs, 380, 420, t, x, 3, f.ok + .1);
    };
  };

  /* ───────── ۲۰) دانش‌آموزان کلاس: ۷۰٪ = ۱۴ نفر ───────── */
  function head(p) { var c = g(p); S(c, 'circle', { r: 11, fill: '#f6c79f' }); S(c, 'path', { d: 'M-11 -2 Q-12 -14 0 -14 Q12 -14 11 -2 Q8 -9 0 -9 Q-8 -9 -11 -2 Z', fill: '#4e342e' }); S(c, 'circle', { cx: -4, cy: 0, r: 1.6, fill: '#2b1a10' }); S(c, 'circle', { cx: 4, cy: 0, r: 1.6, fill: '#2b1a10' }); S(c, 'path', { d: 'M-4 5 Q0 8 4 5', fill: 'none', stroke: '#8d2a1f', 'stroke-width': 1.6 }); c.ring = S(c, 'circle', { r: 14, fill: 'none', stroke: C.pink, 'stroke-width': 3, opacity: 0 }); return c; }
  A.klass = function (sv, cx) {
    var W = Wf(cx), Q = qs(sv, cx, { chips: [['70% = 14 نفر', 0, W(0, 'چهارده نفرند'), '#f3f0ff', C.violet], ['کلاس چند نفر؟', 0, W(0, 'کلاس چند نفر'), '#f1f3f5', C.ink], ['5 نفر = چند درصد؟', 0, W(0, 'پنج نفر'), '#fff0f6', C.pink]], gap: 220, cs: 21 }), L = Q.layer;
    var B = bar(sv, L, 160, 220, 540, 64, 10), heads = [];
    for (var i = 0; i < 20; i++) heads.push(head(L));
    var bt = brace(L, C.violet), btl = ch(sv, L, '70% = 14 نفر', { size: 18, bg: '#f3f0ff', fill: C.violet, stroke: C.violet, ltr: false });
    var bb = brace(L, C.pink), bbl = ch(sv, L, '100% = 20 نفر', { size: 18, bg: C.pink, fill: '#fff', ltr: false });
    var e1 = ch(sv, L, '14 ÷ 7 = 2', { size: 22, stroke: '#b197fc' }), e1l = lab(sv, L, 'هر قسمت', { size: 15, bg: C.violet, fill: '#fff', shadow: false });
    var e2 = ch(sv, L, '2 × 10 = 20', { size: 22, bg: '#fff0f6', fill: C.pink }), e2l = lab(sv, L, 'نفر', { size: 15, bg: C.pink, fill: '#fff', shadow: false });
    var FC = fchain(sv, L, { x: [300, 410], y: 425, size: 24, items: [[5, 20], [25, 100]], ops: [null, '× 5'], hl: 1 });
    var p25 = flyChip(sv, L, '25%', { size: 30 });
    var qmk = K.qmark(sv, L), bs = K.burst(L, 16);
    var f = { bar: W(1, 'نوار ده قسمتی'), seven: W(1, 'هفت قسمت از'), v: W(1, 'چهارده نفرند'), e1: W(1, 'چهارده تقسیم'), all: W(2, 'ده تا دو'), five: W(3, 'پنج نفر از'), fs: W(3, 'کسرش پنج'), sd: W(3, 'بیست را در پنج'), sn: W(3, 'صورت را هم در پنج'), p: W(3, 'یعنی بیست و پنج درصد') };
    return function (t, P, x) {
      var sh = Q.draw(t, P, x);
      var aB = P(1, f.bar, .7), a7 = P(1, f.seven, 1), aV = P(1, f.v, .6), aD = P(1, f.e1, 2.2), aA = P(2, f.all, 2), a5 = P(3, f.five, 1);
      op(B, aB);
      B.parts.forEach(function (p, i) { fillc(p, i < 7 ? (a7 * 7 > i ? '#e5dbff' : '#f1f3f5') : (aA * 3 > i - 7 ? '#ffdeeb' : '#f1f3f5')); });
      bt.set(a7, B.edge(0), B.edge(7), 180, true); pop(btl, (B.edge(0) + B.edge(7)) / 2, 152, aV);
      heads.forEach(function (h, j) {
        var part = Math.floor(j / 2), side = j % 2 ? 13 : -13, tx = B.cx(part) + side, ty = 220;
        var q = part < 7 ? cl((aD - j * .035) / .35) : cl((aA - (j - 14) * .1) / .35), sx = part < 7 ? (B.edge(0) + B.edge(7)) / 2 : tx, sy = part < 7 ? 152 : 130;
        if (q <= 0) { op(h, 0); return; } var e = eio(q); at(h, lerp(sx, tx, e), lerp(sy, ty, e) - Math.sin(e * Math.PI) * 30); op(h, 1);
        h.ring.setAttribute('opacity', a5 > 0 && j < 5 ? 1 : 0);
      });
      bb.set(P(2, f.all + .2, 1), B.edge(0), B.edge(10), 260, false); pop(bbl, 410, 288, P(2, f.all + .3, .6));
      wb(e1, 250, 318, aD); pop(e1l, 250, 286, cl(aD * 3));
      wb(e2, 570, 322, P(2, f.all, 2)); pop(e2l, 685, 322, P(2, f.all, .5));
      FC.show(P(3, f.fs, 1), P(3, f.fs + .04, 1)); FC.step(1, P(3, f.sd, 2.4), P(3, f.sn, 2.4));
      p25.set(P(3, f.p, 1), 410, FC.yN, 540, 425, 50);
      pop(qmk, 430, 340, (x.wait && x.k <= 0 ? 1 : 0) * sh);
      bAt(bs, 540, 425, t, x, 3, f.p + .05);
    };
  };

  /* ───────── جمع‌بندی ───────── */
  A.summary = function (sv, cx) {
    var W = Wf(cx), bd = K.board(sv, { c1: '#fffdf5', c2: '#eef7f3' });
    var rows = [['#e7f5ff', C.blue, 84, 150], ['#fff4e6', C.orange, 236, 126], ['#f3f0ff', C.violet, 378, 126]].map(function (r, i) {
      var c = K.card(sv, sv, 716, r[3], { fill: r[0], stroke: r[1] });
      var n = g(c); S(n, 'circle', { cx: 318, cy: 0, r: 22, fill: r[1] }); T(n, 318, 2, String(i + 1), { size: 24, fill: '#fff', w: 900 });
      return { c: c, y: r[2] };
    });
    var lay = g(sv);
    var FC = fchain(sv, lay, { x: [160, 236], y: 84, size: 20, items: [[3, 25], [12, 100]], ops: [null, '× 4'], hl: 1 });
    var p12 = flyChip(sv, lay, '12%', { size: 24 }), t1 = lab(sv, lay, 'با مخرج 100، صورت همان درصد است', { size: 15, bg: '#fff', fill: C.blue, stroke: C.blue });
    var a2 = ch(sv, lay, '1600000 ÷ 10 = 160000', { size: 18, bg: '#fff', fill: C.orange, stroke: C.orange }), b2 = ch(sv, lay, '3 × 160000 = 480000', { size: 18, bg: '#fff', fill: C.orange, stroke: C.orange });
    var a2l = lab(sv, lay, '10%', { size: 14, bg: C.orange, fill: '#fff', shadow: false }), b2l = lab(sv, lay, '30%', { size: 14, bg: C.orange, fill: '#fff', shadow: false });
    var f2 = K.flow(sv, lay, { bend: -.35, col: C.orange, w: 3, label: '× 3', ls: 15, lltr: true });
    var mb = bar(sv, lay, 60, 380, 250, 36, 10, { ls: 11 }), mbr = brace(lay, C.violet), mbl = ch(sv, lay, '40% = 240', { size: 15, bg: '#fff', fill: C.violet, stroke: C.violet });
    var a3 = ch(sv, lay, '240 ÷ 4 = 60', { size: 17, bg: '#fff', fill: C.violet, stroke: C.violet }), b3 = ch(sv, lay, '60 × 10 = 600', { size: 17, bg: C.violet, fill: '#fff' });
    var f3 = K.flow(sv, lay, { bend: -.35, col: C.violet, w: 3 });
    var bye = K.card(sv, sv, 520, 64, { fill: C.teal, stroke: '#e0b04a', sw: 4 }); T(bye, 0, 2, 'خسته نباشی! آموزگارت، مهدی شریفیان', { size: 26, fill: '#fff', w: 900, raw: true });
    var bs = K.burst(sv, 22);
    var f = { c1: W(1, 'کسر را با مخرج صد'), p1: W(1, 'صورتش همان درصد'), c2: W(2, 'یک درصد یا ده درصدش'), m2: W(2, 'بعد ضرب'), c3: W(3, 'نوار ده قسمتی'), d3: W(3, 'اول ده درصد'), m3: W(3, 'بعد کل عدد') };
    return function (t, P, x) {
      bd.set(x.clk);
      rows.forEach(function (r, i) { pop(r.c, 380, r.y, P(i + 1, 0, .6)); });
      FC.show(P(1, .05, 1), P(1, .08, 1)); FC.step(1, P(1, f.c1, 2.4), P(1, f.c1 + .04, 2.4));
      p12.set(P(1, f.p1, 1), 236, FC.yN, 340, 84, 40); pop(t1, 535, 84, P(1, f.p1 + .05, .6));
      wb(a2, 200, 236, P(2, f.c2, 2)); f2.set(P(2, f.m2 - .05, 1), 330, 222, 400, 222); wb(b2, 530, 236, P(2, f.m2, 2.2)); pop(a2l, 200, 202, P(2, f.c2, .5)); pop(b2l, 530, 202, P(2, f.m2, .5));
      op(mb, P(3, 0, .6)); mb.parts.forEach(function (p, i) { fillc(p, i < 4 && P(3, f.c3, 1) * 4 > i ? '#d0bfff' : (P(3, f.m3, 1.2) * 6 > i - 4 && i >= 4 ? '#e5dbff' : '#f1f3f5')); });
      mbr.set(P(3, f.c3, .8), mb.edge(0), mb.edge(4), 358, true); pop(mbl, (mb.edge(0) + mb.edge(4)) / 2, 340, P(3, f.c3 + .05, .6));
      wb(a3, 412, 380, P(3, f.d3, 1.8)); f3.set(P(3, f.m3 - .05, 1), 478, 366, 500, 366); wb(b3, 570, 380, P(3, f.m3, 1.8));
      pop(bye, 380, 488, P(4, 0, .7));
      bs.set(380, 488, x.cues[4] == null ? 0 : cl((t - x.cues[4] - .2) / 1.6));
    };
  };

  /* ═════════ لایهٔ «روند حل»: نقشهٔ قدم‌ها بالای صحنه + مداد معلم + دور جواب (روی همهٔ صحنه‌های پرسش) ═════════
     EX[name] = { st: [[برچسب قدم, جمله, سوزن]], pt: [[جمله, سوزن, x, y]], ans: [[جمله, سوزن, cx, cy, rx, ry]] } */
  function tAt(cx, x, i, needle) { var c0 = x.cues[i], e0 = x.ends[i]; if (c0 == null) return Infinity; return c0 + K.when(cx, i, needle) * (e0 - c0); }
  function roadmap(sv, cx, st) {
    /* قدم‌های آینده فقط دایرهٔ شماره‌دارند؛ قدم فعلی قرص نارنجی بزرگ با نامش؛ قدم‌های تمام‌شده تیک سبز و نامشان می‌مانند */
    var c = g(sv), items = [], FA = 19, FD = 15, GAP = 14;
    var head = g(c); K.rr(head, -40, -15, 80, 30, 15, C.teal); T(head, 0, 1, 'روند حل', { size: 15, fill: '#fff', w: 900 });
    st.forEach(function (s, k) {
      var it = g(c), n = fa(s[0]).length;
      var box = K.rr(it, -15, -15, 30, 30, 15, '#fff', '#ced4da', 2);
      var dot = S(it, 'circle', { cx: 0, cy: 0, r: 12, fill: '#e9ecef' });
      var num = T(it, 0, 1, String(k + 1), { size: 14, fill: '#868e96', w: 900 });
      var tick = S(it, 'path', { d: 'M-5 0 l4 4 l7 -8', fill: 'none', stroke: '#fff', 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
      var lbl = T(it, -15, 1, s[0], { size: FA, fill: '#fff', w: 900 });
      var arr = k ? S(c, 'path', { d: 'M4 -6 L-3 0 L4 6', fill: 'none', stroke: '#adb5bd', 'stroke-width': 2.5, 'stroke-linecap': 'round' }) : null;
      items.push({ g: it, box: box, dot: dot, num: num, tick: tick, lbl: lbl, arr: arr, i: s[1], n: s[2], wA: n * FA * .55 + 56, wD: n * FD * .55 + 46 });
    });
    var mk = S(c, 'path', { d: 'M-8 0 L8 0 L0 9 Z', fill: C.orange }), Y = 27;
    function wOf(it, k, act) { return k < act ? it.wD : k === act ? it.wA : 30; }
    return function (t, x) {
      var T0 = items.map(function (it) { return tAt(cx, x, it.i, it.n); });
      var show = cl((t - (T0[0] - 1.6)) / .8); op(c, show); if (show <= 0) return;
      var act = -1; T0.forEach(function (tt, k) { if (t >= tt) act = k; });
      var a = act >= 0 ? eio(cl((t - T0[act]) / .6)) : 1;
      var W = items.map(function (it, k) { return lerp(wOf(it, k, act - 1), wOf(it, k, act), a); });
      var tot = W.reduce(function (u, v) { return u + v; }, 0) + GAP * (items.length - 1), avail = 748 - 196 - 96, sc = Math.min(1, avail / tot);
      at(head, 748 - 40, Y);
      var xx = 748 - 92;
      items.forEach(function (it, k) {
        var st2 = k < act ? 2 : k === act ? 1 : 0, w = W[k], h = st2 === 1 ? 34 : 30, ent = cl((t - (T0[0] - 1.6) - k * .12) / .5);
        if (k) { at(it.arr, xx - GAP * sc / 2, Y, sc); op(it.arr, ent); it.arr.setAttribute('stroke', k <= act ? C.green : '#adb5bd'); xx -= GAP * sc; }
        var cxi = xx - w * sc / 2; xx -= w * sc; it.cx = cxi;
        var pul = st2 === 1 ? 1 + .04 * Math.sin(x.clk * 5) : 1;
        at(it.g, cxi, Y + (1 - eo(ent)) * -14, sc * pul); op(it.g, ent);
        it.box.setAttribute('x', (-w / 2).toFixed(1)); it.box.setAttribute('width', w.toFixed(1)); it.box.setAttribute('y', -h / 2); it.box.setAttribute('height', h); it.box.setAttribute('rx', h / 2);
        fillc(it.box, st2 === 1 ? C.orange : st2 === 2 ? '#d3f9d8' : '#fff'); it.box.setAttribute('stroke', st2 === 1 ? '#e8590c' : st2 === 2 ? '#69db7c' : '#ced4da');
        at(it.dot, w / 2 - 15, 0); at(it.num, w / 2 - 15, 0); at(it.tick, w / 2 - 15, 0);
        fillc(it.dot, st2 === 1 ? '#fff' : st2 === 2 ? C.green : '#e9ecef'); fillc(it.num, st2 === 1 ? '#e8590c' : '#868e96');
        op(it.num, st2 === 2 ? 0 : 1); op(it.tick, st2 === 2 ? 1 : 0);
        var lw = st2 === 0 ? 0 : (k === act ? a : k === act - 1 ? 1 : 1);
        it.lbl.setAttribute('font-size', st2 === 1 ? FA : FD); fillc(it.lbl, st2 === 1 ? '#fff' : C.green); op(it.lbl, st2 === 0 ? 0 : cl((lw - .5) * 2));
      });
      if (act < 0) { op(mk, 0); return; }
      at(mk, items[act].cx, Y + 22 + Math.sin(x.clk * 6) * 2); op(mk, a);
    };
  }
  /* مداد معلم: نوکش روی چیزی است که الان درباره‌اش حرف می‌زنیم؛ با رسیدن، یک ضربهٔ موجی می‌زند */
  function pencil(sv, cx, pts) {
    var c = g(sv), body = g(c, { transform: 'rotate(34)' });
    S(body, 'ellipse', { cx: 0, cy: 6, rx: 10, ry: 4, fill: '#000', opacity: .12, transform: 'rotate(-34)' });
    S(body, 'path', { d: 'M0 0 L-8 -20 L8 -20 Z', fill: '#f4d19b', stroke: '#c0873f', 'stroke-width': 1.5, 'stroke-linejoin': 'round' });
    S(body, 'path', { d: 'M0 0 L-3 -7 L3 -7 Z', fill: '#343a40' });
    K.rr(body, -8, -78, 16, 58, 2, '#fcc419', '#e67700', 1.5); S(body, 'line', { x1: -2.7, y1: -78, x2: -2.7, y2: -20, stroke: '#f59f00', 'stroke-width': 1.5 }); S(body, 'line', { x1: 2.7, y1: -78, x2: 2.7, y2: -20, stroke: '#ffe066', 'stroke-width': 1.5 });
    K.rr(body, -8.5, -88, 17, 11, 2, '#adb5bd', '#868e96', 1.5); K.rr(body, -8, -100, 16, 13, 5, '#f783ac', '#d6336c', 1.5);
    var rip = S(sv, 'circle', { r: 8, fill: 'none', stroke: C.pink, 'stroke-width': 3 }), rip2 = S(sv, 'circle', { r: 8, fill: 'none', stroke: C.orange, 'stroke-width': 2 });
    sv.appendChild(c);
    return function (t, x) {
      var T0 = pts.map(function (p) { return tAt(cx, x, p[0], p[1]); }), k = -1;
      T0.forEach(function (tt, j) { if (t >= tt) k = j; });
      if (k < 0) { op(c, 0); op(rip, 0); op(rip2, 0); return; }
      var p = pts[k], q = k ? pts[k - 1] : [0, 0, p[2] + 60, p[3] - 70], a = eio(cl((t - T0[k]) / .75));
      var hop = Math.sin(a * Math.PI) * -36, bob = a >= 1 ? Math.sin(x.clk * 3) * 2.5 : 0;
      var X = lerp(q[2], p[2], a), Y = lerp(q[3], p[3], a) + hop + bob;
      var fade = p[4] === 'hide' ? 1 - cl((t - T0[k]) / .5) : cl((t - T0[0]) / .4);
      var rest = cl((t - T0[k] - 2.4) / .6); at(c, X, Y, .8); op(c, fade * (1 - .7 * rest));
      var r = cl((t - T0[k] - .7) / .65);
      if (r > 0 && r < 1 && p[4] !== 'hide') { rip.setAttribute('cx', p[2]); rip.setAttribute('cy', p[3]); rip.setAttribute('r', (6 + 26 * eo(r)).toFixed(1)); op(rip, 1 - r); rip2.setAttribute('cx', p[2]); rip2.setAttribute('cy', p[3]); rip2.setAttribute('r', (4 + 14 * eo(r)).toFixed(1)); op(rip2, (1 - r) * .8); }
      else { op(rip, 0); op(rip2, 0); }
    };
  }
  /* دور جواب: مثل معلم که با ماژیک دور جواب خط می‌کشد */
  function loops(sv, cx, ans) {
    var L = ans.map(function (a) {
      var rx = a[4] > 50 ? a[4] * 1.1 : a[4], ry = a[5], d = 'M' + (rx * .95) + ' ' + (-ry * .25) + ' C' + (rx * 1.05) + ' ' + (ry * 1.1) + ' ' + (-rx * 1.1) + ' ' + (ry * 1.15) + ' ' + (-rx) + ' 0 C' + (-rx * 1.05) + ' ' + (-ry * 1.2) + ' ' + (rx * 1.15) + ' ' + (-ry * 1.25) + ' ' + (rx * 1.02) + ' ' + (ry * .35);
      var c = g(sv), pa = S(c, 'path', { d: d, fill: 'none', stroke: a[7] || C.pink, 'stroke-width': 4.5, 'stroke-linecap': 'round', opacity: .95 });
      var len = 4.2 * (rx + ry) * 1.1; pa.setAttribute('stroke-dasharray', len.toFixed(0)); at(c, a[2], a[3], 1, -4);
      return { c: c, pa: pa, len: len, a: a };
    });
    return function (t, x) {
      L.forEach(function (o) { var u = cl((t - tAt(cx, x, o.a[0], o.a[1])) / .8), hd = o.a[6] != null && x.cues[o.a[6]] != null ? 1 - cl((t - x.cues[o.a[6]]) / .5) : 1; op(o.c, u > 0 ? hd : 0); o.pa.setAttribute('stroke-dashoffset', (o.len * (1 - eio(u))).toFixed(1)); });
    };
  }
  function enhance(name, ex) {
    var orig = A[name]; if (!orig) return;
    A[name] = function (sv, cx) {
      var f = orig(sv, cx), lp = ex.ans ? loops(sv, cx, ex.ans) : null, rm = ex.st ? roadmap(sv, cx, ex.st) : null, pc = ex.pt ? pencil(sv, cx, ex.pt) : null;
      return function (t, P, x) { f(t, P, x); if (lp) lp(t, x); if (rm) rm(t, x); if (pc) pc(t, x); };
    };
  }

  var EX = {
    chart: { st: [['100 خانه = همه', 1, 'فرض کنید'], ['از هر 100 تا، چند تا؟', 2, 'کنار فوتبال'], ['جمع همه', 4, 'حالا همه'], ['مقایسه', 5, 'درصد کمک']],
      pt: [[1, 'جدول ده در ده', 640, 124], [2, 'کنار فوتبال', 262, 250], [2, 'سی و سه خانه', 664, 166], [3, 'والیبال', 234, 345], [4, 'حالا همه', 668, 470], [5, 'بیشترین', 262, 250], [5, 'شطرنج', 188, 206], [6, 'پس یادمان', 188, 206, 'hide']],
      ans: [[4, 'درست می‌شود صد', 550, 470, 128, 24]] },
    school: { st: [['کسر بنویس', 2, 'نسبت را به شکل'], ['ساده کن', 3, 'ساده کردن'], ['مخرج را 100 کن', 6, 'کسری مساوی'], ['درصد بخوان', 9, 'قسمت پِ']],
      pt: [[2, 'بالا در صورت', 146, 241], [2, 'پایین در مخرج', 150, 284], [3, 'بر دو تقسیم', 191, 168], [4, 'بر سه بخش‌پذیرند', 333, 168], [5, 'ساده‌ترین شکل', 430, 262], [7, 'بیست و پنج را در چهار', 475, 362], [7, 'پس صورت را هم', 475, 168], [8, 'در شکل ببینید', 290, 440], [9, 'همین کسر', 572, 262], [10, 'به این می‌گوییم', 696, 264]],
      ans: [[5, 'ساده‌ترین شکل', 404, 262, 30, 46], [10, 'به این می‌گوییم', 668, 264, 46, 32, null, C.orange]] },
    birds: { st: [['کسر بنویس', 2, 'اول قوها'], ['مخرج را 100 کن', 3, 'این بار مخرج'], ['برگشتی‌ها', 6, 'قسمت بِ'], ['درصد کل', 8, 'قسمت پِ']],
      pt: [[2, 'کسرش دویست', 178, 190], [3, 'ده هزار را بر صد', 220, 275], [3, 'صورت را هم', 220, 106], [4, 'از هر صد قو', 482, 156], [4, 'دو درصد', 400, 190], [5, 'بیست هزار را بر دویست', 220, 447], [5, 'هزار را هم', 220, 278], [5, 'پس پنج درصد', 400, 362], [7, 'قوها: صد', 694, 190], [7, 'اردک‌ها: صد', 694, 362], [8, 'همهٔ پرندگان', 428, 193], [8, 'مانده‌ها', 406, 245], [9, 'سی هزار را بر سیصد', 330, 481], [9, 'هزار و دویست تقسیم', 330, 283], [9, 'پس چهار درصد', 548, 382], [10, 'حواست باشد', 686, 456]],
      ans: [[4, 'دو درصد', 376, 190, 34, 30, 8, C.orange], [5, 'پس پنج درصد', 376, 362, 34, 30, 8, C.orange], [9, 'پس چهار درصد', 520, 382, 40, 32, null, C.orange]] },
    grid: { st: [['بشمار', 2, 'ردیف به ردیف'], ['کسر بنویس', 3, 'قسمت الف'], ['مخرج را 100 کن', 4, 'قسمت بِ'], ['سفیدها', 6, 'قسمت تِ']],
      pt: [[1, 'بیست ضرب در ده', 432, 470], [2, 'ردیف اول سه', 690, 236], [2, 'ردیف پایین', 690, 300], [3, 'سی و شش، دویستم', 140, 402], [4, 'دویست تقسیم بر دو', 180, 494], [4, 'صورت را هم', 180, 314], [4, 'هر دو خانه', 540, 180], [5, 'قسمت پِ', 372, 404], [6, 'صد منهای هجده', 612, 435], [7, 'دویست منهای سی و شش', 592, 474], [7, 'درست است', 650, 510]],
      ans: [[5, 'قسمت پِ', 345, 404, 42, 32, null, C.orange], [6, 'صد منهای هجده', 530, 435, 92, 22]] },
    milk: { st: [['3 از هر 100', 1, 'سه درصد یعنی'], ['واحد فرق نمی‌کند', 2, 'واحد هر چه']],
      pt: [[1, 'صد گرم شیر', 668, 152], [1, 'سه گرمش', 662, 190], [1, 'سه خانه', 420, 150], [2, 'صد کیلوگرم', 668, 250], [2, 'سه کیلوگرم', 662, 288], [2, 'صد لیتر', 668, 348], [2, 'سه لیتر', 662, 386], [3, 'همیشه', 536, 467]],
      ans: [[3, 'همیشه', 380, 467, 165, 24]] },
    discount: { st: [['200 تومان', 1, 'دویست تومان یعنی'], ['100000 تومان', 3, 'صد هزار تومان چند'], ['میان‌بر', 5, 'یک میان‌بر']],
      pt: [[1, 'دویست تومان یعنی', 390, 140], [1, 'دو تا ده تومان', 404, 300], [2, 'دویست منهای', 420, 370], [3, 'صد هزار تقسیم', 585, 180], [3, 'هزار تا ده', 560, 270], [4, 'صد هزار منهای', 595, 380], [5, 'ده درصد دویست', 440, 270], [5, 'ده درصد صد هزار', 480, 380]],
      ans: [[2, 'یعنی صد و هشتاد', 340, 370, 95, 24, 3, ''], [4, 'نود هزار', 460, 380, 145, 24, 5, '']] },
    forest: { st: [['1% را پیدا کن', 1, 'یک روش'], ['ضرب در عدد درصد', 3, 'قسمت الف'], ['قاعده', 5, 'پس قاعده']],
      pt: [[1, 'یکی از آن', 317, 153], [2, 'دو صفر', 600, 168], [2, 'هر یک درصد', 566, 232], [3, 'شانزده قسمت', 230, 170], [3, 'شانزده تا پانصد', 596, 311], [4, 'چهل و دو تا پانصد', 604, 389], [5, 'پس قاعده', 578, 475]],
      ans: [[3, 'هشت هزار', 520, 311, 84, 22], [4, 'بیست و یک هزار', 520, 389, 92, 22]] },
    maryam: { st: [['1% را پیدا کن', 2, 'زیرمسئلهٔ اول'], ['ضرب کن', 3, 'شصت تا یک درصد'], ['مانده را حساب کن', 5, 'قسمت پِ'], ['درصد مانده', 6, 'حالا پنجاه']],
      pt: [[2, 'پانصد هزار تقسیم', 476, 150], [3, 'شصت تا پنج هزار', 452, 212], [4, 'ده تا پنج هزار', 446, 274], [5, 'اول همهٔ خرج‌ها', 536, 336], [5, 'پس پانصد هزار منهای', 482, 398], [6, 'کسرش پنجاه هزار', 266, 250], [6, 'بر پنج هزار', 315, 351], [6, 'ده صدم', 428, 231], [7, 'در نوار ببینید', 380, 440]],
      ans: [[3, 'سیصد هزار ریال', 330, 212, 130, 20, 6, ''], [4, 'پنجاه هزار ریال', 330, 274, 124, 20, 6, ''], [6, 'یعنی ده درصد', 540, 252, 40, 32, null, C.orange]] },
    books: { st: [['10% را پیدا کن', 2, 'برای سی درصد'], ['سه برابر کن', 3, 'سه تا صد'], ['از قیمت کم کن', 5, 'قسمت بِ'], ['راه دیگر', 7, 'یک راه دیگر']],
      pt: [[2, 'یک دهم', 694, 165], [3, 'ده درصدِ یک میلیون', 304, 214], [3, 'سه تا صد', 617, 214], [4, 'ده درصدِ دو میلیون', 310, 384], [4, 'سه برابرش', 618, 384], [5, 'مدیر اول: یک', 497, 251], [6, 'مدیر دوم: دو', 499, 421], [7, 'هفت تا صد', 420, 491]],
      ans: [[3, 'چهارصد و هشتاد هزار', 545, 214, 84, 20], [4, 'هشتصد و ده هزار', 545, 384, 86, 20], [5, 'یک میلیون و صد و بیست هزار ریال', 400, 251, 110, 20], [6, 'یک میلیون و هشتصد و نود', 400, 421, 112, 20]] },
    oil: { st: [['10% = یک دهم', 1, 'کتاب راهنمایی'], ['یک قسمت = بنزین', 2, 'یک دهم یعنی'], ['ده برابر کن', 3, 'پس همهٔ نفت'], ['امتحان', 4, 'امتحان کنیم']],
      pt: [[1, 'ده صدم', 526, 200], [1, 'ساده‌اش یک دهم', 656, 200], [2, 'یک قسمتش بنزین', 250, 166], [3, 'ضرب در ده', 648, 331], [4, 'با برداشتن یک صفر', 600, 460], [4, 'درست است', 668, 460]],
      ans: [[3, 'دو میلیون لیتر', 540, 331, 118, 22]] },
    find: { st: [['نوار ده قسمتی', 1, 'بهترین ابزار'], ['یک قسمت را پیدا کن', 2, 'پس هر قسمت'], ['کل = ده قسمت', 3, 'کل عدد'], ['نسبت', 6, 'نسبت عدد اول']],
      pt: [[1, 'چهار قسمت', 600, 132], [2, 'پس هر قسمت', 310, 245], [3, 'ده تا شصت', 650, 245], [4, 'هفت قسمت', 558, 283], [4, 'دویست و هشتاد تقسیم', 312, 435], [5, 'ده تا چهل', 652, 435], [6, 'صورت و مخرج', 155, 509], [6, 'سه به دو', 214, 440]],
      ans: [[3, 'می‌شود ششصد', 600, 245, 62, 20], [5, 'می‌شود چهارصد', 600, 435, 62, 20, 6, ''], [6, 'سه به دو', 200, 440, 20, 32]] },
    green: { st: [['کسر بنویس', 1, 'نسبت فضای سبز'], ['مخرج را 100 کن', 2, 'برای این‌که'], ['درصد بخوان', 3, 'پس دوازده']],
      pt: [[1, 'سه بیست و پنجم', 496, 231], [1, 'سه قطعه‌اش', 263, 153], [2, 'بیست و پنج را در چهار', 545, 334], [2, 'صورت را هم', 545, 131], [2, 'صد قطعه', 256, 419], [3, 'پس دوازده', 574, 372]],
      ans: [[3, 'پس دوازده', 545, 372, 42, 32, null, C.orange]] },
    heart: { st: [['رنگ کن', 1, 'یک قلب'], ['بشمار', 2, 'ردیف به ردیف'], ['کسر با مخرج 100', 3, 'قسمت الف'], ['درصد', 4, 'قسمت بِ']],
      pt: [[2, 'چهار، هشت', 396, 173], [2, 'روی هم پنجاه', 520, 483], [3, 'پنجاه و دو صدم', 568, 230], [4, 'همان درصد', 692, 232]],
      ans: [[4, 'پنجاه و دو درصد', 660, 232, 44, 32, null, C.orange]] },
    road: { st: [['کسر بنویس', 1, 'کسر راه رفته'], ['ساده کن', 1, 'صورت و مخرج'], ['مخرج را 100 کن', 2, 'برای این‌که'], ['درصد مانده', 3, 'کل راه']],
      pt: [[1, 'کسر راه رفته', 176, 392], [1, 'بر دویست', 220, 487], [1, 'چهار تکه', 380, 230], [1, 'یک تکه‌اش', 575, 230], [2, 'در بیست و پنج', 360, 487], [2, 'بیست و پنج درصد', 572, 394], [3, 'صد منهای', 696, 477]],
      ans: [[2, 'بیست و پنج درصد', 545, 394, 42, 32, null, C.orange], [3, 'هفتاد و پنج درصد', 610, 477, 94, 22]] },
    shapes: { st: [['مستطیل', 1, 'شکل اول'], ['نوار', 2, 'شکل دوم'], ['دایره', 3, 'شکل سوم'], ['مربع', 4, 'شکل چهارم']],
      pt: [[1, 'هشت خانه', 220, 232], [1, 'یعنی یک دوم', 450, 302], [1, 'پنجاه صدم', 570, 302], [2, 'دو خانه', 220, 250], [2, 'در بیست ضرب', 430, 302], [3, 'دو تایش', 214, 236], [3, 'یعنی یک چهارم', 450, 302], [4, 'یکی‌اش', 196, 236], [4, 'باز هم', 500, 302], [5, 'شکلشان فرق', 300, 432]],
      ans: [[5, 'هر دو بیست و پنج', 202, 516, 122, 26, null, C.orange]] },
    tofrac: { st: [['50%', 1, 'پنجاه درصد'], ['100%', 2, 'صد درصد'], ['1%', 3, 'یک درصد'], ['80%', 4, 'هشتاد درصد'], ['38%', 5, 'سی و هشت']],
      pt: [[1, 'پنجاه صدم', 334, 262], [1, 'بر پنجاه', 375, 363], [1, 'یعنی نصف', 666, 262], [2, 'صد صدم', 334, 262], [2, 'برابر یک', 476, 262], [3, 'یک صدم', 334, 262], [4, 'بر بیست', 375, 363], [5, 'بر دو', 375, 363], [5, 'نوزده پنجاهم', 470, 290]],
      ans: [[5, 'نوزده پنجاهم', 450, 264, 34, 52]] },
    melon: { st: [['10% را پیدا کن', 1, 'اول ده درصد'], ['نه برابر کن', 2, 'نود درصد'], ['راه دیگر', 3, 'از راه دیگر']],
      pt: [[1, 'ده درصدِ ده', 691, 226], [1, 'یعنی یک کیلوگرم', 497, 317], [2, 'نه تا یک', 494, 398], [3, 'آب نیست', 349, 226], [3, 'ده منهای یک', 492, 477]],
      ans: [[2, 'نه کیلوگرم آب', 450, 398, 62, 22]] },
    tank: { st: [['ده قسمت مساوی', 1, 'منبع را ده'], ['یک قسمت را پیدا کن', 2, 'پس یک قسمت'], ['کل = ده قسمت', 3, 'کل منبع'], ['امتحان', 4, 'امتحانش']],
      pt: [[1, 'چهار قسمت', 300, 404], [2, 'هشت هزار تقسیم', 608, 201], [3, 'ده تا دو هزار', 615, 301], [4, 'چهار تا دو هزار', 592, 441]],
      ans: [[3, 'بیست هزار لیتر', 530, 301, 96, 22]] },
    rect: { st: [['درصد به کسر', 1, 'بیست و پنج صدم'], ['چند تا لازم است؟', 1, 'یکی از چهار'], ['بچین', 2, 'پس چهار تا']],
      pt: [[1, 'بیست و پنج صدم', 494, 180], [1, 'ساده‌اش یک چهارم', 638, 180], [1, 'یکی از چهار', 244, 190], [2, 'دو تا بالا', 290, 340], [3, 'در یک ردیف', 600, 478]],
      ans: [[1, 'ساده‌اش یک چهارم', 620, 180, 24, 42]] },
    klass: { st: [['یک قسمت را پیدا کن', 1, 'پس هر قسمت'], ['کل = ده قسمت', 2, 'کل کلاس'], ['درصد پنج نفر', 3, 'حالا پنج نفر']],
      pt: [[1, 'هفت قسمت', 556, 153], [1, 'پس هر قسمت', 296, 318], [2, 'ده تا دو', 618, 322], [3, 'کسرش پنج', 322, 425], [3, 'بیست را در پنج', 355, 491], [3, 'صورت را هم', 355, 359], [3, 'یعنی بیست و پنج درصد', 570, 425]],
      ans: [[3, 'یعنی بیست و پنج درصد', 540, 425, 42, 32, null, C.orange]] }
  };
  Object.keys(EX).forEach(function (k) { enhance(k, EX[k]); });

  return A;
});
