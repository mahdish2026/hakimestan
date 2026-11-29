/* 🐎 لشکرکشی فتح کهن — نقشهٔ مسیر یادگیری با سپاه سواره
   ------------------------------------------------------------------
   الگوگرفته از «سفر جاده‌ای» ایران‌گرد (games/iran-geography/roadtrip.js):
   به‌جای ماشین، سپاهی با درفش و سه سوار از شهری به شهر دیگر می‌تازد؛
   دوربین سپاه را دنبال می‌کند، گردوخاک بلند می‌شود، جاده پشت سر سپاه
   طلایی می‌شود و شهر مقصد با انفجار نور باز می‌شود.
   صدا: طبل جنگی + سم اسب + کرنای آغاز حرکت، همه با Web Audio (بدون فایل).
   نقشه از دادهٔ دقیق Natural Earth همان بازی ایران‌گرد (map-geo.js) ساخته می‌شود.

   API:
     KohanMarch.march(from, to, opts) → Promise   (پس از ورود سپاه یا رد شدن)
     KohanMarch.view(at, opts)        → Promise   (فقط نمایش نقشه و جایگاه سپاه)
   opts: { conquered:number[], getAudioCtx:()=>AudioContext, duck:(on)=>void }
*/
(function (global) {
  'use strict';

  const SVGNS = 'http://www.w3.org/2000/svg';
  const SOUND_KEY = 'kohan_march_sound';
  const G = global.IranGeoMap || null;

  /* مختصات شهرها روی همان تصویر مرکاتور نقشهٔ ایران‌گرد
     (برازش‌شده با پایتخت‌های استان‌ها؛ خطای کمتر از یک واحد) */
  const STOPS = [
    { name: 'ری', epi: 'شهر زکریای رازی', icon: '🏛️', x: 247.5, y: 152.4, tag: 'left',
      fact: 'ری، از کهن‌ترین شهرهای ایران و زادگاه زکریای رازی، کاشف الکل.' },
    { name: 'نیشابور', epi: 'شهر خیام و عطار', icon: '📚', x: 375.0, y: 139.0, tag: 'below',
      fact: 'نیشابور، شهر خیام و عطار؛ سر راه بزرگ خراسان در جادهٔ ابریشم.' },
    { name: 'اصفهان', epi: 'شهر درس‌های ابن‌سینا', icon: '🕌', x: 251.7, y: 214.1, tag: 'below',
      fact: 'اصفهان، جایی که ابن‌سینا سال‌ها در آن درس داد و کتاب نوشت.' },
    { name: 'مراغه', epi: 'شهر رصدخانهٔ خواجه نصیر', icon: '🔭', x: 157.5, y: 113.5, tag: 'below',
      fact: 'مراغه، شهر رصدخانهٔ بزرگ خواجه نصیرالدین طوسی.' },
    { name: 'سمرقند', epi: 'شهر رصدخانهٔ الغ‌بیگ', icon: '🏟️', x: 512.0, y: 63.2, tag: 'belowleft', park: 'left',
      fact: 'سمرقند در ماوراءالنهر، شهر رصدخانهٔ الغ‌بیگ و جمشید کاشانی.' },
    { name: 'نبرد پایانی', epi: 'آزمون بزرگ دانایی', icon: '⚔️', x: 252.0, y: 178.0, tag: 'right', final: true,
      fact: 'میدان نبرد پایانی: همهٔ دانسته‌هایت را به میدان بیاور!' }
  ];

  /* جاده‌ها؛ مسیر مراغه ← سمرقند از جنوب دریای خزر و راه خراسان می‌گذرد */
  const ROADS = [
    'M247.5,152.4 Q312,166 375,139',
    'M375,139 Q338,206 251.7,214.1',
    'M251.7,214.1 Q176,188 157.5,113.5',
    'M157.5,113.5 C222,160 410,160 512,63.2',
    'M512,63.2 C452,126 336,196 252,178'
  ];

  /* فاصلهٔ تقریبی هر منزل (کیلومتر، خط مستقیم میان دو شهر) — برای شمارندهٔ راه و پیام رسیدن */
  const DIST = [650, 750, 700, 1800, 1500];
  const ORD = ['نخست', 'دوم', 'سوم', 'چهارم', 'پنجم', 'ششم'];

  const BASE_VB = [114, 28, 410, 330];

  /* ───────────── ابزارها ───────────── */
  const reduced = () => !!((global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches) ||
    (global.document && document.documentElement.classList.contains('hk-reduce-motion')));
  /* دستگاه‌های ضعیف: ستون سواران پشتی، ابرها و پرندگان حذف می‌شوند تا صحنه روان بماند */
  const lowPower = () => {
    try {
      const n = global.navigator || {};
      return (n.hardwareConcurrency && n.hardwareConcurrency <= 2) || (n.deviceMemory && n.deviceMemory <= 1) || !!(n.connection && n.connection.saveData);
    } catch (_) { return false; }
  };
  let lite = false;
  const soundPref = () => { try { return localStorage.getItem(SOUND_KEY) !== '0'; } catch (_) { return true; } };
  const setSoundPref = (on) => { try { localStorage.setItem(SOUND_KEY, on ? '1' : '0'); } catch (_) {} };
  const fa = (n) => String(n).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function mountains(points, cls, step) {
    if (!points) return '';
    const pts = String(points).trim().split(/\s+/).map((p) => p.split(',').map(Number));
    let out = '';
    for (let i = 0; i < pts.length; i += step) {
      const [x, y] = pts[i];
      if (!isFinite(x) || !isFinite(y)) continue;
      const h = 5 + (i % 3) * 1.4;
      out += `<path class="${cls}" d="M${(x - 5).toFixed(1)},${(y + 3).toFixed(1)} L${x.toFixed(1)},${(y + 3 - h).toFixed(1)} L${(x + 5).toFixed(1)},${(y + 3).toFixed(1)} Z"/>`;
    }
    return out;
  }

  /* ───────────── سوار و اسب (چهارنعل واقعی) ───────────── */
  /* اسب با پاهای دومفصلی (ران + ساق) که با الگوی «چهارنعل» چهارضربی حرکت می‌کنند:
     دو پای عقب پشت سر هم زمین را می‌زنند، بعد دو پای جلو، سپس لحظهٔ پرواز.
     سر و گردن هم‌زمان با گام بالا و پایین می‌رود، دم و یال در باد موج می‌خورند،
     سوار جلو خم شده و تکان‌ها را با بدنش می‌گیرد و شنلش پشت سرش می‌رقصد.
     طراحی در مقیاس ×۴ و سپس کوچک‌سازی؛ مبدأ = زیر سم‌ها، رو به راست. */
  function leg(cls, x, y, far, front) {
    // ران از مفصل شانه/لگن، ساق از زانو/مچ؛ هر دو حول مفصل خودشان می‌چرخند
    const thigh = front
      ? '<path class="kh-limb" d="M-3.4,-2 C-3.8,4 -2.6,10 -1.6,14 L1.8,14 C2.6,9 3.2,3 3.2,-2 Z"/>'
      : '<path class="kh-limb" d="M-4.6,-3 C-5.2,4 -3,9 -0.6,13.6 L2.4,13 C2.2,8 3.6,3 4.2,-3 Z"/>';
    const shin = '<path class="kh-limb" d="M-1.3,0 L-1.1,11.2 L1.1,11.2 L1.4,0 Z"/><path class="kh-hoof" d="M-1.8,11 L2,11 L2.8,13.4 L-1.9,13.4 Z"/>';
    return `<g transform="translate(${x} ${y})" class="${far ? 'kh-far' : ''}"><g class="kh-thigh ${cls}">${thigh}<g transform="translate(0.2 13.6)"><g class="kh-shin ${cls}s">${shin}</g></g></g></g>`;
  }
  function horseman(cls, dx, dy, sc, lance, extra) {
    return `<g class="km-rider ${cls}" transform="translate(${dx} ${dy}) scale(${sc})"><g class="km-bob">
      <g transform="scale(.25)">
        <g class="kh-horse">
          ${leg('kh-hf2', 9.5, -28, true, true)}
          ${leg('kh-hh2', -18.5, -29, true, false)}
          <g class="kh-tail"><path class="kh-mane" d="M-23,-37 C-30,-38 -35,-33 -38,-25 C-39.5,-21 -38,-17 -36.5,-15 C-35.6,-21 -32,-27 -24,-31 Z"/></g>
          <path class="kh-body" d="M-25,-34 C-25,-42 -16,-44.5 -5,-42.5 C4,-41 10,-42.8 15,-41 C21.5,-38.5 22.5,-29.5 16.5,-25.8 C7,-22.4 -7,-23.2 -15.5,-24.2 C-23.5,-25 -25.6,-29 -25,-34 Z"/>
          <path class="kh-shade" d="M-23,-28 C-14,-24.6 4,-24 16,-26.6 C12,-23.4 -6,-22.8 -15.5,-24.2 C-20,-24.8 -22.4,-26 -23,-28 Z"/>
          <path class="kh-shine" d="M-18,-40.6 C-10,-42.8 2,-41.4 9,-41.2" />
          <g class="kh-neck">
            <path class="kh-body" d="M8.5,-40.5 C12,-50 16.6,-57 21.6,-61.4 L27,-58.6 C26.4,-51.6 24.6,-43 20.6,-33 C16,-33.4 11,-36 8.5,-40.5 Z"/>
            <path class="kh-body" d="M20.6,-62.2 C24,-65.4 30.6,-63.2 37.4,-55.6 C38.9,-53.6 37.6,-51.2 35.2,-51.8 L27.4,-53.6 C24.6,-54.6 21.6,-57.4 20.6,-62.2 Z"/>
            <path class="kh-body" d="M21.6,-61.6 L22.4,-67.2 L25,-62 Z"/>
            <path class="kh-mane kh-mane-flow" d="M9,-41.4 C12.4,-50.6 17,-57.8 22,-62.4 L19.2,-55.8 C17,-52 13.4,-47 12.6,-39.6 Z"/>
            <circle class="kh-eye" cx="27.4" cy="-58.4" r="1.05"/>
            <path class="kh-rein" d="M34,-53.4 C26,-50 14,-48 5,-47.6"/>
          </g>
          <path class="kh-cloth" d="M-10.8,-43.6 L4.4,-43.4 L5.4,-34.6 C0,-32.8 -6,-32.8 -11.6,-34.4 Z"/>
          <path class="kh-cloth-edge" d="M-11.6,-34.4 C-6,-32.8 0,-32.8 5.4,-34.6"/>
          ${leg('kh-hf1', 12.5, -28, false, true)}
          ${leg('kh-hh1', -15.5, -29, false, false)}
        </g>
        <g class="kh-rider">
          <g class="kh-cape"><path class="km-cloak" d="M-3,-60 C-10,-58 -16,-52 -21,-44 C-16,-46 -12,-46.4 -8.4,-45 C-7,-50 -5,-55 -3,-60 Z"/></g>
          <path class="kh-boot" d="M-1.6,-46 C0.6,-41 3,-37.2 2.6,-32.6 L6.2,-32.2 C6.6,-37.6 4.4,-42.6 2.4,-46.4 Z"/>
          <path class="km-tunic" d="M-4.4,-44.6 L4.6,-44.6 C5.2,-50 4.8,-56 2.8,-61.8 L-1.8,-62.2 C-3.8,-56 -4.8,-50 -4.4,-44.6 Z"/>
          <path class="kh-belt" d="M-4.5,-48.6 L4.9,-48.6 L4.8,-46.8 L-4.6,-46.8 Z"/>
          <path class="kh-arm" d="M1.8,-58.6 C5,-55 7.6,-51 9.6,-48.4"/>
          <circle class="km-face-skin" cx="2.2" cy="-66" r="4.2"/>
          <path class="kh-beard" d="M1.4,-63.6 C2.8,-61.2 5.6,-61.4 6.4,-64.2 C5,-63.4 3.2,-63.2 1.4,-63.6 Z"/>
          <path class="km-helmet" d="M-2.3,-66.4 C-2.4,-72 6.8,-72 6.7,-66.4 Z M2.2,-75.6 L1.2,-71.4 L3.2,-71.4 Z"/>
          <path class="kh-mail" d="M-2.4,-66.4 C-3.2,-63 -2.6,-61.4 -1.4,-60.6 L0.2,-63.4 Z"/>
        </g>
      </g>
      ${lance ? '<line class="km-lance" x1="-2.4" y1="-10.5" x2="6.2" y2="-24.5"/><path class="km-lance-tip" d="M6.2,-24.5 L7.3,-27.1 L5.3,-25.1 Z"/><path class="km-pennant" d="M5.6,-23.6 L1.4,-24.6 L4.9,-22.4 Z"/>' : ''}
      ${extra || ''}
    </g></g>`;
  }

  /* ───────────── سپاه (درفش‌دار + دو سوار) ───────────── */
  function armySvg() {
    return `<g class="km-army" id="kmArmy" aria-hidden="true">
      <ellipse class="km-army-shadow" cx="-2" cy="0.6" rx="16" ry="2.6"/>
      <g class="km-face" id="kmFace">
        ${horseman('km-r3', -10, -3.2, 0.72, true)}
        ${horseman('km-r1', 0, 0, 1, false, `<g class="km-flag">
          <line x1="2.6" y1="-12.2" x2="-1" y2="-31" class="km-pole"/>
          <circle cx="-1.05" cy="-31.6" r="1.2" class="km-pole-top"/>
          <path class="km-banner" d="M-0.8,-30.2 C-4.6,-31.4 -8.6,-28.6 -12.4,-29.4 L-9.6,-26.6 L-12.6,-23.6 C-8.6,-23 -4.6,-25.4 -0.3,-23.6 Z"/>
          <path class="km-banner-stripe" d="M-0.7,-28.2 C-3,-28.8 -5.4,-27.4 -7.6,-27.6 C-5.4,-26.4 -3,-26.4 -0.5,-25.6 Z"/>
        </g>`)}
        ${horseman('km-r2', -11, 2.4, 0.72, true)}
      </g>
    </g>`;
  }

  /* ستون سواران پشتی: پشت سر درفش‌دار روی همان جاده می‌تازند تا سپاه بزرگ دیده شود */
  const FOLLOW = [
    { cls: 'km-r2', lag: 19, sc: 0.78 },
    { cls: 'km-r4', lag: 29, sc: 0.74 },
    { cls: 'km-r3', lag: 39, sc: 0.7 }
  ];
  function followSvg() {
    return FOLLOW.map((f, i) => `<g class="km-army km-follow" id="kmF${i}" aria-hidden="true" style="display:none">
      <ellipse class="km-army-shadow" cx="-1" cy="0.6" rx="8" ry="1.6"/>
      <g class="km-face">${horseman(f.cls, 0, 0, f.sc, true)}</g></g>`).join('');
  }

  function stopSvg(i) {
    const s = STOPS[i];
    const lw = s.name.length * 4.6 + 12;
    let tx = 0, ty = 19, anchor = 'middle';
    if (s.tag === 'left') { tx = -14 - lw / 2; ty = 4; }
    if (s.tag === 'right') { tx = 14 + lw / 2; ty = 4; }
    if (s.tag === 'belowleft') { tx = 8 - lw / 2; ty = 19; }
    return `<g class="km-stop" id="kmStop${i}" data-stop="${i}" transform="translate(${s.x} ${s.y})">
      <circle class="km-stop-glow" r="16"/>
      <circle class="km-stop-ring" r="10.5"/>
      <circle class="km-stop-dot" r="9"/>
      <text class="km-stop-icon" text-anchor="middle" y="3.6">${s.icon}</text>
      <g class="km-stop-lock" transform="translate(7.5 -7.5)"><circle r="4.6"/><path class="km-lock-shackle" d="M-1.5,-0.6 V-1.9 A1.5,1.5 0 0 1 1.5,-1.9 V-0.6"/><rect class="km-lock-body" x="-2.3" y="-0.7" width="4.6" height="3.4" rx=".6"/></g>
      <g class="km-stop-crown" transform="translate(0 -13)"><path d="M-5,2.4 L-5.6,-2.6 L-2.6,0 L0,-3.8 L2.6,0 L5.6,-2.6 L5,2.4 Z"/><circle cx="0" cy="-4.4" r=".9"/><circle cx="-5.6" cy="-3.2" r=".7"/><circle cx="5.6" cy="-3.2" r=".7"/></g>
      <g class="km-stop-num" transform="translate(-8 -8)"><circle r="4"/><text text-anchor="middle" y="1.7">${fa(i + 1)}</text></g>
      <g class="km-tag" transform="translate(${tx} ${ty})"><rect x="${-lw / 2}" y="-6.5" width="${lw}" height="12" rx="6"/><text text-anchor="${anchor}" y="2.6">${esc(s.name)}</text></g>
    </g>`;
  }

  function mapSvg() {
    const W = G ? G.W : 520, H = G ? G.H : 400;
    const land = G ? `
        <path class="km-neighbors" d="${G.neighbors}"/>
        <path class="km-land-shadow" d="${G.iran}" transform="translate(1.4 2.2)"/>
        <path class="km-land" d="${G.iran}"/>
        ${G.kavir ? `<ellipse class="km-desert" cx="${G.kavir[0]}" cy="${G.kavir[1]}" rx="38" ry="16"/>` : ''}
        ${G.lut ? `<ellipse class="km-desert" cx="${G.lut[0]}" cy="${G.lut[1]}" rx="21" ry="31"/>` : ''}
        <g class="km-rivers">${['karun', 'zayandeh', 'sefidrud', 'aras'].filter((r) => G[r]).map((r) => `<polyline class="km-river" points="${G[r]}"/>`).join('')}</g>
        <g class="km-mts">${mountains(G.zagros, 'km-mt', 2)}${mountains(G.alborz, 'km-mt km-mt-snow', 2)}</g>`
      : `<rect class="km-land" x="120" y="60" width="335" height="300" rx="40"/>`;
    const roads = ROADS.map((d, k) => `
        <path class="km-road-bed" d="${d}"/>
        <path class="km-road" id="kmRoad${k}" d="${d}"/>
        <path class="km-road-done" id="kmRoadDone${k}" d="${d}"/>`).join('');
    // امواج و کشتی‌های کوچک دریا، مثل نقشه‌های دست‌نگار کهن
    const waves = [[218, 84], [262, 92], [247, 104], [205, 300], [262, 296], [300, 316], [178, 292]]
      .map(([x, y]) => `<path class="km-wave" d="M${x},${y} q2.5,-2.4 5,0 t5,0"/>`).join('');
    const ship = (x, y, k) => `<g class="km-ship km-ship${k}" transform="translate(${x} ${y})"><g class="km-ship-in"><path class="km-hull" d="M-6,0 L6,0 L4,2.8 L-4,2.8 Z"/><path class="km-mast" d="M0,0 V-9"/><path class="km-sail" d="M0.4,-8.4 C4.6,-7 4.8,-3 0.4,-1.4 Z"/><path class="km-sail2" d="M-0.4,-7.4 C-3.4,-6 -3.4,-3.2 -0.4,-2 Z"/></g></g>`;
    const tents = [[229, 139], [237, 136], [233, 144]].map(([x, y]) => `<path class="km-tent" d="M${x - 3.5},${y + 2.5} L${x},${y - 3} L${x + 3.5},${y + 2.5} Z"/>`).join('');
    return `<svg class="km-svg" id="kmSvg" viewBox="${BASE_VB.join(' ')}" role="img" aria-label="نقشهٔ لشکرکشی فتح کهن: ری، نیشابور، اصفهان، مراغه، سمرقند و نبرد پایانی">
      <defs>
        <radialGradient id="kmVignette" cx="50%" cy="50%" r="70%"><stop offset=".62" stop-color="#3a2108" stop-opacity="0"/><stop offset="1" stop-color="#3a2108" stop-opacity=".55"/></radialGradient>
        <linearGradient id="kmSea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f6f86"/><stop offset="1" stop-color="#1d4c63"/></linearGradient>
        <linearGradient id="kmLandG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f3e2b3"/><stop offset=".6" stop-color="#ecd49a"/><stop offset="1" stop-color="#e2c27e"/></linearGradient>
        <radialGradient id="kmRayG"><stop offset="0" stop-color="#fff3b0" stop-opacity=".9"/><stop offset="1" stop-color="#f5c842" stop-opacity="0"/></radialGradient>
        <radialGradient id="kmGlowG"><stop offset="0" stop-color="#ffe9a3" stop-opacity=".95"/><stop offset="1" stop-color="#ffe9a3" stop-opacity="0"/></radialGradient>
      </defs>
      <g id="kmWorld">
        <rect class="km-sea" x="${BASE_VB[0] - 20}" y="${BASE_VB[1] - 20}" width="${W - BASE_VB[0] + 40}" height="${H}"/>
        ${land}
        <text class="km-sea-label" x="240" y="62" text-anchor="middle">دریای خزر</text>
        <text class="km-sea-label" x="234" y="318" text-anchor="middle">خلیج فارس</text>
        <text class="km-area" x="468" y="46" text-anchor="middle">ماوراءالنهر</text>
        <text class="km-area" x="338" y="200" text-anchor="middle">دشت کویر</text>
        <g class="km-waves" aria-hidden="true">${waves}${ship(236, 96, 1)}${ship(281, 307, 2)}</g>
        <g class="km-tents" aria-hidden="true">${tents}</g>
        <g class="km-roads">${roads}</g>
        <path class="km-preview" id="kmPreview" d="M0,0"/>
        <g id="kmFx"></g>
        <g id="kmTarget"></g>
        <g class="km-stops">${STOPS.map((_, i) => stopSvg(i)).join('')}</g>
        <g id="kmCamp"></g>
        <g id="kmPuffs"></g>
        ${followSvg()}
        ${armySvg()}
        <g class="km-compass" transform="translate(146 330)" aria-hidden="true"><circle r="12"/><path d="M0,-10 L2.8,0 L0,10 L-2.8,0 Z" class="km-compass-n"/><text y="-14" text-anchor="middle">ش</text></g>
      </g>
      <rect class="km-vignette" x="${BASE_VB[0]}" y="${BASE_VB[1]}" width="${BASE_VB[2]}" height="${BASE_VB[3]}" fill="url(#kmVignette)" pointer-events="none"/>
    </svg>`;
  }

  /* ───────────── پوسته (مودال) ───────────── */
  let root = null, svg = null, busy = false, finish = null, raf = 0, timers = [];
  let lastFocus = null;

  function ensureRoot() {
    if (root && root.isConnected) return root;
    root = document.createElement('div');
    root.className = 'km-overlay';
    root.id = 'kohanMarch';
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    root.setAttribute('aria-labelledby', 'kmTitle');
    root.hidden = true;
    root.innerHTML = `
      <div class="km-box">
        <div class="km-head">
          <h2 class="km-title" id="kmTitle">🐎 لشکرکشی</h2>
          <button type="button" class="km-sound" id="kmSound" aria-pressed="true" title="صدای طبل و سم اسب">🔊</button>
        </div>
        <div class="km-stage" id="kmStage">${mapSvg()}
          <div class="km-sky" aria-hidden="true"><i class="km-cloud km-cloud1"></i><i class="km-cloud km-cloud2"></i><i class="km-cloud km-cloud3"></i>
            <svg class="km-birds" viewBox="0 0 60 24"><path d="M2,10 q4,-5 8,0 q4,-5 8,0"/><path d="M18,3 q3,-4 6,0 q3,-4 6,0"/><path d="M22,18 q3,-4 6,0 q3,-4 6,0"/><path d="M38,9 q2.5,-3.4 5,0 q2.5,-3.4 5,0"/></svg></div>
          <div class="km-rays" aria-hidden="true"></div>
          <div class="km-bar km-bar-top" aria-hidden="true"><span id="kmBarTop"></span></div>
          <div class="km-bar km-bar-bot" aria-hidden="true"><span id="kmBarBot"></span><i class="km-trip"><b id="kmTrip"></b></i></div>
          <div class="km-scroll" aria-hidden="true"><i class="km-sheet km-sheet-r"><b class="km-rod"></b></i><i class="km-sheet km-sheet-l"><b class="km-rod"></b></i></div>
          <div class="km-card" id="kmCard" aria-hidden="true"><small id="kmCardKicker"></small><strong id="kmCardName"></strong><em id="kmCardEpi"></em></div>
          <div class="km-arrive" id="kmArrive" aria-hidden="true"><b id="kmArriveMain"></b><small id="kmArriveSub"></small></div>
        </div>
        <p class="km-caption" id="kmCaption" aria-live="polite"></p>
        <div class="km-legs" id="kmLegs" aria-hidden="true">${STOPS.map((s, i) => `<span class="km-leg" data-leg="${i}">${s.icon}</span>`).join('<i></i>')}</div>
        <div class="km-actions">
          <button type="button" class="km-btn km-skip" id="kmSkip">⏭ رد شدن</button>
          <button type="button" class="km-btn km-go" id="kmGo" hidden>⚔️ ورود به شهر</button>
        </div>
      </div>`;
    document.body.appendChild(root);
    svg = root.querySelector('#kmSvg');
    root.querySelector('#kmSkip').addEventListener('click', () => skip());
    root.querySelector('#kmGo').addEventListener('click', () => close());
    const sb = root.querySelector('#kmSound');
    const paint = () => { const on = soundPref(); sb.textContent = on ? '🔊' : '🔇'; sb.setAttribute('aria-pressed', String(on)); sb.setAttribute('aria-label', on ? 'خاموش کردن صدای سپاه' : 'روشن کردن صدای سپاه'); };
    paint();
    sb.addEventListener('click', () => { setSoundPref(!soundPref()); paint(); if (!soundPref()) audio.stop(); });
    root.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); if (busy) skip(); else close(); }
      if (e.key === 'Tab') {
        const f = Array.from(root.querySelectorAll('button:not([hidden])'));
        if (!f.length) return;
        const i = f.indexOf(document.activeElement);
        if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
      }
    });
    return root;
  }

  function q(sel) { return root.querySelector(sel); }
  function later(fn, ms) { const t = setTimeout(fn, ms); timers.push(t); return t; }
  function clearAll() { timers.forEach(clearTimeout); timers = []; if (raf) cancelAnimationFrame(raf); raf = 0; }

  /* وضعیت شهرها و جاده‌ها */
  function paintState(at, conquered, revealUpTo) {
    const done = new Set(conquered || []);
    STOPS.forEach((_, i) => {
      const g = q('#kmStop' + i);
      if (!g) return;
      g.classList.toggle('is-conquered', done.has(i));
      g.classList.toggle('is-current', i === at);
      g.classList.toggle('is-passed', i < at && !done.has(i));
      g.classList.toggle('is-locked', i > at);
    });
    ROADS.forEach((_, k) => {
      const p = q('#kmRoadDone' + k);
      if (!p) return;
      const L = p.getTotalLength();
      p.style.strokeDasharray = L + ' ' + L;
      p.style.strokeDashoffset = k < revealUpTo ? '0' : String(L);
      q('#kmRoad' + k).classList.toggle('is-open', k < revealUpTo + 1);
    });
    root.querySelectorAll('.km-legs i').forEach((el, j) => el.classList.toggle('is-done', j < at));
    root.querySelectorAll('.km-leg').forEach((el) => {
      const i = Number(el.dataset.leg);
      el.classList.toggle('is-done', done.has(i));
      el.classList.toggle('is-now', i === at);
    });
  }

  function placeArmy(x, y, faceRight) {
    const a = q('#kmArmy');
    if (a) a.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)})`);
    const f = q('#kmFace');
    // سواران رو به راست کشیده شده‌اند؛ هنگام حرکت به چپ قرینه می‌شوند
    if (f) f.setAttribute('transform', faceRight ? '' : 'scale(-1 1)');
  }
  function parkAt(i) {
    const s = STOPS[i];
    const right = s.park === 'left';
    placeArmy(s.x + (right ? -22 : 22), s.y + 6, right);
    q('#kmArmy').classList.add('is-parked');
  }

  /* گردوخاک: ابرهای نرم که از زیر سم‌ها به عقب پرتاب می‌شوند و پخش می‌گردند */
  function puff(x, y, dir) {
    const layer = q('#kmPuffs');
    if (!layer || layer.childNodes.length > 34) return;
    const back = dir === undefined ? -1 : dir;
    for (let k = 0; k < 2; k++) {
      const c = document.createElementNS(SVGNS, 'circle');
      const small = k === 1;
      c.setAttribute('cx', (x + (Math.random() - 0.5) * 5).toFixed(1));
      c.setAttribute('cy', (y + 3.6 + Math.random() * 2.2).toFixed(1));
      c.setAttribute('r', (small ? 0.9 + Math.random() * 0.7 : 1.5 + Math.random() * 1.4).toFixed(1));
      c.setAttribute('class', 'km-puff' + (small ? ' is-small' : ''));
      c.style.setProperty('--px', (back * (1 + Math.random() * 2.4)).toFixed(1) + 'px');
      layer.appendChild(c);
      setTimeout(() => c.remove(), 1150);
    }
  }
  function burst(x, y, final) {
    const fx = q('#kmFx');
    if (!fx) return;
    const g = document.createElementNS(SVGNS, 'g');
    g.setAttribute('transform', `translate(${x} ${y})`);
    g.setAttribute('class', 'km-burst' + (final ? ' is-final' : ''));
    // پرتوهای خورشیدی پشت شهر + دو حلقهٔ موج + جرقه‌ها و نوارهای رنگی
    let rays = '';
    for (let k = 0; k < 12; k++) rays += `<path d="M-1.6,-7 L0,-34 L1.6,-7 Z" transform="rotate(${k * 30})"/>`;
    let inner = `<circle class="km-burst-glow" r="26" fill="url(#kmRayG)"/><g class="km-sun"><g class="km-sun-in">${rays}</g></g><circle r="16" class="km-burst-ring"/><circle r="16" class="km-burst-ring km-burst-ring2"/>`;
    const n = lite ? 10 : 18;
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2, d = 24 + (k % 3) * 7;
      inner += `<circle class="km-spark" r="${k % 3 ? 1.3 : 1.9}" style="--dx:${(Math.cos(a) * d).toFixed(1)}px;--dy:${(Math.sin(a) * d).toFixed(1)}px;--c:${['#f5c842', '#fff3b0', '#e74c3c', '#2ecc71', '#5dade2'][k % 5]}"/>`;
    }
    if (!lite) {
      for (let k = 0; k < 8; k++) {
        const x = (k - 3.5) * 6;
        inner += `<rect class="km-ribbon" x="${x.toFixed(1)}" y="-30" width="1.6" height="3.2" rx=".4" style="--c:${['#f5c842', '#e74c3c', '#fff3b0', '#2ecc71'][k % 4]};--dx:${((k % 2 ? 1 : -1) * (3 + k)).toFixed(1)}px;animation-delay:${(k * 0.06).toFixed(2)}s"/>`;
      }
    }
    g.innerHTML = inner;
    fx.appendChild(g);
    setTimeout(() => g.remove(), 2200);
  }

  /* درفش سپاه بر دروازهٔ شهر برافراشته می‌شود و دو خیمهٔ اردو کنارش برپا می‌شود */
  function plantCamp(i) {
    const layer = q('#kmCamp');
    if (!layer) return;
    const s = STOPS[i];
    const g = document.createElementNS(SVGNS, 'g');
    g.setAttribute('class', 'km-camp');
    g.setAttribute('transform', `translate(${(s.x + 10).toFixed(1)} ${(s.y - 3).toFixed(1)})`);
    g.innerHTML = `<path class="km-camp-tent" d="M-3,8 L1,1.6 L5,8 Z"/><path class="km-camp-tent km-camp-tent2" d="M3,9 L6.6,3.4 L10.2,9 Z"/>
      <line class="km-camp-pole" x1="0" y1="8" x2="0" y2="-16"/><circle class="km-pole-top" cx="0" cy="-16.6" r="1"/>
      <g class="km-camp-flag"><path class="km-camp-banner" d="M0.4,-15.6 C4,-16.6 7.6,-14.2 11,-15 L8.6,-12.2 L11.2,-9.4 C7.6,-8.8 4,-11 0.4,-9.6 Z"/><circle class="km-camp-sun" cx="5" cy="-12.4" r="1.4"/></g>`;
    layer.appendChild(g);
  }

  /* نشانهٔ مقصد: حلقه‌های تپنده روی شهر بعدی تا سپاه برسد */
  function showTarget(i, on) {
    const t = q('#kmTarget');
    if (!t) return;
    if (!on) { t.innerHTML = ''; return; }
    const s = STOPS[i];
    t.innerHTML = `<g transform="translate(${s.x} ${s.y})" class="km-target"><circle r="13" class="km-target-ring"/><circle r="13" class="km-target-ring km-target-ring2"/></g>`;
  }
  /* پیش‌نمایش مسیر: جاده از شهر مبدأ تا مقصد با نوری طلایی کشیده می‌شود */
  function drawPreview(k) {
    const pv = q('#kmPreview');
    if (!pv || !ROADS[k]) return;
    pv.setAttribute('d', ROADS[k]);
    const L = pv.getTotalLength();
    pv.classList.remove('is-ants', 'is-drawing');
    pv.style.strokeDasharray = L + ' ' + L;
    pv.style.strokeDashoffset = String(L);
    void pv.getBoundingClientRect();
    pv.classList.add('is-drawing');
    pv.style.strokeDashoffset = '0';
    later(() => { pv.classList.remove('is-drawing'); pv.style.strokeDasharray = ''; pv.style.strokeDashoffset = ''; pv.classList.add('is-ants'); }, 950);
  }
  function hidePreview() {
    const pv = q('#kmPreview');
    if (pv) { pv.classList.remove('is-ants', 'is-drawing'); pv.setAttribute('d', 'M0,0'); pv.style.strokeDasharray = ''; pv.style.strokeDashoffset = ''; }
  }

  /* ───────────── دوربین ───────────── */
  let cam = [0, 0, 1], camLast = 0;
  function applyCam() {
    if (!svg) return;
    if (Math.abs(cam[2] - 1) < 0.002 && Math.abs(cam[0]) < 0.01 && Math.abs(cam[1]) < 0.01) { svg.style.transform = ''; return; }
    svg.style.transform = `translate(${cam[0].toFixed(3)}%, ${cam[1].toFixed(3)}%) scale(${cam[2].toFixed(4)})`;
  }
  function camTarget(x, y, zoom) {
    const fx = (x - BASE_VB[0]) / BASE_VB[2], fy = (y - BASE_VB[1]) / BASE_VB[3];
    const clamp = (v) => Math.min(0, Math.max((1 - zoom) * 100, v));
    return [clamp((0.5 - fx * zoom) * 100), clamp((0.5 - fy * zoom) * 100), zoom];
  }
  function camEase(target, now, tau) {
    const dt = camLast ? Math.min(100, now - camLast) : 16;
    camLast = now;
    const k = 1 - Math.exp(-dt / (tau || 220));
    for (let n = 0; n < 3; n++) cam[n] += (target[n] - cam[n]) * k;
    applyCam();
  }
  function camTo(target, dur) {
    return new Promise((resolve) => {
      if (reduced()) { cam = target.slice(); applyCam(); resolve(); return; }
      const from = cam.slice(), t0 = performance.now();
      const step = (now) => {
        if (!root || root.hidden) { resolve(); return; }
        const t = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - t, 3);
        cam = from.map((v, n) => v + (target[n] - v) * e);
        applyCam();
        if (t < 1) raf = requestAnimationFrame(step); else resolve();
      };
      raf = requestAnimationFrame(step);
    });
  }

  /* ───────────── صدا: طبل جنگی + سم اسب + کرنا ───────────── */
  const audio = (function () {
    let opts = null, ac = null, master = null, noise = null, sched = 0, nextT = 0, step = 0, hoofT = 0;
    function ctx() {
      if (!soundPref()) return null;
      try {
        ac = (opts && opts.getAudioCtx) ? opts.getAudioCtx() : (ac || new (global.AudioContext || global.webkitAudioContext)());
        if (ac && ac.state === 'suspended') ac.resume().catch(() => {});
        return ac;
      } catch (_) { return null; }
    }
    function noiseBuf(a) {
      if (noise && noise.sampleRate === a.sampleRate) return noise;
      const len = Math.floor(a.sampleRate * 0.6);
      noise = a.createBuffer(1, len, a.sampleRate);
      const d = noise.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      return noise;
    }
    function bus(a) {
      if (master && master.context === a) return master;
      master = a.createGain();
      master.gain.value = 0.9;
      const comp = a.createDynamicsCompressor();
      master.connect(comp); comp.connect(a.destination);
      return master;
    }
    function drum(a, t, v) {
      const o = a.createOscillator(), g = a.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(118, t);
      o.frequency.exponentialRampToValueAtTime(46, t + 0.2);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.5 * v, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.42);
      o.connect(g); g.connect(bus(a)); o.start(t); o.stop(t + 0.45);
      const n = a.createBufferSource(), f = a.createBiquadFilter(), ng = a.createGain();
      n.buffer = noiseBuf(a); f.type = 'lowpass'; f.frequency.value = 900;
      ng.gain.setValueAtTime(0.22 * v, t); ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
      n.connect(f); f.connect(ng); ng.connect(bus(a)); n.start(t, Math.random() * 0.4, 0.12);
    }
    function hoof(a, t, v) {
      const n = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
      n.buffer = noiseBuf(a); f.type = 'bandpass'; f.frequency.value = 1300 + Math.random() * 500; f.Q.value = 2.2;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.32 * v, t + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
      n.connect(f); f.connect(g); g.connect(bus(a)); n.start(t, Math.random() * 0.5, 0.08);
      const o = a.createOscillator(), og = a.createGain();
      o.type = 'triangle'; o.frequency.setValueAtTime(260, t); o.frequency.exponentialRampToValueAtTime(120, t + 0.05);
      og.gain.setValueAtTime(0.09 * v, t); og.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
      o.connect(og); og.connect(bus(a)); o.start(t); o.stop(t + 0.07);
    }
    function horn(a, t, notes) {
      notes.forEach(([fq, d, off]) => {
        [1, 1.004].forEach((det) => {
          const o = a.createOscillator(), f = a.createBiquadFilter(), g = a.createGain(), lfo = a.createOscillator(), lg = a.createGain();
          o.type = 'sawtooth'; o.frequency.value = fq * det;
          lfo.frequency.value = 5.5; lg.gain.value = fq * 0.012; lfo.connect(lg); lg.connect(o.frequency);
          f.type = 'lowpass'; f.frequency.setValueAtTime(700, t + off); f.frequency.linearRampToValueAtTime(1500, t + off + 0.12);
          g.gain.setValueAtTime(0.0001, t + off);
          g.gain.exponentialRampToValueAtTime(0.06, t + off + 0.06);
          g.gain.setValueAtTime(0.06, t + off + d - 0.08);
          g.gain.exponentialRampToValueAtTime(0.0001, t + off + d);
          o.connect(f); f.connect(g); g.connect(bus(a));
          o.start(t + off); lfo.start(t + off); o.stop(t + off + d + 0.02); lfo.stop(t + off + d + 0.02);
        });
      });
    }
    function cymbal(a, t) {
      const n = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
      n.buffer = noiseBuf(a); f.type = 'highpass'; f.frequency.value = 5200;
      g.gain.setValueAtTime(0.16, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.6);
      n.connect(f); f.connect(g); g.connect(bus(a)); n.start(t);
    }
    // صدای باز شدن طومار: خش‌خش نرم کاغذ با فیلتر رونده
    function whoosh(a, t) {
      const n = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
      n.buffer = noiseBuf(a); f.type = 'bandpass'; f.Q.value = 0.9;
      f.frequency.setValueAtTime(400, t); f.frequency.exponentialRampToValueAtTime(2600, t + 0.5);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.14, t + 0.12); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.58);
      n.connect(f); f.connect(g); g.connect(bus(a)); n.start(t, 0, 0.6);
    }
    // سنج بزرگ (گونگ) هنگام رسیدن به دروازه
    function gong(a, t) {
      [[98, 0.22], [147, 0.1], [196.6, 0.07], [263, 0.04]].forEach(([fq, v]) => {
        const o = a.createOscillator(), g = a.createGain();
        o.type = 'sine'; o.frequency.value = fq;
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 2.2);
        o.connect(g); g.connect(bus(a)); o.start(t); o.stop(t + 2.3);
      });
    }
    // الگوی طبل رژه (هشتم‌ها): دووم . . دم دم . دم .
    const PATTERN = [1, 0, 0, 0.55, 0.65, 0, 0.55, 0];
    const EIGHTH = 0.2;
    function tick() {
      if (!ac) return;
      while (nextT < ac.currentTime + 0.25) {
        const v = PATTERN[step % PATTERN.length];
        if (v) drum(ac, nextT, v);
        nextT += EIGHTH; step++;
      }
      // تاخت سه‌ضربی سم اسب‌ها
      while (hoofT < ac.currentTime + 0.25) {
        hoof(ac, hoofT, 0.9); hoof(ac, hoofT + 0.075, 0.6); hoof(ac, hoofT + 0.15, 0.75);
        hoofT += 0.36 + Math.random() * 0.03;
      }
    }
    return {
      setOpts(o) { opts = o || null; },
      unroll() { const a = ctx(); if (!a) return; try { whoosh(a, a.currentTime + 0.02); } catch (_) {} },
      start() {
        const a = ctx(); if (!a) return;
        try {
          if (opts && opts.duck) opts.duck(true);
          const t = a.currentTime + 0.03;
          horn(a, t, [[196, 0.32, 0], [262, 0.62, 0.34]]);
          nextT = t + 0.9; hoofT = t + 0.95; step = 0;
          clearInterval(sched); sched = setInterval(tick, 60); tick();
        } catch (_) {}
      },
      stop() {
        clearInterval(sched); sched = 0;
        if (opts && opts.duck) opts.duck(false);
      },
      arrive(final) {
        this.stop();
        const a = ctx(); if (!a) return;
        try {
          const t = a.currentTime + 0.02;
          drum(a, t, 1); drum(a, t + 0.14, 0.7); drum(a, t + 0.28, 1);
          cymbal(a, t + 0.28); gong(a, t);
          horn(a, t + 0.3, final ? [[196, 0.25, 0], [247, 0.25, 0.26], [294, 0.7, 0.52]] : [[262, 0.22, 0], [330, 0.5, 0.24]]);
        } catch (_) {}
      }
    };
  })();

  /* ───────────── لشکرکشی ───────────── */
  function marchLeg(k) {
    return new Promise((resolve) => {
      const path = q('#kmRoad' + k), done = q('#kmRoadDone' + k);
      if (!path) { resolve(); return; }
      const L = path.getTotalLength();
      const dur = Math.min(4800, Math.max(2800, L * 13));
      const Lend = L > 60 ? L - 13 : L;
      const army = q('#kmArmy');
      army.classList.remove('is-parked');
      army.classList.add('is-marching');
      const fol = lite ? [] : FOLLOW.map((f, i) => q('#kmF' + i)).filter(Boolean);
      fol.forEach((g) => { g.style.display = ''; g.classList.add('is-marching', 'is-in'); });
      const km = DIST[k] || 0, trip = q('#kmTrip'), bot = q('#kmBarBot');
      let lastKm = -1;
      const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
      const t0 = performance.now();
      let lastPuff = 0, frames = 0, slow = 0, prev = t0;
      camLast = 0;
      const place = (g, pos, dy) => {
        const p = path.getPointAtLength(pos), b = path.getPointAtLength(Math.min(L, pos + 2));
        const right = b.x - p.x > -0.05;
        g.setAttribute('transform', `translate(${p.x.toFixed(2)} ${(p.y + dy).toFixed(2)})`);
        const f = g.__face || (g.__face = g.querySelector('.km-face'));
        const want = right ? '' : 'scale(-1 1)';
        if (f && g.__dir !== want) { g.__dir = want; f.setAttribute('transform', want); }
      };
      const frame = (now) => {
        if (!root || root.hidden) { resolve(); return; }
        // اگر دستگاه کند بود، جلوه‌های اضافه خاموش می‌شوند تا تاخت روان بماند
        if (!lite && frames < 40) { frames++; if (now - prev > 40) slow++; if (slow > 10) goLite(); }
        prev = now;
        const t = Math.min(1, (now - t0) / dur), e = ease(t);
        // سپاه پشت دروازهٔ شهر می‌ایستد، نه روی نشانهٔ شهر
        const pos = Lend * e;
        const p = path.getPointAtLength(pos);
        const a = path.getPointAtLength(Math.max(0, pos - 2)), b = path.getPointAtLength(Math.min(L, pos + 2));
        placeArmy(p.x, p.y + 1.5, b.x - a.x > 0.05);
        if (!lite) FOLLOW.forEach((f, i) => { if (fol[i]) place(fol[i], Math.max(0, pos - f.lag), 1.5 + (i % 2 ? -1.6 : 1.4)); });
        done.style.strokeDashoffset = String(L - pos);
        if (now - lastPuff > 70 && t > 0.02 && t < 0.97) { lastPuff = now; puff(p.x - (b.x - a.x) * 3, p.y - (b.y - a.y) * 3, b.x - a.x > 0.05 ? -1 : 1); }
        // دوربین کمی جلوتر از سپاه را نگاه می‌کند و وسط راه عقب می‌کشد تا وسعت راه دیده شود
        const ah = path.getPointAtLength(Math.min(L, pos + 16));
        const zoom = 2.05 - 0.38 * Math.sin(Math.PI * e);
        camEase(camTarget(p.x + (ah.x - p.x) * 0.6, p.y + (ah.y - p.y) * 0.6, zoom), now, 260);
        const kmNow = Math.round((km * e) / 10) * 10;
        if (kmNow !== lastKm) {
          lastKm = kmNow;
          if (bot) bot.textContent = `پیموده: ${fa(kmNow)} از ${fa(km)} کیلومتر`;
          if (trip) trip.style.transform = `scaleX(${e.toFixed(3)})`;
        }
        if (t < 1) raf = requestAnimationFrame(frame);
        else { army.classList.remove('is-marching'); resolve(); }
      };
      raf = requestAnimationFrame(frame);
    });
  }
  function goLite() {
    lite = true;
    if (root) root.classList.add('km-lite');
    FOLLOW.forEach((f, i) => { const g = q('#kmF' + i); if (g) { g.style.display = 'none'; g.classList.remove('is-marching', 'is-in'); } });
  }
  function hideFollowers() {
    FOLLOW.forEach((f, i) => { const g = root && q('#kmF' + i); if (g) { g.style.display = 'none'; g.classList.remove('is-marching', 'is-in'); } });
  }

  function arriveText(to, from) {
    const s = STOPS[to];
    const k = Math.min(from, to);
    const km = (from >= 0 && from !== to) ? DIST[k] : 0;
    const main = s.final ? '⚔️ سپاه به میدان نبرد پایانی رسید!' : `🚩 سپاه به دروازه‌های ${s.name} رسید!`;
    const sub = km ? `نزدیک ${fa(km)} کیلومتر راه — حدود ${fa(Math.round(km / 6))} فرسنگ` : s.epi;
    return [main, sub];
  }

  function showArrival(to, from) {
    const s = STOPS[to];
    const g = q('#kmStop' + to);
    if (g) { g.classList.add('is-unlocking'); later(() => g.classList.remove('is-unlocking'), 1300); }
    showTarget(to, false);
    hidePreview();
    if (!reduced()) burst(s.x, s.y, s.final);
    if (!q('#kmCamp').childNodes.length) plantCamp(to);
    audio.arrive(!!s.final);
    const [main, sub] = arriveText(to, from == null ? -1 : from);
    q('#kmArriveMain').textContent = main;
    q('#kmArriveSub').textContent = sub;
    const ban = q('#kmArrive');
    ban.classList.remove('show'); void ban.offsetWidth; ban.classList.add('show');
    const st = q('#kmStage');
    if (!reduced()) { st.classList.remove('is-shake'); void st.offsetWidth; st.classList.add('is-shake'); later(() => st.classList.remove('is-shake'), 600); }
  }

  /* کارت آغاز فصل و نوارهای سینمایی */
  function setCard(to, from) {
    const s = STOPS[to];
    q('#kmCardKicker').textContent = s.final ? 'منزل آخر' : `منزل ${ORD[to] || fa(to + 1)} از ${fa(STOPS.length)}`;
    q('#kmCardName').textContent = s.name;
    q('#kmCardEpi').textContent = s.epi || '';
    q('#kmBarTop').textContent = (from >= 0 && from !== to) ? `از ${STOPS[from].name} تا ${s.name}` : s.name;
    const k = Math.min(from, to), km = (from >= 0 && from !== to) ? DIST[k] : 0;
    q('#kmBarBot').textContent = km ? `پیموده: ${fa(0)} از ${fa(km)} کیلومتر` : (s.epi || '');
    q('#kmTrip').style.transform = 'scaleX(0)';
  }
  function setPhase(name, on) { if (root) root.classList.toggle(name, !!on); }

  function open(title, caption) {
    ensureRoot();
    clearAll();
    lastFocus = document.activeElement;
    q('#kmTitle').textContent = title;
    q('#kmCaption').textContent = caption;
    q('#kmArrive').classList.remove('show');
    q('#kmPuffs').innerHTML = '';
    q('#kmFx').innerHTML = '';
    q('#kmCamp').innerHTML = '';
    showTarget(0, false);
    hidePreview();
    hideFollowers();
    q('#kmStage').classList.remove('is-shake');
    lite = lite || lowPower();
    root.classList.toggle('km-lite', lite);
    root.classList.toggle('km-calm', reduced());
    ['km-cine', 'km-unroll', 'km-unrolled', 'km-carding'].forEach((c) => root.classList.remove(c));
    q('#kmGo').classList.remove('is-counting');
    cam = [0, 0, 1]; applyCam();
    root.hidden = false;
    document.body.classList.add('km-open');
    requestAnimationFrame(() => root.classList.add('show'));
  }

  function close() {
    if (!root || root.hidden) return;
    clearAll();
    audio.stop();
    busy = false;
    root.classList.remove('show', 'km-cine', 'km-unroll', 'km-unrolled', 'km-carding');
    hideFollowers();
    root.hidden = true;
    document.body.classList.remove('km-open');
    const f = finish; finish = null;
    if (lastFocus && lastFocus.focus && lastFocus.isConnected) { try { lastFocus.focus({ preventScroll: true }); } catch (_) {} }
    if (f) f();
  }

  let skipTo = null;
  function skip() { if (skipTo) skipTo(); else close(); }

  function arrivedUI(to, conquered, atGate) {
    busy = false;
    skipTo = null;
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    paintState(to, conquered, to);
    if (atGate) q('#kmArmy').classList.add('is-parked'); else parkAt(to);
    cam = [0, 0, 1]; applyCam();
    q('#kmSkip').hidden = true;
    const go = q('#kmGo');
    go.hidden = false;
    go.textContent = STOPS[to].final ? '⚔️ آغاز نبرد پایانی' : `⚔️ ورود به ${STOPS[to].name}`;
    go.focus({ preventScroll: true });
    setPhase('km-cine', false);
    hideFollowers();
    // اگر بازیکن دکمه را نزند، پس از چند ثانیه خودکار وارد شهر می‌شود؛ نوار زیر دکمه زمان باقی‌مانده را نشان می‌دهد
    go.classList.remove('is-counting'); void go.offsetWidth; go.classList.add('is-counting');
    later(close, 6500);
  }

  function march(from, to, opts) {
    opts = opts || {};
    if (!document.body || to < 0 || to >= STOPS.length) return Promise.resolve();
    if (busy) close();
    audio.setOpts(opts);
    const conquered = opts.conquered || [];
    const dest = STOPS[to];
    open(dest.final ? '⚔️ لشکرکشی به میدان نبرد پایانی' : `🐎 لشکرکشی به ${dest.name}`, dest.fact);
    q('#kmSkip').hidden = false;
    q('#kmGo').hidden = true;
    paintState(from, conquered, from);
    // شهر مقصد تا رسیدن سپاه قفل می‌ماند
    const destG = q('#kmStop' + to);
    destG.classList.add('is-locked'); destG.classList.remove('is-current');
    parkAt(from);
    setCard(to, from);
    q('#kmSkip').focus({ preventScroll: true });
    busy = true;
    return new Promise((resolve) => {
      finish = resolve;
      skipTo = () => { if (busy) { audio.stop(); setPhase('km-carding', false); setPhase('km-unroll', false); setPhase('km-unrolled', true); arrivedUI(to, conquered); showArrival(to, from); } else close(); };
      if (reduced() || from === to || from < 0) {
        // بدون حرکت: سپاه مستقیم در مقصد ظاهر می‌شود
        setPhase('km-unrolled', true);
        later(() => { if (!busy) return; arrivedUI(to, conquered); showArrival(to, from); }, 350);
        return;
      }
      const k = Math.min(from, to);
      const wait = (ms) => new Promise((r) => later(r, ms));
      // ۱) طومار نقشه باز می‌شود و کارت منزل نمایش داده می‌شود
      setPhase('km-carding', true);
      later(async () => {
        if (!busy) return;
        setPhase('km-unroll', true);
        audio.unroll();
        await wait(650);
        if (!busy) return;
        setPhase('km-unrolled', true);
        // ۲) مسیر با نور طلایی کشیده می‌شود و مقصد می‌تپد
        drawPreview(k);
        showTarget(to, true);
        await wait(650);
        if (!busy) return;
        setPhase('km-carding', false);
        setPhase('km-cine', true);
        // ۳) دوربین روی سپاه فرود می‌آید و کرنای حرکت نواخته می‌شود
        const s = STOPS[from];
        await camTo(camTarget(s.x, s.y, 2.05), 800);
        if (!busy) return;
        audio.start();
        await marchLeg(k);
        if (!busy) return;
        audio.stop();
        // ۴) رسیدن: دوربین روی دروازه نزدیک می‌شود، پرتوها و درفش برافراشته
        const d = STOPS[to];
        hideFollowers();
        await camTo(camTarget(d.x, d.y, 2.45), 420);
        if (!busy) return;
        showArrival(to, from);
        await wait(1100);
        if (!busy) return;
        await camTo([0, 0, 1], 800);
        if (!busy) return;
        arrivedUI(to, conquered, true);
      }, 200);
    });
  }

  function view(at, opts) {
    opts = opts || {};
    if (!document.body) return Promise.resolve();
    if (busy) close();
    audio.setOpts(opts);
    const conquered = opts.conquered || [];
    const i = Math.max(0, Math.min(STOPS.length - 1, at | 0));
    const n = conquered.length;
    open('🐎 مسیر لشکرکشی', `${fa(n)} شهر از ${fa(STOPS.length)} شهر فتح شده است. سپاه اکنون در ${STOPS[i].name} است: ${STOPS[i].fact}`);
    paintState(i, conquered, i);
    parkAt(i);
    setCard(i, -1);
    setPhase('km-unrolled', true);
    if (i > 0) plantCamp(i);
    q('#kmSkip').hidden = true;
    const go = q('#kmGo');
    go.hidden = false;
    go.textContent = '↩️ بازگشت به نبرد';
    go.focus({ preventScroll: true });
    return new Promise((resolve) => { finish = resolve; });
  }

  global.KohanMarch = { march, view, close, STOPS, ROADS, get busy() { return busy; } };
})(window);
