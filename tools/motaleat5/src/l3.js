
  /* ═════════════ حکومت در کشور ما (صفحهٔ ۵۳) ═════════════ */
  A.flagIR = function (sv) {
    var g = G(sv), fl = flag(sv, g, 300, { pole: 330 }), bs = burst(g, 14);
    var t = pill(sv, g, 'جمهوری اسلامی ایران', { size: 32, stroke: C.green, fill: C.greenD });
    var ks = [kidK(sv, 0, 110, 330, .55), kidK(sv, 1, 650, 330, .55, { flip: true })];
    var mini = [0, 1, 2, 3, 4, 5].map(function () { var f = flag(sv, g, 44, { pole: 60 }); return f; });
    return function (u, sp) {
      var P2 = clock(u, sp);
      tr(fl.g, 400, 170, back(seg(u, .1, .7))); op(fl.g, seg(u, .1, .3)); fl.set(u);
      pop(t.g, 380, 400, P2(.45, .5)); bs.set(380, 170, P2(.5, 1));
      ks.forEach(function (k, i) { k.set(u, { arm: i ? 8 : -150 + Math.sin(u * 5) * 15, arm2: i ? 150 - Math.sin(u * 5) * 15 : -8, jump: .3 }); op(k.g, P2(.3, .4)); });
      mini.forEach(function (m, i) { tr(m.g, i < 3 ? 40 + i * 30 : 640 + (i - 3) * 30, 120 + (i % 3) * 50, .8); m.set(u + i); op(m.g, P2(.6 + i * .04, .4) * .8); });
    };
  };
  /* خط زمان */
  function timeline(sv, g, marks, o) {
    o = o || {}; var tl = G(g), x0 = 700, x1 = 60, y = o.y || 250;
    rrect(tl, x1 - 10, y - 8, x0 - x1 + 20, 16, 8, '#cfd8dc');
    var fill = rrect(tl, x1, y - 8, 10, 16, 8, C.gold);
    var ms = marks.map(function (m) {
      var b = G(tl); circ(b, 0, 0, 16, '#fff', m.col || C.red, 5);
      var lb = G(b); rrect(lb, -100, -m.h - 30, 200, m.h, 18, '#fff', m.col || C.red, 3).setAttribute('filter', shadow(sv));
      m.lines.forEach(function (s, i) { T(lb, 0, -m.h - 30 + 26 + i * 30, s, { size: i ? 19 : 24, fill: i ? C.ink : (m.col || C.red) }); });
      var yr = T(b, 0, 40, m.year, { size: 24, fill: '#455a64' }); b._x = lerp(x0, x1, m.p);
      tr(b, b._x, y); return b;
    });
    return { g: tl, set: function (p, u) { var w = (x0 - x1) * cl(p); fill.setAttribute('x', (x0 - w).toFixed(1)); fill.setAttribute('width', Math.max(0, w).toFixed(1)); ms.forEach(function (b, i) { var a = cl((p - marks[i].p) * 6 + .4); pop(b, b._x, y, a); }); } };
  }
  A.tl1357 = function (sv) {
    var g = G(sv), tl = timeline(sv, g, [{ p: .15, year: 'پیش از ۱۳۵۷', lines: ['حکومت سلطنتی', 'پهلوی'], h: 90, col: '#6d4c41' }, { p: .62, year: '۲۲ بهمن ۱۳۵۷', lines: ['پیروزی انقلاب', 'به رهبری امام خمینی'], h: 90, col: C.green }], { y: 300 });
    var bs = burst(g, 14), fl = flag(sv, g, 90, { pole: 110 });
    return function (u, sp) {
      var P2 = clock(u, sp); tl.set(seg(u, .1, Math.max(1, sp * .7)) * .75, u);
      bs.set(lerp(700, 60, .62), 300, P2(.55, 1)); tr(fl.g, 160, 90, 1); fl.set(u); op(fl.g, P2(.6, .4));
    };
  };
  A.pahlavi = function (sv) {
    var g = G(sv), cr = crown(g), card = tcard(sv, g, 420, 130, 'حکومت سلطنتی پهلوی', ['ستمگر بود', 'مردم آن را انتخاب نکرده بودند'], ['#efebe9', '#6d4c41', '#3e2723'], { size: 23 });
    var x = mark(g, false, 34), crack = P(g, 'M-10 -30 L6 -6 L-6 6 L10 30', 'none', '#3e2723', 4);
    return function (u, sp) {
      var P2 = clock(u, sp), f = P2(.55, .7);
      tr(cr, 380 + f * 30, 120 + f * f * 220, 1.4, f * 80); op(cr, seg(u, .1, .4) * (1 - P2(.9, .3)));
      tr(crack, 380 + f * 30, 120 + f * f * 220, 1.4, f * 80); op(crack, P2(.4, .2) * (1 - P2(.9, .3)));
      pop(card.g, 380, 330, P2(.15, .5)); pop(x, 600, 300, P2(.6, .4));
    };
  };
  A.vote98 = function (sv) {
    var g = G(sv), bx = ballot(g), papers = [0, 1, 2, 3, 4, 5].map(function () { var p = G(g); rrect(p, -22, -14, 44, 28, 4, '#fff', '#90a4ae', 2); T(p, 0, 1, 'آری', { size: 13, fill: C.green }); return p; });
    var bar = G(g); rrect(bar, -300, -26, 600, 52, 26, '#eceff1', '#90a4ae', 3); var fillR = rrect(bar, 300, -22, 10, 44, 22, C.green), fillN = rrect(bar, -296, -22, 4, 44, 22, C.red);
    var pct = T(g, 0, 0, '', { size: 46, fill: C.greenD }), lbA = T(g, 0, 0, 'آری', { size: 26, fill: C.greenD }), lbN = T(g, 0, 0, 'نه', { size: 20, fill: C.redD });
    var ppl = [0, 1, 2, 3, 4, 5].map(function (i) { return i % 2 ? man(sv, 0, 0, { s: .38, suit: ['#5d4037', '#37474f', '#1565c0'][i % 3], chador: i === 3, ph: i }) : kidK(sv, i, 0, 0, .3); });
    return function (u, sp) {
      var P2 = clock(u, sp);
      tr(bx, 380, 160); op(bx, seg(u, .1, .4));
      papers.forEach(function (p, i) { var ph = ((u * .9 + i / 6) % 1); tr(p, 380 + Math.sin(i * 2) * 40 * (1 - ph), 30 + ph * 66, 1, Math.sin(i) * 20 * (1 - ph)); op(p, (ph < .85 ? 1 : 0) * seg(u, .3, .3)); });
      var a = P2(.3, 1.6), v = 98 * eo(a), w = 592 * v / 100;
      tr(bar, 380, 300); op(bar, P2(.2, .4)); fillR.setAttribute('x', (296 - w).toFixed(1)); fillR.setAttribute('width', Math.max(0, w).toFixed(1)); fillN.setAttribute('width', (a > .9 ? 10 : 4));
      pct.textContent = 'بیش از ' + FA(Math.round(v)) + '٪'; pct.setAttribute('x', 380); pct.setAttribute('y', 370); op(pct, P2(.3, .4));
      lbA.setAttribute('x', 560); lbA.setAttribute('y', 254); op(lbA, P2(.35, .4)); lbN.setAttribute('x', 110); lbN.setAttribute('y', 254); op(lbN, P2(.5, .4));
      ppl.forEach(function (p, i) { p.set(u, { arm: -150, jump: P2(.8, .3) * .5 }); var x = i < 3 ? 90 + i * 60 : 560 + (i - 3) * 60; p.g.setAttribute('transform', 'translate(' + x + ' ' + (130 + (p.adult ? 0 : 30)) + ') scale(' + (p.adult ? .38 : .3) + ')'); op(p.g, P2(.1 + i * .05, .4)); });
    };
  };
  A.farvardin12 = function (sv) {
    var g = G(sv), cal = calendar(g, 'فروردین', '۱۲', '۱۳۵۸', C.green), bs = burst(g, 14), cf = confetti(G(g), 26);
    var tag = pill(sv, g, 'روز جمهوری اسلامی', { size: 28, stroke: C.green, fill: C.greenD });
    var fl1 = flag(sv, g, 80, { pole: 100 }), fl2 = flag(sv, g, 80, { pole: 100 });
    return function (u, sp) {
      var P2 = clock(u, sp), a = seg(u, .1, .6);
      tr(cal, 380, 200, back(a) * 1.3, Math.sin(u * 2) * 3); op(cal, a);
      var n = Math.min(12, 1 + Math.floor(P2(.2, .9) * 11.99)); cal._big.textContent = FA(n);
      bs.set(380, 200, P2(.65, 1)); pop(tag.g, 380, 400, P2(.7, .5)); cf(u, P2(.7, .4));
      tr(fl1.g, 140, 160, 1); fl1.set(u); tr(fl2.g, 650, 160, 1); fl2.set(u + 1); op(fl1.g, P2(.6, .4)); op(fl2.g, P2(.6, .4));
    };
  };
  A.defIR = function (sv) {
    var g = G(sv);
    var c1 = tcard(sv, g, 300, 190, 'جمهوری', ['مردم در ادارهٔ کشور', 'و انتخاب افراد شایسته', 'نقش دارند'], PW.ppl, { size: 21 });
    var c2 = tcard(sv, g, 300, 190, 'اسلامی', ['قوانین اسلامی', 'اجرا می‌شود'], PW.e, { size: 23 });
    var plus = G(g); circ(plus, 0, 0, 26, C.gold); T(plus, 0, 2, '+', { size: 40, fill: '#fff', ltr: true });
    var res = pill(sv, g, 'جمهوری اسلامی', { size: 32, stroke: C.green, fill: C.greenD }), bs = burst(g, 12);
    var ic1 = ico(g, 'people', 0, 0, 1), ic2 = ico(g, 'mosque', 0, 0, .9);
    return function (u, sp) {
      var P2 = clock(u, sp), m = P2(.8, .5);
      pop(c2.g, 570 - m * 40, 190, P2(.1, .5)); pop(c1.g, 190 + m * 40, 190, P2(.35, .5)); pop(plus, 380, 190, P2(.55, .4));
      pop(ic2, 570 - m * 40, 330, P2(.15, .5)); pop(ic1, 190 + m * 40, 330, P2(.4, .5));
      pop(res.g, 380, 420, m); bs.set(380, 420, P2(.85, 1));
    };
  };

  /* ═════════════ قانون اساسی (صفحهٔ ۵۳) ═════════════ */
  A.lawTop = function (sv) {
    var g = G(sv), steps = [['قانون اساسی', C.green, 300], ['قانون‌های مجلس', C.blue, 420], ['مقرّرات و آیین‌نامه‌ها', C.pur, 540]];
    var bl = steps.map(function (s, i) { var b = G(g); rrect(b, -s[2] / 2, -40, s[2], 80, 18, i ? '#fff' : '#e8f5e9', s[1], 4).setAttribute('filter', shadow(sv)); T(b, 0, 2, s[0], { size: i ? 24 : 30, fill: s[1] }); return b; });
    var bk = lawBook(g), cr = F.star(g, 0, 0, 22, '#ffca28'), tag = pill(sv, g, 'مهم‌ترین قانون هر کشور', { size: 24, stroke: C.gold, fill: C.goldD });
    return function (u, sp) {
      var P2 = clock(u, sp);
      bl.forEach(function (b, i) { rise(b, 380, 160 + i * 96, P2(.1 + (2 - i) * .15, .5)); });
      tr(bk, 120, 170 + bob(u, 0, 4), .8); op(bk, P2(.55, .4)); F.twinkle(cr, 380, 100, u, 0, 1.2); op(cr, P2(.6, .4));
      pop(tag.g, 380, 440 - 6, P2(.7, .5));
    };
  };
  A.lawBook = function (sv) {
    var g = G(sv), bk = G(g);
    var lp = G(bk), rp = G(bk);
    P(lp, 'M0 -120 Q-100 -140 -230 -118 V120 Q-100 100 0 120 Z', '#fffdf5', '#8d6e63', 3); P(rp, 'M0 -120 Q100 -140 230 -118 V120 Q100 100 0 120 Z', '#fffdf5', '#8d6e63', 3);
    T(rp, 115, -86, 'روش ادارهٔ کشور', { size: 22, fill: C.greenD });
    var mini = G(rp); rrect(mini, -40, -16, 80, 32, 10, PW.lead[0], PW.lead[1], 2.5); T(mini, 0, 1, 'رهبری', { size: 15, fill: PW.lead[2] });
    [[-70, PW.m, 'مقنّنه'], [0, PW.e, 'مجریه'], [70, PW.q, 'قضائیه']].forEach(function (q) { rrect(mini, q[0] - 32, 44, 64, 30, 9, q[1][0], q[1][1], 2.5); T(mini, q[0], 59, q[2], { size: 13, fill: q[1][2] }); P(mini, 'M0 16 V30 M' + q[0] + ' 30 V44', 'none', '#78909c', 2); });
    P(mini, 'M-70 30 H70', 'none', '#78909c', 2); rrect(mini, -100, 92, 200, 26, 10, PW.ppl[0], PW.ppl[1], 2.5); T(mini, 0, 105, 'مردم', { size: 14, fill: PW.ppl[2] });
    tr(mini, 115, -20);
    for (var i = 0; i < 7; i++) P(lp, 'M-30 ' + (-80 + i * 26) + ' H-200', 'none', '#d7ccc8', 4);
    T(lp, -115, -100, 'قانون اساسی', { size: 22, fill: C.orD });
    var cover = lawBook(g);
    return function (u, sp) {
      var P2 = clock(u, sp), o = P2(.1, .8);
      tr(cover, 380 - o * 0, 230, 1.3 * (1 - o) + .001); op(cover, 1 - o);
      tr(bk, 380, 240, .4 + .6 * eo(o)); op(bk, o); op(mini, P2(.5, .5));
    };
  };
  var GOV = { top: { t: 'رهبری', col: PW.lead, w: 240, size: 30 }, y0: 56, y1: 232, kh: 150, kw: 224,
    kids: [{ t: 'قوّهٔ مقنّنه', lines: ['مجلس شورای اسلامی', 'شورای نگهبان'], col: PW.m, size: 19 },
      { t: 'قوّهٔ مجریه', lines: ['رئیس‌جمهور', 'وزیران'], col: PW.e, size: 20 },
      { t: 'قوّهٔ قضائیه', lines: ['رئیس قوّهٔ قضائیه', 'دادسراها و دادگاه‌ها'], col: PW.q, size: 18 }],
    base: { t: 'مردم', col: PW.ppl, y: 372 } };
  function govChart(name, st) {
    A[name] = function (sv) {
      var g = G(sv), ch = orgChart(sv, g, GOV), icons = [['law', PW.m[1]], ['gear', PW.e[1]], ['scales', PW.q[1]]].map(function (q) { var b = G(g); circ(b, 0, 0, 28, '#fff', q[1], 4); if (q[0] === 'gear') { b._g = gear(b, 13, PW.e[1]); } else ico(b, q[0], 0, 0, .46); return b; });
      var ppl = [];
      for (var i = 0; i < 8; i++) ppl.push(kidK(sv, i, 0, 0, .22));
      var sun = F.star(g, 0, 0, 16, '#ffca28');
      return function (u, sp) {
        var P2 = clock(u, sp), all = st.all;
        var o = { top: all ? P2(.15, .5) : 1, wires: all ? P2(.3, .6) : 1, kids: [0, 1, 2].map(function (i) { return all ? P2(.45 + i * .1, .5) : (st.upto != null ? (i < st.upto ? 1 : i === st.upto ? P2(.1, .5) : 0) : 1); }), hi: st.hi, hiTop: st.hiTop ? P2(.1, .5) : 0, base: all ? P2(.8, .5) : (st.base ? P2(.1, .6) : (st.noBase ? 0 : 1)) };
        if (st.top0) o.top = P2(.1, .6);
        if (st.noKids) { o.kids = [0, 0, 0]; o.wires = 0; }
        ch.set(o, u);
        icons.forEach(function (b, i) { var a = o.kids[i]; pop(b, ch.xs[i] + 88, 232 - 78, a, st.hi === i ? 1 + .12 * Math.sin(u * 6) : 1); if (b._g) b._g.setAttribute('transform', 'rotate(' + (u * 60 % 360).toFixed(0) + ')'); });
        ppl.forEach(function (p, i) { p.set(u, { arm: -160 + Math.sin(u * 4 + i) * 20, jump: st.base ? .5 : 0 }); p.g.setAttribute('transform', 'translate(' + (i < 4 ? 70 + i * 26 : 610 + (i - 4) * 26) + ' ' + (440 - Math.abs(Math.sin(u * 5 + i)) * (st.base ? 6 : 0)).toFixed(1) + ') scale(.22)'); op(p.g, o.base); });
        F.twinkle(sun, 380 + 140, 40, u, 0, 1); op(sun, st.hiTop ? 1 : 0);
      };
    };
  }
  govChart('gc0', { all: true });
  govChart('gc1', { top0: true, hiTop: true, noKids: true, noBase: true });
  govChart('gc2', { upto: 0, hi: 0, noBase: true });
  govChart('gc3', { upto: 1, hi: 1, noBase: true });
  govChart('gc4', { upto: 2, hi: 2, noBase: true });
  govChart('gc5', { base: true });

  /* ═════════════ قوای سه‌گانه و رهبر (صفحهٔ ۵۴) ═════════════ */
  function temple(sv, g, o) {
    o = o || {}; var t = G(g);
    var base = G(t); rrect(base, -320, 0, 640, 46, 10, PW.ppl[0], PW.ppl[1], 4); T(base, 0, 24, 'مردم', { size: 24, fill: PW.ppl[2] });
    var cols = [[200, PW.m, 'مقنّنه'], [0, PW.e, 'مجریه'], [-200, PW.q, 'قضائیه']].map(function (c) {
      var p = G(t); rrect(p, -56, -200, 112, 200, 10, c[1][0], c[1][1], 4); for (var k = -30; k <= 30; k += 30) P(p, 'M' + k + ' -186 V-14', 'none', c[1][1], 2.5);
      rrect(p, -70, -214, 140, 22, 6, c[1][1]); rrect(p, -70, -12, 140, 16, 6, c[1][1]);
      var lb = G(p); rrect(lb, -54, -126, 108, 40, 14, '#fff', c[1][1], 3); T(lb, 0, -106, c[2], { size: 21, fill: c[1][2] });
      p._x = c[0]; p.setAttribute('transform', 'translate(' + c[0] + ' 0)'); return p;
    });
    var roof = G(t); P(roof, 'M-330 -216 L0 -300 L330 -216 Z', PW.lead[0], PW.lead[1], 4); T(roof, 0, -246, o.roof || 'حکومت', { size: 28, fill: PW.lead[2] });
    return { g: t, base: base, cols: cols, roof: roof };
  }
  A.pillars = function (sv) {
    var g = G(sv), tp = temple(sv, g, { roof: 'حکومت' });
    return function (u, sp) {
      var P2 = clock(u, sp); tr(tp.g, 380, 410, .92);
      rise(tp.base, 0, 0, seg(u, .1, .5));
      tp.cols.forEach(function (c, i) { var a = P2(.2 + i * .15, .6); c.setAttribute('transform', 'translate(' + c._x + ' 0) scale(1 ' + Math.max(.001, eo(a)).toFixed(3) + ')'); op(c, a > 0 ? 1 : 0); });
      var r = P2(.7, .5); tr(tp.roof, 0, -(1 - eo(r)) * 80); op(tp.roof, r);
    };
  };
  A.oversee = function (sv) {
    var g = G(sv), beams = G(g), tp = temple(sv, g, { roof: 'رهبری' }), eye = ico(g, 'compass', 0, 0, 1);
    var bm = [200, 0, -200].map(function (x) { return P(beams, 'M0 0 L' + (x - 50) + ' 200 L' + (x + 50) + ' 200 Z', 'rgba(255,213,79,.35)'); });
    var t1 = pill(sv, g, 'نظارت', { size: 24, stroke: C.gold, fill: C.goldD }), t2 = pill(sv, g, 'هدایت', { size: 24, stroke: C.gold, fill: C.goldD });
    return function (u, sp) {
      var P2 = clock(u, sp); tr(tp.g, 380, 420, .9); tr(beams, 380, 420 - 270 * .9, .9);
      bm.forEach(function (b, i) { op(b, P2(.3 + i * .1, .5) * (.6 + .4 * Math.sin(u * 3 + i))); });
      tr(eye, 380, 420 - 300 * .9 - 34, .7, u * 30 % 360); op(eye, P2(.2, .4));
      pop(t1.g, 120, 70, P2(.35, .5)); pop(t2.g, 640, 70, P2(.75, .5));
    };
  };
  A.faqih = function (sv) {
    var g = G(sv), card = tcard(sv, g, 480, 110, 'رهبر جامعهٔ اسلامی', ['فقیهی آگاه به مسائل زمان'], PW.lead, { size: 25 });
    var books = G(g); [['#8d6e63', 0], ['#2e7d32', -22], ['#1565c0', -44], ['#ad1457', -66]].forEach(function (b, i) { rrect(books, -70 + i * 4, b[1] - 10, 140 - i * 8, 22, 4, b[0]); });
    var glb = ico(g, 'globe', 0, 0, 1.1);
    var l1 = pill(sv, g, 'فقیه: دانا به احکام اسلام', { size: 21, stroke: C.brown, fill: '#4e342e' }), l2 = pill(sv, g, 'آگاه از مسائل زمان', { size: 21, stroke: C.blue, fill: C.blueD });
    return function (u, sp) {
      var P2 = clock(u, sp);
      pop(card.g, 380, 80, seg(u, .1, .5));
      rise(books, 560, 300, P2(.25, .5)); pop(l1.g, 560, 380, P2(.3, .5));
      tr(glb, 200, 270, back(P2(.6, .5)), u * 20 % 360); op(glb, P2(.6, .3)); pop(l2.g, 200, 380, P2(.65, .5));
    };
  };
  function traits(list) {
    return function (sv) {
      var g = G(sv), items = list.map(function (t) { var b = G(g); circ(b, 0, 0, 74, '#fff', t[2], 6).setAttribute('filter', shadow(sv)); ico(b, t[0], 0, -10, .9); T(b, 0, 110, t[1], { size: 26, fill: t[2] }); return b; });
      var head = pill(sv, g, 'ویژگی‌های رهبر', { size: 26, stroke: C.gold, fill: C.goldD });
      var n = list.length, xs = list.map(function (_, i) { return 380 + ((n - 1) / 2 - i) * (n > 2 ? 230 : 280); });
      return function (u, sp) {
        var P2 = clock(u, sp); pop(head.g, 380, 46, seg(u, .05, .4));
        items.forEach(function (b, i) { pop(b, xs[i], 220 + bob(u, i, 4), P2(.2 + i * (.7 / n), .5)); });
      };
    };
  }
  A.traits1 = traits([['book', 'عالِم', C.blue], ['scales', 'عادل', C.pur], ['lion', 'شجاع', C.or]]);
  A.traits2 = traits([['mosque', 'پیرو دستورهای اسلام', C.teal], ['eye', 'آگاه از اوضاع جامعه', C.green]]);
  /* لوح رهبران */
  function plaque(sv, g, num, name, sub, years, col) {
    var p = G(g); col = col || PW.lead;
    rrect(p, -110, -110, 220, 220, 22, '#fffaf0', col[1], 5).setAttribute('filter', shadow(sv)); rrect(p, -100, -100, 200, 200, 16, 'none', col[1], 1.5).setAttribute('stroke-dasharray', '6 5');
    badge(p, 0, -70, num, { r: 26, size: 26, fill: col[1], color: '#fff' });
    name.forEach(function (s, i) { T(p, 0, -18 + i * 32, s, { size: name.length > 2 ? 19 : 22, fill: col[2] }); });
    if (sub) T(p, 0, 58, sub, { size: 16, fill: '#6d4c41', weight: 800 });
    T(p, 0, 86, years, { size: 18, fill: '#455a64' });
    return p;
  }
  A.leaders1 = function (sv) {
    var g = G(sv), pl = plaque(sv, g, '۱', ['اوّلین رهبر', 'حضرت امام خمینی'], 'قُدِّسَ سِرُّه', 'رهبر انقلاب', PW.lead);
    var tl = timeline(sv, g, [{ p: .5, year: '۱۳۵۷', lines: ['هدایت انقلاب', 'و پیروزی آن'], h: 90, col: C.green }], { y: 340 }), fl = flag(sv, g, 90, { pole: 110 });
    return function (u, sp) {
      var P2 = clock(u, sp); pop(pl, 600, 140, seg(u, .1, .6), .9);
      tl.set(P2(.35, .9) * .55, u); op(tl.g, P2(.3, .4)); tr(fl.g, 640, 80, 1); fl.set(u); op(fl.g, P2(.5, .4));
    };
  };
  A.leaders3 = function (sv) {
    var g = G(sv);
    var p1 = plaque(sv, g, '۱', ['حضرت', 'امام خمینی'], 'قُدِّسَ سِرُّه', '۱۳۵۷ تا ۱۳۶۸'), p2 = plaque(sv, g, '۲', ['آیت‌الله', 'سیّد علی خامنه‌ای'], 'شهادت: اسفند ۱۴۰۴', '۱۳۶۸ تا ۱۴۰۴'), p3 = plaque(sv, g, '۳', ['آیت‌الله', 'سیّد مجتبی خامنه‌ای'], 'برگزیدهٔ مجلس خبرگان', 'از اسفند ۱۴۰۴', PW.e);
    var ar = [arrow(g, 495, 200, 465, 200, '#8d6e63', { sw: 5 }), arrow(g, 295, 200, 265, 200, '#8d6e63', { sw: 5 })];
    var tag = pill(sv, g, 'مجلس خبرگان رهبری، رهبر را برمی‌گزیند', { size: 21, stroke: C.green, fill: C.greenD });
    var upd = pill(sv, g, 'به‌روزرسانی', { size: 18, stroke: C.red, fill: C.redD });
    return function (u, sp) {
      var P2 = clock(u, sp);
      pop(p1, 615, 200, seg(u, .05, .4), .92); pop(p2, 380, 200, seg(u, .2, .4), .92); pop(p3, 145, 200, P2(.45, .6), .95 + .03 * Math.sin(u * 4) * P2(.45, .6));
      ar[0].set(seg(u, .3, .4)); ar[1].set(P2(.4, .4));
      pop(tag.g, 380, 400, P2(.35, .5)); pop(upd.g, 145, 62, P2(.5, .4));
    };
  };

  /* ═════════════ قوّهٔ مقنّنه (صفحهٔ ۵۵) ═════════════ */
  A.lawsCountry = function (sv) {
    var g = G(sv), sk = skyline(sv, g), fl = flag(sv, g, 70, { pole: 90 });
    var scr = [0, 1, 2].map(function (i) { return scroll(g, 110, 120, 'قانون'); });
    var t = pill(sv, g, 'برای ادارهٔ کشور، قانون لازم است', { size: 24, stroke: C.blue, fill: C.blueD });
    var gr = [gear(g, 30, C.green), gear(g, 22, C.teal)];
    return function (u, sp) {
      var P2 = clock(u, sp); tr(sk, 380, 420); op(sk, seg(u, .1, .5)); tr(fl.g, 470, 210, 1); fl.set(u); op(fl.g, seg(u, .2, .4));
      scr.forEach(function (s, i) { var a = P2(.25 + i * .15, .5); tr(s, 170 + i * 210, lerp(-60, 150, eo(a)) + bob(u, i, 4), .8, Math.sin(u * 2 + i) * 4); op(s, a); });
      pop(t.g, 380, 50, P2(.1, .5));
      tr(gr[0], 650, 330, 1, u * 60 % 360); tr(gr[1], 694, 290, 1, -u * 82 % 360); op(gr[0], P2(.6, .4)); op(gr[1], P2(.6, .4));
    };
  };
  A.lawEx = function (sv) {
    var g = G(sv);
    var c1 = tcard(sv, g, 320, 300, 'بودجهٔ آموزش و پرورش', ['هر سال چقدر', 'از درآمد کشور؟'], PW.m, { size: 21, ts: 21 }), c2 = tcard(sv, g, 320, 300, 'سربازی جوانان', ['زمان و مدّت آن', 'چقدر باشد؟'], PW.e, { size: 21, ts: 21 });
    var sch = ico(g, 'school', 0, 0, 1.1), coins = [0, 1, 2, 3, 4].map(function () { return ico(g, 'coin', 0, 0, .35); }), sol = ico(g, 'soldier', 0, 0, 1.1), cal = calendar(g, 'سربازی', '؟', 'ماه', C.green);
    return function (u, sp) {
      var P2 = clock(u, sp);
      pop(c1.g, 570, 230, seg(u, .1, .5)); pop(c2.g, 190, 230, P2(.55, .5));
      tr(sch, 570, 320, 1); op(sch, P2(.2, .4));
      coins.forEach(function (c, i) { var ph = (u * .6 + i / 5) % 1; tr(c, 490 + ph * 60, 230 + ph * 60, .35); op(c, P2(.25, .4) * (1 - ph)); });
      tr(sol, 250, 320, 1); op(sol, P2(.6, .4)); tr(cal, 130, 330, .5); op(cal, P2(.7, .4));
    };
  };
  A.powM = function (sv) {
    var g = G(sv), dm = domeHall(sv, g, PW.m), scr = scroll(g, 160, 150, 'قانون'), st = G(g); rrect(st, -80, -26, 160, 52, 10, 'rgba(255,255,255,.8)', C.green, 5); T(st, 0, 2, 'تصویب شد', { size: 24, fill: C.green });
    var t = tcard(sv, g, 300, 100, 'قوّهٔ مقنّنه', ['قانون‌گذاری'], PW.m, { size: 26 }), stamp = ico(g, 'stamp', 0, 0, 1);
    return function (u, sp) {
      var P2 = clock(u, sp); tr(dm, 560, 400, 1.15); op(dm, seg(u, .1, .5));
      pop(scr, 200, 280, P2(.2, .5)); pop(t.g, 200, 80, seg(u, .15, .5));
      var a = P2(.55, .4); tr(stamp, 230, 230 - (1 - a) * 80 + (a >= 1 ? 0 : 0), 1); op(stamp, a > 0 && a < 1 ? 1 : 0);
      var b = P2(.65, .4); tr(st, 210, 320, 1 + (1 - b) * .5, -10); op(st, b);
    };
  };
  A.vote4 = function (sv) {
    var g = G(sv), bx = ballot(g), ring = G(g), dots = [];
    for (var i = 0; i < 4; i++) { var d = G(ring); circ(d, 0, 0, 36, '#fff', C.blue, 4); T(d, 0, 1, FA(i + 1), { size: 30, fill: C.blueD }); dots.push(d); }
    var lb = pill(sv, g, 'هر ۴ سال یک‌بار، با رأی مردم', { size: 26, stroke: C.blue, fill: C.blueD }), arc = P(g, '', 'none', C.blue, 5);
    var hand = G(g); rrect(hand, -22, -14, 44, 28, 4, '#fff', '#90a4ae', 2); T(hand, 0, 1, 'رأی', { size: 14, fill: C.green });
    return function (u, sp) {
      var P2 = clock(u, sp); tr(bx, 380, 250, 1.1); op(bx, seg(u, .1, .4));
      var k = P2(.15, 1.2) * 4;
      dots.forEach(function (d, i) { var a = i / 4 * Math.PI * 2 - Math.PI / 2, x = 380 + Math.cos(a) * 170, y = 230 + Math.sin(a) * 140; pop(d, x, y, cl(k - i), i < k - .5 ? 1 + .1 * cl(1 - (k - i - 1)) : 1); });
      var ph = (u * .7) % 1; tr(hand, 380, 120 + ph * 70); op(hand, ph < .8 ? seg(u, .3, .3) : 0);
      pop(lb.g, 380, 440 - 10, P2(.6, .5));
    };
  };

  /* ═════════════ قوّهٔ مجریه (صفحهٔ ۵۵) ═════════════ */
  A.powE = function (sv) {
    var g = G(sv), t = tcard(sv, g, 320, 100, 'قوّهٔ مجریه', ['اجرای قوانین'], PW.e, { size: 26 });
    var scr = scroll(g, 140, 130, 'قانون'), gr = [gear(g, 40, C.green), gear(g, 28, C.teal)], ar = arrow(g, 470, 300, 380, 300, C.green, { sw: 6 });
    var res = [['school', 'آموزش'], ['hospital', 'بهداشت'], ['road', 'جادّه'], ['factory', 'پیشرفت']].map(function (q) { var b = G(g); circ(b, 0, 0, 44, '#fff', C.green, 4); ico(b, q[0], 0, -2, .7); var p = pill(sv, b, q[1], { size: 16, stroke: C.green, fill: C.greenD, shadow: false }); tr(p.g, 0, 60); return b; });
    return function (u, sp) {
      var P2 = clock(u, sp); pop(t.g, 380, 70, seg(u, .1, .5));
      pop(scr, 600, 300, P2(.15, .5)); tr(gr[0], 380 - 50, 300, 1, u * 70 % 360); tr(gr[1], 380 - 105, 262, 1, -u * 100 % 360); op(gr[0], P2(.3, .4)); op(gr[1], P2(.3, .4)); ar.set(P2(.25, .4));
      res.forEach(function (b, i) { pop(b, 160 - (i % 2) * 90 + 40, 230 + Math.floor(i / 2) * 140 - (i % 2 ? 0 : 0), P2(.5 + i * .1, .5)); });
    };
  };
  A.govWorks = function (sv) {
    var g = G(sv), list = [['school', 'آموزش و پرورش'], ['hospital', 'بهداشت و درمان'], ['ship', 'صادرات و واردات'], ['globe', 'روابط با کشورها'], ['police', 'امنیت مردم']];
    var head = pill(sv, g, 'کارهای دولت', { size: 28, stroke: C.green, fill: C.greenD });
    var items = list.map(function (q) { var b = G(g); rrect(b, -66, -76, 132, 152, 22, '#fff', C.green, 4).setAttribute('filter', shadow(sv)); ico(b, q[0], 0, -18, .78); var w = q[1].split(' و '); (q[1].length > 11 ? [q[1].slice(0, q[1].lastIndexOf(' ')), q[1].slice(q[1].lastIndexOf(' ') + 1)] : [q[1]]).forEach(function (s, j, arr) { T(b, 0, 46 + j * 22 - (arr.length - 1) * 8, s, { size: 16, fill: C.greenD }); }); return b; });
    return function (u, sp) {
      var P2 = clock(u, sp); pop(head.g, 380, 50, seg(u, .05, .4));
      items.forEach(function (b, i) { pop(b, 670 - i * 145, 240 + bob(u, i, 5), P2(.1 + i * .17, .5)); });
    };
  };

  /* ═════════════ قوّهٔ قضائیه (صفحهٔ ۵۶) ═════════════ */
  A.powQ = function (sv) {
    var g = G(sv), t = tcard(sv, g, 320, 100, 'قوّهٔ قضائیه', ['نظارت بر اجرای درست قوانین'], PW.q, { size: 20 });
    var sc = scales(g), scr = scroll(g, 150, 150, 'قانون'), mg = magnifier(g, 36), ok = mark(g, true, 24);
    return function (u, sp) {
      var P2 = clock(u, sp); pop(t.g, 380, 70, seg(u, .1, .5));
      tr(sc.g, 200, 300, 1.1); sc.set(Math.sin(u * 1.5) * 10 * (1 - P2(.8, .4))); op(sc.g, P2(.15, .4));
      pop(scr, 540, 290, P2(.3, .5)); tr(mg, 540 + Math.sin(u * 1.6) * 40, 280 + Math.cos(u * 2.1) * 30, 1); op(mg, P2(.45, .4)); pop(ok, 620, 210, P2(.8, .4));
    };
  };
  A.campVs = function (sv) {
    var g = G(sv), al = man(sv, 0, 0, { s: .62, suit: '#1565c0', beard: true, ph: 3 }), sc = scales(g);
    var c1 = pill(sv, g, 'در اردو: آقای علوی', { size: 22, stroke: C.or, fill: C.orD }), c2 = pill(sv, g, 'در کشور: قوّهٔ قضائیه', { size: 22, stroke: PW.q[1], fill: PW.q[2] });
    var eq = G(g); circ(eq, 0, 0, 30, C.gold); T(eq, 0, 2, '=', { size: 38, fill: '#fff', ltr: true });
    var tent = G(g); P(tent, 'M-40 24 L0 -32 L40 24 Z', '#ff7043', '#bf360c', 3);
    return function (u, sp) {
      var P2 = clock(u, sp); al.set(u, { talk: P2(0, .1) > 0 && P2(.45, .1) < 1, arm: -50 }); al.g.setAttribute('transform', 'translate(570 ' + (190 + bob(u, 0, 2)).toFixed(1) + ') scale(.62)'); op(al.g, seg(u, .1, .4));
      pop(c1.g, 570, 410 - 10, P2(.05, .5)); tr(tent, 680, 120, 1); op(tent, seg(u, .15, .4));
      pop(eq, 380, 260, P2(.4, .4)); tr(sc.g, 190, 290, 1.1); sc.set(Math.sin(u * 2) * 8); op(sc.g, P2(.5, .4)); pop(c2.g, 190, 410 - 10, P2(.55, .5));
    };
  };
  A.threeSum = function (sv) {
    var g = G(sv), data = [['قوّهٔ مقنّنه', 'قانون می‌گذارد', 'law', PW.m], ['قوّهٔ مجریه', 'قانون را اجرا می‌کند', 'gear', PW.e], ['قوّهٔ قضائیه', 'نظارت و رسیدگی', 'scales', PW.q]];
    var cs = data.map(function (d) { var b = G(g); rrect(b, -112, -150, 224, 300, 24, d[3][0], d[3][1], 4).setAttribute('filter', shadow(sv)); rrect(b, -112, -150, 224, 56, 24, d[3][1]); S(b, 'rect', { x: -112, y: -110, width: 224, height: 16, fill: d[3][1] }); T(b, 0, -122, d[0], { size: 24, fill: '#fff' }); circ(b, 0, -16, 52, '#fff', d[3][1], 4); if (d[2] === 'gear') b._g = gear(b, 26, d[3][1]); else ico(b, d[2], 0, -16, .78); T(b, 0, 90, d[1], { size: 20, fill: d[3][2] }); return b; });
    return function (u, sp) {
      var P2 = clock(u, sp);
      cs.forEach(function (b, i) { pop(b, 620 - i * 240, 230 + bob(u, i, 3), P2(.1 + i * .27, .5)); if (b._g) b._g.setAttribute('transform', 'translate(0 -16) rotate(' + (u * 60 % 360).toFixed(0) + ')'); });
    };
  };

  /* ═════════════ فعّالیت‌های ۳ و ۴ (صفحهٔ ۵۶) ═════════════ */
  A.act3Q = function (sv) {
    var g = G(sv), q = qCard(sv, g, '۳', 'هم‌اکنون رئیس‌جمهور ما چه کسی است؟\nوزیر آموزش و پرورش کیست؟', C.blue);
    var mg = magnifier(g, 40), cards = [0, 1].map(function (i) { var b = G(g); rrect(b, -120, -60, 240, 120, 20, '#fff', i ? C.or : C.green, 4).setAttribute('filter', shadow(sv)); T(b, 0, -24, i ? 'وزیر آموزش و پرورش' : 'رئیس‌جمهور', { size: 21, fill: i ? C.orD : C.greenD }); T(b, 0, 22, '؟', { size: 40, fill: C.red }); return b; });
    return function (u, sp) {
      var P2 = clock(u, sp); pop(q, 380, 104, seg(u, .1, .5));
      pop(cards[0], 540, 320, P2(.3, .5)); pop(cards[1], 220, 320, P2(.6, .5));
      tr(mg, 380 + Math.sin(u * 1.4) * 230, 320 + Math.cos(u * 2) * 30, 1); op(mg, P2(.4, .4));
    };
  };
  A.act3A = function (sv) {
    var g = G(sv), cal = pill(sv, g, 'سال ۱۴۰۵', { size: 24, stroke: C.red, fill: C.redD });
    var c1 = tcard(sv, g, 320, 170, 'رئیس‌جمهور', ['آقای دکتر', 'مسعود پزشکیان'], PW.e, { size: 26 }), c2 = tcard(sv, g, 320, 170, 'وزیر آموزش و پرورش', ['آقای', 'علیرضا کاظمی'], ['#fff3e0', C.or, C.orD], { size: 26 });
    var i1 = ico(g, 'people', 0, 0, .9), i2 = ico(g, 'school', 0, 0, .9), bs = burst(g, 12), ok = [mark(g, true, 22), mark(g, true, 22)];
    return function (u, sp) {
      var P2 = clock(u, sp); pop(cal.g, 380, 50, seg(u, .05, .4));
      pop(c1.g, 570, 220, P2(.2, .5)); pop(c2.g, 190, 220, P2(.6, .5)); bs.set(570, 220, P2(.3, 1));
      pop(i1, 570, 370, P2(.25, .5)); pop(i2, 190, 370, P2(.65, .5)); pop(ok[0], 700, 150, P2(.4, .4)); pop(ok[1], 320, 150, P2(.8, .4));
    };
  };
  A.newspaper = function (sv) {
    var g = G(sv), np = newspaper(g, 420, 300, 'روزنامه'), cut = G(g); rrect(cut, -90, -52, 180, 104, 4, 'none', C.red, 4).setAttribute('stroke-dasharray', '10 7');
    var sc = G(g); P(sc, 'M0 0 L-46 -18 M0 0 L-46 18', 'none', '#607d8b', 6); circ(sc, -54, -20, 10, 'none', C.red, 5); circ(sc, -54, 20, 10, 'none', C.red, 5);
    var clip = G(g); rrect(clip, -90, -52, 180, 104, 4, '#fff', '#9e9e9e', 2.5); T(clip, 0, -24, 'خبر مجلس', { size: 18, fill: C.blueD }); T(clip, 0, 4, 'یا دولت', { size: 18, fill: C.greenD }); P(clip, 'M-70 30 H70', 'none', '#bdbdbd', 3);
    var tag = pill(sv, g, 'جدا کن و به کلاس ببر', { size: 22, stroke: C.or, fill: C.orD });
    return function (u, sp) {
      var P2 = clock(u, sp); pop(np, 380, 220, seg(u, .1, .5));
      var cp = P2(.25, .9); tr(cut, 380 + 105, 220 - 30, 1); op(cut, P2(.2, .3) * (1 - P2(.8, .2)));
      var per = 2 * (180 + 104), d = cp * per, sx, sy; if (d < 180) { sx = 90 - d; sy = -52; } else if (d < 284) { sx = -90; sy = -52 + (d - 180); } else if (d < 464) { sx = -90 + (d - 284); sy = 52; } else { sx = 90; sy = 52 - (d - 464); }
      tr(sc, 485 + sx, 190 + sy, 1, Math.sin(u * 14) * 10); op(sc, cp > 0 && cp < 1 ? 1 : 0);
      var f = P2(.8, .5); tr(clip, lerp(485, 160, eo(f)), lerp(190, 330, eo(f)), 1 + .1 * eo(f), -6 * eo(f)); op(clip, f > 0 ? 1 : 0);
      pop(tag.g, 380, 420, P2(.75, .5));
    };
  };
  A.newsSample = function (sv) {
    var g = G(sv), a = G(g), b = G(g);
    [[a, 'نمایندگان مجلس، قانون تازه‌ای', 'را بررسی کردند', PW.m, 'مربوط به مجلس'], [b, 'وزیر راه از جادّهٔ تازه', 'بازدید کرد', PW.e, 'مربوط به دولت']].forEach(function (q) { rrect(q[0], -160, -90, 320, 180, 8, '#fafafa', '#9e9e9e', 2.5).setAttribute('filter', shadow(sv)); T(q[0], 0, -50, q[1], { size: 19, fill: '#212121' }); T(q[0], 0, -20, q[2], { size: 19, fill: '#212121' }); P(q[0], 'M-130 10 H130 M-130 30 H100', 'none', '#bdbdbd', 3); var p = pill(sv, q[0], q[4], { size: 20, stroke: q[3][1], fill: q[3][2] }); tr(p.g, 0, 66); });
    var dm = domeHall(sv, g, PW.m), road = ico(g, 'road', 0, 0, 1);
    return function (u, sp) {
      var P2 = clock(u, sp); tr(a, 570, 200 + bob(u, 0, 3), back(P2(.1, .5)), -3); op(a, P2(.1, .3)); tr(b, 190, 200 + bob(u, 1, 3), back(P2(.55, .5)), 3); op(b, P2(.55, .3));
      tr(dm, 570, 420, .5); op(dm, P2(.3, .4)); tr(road, 190, 380, .9); op(road, P2(.75, .4));
    };
  };
