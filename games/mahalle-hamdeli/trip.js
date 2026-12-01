/* محلهٔ همدلی — نقشهٔ سفر متحرک: دوچرخهٔ همدلی در چهار کوچهٔ محله (هر کوچه یک درس) از ۱۲ ایستگاه می‌گذرد (پیکربندی HakimTrip).
   کنار هر ایستگاه نشانهٔ همان جا ساخته شده: خانه، کتابخانه، ایستگاه اتوبوس، پارک، چرخ‌وفلک، کوچهٔ فانوس، مدرسه،
   خانهٔ همسایه، هلال احمر، زمین بازی، تابلوی روزنامهٔ دیواری و ساختمان شورا. */
(function (root) {
  'use strict';
  const T = root.HakimTrip;
  if (!T) return;
  const R1 = (v) => Math.round(v * 10) / 10;
  const LESSON_C = ['#2563eb', '#ea580c', '#db2777', '#16a34a'];
  const LESSON_T = ['کوچهٔ ارتباط', 'کوچهٔ احساسات', 'کوچهٔ همدلی', 'کوچهٔ گروه'];

  /* ───── ایستگاه‌ها: چهار ردیف مارپیچ (هر ردیف یک درس)، از راست به چپ شروع می‌شود ───── */
  const P = [
    [680, 104, 'خانهٔ ما'], [410, 88, 'کتابخانهٔ محله'], [140, 108, 'ایستگاه اتوبوس'],
    [130, 246, 'پارک محله'], [400, 230, 'شهربازی'], [670, 250, 'کوچهٔ فانوس'],
    [680, 386, 'حیاط مدرسه'], [410, 370, 'خانهٔ همسایه'], [130, 390, 'هلال احمر'],
    [140, 524, 'زمین بازی'], [410, 508, 'کارگاه روزنامه'], [670, 528, 'شورای دانش‌آموزی']
  ];
  const STOPS = P.map(([x, y, name], i) => ({ x, y, name, stage: i, lab: [0, 31], park: [40, 6] }));
  const NOTES = ['دوچرخه راه افتاد؛ دینگ دینگ!', '', 'از کوچهٔ ارتباط به کوچهٔ احساسات می‌پیچیم', '', 'چراغ فانوس‌ها از دور پیداست', 'به کوچهٔ همدلی رسیدیم', '', 'آژیر آمبولانس از دور می‌آید', 'آخرین کوچه: کوچهٔ گروه!', '', 'بچّه‌ها برای رأی دادن صف بسته‌اند'];
  const LEGS = STOPS.slice(1).map((s, k) => {
    if (k === 2) return { v: 'bike', via: [[58, 156], [54, 204]], note: NOTES[k] };
    if (k === 5) return { v: 'bike', via: [[752, 296], [756, 342]], note: NOTES[k] };
    if (k === 8) return { v: 'bike', via: [[52, 438], [56, 482]], note: NOTES[k] };
    return { v: 'bike', bend: k % 2 ? 0.12 : -0.12, note: NOTES[k] || undefined };
  });

  /* ───── آیکون ایستگاه‌ها (۶۴×۶۴) ───── */
  const ic = (b) => `<svg viewBox="0 0 64 64">${b}</svg>`;
  const ICONS = [
    /* ۱ خانه و دل */
    ic('<path d="M10 30L32 10L54 30V56H10Z" fill="#fde68a" stroke="#b45309" stroke-width="2.6" stroke-linejoin="round"/><path d="M6 32L32 8L58 32" stroke="#dc2626" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M32 50C20 42 22 32 32 37C42 32 44 42 32 50Z" fill="#ef4444"/>'),
    /* ۲ کتاب باز */
    ic('<path d="M6 16Q20 10 32 18Q44 10 58 16V52Q44 46 32 54Q20 46 6 52Z" fill="#fff" stroke="#1d4ed8" stroke-width="2.6" stroke-linejoin="round"/><path d="M32 18V54" stroke="#1d4ed8" stroke-width="2.4"/><path d="M12 24Q20 21 27 25M12 32Q20 29 27 33M37 25Q44 21 52 24M37 33Q44 29 52 32" stroke="#93c5fd" stroke-width="2.4" fill="none" stroke-linecap="round"/>'),
    /* ۳ دو حباب گفت‌وگو */
    ic('<path d="M6 10H38Q42 10 42 14V30Q42 34 38 34H20L12 42V34H10Q6 34 6 30Z" fill="#38bdf8" stroke="#0369a1" stroke-width="2.4" stroke-linejoin="round"/><path d="M58 26H30Q26 26 26 30V44Q26 48 30 48H44L52 56V48H54Q58 48 58 44Z" fill="#fbbf24" stroke="#b45309" stroke-width="2.4" stroke-linejoin="round"/><circle cx="16" cy="22" r="2.4" fill="#fff"/><circle cx="24" cy="22" r="2.4" fill="#fff"/><circle cx="32" cy="22" r="2.4" fill="#fff"/><path d="M36 38Q42 42 48 38" stroke="#78350f" stroke-width="2.4" fill="none" stroke-linecap="round"/>'),
    /* ۴ ماسک احساس */
    ic('<circle cx="24" cy="30" r="17" fill="#fde047" stroke="#ca8a04" stroke-width="2.4"/><path d="M17 26h3M28 26h3" stroke="#78350f" stroke-width="3" stroke-linecap="round"/><path d="M16 34Q24 42 32 34" stroke="#78350f" stroke-width="2.6" fill="none" stroke-linecap="round"/><circle cx="42" cy="38" r="15" fill="#93c5fd" stroke="#1d4ed8" stroke-width="2.4"/><circle cx="37" cy="35" r="2" fill="#1e3a8a"/><circle cx="47" cy="35" r="2" fill="#1e3a8a"/><path d="M36 46Q42 41 48 46" stroke="#1e3a8a" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M37 39q-1.6 3 0 4q1.6 -1 0 -4Z" fill="#fff"/>'),
    /* ۵ خورشید و ابر */
    ic('<g stroke="#f59e0b" stroke-width="3.2" stroke-linecap="round"><path d="M38 6V12M54 14L50 18M60 30H54M22 14L26 18"/></g><circle cx="38" cy="30" r="12" fill="#facc15" stroke="#d97706" stroke-width="2"/><path d="M8 48Q8 38 18 38Q22 28 34 32Q46 30 48 42Q58 42 56 50Q54 56 46 56H16Q8 56 8 48Z" fill="#fff" stroke="#64748b" stroke-width="2.4"/>'),
    /* ۶ فانوس */
    ic('<path d="M32 4V12" stroke="#78350f" stroke-width="3"/><circle cx="32" cy="34" r="26" fill="#fde047" opacity=".25"/><path d="M22 14H42L46 50H18Z" fill="#f97316" stroke="#7c2d12" stroke-width="2.6" stroke-linejoin="round"/><rect x="26" y="22" width="12" height="20" rx="3" fill="#fef3c7"/><path d="M32 26q-4 6 0 12q4 -6 0 -12Z" fill="#f59e0b"/><rect x="20" y="50" width="24" height="6" rx="2" fill="#7c2d12"/>'),
    /* ۷ مداد رنگی */
    ic(['#ef4444', '#f59e0b', '#22c55e', '#3b82f6'].map((c, i) => `<g transform="translate(${14 + i * 12} 32) rotate(${-14 + i * 9})"><rect x="-4" y="-22" width="8" height="34" fill="${c}" stroke="rgba(0,0,0,.25)" stroke-width="1"/><path d="M-4 12L0 22L4 12Z" fill="#fde68a"/><path d="M-1.4 18L0 22L1.4 18Z" fill="#1f2937"/></g>`).join('')),
    /* ۸ سبد نان */
    ic('<path d="M8 30H56L50 56H14Z" fill="#d97706" stroke="#78350f" stroke-width="2.4" stroke-linejoin="round"/><path d="M12 38H52M14 46H50" stroke="#92400e" stroke-width="2"/><path d="M16 30Q16 18 30 18Q44 18 44 30" fill="#fbbf24" stroke="#b45309" stroke-width="2.4"/><path d="M22 24l4-4M30 22l4-4M38 24l3-3" stroke="#fff" stroke-width="2" stroke-linecap="round"/><path d="M48 30L54 10" stroke="#15803d" stroke-width="3"/><circle cx="54" cy="10" r="5" fill="#22c55e"/>'),
    /* ۹ هلال احمر */
    ic('<circle cx="32" cy="32" r="26" fill="#fff" stroke="#fecaca" stroke-width="3"/><path d="M40 12A21 21 0 1 0 40 52A16 16 0 1 1 40 12Z" fill="#dc2626"/>'),
    /* ۱۰ توپ و دروازه */
    ic('<path d="M6 54V18H58V54" stroke="#fff" stroke-width="4" fill="none"/><path d="M6 18L14 26V54M58 18L50 26V54M14 26H50" stroke="#cbd5e1" stroke-width="1.6" fill="none"/><path d="M14 34H50M14 42H50M22 26V54M32 26V54M42 26V54" stroke="#cbd5e1" stroke-width=".8"/><circle cx="32" cy="46" r="10" fill="#fff" stroke="#1f2937" stroke-width="2"/><path d="M32 41L36.6 44.4L35 50H29L27.4 44.4Z" fill="#1f2937"/>'),
    /* ۱۱ روزنامهٔ دیواری */
    ic('<rect x="6" y="8" width="52" height="46" rx="4" fill="#fff" stroke="#334155" stroke-width="2.6"/><rect x="12" y="14" width="40" height="10" rx="2" fill="#e11d48"/><rect x="12" y="30" width="16" height="16" rx="2" fill="#38bdf8"/><circle cx="20" cy="38" r="4" fill="#facc15"/><path d="M34 32H52M34 38H52M34 44H46" stroke="#64748b" stroke-width="2.4" stroke-linecap="round"/><path d="M20 54V60M44 54V60" stroke="#92400e" stroke-width="3"/>'),
    /* ۱۲ صندوق رأی */
    ic('<rect x="10" y="28" width="44" height="30" rx="4" fill="#e0f2fe" stroke="#0369a1" stroke-width="2.6"/><rect x="22" y="26" width="20" height="5" rx="2" fill="#0369a1"/><path d="M26 6H40V26H26Z" fill="#fff" stroke="#64748b" stroke-width="2"/><path d="M29 14l3 3l6 -6" stroke="#16a34a" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M22 44H42" stroke="#0369a1" stroke-width="2.4" stroke-linecap="round"/>')
  ];

  /* ───── نشانه‌های کنار ایستگاه (خط زمین = ۰، بالای سنجاق) ───── */
  const house = (x, y, s, wall, roof, k) => `<g transform="translate(${R1(x)} ${R1(y)}) scale(${s})"><ellipse cx="0" cy="1" rx="17" ry="3" fill="rgba(0,0,0,.12)"/><rect x="-13" y="-16" width="26" height="17" fill="${wall}" stroke="rgba(0,0,0,.25)" stroke-width=".8"/><path d="M-16 -15L0 -29L16 -15Z" fill="${roof}" stroke="rgba(0,0,0,.25)" stroke-width=".8"/><rect x="6" y="-27" width="4.5" height="8" fill="#7c2d12"/><circle class="mht-smoke" cx="8.2" cy="-30" r="2.6" style="animation-delay:-${k * 0.9}s"/><circle class="mht-smoke" cx="8.2" cy="-30" r="2" style="animation-delay:-${k * 0.9 + 1.4}s"/><rect class="mht-win" x="-10" y="-12" width="6.5" height="6" rx="1"/><rect class="mht-win" x="3.5" y="-12" width="6.5" height="6" rx="1"/><rect x="-3" y="-8" width="6" height="9" rx="1" fill="#92400e"/></g>`;
  const tree = (x, y, s, c, k) => `<g transform="translate(${R1(x)} ${R1(y)}) scale(${s})"><ellipse cx="0" cy="1" rx="10" ry="2.6" fill="rgba(0,0,0,.14)"/><rect x="-1.8" y="-10" width="3.6" height="11" fill="#7c4a1d"/><g class="mht-sway" style="animation-delay:-${k * 0.7}s"><circle cx="0" cy="-16" r="9" fill="${c}"/><circle cx="-6" cy="-11" r="6" fill="${c}"/><circle cx="6" cy="-11" r="6" fill="${c}"/><circle cx="-3" cy="-19" r="3" fill="#fff" opacity=".18"/></g></g>`;
  const flowers = (x, y, n, k) => Array.from({ length: n }, (_, i) => { const fx = x + (i - (n - 1) / 2) * 7, fy = y + (i % 2) * 3; return `<g transform="translate(${R1(fx)} ${R1(fy)})"><path d="M0 0V-6" stroke="#16a34a" stroke-width="1.2"/><g class="mht-bob" style="animation-delay:-${(k + i) * 0.4}s"><circle cy="-7" r="2.6" fill="${['#f472b6', '#facc15', '#a855f7', '#f87171', '#fb923c'][(i + k) % 5]}"/><circle cy="-7" r="1" fill="#fff"/></g></g>`; }).join('');
  const kid = (x, c, hair, k) => `<g transform="translate(${x} 0)"><g class="mht-bob" style="animation-delay:-${k * 0.5}s"><rect x="-2.6" y="-11" width="5.2" height="8" rx="2" fill="${c}"/><rect x="-2.2" y="-4" width="1.8" height="4" fill="#334155"/><rect x=".4" y="-4" width="1.8" height="4" fill="#334155"/><circle cy="-14" r="3.2" fill="#f2c9a0"/><path d="M-3.2 -14.6Q-3 -18 0 -18Q3 -18 3.2 -14.6Q1.4 -16 0 -15.8Q-1.6 -16 -3.2 -14.6Z" fill="${hair}"/></g></g>`;
  const LM = [
    /* ۱ خانهٔ ما: خانه با باغچه و دل روی پشت‌بام */
    () => house(0, 0, 1.25, '#fde68a', '#dc2626', 0) + `<g transform="translate(-12 -40)"><g class="mht-bloom"><path d="M0 4C-6 0 -5 -6 0 -3C5 -6 6 0 0 4Z" fill="#ef4444"/></g></g>` + flowers(26, 0, 3, 1),
    /* ۲ کتابخانه: ستون‌ها و کتاب ورق‌خور */
    () => `<rect x="-26" y="-4" width="52" height="4" fill="#cbd5e1"/><path d="M-28 -26L0 -40L28 -26Z" fill="#94a3b8" stroke="#475569" stroke-width="1"/><rect x="-26" y="-26" width="52" height="4" fill="#cbd5e1"/>${[-20, -10, 0, 10, 20].map((x) => `<rect x="${x - 2}" y="-22" width="4" height="18" fill="#f8fafc" stroke="#94a3b8" stroke-width=".6"/>`).join('')}<g transform="translate(0 -33)"><path d="M-7 0L0 -2.4L7 0V5L0 3L-7 5Z" fill="#fff" stroke="#1d4ed8" stroke-width=".8"/><g class="hdt-page"><path d="M0 -2.4L7 0V5L0 3Z" fill="#dbeafe" stroke="#1d4ed8" stroke-width=".8"/></g></g>`,
    /* ۳ ایستگاه اتوبوس: سایبان، تابلو و اتوبوس کوچک */
    () => `<rect x="-24" y="-24" width="30" height="3" rx="1" fill="#0f766e"/><path d="M-22 -21V0M4 -21V0" stroke="#64748b" stroke-width="1.6"/><rect x="-18" y="-8" width="18" height="3" rx="1" fill="#0f766e"/>${kid(-14, '#a855f7', '#1f2937', 0)}${kid(-5, '#22c55e', '#111827', 1)}<path d="M14 0V-30" stroke="#475569" stroke-width="1.6"/><circle cx="14" cy="-33" r="5" fill="#fff" stroke="#16a34a" stroke-width="1.6"/><path d="M12 -34.6H16M12 -32H16" stroke="#16a34a" stroke-width="1.2"/>`,
    /* ۴ پارک: نیمکت، درخت و فواره */
    () => tree(-18, 0, 1.2, '#16a34a', 0) + `<rect x="2" y="-9" width="20" height="2.4" rx="1" fill="#b45309"/><rect x="2" y="-14" width="20" height="2.4" rx="1" fill="#b45309"/><path d="M4 -6.6V0M20 -6.6V0" stroke="#78350f" stroke-width="1.6"/><g transform="translate(12 -26)"><ellipse rx="6" ry="1.8" fill="#38bdf8"/>${[0, 1, 2].map((i) => `<circle class="mht-drop" style="animation-delay:-${i * 0.5}s" cx="${-3 + i * 3}" cy="-3" r="1.2" fill="#7dd3fc"/>`).join('')}</g>`,
    /* ۵ شهربازی: چرخ‌وفلک و بادکنک */
    () => `<path d="M-14 0L0 -24L14 0" stroke="#7c3aed" stroke-width="2.4" fill="none"/><g transform="translate(0 -24)"><g class="hdt-wheel"><circle r="18" fill="none" stroke="#a855f7" stroke-width="2"/>${Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4, cx = R1(Math.cos(a) * 18), cy = R1(Math.sin(a) * 18); return `<path d="M0 0L${cx} ${cy}" stroke="#c4b5fd" stroke-width="1"/><circle cx="${cx}" cy="${cy}" r="3" fill="${['#ef4444', '#f59e0b', '#22c55e', '#3b82f6'][i % 4]}"/>`; }).join('')}<circle r="2.6" fill="#7c3aed"/></g></g><g class="mht-balloon"><ellipse cx="24" cy="-34" rx="5" ry="6" fill="#f43f5e"/><path d="M24 -28Q22 -16 25 -4" stroke="#475569" stroke-width=".6" fill="none"/></g>`,
    /* ۶ کوچهٔ فانوس: طاق آجری و فانوس آویزان */
    () => `<path d="M-24 0V-24Q0 -46 24 -24V0H16V-22Q0 -36 -16 -22V0Z" fill="#a16207" stroke="#78350f" stroke-width="1"/>${[-20, -10, 0, 10, 20].map((x, i) => `<rect x="${x - 3}" y="${R1(-26 - Math.sin(((x + 24) / 48) * Math.PI) * 14)}" width="6" height="3" fill="#ca8a04" opacity="${i % 2 ? 1 : 0.7}"/>`).join('')}<g transform="translate(0 -32)"><g class="mht-lantern"><path d="M0 0v3" stroke="#78350f"/><rect x="-4" y="3" width="8" height="10" rx="2.6" fill="#f97316" stroke="#7c2d12" stroke-width=".8"/><circle cx="0" cy="8" r="2" fill="#fef08a"/></g></g>`,
    /* ۷ حیاط مدرسه: ساختمان با پرچم */
    () => `<rect x="-24" y="-22" width="44" height="22" fill="#fecaca" stroke="#b91c1c" stroke-width="1"/><path d="M-27 -22L-2 -33L23 -22Z" fill="#b91c1c"/>${[-19, -11, 5, 12].map((x) => `<rect class="mht-win" x="${x}" y="-17" width="5" height="6" rx="1"/>`).join('')}<rect x="-5" y="-11" width="6" height="11" fill="#7c2d12"/><path d="M-2 -33V-47" stroke="#475569" stroke-width="1.2"/><g class="mht-flag"><path d="M-2 -47H10V-43H-2Z" fill="#16a34a"/><path d="M-2 -43H10V-39H-2Z" fill="#fff"/><path d="M-2 -39H10V-35H-2Z" fill="#dc2626"/></g>`,
    /* ۸ خانهٔ همسایه: خانه و سبد نان پشت در */
    () => house(-4, 0, 1.15, '#ede9fe', '#7c3aed', 2) + `<g transform="translate(20 0)"><path d="M-6 -6H6L4.6 0H-4.6Z" fill="#d97706" stroke="#78350f" stroke-width=".7"/><path d="M-4 -6Q-4 -10 0 -10Q4 -10 4 -6" fill="#fbbf24"/><g class="mht-sway"><path d="M5 -6L8 -14" stroke="#15803d" stroke-width="1.4"/><circle cx="8" cy="-15" r="2.4" fill="#22c55e"/></g></g>`,
    /* ۹ هلال احمر: چادر امدادی و چراغ گردان */
    () => `<path d="M-26 0L-4 -28L18 0Z" fill="#f8fafc" stroke="#94a3b8" stroke-width="1"/><path d="M-4 -28V0" stroke="#cbd5e1" stroke-width="1"/><g transform="translate(-4 -12)"><path d="M3 -6A6.5 6.5 0 1 0 3 6A5 5 0 1 1 3 -6Z" fill="#dc2626"/></g><g transform="translate(22 0)"><rect x="-4" y="-12" width="12" height="12" rx="1.6" fill="#fff" stroke="#dc2626" stroke-width="1"/><path d="M2 -9V-3M-1 -6H5" stroke="#dc2626" stroke-width="1.8"/><circle class="hdt-siren" cx="2" cy="-14" r="2" fill="#ef4444"/></g>`,
    /* ۱۰ زمین بازی: دروازه و توپ */
    () => `<rect x="-28" y="-6" width="56" height="8" rx="2" fill="#4ade80" opacity=".8"/><path d="M-26 0V-18H-8V0" stroke="#fff" stroke-width="2.2" fill="none"/><path d="M-26 -18L-22 -14V0M-8 -18L-12 -14V0" stroke="#cbd5e1" stroke-width=".8" fill="none"/>${kid(8, '#ef4444', '#3b2414', 0)}${kid(22, '#3b82f6', '#111827', 1)}<g transform="translate(-2 -4)"><g class="hdt-ball"><circle r="3.2" fill="#fff" stroke="#1f2937" stroke-width=".8"/><circle r="1" fill="#1f2937"/></g></g>`,
    /* ۱۱ کارگاه روزنامه: تابلو با صفحه‌های رنگی */
    () => `<path d="M-18 0V-10M18 0V-10" stroke="#92400e" stroke-width="2"/><rect x="-26" y="-40" width="52" height="30" rx="2" fill="#92400e"/><rect x="-23" y="-37" width="46" height="24" fill="#fef3c7"/><rect x="-20" y="-35" width="40" height="5" fill="#e11d48"/><g class="hdt-page"><rect x="-20" y="-28" width="12" height="13" fill="#bfdbfe"/></g><path d="M-4 -27H18M-4 -23H14M-4 -19H18" stroke="#94a3b8" stroke-width="1.4"/>`,
    /* ۱۲ شورا: ساختمان با صندوق رأی */
    () => `<rect x="-26" y="-22" width="40" height="22" fill="#ede9fe" stroke="#6d28d9" stroke-width="1"/><path d="M-29 -22L-6 -34L17 -22Z" fill="#6d28d9"/>${[-21, -13, -1, 7].map((x) => `<rect class="mht-win" x="${x}" y="-17" width="5" height="6" rx="1"/>`).join('')}<rect x="-9" y="-10" width="6" height="10" fill="#4c1d95"/><g transform="translate(24 0)"><rect x="-7" y="-10" width="14" height="10" rx="1.4" fill="#e0f2fe" stroke="#0369a1" stroke-width="1"/><rect x="-3" y="-11" width="6" height="2" fill="#0369a1"/><g class="hdt-vote"><rect x="-2.6" y="-20" width="5.2" height="6" fill="#fff" stroke="#64748b" stroke-width=".6"/></g></g>`
  ];

  function base() {
    const bands = [0, 1, 2, 3].map((r) => { const y = [26, 168, 308, 446][r]; return `<rect x="16" y="${y}" width="768" height="128" rx="34" fill="${LESSON_C[r]}" opacity=".09"/><rect x="16" y="${y}" width="768" height="128" rx="34" fill="none" stroke="${LESSON_C[r]}" stroke-opacity=".22" stroke-width="2" stroke-dasharray="2 8" stroke-linecap="round"/>`; }).join('');
    const grass = Array.from({ length: 40 }, (_, i) => { const x = (i * 157) % 790 + 5, y = (i * 263) % 590 + 5; return `<path d="M${x} ${y}l2 -5l2 5M${x + 6} ${y + 2}l1.6 -4l1.6 4" stroke="#4d9e3a" stroke-width="1" fill="none" opacity=".5"/>`; }).join('');
    return `<defs><linearGradient id="hdtGround" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d4f3b8"/><stop offset=".5" stop-color="#bde8a0"/><stop offset="1" stop-color="#a8de88"/></linearGradient></defs>
      <rect x="-20" y="-20" width="840" height="640" fill="url(#hdtGround)"/>${bands}${grass}
      <ellipse cx="560" cy="304" rx="36" ry="10" fill="#7dd3fc" stroke="#e0f2fe" stroke-width="3"/><ellipse class="mht-ripple" cx="560" cy="304" rx="10" ry="3" fill="none" stroke="#fff" stroke-width="1.4"/>`;
  }
  function decor() {
    const lm = STOPS.map((s, i) => `<g class="mht-lm" transform="translate(${s.x} ${R1(s.y - 30)})">${LM[i]()}</g>`).join('');
    const labels = [0, 1, 2, 3].map((r) => { const y = [26, 168, 308, 446][r] + 18, x = r % 2 ? 540 : 270; return `<g transform="translate(${x} ${y})"><rect x="-52" y="-11" width="104" height="22" rx="11" fill="#fff" stroke="${LESSON_C[r]}" stroke-width="1.6" opacity=".95"/><text y="5" text-anchor="middle" font-size="12" font-weight="900" fill="${LESSON_C[r]}" style="font-family:Vazirmatn,Tahoma,sans-serif">درس ${'۱۲۳۴'[r]}: ${LESSON_T[r]}</text></g>`; }).join('');
    const houses = [[290, 96, 0.8, '#fbcfe8', '#7c3aed'], [540, 84, 0.85, '#bae6fd', '#ea580c'], [260, 246, 0.8, '#fef3c7', '#0891b2'], [770, 470, 0.7, '#fde68a', '#7c3aed'], [540, 380, 0.8, '#ddd6fe', '#be123c'], [270, 520, 0.8, '#fecaca', '#1d4ed8'], [540, 530, 0.75, '#fef9c3', '#16a34a'], [780, 140, 0.7, '#e0f2fe', '#b45309']].map(([x, y, s, w, r], k) => house(x, y, s, w, r, k)).join('');
    const trees = [[330, 100, 0.8, '#22c55e'], [500, 96, 0.7, '#16a34a'], [36, 60, 0.85, '#22c55e'], [760, 60, 0.8, '#4ade80'], [210, 236, 0.75, '#16a34a'], [540, 240, 0.8, '#22c55e'], [770, 210, 0.7, '#4ade80'], [30, 300, 0.8, '#22c55e'], [230, 386, 0.75, '#16a34a'], [580, 386, 0.7, '#4ade80'], [770, 380, 0.8, '#22c55e'], [30, 560, 0.8, '#16a34a'], [300, 530, 0.7, '#22c55e'], [510, 532, 0.75, '#4ade80'], [770, 560, 0.8, '#16a34a']].map(([x, y, s, c], k) => tree(x, y, s, c, k)).join('');
    const fl = [[200, 120, 3], [600, 110, 4], [330, 260, 3], [560, 262, 3], [260, 400, 4], [600, 404, 3], [230, 536, 3], [600, 540, 4]].map(([x, y, n], k) => flowers(x, y, n, k)).join('');
    const cat = `<g transform="translate(560 168)"><g class="hdt-cat"><ellipse rx="6" ry="3.4" fill="#f97316"/><circle cx="6" cy="-3" r="3" fill="#f97316"/><path d="M4 -5.4l1 -2.6l1.6 2M7 -5.4l1.6 -2.4l.4 2.6" fill="#f97316"/><path d="M-6 -1q-5 -5 -2 -9" stroke="#f97316" stroke-width="1.6" fill="none" stroke-linecap="round"/></g></g>`;
    const kite = `<g transform="translate(560 30)"><g class="mht-kite"><path d="M0 -10L7 0L0 10L-7 0Z" fill="#facc15" stroke="#b45309" stroke-width="1"/><path d="M0 -10V10M-7 0H7" stroke="#fff" stroke-width=".8"/></g></g>`;
    const fireflies = Array.from({ length: 14 }, (_, i) => `<circle class="mht-firefly" cx="${(i * 127) % 780 + 10}" cy="${(i * 211) % 560 + 20}" r="1.8" style="animation-delay:-${(i * 0.7) % 5}s"/>`).join('');
    return `<g class="mht hdt">${trees}${houses}${fl}${cat}${kite}${labels}${lm}${fireflies}</g>`;
  }

  root.HamdeliTrip = function (ctx) {
    return {
      id: 'mahalle-hamdeli',
      title: 'نقشهٔ محلهٔ همدلی',
      sub: 'دوچرخهٔ همدلی در چهار کوچهٔ محله می‌چرخد؛ هر کوچه یک درس است. روی هر ایستگاه بزن تا راه بیفتد!',
      mapLabel: 'نقشهٔ محلهٔ همدلی با ۱۲ ایستگاه در چهار کوچه',
      hint: 'روی هر ایستگاه بزن تا دوچرخهٔ همدلی راه بیفتد!',
      vb: [0, 0, 800, 600],
      zoom: 1.7,
      accent: '#be185d',
      base: base(),
      decor: decor(),
      cloudY: [0.1, 0.4, 0.76],
      stops: STOPS,
      legs: LEGS,
      word: 'ایستگاه',
      again: 'دوباره سر بزن',
      icon: (i) => ICONS[i],
      status: ctx.status,
      info: ctx.info, open: ctx.open, tone: ctx.tone, sound: ctx.sound, toast: ctx.toast, lockedNotice: ctx.lockedNotice
    };
  };
  root.HamdeliTrip.STOPS = STOPS;
  root.HamdeliTrip.LEGS = LEGS;
  root.HamdeliTrip.ICONS = ICONS;
})(window);
