/* ایران‌گرد کوچک — صحنه‌های زندهٔ درس‌های ۷ تا ۱۱
   کارخانه و زنجیرهٔ تولید، صنایع مادر و مصرفی، جاده و بازرگانی، قطار/کشتی/هواپیما و بندر، ادارهٔ کشور، هفت همسایه */
(function (root) {
  'use strict';

  const A = root.IranArt;
  const REG = root.IranScenes;
  const { checks, say, fireworks, confetti, keyAct, sorter, shuffle } = REG.helpers;
  const { fa, esc, P, R2 } = A;
  const reduce = () => root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ════════════ ۵) از پنبه تا پارچه ════════════ */
  REG.kinds.factory = function (el, mode, hooks) {
    if (mode === 1) return needsScene(el, hooks);
    const SLOTS = [
      { k: 'nature', label: 'منبع طبیعی', card: 'مزرعهٔ پنبه', good: 'cotton', why: 'پنبه در مزرعه می‌روید؛ این «منبع طبیعی» است.' },
      { k: 'raw', label: 'مادهٔ اولیه', card: 'نخ', good: 'yarn', why: 'پنبه را می‌ریسند و نخ می‌شود؛ نخ «مادهٔ اولیه» کارخانهٔ پارچه‌بافی است.' },
      { k: 'plant', label: 'کارخانه', card: 'کارخانهٔ پارچه‌بافی', good: 'textile', why: 'کارخانه مادهٔ اولیه را به کالا تبدیل می‌کند.' },
      { k: 'goods', label: 'کالا', card: 'پارچه', good: 'fabric', why: 'پارچه «کالا»ست؛ از آن لباس می‌دوزند.' }
    ];
    const order = shuffle(SLOTS.map((_, i) => i));
    el.innerHTML = `<div class="jg-scene ig-chain">
      <div class="ig-belt" aria-label="نوار زنجیرهٔ تولید">
        ${SLOTS.map((s, i) => `<div class="ig-slot" data-slot="${i}"><small>${fa(i + 1)}. ${s.label}</small><span class="ig-slot-in" aria-live="polite">؟</span></div>${i < 3 ? '<span class="ig-arrow" aria-hidden="true"><svg viewBox="0 0 40 20"><path d="M36 10H6M14 3L5 10l9 7" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg></span>' : ''}`).join('')}
        <div class="ig-belt-run" aria-hidden="true"><span class="ig-runner"></span></div>
      </div>
      <div class="ig-tray" role="group" aria-label="کارت‌های زنجیره؛ به ترتیب بزن">${order.map((i) => `<button type="button" class="ig-chip ig-chip-big" data-c="${i}"><span class="ig-chip-ic">${A.good(SLOTS[i].good)}</span><span>${SLOTS[i].card}</span></button>`).join('')}</div>
      <div class="jg-say" role="status" aria-live="polite">زنجیره از اول شروع می‌شود: کدام کارت در خانهٔ «۱. منبع طبیعی» می‌نشیند؟ 👆</div>
    </div>`;
    const scene = el.querySelector('.ig-chain');
    const ck = checks(scene, SLOTS.map((s) => s.label), hooks);
    let at = 0;
    el.querySelectorAll('[data-c]').forEach((b) => b.addEventListener('click', () => {
      const i = Number(b.dataset.c);
      if (i !== at) {
        hooks.sound?.('err'); b.classList.add('jg-shake'); setTimeout(() => b.classList.remove('jg-shake'), 500);
        say(el, `«${SLOTS[i].card}» ${SLOTS[i].label} است، ولی الان نوبت خانهٔ «${fa(at + 1)}. ${SLOTS[at].label}» است.`, 'is-bad');
        return;
      }
      const slot = el.querySelector(`[data-slot="${i}"]`);
      slot.classList.add('is-filled');
      slot.querySelector('.ig-slot-in').innerHTML = `<span class="ig-chip-ic">${A.good(SLOTS[i].good)}</span>${SLOTS[i].card}`;
      b.classList.add('is-gone'); b.disabled = true; setTimeout(() => b.remove(), 380);
      hooks.sound?.('win'); ck.set(i); at++;
      if (at === SLOTS.length) {
        scene.classList.add('is-running'); confetti(scene);
        say(el, '<b>زنجیره کامل شد!</b> منبع طبیعی ← مادهٔ اولیه ← کارخانه ← کالا. پنبه ← نخ ← کارخانهٔ پارچه‌بافی ← پارچه. 🧵', 'is-win');
      } else say(el, `<b>درست!</b> ${SLOTS[i].why} حالا خانهٔ «${fa(at + 1)}. ${SLOTS[at].label}».`);
    }));
    return { destroy() {} };
  };
  function needsScene(el, hooks) {
    const NEEDS = [
      { id: 'raw', label: 'مواد اولیه', good: 'cotton', why: 'بدون مواد اولیه چیزی برای ساختن نیست.' },
      { id: 'cap', label: 'سرمایه', good: 'money', why: 'سرمایه (پول) برای ساختن کارخانه و خرید ماشین‌ها لازم است.' },
      { id: 'mac', label: 'ماشین‌آلات', good: 'machine', why: 'دستگاه‌ها و ماشین‌ها کار تولید را انجام می‌دهند.' },
      { id: 'tec', label: 'دانش و فناوری', good: 'university', why: 'دانش و فناوری لازم است تا بدانیم چطور کالا بسازیم.' },
      { id: 'lab', label: 'نیروی کار', good: 'job', why: 'کارگران و مهندسان نیروی کارند و باید بیمه داشته باشند.' }
    ];
    return sorter(el, {
      cls: 'ig-needs',
      art: `<svg class="jg-svg ig-factory-art" viewBox="0 0 800 260" role="img" aria-label="کارخانهٔ خاموش با پنج چراغ نیاز">
        <rect width="800" height="260" rx="18" fill="#f1f5f9"/><rect y="220" width="800" height="40" fill="#cbd5e1"/>
        <g class="ig-fac"><path d="M200 220V120l90 50v-50l90 50v-50l90 50V70h40v150Z" fill="#64748b" stroke="#334155" stroke-width="3"/>
          <rect x="520" y="40" width="36" height="180" fill="#475569"/><rect x="580" y="70" width="30" height="150" fill="#475569"/>
          <g class="ig-smoke"><circle cx="538" cy="30" r="14"/><circle cx="552" cy="10" r="10"/><circle cx="595" cy="58" r="12"/><circle cx="606" cy="40" r="9"/></g>
          ${[0, 1, 2, 3].map((i) => `<rect class="ig-win" x="${230 + i * 70}" y="180" width="30" height="24" rx="3"/>`).join('')}</g>
        <g class="ig-lamps">${NEEDS.map((n, i) => `<g class="ig-lamp" data-lamp="${n.id}" transform="translate(170 ${40 + i * 38})"><circle r="11"/><text x="-20" y="5" class="ig-svg-label" text-anchor="start" direction="rtl">${n.label}</text></g>`).join('')}</g>
        <g class="ig-products"><g class="ig-prod" style="--dl:0s"><rect x="660" y="196" width="34" height="22" rx="3" fill="#a78bfa"/></g><g class="ig-prod" style="--dl:.8s"><rect x="660" y="196" width="34" height="22" rx="3" fill="#f472b6"/></g><g class="ig-prod" style="--dl:1.6s"><rect x="660" y="196" width="34" height="22" rx="3" fill="#38bdf8"/></g></g>
        <path d="M640 220h160" stroke="#334155" stroke-width="6"/>
      </svg>`,
      intro: 'کارخانه خاموش است! هر نیاز را بکش و روی کارخانه رها کن (یا کارت را بزن، بعد کارخانه را). 👆',
      bins: [{ id: 'fac', label: 'کارخانه', sub: 'پنج نیاز کارخانه را این‌جا بگذار', icon: 'factory', cls: 'is-fac' }],
      checks: NEEDS.map((n) => n.label),
      checkFor: () => -1,
      items: NEEDS.map((n) => ({ ...n, bin: 'fac' })),
      place: (it, scene, b, ck) => {
        scene.querySelector(`[data-lamp="${it.id}"]`)?.classList.add('is-on');
        ck.set(NEEDS.findIndex((n) => n.id === it.id));
      },
      doneMsg: '<b>کارخانه روشن شد!</b> مواد اولیه + سرمایه + ماشین‌آلات + دانش و فناوری + نیروی کار = تولید کالا 🏭',
      done: (scene) => scene.classList.add('is-on')
    }, hooks);
  }

  /* ════════════ ۶) صنایع مادر و مصرفی ════════════ */
  const SITES = [
    { k: 'steel', at: 'isfahan', dx: -26, dy: -8, name: 'ذوب‌آهن اصفهان', txt: 'اولین کارخانهٔ ذوب‌آهن ایران نزدیک اصفهان ساخته شد. سنگ آهنش از معدن بافق یزد می‌آید.' },
    { k: 'steel', at: 'mobarakeh', name: 'فولاد مبارکه', txt: 'یکی از بزرگ‌ترین کارخانه‌های فولاد ایران، نزدیک اصفهان.', dx: 24, dy: 30 },
    { k: 'steel', at: 'ahvaz', dx: -30, dy: -10, name: 'فولاد اهواز', txt: 'کارخانهٔ تولید فولاد در خوزستان.' },
    { k: 'mach', at: 'arak', name: 'ماشین‌سازی اراک', txt: 'در اراک کمباین و ماشین‌آلات کشاورزی و صنعتی ساخته می‌شود.' },
    { k: 'mach', at: 'tabriz', name: 'ماشین‌سازی تبریز', txt: 'تبریز یکی از مرکزهای مهم ماشین‌سازی ایران است.' },
    { k: 'petro', at: 'bandarimam', dx: 10, dy: 10, name: 'پتروشیمی بندر امام خمینی', txt: 'پتروشیمی از نفت و گاز، رنگ، چسب، کود شیمیایی، پلاستیک و مواد شوینده می‌سازد.' },
    { k: 'petro', at: 'shiraz', name: 'پتروشیمی شیراز', txt: 'یکی از مجتمع‌های پتروشیمی روی نقشهٔ کتاب.' },
    { k: 'petro', at: 'kermanshah', name: 'پتروشیمی کرمانشاه', txt: 'یکی از مجتمع‌های پتروشیمی در غرب ایران.' },
    { k: 'mine', at: 'bafq', name: 'معدن سنگ آهن بافق', txt: 'معدن سنگ آهن بافق در یزد؛ سنگ آهنش با قطار به ذوب‌آهن اصفهان می‌رود.' },
    { k: 'mine', at: 'sarcheshmeh', name: 'معدن مس سرچشمه', txt: 'معدن مس سرچشمهٔ کرمان از بزرگ‌ترین معدن‌های مس دنیاست.' }
  ];
  const KIND = { steel: ['ذوب‌آهن و فولاد', 'steel', '#b91c1c'], mach: ['ماشین‌سازی', 'gear', '#16a34a'], petro: ['پتروشیمی', 'flask', '#7c3aed'], mine: ['معدن', 'mine', '#a16207'] };
  REG.kinds.industry = function (el, mode, hooks) {
    if (mode === 1) {
      return sorter(el, {
        cls: 'ig-ind',
        art: `<svg class="jg-svg ig-conv" viewBox="0 0 800 90" aria-hidden="true"><rect width="800" height="90" rx="14" fill="#e2e8f0"/><rect x="20" y="52" width="760" height="18" rx="9" fill="#334155"/>${Array.from({ length: 16 }, (_, i) => `<circle class="ig-roll" cx="${40 + i * 48}" cy="61" r="6" fill="#94a3b8"/>`).join('')}<g class="ig-conv-boxes">${[0, 1, 2, 3, 4].map((i) => `<rect x="${60 + i * 160}" y="28" width="40" height="24" rx="4" fill="${['#a78bfa', '#f59e0b', '#22c55e', '#f472b6', '#38bdf8'][i]}"/>`).join('')}</g></svg>`,
        intro: 'هر کالا را به انبار درستش بفرست: «صنایع مادر» یا «صنایع مصرفی». 👆',
        bins: [
          { id: 'heavy', label: 'صنایع مادر', sub: 'مواد و دستگاه برای کارخانه‌های دیگر', icon: 'steel', cls: 'is-heavy' },
          { id: 'cons', label: 'صنایع مصرفی', sub: 'کالاهای مورد نیاز روزانهٔ مردم', icon: 'store', cls: 'is-cons' }
        ],
        items: [
          { id: 'st', label: 'فولاد', bin: 'heavy', good: 'steel', why: 'فولاد مادهٔ اولیهٔ کارخانه‌های دیگر است.' },
          { id: 'pt', label: 'پتروشیمی', bin: 'heavy', good: 'petro', why: 'پتروشیمی مواد اولیهٔ رنگ، چسب و پلاستیک را می‌سازد.' },
          { id: 'mc', label: 'ماشین‌سازی (کمباین)', bin: 'heavy', good: 'machine', why: 'ماشین‌آلات برای کارخانه‌ها و کشاورزی ساخته می‌شوند.' },
          { id: 'cp', label: 'فرش', bin: 'cons', good: 'carpet', why: 'فرش کالایی است که مردم مستقیم مصرف می‌کنند.' },
          { id: 'sh', label: 'کفش', bin: 'cons', good: 'shoe', why: 'کفش کالای مصرفی روزانه است.' },
          { id: 'sg', label: 'قند و شکر', bin: 'cons', good: 'sugar', why: 'قند و شکر خوراکی روزانهٔ مردم است.' },
          { id: 'tx', label: 'پارچه‌بافی', bin: 'cons', good: 'fabric', why: 'پارچه برای دوختن لباس مردم است.' }
        ],
        doneMsg: '<b>عالی!</b> صنایع مادر (فولاد، پتروشیمی، ماشین‌سازی) به کارخانه‌های دیگر کمک می‌کنند و صنایع مصرفی (فرش، کفش، قند و شکر، پارچه) نیازهای روزانهٔ مردم را می‌سازند.'
      }, hooks);
    }
    const marks = SITES.map((s, i) => {
      const c = A.CITIES[s.at];
      const [x, y] = P('iran', c[0], c[1]);
      const [, ic, col] = KIND[s.k];
      return `<g class="ig-site" data-site="${i}" tabindex="0" role="button" aria-label="${s.name}" transform="translate(${x + (s.dx || 0)} ${y + (s.dy || 0)})"><circle r="20" fill="${col}" class="ig-site-bg"/><g transform="translate(-14 -14) scale(.58)" class="ig-site-ic">${A.icon(ic).replace('<svg class="ak-icon"', '<svg class="ak-icon" width="48" height="48"')}</g></g>`;
    }).join('');
    el.innerHTML = `<div class="jg-scene ig-mapscene">
      <div class="ig-map-wrap">${A.iranMap({ interactive: true, label: 'نقشهٔ صنایع مادر و معدن‌های ایران؛ روی نشانه‌ها بزن', cities: SITES.map((s) => [s.at, { dx: s.dx || 0, dy: (s.dy || 0) + 36 }]), extra: `<path class="ig-rail" d="${A.line('iran', [[31.6, 55.4], [32.35, 55.5], [32.0, 53.6], [32.65, 51.67]])}"/>${marks}` })}</div>
      <div class="ig-keyrow">${Object.values(KIND).map(([n, ic, col]) => `<span class="ig-key"><span class="ig-key-dot" style="background:${col}"></span>${n}</span>`).join('')}<span class="ig-key"><span class="ig-key-rail"></span>راه‌آهن معدن تا ذوب‌آهن</span></div>
      <div class="jg-say" role="status" aria-live="polite">روی نشانه‌های رنگی نقشه بزن. 👆</div>
    </div>`;
    const scene = el.querySelector('.ig-mapscene');
    const svg = el.querySelector('svg');
    const ck = checks(scene, ['یک ذوب‌آهن یا فولاد', 'یک کارخانهٔ ماشین‌سازی', 'یک پتروشیمی', 'یک معدن'], hooks);
    svg.querySelectorAll('[data-site]').forEach((g) => keyAct(g, () => {
      const s = SITES[Number(g.dataset.site)];
      svg.querySelectorAll('.ig-site').forEach((x) => x.classList.toggle('is-hl', x === g));
      hooks.sound?.('tap');
      say(el, `<span class="ig-ztag" style="--c:${KIND[s.k][2]}">${KIND[s.k][0]}</span> <b>${s.name}</b> — ${s.txt}`);
      ck.set(['steel', 'mach', 'petro', 'mine'].indexOf(s.k));
      if (s.k === 'mine' && s.at === 'bafq') svg.querySelector('.ig-rail')?.classList.add('is-on');
    }));
    return { destroy() {} };
  };

  /* ════════════ ۷) جاده‌ها و بازرگانی ════════════ */
  REG.kinds.roads = function (el, mode, hooks) {
    if (mode === 1) return safetyScene(el, hooks);
    return sorter(el, {
      cls: 'ig-gilan',
      art: `<svg class="jg-svg ig-gilan-art" viewBox="0 0 800 200" role="img" aria-label="جاده‌ای که گیلان را به نواحی دیگر ایران وصل می‌کند">
        <defs><linearGradient id="igGl" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#bbf7d0"/><stop offset="1" stop-color="#fde68a"/></linearGradient></defs>
        <rect width="800" height="200" rx="18" fill="url(#igGl)"/>
        <g transform="translate(110 70)"><text class="ig-svg-big" text-anchor="middle">گیلان</text><g fill="#16a34a">${Array.from({ length: 8 }, (_, i) => `<ellipse cx="${-60 + i * 17}" cy="40" rx="9" ry="6"/>`).join('')}</g><path d="M-70 60h140" stroke="#65a30d" stroke-width="4"/></g>
        <g transform="translate(690 70)"><text class="ig-svg-big" text-anchor="middle">نواحی دیگر ایران</text><g fill="#a16207">${Array.from({ length: 5 }, (_, i) => `<path d="M${-50 + i * 25} 52l8-22 8 22Z"/>`).join('')}</g></g>
        <path d="M200 150H600" stroke="#475569" stroke-width="30" stroke-linecap="round"/><path d="M210 150H590" stroke="#fde047" stroke-width="3" stroke-dasharray="16 12"/>
        <g class="ig-truck ig-truck-out" transform="translate(220 128)">${'<rect x="0" y="0" width="56" height="26" rx="3" fill="#16a34a"/><path d="M56 6h16l10 10v10H56Z" fill="#22c55e"/><circle cx="14" cy="28" r="6" fill="#111827"/><circle cx="66" cy="28" r="6" fill="#111827"/>'}</g>
        <g class="ig-truck ig-truck-in" transform="translate(580 150) scale(-1 1)">${'<rect x="0" y="0" width="56" height="26" rx="3" fill="#f97316"/><path d="M56 6h16l10 10v10H56Z" fill="#fb923c"/><circle cx="14" cy="28" r="6" fill="#111827"/><circle cx="66" cy="28" r="6" fill="#111827"/>'}</g>
      </svg>`,
      intro: 'گیلان چه چیزی دارد و چه چیزی ندارد؟ هر کالا را در کامیون درستش بگذار. 👆',
      bins: [
        { id: 'out', label: 'از گیلان به نواحی دیگر می‌رود', sub: 'کالاهایی که گیلان زیاد دارد', icon: 'truck', cls: 'is-out' },
        { id: 'in', label: 'از نواحی دیگر به گیلان می‌آید', sub: 'کالاهایی که گیلان ندارد', icon: 'truck', cls: 'is-in' }
      ],
      items: [
        { id: 'te', label: 'چای', bin: 'out', good: 'tea', why: 'گیلان چای زیادی دارد و آن را به جاهای دیگر می‌فرستد.' },
        { id: 'ri', label: 'برنج', bin: 'out', good: 'rice', why: 'شالیزارهای گیلان برنج فراوان دارند.' },
        { id: 'ol', label: 'زیتون', bin: 'out', good: 'olive', why: 'زیتون گیلان به نواحی دیگر می‌رود.' },
        { id: 'oi', label: 'نفت', bin: 'in', good: 'oil', why: 'گیلان نفت ندارد و آن را از جاهای دیگر می‌آورد.' },
        { id: 'ca', label: 'خودرو', bin: 'in', good: 'car', why: 'خودرو از کارخانه‌های جاهای دیگر به گیلان می‌آید.' },
        { id: 'da', label: 'خرما', bin: 'in', good: 'date', why: 'خرما در نواحی گرم جنوب به دست می‌آید.' },
        { id: 'pi', label: 'پسته', bin: 'in', good: 'pistachio', why: 'پسته از نواحی دیگر به گیلان می‌آید.' }
      ],
      doneMsg: '<b>آفرین!</b> راه‌ها نواحی کشور را به هم وصل می‌کنند تا هر ناحیه چیزهایی را که دارد بفروشد و آنچه را ندارد بخرد. به این خرید و فروش «بازرگانی» می‌گویند. 🚚',
      done: (scene) => scene.classList.add('is-driving')
    }, hooks);
  };
  function safetyScene(el, hooks) {
    const FIX = [
      { id: 'belt', label: 'بستن کمربند ایمنی', ok: 'کمربندها بسته شد؛ کمربند در تصادف جان مسافران را نجات می‌دهد.' },
      { id: 'phone', label: 'صحبت نکردن با تلفن همراه', ok: 'راننده تلفن را کنار گذاشت؛ حواسش فقط به جاده است.' },
      { id: 'eat', label: 'چیزی نخوردن هنگام رانندگی', ok: 'راننده خوراکی را کنار گذاشت؛ دو دست روی فرمان!' },
      { id: 'speed', label: 'رعایت سرعت مجاز', ok: 'سرعت به اندازهٔ مجاز رسید. سرعت زیاد خطر تصادف را زیاد می‌کند.' }
    ];
    el.innerHTML = `<div class="jg-scene ig-safety">
      <svg class="jg-svg" viewBox="0 0 800 380" role="group" aria-label="خودروی خانواده در جاده؛ کارهای خطرناک را پیدا کن">
        <rect width="800" height="380" fill="#bae6fd"/>
        <g class="ig-scroll ig-hills"><path d="M0 220q100-60 200 0t200 0t200 0t200 0t200 0t200 0V260H0Z" fill="#86efac"/></g>
        <rect y="250" width="800" height="130" fill="#475569"/><g class="ig-scroll ig-lanes"><path d="M0 312H1600" stroke="#fde047" stroke-width="6" stroke-dasharray="40 30"/></g>
        <g class="ig-scroll ig-trees">${Array.from({ length: 12 }, (_, i) => `<g transform="translate(${i * 140 + 30} 236)"><rect x="-4" y="-6" width="8" height="18" fill="#92400e"/><circle cy="-18" r="16" fill="#16a34a"/></g>`).join('')}</g>
        <g class="ig-sign" transform="translate(690 150)"><path d="M0 0v100" stroke="#64748b" stroke-width="6"/><circle r="30" fill="#fff" stroke="#dc2626" stroke-width="7"/><text y="9" text-anchor="middle" class="ig-sign-n">۹۵</text></g>
        <g class="ig-car" transform="translate(150 150)">
          <path d="M10 140V90l60-60h240l70 60v50Z" fill="#2563eb" stroke="#1e3a8a" stroke-width="4"/><path d="M84 42h100v52H34ZM194 42h110l60 52H194Z" fill="#e0f2fe" stroke="#1e3a8a" stroke-width="3"/>
          <circle class="ig-wheel" cx="90" cy="142" r="26" fill="#111827"/><circle class="ig-wheel" cx="320" cy="142" r="26" fill="#111827"/><circle cx="90" cy="142" r="9" fill="#94a3b8"/><circle cx="320" cy="142" r="9" fill="#94a3b8"/>
          <g transform="translate(250 98)">${A.person(0, 0, '#f97316', 2.2)}</g>
          <g transform="translate(130 98)">${A.person(0, 0, '#16a34a', 1.9)}</g>
          <g class="ig-fix" data-fix="belt" tabindex="0" role="button" aria-label="کمربند مسافر"><path class="ig-belt-on" d="M118 80l26 30" stroke="#111827" stroke-width="6"/><circle class="ig-hot" cx="130" cy="88" r="30"/></g>
          <g class="ig-fix" data-fix="phone" tabindex="0" role="button" aria-label="تلفن راننده"><rect class="ig-bad-thing" x="262" y="60" width="12" height="20" rx="3" fill="#111827"/><circle class="ig-hot" cx="268" cy="70" r="24"/></g>
          <g class="ig-fix" data-fix="eat" tabindex="0" role="button" aria-label="خوراکی راننده"><g class="ig-bad-thing"><path d="M226 92l18-6 4 12-18 6Z" fill="#f59e0b"/><circle cx="240" cy="90" r="3" fill="#b45309"/></g><circle class="ig-hot" cx="236" cy="94" r="22"/></g>
        </g>
        <g class="ig-fix" data-fix="speed" tabindex="0" role="button" aria-label="سرعت‌سنج"><g transform="translate(90 70)"><circle r="48" fill="#0f172a" stroke="#94a3b8" stroke-width="4"/><path d="M-36 14a38 38 0 0 1 72 0" stroke="#334155" stroke-width="8" fill="none"/><path class="ig-needle" d="M0 0L30-20" stroke="#ef4444" stroke-width="5" stroke-linecap="round"/><circle r="6" fill="#ef4444"/><text class="ig-speed-n" y="30" text-anchor="middle">۱۴۰</text></g><circle class="ig-hot" cx="90" cy="70" r="54"/></g>
      </svg>
      <div class="jg-say" role="status" aria-live="polite">چهار کار خطرناک در این سفر هست؛ جاهای درخشان را بزن و درستشان کن! 👆</div>
    </div>`;
    const scene = el.querySelector('.ig-safety');
    const svg = el.querySelector('svg');
    const ck = checks(scene, FIX.map((f) => f.label), hooks);
    let n = 0;
    svg.querySelectorAll('[data-fix]').forEach((g) => keyAct(g, () => {
      if (g.classList.contains('is-fixed')) return;
      const k = FIX.findIndex((f) => f.id === g.dataset.fix);
      g.classList.add('is-fixed'); n++;
      if (g.dataset.fix === 'speed') { svg.querySelector('.ig-speed-n').textContent = '۹۰'; scene.classList.add('is-slow'); }
      hooks.sound?.('win'); ck.set(k);
      say(el, n === FIX.length ? '<b>سفر ایمن!</b> خانواده سالم به مقصد رسید. کمربند، بدون تلفن و خوراکی، با سرعت مجاز. 🚗✨' : `<b>درست شد!</b> ${FIX[k].ok}`, n === FIX.length ? 'is-win' : '');
      if (n === FIX.length) confetti(scene);
    }));
    return { destroy() {} };
  }

  /* ════════════ ۸) قطار، کشتی یا هواپیما؟ ════════════ */
  REG.kinds.transport = function (el, mode, hooks) {
    if (mode === 1) {
      return sorter(el, {
        cls: 'ig-port',
        art: `<svg class="jg-svg ig-port-art" viewBox="0 0 800 220" role="img" aria-label="بندر: کشتی کنار اسکله پهلو گرفته و جرثقیل بار را جابه‌جا می‌کند">
          <rect width="800" height="220" rx="18" fill="#e0f2fe"/><rect y="150" width="800" height="70" fill="#0ea5e9"/><g class="ig-waves4"><path d="M0 170q20-8 40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0"/></g>
          <rect x="0" y="120" width="300" height="34" fill="#a8a29e"/><text class="ig-svg-big" x="150" y="112" text-anchor="middle">اسکلهٔ بندر</text>
          <g class="ig-crane"><path d="M250 120V30h10v90M255 34h160" stroke="#f59e0b" stroke-width="8" fill="none"/><path class="ig-cable" d="M400 34v50" stroke="#334155" stroke-width="2"/><rect class="ig-cable" x="388" y="84" width="24" height="16" fill="#ef4444"/></g>
          <g class="ig-ship4"><path d="M330 150h400l-30 40H360Z" fill="#1e40af"/><rect x="620" y="96" width="60" height="54" fill="#f8fafc" stroke="#334155" stroke-width="2"/><rect x="640" y="76" width="16" height="22" fill="#ef4444"/>${[0, 1, 2, 3].map((i) => `<rect class="ig-box" x="${360 + i * 62}" y="122" width="56" height="28" fill="${['#22c55e', '#f97316', '#eab308', '#a855f7'][i]}" stroke="#1e293b"/>`).join('')}</g>
        </svg>`,
        intro: 'کالاهایی که ایران «صادر» می‌کند بار کشتی می‌شوند و کالاهایی که «وارد» می‌کند از کشتی پیاده می‌شوند. 👆',
        bins: [
          { id: 'exp', label: 'صادرات: بار کشتی کن', sub: 'فرستادن کالا به کشورهای دیگر', icon: 'ship', cls: 'is-exp' },
          { id: 'imp', label: 'واردات: از کشتی پیاده کن', sub: 'آوردن کالا از کشورهای دیگر', icon: 'port', cls: 'is-imp' }
        ],
        items: [
          { id: 'oi', label: 'نفت', bin: 'exp', good: 'oil', why: 'ایران نفت صادر می‌کند.' },
          { id: 'ga', label: 'گاز', bin: 'exp', good: 'gas', why: 'گاز از کالاهای صادراتی ایران است.' },
          { id: 'cu', label: 'مس', bin: 'exp', good: 'copper', why: 'مس معدن‌های ایران صادر می‌شود.' },
          { id: 'nu', label: 'خشکبار', bin: 'exp', good: 'pistachio', why: 'خشکبار مثل پسته صادر می‌شود.' },
          { id: 'pe', label: 'مواد پتروشیمی', bin: 'exp', good: 'petro', why: 'مواد پتروشیمی صادر می‌شوند.' },
          { id: 'ag', label: 'محصولات کشاورزی', bin: 'exp', good: 'agri', why: 'محصولات کشاورزی هم صادر می‌شوند.' },
          { id: 'el', label: 'لوازم برقی', bin: 'imp', good: 'electric', why: 'لوازم برقی وارد می‌شوند.' },
          { id: 'pa', label: 'کاغذ', bin: 'imp', good: 'paper', why: 'کاغذ از کالاهای وارداتی است.' },
          { id: 'ma', label: 'ماشین‌آلات', bin: 'imp', good: 'machine', why: 'بعضی ماشین‌آلات وارد می‌شوند.' },
          { id: 'me', label: 'دارو', bin: 'imp', good: 'medicine', why: 'بعضی داروها وارد می‌شوند.' }
        ],
        doneMsg: '<b>بارگیری تمام شد!</b> کشتی بارهای سنگین را ارزان ولی آهسته جابه‌جا می‌کند. بندر جایی است که کشتی‌ها بار و مسافر را پیاده و سوار می‌کنند. ⚓',
        done: (scene) => scene.classList.add('is-sail')
      }, hooks);
    }
    const CARGO = [
      { t: 'سنگ آهن معدن بافق به ذوب‌آهن اصفهان', g: 'steel', v: 'train', why: 'بار سنگین و زیاد در خشکی: قطار ارزان‌تر است. سنگ آهن بافق و چادرملو با قطار به اصفهان می‌رود.' },
      { t: 'نفت برای کشوری آن سوی اقیانوس', g: 'oil', v: 'ship', why: 'بار بسیار سنگین به کشورهای دیگر از راه دریا: کشتی ارزان‌ترین است.' },
      { t: 'داروی فوری برای بیمار در شهری دور', g: 'medicine', v: 'plane', why: 'بار سبک و فوری: هواپیما سریع‌ترین است، هرچند گران‌تر است.' },
      { t: 'مسافری که باید زود به مشهد برسد', g: 'job', v: 'plane', why: 'هواپیما سریع است و برای مسافرانی که عجله دارند مناسب است.' },
      { t: 'ماشین‌آلات سنگین از کشوری دیگر', g: 'machine', v: 'ship', why: 'کالاهای سنگین وارداتی معمولاً با کشتی می‌آیند.' },
      { t: 'بار زیاد گندم بین دو شهر', g: 'agri', v: 'train', why: 'حمل بار زیاد با قطار در خشکی ارزان‌تر است.' }
    ];
    const V = { train: ['قطار', 'train'], ship: ['کشتی', 'ship'], plane: ['هواپیما', 'plane'] };
    let at = 0;
    const done = { train: 0, ship: 0, plane: 0 };
    el.innerHTML = `<div class="jg-scene ig-cargo">
      <svg class="jg-svg ig-cargo-art" viewBox="0 0 800 200" role="img" aria-label="ریل قطار، دریا و آسمان">
        <rect width="800" height="200" rx="18" fill="#e0f2fe"/><rect y="120" width="800" height="80" fill="#86efac"/><path d="M0 150h800" stroke="#78350f" stroke-width="6"/><path d="M0 162h800" stroke="#78350f" stroke-width="6"/>${Array.from({ length: 27 }, (_, i) => `<rect x="${i * 30}" y="146" width="8" height="20" fill="#a16207"/>`).join('')}
        <path d="M0 176q30-8 60 0t60 0t60 0t60 0t60 0t60 0t60 0t60 0t60 0t60 0t60 0t60 0t60 0t60 0V200H0Z" fill="#0ea5e9"/>
        <g class="ig-veh ig-veh-train" transform="translate(30 116)"><rect width="70" height="30" rx="6" fill="#2563eb"/><rect x="76" width="60" height="30" rx="4" fill="#64748b"/><rect x="142" width="60" height="30" rx="4" fill="#64748b"/><circle cx="16" cy="32" r="6" fill="#111827"/><circle cx="56" cy="32" r="6" fill="#111827"/></g>
        <g class="ig-veh ig-veh-ship" transform="translate(420 150)"><path d="M0 20h160l-20 24H20Z" fill="#1e40af"/><rect x="20" y="0" width="30" height="20" fill="#ef4444"/><rect x="54" y="0" width="30" height="20" fill="#22c55e"/><rect x="110" y="-14" width="24" height="34" fill="#fff" stroke="#334155"/></g>
        <g class="ig-veh ig-veh-plane" transform="translate(560 40)"><path d="M0 16l40-4 24-14h10l-10 14 30-2 10-12h8l-6 18 6 18h-8l-10-12-30-2 10 14h-10L40 20 0 16Z" fill="#64748b"/></g>
      </svg>
      <div class="ig-cargo-card" aria-live="polite"></div>
      <div class="ig-veh-btns" role="group" aria-label="انتخاب وسیله">${Object.entries(V).map(([k, [n, ic]]) => `<button type="button" class="ig-veh-btn" data-v="${k}"><span class="ig-chip-ic">${A.icon(ic)}</span>${n}</button>`).join('')}</div>
      <div class="jg-say" role="status" aria-live="polite">برای هر بار، بهترین وسیله را انتخاب کن. 👆</div>
    </div>`;
    const scene = el.querySelector('.ig-cargo');
    const ck = checks(scene, ['قطار: بار سنگین در خشکی (۲ بار)', 'کشتی: بار بسیار سنگین از راه دریا (۲ بار)', 'هواپیما: بار فوری و سبک (۲ بار)'], hooks);
    const card = () => {
      const c = CARGO[at];
      el.querySelector('.ig-cargo-card').innerHTML = c ? `<span class="ig-chip-ic">${A.good(c.g)}</span><div><small>بار ${fa(at + 1)} از ${fa(CARGO.length)}</small><b>${c.t}</b></div>` : '<b>همهٔ بارها رسیدند! 🎉</b>';
    };
    card();
    el.querySelectorAll('[data-v]').forEach((b) => b.addEventListener('click', () => {
      const c = CARGO[at]; if (!c) return;
      if (b.dataset.v !== c.v) { hooks.sound?.('err'); b.classList.add('jg-shake'); setTimeout(() => b.classList.remove('jg-shake'), 500); say(el, `«${V[b.dataset.v][0]}» برای این بار مناسب نیست. ${b.dataset.v === 'plane' ? 'هواپیما گران است و برای بار خیلی سنگین مناسب نیست.' : b.dataset.v === 'ship' ? 'کشتی آهسته است و فقط از راه دریا می‌رود.' : 'قطار فقط در خشکی و روی ریل حرکت می‌کند.'}`, 'is-bad'); return; }
      const veh = scene.querySelector('.ig-veh-' + c.v);
      veh.classList.remove('is-go'); veh.getBoundingClientRect(); veh.classList.add('is-go');
      hooks.sound?.('win');
      done[c.v]++;
      if (done[c.v] === 2) ck.set(['train', 'ship', 'plane'].indexOf(c.v));
      say(el, `<b>درست!</b> ${c.why}`, at === CARGO.length - 1 ? 'is-win' : '');
      at++; card();
      if (at === CARGO.length) confetti(scene);
    }));
    return { destroy() {} };
  };

  /* ════════════ ۹) کشور ما چگونه اداره می‌شود؟ ════════════ */
  REG.kinds.govern = function (el, mode, hooks) {
    if (mode === 1) {
      return sorter(el, {
        cls: 'ig-tree',
        art: `<div class="ig-tree-top" aria-hidden="true"><span class="ig-tree-box is-leader">${A.icon('leader')}رهبری</span><svg viewBox="0 0 600 40" class="ig-tree-lines"><path d="M300 0v14M100 14h400M100 14v26M300 14v26M500 14v26" stroke="currentColor" stroke-width="4" fill="none"/></svg></div>`,
        intro: 'نمودار صفحهٔ ۵۳ کتاب را کامل کن: هر کارت را زیر قوهٔ درستش بگذار. 👆',
        bins: [
          { id: 'leg', label: 'قوهٔ مقننه', sub: 'قانون‌گذاری', icon: 'scroll', cls: 'is-leg' },
          { id: 'exe', label: 'قوهٔ مجریه', sub: 'اجرای قانون‌ها', icon: 'govern', cls: 'is-exe' },
          { id: 'jud', label: 'قوهٔ قضائیه', sub: 'رسیدگی به شکایت‌ها و اختلاف‌ها', icon: 'judge', cls: 'is-jud' }
        ],
        items: [
          { id: 'mj', label: 'مجلس شورای اسلامی', bin: 'leg', good: 'majlis', why: 'نمایندگان مجلس قانون می‌گذارند و هر ۴ سال یک بار با رأی مردم انتخاب می‌شوند.' },
          { id: 'sn', label: 'شورای نگهبان', bin: 'leg', good: 'council', why: 'شورای نگهبان هم در قوهٔ مقننه است.' },
          { id: 'pr', label: 'رئیس‌جمهور', bin: 'exe', good: 'president', why: 'رئیس‌جمهور هر ۴ سال یک بار با رأی مردم انتخاب می‌شود و قوهٔ مجریه را اداره می‌کند.' },
          { id: 'vz', label: 'وزیران', bin: 'exe', good: 'ministers', why: 'وزیران همراه رئیس‌جمهور کارهای کشور را اجرا می‌کنند.' },
          { id: 'rq', label: 'رئیس قوهٔ قضائیه', bin: 'jud', good: 'judge', why: 'رئیس قوهٔ قضائیه دادگستری را اداره می‌کند.' },
          { id: 'dg', label: 'دادسراها و دادگاه‌ها', bin: 'jud', good: 'court', why: 'دادگاه‌ها به شکایت‌ها و اختلاف‌های مردم رسیدگی می‌کنند.' }
        ],
        doneMsg: '<b>نمودار کامل شد!</b> مقام رهبری بر هر سه قوه نظارت دارد و آن‌ها را هدایت می‌کند؛ و پایهٔ همه، <b>مردم</b> هستند. 🏛️',
        prep: (scene) => scene.querySelector('.ig-bins')?.insertAdjacentHTML('afterend', '<div class="ig-people-base" aria-hidden="true"><span>مردم</span><small>پایهٔ حکومت</small></div>'),
        done: (scene) => scene.querySelector('.ig-people-base')?.classList.add('is-on')
      }, hooks);
    }
    return sorter(el, {
      cls: 'ig-camp',
      art: `<svg class="jg-svg ig-camp-art" viewBox="0 0 800 170" role="img" aria-label="اردوی مدرسه کنار رودخانه با چادرها و اتوبوس">
        <rect width="800" height="170" rx="18" fill="#dcfce7"/><path d="M0 120q200-20 400 0t400 0V170H0Z" fill="#86efac"/><path d="M0 150q120-14 240 0t240 0t320 0V170H0Z" fill="#38bdf8" opacity=".8"/>
        ${[[120, 100, '#f97316'], [210, 104, '#0ea5e9'], [300, 98, '#a855f7']].map(([x, y, c]) => `<path d="M${x - 40} ${y + 20}L${x} ${y - 36}L${x + 40} ${y + 20}Z" fill="${c}" stroke="#334155" stroke-width="2"/><path d="M${x} ${y - 36}V${y + 20}" stroke="#334155" stroke-width="2"/>`).join('')}
        <g transform="translate(470 58)"><rect width="190" height="62" rx="14" fill="#e0f2fe" stroke="#1e3a8a" stroke-width="3"/>${[0, 1, 2, 3, 4].map((i) => `<rect x="${14 + i * 34}" y="10" width="26" height="22" rx="3" fill="#bae6fd" stroke="#1e3a8a"/>`).join('')}<circle cx="40" cy="64" r="11" fill="#111827"/><circle cx="150" cy="64" r="11" fill="#111827"/></g>
        <g class="ig-kids">${[390, 410, 430, 700, 720].map((x, i) => `<g transform="translate(${x} 128)">${A.person(0, 0, ['#ef4444', '#3b82f6', '#22c55e', '#eab308', '#ec4899'][i], 0.9)}</g>`).join('')}</g>
        <g transform="translate(400 22)"><rect x="-80" y="-16" width="160" height="30" rx="15" fill="#fbcfe8" stroke="#be185d" stroke-width="2"/><text y="5" text-anchor="middle" class="ig-svg-label">مدیر مدرسه</text></g>
      </svg>`,
      intro: 'هر کار اردو را به گروهی بسپار که مسئول آن است (مثل نمودار صفحهٔ ۵۲ کتاب). 👆',
      bins: [
        { id: 'law', label: 'نوشتن قوانین و مقررات اردو', sub: 'مدیر، معاونان و دانش‌آموزان', icon: 'rules', cls: 'is-leg' },
        { id: 'run', label: 'امور اجرایی اردو', sub: 'آقای احمدی و نمایندهٔ دانش‌آموزان', icon: 'food', cls: 'is-exe' },
        { id: 'jus', label: 'رسیدگی به اختلافات و حفظ ایمنی', sub: 'آقای علوی و آقای ناصری', icon: 'safety', cls: 'is-jud' }
      ],
      items: [
        { id: 'cl', label: 'تعیین ساعت خواب و بیداری', bin: 'law', good: 'clock', why: 'این یکی از مقررات اردوست که مدیر با همفکری بچه‌ها نوشت.' },
        { id: 'sy', label: 'دور نشدن از گروه بدون اجازه', bin: 'law', good: 'stay', why: 'این هم یک قانون اردوست.' },
        { id: 'fd', label: 'تهیه و توزیع غذا', bin: 'run', good: 'food', why: 'آقای احمدی مسئول تهیه و توزیع غذا بود؛ این یک کار اجرایی است.' },
        { id: 'ls', label: 'حضور و غیاب بچه‌ها', bin: 'run', good: 'list', why: 'حضور و غیاب کاری اجرایی است که به دانش‌آموزان سپرده شد.' },
        { id: 'tr', label: 'جمع کردن و تفکیک زباله', bin: 'run', good: 'trash', why: 'این هم مسئولیتی اجرایی بود.' },
        { id: 'dp', label: 'رسیدگی به اختلاف دو دانش‌آموز', bin: 'jus', good: 'dispute', why: 'اگر بین بچه‌ها اختلافی پیش می‌آمد، به آقای علوی مراجعه می‌کردند.' },
        { id: 'sf', label: 'مراقبت از بچه‌ها هنگام گردش', bin: 'jus', good: 'safety', why: 'آقای ناصری مسئول ایمنی بود تا کسی آسیب نبیند.' }
      ],
      doneMsg: '<b>اردو عالی برگزار شد!</b> یک کشور هم همین‌طور اداره می‌شود: گروهی قانون می‌نویسد، گروهی اجرا می‌کند و گروهی به اختلاف‌ها رسیدگی می‌کند. به افرادی که ادارهٔ کشور را بر عهده دارند «حکومت» می‌گوییم.'
    }, hooks);
  };

  /* ════════════ ۱۰) هفت همسایهٔ ایران ════════════ */
  REG.kinds.neighbors = function (el, mode, hooks) {
    const NB = root.IranGardData.neighbors;
    const GROUPS = [['شمال', 'سه همسایهٔ شمالی'], ['غرب', 'دو همسایهٔ غربی'], ['شرق', 'دو همسایهٔ شرقی']];
    const groupDone = (side, set) => NB.filter((n) => n.side === side).every((n) => set.has(n.id));
    if (mode === 1) {
      const found = new Set();
      const s = sorter(el, {
        cls: 'ig-nbdrop',
        art: `<div class="ig-map-wrap">${A.regionMap({ interactive: true, label: 'نقشهٔ ایران و همسایگان؛ نام هر کشور را روی جایش رها کن' })}</div>`,
        intro: 'نام هر همسایه را بکش و روی کشورش در نقشه رها کن (یا اول نام را بزن، بعد کشور را). 👆',
        bins: [],
        checks: GROUPS.map((g) => g[1]),
        checkFor: () => -1,
        items: NB.map((n) => ({ id: n.id, label: n.name, bin: n.id, why: `${n.name} در ${n.side} ایران است.` })),
        binName: (b) => (NB.find((n) => n.id === b)?.name || 'کشور دیگری'),
        wrong: (it, b) => (NB.find((n) => n.id === b) ? `این‌جا «${NB.find((n) => n.id === b).name}» است، نه ${esc(it.label)}. دوباره نگاه کن!` : `این کشور همسایهٔ خشکی ایران نیست. ${esc(it.label)} را جای دیگری پیدا کن.`),
        prep: (scene) => {
          scene.querySelectorAll('.ig-land').forEach((p) => p.setAttribute('data-bin', p.dataset.land));
        },
        place: (it, scene, b, ck) => {
          const svg = scene.querySelector('svg');
          const p = svg.querySelector(`[data-land="${it.id}"]`);
          p.classList.add('is-on'); p.style.setProperty('--nb', A.NB_COLORS[it.id]);
          svg.querySelector('.ig-nb-labels').insertAdjacentHTML('beforeend', A.nbLabel(it.id, it.label, 'jg-pop'));
          found.add(it.id);
          p.removeAttribute('data-bin');
          GROUPS.forEach(([side], gi) => { if (groupDone(side, found)) ck.set(gi); });
        },
        doneMsg: '<b>آفرین سفیر کوچک!</b> هر هفت همسایهٔ خشکی ایران را روی نقشه پیدا کردی. ایران از همهٔ همسایه‌هایش پهناورتر است. 🤝'
      }, hooks);
      return s;
    }
    el.innerHTML = `<div class="jg-scene ig-mapscene">
      <div class="ig-map-wrap">${A.regionMap({ interactive: true, label: 'نقشهٔ ایران و همسایگان؛ روی هر همسایه بزن' })}</div>
      <div class="ig-nbcard" aria-live="polite"><p>روی یکی از کشورهای دور ایران بزن. 👆</p></div>
      <div class="jg-say" role="status" aria-live="polite">ایران از راه خشکی با ۷ کشور همسایه است. همه را پیدا کن!</div>
    </div>`;
    const scene = el.querySelector('.ig-mapscene');
    const svg = el.querySelector('svg');
    const ck = checks(scene, GROUPS.map((g) => g[1]), hooks);
    const seen = new Set();
    svg.querySelectorAll('[data-nb]').forEach((p) => keyAct(p, () => {
      const n = NB.find((x) => x.id === p.dataset.nb);
      p.classList.add('is-on'); p.style.setProperty('--nb', A.NB_COLORS[n.id]);
      svg.querySelectorAll('[data-nb]').forEach((q) => q.classList.toggle('is-hl', q === p));
      if (!seen.has(n.id)) svg.querySelector('.ig-nb-labels').insertAdjacentHTML('beforeend', A.nbLabel(n.id, n.name, 'jg-pop'));
      seen.add(n.id);
      hooks.sound?.('tap');
      el.querySelector('.ig-nbcard').innerHTML = `<h4 style="--c:${A.NB_COLORS[n.id]}">${n.name}</h4>
        <dl><div><dt>پایتخت</dt><dd>${n.capital}</dd></div><div><dt>مساحت</dt><dd>${n.area} کیلومتر مربع</dd></div><div><dt>جمعیت</dt><dd>${n.pop} میلیون نفر</dd></div><div><dt>جای آن</dt><dd>${n.side} ایران</dd></div></dl>
        <p>${n.caspian ? 'مثل ایران به دریای خزر راه دارد. ' : ''}${n.oman ? 'مثل ایران به دریای عمان راه دارد. ' : ''}${n.smallest ? 'کم‌وسعت‌ترین همسایهٔ ایران است. ' : ''}${n.mostPop ? 'پرجمعیت‌ترین همسایهٔ ایران است. ' : ''}</p><small>جدول «برای مطالعه» صفحهٔ ۶۶ کتاب</small>`;
      say(el, `<b>${n.name}</b> همسایهٔ ${n.side} ایران است. ${fa(seen.size)} از ۷ همسایه را دیدی.`);
      GROUPS.forEach(([side], gi) => { if (groupDone(side, seen)) ck.set(gi); });
    }));
    return { destroy() {} };
  };

  void R2; void reduce; void fireworks;
})(window);
