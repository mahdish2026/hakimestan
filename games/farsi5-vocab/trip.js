/* واژه‌ستان فارسی پنجم — «نقشهٔ سفر واژه‌ها»
   قالیچهٔ پرنده از دروازهٔ واژه‌ها راه می‌افتد و از ۱۷ ایستگاه (۱۶ درسِ واژه‌دار کتاب + گنجینهٔ واژه‌های تکمیلی)
   می‌گذرد. هر فصل کتاب یک نوار رنگی روی زمین دارد و نشانهٔ هر درس همان نشانهٔ «شهر قصه‌ها» است تا دو بازی یک زبان
   تصویری داشته باشند. شمارهٔ هر ایستگاه = شمارهٔ درس در کتاب (stage = درس − ۱).
   پیکربندی HakimTrip است؛ داده‌ها (تعداد واژه، بلدم، بهترین بازی) را صفحه با ctx.info می‌دهد. */
(function (root) {
  'use strict';
  const R1 = (v) => Math.round(v * 10) / 10;
  const FONT = 'font-family="Vazirmatn,Tahoma,sans-serif"';
  const LALE = 'font-family="Lalezar,Vazirmatn,Tahoma,sans-serif"';

  /* ───── ایستگاه‌ها: [x، y، نام، درس] ─ راه مارپیچ از راستِ بالا تا چپِ پایین ───── */
  const P = [
    [738, 92, 'دروازهٔ واژه‌ها', null],
    [622, 70, 'کوه و دریاچه', 1], [502, 98, 'باغ شکوفه', 2],
    [380, 70, 'بیمارستان رازی', 3], [258, 98, 'خانهٔ بازرگان', 4], [112, 118, 'چنار کهن‌سال', 5],
    [150, 250, 'ورزشگاه', 6], [292, 266, 'بندر دلوار', 8],
    [432, 240, 'کتاب‌فروشی', 9], [572, 266, 'کارگاه نقّاشی', 10], [706, 304, 'رصدخانهٔ مراغه', 11], [640, 420, 'البرزکوه', 12],
    [505, 396, 'قاب‌فروشی', 13], [366, 422, 'آتش‌نشانی', 14], [226, 396, 'کاجستان', 15],
    [96, 474, 'خانهٔ طبیب', 16], [204, 566, 'راه مورچه‌ها', 17],
    [366, 560, 'گنجینهٔ واژه‌ها', 18]
  ];
  const STOPS = P.map(([x, y, name, lesson]) => ({ x, y, name, stage: lesson == null ? null : lesson - 1, lesson, lab: [0, 31], park: [40, 6] }));
  const NOTES = {
    0: 'قالیچه پرواز کرد؛ سفر واژه‌ها شروع شد!',
    2: 'از فصل آفرینش به فصل دانایی و هوشیاری',
    5: 'به فصل «ایران من» می‌رویم',
    7: 'فصل نام‌آوران: کتاب‌ها و دانشمندان',
    11: 'فصل «راه زندگی»: باران، شجاعت و کاج‌ها',
    14: 'فصل «علم و عمل»: بوعلی و مورچه‌های کوشا',
    16: 'به گنجینهٔ واژه‌های تکمیلی کتاب می‌رسیم!'
  };
  const LEGS = STOPS.slice(1).map((s, k) => {
    const note = NOTES[k];
    if (k === 4) return { v: 'carpet', bend: 0.3, note };
    if (k === 9) return { v: 'carpet', bend: -0.25, note };
    if (k === 10) return { v: 'carpet', bend: -0.25, note };
    if (k === 14) return { v: 'carpet', bend: 0.3, note };
    if (k === 15) return { v: 'carpet', bend: 0.25, note };
    return { v: 'carpet', bend: k % 2 ? 0.14 : -0.14, note };
  });

  /* فصل‌ها: رنگ، نام و ایستگاه‌هایی که نوار رنگی‌شان از رویشان می‌گذرد */
  const CH = [
    { t: 'فصل ۱: آفرینش', c: '#16a34a', ink: '#166534', idx: [0, 1, 2], lab: [600, 20] },
    { t: 'فصل ۲: دانایی و هوشیاری', c: '#2563eb', ink: '#1d4ed8', idx: [3, 4, 5], lab: [250, 20] },
    { t: 'فصل ۳: ایران من', c: '#dc2626', ink: '#b91c1c', idx: [6, 7], lab: [222, 198] },
    { t: 'فصل ۴: نام‌آوران', c: '#7c3aed', ink: '#6d28d9', idx: [8, 9, 10, 11], lab: [508, 196] },
    { t: 'فصل ۵: راه زندگی', c: '#ea580c', ink: '#c2410c', idx: [12, 13, 14], lab: [366, 350] },
    { t: 'فصل ۶: علم و عمل', c: '#0d9488', ink: '#0f766e', idx: [15, 16], lab: [96, 560] },
    { t: 'گنجینه', c: '#d97706', ink: '#92400e', idx: [17], lab: null }
  ];

  /* ───── نشانهٔ ایستگاه‌ها ─ از «شهر قصه‌ها» (همان درس‌ها)، و برای گنجینه یک صندوق ───── */
  const CHEST = '<svg viewBox="0 0 64 64"><ellipse cx="32" cy="56" rx="24" ry="5" fill="#000" opacity=".15"/><path d="M10 30H54V52Q54 55 51 55H13Q10 55 10 52Z" fill="#b45309" stroke="#78350f" stroke-width="2"/><path d="M10 30Q10 14 32 14Q54 14 54 30Z" fill="#d97706" stroke="#78350f" stroke-width="2"/><path d="M10 34H54M24 15V55M40 15V55" stroke="#fbbf24" stroke-width="3"/><rect x="27" y="30" width="10" height="11" rx="2" fill="#fde68a" stroke="#78350f" stroke-width="1.6"/><circle cx="32" cy="35" r="1.8" fill="#78350f"/><g fill="#fde047"><path d="M18 9l1.5 3.5 3.5 1.5-3.5 1.5L18 19l-1.5-3.5L13 14l3.5-1.5Z"/><path d="M48 6l1 2.4 2.4 1-2.4 1L48 13l-1-2.6-2.4-1 2.4-1Z"/></g></svg>';
  const BOOK = '<svg viewBox="0 0 64 64"><path d="M6 16Q20 10 32 18Q44 10 58 16V52Q44 46 32 54Q20 46 6 52Z" fill="#fef3c7" stroke="#92400e" stroke-width="2"/><path d="M32 18V54" stroke="#92400e" stroke-width="2"/><path d="M12 24Q20 21 27 25M12 31Q20 28 27 32M37 25Q44 21 52 24M37 32Q44 28 52 31" stroke="#b45309" stroke-width="1.8" fill="none"/></svg>';
  function icon(stage) {
    if (stage === 17) return CHEST;
    const G = root.GhessehaTrip && root.GhessehaTrip.ICONS;
    return (G && G[stage + 1]) || BOOK;
  }

  /* ───── اجزای منظره ───── */
  const tree = (x, y, s, c, k) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="mht-sway" style="animation-delay:-${(k * 0.7) % 3}s"><path d="M0 0V-12" stroke="#7c4a1d" stroke-width="3"/><circle cy="-20" r="11" fill="${c}"/><circle cx="-7" cy="-14" r="7" fill="${c}"/><circle cx="7" cy="-14" r="7" fill="${c}"/><circle cx="-3" cy="-24" r="4" fill="#fff" opacity=".22"/></g></g>`;
  const pine = (x, y, s, k) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="mht-sway" style="animation-delay:-${(k * 0.9) % 3}s"><path d="M0 0V-6" stroke="#7c4a1d" stroke-width="2.4"/><path d="M0 -36L11 -18H6L14 -6H-14L-6 -18H-11Z" fill="#15803d"/><path d="M0 -36L4 -28" stroke="#bbf7d0" stroke-width="1.2" opacity=".6"/></g></g>`;
  const flowers = (x, y, n, k) => Array.from({ length: n }, (_, i) => { const fx = x + i * 9 - n * 4, fy = y + (i % 2) * 4; const col = ['#f472b6', '#facc15', '#a78bfa', '#fb7185'][(i + k) % 4]; return `<g transform="translate(${fx} ${fy})"><path d="M0 0V-7" stroke="#16a34a" stroke-width="1.2"/><g class="mht-twinkle" style="animation-delay:-${(i * 0.6 + k) % 2.4}s"><circle cy="-8" r="2.6" fill="${col}"/><circle cy="-8" r="1" fill="#fff"/></g></g>`; }).join('');
  const letter = (t, x, y, i, size, col) => `<g transform="translate(${x} ${y})"><text class="mht-letter" style="animation-delay:-${(i * 0.8) % 3.6}s" ${LALE} font-size="${size || 18}" fill="${col || '#7c3aed'}" opacity=".7" text-anchor="middle">${t}</text></g>`;

  function base() {
    /* نوار رنگی هر فصل در امتداد راهش؛ دو لایه تا لبه‌ای نرم بسازد */
    const ribbons = CH.map((ch) => {
      const pts = ch.idx.map((i) => STOPS[i]);
      const d = pts.length === 1 ? `M${pts[0].x - 1} ${pts[0].y}L${pts[0].x + 1} ${pts[0].y}` : 'M' + pts.map((p) => `${p.x} ${p.y}`).join('L');
      return `<path d="${d}" stroke="${ch.c}" stroke-opacity=".1" stroke-width="104" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` +
        `<path d="${d}" stroke="${ch.c}" stroke-opacity=".12" stroke-width="72" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` +
        `<path d="${d}" stroke="${ch.c}" stroke-opacity=".35" stroke-width="106" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="1 9" class="vzm-edge"/>`;
    }).join('');
    /* نقش کاشی هشت‌پر برای زمینه */
    const tile = '<pattern id="vzmTile" width="46" height="46" patternUnits="userSpaceOnUse"><path d="M23 9l4 10 10 4-10 4-4 10-4-10-10-4 10-4Z" fill="none" stroke="#b45309" stroke-opacity=".12" stroke-width="1"/><circle cx="0" cy="0" r="2" fill="#b45309" fill-opacity=".1"/><circle cx="46" cy="46" r="2" fill="#b45309" fill-opacity=".1"/></pattern>';
    const grass = Array.from({ length: 40 }, (_, i) => { const x = (i * 157) % 780 + 10, y = (i * 263) % 600 + 10; return `<path d="M${x} ${y}l2 -5l2 5M${x + 6} ${y + 2}l1.6 -4l1.6 4" stroke="#6b8f3a" stroke-width="1" fill="none" opacity=".4"/>`; }).join('');
    /* رودِ جوهر: از میان ردیف دوم و سوم می‌گذرد */
    const river = 'M-30 338Q90 300 200 336T420 330T640 352T830 326';
    return `<defs><linearGradient id="vzmGround" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fdf6e3"/><stop offset=".55" stop-color="#f6eccf"/><stop offset="1" stop-color="#eaf3d2"/></linearGradient>${tile}
      <radialGradient id="vzmVignette" cx=".5" cy=".5" r=".75"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#78350f" stop-opacity=".18"/></radialGradient>
      <radialGradient id="vzmGold"><stop offset="0" stop-color="#fde68a" stop-opacity=".95"/><stop offset="1" stop-color="#fde68a" stop-opacity="0"/></radialGradient></defs>
      <rect x="-20" y="-60" width="840" height="740" fill="url(#vzmGround)"/><rect x="-20" y="-60" width="840" height="740" fill="url(#vzmTile)"/>
      ${ribbons}${grass}
      <path d="${river}" stroke="#7dd3fc" stroke-width="16" fill="none" stroke-linecap="round" opacity=".55"/>
      <path d="${river}" stroke="#38bdf8" stroke-width="5" fill="none" stroke-linecap="round" opacity=".45"/>
      <path class="mht-flow" d="${river}" stroke="#fff" stroke-width="1.6" fill="none" stroke-dasharray="4 12"/>
      <rect x="-20" y="-60" width="840" height="740" fill="url(#vzmVignette)"/>`;
  }

  function decor() {
    const labels = CH.filter((c) => c.lab).map((c) => {
      const [x, y] = c.lab, bw = 28 + c.t.length * 6.2;
      return `<g transform="translate(${x} ${y})"><rect x="${R1(-bw / 2)}" y="-11" width="${R1(bw)}" height="22" rx="11" fill="#fffdf5" stroke="${c.c}" stroke-width="1.6"/><circle cx="${R1(bw / 2 - 11)}" cy="0" r="4" fill="${c.c}"/><text x="-4" y="4.5" text-anchor="middle" font-size="11.5" font-weight="900" fill="${c.ink}" ${FONT}>${c.t}</text></g>`;
    }).join('');
    const trees = [[330, 176, 0.8, '#22c55e'], [470, 166, 0.72, '#16a34a'], [690, 178, 0.82, '#4ade80'], [36, 64, 0.75, '#22c55e'], [770, 222, 0.7, '#16a34a'], [36, 350, 0.7, '#4ade80'], [560, 330, 0.62, '#22c55e']]
      .map(([x, y, s, c], k) => tree(x, y, s, c, k)).join('');
    const pines = [[268, 488, 0.9], [296, 496, 0.75], [470, 482, 0.8], [150, 330, 0.7]].map(([x, y, s], k) => pine(x, y, s, k)).join('');
    const fl = [[560, 150, 4], [420, 160, 3], [196, 170, 3], [760, 160, 3], [70, 410, 3], [600, 482, 3], [300, 620, 4]].map(([x, y, n], k) => flowers(x, y, n, k)).join('');
    /* دماوند در گوشهٔ فصل «ایران من» */
    const damavand = `<g transform="translate(40 290)"><path d="M-36 14L-6 -30L6 -20L20 -34L46 14Z" fill="#94a3b8"/><path d="M-6 -30L-14 -18L-6 -20L-1 -15ZM20 -34L14 -24L21 -26L26 -22Z" fill="#fff"/><g class="mht-flag" transform="translate(20 -34)"><path d="M0 0V-14" stroke="#475569" stroke-width="1.2"/><path d="M0 -14h11v2.6H0Z" fill="#16a34a"/><path d="M0 -11.4h11v2.6H0Z" fill="#fff"/><path d="M0 -8.8h11v2.6H0Z" fill="#dc2626"/></g></g>`;
    /* ابر باران بالای قاب‌فروشی (درس ۱۳) */
    const rain = `<g transform="translate(560 452)"><g class="mht-bob"><ellipse cx="0" cy="0" rx="22" ry="9" fill="#cbd5e1"/><ellipse cx="-10" cy="-6" rx="11" ry="9" fill="#e2e8f0"/><ellipse cx="8" cy="-8" rx="13" ry="10" fill="#e2e8f0"/></g>${[-12, -2, 8, 16].map((x, i) => `<path class="mht-drop" style="animation-delay:-${i * 0.37}s" d="M${x} 12v6" stroke="#38bdf8" stroke-width="2" stroke-linecap="round"/>`).join('')}</g>`;
    /* سیمرغ بالای البرزکوه (درس ۱۲) */
    const simorgh = `<g transform="translate(720 392)"><g class="mht-dove"><path d="M0 0Q-12 -10 -22 -2Q-12 -3 -4 2Z" fill="#14b8a6"/><path d="M0 0Q12 -10 22 -2Q12 -3 4 2Z" fill="#f59e0b"/><circle cx="0" cy="1" r="3" fill="#7c3aed"/><path d="M0 3Q-4 12 -10 14M0 3Q4 12 10 14" stroke="#ec4899" stroke-width="1.6" fill="none"/></g></g>`;
    /* رصدخانه: ستاره‌های چشمک‌زن بالای ایستگاه ۱۱ */
    const sky = [[744, 262], [770, 282], [676, 252]].map(([x, y], i) => `<g transform="translate(${x} ${y})"><path class="mht-twinkle" style="animation-delay:-${i * 0.8}s" d="M0 -5L1.4 -1.4 5 0 1.4 1.4 0 5 -1.4 1.4 -5 0 -1.4 -1.4Z" fill="#facc15"/></g>`).join('');
    /* گنجینه: پرتوهای طلایی پشت صندوق و سکّه‌های چشمک‌زن */
    const treasure = `<g transform="translate(366 560)"><circle r="46" fill="url(#vzmGold)" class="mht-glow"/><g class="mht-rays" opacity=".35">${Array.from({ length: 12 }, (_, i) => `<path d="M0 0L${R1(Math.cos(i * Math.PI / 6) * 58)} ${R1(Math.sin(i * Math.PI / 6) * 58)}" stroke="#f59e0b" stroke-width="3" stroke-linecap="round"/>`).join('')}</g></g>` +
      [[402, 590], [332, 594], [420, 548]].map(([x, y], i) => `<g transform="translate(${x} ${y})"><g class="mht-twinkle" style="animation-delay:-${i * 0.7}s"><circle r="4.4" fill="#fbbf24" stroke="#b45309" stroke-width="1"/><path d="M-1.6 -1.6L1.6 1.6" stroke="#fff" stroke-width="1"/></g></g>`).join('');
    /* کتاب بزرگِ باز در گوشهٔ پایین: صفحه ورق می‌خورد و حرف‌ها از آن بالا می‌روند */
    const lines = (x0, dir) => Array.from({ length: 5 }, (_, i) => `<path d="M${x0} ${-34 + i * 11}q${dir * 28} -5 ${dir * 58} 0" stroke="#b45309" stroke-opacity=".5" stroke-width="2" fill="none" stroke-linecap="round" stroke-dasharray="${8 + (i % 3) * 3} 5"/>`).join('');
    const book = `<g transform="translate(620 570)">
      <ellipse cx="0" cy="34" rx="150" ry="12" fill="#78350f" opacity=".14"/>
      <path d="M-140 -40Q-70 -62 0 -40Q70 -62 140 -40V30Q70 8 0 30Q-70 8 -140 30Z" fill="#92400e"/>
      <path d="M-132 -46Q-66 -66 0 -44V24Q-66 2 -132 22Z" fill="#fffbeb" stroke="#b45309" stroke-width="1.4"/>
      <path d="M132 -46Q66 -66 0 -44V24Q66 2 132 22Z" fill="#fffbeb" stroke="#b45309" stroke-width="1.4"/>
      ${lines(-120, 1)}${lines(120, -1)}
      <g class="vzm-page"><path d="M0 -44Q40 -60 96 -50V16Q40 6 0 24Z" fill="#fef3c7" stroke="#b45309" stroke-width="1.2"/></g>
      <text x="-66" y="-12" text-anchor="middle" font-size="22" fill="#7c2d12" ${LALE}>سرزمین</text>
      <text x="66" y="-12" text-anchor="middle" font-size="22" fill="#7c2d12" ${LALE}>واژه‌ها</text>
      <g transform="translate(150 -30) rotate(18)"><path d="M0 0Q8 -34 26 -60Q14 -26 4 2Z" fill="#a78bfa" stroke="#6d28d9" stroke-width="1"/><path d="M2 0L-2 10" stroke="#334155" stroke-width="2"/></g>
      <g transform="translate(-154 -2)"><path d="M-12 0H12L9 22H-9Z" fill="#1e293b"/><ellipse cx="0" cy="0" rx="12" ry="3.4" fill="#334155"/></g>
    </g>`;
    const bookLetters = ['و', 'ا', 'ژ', 'ه'].map((t, i) => letter(t, 560 + i * 40, 500 - (i % 2) * 14, i, 17, ['#7c3aed', '#db2777', '#0d9488', '#d97706'][i])).join('');
    const floatLetters = [['ک', 120, 196], ['ت', 400, 172], ['ب', 600, 196], ['د', 260, 330], ['م', 470, 330], ['ن', 130, 440], ['س', 730, 470]]
      .map(([t, x, y], i) => letter(t, x, y, i + 4, 15, ['#7c3aed', '#2563eb', '#16a34a', '#dc2626', '#ea580c', '#0d9488', '#7c3aed'][i])).join('');
    const fireflies = Array.from({ length: 18 }, (_, i) => `<circle class="mht-firefly" cx="${(i * 127) % 780 + 10}" cy="${(i * 211) % 580 + 20}" r="1.8" style="animation-delay:-${(i * 0.7) % 5}s"/>`).join('');
    return `<g class="mht vzm">${trees}${pines}${fl}${damavand}${rain}${simorgh}${sky}${treasure}${book}${bookLetters}${floatLetters}${labels}${fireflies}</g>`;
  }

  root.VocabTrip = function (ctx) {
    return {
      id: 'vocab-farsi5',
      title: 'نقشهٔ سفر واژه‌ها',
      sub: 'قالیچهٔ پرنده از ۱۷ ایستگاه می‌گذرد؛ هر ایستگاه واژه‌های یک درس کتاب است. روی هر ایستگاه بزن تا پرواز کنی و واژه‌هایش را ببینی!',
      mapLabel: 'نقشهٔ سفر واژه‌ها با ۱۷ ایستگاه در شش فصل کتاب فارسی پنجم',
      hint: 'روی هر ایستگاه بزن تا قالیچهٔ پرنده راه بیفتد!',
      startText: 'از اینجا سفر واژه‌ها شروع می‌شود. قالیچهٔ پرنده آماده است!',
      vb: [0, -40, 800, 672],
      zoom: 1.7,
      accent: '#7c3aed',
      base: base(),
      decor: decor(),
      cloudY: [0.06, 0.47, 0.86],
      stops: STOPS,
      legs: LEGS,
      word: 'درس',
      again: 'دوباره سر بزن',
      icon,
      status: ctx.status,
      info: ctx.info, open: ctx.open, tone: ctx.tone, sound: ctx.sound, toast: ctx.toast, lockedNotice: ctx.lockedNotice
    };
  };
  root.VocabTrip.STOPS = STOPS;
  root.VocabTrip.LEGS = LEGS;
  root.VocabTrip.CH = CH;
})(window);
