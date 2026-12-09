/*!
 * math-film/zarbashari/anim.js — پویانمایی صحنه‌های فیلم «ضرب عددهای اعشاری» (صفحه‌های ۱۴۷ تا ۱۵۲)
 * هر پرسش: تصویر رنگی تازه (img/aNN.jpg) ← صحنهٔ زنده و هم‌گام با گفتار. ابزارها: ../anim-kit.js
 */
MATHFILM.anims(function (K) {
  'use strict';
  var C = K.C, g = K.g, S = K.S, T = K.T, at = K.at, op = K.op, pop = K.pop, rise = K.rise, cl = K.cl, eio = K.eio, eo = K.eo, lerp = K.lerp;
  var A = {};
  function Wf(cx) { return function (i, n, off) { return K.when(cx, i, n, off); }; }
  /* جملهٔ i گفته شده؟ (برای پیدا شدن پایدار) */
  function after(P, i, f) { return P(i, f || 0, .5); }
  /* جای «b» بعد از «a» در جملهٔ i (برای کلمه‌هایی که در جمله چند بار می‌آیند) */
  function Wa(cx, i, a, b) {
    var ss = cx.scene.beats.filter(function (q) { return 's' in q; }).map(function (q) { return q.s; }), t = ss[i] || '', j = t.indexOf(a), k = j < 0 ? -1 : t.indexOf(b, j);
    if (k < 0) { if (typeof console !== 'undefined') console.warn('anim-kit: «' + a + '…' + b + '» در جملهٔ ' + i + ' نیست'); return 0; }
    return cl(k / Math.max(1, t.length));
  }
  /* برچسب گام: «۳۴ × ۲۵ = ۸۵۰» یا «یک صفر می‌ماند»؛ با wb نوشته می‌شود */
  function stepChip(sv, p, str, o) { o = o || {}; var c = K.chip(sv, p, str, { size: o.size || 19, ltr: o.ltr !== false, bg: o.bg || '#fff', fill: o.fill || C.ink, stroke: o.stroke || '#ced4da', shadow: false }); c.full = str; return c; }
  /* چیپ عبارت: کوچک پیدا می‌شود، بعد جزءبه‌جزء نوشته می‌شود و جوابش از صفر می‌شمارد (هیچ عددی یکهو ظاهر نمی‌شود) */
  function wb(el, x, y, a, fade) { pop(el, x, y, cl(a * 4) * (fade == null ? 1 : fade)); K.build(el, el.full, a); return el; }
  function wt(el, a) { K.build(el, el.full, a); op(el, cl(a * 4)); return el; }
  function txt(p, x, y, s, o) { var e = T(p, x, y, s, o); e.full = s; return e; }

  /* ───────── شروع فیلم: کارت درس ───────── */
  A.intro = function (sv, cx) {
    var W = Wf(cx), bd = K.board(sv), art = K.art(sv, cx.art);
    var rib = g(sv); K.rr(rib, -250, -40, 500, 80, 40, C.teal); T(rib, 0, 2, 'ضرب عددهای اعشاری', { size: 40, fill: '#fff', w: 900 });
    var ch = g(sv); K.rr(ch, -150, -22, 300, 44, 22, '#ffd43b'); T(ch, 0, 1, 'ریاضی پنجم · فصل ۵', { size: 22, fill: '#5c3d00', w: 900 });
    var topics = [['5 × 0.7', 'ضرب اعشاری', '#e7f5ff', C.blue, W(1, 'عددهای اعشاری را در هم')], ['1.25', 'جای ممیز', '#fff4e6', C.orange, W(1, 'جای ممیز')], ['× 10 ، 100 ، 1000', 'ضرب سریع', '#ebfbee', C.green, W(1, 'ضرب در ده')]].map(function (q) {
      var c = K.card(sv, sv, 220, 150, { fill: q[2], stroke: q[3] });
      T(c, 0, -22, q[0], { size: q[0].length > 8 ? 25 : 38, fill: q[3], ltr: true, w: 900 }); T(c, 0, 42, q[1], { size: 24, fill: C.ink, w: 800 });
      return { c: c, f: q[4] };
    });
    var boy = K.kid(sv, sv, 150, 300, { s: .85, shirt: '#2f9e44' }), girl = K.kid(sv, sv, 610, 300, { s: .85, girl: true, shirt: '#1c7ed6', ph: 1.3 });
    var note = K.card(sv, sv, 300, 120, { fill: '#fff9db', stroke: '#fab005' });
    T(note, 0, -22, 'اول خودت فکر کن', { size: 26, w: 900, raw: true }); T(note, 0, 26, 'جوابت را بنویس، بعد «ادامه»', { size: 24, fill: C.green, w: 900, raw: true });
    var bs = K.burst(sv, 18);
    return function (t, P, x) {
      bd.set(x.clk);
      var sh = P(1, 0, 1.1); art.set(1 - sh, t);
      pop(rib, 380, 372, P(0, .1, .8) * (1 - sh)); pop(ch, 380, 436, P(0, .3, .7) * (1 - sh));
      topics.forEach(function (q, i) { var a = P(1, q.f, .7) * (1 - P(2, 0, .8)); pop(q.c, 140 + i * 240, 250, a); });
      var k2 = P(2, 0, .8);
      op(boy.g, k2); op(girl.g, k2); boy.set(x.clk, { arm: 140 + Math.sin(x.clk * 5) * 18 }); girl.set(x.clk, { arm2: -140 + Math.sin(x.clk * 5 + 1) * 18 });
      pop(note, 380, 300, P(2, .25, .7));
      bs.set(380, 250, cl((t - (x.cues[1] || 0) - .3) / 1.6) * (sh > .5 ? 1 : 0));
    };
  };

  /* ───────── ۱) قورباغه روی محور ───────── */
  function frog(p) {
    var c = g(p), leg1 = S(c, 'path', { d: 'M-22 8 Q-40 22 -30 30 L-14 26', fill: '#2f9e44', stroke: '#2b8a3e', 'stroke-width': 2 }), leg2 = S(c, 'path', { d: 'M22 8 Q40 22 30 30 L14 26', fill: '#2f9e44', stroke: '#2b8a3e', 'stroke-width': 2 });
    S(c, 'ellipse', { cx: 0, cy: 6, rx: 30, ry: 22, fill: '#51cf66', stroke: '#2b8a3e', 'stroke-width': 3 });
    S(c, 'ellipse', { cx: 0, cy: 14, rx: 18, ry: 11, fill: '#d3f9d8' });
    [-13, 13].forEach(function (ex) { S(c, 'circle', { cx: ex, cy: -14, r: 10, fill: '#51cf66', stroke: '#2b8a3e', 'stroke-width': 3 }); S(c, 'circle', { cx: ex, cy: -15, r: 6, fill: '#fff' }); S(c, 'circle', { cx: ex + 1, cy: -15, r: 3.2, fill: '#212529' }); });
    S(c, 'path', { d: 'M-11 2 Q0 11 11 2', fill: 'none', stroke: '#2b8a3e', 'stroke-width': 3, 'stroke-linecap': 'round' });
    S(c, 'circle', { cx: -19, cy: 3, r: 3.5, fill: '#ff8787', opacity: .6 }); S(c, 'circle', { cx: 19, cy: 3, r: 3.5, fill: '#ff8787', opacity: .6 });
    c.legs = [leg1, leg2]; return c;
  }
  A.frog = function (sv, cx) {
    var W = Wf(cx), Q = K.qscene(sv, cx, { chips: [['هر پرش 0.7 متر', W(0, 'هفت دهم متر'), '#d3f9d8', C.green], ['5 پرش', W(0, 'پنج بار'), '#fff3bf', '#7a4b00'], ['چند متر؟', W(0, 'چند متر'), '#ffe3e3', C.red]] }), L = Q.layer;
    var X = function (v) { return 60 + 160 * v; }, Y = 330;
    var ax = g(L); S(ax, 'line', { x1: 40, x2: 724, y1: Y, y2: Y, stroke: '#495057', 'stroke-width': 4, 'stroke-linecap': 'round' });
    S(ax, 'path', { d: 'M724 ' + (Y - 8) + ' L738 ' + Y + ' L724 ' + (Y + 8) + ' Z', fill: '#495057' });
    var ticks = [];
    for (var i = 0; i <= 40; i++) { var big = i % 10 === 0, tk = S(ax, 'line', { x1: X(i / 10), x2: X(i / 10), y1: Y - (big ? 16 : 9), y2: Y + (big ? 16 : 9), stroke: big ? '#343a40' : '#868e96', 'stroke-width': big ? 4 : 2 }); ticks.push(tk); if (big) T(ax, X(i / 10), Y + 36, String(i / 10), { size: 26, ltr: true, w: 900, fill: '#343a40' }); }
    var unitHl = K.rr(L, X(0), Y - 22, 160, 44, 10, 'rgba(255,212,59,.35)', '#fab005', 2);
    var tenLbl = K.chip(sv, L, 'یک واحد = 10 قسمت', { size: 20, bg: '#fff3bf', fill: '#7a4b00', shadow: false });
    var trails = [], lands = [], fr = frog(L), n = 5;
    for (var j = 0; j < n; j++) {
      var x1 = X(j * .7), x2 = X((j + 1) * .7);
      trails.push(S(L, 'path', { d: 'M' + x1 + ' ' + (Y - 4) + ' Q' + ((x1 + x2) / 2) + ' ' + (Y - 150) + ' ' + x2 + ' ' + (Y - 4), fill: 'none', stroke: C.pink, 'stroke-width': 3, 'stroke-dasharray': '7 7', opacity: 0 }));
      var lb = K.chip(sv, L, (Math.round((j + 1) * 7) / 10).toString(), { size: 22, bg: '#fff0f6', fill: C.pink, stroke: '#f783ac', ltr: true, shadow: false }); lands.push(lb);
    }
    var seven = K.chip(sv, L, '7 قسمت = 0.7', { size: 20, bg: '#fff0f6', fill: C.pink, shadow: false });
    var sum = K.chip(sv, L, '0.7 + 0.7 + 0.7 + 0.7 + 0.7 = 3.5', { size: 26, ltr: true, bg: '#fff', stroke: '#74c0fc' });
    var mul = K.chip(sv, L, '5 × 0.7 = 3.5', { size: 34, ltr: true, bg: '#fff0f6', fill: C.pink, stroke: '#f783ac' });
    var ans = K.chip(sv, L, '3.5 متر', { size: 28, bg: C.green, fill: '#fff' });
    var sumArr = K.flow(sv, L, { bend: .55, col: C.violet, w: 3 });
    var qm = K.qmark(sv, L), bs = K.burst(L, 18);
    var tj = [W(1, 'پرش اول'), W(1, 'پرش دوم'), W(2, 'پرش سوم'), W(2, 'پرش چهارم'), W(2, 'پرش پنجم')], si = [1, 1, 2, 2, 2];
    var fUnit = W(1, 'هر واحد'), fSeven = W(1, 'هر پرش هفت');
    return function (t, P, x) {
      var sh = Q.draw(t, P, x);
      /* شمردن ده قسمت واحد اول */
      var cu = P(1, fUnit, 2.2), ce = P(1, fSeven, .5);
      ticks.forEach(function (tk, i) { var on = i > 0 && i <= 10 && cu * 10 >= i && ce < 1; tk.setAttribute('stroke', on ? '#f08c00' : (i % 10 ? '#868e96' : '#343a40')); });
      op(unitHl, cu * (1 - ce)); pop(tenLbl, X(.5), Y - 62, cu * (1 - P(1, fSeven + .12, .5)));
      pop(seven, X(.35), Y - 175, P(1, fSeven, .6) * (1 - P(2, 0, .5)));
      /* پرش‌ها */
      var fx = X(0), fy = Y - 30, done = 0;
      for (var j = 0; j < n; j++) {
        var a = P(si[j], tj[j], 1.1);
        trails[j].setAttribute('opacity', a > 0 ? .9 : 0);
        trails[j].setAttribute('stroke-dasharray', a > 0 ? '7 7' : '0 999');
        if (a > 0) { var x1 = X(j * .7), x2 = X((j + 1) * .7); fx = lerp(x1, x2, a); fy = Y - 30 - Math.sin(a * Math.PI) * 140; done = j + (a >= 1 ? 1 : 0); }
        pop(lands[j], X((j + 1) * .7), Y + 84 + (j % 2) * 0, P(si[j], tj[j], .5) > 0 ? cl((t - 0) * 0 + (a - .8) / .2) : 0);
      }
      var jump = fy < Y - 31;
      at(fr, fx, fy, .9, jump ? -12 : 0);
      fr.legs.forEach(function (l, i) { l.setAttribute('transform', jump ? 'translate(0 8) rotate(' + (i ? 30 : -30) + ')' : ''); });
      /* فکر کن */
      pop(qm, X(3.5), Y - 120, (x.wait && x.k <= 1 ? 1 : 0) * sh);
      /* جمع تکراری ← ضرب */
      var fs = W(3, 'هفت دهم، پنج بار'), fm = W(3, 'همین را با ضرب'), fa2 = W(3, 'قورباغه سه');
      var s1 = P(3, fs, .7), s2 = P(3, fm, .8);
      wb(sum, 400, 160, P(3, fs, 2.6)); wb(mul, 330, 244, P(3, fm, 2));
      sumArr.set(P(3, fm, .7), 150, 176, 170, 236);
      pop(ans, X(3.5), Y - 92, P(3, fa2, .7));
      bs.set(X(3.5), Y - 60, cl((t - (x.cues[3] + fa2 * (x.ends[3] - x.cues[3]))) / 1.6));
    };
  };

  /* ───────── ۲) مترو: جدول صدتایی ───────── */
  A.metro = function (sv, cx) {
    var W = Wf(cx), Q = K.qscene(sv, cx, { shrink: W(0, 'مانند نمونه', -.05), chips: [['روزی 0.25 لیتر', W(0, 'بیست و پنج صدم لیتر'), '#fff4e6', C.orange], ['5 روز کاری', W(0, 'پنج روز کاری'), '#e7f5ff', C.blue]] }), L = Q.layer;
    var cols = ['#f783ac', '#ffa94d', '#69db7c', '#4dabf7', '#b197fc'], days = ['شنبه', 'یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه'];
    var cs = 22, gx = [50, 292], gy = 120, cells = [[], []];
    gx.forEach(function (x0, k) {
      var gg = g(L); K.rr(gg, x0 - 6, gy - 6, cs * 10 + 12, cs * 10 + 12, 10, '#fff', '#adb5bd', 2);
      for (var i = 0; i < 100; i++) cells[k].push(S(gg, 'rect', { x: x0 + (i % 10) * cs, y: gy + Math.floor(i / 10) * cs, width: cs - 2, height: cs - 2, rx: 3, fill: '#f1f3f5' }));
      T(gg, x0 + cs * 5, gy + cs * 10 + 24, '1 لیتر = 100 خانه', { size: 18, fill: '#495057' });
    });
    var dchips = days.map(function (d, i) { return K.chip(sv, L, d, { size: 17, bg: cols[i], fill: '#fff', shadow: false }); });
    var cell1 = K.chip(sv, L, 'هر خانه = 0.01', { size: 20, bg: '#fff', stroke: '#ffd43b' });
    var full = K.check(L, 1), one = K.chip(sv, L, '4 تا 0.25 = 1', { size: 22, bg: '#ebfbee', fill: C.green, ltr: false });
    var tot = K.chip(sv, L, '1 + 0.25 = 1.25', { size: 26, ltr: true, bg: '#fff', stroke: '#b197fc' });
    /* جمع ستونی */
    var col = K.card(sv, L, 180, 290, { fill: '#fffdf5' });
    var rows = []; for (var r = 0; r < 5; r++) rows.push(T(col, 20, -110 + r * 38, '0.25', { size: 30, ltr: true, w: 900, fill: cols[r] }));
    var plus = T(col, -60, 42, '+', { size: 30, fill: '#868e96', raw: true }); S(col, 'line', { x1: -70, x2: 75, y1: 70, y2: 70, stroke: '#495057', 'stroke-width': 3 });
    var res = txt(col, 20, 104, '1.25', { size: 34, ltr: true, w: 900, fill: C.pink });
    var fin = K.chip(sv, L, '5 × 0.25 = 1.25 لیتر', { size: 24, bg: C.pink, fill: '#fff' });
    var qm = K.qmark(sv, L), bs = K.burst(L, 16);
    var fSample = W(0, 'مانند نمونه'), fGrid = W(1, 'هر مربع بزرگ'), fCell = W(1, 'هر خانه یک صدم'), fPink = W(1, 'مثل خانه‌های صورتی'), fD = W(1, 'روز دوم'), fFull = W(1, 'مربع اول کامل');
    var fD5 = W(2, 'بیست و پنج صدمِ روز پنجم'), fTot = W(2, 'یعنی یک و بیست'), fCol = W(3, 'جمع ستونی'), fFin = W(3, 'پس پنج ضرب');
    return function (t, P, x) {
      var sh = Q.draw(t, P, x);
      var fills = [P(0, fSample, 2.5), P(1, fD, 2.2), P(1, fD + (fFull - fD) / 3, 2.2), P(1, fD + 2 * (fFull - fD) / 3, 2.2), P(2, fD5, 2.5)];
      var pulse = .5 + .5 * Math.sin(x.clk * 6);
      cells.forEach(function (gc, k) { gc.forEach(function (c, i) {
        var d = k === 0 ? Math.floor(i / 25) : (i < 25 ? 4 : -1), on = d >= 0 && fills[d] * 25 > i % 25;
        c.setAttribute('fill', on ? cols[d] : '#f1f3f5');
        c.setAttribute('opacity', d === 0 && on && P(1, fPink, .3) > 0 && P(1, fD, .3) < 1 ? (.55 + .45 * pulse).toFixed(2) : 1);
      }); });
      /* چیپ‌های روزها: چهار روز زیر مربع اول (دو ردیف)، چهارشنبه زیر مربع دوم */
      dchips.forEach(function (c, i) { var xx = i < 4 ? gx[0] + 55 + (i % 2) * 110 : gx[1] + 110, yy = i < 4 ? 392 + Math.floor(i / 2) * 34 : 392; pop(c, xx, yy, cl(fills[i] * 4)); });
      pop(cell1, gx[0] + cs * 5, gy - 30, P(1, fCell, .6) * (1 - P(1, fD, .5)));
      pop(full, gx[0] + cs * 10 + 6, gy - 4, P(1, fFull, .6)); wb(one, gx[0] + cs * 5, 466, P(1, fFull, 1.6));
      wb(tot, gx[1] + cs * 5, 440, P(2, fTot, 2));
      pop(qm, gx[1] + cs * 5, gy + cs * 5, (x.wait && x.k <= 1 ? 1 : 0) * sh);
      var cc = P(3, fCol, .7); pop(col, 636, 262, cc);
      rows.forEach(function (r, i) { op(r, P(3, fCol + i * .03, .4)); }); op(plus, P(3, fCol + .15, .4)); wt(res, P(3, fCol + .25, 1.4));
      wb(fin, 560, 500, P(3, fFin, 2.2));
      bs.set(636, 372, cl((t - (x.cues[3] + fFin * (x.ends[3] - x.cues[3]))) / 1.6));
    };
  };

  /* ───────── ۳) بطری‌ها روی ترازو ───────── */
  function bottle(p, col) {
    var c = g(p);
    S(c, 'path', { d: 'M-9 -62 L9 -62 L9 -44 Q24 -34 24 -14 L24 40 Q24 48 16 48 L-16 48 Q-24 48 -24 40 L-24 -14 Q-24 -34 -9 -44 Z', fill: 'rgba(165,216,255,.55)', stroke: '#4dabf7', 'stroke-width': 3 });
    S(c, 'rect', { x: -11, y: -70, width: 22, height: 10, rx: 3, fill: col || '#868e96' });
    S(c, 'path', { d: 'M-14 -20 Q-16 10 -12 36', fill: 'none', stroke: '#fff', 'stroke-width': 4, 'stroke-linecap': 'round', opacity: .8 });
    var lb = K.rr(c, -22, -4, 44, 26, 6, '#fff', '#74c0fc', 2); T(c, 0, 9, '0.184', { size: 13, ltr: true, w: 900, fill: C.blue });
    return c;
  }
  A.bottles = function (sv, cx) {
    var W = Wf(cx), Q = K.qscene(sv, cx, { chips: [['هر بطری 0.184 کیلوگرم', W(0, 'صد و هشتاد و چهار'), '#e7f5ff', C.blue], ['4 بطری؟', W(0, 'چهار بطری'), '#fff3bf', '#7a4b00']] }), L = Q.layer;
    /* ترازو */
    var sc = g(L);
    S(sc, 'rect', { x: -120, y: 0, width: 240, height: 70, rx: 18, fill: '#ffd8a8', stroke: '#e8590c', 'stroke-width': 3 });
    S(sc, 'rect', { x: -140, y: -14, width: 280, height: 16, rx: 8, fill: '#ced4da', stroke: '#868e96', 'stroke-width': 2 });
    var disp = K.rr(sc, -70, 18, 140, 38, 8, '#212529'); var dt = T(sc, 0, 38, '0.000', { size: 24, ltr: true, w: 900, fill: '#69db7c' });
    T(sc, 92, 38, 'kg', { size: 16, ltr: true, fill: '#7a4b00', raw: true });
    at(sc, 180, 420);
    var bts = [0, 1, 2, 3].map(function (i) { return bottle(L, ['#f03e3e', '#1c7ed6', '#37b24d', '#f59f00'][i]); });
    /* جمع ستونی با رقم‌های جدا */
    var board = K.card(sv, L, 300, 360, { fill: '#fffdf5' }); at(board, 560, 300);
    var cw = 34, xs = [-51, -17, 0, 17, 51, 85], colX = [-68, -34, -14, 14, 48, 82];
    function row(str, y, col) { var c = g(board); var xx = [-80, -46, -26, -6, 28, 62]; str.split('').forEach(function (ch, i) { T(c, [-74, -46, -30, -6, 26, 58][i] + 0, y, ch === '.' ? '٫' : ch, { size: 32, ltr: true, w: 900, fill: col || C.ink, raw: ch === '.' }); }); return c; }
    /* ستون‌ها: یکان، ممیز، دهم، صدم، هزارم */
    var X = { u: -50, d: -30, t: -6, h: 28, th: 62 };
    function rowD(str, y, col) { var c = g(board), map = [X.u, X.d, X.t, X.h, X.th]; str.split('').forEach(function (ch, i) { T(c, map[i], y, ch === '.' ? '٫' : ch, { size: 32, ltr: true, w: 900, fill: col || C.ink, raw: ch === '.' }); }); return c; }
    var rows = [0, 1, 2, 3].map(function (i) { return rowD('0.184', -120 + i * 42, ['#c92a2a', '#1864ab', '#2b8a3e', '#e67700'][i]); });
    T(board, -110, -36, '+', { size: 30, fill: '#868e96', raw: true });
    S(board, 'line', { x1: -100, x2: 100, y1: 52, y2: 52, stroke: '#495057', 'stroke-width': 3 });
    var hlCol = S(board, 'rect', { x: -18, y: -150, width: 36, height: 250, rx: 10, fill: 'rgba(255,212,59,.35)' });
    var res = { th: T(board, X.th, 86, '6', { size: 34, ltr: true, w: 900, fill: C.pink }), h: T(board, X.h, 86, '3', { size: 34, ltr: true, w: 900, fill: C.pink }), t: T(board, X.t, 86, '7', { size: 34, ltr: true, w: 900, fill: C.pink }),
      d: T(board, X.d, 86, '٫', { size: 34, ltr: true, w: 900, fill: C.pink, raw: true }), u: T(board, X.u, 86, '0', { size: 34, ltr: true, w: 900, fill: C.pink }) };
    var car1 = T(board, X.h, -156, '1', { size: 20, ltr: true, w: 900, fill: C.orange }), car3 = T(board, X.t, -156, '3', { size: 20, ltr: true, w: 900, fill: C.orange });
    var note = K.chip(sv, L, '', { size: 20, bg: '#fff9db', fill: '#7a4b00', ltr: true, shadow: false });
    var fin = K.chip(sv, L, '4 × 0.184 = 0.736 کیلوگرم', { size: 26, bg: C.pink, fill: '#fff' });
    var qm = K.qmark(sv, L), bs = K.burst(L, 16);
    var f = { th: W(1, 'هزارم‌ها'), w6: W(1, 'شش را می‌نویسیم'), h: W(1, 'صدم‌ها'), w3: W(1, 'سه را می‌نویسیم'), t: W(1, 'دهم‌ها'), w7: W(1, 'با سه تا، هفت'), fin: W(2, 'جرم چهار بطری') };
    return function (t, P, x) {
      var sh = Q.draw(t, P, x);
      bts.forEach(function (b, i) { var a = cl((t - (x.e0 - .4) - i * .35) / .6); at(b, 102 + i * 52, lerp(-60, 342, eo(a))); op(b, a > 0 ? 1 : 0); });
      var w = Math.min(4, Math.floor(cl((t - (x.e0 - .4)) / 1.8) * 4 + .001)) * .184;
      var fval = P(2, 0, .5) > 0 ? .736 : w; dt.textContent = K.fa(fval.toFixed(3));
      dt.setAttribute('fill', P(2, f.fin, .3) > 0 ? '#ffd43b' : '#69db7c');
      pop(qm, 180, 230, (x.wait && x.k <= 1 ? 1 : 0) * sh);
      pop(board, 560, 300, P(1, 0, .7));
      rows.forEach(function (r, i) { op(r, P(1, .02 + i * .02, .4)); });
      /* ستون در حال جمع */
      var phase = P(1, f.t, .3) > 0 ? 't' : P(1, f.h, .3) > 0 ? 'h' : P(1, f.th, .3) > 0 ? 'th' : '';
      var hx = { th: X.th, h: X.h, t: X.t }[phase];
      op(hlCol, phase && P(2, 0, .3) < 1 ? 1 : 0); if (hx != null) hlCol.setAttribute('x', hx - 18);
      var ntxt = { th: '4 + 4 + 4 + 4 = 16', h: '8 × 4 = 32 , 32 + 1 = 33', t: '1 × 4 = 4 , 4 + 3 = 7' }[phase] || '';
      if (ntxt && note.__t !== ntxt) { note.set(ntxt); note.__t = ntxt; }
      pop(note, 560, 92, phase && P(2, 0, .3) < 1 ? 1 : 0);
      op(res.th, P(1, f.w6, .5)); op(car1, P(1, f.w6 + .02, .5)); op(res.h, P(1, f.w3, .5)); op(car3, P(1, f.w3 + .02, .5));
      op(res.t, P(1, f.w7, .5)); op(res.d, P(1, f.w7, .5)); op(res.u, P(1, f.w7, .5));
      wb(fin, 560, 506, P(2, f.fin, 2.4));
      bs.set(180, 380, cl((t - (x.cues[2] + f.fin * (x.ends[2] - x.cues[2]))) / 1.6));
    };
  };

  /* ───────── ۴) کارآگاه رقم‌های اعشاری ───────── */
  function exprRow(sv, p, parts, fs) {
    /* parts: [[متن, نوع]] نوع: 'w' سفید، 'f' رقم اعشاری عامل، 'p' رقم اعشاری حاصل، 'o' عملگر */
    var c = g(p), cw = fs * .6, x = 0, items = [];
    parts.forEach(function (q) {
      q[0].split('').forEach(function (ch) {
        var w = ch === ' ' ? fs * .42 : ch === '.' ? fs * .3 : cw;
        if (ch !== ' ') items.push({ el: T(c, x + w / 2, 0, ch === '.' ? '٫' : ch, { size: fs, ltr: true, w: 900, raw: ch === '.', fill: q[1] === 'f' ? C.orange : q[1] === 'p' ? C.green : q[1] === 'o' ? C.violet : C.ink }), x: x + w / 2, kind: q[1] });
        x += w;
      });
    });
    items.forEach(function (k) { k.el.setAttribute('x', (k.x - x / 2).toFixed(1)); k.x -= x / 2; });
    c.items = items; c.__w = x; return c;
  }
  function magnifier(p) { var c = g(p); S(c, 'circle', { r: 30, fill: 'rgba(255,255,255,.25)', stroke: '#5c3d00', 'stroke-width': 6 }); S(c, 'line', { x1: 21, y1: 21, x2: 50, y2: 50, stroke: '#5c3d00', 'stroke-width': 10, 'stroke-linecap': 'round' }); return c; }
  A.digits = function (sv, cx) {
    var W = Wf(cx), Q = K.qscene(sv, cx, { shrink: W(0, 'به ضرب‌های بالا', -.03), chips: [['عامل‌های ضرب', W(0, 'عامل‌های ضرب'), '#fff4e6', C.orange], ['حاصل ضرب', W(0, 'حاصل ضرب می‌گوییم'), '#ebfbee', C.green]] }), L = Q.layer;
    var demo = g(L); var d1 = exprRow(sv, demo, [['2', 'f'], [' × ', 'o'], ['3', 'f'], [' = ', 'o'], ['6', 'p']], 56);
    var b1 = K.chip(sv, demo, 'عامل‌ها', { size: 20, bg: C.orange, fill: '#fff', shadow: false }), b2 = K.chip(sv, demo, 'حاصل ضرب', { size: 20, bg: C.green, fill: '#fff', shadow: false });
    at(b1, -40, 62); at(b2, 82, 62);
    var rowsD = [
      [['5', 'w'], [' × ', 'o'], ['0.', 'w'], ['7', 'f'], [' = ', 'o'], ['3.', 'w'], ['5', 'p']],
      [['5', 'w'], [' × ', 'o'], ['0.', 'w'], ['25', 'f'], [' = ', 'o'], ['1.', 'w'], ['25', 'p']],
      [['4', 'w'], [' × ', 'o'], ['0.', 'w'], ['184', 'f'], [' = ', 'o'], ['0.', 'w'], ['736', 'p']]];
    var icons = ['قورباغه', 'بنزین', 'بطری'], cnt = [[1, 1], [2, 2], [3, 3]];
    var rows = rowsD.map(function (r, i) {
      var c = g(L); var e = exprRow(sv, c, r, 44); at(e, -20, 0);
      var ic = K.chip(sv, c, icons[i], { size: 18, bg: ['#d3f9d8', '#fff4e6', '#e7f5ff'][i], fill: [C.green, C.orange, C.blue][i], shadow: false }); at(ic, -290, 0);
      var bA = K.chip(sv, c, cnt[i][0] + ' رقم', { size: 18, bg: '#fff4e6', fill: C.orange, shadow: false }), bP = K.chip(sv, c, cnt[i][1] + ' رقم', { size: 18, bg: '#ebfbee', fill: C.green, shadow: false });
      var fl = K.flow(sv, c, { bend: -.45, col: C.green, w: 3 });
      c.e = e; c.bA = bA; c.bP = bP; c.fl = fl; return c;
    });
    var mg = magnifier(L);
    var rule = K.card(sv, L, 680, 92, { fill: '#fff9db', stroke: '#fab005' });
    T(rule, 0, -16, 'تعداد رقم‌های اعشاری حاصل، برابر است با', { size: 26, fill: C.green, w: 900 }); T(rule, 0, 22, 'جمع رقم‌های اعشاری عامل‌ها', { size: 26, fill: C.orange, w: 900 });
    var qm = K.qmark(sv, L), bs = K.burst(L, 18);
    var fEx = W(0, 'مثلاً در دو ضرب');
    var fr = [[W(1, 'هفت دهم یک رقم'), W(1, 'حاصل، سه')], [W(2, 'عامل‌ها روی هم'), W(2, 'حاصل، یک')], [W(3, 'سه رقم اعشاری در عامل‌ها'), W(3, 'سه رقم اعشاری در حاصل')]];
    var fRule = W(3, 'پس تعداد رقم');
    return function (t, P, x) {
      var sh = Q.draw(t, P, x);
      var dm = P(0, fEx, .7) * (1 - P(1, 0, .6));
      pop(demo, 470, 240, Math.max(dm, sh * (1 - P(1, 0, .6))));
      pop(qm, 470, 140, (x.wait && x.k <= 1 ? 1 : 0) * sh);
      var mx = 600, my = 600;
      rows.forEach(function (r, i) {
        var a = P(i + 1, 0, .7), wr = P(i + 1, 0, 1.8); rise(r, 400, 150 + i * 92, a);
        r.e.items.forEach(function (k, j) { op(k.el, cl(wr * (r.e.items.length + 1) - j)); });
        var fa1 = P(i + 1, fr[i][0], .6), fp = P(i + 1, fr[i][1], .6);
        var fItems = r.e.items.filter(function (k) { return k.kind === 'f'; }), pItems = r.e.items.filter(function (k) { return k.kind === 'p'; });
        var fx = fItems.reduce(function (s, k) { return s + k.x; }, 0) / fItems.length - 20, px = pItems.reduce(function (s, k) { return s + k.x; }, 0) / pItems.length - 20;
        pop(r.bA, fx, 40, fa1); pop(r.bP, px, 40, fp); r.fl.set(P(i + 1, fr[i][1] - .02, .8), fx + 34, 44, px - 34, 44);
        if (a > 0 && P(i + 2, 0, .3) === 0 && i < 3) { var e = eio(fp > 0 ? fp : 0); mx = 400 + lerp(fx, px, e); my = 150 + i * 92 - 4; if (fa1 === 0) mx = 400 + fx - 80 * (1 - a); }
      });
      at(mg, mx, my); op(mg, P(1, 0, .6) * (1 - P(4, 0, .5)));
      pop(rule, 380, 450, P(3, fRule, .8));
      bs.set(380, 450, cl((t - (x.cues[3] + fRule * (x.ends[3] - x.cues[3]))) / 1.6));
    };
  };

  /* ───────── ۵) ضرب با کسر: کارگاه کسرها ───────── */
  A.fractions = function (sv, cx) {
    var W = Wf(cx), Q = K.qscene(sv, cx, { shrink: W(0, 'در نمونه', -.02), chips: [['اعشاری به کسر', W(0, 'به کسر تبدیل'), '#f3f0ff', C.violet], ['کسر به اعشاری', W(0, 'عددهای اعشاری تبدیل'), '#e7f5ff', C.blue]] }), L = Q.layer;
    var R = [
      ['0.2', '0.4', '2', '10', '4', '10', '8', '100', '0.08', ''],
      ['0.3', '0.9', '3', '10', '9', '10', '27', '100', '0.27', '1 ، 1 ، 2'],
      ['2.1', '0.4', '21', '10', '4', '10', '84', '100', '0.84', '1 ، 1 ، 2'],
      ['0.13', '1.9', '13', '100', '19', '10', '247', '1000', '0.247', '2 ، 1 ، 3'],
      ['0.5', '0.42', '5', '10', '42', '100', '210', '1000', '0.210', '1 ، 2 ، 3'],
      ['0.6', '0.35', '6', '10', '35', '100', '210', '1000', '0.210', '']];
    var work = R.map(function (r, i) {
      var c = g(L);
      var dec = T(c, -250, 0, r[0] + ' × ' + r[1], { size: 34, ltr: true, w: 900, fill: C.ink });
      var f1 = K.frac(c, r[2], r[3], { size: 30, fill: C.violet }), xx = T(c, 0, 0, '×', { size: 30, fill: '#868e96', raw: true }), f2 = K.frac(c, r[4], r[5], { size: 30, fill: C.violet });
      var eq1 = T(c, 0, 0, '=', { size: 32, fill: '#868e96', raw: true }), f3 = K.frac(c, r[6], r[7], { size: 32, fill: C.pink }), eq2 = T(c, 0, 0, '=', { size: 32, fill: '#868e96', raw: true });
      var res = K.chip(sv, c, r[8], { size: 30, ltr: true, bg: '#fff0f6', fill: C.pink, stroke: '#f783ac', shadow: false });
      at(f1, -110, 0); at(xx, -62, 0); at(f2, -14, 0); at(eq1, 40, 0); at(f3, 98, 0); at(eq2, 160, 0); at(res, 236, 0);
      var up = K.flow(sv, c, { x1: -62, y1: -46, x2: 84, y2: -40, bend: -.32, col: C.orange, w: 3, label: r[2] + ' × ' + r[4], lltr: true, ls: 16 }), dn = K.flow(sv, c, { x1: -62, y1: 46, x2: 84, y2: 40, bend: .32, col: C.orange, w: 3, label: r[3] + ' × ' + r[5], lltr: true, ls: 16 });
      var toF = K.flow(sv, c, { x1: -250, y1: 26, x2: -128, y2: 30, bend: .45, col: C.violet, w: 3 }), toR = K.flow(sv, c, { x1: 128, y1: 30, x2: 196, y2: 28, bend: .5, col: C.pink, w: 3 });
      f3.num.full = r[6]; f3.den.full = r[7]; res.full = r[8];
      return { c: c, dec: dec, f1: f1, f2: f2, xx: xx, eq1: eq1, f3: f3, eq2: eq2, res: res, up: up, dn: dn, toF: toF, toR: toR };
    });
    /* جدول پایین */
    var tb = g(L); K.rr(tb, 30, 300, 700, 210, 16, '#fff', '#dee2e6', 2);
    T(tb, 600, 322, 'ضرب', { size: 18, fill: '#868e96' }); T(tb, 380, 322, 'حاصل', { size: 18, fill: '#868e96' }); T(tb, 150, 322, 'تعداد رقم‌های اعشاری', { size: 18, fill: '#868e96' });
    var trows = R.slice(1, 5).map(function (r, i) {
      var c = g(tb), y = 362 + i * 40;
      T(c, 600, y, r[0] + ' × ' + r[1], { size: 24, ltr: true, w: 900 }); T(c, 380, y, r[8], { size: 24, ltr: true, w: 900, fill: C.pink }); T(c, 150, y, r[9], { size: 22, ltr: true, w: 900, fill: C.orange });
      return c;
    });
    var extra = T(tb, 600, 362 + 3 * 40, '', { size: 1 });
    var rule = K.card(sv, L, 690, 120, { fill: '#fff9db', stroke: '#fab005' });
    T(rule, 0, -30, '۱) بدون ممیز ضرب کن', { size: 26, w: 900, fill: C.ink, raw: true }); T(rule, 0, 14, '۲) به تعداد رقم‌های اعشاری هر دو عامل،', { size: 24, w: 800, fill: C.orange, raw: true }); T(rule, 0, 46, 'از سمت راست ممیز بگذار', { size: 24, w: 800, fill: C.orange, raw: true });
    var qm = K.qmark(sv, L), bs = K.burst(L, 18);
    var fs = [[W(0, 'در نمونه'), W(0, 'دو بر ده'), W(0, 'مساوی هشت بر صد'), W(0, 'یعنی هشت صدم')]];
    for (var i = 1; i <= 4; i++) fs.push([0, W(i, 'بر ده'), W(i, 'مساوی'), W(i, 'یعنی')]);
    fs.push([W(4, 'شش دهم ضرب'), W(4, 'شش بر ده'), Wa(cx, 4, 'شش بر ده', 'مساوی'), W(4, 'در هر دو')]);
    var fCnt = [0, W(1, 'عامل اول'), W(2, 'باز هم'), W(3, 'عامل اول'), W(4, 'در هر دو')], fRule = W(5, 'به همین دلیل');
    return function (t, P, x) {
      var sh = Q.draw(t, P, x);
      var two = P(4, fs[5][0], .8);
      work.forEach(function (w, i) {
        var si = i === 5 ? 4 : i;
        var a = i === 0 ? P(0, fs[0][0], .6) * (1 - P(1, 0, .5)) : i === 5 ? two * (1 - P(5, 0, .5)) : P(i, 0, .6) * (1 - P(i + 1, 0, .5));
        if (i === 0) a = Math.max(a, sh * (1 - P(1, 0, .5)));
        op(w.c, a);
        if (i === 4) at(w.c, 410, lerp(200, 140, eio(two)), lerp(1, .8, eio(two))); else if (i === 5) at(w.c, 410, 250, .8); else at(w.c, 410, 200);
        var b = P(si, fs[i][1], .6), m = P(si, fs[i][2], .7), d = P(si, fs[i][3], .7);
        op(w.dec, 1); w.toF.set(b * (1 - m)); pop(w.f1, -110, 0, b); pop(w.xx, -62, 0, b); pop(w.f2, -14, 0, b);
        var m2 = P(si, fs[i][2], 1.8); w.up.set(m2 * (1 - d)); w.dn.set(m2 * (1 - d)); pop(w.eq1, 40, 0, m);
        pop(w.f3, 98, 0, cl(m2 * 3)); K.build(w.f3.num, w.f3.num.full, cl((m2 - .3) / .7)); K.build(w.f3.den, w.f3.den.full, cl((m2 - .3) / .7));
        var d2 = P(si, fs[i][3], 1.6); w.toR.set(d2); pop(w.eq2, 160, 0, d); wb(w.res, 236, 0, d2);
      });
      op(tb, sh);
      trows.forEach(function (r, i) { rise(r, 0, 0, P(i + 1, fCnt[i + 1], .6), 14); });
      pop(qm, 640, 120, (x.wait && x.k <= 1 ? 1 : 0) * sh);
      pop(rule, 410, 196, P(5, fRule, .8));
      bs.set(410, 196, cl((t - (x.cues[5] + fRule * (x.ends[5] - x.cues[5]))) / 1.6));
    };
  };

  /* ───────── ۶) کار در کلاس: ممیزها به شیشه، ضرب، برگشت ممیز ───────── */
  function jarArt(sv, p) {
    var c = g(p);
    S(c, 'path', { d: 'M-46 -50 L46 -50 L52 60 Q52 74 38 74 L-38 74 Q-52 74 -52 60 Z', fill: 'rgba(208,235,255,.7)', stroke: '#4dabf7', 'stroke-width': 3 });
    S(c, 'rect', { x: -52, y: -64, width: 104, height: 18, rx: 6, fill: '#ffa94d', stroke: '#e8590c', 'stroke-width': 2 });
    T(c, 0, 92, 'ممیزها', { size: 20, fill: C.orange, w: 900 });
    var dots = []; for (var i = 0; i < 2; i++) dots.push(S(c, 'circle', { cx: -14 + i * 28, cy: 52, r: 9, fill: C.orange }));
    c.dots = dots; return c;
  }
  A.nofrac = function (sv, cx) {
    var W = Wf(cx), Q = K.qscene(sv, cx, { chips: [['بدون کسر!', .3, '#ffe3e3', C.red]] }), L = Q.layer;
    var jar = jarArt(sv, L); at(jar, 90, 330);
    var P3 = [{ a: '12.4', b: '3.5', p: '4340', r: '43.40', n: 2 }, { a: '2.1', b: '0.8', p: '168', r: '1.68', n: 2 }, { a: '4.5', b: '3.9', p: '1755', r: '17.55', n: 2 }];
    var ms = P3.map(function (o) { var m = K.dmul(sv, L, Object.assign({ size: 46 }, o)); return m; });
    var shelf = g(L), done = P3.map(function (o, i) { return K.chip(sv, shelf, o.a + ' × ' + o.b + ' = ' + o.r, { size: 21, ltr: true, bg: '#fff0f6', fill: C.pink, shadow: false }); });
    var boy = K.kid(sv, L, 690, 330, { s: .75, shirt: '#2f9e44', flip: true });
    var z0 = stepChip(sv, L, '43.40 = 43.4', { size: 24, fill: C.pink, stroke: '#f783ac', bg: '#fff0f6' }), z0l = stepChip(sv, L, 'صفرِ آخرِ اعشار برداشته می‌شود', { ltr: false, size: 16, fill: '#495057', bg: '#f8f9fa', stroke: '#dee2e6' }), fZ = W(1, 'صفرِ آخرِ');
    var qm = K.qmark(sv, L), bs = K.burst(L, 16);
    var F = [
      [W(1, 'بدون ممیز'), W(1, 'چهار هزار و سیصد'), W(1, 'دو رقم اعشاری'), W(1, 'چهل و سه و چهل')],
      [W(2, 'بیست و یک ضرب'), W(2, 'صد و شصت و هشت'), W(2, 'دو رقم اعشاری'), W(2, 'یک و شصت')],
      [W(3, 'چهل و پنج ضرب'), W(3, 'هزار و هفتصد'), W(3, 'دو رقم اعشاری'), W(3, 'هفده و پنجاه')]];
    return function (t, P, x) {
      var sh = Q.draw(t, P, x);
      ms.forEach(function (m, i) {
        var s = i + 1, vis = (i === 0 ? sh : P(s, 0, .5)) * (1 - P(s + 1, 0, .5));
        op(m.g, vis); at(m.g, 420, 170);
        m.set(P(s, F[i][0], 1.2), P(s, F[i][1], 1.8), P(s, F[i][2], 1.4), P(s, F[i][3], .8), { x: 90 - 420, y: 330 - 170 + 30 });
      });
      var inJar = 0; ms.forEach(function (m, i) { var s = i + 1; if (P(s, F[i][0], 1.2) >= 1 && P(s, F[i][3], .3) === 0) inJar = 2; });
      jar.dots.forEach(function (d, i) { d.setAttribute('opacity', inJar > i ? 1 : .1); });
      wb(z0, 420, 345, P(1, fZ, 1.4), 1 - P(2, 0, .5)); wb(z0l, 420, 388, P(1, fZ, 1), 1 - P(2, 0, .5));
      done.forEach(function (c, i) { var a = i === 2 ? P(3, F[2][3] + .1, 1.6) : P(i + 2, 0, 1.6); wb(c, [590, 380, 170][i], 490, a); });
      boy.set(x.clk, { arm2: -150 + Math.sin(x.clk * 4) * 12, jump: [1, 2, 3].some(function (s, i) { var a = P(s, F[i][3], .3); return a > 0 && a < 1; }) ? 1 : 0 });
      op(boy.g, sh);
      pop(qm, 420, 260, (x.wait && x.k <= 1 ? 1 : 0) * sh);
      [1, 2, 3].forEach(function (s, i) { var tt = x.cues[s] + F[i][3] * (x.ends[s] - x.cues[s]); if (t > tt && t < tt + 1.6) bs.set(560, 250, (t - tt) / 1.6); });
      if (![1, 2, 3].some(function (s, i) { var tt = x.cues[s] + F[i][3] * (x.ends[s] - x.cues[s]); return t > tt && t < tt + 1.6; })) bs.set(0, 0, 0);
    };
  };

  /* ───────── ۷) ماشین حساب و الگوی صفرها ───────── */
  function calculator(sv, p) {
    var c = g(p); var body = K.rr(c, -90, -150, 180, 300, 26, '#38d9a9', '#0ca678', 4); body.setAttribute('filter', K.shadow(sv));
    K.rr(c, -72, -132, 144, 62, 10, '#e6fcf5', '#099268', 3);
    var scr = T(c, 60, -100, '0', { size: 30, ltr: true, w: 900, fill: '#087f5b', anchor: 'end' });
    var keys = []; for (var r = 0; r < 4; r++) for (var q = 0; q < 3; q++) keys.push(K.rr(c, -66 + q * 46, -50 + r * 46, 40, 38, 9, '#fff', '#0ca678', 2));
    S(c, 'circle', { cx: -26, cy: -158, r: 7, fill: '#212529' }); S(c, 'circle', { cx: 26, cy: -158, r: 7, fill: '#212529' });
    c.scr = scr; c.keys = keys; return c;
  }
  A.calc = function (sv, cx) {
    var W = Wf(cx), Q = K.qscene(sv, cx, { shrink: W(0, 'در مورد ارتباط'), chips: [['ماشین حساب', .05, '#e6fcf5', '#087f5b'], ['الگوی صفرها؟', W(0, 'الگو'), '#fff3bf', '#7a4b00']] }), L = Q.layer;
    var cal = calculator(sv, L); at(cal, 120, 300);
    /* لغزنده‌های ممیز (یک لغزنده برای هر جمله) */
    var rows = [
      { ds: '0002', p0: 1, steps: [[2, '10 × 0.002 = 0.02'], [3, '100 × 0.002 = 0.2'], [4, '1000 × 0.002 = 2']], lbl: ['× 10', '× 100', '× 1000'], f: ['ده ضرب', 'صد ضرب', 'هزار ضرب'] },
      { ds: '0004', p0: 1, multi: [['0.4', '04', 1, 2, '0.4 × 10 = 4'], ['0.04', '004', 1, 2, '0.04 × 10 = 0.4'], ['0.004', '0004', 1, 2, '0.004 × 10 = 0.04']], f: ['چهار دهم ضرب', 'چهار صدم ضرب', 'چهار هزارم ضرب'] },
      { multi: [['0.009', '0009', 1, 3, '300 × 0.003 = 0.9'], ['0.09', '009', 1, 3, '300 × 0.03 = 9'], ['0.9', '090', 1, 3, '300 × 0.3 = 90']], f: ['سیصد ضرب در سه هزارم', 'سیصد ضرب در سه صدم', 'سیصد ضرب در سه دهم'] }];
    var sl1 = K.slider(sv, L, '0002', { size: 70 });
    var multi = [rows[1].multi, rows[2].multi].map(function (m) { return m.map(function (q) { return K.slider(sv, L, q[1], { size: 54 }); }); });
    var lab = K.chip(sv, L, '× 10', { size: 26, ltr: true, bg: C.orange, fill: '#fff' });
    var outs = [0, 1, 2].map(function (i) { return [0, 1, 2].map(function (j) { var src = i === 0 ? rows[0].steps[j][1] : rows[i].multi[j][4]; return K.chip(sv, L, src, { size: 21, ltr: true, bg: '#fff', fill: C.ink, stroke: '#ced4da', shadow: false }); }); });
    var pre3 = K.chip(sv, L, '3 × 3 = 9 ؛ دو صفرِ 300 : ممیز دو رقم به راست', { size: 19, bg: '#f3f0ff', fill: C.violet, shadow: false });
    var rule = K.card(sv, L, 470, 130, { fill: '#fff9db', stroke: '#fab005' });
    T(rule, 0, -36, 'ضرب در 10 : ممیز 1 رقم به راست', { size: 23, w: 900, fill: C.ink }); T(rule, 0, 0, 'ضرب در 100 : ممیز 2 رقم به راست', { size: 23, w: 900, fill: C.ink }); T(rule, 0, 36, 'ضرب در 1000 : ممیز 3 رقم به راست', { size: 23, w: 900, fill: C.ink });
    var qm = K.qmark(sv, L), bs = K.burst(L, 16);
    var F1 = rows[0].f.map(function (n) { return W(1, n); }), F2 = rows[1].f.map(function (n) { return W(2, n); }), F3 = rows[2].f.map(function (n) { return W(3, n); }), f3b = W(3, 'سه ضرب در سه، نه'), fRule = W(4, 'نتیجه');
    return function (t, P, x) {
      var sh = Q.draw(t, P, x);
      var cur = '0';
      /* ردیف ۱: یک لغزنده، ممیز ۱، ۲، ۳ رقم جلو می‌رود */
      var a1 = P(1, F1[0], 1), a2 = P(1, F1[1], 1), a3 = P(1, F1[2], 1);
      var pos = 1 + a1 + a2 + a3;
      op(sl1.g, Math.max(sh * (1 - P(1, 0, .01) * 0), 0) * (1 - P(2, 0, .5))); at(sl1.g, 470, 150); sl1.set(pos, a1 > 0);
      if (P(1, 0, .1) > 0 && P(2, 0, .1) === 0) { var k = a3 > 0 ? 2 : a2 > 0 ? 1 : a1 > 0 ? 0 : -1; if (k >= 0) { lab.set(rows[0].lbl[k]); cur = rows[0].steps[k][1].split('= ')[1]; } pop(lab, 470, 230, k >= 0 ? 1 : 0); }
      else op(lab, 0);
      /* ردیف ۲ و ۳: سه لغزندهٔ کوچک کنار هم */
      [2, 3].forEach(function (s, ri) {
        var F = s === 2 ? F2 : F3;
        multi[ri].forEach(function (m, j) {
          var q = rows[s - 1].multi[j], a = P(s, F[j], .5), mv = P(s, F[j] + .04, 1.2);
          op(m.g, a * (1 - P(s + 1, 0, .5))); at(m.g, 470, 110 + j * 76); m.set(q[2] + (q[3] - q[2]) * mv, mv > 0);
          if (a > 0 && P(s + 1, 0, .1) === 0) cur = q[4].split('= ')[1];
        });
      });
      wb(pre3, 470, 340, P(3, f3b, 1.8), 1 - P(4, 0, .5));
      /* خروجی هر ردیف */
      outs.forEach(function (row, i) { row.forEach(function (c, j) {
        var F = [F1, F2, F3][i], s = i + 1;
        wb(c, 470, (i === 0 ? 300 : 380) + j * 40, P(s, F[j] + .08, 1.6), 1 - P(s + 1, 0, .5));
      }); });
      cal.scr.textContent = K.fa(cur);
      cal.keys.forEach(function (kk, i) { kk.setAttribute('fill', (Math.floor(x.clk * 3) + i * 5) % 12 === 0 && x.talk ? '#c3fae8' : '#fff'); });
      pop(qm, 470, 190, (x.wait && x.k <= 1 ? 1 : 0) * sh);
      pop(rule, 470, 300, P(4, fRule, .8));
      bs.set(470, 300, cl((t - (x.cues[4] + fRule * (x.ends[4] - x.cues[4]))) / 1.6));
    };
  };

  /* ───────── ۸) جدول ارزش مکانی: رقم ۵ خانه‌به‌خانه ───────── */
  A.place = function (sv, cx) {
    var W = Wf(cx), Q = K.qscene(sv, cx, { chips: [['جدول ارزش مکانی', .1, '#f3f0ff', C.violet]] }), L = Q.layer;
    var heads = ['دهگان', 'یکان', '', 'دهم', 'صدم', 'هزارم'], cwid = [92, 92, 26, 92, 92, 92], x0 = 150, cx0 = [];
    var tb = g(L), xx = x0; heads.forEach(function (h, i) { cx0.push(xx + cwid[i] / 2); xx += cwid[i]; });
    K.rr(tb, x0 - 4, 118, xx - x0 + 8, 300, 14, '#fff', '#ced4da', 2);
    heads.forEach(function (h, i) { if (h) { K.rr(tb, cx0[i] - cwid[i] / 2 + 3, 122, cwid[i] - 6, 36, 8, ['#e7f5ff', '#e7f5ff', '', '#fff4e6', '#fff4e6', '#fff4e6'][i]); T(tb, cx0[i], 141, h, { size: 19, fill: '#495057', w: 800 }); } });
    var rowsV = [[5, '0.005', ''], [4, '0.05', '× 10'], [3, '0.5', '× 100'], [1, '5', '× 1000'], [0, '50', '× 10000']];
    /* ستون رقم ۵ در هر ردیف: 5 = هزارم (ستون ۵)، ... */
    var cols = [5, 4, 3, 1, 0];
    var rowsG = rowsV.map(function (r, i) {
      var c = g(tb), y = 186 + i * 46;
      var zeros = [];
      for (var k = 0; k < 6; k++) { if (k === 2) continue; var show = (k >= 1 && k !== cols[i] && ((k > 2 && k < cols[i]) || (k === 1 && cols[i] > 1))) || (i === 4 && k === 1); if (show) zeros.push(T(c, cx0[k], y, '0', { size: 28, ltr: true, w: 800, fill: '#adb5bd' })); }
      var dot = cols[i] > 1 ? T(c, cx0[2], y, '٫', { size: 30, ltr: true, w: 900, fill: C.orange, raw: true }) : null;
      var lb = r[2] ? K.chip(sv, c, r[2], { size: 18, ltr: true, bg: C.orange, fill: '#fff', shadow: false }) : null; if (lb) at(lb, x0 - 52, y);
      var val = txt(c, xx + 56, y, r[1], { size: 24, ltr: true, w: 900, fill: C.pink });
      var st5 = T(c, cx0[cols[i]], y, '5', { size: 28, ltr: true, w: 900, fill: '#7048e8' });
      return { c: c, y: y, val: val, st5: st5 };
    });
    var five = g(L); S(five, 'circle', { r: 21, fill: '#b197fc', stroke: '#7048e8', 'stroke-width': 3 }); T(five, 0, 1, '5', { size: 28, ltr: true, w: 900, fill: '#fff' });
    S(five, 'circle', { cx: -7, cy: -24, r: 3, fill: '#7048e8' });
    var trail = S(L, 'path', { fill: 'none', stroke: '#b197fc', 'stroke-width': 3, 'stroke-dasharray': '6 6' });
    var ex = [
      { s: 3, f: [W(3, 'شش صدم ضرب در پنجاه'), W(3, 'اول شش صدم'), W(3, 'بعد ضرب در ده')], l: ['0.06 × 50', '0.06 × 5 = 0.30 = 0.3', '0.3 × 10 = 3'] },
      { s: 4, f: [W(4, 'دو هزار ضرب'), W(4, 'دو ضرب در سه دهم'), W(4, 'دو صفر هم')], l: ['2000 × 0.3 = 2 × 0.3 × 1000', '2 × 0.3 = 0.6', '0.6 × 1000 = 600'] },
      { s: 4, f: [W(4, 'و صد ضرب'), W(4, 'ممیز دو رقم'), W(4, 'یک صفر اضافه')], l: ['100 × 0.7', 'ممیز 2 رقم به راست', '100 × 0.7 = 70'] }];
    var exG = ex.map(function (e, i) { return e.l.map(function (s, j) { return K.chip(sv, L, s, { size: j ? 26 : 30, ltr: true, bg: j === 2 ? '#fff0f6' : '#fff', fill: j === 2 ? C.pink : C.ink, stroke: j === 2 ? '#f783ac' : '#ced4da', shadow: j === 0 }); }); });
    var arrows = ex.map(function () { return [K.flow(sv, L, { bend: .35, col: C.orange, w: 4 }), K.flow(sv, L, { bend: .35, col: C.orange, w: 4 })]; });
    var qm = K.qmark(sv, L), bs = K.burst(L, 14);
    var fr = [0, W(1, 'ضرب در ده'), W(1, 'ضرب در صد'), W(2, 'ضرب در هزار'), W(2, 'ضرب در ده هزار')], sr = [1, 1, 1, 2, 2];
    return function (t, P, x) {
      var sh = Q.draw(t, P, x);
      var tbA = sh * (1 - P(3, 0, .7)); op(tb, tbA);
      var fx = cx0[5], fy = rowsG[0].y, last = 0;
      rowsG.forEach(function (r, i) {
        var a = i === 0 ? sh : P(sr[i], fr[i], 1.1);
        op(r.c, i === 0 ? 1 : (a > 0 ? 1 : 0));
        r.c.style.display = a > 0 ? '' : 'none';
        wt(r.val, i === 0 ? P(1, 0, 1.2) : cl((a - .75) / .25));
        var nxt = i < 4 ? P(sr[i + 1], fr[i + 1], 1.1) : 0; op(r.st5, nxt > .05 ? 1 : 0);
        if (i > 0 && a > 0) { var e = eio(a); fx = lerp(cx0[cols[i - 1]], cx0[cols[i]], e); fy = lerp(rowsG[i - 1].y, r.y, e) - Math.sin(e * Math.PI) * 50; last = i;
          trail.setAttribute('d', 'M' + cx0[cols[i - 1]] + ' ' + rowsG[i - 1].y + ' Q' + ((cx0[cols[i - 1]] + cx0[cols[i]]) / 2) + ' ' + (rowsG[i - 1].y - 50) + ' ' + cx0[cols[i]] + ' ' + r.y); }
      });
      at(five, fx, fy, 1, 0); op(five, tbA); op(trail, tbA * (last > 0 ? .8 : 0));
      pop(qm, 640, 70, (x.wait && x.k <= 1 ? 1 : 0) * sh);
      /* عبارت‌ها */
      ex.forEach(function (e, i) {
        var base = i === 2 ? 560 : (i === 1 ? 380 : 380), yy = i === 2 ? [150, 255, 350] : [150, 255, 350], xcol = i === 0 ? 380 : i === 1 ? 230 : 560;
        var gone = i === 0 ? P(4, 0, .5) : 0;
        e.l.forEach(function (s, j) { wb(exG[i][j], xcol, yy[j], P(e.s, e.f[j] + (j ? .015 : 0), 1.8), 1 - gone); });
        arrows[i].forEach(function (ar, j) { ar.set(P(e.s, e.f[j + 1] - .01, .7) * (1 - gone), xcol - 70, yy[j] + 24, xcol - 70, yy[j + 1] - 24); });
      });
      var tt = x.cues[4] + ex[1].f[2] * (x.ends[4] - x.cues[4]); bs.set(230, 350, cl((t - tt - .6) / 1.6));
    };
  };

  /* ───────── ۹) ضرب و مرتب کردن: جعبه‌ها از کوچک به بزرگ ───────── */
  A.order = function (sv, cx) {
    var W = Wf(cx), Q = K.qscene(sv, cx, { chips: [['اول ضرب', .2, '#e7f5ff', C.blue], ['بعد مرتب کن', .6, '#fff3bf', '#7a4b00']] }), L = Q.layer;
    var B = [
      ['0.5 × 500', '250', 1, 'پنج دهم ضرب', 'دویست و پنجاه', '#ff8787'], ['0.4 × 500', '200', 1, 'چهار دهم ضرب', 'دویست. سه', '#ffa94d'], ['0.3 × 200', '60', 1, 'سه دهم ضرب در دویست', 'شصت', '#ffd43b'],
      ['0.2 × 900 × 0.6', '108', 2, 'دو دهم ضرب', 'خنثی می‌کنند: صد و هشت', '#69db7c'], ['0.3 × 0.07', '0.021', 2, 'سه دهم ضرب در هفت', 'بیست و یک هزارم', '#4dabf7'], ['6000 × 0.08', '480', 2, 'شش هزار ضرب', 'چهارصد و هشتاد', '#b197fc']];
    var order = [4, 2, 3, 1, 0, 5];   /* از کوچک به بزرگ */
    var boxes = B.map(function (b, i) {
      var v = parseFloat(b[1]), sz = 54 + Math.sqrt(v) * 2.6, c = g(L);
      var lid = K.rr(c, -sz / 2 - 6, -sz / 2 - 14, sz + 12, 16, 5, b[5]); lid.setAttribute('filter', K.shadow(sv, 3));
      K.rr(c, -sz / 2, -sz / 2, sz, sz, 8, b[5]); S(c, 'rect', { x: -6, y: -sz / 2 - 14, width: 12, height: sz + 14, fill: 'rgba(255,255,255,.55)' });
      var tag = K.chip(sv, c, b[1], { size: 22, ltr: true, bg: '#fff', fill: C.pink, shadow: false }); at(tag, 0, 4);
      var ex = T(c, 0, -sz / 2 - 34, b[0], { size: 19, ltr: true, w: 800, fill: '#495057' });
      return { c: c, sz: sz, tag: tag, ex: ex, fa: W(b[2], b[3]), fr: W(b[2], b[4]) - .03, s: b[2] };
    });
    var Z = 'دو صفر − یک رقم اعشاری = یک صفر';
    var WK = [[['5 × 5 = 25', 'پنج ضرب در پنج'], [Z, 'دو صفر و یک']], [['4 × 5 = 20', 'چهار ضرب در پنج'], [Z, 'باز یک صفر']], [['3 × 2 = 6', 'سه ضرب در دو'], [Z, 'شش؛ یک صفر']],
      [['2 × 9 = 18 → 180', 'دو ضرب در نه'], ['18 × 6 = 108 ، صفر و رقم اعشاری خنثی', 'هجده ضرب در شش']], [['3 × 7 = 21', 'سه ضرب در هفت'], ['1 + 2 = 3 رقم اعشاری ← 0.021', 'روی هم سه رقم']], [['6 × 8 = 48', 'شش ضرب در هشت'], ['سه صفر − دو رقم اعشاری = یک صفر', 'سه صفر و دو']]];
    var wk = WK.map(function (q, i) { var s2 = B[i][2]; return q.map(function (l, j) { var c = stepChip(sv, L, l[0], { ltr: !/[آ-ی]/.test(l[0].replace(/[0-9 ×=+→.−-]/g, '')), size: j ? 17 : 21, fill: j ? '#495057' : C.ink, bg: j ? '#f8f9fa' : '#fff' }); c.f = W(s2, l[1]); return c; }); });
    var chain = K.chip(sv, L, '0.021 < 60 < 108 < 200 < 250 < 480', { size: 30, ltr: true, bg: '#fff0f6', fill: C.pink, stroke: '#f783ac' });
    var lts = [0, 1, 2, 3, 4].map(function () { return T(L, 0, 0, '<', { size: 30, ltr: true, w: 900, fill: C.violet, raw: true }); });
    var qm = K.qmark(sv, L), bs = K.burst(L, 18);
    var fSort = W(3, 'از کوچک');
    return function (t, P, x) {
      var sh = Q.draw(t, P, x);
      var so = P(3, fSort, 1.6);
      var xsOrd = [60, 160, 268, 386, 512, 656];
      boxes.forEach(function (b, i) {
        var a = P(b.s, b.fa, .6), r = P(b.s, b.fr, 1.3);
        var hx = [600, 380, 160][i % 3], hy = i < 3 ? 200 : 380;
        var rank = order.indexOf(i), ox = xsOrd[rank], oy = 440 - b.sz / 2;
        var e = eio(cl(so * 1.4 - rank * .07));
        pop(b.c, lerp(hx, ox, e), lerp(hy, oy, e), Math.max(a, sh), lerp(1, .9, e));
        op(b.tag, cl(r * 4)); K.build(b.tag, b.tag.full, r); op(b.ex, 1 - e * .9);
      });
      wk.forEach(function (q, i) {
        var s2 = B[i][2], nx = boxes[i + 1], end = nx && nx.s === s2 ? P(s2, nx.fa - .01, .3) : P(s2 + 1, 0, .4);
        q.forEach(function (c, j) { wb(c, 380, 462 + j * 38, P(s2, c.f, 1.4), 1 - end); });
      });
      lts.forEach(function (l, i) { at(l, (xsOrd[i] + xsOrd[i + 1]) / 2 + 4, 470); op(l, cl(so * 2 - 1)); });
      wb(chain, 400, 190, cl(so * 1.6 - .6));
      pop(qm, 380, 300, (x.wait && x.k <= 1 ? 1 : 0) * sh);
      bs.set(380, 360, cl((t - (x.cues[3] + fSort * (x.ends[3] - x.cues[3])) - 1.6) / 1.6));
    };
  };

  /* ───────── ۱۰) اول تقریبی، بعد دقیق: هدف‌گیری ───────── */
  A.estimate = function (sv, cx) {
    var W = Wf(cx), Q = K.qscene(sv, cx, { chips: [['اول: پاسخ تقریبی', W(0, 'پاسخ تقریبی'), '#e7f5ff', C.blue], ['بعد: دقیق', W(0, 'برای بررسی'), '#fff0f6', C.pink]] }), L = Q.layer;
    var D = [
      ['13.56 × 15.73', '14 × 16 = 224', '213.2988', 224, 213.2988, 300, 'دقیق', '1356 × 1573 = 2132988', '2 + 2 = 4'],
      ['4.23 × 21.9', '4 × 22 = 88', '92.637', 88, 92.637, 120, 'دقیق', '423 × 219 = 92637', '2 + 1 = 3'],
      ['8.9 × 11.01', '9 × 11 = 99', '97.989', 99, 97.989, 120, 'دقیق', '89 × 1101 = 97989', '1 + 2 = 3'],
      ['5.2 × 0.84', '5 × 1 = 5', '4.368', 5, 4.368, 8, 'دقیق', '52 × 84 = 4368', '1 + 2 = 3']];
    var cards = D.map(function (d, i) {
      var c = g(L);
      var hd = K.chip(sv, c, d[0], { size: 32, ltr: true, bg: '#fff', stroke: '#ced4da' }); at(hd, 0, -150);
      var est = K.card(sv, c, 300, 96, { fill: '#e7f5ff', stroke: '#74c0fc' }); at(est, -165, -50); T(est, 0, -24, 'تقریبی', { size: 20, fill: C.blue, raw: true }); var et = txt(est, 0, 16, d[1], { size: 26, ltr: true, w: 900, fill: C.blue });
      var exa = K.card(sv, c, 300, 96, { fill: '#fff0f6', stroke: '#f783ac' }); at(exa, 165, -50); T(exa, 0, -24, 'دقیق', { size: 20, fill: C.pink, raw: true }); var xt = txt(exa, 0, 16, d[2], { size: 28, ltr: true, w: 900, fill: C.pink });
      var fE = K.flow(sv, c, { x1: -70, y1: -124, x2: -165, y2: -102, bend: .3, col: C.blue, w: 3 }), fX = K.flow(sv, c, { x1: 70, y1: -124, x2: 165, y2: -102, bend: -.3, col: C.pink, w: 3 });
      /* محور کوچک برای نشان دادن نزدیکی */
      var ax = g(c); S(ax, 'line', { x1: -300, x2: 300, y1: 70, y2: 70, stroke: '#868e96', 'stroke-width': 3 });
      T(ax, -300, 98, '0', { size: 18, ltr: true, fill: '#868e96' }); T(ax, 300, 98, String(d[5]), { size: 18, ltr: true, fill: '#868e96' });
      var pe = g(ax); S(pe, 'path', { d: 'M0 0 L-10 -22 L10 -22 Z', fill: C.blue }); S(pe, 'circle', { cy: -28, r: 10, fill: C.blue });
      var px = g(ax); S(px, 'path', { d: 'M0 0 L-10 22 L10 22 Z', fill: C.pink }); S(px, 'circle', { cy: 28, r: 10, fill: C.pink });
      var near = K.chip(sv, c, 'نزدیک ✓', { size: 22, bg: C.green, fill: '#fff', shadow: false });
      var dg = stepChip(sv, c, d[7], { size: 18, fill: C.pink, stroke: '#f783ac' }), dn = stepChip(sv, c, d[8] + ' رقم اعشاری', { ltr: false, size: 17, fill: '#495057', bg: '#f8f9fa' });
      return { dg: dg, dn: dn, c: c, hd: hd, est: est, exa: exa, ax: ax, pe: pe, px: px, near: near, d: d, et: et, xt: xt, fE: fE, fX: fX };
    });
    var qm = K.qmark(sv, L), bs = K.burst(L, 14);
    var F = [1, 2, 3, 4].map(function (i) { return [W(i, 'تقریبی'), W(i, 'دقیق'), W(i, 'رقم اعشاری')]; });
    return function (t, P, x) {
      var sh = Q.draw(t, P, x);
      cards.forEach(function (cd, i) {
        var s = i + 1, vis = (i === 0 ? Math.max(sh * (1 - P(1, .0, .3) * 0), 0) : P(s, 0, .5)) * (1 - P(s + 1, 0, .5));
        op(cd.c, vis); at(cd.c, 380, 300);
        pop(cd.hd, 0, -150, i === 0 ? sh : P(s, 0, .6));
        var a1 = P(s, F[i][0], .6), a2 = P(s, F[i][2], .7);
        cd.fE.set(P(s, F[i][0] - .03, .6)); cd.fX.set(P(s, F[i][2] - .03, .6));
        pop(cd.est, -165, -50, a1); pop(cd.exa, 165, -50, a2); op(cd.ax, a1);
        K.build(cd.et, cd.et.full, P(s, F[i][0], 1.8)); K.build(cd.xt, cd.xt.full, P(s, F[i][2], 1.6));
        var X = function (v) { return -300 + 600 * v / cd.d[5]; };
        at(cd.pe, X(cd.d[3]), 70 - (1 - eo(a1)) * 60); at(cd.px, X(cd.d[4]), 70 + (1 - eo(a2)) * 60); op(cd.px, a2);
        wb(cd.dg, 120, 136, P(s, F[i][1], 2)); wb(cd.dn, -150, 136, P(s, F[i][2] - .02, 1));
        pop(cd.near, 0, 190, P(s, F[i][2] + .12, .6));
      });
      pop(qm, 380, 260, (x.wait && x.k <= 1 ? 1 : 0) * sh);
      var tt = x.cues[4] + W(4, 'همهٔ جواب‌ها') * (x.ends[4] - x.cues[4]); bs.set(380, 300, cl((t - tt) / 1.6));
    };
  };

  /* ───────── ۱۱) مساحت شکل‌ها ───────── */
  A.areas = function (sv, cx) {
    var W = Wf(cx), Q = K.qscene(sv, cx, { chips: [['مساحت = ؟', .3, '#ebfbee', C.green]] }), L = Q.layer;
    function shape(pts, col, fill) {
      var c = g(L), d = 'M' + pts.map(function (p) { return p.join(' '); }).join(' L') + ' Z';
      var f = S(c, 'path', { d: d, fill: fill, opacity: 0 }), s = S(c, 'path', { d: d, fill: 'none', stroke: col, 'stroke-width': 4, 'stroke-linejoin': 'round' });
      var len = 0; for (var i = 0; i < pts.length; i++) { var a = pts[i], b = pts[(i + 1) % pts.length]; len += Math.hypot(a[0] - b[0], a[1] - b[1]); }
      s.setAttribute('stroke-dasharray', len); c.f = f; c.s = s; c.len = len; return c;
    }
    var sq = shape([[50, 160], [202, 160], [202, 312], [50, 312]], '#e8590c', '#ffd8a8');
    var re = shape([[240, 190], [475, 190], [475, 295], [240, 295]], '#1c7ed6', '#a5d8ff');
    var pa = shape([[545, 165], [725, 165], [690, 321], [510, 321]], '#2b8a3e', '#b2f2bb');
    var hgt = S(L, 'line', { x1: 690, y1: 165, x2: 690, y2: 321, stroke: '#2b8a3e', 'stroke-width': 3, 'stroke-dasharray': '7 6' });
    var labs = [[sq, [[126, 145, '1.9'], [222, 236, '1.9']]], [re, [[357, 175, '4.7'], [497, 242, '2.1']]], [pa, [[600, 340, '4.5'], [664, 246, '3.9']]]].map(function (q) { return q[1].map(function (l) { var c = T(L, l[0], l[1], l[2], { size: 22, ltr: true, w: 900, fill: '#495057' }); return c; }); });
    var res = [['1.9 × 1.9 = 3.61', 126, '#e8590c', W(1, 'سه و شصت')], ['4.7 × 2.1 = 9.87', 357, '#1c7ed6', W(2, 'نه و هشتاد')], ['4.5 × 3.9 = 17.55', 617, '#2b8a3e', W(3, 'هفده و پنجاه')]].map(function (r) {
      var c = K.chip(sv, L, r[0], { size: 21, ltr: true, bg: '#fff', fill: r[2], stroke: r[2] }); c.f = r[3]; c.x = r[1]; return c;
    });
    var dgs = [['19 × 19 = 361', W(1, 'نوزده ضرب')], ['47 × 21 = 987', W(2, 'چهل و هفت ضرب')], ['45 × 39 = 1755', W(3, 'چهل و پنج ضرب')]].map(function (q, i) { var c = stepChip(sv, L, q[0], { size: 19, fill: ['#e8590c', '#1c7ed6', '#2b8a3e'][i] }); c.f = q[1]; return c; });
    var forms = [['ضلع × ضلع', 126], ['طول × عرض', 357], ['قاعده × ارتفاع', 617]].map(function (q) { var c = K.chip(sv, L, q[0], { size: 18, bg: '#f8f9fa', fill: '#495057', shadow: false }); c.x = q[1]; return c; });
    var down = [126, 357, 617].map(function () { return K.flow(sv, L, { bend: 0, col: '#adb5bd', w: 3 }); }), dTop = [326, 310, 352];
    var qm = K.qmark(sv, L), bs = K.burst(L, 14);
    return function (t, P, x) {
      var sh = Q.draw(t, P, x);
      [sq, re, pa].forEach(function (s, i) {
        var dr = i === 0 ? sh : 1, a = sh;
        s.s.setAttribute('stroke-dashoffset', (s.len * (1 - a)).toFixed(1));
        var fl = P(i + 1, .25, 2.2);
        s.f.setAttribute('opacity', (.85 * fl).toFixed(2));
        labs[i].forEach(function (l) { op(l, sh); });
        down[i].set(P(i + 1, 0, .6), forms[i].x, dTop[i], forms[i].x, 380);
        wb(forms[i], forms[i].x, 400, P(i + 1, .02, 1.2));
        wb(dgs[i], res[i].x, 448, P(i + 1, dgs[i].f, 1.6));
        wb(res[i], res[i].x, 494, P(i + 1, res[i].f - .04, 2));
      });
      op(hgt, P(3, 0, .6));
      pop(qm, 380, 90, (x.wait && x.k <= 1 ? 1 : 0) * sh);
      var tt = x.cues[3] + res[2].f * (x.ends[3] - x.cues[3]); bs.set(617, 494, cl((t - tt) / 1.6));
    };
  };

  /* ───────── ۱۲) خرید میوه ───────── */
  function crate(sv, p, col, dark) {
    var c = g(p);
    for (var i = 0; i < 7; i++) { var fx = -48 + (i % 4) * 32 + (i > 3 ? 16 : 0), fy = i > 3 ? -40 : -22; S(c, 'circle', { cx: fx, cy: fy, r: 17, fill: col, stroke: dark, 'stroke-width': 2 }); S(c, 'circle', { cx: fx - 5, cy: fy - 6, r: 4, fill: '#fff', opacity: .6 }); S(c, 'path', { d: 'M' + fx + ' ' + (fy - 16) + ' q4 -8 10 -6', fill: 'none', stroke: '#2b8a3e', 'stroke-width': 3 }); }
    K.rr(c, -78, -12, 156, 62, 8, '#d9a066', '#a0612b', 3); S(c, 'line', { x1: -78, x2: 78, y1: 10, y2: 10, stroke: '#a0612b', 'stroke-width': 2 }); S(c, 'line', { x1: -78, x2: 78, y1: 30, y2: 30, stroke: '#a0612b', 'stroke-width': 2 });
    return c;
  }
  A.fruit = function (sv, cx) {
    var W = Wf(cx), Q = K.qscene(sv, cx, { shrink: W(0, 'سیب، سه'), chips: [['آقای بهرامی چند تومان بپردازد؟', W(0, 'چند تومان'), '#fff3bf', '#7a4b00']] }), L = Q.layer;
    var F = [['سیب', '3.4', '2500', '8500', '#ff6b6b', '#c92a2a', W(0, 'سیب، سه'), 1, W(1, 'هشت هزار و پانصد')],
      ['پرتقال', '5.6', '3200', '17920', '#ffa94d', '#d9480f', W(0, 'پرتقال، پنج'), 2, W(2, 'هفده هزار')],
      ['نارنگی', '3.75', '4300', '16125', '#ffc078', '#e8590c', W(0, 'نارنگی، سه'), 3, W(3, 'شانزده هزار و صد و بیست و پنج تومان')]];
    var xs = [600, 380, 160];
    var FW = [[['34 × 25 = 850', W(1, 'سی و چهار ضرب')], ['یک صفر می‌ماند', W(1, 'دو صفر و یک')]], [['56 × 32 = 1792', W(2, 'پنجاه و شش ضرب')], ['یک صفر می‌ماند', W(2, 'یک صفر می‌ماند')]], [['375 × 43 = 16125', W(3, 'سیصد و هفتاد و پنج ضرب')], ['صفرها و اعشار خنثی', W(3, 'دو صفر و دو')]]];
    var fw = FW.map(function (q) { return q.map(function (l, j) { var c = stepChip(sv, L, l[0], { ltr: !j, size: j ? 15 : 18, fill: j ? '#495057' : C.ink, bg: j ? '#f8f9fa' : '#fff' }); c.f = l[1]; return c; }); });
    var cr = F.map(function (f, i) {
      var c = g(L); var b = crate(sv, c, f[4], f[5]);
      var nm = K.chip(sv, c, f[0], { size: 22, bg: f[5], fill: '#fff', shadow: false }); at(nm, 0, -86);
      var kg = K.chip(sv, c, f[1] + ' کیلوگرم', { size: 18, bg: '#fff', fill: '#495057', stroke: '#dee2e6', shadow: false }); at(kg, 0, 76);
      var pr = K.chip(sv, c, 'هر کیلو ' + f[2] + ' تومان', { size: 16, bg: '#fff9db', fill: '#7a4b00', shadow: false }); at(pr, 0, 110);
      var mul = K.chip(sv, L, f[1] + ' × ' + f[2], { size: 22, ltr: true, bg: '#fff', stroke: f[4] });
      var res = K.chip(sv, L, f[3] + ' تومان', { size: 24, bg: f[5], fill: '#fff' });
      var glow = K.rr(c, -92, -110, 184, 240, 20, 'none', '#fab005', 5); glow.setAttribute('stroke-dasharray', '10 8');
      var fk = K.fly(sv, L, f[1], { stroke: f[4] }), fp = K.fly(sv, L, f[2], { stroke: f[4] }), sumA = K.flow(sv, L, { bend: i === 1 ? 0 : (i === 0 ? -.25 : .25), col: '#51cf66', w: 3 });
      return { c: c, mul: mul, res: res, glow: glow, f: f, fk: fk, fp: fp, sumA: sumA };
    });
    var rc = K.card(sv, L, 470, 58, { fill: '#fff', stroke: '#51cf66', sw: 4 });
    var rcT = txt(rc, 0, 0, '8500 + 17920 + 16125 = 42545', { size: 26, w: 900, fill: C.green, ltr: true });
    var ans = K.chip(sv, L, '42545 تومان', { size: 26, bg: C.green, fill: '#fff' });
    var qm = K.qmark(sv, L), bs = K.burst(L, 20);
    var fSum = W(4, 'جمع'), fAns = W(4, 'آقای بهرامی باید');
    return function (t, P, x) {
      var sh = Q.draw(t, P, x);
      cr.forEach(function (c, i) {
        var f = c.f, a = P(0, f[6], .7);
        pop(c.c, xs[i], 226, a);
        var on = P(f[7], 0, .4) * (1 - P(f[7] + 1, 0, .4));
        op(c.glow, on * (.6 + .4 * Math.sin(x.clk * 5)));
        var fl = P(f[7], .02, 1.1); c.fk.set(fl, xs[i], 302, xs[i] - 40, 372, 40); c.fp.set(cl(fl * 1.1 - .1), xs[i], 336, xs[i] + 44, 372, 40);
        wb(c.mul, xs[i], 372, cl((fl - .8) / .2) > 0 ? P(f[7], .02, 2.2) : 0);
        var rA = P(f[7], f[8] - .03, 1.6);
        fw[i].forEach(function (w, j) { wb(w, xs[i], 412 + j * 34, P(f[7], w.f, 1.4), 1 - cl(rA * 3)); });
        wb(c.res, xs[i], 412, rA);
        c.sumA.set(P(4, fSum - .02, .9), xs[i], 432, 320 + (xs[i] - 380) * .5, 448);
      });
      pop(qm, 380, 60, 0);
      pop(rc, 320, 482, P(4, fSum, .8)); K.build(rcT, rcT.full, P(4, fSum + .02, 3));
      wb(ans, 640, 482, P(4, fAns - .02, 1.4));
      var tt = x.cues[4] + fAns * (x.ends[4] - x.cues[4]); bs.set(640, 482, cl((t - tt) / 1.6));
      if (x.wait && x.k <= 1) pop(qm, 380, 480, 1);
    };
  };

  /* ───────── ۱۳) ماشین‌های ضرب ───────── */
  A.machines = function (sv, cx) {
    var W = Wf(cx), Q = K.qscene(sv, cx, { shrink: W(0, 'جاهای خالی'), chips: [['× 0.9', W(0, 'ضرب در نه دهم'), '#e7f5ff', C.blue, true], ['× 1.1', W(0, 'ضرب در یک و یک دهم'), '#fff4e6', C.orange, true]] }), L = Q.layer;
    var rowsV = [['50', '45', '40.5', '36.45', '32.805'], ['50', '55', '60.5', '66.55', '73.205']], ops = ['× 0.9', '× 1.1'], ys = [190, 380], colz = [[C.blue, '#a5d8ff', '#e7f5ff'], [C.orange, '#ffc078', '#fff4e6']];
    var xs = [60, 225, 390, 555, 712], mx = [142, 307, 472, 634];
    var R = rowsV.map(function (vals, r) {
      var balls = vals.map(function (v, i) {
        var c = g(L), val = parseFloat(v), rad = 22 + val * .35;
        S(c, 'circle', { r: rad, fill: colz[r][1], stroke: colz[r][0], 'stroke-width': 3 }); S(c, 'circle', { cx: -rad * .35, cy: -rad * .35, r: rad * .25, fill: '#fff', opacity: .55 });
        T(c, 0, 2, v, { size: 20, ltr: true, w: 900, fill: C.ink });
        return c;
      });
      var machs = mx.map(function (x0) {
        var c = g(L); K.rr(c, -34, -34, 68, 68, 12, colz[r][2], colz[r][0], 3);
        var gear = g(c); for (var k = 0; k < 8; k++) S(gear, 'rect', { x: -3, y: -16, width: 6, height: 7, fill: colz[r][0], transform: 'rotate(' + k * 45 + ')' }); S(gear, 'circle', { r: 11, fill: colz[r][0] }); S(gear, 'circle', { r: 4, fill: '#fff' });
        at(gear, 0, -6); var lb = T(c, 0, 22, ops[r], { size: 15, ltr: true, w: 900, fill: colz[r][0] });
        c.gear = gear; return c;
      });
      var cmp = K.chip(sv, L, r ? '1.1 > 1' : '0.9 < 1', { size: 22, ltr: true, bg: colz[r][0], fill: '#fff', shadow: false });
      var trend = K.chip(sv, L, r ? 'بزرگ‌تر شد' : 'کوچک‌تر شد', { size: 22, bg: r ? '#fff4e6' : '#e7f5ff', fill: colz[r][0], stroke: colz[r][0] });
      var calc = vals.slice(0, 4).map(function (v, i) { return K.chip(sv, L, v + ' ' + ops[r] + ' = ' + vals[i + 1], { size: 17, ltr: true, bg: '#fff', fill: colz[r][0], stroke: colz[r][1], shadow: false }); });
      return { balls: balls, machs: machs, cmp: cmp, trend: trend, calc: calc };
    });
    var MW = [[['50 × 9 = 450', '1 رقم اعشاری، صفر آخر برداشته ← 45'], ['45 × 9 = 405', '1 رقم اعشاری ← 40.5'], ['405 × 9 = 3645', '2 رقم اعشاری ← 36.45'], ['3645 × 9 = 32805', '3 رقم اعشاری ← 32.805']],
      [['50 × 11 = 550', '1 رقم اعشاری، صفر آخر برداشته ← 55'], ['55 × 11 = 605', '1 رقم اعشاری ← 60.5'], ['605 × 11 = 6655', '2 رقم اعشاری ← 66.55'], ['6655 × 11 = 73205', '3 رقم اعشاری ← 73.205']]];
    var mw = MW.map(function (row) { return row.map(function (q) { return [stepChip(sv, L, q[0], { size: 19 }), stepChip(sv, L, q[1], { ltr: false, size: 16, fill: '#495057', bg: '#f8f9fa' })]; }); });
    var rule = K.chip(sv, L, 'ضرب در کمتر از 1 : کوچک‌تر  ؛  ضرب در بیشتر از 1 : بزرگ‌تر', { size: 20, bg: '#fff9db', fill: '#7a4b00', stroke: '#fab005' });
    var qm = K.qmark(sv, L), bs = K.burst(L, 18);
    var F = [[W(1, 'پنجاه ضرب در نه دهم'), W(1, 'چهل و پنج ضرب'), W(1, 'چهل و پنج دهم ضرب'), W(1, 'و سی و شش و چهل و پنج صدم ضرب')], [W(2, 'پنجاه ضرب در یک'), W(2, 'پنجاه و پنج ضرب'), W(2, 'شصت و پنج دهم ضرب'), W(2, 'و آخری')]];
    var FD = [[W(1, 'پنجاه ضرب در نه،'), W(1, 'چهل و پنج ضرب در نه،'), W(1, 'چهارصد و پنج ضرب در نه'), W(1, 'سه هزار و ششصد و چهل و پنج ضرب')], [W(2, 'پنجاه ضرب در یازده'), W(2, 'پنجاه و پنج ضرب در یازده'), W(2, 'ششصد و پنج ضرب در یازده'), W(2, 'شش هزار و ششصد و پنجاه و پنج ضرب')]];
    var FN = FD.map(function (row, r) { return row.map(function (f, i) { return Wa(cx, r + 1, [['پنجاه ضرب در نه،', 'چهل و پنج ضرب در نه،', 'چهارصد و پنج ضرب در نه', 'سه هزار و ششصد و چهل و پنج ضرب'], ['پنجاه ضرب در یازده', 'پنجاه و پنج ضرب در یازده', 'ششصد و پنج ضرب در یازده', 'شش هزار و ششصد و پنجاه و پنج ضرب']][r][i], 'رقم اعشاری'); }); });
    var fc = [W(1, 'نه دهم از یک'), W(2, 'یک و یک دهم از یک')], fT = [W(3, 'کوچک‌تر شدند'), W(3, 'بزرگ‌تر')], fR = W(3, 'ضرب در عددی کمتر');
    return function (t, P, x) {
      var sh = Q.draw(t, P, x);
      R.forEach(function (row, r) {
        var s = r + 1;
        row.machs.forEach(function (m, i) {
          var a = sh, run = P(s, F[r][i], 1.2); pop(m, mx[i], ys[r], a);
          m.gear.setAttribute('transform', 'translate(0 -6) rotate(' + (run > 0 && run < 1 ? x.clk * 300 : 0).toFixed(0) + ')');
        });
        row.balls.forEach(function (b, i) {
          if (i === 0) { pop(b, xs[0], ys[r], sh); return; }
          var run = P(s, F[r][i - 1], 1.2);
          var xx = run < .5 ? lerp(xs[i - 1], mx[i - 1], eio(run * 2)) : lerp(mx[i - 1], xs[i], eio(run * 2 - 1));
          op(b, run > .5 ? 1 : 0); at(b, xx, ys[r], run > .5 ? K.back(cl((run - .5) * 2)) : .001);
        });
        var cur = -1; row.calc.forEach(function (c, i) { if (P(s, F[r][i], .1) > 0) cur = i; });
        row.calc.forEach(function (c, i) { wb(c, mx[i], ys[r] + 66, i === cur ? P(s, F[r][i], 1.6) : 0, 1 - P(3, 0, .4)); });
        mw[r].forEach(function (q, i) {
          var nx = i < 3 ? P(s, F[r][i + 1] - .01, .3) : P(s + 1, 0, .4), y0 = r ? 486 : 296;
          wb(q[0], 520, y0, P(s, FD[r][i], 1.6), 1 - nx); wb(q[1], 250, y0, P(s, FN[r][i], 1.2), 1 - nx);
        });
        pop(row.cmp, 380, ys[r] - (r ? 70 : 78), P(s, fc[r], .6));
        pop(row.trend, 380, ys[r] + (r ? 78 : 66), P(3, fT[r], .7));
      });
      pop(rule, 380, 496, P(3, fR, .8));
      pop(qm, 380, 290, (x.wait && x.k <= 1 ? 1 : 0) * sh);
      var tt = x.cues[3] + fR * (x.ends[3] - x.cues[3]); bs.set(380, 480, cl((t - tt) / 1.6));
    };
  };

  /* ───────── ۱۴) برچسب بطری آب ───────── */
  A.label = function (sv, cx) {
    var W = Wf(cx), Q = K.qscene(sv, cx, { chips: [['30 بطری در ماه', W(0, 'سی بطری'), '#e7f5ff', C.blue]] }), L = Q.layer;
    var bt = g(L);
    S(bt, 'path', { d: 'M-22 -160 L22 -160 L22 -130 Q70 -110 70 -60 L70 150 Q70 170 50 170 L-50 170 Q-70 170 -70 150 L-70 -60 Q-70 -110 -22 -130 Z', fill: 'rgba(165,216,255,.5)', stroke: '#339af0', 'stroke-width': 4 });
    K.rr(bt, -26, -178, 52, 22, 6, '#1c7ed6');
    K.rr(bt, -66, -30, 132, 150, 12, '#fff', '#74c0fc', 3);
    T(bt, 0, -10, 'میلی‌گرم در لیتر', { size: 13, fill: '#1864ab', w: 800 });
    var lrows = [['کلسیم', '9.6'], ['منیزیم', '3.2'], ['سدیم', '4.6']].map(function (r, i) { var c = g(bt); var hl = K.rr(c, -62, 12 + i * 34, 124, 30, 8, '#fff3bf'); T(c, 30, 27 + i * 34, r[0], { size: 16, w: 800 }); T(c, -32, 27 + i * 34, r[1], { size: 17, ltr: true, w: 900, fill: C.blue }); c.hl = hl; return c; });
    at(bt, 130, 300);
    /* ۳۰ بطری کوچک */
    var mini = g(L), minis = [];
    for (var i = 0; i < 30; i++) { var m = g(mini); S(m, 'path', { d: 'M-4 -14 L4 -14 L4 -9 Q10 -6 10 0 L10 14 L-10 14 L-10 0 Q-10 -6 -4 -9 Z', fill: '#a5d8ff', stroke: '#339af0', 'stroke-width': 1.5 }); at(m, 290 + (i % 10) * 30, 130 + Math.floor(i / 10) * 40); minis.push(m); }
    var x30 = K.chip(sv, L, '× 30', { size: 26, ltr: true, bg: C.blue, fill: '#fff' });
    var res = [['کلسیم: 9.6 × 30 = 288 میلی‌گرم', W(1, 'دویست و هشتاد و هشت میلی‌گرم'), W(1, 'کلسیم در هر')], ['منیزیم: 3.2 × 30 = 96 میلی‌گرم', W(2, 'نود و شش میلی‌گرم'), W(2, 'منیزیم')], ['سدیم: 4.6 × 30 = 138 میلی‌گرم', W(3, 'صد و سی و هشت میلی‌گرم'), W(3, 'سدیم')]].map(function (r) { var c = K.chip(sv, L, r[0], { size: 21, bg: '#fff', fill: C.ink, stroke: '#74c0fc' }); c.f = r[1]; c.h = r[2]; return c; });
    var arr = [0, 1, 2].map(function () { return K.flow(sv, L, { bend: -.2, col: '#74c0fc', w: 3 }); });
    var tricks = [['96 × 3 = 288 ، یک صفر و یک رقم اعشاری خنثی', W(1, 'نود و شش ضرب در سه')], ['32 × 3 = 96 ، یک صفر و یک رقم اعشاری خنثی', W(2, 'سی و دو ضرب')], ['46 × 3 = 138 ، یک صفر و یک رقم اعشاری خنثی', W(3, 'چهل و شش ضرب')]].map(function (q) { var c = K.chip(sv, L, q[0], { size: 18, bg: '#f3f0ff', fill: C.violet, shadow: false }); c.f = q[1]; return c; });
    var qm = K.qmark(sv, L), bs = K.burst(L, 16);
    return function (t, P, x) {
      var sh = Q.draw(t, P, x);
      pop(bt, 130, 300, sh);
      minis.forEach(function (m, i) { var a = cl((t - (x.e0 - .5) - i * .05) / .4); m.style.display = a > 0 ? '' : 'none'; m.setAttribute('opacity', a); });
      pop(x30, 435, 270, sh);
      lrows.forEach(function (r, i) { var on = P(i + 1, res[i].h, .4) * (1 - P(i + 2, 0, .4)); op(r.hl, on); });
      res.forEach(function (r, i) { arr[i].set(P(i + 1, r.h, .8), 198, 327 + i * 34, 290, 330 + i * 54); wb(r, 470, 330 + i * 54, P(i + 1, r.f - .05, 2.2)); });
      tricks.forEach(function (c, i) { wb(c, 470, 496, P(i + 1, c.f, 1.8), 1 - P(i + 2, 0, .5)); });
      pop(qm, 600, 270, (x.wait && x.k <= 1 ? 1 : 0) * sh);
      var tt = x.cues[3] + res[2].f * (x.ends[3] - x.cues[3]); bs.set(470, 438, cl((t - tt) / 1.6));
    };
  };

  /* ───────── ۱۵) مستطیل‌های ۰٫۳۶ متر مربع: شمردن خانه‌های صدمی ───────── */
  A.rects = function (sv, cx) {
    var W = Wf(cx), Q = K.qscene(sv, cx, { chips: [['مساحت 0.36 متر مربع', W(0, 'سی و شش صدم'), '#ebfbee', C.green], ['طول و عرض؟', W(0, 'طول و عرض'), '#fff3bf', '#7a4b00']] }), L = Q.layer;
    var cs = 20;   /* هر خانه = ۰٫۱ × ۰٫۱ متر = ۰٫۰۱ متر مربع */
    function rect(x0, y0, c, r, col, name, s1, s2) {
      var gg = g(L), cells = [];
      for (var i = 0; i < c * r; i++) cells.push(S(gg, 'rect', { x: x0 + (i % c) * cs, y: y0 + Math.floor(i / c) * cs, width: cs - 1.5, height: cs - 1.5, rx: 2, fill: col }));
      S(gg, 'rect', { x: x0 - 2, y: y0 - 2, width: c * cs + 2, height: r * cs + 2, fill: 'none', stroke: '#343a40', 'stroke-width': 3, rx: 3 });
      var a = T(gg, x0 + c * cs / 2, y0 - 18, s1 + ' متر', { size: 18, w: 900, fill: '#343a40' }), b = T(gg, x0 - 12, y0 + r * cs / 2, s2, { size: 18, w: 900, fill: '#343a40', anchor: 'end', ltr: true });
      var nm = K.chip(sv, gg, name, { size: 18, bg: '#f8f9fa', fill: '#495057', shadow: false }); at(nm, x0 + c * cs / 2, y0 + r * cs + 34);
      var cnt = K.chip(sv, gg, c + ' × ' + r + ' = ' + (c * r) + ' خانه', { size: 17, bg: '#fff', fill: col === '#ffd8a8' ? '#d9480f' : col === '#d0bfff' ? '#5f3dc4' : '#1864ab', stroke: '#dee2e6', shadow: false }); at(cnt, x0 + c * cs / 2, y0 + r * cs + 74);
      gg.cells = cells; gg.cnt = cnt; return gg;
    }
    var r1 = rect(70, 170, 6, 6, '#ffd8a8', 'کاشی کف', '0.6', '0.6'), r2 = rect(260, 200, 12, 3, '#d0bfff', 'قفسهٔ کتاب', '1.2', '0.3'), r3 = rect(560, 180, 9, 4, '#a5d8ff', 'میز تحریر', '0.9', '0.4');
    var one = K.chip(sv, L, 'هر خانه = 0.1 × 0.1 = 0.01 متر مربع', { size: 19, bg: '#fff9db', fill: '#7a4b00', stroke: '#fab005' });
    var res = [['0.6 × 0.6 = 0.36', W(1, 'سی و شش صدم می‌شود'), 140], ['1.2 × 0.3 = 0.36', W(2, 'سی و شش صدم متر مربع'), 380], ['0.9 × 0.4 = 0.36', W(3, 'با دو رقم اعشاری'), 635]].map(function (r) { var c = K.chip(sv, L, r[0], { size: 21, ltr: true, bg: '#fff0f6', fill: C.pink, stroke: '#f783ac' }); c.f = r[1]; c.x = r[2]; return c; });
    var qm = K.qmark(sv, L), bs = K.burst(L, 16);
    var goal = K.chip(sv, L, '؟ × ؟ = 0.36', { size: 40, ltr: true, bg: '#fff', fill: C.green, stroke: '#51cf66' });
    var sets = [[r1, 1, W(1, 'شش ضرب در شش')], [r2, 2, W(2, 'دوازده ضرب در سه')], [r3, 3, W(3, 'نه دهم متر')]];
    sets[2][3] = W(3, 'نه ضرب در چهار');
    return function (t, P, x) {
      var sh = Q.draw(t, P, x);
      sets.forEach(function (q, i) {
        var gg = q[0], a = P(q[1], 0, .6), fill = P(q[1], q[2], 2.2);
        op(gg, a); gg.cells.forEach(function (c, j) { c.setAttribute('opacity', fill * gg.cells.length > j ? 1 : .18); });
        wt(gg.cnt, P(q[1], q[3] != null ? q[3] : q[2] + .1, 1.6));
      });
      wb(one, 380, 110, P(1, 0, 2), 1 - P(2, 0, .5));
      res.forEach(function (r, i) { wb(r, r.x, 490, P(i + 1, r.f - .04, 2)); });
      pop(goal, 380, 300, sh * (1 - P(1, 0, .5)));
      pop(qm, 380, 180, (x.wait && x.k <= 1 ? 1 : 0) * sh);
      var tt = x.cues[1] + res[0].f * (x.ends[1] - x.cues[1]); bs.set(130, 400, cl((t - tt) / 1.6));
    };
  };

  /* ───────── ۱۶) عامل‌های متفاوت: جفت‌های جورچین ───────── */
  A.factors = function (sv, cx) {
    var W = Wf(cx), Q = K.qscene(sv, cx, { chips: [['حاصل: 0.4', W(0, 'چهار دهم'), '#fff0f6', C.pink], ['حاصل: 7.2', W(0, 'هفت و دو دهم'), '#f3f0ff', C.violet]] }), L = Q.layer;
    function target(v, col, bg) { var c = g(L); var r = S(c, 'circle', { r: 56, fill: bg, stroke: col, 'stroke-width': 5 }); r.setAttribute('filter', K.shadow(sv)); T(c, 0, 2, v, { size: 40, ltr: true, w: 900, fill: col }); return c; }
    var t1 = target('0.4', C.pink, '#fff0f6'), t2 = target('7.2', C.violet, '#f3f0ff');
    var pairs = [[['2 × 0.2', W(1, 'دو ضرب در دو')], ['0.8 × 0.5', W(1, 'هشت دهم ضرب')], ['4 × 0.1', W(1, 'و چهار ضرب')]], [['8 × 0.9', W(2, 'هشت ضرب در نه')], ['2 × 3.6', W(2, 'دو ضرب در سه')], ['6 × 1.2', W(2, 'و شش ضرب')]]];
    var ys = [170, 370], cols = [[C.pink, '#fcc2d7'], [C.violet, '#d0bfff']];
    var P2 = pairs.map(function (row, r) { return row.map(function (q, i) {
      var c = g(L), ln = S(L, 'path', { fill: 'none', stroke: cols[r][1], 'stroke-width': 4, 'stroke-dasharray': '8 6' });
      var pc = S(c, 'path', { d: 'M-80 -30 H-12 Q-12 -44 0 -44 Q12 -44 12 -30 H80 V30 H-80 Z', fill: '#fff', stroke: cols[r][0], 'stroke-width': 3 }); pc.setAttribute('filter', K.shadow(sv, 3));
      c.tx = txt(c, 0, 2, q[0], { size: 26, ltr: true, w: 900, fill: C.ink }); ln.remove(); c.ln = K.flow(sv, L, { bend: i ? -.16 : 0, col: cols[r][0], w: 3 }); c.f = q[1]; return c;
    }); });
    var HN = [[['2 × 2 = 4 → 0.4', W(1, 'دو ضرب در دو،')], ['8 × 5 = 40 → 0.4', W(1, 'چون هشت ضرب')], ['4 × 1 = 4 → 0.4', W(1, 'چهار ضرب در یک،')]],
      [['8 × 9 = 72 → 7.2', W(2, 'هشت ضرب در نه،')], ['2 × 36 = 72 → 7.2', W(2, 'دو ضرب در سی و شش')], ['6 × 12 = 72 → 7.2', W(2, 'شش ضرب در دوازده')]]];
    var hints = HN.map(function (row) { return row.map(function (q) { var c = stepChip(sv, L, q[0], { size: 16, bg: '#fff9db', fill: '#7a4b00', stroke: '#ffe066' }); c.f = q[1]; return c; }); });
    var more = [K.chip(sv, L, '10 × 0.72 = 7.2', { size: 21, ltr: true, bg: '#f8f9fa', fill: C.violet, stroke: '#d0bfff' }), K.chip(sv, L, '2.4 × 3 : 24 × 3 = 72 → 7.2', { size: 21, ltr: true, bg: '#f8f9fa', fill: C.violet, stroke: '#d0bfff' })];
    var tryIt = K.chip(sv, L, 'جواب‌های دیگر هم درست است — امتحان کن!', { size: 20, bg: C.green, fill: '#fff' });
    var qm = K.qmark(sv, L), bs = K.burst(L, 18);
    var fM = [W(3, 'ده ضرب'), W(3, 'دو و چهار')], fTry = W(3, 'کافی است');
    return function (t, P, x) {
      var sh = Q.draw(t, P, x);
      pop(t1, 90, ys[0], sh); pop(t2, 90, ys[1], sh);
      P2.forEach(function (row, r) { row.forEach(function (c, i) {
        var la = P(r + 1, c.f - .03, .7), a = P(r + 1, c.f, 1.6), px = 270 + i * 180, py = ys[r];
        if (i === 0) c.ln.set(la, 148, ys[r], px - 84, py); else c.ln.set(la, 128, ys[r] - 44, px - 14, py - 50);
        pop(c, px, py, cl(a * 3)); K.build(c.tx, c.tx.full, a);
      }); });
      hints.forEach(function (row, r) { row.forEach(function (c, i) { wb(c, 270 + i * 180, ys[r] + 60, P(r + 1, c.f, 1.6), r ? 1 - P(3, 0, .5) : 1); }); });
      more.forEach(function (m, i) { wb(m, 250 + i * 290, 462, P(3, fM[i], 2)); });
      pop(tryIt, 380, 506, P(3, fTry, .7));
      pop(qm, 380, 270, (x.wait && x.k <= 1 ? 1 : 0) * sh);
      var tt = x.cues[2] + pairs[1][2][1] * (x.ends[2] - x.cues[2]); bs.set(630, 370, cl((t - tt - .4) / 1.6));
    };
  };

  /* ───────── جمع‌بندی: سه قاعده، هر کدام دوباره ساخته می‌شود ───────── */
  A.summary = function (sv, cx) {
    var W = Wf(cx), bd = K.board(sv, { c1: '#fffdf5', c2: '#eef7f3' });
    var rows = [['#e7f5ff', C.blue, 92], ['#fff4e6', C.orange, 222], ['#f3f0ff', C.violet, 352]].map(function (r, i) {
      var c = K.card(sv, sv, 716, 112, { fill: r[0], stroke: r[1] });
      var n = g(c); S(n, 'circle', { cx: 318, cy: 0, r: 22, fill: r[1] }); T(n, 318, 2, String(i + 1), { size: 24, fill: '#fff', w: 900 });
      return { c: c, y: r[2], col: r[1] };
    });
    function ch(s, col, o) { o = o || {}; return K.chip(sv, sv, s, { size: o.size || 24, ltr: o.ltr !== false, bg: o.bg || '#fff', fill: col, stroke: col }); }
    var a1 = ch('4.5 × 3.9', C.blue), b1 = ch('45 × 39 = 1755', C.blue), f1 = K.flow(sv, sv, { bend: -.35, col: C.blue, w: 3, label: 'بدون ممیز', ls: 16 });
    var a2 = ch('1 + 1 = 2', C.orange), b2 = ch('17.55', C.orange, { size: 28 }), c2 = ch('5 × 4 = 20', C.green, { size: 22, bg: '#ebfbee' });
    var a2t = txt(sv, 120, 258, 'رقم اعشاری', { size: 17, fill: C.orange, w: 800 }), c2t = txt(sv, 540, 258, 'حاصل تقریبی', { size: 17, fill: C.green, w: 800 });
    var f2 = K.flow(sv, sv, { bend: -.35, col: C.orange, w: 3, label: 'از راست', ls: 16 }), ok2 = K.check(sv, .7);
    var a3 = ch('0.005 × 1000 = 5', C.violet, { size: 22 }), b3 = ch('50 × 0.9 = 45', C.violet, { size: 22 }), t3 = ch('کوچک‌تر شد', C.pink, { ltr: false, size: 17, bg: '#fff0f6' });
    var hop = K.flow(sv, sv, { bend: -.6, col: C.violet, w: 3, label: '3 رقم به راست', ls: 15 });
    var bye = K.card(sv, sv, 520, 64, { fill: C.teal, stroke: '#e0b04a', sw: 4 }); T(bye, 0, 2, 'خسته نباشی! آموزگارت، مهدی شریفیان', { size: 26, fill: '#fff', w: 900, raw: true });
    var bs = K.burst(sv, 22);
    var f = [0, W(1, 'بدون توجه'), W(2, 'ممیز می‌گذاریم'), W(2, 'حاصل تقریبی'), W(3, 'ده، صد و هزار'), W(3, 'کمتر از یک')];
    return function (t, P, x) {
      bd.set(x.clk);
      rows.forEach(function (r, i) { pop(r.c, 380, r.y, P(i + 1, 0, .6)); });
      /* ۱) ضرب بدون ممیز */
      wb(a1, 150, 92, P(1, .02, 1.2));
      f1.set(P(1, f[1] - .05, 1), 230, 80, 360, 80);
      wb(b1, 470, 92, P(1, f[1] + .02, 2.4));
      /* ۲) ممیز به اندازهٔ رقم‌های اعشاری + بررسی تقریبی */
      wb(a2, 120, 218, P(2, .03, 2)); wt(a2t, P(2, .2, 1));
      f2.set(P(2, f[2] - .03, 1), 190, 206, 300, 206);
      wb(b2, 360, 218, P(2, f[2] + .02, 1.6));
      wb(c2, 540, 218, P(2, f[3], 1.8)); wt(c2t, P(2, f[3], 1));
      pop(ok2, 640, 218, P(2, f[3] + .08, .6));
      /* ۳) ضرب در ۱۰۰۰ و در عدد کمتر از یک */
      wb(a3, 175, 352, P(3, .02, 2.2));
      hop.set(P(3, f[4], 1.2), 230, 322, 300, 322);
      wb(b3, 430, 352, P(3, f[5] - .02, 2));
      wb(t3, 595, 352, P(3, f[5] + .1, 1));
      /* خداحافظی */
      pop(bye, 380, 466, P(4, 0, .7));
      bs.set(380, 440, cl((t - (x.cues[4] || 0) - .2) / 1.6));
    };
  };

  return A;
});
