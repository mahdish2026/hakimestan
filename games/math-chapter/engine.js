/* ============================================================
   حکیمستان — موتور مشترک ایستگاه پایان فصل ریاضی پنجم (MATHCH)
   بازی‌های کوتاه تعاملی + آزمون جامع پایان فصل + گواهی‌نامه A4 + پنل معلم
   ذخیرهٔ پیشرفت: localStorage['hakim.mathch.v1'] ← { lessons: { ch1: { pct, games, quiz, cert } } }
   ============================================================ */
(function (g) {
  'use strict';

  var STORAGE_KEY = 'hakim.mathch.v1';
  var PASS_PCT = 70;
  var FA_DIGITS = '۰۱۲۳۴۵۶۷۸۹';
  var OPT_KEYS = ['الف', 'ب', 'پ', 'ت'];
  var CHAPTER_DATA = null;
  var CUSTOM_GAMES = {};

  function fa(v) {
    return String(v == null ? '' : v).replace(/\d/g, function (d) { return FA_DIGITS[d]; });
  }
  function faNum(n) {
    var s = String(Math.abs(Math.trunc(Number(n) || 0))).replace(/\B(?=(\d{3})+(?!\d))/g, '٬');
    return (Number(n) < 0 ? '−' : '') + fa(s);
  }
  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function mxHtml(v) {
    return esc(v).replace(/\$([^$]+)\$/g, function (_, m) {
      return '<span class="mx" dir="ltr">' + m.replace(/[\u200e\u200f]/g, '')
        .replace(/\{([^{}\/]+)\/([^{}]+)\}/g, function (_, a, b) {
          return '<span class="mf"><b>' + fa(a) + '</b><i>' + fa(b) + '</i></span>';
        }) + '</span>';
    });
  }
  function mxPlain(v) {
    return String(v == null ? '' : v).replace(/\$([^$]+)\$/g, function (_, m) {
      return m.replace(/[\u200e\u200f]/g, '').replace(/\{([^{}\/]+)\/([^{}]+)\}/g, '$1/$2');
    });
  }
  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  /* تبدیل عدد ۰ تا ۹۹۹٬۹۹۹٬۹۹۹٬۹۹۹ به حروف فارسی */
  function numToWords(num) {
    num = Math.floor(Math.abs(Number(num) || 0));
    if (num === 0) return 'صفر';
    var ones = ['', 'یک', 'دو', 'سه', 'چهار', 'پنج', 'شش', 'هفت', 'هشت', 'نه'];
    var teens = ['ده', 'یازده', 'دوازده', 'سیزده', 'چهارده', 'پانزده', 'شانزده', 'هفده', 'هجده', 'نوزده'];
    var tens = ['', '', 'بیست', 'سی', 'چهل', 'پنجاه', 'شصت', 'هفتاد', 'هشتاد', 'نود'];
    var hunds = ['', 'صد', 'دویست', 'سیصد', 'چهارصد', 'پانصد', 'ششصد', 'هفتصد', 'هشتصد', 'نهصد'];
    var units = ['', 'هزار', 'میلیون', 'میلیارد'];
    function chunk(n) {
      var p = [];
      var h = Math.floor(n / 100), r = n % 100;
      if (h) p.push(hunds[h]);
      if (r >= 10 && r < 20) p.push(teens[r - 10]);
      else {
        var t = Math.floor(r / 10), o = r % 10;
        if (t) p.push(tens[t]);
        if (o) p.push(ones[o]);
      }
      return p.join(' و ');
    }
    var parts = [], idx = 0;
    while (num > 0 && idx < units.length) {
      var c = num % 1000;
      if (c) {
        var w = (idx === 1 && c === 1) ? 'هزار' : (chunk(c) + (units[idx] ? ' ' + units[idx] : ''));
        parts.unshift(w);
      }
      num = Math.floor(num / 1000);
      idx++;
    }
    return parts.join(' و ');
  }

  /* افکت صوتی سبک با Web Audio (بدون نیاز به فایل بیرونی) */
  var soundOn = true, audioCtx = null;
  function beep(freqs, dur) {
    if (!soundOn) return;
    try {
      var AC = g.AudioContext || g.webkitAudioContext;
      if (!AC) return;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      var now = audioCtx.currentTime;
      freqs.forEach(function (f, i) {
        var osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, now + i * 0.08);
        gain.gain.setValueAtTime(0.001, now + i * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.11, now + i * 0.08 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + (dur || 0.2));
        osc.connect(gain); gain.connect(audioCtx.destination);
        osc.start(now + i * 0.08); osc.stop(now + i * 0.08 + (dur || 0.22));
      });
    } catch (_) {}
  }
  var sfx = {
    ok: function () { beep([523.25, 659.25], 0.18); },
    no: function () { beep([240, 196], 0.2); },
    win: function () { beep([523.25, 659.25, 783.99, 1046.5], 0.26); }
  };

  /* ذخیره و خواندن پیشرفت فصل‌ها */
  function readAll() {
    try {
      var v = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      if (v && typeof v === 'object') { if (!v.lessons) v.lessons = {}; return v; }
    } catch (_) {}
    return { lessons: {} };
  }
  function saveLesson(key, data) {
    try {
      var all = readAll();
      all.lessons[key] = data;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
    } catch (_) {}
  }
  function getStudentName() {
    try {
      if (g.HakimStudent && typeof g.HakimStudent.get === 'function') {
        var n = String(g.HakimStudent.get() || '').trim();
        if (n) return n;
      }
    } catch (_) {}
    try {
      return String(localStorage.getItem('hakimestan_student_name') || localStorage.getItem('hakim_student_name') || '').trim();
    } catch (_) { return ''; }
  }
  function setStudentName(name) {
    name = String(name || '').trim().slice(0, 48);
    try { localStorage.setItem('hakimestan_student_name', name); } catch (_) {}
    try { if (g.HakimStudent && typeof g.HakimStudent.set === 'function') g.HakimStudent.set(name); } catch (_) {}
    try { if (g.HakimCompanion && typeof g.HakimCompanion.setName === 'function' && name) g.HakimCompanion.setName(name); } catch (_) {}
  }

  /* آیکون‌های برداری مینی‌بازی‌ها */
  var ICONS = {
    pv: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="5" height="14" rx="1.5"/><rect x="9.5" y="5" width="5" height="14" rx="1.5"/><rect x="16" y="5" width="5" height="14" rx="1.5"/></svg>',
    round: '<svg viewBox="0 0 24 24"><path d="M3 16h18M6 12v8M12 13v6M18 12v8"/><circle cx="14.5" cy="9" r="3"/></svg>',
    clock: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/></svg>',
    pattern: '<svg viewBox="0 0 24 24"><polygon points="6,18 10,10 14,18"/><polygon points="12,18 16,10 20,18"/><circle cx="12" cy="6" r="2"/></svg>',
    frac: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 3v18M12 12h9"/></svg>',
    ratio: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 12h18M12 5v14"/></svg>',
    pct: '<svg viewBox="0 0 24 24"><line x1="19" y1="5" x2="5" y2="19"/><circle cx="7.5" cy="7.5" r="2.5"/><circle cx="16.5" cy="16.5" r="2.5"/></svg>',
    sym: '<svg viewBox="0 0 24 24"><line x1="12" y1="3" x2="12" y2="21" stroke-dasharray="3 2"/><polygon points="4,17 9,7 9,17"/><polygon points="20,17 15,7 15,17"/></svg>',
    angle: '<svg viewBox="0 0 24 24"><path d="M20 18H5L16 6"/><path d="M10.5 18a5.5 5.5 0 0 0-1.8-4.1"/></svg>',
    dec: '<svg viewBox="0 0 24 24"><rect x="3" y="6" width="6" height="12" rx="1.5"/><circle cx="12" cy="16" r="1.5" fill="currentColor"/><rect x="15" y="6" width="6" height="12" rx="1.5"/></svg>',
    measure: '<svg viewBox="0 0 24 24"><path d="M3 16 16 3l5 5-13 13H3v-5z"/><path d="M12 7l2 2M9 10l2 2M6 13l2 2"/></svg>',
    chart: '<svg viewBox="0 0 24 24"><path d="M4 19h16"/><rect x="6" y="11" width="3" height="8" rx="1"/><rect x="10.5" y="6" width="3" height="13" rx="1"/><rect x="15" y="9" width="3" height="10" rx="1"/></svg>',
    spin: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 12V3M12 12l7.5 4.5M12 12l-7.5 4.5"/><circle cx="12" cy="12" r="2" fill="currentColor"/></svg>',
    game: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M7 12h4M9 10v4M15 11h.01M17 13h.01"/></svg>',
    quiz: '<svg viewBox="0 0 24 24"><path d="M9 11l2 2 4-4"/><rect x="4" y="3" width="16" height="18" rx="3"/><path d="M8 16h8"/></svg>',
    cert: '<svg viewBox="0 0 24 24"><circle cx="12" cy="9" r="5"/><path d="M8.5 13.5 7 21l5-2.5L17 21l-1.5-7.5"/></svg>'
  };

  /* ══════════════════════════════════════════════════
     مینی‌بازی ۱: کارگاه ارزش مکانی تا میلیارد (place-value)
     ══════════════════════════════════════════════════ */
  function renderPlaceValue(stageEl, game, roundIdx, onResult) {
    var r = game.rounds[roundIdx];
    var digits = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]; // 12 رقم از صد میلیارد تا یکان
    var periods = [
      { label: 'طبقهٔ میلیارد', color: '#7c3aed', bg: '#f3e8ff', start: 0 },
      { label: 'طبقهٔ میلیون', color: '#1d4fa8', bg: '#dbeafe', start: 3 },
      { label: 'طبقهٔ هزار', color: '#0f766e', bg: '#ccfbf1', start: 6 },
      { label: 'طبقهٔ یکی', color: '#b45309', bg: '#fef3c7', start: 9 }
    ];
    var placeNames = ['صدگان', 'دهگان', 'یکان'];
    var locked = false;

    function currentValue() {
      return Number(digits.join(''));
    }

    stageEl.innerHTML =
      '<div class="mc-prompt">' + mxHtml(r.prompt) + '</div>' +
      '<div class="mc-pv-readout">' +
        '<div class="mc-pv-num" id="pvNum">۰</div>' +
        '<div class="mc-pv-words" id="pvWords">صفر</div>' +
      '</div>' +
      '<div class="mc-pv-periods" id="pvGrid"></div>' +
      '<div class="mc-feedback" id="mcFb" aria-live="polite"></div>' +
      '<div class="mc-actions">' +
        '<button type="button" class="mc-btn ghost" id="pvClear">پاک کردن رقم‌ها</button>' +
        '<button type="button" class="mc-btn" id="pvCheck">بررسی عدد</button>' +
      '</div>';

    var grid = stageEl.querySelector('#pvGrid');
    var numEl = stageEl.querySelector('#pvNum');
    var wordsEl = stageEl.querySelector('#pvWords');
    var fbEl = stageEl.querySelector('#mcFb');
    var checkBtn = stageEl.querySelector('#pvCheck');
    var clearBtn = stageEl.querySelector('#pvClear');

    function updateReadout() {
      var val = currentValue();
      numEl.textContent = faNum(val);
      wordsEl.textContent = numToWords(val);
    }

    periods.forEach(function (per) {
      var box = document.createElement('div');
      box.className = 'mc-pv-period';
      box.innerHTML = '<span class="mc-pv-period-lbl" style="color:' + per.color + ';background:' + per.bg + '">' + per.label + '</span><div class="mc-pv-cols"></div>';
      var cols = box.querySelector('.mc-pv-cols');
      for (var k = 0; k < 3; k++) {
        (function (idx, pname) {
          var c = document.createElement('div');
          c.className = 'mc-pv-col';
          c.innerHTML =
            '<small>' + pname + '</small>' +
            '<button type="button" class="mc-pv-step" data-d="1" aria-label="افزایش ' + pname + ' ' + per.label + '">+</button>' +
            '<span class="mc-pv-val" data-i="' + idx + '">۰</span>' +
            '<button type="button" class="mc-pv-step" data-d="-1" aria-label="کاهش ' + pname + ' ' + per.label + '">−</button>';
          c.addEventListener('click', function (e) {
            if (locked) return;
            var b = e.target.closest('.mc-pv-step');
            if (!b) return;
            var d = Number(b.getAttribute('data-d'));
            digits[idx] = (digits[idx] + d + 10) % 10;
            c.querySelector('.mc-pv-val').textContent = fa(digits[idx]);
            updateReadout();
          });
          cols.appendChild(c);
        })(per.start + k, placeNames[k]);
      }
      grid.appendChild(box);
    });

    clearBtn.onclick = function () {
      if (locked) return;
      for (var i = 0; i < 12; i++) digits[i] = 0;
      Array.prototype.forEach.call(grid.querySelectorAll('.mc-pv-val'), function (el) { el.textContent = '۰'; });
      fbEl.className = 'mc-feedback';
      updateReadout();
    };

    var tries = 0;
    checkBtn.onclick = function () {
      if (locked) return;
      tries++;
      var val = currentValue();
      if (val === r.target) {
        locked = true;
        sfx.ok();
        fbEl.className = 'mc-feedback show ok';
        fbEl.innerHTML = 'آفرین! عدد <b>' + faNum(r.target) + '</b> (' + numToWords(r.target) + ') کاملاً درست ساخته شد. ' + mxHtml(r.explain || '');
        checkBtn.disabled = true;
        clearBtn.disabled = true;
        onResult(tries === 1, { q: r.prompt, ans: faNum(val), correct: faNum(r.target), ok: true, attempts: tries });
      } else {
        sfx.no();
        fbEl.className = 'mc-feedback show no';
        fbEl.innerHTML = 'عدد ساخته‌شده الان <b>' + faNum(val) + '</b> (' + numToWords(val) + ') است. دوباره طبقه‌های میلیارد، میلیون، هزار و یکی را چک کن!';
        onResult(false, { q: r.prompt, ans: faNum(val), correct: faNum(r.target), ok: false, attempts: tries, partial: true });
      }
    };
  }

  /* ══════════════════════════════════════════════════
     مینی‌بازی ۲: قیچی تقریب روی محور (round-line)
     ══════════════════════════════════════════════════ */
  function renderRoundLine(stageEl, game, roundIdx, onResult) {
    var r = game.rounds[roundIdx];
    var low = r.low, high = r.high, val = r.value;
    var mid = r.mid != null ? r.mid : Number(((low + high) / 2).toFixed(4));
    function fmtRl(n) { return (Math.floor(n) === n) ? faNum(n) : fa(String(n).replace('.', '٫')); }
    var pct = Math.max(0.04, Math.min(0.96, (val - low) / (high - low)));
    var px = 70 + pct * 540;
    var midX = 340;
    var targetX = r.answer === high ? 610 : 70;
    var solved = false, tries = 0;

    function buildSvg(showSnap) {
      return '<svg viewBox="0 0 680 185" role="img" aria-label="محور تقریب عدد ' + fmtRl(val) + '">' +
        '<rect x="10" y="10" width="660" height="165" rx="18" fill="#ffffff" stroke="#dbe3f3" stroke-width="1.5"/>' +
        '<line x1="70" y1="108" x2="610" y2="108" stroke="#94a3b8" stroke-width="5" stroke-linecap="round"/>' +
        (showSnap ? '<line x1="' + px.toFixed(1) + '" y1="108" x2="' + targetX + '" y2="108" stroke="#15803d" stroke-width="7" stroke-linecap="round"/>' : '') +
        '<line x1="70" y1="92" x2="70" y2="124" stroke="#1d4fa8" stroke-width="3.5" stroke-linecap="round"/>' +
        '<line x1="' + midX + '" y1="96" x2="' + midX + '" y2="120" stroke="#f59e0b" stroke-width="3" stroke-dasharray="4 3"/>' +
        '<line x1="610" y1="92" x2="610" y2="124" stroke="#1d4fa8" stroke-width="3.5" stroke-linecap="round"/>' +
        '<text x="70" y="152" text-anchor="middle" font-size="16" font-weight="800" fill="#1e3a8a" font-family="Vazirmatn,Tahoma,sans-serif">' + fmtRl(low) + '</text>' +
        '<text x="' + midX + '" y="152" text-anchor="middle" font-size="14" font-weight="700" fill="#b45309" font-family="Vazirmatn,Tahoma,sans-serif">نیمه: ' + fmtRl(mid) + '</text>' +
        '<text x="610" y="152" text-anchor="middle" font-size="16" font-weight="800" fill="#1e3a8a" font-family="Vazirmatn,Tahoma,sans-serif">' + fmtRl(high) + '</text>' +
        '<circle cx="' + px.toFixed(1) + '" cy="108" r="10" fill="' + (showSnap ? '#15803d' : '#dc2626') + '" stroke="#ffffff" stroke-width="3"/>' +
        '<rect x="' + (px - 68).toFixed(1) + '" y="34" width="136" height="34" rx="10" fill="' + (showSnap ? '#15803d' : '#1d4fa8') + '"/>' +
        '<text x="' + px.toFixed(1) + '" y="56" text-anchor="middle" font-size="16" font-weight="900" fill="#ffffff" font-family="Vazirmatn,Tahoma,sans-serif">' + fmtRl(val) + '</text>' +
        '<line x1="' + px.toFixed(1) + '" y1="68" x2="' + px.toFixed(1) + '" y2="96" stroke="' + (showSnap ? '#15803d' : '#1d4fa8') + '" stroke-width="2.5" stroke-dasharray="3 3"/>' +
      '</svg>';
    }

    var opts = shuffle(r.options.map(function (n) { return { val: n, label: fmtRl(n) }; }));
    stageEl.innerHTML =
      '<div class="mc-prompt">' + mxHtml(r.prompt) + '</div>' +
      '<div class="mc-svg-box" id="rlSvg">' + buildSvg(false) + '</div>' +
      '<div class="mc-opts" id="rlOpts"></div>' +
      '<div class="mc-feedback" id="mcFb" aria-live="polite"></div>';

    var box = stageEl.querySelector('#rlOpts'), fbEl = stageEl.querySelector('#mcFb');
    opts.forEach(function (op, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'mc-opt';
      b.innerHTML = '<span class="mc-opt-key">' + OPT_KEYS[i] + '</span><span>' + op.label + '</span>';
      b.onclick = function () {
        if (solved || b.disabled) return;
        tries++;
        if (op.val === r.answer) {
          solved = true;
          b.classList.add('is-ok');
          stageEl.querySelector('#rlSvg').innerHTML = buildSvg(true);
          sfx.ok();
          fbEl.className = 'mc-feedback show ok';
          fbEl.innerHTML = 'درست است! ' + mxHtml(r.explain);
          Array.prototype.forEach.call(box.querySelectorAll('button'), function (x) { x.disabled = true; });
          onResult(tries === 1, { q: r.prompt, ans: op.label, correct: fmtRl(r.answer), ok: true, attempts: tries });
        } else {
          b.classList.add('is-no');
          b.disabled = true;
          sfx.no();
          fbEl.className = 'mc-feedback show no';
          fbEl.innerHTML = 'دوباره به جای نقطهٔ <b>' + fmtRl(val) + '</b> نسبت به نیمه (' + fmtRl(mid) + ') روی محور نگاه کن!';
          onResult(false, { q: r.prompt, ans: op.label, correct: fmtRl(r.answer), ok: false, attempts: tries, partial: true });
        }
      };
      box.appendChild(b);
    });
  }

  /* ══════════════════════════════════════════════════
     مینی‌بازی ۳: ساعت‌ساز عددهای مرکب (time-clock)
     ══════════════════════════════════════════════════ */
  function drawClockSvg(h, m, label) {
    var mAng = (m * 6 - 90) * Math.PI / 180;
    var hAng = (((h % 12) + m / 60) * 30 - 90) * Math.PI / 180;
    var ticks = '';
    for (var i = 0; i < 12; i++) {
      var a = (i * 30 - 90) * Math.PI / 180;
      var x1 = 100 + Math.cos(a) * 72, y1 = 100 + Math.sin(a) * 72;
      var x2 = 100 + Math.cos(a) * 82, y2 = 100 + Math.sin(a) * 82;
      ticks += '<line x1="' + x1.toFixed(1) + '" y1="' + y1.toFixed(1) + '" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) + '" stroke="#334155" stroke-width="' + (i % 3 === 0 ? 3 : 1.6) + '" stroke-linecap="round"/>';
    }
    return '<svg viewBox="0 0 200 220" style="max-width:210px" role="img" aria-label="ساعت ' + fa(h) + ' و ' + fa(m) + ' دقیقه">' +
      '<circle cx="100" cy="100" r="88" fill="#ffffff" stroke="#1d4fa8" stroke-width="5"/>' +
      '<circle cx="100" cy="100" r="80" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1"/>' +
      ticks +
      '<text x="100" y="39" text-anchor="middle" font-size="14" font-weight="900" fill="#1e293b" font-family="Vazirmatn,Tahoma,sans-serif">۱۲</text>' +
      '<text x="163" y="105" text-anchor="middle" font-size="14" font-weight="900" fill="#1e293b" font-family="Vazirmatn,Tahoma,sans-serif">۳</text>' +
      '<text x="100" y="170" text-anchor="middle" font-size="14" font-weight="900" fill="#1e293b" font-family="Vazirmatn,Tahoma,sans-serif">۶</text>' +
      '<text x="37" y="105" text-anchor="middle" font-size="14" font-weight="900" fill="#1e293b" font-family="Vazirmatn,Tahoma,sans-serif">۹</text>' +
      '<line x1="100" y1="100" x2="' + (100 + Math.cos(hAng) * 44).toFixed(1) + '" y2="' + (100 + Math.sin(hAng) * 44).toFixed(1) + '" stroke="#1e293b" stroke-width="5.5" stroke-linecap="round"/>' +
      '<line x1="100" y1="100" x2="' + (100 + Math.cos(mAng) * 64).toFixed(1) + '" y2="' + (100 + Math.sin(mAng) * 64).toFixed(1) + '" stroke="#dc2626" stroke-width="3.5" stroke-linecap="round"/>' +
      '<circle cx="100" cy="100" r="5" fill="#1d4fa8"/>' +
      '<text x="100" y="210" text-anchor="middle" font-size="13" font-weight="800" fill="#475569" font-family="Vazirmatn,Tahoma,sans-serif">' + esc(label) + '</text>' +
    '</svg>';
  }

  function renderTimeClock(stageEl, game, roundIdx, onResult) {
    var r = game.rounds[roundIdx];
    var solved = false, tries = 0;
    var opts = shuffle(r.options.map(function (t, i) { return { text: t, ok: i === 0 }; }));

    stageEl.innerHTML =
      '<div class="mc-prompt">' + mxHtml(r.prompt) + '</div>' +
      '<div class="mc-svg-box" id="tcSvg" style="gap:20px;flex-wrap:wrap">' +
        drawClockSvg(r.startH, r.startM, r.startLabel || 'زمان شروع') +
        (r.formula ? '<div style="text-align:center;padding:12px 18px;border-radius:16px;background:#fff;border:1.5px solid #dbe3f3"><div style="font-size:.82rem;color:#64748b;font-weight:700;margin-bottom:4px">محاسبهٔ زمان مرکب</div><div dir="ltr" style="font-size:1.15rem;font-weight:900;color:#1d4fa8">' + mxHtml(r.formula) + '</div></div>' : '') +
      '</div>' +
      '<div class="mc-opts" id="tcOpts"></div>' +
      '<div class="mc-feedback" id="mcFb" aria-live="polite"></div>';

    var box = stageEl.querySelector('#tcOpts'), fbEl = stageEl.querySelector('#mcFb');
    opts.forEach(function (op, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'mc-opt';
      b.innerHTML = '<span class="mc-opt-key">' + OPT_KEYS[i] + '</span><span>' + mxHtml(op.text) + '</span>';
      b.onclick = function () {
        if (solved || b.disabled) return;
        tries++;
        if (op.ok) {
          solved = true;
          b.classList.add('is-ok');
          if (r.endH != null) {
            stageEl.querySelector('#tcSvg').innerHTML =
              drawClockSvg(r.startH, r.startM, r.startLabel || 'شروع') +
              drawClockSvg(r.endH, r.endM, r.endLabel || 'نتیجه');
          }
          sfx.ok();
          fbEl.className = 'mc-feedback show ok';
          fbEl.innerHTML = 'آفرین! ' + mxHtml(r.explain);
          Array.prototype.forEach.call(box.querySelectorAll('button'), function (x) { x.disabled = true; });
          onResult(tries === 1, { q: r.prompt, ans: mxPlain(op.text), correct: mxPlain(r.options[0]), ok: true, attempts: tries });
        } else {
          b.classList.add('is-no');
          b.disabled = true;
          sfx.no();
          fbEl.className = 'mc-feedback show no';
          fbEl.innerHTML = 'یادت باشد هر ۱ ساعت = ۶۰ دقیقه و هر ۱ دقیقه = ۶۰ ثانیه است. دوباره حساب کن!';
          onResult(false, { q: r.prompt, ans: mxPlain(op.text), correct: mxPlain(r.options[0]), ok: false, attempts: tries, partial: true });
        }
      };
      box.appendChild(b);
    });
  }

  /* ══════════════════════════════════════════════════
     مینی‌بازی ۴: کشف الگوی شکل‌ها (pattern-svg)
     ══════════════════════════════════════════════════ */
  function drawPatternSvg(kind, revealFourth) {
    var cols = revealFourth ? [1, 2, 3, 4] : [1, 2, 3];
    var stepW = 160, h = 175, totalW = 660;
    var out = '<svg viewBox="0 0 ' + totalW + ' ' + h + '" role="img" aria-label="الگوی شکل‌ها"><rect x="4" y="4" width="' + (totalW - 8) + '" height="' + (h - 8) + '" rx="16" fill="#ffffff" stroke="#dbe3f3" stroke-width="1.5"/>';
    cols.forEach(function (n, idx) {
      var cx = 92 + idx * stepW, isNew = idx === 3;
      out += '<g transform="translate(' + cx + ', 74)">';
      if (kind === 'tri-dots') {
        for (var row = 0; row < n; row++) {
          for (var c = 0; c <= row; c++) {
            var x = (c - row / 2) * 20, y = (row - (n - 1) / 2) * 19;
            out += '<circle cx="' + x + '" cy="' + y + '" r="6.5" fill="' + (isNew ? '#15803d' : '#1d4fa8') + '"/>';
          }
        }
      } else if (kind === 'match-tri') {
        var tw = 28, startX = -(n * tw) / 2;
        for (var k = 0; k < n; k++) {
          var x0 = startX + k * tw;
          out += '<polygon points="' + x0 + ',20 ' + (x0 + tw / 2) + ',-14 ' + (x0 + tw) + ',20" fill="' + (isNew ? '#dcfce7' : '#e0f2fe') + '" stroke="' + (isNew ? '#15803d' : '#b45309') + '" stroke-width="3" stroke-linejoin="round"/>';
        }
      } else if (kind === 'sq-chain') {
        var sw = 26, sx = -(n * sw) / 2;
        for (var m = 0; m < n; m++) {
          out += '<rect x="' + (sx + m * sw) + '" y="-13" width="' + sw + '" height="' + sw + '" fill="' + (isNew ? '#dcfce7' : '#f3e8ff') + '" stroke="' + (isNew ? '#15803d' : '#6d28d9') + '" stroke-width="3"/>';
        }
      } else if (kind === 'stairs') {
        var bw = 18, baseX = -(n * bw) / 2;
        for (var col = 0; col < n; col++) {
          for (var b = 0; b <= col; b++) {
            out += '<rect x="' + (baseX + col * bw) + '" y="' + (24 - (b + 1) * bw) + '" width="' + (bw - 2) + '" height="' + (bw - 2) + '" rx="3" fill="' + (isNew ? '#15803d' : '#0f766e') + '"/>';
          }
        }
      }
      out += '</g>';
      out += '<text x="' + cx + '" y="152" text-anchor="middle" font-size="14" font-weight="800" fill="' + (isNew ? '#15803d' : '#334155') + '" font-family="Vazirmatn,Tahoma,sans-serif">شکل ' + fa(n) + '</text>';
    });
    if (!revealFourth) {
      out += '<rect x="524" y="34" width="96" height="84" rx="14" fill="#f8fafc" stroke="#94a3b8" stroke-width="2" stroke-dasharray="5 5"/>' +
        '<text x="572" y="86" text-anchor="middle" font-size="30" font-weight="900" fill="#64748b" font-family="Vazirmatn,Tahoma,sans-serif">؟</text>' +
        '<text x="572" y="152" text-anchor="middle" font-size="14" font-weight="800" fill="#64748b" font-family="Vazirmatn,Tahoma,sans-serif">شکل بعدی</text>';
    }
    return out + '</svg>';
  }

  function renderPatternSvg(stageEl, game, roundIdx, onResult) {
    var r = game.rounds[roundIdx];
    var solved = false, tries = 0;
    var opts = shuffle(r.options.map(function (t, i) { return { text: t, ok: i === 0 }; }));

    stageEl.innerHTML =
      '<div class="mc-prompt">' + mxHtml(r.prompt) + '</div>' +
      '<div class="mc-svg-box" id="ptSvg">' + drawPatternSvg(r.kind, false) + '</div>' +
      '<div class="mc-opts" id="ptOpts"></div>' +
      '<div class="mc-feedback" id="mcFb" aria-live="polite"></div>';

    var box = stageEl.querySelector('#ptOpts'), fbEl = stageEl.querySelector('#mcFb');
    opts.forEach(function (op, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'mc-opt';
      b.innerHTML = '<span class="mc-opt-key">' + OPT_KEYS[i] + '</span><span>' + mxHtml(op.text) + '</span>';
      b.onclick = function () {
        if (solved || b.disabled) return;
        tries++;
        if (op.ok) {
          solved = true;
          b.classList.add('is-ok');
          stageEl.querySelector('#ptSvg').innerHTML = drawPatternSvg(r.kind, true);
          sfx.ok();
          fbEl.className = 'mc-feedback show ok';
          fbEl.innerHTML = 'آفرین! ' + mxHtml(r.explain);
          Array.prototype.forEach.call(box.querySelectorAll('button'), function (x) { x.disabled = true; });
          onResult(tries === 1, { q: r.prompt, ans: mxPlain(op.text), correct: mxPlain(r.options[0]), ok: true, attempts: tries });
        } else {
          b.classList.add('is-no');
          b.disabled = true;
          sfx.no();
          fbEl.className = 'mc-feedback show no';
          fbEl.innerHTML = 'دوباره بشمار از هر شکل به شکل بعدی دقیقاً چند تا اضافه می‌شود!';
          onResult(false, { q: r.prompt, ans: mxPlain(op.text), correct: mxPlain(r.options[0]), ok: false, attempts: tries, partial: true });
        }
      };
      box.appendChild(b);
    });
  }

  /* ══════════════════════════════════════════════════
     مینی‌بازی ۵: رنگ‌آمیزی تعاملی کسر و درصد (frac-bar)
     ══════════════════════════════════════════════════ */
  function renderFracBar(stageEl, game, roundIdx, onResult) {
    var r = game.rounds[roundIdx];
    var cols = r.cols || r.total || 8, rows = r.rows || 1, total = cols * rows;
    var selected = {};
    var locked = false, tries = 0;

    function countOn() { return Object.keys(selected).filter(function (k) { return selected[k]; }).length; }

    stageEl.innerHTML =
      '<div class="mc-prompt">' + mxHtml(r.prompt) + '</div>' +
      '<div class="mc-fbar-wrap">' +
        '<div class="mc-fbar-grid" id="fbGrid" style="grid-template-columns:repeat(' + cols + ',minmax(0,1fr))"></div>' +
        '<div class="mc-fbar-status" id="fbStat">رنگ‌آمیزی‌شده: <b>۰ از ' + fa(total) + '</b></div>' +
      '</div>' +
      '<div class="mc-feedback" id="mcFb" aria-live="polite"></div>' +
      '<div class="mc-actions">' +
        '<button type="button" class="mc-btn ghost" id="fbClear">پاک کردن شکل</button>' +
        '<button type="button" class="mc-btn" id="fbCheck">بررسی شکل</button>' +
      '</div>';

    var grid = stageEl.querySelector('#fbGrid'), stat = stageEl.querySelector('#fbStat'), fbEl = stageEl.querySelector('#mcFb');
    var checkBtn = stageEl.querySelector('#fbCheck'), clearBtn = stageEl.querySelector('#fbClear');

    function updateStat() {
      var n = countOn();
      var extra = r.mode === 'pct'
        ? (' (' + fa(Math.round((n / total) * 100)) + '٪)')
        : (' — کسر <span class="mx" dir="ltr"><span class="mf"><b>' + fa(n) + '</b><i>' + fa(total) + '</i></span></span>');
      stat.innerHTML = 'رنگ‌آمیزی‌شده: <b>' + fa(n) + ' از ' + fa(total) + '</b>' + extra;
    }

    for (var i = 0; i < total; i++) {
      (function (idx) {
        var c = document.createElement('button');
        c.type = 'button';
        c.className = 'mc-fbar-cell';
        c.setAttribute('aria-label', 'خانهٔ ' + fa(idx + 1));
        c.setAttribute('aria-pressed', 'false');
        c.onclick = function () {
          if (locked) return;
          selected[idx] = !selected[idx];
          c.classList.toggle('is-on', !!selected[idx]);
          c.setAttribute('aria-pressed', String(!!selected[idx]));
          updateStat();
        };
        grid.appendChild(c);
      })(i);
    }
    updateStat();

    clearBtn.onclick = function () {
      if (locked) return;
      selected = {};
      Array.prototype.forEach.call(grid.querySelectorAll('.mc-fbar-cell'), function (el) {
        el.classList.remove('is-on');
        el.setAttribute('aria-pressed', 'false');
      });
      fbEl.className = 'mc-feedback';
      updateStat();
    };

    checkBtn.onclick = function () {
      if (locked) return;
      tries++;
      var n = countOn();
      if (n === r.target) {
        locked = true;
        sfx.ok();
        fbEl.className = 'mc-feedback show ok';
        fbEl.innerHTML = 'آفرین! دقیقاً <b>' + fa(n) + ' از ' + fa(total) + '</b> خانه را درست رنگ زدی. ' + mxHtml(r.explain || '');
        checkBtn.disabled = true;
        clearBtn.disabled = true;
        onResult(tries === 1, { q: mxPlain(r.prompt), ans: fa(n) + '/' + fa(total), correct: fa(r.target) + '/' + fa(total), ok: true, attempts: tries });
      } else {
        sfx.no();
        fbEl.className = 'mc-feedback show no';
        fbEl.innerHTML = 'الان <b>' + fa(n) + ' خانه</b> از ' + fa(total) + ' خانه رنگ شده است. ' + (n < r.target ? 'چند خانهٔ دیگر اضافه کن!' : 'تعداد خانه‌های رنگی کمی زیاد است؛ روی چند خانه بزن تا کم شود!');
        onResult(false, { q: mxPlain(r.prompt), ans: fa(n) + '/' + fa(total), correct: fa(r.target) + '/' + fa(total), ok: false, attempts: tries, partial: true });
      }
    };
  }

  /* ══════════════════════════════════════════════════
     مینی‌بازی ۶: کارگاه ارزش مکانی اعشاری (decimal-pv)
     ══════════════════════════════════════════════════ */
  function renderDecimalPv(stageEl, game, roundIdx, onResult) {
    var r = game.rounds[roundIdx];
    var digs = [0, 0, 0, 0, 0]; /* دهگان، یکان ، دهم، صدم، هزارم */
    var locked = false, tries = 0;

    function fmtDec() {
      var whole = digs[0] * 10 + digs[1];
      var frac = '' + digs[2] + digs[3] + digs[4];
      var trimmed = frac.replace(/0+$/, '');
      return fa(whole) + (trimmed ? ('٫' + fa(trimmed)) : '');
    }
    function decVal() {
      return Math.round((digs[0] * 10 + digs[1] + digs[2] * 0.1 + digs[3] * 0.01 + digs[4] * 0.001) * 1000);
    }

    stageEl.innerHTML =
      '<div class="mc-prompt">' + mxHtml(r.prompt) + '</div>' +
      '<div class="mc-pv-readout">' +
        '<div class="mc-pv-num" id="dpNum">۰</div>' +
        '<div class="mc-pv-words" id="dpHint">دهگان و یکان در سمت چپ ممیز، دهم و صدم و هزارم در سمت راست ممیز</div>' +
      '</div>' +
      '<div class="mc-dec-grid" id="dpGrid"></div>' +
      '<div class="mc-feedback" id="mcFb" aria-live="polite"></div>' +
      '<div class="mc-actions">' +
        '<button type="button" class="mc-btn ghost" id="dpClear">پاک کردن</button>' +
        '<button type="button" class="mc-btn" id="dpCheck">بررسی عدد اعشاری</button>' +
      '</div>';

    var grid = stageEl.querySelector('#dpGrid'), numEl = stageEl.querySelector('#dpNum'), fbEl = stageEl.querySelector('#mcFb');
    var checkBtn = stageEl.querySelector('#dpCheck'), clearBtn = stageEl.querySelector('#dpClear');

    function makeGroup(title, color, bg, cols) {
      var box = document.createElement('div');
      box.className = 'mc-pv-period';
      box.innerHTML = '<span class="mc-pv-period-lbl" style="color:' + color + ';background:' + bg + '">' + title + '</span><div class="mc-pv-cols" style="grid-template-columns:repeat(' + cols.length + ',minmax(58px,1fr))"></div>';
      var row = box.querySelector('.mc-pv-cols');
      cols.forEach(function (item) {
        var c = document.createElement('div');
        c.className = 'mc-pv-col';
        c.innerHTML =
          '<small>' + item.name + '</small>' +
          '<button type="button" class="mc-pv-step" data-d="1" aria-label="افزایش ' + item.name + '">+</button>' +
          '<span class="mc-pv-val" data-i="' + item.idx + '">۰</span>' +
          '<button type="button" class="mc-pv-step" data-d="-1" aria-label="کاهش ' + item.name + '">−</button>';
        c.onclick = function (e) {
          if (locked) return;
          var b = e.target.closest('.mc-pv-step');
          if (!b) return;
          digs[item.idx] = (digs[item.idx] + Number(b.getAttribute('data-d')) + 10) % 10;
          c.querySelector('.mc-pv-val').textContent = fa(digs[item.idx]);
          numEl.textContent = fmtDec();
        };
        row.appendChild(c);
      });
      return box;
    }

    grid.appendChild(makeGroup('بخش صحیح', '#1d4fa8', '#dbeafe', [{ name: 'دهگان', idx: 0 }, { name: 'یکان', idx: 1 }]));
    var sep = document.createElement('div'); sep.className = 'mc-dec-sep'; sep.textContent = '٫'; grid.appendChild(sep);
    grid.appendChild(makeGroup('بخش اعشاری', '#4d6b26', '#ecfccb', [{ name: 'دهم', idx: 2 }, { name: 'صدم', idx: 3 }, { name: 'هزارم', idx: 4 }]));

    clearBtn.onclick = function () {
      if (locked) return;
      digs = [0, 0, 0, 0, 0];
      Array.prototype.forEach.call(grid.querySelectorAll('.mc-pv-val'), function (el) { el.textContent = '۰'; });
      numEl.textContent = '۰';
      fbEl.className = 'mc-feedback';
    };

    checkBtn.onclick = function () {
      if (locked) return;
      tries++;
      var got = decVal(), target = Math.round(r.target * 1000);
      if (got === target) {
        locked = true;
        sfx.ok();
        fbEl.className = 'mc-feedback show ok';
        fbEl.innerHTML = 'آفرین! عدد اعشاری <b>' + fmtDec() + '</b> کاملاً درست ساخته شد. ' + mxHtml(r.explain || '');
        checkBtn.disabled = true; clearBtn.disabled = true;
        onResult(tries === 1, { q: mxPlain(r.prompt), ans: fmtDec(), correct: fa(String(r.target).replace('.', '٫')), ok: true, attempts: tries });
      } else {
        sfx.no();
        fbEl.className = 'mc-feedback show no';
        fbEl.innerHTML = 'عدد الان <b>' + fmtDec() + '</b> است. به جایگاه دهم، صدم و هزارم بعد از ممیز دوباره دقت کن!';
        onResult(false, { q: mxPlain(r.prompt), ans: fmtDec(), correct: fa(String(r.target).replace('.', '٫')), ok: false, attempts: tries, partial: true });
      }
    };
  }

  /* ══════════════════════════════════════════════════
     مینی‌بازی ۷: نقاله‌ساز تعاملی (slider-angle)
     ══════════════════════════════════════════════════ */
  function drawProtractorSvg(deg, solved) {
    var rad = (deg * Math.PI) / 180;
    var cx = 200, cy = 195, R = 145;
    var x2 = cx + Math.cos(rad) * R, y2 = cy - Math.sin(rad) * R;
    var ticks = '';
    for (var d = 0; d <= 180; d += 10) {
      var a = (d * Math.PI) / 180;
      var r1 = d % 30 === 0 ? R - 16 : R - 9;
      ticks += '<line x1="' + (cx + Math.cos(a) * r1).toFixed(1) + '" y1="' + (cy - Math.sin(a) * r1).toFixed(1) + '" x2="' + (cx + Math.cos(a) * R).toFixed(1) + '" y2="' + (cy - Math.sin(a) * R).toFixed(1) + '" stroke="#64748b" stroke-width="' + (d % 30 === 0 ? 2 : 1) + '"/>';
      if (d % 30 === 0) {
        ticks += '<text x="' + (cx + Math.cos(a) * (R - 29)).toFixed(1) + '" y="' + (cy - Math.sin(a) * (R - 29) + 4).toFixed(1) + '" text-anchor="middle" font-size="11" font-weight="800" fill="#475569" font-family="Vazirmatn,Tahoma,sans-serif">' + fa(d) + '°</text>';
      }
    }
    var arcR = 54;
    var ax = cx + Math.cos(rad) * arcR, ay = cy - Math.sin(rad) * arcR;
    var col = solved ? '#15803d' : '#1d4fa8';
    return '<svg viewBox="0 0 400 230" style="max-width:440px" role="img" aria-label="نقاله با زاویهٔ ' + fa(deg) + ' درجه">' +
      '<rect x="6" y="6" width="388" height="218" rx="18" fill="#ffffff" stroke="#dbe3f3" stroke-width="1.5"/>' +
      '<path d="M' + (cx - R) + ' ' + cy + ' A' + R + ' ' + R + ' 0 0 1 ' + (cx + R) + ' ' + cy + ' Z" fill="#f8fafc" stroke="#94a3b8" stroke-width="2"/>' +
      ticks +
      '<path d="M' + cx + ' ' + cy + ' L' + (cx + arcR) + ' ' + cy + ' A' + arcR + ' ' + arcR + ' 0 0 0 ' + ax.toFixed(1) + ' ' + ay.toFixed(1) + ' Z" fill="' + col + '" fill-opacity=".18" stroke="' + col + '" stroke-width="2"/>' +
      '<line x1="' + cx + '" y1="' + cy + '" x2="' + (cx + R) + '" y2="' + cy + '" stroke="#1e293b" stroke-width="4" stroke-linecap="round"/>' +
      '<line x1="' + cx + '" y1="' + cy + '" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) + '" stroke="' + col + '" stroke-width="4.5" stroke-linecap="round"/>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="6" fill="' + col + '"/>' +
      '<text x="' + cx + '" y="218" text-anchor="middle" font-size="15" font-weight="900" fill="' + col + '" font-family="Vazirmatn,Tahoma,sans-serif">زاویهٔ فعلی: ' + fa(deg) + ' درجه</text>' +
    '</svg>';
  }

  function renderSliderAngle(stageEl, game, roundIdx, onResult) {
    var r = game.rounds[roundIdx];
    var deg = r.start || 30, locked = false, tries = 0;

    stageEl.innerHTML =
      '<div class="mc-prompt">' + mxHtml(r.prompt) + '</div>' +
      '<div class="mc-svg-box" id="angSvg">' + drawProtractorSvg(deg, false) + '</div>' +
      '<div class="mc-ang-ctrl">' +
        '<button type="button" class="mc-btn ghost" data-step="-15">−۱۵°</button>' +
        '<button type="button" class="mc-btn ghost" data-step="-5">−۵°</button>' +
        '<input type="range" class="mc-ang-range" id="angRng" min="5" max="175" step="5" value="' + deg + '" aria-label="تنظیم زاویه به درجه">' +
        '<button type="button" class="mc-btn ghost" data-step="5">+۵°</button>' +
        '<button type="button" class="mc-btn ghost" data-step="15">+۱۵°</button>' +
      '</div>' +
      '<div class="mc-feedback" id="mcFb" aria-live="polite"></div>' +
      '<div class="mc-actions"><span></span><button type="button" class="mc-btn" id="angCheck">بررسی زاویه</button></div>';

    var svgBox = stageEl.querySelector('#angSvg'), rng = stageEl.querySelector('#angRng'), fbEl = stageEl.querySelector('#mcFb'), checkBtn = stageEl.querySelector('#angCheck');
    function setDeg(v) {
      deg = Math.max(5, Math.min(175, Math.round(v / 5) * 5));
      rng.value = deg;
      svgBox.innerHTML = drawProtractorSvg(deg, locked);
    }
    rng.oninput = function () { if (!locked) setDeg(Number(rng.value)); };
    Array.prototype.forEach.call(stageEl.querySelectorAll('[data-step]'), function (b) {
      b.onclick = function () { if (!locked) setDeg(deg + Number(b.getAttribute('data-step'))); };
    });

    checkBtn.onclick = function () {
      if (locked) return;
      tries++;
      if (deg === r.target) {
        locked = true;
        svgBox.innerHTML = drawProtractorSvg(deg, true);
        sfx.ok();
        fbEl.className = 'mc-feedback show ok';
        fbEl.innerHTML = 'آفرین! زاویهٔ <b>' + fa(r.target) + ' درجه</b> دقیق ساخته شد. ' + mxHtml(r.explain || '');
        checkBtn.disabled = true; rng.disabled = true;
        onResult(tries === 1, { q: mxPlain(r.prompt), ans: fa(deg) + '°', correct: fa(r.target) + '°', ok: true, attempts: tries });
      } else {
        sfx.no();
        fbEl.className = 'mc-feedback show no';
        fbEl.innerHTML = 'زاویهٔ فعلی <b>' + fa(deg) + '°</b> است — ' + (deg < r.target ? 'کمی بیشتر بازش کن!' : 'کمی کوچک‌ترش کن!');
        onResult(false, { q: mxPlain(r.prompt), ans: fa(deg) + '°', correct: fa(r.target) + '°', ok: false, attempts: tries, partial: true });
      }
    };
  }

  /* ══════════════════════════════════════════════════
     مینی‌بازی ۸: چالش تصویری چندمنظوره با نمودار و شکل SVG (visual-mcq)
     ══════════════════════════════════════════════════ */
  function drawVisualSvg(v, solved) {
    if (!v) return '';
    var F = 'Vazirmatn,Tahoma,sans-serif';
    if (v.kind === 'frac-ops') {
      return '<svg viewBox="0 0 600 130" role="img" aria-label="مدل کسر">' +
        '<rect x="6" y="6" width="588" height="118" rx="16" fill="#ffffff" stroke="#dbe3f3" stroke-width="1.5"/>' +
        '<text x="300" y="42" text-anchor="middle" font-size="14" font-weight="800" fill="#64748b" font-family="' + F + '">' + esc(v.caption || 'محاسبهٔ کسری') + '</text>' +
        '<text x="300" y="88" text-anchor="middle" font-size="26" font-weight="900" fill="' + (solved ? '#15803d' : '#9a5216') + '" font-family="' + F + '" direction="ltr">' + esc(solved && v.solvedText ? v.solvedText : v.expr) + '</text>' +
      '</svg>';
    }
    if (v.kind === 'ratio-table') {
      var cols = v.cols || [];
      var w = 580, cellW = Math.floor((w - 140) / Math.max(1, cols.length));
      var out = '<svg viewBox="0 0 600 155" role="img" aria-label="جدول تناسب">' +
        '<rect x="6" y="6" width="588" height="143" rx="16" fill="#ffffff" stroke="#dbe3f3" stroke-width="1.5"/>' +
        '<rect x="20" y="24" width="130" height="52" rx="8" fill="#0f766e"/><rect x="20" y="80" width="130" height="52" rx="8" fill="#1d4fa8"/>' +
        '<text x="85" y="56" text-anchor="middle" font-size="14" font-weight="800" fill="#ffffff" font-family="' + F + '">' + esc(v.row1) + '</text>' +
        '<text x="85" y="112" text-anchor="middle" font-size="14" font-weight="800" fill="#ffffff" font-family="' + F + '">' + esc(v.row2) + '</text>';
      cols.forEach(function (c, i) {
        var x = 158 + i * cellW;
        var v1 = (c[0] === '?' && solved && v.ans != null) ? fa(v.ans) : fa(c[0]);
        var v2 = (c[1] === '?' && solved && v.ans != null) ? fa(v.ans) : fa(c[1]);
        var isQ1 = c[0] === '?', isQ2 = c[1] === '?';
        out += '<rect x="' + x + '" y="24" width="' + (cellW - 8) + '" height="52" rx="8" fill="' + (isQ1 ? (solved ? '#dcfce7' : '#fef3c7') : '#f8fafc') + '" stroke="#cbd5e1"/>' +
          '<rect x="' + x + '" y="80" width="' + (cellW - 8) + '" height="52" rx="8" fill="' + (isQ2 ? (solved ? '#dcfce7' : '#fef3c7') : '#f8fafc') + '" stroke="#cbd5e1"/>' +
          '<text x="' + (x + (cellW - 8) / 2) + '" y="57" text-anchor="middle" font-size="18" font-weight="900" fill="' + (isQ1 ? (solved ? '#15803d' : '#b45309') : '#1e293b') + '" font-family="' + F + '">' + esc(v1) + '</text>' +
          '<text x="' + (x + (cellW - 8) / 2) + '" y="113" text-anchor="middle" font-size="18" font-weight="900" fill="' + (isQ2 ? (solved ? '#15803d' : '#b45309') : '#1e293b') + '" font-family="' + F + '">' + esc(v2) + '</text>';
      });
      return out + '</svg>';
    }
    if (v.kind === 'pct-grid') {
      var p = v.pct || 25, out2 = '<svg viewBox="0 0 420 185" style="max-width:440px" role="img" aria-label="جدول صدتایی ' + fa(p) + ' درصد">' +
        '<rect x="6" y="6" width="408" height="173" rx="16" fill="#ffffff" stroke="#dbe3f3" stroke-width="1.5"/>';
      for (var r = 0; r < 10; r++) {
        for (var c2 = 0; c2 < 10; c2++) {
          var idx = r * 10 + c2;
          out2 += '<rect x="' + (28 + c2 * 15) + '" y="' + (18 + r * 15) + '" width="13" height="13" rx="2" fill="' + (idx < p ? '#0f766e' : '#e2e8f0') + '"/>';
        }
      }
      out2 += '<text x="295" y="82" text-anchor="middle" font-size="28" font-weight="900" fill="#0f766e" font-family="' + F + '">' + fa(p) + '٪</text>' +
        '<text x="295" y="114" text-anchor="middle" font-size="14" font-weight="700" fill="#475569" font-family="' + F + '">' + esc(v.label || (fa(p) + ' خانه از ۱۰۰ خانه')) + '</text></svg>';
      return out2;
    }
    if (v.kind === 'symmetry') {
      var ax = solved ? '1' : '0';
      var shapes = {
        square: '<rect x="145" y="38" width="110" height="110" fill="#dbeafe" stroke="#1d4fa8" stroke-width="3.5"/><g opacity="' + ax + '"><line x1="200" y1="22" x2="200" y2="164" stroke="#dc2626" stroke-width="2" stroke-dasharray="5 4"/><line x1="128" y1="93" x2="272" y2="93" stroke="#dc2626" stroke-width="2" stroke-dasharray="5 4"/><line x1="133" y1="26" x2="267" y2="160" stroke="#0f766e" stroke-width="1.8" stroke-dasharray="4 4"/><line x1="267" y1="26" x2="133" y2="160" stroke="#0f766e" stroke-width="1.8" stroke-dasharray="4 4"/></g>',
        rect: '<rect x="115" y="48" width="170" height="90" fill="#dbeafe" stroke="#1d4fa8" stroke-width="3.5"/><g opacity="' + ax + '"><line x1="200" y1="28" x2="200" y2="158" stroke="#dc2626" stroke-width="2.2" stroke-dasharray="5 4"/><line x1="96" y1="93" x2="304" y2="93" stroke="#dc2626" stroke-width="2.2" stroke-dasharray="5 4"/></g>',
        eqtri: '<polygon points="200,30 132,148 268,148" fill="#dcfce7" stroke="#15803d" stroke-width="3.5"/><g opacity="' + ax + '"><line x1="200" y1="18" x2="200" y2="162" stroke="#dc2626" stroke-width="2" stroke-dasharray="5 4"/><line x1="132" y1="148" x2="244" y2="83" stroke="#dc2626" stroke-width="2" stroke-dasharray="5 4"/><line x1="268" y1="148" x2="156" y2="83" stroke="#dc2626" stroke-width="2" stroke-dasharray="5 4"/></g>',
        para: '<polygon points="150,48 280,48 250,140 120,140" fill="#fef3c7" stroke="#b45309" stroke-width="3.5"/><circle cx="200" cy="94" r="5" fill="#dc2626"/>',
        rhombus: '<polygon points="200,30 278,94 200,158 122,94" fill="#f3e8ff" stroke="#6d28d9" stroke-width="3.5"/><g opacity="' + ax + '"><line x1="200" y1="20" x2="200" y2="168" stroke="#dc2626" stroke-width="2" stroke-dasharray="5 4"/><line x1="110" y1="94" x2="290" y2="94" stroke="#dc2626" stroke-width="2" stroke-dasharray="5 4"/></g>',
        hex: '<polygon points="200,30 255,62 255,126 200,158 145,126 145,62" fill="#e0e7ff" stroke="#36599c" stroke-width="3.5"/><g opacity="' + ax + '"><line x1="200" y1="18" x2="200" y2="170" stroke="#dc2626" stroke-width="1.8" stroke-dasharray="4 4"/><line x1="130" y1="94" x2="270" y2="94" stroke="#dc2626" stroke-width="1.8" stroke-dasharray="4 4"/><line x1="140" y1="59" x2="260" y2="129" stroke="#0f766e" stroke-width="1.6" stroke-dasharray="4 4"/><line x1="260" y1="59" x2="140" y2="129" stroke="#0f766e" stroke-width="1.6" stroke-dasharray="4 4"/><line x1="168" y1="38" x2="232" y2="150" stroke="#dc2626" stroke-width="1.5" stroke-dasharray="4 4"/><line x1="232" y1="38" x2="168" y2="150" stroke="#dc2626" stroke-width="1.5" stroke-dasharray="4 4"/></g>',
        circle: '<circle cx="200" cy="94" r="58" fill="#e0f2fe" stroke="#0284c7" stroke-width="3.5"/><g opacity="' + ax + '"><line x1="200" y1="24" x2="200" y2="164" stroke="#dc2626" stroke-width="1.8" stroke-dasharray="4 4"/><line x1="130" y1="94" x2="270" y2="94" stroke="#dc2626" stroke-width="1.8" stroke-dasharray="4 4"/><line x1="150" y1="44" x2="250" y2="144" stroke="#0f766e" stroke-width="1.5" stroke-dasharray="4 4"/></g>'
      };
      shapes['eq-tri'] = shapes.eqtri;
      return '<svg viewBox="0 0 400 188" style="max-width:420px" role="img" aria-label="شکل تقارن">' +
        '<rect x="6" y="6" width="388" height="176" rx="16" fill="#ffffff" stroke="#dbe3f3" stroke-width="1.5"/>' +
        (shapes[v.shape] || shapes.square) +
        '<text x="200" y="176" text-anchor="middle" font-size="13" font-weight="800" fill="#475569" font-family="' + F + '">' + esc(v.label || '') + '</text></svg>';
    }
    if (v.kind === 'angle-arc') {
      var topVal = (solved && v.ans) ? v.ans : (v.a || '؟');
      return '<svg viewBox="0 0 420 185" style="max-width:440px" role="img" aria-label="شکل زاویه و چندضلعی">' +
        '<rect x="6" y="6" width="408" height="173" rx="16" fill="#ffffff" stroke="#dbe3f3" stroke-width="1.5"/>' +
        (v.shape === 'tri'
          ? '<polygon points="210,28 115,146 305,146" fill="#eef4ff" stroke="#1d4fa8" stroke-width="3.2"/>' +
            '<text x="210" y="62" text-anchor="middle" font-size="15" font-weight="900" fill="' + (solved ? '#15803d' : '#b91c1c') + '" font-family="' + F + '">' + esc(topVal) + '</text>' +
            '<text x="148" y="138" text-anchor="middle" font-size="14" font-weight="800" fill="#1e293b" font-family="' + F + '">' + esc(v.b || '') + '</text>' +
            '<text x="272" y="138" text-anchor="middle" font-size="14" font-weight="800" fill="#1e293b" font-family="' + F + '">' + esc(v.c || '') + '</text>'
          : '<polygon points="140,36 280,36 310,142 110,142" fill="#f3e8ff" stroke="#5b3da8" stroke-width="3.2"/>' +
            '<text x="210" y="96" text-anchor="middle" font-size="16" font-weight="900" fill="' + (solved ? '#15803d' : '#1e293b') + '" font-family="' + F + '">' + esc(solved && v.ans ? (v.label.replace('؟', v.ans)) : (v.label || '')) + '</text>') +
        '<text x="210" y="169" text-anchor="middle" font-size="13" font-weight="800" fill="#475569" font-family="' + F + '">' + esc(v.caption || '') + '</text></svg>';
    }
    if (v.kind === 'decimal-grid') {
      if (v.hundredths != null) {
        var hh = Number(v.hundredths) || 0;
        var dg = '<svg viewBox="0 0 420 185" style="max-width:440px" role="img" aria-label="جدول صدتایی عدد اعشاری">' +
          '<rect x="6" y="6" width="408" height="173" rx="16" fill="#ffffff" stroke="#dbe3f3" stroke-width="1.5"/>';
        for (var dr = 0; dr < 10; dr++) {
          for (var dc = 0; dc < 10; dc++) {
            var di = dr * 10 + dc;
            dg += '<rect x="' + (28 + dc * 15) + '" y="' + (18 + dr * 15) + '" width="13" height="13" rx="2" fill="' + (di < hh ? '#4d6b26' : '#e2e8f0') + '"/>';
          }
        }
        dg += '<text x="295" y="82" text-anchor="middle" font-size="24" font-weight="900" fill="' + (solved ? '#15803d' : '#4d6b26') + '" font-family="' + F + '">' + (solved ? fa('0٫' + (hh < 10 ? '0' : '') + hh) : '؟ از ۱۰۰') + '</text>' +
          '<text x="295" y="114" text-anchor="middle" font-size="13" font-weight="700" fill="#475569" font-family="' + F + '">' + esc(v.caption || (fa(hh) + ' صدم')) + '</text></svg>';
        return dg;
      }
      return '<svg viewBox="0 0 600 140" role="img" aria-label="مدل عدد اعشاری">' +
        '<rect x="6" y="6" width="588" height="128" rx="16" fill="#ffffff" stroke="#dbe3f3" stroke-width="1.5"/>' +
        '<text x="300" y="42" text-anchor="middle" font-size="14" font-weight="800" fill="#64748b" font-family="' + F + '">' + esc(v.caption || 'عددهای اعشاری') + '</text>' +
        '<text x="300" y="92" text-anchor="middle" font-size="27" font-weight="900" fill="' + (solved ? '#15803d' : '#4d6b26') + '" font-family="' + F + '" direction="ltr">' + esc(solved && v.solvedText ? v.solvedText : (v.expr || '')) + '</text>' +
      '</svg>';
    }
    if (v.kind === 'shape-area') {
      var u = v.unit ? (' ' + v.unit) : '';
      var inner = '';
      if (v.shape === 'rhombus') {
        var d1L = typeof v.d1 === 'number' ? ('قطر ۱ = ' + fa(v.d1) + u) : (v.d1 || '');
        var d2L = typeof v.d2 === 'number' ? ('قطر ۲ = ' + fa(v.d2) + u) : (v.d2 || '');
        inner = '<polygon points="210,20 315,86 210,152 105,86" fill="#ccfbf1" stroke="#0b6b78" stroke-width="3"/>' +
          '<line x1="210" y1="20" x2="210" y2="152" stroke="#dc2626" stroke-width="2" stroke-dasharray="5 4"/>' +
          '<line x1="105" y1="86" x2="315" y2="86" stroke="#1d4fa8" stroke-width="2" stroke-dasharray="5 4"/>' +
          '<text x="270" y="78" text-anchor="middle" font-size="12.5" font-weight="900" fill="#1d4fa8" font-family="' + F + '">' + esc(d1L) + '</text>' +
          '<text x="255" y="48" font-size="12.5" font-weight="900" fill="#dc2626" font-family="' + F + '">' + esc(d2L) + '</text>';
      } else if (v.shape === 'trapezoid' || v.shape === 'trap') {
        var b1L = typeof v.b1 === 'number' ? ('قاعدهٔ بالا = ' + fa(v.b1) + u) : (v.b1 || '');
        var b2L = typeof v.b2 === 'number' ? ('قاعدهٔ پایین = ' + fa(v.b2) + u) : (v.b2 || '');
        var hL = typeof v.h === 'number' ? ('ارتفاع = ' + fa(v.h) + u) : (v.h || '');
        inner = '<polygon points="150,34 270,34 320,136 100,136" fill="#fef3c7" stroke="#b45309" stroke-width="3"/>' +
          '<line x1="150" y1="34" x2="150" y2="136" stroke="#dc2626" stroke-width="2" stroke-dasharray="5 4"/>' +
          '<text x="210" y="25" text-anchor="middle" font-size="12.5" font-weight="900" fill="#1e293b" font-family="' + F + '">' + esc(b1L) + '</text>' +
          '<text x="210" y="153" text-anchor="middle" font-size="12.5" font-weight="900" fill="#1e293b" font-family="' + F + '">' + esc(b2L) + '</text>' +
          '<text x="160" y="92" font-size="12.5" font-weight="900" fill="#dc2626" font-family="' + F + '">' + esc(hL) + '</text>';
      } else if (v.shape === 'circle') {
        var cDim = v.dimLabel || v.dim || (v.d != null ? ('قطر = ' + fa(v.d) + u) : '');
        inner = '<circle cx="210" cy="84" r="54" fill="#e0f2fe" stroke="#0b6b78" stroke-width="3.2"/>' +
          '<line x1="156" y1="84" x2="264" y2="84" stroke="#dc2626" stroke-width="2.4"/>' +
          '<circle cx="210" cy="84" r="4" fill="#0b6b78"/>' +
          '<text x="210" y="74" text-anchor="middle" font-size="13.5" font-weight="900" fill="#dc2626" font-family="' + F + '">' + esc(cDim) + '</text>';
      } else if (v.shape === 'box' || v.shape === 'cube') {
        var bDim = v.dim || (v.l != null ? (fa(v.l) + ' × ' + fa(v.w) + ' × ' + fa(v.h) + u) : '');
        inner = '<polygon points="130,62 255,62 295,32 170,32" fill="#bae6fd" stroke="#0b6b78" stroke-width="2.5"/>' +
          '<rect x="130" y="62" width="125" height="74" fill="#e0f2fe" stroke="#0b6b78" stroke-width="2.5"/>' +
          '<polygon points="255,62 295,32 295,106 255,136" fill="#7dd3fc" stroke="#0b6b78" stroke-width="2.5"/>' +
          '<text x="192" y="104" text-anchor="middle" font-size="14" font-weight="900" fill="#0c4a6e" font-family="' + F + '">' + esc(bDim) + '</text>';
      } else {
        inner = '<rect x="165" y="24" width="90" height="118" rx="8" fill="#f8fafc" stroke="#0b6b78" stroke-width="3"/>' +
          '<rect x="168" y="68" width="84" height="71" rx="4" fill="#38bdf8" fill-opacity=".45"/>' +
          '<text x="210" y="108" text-anchor="middle" font-size="16" font-weight="900" fill="#0c4a6e" font-family="' + F + '">' + esc(v.dim || '') + '</text>';
      }
      return '<svg viewBox="0 0 420 184" style="max-width:440px" role="img" aria-label="شکل اندازه‌گیری">' +
        '<rect x="6" y="6" width="408" height="172" rx="16" fill="#ffffff" stroke="#dbe3f3" stroke-width="1.5"/>' + inner +
        (v.label ? '<text x="210" y="172" text-anchor="middle" font-size="12" font-weight="800" fill="#475569" font-family="' + F + '">' + esc(v.label) + '</text>' : '') +
      '</svg>';
    }
    if (v.kind === 'bar-chart') {
      var bars = v.bars || [], maxV = Math.max.apply(null, bars.map(function (b) { return b.v; }).concat([1]));
      var bw = Math.floor(380 / Math.max(1, bars.length));
      var out3 = '<svg viewBox="0 0 480 212" style="max-width:490px" role="img" aria-label="نمودار ستونی">' +
        '<rect x="6" y="6" width="468" height="200" rx="16" fill="#ffffff" stroke="#dbe3f3" stroke-width="1.5"/>' +
        (v.title ? '<text x="240" y="28" text-anchor="middle" font-size="13.5" font-weight="800" fill="#475569" font-family="' + F + '">' + esc(v.title) + '</text>' : '') +
        '<line x1="42" y1="170" x2="444" y2="170" stroke="#64748b" stroke-width="2"/>';
      bars.forEach(function (b, i) {
        var h = Math.round((b.v / maxV) * 102);
        var x = 56 + i * bw;
        out3 += '<rect x="' + x + '" y="' + (170 - h) + '" width="' + Math.min(48, bw - 18) + '" height="' + h + '" rx="6" fill="' + (b.c || '#5b3da8') + '"/>' +
          '<text x="' + (x + Math.min(48, bw - 18) / 2) + '" y="' + (162 - h) + '" text-anchor="middle" font-size="13" font-weight="900" fill="#1e293b" font-family="' + F + '">' + fa(b.v) + '</text>' +
          '<text x="' + (x + Math.min(48, bw - 18) / 2) + '" y="190" text-anchor="middle" font-size="12" font-weight="800" fill="#475569" font-family="' + F + '">' + esc(b.l) + '</text>';
      });
      return out3 + '</svg>';
    }
    if (v.kind === 'spinner') {
      var rawSlices = v.slices || ['#2563eb', '#2563eb', '#16a34a', '#dc2626'];
      var slices = rawSlices.map(function (item) { return typeof item === 'string' ? item : (item && item.color ? item.color : '#2563eb'); });
      var n = slices.length, cx = 112, cy = 96, R = 68;
      var out4 = '<svg viewBox="0 0 460 192" style="max-width:480px" role="img" aria-label="چرخونهٔ احتمال">' +
        '<rect x="6" y="6" width="448" height="180" rx="16" fill="#ffffff" stroke="#dbe3f3" stroke-width="1.5"/>';
      for (var s = 0; s < n; s++) {
        var a1 = (s / n) * Math.PI * 2 - Math.PI / 2, a2 = ((s + 1) / n) * Math.PI * 2 - Math.PI / 2;
        var x1 = cx + R * Math.cos(a1), y1 = cy + R * Math.sin(a1), x2 = cx + R * Math.cos(a2), y2 = cy + R * Math.sin(a2);
        out4 += '<path d="M' + cx + ' ' + cy + ' L' + x1.toFixed(1) + ' ' + y1.toFixed(1) + ' A' + R + ' ' + R + ' 0 ' + (n === 1 ? 1 : 0) + ' 1 ' + x2.toFixed(1) + ' ' + y2.toFixed(1) + ' Z" fill="' + slices[s] + '" stroke="#ffffff" stroke-width="2.5"/>';
      }
      out4 += '<circle cx="' + cx + '" cy="' + cy + '" r="8" fill="#1e293b" stroke="#ffffff" stroke-width="2.5"/>' +
        '<polygon points="' + cx + ',18 ' + (cx - 8) + ',32 ' + (cx + 8) + ',32" fill="#1e293b"/>' +
        '<text x="322" y="88" text-anchor="middle" font-size="14" font-weight="900" fill="#1e293b" font-family="' + F + '">' + esc(v.title || v.label || 'چرخونهٔ مساوی') + '</text>' +
        '<text x="322" y="114" text-anchor="middle" font-size="13" font-weight="700" fill="#475569" font-family="' + F + '">' + esc(v.sub || (fa(n) + ' بخش مساوی')) + '</text></svg>';
      return out4;
    }
    return '';
  }

  function renderVisualMcq(stageEl, game, roundIdx, onResult) {
    var r = game.rounds[roundIdx];
    var solved = false, tries = 0;
    var opts = shuffle(r.options.map(function (t, i) { return { text: t, ok: i === 0 }; }));

    stageEl.innerHTML =
      '<div class="mc-prompt">' + mxHtml(r.prompt) + '</div>' +
      (r.visual ? '<div class="mc-svg-box" id="vmSvg">' + drawVisualSvg(r.visual, false) + '</div>' : '') +
      '<div class="mc-opts" id="vmOpts"></div>' +
      '<div class="mc-feedback" id="mcFb" aria-live="polite"></div>';

    var box = stageEl.querySelector('#vmOpts'), fbEl = stageEl.querySelector('#mcFb');
    opts.forEach(function (op, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'mc-opt';
      b.innerHTML = '<span class="mc-opt-key">' + OPT_KEYS[i] + '</span><span>' + mxHtml(op.text) + '</span>';
      b.onclick = function () {
        if (solved || b.disabled) return;
        tries++;
        if (op.ok) {
          solved = true;
          b.classList.add('is-ok');
          var sv = stageEl.querySelector('#vmSvg');
          if (sv && r.visual) sv.innerHTML = drawVisualSvg(r.visual, true);
          sfx.ok();
          fbEl.className = 'mc-feedback show ok';
          fbEl.innerHTML = 'آفرین! ' + mxHtml(r.explain || '');
          Array.prototype.forEach.call(box.querySelectorAll('button'), function (x) { x.disabled = true; });
          onResult(tries === 1, { q: mxPlain(r.prompt), ans: mxPlain(op.text), correct: mxPlain(r.options[0]), ok: true, attempts: tries });
        } else {
          b.classList.add('is-no');
          b.disabled = true;
          sfx.no();
          fbEl.className = 'mc-feedback show no';
          fbEl.innerHTML = mxHtml(r.hint || 'دوباره با دقت به شکل و عددها نگاه کن و امتحان کن!');
          onResult(false, { q: mxPlain(r.prompt), ans: mxPlain(op.text), correct: mxPlain(r.options[0]), ok: false, attempts: tries, partial: true });
        }
      };
      box.appendChild(b);
    });
  }

  var GAME_RENDERERS = {
    'place-value': renderPlaceValue,
    'round-line': renderRoundLine,
    'time-clock': renderTimeClock,
    'pattern-svg': renderPatternSvg,
    'frac-bar': renderFracBar,
    'decimal-pv': renderDecimalPv,
    'slider-angle': renderSliderAngle,
    'visual-mcq': renderVisualMcq
  };

  /* ══════════════════════════════════════════════════
     اجرای اصلی صفحه
     ══════════════════════════════════════════════════ */
  function start(opts) {
    opts = opts || {};
    var D = CHAPTER_DATA;
    if (!D) return;
    var gameId = opts.gameId || ('math-' + D.key + '-end');
    var root = document.getElementById('main');
    if (!root) return;

    if (D.accent) document.documentElement.style.setProperty('--mc-accent', D.accent);
    if (D.accent2) document.documentElement.style.setProperty('--mc-accent-2', D.accent2);
    if (D.soft) document.documentElement.style.setProperty('--mc-soft-light', D.soft);

    var savedAll = readAll();
    var state = savedAll.lessons[D.key] || { games: {}, quiz: null, cert: false, pct: 0 };
    if (!state.games) state.games = {};
    var studentName = getStudentName();

    if (g.HakimCompanion && typeof g.HakimCompanion.mount === 'function') {
      g.HakimCompanion.mount({
        gameId: gameId,
        name: studentName || 'دوست من',
        intro: 'خوش آمدی! اول با بازی‌های کوتاه فصل ' + fa(D.chapter) + ' گرم کن و بعد آزمون جامع را بده تا گواهی‌نامه‌ات را بگیری.'
      });
    }

    var soundBtn = document.getElementById('soundBtn');
    if (soundBtn) {
      soundBtn.addEventListener('click', function () {
        soundOn = !soundOn;
        soundBtn.setAttribute('aria-pressed', String(soundOn));
        soundBtn.textContent = soundOn ? 'صدا: روشن' : 'صدا: خاموش';
      });
    }

    function computePct() {
      var gCount = D.games.length;
      var gDone = 0;
      D.games.forEach(function (gm) { if ((state.games[gm.id] || 0) > 0) gDone++; });
      var qPart = state.quiz ? (state.quiz.pct / 100) * 50 : 0;
      var gPart = gCount ? (gDone / gCount) * 50 : 0;
      return Math.round(gPart + qPart);
    }
    function persist() {
      state.pct = computePct();
      saveLesson(D.key, state);
      updateHeaderStats();
    }

    var activeTab = 'games';
    var activeGame = null;

    root.innerHTML =
      '<section class="mc-hero">' +
        '<div class="mc-hero-top">' +
          '<div>' +
            '<span class="mc-hero-kicker">ایستگاه پایان فصل ' + fa(D.chapter) + ' · صفحه‌های ' + esc(D.pages) + '</span>' +
            '<h2>' + esc(D.title) + '</h2>' +
            '<p>' + esc(D.subtitle) + '</p>' +
          '</div>' +
          '<div class="mc-hero-stats">' +
            '<div class="mc-stat-box"><b id="stGames">۰ از ۴</b><small>بازی‌های کوتاه</small></div>' +
            '<div class="mc-stat-box"><b id="stStars">۰ از ۱۲</b><small>ستاره‌ها</small></div>' +
            '<div class="mc-stat-box"><b id="stQuiz">—</b><small>بهترین آزمون</small></div>' +
          '</div>' +
        '</div>' +
        '<div class="mc-name-bar">' +
          '<label for="mcStudentName">نام دانش‌آموز (برای گواهی و پنل معلم):</label>' +
          '<input id="mcStudentName" type="text" maxlength="48" placeholder="مثلاً امیرعلی یا سارا" value="' + esc(studentName) + '">' +
          '<span class="mc-name-hint">ذخیرهٔ خودکار روی همین دستگاه</span>' +
        '</div>' +
      '</section>' +
      '<nav class="mc-tabs" role="tablist" aria-label="بخش‌های ایستگاه پایان فصل">' +
        '<button type="button" class="mc-tab is-active" role="tab" data-tab="games" aria-selected="true">' + ICONS.game + '<span>بازی‌های کوتاه</span><span class="mc-tab-badge" id="tbGames">' + fa(D.games.length) + ' بازی</span></button>' +
        '<button type="button" class="mc-tab" role="tab" data-tab="quiz" aria-selected="false">' + ICONS.quiz + '<span>آزمون جامع</span><span class="mc-tab-badge">' + fa(D.quiz.length) + ' سؤال</span></button>' +
        '<button type="button" class="mc-tab" role="tab" data-tab="cert" aria-selected="false">' + ICONS.cert + '<span>گواهی‌نامه</span><span class="mc-tab-badge" id="tbCert">قفل</span></button>' +
      '</nav>' +
      '<section class="mc-panel" id="panelGames" role="tabpanel"></section>' +
      '<section class="mc-panel" id="panelQuiz" role="tabpanel" hidden></section>' +
      '<section class="mc-panel" id="panelCert" role="tabpanel" hidden></section>';

    var nameInput = root.querySelector('#mcStudentName');
    nameInput.addEventListener('input', function () {
      studentName = nameInput.value.trim();
      setStudentName(studentName);
      if (activeTab === 'cert') renderCert();
    });
    if (g.HakimStudent && typeof g.HakimStudent.onChange === 'function') {
      g.HakimStudent.onChange(function (n) {
        if (n && n !== studentName) {
          studentName = n;
          nameInput.value = n;
          if (activeTab === 'cert') renderCert();
        }
      });
    }
    g.addEventListener('hakim-student-change', function () {
      var n = getStudentName();
      if (n && n !== studentName) {
        studentName = n;
        nameInput.value = n;
        if (activeTab === 'cert') renderCert();
      }
    });

    function updateHeaderStats() {
      var doneGames = 0, totalStars = 0, maxStars = D.games.length * 3;
      D.games.forEach(function (gm) {
        var s = Number(state.games[gm.id]) || 0;
        if (s > 0) doneGames++;
        totalStars += s;
      });
      root.querySelector('#stGames').textContent = fa(doneGames) + ' از ' + fa(D.games.length);
      root.querySelector('#stStars').textContent = fa(totalStars) + ' از ' + fa(maxStars);
      root.querySelector('#stQuiz').textContent = state.quiz ? (fa(state.quiz.score) + ' از ' + fa(state.quiz.total)) : '—';
      root.querySelector('#tbCert').textContent = state.cert ? 'آماده ✓' : 'نیاز به آزمون';
    }

    function switchTab(tab) {
      activeTab = tab;
      Array.prototype.forEach.call(root.querySelectorAll('.mc-tab'), function (b) {
        var on = b.getAttribute('data-tab') === tab;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-selected', String(on));
      });
      root.querySelector('#panelGames').hidden = tab !== 'games';
      root.querySelector('#panelQuiz').hidden = tab !== 'quiz';
      root.querySelector('#panelCert').hidden = tab !== 'cert';
      if (tab === 'games') renderGamesHome();
      else if (tab === 'quiz') renderQuizView();
      else if (tab === 'cert') renderCert();
    }

    Array.prototype.forEach.call(root.querySelectorAll('.mc-tab'), function (b) {
      b.addEventListener('click', function () { switchTab(b.getAttribute('data-tab')); });
    });
    var certNav = document.getElementById('certNavBtn');
    if (certNav) certNav.addEventListener('click', function () { switchTab('cert'); });

    /* ── تب ۱: بازی‌های کوتاه ── */
    function renderGamesHome() {
      var panel = root.querySelector('#panelGames');
      activeGame = null;
      var html = '<div class="mc-games-grid">';
      D.games.forEach(function (gm, idx) {
        var st = Number(state.games[gm.id]) || 0;
        var starsHtml = '<span class="mc-stars" aria-label="' + fa(st) + ' ستاره از ۳">';
        for (var i = 1; i <= 3; i++) starsHtml += '<span class="' + (i <= st ? 'on' : '') + '">★</span>';
        starsHtml += '</span>';
        html +=
          '<article class="mc-game-card">' +
            '<div class="mc-game-head">' +
              '<span class="mc-game-ic" aria-hidden="true">' + (ICONS[gm.icon] || ICONS.game) + '</span>' +
              '<div><small style="color:var(--mc-accent);font-weight:800;font-size:.75rem">بازی ' + fa(idx + 1) + ' از ' + fa(D.games.length) + ' · ' + esc(gm.pages) + '</small><h3>' + esc(gm.title) + '</h3></div>' +
            '</div>' +
            '<p>' + esc(gm.desc) + '</p>' +
            '<div class="mc-game-meta">' + starsHtml +
              '<button type="button" class="mc-btn" data-play="' + esc(gm.id) + '">' + (st ? 'بازی دوباره ←' : 'شروع بازی ←') + '</button>' +
            '</div>' +
          '</article>';
      });
      html += '</div>';
      html += '<div style="margin-top:20px;padding:16px 20px;border-radius:18px;background:var(--mc-surface);border:1.5px dashed var(--mc-line);display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px">' +
        '<div><b>آمادهٔ ارزیابی کل فصل ' + fa(D.chapter) + ' هستی؟</b><div style="font-size:.84rem;color:var(--mc-muted)">آزمون جامع ' + fa(D.quiz.length) + ' سؤالی را بده تا گواهی‌نامهٔ رسمی پایان فصل برایت ساخته شود.</div></div>' +
        '<button type="button" class="mc-btn ok" id="goQuizFromGames">ورود به آزمون جامع ←</button>' +
      '</div>';
      panel.innerHTML = html;
      Array.prototype.forEach.call(panel.querySelectorAll('[data-play]'), function (btn) {
        btn.onclick = function () {
          var id = btn.getAttribute('data-play');
          var gm = D.games.find(function (x) { return x.id === id; });
          if (gm) runMiniGame(gm);
        };
      });
      var gq = panel.querySelector('#goQuizFromGames');
      if (gq) gq.onclick = function () { switchTab('quiz'); };
    }

    function runMiniGame(gm) {
      var panel = root.querySelector('#panelGames');
      activeGame = gm;
      var rIdx = 0, firstTryWins = 0, roundStates = gm.rounds.map(function () { return ''; });
      var startedAt = Date.now();

      function renderRound() {
        var dots = gm.rounds.map(function (_, i) {
          var cls = i === rIdx ? 'cur' : (roundStates[i] || '');
          return '<span class="mc-round-dot ' + cls + '">' + fa(i + 1) + '</span>';
        }).join('');
        panel.innerHTML =
          '<div class="mc-stage">' +
            '<div class="mc-stage-head">' +
              '<div><small style="color:var(--mc-accent);font-weight:800">' + esc(gm.pages) + '</small><h3 class="mc-stage-title">' + esc(gm.title) + '</h3></div>' +
              '<div class="mc-round-pills">' + dots + '<button type="button" class="mc-btn ghost" id="backGamesBtn" style="margin-inline-start:8px">بازگشت به بازی‌ها</button></div>' +
            '</div>' +
            '<div id="mcRoundBody"></div>' +
            '<div class="mc-actions" id="mcNextWrap" style="display:none;justify-content:flex-end"><button type="button" class="mc-btn ok" id="mcNextBtn">' + (rIdx + 1 < gm.rounds.length ? 'مرحلهٔ بعدی ←' : 'پایان بازی و ثبت ستاره ★') + '</button></div>' +
          '</div>';
        panel.querySelector('#backGamesBtn').onclick = renderGamesHome;

        var body = panel.querySelector('#mcRoundBody');
        var nextWrap = panel.querySelector('#mcNextWrap');
        var nextBtn = panel.querySelector('#mcNextBtn');
        var renderer = CUSTOM_GAMES[gm.type] || GAME_RENDERERS[gm.type];
        if (g.HakimCompanion) g.HakimCompanion.taskStart();

        renderer(body, gm, rIdx, function (firstTryOk, rep) {
          if (g.HakimCompanion) {
            g.HakimCompanion.reportAnswer({
              name: studentName || 'دانش‌آموز',
              gameId: gameId,
              stage: gm.title,
              questionId: gm.id + '-r' + (rIdx + 1),
              questionNum: rIdx + 1,
              questionText: rep.q,
              studentAnswer: rep.ans,
              correctAnswer: rep.correct,
              isCorrect: rep.ok,
              attempts: rep.attempts
            });
            g.HakimCompanion.answer(rep.ok);
          }
          if (rep.partial) return;
          if (firstTryOk) firstTryWins++;
          roundStates[rIdx] = firstTryOk ? 'ok' : 'no';
          nextWrap.style.display = 'flex';
          nextBtn.onclick = function () {
            rIdx++;
            if (rIdx < gm.rounds.length) renderRound();
            else finishMiniGame();
          };
        });
      }

      function finishMiniGame() {
        var total = gm.rounds.length;
        var ratio = firstTryWins / total;
        var stars = ratio >= 0.99 ? 3 : (ratio >= 0.5 ? 2 : 1);
        state.games[gm.id] = Math.max(Number(state.games[gm.id]) || 0, stars);
        persist();
        sfx.win();
        if (g.HakimCompanion) {
          g.HakimCompanion.stageDone(gm.title, stars === 3);
          g.HakimCompanion.reportStage({
            name: studentName || 'دانش‌آموز',
            gameId: gameId,
            stageId: gm.id,
            stage: gm.title,
            solved: firstTryWins,
            total: total,
            stars: stars,
            durationSec: Math.round((Date.now() - startedAt) / 1000),
            startedAt: startedAt
          });
        }
        var starsStr = '';
        for (var i = 1; i <= 3; i++) starsStr += '<span class="' + (i <= stars ? 'on' : '') + '" style="font-size:2rem">★</span>';
        panel.innerHTML =
          '<div class="mc-stage" style="text-align:center;padding:30px 20px">' +
            '<div class="mc-stars" style="justify-content:center;margin-bottom:8px">' + starsStr + '</div>' +
            '<h3 style="margin:6px 0;font-size:1.3rem;font-weight:900">بازی «' + esc(gm.title) + '» کامل شد!</h3>' +
            '<p style="color:var(--mc-muted);margin:0 0 20px">' + fa(firstTryWins) + ' از ' + fa(total) + ' مرحله را در اولین تلاش درست حل کردی و ' + fa(stars) + ' ستاره گرفتی.</p>' +
            '<div style="display:flex;justify-content:center;flex-wrap:wrap;gap:10px">' +
              '<button type="button" class="mc-btn" id="mgBack">برگشت به بازی‌های فصل</button>' +
              '<button type="button" class="mc-btn ghost" id="mgReplay">بازی دوباره</button>' +
              '<button type="button" class="mc-btn ok" id="mgQuiz">رفتن به آزمون جامع ←</button>' +
            '</div>' +
          '</div>';
        panel.querySelector('#mgBack').onclick = renderGamesHome;
        panel.querySelector('#mgReplay').onclick = function () { runMiniGame(gm); };
        panel.querySelector('#mgQuiz').onclick = function () { switchTab('quiz'); };
      }

      renderRound();
    }

    /* ── تب ۲: آزمون جامع ۲۰ سؤالی ── */
    var quizRun = null;
    function initQuizRun() {
      quizRun = {
        startedAt: Date.now(),
        cur: 0,
        submitted: false,
        items: D.quiz.map(function (q, idx) {
          var choices = shuffle(q.opts.map(function (t, i) { return { text: t, ok: i === 0 }; }));
          return { idx: idx, topic: q.topic, q: q.q, explain: q.explain, correct: q.opts[0], choices: choices, picked: -1 };
        })
      };
    }

    function renderQuizView() {
      var panel = root.querySelector('#panelQuiz');
      if (!quizRun) initQuizRun();
      if (quizRun.submitted) { renderQuizResult(panel); return; }

      var it = quizRun.items[quizRun.cur];
      var answered = quizRun.items.filter(function (x) { return x.picked >= 0; }).length;
      var total = quizRun.items.length;
      var pct = Math.round((answered / total) * 100);

      var mapHtml = quizRun.items.map(function (x, i) {
        var cls = i === quizRun.cur ? 'cur' : (x.picked >= 0 ? 'ans' : '');
        return '<button type="button" class="' + cls + '" data-qi="' + i + '" aria-label="سؤال ' + fa(i + 1) + '">' + fa(i + 1) + '</button>';
      }).join('');

      var optsHtml = it.choices.map(function (c, i) {
        return '<button type="button" class="mc-opt ' + (it.picked === i ? 'is-picked' : '') + '" data-ci="' + i + '">' +
          '<span class="mc-opt-key">' + OPT_KEYS[i] + '</span><span>' + mxHtml(c.text) + '</span></button>';
      }).join('');

      panel.innerHTML =
        '<div class="mc-quiz-card">' +
          '<div class="mc-quiz-top">' +
            '<span class="mc-topic-chip">' + esc(it.topic) + '</span>' +
            '<span style="font-size:.84rem;font-weight:800;color:var(--mc-muted)">سؤال ' + fa(quizRun.cur + 1) + ' از ' + fa(total) + ' · پاسخ‌داده‌شده: ' + fa(answered) + '</span>' +
          '</div>' +
          '<div class="mc-bar"><i style="width:' + pct + '%"></i></div>' +
          '<div class="mc-qmap" id="qMap">' + mapHtml + '</div>' +
          '<div class="mc-prompt">' + fa(quizRun.cur + 1) + 'ـ ' + mxHtml(it.q) + '</div>' +
          '<div class="mc-opts" id="qOpts">' + optsHtml + '</div>' +
          '<div class="mc-actions">' +
            '<div style="display:flex;gap:8px">' +
              '<button type="button" class="mc-btn ghost" id="qPrev"' + (quizRun.cur === 0 ? ' disabled' : '') + '>→ سؤال قبلی</button>' +
              '<button type="button" class="mc-btn ghost" id="qNext"' + (quizRun.cur === total - 1 ? ' disabled' : '') + '>سؤال بعدی ←</button>' +
            '</div>' +
            '<button type="button" class="mc-btn ok" id="qSubmit"' + (answered < total ? ' disabled' : '') + '>' +
              (answered < total ? ('پاسخ به ' + fa(total - answered) + ' سؤال مانده') : 'ثبت نهایی آزمون و مشاهدهٔ کارنامه ✓') +
            '</button>' +
          '</div>' +
        '</div>';

      Array.prototype.forEach.call(panel.querySelectorAll('#qMap button'), function (b) {
        b.onclick = function () { quizRun.cur = Number(b.getAttribute('data-qi')); renderQuizView(); };
      });
      Array.prototype.forEach.call(panel.querySelectorAll('#qOpts button'), function (b) {
        b.onclick = function () {
          it.picked = Number(b.getAttribute('data-ci'));
          sfx.ok();
          if (quizRun.cur < total - 1 && quizRun.items[quizRun.cur + 1].picked < 0) quizRun.cur++;
          renderQuizView();
        };
      });
      panel.querySelector('#qPrev').onclick = function () { if (quizRun.cur > 0) { quizRun.cur--; renderQuizView(); } };
      panel.querySelector('#qNext').onclick = function () { if (quizRun.cur < total - 1) { quizRun.cur++; renderQuizView(); } };
      panel.querySelector('#qSubmit').onclick = function () { submitQuiz(); };
    }

    function submitQuiz() {
      quizRun.submitted = true;
      var score = 0, total = quizRun.items.length, byTopic = {};
      quizRun.items.forEach(function (it, i) {
        var ch = it.choices[it.picked];
        var ok = !!(ch && ch.ok);
        if (ok) score++;
        if (!byTopic[it.topic]) byTopic[it.topic] = { ok: 0, total: 0 };
        byTopic[it.topic].total++;
        if (ok) byTopic[it.topic].ok++;
        if (g.HakimCompanion) {
          g.HakimCompanion.reportAnswer({
            name: studentName || 'دانش‌آموز',
            gameId: gameId,
            stage: 'آزمون جامع فصل ' + fa(D.chapter),
            questionId: D.key + '-q' + (i + 1),
            questionNum: i + 1,
            questionText: mxPlain(it.q),
            studentAnswer: ch ? mxPlain(ch.text) : '',
            correctAnswer: mxPlain(it.correct),
            isCorrect: ok,
            attempts: 1
          });
        }
      });
      var pct = Math.round((score / total) * 100);
      var passed = pct >= PASS_PCT;
      var prevBest = state.quiz ? state.quiz.score : -1;
      if (score >= prevBest) {
        state.quiz = { score: score, total: total, pct: pct, byTopic: byTopic, date: new Date().toISOString() };
      }
      if (passed) state.cert = true;
      persist();
      if (passed) sfx.win(); else sfx.no();

      if (g.HakimCompanion) {
        g.HakimCompanion.reportStage({
          name: studentName || 'دانش‌آموز',
          gameId: gameId,
          stageId: 'final-exam',
          stage: 'آزمون جامع فصل ' + fa(D.chapter),
          solved: score,
          total: total,
          stars: pct >= 90 ? 3 : (pct >= PASS_PCT ? 2 : 1),
          durationSec: Math.round((Date.now() - quizRun.startedAt) / 1000),
          startedAt: quizRun.startedAt
        });
        if (passed) g.HakimCompanion.finish('آفرین! در آزمون جامع فصل ' + fa(D.chapter) + ' نمرهٔ ' + fa(score) + ' از ' + fa(total) + ' گرفتی و گواهی‌نامه‌ات آماده شد!');
        else g.HakimCompanion.say('نمرهٔ تو ' + fa(score) + ' از ' + fa(total) + ' شد. پاسخ‌های نادرست را مرور کن و دوباره امتحان کن تا به ' + fa(Math.ceil(total * PASS_PCT / 100)) + ' برسی!', 'thinking');
      }
      renderQuizResult(root.querySelector('#panelQuiz'));
    }

    function renderQuizResult(panel) {
      var total = quizRun.items.length, score = 0, byTopic = {};
      quizRun.items.forEach(function (it) {
        var ok = !!(it.choices[it.picked] && it.choices[it.picked].ok);
        if (ok) score++;
        if (!byTopic[it.topic]) byTopic[it.topic] = { ok: 0, total: 0 };
        byTopic[it.topic].total++;
        if (ok) byTopic[it.topic].ok++;
      });
      var pct = Math.round((score / total) * 100);
      var passed = pct >= PASS_PCT;

      var skillsHtml = Object.keys(byTopic).map(function (t) {
        var s = byTopic[t];
        return '<div class="mc-skill-item"><span>' + esc(t) + '</span><span style="color:' + (s.ok === s.total ? 'var(--mc-ok)' : 'var(--mc-accent)') + '">' + fa(s.ok) + ' از ' + fa(s.total) + '</span></div>';
      }).join('');

      var reviewHtml = quizRun.items.map(function (it, i) {
        var ch = it.choices[it.picked], ok = !!(ch && ch.ok);
        return '<div class="mc-review-item ' + (ok ? 'ok' : 'no') + '">' +
          '<b>' + fa(i + 1) + 'ـ ' + mxHtml(it.q) + '</b>' +
          '<div>پاسخ تو: <b>' + mxHtml(ch ? ch.text : '—') + '</b>' + (ok ? ' ✓' : (' · پاسخ درست: <b style="color:var(--mc-ok)">' + mxHtml(it.correct) + '</b>')) + '</div>' +
          '<small>' + mxHtml(it.explain) + '</small>' +
        '</div>';
      }).join('');

      panel.innerHTML =
        '<div class="mc-quiz-card">' +
          '<div class="mc-score-hero">' +
            '<div class="mc-score-big">' + fa(score) + ' از ' + fa(total) + ' (' + fa(pct) + '٪)</div>' +
            '<p style="margin:8px 0 16px;font-weight:800">' + (passed ? 'آفرین! با موفقیت آزمون جامع فصل ' + fa(D.chapter) + ' را گذراندی و گواهی‌نامه‌ات باز شد.' : 'برای دریافت گواهی‌نامه دست‌کم ' + fa(Math.ceil(total * PASS_PCT / 100)) + ' پاسخ درست (' + fa(PASS_PCT) + '٪) لازم است. نکتهٔ سؤال‌های نادرست را بخوان و دوباره شرکت کن!') + '</p>' +
            '<div style="display:flex;justify-content:center;flex-wrap:wrap;gap:10px">' +
              (passed ? '<button type="button" class="mc-btn ok" id="openCertNow">مشاهده و چاپ گواهی‌نامه ←</button>' : '') +
              '<button type="button" class="mc-btn ghost" id="retakeQuizBtn">آزمون دوباره</button>' +
            '</div>' +
          '</div>' +
          '<h3 style="margin:0 0 8px;font-size:1rem">عملکرد به تفکیک مبحث‌های فصل ' + fa(D.chapter) + '</h3>' +
          '<div class="mc-skills-grid">' + skillsHtml + '</div>' +
          '<h3 style="margin:14px 0 6px;font-size:1rem">مرور کامل پاسخ‌ها و توضیح آموزشی</h3>' +
          '<div class="mc-review-list">' + reviewHtml + '</div>' +
        '</div>';

      var oc = panel.querySelector('#openCertNow');
      if (oc) oc.onclick = function () { switchTab('cert'); };
      panel.querySelector('#retakeQuizBtn').onclick = function () { initQuizRun(); renderQuizView(); };
    }

    /* ── تب ۳: گواهی‌نامه A4 پایان فصل ── */
    function renderCert() {
      var panel = root.querySelector('#panelCert');
      if (!state.cert) {
        panel.innerHTML =
          '<div class="mc-cert-box"><div class="mc-cert-lock">' +
            '<div style="width:62px;height:62px;margin:0 auto 10px;border-radius:18px;display:grid;place-items:center;background:var(--mc-soft);color:var(--mc-accent)">' + ICONS.cert + '</div>' +
            '<h3>گواهی‌نامهٔ پایان فصل ' + fa(D.chapter) + ' منتظر توست!</h3>' +
            '<p>برای ساخت گواهی‌نامهٔ رسمی، آزمون جامع فصل ' + fa(D.chapter) + ' را با نمرهٔ دست‌کم ' + fa(PASS_PCT) + '٪ (' + fa(Math.ceil(D.quiz.length * PASS_PCT / 100)) + ' از ' + fa(D.quiz.length) + ') با موفقیت بگذران.</p>' +
            '<button type="button" class="mc-btn" id="lockToQuiz">شروع آزمون جامع ←</button>' +
          '</div></div>';
        panel.querySelector('#lockToQuiz').onclick = function () { switchTab('quiz'); };
        return;
      }

      var totalStars = 0, maxStars = D.games.length * 3, doneGames = 0;
      D.games.forEach(function (gm) {
        var s = Number(state.games[gm.id]) || 0;
        if (s > 0) doneGames++;
        totalStars += s;
      });
      var q = state.quiz || { score: D.quiz.length, total: D.quiz.length, pct: 100 };
      var full = q.score === q.total;
      var TZ = g.MathTazhib;

      panel.innerHTML =
        '<div class="mc-cert-box">' +
          '<div class="mc-cert-actions">' +
            '<button type="button" class="mc-btn ok" id="printCertBtn">چاپ یا ذخیرهٔ PDF گواهی‌نامه (A4)</button>' +
            '<button type="button" class="mc-btn ghost" id="certToGames">بازگشت به بازی‌ها</button>' +
          '</div>' +
          '<div id="mcCertMount"></div>' +
        '</div>';

      var mount = panel.querySelector('#mcCertMount');
      var skillItems = D.skills.map(function (s) {
        var t = q.byTopic && q.byTopic[s.title];
        var sub = t ? (fa(t.ok) + ' از ' + fa(t.total) + ' پاسخ درست · ' + s.sub) : s.sub;
        return { title: s.title, sub: sub, done: !t || (t.ok / t.total) >= 0.6 };
      }).concat(D.games.map(function (gm) {
        var st = Number(state.games[gm.id]) || 0;
        return { title: gm.title, sub: st ? (fa(st) + ' ستاره از ۳ · ' + gm.pages) : ('بازی کوتاه · ' + gm.pages), done: st > 0 };
      }));

      var certOpts = {
        world: 'مدرسهٔ ریاضی',
        kind: 'cert',
        subtitle: 'ریاضی پایهٔ پنجم · فصل ' + fa(D.chapter) + ': ' + D.chapterName,
        name: studentName || 'دانش‌آموز عزیز',
        grade: 'پنجم دبستان',
        number: 'HK-M' + fa(D.chapter) + '-' + fa(q.score) + fa(q.total),
        course: 'ایستگاه پایان فصل ' + fa(D.chapter) + ' ریاضی پنجم «' + D.chapterName + '» (صفحه‌های ' + D.pages + ' کتاب)',
        achievement: (full
          ? ('به همهٔ ' + fa(q.total) + ' سؤال آزمون جامع فصل با موفقیت پاسخ درست داده')
          : ('در آزمون جامع فصل نمرهٔ ' + fa(q.score) + ' از ' + fa(q.total) + ' (' + fa(q.pct) + '٪) کسب کرده')) +
          ' و مهارت‌های کلیدی فصل را با دقت تمرین کرده',
        stats: [
          { icon: '🏆', value: fa(q.score) + ' / ' + fa(q.total), label: 'آزمون جامع فصل' },
          { icon: '⭐', value: fa(totalStars) + ' / ' + fa(maxStars), label: 'ستارهٔ بازی‌های کوتاه' },
          { icon: '🎮', value: fa(doneGames) + ' / ' + fa(D.games.length), label: 'بازی‌های کوتاه' },
          { icon: '📊', value: fa(q.pct) + '٪', label: 'درصد تسلط فصل' }
        ],
        skillsTitle: 'کارنامهٔ مهارت‌ها و بازی‌های فصل ' + fa(D.chapter),
        skills: skillItems,
        quote: D.certQuote,
        seal: { label: 'مدرسهٔ ریاضی', sub: full ? 'مهر ریاضی‌دان کوچک' : 'مهر تسلط فصل' },
        accent: '#152e6e',
        accent2: '#bd8622',
        program: 'مدرسهٔ ریاضی پنجم — حکیمستان',
        theme: TZ ? 'math' : '',
        artHtml: TZ ? TZ.sheet() : '',
        sealHtml: TZ ? (TZ.seal(full, D.chapter) + TZ.stamp('', '۱۴۰۵–۱۴۰۶')) : ''
      };

      if (g.HakimCert && typeof g.HakimCert.mount === 'function') {
        var sheet = g.HakimCert.mount(mount, certOpts);
        if (TZ && sheet) {
          var qt = sheet.querySelector('.hk-a4-quote');
          if (qt) {
            qt.insertAdjacentHTML('afterbegin', '<span class="mtz-face" data-hk-face="' + (full ? 'happy' : 'wise') + '" aria-hidden="true"></span>');
            try { if (g.HakimCompanion && typeof g.HakimCompanion.paintFaces === 'function') g.HakimCompanion.paintFaces(qt); } catch (_) {}
            if (typeof g.HakimCert.fit === 'function') g.HakimCert.fit(sheet);
          }
        }
      } else {
        mount.innerHTML = '<div style="padding:24px;border:2px solid var(--mc-accent);border-radius:18px;text-align:center"><h3>گواهی‌نامهٔ پایان فصل ' + fa(D.chapter) + '</h3><p>' + esc(certOpts.name) + ' — نمره: ' + fa(q.score) + ' از ' + fa(q.total) + '</p></div>';
      }

      panel.querySelector('#printCertBtn').onclick = function () {
        if (g.HakimCert && typeof g.HakimCert.print === 'function') g.HakimCert.print();
        else g.print();
      };
      panel.querySelector('#certToGames').onclick = function () { switchTab('games'); };
    }

    updateHeaderStats();
    renderGamesHome();
  }

  g.MATHCH = {
    define: function (data) { CHAPTER_DATA = data; },
    registerGame: function (type, fn) { CUSTOM_GAMES[type] = fn; },
    start: start,
    fa: fa,
    faNum: faNum,
    numToWords: numToWords
  };
})(typeof window !== 'undefined' ? window : this);
