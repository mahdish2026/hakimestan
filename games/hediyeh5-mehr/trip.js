/* سفر مهربانی — نقشهٔ سفر متحرک: ون مهربانی در شهرِ قصه‌ها از ۱۷ ایستگاهِ کتاب می‌گذرد (پیکربندی HakimTrip).
   کنار هر ایستگاه نشانهٔ همان درس ساخته شده: باغ گل، آسیاب مزرعه، کبوترخانه، مسجد و رنگین‌کمان، پل، مدرسه و افق روشن.
   چهرهٔ پیامبران و امامان کشیده نمی‌شود؛ فقط نماد و نور. */
(function (root) {
  'use strict';
  const T = root.HakimTrip;
  if (!T) return;
  const R1 = (v) => Math.round(v * 10) / 10;

  /* ───── ایستگاه‌ها: سه ردیف مارپیچ، از راست به چپ شروع می‌شود ───── */
  const P = [
    [722, 112, 'باغ گل'], [600, 94, 'مزرعه'], [478, 118, 'کبوترخانه'], [356, 96, 'تپهٔ ستاره'], [234, 116, 'گلستان'], [104, 100, 'بازارچه'],
    [96, 306, 'مسجد جامع'], [222, 322, 'ادارهٔ پست'], [348, 296, 'میدان جشن'], [474, 316, 'ساحل دجله'], [600, 298, 'سروستان'], [720, 318, 'تپهٔ ابری'],
    [706, 512, 'چشمه'], [566, 494, 'تماشاخانه'], [424, 516, 'پل آریاشهر'], [284, 496, 'مدرسه'], [138, 508, 'افق روشن']
  ];
  const STOPS = P.map(([x, y, name], i) => ({ x, y, name, stage: i, lab: [0, 31], park: [40, 6] }));
  const NOTES = ['ون مهربانی راه افتاد؛ بوق بوق!', '', 'کبوترها بالای سر ون می‌چرخند', '', '', 'از کنار حاشیهٔ شهر پایین می‌رویم', '', '', 'صدای جشن از دور می‌آید', '', '', 'جاده از کنار دریاچه پایین می‌رود', '', 'آب چشمه از زیر پل می‌گذرد', '', ''];
  const LEGS = STOPS.slice(1).map((s, k) => {
    if (k === 5) return { v: 'van', via: [[52, 160], [46, 250]], note: NOTES[k] };
    if (k === 11) return { v: 'van', via: [[760, 380], [752, 450]], note: NOTES[k] };
    return { v: 'van', bend: k % 2 ? 0.1 : -0.1, note: NOTES[k] || undefined };
  });

  /* ───── آیکون ایستگاه‌ها (۶۴×۶۴) ───── */
  const ic = (b) => `<svg viewBox="0 0 64 64">${b}</svg>`;
  const ICONS = [
    ic('<path d="M32 58L20 30H44Z" fill="#f472b6" stroke="#9d174d" stroke-width="2"/><path d="M32 40V22M24 36L18 20M40 36L46 20" stroke="#16a34a" stroke-width="3"/><circle cx="32" cy="16" r="8" fill="#ef4444"/><circle cx="17" cy="18" r="7" fill="#facc15"/><circle cx="47" cy="18" r="7" fill="#a855f7"/><circle cx="32" cy="16" r="3" fill="#fde68a"/><circle cx="17" cy="18" r="2.6" fill="#fff"/><circle cx="47" cy="18" r="2.6" fill="#fff"/>'),
    ic('<ellipse cx="32" cy="50" rx="22" ry="8" fill="#92400e"/><path d="M32 48V28" stroke="#16a34a" stroke-width="4" stroke-linecap="round"/><path d="M32 32C20 32 14 22 16 14C26 14 32 22 32 32Z" fill="#22c55e" stroke="#15803d" stroke-width="2"/><path d="M32 36C42 36 50 28 48 18C38 18 32 26 32 36Z" fill="#4ade80" stroke="#15803d" stroke-width="2"/>'),
    ic('<path d="M10 34C16 22 30 20 38 26L52 18L48 30C50 42 38 50 24 48C16 47 10 42 10 34Z" fill="#fff" stroke="#2563eb" stroke-width="2.6" stroke-linejoin="round"/><path d="M22 34C28 30 34 31 38 36" stroke="#93c5fd" stroke-width="2.4" fill="none"/><circle cx="44" cy="24" r="2" fill="#1e3a8a"/><path d="M52 18L60 20L52 24" fill="#f59e0b"/><path d="M14 52Q26 46 34 54" stroke="#16a34a" stroke-width="2.4" fill="none"/><ellipse cx="22" cy="51" rx="4" ry="2" fill="#4ade80"/><ellipse cx="30" cy="53" rx="4" ry="2" fill="#4ade80"/>'),
    ic('<path d="M32 6L39 23L57 24L43 35L48 53L32 43L16 53L21 35L7 24L25 23Z" fill="#facc15" stroke="#b45309" stroke-width="2.4" stroke-linejoin="round"/><path d="M32 16L35 26L44 27" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".7"/><path d="M54 6v8M50 10h8" stroke="#f59e0b" stroke-width="2.4" stroke-linecap="round"/>'),
    ic('<circle cx="32" cy="30" r="22" fill="#fb7185"/><circle cx="32" cy="30" r="16" fill="#f43f5e"/><circle cx="32" cy="30" r="10" fill="#e11d48"/><path d="M32 20Q40 26 32 30Q24 26 32 20Z" fill="#fda4af"/><circle cx="32" cy="30" r="3.6" fill="#fde68a"/><path d="M20 50Q32 58 44 50" stroke="#16a34a" stroke-width="4" fill="none" stroke-linecap="round"/>'),
    ic('<rect x="10" y="24" width="44" height="28" rx="4" fill="#b45309" stroke="#78350f" stroke-width="2.4"/><path d="M10 24Q32 6 54 24Z" fill="#d97706" stroke="#78350f" stroke-width="2.4" stroke-linejoin="round"/><rect x="27" y="22" width="10" height="14" rx="2" fill="#facc15" stroke="#78350f" stroke-width="2"/><circle cx="32" cy="30" r="2" fill="#78350f"/><path d="M14 38H50" stroke="#78350f" stroke-width="2"/>'),
    ic('<path d="M6 46A26 26 0 0 1 58 46" stroke="#ef4444" stroke-width="5" fill="none"/><path d="M11 46A21 21 0 0 1 53 46" stroke="#f59e0b" stroke-width="5" fill="none"/><path d="M16 46A16 16 0 0 1 48 46" stroke="#22c55e" stroke-width="5" fill="none"/><path d="M21 46A11 11 0 0 1 43 46" stroke="#3b82f6" stroke-width="5" fill="none"/><ellipse cx="14" cy="50" rx="10" ry="6" fill="#fff" stroke="#94a3b8" stroke-width="1.6"/><ellipse cx="50" cy="50" rx="10" ry="6" fill="#fff" stroke="#94a3b8" stroke-width="1.6"/>'),
    ic('<rect x="8" y="16" width="48" height="34" rx="4" fill="#fff" stroke="#2563eb" stroke-width="2.6"/><path d="M8 18L32 36L56 18" stroke="#2563eb" stroke-width="2.6" fill="none" stroke-linejoin="round"/><path d="M32 46C24 40 26 34 32 38C38 34 40 40 32 46Z" fill="#ef4444"/>'),
    ic('<path d="M32 4V12" stroke="#78350f" stroke-width="3"/><rect x="22" y="10" width="20" height="6" rx="2" fill="#f59e0b"/><path d="M18 18Q32 10 46 18Q52 34 46 48Q32 56 18 48Q12 34 18 18Z" fill="#ef4444" stroke="#991b1b" stroke-width="2.4"/><path d="M26 18Q22 34 26 48M38 18Q42 34 38 48" stroke="#fca5a5" stroke-width="2" fill="none"/><rect x="22" y="48" width="20" height="6" rx="2" fill="#f59e0b"/><path d="M32 54V60" stroke="#f59e0b" stroke-width="3"/>'),
    ic('<path d="M12 56V36H52V56Z" fill="#fde68a" stroke="#b45309" stroke-width="2"/><path d="M14 36Q14 14 32 12Q50 14 50 36Z" fill="#f59e0b" stroke="#b45309" stroke-width="2.4"/><path d="M22 20Q28 16 32 16" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".8"/><path d="M32 12V4" stroke="#b45309" stroke-width="2"/><path d="M35 3A4 4 0 1 0 35 9A3 3 0 1 1 35 3Z" fill="#b45309"/><path d="M27 56V46Q32 40 37 46V56Z" fill="#78350f"/>'),
    ic('<path d="M32 4C22 18 18 34 22 50H42C46 34 42 18 32 4Z" fill="#15803d" stroke="#14532d" stroke-width="2.4"/><path d="M32 12C28 24 27 36 29 46" stroke="#4ade80" stroke-width="2.4" fill="none" stroke-linecap="round"/><rect x="29" y="50" width="6" height="10" fill="#78350f"/>'),
    ic('<g stroke="#f59e0b" stroke-width="3" stroke-linecap="round"><path d="M40 6V12M54 14L50 18M60 28H54M26 14L30 18"/></g><circle cx="40" cy="28" r="12" fill="#facc15" stroke="#d97706" stroke-width="2"/><path d="M8 48Q8 38 18 38Q22 28 34 32Q46 30 48 42Q58 42 56 50Q54 56 46 56H16Q8 56 8 48Z" fill="#fff" stroke="#64748b" stroke-width="2.4"/>'),
    ic('<path d="M32 6C32 6 14 28 14 40A18 18 0 0 0 50 40C50 28 32 6 32 6Z" fill="#38bdf8" stroke="#0369a1" stroke-width="2.6"/><path d="M24 38Q24 30 30 24" stroke="#fff" stroke-width="3.4" fill="none" stroke-linecap="round"/><circle cx="26" cy="46" r="2.4" fill="#fff" opacity=".8"/>'),
    ic('<path d="M10 14Q32 4 54 14V32Q54 54 32 58Q10 54 10 32Z" fill="#facc15" stroke="#b45309" stroke-width="2.6"/><path d="M18 26Q22 22 26 26M38 26Q42 22 46 26" stroke="#78350f" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M20 38Q32 50 44 38Q32 44 20 38Z" fill="#b91c1c"/><circle cx="16" cy="34" r="3" fill="#fb7185" opacity=".7"/><circle cx="48" cy="34" r="3" fill="#fb7185" opacity=".7"/>'),
    ic('<rect x="4" y="44" width="56" height="12" rx="3" fill="#38bdf8"/><path d="M6 46Q18 22 32 22Q46 22 58 46" stroke="#b45309" stroke-width="5" fill="none"/><path d="M4 28H60" stroke="#78350f" stroke-width="4"/><path d="M16 28V38M26 24V28M38 24V28M48 28V38" stroke="#78350f" stroke-width="2.4"/><path d="M12 52h8M36 50h10" stroke="#fff" stroke-width="2" stroke-linecap="round"/>'),
    ic('<rect x="8" y="8" width="48" height="48" rx="4" fill="#fff" stroke="#334155" stroke-width="2.6"/><rect x="14" y="14" width="36" height="10" rx="2" fill="#ef4444"/><rect x="14" y="30" width="16" height="14" rx="2" fill="#38bdf8"/><path d="M34 32H50M34 38H50M34 44H46M14 50H50" stroke="#64748b" stroke-width="2.4" stroke-linecap="round"/>'),
    ic('<g stroke="#f59e0b" stroke-width="3.4" stroke-linecap="round"><path d="M32 6V14M12 14L18 20M52 14L46 20M4 32H12M60 32H52"/></g><path d="M14 40A18 18 0 0 1 50 40Z" fill="#fb923c" stroke="#c2410c" stroke-width="2.4"/><path d="M4 40H60" stroke="#c2410c" stroke-width="3"/><path d="M4 48Q20 44 32 48T60 48V58H4Z" fill="#4ade80" stroke="#15803d" stroke-width="2"/>')
  ];

  /* ───── نشانه‌های کنار ایستگاه (خط زمین = ۰، بالای سنجاق) ───── */
  const house = (x, y, s, wall, roof, k) => `<g transform="translate(${R1(x)} ${R1(y)}) scale(${s})"><ellipse cx="0" cy="1" rx="17" ry="3" fill="rgba(0,0,0,.12)"/><rect x="-13" y="-16" width="26" height="17" fill="${wall}" stroke="rgba(0,0,0,.25)" stroke-width=".8"/><path d="M-16 -15L0 -29L16 -15Z" fill="${roof}" stroke="rgba(0,0,0,.25)" stroke-width=".8"/><rect x="6" y="-27" width="4.5" height="8" fill="#7c2d12"/><circle class="mht-smoke" cx="8.2" cy="-30" r="2.6" style="animation-delay:-${k * 0.9}s"/><circle class="mht-smoke" cx="8.2" cy="-30" r="2" style="animation-delay:-${k * 0.9 + 1.4}s"/><rect class="mht-win" x="-10" y="-12" width="6.5" height="6" rx="1"/><rect class="mht-win" x="3.5" y="-12" width="6.5" height="6" rx="1"/><rect x="-3" y="-8" width="6" height="9" rx="1" fill="#92400e"/></g>`;
  const tree = (x, y, s, c, k) => `<g transform="translate(${R1(x)} ${R1(y)}) scale(${s})"><ellipse cx="0" cy="1" rx="10" ry="2.6" fill="rgba(0,0,0,.14)"/><rect x="-1.8" y="-10" width="3.6" height="11" fill="#7c4a1d"/><g class="mht-sway" style="animation-delay:-${k * 0.7}s"><circle cx="0" cy="-16" r="9" fill="${c}"/><circle cx="-6" cy="-11" r="6" fill="${c}"/><circle cx="6" cy="-11" r="6" fill="${c}"/><circle cx="-3" cy="-19" r="3" fill="#fff" opacity=".18"/></g></g>`;
  const flowers = (x, y, n, k) => Array.from({ length: n }, (_, i) => { const fx = x + (i - (n - 1) / 2) * 7, fy = y + (i % 2) * 3; return `<g transform="translate(${R1(fx)} ${R1(fy)})"><path d="M0 0V-6" stroke="#16a34a" stroke-width="1.2"/><g class="mht-bob" style="animation-delay:-${(k + i) * 0.4}s"><circle cy="-7" r="2.6" fill="${['#f472b6', '#facc15', '#a855f7', '#f87171', '#fb923c'][(i + k) % 5]}"/><circle cy="-7" r="1" fill="#fff"/></g></g>`; }).join('');
  const LM = [
    /* ۱ باغ گل: آلاچیقِ گل‌سرخ */
    () => `<path d="M-22 0V-26Q0 -48 22 -26V0" fill="none" stroke="#a16207" stroke-width="3"/><path d="M-22 -26Q0 -48 22 -26" fill="none" stroke="#16a34a" stroke-width="7" stroke-linecap="round" opacity=".9"/>${[-18, -10, -2, 6, 14, 20].map((x, i) => `<circle class="mht-bob" style="animation-delay:-${i * 0.3}s" cx="${x}" cy="${R1(-26 - Math.sin(((x + 22) / 44) * Math.PI) * 12)}" r="2.8" fill="${i % 2 ? '#f43f5e' : '#fb7185'}"/>`).join('')}${flowers(0, 0, 5, 0)}`,
    /* ۲ مزرعه: آسیاب بادی و جوانه‌ها */
    () => `<path d="M-6 0L-3 -30H3L6 0Z" fill="#fef3c7" stroke="#a16207" stroke-width="1.2"/><rect x="-2" y="-8" width="4" height="8" fill="#92400e"/><g transform="translate(0 -30)"><g class="mht-mill">${[0, 90, 180, 270].map((a) => `<path d="M0 0L-2.6 -20H2.6Z" fill="#fff" stroke="#a16207" stroke-width=".8" transform="rotate(${a})"/>`).join('')}<circle r="2.4" fill="#a16207"/></g></g>${[14, 22, 30].map((x, i) => `<path d="M${x} 0V-4" stroke="#15803d" stroke-width="1.4"/><g class="mht-sway" style="animation-delay:-${i * 0.5}s"><path d="M${x} -4q-4 -2 -5 -6q4 0 5 6q1 -6 5 -6q-1 4 -5 6Z" fill="#4ade80"/></g>`).join('')}<path d="M-30 1H-10" stroke="#a16207" stroke-width="1.4" stroke-dasharray="2 2"/>`,
    /* ۳ کبوترخانه */
    () => `<path d="M-10 0V-28H10V0Z" fill="#fde68a" stroke="#a16207" stroke-width="1.2"/><path d="M-13 -28L0 -40L13 -28Z" fill="#b45309"/>${[-5, 5].map((x) => `<circle cx="${x}" cy="-20" r="2.2" fill="#78350f"/><circle cx="${x}" cy="-11" r="2.2" fill="#78350f"/>`).join('')}${[0, 1, 2].map((i) => `<g class="mht-dove" style="animation-delay:-${i * 1.6}s"><path d="M0 0q3 -3 6 0q3 -3 6 0" transform="translate(${-6 + i * 4} ${-46 - i * 4})" stroke="#fff" stroke-width="1.8" fill="none" stroke-linecap="round"/></g>`).join('')}`,
    /* ۴ تپهٔ ستاره */
    () => `<path d="M-26 0Q0 -26 26 0Z" fill="#86efac" stroke="#16a34a" stroke-width="1"/><g transform="translate(0 -34)"><circle class="mht-glow" r="11" fill="#fef08a"/><path class="mht-twinkle" d="M0 -9L2.4 -2.4L9 0L2.4 2.4L0 9L-2.4 2.4L-9 0L-2.4 -2.4Z" fill="#facc15" stroke="#b45309" stroke-width=".8"/></g>`,
    /* ۵ گلستان: بوتهٔ گل صدبرگ */
    () => `<ellipse cx="0" cy="-10" rx="22" ry="12" fill="#22c55e"/><ellipse cx="-8" cy="-16" rx="10" ry="8" fill="#16a34a"/>${[[-12, -12], [0, -20], [12, -12], [-4, -6], [8, -4]].map(([x, y], i) => `<g transform="translate(${x} ${y})"><g class="mht-bloom" style="animation-delay:-${i * 0.6}s"><circle r="4.4" fill="#fb7185"/><circle r="2.6" fill="#e11d48"/><circle r="1" fill="#fde68a"/></g></g>`).join('')}`,
    /* ۶ بازارچه */
    () => [-14, 12].map((x, i) => `<g transform="translate(${x} 0)"><rect x="-11" y="-14" width="22" height="14" fill="#fef3c7" stroke="#a16207" stroke-width="1"/><g class="mht-awning" style="animation-delay:-${i}s"><path d="M-13 -14L-11 -22H11L13 -14Z" fill="${i ? '#3b82f6' : '#ef4444'}"/><path d="M-8 -22L-9 -14M-2 -22L-2.4 -14M4 -22L4.4 -14M9 -22L10 -14" stroke="#fff" stroke-width="2.2"/></g>${[-6, 0, 6].map((fx, k) => `<circle cx="${fx}" cy="-4" r="2.6" fill="${['#f97316', '#facc15', '#ef4444'][(k + i) % 3]}"/>`).join('')}</g>`).join(''),
    /* ۷ مسجد جامع و رنگین‌کمان جمعه */
    () => `<g class="mht-rainbow" opacity=".85">${['#ef4444', '#f59e0b', '#22c55e', '#3b82f6', '#a855f7'].map((c, i) => `<path d="M${-34 + i * 3} -6A${34 - i * 3} ${30 - i * 3} 0 0 1 ${34 - i * 3} -6" stroke="${c}" stroke-width="3" fill="none"/>`).join('')}</g><rect x="-14" y="-16" width="28" height="16" fill="#e0f2fe" stroke="#0e7490" stroke-width="1"/><path d="M-12 -16Q-12 -34 0 -36Q12 -34 12 -16Z" fill="#0891b2" stroke="#155e75" stroke-width="1"/><path d="M0 -36V-41" stroke="#facc15" stroke-width="1.6"/><rect x="17" y="-38" width="5" height="38" fill="#e0f2fe" stroke="#0e7490" stroke-width="1"/><path d="M16 -38L19.5 -45L23 -38Z" fill="#0891b2"/><path d="M-4 0V-8Q0 -12 4 -8V0Z" fill="#155e75"/>`,
    /* ۸ ادارهٔ پست */
    () => `<rect x="-18" y="-20" width="30" height="20" fill="#fde68a" stroke="#a16207" stroke-width="1"/><path d="M-20 -20H14L10 -26H-16Z" fill="#dc2626"/><g transform="translate(-3 -13)"><rect x="-7" y="-4.5" width="14" height="9" rx="1" fill="#fff" stroke="#2563eb" stroke-width="1"/><path d="M-7 -4L0 1L7 -4" stroke="#2563eb" stroke-width="1" fill="none"/></g><g transform="translate(22 0)"><rect x="-1" y="-10" width="2" height="10" fill="#334155"/><rect x="-5" y="-18" width="10" height="9" rx="4" fill="#2563eb"/><g class="mht-flag"><path d="M5 -18V-24L10 -22L5 -20" fill="#ef4444"/></g></g><g class="mht-letter"><path d="M-2 -34h9v6h-9Z M-2 -34l4.5 3 4.5 -3" fill="#fff" stroke="#2563eb" stroke-width=".8"/></g>`,
    /* ۹ میدان جشن: ریسهٔ فانوس و بادکنک */
    () => `<path d="M-30 -24Q0 -12 30 -24" stroke="#78350f" stroke-width="1" fill="none"/>${[-22, -11, 0, 11, 22].map((x, i) => `<g transform="translate(${x} ${R1(-24 + 12 * (1 - Math.pow(x / 30, 2)) - 0)})"><g class="mht-lantern" style="animation-delay:-${i * 0.4}s"><path d="M0 0v2" stroke="#78350f"/><rect x="-3" y="2" width="6" height="8" rx="2.4" fill="${['#ef4444', '#f59e0b', '#22c55e', '#3b82f6', '#a855f7'][i]}"/></g></g>`).join('')}${[[-16, '#f472b6', 0], [6, '#38bdf8', 1.3], [20, '#facc15', 2.5]].map(([x, c, d]) => `<g class="mht-balloon" style="animation-delay:-${d}s"><ellipse cx="${x}" cy="-32" rx="4.4" ry="5.6" fill="${c}"/><path d="M${x} -26.4q-1.6 4 0 8" stroke="#64748b" stroke-width=".7" fill="none"/></g>`).join('')}<path d="M-6 0V-10M6 0V-10" stroke="#a16207" stroke-width="2"/><path d="M-9 -10H9L0 -18Z" fill="#facc15"/>`,
    /* ۱۰ ساحل دجله: گنبد طلایی */
    () => `<rect x="-16" y="-12" width="32" height="12" fill="#fef3c7" stroke="#a16207" stroke-width="1"/><path d="M-12 -12Q-12 -32 0 -34Q12 -32 12 -12Z" fill="#f59e0b" stroke="#b45309" stroke-width="1"/><path class="mht-shine" d="M-6 -24Q-4 -29 0 -30" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M0 -34V-40" stroke="#b45309" stroke-width="1.4"/><circle cx="0" cy="-41" r="1.6" fill="#b45309"/>${[-22, 22].map((x) => `<rect x="${x - 2}" y="-30" width="4" height="30" fill="#fde68a" stroke="#b45309" stroke-width=".8"/><path d="M${x - 3} -30L${x} -36L${x + 3} -30Z" fill="#f59e0b"/>`).join('')}`,
    /* ۱۱ سروستان */
    () => [-16, 0, 16].map((x, i) => `<g transform="translate(${x} 0) scale(${i === 1 ? 1.15 : 0.9})"><rect x="-1.4" y="-5" width="2.8" height="5" fill="#78350f"/><g class="mht-sway" style="animation-delay:-${i * 0.8}s"><path d="M0 -40C-8 -26 -9 -14 -6 -5H6C9 -14 8 -26 0 -40Z" fill="#15803d" stroke="#14532d" stroke-width="1"/><path d="M0 -34C-3 -24 -4 -16 -2 -8" stroke="#4ade80" stroke-width="1.4" fill="none"/></g></g>`).join(''),
    /* ۱۲ تپهٔ ابری: خورشید پشت ابر */
    () => `<path d="M-26 0Q0 -20 26 0Z" fill="#86efac" stroke="#16a34a" stroke-width="1"/><g transform="translate(6 -30)"><g class="mht-rays">${Array.from({ length: 8 }, (_, i) => `<path d="M0 -15L2 -11H-2Z" fill="#f59e0b" transform="rotate(${i * 45})"/>`).join('')}</g><circle r="9" fill="#facc15" stroke="#d97706" stroke-width="1"/></g><g class="mht-cloudpeek"><path d="M-20 -22Q-20 -30 -12 -30Q-9 -37 -1 -34Q6 -36 8 -28Q14 -28 13 -22Z" fill="#fff" stroke="#94a3b8" stroke-width="1"/></g>`,
    /* ۱۳ چشمه */
    () => `<path d="M-24 0Q-22 -22 -6 -26Q8 -28 18 -18Q26 -10 24 0Z" fill="#a8a29e" stroke="#78716c" stroke-width="1"/><path d="M-4 -24Q-6 -12 -8 0H6Q4 -12 2 -24Z" fill="#7dd3fc"/><path class="mht-fall" d="M-3 -22V0M1 -22V0" stroke="#fff" stroke-width="1.2" stroke-dasharray="3 4"/><ellipse cx="-1" cy="1" rx="14" ry="3.4" fill="#38bdf8"/><ellipse class="mht-ripple" cx="-1" cy="1" rx="5" ry="1.4" fill="none" stroke="#fff" stroke-width="1"/>${[0, 1, 2].map((i) => `<circle class="mht-drop" style="animation-delay:-${i * 0.5}s" cx="${-6 + i * 5}" cy="-2" r="1.3" fill="#e0f2fe"/>`).join('')}`,
    /* ۱۴ تماشاخانه */
    () => `<path d="M-24 0V-20L0 -36L24 -20V0Z" fill="#7c3aed" stroke="#4c1d95" stroke-width="1"/><path d="M-24 -20L0 -36L24 -20" stroke="#facc15" stroke-width="2" fill="none"/><path d="M0 -36V-44" stroke="#4c1d95" stroke-width="1.2"/><g class="mht-flag"><path d="M0 -44L9 -41L0 -38Z" fill="#f43f5e"/></g><path d="M-12 0V-16Q0 -24 12 -16V0Z" fill="#1e1b4b"/><g class="mht-curtain-l"><path d="M-12 0V-16Q-6 -20 -1 -19Q-5 -8 -4 0Z" fill="#dc2626"/></g><g class="mht-curtain-r"><path d="M12 0V-16Q6 -20 1 -19Q5 -8 4 0Z" fill="#dc2626"/></g><circle cx="0" cy="-8" r="3.2" fill="#facc15"/><path d="M-1.6 -8.6h.8M.8 -8.6h.8M-1.4 -6.6Q0 -5.4 1.4 -6.6" stroke="#78350f" stroke-width=".7" fill="none"/>`,
    /* ۱۵ پل آریاشهر (روی رود؛ خود ایستگاه روی پل است) */
    () => `<g transform="translate(0 30)"><path d="M-38 6Q0 -22 38 6" stroke="#b45309" stroke-width="5" fill="none"/><path d="M-40 -6H40" stroke="#78350f" stroke-width="4"/>${[-28, -14, 0, 14, 28].map((x) => `<path d="M${x} -6V${R1(Math.max(-4, 6 - 28 * (1 - Math.pow(x / 38, 2))))}" stroke="#78350f" stroke-width="1.6"/>`).join('')}</g>`,
    /* ۱۶ مدرسه و روزنامهٔ دیواری */
    () => `<rect x="-22" y="-22" width="40" height="22" fill="#fecaca" stroke="#b91c1c" stroke-width="1"/><path d="M-25 -22L-2 -32L21 -22Z" fill="#b91c1c"/>${[-17, -9, 5, 12].map((x) => `<rect class="mht-win" x="${x}" y="-17" width="5" height="6" rx="1"/>`).join('')}<rect x="-4" y="-11" width="6" height="11" fill="#7c2d12"/><path d="M-2 -32V-46" stroke="#475569" stroke-width="1.2"/><g class="mht-flag"><path d="M-2 -46H10V-42H-2Z" fill="#16a34a"/><path d="M-2 -42H10V-38H-2Z" fill="#fff"/><path d="M-2 -38H10V-34H-2Z" fill="#dc2626"/></g><g transform="translate(25 -8)"><rect x="-6" y="-10" width="12" height="14" fill="#fff" stroke="#334155" stroke-width=".8"/><rect x="-4.4" y="-8.4" width="8.8" height="3" fill="#ef4444"/><path d="M-4.4 -2.6h8.8M-4.4 0h8.8M-4.4 2.4h6" stroke="#94a3b8" stroke-width=".8"/></g>`,
    /* ۱۷ افق روشن */
    () => `<g transform="translate(0 -6)"><g class="mht-rays">${Array.from({ length: 12 }, (_, i) => `<path d="M0 -20L2.4 -30H-2.4Z" fill="#fdba74" transform="rotate(${i * 30})"/>`).join('')}</g><circle r="15" fill="#fb923c" stroke="#ea580c" stroke-width="1"/><circle r="10" fill="#fdba74"/></g><path d="M-36 0Q-18 -16 0 -6Q18 -18 36 0Z" fill="#4ade80" stroke="#16a34a" stroke-width="1"/>`
  ];

  function base() {
    const spots = [[160, 210, 90, 30], [560, 205, 110, 32], [330, 420, 120, 26], [100, 420, 70, 24], [700, 600, 120, 30], [400, 30, 140, 22]].map(([x, y, rx, ry]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#86d36b" opacity=".45"/>`).join('');
    const grass = Array.from({ length: 46 }, (_, i) => { const x = (i * 157) % 790 + 5, y = (i * 263) % 590 + 5; return `<path d="M${x} ${y}l2 -5l2 5M${x + 6} ${y + 2}l1.6 -4l1.6 4" stroke="#4d9e3a" stroke-width="1" fill="none" opacity=".55"/>`; }).join('');
    return `<defs><linearGradient id="mhtGround" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c8f0a8"/><stop offset=".5" stop-color="#b3e68f"/><stop offset="1" stop-color="#a3dc7e"/></linearGradient>
      <linearGradient id="mhtWater" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7dd3fc"/><stop offset="1" stop-color="#38bdf8"/></linearGradient></defs>
      <rect x="-20" y="-20" width="840" height="640" fill="url(#mhtGround)"/>${spots}${grass}
      <ellipse cx="610" cy="404" rx="70" ry="26" fill="#a5d8f3" stroke="#e0f2fe" stroke-width="4"/>
      <path class="mht-river-bed" d="M560 412Q500 410 470 422Q430 444 428 480Q426 540 404 620" fill="none" stroke="#e0f2fe" stroke-width="30" stroke-linecap="round"/>
      <path d="M560 412Q500 410 470 422Q430 444 428 480Q426 540 404 620" fill="none" stroke="url(#mhtWater)" stroke-width="22" stroke-linecap="round"/>
      <ellipse cx="610" cy="404" rx="62" ry="21" fill="url(#mhtWater)"/>`;
  }
  function decor() {
    const lm = STOPS.map((s, i) => `<g class="mht-lm" transform="translate(${s.x} ${R1(s.y - 30)})">${LM[i]()}</g>`).join('');
    const houses = [[170, 208, 0.95, '#fde68a', '#dc2626'], [292, 214, 0.8, '#fbcfe8', '#7c3aed'], [420, 200, 0.9, '#bae6fd', '#ea580c'], [540, 216, 0.85, '#fef3c7', '#0891b2'], [660, 206, 0.9, '#ddd6fe', '#be123c'], [190, 426, 0.85, '#fecaca', '#1d4ed8'], [262, 404, 0.75, '#fef9c3', '#16a34a'], [70, 590, 0.8, '#e0f2fe', '#b45309'], [770, 590, 0.8, '#fde68a', '#7c3aed']].map(([x, y, s, w, r], k) => house(x, y, s, w, r, k)).join('');
    const trees = [[226, 196, 1, '#22c55e'], [356, 206, 0.85, '#16a34a'], [482, 210, 0.9, '#4ade80'], [606, 198, 0.9, '#22c55e'], [744, 214, 0.85, '#16a34a'], [40, 392, 0.9, '#22c55e'], [140, 400, 0.8, '#4ade80'], [320, 400, 0.85, '#16a34a'], [700, 444, 0.75, '#22c55e'], [510, 470, 0.7, '#4ade80'], [210, 590, 0.9, '#22c55e'], [340, 594, 0.8, '#16a34a'], [500, 596, 0.85, '#22c55e'], [630, 590, 0.8, '#4ade80'], [30, 230, 0.8, '#16a34a'], [780, 250, 0.85, '#22c55e']].map(([x, y, s, c], k) => tree(x, y, s, c, k)).join('');
    const fl = [[120, 244, 4], [300, 250, 3], [430, 244, 4], [690, 250, 3], [60, 470, 3], [250, 460, 4], [640, 470, 3], [760, 470, 3], [420, 590, 3], [580, 590, 4]].map(([x, y, n], k) => flowers(x, y, n, k)).join('');
    const kite = `<g transform="translate(300 170)"><g class="mht-kite"><path d="M0 -14L9 0L0 14L-9 0Z" fill="#f43f5e" stroke="#9f1239" stroke-width="1"/><path d="M0 -14V14M-9 0H9" stroke="#fde68a" stroke-width="1"/><path d="M0 14q-6 8 0 14q6 6 0 14" stroke="#9f1239" stroke-width="1" fill="none"/>${[18, 25, 32].map((y) => `<path d="M-2 ${y}l4 2l-4 2" fill="#facc15"/>`).join('')}</g><path d="M0 14Q-20 40 -10 54" stroke="#64748b" stroke-width=".7" fill="none" opacity=".7"/></g>`;
    const boats = `<g transform="translate(610 404)"><g class="mht-boat"><path d="M-12 0H12L8 5H-8Z" fill="#b45309"/><path d="M0 0V-16L10 -3Z" fill="#fff" stroke="#94a3b8" stroke-width=".6"/><path d="M0 -16L-8 -3H0Z" fill="#f43f5e"/></g></g><g transform="translate(588 410)"><g class="mht-duck"><ellipse rx="5" ry="3" fill="#fff"/><circle cx="4" cy="-3" r="2.2" fill="#fff"/><path d="M6 -3l2.6 .8l-2.6 .8Z" fill="#f59e0b"/></g></g><g transform="translate(640 400)"><g class="mht-duck" style="animation-delay:-3s"><ellipse rx="4" ry="2.4" fill="#fde68a"/><circle cx="3.2" cy="-2.4" r="1.8" fill="#fde68a"/><path d="M4.8 -2.4l2 .7l-2 .7Z" fill="#f59e0b"/></g></g>`;
    const flow = `<path class="mht-flow" d="M560 412Q500 410 470 422Q430 444 428 480Q426 540 404 620" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="6 14" stroke-linecap="round"/>`;
    const fence = `<path d="M10 560H120M10 552H120" stroke="#b45309" stroke-width="1.6"/>${Array.from({ length: 10 }, (_, i) => `<path d="M${14 + i * 11} 566V546" stroke="#92400e" stroke-width="2.4"/>`).join('')}`;
    const fireflies = Array.from({ length: 14 }, (_, i) => `<circle class="mht-firefly" cx="${(i * 127) % 780 + 10}" cy="${(i * 211) % 560 + 20}" r="1.8" style="animation-delay:-${(i * 0.7) % 5}s"/>`).join('');
    return `<g class="mht">${flow}${boats}${fence}${trees}${houses}${fl}${kite}${lm}${fireflies}</g>`;
  }

  root.MehrTrip = function (ctx) {
    return {
      id: 'hediyeh5-mehr',
      title: 'نقشهٔ سفر مهربانی',
      sub: 'ون مهربانی در شهرِ قصه‌ها می‌چرخد؛ روی هر ایستگاه بزن تا ون راه بیفتد!',
      mapLabel: 'نقشهٔ شهر سفر مهربانی با ۱۷ ایستگاه',
      hint: 'روی هر ایستگاه بزن تا ون مهربانی راه بیفتد!',
      vb: [0, 0, 800, 600],
      zoom: 1.7,
      accent: '#e11d48',
      base: base(),
      decor: decor(),
      cloudY: [0.08, 0.36, 0.74],
      stops: STOPS,
      legs: LEGS,
      word: 'ایستگاه',
      again: 'دوباره سر بزن',
      icon: (i) => ICONS[i],
      status: ctx.status,
      info: ctx.info, open: ctx.open, tone: ctx.tone, sound: ctx.sound, toast: ctx.toast, lockedNotice: ctx.lockedNotice
    };
  };
  root.MehrTrip.STOPS = STOPS;
  root.MehrTrip.LEGS = LEGS;
  root.MehrTrip.ICONS = ICONS;
})(window);
