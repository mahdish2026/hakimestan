/* ============================================================
   مدرسهٔ علوم — تذهیب گواهی‌نامهٔ علوم (زمرّدی، فیروزه‌ای و طلایی)
   ------------------------------------------------------------
   Everything is vector (SVG), so it stays sharp on a phone, in a PDF and on
   printed A4. Coordinates are A4 millimetres (210×297). It is deliberately
   different from the lapis-and-red Quran tazhib (games/quran5-bagh/tazhib.js):
     • کنگره: a row of small gold scallops on the outer edge (not rays)
     • A deep-emerald band with a gold «molecule» chain: benzene hexagons,
       saffron atoms and bonds, with small leaves — a scientific eslimi
     • Gold and turquoise rules (جدول)
     • Four round شمسه corner medallions, each with a gold science sign:
       atom, sprout, magnifier and flask
     • «خورشید دانش» crest at the top, a toranj at the bottom and hexagonal
       medallions on the sides
     • لچک: turquoise eslimi spirals in the four inner corners
     • A faint honeycomb ground and a faint atom-shamseh behind the text
   OloomTazhib.sheet()           → decorative layer for HakimCert (artHtml)
   OloomTazhib.seal(full)        → the gear seal «مدرسهٔ علوم»
   OloomTazhib.stamp(date, year) → the ink stamp «مهر حکیمستان» (goes under the signature)
   ============================================================ */
