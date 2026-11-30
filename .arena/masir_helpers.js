  /* ───── داده‌های مشترک حکیم: جلسه‌ها، مهرهای چالش روزانه و نام سراسری دانش‌آموز ───── */
  const FAM = window.HakimFamily || null;
  const DEFAULT_NAME = 'پژوهشگر حکیمستان';
  function globalName() { try { return (window.HakimStudent && window.HakimStudent.name('')) || ''; } catch (e) { return ''; } }
  function dayStr(d) { const z = new Date(d.getTime() - d.getTimezoneOffset() * 60000); return z.toISOString().slice(0, 10); }
  function addDays(d, n) { const x = new Date(d); x.setDate(x.getDate() + n); return x; }
  const WEEK_IDX = (d) => (d.getDay() + 1) % 7; // شنبه = ۰
  const SHORT_MONTH = ['مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند', 'فروردین', 'اردیبهشت'];
  function pParts(d) {
    try {
      const f = new Intl.DateTimeFormat('en-US-u-ca-persian', { year: 'numeric', month: 'numeric', day: 'numeric' }).formatToParts(d);
      const g = (t) => parseInt((f.find((p) => p.type === t) || {}).value, 10) || 0;
      return { y: g('year'), m: g('month'), d: g('day') };
    } catch (e) { return { y: 0, m: 0, d: 0 }; }
  }
  function faDate(day, opt) { try { return new Intl.DateTimeFormat('fa-IR-u-ca-persian', opt || { day: 'numeric', month: 'long' }).format(new Date(day + 'T12:00:00')); } catch (e) { return fa(day); } }

  /* سال تحصیلی: از ۱ مهر تا پایان اردیبهشت (بازهٔ میلادی با تقویم شمسی مرورگر پیدا می‌شود) */
  let SY = null;
  function schoolYear() {
    if (SY) return SY;
    const today = new Date(); today.setHours(12, 0, 0, 0);
    let start = null;
    for (let i = 0; i < 400; i++) { const d = addDays(today, -i), p = pParts(d); if (p.m === 7 && p.d === 1) { start = d; break; } }
    if (!start) return null;
    let end = null; const monthStarts = [0];
    for (let i = 1; i < 270; i++) {
      const p = pParts(addDays(start, i));
      if (p.d === 1) { if (p.m === 3) { end = addDays(start, i); break; } monthStarts.push(i); }
    }
    if (!end) return null;
    const total = Math.round((end - start) / 864e5), elapsed = Math.round((today - start) / 864e5);
    SY = { start, end, today, total, elapsed: Math.max(0, Math.min(total, elapsed)), frac: Math.max(0, Math.min(1, (elapsed + 0.5) / total)), monthStarts, over: elapsed >= total };
    return SY;
  }

  function gameStats() {
    const out = {};
    if (!FAM) return out;
    FAM.sessions().forEach((s) => {
      const o = out[s.g] || (out[s.g] = { n: 0, stars: 0, first: '', last: '', sec: 0 });
      o.n++; o.stars = Math.max(o.stars, Math.min(3, s.stars)); o.sec += s.dur;
      if (s.day) { if (!o.first || s.day < o.first) o.first = s.day; if (!o.last || s.day > o.last) o.last = s.day; }
    });
    return out;
  }

  const VAN_SVG = `<svg viewBox="0 0 120 70" aria-hidden="true" focusable="false">
    <ellipse cx="60" cy="64" rx="50" ry="4" fill="rgba(0,0,0,.18)"/>
    <g class="yr-van-body">
      <path d="M8 46V28c0-8 5-14 14-14h46c6 0 10 2 14 6l16 14c6 1 14 4 14 12v4c0 3-2 5-5 5H13c-3 0-5-2-5-5z" fill="#fcd34d" stroke="#92400e" stroke-width="2.5"/>
      <path d="M8 40h103" stroke="#f59e0b" stroke-width="5"/>
      <path d="M71 20h7c3 0 5 1 7 3l11 11H71z" fill="#bae6fd" stroke="#0c4a6e" stroke-width="2"/>
      <rect x="18" y="20" width="20" height="14" rx="3" fill="#bae6fd" stroke="#0c4a6e" stroke-width="2"/>
      <rect x="43" y="20" width="21" height="14" rx="3" fill="#bae6fd" stroke="#0c4a6e" stroke-width="2"/>
      <circle cx="28" cy="28" r="4.5" fill="#7c2d12"/><path d="M24 34c1-4 7-4 8 0z" fill="#1d4ed8"/>
      <circle cx="53" cy="28" r="4.5" fill="#fde68a" stroke="#7c2d12"/><path d="M48 25c2-4 8-4 10 0z" fill="#6d28d9"/>
      <rect x="104" y="40" width="7" height="5" rx="2" fill="#fff7c2"/>
      <text x="44" y="51" font-size="8" font-weight="900" fill="#7c2d12" font-family="Vazirmatn,sans-serif">حکیمستان</text>
    </g>
    <g class="yr-wh" style="transform-origin:28px 56px"><circle cx="28" cy="56" r="8" fill="#1f2937"/><circle cx="28" cy="56" r="3.5" fill="#e5e7eb"/><path d="M28 49v14M21 56h14" stroke="#9ca3af" stroke-width="1.5"/></g>
    <g class="yr-wh" style="transform-origin:92px 56px"><circle cx="92" cy="56" r="8" fill="#1f2937"/><circle cx="92" cy="56" r="3.5" fill="#e5e7eb"/><path d="M92 49v14M85 56h14" stroke="#9ca3af" stroke-width="1.5"/></g>
  </svg>`;

  function yearRoad(prog) {
    const sy = schoolYear();
    if (!sy) return '';
    const pct = Math.round(sy.frac * 100), left = sy.total - sy.elapsed;
    const curIdx = currentMonthIndex();
    const ms = sy.monthStarts.slice(0, 8).map((off, i) => {
      const cls = i < curIdx || sy.over ? 'past' : i === curIdx ? 'now' : '';
      const done = Boolean(state.checkedMonths[MONTHS[i] && MONTHS[i].id]);
      return `<span class="yr-ms ${cls} ${done ? 'done' : ''} ${i % 2 ? 'low' : ''}" style="--x:${(100 * off / sy.total).toFixed(2)}%"><i aria-hidden="true">${done ? '✓' : fa(i + 1)}</i><small>${SHORT_MONTH[i]}</small></span>`;
    }).join('');
    return `<section class="yr" aria-labelledby="yrTitle">
      <div class="yr-head">
        <h2 class="my-h2" id="yrTitle">🚐 جادهٔ سال تحصیلی <small>از ۱ مهر تا جشن پایان سال</small></h2>
        <div class="yr-chips">
          <span class="yr-chip"><b>${fa(pct)}٪</b> از سال گذشته</span>
          <span class="yr-chip">${sy.over ? 'سال تحصیلی تمام شد؛ تابستانت خوش! ☀️' : `<b>${fa(left)}</b> روز تا جشن پایان سال`}</span>
          <span class="yr-chip gold"><b>${fa(prog.activeCount)}</b> مهر در گذرنامه</span>
        </div>
      </div>
      <div class="yr-road" role="img" aria-label="ون حکیمستان ${fa(pct)} درصد از جادهٔ سال تحصیلی را رفته است${curIdx >= 0 ? '؛ الان ' + MONTHS[curIdx].month + ' است' : ''}.">
        <div class="yr-track" aria-hidden="true"><i class="yr-done" style="--x:${pct}%"></i></div>
        ${ms}
        <span class="yr-finish" aria-hidden="true">🎓</span>
        <span class="yr-van" style="--x:${pct}%" aria-hidden="true">${VAN_SVG}</span>
      </div>
    </section>`;
  }

  function heatmap() {
    const sy = schoolYear();
    if (!sy || !FAM) return '';
    const per = {}, stamps = FAM.activeDays();
    let secs = 0, sessN = 0;
    FAM.sessions().forEach((s) => { if (!s.day) return; per[s.day] = (per[s.day] || 0) + 1; });
    const startStr = dayStr(sy.start), endStr = dayStr(sy.end), todayStr = dayStr(sy.today);
    FAM.sessions().forEach((s) => { if (s.day >= startStr && s.day < endStr) { sessN++; secs += s.dur; } });
    const gridStart = addDays(sy.start, -WEEK_IDX(sy.start));
    const totalDays = Math.round((sy.end - gridStart) / 864e5);
    const cols = Math.ceil(totalDays / 7);
    let cells = '', labels = '', activeDays = 0, stampDays = 0;
    for (let i = 0; i < cols * 7; i++) {
      const d = addDays(gridStart, i), ds = dayStr(d), c = Math.floor(i / 7) + 2, r = (i % 7) + 2;
      if (ds < startStr || ds >= endStr) continue;
      const n = per[ds] || 0, st = !!stamps[ds], fut = ds > todayStr;
      if (n || st) activeDays++;
      if (st) stampDays++;
      const lv = fut ? 'fut' : n >= 6 ? 'l4' : n >= 4 ? 'l3' : n >= 2 ? 'l2' : n >= 1 ? 'l1' : 'l0';
      const p = pParts(d);
      if (p.d === 1) labels += `<span class="hm-m" style="grid-column:${c} / span 3">${SHORT_MONTH[(p.m + 5) % 12] || ''}</span>`;
      cells += `<span class="hm-d ${lv}${st ? ' st' : ''}${ds === todayStr ? ' today' : ''}" style="grid-column:${c};grid-row:${r}" title="${esc(faDate(ds, { weekday: 'long', day: 'numeric', month: 'long' }))}: ${n ? fa(n) + ' جلسه' : fut ? 'در راه' : 'استراحت'}${st ? ' · مهر طلایی' : ''}"></span>`;
    }
    const wk = ['ش', '', 'د', '', 'چ', '', 'ج'].map((w, i) => w ? `<span class="hm-w" style="grid-row:${i + 2}">${w}</span>` : '').join('');
    const s = FAM.streak();
    return `<section class="hm" aria-labelledby="hmTitle">
      <h2 class="my-h2" id="hmTitle">🌡️ نقشهٔ روزهای یادگیری امسال <small>هر خانه یک روز؛ هرچه پررنگ‌تر، بازی و تمرین بیشتر</small></h2>
      <div class="hm-scroll"><div class="hm-grid" style="--cols:${cols}" role="img" aria-label="از ابتدای مهر ${fa(activeDays)} روز فعال، ${fa(sessN)} جلسهٔ بازی و ${fa(stampDays)} مهر طلایی چالش روزانه">${labels}${wk}${cells}</div></div>
      <div class="hm-foot">
        <div class="hm-legend" aria-hidden="true"><span>کم</span><i class="hm-d l0"></i><i class="hm-d l1"></i><i class="hm-d l2"></i><i class="hm-d l3"></i><i class="hm-d l4"></i><span>زیاد</span><i class="hm-d l1 st"></i><span>مهر طلایی</span></div>
        <a class="hm-link" href="morur.html">🧠 چالش امروز و مرور هوشمند ←</a>
      </div>
      <div class="hm-stats">
        <div><b>${fa(activeDays)}</b><small>روز فعال امسال</small></div>
        <div><b>${fa(sessN)}</b><small>جلسهٔ بازی و تمرین</small></div>
        <div><b>${fa(Math.round(secs / 60))}</b><small>دقیقه یادگیری</small></div>
        <div><b>${fa(s.best)}</b><small>رکورد روزهای پیاپی</small></div>
      </div>
    </section>`;
  }

  /* ───── گذرنامه ───── */
  const CAT_INK = { 'ریاضی پنجم': '#b91c1c', 'فارسی و نگارش': '#1d4ed8', 'قرآن و هدیه‌های آسمان': '#047857', 'علوم تجربی': '#7e22ce', 'مطالعات اجتماعی': '#c2410c', 'هوش و رقابت': '#0e7490' };
  const CAT_SHAPE = { 'ریاضی پنجم': 0, 'فارسی و نگارش': 1, 'قرآن و هدیه‌های آسمان': 2, 'علوم تجربی': 0, 'مطالعات اجتماعی': 1, 'هوش و رقابت': 2 };
  function hashOf(s) { let h = 2166136261; for (const ch of String(s)) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
  const shortT = (g) => g.title.replace(/\s*\(.*\)$/, '');
  const BOY_SVG = `<svg viewBox="0 0 100 120" aria-hidden="true" focusable="false">
    <rect width="100" height="120" fill="#dbeafe"/><path d="M0 120V108c0-14 14-22 30-24h40c16 2 30 10 30 24v12z" fill="#1e40af"/>
    <path d="M38 84l12 14 12-14z" fill="#fff"/><path d="M47 86h6l-1 10h-4z" fill="#1e3a8a"/>
    <rect x="42" y="70" width="16" height="16" rx="6" fill="#e8b48a"/>
    <ellipse cx="50" cy="52" rx="23" ry="26" fill="#f2c39b"/>
    <ellipse cx="27" cy="54" rx="4" ry="6" fill="#e8b48a"/><ellipse cx="73" cy="54" rx="4" ry="6" fill="#e8b48a"/>
    <path d="M26 46c0-17 11-25 25-25 15 0 24 9 24 24-5-6-12-9-20-9-10 0-17-2-21-6-2 6-5 11-8 16z" fill="#1f2937"/>
    <ellipse cx="41" cy="55" rx="3" ry="3.6" fill="#1f2937"/><ellipse cx="59" cy="55" rx="3" ry="3.6" fill="#1f2937"/>
    <path d="M36 47q5-3 10 0M54 47q5-3 10 0" stroke="#1f2937" stroke-width="2" fill="none" stroke-linecap="round"/>
    <path d="M42 66q8 7 16 0" stroke="#9a3412" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    <circle cx="36" cy="63" r="3.5" fill="#fca5a5" opacity=".5"/><circle cx="64" cy="63" r="3.5" fill="#fca5a5" opacity=".5"/>
  </svg>`;
  function ring(pct, color, size) {
    const r = 26, c = 2 * Math.PI * r;
    return `<svg viewBox="0 0 64 64" width="${size}" height="${size}" aria-hidden="true" focusable="false"><circle cx="32" cy="32" r="${r}" fill="none" stroke="currentColor" stroke-opacity=".14" stroke-width="7"/><circle class="pp-ring-fg" cx="32" cy="32" r="${r}" fill="none" stroke="${color}" stroke-width="7" stroke-linecap="round" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${(c * (1 - pct / 100)).toFixed(1)}" style="--c:${c.toFixed(1)}" transform="rotate(-90 32 32)"/></svg>`;
  }
  function passportView(prog, unlockedBadges, nextGame) {
    const cats = [...new Set(prog.stamped.map((g) => g.cat))];
    const firsts = prog.stamped.map((g) => g.st && g.st.first).filter(Boolean).sort();
    const issue = firsts[0] || dayStr(new Date());
    const realName = state.name && state.name !== DEFAULT_NAME;
    const pno = 'HK5-' + String(hashOf((realName ? state.name : 'hakim') + '|' + issue) % 1000000).padStart(6, '0');
    const mrz1 = ('P<HKM<HAKIMESTAN<<GRADE<FIVE<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<').slice(0, 44);
    const mrz2 = (pno.replace('-', '') + '<<STAMPS<' + String(prog.activeCount).padStart(2, '0') + '<OF<25<<MEDALS<' + unlockedBadges + '<<<<<<<<<<<<<<<<<<<<<<').slice(0, 44);
    let k = 0;
    return `
      <div class="pp-tools no-print"><button type="button" class="btn-primary" id="btnPrintPassport">🖨️ چاپ گذرنامه</button></div>
      <div class="pp-book">
        <section class="pp-id" aria-label="صفحهٔ مشخصات گذرنامه">
          <div class="pp-id-top"><span class="pp-emb" data-hk-face="wise" aria-hidden="true"></span><div><b>گذرنامهٔ قهرمان حکیمستان</b><small dir="ltr">HAKIMESTAN · HERO PASSPORT</small></div></div>
          <div class="pp-id-body">
            <div class="pp-photo">${BOY_SVG}<span class="pp-holo" aria-hidden="true"></span></div>
            <dl class="pp-fields">
              <div><dt>نام قهرمان</dt><dd>${esc(realName ? state.name : 'هنوز ثبت نشده')}</dd></div>
              <div><dt>پایه</dt><dd>پنجم دبستان</dd></div>
              <div><dt>شمارهٔ گذرنامه</dt><dd dir="ltr" class="pp-mono">${pno}</dd></div>
              <div><dt>تاریخ صدور</dt><dd>${esc(faDate(issue, { day: 'numeric', month: 'long', year: 'numeric' }))}</dd></div>
              <div><dt>مهرهای بازی</dt><dd><b>${fa(prog.activeCount)}</b> از ${fa(GAMES.length)}</dd></div>
              <div><dt>نشان‌های افتخار</dt><dd><b>${fa(unlockedBadges)}</b> از ${fa(prog.badges.length)}</dd></div>
            </dl>
          </div>
          <div class="pp-mrz" dir="ltr" aria-hidden="true">${esc(mrz1)}<br>${esc(mrz2)}</div>
        </section>
        <section class="pp-rings" aria-label="پیشرفت درس‌ها">
          <h3>🧭 نقشهٔ درس‌ها</h3>
          <div class="pp-ring-grid">
            ${cats.map((cat) => {
              const all = prog.stamped.filter((g) => g.cat === cat), on = all.filter((g) => g.active).length, pct = Math.round(100 * on / all.length);
              return `<div class="pp-ring"><span class="pp-ring-svg">${ring(pct, CAT_INK[cat] || '#1e3a8a', 74)}<i aria-hidden="true">${CAT_ICONS[cat] || '⭐'}</i></span><b>${esc(cat)}</b><small>${fa(on)} از ${fa(all.length)} مهر</small></div>`;
            }).join('')}
          </div>
        </section>
      </div>

      <h2 class="my-h2">🏅 نشان‌های افتخار <small>${fa(unlockedBadges)} از ${fa(prog.badges.length)}</small></h2>
      <div class="md-row">
        ${prog.badges.map((b, i) => {
          const parts = b.title.split(' '), icon = parts.pop();
          return `<div class="md ${b.ok ? 'on' : ''}" style="--d:${i * 70}ms"><span class="md-medal" aria-hidden="true"><span class="md-rib"></span><span class="md-coin">${b.ok ? icon : '🔒'}</span></span><b>${esc(parts.join(' '))}</b><small>${esc(b.desc)}</small><span class="sr-only">${b.ok ? 'به دست آمده' : 'هنوز قفل است'}</span></div>`;
        }).join('')}
      </div>

      <h2 class="my-h2">🛂 صفحه‌های مهر <small>${fa(prog.activeCount)} مهر از ${fa(GAMES.length)} بازی</small></h2>
      <div class="pp-pages">
      ${cats.map((cat, ci) => `
        <section class="pp-page" aria-label="${esc(cat)}" style="--ink:${CAT_INK[cat] || '#1e3a8a'}">
          <header class="pp-page-h"><span aria-hidden="true">${CAT_ICONS[cat] || '⭐'}</span><h3>${esc(cat)}</h3><small>${fa(prog.stamped.filter((g) => g.cat === cat && g.active).length)} / ${fa(prog.stamped.filter((g) => g.cat === cat).length)}</small><span class="pp-pno" aria-hidden="true">${fa(ci + 2)}</span></header>
          <div class="pp-stamps">
            ${prog.stamped.filter((g) => g.cat === cat).map((g) => {
              const h = hashOf(g.id), rot = (h % 15) - 7, shape = (CAT_SHAPE[cat] + (h % 2)) % 3;
              const st = g.st, hint = nextGame && nextGame.id === g.id;
              if (g.active) {
                const d = k++;
                const stars = st && st.stars ? '★'.repeat(st.stars) + '☆'.repeat(3 - st.stars) : '';
                return `<a class="pps on sh${shape}" href="${esc(g.href)}" style="--r:${rot}deg;--d:${d * 55}ms">
                  <span class="pps-seal"><span class="pps-ic" aria-hidden="true">${g.icon}</span><b>${esc(shortT(g))}</b><small>${st && st.first ? esc(faDate(st.first)) : 'حکیمستان'}</small>${stars ? `<span class="pps-stars" aria-label="${fa(st.stars)} ستاره">${stars}</span>` : ''}</span>
                  <span class="pps-cap">${st ? fa(st.n) + ' جلسه' + (st.last ? ' · آخرین: ' + esc(faDate(st.last)) : '') : 'مهر خورده'}<em>ادامه ←</em></span></a>`;
              }
              return `<a class="pps off${hint ? ' hint' : ''}" href="${esc(g.href)}">
                ${hint ? '<span class="pps-tag">پیشنهاد حکیم</span>' : ''}
                <span class="pps-seal"><span class="pps-ic" aria-hidden="true">${g.icon}</span><b>${esc(shortT(g))}</b><small>جای مهر خالی</small></span>
                <span class="pps-cap"><em>ورود و گرفتن مهر ←</em></span></a>`;
            }).join('')}
          </div>
        </section>`).join('')}
      </div>`;
  }

