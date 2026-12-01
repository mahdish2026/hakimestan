/* ═══════════════════════════════════════════════════════════════════════
   حکیمستان — نقشهٔ سفر متحرک (HakimTrip)
   یک نقشهٔ بزرگ با ایستگاه‌ها؛ وسیلهٔ نقلیه (ماشین، اتوبوس، قطار، کشتی، هواپیما،
   موشک یا شتر) از ایستگاهی به ایستگاه دیگر می‌رود، دوربین دنبالش می‌کند، جادهٔ تازه
   آسفالت می‌شود و رسیدن به ایستگاه با جشن و کارت ایستگاه همراه است.
   ─ هندسهٔ مسیرها با جاوااسکریپت حساب می‌شود (بدون getTotalLength) تا در همه‌جا کار کند.
   ─ «کاهش حرکت» یا نبودِ requestAnimationFrame ← وسیله مستقیم به مقصد می‌پرد.
   استفاده:
     const trip = HakimTrip.create(cfg);  main.innerHTML = trip.render();  trip.mount(main);
     trip.goNext()  ← دکمهٔ «ادامهٔ سفر»
   cfg: { id, title, sub, vb:[x,y,w,h], base, decor, stops:[{x,y,at?,name,stage,lab?}], legs:[{v,bend?,via?}],
          info(stage)→{locked,seen,solved,total,stars,won,title,topic,pages}, icon(stage), open(stage),
          word, accent, tone(kind), sound()→bool, toast(msg), lockedNotice(stage),
          hint?, again? (متن دکمهٔ تکرار), status?(stage,S)→متن پیشرفت, clouds?:false, birds?:false }
   ═══════════════════════════════════════════════════════════════════════ */
