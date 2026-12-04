/*!
 * hakim-a11y.js — ماژول دسترس‌پذیری حکیمستان
 * نسخه: 1.0.2
 * ساخته مهدی شریفیان
 *
 * کارها:
 *   ۱) لینک پرش به محتوای اصلی (Bypass Blocks)
 *   ۲) نام قابل‌دسترس برای دکمه‌های فقط-آیکون
 *   ۳) مخفی‌کردن آیکون‌های تزئینی از صفحه‌خوان
 *   ۴) نقش‌ها و برچسب‌های ARIA برای مدیا و کانواس
 *   ۵) بزرگ‌کردن ناحیهٔ لمس عناصر کوچک (WCAG 2.5.8)
 *   ۶) ناحیهٔ اعلان زنده + API عمومی HakimA11y.announce()
 *   ۷) بستن با کلید Escape برای پنجره‌های شناور
 *   ۸) ترجیحات کاربر: کنتراست بالا، کاهش حرکت، بزرگ‌نمایی متن
 *   ۹) ابزار بررسی خودکار (HakimA11y.audit)
 *
 * بدون وابستگی. تمام عملیات در try/catch است تا هرگز صفحه را نشکند.
 */
(function (global) {
  'use strict';

  var STORAGE_KEY = 'hakim.a11y.prefs.v1';
  var DEBUG = /(?:\?|&)a11y=debug(?:&|$)/.test(location.search);

  /* ── ترجیحات کاربر ─────────────────────────────────────── */
  var prefs = {
    contrast: false,
    reduceMotion: false,
    textScale: 1
  };

  try {
    var saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    if (saved && typeof saved === 'object') {
      prefs.contrast = !!saved.contrast;
      prefs.reduceMotion = !!saved.reduceMotion;
      prefs.textScale = Math.min(Math.max(Number(saved.textScale) || 1, 0.9), 1.6);
    }
  } catch (e) {
    /* localStorage در حالت خصوصی ممکن است خطا بدهد */
  }

  function savePrefs() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    } catch (e) {}
  }

  function parseRgb(color) {
    var m = String(color).match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,\s\/]+([\d.]+%?))?\s*\)/i);
    if (!m) return null;
    var a = m[4] === undefined ? 1 : (/%$/.test(m[4]) ? parseFloat(m[4]) / 100 : parseFloat(m[4]));
    return { r: +m[1], g: +m[2], b: +m[3], a: a };
  }
  function luminanceOf(color) {
    var c = parseRgb(color);
    if (!c || c.a < 0.35) return null;
    return (0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b) / 255;
  }
  function pageIsLight() {
    try {
      var cs = getComputedStyle(document.body);
      var l = luminanceOf(cs.backgroundColor);
      if (l === null) l = luminanceOf(getComputedStyle(document.documentElement).backgroundColor);
      if (l !== null) return l > 0.5;
      /* پس‌زمینهٔ شفاف (مثل لابی که فقط گرادیان دارد): رنگ متن تم ملاک است؛
         متن روشن یعنی پس‌زمینه تیره */
      var t = luminanceOf(cs.color);
      if (t !== null) return t < 0.5;
      return true;
    } catch (e) { return true; }
  }
  function updateContrastScheme() {
    var root = document.documentElement;
    if (!prefs.contrast) { root.classList.remove('hk-hc-light'); return; }
    root.classList.toggle('hk-hc-light', pageIsLight());
  }

  // این برنامه برای اندازهٔ پایهٔ body از px استفاده می‌کند؛ بزرگ‌کردن rem
  // به‌تنهایی متن‌های ۱۴/۱۵٫۵/۱۷٫۵px را تغییر نمی‌دهد.
  function applyBodyTextScale() {
    if (!document.body) return;
    var base = { small: 14, medium: 15.5, large: 17.5 }[document.body.getAttribute('data-font') || ''];
    if (!base) return;
    if (prefs.textScale === 1) document.body.style.removeProperty('font-size');
    else document.body.style.fontSize = (base * prefs.textScale) + 'px';
  }

  /* ── سنجش «تمیز» پیش از updateContrastScheme() ──────────────
     در حالت کنتراست دو چیز سنجش pageIsLight() را خراب می‌کند:
       ۱) رنگ متن body را خودِ دو قانون کنتراست (a11y.css بخش ۶) با
          !important عوض کرده‌اند؛ روی پس‌زمینهٔ شفاف (لابی، جدول حکمت،
          مار و پله…) pageIsLight() همان رنگ کنتراست را می‌خواند و حالت
          قبلی را تأیید می‌کند → روی تم روشن متن سفید و نامرئی می‌ماند.
       ۲) ترنزیشن رنگ/پس‌زمینهٔ body هنگام تعویض تم (مثل مدرسهٔ ریاضی)
          هنوز رنگ «تم قبلی» را برمی‌گرداند → کلاس یک قدم عقب می‌ماند.
     settleContrastScheme() پیش از هر updateContrastScheme() حالت درست را
     می‌نشاند و updateContrastScheme() پس از آن همیشه به همان نتیجه می‌رسد
     (پس‌زمینهٔ مات همان است؛ رنگ متنِ کنتراستِ انتخاب‌شده هم به همان حالت
     برمی‌گردد). ترنزیشن html/body در لحظهٔ سنجش خاموش است و حالت نهایی
     پیش از رسم بعدی اعمال می‌شود — بدون چشمک.
     هزینه: پس‌زمینهٔ مات → ارزان. پس‌زمینهٔ شفاف → رنگ متن خودِ تم لازم است:
     هنگام روشن‌کردن کنتراست پیش از افزودن کلاس خوانده می‌شود؛ برای تمِ تازه
     یک بار با برداشتن موقت hk-high-contrast (گران: کل صفحه دوباره استایل
     می‌شود) و از آن پس از حافظهٔ همان «وضعیت تم». */
  var schemeMemo = Object.create(null), schemeMemoSize = 0;

  function themeStateKey() {
    var b = document.body, r = document.documentElement;
    return [r.getAttribute('data-theme'), b.getAttribute('data-theme'), b.className, b.getAttribute('style')].join('\n');
  }

  function rememberScheme(key, light) {
    if (!(key in schemeMemo) && ++schemeMemoSize > 64) { schemeMemo = Object.create(null); schemeMemoSize = 1; }
    schemeMemo[key] = light;
  }

  function freezeRootTransitions() {
    var s = document.createElement('style');
    s.setAttribute('data-hk-contrast-probe', '');
    s.textContent = ':root,:root body{transition:none!important}';
    (document.head || document.documentElement).appendChild(s);
    return function () { if (s.parentNode) s.parentNode.removeChild(s); };
  }

  function hasOpaqueBackground() {
    return luminanceOf(getComputedStyle(document.body).backgroundColor) !== null ||
      luminanceOf(getComputedStyle(document.documentElement).backgroundColor) !== null;
  }

  /* پیش از افزودن hk-high-contrast: رنگ‌های خودِ صفحه هنوز دست‌نخورده‌اند */
  function notePageScheme() {
    schemeMemo = Object.create(null); schemeMemoSize = 0;
    if (!document.body) return;
    var thaw = freezeRootTransitions();
    try {
      if (!hasOpaqueBackground()) rememberScheme(themeStateKey(), pageIsLight());
    } catch (e) {} finally { thaw(); }
  }

  function settleContrastScheme() {
    if (!prefs.contrast || !document.body) return;
    var root = document.documentElement;
    var thaw = freezeRootTransitions();
    try {
      var light;
      if (hasOpaqueBackground()) {
        light = pageIsLight();
      } else {
        var key = themeStateKey();
        if (key in schemeMemo) {
          light = schemeMemo[key];
        } else {
          root.classList.remove('hk-high-contrast');
          try { light = pageIsLight(); } finally { root.classList.add('hk-high-contrast'); }
          rememberScheme(key, light);
        }
      }
      root.classList.toggle('hk-hc-light', light);
      void getComputedStyle(document.body).color;   // حالت نهایی با ترنزیشنِ خاموش
    } catch (e) {} finally { thaw(); }
  }

  function applyPrefs() {
    var root = document.documentElement;
    if (prefs.contrast && !root.classList.contains('hk-high-contrast')) notePageScheme();
    root.classList.toggle('hk-high-contrast', prefs.contrast);
    root.classList.toggle('hk-reduce-motion', prefs.reduceMotion);
    root.style.setProperty('--hk-text-scale', String(prefs.textScale));
    if (prefs.textScale !== 1) {
      root.style.fontSize = (prefs.textScale * 100) + '%';
    } else {
      root.style.removeProperty('font-size');
    }
    applyBodyTextScale();
    var btns = document.querySelectorAll('#a11y-toolbar button[data-pref]');
    for (var i = 0; i < btns.length; i++) {
      var p = btns[i].getAttribute('data-pref');
      var on = p === 'contrast' ? prefs.contrast : prefs.reduceMotion;
      btns[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    settleContrastScheme();
    updateContrastScheme();
  }

  /* جست‌وجوی دامنه‌ای: تغییرهای پویا را فقط در زیر‌درخت تازه پردازش کن. */
  function queryAll(root, selector) {
    root = root || document;
    var found = root.querySelectorAll ? Array.prototype.slice.call(root.querySelectorAll(selector)) : [];
    if (root.nodeType === 1 && root.matches && root.matches(selector)) found.unshift(root);
    return found;
  }

  /* ── نام‌های جایگزین برای آیکون‌های رایج ─────────────────── */
  var EMOJI_NAMES = {
    '🏠': 'بازگشت به لابی',
    '🏡': 'خانه',
    '🔙': 'بازگشت',
    '⬅️': 'قبلی',
    '➡️': 'بعدی',
    '⬅': 'قبلی',
    '➡': 'بعدی',
    '◀': 'قبلی',
    '▶': 'بعدی',
    '◀️': 'قبلی',
    '▶️': 'بعدی',
    '🔄': 'بازنشانی',
    '♻️': 'بازنشانی',
    '🗑': 'حذف',
    '🗑️': 'حذف',
    '❌': 'بستن',
    '✖️': 'بستن',
    '✖': 'بستن',
    '✕': 'بستن',
    '×': 'بستن',
    '➕': 'افزودن',
    '＋': 'افزودن',
    '➖': 'کاهش',
    '⚙️': 'تنظیمات',
    '⚙': 'تنظیمات',
    '🔧': 'ابزار',
    '🔍': 'جست‌وجو',
    '🔎': 'جست‌وجو',
    '🔊': 'صدا روشن',
    '🔇': 'صدا خاموش',
    '🔈': 'صدا',
    '🔉': 'صدا',
    '▶︎': 'پخش',
    '⏸': 'توقف',
    '⏸️': 'توقف',
    '⏹': 'ایست',
    '⏹️': 'ایست',
    '🌙': 'حالت شب',
    '☀️': 'حالت روز',
    '☀': 'حالت روز',
    '💾': 'ذخیره',
    '📥': 'بارگیری',
    '📤': 'بارگذاری',
    '🖨': 'چاپ',
    '🖨️': 'چاپ',
    '📋': 'رونوشت',
    '📄': 'سند',
    '📁': 'پوشه',
    '📂': 'پوشه',
    '✏️': 'ویرایش',
    '📝': 'یادداشت',
    '✅': 'تأیید',
    '✔️': 'تأیید',
    '⭐': 'ستاره',
    '🏆': 'جام',
    '🎮': 'بازی',
    '❓': 'راهنما',
    'ℹ️': 'اطلاعات',
    'ℹ': 'اطلاعات',
    '↩️': 'واگرد',
    '↪️': 'ازنو',
    '🔗': 'پیوند',
    '👤': 'کاربر',
    '🚪': 'خروج',
    '⏭️': 'پرش',
    '⏮️': 'شروع'
  };

  /* ── نام‌های دکمه‌های آیکونی بر پایهٔ شناسهٔ نماد SVG ────── */
  var ICON_LABELS = {
    'i-close': 'بستن',
    'i-x': 'بستن',
    'i-eye': 'نمایش / پنهان‌کردن',
    'i-eye-off': 'نمایش / پنهان‌کردن',
    'i-plus': 'افزودن',
    'i-minus': 'کاهش',
    'i-trash': 'حذف',
    'i-copy': 'رونوشت',
    'i-edit': 'ویرایش',
    'i-pencil': 'ویرایش',
    'i-download': 'بارگیری',
    'i-upload': 'بارگذاری',
    'i-print': 'چاپ',
    'i-image': 'تصویر',
    'i-play': 'پخش',
    'i-pause': 'توقف',
    'i-check': 'تأیید',
    'i-check-circle': 'تأیید',
    'i-up': 'بالا',
    'i-down': 'پایین',
    'i-home': 'خانه',
    'i-back': 'بازگشت',
    'i-search': 'جست‌وجو',
    'i-settings': 'تنظیمات',
    'i-menu': 'فهرست',
    'i-sun': 'حالت روز',
    'i-moon': 'حالت شب',
    'i-star': 'ستاره',
    'i-heart': 'قلب',
    'i-volume': 'صدا',
    'i-volume-off': 'بی‌صدا',
    'i-save': 'ذخیره',
    'i-file': 'سند',
    'i-book': 'کتاب',
    'i-calendar': 'تقویم',
    'i-chart': 'نمودار',
    'i-users': 'کاربران',
    'i-user': 'کاربر',
    'i-refresh': 'بازنشانی',
    'i-undo': 'واگرد',
    'i-redo': 'ازنو',
    'i-link': 'پیوند',
    'i-info': 'اطلاعات',
    'i-help': 'راهنما',
    'i-lock': 'قفل',
    'i-unlock': 'بازکردن قفل',
    'i-filter': 'پالایش',
    'i-grid': 'شبکه',
    'i-list': 'فهرست',
    'i-fullscreen': 'تمام‌صفحه',
    'i-exit-fullscreen': 'خروج از تمام‌صفحه',
    'i-camera': 'دوربین',
    'i-photo': 'عکس',
    'i-send': 'ارسال',
    'i-logout': 'خروج',
    'i-login': 'ورود'
  };

  /** برچسب را از نماد SVG درون دکمه استخراج می‌کند */
  function labelFromIcon(el) {
    var use = el.querySelector('use');
    if (!use) return '';
    var href = use.getAttribute('href') || use.getAttribute('xlink:href') || '';
    var id = href.replace(/^.*#/, '').trim();
    if (!id) return '';
    var direct = ICON_LABELS[id];
    if (direct) return direct;
    // تلاش با شناسهٔ کامل («i-close» → «بستن» یا «close» → «بستن»)
    var stripped = id.replace(/^i-/, '');
    return ICON_LABELS['i-' + stripped] || '';
  }

  var EMOJI_RE = /[\u2190-\u21FF\u2300-\u23FF\u25A0-\u27BF\u2B00-\u2BFF\uFE0F\u200D\u20E3]|\uD83C[\uDC00-\uDFFF]|\uD83D[\uDC00-\uDFFF]|\uD83E[\uDC00-\uDFFF]/g;

  function stripEmoji(s) {
    return (s || '').replace(EMOJI_RE, '').replace(/[\s\u200f\u200e.,،؛:!؟\-–—_|/\\()[\]]+/g, '');
  }

  function labelFromEmoji(text) {
    var found = (text || '').match(EMOJI_RE);
    if (!found) return '';
    var names = [];
    for (var i = 0; i < found.length; i++) {
      var n = EMOJI_NAMES[found[i]];
      if (n && names.indexOf(n) === -1) names.push(n);
    }
    return names.join(' و ');
  }

  function hasAccessibleName(el) {
    if (el.getAttribute('aria-label')) return true;
    if (el.getAttribute('aria-labelledby')) return true;
    if (el.getAttribute('title')) return true;
    if (el.tagName === 'INPUT') {
      var t = el.getAttribute('type') || 'text';
      if (t === 'submit' || t === 'button' || t === 'reset') return !!(el.value || '').trim();
    }
    var text = stripEmoji(el.textContent);
    if (text.length > 0) return true;
    // برچسب از طریق <label for> برای فیلدهای فرم
    if (el.id) {
      try {
        if (document.querySelector('label[for="' + CSS.escape(el.id) + '"]')) return true;
      } catch (e) {}
    }
    if (el.closest && el.closest('label')) return true;
    return false;
  }

  /** حدس برچسب از شناسهٔ عنصر: btnCancelEdit → «لغو ویرایش» */
  var ID_PATTERNS = [
    [/close|cancel|dismiss/i, 'بستن'],
    [/edit/i, 'ویرایش'],
    [/delete|remove|trash/i, 'حذف'],
    [/save|submit|confirm|ok/i, 'ذخیره'],
    [/add|new|create|plus/i, 'افزودن'],
    [/search|find|query/i, 'جست‌وجو'],
    [/upload|import|load/i, 'بارگذاری'],
    [/download|export/i, 'بارگیری'],
    [/print|pdf/i, 'چاپ'],
    [/refresh|reload|reset/i, 'بازنشانی'],
    [/theme|dark|light/i, 'تغییر پوسته'],
    [/sound|audio|music|volume/i, 'صدا'],
    [/share|copy/i, 'هم‌رسانی'],
    [/photo|camera|image/i, 'تصویر'],
    [/send|post/i, 'ارسال'],
    [/login|signin/i, 'ورود'],
    [/logout|signout/i, 'خروج'],
    [/play|start|begin/i, 'شروع'],
    [/pause|stop/i, 'توقف'],
    [/prev|back/i, 'قبلی'],
    [/next|forward/i, 'بعدی'],
    [/menu|nav/i, 'فهرست'],
    [/filter/i, 'پالایش'],
    [/help|info|about/i, 'راهنما']
  ];

  function labelFromId(id) {
    if (!id || id.length < 4) return '';
    for (var i = 0; i < ID_PATTERNS.length; i++) {
      if (ID_PATTERNS[i][0].test(id)) return ID_PATTERNS[i][1];
    }
    return '';
  }

  function labelFromClass(cls) {
    var s = String(cls || '');
    if (!s) return '';
    return labelFromId(s) || '';
  }

  var ICON_SELECTOR = 'button, a, [role="button"], summary, [data-act], input[type="button"], input[type="submit"], input[type="reset"]';

  function nameIcons(root) {
    var els = queryAll(root, ICON_SELECTOR);
    var count = 0;
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (el.hasAttribute('data-a11y-named')) continue;
      if (el.getAttribute('aria-hidden') === 'true') continue;
      if (hasAccessibleName(el)) {
        el.setAttribute('data-a11y-named', 'ok');
        continue;
      }
      var fromEmoji = labelFromEmoji(el.textContent);
      if (!fromEmoji) fromEmoji = labelFromIcon(el);
      if (!fromEmoji) {
        // آخرین تلاش: از data-* یا نام کلاس
        var alt = el.getAttribute('data-label') || el.getAttribute('data-title') ||
                  el.getAttribute('data-action') || el.getAttribute('data-act') || '';
        if (alt) fromEmoji = alt;
      }
      if (!fromEmoji && el.id) {
        var guess = labelFromId(el.id);
        if (guess) fromEmoji = guess;
      }
      if (!fromEmoji && el.classList.length) {
        var guess2 = labelFromClass(el.className);
        if (guess2) fromEmoji = guess2;
      }
      if (!fromEmoji) {
        if (DEBUG) console.warn('[a11y] نامی برای عنصر پیدا نشد:', el);
        el.setAttribute('data-a11y-named', 'missing');
        continue;
      }
      el.setAttribute('aria-label', fromEmoji);
      el.setAttribute('data-a11y-named', 'auto');
      count++;
    }
    return count;
  }

  /* ── «برچسب در نام» (WCAG 2.5.3): نام دکمه باید متن دیدنی‌اش را در بر داشته باشد ──
     کاربرانی که با فرمان صوتی کار می‌کنند همان متنی را می‌گویند که روی دکمه می‌بینند؛
     اگر aria-label آن متن را نداشته باشد، فرمان کار نمی‌کند. اینجا متن دیدنی به ابتدای
     برچسب افزوده می‌شود و برای کارت‌های بزرگ (عنوان + توضیح) خودِ محتوا نام می‌شود. */
  var LIN_SELECTOR = 'button[aria-label], a[aria-label], summary[aria-label], [role="button"][aria-label], [role="link"][aria-label], [role="tab"][aria-label], [role="menuitem"][aria-label], [role="checkbox"][aria-label], [role="switch"][aria-label], [role="radio"][aria-label], [role="option"][aria-label]';
  function linHiddenBox(c, cs) {
    if (cs.display === 'none' || cs.visibility === 'hidden') return true;
    // متن مخصوص صفحه‌خوان (sr-only) روی صفحه دیده نمی‌شود
    return c.clientWidth <= 1 && c.clientHeight <= 1 && cs.position === 'absolute' && cs.overflow === 'hidden';
  }
  /* متنی که روی صفحه دیده می‌شود (حتی aria-hidden)، بی‌فاصله میان عنصرها — همان روشی که ابزارهای سنجش به کار می‌برند */
  function linScreenText(n) {
    var out = '';
    for (var c = n.firstChild; c; c = c.nextSibling) {
      if (c.nodeType === 3) { out += c.nodeValue; continue; }
      if (c.nodeType !== 1) continue;
      if (c.tagName === 'BR') { out += ' '; continue; }
      if (/^(SCRIPT|STYLE|TEMPLATE|INPUT|SELECT|TEXTAREA)$/.test(c.tagName) || c.hidden) continue;
      if (linHiddenBox(c, window.getComputedStyle(c))) continue;
      out += linScreenText(c);
    }
    return out;
  }
  /* متنی که صفحه‌خوان از محتوا می‌خواند (بدون aria-hidden)، با فاصله میان عنصرها */
  function linSpokenText(n) {
    var out = '';
    for (var c = n.firstChild; c; c = c.nextSibling) {
      if (c.nodeType === 3) { out += c.nodeValue; continue; }
      if (c.nodeType !== 1) continue;
      if (/^(SCRIPT|STYLE|TEMPLATE|INPUT|SELECT|TEXTAREA|SVG|svg|IMG)$/.test(c.tagName) || c.hidden || c.getAttribute('aria-hidden') === 'true') continue;
      if (linHiddenBox(c, window.getComputedStyle(c))) continue;
      out += ' ' + linSpokenText(c) + ' ';
    }
    return out;
  }
  function linWords(s) {
    var t = String(s || '');
    if (t.normalize) t = t.normalize('NFKD');
    return t.replace(/\([^()]*\)/g, ' ').replace(EMOJI_RE, ' ').replace(/[^\p{L}\p{N}]+/gu, ' ')
      .toLowerCase().split(/\s+/).filter(Boolean);
  }
  function linContains(words, inWords) {
    if (!words.length) return true;
    for (var i = 0; i + words.length <= inWords.length; i++) {
      var ok = true;
      for (var j = 0; j < words.length; j++) if (inWords[i + j] !== words[j]) { ok = false; break; }
      if (ok) return true;
    }
    return false;
  }
  function alignLabelInName(root) {
    var els = queryAll(root, LIN_SELECTOR);
    // اگر متنِ درون یک دکمه عوض شده باشد، خودِ دکمه (نیای ریشه) هم باید بازبینی شود
    var up = root && root.nodeType === 1 && root.parentElement && root.parentElement.closest ? root.parentElement.closest(LIN_SELECTOR) : null;
    if (up && els.indexOf(up) < 0) els.push(up);
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (el.closest && el.closest('#a11y-toolbar')) continue;
      var current = el.getAttribute('aria-label') || '';
      // اگر برنامهٔ صفحه برچسب را عوض کرده باشد، برچسب تازه پایهٔ کار است
      var mine = el.getAttribute('data-a11y-lin');
      var base = (mine !== null && mine === current) ? (el.getAttribute('data-a11y-lin-base') || current) : current;
      var screen = linWords(linScreenText(el));
      if (!screen.length || linContains(screen, linWords(base))) {
        if (current !== base) { el.setAttribute('aria-label', base); el.setAttribute('data-a11y-lin', base); }
        continue;
      }
      var spokenRaw = linSpokenText(el).replace(EMOJI_RE, ' ').replace(/\s+/g, ' ').trim();
      var spoken = linWords(spokenRaw);
      var many = el.querySelectorAll('*').length > 0 && (spokenRaw.length > 40 || screen.length !== spoken.length || !linContains(spoken, screen));
      var want;
      if (many && spoken.join('').length >= 2) want = null;   // کارت چندبخشی: خود محتوا نام کامل است
      else if (spoken.length) want = spokenRaw + '، ' + base;  // دکمهٔ کوتاه: متن دیدنی در ابتدای نام
      else continue;
      el.setAttribute('data-a11y-lin-base', base);
      if (want === null) { el.removeAttribute('aria-label'); el.setAttribute('data-a11y-lin', ''); }
      else { el.setAttribute('aria-label', want); el.setAttribute('data-a11y-lin', want); }
    }
  }

  /* ── برچسب‌گذاری فیلدهای فرم ────────────────────────────── */
  var FIELD_LABELS = {
    name: 'نام',
    username: 'نام کاربری',
    user: 'نام کاربری',
    regUser: 'نام کاربری',
    loginUser: 'نام کاربری',
    password: 'گذرواژه',
    pass: 'گذرواژه',
    regPass: 'گذرواژه',
    regPass2: 'تکرار گذرواژه',
    newPass: 'گذرواژهٔ جدید',
    newPass2: 'تکرار گذرواژهٔ جدید',
    loginPass: 'گذرواژه',
    regTeacherCode: 'رمز مخصوص معلم',
    email: 'ایمیل',
    phone: 'شمارهٔ تلفن',
    nationalId: 'کد ملی',
    grade: 'پایه',
    subject: 'درس',
    lesson: 'درس',
    class: 'کلاس',
    school: 'مدرسه',
    title: 'عنوان',
    description: 'توضیح',
    date: 'تاریخ',
    time: 'زمان',
    file: 'انتخاب فایل',
    fileIn: 'انتخاب فایل',
    importFile: 'انتخاب فایل برای بارگذاری',
    photoInput: 'انتخاب تصویر',
    cameraInput: 'عکس‌برداری با دوربین',
    imgbbKey: 'کلید سرویس میزبانی تصویر',
    suggestion: 'پیشنهاد شما',
    student: 'نام دانش‌آموز',
    fStudent: 'جست‌وجوی دانش‌آموز'
  };

  function labelFormFields(root) {
    var els = queryAll(root, 'input:not([type="hidden"]), select, textarea');
    var fixed = 0, missing = 0;
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (el.hasAttribute('data-a11y-field')) continue;
      if (hasAccessibleName(el)) { el.setAttribute('data-a11y-field', 'ok'); continue; }

      var label = '';
      // ۱) از placeholder (کمترین کیفیت اما بهتر از هیچ)
      label = (el.getAttribute('placeholder') || '').trim();
      // ۲) از شناسه یا نام فیلد
      if (!label || /^[•*.\s]+$/.test(label)) {
        var key = el.id || el.getAttribute('name') || '';
        label = FIELD_LABELS[key] || labelFromId(key) || '';
      }
      // ۳) از برچسب والد بدون for
      if (!label) {
        var wrap = el.closest('label, .field, .form-group, .input-group, .control');
        if (wrap) {
          var clone = wrap.cloneNode(true);
          var junk = clone.querySelectorAll('input, select, textarea, button, svg, script, style');
          for (var j = 0; j < junk.length; j++) junk[j].remove();
          label = (clone.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 60);
        }
      }
      // ۴) از نوع فیلد
      if (!label) {
        var t = (el.getAttribute('type') || el.tagName.toLowerCase());
        label = ({ text: 'ورودی متن', search: 'جست‌وجو', number: 'عدد',
                   email: 'ایمیل', tel: 'شمارهٔ تلفن', url: 'نشانی اینترنتی',
                   date: 'تاریخ', time: 'زمان', file: 'انتخاب فایل',
                   password: 'گذرواژه', checkbox: 'انتخاب', radio: 'انتخاب',
                   color: 'انتخاب رنگ', range: 'مقدار', select: 'انتخاب از فهرست',
                   textarea: 'ورودی متن' })[t] || '';
      }

      if (label) {
        el.setAttribute('aria-label', label);
        el.setAttribute('data-a11y-field', 'auto');
        fixed++;
      } else {
        el.setAttribute('data-a11y-field', 'missing');
        missing++;
        if (DEBUG) console.warn('[a11y] فیلد بدون برچسب:', el);
      }
    }
    return { fixed: fixed, missing: missing };
  }

  /* ── تضمین وجود h1 ─────────────────────────────────────── */
  var HEADING_ID = 'hk-a11y-heading';
  var headingObserver = null;

  function pageTitle() {
    var t = (document.title || '').trim();
    var h = document.querySelector('h1');
    if (h && h.textContent.trim()) return h.textContent.trim();
    return t.replace(/\s*[|—–-]\s*.+$/, '').trim() || t || 'حکیمستان';
  }

  function ensureHeading() {
    var existing = document.querySelector('h1');
    if (existing) {
      // h1 واقعی پیدا شد → جای‌گزین را حذف کن
      var ph = document.getElementById(HEADING_ID);
      if (ph && ph !== existing) ph.remove();
      return;
    }
    if (document.getElementById(HEADING_ID)) return;

    var host = document.querySelector('main, [role="main"]') || document.body;
    var h = document.createElement('h1');
    h.id = HEADING_ID;
    h.className = 'sr-only';
    h.textContent = pageTitle();
    host.insertBefore(h, host.firstChild);
  }

  function watchHeading() {
    // صفحه‌ای که از ابتدا h1 واقعی دارد، برایش placeholder/observer لازم نیست.
    if (headingObserver || !document.getElementById(HEADING_ID) || typeof MutationObserver === 'undefined' || !document.body) return;
    headingObserver = new MutationObserver(function () {
      if (!document.getElementById(HEADING_ID)) return;
      var real = Array.prototype.slice.call(document.querySelectorAll('h1'))
        .some(function (h) { return h.id !== HEADING_ID && h.textContent.trim(); });
      if (real) {
        var ph = document.getElementById(HEADING_ID);
        if (ph) ph.remove();
        headingObserver.disconnect();
        headingObserver = null;
      }
    });
    headingObserver.observe(document.body, { childList: true, subtree: true });
  }

  /* ── مخفی‌کردن آیکون‌های تزئینی ─────────────────────────── */
  function hideDecorativeIcons(root) {
    var svgs = queryAll(root, 'svg:not([role]):not([aria-label])');
    for (var i = 0; i < svgs.length; i++) {
      var s = svgs[i];
      if (s.hasAttribute('aria-hidden')) continue;
      // اگر داخل عنصری با نام باشد، تزئینی است
      var host = s.closest(ICON_SELECTOR);
      var decorative = host ? hasAccessibleName(host) : !s.querySelector('title');
      if (decorative) s.setAttribute('aria-hidden', 'true');
      else s.setAttribute('role', 'img');
    }
  }

  /* ── ARIA برای مدیا، کانواس و تصاویر ────────────────────── */
  function mediaAria(root) {
    var imgs = queryAll(root, 'img:not([alt])');
    for (var i = 0; i < imgs.length; i++) {
      // تصویری که alt ندارد یا تزئینی است یا فراموش شده — هر دو با alt="" امن‌ترند
      imgs[i].setAttribute('alt', '');
      if (DEBUG) console.warn('[a11y] تصویر بدون alt:', imgs[i].src);
    }

    var canvases = queryAll(root, 'canvas:not([role])');
    for (var c = 0; c < canvases.length; c++) {
      canvases[c].setAttribute('role', 'img');
      if (!canvases[c].getAttribute('aria-label')) {
        var label = canvases[c].getAttribute('data-label') || 'بوم گرافیکی تعاملی';
        canvases[c].setAttribute('aria-label', label);
      }
    }

    var vids = queryAll(root, 'video:not([aria-label])');
    for (var v = 0; v < vids.length; v++) {
      var src = vids[v].getAttribute('src') || '';
      var name = src.split('/').pop().replace(/\.[a-z0-9]+$/i, '') || 'ویدیو';
      vids[v].setAttribute('aria-label', 'ویدیوی ' + name);
      if (!vids[v].hasAttribute('controls')) vids[v].setAttribute('controls', '');
    }

    var auds = queryAll(root, 'audio:not([aria-label])');
    for (var a = 0; a < auds.length; a++) {
      auds[a].setAttribute('aria-label', 'پخش‌کنندهٔ صوتی حکیمستان');
    }

    var iframes = queryAll(root, 'iframe:not([title])');
    for (var f = 0; f < iframes.length; f++) {
      iframes[f].setAttribute('title', 'قاب محتوای حکیمستان');
    }
  }

  /* ── ناحیهٔ لمس بزرگ‌تر برای عناصر کوچک ─────────────────── */
  function enlargeHitTargets(root) {
    var els = queryAll(root, 'button, a[href], [role="button"], summary');
    var changed = 0;
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (el.classList.contains('a11y-hit')) continue;
      if (el.closest && el.closest('#a11y-toolbar')) continue;
      var r = el.getBoundingClientRect();
      if (!r.width || !r.height) continue;
      if (r.width >= 44 && r.height >= 44) continue;
      // عناصر پرکنندهٔ تمام‌عرض (مثل ردیف‌های لینک) نیازی ندارند
      if (r.width >= 200) continue;
      try {
        if (getComputedStyle(el, '::after').content !== 'none') continue;
        if (getComputedStyle(el, '::before').position === 'absolute') continue;
      } catch (e) {}
      el.classList.add('a11y-hit');
      /* اگر استایل خودِ صفحه position را static نگه داشته باشد (برندهٔ
         ترتیب cascade)، شبه‌عنصر ::after به نزدیک‌ترین جدِ موقعیت‌دار
         لنگر می‌شود و یک ناحیهٔ کلیک نامرئیِ بزرگ روی بخشی از صفحه
         می‌سازد. با position:relative درون‌خطی، ناحیهٔ لمس همیشه به
         خودِ عنصر لنگر می‌شود (بدون جابه‌جایی در چیدمان). */
      try {
        if (getComputedStyle(el).position === 'static') {
          el.style.position = 'relative';
          /* اگر قاعدهٔ !important صفحه همچنان static نگهش دارد، ناحیهٔ
             لمس به جدِ دیگری لنگر می‌شود و دکمه‌های کناری را می‌پوشاند؛
             در این حالت بزرگ‌سازی را کنار می‌گذاریم. */
          if (getComputedStyle(el).position === 'static') {
            el.style.position = '';
            el.classList.remove('a11y-hit');
          }
        }
      } catch (e2) {}
      changed++;
    }
    return changed;
  }

  /* ── ساختار صفحه: main / landmark / لینک پرش ───────────── */
  function ensureSkipLink() {
    if (document.querySelector('.skip-link, a.skip, a[href^="#main"]')) return;
    var body = document.body;
    if (!body) return;

    // هدف پرش: اولین main یا اولین ناحیهٔ محتوایی
    var target = document.querySelector('main, [role="main"], #app, #game, .wrap, .container, .page');
    if (!target) {
      target = body.children.length ? body.children[0] : null;
    }
    if (!target) return;
    if (!target.id) target.id = 'main-content';
    if (target === body.children[0] && !target.hasAttribute('tabindex')) {
      target.setAttribute('tabindex', '-1');
    }

    var link = document.createElement('a');
    link.className = 'skip-link';
    link.href = '#' + target.id;
    link.textContent = 'پرش به محتوای اصلی';
    link.addEventListener('click', function () {
      // اطمینان از انتقال فوکوس در مرورگرهایی که فقط اسکرول می‌کنند
      setTimeout(function () {
        if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
        try { target.focus({ preventScroll: true }); } catch (e) {}
      }, 10);
    });
    body.insertBefore(link, body.firstChild);
  }

  /* سرصفحه‌ای که درون ناحیهٔ اصلی افتاده دیگر «بنر» سطح بالا نیست؛ گروهی از همان ناحیه است */
  function demoteInnerBanners(host) {
    var hs = host.querySelectorAll('header:not([role])');
    for (var i = 0; i < hs.length; i++) {
      if (hs[i].parentElement && hs[i].parentElement.closest('article, aside, main, nav, section, dialog, [role="dialog"]')) continue;
      hs[i].setAttribute('role', 'group');
    }
  }

  function ensureLandmarks() {
    if (document.querySelector('main, [role="main"]')) return;
    if (!document.body) return;

    // ۱) شناسه‌های شناخته‌شده
    var byId = document.querySelector('#app, #game, #root, #stage, #screen, #main');
    if (byId) {
      byId.setAttribute('role', 'main');
      byId.setAttribute('aria-label', pageTitle());
      demoteInnerBanners(byId);
      return;
    }

    // ۲) بزرگ‌ترین ناحیهٔ محتوایی در سطح بالای body
    var SKIP = { SCRIPT: 1, STYLE: 1, LINK: 1, SVG: 1, HEADER: 1, FOOTER: 1, NAV: 1, TEMPLATE: 1, NOSCRIPT: 1 };
    var best = null, bestSize = 0;
    var kids = document.body.children;
    for (var i = 0; i < kids.length; i++) {
      var el = kids[i];
      if (SKIP[el.tagName]) continue;
      if (el.tagName === 'A' && el.classList.contains('skip-link')) continue;
      if (el.hasAttribute('role') && el.getAttribute('role') !== 'presentation') continue;
      var size = (el.textContent || '').replace(/\s+/g, '').length;
      var rectHeight = 0;
      try { rectHeight = el.getBoundingClientRect().height; } catch (e) {}
      if (size > bestSize && (rectHeight > 120 || rectHeight === 0)) {
        best = el; bestSize = size;
      }
    }
    if (best && bestSize > 40) {
      best.setAttribute('role', 'main');
      if (!best.hasAttribute('aria-label')) best.setAttribute('aria-label', pageTitle());
      demoteInnerBanners(best);
    }

    // ۳) پیوندهای پراکنده در یک ظرف → ناوبری
    var as = document.querySelectorAll('a[href]');
    for (var k = 0; k < as.length; k++) {
      if (as[k].closest('nav, header, footer, [role="navigation"]')) continue;
      var p = as[k].parentElement;
      if (p && p.tagName !== 'NAV' && p.children.length > 3 && !p.hasAttribute('role')) {
        p.setAttribute('role', 'navigation');
        p.setAttribute('aria-label', 'پیوندهای صفحه');
        break;
      }
    }
  }

  /* ── اعلان زنده ────────────────────────────────────────── */
  var liveRegion = null;
  function getLiveRegion() {
    if (liveRegion && document.body.contains(liveRegion)) return liveRegion;
    if (document.body) {
      var found = document.getElementById('hk-live-region');
      if (found) { liveRegion = found; return liveRegion; }
    }
    liveRegion = document.createElement('div');
    liveRegion.className = 'hk-live';
    liveRegion.setAttribute('aria-live', 'polite');
    liveRegion.setAttribute('aria-atomic', 'true');
    liveRegion.setAttribute('role', 'status');
    liveRegion.id = 'hk-live-region';
    (document.body || document.documentElement).appendChild(liveRegion);
    return liveRegion;
  }

  function announce(message, urgent) {
    if (!message) return;
    var region = getLiveRegion();
    region.setAttribute('aria-live', urgent ? 'assertive' : 'polite');
    region.textContent = '';
    setTimeout(function () {
      region.textContent = String(message);
    }, 60);
  }

  /* ── بستن با Escape برای لایه‌های شناور ─────────────────── */
  function escapeCloses() {
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape' && e.key !== 'Esc') return;
      var dlg = document.querySelector('dialog[open]');
      if (dlg) return; // مرورگر خودش می‌بندد
      var overlays = document.querySelectorAll('.modal, .overlay, .popup, .lightbox, .sheet, [data-close-on-esc]');
      for (var i = overlays.length - 1; i >= 0; i--) {
        var o = overlays[i];
        var cs = getComputedStyle(o);
        if (cs.display === 'none' || cs.visibility === 'hidden' || cs.opacity === '0') continue;
        var closer = o.querySelector('[data-close], .close, .btn-close, button[aria-label*="بستن"]');
        if (closer) {
          closer.click();
          announce('پنجره بسته شد');
        }
        break;
      }
    }, true);
  }

  /* ── نقشهٔ کلیدهای میان‌بر ─────────────────────────────── */
  function keyboardShortcuts() {
    document.addEventListener('keydown', function (e) {
      var tag = (e.target && e.target.tagName) || '';
      if (/INPUT|TEXTAREA|SELECT/.test(tag) || (e.target && e.target.isContentEditable)) return;
      // Alt+H → لینک پرش
      if (e.altKey && (e.key === 'h' || e.key === 'H' || e.key === 'ا')) {
        e.preventDefault();
        var s = document.querySelector('.skip-link');
        if (s) s.focus();
      }
      // Alt+1 → کنتراست بالا
      if (e.altKey && e.key === '1') {
        e.preventDefault();
        togglePref('contrast');
      }
      // Alt+2 → کاهش حرکت
      if (e.altKey && e.key === '2') {
        e.preventDefault();
        togglePref('reduceMotion');
      }
    });
  }

  function togglePref(name) {
    if (name === 'contrast') {
      prefs.contrast = !prefs.contrast;
      announce(prefs.contrast ? 'حالت کنتراست بالا روشن شد' : 'حالت کنتراست بالا خاموش شد');
    } else if (name === 'reduceMotion') {
      prefs.reduceMotion = !prefs.reduceMotion;
      announce(prefs.reduceMotion ? 'انیمیشن‌ها کاهش یافت' : 'انیمیشن‌ها بازگشت');
    }
    savePrefs();
    applyPrefs();
    document.dispatchEvent(new CustomEvent('hakim:a11y-pref', { detail: { name: name, prefs: prefs } }));
  }

  /* ── نوار ابزار دسترس‌پذیری (اختیاری) ─────────────────────
     یک دکمهٔ کوچک جمع‌شونده (FAB) در گوشهٔ پایین؛ گروه ابزارها
     فقط وقتی باز شود دیده می‌شوند تا چیدمان صفحه را اشغال نکند
     و با دکمه‌های ثابت دیگر (مثل دکمهٔ تم لابی) تلاقی نداشته باشد. */
  function buildToolbar() {
    if (document.getElementById('a11y-toolbar')) return;
    if (document.body.getAttribute('data-a11y-toolbar') === 'off') return;

    var bar = document.createElement('div');
    bar.id = 'a11y-toolbar';

    /* گروه ابزارها — پیش‌فرض جمع‌شده */
    var tools = document.createElement('div');
    tools.id = 'a11y-tools';
    tools.setAttribute('role', 'toolbar');
    tools.setAttribute('aria-label', 'ابزارهای دسترس‌پذیری');
    tools.hidden = true;

    var items = [
      { pref: 'contrast', icon: '◐', label: 'کنتراست بالا' },
      { pref: 'reduceMotion', icon: '⏯', label: 'کاهش انیمیشن' },
      { zoom: 1.15, icon: 'A+', label: 'A+ بزرگ‌کردن متن' },
      { zoom: 0.87, icon: 'A−', label: 'A− کوچک‌کردن متن' },
      { reset: true, icon: '↺', label: '↺ بازنشانی تنظیمات' }
    ];
    /* تغییر نام سراسری دانش‌آموز (hakim-core → HakimStudent) در صفحه‌های بازی */
    var HS = window.HakimStudent;
    if (HS && typeof HS.edit === 'function' && (HS.isGamePage() || HS.has())) {
      items.push({ student: true, icon: '👤', label: 'تغییر اسم دانش‌آموز' });
    }

    items.forEach(function (it) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = it.icon;
      b.setAttribute('aria-label', it.label);
      b.title = it.label;
      if (it.pref) {
        b.setAttribute('data-pref', it.pref);
        b.setAttribute('aria-pressed', 'false');
        b.addEventListener('click', function () { togglePref(it.pref); });
      } else if (it.zoom) {
        b.addEventListener('click', function () {
          prefs.textScale = Math.min(Math.max(prefs.textScale * it.zoom, 0.9), 1.6);
          savePrefs();
          applyPrefs();
          announce('اندازهٔ متن: ' + Math.round(prefs.textScale * 100) + ' درصد');
        });
      } else if (it.student) {
        b.setAttribute('data-student-name', '');
        b.addEventListener('click', function () {
          setOpen(false);
          window.HakimStudent.edit({ returnFocus: fab });
        });
      } else if (it.reset) {
        b.addEventListener('click', function () {
          prefs = { contrast: false, reduceMotion: false, textScale: 1 };
          savePrefs();
          applyPrefs();
          announce('تنظیمات دسترس‌پذیری بازنشانی شد');
        });
      }
      tools.appendChild(b);
    });

    /* دکمهٔ اصلی جمع‌شونده */
    var fab = document.createElement('button');
    fab.type = 'button';
    fab.id = 'a11y-fab';
    fab.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="5" r="2"/><path d="m4 9 8 2 8-2m-8 2v4m0 0-4 6m4-6 4 6"/></svg>';
    fab.setAttribute('aria-label', 'ابزارهای دسترس‌پذیری');
    fab.setAttribute('aria-expanded', 'false');
    fab.setAttribute('aria-controls', 'a11y-tools');
    fab.title = 'ابزارهای دسترس‌پذیری';

    function setOpen(open) {
      bar.classList.toggle('open', open);
      tools.hidden = !open;
      fab.setAttribute('aria-expanded', open ? 'true' : 'false');
    }

    fab.addEventListener('click', function () {
      setOpen(!bar.classList.contains('open'));
    });

    /* بستن با Escape و کلیک بیرون از نوار */
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && bar.classList.contains('open')) {
        setOpen(false);
        fab.focus();
      }
    });
    document.addEventListener('pointerdown', function (e) {
      if (bar.classList.contains('open') && !bar.contains(e.target)) {
        setOpen(false);
      }
    });

    bar.appendChild(tools);
    bar.appendChild(fab);
    document.body.appendChild(bar);
    applyPrefs();

    /* ── جابه‌جایی هوشمند ────────────────────────────────────────
       ۱) اگر نوار، کادر ارسال پیام‌رسان (payamresan: .composer-wrap) را
          می‌پوشاند، دقیقاً بالای آن می‌نشیند. این کادر sticky/fixed است و
          دکمهٔ ارسالش در گوشهٔ پایین-چپ (سمت پایان در RTL) قرار دارد؛
          بدون این کار، دکمهٔ ♿ روی دکمهٔ ارسال می‌افتاد و لمس ارسال
          کار نمی‌کرد.
       ۲) اگر دکمهٔ ثابت دیگری (مثل دکمهٔ موسیقی بازی‌ها) همین گوشه را
          گرفته باشد، نوار کمی بالاتر می‌نشیند.

       نکتهٔ مهم: محاسبهٔ بالا آمدن *باید* از مقدار پایه انجام شود، نه از
       موقعیت فعلی دکمه؛ وگرنه در فراخوانی‌های پشت‌سرهم، مقدار قبلی روی
       خودش جمع می‌شود و نوار بی‌دلیل به بالا می‌پرد. ── */
    var BASE_OFFSET = 14;
    var liftRaf = 0;

    /* کادر ارسال پیام‌رسان — اگر قابل مشاهده باشد، رکتش برمی‌گردد */
    function composerRect() {
      var c = document.querySelector('.composer-wrap');
      if (!c) return null;
      var cs = getComputedStyle(c);
      if (cs.display === 'none' || cs.visibility === 'hidden') return null;
      var r = c.getBoundingClientRect();
      if (r.height < 20 || r.width < 40) return null;
      if (r.bottom <= 0 || r.top >= window.innerHeight) return null;   // بیرون از دید
      return r;
    }

    /* نزدیک‌ترین جدِّ ثابت/چسبان — نوارهای پایین (مثل نوار ضبط درسگاه)
       خودشان fixed هستند اما دکمه‌های داخلشان position: static دارند؛
       پس هم‌پوشانی باید با کادر همان نوار سنجیده شود، نه با دکمه.
       فقط نوارهای کوتاه (کمتر از ۶۰٪ ارتفاع صفحه) در نظر گرفته می‌شوند تا
       سایدبارهای تمام‌قد دکمه را بیهوده به بالای صفحه نبرند. */
    function fixedBarOf(el) {
      var n = el.parentElement, hops = 0;
      while (n && n !== document.body && hops++ < 6) {
        var cs = getComputedStyle(n);
        if (cs.position === 'fixed' || cs.position === 'sticky') {
          var r = n.getBoundingClientRect();
          if (r.height > 0 && r.height < window.innerHeight * 0.6) return r;
          return null;
        }
        n = n.parentElement;
      }
      return null;
    }

    function collidingTops() {
      var fr = fab.getBoundingClientRect();
      var tops = [];
      var els = document.querySelectorAll('body *');
      for (var i = 0; i < els.length; i++) {
        var el = els[i];
        if (el.closest && el.closest('#a11y-toolbar')) continue;
        if (!el.matches || !el.matches('button, a[href], input, select, textarea, [role="button"], [contenteditable="true"]')) continue;
        var cs = getComputedStyle(el);
        if (cs.pointerEvents === 'none' || cs.visibility === 'hidden' || cs.display === 'none' || el.disabled) continue;
        var r;
        if (cs.position === 'fixed' || cs.position === 'sticky') {
          r = el.getBoundingClientRect();
        } else {
          r = fixedBarOf(el);            // دکمه‌ای که داخل یک نوار ثابت نشسته
          if (!r) continue;
        }
        if (r.width < 10 || r.height < 10) continue;
        if (!(r.right < fr.left || r.left > fr.right || r.bottom < fr.top || r.top > fr.bottom)) {
          tops.push(r.top);
        }
      }
      return tops;
    }

    /* پنل‌های شناورِ کادر ارسال پیام‌رسان (استیکر، پیوست، ری‌اکشن).
       اگر یکی از این‌ها باز شود و زیر دکمهٔ ♿ بیفتد، دکمه موقتاً کنار
       می‌رود تا جلوی محتوای پنل و لمس آن را نگیرد. */
    var OVERLAY_SELECTORS = ['.sticker-panel', '.attach-menu', '.mention-box', '.react-bar'];

    function visibleOverlayOverFab() {
      var fr = fab.getBoundingClientRect();
      if (!fr.width || !fr.height) return false;
      for (var i = 0; i < OVERLAY_SELECTORS.length; i++) {
        var els = document.querySelectorAll(OVERLAY_SELECTORS[i]);
        for (var j = 0; j < els.length; j++) {
          var el = els[j];
          var cs = getComputedStyle(el);
          if (cs.display === 'none' || cs.visibility === 'hidden' || cs.opacity === '0' || cs.pointerEvents === 'none') continue;
          var r = el.getBoundingClientRect();
          if (r.width < 10 || r.height < 10) continue;
          if (!(r.right < fr.left || r.left > fr.right || r.bottom < fr.top || r.top > fr.bottom)) return true;
        }
      }
      return false;
    }

    function positionToolbar() {
      if (liftRaf) cancelAnimationFrame(liftRaf);
      liftRaf = requestAnimationFrame(function () {
        liftRaf = 0;

        /* ۱) فاصلهٔ پایه را از CSS بگیر (در پیام‌رسان: ۹۰px).
           اگر خالی بود، به همان ۱۴px پیش‌فرض برگرد. */
        bar.style.removeProperty('inset-block-end');
        var base = parseFloat(getComputedStyle(bar).insetBlockEnd) || BASE_OFFSET;
        /* ۲) هم‌پوشانی با کادر ارسال پیام‌رسان — فقط اگر دکمه واقعاً روی
           کادر (یا دکمهٔ ارسالِ داخل آن) بیفتد، تا بالای آن بالا می‌رود.
           روی دسکتاپ که کادر ارسال پایینِ صفحه نیست، دکمه سر جایش می‌ماند. */
        var comp = composerRect();
        var frBase = fab.getBoundingClientRect();
        if (comp) {
          var fabTop = window.innerHeight - base - frBase.height;
          var fabBottom = window.innerHeight - base;
          var overlaps = !(comp.right < frBase.left || comp.left > frBase.right ||
                           comp.bottom < fabTop || comp.top > fabBottom);
          if (overlaps) {
            var need = fabBottom - (comp.top - 10);          // چقدر باید بالا برود
            if (need > 0) base += need;
          }
        }

        /* ۳) هم‌پوشانی با دکمه‌های ثابت دیگر (مثل دکمهٔ موسیقی بازی‌ها)
           مقدار «lift» همان فاصله‌ای است که پایینِ دکمه باید بالاتر بیاید */
        var tops = collidingTops();
        if (tops.length) {
          var fr = fab.getBoundingClientRect();
          var want = fr.bottom - (Math.min.apply(null, tops) - 10);
          if (want > 0) base += want;
        }

        /* ۴) دکمه نباید از بالای صفحه بیرون بزند */
        var maxBase = window.innerHeight - frBase.height - 8;
        if (base > maxBase) base = maxBase;

        if (base > BASE_OFFSET) {
          var val = Math.round(base) + 'px';
          /* فقط وقتی مقدار عوض شده بنویس — جلوگیری از حلقهٔ MutationObserver */
          if (bar.style.insetBlockEnd !== val) bar.style.setProperty('inset-block-end', val);
        }

        /* ۵) کنار رفتن از سر راه پنل‌های باز کادر ارسال */
        var avoid = visibleOverlayOverFab();
        if (bar.classList.contains('is-avoiding') !== avoid) bar.classList.toggle('is-avoiding', avoid);
      });
    }

    if (document.readyState === 'complete') positionToolbar();
    else window.addEventListener('load', positionToolbar, { once: true });
    setTimeout(positionToolbar, 2000);
    var resizeTimer = null;
    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(positionToolbar, 200);
    });
    window.addEventListener('orientationchange', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(positionToolbar, 200);
    });
    /* نوارهای شناورِ دیگر (مثل نوار آهنگ پایان بازی در games/end-song.js) با این رویداد خبر می‌دهند */
    window.addEventListener('hakim:relayout', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(positionToolbar, 40);
    });

    /* کنار رفتن هنگام خواندن: با اسکرول رو به پایین، دکمه به لبهٔ صفحه
       می‌خزد (نواری باریک پیدا می‌ماند) تا روی متن و دکمه‌های صفحه نیفتد؛
       با اسکرول رو به بالا یا ۹۰۰ میلی‌ثانیه پس از ایستادن برمی‌گردد.
       وقتی منو باز است یا فوکوس کیبورد روی آن است، هرگز کنار نمی‌رود. */
    var lastY = window.scrollY || 0, tuckTimer = null, tuckRaf = 0;
    function untuck() { bar.classList.remove('is-tucked'); }
    window.addEventListener('scroll', function () {
      if (tuckRaf) return;
      tuckRaf = requestAnimationFrame(function () {
        tuckRaf = 0;
        var y = window.scrollY || 0, dy = y - lastY;
        lastY = y;
        if (bar.classList.contains('open') || bar.contains(document.activeElement)) { untuck(); return; }
        if (dy > 4 && y > 160) bar.classList.add('is-tucked');
        else if (dy < -4) untuck();
        clearTimeout(tuckTimer);
        tuckTimer = setTimeout(untuck, 900);
      });
    }, { passive: true });
    bar.addEventListener('focusin', untuck);

    /* پیام‌رسان: با ورود به صفحهٔ چت، انتخاب گفتگو، باز/بسته شدن نوارهای
       ریپلای و ویرایش یا پنل‌ها، ارتفاع کادر ارسال عوض می‌شود؛
       در آن لحظه‌ها هم دکمه باید دوباره جای‌گذاری شود.

       ⚠ این ناظر فقط در صفحه‌ای فعال می‌شود که کادر ارسال (‎.composer-wrap‎)
       دارد؛ در بازی‌ها و صفحه‌های پر‌تغییر، اجرای مکرر جای‌گذاری هم بی‌فایده
       است و هم هزینهٔ محاسباتی دارد. علاوه بر آن، هر بار «امضای» وضعیت
       (اندازهٔ پنجره، ارتفاع کادر ارسال، باز بودن پنل‌ها) مقایسه می‌شود و
       تا وقتی چیزی عوض نشده، محاسبهٔ سنگین انجام نمی‌شود. */
    if (typeof MutationObserver !== 'undefined' && document.body && document.querySelector('.composer-wrap')) {
      var lastSig = '';
      function composerSignature() {
        var c = document.querySelector('.composer-wrap');
        var r = c ? c.getBoundingClientRect() : null;
        var overlays = document.querySelectorAll('.sticker-panel:not(.is-hidden), .attach-menu.open, .mention-box.open, .react-bar.show').length;
        return window.innerWidth + 'x' + window.innerHeight + '|' +
               (r ? Math.round(r.top) + ',' + Math.round(r.height) : 'none') + '|' +
               (c ? c.className : 'none') + '|' + overlays;
      }
      function relayout() {
        var sig = composerSignature();
        if (sig === lastSig) return;
        lastSig = sig;
        positionToolbar();
      }
      var posObserver = new MutationObserver(function () {
        if (posObserver._t) clearTimeout(posObserver._t);
        posObserver._t = setTimeout(relayout, 80);
      });
      try {
        posObserver.observe(document.body, {
          attributes: true,
          attributeFilter: ['data-page', 'class', 'style'],
          subtree: true
        });
      } catch (e) { /* مرورگرهای قدیمی — بی‌اهمیت */ }
    }
  }

  /* ── بررسی خودکار ──────────────────────────────────────── */
  function audit() {
    var report = { errors: [], warnings: [], notes: [], passed: 0 };

    if (!document.documentElement.getAttribute('lang')) {
      report.errors.push('تگ <html> صفت lang ندارد (WCAG 3.1.1)');
    } else report.passed++;

    if (!document.querySelector('main, [role="main"]')) {
      report.warnings.push('ناحیهٔ main تعریف نشده است (WCAG 1.3.6)');
    } else report.passed++;

    if (!document.querySelector('.skip-link, a.skip')) {
      report.errors.push('لینک پرش به محتوا وجود ندارد (WCAG 2.4.1)');
    } else report.passed++;

    report.passed += nameIcons();

    var unnamed = document.querySelectorAll('[data-a11y-named="missing"]');
    if (unnamed.length) {
      report.errors.push(unnamed.length + ' عنصر تعاملی بدون نام قابل‌دسترس (WCAG 4.1.2)');
    } else report.passed++;

    var imgsNoAlt = document.querySelectorAll('img:not([alt])');
    if (imgsNoAlt.length) {
      report.errors.push(imgsNoAlt.length + ' تصویر بدون alt (WCAG 1.1.1)');
    } else report.passed++;

    var emptyLinks = 0;
    var links = document.querySelectorAll('a[href]');
    for (var i = 0; i < links.length; i++) {
      if (!hasAccessibleName(links[i])) emptyLinks++;
    }
    if (emptyLinks) report.errors.push(emptyLinks + ' پیوند بدون متن (WCAG 2.4.4)');
    else report.passed++;

    var h1s = document.querySelectorAll('h1');
    if (h1s.length === 0) report.errors.push('صفحه h1 ندارد (WCAG 1.3.1)');
    else if (h1s.length > 1) report.warnings.push(h1s.length + ' عدد h1 در صفحه وجود دارد؛ بهتر است یکی باشد');
    else {
      report.passed++;
      if (h1s[0].id === HEADING_ID) report.notes.push('h1 جای‌گزین (پنهان از دید، خوانده‌شده توسط صفحه‌خوان) افزوده شد');
    }

    var unlabeled = document.querySelectorAll('[data-a11y-field="missing"]').length;
    var fixedFields = document.querySelectorAll('[data-a11y-field="auto"]').length;
    if (unlabeled) {
      report.errors.push(unlabeled + ' فیلد فرم بدون برچسب (WCAG 3.3.2)');
    } else {
      report.passed++;
      if (fixedFields) report.notes.push(fixedFields + ' فیلد فرم برچسب خودکار گرفت');
    }

    var positiveTab = document.querySelectorAll('[tabindex]:not([tabindex="0"]):not([tabindex="-1"])');
    if (positiveTab.length) report.errors.push(positiveTab.length + ' عنصر با tabindex مثبت (WCAG 2.4.3)');
    else report.passed++;

    var btns = document.querySelectorAll('button, [role="button"]');
    var tiny = 0;
    for (var b = 0; b < btns.length; b++) {
      var r = btns[b].getBoundingClientRect();
      if (r.width && r.height && (r.width < 24 || r.height < 24)) tiny++;
    }
    if (tiny) report.warnings.push(tiny + ' عنصر تعاملی کوچک‌تر از ۲۴×۲۴ پیکسل (WCAG 2.5.8)');
    else if (btns.length) report.passed++;

    if (!document.querySelector('[aria-live], .hk-live')) {
      report.warnings.push('ناحیهٔ اعلان زنده وجود ندارد؛ پیام‌های پویا خوانده نمی‌شوند');
    } else report.passed++;

    if (DEBUG || global.HAKIM_A11Y_VERBOSE) {
      console.group('%c[حکیمستان a11y] گزارش بررسی خودکار', 'color:#8b5cf6;font-weight:700');
      console.log('✔ موارد قبول‌شده:', report.passed);
      if (report.notes.length) console.info('ℹ اصلاح‌های خودکار:\n  • ' + report.notes.join('\n  • '));
      if (report.warnings.length) console.warn('⚠ هشدارها:\n  • ' + report.warnings.join('\n  • '));
      if (report.errors.length) console.error('✖ خطاها:\n  • ' + report.errors.join('\n  • '));
      if (!report.errors.length && !report.warnings.length) console.log('%c🎉 هیچ مشکلی پیدا نشد', 'color:#2ecc71');
      console.groupEnd();
    }

    global.__hakimA11yReport = report;
    return report;
  }

  /* ── راه‌اندازی ────────────────────────────────────────── */
  var observerStarted = false;

  function run(light, root) {
    try {
      var initial = !light && !root;
      if (initial) {
        ensureLandmarks();
        escapeCloses();
        ensureSkipLink();
        ensureHeading();
        watchHeading();
      }
      mediaAria(root);
      nameIcons(root);
      labelFormFields(root);
      hideDecorativeIcons(root);
      enlargeHitTargets(root);
      alignLabelInName(root);
    } catch (e) {
      if (DEBUG) console.error('[a11y] خطا در اجرا:', e);
    }
  }

  function watch() {
    if (observerStarted || typeof MutationObserver === 'undefined' || !document.body) return;
    observerStarted = true;
    var timer = null, pending = [];
    function addRoot(node) {
      if (!node || node.nodeType !== 1 || !document.body.contains(node)) return;
      if (node.closest && node.closest('#a11y-toolbar')) return;
      for (var i = 0; i < pending.length; i++) {
        if (pending[i] === node || (pending[i].contains && pending[i].contains(node))) return;
      }
      pending = pending.filter(function (old) { return !(node.contains && node.contains(old)); });
      pending.push(node);
    }
    function processPending() {
      timer = null;
      var roots = pending; pending = [];
      roots.forEach(function (root) {
        if (document.body.contains(root)) run(true, root);
      });
    }
    new MutationObserver(function (records) {
      records.forEach(function (record) {
        if (record.type === 'attributes') {
          if (record.target !== document.body && record.target !== document.documentElement) addRoot(record.target);
          return;
        }
        for (var i = 0; i < record.addedNodes.length; i++) {
          var added = record.addedNodes[i];
          // تغییر متن (textContent) گرهٔ متنی می‌افزاید؛ والدش بازبینی می‌شود
          addRoot(added.nodeType === 3 ? record.target : added);
        }
      });
      if (!pending.length) return;
      clearTimeout(timer);
      timer = setTimeout(processPending, 150);
    }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'hidden'] });
  }

  /* ── توقف حرکت‌های بی‌پایانِ بیرون از دید ─────────────────────────
     انیمیشن‌های تزئینیِ بی‌پایان (ستاره‌ها، ابرها، پرچم‌ها، دانهٔ فیلم و …)
     حتی وقتی دیده نمی‌شوند مرورگر را وادار به بازترسیم هر فریم می‌کنند و
     اسکرول را روی گوشی‌های معمولی کُند می‌کنند. هر «محدوده» (بیرونی‌ترین
     svg یا خودِ عنصر HTML) که از دید خارج شود، فقط انیمیشن‌های بی‌پایانش
     مکث می‌کنند و با برگشتن به دید از همان‌جا ادامه می‌دهند؛ ظاهر صفحه
     تغییری نمی‌کند و انیمیشن‌های یک‌باره (ورود، بازخورد) دست نمی‌خورند. */
  function pauseOffscreenMotion() {
    if (!global.IntersectionObserver || !document.getAnimations) return;
    var scopes = new Map();   // محدوده ← { visible, anims: Set, paused: [] }
    function scopeOf(el) {
      var s = el;
      while (s && s.ownerSVGElement) s = s.ownerSVGElement;
      return s || el;
    }
    function isLoop(a) {
      var t = a.effect && a.effect.getTiming && a.effect.getTiming();
      return !!(t && t.iterations === Infinity);
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var st = scopes.get(en.target);
        if (!st) return;
        st.visible = en.isIntersecting;
        if (st.visible) {
          st.paused.forEach(function (a) { if (a.playState === 'paused') a.play(); });
          st.paused = [];
        } else {
          st.anims.forEach(function (a) {
            if (a.playState === 'running') { a.pause(); st.paused.push(a); }
            else if (a.playState === 'idle') st.anims.delete(a);   // انیمیشن حذف‌شده
          });
        }
      });
    }, { rootMargin: '120px 0px' });
    function track(a) {
      var el = a.effect && a.effect.target;
      if (!el || !isLoop(a)) return;
      var scope = scopeOf(el);
      var st = scopes.get(scope);
      if (!st) { st = { visible: true, anims: new Set(), paused: [] }; scopes.set(scope, st); io.observe(scope); }
      st.anims.add(a);
      if (!st.visible && a.playState === 'running') { a.pause(); st.paused.push(a); }
    }
    // یک بار همهٔ انیمیشن‌های موجود؛ پس از آن فقط انیمیشن‌های تازه (رویداد animationstart)
    document.getAnimations().forEach(track);
    /* getAnimations محاسبهٔ سبک را اجباری می‌کند؛ پس رویدادها جمع می‌شوند و
       پس از آرام شدن صفحه یک بار (نه به ازای هر رویداد) بررسی می‌شوند. */
    var batch = null;
    document.addEventListener('animationstart', function () {
      if (batch) return;
      batch = setTimeout(function () { batch = null; document.getAnimations().forEach(track); }, 400);
    }, true);
    // پاک‌سازی محدوده‌هایی که از صفحه حذف شده‌اند (کم‌هزینه، هر ۱۵ ثانیه)
    setInterval(function () {
      scopes.forEach(function (st, scope) {
        if (!scope.isConnected) { io.unobserve(scope); scopes.delete(scope); }
      });
    }, 15000);
  }

  function init() {
    applyPrefs();
    getLiveRegion();          // ناحیهٔ اعلان باید پیش از بازرسی وجود داشته باشد
    try { pauseOffscreenMotion(); } catch (e) {}
    run(false);
    buildToolbar();
    keyboardShortcuts();
    watch();
    try {
      new MutationObserver(function () { if (prefs.contrast) { settleContrastScheme(); updateContrastScheme(); } })
        .observe(document.body, { attributes: true, attributeFilter: ['data-theme', 'class', 'style'] });
      /* برخی صفحه‌ها (واژه‌ستان، طرح درس، درسگاه، پنل معلمِ بازی‌ها) تم را روی
         <html data-theme> می‌گذارند. فقط data-theme پایش می‌شود: class و style
         ریشه را خودِ همین ماژول عوض می‌کند و پایش آن‌ها حلقه می‌سازد. */
      new MutationObserver(function () { if (prefs.contrast) { settleContrastScheme(); updateContrastScheme(); } })
        .observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
      new MutationObserver(function (records) {
        for (var i = 0; i < records.length; i++) {
          if (records[i].attributeName === 'data-font') { applyBodyTextScale(); break; }
        }
      }).observe(document.body, { attributes: true, attributeFilter: ['data-font'] });
    } catch (e) {}
    global.addEventListener('load', function () { settleContrastScheme(); updateContrastScheme(); });

    // گزارش را پس از اتمام چیدمان بگیر تا اندازهٔ عناصر واقعی باشد
    var runAudit = function () { try { audit(); } catch (e) {} };
    if (global.requestAnimationFrame) {
      requestAnimationFrame(function () { setTimeout(runAudit, 0); });
    } else {
      setTimeout(runAudit, 60);
    }

    setTimeout(function () {
      announce('صفحهٔ حکیمستان بارگذاری شد. برای پرش به محتوا کلید Alt و H را بزنید.');
    }, 400);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }

  global.HakimA11y = {
    version: '1.0.2',
    announce: announce,
    audit: audit,
    nameIcons: nameIcons,
    enlargeHitTargets: enlargeHitTargets,
    get prefs() { return JSON.parse(JSON.stringify(prefs)); },
    setTextScale: function (v) {
      prefs.textScale = Math.min(Math.max(Number(v) || 1, 0.9), 1.6);
      savePrefs(); applyPrefs();
    },
    toggleContrast: function () { togglePref('contrast'); },
    toggleReduceMotion: function () { togglePref('reduceMotion'); },
    reset: function () {
      prefs = { contrast: false, reduceMotion: false, textScale: 1 };
      savePrefs(); applyPrefs();
    }
  };
})(typeof window !== 'undefined' ? window : this);
