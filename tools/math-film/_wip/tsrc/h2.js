
  /* ═════════ ابزارهای تازهٔ فیلم تفریق ═════════ */
  /* تفریق ستونی = همان جدول با علامت منها */
  function colSub(sv, p, o) { o.op = '−'; return colAdd(sv, p, o); }
  function bigSub(sv, L, rows, res, o) {
    var q = { x: 225, y: 118, cw: 70, hh: 32, rh: 48, cols: ['دهگان', 'یکان', 'دهم', 'صدم', 'هزارم'], dot: 1, rows: rows, res: res, fs: 28, rcol: [BLUE, ORA], hs: 15, bs: 17, bx: 13 };
    for (var k in (o || {})) q[k] = o[k];
    return colSub(sv, L, q);
  }
  /* «۱۰+» که از بالای ستون c1 به بالای ستون c2 پرواز می‌کند (قرض) */
  function tokE(sv, L, s) { return eqc(sv, L, s || '+10', ORA, 15); }
  function tokFly(e, CA, c1, c2, a) {
    if (a <= 0 || a >= 1) { op(e, 0); return; }
    var y = CA.Y(0) - 34; flyTo(e, CA.X(c1), y, CA.X(c2), y, a, 34);
  }
  /* خانهٔ خالی کتاب: مربع صورتی خط‌چین با «؟» که با پیدا شدن رقم کنار می‌رود */
  function blankE(L, w, h) {
    var c = g(L); K.rr(c, -(w || 30) / 2, -(h || 36) / 2, w || 30, h || 36, 7, '#fff0f6', PNK, 2.5);
    T(c, 0, 2, '؟', { size: 20, w: 900, fill: PNK }); op(c, 0); return c;
  }
  function blankAt(b, x, y, a, rev, clk) {
    var v = cl(a) * (1 - cl(rev || 0)); if (v <= 0) { op(b, 0); return; }
    at(b, x, y - cl(rev || 0) * 20, 1 + .06 * Math.sin((clk || 0) * 5)); op(b, v);
  }
  /* رقم آشکارشده در جدول: سبز و با جهش کوچک */
  function revealD(CA, r, c, a) {
    var e = r < CA.n ? CA.D[r][c] : CA.R[c]; if (a <= 0) { op(e, 0); return; } if (r >= CA.n) setT(e, CA.res[c]);
    fillc(e, GRN); at(e, CA.X(c), CA.Y(r) - Math.sin(cl(a) * Math.PI) * 10, .7 + .3 * eo(cl(a * 1.5))); op(e, cl(a * 2));
  }
  /* ───── مهره‌های شمردنی (هر مهره = یک هزارم): صفحه‌های صدتایی، میله‌های ده‌تایی، مهرهٔ تکی ─────
     set({a, F, R, U, bF, bR, rmF:[k,a], rmR:[k,a], rmU:[k,a]}) ؛ bF: یک صفحه به ده میله می‌شکند ، bR: یک میله به ده مهره */
  function beads(L, o) {
    var c = g(L), FL = [], RD = [], UN = [], x0 = o.x, y0 = o.y;
    for (var i = 0; i < 9; i++) {
      var f = g(c); K.rr(f, -20, -20, 40, 40, 4, LYEL, '#e8a400', 2);
      for (var j = 1; j < 5; j++) { S(f, 'line', { x1: -20 + j * 8, x2: -20 + j * 8, y1: -20, y2: 20, stroke: '#e8a400', 'stroke-width': .8 }); S(f, 'line', { y1: -20 + j * 8, y2: -20 + j * 8, x1: -20, x2: 20, stroke: '#e8a400', 'stroke-width': .8 }); }
      op(f, 0); FL.push(f);
    }
    for (var r = 0; r < 24; r++) { var rd = g(c); K.rr(rd, -4, -20, 8, 40, 3, LBLU, BLUE, 1.6); for (var k2 = 1; k2 < 5; k2++) S(rd, 'line', { x1: -4, x2: 4, y1: -20 + k2 * 8, y2: -20 + k2 * 8, stroke: BLUE, 'stroke-width': .7 }); op(rd, 0); RD.push(rd); }
    for (var u = 0; u < 24; u++) { var un = S(c, 'circle', { r: 5.5, fill: LPNK, stroke: PNK, 'stroke-width': 1.6 }); op(un, 0); UN.push(un); }
    var lb = [nr(c, 'صدتایی', '#b08900', 14), nr(c, 'ده‌تایی', BLUE, 14), nr(c, 'تکی', PNK, 14)];
    function fx(i) { return x0 + i * 46; } function rx(i) { return x0 - 16 + i * 12; } function ux(i) { return x0 - 16 + i * 14; }
    var YF = y0, YR = y0 + 60, YU = y0 + 112;
    function rm(el, k, n, rmv) {   /* k‌امین از n تا: اگر جزو rmv[0] تای آخر باشد سرخ می‌شود و بالا می‌رود */
      if (!rmv || rmv[1] <= 0 || k < n - rmv[0]) return [0, 1];
      var a = cl(rmv[1]); return [-40 * eio(cl(a * 1.4 - .4)), 1 - cl(a * 1.4 - .4)];
    }
    function tint(el, red, isCircle) { if (el.__red === red) return; el.__red = red; var t0 = isCircle ? el : el.firstChild; t0.setAttribute('fill', red ? '#ffa8a8' : isCircle ? LPNK : (el.__r ? LBLU : LYEL)); t0.setAttribute('stroke', red ? RED : isCircle ? PNK : (el.__r ? BLUE : '#e8a400')); }
    RD.forEach(function (e) { e.__r = 1; });
    return { g: c, YF: YF, YR: YR, YU: YU, fx: fx, rx: rx, ux: ux,
      set: function (s) {
        var a = s.a || 0; op(c, a > 0 ? 1 : 0); if (a <= 0) return;
        var bF = s.bF || 0, bR = s.bR || 0, F = s.F, R = s.R, U = s.U;
        lb.forEach(function (l, k) { put(l, x0 - 60, [YF, YR, YU][k], a, 1); });
        /* صفحه‌ها */
        FL.forEach(function (e, i) {
          if (i >= F) { op(e, 0); return; }
          var nF = F - (bF >= 1 ? 1 : 0), brk = (i === F - 1 && bF > 0) ? bF : 0;
          if (bF >= 1 && i === F - 1) { op(e, 0); return; }
          var red = s.rmF && s.rmF[1] > 0 && i >= nF - s.rmF[0], m = rm(e, i, nF, s.rmF);
          tint(e, red, false);
          at(e, lerp(fx(i), rx(R + 5), eio(brk)), lerp(YF, YR, eio(brk)) + m[0], 1 - .3 * brk); op(e, cl(a * 2 - i * .15) * m[1] * (1 - cl(brk * 1.6 - .6)));
        });
        /* میله‌ها: R میلهٔ اول (منهای میله‌ای که به مهره شکست) + ده میلهٔ تازه از شکستن صفحه */
        var IR = [];
        for (var i = 0; i < R; i++) { if (bR >= 1 && i === R - 1) continue; IR.push({ e: RD[i], fresh: 0, brk: i === R - 1 && bR > 0 ? bR : 0 }); }
        if (bF > 0) for (var k = 0; k < 10; k++) IR.push({ e: RD[R + k], fresh: 1, brk: 0 });
        RD.forEach(function (e) { op(e, 0); });
        var nR2 = IR.filter(function (q) { return !q.brk; }).length;
        IR.forEach(function (q, j) {
          var e = q.e, aa = q.fresh ? cl(bF * 1.6 - .6) : cl(a * 2 - j * .08), red = !q.brk && s.rmR && s.rmR[1] > 0 && j >= nR2 - s.rmR[0], m = q.brk ? [0, 1] : rm(e, j, nR2, s.rmR);
          tint(e, red, false);
          var xs = q.fresh ? lerp(rx(R + 5), rx(j), eio(aa)) : rx(j);
          at(e, lerp(xs, ux(U + 5), eio(q.brk)), lerp(YR, YU, eio(q.brk)) + m[0], 1 - .4 * q.brk); op(e, aa * m[1] * (1 - cl(q.brk * 1.6 - .6)));
        });
        var nU = U + (bR > 0 ? 10 : 0);
        UN.forEach(function (e, i) {
          if (i >= nU) { op(e, 0); return; }
          var fresh = i >= U && bR > 0, aa = fresh ? cl(bR * 1.6 - .6) : cl(a * 2 - i * .05);
          var red = s.rmU && s.rmU[1] > 0 && i >= nU - s.rmU[0], m = rm(e, i, nU, s.rmU);
          tint(e, red, true);
          var xs = fresh ? lerp(ux(U + 5), ux(i), eio(aa)) : ux(i);
          e.setAttribute('cx', f1(xs)); e.setAttribute('cy', f1(YU + m[0])); op(e, aa * m[1]);
        });
      } };
  }
  /* ماشین منها */
  function machE(sv, p, lbl) { var c = g(p); K.rr(c, -30, -30, 60, 60, 10, '#fff4e6', ORA, 3); var gr = S(c, 'path', { d: 'M0 -11 L4 -4 L11 -4 L6 2 L8 10 L0 6 L-8 10 L-6 2 L-11 -4 L-4 -4 Z', fill: LORA, stroke: ORA, 'stroke-width': 1.5 }); T(c, 0, 20, lbl || '−1.9', { size: 14, w: 900, fill: ORA, ltr: true }); at(gr, 0, -7); c.gear = gr; op(c, 0); return c; }
  /* نوار ده‌قسمتی با رنگ جداگانهٔ هر قسمت: set(a, aDiv, cols[] یا null) */
  function seg10(p, x, y, w, h) {
    var c = g(p), pw = w / 10, R = [], D = [];
    K.rr(c, x, y - h / 2, w, h, 6, '#fff', INK, 2.5);
    for (var i = 0; i < 10; i++) R.push(S(c, 'rect', { x: f1(x + i * pw + 1.5), y: f1(y - h / 2 + 1.5), width: f1(pw - 3), height: h - 3, rx: 3, fill: '#fff' }));
    for (var j = 1; j < 10; j++) D.push(S(c, 'line', { x1: f1(x + j * pw), x2: f1(x + j * pw), y1: y - h / 2, y2: y + h / 2, stroke: '#495057', 'stroke-width': 1.6 }));
    op(c, 0);
    return { g: c, X: function (k) { return x + k * pw; }, pw: pw,
      set: function (a, aDiv, fills) { if (a <= 0) { op(c, 0); return; } op(c, cl(a * 2)); D.forEach(function (d, i) { op(d, cl(aDiv * 9 - i + .5)); });
        R.forEach(function (r, i) { var f = fills ? fills[i] : null; if (f) { fillc(r, f[0]); op(r, cl(f[1])); } else op(r, 0); }); } };
  }
  /* شناگر کوچک در خط مسابقه */
  function swimmer(p, col) { var c = g(p); S(c, 'ellipse', { rx: 18, ry: 7, fill: col, opacity: .35 }); S(c, 'circle', { cx: 12, cy: -3, r: 8, fill: '#ffd8a8', stroke: '#7f5539', 'stroke-width': 1.5 }); K.rr(c, 3, -12, 18, 7, 3, col); var arm = S(c, 'path', { d: 'M0 0 Q-10 -16 -20 -4', fill: 'none', stroke: '#ffd8a8', 'stroke-width': 4, 'stroke-linecap': 'round' }); c.arm = arm; op(c, 0); return c; }
  /* چراغ ستون: از چند [ستون, شدت] پررنگ‌ترین روشن می‌شود */
  function hlMax(CA, arr) { var b = null; arr.forEach(function (q) { if (q[1] > 0 && (!b || q[1] > b[1])) b = q; }); CA.hl(b ? b[0] : 0, b ? b[1] : 0); }
