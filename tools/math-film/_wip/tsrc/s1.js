
  /* خانه و مدرسه (آیکون ساده) */
  function houseI(p) { var c = g(p); S(c, 'path', { d: 'M-22 0 L0 -20 L22 0 Z', fill: '#e8590c', stroke: '#a33d05', 'stroke-width': 2 }); K.rr(c, -17, 0, 34, 24, 2, '#fff4e6', '#a33d05', 2); K.rr(c, -5, 9, 10, 15, 2, '#a47148'); op(c, 0); return c; }
  function schoolI(p) { var c = g(p); K.rr(c, -26, -16, 52, 40, 3, '#e7f5ff', BLUE, 2); S(c, 'path', { d: 'M-30 -16 L0 -32 L30 -16 Z', fill: BLUE }); S(c, 'line', { x1: 0, y1: -32, x2: 0, y2: -50, stroke: INK, 'stroke-width': 2 }); S(c, 'path', { d: 'M0 -50 L14 -46 L0 -42 Z', fill: GRN }); for (var i = 0; i < 3; i++) K.rr(c, -20 + i * 15, -8, 10, 10, 2, '#a5d8ff'); K.rr(c, -6, 8, 12, 16, 2, '#1864ab'); op(c, 0); return c; }

  /* ───────── شروع فیلم ───────── */
  A.intro = function (sv, cx) {
    var W = Wm(cx), bd = K.board(sv);
    var rib = g(sv); K.rr(rib, -250, -42, 500, 84, 42, C.teal); T(rib, 0, 2, 'تفریق عددهای اعشاری', { size: 40, fill: '#fff', w: 900 });
    var chp = g(sv); K.rr(chp, -255, -22, 510, 44, 22, GOLD); T(chp, 0, 1, 'ریاضی پنجم · فصل ۵ · صفحه‌های ۱۴۳ تا ۱۴۶', { size: 20, fill: '#5c3d00', w: 900 });
    /* ۱: جمع درس قبل ← تفریق؛ راه مانده و مسابقه */
    var L1 = g(sv);
    var old = eqc(sv, L1, '1.6 + 1.2 = 2.8', '#868e96', 22), nw = eqc(sv, L1, '2.8 − 1.2 = ?', PNK, 26);
    var road = ln(L1, '#adb5bd', 10), done = ln(L1, ORA, 10), left = ln(L1, GRN, 4, '8 6'), hs = houseI(L1), sc0 = schoolI(L1);
    var kg = g(L1), kd = K.kid(sv, kg, 0, 0, { s: .42, shirt: '#2f9e44' }); op(kg, 0);
    var qL = pc(sv, L1, 'چقدر از راه مانده؟', GRN, '#fff', 18);
    var lanes = [0, 1].map(function (k) { var l = K.rr(L1, 200, 360 + k * 50, 420, 36, 10, k ? '#e7f5ff' : '#fff4e6', k ? BLUE : ORA, 2); op(l, 0); return l; });
    var sw = [swimmer(L1, ORA), swimmer(L1, BLUE)], flag = pc(sv, L1, 'کدام زودتر رسید؟', BLUE, '#fff', 17);
    /* ۲: سه راه */
    function tcard(fill, stroke, title) { var c = K.card(sv, sv, 214, 210, { fill: fill, stroke: stroke }); T(c, 0, 80, title, { size: 19, w: 900, fill: stroke }); return c; }
    var c1 = tcard('#e7f5ff', BLUE, 'روی محور، رو به عقب'), c2 = tcard('#fff4e6', ORA, 'مرحله‌به‌مرحله'), c3 = tcard('#ebfbee', GRN, 'تفریق ستونی و قرض');
    var ax = axisN(c1, { x0: -88, x1: 82, y: 10, n: 20, major: 10, labs: function (k) { return k % 10 ? null : String(k / 10); }, size: 14 });
    var hp = hops(c1, 1, PNK, function () { return '−1'; }), hs2 = hops(c1, 4, ORA, function () { return ''; });
    var mini = [0, 1, 2].map(function (k) { var m = g(c2); K.rr(m, -26, -34, 52, 66, 8, '#fff', ORA, 2); for (var r = 0; r < 3; r++) S(m, 'line', { x1: -26, x2: 26, y1: -12 + r * 18, y2: -12 + r * 18, stroke: '#ffc078', 'stroke-width': 1.5 }); T(m, 0, -44, String(k + 1), { size: 16, w: 900, fill: ORA, ltr: true }); at(m, -66 + k * 66, 0); return m; });
    var d3 = [nl(c3, '3.6', INK, 26), nl(c3, '2.9', INK, 26), nl(c3, '0.7', GRN, 26)], mi3 = nl(c3, '−', INK, 26), br3 = ln(c3, INK, 3), st3 = ln(c3, RED, 3), s2 = nl(c3, '2', ORA, 15), s16 = nl(c3, '16', PNK, 15);
    /* ۳: قانون طلایی */
    var gold = K.card(sv, sv, 470, 150, { fill: '#fff9db', stroke: '#fab005' });
    T(gold, 0, -46, 'قانون طلایی', { size: 24, w: 900, fill: '#b08900' });
    var gq = eqc(sv, gold, 'جواب + عدد دوم = عدد اول', INK, 19), g1 = eqc(sv, gold, '2.8 − 1.2 = 1.6', PNK, 20), g2 = eqc(sv, gold, '1.6 + 1.2 = 2.8', GRN, 20), gt = tick(gold, .6);
    var note = K.card(sv, sv, 330, 116, { fill: '#fff', stroke: C.teal });
    T(note, 0, -22, 'اول خودت فکر کن', { size: 26, w: 900, raw: true }); T(note, 0, 24, 'جوابت را بنویس، بعد «ادامه»', { size: 22, fill: C.green, w: 900, raw: true });
    var bs = K.burst(sv, 18);
    return function (t, P, x) {
      var p = PPf(P, W); bd.set(x.clk);
      var sh = p(1, 0, .8);
      pop(rib, 380, 220, P(0, .05, .8) * (1 - sh)); pop(chp, 380, 300, P(0, .3, .7) * (1 - sh));
      var o1 = 1 - p(2, 'روی محور', .6); op(L1, o1);
      chipAt(old, 380, 140, p(1, 0, .5) * (1 - p(1, 'از هم کم', .5)));
      chipAt(nw, 380, 140, p(1, 'از هم کم', .6));
      var aR = p(1, 'از راه مانده', .6), walk = eio(p(1, 'از راه مانده', 2.2));
      put(hs, 170, 250, aR, 1); put(sc0, 600, 246, aR, 1); lnSet(road, aR, 200, 268, 566, 268);
      var kx = lerp(566, 420, walk); lnSet(done, walk > 0 ? 1 : 0, 566, 268, kx, 268); lnSet(left, p(1, 'از راه مانده', .5, .08), kx, 252, 200, 252);
      op(kg, aR); at(kg, kx, 214); kd.set(x.clk, { arm: 140 + Math.sin(x.clk * 6) * 20 });
      chipAt(qL, 310, 222, p(1, 'از راه مانده', .5, .1));
      var aS = p(1, 'کدام گروه', .6), race = cl(sp0(t, x, 1, 'کدام گروه', 3.5));
      lanes.forEach(function (l) { op(l, aS); });
      sw.forEach(function (s, k) { var u = race * (k ? 1 : .82); op(s, aS); at(s, 225 + 370 * eio(u), 378 + k * 50); s.arm.setAttribute('transform', 'rotate(' + (Math.sin(x.clk * 7 + k) * 40).toFixed(0) + ' 0 0)'); });
      chipAt(flag, 380, 470, p(1, 'زودتر رسید', .5));
      /* سه کارت */
      var o2 = 1 - p(3, 0, .6);
      [[c1, 'روی محور'], [c2, 'مرحله‌به‌مرحله'], [c3, 'تفریق ستونی']].forEach(function (q, k) { pop(q[0], 150 + k * 230, 250, p(2, q[1], .6) * o2); });
      var lp = (x.clk % 4) / 4;
      ax.set(p(2, 'روی محور', .6), p(2, 'روی محور', 1), p(2, 'روی محور', 1));
      hp.set(cl(lp * 3), function (k) { return ax.X(18 - k * 10); }, 10, 1, 1, 22);
      hs2.set(cl(lp * 6 - 2) * 4, function (k) { return ax.X(8 - k); }, 10, 4, cl(lp * 6 - 2) > 0 ? 1 : 0, 8);
      mini.forEach(function (m, k) { var on = Math.floor((x.clk * .8) % 3) === k; op(m, p(2, 'مرحله‌به‌مرحله', .5) * (on ? 1 : .45)); });
      var a3 = p(2, 'تفریق ستونی', .6), l3 = (x.clk % 5) / 5;
      put(d3[0], 10, -46, a3, 1); put(d3[1], 10, -10, a3, 1); put(mi3, -44, -10, a3, 1); lnSet(br3, a3, -50, 10, 60, 10);
      var b3 = p(2, 'قرض می‌گیریم', .5) * cl(l3 * 4);
      lnSet(st3, b3, -8, -36, 4, -56); put(s2, -14, -66, b3, 1); put(s16, 34, -66, cl(l3 * 4 - 1), 1); put(d3[2], 10, 30, cl(l3 * 4 - 2), 1);
      /* ۳ */
      var o3 = 1 - p(3, 'هر جا فیلم', .6);
      pop(gold, 380, 250, p(3, 0, .6) * o3);
      chipAt(gq, 0, -6, p(3, 'جواب به اضافه', .5)); chipAt(g1, -110, 42, p(3, 'باید عدد اول', .5)); chipAt(g2, 100, 42, p(3, 'با جمع امتحان', .5)); pop(gt, 205, 42, p(3, 'با جمع امتحان', .5, .05));
      pop(note, 380, 280, p(3, 'هر جا فیلم', .7));
      bAt(bs, 480, 292, t, x, 3, W(3, 'با جمع امتحان', .06));
    };
    function sp0(t, x, i, n1, d) { return spanT(cx, t, x, i, n1, null, d); }
  };

  /* ───────── ص۱۴۳ فعالیت ۱: راه مدرسه (دو جهش رو به عقب) ───────── */
  A.walk = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['خانه تا مدرسه ۲٫۸ کیلومتر', 0, W(0, 'دو و هشت')], ['رفته: ۱٫۲ کیلومتر', 0, W(0, 'یک و دو دهم')]], gap: 290 }), L = Q.layer;
    var ax = axisN(L, { x0: 70, x1: 690, y: 330, n: 30, major: 10, half: 5, labs: function (k) { return k % 10 ? null : String(k / 10); }, size: 20 });
    var X = function (v) { return ax.X(Math.round(v * 10)); };
    var road = ln(L, '#ced4da', 10), done = ln(L, ORA, 10), rest = ln(L, GRN, 4, '8 6'), hs = houseI(L), scI = schoolI(L);
    var kg = g(L), kd = K.kid(sv, kg, 0, 0, { s: .36, shirt: '#2f9e44' }); op(kg, 0);
    var lW = pc(sv, L, 'رفته: ۱٫۲', ORA, '#fff', 15), lR = pc(sv, L, 'مانده: ؟', GRN, '#fff', 15);
    var eq = eqc(sv, L, '2.8 − 1.2 = ?', PNK, 24);
    var g28 = eqc(sv, L, '2.8 ≈ 3', PUR, 19), g12 = eqc(sv, L, '1.2 ≈ 1', PUR, 19), g31 = eqc(sv, L, '3 − 1 = 2', PUR, 20), gl = pc(sv, L, 'جواب کمی کمتر از ۲', PUR, '#fff', 17), badge = pc(sv, L, 'حدس: کمی کمتر از ۲', PUR, '#f3f0ff', 15);
    var band = S(L, 'rect', { y: 314, height: 32, rx: 8, fill: 'rgba(151,117,250,.2)', stroke: PUR, 'stroke-width': 2 }); op(band, 0);
    var cnt = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(function (k) { return nl(L, String(k), PUR, 12); }), tenth = eqc(sv, L, '1/10 = 0.1', PUR, 19);
    var arc = bigArc(L, PNK), a28 = nl(L, '2.8', PNK, 22), d28 = dotE(L, PNK, 7);
    var spl = eqc(sv, L, '1.2 = 1 + 0.2', BLUE, 21);
    var hU = hops(L, 1, BLUE, function () { return '−1'; }), hT = hops(L, 2, ORA), b18 = boxE(sv, L, '1.8', BLUE), b16 = boxE(sv, L, '1.6');
    var chk = bigArc(L, GRN), lchk = pc(sv, L, '۱٫۶ و ۱٫۲ ← ۲٫۸', GRN, '#fff', 17), tk = tick(L, .7);
    var ans = eqc(sv, L, '2.8 − 1.2 = 1.6', GRN, 26), thk = think(sv, L), bs = K.burst(L, 18);
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x), sp = function (i, a, b, d) { return spanT(cx, t, x, i, a, b, d); };
      /* ۱: راه و احمد */
      var a1 = p(1, 0, .7), oRd = 1 - .65 * p(3, 0, .6);
      put(hs, X(0), 190, a1 * oRd, 1); put(scI, X(2.8), 186, a1 * oRd, 1); lnSet(road, a1 * oRd, X(0), 208, X(2.8), 208);
      var wk = eio(p(1, 'از مدرسه آمده', 2)), home = eio(p(8, 'تا به خانه', 2.4)), kx = lerp(lerp(X(2.8), X(1.6), wk), X(0) + 30, home);
      lnSet(done, wk > 0 ? oRd : 0, X(2.8), 208, lerp(X(2.8), X(1.6), wk), 208); lnSet(rest, p(1, 'باقی‌مانده', .6) * oRd * (1 - home), X(1.6), 226, X(0), 226);
      op(kg, a1 * (home > 0 ? 1 : oRd)); at(kg, kx, 150); kd.set(x.clk, { arm: 140 + Math.sin(x.clk * 6) * 20 });
      chipAt(lW, (X(2.8) + X(1.6)) / 2, 248, p(1, 'از مدرسه آمده', .5) * oRd * (1 - p(2, 0, .5))); chipAt(lR, (X(1.6) + X(0)) / 2 + 20, 248, p(1, 'باقی‌مانده', .5) * oRd * (1 - p(2, 0, .5)));
      chipAt(eq, 380, 270, p(1, 'تفریق کنیم', .5) * (1 - p(2, 0, .5)));
      /* ۲: حدس */
      ax.set(p(2, 0, .8), p(3, 0, 1.4), p(2, 0, 1));
      var o3 = 1 - p(3, 0, .5);
      chipAt(g28, 250, 270, p(2, 'نزدیک سه', .5) * o3); chipAt(g12, 380, 270, p(2, 'نزدیک یک', .5) * o3); chipAt(g31, 510, 270, p(2, 'سه منهای یک', .5) * o3);
      var aB = p(2, 'کمی کمتر از دو', .6) * o3; if (aB > 0) { op(band, aB); band.setAttribute('x', f1(X(1.4))); band.setAttribute('width', f1(X(2) - X(1.4))); } else op(band, 0);
      chipAt(gl, X(1.7), 400, aB); chipAt(badge, 640, 76, p(3, 0, .5));
      /* ۳: دهم‌ها و کمان بزرگ */
      var n10 = sp(3, 'ده قسمت', 'پس هر') * 10, o4 = 1 - p(4, 0, .5);
      cnt.forEach(function (e, k) { put(e, (X(k / 10) + X((k + 1) / 10)) / 2, 308, (n10 > k ? 1 : 0) * o4, 1); });
      chipAt(tenth, 300, 400, p(3, 'یک دهم', .5) * o4);
      arc.set(p(3, 'خط خمیده', 1.6), X(0), X(2.8), 330, 46); put(a28, X(1.4), 262, p(3, 'خط خمیده', .5) * (1 - p(5, 0, .5)), 1); put(d28, X(2.8), 330, p(3, 'همهٔ راه', .5), 1);
      /* ۴ */
      chipAt(spl, 380, 262, p(4, 0, .5) * (1 - p(7, 0, .5)));
      /* ۵: جهش یک‌واحدی رو به عقب */
      hU.set(p(5, 'یک جهش', 1.3), function (k) { return X(2.8 - k); }, 330, 1, 1, 30);
      b18.set(p(5, 'در خانهٔ خالی', .5), X(1.8), 330, 410);
      /* ۶: دو دهم */
      var u6 = sp(6, 'یک، دو', 'به یک و شش', 1.2) * 2; hT.set(u6, function (k) { return X(1.8 - k / 10); }, 330, 2, 1, 9);
      b16.set(p(6, 'به یک و شش', .5), X(1.6), 330, 460);
      /* ۷: امتحان */
      var o8 = 1 - p(8, 0, .5);
      chk.set(p(7, 0, 1.4) * o8, X(1.6), X(2.8), 330, -34); chipAt(lchk, 560, 420, p(7, 'دو و هشت دهم', .5) * o8); pop(tk, 660, 420, p(7, 'درست است', .5) * o8);
      chipAt(ans, 470, 470, p(8, 'پس احمد', .6));
      thk(x, sh, 640, 250);
      bAt(bs, X(1.6), 460, t, x, 6, W(6, 'به یک و شش'));
    };
  };

  /* ───────── فعالیت ۲: ۳٫۶ − ۲٫۹ روی محور ───────── */
  A.axis2 = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['۳٫۶ − ۲٫۹', 0, W(0, 'سه و شش')], ['روی محور ، حدس؟', 0, W(0, 'حدس')]], gap: 260 }), L = Q.layer;
    var ax = axisN(L, { x0: 60, x1: 700, y: 300, n: 40, major: 10, half: 5, labs: function (k) { return k % 10 ? null : String(k / 10); }, size: 20 });
    var X = function (v) { return ax.X(Math.round(v * 10)); };
    var g1 = eqc(sv, L, '3.6 ≈ 4', PUR, 19), g2 = eqc(sv, L, '2.9 ≈ 3', PUR, 19), g3 = eqc(sv, L, '4 − 3 = 1', PUR, 20), badge = pc(sv, L, 'حدس: تقریباً ۱', PUR, '#f3f0ff', 15);
    var fU = hops(L, 3, BLUE, function () { return '1'; }), fT = hops(L, 6, BLUE, function () { return ''; }), d36 = dotE(L, BLUE, 8), l36 = pc(sv, L, 'شروع ۳٫۶', BLUE, '#fff', 16);
    var spl = eqc(sv, L, '2.9 = 2 + 0.9', PNK, 21);
    var bU = hops(L, 2, PNK, function () { return '−1'; }), lv = ['2.6', '1.6'].map(function (s) { return nl(L, s, PNK, 18); });
    var bT = hops(L, 9, ORA), ring = S(L, 'circle', { r: 15, fill: 'none', stroke: GOLD, 'stroke-width': 4 }), d07 = dotE(L, GRN, 8), l07 = nl(L, '0.7', GRN, 26); op(ring, 0);
    var big = bigArc(L, PUR), l3 = pc(sv, L, 'یک‌جا ۳ به عقب', PUR, '#fff', 16), d06 = dotE(L, PUR, 7), l06 = nl(L, '0.6', PUR, 20);
    var z29 = eqc(sv, L, '2.9 ≈ 3', PUR, 22), c31 = eqc(sv, L, '3 = 2.9 + 0.1', PUR, 20), fw = hops(L, 1, GRN, function () { return '+0.1'; });
    var k1 = eqc(sv, L, '0.7 + 0.9 = 1.6', GRN, 20), k2 = eqc(sv, L, '1.6 + 2 = 3.6', GRN, 20), tk = tick(L, .7);
    var ans = eqc(sv, L, '3.6 − 2.9 = 0.7', GRN, 26), thk = think(sv, L), bs = K.burst(L, 18);
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x), sp = function (i, a, b, d) { return spanT(cx, t, x, i, a, b, d); };
      ax.set(p(1, 0, .8), p(1, 0, 1.4), p(1, 0, 1.4));
      var o2 = 1 - p(2, 0, .5);
      chipAt(g1, 230, 180, p(1, 'نزدیک چهار', .5) * o2); chipAt(g2, 380, 180, p(1, 'نزدیک سه', .5) * o2); chipAt(g3, 530, 180, p(1, 'چهار منهای سه', .5) * o2);
      chipAt(badge, 640, 76, p(2, 0, .5));
      /* ۲: رسیدن به ۳٫۶ */
      var o3 = 1 - p(3, 0, .6), uU = sp(2, 'سه واحد جلو', 'شش قسمت', 1.6) * 3, uT = sp(2, 'شش قسمت', 'این‌جا', 1.6) * 6;
      fU.set(uU, function (k) { return X(k); }, 300, 3, o3, 34); fT.set(uT, function (k) { return X(3 + k / 10); }, 300, 6, uT > 0 ? o3 : 0, 8);
      put(d36, X(3.6), 300, p(2, 'این‌جا', .5), 1); chipAt(l36, X(3.6), 250, p(2, 'نقطهٔ شروع', .5) * (1 - p(5, 0, .5)));
      /* ۳: دو جهش یک‌واحدی رو به عقب */
      var o5 = 1 - p(5, 0, .6);
      chipAt(spl, 380, 180, p(3, 'دو تکه', .5) * (1 - p(5, 0, .5)));
      var u3 = sp(3, 'دو جهش', 'و بعد یک و شش', 1.2) + p(3, 'و بعد یک و شش', .9);
      bU.set(u3, function (k) { return X(3.6 - k); }, 300, 2, o5, 34);
      lv.forEach(function (e, k) { put(e, X(2.6 - k), 345, (u3 >= k + 1 ? 1 : 0) * o5, 1); });
      /* ۴: نه دهم رو به عقب، رد شدن از ۱ */
      var u4 = sp(4, 'یک، دو', 'به هفت دهم', 4) * 9;
      bT.set(u4, function (k) { return X(1.6 - k / 10); }, 300, 9, o5, 10);
      var gw = p(4, 'به یک رسیدیم', .4) * (1 - p(4, 'هفت، هشت', .5)); if (gw > 0) { op(ring, gw); at(ring, X(1), 300); } else op(ring, 0);
      put(d07, X(0.7), 300, p(4, 'به هفت دهم', .5), 1); put(l07, X(0.7), 378, p(4, 'به هفت دهم', .5), 1);
      /* ۵: راه زرنگ */
      big.set(p(5, 'سه واحد به عقب', 1.6), X(3.6), X(0.6), 300, -55); chipAt(l3, X(2.1), 430, p(5, 'سه واحد به عقب', .5) * (1 - p(7, 0, .5)));
      put(d06, X(0.6), 300, p(5, 'به شش دهم', .5) * (1 - p(6, 'برمی‌گردیم', .6)), 1); put(l06, X(0.6), 250, p(5, 'به شش دهم', .5) * (1 - p(6, 'برمی‌گردیم', .6)), 1);
      /* ۶ */
      chipAt(c31, 380, 180, p(6, 'یک دهم بیشتر', .5) * (1 - p(7, 0, .5))); chipAt(z29, 380, 180, p(5, 'تقریباً سه', .5) * (1 - p(6, 0, .5)));
      fw.set(p(6, 'برمی‌گردیم جلو', 1), function (k) { return X(0.6 + k / 10); }, 300, 1, 1 - p(7, 0, .5), 26);
      /* ۷ */
      chipAt(k1, 250, 180, p(7, 'شانزده دهم', .5)); chipAt(k2, 480, 180, p(7, 'سه و شش دهم. درست', .5, -.05)); pop(tk, 620, 180, p(7, 'درست است', .5));
      chipAt(ans, 470, 470, p(7, 'نزدیک یک', .6));
      thk(x, sh, 640, 220);
      bAt(bs, X(0.7), 300, t, x, 4, W(4, 'به هفت دهم'));
    };
  };

  /* ───────── فعالیت ۳: بنزین — سه مرحله (یکان ← دهم ← صدم) ───────── */
  A.fuel = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['خودرو: ۳٫۶۵ لیتر', 0, W(0, 'سه و شصت')], ['تاکسی: ۱٫۴۲ لیتر', 0, W(0, 'یک و چهل')]], gap: 280 }), L = Q.layer;
    var SC = 120, BX = 250;
    var barC = K.rr(L, BX, 150, 10, 34, 8, LBLU, BLUE, 2.5), barT = K.rr(L, BX, 210, 10, 34, 8, LORA, ORA, 2.5), gap = S(L, 'rect', { x: BX + 1.42 * SC, y: 210, height: 34, rx: 8, fill: 'rgba(64,192,87,.25)', stroke: GRN, 'stroke-width': 2.5, 'stroke-dasharray': '7 5' }); op(barC, 0); op(barT, 0); op(gap, 0);
    var lC = pc(sv, L, 'خودرو ۳٫۶۵', BLUE, '#fff', 15), lT = pc(sv, L, 'تاکسی ۱٫۴۲', ORA, '#fff', 15), lG = pc(sv, L, 'صرفه‌جویی ؟', GRN, '#fff', 15);
    var sum = eqc(sv, L, '3.65 − 1.42 = ?', PNK, 24), g1 = eqc(sv, L, '3 − 1 = 2', PUR, 20), g2 = pc(sv, L, 'جواب کمی بیشتر از ۲', PUR, '#fff', 18), badge = pc(sv, L, 'حدس: کمی بیشتر از ۲', PUR, '#f3f0ff', 15);
    var whole = eqc(sv, L, '1.42', ORA, 28), pcs = [['1', ORA, 'یک واحد'], ['0.4', GRN, 'چهار دهم'], ['0.02', BLUE, 'دو صدم']].map(function (q) { var c = g(L); pop(eqc(sv, c, q[0], q[1], 22), 0, 0, 1); T(c, 0, 32, q[2], { size: 14, w: 900, fill: q[1] }); op(c, 0); return c; });
    var ST = stages(sv, L, { xs: [196, 384, 572], ys: [200, 200, 200], cw: 52, cols: ['یکان', 'دهم', 'صدم'], dot: 0, tcol: [ORA, GRN, BLUE], op: '−',
      st: [{ rows: ['3.65', '1'], res: '2.65', pc: '1' }, { rows: ['2.65', '0.4'], res: '2.25', pc: '0.4' }, { rows: ['2.25', '0.02'], res: '2.23', pc: '0.02' }] });
    var cs = [eqc(sv, L, '3 − 1 = 2', ORA, 19), eqc(sv, L, '6 − 4 = 2', GRN, 19), eqc(sv, L, '5 − 2 = 3', BLUE, 19)], down = pc(sv, L, 'دهم و صدم پایین می‌آیند', ORA, '#fff', 15);
    var chk = eqc(sv, L, '2.23 + 1.42 = 3.65', GRN, 21), tk = tick(L, .7);
    var ans = eqc(sv, L, '3.65 − 1.42 = 2.23', GRN, 26), thk = think(sv, L), bs = K.burst(L, 18);
    var PX = [ST[0].cx, ST[1].cx, ST[2].cx], PY = 140;
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x);
      /* ۱: دو نوار و فاصلهٔ سبز */
      var o3 = 1 - p(3, 0, .6), a1 = p(1, 0, .8) * o3;
      if (a1 > 0) { op(barC, a1); barC.setAttribute('width', f1(3.65 * SC * eio(a1))); op(barT, a1); barT.setAttribute('width', f1(1.42 * SC * eio(a1))); } else { op(barC, 0); op(barT, 0); }
      var aG = p(1, 'اختلاف', .8) * o3; if (aG > 0) { op(gap, aG); gap.setAttribute('width', f1(2.23 * SC * eio(aG))); } else op(gap, 0);
      chipAt(lC, BX + 3.65 * SC / 2, 128, a1); chipAt(lT, BX + 1.42 * SC / 2, 268, a1); chipAt(lG, BX + 1.42 * SC + 2.23 * SC / 2, 268, aG);
      chipAt(sum, 380, 320, p(1, 'سه و شصت و پنج صدم منهای', .5) * (1 - p(2, 0, .5)));
      /* ۲: حدس */
      chipAt(g1, 290, 320, p(2, 'سه منهای یک', .5) * o3); chipAt(g2, 500, 320, p(2, 'کمی بیشتر', .5) * o3); chipAt(badge, 640, 76, p(2, 'کمی بیشتر', .5));
      /* ۳: سه تکه */
      var spl = eio(p(3, 'سه تکه', 1.2)), a3 = p(3, 0, .5);
      pop(whole, 380, 300, a3 * (1 - spl));
      pcs.forEach(function (c, k) { var go = p([4, 5, 6][k], 0, .4); pop(c, lerp(380, PX[k], spl), lerp(300, PY, spl), p(3, ['یک واحد', 'چهار دهم', 'دو صدم'][k], .5) * (1 - go)); });
      /* مرحله‌ها */
      stageRun(ST, 0, p(4, 0, .7), p(4, 0, .9), p(4, .08, 1), [PX[0], PY]);
      stageRun(ST, 1, p(5, 0, .7), p(5, 0, 1.4), p(5, .2, 1), [PX[1], PY]);
      stageRun(ST, 2, p(6, 0, .7), p(6, 0, 1.4), p(6, .25, 1), [PX[2], PY]);
      ST[0].A.hl(0, p(4, .1, .5) * (1 - p(4, 'دهم و صدم', .5))); ST[1].A.hl(1, p(5, .2, .5) * (1 - p(6, 0, .5))); ST[2].A.hl(2, p(6, .25, .5) * (1 - p(7, 0, .5)));
      ST[0].A.out(0, p(4, 'دو. دهم', .6, -.04)); ST[0].A.out(1, p(4, 'پایین می‌آیند', .6)); ST[0].A.out(2, p(4, 'پایین می‌آیند', .6, .03));
      chipAt(down, ST[0].cx, 482, p(4, 'دست نمی‌خورند', .5) * (1 - p(5, 0, .5)));
      ST[1].A.out(1, p(5, 'دو دهم.', .6)); ST[1].A.out(0, p(5, 'حاصل', .6)); ST[1].A.out(2, p(5, 'حاصل', .6, .03));
      ST[2].A.out(2, p(6, 'سه صدم.', .6)); ST[2].A.out(0, p(6, 'حاصل', .6)); ST[2].A.out(1, p(6, 'حاصل', .6, .03));
      [[0, 4], [1, 5], [2, 6]].forEach(function (q) { chipAt(cs[q[0]], ST[q[0]].cx, 444, p(q[1], .3, .5) * (1 - p(q[1] + 1, 0, .5))); });
      chipAt(chk, 360, 430, p(7, 0, .6)); pop(tk, 520, 430, p(7, 'درست است', .5));
      chipAt(ans, 380, 480, p(8, 'پس آقای احمدی', .6));
      thk(x, sh, 640, 260);
      bAt(bs, ST[2].A.X(1), ST[2].A.Y(2), t, x, 6, W(6, 'دو و بیست و سه'));
    };
  };
