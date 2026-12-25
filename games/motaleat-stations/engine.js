/* ============================================================
   ایستگاه پایان فصل مطالعات اجتماعی پنجم — MOTST
   بازی‌های تصویری (صحنهٔ SVG برای هر موقعیت + گزینه‌های گرافیکی)،
   آزمون حرفه‌ای با مرور پاسخ‌ها و گواهی‌نامه.
   پیشرفت: localStorage['hakim.motst.v1'] · قبولی: score/total ≥ 0.7
   ============================================================ */
(function (g) {
  'use strict';
  var KEY = 'hakim.motst.v1', PASS = 0.7, DEFS = {}, D = null, root = null, tab = 'games', toastEl = null;

  var fa = function (v) { return String(v == null ? '' : v).replace(/\d/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'[d]; }); };
  var esc = function (v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); };
  var el = function (t, c, h) { var n = document.createElement(t); if (c) n.className = c; if (h != null) n.innerHTML = h; return n; };
  var qs = function (s, b) { return (b || document).querySelector(s); };
  /* ترتیب تصادفی گزینه‌ها: پاسخ درست همیشه جای ثابت نباشد */
  function mix(n) {
    var a = [], i;
    for (i = 0; i < n; i++) a.push(i);
    for (i = n - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function clearBody() { [].forEach.call(root.children, function (c) { if (!c.classList.contains('st-tabs')) c.remove(); }); }
  function swap(oldN, newN, fallback) {
    if (oldN && oldN.parentNode) oldN.parentNode.replaceChild(newN, oldN);
    else if (fallback) fallback.appendChild(newN);
  }
  var KEYS = ['۱', '۲', '۳', '۴'];

  /* ---------- تصویرسازی ---------- */
  function svg(w, h, inner) { return '<svg viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-hidden="true" preserveAspectRatio="xMidYMid meet">' + inner + '</svg>'; }
  var SKIN = '#f0c6a2', SHIRT = ['#3d8a72', '#c08b32', '#6a86b8', '#a8763f'];
  function person(x, y, s, shirt, flip) {
    s = s || 1;
    return '<g transform="translate(' + x + ',' + y + ') scale(' + (flip ? -s : s) + ',' + s + ')">' +
      '<path d="M-19 40 q0 -26 19 -26 q19 0 19 26 z" fill="' + (shirt || SHIRT[0]) + '"/>' +
      '<circle cx="0" cy="-2" r="15" fill="' + SKIN + '"/>' +
      '<path d="M-15 -6 q15 -16 30 0 q-4 -14 -15 -14 q-11 0 -15 14z" fill="#3a2b22"/>' +
      '<circle cx="-5" cy="0" r="1.8" fill="#2b2118"/><circle cx="5" cy="0" r="1.8" fill="#2b2118"/>' +
      '<path d="M-5 7 q5 4 10 0" stroke="#2b2118" stroke-width="1.6" fill="none" stroke-linecap="round"/>' +
      '</g>';
  }
  function heart(x, y, s, col) {
    return '<path transform="translate(' + x + ',' + y + ') scale(' + (s || 1) + ')" d="M0 12 C-14 2 -16 -8 -8 -11 C-3 -13 0 -9 0 -6 C0 -9 3 -13 8 -11 C16 -8 14 2 0 12Z" fill="' + (col || '#e2607a') + '"/>';
  }
  function bad(x, y, s) {
    return '<g transform="translate(' + x + ',' + y + ') scale(' + (s || 1) + ')" stroke="#c0392b" stroke-width="4" stroke-linecap="round"><path d="M-9 -9 L9 9"/><path d="M9 -9 L-9 9"/></g>';
  }
  function spark(x, y, s, col) {
    return '<g transform="translate(' + x + ',' + y + ') scale(' + (s || 1) + ')" fill="' + (col || '#e7c07a') + '"><path d="M0 -9 L3 -2 L10 0 L3 2 L0 9 L-3 2 L-10 0 L-3 -2Z"/></g>';
  }

  /* چهره‌های احساس */
  function face(kind, r) {
    var ink = '#2b2118', mouth, brows = '', extra = '', col = '#ffd9a8';
    if (kind === 'joy') { mouth = 'M-11 4 q11 13 22 0'; extra = '<circle cx="-16" cy="8" r="4" fill="#f3a3b3" opacity=".7"/><circle cx="16" cy="8" r="4" fill="#f3a3b3" opacity=".7"/>'; }
    else if (kind === 'sad') { mouth = 'M-11 10 q11 -12 22 0'; brows = '<path d="M-14 -12 q6 -4 11 1" stroke="' + ink + '" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M14 -12 q-6 -4 -11 1" stroke="' + ink + '" stroke-width="2.4" fill="none" stroke-linecap="round"/>'; extra = '<path d="M18 2 q3 7 0 9 q-3 -2 0 -9" fill="#79b6e8"/>'; }
    else if (kind === 'anger') { mouth = 'M-10 10 q10 -8 20 0'; brows = '<path d="M-15 -14 L-4 -8" stroke="' + ink + '" stroke-width="2.6" stroke-linecap="round"/><path d="M15 -14 L4 -8" stroke="' + ink + '" stroke-width="2.6" stroke-linecap="round"/>'; extra = '<path d="M-22 -18 l6 4 -6 4" fill="#e2607a" opacity=".8"/>'; }
    else if (kind === 'fear') { mouth = 'M-5.5 4 a5.5 7.5 0 1 0 11 0 a5.5 7.5 0 1 0 -11 0'; brows = '<path d="M-14 -13 q7 -2 11 3" stroke="' + ink + '" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M14 -13 q-7 -2 -11 3" stroke="' + ink + '" stroke-width="2.4" fill="none" stroke-linecap="round"/>'; }
    else if (kind === 'shy') { mouth = 'M-8 6 q8 7 16 0'; extra = '<circle cx="-17" cy="6" r="6" fill="#f08fa4" opacity=".75"/><circle cx="17" cy="6" r="6" fill="#f08fa4" opacity=".75"/>'; }
    else { mouth = 'M-6 5 a6 8 0 1 0 12 0 a6 8 0 1 0 -12 0'; brows = '<path d="M-14 -16 q7 -4 11 0" stroke="' + ink + '" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M14 -16 q-7 -4 -11 0" stroke="' + ink + '" stroke-width="2.4" fill="none" stroke-linecap="round"/>'; }
    return svg(100, 100,
      '<circle cx="50" cy="50" r="46" fill="' + col + '" stroke="#c98f52" stroke-width="3"/>' +
      '<g transform="translate(50,50)">' + brows +
      '<circle cx="-14" cy="-4" r="4.6" fill="' + ink + '"/><circle cx="14" cy="-4" r="4.6" fill="' + ink + '"/>' +
      '<path d="' + mouth + '" stroke="' + ink + '" stroke-width="3" fill="none" stroke-linecap="round"/>' + extra + '</g>');
  }

  /* صحنهٔ موقعیت */
  function scene(kind) {
    var bg = '<rect width="360" height="230" fill="url(#stsky)"/>' +
      '<defs><linearGradient id="stsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eaf6f1"/><stop offset="1" stop-color="#fdf6e8"/></linearGradient></defs>' +
      '<circle cx="300" cy="42" r="26" fill="#f6d98a" opacity=".55"/>' +
      '<path d="M0 196 q90 -22 180 0 q100 26 180 -6 v40 H0Z" fill="#dcece2"/>';
    var art = '';
    if (kind === 'tv') art = '<g transform="translate(96,64)"><rect width="168" height="106" rx="12" fill="#2f4a58"/><rect x="9" y="9" width="150" height="88" rx="8" fill="#8fd3e8"/>' +
      '<path d="M40 52 q22 -18 44 0 q22 18 44 0" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".8"/></g>' +
      '<g transform="translate(286,52)"><path d="M0 0 l-16 22 h12 l-8 24 24 -30 h-12z" fill="#e7c07a" stroke="#c08b32" stroke-width="2"/></g>';
    else if (kind === 'friends') art = person(112, 138, 1.35, '#3d8a72') + person(248, 138, 1.35, '#c08b32', true) +
      '<path d="M168 96 q22 -26 44 0" stroke="#c08b32" stroke-width="3" fill="none" stroke-dasharray="6 6"/>' + heart(180, 78, 1.1);
    else if (kind === 'gift') art = '<g transform="translate(126,92)"><rect width="108" height="78" rx="8" fill="#e7b9c6"/><rect y="26" width="108" height="14" fill="#c08b32" opacity=".8"/>' +
      '<rect x="46" width="16" height="78" fill="#c08b32" opacity=".8"/><path d="M54 0 q-26 -22 -34 -6 q-6 14 34 6z" fill="#c08b32"/><path d="M54 0 q26 -22 34 -6 q6 14 -34 6z" fill="#c08b32"/></g>' + spark(258, 84, 1.1);
    else if (kind === 'sound') art = '<g transform="translate(120,96)"><path d="M0 0 h20 l26 -22 v68 l-26 -22 H0z" fill="#6a86b8"/></g>' +
      '<g stroke="#c08b32" stroke-width="4" fill="none" stroke-linecap="round"><path d="M182 78 q18 18 0 36"/><path d="M198 66 q28 30 0 60"/></g>' + person(268, 140, 1.2, '#a8763f', true);
    else if (kind === 'prize') art = '<g transform="translate(96,74)"><rect width="150" height="100" rx="10" fill="#fffdf8" stroke="#c08b32" stroke-width="3"/>' +
      '<path d="M18 30 h114 M18 50 h114 M18 70 h78" stroke="#d9d3c3" stroke-width="4" stroke-linecap="round"/></g>' + spark(270, 76, 1.5) + spark(296, 112, 1.1);
    else if (kind === 'class') art = '<g transform="translate(56,44)"><rect width="248" height="74" rx="8" fill="#2f5c4c"/><path d="M22 26 h96 M22 46 h150" stroke="#eaf6f1" stroke-width="5" stroke-linecap="round" opacity=".85"/></g>' + person(96, 168, 1.15) + person(180, 168, 1.15, '#c08b32') + person(264, 168, 1.15, '#6a86b8');
    else if (kind === 'dark') art = '<g transform="translate(84,54)"><circle cx="0" cy="0" r="30" fill="#f6e4b6"/><circle cx="12" cy="-8" r="26" fill="#eaf6f1"/></g>' +
      '<g transform="translate(196,64)"><rect width="96" height="118" rx="6" fill="#7a5a3a"/><rect x="8" y="8" width="80" height="102" rx="4" fill="#3a2b22"/><circle cx="80" cy="60" r="4" fill="#e7c07a"/></g>' + person(128, 166, 1.05, '#6a86b8');
    else if (kind === 'pencil') art = '<g transform="translate(120,66) rotate(-18)"><rect width="120" height="26" rx="4" fill="#e7c07a"/><path d="M0 0 l-26 13 l26 13z" fill="#f0c6a2"/><path d="M-22 10 l-4 3 4 3z" fill="#2b2118"/><rect x="108" width="14" height="26" rx="3" fill="#e2607a"/></g>' +
      '<g transform="translate(258,110)"><circle r="24" fill="#fffdf8" stroke="#c08b32" stroke-width="3"/><text x="0" y="9" text-anchor="middle" font-size="26" fill="#c08b32" font-family="Tahoma">?</text></g>';
    else if (kind === 'crowd') art = [0, 1, 2, 3, 4, 5].map(function (i) { return person(58 + i * 50, 152, .84, SHIRT[i % 4]); }).join('');
    else if (kind === 'group') art = [[92, 132], [180, 100], [268, 132]].map(function (p, i) { return person(p[0], p[1], 1.05, SHIRT[i]); }).join('') +
      '<g stroke="#c08b32" stroke-width="3" stroke-dasharray="5 5" fill="none"><path d="M112 118 q30 -16 62 0"/><path d="M198 118 q30 16 62 0"/></g>' + heart(180, 66, 1);
    else if (kind === 'shop') art = '<g transform="translate(74,70)"><rect width="180" height="86" rx="8" fill="#e8eff6"/><path d="M0 26 h180" stroke="#b9cfe0" stroke-width="4"/><rect x="16" y="36" width="46" height="40" rx="4" fill="#cfe0ec"/><rect x="74" y="36" width="46" height="40" rx="4" fill="#cfe0ec"/></g>' +
      '<g transform="translate(240,140)"><path d="M0 0 h20 l14 40 h56 l12 -30" stroke="#6a86b8" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="42" cy="52" r="6" fill="#6a86b8"/><circle cx="84" cy="52" r="6" fill="#6a86b8"/></g>';
    else if (kind === 'hospital') art = '<g transform="translate(112,70)"><rect width="136" height="96" rx="10" fill="#eef6f2" stroke="#b9d8cb" stroke-width="3"/><path d="M68 16 v64 M36 48 h64" stroke="#d05a4b" stroke-width="12" stroke-linecap="round"/></g>' +
      [0, 1, 2].map(function (i) { return person(64 + i * 46, 192, .8, '#8fb8c9'); }).join('');
    else if (kind === 'team') art = [[100, 132], [180, 118], [260, 132]].map(function (p, i) { return person(p[0], p[1], 1.1, SHIRT[i]); }).join('') +
      '<circle cx="180" cy="176" r="12" fill="#fff" stroke="#3a2b22" stroke-width="2"><animate attributeName="cy" values="176;166;176" dur="1.6s" repeatCount="indefinite"/></circle>';
    else if (kind === 'field') art = '<path d="M30 190 q150 -60 300 0" stroke="#9ec6a9" stroke-width="6" fill="none"/>' +
      '<g transform="translate(60,96)"><rect width="54" height="40" rx="4" fill="#cfe0ec"/><path d="M6 8 h42 M6 20 h42 M6 32 h28" stroke="#8fa9bd" stroke-width="3"/></g>' + person(220, 150, 1.2, '#3d8a72', true);
    else art = '<g transform="translate(96,74)"><rect width="168" height="104" rx="10" fill="#fffdf8" stroke="#c08b32" stroke-width="3"/>' +
      '<path d="M24 30 h120 M24 52 h120 M24 74 h84" stroke="#d9d3c3" stroke-width="4" stroke-linecap="round"/></g>' + spark(276, 82, 1.2);
    return svg(360, 230, bg + art);
  }
  function sceneKind(t) {
    t = String(t || '');
    if (/تلویزیون|برق|خاموش/.test(t)) return 'tv';
    if (/دوری|می‌رود|سفر|نمی‌بینی/.test(t)) return 'friends';
    if (/هدیه/.test(t)) return 'gift';
    if (/صدا|ناگهان|درِ اتاق/.test(t)) return 'sound';
    if (/تشکر|مسابقه|برنده|جایزه/.test(t)) return 'prize';
    if (/کلاس|آموزگار|درس|تکلیف|مدرسه/.test(t)) return 'class';
    if (/تاریکی|شب/.test(t)) return 'dark';
    if (/مدادرنگی|گم|لوازم/.test(t)) return 'pencil';
    if (/صف|خریدار|فروشگاه|نانوایی/.test(t)) return 'shop';
    if (/بیمار|مطب|درمان/.test(t)) return 'hospital';
    if (/فوتبال|تیم|اردو|برنامه‌ریزی|تقسیم کار/.test(t)) return 'team';
    if (/سیل|همدردی|کمک/.test(t)) return 'field';
    if (/چند نفر|جمع/.test(t)) return 'crowd';
    return 'book';
  }
  function faceKind(t) {
    t = String(t || '');
    if (/شادی|رضایت|خوشحال|شاد/.test(t)) return 'joy';
    if (/دلتنگی|غم|ناراحت|اندوه/.test(t)) return 'sad';
    if (/خشم|عصبانی|ناراحتی/.test(t)) return 'anger';
    if (/ترس|تعجّب|تعجب/.test(t)) return 'fear';
    if (/خجالت/.test(t)) return 'shy';
    return 'surprise';
  }
  function actPict(t) {
    t = String(t || '');
    if (/کمک|جست‌وجو|یاری|شریک|کنارش|توضیح|حوصله|درک/.test(t))
      return '<g transform="translate(70,26)">' + heart(0, -2, 1.05, '#e2607a') +
        '<path d="M-22 14 q22 12 44 0" stroke="#3d8a72" stroke-width="3.4" fill="none" stroke-linecap="round"/>' +
        '<circle cx="-26" cy="12" r="4" fill="#3d8a72"/><circle cx="26" cy="12" r="4" fill="#3d8a72"/></g>';
    if (/مسخره|بخندم|سرزنش|برچسب|توهین/.test(t))
      return '<g transform="translate(70,26)"><circle r="18" fill="#ffd9a8" stroke="#c98f52" stroke-width="2.2"/>' +
        '<circle cx="-6" cy="-4" r="2" fill="#2b2118"/><circle cx="6" cy="-4" r="2" fill="#2b2118"/>' +
        '<path d="M-7 8 q7 -6 14 0" stroke="#2b2118" stroke-width="2.2" fill="none" stroke-linecap="round"/>' +
        '<path d="M-14 -12 l6 4" stroke="#2b2118" stroke-width="2.2" stroke-linecap="round"/><path d="M14 -12 l-6 4" stroke="#2b2118" stroke-width="2.2" stroke-linecap="round"/>' +
        '<path d="M24 -18 l12 12 M36 -18 l-12 12" stroke="#c0392b" stroke-width="3" stroke-linecap="round"/></g>';
    if (/بی‌توجه|بی‌تفاوت|تنها|رهایش|ساکت/.test(t))
      return '<g transform="translate(70,26)"><circle r="18" fill="#eef2ef" stroke="#b9c6c0" stroke-width="2.2"/>' +
        '<path d="M-8 -6 l6 6 -6 6 M8 -6 l-6 6 6 6" stroke="#8a9a93" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>';
    if (/آب|شیر|مسواک|بطری|شلنگ|قطره|آبیاری|رودخانه|قنات|چاه/.test(t))
      return '<g transform="translate(70,26)">' +
        '<path d="M0 -18 C10 -2 16 6 16 14 A16 16 0 0 1 -16 14 C-16 6 -10 -2 0 -18 Z" fill="#bfe4f5" stroke="#5aa8cd" stroke-width="2.6"/>' +
        '<path d="M-7 12 q7 6 14 0" stroke="#5aa8cd" stroke-width="2.4" fill="none" stroke-linecap="round"/>' +
        '<circle cx="-26" cy="20" r="4" fill="#bfe4f5" stroke="#5aa8cd" stroke-width="1.6"/>' +
        '<circle cx="26" cy="22" r="3" fill="#bfe4f5" stroke="#5aa8cd" stroke-width="1.6"/></g>';
    if (/وانت|کامیون|نیسان|تریلی|ماشین|بار می‌برم|حمل/.test(t))
      return '<g transform="translate(70,28)">' +
        '<rect x="-34" y="-14" width="40" height="24" rx="3" fill="#e7eef7" stroke="#7d95b3" stroke-width="2.2"/>' +
        '<path d="M6 -6 h16 l10 12 v4 h-26 z" fill="#4a90c2" stroke="#2b6cb0" stroke-width="2"/>' +
        '<rect x="10" y="-2" width="9" height="7" rx="1.5" fill="#dceaf6"/>' +
        '<circle cx="-24" cy="13" r="6" fill="#2f3640"/><circle cx="2" cy="13" r="6" fill="#2f3640"/><circle cx="24" cy="13" r="6" fill="#2f3640"/></g>';
    if (/قطار|راهبر|ریل|باری|واگن|ایستگاه/.test(t))
      return '<g transform="translate(70,28)">' +
        '<rect x="-34" y="-14" width="50" height="24" rx="5" fill="#4a90c2"/><rect x="16" y="-10" width="18" height="20" rx="4" fill="#2b6cb0"/>' +
        '<rect x="-26" y="-8" width="12" height="10" rx="2" fill="#dceaf6"/><rect x="-8" y="-8" width="12" height="10" rx="2" fill="#dceaf6"/>' +
        '<circle cx="-22" cy="13" r="6" fill="#2f3640"/><circle cx="6" cy="13" r="6" fill="#2f3640"/><circle cx="26" cy="13" r="6" fill="#2f3640"/>' +
        '<path d="M-40 20 H44" stroke="#b9c6d6" stroke-width="3" stroke-linecap="round"/></g>';
    if (/هواپیما|پرواز|خلبان|فرودگاه/.test(t))
      return '<g transform="translate(70,26)">' +
        '<path d="M-30 4 L18 -6 L34 -2 L20 6 L-6 10 Z" fill="#e7eef7" stroke="#7d95b3" stroke-width="2.2"/>' +
        '<path d="M-4 2 L-16 -14 L-8 -14 L8 -2 Z" fill="#cfdced" stroke="#7d95b3" stroke-width="1.8"/>' +
        '<path d="M-2 8 L-12 22 L-4 22 L10 10 Z" fill="#cfdced" stroke="#7d95b3" stroke-width="1.8"/>' +
        '<path d="M-38 8 q10 -6 20 -2" stroke="#b9c6d6" stroke-width="2.2" fill="none" stroke-linecap="round"/></g>';
    if (/کشتی|بندر|ناخدا|دریا|بارگیری/.test(t))
      return '<g transform="translate(70,26)">' +
        '<path d="M-32 6 H32 L22 20 H-22 Z" fill="#2f5d7c"/>' +
        '<rect x="-16" y="-10" width="30" height="16" rx="3" fill="#e7eef7" stroke="#9db2c6" stroke-width="2"/>' +
        '<rect x="-6" y="-20" width="10" height="10" rx="2" fill="#c9d8ea" stroke="#9db2c6" stroke-width="2"/>' +
        '<path d="M-42 24 q10 -6 20 0 q10 6 20 0 q10 -6 20 0" stroke="#5aa8cd" stroke-width="2.6" fill="none" stroke-linecap="round"/></g>';
    if (/دوچرخه|پیاده|کلاه ایمنی|مسیر/.test(t))
      return '<g transform="translate(70,26)">' +
        '<circle cx="-18" cy="8" r="11" fill="none" stroke="#3d5a80" stroke-width="3"/><circle cx="18" cy="8" r="11" fill="none" stroke="#3d5a80" stroke-width="3"/>' +
        '<path d="M-18 8 L-2 -8 L10 8 M-2 -8 L18 8" stroke="#3d5a80" stroke-width="3" fill="none" stroke-linecap="round"/>' +
        '<circle cx="-2" cy="-14" r="5" fill="#e0a63f"/></g>';
    if (/مترو|ترافیک|شهری/.test(t))
      return '<g transform="translate(70,26)">' +
        '<rect x="-30" y="-16" width="60" height="26" rx="8" fill="#e7eef7" stroke="#7d95b3" stroke-width="2.4"/>' +
        '<rect x="-22" y="-9" width="14" height="11" rx="2" fill="#bfd6ea"/><rect x="-2" y="-9" width="14" height="11" rx="2" fill="#bfd6ea"/>' +
        '<circle cx="-20" cy="14" r="4" fill="#3a4a5a"/><circle cx="20" cy="14" r="4" fill="#3a4a5a"/>' +
        '<path d="M-36 22 H36" stroke="#b9c6d6" stroke-width="3" stroke-linecap="round"/></g>';
    if (/جادّه|پل|ساختن|کارگر|شهرداری/.test(t))
      return '<g transform="translate(70,26)">' +
        '<path d="M-36 12 H36" stroke="#9aa3ad" stroke-width="12" stroke-linecap="round"/>' +
        '<path d="M-30 12 H30" stroke="#fff" stroke-width="3" stroke-dasharray="8 8" stroke-linecap="round"/>' +
        '<rect x="6" y="-20" width="22" height="14" rx="3" fill="#e0a63f"/><circle cx="12" cy="-3" r="4" fill="#3a3a3a"/><circle cx="24" cy="-3" r="4" fill="#3a3a3a"/></g>';
    if (/کارخانه|ذوب آهن|پتروشیمی|صنعت|معدن|موادّ|اوّلیه/.test(t))
      return '<g transform="translate(70,26)">' +
        '<path d="M-30 16 V-6 L-14 -6 V-16 L2 -6 V-16 L18 -6 V16 Z" fill="#dbe4ef" stroke="#8c9bb0" stroke-width="2.2"/>' +
        '<rect x="-22" y="4" width="10" height="10" rx="2" fill="#a7b6c9"/><rect x="-4" y="4" width="10" height="10" rx="2" fill="#a7b6c9"/>' +
        '<path d="M18 -8 q6 -10 12 -4" stroke="#b9c6c0" stroke-width="2.4" fill="none" stroke-linecap="round"/></g>';
    if (/قانون|مجلس|نماینده|بودجه|مقرّرات|قاعده|مقنّنه|مقننه/.test(t))
      return '<g transform="translate(70,26)">' +
        '<rect x="-20" y="-22" width="40" height="44" rx="4" fill="#fffdf8" stroke="#c08b32" stroke-width="2.4"/>' +
        '<path d="M-12 -12 H12 M-12 -2 H12 M-12 8 H4" stroke="#c08b32" stroke-width="2.6" stroke-linecap="round"/>' +
        '<circle cx="16" cy="16" r="8" fill="#eefaf1" stroke="#3d8a72" stroke-width="2"/></g>';
    if (/دادگاه|قاضی|شکایت|تخلف|قضائیه|اختلاف/.test(t))
      return '<g transform="translate(70,26)">' +
        '<path d="M0 -20 V16 M-16 16 H16" stroke="#b98b3f" stroke-width="3.2" stroke-linecap="round"/>' +
        '<path d="M-24 -12 H24" stroke="#b98b3f" stroke-width="3.2" stroke-linecap="round"/>' +
        '<path d="M-24 -12 L-32 4 H-16 Z" fill="#eef4fb" stroke="#b98b3f" stroke-width="2"/>' +
        '<path d="M24 -12 L16 4 H32 Z" fill="#eef4fb" stroke="#b98b3f" stroke-width="2"/></g>';
    if (/دولت|وزیر|رئیس‌جمهور|اجرا|مجریه|مجریّه/.test(t))
      return '<g transform="translate(70,26)">' +
        '<path d="M-30 16 V-2 L0 -18 L30 -2 V16 Z" fill="#eef4fb" stroke="#7d95b3" stroke-width="2.4"/>' +
        '<rect x="-8" y="2" width="16" height="14" rx="2" fill="#bfd6ea"/>' +
        '<circle cx="0" cy="-6" r="4" fill="#7d95b3"/></g>';
    if (/رأی|انتخاب|صندوق|مردم/.test(t))
      return '<g transform="translate(70,26)">' +
        '<rect x="-22" y="-8" width="44" height="28" rx="5" fill="#cfe6d5" stroke="#86b79a" stroke-width="2.4"/>' +
        '<rect x="-9" y="-16" width="18" height="9" rx="2" fill="#5d8a70"/>' +
        '<rect x="-6" y="-34" width="12" height="16" rx="2" fill="#fffdf8" stroke="#c9bda0" stroke-width="1.8"/></g>';
    if (/اجازه|محترمانه|ببخشید|معذرت|لطفاً|خواهش/.test(t))
      return '<g transform="translate(70,26)"><rect x="-26" y="-16" width="52" height="30" rx="9" fill="#fffdf8" stroke="#c08b32" stroke-width="2.6"/>' +
        '<path d="M-14 -16 v-12 h14 v12" fill="#fdf3e3" stroke="#c08b32" stroke-width="2.4"/>' +
        '<path d="M-16 14 l-6 11 19 -11z" fill="#fffdf8" stroke="#c08b32" stroke-width="2.6"/>' +
        '<path d="M-14 -4 h28 M-14 6 h18" stroke="#c08b32" stroke-width="2.6" stroke-linecap="round"/></g>';
    return '<g transform="translate(70,26)"><circle r="17" fill="#eef8f4" stroke="#9db8ae" stroke-width="2.2"/>' +
      '<path d="M0 -8 L8 0 L0 8 L-8 0 Z" fill="#cfe3d9" stroke="#9db8ae" stroke-width="1.8"/></g>';
  }
  /* ---------- وضعیت ---------- */
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || { chapters: {} }; } catch (e) { return { chapters: {} }; } }
  function save(a) { try { localStorage.setItem(KEY, JSON.stringify(a)); } catch (e) {} }
  function state() {
    var all = load(); all.chapters = all.chapters || {};
    var s = all.chapters[D.key] || (all.chapters[D.key] = { games: {}, quiz: null, cert: false });
    s.games = s.games || {}; return { all: all, s: s };
  }
  function learner() { try { return String(localStorage.getItem('hakimestan_student_name') || '').trim(); } catch (e) { return ''; } }
  function report(x) {
    try {
      if (g.Hakim && g.Hakim.saveSession) g.Hakim.saveSession({ gameId: D.gameId, chapter: D.chapter, at: Date.now(), data: x });
      else if (g.HakimCompanion && g.HakimCompanion.report) g.HakimCompanion.report({ gameId: D.gameId, data: x });
    } catch (e) {}
  }
  function gamesPct(s) { var n = 0; D.games.forEach(function (gm) { if (s.games[gm.id]) n++; }); return Math.round(n / D.games.length * 100); }
  function toast(msg) {
    if (!toastEl) { toastEl = el('div', 'st-toast'); document.body.appendChild(toastEl); }
    toastEl.textContent = msg; toastEl.classList.add('show');
    clearTimeout(toastEl._t); toastEl._t = setTimeout(function () { toastEl.classList.remove('show'); }, 2200);
  }

  /* ---------- تب‌ها ---------- */
  function renderTabs() {
    var st = state(), qz = st.s.quiz, unlocked = !!qz && (qz.score / qz.total) >= PASS;
    var items = [['games', 'بازی‌ها', fa(gamesPct(st.s)) + '٪'], ['quiz', 'آزمون پایانی', qz ? fa(qz.score) + ' از ' + fa(qz.total) : fa(D.quiz.length) + ' سؤال'], ['cert', 'گواهی‌نامه', (st.s.cert || unlocked) ? 'آماده ✓' : 'قفل']];
    var w = el('div', 'st-tabs'); w.setAttribute('role', 'tablist');
    items.forEach(function (t) {
      var b = el('button', 'st-tab', esc(t[1]) + ' <b>' + esc(t[2]) + '</b>');
      b.type = 'button'; b.setAttribute('role', 'tab'); b.dataset.tab = t[0];
      b.setAttribute('aria-selected', tab === t[0] ? 'true' : 'false');
      b.onclick = function () { tab = t[0]; paint(); };
      w.appendChild(b);
    });
    return w;
  }

  /* ---------- بازی‌ها ---------- */
  function renderGames() {
    var st = state(), box = el('div');
    var hero = el('div', 'st-hero');
    hero.innerHTML = '<h2>چهار بازی فصل ' + fa(D.chapter) + '</h2><p>' + esc(D.gamesIntro) + '</p>' +
      '<div class="st-meter"><span class="st-pill">' + esc(D.chapterName) + '</span><span class="st-pill">صفحه‌های ' + esc(D.pages) + '</span>' +
      '<span class="st-pill gold">' + fa(D.quiz.length) + ' سؤال آزمون · قبولی از ۷۰٪</span></div>';
    box.appendChild(hero);
    var grid = el('div', 'st-grid');
    D.games.forEach(function (gm, gi) {
      var done = !!st.s.games[gm.id], c = el('div', 'st-card' + (done ? ' done' : ''));
      c.innerHTML = '<div class="st-emoji" aria-hidden="true">' + fa(gi + 1) + '</div><h3>' + esc(gm.title) + '</h3>' +
        '<p>' + esc(gm.subtitle || '') + '</p><div class="st-stars">' + (done ? '★★★' : '☆☆☆') + '</div>';
      var b = el('button', 'st-go', done ? 'بازی دوباره' : 'شروع بازی'); b.type = 'button';
      b.onclick = function () { playGame(gm); };
      c.appendChild(b); grid.appendChild(c);
    });
    box.appendChild(grid);
    return box;
  }

  function playGame(gm) {
    var mode = gm.mode || 'acts', run = { i: 0, right: 0 };
    clearBody();
    function panelStart() {
      var p = el('div', 'st-panel');
      p.innerHTML = '<div class="st-head"><h2>' + esc(gm.title) + '</h2><span class="st-step">دور ۱ از ' + fa(gm.rounds.length) + '</span></div>' +
        '<div class="st-progress"><i style="width:6%"></i></div><div class="st-play" data-slot></div>';
      swap(root.querySelector('.st-panel'), p, root);
      p.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      return p;
    }
    function round() {
      var r = gm.rounds[run.i], p = panelStart();
      qs('.st-step', p).textContent = 'دور ' + fa(run.i + 1) + ' از ' + fa(gm.rounds.length);
      qs('.st-progress i', p).style.width = Math.round((run.i / gm.rounds.length) * 100) + '%';
      var slot = qs('[data-slot]', p);
      var stageKind = r.art || sceneKind(r.scene || r.q);
      var left = el('div');
      left.innerHTML = '<div class="st-stage">' + scene(stageKind) + '</div>';
      var right = el('div');
      right.innerHTML = (r.scene ? '<div class="st-scene"><b>موقعیت:</b> ' + esc(r.scene) + '</div>' : '') + '<div class="st-q">' + esc(r.q) + '</div>';
      var opts = el('div', 'st-opts' + (mode === 'faces' ? ' faces' : (mode === 'buckets' ? ' two' : '')));
      var order = mode === 'acts' ? mix(r.options.length) : r.options.map(function (_, k) { return k; });
      order.forEach(function (k) {
        var o = r.options[k], b;
        if (mode === 'faces') b = el('button', 'st-opt faces', face(faceKind(o)) + '<span>' + esc(o) + '</span>');
        else if (mode === 'buckets') b = el('button', 'st-opt bucket', '<div class="st-pict">' +
          svg(140, 52, k === 0
            ? '<g transform="translate(24,34)"><circle r="7" fill="#3d8a72"/><circle cx="46" cy="-10" r="7" fill="#c08b32"/><circle cx="92" cy="0" r="7" fill="#6a86b8"/>' +
              '<path d="M30 30 q16 -14 30 -10 M78 -2 q-16 4 -28 12" stroke="#8a9a93" stroke-width="2.4" fill="none" stroke-dasharray="4 4"/></g>'
            : '<g transform="translate(20,34)"><circle r="6" fill="#b9c6c0"/><circle cx="34" cy="-6" r="6" fill="#b9c6c0"/><circle cx="70" cy="4" r="6" fill="#b9c6c0"/><circle cx="104" cy="-2" r="6" fill="#b9c6c0"/></g>') +
          '</div><span>' + esc(o) + '</span>');
        else b = el('button', 'st-opt act', '<div class="st-pict">' + svg(140, 52, actPict(o)) + '</div><span>' + esc(o) + '</span>');
        b.type = 'button'; b.dataset.k = k; b.onclick = function () { pick(k, b); };
        opts.appendChild(b);
      });
      right.appendChild(opts);
      var fb = el('div', 'st-fb'), acts = el('div', 'st-actions');
      right.appendChild(fb); right.appendChild(acts);
      slot.appendChild(left); slot.appendChild(right);

      function pick(k, btn) {
        [].forEach.call(opts.children, function (c) { c.disabled = true; });
        var ok = k === r.a;
        btn.classList.add(ok ? 'right' : 'wrong');
        if (!ok) opts.children[order.indexOf(r.a)].classList.add('right');
        if (ok) run.right++;
        fb.className = 'st-fb show ' + (ok ? 'ok' : 'no');
        fb.innerHTML = (ok ? '<b>آفرین نیست؛ درست است.</b> ' : '<b>پاسخ درست: ' + esc(r.options[r.a]) + '.</b> ') + esc(r.why || '');
        fb.innerHTML = (ok ? '<b>درست است.</b> ' : '<b>پاسخ درست: ' + esc(r.options[r.a]) + '.</b> ') + esc(r.why || '');
        var nx = el('button', 'st-btn', run.i === gm.rounds.length - 1 ? 'دیدن نتیجهٔ بازی' : 'دور بعد');
        nx.type = 'button'; nx.onclick = function () { run.i++; if (run.i < gm.rounds.length) round(); else done(); };
        acts.appendChild(nx); nx.focus();
        try { if (g.Hakim && g.Hakim.reportAnswer) g.Hakim.reportAnswer({ gameId: D.gameId, kind: 'game', game: gm.id, correct: ok }); } catch (e) {}
      }
      document.onkeydown = function (e) {
        var n = ['1', '2', '3', '4'].indexOf(e.key); if (n < 0 || n >= r.options.length) return;
        var bt = opts.children[n]; if (bt && !bt.disabled) bt.click();
      };
    }
    function done() {
      document.onkeydown = null;
      var st = state(); st.s.games[gm.id] = true; save(st.all);
      var stars = run.right === gm.rounds.length ? '★★★' : (run.right >= gm.rounds.length - 1 ? '★★☆' : '★☆☆');
      var p = el('div', 'st-panel');
      p.innerHTML = '<div class="st-head"><h2>' + esc(gm.title) + '</h2><span class="st-step">پایان بازی</span></div>' +
        '<div class="st-score"><div class="st-ring" style="--p:' + Math.round(run.right / gm.rounds.length * 100) + '"><span>' + fa(run.right) + ' از ' + fa(gm.rounds.length) + '</span></div>' +
        '<div><div class="st-verdict ' + (run.right === gm.rounds.length ? 'pass' : '') + '">' + stars + '</div>' +
        '<div style="color:var(--muted);font-size:.88rem">' + (run.right === gm.rounds.length ? 'همهٔ دورها را درست پاسخ دادی؛ این بازی کامل شد.' : 'می‌توانی دوباره بازی کنی تا همهٔ دورها را درست بزنی.') + '</div>' +
        '<div class="st-chips"><span class="st-pill">بازی‌های تمام‌شده: ' + fa(gamesPct(st.s)) + '٪</span></div></div></div>';
      var acts = el('div', 'st-actions');
      var again = el('button', 'st-btn ghost', 'بازی دوباره'); again.type = 'button'; again.onclick = function () { playGame(gm); };
      var next = el('button', 'st-btn', 'بازگشت به بازی‌ها'); next.type = 'button'; next.onclick = function () { tab = 'games'; paint(); };
      acts.appendChild(again); acts.appendChild(next); p.appendChild(acts);
      swap(root.querySelector('.st-panel'), p, root);
      swap(root.querySelector('.st-tabs'), renderTabs(), root);
      toast('بازی ثبت شد ✓'); report({ game: gm.id, right: run.right, total: gm.rounds.length });
    }
    round();
  }

  /* ---------- آزمون ---------- */
  function startQuiz() {
    var run = { i: 0, right: 0, ans: [] };
    clearBody();
    function step() {
      var r = D.quiz[run.i], p = el('div', 'st-panel');
      p.innerHTML = '<div class="st-head"><h2>آزمون پایانی فصل ' + fa(D.chapter) + '</h2><span class="st-step">سؤال ' + fa(run.i + 1) + ' از ' + fa(D.quiz.length) + '</span></div>' +
        '<div class="st-progress"><i style="width:' + Math.round(run.i / D.quiz.length * 100) + '%"></i></div>' +
        (r.scene ? '<div class="st-scene"><b>موقعیت:</b> ' + esc(r.scene) + '</div>' : '') +
        '<div class="st-q">' + esc(r.q) + '</div>';
      var opts = el('div', 'st-opts'), fb = el('div', 'st-fb'), acts = el('div', 'st-actions');
      var order = mix(r.options.length);
      order.forEach(function (k, n) {
        var o = r.options[k];
        var b = el('button', 'st-opt', '<span class="st-key">' + KEYS[n] + '</span><span>' + esc(o) + '</span>');
        b.type = 'button'; b.dataset.k = k;
        b.onclick = function () {
          [].forEach.call(opts.children, function (c) { c.disabled = true; });
          var ok = k === r.a; if (ok) run.right++;
          b.classList.add(ok ? 'right' : 'wrong'); if (!ok) opts.children[order.indexOf(r.a)].classList.add('right');
          run.ans.push({ i: run.i, pick: k, ok: ok });
          fb.className = 'st-fb show ' + (ok ? 'ok' : 'no');
          fb.innerHTML = (ok ? '<b>درست.</b> ' : '<b>پاسخ درست: ' + esc(r.options[r.a]) + '.</b> ') + esc(r.why || '');
          var nx = el('button', 'st-btn', run.i === D.quiz.length - 1 ? 'دیدن کارنامه' : 'سؤال بعد');
          nx.type = 'button'; nx.onclick = function () { run.i++; if (run.i < D.quiz.length) step(); else finish(); };
          acts.appendChild(nx); nx.focus();
        };
        opts.appendChild(b);
      });
      p.appendChild(opts); p.appendChild(fb); p.appendChild(acts);
      swap(root.querySelector('.st-panel'), p, root);
      p.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      document.onkeydown = function (e) {
        var n = ['1', '2', '3', '4'].indexOf(e.key); if (n < 0 || n >= r.options.length) return;
        var bt = opts.children[n]; if (bt && !bt.disabled) bt.click();
      };
    }
    function finish() {
      document.onkeydown = null;
      var st = state(), total = D.quiz.length, pass = (run.right / total) >= PASS;
      st.s.quiz = { score: run.right, total: total, pct: Math.round(run.right / total * 1000) / 10, at: Date.now(), ans: run.ans };
      if (pass) st.s.cert = true;
      save(st.all); report({ quiz: { score: run.right, total: total, pass: pass } });
      tab = 'quiz'; paint(); toast(pass ? 'قبول شدی! گواهی‌نامه باز شد ✓' : 'کارنامه آماده است');
    }
    step();
  }

  function renderQuiz() {
    var st = state(), s = st.s.quiz, box = el('div');
    if (!s) {
      var intro = el('div', 'st-panel');
      intro.innerHTML = '<div class="st-head"><h2>آزمون پایانی فصل ' + fa(D.chapter) + '</h2><span class="st-step">' + fa(D.quiz.length) + ' سؤال</span></div>' +
        '<div class="st-play"><div><div class="st-stage">' + scene('class') + '</div></div><div>' +
        '<p>' + (D.quizIntro || 'سؤال‌ها از درس‌های همین فصل‌اند.') + '</p>' +
        '<div class="st-scene">هر پاسخ را با <b>دلیلش</b> می‌بینی؛ در پایان کارنامهٔ درصدی و مرور همهٔ سؤال‌ها را داری.</div>' +
        '<div class="st-meter"><span class="st-pill gold">قبولی: ۷۰٪ یا بیشتر</span><span class="st-pill">بازی‌های انجام‌شده: ' + fa(gamesPct(state().s)) + '٪</span></div>' +
        '<div class="st-actions"><button type="button" class="st-btn" data-start>شروع آزمون</button></div></div></div>';
      qs('[data-start]', intro).onclick = startQuiz;
      box.appendChild(intro); return box;
    }
    var pct = Math.round(s.score / s.total * 100), pass = (s.score / s.total) >= PASS;
    var res = el('div', 'st-panel');
    res.innerHTML = '<div class="st-head"><h2>کارنامهٔ آزمون فصل ' + fa(D.chapter) + '</h2><span class="st-step">' + fa(s.total) + ' سؤال</span></div>' +
      '<div class="st-score"><div class="st-ring" style="--p:' + pct + '"><span>' + fa(pct) + '٪</span></div>' +
      '<div><div class="st-verdict ' + (pass ? 'pass' : 'fail') + '">' + (pass ? 'قبول شدی؛ گواهی‌نامه‌ات باز شد.' : 'قبول نشدی؛ برای قبولی به ۷۰٪ نیاز داری.') + '</div>' +
      '<div style="color:var(--muted);font-size:.9rem">' + fa(s.score) + ' پاسخ درست از ' + fa(s.total) + ' سؤال</div>' +
      '<div class="st-chips"><span class="st-pill">' + (pass ? 'قبولی: ۷۰٪ ✓' : 'حد قبولی: ۷۰٪') + '</span><span class="st-pill">بازی‌های فصل: ' + fa(gamesPct(state().s)) + '٪</span></div></div></div>';
    var acts = el('div', 'st-actions');
    var again = el('button', 'st-btn ghost', 'آزمون دوباره'); again.type = 'button'; again.onclick = startQuiz;
    var toCert = el('button', 'st-btn' + (pass ? ' gold' : ''), pass ? 'دیدن گواهی‌نامه' : 'گواهی‌نامه (قفل)');
    toCert.type = 'button'; toCert.onclick = function () { tab = 'cert'; paint(); };
    acts.appendChild(again); acts.appendChild(toCert); res.appendChild(acts);
    if (s.ans && s.ans.length === s.total) {
      var det = el('div', 'st-detail');
      det.innerHTML = '<h3>مرور پاسخ‌ها</h3><div class="st-rev"></div>';
      var rev = qs('.st-rev', det);
      s.ans.forEach(function (a) {
        var it = D.quiz[a.i]; if (!it) return;
        var d = el('details');
        d.innerHTML = '<summary><span class="st-tag ' + (a.ok ? 'ok' : 'no') + '">' + (a.ok ? 'درست' : 'نادرست') + '</span>' + esc(it.q) + '</summary>' +
          '<div class="st-line">پاسخ تو: <b>' + esc(it.options[a.pick] || '—') + '</b></div>' +
          '<div class="st-line">پاسخ درست: <b>' + esc(it.options[it.a]) + '</b></div>' +
          '<div class="st-line">دلیل: ' + esc(it.why || '') + '</div>';
        rev.appendChild(d);
      });
      res.appendChild(det);
    }
    box.appendChild(res); return box;
  }

  /* ---------- گواهی ---------- */
  function renderCert() {
    var st = state(), s = st.s.quiz, pass = !!s && (s.score / s.total) >= PASS, box = el('div');
    var lockIc = '<svg viewBox="0 0 24 24" fill="none" stroke="#b9862c" stroke-width="1.8"><rect x="4" y="10" width="16" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/><circle cx="12" cy="15.5" r="1.6" fill="#b9862c"/></svg>';
    if (!pass) {
      var lock = el('div', 'st-panel');
      lock.innerHTML = '<div class="st-head"><h2>گواهی‌نامهٔ پایان فصل ' + fa(D.chapter) + '</h2><span class="st-step">قفل</span></div>' +
        '<div class="st-lock">' + lockIc + '<div>گواهی‌نامه پس از قبولی در آزمون پایانی (۷۰٪ یا بیشتر) باز می‌شود.<br>' +
        (s ? 'نتیجهٔ فعلی: ' + fa(s.score) + ' از ' + fa(s.total) : 'هنوز آزمون را نداده‌ای.') + '</div></div>';
      var b = el('button', 'st-btn', 'رفتن به آزمون'); b.type = 'button'; b.onclick = function () { tab = 'quiz'; paint(); };
      var acts = el('div', 'st-actions'); acts.appendChild(b); lock.appendChild(acts);
      box.appendChild(lock); return box;
    }
    var sheet = el('div', 'st-panel');
    sheet.innerHTML = '<div class="st-head"><h2>گواهی‌نامهٔ پایان فصل ' + fa(D.chapter) + '</h2><span class="st-step">آمادهٔ چاپ</span></div>' +
      '<p style="color:var(--muted);font-size:.86rem">این گواهی با نام ثبت‌شدهٔ تو ساخته می‌شود؛ برای چاپ یا PDF از دکمهٔ پایین استفاده کن.</p>';
    var mount = el('div', 'st-certbox'); sheet.appendChild(mount);
    var acts = el('div', 'st-actions');
    var pr = el('button', 'st-btn gold', 'چاپ / ذخیرهٔ PDF'); pr.type = 'button';
    pr.onclick = function () { try { g.HakimCert.print(); } catch (e) { window.print(); } };
    acts.appendChild(pr); sheet.appendChild(acts); box.appendChild(sheet);
    setTimeout(function () {
      if (!g.HakimCert) { mount.innerHTML = '<div class="st-lock">برای ساخت گواهی، صفحه را دوباره باز کن.</div>'; return; }
      g.HakimCert.mount(mount, {
        world: 'مطالعات اجتماعی پنجم', kind: 'cert', subtitle: 'گواهی‌نامهٔ پایان فصل',
        name: learner() || 'دانش‌آموز مهمان', grade: 'پایهٔ پنجم دبستان',
        course: 'مطالعات اجتماعی · ' + D.chapterName,
        achievement: 'آزمون جامع پایان فصل را با موفقیت گذراند',
        program: D.certProgram || ('ایستگاه پایان فصل ' + fa(D.chapter)),
        stats: [
          { icon: '٪', value: fa(Math.round(s.score / s.total * 100)) + '٪', label: 'درصد آزمون' },
          { icon: '✓', value: fa(s.score) + ' از ' + fa(s.total), label: 'پاسخ درست' },
          { icon: '★', value: fa(gamesPct(state().s)) + '٪', label: 'بازی‌های فصل' }
        ],
        skillsTitle: 'مهارت‌های سنجیده‌شده',
        skills: (D.certSkills || []).map(function (t) { return { title: t, sub: '', done: true }; }),
        quote: 'یادگیری، نتیجهٔ تمرین و پرسیدن است.',
        accent: '#17604f', accent2: '#c08b32', ariaLabel: 'گواهی‌نامهٔ پایان فصل ' + D.chapter
      });
    }, 30);
    return box;
  }

  /* ---------- نقاشی ---------- */
  function paint() {
    [].forEach.call(root.children, function (c) { if (!c.classList.contains('st-tabs')) c.remove(); });
    swap(root.querySelector('.st-tabs'), renderTabs(), root);
    if (tab === 'games') root.appendChild(renderGames());
    else if (tab === 'quiz') root.appendChild(renderQuiz());
    else root.appendChild(renderCert());
    [].forEach.call(root.querySelectorAll('.st-tab'), function (b) { b.setAttribute('aria-selected', b.dataset.tab === tab ? 'true' : 'false'); });
  }

  g.MOTST = {
    define: function (d) { DEFS[d.key] = d; },
    start: function (opt) {
      D = DEFS[opt.key]; root = qs(opt.mount || '#stApp');
      if (!D || !root) return;
      root.innerHTML = ''; tab = 'games'; paint();
      try { if (g.HakimCompanion && g.HakimCompanion.mount) g.HakimCompanion.mount({ gameId: D.gameId, chapter: D.chapter }); } catch (e) {}
    },
    _pass: PASS
  };
})(window);
