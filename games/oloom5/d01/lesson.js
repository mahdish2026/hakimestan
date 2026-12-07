/* مدرسهٔ علوم پنجم — درس ۱: زنگ علوم (صفحه‌های ۱ تا ۶)
   صحنه‌های فیلم درس (s1…s9) و بازی‌ها؛ متن و زمان‌بندی صدا در data.js است. */
(function () {
  'use strict';
  var K0 = OLOOM.kit, S = K0.S, FA = K0.FA;

  /* فرفرهٔ چرخان (SVG): نقطهٔ (۰،۰) بالای دم است. o: {w, L, tail, col, col2, clips} */
  function whirl(parent, o) {
    o = o || {};
    var w = o.w || 26, L = o.L || 64, tail = o.tail || 70, tw = o.tw || 16;
    var g = S(parent, 'g', {}), wings = S(g, 'g', {});
    var a1 = S(wings, 'rect', { x: 0, y: -w / 2, width: L, height: w, rx: 3, transform: 'rotate(-38)', fill: o.col || '#f472b6', stroke: '#9d174d', 'stroke-width': 2 });
    var a2 = S(wings, 'rect', { x: 0, y: -w / 2, width: L, height: w, rx: 3, transform: 'rotate(-142)', fill: o.col2 || '#fff', stroke: '#9d174d', 'stroke-width': 2 });
    S(g, 'rect', { x: -tw / 2, y: -2, width: tw, height: tail, rx: 2, fill: o.col2 || '#fff', stroke: '#9d174d', 'stroke-width': 2 });
    for (var c = 0; c < (o.clips || 1); c++) S(g, 'rect', { x: -tw / 2 - 3, y: tail - 18 - c * 12, width: tw + 6, height: 9, rx: 4, fill: '#9aa6bf', stroke: '#56627a', 'stroke-width': 2 });
    return {
      g: g,
      set: function (x, y, ang, sc) {
        g.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') scale(' + (sc || 1) + ')');
        var k = Math.cos(ang || 0);
        wings.setAttribute('transform', 'scale(' + (Math.abs(k) < .08 ? .08 : k).toFixed(3) + ' 1)');
        var f = k >= 0; a1.setAttribute('fill', f ? (o.col || '#f472b6') : (o.col2 || '#fff')); a2.setAttribute('fill', f ? (o.col2 || '#fff') : (o.col || '#f472b6'));
      }
    };
  }
  /* زمان‌سنج */
  function fmt(s) { return FA(Math.max(0, s).toFixed(1)).replace('.', '٫'); }
  /* بچه (چهرهٔ ساده) */
  function kid(parent, x, y, col, hair) {
    var g = S(parent, 'g', { transform: 'translate(' + x + ' ' + y + ')' });
    S(g, 'path', { d: 'M-46 120 Q-46 60 0 58 Q46 60 46 120 Z', fill: col });
    S(g, 'circle', { cx: 0, cy: 18, r: 38, fill: '#f6cfae', stroke: '#d79b7a', 'stroke-width': 2 });
    S(g, 'path', { d: hair || 'M-38 12 Q-36 -26 0 -22 Q36 -26 38 12 Q30 -6 0 -6 Q-30 -6 -38 12Z', fill: '#4a2f1d' });
    S(g, 'circle', { cx: -13, cy: 18, r: 4, fill: '#2b1d12' }); S(g, 'circle', { cx: 13, cy: 18, r: 4, fill: '#2b1d12' });
    S(g, 'path', { d: 'M-10 36 Q0 42 10 36', stroke: '#8a4b2a', 'stroke-width': 3, fill: 'none', 'stroke-linecap': 'round' });
    S(g, 'path', { d: 'M30 60 Q44 30 22 30', stroke: '#f6cfae', 'stroke-width': 12, fill: 'none', 'stroke-linecap': 'round' });
    return g;
  }

  var SC = {};

  /* ── s1 مسابقهٔ فرفره‌ها (صفحهٔ ۱ و ۲) ── */
  SC.s1 = function (st, K) {
    var title = K.box(st, 'title', 600, 160, 620, null, '<div class="t0">درس ۱</div><div class="t1">زنگ علوم</div><div class="t2">علوم پنجم · صفحه‌های ۱ تا ۶</div>');
    var cover = K.el('div', 'card bx', st); K.moveTo(cover, 70, 100); cover.style.width = '480px';
    K.el('img', '', cover).src = K.A('cover.jpg');
    var learn = K.box(st, 'chip blue', 620, 470, 580, null, '🔬 در این درس یاد می‌گیریم دانشمندان چطور کار می‌کنند.');
    var race = K.el('div', 'card bx', st); K.moveTo(race, 930, 86); race.style.width = '290px';
    K.el('img', '', race).src = K.A('race.jpg'); K.el('div', 'cap', race, 'مسابقهٔ فرفره‌های چرخان');
    var made = K.box(st, 'chip y', 930, 560, 290, null, 'فرفره‌سازی با راهنمایی آموزگار');
    var sky = K.svg(st, 40, 80, 860, 540);
    S(sky, 'rect', { x: 0, y: 0, width: 860, height: 540, rx: 26, fill: '#e3f1ff' });
    S(sky, 'rect', { x: 0, y: 470, width: 860, height: 70, fill: '#b9e3a3' });
    S(sky, 'path', { d: 'M0 470 H860', stroke: '#7cbf6a', 'stroke-width': 4 });
    var ws = [{ w: 36, col: '#f472b6' }, { w: 22, col: '#60a5fa' }, { w: 14, col: '#fbbf24' }].map(function (o, i) {
      var h = whirl(sky, { w: o.w, L: 70, tail: 76, col: o.col }); h.x = 190 + i * 240; return h;
    });
    var durs = [4.6, 3.3, 2.2];
    var fallLbl = K.box(st, 'chip warn', 260, 104, 420, null, 'همهٔ فرفره‌ها با هم به زمین نمی‌رسند!');
    var q = K.box(st, 'banner think', 90, 470, 760, null, '<span class="tag">پرسش</span>چرا برخی فرفره‌های چرخان دیرتر به زمین می‌رسند؟');
    var pred = K.box(st, 'panel', 60, 96, 820, null, '<div class="ph">پیش‌بینی یعنی چه؟</div><div class="st">حدس زدن جواب یک پرسش، <b>پیش از</b> انجام آزمایش.</div>');
    var mob = K.box(st, 'bubble red', 60, 270, 820, null, '<div style="font-size:19px;color:#b3261e;margin-bottom:4px">پیش‌بینی گروه مبین:</div>«هر چه پهنای بال فرفرهٔ چرخان بیشتر باشد، فرفره دیرتر به زمین می‌رسد.»');
    var test = K.box(st, 'chip ok', 180, 470, 580, null, '🔍 برای بررسی این پیش‌بینی، کاوش می‌کنیم.');
    return function (t, C) {
      var outA = 1 - K.ap(t, C(2) - .2, .6);
      show(title, K.ap(t, .1, .8) * outA, 30);
      show(cover, K.ap(t, C(0, .25), .8) * outA, 40);
      show(learn, K.ap(t, C(1), .6) * outA, 20);
      var inB = K.ap(t, C(2), .7), outB = 1 - K.ap(t, C(7) - .3, .6);
      show(race, inB, 40);
      show(made, K.ap(t, C(3, .2)), 20);
      show(sky, K.ap(t, C(3, .5), .7) * outB, 0, .96);
      var T0 = C(4), tt = t - T0;
      ws.forEach(function (h, i) {
        var loop = 6.2, u = tt < 0 ? 0 : tt % loop, p = K.clamp(u / durs[i]);
        h.set(h.x, 40 + p * 362, u * (9 - i * 2) * (p < 1 ? 1 : 0), 1);
      });
      show(fallLbl, K.ap(t, C(4, .4)) * outB, -20);
      show(q, K.ap(t, C(5)) * outB, 20);
      show(pred, K.ap(t, C(7)), 30);
      show(mob, K.ap(t, C(8)), 30, .95);
      show(test, K.ap(t, C(9)), 20);
    };
  };
  var show = K0.show;

  /* ── s2 چه چیزی را تغییر دهیم؟ (صفحهٔ ۲) ── */
  SC.s2 = function (st, K) {
    var b0 = K.box(st, 'banner blue', 190, 84, 900, null, 'برای بررسی پیش‌بینی، اول <b>سه چیز</b> را مشخص می‌کنیم:');
    var b6 = K.box(st, 'banner think', 110, 84, 1060, null, 'اگر چند چیز را با هم تغییر دهیم، نمی‌فهمیم کدام‌یک باعث شد فرفره دیرتر به زمین برسد.');
    var p1 = K.box(st, 'panel', 870, 178, 370, 430, '<div class="ph">۱. چه چیزی را <em>باید</em> تغییر داد؟</div>');
    var a1 = K.box(st, 'chip y', 900, 260, 310, null, 'پهنای بال فرفره');
    var s1 = K.svg(st, 890, 330, 330, 260);
    var wW = whirl(s1, { w: 40, L: 70, tail: 90, col: '#f472b6' }); wW.set(90, 120, 0, 1);
    var wN = whirl(s1, { w: 18, L: 70, tail: 90, col: '#60a5fa' }); wN.set(245, 120, 0, 1);
    S(s1, 'text', { x: 90, y: 250, 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 800, fill: '#9d174d' }).textContent = 'بال پهن';
    S(s1, 'text', { x: 245, y: 250, 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 800, fill: '#1d4ed8' }).textContent = 'بال باریک';
    var p2 = K.box(st, 'panel', 470, 178, 380, 430, '<div class="ph">۲. چه چیزی را <em>باید</em> اندازه گرفت؟</div>');
    var a2 = K.box(st, 'chip y', 500, 260, 320, null, 'زمان رسیدن فرفره به زمین');
    var sw = K.box(st, 'stopw', 560, 360, 200, null, '');
    var p3 = K.box(st, 'panel', 40, 178, 410, 430, '<div class="ph">۳. چه چیزهایی را <em>نباید</em> تغییر داد؟</div>');
    var keep = ['ارتفاعی که از آن فرفره‌ها را رها می‌کنیم', 'جرم و جنس کاغذ', 'طول دم فرفره', 'طول بال فرفره'].map(function (s, i) {
      return K.box(st, 'chip ok', 64, 256 + i * 70, 362, null, s);
    });
    var same = K.box(st, 'chip blue', 470, 540, 380, null, 'در هر دو فرفره <b>یکسان</b>');
    return function (t, C) {
      show(b0, K.ap(t, .1) * (1 - K.ap(t, C(6) - .3, .4)), -20);
      show(b6, K.ap(t, C(6)), -20);
      show(p1, K.ap(t, C(1)), 30); show(a1, K.ap(t, C(1, .3)), 0, .7); show(s1, K.ap(t, C(1, .5)), 20);
      var sp = K.pulse(t, C(1, .5), C(2), .06, .8);
      wW.set(90, 120, 0, sp); wN.set(245, 120, 0, sp);
      show(p2, K.ap(t, C(2)), 30); show(a2, K.ap(t, C(2, .35)), 0, .7); show(sw, K.ap(t, C(2, .5)), 20);
      var tm = t < C(2, .5) ? 0 : Math.min(2.5, (t - C(2, .5)) % 4);
      sw.textContent = '⏱ ' + fmt(tm);
      show(p3, K.ap(t, C(3)), 30);
      var st0 = C.pause(0) + 5.1;
      keep.forEach(function (c, i) { show(c, K.ap(t, Math.max(C(4, .12 + i * .2), st0)), 0, .7); });
      show(same, K.ap(t, C(5)), 20, .8);
    };
  };

  /* ── s3 فرفره بسازیم (صفحهٔ ۳) ── */
  SC.s3 = function (st, K) {
    /* نقشهٔ کاغذ ۱۶×۶ سانتی‌متر، درست مثل شکل کتاب (هر سانتی‌متر = ۳۶ پیکسل) */
    var u = 33, X0 = 72, Y0 = 34, PW = 16 * u, PH = 6 * u;
    var dg = K.svg(st, 40, 80, 640, 300);
    S(dg, 'rect', { x: 0, y: 0, width: 640, height: 300, rx: 20, fill: '#fff' });
    var paper = S(dg, 'rect', { x: X0, y: Y0, width: PW, height: PH, fill: '#fff8e8', stroke: '#2b9bd8', 'stroke-width': 3 });
    var R = X0 + PW, foldWing = R - 7 * u, side = R - 8.6 * u, foldTail = X0 + 1.6 * u;
    var dots = S(dg, 'g', { stroke: '#2b9bd8', 'stroke-width': 2.5, 'stroke-dasharray': '5 6', fill: 'none' });
    S(dots, 'path', { d: 'M' + foldWing + ' ' + Y0 + ' V' + (Y0 + PH) });
    S(dots, 'path', { d: 'M' + X0 + ' ' + (Y0 + 2 * u) + ' H' + side + ' M' + X0 + ' ' + (Y0 + 4 * u) + ' H' + side });
    S(dots, 'path', { d: 'M' + foldTail + ' ' + Y0 + ' V' + (Y0 + PH) });
    var cuts = S(dg, 'g', { stroke: '#d9363e', 'stroke-width': 4, fill: 'none', 'stroke-linecap': 'round' });
    var c1 = S(cuts, 'path', { d: 'M' + R + ' ' + (Y0 + 3 * u) + ' H' + foldWing, pathLength: 1, 'stroke-dasharray': 1 });
    var c2 = S(cuts, 'path', { d: 'M' + side + ' ' + Y0 + ' V' + (Y0 + 2 * u), pathLength: 1, 'stroke-dasharray': 1 });
    var c3 = S(cuts, 'path', { d: 'M' + side + ' ' + (Y0 + PH) + ' V' + (Y0 + 4 * u), pathLength: 1, 'stroke-dasharray': 1 });
    var lab = function (x, y, s, c, fs) { var e = S(dg, 'text', { x: x, y: y, 'text-anchor': 'middle', 'font-size': fs || 18, 'font-weight': 800, fill: c || '#55658a' }); e.textContent = s; return e; };
    lab(X0 + PW / 2, Y0 + PH + 30, '← ۱۶ سانتی‌متر →', '#2b59c3', 19);
    var hl = lab(X0 - 22, Y0 + PH / 2, '۶ سانتی‌متر', '#2b59c3', 18); hl.setAttribute('transform', 'rotate(-90 ' + (X0 - 22) + ' ' + (Y0 + PH / 2) + ')');
    lab((R + foldWing) / 2, Y0 + 1.6 * u, 'بال', '#9d174d'); lab((R + foldWing) / 2, Y0 + 4.6 * u, 'بال', '#9d174d');
    lab((X0 + side) / 2, Y0 + 3 * u + 6, 'دم', '#9d174d');
    var sc1 = lab(R + 2, Y0 + 3 * u + 8, '✂', '#d9363e', 24), sc2 = lab(side, Y0 - 6, '✂', '#d9363e', 24), sc3 = lab(side, Y0 + PH + 22, '✂', '#d9363e', 24);
    var legend = K.box(st, 'chip', 60, 392, 600, null, '<span style="color:#d9363e">━ خط پیوسته: ببُرید</span>　　<span style="color:#2b9bd8">┅ نقطه‌چین: تا بزنید</span>');
    var cut = K.el('div', 'card bx', st); K.moveTo(cut, 60, 452); cut.style.width = '200px'; K.el('img', '', cut).src = K.A('cut.jpg'); K.el('div', 'cap', cut, 'بریدن');
    var fold = K.svg(st, 280, 446, 180, 170); var fw = whirl(fold, { w: 26, L: 60, tail: 78, col: '#f472b6' }); fw.set(90, 66, 0, 1);
    var clip = K.el('div', 'card bx', st); K.moveTo(clip, 480, 440); clip.style.width = '150px'; K.el('img', '', clip).src = K.A('clip.jpg'); K.el('div', 'cap', clip, 'گیرهٔ فلزی');
    var steps = [
      'یک تکه کاغذ مستطیل‌شکل به طول <b>۱۶</b> و عرض <b>۶</b> سانتی‌متر',
      'مانند شکل، آن را به قسمت‌های نشان داده شده تقسیم کنید.',
      'بخش‌های <span style="color:#d9363e">خط پیوسته</span> را ببُرید.',
      'از محل <span style="color:#2b9bd8">نقطه‌چین</span>، مانند شکل تا بزنید.',
      'به انتهای دم فرفره، یک گیرهٔ فلزی وصل کنید.',
      'فرفرهٔ دیگری بسازید که پهنای بال آن باریک‌تر باشد.',
      'جرم دو فرفره باید یکسان باشد: تکه‌های بریده را دور نریزید و با گیره به فرفره بچسبانید.'
    ].map(function (s, i) { return K.box(st, 'step', 700, 84 + i * 76, 545, null, '<b>' + FA(i + 1) + '</b>' + s); });
    steps.forEach(function (e) { e.style.fontSize = '18px'; e.style.padding = '8px 14px'; });
    return function (t, C) {
      show(dg, K.ap(t, C(1), .6), 20);
      show(legend, K.ap(t, C(2, .5)), 10);
      var cp = K.clamp((t - C(3, .25)) / 2.4);
      [c1, c2, c3].forEach(function (c, i) { c.setAttribute('stroke-dashoffset', (1 - K.clamp(cp * 3 - i)).toFixed(3)); });
      [sc1, sc2, sc3].forEach(function (e) { e.style.opacity = t > C(3) ? 1 : 0; });
      dots.style.opacity = (t > C(2) ? 1 : .35) * (t > C(4) && t < C(5) ? (.5 + .5 * Math.sin(t * 6)) : 1);
      show(cut, K.ap(t, C(3, .1)), 30);
      show(fold, K.ap(t, C(4, .3)), 30, .7);
      var nw = t > C(5, .9) ? K.clamp((t - C(5, .9)) / 1.2) : 0; // در قدم ۶ بال‌ها باریک می‌شود
      fw.set(90, 66, 0, 1);
      fold.querySelectorAll('rect')[0].setAttribute('height', 26 - 12 * nw); fold.querySelectorAll('rect')[0].setAttribute('y', -(26 - 12 * nw) / 2);
      fold.querySelectorAll('rect')[1].setAttribute('height', 26 - 12 * nw); fold.querySelectorAll('rect')[1].setAttribute('y', -(26 - 12 * nw) / 2);
      show(clip, K.ap(t, C(5, .2)), 30);
      steps.forEach(function (e, i) {
        var k = i + 1; show(e, K.ap(t, C(k)), 0, .9);
        e.classList.toggle('on', t >= C(k) && t < C(k + 1));
        e.classList.toggle('done', t >= C(k + 1));
      });
    };
  };

  /* ── s4 اندازه‌گیری زمان (صفحهٔ ۴) ── */
  SC.s4 = function (st, K) {
    var sv = K.svg(st, 40, 80, 440, 540);
    S(sv, 'rect', { x: 0, y: 0, width: 440, height: 540, rx: 24, fill: '#eef6ff' });
    S(sv, 'rect', { x: 0, y: 480, width: 440, height: 60, fill: '#d9c7a5' });
    S(sv, 'path', { d: 'M40 70 V480', stroke: '#2b59c3', 'stroke-width': 4 });
    for (var i = 0; i <= 8; i++) S(sv, 'path', { d: 'M40 ' + (70 + i * 51.25) + ' h' + (i % 4 ? 12 : 22), stroke: '#2b59c3', 'stroke-width': 3 });
    var lt = S(sv, 'text', { x: 160, y: 285, 'font-size': 30, 'font-weight': 900, fill: '#2b59c3' }); lt.textContent = '۲ متر';
    S(sv, 'path', { d: 'M150 64 h120', stroke: '#8a6238', 'stroke-width': 6, 'stroke-linecap': 'round' });
    var wA = whirl(sv, { w: 34, L: 58, tail: 70, col: '#f472b6' }), wB = whirl(sv, { w: 16, L: 58, tail: 70, col: '#60a5fa' });
    var sw = K.box(st, 'stopw', 300, 96, 160, null, '');
    var cap = K.box(st, 'chip', 120, 560, 280, null, '');
    var tbl = K.box(st, '', 510, 84, 730, null,
      '<table class="tbl"><tr><th rowspan="2">شمارهٔ آزمایش</th><th colspan="2">مدّت زمانی که طول می‌کشد تا فرفره به سطح زمین برسد (به ثانیه)</th></tr>' +
      '<tr><th>فرفرهٔ ۱ (با بال پهن)</th><th>فرفرهٔ ۲ (با بال باریک)</th></tr>' +
      [1, 2, 3].map(function (r) { return '<tr><td>(' + FA(r) + ')</td><td class="cw"></td><td class="cn"></td></tr>'; }).join('') + '</table>');
    tbl.querySelector('table').style.width = '730px';
    var cw = tbl.querySelectorAll('.cw'), cn = tbl.querySelectorAll('.cn');
    var rep = K.box(st, 'chip y', 560, 440, 630, null, 'توجه: هر آزمایش را <b>۳ بار</b> تکرار کنید.');
    var note = K.box(st, 'note', 530, 496, 690, null, 'هر چه زمان را دقیق‌تر اندازه بگیرید، مشاهده‌های شما دقیق‌تر خواهد بود.');
    var sample = K.box(st, 'chip blue', 1010, 40 + 330, 200, null, 'اعداد نمونه');
    var res = K.box(st, 'banner ok', 540, 556, 660, null, '✓ فرفرهٔ بال پهن دیرتر به زمین رسید.');
    var VW = [2.4, 2.6, 2.5], VN = [1.6, 1.4, 1.5];
    return function (t, C) {
      show(sv, K.ap(t, C(1)), 20); show(tbl, K.ap(t, C(0, .3)), 20);
      show(rep, K.ap(t, C(3)) * (1 - K.ap(t, C(4) - .2, .3)), 10);
      show(note, K.ap(t, C(4, .3)), 10);
      show(sample, K.ap(t, C(5)), 0, .8);
      show(res, K.ap(t, C(6)), 20, .9);
      sample.style.top = '360px';
      /* سه بار رها کردن فرفرهٔ بال پهن، بعد سه بار بال باریک */
      var drops = [], s0 = C(2);
      VW.forEach(function (d, k) { drops.push({ w: 0, s: s0, d: d, k: k }); s0 += d + .8; });
      s0 = Math.max(s0, C(3, .15));
      VN.forEach(function (d, k) { drops.push({ w: 1, s: s0, d: d, k: k }); s0 += d + .6; });
      var act = null;
      drops.forEach(function (dp) {
        if (t >= dp.s - .4) act = dp;
        var cell = (dp.w ? cn : cw)[dp.k];
        var v = t >= dp.s + dp.d ? fmt(dp.d) : '';
        if (cell.textContent !== v) cell.textContent = v;
        cell.style.background = t >= C(6) && !dp.w ? '#dff3e7' : '';
      });
      var y0 = 72, y1 = 400;
      if (act) {
        var p = K.clamp((t - act.s) / act.d), w = act.w ? wB : wA, o = act.w ? wA : wB;
        w.set(210, y0 + p * (y1 - y0), p > 0 && p < 1 ? (t - act.s) * 9 : 0, 1); w.g.style.opacity = 1; o.g.style.opacity = 0;
        sw.textContent = '⏱ ' + fmt(K.clamp((t - act.s) / act.d) * act.d);
        cap.innerHTML = (act.w ? 'فرفرهٔ ۲ (بال باریک)' : 'فرفرهٔ ۱ (بال پهن)') + ' — بار ' + FA(act.k + 1);
      } else { wA.set(210, y0, 0, 1); wA.g.style.opacity = 1; wB.g.style.opacity = 0; sw.textContent = '⏱ ' + fmt(0); cap.textContent = 'ارتفاع رها کردن: ۲ متر'; }
      show(sw, K.ap(t, C(2, -.05)), 10); show(cap, K.ap(t, C(1, .3)), 10);
    };
  };

  /* ── s5 نتیجهٔ کاوش (صفحهٔ ۴) ── */
  SC.s5 = function (st, K) {
    var cc = K.box(st, 'concl', 90, 92, 1100, null, '<span class="ch">نتیجهٔ کاوش:</span>فرفره‌ای که بال پهن‌تری دارد، <u data-b="0"></u> به سطح زمین می‌رسد؛ بنابراین، هر چه بال فرفره <u data-b="1"></u> باشد، زمان رسیدن آن به سطح زمین <u data-b="2"></u> می‌شود.');
    var bl = cc.querySelectorAll('u'), words = ['دیرتر', 'پهن‌تر', 'بیشتر'];
    var ok = K.box(st, 'chip ok', 380, 250, 520, null, '✓ پیش‌بینی گروه مبین درست بود!');
    ok.style.fontSize = '26px';
    var cyc = ['👀 به پدیده‌های اطراف توجه می‌کنند', '❓ در ذهنشان پرسش ایجاد می‌شود', '🔍 برای یافتن پاسخ، کاوش می‌کنند'].map(function (s, i) {
      return K.box(st, 'sum', 880 - i * 410, 420, 380, null, s);
    });
    cyc.forEach(function (e) { e.style.fontSize = '21px'; e.style.justifyContent = 'center'; e.style.textAlign = 'center'; });
    var arr = [K.box(st, 'plus', 845, 440, 40, null, '←'), K.box(st, 'plus', 435, 440, 40, null, '←')];
    arr.forEach(function (a) { a.style.cssText += ';font-size:40px;font-weight:900;color:#2b59c3'; });
    var who = K.box(st, 'chip blue', 440, 344, 400, null, 'دانشمندان چگونه کار می‌کنند؟');
    var bravo = K.box(st, 'bravo', 140, 520, 1000, null, 'شما هم در این آزمایش، مانند دانشمندان عمل کردید! 🔬');
    return function (t, C) {
      show(cc, K.ap(t, C(0, .3)), 20);
      var at = [C(1, .55), C(2, .4), C(2, .85)];
      bl.forEach(function (u, i) { var on = t >= at[i]; if ((u.textContent !== '') !== on) u.textContent = on ? words[i] : ''; u.style.transform = on ? 'scale(' + K.pulse(t, at[i], at[i] + 1, .15, 1) + ')' : ''; });
      show(ok, K.ap(t, C(3)), 0, .6);
      show(who, K.ap(t, C(4)), 10);
      cyc.forEach(function (e, i) { show(e, K.ap(t, C(4, .1 + i * .3)), 20); });
      arr.forEach(function (e, i) { show(e, K.ap(t, C(4, .3 + i * .3))); });
      show(bravo, K.ap(t, C(5)), 20, .8);
    };
  };

  /* ── s6 عوامل دیگر (صفحهٔ ۴ و ۵) ── */
  SC.s6 = function (st, K) {
    var b = K.box(st, 'banner blue', 140, 84, 1000, null, 'عوامل دیگری نیز بر زمان فرود آمدن فرفره تأثیر می‌گذارند.');
    var img = K.el('div', 'card bx', st); K.moveTo(img, 490, 180); img.style.width = '300px';
    K.el('img', '', img).src = K.A('spinners.jpg'); K.el('div', 'cap', img, 'هر تغییری در فرفره، بر زمان فرود آن اثر دارد');
    var t1 = K.box(st, 'chip warn', 140, 210, 300, null, 'طول دم متفاوت');
    var t2 = K.box(st, 'chip warn', 840, 210, 300, null, 'طول بال متفاوت');
    var t3 = K.box(st, 'chip y', 340, 520, 600, null, '← زمان فرود آمدنشان به زمین متفاوت است.');
    var talk = K.box(st, 'chip blue', 340, 180, 600, null, 'گروه‌های دانش‌آموزان گفت‌وگو کردند و پیشنهادهایی دادند:');
    var kids = K.svg(st, 0, 340, 1280, 300);
    kid(kids, 1150, 150, '#2f6fd8'); kid(kids, 130, 150, '#d9363e', 'M-38 14 Q-40 -30 0 -26 Q40 -30 38 14 Q34 -10 4 -8 Q-24 -12 -38 14Z');
    var bR = K.box(st, 'bubble', 820, 250, 380, null, 'ما فکر می‌کنیم اگر تعداد گیره‌ها را بیشتر کنیم، فرفره‌ها زودتر به زمین می‌رسند.');
    var bL = K.box(st, 'bubble red', 80, 250, 380, null, 'به نظر گروه ما، اگر طول بال فرفره بیشتر باشد، فرفره دیرتر به زمین می‌رسد.');
    var you = K.box(st, 'panel', 480, 400, 320, null, '<div class="ph" style="text-align:center">نظر گروه شما چیست؟</div><div style="border-bottom:2px dotted #9aa7c0;height:30px"></div><div style="border-bottom:2px dotted #9aa7c0;height:30px"></div>');
    var go = K.box(st, 'chip ok', 340, 560, 600, null, '🔍 برای فهمیدن درستی هر نظر، باید کاوش کنیم.');
    return function (t, C) {
      show(b, K.ap(t, C(0, .2)), -20);
      var outA = 1 - K.ap(t, C(3) - .3, .5);
      show(img, K.ap(t, C(1)) * outA, 30);
      show(t1, K.ap(t, C(2, .2)) * outA, 0, .7); show(t2, K.ap(t, C(2, .35)) * outA, 0, .7); show(t3, K.ap(t, C(2, .6)) * outA, 20);
      show(talk, K.ap(t, C(3)) * (1 - K.ap(t, C(4) - .3, .4)), 20);
      show(kids, K.ap(t, C(3, .3)), 40);
      show(bR, K.ap(t, C(4)), 20, .8); show(bL, K.ap(t, C(5)), 20, .8);
      show(you, K.ap(t, C(6)), 20, .9);
      show(go, K.ap(t, C(7)), 20);
    };
  };

  /* ── s7 کاوشگری: طول بال (صفحهٔ ۵ و ۶) ── */
  SC.s7 = function (st, K) {
    var hd = K.box(st, 'chip ok', 960, 80, 270, null, '🔍 کاوشگری');
    hd.style.cssText += ';background:#1f9d55;color:#fff;border-color:#1f9d55;font-size:24px';
    var aim = K.box(st, 'banner ok', 60, 80, 880, null, 'اثر <b>طول بال</b> فرفره بر زمان فرود آمدن آن');
    aim.style.fontSize = '24px';
    var q1 = K.box(st, 'panel', 640, 170, 600, null, '<div class="ph">۱. چه چیزی را <em>باید</em> تغییر داد؟</div>');
    var a1 = K.box(st, 'chip ok', 670, 232, 300, null, 'طول بال فرفره');
    var q2 = K.box(st, 'panel', 640, 300, 600, null, '<div class="ph">چه چیزی را <em>باید</em> اندازه گرفت؟</div>');
    var a2 = K.box(st, 'chip ok', 670, 362, 360, null, 'زمان رسیدن فرفره به زمین');
    var q3 = K.box(st, 'panel', 40, 170, 580, 450, '<div class="ph">چه چیزهایی را <em>نباید</em> تغییر داد؟</div>');
    var keep = ['ارتفاع رها کردن', 'جرم و جنس کاغذ', 'پهنای بال فرفره', 'طول دم فرفره', 'تعداد گیره‌ها'].map(function (s, i) {
      return K.box(st, 'chip ok', 64 + (i % 2) * 272, 236 + Math.floor(i / 2) * 70, 258, null, s);
    });
    var sv = K.svg(st, 70, 440, 520, 170);
    var wl = whirl(sv, { w: 24, L: 92, tail: 70, col: '#34d399' }); wl.set(150, 70, 0, 1);
    var wsh = whirl(sv, { w: 24, L: 52, tail: 70, col: '#fbbf24' }); wsh.set(380, 70, 0, 1);
    S(sv, 'text', { x: 150, y: 165, 'text-anchor': 'middle', 'font-size': 19, 'font-weight': 800, fill: '#047857' }).textContent = 'بال بلند';
    S(sv, 'text', { x: 380, y: 165, 'text-anchor': 'middle', 'font-size': 19, 'font-weight': 800, fill: '#a16207' }).textContent = 'بال کوتاه';
    var tb = K.box(st, '', 640, 430, 600, null, '<table class="tbl green" style="width:600px;font-size:18px"><tr><th>آزمایش</th><th>فرفرهٔ ۱ (بال بلند)</th><th>فرفرهٔ ۲ (بال کوتاه)</th></tr>' +
      [1, 2, 3].map(function (r) { return '<tr><td>(' + FA(r) + ')</td><td>…</td><td>…</td></tr>'; }).join('') + '</table>');
    tb.querySelectorAll('td').forEach(function (d) { d.style.height = '34px'; d.style.padding = '4px'; });
    var st2 = K.box(st, 'chip y', 640, 600 - 30, 600, null, '۲ متر ارتفاع · ۳ بار تکرار · ۴. نتیجهٔ کاوش را بنویسید ✍');
    st2.style.fontSize = '18px';
    return function (t, C) {
      show(hd, K.ap(t, .1), 0, .8); show(aim, K.ap(t, C(1)), -20);
      show(q1, K.ap(t, C(2)), 20); show(a1, K.ap(t, Math.max(C(3), C.pause(0) + 5.1)), 0, .7);
      show(q2, K.ap(t, C(4)), 20); show(a2, K.ap(t, C(4, .45)), 0, .7);
      var o3 = 1 - K.ap(t, C(6) - .2, .4);
      show(q3, K.ap(t, C(5)), 20);
      keep.forEach(function (c, i) { show(c, K.ap(t, C(5, .25 + i * .14)), 0, .7); });
      q3.style.height = (450 - 230 * K.ap(t, C(6) - .2, .5)) + 'px';
      show(sv, K.ap(t, C(6)), 20);
      show(tb, K.ap(t, C(6, .45)), 20); show(st2, K.ap(t, C(7)), 10);
      var s = K.pulse(t, C(1), C(2), .05, .8); wl.set(150, 70, 0, s); wsh.set(380, 70, 0, s);
      o3 = o3; // نگه داشتن ستون «نباید»
    };
  };

  /* ── s8 فکر کنید: دانه‌های افرا (صفحهٔ ۶) ── */
  SC.s8 = function (st, K) {
    var b = K.box(st, 'banner think', 140, 84, 1000, null, '<span class="tag">فکر کنید</span>اگر دانه‌ها را از ارتفاع یکسانی رها کنیم، کدام‌یک دیرتر به زمین می‌رسد؟');
    b.style.fontSize = '24px';
    var area = K.svg(st, 60, 170, 1160, 450);
    S(area, 'rect', { x: 0, y: 0, width: 1160, height: 450, rx: 26, fill: '#eef7ff' });
    S(area, 'rect', { x: 0, y: 400, width: 1160, height: 50, fill: '#b9e3a3' });
    var sprout = S(area, 'text', { x: 1040, y: 404, 'font-size': 56, 'text-anchor': 'middle' }); sprout.textContent = '🌱';
    var wind = S(area, 'text', { x: 560, y: 120, 'font-size': 56 }); wind.textContent = '💨';
    var big = K.img(st, K.A('seed-wide.png'), 0, 0, 230, null, ''), thin = K.img(st, K.A('seed-thin.png'), 0, 0, 180, null, '');
    var lW = K.box(st, 'chip ok', 0, 0, 170, null, 'بال پهن‌تر'), lT = K.box(st, 'chip warn', 0, 0, 170, null, 'بال باریک‌تر');
    var late = K.box(st, 'chip ok', 0, 0, 200, null, '⏱ دیرتر می‌رسد');
    var ex1 = K.box(st, 'chip blue', 380, 196, 520, null, 'دانهٔ افرا هنگام افتادن، مانند فرفره می‌چرخد.');
    var ex2 = K.box(st, 'chip y', 300, 262, 680, null, 'بال پهن‌تر ← هوای بیشتری را کنار می‌زند ← آهسته‌تر پایین می‌آید');
    var ex3 = K.box(st, 'chip ok', 300, 520, 640, null, 'باد دانه را از درخت دور می‌کند تا درخت تازه‌ای جای دیگر رشد کند.');
    return function (t, C) {
      show(b, K.ap(t, C(0, .3)), -20);
      show(area, K.ap(t, C(1)), 0, .98);
      var T = C(3, .1), dW = 5.2, dT = 2.6, yA = 220, yB = 430;
      var pw = K.clamp((t - T) / dW), pt = K.clamp((t - T) / dT);
      var drift = K.ap(t, C(5, .2), 3.5);
      var xw = 820 + drift * 120, xt = 260;
      K.moveTo(big, xw, yA + (yB - yA) * pw - drift * 40); K.moveTo(thin, xt, yA + (yB - yA) * pt + 20);
      var spinW = pw > 0 && pw < 1 ? (t - T) * 6 : 0, spinT = pt > 0 && pt < 1 ? (t - T) * 9 : 0;
      show(big, K.ap(t, C(1, .2)), 0, .7, 'rotate(' + (Math.sin(spinW) * 30) + 'deg) scaleX(' + Math.cos(spinW).toFixed(2) + ')');
      show(thin, K.ap(t, C(1, .35)), 0, .7, 'rotate(' + (Math.sin(spinT) * 30) + 'deg) scaleX(' + Math.cos(spinT).toFixed(2) + ')');
      K.moveTo(lW, xw + 30, yA + (yB - yA) * pw - 56 - drift * 40); K.moveTo(lT, xt + 5, yA + (yB - yA) * pt - 40);
      var lab = K.ap(t, C(1, .6)) * (1 - K.ap(t, T - .3, .3));
      show(lW, lab); show(lT, lab);
      K.moveTo(late, xw + 15, yB - 70 - drift * 40); show(late, K.ap(t, T + dW, .4) * (1 - K.ap(t, C(5, .1), .3)), 0, .6);
      show(ex1, K.ap(t, C(4)), 10); show(ex2, K.ap(t, C(4, .45)), 10);
      show(ex3, K.ap(t, C(5)), 10);
      wind.style.opacity = K.ap(t, C(5, .1)); wind.setAttribute('x', 560 + drift * 200);
      sprout.style.opacity = K.ap(t, C(5, .7));
    };
  };

  /* ── s9 جمع‌بندی ── */
  SC.s9 = function (st, K) {
    var rows = [
      ['👀', 'مشاهده: فرفره‌ها با هم به زمین نمی‌رسند.'],
      ['❓', 'پرسش «چرا؟» و پیش‌بینی'],
      ['🧪', 'طراحی آزمایش: یک چیز تغییر می‌کند، یک چیز اندازه گرفته می‌شود، بقیه یکسان می‌مانند.'],
      ['🔁', 'تکرار آزمایش (۳ بار) برای اندازه‌گیری دقیق‌تر'],
      ['✅', 'نتیجه‌گیری']
    ].map(function (r, i) { return K.box(st, 'sum', 120, 86 + i * 84, 1040, null, '<b>' + FA(i + 1) + '</b><span>' + r[0] + ' ' + r[1] + '</span>'); });
    rows.forEach(function (e) { e.style.fontSize = '23px'; e.style.padding = '10px 20px'; });
    var bravo = K.box(st, 'bravo', 100, 512, 1080, null, 'آفرین! حالا شما هم یک دانشمند کوچک هستید.');
    bravo.style.fontSize = '38px';
    var quiz = K.box(st, 'chip y', 390, 572, 500, null, '🏆 آزمون پایانی را فراموش نکن!');
    return function (t, C) {
      rows.forEach(function (e, i) {
        show(e, K.ap(t, C(i + 1)), 20);
        e.classList.toggle('on', t >= C(i + 1) && t < C(i + 2));
      });
      show(bravo, K.ap(t, C(6)), 20, .8); show(quiz, K.ap(t, C(6, .6)), 10, .8);
    };
  };

  /* ═════════════════════════ بازی‌ها ═════════════════════════ */

  /* ۱) آزمایشگاه فرفره — آزمایش منصفانه، ۳ بار تکرار، نتیجه‌گیری */
  var MISSIONS = [
    { v: 'width', title: 'اثر پهنای بال', q: 'کدام فرفره دیرتر به زمین رسید؟', ans: 'wide', opts: [['wide', 'فرفره‌ای که بال پهن‌تری دارد'], ['narrow', 'فرفره‌ای که بال باریک‌تری دارد'], ['same', 'هر دو با هم']], why: 'بال پهن‌تر هوای بیشتری را کنار می‌زند؛ پس فرفره دیرتر به زمین می‌رسد.' },
    { v: 'len', title: 'اثر طول بال', q: 'کدام فرفره دیرتر به زمین رسید؟', ans: 'long', opts: [['long', 'فرفره‌ای که بال بلندتری دارد'], ['short', 'فرفره‌ای که بال کوتاه‌تری دارد'], ['same', 'هر دو با هم']], why: 'هر چه طول بال بیشتر باشد، فرفره دیرتر به زمین می‌رسد.' },
    { v: 'clips', title: 'اثر تعداد گیره‌ها', q: 'فرفره‌ای که گیرهٔ بیشتری دارد، چه شد؟', ans: 'sooner', opts: [['sooner', 'زودتر به زمین رسید'], ['later', 'دیرتر به زمین رسید'], ['same', 'فرقی نکرد']], why: 'گیرهٔ بیشتر فرفره را سنگین‌تر می‌کند؛ پس زودتر به زمین می‌رسد.' }
  ];
  var VAR = {
    width: { name: 'پهنای بال', vals: [['wide', 'پهن'], ['narrow', 'باریک']] },
    len: { name: 'طول بال', vals: [['long', 'بلند'], ['short', 'کوتاه']] },
    clips: { name: 'تعداد گیره', vals: [['1', 'یک گیره'], ['2', 'دو گیره']] },
    h: { name: 'ارتفاع رها کردن', vals: [['2', '۲ متر'], ['1', '۱ متر']] }
  };
  function fallTime(c) {
    var A = (c.width === 'wide' ? 3 : 2) * (c.len === 'long' ? 7 : 5), m = .5 + .5 * (+c.clips);
    var v = 3.666 * Math.sqrt(m / A); return (+c.h) / v;
  }
  function labGame(root, G) {
    var mi = 0, mistakes = 0, cfg, trials, asked;
    function reset() {
      cfg = [{ width: 'wide', len: 'long', clips: '1', h: '2' }, { width: 'wide', len: 'long', clips: '1', h: '2' }];
      trials = []; asked = false; render();
    }
    function diffVars() { return Object.keys(VAR).filter(function (k) { return cfg[0][k] !== cfg[1][k]; }); }
    function render() {
      var m = MISSIONS[mi];
      root.innerHTML = '<div class="ol-banner" style="display:block"><b>مأموریت ' + FA(mi + 1) + ' از ۳: ' + m.title + '</b><br>دو فرفره بساز که <b>فقط</b> «' + VAR[m.v].name + '» آن‌ها با هم فرق داشته باشد. بعد هر دو را <b>۳ بار</b> رها کن و زمان را ببین.</div>' +
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px">' + [0, 1].map(function (k) {
          return '<div class="ol-card" style="box-shadow:none;border:2px solid #dbe5f8"><div class="ol-h" style="font-size:18px">فرفرهٔ ' + FA(k + 1) + '</div>' + Object.keys(VAR).map(function (v) {
            return '<div style="margin:6px 0"><div class="ol-count" style="font-weight:800">' + VAR[v].name + '</div><div class="ol-sw" role="group" aria-label="' + VAR[v].name + ' فرفرهٔ ' + FA(k + 1) + '">' + VAR[v].vals.map(function (o) {
              return '<button type="button" data-k="' + k + '" data-v="' + v + '" data-o="' + o[0] + '" aria-pressed="' + (cfg[k][v] === o[0]) + '">' + o[1] + '</button>';
            }).join('') + '</div></div>';
          }).join('') + '</div>';
        }).join('') + '</div>' +
        '<svg viewBox="0 0 600 330" style="width:100%;max-height:340px;background:#eef6ff;border-radius:16px;margin-top:12px;display:block" role="img" aria-label="رها کردن دو فرفره"><rect x="0" y="292" width="600" height="38" fill="#d9c7a5"/><text x="300" y="320" text-anchor="middle" font-size="16" font-weight="800" fill="#6b4f2a">زمین</text><g id="labW"></g><text id="labT0" x="160" y="26" text-anchor="middle" font-size="22" font-weight="900" fill="#1f2a44"></text><text id="labT1" x="440" y="26" text-anchor="middle" font-size="22" font-weight="900" fill="#1f2a44"></text></svg>' +
        '<div class="ol-row" style="justify-content:center;margin-top:10px"><button type="button" class="ol-btn" id="labDrop">⬇ هر دو فرفره را رها کن</button><span class="ol-count" id="labN"></span></div>' +
        '<div class="ol-msg" id="labMsg" aria-live="polite"></div>' +
        '<div style="overflow-x:auto"><table style="margin:8px auto;border-collapse:collapse;font-weight:800;min-width:300px;text-align:center" id="labTbl"></table></div><div id="labQ"></div>';
      root.querySelectorAll('.ol-sw button').forEach(function (b) {
        b.onclick = function () {
          if (trials.length) { msg('no', 'وسط آزمایش نمی‌شود فرفره را عوض کرد! برای آزمایش تازه، «از اول» را بزن.'); return; }
          cfg[+b.dataset.k][b.dataset.v] = b.dataset.o;
          root.querySelectorAll('.ol-sw button[data-k="' + b.dataset.k + '"][data-v="' + b.dataset.v + '"]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
          drawW(0, 0);
        };
      });
      root.querySelector('#labDrop').onclick = drop;
      table(); drawW(0, 0);
    }
    var ws = null;
    function drawW(p0, p1, ang) {
      var g = root.querySelector('#labW'); g.innerHTML = '';
      ws = cfg.map(function (c, k) {
        var h = whirl(g, { w: c.width === 'wide' ? 30 : 18, L: c.len === 'long' ? 66 : 46, tail: 60, clips: +c.clips, col: k ? '#60a5fa' : '#f472b6' });
        var top = c.h === '2' ? 52 : 150, y = top + [p0, p1][k] * (238 - top);
        h.set(k ? 440 : 160, y, ang ? ang[k] : 0, .9); return h;
      });
    }
    function msg(c, s) { var m = root.querySelector('#labMsg'); m.className = 'ol-msg ' + c; m.textContent = s; }
    function table() {
      var tb = root.querySelector('#labTbl');
      tb.innerHTML = '<tr><th style="padding:6px 10px;background:#ffe7a8">آزمایش</th><th style="padding:6px 10px;background:#ffe7a8">فرفرهٔ ۱ (ثانیه)</th><th style="padding:6px 10px;background:#ffe7a8">فرفرهٔ ۲ (ثانیه)</th></tr>' +
        [0, 1, 2].map(function (i) { var r = trials[i]; return '<tr><td style="padding:6px 10px;border-top:2px solid #f1e3bd">(' + FA(i + 1) + ')</td><td style="border-top:2px solid #f1e3bd">' + (r ? fmt(r[0]) : '') + '</td><td style="border-top:2px solid #f1e3bd">' + (r ? fmt(r[1]) : '') + '</td></tr>'; }).join('');
      root.querySelector('#labN').textContent = 'بار ' + FA(Math.min(trials.length + 1, 3)) + ' از ۳';
    }
    var busy = false;
    function drop() {
      if (busy || asked) return;
      var m = MISSIONS[mi], d = diffVars();
      if (!trials.length) {
        if (d.length === 0) { mistakes++; msg('no', 'دو فرفره کاملاً مثل هم هستند! «' + VAR[m.v].name + '» را در یکی تغییر بده.'); G.answer({ id: m.v + ':fair', q: m.title + ': آزمایش منصفانه', ans: 'هیچ تفاوتی', correct: VAR[m.v].name, ok: false }); return; }
        var extra = d.filter(function (x) { return x !== m.v; });
        if (extra.length || d.indexOf(m.v) < 0) {
          mistakes++;
          msg('no', 'آزمایش منصفانه نیست: ' + extra.map(function (x) { return '«' + VAR[x].name + '»'; }).join(' و ') + (extra.length ? ' هم فرق دارد. ' : '') + 'فقط «' + VAR[m.v].name + '» باید فرق داشته باشد؛ بقیه یکسان بماند.');
          G.answer({ id: m.v + ':fair', q: m.title + ': آزمایش منصفانه', ans: d.map(function (x) { return VAR[x].name; }).join('، '), correct: VAR[m.v].name, ok: false });
          return;
        }
        G.answer({ id: m.v + ':fair', q: m.title + ': آزمایش منصفانه', ans: VAR[m.v].name, correct: VAR[m.v].name, ok: true });
      }
      var tt = cfg.map(function (c) { return Math.round((fallTime(c) * (1 + (Math.random() - .5) * .08)) * 10) / 10; });
      busy = true; msg('', 'رها شد…');
      var t0 = performance.now(), T = Math.max(tt[0], tt[1]);
      var anim = !G.reduced();
      (function step(now) {
        var s = anim ? (now - t0) / 1000 : T;
        var p = [Math.min(1, s / tt[0]), Math.min(1, s / tt[1])];
        drawW(p[0], p[1], [p[0] < 1 ? s * 9 : 0, p[1] < 1 ? s * 9 : 0]);
        root.querySelector('#labT0').textContent = '⏱ ' + fmt(Math.min(s, tt[0]));
        root.querySelector('#labT1').textContent = '⏱ ' + fmt(Math.min(s, tt[1]));
        if (s < T) { requestAnimationFrame(step); return; }
        busy = false; trials.push(tt); table();
        if (trials.length < 3) msg('ok', 'زمان‌ها در جدول نوشته شد. دوباره رها کن (بار ' + FA(trials.length + 1) + ').');
        else ask();
      })(t0);
    }
    function ask() {
      var m = MISSIONS[mi]; asked = true;
      var dVal = cfg[0][m.v] === cfg[1][m.v] ? null : cfg;
      msg('ok', '۳ بار اندازه گرفتی. حالا نتیجه بگیر:');
      var qb = root.querySelector('#labQ'), tries = 0;
      qb.innerHTML = '<div class="ol-q" style="font-size:19px">' + m.q + '</div><div class="ol-opts"></div>';
      m.opts.forEach(function (o) {
        var b = G.el('button', 'ol-opt', qb.querySelector('.ol-opts'), G.esc(o[1])); b.type = 'button';
        b.onclick = function () {
          if (b.classList.contains('ok') || b.classList.contains('no')) return;
          var ok = o[0] === m.ans;
          G.answer({ id: m.v + ':result', q: m.title + ': ' + m.q, ans: o[1], correct: m.opts.filter(function (x) { return x[0] === m.ans; })[0][1], ok: ok, attempts: tries + 1 });
          if (!ok) { tries++; mistakes++; b.classList.add('no'); msg('no', 'به جدول نگاه کن: عددهای کدام ستون بزرگ‌تر است؟'); return; }
          b.classList.add('ok'); msg('ok', 'درست است! ' + m.why);
          var nx = G.el('div', 'ol-center', qb); nx.style.marginTop = '10px';
          var bt = G.el('button', 'ol-btn green', nx, mi < 2 ? 'مأموریت بعد ←' : 'پایان آزمایش‌ها 🏁'); bt.type = 'button';
          bt.onclick = function () { if (mi < 2) { mi++; reset(); } else finish(); };
        };
      });
      void dVal;
    }
    function finish() {
      G.done(G.starsFor(mistakes), 3, 3);
      root.innerHTML = '<div class="ol-center"><div style="font-size:54px">🏁</div><p class="ol-q">هر سه آزمایش را مثل یک دانشمند انجام دادی!</p><p class="ol-p">بال پهن‌تر ← دیرتر · بال بلندتر ← دیرتر · گیرهٔ بیشتر ← زودتر</p><button type="button" class="ol-btn ghost" id="labAgain">دوباره از مأموریت ۱</button></div>';
      root.querySelector('#labAgain').onclick = function () { mi = 0; mistakes = 0; reset(); };
    }
    reset();
  }

  /* ۲) باید یا نباید؟ (صفحهٔ ۲ و ۵) */
  var SORT_WHY = {
    c: 'این همان چیزی است که می‌خواهیم اثرش را بفهمیم؛ پس در آزمایش فقط همین یکی را تغییر می‌دهیم.',
    m: 'این نتیجهٔ آزمایش است؛ آن را اندازه می‌گیریم تا ببینیم تغییر ما چه اثری داشت.',
    k: 'اگر این هم تغییر کند، دیگر نمی‌فهمیم کدام‌یک روی نتیجه اثر گذاشت؛ پس آن را ثابت نگه می‌داریم.'
  };
  function sortRounds(root, G) {
    var R = [
      { name: 'آزمایش ۱: پهنای بال (صفحهٔ ۲)', items: [['پهنای بال فرفره', 'c'], ['زمان رسیدن فرفره به زمین', 'm'], ['ارتفاعی که از آن فرفره‌ها را رها می‌کنیم', 'k'], ['جرم و جنس کاغذ', 'k'], ['طول دم فرفره', 'k'], ['طول بال فرفره', 'k']] },
      { name: 'آزمایش ۲: طول بال (صفحهٔ ۵)', items: [['طول بال فرفره', 'c'], ['زمان رسیدن فرفره به زمین', 'm'], ['ارتفاعی که از آن فرفره‌ها را رها می‌کنیم', 'k'], ['جرم و جنس کاغذ', 'k'], ['پهنای بال فرفره', 'k'], ['طول دم فرفره', 'k'], ['تعداد گیره‌ها', 'k']] }
    ];
    var ri = 0, total = 0;
    function run() {
      var r = R[ri];
      root.innerHTML = '<div class="ol-banner"><b>' + r.name + '</b><span class="ol-count">مرحلهٔ ' + FA(ri + 1) + ' از ۲</span></div><div data-g></div>';
      G.sort(root.querySelector('[data-g]'), {
        q: r.name,
        bins: [{ k: 'c', title: 'باید تغییر داد' }, { k: 'm', title: 'باید اندازه گرفت' }, { k: 'k', title: 'نباید تغییر داد' }],
        items: r.items.map(function (x) { return { t: x[0], k: x[1], why: SORT_WHY[x[1]], hint: x[1] === 'k' ? 'نه؛ اگر این را هم تغییر دهیم، نمی‌فهمیم کدام‌یک اثر داشت.' : 'نه، دوباره فکر کن: در این آزمایش دنبال اثر چه چیزی هستیم؟' }; }),
        onDone: function (mis) {
          total += mis;
          if (ri === 0) {
            var nx = G.el('div', 'ol-center', root); nx.style.marginTop = '10px';
            var b = G.el('button', 'ol-btn green', nx, 'مرحلهٔ ۲: طول بال ←'); b.type = 'button'; b.onclick = function () { ri = 1; run(); };
          } else { G.done(G.starsFor(total), 2, 2); ri = 0; total = 0; var nx2 = G.el('div', 'ol-center', root); var b2 = G.el('button', 'ol-btn ghost', nx2, 'دوباره از مرحلهٔ ۱'); b2.type = 'button'; b2.onclick = run; }
        }
      });
    }
    run();
  }

  /* ۳) ساختن فرفره — ترتیب مراحل (صفحهٔ ۳) */
  function buildGame(root, G) {
    G.order(root, {
      q: 'ترتیب ساختن فرفره',
      steps: [
        'یک تکه کاغذ مستطیل‌شکل به طول ۱۶ و عرض ۶ سانتی‌متر برمی‌داریم.',
        'مانند شکل، کاغذ را به قسمت‌های نشان داده شده تقسیم می‌کنیم.',
        'بخش‌هایی را که با خط پیوسته نشان داده شده‌اند، می‌بُریم.',
        'از محل نقطه‌چین‌ها، مانند شکل تا می‌زنیم.',
        'به انتهای دم فرفره، یک گیرهٔ فلزی وصل می‌کنیم.'
      ],
      doneText: 'فرفره آماده است! برای فرفرهٔ دوم با بال باریک‌تر، تکه‌های بریده را دور نریز و با گیره به فرفره بچسبان تا جرم دو فرفره یکسان بماند.'
    });
  }

  /* ۴) نتیجهٔ کاوش — جای خالی (صفحهٔ ۴، ۵ و ۶) */
  function blanksGame(root, G) {
    G.blanks(root, {
      q: 'نتیجهٔ کاوش',
      text: 'نتیجهٔ کاوش: فرفره‌ای که بال پهن‌تری دارد، [[دیرتر]] به سطح زمین می‌رسد؛ بنابراین، هر چه بال فرفره [[پهن‌تر]] باشد، زمان رسیدن آن به سطح زمین [[بیشتر]] می‌شود. فرفره‌ای که بال بلندتری دارد، [[دیرتر]] به زمین می‌رسد. اگر تعداد گیره‌ها را بیشتر کنیم، فرفره [[زودتر]] به زمین می‌رسد. از دو دانهٔ افرا، دانه‌ای که بال [[پهن‌تر]]ی دارد دیرتر به زمین می‌رسد.',
      extra: ['باریک‌تر', 'کمتر', 'کوتاه‌تر']
    });
  }

  OLOOM.lesson({
    scenes: SC,
    games: [
      { id: 'lab', tab: '🧪 آزمایشگاه فرفره', title: 'آزمایشگاه فرفره', intro: 'مثل گروه مبین آزمایش کن: دو فرفره بساز، از ارتفاع رها کن، زمان را سه بار اندازه بگیر و نتیجه بگیر. یادت باشد در آزمایش منصفانه فقط <b>یک چیز</b> تغییر می‌کند.', mount: labGame },
      { id: 'sort', tab: '🗂 باید یا نباید؟', title: 'باید یا نباید؟', intro: 'هر کارت را بکش و در جعبهٔ درست بینداز؛ یا اول روی کارت و بعد روی جعبه بزن.', mount: sortRounds },
      { id: 'build', tab: '✂ فرفره بسازیم', title: 'فرفره بسازیم', intro: 'مراحل ساختن فرفره را به ترتیب درست انتخاب کن.', mount: buildGame },
      { id: 'blanks', tab: '🧩 نتیجهٔ کاوش', title: 'نتیجهٔ کاوش', intro: 'جاهای خالی را با کلمهٔ درست کامل کن.', mount: blanksGame }
    ]
  });
})();
