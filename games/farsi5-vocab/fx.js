/* واژه‌ستان فارسی پنجم — جلوه‌های حرکتی (۵ب)
   ─ نقشهٔ سفر واژه‌ها (HakimTrip + VocabTrip) بالای تب «درس به درس»
   ─ آسمان متحرک داشبورد: قالیچهٔ پرنده، حرف‌های شناور، ستاره‌ها و شمارش حلقهٔ پیشرفت
   ─ آیکون‌های متحرک SVG برای ۹ بازی
   ─ هنگام بازی: فوران ستاره و حرف از جای پاسخ درست، پرش سوار قالیچه، لرزش در پاسخ نادرست
   ─ پایان مرحله: پرتوهای چرخان، روبان آفرین، آتش‌بازی، شمارش عددها، درخشش دروازهٔ دانایی و پیوند به نقشه
   همه‌چیز aria-hidden است، کلیک نمی‌گیرد و با «کاهش حرکت» خاموش می‌شود.
   صفحه فقط سه قلاب دارد: VocabFX.answer(ok, streak)، VocabFX.finish(info)، VocabFX.tab(id) */
(function (g) {
  'use strict';
  if (g.VocabFX) return;
  const d = g.document;
  const $ = (id) => d.getElementById(id);
  const fa = (v) => String(v ?? '').replace(/\d/g, (x) => '۰۱۲۳۴۵۶۷۸۹'[x]);
  const reduced = () => {
    try {
      return (g.matchMedia && g.matchMedia('(prefers-reduced-motion: reduce)').matches) ||
        d.documentElement.getAttribute('data-motion') === 'reduced' || (d.body && d.body.getAttribute('data-motion') === 'reduced');
    } catch (e) { return false; }
  };
  /* App در صفحه با const تعریف شده و روی window نیست */
  const app = () => { try { return typeof App !== 'undefined' ? App : (g.App || null); } catch (e) { return g.App || null; } };
  const sfx = (k) => { try { if (typeof SoundFX !== 'undefined' && SoundFX[k]) SoundFX[k](); } catch (e) { /* */ } };
  const LETTERS = ['آ', 'ب', 'پ', 'ت', 'ج', 'د', 'ر', 'س', 'ش', 'ک', 'گ', 'م', 'ن', 'و', 'ه', 'ی', 'ژ', 'ف'];
  const COLORS = ['#f5b942', '#a78bfa', '#22c55e', '#38bdf8', '#f472b6', '#fb923c'];

  /* ═════════════ ۱) نقشهٔ سفر واژه‌ها ═════════════ */
  const FOLD_KEY = 'hk_farsi5_vocab_map_fold';
  let trip = null, sig = '', cache = {};
  const lessonData = (stage) => cache[String(stage + 1)] || { total: 0, easy: 0, best: -1, plays: 0, title: 'درس ' + fa(stage + 1), sample: [], pages: '' };
  function starsOf(D) {
    const p = D.total ? D.easy / D.total : 0;
    const a = p >= 1 ? 3 : p >= 0.66 ? 2 : p >= 0.33 ? 1 : 0;
    const b = D.best >= 90 ? 3 : D.best >= 70 ? 2 : D.best >= 50 ? 1 : 0;
    return Math.max(a, b);
  }
  /* «درس ۱۸» در کتاب نیست؛ ایستگاه آخر «گنجینه» است */
  const patchBank = (html) => String(html).replace(/درس ۱۸[،:]/g, 'گنجینهٔ واژه‌ها:').replace(/>۱۸<\/text>/g, '>★</text>');
  function tripCfg() {
    return g.VocabTrip({
      info: (stage) => {
        const D = lessonData(stage);
        return {
          locked: false, seen: D.easy > 0 || D.plays > 0, solved: D.easy, total: D.total, stars: starsOf(D), won: D.best >= 50,
          title: String(D.title || '').replace(/درس\s*[۰-۹0-9]+\s*[:：]\s*/, ''), pages: D.pages,
          topic: D.sample && D.sample.length ? 'نمونه‌ها: ' + D.sample.join('، ') + (D.total > D.sample.length ? ' و…' : '') : ''
        };
      },
      status: (stage) => {
        const D = lessonData(stage);
        return fa(D.easy) + ' از ' + fa(D.total) + ' واژه را بلدی · ' + (D.best >= 0 ? 'بهترین بازی: ' + fa(D.best) + '٪' : 'هنوز بازی این درس را انجام نداده‌ای');
      },
      open: (stage) => { const A = app(); if (A && A.openLessonFromMap) A.openLessonFromMap(String(stage + 1)); },
      tone: (k) => sfx(k === 'win' ? 'correct' : k === 'err' ? 'wrong' : 'click'),
      sound: () => { try { return typeof SoundFX !== 'undefined' && SoundFX.isEnabled(); } catch (e) { return false; } },
      toast: (m) => { try { if (typeof showToast === 'function') showToast(m); } catch (e) { /* */ } },
      lockedNotice: () => {}
    });
  }
  function mountMap(force) {
    const host = $('vzTripMount');
    const A = app();
    if (!host || !g.HakimTrip || !g.VocabTrip || !A || typeof A.mapData !== 'function') return;
    let D;
    try { D = A.mapData(); } catch (e) { return; }
    const s = JSON.stringify(D);
    if (!force && s === sig && host.querySelector('#htWrap')) return;
    sig = s; cache = D;
    trip = g.HakimTrip.create(tripCfg());
    const folded = (() => { try { return g.localStorage.getItem(FOLD_KEY) === '1'; } catch (e) { return false; } })();
    host.classList.toggle('is-folded', folded);
    host.innerHTML = patchBank(trip.render()) +
      '<div class="vzx-trip-bar">' +
        '<button type="button" class="vzx-trip-btn is-gold" id="vzxTripNext">🧞 ادامهٔ سفر</button>' +
        '<button type="button" class="vzx-trip-btn" id="vzxTripFold" aria-expanded="' + (!folded) + '" aria-controls="htWrap">' + (folded ? '🗺️ باز کردن نقشه' : '🗺️ جمع کردن نقشه') + '</button>' +
      '</div>';
    trip.mount(host);
    const card = host.querySelector('#htCard');
    if (card && g.MutationObserver) {
      new MutationObserver(() => {
        card.querySelectorAll('.ht-card-kicker').forEach((k) => { if (/درس ۱۸/.test(k.textContent)) k.textContent = k.textContent.replace(/درس ۱۸،?/, 'گنجینهٔ واژه‌ها،'); });
      }).observe(card, { childList: true, subtree: true });
      card.querySelectorAll('.ht-card-kicker').forEach((k) => { k.textContent = k.textContent.replace(/درس ۱۸،?/, 'گنجینهٔ واژه‌ها،'); });
    }
    $('vzxTripNext').onclick = () => { if (host.classList.contains('is-folded')) toggleFold(); trip.goNext(); };
    $('vzxTripFold').onclick = toggleFold;
  }
  function toggleFold() {
    const host = $('vzTripMount');
    if (!host) return;
    const f = !host.classList.contains('is-folded');
    host.classList.toggle('is-folded', f);
    try { g.localStorage.setItem(FOLD_KEY, f ? '1' : '0'); } catch (e) { /* */ }
    const b = $('vzxTripFold');
    if (b) { b.textContent = f ? '🗺️ باز کردن نقشه' : '🗺️ جمع کردن نقشه'; b.setAttribute('aria-expanded', String(!f)); }
    sfx('click');
  }
  /* پردهٔ ورود HakimTrip برای «درس ۱۸» هم نام گنجینه را نشان دهد */
  function watchCurtain() {
    if (!g.MutationObserver || !d.body) return;
    new MutationObserver((muts) => {
      muts.forEach((m) => m.addedNodes.forEach((n) => {
        if (n.nodeType === 1 && n.classList.contains('ht-curtain')) {
          const b = n.querySelector('b');
          if (b && /درس ۱۸/.test(b.textContent)) b.textContent = b.textContent.replace(/درس ۱۸،?/, 'گنجینهٔ واژه‌ها،');
        }
      }));
    }).observe(d.body, { childList: true });
  }

  /* ═════════════ ۲) آسمان متحرک داشبورد ═════════════ */
  const CARPET = '<svg viewBox="-46 -40 92 62" aria-hidden="true" focusable="false">' +
    '<g class="vzx-rug"><path d="M-40 6Q-20 0 0 6T40 6L36 16Q16 10 0 16T-36 16Z" fill="#b91c1c" stroke="#7f1d1d" stroke-width="1.4"/>' +
    '<path d="M-33 9Q-16 4 0 9T33 9" stroke="#fde68a" stroke-width="1.6" fill="none" stroke-dasharray="3 2"/>' +
    '<path d="M-40 6l-4 3M-38 11l-5 2M40 6l4 3M38 11l5 2" stroke="#fde68a" stroke-width="1.3" stroke-linecap="round"/></g>' +
    '<g class="vzx-rider"><circle cx="2" cy="-22" r="6.5" fill="#fcd9b6"/><path d="M-5 -26Q2 -36 9 -26Z" fill="#7c3aed"/><path d="M-6 4Q-7 -10 2 -14Q11 -10 10 4Z" fill="#2563eb"/>' +
    '<path d="M9 -8L18 -16" stroke="#2563eb" stroke-width="3" stroke-linecap="round"/><g transform="translate(19 -21)"><path d="M-6 -3H6V5H-6Z" fill="#fef3c7" stroke="#92400e" stroke-width="1"/><path d="M0 -3V5" stroke="#92400e"/></g></g></svg>';
  function heroSky() {
    const hero = $('vzHero');
    if (!hero || hero.querySelector('.vzx-hero-sky')) return;
    const sky = d.createElement('div');
    sky.className = 'vzx-hero-sky';
    sky.setAttribute('aria-hidden', 'true');
    const stars = Array.from({ length: 16 }, (_, i) => `<i class="vzx-star" style="right:${(i * 37) % 100}%;top:${(i * 53) % 90 + 4}%;animation-delay:-${(i * 0.6) % 3}s"></i>`).join('');
    const letters = Array.from({ length: 12 }, (_, i) => `<b class="vzx-fl" style="right:${(i * 29 + 7) % 96}%;animation-delay:-${(i * 1.7) % 14}s;animation-duration:${12 + (i % 4) * 2.5}s;color:${COLORS[i % COLORS.length]}">${LETTERS[(i * 5) % LETTERS.length]}</b>`).join('');
    sky.innerHTML = stars + letters + `<div class="vzx-hero-carpet"><div class="vzx-hero-carpet-b">${CARPET}<span class="vzx-dust"></span></div></div>`;
    hero.insertBefore(sky, hero.firstChild);
  }
  function ringCountUp() {
    const fg = $('vzRingFg'), txt = $('vzRingPct');
    if (!fg || !txt || reduced()) return;
    const final = fg.getAttribute('stroke-dasharray') || '0 100';
    const pct = parseFloat(final) || 0;
    if (pct <= 0) return;
    fg.style.transition = 'none';
    fg.setAttribute('stroke-dasharray', '0 100');
    void fg.getBoundingClientRect();
    fg.style.transition = '';
    setTimeout(() => {
      fg.setAttribute('stroke-dasharray', final);
      countText(txt, 0, pct, 1000, (v) => fa(Math.round(v)) + '٪');
    }, 450);
  }
  function countText(el, from, to, ms, fmt) {
    const t0 = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - t0) / ms), e = 1 - Math.pow(1 - t, 3);
      el.textContent = fmt(from + (to - from) * e);
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  /* ═════════════ ۳) آیکون‌های متحرک ۹ بازی ═════════════ */
  const IC = {
    mcq: '<circle cx="32" cy="32" r="26" fill="#fee2e2" stroke="#dc2626" stroke-width="3"/><circle class="vzi-pulse" cx="32" cy="32" r="17" fill="#fff" stroke="#dc2626" stroke-width="3"/><circle cx="32" cy="32" r="8" fill="#dc2626"/>' +
      '<g class="vzi-arrow"><path d="M33 31L56 8" stroke="#7c2d12" stroke-width="3.4" stroke-linecap="round"/><path d="M52 4L60 4L60 12L56 8Z" fill="#f5b942" stroke="#b45309" stroke-width="1.2"/></g>',
    match: '<g class="vzi-link-a"><rect x="6" y="22" width="30" height="20" rx="10" fill="none" stroke="#0d9488" stroke-width="5"/></g><g class="vzi-link-b"><rect x="28" y="22" width="30" height="20" rx="10" fill="none" stroke="#f5b942" stroke-width="5"/></g>' +
      '<g class="vzi-spark"><path d="M32 8l2 5 5 2-5 2-2 5-2-5-5-2 5-2Z" fill="#facc15"/></g>',
    memory: '<g transform="rotate(-10 22 34)"><rect x="8" y="14" width="26" height="36" rx="5" fill="#7c3aed" stroke="#4c1d95" stroke-width="2"/><path d="M21 24l3 6 6 1-4.5 4 1 6-5.5-3-5.5 3 1-6-4.5-4 6-1Z" fill="#fde68a"/></g>' +
      '<g class="vzi-flip"><rect x="30" y="12" width="26" height="38" rx="5" fill="#fff7ed" stroke="#b45309" stroke-width="2"/><text x="43" y="38" text-anchor="middle" font-size="17" font-weight="900" fill="#b45309" font-family="Vazirmatn,Tahoma,sans-serif">آ</text></g>',
    fillblank: '<rect x="6" y="14" width="46" height="40" rx="6" fill="#fff" stroke="#94a3b8" stroke-width="2"/><path d="M12 26H40M12 36H22" stroke="#cbd5e1" stroke-width="3" stroke-linecap="round"/>' +
      '<path class="vzi-write" d="M25 36H46" stroke="#2563eb" stroke-width="3" stroke-linecap="round" stroke-dasharray="22" />' +
      '<g class="vzi-pen"><path d="M44 40L58 18L62 21L48 43L43 45Z" fill="#f5b942" stroke="#92400e" stroke-width="1.6"/><path d="M58 18L62 21" stroke="#dc2626" stroke-width="3"/></g>',
    bubbles: '<circle class="vzi-bub" style="animation-delay:0s" cx="22" cy="44" r="12" fill="#bae6fd" fill-opacity=".7" stroke="#0284c7" stroke-width="2"/><circle class="vzi-bub" style="animation-delay:-.8s" cx="42" cy="34" r="9" fill="#ddd6fe" fill-opacity=".7" stroke="#7c3aed" stroke-width="2"/>' +
      '<circle class="vzi-bub" style="animation-delay:-1.6s" cx="34" cy="16" r="6" fill="#fbcfe8" fill-opacity=".8" stroke="#db2777" stroke-width="2"/><path d="M16 38q3 -5 8 -5" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round"/>' +
      '<text x="22" y="49" text-anchor="middle" font-size="12" font-weight="900" fill="#075985" font-family="Vazirmatn,Tahoma,sans-serif">ب</text>',
    scramble: '<g class="vzi-pz-a"><path d="M8 14H26Q26 8 31 8Q36 8 36 14H36V30Q42 30 42 35Q42 40 36 40V40H8Z" fill="#22c55e" stroke="#166534" stroke-width="2"/></g>' +
      '<g class="vzi-pz-b"><path d="M38 24H58V54H24V42Q30 42 30 37Q30 32 24 32V24Z" fill="#f5b942" stroke="#b45309" stroke-width="2"/><text x="44" y="46" text-anchor="middle" font-size="13" font-weight="900" fill="#7c2d12" font-family="Vazirmatn,Tahoma,sans-serif">ژ</text></g>',
    speed: '<circle cx="30" cy="36" r="22" fill="#fef9c3" stroke="#ca8a04" stroke-width="3"/><path d="M26 10h8M30 10v4" stroke="#ca8a04" stroke-width="3" stroke-linecap="round"/>' +
      '<g class="vzi-hand"><path d="M30 36V20" stroke="#7c2d12" stroke-width="3" stroke-linecap="round"/></g><circle cx="30" cy="36" r="3" fill="#7c2d12"/>' +
      '<path class="vzi-bolt" d="M46 6L34 30H44L38 56L58 24H47L54 6Z" fill="#facc15" stroke="#a16207" stroke-width="2" stroke-linejoin="round"/>',
    millionaire: '<g class="vzi-crown"><path d="M8 46L12 18L24 32L32 12L40 32L52 18L56 46Z" fill="#f5b942" stroke="#92400e" stroke-width="2.4" stroke-linejoin="round"/><rect x="8" y="46" width="48" height="8" rx="3" fill="#d97706" stroke="#92400e" stroke-width="2"/>' +
      '<circle cx="32" cy="38" r="4" fill="#dc2626"/><circle cx="19" cy="40" r="3" fill="#2563eb"/><circle cx="45" cy="40" r="3" fill="#16a34a"/></g>' +
      '<path class="vzi-glint" style="animation-delay:-.4s" d="M12 10l1.5 3.5 3.5 1.5-3.5 1.5L12 20l-1.5-3.5L7 15l3.5-1.5Z" fill="#fff7d6"/><path class="vzi-glint" d="M54 6l1.2 2.8 2.8 1.2-2.8 1.2L54 14l-1.2-2.8L50 10l2.8-1.2Z" fill="#fff7d6"/>',
    scale: '<path d="M32 12V54M20 56H44" stroke="#475569" stroke-width="3.4" stroke-linecap="round"/><circle cx="32" cy="11" r="3.4" fill="#f5b942"/>' +
      '<g class="vzi-beam"><path d="M10 18H54" stroke="#0f766e" stroke-width="3.4" stroke-linecap="round"/>' +
      '<g><path d="M10 18L4 34M10 18L16 34" stroke="#64748b" stroke-width="1.4"/><path d="M2 34H18Q16 42 10 42Q4 42 2 34Z" fill="#22c55e"/><text x="10" y="40" text-anchor="middle" font-size="7" font-weight="900" fill="#fff" font-family="Vazirmatn,Tahoma,sans-serif">=</text></g>' +
      '<g><path d="M54 18L48 34M54 18L60 34" stroke="#64748b" stroke-width="1.4"/><path d="M46 34H62Q60 42 54 42Q48 42 46 34Z" fill="#ef4444"/><text x="54" y="40" text-anchor="middle" font-size="7" font-weight="900" fill="#fff" font-family="Vazirmatn,Tahoma,sans-serif">≠</text></g></g>'
  };
  function gameIcons() {
    d.querySelectorAll('.game-select-card.vz-game').forEach((card) => {
      const btn = card.querySelector('[onclick*="startGame"]');
      const m = btn && /startGame\('(\w+)'/.exec(btn.getAttribute('onclick') || '');
      const circ = card.querySelector('.game-icon-circle');
      if (!m || !circ || !IC[m[1]] || circ.querySelector('svg')) return;
      circ.classList.add('vzx-ic', 'vzx-ic-' + m[1]);
      circ.innerHTML = '<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">' + IC[m[1]] + '</svg>';
    });
  }

  /* ═════════════ ۴) هنگام بازی ═════════════ */
  let lastTap = null, lastTapAt = 0;
  d.addEventListener('pointerdown', (e) => {
    const t = e.target && e.target.closest ? e.target.closest('button, [role="button"], .memory-card, .vz-bubble, .scramble-tile, .match-item') : null;
    if (t) { lastTap = t; lastTapAt = Date.now(); }
  }, true);
  function fxLayer() {
    let l = $('vzxFx');
    if (!l) { l = d.createElement('div'); l.id = 'vzxFx'; l.className = 'vzx-fx'; l.setAttribute('aria-hidden', 'true'); d.body.appendChild(l); }
    return l;
  }
  function burstAt(x, y, n, big) {
    if (reduced()) return;
    const L = fxLayer();
    for (let i = 0; i < n; i++) {
      const p = d.createElement('i');
      const a = (Math.PI * 2 * i) / n + Math.random() * 0.5, r = (big ? 90 : 52) + Math.random() * (big ? 70 : 34);
      const isLetter = i % 3 === 0;
      p.className = 'vzx-p' + (isLetter ? ' is-letter' : '');
      p.textContent = isLetter ? LETTERS[Math.floor(Math.random() * LETTERS.length)] : (i % 3 === 1 ? '★' : '✦');
      p.style.cssText = `left:${x}px;top:${y}px;--dx:${Math.round(Math.cos(a) * r)}px;--dy:${Math.round(Math.sin(a) * r - 20)}px;--r:${Math.round(Math.random() * 300 - 150)}deg;color:${COLORS[i % COLORS.length]};font-size:${isLetter ? 15 + Math.random() * 6 : 11 + Math.random() * 9}px;animation-delay:${Math.round(Math.random() * 60)}ms`;
      L.appendChild(p);
      setTimeout(() => p.remove(), 1200);
    }
  }
  function ringAt(x, y, color) {
    if (reduced()) return;
    const r = d.createElement('i');
    r.className = 'vzx-ring';
    r.style.cssText = `left:${x}px;top:${y}px;border-color:${color || '#f5b942'}`;
    fxLayer().appendChild(r);
    setTimeout(() => r.remove(), 800);
  }
  function journeyClass(cls, ms) {
    const j = $('vzJourney');
    if (!j || reduced()) return;
    j.classList.remove(cls); void j.offsetWidth; j.classList.add(cls);
    setTimeout(() => j.classList.remove(cls), ms);
  }
  function answer(ok, streak) {
    const stage = $('gameStageContent');
    let el = lastTap && Date.now() - lastTapAt < 2500 && stage && stage.contains(lastTap) ? lastTap : null;
    if (!el && stage) el = stage.querySelector('.correct, .matched, .quiz-target-word');
    const r = el && el.getBoundingClientRect ? el.getBoundingClientRect() : null;
    const x = r ? r.left + r.width / 2 : g.innerWidth / 2, y = r ? r.top + r.height / 2 : g.innerHeight / 2;
    if (ok) {
      burstAt(x, y, streak >= 5 ? 16 : 11, streak >= 5);
      ringAt(x, y, streak >= 5 ? '#f472b6' : '#f5b942');
      journeyClass('vzx-hop', 700);
    } else {
      ringAt(x, y, '#ef4444');
      journeyClass('vzx-oops', 650);
    }
  }

  /* ═════════════ ۵) جشن پایان مرحله ═════════════ */
  const RIBBON = (p) => p >= 90 ? 'استادِ واژه‌ها!' : p >= 70 ? 'آفرین، درخشیدی!' : p >= 50 ? 'خوب بود؛ ادامه بده!' : 'تمرین بیشتر، پیروزیِ نزدیک!';
  function firework(host, x, y, delay) {
    setTimeout(() => {
      if (!host.isConnected) return;
      const f = d.createElement('span');
      f.className = 'vzx-fw';
      f.style.left = x + '%'; f.style.top = y + '%';
      const n = 16, col = COLORS[Math.floor(Math.random() * COLORS.length)];
      for (let i = 0; i < n; i++) {
        const a = (Math.PI * 2 * i) / n, r = 46 + Math.random() * 26;
        const s = d.createElement('i');
        s.style.cssText = `--dx:${Math.round(Math.cos(a) * r)}px;--dy:${Math.round(Math.sin(a) * r)}px;background:${i % 2 ? col : '#fff7d6'}`;
        f.appendChild(s);
      }
      host.appendChild(f);
      sfx('pop');
      setTimeout(() => f.remove(), 1500);
    }, delay);
  }
  function countStats(end) {
    end.querySelectorAll('.vz-stat-card > div:nth-child(2)').forEach((el, k) => {
      const final = el.textContent;
      const nums = [];
      final.replace(/[۰-۹]+/g, (m) => { nums.push(Number(m.replace(/[۰-۹]/g, (c) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(c)))); return m; });
      if (!nums.length) return;
      const t0 = performance.now() + 300 + k * 120, ms = 1100;
      const step = (now) => {
        const t = Math.max(0, Math.min(1, (now - t0) / ms)), e = 1 - Math.pow(1 - t, 3);
        let i = 0;
        el.textContent = final.replace(/[۰-۹]+/g, (m) => {
          const v = nums[i++];
          /* «۴ از ۱۰»: فقط عدد اول می‌شمارد، مخرج ثابت می‌ماند */
          return fa(i === 2 && /از/.test(final) ? v : Math.round(v * e));
        });
        if (t < 1) requestAnimationFrame(step);
        else el.textContent = final;
      };
      requestAnimationFrame(step);
    });
  }
  function finish(info) {
    const end = d.querySelector('#gameStageContent .vz-end');
    if (!end) return;
    const p = Number(info && info.percent) || 0;
    end.classList.add('vzx-end');
    const trophy = end.querySelector('.vz-trophy');
    if (trophy && !end.querySelector('.vzx-rays')) {
      const wrap = d.createElement('div');
      wrap.className = 'vzx-trophy-wrap' + (p >= 90 ? ' is-gold' : p >= 70 ? ' is-silver' : '');
      wrap.innerHTML = '<svg class="vzx-rays" viewBox="-100 -100 200 200" aria-hidden="true" focusable="false">' +
        Array.from({ length: 16 }, (_, i) => `<path d="M0 0L${(Math.cos((i * Math.PI) / 8 - 0.09) * 100).toFixed(1)} ${(Math.sin((i * Math.PI) / 8 - 0.09) * 100).toFixed(1)}L${(Math.cos((i * Math.PI) / 8 + 0.09) * 100).toFixed(1)} ${(Math.sin((i * Math.PI) / 8 + 0.09) * 100).toFixed(1)}Z"/>`).join('') +
        '</svg><span class="vzx-halo"></span>';
      trophy.parentNode.insertBefore(wrap, trophy);
      wrap.appendChild(trophy);
    }
    const starsBox = end.querySelector('.vz-stars');
    if (starsBox && !end.querySelector('.vzx-ribbon')) {
      const rb = d.createElement('div');
      rb.className = 'vzx-ribbon' + (p < 50 ? ' is-soft' : '');
      rb.innerHTML = '<span>' + RIBBON(p) + '</span>';
      starsBox.insertAdjacentElement('afterend', rb);
      if (!reduced()) {
        const earned = Number(info && info.stars) || 0;
        [350, 550, 750].slice(0, p >= 50 ? earned : 0).forEach((ms) => setTimeout(() => sfx('pop'), ms + 300));
      }
    }
    /* پیوند به نقشه: بازیِ یک یا دو درس، ستارهٔ ایستگاه همان درس را در نقشه به‌روز می‌کند */
    const ls = (info && info.lessons ? info.lessons : []).map(String);
    if (p >= 50 && ls.length && ls.length <= 2 && $('vzTripMount') && g.HakimTrip && !end.querySelector('.vzx-map-link')) {
      const names = ls.map((l) => l === '18' ? 'گنجینهٔ واژه‌ها' : 'درس ' + fa(l)).join(' و ');
      const box = d.createElement('div');
      box.className = 'vzx-map-link';
      box.innerHTML = '<span>⭐ ستاره‌های ایستگاه «' + names + '» در نقشهٔ سفر واژه‌ها به‌روز شد.</span><button type="button" class="vzx-trip-btn is-gold">🗺️ دیدن نقشه</button>';
      box.querySelector('button').onclick = () => {
        const A = app();
        if (A && A.quitToGamesLobby) A.quitToGamesLobby();
        if (A && A.switchTab) A.switchTab('lessons');
        setTimeout(() => { const m = $('vzTripMount'); if (m && m.scrollIntoView) m.scrollIntoView({ block: 'start', behavior: reduced() ? 'auto' : 'smooth' }); }, 120);
      };
      const title = end.querySelector('.vz-end-title');
      if (title && title.nextElementSibling) title.nextElementSibling.insertAdjacentElement('afterend', box);
    }
    if (reduced()) return;
    countStats(end);
    if (p >= 50) {
      const shots = p >= 90 ? [[18, 18], [80, 14], [50, 6], [30, 30], [70, 28], [12, 40], [88, 38]] : p >= 70 ? [[20, 18], [78, 14], [50, 8], [34, 32]] : [[24, 18], [74, 16]];
      shots.forEach(([x, y], i) => firework(end, x, y, 500 + i * 380));
    }
    if (p >= 90) letterRain(end);
    /* دروازهٔ دانایی: درخشش و پرتو هنگام رسیدن قالیچه */
    setTimeout(() => {
      const j = $('vzJourney');
      if (!j || j.querySelector('.vzx-gate-flash')) return;
      const gEl = j.querySelector('.vz-j-gate');
      const jr = j.getBoundingClientRect(), gr = gEl && gEl.getBoundingClientRect ? gEl.getBoundingClientRect() : null;
      const s = d.createElement('span');
      s.className = 'vzx-gate-flash' + (p >= 50 ? ' is-gold' : '');
      if (gr && jr.width) { s.style.left = (gr.left - jr.left + gr.width / 2) + 'px'; s.style.top = (gr.top - jr.top + gr.height / 2) + 'px'; }
      j.appendChild(s);
    }, 950);
  }
  function letterRain(host) {
    for (let i = 0; i < 18; i++) {
      const b = d.createElement('b');
      b.className = 'vzx-rain';
      b.textContent = LETTERS[(i * 7) % LETTERS.length];
      b.style.cssText = `left:${(i * 53) % 96 + 2}%;animation-delay:${(i % 6) * 0.25 + Math.floor(i / 6) * 0.5}s;color:${COLORS[i % COLORS.length]}`;
      host.appendChild(b);
      setTimeout(() => b.remove(), 4200);
    }
  }

  /* ═════════════ راه‌اندازی ═════════════ */
  function tab(id) {
    const panel = $('panel-lessons');
    if (id === 'lessons' && panel && panel.classList.contains('active')) mountMap(false);
  }
  function boot() {
    heroSky();
    gameIcons();
    watchCurtain();
    const lessonsOn = $('panel-lessons') && $('panel-lessons').classList.contains('active');
    if (lessonsOn) mountMap(false);
    ringCountUp();
  }
  g.VocabFX = { answer, finish, tab, mountMap, burstAt, _icons: IC };
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', () => setTimeout(boot, 60));
  else setTimeout(boot, 60);
})(window);
