/* شهر قصه‌ها — نقشهٔ سفر متحرک: قالیچهٔ پرنده بر فراز شش محلّهٔ شهر (هر محلّه یک فصل کتاب فارسی پنجم) از ۱۸ ایستگاه می‌گذرد
   (پیکربندی HakimTrip). کنار هر ایستگاه نشانهٔ همان درس ساخته شده: دروازهٔ ستایش، کوه و دریاچه، شاخهٔ شکوفه، بیمارستان رازی،
   صندوق گوهر، چنار و کدو، پرچم ورزشگاه، سماور خانهٔ فرهنگ بومی، گذرگاه کوه و لنج دلوار، قفسهٔ کتاب، سه‌پایهٔ نقّاشی، رصدخانه، البرز و پر سیمرغ، قاب باران،
   کلاه آتش‌نشانی، کاجستان، خانهٔ طبیب و راه مورچه‌ها. */
(function (root) {
  'use strict';
  const T = root.HakimTrip;
  if (!T) return;
  const R1 = (v) => Math.round(v * 10) / 10;
  const FONT = 'style="font-family:Vazirmatn,Tahoma,sans-serif"';
  /* رنگ فصل‌ها (برای نوشته روی زمینهٔ روشن، تیره‌تر) */
  const CH_C = ['#16a34a', '#2563eb', '#dc2626', '#7c3aed', '#ea580c', '#0d9488'];
  const CH_INK = ['#166534', '#1d4ed8', '#b91c1c', '#6d28d9', '#c2410c', '#0f766e'];
  const CH_T = ['باغ آفرینش', 'کوی دانایی', 'میدان ایران', 'خیابان نام‌آوران', 'کوچهٔ زندگی', 'بازار علم و عمل'];
  /* محلّه‌ها: سه بالا (راست به چپ) و سه پایین (چپ به راست) */
  const ZONE = [[548, 22, 236, 268], [282, 22, 236, 268], [16, 22, 236, 268], [16, 310, 236, 272], [282, 310, 236, 272], [548, 310, 236, 272]];

  /* ───── ایستگاه‌ها ───── */
  const P = [
    [704, 92, 'دروازهٔ شهر', 0], [612, 172, 'کوه و دریاچه', 0], [706, 254, 'باغ شکوفه', 0],
    [452, 248, 'بیمارستان رازی', 1], [356, 170, 'خانهٔ بازرگان', 1], [452, 92, 'چنار کهن‌سال', 1],
    [186, 92, 'ورزشگاه', 2], [94, 172, 'خانهٔ فرهنگ', 2], [188, 252, 'گذرگاه کوه', 2],
    [96, 372, 'کتاب‌فروشی', 3], [196, 440, 'کارگاه نقّاشی', 3], [92, 504, 'رصدخانهٔ مراغه', 3], [196, 562, 'البرزکوه', 3],
    [358, 548, 'قاب‌فروشی', 4], [450, 456, 'آتش‌نشانی', 4], [358, 374, 'کاجستان', 4],
    [628, 400, 'خانهٔ طبیب', 5], [704, 528, 'راه مورچه‌ها', 5]
  ];
  const STOPS = P.map(([x, y, name, z], i) => ({ x, y, name, stage: i, lab: [0, 31], park: [40, 6], zone: z }));
  const NOTES = ['قالیچه پرواز کرد؛ قصه شروع شد!', '', 'از باغ آفرینش به کوی دانایی', '', '', 'به میدان ایران می‌رویم', 'به خانهٔ فرهنگ بومی سر می‌زنیم', 'از گذرگاه آریوبرزن تا بندر دلوار', 'پایین می‌رویم؛ خیابان نام‌آوران!', '', '', 'سیمرغ از بالای البرز پیداست', 'باران گرفته؛ به کوچهٔ زندگی رسیدیم', '', 'باد در کاجستان می‌پیچد', 'آخرین محلّه: بازار علم و عمل', 'مورچه‌ها با بارشان در راه‌اند'];
  const LEGS = STOPS.slice(1).map((s, k) => {
    if (k === 2) return { v: 'carpet', via: [[600, 296], [520, 296]], note: NOTES[k] };
    if (k === 5) return { v: 'carpet', via: [[366, 40], [272, 40]], note: NOTES[k] };
    if (k === 8) return { v: 'carpet', via: [[150, 300], [60, 330]], note: NOTES[k] };
    if (k === 12) return { v: 'carpet', via: [[270, 590], [320, 590]], note: NOTES[k] };
    if (k === 15) return { v: 'carpet', via: [[500, 330], [580, 340]], note: NOTES[k] };
    return { v: 'carpet', bend: k % 2 ? 0.16 : -0.16, note: NOTES[k] || undefined };
  });

  /* ───── آیکون ایستگاه‌ها (۶۴×۶۴) ───── */
  const ic = (b) => `<svg viewBox="0 0 64 64">${b}</svg>`;
  const ICONS = [
    /* ۰ ستایش: خورشید و گل */
    ic('<g stroke="#f59e0b" stroke-width="3" stroke-linecap="round"><path d="M32 4V11M12 12L17 17M52 12L47 17M4 32H11M60 32H53"/></g><circle cx="32" cy="30" r="13" fill="#fde047" stroke="#d97706" stroke-width="2"/><path d="M32 60V44" stroke="#15803d" stroke-width="3"/><path d="M32 52q-10 -2 -12 -10q9 0 12 10zM32 50q9 -3 11 -10q-9 1 -11 10z" fill="#22c55e"/><g fill="#f472b6">' + [0, 72, 144, 216, 288].map((a) => `<ellipse cx="32" cy="38" rx="4" ry="6" transform="rotate(${a} 32 44)"/>`).join('') + '</g><circle cx="32" cy="44" r="3.4" fill="#facc15"/>'),
    /* ۱ تماشاخانه: کوه و دریاچه */
    ic('<circle cx="48" cy="16" r="7" fill="#fde047"/><path d="M2 46L22 16L34 32L42 22L62 46Z" fill="#64748b"/><path d="M22 16L16 26L22 24L27 28ZM42 22L38 28L43 27Z" fill="#fff"/><path d="M2 46H62V60H2Z" fill="#38bdf8"/><path d="M8 52H22M30 56H48" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>'),
    /* ۲ فضل خدا: شاخهٔ شکوفه و کبوتر */
    ic('<path d="M4 50Q24 40 40 44Q52 46 60 36" stroke="#7c4a1d" stroke-width="4" fill="none" stroke-linecap="round"/>' + [[16, 42], [30, 38], [44, 42], [54, 36]].map(([x, y]) => `<g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map((a) => `<ellipse cy="-4" rx="2.6" ry="4" fill="#fbcfe8" transform="rotate(${a})"/>`).join('')}<circle r="2" fill="#f472b6"/></g>`).join('') + '<path d="M22 14Q30 8 36 14L46 10L40 18Q36 26 26 22Q18 22 22 14Z" fill="#fff" stroke="#64748b" stroke-width="1.8"/><circle cx="25" cy="15" r="1.4" fill="#1f2937"/>'),
    /* ۳ بیمارستان رازی */
    ic('<rect x="8" y="22" width="48" height="36" rx="3" fill="#f8fafc" stroke="#475569" stroke-width="2.4"/><path d="M4 24L32 8L60 24Z" fill="#0ea5e9" stroke="#0369a1" stroke-width="2"/><path d="M34 14A6 6 0 1 0 34 26A4.6 4.6 0 1 1 34 14Z" fill="#dc2626"/><rect x="26" y="40" width="12" height="18" rx="5" fill="#92400e"/><rect x="13" y="32" width="9" height="8" rx="2" fill="#bae6fd"/><rect x="42" y="32" width="9" height="8" rx="2" fill="#bae6fd"/>'),
    /* ۴ بازرگان: صندوق گوهر */
    ic('<path d="M8 30Q8 14 32 14Q56 14 56 30Z" fill="#b45309" stroke="#78350f" stroke-width="2.4"/><rect x="8" y="30" width="48" height="26" rx="3" fill="#d97706" stroke="#78350f" stroke-width="2.4"/><rect x="28" y="26" width="8" height="12" rx="2" fill="#facc15" stroke="#a16207" stroke-width="1.6"/><path d="M20 10L26 4L32 10L26 18Z" fill="#38bdf8" stroke="#0369a1" stroke-width="1.4"/><path d="M38 8L44 4L50 8L44 14Z" fill="#f472b6" stroke="#9d174d" stroke-width="1.4"/><path d="M8 42H56" stroke="#78350f" stroke-width="2"/>'),
    /* ۵ چنار و کدوبن */
    ic('<rect x="16" y="30" width="8" height="28" fill="#92400e"/><circle cx="20" cy="22" r="15" fill="#16a34a"/><circle cx="10" cy="28" r="8" fill="#22c55e"/><circle cx="30" cy="28" r="8" fill="#22c55e"/><path d="M36 58Q40 40 50 34" stroke="#15803d" stroke-width="2.4" fill="none"/><ellipse cx="48" cy="50" rx="12" ry="9" fill="#f97316" stroke="#c2410c" stroke-width="1.8"/><path d="M48 41V59M41 43Q38 50 41 57M55 43Q58 50 55 57" stroke="#c2410c" stroke-width="1.4" fill="none"/>'),
    /* ۶ سرود ملّی: پرچم و نت */
    ic('<path d="M14 6V60" stroke="#475569" stroke-width="3" stroke-linecap="round"/><path d="M14 8H50V18H14Z" fill="#16a34a"/><path d="M14 18H50V28H14Z" fill="#fff" stroke="#e2e8f0" stroke-width=".6"/><path d="M14 28H50V38H14Z" fill="#dc2626"/><circle cx="32" cy="23" r="2.6" fill="#dc2626"/><path d="M48 44V58" stroke="#1e3a8a" stroke-width="2.4"/><ellipse cx="44" cy="58" rx="4.6" ry="3.4" fill="#1e3a8a"/><path d="M48 44L56 46V50L48 48" fill="#1e3a8a"/>'),
    /* ۷ درس آزاد، فرهنگ بومی: سماور و قوری */
    ic('<path d="M22 6Q32 2 42 6L40 12H24Z" fill="#f59e0b" stroke="#92400e" stroke-width="2"/><path d="M26 12H38V16H26Z" fill="#fde68a" stroke="#92400e" stroke-width="1.6"/><path d="M18 16H46Q52 34 44 48H20Q12 34 18 16Z" fill="#facc15" stroke="#92400e" stroke-width="2.4"/><path d="M20 26H44M19 38H45" stroke="#dc2626" stroke-width="2.2"/><circle cx="32" cy="32" r="4" fill="#dc2626"/><path d="M44 34H54V38H50V42" stroke="#92400e" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M14 22Q8 24 10 32M50 22Q56 24 54 32" stroke="#92400e" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M22 48H42L46 56H18Z" fill="#f59e0b" stroke="#92400e" stroke-width="2.2"/><path d="M14 58H50" stroke="#92400e" stroke-width="3" stroke-linecap="round"/>'),
    /* ۸ دفاع از میهن: سپر */
    ic('<path d="M32 4L54 12V30Q54 50 32 60Q10 50 10 30V12Z" fill="#dc2626" stroke="#7f1d1d" stroke-width="2.4"/><path d="M32 10L48 16V30Q48 46 32 54Q16 46 16 30V16Z" fill="#fde68a"/><path d="M22 40L32 22L42 40Z" fill="#64748b"/><path d="M32 22L28 30L32 29L36 31Z" fill="#fff"/>'),
    /* ۹ نام‌آوران: کتاب‌ها */
    ic('<rect x="8" y="48" width="48" height="10" rx="2" fill="#7c3aed" stroke="#4c1d95" stroke-width="1.6"/><rect x="12" y="38" width="42" height="10" rx="2" fill="#0d9488" stroke="#134e4a" stroke-width="1.6"/><rect x="10" y="28" width="40" height="10" rx="2" fill="#dc2626" stroke="#7f1d1d" stroke-width="1.6"/><path d="M14 52H50M16 42H48M14 32H44" stroke="#fff" stroke-width="1.4" opacity=".6"/><path d="M22 26L30 8L38 26" fill="#facc15" stroke="#a16207" stroke-width="1.6" stroke-linejoin="round"/>'),
    /* ۱۰ نام نیکو: پالت نقّاشی */
    ic('<path d="M32 6C14 6 4 20 6 34C8 48 20 58 32 56C40 55 38 48 42 46C48 44 58 46 58 32C58 18 48 6 32 6Z" fill="#fde68a" stroke="#a16207" stroke-width="2.4"/><circle cx="20" cy="22" r="5" fill="#ef4444"/><circle cx="34" cy="16" r="5" fill="#3b82f6"/><circle cx="46" cy="26" r="5" fill="#22c55e"/><circle cx="16" cy="38" r="5" fill="#a855f7"/><circle cx="30" cy="44" r="4" fill="#fff" stroke="#a16207" stroke-width="1.6"/>'),
    /* ۱۱ رصدخانه */
    ic('<path d="M10 58V34Q10 14 32 14Q54 14 54 34V58Z" fill="#e2e8f0" stroke="#475569" stroke-width="2.4"/><path d="M28 14H36V34H28Z" fill="#1e293b"/><path d="M32 30L56 8" stroke="#334155" stroke-width="5" stroke-linecap="round"/><circle cx="56" cy="8" r="3" fill="#fde047"/><rect x="24" y="42" width="16" height="16" rx="7" fill="#92400e"/><circle cx="14" cy="8" r="1.6" fill="#facc15"/><circle cx="22" cy="4" r="1.2" fill="#facc15"/>'),
    /* ۱۲ زال و سیمرغ: پر */
    ic('<path d="M14 58Q24 30 50 6Q58 30 30 48Z" fill="#14b8a6" stroke="#0f766e" stroke-width="2"/><path d="M14 58Q30 36 48 12" stroke="#fde68a" stroke-width="2.2" fill="none"/><path d="M24 44L32 46M28 36L38 38M34 28L44 28" stroke="#0f766e" stroke-width="1.6"/><circle cx="44" cy="20" r="5" fill="#f59e0b"/><circle cx="44" cy="20" r="2.2" fill="#1e3a8a"/>'),
    /* ۱۳ باران: قاب و قطره‌ها */
    ic('<rect x="12" y="16" width="40" height="40" rx="2" fill="#fef3c7" stroke="#92400e" stroke-width="4"/><path d="M20 32H44M20 40H44" stroke="#7c3aed" stroke-width="2.4" stroke-linecap="round"/><path d="M26 26Q32 22 38 26" stroke="#7c3aed" stroke-width="2" fill="none"/><path d="M32 4L24 16H40Z" fill="none" stroke="#92400e" stroke-width="2"/>' + [[6, 10], [58, 20], [6, 44], [58, 52]].map(([x, y]) => `<path d="M${x} ${y}q-3 5 0 6q3 -1 0 -6z" fill="#38bdf8"/>`).join('')),
    /* ۱۴ شجاعت: کلاه آتش‌نشانی */
    ic('<ellipse cx="32" cy="46" rx="28" ry="8" fill="#b91c1c" stroke="#7f1d1d" stroke-width="2"/><path d="M12 46Q12 14 32 14Q52 14 52 46Z" fill="#dc2626" stroke="#7f1d1d" stroke-width="2"/><path d="M32 14V44" stroke="#facc15" stroke-width="3.4"/><path d="M24 26H40V38H24Z" fill="#facc15" stroke="#a16207" stroke-width="1.6"/><path d="M32 28l2 4l4 .4l-3 3l1 4l-4 -2l-4 2l1 -4l-3 -3l4 -.4z" fill="#dc2626"/>'),
    /* ۱۵ کاجستان */
    ic('<path d="M18 6L32 30H26L36 48H0L10 30H4Z" fill="#15803d" transform="translate(4 0)"/><path d="M44 12L56 32H51L60 48H28L37 32H32Z" fill="#16a34a"/><rect x="20" y="48" width="4" height="10" fill="#78350f"/><rect x="42" y="48" width="4" height="10" fill="#78350f"/><path d="M2 58H62" stroke="#a16207" stroke-width="2"/><path d="M4 14Q12 10 20 14M46 4Q54 0 62 4" stroke="#94a3b8" stroke-width="2" fill="none" stroke-linecap="round"/>'),
    /* ۱۶ بوعلی کودک: کتاب باز و ذرّه‌بین */
    ic('<path d="M4 18Q18 12 32 20Q46 12 60 18V54Q46 48 32 56Q18 48 4 54Z" fill="#fff" stroke="#0f766e" stroke-width="2.4" stroke-linejoin="round"/><path d="M32 20V56" stroke="#0f766e" stroke-width="2"/><path d="M10 26Q18 23 26 27M10 34Q18 31 26 35M38 27Q46 23 54 26" stroke="#99f6e4" stroke-width="2.2" fill="none"/><circle cx="44" cy="40" r="8" fill="#e0f2fe" stroke="#334155" stroke-width="2.6"/><path d="M50 46L58 54" stroke="#334155" stroke-width="4" stroke-linecap="round"/>'),
    /* ۱۷ کار و تلاش: مور و برگ */
    ic('<path d="M26 22Q40 4 60 8Q54 26 34 28Z" fill="#65a30d" stroke="#3f6212" stroke-width="1.8"/><path d="M30 26Q44 16 58 10" stroke="#3f6212" stroke-width="1.2" fill="none"/><ellipse cx="18" cy="44" rx="10" ry="8" fill="#7c2d12"/><circle cx="32" cy="42" r="6" fill="#7c2d12"/><circle cx="42" cy="38" r="6.4" fill="#7c2d12"/><circle cx="44" cy="36" r="1.6" fill="#fff"/><path d="M44 32Q48 22 52 20M40 32Q40 22 36 18" stroke="#7c2d12" stroke-width="2" fill="none"/><path d="M14 50L10 58M20 51L20 60M30 47L34 56M34 46L40 54" stroke="#7c2d12" stroke-width="2.2" stroke-linecap="round"/>')
  ];

  /* ───── نشانه‌های کنار ایستگاه (خط زمین = ۰) ───── */
  const tree = (x, y, s, c, k) => `<g transform="translate(${R1(x)} ${R1(y)}) scale(${s})"><ellipse cx="0" cy="1" rx="10" ry="2.6" fill="rgba(0,0,0,.14)"/><rect x="-1.8" y="-10" width="3.6" height="11" fill="#7c4a1d"/><g class="mht-sway" style="animation-delay:-${k * 0.7}s"><circle cx="0" cy="-16" r="9" fill="${c}"/><circle cx="-6" cy="-11" r="6" fill="${c}"/><circle cx="6" cy="-11" r="6" fill="${c}"/><circle cx="-3" cy="-19" r="3" fill="#fff" opacity=".18"/></g></g>`;
  const pine = (x, y, s, k) => `<g transform="translate(${R1(x)} ${R1(y)}) scale(${s})"><rect x="-1.6" y="-6" width="3.2" height="7" fill="#78350f"/><g class="mht-sway" style="animation-delay:-${k * 0.6}s"><path d="M0 -30L9 -16H5L11 -6H-11L-5 -16H-9Z" fill="#15803d"/></g></g>`;
  const flowers = (x, y, n, k) => Array.from({ length: n }, (_, i) => { const fx = x + (i - (n - 1) / 2) * 7, fy = y + (i % 2) * 3; return `<g transform="translate(${R1(fx)} ${R1(fy)})"><path d="M0 0V-6" stroke="#16a34a" stroke-width="1.2"/><g class="mht-bob" style="animation-delay:-${(k + i) * 0.4}s"><circle cy="-7" r="2.6" fill="${['#f472b6', '#facc15', '#a855f7', '#f87171', '#fb923c'][(i + k) % 5]}"/><circle cy="-7" r="1" fill="#fff"/></g></g>`; }).join('');
  const kid = (x, c, hair, k) => `<g transform="translate(${x} 0)"><g class="mht-bob" style="animation-delay:-${k * 0.5}s"><rect x="-2.6" y="-11" width="5.2" height="8" rx="2" fill="${c}"/><rect x="-2.2" y="-4" width="1.8" height="4" fill="#334155"/><rect x=".4" y="-4" width="1.8" height="4" fill="#334155"/><circle cy="-14" r="3.2" fill="#f2c9a0"/><path d="M-3.2 -14.6Q-3 -18 0 -18Q3 -18 3.2 -14.6Q1.4 -16 0 -15.8Q-1.6 -16 -3.2 -14.6Z" fill="${hair}"/></g></g>`;
  const LM = [
    /* ۰ دروازهٔ شهر قصه‌ها: طاق کاشی با کتاب باز */
    () => `<path d="M-24 0V-26Q-24 -44 0 -48Q24 -44 24 -26V0H14V-24Q14 -34 0 -36Q-14 -34 -14 -24V0Z" fill="#0e7490" stroke="#164e63" stroke-width="1"/><path d="M-20 -28Q-20 -40 0 -43Q20 -40 20 -28" stroke="#facc15" stroke-width="1.6" fill="none" stroke-dasharray="2 2"/><g transform="translate(0 -52)"><g class="mht-bob"><path d="M-9 0Q-4 -3 0 0Q4 -3 9 0V6Q4 3 0 6Q-4 3 -9 6Z" fill="#fff" stroke="#7c3aed" stroke-width="1"/><path d="M0 0V6" stroke="#7c3aed" stroke-width=".8"/></g></g><g class="mht-twinkle"><path d="M-30 -40l1.6 -4l1.6 4l4 1.6l-4 1.6l-1.6 4l-1.6 -4l-4 -1.6Z" fill="#facc15"/></g>` + flowers(-18, 0, 2, 0) + flowers(18, 0, 2, 2),
    /* ۱ کوه و دریاچه با دوربین */
    () => `<path d="M-30 0L-10 -34L2 -18L12 -28L30 0Z" fill="#64748b"/><path d="M-10 -34L-15 -26L-10 -27L-6 -24ZM12 -28L9 -23L13 -24Z" fill="#fff"/><ellipse cx="0" cy="0" rx="28" ry="5" fill="#38bdf8"/><ellipse class="mht-ripple" cx="-4" cy="0" rx="8" ry="2" fill="none" stroke="#fff" stroke-width="1"/><g transform="translate(26 -6)"><path d="M0 6L-3 0M0 6L3 0M0 6V0" stroke="#78350f" stroke-width="1"/><g class="mht-bob"><rect x="-8" y="-5" width="12" height="4" rx="2" fill="#334155" transform="rotate(-20)"/></g></g>`,
    /* ۲ باغ شکوفه با کبوتر */
    () => `<rect x="-2" y="-18" width="4" height="18" fill="#7c4a1d"/><g class="mht-sway">${[[-10, -24], [0, -32], [10, -24], [-4, -20], [6, -16]].map(([cx, cy], i) => `<circle cx="${cx}" cy="${cy}" r="${8 - (i % 2) * 2}" fill="${i % 2 ? '#fbcfe8' : '#f9a8d4'}"/>`).join('')}</g><g class="mht-dove"><path d="M18 -40Q22 -44 26 -40L32 -42L28 -37Q25 -33 20 -36Q16 -36 18 -40Z" fill="#fff" stroke="#64748b" stroke-width=".7"/></g>` + flowers(-20, 0, 3, 1),
    /* ۳ بیمارستان رازی */
    () => `<rect x="-24" y="-24" width="48" height="24" fill="#f8fafc" stroke="#475569" stroke-width="1"/><path d="M-28 -24L0 -38L28 -24Z" fill="#0ea5e9"/><g transform="translate(0 -31)"><path d="M2 -4A4.4 4.4 0 1 0 2 4A3.4 3.4 0 1 1 2 -4Z" fill="#dc2626"/></g>${[-18, -10, 6, 14].map((x) => `<rect class="mht-win" x="${x}" y="-18" width="5" height="6" rx="1"/>`).join('')}<rect x="-4" y="-11" width="8" height="11" rx="3" fill="#92400e"/><g transform="translate(-30 0)"><path d="M0 0V-12" stroke="#78350f" stroke-width="1.2"/><g class="mht-lantern"><path d="M-4 -12h8v-8h-8z" fill="#fff" stroke="#475569" stroke-width=".7"/><path d="M-2 -16h4" stroke="#dc2626" stroke-width="1"/></g></g>`,
    /* ۴ خانهٔ بازرگان با صندوق */
    () => `<rect x="-22" y="-22" width="34" height="22" fill="#fde68a" stroke="#92400e" stroke-width="1"/><path d="M-26 -22L-5 -36L16 -22Z" fill="#b45309"/><rect x="-10" y="-12" width="7" height="12" rx="3" fill="#78350f"/><rect class="mht-win" x="2" y="-17" width="6" height="6" rx="1"/><g transform="translate(22 0)"><rect x="-8" y="-9" width="16" height="9" rx="1.4" fill="#d97706" stroke="#78350f" stroke-width=".8"/><path d="M-8 -9Q-8 -15 0 -15Q8 -15 8 -9Z" fill="#b45309" stroke="#78350f" stroke-width=".8"/><g class="mht-twinkle"><path d="M0 -20l1.6 -2l1.6 2l-1.6 2z" fill="#38bdf8"/></g><g class="mht-twinkle" style="animation-delay:-1.2s"><path d="M-5 -18l1.4 -2l1.4 2l-1.4 2z" fill="#f472b6"/></g></g>`,
    /* ۵ چنار کهن‌سال و کدو */
    () => `<path d="M-8 0Q-4 -16 -5 -28H5Q4 -16 8 0Z" fill="#a16207"/><g class="mht-sway">${[[-12, -36, 11], [0, -44, 13], [12, -36, 11], [-6, -30, 8], [7, -28, 8]].map(([cx, cy, r], i) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${i % 2 ? '#22c55e' : '#16a34a'}"/>`).join('')}</g><path d="M10 0Q16 -10 24 -12" stroke="#15803d" stroke-width="1.4" fill="none"/><ellipse cx="22" cy="-5" rx="8" ry="5.6" fill="#f97316" stroke="#c2410c" stroke-width=".8"/><path d="M22 -10.6V.6" stroke="#c2410c" stroke-width=".8"/>`,
    /* ۶ ورزشگاه با پرچم */
    () => `<path d="M-30 0V-14Q0 -26 30 -14V0Z" fill="#cbd5e1" stroke="#475569" stroke-width="1"/><path d="M-26 -12Q0 -22 26 -12" stroke="#94a3b8" stroke-width="1" fill="none"/>${[-20, -10, 0, 10, 20].map((x, i) => `<circle cx="${x}" cy="${-9 - (i % 2)}" r="1.8" fill="${['#ef4444', '#3b82f6', '#22c55e', '#f59e0b', '#a855f7'][i]}"/>`).join('')}<path d="M0 -20V-46" stroke="#475569" stroke-width="1.4"/><g class="mht-flag"><path d="M0 -46H16V-41H0Z" fill="#16a34a"/><path d="M0 -41H16V-36H0Z" fill="#fff"/><path d="M0 -36H16V-31H0Z" fill="#dc2626"/></g>`,
    /* ۷ خانهٔ فرهنگ بومی: فرش و سماورِ بخارکنان */
    () => `<path d="M-30 0L-26 -10H26L30 0Z" fill="#b91c1c" stroke="#7f1d1d" stroke-width=".8"/><path d="M-24 -5H24" stroke="#fde68a" stroke-width="1.4" stroke-dasharray="3 2"/><path d="M-30 0V2M-24 0V2M-18 0V2M-12 0V2M-6 0V2M0 0V2M6 0V2M12 0V2M18 0V2M24 0V2M30 0V2" stroke="#fde68a" stroke-width=".8"/><g transform="translate(-4 -10)"><path d="M-7 0H7L9 -4H-9Z" fill="#d97706"/><path d="M-8 -4Q-11 -14 -7 -22H7Q11 -14 8 -4Z" fill="#facc15" stroke="#92400e" stroke-width=".9"/><path d="M-8 -12H8" stroke="#dc2626" stroke-width="1.2"/><path d="M-4 -22H4V-25H-4Z" fill="#fde68a" stroke="#92400e" stroke-width=".7"/><path d="M-5 -25Q0 -29 5 -25Z" fill="#f59e0b"/><path d="M8 -9H12V-6" stroke="#92400e" stroke-width="1" fill="none"/><g class="mht-bob"><path d="M-2 -30q-3 -5 0 -9q3 -4 0 -8M3 -31q-2 -4 0 -7" stroke="#cbd5e1" stroke-width="1.2" fill="none" stroke-linecap="round"/></g></g><g transform="translate(18 -10)"><ellipse cx="0" cy="-5" rx="6" ry="5" fill="#2563eb" stroke="#1e3a8a" stroke-width=".8"/><path d="M5 -7L10 -10" stroke="#1e3a8a" stroke-width="1.4" stroke-linecap="round"/><circle cy="-11" r="1.6" fill="#1e3a8a"/></g>`,
    /* ۸ گذرگاه کوه با سپر */
    () => `<path d="M-32 0L-16 -36L-4 -14L-10 0Z" fill="#78716c"/><path d="M32 0L16 -38L4 -14L10 0Z" fill="#57534e"/><path d="M-16 -36L-20 -28L-15 -29ZM16 -38L13 -30L18 -31Z" fill="#fff"/><g transform="translate(0 -10)"><g class="mht-bob"><path d="M0 -8L7 -5V0Q7 6 0 9Q-7 6 -7 0V-5Z" fill="#dc2626" stroke="#7f1d1d" stroke-width=".8"/><path d="M0 -4L3 -3V0Q3 3 0 5Q-3 3 -3 0V-3Z" fill="#fde68a"/></g></g>`,
    /* ۹ کتاب‌فروشی: قفسه */
    () => `<rect x="-24" y="-30" width="48" height="30" rx="2" fill="#92400e" stroke="#78350f" stroke-width="1"/><path d="M-24 -15H24" stroke="#78350f" stroke-width="1.6"/>${Array.from({ length: 12 }, (_, i) => { const row = i < 6 ? -28 : -13, x = -21 + (i % 6) * 7.4; return `<rect x="${R1(x)}" y="${row + (i % 3)}" width="5.4" height="${12 - (i % 3)}" rx="1" fill="${['#ef4444', '#3b82f6', '#22c55e', '#facc15', '#a855f7', '#0d9488'][i % 6]}"/>`; }).join('')}<g transform="translate(0 -40)"><g class="mht-bob"><path d="M-8 0Q-4 -3 0 0Q4 -3 8 0V5Q4 2 0 5Q-4 2 -8 5Z" fill="#fff" stroke="#7c3aed" stroke-width=".8"/></g></g>`,
    /* ۱۰ کارگاه نقّاشی: سه‌پایه و آهو */
    () => `<path d="M-14 0L-6 -34M2 0L-6 -34M-6 -14V0" stroke="#92400e" stroke-width="1.6"/><rect x="-20" y="-36" width="28" height="22" rx="1" fill="#fff" stroke="#92400e" stroke-width="1.2"/><path d="M-16 -20Q-10 -28 -4 -24Q0 -30 4 -20Z" fill="#86efac"/><circle cx="2" cy="-30" r="2.6" fill="#facc15"/><g transform="translate(18 0)"><g class="mht-bob"><ellipse cx="0" cy="-10" rx="7" ry="4" fill="#d97706"/><path d="M-4 -7V0M4 -7V0" stroke="#92400e" stroke-width="1.4"/><circle cx="7" cy="-15" r="3" fill="#d97706"/><path d="M7 -18L5 -24M8 -18L11 -24" stroke="#78350f" stroke-width="1"/></g></g>`,
    /* ۱۱ رصدخانهٔ مراغه */
    () => `<path d="M-20 0V-16Q-20 -32 0 -32Q20 -32 20 -16V0Z" fill="#e2e8f0" stroke="#475569" stroke-width="1"/><path d="M-3 -32H3V-18H-3Z" fill="#1e293b"/><g class="mht-bob"><path d="M0 -22L18 -40" stroke="#334155" stroke-width="3.4" stroke-linecap="round"/></g><rect x="-5" y="-10" width="10" height="10" rx="4" fill="#92400e"/><g class="mht-twinkle"><path d="M24 -46l1.4 -3.4l1.4 3.4l3.4 1.4l-3.4 1.4l-1.4 3.4l-1.4 -3.4l-3.4 -1.4Z" fill="#facc15"/></g>`,
    /* ۱۲ البرزکوه و سیمرغ */
    () => `<path d="M-32 0L-6 -40L4 -26L14 -34L32 0Z" fill="#64748b"/><path d="M-6 -40L-12 -30L-6 -31L-1 -27ZM14 -34L10 -27L15 -28Z" fill="#fff"/><g class="mht-dove"><g transform="translate(-4 -50)"><path d="M0 0Q-10 -8 -18 -2Q-10 -2 -4 2Z" fill="#14b8a6"/><path d="M0 0Q10 -8 18 -2Q10 -2 4 2Z" fill="#14b8a6"/><ellipse rx="4" ry="2.6" fill="#0f766e"/><path d="M-2 2Q-6 8 -10 10M0 2Q0 9 -2 12M2 2Q6 8 8 10" stroke="#f59e0b" stroke-width="1.2" fill="none"/></g></g>`,
    /* ۱۳ قاب‌فروشی زیر باران */
    () => `<rect x="-22" y="-26" width="44" height="26" fill="#fef3c7" stroke="#92400e" stroke-width="1"/><path d="M-26 -26H26L22 -32H-22Z" fill="#7c3aed"/><path class="mht-awning" d="M-24 -26h48" stroke="#fff" stroke-width="1" stroke-dasharray="4 4"/><rect x="-16" y="-20" width="12" height="12" fill="#fff" stroke="#92400e" stroke-width="2"/><path d="M-13 -14h6" stroke="#7c3aed" stroke-width="1"/><rect x="4" y="-20" width="10" height="20" rx="2" fill="#78350f"/>${[-20, -8, 4, 16, 26].map((x, i) => `<path class="mht-drop" style="animation-delay:-${i * 0.3}s" d="M${x} -46l-1.4 4" stroke="#38bdf8" stroke-width="1.4" stroke-linecap="round"/>`).join('')}<path d="M-26 -40Q-26 -50 -14 -48Q-8 -56 4 -50Q14 -54 18 -46Q28 -46 26 -40Z" fill="#cbd5e1"/>`,
    /* ۱۴ ایستگاه آتش‌نشانی */
    () => `<rect x="-26" y="-26" width="40" height="26" fill="#fecaca" stroke="#b91c1c" stroke-width="1"/><path d="M-28 -26H16L10 -34H-22Z" fill="#b91c1c"/><rect x="-20" y="-18" width="14" height="18" fill="#7f1d1d"/><path d="M-20 -12H-6M-20 -6H-6" stroke="#fecaca" stroke-width=".8"/><circle class="hdt-siren" cx="6" cy="-30" r="2.4" fill="#ef4444"/><g transform="translate(22 0)"><rect x="-6" y="-12" width="14" height="10" rx="1.4" fill="#dc2626"/><circle cx="-2" cy="-1" r="2.4" fill="#1f2937"/><circle cx="5" cy="-1" r="2.4" fill="#1f2937"/><path d="M-6 -14L8 -20" stroke="#cbd5e1" stroke-width="1.4"/></g>`,
    /* ۱۵ کاجستان و سیم پیام */
    () => pine(-16, 0, 1, 0) + pine(0, 0, 1.2, 1) + pine(16, 0, 1, 2) + `<path d="M-32 -30Q0 -24 32 -30" stroke="#475569" stroke-width=".8" fill="none"/><path d="M-30 0V-32M30 0V-32" stroke="#78350f" stroke-width="1.4"/><g class="mht-kite"><path d="M-26 -42Q-18 -46 -10 -42M-24 -38Q-16 -42 -8 -38" stroke="#94a3b8" stroke-width="1.2" fill="none" stroke-linecap="round"/></g>`,
    /* ۱۶ خانهٔ عبدالله و طبیب */
    () => `<rect x="-22" y="-22" width="36" height="22" fill="#e0f2fe" stroke="#0369a1" stroke-width="1"/><path d="M-26 -22L-4 -36L18 -22Z" fill="#0d9488"/><rect class="mht-win" x="-16" y="-16" width="7" height="7" rx="1"/><rect x="0" y="-12" width="7" height="12" rx="3" fill="#78350f"/><circle class="mht-smoke" cx="8" cy="-36" r="2.4"/><circle class="mht-smoke" cx="8" cy="-36" r="2" style="animation-delay:-1.4s"/>${kid(22, '#0d9488', '#1f2937', 0)}`,
    /* ۱۷ راه مورچه‌ها */
    () => `<path d="M-30 0Q-10 -6 10 0T30 -2" stroke="#d6b88c" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M-6 0Q0 -14 10 -14Q20 -14 20 0Z" fill="#a16207" stroke="#78350f" stroke-width="1"/><ellipse cx="7" cy="-2" rx="3" ry="2.4" fill="#422006"/>${[-22, -12, 24].map((x, i) => `<g transform="translate(${x} -2)"><g class="mht-bob" style="animation-delay:-${i * 0.3}s"><ellipse cx="-2" cy="0" rx="2" ry="1.4" fill="#7c2d12"/><circle cx="1" cy="0" r="1.3" fill="#7c2d12"/><path d="M-3 -2L4 -6" stroke="#65a30d" stroke-width="2.2" stroke-linecap="round"/></g></g>`).join('')}` + flowers(-26, -4, 2, 3)
  ];

  function base() {
    const zones = ZONE.map(([x, y, w, h], r) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="38" fill="${CH_C[r]}" opacity=".1"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="38" fill="none" stroke="${CH_C[r]}" stroke-opacity=".28" stroke-width="2" stroke-dasharray="2 8" stroke-linecap="round"/>`).join('');
    const grass = Array.from({ length: 44 }, (_, i) => { const x = (i * 157) % 790 + 5, y = (i * 263) % 590 + 5; return `<path d="M${x} ${y}l2 -5l2 5M${x + 6} ${y + 2}l1.6 -4l1.6 4" stroke="#6b8f3a" stroke-width="1" fill="none" opacity=".45"/>`; }).join('');
    return `<defs><linearGradient id="ghtGround" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbf3dc"/><stop offset=".5" stop-color="#f2ead0"/><stop offset="1" stop-color="#e7f0c8"/></linearGradient><pattern id="ghtDots" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="#c9b98f" opacity=".45"/></pattern></defs>
      <rect x="-20" y="-60" width="840" height="740" fill="url(#ghtGround)"/><rect x="-20" y="-60" width="840" height="740" fill="url(#ghtDots)"/>${zones}${grass}
      <path d="M520 640Q540 520 520 470Q500 420 530 360Q552 318 540 300" stroke="#7dd3fc" stroke-width="10" fill="none" stroke-linecap="round" opacity=".7"/><path class="mht-flow" d="M520 640Q540 520 520 470Q500 420 530 360Q552 318 540 300" stroke="#fff" stroke-width="1.6" fill="none" stroke-dasharray="5 9"/>`;
  }
  function decor() {
    const lm = STOPS.map((s, i) => `<g class="mht-lm" transform="translate(${s.x} ${R1(s.y - 30)})">${LM[i]()}</g>`).join('');
    const labels = ZONE.map(([x, y, w, h], r) => { const cx = x + w / 2, cy = r < 3 ? y - 30 : y + h + 24; const t = 'فصل ' + '۱۲۳۴۵۶'[r] + ': ' + CH_T[r]; const bw = 26 + t.length * 6.4; return `<g transform="translate(${R1(cx)} ${cy})"><rect x="${R1(-bw / 2)}" y="-11" width="${R1(bw)}" height="22" rx="11" fill="#fff" stroke="${CH_C[r]}" stroke-width="1.6" opacity=".96"/><text y="5" text-anchor="middle" font-size="12" font-weight="900" fill="${CH_INK[r]}" ${FONT}>${t}</text></g>`; }).join('');
    const trees = [[590, 70, 0.8, '#22c55e'], [760, 170, 0.75, '#16a34a'], [610, 260, 0.7, '#4ade80'], [300, 100, 0.8, '#22c55e'], [500, 170, 0.75, '#16a34a'], [300, 250, 0.7, '#4ade80'], [40, 80, 0.8, '#22c55e'], [230, 160, 0.75, '#16a34a'], [40, 250, 0.7, '#4ade80'], [220, 360, 0.75, '#22c55e'], [40, 440, 0.7, '#16a34a'], [500, 540, 0.75, '#22c55e'], [300, 450, 0.7, '#4ade80'], [760, 400, 0.8, '#16a34a'], [600, 560, 0.75, '#22c55e'], [760, 590, 0.7, '#4ade80']].map(([x, y, s, c], k) => tree(x, y, s, c, k)).join('');
    const pines = [[310, 330, 0.8], [420, 340, 0.7], [470, 380, 0.75]].map(([x, y, s], k) => pine(x, y, s, k)).join('');
    const fl = [[650, 120, 3], [760, 260, 3], [400, 210, 3], [330, 120, 3], [140, 130, 3], [140, 270, 3], [150, 400, 3], [140, 560, 3], [420, 420, 3], [420, 580, 3], [660, 460, 4], [760, 470, 3]].map(([x, y, n], k) => flowers(x, y, n, k)).join('');
    /* حرف‌های الفبا که مثل پروانه در هوا شناورند */
    const letters = ['ق', 'ص', 'ه', 'ک', 'ت', 'ا', 'ب'].map((t, i) => `<g transform="translate(${[650, 400, 130, 140, 400, 660, 270][i]} ${[40, 210, 40, 330, 312, 330, 300][i]})"><text class="mht-letter" style="animation-delay:-${i * 0.7}s;font-family:Lalezar,Vazirmatn,Tahoma,sans-serif" font-size="15" text-anchor="middle" fill="${CH_INK[i % 6]}" opacity=".55">${t}</text></g>`).join('');
    const bird = `<g transform="translate(560 26)"><g class="mht-dove"><path d="M-6 0Q-3 -4 0 0Q3 -4 6 0" stroke="#475569" stroke-width="1.4" fill="none"/></g></g>`;
    const fireflies = Array.from({ length: 16 }, (_, i) => `<circle class="mht-firefly" cx="${(i * 127) % 780 + 10}" cy="${(i * 211) % 560 + 20}" r="1.8" style="animation-delay:-${(i * 0.7) % 5}s"/>`).join('');
    return `<g class="mht ght">${trees}${pines}${fl}${letters}${bird}${labels}${lm}${fireflies}</g>`;
  }

  root.GhessehaTrip = function (ctx) {
    return {
      id: 'shahr-ghesseha',
      title: 'نقشهٔ شهر قصه‌ها',
      sub: 'قالیچهٔ پرنده بر فراز شش محلّهٔ شهر پرواز می‌کند؛ هر محلّه یک فصل کتاب فارسی است. روی هر ایستگاه بزن تا راه بیفتد!',
      mapLabel: 'نقشهٔ شهر قصه‌ها با ۱۸ ایستگاه در شش محلّه',
      hint: 'روی هر ایستگاه بزن تا قالیچهٔ پرنده راه بیفتد!',
      vb: [0, -52, 800, 684],
      zoom: 1.7,
      accent: '#6d28d9',
      base: base(),
      decor: decor(),
      cloudY: [0.08, 0.48, 0.9],
      stops: STOPS,
      legs: LEGS,
      word: 'ایستگاه',
      again: 'دوباره سر بزن',
      icon: (i) => ICONS[i],
      status: ctx.status,
      info: ctx.info, open: ctx.open, tone: ctx.tone, sound: ctx.sound, toast: ctx.toast, lockedNotice: ctx.lockedNotice
    };
  };
  root.GhessehaTrip.STOPS = STOPS;
  root.GhessehaTrip.LEGS = LEGS;
  root.GhessehaTrip.ICONS = ICONS;
})(window);
