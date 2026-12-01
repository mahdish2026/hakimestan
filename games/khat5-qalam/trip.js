/* قلمستان — نقشهٔ سفر متحرک: قلم نی روی یک برگِ مذهّبِ زرافشان، سطر به سطر می‌نویسد (پیکربندی HakimTrip).
   هر ایستگاه یک درس کتاب خط تحریری است؛ بالای هر ایستگاه حرفِ همان درس اول کم‌رنگ (سرمشق مدادی) است
   و با کامل شدن درس با مرکب و هالهٔ طلایی نوشته می‌شود. دوات، شمع، قلمدان و شمسه‌های طلایی متحرک‌اند. */
(function (root) {
  'use strict';
  const T = root.HakimTrip;
  if (!T) return;
  const R1 = (v) => Math.round(v * 10) / 10;
  const NAS = "'QalamNastaliq', 'Vazirmatn', serif";

  /* حرفِ هر درس (درس ۱: یادآوری الفبا) و نام کوتاه ایستگاه */
  const GL = ['ابجد', 'ا', 'ب', 'ف', 'ک', 'ر', 'و', 'د', 'ه', 'م', 'ن', 'ل', 'ق', 'س', 'ص', 'ط', 'ج', 'ع', 'ی'];
  const NAMES = ['حروف الفبا', 'الف و آ', 'ب پ ت ث', 'حرف ف', 'ک و گ', 'ر ز ژ', 'حرف و', 'د و ذ', 'حرف ه', 'حرف م', 'حرف ن', 'حرف ل', 'حرف ق', 'س و ش', 'ص و ض', 'ط و ظ', 'ج چ ح خ', 'ع و غ', 'حرف ی'];

  /* ───── سطرها: مثل نوشتن، از راست به چپ؛ قلم در پایان هر سطر با یک کشیده به سطر بعد می‌رود ───── */
  const XS = [668, 539, 410, 281, 152];
  const YS = [180, 279, 378, 477];
  const STOPS = [];
  for (let i = 0; i < 19; i++) {
    const row = Math.floor(i / 5), k = i % 5;
    const x = row % 2 ? XS[4 - k] : XS[k];
    const y = YS[row] + (k % 2 ? 8 : -6);
    STOPS.push({ x, y, name: NAMES[i], stage: i, lab: [0, 31], park: [26, 10] });
  }
  const NOTES = ['قلم در مرکب فرو رفت؛ نوشتن شروع شد!', '', '', '', 'کشیدهٔ بلند به سطر دوم', '', '', '', '', 'کشیده به سطر سوم', '', '', '', '', 'کشیده به سطر آخر', '', '', ''];
  const LEGS = STOPS.slice(1).map((s, k) => {
    const a = STOPS[k];
    if (Math.abs(a.y - s.y) > 60) { const left = a.x < 400, vx = left ? 96 : 724; return { v: 'nib', via: [[vx, R1(a.y + (s.y - a.y) * 0.3)], [vx, R1(a.y + (s.y - a.y) * 0.7)]], note: NOTES[k] }; }
    return { v: 'nib', bend: k % 2 ? 0.16 : -0.16, note: NOTES[k] || undefined };
  });

  const glyph = (i, size, cls, extra) => `<text class="${cls}" x="0" y="0" text-anchor="middle" style="font-family:${NAS}" font-size="${size}" ${extra || ''}>${GL[i]}</text>`;
  const icon = (i, done) => `<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="29" fill="${done ? '#fff7dd' : '#fffaf0'}" stroke="${done ? '#d8a336' : '#e3d2b3'}" stroke-width="3"/><g transform="translate(32 ${i === 0 ? 38 : 35})">${glyph(i, i === 0 ? 30 : 46, '', `fill="${done ? '#1e1b4b' : '#3f3a63'}"`)}</g></svg>`;

  /* ───── زمینه: میز چوبی، برگِ زرافشان و حاشیهٔ مذهّب ───── */
  function base() {
    const grain = Array.from({ length: 14 }, (_, i) => `<path d="M-20 ${i * 44 + 10}Q200 ${i * 44 + (i % 2 ? 20 : -4)} 420 ${i * 44 + 10}T840 ${i * 44 + 8}" stroke="#4a2c14" stroke-width="2" fill="none" opacity=".35"/>`).join('');
    let sd = 11; const rnd = () => ((sd = (sd * 9301 + 49297) % 233280) / 233280);
    const flecks = Array.from({ length: 90 }, (_, i) => { const x = R1(70 + rnd() * 660), y = R1(70 + rnd() * 450), r = R1(0.6 + rnd() * 1.6); return `<circle class="${i % 5 ? '' : 'qlt-fleck'}" cx="${x}" cy="${y}" r="${r}" fill="#d8a336" opacity="${R1(0.35 + rnd() * 0.5)}" style="animation-delay:-${R1(rnd() * 4)}s"/>`; }).join('');
    const mashq = [['ب', 150, 300, 150, -8], ['ن', 600, 250, 170, 6], ['ی', 380, 470, 150, -4], ['ک', 690, 470, 120, 10], ['س', 300, 160, 120, 0]].map(([g, x, y, s, r]) => `<text x="${x}" y="${y}" style="font-family:${NAS}" font-size="${s}" fill="#8b5a2b" opacity=".07" text-anchor="middle" transform="rotate(${r} ${x} ${y})">${g}</text>`).join('');
    const band = Array.from({ length: 40 }, (_, i) => `<circle cx="${R1(48 + i * 18.4)}" cy="46" r="2.2" fill="#f5d27a"/><circle cx="${R1(48 + i * 18.4)}" cy="534" r="2.2" fill="#f5d27a"/>`).join('') + Array.from({ length: 26 }, (_, i) => `<circle cx="46" cy="${R1(64 + i * 18.4)}" r="2.2" fill="#f5d27a"/><circle cx="754" cy="${R1(64 + i * 18.4)}" r="2.2" fill="#f5d27a"/>`).join('');
    const corner = (x, y, r) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M0 0H46Q30 6 26 26Q6 30 0 46Z" fill="#1d4e89" stroke="#d8a336" stroke-width="2"/><path d="M8 8H30Q20 12 18 18Q12 20 8 30Z" fill="#d8a336" opacity=".85"/><circle cx="14" cy="14" r="3" fill="#fff4d6"/></g>`;
    return `<defs>
        <linearGradient id="qltWood" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7a4a24"/><stop offset="1" stop-color="#5b3519"/></linearGradient>
        <radialGradient id="qltPaper" cx=".5" cy=".45" r=".75"><stop offset="0" stop-color="#fffaf0"/><stop offset=".7" stop-color="#f8ecd2"/><stop offset="1" stop-color="#ecd9b2"/></radialGradient>
        <linearGradient id="qltGold" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#b8862b"/><stop offset=".5" stop-color="#f5d27a"/><stop offset="1" stop-color="#b8862b"/></linearGradient>
      </defs>
      <rect x="-20" y="-20" width="840" height="620" fill="url(#qltWood)"/>${grain}
      <rect x="26" y="26" width="756" height="536" rx="6" fill="rgba(0,0,0,.28)"/>
      <rect x="20" y="20" width="760" height="540" rx="6" fill="url(#qltPaper)" stroke="#d9c49a" stroke-width="1.5"/>
      ${mashq}${flecks}
      <rect x="36" y="36" width="728" height="508" fill="none" stroke="url(#qltGold)" stroke-width="3"/>
      <rect x="40" y="40" width="720" height="500" fill="none" stroke="#1d4e89" stroke-width="12"/>${band}
      <rect x="47" y="47" width="706" height="486" fill="none" stroke="url(#qltGold)" stroke-width="2.4"/>
      <rect x="52" y="52" width="696" height="476" fill="none" stroke="#c8321f" stroke-width=".8" opacity=".6"/>
      ${corner(47, 47, 0)}${corner(753, 47, 90)}${corner(753, 533, 180)}${corner(47, 533, 270)}`;
  }

  const shamseh = (x, y, s, k) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="qlt-spin" style="animation-delay:-${k * 7}s">${Array.from({ length: 12 }, (_, i) => `<path d="M0 -20L4 -10L0 -6L-4 -10Z" fill="${i % 2 ? '#1d4e89' : '#d8a336'}" transform="rotate(${i * 30})"/>`).join('')}</g><circle r="7" fill="#d8a336" stroke="#1d4e89" stroke-width="1.6"/><circle r="2.6" fill="#fff4d6"/></g>`;
  function decor(ctx) {
    const done = (i) => { const inf = ctx.info(i) || {}; return inf.total > 0 && inf.solved >= inf.total; };
    /* سرلوح با نام قلمستان */
    const head = `<g transform="translate(400 82)"><path d="M-128 0Q-118 -26 -84 -28H84Q118 -26 128 0Q118 26 84 28H-84Q-118 26 -128 0Z" fill="#1d4e89" stroke="#d8a336" stroke-width="3"/><path d="M-116 0Q-108 -19 -80 -20H80Q108 -19 116 0Q108 19 80 20H-80Q-108 19 -116 0Z" fill="none" stroke="#f5d27a" stroke-width="1" stroke-dasharray="2 3"/>
      <text class="qlt-title" x="0" y="12" text-anchor="middle" style="font-family:${NAS}" font-size="38" fill="#f5d27a">قلمستان</text></g>${shamseh(254, 82, 0.9, 0)}${shamseh(546, 82, 0.9, 1)}`;
    /* شمع (بالا راست) و قلمدان (بالا چپ) */
    const candle = `<g transform="translate(622 114)"><ellipse cx="0" cy="2" rx="22" ry="5" fill="#b8862b"/><ellipse cx="0" cy="0" rx="18" ry="4" fill="#f5d27a"/><rect x="-6" y="-36" width="12" height="36" rx="2" fill="#fffbeb" stroke="#e7d3a3"/><path d="M0 -36V-41" stroke="#1f2937" stroke-width="1.2"/><circle class="qlt-halo" cx="0" cy="-48" r="16" fill="#fde68a"/><g class="qlt-flame"><path d="M0 -58Q6 -48 0 -40Q-6 -48 0 -58Z" fill="#f59e0b"/><path d="M0 -52Q3 -46 0 -42Q-3 -46 0 -52Z" fill="#fff7cc"/></g><path class="qlt-wax" d="M5 -34q2 6 0 10" stroke="#fef3c7" stroke-width="2.4" fill="none" stroke-linecap="round"/></g>`;
    const penbox = `<g transform="translate(178 84) rotate(-6)"><rect x="-48" y="-9" width="96" height="18" rx="9" fill="#7c2d12" stroke="#d8a336" stroke-width="2"/><path d="M-36 0Q-26 -6 -16 0T4 0T24 0T40 0" stroke="#f5d27a" stroke-width="1.4" fill="none"/>${[-28, -8, 12, 32].map((x) => `<circle cx="${x}" cy="-3" r="1.6" fill="#fca5a5"/>`).join('')}<g class="qlt-pen"><path d="M-30 -14L36 -22L38 -18L-28 -10Z" fill="#c2833f" stroke="#78350f" stroke-width=".7"/><path d="M36 -22L44 -21L38 -18Z" fill="#1f2937"/></g></g>`;
    /* دوات با لیقه و موج مرکب (پایین چپ) */
    const ink = `<g transform="translate(684 482)"><ellipse cx="0" cy="22" rx="26" ry="6" fill="rgba(0,0,0,.2)"/><path d="M-20 20Q-26 0 -14 -12H14Q26 0 20 20Z" fill="#1d4e89" stroke="#d8a336" stroke-width="2"/><path d="M-14 4Q0 -2 14 4" stroke="#f5d27a" stroke-width="1.4" fill="none"/><ellipse cx="0" cy="-12" rx="14" ry="5" fill="#d8a336"/><ellipse cx="0" cy="-12" rx="10" ry="3.4" fill="#111827"/><ellipse class="qlt-ripple" cx="0" cy="-12" rx="4" ry="1.4" fill="none" stroke="#6366f1" stroke-width=".8"/><circle class="qlt-drip" cx="3" cy="-24" r="1.6" fill="#111827"/></g>`;
    /* سرمشق هر درس بالای ایستگاه */
    const letters = STOPS.map((s, i) => `<g class="qlt-sar${done(i) ? ' is-done' : ''}" transform="translate(${R1(s.x)} ${R1(s.y - (i === 0 ? 36 : 46))})">${done(i) ? `<ellipse class="qlt-glow" cx="0" cy="-10" rx="22" ry="14" fill="#fde68a"/>` : ''}${glyph(i, i === 0 ? 22 : 34, done(i) ? 'qlt-ink' : 'qlt-pencil')}</g>`).join('');
    /* شب: پروانهٔ شب‌تاب دور شمع */
    const moth = `<g transform="translate(622 60)"><g class="qlt-moth"><path d="M0 0C-4 -5 -8 -2 -5 1ZM0 0C4 -5 8 -2 5 1Z" fill="#fef3c7" stroke="#a16207" stroke-width=".5"/></g></g>`;
    return `<g class="qlt">${head}${candle}${penbox}${ink}${letters}${moth}</g>`;
  }

  root.QalamTrip = function (ctx) {
    const doneOf = (i) => { const inf = ctx.info(i) || {}; return inf.total > 0 && inf.solved >= inf.total; };
    return {
      id: 'khat5-qalam',
      title: 'نقشهٔ قلمستان: برگِ مشقِ ۱۹ درس',
      sub: 'قلم نی سطر به سطر روی برگِ زرافشان می‌نویسد؛ با کامل شدن هر درس، حرفش با مرکب و طلا نوشته می‌شود.',
      mapLabel: 'برگ مذهّب قلمستان با ۱۹ ایستگاه برای ۱۹ درس کتاب خط تحریری',
      hint: 'روی هر درس بزن تا قلم نی بنویسد!',
      vb: [0, 0, 800, 580],
      zoom: 1.7,
      accent: '#1d4e89',
      clouds: false,
      birds: false,
      base: base(),
      decor: decor(ctx),
      stops: STOPS,
      legs: LEGS,
      word: 'درس',
      again: 'دوباره بنویس',
      icon: (i) => icon(i, doneOf(i)),
      status: ctx.status,
      info: ctx.info, open: ctx.open, tone: ctx.tone, sound: ctx.sound, toast: ctx.toast, lockedNotice: ctx.lockedNotice
    };
  };
  root.QalamTrip.STOPS = STOPS;
  root.QalamTrip.LEGS = LEGS;
  root.QalamTrip.icon = icon;
})(window);
