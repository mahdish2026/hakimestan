/* ============================================================
   تذهیب گواهی‌نامه‌های بخش فارسی و نگارش (فیلم‌ها و ایستگاه‌های پایانی)
   ------------------------------------------------------------
   Vector only (SVG), A4 millimetres (210×297), so it stays sharp on a phone,
   in a PDF and on printed paper. Visually distinct from the other schools:
     • لاجورد و زرین با فیروزه‌ای (not the emerald of علوم or the red-lapis of قرآن)
     • حاشیهٔ ترنج‌های زرین و فیروزه‌ای در یک نوار پیوسته
     • گوشه‌ها: شمسه‌های هشت‌پر زرین (not rays of قرآن)
     • پس‌زمینهٔ کم‌رنگ: ترنج مرکزی و اسلیمی‌های حلزونی
   API (same as OloomTazhib): sheet(), seal(full), stamp(date, year).
   ============================================================ */
(function (g) {
  'use strict';
  var W = 210, H = 297;
  var LAJ = '#1f4e9c', LAJ2 = '#2f6cc0', GOLD = '#b8862b', GOLD2 = '#e6c069', TURQ = '#1d8a7e', TURQ2 = '#5cc3b3', INK = '#1b2f57';
  var sq = 0;
  function f(n) { return Number(n).toFixed(2); }

  /* ترنج: لوزی کشیده با دو پیرامون طلایی */
  function diamond(cx, cy, r, fill, stroke) {
    return '<path d="M' + f(cx) + ' ' + f(cy - r) + 'L' + f(cx + r * .62) + ' ' + f(cy) + 'L' + f(cx) + ' ' + f(cy + r) + 'L' + f(cx - r * .62) + ' ' + f(cy) + 'Z" fill="' + (fill || 'none') + '" stroke="' + (stroke || GOLD) + '" stroke-width=".35"/>';
  }
  /* شمسه: هشت برگ زرین دور یک دایره */
  function shamseh(cx, cy, r) {
    var out = '', i, a;
    for (i = 0; i < 8; i++) {
      a = (i / 8) * Math.PI * 2;
      out += '<ellipse cx="' + f(cx + Math.cos(a) * r * .55) + '" cy="' + f(cy + Math.sin(a) * r * .55) + '" rx="' + f(r * .34) + '" ry="' + f(r * .17) + '" transform="rotate(' + f(a * 180 / Math.PI) + ' ' + f(cx + Math.cos(a) * r * .55) + ' ' + f(cy + Math.sin(a) * r * .55) + ')" fill="url(#ftzGold)" stroke="' + GOLD + '" stroke-width=".25"/>';
    }
    return out + '<circle cx="' + f(cx) + '" cy="' + f(cy) + '" r="' + f(r * .3) + '" fill="' + LAJ + '" stroke="' + GOLD2 + '" stroke-width=".4"/><circle cx="' + f(cx) + '" cy="' + f(cy) + '" r="' + f(r * .12) + '" fill="' + GOLD2 + '"/>';
  }
  /* اسلیمی حلزونی ساده، برای پس‌زمینهٔ کم‌رنگ */
  function spiral(x, y, s, flip) {
    var k = flip ? -1 : 1;
    return '<path d="M' + f(x) + ' ' + f(y) + 'C' + f(x + 14 * s * k) + ' ' + f(y - 18 * s) + ' ' + f(x + 34 * s * k) + ' ' + f(y - 6 * s) + ' ' + f(x + 22 * s * k) + ' ' + f(y + 8 * s) + 'C' + f(x + 12 * s * k) + ' ' + f(y + 16 * s) + ' ' + f(x + 2 * s * k) + ' ' + f(y + 4 * s) + ' ' + f(x + 6 * s * k) + ' ' + f(y - 4 * s) + '" fill="none" stroke="' + TURQ2 + '" stroke-width=".5"/>';
  }

  /* نوار حاشیه: ترنج‌های زرین و فیروزه‌ای یک‌درمیان، با نقطه‌های زرین بین آن‌ها */
  function bandPattern(id, inset) {
    var step = 9, row = '';
    var side = [];
    var x;
    for (x = 0; x <= 12; x++) side.push(x);
    return '<pattern id="' + id + '" width="' + step * 2 + '" height="' + step * 2 + '" patternUnits="userSpaceOnUse">' +
      '<rect width="' + step * 2 + '" height="' + step * 2 + '" fill="' + LAJ + '"/>' +
      diamond(step, step, 3.6, GOLD2, GOLD2) +
      '<path d="M0 0L' + step + ' ' + step + 'L0 ' + step * 2 + '" fill="none" stroke="' + TURQ2 + '" stroke-width=".3" transform="translate(' + (inset || 0) + ' 0)"/>' +
      '<circle cx="0" cy="' + step + '" r="1" fill="' + TURQ2 + '"/><circle cx="' + step * 2 + '" cy="' + step + '" r="1" fill="' + TURQ2 + '"/>' +
      '</pattern>';
  }

  function sheet() {
    var o = 5, b = 10, i1 = o + b;
    var s = '<svg class="ftz-svg" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false"><defs>' +
      '<linearGradient id="ftzGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8a6320"/><stop offset=".45" stop-color="' + GOLD2 + '"/><stop offset="1" stop-color="' + GOLD + '"/></linearGradient>' +
      '<radialGradient id="ftzBg" cx=".5" cy=".42" r=".7"><stop offset="0" stop-color="#fffdf7"/><stop offset="1" stop-color="#f6efdc"/></radialGradient>' +
      bandPattern('ftzBandT', 0) + bandPattern('ftzBandB', 0) + bandPattern('ftzBandL', 0) + bandPattern('ftzBandR', 0) +
      '</defs>' +
      /* زمینهٔ کاغذی */
      '<rect x="0" y="0" width="' + W + '" height="' + H + '" fill="url(#ftzBg)"/>' +
      /* پس‌زمینهٔ کم‌رنگ: ترنج مرکزی و اسلیمی‌ها */
      '<g opacity=".07">' + diamond(105, 150, 96, 'none', LAJ) + diamond(105, 150, 70, 'none', GOLD) + diamond(105, 150, 44, 'none', TURQ) + '</g>' +
      '<g opacity=".1">' + spiral(30, 60, 1.1, false) + spiral(180, 60, 1.1, true) + spiral(30, 240, 1.1, true) + spiral(180, 240, 1.1, false) + '</g>' +
      /* نوار حاشیه */
      '<rect x="' + o + '" y="' + o + '" width="' + (W - 2 * o) + '" height="' + b + '" fill="url(#ftzBandT)"/>' +
      '<rect x="' + o + '" y="' + (H - o - b) + '" width="' + (W - 2 * o) + '" height="' + b + '" fill="url(#ftzBandB)"/>' +
      '<rect x="' + o + '" y="' + o + '" width="' + b + '" height="' + (H - 2 * o) + '" fill="url(#ftzBandL)"/>' +
      '<rect x="' + (W - o - b) + '" y="' + o + '" width="' + b + '" height="' + (H - 2 * o) + '" fill="url(#ftzBandR)"/>' +
      /* خط‌های طلایی دور نوار */
      '<rect x="' + o + '" y="' + o + '" width="' + (W - 2 * o) + '" height="' + (H - 2 * o) + '" fill="none" stroke="' + GOLD + '" stroke-width=".5"/>' +
      '<rect x="' + i1 + '" y="' + i1 + '" width="' + (W - 2 * i1) + '" height="' + (H - 2 * i1) + '" fill="none" stroke="' + LAJ + '" stroke-width=".6"/>' +
      '<rect x="' + (i1 + 1.6) + '" y="' + (i1 + 1.6) + '" width="' + (W - 2 * i1 - 3.2) + '" height="' + (H - 2 * i1 - 3.2) + '" fill="none" stroke="' + TURQ + '" stroke-width=".25"/>' +
      /* شمسه‌های گوشه */
      shamseh(i1 - 2, i1 - 2, 8.5) + shamseh(W - i1 + 2, i1 - 2, 8.5) + shamseh(i1 - 2, H - i1 + 2, 8.5) + shamseh(W - i1 + 2, H - i1 + 2, 8.5) +
      /* ترنج‌های میانهٔ هر ضلع */
      diamond(W / 2, o + b / 2, 3.8, GOLD2, GOLD) + diamond(W / 2, H - o - b / 2, 3.8, GOLD2, GOLD) +
      diamond(o + b / 2, H / 2, 3.8, GOLD2, GOLD) + diamond(W - o - b / 2, H / 2, 3.8, GOLD2, GOLD) +
      '</svg>';
    return s;
  }

  /* مهر گواهی: دایرهٔ دندانه‌دار لاجوردی با حاشیهٔ زرین */
  function seal(full) {
    var teeth = '', N = 20, i;
    for (i = 0; i < N; i++) {
      var a0 = (i / N) * Math.PI * 2, a1 = a0 + Math.PI / N;
      teeth += (i ? 'L' : 'M') + f(70 + 50 * Math.cos(a0)) + ' ' + f(68 + 50 * Math.sin(a0)) + 'L' + f(70 + 58 * Math.cos((a0 + a1) / 2)) + ' ' + f(68 + 58 * Math.sin((a0 + a1) / 2));
    }
    teeth += 'Z';
    var label = full ? 'مهر فارسی‌دان' : 'مهر پیشرفت';
    return '<div class="ftz-seal"><svg viewBox="0 0 140 140" role="img" aria-label="' + label + '" focusable="false"><defs><linearGradient id="ftzSealG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + GOLD2 + '"/><stop offset="1" stop-color="' + GOLD + '"/></linearGradient></defs>' +
      '<path d="' + teeth + '" fill="url(#ftzSealG)"/>' +
      '<circle cx="70" cy="68" r="46" fill="' + LAJ + '" stroke="' + GOLD2 + '" stroke-width="1.6"/>' +
      '<circle cx="70" cy="68" r="39" fill="none" stroke="' + TURQ2 + '" stroke-width=".8" stroke-dasharray="2 2"/>' +
      '<text x="70" y="66" text-anchor="middle" font-size="15" font-weight="900" fill="#fff8e6">فارسی</text>' +
      '<text x="70" y="84" text-anchor="middle" font-size="8.5" font-weight="800" fill="' + GOLD2 + '">حکیمستان</text>' +
      '</svg></div>';
  }

  /* تمبر تاریخ: گرد، لاجوردی، با متن زرین */
  function stamp(date, year) {
    var ticks = '', i;
    for (i = 0; i < 48; i++) { var a = (i / 48) * Math.PI * 2; ticks += 'M' + f(80 + 66 * Math.cos(a)) + ' ' + f(80 + 66 * Math.sin(a)) + 'L' + f(80 + 69.5 * Math.cos(a)) + ' ' + f(80 + 69.5 * Math.sin(a)); }
    sq++;
    return '<div class="ftz-stamp"><svg viewBox="0 0 160 160" role="img" aria-label="تمبر حکیمستان" focusable="false">' +
      '<circle cx="80" cy="80" r="70" fill="none" stroke="' + LAJ + '" stroke-width="2.4"/>' +
      '<circle cx="80" cy="80" r="60" fill="none" stroke="' + GOLD + '" stroke-width="1.2"/>' +
      '<path d="' + ticks + '" stroke="' + LAJ + '" stroke-width="1" fill="none"/>' +
      '<text x="80" y="76" text-anchor="middle" font-size="14.5" font-weight="900" fill="' + LAJ + '">حکیمستان</text>' +
      '<text x="80" y="95" text-anchor="middle" font-size="8.4" font-weight="800" fill="' + INK + '">' + (year || '') + '</text>' +
      '</svg>' + (date ? '<small>' + date + '</small>' : '') + '</div>';
  }

  g.FarsiTazhib = { sheet: sheet, seal: seal, stamp: stamp };
})(typeof window !== 'undefined' ? window : this);
