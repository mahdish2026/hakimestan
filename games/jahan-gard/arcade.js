/* جهان‌گرد کوچک — بازی‌های ایستگاه (آرکید)
   موتور بازی همان موتور عددستان است (۸ مرحله تا صندوق جایزه، ۳ جان، سکه، کمبو و پاداش سرعت)
   و هر ایستگاه سؤال‌های تصویری خودش را هر بار تازه می‌سازد.
   JahanArcade.mount(el, stage, { sound(kind), onAnswer(ok, q), onFinish(result), best, extra() }) ← { destroy() } */
(function (root) {
  'use strict';

  const A = root.JahanArt;
  const fa = A.fa;
  const esc = A.esc;
  const reduce = () => root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  /* گزینه‌ها: پاسخ درست + حداکثر ۳ گزینهٔ غلط، بدون تکرار */
  function ch(correct, wrongs, max = 3) {
    const seen = new Set([String(correct)]);
    const w = [];
    for (const v of wrongs) { const k = String(v); if (v == null || seen.has(k)) continue; seen.add(k); w.push(v); if (w.length >= max) break; }
    const all = shuffle([correct, ...w]);
    return { options: all.map(String), answer: all.indexOf(correct) };
  }
  /* سؤال‌های «دانستنی» : [صورت، درست، [غلط‌ها]، توضیح، تصویر؟] */
  function fact(list, l) {
    const f = pick(list);
    const [prompt, ok, wrong, explain, visual] = typeof f === 'function' ? f(l) : f;
    return { prompt, visual: visual || '', ...ch(ok, shuffle([...wrong])), explain };
  }
  const ORD = ['اول', 'دوم', 'سوم', 'چهارم', 'پنجم', 'ششم', 'هفتم', 'هشتم'];
  const P = A.PLANETS;
  const SEAS = A.SEASONS.map((s) => s.name);
  const REG3 = ['قطبی', 'بیابانی', 'استوایی'];

  const GAMES = {
    solar: {
      title: 'رژهٔ سیاره‌ها',
      rule: 'سیاره‌ها از جلوی خورشید رژه می‌روند! نام و ترتیبشان را درست بگو تا به صندوق جایزه برسی.',
      gen(l) {
        const T = [
          () => { const i = R(0, 7); const near = shuffle(P.filter((_, k) => k !== i).map((p) => p.name)).sort((a, b) => Math.abs(P.findIndex((p) => p.name === a) - i) - Math.abs(P.findIndex((p) => p.name === b) - i)); return { prompt: 'سیارهٔ چشمک‌زن کدام است؟', visual: A.V.solarRow(i), ...ch(P[i].name, near), explain: `این سیارهٔ ${ORD[i]} از خورشید است: ${P[i].name}. ترتیب: عطارد، ناهید، زمین، مریخ، مشتری، زحل، اورانوس، نپتون.` }; },
          () => { const i = R(0, 7); return { prompt: `«${P[i].name}» چندمین سیاره از خورشید است؟`, visual: A.V.solarRow(null), ...ch('سیارهٔ ' + ORD[i], shuffle([i - 1, i + 1, i + 2, i - 2].filter((k) => k >= 0 && k < 8)).map((k) => 'سیارهٔ ' + ORD[k])), explain: `از خورشید بشمار: عطارد (۱)، ناهید (۲)، زمین (۳)، مریخ (۴)، مشتری (۵)، زحل (۶)، اورانوس (۷)، نپتون (۸). پس ${P[i].name} سیارهٔ ${ORD[i]} است.` }; },
          () => { const i = R(1, 6); return { prompt: `کدام سیاره بین «${P[i - 1].name}» و «${P[i + 1].name}» است؟`, visual: A.V.solarRow(null), ...ch(P[i].name, shuffle(P.filter((_, k) => k !== i && k !== i - 1 && k !== i + 1).map((p) => p.name))), explain: `ترتیب درست: … ${P[i - 1].name}، ${P[i].name}، ${P[i + 1].name} …` }; },
          () => fact([
            ['زمین دور چه چیزی می‌گردد؟', 'خورشید', ['ماه', 'مریخ', 'مشتری'], 'زمین و همهٔ سیاره‌ها دور خورشید می‌گردند.'],
            ['خورشید چیست؟', 'یک ستاره', ['یک سیاره', 'یک قمر', 'یک قاره'], 'خورشید یک ستارهٔ بزرگ و درخشان است، نه سیاره.'],
            ['منظومهٔ شمسی چند سیاره دارد؟', '۸ سیاره', ['۷ سیاره', '۹ سیاره', '۱۰ سیاره'], 'هشت سیاره دور خورشید می‌گردند.'],
            ['زمین چندمین سیاره از خورشید است؟', 'سومین', ['اولین', 'دومین', 'چهارمین'], 'عطارد، ناهید، و بعد زمین: سومین سیاره.', A.V.planetOne(2)],
            ['بزرگ‌ترین سیارهٔ منظومهٔ شمسی کدام است؟', 'مشتری', ['زمین', 'زحل', 'نپتون'], 'مشتری غول منظومهٔ شمسی است.', A.V.planetOne(4)],
            ['کدام سیاره حلقه‌های زیبایی دارد؟', 'زحل', ['مریخ', 'عطارد', 'ناهید'], 'زحل با حلقه‌هایش شناخته می‌شود.', A.V.planetOne(5)],
            ['نزدیک‌ترین سیاره به خورشید کدام است؟', 'عطارد', ['ناهید', 'زمین', 'نپتون'], 'عطارد اولین سیاره است.'],
            ['دورترین سیاره از خورشید کدام است؟', 'نپتون', ['اورانوس', 'زحل', 'مشتری'], 'نپتون هشتمین و آخرین سیاره است.'],
            ['به خورشید و سیاره‌هایی که دورش می‌گردند چه می‌گویند؟', 'منظومهٔ شمسی', ['کهکشان راه شیری', 'قاره', 'مدار'], 'خورشید و هشت سیاره با هم «منظومهٔ شمسی» را می‌سازند.']
          ], l)
        ];
        return pick(l < 2 ? [T[0], T[3]] : T)();
      }
    },

    spin: {
      title: 'شب یا روز؟',
      rule: 'زمین می‌چرخد! نگاه کن ایران (نقطهٔ قرمز) رو به خورشید است یا پشت به آن، و سریع جواب بده.',
      gen(l) {
        const T = [
          () => { const day = Math.random() < 0.5; const h = day ? R(8, 16) : pick([20, 21, 22, 23, 0, 1, 2, 3, 4]); return { prompt: 'الان در ایران روز است یا شب؟', visual: A.V.polar(h), ...ch(day ? 'روز' : 'شب', [day ? 'شب' : 'روز']), explain: day ? 'نقطهٔ قرمز در نیمهٔ رو به خورشید است؛ پس روز است.' : 'نقطهٔ قرمز در نیمهٔ پشت به خورشید (تاریک) است؛ پس شب است.' }; },
          () => { const k = R(0, 3); const h = [6, 12, 18, 0][k]; const names = ['طلوع خورشید', 'ظهر', 'غروب خورشید', 'نیمه‌شب']; return { prompt: 'ایران الان در کدام لحظه است؟', visual: A.V.polar(h), ...ch(names[k], names.filter((_, i) => i !== k)), explain: ['ایران تازه از تاریکی وارد نیمهٔ روشن شده: طلوع.', 'ایران درست رو به خورشید است: ظهر.', 'ایران دارد از نیمهٔ روشن وارد تاریکی می‌شود: غروب.', 'ایران درست پشت به خورشید است: نیمه‌شب.'][k] }; },
          () => fact([
            ['هر چرخش کامل زمین به دور خودش چقدر طول می‌کشد؟', '۲۴ ساعت', ['۱۲ ساعت', '۳۶۵ روز', '۷ روز'], 'زمین هر ۲۴ ساعت (یک شبانه‌روز) یک بار دور خودش می‌چرخد.'],
            ['خورشید از کدام طرف طلوع می‌کند؟', 'مشرق', ['مغرب', 'شمال', 'جنوب'], 'خورشید از مشرق طلوع می‌کند و در مغرب غروب می‌کند.'],
            ['خورشید در کدام طرف غروب می‌کند؟', 'مغرب', ['مشرق', 'شمال', 'جنوب'], 'غروب خورشید در مغرب است.'],
            ['شب و روز به خاطر کدام حرکت زمین است؟', 'حرکت چرخشی (به دور خود)', ['حرکت انتقالی (به دور خورشید)', 'گردش ماه به دور زمین', 'گردش خورشید به دور زمین'], 'زمین دور خودش می‌چرخد؛ هر جا رو به خورشید باشد روز است.'],
            ['وقتی خورشید درست بالای سر ماست، چه وقتی است؟', 'ظهر', ['صبح زود', 'غروب', 'نیمه‌شب'], 'خورشید بالای سر = ظهر.'],
            ['همیشه چه مقدار از کرهٔ زمین روز است؟', 'نیمی از آن', ['همهٔ آن', 'یک‌چهارم آن', 'هیچ‌جای آن'], 'خورشید همیشه نیمی از زمین را روشن می‌کند.'],
            ['آیا واقعاً خورشید دور زمین می‌چرخد؟', 'نه؛ زمین دور خودش می‌چرخد', ['بله؛ هر روز یک دور', 'بله؛ فقط روزها', 'نه؛ خورشید ساکن است و زمین هم'], 'ما خیال می‌کنیم خورشید حرکت می‌کند، ولی زمین است که می‌چرخد.']
          ], l)
        ];
        return pick(l < 2 ? [T[0], T[0], T[2]] : T)();
      }
    },

    orbit: {
      title: 'فصل‌گرد',
      rule: 'همراه زمین دور خورشید سفر کن! فصل‌ها، ماه‌ها و سال‌ها را درست بگو.',
      gen(l) {
        const T = [
          () => { const m = R(0, 11); const s = Math.floor(m / 3); return { prompt: `ماه «${A.MONTHS[m]}» در کدام فصل است؟`, visual: A.V.orbit(m * 30.4 + 10), ...ch(SEAS[s], SEAS.filter((_, i) => i !== s)), explain: `${A.SEASONS[s].name}: ${A.SEASONS[s].months}.` }; },
          () => { const s = R(0, 3); return { prompt: `بعد از «${SEAS[s]}» کدام فصل می‌آید؟`, visual: A.V.orbit(s * 91 + 45), ...ch(SEAS[(s + 1) % 4], SEAS.filter((_, i) => i !== (s + 1) % 4)), explain: 'ترتیب فصل‌ها در سفر زمین: بهار، تابستان، پاییز، زمستان، و دوباره بهار.' }; },
          () => { const a = R(7, 12); return { prompt: `سارا ${fa(a)} ساله است. او تا حالا چند بار همراه زمین دور خورشید گشته است؟`, visual: '', ...ch(fa(a) + ' بار', [fa(a + 1) + ' بار', fa(a * 12) + ' بار', fa(a * 365) + ' بار']), explain: `هر دور زمین به دور خورشید یک سال است؛ پس ${fa(a)} سال یعنی ${fa(a)} دور.` }; },
          () => fact([
            ['زمین در چند روز یک بار دور خورشید می‌گردد؟', '۳۶۵ روز', ['۲۴ روز', '۳۰ روز', '۱۰۰ روز'], 'هر دور کامل به دور خورشید ۳۶۵ روز، یعنی یک سال است.'],
            ['فصل‌ها به خاطر کدام حرکت زمین به وجود می‌آیند؟', 'حرکت انتقالی (به دور خورشید)', ['حرکت چرخشی (به دور خود)', 'حرکت ماه', 'وزش باد'], 'گردش زمین به دور خورشید (حرکت انتقالی) فصل‌ها را می‌سازد.'],
            ['به گردش زمین به دور خورشید چه می‌گویند؟', 'حرکت انتقالی', ['حرکت چرخشی', 'طلوع', 'نصف‌النهار'], 'چرخش به دور خود = حرکت چرخشی؛ گردش به دور خورشید = حرکت انتقالی.'],
            ['یک دور کامل زمین به دور خورشید چه نام دارد؟', 'یک سال', ['یک روز', 'یک ماه', 'یک هفته'], 'یک دور = ۳۶۵ روز = یک سال.'],
            ['یک سال چند فصل دارد؟', '۴ فصل', ['۲ فصل', '۳ فصل', '۱۲ فصل'], 'بهار، تابستان، پاییز و زمستان.'],
            ['کدام جمله درست است؟', 'چرخش ← شب و روز؛ انتقالی ← فصل‌ها', ['چرخش ← فصل‌ها؛ انتقالی ← شب و روز', 'هر دو حرکت ← فقط شب و روز', 'هیچ‌کدام فصل نمی‌سازند'], 'شب و روز از چرخش ۲۴ ساعته است و فصل‌ها از گردش ۳۶۵ روزه.'],
            ['نوروز (اول فروردین) شروع کدام فصل است؟', 'بهار', ['تابستان', 'پاییز', 'زمستان'], 'سال ما با بهار و نوروز شروع می‌شود.', A.V.orbit(2)]
          ], l)
        ];
        return pick(T)();
      }
    },

    lines: {
      title: 'کارآگاه نیمکره‌ها',
      rule: 'سنجاق روی نقشه کجاست؟ با خط قرمز استوا و خط بنفش گرینویچ، نیمکره‌اش را پیدا کن!',
      gen(l) {
        const SP = [['تهران', 35.7, 51.4], ['برزیل', -10, -52], ['استرالیا', -25, 134], ['کانادا', 56, -106], ['مصر', 26, 30], ['آرژانتین', -36, -64], ['چین', 35, 103], ['آفریقای جنوبی', -30, 25], ['ایالات متحده', 39, -98], ['ژاپن', 36, 138], ['مکزیک', 23, -102], ['پرو', -10, -75], ['ماداگاسکار', -19, 46], ['نیوزیلند', -41, 172], ['هند', 22, 79], ['شیلی', -33, -71], ['گرینلند', 72, -40], ['روسیه', 60, 90]];
        const T = [
          () => { const [n, la, lo] = pick(SP); const k = Math.random() < 0.5; return k
            ? { prompt: `سنجاق روی «${n}» است. ${n} در کدام نیمکره است؟`, visual: A.V.mapPin(la, lo), ...ch(la > 0 ? 'نیمکرهٔ شمالی' : 'نیمکرهٔ جنوبی', [la > 0 ? 'نیمکرهٔ جنوبی' : 'نیمکرهٔ شمالی']), explain: `${n} ${la > 0 ? 'بالای' : 'پایین'} خط استواست؛ پس در نیمکرهٔ ${la > 0 ? 'شمالی' : 'جنوبی'} است.` }
            : { prompt: `سنجاق روی «${n}» است. ${n} در کدام نیمکره است؟`, visual: A.V.mapPin(la, lo), ...ch(lo > 0 ? 'نیمکرهٔ شرقی' : 'نیمکرهٔ غربی', [lo > 0 ? 'نیمکرهٔ غربی' : 'نیمکرهٔ شرقی']), explain: `${n} سمت ${lo > 0 ? 'راست (شرق)' : 'چپ (غرب)'} نصف‌النهار مبدأ است؛ پس در نیمکرهٔ ${lo > 0 ? 'شرقی' : 'غربی'} است.` }; },
          () => { const [n, la, lo] = pick(SP); const ok = `${la > 0 ? 'شمالی' : 'جنوبی'} و ${lo > 0 ? 'شرقی' : 'غربی'}`; const all = ['شمالی و شرقی', 'شمالی و غربی', 'جنوبی و شرقی', 'جنوبی و غربی']; return { prompt: `«${n}» در کدام دو نیمکره است؟`, visual: A.V.mapPin(la, lo), ...ch(ok, all.filter((x) => x !== ok)), explain: `${n} ${la > 0 ? 'بالای' : 'پایین'} استوا و ${lo > 0 ? 'شرق' : 'غرب'} گرینویچ است: نیمکرهٔ ${ok}.` }; },
          () => { const w = pick(['eq', 'prime', 'par', 'mer']); const names = { eq: 'استوا', prime: 'نصف‌النهار مبدأ', par: 'مدارها', mer: 'نصف‌النهارها' }; return { prompt: w === 'par' || w === 'mer' ? 'به خط‌های زرد روی کره چه می‌گویند؟' : 'خط زرد روی کره چه نام دارد؟', visual: A.V.globeLines(w), ...ch(names[w], Object.values(names).filter((x) => x !== names[w])), explain: { eq: 'خط افقی وسط زمین که آن را به شمالی و جنوبی تقسیم می‌کند، استواست.', prime: 'خط عمودی صفر درجه که از گرینویچ می‌گذرد، نصف‌النهار مبدأ است.', par: 'دایره‌های افقیِ موازی استوا، مدارها هستند.', mer: 'خط‌هایی که از قطب تا قطب کشیده شده‌اند، نصف‌النهارها هستند.' }[w] }; },
          () => fact([
            ['استوا چند درجه است؟', 'صفر درجه', ['۹۰ درجه', '۱۸۰ درجه', '۴۵ درجه'], 'استوا مدار صفر درجه است.'],
            ['قطب‌های زمین چند درجه‌اند؟', '۹۰ درجه', ['صفر درجه', '۱۸۰ درجه', '۳۶۰ درجه'], 'از استوا تا قطب، مدارها ۰ تا ۹۰ درجه‌اند.'],
            ['نصف‌النهار مبدأ از کجا می‌گذرد؟', 'گرینویچ، نزدیک لندن', ['تهران', 'قطب جنوب', 'وسط اقیانوس آرام'], 'نصف‌النهار صفر درجه از گرینویچ نزدیک لندن می‌گذرد.'],
            ['ایران در کدام نیمکره‌هاست؟', 'شمالی و شرقی', ['جنوبی و شرقی', 'شمالی و غربی', 'جنوبی و غربی'], 'ایران بالای استوا و شرق گرینویچ است.'],
            ['استوا زمین را به کدام دو نیمکره تقسیم می‌کند؟', 'شمالی و جنوبی', ['شرقی و غربی', 'روز و شب', 'خشکی و آب'], 'استوا افقی است: بالا شمالی، پایین جنوبی.'],
            ['نصف‌النهار مبدأ زمین را به کدام دو نیمکره تقسیم می‌کند؟', 'شرقی و غربی', ['شمالی و جنوبی', 'گرم و سرد', 'قاره و اقیانوس'], 'نصف‌النهار مبدأ عمودی است: راست شرقی، چپ غربی.'],
            ['نصف‌النهارها از کجا تا کجا کشیده شده‌اند؟', 'از قطب شمال تا قطب جنوب', ['از مشرق تا مغرب', 'دور استوا', 'از ایران تا لندن'], 'نصف‌النهارها نیم‌دایره‌هایی از قطب تا قطب‌اند.'],
            ['آیا خط استوا واقعاً روی زمین کشیده شده است؟', 'نه، یک خط فرضی (خیالی) است', ['بله، با رنگ قرمز', 'بله، یک دیوار بلند است', 'فقط در آفریقا'], 'استوا، مدارها و نصف‌النهارها خط‌های فرضی‌اند.'],
            ['نصف‌النهارها تا چند درجهٔ شرقی و غربی ادامه دارند؟', '۱۸۰ درجه', ['۹۰ درجه', '۳۶۰ درجه', '۶۰ درجه'], 'از ۰ (گرینویچ) تا ۱۸۰ درجهٔ شرقی و ۱۸۰ درجهٔ غربی.']
          ], l)
        ];
        return pick(l < 2 ? [T[0], T[2], T[3]] : T)();
      }
    },

    grid: {
      title: 'گنج‌یاب شهر',
      rule: 'نقشهٔ شهر را بخوان: ستون (حرف) و ردیف (عدد). هر نشانی درست یک قدم تا صندوق گنج!',
      gen(l) {
        const PL = A.PLACES;
        const addr = (c, r) => A.cellName(c, r);
        const T = [
          () => { const p = pick(PL.filter((x) => x.cells.length === 1)); const [c, r] = p.cells[0]; return { prompt: `«${p.name}» در کدام خانه است؟`, visual: A.V.grid(), ...ch(addr(c, r), shuffle([addr(3 - c, r), addr(c, Math.min(4, r + 1)), addr(c, Math.max(0, r - 1)), addr((c + 1) % 4, r)])), explain: `${p.name} در ستون ${A.COLS[c]} (از راست ${fa(c + 1)}مین ستون) و ردیف ${A.ROWS[r]} است: ${addr(c, r)}.` }; },
          () => { const c = R(0, 3), r = R(0, 4); return { prompt: 'خانهٔ قرمز کدام است؟', visual: A.V.grid([[c, r]]), ...ch(addr(c, r), shuffle([addr(3 - c, r), addr(c, (r + 1) % 5), addr((c + 1) % 4, r), addr(3 - c, (r + 2) % 5)])), explain: `ستون را از بالا بخوان (${A.COLS[c]}) و ردیف را از کنار (${A.ROWS[r]}): ${addr(c, r)}. یادت باشد ستون الف سمت راست است.` }; },
          () => { const p = pick(PL); const [c, r] = p.cells[0]; const others = shuffle(PL.filter((x) => x !== p).map((x) => x.name)); return { prompt: `در خانهٔ «${addr(c, r)}» چه چیزی است؟`, visual: A.V.grid(), ...ch(p.name, others), explain: `خانهٔ ${addr(c, r)}: ستون ${A.COLS[c]} و ردیف ${A.ROWS[r]} ← ${p.name}.` }; },
          () => { const p = pick(PL.filter((x) => x.cells.length === 2)); return { prompt: `«${p.name}» کدام خانه‌ها را گرفته است؟`, visual: A.V.grid(), ...ch(A.placeAddr(p), p.id === 'park' ? ['الف۱ و الف۲', 'د۲ و د۳', 'ب۲ و ب۳'] : ['ب و ج۴', 'الف و ب۳', 'ج و د۳']), explain: `${p.name} بزرگ است و دو خانه دارد: ${A.placeAddr(p)}.` }; }
        ];
        return pick(l < 2 ? [T[0], T[1]] : T)();
      }
    },

    ship: {
      title: 'ناخدای مختصات',
      rule: 'کشتی‌ها وسط دریا گم نمی‌شوند! مدار و نصف‌النهارِ کشتی را بخوان و نشانی درست را انتخاب کن.',
      gen(l) {
        const rnd = () => pick([-50, -40, -30, -20, -10, 10, 20, 30, 40, 50]);
        const T = [
          () => { let la, lo; do { la = rnd(); lo = rnd(); } while (Math.abs(la) === Math.abs(lo)); return { prompt: 'نشانی این کشتی کدام است؟', visual: A.V.chart(la, lo), ...ch(A.coordText(la, lo), [A.coordText(-la, lo), A.coordText(la, -lo), A.coordText(lo, la), A.coordText(-la, -lo)]), explain: `کشتی ${fa(Math.abs(la))} درجه ${la > 0 ? 'بالای' : 'پایین'} استوا و ${fa(Math.abs(lo))} درجه ${lo > 0 ? 'سمت راستِ (شرق)' : 'سمت چپِ (غرب)'} گرینویچ است: ${A.coordText(la, lo)}.` }; },
          () => { let la, lo; do { la = rnd(); lo = rnd(); } while (Math.abs(la) === Math.abs(lo) || Math.abs(lo + 20) > 50); return { prompt: `کشتی ۲۰ درجه به سمت شرق می‌رود. به کجا می‌رسد؟`, visual: A.V.chart(la, lo), ...ch(A.coordText(la, lo + 20), [A.coordText(la, lo - 20), A.coordText(la + 20, lo), A.coordText(la - 20, lo)]), explain: `رفتن به شرق فقط نصف‌النهار را عوض می‌کند (به سمت راست): ${A.coordText(la, lo + 20)}.` }; },
          () => fact([
            ['کشتی‌ها و هواپیماها با کمک چه چیزی جایشان را پیدا می‌کنند؟', 'مدارها و نصف‌النهارها', ['تابلوهای خیابان', 'رنگ آب دریا', 'شکل ابرها'], 'با مدار و نصف‌النهار، جای هر نقطه روی زمین مشخص می‌شود.'],
            ['«۴۰ درجهٔ شمالی» یعنی چه؟', '۴۰ درجه بالای استوا', ['۴۰ درجه پایین استوا', '۴۰ درجه شرق گرینویچ', '۴۰ کیلومتر تا قطب'], 'مدار شمالی یعنی بالای استوا.'],
            ['«۲۰ درجهٔ شرقی» یعنی چه؟', '۲۰ درجه شرق نصف‌النهار مبدأ', ['۲۰ درجه بالای استوا', '۲۰ درجه غرب گرینویچ', '۲۰ درجه پایین استوا'], 'نصف‌النهار شرقی یعنی سمت شرق (راست) گرینویچ.'],
            ['برای نشانی دقیق یک نقطه چه چیزهایی لازم است؟', 'هم مدار و هم نصف‌النهار', ['فقط مدار', 'فقط نصف‌النهار', 'فقط نام کشور'], 'محل برخورد یک مدار و یک نصف‌النهار، نشانی دقیق است.'],
            ['نقطه‌ای که روی هر دو خط استوا و نصف‌النهار مبدأ است، نشانی‌اش چیست؟', 'صفر درجه و صفر درجه', ['۹۰ و ۱۸۰ درجه', '۴۵ و ۴۵ درجه', '۱۸۰ و صفر درجه'], 'استوا صفر است و نصف‌النهار مبدأ هم صفر.']
          ], l)
        ];
        return pick(l < 2 ? [T[0], T[0], T[2]] : T)();
      }
    },

    continents: {
      title: 'قاره‌یاب',
      rule: 'نقشهٔ جهان جلوی توست! قاره یا اقیانوسی را که رنگی یا علامت‌دار شده بشناس.',
      gen(l) {
        const CK = ['asia', 'europe', 'africa', 'namerica', 'samerica', 'australia', 'antarctica'];
        const OK = Object.keys(A.OCEANS);
        const T = [
          () => { const k = pick(CK); return { prompt: 'قارهٔ رنگی کدام است؟', visual: A.V.contHL(k), ...ch(A.CONT[k].name, shuffle(CK.filter((x) => x !== k).map((x) => A.CONT[x].name))), explain: `این ${A.CONT[k].name} است.` }; },
          () => { const k = pick(OK); return { prompt: 'اقیانوس علامت‌دار کدام است؟', visual: A.V.oceanHL(k), ...ch(A.OCEANS[k].name, shuffle(OK.filter((x) => x !== k).map((x) => A.OCEANS[x].name))), explain: `این ${A.OCEANS[k].name} است.${k === 'pacific' ? ' (اقیانوس آرام دو بار روی نقشه دیده می‌شود.)' : ''}` }; },
          () => fact([
            ['بزرگ‌ترین قارهٔ جهان کدام است؟', 'آسیا', ['آفریقا', 'اروپا', 'استرالیا'], 'آسیا بزرگ‌ترین و پرجمعیت‌ترین قاره است.'],
            ['بزرگ‌ترین اقیانوس جهان کدام است؟', 'اقیانوس آرام', ['اقیانوس اطلس', 'اقیانوس هند', 'اقیانوس منجمد شمالی'], 'اقیانوس آرام از همه بزرگ‌تر است.'],
            ['ایران در کدام قاره است؟', 'آسیا', ['اروپا', 'آفریقا', 'استرالیا'], 'ایران در جنوب غربی آسیاست.'],
            ['بیشتر سطح کرهٔ زمین را چه چیزی پوشانده است؟', 'آب', ['خشکی', 'یخ', 'جنگل'], 'بیشتر سطح زمین را آب (اقیانوس‌ها) پوشانده است.'],
            ['به خشکی پهناوری که دورش را آب گرفته چه می‌گویند؟', 'قاره', ['اقیانوس', 'جزیره‌ٔ کوچک', 'نیمکره'], 'قاره خشکی بسیار بزرگی است که آب دورش را گرفته.'],
            ['چرا اقیانوس آرام روی نقشه دو بار دیده می‌شود؟', 'چون نقشه از وسط آن بریده شده', ['چون دو اقیانوس آرام داریم', 'چون یکی شمالی و یکی جنوبی است', 'چون نقشه اشتباه است'], 'کرهٔ زمین گرد است؛ وقتی آن را روی کاغذ صاف می‌کنیم، آرام دو تکه می‌شود.'],
            ['اقیانوسی که دور قطب شمال است چه نام دارد؟', 'منجمد شمالی', ['منجمد جنوبی', 'آرام', 'هند'], 'دور قطب شمال: اقیانوس منجمد شمالی.'],
            ['اقیانوس هند در کدام طرف آسیاست؟', 'جنوب آسیا', ['شمال آسیا', 'غرب اروپا', 'شرق آمریکا'], 'اقیانوس هند در جنوب آسیا و شرق آفریقاست.']
          ], l)
        ];
        return pick(l < 2 ? [T[0], T[0], T[1]] : T)();
      }
    },

    people: {
      title: 'جمعیت و کشف',
      rule: 'مردم جهان کجا زندگی می‌کنند و کشتی‌ها چطور قاره‌های تازه را پیدا کردند؟ سریع و دقیق جواب بده!',
      gen(l) {
        return fact([
          ['پرجمعیت‌ترین قارهٔ جهان کدام است؟', 'آسیا', ['اروپا', 'آفریقا', 'آمریکا'], 'بیشتر از نیمی از مردم جهان در آسیا زندگی می‌کنند.', A.V.popBars()],
          ['جمعیت جهان تقریباً چقدر است؟', 'بیش از ۸ میلیارد نفر', ['حدود ۸ میلیون نفر', 'حدود ۸۰ میلیون نفر', 'حدود ۸۰۰ هزار نفر'], 'امروز بیش از ۸ میلیارد نفر روی زمین زندگی می‌کنند.'],
          ['چین و هند، دو کشور بسیار پرجمعیت، در کدام قاره‌اند؟', 'آسیا', ['اروپا', 'آفریقا', 'آمریکای جنوبی'], 'چین و هند هر دو در آسیا هستند.'],
          ['طبق نمودار کتاب، از هر ۱۰ نفر مردم جهان، نزدیک چند نفر در آسیا زندگی می‌کنند؟', 'نزدیک ۷ نفر', ['حدود ۱ نفر', 'حدود ۳ نفر', 'همهٔ ۱۰ نفر'], 'در نمودار کتاب، سهم آسیا نزدیک ۷۰ درصد است.', A.V.popBars()],
          ['کدام سه قاره به هم نزدیک‌اند و از قدیم مسکونی بوده‌اند؟', 'آسیا، اروپا و آفریقا', ['آمریکا، استرالیا و اروپا', 'آسیا، آمریکا و استرالیا', 'آفریقا، استرالیا و قطب جنوب'], 'این سه قاره کنار هم‌اند و زودتر از بقیه مسکونی شدند.', A.V.contHL('africa')],
          ['کدام قاره‌ها را اروپایی‌ها بعدها کشف کردند؟', 'آمریکا و استرالیا', ['آسیا و آفریقا', 'اروپا و آسیا', 'آفریقا و اروپا'], 'اروپایی‌ها با کشتی به آمریکا و استرالیا رسیدند.'],
          ['اروپایی‌ها با چه وسیله‌ای به آمریکا رسیدند؟', 'کشتی', ['هواپیما', 'قطار', 'شتر'], 'آن‌ها با کشتی از اقیانوس اطلس گذشتند.'],
          ['کم‌جمعیت‌ترین بخش جهان (بدون قطب جنوب) کدام است؟', 'استرالیا و اقیانوسیه', ['آسیا', 'اروپا', 'آفریقا'], 'کمتر از ۱ نفر از هر ۱۰۰ نفر در اقیانوسیه زندگی می‌کند.', A.V.popBars()],
          ['آیا پیش از رسیدن اروپایی‌ها، آمریکا مردم داشت؟', 'بله، مردم بومی آنجا زندگی می‌کردند', ['نه، کاملاً خالی بود', 'فقط حیوان داشت', 'فقط اروپایی داشت'], '«کشف» یعنی اروپایی‌ها تازه آنجا را شناختند؛ مردم بومی از قبل بودند.'],
          ['اروپایی‌ها پس از رسیدن به آمریکا و استرالیا چه کردند؟', 'آن سرزمین‌ها را تصرف کردند', ['فوراً برگشتند', 'همه را به اروپا بردند', 'هیچ کاری نکردند'], 'اروپایی‌ها این سرزمین‌ها را تصرف کردند.']
        ], l);
      }
    },

    regions: {
      title: 'سه سرزمین',
      rule: 'هر چیز مال کدام سرزمین است: قطبی یخ‌زده، بیابان داغ یا جنگل بارانی استوایی؟',
      gen(l) {
        const IK = Object.keys(A.ITEMS);
        const T = [
          () => { const k = pick(IK); const it = A.ITEMS[k]; const r = ['polar', 'desert', 'tropic'].indexOf(it.region); return { prompt: `«${it.name}» مال کدام ناحیه است؟`, visual: A.V.item(k), ...ch(REG3[r], REG3.filter((_, i) => i !== r)), explain: `${it.name} مال ناحیهٔ ${REG3[r]} (${A.REGIONS[it.region].place}) است.` }; },
          () => { const k = pick(['polar', 'desert', 'tropic']); const r = ['polar', 'desert', 'tropic'].indexOf(k); return { prompt: 'ناحیهٔ رنگی روی نقشه کدام است؟', visual: A.V.region(k), ...ch(REG3[r] + ' (' + A.REGIONS[k].place + ')', ['polar', 'desert', 'tropic'].filter((x) => x !== k).map((x) => REG3[['polar', 'desert', 'tropic'].indexOf(x)] + ' (' + A.REGIONS[x].place + ')')), explain: `${A.REGIONS[k].place} نمونه‌ای از ناحیهٔ ${REG3[r]} است.` }; },
          () => fact([
            ['کار اصلی مردم ناحیهٔ بیابانی چیست؟', 'دامپروری', ['ماهیگیری', 'کشت موز', 'شکار خرس'], 'عشایر بیابان با پرورش دام زندگی می‌کنند.'],
            ['خانهٔ زمستانی اسکیموها چه نام دارد؟', 'ایگلو', ['چادر سیاه', 'خانهٔ روی پایه', 'کاخ'], 'ایگلو از قالب‌های برف و یخ ساخته می‌شود.'],
            ['خانه‌های ناحیهٔ استوایی چه شکلی‌اند؟', 'چوبی و روی پایه', ['یخی و گنبدی', 'چادر از پوست دام', 'سنگی و زیرزمینی'], 'خانه‌ها روی پایه‌اند تا آب و جانوران داخل نیایند.'],
            ['آب‌وهوای ناحیهٔ استوایی چگونه است؟', 'گرم و پرباران', ['بسیار سرد', 'گرم و خشک', 'سرد و خشک'], 'در ناحیهٔ استوایی همهٔ سال گرم است و هر روز باران می‌بارد.'],
            ['درختان ناحیهٔ قطبی چه نوعی‌اند؟', 'سوزنی‌برگ', ['پهن‌برگ', 'نخل خرما', 'موز'], 'درختان سوزنی‌برگ در سرما زنده می‌مانند.'],
            ['درختان جنگل‌های استوایی چه نوعی‌اند؟', 'پهن‌برگ', ['سوزنی‌برگ', 'بی‌برگ', 'کاکتوس'], 'جنگل‌های استوایی پر از درختان پهن‌برگ است.'],
            ['عشایر بیابان چرا کوچ می‌کنند؟', 'برای پیدا کردن چراگاه برای دام‌ها', ['برای دیدن دریا', 'برای فرار از برف', 'برای کشت برنج'], 'آن‌ها همراه گله‌هایشان به دنبال چراگاه می‌روند.'],
            ['مردم ناحیهٔ قطبی بیشتر از چه راهی غذا به دست می‌آورند؟', 'شکار', ['کشت موز', 'دامپروری شتر', 'خرید از بازار'], 'در سرمای قطبی کشاورزی ممکن نیست؛ مردم شکار می‌کنند.'],
            ['آب‌وهوای ناحیهٔ بیابانی چگونه است؟', 'گرم و خشک', ['گرم و پرباران', 'بسیار سرد', 'معتدل و مرطوب'], 'بیابان گرم و خشک است و گیاه کمی دارد.'],
            ['چرا زندگی مردم این سه ناحیه با هم فرق دارد؟', 'چون محیط زندگی‌شان فرق دارد', ['چون زبانشان فرق دارد', 'چون هم را نمی‌شناسند', 'بی‌دلیل'], 'مردم نیازهایشان را متناسب با محیط برطرف می‌کنند.']
          ], l)
        ];
        return pick(l < 2 ? [T[0], T[0], T[1]] : T)();
      }
    }
  };

  /* ───── گرافیک‌های بازی ───── */
  const HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.8 4.5c2.1 0 3.6 1.2 5.2 3 1.6-1.8 3.1-3 5.2-3 3.8 0 5.9 3.9 4.4 7.3C19.5 16.4 12 21 12 21Z"/></svg>';
  const COIN = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#fbbf24" stroke="#b45309" stroke-width="2"/><circle cx="12" cy="12" r="6" fill="none" stroke="#b45309" stroke-width="1.6"/><path d="M12 8.6l1 2.1 2.3.3-1.7 1.6.4 2.3-2-1.1-2 1.1.4-2.3-1.7-1.6 2.3-.3Z" fill="#b45309"/></svg>';
  const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9Z"/></svg>';
  const CHEST = (open) => `<svg class="ar-chest ${open ? 'is-open' : ''}" viewBox="0 0 64 56" aria-hidden="true">
      ${open ? '<g class="ar-chest-glow"><circle cx="32" cy="22" r="18" fill="#fde68a" opacity=".55"/><path d="M32 2v8M14 8l5 6M50 8l-5 6M6 22h8M50 22h8" stroke="#f59e0b" stroke-width="3" stroke-linecap="round"/></g>' : ''}
      <rect x="8" y="26" width="48" height="26" rx="5" fill="#b45309" stroke="#1e2a4a" stroke-width="2.4"/>
      <rect x="8" y="34" width="48" height="5" fill="#fbbf24" stroke="#1e2a4a" stroke-width="2"/>
      <g class="ar-chest-lid"><path d="M8 27c0-9 6-14 24-14s24 5 24 14Z" fill="#d97706" stroke="#1e2a4a" stroke-width="2.4"/></g>
      <rect x="27" y="31" width="10" height="11" rx="2.5" fill="#fde68a" stroke="#1e2a4a" stroke-width="2"/></svg>`;

  function mount(el, stage, o) {
    const G = GAMES[stage.id];
    if (!el || !G) return null;
    const ROUNDS = 8, LIVES = 3, TIME = 15000;
    const timers = [];
    const later = (fn, ms) => timers.push(setTimeout(fn, reduce() ? Math.min(ms, 350) : ms));
    const sound = (k) => { try { o.sound?.(k); } catch { /* اختیاری */ } };
    const paint = () => root.HakimCompanion?.paintFaces?.(el);
    let st = null, q = null, locked = false, t0 = 0;

    function hud() {
      const lost = LIVES - st.lives;
      const hearts = G.duel
        ? `<div class="ar-duel" aria-label="امتیاز حکیم ${fa(lost)} از ${fa(LIVES)}"><span class="ar-duel-face" data-hk-face="${lost ? 'excited' : 'wise'}" aria-hidden="true"></span><b>حکیم: ${fa(lost)} / ${fa(LIVES)}</b></div>`
        : `<div class="ar-hearts" role="img" aria-label="${fa(st.lives)} جان از ${fa(LIVES)}">${Array.from({ length: LIVES }, (_, i) => `<span class="ar-heart ${i < st.lives ? '' : 'is-lost'}">${HEART}</span>`).join('')}</div>`;
      return `<div class="ar-hud">${hearts}
        <div class="ar-coins" aria-label="${fa(st.score)} سکه">${COIN}<b id="arScore">${fa(st.score)}</b></div>
        <div class="ar-combo ${st.combo >= 3 ? 'is-hot' : ''}" aria-label="کمبو ${fa(st.combo)}">کمبو <b>×${fa(Math.max(1, st.combo))}</b></div></div>`;
    }
    function road() {
      let h = '<ol class="ar-road" aria-label="مسیر تا صندوق جایزه">';
      for (let i = 0; i < ROUNDS; i++) {
        const cls = i < st.round ? (st.marks[i] ? 'ok' : 'bad') : i === st.round ? 'now' : '';
        h += `<li class="ar-node ${cls}" aria-label="مرحلهٔ ${fa(i + 1)}${i < st.round ? (st.marks[i] ? ' درست' : ' غلط') : ''}">${i === st.round ? '<span class="ar-token" data-hk-face="happy" aria-hidden="true"></span>' : fa(i + 1)}</li>`;
      }
      return h + `<li class="ar-node ar-goal" aria-label="صندوق جایزه">${CHEST(false)}</li></ol>`;
    }

    function intro() {
      el.innerHTML = `<div class="ar ar-intro">
        <div class="ar-hero">
          <span class="ar-hero-ic" aria-hidden="true">${A.icon(stage.id)}</span>
          <div><span class="ar-tag">🎮 بازی ایستگاه</span><h3>${esc(G.title)}</h3><p>${esc(G.rule)}</p></div>
        </div>
        <ul class="ar-rules">
          <li>${G.duel ? '<span class="ar-rule-ic" data-hk-face="wise" aria-hidden="true"></span> حکیم با ۳ امتیاز می‌برد' : `<span class="ar-rule-ic ar-rule-heart">${HEART}</span> ۳ جان داری`}</li>
          <li><span class="ar-rule-ic">${CHEST(false)}</span> ${fa(ROUNDS)} مرحله تا صندوق جایزه</li>
          <li><span class="ar-rule-ic">${COIN}</span> سریع‌تر = سکهٔ بیشتر، کمبو = جایزهٔ بیشتر</li>
        </ul>
        ${o.best ? `<p class="ar-best">🏆 رکورد تو: <b>${fa(o.best)}</b> سکه — می‌توانی بشکنی‌اش؟</p>` : ''}
        <div class="ar-start-row">
          <button type="button" class="btn-gold ar-start" id="arStart">▶ شروع بازی</button>
          ${o.toggleSound ? `<button type="button" class="btn-soft ar-sound" id="arSound" aria-pressed="${Boolean(o.soundOn?.())}">${o.soundOn?.() ? '🔊 صدای بازی روشن است' : '🔇 صدای بازی را روشن کن'}</button>` : ''}
        </div>
      </div>`;
      paint();
      el.querySelector('#arStart').onclick = start;
      const sb = el.querySelector('#arSound');
      if (sb) sb.onclick = () => { const on = o.toggleSound(); sb.setAttribute('aria-pressed', String(on)); sb.textContent = on ? '🔊 صدای بازی روشن است' : '🔇 صدای بازی را روشن کن'; };
    }

    function start() {
      st = { round: 0, lives: LIVES, score: 0, combo: 0, bestCombo: 0, correct: 0, marks: [], seen: new Set() };
      sound('step');
      next(true);
    }

    function next(first) {
      if (st.round >= ROUNDS) return end(true);
      let tries = 0;
      do { q = G.gen(st.round); tries++; } while (st.seen.has(q.prompt + '|' + q.options[q.answer]) && tries < 8);
      st.seen.add(q.prompt + '|' + q.options[q.answer]);
      root.JahanArcade._last = q;
      locked = false;
      draw(first);
    }

    function draw(first) {
      const pair = Array.isArray(q.pair);
      el.innerHTML = `<div class="ar ar-play">
        ${hud()}
        ${road()}
        <div class="ar-timer" aria-hidden="true"><span></span></div>
        <div class="ar-card ${first ? '' : 'ar-card-in'}">
          <small class="ar-round">مرحلهٔ ${fa(st.round + 1)} از ${fa(ROUNDS)}</small>
          <h3 class="ar-q" id="arQ" tabindex="-1"${/[آ-ی]/.test(q.prompt) ? '' : ' dir="ltr"'}>${esc(q.prompt)}</h3>
          ${q.visual || ''}
        </div>
        <div class="ar-answers ${pair ? 'ar-pair' : q.options.length === 2 ? 'ar-two' : ''}" role="group" aria-labelledby="arQ">
          ${q.options.map((op, i) => `<button type="button" class="ar-ans ar-c${i}" data-ans="${i}">${pair && q.pair[i] ? `<small>${esc(q.pair[i])}</small>` : ''}<span ${/[0-9۰-۹]/.test(op) && !/[آ-ی]/.test(op) ? 'dir="ltr"' : ''}>${esc(op)}</span></button>`).join('')}
        </div>
        <div class="ar-explain" id="arExplain" role="status" aria-live="polite"></div>
      </div>`;
      paint();
      el.querySelectorAll('[data-ans]').forEach((b) => (b.onclick = () => answer(Number(b.dataset.ans), b)));
      t0 = performance.now();
      if (!first) el.querySelector('#arQ').focus({ preventScroll: true });
      const top = el.getBoundingClientRect().top;
      if (top < 0 && !first) el.scrollIntoView({ block: 'start', behavior: reduce() ? 'auto' : 'smooth' });
    }

    function fly(anchor, text) {
      const f = document.createElement('span');
      f.className = 'ar-fly';
      f.textContent = text;
      anchor.appendChild(f);
      setTimeout(() => f.remove(), 1000);
    }

    function answer(i, btn) {
      if (locked) return;
      locked = true;
      const ok = i === q.answer;
      const left = Math.max(0, TIME - (performance.now() - t0));
      el.querySelectorAll('[data-ans]').forEach((b) => (b.disabled = true));
      el.querySelector('.ar-timer')?.classList.add('is-stopped');
      try { o.onAnswer?.(ok, q, st.round); } catch { /* اختیاری */ }
      root.HakimPlay?.answer?.(ok, btn);
      if (ok) {
        st.combo++;
        st.bestCombo = Math.max(st.bestCombo, st.combo);
        st.correct++;
        const speed = Math.round((left / TIME) * 10);
        const gain = 10 + speed + (st.combo >= 3 ? 5 : 0);
        st.score += gain;
        st.marks[st.round] = true;
        btn.classList.add('is-right');
        fly(btn, '+' + fa(gain));
        sound(st.combo >= 3 ? 'combo' : 'coin');
        const sc = el.querySelector('#arScore');
        if (sc) { sc.textContent = fa(st.score); sc.parentElement.classList.add('is-bump'); }
        const ex = el.querySelector('#arExplain');
        ex.className = 'ar-explain ok';
        ex.innerHTML = `<b>${pick(['عالی!', 'آفرین!', 'درسته!', 'بی‌نظیر!', 'دمت گرم!'])}</b> ${speed >= 7 ? '⚡ خیلی سریع بودی! ' : ''}${st.combo >= 3 ? `🔥 ${fa(st.combo)} تا پشت سر هم!` : ''}`;
        st.round++;
        later(() => next(false), 1150);
        return;
      }
      st.combo = 0;
      st.lives--;
      st.marks[st.round] = false;
      btn.classList.add('is-wrong');
      el.querySelector(`[data-ans="${q.answer}"]`)?.classList.add('is-right');
      sound('err');
      const hearts = el.querySelectorAll('.ar-heart:not(.is-lost)');
      hearts[hearts.length - 1]?.classList.add('is-breaking');
      el.querySelector('.ar-card')?.classList.add('ar-shake');
      const ex = el.querySelector('#arExplain');
      ex.className = 'ar-explain bad';
      ex.innerHTML = `<p><b>${G.duel ? 'یک امتیاز برای حکیم!' : 'اوه! یک جان از دست رفت.'}</b> ${esc(q.explain)}</p>
        <button type="button" class="btn-primary" id="arGo">${st.lives > 0 ? 'فهمیدم، ادامه ←' : 'دیدن نتیجه'}</button>`;
      st.round++;
      const go = el.querySelector('#arGo');
      go.onclick = () => (st.lives > 0 ? next(false) : end(false));
      go.focus({ preventScroll: true });
    }

    function end(won) {
      const stars = won ? st.lives : 0;
      const isRecord = won && st.score > (o.best || 0);
      let extra = [];
      try { o.onFinish?.({ won, stars, score: st.score, correct: st.correct, total: ROUNDS, bestCombo: st.bestCombo, record: isRecord }); } catch { /* اختیاری */ }
      try { extra = (o.extra?.(won) || []).filter(Boolean); } catch { extra = []; }
      sound(won ? 'fanfare' : 'lose');
      el.innerHTML = `<div class="ar ar-end ${won ? 'is-win' : 'is-lose'}">
        <div class="ar-end-art">${won ? CHEST(true) : `<span class="ar-end-face" data-hk-face="thinking" aria-hidden="true"></span>`}</div>
        <h3>${won ? (G.duel ? 'تو دوئل را بردی! 🎉' : 'صندوق جایزه باز شد! 🎉') : (G.duel ? 'این دور را حکیم برد!' : 'جان‌ها تمام شد!')}</h3>
        ${won ? `<div class="ar-stars" role="img" aria-label="${fa(stars)} ستاره از ۳">${[0, 1, 2].map((i) => `<span class="ar-star ${i < stars ? 'on' : ''}" style="--d:${i * 0.18}s">${STAR}</span>`).join('')}</div>` : ''}
        <p class="ar-end-text">${won ? (stars === 3 ? 'بی‌نقص! بدون از دست دادن حتی یک جان.' : 'آفرین! دوباره بازی کن تا با جان‌های بیشتر، ستارهٔ بیشتری بگیری.') : `${fa(st.correct)} جواب درست دادی. توضیح‌ها را خواندی؟ یک بار دیگر امتحان کن؛ این بار حتماً می‌بری!`}</p>
        <div class="ar-end-stats">
          <span>${COIN}<b>${fa(st.score)}</b> سکه</span>
          <span>✔ <b>${fa(st.correct)}</b> از ${fa(ROUNDS)}</span>
          <span>🔥 بهترین کمبو <b>${fa(st.bestCombo)}</b></span>
        </div>
        ${isRecord ? '<p class="ar-record">🏆 رکورد جدید!</p>' : ''}
        <div class="ar-end-btns">
          <button type="button" class="${won ? 'btn-soft' : 'btn-gold'}" id="arAgain">↻ ${won ? 'دوباره بازی کن' : 'دوباره تلاش کن'}</button>
          ${extra.map((x, i) => `<button type="button" class="${i === 0 && won ? 'btn-gold' : 'btn-soft'}" data-extra="${i}">${esc(x.label)}</button>`).join('')}
        </div>
      </div>`;
      paint();
      el.querySelector('#arAgain').onclick = start;
      el.querySelectorAll('[data-extra]').forEach((b) => (b.onclick = () => extra[Number(b.dataset.extra)].fn()));
      (el.querySelector('[data-extra]') || el.querySelector('#arAgain')).focus({ preventScroll: true });
    }

    intro();
    return {
      start,
      destroy() { timers.forEach(clearTimeout); timers.length = 0; }
    };
  }

  root.JahanArcade = { mount, GAMES, ids: Object.keys(GAMES) };
})(window);
