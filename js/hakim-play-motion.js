/* ═══════════════════════════════════════════════════════════════════════
   حکیمستان — حرکت حینِ بازی (HakimPlay)
   همان «مسافر» نقشهٔ هر بازی (چکش تقسیم، چرخ کسری، قایق ممیز، کرم الگو،
   بالن نسبت، هواپیمای هندسه، ساعت زمان‌پیما) وارد صحنهٔ سؤال‌ها هم می‌شود:
   یک نوار منظرهٔ هم‌موضوع بالای سؤال‌ها، با هر سؤالِ حل‌شده یک ایستگاه جلو
   می‌رود و در پایان مرحله به پرچم می‌رسد (مثل ماشین ایران‌گردی).
   ─ پاسخ درست: پرش مسافر + فوران نمادهای همان بازی از جای پاسخ
   ─ پاسخ نادرست: مسافر سر تکان می‌دهد (بدون جریمه و ترس)
   ─ بدون وابستگی؛ CSS خودش را تزریق می‌کند؛ aria-hidden و بدون گرفتن کلیک
   ─ با «کاهش حرکت» فقط جابه‌جا می‌شود؛ بی‌پرش و بی‌فوران
   استفاده:
     HakimPlay.track({ theme, before|after: '#dots' | fn, screen: '#game' | fn, progress: fn → {done,total,key} | null })
     HakimPlay.answer(true|false, anchorElement?)
   ═══════════════════════════════════════════════════════════════════════ */
