/*!
 * hakim-core.js — هسته‌ی شخصیت «حکیم» برای پروژه‌ی حکیمستان
 * نسخه: 3.2.0 (Universal)
 * ساخته مهدی شریفیان
 *
 * ─── تغییرات v3.2.0 ─────────────────────────────────────────
 *  • جزئیات تازهٔ چهره و ردا با حفظ هویت و همهٔ حالت‌های قدیمی
 *  • شناسهٔ یکتا حتی در API قدیمی FACES؛ پنل‌های مستقل بدون شناسهٔ تکراری
 *  • پیام‌های امن‌تر و بدون تداخل تایمر، پشتیبانی بهتر از صفحه‌خوان و حرکت کاهش‌یافته
 *
 * ─── تغییرات v3.1.1 ─────────────────────────────────────────
 *  • renderFace/setMood حالا در هر فراخوانی SVG تازه با شناسه‌های
 *    گرادیان یکتا می‌سازند (رفع چهره‌ی نامرئی/ناقص در برخی مرورگرهای
 *    موبایل به‌خاطر شناسه‌های تکراری داخل صفحه‌های مخفی)
 *
 * ─── تغییرات v3 ───────────────────────────────────────────────
 *  • چهره‌ی SVG کاملاً بازطراحی‌شده: کلاه جادوگر بنفش، ریش سفید،
 *    عصای چوبی با سر طلایی، گوش، بینی، سایه‌ی زمین و جزئیات بیشتر
 *  • ۹ حالت چهره: normal, happy, thinking, sad, excited,
 *    surprised, sleepy, wise, wink
 *    (اسم‌های قدیمی calm/amazed/concerned/… همچنان به‌عنوان alias کار می‌کنن)
 *  • انیمیشن‌ها: نفس کشیدن، پلک زدن، تکان کلاه، جرقه دور عصا،
 *    ورود/خروج نرم، درخشش ستاره و کاغذ رنگی (confetti)
 *  • افکت‌ها: sparkle در حالت wise، ستاره در excited،
 *    کاغذ رنگی در Hakim.react('win')
 *  • حباب دیالوگ مدرن با دم (tail)، موبایل‌اول، فارسی RTL
 *  • بدون فریم‌ورک و CDN؛ فونت محلی و قابل غیرفعال‌کردن
 *
 * ─── سه حالت استفاده (مثل قبل) ────────────────────────────────
 *  1) پنل در HTML هست → خودش پیدا می‌کنه
 *     <div class="hakim-panel">...</div>
 *     Hakim.init();
 *  2) یه کانتینر می‌دی، پنل رو داخلش می‌سازه
 *     <div id="hakim-container"></div>
 *     Hakim.init({ container: '#hakim-container' });
 *  3) هیچی نمی‌دی → پنل رو به بالای body اضافه می‌کنه
 *     Hakim.init();
 *
 * ─── API (بدون تغییر) ─────────────────────────────────────────
 *  Hakim.init, say, setMood, react, track, buildReport,
 *  createProfile, utils, moods, show, hide, reset,
 *  setName, getName, isReady, renderFace, onCityConquered,
 *  onLowHearts, sayRandom, celebrate
 */
