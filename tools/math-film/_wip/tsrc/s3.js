
  /* ───────── کار در کلاس ۲: دو تفریق اشتباه ───────── */
  A.errors = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['7.4 − 1.189 = 6.389 ?', 0, W(0, 'تفریق‌های زیر'), null, null, 1], ['4.579 − 2.35 = 43.44 ?', 0, W(0, 'اشکال هر یک'), null, null, 1]], gap: 320 }), L = Q.layer;
    var CO = ['یکان', 'دهم', 'صدم', 'هزارم'];
    /* بخش ۱ */
    var est1 = eqc(sv, L, '7 − 1 = 6', PUR, 21), wr1 = eqc(sv, L, '6.389', RED, 24), q1 = pc(sv, L, 'نزدیک ۶ ، پس اشتباه کجاست؟', RED, '#fff', 17);
    var Cw = colSub(sv, L, { x: 196, y: 130, cw: 58, hh: 30, rh: 46, cols: CO, dot: 0, rows: ['7.4', '1.189'], res: '6.389', fs: 27, rcol: [BLUE, ORA], hs: 13 });
    var bl = [blankE(L, 34, 38), blankE(L, 34, 38)], hw = halo(L, RED, 3.5), as1 = pc(sv, L, 'انگار جمع کرده‌اند!', RED, '#fff', 16), z1 = pc(sv, L, 'جای خالی = صفر', GRN, '#fff', 16), xw = cross(L, .8);
    var Cr = colSub(sv, L, { x: 470, y: 130, cw: 58, hh: 30, rh: 46, cols: CO, dot: 0, rows: ['7.4', '1.189'], res: '6.211', fs: 27, rcol: [BLUE, ORA], hs: 13, bs: 15, bx: 12 });
    var t1 = tokE(sv, L, '+10'), t2 = tokE(sv, L, '+10'), ok1 = tick(L, .7), good1 = eqc(sv, L, '7.4 − 1.189 = 6.211', GRN, 21);
    /* بخش ۲ */
    var est2 = eqc(sv, L, '4 − 2 = 2', PUR, 21), wr2 = eqc(sv, L, '43.44 > 4.579 !', RED, 22), x2 = cross(L, .9), nb = pc(sv, L, 'تفریق، عدد را بزرگ‌تر نمی‌کند', RED, '#fff', 17);
    var G = cgrid(L, 330, 190, ['4.579', '2.35', '43.44'], 36, 54, [BLUE, ORA, RED]), gb = ln(L, INK, 3), gm = nl(L, '−', INK, 28);
    var dd = S(L, 'ellipse', { rx: 30, ry: 40, fill: 'none', stroke: RED, 'stroke-width': 3, 'stroke-dasharray': '6 4' }), r5 = S(L, 'circle', { r: 20, fill: 'none', stroke: PNK, 'stroke-width': 3.5 }); op(dd, 0); op(r5, 0);
    var nd = pc(sv, L, 'ممیزها زیر هم نیستند', RED, '#fff', 17), l5 = pc(sv, L, '۵ صدم است ، زیر هزارم رفته!', PNK, '#fff', 15);
    var Cr2 = colSub(sv, L, { x: 450, y: 130, cw: 62, hh: 30, rh: 46, cols: CO, dot: 0, rows: ['4.579', '2.35'], res: '2.229', fs: 27, rcol: [BLUE, ORA], hs: 13 });
    var ok2 = tick(L, .7), good2 = eqc(sv, L, '4.579 − 2.35 = 2.229', GRN, 21);
    /* ۸: چهار قاعده */
    var RU = [['ممیزها زیر هم', BLUE, '#e7f5ff'], ['جای خالی: صفر', GRN, '#ebfbee'], ['اول حدس', PUR, '#f3f0ff'], ['امتحان با جمع', ORA, '#fff4e6']].map(function (q, k) { var c = K.card(sv, L, 250, 74, { fill: q[2], stroke: q[1] }); T(c, 0, 2, (k + 1) + ') ' + q[0], { size: 22, w: 900, fill: q[1] }); return c; });
    var thk = think(sv, L), bs = K.burst(L, 18);
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x), clk = x.clk;
      var o5 = 1 - p(5, 0, .6), o2 = 1 - p(2, 0, .5);
      chipAt(est1, 250, 170, p(1, 'حدس', .5) * o2); chipAt(wr1, 470, 170, p(1, 'نوشته‌اند', .5) * o2); chipAt(q1, 380, 250, p(1, 'اشتباه کجاست', .5) * o2);
      /* ۲: کار اشتباه با جای خالی */
      var a2 = p(2, 0, .6) * o5, zr = p(2, 'جای خالی یعنی صفر', .6);
      Cw.set(a2, a2, [a2, a2], [zr * o5, 0], a2);
      [2, 3].forEach(function (c) { Cw.out(c, a2); fillc(Cw.R[c], RED); }); Cw.out(1, a2); fillc(Cw.R[1], RED); Cw.out(0, a2); fillc(Cw.R[0], RED);
      bl.forEach(function (b, k) { blankAt(b, Cw.X(2 + k), Cw.Y(0), p(2, 'بالای هشت', .5) * o5, zr, clk); });
      var hw1 = p(2, 'پایین آورده‌اند', .5) * (1 - zr) * o5; if (hw1 > 0) haloAt(hw, (Cw.X(2) + Cw.X(3)) / 2, (Cw.Y(1) + Cw.Y(2)) / 2, 124, 104, hw1); else op(hw, 0);
      chipAt(as1, 312, 395, p(2, 'انگار جمع', .5) * (1 - p(3, 0, .5)) * o5); chipAt(z1, 312, 395, p(3, 0, .5) * o5);
      pop(xw, Cw.X(3) + 46, Cw.Y(2), p(2, 'انگار جمع', .5) * o5);
      /* ۳ و ۴: درستش */
      var a3 = p(3, 0, .6) * o5;
      Cr.set(a3, a3, [a3, a3], [a3, 0], a3);
      Cr.bor(1, p(3, 'چهار، سه', .8) * o5, '3', 0); tokFly(t1, Cr, 1, 2, p(3, 'چهار، سه', 1.2, .03) * o5); Cr.bor(2, p(3, 'صدم ده', .8) * o5, '10', 0);
      tokFly(t2, Cr, 2, 3, p(3, 'و بعد نه', 1.2) * o5); Cr.bor(2, p(3, 'و بعد نه', .8) * o5, '9', 1); Cr.bor(3, p(3, 'هزارم ده', .8) * o5, '10', 0);
      hlMax(Cr, [[3, p(3, 'ده منهای نه', .4) * (1 - p(4, 0, .4))], [2, p(4, 0, .4) * (1 - p(4, 'دهم:', .4))], [1, p(4, 'دهم:', .4) * (1 - p(4, 'یکان:', .4))], [0, p(4, 'یکان:', .4) * (1 - p(4, 'جواب درست', .4))]].map(function (q) { return [q[0], q[1] * o5]; }));
      Cr.out(3, p(3, 'نه، یک', .6) * o5); Cr.out(2, p(4, 'هشت، یک', .6) * o5); Cr.out(1, p(4, 'یک، دو', .6) * o5); Cr.out(0, p(4, 'یک، شش', .6) * o5);
      pop(ok1, Cr.X(3) + 50, Cr.Y(2), p(4, 'جواب درست', .5) * o5); chipAt(good1, 588, 395, p(4, 'جواب درست', .6) * o5);
      /* ۵ */
      var o6 = 1 - p(6, 0, .5);
      chipAt(est2, 260, 170, p(5, 'حدس', .5) * o6); chipAt(wr2, 500, 170, p(5, 'بزرگ‌تر است', .5) * o6); pop(x2, 640, 170, p(5, 'بزرگ‌تر است', .5) * o6); chipAt(nb, 380, 260, p(5, 'نمی‌کند', .5) * o6);
      /* ۶: نوشتن نازیر هم */
      var o8 = 1 - p(8, 0, .6), a6 = p(6, 0, .6) * o8, sh7 = eio(p(7, 'ممیزها را زیر هم', 1.2)), oW = 1 - p(7, 'ممیزها را زیر هم', .5);
      G.set([p(6, 0, 1) * o8, p(6, 'از سمت راست', 1) * o8, p(6, 'از سمت راست', 1, .06) * o8 * oW]);
      G.R[1].forEach(function (q) { if (sh7 > 0 && a6 > 0) at(q.e, q.x - 36 * sh7, 190 + 54); });
      lnSet(gb, a6, 150, 271, 350, 271); put(gm, 140, 244, a6, 1);
      var dA = p(6, 'ممیزها زیر هم نیستند', .5) * (1 - sh7) * o8; if (dA > 0) { var d0 = G.pos(0, 1), d1 = G.pos(1, 1); op(dd, dA); at(dd, (d0[0] + d1[0]) / 2, (d0[1] + d1[1]) / 2); dd.setAttribute('rx', f1(Math.abs(d0[0] - d1[0]) / 2 + 22)); } else op(dd, 0);
      chipAt(nd, 250, 400, dA);
      var r5a = p(6, 'پنج زیر هزارم', .5) * (1 - sh7) * o8; if (r5a > 0) { var q5 = G.pos(1, 3); op(r5, r5a); at(r5, q5[0], q5[1]); } else op(r5, 0);
      chipAt(l5, 250, 450, r5a);
      /* ۷: درستش */
      var a7 = p(7, 'جای خالی را صفر', .6) * o8;
      Cr2.set(a7, a7, [a7, a7], [0, a7], a7);
      var S7 = [[3, 'نه منهای صفر', 'صفر، نه'], [2, 'هفت منهای پنج', 'پنج، دو'], [1, 'پنج منهای سه', 'سه، دو'], [0, 'چهار منهای دو', 'دو، دو']];
      hlMax(Cr2, S7.map(function (q, k) { var nx = S7[k + 1]; return [q[0], p(7, q[1], .4) * (1 - (nx ? p(7, nx[1], .4) : p(8, 0, .4)))]; }));
      S7.forEach(function (q) { Cr2.out(q[0], p(7, q[2], .6) * o8); });
      pop(ok2, Cr2.X(3) + 52, Cr2.Y(2), p(7, 'دو، دو', .5, .04) * o8); chipAt(good2, 590, 400, p(7, 'دو، دو', .6, .04) * o8);
      /* ۸ */
      var NE = ['ممیزها را زیر هم', 'جای خالی را صفر', 'اول حدس', 'با جمع امتحان'];
      RU.forEach(function (c, k) { pop(c, 245 + (k % 2) * 270, 190 + Math.floor(k / 2) * 110, p(8, NE[k], .6)); });
      thk(x, sh, 640, 250);
      bAt(bs, Cr.X(1), Cr.Y(2), t, x, 4, W(4, 'جواب درست'));
    };
  };

  /* ───────── کار در کلاس ۳: سه عدد متفاوت که جمعشان ۱ است ───────── */
  A.one = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['۱ = ؟ + ؟ + ؟', 0, W(0, 'یک مساوی')], ['سه عدد متفاوت', 0, W(0, 'سه عدد متفاوت')]], gap: 260 }), L = Q.layer;
    var SB = seg10(L, 180, 200, 400, 52), cnt = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(function (k) { return nl(L, String(k), PUR, 14); });
    var one = pc(sv, L, 'یک واحد = ده دهم', PUR, '#fff', 18), br = vbrace(L, PUR);
    var eqL = nl(L, '1 =', INK, 34), BX = [330, 460, 590], boxes = BX.map(function () { var c = g(L); K.rr(c, -46, -26, 92, 52, 10, '#fff', '#adb5bd', 2.5); op(c, 0); return c; }), plus = [0, 1].map(function () { return nl(L, '+', INK, 30); });
    var VAL = [['0.5', '0.3', '0.2'], ['0.1', '0.4', '0.5'], ['0.5', '0.5', '0']], VC = [BLUE, ORA, GRN];
    var vals = VAL.map(function (row, r) { return row.map(function (s, k) { return nl(L, s, r === 2 ? RED : VC[k], 28); }); });
    var segL = [['0.5', BLUE, 2.5], ['0.3', ORA, 6.5], ['0.2', GRN, 9]].map(function (q) { return { e: nl(L, q[0], q[1], 20), x: q[2] }; });
    var dif = pc(sv, L, 'هیچ دو عددی مثل هم نباشند', ORA, '#fff', 17);
    var s1 = eqc(sv, L, '0.5 + 0.3 = 0.8', INK, 20), s2 = eqc(sv, L, '0.8 + 0.2 = 1', GRN, 21), full = pc(sv, L, 'نوار کامل پر شد!', GRN, '#fff', 18);
    var o1 = eqc(sv, L, '0.1 + 0.4 + 0.5 = 1', BLUE, 20), o2 = eqc(sv, L, '0.15 + 0.35 + 0.5 = 1', TEAL, 20);
    var bad = pc(sv, L, 'دو عدد مثل هم: قبول نیست', RED, '#fff', 17), xx = cross(L, .8);
    var ans = eqc(sv, L, '1 = 0.5 + 0.3 + 0.2', GRN, 24), thk = think(sv, L), bs = K.burst(L, 20);
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x), sp = function (i, a, b, d) { return spanT(cx, t, x, i, a, b, d); };
      /* ۱ */
      var a1 = p(1, 0, .7), n10 = sp(1, 'ده قسمت', 'هر قسمت', 2) * 10;
      /* رنگ‌ها */
      var c3 = sp(3, 'پنج قسمت', 'سه قسمت', 1.5) * 5, c3b = sp(3, 'سه قسمت', 'دو قسمت', 1.2) * 3, c3c = sp(3, 'دو قسمت', 'دو دهم.', 1.2) * 2;
      var re5 = p(5, 'یک دهم، چهار', 1), re6 = p(6, 0, 1);
      var fills = [];
      for (var i = 0; i < 10; i++) {
        var f = null;
        if (i < 5) f = [LBLU, cl(c3 - i)]; else if (i < 8) f = [LORA, cl(c3b - (i - 5))]; else f = [LGRN, cl(c3c - (i - 8))];
        var fin = p(6, 'امتحان کن', .5) >= 1;
        if (re5 > 0 && !fin) f = i < 1 ? [LBLU, 1] : i < 5 ? [LORA, 1] : [LGRN, 1];
        if (re6 > 0 && !fin) f = [LBLU, 1];
        if (f[1] <= 0 && n10 > 0 && n10 >= i + 1 && c3 <= 0) f = ['#f3f0ff', 1];
        fills.push(f[1] > 0 ? f : null);
      }
      SB.set(a1, n10 / 10 + (p(1, 'ده قسمت', .1) > 0 ? .02 : 0), fills);
      cnt.forEach(function (e, k) { put(e, SB.X(k) + SB.pw / 2, 160, (n10 > k ? 1 : 0) * (1 - p(3, 0, .5)), 1); });
      br.set(p(1, 'یک یعنی', .6) * (1 - p(3, 0, .5)), 590, 176, 224); chipAt(one, 660, 200, p(1, 'یک یعنی', .5) * (1 - p(3, 0, .5)));
      /* ۲: سه خانه */
      var a2 = p(2, 0, .6);
      put(eqL, 230, 330, a2, 1); boxes.forEach(function (b, k) { pop(b, BX[k], 330, p(2, 'سه عدد', .5, k * .04)); }); plus.forEach(function (e, k) { put(e, (BX[k] + BX[k + 1]) / 2, 330, p(2, 'سه عدد', .5), 1); });
      chipAt(dif, 460, 410, p(2, 'هیچ دو', .5) * (1 - p(3, 0, .5)));
      /* مقدارها */
      var NV = [['پنج دهم.', 'سه دهم.', 'دو دهم.'], null, null];
      vals.forEach(function (row, r) { row.forEach(function (e, k) {
        var a = r === 0 ? p(3, NV[0][k], .8) * (1 - re5) : r === 1 ? re5 * (1 - re6) : re6 * (1 - p(6, 'امتحان کن', .5));
        var fx = r === 0 ? SB.X(segL[k].x) : BX[k], fy = r === 0 ? 250 : 330;
        if (r === 0 && a > 0 && a < 1) { op(e, 1); flyTo(e, fx, fy, BX[k], 330, a, 50); } else put(e, BX[k], 330, a >= 1 || r > 0 ? a : 0, 1);
        if (r === 0 && re5 >= 1 && p(6, 'امتحان کن', .5) > 0) put(e, BX[k], 330, p(6, 'امتحان کن', .5), 1);
      }); });
      segL.forEach(function (q, k) { put(q.e, SB.X(q.x), 250, p(3, NV[0][k], .5) * (1 - re5), 1); });
      /* ۴ */
      chipAt(s1, 240, 420, p(4, 'هشت دهم', .5) * (1 - p(5, 0, .5))); chipAt(s2, 520, 420, p(4, 'یعنی یک', .5) * (1 - p(5, 0, .5))); chipAt(full, 380, 120, p(4, 'نوار کامل', .5) * (1 - p(5, 0, .5)));
      /* ۵ */
      chipAt(o1, 200, 420, p(5, 'یک دهم، چهار', .5) * (1 - p(6, 0, .5))); chipAt(o2, 565, 420, p(5, 'پانزده صدم', .5) * (1 - p(6, 0, .5)));
      /* ۶ */
      chipAt(bad, 380, 420, p(6, 'مثل هم‌اند', .5) * (1 - p(6, 'امتحان کن', .5))); pop(xx, 660, 330, p(6, 'مثل هم‌اند', .5) * (1 - p(6, 'امتحان کن', .5)));
      chipAt(ans, 420, 440, p(6, 'امتحان کن', .6));
      thk(x, sh, 640, 260);
      bAt(bs, 380, 200, t, x, 4, W(4, 'نوار کامل'));
    };
  };

  /* ───────── ص۱۴۶ تمرین ۱: خانه‌های خالی دو تفریق ───────── */
  A.blank1 = function (sv, cx) {
    var W = Wm(cx), Q = qs(sv, cx, { chips: [['جاهای خالی را پر کنید', 0, W(0, 'جاهای خالی')], ['اول دو تفریق سمت راست', 0, W(0, 'سمت راست')]], gap: 300 }), L = Q.layer;
    var T1 = colSub(sv, L, { x: 250, y: 125, cw: 72, hh: 32, rh: 50, cols: ['دهگان', 'یکان', 'دهم', 'صدم'], dot: 1, rows: ['10.42', '5.27'], res: '5.15', fs: 30, rcol: [BLUE, ORA], hs: 15, bs: 17 });
    var B1 = [blankE(L), blankE(L), blankE(L)], tk1 = tokE(sv, L, '+10'), h10 = halo(L, PNK, 4);
    var c2 = [eqc(sv, L, '? − 7 = 5', PNK, 21), eqc(sv, L, '9 − 7 = 2', RED, 20), eqc(sv, L, '12 − 7 = 5', GRN, 21)], x9 = cross(L, .6);
    var c3 = eqc(sv, L, '3 − 2 = 1', GRN, 21), c4 = eqc(sv, L, '10 − ? = 5', PNK, 21), c4b = eqc(sv, L, '5 + 5 = 10', GRN, 21);
    var k1 = eqc(sv, L, '5.15 + 5.27 = 10.42', GRN, 21), ok1 = tick(L, .7);
    var T2 = colSub(sv, L, { x: 290, y: 125, cw: 72, hh: 32, rh: 50, cols: ['یکان', 'دهم', 'صدم'], dot: 0, rows: ['3.76', '2.3'], res: '1.46', fs: 30, rcol: [BLUE, ORA], hs: 15 });
    var B2 = [blankE(L), blankE(L), blankE(L)];
    var z2 = eqc(sv, L, '2.3 = 2.30', GRN, 21), c7 = [eqc(sv, L, '6 − 0 = 6', GRN, 20), eqc(sv, L, '? − 3 = 4', PNK, 20), eqc(sv, L, '4 + 3 = 7', GRN, 20), eqc(sv, L, '3 − 2 = 1', GRN, 20)];
    var k2 = eqc(sv, L, '3.76 − 2.3 = 1.46', GRN, 23), k2b = eqc(sv, L, '1.46 + 2.30 = 3.76', GRN, 20), ok2 = tick(L, .7);
    var thk = think(sv, L), bs = K.burst(L, 18);
    return function (t, P, x) {
      var p = PPf(P, W), sh = Q.draw(t, P, x), clk = x.clk;
      var o6 = 1 - p(6, 0, .6), a1 = p(1, 0, .6) * o6;
      T1.set(a1, a1, [a1, a1], null, a1);
      var rv = [p(2, 'خانهٔ خالی بالا', .8), p(4, 'خانهٔ خالی پایین', .8), p(3, 'خانهٔ خالی حاصل', .8)];
      [[0, 3, 0], [1, 1, 1]].forEach(function (q) { var r = rv[q[2]] * o6; if (r > 0) revealD(T1, q[0], q[1], r); else op(T1.D[q[0]][q[1]], 0); });
      T1.out(1, a1); fillc(T1.R[1], INK); T1.out(3, a1); fillc(T1.R[3], INK);
      if (rv[2] > 0) revealD(T1, 2, 2, rv[2] * o6); else op(T1.R[2], 0);
      blankAt(B1[0], T1.X(3), T1.Y(0), p(1, 'جای خالی صدم', .5) * o6, rv[0], clk); blankAt(B1[1], T1.X(1), T1.Y(1), p(1, 'منهای جای خالی', .5) * o6, rv[1], clk); blankAt(B1[2], T1.X(2), T1.Y(2), p(1, 'پنج و جای خالی', .5) * o6, rv[2], clk);
      hlMax(T1, [[3, p(2, 0, .4) * (1 - p(3, 0, .4)) * o6], [2, p(3, 0, .4) * (1 - p(4, 0, .4)) * o6]]);
      var hA = p(4, 0, .5) * (1 - p(5, 0, .5)) * o6; if (hA > 0) haloAt(h10, (T1.X(0) + T1.X(1)) / 2, T1.Y(0), 140, 50, hA); else op(h10, 0);
      chipAt(c2[0], 400, 420, p(2, 'چه رقمی', .5) * (1 - p(2, 'حتی نه', .4))); chipAt(c2[1], 400, 420, p(2, 'حتی نه', .5) * (1 - p(2, 'پس رقم بالا', .4))); pop(x9, 500, 420, p(2, 'فقط دو', .5) * (1 - p(2, 'پس رقم بالا', .4)));
      chipAt(c2[2], 400, 420, p(2, 'دوازده منهای', .5) * (1 - p(3, 0, .4)));
      T1.bor(2, p(2, 'از دهم قرض', .8) * o6, '3', 0); tokFly(tk1, T1, 2, 3, p(2, 'از دهم قرض', 1.2, .03) * o6); T1.bor(3, p(2, 'خانهٔ خالی بالا', .8, .05) * o6, '12', 0);
      chipAt(c3, 400, 420, p(3, 'سه منهای دو', .5) * (1 - p(4, 0, .4)));
      chipAt(c4, 400, 420, p(4, 'ده منهای چه', .5) * (1 - p(4, 'چون پنج', .4))); chipAt(c4b, 400, 420, p(4, 'چون پنج', .5) * (1 - p(5, 0, .4)));
      chipAt(k1, 380, 420, p(5, 0, .6) * o6); pop(ok1, 560, 420, p(5, 'درست است', .5) * o6);
      /* تفریق دوم */
      var a6 = p(6, 0, .6);
      T2.set(a6, a6, [a6, a6], [0, p(6, 'دو و سی صدم', .6)], a6);
      var rw = [p(7, 'هفت؛ چون', .8), p(7, 'دو، یک', .8), p(7, 'رقم صدم حاصل', .8)];
      if (rw[0] > 0) revealD(T2, 0, 1, rw[0]); else op(T2.D[0][1], 0);
      T2.out(1, a6); fillc(T2.R[1], INK);
      if (rw[1] > 0) revealD(T2, 2, 0, rw[1]); else op(T2.R[0], 0);
      if (rw[2] > 0) revealD(T2, 2, 2, rw[2]); else op(T2.R[2], 0);
      blankAt(B2[0], T2.X(1), T2.Y(0), a6, rw[0], clk); blankAt(B2[1], T2.X(0), T2.Y(2), a6, rw[1], clk); blankAt(B2[2], T2.X(2), T2.Y(2), a6, rw[2], clk);
      chipAt(z2, 400, 420, p(6, 'دو و سی صدم', .5) * (1 - p(7, 0, .4)));
      hlMax(T2, [[2, p(7, 0, .4) * (1 - p(7, 'دهم:', .4))], [1, p(7, 'دهم:', .4) * (1 - p(7, 'یکان:', .4))], [0, p(7, 'یکان:', .4) * (1 - p(8, 0, .4))]]);
      chipAt(c7[0], 400, 420, p(7, 0, .5) * (1 - p(7, 'دهم:', .4))); chipAt(c7[1], 400, 420, p(7, 'دهم:', .5) * (1 - p(7, 'هفت؛ چون', .4)));
      chipAt(c7[2], 400, 420, p(7, 'هفت؛ چون', .5) * (1 - p(7, 'یکان:', .4))); chipAt(c7[3], 400, 420, p(7, 'یکان:', .5) * (1 - p(8, 0, .4)));
      chipAt(k2, 380, 410, p(8, 0, .6)); chipAt(k2b, 340, 465, p(8, 'امتحان', .6)); pop(ok2, 520, 465, p(8, 'درست است', .5));
      thk(x, sh, 640, 250);
      bAt(bs, T1.X(2), T1.Y(2), t, x, 3, W(3, 'خانهٔ خالی حاصل'));
    };
  };

  /* ───────── تمرین ۱: خانه‌های خالی دو جمع ───────── */
  A.blank2 = function (sv, cx) {
    var W = Wm(cx), bd = K.board(sv), AR = K.art(sv, cx.art, cx.artBook ? { book: 1 } : null), L = g(sv);
    var J1 = colAdd(sv, L, { x: 225, y: 125, cw: 70, hh: 32, rh: 50, cols: ['دهگان', 'یکان', 'دهم', 'صدم', 'هزارم'], dot: 1, rows: ['14.552', '0.733'], res: '15.285', fs: 30, rcol: [BLUE, ORA], hs: 15 });
    var B1 = [0, 1, 2, 3, 4].map(function () { return blankE(L); });
    var from = pc(sv, L, 'از کوچک‌ترین ستون', ORA, '#fff', 19), sweep = halo(L, ORA, 3.5);
    var c2 = [eqc(sv, L, '2 + 3 = 5', GRN, 20), eqc(sv, L, '5 + 3 = 8', GRN, 20)], c3 = eqc(sv, L, '5 + 7 = 12', GRN, 21), c4 = eqc(sv, L, '4 + 0 + 1 = 5', GRN, 20);
    var k1 = eqc(sv, L, '15.285 − 0.733 = 14.552', GRN, 20), ok1 = tick(L, .7);
    var J2 = colAdd(sv, L, { x: 260, y: 125, cw: 70, hh: 32, rh: 50, cols: ['دهگان', 'یکان', 'دهم', 'صدم'], dot: 1, rows: ['12.39', '4.66'], res: '17.05', fs: 30, rcol: [BLUE, ORA], hs: 15 });
    var B2 = [0, 1, 2, 3].map(function () { return blankE(L); });
    var c6 = eqc(sv, L, '9 + 6 = 15', GRN, 20), c7 = eqc(sv, L, '4 + 6 = 10', GRN, 20), c8 = [eqc(sv, L, '3 + 4 = 7', GRN, 20), eqc(sv, L, '1', GRN, 20)];
    var ans = eqc(sv, L, '12.39 + 4.66 = 17.05', GRN, 23), bs = K.burst(L, 18);
    return function (t, P, x) {
      var p = PPf(P, W), clk = x.clk; bd.set(x.clk); AR.set(0, t);
      var o5 = 1 - p(5, 0, .6), a1 = p(1, 0, .6) * o5;
      chipAt(from, 400, 420, p(0, 'کوچک‌ترین', .5) * (1 - p(1, 0, .5)));
      var sw = p(0, 'کوچک‌ترین', 2.4) * (1 - p(1, 0, .3)); if (sw > 0 && sw < 1) haloAt(sweep, J1.X(4 - Math.min(4, Math.floor(sw * 5))), 230, 68, 200, glow(sw) * 1.3); else op(sweep, 0);
      J1.set(p(0, 0, .6) * o5, p(0, 0, .6) * o5, [a1, a1], null, a1);
      /* خانه‌های خالی: [ردیف, ستون, آشکار] */
      var R1 = [[0, 3, p(2, 'پنج.', .8)], [1, 2, p(3, 'خانهٔ خالی، هفت', .8)], [1, 4, p(2, 'سه. صدم', .8)], [2, 0, p(4, 'دهگان: یک', .8)], [2, 1, p(4, 'آمده، پنج', .8)]];
      R1.forEach(function (q, k) { var r = q[2] * o5; if (r > 0) revealD(J1, q[0], q[1], r); else op(q[0] < 2 ? J1.D[q[0]][q[1]] : J1.R[q[1]], 0); blankAt(B1[k], J1.X(q[1]), J1.Y(q[0]), a1, q[2], clk); });
      [2, 3, 4].forEach(function (c) { J1.out(c, a1); fillc(J1.R[c], INK); });
      J1.carry(2, p(3, 'یکی به یکان', 1.1) * o5);
      hlMax(J1, [[4, p(2, 0, .4) * (1 - p(2, 'صدم:', .4))], [3, p(2, 'صدم:', .4) * (1 - p(3, 0, .4))], [2, p(3, 0, .4) * (1 - p(4, 0, .4))], [1, p(4, 0, .4) * (1 - p(4, 'دهگان', .4))], [0, p(4, 'دهگان', .4) * (1 - p(4, 'حاصل', .4))]].map(function (q) { return [q[0], q[1] * o5]; }));
      chipAt(c2[0], 400, 420, p(2, 'سه. صدم', .5) * (1 - p(2, 'صدم:', .4))); chipAt(c2[1], 400, 420, p(2, 'پنج.', .5) * (1 - p(3, 0, .4)));
      chipAt(c3, 400, 420, p(3, 'دوازده', .5) * (1 - p(4, 0, .4))); chipAt(c4, 400, 420, p(4, 0, .5) * (1 - p(4, 'امتحان', .4)));
      chipAt(k1, 380, 420, p(4, 'امتحان', .6) * o5); pop(ok1, 600, 420, p(4, 'درست است', .5) * o5);
      /* جمع دوم */
      var a5 = p(5, 0, .6);
      J2.set(a5, a5, [a5, a5], null, a5);
      var R2 = [[1, 1, p(8, 'چهار. دهگان', .8)], [1, 2, p(7, 'شش؛', .8)], [2, 0, p(8, 'دهگان: یک', .8)], [2, 3, p(6, 'رقم صدم حاصل', .8)]];
      R2.forEach(function (q, k) { if (q[2] > 0) revealD(J2, q[0], q[1], q[2]); else op(q[0] < 2 ? J2.D[q[0]][q[1]] : J2.R[q[1]], 0); blankAt(B2[k], J2.X(q[1]), J2.Y(q[0]), p(5, 'جای خالی', .5, k * .03), q[2], clk); });
      J2.out(1, a5); fillc(J2.R[1], INK); J2.out(2, a5); fillc(J2.R[2], INK);
      J2.carry(3, p(6, 'یکی به دهم', 1.1)); J2.carry(2, p(7, 'یکی به یکان', 1.1));
      hlMax(J2, [[3, p(6, 0, .4) * (1 - p(7, 0, .4))], [2, p(7, 0, .4) * (1 - p(8, 0, .4))], [1, p(8, 0, .4) * (1 - p(8, 'دهگان', .4))], [0, p(8, 'دهگان', .4) * (1 - p(8, 'پس دوازده', .4))]]);
      chipAt(c6, 400, 420, p(6, 0, .5) * (1 - p(7, 0, .4))); chipAt(c7, 400, 420, p(7, 'چهار به اضافهٔ', .5) * (1 - p(8, 0, .4)));
      chipAt(c8[0], 400, 420, p(8, 'سه به اضافهٔ', .5) * (1 - p(8, 'پس دوازده', .4)));
      chipAt(ans, 400, 420, p(8, 'پس دوازده', .6));
      bAt(bs, J2.X(1), J2.Y(2), t, x, 8, W(8, 'پس دوازده'));
    };
  };