(function (g) {
  'use strict';
  if (g.HakimPlay) return;
  var doc = g.document;
  var NS = 'http://www.w3.org/2000/svg';
  function reduce() {
    try {
      return (g.matchMedia && g.matchMedia('(prefers-reduced-motion: reduce)').matches) ||
        /^(reduced|off)$/.test(doc.documentElement.getAttribute('data-motion') || '') || doc.documentElement.classList.contains('hk-reduce-motion') ||
        (doc.body && /^(reduced|off)$/.test(doc.body.getAttribute('data-motion') || ''));
    } catch (e) { return false; }
  }
  function fa(n) { return String(n).replace(/\d/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'[d]; }); }

  /* منظرهٔ هر مسافر؛ شکل مسافر از HakimMapMotion.themes می‌آید تا روی نقشه و در بازی یکی باشد */
  var SCENES = {
    hammer: { name: 'کارگاه تقسیم', glyphs: ['÷', '×', '=', '۴', '۱۲'], mods: ['hop'], deco: 'board', path: 'road' },
    fraction: { name: 'دریای کسرستان', glyphs: ['½', '¾', '⅓', '¼', '⅔'], mods: ['roll'], deco: 'sea', path: 'road' },
    boat: { name: 'دریای ممیز', glyphs: ['۰٫۱', '۰٫۵', '٫', '۲٫۵', '۰٫۰۱'], mods: ['rock'], deco: 'sea', path: 'water' },
    pattern: { name: 'باغ الگوها', glyphs: ['▲', '●', '■', '◆', '★'], mods: ['wiggle'], deco: 'garden', path: 'road' },
    balloon: { name: 'آسمان نسبت', glyphs: ['۱:۲', '۳:۴', '٪', '۲:۵', '='], mods: ['bob'], deco: 'sky', path: 'air' },
    plane: { name: 'آسمان هندسه', glyphs: ['△', '□', '◯', '⬠', '∠'], mods: ['hover'], deco: 'sky', path: 'air' },
    time: { name: 'آسمان زمان', glyphs: ['۱۲', '۳', '۶', '۹', '⏳'], mods: ['spin'], deco: 'night', path: 'air' },
    /* پیمانه‌ستان: پیمانهٔ مدرّج که روی جادهٔ شهر قِل می‌خورد و آبش موج برمی‌دارد */
    measure: { name: 'جادهٔ پیمانه‌ستان', glyphs: ['لیتر', 'گرم', '½', '۱۰۰۰', 'متر'], mods: ['rock'], deco: 'garden', path: 'road', color: '#0f766e',
      svg: '<path d="M10 9 H31 L29 35 Q29 37 27 37 H14 Q12 37 12 35 Z" fill="#e0f2fe" stroke="#0f766e" stroke-width="2" stroke-linejoin="round"/>' +
        '<path class="hk-pm-water" d="M11.6 21 Q16 18.5 20.5 21 T29.6 21 L28.8 35 Q28.8 36 27 36 H14 Q12.8 36 12.8 35 Z" fill="#38bdf8" opacity=".85"/>' +
        '<path d="M10 9 L5 12 L10 14" fill="#e0f2fe" stroke="#0f766e" stroke-width="2" stroke-linejoin="round"/>' +
        '<path d="M31 14 Q37 15 36 22 Q35 27 30 27" fill="none" stroke="#0f766e" stroke-width="2.4" stroke-linecap="round"/>' +
        '<path d="M14 15 H18 M14 20 H17 M14 25 H18 M14 30 H17" stroke="#0f766e" stroke-width="1.4" stroke-linecap="round"/>' +
        '<circle cx="21" cy="27" r="1.2" fill="#0c4a6e"/><circle cx="25" cy="27" r="1.2" fill="#0c4a6e"/><path d="M21.5 30.5 Q23 32 24.5 30.5" stroke="#0c4a6e" stroke-width="1.2" fill="none" stroke-linecap="round"/>' },
    /* آمارستان: نمودار ستونیِ زنده که ستون‌هایش بالا و پایین می‌روند */
    stats: { name: 'جادهٔ آمارستان', glyphs: ['٪', '۱۰', '۵', '۲۵', '۳'], mods: ['bars'], deco: 'sky', path: 'road', color: '#7c3aed',
      svg: '<rect x="4" y="6" width="32" height="30" rx="6" fill="#fff" stroke="#7c3aed" stroke-width="2"/>' +
        '<g class="hk-pm-bars"><rect class="b1" x="9" y="20" width="5" height="12" rx="1.4" fill="#f59e0b"/><rect class="b2" x="17.5" y="14" width="5" height="18" rx="1.4" fill="#22c55e"/><rect class="b3" x="26" y="24" width="5" height="8" rx="1.4" fill="#0ea5e9"/></g>' +
        '<path d="M8 32.5 H32" stroke="#4c1d95" stroke-width="1.6" stroke-linecap="round"/>' +
        '<circle cx="15" cy="11" r="1.3" fill="#4c1d95"/><circle cx="25" cy="11" r="1.3" fill="#4c1d95"/>' },
    /* عددستان: سه خانهٔ جدول ارزش مکانی که مثل واگن‌های قطار عدد پشت هم می‌آیند */
    adad: { name: 'جادهٔ عددستان', glyphs: ['۱۰۰۰', '×۱۰', '۷٬۰۰۰', 'میلیون', 'میلیارد'], mods: ['hop'], deco: 'board', path: 'road', color: '#1d4fa8',
      svg: '<rect x="3" y="11" width="11" height="17" rx="3" fill="#dbeafe" stroke="#1d4fa8" stroke-width="2"/>' +
        '<rect x="14.5" y="11" width="11" height="17" rx="3" fill="#fff" stroke="#1d4fa8" stroke-width="2"/>' +
        '<rect x="26" y="11" width="11" height="17" rx="3" fill="#fde68a" stroke="#1d4fa8" stroke-width="2"/>' +
        '<text x="8.5" y="23.5" font-size="9" font-weight="700" text-anchor="middle" fill="#1e3a8a">۱</text><text x="20" y="23.5" font-size="9" font-weight="700" text-anchor="middle" fill="#1e3a8a">۰</text><text x="31.5" y="23.5" font-size="9" font-weight="700" text-anchor="middle" fill="#1e3a8a">۰</text>' +
        '<circle cx="9" cy="32" r="2.6" fill="#1d4fa8"/><circle cx="31" cy="32" r="2.6" fill="#1d4fa8"/>' +
        '<circle cx="16.5" cy="7" r="1.2" fill="#1e3a8a"/><circle cx="23.5" cy="7" r="1.2" fill="#1e3a8a"/>' },
    /* جهان‌گرد کوچک: کرهٔ زمین با خط استوا که در مدار آسمان می‌چرخد */
    jahan: { name: 'مدار جهان‌گرد', glyphs: ['۲۴ ساعت', '۳۶۵ روز', 'استوا', '۰°', 'قاره'], mods: ['spin'], deco: 'night', path: 'air', color: '#0b5cad',
      svg: '<circle cx="20" cy="20" r="15" fill="#2f86e0" stroke="#0b3f8a" stroke-width="2"/>' +
        '<path d="M9 14q4-4 9-2t5 5-4 6-6 1-4-4Z M24 22q4-1 6 2t-2 6-5-2Z" fill="#4cbb6c"/>' +
        '<path d="M5.5 20H34.5" stroke="#f43f5e" stroke-width="1.8" stroke-dasharray="3 2"/>' +
        '<ellipse cx="20" cy="20" rx="19" ry="6" fill="none" stroke="#fbbf24" stroke-width="1.6" transform="rotate(-18 20 20)"/>' +
        '<circle cx="16" cy="17" r="1.3" fill="#0b1437"/><circle cx="24" cy="17" r="1.3" fill="#0b1437"/><path d="M16.5 25q3.5 3 7 0" stroke="#0b1437" stroke-width="1.4" fill="none" stroke-linecap="round"/>' },
    /* سفر زیارتی: شترِ کاروان زیر آسمان شب، از مکه و مدینه تا نجف و کربلا */
    safar: { name: 'کاروان سفر زیارتی', glyphs: ['مکه', 'قبله', 'مدینه', 'نجف', 'کربلا'], mods: ['rock'], deco: 'night', path: 'road', color: '#7a3b16',
      svg: '<g transform="matrix(-1 0 0 1 40 0)"><path d="M7 29q-1-6 3-9 3-2 5-6 2-4 5-2 2 2 4 2 3 0 4 3t3 4q2-1 3-4 1-3 3-1-1 4-3 7-2 2-4 3v8h-2.6v-6.5H15.5V37H13v-7q-4 0-6-1Z" fill="#c98a4b" stroke="#6b3a12" stroke-width="1.6" stroke-linejoin="round"/>' +
        '<path d="M15 15q3-2 7 0l-1 4h-5Z" fill="#7c3aed" stroke="#4c1d95" stroke-width="1.2"/>' +
        '<circle cx="34.3" cy="22.2" r="1.2" fill="#2a1406"/><path d="M8 29l-2 3" stroke="#6b3a12" stroke-width="1.6" stroke-linecap="round"/></g>' }
  };
  var FALLBACK_SVG = '<circle cx="20" cy="20" r="15" fill="#fde68a" stroke="#b45309" stroke-width="2.4"/><path d="M13 21l5 5 9-11" stroke="#b45309" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';
  function riderSvg(theme) {
    if (SCENES[theme] && SCENES[theme].svg) return SCENES[theme].svg;
    var t = g.HakimMapMotion && g.HakimMapMotion.themes && g.HakimMapMotion.themes[theme];
    return (t && t.svg) || FALLBACK_SVG;
  }

  var CSS = '' +
    '.hk-pm{position:relative;height:92px;margin:6px 0 12px;border-radius:18px;overflow:hidden;isolation:isolate;pointer-events:none;' +
      'border:1px solid rgba(255,255,255,.55);box-shadow:0 8px 22px rgba(30,20,80,.12),inset 0 -14px 24px rgba(0,0,0,.06)}' +
    '.hk-pm *{pointer-events:none}' +
    '.hk-pm-svg{position:absolute;inset:0;display:block;overflow:visible}' +
    /* منظره‌ها */
    '.hk-pm[data-deco="sky"]{background:radial-gradient(70px 70px at 90% 22%,rgba(255,236,170,.95),rgba(255,214,102,.35) 45%,transparent 70%),linear-gradient(180deg,#7dd3fc,#bae6fd 60%,#e0f2fe)}' +
    '.hk-pm[data-deco="night"]{background:radial-gradient(1.6px 1.6px at 12% 25%,#fff 50%,transparent 51%),radial-gradient(1.4px 1.4px at 31% 14%,#fff 50%,transparent 51%),radial-gradient(1.8px 1.8px at 52% 32%,#fde68a 50%,transparent 51%),radial-gradient(1.4px 1.4px at 71% 16%,#fff 50%,transparent 51%),radial-gradient(1.6px 1.6px at 88% 30%,#c7d2fe 50%,transparent 51%),linear-gradient(180deg,#1e1b4b,#312e81 60%,#4c1d95);border-color:rgba(167,139,250,.5)}' +
    '.hk-pm[data-deco="sea"]{background:radial-gradient(60px 60px at 88% 24%,rgba(255,240,180,.95),transparent 70%),linear-gradient(180deg,#bfe9ff 0,#e0f7ff 52%,#5cc8e8 52.5%,#1fa2c9 100%)}' +
    '.hk-pm[data-deco="garden"]{background:radial-gradient(120% 60% at 20% 118%,#86efac 0 40%,transparent 41%),radial-gradient(120% 70% at 85% 125%,#4ade80 0 42%,transparent 43%),linear-gradient(180deg,#e0f2fe,#f0fdf4 70%)}' +
    '.hk-pm[data-deco="board"]{background:repeating-linear-gradient(90deg,rgba(255,255,255,.05) 0 1px,transparent 1px 22px),repeating-linear-gradient(0deg,rgba(255,255,255,.05) 0 1px,transparent 1px 22px),linear-gradient(180deg,#1f5f4a,#17473a);border:3px solid #a16207;box-shadow:inset 0 0 0 2px rgba(0,0,0,.15),0 8px 22px rgba(30,20,80,.14)}' +
    '.hk-pm-wave{position:absolute;left:-40px;right:-40px;bottom:0;height:46%;background:repeating-radial-gradient(circle at 20px -6px,transparent 0 13px,rgba(255,255,255,.35) 13px 15px,transparent 15px 26px);background-size:40px 20px;opacity:.7;animation:hkPmWave 6s linear infinite}' +
    '@keyframes hkPmWave{to{transform:translateX(40px)}}' +
    '.hk-pm-cloud{position:absolute;height:12px;border-radius:12px;background:rgba(255,255,255,.85);animation:hkPmCloud 30s linear infinite}' +
    '.hk-pm-cloud::before{content:"";position:absolute;width:55%;height:18px;border-radius:50%;background:inherit;top:-9px;right:18%}' +
    '.hk-pm-cloud.c1{width:64px;top:16px;right:-90px}.hk-pm-cloud.c2{width:44px;top:40px;right:-90px;animation-duration:40s;animation-delay:-18s}' +
    '.hk-pm[data-deco="night"] .hk-pm-cloud,.hk-pm[data-deco="board"] .hk-pm-cloud{display:none}' +
    '@keyframes hkPmCloud{to{transform:translateX(calc(-100vw - 200px))}}' +
    '.hk-pm-glyph{position:absolute;font-weight:900;font-size:18px;font-family:inherit;opacity:.28;animation:hkPmFloat 7s ease-in-out infinite;color:#1e3a8a}' +
    '.hk-pm[data-deco="board"] .hk-pm-glyph{color:#fef9c3;opacity:.32}' +
    '.hk-pm[data-deco="night"] .hk-pm-glyph{color:#fde68a}' +
    '.hk-pm-glyph:nth-of-type(2n){animation-duration:9s;animation-delay:-3s}.hk-pm-glyph:nth-of-type(3n){animation-duration:11s;animation-delay:-6s}' +
    '@keyframes hkPmFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-9px)}}' +
    /* مسیر */
    '.hk-pm-road{fill:none;stroke:rgba(255,255,255,.8);stroke-width:10;stroke-linecap:round}' +
    '.hk-pm[data-path="air"] .hk-pm-road{stroke:rgba(255,255,255,.45);stroke-width:6}' +
    '.hk-pm[data-path="water"] .hk-pm-road{stroke:rgba(255,255,255,.35);stroke-width:8}' +
    '.hk-pm[data-deco="board"] .hk-pm-road,.hk-pm[data-deco="night"] .hk-pm-road{stroke:rgba(255,255,255,.18)}' +
    '.hk-pm-dash{fill:none;stroke:var(--hk-pm-c,#7c3aed);stroke-width:2;stroke-dasharray:2 8;stroke-linecap:round;opacity:.55;animation:hkPmDash 1.4s linear infinite}' +
    '@keyframes hkPmDash{to{stroke-dashoffset:20}}' +
    '.hk-pm-done{fill:none;stroke:var(--hk-pm-c,#7c3aed);stroke-width:5;stroke-linecap:round;filter:drop-shadow(0 0 3px rgba(255,255,255,.8))}' +
    '.hk-pm-st circle{fill:#fff;stroke:var(--hk-pm-c,#7c3aed);stroke-width:2;transition:fill .3s,transform .35s cubic-bezier(.3,1.7,.5,1)}' +
    '.hk-pm-st .s{fill:transparent;transition:fill .3s}' +
    '.hk-pm-st.ok circle{fill:#facc15;stroke:#b45309}.hk-pm-st.ok .s{fill:#7c2d12}' +
    '.hk-pm-st.bad circle{fill:#fb923c;stroke:#c2410c}' +
    '.hk-pm-st.cur circle{animation:hkPmCur 1s ease-in-out infinite alternate}' +
    '@keyframes hkPmCur{from{stroke-width:2}to{stroke-width:4.5}}' +
    '.hk-pm-flag .pole{stroke:#475569;stroke-width:2}.hk-pm-flag .cloth{fill:var(--hk-pm-c,#7c3aed);transform-origin:0 -20px;animation:hkPmFlag 1.3s ease-in-out infinite alternate}' +
    '@keyframes hkPmFlag{to{transform:skewY(-9deg) scaleX(.88)}}' +
    '.hk-pm.arrived .hk-pm-flag .cloth{fill:#facc15}' +
    '.hk-pm-spark{fill:#fde68a;animation:hkPmSpark .8s ease-out forwards}' +
    '@keyframes hkPmSpark{to{opacity:0;transform:translate(9px,5px) scale(.4)}}' +
    /* مسافر */
    '.hk-pm-rider{position:absolute;left:0;top:0;width:46px;height:46px;margin:-40px 0 0 -23px;will-change:transform;filter:drop-shadow(0 4px 5px rgba(0,0,0,.25))}' +
    '.hk-pm-rider svg{width:100%;height:100%;display:block;overflow:visible}' +
    '.hk-pm-rider .hk-mm-body{transform-origin:50% 60%}' +
    '.hk-pm-jump{transform-origin:50% 100%}' +
    '.hk-pm-rider.t-bob .hk-mm-body,.hk-pm-rider.t-hover .hk-mm-body,.hk-pm-rider.t-roll .hk-mm-body{animation:hkPmBob 2.4s ease-in-out infinite}' +
    '.hk-pm-rider.t-rock .hk-mm-body{animation:hkPmRock 2.4s ease-in-out infinite}' +
    '.hk-pm-rider.t-hop .hk-mm-swing{animation:hkPmSwing 1.8s ease-in-out infinite;transform-origin:20px 34px}' +
    '.hk-pm-rider.t-wiggle .b{animation:hkPmWig 1.1s ease-in-out infinite}.hk-pm-rider.t-wiggle .b:nth-of-type(2){animation-delay:.18s}.hk-pm-rider.t-wiggle .b:nth-of-type(3){animation-delay:.36s}' +
    '.hk-pm-rider.t-spin .hk-mm-hand-l{animation:hkPmTurn 6s linear infinite;transform-origin:22px 20px}.hk-pm-rider.t-spin .hk-mm-hand-s{animation:hkPmTurn 1.4s linear infinite;transform-origin:22px 20px}' +
    '.hk-pm-rider.moving.t-spin .hk-mm-hand-l{animation-duration:.7s}.hk-pm-rider.moving.t-spin .hk-mm-hand-s{animation-duration:.2s}' +
    '.hk-pm-rider.moving.t-roll .hk-mm-body{animation:hkPmTurnBack .5s linear infinite}' +
    '.hk-pm-rider.moving.t-wiggle .b{animation-duration:.35s}' +
    '.hk-pm-rider.moving.t-hop .hk-pm-jump,.hk-pm-rider.moving.t-wiggle .hk-pm-jump{animation:hkPmHop .3s ease-in-out infinite}' +
    '.hk-pm-rider.t-roll .hk-mm-body{transform-origin:50% 50%}.hk-pm-rider.flipx .hk-pm-jump{transform-origin:50% 50%}' +
    '.hk-pm-rider.t-rock .hk-pm-water{animation:hkPmSlosh 1.6s ease-in-out infinite;transform-origin:50% 75%}' +
    '@keyframes hkPmSlosh{0%,100%{transform:skewY(-5deg)}50%{transform:skewY(5deg)}}' +
    '.hk-pm-rider.t-bars .hk-pm-bars rect{transform-box:fill-box;transform-origin:50% 100%;animation:hkPmBar 1.5s ease-in-out infinite}' +
    '.hk-pm-rider.t-bars .hk-pm-bars .b2{animation-delay:-.5s}.hk-pm-rider.t-bars .hk-pm-bars .b3{animation-delay:-1s}' +
    '.hk-pm-rider.moving.t-bars .hk-pm-bars rect{animation-duration:.45s}.hk-pm-rider.moving.t-bars .hk-pm-jump{animation:hkPmHop .3s ease-in-out infinite}' +
    '@keyframes hkPmBar{0%,100%{transform:scaleY(1)}50%{transform:scaleY(.45)}}' +
    '.hk-pm-rider.cheer .hk-pm-jump{animation:hkPmCheer .55s cubic-bezier(.3,1.6,.5,1) 2}' +
    '.hk-pm-rider.oops .hk-pm-jump{animation:hkPmOops .5s ease-in-out}' +
    '.hk-pm-rider.flipx .hk-pm-jump{animation:hkPmFlip .7s cubic-bezier(.3,1.3,.5,1)}' +
    '@keyframes hkPmBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}' +
    '@keyframes hkPmRock{0%,100%{transform:rotate(-6deg)}50%{transform:rotate(6deg)}}' +
    '@keyframes hkPmSwing{0%,70%,100%{transform:rotate(0)}80%{transform:rotate(-30deg)}90%{transform:rotate(7deg)}}' +
    '@keyframes hkPmWig{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}' +
    '@keyframes hkPmTurn{to{transform:rotate(360deg)}}@keyframes hkPmTurnBack{to{transform:rotate(-360deg)}}' +
    '@keyframes hkPmHop{50%{transform:translateY(-7px)}}' +
    '@keyframes hkPmCheer{0%,100%{transform:translateY(0) scale(1)}45%{transform:translateY(-20px) scale(1.12)}}' +
    '@keyframes hkPmOops{0%,100%{transform:rotate(0)}20%{transform:rotate(-14deg)}45%{transform:rotate(12deg)}70%{transform:rotate(-7deg)}}' +
    '@keyframes hkPmFlip{0%{transform:translateY(0) rotate(0)}50%{transform:translateY(-26px) rotate(-180deg)}100%{transform:translateY(0) rotate(-360deg)}}' +
    '.hk-pm-puff{position:absolute;left:0;top:0;margin:-74px 0 0 -10px;font-weight:900;font-size:20px;font-family:inherit;color:#f97316;text-shadow:0 2px 0 #fff;animation:hkPmPuff .9s ease-out forwards}' +
    '@keyframes hkPmPuff{0%{opacity:0;transform:translateY(8px) scale(.6)}25%{opacity:1;transform:translateY(0) scale(1.1)}100%{opacity:0;transform:translateY(-16px)}}' +
    '.hk-pm-combo{position:absolute;top:8px;left:50%;transform:translateX(-50%);padding:2px 12px;border-radius:999px;background:linear-gradient(135deg,#f97316,#e11d48);color:#fff;font-weight:900;font-size:13px;font-family:inherit;line-height:1.7;box-shadow:0 6px 14px rgba(225,29,72,.35);animation:hkPmCombo 1.6s cubic-bezier(.3,1.5,.5,1) forwards;white-space:nowrap}' +
    '@keyframes hkPmCombo{0%{opacity:0;transform:translate(-50%,-14px) scale(.5)}18%{opacity:1;transform:translate(-50%,0) scale(1.08)}80%{opacity:1;transform:translate(-50%,0)}100%{opacity:0;transform:translate(-50%,-10px)}}' +
    '.hk-pm-count{position:absolute;top:5px;left:10px;font-weight:800;font-size:11px;font-family:inherit;line-height:1.6;color:#1e293b;background:rgba(255,255,255,.82);padding:0 8px;border-radius:999px}' +
    '.hk-pm-label{position:absolute;top:5px;right:10px;font-weight:800;font-size:11px;font-family:inherit;line-height:1.6;color:#1e293b;background:rgba(255,255,255,.7);padding:0 8px;border-radius:999px}' +
    /* فوران نمادها از جای پاسخ */
    '.hk-pm-fx{position:fixed;left:0;top:0;width:0;height:0;z-index:2147483000;pointer-events:none}' +
    '.hk-pm-fx i{position:absolute;left:0;top:0;font-weight:900;font-size:20px;font-family:inherit;font-style:normal;color:var(--c);text-shadow:0 2px 0 rgba(255,255,255,.9),0 3px 8px rgba(0,0,0,.18);animation:hkPmBurst .9s cubic-bezier(.2,.7,.3,1) forwards;white-space:nowrap}' +
    '@keyframes hkPmBurst{0%{opacity:0;transform:translate(-50%,-50%) scale(.3)}15%{opacity:1}100%{opacity:0;transform:translate(calc(-50% + var(--dx)),calc(-50% + var(--dy))) scale(1.15) rotate(var(--r))}}' +
    '.hk-pm-fx b{position:absolute;left:0;top:0;width:14px;height:14px;margin:-7px 0 0 -7px;border-radius:50%;border:3px solid var(--c);animation:hkPmRing .6s ease-out forwards}' +
    '@keyframes hkPmRing{from{opacity:1;transform:scale(1)}to{opacity:0;transform:scale(9)}}' +
    '@media (max-width:560px){.hk-pm{height:80px;border-radius:14px}.hk-pm-label{display:none}}' +
    '.hk-pm.narrow .hk-pm-label{display:none}' +
    '@media (prefers-reduced-motion:reduce){.hk-pm *,.hk-pm-fx *{animation:none!important}.hk-pm-fx{display:none}}' +
    '[data-motion="reduced"] .hk-pm *,[data-motion="off"] .hk-pm *,.hk-reduce-motion .hk-pm *{animation:none!important}' +
    '[data-motion="reduced"] .hk-pm-fx,[data-motion="off"] .hk-pm-fx,.hk-reduce-motion .hk-pm-fx{display:none}' +
    '@media print{.hk-pm,.hk-pm-fx{display:none!important}}';

  var cssDone = false;
  function injectCss() {
    if (cssDone) return;
    cssDone = true;
    var s = doc.createElement('style');
    s.id = 'hk-pm-css';
    s.textContent = CSS;
    (doc.head || doc.documentElement).appendChild(s);
  }
  function shown(el) { return !!(el && el.isConnected && (el.offsetWidth || el.offsetHeight) && el.getClientRects().length); }
  function pick(v) { try { return typeof v === 'function' ? v() : (v ? doc.querySelector(v) : null); } catch (e) { return null; } }

  /* مسیر موج‌دار از راست (شروع) به چپ (پرچم)؛ نمونه‌برداری برای جای دقیق مسافر */
  function buildPath(W, H, air) {
    var pts = [], segs = W < 520 ? 3 : 4, sx = W - 42, ex = 46, base = air ? H * 0.6 : H * 0.68;
    for (var i = 0; i <= segs; i++) pts.push({ x: sx - (sx - ex) * (i / segs), y: base + (i % 2 ? -1 : 1) * (i === 0 || i === segs ? 4 : air ? 12 : 9) });
    var d = 'M' + pts[0].x.toFixed(1) + ' ' + pts[0].y.toFixed(1), samples = [];
    for (var k = 0; k < pts.length - 1; k++) {
      var a = pts[k], b = pts[k + 1], cx = (b.x - a.x) / 3;
      d += ' C' + (a.x + cx).toFixed(1) + ' ' + a.y.toFixed(1) + ' ' + (b.x - cx).toFixed(1) + ' ' + b.y.toFixed(1) + ' ' + b.x.toFixed(1) + ' ' + b.y.toFixed(1);
      for (var s = 0; s < 32; s++) {
        var t = s / 32, u = 1 - t;
        samples.push({ x: u * u * u * a.x + 3 * u * u * t * (a.x + cx) + 3 * u * t * t * (b.x - cx) + t * t * t * b.x, y: u * u * u * a.y + 3 * u * u * t * a.y + 3 * u * t * t * b.y + t * t * t * b.y });
      }
    }
    samples.push(pts[pts.length - 1]);
    var len = 0;
    samples.forEach(function (p, i) { if (i) len += Math.hypot(p.x - samples[i - 1].x, p.y - samples[i - 1].y); p.l = len; });
    return { d: d, pts: samples, len: len, start: pts[0], end: pts[pts.length - 1] };
  }
  function pointAt(path, frac) {
    var target = Math.max(0, Math.min(1, frac)) * path.len, P = path.pts, lo = 0, hi = P.length - 1;
    while (lo < hi) { var mid = (lo + hi) >> 1; if (P[mid].l < target) lo = mid + 1; else hi = mid; }
    var b = P[lo], a = P[Math.max(0, lo - 1)], t = (target - a.l) / ((b.l - a.l) || 1);
    return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
  }

  var active = null;
  function Tracker(cfg) {
    this.cfg = cfg;
    this.scene = SCENES[cfg.theme] || SCENES.fraction;
    var mmt = g.HakimMapMotion && g.HakimMapMotion.themes && g.HakimMapMotion.themes[cfg.theme];
    this.color = cfg.color || this.scene.color || (mmt && mmt.color) || '#7c3aed';
    this.key = null; this.done = 0; this.total = 0; this.marks = []; this.frac = 0;
    this.wrongSinceStep = false; this.streak = 0; this.raf = 0; this.band = null; this.W = 0;
    var self = this, queued = false;
    this.tick = function () {
      if (queued) return;
      queued = true;
      (g.requestAnimationFrame || setTimeout)(function () { queued = false; self.sync(); });
    };
    this.mo = new MutationObserver(function (list) {
      /* همگام در همان ریزکار: نوار پیش از نقاشیِ بعدی سر جایش است و چیدمان صفحه نمی‌پرد */
      for (var i = 0; i < list.length; i++) { if (!self.band || !self.band.contains(list[i].target)) { self.sync(); return; } }
    });
    this.mo.observe(doc.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'hidden', 'style'] });
    g.addEventListener('resize', function () { clearTimeout(self.rt); self.rt = setTimeout(function () { self.W = 0; self.sync(); }, 160); });
    this.sync();
  }
  Tracker.prototype.readProgress = function () {
    var cfg = this.cfg, scr = cfg.screen ? pick(cfg.screen) : doc.body;
    if (cfg.screen && !shown(scr)) return null;
    var p = null;
    try { p = cfg.progress(); } catch (e) { p = null; }
    if (!p || !(p.total > 0)) return null;
    return { done: Math.max(0, Math.min(p.total, p.done | 0)), total: p.total | 0, key: String(p.key == null ? p.total : p.key) };
  };
  Tracker.prototype.sync = function () {
    var p = this.readProgress();
    var after = !!this.cfg.after, anchor = p ? pick(after ? this.cfg.after : this.cfg.before) : null;
    if (!p || !anchor || !anchor.parentNode || (this.band && anchor === this.band)) {
      if (this.band && this.band.isConnected && anchor !== this.band) this.band.remove();
      return;
    }
    if (!this.band) this.createBand();
    if (after) { if (anchor.nextSibling !== this.band) anchor.parentNode.insertBefore(this.band, anchor.nextSibling); }
    else if (this.band.nextSibling !== anchor || this.band.parentNode !== anchor.parentNode) anchor.parentNode.insertBefore(this.band, anchor);
    var keyChanged = p.key !== this.key || p.total !== this.total;
    if (!keyChanged && p.done < this.done) {
      this.marks.length = p.done; this.done = p.done; this.frac = p.done / p.total;
      this.place(this.frac); this.paint();
      return;
    }
    if (keyChanged) {
      this.key = p.key; this.total = p.total; this.done = p.done; this.marks = []; this.streak = 0; this.wrongSinceStep = false;
      for (var i = 0; i < p.done; i++) this.marks.push(true);
      this.frac = p.done / p.total; this.W = 0;
    }
    var w = Math.round(this.band.clientWidth || 0);
    if (w && Math.abs(w - this.W) > 4) this.layout(w);
    if (!keyChanged && p.done > this.done) {
      while (this.marks.length < p.done) { this.marks.push(!this.wrongSinceStep); this.wrongSinceStep = false; }
      this.done = p.done;
      this.paint();
      this.moveTo(p.done / p.total);
      if (p.done >= p.total) this.arrive();
    }
  };
  Tracker.prototype.createBand = function () {
    injectCss();
    var sc = this.scene, b = doc.createElement('div');
    b.className = 'hk-pm';
    b.setAttribute('aria-hidden', 'true');
    b.setAttribute('data-deco', sc.deco);
    b.setAttribute('data-path', sc.path);
    b.style.setProperty('--hk-pm-c', this.color);
    var html = '';
    if (sc.deco === 'sea') html += '<span class="hk-pm-wave"></span>';
    html += '<span class="hk-pm-cloud c1"></span><span class="hk-pm-cloud c2"></span>';
    var spots = [[18, 52], [31, 12], [47, 50], [63, 10], [79, 44]];
    for (var i = 0; i < spots.length; i++) html += '<span class="hk-pm-glyph" style="right:' + spots[i][0] + '%;top:' + spots[i][1] + '%">' + sc.glyphs[i % sc.glyphs.length] + '</span>';
    html += '<svg class="hk-pm-svg" focusable="false"></svg>';
    html += '<div class="hk-pm-rider ' + sc.mods.map(function (m) { return 't-' + m; }).join(' ') + '"><svg viewBox="0 0 40 40" focusable="false"><g class="hk-pm-jump"><g class="hk-mm-face"><g class="hk-mm-body">' + riderSvg(this.cfg.theme) + '</g></g></g></svg></div>';
    html += '<span class="hk-pm-label">' + (this.cfg.label || sc.name) + '</span><span class="hk-pm-count"></span>';
    b.innerHTML = html;
    this.band = b;
    this.rider = b.querySelector('.hk-pm-rider');
  };
  Tracker.prototype.layout = function (W) {
    var H = this.band.clientHeight || 92, air = this.scene.path === 'air';
    this.W = W;
    this.band.classList.toggle('narrow', W < 440);
    this.path = buildPath(W, H, air);
    var svg = this.band.querySelector('.hk-pm-svg'), n = Math.min(this.total, W < 520 ? 10 : 16), st = '';
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    svg.setAttribute('width', W); svg.setAttribute('height', H);
    this.stations = n;
    for (var k = 1; k <= n; k++) {
      var p = pointAt(this.path, k / n);
      st += '<g class="hk-pm-st" data-k="' + k + '" transform="translate(' + p.x.toFixed(1) + ' ' + p.y.toFixed(1) + ')"><circle r="6.5"/><path class="s" d="M0 -4.6l1.35 2.8 3.1.45-2.25 2.2.53 3.08L0 2.1l-2.73 1.43.53-3.08-2.25-2.2 3.1-.45z"/></g>';
    }
    var e = this.path.end;
    svg.innerHTML = '<path class="hk-pm-road" d="' + this.path.d + '"/><path class="hk-pm-dash" d="' + this.path.d + '"/>' +
      '<path class="hk-pm-done" d="' + this.path.d + '" pathLength="1000" stroke-dasharray="0 1000"/>' + st +
      '<g class="hk-pm-flag" transform="translate(' + (e.x - 18).toFixed(1) + ' ' + (e.y + 2).toFixed(1) + ')"><path class="pole" d="M0 4 V-28"/><path class="cloth" d="M0 -28 l-17 6 17 6z"/></g>' +
      '<g class="hk-pm-trail"></g>';
    this.place(this.frac);
    this.paint();
  };
  Tracker.prototype.place = function (f) {
    if (!this.path || !this.rider) return;
    var p = pointAt(this.path, f);
    this.rider.style.transform = 'translate(' + p.x.toFixed(1) + 'px,' + p.y.toFixed(1) + 'px)';
    var done = this.band.querySelector('.hk-pm-done');
    if (done) done.setAttribute('stroke-dasharray', (f * 1000).toFixed(1) + ' 1000');
  };
  Tracker.prototype.paint = function () {
    if (!this.band) return;
    var n = this.stations || 1, total = this.total, marks = this.marks;
    var sts = this.band.querySelectorAll('.hk-pm-st');
    for (var i = 0; i < sts.length; i++) {
      var k = i + 1, from = Math.floor((k - 1) * total / n), to = Math.floor(k * total / n), slice = marks.slice(from, to);
      sts[i].classList.remove('ok', 'bad', 'cur');
      if (slice.length && slice.length >= to - from) sts[i].classList.add(slice.filter(Boolean).length * 2 >= slice.length ? 'ok' : 'bad');
      else if (marks.length >= from && marks.length < to) sts[i].classList.add('cur');
    }
    var c = this.band.querySelector('.hk-pm-count');
    if (c) c.textContent = fa(Math.min(this.done, total)) + ' از ' + fa(total);
    this.band.classList.toggle('arrived', this.done >= total);
  };
  Tracker.prototype.moveTo = function (to) {
    var self = this, from = this.frac;
    this.frac = to;
    cancelAnimationFrame(this.raf);
    if (reduce() || !g.requestAnimationFrame) { this.place(to); return; }
    var t0 = g.performance.now(), dur = 950, lastSpark = 0;
    this.rider.classList.add('moving');
    var step = function (now) {
      var t = Math.min(1, (now - t0) / dur), e = t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2, f = from + (to - from) * e;
      self.place(f);
      if (now - lastSpark > 70 && t < .92) { lastSpark = now; self.spark(f); }
      if (t < 1) self.raf = g.requestAnimationFrame(step);
      else self.rider.classList.remove('moving');
    };
    this.raf = g.requestAnimationFrame(step);
  };
  Tracker.prototype.spark = function (f) {
    var tr = this.band && this.band.querySelector('.hk-pm-trail');
    if (!tr) return;
    var p = pointAt(this.path, Math.min(1, f + .01)), c = doc.createElementNS(NS, 'circle');
    c.setAttribute('class', 'hk-pm-spark');
    c.setAttribute('cx', (p.x + 18 + Math.random() * 6).toFixed(1));
    c.setAttribute('cy', (p.y - 10 - Math.random() * 14).toFixed(1));
    c.setAttribute('r', (1.4 + Math.random() * 1.8).toFixed(1));
    tr.appendChild(c);
    setTimeout(function () { c.remove(); }, 820);
  };
  Tracker.prototype.react = function (cls) {
    var r = this.rider;
    if (!r || reduce()) return;
    r.classList.remove('cheer', 'oops', 'flipx'); void r.offsetWidth; r.classList.add(cls);
    setTimeout(function () { r.classList.remove(cls); }, 1200);
  };
  Tracker.prototype.puff = function (text) {
    if (!this.band || !this.path || reduce()) return;
    var p = pointAt(this.path, this.frac), s = doc.createElement('span');
    s.className = 'hk-pm-puff';
    s.textContent = text;
    s.style.transform = 'translate(' + p.x.toFixed(1) + 'px,' + p.y.toFixed(1) + 'px)';
    s.style.left = p.x.toFixed(1) + 'px'; s.style.top = p.y.toFixed(1) + 'px'; s.style.transform = '';
    this.band.appendChild(s);
    setTimeout(function () { s.remove(); }, 950);
  };
  Tracker.prototype.combo = function (n) {
    if (!this.band || reduce()) return;
    var s = doc.createElement('span');
    s.className = 'hk-pm-combo';
    s.textContent = fa(n) + ' پاسخ درستِ پشت‌سرهم!';
    this.band.appendChild(s);
    setTimeout(function () { s.remove(); }, 1650);
  };
  Tracker.prototype.arrive = function () {
    var self = this;
    setTimeout(function () {
      self.react('cheer');
      if (self.band && !reduce()) {
        var r = self.band.getBoundingClientRect();
        burst(r.left + 60, r.top + r.height / 2, self.scene.glyphs, self.color, 14);
      }
    }, reduce() ? 0 : 950);
  };

  var COLORS = ['#f59e0b', '#22c55e', '#0ea5e9', '#a855f7', '#ef4444'];
  function burst(x, y, glyphs, color, n) {
    if (reduce() || !doc.body) return;
    var layer = doc.createElement('div');
    layer.className = 'hk-pm-fx';
    layer.setAttribute('aria-hidden', 'true');
    var html = '<b style="left:' + x + 'px;top:' + y + 'px;--c:' + color + '"></b>';
    n = n || 9;
    for (var i = 0; i < n; i++) {
      var a = (i / n) * Math.PI * 2 + Math.random() * .5, d = 46 + Math.random() * 42;
      html += '<i style="left:' + x + 'px;top:' + y + 'px;--dx:' + (Math.cos(a) * d).toFixed(0) + 'px;--dy:' + (Math.sin(a) * d - 18).toFixed(0) + 'px;--r:' + ((Math.random() - .5) * 70).toFixed(0) + 'deg;--c:' + COLORS[i % COLORS.length] + ';animation-delay:' + (Math.random() * .08).toFixed(2) + 's">' + glyphs[i % glyphs.length] + '</i>';
    }
    layer.innerHTML = html;
    doc.body.appendChild(layer);
    setTimeout(function () { layer.remove(); }, 1100);
  }

  var themeOnly = null; /* بازی‌هایی که نوار پیشرفت ندارند هم فوران نمادِ موضوعِ خودشان را می‌گیرند */
  function track(cfg) {
    if (cfg && SCENES[cfg.theme]) themeOnly = cfg.theme;
    if (!cfg || typeof cfg.progress !== 'function') return null;
    var start = function () { active = new Tracker(cfg); return active; };
    if (doc.body) return start();
    doc.addEventListener('DOMContentLoaded', start);
    return null;
  }
  /* هر بازی بعد از سنجیدن پاسخ این را صدا می‌زند */
  function answer(ok, anchor) {
    var t = active;
    var bare = SCENES[themeOnly] || SCENES.fraction;
    var sc = t ? t.scene : bare, color = t ? t.color : (bare.color || '#7c3aed');
    if (ok) {
      if (t) {
        t.streak++;
        if (t.streak >= 3 && (t.streak === 3 || t.streak % 5 === 0)) { t.react('flipx'); t.combo(t.streak); }
        else t.react('cheer');
      }
      var el = anchor && anchor.getBoundingClientRect ? anchor : (doc.activeElement && doc.activeElement !== doc.body ? doc.activeElement : null);
      if (el && el.isConnected) {
        var r = el.getBoundingClientRect();
        if (r.width || r.height) burst(r.left + r.width / 2, r.top + r.height / 2, sc.glyphs, color, 9);
      }
    } else if (t) {
      t.streak = 0;
      t.wrongSinceStep = true;
      t.react('oops');
      t.puff('؟');
    }
    if (t) t.tick();
  }

  g.HakimPlay = { track: track, answer: answer, burst: burst, scenes: SCENES, _active: function () { return active; } };
})(window);
