
  /* ═════════════ صحنه‌های اردو (صفحهٔ ۵۱) ═════════════ */
  /* منظرهٔ اردو: آسمان، تپه، جنگل، رودخانه و ساختمان */
  function scenery(sv, g, o) {
    o = o || {}; var sc = G(g);
    S(sc, 'rect', { x: 0, y: 0, width: 760, height: 528, rx: 18, fill: F.grad(sv, [['#e1f5fe', 0], ['#f1f8e9', .62], ['#c5e1a5', 1]]) });
    P(sc, 'M0 300 Q140 220 300 280 Q470 210 620 270 Q700 240 760 260 V528 H0 Z', '#aed581');
    P(sc, 'M0 340 Q200 300 380 336 Q560 300 760 330 V528 H0 Z', '#9ccc65');
    var sun = o.sun !== false ? F.sun(sc, 690, 64, 30) : null;
    var cl1 = F.cloud(sc, 140, 70, .55), cl2 = F.cloud(sc, 470, 50, .42);
    var trees = [], spots = o.trees || [[40, 300, .8, 'pine'], [110, 290, .65], [600, 296, .7, 'pine'], [700, 300, .85], [250, 286, .5, 'pine'], [520, 280, .5]];
    spots.forEach(function (t) { trees.push(tree(sc, t[0], t[1], t[2], t[3])); });
    var riv = o.river ? river(sv, sc, o.riverY || 430, 56) : null;
    var bld = o.building ? building(sc, o.bx || 380, o.by || 330, 170, 120, '#ffe0b2', { roof: 40 }) : null;
    return { g: sc, set: function (u) {
      if (sun) sun.set(u);
      cl1.setAttribute('transform', 'translate(' + (140 + Math.sin(u * .3) * 30).toFixed(1) + ' 70) scale(.55)'); cl2.setAttribute('transform', 'translate(' + (470 + Math.cos(u * .25) * 36).toFixed(1) + ' 50) scale(.42)');
      trees.forEach(function (t, i) { sway(t, u, i); }); if (riv) riv(u);
    } };
  }
  function title(sv, g, txt, col, y) { var p = pill(sv, g, txt, { size: 26, stroke: col || C.blue, fill: col || C.blueD }); return p; }

  /* آغاز درس */
  A.intro = function (sv) {
    var g = G(sv), sc = scenery(sv, g, { trees: [[40, 320, .7, 'pine'], [720, 320, .8]] });
    var bk = G(g); rrect(bk, -270, -112, 540, 224, 30, '#fff', '#2e7d32', 4).setAttribute('filter', shadow(sv));
    S(bk, 'rect', { x: -270, y: -112, width: 540, height: 56, rx: 30, fill: '#2e7d32' }); S(bk, 'rect', { x: -270, y: -80, width: 540, height: 24, fill: '#2e7d32' });
    T(bk, 0, -84, 'مطالعات اجتماعی پنجم', { size: 26, fill: '#fff' });
    var num = badge(bk, 214, 10, '۱۰', { r: 44, size: 42, fill: '#ffcf7a', color: '#c2185b' });
    T(bk, -30, -12, 'فصل ۲: سرزمین ما', { size: 24, fill: '#2e7d32' });
    T(bk, -30, 44, 'کشور ما چگونه اداره می‌شود؟', { size: 31, fill: C.ink });
    var fl = flag(sv, g, 110, { pole: 150 });
    var path = [['اردو', C.or], ['حکومت', C.blue], ['سه قوّه', C.pur]].map(function (q) { return pill(sv, g, q[0], { size: 24, stroke: q[1], fill: q[1] }); });
    var arr = [arrow(g, 455, 400, 405, 400, '#78909c', { sw: 4 }), arrow(g, 335, 400, 285, 400, '#78909c', { sw: 4 })];
    var kids = [kidK(sv, 0, 90, 380, .62), kidK(sv, 1, 670, 380, .62)];
    return function (u, sp) {
      var P2 = clock(u, sp); sc.set(u);
      pop(bk, 380, 170, seg(u, .1, .7)); pop(num, 214, 10, seg(u, .6, .6));
      tr(fl.g, 610, 70 + bob(u, 0, 2), .8); fl.set(u); op(fl.g, seg(u, .3, .6));
      [530, 370, 210].forEach(function (x, i) { pop(path[i].g, x, 400, P2(.25 + i * .22, .5)); });
      arr[0].set(P2(.4, .6)); arr[1].set(P2(.62, .6));
      kids[0].set(u, { arm: -150 + Math.sin(u * 6) * 20, jump: .4 }); kids[1].set(u, { arm2: 150 + Math.sin(u * 6 + 1) * 20, jump: .4 });
      op(kids[0].g, seg(u, .3, .5)); op(kids[1].g, seg(u, .5, .5));
    };
  };
  A.campScene = function (sv) {
    var g = G(sv), sc = scenery(sv, g, { river: true, riverY: 400, trees: [[40, 300, .9, 'pine'], [120, 290, .7], [210, 300, .8, 'pine'], [560, 292, .75], [640, 300, .9, 'pine'], [720, 296, .7], [300, 286, .55], [460, 282, .55, 'pine']] });
    var lb = [pill(sv, g, 'جنگل', { size: 24, stroke: C.green, fill: C.greenD }), pill(sv, g, 'خوش آب و هوا', { size: 24, stroke: C.gold, fill: C.goldD }), pill(sv, g, 'رودخانه', { size: 24, stroke: C.blue, fill: C.blueD })];
    var birds = [0, 1, 2].map(function () { return P(g, 'M-12 0 Q-6 -8 0 0 Q6 -8 12 0', 'none', '#37474f', 3); });
    return function (u, sp) {
      var P2 = clock(u, sp); sc.set(u);
      birds.forEach(function (b, i) { var x = ((u * 50 + i * 90) % 900) - 70, y = 120 + i * 18 + Math.sin(u * 3 + i) * 8; b.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') scale(1 ' + (.6 + .4 * Math.sin(u * 10 + i)).toFixed(2) + ')'); });
      pop(lb[0].g, 600, 200, P2(.45, .5)); pop(lb[1].g, 380, 150, P2(.2, .5)); pop(lb[2].g, 380, 380, P2(.75, .5));
    };
  };
  A.campKids = function (sv) {
    var g = G(sv), sc = scenery(sv, g, { river: true, riverY: 440, building: true, bx: 560, by: 330 });
    var ks = [0, 1, 2, 3].map(function (i) { return kidK(sv, i, 0, 0, .5); });
    var ball = G(g); circ(ball, 0, 0, 14, '#fff', '#e53935', 3); P(ball, 'M-14 0 H14 M0 -14 V14', 'none', '#e53935', 2);
    var lb = pill(sv, g, 'ساختمان کنار رودخانه', { size: 22, stroke: C.orD, fill: C.orD }), lb2 = pill(sv, g, 'گردش و بازی', { size: 22, stroke: C.green, fill: C.greenD });
    return function (u, sp) {
      var P2 = clock(u, sp); sc.set(u);
      ks.forEach(function (k, i) { var x = 90 + i * 85 + Math.sin(u * 1.2 + i) * 30; k.set(u, { x: x, jump: .5 + (i % 2) * .3, arm: -40 + Math.sin(u * 6 + i) * 40, arm2: 40 - Math.sin(u * 6 + i) * 40 }); k.g.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + (300 - Math.abs(Math.sin(u * 5 + i)) * 10).toFixed(1) + ') scale(.5)'); op(k.g, seg(u, .2 + i * .15, .4)); });
      var bx = 150 + Math.sin(u * 2.4) * 110, by = 250 - Math.abs(Math.sin(u * 4.8)) * 60; tr(ball, bx, by, 1, u * 300 % 360); op(ball, P2(.55, .4));
      pop(lb.g, 560, 120, P2(.1, .5)); pop(lb2.g, 200, 160, P2(.6, .5));
    };
  };
  A.campLeaders = function (sv) {
    var g = G(sv), sc = scenery(sv, g, { building: true, bx: 380, by: 300 });
    var m = man(sv, 380, 250, { s: .78, suit: '#37474f', beard: true, glasses: true }), a1 = man(sv, 230, 262, { s: .7, suit: '#5d4037', ph: 1 }), a2 = man(sv, 530, 262, { s: .7, suit: '#1565c0', beard: true, ph: 2 });
    var lb = [pill(sv, g, 'مدیر', { size: 26, stroke: C.red, fill: C.redD }), pill(sv, g, 'معاون', { size: 22, stroke: C.blue, fill: C.blueD }), pill(sv, g, 'معاون', { size: 22, stroke: C.blue, fill: C.blueD })];
    var ks = [kidK(sv, 0, 90, 360, .45, { flip: true }), kidK(sv, 1, 670, 360, .45), kidK(sv, 4, 140, 370, .42), kidK(sv, 3, 620, 372, .42)];
    var crowns = [F.star(g, 0, 0, 16, '#ffca28')];
    return function (u, sp) {
      var P2 = clock(u, sp); sc.set(u);
      m.set(u, { talk: true, arm: -30 + Math.sin(u * 3) * 10 }); op(m.g, seg(u, .2, .6));
      a1.set(u, {}); a2.set(u, {}); op(a1.g, P2(.6, .5)); op(a2.g, P2(.7, .5));
      pop(lb[0].g, 380, 140, P2(.3, .5)); pop(lb[1].g, 230, 170, P2(.7, .5)); pop(lb[2].g, 530, 170, P2(.78, .5));
      ks.forEach(function (k, i) { k.set(u, { look: i % 2 ? -10 : 10 }); });
      F.twinkle(crowns[0], 380, 100, u, 0, 1); op(crowns[0], P2(.35, .4));
    };
  };
  A.rulesBoard = function (sv) {
    var g = G(sv), sc = scenery(sv, g, { trees: [[40, 300, .7, 'pine'], [720, 300, .8]] });
    var bd = G(g); rrect(bd, -170, -120, 340, 240, 14, '#2e7d32', '#5d4037', 10); rrect(bd, -150, -100, 300, 200, 6, '#fffdf5', '#c8b9a6', 2);
    T(bd, 0, -76, 'مقرّرات اردو', { size: 26, fill: C.orD });
    var lines = [0, 1, 2, 3].map(function (i) { return P(bd, 'M120 ' + (-36 + i * 36) + ' H-120', 'none', '#5d7fa3', 4); });
    lines.forEach(function (l) { l.setAttribute('stroke-dasharray', '240'); });
    var pen = G(g); rrect(pen, -4, -34, 8, 44, 3, '#1565c0'); P(pen, 'M-4 10 L0 20 L4 10 Z', '#263238');
    var m = man(sv, 120, 250, { s: .62, suit: '#37474f', beard: true, glasses: true }), a = man(sv, 640, 250, { s: .6, suit: '#1565c0', ph: 2 });
    var ks = [kidK(sv, 0, 230, 380, .42), kidK(sv, 1, 330, 384, .42), kidK(sv, 2, 430, 384, .42), kidK(sv, 3, 530, 380, .42)];
    var hint = pill(sv, g, 'با همفکری بچّه‌ها', { size: 22, stroke: C.pur, fill: C.purD });
    return function (u, sp) {
      var P2 = clock(u, sp); sc.set(u);
      pop(bd, 380, 190, seg(u, .1, .6));
      lines.forEach(function (l, i) { var p = P2(.15 + i * .18, .9); l.setAttribute('stroke-dashoffset', (240 * (1 - p)).toFixed(1)); });
      var k = Math.min(3, Math.floor(cl((u - .25) / Math.max(1, sp - .25)) * 4 / .9)), pp = P2(.15 + k * .18, .9);
      tr(pen, 380 + 120 - 240 * pp, 190 - 36 + k * 36 - 26 + Math.sin(u * 20) * 2, 1, 20); op(pen, pp > 0 && pp < 1 ? 1 : 0);
      m.set(u, { talk: true, arm: -60 + Math.sin(u * 3) * 10 }); a.set(u, { arm2: 50 });
      ks.forEach(function (kd, i) { var up = Math.sin(u * 1.6 + i * 1.7) > .4; kd.set(u, { arm: up ? -160 : 8, look: (i - 1.5) * 6 }); op(kd.g, seg(u, .3 + i * .12, .4)); });
      pop(hint.g, 150, 40, P2(.35, .5));
    };
  };
  A.rulesList = function (sv) {
    var g = G(sv), data = [['moon', 'ساعت خوابیدن و بیدار شدن', '#5c6bc0'], ['food', 'ساعت غذا خوردن', C.or], ['stop', 'دور نشدن از گروه بدون اجازهٔ مدیر', C.red], ['bag', 'جای مخصوص ساک‌ها و کوله‌پشتی‌ها', C.teal]];
    var head = pill(sv, g, 'برای مثال:', { size: 26, stroke: C.orD, fill: C.orD });
    var cards = data.map(function (d, i) {
      var c = G(g); rrect(c, -330, -40, 660, 80, 22, '#fff', d[2], 4).setAttribute('filter', shadow(sv));
      circ(c, 280, 0, 32, '#f5f5f5', d[2], 3); ico(c, d[0], 280, 0, .6); if (d[0] === 'moon') { var sunI = F.sun(c, 230, 0, 13, { face: false }); c._sun = sunI; }
      T(c, -10, 2, d[1], { size: 25, fill: C.ink }); badge(c, -300, 0, FA(i + 1), { r: 20, size: 20, fill: d[2], color: '#fff' });
      return c;
    });
    var clk = ico(g, 'clock', 0, 0, .7), hand = P(clk, 'M0 0 V-22', 'none', '#1e88e5', 4);
    return function (u, sp) {
      var P2 = clock(u, sp);
      pop(head.g, 600, 46, seg(u, .1, .5));
      cards.forEach(function (c, i) { var a = P2(.05 + i * .22, .5); slide(c, 380 + 300, 112 + i * 92, 380, 112 + i * 92 + bob(u, i, 2), a); if (c._sun) c._sun.set(u); });
      tr(clk, 90, 46, .7); hand.setAttribute('transform', 'rotate(' + (u * 120 % 360).toFixed(0) + ')'); op(clk, seg(u, .2, .5));
    };
  };
  A.rolesIntro = function (sv) {
    var g = G(sv), sc = scenery(sv, g, {});
    var m = man(sv, 380, 200, { s: .72, suit: '#37474f', beard: true, glasses: true });
    var ppl = [man(sv, 130, 260, { s: .6, suit: '#5d4037', ph: 1 }), man(sv, 270, 270, { s: .6, suit: '#00695c', vest: '#ff6f00', ph: 2 }), man(sv, 500, 270, { s: .6, suit: '#1565c0', beard: true, ph: 3 }), kidK(sv, 2, 640, 330, .5)];
    var tags = [['food', C.or], ['aid', C.red], ['scales', C.pur], ['list', C.green]].map(function (q) { var b = G(g); circ(b, 0, 0, 30, '#fff', q[1], 4); ico(b, q[0], 0, 0, .55); return b; });
    var tx = [130, 270, 500, 640];
    return function (u, sp) {
      var P2 = clock(u, sp); sc.set(u);
      m.set(u, { talk: true, arm: -90 + Math.sin(u * 4) * 30 }); op(m.g, seg(u, .1, .4));
      ppl.forEach(function (p, i) { p.set(u, {}); op(p.g, seg(u, .2 + i * .1, .4)); });
      tags.forEach(function (t, i) { var a = P2(.15 + i * .18, .9), e = eo(a), x = lerp(380, tx[i], e), y = lerp(200, i < 3 ? 150 : 230, e) - Math.sin(e * Math.PI) * 90; tr(t, x, y, .6 + .4 * e, (1 - e) * 360); op(t, a > 0 ? 1 : 0); });
    };
  };
  A.rolesAN = function (sv) {
    var g = G(sv), sc = scenery(sv, g, { river: true, riverY: 450 });
    var ah = man(sv, 560, 220, { s: .74, suit: '#5d4037', ph: 1 }), na = man(sv, 200, 220, { s: .74, suit: '#00695c', vest: '#ff6f00', cap: '#f57c00', ph: 2 });
    var pot = ico(g, 'food', 0, 0, .9), aid = ico(g, 'aid', 0, 0, .8), sh = shield(g, C.green, 'check');
    var l1 = tcard(sv, g, 250, 96, 'آقای احمدی', ['تهیّه و توزیع غذا'], ['#fff3e0', C.or, C.orD], { size: 22 }), l2 = tcard(sv, g, 250, 96, 'آقای ناصری', ['ایمنی و حفاظت از بچّه‌ها'], ['#e0f2f1', C.teal, C.tealD], { size: 20 });
    var steam = [0, 1, 2].map(function () { return P(g, 'M0 0 q6 -10 0 -20 q-6 -10 0 -20', 'none', '#b0bec5', 3); });
    var kd = kidK(sv, 1, 330, 360, .42), kd2 = kidK(sv, 4, 420, 360, .42, { flip: true });
    return function (u, sp) {
      var P2 = clock(u, sp); sc.set(u);
      ah.set(u, { arm2: -70, talk: P2(.45, .1) < 1 }); op(ah.g, seg(u, .1, .5));
      na.set(u, { arm: -150 + Math.sin(u * 4) * 10, talk: P2(.45, .1) > 0 }); op(na.g, P2(.4, .4));
      tr(pot, 630, 230 + bob(u, 0, 3), .8); op(pot, seg(u, .3, .4));
      steam.forEach(function (s, i) { s.setAttribute('transform', 'translate(' + (618 + i * 12) + ' ' + (196 - ((u * 20 + i * 7) % 20)) + ')'); op(s, seg(u, .3, .4) * .8); });
      tr(aid, 120, 230 + bob(u, 1, 3), .7); op(aid, P2(.5, .4)); pop(sh, 300, 160, P2(.62, .5), .8);
      pop(l1.g, 560, 80, P2(.08, .5)); pop(l2.g, 200, 80, P2(.5, .5));
      kd.set(u, { jump: .3 }); kd2.set(u, { jump: .3 }); op(kd.g, P2(.7, .4)); op(kd2.g, P2(.72, .4));
    };
  };
  A.rolesAlavi = function (sv) {
    var g = G(sv), sc = scenery(sv, g, {});
    var al = man(sv, 380, 200, { s: .72, suit: '#1565c0', beard: true, ph: 3 });
    var k1 = kidK(sv, 0, 200, 300, .58), k2 = kidK(sv, 2, 560, 300, .58, { flip: true });
    var b1 = bubble(sv, g, 'مال من است!', { size: 20, stroke: C.red, fill: C.redD }), b2 = bubble(sv, g, 'نه، مال من!', { size: 20, stroke: C.red, fill: C.redD, tail: 'r' });
    var sc2 = scales(g); var card = tcard(sv, g, 280, 96, 'آقای علوی', ['رسیدگی به اختلاف و مشکل'], PW.q, { size: 20 });
    var hrt = ico(g, 'heart', 0, 0, .6);
    return function (u, sp) {
      var P2 = clock(u, sp); sc.set(u);
      var calm = P2(.6, .6), shake = (1 - calm) * Math.sin(u * 18) * 4;
      k1.set(u, { sad: calm < .5, arm2: calm > .5 ? -70 * calm : 30, look: 10 }); k2.set(u, { sad: calm < .5, arm2: calm > .5 ? -70 * calm : 30, look: -10 });
      k1.g.setAttribute('transform', 'translate(' + (200 + shake + calm * 60).toFixed(1) + ' 300) scale(.58)'); k2.g.setAttribute('transform', 'translate(' + (560 - shake - calm * 60).toFixed(1) + ' 300) scale(-.58 .58)');
      pop(b1, 170, 190, seg(u, .2, .4) * (1 - calm)); pop(b2, 590, 190, seg(u, .4, .4) * (1 - calm));
      al.set(u, { talk: P2(.35, .2) > 0, arm: -60 * P2(.3, .5), arm2: 60 * P2(.3, .5) }); op(al.g, P2(.25, .4));
      pop(card.g, 380, 70, P2(.3, .5)); tr(sc2.g, 600, 120, .55); sc2.set(Math.sin(u * 3) * 14 * (1 - calm)); op(sc2.g, P2(.35, .4));
      pop(hrt, 380, 300, P2(.8, .5), .7 + .08 * Math.sin(u * 6));
    };
  };
  A.studentJobs = function (sv) {
    var g = G(sv), sc = scenery(sv, g, { trees: [[40, 300, .7, 'pine'], [720, 300, .8]] });
    var jobs = [['list', 'حضور و غیاب', C.green, 0], ['snack', 'توزیع خوراکی', C.pink, 1], ['recycle', 'جمع کردن و تفکیک زباله', C.teal, 3]];
    var xs = [620, 380, 140], items = jobs.map(function (j, i) {
      var k = kidK(sv, j[3], 0, 0, .55); var ic = G(g); circ(ic, 0, 0, 40, '#fff', j[2], 4); ico(ic, j[0], 0, 0, .7);
      var lb = pill(sv, g, j[1], { size: j[1].length > 14 ? 18 : 22, stroke: j[2], fill: j[2] });
      return { k: k, ic: ic, lb: lb };
    });
    var bs = bus(sv, g, .7);
    return function (u, sp) {
      var P2 = clock(u, sp); sc.set(u);
      items.forEach(function (it, i) {
        var a = P2(.12 + i * .28, .5);
        it.k.set(u, { arm: -110 + Math.sin(u * 5 + i) * 25, jump: .2 }); it.k.g.setAttribute('transform', 'translate(' + xs[i] + ' ' + (260 - Math.abs(Math.sin(u * 5 + i)) * 2).toFixed(1) + ') scale(.55)'); op(it.k.g, a);
        pop(it.ic, xs[i] - 52, 190 + bob(u, i, 4), P2(.2 + i * .28, .5), .9); pop(it.lb.g, xs[i], 110, P2(.16 + i * .28, .5));
      });
    };
  };
  A.busHome = function (sv) {
    var g = G(sv), sc = scenery(sv, g, { trees: [[60, 300, .6, 'pine'], [700, 300, .7]] });
    P(g, 'M0 400 H760 V450 H0 Z', '#78909c'); var dash = P(g, 'M0 425 H760', 'none', '#fff', 4); dash.setAttribute('stroke-dasharray', '30 24');
    var houses = [0, 1, 2].map(function (i) { return building(g, 0, 0, 90, 70, ['#ffccbc', '#c5cae9', '#dcedc8'][i], { roof: 30, roofCol: ['#6d4c41', '#c62828', '#283593'][i] }); });
    var bs = bus(sv, g, .9), ks = [0, 1, 2].map(function (i) { return kidK(sv, i + 3, 0, 0, .38); });
    var lb = pill(sv, g, 'به سلامت به خانه!', { size: 24, stroke: C.green, fill: C.greenD });
    return function (u, sp) {
      var P2 = clock(u, sp); sc.set(u);
      dash.setAttribute('stroke-dashoffset', (u * 120 % 54).toFixed(1));
      houses.forEach(function (h, i) { tr(h, 120 + i * 120, 330); op(h, seg(u, .2 + i * .1, .4)); });
      var p = P2(0, .75), bx = lerp(820, 470, eo(p)); bs.set(bx, 412, p < 1 ? u : 0);
      ks.forEach(function (k, i) { var a = P2(.75 + i * .06, .3); k.set(u, { arm: -150, jump: .6 }); k.g.setAttribute('transform', 'translate(' + (380 - i * 100 + (1 - a) * 80).toFixed(1) + ' ' + (356 - Math.abs(Math.sin(u * 5 + i)) * 6).toFixed(1) + ') scale(.38)'); op(k.g, a); });
      pop(lb.g, 380, 80, P2(.7, .5));
    };
  };
  A.teamwork = function (sv) {
    var g = G(sv), sc = scenery(sv, g, {});
    var ring = [man(sv, 0, 0, { s: .5, suit: '#37474f', beard: true, glasses: true }), kidK(sv, 0, 0, 0, .45), man(sv, 0, 0, { s: .5, suit: '#1565c0', ph: 1 }), kidK(sv, 1, 0, 0, .45), kidK(sv, 2, 0, 0, .45), man(sv, 0, 0, { s: .5, suit: '#5d4037', ph: 2 }), kidK(sv, 3, 0, 0, .45)];
    var xs = [380, 470, 560, 650, 110, 200, 290];
    var plus = pill(sv, g, 'همکاری  +  رعایت مقرّرات', { size: 26, stroke: C.green, fill: C.greenD });
    var res = pill(sv, g, 'اردوی خوب و شاد', { size: 28, stroke: C.or, fill: C.orD }), bs = burst(g, 12), cf = confetti(G(g), 30);
    var hs = [0, 1, 2, 3].map(function () { return ico(g, 'heart', 0, 0, .35); });
    return function (u, sp) {
      var P2 = clock(u, sp); sc.set(u);
      ring.forEach(function (p, i) { p.set(u, { arm: -120, arm2: 120, jump: P2(.65, .3) * .5 }); var yy = (p.adult ? 230 : 280); p.g.setAttribute('transform', 'translate(' + xs[i] + ' ' + (yy - P2(.65, .3) * Math.abs(Math.sin(u * 5 + i)) * 8).toFixed(1) + ') scale(' + (p.adult ? .5 : .45) + ')'); op(p.g, seg(u, .1 + i * .08, .4)); });
      pop(plus.g, 380, 70, P2(.2, .5)); pop(res.g, 380, 140, P2(.7, .5)); bs.set(380, 140, P2(.72, 1));
      hs.forEach(function (h, i) { var a = P2(.7 + i * .05, .5); tr(h, [60, 200, 560, 700][i], 190 - ((u * 30 + i * 20) % 60), .35 + .1 * a); op(h, a * .9); });
      cf(u, P2(.75, .5));
    };
  };

  /* ═════════════ فعّالیت ۱: اردوی بی‌مدیر ═════════════ */
  function qCard(sv, g, num, txt, col) {
    var c = G(g); rrect(c, -330, -70, 660, 140, 26, '#fff', col, 4).setAttribute('filter', shadow(sv));
    rrect(c, 150, -92, 170, 44, 22, col); T(c, 235, -70, 'فعّالیت ' + num, { size: 22, fill: '#fff' });
    var words = txt.split('\n'); words.forEach(function (w, i) { T(c, 0, -14 + i * 40 - (words.length - 1) * 8, w, { size: 25, fill: C.ink }); });
    return c;
  }
  A.act1Q = function (sv) {
    var g = G(sv), sc = scenery(sv, g, { trees: [[40, 300, .7, 'pine'], [720, 300, .8]] });
    var q = qCard(sv, g, '۱', 'اگر این گروه مدیر و معاونانی نداشت،\nچه مشکلاتی پیش می‌آمد؟', C.or);
    var m = man(sv, 380, 250, { s: .62, suit: '#37474f', beard: true, glasses: true }), x = mark(g, false, 40), qq = ico(g, 'question', 0, 0, 1);
    var ks = [kidK(sv, 0, 160, 330, .5), kidK(sv, 3, 600, 330, .5, { flip: true })];
    return function (u, sp) {
      var P2 = clock(u, sp); sc.set(u);
      pop(q, 380, 104, seg(u, .1, .6));
      m.set(u, {}); op(m.g, (1 - P2(.5, .6)) * seg(u, .3, .4) * .9 + P2(.5, .6) * .25);
      pop(x, 380, 300, P2(.55, .5));
      ks.forEach(function (k, i) { k.set(u, { look: Math.sin(u * 2 + i) * 15, arm: i ? 8 : -140 }); });
      tr(qq, 520 + bob(u, 0, 6), 250, .8 + .06 * Math.sin(u * 4)); op(qq, P2(.75, .4));
    };
  };
  function chaos(name, o) {
    A[name] = function (sv) {
      var g = G(sv), sc = scenery(sv, g, { river: o.river, riverY: 430 });
      var st = G(g); rrect(st, -150, -36, 300, 72, 16, 'rgba(255,255,255,.85)', C.red, 6); T(st, 0, 2, o.stamp, { size: 30, fill: C.red });
      var parts = o.build(sv, g);
      return function (u, sp) {
        var P2 = clock(u, sp); sc.set(u); parts(u, P2);
        var a = P2(.72, .4); tr(st, 380, 80, 1 + (1 - a) * .8, -8); op(st, a);
      };
    };
  }
  chaos('chaos1', { stamp: 'بی‌مقرّرات!', build: function (sv, g) {
    var pp = [0, 1, 2, 3].map(function (i) { return paper(g, 70, 90, 4); }), ks = [0, 1, 2, 3, 4].map(function (i) { return kidK(sv, i, 0, 0, .45); });
    return function (u, P2) {
      pp.forEach(function (p, i) { var a = P2(.1, .6), x = 380 + (i - 1.5) * 50 + a * (i - 1.5) * 90, y = 220 + a * (60 + i * 20) + Math.sin(u * 3 + i) * 6; tr(p, x, y, 1, a * (i % 2 ? 50 : -40) + Math.sin(u * 2 + i) * 8); op(p, seg(u, .1, .3)); });
      ks.forEach(function (k, i) { var x = 80 + i * 150 + Math.sin(u * (1 + i * .3) + i) * 50; k.set(u, { jump: .8, arm: -150 + Math.sin(u * 7 + i) * 40, arm2: 150 - Math.sin(u * 7 + i) * 40, look: Math.sin(u * 3 + i) * 20 }); k.g.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + (330 - Math.abs(Math.sin(u * 5 + i)) * 16).toFixed(1) + ') scale(' + (i % 2 ? -.45 : .45) + ' .45)'); });
    };
  } });
  chaos('chaos2', { stamp: 'غذا نرسید!', build: function (sv, g) {
    var clk = ico(g, 'clock', 0, 0, 1), qm = ico(g, 'question', 0, 0, .6), plates = [0, 1, 2].map(function () { var p = G(g); S(p, 'ellipse', { cx: 0, cy: 0, rx: 46, ry: 14, fill: '#fff', stroke: '#90a4ae', 'stroke-width': 3 }); return p; });
    var ks = [0, 1, 2].map(function (i) { return kidK(sv, i + 1, 0, 0, .5); }), moon = ico(g, 'moon', 0, 0, .7), sun = F.sun(g, 0, 0, 22, {});
    return function (u, P2) {
      tr(clk, 380, 200, 1.1); clk.lastChild.setAttribute('transform', 'rotate(' + (u * 400 % 360).toFixed(0) + ')'); tr(qm, 440, 150, .6 + .05 * Math.sin(u * 5)); op(qm, P2(.1, .4));
      tr(moon, 200, 140, .7, Math.sin(u * 3) * 20); op(moon, .6 + .4 * Math.sin(u * 2)); sun.g.setAttribute('transform', 'translate(560 140)'); sun.set(u); op(sun.g, .6 - .4 * Math.sin(u * 2));
      plates.forEach(function (p, i) { tr(p, 180 + i * 200, 330 - 30); op(p, P2(.3, .4)); });
      ks.forEach(function (k, i) { k.set(u, { sad: true, arm: -40, arm2: 40 }); k.g.setAttribute('transform', 'translate(' + (180 + i * 200) + ' 260) scale(.5)'); op(k.g, P2(.35 + i * .08, .4)); });
    };
  } });
  chaos('chaos3', { stamp: 'خطر!', river: true, build: function (sv, g) {
    var k = kidK(sv, 2, 0, 0, .5), k2 = kidK(sv, 5, 0, 0, .45), warn = G(g); P(warn, 'M0 -44 L44 34 H-44 Z', '#ffca28', '#e65100', 4); T(warn, 0, 8, '!', { size: 44, fill: '#bf360c', ltr: true });
    var foot = [0, 1, 2, 3, 4].map(function () { return S(g, 'ellipse', { rx: 7, ry: 11, fill: 'rgba(93,64,55,.45)' }); });
    return function (u, P2) {
      var a = P2(.1, .8); k.set(u, { look: 15, arm: -60 }); k.g.setAttribute('transform', 'translate(' + lerp(380, 640, a).toFixed(1) + ' ' + lerp(260, 300, a).toFixed(1) + ') scale(.5)');
      foot.forEach(function (f, i) { var p = (i + 1) / 6; f.setAttribute('transform', 'translate(' + lerp(380, 640, p).toFixed(1) + ' ' + (lerp(340, 380, p) + (i % 2) * 10).toFixed(1) + ')'); op(f, a > p ? .8 : 0); });
      k2.set(u, { arm: -160 + Math.sin(u * 8) * 20, talk: true, sad: true }); k2.g.setAttribute('transform', 'translate(140 290) scale(.45)'); op(k2.g, P2(.4, .4));
      pop(warn, 560, 190, P2(.45, .5), 1 + .08 * Math.sin(u * 8));
    };
  } });
  chaos('chaos4', { stamp: 'بی‌نظم!', build: function (sv, g) {
    var k1 = kidK(sv, 0, 0, 0, .55), k2 = kidK(sv, 4, 0, 0, .55, { flip: true });
    var b1 = bubble(sv, g, 'تقصیر توست!', { size: 20, stroke: C.red, fill: C.redD }), b2 = bubble(sv, g, 'نه، تقصیر توست!', { size: 20, stroke: C.red, fill: C.redD, tail: 'r' });
    var empty = G(g); rrect(empty, -60, -26, 120, 52, 16, '#eceff1', '#90a4ae', 3); T(empty, 0, 2, 'کسی نیست!', { size: 20, fill: '#546e7a' }); var q = ico(g, 'question', 0, 0, .5);
    return function (u, P2) {
      var sh = Math.sin(u * 16) * 5;
      k1.set(u, { sad: true, arm2: -90 + Math.sin(u * 9) * 30, talk: true }); k2.set(u, { sad: true, arm2: -90 + Math.sin(u * 9 + 1) * 30, talk: true });
      k1.g.setAttribute('transform', 'translate(' + (260 + sh) + ' 260) scale(.55)'); k2.g.setAttribute('transform', 'translate(' + (500 - sh) + ' 260) scale(-.55 .55)');
      pop(b1, 220, 160, P2(.05, .4)); pop(b2, 540, 160, P2(.15, .4));
      pop(empty, 380, 380 - 10, P2(.4, .5)); tr(q, 380, 300 + bob(u, 0, 5), .5); op(q, P2(.45, .4));
    };
  } });

  /* ═════════════ نمودار اردو (صفحهٔ ۵۲) ═════════════ */
  var CAMP = { top: { t: 'مدیر مدرسه', col: ['#fde8e6', C.red, C.redD], w: 260 }, y0: 62, y1: 268, kh: 186, kw: 226,
    kids: [{ t: 'قوانین و مقرّرات', lines: ['مدیر', 'معاونان', 'دانش‌آموزان'], col: PW.m, size: 21 },
      { t: 'امور اجرایی', lines: ['آقای احمدی', 'نمایندهٔ', 'دانش‌آموزان'], col: PW.e, size: 21 },
      { t: 'اختلافات و ایمنی', lines: ['آقای علوی', 'آقای ناصری'], col: PW.q, size: 21 }] };
  function campChart(name, st) {
    A[name] = function (sv) {
      var g = G(sv), ch = orgChart(sv, g, CAMP), icons = [['law', PW.m[1]], ['food', PW.e[1]], ['scales', PW.q[1]]].map(function (q) { var b = G(g); circ(b, 0, 0, 30, '#fff', q[1], 4); ico(b, q[0], 0, 0, .5); return b; });
      var tag = st.tag ? pill(sv, g, st.tag, { size: 22, stroke: st.col || C.or, fill: st.col || C.orD }) : null, tent = G(g); P(tent, 'M-50 30 L0 -40 L50 30 Z', '#ff7043', '#bf360c', 3); P(tent, 'M0 -40 L-12 30 H12 Z', '#bf360c');
      return function (u, sp) {
        var P2 = clock(u, sp), o = { top: seg(u, .05, .5), wires: st.all ? P2(.2, .7) : 1, kids: [0, 1, 2].map(function (i) { return st.all ? P2(.35 + i * .15, .5) : 1; }), hi: st.hi, hiTop: st.hiTop ? P2(.1, .5) : 0 };
        ch.set(o, u);
        icons.forEach(function (b, i) { pop(b, ch.xs[i] + 86, 268 - 112, st.all ? P2(.45 + i * .15, .5) : (st.hi === i ? 1 : .001) * P2(.1, .5), st.hi === i ? 1 + .1 * Math.sin(u * 6) : 1); });
        if (tag) pop(tag.g, 380, 448 - 22, P2(.3, .5));
        tr(tent, 90, 70, .6); op(tent, seg(u, .1, .4));
      };
    };
  }
  campChart('cc0', { all: true });
  campChart('cc0b', { hiTop: true, tag: 'سرپرستی و هدایت گروه', col: C.red });
  campChart('cc1', { hi: 0, tag: 'نوشتن قوانین و مقرّرات', col: PW.m[1] });
  campChart('cc2', { hi: 1, tag: 'کارها را اجرا می‌کنند', col: PW.e[1] });
  campChart('cc3', { hi: 2, tag: 'رسیدگی به اختلافات و حفظ ایمنی', col: PW.q[1] });

  /* ═════════════ حکومت و وظایف آن (صفحهٔ ۵۲) ═════════════ */
  function skyline(sv, g) {
    var s = G(g);
    [[-150, 90, 120, '#90caf9'], [-70, 70, 170, '#a5d6a7'], [10, 80, 140, '#ffcc80'], [100, 70, 190, '#ce93d8'], [170, 60, 110, '#80deea']].forEach(function (b) { rrect(s, b[0], -b[2], b[1], b[2], 6, b[3], '#546e7a', 2.5); for (var j = 0; j < Math.floor(b[2] / 34); j++) rrect(s, b[0] + 12, -b[2] + 12 + j * 34, b[1] - 24, 16, 3, '#fffde7'); });
    return s;
  }
  A.govIntro = function (sv) {
    var g = G(sv);
    var left = G(g); rrect(left, -150, -150, 300, 300, 28, '#fff8e1', C.or, 4).setAttribute('filter', shadow(sv)); T(left, 0, -118, 'یک گروه (اردو)', { size: 24, fill: C.orD });
    P(left, 'M-60 70 L0 -40 L60 70 Z', '#ff7043', '#bf360c', 3); P(left, 'M0 -40 L-14 70 H14 Z', '#bf360c');
    var right = G(g); rrect(right, -150, -150, 300, 300, 28, '#e3f2fd', C.blue, 4).setAttribute('filter', shadow(sv)); T(right, 0, -118, 'یک کشور', { size: 24, fill: C.blueD });
    var sk = skyline(sv, right); tr(sk, 0, 110, .75); var fl = flag(sv, right, 70, { pole: 80 });
    var ar = arrow(g, 440, 230, 330, 230, C.ink, { sw: 6 });
    var tags = [pill(sv, g, 'مدیر و معاونان', { size: 22, stroke: C.or, fill: C.orD }), pill(sv, g, 'حکومت', { size: 30, stroke: C.blue, fill: C.blueD })];
    return function (u, sp) {
      var P2 = clock(u, sp);
      pop(left, 570, 230, seg(u, .1, .6)); pop(right, 190, 230, P2(.45, .6)); ar.set(P2(.4, .5));
      tr(fl.g, 60, -50, 1); fl.set(u);
      pop(tags[0].g, 570, 420, P2(.2, .5)); pop(tags[1].g, 190, 420, P2(.75, .5), 1 + .05 * Math.sin(u * 4) * P2(.75, .5));
    };
  };
  A.govPeople = function (sv) {
    var g = G(sv), roof = G(g);
    P(roof, 'M-300 0 L0 -70 L300 0 Z', '#1e88e5', '#0d47a1', 4); T(roof, 0, -24, 'حکومت', { size: 30, fill: '#fff' });
    var ms = [0, 1, 2, 3].map(function (i) { return man(sv, 0, 0, { s: .48, suit: ['#37474f', '#5d4037', '#1565c0', '#00695c'][i], beard: i % 2 === 0, ph: i }); });
    var ppl = [];
    for (var i = 0; i < 9; i++) ppl.push(i % 3 === 1 ? man(sv, 0, 0, { s: .32, suit: ['#8d6e63', '#7e57c2', '#26a69a'][i % 3], chador: i === 4, ph: i }) : kidK(sv, i, 0, 0, .3));
    var arrs = [0, 1, 2].map(function (i) { return arrow(g, 260 + i * 120, 290, 260 + i * 120, 330, C.blue, { sw: 5 }); });
    var lb = pill(sv, g, 'ادارهٔ امور مردم', { size: 24, stroke: C.blue, fill: C.blueD }), lb2 = pill(sv, g, 'مردم', { size: 24, stroke: C.or, fill: C.orD });
    return function (u, sp) {
      var P2 = clock(u, sp);
      pop(roof, 380, 112, seg(u, .1, .5));
      ms.forEach(function (m, i) { m.set(u, { talk: i === Math.floor(u) % 4 }); m.g.setAttribute('transform', 'translate(' + (220 + i * 106) + ' ' + (150 + bob(u, i, 1)).toFixed(1) + ') scale(.48)'); op(m.g, seg(u, .3 + i * .1, .4)); });
      arrs.forEach(function (a, i) { a.set(P2(.5 + i * .06, .4)); });
      ppl.forEach(function (p, i) { p.set(u, { arm: -150 + Math.sin(u * 4 + i) * 20 }); p.g.setAttribute('transform', 'translate(' + (80 + i * 75) + ' ' + (378 - (i % 2) * 6) + ') scale(' + (i % 3 === 1 ? .32 : .3) + ')'); op(p.g, P2(.55 + i * .03, .4)); });
      pop(lb.g, 600, 310, P2(.65, .5)); pop(lb2.g, 100, 300, P2(.6, .5));
    };
  };
  var DUTY = [['law', ['وضع قوانین', 'و مقرّرات'], C.blue], ['school', ['رفاه، آسایش', 'و پیشرفت'], C.green], ['scales', ['رسیدگی به', 'شکایت‌ها'], C.pur], ['police', ['حفظ امنیت'], '#283593'], ['defense', ['دفاع از کشور'], '#558b2f']];
  function dutyAnim(k) {
    return function (sv) {
      var g = G(sv), head = G(g); rrect(head, -250, -30, 500, 60, 24, '#fff3e0', C.or, 4).setAttribute('filter', shadow(sv)); T(head, 0, 2, 'وظایف حکومت', { size: 30, fill: C.orD });
      var cards = DUTY.map(function (d, i) { var c = G(g); rrect(c, -68, -86, 136, 172, 20, '#fff', d[2], 4).setAttribute('filter', shadow(sv)); circ(c, 0, -28, 44, '#f5f5f5', d[2], 3); ico(c, d[0], 0, -28, .72); badge(c, -50, -68, FA(i + 1), { r: 16, size: 17, fill: d[2], color: '#fff' }); var lines = d[1]; lines.forEach(function (s, j) { T(c, 0, 38 + j * 24 - (lines.length - 1) * 10, s, { size: 17, fill: d[2] }); }); return c; });
      var xs = [670, 525, 380, 235, 90];
      var big = k > 0 ? G(g) : null, extra = null;
      if (k === 2) { extra = [['school', 'آموزش و پرورش'], ['hospital', 'بهداشت و درمان'], ['job', 'ایجاد شغل'], ['road', 'جادّه'], ['bridge', 'پل']].map(function (q) { var b = G(g); circ(b, 0, 0, 40, '#fff', C.green, 3); ico(b, q[0], 0, -4, .62); var p = pill(sv, b, q[1], { size: 16, stroke: C.green, fill: C.greenD, shadow: false }); tr(p.g, 0, 56); return b; }); }
      var sc = k === 3 ? scales(g) : null, sh = k === 4 ? shield(g, '#283593', 'check') : null, fl = k === 5 ? flag(sv, g, 120, { pole: 170 }) : null, scr = k === 1 ? scroll(g, 180, 160, 'قانون') : null;
      var pen = k === 1 ? G(g) : null; if (pen) { rrect(pen, -5, -40, 10, 54, 4, '#1565c0'); P(pen, 'M-5 14 L0 26 L5 14 Z', '#263238'); }
      var sol = k === 5 ? [0, 1, 2].map(function (i) { return man(sv, 0, 0, { s: .4, suit: '#558b2f', cap: '#33691e', tie: false, ph: i }); }) : null;
      var ppl = k === 3 ? [kidK(sv, 0, 0, 0, .4), kidK(sv, 2, 0, 0, .4, { flip: true })] : null;
      var police = k === 4 ? man(sv, 0, 0, { s: .55, suit: '#1a237e', cap: '#1a237e', tie: false }) : null;
      return function (u, sp) {
        var P2 = clock(u, sp);
        pop(head, 380, 40, seg(u, .05, .4));
        cards.forEach(function (c, i) {
          var a = k === 0 ? P2(.4 + i * .1, .5) : 1, small = k > 0, on = i === k - 1;
          if (!small) pop(c, xs[i], 220, a);
          else { tr(c, 680 - i * 150, 150, on ? .62 + .03 * Math.sin(u * 5) : .55); op(c, on ? 1 : .45); }
        });
        if (k === 1) { pop(scr, 380, 330, seg(u, .2, .5)); var p = P2(.2, 1); tr(pen, 330 + (p * 5 % 1) * 100, 300 + Math.floor(p * 4) % 4 * 18 + Math.sin(u * 20) * 2, 1, 25); op(pen, p < 1 ? 1 : 0); }
        if (k === 2) extra.forEach(function (b, i) { pop(b, 650 - i * 135, 330 + bob(u, i, 4), P2(.3 + i * .12, .5)); });
        if (k === 3) { tr(sc.g, 380, 340, .9); sc.set(Math.sin(u * 2.2) * 16 * (1 - P2(.6, .6))); op(sc.g, seg(u, .2, .4)); ppl[0].set(u, { sad: P2(.6, .6) < .5, look: 10 }); ppl[1].set(u, { sad: P2(.6, .6) < .5, look: -10 }); ppl[0].g.setAttribute('transform', 'translate(200 320) scale(.4)'); ppl[1].g.setAttribute('transform', 'translate(560 320) scale(-.4 .4)'); }
        if (k === 4) { pop(sh, 300, 330, seg(u, .2, .5), 1.2); police.set(u, { arm: -150 * P2(.3, .4), talk: true }); police.g.setAttribute('transform', 'translate(470 260) scale(.55)'); op(police.g, P2(.2, .4)); }
        if (k === 5) { tr(fl.g, 220, 300, 1); fl.set(u); sol.forEach(function (s, i) { s.set(u, { arm2: -170 + 10 * Math.sin(u * 2) }); s.g.setAttribute('transform', 'translate(' + (420 + i * 90) + ' ' + (270 + bob(u, i, 1)) + ') scale(.4)'); op(s.g, P2(.2 + i * .1, .4)); }); }
      };
    };
  }
  for (var dk = 0; dk <= 5; dk++) A['duty' + dk] = dutyAnim(dk);

  /* ═════════════ فعّالیت ۲: شباهت‌ها ═════════════ */
  var SIM = [['قوانین و مقرّرات اردو', 'وضع قوانین و مقرّرات', PW.m], ['امور اجرایی (غذا)', 'رفاه و آسایش مردم', PW.e], ['اختلافات و ایمنی', 'شکایت‌ها و امنیت', PW.q]];
  function simAnim(k) {
    return function (sv) {
      var g = G(sv), hL = pill(sv, g, 'در اردو', { size: 24, stroke: C.or, fill: C.orD }), hR = pill(sv, g, 'در کشور (حکومت)', { size: 24, stroke: C.blue, fill: C.blueD });
      var rows = SIM.map(function (s, i) {
        var l = G(g); rrect(l, -140, -36, 280, 72, 20, s[2][0], s[2][1], 3.5).setAttribute('filter', shadow(sv)); T(l, 0, 2, s[0], { size: 21, fill: s[2][2] });
        var r = G(g); rrect(r, -140, -36, 280, 72, 20, '#fff', s[2][1], 3.5).setAttribute('filter', shadow(sv)); T(r, 0, 2, s[1], { size: 21, fill: s[2][2] });
        var eq = G(g); circ(eq, 0, 0, 22, s[2][1]); T(eq, 0, 1, '=', { size: 30, fill: '#fff', ltr: true });
        var ln = arrow(g, 418, 0, 340, 0, s[2][1], { sw: 4 });
        return { l: l, r: r, eq: eq, ln: ln };
      });
      var q = k === 0 ? qCard(sv, g, '۲', 'میان وظایف اصلی حکومت‌ها و نمودار اردو\nچه شباهت‌هایی هست؟', C.green) : null;
      var trio = k === 4 ? [['قانون', 'law', PW.m], ['اجرا', 'gear', PW.e], ['رسیدگی', 'scales', PW.q]].map(function (t) { var b = G(g); rrect(b, -100, -60, 200, 120, 24, t[2][0], t[2][1], 4).setAttribute('filter', shadow(sv)); if (t[1] === 'gear') { b._gear = gear(b, 22, PW.e[1]); tr(b._gear, 0, -14); } else ico(b, t[1], 0, -14, .55); T(b, 0, 36, t[0], { size: 26, fill: t[2][2] }); return b; }) : null;
      return function (u, sp) {
        var P2 = clock(u, sp);
        pop(hL.g, 570, 46, seg(u, .05, .4)); pop(hR.g, 190, 46, seg(u, .1, .4));
        rows.forEach(function (r, i) {
          var y = 130 + i * 100, show = k === 0 ? 0 : 1, on = k >= 1 && k <= 3 ? i <= k - 1 : k === 4;
          var aL = k === 0 ? 0 : 1, cur = k - 1 === i;
          pop(r.l, 570, y, k === 0 ? 0 : (k === 4 ? 1 : (i < k ? 1 : 0)));
          var a = cur ? P2(.35, .5) : (i < k - 1 || k === 4 ? 1 : 0);
          pop(r.r, 190, y, a, cur ? 1 + .04 * Math.sin(u * 5) : 1); r.ln.set(cur ? P2(.2, .5) : a); r.ln.g.setAttribute('transform', 'translate(0 ' + y + ')');
          pop(r.eq, 380, y, cur ? P2(.55, .4) : a);
        });
        if (q) { pop(q, 380, 250, seg(u, .1, .6)); }
        if (trio) { rows.forEach(function (r) { op(r.l, .25); op(r.r, .25); op(r.eq, .25); op(r.ln.g, .25); }); trio.forEach(function (b, i) { pop(b, 620 - i * 240, 300 + 80, P2(.3 + i * .2, .5)); if (b._gear) b._gear.setAttribute('transform', 'translate(0 -14) rotate(' + (u * 60 % 360).toFixed(0) + ')'); }); }
      };
    };
  }
  A.act2Q = simAnim(0); A.sim1 = simAnim(1); A.sim2 = simAnim(2); A.sim3 = simAnim(3); A.simAll = simAnim(4);