(function (g) {
  'use strict';
  var W = 210, H = 297;
  var f = function (n) { return (Math.round(n * 100) / 100).toString(); };
  var GOLD = 'url(#olzGold)', EM = '#0d5546', EM2 = '#16775f', DEEP = '#08362d', TURQ = '#36b9aa', SAF = '#e48a2a', CREAM = '#f6fbee';

  function star(cx, cy, r, n, inner) {
    var p = [];
    for (var i = 0; i < n * 2; i++) {
      var a = (i / (n * 2)) * Math.PI * 2 - Math.PI / 2, rr = i % 2 ? r * (inner || 0.6) : r;
      p.push(f(cx + rr * Math.cos(a)) + ' ' + f(cy + rr * Math.sin(a)));
    }
    return 'M' + p.join('L') + 'Z';
  }
  function hexPath(cx, cy, r, rot) {
    var p = [];
    for (var i = 0; i < 6; i++) { var a = (i / 6) * Math.PI * 2 + (rot || 0); p.push(f(cx + r * Math.cos(a)) + ' ' + f(cy + r * Math.sin(a))); }
    return 'M' + p.join('L') + 'Z';
  }
  function lobed(cx, cy, rx, ry, n, depth, rot) {
    var pts = [];
    for (var i = 0; i < 200; i++) {
      var t = (i / 200) * Math.PI * 2, r = 1 + depth * Math.cos(n * t);
      var x = Math.cos(t) * rx * r, y = Math.sin(t) * ry * r;
      if (rot) { var c = Math.cos(rot), s = Math.sin(rot), x2 = x * c - y * s; y = x * s + y * c; x = x2; }
      pts.push(f(cx + x) + ' ' + f(cy + y));
    }
    return 'M' + pts.join('L') + 'Z';
  }
  function petals(cx, cy, r, n, fill, core) {
    var s = '';
    for (var i = 0; i < n; i++) s += '<ellipse cx="' + f(cx) + '" cy="' + f(cy - r * 0.55) + '" rx="' + f(r * 0.28) + '" ry="' + f(r * 0.55) + '" transform="rotate(' + f(i * 360 / n) + ' ' + f(cx) + ' ' + f(cy) + ')" fill="' + fill + '"/>';
    return s + '<circle cx="' + f(cx) + '" cy="' + f(cy) + '" r="' + f(r * 0.3) + '" fill="' + core + '"/>';
  }

  /* نقش نوار: زنجیرهٔ مولکولی — حلقهٔ شش‌ضلعی، پیوند و اتم، با برگ‌های اسلیمی */
  function bandPattern(id, transform) {
    var T = 18, B = 9, m = B / 2;
    var leaf = function (x, y, up) {
      var d = up ? -1 : 1;
      return '<path d="M' + f(x - 1.7) + ' ' + f(y) + 'C' + f(x - 0.9) + ' ' + f(y + d * 2) + ' ' + f(x + 0.9) + ' ' + f(y + d * 2) + ' ' + f(x + 1.7) + ' ' + f(y) + 'C' + f(x + 0.7) + ' ' + f(y + d * 0.55) + ' ' + f(x - 0.7) + ' ' + f(y + d * 0.55) + ' ' + f(x - 1.7) + ' ' + f(y) + 'Z" fill="' + TURQ + '" stroke="' + GOLD + '" stroke-width=".18"/>';
    };
    return '<pattern id="' + id + '" width="' + T + '" height="' + B + '" patternUnits="userSpaceOnUse" patternTransform="' + transform + '">' +
      '<rect width="' + T + '" height="' + B + '" fill="url(#olzEm)"/>' +
      /* ساقهٔ موج‌دار طلایی پشت زنجیره */
      '<path d="M0 ' + m + 'C4.5 ' + f(m - 3.4) + ' 9 ' + f(m - 3.4) + ' 9 ' + m + 'S13.5 ' + f(m + 3.4) + ' 18 ' + m + '" fill="none" stroke="' + GOLD + '" stroke-width=".32" opacity=".55"/>' +
      leaf(13.5, 1.6, true) + leaf(13.5, 7.4, false) +
      /* حلقهٔ بنزنی */
      '<path d="' + hexPath(4.5, m, 3.05, Math.PI / 6) + '" fill="' + DEEP + '" stroke="' + GOLD + '" stroke-width=".55"/>' +
      '<circle cx="4.5" cy="' + m + '" r="1.55" fill="none" stroke="' + TURQ + '" stroke-width=".38"/>' +
      '<circle cx="4.5" cy="' + m + '" r=".45" fill="' + GOLD + '"/>' +
      /* پیوند و اتم */
      '<path d="M7.15 ' + m + 'H18M-1 ' + m + 'H1.85" stroke="' + GOLD + '" stroke-width=".42"/>' +
      '<circle cx="13.5" cy="' + m + '" r="1.25" fill="' + SAF + '" stroke="' + GOLD + '" stroke-width=".3"/>' +
      '<circle cx="13.1" cy="' + f(m - 0.4) + '" r=".35" fill="#ffe2b0"/>' +
      '</pattern>';
  }

  /* نشانه‌های علمی داخل شمسهٔ گوشه‌ها (خط طلایی) */
  function icon(kind, cx, cy, s) {
    var st = ' fill="none" stroke="' + GOLD + '" stroke-width="' + f(0.42 * s) + '" stroke-linecap="round" stroke-linejoin="round"';
    var T = function (d) { return '<g transform="translate(' + f(cx) + ' ' + f(cy) + ') scale(' + f(s) + ')">' + d + '</g>'; };
    var w = ' fill="none" stroke="' + GOLD + '" stroke-width=".42" stroke-linecap="round" stroke-linejoin="round"';
    if (kind === 'atom') return T('<ellipse rx="4.4" ry="1.6"' + w + '/><ellipse rx="4.4" ry="1.6" transform="rotate(60)"' + w + '/><ellipse rx="4.4" ry="1.6" transform="rotate(120)"' + w + '/><circle r=".95" fill="' + SAF + '" stroke="' + GOLD + '" stroke-width=".25"/>');
    if (kind === 'sprout') return T('<path d="M0 4.2V-.6"' + w + '/><path d="M0 .6C-.4-2.4-2.6-3.6-4-3.1C-3.9-1.3-2.2.5 0 .6Z" fill="' + TURQ + '" stroke="' + GOLD + '" stroke-width=".3"/><path d="M0-.6C.3-3.2 2.2-4.4 3.8-4C3.9-2 2.1-.6 0-.6Z" fill="' + TURQ + '" stroke="' + GOLD + '" stroke-width=".3"/><path d="M-3 4.2H3"' + w + '/>');
    if (kind === 'lens') return T('<circle cx="-.9" cy="-.9" r="2.6"' + w + '/><circle cx="-.9" cy="-.9" r="1.5" fill="' + TURQ + '" opacity=".55"/><path d="M1 1L3.9 3.9"' + w.replace('.42', '.85') + '/>');
    return T('<path d="M-1.1-3.9H1.1M-.75-3.9V-1L-3.3 3.1C-3.6 3.7-3.2 4.2-2.6 4.2H2.6C3.2 4.2 3.6 3.7 3.3 3.1L.75-1V-3.9"' + w + '/><path d="M-2.3 1.6H2.3L3 3.1C3.2 3.5 2.9 3.7 2.6 3.7H-2.6C-2.9 3.7-3.2 3.5-3 3.1Z" fill="' + TURQ + '"/><circle cx="-.6" cy="2.4" r=".35" fill="' + CREAM + '"/><circle cx=".8" cy="2.9" r=".25" fill="' + CREAM + '"/>');
  }

  function sheet() {
    var o = 6, b = 9, i1 = o + b; /* نوار از ۶ تا ۱۵ میلی‌متر */
    var s = '<svg class="olz-svg" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false"><defs>' +
      '<linearGradient id="olzGold" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="50" y2="50" spreadMethod="reflect"><stop offset="0" stop-color="#946318"/><stop offset=".38" stop-color="#e2b54a"/><stop offset=".52" stop-color="#fff3c2"/><stop offset=".68" stop-color="#d9a63c"/><stop offset="1" stop-color="#9a6a1d"/></linearGradient>' +
      '<linearGradient id="olzEm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + EM2 + '"/><stop offset="1" stop-color="' + EM + '"/></linearGradient>' +
      '<radialGradient id="olzMed" cx=".5" cy=".42" r=".62"><stop offset="0" stop-color="#22927a"/><stop offset="1" stop-color="' + DEEP + '"/></radialGradient>' +
      /* زمینهٔ کندوی کم‌رنگ */
      '<pattern id="olzHive" width="10.392" height="18" patternUnits="userSpaceOnUse"><path d="' + hexPath(5.196, 3, 3, Math.PI / 6) + 'M0 12L0 12' + '" fill="none" stroke="' + EM2 + '" stroke-width=".22"/><path d="' + hexPath(0, 12, 3, Math.PI / 6) + hexPath(10.392, 12, 3, Math.PI / 6).replace('M', 'M') + '" fill="none" stroke="' + EM2 + '" stroke-width=".22"/><circle cx="5.196" cy="3" r=".45" fill="#b8862b"/></pattern>' +
      bandPattern('olzBandT', 'translate(0 ' + o + ')') + bandPattern('olzBandB', 'translate(0 ' + (H - i1) + ')') +
      bandPattern('olzBandL', 'translate(' + i1 + ' 0) rotate(90)') + bandPattern('olzBandR', 'translate(' + (W - o) + ' 0) rotate(90)') +
      '</defs>';

    /* کنگره: کمان‌های کوچک طلایی روی لبهٔ بیرونی */
    var sc = '';
    for (var x = 9; x <= W - 9; x += 3) { sc += 'M' + f(x - 1.5) + ' ' + f(o - 0.8) + 'A1.5 1.5 0 0 1 ' + f(x + 1.5) + ' ' + f(o - 0.8); sc += 'M' + f(x - 1.5) + ' ' + f(H - o + 0.8) + 'A1.5 1.5 0 0 0 ' + f(x + 1.5) + ' ' + f(H - o + 0.8); }
    for (var y = 9; y <= H - 9; y += 3) { sc += 'M' + f(o - 0.8) + ' ' + f(y - 1.5) + 'A1.5 1.5 0 0 0 ' + f(o - 0.8) + ' ' + f(y + 1.5); sc += 'M' + f(W - o + 0.8) + ' ' + f(y - 1.5) + 'A1.5 1.5 0 0 1 ' + f(W - o + 0.8) + ' ' + f(y + 1.5); }
    s += '<path d="' + sc + '" fill="none" stroke="' + GOLD + '" stroke-width=".38"/>';
    var dots = '';
    for (var x2 = 10.5; x2 <= W - 10.5; x2 += 3) dots += '<circle cx="' + f(x2) + '" cy="' + f(o - 2.9) + '" r=".32"/><circle cx="' + f(x2) + '" cy="' + f(H - o + 2.9) + '" r=".32"/>';
    for (var y2 = 10.5; y2 <= H - 10.5; y2 += 3) dots += '<circle cx="' + f(o - 2.9) + '" cy="' + f(y2) + '" r=".32"/><circle cx="' + f(W - o + 2.9) + '" cy="' + f(y2) + '" r=".32"/>';
    s += '<g fill="' + TURQ + '" opacity=".8">' + dots + '</g>';

    /* زمینهٔ کندو و شمسهٔ اتمی پشت متن */
    s += '<rect x="' + (i1 + 1.6) + '" y="' + (i1 + 1.6) + '" width="' + (W - 2 * i1 - 3.2) + '" height="' + (H - 2 * i1 - 3.2) + '" fill="url(#olzHive)" opacity=".1"/>';
    var cx0 = 105, cy0 = 160;
    s += '<g class="olz-mark" opacity=".1"><circle cx="' + cx0 + '" cy="' + cy0 + '" r="62" fill="none" stroke="' + GOLD + '" stroke-width=".9"/>' +
      '<circle cx="' + cx0 + '" cy="' + cy0 + '" r="58" fill="none" stroke="' + EM2 + '" stroke-width=".4" stroke-dasharray="1.4 1"/>' +
      '<path d="' + star(cx0, cy0, 54, 12, 0.82) + '" fill="none" stroke="' + GOLD + '" stroke-width=".6"/>' +
      '<g fill="none" stroke="' + EM2 + '" stroke-width="1.1"><ellipse cx="' + cx0 + '" cy="' + cy0 + '" rx="44" ry="15"/><ellipse cx="' + cx0 + '" cy="' + cy0 + '" rx="44" ry="15" transform="rotate(60 ' + cx0 + ' ' + cy0 + ')"/><ellipse cx="' + cx0 + '" cy="' + cy0 + '" rx="44" ry="15" transform="rotate(120 ' + cx0 + ' ' + cy0 + ')"/></g>' +
      petals(cx0, cy0, 10, 12, GOLD, SAF) + '</g>';

    /* لچک: مارپیچ اسلیمی فیروزه‌ای در گوشه‌های داخلی */
    var lach = function (cx, cy, sx, sy) {
      return '<g transform="translate(' + cx + ' ' + cy + ') scale(' + sx + ' ' + sy + ')">' +
        '<path d="M0 0H19C19 7 14 11 9.5 10C10.5 14.5 7 19 0 19Z" fill="#e6f4ec" opacity=".85" stroke="' + GOLD + '" stroke-width=".45"/>' +
        '<path d="M2.5 15C3 9 7 5 13.5 3.2M5 15.5C6.5 11.5 9 9.2 12.6 8.2" fill="none" stroke="' + TURQ + '" stroke-width=".55" stroke-linecap="round"/>' +
        '<path d="M13.5 3.2c1.4-.4 2.4.6 1.9 1.8-.5 1.1-2 1-2.3 0" fill="none" stroke="' + TURQ + '" stroke-width=".5" stroke-linecap="round"/>' +
        '<path d="M8.6 6.4C7.6 4.8 8.2 3.1 9.8 2.6C10.4 4.2 9.9 5.7 8.6 6.4Z" fill="' + GOLD + '"/>' +
        '<path d="' + hexPath(4.4, 4.4, 2.5, Math.PI / 6) + '" fill="' + EM + '" stroke="' + GOLD + '" stroke-width=".35"/><circle cx="4.4" cy="4.4" r=".9" fill="' + SAF + '"/></g>';
    };
    var ic = i1 + 2;
    s += lach(ic, ic, 1, 1) + lach(W - ic, ic, -1, 1) + lach(ic, H - ic, 1, -1) + lach(W - ic, H - ic, -1, -1);

    /* نوار اصلی و جدول‌ها */
    s += '<rect x="' + (o - 0.9) + '" y="' + (o - 0.9) + '" width="' + (W - 2 * o + 1.8) + '" height="' + (H - 2 * o + 1.8) + '" fill="none" stroke="' + TURQ + '" stroke-width=".35"/>';
    s += '<rect x="0" y="' + o + '" width="' + W + '" height="' + b + '" fill="url(#olzBandT)"/><rect x="0" y="' + (H - i1) + '" width="' + W + '" height="' + b + '" fill="url(#olzBandB)"/>';
    s += '<rect x="' + o + '" y="' + i1 + '" width="' + b + '" height="' + (H - 2 * i1) + '" fill="url(#olzBandL)"/><rect x="' + (W - i1) + '" y="' + i1 + '" width="' + b + '" height="' + (H - 2 * i1) + '" fill="url(#olzBandR)"/>';
    s += '<rect x="' + o + '" y="' + o + '" width="' + (W - 2 * o) + '" height="' + (H - 2 * o) + '" fill="none" stroke="' + GOLD + '" stroke-width=".75"/>';
    s += '<rect x="' + i1 + '" y="' + i1 + '" width="' + (W - 2 * i1) + '" height="' + (H - 2 * i1) + '" fill="none" stroke="' + GOLD + '" stroke-width=".75"/>';
    s += '<rect x="' + (i1 + 0.8) + '" y="' + (i1 + 0.8) + '" width="' + (W - 2 * i1 - 1.6) + '" height="' + (H - 2 * i1 - 1.6) + '" fill="none" stroke="' + TURQ + '" stroke-width=".4"/>';
    s += '<rect x="' + (i1 + 1.45) + '" y="' + (i1 + 1.45) + '" width="' + (W - 2 * i1 - 2.9) + '" height="' + (H - 2 * i1 - 2.9) + '" fill="none" stroke="' + GOLD + '" stroke-width=".22"/>';

    var mid = o + b / 2;
    /* «خورشید دانش» بالای برگه */
    var rays = '';
    for (var k = 0; k <= 16; k++) {
      var a = Math.PI + (k / 16) * Math.PI, a2 = a + Math.PI / 32, R = k % 2 ? 11 : 12.8;
      if (k < 16) rays += (k ? 'L' : 'M') + f(105 + R * Math.cos(a)) + ' ' + f(mid + 1 + R * Math.sin(a)) + 'L' + f(105 + 8.6 * Math.cos(a2)) + ' ' + f(mid + 1 + 8.6 * Math.sin(a2));
    }
    s += '<path d="' + rays + 'L' + f(105 + 12.8) + ' ' + f(mid + 1) + 'Z" fill="' + GOLD + '" stroke="#7a5214" stroke-width=".25"/>';
    s += '<circle cx="105" cy="' + f(mid + 1) + '" r="8.5" fill="url(#olzMed)" stroke="' + GOLD + '" stroke-width=".9"/>';
    s += '<circle cx="105" cy="' + f(mid + 1) + '" r="7" fill="none" stroke="' + TURQ + '" stroke-width=".3" stroke-dasharray=".9 .7"/>';
    s += icon('atom', 105, mid + 1, 1.15);
    /* ترنج پایین */
    s += '<path d="' + lobed(105, H - mid, 15, 6.6, 12, 0.07, 0) + '" fill="' + GOLD + '" stroke="#7a5214" stroke-width=".3"/>' +
      '<path d="' + lobed(105, H - mid, 11.5, 4.6, 12, 0.06, 0) + '" fill="' + DEEP + '" stroke="' + CREAM + '" stroke-width=".25"/>' + petals(105, H - mid, 3, 8, GOLD, SAF);
    /* شش‌ضلعی‌های کنار */
    var side = function (cx, cy) {
      return '<path d="' + hexPath(cx, cy, 8.6, 0) + '" fill="' + GOLD + '" stroke="#7a5214" stroke-width=".3"/>' +
        '<path d="' + hexPath(cx, cy, 6.8, 0) + '" fill="url(#olzMed)" stroke="' + CREAM + '" stroke-width=".25"/>' +
        '<path d="' + star(cx, cy, 5.2, 6, 0.55) + '" fill="none" stroke="' + GOLD + '" stroke-width=".35"/>' + petals(cx, cy, 2.3, 6, GOLD, SAF);
    };
    s += side(mid, H / 2) + side(W - mid, H / 2);

    /* شمسهٔ گرد گوشه‌ها با نشانه‌های علمی */
    var corner = function (cx, cy, kind) {
      return '<path d="' + star(cx, cy, 10.6, 12, 0.84) + '" fill="' + GOLD + '" stroke="#7a5214" stroke-width=".3"/>' +
        '<circle cx="' + cx + '" cy="' + cy + '" r="8.2" fill="url(#olzMed)" stroke="' + GOLD + '" stroke-width=".6"/>' +
        '<circle cx="' + cx + '" cy="' + cy + '" r="7" fill="none" stroke="' + TURQ + '" stroke-width=".3"/>' + icon(kind, cx, cy, 1.15);
    };
    var cc = o + b / 2;
    s += corner(W - cc, cc, 'atom') + corner(cc, cc, 'sprout') + corner(W - cc, H - cc, 'lens') + corner(cc, H - cc, 'flask');
    return s + '</svg>';
  }

  /* مهر چرخ‌دنده‌ای «مدرسهٔ علوم» */
  function seal(full) {
    var teeth = '', N = 18;
    for (var i = 0; i < N; i++) {
      var a0 = (i / N) * Math.PI * 2, w = Math.PI / N * 0.55;
      [[a0 - w, 50], [a0 - w * 0.7, 60], [a0 + w * 0.7, 60], [a0 + w, 50]].forEach(function (p, j) {
        teeth += (i || j ? 'L' : 'M') + f(70 + p[1] * Math.cos(p[0])) + ' ' + f(68 + p[1] * Math.sin(p[0]));
      });
      var a1 = a0 + Math.PI / N;
      teeth += 'L' + f(70 + 50 * Math.cos(a1)) + ' ' + f(68 + 50 * Math.sin(a1));
    }
    var label = 'مدرسهٔ علوم', sub = full ? 'مهر دانشمند کوچک' : 'مهر پیشرفت';
    return '<div class="hk-a4-seal olz-seal"><svg viewBox="0 0 140 168" role="img" aria-label="' + 'نشان ' + label + ' — ' + sub + '" focusable="false"><defs>' +
      '<linearGradient id="olzSg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff1bf"/><stop offset=".5" stop-color="#e2b54a"/><stop offset="1" stop-color="#946318"/></linearGradient>' +
      '<linearGradient id="olzSr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3cc4b4"/><stop offset="1" stop-color="#127466"/></linearGradient></defs>' +
      '<path d="M50 104l-15 56 22-10 11 18 12-58z" fill="url(#olzSr)"/><path d="M90 104l15 56-22-10-11 18-12-58z" fill="url(#olzSr)"/>' +
      '<path d="' + teeth + 'Z" fill="url(#olzSg)" stroke="#7a5214" stroke-width="1"/>' +
      '<circle cx="70" cy="68" r="44" fill="' + DEEP + '" stroke="url(#olzSg)" stroke-width="4"/>' +
      '<circle cx="70" cy="68" r="37.5" fill="none" stroke="#e2b54a" stroke-width="1" stroke-dasharray="2.5 2.5"/>' +
      '<g transform="translate(70 56)" fill="none" stroke="#f3d27a" stroke-width="1.6"><ellipse rx="17" ry="6.2"/><ellipse rx="17" ry="6.2" transform="rotate(60)"/><ellipse rx="17" ry="6.2" transform="rotate(120)"/><circle r="3.6" fill="' + SAF + '" stroke="#f3d27a" stroke-width="1"/></g>' +
      '<text x="70" y="88" text-anchor="middle" font-size="12.5" font-weight="900" font-family="Vazirmatn, Tahoma, sans-serif" fill="#fff1c9">' + label + '</text>' +
      '<text x="70" y="100" text-anchor="middle" font-size="7.2" font-weight="800" font-family="Vazirmatn, Tahoma, sans-serif" fill="#9fe6d9">علوم تجربی پنجم</text>' +
      '</svg><small>' + sub + '</small></div>';
  }

  /* «مهر حکیمستان»: مهر جوهری گرد، زیر امضا (کمی کج، مثل مهر واقعی) */
  var sq = 0;
  function stamp(date, year) {
    var id = 'olzSt' + (++sq), C = '#5b2f91';
    var ticks = '';
    for (var i = 0; i < 48; i++) { var a = (i / 48) * Math.PI * 2; ticks += 'M' + f(80 + 66 * Math.cos(a)) + ' ' + f(80 + 66 * Math.sin(a)) + 'L' + f(80 + 69.5 * Math.cos(a)) + ' ' + f(80 + 69.5 * Math.sin(a)); }
    return '<div class="olz-stamp"><svg viewBox="0 0 160 160" role="img" aria-label="مهر سامانهٔ آموزشی حکیمستان" focusable="false"><defs>' +
      '<path id="' + id + 't" d="M27 80A53 53 0 0 1 133 80"/><path id="' + id + 'b" d="M22 80A58 58 0 0 0 138 80"/>' +
      '<filter id="' + id + 'f" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="7" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -.75 1.2" result="m"/><feComposite in="SourceGraphic" in2="m" operator="in"/></filter></defs>' +
      '<g filter="url(#' + id + 'f)" fill="none" stroke="' + C + '">' +
      '<circle cx="80" cy="80" r="74" stroke-width="3.2"/><circle cx="80" cy="80" r="70.5" stroke-width=".9"/><path d="' + ticks + '" stroke-width="1"/>' +
      '<circle cx="80" cy="80" r="40" stroke-width="1.6"/><circle cx="80" cy="80" r="36.5" stroke-width=".7" stroke-dasharray="2 1.6"/>' +
      '<g fill="' + C + '" stroke="none" font-family="Vazirmatn, Tahoma, sans-serif" font-weight="900">' +
        '<text font-size="12.6"><textPath href="#' + id + 't" startOffset="50%" text-anchor="middle">سامانهٔ آموزشی حکیمستان</textPath></text>' +
        '<text font-size="10.4"><textPath href="#' + id + 'b" startOffset="50%" text-anchor="middle">مدرسهٔ علوم پنجم دبستان</textPath></text>' +
        '<path d="' + star(17, 80, 4.2, 5, 0.45) + star(143, 80, 4.2, 5, 0.45) + '"/>' +
        '<path d="' + star(80, 60, 7.5, 8, 0.55) + '"/>' +
        '<text x="80" y="85" text-anchor="middle" font-size="14.5">حکیمستان</text>' +
        '<text x="80" y="101" text-anchor="middle" font-size="8.4" font-weight="800">' + (year || '') + '</text>' +
      '</g></g></svg>' + (date ? '<small>' + date + '</small>' : '') + '</div>';
  }

  g.OloomTazhib = { sheet: sheet, seal: seal, stamp: stamp };
})(typeof window !== 'undefined' ? window : this);
