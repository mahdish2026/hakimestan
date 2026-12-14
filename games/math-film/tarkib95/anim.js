/*!
 * math-film/tarkib95/anim.js — پویانمایی «درصدها، جلسهٔ دوم» (فعالیت‌های ص۹۵ و ص۹۶ + کار در کلاس ص۹۶)
 * ابزارها: ../../anim-kit.js (اِengine همان قرارداد miliard: ANIMS → A.<an>)
 * قاعده: هیچ چیز یکهو نه. ایدهٔ محوری همهٔ صحنه‌ها «صد تکه» است:
 * شبکهٔ ۱۰×۱۰ دانه‌دانه پر می‌شود؛ سهم‌ها با رنگ از شبکه بیرون می‌آیند؛
 * هر محاسبه با چیپ‌های پله‌پله هم‌گام با گفتار نوشته می‌شود؛ چک‌ها با تیک سبز بسته می‌شوند.
 */
MATHFILM.anims(function (K) {
  'use strict';
  var C = K.C, g = K.g, S = K.S, T = K.T, at = K.at, op = K.op, pop = K.pop, cl = K.cl, eio = K.eio, eo = K.eo, lerp = K.lerp;
  var A = {};
  var TB = K.tools(), Wf = TB.Wf, ch = TB.ch, lab = TB.lab, qs = TB.qs;
  var GOLD = '#ffd43b', BLUE = '#1c7ed6', ORA = '#f76707', GRN = '#2b8a3e', PNK = '#e64980', PUR = '#7048e8', RED = '#e03131', INK = '#343a40', TEAL = '#0ca678', SKY = '#1098ad';
  /* بستهٔ درایوی: اگر MF_ASSETS (داده‌های base64 درون‌بسته) باشد، تصویر کتاب از همان جا می‌آید؛ در سایت بی‌اثر است */
  function artSrc(u) { if (!u) return u; try { var k = u.split('/').slice(-2).join('/'); if (typeof window !== 'undefined' && window.MF_ASSETS && window.MF_ASSETS[k]) return window.MF_ASSETS[k]; } catch (e) {} return u; }

  /* ───── هندسهٔ مشترک ───── */
  function Wm(cx) { var W = Wf(cx), m = {}; return function (i, n, off) { var k = i + '|' + n + '|' + (off || 0); if (!(k in m)) m[k] = W(i, n, off); return m[k]; }; }
  function PPf(P, W) { return function (i, n, d, off, dl) { return P(i, typeof n === 'string' ? W(i, n, off) : (n || 0), d, dl); }; }
  function pc(sv, p, s, col, bg, sz) { return lab(sv, p, s, { size: sz || 17, bg: bg || '#fff', fill: col || INK, stroke: col || '#ced4da' }); }
  function pcoT(e, x, y, a) { at(e, x, y); op(e, cl(a)); }
  function chipAt(el, x, y, a) { pop(el, x, y, cl(a)); }
  function tick(p, s) { return K.check(p, s || .9); }
  function txtE(p, s, col, size) { var e = T(p, 0, 0, s, { size: size || 17, w: 900, fill: col || INK, stroke: '#fff', sw: 4 }); op(e, 0); return e; }
  function arrow(p, col) { var e = S(p, 'path', { d: 'M-9 -7 L0 0 L-9 7', fill: 'none', stroke: col, 'stroke-width': 5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }); op(e, 0); return e; }
  /* شبکهٔ ۱۰×۱۰ مربع‌های مساوی = مدل صدتایی؛ fill: لیست خانه‌ها را با تأخیر رنگ می‌کند */
  function grid10(sv, p, x0, y0, cs, o) {
    o = o || {}; var c = g(sv, null); if (p) p.appendChild(c); else sv.appendChild(c);
    var cells = [];
    for (var r = 0; r < 10; r++) for (var q = 0; q < 10; q++) {
      var e = K.rr(c, x0 + q * cs, y0 + r * cs, cs - 2.5, cs - 2.5, 2.5, o.bg || '#fff', o.st || '#adb5bd', 1.2); op(e, 0); cells.push(e);
    }
    var W = 10 * cs, H = 10 * cs;
    var tag = o.tag ? lab(c, c, o.tag, { size: 13, bg: o.tagBg || '#e7f5ff', fill: o.tagFill || '#1864ab', stroke: 'none' }) : null;
    return { g: c, cells: cells, w: W, h: H, cx: x0 + W / 2, top: y0,
      show: function (a, step) { if (a <= 0) { op(c, 0); return; } op(c, 1); step = step || .05; cells.forEach(function (e, i) { op(e, cl(a * 22 - i * step)); }); if (tag) pop(tag, x0 + W / 2, y0 + H + 16, cl(a * 3 - .5)); },
      fill: function (list, col, a, step, keep) { list.forEach(function (idx, k) { var e = cells[idx]; if (!keep) e.setAttribute('fill', col); e.setAttribute('stroke', col); op(e, cl(a * (list.length * (step || .09)) - k * (step || .09))); }); } };
  }
  /* شبکهٔ سکه‌ای (۱۰۰ تکهٔ تومان) */
  function coins100(sv, p, x0, y0, r) {
    var c = g(sv); var cs = r * 2 + 1, cells = [];
    for (var ri = 0; ri < 10; ri++) for (var q = 0; q < 10; q++) {
      var e = g(c); S(e, 'circle', { cx: 0, cy: 0, r: r, fill: '#ffe066', stroke: '#e67700', 'stroke-width': 1.5 });
      S(e, 'text', { x: 0, y: r * .45, 'text-anchor': 'middle', 'font-size': r * 1.05, fill: '#87510d', 'font-weight': 700 }).textContent = '۱';
      at(e, x0 + q * cs + r + 2, y0 + ri * cs + r + 2); op(e, 0); cells.push(e);
    }
    return { g: c, cells: cells, cx: x0 + 10 * cs / 2, cy: y0 + 10 * cs / 2,
      show: function (a) { if (a <= 0) { op(c, 0); return; } op(c, 1); cells.forEach(function (e, i) { pop(e, x0 + (i % 10) * cs + r + 2, y0 + Math.floor(i / 10) * cs + r + 2, cl(a * 20 - i * .05), .9); }); },
      fly: function (list, a) { list.forEach(function (idx, k) { var e = cells[idx], u = cl(a * 14 - k * 1); if (u <= 0) { op(e, 0); return; } op(e, u); var f = eo(cl(u)); at(e, x0 + (idx % 10) * cs + r + 2, y0 + Math.floor(idx / 10) * cs + r + 2 - f * 55, 1, f * 120); e.setAttribute('opacity', (u * .85).toFixed(2)); }); } };
  }
  /* نوار درصد عمودی/افقی سه‌بخشی */
  function bar3(sv, p, x0, y, w, h, parts) {
    var c = g(sv); p.appendChild(c); var segs = [], tot = 0;
    parts.forEach(function (q) { tot += q[0]; });
    var xx = x0;
    parts.forEach(function (q, i) { var sw = w * q[0] / tot; var e = K.rr(c, 0, 0, sw - 3, h, 6, q[2], 'none'); at(e, xx + sw / 2 - (sw - 3) / 2, y); op(e, 0); segs.push({ e: e, x: xx + sw / 2, w: sw }); xx += sw; });
    var frame = K.rr(c, x0 - 3, y - 3, w + 6, h + 6, 8, 'none', '#adb5bd', 2); op(frame, 0);
    return { g: c, segs: segs, show: function (a) { if (a <= 0) { op(c, 0); return; } op(c, 1); op(frame, cl(a * 2)); segs.forEach(function (s2, i) { op(s2.e, cl(a * 3 - .3 - i * .4)); }); } };
  }
  /* قلب ۲۴ خانه‌ای روی شبکهٔ ۱۰×۱۰ (ردیف‌ها از بالا) */
  var HEART = [[1, 2, 7, 8], [0, 3, 6, 9], [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], [2, 3, 4, 5, 6, 7]];
  function heartIdx() { var o = []; HEART.forEach(function (rw, r) { rw.forEach(function (q) { o.push(r * 10 + q); }); }); return o; }
  /* بطری شیر */
  function bottle(sv, p, x, y, s) {
    var c = g(sv); p.appendChild(c);
    K.rr(c, -6, -46, 12, 14, 3, '#74c0fc', '#1864ab', 2);           /* درپوش */
    K.rr(c, -10, -34, 20, 12, 3, '#a5d8ff', '#1864ab', 2);          /* گردن */
    K.rr(c, -26, -24, 52, 78, 12, '#e7f5ff', '#1864ab', 2.5);       /* بدنه */
    K.rr(c, -18, -6, 36, 34, 5, '#fff', '#1864ab', 1.5);
    T(c, 0, 6, 'شیر', { size: 14, fill: '#1864ab', w: 900, raw: true });
    T(c, 0, 20, '۳٪', { size: 15, fill: RED, w: 900, raw: true });
    var wv = g(c);
    for (var i = 0; i < 3; i++) S(wv, 'path', { d: 'M' + (-18 + i * 18) + ' -26 q4 -7 8 0 q4 7 8 0', fill: 'none', stroke: '#4dabf7', 'stroke-width': 2.5, 'stroke-linecap': 'round' });
    op(c, 0); if (s) at(c, 0, 0, s);
    return c;
  }
  /* قلّک خوک */
  function piggy(sv, p, x, y, s) {
    var c = g(sv); p.appendChild(c);
    S(c, 'ellipse', { cx: 0, cy: 0, rx: 34, ry: 24, fill: '#ffc9c9', stroke: '#e03131', 'stroke-width': 2.5 });
    S(c, 'circle', { cx: 26, cy: -6, r: 11, fill: '#ffc9c9', stroke: '#e03131', 'stroke-width': 2.5 });
    S(c, 'ellipse', { cx: 37, cy: -4, rx: 5, ry: 4, fill: '#ffa8a8', stroke: '#e03131', 'stroke-width': 1.5 });
    S(c, 'circle', { cx: 28, cy: -9, r: 1.8, fill: INK });
    K.rr(c, -10, -26, 14, 4, 2, '#e03131', 'none');
    S(c, 'circle', { cx: -14, cy: 24, r: 5, fill: '#fab005', stroke: '#e67700', 'stroke-width': 1.5 });
    S(c, 'circle', { cx: 10, cy: 24, r: 5, fill: '#fab005', stroke: '#e67700', 'stroke-width': 1.5 });
    op(c, 0); if (s) at(c, 0, 0, s);
    return c;
  }
  /* پالایشگاه کوچک */
  function refinery(sv, p, x, y, s) {
    var c = g(sv); p.appendChild(c);
    K.rr(c, -52, 14, 104, 22, 4, '#ced4da', '#868e96', 2);
    K.rr(c, -40, -18, 14, 34, 3, '#adb5bd', '#868e96', 2);
    K.rr(c, -16, -34, 14, 50, 3, '#adb5bd', '#868e96', 2);
    K.rr(c, 10, -12, 14, 28, 3, '#adb5bd', '#868e96', 2);
    S(c, 'circle', { cx: 34, cy: 4, r: 13, fill: '#fff', stroke: '#868e96', 'stroke-width': 2 });
    S(c, 'circle', { cx: 52, cy: 10, r: 9, fill: '#fff', stroke: '#868e96', 'stroke-width': 2 });
    var sm = g(c);
    for (var i = 0; i < 3; i++) S(sm, 'circle', { cx: -9 + i * 13, cy: -42 - i * 4, r: 5 + i * 2.2, fill: '#dee2e6', opacity: .8 - i * .15 });
    S(c, 'path', { d: 'M-6 0 L-2 6 L6 -8', fill: 'none', stroke: GRN, 'stroke-width': 0 });   /* رزرو */
    op(c, 0); if (s) at(c, 0, 0, s);
    return c;
  }
  /* قلم به‌دست برای «تو بکِش» */
  function pencil(sv, p, x, y, s) {
    var c = g(sv); p.appendChild(c);
    K.rr(c, -3, -26, 6, 40, 2, '#fab005', '#e67700', 1.5);
    S(c, 'path', { d: 'M-3 14 L0 24 L3 14 Z', fill: '#ffe8cc', stroke: '#e67700', 'stroke-width': 1.5 });
    S(c, 'path', { d: 'M-1.2 19.5 L0 24 L1.2 19.5 Z', fill: INK });
    K.rr(c, -3, -30, 6, 6, 2, '#ffc9c9', '#e03131', 1.5);
    op(c, 0); if (s) at(c, 0, 0, s);
    return c;
  }

  /* ───────── s00: شروع فیلم ───────── */
  A.intro = function (sv, cx) {
    var W = Wm(cx), bd = K.board(sv);
    var rib = g(sv); K.rr(rib, -230, -44, 460, 88, 44, C.teal); T(rib, 0, 2, 'درصدها — جلسهٔ دوم', { size: 30, fill: '#fff', w: 900 });
    var chp = g(sv); K.rr(chp, -270, -22, 540, 44, 22, GOLD); T(chp, 0, 1, 'ریاضی پنجم · فصل ۳: نسبت، تناسب و درصد · صفحه‌های ۹۵ و ۹۶', { size: 19, fill: '#5c3d00', w: 900 });
    var cards = [];
    [['درصد = از هر صد تا', '#b2f2bb'], ['۱٪ = یک‌صدم؛ ۱ از ۱۰۰', '#a5d8ff'], ['کل ÷ ۱۰۰ × تعدادِ درصد', '#ffec99']].forEach(function (q, i) {
      var c = g(sv); K.rr(c, -125, -26, 250, 52, 14, q[1], '#e8590c', 2); T(c, 0, 2, q[0], { size: 17, w: 900, fill: INK, raw: true }); op(c, 0); cards.push(c);
    });
    var note = K.card(sv, sv, 380, 120, { fill: '#fff', stroke: C.teal });
    T(note, 0, -24, 'اول خودت فکر کن', { size: 26, w: 900, raw: true }); T(note, 0, 26, 'جوابت را بنویس؛ بعد ادامه را بزن', { size: 18, w: 900, fill: INK, raw: true });
    return function (t, P, x) {
      var p = PPf(P, W); bd.set(x.clk);
      pop(rib, 380, 165, p(0, .05, .8));
      pop(chp, 380, 235, p(0, 'خوش اومدید', .8, .1));
      cards.forEach(function (c, i) { pop(c, 160 + i * 220, 305, p(1, 'یادگاری', .7) * (i === 0 ? cl(p(1, 'یکی:', .55)) : i === 1 ? cl(p(1, 'دوی:', .55)) : cl(p(1, 'سه‌می:', .55)))); });
      pop(note, 280, 465, p(2, 'قاعدهٔ همیشگی', .7));
    };
  };

  /* ───────── s01: ص۹۵ بند ۲ — شیر ۳٪ ───────── */
  A.milk = function (sv, cx) {
    var W = Wm(cx), bd = K.board(sv), art = K.art(sv, artSrc(cx.art), { book: 1, small: { x: 14, y: 424, w: 150 } });
    var btl = bottle(sv, sv, 0, 0); at(btl, 130, 210);
    var gr = grid10(sv, sv, 545, 150, 17, { tag: '۱۰۰ گرم شیر' });
    var rows = [];
    [['۱۰۰ گرم', '۳ گرم چربی', '#fff5f5', RED], ['۱۰۰ کیلوگرم', '۳ کیلوگرم', '#fff4e6', ORA], ['۱۰۰ لیتر', '۳ لیتر', '#e3fafc', SKY]].forEach(function (q) {
      var c = g(sv); K.rr(c, -120, -24, 240, 48, 12, q[2], q[3], 2); T(c, -52, 2, q[0], { size: 16, w: 900, fill: INK, raw: true }); T(c, 62, 2, q[1], { size: 16, w: 900, fill: q[3], raw: true });
      var ah = arrow(c, q[3]); at(ah, 10, 2); op(c, 0); rows.push({ c: c, ah: ah });
    });
    var why = pc(sv, sv, 'درصد همیشه از هر صد تا حرف می‌زنه', TEAL, '#ebfbee', 15);
    var card = K.card(sv, sv, 340, 96, { fill: '#fff', stroke: BLUE });
    T(card, 0, -26, 'بطری ۱ لیتری = ۱٬۰۰۰ گرم', { size: 19, w: 900, fill: '#1864ab', raw: true });
    T(card, 0, 24, '۳٪ × ۱٬۰۰۰ = ۳۰ گرم چربی', { size: 21, w: 900, fill: INK, raw: true });
    var ck = tick(sv, 1);
    return function (t, P, x) {
      var p = PPf(P, W); bd.set(x.clk); art.set(0, t);
      pop(btl, 130, 210, p(0, 'کتاب می‌گه', .7));
      gr.show(p(0, 'گروه صدتایی', .7), .05);
      [2, 12, 22].forEach(function (idx, k) { gr.fill([idx], RED, p(0, 'سه گرمش چربه', .8), .5, false); });
      p(0, 'سه تا تکه‌ش چربه', .5);
      rows[0].c && op(rows[0].c, cl(p(1, 'قانون برای هر واحدی', .6) * 2 - 1)); rows.forEach(function (r2, i) {
        var a = i === 0 ? p(1, 'قانون برای هر واحدی', .6) : i === 1 ? p(1, 'صد کیلوگرم شیر، سه کیلوگرم', .6) : p(1, 'صد لیتر شیر هم سه لیتر', .6);
        pop(r2.c, 210, 330 + i * 56, cl(a)); op(r2.ah, cl(a * 2 - .6));
      });
      pcoT(why, 545 + gr.w / 2, 150 + gr.h + 48, p(1, 'درصد همیشه از هر صد تا', .7));
      pop(card, 380, 240, p(2, 'یک‌لیتری', .7)); chipAt(ck, 545, 240, p(2, 'سه درصدِ هزار می‌شه سی', .8));
    };
  };

  /* ───────── s02: ص۹۵ بند ۳ — تخفیف ۱۰٪ ───────── */
  A.disc = function (sv, cx) {
    var W = Wm(cx), bd = K.board(sv), art = K.art(sv, artSrc(cx.art), { book: 1, small: { x: 14, y: 424, w: 150 } });
    var cn = coins100(sv, sv, 530, 140, 9);
    var badge = ch(sv, sv, '۱۰٪ تخفیف', { size: 24, bg: '#fff3bf', fill: '#87510d', stroke: 'none' });
    var left = pc(sv, sv, '۹۰ تکه می‌مونه؛ فقط نود تکه رو می‌دی', GRN, '#ebfbee', 16);
    var c1 = ch(sv, sv, '۱۰۰٬۰۰۰ ÷ ۱۰۰ = ۱٬۰۰۰', { size: 22, bg: '#e7f5ff', fill: '#1864ab', stroke: 'none' });
    var c2 = ch(sv, sv, '۱۰ × ۱٬۰۰۰ = ۱۰٬۰۰۰ تومان تخفیف', { size: 21, bg: '#fff9db', fill: '#87510d', stroke: 'none' });
    var big = ch(sv, sv, '۱۰۰٬۰۰۰ − ۱۰٬۰۰۰ = ۹۰٬۰۰۰ تومان', { size: 25, bg: GOLD, fill: '#5c3d00', stroke: 'none' });
    var ck = tick(sv, 1.2);
    return function (t, P, x) {
      var p = PPf(P, W); bd.set(x.clk); art.set(0, t);
      cn.show(p(0, 'صد تکه می‌کنه', .7));
      chipAt(badge, 170, 160, p(0, 'تخفیف ۱۰٪ یعنی', .7));
      cn.fly([9, 19, 29, 39, 49, 59, 69, 79, 89, 99], p(0, 'ده تکه رو کم می‌کنه', .7));
      pcoT(left, 170, 225, p(0, 'نود تُکِه رو می‌دی', .7));
      chipAt(c1, 380, 310, p(1, 'تقسیم بر صد می‌شه هزار', .7));
      chipAt(c2, 380, 368, p(1, 'ده ضربدر هزار', .8));
      chipAt(big, 380, 430, p(2, 'منهای ده هزار تخفیف', .8));
      chipAt(ck, 620, 430, p(2, 'می‌شه نود هزار تومان', .8));
    };
  };

  /* ───────── s03: فعالیت ۱ ص۹۵ — استان، جنگل و کشاورزی ───────── */
  A.map100 = function (sv, cx) {
    var W = Wm(cx), bd = K.board(sv), art = K.art(sv, artSrc(cx.art), { book: 1, small: { x: 14, y: 424, w: 150 } });
    var map = g(sv);
    S(map, 'path', { d: 'M-70 -35 Q-30 -60 30 -48 Q75 -40 70 5 Q66 42 15 50 Q-45 58 -68 25 Q-80 -5 -70 -35 Z', fill: '#d3f9d8', stroke: '#2b8a3e', 'stroke-width': 3 });
    op(map, 0);
    var msz = ch(sv, sv, '۵۰٬۰۰۰ کیلومتر مربّع', { size: 19, bg: '#fff', fill: INK, stroke: '#adb5bd' });
    var lg1 = lab(sv, sv, '۱۶٪ جنگل', { size: 16, bg: '#ebfbee', fill: GRN, stroke: 'none' });
    var lg2 = lab(sv, sv, '۳۲٪ کشاورزی', { size: 16, bg: '#fff4e6', fill: ORA, stroke: 'none' });
    var gr = grid10(sv, sv, 520, 130, 19, { tag: '۱۰۰ تکهٔ استان؛ هر تکه = ۵۰۰' });
    var c1 = ch(sv, sv, '۵۰٬۰۰۰ ÷ ۱۰۰ = ۵۰۰', { size: 21, bg: '#e7f5ff', fill: '#1864ab', stroke: 'none' });
    var c2 = ch(sv, sv, '۱۶ × ۵۰۰ = ۸٬۰۰۰ جنگل', { size: 20, bg: '#ebfbee', fill: GRN, stroke: 'none' });
    var c3 = ch(sv, sv, '۳۲ × ۵۰۰ = ۱۶٬۰۰۰ کشاورزی', { size: 20, bg: '#fff4e6', fill: ORA, stroke: 'none' });
    var dbl = pc(sv, sv, '۳۲٪ دقیقاً دو برابرِ ۱۶٪ است', SKY, '#e3fafc', 15);
    var ok = ch(sv, sv, '۱۶ + ۳۲ + ۵۲ = ۱۰۰', { size: 19, bg: GOLD, fill: '#5c3d00', stroke: 'none' });
    var gIdx = []; for (var i = 0; i < 16; i++) gIdx.push([2 + Math.floor(i / 10), i % 10]);
    var oIdx = []; for (var j = 0; j < 32; j++) oIdx.push([5 + Math.floor(j / 10), j % 10]);
    function idx(r, q) { return r * 10 + q; }
    var gl = [], ol = [];
    for (var r2 = 2; r2 < 4; r2++) for (var q2 = 0; q2 < 10 && gl.length < 16; q2++) gl.push(idx(r2, q2));
    for (var r3 = 5; r3 < 8 && ol.length < 32; r3++) for (var q3 = 0; q3 < 10 && ol.length < 32; q3++) ol.push(idx(r3, q3));
    return function (t, P, x) {
      var p = PPf(P, W); bd.set(x.clk); art.set(0, t);
      pop(map, 190, 200, p(0, 'مساحت یکی از', .7));
      chipAt(msz, 190, 285, p(0, 'پنجاه هزار کیلومتر مربّعه', .7));
      chipAt(lg1, 120, 350, p(0, 'جنگله', .6)); chipAt(lg2, 265, 350, p(0, 'کشاورزیه', .6, .15));
      gr.show(p(1, 'صد تا تکهٔ مساوی', .7), .04);
      chipAt(c1, 240, 410, p(1, 'تقسیم بر صد می‌شه پانصد', .7));
      gr.fill(gl, GRN, p(1, 'شونزده تا تکه', .8), .07);
      chipAt(c2, 240, 460, p(1, 'شونزده ضربدر پانصد', .8));
      gr.fill(ol, ORA, p(2, 'سی‌ودو تا تکه', .8), .045);
      chipAt(c3, 240, 510, p(2, 'سی‌ودو ضربدر پانصد', .8));
      pcoT(dbl, 610, 385, p(2, 'دو برابرِ شونزده درصده', .7));
      chipAt(ok, 610, 440, p(2, 'دو تا راه، یک جواب', .8));
    };
  };

  /* ───────── s04: فعالیت ۲ ص۹۵ — پول مریم ───────── */
  A.mar = function (sv, cx) {
    var W = Wm(cx), bd = K.board(sv), art = K.art(sv, artSrc(cx.art), { book: 1, small: { x: 14, y: 424, w: 150 } });
    var bar = bar3(sv, sv, 130, 150, 500, 44, [[60, 'خیریه', GRN], [10, 'قلّک', BLUE], [30, 'باقی', GOLD]]);
    var l1 = lab(sv, sv, 'خیریه ۶۰٪', { size: 16, bg: '#ebfbee', fill: GRN, stroke: 'none' });
    var l2 = lab(sv, sv, 'قلّک ۱۰٪', { size: 16, bg: '#e7f5ff', fill: BLUE, stroke: 'none' });
    var l3 = lab(sv, sv, 'باقی ۳۰٪', { size: 16, bg: '#fff9db', fill: '#87510d', stroke: 'none' });
    var c0 = ch(sv, sv, '۵۰۰٬۰۰۰ ÷ ۱۰۰ = ۵٬۰۰۰', { size: 21, bg: '#e7f5ff', fill: '#1864ab', stroke: 'none' });
    var c1 = ch(sv, sv, '۶۰ × ۵٬۰۰۰ = ۳۰۰٬۰۰۰ ریال', { size: 20, bg: '#ebfbee', fill: GRN, stroke: 'none' });
    var c2 = ch(sv, sv, '۱۰ × ۵٬۰۰۰ = ۵۰٬۰۰۰ ریال', { size: 20, bg: '#e7f5ff', fill: BLUE, stroke: 'none' });
    var c3 = ch(sv, sv, '۱۰۰ − ۶۰ − ۱۰ = ۳۰٪', { size: 20, bg: '#fff9db', fill: '#87510d', stroke: 'none' });
    var c4 = ch(sv, sv, '۳۰ × ۵٬۰۰۰ = ۱۵۰٬۰۰۰ ریال', { size: 20, bg: '#fff9db', fill: '#87510d', stroke: 'none' });
    var pg = piggy(sv, sv, 0, 0, .9); at(pg, 660, 350);
    var sum = ch(sv, sv, '۳۰۰ + ۵۰ + ۱۰ + ۱۵۰ = ۵۰۰ هزار ریال', { size: 21, bg: GOLD, fill: '#5c3d00', stroke: 'none' });
    var ck = tick(sv, 1.2);
    return function (t, P, x) {
      var p = PPf(P, W); bd.set(x.clk); art.set(0, t);
      bar.show(p(0, 'پانصد هزار ریال', .7));
      chipAt(l1, 200, 215, p(0, 'خیریه بخشیده', .6)); chipAt(l2, 390, 215, p(0, 'قلّکش پس‌انداز', .6)); chipAt(l3, 545, 215, p(0, 'برای کتاب خریده', .6));
      chipAt(c0, 380, 275, p(1, 'تقسیم بر صد می‌شه پنج هزار', .7));
      chipAt(c1, 240, 335, p(1, 'شصت ضربدر پنج هزار', .8));
      chipAt(c2, 240, 395, p(2, 'ده ضربدر پنج هزار', .7));
      chipAt(c3, 540, 395, p(2, 'صد منهای شصت منهای ده', .7));
      chipAt(c4, 380, 450, p(2, 'سی ضربدر پنج هزار', .8));
      pop(pg, 660, 350, p(2, 'ده ضربدر پنج هزار', .6));
      chipAt(sum, 380, 505, p(3, 'پول‌هاش رو جمع بزنیم', .8));
      chipAt(ck, 640, 505, p(3, 'دقیقاً پانصد هزار ریال', .8));
    };
  };

  /* ───────── s05: فعالیت ۳ ص۹۶ — دو مدیر و تخفیف ۳۰٪ ───────── */
  A.mgr = function (sv, cx) {
    var W = Wm(cx), bd = K.board(sv), art = K.art(sv, artSrc(cx.art), { book: 1, small: { x: 14, y: 424, w: 150 } });
    var k1 = K.card(sv, sv, 300, 110, { fill: '#fff', stroke: BLUE });
    T(k1, 0, -28, 'مدیر اول', { size: 20, w: 900, fill: '#1864ab', raw: true }); T(k1, 0, 22, '۱٬۶۰۰٬۰۰۰ ریال', { size: 22, w: 900, fill: INK, raw: true });
    var k2 = K.card(sv, sv, 300, 110, { fill: '#fff', stroke: ORA });
    T(k2, 0, -28, 'مدیر دوم', { size: 20, w: 900, fill: '#e8590c', raw: true }); T(k2, 0, 22, '۲٬۷۰۰٬۰۰۰ ریال', { size: 22, w: 900, fill: INK, raw: true });
    var bdg = ch(sv, sv, 'تخفیف ۳۰٪', { size: 22, bg: '#fff3bf', fill: '#87510d', stroke: 'none' });
    var s1 = ch(sv, sv, '۱٬۶۰۰٬۰۰۰ ÷ ۱۰۰ = ۱۶٬۰۰۰', { size: 18, bg: '#e7f5ff', fill: '#1864ab', stroke: 'none' });
    var s2 = ch(sv, sv, '۳۰ × ۱۶٬۰۰۰ = ۴۸۰٬۰۰۰ ریال', { size: 18, bg: '#fff9db', fill: '#87510d', stroke: 'none' });
    var s3 = ch(sv, sv, '۲٬۷۰۰٬۰۰۰ ÷ ۱۰۰ = ۲۷٬۰۰۰', { size: 18, bg: '#fff4e6', fill: '#e8590c', stroke: 'none' });
    var s4 = ch(sv, sv, '۳۰ × ۲۷٬۰۰۰ = ۸۱۰٬۰۰۰ ریال', { size: 18, bg: '#fff9db', fill: '#87510d', stroke: 'none' });
    var p1 = ch(sv, sv, 'پرداخت: ۱٬۱۲۰٬۰۰۰ ریال', { size: 20, bg: '#ebfbee', fill: GRN, stroke: 'none' });
    var p2 = ch(sv, sv, 'پرداخت: ۱٬۸۹۰٬۰۰۰ ریال', { size: 20, bg: '#ebfbee', fill: GRN, stroke: 'none' });
    var chk = pc(sv, sv, 'چک: پرداخت = ۷۰٪ِ قیمت (چون ۳۰٪ تخفیف شد)', TEAL, '#ebfbee', 14);
    var ck = tick(sv, 1.1);
    return function (t, P, x) {
      var p = PPf(P, W); bd.set(x.clk); art.set(0, t);
      pop(k1, 200, 165, p(0, 'مدیر یک مدرسه', .7));
      pop(k2, 560, 165, p(0, 'مدیر مدرسه‌ی دیگه', .7, .2));
      chipAt(bdg, 380, 240, p(0, 'سی درصد تخفیف گرفته', .7));
      chipAt(s1, 200, 300, p(1, 'تقسیم بر صد می‌شه شونزده هزار', .7));
      chipAt(s2, 200, 345, p(1, 'سی ضربدر شونزده هزار', .8));
      chipAt(s3, 560, 300, p(2, 'تقسیم بر صد می‌شه بیست‌وهفت هزار', .7));
      chipAt(s4, 560, 345, p(2, 'سی ضربدر بیست‌وهفت‌هزار', .8));
      chipAt(p1, 200, 415, p(3, 'منهای چهارصد‌وهشتاد', .7));
      chipAt(p2, 560, 415, p(3, 'منهای هشتصد‌وده', .7));
      pcoT(chk, 380, 470, p(3, 'هفتاد درصدِ قیمت', .7));
      chipAt(ck, 380, 505, p(3, 'دو راه، یک جواب', .8));
    };
  };

  /* ───────── s06: فعالیت ۴ ص۹۶ — نفت خام و بنزین ───────── */
  A.oil = function (sv, cx) {
    var W = Wm(cx), bd = K.board(sv), art = K.art(sv, artSrc(cx.art), { book: 1, small: { x: 14, y: 424, w: 150 } });
    var rf = refinery(sv, sv, 0, 0); at(rf, 150, 205);
    var f1 = ch(sv, sv, '۱۰٪ نفت خام بنزین می‌شود', { size: 19, bg: '#e7f5ff', fill: '#1864ab', stroke: 'none' });
    var f2 = ch(sv, sv, 'شهر: ۲۰۰٬۰۰۰ لیتر بنزین', { size: 19, bg: '#fff9db', fill: '#87510d', stroke: 'none' });
    var gr = grid10(sv, sv, 530, 140, 19, { tag: '۱۰۰ لیتر نفت خام' });
    var fuel = []; for (var i = 90; i < 100; i++) fuel.push(i);
    var c1 = ch(sv, sv, '۲۰۰٬۰۰۰ ÷ ۱۰ = ۲۰٬۰۰۰', { size: 20, bg: '#e7f5ff', fill: '#1864ab', stroke: 'none' });
    var c2 = ch(sv, sv, '۱۰۰ × ۲۰٬۰۰۰ = ۲٬۰۰۰٬۰۰۰', { size: 20, bg: '#fff9db', fill: '#87510d', stroke: 'none' });
    var gb = ch(sv, sv, '۱۰٪ = ۱۰/۱۰۰ = ۱/۱۰', { size: 19, bg: '#ebfbee', fill: GRN, stroke: 'none' });
    var gb2 = pc(sv, sv, '۱/۱۰ِ کل باید ۲۰۰٬۰۰۰ باشد؛ پس کل = ۱۰ × بنزین', GRN, '#ebfbee', 15);
    var big = ch(sv, sv, 'کل: ۲٬۰۰۰٬۰۰۰ لیتر نفت خام', { size: 23, bg: GOLD, fill: '#5c3d00', stroke: 'none' });
    var ck = tick(sv, 1.1);
    return function (t, P, x) {
      var p = PPf(P, W); bd.set(x.clk); art.set(0, t);
      pop(rf, 150, 205, p(0, 'نفت خام پس از تصفیه', .7));
      chipAt(f1, 160, 290, p(0, 'به بنزین تبدیل می‌شه', .7));
      chipAt(f2, 170, 340, p(0, 'دویست‌هزار لیتر بنزین', .7));
      gr.show(p(1, 'از هر صد لیتر نفت خام', .7), .04);
      gr.fill(fuel, '#22b8cf', p(1, 'ده لیترش بنزینه', .8), .1);
      chipAt(c1, 240, 400, p(1, 'تقسیم بر ده می‌شه بیست‌هزار', .7));
      chipAt(c2, 240, 450, p(1, 'صد ضربدر بیست‌هزار', .8));
      chipAt(gb, 590, 400, p(2, '۱۰ صدم', .7));
      pcoT(gb2, 590, 450, p(2, 'ده برابرِ بنزین', .7));
      chipAt(big, 380, 505, p(2, 'دو میلیون لیتر', .8));
      chipAt(ck, 640, 505, p(2, 'رسیدیم به همون جا', .8));
    };
  };

  /* ───────── s07: کار در کلاس ۱ ص۹۶ — دو عدد و نسبت ───────── */
  A.two = function (sv, cx) {
    var W = Wm(cx), bd = K.board(sv), art = K.art(sv, artSrc(cx.art), { book: 1, small: { x: 14, y: 424, w: 150 } });
    var hd = ch(sv, sv, 'کار در کلاس ۱', { size: 21, bg: C.teal, fill: '#fff', stroke: 'none' });
    var q1 = ch(sv, sv, '؟', { size: 26, bg: '#fff', fill: '#868e96', stroke: '#ced4da' });
    var q2 = ch(sv, sv, '؟', { size: 26, bg: '#fff', fill: '#868e96', stroke: '#ced4da' });
    var c1 = ch(sv, sv, '۴۰٪ یک عدد = ۲۴۰', { size: 21, bg: '#e7f5ff', fill: '#1864ab', stroke: 'none' });
    var c2 = ch(sv, sv, '۷۰٪ عدد دیگر = ۲۸۰', { size: 21, bg: '#fff4e6', fill: '#e8590c', stroke: 'none' });
    var qm = pc(sv, sv, 'هر دو عدد را پیدا کنید؛ نسبتشان را تعیین کنید', INK, '#f8f9fa', 16);
    var d1 = ch(sv, sv, '۲۴۰ ÷ ۴۰ = ۶', { size: 20, bg: '#e7f5ff', fill: '#1864ab', stroke: 'none' });
    var d2 = ch(sv, sv, '۶ × ۱۰۰ = ۶۰۰', { size: 20, bg: '#e7f5ff', fill: '#1864ab', stroke: 'none' });
    var n1 = ch(sv, sv, 'عدد اول = ۶۰۰', { size: 24, bg: GOLD, fill: '#5c3d00', stroke: 'none' });
    var d3 = ch(sv, sv, '۲۸۰ ÷ ۷۰ = ۴', { size: 20, bg: '#fff4e6', fill: '#e8590c', stroke: 'none' });
    var d4 = ch(sv, sv, '۴ × ۱۰۰ = ۴۰۰', { size: 20, bg: '#fff4e6', fill: '#e8590c', stroke: 'none' });
    var n2 = ch(sv, sv, 'عدد دوم = ۴۰۰', { size: 24, bg: GOLD, fill: '#5c3d00', stroke: 'none' });
    var rt = ch(sv, sv, '۶۰۰ : ۴۰۰ = ۳ : ۲', { size: 24, bg: '#f3f0ff', fill: PUR, stroke: 'none' });
    var k1 = ch(sv, sv, '۴۰٪ × ۶۰۰ = ۲۴۰ ✓', { size: 19, bg: '#ebfbee', fill: GRN, stroke: 'none' });
    var k2 = ch(sv, sv, '۷۰٪ × ۴۰۰ = ۲۸۰ ✓', { size: 19, bg: '#ebfbee', fill: GRN, stroke: 'none' });
    var ck = tick(sv, 1.1);
    return function (t, P, x) {
      var p = PPf(P, W); bd.set(x.clk); art.set(0, t);
      chipAt(hd, 380, 130, p(0, 'کار در کلاس صفحهٔ نود‌وشیش', .7));
      chipAt(q1, 240, 190, p(0, 'تک‌تک حل کنی', .7)); chipAt(q2, 520, 190, cl(p(0, 'تک‌تک حل کنی', .7) * 2 - 1));
      chipAt(c1, 240, 255, p(1, 'چهل درصدش ۲۴۰ئه', .7));
      chipAt(c2, 520, 255, p(1, 'هفتاد درصدش ۲۸۰ئه', .7, .15));
      pcoT(qm, 380, 310, p(1, 'نسبت اونها رو تعیین کنید', .7));
      chipAt(d1, 200, 365, p(2, 'تقسیم بر ۴۰ می‌شه ۶', .7));
      chipAt(d2, 200, 410, p(2, 'صد ضربدر شیش', .7));
      chipAt(n1, 200, 465, p(2, 'عدد اول: ۶۰۰', .8));
      chipAt(d3, 560, 365, p(3, 'تقسیم بر ۷۰، می‌شه ۴', .7));
      chipAt(d4, 560, 410, p(3, 'صد تاش می‌شه چهارصد', .7));
      chipAt(n2, 560, 465, p(3, 'عدد دوم: ۴۰۰', .8));
      chipAt(rt, 380, 510, p(3, 'بر دویست تقسیم کنیم', .8));
      chipAt(k1, 240, 190, p(4, 'شیش ضربدر چهل', .7));
      chipAt(k2, 520, 190, p(4, 'چهار ضربدر هفتاد', .7));
      chipAt(ck, 380, 310, p(4, 'جواب‌هایمون مطمئنه', .8));
    };
  };

  /* ───────── s08: کار در کلاس ۲ ص۹۶ — فضای سبز شهر ───────── */
  A.green = function (sv, cx) {
    var W = Wm(cx), bd = K.board(sv), art = K.art(sv, artSrc(cx.art), { book: 1, small: { x: 14, y: 424, w: 150 } });
    var city = g(sv);
    K.rr(city, -95, -55, 190, 110, 10, '#e9ecef', '#868e96', 2.5);
    for (var i = 0; i < 5; i++) K.rr(city, -80 + i * 34, -35 + (i % 2) * 22, 22, 26, 3, '#ced4da', '#868e96', 1.5);
    S(city, 'circle', { cx: 62, cy: -18, r: 12, fill: '#63e6be', stroke: GRN, 'stroke-width': 2 });
    S(city, 'rect', { x: -88, y: 30, width: 40, height: 26, rx: 4, fill: '#63e6be', stroke: GRN, 'stroke-width': 2 });
    op(city, 0);
    var c1 = ch(sv, sv, 'شهر: ۲۵ کیلومتر مربّع', { size: 19, bg: '#fff', fill: INK, stroke: '#adb5bd' });
    var c2 = ch(sv, sv, 'فضای سبز: ۳ کیلومتر مربّع', { size: 19, bg: '#ebfbee', fill: GRN, stroke: 'none' });
    var same = ch(sv, sv, 'همان فعالیت ۲ ص۹۵!', { size: 19, bg: GOLD, fill: '#5c3d00', stroke: 'none' });
    var gr = grid10(sv, sv, 525, 130, 19, { tag: 'صد تکهٔ شهر' });
    var gv = []; for (var r = 3; r < 5; r++) for (var q = 0; q < 10 && gv.length < 12; q++) gv.push(r * 10 + q);
    for (var q2 = 0; q2 < 2; q2++) gv.push(5 * 10 + q2);
    var c3 = ch(sv, sv, '۳ ÷ ۲۵ = ۱۲/۱۰۰', { size: 21, bg: '#e7f5ff', fill: '#1864ab', stroke: 'none' });
    var c4 = ch(sv, sv, '= ۱۲٪', { size: 24, bg: GOLD, fill: '#5c3d00', stroke: 'none' });
    var fr1 = ch(sv, sv, '۳/۲۵', { size: 22, bg: '#fff', fill: INK, stroke: '#adb5bd' });
    var fr2 = ch(sv, sv, '× ۴', { size: 20, bg: '#fff3bf', fill: '#87510d', stroke: 'none' });
    var fr3 = ch(sv, sv, '۱۲/۱۰۰', { size: 22, bg: '#ebfbee', fill: GRN, stroke: 'none' });
    var fr4 = ch(sv, sv, '= ۱۲٪', { size: 24, bg: GOLD, fill: '#5c3d00', stroke: 'none' });
    var tip = pc(sv, sv, 'کسر، صدتایی شدن، و درصد: سه لباس از یک یه‌تن', TEAL, '#ebfbee', 15);
    var ck = tick(sv, 1);
    return function (t, P, x) {
      var p = PPf(P, W); bd.set(x.clk); art.set(0, t);
      pop(city, 190, 190, p(0, 'بیست‌وپنج کیلومتر مربّع', .7));
      chipAt(c1, 190, 275, p(0, 'بیست‌وپنج کیلومتر مربّع', .7));
      chipAt(c2, 200, 325, p(0, 'سه کیلومتر مربّع فضای سبزه', .7));
      chipAt(same, 190, 380, p(0, 'همون فعالیت دوئه', .7));
      gr.show(p(1, 'راه صدتایی', .7), .04);
      gr.fill(gv, GRN, p(1, 'فضای سبز دوازده تا تکه', .8), .09);
      chipAt(c3, 200, 440, p(1, 'سه تقسیم بر یک‌چهارم', .7));
      chipAt(c4, 400, 440, p(1, 'یعنی ۱۲ درصد', .8));
      chipAt(fr1, 180, 505, p(2, 'سه بیست‌وپنجم', .7));
      chipAt(fr2, 290, 505, p(2, 'در چهار ضرب کنیم', .7));
      chipAt(fr3, 400, 505, p(2, 'می‌شه دوازده‌صدم', .7));
      chipAt(fr4, 510, 505, p(2, 'دوازده‌صدم همون دوازده درصده', .8));
      pcoT(tip, 620, 380, p(2, 'سه تا لباس از یک یه‌تن', .7));
      chipAt(ck, 620, 320, p(2, 'سه تا لباس از یک یه‌تن', .6));
    };
  };

  /* ───────── s09: کار در کلاس ۳ ص۹۶ — مربع صدتایی ───────── */
  A.grid = function (sv, cx) {
    var W = Wm(cx), bd = K.board(sv), art = K.art(sv, artSrc(cx.art), { book: 1, small: { x: 14, y: 424, w: 150 } });
    var gr = grid10(sv, sv, 480, 130, 21, { tag: 'مربع: ۱۰۰ قسمت' });
    var pl = pencil(sv, sv, 0, 0); at(pl, 140, 190);
    var you = pc(sv, sv, 'تو هر چند قسمت خواستی رنگ کن!', PUR, '#f3f0ff', 16);
    var qa = lab(sv, sv, 'الف: نسبت مساحت رنگی به مربع', { size: 15, bg: '#fff', fill: INK, stroke: '#ced4da' });
    var qb = lab(sv, sv, 'ب: چند درصد رنگ شد؟', { size: 15, bg: '#fff', fill: INK, stroke: '#ced4da' });
    var hv = heartIdx();
    var f1 = ch(sv, sv, '۲۴/۱۰۰', { size: 22, bg: '#e7f5ff', fill: '#1864ab', stroke: 'none' });
    var f2 = pc(sv, sv, 'صورت و مخرج تقسیم بر ۴', SKY, '#e3fafc', 15);
    var f3 = ch(sv, sv, '= ۶/۲۵', { size: 22, bg: '#ebfbee', fill: GRN, stroke: 'none' });
    var big = ch(sv, sv, '۲۴٪', { size: 30, bg: GOLD, fill: '#5c3d00', stroke: 'none' });
    var law = pc(sv, sv, 'مخرج را صد بیاور؛ صورتش می‌شود درصد', TEAL, '#ebfbee', 16);
    var pl2 = pencil(sv, sv, 0, 0); at(pl2, 620, 470);
    return function (t, P, x) {
      var p = PPf(P, W); bd.set(x.clk); art.set(0, t);
      gr.show(p(0, 'قسمت‌های مساوی تقسیم شده', .7), .04);
      pop(pl, 140, 190, p(0, 'رنگش کن', .7));
      pcoT(you, 180, 260, p(0, 'رنگش کن', .6));
      chipAt(qa, 180, 315, p(0, 'نسبت مساحت قسمت رنگی', .6));
      chipAt(qb, 180, 360, p(0, 'چند درصد از مربع', .6, .15));
      gr.fill(hv, PNK, p(1, 'بیست‌وچهار قسمت رو رنگی می‌کنم', .8), .06);
      chipAt(f1, 190, 420, p(1, 'بیست‌وچهار صدوم', .7));
      pcoT(f2, 190, 465, p(1, 'تقسیم بر چهار می‌شه شیش', .7));
      chipAt(f3, 330, 420, p(1, 'شش‌بیست‌وپنجم ساده‌ست', .8));
      chipAt(big, 520, 420, p(2, 'دقیقاً ۲۴ درصد', .8));
      pcoT(law, 240, 510, p(2, 'مخرج رو بیار صد', .7));
      pop(pl2, 620, 470, p(2, 'هر طرحی که دوست داری', .7));
    };
  };

  /* ───────── s10: جمع‌بندی و پایان ───────── */
  A.summary = function (sv, cx) {
    var W = Wm(cx), bd = K.board(sv);
    var hd = g(sv); K.rr(hd, -190, -40, 380, 80, 40, C.teal); T(hd, 0, 2, 'جمع‌بندی درصدها ۲', { size: 28, fill: '#fff', w: 900 });
    var n1 = pc(sv, sv, '۱: درصد = از هر صد تا؛ ۱٪ = یک‌صدم', TEAL, '#ebfbee', 15);
    var n2 = pc(sv, sv, '۲: کل ÷ ۱۰۰ × تعدادِ درصد — و برعکسش', BLUE, '#e7f5ff', 15);
    var n3 = pc(sv, sv, '۳: مخرجِ نسبت را صد بیاور؛ صورت = درصد', PUR, '#f3f0ff', 15);
    var J = [
      ['استان: ۸٬۰۰۰ و ۱۶٬۰۰۰', '#ebfbee', GRN], ['مریم: ۵۰۰٬۰۰۰ ریال', '#e7f5ff', '#1864ab'],
      ['دو عدد: ۶۰۰ و ۴۰۰؛ ۳:۲', '#fff4e6', '#e8590c'], ['فضای سبز: ۱۲٪', '#ebfbee', GRN],
      ['تخفیف دو مدرسه', '#fff9db', '#87510d'], ['نفت: ۲٬۰۰۰٬۰۰۰ لیتر', '#e3fafc', '#0b7285']
    ];
    var js = J.map(function (q) { return ch(sv, sv, q[0], { size: 17, bg: q[1], fill: q[2], stroke: 'none' }); });
    var core = ch(sv, sv, 'همه با یک ایده: صد تکه!', { size: 24, bg: GOLD, fill: '#5c3d00', stroke: 'none' });
    var end = g(sv); K.rr(end, -190, -40, 380, 80, 34, '#fff', C.teal, 3); T(end, 0, -6, 'تا جلسهٔ سوم!', { size: 25, fill: C.teal, w: 900, raw: true }); T(end, 0, 24, 'معلمت: مهدی شریفیان', { size: 16, fill: INK, w: 900, raw: true });
    return function (t, P, x) {
      var p = PPf(P, W); bd.set(x.clk);
      var oB = 1 - p(2, 'تمرین‌های صفحهٔ نود‌وهفت', .55);
      pop(hd, 380, 150, p(0, 'رسیدیم', .7) * oB);
      chipAt(n1, 380, 225, p(0, 'یکی،', .6) * oB);
      chipAt(n2, 380, 270, p(0, 'دوی،', .6) * oB);
      chipAt(n3, 380, 315, p(0, 'سه‌می،', .6) * oB);
      js.forEach(function (e, i) { chipAt(e, 190 + (i % 2) * 380, 370 + Math.floor(i / 2) * 44, p(1, ['جنگل و کشاورزی استان', 'پول مریم رو تقسیم', 'دو عدد رو از روی درصدهاشون', 'فضای سبز شهر رو درصد', 'تخفیفِ دو مدرسه', 'برای بنزین چند برابر'][i], .55) * oB); });
      chipAt(core, 380, 520, p(1, 'صد تکه!', .8) * oB);
      pop(end, 380, 265, p(2, 'تا جلسهٔ سوم', .8));
    };
  };

  TB.solve(A, {});
  return A;
});