(function (g) {
  'use strict';
  if (g.HakimTrip) return;
  const doc = g.document;
  const NS = 'http://www.w3.org/2000/svg';
  const fa = (v) => String(v ?? '').replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const R = (v) => Math.round(v * 10) / 10;
  const reduced = () => {
    try {
      return (g.matchMedia && g.matchMedia('(prefers-reduced-motion: reduce)').matches) ||
        doc.documentElement.getAttribute('data-motion') === 'reduced' || (doc.body && doc.body.getAttribute('data-motion') === 'reduced');
    } catch (e) { return false; }
  };
  const canAnim = () => !reduced() && typeof g.requestAnimationFrame === 'function' && !(g.navigator && /jsdom/i.test(g.navigator.userAgent || ''));
  const raf = (f) => g.requestAnimationFrame(f);
  const now = () => (g.performance && g.performance.now ? g.performance.now() : Date.now());
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  /* ───── وسیله‌های نقلیه (رو به +x کشیده شده‌اند؛ مرکز = ۰،۰) ───── */
  const VEH = {
    car: {
      name: 'ماشین', mode: 'road', rotate: true, puff: 'smoke', speed: 1,
      svg: '<path class="ht-beam" d="M12 -5L46 -17L46 17L12 5Z"/>' +
        '<rect x="-10" y="-9.5" width="6" height="3.2" rx="1.2" fill="#111827"/><rect x="4.5" y="-9.5" width="6" height="3.2" rx="1.2" fill="#111827"/>' +
        '<rect x="-10" y="6.3" width="6" height="3.2" rx="1.2" fill="#111827"/><rect x="4.5" y="6.3" width="6" height="3.2" rx="1.2" fill="#111827"/>' +
        '<rect class="ht-paint" x="-14" y="-7.8" width="28" height="15.6" rx="5.5"/>' +
        '<path d="M-14 -2.2H14V2.2H-14Z" fill="#fff" opacity=".55"/>' +
        '<rect x="-5.5" y="-6.2" width="11" height="12.4" rx="3" fill="#fff" opacity=".35"/>' +
        '<path d="M5.5 -6.4h3.3q2.6 6.4 0 12.8h-3.3Z" fill="#bae6fd" stroke="#0f172a" stroke-width=".5"/>' +
        '<path d="M-8 -5.8h2.4v11.6h-2.4q-1.8 -5.8 0 -11.6Z" fill="#bae6fd" stroke="#0f172a" stroke-width=".5"/>' +
        '<circle cx="13.4" cy="-5" r="1.5" fill="#fef9c3"/><circle cx="13.4" cy="5" r="1.5" fill="#fef9c3"/>' +
        '<rect class="ht-tail" x="-14.6" y="-6.4" width="1.8" height="3.2" rx=".6"/><rect class="ht-tail" x="-14.6" y="3.2" width="1.8" height="3.2" rx=".6"/>'
    },
    bus: {
      name: 'اتوبوس', mode: 'road', rotate: true, puff: 'smoke', speed: 0.9,
      svg: '<path class="ht-beam" d="M18 -6L50 -18L50 18L18 6Z"/>' +
        '<rect x="-14" y="-10" width="6" height="3" rx="1" fill="#111827"/><rect x="8" y="-10" width="6" height="3" rx="1" fill="#111827"/>' +
        '<rect x="-14" y="7" width="6" height="3" rx="1" fill="#111827"/><rect x="8" y="7" width="6" height="3" rx="1" fill="#111827"/>' +
        '<rect x="-19" y="-8.5" width="38" height="17" rx="4" fill="#16a34a" stroke="#14532d" stroke-width=".8"/>' +
        '<rect x="-16" y="-6" width="30" height="12" rx="2" fill="#dcfce7"/>' +
        '<path d="M-14 -6v12M-9 -6v12M-4 -6v12M1 -6v12M6 -6v12M11 -6v12" stroke="#16a34a" stroke-width="1.4"/>' +
        '<path d="M15 -7h3q1.5 7 0 14h-3Z" fill="#bae6fd"/><circle cx="18.6" cy="-6" r="1.3" fill="#fef9c3"/><circle cx="18.6" cy="6" r="1.3" fill="#fef9c3"/>' +
        '<rect class="ht-tail" x="-19.6" y="-6.5" width="1.6" height="3" rx=".5"/><rect class="ht-tail" x="-19.6" y="3.5" width="1.6" height="3" rx=".5"/>'
    },
    train: {
      name: 'قطار', mode: 'rail', rotate: true, puff: 'steam', speed: 1.1,
      svg: '<path class="ht-beam" d="M20 -4L52 -14L52 14L20 4Z"/>' +
        '<rect x="-34" y="-7" width="20" height="14" rx="2.5" fill="#f59e0b" stroke="#92400e" stroke-width=".8"/>' +
        '<path d="M-31 -4h4v8h-4ZM-25 -4h4v8h-4ZM-19 -4h3v8h-3Z" fill="#fde68a"/>' +
        '<rect x="-14" y="-1.2" width="3" height="2.4" fill="#475569"/>' +
        '<rect x="-11" y="-8" width="30" height="16" rx="3" fill="#dc2626" stroke="#7f1d1d" stroke-width=".8"/>' +
        '<rect x="-9" y="-6" width="9" height="12" rx="1.5" fill="#1e293b"/><rect x="-7.6" y="-4.4" width="6.2" height="8.8" rx="1" fill="#bae6fd"/>' +
        '<circle cx="9" cy="0" r="3.4" fill="#334155"/><circle cx="9" cy="0" r="1.6" fill="#94a3b8"/>' +
        '<path d="M15 -8 L21 -5 V5 L15 8Z" fill="#fbbf24"/><circle cx="19.5" cy="0" r="1.6" fill="#fef9c3"/>'
    },
    ship: {
      name: 'کشتی', mode: 'sea', rotate: true, puff: 'wake', speed: 0.8,
      svg: '<path d="M-22 -9H12Q24 -6 27 0Q24 6 12 9H-22Q-25 0 -22 -9Z" fill="#1d4ed8" stroke="#0b2a6b" stroke-width="1"/>' +
        '<path d="M-19 -6.5H11Q20 -4 22 0Q20 4 11 6.5H-19Q-21 0 -19 -6.5Z" fill="#e2e8f0"/>' +
        '<rect x="-17" y="-5" width="7" height="10" rx="1" fill="#ef4444"/><rect x="-9" y="-5" width="7" height="10" rx="1" fill="#f59e0b"/><rect x="-1" y="-5" width="7" height="10" rx="1" fill="#22c55e"/>' +
        '<rect x="8" y="-4" width="6" height="8" rx="1.5" fill="#fff" stroke="#334155" stroke-width=".6"/><rect x="10.5" y="-3" width="2" height="6" fill="#38bdf8"/>'
    },
    plane: {
      name: 'هواپیما', mode: 'air', rotate: true, puff: 'contrail', speed: 1.5, fly: true,
      svg: '<path d="M-6 -2L-2 -24H3L8 -2Z" fill="#cbd5e1" stroke="#64748b" stroke-width=".7"/><path d="M-6 2L-2 24H3L8 2Z" fill="#cbd5e1" stroke="#64748b" stroke-width=".7"/>' +
        '<path d="M-21 -1L-19 -9H-15L-12 -1ZM-21 1L-19 9H-15L-12 1Z" fill="#cbd5e1" stroke="#64748b" stroke-width=".6"/>' +
        '<path d="M-23 0Q-22 -3.2 -14 -3.4H15Q24 -3 26 0Q24 3 15 3.4H-14Q-22 3.2 -23 0Z" fill="#fff" stroke="#475569" stroke-width=".8"/>' +
        '<path d="M-14 -1.2H14" stroke="#0ea5e9" stroke-width="1.6"/><path d="M19 -2.2Q23 -1.6 24 0Q23 1.6 19 2.2Z" fill="#1e3a8a"/>' +
        '<rect x="1" y="-14" width="5" height="3" rx="1.4" fill="#475569"/><rect x="1" y="11" width="5" height="3" rx="1.4" fill="#475569"/>' +
        '<circle class="ht-blink" cx="0" cy="-23" r="1.3" fill="#ef4444"/><circle class="ht-blink" cx="0" cy="23" r="1.3" fill="#22c55e"/>'
    },
    rocket: {
      name: 'موشک', mode: 'space', rotate: true, puff: 'stars', speed: 1.4, fly: true,
      svg: '<g class="ht-flame"><path d="M-17 -4Q-34 0 -17 4Z" fill="#f97316"/><path d="M-17 -2.4Q-27 0 -17 2.4Z" fill="#fde047"/></g>' +
        '<path d="M-14 -5L-20 -12L-9 -6ZM-14 5L-20 12L-9 6Z" fill="#ef4444" stroke="#7f1d1d" stroke-width=".7"/>' +
        '<path d="M-17 -5.5H8Q20 -5 24 0Q20 5 8 5.5H-17Z" fill="#f8fafc" stroke="#334155" stroke-width=".9"/>' +
        '<path d="M14 -4.4Q21 -3 24 0Q21 3 14 4.4Z" fill="#ef4444"/>' +
        '<circle cx="4" cy="0" r="3.6" fill="#0ea5e9" stroke="#334155" stroke-width="1"/><circle cx="3" cy="-1" r="1.1" fill="#fff"/>' +
        '<path d="M-17 -1H-6" stroke="#ef4444" stroke-width="1.2"/>'
    },
    camel: {
      name: 'کاروان شتر', mode: 'trail', rotate: false, puff: 'dust', speed: 0.7,
      svg: '<g class="ht-camel-body"><path d="M-15 -8Q-12 -20 -5 -12Q-1 -22 6 -12Q9 -10 11 -12L13 -20Q15 -24 19 -22L21 -20L19 -18L16 -18L15 -9Q13 -3 6 -3H-11Q-17 -3 -15 -8Z" fill="#c08a4a" stroke="#7c4a1d" stroke-width=".9"/>' +
        '<path d="M-6 -15Q-2 -19 2 -15L1 -12H-5Z" fill="#dc2626"/><circle cx="18" cy="-21" r=".9" fill="#1f2937"/></g>' +
        '<g class="ht-legs"><path class="ht-leg ht-leg-a" d="M-11 -4V8M5 -4V8" stroke="#7c4a1d" stroke-width="2.4" stroke-linecap="round"/>' +
        '<path class="ht-leg ht-leg-b" d="M-7 -4V8M9 -4V8" stroke="#a0662f" stroke-width="2.4" stroke-linecap="round"/></g>'
    },
    /* ون مهربانی (نمای کنار؛ مثل کاروان شتر نمی‌چرخد، فقط کج می‌شود) */
    van: {
      name: 'ون مهربانی', mode: 'road', rotate: false, puff: 'hearts', speed: 1,
      svg: '<path class="ht-beam" d="M20 -3L52 -14L52 9Z"/>' +
        '<g class="ht-van-body"><path d="M-21 2V-10Q-21 -19 -12 -19H8Q13.5 -19 16.5 -12.5L21 -5V2Z" fill="#facc15" stroke="#854d0e" stroke-width=".9"/>' +
        '<path d="M-21 -2.6H21" stroke="#f97316" stroke-width="2.2"/><path d="M-17 -17.5Q-2 -20 9 -17.5" stroke="#fff" stroke-width="1.1" opacity=".6" fill="none"/>' +
        '<rect x="-18" y="-16" width="8.4" height="7.4" rx="1.8" fill="#bae6fd"/><rect x="-7.6" y="-16" width="8.4" height="7.4" rx="1.8" fill="#bae6fd"/><path d="M3 -16H9.5Q12.6 -16 14.4 -11.6L15.8 -8.6H3Z" fill="#bae6fd"/>' +
        '<circle cx="-13.8" cy="-11" r="2.3" fill="#f2c9a0"/><circle cx="-3.4" cy="-11" r="2.3" fill="#f2c9a0"/><circle cx="8.4" cy="-11" r="2.3" fill="#f2c9a0"/>' +
        '<path d="M-16 -12.6q2.2 -2.6 4.4 0M-5.6 -12.6q2.2 -2.6 4.4 0M6.2 -12.6q2.2 -2.6 4.4 0" stroke="#3b2414" stroke-width="1.3" fill="none"/>' +
        '<circle cx="19.6" cy="-1.4" r="1.4" fill="#fef9c3"/><rect class="ht-tail" x="-21.8" y="-6" width="1.6" height="3" rx=".5"/>' +
        '<g class="ht-van-heart"><path d="M-2 -20.5C-7 -24 -6 -29.5 -2 -27C2 -29.5 3 -24 -2 -20.5Z" fill="#ef4444" stroke="#fff" stroke-width=".7"/></g></g>' +
        '<g transform="translate(-11.5 3)"><g class="ht-wheel"><circle r="4.4" fill="#1f2937"/><circle r="2.1" fill="#e5e7eb"/><path d="M-2.1 0H2.1M0 -2.1V2.1" stroke="#6b7280" stroke-width=".8"/></g></g>' +
        '<g transform="translate(11.5 3)"><g class="ht-wheel"><circle r="4.4" fill="#1f2937"/><circle r="2.1" fill="#e5e7eb"/><path d="M-2.1 0H2.1M0 -2.1V2.1" stroke="#6b7280" stroke-width=".8"/></g></g>'
    },
    /* پروانه (از بالا؛ رو به جهت پرواز می‌چرخد و بال می‌زند) */
    butterfly: {
      name: 'پروانه', mode: 'flutter', rotate: true, puff: 'petals', speed: 0.9, fly: true,
      svg: '<g class="ht-bfly-w ht-bfly-l"><path d="M-1 -1C-5 -15 -16 -13 -13 -4.5C-11 -1 -5 0 -1 -1Z" fill="#c084fc" stroke="#6b21a8" stroke-width=".7"/>' +
        '<path d="M1 -1C5 -18 19 -17 15 -6C13 -2 6 -1 1 -1Z" fill="#f472b6" stroke="#9d174d" stroke-width=".7"/><circle cx="10" cy="-9.5" r="2.4" fill="#fde047"/><circle cx="-8" cy="-6.5" r="1.6" fill="#fff" opacity=".8"/></g>' +
        '<g class="ht-bfly-w ht-bfly-r"><path d="M-1 1C-5 15 -16 13 -13 4.5C-11 1 -5 0 -1 1Z" fill="#c084fc" stroke="#6b21a8" stroke-width=".7"/>' +
        '<path d="M1 1C5 18 19 17 15 6C13 2 6 1 1 1Z" fill="#f472b6" stroke="#9d174d" stroke-width=".7"/><circle cx="10" cy="9.5" r="2.4" fill="#fde047"/><circle cx="-8" cy="6.5" r="1.6" fill="#fff" opacity=".8"/></g>' +
        '<ellipse rx="9" ry="2.1" fill="#3f2a1d"/><circle cx="9.6" cy="0" r="2.3" fill="#3f2a1d"/>' +
        '<path d="M11 -1Q16 -5 18.5 -6.5M11 1Q16 5 18.5 6.5" stroke="#3f2a1d" stroke-width=".8" fill="none"/><circle cx="18.5" cy="-6.5" r="1" fill="#3f2a1d"/><circle cx="18.5" cy="6.5" r="1" fill="#3f2a1d"/>'
    },
    /* دوچرخهٔ همدلی (نمای کنار؛ نمی‌چرخد، فقط کج می‌شود؛ پاها رکاب می‌زنند و پرچم دل تکان می‌خورد) */
    bike: {
      name: 'دوچرخهٔ همدلی', mode: 'road', rotate: false, puff: 'hearts', speed: 0.95,
      svg: '<g transform="translate(-11 2)"><g class="ht-wheel"><circle r="7" fill="none" stroke="#1f2937" stroke-width="2"/><path d="M-7 0H7M0 -7V7M-5 -5L5 5M5 -5L-5 5" stroke="#94a3b8" stroke-width=".6"/></g></g>' +
        '<g transform="translate(11 2)"><g class="ht-wheel"><circle r="7" fill="none" stroke="#1f2937" stroke-width="2"/><path d="M-7 0H7M0 -7V7M-5 -5L5 5M5 -5L-5 5" stroke="#94a3b8" stroke-width=".6"/></g></g>' +
        '<g class="ht-van-body"><path d="M-11 2L-3 2L5 -7H-6ZM-3 2L-6 -7M5 -7L11 2M4 -10L5 -7" stroke="#db2777" stroke-width="1.8" fill="none" stroke-linejoin="round" stroke-linecap="round"/>' +
        '<path d="M-8.5 -8.4H-3.6" stroke="#1f2937" stroke-width="2" stroke-linecap="round"/><path d="M2.6 -10.4H6.4" stroke="#1f2937" stroke-width="1.6" stroke-linecap="round"/>' +
        '<path d="M-14 -4h-4v6h4Z" fill="#f59e0b" stroke="#92400e" stroke-width=".6"/>' +
        '<g class="ht-bike-legs"><path d="M-5 -10L-1.6 -3L-3 2" stroke="#1e3a8a" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>' +
        '<path d="M-6.4 -11L-4 -20L2 -18L4.6 -10.6" fill="#0ea5e9" stroke="#0369a1" stroke-width=".6" stroke-linejoin="round"/>' +
        '<path d="M-1 -18L4.4 -10.4" stroke="#f2c9a0" stroke-width="1.8" stroke-linecap="round"/>' +
        '<circle cx="-1.6" cy="-23.4" r="3.8" fill="#f2c9a0"/><path d="M-5.4 -23.6Q-5 -28.4 -1.4 -28Q2.4 -28 2.2 -24.4Q0 -26 -2.6 -25.4Z" fill="#3b2414"/><circle cx=".6" cy="-23.6" r=".5" fill="#1f2937"/>' +
        '<path d="M-15 -3V-17" stroke="#64748b" stroke-width=".8"/><g class="ht-bike-flag"><path d="M-15 -17L-8 -14.6L-15 -12.4Z" fill="#facc15"/><path d="M-12.6 -15.4C-13.6 -16.4 -13.2 -17.2 -12.4 -16.6C-11.6 -17.2 -11.2 -16.2 -12.6 -15.4Z" fill="#ef4444"/></g></g>'
    },
    /* قلم نی (نوکش روی خط؛ نمی‌چرخد و قرینه نمی‌شود، مثل دستِ خوشنویس) */
    nib: {
      name: 'قلم نی', mode: 'ink', rotate: false, flip: false, puff: 'ink', speed: 0.85,
      svg: '<g class="ht-nib-b"><path d="M1.4 -6.4L31 -42L37 -37L7.4 -1.6Z" fill="#c2833f" stroke="#78350f" stroke-width=".8" stroke-linejoin="round"/>' +
        '<path d="M5 -5.6L33.6 -39.6" stroke="#e6b980" stroke-width="1.6" opacity=".8"/>' +
        '<path d="M25 -34.6L30.6 -29.8M21.4 -30.2L27 -25.4" stroke="#7c2d12" stroke-width="1.3"/>' +
        '<path d="M0 0L1.4 -6.4L7.4 -1.6Z" fill="#1f2937"/><path d="M1.6 -1.6L12 -12.4" stroke="#78350f" stroke-width=".6"/>' +
        '<circle class="ht-nib-drop" cx="0" cy=".6" r="1.3" fill="#111827"/></g>'
    },
    /* قالیچهٔ پرنده (نمای کنار؛ نمی‌چرخد، موج برمی‌دارد؛ دو بچّه با کتاب باز رویش نشسته‌اند و منگوله‌ها تاب می‌خورند) */
    carpet: {
      name: 'قالیچهٔ پرنده', mode: 'magic', rotate: false, puff: 'letters', speed: 0.9, fly: true,
      svg: '<g class="ht-carpet-b">' +
        '<circle cx="-5" cy="-14.6" r="3.6" fill="#f2c9a0"/><path d="M-8.8 -14Q-9.6 -20 -5 -20Q-.6 -20 -1.2 -14Q-3 -17 -5 -17Q-7 -17 -8.8 -14Z" fill="#7c3aed"/><path d="M-9.4 -12L-9.6 -4H-.4L-.6 -12Q-5 -9 -9.4 -12Z" fill="#7c3aed"/>' +
        '<circle cx="6" cy="-14.6" r="3.6" fill="#e8b48a"/><path d="M2.6 -16Q3 -19.6 6 -19.4Q9.4 -19.4 9.4 -16Q7.6 -17.4 6 -17.2Q4.4 -17.4 2.6 -16Z" fill="#3b2414"/><rect x="1.8" y="-11" width="8.4" height="7" rx="2" fill="#0d9488"/>' +
        '<g class="ht-carpet-book"><path d="M-3.6 -8.4L.6 -10L4.8 -8.4V-5L.6 -6.6L-3.6 -5Z" fill="#fff" stroke="#b45309" stroke-width=".6"/></g>' +
        '<g class="ht-carpet-rug"><path d="M-18 -3Q-9 -6 0 -3Q9 0 18 -3L19 2Q9 5 0 2Q-9 -1 -19 2Z" fill="#b91c1c" stroke="#7f1d1d" stroke-width=".7"/>' +
        '<path d="M-16 -1.6Q-8 -4 0 -1.4Q8 1.4 16 -1.4" stroke="#facc15" stroke-width="1.1" fill="none" stroke-dasharray="1.6 1.4"/><path d="M-6 -1.2l2 -1.4l2 1.4l-2 1.4Z M4 .4l2 -1.4l2 1.4l-2 1.4Z" fill="#1e3a8a"/>' +
        '<path d="M-19 2l-2.4 2.6M-18.6 -.4l-2.6 1.6M19 2l2.4 2.6M18 -3l2.6 -.8" stroke="#facc15" stroke-width="1" stroke-linecap="round"/></g></g>'
    }
  };

  /* ───── هندسه: مسیر از نقطه‌ها؛ نمونه‌برداری با طول تجمعی ───── */
  function legPoints(a, b, leg, k) {
    const pts = [[a.x, a.y]].concat(leg.via || []).concat([[b.x, b.y]]);
    if (pts.length === 2) {
      const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1;
      const air = VEH[leg.v] && VEH[leg.v].fly;
      const bend = leg.bend != null ? leg.bend : air ? -0.22 : (k % 2 ? 0.12 : -0.12);
      const mx = (a.x + b.x) / 2 - dy * bend, my = (a.y + b.y) / 2 + dx * bend;
      return { d: `M${R(a.x)} ${R(a.y)}Q${R(mx)} ${R(my)} ${R(b.x)} ${R(b.y)}`, f: (t) => [(1 - t) * (1 - t) * a.x + 2 * (1 - t) * t * mx + t * t * b.x, (1 - t) * (1 - t) * a.y + 2 * (1 - t) * t * my + t * t * b.y], len: d };
    }
    /* کاتمول‌رام ← بزیه */
    const segs = [];
    let d = `M${R(pts[0][0])} ${R(pts[0][1])}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
      const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      segs.push([p1, c1, c2, p2]);
      d += `C${R(c1[0])} ${R(c1[1])} ${R(c2[0])} ${R(c2[1])} ${R(p2[0])} ${R(p2[1])}`;
    }
    const f = (t) => {
      const n = segs.length, u = Math.min(n - 1e-9, Math.max(0, t * n)), i = Math.floor(u), s = u - i, [p0, p1, p2, p3] = segs[i], m = 1 - s;
      return [m * m * m * p0[0] + 3 * m * m * s * p1[0] + 3 * m * s * s * p2[0] + s * s * s * p3[0], m * m * m * p0[1] + 3 * m * m * s * p1[1] + 3 * m * s * s * p2[1] + s * s * s * p3[1]];
    };
    return { d, f };
  }
  function sampler(geo) {
    const N = 160, pts = [], cum = [0];
    for (let i = 0; i <= N; i++) pts.push(geo.f(i / N));
    for (let i = 1; i <= N; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const L = cum[N];
    const at = (s) => { /* s = کسر طول ۰..۱ */
      const want = Math.max(0, Math.min(1, s)) * L;
      let lo = 0, hi = N;
      while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (cum[mid] < want) lo = mid; else hi = mid; }
      const span = cum[hi] - cum[lo] || 1, q = (want - cum[lo]) / span;
      return [pts[lo][0] + (pts[hi][0] - pts[lo][0]) * q, pts[lo][1] + (pts[hi][1] - pts[lo][1]) * q];
    };
    return { L, at };
  }

  /* svg یک آیکون را به گروه درون‌خطی تبدیل می‌کند */
  function inlineSvg(str, size) {
    const s = String(str || '');
    const m = s.match(/^\s*<svg\b[^>]*?viewBox="([^"]+)"[^>]*>([\s\S]*)<\/svg>\s*$/);
    if (!m) return '';
    const vb = m[1].split(/[\s,]+/).map(Number);
    const sc = size / Math.max(vb[2], vb[3]);
    return `<g transform="translate(${R(-size / 2)} ${R(-size / 2)}) scale(${sc.toFixed(4)}) translate(${-vb[0]} ${-vb[1]})">${m[2]}</g>`;
  }
  function baseInner(svgStr) {
    const s = String(svgStr || '');
    const m = s.match(/^\s*<svg\b[^>]*>([\s\S]*)<\/svg>\s*$/);
    return m ? m[1] : s;
  }

  /* ───── صدا (فقط وقتی صدای بازی روشن است) ───── */
  let AC = null;
  function ac() {
    if (AC) return AC;
    const C = g.AudioContext || g.webkitAudioContext;
    if (!C) return null;
    try { AC = new C(); } catch (e) { AC = null; }
    return AC;
  }
  function makeEngine(kind) {
    const a = ac();
    if (!a) return null;
    try {
      if (a.state === 'suspended') a.resume();
      const gain = a.createGain();
      gain.gain.value = 0;
      gain.connect(a.destination);
      const lp = a.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = kind === 'air' || kind === 'space' || kind === 'magic' ? 900 : 380;
      lp.connect(gain);
      let src;
      if (kind === 'air' || kind === 'space' || kind === 'sea' || kind === 'magic') {
        const len = a.sampleRate * 1.5, buf = a.createBuffer(1, len, a.sampleRate), ch = buf.getChannelData(0);
        for (let i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1;
        src = a.createBufferSource(); src.buffer = buf; src.loop = true;
      } else {
        src = a.createOscillator(); src.type = 'sawtooth'; src.frequency.value = 48;
      }
      src.connect(lp); src.start();
      return {
        set(v) {
          const t = a.currentTime;
          gain.gain.setTargetAtTime(0.012 + v * (kind === 'road' || kind === 'rail' ? 0.035 : 0.05), t, 0.08);
          if (src.frequency) src.frequency.setTargetAtTime(44 + v * 52, t, 0.1);
          else lp.frequency.setTargetAtTime((kind === 'sea' ? 300 : 600) + v * 900, t, 0.1);
        },
        stop() { const t = a.currentTime; gain.gain.setTargetAtTime(0, t, 0.12); setTimeout(() => { try { src.stop(); } catch (e) { /* */ } }, 600); }
      };
    } catch (e) { return null; }
  }
  function horn() {
    const a = ac(); if (!a) return;
    try {
      [0, 0.22].forEach((d) => {
        const o = a.createOscillator(), gn = a.createGain();
        o.type = 'square'; o.frequency.value = 330; gn.gain.value = 0.0001;
        o.connect(gn); gn.connect(a.destination);
        const t = a.currentTime + d;
        gn.gain.exponentialRampToValueAtTime(0.05, t + 0.02); gn.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
        o.start(t); o.stop(t + 0.18);
      });
    } catch (e) { /* */ }
  }

  /* ───── سازنده ───── */
  function create(cfg) {
    const id = cfg.id || 'trip';
    const stops = cfg.stops;
    const legs = cfg.legs;
    const geos = legs.map((leg, k) => legPoints(stops[k], stops[k + 1], leg, k));
    const samp = geos.map(sampler);
    const VB = cfg.vb;
    const KEY = 'hakim.trip.' + id;
    const word = cfg.word || 'ایستگاه';
    let root = null, driving = false, cam = [0, 0, 1], camLast = 0, engine = null, arriveTimer = 0, PS = 1;

    /* وضعیت ذخیره‌شدهٔ سفر */
    function loadTrip() {
      try {
        const r = JSON.parse(g.localStorage.getItem(KEY) || 'null');
        const at = Number(r && r.at), paved = Number(r && r.paved);
        return { at: Number.isInteger(at) && at >= 0 && at < stops.length ? at : 0, paved: Number.isInteger(paved) && paved >= 0 && paved <= legs.length ? paved : 0 };
      } catch (e) { return { at: 0, paved: 0 }; }
    }
    let T = loadTrip();
    function saveTrip() { try { g.localStorage.setItem(KEY, JSON.stringify(T)); } catch (e) { /* */ } }

    const st = (i) => {
      const s = stops[i];
      if (s.stage == null) return { start: true, locked: false, seen: true, done: true, solved: 0, total: 0, stars: 0 };
      const inf = cfg.info(s.stage) || {};
      return Object.assign({ start: false }, inf, { done: inf.total > 0 && inf.solved >= inf.total });
    };
    const reachable = (i) => !st(i).locked;
    /* بیشترین ایستگاهِ باز به‌ترتیب */
    function openCount() { let n = 0; for (let i = 1; i < stops.length; i++) { if (reachable(i)) n = i; else break; } return n; }
    function nextStop() {
      for (let i = 0; i < stops.length; i++) { const s = st(i); if (!s.start && !s.done) return i; }
      return stops.length - 1;
    }
    function legOf(i) { return legs[Math.max(0, i - 1)]; }
    const vehAt = (i) => VEH[(i > 0 ? legs[i - 1] : legs[0]).v] || VEH.car;

    /* ───── HTML ───── */
    function stopHtml(s, i) {
      const S = st(i);
      const cls = ['ht-stop', S.start ? 'is-start' : '', S.done ? 'is-done' : '', S.locked ? 'is-locked' : '', i === nextStop() && !S.done && !S.locked ? 'is-next' : ''].join(' ');
      const title = S.start ? s.name : S.title;
      const aria = S.start ? `نقطهٔ شروع سفر: ${s.name}` : `${word} ${fa(s.stage + 1)}: ${S.title} در ${s.name}${S.locked ? '، قفل' : S.done ? '، کامل شده' : ''}`;
      const lab = s.lab || [0, 31];
      const leader = s.at ? `<g class="ht-leader" aria-hidden="true"><path d="M${R(s.at[0] - s.x)} ${R(s.at[1] - s.y)}L0 0"/><circle cx="${R(s.at[0] - s.x)}" cy="${R(s.at[1] - s.y)}" r="2.6"/></g>` : '';
      const stars = !S.start && S.stars ? `<g class="ht-stars" transform="translate(0 -27)">${[0, 1, 2].map((n) => `<path class="${n < S.stars ? 'on' : ''}" transform="translate(${(n - 1) * 9} 0) scale(.42)" d="M0 -10L2.9 -3.6 9.5 -3.1 4.5 1.4 6 8 0 4.6 -6 8 -4.5 1.4 -9.5 -3.1 -2.9 -3.6Z"/>`).join('')}</g>` : '';
      return `<g class="${cls}" data-ht-stop="${i}" transform="translate(${R(s.x)} ${R(s.y)})" role="button" tabindex="0" aria-label="${esc(aria)}">
        ${leader}
        <g class="ht-stop-in">
        <ellipse class="ht-pin-shadow" cx="0" cy="17" rx="13" ry="4"/>
        <circle class="ht-pulse" r="18"/><circle class="ht-pulse ht-pulse2" r="18"/>
        <circle class="ht-hit" r="24"/>
        <g class="ht-pin">
          <circle class="ht-pin-ring" r="17"/>
          <circle class="ht-pin-face" r="14"/>
          <g class="ht-pin-ic">${S.start ? '<path d="M-5 -9V9M-5 -9H7L4 -5 7 -1H-5" fill="#ef4444" stroke="#7f1d1d" stroke-width="1.6" stroke-linejoin="round"/>' : inlineSvg(cfg.icon(s.stage), 22)}</g>
          ${S.locked ? '<g class="ht-lock"><circle r="7.5" cx="11" cy="-11"/><path d="M8 -10.5h6v4.6h-6Zm1.2 0v-2a1.8 1.8 0 0 1 3.6 0v2" transform="translate(0 0)"/></g>' : ''}
          ${S.done && !S.start ? '<g class="ht-medal"><circle cx="11" cy="-11" r="7"/><path d="M7.8 -11.2l2.2 2.3 4.2 -4.6"/></g>' : ''}
          ${!S.start && !S.locked && !S.done ? `<g class="ht-num"><circle cx="11" cy="-11" r="7"/><text x="11" y="-8.2" text-anchor="middle">${fa(s.stage + 1)}</text></g>` : ''}
        </g>
        ${stars}
        <g class="ht-tag" transform="translate(${lab[0]} ${lab[1]})"><rect x="-${R(5 + s.name.length * 3.6)}" y="-9" width="${R(10 + s.name.length * 7.2)}" height="16" rx="8"/><text y="3" text-anchor="middle">${esc(s.name)}</text></g>
        </g>
        <title>${esc(title)}</title>
      </g>`;
    }

    function roadHtml(leg, k) {
      const v = VEH[leg.v] || VEH.car;
      const d = geos[k].d;
      return `<g class="ht-road is-${v.mode}" data-ht-road="${k}">
        <path class="ht-r0" d="${d}"/><path class="ht-r1" d="${d}"/><path class="ht-r2" d="${d}"/><path class="ht-r3" d="${d}"/>
      </g>`;
    }

    function vehicleHtml() {
      return Object.keys(VEH).map((k) => `<g class="ht-veh-skin" data-veh="${k}" hidden>${VEH[k].svg}</g>`).join('');
    }

    function render() {
      const n = stops.filter((s) => s.stage != null).length;
      const doneN = stops.filter((s, i) => s.stage != null && st(i).done).length;
      const starN = stops.reduce((a, s, i) => a + (s.stage != null ? (st(i).stars || 0) : 0), 0);
      const [x, y, w, h] = VB;
      return `<section class="ht ht-${esc(id)}" id="htWrap" style="${cfg.accent ? '--ht-accent:' + cfg.accent : ''}" aria-labelledby="htTitle">
        <div class="ht-head">
          <div><h2 id="htTitle" class="ht-title">${esc(cfg.title || 'نقشهٔ سفر')}</h2>${cfg.sub ? `<p class="ht-sub">${esc(cfg.sub)}</p>` : ''}</div>
          <div class="ht-dash" aria-label="وضعیت سفر">
            <span class="ht-chip"><b>${fa(doneN)}</b> از ${fa(n)} ${esc(word)}</span>
            <span class="ht-chip is-star"><svg viewBox="-10 -10 20 20" aria-hidden="true" focusable="false"><path d="M0 -10L2.9 -3.6 9.5 -3.1 4.5 1.4 6 8 0 4.6 -6 8 -4.5 1.4 -9.5 -3.1 -2.9 -3.6Z"/></svg><b>${fa(starN)}</b></span>
          </div>
        </div>
        <div class="ht-body">
          <div class="ht-stage" style="aspect-ratio:${w} / ${h}">
            <svg class="ht-svg" id="htSvg" viewBox="${x} ${y} ${w} ${h}" role="group" aria-label="${esc(cfg.mapLabel || 'نقشهٔ سفر با ایستگاه‌ها')}" preserveAspectRatio="xMidYMid slice">
              <defs>
                <radialGradient id="htBeamG" cx="0" cy=".5" r="1"><stop offset="0" stop-color="#fef9c3" stop-opacity=".9"/><stop offset="1" stop-color="#fef9c3" stop-opacity="0"/></radialGradient>
                <radialGradient id="htGlow"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".5" stop-color="#fde68a" stop-opacity=".55"/><stop offset="1" stop-color="#fde68a" stop-opacity="0"/></radialGradient>
              </defs>
              <g class="ht-base" aria-hidden="true">${cfg.base || ''}</g>
              <g class="ht-decor" aria-hidden="true">${cfg.decor || ''}${clouds()}</g>
              <rect class="ht-night" x="${x}" y="${y}" width="${w}" height="${h}" aria-hidden="true"/>
              <g class="ht-roads" aria-hidden="true">${legs.map(roadHtml).join('')}</g>
              <g class="ht-trail" id="htTrail" aria-hidden="true"></g>
              <g class="ht-stops">${stops.map(stopHtml).join('')}</g>
              <g class="ht-fx" id="htFx" aria-hidden="true"></g>
              <g class="ht-veh" id="htVeh" aria-hidden="true">
                <g class="ht-veh-shadow" id="htVehShadow"><ellipse rx="15" ry="7"/></g>
                <g class="ht-veh-pos" id="htVehPos"><g class="ht-veh-rot" id="htVehRot"><g class="ht-veh-idle">${vehicleHtml()}</g></g></g>
              </g>
              <g class="ht-finger" id="htFinger" aria-hidden="true"><g class="ht-finger-b"><path d="M0 0L-7 -10H-2.5V-22H2.5V-10H7Z"/></g></g>
            </svg>
            <div class="ht-ticker" id="htTicker" hidden></div>
            <div class="ht-arrive" id="htArrive" hidden></div>
            <p class="ht-hint" id="htHint">${esc(cfg.hint || 'روی ایستگاه‌ها بزن تا وسیله راه بیفتد!')}</p>
          </div>
          <aside class="ht-card" id="htCard" aria-live="polite"></aside>
        </div>
        <p class="sr-only" id="htLive" aria-live="polite"></p>
      </section>`;
    }

    function clouds() {
      const [x, y, w, h] = VB;
      const C = (cx, cy, s, dur, delay, cls) => `<g transform="translate(${R(cx)} ${R(cy)})"><g class="ht-cloud ${cls || ''}" style="--d:${dur}s;--dl:-${delay}s;--w:${R(w + 160)}px"><g transform="scale(${s})"><ellipse cx="0" cy="0" rx="26" ry="10"/><ellipse cx="-12" cy="-6" rx="13" ry="10"/><ellipse cx="9" cy="-9" rx="15" ry="12"/></g></g></g>`;
      const cy = cfg.cloudY || [0.18, 0.52, 0.8];
      return (cfg.clouds === false ? '' : C(x - 80, y + h * cy[0], 1.1, 70, 10) + C(x - 80, y + h * cy[1], 0.8, 90, 50) + C(x - 80, y + h * cy[2], 1.3, 80, 25, 'is-far')) +
        (cfg.birds === false ? '' : `<g transform="translate(${R(x - 60)} ${R(y + h * 0.3)})"><g class="ht-birds" style="--w:${R(w + 120)}px"><path d="M0 0q4 -4 8 0q4 -4 8 0"/><path d="M14 8q3 -3 6 0q3 -3 6 0"/><path d="M-10 10q3 -3 6 0q3 -3 6 0"/></g></g>`);
    }

    /* ───── کارت کنار نقشه ───── */
    function cardHtml(i, mode) {
      const s = stops[i], S = st(i);
      if (S.start) {
        const n1 = Math.min(1, stops.length - 1);
        return `<div class="ht-card-in is-start"><span class="ht-card-kicker">نقطهٔ شروع</span>
          <h3>${esc(s.name)}</h3><p>${esc(cfg.startText || 'سفر از اینجا شروع می‌شود. وسیله آماده است!')}</p>
          <button type="button" class="btn-primary ht-go" data-ht-go="${n1}">${esc(VEH[legs[0].v].name)}: حرکت به ${word} ۱ ←</button></div>`;
      }
      const here = T.at === i;
      const pct = S.total ? Math.round((S.solved / S.total) * 100) : 0;
      const stars = `<span class="ht-card-stars" aria-label="${fa(S.stars || 0)} از ۳ ستاره">${'★'.repeat(S.stars || 0)}${'☆'.repeat(3 - (S.stars || 0))}</span>`;
      let btn;
      if (S.locked) btn = `<p class="ht-card-lock">🔒 اول بازی ${word} قبلی را ببر تا جادهٔ این ${word} باز شود.</p>`;
      else if (here) btn = `<button type="button" class="btn-primary ht-go" data-ht-open="${s.stage}">${S.seen ? (S.done ? esc(cfg.again || 'دوباره بازی کن') : 'ادامه در این ' + word) : 'ورود به ' + word} ←</button>`;
      else btn = `<button type="button" class="btn-primary ht-go" data-ht-go="${i}">${esc(vehAt(i).name)}: برو به ${esc(s.name)} ←</button>`;
      return `<div class="ht-card-in ${mode === 'arrived' ? 'is-arrived' : ''}">
        <div class="ht-card-top"><span class="ht-card-ic" aria-hidden="true">${cfg.icon(s.stage)}</span>
          <div><span class="ht-card-kicker">${word} ${fa(s.stage + 1)}، ${esc(s.name)}</span>${stars}</div></div>
        <h3>${esc(S.title)}</h3>
        ${S.pages ? `<small class="ht-card-pages">${esc(S.pages)}</small>` : ''}
        <p>${esc(S.topic || '')}</p>
        <div class="ht-card-bar" aria-hidden="true"><span style="width:${pct}%"></span></div>
        <small class="ht-card-prog">${cfg.status ? esc(cfg.status(s.stage, S)) : (S.won ? 'بازی را برده‌ای!' : 'هنوز بازی این ' + word + ' را نبرده‌ای') + ' · ' + fa(S.solved || 0) + ' از ' + fa(S.total || 0) + ' مرحله'}</small>
        ${btn}
      </div>`;
    }
    function travelHtml(a, b, k) {
      const v = VEH[legs[k].v] || VEH.car, B = st(b);
      return `<div class="ht-card-in is-travel"><span class="ht-card-kicker">در راه با ${esc(v.name)}</span>
        <h3>${esc(stops[a].name)} ← ${esc(stops[b].name)}</h3>
        <div class="ht-card-bar is-leg" aria-hidden="true"><span id="htLegBar" style="width:0%"></span></div>
        ${legs[k].note ? `<p class="ht-card-note">${esc(legs[k].note)}</p>` : ''}
        ${!B.start ? `<p class="ht-card-teaser"><b>در ${word} بعد:</b> ${esc(B.topic || B.title || '')}</p>` : ''}
      </div>`;
    }
    function showCard(i, mode) {
      const c = root && root.querySelector('#htCard');
      if (!c) return;
      c.innerHTML = cardHtml(i, mode);
      bindCard(c);
    }
    function bindCard(c) {
      c.querySelectorAll('[data-ht-go]').forEach((b) => { b.onclick = () => driveTo(Number(b.dataset.htGo)); });
      c.querySelectorAll('[data-ht-open]').forEach((b) => { b.onclick = () => openStage(Number(b.dataset.htOpen)); });
    }
    function openStage(stage) {
      clearTimeout(arriveTimer);
      stopEngine();
      if (!canAnim() || !doc.body) { cfg.open(stage); return; }
      curtain(stage);
    }
    /* پردهٔ ورود به ایستگاه: دایره‌ای رنگی باز می‌شود، نام ایستگاه می‌آید و بازی زیرش آماده می‌شود */
    let curtainBusy = false;
    function curtain(stage) {
      if (curtainBusy) return;
      curtainBusy = true;
      const i = stops.findIndex((s) => s.stage === stage);
      const S = st(i), s = stops[i];
      const pin = root && root.querySelector(`[data-ht-stop="${i}"] .ht-pin`);
      const r = pin && pin.getBoundingClientRect ? pin.getBoundingClientRect() : null;
      const cx = r ? Math.round(r.left + r.width / 2) : Math.round((g.innerWidth || 800) / 2);
      const cy = r ? Math.round(r.top + r.height / 2) : Math.round((g.innerHeight || 600) / 2);
      const el = doc.createElement('div');
      el.className = 'ht-curtain';
      el.setAttribute('aria-hidden', 'true');
      el.style.setProperty('--cx', cx + 'px');
      el.style.setProperty('--cy', cy + 'px');
      if (cfg.accent) el.style.setProperty('--ht-accent', cfg.accent);
      el.innerHTML = `<div class="ht-curtain-in"><span class="ht-curtain-ic">${cfg.icon(stage)}</span><b>${word} ${fa(stage + 1)}، ${esc(s.name)}</b><strong>${esc(S.title || '')}</strong></div>` +
        '<i class="ht-c-dot"></i><i class="ht-c-dot"></i><i class="ht-c-dot"></i><i class="ht-c-dot"></i><i class="ht-c-dot"></i><i class="ht-c-dot"></i>';
      doc.body.appendChild(el);
      setTimeout(() => {
        try { cfg.open(stage); } finally {
          g.scrollTo && g.scrollTo({ top: 0, behavior: 'auto' });
          setTimeout(() => { el.classList.add('is-out'); setTimeout(() => { el.remove(); curtainBusy = false; }, 520); }, 650);
        }
      }, 560);
    }

    /* ───── وسیله و دوربین ───── */
    function setSkin(vk) {
      if (!root) return;
      root.querySelectorAll('.ht-veh-skin').forEach((n) => { if (n.getAttribute('data-veh') === vk) n.removeAttribute('hidden'); else n.setAttribute('hidden', ''); });
      const veh = root.querySelector('#htVeh');
      if (veh) veh.setAttribute('data-v', vk);
    }
    function placeVeh(x, y, deg, lift, vk) {
      const pos = root.querySelector('#htVehPos'), rot = root.querySelector('#htVehRot'), sh = root.querySelector('#htVehShadow');
      const v = VEH[vk] || VEH.car;
      const flip = !v.rotate && v.flip !== false && Math.cos(deg * Math.PI / 180) < 0;
      const sc = (1 + (lift || 0) * 0.45) * PS;
      pos.setAttribute('transform', `translate(${R(x)} ${R(y - (lift || 0) * 10)})`);
      const norm = (a) => ((a + 540) % 360) - 180;
      const tilt = Math.max(-14, Math.min(14, norm(flip ? 180 - deg : deg))) * 0.6;
      rot.setAttribute('transform', v.rotate ? `rotate(${R(deg)}) scale(${sc.toFixed(3)})` : `scale(${((flip ? -1 : 1) * PS).toFixed(3)} ${PS.toFixed(3)}) rotate(${R(tilt)})`);
      sh.setAttribute('transform', `translate(${R(x + (lift || 0) * 9)} ${R(y + 6 + (lift || 0) * 8)}) scale(${((1 - (lift || 0) * 0.35) * PS).toFixed(3)})`);
      sh.style.opacity = String(v.fly ? 0.25 + 0.15 * (1 - (lift || 0)) : 0.35);
    }
    function parkAt(i) {
      const s = stops[i];
      const vk = i > 0 ? legs[i - 1].v : legs[0].v;
      setSkin(vk);
      const v = VEH[vk];
      /* کنار ایستگاه پارک می‌شود، رو به ایستگاه بعد */
      const nx = stops[Math.min(stops.length - 1, i + 1)], px = stops[Math.max(0, i - 1)];
      let deg = 0;
      if (i < stops.length - 1) deg = Math.atan2(nx.y - s.y, nx.x - s.x) * 180 / Math.PI;
      else deg = Math.atan2(s.y - px.y, s.x - px.x) * 180 / Math.PI;
      const off = s.park || [22, 4];
      placeVeh(s.x + off[0] * PS, s.y + off[1] * PS, v.rotate ? deg : (Math.cos(deg * Math.PI / 180) < 0 ? 180 : 0), 0, vk);
      root.querySelector('#htVeh').classList.add('is-parked');
    }
    function applyCam() {
      const svg = root && root.querySelector('#htSvg');
      if (!svg) return;
      if (Math.abs(cam[2] - 1) < 0.002) { svg.style.transform = ''; svg.classList.remove('is-cam'); return; }
      svg.classList.add('is-cam');
      svg.style.transform = `translate(${cam[0].toFixed(3)}%, ${cam[1].toFixed(3)}%) scale(${cam[2].toFixed(4)})`;
    }
    function camTarget(x, y, zoom) {
      const fx = (x - VB[0]) / VB[2], fy = (y - VB[1]) / VB[3];
      const clamp = (v) => Math.min(0, Math.max((1 - zoom) * 100, v));
      return [clamp((0.5 - fx * zoom) * 100), clamp((0.5 - fy * zoom) * 100), zoom];
    }
    function camEase(target, t) {
      const dt = camLast ? Math.min(100, t - camLast) : 16;
      camLast = t;
      const k = 1 - Math.exp(-dt / 220);
      for (let n = 0; n < 3; n++) cam[n] += (target[n] - cam[n]) * k;
      applyCam();
    }
    function camHome() {
      camLast = 0;
      return new Promise((resolve) => {
        if (!canAnim()) { cam = [0, 0, 1]; applyCam(); resolve(); return; }
        const from = cam.slice(), t0 = now(), dur = 750;
        const step = (t) => {
          if (!root || !root.isConnected) { resolve(); return; }
          const q = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - q, 3);
          cam = [from[0] * (1 - e), from[1] * (1 - e), from[2] + (1 - from[2]) * e];
          applyCam();
          if (q < 1) raf(step); else { cam = [0, 0, 1]; applyCam(); resolve(); }
        };
        raf(step);
      });
    }

    /* ───── ذره‌ها ───── */
    function fx(tag, attrs, cls, life) {
      const layer = root && root.querySelector('#htFx');
      if (!layer) return null;
      const el = doc.createElementNS(NS, tag);
      for (const k in attrs) el.setAttribute(k, attrs[k]);
      el.setAttribute('class', cls);
      layer.appendChild(el);
      setTimeout(() => el.remove(), life || 1200);
      return el;
    }
    function puff(kind, x, y, deg) {
      const r = deg * Math.PI / 180;
      if (kind === 'smoke' || kind === 'steam' || kind === 'dust') {
        const back = kind === 'steam' ? -6 : kind === 'dust' ? -4 : -16;
        const e = fx('circle', { cx: R(x + Math.cos(r) * back + (Math.random() - 0.5) * 3), cy: R(y + Math.sin(r) * back + (Math.random() - 0.5) * 3 + (kind === 'dust' ? 7 : 0)), r: kind === 'steam' ? 3.2 : 2.4 }, 'ht-p ht-p-' + kind, 1300);
        if (e) e.style.setProperty('--dx', R(-Math.cos(r) * 8 + (Math.random() - 0.5) * 6) + 'px');
      } else if (kind === 'contrail') {
        [-1, 1].forEach((sd) => fx('circle', { cx: R(x - Math.cos(r) * 4 - Math.sin(r) * sd * 15), cy: R(y - Math.sin(r) * 4 + Math.cos(r) * sd * 15 - 10), r: 1.8 }, 'ht-p ht-p-contrail', 1600));
      } else if (kind === 'wake') {
        [-1, 1].forEach((sd) => fx('circle', { cx: R(x - Math.cos(r) * 22 - Math.sin(r) * sd * 5), cy: R(y - Math.sin(r) * 22 + Math.cos(r) * sd * 5), r: 2.6 }, 'ht-p ht-p-wake', 1500));
      } else if (kind === 'hearts') {
        const cx = x - Math.cos(r) * 22 + (Math.random() - 0.5) * 4, cy = y - 14 + (Math.random() - 0.5) * 4;
        const d = `M${R(cx)} ${R(cy + 2.6)}C${R(cx - 3.6)} ${R(cy)} ${R(cx - 2.9)} ${R(cy - 3.5)} ${R(cx)} ${R(cy - 1.7)}C${R(cx + 2.9)} ${R(cy - 3.5)} ${R(cx + 3.6)} ${R(cy)} ${R(cx)} ${R(cy + 2.6)}Z`;
        const e = fx('path', { d }, 'ht-p ht-p-heart', 1500);
        if (e) { e.style.fill = ['#ef4444', '#f472b6', '#fb7185', '#f59e0b'][Math.floor(Math.random() * 4)]; e.style.setProperty('--dx', R(-Math.cos(r) * 10 + (Math.random() - 0.5) * 8) + 'px'); }
      } else if (kind === 'petals') {
        const e = fx('ellipse', { cx: R(x - Math.cos(r) * 10 + (Math.random() - 0.5) * 10), cy: R(y - Math.sin(r) * 10 + (Math.random() - 0.5) * 10), rx: 2.6, ry: 1.4 }, 'ht-p ht-p-petal', 1700);
        if (e) { e.style.fill = ['#f9a8d4', '#fbcfe8', '#fde68a', '#c4b5fd', '#fda4af'][Math.floor(Math.random() * 5)]; e.style.setProperty('--dx', R((Math.random() - 0.5) * 18) + 'px'); e.style.setProperty('--rt', Math.round(Math.random() * 360 - 180) + 'deg'); }
      } else if (kind === 'ink') {
        fx('circle', { cx: R(x + (Math.random() - 0.5) * 1.6), cy: R(y + (Math.random() - 0.5) * 1.6), r: R(1.1 + Math.random() * 1.1) }, 'ht-p ht-p-ink', 2600);
        if (Math.random() < 0.18) fx('circle', { cx: R(x + (Math.random() - 0.5) * 9), cy: R(y + 3 + Math.random() * 5), r: R(0.5 + Math.random() * 0.7) }, 'ht-p ht-p-ink is-drop', 2600);
      } else if (kind === 'letters') {
        const e = fx('text', { x: R(x - Math.cos(r) * 22 + (Math.random() - 0.5) * 8), y: R(y + 4 + (Math.random() - 0.5) * 6), 'text-anchor': 'middle' }, 'ht-p ht-p-letter', 1700);
        if (e) { e.textContent = 'ابپتجدرسشعفقکگلمنوهی'[Math.floor(Math.random() * 20)]; e.style.fill = ['#7c3aed', '#b91c1c', '#0f766e', '#b45309'][Math.floor(Math.random() * 4)]; e.style.setProperty('--dx', R(-Math.cos(r) * 10 + (Math.random() - 0.5) * 10) + 'px'); }
      } else if (kind === 'stars') {
        const cx = x - Math.cos(r) * 26 + (Math.random() - 0.5) * 8, cy = y - Math.sin(r) * 26 + (Math.random() - 0.5) * 8;
        const d = [[0, -4], [1, -1], [4, 0], [1, 1], [0, 4], [-1, 1], [-4, 0], [-1, -1]].map(([a, b], n) => (n ? 'L' : 'M') + R(cx + a) + ' ' + R(cy + b)).join('') + 'Z';
        const e = fx('path', { d }, 'ht-p ht-p-star', 1100);
        if (e) e.style.fill = ['#fde047', '#f472b6', '#38bdf8', '#fff'][Math.floor(Math.random() * 4)];
      }
    }
    function burst(x, y, cls) {
      const layer = root && root.querySelector('#htFx');
      if (!layer || reduced()) return;
      fx('circle', { cx: R(x), cy: R(y), r: 10 }, 'ht-ring ' + (cls || ''), 1100);
      fx('circle', { cx: R(x), cy: R(y), r: 10 }, 'ht-ring ht-ring2 ' + (cls || ''), 1300);
      const colors = ['#f59e0b', '#ef4444', '#10b981', '#3b82f6', '#a855f7', '#f472b6', '#fde047'];
      const N = cls === 'is-pass' ? 8 : 22;
      for (let i = 0; i < N; i++) {
        const a = (i / N) * Math.PI * 2 + Math.random() * 0.3, d = 22 + Math.random() * (cls === 'is-pass' ? 10 : 34);
        const e = fx(i % 3 ? 'circle' : 'rect', i % 3 ? { cx: R(x), cy: R(y), r: R(1.6 + Math.random() * 2) } : { x: R(x - 2), y: R(y - 3), width: 4, height: 6, rx: 1 }, 'ht-spark', 1300);
        if (!e) continue;
        e.style.fill = colors[i % colors.length];
        e.style.setProperty('--tx', R(Math.cos(a) * d) + 'px');
        e.style.setProperty('--ty', R(Math.sin(a) * d - 8) + 'px');
        e.style.setProperty('--rt', Math.round(Math.random() * 540 - 270) + 'deg');
        e.style.animationDelay = (Math.random() * 0.12).toFixed(2) + 's';
      }
    }

    function stopEngine() { if (engine) { engine.stop(); engine = null; } }

    /* ───── رانندگی ───── */
    function driveLeg(k, rev, j, n) {
      return new Promise((resolve) => {
        const a = rev ? k + 1 : k, b = rev ? k : k + 1;
        const leg = legs[k], v = VEH[leg.v] || VEH.car, S = samp[k];
        setSkin(leg.v);
        const card = root.querySelector('#htCard');
        card.innerHTML = travelHtml(a, b, k);
        const tick = root.querySelector('#htTicker');
        tick.hidden = false;
        tick.innerHTML = `<b>${esc(v.name)}</b> ${esc(stops[a].name)} ← ${esc(stops[b].name)}`;
        root.querySelector('#htVeh').classList.remove('is-parked');
        root.querySelector('#htVeh').classList.add('is-moving');
        const road = root.querySelector(`[data-ht-road="${k}"]`);
        road && road.classList.add('is-active');
        const base = Math.min(4200, Math.max(1700, (S.L / v.speed) * 9));
        /* سفر چندایستگاهی: هر تکه کوتاه‌تر و بی‌توقف؛ فقط اولِ راه شتاب می‌گیرد و آخرِ راه ترمز می‌کند */
        const many = (n || 1) > 1, first = !j, last = j === (n || 1) - 1;
        const dur = many ? Math.max(560, base * Math.min(1, 2.4 / n)) : base;
        const t0 = now();
        let lastPuff = 0;
        const ease = !many ? (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
          : first ? (t) => 1 - Math.cos((t * Math.PI) / 2) : last ? (t) => Math.sin((t * Math.PI) / 2) : (t) => t;
        if (cfg.sound && cfg.sound() && !engine) engine = makeEngine(v.mode);
        const frame = (t) => {
          if (!root || !root.isConnected) { stopEngine(); resolve(); return; }
          const q = Math.min(1, (t - t0) / dur), e = ease(q);
          const s = rev ? 1 - e : e;
          const [x, y] = S.at(s);
          const [ax, ay] = S.at(Math.min(1, Math.max(0, s + (rev ? -0.01 : 0.01))));
          const [bx, by] = S.at(Math.min(1, Math.max(0, s + (rev ? 0.01 : -0.01))));
          const deg = Math.atan2(ay - by, ax - bx) * 180 / Math.PI;
          const arc = !many ? Math.sin(Math.PI * q) : first ? Math.sin((Math.PI * q) / 2) : last ? Math.cos((Math.PI * q) / 2) : 1;
          const lift = v.fly ? arc : 0;
          placeVeh(x, y, deg, lift, leg.v);
          const speed = arc;
          engine && engine.set(speed);
          if (t - lastPuff > (v.puff === 'contrail' ? 45 : v.puff === 'ink' ? 26 : v.puff === 'hearts' ? 170 : 80) && speed > 0.12) { lastPuff = t; puff(v.puff, x, y - lift * 10, deg); }
          camEase(camTarget(x, y, cfg.zoom || 1.7), t);
          const bar = root.querySelector('#htLegBar');
          if (bar) bar.style.width = (e * 100).toFixed(1) + '%';
          if (q < 1) raf(frame);
          else { road && road.classList.remove('is-active'); resolve(); }
        };
        raf(frame);
      });
    }

    async function driveTo(target) {
      if (driving || !root) return;
      if (target < 0 || target >= stops.length) return;
      clearTimeout(arriveTimer);
      hideArrive();
      if (!reachable(target)) { lockedTap(target); return; }
      if (target === T.at) { arrive(target, false); return; }
      const ks = [];
      if (target > T.at) for (let k = T.at; k < target; k++) ks.push([k, false]);
      else for (let k = T.at - 1; k >= target; k--) ks.push([k, true]);
      driving = true;
      root.classList.add('is-driving');
      const live = root.querySelector('#htLive');
      if (live) live.textContent = `${VEH[legs[ks[0][0]].v].name} به سوی ${stops[target].name} راه افتاد.`;
      const fin = root.querySelector('#htFinger');
      if (fin) fin.style.display = 'none';
      if (!canAnim()) {
        T.at = target; saveTrip(); parkAt(target);
        driving = false; root.classList.remove('is-driving');
        arrive(target, true);
        return;
      }
      const wrap = root;
      if (wrap.scrollIntoView) {
        const r = wrap.getBoundingClientRect ? wrap.getBoundingClientRect() : null;
        if (r && (r.top < -40 || r.bottom > (g.innerHeight || 800) + 40)) wrap.scrollIntoView({ block: 'center', behavior: 'smooth' });
      }
      camLast = 0;
      for (let j = 0; j < ks.length; j++) {
        const [k, rev] = ks[j];
        await driveLeg(k, rev, j, ks.length);
        if (!wrap.isConnected) { stopEngine(); driving = false; return; }
        T.at = rev ? k : k + 1;
        saveTrip();
        if (T.at !== target) burst(stops[T.at].x, stops[T.at].y, 'is-pass');
      }
      stopEngine();
      root.querySelector('#htVeh').classList.remove('is-moving');
      root.querySelector('#htTicker').hidden = true;
      parkAt(target);
      await camHome();
      driving = false;
      root.classList.remove('is-driving');
      arrive(target, true);
    }

    function lockedTap(i) {
      if (cfg.sound && cfg.sound()) horn();
      cfg.tone && cfg.tone('err');
      const gEl = root.querySelector(`[data-ht-stop="${i}"]`);
      if (gEl) { gEl.classList.remove('is-shake'); void gEl.getBoundingClientRect(); gEl.classList.add('is-shake'); setTimeout(() => gEl.classList.remove('is-shake'), 650); }
      const road = root.querySelector(`[data-ht-road="${Math.max(0, i - 1)}"]`);
      if (road) { road.classList.add('is-flash'); setTimeout(() => road.classList.remove('is-flash'), 1300); }
      showCard(i);
      const s = stops[i];
      if (s.stage != null && cfg.lockedNotice) cfg.lockedNotice(s.stage);
    }

    function hideArrive() {
      const ban = root && root.querySelector('#htArrive');
      if (ban) { ban.hidden = true; ban.classList.remove('is-out'); }
    }
    function arrive(i, travelled) {
      const s = stops[i], S = st(i);
      showCard(i, travelled ? 'arrived' : '');
      placeFinger();
      markHere();
      if (!travelled) return;
      burst(s.x, s.y);
      cfg.tone && cfg.tone('win');
      const live = root.querySelector('#htLive');
      if (live) live.textContent = `به ${s.name} رسیدی!`;
      if (S.start) return;
      const ban = root.querySelector('#htArrive');
      ban.innerHTML = `<span class="ht-arrive-ic" aria-hidden="true">${cfg.icon(s.stage)}</span><span><b>به ${esc(s.name)} رسیدی!</b><small>${word} ${fa(s.stage + 1)}، ${esc(S.title)}</small>${!S.seen && !S.locked ? '<em>ورود به ' + word + '…</em>' : ''}</span>`;
      ban.hidden = false;
      ban.classList.remove('is-out');
      if (!S.seen && !S.locked) {
        arriveTimer = setTimeout(() => { if (root && root.isConnected && T.at === i && !driving) openStage(s.stage); }, canAnim() ? 1700 : 900);
      } else {
        arriveTimer = setTimeout(() => { if (ban.isConnected) { ban.classList.add('is-out'); setTimeout(() => { ban.hidden = true; }, 420); } }, 2200);
      }
    }
    function markHere() {
      root.querySelectorAll('.ht-stop').forEach((n) => n.classList.toggle('is-here', Number(n.dataset.htStop) === T.at));
    }
    function placeFinger() {
      const f = root && root.querySelector('#htFinger');
      if (!f) return;
      const n = nextStop();
      if (n === T.at || !reachable(n) || st(n).done) { f.style.display = 'none'; return; }
      f.style.display = '';
      f.setAttribute('transform', `translate(${R(stops[n].x)} ${R(stops[n].y - (stops[n].lab && stops[n].lab[1] < 0 ? 44 : 22) * PS)}) scale(${PS})`);
    }

    /* جاده‌های تازه‌بازشده با انیمیشن آسفالت می‌شوند */
    function paveNew() {
      const open = openCount();
      root.querySelectorAll('.ht-road').forEach((r) => {
        const k = Number(r.dataset.htRoad);
        r.classList.toggle('is-open', k < open);
        r.classList.toggle('is-locked', k >= open);
        r.classList.toggle('is-done', k < open && st(k + 1).done);
      });
      if (open > T.paved) {
        const from = T.paved;
        for (let k = from; k < open; k++) {
          const r = root.querySelector(`[data-ht-road="${k}"]`);
          if (r && canAnim()) {
            r.style.setProperty('--len', R(samp[k].L + 4) + 'px');
            r.classList.add('is-paving');
            setTimeout(() => r.classList.remove('is-paving'), 2600);
          }
          const sEl = root.querySelector(`[data-ht-stop="${k + 1}"]`);
          setTimeout(() => { burst(stops[k + 1].x, stops[k + 1].y, 'is-unlock'); sEl && sEl.classList.add('is-unlocking'); }, canAnim() ? 1400 : 0);
        }
        if (from > 0 && cfg.toast) cfg.toast(`🛣️ راه تازه باز شد! ${word} «${stops[open].name}» منتظر توست.`);
        T.paved = open;
        saveTrip();
      }
    }

    function mount(el) {
      root = el && el.querySelector ? el.querySelector('#htWrap') : null;
      if (!root) return;
      T = loadTrip();
      driving = false; cam = [0, 0, 1]; camLast = 0;
      const svgEl = root.querySelector('#htSvg');
      if (reduced() && svgEl && svgEl.pauseAnimations) { try { svgEl.pauseAnimations(); } catch (e) { /* */ } }
      /* صفحهٔ کوچک ← سنجاق‌ها و وسیله درشت‌تر تا راحت لمس شوند */
      const cw = svgEl && svgEl.getBoundingClientRect ? svgEl.getBoundingClientRect().width : 0;
      PS = cw > 0 && cw < 560 ? Math.min(1.6, Math.max(1, (560 / cw) * 0.8)) : 1;
      if (PS !== 1) root.querySelectorAll('.ht-stop-in').forEach((n) => n.setAttribute('transform', `scale(${PS.toFixed(3)})`));
      if (!reachable(T.at)) T.at = 0;
      parkAt(T.at);
      markHere();
      placeFinger();
      root.querySelectorAll('.ht-stop').forEach((n) => {
        const go = () => {
          const i = Number(n.dataset.htStop);
          if (driving) return;
          if (!reachable(i)) { lockedTap(i); return; }
          if (i === T.at) { const s = stops[i]; if (s.stage == null) showCard(i); else openStage(s.stage); return; }
          driveTo(i);
        };
        n.addEventListener('click', go);
        n.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
        n.addEventListener('pointerenter', () => { if (!driving) showCard(Number(n.dataset.htStop)); });
        n.addEventListener('focus', () => { if (!driving) showCard(Number(n.dataset.htStop)); });
      });
      showCard(T.at);
      paveNew();
    }

    function goNext() {
      if (!root) return Promise.resolve();
      const n = nextStop();
      if (T.at === n) {
        const s = stops[n];
        if (s.stage != null) openStage(s.stage); else showCard(n);
        return Promise.resolve();
      }
      if (root.scrollIntoView) root.scrollIntoView({ block: 'start', behavior: reduced() ? 'auto' : 'smooth' });
      return wait(canAnim() ? 450 : 0).then(() => driveTo(n));
    }

    return {
      render, mount, goNext, driveTo,
      get at() { return T.at; },
      get driving() { return driving; },
      nextStop, stops, legs,
      _geo: geos, _samp: samp
    };
  }

  g.HakimTrip = { create, VEH, inlineSvg, baseInner, fa };
})(typeof window !== 'undefined' ? window : globalThis);
