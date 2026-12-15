/* ============================================================
   مدرسهٔ ریاضی — تذهیب تصویری و مهرهای اختصاصی گواهی‌نامه
   ------------------------------------------------------------
   • قاب و پس‌زمینهٔ تذهیب: تصویر باکیفیت A4 (games/math-chapter/img/tazhib-frame.jpg)
     با تذهیب اصیل ایرانی (لاجوردی، فیروزه‌ای و ورق طلا) + ابزارها و شکل‌های ریاضی در حاشیه
     و نقش‌مایه‌های کم‌رنگ هندسی و ریاضی در پس‌زمینهٔ عاجی
   • مهر روبانی پرگار و نقالهٔ «مدرسهٔ ریاضی» (برداری SVG)
   • مهر جوهری گرد «سامانهٔ آموزشی حکیمستان — مدرسهٔ ریاضی» (برداری SVG)
   ============================================================ */
(function (g) {
  'use strict';
  var f = function (n) { return (Math.round(n * 100) / 100).toString(); };
  var FA = '۰۱۲۳۴۵۶۷۸۹';
  var fa = function (v) { return String(v == null ? '' : v).replace(/\d/g, function (d) { return FA[d]; }); };
  var DEEP = '#0c1b42', AMB = '#e08b22';

  function star(cx, cy, r, n, inner) {
    var p = [];
    for (var i = 0; i < n * 2; i++) {
      var a = (i / (n * 2)) * Math.PI * 2 - Math.PI / 2;
      var rr = i % 2 ? r * (inner || 0.56) : r;
      p.push(f(cx + rr * Math.cos(a)) + ' ' + f(cy + rr * Math.sin(a)));
    }
    return 'M' + p.join('L') + 'Z';
  }

  /* تصویر تذهیب تمام‌صفحه A4 (مسیر نسبی از games/math-ch*-end.html) */
  function sheet(imgSrc) {
    var src = imgSrc || 'math-chapter/img/tazhib-frame.jpg';
    return '<img class="mtz-img" src="' + src + '" alt="" aria-hidden="true" decoding="async">';
  }

  /* مهر روبانی پرگار و نقالهٔ «مدرسهٔ ریاضی» */
  function seal(full, chapterNum) {
    var label = 'مدرسهٔ ریاضی';
    var sub = full ? 'مهر ریاضی‌دان کوچک' : 'مهر تسلط فصل';
    var line2 = chapterNum ? ('ریاضی پنجم · فصل ' + fa(chapterNum)) : 'ریاضی پایهٔ پنجم';
    var ticks = '';
    for (var i = 0; i < 24; i++) {
      var a = (i / 24) * Math.PI * 2;
      ticks += 'M' + f(70 + 36 * Math.cos(a)) + ' ' + f(68 + 36 * Math.sin(a)) + 'L' + f(70 + 39.5 * Math.cos(a)) + ' ' + f(68 + 39.5 * Math.sin(a));
    }
    return '<div class="hk-a4-seal mtz-seal"><svg viewBox="0 0 140 168" role="img" aria-label="نشان ' + label + ' — ' + sub + '" focusable="false"><defs>' +
      '<linearGradient id="mtzSg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff2c2"/><stop offset=".5" stop-color="#e5b84b"/><stop offset="1" stop-color="#8b5a12"/></linearGradient>' +
      '<linearGradient id="mtzSr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2563eb"/><stop offset="1" stop-color="#132659"/></linearGradient></defs>' +
      '<path d="M50 104l-16 56 22-10 11 18 12-58z" fill="url(#mtzSr)" stroke="url(#mtzSg)" stroke-width="1.2"/>' +
      '<path d="M90 104l16 56-22-10-11 18-12-58z" fill="url(#mtzSr)" stroke="url(#mtzSg)" stroke-width="1.2"/>' +
      '<path d="' + star(70, 68, 60, 16, 0.84) + '" fill="url(#mtzSg)" stroke="#734a0f" stroke-width="1"/>' +
      '<circle cx="70" cy="68" r="45" fill="' + DEEP + '" stroke="url(#mtzSg)" stroke-width="4"/>' +
      '<path d="' + ticks + '" stroke="#38bdf8" stroke-width="1.1" opacity=".7"/>' +
      '<g transform="translate(70 48) scale(.92)" fill="none" stroke="#f5d47a" stroke-width="1.7" stroke-linecap="round">' +
        '<path d="' + star(0, 0, 16, 8, 0.65) + '" stroke="#38bdf8" stroke-width=".9" opacity=".65"/>' +
        '<circle cx="0" cy="-11" r="3.2" fill="' + AMB + '" stroke="#f5d47a" stroke-width="1.4"/>' +
        '<path d="M-2-8L-10 13M2-8L10 13"/><path d="M-9 5A11 11 0 0 0 9 5" stroke-width="1.3"/>' +
      '</g>' +
      '<text x="70" y="83" text-anchor="middle" font-size="12.5" font-weight="900" font-family="Vazirmatn, Tahoma, sans-serif" fill="#fff3cc">' + label + '</text>' +
      '<text x="70" y="96.5" text-anchor="middle" font-size="8.0" font-weight="800" font-family="Vazirmatn, Tahoma, sans-serif" fill="#bae6fd">' + line2 + '</text>' +
      '</svg><small>' + sub + '</small></div>';
  }

  /* مهر جوهری گرد و کج «حکیمستان — مدرسهٔ ریاضی» */
  var sq = 0;
  function stamp(date, year) {
    var id = 'mtzSt' + (++sq), C = '#1d3c85';
    var ticks = '';
    for (var i = 0; i < 48; i++) {
      var a = (i / 48) * Math.PI * 2;
      ticks += 'M' + f(80 + 66 * Math.cos(a)) + ' ' + f(80 + 66 * Math.sin(a)) + 'L' + f(80 + 69.5 * Math.cos(a)) + ' ' + f(80 + 69.5 * Math.sin(a));
    }
    return '<div class="mtz-stamp"><svg viewBox="0 0 160 160" role="img" aria-label="مهر سامانهٔ آموزشی حکیمستان — مدرسهٔ ریاضی" focusable="false"><defs>' +
      '<path id="' + id + 't" d="M27 80A53 53 0 0 1 133 80"/><path id="' + id + 'b" d="M22 80A58 58 0 0 0 138 80"/>' +
      '<filter id="' + id + 'f" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="11" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -.75 1.2" result="m"/><feComposite in="SourceGraphic" in2="m" operator="in"/></filter></defs>' +
      '<g filter="url(#' + id + 'f)" fill="none" stroke="' + C + '">' +
      '<circle cx="80" cy="80" r="74" stroke-width="3.2"/><circle cx="80" cy="80" r="70.5" stroke-width=".9"/><path d="' + ticks + '" stroke-width="1"/>' +
      '<circle cx="80" cy="80" r="40" stroke-width="1.6"/><circle cx="80" cy="80" r="36.5" stroke-width=".7" stroke-dasharray="2 1.6"/>' +
      '<g fill="' + C + '" stroke="none" font-family="Vazirmatn, Tahoma, sans-serif" font-weight="900">' +
        '<text font-size="12.4"><textPath href="#' + id + 't" startOffset="50%" text-anchor="middle">سامانهٔ آموزشی حکیمستان</textPath></text>' +
        '<text font-size="10.2"><textPath href="#' + id + 'b" startOffset="50%" text-anchor="middle">مدرسهٔ ریاضی پنجم دبستان</textPath></text>' +
        '<path d="' + star(17, 80, 4.4, 8, 0.5) + star(143, 80, 4.4, 8, 0.5) + '"/>' +
        '<path d="' + star(80, 59, 7.8, 8, 0.52) + '"/>' +
        '<text x="80" y="85" text-anchor="middle" font-size="14.5">حکیمستان</text>' +
        '<text x="80" y="101" text-anchor="middle" font-size="8.4" font-weight="800">' + (year || '') + '</text>' +
      '</g></g></svg>' + (date ? '<small>' + date + '</small>' : '') + '</div>';
  }

  g.MathTazhib = { sheet: sheet, seal: seal, stamp: stamp };
})(typeof window !== 'undefined' ? window : this);