(function (global) {
  'use strict';

  // ============================================================
  // 🎨 رنگ‌های ثابت و پالت
  // ============================================================
  const C = {
    skin:      '#f3c98b',   // پوست هلویی (ثابت)
    skinHi:    '#fadfae',   // هایلایت پوست
    skinMid:   '#e0a86a',   // سایه‌ی پوست
    skinLo:    '#c98a4e',   // سایه‌ی عمیق پوست
    beard:     '#fff7ef',   // ریش سفید (ثابت)
    beard2:    '#e7dcc6',   // سایه‌ی ریش
    hat:       '#5b4a9e',   // کلاه بنفش (ثابت)
    hat2:      '#46377f',   // کلاه بنفش تیره
    hat3:      '#7a68c9',   // کلاه بنفش روشن
    gold:      '#e9b44c',   // طلایی عصا (ثابت)
    gold2:     '#c9922f',   // طلایی تیره
    goldHi:    '#f7d88a',   // طلایی روشن
    wood:      '#8a5a2b',   // چوب عصا
    wood2:     '#6b4219',
    woodHi:    '#c99a5e',
    robe:      '#41306e',   // ردا
    robe2:     '#2a1f52',
    ink:       '#2a1a0a',   // خطوط صورت
    lip:       '#7a3b2e',   // دهان
    blush:     '#f2a68c',   // گونه
    tongue:    '#e98a8a'
  };

  // ============================================================
  // 😀 ۹ حالت چهره (نام جدید + نام‌های قدیمی به‌عنوان alias)
  // ============================================================
  const MOODS = ['normal', 'happy', 'thinking', 'sad', 'excited', 'surprised', 'sleepy', 'wise', 'wink'];

  const MOOD_ALIASES = {
    calm:        'normal',
    listening:   'normal',
    amazed:      'surprised',
    concerned:   'sad',
    celebrating: 'excited',
    curious:     'thinking',
    proud:       'wise'
  };

  // ============================================================
  // 🔧 کمکی‌ها
  // ============================================================
  let __uid = 0;
  function uid() { return ++__uid; }

  // ستاره‌ی چهارپر (برای sparkle و ستاره‌ها)
  function spark(x, y, s, fill, cls) {
    const r = (v) => Math.round(v * 10) / 10;
    const d = 'M ' + x + ' ' + r(y - s) +
      ' Q ' + r(x + s * 0.6) + ' ' + r(y - s * 0.6) + ' ' + r(x + s) + ' ' + y +
      ' Q ' + r(x + s * 0.6) + ' ' + r(y + s * 0.6) + ' ' + x + ' ' + r(y + s) +
      ' Q ' + r(x - s * 0.6) + ' ' + r(y + s * 0.6) + ' ' + r(x - s) + ' ' + y +
      ' Q ' + r(x - s * 0.6) + ' ' + r(y - s * 0.6) + ' ' + x + ' ' + r(y - s) + ' Z';
    return '<path' + (cls ? ' class="' + cls + '"' : '') + ' d="' + d + '" fill="' + fill + '"/>';
  }

  function resolveMood(mood) {
    if (MOODS.indexOf(mood) !== -1) return mood;
    if (MOOD_ALIASES[mood]) return MOOD_ALIASES[mood];
    return 'normal';
  }

  function fillTemplate(str, vars) {
    return String(str).replace(/\{(\w+)\}/g, (_, k) => (vars && vars[k] != null) ? vars[k] : '');
  }
  function escapeHtml(value) {
    return String(value == null ? '' : value).replace(/[&<>\"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;',"'":'&#39;'}[ch]));
  }
  function pickPhrase(arr) {
    if (!Array.isArray(arr) || arr.length === 0) return '';
    return arr[Math.floor(Math.random() * arr.length)];
  }
  function toEnglishNum(s) {
    const map = {'۰':'0','۱':'1','۲':'2','۳':'3','۴':'4','۵':'5','۶':'6','۷':'7','۸':'8','۹':'9'};
    return String(s).replace(/[۰-۹]/g, d => map[d]);
  }
  function getLessonFromQ(q) {
    const m = String((q && q.explanation) || '').match(/درس\s*([۰-۹]+)/);
    if (!m) return null;
    return parseInt(toEnglishNum(m[1]), 10) || null;
  }

  // ============================================================
  // 🎭 ویژگی‌های هر حالت (ابرو / چشم / دهان / گونه / افکت)
  // ============================================================
  const BROW = (d) => '<path d="' + d + '" stroke="' + C.beard + '" stroke-width="6" stroke-linecap="round" fill="none"/>';

  const MOOD_FEATURES = {
    normal: {
      blink: true,
      brows: BROW('M 74 79 Q 87 73 101 78') + BROW('M 99 78 Q 113 73 126 79'),
      eyes:
        '<ellipse cx="88" cy="94" rx="8" ry="8.5" fill="#fff"/>' +
        '<circle cx="89" cy="95" r="3.5" fill="' + C.ink + '"/>' +
        '<circle cx="86.5" cy="92" r="1.4" fill="#fff"/>' +
        '<ellipse cx="112" cy="94" rx="8" ry="8.5" fill="#fff"/>' +
        '<circle cx="113" cy="95" r="3.5" fill="' + C.ink + '"/>' +
        '<circle cx="110.5" cy="92" r="1.4" fill="#fff"/>',
      mouth: '<path d="M 94 130 Q 100 136 106 130" stroke="' + C.ink + '" stroke-width="2.4" stroke-linecap="round" fill="none"/>',
      cheeks: '',
      extras: ''
    },

    happy: {
      blink: false,
      brows: BROW('M 75 76 Q 87 70 101 75') + BROW('M 99 75 Q 113 70 125 76'),
      eyes:
        '<path d="M 81 96 Q 88 88 95 96" stroke="' + C.ink + '" stroke-width="3" stroke-linecap="round" fill="none"/>' +
        '<path d="M 105 96 Q 112 88 119 96" stroke="' + C.ink + '" stroke-width="3" stroke-linecap="round" fill="none"/>',
      mouth:
        '<path d="M 92 127 Q 100 140 108 127 Q 100 133 92 127 Z" fill="' + C.lip + '"/>' +
        '<ellipse cx="100" cy="134" rx="3.5" ry="2.6" fill="' + C.tongue + '"/>',
      cheeks:
        '<circle cx="79" cy="104" r="6.5" fill="' + C.blush + '" opacity=".55"/>' +
        '<circle cx="121" cy="104" r="6.5" fill="' + C.blush + '" opacity=".55"/>',
      extras: ''
    },

    thinking: {
      blink: true,
      brows: BROW('M 74 79 Q 87 73 101 78') + BROW('M 99 71 Q 113 62 126 69'),
      eyes:
        '<ellipse cx="88" cy="94" rx="8" ry="8.5" fill="#fff"/>' +
        '<circle cx="91" cy="92" r="3.5" fill="' + C.ink + '"/>' +
        '<circle cx="89" cy="89.5" r="1.4" fill="#fff"/>' +
        '<path d="M 105 95 Q 112 90 119 95" stroke="' + C.ink + '" stroke-width="2.6" stroke-linecap="round" fill="none"/>',
      mouth: '<path d="M 103 132 Q 108 130 113 132" stroke="' + C.ink + '" stroke-width="2.2" stroke-linecap="round" fill="none"/>',
      cheeks: '',
      extras:
        '<circle cx="147" cy="62" r="3" fill="' + C.gold + '" opacity=".8"/>' +
        '<circle cx="159" cy="55" r="4" fill="' + C.gold + '" opacity=".6"/>' +
        '<circle cx="173" cy="50" r="5" fill="' + C.gold + '" opacity=".45"/>'
    },

    sad: {
      blink: true,
      brows: BROW('M 76 84 Q 87 77 100 80') + BROW('M 100 80 Q 113 77 124 84'),
      eyes:
        '<ellipse cx="88" cy="95" rx="7.5" ry="8" fill="#fff"/>' +
        '<circle cx="89" cy="97" r="3" fill="' + C.ink + '"/>' +
        '<circle cx="86" cy="93" r="1.4" fill="#fff"/>' +
        '<path d="M 81 89 Q 88 93 95 89" stroke="' + C.ink + '" stroke-width="1.5" fill="none" opacity=".55"/>' +
        '<ellipse cx="112" cy="95" rx="7.5" ry="8" fill="#fff"/>' +
        '<circle cx="113" cy="97" r="3" fill="' + C.ink + '"/>' +
        '<circle cx="110" cy="93" r="1.4" fill="#fff"/>' +
        '<path d="M 105 89 Q 112 93 119 89" stroke="' + C.ink + '" stroke-width="1.5" fill="none" opacity=".55"/>',
      mouth: '<path d="M 95 135 Q 100 130 105 135" stroke="' + C.ink + '" stroke-width="2.4" stroke-linecap="round" fill="none"/>',
      cheeks: '',
      extras: '<path class="hk-tear" d="M 88 105 q 4 9 0 14 q -4 -5 0 -14 Z" fill="#7ec8ff" opacity=".9"/>'
    },

    excited: {
      blink: true,
      brows: BROW('M 75 72 Q 87 66 101 71') + BROW('M 99 71 Q 113 66 125 72'),
      eyes:
        '<ellipse cx="88" cy="94" rx="9.5" ry="10.5" fill="#fff"/>' +
        '<circle cx="88" cy="94" r="4.2" fill="' + C.ink + '"/>' +
        '<circle cx="86" cy="91" r="1.7" fill="#fff"/>' + spark(92, 90, 3, C.gold) +
        '<ellipse cx="112" cy="94" rx="9.5" ry="10.5" fill="#fff"/>' +
        '<circle cx="112" cy="94" r="4.2" fill="' + C.ink + '"/>' +
        '<circle cx="110" cy="91" r="1.7" fill="#fff"/>' + spark(116, 90, 3, C.gold),
      mouth:
        '<path d="M 90 126 Q 100 143 110 126 Q 100 133 90 126 Z" fill="' + C.lip + '"/>' +
        '<ellipse cx="100" cy="133" rx="4.5" ry="3" fill="' + C.tongue + '"/>',
      cheeks:
        '<circle cx="79" cy="105" r="7" fill="' + C.blush + '" opacity=".6"/>' +
        '<circle cx="121" cy="105" r="7" fill="' + C.blush + '" opacity=".6"/>',
      extras:
        spark(58, 62, 6, '#f5c842', 'hk-star') +
        spark(142, 56, 5, '#f5c842', 'hk-star') +
        spark(56, 112, 4, '#f5c842', 'hk-star')
    },

    surprised: {
      blink: true,
      brows: BROW('M 75 70 Q 87 64 101 69') + BROW('M 99 69 Q 113 64 125 70'),
      eyes:
        '<ellipse cx="88" cy="94" rx="8.5" ry="9.5" fill="#fff"/>' +
        '<circle cx="88" cy="94" r="2.6" fill="' + C.ink + '"/>' +
        '<circle cx="86.5" cy="91.5" r="1.4" fill="#fff"/>' +
        '<ellipse cx="112" cy="94" rx="8.5" ry="9.5" fill="#fff"/>' +
        '<circle cx="112" cy="94" r="2.6" fill="' + C.ink + '"/>' +
        '<circle cx="110.5" cy="91.5" r="1.4" fill="#fff"/>',
      mouth: '<ellipse cx="100" cy="131" rx="5.5" ry="6.5" fill="' + C.lip + '"/>',
      cheeks: '',
      extras: spark(100, 22, 5, C.gold, 'hk-spark')
    },

    sleepy: {
      blink: false,
      brows: BROW('M 76 80 Q 87 76 100 80') + BROW('M 100 80 Q 113 76 124 80'),
      eyes:
        '<path d="M 81 96 Q 88 101 95 96" stroke="' + C.ink + '" stroke-width="2.6" stroke-linecap="round" fill="none"/>' +
        '<path d="M 105 96 Q 112 101 119 96" stroke="' + C.ink + '" stroke-width="2.6" stroke-linecap="round" fill="none"/>',
      mouth: '<ellipse cx="100" cy="131" rx="4" ry="4.5" fill="' + C.lip + '"/>',
      cheeks: '',
      extras:
        '<text class="hk-zzz" x="140" y="48" font-size="12" font-weight="800" fill="' + C.gold + '" font-family="Verdana, sans-serif" opacity=".85">z</text>' +
        '<text class="hk-zzz" x="152" y="40" font-size="15" font-weight="800" fill="' + C.gold + '" font-family="Verdana, sans-serif" opacity=".7">z</text>' +
        '<text class="hk-zzz" x="166" y="31" font-size="18" font-weight="800" fill="' + C.gold + '" font-family="Verdana, sans-serif" opacity=".55">z</text>'
    },

    wise: {
      blink: false,
      brows: BROW('M 73 80 Q 86 72 100 77') + BROW('M 100 77 Q 114 72 127 80'),
      eyes:
        '<ellipse cx="88" cy="95" rx="8" ry="8" fill="#fff"/>' +
        '<circle cx="89" cy="96" r="3.2" fill="' + C.ink + '"/>' +
        '<ellipse cx="88" cy="90" rx="8.5" ry="6" fill="' + C.skin + '"/>' +
        '<ellipse cx="112" cy="95" rx="8" ry="8" fill="#fff"/>' +
        '<circle cx="113" cy="96" r="3.2" fill="' + C.ink + '"/>' +
        '<ellipse cx="112" cy="90" rx="8.5" ry="6" fill="' + C.skin + '"/>',
      mouth: '<path d="M 94 130 Q 100 135 106 130" stroke="' + C.ink + '" stroke-width="2.4" stroke-linecap="round" fill="none"/>',
      cheeks: '',
      extras:
        spark(58, 58, 6, '#f5c842', 'hk-spark') +
        spark(142, 52, 5, '#f5c842', 'hk-spark') +
        spark(148, 92, 4, '#f5c842', 'hk-spark')
    },

    wink: {
      blink: false,
      brows: BROW('M 74 79 Q 87 73 101 78') + BROW('M 99 71 Q 113 63 126 70'),
      eyes:
        '<ellipse cx="88" cy="94" rx="8" ry="8.5" fill="#fff"/>' +
        '<circle cx="89" cy="95" r="3.5" fill="' + C.ink + '"/>' +
        '<circle cx="86.5" cy="92" r="1.4" fill="#fff"/>' +
        '<path d="M 105 96 Q 112 100 119 96" stroke="' + C.ink + '" stroke-width="2.8" stroke-linecap="round" fill="none"/>',
      mouth: '<path d="M 96 130 Q 102 135 110 129" stroke="' + C.ink + '" stroke-width="2.4" stroke-linecap="round" fill="none"/>',
      cheeks: '<circle cx="79" cy="104" r="6" fill="' + C.blush + '" opacity=".5"/>',
      extras: spark(123, 90, 4, C.gold, 'hk-spark')
    }
  };

  // ============================================================
  // 🧙 ساخت SVG چهره (تولید مشترک + ویژگی‌های هر حالت)
  // ============================================================
  const MOOD_LABELS = { normal:'آرام', happy:'شاد', thinking:'در حال فکر کردن', sad:'نگران', excited:'هیجان‌زده', surprised:'شگفت‌زده', sleepy:'خواب‌آلود', wise:'دانا', wink:'چشمک‌زن' };
  function buildFaceSVG(mood) {
    const f = MOOD_FEATURES[mood] || MOOD_FEATURES.normal;
    const id = uid();
    const skinGrad  = 'hkSkin' + id;
    const beardGrad = 'hkBeard' + id;
    const hatGrad   = 'hkHat' + id;
    const robeGrad  = 'hkRobe' + id;
    const goldGrad  = 'hkGold' + id;

    return [
      '<svg class="hk-character" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="چهرهٔ حکیم، ' + (MOOD_LABELS[mood] || MOOD_LABELS.normal) + '">',
      '<defs>',
        '<radialGradient id="' + skinGrad + '" cx="40%" cy="35%" r="70%">',
          '<stop offset="0%" stop-color="' + C.skinHi + '"/>',
          '<stop offset="65%" stop-color="' + C.skin + '"/>',
          '<stop offset="100%" stop-color="' + C.skinMid + '"/>',
        '</radialGradient>',
        '<linearGradient id="' + beardGrad + '" x1="0" y1="0" x2="0" y2="1">',
          '<stop offset="0%" stop-color="#ffffff"/>',
          '<stop offset="100%" stop-color="' + C.beard + '"/>',
        '</linearGradient>',
        '<linearGradient id="' + hatGrad + '" x1="0" y1="0" x2="0" y2="1">',
          '<stop offset="0%" stop-color="' + C.hat3 + '"/>',
          '<stop offset="100%" stop-color="' + C.hat + '"/>',
        '</linearGradient>',
        '<linearGradient id="' + robeGrad + '" x1="0" y1="0" x2="0" y2="1">',
          '<stop offset="0%" stop-color="' + C.robe + '"/>',
          '<stop offset="100%" stop-color="' + C.robe2 + '"/>',
        '</linearGradient>',
        '<radialGradient id="' + goldGrad + '" cx="35%" cy="30%" r="75%">',
          '<stop offset="0%" stop-color="#f9e3a4"/>',
          '<stop offset="55%" stop-color="' + C.gold + '"/>',
          '<stop offset="100%" stop-color="' + C.gold2 + '"/>',
        '</radialGradient>',
      '</defs>',

      '<g class="hk-body">',
        // سایه‌ی زمین
        '<ellipse cx="100" cy="193" rx="66" ry="9" fill="rgba(0,0,0,.28)"/>',

        // ردا (شانه‌ها)
        '<path d="M 32 200 L 36 150 Q 40 138 70 134 L 130 134 Q 160 138 164 150 L 168 200 Z" fill="url(#' + robeGrad + ')"/>',
        '<path d="M 42 156 Q 100 145 158 156" stroke="' + C.robe2 + '" stroke-width="3" fill="none" opacity=".55"/>',
        // لبهٔ ردای نیلی و نشان کتاب دانش، ساده و خوانا حتی در اندازهٔ کوچک
        '<path d="M 64 145 Q 73 169 100 185 Q 127 169 136 145" fill="none" stroke="' + C.gold + '" stroke-width="2" opacity=".72"/>',
        '<circle cx="100" cy="182" r="8" fill="' + C.gold2 + '" stroke="' + C.goldHi + '" stroke-width="1"/>',
        '<path d="M 95 180 Q 98 179 100 181 Q 102 179 105 180 L 105 185 Q 102 184 100 186 Q 98 184 95 185 Z" fill="#fff5d8"/>',

        // عصای چوبی با سر طلایی
        '<rect x="159" y="50" width="9" height="122" rx="4.5" fill="' + C.wood + '"/>',
        '<rect x="160.5" y="50" width="2.5" height="122" rx="1.2" fill="' + C.wood2 + '" opacity=".5"/>',
        '<rect x="162" y="52" width="1.6" height="118" rx="0.8" fill="' + C.woodHi + '" opacity=".6"/>',
        '<circle cx="163.5" cy="46" r="9.5" fill="url(#' + goldGrad + ')"/>',
        '<circle cx="161" cy="43.5" r="3" fill="#fff" opacity=".8"/>',
        spark(146, 40, 4.5, C.goldHi, 'hk-spark'),
        spark(180, 50, 3.5, C.goldHi, 'hk-spark'),
        spark(176, 30, 3, C.goldHi, 'hk-spark'),

        // گوش‌ها
        '<ellipse cx="66" cy="93" rx="7.5" ry="10.5" fill="' + C.skinMid + '"/>',
        '<ellipse cx="66" cy="94" rx="3" ry="5" fill="' + C.skinLo + '" opacity=".55"/>',
        '<ellipse cx="134" cy="93" rx="7.5" ry="10.5" fill="' + C.skinMid + '"/>',
        '<ellipse cx="134" cy="94" rx="3" ry="5" fill="' + C.skinLo + '" opacity=".55"/>',

        // صورت
        '<ellipse cx="100" cy="92" rx="35" ry="37" fill="url(#' + skinGrad + ')" stroke="#a86f42" stroke-opacity=".35" stroke-width="1"/>',
        '<ellipse cx="79" cy="106" rx="5" ry="3" fill="' + C.blush + '" opacity=".18"/>',
        '<ellipse cx="121" cy="106" rx="5" ry="3" fill="' + C.blush + '" opacity=".18"/>',
        '<path d="M 76 120 Q 100 130 124 120" stroke="' + C.skinLo + '" stroke-width="1.5" fill="none" opacity=".3"/>',

        // بینی
        '<ellipse cx="100" cy="105" rx="7.5" ry="9" fill="' + C.skinMid + '"/>',
        '<path d="M 96 112 Q 100 115 104 112" stroke="' + C.skinLo + '" stroke-width="1.6" fill="none" opacity=".7"/>',
        '<ellipse cx="102" cy="101" rx="2.4" ry="2.8" fill="#fff" opacity=".45"/>',

        // ریش سفید
        '<path d="M 66 108 C 62 138 74 162 100 168 C 126 162 138 138 134 108 C 126 120 114 124 100 124 C 86 124 74 120 66 108 Z" fill="url(#' + beardGrad + ')"/>',
        '<path d="M 84 138 Q 100 148 116 138" stroke="' + C.beard2 + '" stroke-width="1.6" fill="none"/>',
        '<path d="M 88 150 Q 100 158 112 150" stroke="' + C.beard2 + '" stroke-width="1.4" fill="none" opacity=".7"/>',
        '<path d="M 73 132 Q 75 149 85 155 M 127 132 Q 125 149 115 155" stroke="#d6c8b4" stroke-width="1.2" fill="none" stroke-linecap="round" opacity=".65"/>',
        '<path d="M 76 124 Q 86 130 94 126" stroke="' + C.beard2 + '" stroke-width="1.4" fill="none" opacity=".6"/>',
        '<path d="M 106 126 Q 114 130 124 124" stroke="' + C.beard2 + '" stroke-width="1.4" fill="none" opacity=".6"/>',

        // سبیل
        '<path d="M 74 120 Q 88 110 100 118 Q 112 110 126 120 Q 113 130 100 124 Q 87 130 74 120 Z" fill="' + C.beard + '" stroke="' + C.beard2 + '" stroke-width="1"/>',

        // اجزای وابسته به حالت
        f.cheeks,
        f.mouth,
        '<g' + (f.blink ? ' class="hk-eyes"' : '') + '>' + f.eyes + '</g>',
        f.brows,

        // کلاه جادوگر بنفش
        '<g class="hk-hat">',
          '<ellipse cx="100" cy="57" rx="54" ry="14" fill="' + C.hat2 + '"/>',
          '<ellipse cx="100" cy="55" rx="50" ry="11" fill="' + C.hat3 + '" opacity=".25"/>',
          '<path d="M 54 56 C 60 26 92 13 128 12 C 138 11.6 146 18 147 56 C 126 63 74 63 54 56 Z" fill="url(#' + hatGrad + ')"/>',
          '<path d="M 72 45 C 82 27 96 19 116 16" stroke="' + C.hat3 + '" stroke-width="2.5" fill="none" opacity=".4"/>',
          '<path d="M 58 58 Q 100 48 146 58" stroke="' + C.gold + '" stroke-width="9" fill="none" stroke-linecap="round"/>',
          '<path d="M 62 59 Q 100 51 142 59" stroke="' + C.gold2 + '" stroke-width="1.6" fill="none" opacity=".5"/>',
          '<circle cx="100" cy="54.5" r="3.5" fill="' + C.hat2 + '" stroke="' + C.goldHi + '" stroke-width="1"/>',
          '<circle cx="100" cy="54.5" r="1.1" fill="#fff4cc"/>',
          '<circle cx="128" cy="12" r="5" fill="url(#' + goldGrad + ')"/>',
          '<circle cx="126.5" cy="10.5" r="1.6" fill="#fff" opacity=".85"/>',
          spark(97, 32, 4.5, C.goldHi, 'hk-spark'),
        '</g>',

        // دست روی عصا و سرآستین طلایی، نشانهٔ همراهی و کنجکاوی حکیم
        '<path d="M 147 158 Q 154 151 161 153 L 165 163 Q 159 170 151 169 Z" fill="' + C.robe + '" stroke="' + C.gold2 + '" stroke-width="1.3"/>',
        '<ellipse cx="163" cy="154" rx="6" ry="7" fill="url(#' + skinGrad + ')" stroke="' + C.skinLo + '" stroke-width="1"/>',
        '<path d="M 160 153 Q 163 155 166 153 M 160 157 Q 163 159 166 157" fill="none" stroke="' + C.skinLo + '" stroke-width=".8" opacity=".65"/>',
        f.extras,
      '</g>',
      '</svg>'
    ].join('');
  }

  // ساخت همه‌ی چهره‌ها (هم نام جدید، هم alias قدیمی)
  const HAKIM_FACES = {};
  // سازگاری با API رشته‌ای قدیمی، با شناسهٔ تازه در هر دسترسی.
  MOODS.concat(Object.keys(MOOD_ALIASES)).forEach((m) => {
    Object.defineProperty(HAKIM_FACES, m, { enumerable: true, get: () => buildFaceSVG(resolveMood(m)) });
  });

  // ============================================================
  // 🎭 ایموجی → حالت
  // ============================================================
  const EMOJI_TO_MOOD = {
    '🧙‍♂️':'wise', '🧙':'wise', '👴':'wise', '✨':'wise', '📿':'wise', '👑':'wise',
    '🤩':'excited', '🎉':'excited', '🥳':'excited', '⭐':'excited', '⚡':'excited', '🔥':'excited', '🏆':'excited',
    '😎':'wink', '😉':'wink',
    '😊':'happy', '😄':'happy', '🤗':'happy', '💪':'happy',
    '🤔':'thinking', '📚':'thinking',
    '😅':'sad', '😢':'sad', '💔':'sad', '⏳':'sad',
    '😴':'sleepy', '💤':'sleepy',
    '❓':'surprised', '😲':'surprised', '👀':'surprised',
    '👂':'normal', '🙂':'normal', '😐':'normal'
  };

  // ============================================================
  // 💬 پیام‌ها
  // ============================================================
  const HAKIM_PHRASES = {
    intro: [
      'سلام {name} جان! من حکیمم، همراه تو در این سفر. هر وقت لازم باشه، راهنماییت می‌کنم.',
      '{name} عزیز، خوش آمدی. من حکیمم. با هم تاریخ رو زنده می‌کنیم.'
    ],
    correctFast: [
      'آفرین {name}! در {t} ثانیه جواب دادی. خیلی سریع بودی ⚡',
      'آفرین! چه سرعتی! انگار این سوال رو از قبل می‌دونستی.',
      '{t} ثانیه؟! عالیه {name}! داری خوب پیش می‌ری 🔥'
    ],
    correctMedium: [
      'آفرین {name}. درست گفتی.',
      'کارت درسته. خوب فکر کردی.',
      'درست بود. حالا مطمئن شدم که یادت مونده.'
    ],
    correctSlow: [
      'آفرین که با دقت فکر کردی {name}. تاریخ جای عجله نداره.',
      'کمی طول کشید ولی درست بود. عجله نکن، یاد می‌گیری.',
      'درست گفتی. حالا مطمئن‌ترم که یادت مونده.'
    ],
    wrong: [
      'اشکالی نداره {name}. همه اول اشتباه می‌کنن.',
      'نگران نباش. این اشتباه خودش یه درس بود.',
      'پاسخ درست رو که خوندی، یه قدم به جلو رفتی.'
    ],
    wrongFast: [
      'عجله کردی {name}! تاریخ جای شتاب نیست.',
      'سرعت خوبه ولی نه وقتی اشتباه می‌کنی. یه نفس بکش.'
    ],
    timeout: [
      'زمان تموم شد. تاریخ عجله نداره {name}. یه نفس عمیق بکش.',
      'اشکالی نداره. دفعه بعد سریع‌تر تصمیم بگیر.'
    ],
    recovery: [
      'آفرین {name}! بعد از اشتباه، محکم برگشتی 💪',
      'همینه! حالا که جبرانش کردی، قوی‌تر ادامه بده.'
    ],
    streak3: [
      'سه تا پشت سر هم! داری گرم می‌شی {name} 🔥',
      'سه تا! عالیه! ادامه بده!'
    ],
    streak5: [
      'پنج تا پشت سر هم! {name}، داری پیشرفت می‌کنی! 👑',
      '👑 بی‌نظیر! پنج پاسخ درست پشت سر هم! عالیه!'
    ],
    win: [
      'آفرین {name} جان! بردی! 🏆',
      'پیروزی از آنِ تو شد {name}! همیشه همین‌طور بدرخش ✨',
      'شیرین‌تر از این نمی‌شد {name}! بردی! 🎉'
    ],
    weakLesson: {
      18: 'می‌بینم که درس ۱۸ کمی اذیتت می‌کنه. قیام سیاه‌جامگان و حکومت‌های ایرانی مثل سامانیان.',
      19: 'درس ۱۹ رو کم‌کم از دست می‌دی {name}. سلجوقیان، وزیران کاردان مثل خواجه نظام‌الملک.',
      20: 'درس ۲۰ تلخه، می‌دونم. حمله مغول و تیمور. حواست به تفاوت چنگیز و هلاکو باشه.',
      21: 'درس ۲۱ امیدوارکننده‌ست {name}: بازسازی. خواجه نصیر و رشیدالدین اینجا نقش دارن.'
    },
    cityConquered: [
      '🏆 {city} فتح شد! یه قدم دیگه به وحدت ایران نزدیک شدیم.',
      '{city} از آنِ ما شد {name}! افتخار کن.'
    ],
    perfectCity: [
      '{city} رو بی‌نقص فتح کردی! حتی بدون یک اشتباه 🤩',
      '👑 {city} بدون خطا! این یعنی تسلط واقعی.'
    ],
    lowHearts: [
      '{name} جان، فقط {h} قلب داری. محتاط باش.',
      'مراقب باش! آخرین فرصت‌هاست.'
    ]
  };

  // ============================================================
  // 🧠 پروفایل (بدون تغییر نسبت به v2)
  // ============================================================
  function createProfile() {
    return {
      lesson: { 18:{c:0,w:0}, 19:{c:0,w:0}, 20:{c:0,w:0}, 21:{c:0,w:0} },
      consecutiveCorrect: 0, consecutiveWrong: 0,
      maxConsecutiveCorrect: 0, maxConsecutiveWrong: 0,
      recovered: 0, lastWasWrong: false,
      fastWins: 0, slowCorrects: 0,
      weakLessonWarned: {}, _shownRecovery: false
    };
  }

  // ============================================================
  // 🎨 CSS (تزریق خودکار + fallback)
  // ============================================================
  function injectStyles() {
    if (document.getElementById('hakim-core-styles')) return;
    const style = document.createElement('style');
    style.id = 'hakim-core-styles';
    style.textContent = [
      // ── پنل ──────────────────────────────────────────────
      '.hakim-panel,.hakim-panel *{box-sizing:border-box}',
      '.hakim-panel{',
        '--hk-gold:#e9b44c;--hk-gold2:#c9922f;--hk-ink:#2a1a0a;',
        '--hk-font:Vazirmatn,"Segoe UI",Tahoma,sans-serif;',
        'display:none;position:relative;max-width:760px;margin:0 auto 16px;',
        'padding:14px 16px;gap:14px;align-items:flex-start;',
        'border-radius:20px;border:1px solid var(--hk-border,rgba(233,180,76,.42));',
        'background:var(--hk-panel-bg,linear-gradient(135deg,#342541,#201929 65%,#291d17));',
        'box-shadow:0 12px 32px rgba(20,10,24,.32),inset 0 1px 0 rgba(255,255,255,.10);',
        'backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);',
        'overflow:hidden;font-family:var(--hk-font);direction:rtl;text-align:right;',
        'color:#f6edd8',
      '}',
      '.hakim-panel.active{display:flex;animation:hkPanelIn .5s cubic-bezier(.22,1,.36,1)}',
      '.hakim-panel.active.leaving{animation:hkPanelOut .3s ease forwards}',
      '.hakim-panel.speaking{box-shadow:0 10px 40px rgba(233,180,76,.28),inset 0 1px 0 rgba(255,255,255,.08)}',
      '.hakim-panel::before{content:"";position:absolute;top:0;right:-60px;width:260px;height:100%;',
        'background:radial-gradient(ellipse at right,var(--hk-wash,rgba(233,180,76,.12)),transparent 65%);pointer-events:none}',

      // ── آواتار ───────────────────────────────────────────
      '.hakim-avatar{position:relative;width:96px;height:96px;flex-shrink:0;border-radius:50%;',
        'background:radial-gradient(circle at 30% 28%,var(--hk-ring-light,#ffe9b0) 0%,var(--hk-ring,var(--hk-gold)) 42%,var(--hk-ring-deep,#8a5a1a) 100%);',
        'display:flex;align-items:center;justify-content:center;',
        'box-shadow:0 0 22px var(--hk-glow,rgba(233,180,76,.45)),inset 0 -4px 10px rgba(0,0,0,.35);',
        'transition:box-shadow .45s,transform .45s}',
      '.hakim-glow{position:absolute;inset:-7px;border-radius:50%;',
        'background:radial-gradient(circle,var(--hk-glow,rgba(233,180,76,.55)),transparent 70%);',
        'animation:hkGlow 5s ease-in-out infinite;pointer-events:none;z-index:0}',
      '.hakim-face{position:absolute;inset:4px;border-radius:50%;overflow:visible;z-index:1;',
        'display:flex;align-items:center;justify-content:center;',
        'background:radial-gradient(circle at 42% 30%,var(--hk-face-light,#2c2040) 0%,var(--hk-face-dark,#120a1e) 100%);',
        'box-shadow:inset 0 0 12px rgba(0,0,0,.75)}',
      '.hakim-face svg{width:100%;height:100%;display:block;overflow:visible}',
      '.hakim-face.face-change{animation:hkFaceChange .55s cubic-bezier(.34,1.56,.64,1)}',

      // هاله‌ی هر حالت
      '.hakim-panel[data-mood="wise"] .hakim-avatar{box-shadow:0 0 32px var(--hk-glow,rgba(245,200,66,.75)),inset 0 -4px 10px rgba(0,0,0,.35)}',
      '.hakim-panel[data-mood="excited"] .hakim-avatar{box-shadow:0 0 30px var(--hk-glow,rgba(255,150,60,.65)),inset 0 -4px 10px rgba(0,0,0,.35)}',
      '.hakim-panel[data-mood="happy"] .hakim-avatar{box-shadow:0 0 26px var(--hk-glow,rgba(255,200,90,.55)),inset 0 -4px 10px rgba(0,0,0,.35)}',
      '.hakim-panel[data-mood="sad"] .hakim-avatar{box-shadow:0 0 24px rgba(120,160,255,.55),inset 0 -4px 10px rgba(0,0,0,.35)}',
      '.hakim-panel[data-mood="surprised"] .hakim-avatar{box-shadow:0 0 26px rgba(120,220,255,.6),inset 0 -4px 10px rgba(0,0,0,.35)}',
      '.hakim-panel[data-mood="sleepy"] .hakim-avatar{box-shadow:0 0 20px rgba(150,150,255,.4),inset 0 -4px 10px rgba(0,0,0,.35)}',

      // ── حباب دیالوگ ─────────────────────────────────────
      '.hakim-bubble{position:relative;flex:1;min-width:0;',
        'background:var(--hk-bubble-bg,#3a2b37);border:1px solid var(--hk-bubble-border,rgba(233,180,76,.22));',
        'border-radius:16px 6px 16px 16px;padding:10px 14px 12px;',
        'box-shadow:inset 0 1px 0 rgba(255,255,255,.05)}',
      '.hakim-bubble::after{content:"";position:absolute;top:18px;right:-7px;width:12px;height:12px;',
        'background:inherit;border:1px solid;border-color:inherit;border-left:none;border-bottom:none;transform:rotate(45deg)}',
      '.hakim-name{display:inline-flex;align-items:center;gap:6px;font-size:.7rem;font-weight:800;',
        'color:var(--hk-label,#f5c842);letter-spacing:.4px;margin-bottom:6px;padding:2px 11px;border-radius:99px;',
        'background:var(--hk-label-bg,rgba(233,180,76,.10));border:1px solid var(--hk-bubble-border,rgba(233,180,76,.18))}',
      '.hakim-name .hakim-dot{width:7px;height:7px;border-radius:50%;background:#2ecc71;',
        'box-shadow:0 0 8px #2ecc71;animation:hkDot 1.8s infinite}',
      '.hakim-text{font-size:.95rem;color:var(--hk-text,#f6edd8);line-height:1.9;min-height:1.6em;font-weight:500;white-space:pre-wrap}',
      '.hakim-text.typing::after{content:"▍";color:var(--hk-label,#f5c842);animation:hkCursor .7s infinite;margin-right:2px}',

      // ── دسترس‌پذیری ─────────────────────────────────────
      '.hakim-sr-only,.sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;',
        'overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}',

      // ── تم‌ها ───────────────────────────────────────────
      'body[data-theme="dark"] .hakim-panel{background:linear-gradient(145deg,rgba(15,28,50,.92),rgba(5,12,24,.94));border-color:rgba(160,200,255,.25)}',
      'body[data-theme="dawn"] .hakim-panel{background:linear-gradient(145deg,rgba(55,21,61,.92),rgba(28,6,32,.94));border-color:rgba(255,157,108,.28)}',
      'body[data-theme="flag"] .hakim-panel{background:linear-gradient(145deg,rgba(13,38,24,.92),rgba(5,18,10,.94));border-color:rgba(46,204,113,.3)}',

      // رنگ‌های اجزا یک مجموعه‌اند؛ دم حباب دقیقاً هم‌رنگ خود حباب است.
      ':where(body[data-theme="dark"]) .hakim-panel{--hk-bubble-bg:#1b2b42;--hk-bubble-border:#506880;--hk-ring:#7fb5df;--hk-ring-light:#d7efff;--hk-ring-deep:#315878;--hk-face-light:#263d59;--hk-face-dark:#0b192a;--hk-glow:rgba(127,181,223,.5);--hk-label:#d5eaff}',
      ':where(body[data-theme="dawn"]) .hakim-panel{--hk-bubble-bg:#4a294f;--hk-bubble-border:#875473;--hk-ring:#e9a890;--hk-ring-light:#ffe4d9;--hk-ring-deep:#955268;--hk-face-light:#4d2849;--hk-face-dark:#211126;--hk-glow:rgba(233,168,144,.5);--hk-label:#ffe1c7}',
      ':where(body[data-theme="flag"]) .hakim-panel{--hk-bubble-bg:#203d30;--hk-bubble-border:#496c57;--hk-ring:#72c995;--hk-ring-light:#d7fbe5;--hk-ring-deep:#306b48;--hk-face-light:#244737;--hk-face-dark:#0b2117;--hk-glow:rgba(114,201,149,.5);--hk-label:#d1f9df}',
      // دنیاهای درسی از متغیرهای خود صفحه و تغییر زندهٔ روز/شب استفاده می‌کنند.
      // هر متغیر پیش‌فرض روشن دارد تا اگر صفحه‌ای (مثل مدرسهٔ علوم) یکی را تعریف نکرده باشد، متن تیره روی حباب تیره نیفتد.
      'body[data-world] .hakim-panel{--hk-panel-bg:var(--surface,#fff);--hk-border:var(--line,#d9e2ef);--hk-bubble-bg:var(--surface-soft,#f3f7fc);--hk-bubble-border:var(--line,#d9e2ef);--hk-text:var(--ink,#1f2a44);--hk-label:var(--ink,#1f2a44);--hk-label-bg:var(--surface,#fff);--hk-ring:var(--primary,#3b6fd8);--hk-ring-light:color-mix(in srgb,var(--primary,#3b6fd8) 35%,white);--hk-ring-deep:var(--hw-d2,#2c4f86);--hk-face-light:var(--hw-d2,#2c4f86);--hk-face-dark:var(--hw-d1,#142b52);--hk-glow:color-mix(in srgb,var(--primary,#3b6fd8) 45%,transparent);--hk-wash:color-mix(in srgb,var(--primary,#3b6fd8) 10%,transparent)}',
      '.snake-hakim-slot .hakim-panel{--hk-bubble-bg:#f2faf3;--hk-bubble-border:#b8dfc4;--hk-ring:#51bb80;--hk-ring-light:#d9f7dc;--hk-ring-deep:#277354;--hk-face-light:#285a4d;--hk-face-dark:#102d27;--hk-glow:rgba(52,199,89,.45);--hk-label-bg:#e4f5e8}',
      'body[data-theme="dark"] .snake-hakim-slot .hakim-panel{--hk-bubble-bg:#1d3b30;--hk-bubble-border:#568772;--hk-label-bg:#244b3b}',
      'body[data-theme="dark"] .snake-hakim-slot .hakim-text{color:#ecfdf5}',
      'body[data-theme="dark"] .snake-hakim-slot .hakim-name{color:#c9f4d7}',
      '.grid-hakim-slot .hakim-panel{--hk-bubble-bg:#f0f4ff;--hk-bubble-border:#c9d6f2;--hk-ring:#8296e7;--hk-ring-light:#e2e9ff;--hk-ring-deep:#485aa6;--hk-face-light:#303d70;--hk-face-dark:#141e3c;--hk-glow:rgba(100,122,219,.45);--hk-label-bg:#e5ebfb}',
      'body[data-theme="dark"] .grid-hakim-slot .hakim-panel{--hk-bubble-bg:#293851;--hk-bubble-border:#637594;--hk-label-bg:#334560}',
      '.hakim-slot .hakim-panel{--hk-bubble-bg:#1a3447;--hk-bubble-border:#426477;--hk-ring:#5cbcb1;--hk-ring-light:#d2f7ed;--hk-ring-deep:#286878;--hk-face-light:#24485a;--hk-face-dark:#0b2232;--hk-glow:rgba(92,188,177,.45);--hk-label-bg:#254453}',
      'body[data-theme="light"] .hakim-slot .hakim-panel{--hk-bubble-bg:#edf7f6;--hk-bubble-border:#b8d9d5;--hk-label-bg:#e2f2ef}',
      'body[data-theme="light"] .hakim-slot .hakim-text{color:#10283c}',
      // ── کاغذ رنگی (confetti) ────────────────────────────
      '.hakim-confetti{position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:5}',
      '.hakim-confetti i{position:absolute;top:-16px;display:block;',
        'animation-name:hkConfetti;animation-timing-function:ease-in;animation-fill-mode:forwards}',

      // ── گزارش ───────────────────────────────────────────
      '.hakim-report-line{font-size:.85rem;color:#f6edd8;line-height:1.9;padding:12px 14px;',
        'background:rgba(233,180,76,.07);border-radius:12px;border-right:3px solid #c9922f;',
        'margin-bottom:12px;text-align:right;font-weight:600}',
      '.hakim-lesson-grid{display:flex;flex-direction:column;gap:10px;margin-bottom:14px}',
      '.hakim-lesson-item{padding:10px 12px;background:rgba(0,0,0,.25);',
        'border:1px solid rgba(233,180,76,.15);border-radius:12px}',
      '.hl-name{font-size:.75rem;font-weight:800;color:#fff3b0;margin-bottom:6px;text-align:right}',
      '.hl-bar{height:10px;background:rgba(255,255,255,.06);border-radius:20px;overflow:hidden;margin-bottom:5px}',
      '.hl-fill{height:100%;border-radius:20px;transition:width .6s cubic-bezier(.4,0,.2,1);box-shadow:0 0 8px currentColor}',
      '.hl-stat{font-size:.68rem;font-weight:700;text-align:right}',
      '.hakim-report-sign{text-align:center;font-size:.7rem;color:#f5c842;font-weight:700;',
        'letter-spacing:1px;margin-top:16px;padding-top:12px;border-top:1px dashed rgba(233,180,76,.25)}',

      // ── موبایل ──────────────────────────────────────────
      '@media (max-width:420px){',
        '.hakim-avatar{width:80px;height:80px}',
        '.hakim-text{font-size:.88rem;min-height:1.6em}',
        '.hakim-panel{padding:12px;gap:11px}',
      '}',

      // ── keyframes ───────────────────────────────────────
      '@keyframes hkPanelIn{0%{opacity:0;transform:translateY(16px) scale(.96)}100%{opacity:1;transform:translateY(0) scale(1)}}',
      '@keyframes hkPanelOut{0%{opacity:1;transform:translateY(0) scale(1)}100%{opacity:0;transform:translateY(12px) scale(.97)}}',
      '@keyframes hkBreath{0%,100%{transform:translateY(0) scale(1)}50%{transform:translateY(-2.5px) scale(1.015)}}',
      '@keyframes hkBlink{0%,90%,100%{transform:scaleY(1)}93%,96%{transform:scaleY(.08)}}',
      '@keyframes hkHatWiggle{0%,100%{transform:rotate(0)}45%{transform:rotate(-2.6deg)}70%{transform:rotate(2.2deg)}}',
      '@keyframes hkTwinkle{0%,100%{transform:scale(.4) rotate(0);opacity:.25}50%{transform:scale(1.15) rotate(20deg);opacity:1}}',
      '@keyframes hkZzz{0%{transform:translate(0,0);opacity:0}20%{opacity:.9}100%{transform:translate(6px,-14px);opacity:0}}',
      '@keyframes hkTear{0%{transform:translateY(0);opacity:0}30%{opacity:.95}100%{transform:translateY(14px);opacity:0}}',
      '@keyframes hkSpeak{0%,100%{transform:scale(1) rotate(0)}30%{transform:scale(1.12) rotate(-6deg)}70%{transform:scale(1.06) rotate(5deg)}}',
      '@keyframes hkCheer{0%,100%{transform:scale(1) rotate(0)}30%{transform:translateY(-4px) scale(1.08) rotate(-5deg)}65%{transform:translateY(-2px) scale(1.05) rotate(4deg)}}',
      '@keyframes hkGlow{0%,100%{opacity:.4;transform:scale(1)}50%{opacity:.85;transform:scale(1.12)}}',
      '@keyframes hkFaceChange{0%{transform:scale(1) rotate(0)}35%{transform:scale(.82) rotate(-7deg)}70%{transform:scale(1.05) rotate(3deg)}100%{transform:scale(1) rotate(0)}}',
      '@keyframes hkDot{0%,100%{opacity:1}50%{opacity:.35}}',
      '@keyframes hkCursor{50%{opacity:0}}',
      '@keyframes hkConfetti{0%{transform:translateY(0) rotate(0);opacity:1}100%{transform:translateY(300px) rotate(540deg);opacity:.85}}',

      // انیمیشن‌های داخل SVG
      '.hk-body{transform-box:fill-box;transform-origin:50% 100%;animation:hkBreath 4.2s ease-in-out infinite}',
      '.hk-eyes{transform-box:fill-box;transform-origin:center;animation:hkBlink 4.8s infinite}',
      '.hk-hat{transform-box:fill-box;transform-origin:50% 96%;animation:hkHatWiggle 7s ease-in-out infinite}',
      '.hk-spark{transform-box:fill-box;transform-origin:center;animation:hkTwinkle 2.6s ease-in-out infinite}',
      '.hk-star{transform-box:fill-box;transform-origin:center;animation:hkTwinkle 1.9s ease-in-out infinite}',
      '.hk-zzz{animation:hkZzz 2.8s ease-out infinite}',
      '.hk-zzz:nth-of-type(2){animation-delay:.35s}',
      '.hk-zzz:nth-of-type(3){animation-delay:.7s}',
      '.hk-tear{transform-box:fill-box;animation:hkTear 2.4s ease-in infinite}',
      '.hakim-panel.speaking .hakim-avatar{animation:hkSpeak .7s cubic-bezier(.175,.885,.32,1.275)}',

      '.hakim-panel.speaking[data-mood="excited"] .hakim-avatar{animation:hkCheer .85s cubic-bezier(.2,.7,.3,1)}',

      // کاهش حرکت (دسترس‌پذیری)
      '@media (prefers-reduced-motion:reduce){',
        '.hakim-panel,.hakim-panel *,.hk-character,.hk-character *{animation:none !important;transition:none !important}',
      '}'
    ].join('');
    document.head.appendChild(style);
  }

  // ============================================================
  // 🧠 state
  // ============================================================
  const state = {
    panelEl: null, faceEl: null, textEl: null, srEl: null,
    typeTimer: null, hideTimer: null, hideAnimTimer: null, speakingTimer: null,
    name: 'دوست من', mood: 'normal',
    autoHideMs: 4200,
    initialized: false
  };

  // ============================================================
  // 🔍 پیدا کردن یا ساخت پنل
  // ============================================================
  function findExistingPanel(containerOption) {
    if (containerOption) {
      const container = typeof containerOption === 'string'
        ? document.querySelector(containerOption)
        : containerOption;
      if (container) {
        if (container.classList && container.classList.contains('hakim-panel')) return container;
        const inside = container.querySelector && container.querySelector('.hakim-panel');
        if (inside) return inside;
        return null; // کانتینر مشخص‌شده نباید پنل دیگری در صفحه را تصاحب کند.
      }
    }
    return document.querySelector('.hakim-panel') || document.getElementById('hakimPanel');
  }

  function buildPanelHTML() {
    // شناسه‌های قدیمی را فقط وقتی آزادند اضافه می‌کنیم؛ کلاس‌ها همواره وجود دارند.
    const idAttr = id => document.getElementById(id) ? '' : ' id="' + id + '"';
    return (
      '<div class="hakim-panel"' + idAttr('hakimPanel') + '>' +
        '<div class="hakim-avatar">' +
          '<div class="hakim-glow" aria-hidden="true"></div>' +
          '<div class="hakim-face"' + idAttr('hakimFace') + ' aria-hidden="true"></div>' +
        '</div>' +
        '<div class="hakim-bubble">' +
          '<div class="hakim-name"><span class="hakim-dot" aria-hidden="true"></span> حکیم، همراه تو</div>' +
          '<div class="hakim-text"' + idAttr('hakimCoreText') + ' aria-hidden="true"></div>' +
          '<div class="hakim-sr-only"' + idAttr('hakimSrText') + ' role="status" aria-live="polite"></div>' +
        '</div>' +
      '</div>'
    );
  }

  function bindPanelEls(panelEl) {
    state.panelEl = panelEl;
    state.faceEl = panelEl.querySelector('.hakim-face') || panelEl.querySelector('#hakimFace');
    state.textEl = panelEl.querySelector('.hakim-text') || panelEl.querySelector('#hakimText');
    state.srEl   = panelEl.querySelector('#hakimSrText') || panelEl.querySelector('.hakim-sr-only');
  }

  // ============================================================
  // 🎯 API اصلی
  // ============================================================
  function init(options) {
    options = options || {};
    injectStyles();
    if (options.font !== false) injectFont();
    if (options.name) setName(options.name);
    if (typeof options.autoHideMs === 'number') state.autoHideMs = options.autoHideMs;

    let panelEl = findExistingPanel(options.container);

    if (!panelEl && options.container) {
      const container = typeof options.container === 'string'
        ? document.querySelector(options.container)
        : options.container;
      if (container) {
        container.insertAdjacentHTML('beforeend', buildPanelHTML());
        panelEl = container.querySelector('.hakim-panel');
      }
    }

    if (!panelEl) {
      // نشانهٔ «مکمل» تا صفحه‌خوان پنل حکیم را ناحیه‌ای جدا از محتوای اصلی بشناسد
      const wrapper = document.createElement('aside');
      wrapper.setAttribute('aria-label', 'حکیم، همراه تو');
      wrapper.style.cssText = 'display:block;max-width:760px;margin:12px auto 0;padding:0 14px;';
      wrapper.innerHTML = buildPanelHTML();
      document.body.insertBefore(wrapper, document.body.firstChild);
      panelEl = wrapper.querySelector('.hakim-panel');
    }

    if (state.panelEl && state.panelEl !== panelEl) reset();
    bindPanelEls(panelEl);
    setMood('normal');
    state.initialized = true;
    return api;
  }

  function injectFont() {
    if (document.getElementById('hakim-font')) return;
    // فونت محلی از قبل بارگذاری شده است — نیازی به CDN نیست
    if (document.querySelector('link[href*="css/fonts.css"]')) return;
    try {
      // مسیر فونت محلی نسبت به جایگاه هسته یا صفحهٔ جاری
      let href = '';
      try {
        const s = document.currentScript && document.currentScript.src;
        if (s) href = new URL('css/fonts.css', s).href;
      } catch (e) {}
      if (!href) {
        const dirs = location.pathname.replace(/^\/|\/[^/]*$/g, '').split('/').filter(Boolean);
        href = '../'.repeat(dirs.length) + 'css/fonts.css';
      }
      const link = document.createElement('link');
      link.id = 'hakim-font';
      link.rel = 'stylesheet';
      link.href = href;
      document.head.appendChild(link);
    } catch (e) { /* آفلاین: فونت fallback استفاده می‌شود */ }
  }

  function setMood(mood) {
    if (!state.faceEl) return;
    const m = resolveMood(mood);
    if (state.faceEl.dataset.mood === m && state.faceEl.querySelector('svg')) return;
    state.mood = m;
    state.faceEl.dataset.mood = m;
    if (state.panelEl) state.panelEl.dataset.mood = m;
    state.faceEl.innerHTML = buildFaceSVG(m);
    state.faceEl.classList.remove('face-change');
    void state.faceEl.offsetWidth;
    state.faceEl.classList.add('face-change');
  }

  function renderFace(mood, element) {
    if (!element) return;
    const m = resolveMood(mood);
    // هر بار SVG تازه با شناسه‌های گرادیان یکتا ساخته می‌شود.
    // استفاده از رشته‌ی کش‌شده (HAKIM_FACES) شناسه‌های تکراری در سند
    // ایجاد می‌کرد؛ وقتی اولین نسخه داخل صفحه‌ی مخفی یا حذف‌شده بود،
    // برخی مرورگرهای موبایل ارجاع url(#id) را گم می‌کردند و چهره
    // بی‌رنگ/ناقص (یا نامرئی) رندر می‌شد.
    element.innerHTML = buildFaceSVG(m);
    element.classList.remove('face-change');
    void element.offsetWidth;
    element.classList.add('face-change');
  }

  function reducedMotion() {
    try { return !!(global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches); }
    catch (_) { return false; }
  }

  function clearSpeechTimers() {
    clearInterval(state.typeTimer); clearTimeout(state.hideTimer);
    clearTimeout(state.speakingTimer);
    state.typeTimer = state.hideTimer = state.speakingTimer = null;
  }

  function say(text, opts) {
    opts = typeof opts === 'string' ? { mood: opts } : (opts || {});
    if (!state.panelEl || !state.textEl) return;
    const msg = String(text || '');
    if (!msg) return;

    let mood = opts.mood;
    if (!mood && opts.emoji) mood = EMOJI_TO_MOOD[opts.emoji];
    if (mood) setMood(mood);
    clearSpeechTimers();
    if (state.hideAnimTimer) { clearTimeout(state.hideAnimTimer); state.hideAnimTimer = null; }
    const panel = state.panelEl, textEl = state.textEl, srEl = state.srEl;
    panel.classList.remove('leaving');
    panel.classList.add('active', 'speaking');
    textEl.textContent = '';
    textEl.classList.remove('typing');
    // متن کامل فقط یک بار برای صفحه‌خوان اعلام می‌شود، نه حرف‌به‌حرف.
    if (srEl) srEl.textContent = msg;

    let chars;
    try { chars = typeof Intl !== 'undefined' && Intl.Segmenter ? Array.from(new Intl.Segmenter('fa', {granularity:'grapheme'}).segment(msg), part => part.segment) : Array.from(msg); }
    catch (_) { chars = Array.from(msg); }
    const speed = typeof opts.speed === 'number' && Number.isFinite(opts.speed) ? Math.max(0, Math.min(1000, opts.speed)) : 22;
    const instant = speed === 0 || reducedMotion();
    if (instant) textEl.textContent = msg;
    else {
      textEl.classList.add('typing');
      let i = 0;
      state.typeTimer = setInterval(() => {
        textEl.textContent += chars[i++];
        if (i >= chars.length) {
          clearInterval(state.typeTimer); state.typeTimer = null;
          textEl.classList.remove('typing');
        }
      }, speed);
    }
    state.speakingTimer = setTimeout(() => { panel.classList.remove('speaking'); state.speakingTimer = null; }, instant ? 0 : 700);
    const autoHide = opts.autoHide !== false && !opts.permanent;
    if (autoHide) {
      const total = chars.length * speed + state.autoHideMs;
      state.hideTimer = setTimeout(() => hide(), Math.max(0, total));
    }
  }

  function sayRandom(category, vars, opts) {
    const arr = HAKIM_PHRASES[category];
    if (!arr) return;
    const msg = fillTemplate(pickPhrase(arr), vars || { name: state.name });
    say(msg, opts);
  }

  function show() {
    if (!state.panelEl) return;
    if (state.hideAnimTimer) { clearTimeout(state.hideAnimTimer); state.hideAnimTimer = null; }
    clearTimeout(state.hideTimer); state.hideTimer = null;
    state.panelEl.classList.remove('leaving');
    state.panelEl.classList.add('active');
  }

  function hide() {
    if (!state.panelEl) return;
    const el = state.panelEl;
    clearSpeechTimers();
    if (state.textEl) state.textEl.classList.remove('typing');
    el.classList.remove('speaking');
    if (el.classList.contains('leaving')) return;
    el.classList.add('leaving');
    state.hideAnimTimer = setTimeout(() => {
      el.classList.remove('active', 'leaving');
      state.hideAnimTimer = null;
      if (state.panelEl === el) setMood('normal');
    }, reducedMotion() ? 0 : 300);
  }

  function reset() {
    clearSpeechTimers();
    clearTimeout(confettiTimer); confettiTimer = null;
    if (confettiLayer) { confettiLayer.remove(); confettiLayer = null; }
    if (state.textEl) state.textEl.classList.remove('typing');
    if (state.hideAnimTimer) { clearTimeout(state.hideAnimTimer); state.hideAnimTimer = null; }
    if (state.textEl) state.textEl.textContent = '';
    if (state.srEl) state.srEl.textContent = '';
    if (state.panelEl) state.panelEl.classList.remove('active', 'speaking', 'leaving');
    setMood('normal');
  }

  function setName(name) {
    var n = String(name || '').trim();
    var HS = global.HakimStudent;
    if (HS && (!n || HS.isPlaceholder(n))) n = HS.get() || n;
    state.name = n || 'دوست من';
  }
  function getName() { return state.name; }
  function isReady() { return state.initialized; }

  // ============================================================
  // 📊 track / react
  // ============================================================
  function track(profile, correct, timeUsed, lesson) {
    if (!profile || !profile.lesson) return;
    const p = profile;
    if (lesson && p.lesson[lesson]) {
      if (correct) p.lesson[lesson].c++; else p.lesson[lesson].w++;
    }
    if (correct) {
      p.consecutiveCorrect++;
      p.consecutiveWrong = 0;
      if (p.consecutiveCorrect > p.maxConsecutiveCorrect) p.maxConsecutiveCorrect = p.consecutiveCorrect;
      if (p.lastWasWrong) { p.recovered++; p.lastWasWrong = false; }
      if (timeUsed <= 5) p.fastWins++;
      if (timeUsed >= 10) p.slowCorrects++;
    } else {
      p.consecutiveWrong++;
      p.consecutiveCorrect = 0;
      if (p.consecutiveWrong > p.maxConsecutiveWrong) p.maxConsecutiveWrong = p.consecutiveWrong;
      p.lastWasWrong = true;
    }
  }

  function react(profile, correct, timeUsed, lesson, wasTimeout) {
    // 🎉 کاغذ رنگی برای برد: Hakim.react('win')
    if (profile === 'win') { celebrate('win'); return; }
    if (!profile) return;

    const p = profile;
    const name = state.name;

    if (correct) {
      if (p.consecutiveCorrect === 3) sayRandom('streak3', { name }, { emoji: '🤩' });
      else if (p.consecutiveCorrect === 5) { sayRandom('streak5', { name }, { emoji: '👑' }); burstConfetti(state.panelEl); }
      else if (p.recovered > 0 && p.recovered <= 2 && !p._shownRecovery) {
        sayRandom('recovery', { name }, { emoji: '💪' });
        p._shownRecovery = true;
      }
      else if (timeUsed <= 5) sayRandom('correctFast', { name, t: toEnglishNum(timeUsed) }, { emoji: '😎' });
      else if (timeUsed >= 10) sayRandom('correctSlow', { name }, { emoji: '🤔' });
      else sayRandom('correctMedium', { name }, { emoji: '😊' });
    } else {
      if (wasTimeout) sayRandom('timeout', { name }, { emoji: '⏳' });
      else if (timeUsed <= 4) sayRandom('wrongFast', { name }, { emoji: '😅' });
      else sayRandom('wrong', { name }, { emoji: '🤔' });

      if (lesson && p.lesson[lesson] && p.lesson[lesson].w >= 2 && !p.weakLessonWarned[lesson]) {
        p.weakLessonWarned[lesson] = true;
        const hint = HAKIM_PHRASES.weakLesson[lesson];
        if (hint) setTimeout(() => say(fillTemplate(hint, { name }), { emoji: '📚' }), 3200);
      }
    }
  }

  function onCityConquered(cityName, isPerfect) {
    const name = state.name;
    if (isPerfect) {
      burstConfetti(state.panelEl);
      sayRandom('perfectCity', { city: cityName, name }, { emoji: '👑' });
    } else {
      sayRandom('cityConquered', { city: cityName, name }, { emoji: '🏆' });
    }
  }

  function onLowHearts(hearts) {
    sayRandom('lowHearts', { name: state.name, h: toEnglishNum(hearts) }, { emoji: '💔' });
  }

  // ============================================================
  // 🎉 جشن / کاغذ رنگی
  // ============================================================
  let confettiTimer = null, confettiLayer = null;
  function burstConfetti(panelEl) {
    if (!panelEl) return;
    try {
      if (global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    } catch (_) {}
    let layer = panelEl.querySelector('.hakim-confetti');
    if (!layer) {
      layer = document.createElement('div');
      layer.className = 'hakim-confetti';
      layer.setAttribute('aria-hidden', 'true');
      panelEl.appendChild(layer);
    }
    clearTimeout(confettiTimer);
    if (confettiLayer && confettiLayer !== layer) confettiLayer.remove();
    confettiLayer = layer;
    layer.replaceChildren();
    const colors = ['#f5c842', '#e74c3c', '#2ecc71', '#3498db', '#9b59b6', '#e67e22', '#ff7eb9', '#7ef0ff'];
    for (let i = 0; i < 26; i++) {
      const p = document.createElement('i');
      const c = colors[i % colors.length];
      p.style.cssText =
        'left:' + (Math.random() * 100).toFixed(1) + '%;' +
        'background:' + c + ';' +
        'width:' + (6 + Math.random() * 5).toFixed(1) + 'px;' +
        'height:' + (8 + Math.random() * 6).toFixed(1) + 'px;' +
        'animation-duration:' + (1.6 + Math.random() * 1.4).toFixed(2) + 's;' +
        'animation-delay:' + (Math.random() * 0.35).toFixed(2) + 's;' +
        'border-radius:' + (Math.random() > 0.5 ? '2px' : '50%');
      layer.appendChild(p);
    }
    confettiTimer = setTimeout(() => { if (layer.parentNode) layer.parentNode.removeChild(layer); confettiTimer = null; confettiLayer = null; }, 3600);
  }

  function celebrate(type) {
    burstConfetti(state.panelEl);
    const name = state.name;
    const phrase = type === 'city'
      ? pickPhrase(HAKIM_PHRASES.cityConquered)
      : pickPhrase(HAKIM_PHRASES.win);
    say(fillTemplate(phrase, { name }), { emoji: '🎉', permanent: true });
  }

  // ============================================================
  // 📜 گزارش (بدون تغییر نسبت به v2)
  // ============================================================
  function buildReport(profile, options) {
    if (!profile || !profile.lesson) return '';
    options = options || {};
    const p = profile;
    const name = escapeHtml(state.name);
    const lessonNames = { 18:'قیام و حکومت‌های ایرانی', 19:'سلجوقیان و وزیران کاردان', 20:'حمله مغول و تیمور', 21:'بازسازی ایران' };
    let html = '';
    const totalWrong = [18,19,20,21].reduce((a, l) => a + p.lesson[l].w, 0);
    let personality;
    if (p.fastWins >= 4 && totalWrong <= 3) personality = name + ' جان، تو یه تاریخ‌دان سریع و دقیقی.';
    else if (p.slowCorrects >= 3) personality = name + ' جان، تو با دقت فکر می‌کنی.';
    else if (p.recovered >= 3) personality = name + ' جان، شکست‌ها تو رو متوقف نمی‌کنن.';
    else if (p.maxConsecutiveCorrect >= 5) personality = name + ' جان، وقتی شروع می‌کنی، پشت سر هم درست جواب می‌دی.';
    else personality = name + ' جان، تو یه تاریخ‌آموز کنجکاوی.';
    html += '<div class="hakim-report-line">' + personality + '</div>';

    if (options.commander) {
      const cmd = options.commander;
      html += '<div class="hakim-report-line" style="background:rgba(155,89,182,0.08);border-right-color:#9b59b6;">' +
        escapeHtml(cmd.icon || '') + ' <strong>سردارت:</strong> ' + escapeHtml(cmd.name) + ' (' + escapeHtml(cmd.title || '') + ') — ' + escapeHtml(cmd.desc || '') +
      '</div>';
    }

    html += '<div class="hakim-lesson-grid">';
    const lessonStats = [];
    for (const lesson of [18,19,20,21]) {
      const l = p.lesson[lesson];
      const total = l.c + l.w;
      if (total === 0) continue;
      const pct = Math.round((l.c / total) * 100);
      let grade, color;
      if (pct >= 80) { grade = 'عالی'; color = '#2ecc71'; }
      else if (pct >= 60) { grade = 'خوب'; color = '#3498db'; }
      else if (pct >= 40) { grade = 'قابل قبول'; color = '#e67e22'; }
      else { grade = 'نیاز به مرور'; color = '#e74c3c'; }
      lessonStats.push({ lesson, pct });
      html += '<div class="hakim-lesson-item"><div class="hl-name">درس ' + toEnglishNum(lesson) + ': ' + lessonNames[lesson] +
        '</div><div class="hl-bar"><div class="hl-fill" style="width:' + pct + '%;background:' + color + '"></div></div>' +
        '<div class="hl-stat" style="color:' + color + '">' + grade + ' — ' + toEnglishNum(l.c) + ' از ' + toEnglishNum(total) +
        '</div></div>';
    }
    html += '</div>';

    const weakest = lessonStats.slice().sort((a, b) => a.pct - b.pct)[0];
    if (weakest && weakest.pct < 60) {
      html += '<div class="hakim-report-line" style="background:rgba(233,180,76,0.10);border-right-color:#f5c842;">📌 پیشنهاد من: یه بار دیگه درس ' +
        toEnglishNum(weakest.lesson) + ' رو مرور کن.</div>';
    } else if (lessonStats.length > 0) {
      html += '<div class="hakim-report-line" style="background:rgba(46,204,113,0.10);border-right-color:#2ecc71;">🌟 همه‌ی درس‌ها رو خوب بلدی ' + name + '.</div>';
    }
    html += '<div class="hakim-report-sign">✦ حکیم، همراه تو در این سفر</div>';
    return html;
  }

  // ============================================================
  // 🌟 میان‌بُرها (نام جدید + alias قدیمی) + moods
  // ============================================================
  const shortcuts = {};
  MOODS.forEach((m) => { shortcuts[m] = () => setMood(m); });
  Object.keys(MOOD_ALIASES).forEach((a) => { shortcuts[a] = () => setMood(a); });

  const moodsObj = {};
  MOODS.forEach((m) => { moodsObj[m] = shortcuts[m]; });
  Object.keys(MOOD_ALIASES).forEach((a) => { moodsObj[a] = shortcuts[a]; });

  // ============================================================
  // 🎁 API نهایی
  // ============================================================
  const api = Object.assign({
    init, setMood, renderFace,
    say, sayRandom,
    show, hide, reset,
    setName, getName, isReady,
    track, react, onCityConquered, onLowHearts,
    buildReport, createProfile,
    celebrate, burstConfetti,
    saveSession, saveAnswer, flushTelemetry, getLocalProgress,
    FACES: HAKIM_FACES,
    PHRASES: HAKIM_PHRASES,
    EMOJI_TO_MOOD,
    MOODS,
    MOOD_ALIASES,
    utils: { fillTemplate, pickPhrase, toEnglishNum, getLessonFromQ },
    VERSION: '3.2.0'
  }, shortcuts, { moods: moodsObj });

  global.Hakim = api;

  // ═══════════════════════════════════════════════════════════
  //  📊 ثبت نتیجه بازی در Google Sheets (پنل معلم) + صف آفلاین
  // ═══════════════════════════════════════════════════════════
  var HAKIM_API_URL = 'https://script.google.com/macros/s/AKfycbztmPYCnyvlIpAlwC68yp6mLbUHbGKy6TA0875h_RK3CIN9h1lG5Uk_vrG28P1LbYgE/exec';
  var OUTBOX_KEY = 'hakim_telemetry_outbox_v1';
  var LOCAL_PROGRESS_KEY = 'hakim_local_progress_v1';

  function detectDevice(){
    var ua = navigator.userAgent || '';
    if (/mobile|android|iphone/i.test(ua)) return 'موبایل';
    if (/ipad|tablet/i.test(ua)) return 'تبلت';
    return 'دسکتاپ';
  }

  function readStorageJson(key){
    try {
      var raw = localStorage.getItem(key);
      var parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) { return []; }
  }

  function writeStorageJson(key, list, maxItems){
    try {
      var trimmed = list.length > maxItems ? list.slice(list.length - maxItems) : list;
      localStorage.setItem(key, JSON.stringify(trimmed));
    } catch (_) {}
  }

  function enqueueTelemetry(payload){
    var queue = readStorageJson(OUTBOX_KEY);
    queue.push(payload);
    writeStorageJson(OUTBOX_KEY, queue, 150);
  }

  function recordLocalSession(payload){
    var list = readStorageJson(LOCAL_PROGRESS_KEY);
    list.push({
      game_id: payload.game_id,
      experiment_id: payload.experiment_id || '',
      student_name: payload.student_name,
      score: payload.score,
      stars: payload.stars,
      completed: payload.completed,
      duration: payload.duration,
      finished_at: payload.finished_at
    });
    writeStorageJson(LOCAL_PROGRESS_KEY, list, 100);
  }

  function getLocalProgress(gameId){
    var list = readStorageJson(LOCAL_PROGRESS_KEY);
    return gameId ? list.filter(function(item){ return item && item.game_id === gameId; }) : list;
  }

  function sendTelemetryPayload(payload){
    if (typeof fetch !== 'function' || (typeof navigator !== 'undefined' && navigator.onLine === false)) {
      enqueueTelemetry(payload);
      return Promise.resolve({ ok: false, queued: true });
    }
    return fetch(HAKIM_API_URL, {
      method: 'POST',
      body: JSON.stringify(payload),
      headers: { 'Content-Type': 'text/plain;charset=utf-8' }
    }).then(function(r){
      return r && typeof r.json === 'function' ? r.json().catch(function(){ return { ok: true }; }) : { ok: true };
    }).catch(function(){
      enqueueTelemetry(payload);
      return { ok: false, queued: true };
    });
  }

  function flushTelemetry(){
    var queue = readStorageJson(OUTBOX_KEY);
    if (!queue.length || typeof fetch !== 'function' || (typeof navigator !== 'undefined' && navigator.onLine === false)) return Promise.resolve({ flushed: 0 });
    writeStorageJson(OUTBOX_KEY, [], 150);
    var sent = 0;
    return queue.reduce(function(chain, item){
      return chain.then(function(){
        return fetch(HAKIM_API_URL, {
          method: 'POST',
          body: JSON.stringify(item),
          headers: { 'Content-Type': 'text/plain;charset=utf-8' }
        }).then(function(){ sent++; }).catch(function(){ enqueueTelemetry(item); });
      });
    }, Promise.resolve()).then(function(){ return { flushed: sent }; });
  }

  if (global && typeof global.addEventListener === 'function') {
    global.addEventListener('online', function(){ flushTelemetry(); });
  }

  /* نام ثبت‌شدهٔ دانش‌آموز (HakimStudent) جایگزین نام‌های خالی یا پیش‌فرض مثل «سالک» و «بازیکن» می‌شود */
  function resolveStudentName(n){
    var HS = global && global.HakimStudent;
    if (HS && typeof HS.resolve === 'function') return HS.resolve(n, state.name);
    return n || state.name || 'دانش‌آموز';
  }

  function saveSession(data){
    data = data || {};
    var detailsVal = data.details;
    if (detailsVal && typeof detailsVal === 'object') {
      try { detailsVal = JSON.stringify(detailsVal); } catch (_) { detailsVal = ''; }
    }
    var payload = {
      action: 'session',
      student_name: resolveStudentName(data.student_name),
      student_class: data.student_class || '',
      student_school: data.student_school || '',
      game_id: data.game_id || 'unknown',
      experiment_id: data.experiment_id || '',
      duration: Math.round(data.duration || 0),
      device: detectDevice(),
      score: Math.round(data.score || 0),
      stars: Math.round(data.stars || 0),
      completed: !!data.completed,
      attempts: data.attempts || 1,
      details: detailsVal || '',
      started_at: data.started_at || new Date().toISOString(),
      finished_at: new Date().toISOString()
    };
    recordLocalSession(payload);
    return sendTelemetryPayload(payload);
  }

  // ═══════════════════════════════════════════════════════════
  //  🧠 بانک مرور هوشمند — پاسخ‌های نادرست همهٔ بازی‌ها روی همین دستگاه
  //  (کلید hakim_review_v1؛ صفحهٔ morur.html هر روز ۵ دقیقه آن‌ها را با جعبهٔ لایتنر مرور می‌کند)
  // ═══════════════════════════════════════════════════════════
  var REVIEW_KEY = 'hakim_review_v1';
  function reviewText(v, max){ v = String(v == null ? '' : v).replace(/\s+/g, ' ').trim(); return v.length > max ? '' : v; }
  function recordReview(p){
    try {
      if (!p || !p.game_id || p.game_id === 'hakim-morur' || p.game_id === 'unknown') return;
      var q = reviewText(p.question_text, 300), a = reviewText(p.correct_answer, 160);
      if (q.length < 4 || !a || a === '—' || a === '-') return;
      if (String(p.student_answer || '').length > 200) return; // نوشتهٔ بلند (انشا) کارت مرور نمی‌شود
      var list = readStorageJson(REVIEW_KEY);
      var k = p.game_id + '|' + (p.question_id || q.slice(0, 80));
      var hit = null;
      for (var i = 0; i < list.length; i++) if (list[i] && list[i].k === k) { hit = list[i]; break; }
      if (p.is_correct) return;
      var day = new Date().toISOString().slice(0, 10);
      if (hit) {
        hit.miss = (hit.miss || 1) + 1; hit.box = 0; hit.due = day; hit.at = new Date().toISOString();
        hit.w = reviewText(p.student_answer, 160) || hit.w; hit.q = q; hit.a = a;
        list.splice(list.indexOf(hit), 1); list.push(hit);
      } else {
        list.push({ k: k, g: p.game_id, st: reviewText(p.stage, 120), q: q, a: a, w: reviewText(p.student_answer, 160), d: reviewText(p.diagnostic, 60), miss: 1, box: 0, due: day, at: new Date().toISOString() });
      }
      writeStorageJson(REVIEW_KEY, list, 160);
    } catch (_) {}
  }

  function saveAnswer(data){
    data = data || {};
    var payload = {
      action: 'answer',
      student_name: resolveStudentName(data.student_name),
      game_id: data.game_id || 'unknown',
      experiment_id: data.experiment_id || '',
      question_id: data.question_id || (data.question_num != null ? String(data.question_num) : ''),
      question_text: data.question_text || '',
      student_answer: data.student_answer != null ? String(data.student_answer) : '',
      correct_answer: data.correct_answer != null ? String(data.correct_answer) : '',
      is_correct: !!data.is_correct,
      time_taken: Math.round(data.time_taken || 0)
    };
    if (data.stage) payload.stage = String(data.stage);
    if (data.attempts != null) payload.attempts = Number(data.attempts) || 1;
    if (data.diagnostic) payload.diagnostic = String(data.diagnostic);
    recordReview(payload);
    return sendTelemetryPayload(payload);
  }

  // ═══════════════════════════════════════════════════════════
  //  🪪 HakimStudent — نام دانش‌آموز، یک بار برای کل سایت
  //  • در همهٔ صفحه‌های بازی (games/*) تا نام ثبت نشود، پنجرهٔ
  //    «اسمت چیه؟» جلوی بازی را می‌گیرد (بدون گزینهٔ مهمان).
  //  • نام در localStorage['hakimestan_student_name'] می‌ماند؛ همان
  //    کلیدی که گفت‌وگوی لابی هم می‌خواند.
  //  • خانه‌های نام خود بازی‌ها پیش‌پر و همگام می‌شوند و ویرایش آن‌ها
  //    نام سراسری را هم عوض می‌کند. HakimStudent.edit() تغییر نام است.
  // ═══════════════════════════════════════════════════════════
  var STUDENT_KEY = 'hakimestan_student_name';
  var STUDENT_LEGACY_KEY = 'studentName';
  var STUDENT_EVENT = 'hakim:student-name';
  var NAME_INPUT_SELECTOR = '#nameInput,#studentNameInput,#gameStudentName,#profNameInput,#nameInp,#myName,#studentName,#nameIn,#playerName,#f-name,#studentIdentity,[data-hakim-student-name]';
  /* نام‌های پیش‌فرض قدیمی بازی‌ها؛ این‌ها هیچ‌وقت «نام دانش‌آموز» حساب نمی‌شوند */
  var NAME_PLACEHOLDERS = ['دوست من', 'دانش آموز', 'دانشآموز', 'بازیکن', 'سالک', 'مهمان', 'دانش آموز حکیم', 'دانشآموز حکیم',
    'دانش آموز عزیز', 'دانش آموز دانا', 'دانشآموز دانا', 'دانشآموز عزیز', 'دانش آموز گرامی', 'دانشآموز گرامی', 'قهرمان زمان', 'کاوشگر مهمان',
    'معمار جوان', 'تحلیل گر جوان', 'تحلیلگر جوان', 'ایران گرد جوان', 'ایرانگرد جوان', 'ادیب جوان', 'ناشناس', 'کاربر'];

  function studentStore() { try { return global.localStorage || null; } catch (e) { return null; } }
  function normalizeStudentName(v) {
    return String(v == null ? '' : v).replace(/[<>{}\u0000-\u001f\u007f]/g, '').replace(/\s+/g, ' ').trim().slice(0, 40);
  }
  function placeholderKey(v) {
    return normalizeStudentName(v).replace(/[\u064B-\u0652\u0670]/g, '').replace(/\u200c/g, '').replace(/ي/g, 'ی').replace(/ك/g, 'ک');
  }
  function isPlaceholderName(v) {
    var k = placeholderKey(v);
    if (!k) return true;
    for (var i = 0; i < NAME_PLACEHOLDERS.length; i++) {
      if (k === NAME_PLACEHOLDERS[i].replace(/\u200c/g, '')) return true;
    }
    return false;
  }
  function validateStudentName(v) {
    var n = normalizeStudentName(v);
    if (!n) return { ok: false, name: n, message: 'برای شروع، اسمت را بنویس.' };
    if (n.replace(/\s/g, '').length < 2) return { ok: false, name: n, message: 'اسم باید دست‌کم دو حرف داشته باشد.' };
    /* حروف فارسی/عربی/لاتین؛ ارقام (۰-۹، ٠-٩) و علائم و اِعراب حرف حساب نمی‌شوند */
    var letters = n.match(/[A-Za-z\u0621-\u063A\u0641-\u064A\u066E-\u066F\u0671-\u06D3\u06D5\u06EE-\u06EF\u06FA-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/g) || [];
    if (letters.length < 2) return { ok: false, name: n, message: 'اسم باید با حروف نوشته شود، نه فقط عدد یا علامت.' };
    if (isPlaceholderName(n)) return { ok: false, name: n, message: 'لطفاً اسم خودت را بنویس.' };
    return { ok: true, name: n, message: '' };
  }
  function getStudentName() {
    var s = studentStore();
    if (!s) return memoryStudentName;
    var keys = [STUDENT_KEY, STUDENT_LEGACY_KEY];
    for (var i = 0; i < keys.length; i++) {
      var raw = '';
      try { raw = s.getItem(keys[i]) || ''; } catch (e) { raw = ''; }
      var r = validateStudentName(raw);
      if (r.ok) return r.name;
    }
    return memoryStudentName;
  }
  var memoryStudentName = '';
  function hasStudentName() { return !!getStudentName(); }

  function emitStudentName(name, source) {
    var detail = { name: name, source: source || 'api' };
    try {
      var ev = typeof CustomEvent === 'function'
        ? new CustomEvent(STUDENT_EVENT, { detail: detail })
        : (function () { var e = document.createEvent('CustomEvent'); e.initCustomEvent(STUDENT_EVENT, false, false, detail); return e; })();
      global.dispatchEvent(ev);
    } catch (e) { /* رویداد اختیاری است */ }
  }

  function setStudentName(v, opts) {
    opts = opts || {};
    var r = validateStudentName(v);
    if (!r.ok) return false;
    var prev = getStudentName();
    memoryStudentName = r.name;
    var s = studentStore();
    if (s) { try { s.setItem(STUDENT_KEY, r.name); } catch (e) { /* حالت خصوصی */ } }
    state.name = r.name;
    if (r.name !== prev || opts.force) {
      syncNameInputs(true, opts.sourceEl || null);
      /* رویداد پس از پایان رویداد جاری فرستاده می‌شود تا بازی‌ها وسط submit/change خودشان دوباره رسم نشوند */
      var src = opts.source || 'api', nm = r.name;
      if (opts.sync) emitStudentName(nm, src);
      else setTimeout(function () { if (getStudentName() === nm) emitStudentName(nm, src); }, 0);
    }
    return true;
  }

  /* نام مناسب برای ثبت نتیجه: نام واقعیِ داده‌شده ← نام ثبت‌شدهٔ سایت ← نام حکیم ← «دانش‌آموز» */
  function resolveStudentNameValue(given, fallback) {
    var g = normalizeStudentName(given);
    if (g && !isPlaceholderName(g)) return g;
    var stored = getStudentName();
    if (stored) return stored;
    var f = normalizeStudentName(fallback);
    if (f && !isPlaceholderName(f)) return f;
    return g || 'دانش‌آموز';
  }

  function isGamePage() {
    if (typeof document === 'undefined' || !global.location) return false;
    var meta = document.querySelector && document.querySelector('meta[name="hakim-name-gate"]');
    var mode = meta ? String(meta.getAttribute('content') || '').toLowerCase() : '';
    if (mode === 'off') return false;
    if (mode === 'on') return true;
    var path = '';
    try { path = decodeURIComponent(String(global.location.pathname || '')); } catch (e) { path = String(global.location.pathname || ''); }
    return /\/games\//i.test(path) && !/teacher/i.test(path);
  }

  /* ── همگام‌سازی خانه‌های نامِ خود بازی‌ها ── */
  function nameInputs() {
    if (typeof document === 'undefined' || !document.querySelectorAll) return [];
    var list = document.querySelectorAll(NAME_INPUT_SELECTOR);
    var out = [];
    for (var i = 0; i < list.length; i++) {
      var el = list[i];
      if (el.tagName !== 'INPUT' || el.closest('#hk-name-gate')) continue;
      out.push(el);
    }
    return out;
  }
  /* خانه‌هایی که خودِ دانش‌آموز در آن‌ها تایپ کرده؛ همگام‌سازی خودکار روی آن‌ها نمی‌نویسد */
  var typedInputs = typeof WeakSet === 'function' ? new WeakSet() : null;
  /* خانه‌هایی که یک بار دیده‌ایم؛ همگام‌سازی پس‌زمینه فقط خانه‌های تازه را بازنویسی می‌کند */
  var seenInputs = typeof WeakSet === 'function' ? new WeakSet() : null;
  function syncNameInputs(force, skipEl, background) {
    var name = getStudentName();
    if (!name) return;
    var inputs = nameInputs();
    for (var i = 0; i < inputs.length; i++) {
      var el = inputs[i];
      if (el === skipEl) continue;
      var fresh = !seenInputs || !seenInputs.has(el);
      if (seenInputs) seenInputs.add(el);
      var cur = normalizeStudentName(el.value);
      if (cur === name) continue;
      var overwrite = background ? fresh : force;
      if (!overwrite && cur && !isPlaceholderName(cur)) continue;
      if (document.activeElement === el) continue;
      if (background && typedInputs && typedInputs.has(el)) continue;
      el.value = name;
      el.setAttribute('data-hakim-name-synced', '1');
      try { el.dispatchEvent(new Event('input', { bubbles: true })); } catch (e) { /* مرورگر قدیمی */ }
    }
  }
  function markInputsRequired() {
    var inputs = nameInputs();
    for (var i = 0; i < inputs.length; i++) {
      var el = inputs[i];
      if (!el.hasAttribute('aria-required')) el.setAttribute('aria-required', 'true');
      if (!el.hasAttribute('autocomplete')) el.setAttribute('autocomplete', 'name');
    }
  }
  function onNameInputChange(e) {
    var el = e.target;
    if (!el || !el.matches || !el.matches(NAME_INPUT_SELECTOR) || el.closest('#hk-name-gate')) return;
    /* بازی‌هایی که پیشرفت را به نام گره می‌زنند، نام را فقط با «شروع» ثبت می‌کنند */
    if (el.getAttribute('data-hakim-name-commit') === 'submit') return;
    var r = validateStudentName(el.value);
    if (r.ok) {
      if (r.name !== getStudentName()) setStudentName(r.name, { source: 'game-input', sourceEl: el });
    } else if (e.type === 'change') {
      /* نام خالی یا پیش‌فرض پذیرفته نیست؛ نام ثبت‌شده برمی‌گردد */
      var stored = getStudentName();
      if (stored) {
        el.value = stored;
        try { el.dispatchEvent(new Event('input', { bubbles: true })); } catch (er) { /* */ }
      }
    }
  }

  /* ── پنجرهٔ «اسمت چیه؟» ── */
  var gateEl = null, gateMode = '', gateInerted = [], gateObserver = null, gateReturnFocus = null;
  var gateWaiters = [];

  function injectGateStyles() {
    if (document.getElementById('hk-name-gate-style')) return;
    var css = '' +
      'html.hkng-open,html.hkng-open body{overflow:hidden!important}' +
      '#hk-name-gate{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:12px;box-sizing:border-box;' +
        'background:rgba(15,23,42,.78);direction:rtl;font-family:Vazirmatn,"Vazir",Tahoma,system-ui,sans-serif;overflow:auto;-webkit-tap-highlight-color:transparent}' +
      '#hk-name-gate *{box-sizing:border-box}' +
      '#hk-name-gate .hkng-card{position:relative;width:100%;max-width:25rem;max-height:calc(100dvh - 24px);overflow:auto;margin:auto;padding:22px 20px 20px;border-radius:22px;' +
        'background:#fffdf6;color:#1f2937;border:3px solid #d4a017;box-shadow:0 24px 60px rgba(0,0,0,.45);text-align:center;line-height:1.75}' +
      '#hk-name-gate .hkng-face{width:92px;height:92px;margin:-4px auto 4px}' +
      '#hk-name-gate .hkng-face svg{width:100%;height:100%;display:block}' +
      '#hk-name-gate h2{margin:0 0 6px;font-size:1.35rem;line-height:1.5;color:#3b1f6e;font-weight:900}' +
      '#hk-name-gate .hkng-desc{margin:0 0 14px;font-size:.95rem;color:#374151}' +
      '#hk-name-gate label{display:block;text-align:right;font-weight:800;font-size:.95rem;margin:0 0 6px;color:#1f2937}' +
      '#hk-name-gate input{display:block;width:100%;min-height:48px;padding:10px 14px;border:2px solid #6b7280;border-radius:14px;background:#fff;color:#111827;' +
        'font:inherit;font-size:1.1rem;text-align:right;direction:rtl}' +
      '#hk-name-gate input:focus{outline:3px solid #7c3aed;outline-offset:2px;border-color:#7c3aed}' +
      '#hk-name-gate input[aria-invalid="true"]{border-color:#b91c1c}' +
      '#hk-name-gate .hkng-hint{margin:6px 0 0;font-size:.85rem;color:#4b5563;text-align:right}' +
      '#hk-name-gate .hkng-error{margin:6px 0 0;min-height:1.5em;font-size:.9rem;font-weight:800;color:#b91c1c;text-align:right}' +
      '#hk-name-gate .hkng-actions{display:flex;flex-wrap:wrap;gap:10px;margin-top:12px}' +
      '#hk-name-gate button{flex:1 1 9rem;min-height:48px;padding:10px 16px;border-radius:14px;font:inherit;font-weight:900;font-size:1.05rem;cursor:pointer}' +
      '#hk-name-gate .hkng-go{border:0;background:#5b21b6;color:#fff;box-shadow:0 4px 0 #3b0f80}' +
      '#hk-name-gate .hkng-go:hover{background:#4c1d95}' +
      '#hk-name-gate .hkng-cancel{border:2px solid #6b7280;background:#fff;color:#1f2937}' +
      '#hk-name-gate button:focus-visible{outline:3px solid #d97706;outline-offset:3px}' +
      '#hk-name-gate .hkng-note{margin:12px 0 0;font-size:.8rem;color:#4b5563}' +
      '@media print{#hk-name-gate{display:none!important}}';
    var st = document.createElement('style');
    st.id = 'hk-name-gate-style';
    st.textContent = css;
    (document.head || document.documentElement).appendChild(st);
  }

  function inertOthers() {
    var kids = document.body ? document.body.children : [];
    for (var i = 0; i < kids.length; i++) {
      var k = kids[i];
      if (k === gateEl || k.tagName === 'SCRIPT' || k.tagName === 'STYLE' || k.hasAttribute('inert') || k.hasAttribute('data-hkng-hidden')) continue;
      k.setAttribute('inert', '');
      /* inert فقط روی عناصر HTML اثر دارد؛ SVGهای مستقیمِ body از درخت دسترس‌پذیری پنهان می‌شوند */
      if (typeof HTMLElement !== 'undefined' && !(k instanceof HTMLElement) && !k.hasAttribute('aria-hidden')) {
        k.setAttribute('aria-hidden', 'true');
        k.setAttribute('data-hkng-hidden', '');
      }
      gateInerted.push(k);
    }
  }
  function releaseInert() {
    for (var i = 0; i < gateInerted.length; i++) {
      var k = gateInerted[i];
      k.removeAttribute('inert');
      if (k.hasAttribute('data-hkng-hidden')) { k.removeAttribute('data-hkng-hidden'); k.removeAttribute('aria-hidden'); }
    }
    gateInerted = [];
  }
  function gateFocusables() {
    if (!gateEl) return [];
    return Array.prototype.filter.call(gateEl.querySelectorAll('input,button'), function (el) { return !el.disabled; });
  }

  function openGate(mode, opts) {
    if (typeof document === 'undefined' || !document.body) return;
    if (gateEl) { var inp0 = gateEl.querySelector('input'); if (inp0) inp0.focus(); return; }
    gateMode = mode === 'edit' ? 'edit' : 'require';
    injectGateStyles();
    gateReturnFocus = (opts && opts.returnFocus) || (document.activeElement && document.activeElement !== document.body ? document.activeElement : null);
    var editing = gateMode === 'edit';
    var current = getStudentName();
    gateEl = document.createElement('div');
    gateEl.id = 'hk-name-gate';
    gateEl.setAttribute('role', 'dialog');
    gateEl.setAttribute('aria-modal', 'true');
    gateEl.setAttribute('aria-labelledby', 'hkngTitle');
    gateEl.setAttribute('aria-describedby', 'hkngDesc');
    gateEl.setAttribute('dir', 'rtl');
    gateEl.setAttribute('lang', 'fa');
    gateEl.innerHTML =
      '<form class="hkng-card" novalidate>' +
        '<div class="hkng-face" aria-hidden="true"></div>' +
        '<h2 id="hkngTitle">' + (editing ? 'تغییر اسم' : 'سلام! اسمت چیه؟') + '</h2>' +
        '<p class="hkng-desc" id="hkngDesc">' + (editing
          ? 'اسم تازه در همهٔ بازی‌ها، کارنامه و گواهی‌های بعدی می‌آید.'
          : 'پیش از شروع بازی، اسمت را بنویس. فقط همین یک بار می‌پرسم؛ همهٔ بازی‌های حکیمستان، کارنامه و گواهی با همین اسم ثبت می‌شوند.') + '</p>' +
        '<label for="hkngInput">اسم تو</label>' +
        '<input id="hkngInput" name="hakim-student-name" type="text" inputmode="text" autocomplete="name" maxlength="40" required aria-required="true" aria-invalid="false" aria-describedby="hkngHint hkngError">' +
        '<p class="hkng-hint" id="hkngHint">مثلاً: سارا احمدی</p>' +
        '<p class="hkng-error" id="hkngError" aria-live="assertive"></p>' +
        '<div class="hkng-actions">' +
          '<button type="submit" class="hkng-go">' + (editing ? 'ذخیرهٔ اسم' : 'شروع بازی') + '</button>' +
          (editing ? '<button type="button" class="hkng-cancel">انصراف</button>' : '') +
        '</div>' +
        (editing ? '' : '<p class="hkng-note">بعداً هم می‌توانی اسمت را در خانهٔ نامِ بازی‌ها یا از منوی دسترس‌پذیری (♿) عوض کنی.</p>') +
      '</form>';
    try { gateEl.querySelector('.hkng-face').innerHTML = buildFaceSVG(resolveMood(editing ? 'wise' : 'happy')); } catch (e) { /* چهره اختیاری است */ }
    document.body.appendChild(gateEl);
    document.documentElement.classList.add('hkng-open');
    inertOthers();
    if (typeof MutationObserver === 'function') {
      gateObserver = new MutationObserver(inertOthers);
      gateObserver.observe(document.body, { childList: true });
    }
    var form = gateEl.querySelector('form');
    var input = gateEl.querySelector('input');
    var err = gateEl.querySelector('.hkng-error');
    if (editing && current) input.value = current;
    else if (!editing && suggestedName) input.value = suggestedName;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var r = validateStudentName(input.value);
      if (!r.ok) {
        err.textContent = r.message;
        input.setAttribute('aria-invalid', 'true');
        input.focus();
        return;
      }
      setStudentName(r.name, { source: editing ? 'edit' : 'gate', force: !editing });
      closeGate();
    });
    input.addEventListener('input', function () {
      if (input.getAttribute('aria-invalid') === 'true') { input.setAttribute('aria-invalid', 'false'); err.textContent = ''; }
    });
    var cancel = gateEl.querySelector('.hkng-cancel');
    if (cancel) cancel.addEventListener('click', closeGate);
    gateEl.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        e.stopPropagation();
        if (gateMode === 'edit') { e.preventDefault(); closeGate(); }
        return;
      }
      if (e.key !== 'Tab') return;
      var f = gateFocusables();
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
    try { input.focus({ preventScroll: true }); } catch (e) { input.focus(); }
    if (editing && input.select) input.select();
  }

  function closeGate() {
    if (!gateEl) return;
    if (gateObserver) { gateObserver.disconnect(); gateObserver = null; }
    releaseInert();
    if (gateEl.parentNode) gateEl.parentNode.removeChild(gateEl);
    gateEl = null;
    document.documentElement.classList.remove('hkng-open');
    var back = gateReturnFocus;
    gateReturnFocus = null;
    if (back && back.focus) { try { back.focus({ preventScroll: true }); } catch (e) { back.focus(); } }
    if (hasStudentName()) {
      var waiters = gateWaiters; gateWaiters = [];
      for (var i = 0; i < waiters.length; i++) { try { waiters[i](getStudentName()); } catch (e) { /* */ } }
    }
  }

  /* نامی که بازی از قبل می‌شناسد (مثلاً آخرین بازیکنِ همین بازی) فقط پیشنهاد می‌شود؛
     دانش‌آموز باید خودش آن را در پنجره تأیید کند. */
  var suggestedName = '';
  function suggestStudentName(v) {
    var r = validateStudentName(v);
    if (!r.ok || getStudentName()) return false;
    suggestedName = r.name;
    if (gateEl && gateMode === 'require') {
      var inp = gateEl.querySelector('input');
      if (inp && !inp.value) inp.value = r.name;
    }
    return true;
  }

  /* کار خواسته‌شده را پس از ثبت نام اجرا می‌کند (اگر نام هست، بی‌درنگ) */
  function requireStudentName(cb) {
    var name = getStudentName();
    if (name) { if (typeof cb === 'function') cb(name); return true; }
    if (typeof cb === 'function') gateWaiters.push(cb);
    if (typeof document !== 'undefined' && document.body) openGate('require');
    return false;
  }

  function bootStudentGate() {
    var stored = getStudentName();
    if (stored) state.name = stored;
    if (!isGamePage()) return;
    document.addEventListener('change', onNameInputChange, true);
    document.addEventListener('submit', function (e) {
      var form = e.target;
      if (!form || !form.querySelectorAll) return;
      var inputs = form.querySelectorAll(NAME_INPUT_SELECTOR);
      for (var i = 0; i < inputs.length; i++) {
        var r = validateStudentName(inputs[i].value);
        if (r.ok && r.name !== getStudentName()) setStudentName(r.name, { source: 'game-input', sourceEl: inputs[i] });
      }
    }, true);
    document.addEventListener('input', function (e) {
      var el = e.target;
      if (typedInputs && e.isTrusted && el && el.matches && el.matches(NAME_INPUT_SELECTOR)) typedInputs.add(el);
    }, true);
    markInputsRequired();
    syncNameInputs(true, null, true);
    if (typeof MutationObserver === 'function' && document.body) {
      var pending = false;
      new MutationObserver(function () {
        if (pending) return;
        pending = true;
        setTimeout(function () { pending = false; markInputsRequired(); syncNameInputs(true, null, true); }, 0);
      }).observe(document.body, { childList: true, subtree: true });
    }
    global.addEventListener('storage', function (e) {
      if (e.key !== STUDENT_KEY && e.key !== STUDENT_LEGACY_KEY) return;
      var n = getStudentName();
      if (!n) return;
      state.name = n;
      syncNameInputs(true);
      emitStudentName(n, 'storage');
    });
    if (!stored) openGate('require');
  }

  global.HakimStudent = {
    KEY: STUDENT_KEY,
    EVENT: STUDENT_EVENT,
    get: getStudentName,
    /* نام ثبت‌شده، یا مقدار جایگزین وقتی هنوز نامی نیست */
    name: function (fallback) { return getStudentName() || (fallback == null ? '' : String(fallback)); },
    has: hasStudentName,
    set: setStudentName,
    validate: validateStudentName,
    isPlaceholder: isPlaceholderName,
    resolve: resolveStudentNameValue,
    require: requireStudentName,
    edit: function (opts) { openGate('edit', opts); },
    suggest: suggestStudentName,
    isGamePage: isGamePage,
    onChange: function (cb) {
      if (typeof cb !== 'function') return function () {};
      var h = function (e) { cb(e.detail && e.detail.name, e.detail && e.detail.source); };
      global.addEventListener(STUDENT_EVENT, h);
      return function () { global.removeEventListener(STUDENT_EVENT, h); };
    }
  };
  api.student = global.HakimStudent;

  if (typeof document !== 'undefined' && document.addEventListener) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bootStudentGate);
    else bootStudentGate();
  }

})(typeof window !== 'undefined' ? window : this);
