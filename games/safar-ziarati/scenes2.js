/* سفر زیارتی — صحنه‌های زندهٔ درس‌های ۱۶ و ۱۷
   نقشهٔ عراق (دجله و فرات، شهرهای مقدس)، زندگی و سفرهٔ عراقی، نجف و خلفا و زنجیرهٔ صفین (کاربرگهٔ ۱۶)، کربلا با محور زمان (کاربرگهٔ ۱۴) و شخصیت‌ها (کاربرگهٔ ۱۵) */
(function (root) {
  'use strict';

  const A = root.SafarArt;
  const D = root.SafarData;
  const REG = root.SafarScenes;
  const { checks, say, fireworks, keyAct, sorter, orderer, matcher, shuffle } = REG.helpers;
  const { fa, esc, P } = A;

  /* سرصفحهٔ کوچک تصویری برای صحنه‌های کارتی */
  const banner = (inner, label) => `<svg class="sz-svg sz-banner" viewBox="0 0 800 150" role="img" aria-label="${esc(label)}">${inner}</svg>`;

  /* ════════════ ایستگاه ۶: نقشهٔ عراق ════════════ */
  REG.kinds.iraq = function (el, mode, hooks) {
    if (mode === 1) return citiesScene(el, hooks);
    const TASKS = [
      { id: 'tigris', ask: 'رود <b>دجله</b> را پیدا کن؛ از کنار موصل، سامرا و بغداد می‌گذرد.', ok: '<b>دجله!</b> از ترکیه می‌آید و از موصل، سامرا و بغداد می‌گذرد.' },
      { id: 'euphrates', ask: 'حالا رود <b>فرات</b> را پیدا کن؛ از سوریه وارد عراق می‌شود.', ok: '<b>فرات!</b> از ترکیه و سوریه می‌آید. جلگهٔ پهناور عراق از آبرفت همین دو رود درست شده است.' },
      { id: 'arvand', ask: 'دجله و فرات کجا به هم می‌پیوندند؟ رودی را که به <b>خلیج فارس</b> می‌ریزد پیدا کن.', ok: '<b>اروندرود!</b> از پیوستن دجله و فرات ساخته می‌شود؛ رود کارون هم از ایران به آن می‌ریزد و بعد به خلیج فارس می‌رود.' },
      { id: 'hills', ask: 'آخرین کار: قسمت <b>کوهستانی</b> عراق کجاست؟ رویش بزن.', ok: '<b>شمال شرقی عراق!</b> فقط همین قسمت کوچک کوهستانی است؛ بقیهٔ خاک عراق جلگهٔ پست است.' }
    ];
    let t = 0;
    const found = new Set();
    el.innerHTML = `<div class="jg-scene sz-mapscene sz-iraqscene">
      <div class="sz-map-wrap" id="szIq"></div>
      <div class="jg-say" role="status" aria-live="polite">${TASKS[0].ask}</div>
    </div>`;
    const scene = el.querySelector('.sz-iraqscene');
    const ck = checks(scene, ['رود دجله', 'رود فرات', 'اروندرود', 'کوهستان شمال'], hooks);
    const draw = () => {
      el.querySelector('#szIq').innerHTML = iraqLive();
      el.querySelectorAll('[data-river]').forEach((g) => keyAct(g, () => tap(g.dataset.river, g)));
      el.querySelectorAll('[data-hills]').forEach((g) => keyAct(g, () => tap('hills', g)));
    };
    function iraqLive() {
      const svg = A.iraqMap({ label: 'نقشهٔ عراق؛ رودها و کوهستان را پیدا کن', interactive: true, hills: found.has('hills') ? 'hl' : true, rivers: ['tigris', 'euphrates', 'arvand', 'karun'], riverLabels: true, cities: ['baghdad', 'samarra', 'mosul', 'basra'], labels: ['turkey', 'syria', 'jordan', 'saudi', 'kuwait', 'iran'], cls: found.has('euphrates') ? 'is-alluvium' : '' });
      return svg;
    }
    function tap(id, g) {
      if (t >= TASKS.length) return;
      if (found.has(id)) { say(el, `این را قبلاً پیدا کردی ✓ ${TASKS[t].ask}`); return; }
      if (id === 'karun') { hooks.sound?.('err'); say(el, 'این <b>کارون</b> است که از ایران می‌آید و به اروندرود می‌ریزد. ' + TASKS[t].ask, 'is-bad'); return; }
      if (id === TASKS[t].id) {
        found.add(id); ck.set(t); hooks.sound?.('win');
        const msg = TASKS[t].ok;
        t++;
        draw();
        el.querySelector(id === 'hills' ? '[data-hills]' : `[data-river="${id}"]`)?.classList.add('is-on');
        el.querySelectorAll('[data-rlabel]').forEach((x) => x.classList.toggle('is-on', found.has(x.dataset.rlabel)));
        say(el, msg + (t < TASKS.length ? '<br>' + TASKS[t].ask : ''), t < TASKS.length ? '' : 'is-win');
      } else {
        hooks.sound?.('err'); g?.classList.add('jg-shake'); setTimeout(() => g?.classList.remove('jg-shake'), 500);
        const name = id === 'hills' ? 'کوهستان شمال' : A.RIVERS[id]?.name;
        say(el, `این «${name}» است. ${TASKS[t].ask}`, 'is-bad');
      }
    }
    draw();
    el.querySelectorAll('[data-rlabel]').forEach((x) => x.classList.remove('is-on'));
    return { destroy() {} };
  };

  function citiesScene(el, hooks) {
    const ASK = [
      ['karbala', 'کربلا', 0], ['najaf', 'نجف', 0], ['kazimayn', 'کاظمین', 0], ['samarra', 'سامرا', 0],
      ['baghdad', 'بغداد، پایتخت عراق', 1], ['mosul', 'موصل (نفت)', 2], ['kirkuk', 'کرکوک (نفت)', 2]
    ];
    const IDS = ['karbala', 'najaf', 'kazimayn', 'samarra', 'baghdad', 'mosul', 'kirkuk', 'basra', 'erbil'];
    const found = new Set();
    let t = 0;
    const left = [4, 1, 2];
    el.innerHTML = `<div class="jg-scene sz-mapscene sz-cities">
      <div class="sz-map-wrap" id="szCt"></div>
      <div class="sz-legend" aria-hidden="true"><span><i class="sz-lg-holy"></i>شهر مقدس</span><span><i class="sz-lg-cap"></i>پایتخت</span><span>${'<svg viewBox="-10 -16 20 28" width="14" height="20"><path d="M-7 10L0 -12 7 10M-4.5 2h9" stroke="#1f2937" stroke-width="2.4" fill="none"/></svg>'}چاه نفت</span></div>
      <div class="jg-say" role="status" aria-live="polite">روی نقشهٔ کتاب، شهرهای مقدس نقطهٔ قرمز دارند. <b>کربلا</b> را پیدا کن! (همسایهٔ نجف است، کمی بالاتر)</div>
    </div>`;
    const scene = el.querySelector('.sz-cities');
    const ck = checks(scene, ['چهار شهر مقدس', 'پایتخت', 'شهرهای نفتی شمال'], hooks);
    const HINT = { karbala: 'کربلا کمی بالاتر از نجف است.', najaf: 'نجف پایین‌ترین شهر مقدس روی نقشه است.', kazimayn: 'کاظمین چسبیده به بغداد است، کمی بالاتر.', samarra: 'سامرا بالای بغداد، کنار رود دجله است.', baghdad: 'پایتخت با علامت مربع نشان داده شده است.', mosul: 'موصل بالاترین شهر بزرگ، کنار دجله است.', kirkuk: 'کرکوک پایین‌تر از اربیل و نزدیک کوهستان است.' };
    function draw() {
      el.querySelector('#szCt').innerHTML = A.iraqMap({ label: 'نقشهٔ عراق؛ شهرها را پیدا کن', interactive: true, rivers: true, oil: true, hills: true, labels: ['turkey', 'syria', 'jordan', 'saudi', 'kuwait', 'iran'],
        cities: IDS.map((id) => [id, { interactive: true, noLabel: !found.has(id), aria: found.has(id) ? A.CITIES[id].name : 'یک شهر روی نقشه', cls: found.has(id) ? 'is-found' : '' }]) });
      el.querySelectorAll('[data-city]').forEach((g) => keyAct(g, () => tap(g.dataset.city, g)));
    }
    function tap(id, g) {
      if (t >= ASK.length) return;
      const [want, name, grp] = ASK[t];
      if (id === want) {
        found.add(id); hooks.sound?.('win');
        if (--left[grp] === 0) ck.set(grp);
        t++;
        draw();
        const svg = el.querySelector('svg');
        const c = A.CITIES[id]; const [x, y] = P('iraq', ...(c.show || [c.lat, c.lon]));
        fireworks(svg, x, y, 12);
        say(el, `<b>${name}!</b> ${t < ASK.length ? `حالا <b>${ASK[t][1]}</b> را پیدا کن. <small>${HINT[ASK[t][0]]}</small>` : 'همه را پیدا کردی: کاظمین، سامرا، کربلا و نجف شهرهای مقدس‌اند؛ بغداد پایتخت است و موصل و کرکوک چاه نفت دارند. 🗺️'}`, t < ASK.length ? '' : 'is-win');
        el.querySelector(`[data-city="${ASK[t]?.[0]}"]`)?.focus?.();
      } else {
        hooks.sound?.('err'); g.classList.add('jg-shake'); setTimeout(() => g.classList.remove('jg-shake'), 500);
        say(el, `این «${A.CITIES[id].name}» است. ${HINT[want]}`, 'is-bad');
        if (!found.has(id)) { g.classList.add('is-peek'); g.querySelector('text') || g.insertAdjacentHTML('beforeend', `<text y="-12" text-anchor="middle">${esc(A.CITIES[id].name)}</text>`); }
      }
    }
    draw();
    return { destroy() {} };
  }

  /* ════════════ ایستگاه ۷: آب‌وهوا و زندگی در عراق ════════════ */
  REG.kinds.iraqlife = function (el, mode, hooks) {
    if (mode === 1) {
      return sorter(el, {
        cls: 'sz-kitchen',
        art: banner(`<rect width="800" height="150" rx="16" fill="#fff7ed"/><rect x="0" y="110" width="800" height="40" fill="#fed7aa"/>
          <g transform="translate(220 92)"><ellipse rx="110" ry="22" fill="#fff" stroke="#d6d3d1" stroke-width="3"/><path d="M-80 -4q80-50 160 0Z" fill="#fef3c7" stroke="#e7e5e4"/><g fill="#b91c1c"><circle cx="-20" cy="-18" r="9"/><circle cx="16" cy="-20" r="8"/></g></g>
          <g transform="translate(580 92)"><ellipse rx="100" ry="20" fill="#fff" stroke="#d6d3d1" stroke-width="3"/>${[-50, -20, 10, 40].map((x) => `<rect x="${x}" y="-30" width="26" height="22" rx="5" fill="#d97706"/><g fill="#fde68a"><circle cx="${x + 8}" cy="-24" r="1.6"/><circle cx="${x + 17}" cy="-18" r="1.6"/></g>`).join('')}</g>
          <text x="220" y="34" text-anchor="middle" class="sz-svg-label">المطبّک</text><text x="580" y="34" text-anchor="middle" class="sz-svg-label">شیرینی عراقی</text>`, 'آشپزخانهٔ عراقی: دو غذا روی میز'),
        intro: 'مواد هر غذا را در ظرف خودش بریز: «المطبّک» یا «شیرینی عراقی». کارت را بزن، بعد ظرف را بزن. 🍽️',
        bins: [
          { id: 'mot', label: 'المطبّک', sub: 'غذای عراقی', icon: 'rice', check: 'مواد المطبّک' },
          { id: 'sweet', label: 'شیرینی عراقی', sub: 'شیرینی محلی', icon: 'date', check: 'مواد شیرینی عراقی' }
        ],
        items: [
          { label: 'گوشت', bin: 'mot', good: 'meat', why: 'المطبّک از گوشت و برنج درست می‌شود.' },
          { label: 'برنج', bin: 'mot', good: 'rice', why: 'المطبّک = گوشت + برنج.' },
          { label: 'آرد', bin: 'sweet', good: 'flour', why: 'شیرینی عراقی با آرد درست می‌شود.' },
          { label: 'روغن', bin: 'sweet', good: 'oilc', why: 'روغن هم در شیرینی عراقی هست.' },
          { label: 'شکر', bin: 'sweet', good: 'sugar', why: 'شکر، شیرینی را شیرین می‌کند!' },
          { label: 'خرما', bin: 'sweet', good: 'date', why: 'خرما محصول مهم عراق است و در شیرینی‌اش هم هست.' },
          { label: 'کنجد', bin: 'sweet', good: 'sesame', why: 'کنجد روی شیرینی عراقی می‌نشیند.' }
        ],
        doneMsg: '<b>نوش جان!</b> المطبّک از گوشت و برنج است و شیرینی عراقی از آرد، روغن، شکر، خرما و کنجد. 🌴'
      }, hooks);
    }
    return sorter(el, {
      cls: 'sz-postcards',
      art: banner(`<rect width="800" height="150" rx="16" fill="#fef3c7"/><circle cx="90" cy="50" r="30" fill="#f59e0b"/>
        <path d="M0 120q200-30 400 0t400-6V150H0Z" fill="#eab308" opacity=".45"/>${A.palm(250, 130, 0.9)}${A.palm(300, 132, 0.7)}${A.palm(720, 128, 0.85)}
        <g transform="translate(480 128)"><path d="M-16 0L0 -70 16 0M-10 -26h20M-13 -12h26" stroke="#1f2937" stroke-width="4" fill="none"/></g>
        <g transform="translate(600 128)" fill="#d6b48c" stroke="#92400e" stroke-width="2"><rect x="-30" y="-46" width="14" height="46"/><rect x="-6" y="-30" width="14" height="30"/><rect x="18" y="-56" width="14" height="56"/></g>
        <g transform="translate(150 40)"><rect x="-22" y="-14" width="44" height="28" rx="8" fill="#fff" stroke="#dc2626" stroke-width="2"/><text y="6" text-anchor="middle" class="sz-svg-label" fill="#b91c1c">۴۰°+</text></g>`, 'کارت‌پستال‌های عراق: خورشید داغ، نخلستان، چاه نفت و آثار باستانی'),
      intro: 'کارت‌پستال‌های عماد را مرتب کن: هر کارت مال کدام دسته است؟ 📮',
      bins: [
        { id: 'land', label: 'سرزمین و آب‌وهوا', icon: 'sun', check: 'سرزمین و آب‌وهوا' },
        { id: 'eco', label: 'اقتصاد و کشاورزی', icon: 'oil', check: 'اقتصاد و کشاورزی' },
        { id: 'ppl', label: 'مردم و تاریخ', icon: 'people', check: 'مردم و تاریخ' }
      ],
      items: [
        { label: 'تابستان، بالاتر از ۴۰ درجه', bin: 'land', why: 'آب‌وهوای عراق بسیار گرم و خشک است.' },
        { label: 'کنار دریا، گرم و مرطوب', bin: 'land', why: 'در نواحی کنار دریا هوا گرم و مرطوب است.' },
        { label: 'جلگهٔ پهناور از آبرفت دجله و فرات', bin: 'land', why: 'بیشتر خاک عراق جلگه‌ای پست است.' },
        { label: 'نفت فراوان', bin: 'eco', why: 'عراق نفت فراوان دارد.' },
        { label: 'درآمد از فروش نفت', bin: 'eco', why: 'بیشتر درآمد عراق از فروش نفت است.' },
        { label: 'خرما و نخلستان‌ها', bin: 'eco', why: 'محصول مهم کشاورزی عراق خرماست.' },
        { label: 'بیشتر مردم مسلمان؛ بیش از نیمی شیعه', bin: 'ppl', why: 'بیشتر مردم عراق مسلمان‌اند و بیش از نیمی از آن‌ها شیعه‌اند.' },
        { label: 'زبان عربی', bin: 'ppl', why: 'مردم عراق به زبان عربی حرف می‌زنند.' },
        { label: 'سومر، اکد و آشور (۴۰۰۰ سال پیش)', bin: 'ppl', why: 'این تمدن‌ها در سرزمین میان دو رود پدید آمدند؛ برای همین عراق آثار باستانی زیادی دارد.' }
      ],
      doneMsg: '<b>همه درست!</b> عراق گرم و خشک است، نفت و خرما دارد، مردمش بیشتر مسلمان و عرب‌زبان‌اند و تاریخی چهار هزار ساله دارد. 🌴'
    }, hooks);
  };

  /* ════════════ ایستگاه ۸: نجف، خلفا و صفین ════════════ */
  REG.kinds.najaf = function (el, mode, hooks) {
    if (mode === 1) {
      const S = D.siffin;
      const MOVE = [2, 4, 6, 8, 9, 10];
      const grp = (n) => (n <= 2 ? 0 : n <= 5 ? 1 : n <= 8 ? 2 : 3);
      return orderer(el, {
        cls: 'sz-siffin', layout: 'col', slotsLabel: 'زنجیرهٔ جنگ صفین',
        art: banner(`<rect width="800" height="150" rx="16" fill="#f1f5f9"/><rect x="0" y="0" width="400" height="150" fill="#dcfce7" opacity=".7"/><rect x="400" y="0" width="400" height="150" fill="#fee2e2" opacity=".7"/>
          ${[90, 140, 190, 240, 290].map((x) => A.person(x, 110, '#16a34a', 1.2)).join('')}${[510, 560, 610, 660, 710].map((x) => A.person(x, 110, '#b91c1c', 1.2)).join('')}
          <path d="M600 104V30" stroke="#78350f" stroke-width="3"/><rect x="586" y="20" width="28" height="20" rx="2" fill="#15803d"/>
          <text x="200" y="36" text-anchor="middle" class="sz-svg-label">سپاه امام علی (ع)</text><text x="680" y="36" text-anchor="middle" class="sz-svg-label">سپاه معاویه</text>`, 'جنگ صفین: سپاه امام علی و سپاه معاویه'),
        intro: 'مثل کاربرگهٔ ۱۶: خانه‌های سبز مال سپاه امام علی (ع) و خانه‌های قرمز مال سپاه معاویه‌اند. کارت‌های جاافتاده را سر جایشان بگذار.',
        slots: S.map((s) => ({ tag: fa(s.n), side: s.side, fixed: MOVE.includes(s.n) ? null : s.text })),
        items: S.filter((s) => MOVE.includes(s.n)).map((s) => ({ label: s.text, slot: s.n - 1, hint: s.side === 'moa' ? 'این کار سپاه معاویه است؛ به خانه‌های قرمز نگاه کن.' : 'این بخش آخر ماجراست؛ بعد از اعلام خلافت معاویه.' })),
        checks: ['نیرنگ قرآن بر سر نیزه', 'انتخاب دو نماینده', 'فریب ابوموسی و خلافت معاویه', 'خوارج و جنگ نهروان'],
        checkFor: (k) => grp(k + 1),
        doneMsg: '<b>زنجیرهٔ صفین کامل شد!</b> نیرنگ عمروعاص پیروزی سپاه امام را گرفت و خوارج پیدا شدند؛ سرانجام یکی از خوارج، امام را در محراب مسجد کوفه زخمی کرد و ایشان در ۲۱ رمضان سال ۴۰ هجری شهید شد.'
      }, hooks);
    }
    const C = D.caliphs;
    return orderer(el, {
      cls: 'sz-caliphs', layout: 'row', slotsLabel: 'ترتیب خلفای راشدین',
      art: banner(`<rect width="800" height="150" rx="16" fill="#ecfeff"/><path d="M0 128h800" stroke="#a5f3fc" stroke-width="40"/>${A.shrine(400, 128, 0.95)}${A.palm(170, 136, 0.7)}${A.palm(640, 136, 0.7)}
        ${[260, 290, 510, 540].map((x, i) => A.person(x, 126, ['#f8fafc', '#e2e8f0', '#1e293b', '#f8fafc'][i], 1.1)).join('')}<text x="400" y="24" text-anchor="middle" class="sz-svg-label">حرم امام علی (ع)، نجف</text>`, 'حرم امام علی در نجف و زائران'),
      intro: 'در غدیر خم، پیامبر علی (ع) را جانشین خود معرفی کرد؛ اما بعد از رحلت پیامبر ماجرا طور دیگری پیش رفت. چهار خلیفهٔ نخست را به ترتیب بچین.',
      slots: C.map((c, k) => ({ tag: `خلیفهٔ ${['اول', 'دوم', 'سوم', 'چهارم'][k]}` })),
      items: C.map((c, k) => ({ label: c.name, slot: k, tip: c.fact, hint: ['اولین خلیفه همان کسی است که بعد از رحلت پیامبر برگزیده شد.', 'در زمان خلیفهٔ دوم، ایران به قلمرو اسلام افزوده شد.', 'خلیفهٔ سوم به دست مخالفانش کشته شد.', 'مردم بعد از کشته شدن عثمان با امام علی بیعت کردند.'][k] })),
      checks: C.map((c) => c.name),
      checkFor: (k) => k,
      wrong: (it, k) => `«${esc(it.label)}» خلیفهٔ ${['اول', 'دوم', 'سوم', 'چهارم'][k]} نبود. ${esc(it.hint)}`,
      doneMsg: '<b>خلفای راشدین:</b> ابوبکر، عمر، عثمان و امام علی (ع). امام علی کوفه را مرکز خلافت کرد، ساده زندگی کرد و دست ستمگران را از بیت‌المال کوتاه کرد. 🕌'
    }, hooks);
  };

  /* ════════════ ایستگاه ۹: کربلا و عاشورا ════════════ */
  REG.kinds.karbala = function (el, mode, hooks) {
    if (mode === 1) {
      const pp = D.people;
      return matcher(el, {
        cls: 'sz-people',
        art: banner(`<rect width="800" height="150" rx="16" fill="#fef2f2"/><path d="M0 130h800" stroke="#fecaca" stroke-width="36"/>${A.shrine(230, 128, 0.85)}${A.shrine(570, 128, 0.85, { color: '#eab308', color2: '#fef3c7' })}
          <path d="M320 128h160" stroke="#78350f" stroke-width="3" stroke-dasharray="6 6"/><text x="400" y="112" text-anchor="middle" class="sz-svg-label">بین‌الحرمین</text>
          <text x="230" y="24" text-anchor="middle" class="sz-svg-label">حرم امام حسین (ع)</text><text x="570" y="24" text-anchor="middle" class="sz-svg-label">حرم حضرت ابوالفضل (ع)</text>`, 'کربلا: حرم امام حسین و حرم حضرت ابوالفضل و بین‌الحرمین'),
        intro: 'مثل کاربرگهٔ ۱۵: هر نام را بزن، بعد جمله‌ای را بزن که دربارهٔ اوست. حواست باشد؛ دو نام اضافه است!',
        names: [...pp.map((p) => ({ label: p.name, key: p.id })), { label: 'امام حسن (ع)', key: null }, { label: 'حضرت فاطمه (س)', key: null }],
        clues: pp.map((p) => ({ key: p.id, text: p.clue })),
        checks: ['شخصیت‌های زمان پیامبر', 'صفین و بنی‌امیه', 'عاشورا'],
        checkFor: (k) => (['amr', 'moavieh'].includes(k) ? 1 : k === 'abolfazl' ? 2 : 0),
        extraMsg: (n) => `«${esc(n.label)}» در این کاربرگه جمله‌ای ندارد؛ این یکی از دو نام اضافه است.`,
        doneMsg: '<b>همه وصل شد!</b> امام حسن (ع) و حضرت فاطمه (س) در این کاربرگه جمله‌ای نداشتند. 🏴'
      }, hooks);
    }
    const T = D.timeline;
    return orderer(el, {
      cls: 'sz-timeline', layout: 'row', slotsLabel: 'محور زمان هجری',
      art: banner(`<rect width="800" height="150" rx="16" fill="#eef2ff"/><path d="M40 100H760" stroke="#4338ca" stroke-width="5" stroke-linecap="round"/>
        ${[0, 10, 20, 30, 40, 50, 60, 70].map((y) => { const x = 760 - 720 * y / 70; return `<path d="M${x} 90v20" stroke="#4338ca" stroke-width="3"/><text x="${x}" y="134" text-anchor="middle" class="sz-svg-label">${fa(y)}</text>`; }).join('')}
        ${T.map((e) => { const x = 760 - 720 * e.year / 70; return `<circle cx="${x}" cy="100" r="9" fill="#f59e0b" stroke="#fff" stroke-width="3"/>`; }).join('')}
        <text x="400" y="44" text-anchor="middle" class="sz-svg-label">سال هجری قمری (از راست به چپ)</text>`, 'محور زمان از سال ۰ تا ۷۰ هجری'),
      intro: 'مثل کاربرگهٔ ۱۴: هر رویداد را در خانهٔ سالش بگذار. سال ۰ یعنی سال هجرت پیامبر.',
      slots: T.map((e) => ({ tag: `سال ${fa(e.year)}` })),
      items: T.map((e, k) => ({ label: e.label, slot: k, hint: { hijrat: 'سال صفر، سال هجرت است.', fath: 'فتح مکه زودتر از رحلت پیامبر بود.', rehlat: 'رحلت پیامبر کمی بعد از فتح مکه بود.', ali: 'امام علی بعد از سه خلیفه به خلافت رسید.', shahadat: 'امام علی در رمضان سال ۴۰ هجری شهید شد.', ashura: 'عاشورا آخرین رویداد این خط است.' }[e.id] })),
      checks: ['زمان پیامبر (هجرت، فتح مکه، رحلت)', 'زمان امام علی (ع)', 'واقعهٔ عاشورا'],
      checkFor: (k) => (k <= 2 ? 0 : k <= 4 ? 1 : 2),
      doneMsg: '<b>محور زمان کامل شد!</b> عاشورا ۶۱ سال بعد از هجرت پیامبر بود و امام علی (ع) ۲۴ سال بعد از رحلت پیامبر (۳۵ − ۱۱) به خلافت رسید. 🏴'
    }, hooks);
  };

  void shuffle;
})(window);
