/* عددستان — بازی‌های ایستگاه (آرکید)
   هر ایستگاه یک بازی کوتاه و هیجانی دارد: ۸ مرحله تا صندوق جایزه، ۳ جان، سکه، کمبو و پاداش سرعت.
   سؤال‌ها هر بار تازه ساخته می‌شوند تا بچه بتواند دوباره بازی کند و رکورد بزند.
   AdadArcade.mount(el, stage, { sound(kind), onAnswer(ok, q), onFinish(result), best, extra() }) ← { destroy() } */
(function (root) {
  'use strict';

  const K = root.AdadKit;
  const fa = K.fa;
  const fmt = K.fmt;
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const reduce = () => root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const P10 = (k) => Math.pow(10, k);
  const PLACE = K.PLACE;
  const CLASS_NAME = ['یکان', 'هزار', 'میلیون', 'میلیارد'];

  /* گزینه‌ها: پاسخ درست + حداکثر ۳ گزینهٔ غلطِ «اشتباه رایج»، بدون تکرار و بدون عدد منفی/اعشاری */
  function choice(correct, wrongs, show = fmt, max = 3) {
    const seen = new Set([String(correct)]);
    const w = [];
    for (const v of wrongs) {
      if (v === null || v === undefined) continue;
      if (typeof v === 'number' && (!Number.isFinite(v) || v <= 0 || !Number.isInteger(v))) continue;
      const k = String(v);
      if (seen.has(k)) continue;
      seen.add(k);
      w.push(v);
      if (w.length >= max) break;
    }
    const all = shuffle([correct, ...w]);
    return { options: all.map(show), answer: all.indexOf(correct) };
  }

  /* ───── تصویرهای کوچک سؤال ───── */
  const bigNum = (n) => `<div class="ar-big" dir="ltr">${fmt(n)}</div>`;
  function bigNumHL(n, p) {
    const s = String(n);
    let out = '';
    for (let i = 0; i < s.length; i++) {
      const pos = s.length - 1 - i;
      const d = fa(s[i]);
      out += pos === p ? `<mark class="ar-hl">${d}</mark>` : d;
      if (pos > 0 && pos % 3 === 0) out += '٬';
    }
    return `<div class="ar-big" dir="ltr">${out}</div>`;
  }
  const SHORT_PLACE = ['یکان', 'دهگان', 'صدگان', 'هزار', 'ده‌هزار', 'صدهزار', 'میلیون'];
  function chipTable(c, who) {
    return `<div class="ar-chips" aria-label="جدول مهره‌ها${who ? ' ' + esc(who) : ''}">${c.map((n, i) => `
      <div class="ar-chip-col"><small>${SHORT_PLACE[i]}</small><div class="ar-chip-cell">${'<i></i>'.repeat(n)}</div></div>`).join('')}</div>`;
  }
  const machine = (input, op, out) => `<div class="ar-machine" dir="ltr">
      <span class="ar-m-in">${fmt(input)}</span><span class="ar-m-arrow" aria-hidden="true">→</span>
      <span class="ar-m-box"><span class="ar-m-gear" aria-hidden="true"></span><b>${esc(op)}</b></span><span class="ar-m-arrow" aria-hidden="true">→</span>
      <span class="ar-m-out">${out == null ? '؟' : fmt(out)}</span></div>`;
  function axis(step, labelAt, m) {
    const X = (k) => 22 + k * 27.6;
    let ticks = '';
    for (let k = 0; k <= 10; k++) ticks += `<line x1="${X(k).toFixed(1)}" y1="44" x2="${X(k).toFixed(1)}" y2="${k === 0 || k === labelAt ? 58 : 54}"/>`;
    const lab = (k) => `<text x="${X(k).toFixed(1)}" y="74" text-anchor="middle">${fmt(k * step)}</text>`;
    return `<svg class="ar-axis" viewBox="0 0 320 84" role="img" aria-label="محور اعداد؛ صفر و ${fmt(labelAt * step)} نوشته شده و فلش روی یکی از خط‌هاست">
      <line x1="10" y1="49" x2="312" y2="49" class="ar-ax-line"/>${ticks}${lab(0)}${lab(labelAt)}
      <g class="ar-ax-pin" transform="translate(${X(m).toFixed(1)} 0)"><path d="M0 40 -8 26h16Z"/><text y="20" text-anchor="middle">؟</text></g></svg>`;
  }
  const words = (n) => `<div class="ar-words">«${esc(K.words(n))}»</div>`;

  /* ───── کمک‌های عددی ───── */
  const digitsR = (n) => String(n).split('').reverse().map(Number);
  function noCarryAdd(a, b) {
    const A = digitsR(a), B = digitsR(b);
    let r = 0;
    for (let i = 0; i < Math.max(A.length, B.length); i++) r += (((A[i] || 0) + (B[i] || 0)) % 10) * P10(i);
    return r;
  }
  function noBorrowSub(a, b) {
    const A = digitsR(a), B = digitsR(b);
    let r = 0;
    for (let i = 0; i < Math.max(A.length, B.length); i++) r += Math.abs((A[i] || 0) - (B[i] || 0)) * P10(i);
    return r;
  }
  function cmpExplain(a, b) {
    const sa = String(a), sb = String(b);
    const big = a > b ? a : b;
    if (sa.length !== sb.length) return `عددی که رقم‌های بیشتری دارد بزرگ‌تر است؛ پس ${fmt(big)} بزرگ‌تر است.`;
    let i = 0;
    while (sa[i] === sb[i]) i++;
    const p = sa.length - 1 - i;
    return `هر دو هم‌رقم‌اند؛ از چپ مقایسه کن. اولین رقمِ متفاوت در جایگاه «${PLACE[p]}» است: ${fa(sa[i])} در برابر ${fa(sb[i])}. پس ${fmt(big)} بزرگ‌تر است.`;
  }
  function throwChips(cols, n = 8) {
    const c = new Array(cols).fill(0);
    for (let i = 0; i < n; i++) c[R(0, cols - 1)]++;
    if (!c[cols - 1]) { const j = c.indexOf(Math.max(...c)); c[j]--; c[cols - 1]++; }
    return c;
  }
  const chipValue = (c) => c.reduce((s, x, i) => s + x * P10(i), 0);
  /* دو عدد هم‌رقم که شروعشان یکی است و فقط از یک جا به بعد فرق دارند (مثل ۸۰۰۱۰۱ و ۸۰۰۰۱۱) */
  function twins(len) {
    const pre = R(1, len - 2);
    const d = [R(1, 9)];
    for (let i = 1; i < pre; i++) d.push(Math.random() < 0.45 ? 0 : R(0, 9));
    const hi = R(1, 9), lo = R(0, hi - 1);
    const restA = [], restB = [];
    for (let i = pre + 1; i < len; i++) { restA.push(Math.random() < 0.4 ? 0 : R(0, 9)); restB.push(R(0, 9)); }
    /* عددِ بزرگ‌تر معمولاً «دُم» کوچک‌تری دارد تا بچه فریب مقایسهٔ آخر را نخورد */
    if (restA.join('') > restB.join('')) [restA[0], restB[0]] = [Math.min(restA[0], restB[0]), Math.max(restA[0], restB[0])];
    const a = Number([...d, hi, ...restA].join(''));
    const b = Number([...d, lo, ...restB].join(''));
    return Math.random() < 0.5 ? [a, b] : [b, a];
  }
  function sparse(maxPow, terms) {
    const ps = shuffle([...Array(maxPow + 1).keys()]).slice(0, terms);
    return ps.reduce((s, p) => s + R(1, 9) * P10(p), 0);
  }

  /* ───── بازی‌های ده ایستگاه ───── */
  const GAMES = {
    'pv-table': {
      title: 'دوئل مهره‌ها با حکیم',
      rule: 'مثل بازی صفحهٔ ۱۲ کتاب، تو و حکیم مهره می‌اندازید. عدد مهره‌ها را بخوان و بگو کی برده! هر اشتباه یک امتیاز برای حکیم است؛ اگر حکیم ۳ امتیاز بگیرد، دوئل را می‌برد.',
      duel: true,
      gen(l) {
        const t = l % 3;
        if (t === 0) {
          const cols = l < 3 ? 5 : 7;
          const c = throwChips(cols);
          const n = chipValue(c);
          const compact = Number(c.slice().reverse().filter((x) => x).join(''));
          const sw = c.slice(); const j = R(0, cols - 2); [sw[j], sw[j + 1]] = [sw[j + 1], sw[j]];
          return {
            prompt: 'مهره‌های تو این‌طور در ستون‌ها افتاده‌اند. عددت چند است؟',
            visual: chipTable(c),
            ...choice(n, [compact, chipValue(sw), n * 10, Math.floor(n / 10)]),
            explain: `هر مهره یک واحد به ستون خودش می‌دهد و ستونِ بی‌مهره «۰» می‌گیرد؛ پس عدد تو ${fmt(n)} است.`
          };
        }
        if (t === 1) {
          let me, hk;
          do { me = chipValue(throwChips(7)); hk = chipValue(throwChips(7)); } while (me === hk);
          return {
            prompt: 'هر دو مهره‌هایتان را انداختید. کدام عدد بزرگ‌تر است؟ روی عدد برنده بزن!',
            pair: ['عدد من', 'عدد حکیم'],
            options: [fmt(me), fmt(hk)],
            answer: me > hk ? 0 : 1,
            explain: cmpExplain(me, hk)
          };
        }
        const n = R(1000000, 9999999);
        const ds = digitsR(n);
        const cand = ds.map((d, p) => (d && p > 0 ? p : -1)).filter((p) => p > 0);
        const p = pick(cand);
        const d = ds[p];
        return {
          prompt: 'ارزش رقمِ رنگی چند است؟',
          visual: bigNumHL(n, p),
          ...choice(d * P10(p), [d * P10(p + 1), d * P10(p - 1), d, d * P10(p + 2)]),
          explain: `رقم ${fa(d)} در جایگاه «${PLACE[p]}» است؛ پس ارزشش ${fmt(d * P10(p))} است.`
        };
      }
    },

    'times-ten': {
      title: 'ماشین جادویی ×۱۰',
      rule: 'عددها وارد ماشین می‌شوند. قبل از اینکه بیرون بیایند، حدس بزن چه شکلی می‌شوند! هر × ۱۰ یعنی رقم‌ها یک خانه به چپ.',
      gen(l) {
        const ops = l < 3 ? [['×', 10], ['×', 100], ['÷', 10]] : [['×', 10], ['×', 100], ['×', 1000], ['÷', 10], ['÷', 100], ['÷', 1000]];
        const [op, m] = pick(ops);
        const k = Math.round(Math.log10(m));
        const base = pick([R(2, 99), R(11, 99) * 10, R(101, 999)]);
        const a = op === '×' ? base : base * m;
        const res = op === '×' ? base * m : base;
        const label = `${op} ${fmt(m)}`;
        const why = op === '×' ? `${label} یعنی ${fa(k)} بار × ۱۰؛ رقم‌ها ${fa(k)} خانه به چپ می‌روند و ${fa(k)} صفر جلویشان می‌آید.` :
          `${label} یعنی ${fa(k)} بار ÷ ۱۰؛ ${fa(k)} صفر از آخر عدد برداشته می‌شود.`;
        if (l % 3 === 2) {
          const same = ops.filter(([o]) => o === op).map(([o, x]) => `${o} ${fmt(x)}`);
          const other = op === '×' ? `÷ ${fmt(m)}` : `× ${fmt(m)}`;
          return {
            prompt: 'ماشین روی این عدد چه کاری کرده است؟',
            visual: machine(a, '؟', res),
            ...choice(label, [...shuffle(same), other, `${op} ${fmt(m * 10)}`], (x) => x),
            explain: `${fmt(a)} ${label} = ${fmt(res)}. ${why}`
          };
        }
        return {
          prompt: 'چه عددی از ماشین بیرون می‌آید؟',
          visual: machine(a, label),
          ...choice(res, [res * 10, res / 10, res * 100, res / 100]),
          explain: `${fmt(a)} ${label} = ${fmt(res)}. ${why}`
        };
      }
    },

    'bundles-axis': {
      title: 'شکار دسته‌ها و فلش‌ها',
      rule: 'دسته‌های ده‌تایی، صدتایی و هزارتایی را بشمار و بگو فلشِ روی محور چه عددی را نشان می‌دهد.',
      gen(l) {
        if (l % 2 === 0) {
          const B = pick(l < 4 ? [10, 100, 1000] : [100, 1000, 10000, 1000000]);
          const k = pick([R(12, 99), R(101, 999), R(11, 99) * 10]);
          const N = k * B;
          const z = Math.round(Math.log10(B));
          return {
            prompt: `در عدد ${fmt(N)} چند تا «${fmt(B)}تایی» هست؟`,
            visual: bigNum(N),
            ...choice(k, [k * 10, k / 10, k * 100, N / 10]),
            explain: `${fmt(N)} ÷ ${fmt(B)} = ${fmt(k)}؛ کافی است ${fa(z)} صفر از آخر عدد برداری.`
          };
        }
        const step = pick(l < 4 ? [1000, 10000] : [10000, 100000, 1000000]);
        const labelAt = pick([1, 2]);
        let m;
        do { m = R(3, 9); } while (m === labelAt);
        const v = m * step;
        return {
          prompt: 'فلش روی محور چه عددی را نشان می‌دهد؟',
          visual: axis(step, labelAt, m),
          ...choice(v, [(m + 1) * step, (m - 1) * step, v * 10, m * labelAt * step]),
          explain: `هر خانه ${fmt(step)} است${labelAt === 2 ? ` (چون ${fmt(2 * step)} دو خانه است)` : ''}؛ فلش روی خانهٔ ${fa(m)} است: ${fa(m)} × ${fmt(step)} = ${fmt(v)}.`
        };
      }
    },

    'add-compare': {
      title: 'ترازوی غول‌ها',
      rule: 'عددِ سنگین‌تر را روی ترازو پیدا کن و حساب‌های ذهنی را سریع و دقیق انجام بده.',
      gen(l) {
        const t = l % 3;
        if (t === 0 || t === 1) {
          let a, b;
          if (t === 1 && l > 2) { const z = R(4, 5); a = R(1, 3) * P10(z); b = P10(z) - R(1, 9) * (Math.random() < 0.5 ? 1 : 10) - 1; }
          else [a, b] = twins(R(5, 7));
          if (Math.random() < 0.5) [a, b] = [b, a];
          return {
            prompt: 'کدام عدد سنگین‌تر (بزرگ‌تر) است؟ روی آن بزن!',
            pair: ['کفهٔ راست', 'کفهٔ چپ'],
            options: [fmt(a), fmt(b)],
            answer: a > b ? 0 : 1,
            explain: cmpExplain(a, b)
          };
        }
        const plus = Math.random() < 0.55;
        let a = sparse(5, R(2, 3)), b = sparse(5, R(2, 3));
        if (!plus && b > a) [a, b] = [b, a];
        if (!plus && a === b) a += 100000;
        const res = plus ? a + b : a - b;
        return {
          prompt: `${fmt(a)} ${plus ? '+' : '−'} ${fmt(b)} = ؟`,
          visual: '',
          ...choice(res, [plus ? noCarryAdd(a, b) : noBorrowSub(a, b), res + 10000, res - 1000, res + 100000, res * 10]),
          explain: `رقم‌های هم‌جایگاه را زیر هم بنویس و از یکان شروع کن${plus ? '؛ اگر جمع ستونی از ۹ بیشتر شد، یک دسته به ستون بعدی ببر' : '؛ اگر رقم بالا کم بود، از ستون بعدی قرض بگیر'}. جواب: ${fmt(res)}.`
        };
      }
    },

    'zeros': {
      title: 'کارخانهٔ صفرها',
      rule: 'اول رقم‌ها را ضرب یا تقسیم کن، بعد صفرها را بشمار. یک صفر کم یا زیاد، کل جواب را خراب می‌کند!',
      gen(l) {
        const d1 = pick(l < 3 ? [2, 3, 4, 5, 6, 8] : [2, 3, 4, 5, 6, 7, 8, 9, 12, 15, 25]);
        const d2 = pick([2, 3, 4, 5, 6, 8]);
        const z1 = R(1, 3), z2 = R(1, l < 3 ? 2 : 3);
        if (l % 2 === 0) {
          const a = d1 * P10(z1), b = d2 * P10(z2), res = a * b;
          return {
            prompt: `${fmt(a)} × ${fmt(b)} = ؟`,
            visual: '',
            ...choice(res, [res * 10, res / 10, res * 100, d1 * d2 * P10(Math.max(z1, z2))]),
            explain: `${fa(d1)} × ${fa(d2)} = ${fmt(d1 * d2)}؛ حالا ${fa(z1 + z2)} صفر (${fa(z1)} + ${fa(z2)}) جلویش بگذار: ${fmt(res)}.`
          };
        }
        const res = d1 * P10(z1), b = d2 * P10(z2), a = res * b;
        return {
          prompt: `${fmt(a)} ÷ ${fmt(b)} = ؟`,
          visual: '',
          ...choice(res, [res * 10, res / 10, d1 * P10(z1 + z2), res * 100]),
          explain: `از هر دو عدد ${fa(z2)} صفر خط بزن: ${fmt(a / P10(z2))} ÷ ${fa(d2)} = ${fmt(res)}.`
        };
      }
    },

    'billion': {
      title: 'برج میلیارد',
      rule: 'پله‌پله تا قلهٔ میلیارد برو! هر جواب درست یعنی یک طبقه بالاتر.',
      gen() {
        const T = [
          () => ({ prompt: 'یک میلیارد چند تا «یک میلیون» است؟', visual: bigNum(1e9), ...choice(1000, [100, 10000, 1000000]), explain: 'یک میلیارد = ۱۰۰۰ میلیون؛ یعنی هزار تا یک میلیون کنار هم.' }),
          () => ({ prompt: 'یک میلیارد چند تا «هزار» است؟', visual: bigNum(1e9), ...choice(1000000, [1000, 100000, 10000000]), explain: 'اگر سه صفرِ آخرِ ۱٬۰۰۰٬۰۰۰٬۰۰۰ را برداریم، ۱٬۰۰۰٬۰۰۰ می‌ماند؛ پس یک میلیون تا هزارتایی.' }),
          () => ({ prompt: '«یک میلیارد» را با رقم بنویسیم، چند صفر دارد؟', visual: '', ...choice(9, [6, 8, 10, 12], fa), explain: 'یک میلیارد = ۱٬۰۰۰٬۰۰۰٬۰۰۰؛ سه دستهٔ سه‌تایی صفر، یعنی ۹ صفر.' }),
          () => { const k = pick([10, R(2, 9), R(11, 15)]); const r = k * 1e8; return { prompt: `${fa(k)} تا «صد میلیون» چند می‌شود؟`, visual: '', ...choice(r, [r * 10, r / 10, k * 1e7]), explain: `${fa(k)} × ۱۰۰٬۰۰۰٬۰۰۰ = ${fmt(r)}${k === 10 ? '؛ یعنی دقیقاً یک میلیارد!' : '.'}` }; },
          () => { const X = R(5, 9) * 100; const Y = 1000 - X + R(0, 4) * 100; const r = (X + Y) * 1e6; return { prompt: `${fmt(X)} میلیون + ${fmt(Y)} میلیون = ؟`, visual: '', ...choice(r, [(X + Y) * 1e5, (X + Y) * 1e7, r + 1e8]), explain: `${fmt(X)} + ${fmt(Y)} = ${fmt(X + Y)} میلیون؛ هر ۱۰۰۰ میلیون یک میلیارد است، پس می‌شود ${fmt(r)}.` }; },
          () => { const s = pick([1e7, 1e6, 1e8]); const a = 1e9 - s * R(2, 4); return { prompt: 'الگو را ادامه بده؛ عدد بعدی چیست؟', visual: `<div class="ar-seq" dir="ltr">${fmt(a)} ، ${fmt(a + s)} ، ${fmt(a + 2 * s)} ، ؟</div>`, ...choice(a + 3 * s, [a + 2 * s + s / 10, a + 2 * s + s * 10, a + 4 * s]), explain: `هر بار ${fmt(s)} اضافه می‌شود: ${fmt(a + 2 * s)} + ${fmt(s)} = ${fmt(a + 3 * s)}.` }; },
          () => ({ prompt: '۱٬۰۰۰٬۰۰۰٬۰۰۰ − ۱ = ؟', visual: '', ...choice(999999999, [99999999, 9999999999, 999999990]), explain: 'عددِ قبل از یک میلیارد، بزرگ‌ترین عدد ۹ رقمی است: ۹۹۹٬۹۹۹٬۹۹۹.' }),
          () => { const [note, cnt] = pick([[500000, 2000], [100000, 10000], [1000000, 1000], [200000, 5000]]); return { prompt: `چند تا چک‌پول ${fmt(note)} ریالی می‌شود یک میلیارد ریال؟`, visual: '', ...choice(cnt, [cnt * 10, cnt / 10, cnt * 100]), explain: `۱٬۰۰۰٬۰۰۰٬۰۰۰ ÷ ${fmt(note)} = ${fmt(cnt)}.` }; }
        ];
        return pick(T)();
      }
    },

    'read-write': {
      title: 'رمزخوان عددها',
      rule: 'عددهای غول‌پیکر را از حروف به رقم و از رقم به حروف برگردان. حواست به صفرهای جاافتاده باشد!',
      gen(l) {
        const b = l < 2 ? 0 : R(1, 9);
        const m = pick([R(1, 9) * 100, R(10, 99), R(100, 999), R(1, 9)]);
        const th = pick([0, R(1, 99), R(1, 9) * 100, R(100, 999)]);
        const n = b * 1e9 + m * 1e6 + th * 1e3;
        const variants = [
          th > 0 && th < 100 ? n - th * 1e3 + th * 1e4 : null,
          m < 100 ? n - m * 1e6 + m * 1e7 : null,
          b ? b * 1e6 + m * 1e3 + th : n / 1000,
          th > 0 ? n - th * 1e3 + th : null,
          n * 10
        ];
        const t = l % 3;
        if (t === 0) {
          return { prompt: 'این عدد را با رقم چطور می‌نویسیم؟', visual: words(n), ...choice(n, variants), explain: `از چپ، رده‌به‌رده بنویس و هر ردهٔ خالی را «۰۰۰» بگذار: ${fmt(n)}.` };
        }
        if (t === 1) {
          const ws = variants.filter((v) => Number.isInteger(v) && v > 0 && v !== n).map((v) => K.words(v));
          return { prompt: 'این عدد چطور خوانده می‌شود؟', visual: bigNum(n), ...choice(K.words(n), ws, (x) => x), explain: `از چپ سه‌رقم‌سه‌رقم بخوان: «${K.words(n)}».` };
        }
        const ds = digitsR(n);
        const cand = ds.map((d, p) => (d ? p : -1)).filter((p) => p >= 3);
        const p = pick(cand);
        const cls = CLASS_NAME[Math.floor(p / 3)];
        return {
          prompt: 'رقمِ رنگی در کدام ردهٔ عدد است؟',
          visual: bigNumHL(n, p),
          ...choice(cls, CLASS_NAME.filter((c) => c !== cls), (x) => 'ردهٔ ' + x),
          explain: `از سمت راست سه‌رقم‌سه‌رقم جدا کن: یکان، هزار، میلیون، میلیارد. رقم رنگی در ردهٔ «${cls}» (جایگاه «${PLACE[p]}») است.`
        };
      }
    },

    'compare-axis': {
      title: 'مسابقهٔ محور میلیاردی',
      rule: 'بزرگ‌تر را پیدا کن و بگو هر عدد روی محور به کدام میلیارد نزدیک‌تر است.',
      gen(l) {
        const t = l % 3;
        if (t === 0) {
          let a, b;
          if (Math.random() < 0.5) { a = 1e9 + R(1, 999) * 1e3; b = R(990, 999) * 1e6 + R(100, 999) * 1e3; }
          else { const B = R(1, 8); a = B * 1e9 + R(100, 999) * 1e6; b = B * 1e9 + R(100, 999) * 1e6 + R(1, 999) * 1e3; if (Math.floor(a / 1e6) === Math.floor(b / 1e6)) b += 1e8; }
          if (Math.random() < 0.5) [a, b] = [b, a];
          return { prompt: 'کدام عدد بزرگ‌تر است؟ روی آن بزن!', pair: ['', ''], options: [fmt(a), fmt(b)], answer: a > b ? 0 : 1, explain: cmpExplain(a, b) };
        }
        if (t === 1) {
          const B = R(1, 8);
          let r;
          do { r = R(5, 95) * 10; } while (r > 440 && r < 560);
          const n = B * 1e9 + r * 1e6 + R(0, 9) * 1e5;
          const near = r < 500 ? 0 : 1;
          return {
            prompt: 'این عدد به کدام نزدیک‌تر است؟',
            visual: bigNum(n),
            options: [`${fa(B)} میلیارد`, `${fa(B + 1)} میلیارد`],
            answer: near,
            explain: `وسطِ ${fa(B)} و ${fa(B + 1)} میلیارد، عدد ${fmt(B * 1e9 + 5e8)} است؛ عدد ما ${near ? 'بیشتر' : 'کمتر'} از وسط است، پس به ${fa(B + near)} میلیارد نزدیک‌تر است.`
          };
        }
        const X = R(2, 9);
        const lo = X * 1e8, hi = (X + 1) * 1e8;
        const ok = lo + R(1, 99) * 1e6;
        return {
          prompt: `کدام عدد بین ${fmt(lo)} و ${fmt(hi)} است؟`,
          visual: '',
          ...choice(ok, [ok * 10, Math.round(ok / 10), hi + R(1, 9) * 1e7, lo - R(1, 9) * 1e7]),
          explain: `${fmt(ok)} از ${fmt(lo)} بیشتر و از ${fmt(hi)} کمتر است؛ عددهای دیگر یا رقم‌هایشان بیشتر/کمتر است یا بیرون از این بازه‌اند.`
        };
      }
    },

    'rounding': {
      title: 'قیچی طلایی',
      rule: 'رقم‌های اضافه را با قیچی ببُر! تا رقمِ گفته‌شده نگه دار و رقم‌های سمت راستش را صفر کن (مثل صفحهٔ ۲۳ کتاب).',
      gen(l) {
        const places = l < 3 ? [[1e6, 'یک میلیون'], [1e5, 'صد هزار']] : [[1e5, 'صد هزار'], [1e6, 'یک میلیون'], [1e7, 'ده میلیون'], [1e8, 'صد میلیون']];
        const [P, label] = pick(places);
        let n;
        do { n = R(Math.max(10, P / 1e5), 9999) * 1e6 + R(1, 999) * 1e3 + R(0, 999); } while (n % P === 0 || n < P * 10);
        const ans = Math.floor(n / P) * P;
        return {
          prompt: `${fmt(n)} را با «تقریب ${label}» بنویس.`,
          visual: '<div class="ar-scissor" aria-hidden="true">' + K.icon('rounding') + '</div>',
          ...choice(ans, [ans + P, Math.floor(n / (P * 10)) * P * 10, Math.floor(n / (P / 10)) * (P / 10), n]),
          explain: `تا رقمِ «${label}» نگه دار و همهٔ رقم‌های سمت راستش را صفر کن: ${fmt(ans)}.`
        };
      }
    },

    'problems': {
      title: 'بازار میلیاردی',
      rule: 'مسئله‌های واقعی زندگی با پول و جمعیت! صورت مسئله را دقیق بخوان و سریع حساب کن.',
      gen() {
        const T = [
          () => { const C = R(7, 9) * 100 + pick([50, 70, 20]); const D = R(5, Math.floor(C / 100) - 1) * 100; const r = C - D; return { prompt: `هزینهٔ ساخت مدرسه ${fmt(C)} میلیون تومان است و خیّران ${fmt(D)} میلیون تومان داده‌اند. چقدر دیگر لازم است؟`, ...choice(r, [C + D, r + 100, r * 10, r - 100], (x) => `${fmt(x)} میلیون تومان`), explain: `${fmt(C)} − ${fmt(D)} = ${fmt(r)} میلیون تومان.` }; },
          () => { const p = R(150, 450) * 1e6; const c = pick([10, 20, 30, 50, 100]); const r = p * c; return { prompt: `قیمت هر خودرو ${fmt(p)} ریال است. فروش ${fa(c)} خودرو چند ریال می‌شود؟`, ...choice(r, [r * 10, r / 10, p * (c + 10)]), explain: `${fmt(p)} × ${fa(c)} = ${fmt(r)} ریال.` }; },
          () => { const y = R(2, 9) * 1e5; const k = R(3, 9); const r = y * k; return { prompt: `کارخانه‌ای هر سال ${fmt(y)} تن کاغذ تولید می‌کند. در ${fa(k)} سال چند تن می‌شود؟`, ...choice(r, [r * 10, r / 10, y + k]), explain: `${fmt(y)} × ${fa(k)} = ${fmt(r)} تن.` }; },
          () => { const tot = R(2, 9) * 1e6; const note = pick([1e5, 5e4, 1e4]); const r = tot / note; return { prompt: `چند تا اسکناس ${fmt(note)} تومانی می‌شود ${fmt(tot)} تومان؟`, ...choice(r, [r * 10, r / 10, r * 2]), explain: `${fmt(tot)} ÷ ${fmt(note)} = ${fmt(r)}.` }; },
          () => { const T = R(12, 99) * 1e5; return { prompt: `قیمت یک دوچرخه ${fmt(T)} تومان است. چند ریال می‌شود؟`, ...choice(T * 10, [T * 100, T, T / 10]), explain: `هر تومان ۱۰ ریال است؛ یک صفر اضافه کن: ${fmt(T * 10)} ریال.` }; },
          () => { const a = R(10, 90) * 1e6 + R(1, 9) * 1e5; const b = R(10, 90) * 1e6 + R(1, 9) * 1e5; const r = a + b; return { prompt: `جمعیت دو کشور تقریباً ${fmt(a)} و ${fmt(b)} نفر است. روی هم چند نفر می‌شوند؟`, ...choice(r, [r + 1e6, r - 1e5, noCarryAdd(a, b), r * 10]), explain: `${fmt(a)} + ${fmt(b)} = ${fmt(r)} نفر.` }; }
        ];
        return { visual: '', ...pick(T)() };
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
          <span class="ar-hero-ic" aria-hidden="true">${K.icon(stage.id)}</span>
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
      root.AdadArcade._last = q;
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

  root.AdadArcade = { mount, GAMES, ids: Object.keys(GAMES) };
})(window);
