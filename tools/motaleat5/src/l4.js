
  /* ═════════════ کاربرگهٔ ۹ (صفحهٔ ۶۴) ═════════════ */
  function wrap(s, n) {
    var w = s.split(' '), out = [''], i;
    for (i = 0; i < w.length; i++) { if ((out[out.length - 1] + ' ' + w[i]).trim().length > n && out[out.length - 1]) out.push(w[i]); else out[out.length - 1] = (out[out.length - 1] + ' ' + w[i]).trim(); }
    return out;
  }
  function k9(name, fill) {
    A[name] = function (sv) {
      var g = G(sv), sheet = G(g); rrect(sheet, -360, -238, 720, 476, 16, '#fffdf7', '#bcaaa4', 3).setAttribute('filter', shadow(sv));
      T(sheet, 0, -206, 'کاربرگهٔ ۹: چه کسانی کشور ما را اداره می‌کنند؟', { size: 24, fill: C.orD });
      var top = G(g); rrect(top, -110, -32, 220, 64, 20, PW.lead[0], PW.lead[1], 4); T(top, 0, 2, 'رهبری', { size: 28, fill: PW.lead[2] });
      var xs = [620, 380, 140], w = [wire(g, [[380, 150], [380, 196]], '#78909c', 5), wire(g, [[620, 196], [140, 196]], '#78909c', 5)].concat(xs.map(function (x) { return wire(g, [[x, 196], [x, 240]], '#78909c', 5); }));
      var names = ['قوّهٔ مقنّنه', 'قوّهٔ مجریه', 'قوّهٔ قضائیه'], cols = [PW.m, PW.e, PW.q];
      var boxes = xs.map(function (x, i) { var b = G(g); var r = rrect(b, -105, -40, 210, 80, 18, i === 0 || fill ? cols[i][0] : '#fff', i === 0 || fill ? cols[i][1] : '#90a4ae', 4); if (i > 0 && !fill) r.setAttribute('stroke-dasharray', '10 7'); b._t = T(b, 0, 2, i === 0 ? names[0] : (fill ? names[i] : '……… ؟'), { size: 25, fill: i === 0 || fill ? cols[i][2] : '#90a4ae' }); return b; });
      var pen = G(g); rrect(pen, -5, -40, 10, 54, 4, '#1565c0'); P(pen, 'M-5 14 L0 26 L5 14 Z', '#263238');
      var oks = [mark(g, true, 20), mark(g, true, 20)], given = pill(sv, g, 'کتاب نوشته است', { size: 16, stroke: '#90a4ae', fill: '#546e7a', shadow: false });
      var bs = burst(g, 12);
      return function (u, sp) {
        var P2 = clock(u, sp); pop(sheet, 380, 250, seg(u, .05, .5));
        pop(top, 380, 118, seg(u, .2, .4)); w.forEach(function (x, i) { x.set(seg(u, .3 + i * .08, .4)); });
        boxes.forEach(function (b, i) { var a = fill && i > 0 ? P2(.35 + (i - 1) * .25, .5) : seg(u, .5 + i * .1, .4); pop(b, xs[i], 280, fill && i > 0 ? 1 : a, fill && i > 0 ? 1 + .1 * Math.sin(Math.PI * cl(a)) : 1); if (fill && i > 0) { b._t.textContent = a > .3 ? names[i] : '……… ؟'; } });
        pop(given.g, 620, 344, seg(u, .7, .4));
        if (fill) { [1, 2].forEach(function (i, j) { var a = P2(.35 + j * .25, .5); pop(oks[j], xs[i] + 96, 246, a); }); var pa = P2(.25, .6) < 1 ? P2(.25, .6) : P2(.5, .4); var px = P2(.5, .1) > 0 ? xs[2] : xs[1]; tr(pen, px + 30 + Math.sin(u * 18) * 8, 250, 1, 25); op(pen, P2(.25, .2) * (1 - P2(.85, .2))); bs.set(260, 280, P2(.8, 1)); }
        else { [0, 1].forEach(function (j) { op(oks[j], 0); }); op(pen, 0); }
      };
    };
  }
  k9('k9a', false); k9('k9b', true);
  var NEWS = [['قانون مالیات شرکت‌ها به تصویب رسید.', 0], ['امروز رئیس‌جمهور کارخانهٔ فولاد را افتتاح کرد.', 1], ['آقای سعیدی با یک نفر بر سر قرارداد خرید زمین اختلاف پیدا کرده است.', 2], ['وزیر راه اعلام کرد: خطّ آهن سریع‌السّیر تهران ـ اصفهان ساخته می‌شود.', 1], ['امروز قوانین جدید راهنمایی و رانندگی در مجلس بررسی می‌شود.', 0]];
  var NWHY = ['تصویب قانون ← کار مجلس', 'رئیس‌جمهور ← سرپرست دولت', 'اختلاف ← دادگاه', 'وزیر راه ← دولت (نمونهٔ کتاب)', 'بررسی قانون در مجلس'];
  function news(k) {
    return function (sv) {
      var g = G(sv), cols = [PW.m, PW.e, PW.q], names = ['قوّهٔ مقنّنه', 'قوّهٔ مجریه', 'قوّهٔ قضائیه'], icn = ['law', 'gear', 'scales'], bx = [620, 380, 140];
      var bins = cols.map(function (c, i) { var b = G(g); rrect(b, -112, -70, 224, 140, 22, c[0], c[1], 4).setAttribute('filter', shadow(sv)); rrect(b, -112, -70, 224, 44, 22, c[1]); S(b, 'rect', { x: -112, y: -44, width: 224, height: 18, fill: c[1] }); T(b, 0, -48, names[i], { size: 22, fill: '#fff' }); var ic = G(b); if (icn[i] === 'gear') { b._g = gear(ic, 14, c[1]); } else ico(ic, icn[i], 0, 0, .42); tr(ic, 82, 34); b._n = 0; return b; });
      var chips = NEWS.map(function (n, i) { var c = G(g); rrect(c, -96, -13, 192, 26, 13, '#fff', cols[n[1]][1], 2.5); T(c, 0, 1, n[0].length > 24 ? n[0].slice(0, 22) + '…' : n[0], { size: 12, fill: cols[n[1]][2], weight: 800 }); return c; });
      var slot = [0, 0, 0], pos = NEWS.map(function (n, i) { var s = slot[n[1]]++; return [bx[n[1]], 372 + s * 32 - 28]; });
      var card = null, lines = null;
      if (k > 0) { var nn = NEWS[k - 1]; card = G(g); lines = wrap(nn[0], 30); var h = 40 + lines.length * 36; rrect(card, -300, -h / 2, 600, h, 12, '#fafafa', '#757575', 3).setAttribute('filter', shadow(sv)); rrect(card, 240, -h / 2 - 16, 70, 30, 10, '#424242'); T(card, 275, -h / 2 - 1, 'خبر ' + FA(k), { size: 15, fill: '#fff' }); lines.forEach(function (s, i) { T(card, 0, -h / 2 + 38 + i * 36, s, { size: 24, fill: '#212121' }); }); }
      var why = k > 0 ? pill(sv, g, NWHY[k - 1], { size: 20, stroke: cols[NEWS[k - 1][1]][1], fill: cols[NEWS[k - 1][1]][2] }) : null;
      var deck = k === 0 ? NEWS.map(function (n, i) { var c = G(g); rrect(c, -150, -46, 300, 92, 10, '#fafafa', '#9e9e9e', 2.5).setAttribute('filter', shadow(sv)); wrap(n[0], 26).slice(0, 2).forEach(function (s, j) { T(c, 0, -14 + j * 30, s, { size: 16, fill: '#212121', weight: 800 }); }); return c; }) : null;
      var bs = burst(g, 10);
      return function (u, sp) {
        var P2 = clock(u, sp);
        bins.forEach(function (b, i) { var hot = k > 0 && NEWS[k - 1][1] === i; pop(b, bx[i], 300 + 92, seg(u, .05 + i * .08, .4), hot ? 1 + .05 * Math.sin(u * 6) * P2(.3, .3) : 1); if (b._g) b._g.setAttribute('transform', 'rotate(' + (u * 60 % 360).toFixed(0) + ')'); });
        chips.forEach(function (c, i) {
          var done = k > 0 && i < k - 1;
          if (done) { tr(c, pos[i][0], pos[i][1], 1); op(c, 1); }
          else if (k > 0 && i === k - 1) { var f = P2(.55, .6); tr(c, lerp(380, pos[i][0], eo(f)), lerp(130, pos[i][1], eo(f)), 1 + (1 - f) * .3); op(c, f > 0 ? 1 : 0); }
          else op(c, 0);
        });
        if (card) { var f2 = P2(.55, .5); tr(card, 380, 120 - f2 * 0, 1 - f2 * .9); op(card, seg(u, .1, .4) * (1 - f2)); if (why) pop(why.g, 380, 220, P2(.4, .4) * (1 - P2(.95, .2) * 0)); bs.set(pos[k - 1][0], pos[k - 1][1], P2(.75, 1)); }
        if (deck) deck.forEach(function (c, i) { var a = P2(.1 + i * .12, .5); tr(c, 380 + (i - 2) * 26, 150 + (i - 2) * 10 + bob(u, i, 2), 1, (i - 2) * 4); op(c, a); });
      };
    };
  }
  for (var nk = 0; nk <= 5; nk++) A['nw' + nk] = news(nk);

  /* ═════════════ جمع‌بندی ═════════════ */
  A.celebrate = function (sv) {
    var g = G(sv), cf = confetti(G(g), 40), big = G(g); T(big, 0, 0, 'آفرین!', { size: 90, fill: C.pink, stroke: '#fff', sw: 10 });
    var ks = [0, 1, 2, 3, 4].map(function (i) { return kidK(sv, i, 0, 0, .55); }), stars = [0, 1, 2].map(function (i) { return F.star(g, 0, 0, 30, '#ffca28'); }), bs = burst(g, 14);
    return function (u, sp) {
      var P2 = clock(u, sp); cf(u, seg(u, .1, .4));
      tr(big, 380, 130, back(seg(u, .1, .6)) * (1 + .04 * Math.sin(u * 5))); op(big, seg(u, .1, .3)); bs.set(380, 130, seg(u, .3, 1));
      ks.forEach(function (k, i) { k.set(u, { arm: -150 + Math.sin(u * 7 + i) * 20, arm2: 150 - Math.sin(u * 7 + i) * 20, jump: 1 }); k.g.setAttribute('transform', 'translate(' + (100 + i * 140) + ' ' + (320 - Math.abs(Math.sin(u * 5 + i)) * 18).toFixed(1) + ') scale(.55)'); op(k.g, seg(u, .2 + i * .08, .3)); });
      stars.forEach(function (s, i) { F.twinkle(s, 220 + i * 160, 230, u, i / 3, 1.1); op(s, seg(u, .4 + i * .1, .3)); });
    };
  };
  A.summary = function (sv) {
    var g = G(sv), tp = temple(sv, g, { roof: 'رهبری' }), fl = flag(sv, g, 90, { pole: 120 });
    var lb = pill(sv, g, 'جمهوری اسلامی ایران', { size: 24, stroke: C.green, fill: C.greenD });
    var ppl = [0, 1, 2, 3, 4, 5, 6].map(function (i) { return kidK(sv, i, 0, 0, .26); });
    return function (u, sp) {
      var P2 = clock(u, sp); tr(tp.g, 380, 400, .86); op(tp.g, seg(u, .05, .4));
      tp.cols.forEach(function (c, i) { c.setAttribute('transform', 'translate(' + c._x + ' 0) scale(1 ' + Math.max(.001, eo(P2(.3 + i * .08, .5))).toFixed(3) + ')'); });
      tr(tp.roof, 0, -(1 - eo(P2(.2, .5))) * 60); op(tp.roof, P2(.2, .5)); op(tp.base, P2(.75, .4));
      tr(fl.g, 100, 90, 1); fl.set(u); pop(lb.g, 600, 60, P2(.05, .5));
      ppl.forEach(function (p, i) { p.set(u, { arm: -160, jump: .5 }); p.g.setAttribute('transform', 'translate(' + (150 + i * 76) + ' ' + (470 - Math.abs(Math.sin(u * 5 + i)) * 6).toFixed(1) + ') scale(.26)'); op(p.g, P2(.8, .4)); });
    };
  };
  A.celebrate2 = function (sv) {
    var g = G(sv), list = [['heart', 'بازی‌ها', C.pink], ['list', 'آزمون پایانی', C.blue], ['star', 'گواهی‌نامه', C.gold]];
    var cs = list.map(function (q) { var b = G(g); rrect(b, -100, -110, 200, 220, 26, '#fff', q[2], 5).setAttribute('filter', shadow(sv)); if (q[0] === 'star') { circ(b, 0, -20, 50, '#fff8e1', q[2], 4); F.star(b, 0, -20, 34, '#ffca28'); } else ico(b, q[0], 0, -20, 1); T(b, 0, 70, q[1], { size: 24, fill: q[2] }); return b; });
    var ar = [arrow(g, 505, 230, 480, 230, '#90a4ae', { sw: 5 }), arrow(g, 275, 230, 250, 230, '#90a4ae', { sw: 5 })], cf = confetti(G(g), 24);
    return function (u, sp) {
      var P2 = clock(u, sp);
      cs.forEach(function (b, i) { pop(b, 620 - i * 240, 230 + bob(u, i, 4), P2(.1 + i * .25, .5)); });
      ar[0].set(P2(.3, .3)); ar[1].set(P2(.55, .3)); cf(u, P2(.8, .4));
    };
  };

  /* ═════════════════════════ بازی‌ها ═════════════════════════ */
  var BINS3 = [{ k: 'm', title: '🏛️ قوّهٔ مقنّنه' }, { k: 'e', title: '⚙️ قوّهٔ مجریه' }, { k: 'q', title: '⚖️ قوّهٔ قضائیه' }];
  OLOOM.lesson({
    scenes: {},
    anims: A,
    bg: bg,
    games: [
      { id: 'news', tab: '📰 خبرها و سه قوّه', title: 'بازی «هر خبر، کدام قوّه؟» (کاربرگهٔ ۹)', intro: 'هر خبر را بکش و در جعبهٔ قوّهٔ مربوط بینداز (یا روی خبر و بعد روی جعبه بزن). پنج خبر اوّل، خبرهای کاربرگهٔ ۹ کتاب است.',
        mount: function (root, api) { api.sort(root, { q: 'خبر مربوط به کدام قوّه است', bins: BINS3, doneText: 'آفرین! همهٔ خبرها را درست دسته‌بندی کردی: مقنّنه قانون می‌گذارد، مجریه اجرا می‌کند، قضائیه نظارت و رسیدگی می‌کند.', items: [
          { t: 'قانون مالیات شرکت‌ها به تصویب رسید.', k: 'm', why: 'درست! تصویب قانون، کار مجلس (قوّهٔ مقنّنه) است.', hint: 'تصویب قانون کار کدام قوّه است؟' },
          { t: 'امروز رئیس‌جمهور کارخانهٔ فولاد را افتتاح کرد.', k: 'e', why: 'درست! رئیس‌جمهور سرپرست دولت (قوّهٔ مجریه) است.', hint: 'رئیس‌جمهور در کدام قوّه است؟' },
          { t: 'آقای سعیدی با یک نفر بر سر قرارداد خرید زمین اختلاف پیدا کرده است.', k: 'q', why: 'درست! به اختلاف‌ها در دادگاه (قوّهٔ قضائیه) رسیدگی می‌شود.', hint: 'به اختلاف مردم کجا رسیدگی می‌شود؟' },
          { t: 'وزیر راه اعلام کرد: خطّ آهن سریع‌السّیر تهران ـ اصفهان ساخته می‌شود.', k: 'e', why: 'درست! وزیران عضو دولت (قوّهٔ مجریه) هستند؛ این نمونهٔ خود کتاب است.', hint: 'وزیر عضو کدام قوّه است؟' },
          { t: 'امروز قوانین جدید راهنمایی و رانندگی در مجلس بررسی می‌شود.', k: 'm', why: 'درست! بررسی قانون در مجلس، کار قوّهٔ مقنّنه است.', hint: 'مجلس جزو کدام قوّه است؟' },
          { t: 'نمایندگان مجلس دربارهٔ سهم آموزش و پرورش از درآمد کشور تصمیم گرفتند.', k: 'm', why: 'درست! این تصمیم، قانون‌گذاری است.', hint: 'نمایندگان مجلس چه کاری می‌کنند؟' },
          { t: 'بیمارستان تازه‌ای با کمک دولت ساخته و افتتاح شد.', k: 'e', why: 'درست! ساختن بیمارستان از کارهای دولت است.', hint: 'ساختن بیمارستان کار کیست؟' },
          { t: 'دادگاه به شکایت یک کشاورز از همسایه‌اش رسیدگی کرد.', k: 'q', why: 'درست! دادگاه‌ها بخشی از قوّهٔ قضائیه‌اند.', hint: 'دادگاه جزو کدام قوّه است؟' },
          { t: 'به تخلّف یک کارخانه که قانون را رعایت نکرده بود رسیدگی شد.', k: 'q', why: 'درست! قوّهٔ قضائیه بر اجرای درست قوانین نظارت می‌کند.', hint: 'چه کسی بر اجرای درست قانون نظارت می‌کند؟' },
          { t: 'دولت برای کمک به کشاورزان، بذر و کود فراهم کرد.', k: 'e', why: 'درست! کمک به کشاورزی از کارهای دولت است.', hint: 'کمک به کشاورزی کار کدام قوّه است؟' }
        ] }); } },
      { id: 'camp', tab: '⛺ نقش‌ها در اردو', title: 'بازی «هر کار با کیست؟» (اردو و نمودار صفحهٔ ۵۲)', intro: 'هر کارِ اردو را در ستون درست نمودار بگذار.',
        mount: function (root, api) { api.sort(root, { q: 'این کار در نمودار اردو کجاست', bins: [{ k: 'r', title: '📜 قوانین و مقرّرات اردو' }, { k: 'x', title: '🍲 امور اجرایی' }, { k: 's', title: '🛡️ اختلافات و ایمنی' }], doneText: 'آفرین! حالا می‌دانی هر کس در اردو چه نقشی داشت؛ کشور هم همین‌طور اداره می‌شود.', items: [
          { t: 'تعیین ساعت خوابیدن و بیدار شدن', k: 'r', why: 'درست! این یکی از مقرّرات اردو است.', hint: 'این یک قانون است یا اجرای کار؟' },
          { t: 'تعیین ساعت غذا خوردن', k: 'r', why: 'درست! مقرّرات اردو را مدیر، معاونان و بچّه‌ها با هم نوشتند.', hint: 'این مقرّراتی است که از اوّل نوشته شد.' },
          { t: 'دور نشدن از گروه بدون اجازهٔ مدیر', k: 'r', why: 'درست! این هم از مقرّرات اردو است.', hint: 'این یک قانون اردو است.' },
          { t: 'تهیّه و توزیع غذا (آقای احمدی)', k: 'x', why: 'درست! آقای احمدی امور اجرایی را انجام می‌داد.', hint: 'آقای احمدی در کدام ستون است؟' },
          { t: 'حضور و غیاب موقع سوار شدن (نمایندهٔ دانش‌آموزان)', k: 'x', why: 'درست! نمایندهٔ دانش‌آموزان در امور اجرایی کمک می‌کرد.', hint: 'این انجام دادن یک کار است.' },
          { t: 'توزیع خوراکی بین بچّه‌ها', k: 'x', why: 'درست! این از امور اجرایی است.', hint: 'این انجام دادن یک کار است.' },
          { t: 'رسیدگی به اختلاف بچّه‌ها (آقای علوی)', k: 's', why: 'درست! آقای علوی به اختلاف‌ها رسیدگی می‌کرد.', hint: 'آقای علوی در کدام ستون است؟' },
          { t: 'حفاظت از بچّه‌ها در موقع گردش (آقای ناصری)', k: 's', why: 'درست! آقای ناصری مسئول ایمنی بود.', hint: 'ایمنی در کدام ستون است؟' }
        ] }); } },
      { id: 'fill', tab: '✍️ جای خالی', title: 'بازی «جمله‌ها را کامل کن» (صفحه‌های ۵۲ تا ۵۶)', intro: 'اوّل یک جای خالی را انتخاب کن، بعد کلمهٔ درست را بزن.',
        mount: function (root, api) { api.blanks(root, { q: 'کامل کردن جمله‌های درس', extra: ['سلطنتی', 'پنجاه', 'دو', 'بهمن', 'رئیس‌جمهور'], doneText: 'آفرین! همهٔ جمله‌های مهم درس را کامل کردی.',
          text: 'حکومت از افرادی تشکیل می‌شود که ادارهٔ امور مردم یک [[کشور]] را به عهده می‌گیرند. حکومت کشور ما [[جمهوری اسلامی]] است. در [[فروردین]] ماه ۱۳۵۸ بیش از [[نود و هشت]] درصد مردم به جمهوری اسلامی رأی «آری» دادند. مهم‌ترین قانون هر کشور، [[قانون اساسی]] است. قوّهٔ [[مقنّنه]] وظیفهٔ قانون‌گذاری را به عهده دارد؛ قوّهٔ [[مجریه]] همان دولت است و قوّهٔ [[قضائیه]] بر اجرای درست قوانین نظارت می‌کند. مقام [[رهبری]] بر فعّالیت‌های سه قوّه نظارت دارد. نمایندگان مجلس هر [[چهار]] سال یک‌بار با رأی مردم انتخاب می‌شوند.' }); } },
      { id: 'order', tab: '🗓️ به ترتیب زمان', title: 'بازی «به ترتیب زمان بچین» (صفحه‌های ۵۳ و ۵۴)', intro: 'رویدادها را از قدیمی‌ترین تا تازه‌ترین، به ترتیب بزن.',
        mount: function (root, api) { api.order(root, { q: 'ترتیب رویدادها', doneText: 'آفرین! رویدادها را به ترتیب درست چیدی.', steps: [
          'حکومت سلطنتی پهلوی که مردم انتخابش نکرده بودند',
          'پیروزی انقلاب اسلامی به رهبری امام خمینی',
          'رأی «آری» بیش از ۹۸ درصد مردم به جمهوری اسلامی',
          'تبدیل حکومت ایران به جمهوری اسلامی در ۱۲ فروردین',
          'انتخاب آیت‌الله خامنه‌ای به رهبری پس از رحلت امام',
          'انتخاب آیت‌الله سیّد مجتبی خامنه‌ای، سومین رهبر انقلاب'
        ] }); } }
    ]
  });
})();
