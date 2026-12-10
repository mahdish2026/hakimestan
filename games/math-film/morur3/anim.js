/*!
 * math-film/morur3/anim.js — پویانمایی صحنه‌های فیلم «مرور فصل ۳» (صفحه‌های ۹۸ تا ۱۰۱ ریاضی پنجم)
 * هر پرسش: تصویر رنگی تازه (img/aNN.jpg) ← صحنهٔ زنده و هم‌گام با گفتار. ابزارها: ../anim-kit.js → tools()
 * قاعده: هیچ عددی یکهو ظاهر نمی‌شود؛ کسرهای مساوی با کمان‌های ×k و ÷k ساخته می‌شوند، شکل‌ها (بچه‌ها، نوارها، جدول صدتایی، ظرف) هم‌زمان تغییر می‌کنند.
 */
MATHFILM.anims(function (K) {
  'use strict';
  var C = K.C, g = K.g, S = K.S, T = K.T, at = K.at, op = K.op, pop = K.pop, cl = K.cl, eio = K.eio, eo = K.eo, lerp = K.lerp;
  var A = {};
  var TB = K.tools(), Wf = TB.Wf, wb = TB.wb, setT = TB.setT, fillc = TB.fillc, roll = TB.roll, ch = TB.ch, lab = TB.lab, bAt = TB.bAt,
    qs = TB.qs, fchain = TB.fchain, flyChip = TB.flyChip, grid = TB.grid, bar = TB.bar, brace = TB.brace, strike = TB.strike, tAt = TB.tAt;

  /* ───── ابزارهای کوچک همین فیلم ───── */
  function setL(c, s) { if (c.__t !== s) { c.__t = s; c.set(s); } }
  /* آدمک کوچک: پسر با موی کوتاه، دختر با مقنعهٔ سفید */
  function pawn(p, girl, col) {
    var c = g(p);
    K.rr(c, -8, -1, 16, 18, 7, col);
    if (girl) {
      S(c, 'path', { d: 'M-9.5 -8 Q-10.5 5 -6 7 L6 7 Q10.5 5 9.5 -8 Q8.5 -19.5 0 -19.5 Q-8.5 -19.5 -9.5 -8 Z', fill: '#fff', stroke: '#adb5bd', 'stroke-width': 1.2 });
      S(c, 'circle', { cx: 0, cy: -8, r: 5.2, fill: '#f6c79f' });
    } else {
      S(c, 'circle', { cx: 0, cy: -9, r: 6.5, fill: '#f6c79f' });
      S(c, 'path', { d: 'M-6.6 -10 Q-6 -17.4 0 -16.8 Q6 -17.4 6.6 -10 Q3 -13.4 0 -13.2 Q-3 -13.4 -6.6 -10 Z', fill: '#4e342e' });
    }
    return c;
  }
  /* کسر کم‌رنگ برای جای خالی (؟) */
  function ghostF(p, x, y, fs, n, d) {
    var c = g(p), col = '#adb5bd';
    T(c, x, y - fs * .62, String(n), { size: fs, ltr: true, w: 900, fill: col, raw: n === '؟' });
    T(c, x, y + fs * .66, String(d), { size: fs, ltr: true, w: 900, fill: col, raw: d === '؟' });
    S(c, 'line', { x1: x - fs * .75, x2: x + fs * .75, y1: y, y2: y, stroke: col, 'stroke-width': 3, 'stroke-dasharray': '6 5' });
    op(c, 0); return c;
  }
  function cross(p, s) {
    var c = g(p); S(c, 'circle', { r: 20 * (s || 1), fill: C.red });
    S(c, 'path', { d: 'M-8 -8 L8 8 M8 -8 L-8 8', stroke: '#fff', 'stroke-width': 5, 'stroke-linecap': 'round', transform: s ? 'scale(' + s + ')' : null });
    return c;
  }
  function frc(p, n, d, fs, col) { return K.frac(p, n, d, { size: fs || 26, fill: col }); }
  /* ساده کردن عمودی: کسر بالا می‌درخشد؛ اول صورت (پیکان راست) و بعد مخرج (پیکان چپ) جدا جدا تقسیم می‌شوند
     و حساب هر کدام زیرِ جواب می‌ماند. b[1]==null یعنی جواب عدد صحیح است: اول b[0]/b[0] و بعد همان عدد. */
  function vchain(sv, p, x, y1, y2, a, b, opS, fs) {
    fs = fs || 26; var c = g(p), w0 = Math.max(String(a[0]).length, String(a[1]).length) * fs * .62 + fs * .4;
    var k = opS.replace(/[^0-9]/g, ''), whole = b[1] == null, bn = b[0], bd = whole ? b[0] : b[1];
    var gl = K.rr(c, x - w0 / 2 - 6, y1 - fs * 1.35, w0 + 12, fs * 2.7, fs * .5, '#ffe066'); op(gl, 0);
    var top = frc(c, a[0], a[1], fs); op(top, 0);
    var tn = T(c, 0, 0, '', { size: fs, ltr: true, w: 900, fill: C.blue }), td = T(c, 0, 0, '', { size: fs, ltr: true, w: 900, fill: C.blue }); op(tn, 0); op(td, 0);
    var fN = K.flow(sv, c, { bend: -.36, col: C.pink, w: 3, label: opS, ls: 13, lltr: true }), fD = K.flow(sv, c, { bend: .36, col: C.blue, w: 3, label: opS, ls: 13, lltr: true });
    var w1 = Math.max(String(bn).length, String(bd).length) * fs * .62 + fs * .4;
    var res = g(c), rl = S(res, 'line', { x1: -w1 / 2, x2: w1 / 2, y1: 0, y2: 0, stroke: C.pink, 'stroke-width': Math.max(3, fs / 10), 'stroke-linecap': 'round' });
    var rn = T(res, 0, -fs * .62, '', { size: fs, ltr: true, w: 900, fill: C.pink }), rd = T(res, 0, fs * .66, '', { size: fs, ltr: true, w: 900, fill: C.pink });
    var big = whole ? T(c, 0, 0, String(bn), { size: fs * 1.4, ltr: true, w: 900, fill: C.pink }) : null; if (big) op(big, 0);
    op(res, 0); at(res, x, y2);
    var cN = ch(sv, c, a[0] + ' ÷ ' + k + ' = ' + bn, { size: 13, bg: '#fff0f6', fill: C.pink, stroke: '#f783ac' }),
        cD = ch(sv, c, a[1] + ' ÷ ' + k + ' = ' + bd, { size: 13, bg: '#e7f5ff', fill: C.blue, stroke: '#74c0fc' });
    var yN = y1 - fs * .62, yD = y1 + fs * .66, YN = y2 - fs * .62, YD = y2 + fs * .66;
    return { g: c, show: function (u) { pop(top, x, y1, u); },
      /* un: تقسیم صورت، ud: تقسیم مخرج، uw: (فقط برای عدد صحیح) یکم ← عدد */
      step: function (un, ud, uw) {
        if (ud == null) { ud = cl((un - .5) * 2); un = cl(un * 2); }
        var u0 = Math.max(un, ud); op(gl, .85 * (un > 0 && ud < 1 ? Math.sin(Math.min(1, un + ud) * Math.PI / 2) : 0) * (1 - ud));
        fN.set(cl(un / .45), x + w0 / 2 + 4, yN, x + w1 / 2 + 4, YN); fD.set(cl(ud / .45), x - w0 / 2 - 4, yD, x - w1 / 2 - 4, YD);
        op(res, u0 > 0 ? 1 : 0); op(rl, cl(un / .3));
        /* صورتِ بالا به پایین سُر می‌خورد و در راه تقسیم می‌شود */
        var vn = cl((un - .3) / .5), vd = cl((ud - .3) / .5);
        op(tn, vn > 0 && vn < 1 ? 1 : 0); at(tn, x, lerp(yN, YN, eio(vn))); setT(tn, roll(a[0], bn, vn)); fillc(tn, C.orange);
        op(td, vd > 0 && vd < 1 ? 1 : 0); at(td, x, lerp(yD, YD, eio(vd))); setT(td, roll(a[1], bd, vd)); fillc(td, C.orange);
        op(rn, vn >= 1 ? 1 : 0); setT(rn, String(bn)); op(rd, vd >= 1 ? 1 : 0); setT(rd, String(bd));
        pop(cN, x, y2 + fs * 1.9, cl((un - .75) / .25)); pop(cD, x, y2 + fs * 2.95, cl((ud - .75) / .25));
        if (big) { var w = cl(uw || 0); op(res, (u0 > 0 ? 1 : 0) * (1 - w)); pop(big, x, y2, w); }
      }, fade: function (u) { op(c, u); } };
  }
  /* میز کار برای «جای خالی»ها: هر قسمت در وسط حل می‌شود و جوابش به ردیف پایین می‌رود */
  function work(sv, L, W, list, o) {
    var Y = o.y, it = list.map(function (p) {
      var fc = fchain(sv, L, { x: p.x, y: Y, size: 36, items: p.it, ops: [null, p.op], hl: 1, keep: true, ls: 15 });
      var gh = ghostF(L, p.x[1], Y, 36, p.gh[0], p.gh[1]);
      var tag = lab(sv, L, p.tag, { size: 18, bg: C.teal, fill: '#fff' });
      var rc = ch(sv, L, p.res, { size: 16, bg: '#fff', stroke: '#69db7c' });
      return { p: p, fc: fc, gh: gh, tag: tag, rc: rc, f0: W(p.i, p.f0), f1: W(p.i, p.f1), f2: W(p.i, p.f2) };
    });
    return function (t, P) {
      it.forEach(function (q, k) {
        var p = q.p, nx = list[k + 1], vis = P(p.i, q.f0, .6) * (nx ? 1 - P(nx.i, 0, .5) : 1);
        q.fc.fade(vis);
        q.fc.show(P(p.i, q.f0, .8), P(p.i, q.f0 + .01, .8));
        var a1 = P(p.i, q.f1, 2.4), a2 = P(p.i, q.f2, 2.4);
        if (p.first === 'd') q.fc.step(1, a1, a2); else q.fc.step(1, a2, a1);
        op(q.gh, vis * (1 - cl((a2 - .4) / .2)));
        pop(q.tag, 380, 125, vis);
        wb(q.rc, o.slots[k], o.ry, P(p.i, 1, 1.2));
      });
    };
  }
  function flower(p, col, s) {
    var c = g(p);
    S(c, 'path', { d: 'M0 6 Q-4 30 2 54', stroke: '#2f9e44', 'stroke-width': 4, fill: 'none' });
    S(c, 'ellipse', { cx: -9, cy: 36, rx: 10, ry: 4.5, fill: '#40c057', transform: 'rotate(-30 -9 36)' });
    for (var i = 0; i < 10; i++) S(c, 'ellipse', { cx: 0, cy: -14, rx: 6.5, ry: 13, fill: col, stroke: 'rgba(0,0,0,.12)', 'stroke-width': 1, transform: 'rotate(' + i * 36 + ')' });
    S(c, 'circle', { r: 7.5, fill: '#fcc419', stroke: '#e67700', 'stroke-width': 1.5 });
    c.s = s || 1; return c;
  }
  function turtle(p) {
    var c = g(p), legs = [];
    [[-14, 13], [14, 13], [-12, -12], [12, -12]].forEach(function (q) { legs.push(S(c, 'ellipse', { cx: q[0], cy: q[1], rx: 7, ry: 4.5, fill: '#94d82d' })); });
    S(c, 'circle', { cx: -31, cy: -1, r: 8.5, fill: '#94d82d' }); S(c, 'circle', { cx: -34, cy: -3, r: 1.8, fill: '#212529' });
    S(c, 'ellipse', { cx: 0, cy: 0, rx: 27, ry: 17, fill: '#2b8a3e', stroke: '#1b5e20', 'stroke-width': 2 });
    S(c, 'path', { d: 'M-13 -11 L0 -4 L13 -11 M0 -4 L0 11 M-21 3 L-8 4 M21 3 L8 4', stroke: '#a9e34b', 'stroke-width': 2.2, fill: 'none' });
    c.legs = legs; return c;
  }
  function car(p) {
    var c = g(p);
    S(c, 'path', { d: 'M-22 -14 L-12 -29 L14 -29 L24 -14 Z', fill: '#ff8787' });
    K.rr(c, -9, -26, 10, 10, 2, '#d0ebff'); K.rr(c, 4, -26, 10, 10, 2, '#d0ebff');
    K.rr(c, -38, -15, 76, 22, 9, C.red);
    S(c, 'circle', { cx: -36, cy: -7, r: 3.4, fill: '#ffe066' });
    [-20, 20].forEach(function (dx) { S(c, 'circle', { cx: dx, cy: 8, r: 8.5, fill: '#343a40' }); S(c, 'circle', { cx: dx, cy: 8, r: 3.2, fill: '#adb5bd' }); });
    return c;
  }
  function badge(p, n, col) { var c = g(p); S(c, 'circle', { r: 13, fill: col || C.teal }); T(c, 0, 1, String(n), { size: 15, fill: '#fff', w: 900 }); return c; }

  /* ───────── شروع فیلم: کارت درس ───────── */
  A.intro = function (sv, cx) {
    var W = Wf(cx), bd = K.board(sv), art = K.art(sv, cx.art);
    var rib = g(sv); K.rr(rib, -200, -40, 400, 80, 40, C.teal); T(rib, 0, 2, 'مرور فصل ۳', { size: 44, fill: '#fff', w: 900 });
    var chp = g(sv); K.rr(chp, -210, -22, 420, 44, 22, '#ffd43b'); T(chp, 0, 1, 'ریاضی پنجم · صفحه‌های ۹۸ تا ۱۰۱', { size: 21, fill: '#5c3d00', w: 900 });
    /* سه ابزار فصل */
    var c1 = K.card(sv, sv, 200, 170, { fill: '#e7f5ff', stroke: '#74c0fc' }); T(c1, 0, -60, 'نسبت', { size: 26, w: 900, fill: C.blue });
    var d1 = []; for (var i = 0; i < 5; i++) d1.push(S(c1, 'circle', { cx: 44 - i * 22, cy: -20, r: 8, fill: i < 2 ? C.blue : C.pink }));
    var f1 = frc(c1, 2, 3, 28); at(f1, 0, 38);
    var c2 = K.card(sv, sv, 200, 170, { fill: '#fff4e6', stroke: '#ffa94d' }); T(c2, 0, -60, 'تناسب', { size: 26, w: 900, fill: C.orange });
    var f2a = frc(c2, 2, 3, 26), f2b = frc(c2, 4, 6, 26), eq2 = T(c2, 0, 14, '=', { size: 28, ltr: true, raw: true, w: 900, fill: '#868e96' });
    at(f2a, -46, 14); at(f2b, 46, 14);
    var c3 = K.card(sv, sv, 200, 170, { fill: '#ebfbee', stroke: '#69db7c' }); T(c3, 0, -60, 'درصد', { size: 26, w: 900, fill: C.green });
    var mg = grid(c3, -84, -36, 10, 10, 9, { gap: 1, rx: 1 }), pc3 = T(c3, 52, 10, '', { size: 26, ltr: true, w: 900, fill: C.green });
    var boy = K.kid(sv, sv, 150, 300, { s: .85, shirt: '#2f9e44' }), girl = K.kid(sv, sv, 610, 300, { s: .85, girl: true, shirt: '#1c7ed6', ph: 1.3 });
    var note = K.card(sv, sv, 330, 120, { fill: '#fff9db', stroke: '#fab005' });
    T(note, 0, -22, 'اول خودت فکر کن', { size: 26, w: 900, raw: true }); T(note, 0, 26, 'جوابت را بنویس، بعد «ادامه»', { size: 24, fill: C.green, w: 900, raw: true });
    var bs = K.burst(sv, 18);
    var fN = W(1, 'نسبت، که'), fT = W(1, 'تناسب، یعنی'), fD = W(1, 'درصد، یعنی'), fNow = W(1, 'امروز');
    return function (t, P, x) {
      bd.set(x.clk);
      var sh = P(1, 0, 1.1); art.set(1 - sh, t);
      pop(rib, 380, 372, P(0, .1, .8) * (1 - sh)); pop(chp, 380, 436, P(0, .3, .7) * (1 - sh));
      var out = 1 - P(2, 0, .8), pul = P(1, fNow, .5) * (1 - P(1, fNow + .12, .5));
      pop(c1, 610, 240, P(1, fN, .7) * out * (1 + .06 * pul)); pop(c2, 380, 240, P(1, fT, .7) * out * (1 + .06 * pul)); pop(c3, 150, 240, P(1, fD, .7) * out * (1 + .06 * pul));
      d1.forEach(function (d, k) { op(d, P(1, fN + .02 + k * .012, .4)); });
      op(f1, P(1, fN + .08, .6));
      op(f2a, P(1, fT + .02, .5)); op(eq2, P(1, fT + .05, .5)); op(f2b, P(1, fT + .08, .5));
      var gp = P(1, fD + .03, 2); mg.cells.forEach(function (cc, k) { var r = Math.floor(k / 10), q = 9 - k % 10, n = r * 10 + q; fillc(cc, n < 25 * gp && n < 25 ? C.green : '#f1f3f5'); });
      setT(pc3, gp > 0 ? Math.round(25 * eo(gp)) + '%' : '');
      var k2 = P(2, 0, .8);
      op(boy.g, k2); op(girl.g, k2); boy.set(x.clk, { arm: 140 + Math.sin(x.clk * 5) * 18 }); girl.set(x.clk, { arm2: -140 + Math.sin(x.clk * 5 + 1) * 18 });
      pop(note, 380, 300, P(2, .25, .7));
      bAt(bs, 380, 240, t, x, 1, fNow);
    };
  };

  /* ───────── ۱) نسبت چیست؟ ۱۲ پسر و ۱۸ دختر ← ۶ گروه ───────── */
  A.ratio = function (sv, cx) {
    var W = Wf(cx), Q = qs(sv, cx, { chips: [['نسبت', 0, W(0, 'نسبت بین'), '#e7f5ff', C.blue], ['دو مقدار', 0, W(0, 'دو مقدار'), '#fff0f6', C.pink]], gap: 220 }), L = Q.layer;
    /* مقایسه: نوار ۲ و نوار ۶ */
    var cmp = g(L), U = 46, XR = 640;
    var bA = K.rr(cmp, XR - 2 * U, 145, 2 * U, 34, 9, C.blue), bB = K.rr(cmp, XR - 6 * U, 225, 6 * U, 34, 9, C.pink);
    T(cmp, XR - U, 162, '2', { size: 20, ltr: true, w: 900, fill: '#fff' }); T(cmp, XR - 3 * U, 242, '6', { size: 20, ltr: true, w: 900, fill: '#fff' });
    var cp = [0, 1, 2].map(function (k) { var c = K.rr(cmp, 0, 0, 2 * U - 4, 30, 8, 'none', C.blue, 3); c.setAttribute('stroke-dasharray', '7 5'); return c; });
    var t3 = lab(sv, cmp, '6 سه برابرِ 2 است', { size: 17, bg: '#fff0f6', fill: C.pink }), t13 = lab(sv, cmp, '2 یک‌سومِ 6 است', { size: 17, bg: '#e7f5ff', fill: C.blue });
    /* بچه‌ها */
    var GX = [690, 604, 518, 432, 346, 260], boxes = GX.map(function (x0) { var b = K.rr(L, x0 - 36, 288, 72, 104, 12, '#fffdf5', '#ced4da', 2.5); b.setAttribute('stroke-dasharray', '7 5'); return b; });
    var boys = [], girls = [], i;
    for (i = 0; i < 12; i++) boys.push(pawn(L, false, '#1c7ed6'));
    for (i = 0; i < 18; i++) girls.push(pawn(L, true, '#d6336c'));
    var cB = lab(sv, L, '0 پسر', { size: 17, bg: '#e7f5ff', fill: C.blue }), cG = lab(sv, L, '0 دختر', { size: 17, bg: '#fff0f6', fill: C.pink });
    var FC = fchain(sv, L, { x: [84, 196], y: 335, size: 30, items: [[12, 18], [2, 3]], ops: [null, '÷ 6'], hl: 1, keep: true, ls: 15 });
    var gnum = GX.map(function (x0, k) { return badge(L, k + 1, '#868e96'); });
    var one = lab(sv, L, 'در هر گروه: 2 پسر و 3 دختر', { size: 17, bg: '#fff9db', fill: '#7a4b00' });
    var cA = K.card(sv, L, 250, 64, { fill: '#fff', stroke: '#74c0fc' }); T(cA, 40, 0, 'پسرها به دخترها', { size: 17, w: 900, fill: C.blue }); at(frc(cA, 2, 3, 20, C.blue), -82, 0);
    var cR = K.card(sv, L, 250, 64, { fill: '#fff', stroke: '#f783ac' }); T(cR, 40, 0, 'دخترها به پسرها', { size: 17, w: 900, fill: C.pink }); at(frc(cR, 3, 2, 20, C.pink), -82, 0);
    var neq = T(L, 380, 475, '≠', { size: 34, ltr: true, raw: true, w: 900, fill: C.red });
    var qmk = K.qmark(sv, L), bs = K.burst(L, 16);
    var f = { bars: W(1, 'مقایسهٔ دو مقدار'), x3: W(1, 'چند برابرِ'), fr: W(1, 'چه کسری'), b: W(2, 'دوازده پسر'), gl: W(2, 'هجده دختر'), fs: W(2, 'دوازده، هجدهم'),
      grp: W(3, 'شش گروه'), mvB: W(3, 'دوازده پسر را'), stB: W(3, 'دوازده تقسیم بر شش'), mvG: W(3, 'هجده دختر را'), stG: W(3, 'هجده تقسیم بر شش'), mv: W(3, 'دوازده پسر را'), st: W(3, 'صورتِ کسر'), one: W(4, 'به ازای هر دو پسر'), ca: W(5, 'پسرها به دخترها دو سوم'), cr: W(5, 'دخترها به پسرها سه دوم') };
    return function (t, P, x) {
      var sh = Q.draw(t, P, x), out1 = 1 - P(2, 0, .6);
      op(cmp, P(1, f.bars, .7) * out1);
      var c3 = P(1, f.x3, 1.8);
      cp.forEach(function (c, k) { var u = cl(c3 * 3 - k); at(c, lerp(XR - 2 * U + 2, XR - 2 * U * (k + 1) + 2, eio(u)), lerp(147, 227, eio(u))); op(c, u > 0 ? 1 : 0); });
      pop(t3, XR - 6 * U - 84, 242, P(1, f.x3 + .1, .6)); pop(t13, XR - 2 * U - 90, 162, P(1, f.fr, .6));
      /* بچه‌ها پیدا می‌شوند و شمرده می‌شوند، بعد به ۶ گروه می‌روند */
      var aB = P(2, f.b, 2), aG = P(2, f.gl, 2.4), mvB = P(3, f.mvB, 3), mvG = P(3, f.mvG, 3.4), out5 = 1 - P(5, 0, .6) * 0;
      boys.forEach(function (b, j) {
        var u = cl(mvB * 1.5 - j / 12 * .5), e = eio(u), x0 = 650 - j * 31, y0 = 150, x1 = GX[Math.floor(j / 2)] - 13 + 26 * (j % 2), y1 = 322;
        var ap = cl(aB * 12 - j); pop(b, lerp(x0, x1, e), lerp(y0, y1, e) - Math.sin(e * Math.PI) * 30, ap * out5);
      });
      girls.forEach(function (b, j) {
        var u = cl(mvG * 1.5 - j / 18 * .5), e = eio(u), x0 = 650 - j * 21.5, y0 = 215, x1 = GX[Math.floor(j / 3)] - 22 + 22 * (j % 3), y1 = 370;
        var ap = cl(aG * 18 - j); pop(b, lerp(x0, x1, e), lerp(y0, y1, e) - Math.sin(e * Math.PI) * 30, ap * out5);
      });
      setL(cB, Math.round(12 * cl(aB * 12 / 12)) + ' پسر'); setL(cG, Math.round(18 * cl(aG)) + ' دختر');
      pop(cB, 712, 150, cl(aB * 6) * (1 - P(3, f.mvB, .6))); pop(cG, 712, 215, cl(aG * 6) * (1 - P(3, f.mvG, .6)));
      gnum.forEach(function (b, k) { pop(b, GX[k], 278, cl(P(3, f.grp, 1.8) * 6 - k) * (1 - P(5, 0, .5))); });
      var gA = P(3, f.grp, .8), hi = P(4, f.one, .5);
      boxes.forEach(function (b, k) { op(b, gA); var on = k === 0 && hi > 0; b.setAttribute('stroke', on ? '#fab005' : '#ced4da'); b.setAttribute('stroke-width', on ? 5 : 2.5); fillc(b, on ? '#fff9db' : '#fffdf5'); });
      FC.show(P(2, f.fs, 1), P(2, f.fs + .04, 1), { n: [712, 150], d: [712, 215] });
      FC.step(1, P(3, f.stG, 2.4), P(3, f.stB, 2.4));
      pop(one, 520, 430, hi * (1 - P(5, 0, .5)));
      pop(cA, 560, 475, P(5, f.ca, .7)); pop(cR, 200, 475, P(5, f.cr, .7)); op(neq, P(5, f.cr + .05, .5));
      pop(qmk, 380, 300, (x.wait && x.k <= 1 ? 1 : 0) * sh);
      bAt(bs, 196, 335, t, x, 3, f.st + .15);
    };
  };

  /* ───────── ۲) سرعت ۶۰ کیلومتر در ساعت ───────── */
  A.speed = function (sv, cx) {
    var W = Wf(cx), Q = qs(sv, cx, { chips: [['60 کیلومتر در ساعت', 0, W(0, 'شصت کیلومتر'), '#fff5f5', C.red]] }), L = Q.layer;
    var RY = 165, MX = [700, 530, 360, 190], road = g(L);
    K.rr(road, 180, RY - 16, 530, 32, 16, '#868e96');
    var segs = [0, 1, 2].map(function (k) { return K.rr(road, MX[k + 1] + 5, RY - 10, 160, 20, 10, '#adb5bd'); });
    S(road, 'line', { x1: 190, x2: 700, y1: RY, y2: RY, stroke: '#fff', 'stroke-width': 2, 'stroke-dasharray': '10 10' });
    MX.forEach(function (m) { S(road, 'line', { x1: m, x2: m, y1: RY - 24, y2: RY + 24, stroke: '#343a40', 'stroke-width': 3 }); });
    var km = [0, 1, 2].map(function () { return lab(sv, L, '60 کیلومتر', { size: 15, bg: '#fff5f5', fill: C.red, shadow: false }); });
    var hr = ['ساعت اول', 'ساعت دوم', 'ساعت سوم'].map(function (s) { return lab(sv, L, s, { size: 15, bg: '#e7f5ff', fill: C.blue, shadow: false }); });
    var cr = car(L);
    var head = lab(sv, L, 'سرعت = نسبت مسافت به زمان', { size: 19, bg: C.teal, fill: '#fff' });
    var c2 = ch(sv, L, '2 × 60 = 120', { size: 19, stroke: '#ff8787' }), c3 = ch(sv, L, '3 × 60 = 180', { size: 19, stroke: '#ff8787' });
    var FX = [560, 400, 240], FY = 395, FR = [[60, 1], [120, 2], [180, 3]].map(function (v, k) { return fchain(sv, L, { x: [FX[k]], y: FY, size: 30, items: [v], ops: [null], hl: k ? -1 : 0 }); });
    var eqs = [480, 320].map(function (xx) { return T(L, xx, FY, '=', { size: 30, ltr: true, raw: true, w: 900, fill: '#868e96' }); });
    var a2 = K.arc(sv, L, 552, 408, FY - 44, true, '× 2', C.orange), a3 = K.arc(sv, L, 552, 248, FY - 44, true, '× 3', C.orange);
    var d2 = ch(sv, L, '1 × 2 = 2', { size: 16, stroke: '#74c0fc' }), d3 = ch(sv, L, '1 × 3 = 3', { size: 16, stroke: '#74c0fc' });
    var prop = lab(sv, L, 'مسافت و زمان متناسب‌اند', { size: 18, bg: C.green, fill: '#fff' });
    var qmk = K.qmark(sv, L), bs = K.burst(L, 16);
    var f = { head: W(1, 'سرعت، نسبت'), d1: W(1, 'در هر یک ساعت'), fr1: W(1, 'شصت کیلومتر راه'), h1: W(2, 'ساعت اول'), d2: W(2, 'ساعت دوم'), c2: W(2, 'دو تا شصت'), fr2: W(2, 'صد و بیست'),
      d3: W(3, 'ساعت سوم'), c3: W(3, 'سه تا شصت'), fr3: W(3, 'صد و هشتاد'), t2: W(4, 'زمان دو برابر'), m2: W(4, 'مسافت هم دو برابر'), t3: W(4, 'زمان سه برابر'), m3: W(4, 'مسافت هم سه برابر'), pr: W(4, 'متناسب‌اند'), eq: W(4, 'مساوی شصت یکم') };
    function calc(ar, a, s) { var s2 = a > .3 && a < .995 ? s : ar.__l; if (ar.lb.__c !== s2) { ar.lb.__c = s2; ar.lb.set(s2); } }
    a2.__l = '× 2'; a3.__l = '× 3';
    return function (t, P, x) {
      var sh = Q.draw(t, P, x), out4 = 1 - P(4, 0, .5);
      var h = [P(1, f.d1, 2.6), P(2, f.d2, 2.6), P(3, f.d3, 2.6)], pos = h[0] + h[1] + h[2], moving = h.some(function (u) { return u > 0 && u < 1; });
      at(cr, 712 - 170 * pos, RY - 20 + (moving ? Math.sin(x.clk * 20) * 1.2 : 0));
      var pul1 = P(2, f.h1, .4) * (1 - P(2, f.h1 + .08, .4));
      segs.forEach(function (s, k) { fillc(s, h[k] >= 1 ? (k === 0 && pul1 > 0 ? '#fcc419' : '#51cf66') : h[k] > 0 ? '#b2f2bb' : '#adb5bd'); });
      km.forEach(function (c, k) { pop(c, MX[k + 1] + 85, RY - 40, cl(h[k] * 1.3 - .3)); });
      hr.forEach(function (c, k) { pop(c, MX[k + 1] + 85, RY + 38, cl(h[k] * 3)); });
      pop(head, 440, 250, P(1, f.head, .6) * (1 - P(2, 0, .5)));
      wb(c2, 445, 250, P(2, f.c2, 1.8), out4); wb(c3, 275, 250, P(3, f.c3, 1.6), out4);
      FR[0].show(P(1, f.fr1, 1), P(1, f.fr1 + .03, 1), { n: [615, RY - 40], d: [615, RY + 38] });
      FR[1].show(P(2, f.fr2, 1), P(2, f.fr2 + .03, 1), { n: [490, 250], d: [445, RY + 38] });
      FR[2].show(P(3, f.fr3, 1), P(3, f.fr3 + .03, 1), { n: [320, 250], d: [275, RY + 38] });
      var A2 = P(4, f.m2, 1.6), A3 = P(4, f.m3, 1.6);
      a2.set(A2); calc(a2, A2, '60 × 2 = 120'); a3.set(A3); calc(a3, A3, '60 × 3 = 180');
      wb(d2, 400, 462, P(4, f.t2, 1.4)); wb(d3, 240, 462, P(4, f.t3, 1.4));
      eqs.forEach(function (e) { op(e, P(4, f.pr, .5)); });
      pop(prop, 560, 500, P(4, f.pr, .6));
      pop(qmk, 380, 300, (x.wait && x.k <= 1 ? 1 : 0) * sh);
      bAt(bs, 560, FY, t, x, 4, f.eq + .05);
    };
  };

  /* ───────── ۳) ۲/۳ = ؟/۹ ───────── */
  A.blank = function (sv, cx) {
    var W = Wf(cx), Q = qs(sv, cx, { chips: [['2/3 = ?/9', 0, W(0, 'دو سوم'), '#fff', C.ink, true]] }), L = Q.layer;
    var FC = fchain(sv, L, { x: [270, 450], y: 210, size: 40, items: [[2, 3], [6, 9]], ops: [null, '× 3'], hl: 1, keep: true, ls: 16 });
    var gh = ghostF(L, 450, 210, 40, '؟', 9);
    var same = lab(sv, L, 'با صورت هم همان کار', { size: 18, bg: '#fff9db', fill: '#7a4b00' });
    var BX = 160, BW = 420, BY = 410, BH = 56, bg2 = g(L);
    K.rr(bg2, BX - 4, BY - BH / 2 - 4, BW + 8, BH + 8, 10, '#fff', '#495057', 3);
    var colr = K.rr(bg2, BX + BW / 3, BY - BH / 2, BW * 2 / 3, BH, 6, '#ffa94d');
    [1, 2].forEach(function (k) { S(bg2, 'line', { x1: BX + k * BW / 3, x2: BX + k * BW / 3, y1: BY - BH / 2, y2: BY + BH / 2, stroke: '#495057', 'stroke-width': 4 }); });
    var thin = []; for (var k = 1; k < 9; k++) if (k % 3) thin.push(S(bg2, 'line', { x1: BX + k * BW / 9, x2: BX + k * BW / 9, y1: BY - BH / 2, y2: BY + BH / 2, stroke: '#495057', 'stroke-width': 2, 'stroke-dasharray': '5 4' }));
    var nums = []; for (k = 0; k < 6; k++) nums.push(T(bg2, BX + BW - (k + .5) * BW / 9, BY, String(k + 1), { size: 18, ltr: true, w: 900, fill: '#7a3b00' }));
    var brf = frc(L, 2, 3, 26), brl = lab(sv, L, 'رنگی', { size: 15, bg: '#ffa94d', fill: '#fff', shadow: false });
    var rule = lab(sv, L, 'مخرج 3 برابر شد، صورت هم 3 برابر', { size: 18, bg: C.teal, fill: '#fff' });
    var qmk = K.qmark(sv, L), bs = K.burst(L, 16);
    var f = { see: W(1, 'به مخرج‌ها'), aD: W(1, 'سه را در چند'), same: W(2, 'نسبت عوض نشود'), aN: W(2, 'صورت را هم در سه'), bar: W(3, 'نواری که سه قسمت'), col: W(3, 'دو قسمتش رنگی'), cut: W(3, 'هر قسمت را سه تکه'), six: W(3, 'شش تکه‌اش'), rule: W(4, 'توضیح ما') };
    return function (t, P, x) {
      var sh = Q.draw(t, P, x);
      FC.show(P(1, f.see * 0, 1), P(1, .02, 1));
      var aD = P(1, f.aD, 3), aN = P(2, f.aN, 2.6); FC.step(1, aD, aN);
      op(gh, P(1, 0, .6) * (1 - cl((aN - .4) / .2)));
      pop(same, 630, 210, P(2, f.same, .6));
      op(bg2, P(3, f.bar, .8));
      var cw = BW * 2 / 3 * P(3, f.col, 1); colr.setAttribute('x', (BX + BW - cw).toFixed(1)); colr.setAttribute('width', cw.toFixed(1));
      var cu = P(3, f.cut, 1.4); thin.forEach(function (l, j) { op(l, cl(cu * 6 - j)); });
      var sx = P(3, f.six, 1.6); nums.forEach(function (n, j) { op(n, cl(sx * 6 - j)); });
      pop(brf, 680, BY, P(3, f.bar, .6)); pop(brl, 680, BY - 60, P(3, f.col, .6));
      setT(brf.num, roll(2, 6, cu)); setT(brf.den, roll(3, 9, cu));
      pop(rule, 380, 498, P(4, f.rule, .6));
      pop(qmk, 380, 330, (x.wait && x.k <= 1 ? 1 : 0) * sh);
      bAt(bs, 450, 185, t, x, 2, f.aN + .2);
    };
  };

  /* ───────── ۴) ضلع و محیط مربع ───────── */
  A.square = function (sv, cx) {
    var W = Wf(cx), Q = qs(sv, cx, { chips: [['ضلع', 0, W(0, 'اندازهٔ ضلع'), '#e7f5ff', C.blue], ['محیط', 0, W(0, 'اندازهٔ محیط'), '#fff4e6', C.orange]], gap: 200 }), L = Q.layer;
    var big = g(L), SX = 230, SY = 190, SS = 150;
    K.rr(big, SX, SY, SS, SS, 4, '#e7f5ff', C.blue, 4);
    var trace = S(big, 'path', { d: 'M' + (SX + SS) + ' ' + SY + ' L' + SX + ' ' + SY + ' L' + SX + ' ' + (SY + SS) + ' L' + (SX + SS) + ' ' + (SY + SS) + ' Z', fill: 'none', stroke: C.orange, 'stroke-width': 8, 'stroke-linecap': 'round', 'stroke-dasharray': 600, 'stroke-dashoffset': 600 });
    var ant = S(big, 'circle', { r: 9, fill: C.pink, stroke: '#fff', 'stroke-width': 3 });
    var SP = [[SX + SS / 2, SY - 24], [SX - 36, SY + SS / 2], [SX + SS / 2, SY + SS + 24], [SX + SS + 36, SY + SS / 2]];
    var sl = SP.map(function () { return lab(sv, big, 'ضلع', { size: 15, bg: '#e7f5ff', fill: C.blue, shadow: false }); });
    var cnt = T(big, SX + SS / 2, SY + SS / 2, '', { size: 46, ltr: true, w: 900, fill: C.orange });
    var rule = lab(sv, big, 'محیط = 4 برابرِ ضلع', { size: 22, bg: C.orange, fill: '#fff' });
    var SQ = [[1, 4, 668], [2, 8, 556], [3, 12, 424], [5, 20, 250]], U = 20, BOT = 300;
    var sm = SQ.map(function (q) {
      var c = g(L), s = q[0] * U; K.rr(c, -s / 2, -s, s, s, 3, '#e7f5ff', C.blue, 3);
      var tr = S(c, 'path', { d: 'M' + (s / 2) + ' ' + (-s) + ' L' + (-s / 2) + ' ' + (-s) + ' L' + (-s / 2) + ' 0 L' + (s / 2) + ' 0 Z', fill: 'none', stroke: C.orange, 'stroke-width': 5, 'stroke-dasharray': 4 * s, 'stroke-dashoffset': 4 * s });
      return { c: c, tr: tr, s: s, q: q, sl: lab(sv, L, 'ضلع ' + q[0], { size: 15, bg: '#e7f5ff', fill: C.blue, shadow: false }),
        pc: ch(sv, L, q[0] + ' × 4 = ' + q[1], { size: 15, bg: '#fff4e6', fill: C.orange, stroke: '#ffc078' }),
        fr: frc(L, q[0], q[1], 26), rs: ch(sv, L, '= 1/4', { size: 16, bg: '#fff0f6', fill: C.pink, stroke: '#f783ac' }) };
    });
    /* میز کار: هر کسر بالا می‌پرد و صورت و مخرجش جدا جدا تقسیم می‌شوند */
    var WK = [null, [2, 8, '÷ 2'], [3, 12, '÷ 3'], [5, 20, '÷ 5']].map(function (w) { return w ? fchain(sv, L, { x: [480, 300], y: 225, size: 40, items: [[w[0], w[1]], [1, 4]], ops: [null, w[2]], hl: 1, keep: true, ls: 17 }) : null; });
    var eqs = [612, 490, 337].map(function (xx) { return T(L, xx, 420, '=', { size: 26, ltr: true, raw: true, w: 900, fill: '#868e96' }); });
    var ans = K.card(sv, L, 230, 82, { fill: '#fff9db', stroke: '#fab005' }); T(ans, 36, 0, 'ضلع به محیط', { size: 18, w: 900 }); at(frc(ans, 1, 4, 26, C.pink), -66, 0);
    var qmk = K.qmark(sv, L), bs = K.burst(L, 16);
    var f = { walk: W(1, 'اگر دورش را بپیماییم'), rule: W(1, 'محیطش چهار برابرِ'), s: [W(2, 'ضلع یک'), W(2, 'ضلع دو'), W(2, 'ضلع سه'), W(2, 'ضلع پنج')], p: [W(2, 'یک چهارتا'), W(2, 'دو چهارتا'), W(2, 'سه چهارتا'), W(2, 'پنج چهارتا')],
      fr: [W(3, 'یک چهارم'), W(3, 'دو هشتم'), W(3, 'سه دوازدهم'), W(3, 'پنج بیستم')],
      wn: [0, W(4, 'دو تقسیم بر دو'), W(5, 'سه تقسیم بر سه'), W(6, 'پنج تقسیم بر پنج')], wd: [0, W(4, 'هشت تقسیم بر دو'), W(5, 'دوازده تقسیم بر سه'), W(6, 'بیست تقسیم بر پنج')],
      wr: [0, W(4, 'می‌شود یک چهارم'), W(5, 'باز هم یک چهارم'), W(6, 'این هم یک چهارم')], eq: W(6, 'همهٔ این نسبت‌ها'), ans: W(7, 'همیشه یک به چهار') };
    return function (t, P, x) {
      var sh = Q.draw(t, P, x);
      op(big, P(1, 0, .6) * (1 - P(2, 0, .6)));
      var wk = P(1, f.walk, 3.6), d = 600 * wk, sd = Math.min(3, Math.floor(d / 150)), r = (d - sd * 150);
      trace.setAttribute('stroke-dashoffset', (600 - d).toFixed(1));
      var pts = [[SX + SS - r, SY], [SX, SY + r], [SX + r, SY + SS], [SX + SS, SY + SS - r]][sd]; ant.setAttribute('cx', pts[0]); ant.setAttribute('cy', pts[1]); op(ant, wk > 0 ? 1 : 0);
      sl.forEach(function (c, k) { pop(c, SP[k][0], SP[k][1], cl((d - k * 150) / 150)); });
      setT(cnt, wk > 0 ? String(Math.min(4, Math.floor(d / 150 + .02))) : ''); op(cnt, wk > 0 ? .9 : 0);
      pop(rule, 590, 300, P(1, f.rule, .6));
      var sqOut = 1 - P(4, 0, .8);
      sm.forEach(function (o, k) {
        var a = P(2, f.s[k], .6) * sqOut; pop(o.c, o.q[2], BOT, a); pop(o.sl, o.q[2], BOT + 20, a);
        var pa = P(2, f.p[k], 1.6); o.tr.setAttribute('stroke-dashoffset', (4 * o.s * (1 - pa)).toFixed(1));
        wb(o.pc, o.q[2], BOT + 50, pa, sqOut);
        pop(o.fr, o.q[2], 420, P(3, f.fr[k], .6));
        if (k) pop(o.rs, o.q[2], 475, P(3 + k, f.wr[k], .6));
        var w = WK[k]; if (!w) return;
        var vis = P(3 + k, 0, .6) * (1 - P(4 + k, 0, .5)) * (1 - P(7, 0, .5));
        w.fade(vis); w.show(P(3 + k, 0, 1), P(3 + k, .01, 1), { n: [o.q[2], 404], d: [o.q[2], 437] });
        w.step(1, P(3 + k, f.wd[k], 2.2), P(3 + k, f.wn[k], 2.2));
      });
      eqs.forEach(function (e) { op(e, P(6, f.eq, .5)); });
      pop(ans, 480, 150, P(7, f.ans, .7));
      pop(qmk, 380, 300, (x.wait && x.k <= 1 ? 1 : 0) * sh);
      bAt(bs, 414, 150, t, x, 7, f.ans + .1);
    };
  };

  /* ───────── ۵) ۵۰۰ متر در ۶ دقیقه با ۲۵۰ متر در ۴ دقیقه ───────── */
  A.walk = function (sv, cx) {
    var W = Wf(cx), Q = qs(sv, cx, { cs: 21, gap: 260, chips: [['500 متر در 6 دقیقه', 0, W(0, 'پانصد متر'), '#e7f5ff', C.blue], ['250 متر در 4 دقیقه', 0, W(0, 'دویست و پنجاه متر'), '#fff0f6', C.pink]] }), L = Q.layer;
    var X1 = 640, LA = 440, YA = 150, YB = 270, top = g(L);
    K.rr(top, X1 - LA, YA - 8, LA, 16, 8, '#d0ebff'); var pA = K.rr(top, X1, YA - 8, 0, 16, 8, C.blue);
    K.rr(top, X1 - LA / 2, YB - 8, LA / 2, 16, 8, '#ffdeeb'); var pB = K.rr(top, X1, YB - 8, 0, 16, 8, C.pink);
    var dA = lab(sv, top, '500 متر', { size: 15, bg: '#e7f5ff', fill: C.blue, shadow: false }), dB = lab(sv, top, '250 متر', { size: 15, bg: '#fff0f6', fill: C.pink, shadow: false });
    var tA = lab(sv, top, '0 دقیقه', { size: 16, bg: '#fff', fill: C.blue, stroke: '#74c0fc' }), tB = lab(sv, top, '0 دقیقه', { size: 16, bg: '#fff', fill: C.pink, stroke: '#f783ac' });
    var kA = K.kid(sv, top, X1, YA - 55, { s: .34, shirt: '#1c7ed6' }), kB = K.kid(sv, top, X1, YB - 55, { s: .34, shirt: '#e8590c', ph: 1.1 });
    var half = S(L, 'line', { x1: X1 - LA / 2, x2: X1 - LA / 2, y1: YA - 22, y2: YB + 22, stroke: C.violet, 'stroke-width': 3, 'stroke-dasharray': '7 6' });
    var hl = lab(sv, L, 'نصف', { size: 16, bg: C.violet, fill: '#fff' }), hc = ch(sv, L, '500 ÷ 2 = 250', { size: 19, stroke: '#b197fc' });
    var t3 = ch(sv, L, '6 ÷ 2 = 3', { size: 19, stroke: '#69db7c' }), t3l = lab(sv, L, 'باید 3 دقیقه می‌شد', { size: 16, bg: '#ebfbee', fill: C.green }), t4 = lab(sv, L, 'ولی نوشته: 4 دقیقه', { size: 17, bg: '#fff5f5', fill: C.red, stroke: C.red });
    var g3 = K.rr(L, 340, 430, 40, 34, 10, '#ffe066'), g4 = K.rr(L, 530, 430, 40, 34, 10, '#ffe066'); op(g3, 0); op(g4, 0);
    var FC = fchain(sv, L, { x: [210, 360], y: 420, size: 32, items: [[500, 6], [250, 3]], ops: [null, '÷ 2'], hl: 1 });
    var neq = T(L, 455, 420, '≠', { size: 38, ltr: true, raw: true, w: 900, fill: C.red }), f4 = frc(L, 250, 4, 32, C.red);
    var slow = lab(sv, L, 'آهسته‌تر', { size: 16, bg: '#fff4e6', fill: '#e67700' }), no = lab(sv, L, 'متناسب نیستند', { size: 20, bg: C.red, fill: '#fff' });
    var qmk = K.qmark(sv, L), bs = K.burst(L, 14);
    var f = { half: W(1, 'درست نصفِ'), sim: W(2, 'با همان سرعت'), t3: W(2, 'نصفِ شش دقیقه'), t4: W(2, 'اما اینجا'), fs: W(3, 'پانصد ششم'), st: W(3, 'بر دو ساده'), ne: W(3, 'مساوی نیست'), den: W(3, 'مخرج‌ها فرق'), slow: W(4, 'آهسته‌تر'), no: W(4, 'پس متناسب نیستند') };
    return function (t, P, x) {
      var sh = Q.draw(t, P, x);
      op(top, P(1, 0, .6));
      /* هر دو از یک لحظه راه می‌افتند: ۱ دقیقه = ۰٫۶ ثانیه */
      var sim = P(2, f.sim, 3.6), tau = 6 * sim, uA = Math.min(1, tau / 6), uB = Math.min(1, tau / 4);
      var wA = sim > 0 && uA < 1, wB = sim > 0 && uB < 1;
      kA.set(x.clk, { x: X1 - LA * uA, y: YA - 55 - (wA ? Math.abs(Math.sin(x.clk * 9)) * 3 : 0), arm: wA ? 20 * Math.sin(x.clk * 9) : 8 });
      kB.set(x.clk, { x: X1 - LA / 2 * uB, y: YB - 55 - (wB ? Math.abs(Math.sin(x.clk * 9)) * 3 : 0), arm: wB ? 20 * Math.sin(x.clk * 9) : 8 });
      pA.setAttribute('x', (X1 - LA * uA).toFixed(1)); pA.setAttribute('width', (LA * uA).toFixed(1));
      pB.setAttribute('x', (X1 - LA / 2 * uB).toFixed(1)); pB.setAttribute('width', (LA / 2 * uB).toFixed(1));
      pop(dA, X1 - LA / 2, YA + 24, 1); pop(dB, X1 - LA / 4, YB + 24, 1);
      setL(tA, Math.min(6, Math.floor(tau + .001)) + ' دقیقه'); setL(tB, Math.min(4, Math.floor(tau + .001)) + ' دقیقه');
      pop(tA, 705, YA, 1); pop(tB, 705, YB, 1);
      var ha = P(1, f.half, .8), hOut = 1 - P(2, 0, .5); op(half, ha * (1 - P(3, 0, .5)));
      pop(hl, X1 - LA * .75, (YA + YB) / 2, ha * hOut); wb(hc, 300, YB, P(1, f.half + .02, 1.2), hOut);
      var o2 = 1 - P(3, 0, .5);
      wb(t3, 560, 340, P(2, f.t3, 1.4), o2); pop(t3l, 560, 380, P(2, f.t3 + .08, .6) * o2); pop(t4, 300, 345, P(2, f.t4, .6) * o2);
      FC.show(P(3, f.fs, 1), P(3, f.fs + .03, 1)); var s1 = P(3, f.st, 2.2); FC.step(1, s1, s1);
      op(neq, P(3, f.ne, .5)); pop(f4, 550, 420, P(3, f.ne - .08, .6));
      var gd = P(3, f.den, .4) * (1 - P(4, 0, .5)); op(g3, gd * .8); op(g4, gd * .8);
      pop(slow, X1 - LA * .75, YB, P(4, f.slow, .6)); pop(no, 600, 492, P(4, f.no, .6));
      pop(qmk, 380, 330, (x.wait && x.k <= 1 ? 1 : 0) * sh);
      bAt(bs, 455, 420, t, x, 3, f.ne + .05);
    };
  };

  /* ───────── ۶) ۶۰٪ یعنی چه؟ ───────── */
  A.sixty = function (sv, cx) {
    var W = Wf(cx), Q = qs(sv, cx, { chips: [['60%', 0, W(0, 'شصت درصد'), '#ebfbee', C.green, true], ['فوتبال', 0, W(0, 'فوتبال'), '#fff9db', '#7a4b00']], gap: 200 }), L = Q.layer;
    var G1 = grid(L, 50, 130, 10, 10, 30), cnt = lab(sv, L, '0 از 100', { size: 20, bg: '#ebfbee', fill: C.green });
    var mg = [0, 1, 2, 3].map(function (k) { return grid(L, 660 - k * 80, 130, 10, 10, 6, { gap: 1, rx: 1 }); });
    var mgl = lab(sv, L, 'در هر دستهٔ 100 نفری: 60 فوتبالی', { size: 16, bg: '#fff9db', fill: '#7a4b00' });
    var pre = ch(sv, L, '60% =', { size: 22, bg: '#ebfbee', fill: C.green });
    var FC = fchain(sv, L, { x: [530, 660], y: 330, size: 30, items: [[60, 100], [3, 5]], ops: [null, '÷ 20'], hl: 1, keep: true, ls: 14 });
    /* پنج دستهٔ بیست‌تایی روی جدول صدتایی (هر دسته دو ردیف) */
    var bands = [0, 1, 2, 3, 4].map(function (k) { var c = g(L); K.rr(c, 47, 127 + k * 60, 306, 60, 8, k < 3 ? 'rgba(47,158,68,.10)' : 'rgba(134,142,150,.08)', k < 3 ? C.green : '#868e96', 4); return c; });
    var bn = [0, 1, 2, 3, 4].map(function (k) { return badge(L, k + 1, k < 3 ? C.green : '#868e96'); }), b20 = [0, 1, 2, 3, 4].map(function () { return lab(sv, L, '20', { size: 13, bg: '#fff', fill: '#495057', shadow: false }); });
    var pw = [0, 1, 2, 3, 4].map(function (k) { return pawn(L, false, k < 3 ? C.green : '#adb5bd'); }), pwl = lab(sv, L, '3 از 5', { size: 15, bg: C.green, fill: '#fff', shadow: false });
    var rest = ch(sv, L, '100% − 60% = 40%', { size: 21, bg: '#fff5f5', fill: C.red }), rl = lab(sv, L, '40 نفر علاقه ندارند', { size: 16, bg: '#fff5f5', fill: C.red });
    var qmk = K.qmark(sv, L), bs = K.burst(L, 16);
    var f = { grid: W(1, 'جدول صدتایی'), fill: W(1, 'شصت درصد یعنی'), grp: W(2, 'صد نفر صد نفر'), each: W(2, 'در هر دسته'), fs: W(3, 'شصت صدم'), st: W(3, 'بر بیست ساده'), sn: W(3, 'شصت تقسیم'), sd: W(3, 'صد تقسیم'), band: W(4, 'پنج دستهٔ'), green: W(4, 'سه دسته‌اش'), pw: W(4, 'پنج نفر پنج نفر'), three: W(4, 'سه نفر فوتبالی'), rest: W(5, 'چهل درصدِ'), all: W(5, 'صد درصد است') };
    return function (t, P, x) {
      var sh = Q.draw(t, P, x);
      var gA = P(1, f.grid, 1), fl = P(1, f.fill, 2.8), n60 = Math.round(60 * fl), pul = P(5, f.rest, .4), blink = pul > 0 ? .5 + .5 * Math.sin(x.clk * 6) : 0;
      op(G1, gA);
      for (var i = 0; i < 100; i++) { var el = G1.rtl(i); fillc(el, i < n60 ? C.green : (pul > 0 && blink > .5 ? '#ffc9c9' : '#f1f3f5')); op(el, cl(gA * 3 - (i % 10 + Math.floor(i / 10)) / 9)); }
      setL(cnt, n60 + ' از 100'); pop(cnt, 200, 462, cl(fl * 4) * (1 - P(5, 0, .4)));
      pop(rl, 200, 462, P(5, f.rest + .05, .6));
      var bo = 1 - P(5, 0, .5), gp = P(4, f.green, .5) * (1 - P(4, f.green + .25, .5));
      bands.forEach(function (c, k) { var a = P(4, f.band + k * .03, .4) * bo; op(c, a); pop(bn[k], 30, 160 + k * 60, a * (1 + (k < 3 ? .25 * gp : 0))); pop(b20[k], 372, 160 + k * 60, a); });
      var ea = P(2, f.each, 1.6);
      mg.forEach(function (m, k) { pop(m, 0, 0, P(2, f.grp + k * .04, .6)); for (var j = 0; j < 100; j++) fillc(m.rtl(j), j < 60 * ea ? C.green : '#e9ecef'); });
      pop(mgl, 570, 222, P(2, f.each, .6) * (1 - P(3, f.st, .5)));
      pop(pre, 420, 330, P(3, f.fs, .6));
      FC.show(P(3, f.fs + .02, 1), P(3, f.fs + .05, 1)); FC.step(1, P(3, f.sd, 2.2), P(3, f.sn, 2.2));
      var pa = P(4, f.pw, 1.2); pw.forEach(function (p, k) { pop(p, 640 - k * 36, 452, cl(pa * 5 - k)); });
      pop(pwl, 700, 452, P(4, f.three, .6));
      wb(rest, 560, 505, P(5, f.rest, 2));
      pop(qmk, 380, 300, (x.wait && x.k <= 1 ? 1 : 0) * sh);
      bAt(bs, 660, 330, t, x, 3, f.sd + .1);
    };
  };

  /* ───────── تمرین ۱) نوار رنگی ───────── */
  A.bar = function (sv, cx) {
    var W = Wf(cx), Q = qs(sv, cx, { chips: [['نمونه: قرمز به زرد', 0, W(0, 'نمونه را کتاب'), '#fff5f5', C.red], ['3/4', 0, W(0, 'سه چهارم'), '#fff', C.ink, true]], gap: 220 }), L = Q.layer;
    var CS = 48, X0 = 140, Y = 150, COL = ['#e03131', '#fcc419', '#1864ab'], GR = [[0, 3], [3, 7], [7, 10]], CNT = [3, 4, 3], NM = ['قرمز', 'زرد', 'آبی'];
    var strip = g(L), cells = [];
    for (var i = 0; i < 10; i++) cells.push(K.rr(strip, X0 + i * CS, Y - CS / 2, CS - 2, CS - 2, 4, '#f1f3f5', '#868e96', 1.5));
    function gx(k) { return X0 + (GR[k][0] + GR[k][1]) / 2 * CS - 1; }
    var cc = [0, 1, 2].map(function (k) { return ch(sv, L, '0', { size: 18, bg: '#fff', fill: k === 1 ? '#a36b00' : COL[k], stroke: COL[k] }); });
    var sum = ch(sv, L, '3 + 4 + 3 = 10', { size: 21, stroke: '#74c0fc' });
    var hN = K.rr(L, 0, 0, 10, CS + 12, 10, 'none', C.pink, 5), hD = K.rr(L, 0, 0, 10, CS + 12, 10, 'none', C.blue, 5); hD.setAttribute('stroke-dasharray', '9 5');
    var rN = lab(sv, L, 'رنگ اول: صورت', { size: 16, bg: '#fff0f6', fill: C.pink }), rD = lab(sv, L, 'رنگ دوم: مخرج', { size: 16, bg: '#e7f5ff', fill: C.blue });
    var RAT = [[2, 'قرمز به زرد', 0, 1, 0], [2, 'قرمز به آبی', 0, 2, 1], [3, 'زرد به قرمز', 1, 0, 0], [3, 'زرد به آبی', 1, 2, 1], [4, 'آبی به قرمز', 2, 0, 0], [4, 'آبی به زرد', 2, 1, 1]];
    var cards = RAT.map(function (r) {
      var c = K.card(sv, L, 270, 58, { fill: '#fff', stroke: '#e9ecef' }), one = CNT[r[2]] === CNT[r[3]];
      T(c, 58, 0, r[1], { size: 19, w: 900 });
      var fr = frc(c, CNT[r[2]], CNT[r[3]], 20); fr.num.setAttribute('fill', C.pink); fr.den.setAttribute('fill', C.blue); at(fr, one ? -100 : -70, 0);
      if (one) T(c, -52, 0, '= 1', { size: 21, ltr: true, w: 900, fill: C.green });
      return { c: c, r: r, f: W(r[0], r[1]), x: r[4] ? 235 : 545, y: [285, 350, 415][r[2]] };
    });
    var swp = K.flow(sv, L, { bend: .9, col: C.orange, w: 3 }), ord = lab(sv, L, 'ترتیب مهم است', { size: 18, bg: C.orange, fill: '#fff' });
    var brc = brace(L, C.violet), b10 = lab(sv, L, 'کل: 10', { size: 16, bg: C.violet, fill: '#fff' });
    var TF = [0, 1, 2].map(function (k) { return fchain(sv, L, { x: [gx(k)], y: 280, size: 28, items: [[CNT[k], 10]], ops: [null], hl: -1 }); });
    var tot = ch(sv, L, '3/10 + 4/10 + 3/10 = 10/10 = 1', { size: 20, stroke: '#b197fc' }), ok = K.check(L, .7);
    var qmk = K.qmark(sv, L), bs = K.burst(L, 16);
    var f = { cnt: [W(1, 'سه مربع قرمز'), W(1, 'چهار مربع زرد'), W(1, 'سه مربع آبی')], sum: W(1, 'روی هم ده'), rN: W(2, 'در صورت'), rD: W(2, 'در مخرج'), ord: W(5, 'ترتیب دو مقدار'),
      tk: [W(7, 'قرمز به کل'), W(7, 'زرد به کل'), W(7, 'آبی به کل')], ten: W(7, 'همیشه ده'), tot: W(8, 'اگر این سه'), ok: W(8, 'چون همهٔ') };
    var EV = [[2, 'قرمز به زرد', 0, 1], [2, 'قرمز به آبی', 0, 2], [3, 'زرد به قرمز', 1, 0], [3, 'زرد به آبی', 1, 2], [4, 'آبی به قرمز', 2, 0], [4, 'آبی به زرد', 2, 1], [5, 'قرمز به زرد', 0, 1], [5, 'زرد به قرمز', 1, 0], [7, 'قرمز به کل', 0, -1], [7, 'زرد به کل', 1, -1], [7, 'آبی به کل', 2, -1]];
    function box(el, k, a) {
      if (a <= 0) { op(el, 0); return; } op(el, a);
      var x0 = k < 0 ? X0 - 6 : X0 + GR[k][0] * CS - 6, x1 = k < 0 ? X0 + 10 * CS + 4 : X0 + GR[k][1] * CS + 4;
      el.setAttribute('x', x0); el.setAttribute('width', x1 - x0); el.setAttribute('y', Y - CS / 2 - 7 + (el === hD ? -4 : 0)); el.setAttribute('height', CS + 12 + (el === hD ? 8 : 0));
    }
    return function (t, P, x) {
      var sh = Q.draw(t, P, x);
      var ca = f.cnt.map(function (n, k) { return P(1, n, 1.2); });
      cells.forEach(function (c, j) { var k = j < 3 ? 0 : j < 7 ? 1 : 2, u = cl(ca[k] * CNT[k] - (j - GR[k][0])); fillc(c, COL[k]); c.setAttribute('stroke-width', u > 0 && u < 1 ? 4 : 1.5); });
      cc.forEach(function (c, k) { setL(c, String(Math.round(CNT[k] * ca[k]))); pop(c, gx(k), 200, cl(ca[k] * 4)); });
      wb(sum, 380, 245, P(1, f.sum, 1.8), 1 - P(2, 0, .5));
      pop(rN, 540, 237, P(2, f.rN, .6) * (1 - P(6, 0, .4))); pop(rD, 240, 237, P(2, f.rD, .6) * (1 - P(6, 0, .4)));
      /* کدام نسبت الان گفته می‌شود؟ رنگ صورت قاب صورتی، رنگ مخرج قاب آبی */
      var act = null; EV.forEach(function (e) { if (t >= tAt(cx, x, e[0], e[1])) act = e; });
      var live = act && (x.cues[8] == null || t < x.cues[8]);
      box(hN, act ? act[2] : 0, live ? 1 : 0); box(hD, act ? act[3] : 0, live ? 1 : 0);
      var cOut = 1 - P(6, 0, .6);
      cards.forEach(function (o) { var a = P(o.r[0], o.f, .6); pop(o.c, o.x, o.y, a * cOut); });
      var oa = P(5, f.ord, .6) * (1 - P(6, 0, .4)); swp.set(oa, 688, 290, 688, 345); pop(ord, 545, 470, oa);
      var ten = P(7, f.ten, .8); brc.set(ten, X0 - 2, X0 + 10 * CS - 2, Y - CS / 2 - 12, true); pop(b10, 380, Y - CS / 2 - 34, ten);
      TF.forEach(function (fc, k) { fc.show(P(7, f.tk[k], 1), P(7, f.tk[k] + .03, 1), { n: [gx(k), 200], d: [380, Y - 58] }); });
      wb(tot, 370, 400, P(8, f.tot, 3)); pop(ok, 640, 400, P(8, f.ok, .6));
      pop(qmk, 380, 330, (x.wait && (x.k <= 1 || x.k === 7) ? 1 : 0) * sh);
      bAt(bs, 380, 400, t, x, 8, f.ok);
    };
  };

  /* ───────── تمرین ۲) لاک‌پشت ───────── */
  A.turtle = function (sv, cx) {
    var W = Wf(cx), Q = qs(sv, cx, { chips: [['490 متر', 0, W(0, 'چهارصد و نود متر'), '#ebfbee', C.green], ['7 ساعت', 0, W(0, 'هفت ساعت'), '#e7f5ff', C.blue]], gap: 200 }), L = Q.layer;
    var X1 = 690, X0 = 230, PY = 190, SG = (X1 - X0) / 7, path = g(L), k;
    K.rr(path, X0, PY - 10, X1 - X0, 20, 10, '#e9fac8', '#94d82d', 2);
    var trail = K.rr(path, X1, PY - 10, 0, 20, 10, '#82c91e');
    var tk = []; for (k = 1; k < 7; k++) tk.push(S(path, 'line', { x1: X1 - k * SG, x2: X1 - k * SG, y1: PY - 18, y2: PY + 18, stroke: '#2b8a3e', 'stroke-width': 3 }));
    var hrs = [], s70 = []; for (k = 0; k < 7; k++) { hrs.push(T(path, X1 - (k + .5) * SG, PY + 30, '1', { size: 15, ltr: true, w: 900, fill: C.blue })); s70.push(T(path, X1 - (k + .5) * SG, PY - 30, '', { size: 17, ltr: true, w: 900, fill: C.green })); }
    var hrl = lab(sv, L, 'هر تکه 1 ساعت', { size: 15, bg: '#e7f5ff', fill: C.blue, shadow: false });
    var br = brace(L, C.green), brL = lab(sv, L, '490 متر', { size: 17, bg: '#ebfbee', fill: C.green }), tL = lab(sv, L, '7 ساعت', { size: 17, bg: '#e7f5ff', fill: C.blue });
    var tt = turtle(L);
    var FC = fchain(sv, L, { x: [300, 470], y: 370, size: 36, items: [[490, 7], [70, 1]], ops: [null, '÷ 7'], hl: 1, keep: true, ls: 16 });
    var lN = lab(sv, L, 'مسافت', { size: 15, bg: '#ebfbee', fill: C.green, shadow: false }), lD = lab(sv, L, 'زمان', { size: 15, bg: '#e7f5ff', fill: C.blue, shadow: false });
    var h1 = ch(sv, L, '7 × 7 = 49', { size: 19, stroke: '#ffd43b' }), h2 = ch(sv, L, '7 × 70 = 490', { size: 19, stroke: '#ffd43b' });
    var chk = ch(sv, L, '70 + 70 + 70 + 70 + 70 + 70 + 70 = 490', { size: 16, stroke: '#69db7c' }), ok = K.check(L, .6);
    var qmk = K.qmark(sv, L), bs = K.burst(L, 16);
    var f = { num: W(1, 'مسافت اول'), fs: W(1, 'چهارصد و نود، هفتم'), cut: W(2, 'هفت تکهٔ مساوی'), aD: W(2, 'یک ساعت، یک‌هفتمِ'), h1: W(3, 'هفت هفت‌تا'), h2: W(3, 'هفت هفتادتا'), aN: W(3, 'جواب هفتاد'), walk: W(4, 'در هر ساعت هفتاد'), chk: W(4, 'امتحان') };
    return function (t, P, x) {
      var sh = Q.draw(t, P, x);
      var cu = P(2, f.cut, 1.8); tk.forEach(function (l, j) { op(l, cl(cu * 6 - j)); }); hrs.forEach(function (h, j) { op(h, cl(cu * 7 - j)); });
      pop(hrl, 460, PY + 58, cu * (1 - P(3, 0, .4)));
      var wk = P(4, f.walk, 5.5), pos = wk * 7, mv = wk > 0 && wk < 1;
      at(tt, X1 + 18 - (X1 - X0) * wk, PY - 2 + (mv ? Math.sin(x.clk * 10) * 1 : 0), .9);
      tt.legs.forEach(function (l, j) { l.setAttribute('transform', mv ? 'translate(' + (Math.sin(x.clk * 10 + j * 1.6) * 3).toFixed(1) + ' 0)' : ''); });
      trail.setAttribute('x', (X1 - (X1 - X0) * wk).toFixed(1)); trail.setAttribute('width', ((X1 - X0) * wk).toFixed(1));
      s70.forEach(function (s, j) { var u = cl(pos - j); setT(s, u > 0 ? String(roll(0, 70, u)) : ''); });
      var bo = 1 - P(4, f.walk, .4);
      br.set(P(1, 0, .8) * bo, X0, X1, PY - 22, true); pop(brL, 460, PY - 54, P(1, 0, .6) * bo); pop(tL, 460, PY + 62, P(1, 0, .6) * (1 - P(2, f.cut, .4)));
      FC.show(P(1, f.fs, 1), P(1, f.fs + .03, 1), { n: [460, PY - 54], d: [460, PY + 62] });
      pop(lN, 380, 348, P(1, f.num, .6) * (1 - P(2, 0, .4))); pop(lD, 380, 393, P(1, f.num + .15, .6) * (1 - P(2, 0, .4)));
      FC.step(1, P(2, f.aD, 2.4), P(3, f.aN, 2.4));
      wb(h1, 640, 330, P(3, f.h1, 1.4)); wb(h2, 640, 395, P(3, f.h2, 1.6));
      wb(chk, 515, 505, P(4, f.chk, 3)); pop(ok, 715, 470, P(4, f.chk + .3, .6));
      pop(qmk, 380, 300, (x.wait && x.k <= 1 ? 1 : 0) * sh);
      bAt(bs, 470, 370, t, x, 3, f.aN + .1);
    };
  };

  /* ───────── تمرین ۳) گل‌ها ───────── */
  A.flowers = function (sv, cx) {
    var W = Wf(cx), Q = qs(sv, cx, { chips: [['بنفش', 0, W(0, 'بنفش'), '#f3f0ff', C.violet], ['قرمز', 0, W(0, 'قرمز'), '#fff5f5', C.red]], gap: 200 }), L = Q.layer;
    var PUR = [[200, 175], [262, 152], [236, 222], [300, 205]], RED = [[490, 165], [552, 150], [528, 218]];
    var fp = PUR.map(function () { return flower(L, '#845ef7'); }), fr = RED.map(function () { return flower(L, '#f03e3e'); });
    var np = PUR.map(function (q, k) { return badge(L, k + 1, C.violet); }), nr = RED.map(function (q, k) { return badge(L, k + 1, C.red); });
    var cP = lab(sv, L, '4 بنفش', { size: 18, bg: '#f3f0ff', fill: C.violet }), cR = lab(sv, L, '3 قرمز', { size: 18, bg: '#fff5f5', fill: C.red });
    var FC = fchain(sv, L, { x: [380], y: 365, size: 40, items: [[4, 3]], ops: [null], hl: 0 });
    var lP = lab(sv, L, 'بنفش', { size: 15, bg: C.violet, fill: '#fff', shadow: false }), lR = lab(sv, L, 'قرمز', { size: 15, bg: C.red, fill: '#fff', shadow: false });
    var OPT = [[3, 4], [6, 8], [4, 3], [10, 8], [4, 5]], OX = [680, 545, 410, 275, 140];
    var opts = OPT.map(function (v, k) { var c = K.card(sv, L, 112, 66, { fill: '#fff', stroke: '#dee2e6' }); at(frc(c, v[0], v[1], 20), -12, 0); at(badge(c, k + 1, '#868e96'), 36, -18); return c; });
    var ok = K.check(L, .7), x1 = strike(L), x2 = strike(L);
    var sw = lab(sv, L, 'قرمز به بنفش', { size: 17, bg: C.red, fill: '#fff' });
    /* دام ۱: همان ۴/۳ را می‌گیریم و جای صورت و مخرج را عوض می‌کنیم */
    var SX = 660, SY = 250, swg = g(L), sLn = S(swg, 'line', { x1: -24, x2: 24, y1: 0, y2: 0, stroke: C.ink, 'stroke-width': 4, 'stroke-linecap': 'round' });
    var sA = T(swg, 0, 0, '4', { size: 40, ltr: true, w: 900, fill: C.violet }), sB = T(swg, 0, 0, '3', { size: 40, ltr: true, w: 900, fill: C.red });
    var tA = lab(sv, swg, 'بنفش', { size: 15, bg: C.violet, fill: '#fff', shadow: false }), tB = lab(sv, swg, 'قرمز', { size: 15, bg: C.red, fill: '#fff', shadow: false });
    var sArc = K.flow(sv, L, { bend: -.9, col: C.orange, w: 3 }), sArc2 = K.flow(sv, L, { bend: -.9, col: C.orange, w: 3 });
    /* دام ۲: ۶/۸ ← صورت و مخرج هر کدام ÷۲ ← ۳/۴ */
    var VC = vchain(sv, L, 610, 165, 265, [6, 8], [3, 4], '÷ 2', 30), same = ch(sv, L, '= گزینهٔ ۱', { size: 15, stroke: '#ff8787', fill: C.red });
    var qmk = K.qmark(sv, L), bs = K.burst(L, 16);
    var f = { cp: W(1, 'گل‌های بنفش چهار'), cr: W(1, 'گل‌های قرمز سه'), lp: W(2, 'بنفش‌ها در صورت'), lr: W(2, 'قرمزها در مخرج'), fs: W(2, 'چهار سوم'), ok: W(3, 'گزینهٔ سه'),
      o1: W(4, 'گزینهٔ یک'), red3: W(4, 'سه قرمز'), sw: W(4, 'جای صورت'), rb: W(4, 'این نسبت قرمز'), o2: W(5, 'گزینهٔ دو'), dn: W(5, 'شش تقسیم'), dd: W(5, 'هشت تقسیم'), dm: W(5, 'همان دام'), cnt: W(6, 'فقط چهار گل'), o45: W(6, 'ده هشتم') };
    return function (t, P, x) {
      var sh = Q.draw(t, P, x), trap = P(4, 0, .6), fl = 1 - .75 * trap * (1 - P(6, f.cnt, .6));
      fp.forEach(function (c, k) { at(c, PUR[k][0], PUR[k][1] + Math.sin(x.clk * 1.5 + k) * 1.5, .9 * (1 + .12 * P(1, f.cp + k * .03, .3) * (1 - P(1, f.cp + k * .03 + .05, .3)))); op(c, fl); });
      fr.forEach(function (c, k) { at(c, RED[k][0], RED[k][1] + Math.sin(x.clk * 1.5 + k + 2) * 1.5, .9 * (1 + .12 * P(1, f.cr + k * .03, .3) * (1 - P(1, f.cr + k * .03 + .05, .3)))); op(c, fl); });
      np.forEach(function (b, k) { pop(b, PUR[k][0] + 16, PUR[k][1] - 22, P(1, f.cp + k * .03, .4) * fl); });
      nr.forEach(function (b, k) { pop(b, RED[k][0] + 16, RED[k][1] - 22, P(1, f.cr + k * .03, .4) * fl); });
      pop(cP, 250, 300, P(1, f.cp + .14, .6) * (1 - trap)); pop(cR, 520, 300, P(1, f.cr + .12, .6) * (1 - trap));
      FC.show(P(2, f.lp, 1.1), P(2, f.lr, 1.1), { n: [250, 300], d: [520, 300] });
      pop(lP, 450, 340, P(2, f.lp, .6)); pop(lR, 450, 392, P(2, f.lr, .6));
      opts.forEach(function (c, k) { var dim = (k === 3 || k === 4) ? .35 + .65 * (1 - P(6, f.o45, .5)) : 1; pop(c, OX[k], 470, P(1, k * .02, .6) * (1 + .12 * (k === 0 ? P(4, f.o1, .4) * (1 - P(4, f.red3, .4)) : k === 1 ? P(5, f.o2, .4) * (1 - P(5, f.dn, .4)) : 0))); op(c, P(1, k * .02, .6) * dim); });
      pop(ok, 410, 428, P(3, f.ok, .6));
      /* جابه‌جایی */
      var sv1 = P(4, f.o1, .6) * (1 - P(5, 0, .5)), u = eio(P(4, f.sw, 1.4)), ya = lerp(-25, 27, u), yb = lerp(27, -25, u), dx = Math.sin(u * Math.PI) * 34;
      pop(swg, SX, SY, sv1); at(sA, dx, ya + 13); at(sB, -dx, yb + 13); at(tA, 58 + dx, ya); at(tB, 58 - dx, yb);
      sArc.set(sv1 > .5 ? P(4, f.sw, .8) : 0, SX + 30, SY - 30, SX + 30, SY + 30); sArc2.set(sv1 > .5 ? P(4, f.sw, .8) : 0, SX - 30, SY + 30, SX - 30, SY - 30);
      x1.set(P(4, f.sw + .1, .5), 630, 492, 730, 448); pop(sw, 680, 330, P(4, f.rb, .6) * (1 - P(5, 0, .5)));
      /* ساده کردن ۶/۸ */
      var v2 = P(5, f.o2, .6) * (1 - P(6, 0, .5)); VC.fade(v2); VC.show(P(5, f.o2, .6)); VC.step(P(5, f.dn, 2), P(5, f.dd, 2));
      pop(same, 700, 265, P(5, f.dm, .6) * (1 - P(6, 0, .5)));
      x2.set(P(5, f.dm + .1, .5), 495, 492, 595, 448);
      pop(qmk, 380, 360, (x.wait && x.k <= 1 ? 1 : 0) * sh);
      bAt(bs, 410, 470, t, x, 3, f.ok);
    };
  };

  /* ───────── تمرین ۴) ساده کردن ───────── */
  A.simplify = function (sv, cx) {
    var W = Wf(cx), Q = qs(sv, cx, { chips: [['ساده کن', 0, W(0, 'ساده کن'), '#e7f5ff', C.blue], ['تساوی', 0, W(0, 'تساوی'), '#fff4e6', C.orange]], gap: 200 }), L = Q.layer;
    var FR = [[1, [7, 7], [1, null], '÷ 7', 'صورتش', 'مخرجش هم', 'یعنی یک'], [2, [8, 16], [1, 2], '÷ 8', 'هشت تقسیم بر هشت', 'شانزده تقسیم'], [3, [45, 55], [9, 11], '÷ 5', 'چهل و پنج تقسیم', 'پنجاه و پنج تقسیم'], [4, [20, 40], [1, 2], '÷ 20', 'بیست تقسیم', 'چهل تقسیم'], [5, [18, 12], [3, 2], '÷ 6', 'هجده تقسیم', 'دوازده تقسیم']];
    var XS = [660, 535, 410, 285, 160], Y1 = 175, Y2 = 320;
    var V = FR.map(function (r, k) { return { v: vchain(sv, L, XS[k], Y1, Y2, r[1], r[2], r[3], 26), r: r, fn: W(r[0], r[4]), fd: W(r[0], r[5]), fw: r[6] ? W(r[0], r[6]) : 0 }; });
    var rule = lab(sv, L, 'صورت و مخرج، هر دو بر یک عدد', { size: 18, bg: '#e7f5ff', fill: C.blue });
    var hl = [1, 3].map(function (k) { var c = K.rr(L, XS[k] - 30, Y2 - 40, 60, 80, 14, 'none', C.orange, 4); return c; });
    var eq = ch(sv, L, '8/16 = 20/40', { size: 22, stroke: '#ffa94d' }), tn = lab(sv, L, 'تناسب', { size: 18, bg: C.orange, fill: '#fff' });
    var qmk = K.qmark(sv, L), bs = K.burst(L, 16);
    var f = { rule: W(1, 'بر یک عدد مشترک'), same: W(6, 'یک دوم شدند'), eq: W(6, 'پس با هم مساوی'), tn: W(6, 'تناسب می‌گوییم') };
    return function (t, P, x) {
      var sh = Q.draw(t, P, x);
      V.forEach(function (o, k) { o.v.show(P(1, k * .03, .6)); o.v.step(P(o.r[0], o.fn, 2), P(o.r[0], o.fd, 2), o.fw ? P(o.r[0], o.fw, .8) : 0); });
      pop(rule, 380, 455, P(1, f.rule, .6) * (1 - P(6, 0, .5)));
      var ha = P(6, f.same, .6); hl.forEach(function (c) { op(c, ha); });
      wb(eq, 380, 460, P(6, f.eq, 1.8)); pop(tn, 560, 460, P(6, f.tn, .6));
      pop(qmk, 380, 400, (x.wait && x.k <= 1 ? 1 : 0) * sh);
      bAt(bs, 380, 460, t, x, 6, f.tn);
    };
  };

  /* ───────── تمرین ۵) کدام با ۴/۵ مساوی است؟ ───────── */
  A.eq45 = function (sv, cx) {
    var W = Wf(cx), Q = qs(sv, cx, { cs: 22, gap: 150, chips: [['4/5', 0, W(0, 'چهار پنجم'), '#fff9db', '#7a4b00', true], ['28/35', 0, W(0, 'بیست و هشت'), '#fff', C.ink, true], ['24/32', 0, W(0, 'بیست و چهار'), '#fff', C.ink, true], ['48/60', 0, W(0, 'چهل و هشت'), '#fff', C.ink, true], ['16/24', 0, W(0, 'شانزده'), '#fff', C.ink, true]] }), L = Q.layer;
    var tg = K.card(sv, L, 120, 92, { fill: '#fff9db', stroke: '#fab005', sw: 4 }); at(frc(tg, 4, 5, 32, '#7a4b00'), 0, 0);
    var OP = [[[28, 35], [4, 5], '÷ 7', 'بیست و هشت تقسیم', 'می‌شود چهار پنجم', 1, true, 'سی و پنج تقسیم'], [[24, 32], [3, 4], '÷ 8', 'بیست و چهار تقسیم', 'پس مساوی نیست', 2, false, 'سی و دو تقسیم'], [[48, 60], [4, 5], '÷ 12', 'چهل و هشت تقسیم', 'می‌شود چهار پنجم', 3, true, 'شصت تقسیم'], [[16, 24], [2, 3], '÷ 8', 'شانزده تقسیم', 'پس مساوی نیست', 4, false, 'بیست و چهار تقسیم']];
    var OX = [660, 520, 330, 190], Y1 = 245, Y2 = 350;
    var V = OP.map(function (o, k) {
      return { v: vchain(sv, L, OX[k], Y1, Y2, o[0], o[1], o[2], 26), b: badge(L, k + 1, '#868e96'), mk: o[6] ? K.check(L, .7) : cross(L, .8), o: o, fs: W(o[5], o[3]), fd: W(o[5], o[7]), fv: W(o[5], o[4]) };
    });
    var f7 = K.flow(sv, L, { bend: -.3, col: C.orange, w: 3, label: '× 7', ls: 16, lltr: true }), f12 = K.flow(sv, L, { bend: .3, col: C.orange, w: 3, label: '× 12', ls: 16, lltr: true });
    var qmk = K.qmark(sv, L), bs = K.burst(L, 16);
    var f = { m7: W(5, 'در هفت ضرب'), m12: W(5, 'در دوازده ضرب') };
    return function (t, P, x) {
      var sh = Q.draw(t, P, x);
      pop(tg, 425, 150, P(1, 0, .6));
      V.forEach(function (q, k) {
        q.v.show(P(1, .02 + k * .03, .6)); pop(q.b, OX[k] + 44, Y1 - 26, P(1, .02 + k * .03, .6));
        q.v.step(P(q.o[5], q.fs, 2), P(q.o[5], q.fd, 2)); pop(q.mk, OX[k], 470, P(q.o[5], q.fv, .6));
      });
      f7.set(P(5, f.m7, 1.2), 482, 150, 640, 212); f12.set(P(5, f.m12, 1.2), 372, 160, 350, 212);
      pop(qmk, 425, 330, (x.wait && x.k <= 1 ? 1 : 0) * sh);
      bAt(bs, 425, 150, t, x, 5, .1);
    };
  };

  /* ───────── تمرین ۶) مساوی ۷/۵ با صورت ۴۲ و مخرج ۳۵ ───────── */
  A.seven5 = function (sv, cx) {
    var W = Wf(cx), Q = qs(sv, cx, { chips: [['7/5', 0, W(0, 'هفت پنجم'), '#fff9db', '#7a4b00', true], ['صورت 42', 0, W(0, 'صورتش چهل و دو'), '#fff0f6', C.pink], ['مخرج 35', 0, W(0, 'مخرجش سی و پنج'), '#e7f5ff', C.blue]], gap: 200 }), L = Q.layer;
    var FA = fchain(sv, L, { x: [480, 640], y: 260, size: 36, items: [[7, 5], [42, 30]], ops: [null, '× 6'], hl: 1 }), gA = ghostF(L, 640, 260, 36, 42, '؟');
    var FB = fchain(sv, L, { x: [140, 300], y: 260, size: 36, items: [[7, 5], [49, 35]], ops: [null, '× 7'], hl: 1 }), gB = ghostF(L, 300, 260, 36, '؟', 35);
    var div = S(L, 'line', { x1: 390, x2: 390, y1: 130, y2: 420, stroke: '#ced4da', 'stroke-width': 3, 'stroke-dasharray': '8 7' });
    var cA = lab(sv, L, 'الف: صورتش 42', { size: 18, bg: '#fff0f6', fill: C.pink }), cB = lab(sv, L, 'بِ: مخرجش 35', { size: 18, bg: '#e7f5ff', fill: C.blue });
    var mid = frc(L, 7, 5, 30, C.pink), r6 = K.flow(sv, L, { bend: -.25, col: C.blue, w: 3, label: '÷ 6', ls: 16, lltr: true }), r7 = K.flow(sv, L, { bend: .25, col: C.blue, w: 3, label: '÷ 7', ls: 16, lltr: true });
    var qmk = K.qmark(sv, L), bs = K.burst(L, 16);
    var f = { sa: W(1, 'صورتِ هفت باید'), aN: W(1, 'هفت در چند'), aD: W(2, 'مخرج را هم در شش'), sb: W(3, 'مخرجِ پنج باید'), bD: W(3, 'پنج در هفت'), bN: W(3, 'پس صورت را هم در هفت'), r6: W(4, 'بر شش'), r7: W(4, 'بر هفت'), back: W(4, 'هر دو برمی‌گردند') };
    return function (t, P, x) {
      var sh = Q.draw(t, P, x), cOut = 1 - P(4, 0, .5);
      op(div, sh);
      FA.show(P(1, f.sa, 1), P(1, f.sa + .02, 1)); var aN = P(1, f.aN, 2.8), aD = P(2, f.aD, 2.4); FA.step(1, aD, aN);
      op(gA, P(1, f.sa, .6) * (1 - cl((aD - .4) / .2)));
      FB.show(P(3, f.sb, 1), P(3, f.sb + .02, 1)); var bD = P(3, f.bD, 2.4), bN = P(3, f.bN, 2.4); FB.step(1, bD, bN);
      op(gB, P(3, f.sb, .6) * (1 - cl((bN - .4) / .2)));
      pop(cA, 560, 430, P(1, 0, .6) * cOut); pop(cB, 220, 430, P(3, 0, .6) * cOut);
      r6.set(P(4, f.r6, 1.2), 640, 312, 412, 462); r7.set(P(4, f.r7, 1.2), 300, 312, 348, 462);
      pop(mid, 380, 470, P(4, f.back, .7));
      pop(qmk, 380, 330, (x.wait && x.k <= 1 ? 1 : 0) * sh);
      bAt(bs, 380, 470, t, x, 4, f.back + .05);
    };
  };

  /* ───────── تمرین ۷) جاهای خالی ───────── */
  A.blanks = function (sv, cx) {
    var W = Wf(cx), Q = qs(sv, cx, { cs: 17, gap: 180, chips: [['4/3 = ?/12 = 20/?', 0, W(0, 'جاهای خالی'), '#fff9db', '#7a4b00', true], ['?/20 = 9/5', 0, W(0, 'عددهای مناسب'), '#fff0f6', C.pink, true], ['18/24 = 6/?', 0, W(0, 'نسبت‌های مساوی'), '#ebfbee', C.green, true], ['6/5 = ?/15', 0, W(0, 'از سمت راست'), '#e7f5ff', C.blue, true]] }), L = Q.layer;
    var steps = [['جفت کامل را پیدا کن', 'جایی را پیدا کن', 610], ['ببین چند برابر شده', 'ببین چند برابر', 390], ['همان کار را با آن یکی بکن', 'همان کار را', 160]].map(function (s, k) {
      var c = g(L); var cp = lab(sv, c, s[0], { size: 17, bg: '#fff', fill: C.teal, stroke: C.teal }); at(cp, 0, 0); var b = badge(c, k + 1, C.teal); at(b, (cp.__w || 160) / 2 + 2, -18); return { c: c, f: W(1, s[1]), x: s[2] };
    });
    var run = work(sv, L, W, [
      { i: 1, tag: 'قسمت 1', it: [[4, 3], [16, 12]], x: [300, 460], op: '× 4', first: 'd', f0: 'قسمت اول', f1: 'سه در چهار', f2: 'پس صورت را هم', gh: ['؟', 12], res: '4/3 = 16/12' },
      { i: 2, tag: 'قسمت 1', it: [[4, 3], [20, 15]], x: [300, 460], op: '× 5', first: 'n', f0: 'در همین قسمت', f1: 'چهار در پنج', f2: 'پس مخرج را هم', gh: [20, '؟'], res: '4/3 = 20/15' },
      { i: 3, tag: 'قسمت 2', it: [[9, 5], [36, 20]], x: [460, 300], op: '× 4', first: 'd', f0: 'قسمت دوم', f1: 'پنج در چهار', f2: 'پس نُه را هم', gh: ['؟', 20], res: '36/20 = 9/5' },
      { i: 4, tag: 'قسمت 3', it: [[18, 24], [6, 8]], x: [300, 460], op: '÷ 3', first: 'n', f0: 'قسمت سوم', f1: 'هجده تقسیم بر سه', f2: 'پس بیست و چهار', gh: [6, '؟'], res: '18/24 = 6/8' },
      { i: 5, tag: 'قسمت 4', it: [[6, 5], [18, 15]], x: [300, 460], op: '× 3', first: 'd', f0: 'قسمت چهارم', f1: 'پنج در سه', f2: 'پس شش در سه', gh: ['؟', 15], res: '6/5 = 18/15' }], { y: 270, slots: [660, 525, 390, 255, 120], ry: 472 });
    var rule = lab(sv, L, 'ضرب یا تقسیمِ صورت و مخرج در یک عدد، نسبت را عوض نمی‌کند', { size: 17, bg: C.teal, fill: '#fff' });
    var qmk = K.qmark(sv, L), bs = K.burst(L, 16);
    var f = { p1: W(1, 'قسمت اول'), rule: W(5, 'یادت باشد') };
    return function (t, P, x) {
      var sh = Q.draw(t, P, x), sOut = 1 - P(1, f.p1, .5);
      steps.forEach(function (s) { pop(s.c, s.x, 270, P(1, s.f, .6) * sOut); });
      run(t, P, x);
      pop(rule, 380, 412, P(5, f.rule, .6));
      pop(qmk, 380, 330, (x.wait && x.k <= 1 ? 1 : 0) * sh);
      bAt(bs, 380, 412, t, x, 5, f.rule + .1);
    };
  };

  /* ───────── تمرین ۸) کدام جفت‌ها تناسب می‌سازند؟ ───────── */
  A.pairs = function (sv, cx) {
    var W = Wf(cx), Q = qs(sv, cx, { cs: 22, gap: 220, chips: [['4/6 ، 8/12', 0, W(0, 'یک: چهار'), '#f3f0ff', C.violet, true], ['18/15 ، 24/30', 0, W(0, 'دو: هجده'), '#f4fce3', '#5c940d', true], ['28/12 ، 42/18', 0, W(0, 'سه: بیست'), '#fff4e6', '#d9480f', true]] }), L = Q.layer;
    var PR = [{ i: 1, A: [[4, 6], [2, 3]], oa: '÷ 2', fa: 'چهار ششم بر دو', B: [[8, 12], [2, 3]], ob: '÷ 4', fb: 'هشت دوازدهم بر چهار', eq: true, fs: 'آن هم دو سوم', f0: 'قسمت یک', ra: '4/6 = 2/3', rb: '8/12 = 2/3' },
      { i: 2, A: [[18, 15], [6, 5]], oa: '÷ 3', fa: 'هجده پانزدهم بر سه', B: [[24, 30], [4, 5]], ob: '÷ 6', fb: 'بیست و چهار سی‌اُم بر شش', eq: false, fs: 'فرق دارند', f0: 'قسمت دو', ra: '18/15 = 6/5', rb: '24/30 = 4/5' },
      { i: 3, A: [[28, 12], [7, 3]], oa: '÷ 4', fa: 'بیست و هشت دوازدهم بر چهار', B: [[42, 18], [7, 3]], ob: '÷ 6', fb: 'چهل و دو هجدهم بر شش', eq: true, fs: 'آن هم هفت سوم', f0: 'قسمت سه', ra: '28/12 = 7/3', rb: '42/18 = 7/3' }];
    var Y = 235, RY = [365, 420, 475];
    var it = PR.map(function (p, k) {
      var sg = g(L); S(sg, 'circle', { r: 22, fill: p.eq ? C.green : C.red }); T(sg, 0, 1, p.eq ? '=' : '≠', { size: 30, ltr: true, raw: true, w: 900, fill: '#fff' });
      var ss = g(L); S(ss, 'circle', { r: 15, fill: p.eq ? C.green : C.red }); T(ss, 0, 1, p.eq ? '=' : '≠', { size: 21, ltr: true, raw: true, w: 900, fill: '#fff' });
      return { p: p, fa: fchain(sv, L, { x: [610, 495], y: Y, size: 30, items: p.A, ops: [null, p.oa], hl: 1 }), fb: fchain(sv, L, { x: [150, 265], y: Y, size: 30, items: p.B, ops: [null, p.ob], hl: 1 }),
        sg: sg, ss: ss, tag: lab(sv, L, 'قسمت ' + (k + 1), { size: 18, bg: C.teal, fill: '#fff' }), ra: ch(sv, L, p.ra, { size: 17, stroke: '#ced4da' }), rb: ch(sv, L, p.rb, { size: 17, stroke: '#ced4da' }), bd: badge(L, k + 1, C.teal),
        f0: W(p.i, p.f0), fa0: W(p.i, p.fa), fb0: W(p.i, p.fb), fs: W(p.i, p.fs) };
    });
    var rule = lab(sv, L, 'هر دو را ساده کن، بعد با هم مقایسه کن', { size: 18, bg: '#fff9db', fill: '#7a4b00' });
    var st2 = strike(L), tn = [lab(sv, L, 'تناسب', { size: 15, bg: C.green, fill: '#fff' }), lab(sv, L, 'تناسب', { size: 15, bg: C.green, fill: '#fff' })];
    var qmk = K.qmark(sv, L), bs = K.burst(L, 16);
    var f = { y1: W(4, 'قسمت یک و قسمت سه'), y3: W(4, 'تناسب می‌سازند'), no: W(4, 'اما در قسمت دو') };
    return function (t, P, x) {
      var sh = Q.draw(t, P, x);
      pop(rule, 380, 125, P(1, 0, .6) * (1 - P(1, it[0].f0, .4)));
      it.forEach(function (q, k) {
        var p = q.p, vis = P(p.i, q.f0, .6) * (k < 2 ? 1 - P(p.i + 1, 0, .5) : 1 - P(4, 0, .5));
        q.fa.fade(vis); q.fb.fade(vis); pop(q.tag, 380, 125, vis);
        q.fa.show(P(p.i, q.f0, .8), P(p.i, q.f0 + .01, .8)); var a = P(p.i, q.fa0, 2.2); q.fa.step(1, a, a);
        q.fb.show(P(p.i, q.f0 + .02, .8), P(p.i, q.f0 + .03, .8)); var b = P(p.i, q.fb0, 2.2); q.fb.step(1, b, b);
        pop(q.sg, 380, Y, P(p.i, q.fs, .6) * vis);
        var r = P(p.i, 1, 1.2); pop(q.bd, 700, RY[k], cl(r * 4)); wb(q.ra, 545, RY[k], r); wb(q.rb, 215, RY[k], r); pop(q.ss, 380, RY[k], cl((r - .5) * 3));
      });
      st2.set(P(4, f.no, .6), 120, RY[1], 640, RY[1]);
      pop(tn[0], 60, RY[0], P(4, f.y1, .6)); pop(tn[1], 60, RY[2], P(4, f.y3, .6));
      pop(qmk, 380, 300, (x.wait && x.k <= 1 ? 1 : 0) * sh);
      bAt(bs, 380, RY[0], t, x, 4, f.y1);
    };
  };

  /* ───────── تمرین ۹) کامل کردن تناسب ───────── */
  A.complete = function (sv, cx) {
    var W = Wf(cx), Q = qs(sv, cx, { cs: 21, gap: 165, chips: [['?/21 = 2/7', 0, W(0, 'جای خالی'), '#fff4e6', '#d9480f', true], ['2/? = 8/12', 0, W(0, 'عددی مناسب'), '#fff0f6', C.pink, true], ['6/7 = 42/?', 0, W(0, 'بنویس'), '#e7f5ff', C.blue, true], ['36/24 = ?/2', 0, W(0, 'تناسب به دست'), '#ebfbee', C.green, true]] }), L = Q.layer;
    var run = work(sv, L, W, [
      { i: 1, tag: 'قسمت 1', it: [[2, 7], [6, 21]], x: [460, 300], op: '× 3', first: 'd', f0: 'قسمت اول', f1: 'هفت در سه', f2: 'پس دو در سه', gh: ['؟', 21], res: '6/21 = 2/7' },
      { i: 2, tag: 'قسمت 2', it: [[8, 12], [2, 3]], x: [460, 300], op: '÷ 4', first: 'n', f0: 'قسمت دوم', f1: 'هشت تقسیم بر چهار', f2: 'پس دوازده را هم', gh: [2, '؟'], res: '2/3 = 8/12' },
      { i: 3, tag: 'قسمت 3', it: [[6, 7], [42, 49]], x: [300, 460], op: '× 7', first: 'n', f0: 'قسمت سوم', f1: 'شش در هفت', f2: 'پس هفت در هفت', gh: [42, '؟'], res: '6/7 = 42/49' },
      { i: 4, tag: 'قسمت 4', it: [[36, 24], [3, 2]], x: [300, 460], op: '÷ 12', first: 'd', f0: 'قسمت چهارم', f1: 'بیست و چهار تقسیم بر دوازده', f2: 'پس سی و شش', gh: ['؟', 2], res: '36/24 = 3/2' }], { y: 270, slots: [620, 470, 320, 170], ry: 472 });
    var qmk = K.qmark(sv, L), bs = K.burst(L, 16);
    return function (t, P, x) {
      var sh = Q.draw(t, P, x);
      run(t, P, x);
      pop(qmk, 380, 330, (x.wait && x.k <= 1 ? 1 : 0) * sh);
      bAt(bs, 460, 248, t, x, 4, .95);
    };
  };

  /* ───────── تمرین ۱۰) مصرف آب خسرو و فرهاد ───────── */
  A.water = function (sv, cx) {
    var W = Wf(cx), Q = qs(sv, cx, { chips: [['نسبت 3 به 5', 0, W(0, 'سه به پنج'), '#fff4e6', C.orange], ['فرهاد 8 لیتر بیشتر', 0, W(0, 'هشت لیتر'), '#e7f5ff', C.blue]], gap: 240 }), L = Q.layer;
    var PW = 84, XR = 650, YK = 170, YF = 250;
    var bk = bar(sv, L, XR - 3 * PW, YK, 3 * PW, 46, 3, { ls: 20, lc: C.blue }), bf = bar(sv, L, XR - 5 * PW, YF, 5 * PW, 46, 5, { ls: 20, lc: C.blue });
    var nk = lab(sv, L, 'خسرو', { size: 17, bg: '#e7f5ff', fill: C.blue }), nf = lab(sv, L, 'فرهاد', { size: 17, bg: '#e7f5ff', fill: C.blue });
    var dl = S(L, 'line', { x1: XR - 3 * PW, x2: XR - 3 * PW, y1: YK - 30, y2: YF + 30, stroke: '#e67700', 'stroke-width': 3, 'stroke-dasharray': '6 5' });
    var d2 = ch(sv, L, '5 − 3 = 2', { size: 18, stroke: '#ffa94d' }), dlab = lab(sv, L, '2 قسمت اضافه', { size: 15, bg: '#fff4e6', fill: '#e67700', shadow: false });
    var brc = brace(L, '#e67700'), b8 = lab(sv, L, '8 لیتر', { size: 17, bg: '#e67700', fill: '#fff' });
    var c4 = ch(sv, L, '8 ÷ 2 = 4', { size: 20, stroke: '#74c0fc' }), c4l = lab(sv, L, 'لیتر در هر قسمت', { size: 15, bg: '#e7f5ff', fill: C.blue, shadow: false });
    var rows = [['خسرو', '3 × 4 = 12', 385], ['فرهاد', '5 × 4 = 20', 440]].map(function (r) { return { n: lab(sv, L, r[0], { size: 17, bg: '#fff', fill: C.ink, stroke: '#ced4da' }), m: ch(sv, L, r[1], { size: 20, bg: '#fff', fill: C.pink, stroke: '#f783ac' }), u: lab(sv, L, 'لیتر', { size: 16, bg: '#fff0f6', fill: C.pink, shadow: false }), y: r[2] }; });
    var diff = ch(sv, L, '20 − 12 = 8', { size: 19, stroke: '#69db7c' }), FC = fchain(sv, L, { x: [90, 190], y: 410, size: 20, items: [[12, 20], [3, 5]], ops: [null, '÷ 4'], hl: 1, keep: true, ls: 12 }), ok = K.check(L, .65);
    var qmk = K.qmark(sv, L), bs = K.burst(L, 16);
    var f = { k: W(1, 'سهم خسرو سه قسمت'), fh: W(1, 'سهم فرهاد پنج قسمت'), more: W(2, 'دو قسمت بیشتر'), l8: W(2, 'هشت لیتر بیشتر'), ex: W(2, 'همین دو قسمتِ اضافه'), c4: W(3, 'هشت تقسیم بر دو'), all: W(3, 'در همهٔ خانه‌ها'),
      r1: W(4, 'سه چهارتا'), r2: W(4, 'پنج چهارتا'), df: W(5, 'بیست منهای دوازده'), fs: W(5, 'دوازده بیستم'), st: W(5, 'بر چهار'), sn: W(5, 'دوازده تقسیم'), sd: W(5, 'بیست تقسیم'), ok: W(5, 'هر دو شرط') };
    return function (t, P, x) {
      var sh = Q.draw(t, P, x);
      var ak = P(1, f.k, 1.4), af = P(1, f.fh, 1.8), ex = P(2, f.more, .6), wv = Math.sin(x.clk * 3) * .5 + .5;
      op(bk, cl(ak * 4)); op(bf, cl(af * 4));
      bk.parts.forEach(function (p, i) { fillc(p, ak * 3 > i ? '#a5d8ff' : '#f1f3f5'); });
      bf.parts.forEach(function (p, i) { fillc(p, af * 5 > i ? (i >= 3 && ex > 0 ? (wv > .5 ? '#ffc078' : '#ffa94d') : '#74c0fc') : '#f1f3f5'); });
      pop(nk, 705, YK, cl(ak * 4)); pop(nf, 705, YF, cl(af * 4));
      op(dl, ex * (1 - P(4, 0, .4))); wb(d2, 300, YK, P(2, f.more, 1.4), 1 - P(3, 0, .4)); pop(dlab, 300, YK + 34, P(2, f.more + .05, .6) * (1 - P(3, 0, .4)));
      var b = P(2, f.l8, .8); brc.set(b, bf.edge(3), bf.edge(5), YF + 30, false); pop(b8, (bf.edge(3) + bf.edge(5)) / 2, YF + 62, b);
      wb(c4, 495, 330, P(3, f.c4, 1.6), 1 - P(4, 0, .4)); pop(c4l, 665, 330, P(3, f.c4 + .1, .6) * (1 - P(4, 0, .4)));
      var al = P(3, f.all, 1.6);
      bk.labs.forEach(function (l, i) { setT(l, cl(al * 8 - i) > 0 ? '4' : ''); }); bf.labs.forEach(function (l, i) { setT(l, cl(al * 8 - i - 3) > 0 ? '4' : ''); });
      rows.forEach(function (r, k) { var a = P(4, k ? f.r2 : f.r1, 1.8); pop(r.n, 640, r.y, cl(a * 4)); wb(r.m, 470, r.y, a); pop(r.u, 360, r.y, cl((a - .7) * 4)); });
      wb(diff, 540, 497, P(5, f.df, 1.6));
      FC.show(P(5, f.fs, .9), P(5, f.fs + .02, .9)); FC.step(1, P(5, f.sd, 2), P(5, f.sn, 2));
      pop(ok, 668, 497, P(5, f.ok, .6));
      pop(qmk, 380, 340, (x.wait && x.k <= 1 ? 1 : 0) * sh);
      bAt(bs, 470, 412, t, x, 4, .95);
    };
  };

  /* ───────── تمرین ۱۱) کتاب‌های ریاضی قفسه ───────── */
  A.shelf = function (sv, cx) {
    var W = Wf(cx), Q = qs(sv, cx, { chips: [['80 کتاب', 0, W(0, 'هشتاد کتابی'), '#f1f3f5', C.ink], ['20 کتاب ریاضی', 0, W(0, 'بیست کتاب ریاضی'), '#fff0f6', C.pink]], gap: 220 }), L = Q.layer;
    var PAL = ['#4dabf7', '#69db7c', '#ffd43b', '#b197fc', '#ffa94d', '#63e6be', '#a5d8ff', '#d8f5a2'], bk = [], i;
    var plank = K.rr(L, 96, 214, 616, 12, 4, '#a9744f');
    for (i = 0; i < 80; i++) { var h = 42 + (i * 37) % 17; bk.push(K.rr(L, 0, 214 - h, 5.6, h, 1.5, i < 20 ? (i % 2 ? '#c2255c' : '#f06595') : PAL[(i * 5) % 8])); bk[i].h = h; }
    var gl = [0, 1, 2, 3].map(function () { return lab(sv, L, '20 کتاب', { size: 14, bg: '#fff', fill: C.ink, stroke: '#ced4da', shadow: false }); });
    var bm = brace(L, C.pink), mt = lab(sv, L, 'ریاضی', { size: 15, bg: C.pink, fill: '#fff', shadow: false });
    var one = lab(sv, L, '1 دسته از 4 دسته', { size: 17, bg: '#fff0f6', fill: C.pink });
    var FC = fchain(sv, L, { x: [230, 370, 510], y: 380, size: 32, items: [[20, 80], [1, 4], [25, 100]], ops: [null, '÷ 20', '× 25'], hl: 2, keep: true, ls: 14 });
    var p25 = flyChip(sv, L, '25%', { size: 30 }), G1 = grid(L, 610, 412, 10, 10, 8, { gap: 1, rx: 1 }), gl2 = lab(sv, L, '25 از 100', { size: 14, bg: C.pink, fill: '#fff', shadow: false });
    var qmk = K.qmark(sv, L), bs = K.burst(L, 16);
    var f = { fs: W(1, 'بیست هشتادم'), grp: W(2, 'بیست تا بیست تا'), four: W(2, 'چهار دسته'), one: W(2, 'درست یک دسته'), s1: W(2, 'بر بیست ساده'), s1n: W(2, 'بیست تقسیم بر بیست'), s1d: W(2, 'هشتاد تقسیم'), s2d: W(3, 'چهار در بیست و پنج'), s2n: W(3, 'پس یک را هم'), pc: W(4, 'بیست و پنج درصد'), gr: W(4, 'اگر قفسه صد') };
    function bx(j, sp) { var k = Math.floor(j / 20); return 700 - j * 6.5 - k * 24 * sp; }
    function gcx(k, sp) { return (bx(k * 20, sp) + bx(k * 20 + 19, sp)) / 2 + 2.8; }
    return function (t, P, x) {
      var sh = Q.draw(t, P, x);
      var sp = P(2, f.grp, 1.4), on = P(2, f.one, .5), pul = on > 0 ? .5 + .5 * Math.sin(x.clk * 6) : 0;
      bk.forEach(function (b, j) { b.setAttribute('x', bx(j, sp).toFixed(1)); var lift = j < 20 ? on * 8 * pul : 0; b.setAttribute('y', (214 - b.h - lift).toFixed(1)); });
      gl.forEach(function (c, k) { pop(c, gcx(k, sp), 244, P(2, f.four + k * .02, .5)); });
      bm.set(on, bx(19, sp), bx(0, sp) + 6, 152, true); pop(mt, gcx(0, sp), 128, on);
      pop(one, 600, 285, on * (1 - P(3, 0, .5)));
      FC.show(P(1, f.fs, 1), P(1, f.fs + .04, 1), { n: [gcx(0, 0), 150], d: [400, 230] });
      FC.step(1, P(2, f.s1d, 2.2), P(2, f.s1n, 2.2)); FC.step(2, P(3, f.s2d, 2.4), P(3, f.s2n, 2.4));
      p25.set(P(4, f.pc, 1), 510, FC.yN, 640, 380, 50);
      var ga = P(4, f.gr, 1.6); op(G1, cl(ga * 4)); G1.cells.forEach(function (c, j) { var r = Math.floor(j / 10), q = 9 - j % 10; fillc(c, r * 10 + q < 25 * ga ? C.pink : '#f1f3f5'); });
      pop(gl2, 650, 505, cl((ga - .8) * 5));
      pop(qmk, 380, 320, (x.wait && x.k <= 1 ? 1 : 0) * sh);
      bAt(bs, 640, 380, t, x, 4, f.pc + .08);
    };
  };

  /* ───────── تمرین ۱۲) محلول ۶۰٪ آب ───────── */
  A.solution = function (sv, cx) {
    var W = Wf(cx), Q = qs(sv, cx, { chips: [['60% آب', 0, W(0, 'شصت درصد'), '#e7f5ff', C.blue], ['25 لیتر محلول', 0, W(0, 'بیست و پنج لیتر'), '#f1f3f5', C.ink]], gap: 230 }), L = Q.layer;
    var BX = 170, BW = 160, BT = 160, LH = 56, bk = g(L), lay = [], i;
    for (i = 0; i < 5; i++) lay.push(K.rr(bk, BX + 4, BT + (4 - i) * LH + 2, BW - 8, LH - 4, 6, '#f1f3f5'));
    var dv = []; for (i = 1; i < 5; i++) dv.push(S(bk, 'line', { x1: BX, x2: BX + BW, y1: BT + i * LH, y2: BT + i * LH, stroke: '#868e96', 'stroke-width': 2, 'stroke-dasharray': '6 5' }));
    S(bk, 'path', { d: 'M' + (BX - 8) + ' ' + (BT - 14) + ' L' + BX + ' ' + (BT - 4) + ' L' + BX + ' ' + (BT + 5 * LH) + ' Q' + BX + ' ' + (BT + 5 * LH + 10) + ' ' + (BX + 10) + ' ' + (BT + 5 * LH + 10) + ' L' + (BX + BW - 10) + ' ' + (BT + 5 * LH + 10) + ' Q' + (BX + BW) + ' ' + (BT + 5 * LH + 10) + ' ' + (BX + BW) + ' ' + (BT + 5 * LH) + ' L' + (BX + BW) + ' ' + (BT - 4), fill: 'none', stroke: '#495057', 'stroke-width': 4, 'stroke-linejoin': 'round' });
    var pc = [], lt = []; for (i = 0; i < 5; i++) { pc.push(T(bk, BX + BW + 34, BT + (4.5 - i) * LH, '20%', { size: 17, ltr: true, w: 900, fill: C.violet })); lt.push(T(bk, BX - 40, BT + (4.5 - i) * LH, '5 لیتر', { size: 15, w: 900, fill: C.ink })); }
    var wt = T(bk, BX + BW / 2, BT + 3.5 * LH, 'آب', { size: 26, w: 900, fill: '#fff' }), ot = T(bk, BX + BW / 2, BT + LH, 'مادهٔ دیگر', { size: 17, w: 900, fill: '#7a4b00' });
    var tl = lab(sv, L, 'کل محلول: 25 لیتر', { size: 17, bg: '#f1f3f5', fill: C.ink });
    var c1 = ch(sv, L, '100% ÷ 5 = 20%', { size: 19, stroke: '#b197fc' }), c2 = ch(sv, L, '25 ÷ 5 = 5', { size: 19, stroke: '#ced4da' }), c2l = lab(sv, L, 'لیتر در هر قسمت', { size: 15, bg: '#f1f3f5', fill: C.ink, shadow: false });
    var c3 = ch(sv, L, '60% = 3 × 20%', { size: 19, stroke: '#74c0fc' }), c4 = ch(sv, L, '3 × 5 = 15', { size: 20, bg: '#e7f5ff', fill: C.blue, stroke: '#74c0fc' }), c4l = lab(sv, L, 'لیتر آب', { size: 15, bg: C.blue, fill: '#fff', shadow: false });
    var c5 = ch(sv, L, '15 + 10 = 25', { size: 19, stroke: '#69db7c' }), c5l = lab(sv, L, '10 لیتر یعنی 40%', { size: 15, bg: '#fff9db', fill: '#7a4b00', shadow: false }), ok = K.check(L, .65);
    var qmk = K.qmark(sv, L), bs = K.burst(L, 16);
    var f = { tot: W(1, 'بیست و پنج لیتر است'), cut: W(1, 'پنج قسمت مساوی'), c1: W(1, 'صد تقسیم بر پنج'), pc: W(1, 'هر قسمت بیست درصد'), c2: W(2, 'بیست و پنج لیتر تقسیم'), lt: W(2, 'پنج، پنج لیتر'), c3: W(3, 'سه تا بیست درصد'), wat: W(3, 'سه قسمت آب'), c4: W(3, 'سه پنج‌تا'),
      oth: W(4, 'ده لیترِ دیگر'), c5: W(4, 'پانزده و ده'), ok: W(4, 'درست است') };
    return function (t, P, x) {
      var sh = Q.draw(t, P, x);
      pop(tl, 250, 128, P(1, f.tot, .6));
      var cu = P(1, f.cut, 1.2); dv.forEach(function (l, j) { op(l, cl(cu * 4 - j)); });
      var pa = P(1, f.pc, 1.2); pc.forEach(function (p, j) { op(p, cl(pa * 5 - j)); });
      var la = P(2, f.lt, 1.2); lt.forEach(function (p, j) { op(p, cl(la * 5 - j)); });
      var wa = P(3, f.wat, 2), oa = P(4, f.oth, 1.2), wv = Math.sin(x.clk * 3);
      lay.forEach(function (l, j) { fillc(l, j < 3 ? (wa * 3 > j ? (wv > 0 ? '#4dabf7' : '#339af0') : '#f1f3f5') : (oa * 2 > j - 3 ? '#ffe066' : '#f1f3f5')); });
      op(wt, cl(wa * 3 - 2)); op(ot, oa);
      wb(c1, 560, 175, P(1, f.c1, 1.8)); wb(c2, 540, 245, P(2, f.c2, 1.6)); pop(c2l, 680, 245, P(2, f.lt, .6));
      wb(c3, 560, 315, P(3, f.c3, 1.6)); wb(c4, 540, 385, P(3, f.c4, 1.6)); pop(c4l, 670, 385, P(3, f.c4 + .1, .6));
      wb(c5, 520, 460, P(4, f.c5, 1.6)); pop(c5l, 520, 500, P(4, f.oth, .6)); pop(ok, 660, 460, P(4, f.ok, .6));
      pop(qmk, 450, 330, (x.wait && x.k <= 1 ? 1 : 0) * sh);
      bAt(bs, 580, 385, t, x, 3, f.c4 + .15);
    };
  };

  /* ───────── تمرین ۱۳) ۸۰٪ یک عدد = ۲۰ ───────── */
  A.number = function (sv, cx) {
    var W = Wf(cx), Q = qs(sv, cx, { chips: [['80% = 20', 0, W(0, 'هشتاد درصدِ'), '#fff4e6', C.orange, true], ['عدد = ؟', 0, W(0, 'آن عدد'), '#f1f3f5', C.ink]], gap: 220 }), L = Q.layer;
    var BR = bar(sv, L, 180, 250, 480, 60, 5, { ls: 24, lc: C.pink });
    var pc = [0, 1, 2, 3, 4].map(function (k) { return T(L, BR.cx(k), 205, '20%', { size: 17, ltr: true, w: 900, fill: C.violet }); });
    var bt = brace(L, C.orange), b80 = ch(sv, L, '80% = 20', { size: 19, bg: C.orange, fill: '#fff' });
    var c1 = ch(sv, L, '20 ÷ 4 = 5', { size: 20, stroke: '#ffa94d' }), c1l = lab(sv, L, 'هر قسمت', { size: 15, bg: '#fff4e6', fill: '#e67700', shadow: false });
    var bb = brace(L, C.pink), c2 = ch(sv, L, '5 × 5 = 25', { size: 21, bg: '#fff0f6', fill: C.pink, stroke: '#f783ac' }), c2l = lab(sv, L, 'کل عدد', { size: 15, bg: C.pink, fill: '#fff', shadow: false });
    var c3 = ch(sv, L, '4 × 5 = 20', { size: 19, stroke: '#69db7c' }), c3l = lab(sv, L, '80% از 25', { size: 16, bg: '#ebfbee', fill: C.green }), ok = K.check(L, .65);
    var qmk = K.qmark(sv, L), bs = K.burst(L, 16);
    var f = { bar: W(1, 'نوار پنج‌قسمتی'), pc: W(1, 'هر قسمت بیست درصد'), four: W(1, 'چهار قسمت از'), sum: W(2, 'روی هم بیست'), c1: W(2, 'بیست تقسیم بر چهار'), five: W(2, 'یعنی پنج'), all: W(3, 'کل عدد'), c2: W(3, 'پنج پنج‌تا'), c3: W(4, 'چهار تا پنج'), ok: W(4, 'درست است') };
    return function (t, P, x) {
      var sh = Q.draw(t, P, x);
      var ba = P(1, f.bar, .8), fo = P(1, f.four, 1.2), wv = .5 + .5 * Math.sin(x.clk * 4);
      op(BR, ba);
      BR.parts.forEach(function (p, k) { fillc(p, k < 4 && fo * 4 > k ? (P(2, f.sum, .3) > 0 && P(3, 0, .3) < 1 && wv > .5 ? '#ffc078' : '#ffd8a8') : (k === 4 && P(3, f.all, .6) > 0 ? '#fcc2d7' : '#f1f3f5')); });
      var pa = P(1, f.pc, 1.2); pc.forEach(function (p, k) { op(p, cl(pa * 5 - k)); });
      bt.set(P(1, f.four + .05, .8), BR.edge(4), BR.edge(0), 186, true); pop(b80, (BR.edge(4) + BR.edge(0)) / 2, 152, P(1, f.four + .08, .6));
      wb(c1, 240, 345, P(2, f.c1, 1.6)); pop(c1l, 240, 385, P(2, f.five, .6));
      var fv = P(2, f.five, 1.4), al = P(3, f.all, 1);
      BR.labs.forEach(function (l, k) { var u = k < 4 ? cl(fv * 5 - k) : al; setT(l, u > 0 ? '5' : ''); });
      bb.set(al, BR.edge(5), BR.edge(0), 286, false); wb(c2, 540, 345, P(3, f.c2, 1.6)); pop(c2l, 540, 385, P(3, f.c2 + .1, .6));
      pop(c3l, 260, 455, P(4, f.c3 - .1, .6)); wb(c3, 450, 455, P(4, f.c3, 1.6)); pop(ok, 580, 455, P(4, f.ok, .6));
      pop(qmk, 380, 360, (x.wait && x.k <= 1 ? 1 : 0) * sh);
      bAt(bs, 575, 345, t, x, 3, f.c2 + .15);
    };
  };

  /* ───────── معما و سرگرمی: گندم دیم ───────── */
  A.wheat = function (sv, cx) {
    var W = Wf(cx), Q = qs(sv, cx, { until: 1, chips: [['10% دیم', 0, W(0, 'ده درصد'), '#ebfbee', C.green], ['30% از دیم: گندم', 1, W(1, 'سی درصد'), '#fff3bf', '#7a4b00']], gap: 240 }), L = Q.layer;
    var G1 = grid(L, 60, 140, 10, 10, 28), dl = lab(sv, L, 'دیم: 10 از 100', { size: 17, bg: '#ebfbee', fill: C.green });
    var ZG = grid(L, 420, 196, 10, 1, 30), zf = K.flow(sv, L, { bend: -.3, col: C.green, w: 3 }), zl = lab(sv, L, '10 قسمتِ دیم', { size: 15, bg: C.green, fill: '#fff', shadow: false });
    var o1 = lab(sv, L, 'ده درصدِ 10 قسمت: 1 قسمت', { size: 16, bg: '#fff9db', fill: '#7a4b00' }), o3 = ch(sv, L, '3 × 1 = 3', { size: 20, bg: '#fff3bf', fill: '#7a4b00', stroke: '#fab005' }), o3l = lab(sv, L, 'قسمت گندم', { size: 15, bg: '#fab005', fill: '#fff', shadow: false });
    var FC = fchain(sv, L, { x: [520], y: 420, size: 30, items: [[3, 100]], ops: [null], hl: 0 }), p3 = flyChip(sv, L, '3%', { size: 30 });
    var wr = ch(sv, L, '30%', { size: 22, bg: '#fff5f5', fill: C.red }), ws = strike(L), wl = lab(sv, L, 'نه سی درصدِ همه', { size: 15, bg: '#fff5f5', fill: C.red, shadow: false });
    var qmk = K.qmark(sv, L), bs = K.burst(L, 16);
    var f = { grid: W(2, 'صد قسمت مساوی'), dim: W(2, 'ده قسمت از'), z: W(3, 'سی درصدِ این ده'), one: W(3, 'یک قسمت است'), three: W(3, 'سه قسمت است'), fs: W(4, 'سه قسمت گندم'), pc: W(4, 'یعنی سه درصد'), no: W(4, 'سی درصد نیست') };
    return function (t, P, x) {
      var sh = Q.draw(t, P, x);
      var gA = P(2, f.grid, 1), dm = P(2, f.dim, 1.4), on = P(3, f.one, .5), th = P(3, f.three, 1.2), wv = .5 + .5 * Math.sin(x.clk * 5);
      op(G1, gA);
      for (var i = 0; i < 100; i++) { var el = G1.rtl(i); fillc(el, i < 10 ? (i < 3 && th * 3 > i ? '#fab005' : dm * 10 > i ? '#8ce99a' : '#f1f3f5') : '#f1f3f5'); op(el, cl(gA * 3 - (i % 10 + Math.floor(i / 10)) / 9)); }
      pop(dl, 200, 448, P(2, f.dim + .1, .6));
      var za = P(3, f.z, .8); zf.set(za, 345, 152, 412, 205); op(ZG, za); pop(zl, 570, 168, za);
      ZG.cells.forEach(function (c, j) { var k = 9 - j; fillc(c, k === 0 && on > 0 && th <= 0 ? (wv > .5 ? '#ffe066' : '#fab005') : (th * 3 > k ? '#fab005' : '#8ce99a')); });
      pop(o1, 570, 270, on); wb(o3, 520, 325, th); pop(o3l, 650, 325, cl((th - .6) * 3));
      FC.show(P(4, f.fs, 1), P(4, f.fs + .04, 1), { n: [650, 325], d: [200, 448] });
      p3.set(P(4, f.pc, 1), 520, FC.yN, 640, 420, 50);
      pop(wr, 600, 490, P(4, f.no - .02, .5)); ws.set(P(4, f.no + .05, .5), 572, 502, 628, 478); pop(wl, 440, 490, P(4, f.no + .1, .6));
      pop(qmk, 380, 330, (x.wait && x.k <= 2 ? 1 : 0) * sh);
      bAt(bs, 640, 420, t, x, 4, f.pc + .05);
    };
  };

  /* ───────── جمع‌بندی ───────── */
  function arcs(fc, k, a) { var q = fc.F[k]; if (q.aT && a < 1) op(q.aT.g, Math.min(a, +q.aT.g.getAttribute('opacity') || 0)); if (q.aB && a < 1) op(q.aB.g, Math.min(a, +q.aB.g.getAttribute('opacity') || 0)); }
  A.summary = function (sv, cx) {
    var W = Wf(cx), bd = K.board(sv, { c1: '#fffdf5', c2: '#eef7f3' });
    var rows = [['#e7f5ff', C.blue, 84, 150], ['#fff4e6', C.orange, 236, 126], ['#f3f0ff', C.violet, 378, 126]].map(function (r, i) {
      var c = K.card(sv, sv, 716, r[3], { fill: r[0], stroke: r[1] });
      var n = g(c); S(n, 'circle', { cx: 318, cy: 0, r: 22, fill: r[1] }); T(n, 318, 2, String(i + 1), { size: 24, fill: '#fff', w: 900 });
      return { c: c, y: r[2] };
    });
    var lay = g(sv);
    var F1 = fchain(sv, lay, { x: [130, 230], y: 84, size: 22, items: [[2, 3], [6, 9]], ops: [null, '× 3'], hl: 1, keep: true, ls: 16 });
    var t1 = lab(sv, lay, 'صورت و مخرج در یک عدد: نسبت عوض نمی‌شود', { size: 16, bg: '#fff', fill: C.blue, stroke: C.blue });
    var FA = fchain(sv, lay, { x: [600, 510], y: 236, size: 20, items: [[4, 6], [2, 3]], ops: [null, '÷ 2'], hl: 1 }), FB = fchain(sv, lay, { x: [160, 250], y: 236, size: 20, items: [[8, 12], [2, 3]], ops: [null, '÷ 4'], hl: 1 });
    var sg = g(lay); S(sg, 'circle', { r: 18, fill: C.green }); T(sg, 0, 1, '=', { size: 24, ltr: true, raw: true, w: 900, fill: '#fff' });
    var t2 = lab(sv, lay, 'تناسب', { size: 15, bg: C.orange, fill: '#fff' });
    var F3 = fchain(sv, lay, { x: [100, 225, 350], y: 378, size: 20, items: [[20, 80], [1, 4], [25, 100]], ops: [null, '÷ 20', '× 25'], hl: 2 });
    var p25 = flyChip(sv, lay, '25%', { size: 24 }), t3 = lab(sv, lay, 'درصد یعنی چند از صد', { size: 16, bg: '#fff', fill: C.violet, stroke: C.violet });
    var bye = K.card(sv, sv, 520, 64, { fill: C.teal, stroke: '#e0b04a', sw: 4 }); T(bye, 0, 2, 'خسته نباشی! آموزگارت، مهدی شریفیان', { size: 26, fill: '#fff', w: 900, raw: true });
    var bs = K.burst(sv, 22);
    var f = { c1: W(1, 'در یک عدد ضرب'), c2: W(2, 'هر دو را ساده کن'), c3: W(3, 'به مخرج صد') };
    return function (t, P, x) {
      bd.set(x.clk);
      rows.forEach(function (r, i) { pop(r.c, 380, r.y, P(i + 1, 0, .6)); });
      F1.show(P(1, .05, 1), P(1, .08, 1)); var a1 = P(1, f.c1, 2.2); F1.step(1, a1, a1); pop(t1, 470, 84, P(1, f.c1 + .1, .6));
      FA.show(P(2, .05, 1), P(2, .08, 1)); FB.show(P(2, .08, 1), P(2, .1, 1));
      var a2 = P(2, f.c2, 2.2); FA.step(1, a2, a2); FB.step(1, a2, a2); pop(sg, 380, 236, P(2, f.c2 + .2, .6)); pop(t2, 380, 196, P(2, .3, .6));
      F3.show(P(3, .05, 1), P(3, .08, 1)); F3.step(1, P(3, .3, 1.6), P(3, .3, 1.6)); F3.step(2, P(3, f.c3, 1.8), P(3, f.c3 + .03, 1.8));
      p25.set(P(3, f.c3 + .25, 1), 350, F3.yN, 450, 378, 40); pop(t3, 590, 378, P(3, .1, .6));
      /* کمان‌های هر ردیف بعد از کارشان کم‌رنگ می‌شوند تا به ردیف بعدی نخورند */
      arcs(F1, 1, 1 - P(2, 0, .6)); arcs(FA, 1, 1 - P(3, 0, .6)); arcs(FB, 1, 1 - P(3, 0, .6)); arcs(F3, 1, (1 - P(3, f.c3 - .06, .4)) * (1 - P(4, 0, .6))); arcs(F3, 2, 1 - P(4, 0, .6));
      pop(bye, 380, 488, P(4, 0, .7));
      bs.set(380, 488, x.cues[4] == null ? 0 : cl((t - x.cues[4] - .2) / 1.6));
    };
  };

  /* ═════════ روند حل: نقشهٔ قدم‌ها + مداد معلم + دور جواب ═════════ */
  var EX = {
    ratio: { st: [['مقایسه', 1, 'نسبت یعنی'], ['کسر بنویس', 2, 'آن را به شکل کسر'], ['ساده کن', 3, 'حالا بچه‌ها'], ['ترتیب مهم است', 5, 'ترتیبش مهم']],
      pt: [[1, 'چند برابرِ', 330, 270], [1, 'چه کسری', 470, 130], [2, 'دوازده پسر', 300, 118], [2, 'هجده دختر', 262, 248], [2, 'دوازده، هجدهم', 130, 290], [3, 'شش گروه', 470, 410], [3, 'بر شش', 150, 420], [4, 'به ازای هر دو پسر', 735, 330], [5, 'دخترها به پسرها سه دوم', 100, 440, 'hide']],
      ans: [[3, 'شد دو سوم', 185, 335, 24, 48], [5, 'پسرها به دخترها دو سوم', 478, 475, 30, 30, null, C.orange]] },
    speed: { st: [['هر 1 ساعت', 1, 'شصت کیلومتر در ساعت یعنی'], ['ساعت به ساعت', 2, 'ماشین را راه'], ['مقایسه', 4, 'می‌بینی']],
      pt: [[1, 'در هر یک ساعت', 640, 112], [1, 'شصت کیلومتر راه', 600, 330], [2, 'ساعت دوم', 470, 112], [2, 'دو تا شصت', 535, 252], [3, 'ساعت سوم', 300, 112], [3, 'سه تا شصت', 365, 252], [4, 'زمان دو برابر', 455, 470], [4, 'زمان سه برابر', 295, 470], [4, 'مساوی شصت یکم', 610, 350]],
      ans: [[4, 'مساوی شصت یکم', 560, 395, 30, 46]] },
    blank: { st: [['مخرج‌ها را ببین', 1, 'اول به مخرج‌ها'], ['چند برابر؟', 1, 'سه را در چند'], ['صورت هم همان‌قدر', 2, 'پس صورت را هم'], ['با شکل ببین', 3, 'در شکل ببین']],
      pt: [[1, 'مخرج اول', 300, 262], [1, 'مخرج دوم', 482, 262], [1, 'سه را در چند', 400, 330], [2, 'پس صورت را هم', 400, 100], [3, 'دو قسمتش رنگی', 600, 375], [3, 'شش تکه‌اش', 590, 445], [4, 'توضیح ما', 560, 470, 'hide']],
      ans: [[4, 'پس جای خالی شش', 450, 185, 26, 28]] },
    square: { st: [['محیط چیست؟', 1, 'محیط یعنی'], ['مربع‌های مختلف', 2, 'چند مربع'], ['نسبت‌ها را بنویس', 3, 'حالا نسبت'], ['ساده کن', 4, 'دو هشتم را ساده'], ['همه مساوی', 6, 'همهٔ این نسبت‌ها']],
      pt: [[1, 'اگر دورش', 398, 178], [1, 'محیطش چهار', 470, 300], [2, 'یک چهارتا', 668, 350], [2, 'پنج چهارتا', 250, 350], [3, 'یک چهارم', 668, 420], [3, 'پنج بیستم', 250, 420], [4, 'دو تقسیم بر دو', 480, 165], [4, 'هشت تقسیم بر دو', 480, 290], [5, 'سه تقسیم بر سه', 480, 165], [5, 'دوازده تقسیم', 480, 290], [6, 'پنج تقسیم بر پنج', 480, 165], [6, 'بیست تقسیم', 480, 290], [6, 'همهٔ این', 490, 420], [7, 'همیشه', 610, 150]],
      ans: [[7, 'همیشه یک به چهار', 414, 150, 24, 40, null, C.orange]] },
    walk: { st: [['مسافت‌ها', 1, 'دو مسیر'], ['زمان‌ها', 2, 'اگر این دو'], ['با کسر', 3, 'با کسر هم'], ['نتیجه', 4, 'پس جواب']],
      pt: [[1, 'درست نصفِ', 430, 290], [2, 'نصفِ شش دقیقه', 655, 345], [2, 'اما اینجا', 410, 345], [3, 'پانصد ششم', 250, 475], [3, 'مساوی نیست', 470, 380], [3, 'مخرج‌ها فرق', 600, 470], [4, 'آهسته‌تر', 480, 225]],
      ans: [[4, 'پس متناسب نیستند', 600, 492, 82, 24, null, C.red]] },
    sixty: { st: [['جدول 100 تایی', 1, 'درصد یعنی'], ['دسته‌های 100 تایی', 2, 'مدرسه شاید'], ['ساده کن', 3, 'این را ساده‌تر'], ['روی جدول', 4, 'روی جدول'], ['باقی‌مانده', 5, 'و چهل درصدِ']],
      pt: [[1, 'جدول صدتایی', 370, 140], [1, 'شصت نفر', 362, 300], [2, 'صد نفر صد نفر', 735, 190], [3, 'شصت صدم', 470, 380], [3, 'شصت تقسیم', 600, 290], [3, 'صد تقسیم', 600, 375], [4, 'پنج دستهٔ', 372, 300], [4, 'سه دسته‌اش', 30, 220], [4, 'پنج نفر پنج نفر', 690, 420], [5, 'چهل درصدِ', 355, 410], [5, 'صد درصد است', 690, 505]],
      ans: [[3, 'می‌شود سه پنجم', 660, 330, 24, 46]] },
    bar: { st: [['بشمار', 1, 'اول می‌شماریم'], ['اول صورت، دوم مخرج', 2, 'قانون نوشتن'], ['همهٔ جفت‌ها', 3, 'زرد به قرمز'], ['نسبت به کل', 7, 'این بار مقایسه'], ['جمع', 8, 'اگر این سه']],
      pt: [[1, 'سه مربع قرمز', 212, 118], [1, 'چهار مربع زرد', 380, 118], [1, 'سه مربع آبی', 548, 118], [1, 'روی هم ده', 490, 252], [2, 'قرمز به آبی', 350, 300], [3, 'زرد به قرمز', 690, 365], [4, 'آبی به زرد', 360, 430], [5, 'ترتیب دو مقدار', 712, 318], [7, 'همیشه ده', 470, 96], [7, 'زرد به کل', 420, 310], [8, 'می‌شود ده دهم', 600, 430]],
      ans: [[2, 'که همان یک', 183, 285, 26, 24, 6], [8, 'یعنی یک', 566, 400, 24, 24]] },
    turtle: { st: [['کسر بنویس', 1, 'الف: نسبت'], ['هفت تکه کن', 2, 'بِ: مسیر'], ['تقسیم بر 7', 3, 'چهارصد و نود تقسیم'], ['امتحان', 4, 'امتحان']],
      pt: [[1, 'در صورت', 350, 330], [1, 'زمان در مخرج', 350, 420], [2, 'هفت تکهٔ', 600, 150], [2, 'یک ساعت، یک‌هفتمِ', 420, 445], [3, 'هفت هفت‌تا', 725, 330], [3, 'هفت هفتادتا', 725, 395], [3, 'جواب هفتاد', 540, 318], [4, 'امتحان', 715, 505]],
      ans: [[4, 'در هر ساعت هفتاد', 470, 370, 32, 48]] },
    flowers: { st: [['بشمار', 1, 'اول می‌شماریم'], ['اولی در صورت', 2, 'پرسش گفته'], ['گزینه', 3, 'پس گزینهٔ'], ['دام: جابه‌جایی', 4, 'حواست'], ['دام: ساده کن', 5, 'گزینهٔ دو'], ['ربط ندارند', 6, 'در شکل']],
      pt: [[1, 'گل‌های بنفش', 330, 140], [1, 'گل‌های قرمز', 590, 140], [2, 'بنفش‌ها در صورت', 312, 322], [2, 'قرمزها در مخرج', 312, 410], [3, 'گزینهٔ سه', 470, 440], [4, 'گزینهٔ یک', 735, 445], [4, 'جای صورت', 700, 250], [5, 'شش تقسیم', 645, 135], [5, 'هشت تقسیم', 575, 215], [5, 'همان دام', 600, 445], [6, 'ده هشتم', 330, 445]],
      ans: [[3, 'گزینهٔ سه', 410, 470, 52, 34]] },
    simplify: { st: [['عدد مشترک', 1, 'ساده کردن یعنی'], ['تقسیم کن', 2, 'هشت تقسیم بر هشت'], ['مقایسه', 6, 'حالا ببین']],
      pt: [[1, 'صورتش', 700, 230], [1, 'مخرجش هم', 625, 270], [2, 'هشت تقسیم بر هشت', 575, 230], [2, 'شانزده تقسیم', 500, 270], [3, 'چهل و پنج تقسیم', 455, 230], [3, 'پنجاه و پنج تقسیم', 370, 270], [4, 'بیست تقسیم', 325, 230], [4, 'چهل تقسیم', 250, 270], [5, 'هجده تقسیم', 200, 230], [5, 'دوازده تقسیم', 125, 270], [6, 'تناسب', 640, 462]],
      ans: [[6, 'یک دوم شدند', 535, 320, 26, 42, null, C.orange], [6, 'یک دوم شدند', 285, 320, 26, 42, null, C.orange]] },
    eq45: { st: [['ساده کن', 1, 'هر کدام را ساده'], ['با 4/5 مقایسه کن', 1, 'می‌شود چهار پنجم'], ['راه برعکس', 5, 'از آن طرف']],
      pt: [[1, 'بیست و هشت تقسیم', 700, 295], [1, 'سی و پنج تقسیم', 625, 330], [2, 'بیست و چهار تقسیم', 560, 295], [2, 'سی و دو تقسیم', 485, 330], [3, 'چهل و هشت تقسیم', 370, 295], [3, 'شصت تقسیم', 295, 330], [4, 'شانزده تقسیم', 230, 295], [4, 'بیست و چهار تقسیم', 155, 330], [5, 'در هفت ضرب', 600, 175], [5, 'در دوازده ضرب', 300, 185]],
      ans: [[5, 'گزینهٔ یک و', 660, 245, 34, 40], [5, 'و گزینهٔ سه', 330, 245, 34, 40]] },
    seven5: { st: [['صورت چند برابر شد؟', 1, 'هفت در چند'], ['مخرج هم همان‌قدر', 2, 'برای اینکه'], ['مخرج چند برابر شد؟', 3, 'پنج در هفت'], ['امتحان', 4, 'امتحان']],
      pt: [[1, 'هفت در چند', 570, 150], [2, 'مخرج را هم', 570, 380], [3, 'پنج در هفت', 230, 380], [3, 'پس صورت را هم', 230, 150], [4, 'بر شش', 560, 410], [4, 'بر هفت', 210, 410]],
      ans: [[2, 'جواب: چهل و دو', 640, 260, 34, 52], [3, 'جواب: چهل و نه', 300, 260, 34, 52]] },
    blanks: { st: [['ببین چه داری', 1, 'جایی را پیدا کن'], ['چند برابر شده؟', 1, 'سه در چهار'], ['همان کار با آن یکی', 1, 'پس صورت را هم'], ['همهٔ قسمت‌ها', 2, 'در همین قسمت'], ['یادت باشد', 5, 'یادت باشد']],
      pt: [[1, 'سه در چهار', 480, 335], [1, 'پس صورت را هم', 482, 205], [2, 'چهار در پنج', 482, 205], [2, 'پس مخرج را هم', 480, 335], [3, 'پنج در چهار', 322, 335], [3, 'پس نُه را هم', 322, 205], [4, 'هجده تقسیم', 482, 205], [4, 'پس بیست و چهار', 480, 335], [5, 'پنج در سه', 480, 335], [5, 'پس شش در سه', 482, 205], [5, 'یادت باشد', 680, 412, 'hide']],
      ans: [[1, 'شانزده.', 460, 248, 26, 24, 2], [2, 'پانزده.', 460, 294, 26, 24, 3], [3, 'سی و شش.', 300, 248, 28, 24, 4], [4, 'هشت.', 460, 294, 22, 24, 5], [5, 'هجده.', 460, 248, 26, 24]] },
    pairs: { st: [['هر دو را ساده کن', 1, 'برای اینکه'], ['مقایسه کن', 1, 'آن هم دو سوم'], ['همهٔ قسمت‌ها', 2, 'قسمت دو'], ['تناسب‌ها', 4, 'قسمت بِ']],
      pt: [[1, 'چهار ششم بر دو', 560, 150], [1, 'هشت دوازدهم', 210, 150], [1, 'آن هم دو سوم', 410, 290], [2, 'هجده پانزدهم', 560, 150], [2, 'بیست و چهار', 210, 150], [2, 'فرق دارند', 410, 290], [3, 'بیست و هشت', 560, 150], [3, 'چهل و دو', 210, 150], [4, 'اما در قسمت دو', 700, 395]],
      ans: [[4, 'قسمت یک و قسمت سه', 380, 365, 250, 27, null, null, 0], [4, 'تناسب می‌سازند', 380, 475, 250, 27, null, null, 0]] },
    complete: { st: [['چه داری؟', 1, 'قسمت اول'], ['چند برابر یا چند بخش؟', 1, 'هفت در سه'], ['همان کار با آن یکی', 1, 'پس دو در سه'], ['همهٔ قسمت‌ها', 2, 'قسمت دوم']],
      pt: [[1, 'هفت در سه', 322, 335], [1, 'پس دو در سه', 322, 205], [2, 'هشت تقسیم', 322, 205], [2, 'پس دوازده', 322, 335], [3, 'شش در هفت', 482, 205], [3, 'پس هفت در هفت', 480, 335], [4, 'بیست و چهار تقسیم', 480, 335], [4, 'پس سی و شش', 482, 205]],
      ans: [[1, 'شش.', 300, 248, 22, 24, 2], [2, 'سه.', 300, 294, 22, 24, 3], [3, 'چهل و نه.', 460, 294, 26, 24, 4], [4, 'سه.', 460, 248, 22, 24]] },
    water: { st: [['نوار بکش', 1, 'دو نوار'], ['اختلاف = 8 لیتر', 2, 'نوار فرهاد'], ['یک قسمت', 3, 'پس هر قسمت'], ['کل هر خانواده', 4, 'خسرو سه قسمت'], ['امتحان', 5, 'امتحان']],
      pt: [[1, 'یکی سه خانه', 700, 135], [2, 'دو قسمت بیشتر', 320, 215], [2, 'هشت لیتر است', 400, 318], [3, 'هشت تقسیم', 650, 330], [3, 'در همهٔ خانه‌ها', 600, 135], [4, 'سه چهارتا', 600, 360], [4, 'پنج چهارتا', 600, 415], [5, 'بیست منهای', 700, 497], [5, 'دوازده بیستم', 245, 410]],
      ans: [[4, 'دوازده لیتر', 506, 385, 26, 22], [4, 'بیست لیتر', 506, 440, 26, 22]] },
    shelf: { st: [['کسر بنویس', 1, 'نسبت کتاب'], ['ساده کن', 2, 'کتاب‌ها را بیست'], ['مخرج را 100 کن', 3, 'برای درصد'], ['درصد بخوان', 4, 'پس بیست و پنج']],
      pt: [[1, 'بیست هشتادم', 280, 320], [2, 'چهار دسته', 420, 262], [2, 'درست یک دسته', 610, 120], [2, 'بیست تقسیم بر بیست', 300, 340], [2, 'هشتاد تقسیم', 300, 470], [3, 'چهار در بیست و پنج', 440, 470], [3, 'پس یک را هم', 440, 296], [4, 'اگر قفسه صد', 712, 440]],
      ans: [[4, 'بیست و پنج درصد', 640, 380, 40, 30, null, C.orange]] },
    solution: { st: [['5 قسمت مساوی', 1, 'ظرف را پنج'], ['یک قسمت چند لیتر؟', 2, 'هر قسمت چند'], ['سه قسمت آب', 3, 'شصت درصد، سه'], ['امتحان', 4, 'پانزده و ده']],
      pt: [[1, 'پنج قسمت مساوی', 352, 140], [1, 'صد تقسیم بر پنج', 690, 175], [2, 'بیست و پنج لیتر تقسیم', 670, 215], [3, 'سه قسمت آب', 362, 440], [3, 'سه پنج‌تا', 700, 360], [4, 'ده لیترِ دیگر', 362, 190], [4, 'پانزده و ده', 690, 465]],
      ans: [[3, 'پانزده لیتر', 572, 385, 26, 22]] },
    number: { st: [['نوار 5 قسمتی', 1, 'عدد را با'], ['80% = 4 قسمت', 1, 'هشتاد درصد، چهار'], ['یک قسمت', 2, 'پس هر قسمت'], ['کل = 5 قسمت', 3, 'کل عدد'], ['امتحان', 4, 'امتحان']],
      pt: [[1, 'نوار پنج‌قسمتی', 700, 250], [1, 'چهار قسمت از', 590, 120], [2, 'بیست تقسیم بر چهار', 350, 372], [2, 'یعنی پنج', 610, 300], [3, 'کل عدد', 222, 305], [3, 'پنج پنج‌تا', 650, 372], [4, 'چهار تا پنج', 560, 482]],
      ans: [[3, 'بیست و پنج.', 581, 345, 26, 22]] },
    wheat: { st: [['100 قسمت', 2, 'فرض کن'], ['10 قسمت دیم', 2, 'ده درصد یعنی'], ['30% از 10 قسمت', 3, 'حالا سی درصدِ'], ['درصد کل', 4, 'پس از هر صد']],
      pt: [[2, 'صد قسمت مساوی', 362, 135], [2, 'ده قسمت از', 362, 168], [3, 'یک قسمت است', 735, 212], [3, 'سه قسمت است', 650, 180], [4, 'یعنی سه درصد', 700, 398], [4, 'سی درصد نیست', 690, 470]],
      ans: [[4, 'یعنی سه درصد', 640, 420, 34, 28, null, C.orange]] }
  };
  TB.solve(A, EX);
  return A;
});
