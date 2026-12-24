/* ============================================================
   تذهیب گواهی‌نامه‌های بخش فارسی و نگارش (فیلم‌ها و ایستگاه‌های پایانی)
   ------------------------------------------------------------
   وکتور (SVG) روی A4 (۲۱۰×۲۹۷ میلی‌متر)، بدون وابستگی به تصویر.
     • حاشیهٔ لاجوردی با اسلیمی زرین (شاخه‌های پیچان و نخل‌های نیم‌برگ)
     • نوار خطایی زرین و فیروزه‌ای، با ترنج‌های زرین در میانهٔ هر ضلع
     • گوشه‌های شمسه با هشت‌پر و کمانچهٔ اسلیمی
     • پس‌زمینهٔ بسیار کم‌رنگ: اسلیمی حلزونی و ترنج مرکزی
   API (مثل OloomTazhib): sheet(), seal(full), stamp(date, year).
   ============================================================ */
(function (g) {
  'use strict';
  var W = 210, H = 297;
  var LAJ = '#1f4e9c', LAJ2 = '#2f6cc0', LAJ3 = '#0f2c5e', GOLD = '#b8862b', GOLD2 = '#e6c069', GOLD3 = '#f4dd9a', TURQ = '#1d8a7e', TURQ2 = '#5cc3b3', INK = '#1b2f57';
  function f(n) { return Number(n).toFixed(2); }
  function rad(d) { return d * Math.PI / 180; }

  /* نخل (پالمت) اسلیمی: پنج برگ زرین که از یک پایه بیرون می‌زنند */
  function palmette(x, y, s, rot, fill) {
    var out = '', i, a;
    for (i = -2; i <= 2; i++) {
      a = rot + i * 22;
      var len = (3 - Math.abs(i) * .55) * s;
      var tx = x + Math.cos(rad(a - 90)) * len * 3.2, ty = y + Math.sin(rad(a - 90)) * len * 3.2;
      out += '<path d="M' + f(x) + ' ' + f(y) + ' Q' + f(x + Math.cos(rad(a - 90 + 18)) * len * 1.8) + ' ' + f(y + Math.sin(rad(a - 90 + 18)) * len * 1.8) + ' ' + f(tx) + ' ' + f(ty) +
        ' Q' + f(x + Math.cos(rad(a - 90 - 18)) * len * 1.8) + ' ' + f(y + Math.sin(rad(a - 90 - 18)) * len * 1.8) + ' ' + f(x) + ' ' + f(y) + 'Z" fill="' + (fill || GOLD2) + '" stroke="' + GOLD + '" stroke-width=".25"/>';
    }
    return out + '<circle cx="' + f(x) + '" cy="' + f(y) + '" r="' + f(.9 * s) + '" fill="' + LAJ3 + '"/>';
  }

  /* اسلیمی پیچان (بُته‌های متوالی) در یک کاشی ۲۰×۲۰ */
  function islimiTile(id) {
    return '<pattern id="' + id + '" width="20" height="20" patternUnits="userSpaceOnUse">' +
      '<rect width="20" height="20" fill="' + LAJ + '"/>' +
      '<path d="M0 10 C5 2 10 2 10 10 S15 18 20 10" fill="none" stroke="' + GOLD + '" stroke-width="1.1"/>' +
      '<path d="M10 0 C2 5 2 10 10 10 S18 15 10 20" fill="none" stroke="' + TURQ2 + '" stroke-width=".7"/>' +
      palmette(10, 10, .75, 0, GOLD2) +
      '<circle cx="0" cy="0" r="1.2" fill="' + GOLD2 + '"/><circle cx="20" cy="20" r="1.2" fill="' + GOLD2 + '"/>' +
      '</pattern>';
  }

  /* خطایی: ترنج‌های زرین و فیروزه‌ای یک‌درمیان، زنجیر به‌هم‌پیوسته */
  function khataiTile(id) {
    return '<pattern id="' + id + '" width="12" height="12" patternUnits="userSpaceOnUse">' +
      '<rect width="12" height="12" fill="' + LAJ2 + '"/>' +
      '<path d="M6 0 L9 3 L6 6 L3 3Z" fill="' + GOLD2 + '"/>' +
      '<path d="M0 6 L3 9 L0 12 L-3 9Z M12 6 L15 9 L12 12 L9 9Z" fill="' + TURQ2 + '"/>' +
      '<path d="M6 6 L9 9 L6 12 L3 9Z" fill="' + GOLD3 + '" opacity=".9"/>' +
      '</pattern>';
  }

  /* شمسهٔ هشت‌پر زرین */
  function shamseh(cx, cy, r) {
    var out = '', i, a;
    for (i = 0; i < 8; i++) {
      a = (i / 8) * 360;
      out += '<ellipse cx="' + f(cx + Math.cos(rad(a)) * r * .56) + '" cy="' + f(cy + Math.sin(rad(a)) * r * .56) + '" rx="' + f(r * .36) + '" ry="' + f(r * .17) + '" transform="rotate(' + f(a) + ' ' + f(cx + Math.cos(rad(a)) * r * .56) + ' ' + f(cy + Math.sin(rad(a)) * r * .56) + ')" fill="' + GOLD2 + '" stroke="' + GOLD + '" stroke-width=".3"/>';
    }
    return out + '<circle cx="' + f(cx) + '" cy="' + f(cy) + '" r="' + f(r * .42) + '" fill="' + LAJ + '" stroke="' + GOLD + '" stroke-width=".5"/>' +
      '<circle cx="' + f(cx) + '" cy="' + f(cy) + '" r="' + f(r * .2) + '" fill="' + TURQ2 + '"/>';
  }

  /* کمانچهٔ گوشه: یک‌چهارم دایره با اسلیمی */
  function cornerArc(x, y, sx, sy) {
    var out = '', i;
    out += '<path d="M' + f(x) + ' ' + f(y + 22 * sy) + ' A22 22 0 0 ' + (sx * sy > 0 ? 1 : 0) + ' ' + f(x + 22 * sx) + ' ' + f(y) + '" fill="none" stroke="' + GOLD + '" stroke-width=".8"/>';
    out += '<path d="M' + f(x) + ' ' + f(y + 17 * sy) + ' A17 17 0 0 ' + (sx * sy > 0 ? 1 : 0) + ' ' + f(x + 17 * sx) + ' ' + f(y) + '" fill="none" stroke="' + TURQ2 + '" stroke-width=".5" stroke-dasharray="1.4 1.1"/>';
    for (i = 0; i < 4; i++) {
      var t = (i + 1) / 5.2, ang = t * Math.PI / 2;
      var px = x + sx * Math.cos(ang) * 19.5, py = y + sy * Math.sin(ang) * 19.5;
      out += '<circle cx="' + f(px) + '" cy="' + f(py) + '" r="1.1" fill="' + GOLD2 + '"/>';
    }
    return out;
  }

  /* ترنج میانهٔ ضلع: لوزی زرین با هسته‌ای فیروزه‌ای */
  function cartouche(cx, cy, s) {
    return '<path d="M' + f(cx) + ' ' + f(cy - 5.5 * s) + ' L' + f(cx + 4 * s) + ' ' + f(cy) + ' L' + f(cx) + ' ' + f(cy + 5.5 * s) + ' L' + f(cx - 4 * s) + ' ' + f(cy) + 'Z" fill="' + GOLD2 + '" stroke="' + GOLD + '" stroke-width=".4"/>' +
      '<path d="M' + f(cx) + ' ' + f(cy - 2.8 * s) + ' L' + f(cx + 2 * s) + ' ' + f(cy) + ' L' + f(cx) + ' ' + f(cy + 2.8 * s) + ' L' + f(cx - 2 * s) + ' ' + f(cy) + 'Z" fill="' + TURQ + '"/>';
  }

  /* اسلیمی حلزونی کم‌رنگ برای پس‌زمینه */
  function spiral(x, y, s, flip) {
    var k = flip ? -1 : 1;
    return '<path d="M' + f(x) + ' ' + f(y) + ' C' + f(x + 14 * s * k) + ' ' + f(y - 18 * s) + ' ' + f(x + 34 * s * k) + ' ' + f(y - 6 * s) + ' ' + f(x + 22 * s * k) + ' ' + f(y + 8 * s) +
      ' C' + f(x + 12 * s * k) + ' ' + f(y + 16 * s) + ' ' + f(x + 2 * s * k) + ' ' + f(y + 6 * s) + ' ' + f(x + 8 * s * k) + ' ' + f(y - 2 * s) + '" fill="none" stroke="' + LAJ + '" stroke-width=".8"/>' +
      '<circle cx="' + f(x + 8 * s * k) + '" cy="' + f(y - 2 * s) + '" r="' + f(1.5 * s) + '" fill="' + GOLD + '"/>';
  }

  function sheet() {
    var o = 4, b = 13, i1 = o + b, i2 = i1 + 3.2, i3 = i2 + 3.2;
    var defs = '<defs>' +
      '<linearGradient id="ftzGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8a6320"/><stop offset=".45" stop-color="' + GOLD2 + '"/><stop offset="1" stop-color="' + GOLD + '"/></linearGradient>' +
      '<radialGradient id="ftzBg" cx=".5" cy=".42" r=".7"><stop offset="0" stop-color="#fffdf7"/><stop offset="1" stop-color="#f7f0de"/></radialGradient>' +
      islimiTile('ftzIslT') + islimiTile('ftzIslB') + islimiTile('ftzIslL') + islimiTile('ftzIslR') +
      khataiTile('ftzKhT') + khataiTile('ftzKhB') + khataiTile('ftzKhL') + khataiTile('ftzKhR') +
      '</defs>';
    var bgArt = '<g opacity=".06">' +
      '<path d="M105 40 L175 150 L105 260 L35 150Z" fill="none" stroke="' + LAJ + '" stroke-width=".7"/>' +
      '<path d="M105 70 L150 150 L105 230 L60 150Z" fill="none" stroke="' + GOLD + '" stroke-width=".6"/>' +
      '<circle cx="105" cy="150" r="22" fill="none" stroke="' + TURQ + '" stroke-width=".5"/>' +
      '</g>' +
      '<g opacity=".07">' + spiral(28, 62, 1.1, false) + spiral(182, 62, 1.1, true) + spiral(28, 236, 1.1, true) + spiral(182, 236, 1.1, false) + '</g>';
    var band = '' +
      '<rect x="' + o + '" y="' + o + '" width="' + (W - 2 * o) + '" height="' + b + '" fill="url(#ftzIslT)"/>' +
      '<rect x="' + o + '" y="' + (H - o - b) + '" width="' + (W - 2 * o) + '" height="' + b + '" fill="url(#ftzIslB)"/>' +
      '<rect x="' + o + '" y="' + o + '" width="' + b + '" height="' + (H - 2 * o) + '" fill="url(#ftzIslL)"/>' +
      '<rect x="' + (W - o - b) + '" y="' + o + '" width="' + b + '" height="' + (H - 2 * o) + '" fill="url(#ftzIslR)"/>';
    var lines = '' +
      '<rect x="' + o + '" y="' + o + '" width="' + (W - 2 * o) + '" height="' + (H - 2 * o) + '" fill="none" stroke="' + GOLD + '" stroke-width=".6"/>' +
      '<rect x="' + i1 + '" y="' + i1 + '" width="' + (W - 2 * i1) + '" height="' + (H - 2 * i1) + '" fill="none" stroke="' + GOLD2 + '" stroke-width="1.1"/>' +
      '<rect x="' + i2 + '" y="' + i2 + '" width="' + (W - 2 * i2) + '" height="' + (H - 2 * i2) + '" fill="none" stroke="' + LAJ + '" stroke-width=".6"/>' +
      '<rect x="' + i3 + '" y="' + i3 + '" width="' + (W - 2 * i3) + '" height="' + (H - 2 * i3) + '" fill="none" stroke="' + TURQ + '" stroke-width=".3"/>';
    /* نوار خطایی داخلی، روی خط‌ها */
    var kh = '<rect x="' + i1 + '" y="' + (i1 - 1) + '" width="' + (W - 2 * i1) + '" height="0" fill="none"/>';
    var corners = shamseh(i1 - 1.5, i1 - 1.5, 9) + shamseh(W - i1 + 1.5, i1 - 1.5, 9) + shamseh(i1 - 1.5, H - i1 + 1.5, 9) + shamseh(W - i1 + 1.5, H - i1 + 1.5, 9) +
      cornerArc(i3, i3, 1, 1) + cornerArc(W - i3, i3, -1, 1) + cornerArc(i3, H - i3, 1, -1) + cornerArc(W - i3, H - i3, -1, -1);
    var mids = cartouche(W / 2, o + b / 2, 1.05) + cartouche(W / 2, H - o - b / 2, 1.05) + cartouche(o + b / 2, H / 2, 1.05) + cartouche(W - o - b / 2, H / 2, 1.05) +
      palmette(W / 2, i1 - 1.2, .45, 0, GOLD2) + palmette(W / 2, H - i1 + 1.2, .45, 180, GOLD2);
    return '<svg class="ftz-svg" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">' +
      defs +
      '<rect width="' + W + '" height="' + H + '" fill="url(#ftzBg)"/>' +
      bgArt + band + lines + corners + mids +
      '</svg>';
  }

  /* مهر گواهی: دایرهٔ دندانه‌دار لاجوردی با حاشیهٔ زرین و نخل مرکزی */
  function seal(full) {
    var teeth = '', N = 22, i;
    for (i = 0; i < N; i++) {
      var a0 = (i / N) * Math.PI * 2, a1 = a0 + Math.PI / N;
      teeth += (i ? 'L' : 'M') + f(70 + 50 * Math.cos(a0)) + ' ' + f(68 + 50 * Math.sin(a0)) + 'L' + f(70 + 58 * Math.cos((a0 + a1) / 2)) + ' ' + f(68 + 58 * Math.sin((a0 + a1) / 2));
    }
    teeth += 'Z';
    var label = full ? 'مهر فارسی‌دان' : 'مهر پیشرفت';
    return '<div class="ftz-seal"><svg viewBox="0 0 140 140" role="img" aria-label="' + label + '" focusable="false"><defs><linearGradient id="ftzSealG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8a6320"/><stop offset=".5" stop-color="' + GOLD2 + '"/><stop offset="1" stop-color="' + GOLD + '"/></linearGradient></defs>' +
      '<path d="' + teeth + '" fill="url(#ftzSealG)"/>' +
      '<circle cx="70" cy="68" r="46" fill="' + LAJ + '" stroke="' + GOLD2 + '" stroke-width="1.6"/>' +
      '<circle cx="70" cy="68" r="39" fill="none" stroke="' + TURQ2 + '" stroke-width=".8" stroke-dasharray="2 2"/>' +
      palmette(70, 42, .35, 0, GOLD2) + palmette(70, 94, .35, 180, GOLD2) +
      '<text class="ftz-seal-t" x="70" y="70" text-anchor="middle" font-size="19" fill="#fff8e6">فارسی</text>' +
      '<text class="ftz-seal-s" x="70" y="88" text-anchor="middle" font-size="8.5" fill="' + GOLD3 + '">حکیمستان</text>' +
      '</svg></div>';
  }

  /* تمبر تاریخ: گرد، لاجوردی، با متن زرین */
  function stamp(date, year) {
    var ticks = '', i;
    for (i = 0; i < 48; i++) { var a = (i / 48) * Math.PI * 2; ticks += 'M' + f(80 + 66 * Math.cos(a)) + ' ' + f(80 + 66 * Math.sin(a)) + 'L' + f(80 + 69.5 * Math.cos(a)) + ' ' + f(80 + 69.5 * Math.sin(a)); }
    return '<div class="ftz-stamp"><svg viewBox="0 0 160 160" role="img" aria-label="تمبر حکیمستان" focusable="false">' +
      '<circle cx="80" cy="80" r="70" fill="none" stroke="' + LAJ + '" stroke-width="2.4"/>' +
      '<circle cx="80" cy="80" r="60" fill="none" stroke="' + GOLD + '" stroke-width="1.2"/>' +
      '<path d="' + ticks + '" stroke="' + LAJ + '" stroke-width="1" fill="none"/>' +
      '<text class="ftz-stamp-t" x="80" y="76" text-anchor="middle" font-size="16" fill="' + LAJ + '">حکیمستان</text>' +
      '<text class="ftz-stamp-y" x="80" y="95" text-anchor="middle" font-size="8.4" fill="' + INK + '">' + (year || '') + '</text>' +
      '</svg>' + (date ? '<small>' + date + '</small>' : '') + '</div>';
  }

  g.FarsiTazhib = { sheet: sheet, seal: seal, stamp: stamp };
})(typeof window !== 'undefined' ? window : this);
