/* داستان‌سرا — کارگاه نویسندگی همراه کتاب «نگارش فارسی پنجم» (حکیمستان)
   هر درس به ترتیب صفحه‌های کتاب: 🔤 املا و واژه‌آموزی ← 📖 درک متن (و کتاب‌خوانی) ← 💡 ایده ← 🗺️ نقشه ← ✍️ نوشتن ← 🔍 بازبینی با «توجّه» کتاب ← 📕 انتشار
   و در پایان هر فصل 🎨 «هنر و سرگرمی و جمع‌بندی آموخته‌ها». تمرین‌ها در book.js کارگاهی ساخته می‌شوند. */
(function () {
  'use strict';
  const D = window.DastanData, ART = window.DastanArt;
  const GAME_ID = 'negaresh5-dastan';
  const STORAGE_KEY = 'hakim.dastan.v1';
  const HC = () => window.HakimCompanion || null;
  const W = () => window.HakimWorlds || null;
  const $ = (id) => document.getElementById(id);
  const main = $('main');
  const fa = (v) => String(v ?? '').replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const shuffle = (a) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const reduceMotion = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const today = () => new Date().toISOString().slice(0, 10);

  /* ───────── وضعیت ───────── */
  function blank() { return { name: '', xp: 0, ink: 0, ex: {}, ans: {}, drafts: {}, done: {}, comics: {}, arcade: {}, outfit: { hat: '', cape: '', quill: 'white', pet: '' }, owned: [], pos: null, sound: false }; }
  function loadState() {
    const base = blank();
    try { const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null'); if (raw && typeof raw === 'object') Object.assign(base, raw); } catch { /* */ }
    // نسخه‌های قدیمی «گرم کردن» داشتند؛ تمرین‌های کتاب حالا در ex/ans نگه داشته می‌شوند.
    delete base.warm; delete base.book;
    for (const f of ['ex', 'ans', 'drafts', 'done', 'comics', 'arcade', 'outfit']) if (!base[f] || typeof base[f] !== 'object') base[f] = {};
    if (!Array.isArray(base.owned)) base.owned = [];
    base.ink = Math.max(0, Number(base.ink) || 0);
    base.outfit = Object.assign({ hat: '', cape: '', quill: 'white', pet: '' }, base.outfit);
    const HS = window.HakimStudent;
    base.name = (HS && HS.get && HS.get()) || String(base.name || '').trim() || (HS ? HS.name('نویسنده') : 'نویسنده');
    return base;
  }
  let profile = loadState();
  let saveTimer = 0;
  function save(quiet) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(profile)); if (!quiet) $('saveStatus').textContent = 'ذخیره شد — ' + new Date().toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' }); }
    catch { $('saveStatus').textContent = 'ذخیره روی این دستگاه ممکن نشد'; }
    hud();
  }
  const saveSoon = () => { clearTimeout(saveTimer); saveTimer = setTimeout(() => { save(true); $('saveStatus').textContent = 'پیش‌نویس ذخیره شد ✓'; }, 600); };
  const draft = (les) => (profile.drafts['L' + les.n] = profile.drafts['L' + les.n] || { topic: '', plan: {}, title: '', text: '', checks: [], scene: 'garden', cast: ['mobin'], published: '' });

  /* ───────── تحلیل نوشته (بازبینی خودکار، فقط برای راهنمایی) ───────── */
  const words = (t) => (t.match(/[\u0600-\u06FFA-Za-z0-9\u200c]+/g) || []).length;
  const paras = (t) => t.split(/\n+/).filter((p) => words(p) >= 4).length;
  const sentences = (t) => t.split(/[.!؟?]+/).filter((s) => words(s) >= 2).length;
  const has = (t, list) => list.filter((w) => new RegExp('(^|[\\s،؛.«(])' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '($|[\\s،؛.!؟»):])').test(t));
  const PUN = ['.', '،', '؛', ':', '!', '؟', '«'];
  function analyse(les, d) {
    const w = les.write, a = w.auto || {}, t = d.text || '';
    const out = [];
    const nw = words(t), np = paras(t);
    out.push({ k: 'words', ok: nw >= w.words, label: 'دست‌کم ' + fa(w.words) + ' واژه', got: fa(nw) + ' واژه', tip: 'نوشته‌ات کوتاه است؛ جزئیات بیشتری اضافه کن.' });
    out.push({ k: 'paras', ok: np >= w.paras, label: fa(w.paras) + ' بند', got: fa(np) + ' بند', tip: 'هر بند را با رفتن به خط بعد (Enter) جدا کن؛ هر بند دربارهٔ یک بخش از موضوع.' });
    const pu = PUN.filter((p) => t.includes(p));
    if (a.punct) out.push({ k: 'punct', ok: pu.length >= 2, label: 'نشانه‌های نگارشی', got: pu.join(' ') || '—', tip: 'از نقطه، ویرگول «،»، علامت سؤال «؟» یا گیومه «» در جای مناسب استفاده کن.' });
    else out.push({ k: 'dot', ok: /[.!؟]\s*$/.test(t.trim()) || (t.match(/[.!؟]/g) || []).length >= 2, label: 'پایان جمله‌ها با نقطه', got: fa((t.match(/[.!؟]/g) || []).length) + ' نشانه', tip: 'پایان هر جمله نقطه (.) بگذار.' });
    if (a.senses) { const s = has(t, D.helpers.senses); out.push({ k: 'senses', ok: s.length >= 3, label: 'جزئیات حسی (رنگ، صدا، شکل…)', got: s.slice(0, 5).join('، ') || '—', tip: 'رنگ‌ها، صداها، شکل و اندازه و نور را توصیف کن.' }); }
    if (a.time) { const s = has(t, D.helpers.time); out.push({ k: 'time', ok: s.length >= 1, label: 'بیان زمان', got: s.slice(0, 3).join('، ') || '—', tip: 'بگو چه وقت بود: فصل، روز، صبح یا عصر…' }); }
    if (a.place) { const s = has(t, D.helpers.place); out.push({ k: 'place', ok: s.length >= 1, label: 'بیان مکان', got: s.slice(0, 3).join('، ') || '—', tip: 'بگو کجا بود: خانه، مدرسه، کوچه، شهر…' }); }
    if (a.conn) { const s = has(t, a.conn); out.push({ k: 'conn', ok: s.length >= Math.min(2, a.conn.length), label: 'نشانه‌های ربط: ' + a.conn.join('، '), got: s.join('، ') || '—', tip: 'از نشانه‌های ربطِ ' + a.conn.join('، ') + ' در نوشته‌ات استفاده کن.' }); }
    if (a.feel) { const s = has(t, D.helpers.feel); out.push({ k: 'feel', ok: s.length >= 1, label: 'نام احساس', got: s.slice(0, 3).join('، ') || '—', tip: 'نوع احساست را بنویس: شادی، اندوه، هیجان، آرامش…' }); }
    if (a.ending) { const s = has(t, D.helpers.ending); out.push({ k: 'ending', ok: s.length >= 1, label: 'پایان و جمع‌بندی', got: s.slice(0, 2).join('، ') || '—', tip: 'در بند آخر، پیام یا جمع‌بندی را بنویس (مثلاً با «در پایان…» یا «فهمیدم که…»).' }); }
    if (a.compare) { const s = has(t, D.helpers.compare); out.push({ k: 'compare', ok: s.length >= 2, label: 'واژه‌های مقایسه', got: s.slice(0, 4).join('، ') || '—', tip: 'با واژه‌هایی مثل «امّا، برخلاف، مانند، شباهت، تفاوت» مقایسه کن.' }); }
    if (a.title) out.push({ k: 'title', ok: (d.title || '').trim().length >= 2, label: 'عنوان مناسب', got: d.title || '—', tip: 'برای نوشته‌ات یک نام یا عنوان مناسب بنویس.' });
    if (a.src) out.push({ k: 'src', ok: (d.plan.src || '').trim().length >= 6, label: 'معرّفی منبع', got: d.plan.src ? '✓' : '—', tip: 'در نقشهٔ نوشته، نام کتاب، نویسنده و ناشر را بنویس.' });
    if (a.short) out.push({ k: 'short', ok: nw <= a.short, label: 'کوتاه و مختصر', got: fa(nw) + ' واژه', tip: 'گزارش باید کوتاه باشد؛ جمله‌های خارج از موضوع را حذف کن.' });
    return out;
  }
  function starsFor(les) {
    const d = draft(les), an = analyse(les, d);
    const r = an.filter((x) => x.ok).length / an.length;
    const ks = les.book.map((e, i) => exKey(les, e.sec === 'imla' ? 'imla' : 'read', i)).filter((k) => profile.ex[k] != null);
    const b = ks.length ? ks.reduce((a, k) => a + profile.ex[k], 0) / les.book.length : (les.book.length ? 0 : r);
    const s = r * 0.6 + b * 0.4;
    return s >= 0.85 ? 3 : s >= 0.6 ? 2 : 1;
  }

  /* ───────── صدا ───────── */
  let actx = null;
  function tone(kind) {
    if (!profile.sound) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const notes = kind === 'win' ? [523, 659, 784] : kind === 'err' ? [300, 240] : kind === 'page' ? [880, 1175, 1568, 2093] : [660];
      notes.forEach((f, i) => {
        const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime + i * 0.09;
        o.type = 'triangle'; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.13, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
        o.connect(g).connect(actx.destination); o.start(t); o.stop(t + 0.32);
      });
    } catch { /* */ }
  }

  /* ───────── HUD ───────── */
  const lessonDone = (les) => !!profile.done['L' + les.n];
  const STEP_LABEL = { imla: '🔤 املا و واژه‌آموزی', read: '📖 درک متن', idea: '💡 ایده', plan: '🗺️ نقشه', write: '✍️ نوشتن', review: '🔍 بازبینی', publish: '📕 انتشار', art: '🎨 هنر و سرگرمی' };
  /* گام‌ها به ترتیب صفحه‌های کتاب: واژه‌آموزی/املا ← درک متن (و کتاب‌خوانی) ← نگارش ← (پایان فصل) هنر و سرگرمی */
  function stepsOf(les) {
    const s = [];
    if (les.book.some((e) => e.sec === 'imla')) s.push('imla');
    if (les.book.some((e) => e.sec !== 'imla')) s.push('read');
    s.push('idea', 'plan', 'write', 'review', 'publish');
    if (les.art) s.push('art');
    return s;
  }
  const exKey = (les, key, i) => 'L' + les.n + ':' + key + ':' + i;
  function exList(les, key) {
    if (key === 'art') return les.art.ex.map((ex, i) => ({ ex: Object.assign({ p: les.art.p, sec: 'art' }, ex), k: exKey(les, 'art', i) }));
    return les.book.map((ex, i) => ({ ex, k: exKey(les, ex.sec === 'imla' ? 'imla' : 'read', i) })).filter((x) => (key === 'imla' ? x.ex.sec === 'imla' : x.ex.sec !== 'imla'));
  }
  const exDone = (k) => profile.ex[k] != null;
  const stepComplete = (les, key) => {
    const d = profile.drafts['L' + les.n];
    if (key === 'imla' || key === 'read' || key === 'art') return exList(les, key).every((x) => exDone(x.k));
    if (key === 'idea') return !!(d && d.topic);
    if (key === 'plan') return !!(d && Object.values(d.plan || {}).filter((v) => String(v).trim()).length >= 2);
    if (key === 'write') return !!(d && words(d.text || '') >= 15);
    if (key === 'review') return !!(d && d.checks && d.checks.length >= les.write.tips.length);
    if (key === 'publish') return lessonDone(les);
    return false;
  };
  const progressOf = (les) => stepsOf(les).filter((k) => stepComplete(les, k)).length;
  const lessonFull = (les) => progressOf(les) === stepsOf(les).length;
  const allEx = () => D.lessons.reduce((a, l) => a.concat(stepsOf(l).filter((k) => k === 'imla' || k === 'read' || k === 'art').flatMap((k) => exList(l, k))), []);
  const totalStars = () => D.lessons.reduce((a, l) => a + (profile.done['L' + l.n] ? profile.done['L' + l.n].stars : 0), 0);
  const totalWords = () => D.lessons.reduce((a, l) => a + (profile.done['L' + l.n] ? words((profile.drafts['L' + l.n] || {}).text || '') : 0), 0);
  function hud() {
    $('hudStars').textContent = '⭐ ' + fa(totalStars()) + ' / ' + fa(D.lessons.length * 3);
    $('hudBooks').textContent = '📖 ' + fa(D.lessons.filter(lessonDone).length) + ' / ۱۷ نوشته';
    const ax = allEx(); $('hudEx').textContent = '🧩 ' + fa(ax.filter((x) => exDone(x.k)).length) + ' / ' + fa(ax.length) + ' تمرین کتاب';
    $('hudWords').textContent = '✍️ ' + fa(totalWords()) + ' واژه';
    if ($('hudInk')) $('hudInk').textContent = '💧 ' + fa(profile.ink || 0) + ' جوهر';
  }
  const nextLessonIdx = () => { const i = D.lessons.findIndex((l) => !lessonFull(l)); return i < 0 ? D.lessons.length - 1 : i; };

  /* ───────── صحنهٔ آغاز: کتاب قصه‌ای که باز می‌شود، قلمی که «داستان‌سرا» را می‌نویسد و حروفی که پرواز می‌کنند ───────── */
  const SPINE = ['#c0392b', '#2471a3', '#1e8449', '#b9770e', '#7d3c98', '#117a65', '#a04000', '#1f618d', '#943126', '#196f3d', '#6c3483', '#b03a2e', '#21618c', '#9a7d0a', '#0e6655', '#784212', '#5b2c6f'];
  const INTRO_KEY = 'hakim.dastan.intro';
  let introShown = false;
  try { introShown = sessionStorage.getItem(INTRO_KEY) === '1'; } catch { /* */ }
  function stageSvg() {
    const rnd = (i, m) => ((i * 9301 + 49297) % 233280) / 233280 * m;
    const stars = Array.from({ length: 46 }, (_, i) => `<circle cx="${Math.round(rnd(i + 3, 1200))}" cy="${Math.round(rnd(i * 7 + 11, 250)) + 6}" r="${i % 5 === 0 ? 2.4 : i % 2 ? 1.1 : 1.6}" style="--d:${(rnd(i * 13, 4)).toFixed(2)}s"/>`).join('');
    const LET = ['ب', 'ق', 'ا', 'م', 'س', 'گ', 'ر', 'د', 'ن', 'ک', 'ه', 'ت', 'ش', 'ج', 'و', 'ی', 'پ', 'چ'];
    const COL = ['#ffe08a', '#ffffff', '#ffb3c7', '#9be7e0', '#ffd36b', '#d7c4ff'];
    const letters = LET.map((l, i) => {
      const side = i % 2 ? 1 : -1, x = side * (90 + rnd(i * 17 + 5, 400)), y = -60 - rnd(i * 29 + 7, 170);
      return `<g class="fly" style="--x:${Math.round(x)}px;--y:${Math.round(y)}px;--d:${(1.9 + i * 0.12).toFixed(2)}s;--b:${(rnd(i * 31, 3) + 3).toFixed(1)}s"><text class="bob" x="600" y="292" fill="${COL[i % COL.length]}" font-size="${Math.round(22 + rnd(i * 41, 22))}">${l}</text></g>`;
    }).join('');
    let x = 70; const spines = SPINE.map((c, i) => { const w = 13 + (i % 3) * 2, h = 66 + ((i * 37) % 34), r = `<g class="sp" style="--d:${(0.2 + i * 0.07).toFixed(2)}s"><rect x="${x}" y="${372 - h}" width="${w}" height="${h}" rx="2" fill="${c}"/><rect x="${x}" y="${372 - h + 9}" width="${w}" height="3" fill="#f5d27a" opacity=".8"/><rect x="${x}" y="${372 - 16}" width="${w}" height="3" fill="#f5d27a" opacity=".6"/></g>`; x += w + 2; return r; }).join('');
    const pageL = 'M0 -6 C-72 -28 -160 -28 -238 -12 L-238 -190 C-160 -206 -72 -206 0 -184 Z';
    const pageR = 'M0 -6 C72 -28 160 -28 238 -12 L238 -190 C160 -206 72 -206 0 -184 Z';
    const lines = (side) => Array.from({ length: 7 }, (_, i) => { const y = -160 + i * 19; return side < 0 ? `<path class="ln" style="--d:${(3.4 + i * 0.18).toFixed(2)}s" d="M-28 ${y + 2} C-90 ${y - 8} -150 ${y - 8} ${i === 6 ? -150 : -212} ${y + 2}"/>` : ''; }).join('');
    return `<svg class="ds-stage-svg" viewBox="0 0 1200 440" preserveAspectRatio="xMidYMid slice" role="img" aria-label="کتاب قصه‌ای باز می‌شود، قلم «داستان‌سرا» را می‌نویسد و حروف از دل کتاب پرواز می‌کنند">
      <defs>
        <linearGradient id="stSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#110826"/><stop offset=".55" stop-color="#2c1660"/><stop offset="1" stop-color="#5d3290"/></linearGradient>
        <radialGradient id="stGlow"><stop offset="0" stop-color="#fff6d2"/><stop offset=".35" stop-color="#ffd877" stop-opacity=".75"/><stop offset="1" stop-color="#ffb84a" stop-opacity="0"/></radialGradient>
        <linearGradient id="stPageL" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#e9d6b0"/><stop offset=".12" stop-color="#fff9ec"/><stop offset="1" stop-color="#f6ead0"/></linearGradient>
        <linearGradient id="stPageR" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e9d6b0"/><stop offset=".12" stop-color="#fffdf6"/><stop offset="1" stop-color="#f3e4c4"/></linearGradient>
        <linearGradient id="stCover" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9c3346"/><stop offset="1" stop-color="#5a1424"/></linearGradient>
        <linearGradient id="stWood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7a4a22"/><stop offset="1" stop-color="#3b220f"/></linearGradient>
        <linearGradient id="stGold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0b8"/><stop offset=".5" stop-color="#f2c45a"/><stop offset="1" stop-color="#b9801f"/></linearGradient>
        <filter id="stBlur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5"/></filter>
      </defs>
      <rect width="1200" height="440" fill="url(#stSky)"/>
      <g class="st-stars" fill="#fff">${stars}</g>
      <g class="st-moon" transform="translate(1068 84)"><circle r="58" fill="#fff4c9" opacity=".12"/><path d="M14 -38 A40 40 0 1 0 14 38 A31 31 0 1 1 14 -38Z" fill="#fff1bf"/></g>
      <path class="st-city" fill="#21103f" d="M0 372 V330 H40 V312 H58 V330 H96 C100 300 136 300 140 330 H190 V300 h6 v-12 h4 v12 h6 V330 H262 C268 286 322 286 328 330 H372 V318 H404 V330 H820 V316 H852 V330 H880 C886 292 934 292 940 330 H990 V296 h6 v-14 h4 v14 h6 V330 H1060 C1064 304 1096 304 1100 330 H1150 V314 H1170 V330 H1200 V372Z"/>
      <rect y="372" width="1200" height="68" fill="url(#stWood)"/><rect y="370" width="1200" height="5" fill="#a26a35"/>
      <g class="st-shelf">${spines}</g>
      <g class="st-desk" transform="translate(960 372)">
        <ellipse cx="0" cy="-2" rx="30" ry="6" fill="#1b1030" opacity=".5"/><path d="M-22 0 C-26 -26 -18 -36 0 -36 C18 -36 26 -26 22 0Z" fill="#20304f"/><rect x="-10" y="-44" width="20" height="10" rx="3" fill="#33496f"/>
        <g class="st-feather"><path d="M2 -40 C-4 -86 18 -128 52 -150 C44 -112 32 -78 6 -40Z" fill="#f5efe3"/><path d="M4 -40 C14 -80 30 -116 50 -146" stroke="#c9b28a" stroke-width="1.5" fill="none"/></g>
        <g transform="translate(70 0)"><rect x="-9" y="-58" width="18" height="58" rx="3" fill="#f3e7cf"/><rect x="-16" y="-4" width="32" height="6" rx="3" fill="#c79b4a"/>
          <ellipse class="st-halo" cx="0" cy="-74" rx="34" ry="34" fill="url(#stGlow)" opacity=".7"/><path class="st-flame" d="M0 -88 C9 -76 8 -64 0 -60 C-8 -64 -9 -76 0 -88Z" fill="#ffcf5a"/></g>
      </g>
      <g transform="translate(600 290)"><g class="st-rays">${Array.from({ length: 12 }, (_, i) => `<polygon points="-10,0 10,0 0,-300" fill="#ffe7a3" opacity=".22" transform="rotate(${i * 30})"/>`).join('')}</g></g>
      <circle class="st-glow" cx="600" cy="292" r="180" fill="url(#stGlow)"/>
      <g transform="translate(600 378) scale(.84)"><g class="st-book">
        <ellipse cx="0" cy="2" rx="270" ry="14" fill="#1b0e2e" opacity=".55"/>
        <path d="M0 2 C-80 -18 -170 -18 -252 -2 L-252 -196 C-170 -214 -80 -214 0 -194 Z" fill="url(#stCover)"/>
        <path d="M0 2 C80 -18 170 -18 252 -2 L252 -196 C170 -214 80 -214 0 -194 Z" fill="url(#stCover)"/>
        <path d="M0 -2 C-74 -24 -162 -24 -244 -7 L-244 -192 M0 -2 C74 -24 162 -24 244 -7 L244 -192" stroke="#e8d3a8" stroke-width="3" fill="none"/>
        <path d="${pageL}" fill="url(#stPageL)"/><path d="${pageR}" fill="url(#stPageR)"/>
        <g class="st-lines" stroke="#6b4a9a" stroke-width="3" stroke-linecap="round" fill="none">${lines(-1)}</g>
        <g class="st-pic" transform="translate(120 -100)">
          <circle class="pc" cx="40" cy="-46" r="16" fill="#ffd35a" style="--d:3.6s"/>
          <path class="pc" d="M-90 40 C-50 0 -10 6 20 26 C50 4 80 6 100 30 L100 50 L-90 50Z" fill="#8bc58f" style="--d:3.9s"/>
          <g class="pc" style="--d:4.2s"><rect x="-52" y="4" width="8" height="26" fill="#8a5a2b"/><circle cx="-48" cy="-6" r="20" fill="#3f9b5a"/></g>
          <path class="pc" d="M-14 -40 q8 -8 16 0 q8 -8 16 0" stroke="#5b3a8c" stroke-width="2.5" fill="none" style="--d:4.5s"/>
        </g>
        <rect x="-4" y="-196" width="8" height="196" fill="#c9a26b" opacity=".55"/>
        <g class="st-flip f3"><path d="${pageR}" fill="#fffaf0" stroke="#e5d2ad"/></g>
        <g class="st-flip f2"><path d="${pageR}" fill="#fffaf0" stroke="#e5d2ad"/></g>
        <g class="st-flip f1"><path d="${pageR}" fill="#fffaf0" stroke="#e5d2ad"/></g>
        <g class="st-cover"><path d="M0 2 C80 -18 170 -18 252 -2 L252 -196 C170 -214 80 -214 0 -194 Z" fill="url(#stCover)" stroke="#3e0d18" stroke-width="2"/>
          <path d="M22 -20 C90 -36 160 -36 232 -22 L232 -176 C160 -192 90 -192 22 -174 Z" fill="none" stroke="url(#stGold)" stroke-width="3"/>
          <circle cx="127" cy="-104" r="34" fill="none" stroke="url(#stGold)" stroke-width="3"/><path d="M127 -128 l8 16 18 3 -13 12 3 18 -16 -9 -16 9 3 -18 -13 -12 18 -3z" fill="url(#stGold)"/></g>
      </g></g>
      <g class="st-sparks" fill="#fff6c9">${[[420, 230], [790, 214], [500, 150], [720, 140], [370, 320], [840, 316], [610, 70]].map(([sx, sy], i) => `<g transform="translate(${sx} ${sy})"><path style="--d:${(i * 0.43).toFixed(2)}s" d="M0 -9 L2 -2 L9 0 L2 2 L0 9 L-2 2 L-9 0 L-2 -2Z"/></g>`).join('')}</g>
      <g class="st-letters" font-family="DastanNastaliq, Vazirmatn, sans-serif" text-anchor="middle">${letters}</g>
      <g class="st-title">
        <text class="st-title-glow" x="600" y="116" text-anchor="middle" filter="url(#stBlur)">داستان‌سرا</text>
        <text class="st-title-t" x="600" y="116" text-anchor="middle">داستان‌سرا</text>
        <text class="st-sub" x="600" y="174" text-anchor="middle">کارگاه نویسندگی همراه کتاب نگارش فارسی پنجم</text>
      </g>
      <g class="st-quill"><g class="qi"><path d="M0 0 C-6 -46 16 -88 50 -110 C42 -72 30 -38 4 0Z" fill="#fffaf0" stroke="#d2bb8f"/><path d="M2 0 C12 -40 28 -76 48 -106" stroke="#c9b28a" stroke-width="1.5" fill="none"/><path d="M0 0 l3 8 3 -8z" fill="#2a1650"/></g></g>
    </svg>`;
  }
  function heroHtml() {
    const intro = !introShown && !reduceMotion();
    return `<section class="ds-stage ${intro ? 'intro' : 'idle'}" id="dsStage" aria-label="صحنهٔ آغاز داستان‌سرا">
      ${stageSvg()}
      <span class="ds-hakim" data-hk-face="happy" aria-hidden="true"></span>
      <p class="ds-bubble" aria-hidden="true">بیا با هم بنویسیم! ✍️</p>
      <button type="button" class="ds-replay" id="replayIntro" aria-label="تماشای دوبارهٔ صحنهٔ آغاز">✨ دوباره ببین</button>
    </section>`;
  }
  function replayIntro() {
    const st = $('dsStage'); if (!st || reduceMotion()) return;
    st.classList.remove('intro', 'idle'); void st.offsetWidth; st.classList.add('intro'); tone('page');
  }

  /* ───────── خانه: کتابخانهٔ نویسنده ───────── */
  /* ───────── لایهٔ بازی: جوهر جادویی، زنجیرهٔ پاسخ درست، کمد مبین و حباب‌های املا ───────── */
  const FX = () => window.DastanFX || null;
  const CHAPTERS = [...new Set(D.lessons.map((l) => l.chapter))];
  const chapterOf = (les) => CHAPTERS.indexOf(les.chapter);
  function addInk(n, from) {
    if (!(n > 0)) return;
    profile.ink = (profile.ink || 0) + n; saveSoon(); hud();
    FX()?.ink(n, 'hudInk', from);
  }
  let COMBO = 0;
  function gameHit(ok) {
    const fx = FX();
    if (ok) {
      COMBO++;
      const gain = 1 + (COMBO >= 6 ? 2 : COMBO >= 3 ? 1 : 0);
      addInk(gain); fx?.float('+' + fa(gain) + ' 💧', 'good');
      if (COMBO === 3) fx?.combo(3, 'سه درست پشت سر هم! جوهر بیشتر 💧');
      else if (COMBO === 6) fx?.combo(6, 'فوق‌العاده! جوهر سه‌برابر 🔥');
      else if (COMBO > 6 && COMBO % 4 === 2) fx?.combo(COMBO, 'قلمت آتش گرفته! 🔥');
    } else {
      COMBO = 0;
      fx?.shake($('exBox')); fx?.float('✗', 'bad');
    }
  }
  const SHOP = [
    { slot: 'hat', v: 'beanie', name: 'کلاه بافتنی', price: 30 },
    { slot: 'hat', v: 'straw', name: 'کلاه حصیری', price: 60 },
    { slot: 'hat', v: 'grad', name: 'کلاه دانش‌آموختگی', price: 140 },
    { slot: 'hat', v: 'crown', name: 'تاج قصه‌گو', price: 220 },
    { slot: 'cape', v: 'green', name: 'شال سبز', price: 25 },
    { slot: 'cape', v: 'blue', name: 'شال آبی', price: 25 },
    { slot: 'cape', v: 'purple', name: 'شنل بنفش', price: 90 },
    { slot: 'cape', v: 'red', name: 'شنل قهرمان', price: 160 },
    { slot: 'quill', v: 'gold', name: 'قلم پَر طلایی', price: 80 },
    { slot: 'quill', v: 'rainbow', name: 'قلم رنگین‌کمان', price: 180 },
    { slot: 'pet', v: 'chick', name: 'جوجهٔ همراه', price: 70 },
    { slot: 'pet', v: 'cat', name: 'گربهٔ ملوس', price: 120 },
    { slot: 'pet', v: 'owl', name: 'جغد دانا', price: 200 }
  ];
  const SLOT = { hat: 'کلاه', cape: 'شال و شنل', quill: 'قلم', pet: 'همراه' };
  const heroSvg = (o, uid, vb) => `<svg viewBox="${vb || '-46 -104 92 112'}" aria-hidden="true">${window.DastanMap ? DastanMap.hero(o, uid) : ''}</svg>`;
  function wardrobeHtml() {
    const o = profile.outfit, own = new Set(profile.owned);
    return `<div class="ds-wr-stage"><div class="ds-wr-hero">${heroSvg(o, 'wr', '-60 -110 120 122')}</div><p class="ds-wr-ink">💧 <b>${fa(profile.ink)}</b> جوهر</p></div>
      <div class="ds-wr-items">${Object.keys(SLOT).map((slot) => `<div class="ds-wr-slot"><h4>${SLOT[slot]}</h4><div class="ds-wr-grid">${SHOP.filter((it) => it.slot === slot).map((it) => {
        const id = it.slot + ':' + it.v, has = own.has(id), wear = o[it.slot] === it.v, can = profile.ink >= it.price;
        const pv = Object.assign({}, o, { [it.slot]: it.v });
        return `<button type="button" class="ds-wr-item${has ? ' own' : ''}${wear ? ' wear' : ''}${!has && !can ? ' poor' : ''}" data-buy="${id}" aria-pressed="${wear}" aria-label="${esc(it.name)} — ${has ? (wear ? 'پوشیده شده؛ برای درآوردن بزن' : 'خریده شده؛ برای پوشیدن بزن') : fa(it.price) + ' جوهر' + (can ? '' : ' (جوهر کافی نداری)')}">
          ${heroSvg(pv, 'i' + it.slot + it.v)}<span class="nm">${esc(it.name)}</span><span class="pr">${has ? (wear ? '✓ پوشیده' : 'بپوش') : '💧 ' + fa(it.price)}</span></button>`;
      }).join('')}</div></div>`).join('')}</div>`;
  }
  function bindWardrobe() {
    const box = $('wardrobe'); if (!box) return;
    box.querySelectorAll('[data-buy]').forEach((b) => (b.onclick = () => {
      const id = b.getAttribute('data-buy'), it = SHOP.find((x) => x.slot + ':' + x.v === id), own = profile.owned.includes(id);
      if (!own) {
        if (profile.ink < it.price) { FX()?.shake(b); HC()?.say('برای «' + it.name + '» ' + fa(it.price - profile.ink) + ' جوهر دیگر لازم داری. با تمرین‌های کتاب و حباب‌های املا جوهر جمع کن!', 'wise'); return; }
        profile.ink -= it.price; profile.owned.push(id); profile.outfit[it.slot] = it.v;
        FX()?.burst(b, 30); tone('win');
        HC()?.say('به‌به! «' + it.name + '» خیلی به مبین می‌آید! 🎉', 'happy');
      } else profile.outfit[it.slot] = profile.outfit[it.slot] === it.v ? (it.slot === 'quill' ? 'white' : '') : it.v;
      save(true);
      box.innerHTML = wardrobeHtml(); bindWardrobe();
      const fb2 = box.querySelector(`[data-buy="${id}"]`); fb2 && fb2.focus({ preventScroll: true });
      const mh = document.querySelector('#mapHero .hero-bob'); if (mh) mh.innerHTML = DastanMap.hero(profile.outfit, 'map');
    }));
  }
  // حباب‌های املا: هر فصل پس از «املا و واژه‌آموزی» درس اوّلش باز می‌شود
  const arcadeOpen = (ci) => { const first = D.lessons.find((l) => chapterOf(l) === ci); return !first || !stepsOf(first).includes('imla') || stepComplete(first, 'imla'); };
  function arcadeHtml() {
    return CHAPTERS.map((ch, ci) => {
      const ok = arcadeOpen(ci), rec = profile.arcade['C' + ci] || {}, first = D.lessons.find((l) => chapterOf(l) === ci), lc = window.DastanMap ? DastanMap.LAND[ci] : { c: '#eee', e: '#ccc', ink: '#333' };
      return `<button type="button" class="ds-arc${ok ? '' : ' locked'}" data-arc="${ci}" style="--ac:${lc.c};--ae:${lc.e};--ak:${lc.ink}" ${ok ? '' : 'aria-disabled="true"'} aria-label="حباب‌های املا، فصل ${fa(ci + 1)}: ${esc(ch)}${ok ? (rec.best ? '، بهترین امتیاز ' + fa(rec.best) : '') : '، قفل: پس از املای درس ' + fa(first.n)}">
        <span class="bubs" aria-hidden="true"><i></i><i></i><i></i></span>
        <span class="t">فصل ${fa(ci + 1)}: ${esc(ch)}</span>
        <span class="s">${ok ? (rec.best ? '⭐'.repeat(rec.stars || 0) + ' رکورد ' + fa(rec.best) : '▶ بازی کن') : '🔒 بعد از املای درس ' + fa(first.n)}</span>
      </button>`;
    }).join('');
  }
  function playArcade(ci) {
    if (!window.DastanArcade) return;
    if (!arcadeOpen(ci)) { const first = D.lessons.find((l) => chapterOf(l) === ci); HC()?.say('اوّل «املا و واژه‌آموزی» درس ' + fa(first.n) + ' را انجام بده تا حباب‌های این فصل باز شود.', 'wise'); return; }
    const rec = profile.arcade['C' + ci] || { best: 0, stars: 0, plays: 0 }, startedAt = Date.now();
    HC()?.taskStart();
    DastanArcade.open({
      words: D.imla[ci], title: CHAPTERS[ci], best: rec.best, tone,
      onEnd: (r) => {
        const newBest = r.score > (rec.best || 0);
        rec.best = Math.max(rec.best || 0, r.score); rec.stars = Math.max(rec.stars || 0, r.stars); rec.plays = (rec.plays || 0) + 1;
        profile.arcade['C' + ci] = rec; profile.xp += Math.min(20, r.good);
        profile.ink = (profile.ink || 0) + r.ink; save(true);
        const stage = 'حباب‌های املا — فصل ' + fa(ci + 1) + ': ' + CHAPTERS[ci];
        if (r.wrongs.length) HC()?.reportAnswer({ gameId: GAME_ID, name: profile.name, stage, questionId: 'B' + (ci + 1) + ':' + startedAt, questionText: 'تشخیص املای درست واژه‌های فصل (بازی حباب‌ها)', studentAnswer: r.wrongs.map((w) => w.text).join('، '), correctAnswer: r.wrongs.map((w) => w.right).join('، '), isCorrect: false, attempts: 1 });
        HC()?.reportStage({ gameId: GAME_ID, name: profile.name, stage, stageId: 'B' + (ci + 1), solved: r.good, total: r.good + r.bad + r.missed, stars: r.stars, guided: 0, xp: profile.xp, durationSec: r.sec, startedAt });
        HC()?.say(r.bad === 0 && r.good ? 'چشم املایی‌ات خیلی تیز است! 👏' : 'واژه‌هایی که اشتباه شد را یک بار در دفترت بنویس؛ دفعهٔ بعد حتماً درست می‌گیری.', r.bad === 0 ? 'happy' : 'wise');
        return { newBest };
      },
      onClose: () => { const y = window.scrollY; renderHome(); window.scrollTo(0, y); const b = main.querySelector(`[data-arc="${ci}"]`); b && b.focus({ preventScroll: true }); }
    });
  }

  let MAP = null, mapWide = null;
  function mapModel(nextIdx) {
    return {
      lessons: D.lessons.map((l, i) => ({ n: l.n, title: l.title, ci: chapterOf(l), pct: progressOf(l) / stepsOf(l).length, stars: profile.done['L' + l.n] ? profile.done['L' + l.n].stars : 0, done: lessonFull(l), art: { has: !!l.art, done: !!l.art && stepComplete(l, 'art') }, cur: i === nextIdx })),
      chapters: CHAPTERS.map((ch, ci) => { const ls = D.lessons.filter((l) => chapterOf(l) === ci); return { name: ch, pct: ls.reduce((a, l) => a + progressOf(l), 0) / ls.reduce((a, l) => a + stepsOf(l).length, 0) }; }),
      pos: profile.pos, outfit: profile.outfit, nextIdx
    };
  }
  function drawMap(nextIdx, walkTo) {
    const box = $('dsMap'); if (!box || !window.DastanMap) return;
    MAP = DastanMap.render(box, mapModel(nextIdx), {
      open: (i) => { profile.pos = i; save(true); openLesson(i); window.scrollTo({ top: 0 }); },
      goal: () => renderCertificate(),
      arrive: (i) => { profile.pos = i; save(true); }
    });
    mapWide = MAP.wide;
    if (walkTo != null && profile.pos !== walkTo) setTimeout(() => MAP && MAP.walk(walkTo), 700);
  }
  let resizeT = 0;
  window.addEventListener('resize', () => { clearTimeout(resizeT); resizeT = setTimeout(() => { const box = $('dsMap'); if (box && MAP && (box.clientWidth >= 700) !== mapWide) drawMap(nextLessonIdx()); }, 200); });

  function renderHome() {
    const nextIdx = nextLessonIdx();
    const total = D.lessons.length, done = D.lessons.filter(lessonFull).length, pub = D.lessons.filter(lessonDone).length;
    const ax = allEx(), axDone = ax.filter((x) => exDone(x.k)).length;
    const arts = D.lessons.filter((l) => l.art), artDone = arts.filter((l) => stepComplete(l, 'art')).length;
    const pct = Math.round(((D.lessons.reduce((a, l) => a + progressOf(l), 0)) / D.lessons.reduce((a, l) => a + stepsOf(l).length, 0)) * 100);
    const started = D.lessons.some((l) => progressOf(l) > 0);
    const lands = CHAPTERS.filter((ch, ci) => D.lessons.filter((l) => chapterOf(l) === ci).every(lessonFull)).length;
    main.innerHTML = `${heroHtml()}
      <section class="ds-desk">
        <div class="card ds-hello">
          <p class="eyebrow">ماجرای سرزمین قصه‌ها — همراه کتاب نگارش فارسی پنجم</p>
          <h2>سلام ${esc(profile.name)}! رنگ‌های سرزمین قصه‌ها را برگردانیم؟</h2>
          <p>جوهر جادویی سرزمین قصه‌ها پخش شده و شش سرزمینش بی‌رنگ مانده‌اند. با قلم پَر حکیم، درس‌به‌درس جلو برو: <b>🔤 املا</b>، <b>📖 درک متن</b>، <b>✍️ نوشتن</b> و در پایان هر فصل <b>🎁 گنج هنر و سرگرمی</b>. هر پاسخ درست <b>💧 جوهر</b> می‌دهد؛ با آن برای مبین کلاه و شنل و همراه بخر!</p>
          <div class="row"><button type="button" class="btn-primary ds-cta" id="goNext">${started ? '🗺️ ادامهٔ ماجرا: درس ' + fa(nextIdx + 1) : '🗺️ شروع ماجرا از درس اوّل'}</button><button type="button" class="btn-soft" id="goLib">📕 کتاب من (${fa(pub)})</button></div>
        </div>
        <div class="card ds-meterbox" aria-label="پیشرفت من">
          <div class="ds-ring" style="--p:${pct}"><b>${fa(pct)}٪</b><small>پیشرفت</small></div>
          <ul class="ds-stats">
            <li><span aria-hidden="true">🌈</span><b>${fa(lands)} / ${fa(CHAPTERS.length)}</b> سرزمینِ رنگی</li>
            <li><span aria-hidden="true">📕</span><b>${fa(pub)} / ${fa(total)}</b> نوشتهٔ منتشرشده</li>
            <li><span aria-hidden="true">🧩</span><b>${fa(axDone)} / ${fa(ax.length)}</b> تمرین کتاب</li>
            <li><span aria-hidden="true">🎁</span><b>${fa(artDone)} / ${fa(arts.length)}</b> گنج پایان فصل</li>
          </ul>
        </div>
      </section>
      <section class="card ds-mapwrap" aria-labelledby="mapT">
        <div class="ds-map-head"><h3 id="mapT">🗺️ سرزمین قصه‌ها</h3><p class="muted">روی هر ایستگاه بزن تا مبین تا آن‌جا برود. حلقهٔ دور ایستگاه پیشرفت گام‌هاست؛ سرزمینی که درس‌هایش تمام شود، دوباره رنگی می‌شود. 🎁 صندوقچه‌ها گنج «هنر و سرگرمی» پایان فصل‌اند.</p></div>
        <div class="ds-map" id="dsMap"></div>
      </section>
      <section class="card ds-arcwrap" aria-labelledby="arcT">
        <h3 id="arcT">🫧 حباب‌های املا</h3>
        <p class="muted">بازی سرعتی با واژه‌های املایی هر فصل: حباب‌های «درست‌نوشته» را بترکان و از غلط‌ها دوری کن!</p>
        <div class="ds-arcs">${arcadeHtml()}</div>
      </section>
      <section class="card ds-wardwrap" aria-labelledby="wrT">
        <h3 id="wrT">🎒 کمد مبین</h3>
        <p class="muted">با جوهری که جمع کرده‌ای، برای قهرمان قصه کلاه، شال، قلم و همراه بخر. مبین با همین لباس‌ها روی نقشه راه می‌رود!</p>
        <div class="ds-wardrobe" id="wardrobe">${wardrobeHtml()}</div>
      </section>
      ${W() ? W().journey(D.lessons.map((l) => ({ title: 'درس ' + fa(l.n) + ': ' + l.title, solved: progressOf(l), total: stepsOf(l).length, locked: false })), { word: 'درس', nextIdx, done, total, title: 'فهرست سریع ۱۷ درس' }) : ''}
      ${W() ? W().certBanner({ done: pub, total, word: 'نوشته', taskWord: 'نوشته', nextIdx }) : ''}`;
    W()?.bind(main, { cert: renderCertificate });
    HC()?.paintFaces(main);
    main.querySelectorAll('[data-open-lesson]').forEach((b) => (b.onclick = () => openLesson(Number(b.getAttribute('data-open-lesson')))));
    drawMap(nextIdx, nextIdx);
    bindWardrobe();
    main.querySelectorAll('[data-arc]').forEach((b) => (b.onclick = () => playArcade(Number(b.getAttribute('data-arc')))));
    $('goNext').onclick = () => { if (MAP) MAP.walk(nextIdx, () => { profile.pos = nextIdx; save(true); openLesson(nextIdx); window.scrollTo({ top: 0 }); }); else openLesson(nextIdx); };
    $('goLib').onclick = renderLibrary;
    $('replayIntro').onclick = replayIntro;
    if (!introShown) { introShown = true; try { sessionStorage.setItem(INTRO_KEY, '1'); } catch { /* */ } if (!reduceMotion()) setTimeout(() => tone('page'), 900); }
    main.focus({ preventScroll: true });
  }

  /* ───────── درس ───────── */
  let L = 0, S = 0, stageStartedAt = Date.now();
  const EXI = {};
  function openLesson(i, step) {
    L = Math.max(0, Math.min(D.lessons.length - 1, i));
    const les = D.lessons[L], st = stepsOf(les);
    if (typeof step === 'string') step = Math.max(0, st.indexOf(step));
    if (step == null) { step = st.findIndex((k) => !stepComplete(les, k)); if (step < 0) step = st.indexOf('publish'); }
    S = step; stageStartedAt = stageStartedAt || Date.now();
    renderStep();
  }
  function head(les) {
    const st = stepsOf(les), g = D.genres[les.write.genre];
    const seen = Math.max(S, st.reduce((m, k, i) => (stepComplete(les, k) ? i + 1 : m), 0));
    return `<div class="row no-print" style="margin-bottom:10px"><button type="button" id="backHome">🗺️ بازگشت به نقشه</button><span class="spacer"></span>
        ${L > 0 ? '<button type="button" id="prevL">→ درس قبل</button>' : ''}${L < D.lessons.length - 1 ? '<button type="button" id="nextL">درس بعد ←</button>' : ''}</div>
      <div class="ds-lhead no-print" style="--c:${SPINE[L]}"><div class="ds-lhead-n" aria-hidden="true">${fa(les.n)}</div><div><p class="eyebrow">درس ${fa(les.n)} از ۱۷ — فصل ${esc(les.chapter)} — صفحهٔ ${fa(les.page)} کتاب${les.free ? ' — درس آزاد (فرهنگ بومی)' : ''}</p><h2>${esc(les.title)}</h2></div><span class="ds-genre"><span aria-hidden="true">${g.icon}</span> ${esc(g.name)}</span></div>
      <div class="no-print">${W() ? W().steps(st.map((x) => STEP_LABEL[x] + (stepComplete(les, x) ? ' ✓' : '')), S, Math.min(st.length - 1, seen)) : ''}</div>`;
  }
  function bindHead() {
    $('backHome').onclick = () => { stopAll(); renderHome(); };
    if ($('prevL')) $('prevL').onclick = () => openLesson(L - 1);
    if ($('nextL')) $('nextL').onclick = () => openLesson(L + 1);
    main.querySelectorAll('[data-hw-step]').forEach((b) => (b.onclick = () => { S = Number(b.getAttribute('data-hw-step')); renderStep(); }));
  }
  function stopAll() { /* */ }
  function go(step) { S = typeof step === 'string' ? stepsOf(D.lessons[L]).indexOf(step) : step; renderStep(); window.scrollTo({ top: 0, behavior: reduceMotion() ? 'auto' : 'smooth' }); }
  function nextStepOf(les, key) { const st = stepsOf(les), i = st.indexOf(key); return st[i + 1] || null; }
  function renderStep() {
    stopAll();
    const les = D.lessons[L], key = stepsOf(les)[S];
    HC()?.taskStart();
    if (key === 'imla' || key === 'read' || key === 'art') renderBook(les, key);
    else ({ idea: renderIdea, plan: renderPlan, write: renderWrite, review: renderReview, publish: renderPublish })[key](les);
    main.focus({ preventScroll: true });
  }
  function report(les, qid, q, ans, correct, ok, attempts) {
    HC()?.reportAnswer({ gameId: GAME_ID, name: profile.name, stage: 'درس ' + fa(les.n) + ': ' + les.title, questionId: 'L' + les.n + ':' + qid, questionText: q, studentAnswer: ans, correctAnswer: correct, isCorrect: ok, attempts: attempts || 1 });
    HC()?.answer(ok);
  }
  const fbHtml = '<div class="q-feedback" id="fb" role="status"></div>';
  const fb = (cls, html) => { const el = $('fb'); if (!el) return; el.className = 'q-feedback show ' + cls; el.innerHTML = html; };
  const navRow = (nextLabel) => `<div class="row" style="margin-top:14px"><span class="spacer"></span><button type="button" class="btn-gold" id="stepNext" ${nextLabel ? '' : 'hidden'}>${nextLabel || 'ادامه ←'}</button></div>`;

  /* ───────── تمرین‌های کتاب: املا و واژه‌آموزی / درک متن و کتاب‌خوانی / هنر و سرگرمی ───────── */
  const NEXT_LABEL = { read: 'برویم سراغ درک متن ←', idea: 'برویم سراغ نگارش ←', art: '' };
  function renderBook(les, key) {
    const list = exList(les, key), ek = 'L' + les.n + key;
    if (EXI[ek] == null || EXI[ek] >= list.length) { const f = list.findIndex((x) => !exDone(x.k)); EXI[ek] = f < 0 ? 0 : f; }
    const cur = EXI[ek], { ex, k } = list[cur], B = window.DastanBook;
    const secOf = (e) => D.SEC[e.sec] || D.SEC.read;
    const isArt = key === 'art', nDone = list.filter((x) => exDone(x.k)).length;
    main.innerHTML = head(les) + `<section class="card ds-bookstep${isArt ? ' art' : ''}" aria-labelledby="bkT">
      ${isArt ? `<div class="ds-artbanner"><span aria-hidden="true">🎨</span><div><b>هنر و سرگرمی و جمع‌بندی آموخته‌ها</b><small>پایان فصل «${esc(les.art.chapter)}» — صفحهٔ ${fa(les.art.p)} کتاب</small></div></div>` : ''}
      <div class="ds-bs-top"><h3 id="bkT">${isArt ? '🎨 کارهای پایان فصل' : key === 'imla' ? '🔤 املا و واژه‌آموزی' : '📖 درک متن' + (list.some((x) => x.ex.sec === 'kb') ? ' و کتاب‌خوانی' : '')}</h3><span class="ds-bs-count">${fa(nDone)} از ${fa(list.length)} انجام شد</span></div>
      <div class="ds-extabs" role="group" aria-label="تمرین‌های این بخش">${list.map((x, i) => `<button type="button" class="ds-extab${i === cur ? ' cur' : ''}${exDone(x.k) ? ' done' : ''}" data-ex="${i}" ${i === cur ? 'aria-current="step"' : ''}><span class="ic" aria-hidden="true">${B.ICON[x.ex.type] || '🧩'}</span><span class="tt">${fa(i + 1)}. ${esc(x.ex.title)}</span><small>${x.ex.sec === 'kb' ? '📚 کتاب‌خوانی — ' : ''}ص ${fa(x.ex.p)}${exDone(x.k) ? ' ✓' : ''}</small></button>`).join('')}</div>
      <div class="ds-exask"><span class="ds-pg" title="صفحهٔ کتاب">ص ${fa(ex.p)}</span><div><b class="ds-exsec">${secOf(ex).icon} ${esc(ex.sec === 'kb' ? D.SEC.kb.name : secOf(ex).name)}</b><p>${esc(ex.ask)}</p></div></div>
      <div id="exBox" class="ds-exbox"></div>${fbHtml}
      <div class="row ds-exnav"><button type="button" id="exPrev" ${cur ? '' : 'hidden'}>→ تمرین قبل</button><span class="spacer"></span><button type="button" class="btn-gold" id="exNext" hidden></button></div>
    </section>`;
    bindHead();
    main.querySelectorAll('[data-ex]').forEach((b) => (b.onclick = () => { EXI[ek] = Number(b.getAttribute('data-ex')); renderBook(les, key); }));
    $('exPrev').onclick = () => { EXI[ek] = cur - 1; renderBook(les, key); };
    const nb = $('exNext');
    const showNext = () => {
      nb.hidden = false;
      if (cur < list.length - 1) { nb.textContent = 'تمرین بعد ←'; nb.onclick = () => { EXI[ek] = cur + 1; renderBook(les, key); window.scrollTo({ top: 0, behavior: reduceMotion() ? 'auto' : 'smooth' }); }; }
      else { const nx = nextStepOf(les, key); if (nx) { nb.textContent = NEXT_LABEL[nx] || 'گام بعد ←'; nb.onclick = () => go(nx); } else { const ni = L < D.lessons.length - 1 ? L + 1 : -1; nb.textContent = ni > -1 ? 'درس بعد ←' : 'بازگشت به نقشه'; nb.onclick = () => (ni > -1 ? openLesson(ni) : renderHome()); } }
    };
    if (exDone(k)) showNext();
    const ctx = {
      fb, tone, say: (t, m) => HC()?.say(t, m || 'wise'),
      report: (qid, q, a, c, ok, att) => { report(les, key + (cur + 1) + ':' + qid, ex.title + ' — ' + q, a, c, ok, att); gameHit(ok); },
      saved: profile.ans[k], keep: (o) => { profile.ans[k] = o; saveSoon(); },
      done: (ratio, open, msg) => {
        const first = !exDone(k);
        if (first) { profile.ex[k] = Math.round(ratio * 100) / 100; profile.xp += open ? 6 : 4 + Math.round(ratio * 6); }
        const stars = open ? 3 : ratio >= 0.95 ? 3 : ratio >= 0.7 ? 2 : 1, gain = first ? stars * 3 : 0;
        save(); tone('win');
        fb('ok', `<div class="ds-win"><div class="ds-wstars" aria-label="${fa(stars)} ستاره از ۳">${[0, 1, 2].map((i) => `<span class="${i < stars ? 'on' : ''}" style="--i:${i}">★</span>`).join('')}</div><div class="ds-wtxt"><b>${msg || 'آفرین!'}</b>${first ? `<span class="ds-xp">+${fa(gain)} 💧 جوهر</span>` : ''}</div></div>`);
        if (gain) setTimeout(() => addInk(gain, $('fb')), 350);
        if (stars >= 2) FX()?.burst($('fb'), stars === 3 ? 34 : 18);
        const tab = main.querySelector('[data-ex="' + cur + '"]'); if (tab) { tab.classList.add('done', 'pop'); tab.querySelector('small').textContent = 'ص ' + fa(ex.p) + ' ✓'; }
        const cnt = main.querySelector('.ds-bs-count'); if (cnt) cnt.textContent = fa(list.filter((x) => exDone(x.k)).length) + ' از ' + fa(list.length) + ' انجام شد';
        if (first && list.every((x) => exDone(x.k))) {
          const land = CHAPTERS[chapterOf(les)], bonus = isArt ? 30 : 15;
          setTimeout(() => FX()?.chest({
            title: isArt ? '🎁 گنج پایان فصل «' + esc(les.art.chapter) + '»!' : key === 'imla' ? '🎁 صندوقچهٔ املا و واژه‌آموزی!' : '🎁 صندوقچهٔ درک متن!',
            text: isArt ? 'همهٔ کارهای «هنر و سرگرمی» این فصل انجام شد. رنگ‌های «' + esc(land) + '» روی نقشه درخشان‌تر شد!' : 'همهٔ تمرین‌های «' + (key === 'imla' ? 'املا و واژه‌آموزی' : 'درک متن') + '» درس ' + fa(les.n) + ' انجام شد.' + (key === 'imla' && chapterOf(les) >= 0 && D.lessons.find((l) => chapterOf(l) === chapterOf(les)) === les ? ' 🫧 بازی «حباب‌های املا»ی این فصل هم باز شد!' : ''),
            reward: '💧 +' + fa(bonus) + ' جوهر جادویی',
            button: 'برداشتن گنج ←',
            onClose: () => addInk(bonus, $('hudInk'))
          }), 900);
          HC()?.say(isArt ? 'پایان فصل را با هنر و سرگرمی جشن گرفتیم! 🎨' : key === 'imla' ? 'واژه‌ها آماده‌اند؛ حالا متن‌ها را با دقّت بخوانیم.' : 'درک متن تمام شد؛ حالا نوبت نوشتن خودت است!', 'happy');
          if (isArt) HC()?.reportStage({ gameId: GAME_ID, name: profile.name, stage: 'هنر و سرگرمی فصل ' + les.art.chapter, stageId: 'A' + les.n, solved: list.length, total: list.length, stars: 3, guided: 0, xp: profile.xp, durationSec: (Date.now() - stageStartedAt) / 1000, startedAt: stageStartedAt });
        } else if (ratio < 0.6) HC()?.say('اشکال ندارد؛ هر اشتباه یعنی یک چیز تازه یاد گرفتی.', 'wise');
        showNext(); nb.focus({ preventScroll: true });
      }
    };
    if (ex.type === 'comic') renderComic(les, ex, $('exBox'), ctx);
    else B.render(ex, $('exBox'), ctx);
  }

  /* ───────── ۲) ایده ───────── */
  function renderIdea(les) {
    const w = les.write, d = draft(les), g = D.genres[w.genre];
    main.innerHTML = head(les) + `<section class="card" aria-labelledby="idT"><h3 id="idT" style="margin-top:0">💡 ایده: موضوعت را انتخاب کن</h3>
      <div class="ds-task"><b>موضوع نگارش کتاب:</b> ${esc(w.ask)}</div>
      ${w.picture ? `<figure class="ds-picture">${ART.lessonPicture()}<figcaption>به تصویر خوب نگاه کن: چه رنگ‌ها، صداها و حرکت‌هایی در آن هست؟</figcaption></figure>` : ''}
      ${w.quote ? `<blockquote class="ds-quote ds-saadi">${esc(w.quote)}<small>— سعدی، گلستان</small></blockquote>` : ''}
      <div class="ds-topics" role="radiogroup" aria-label="موضوع‌ها">${w.topics.map((t, i) => `<button type="button" role="radio" class="ds-topic" data-t="${i}" aria-checked="${d.topic === t ? 'true' : 'false'}"><span class="ic" aria-hidden="true">${g.icon}</span>${esc(t)}</button>`).join('')}</div>
      ${w.genre !== 'continue' && w.topics.length > 1 ? `<div class="row" style="margin-top:8px"><label for="ownTopic" class="muted">موضوع دلخواه خودم (اگر کتاب اجازه داده):</label><input id="ownTopic" class="ds-in" maxlength="80" value="${w.topics.includes(d.topic) ? '' : esc(d.topic)}"></div>` : ''}
      ${fbHtml}${navRow(d.topic ? 'برویم سراغ نقشهٔ نوشته ←' : '')}</section>`;
    bindHead();
    const choose = (t) => {
      d.topic = t; if (w.startWithTopic && (!d.text || w.topics.some((x) => d.text.trim() === x))) d.text = t; save(true);
      main.querySelectorAll('.ds-topic').forEach((b) => b.setAttribute('aria-checked', String(w.topics[Number(b.getAttribute('data-t'))] === t)));
      const nb = $('stepNext'); nb.hidden = false; nb.textContent = 'برویم سراغ نقشهٔ نوشته ←';
      HC()?.say(tipFor(w.genre), 'wise'); tone('tick');
    };
    main.querySelectorAll('.ds-topic').forEach((b) => (b.onclick = () => choose(w.topics[Number(b.getAttribute('data-t'))])));
    if ($('ownTopic')) $('ownTopic').onchange = (e) => { const v = e.target.value.trim(); if (v.length > 2) choose(v); };
    $('stepNext').onclick = () => go('plan');
  }
  function tipFor(genre) {
    return ({ picture: 'خوب نگاه کن و گوش بده؛ نویسنده‌ها جزئیات را می‌بینند: رنگ، صدا، نور، حرکت.', poem2story: 'شعر را به قصه تبدیل کن: شخصیت‌ها، زمان و مکان را نگه دار و رویدادها را با جزئیات بگو.', memory: 'خاطره وقتی زنده می‌شود که زمان، مکان و آدم‌هایش را دقیق بگویی.', rewrite: 'اوّل خوب بفهم، بعد با زبان خودت و ساده بنویس.', feeling: 'چشمانت را ببند و صدا را دوباره در ذهنت بشنو. چه حسی داری؟ چرا؟', custom: 'از بزرگ‌ترها بپرس؛ آن‌ها گنجینهٔ رسم‌های محلّی‌اند.', life: 'قهرمان‌ها را با جزئیات معرفی کن: ظاهر، اخلاق و کاری که کردند.', compare: 'دو ستون بکش: گذشته و امروز. شباهت‌ها و تفاوت‌ها را پیدا کن.', bio: 'زندگی‌نامه یعنی نام، زمان و مکان زندگی، تحصیلات، آثار و نقش او.', summary: 'خلاصه یعنی فقط رویدادهای اصلی، به ترتیب، و پیام در پایان.', continue: 'خودت را جای نویسنده بگذار؛ بعد چه شد؟ تخیّلت را آزاد کن!', report: 'گزارش کوتاه است و فقط اصل موضوع را می‌گوید: چه، کجا، کی و جزئیات مهم.', research: 'اوّل بخوان و یادداشت بردار؛ بعد بنویس و منبع‌ها را معرفی کن.' })[genre] || 'آفرین! بیا شروع کنیم.';
  }

  /* ───────── ۳) نقشهٔ نوشته ───────── */
  function renderPlan(les) {
    const w = les.write, d = draft(les), g = D.genres[w.genre];
    main.innerHTML = head(les) + `<section class="card" aria-labelledby="plT"><h3 id="plT" style="margin-top:0">🗺️ نقشهٔ نوشته: ${esc(d.topic || '')}</h3>
      <p class="muted" style="margin:0 0 10px">پیش از نوشتن، ایده‌هایت را کوتاه و فهرست‌وار یادداشت کن. لازم نیست جمله کامل باشد.</p>
      ${w.genre === 'compare' ? '<div class="ds-venn" aria-hidden="true"><span>گذشته</span><span>هر دو</span><span>امروز</span></div>' : ''}
      <div class="ds-plan">${g.plan.map((f) => `<label class="ds-pf"><span>${esc(f.l)}</span><textarea rows="2" data-f="${f.k}">${esc(d.plan[f.k] || '')}</textarea></label>`).join('')}</div>
      ${fbHtml}${navRow('برویم بنویسیم ←')}</section>`;
    bindHead();
    main.querySelectorAll('[data-f]').forEach((ta) => (ta.oninput = () => { d.plan[ta.getAttribute('data-f')] = ta.value; saveSoon(); }));
    $('stepNext').onclick = () => {
      const n = Object.values(d.plan).filter((v) => String(v).trim()).length;
      if (n < 2) { fb('info', 'دست‌کم دو بخش از نقشه را کوتاه پر کن تا نوشتن آسان‌تر شود.'); return; }
      go('write');
    };
  }

  /* ───────── ۴) نوشتن ───────── */
  function renderWrite(les) {
    const w = les.write, d = draft(les), g = D.genres[w.genre], a = w.auto || {};
    const chips = [...new Set([].concat(a.conn || [], D.helpers.conn.slice(0, 8), a.senses ? D.helpers.senses.slice(0, 10) : [], a.ending ? ['در پایان', 'فهمیدم که'] : [], a.compare ? ['برخلاف', 'مانند', 'در حالی که'] : []))];
    main.innerHTML = head(les) + `<section class="ds-writegrid">
      <div class="card ds-paper-card">
        <h3 style="margin-top:0">✍️ نوشتن: ${esc(d.topic || '')}</h3>
        <label class="ds-lab" for="wTitle">عنوان نوشته${a.title ? ' (کتاب خواسته است)' : ''}</label><input id="wTitle" class="ds-in ds-title-in" maxlength="70" value="${esc(d.title)}" placeholder="یک نام زیبا برای نوشته‌ات">
        <label class="ds-lab" for="wText">متن (هر بند را با Enter جدا کن)</label>
        <textarea id="wText" class="ds-paper" rows="14" spellcheck="false">${esc(d.text)}</textarea>
        <div class="ds-chips" role="group" aria-label="واژه‌های کمکی برای افزودن به متن">${chips.map((c) => `<button type="button" data-ins="${esc(c)}">${esc(c)}</button>`).join('')}</div>
        <div class="ds-meter" id="meter" aria-live="polite"></div>
      </div>
      <aside class="card ds-side">
        <h4 style="margin:0 0 6px">🗺️ نقشهٔ من</h4>
        <dl class="ds-planview">${g.plan.map((f) => d.plan[f.k] ? `<dt>${esc(f.l)}</dt><dd>${esc(d.plan[f.k])}</dd>` : '').join('') || '<dt class="sr">نقشه</dt><dd class="muted">نقشه خالی است.</dd>'}</dl>
        <h4 style="margin:12px 0 6px">✅ کتاب گفته توجّه کنیم:</h4>
        <ul class="ds-tips">${w.tips.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
      </aside></section>
      <div class="card" style="margin-top:12px">${fbHtml}${navRow('بازبینی نوشته ←')}</div>`;
    bindHead();
    const ta = $('wText'), ti = $('wTitle');
    const meter = () => {
      const t = ta.value, nw = words(t), np = paras(t), ns = sentences(t);
      const pu = PUN.filter((p) => t.includes(p)).join(' ');
      const cn = has(t, D.helpers.conn);
      $('meter').innerHTML = `<span class="${nw >= w.words ? 'ok' : ''}">📝 ${fa(nw)} / ${fa(w.words)} واژه</span><span class="${np >= w.paras ? 'ok' : ''}">¶ ${fa(np)} / ${fa(w.paras)} بند</span><span>💬 ${fa(ns)} جمله</span><span>🔣 ${pu || '—'}</span><span>🔗 ${cn.slice(0, 5).join('، ') || '—'}</span>` +
        `<i class="bar"><b style="width:${Math.min(100, (nw / w.words) * 100)}%"></b></i>`;
    };
    ta.oninput = () => { d.text = ta.value; meter(); saveSoon(); };
    ti.oninput = () => { d.title = ti.value; saveSoon(); };
    main.querySelectorAll('[data-ins]').forEach((b) => (b.onclick = () => {
      const v = ' ' + b.getAttribute('data-ins') + ' ', s = ta.selectionStart ?? ta.value.length, e = ta.selectionEnd ?? s;
      ta.value = ta.value.slice(0, s) + v + ta.value.slice(e); ta.focus(); ta.selectionStart = ta.selectionEnd = s + v.length; ta.oninput();
    }));
    meter();
    $('stepNext').onclick = () => {
      if (words(ta.value) < 15) { fb('info', 'هنوز خیلی کم نوشته‌ای؛ دست‌کم چند جمله بنویس.'); return; }
      save(); go('review');
    };
  }

  /* ───────── ۵) بازبینی ───────── */
  function renderReview(les) {
    const w = les.write, d = draft(les), an = analyse(les, d);
    d.checks = (d.checks || []).filter((i) => i < w.tips.length);
    main.innerHTML = head(les) + `<section class="card" aria-labelledby="rvT"><h3 id="rvT" style="margin-top:0">🔍 بازبینی مثل یک نویسنده</h3>
      <div class="ds-review">
        <div><h4>۱) فهرست «توجّه» کتاب — خودت بررسی کن</h4><p class="muted" style="margin:0 0 6px">نوشته‌ات را یک بار آرام و بلند بخوان؛ هر مورد را که رعایت کرده‌ای، علامت بزن. اگر نه، برگرد و درستش کن.</p>
          <div class="ds-checks">${w.tips.map((t, i) => `<label class="ds-check"><input type="checkbox" data-c="${i}" ${d.checks.includes(i) ? 'checked' : ''}><span>${esc(t)}</span></label>`).join('')}</div></div>
        <div><h4>۲) ذره‌بین حکیم</h4><p class="muted" style="margin:0 0 6px">حکیم چند نکته را خودکار نگاه کرد (فقط برای راهنمایی):</p>
          <ul class="ds-auto">${an.map((x) => `<li class="${x.ok ? 'ok' : 'no'}"><b>${x.ok ? '✓' : '•'} ${esc(x.label)}</b> <small>${esc(x.got)}</small>${x.ok ? '' : `<span class="tip">${esc(x.tip)}</span>`}</li>`).join('')}</ul></div>
      </div>
      <div class="row" style="margin-top:12px"><button type="button" id="backEdit">✏️ برگرد و ویرایش کن</button><span class="spacer"></span><button type="button" class="btn-gold" id="stepNext">منتشر کن ←</button></div>${fbHtml}</section>`;
    bindHead();
    main.querySelectorAll('[data-c]').forEach((c) => (c.onchange = () => { const i = Number(c.getAttribute('data-c')); d.checks = c.checked ? [...new Set(d.checks.concat(i))] : d.checks.filter((x) => x !== i); save(true); }));
    $('backEdit').onclick = () => go('write');
    $('stepNext').onclick = () => {
      if (d.checks.length < w.tips.length) { fb('info', 'همهٔ موارد فهرست «توجّه» را بررسی کن؛ اگر موردی را رعایت نکرده‌ای، برگرد و درستش کن.'); return; }
      const miss = an.filter((x) => !x.ok);
      if (miss.length > 1 && !$('fb').dataset.warned) { $('fb').dataset.warned = '1'; fb('info', 'حکیم هنوز ' + fa(miss.length) + ' نکته پیدا کرده است. می‌خواهی برگردی و بهترش کنی؟ اگر نه، دوباره «منتشر کن» را بزن.'); HC()?.say('نویسنده‌های بزرگ هم چند بار بازنویسی می‌کنند!', 'wise'); return; }
      go('publish');
    };
  }

  /* ───────── ۶) انتشار ───────── */
  function pageHtml(les, d, big) {
    const cast = (d.cast || []).map((id) => D.cast.find((c) => c.id === id)).filter(Boolean);
    const xs = cast.length === 1 ? [200] : cast.length === 2 ? [140, 260] : [100, 200, 300];
    return `<article class="ds-page${big ? ' big' : ''}">
      <div class="ds-page-art"><svg viewBox="0 0 400 260" aria-hidden="true">${ART.scene(d.scene)}${cast.map((c, i) => ART.person(c, xs[i], 150, 0.95, i % 2 === 1)).join('')}</svg></div>
      <h3 class="ds-page-title">${esc(d.title || d.topic || les.title)}</h3>
      <p class="ds-page-by">نوشتهٔ ${esc(profile.name)} — درس ${fa(les.n)}: ${esc(les.title)}</p>
      <div class="ds-page-text">${(d.text || '').split(/\n+/).filter((p) => p.trim()).map((p) => `<p>${esc(p)}</p>`).join('')}</div>
    </article>`;
  }
  function renderPublish(les) {
    const d = draft(les), done = profile.done['L' + les.n];
    main.innerHTML = head(les) + `<section class="ds-pubgrid">
      <div class="card no-print"><h3 style="margin-top:0">📖 انتشار در «کتاب من»</h3>
        <p class="muted" style="margin:0 0 8px">برای نوشته‌ات تصویر بساز: یک صحنه و حداکثر سه شخصیت انتخاب کن.</p>
        <h4 style="margin:6px 0">صحنه</h4><div class="ds-scenes">${D.scenes.map((s) => `<button type="button" class="ds-sc" data-sc="${s.id}" aria-pressed="${d.scene === s.id}"><svg viewBox="0 0 400 260" aria-hidden="true">${ART.scene(s.id)}</svg><span>${esc(s.name)}</span></button>`).join('')}</div>
        <h4 style="margin:10px 0 6px">شخصیت‌ها</h4><div class="ds-castpick">${D.cast.map((c) => `<button type="button" data-cast="${c.id}" aria-pressed="${(d.cast || []).includes(c.id)}"><svg viewBox="-30 -30 60 120" aria-hidden="true">${ART.person(c, 0, 0, 0.9)}</svg><span>${esc(c.name)}</span></button>`).join('')}</div>
        <div class="row" style="margin-top:12px">${done ? '' : '<button type="button" class="btn-gold" id="pubBtn">📖 منتشر کن</button>'}<button type="button" class="btn-primary" id="printBtn">🖨️ چاپ برگهٔ نوشته (A4)</button><button type="button" id="editBtn">✏️ ویرایش متن</button></div>
        ${fbHtml}</div>
      <div id="pagePrev">${pageHtml(les, d, true)}</div></section>
      <div class="row no-print" style="margin-top:12px"><span class="spacer"></span><button type="button" class="btn-gold" id="stepNext" ${done ? '' : 'hidden'}>${les.art ? '🎨 هنر و سرگرمی پایان فصل ←' : (L < D.lessons.length - 1 ? 'درس بعد ←' : '📚 کتاب من')}</button></div>`;
    bindHead();
    const repaint = () => { $('pagePrev').innerHTML = pageHtml(les, d, true); save(true); };
    main.querySelectorAll('[data-sc]').forEach((b) => (b.onclick = () => { d.scene = b.getAttribute('data-sc'); main.querySelectorAll('[data-sc]').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); repaint(); tone('tick'); }));
    main.querySelectorAll('[data-cast]').forEach((b) => (b.onclick = () => {
      const id = b.getAttribute('data-cast'); d.cast = d.cast || [];
      if (d.cast.includes(id)) d.cast = d.cast.filter((x) => x !== id); else { if (d.cast.length >= 3) d.cast.shift(); d.cast.push(id); }
      main.querySelectorAll('[data-cast]').forEach((x) => x.setAttribute('aria-pressed', String(d.cast.includes(x.getAttribute('data-cast'))))); repaint(); tone('tick');
    }));
    $('printBtn').onclick = () => window.print();
    $('editBtn').onclick = () => go('write');
    const next = () => { if (les.art) go('art'); else if (L < D.lessons.length - 1) openLesson(L + 1); else renderLibrary(); };
    $('stepNext').onclick = next;
    if ($('pubBtn')) $('pubBtn').onclick = () => {
      const stars = starsFor(les), an = analyse(les, d);
      d.published = today();
      profile.done['L' + les.n] = { stars, date: today() }; profile.xp += 30; save(); tone('page');
      report(les, 'write', 'نگارش (' + D.genres[les.write.genre].name + '): ' + d.topic, ((d.title ? d.title + ' — ' : '') + d.text).slice(0, 900), 'رعایت فهرست توجّه کتاب', an.every((x) => x.ok), 1);
      HC()?.reportStage({ gameId: GAME_ID, name: profile.name, stage: 'درس ' + fa(les.n) + ': ' + les.title, stageId: 'L' + les.n, solved: an.filter((x) => x.ok).length, total: an.length, stars, guided: 0, xp: profile.xp, durationSec: (Date.now() - stageStartedAt) / 1000, startedAt: stageStartedAt });
      stageStartedAt = Date.now();
      HC()?.stageDone('درس ' + fa(les.n), stars === 3);
      $('pubBtn').remove(); $('stepNext').hidden = false;
      addInk(20, $('pagePrev'));
      fb('ok', 'نوشته‌ات در «کتاب من» منتشر شد! ' + '★'.repeat(stars));
      const allDone = D.lessons.every(lessonDone), ni = D.lessons.findIndex((l) => !lessonDone(l));
      const w = W();
      if (w) setTimeout(() => w.celebrate({ key: GAME_ID + ':L' + les.n, word: 'نوشته', title: 'درس ' + fa(les.n) + ': ' + les.title, stars, badge: D.genres[les.write.genre].name, isFinal: allDone,
        text: allDone ? 'هر هفده نوشتهٔ کتاب منتشر شد! حالا یک نویسندهٔ واقعی هستی.' : 'نوشته‌ات با تصویرش در «کتاب من» نشست. می‌توانی آن را چاپ کنی و به معلّم و خانواده‌ات نشان بدهی.',
        onNext: les.art ? () => go('art') : (ni > -1 ? () => openLesson(ni) : null), nextLabel: les.art ? 'هنر و سرگرمی ←' : (ni > -1 ? 'نوشتهٔ بعدی ←' : ''), onMap: renderHome, onCert: renderCertificate, reviewLabel: 'دیدن نوشته‌ام' }), 600);
    };
  }

  /* ───────── کمیک‌ساز (هنر و سرگرمی درس ۵: گفت‌وگوی دو نفره) ───────── */
  function renderComic(les, art, box, ctx) {
    const k = 'L' + les.n;
    const cm = profile.comics[k] || { topic: art.topics[0], panels: [0, 1, 2].map((i) => ({ scene: i === 0 ? 'home' : i === 1 ? 'road' : 'bazaar', a: 'mobin', b: 'mostafa', ta: '', tb: '' })) };
    box.innerHTML = `<div class="ds-comicwrap"><p class="muted dsb-hint">🎭 کمیک‌ساز: موضوع را انتخاب کن، در هر قاب صحنه و دو شخصیت را بچین و حرف هر کدام را بنویس.</p>
      <div class="row no-print" role="group" aria-label="موضوع گفت‌وگو">${art.topics.map((t) => `<button type="button" data-ct="${esc(t)}" aria-pressed="${cm.topic === t}">${esc(t)}</button>`).join('')}</div>
      <div class="ds-comic" id="comic"></div>
      <div class="row no-print" style="margin-top:10px"><button type="button" class="btn-primary" id="cPrint">🖨️ چاپ کمیک</button><span class="spacer"></span><button type="button" class="btn-gold" id="cSave">ذخیرهٔ گفت‌وگو ✓</button></div></div>`;
    const castOpts = (sel) => D.cast.map((c) => `<option value="${c.id}" ${c.id === sel ? 'selected' : ''}>${esc(c.name)}</option>`).join('');
    const draw = () => {
      $('comic').innerHTML = cm.panels.map((p, i) => {
        const A = D.cast.find((c) => c.id === p.a), B = D.cast.find((c) => c.id === p.b);
        return `<div class="ds-panel"><div class="ds-panel-art"><svg viewBox="0 0 400 260" aria-hidden="true">${ART.scene(p.scene)}${ART.person(A, 285, 138, 1.12, true, i === 2 ? 'wow' : '')}${ART.person(B, 115, 138, 1.12, false)}</svg>
          <div class="bub r">${esc(p.ta) || '…'}</div><div class="bub l">${esc(p.tb) || '…'}</div><span class="pn">${fa(i + 1)}</span></div>
          <div class="ds-panel-ed no-print"><label>صحنه <select data-p="${i}" data-k="scene">${D.scenes.map((s) => `<option value="${s.id}" ${s.id === p.scene ? 'selected' : ''}>${esc(s.name)}</option>`).join('')}</select></label>
          <label>نفر اوّل <select data-p="${i}" data-k="a">${castOpts(p.a)}</select></label><label>نفر دوم <select data-p="${i}" data-k="b">${castOpts(p.b)}</select></label>
          <label class="w">${esc(A.name)} می‌گوید: <input data-p="${i}" data-k="ta" maxlength="70" value="${esc(p.ta)}"></label><label class="w">${esc(B.name)} می‌گوید: <input data-p="${i}" data-k="tb" maxlength="70" value="${esc(p.tb)}"></label></div></div>`;
      }).join('');
      $('comic').querySelectorAll('select').forEach((s) => (s.onchange = () => { cm.panels[Number(s.getAttribute('data-p'))][s.getAttribute('data-k')] = s.value; draw(); }));
      $('comic').querySelectorAll('input').forEach((s) => (s.onchange = () => { cm.panels[Number(s.getAttribute('data-p'))][s.getAttribute('data-k')] = s.value; draw(); }));
    };
    draw();
    box.querySelectorAll('[data-ct]').forEach((b) => (b.onclick = () => { cm.topic = b.getAttribute('data-ct'); box.querySelectorAll('[data-ct]').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); }));
    $('cPrint').onclick = () => window.print();
    $('cSave').onclick = () => {
      const filled = cm.panels.filter((p) => p.ta.trim() && p.tb.trim()).length;
      if (filled < 3) { fb('info', 'در هر سه قاب، حرف هر دو نفر را بنویس تا گفت‌وگو کامل شود. (' + fa(filled) + ' از ۳)'); return; }
      profile.comics[k] = cm; save(true);
      ctx.report('comic', 'گفت‌وگوی دو نفره دربارهٔ ' + cm.topic, cm.panels.map((p) => p.ta + ' / ' + p.tb).join(' | ').slice(0, 600), 'گفت‌وگوی کامل در سه قاب', true);
      ctx.done(1, true, 'کمیک گفت‌وگوی تو ذخیره شد! می‌توانی چاپش کنی.');
    };
  }

  /* ───────── کتاب من ───────── */
  function renderLibrary() {
    const pub = D.lessons.filter(lessonDone);
    main.innerHTML = `<div class="row no-print" style="margin-bottom:10px"><button type="button" id="backHome">🗺️ بازگشت به نقشه</button><span class="spacer"></span>${pub.length ? '<button type="button" class="btn-primary" id="printAll">🖨️ چاپ کتاب من (برای معلّم)</button>' : ''}</div>
      <section class="ds-cover"><h2>کتاب من</h2><p>نوشته‌های ${esc(profile.name)} — نگارش فارسی پنجم</p><p class="muted">${fa(pub.length)} نوشته — ${fa(totalWords())} واژه</p></section>
      ${pub.length ? `<div class="ds-lib">${pub.map((l) => `<div class="ds-lib-item">${pageHtml(l, draft(l))}<div class="row no-print"><button type="button" data-ed="${l.n - 1}">✏️ ویرایش</button></div></div>`).join('')}</div>` : '<p class="card">هنوز نوشته‌ای منتشر نکرده‌ای. از نقشهٔ سرزمین قصه‌ها یک درس را شروع کن!</p>'}`;
    $('backHome').onclick = renderHome;
    if ($('printAll')) $('printAll').onclick = () => window.print();
    main.querySelectorAll('[data-ed]').forEach((b) => (b.onclick = () => openLesson(Number(b.getAttribute('data-ed')), 'write')));
    main.focus({ preventScroll: true });
  }

  /* ───────── گواهی‌نامه ───────── */
  function renderCertificate() {
    const pub = D.lessons.filter(lessonDone).length, stars = totalStars();
    main.innerHTML = `<div class="no-print" style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:16px">
        <button type="button" id="certBack">🗺️ بازگشت به نقشه</button><button type="button" class="btn-primary" id="btnPrintCert">🖨️ چاپ استاندارد A4 / ذخیرهٔ PDF</button></div><div id="hkCertMount"></div>`;
    window.HakimCert?.mount($('hkCertMount'), {
      world: 'داستان‌سرا', program: 'کارگاه نویسندگی نگارش فارسی پنجم',
      subtitle: pub === 17 ? 'نویسندهٔ کوچک — نگارش فارسی پایهٔ پنجم' : 'پیشرفت در نگارش — فارسی پایهٔ پنجم',
      name: profile.name, number: 'HK-DS-' + fa(pub) + '-' + fa(stars), accent: '#5b3a8c', accent2: '#c0392b',
      course: 'کارگاه تعاملی «داستان‌سرا» (کتاب نگارش فارسی پنجم)',
      achievement: pub === 17 ? 'هر هفده نوشتهٔ کتاب را با گام‌های ایده، نقشه، نوشتن، بازبینی و انتشار به پایان رسانده و تمرین‌های املا، درک متن و هنر و سرگرمی کتاب را انجام داده' : fa(pub) + ' نوشته از ۱۷ نوشتهٔ کتاب را منتشر کرده',
      stats: [{ icon: '📖', value: fa(pub) + ' / ۱۷', label: 'نوشتهٔ منتشرشده' }, { icon: '⭐', value: fa(stars) + ' / ۵۱', label: 'ستاره' }, { icon: '✍️', value: fa(totalWords()), label: 'واژهٔ نوشته‌شده' }, { icon: '🧩', value: fa(allEx().filter((x) => exDone(x.k)).length) + ' / ' + fa(allEx().length), label: 'تمرین کتاب' }],
      skillsTitle: 'کارنامهٔ نوشته‌ها',
      skills: D.lessons.map((l) => ({ title: 'درس ' + fa(l.n) + ': ' + l.title, sub: D.genres[l.write.genre].name + ' — ' + fa(progressOf(l)) + '/' + fa(stepsOf(l).length) + ' گام' + (profile.done['L' + l.n] ? ' — ' + '★'.repeat(profile.done['L' + l.n].stars) : ''), done: lessonDone(l) })),
      quote: pub === 17 ? 'نوشتن یعنی دیدن، اندیشیدن و گفتن. آفرین بر قلمت!' : 'هر نوشته که منتشر کنی، این‌جا ثبت می‌شود. هر روز کمی بنویس!',
      seal: { label: 'داستان‌سرا', sub: pub === 17 ? 'مهر نویسندهٔ کوچک' : 'مهر پیشرفت' }
    });
    $('certBack').onclick = renderHome;
    $('btnPrintCert').onclick = () => (window.HakimCert ? window.HakimCert.print() : window.print());
    main.focus({ preventScroll: true });
  }

  /* ───────── نوار ابزار ───────── */
  $('homeNavBtn').onclick = () => { stopAll(); renderHome(); };
  $('libNavBtn').onclick = renderLibrary;
  $('certNavBtn').onclick = renderCertificate;
  const sb = $('soundBtn');
  const paintSound = () => { sb.textContent = profile.sound ? '🔊 صدا: روشن' : '🔇 صدا: خاموش'; sb.setAttribute('aria-pressed', String(!!profile.sound)); };
  sb.onclick = () => { profile.sound = !profile.sound; paintSound(); save(); tone('tick'); };
  paintSound();
  $('helpBtn').onclick = () => $('helpDialog').showModal();
  $('closeHelpBtn').onclick = () => $('helpDialog').close();
  hud();
  HC()?.mount({ gameId: GAME_ID, music: 'audio/suno/bed-journey.mp3', name: profile.name, intro: 'سلام نویسندهٔ کوچک! من حکیمم. در داستان‌سرا با هم ایده پیدا می‌کنیم، نقشه می‌کشیم، می‌نویسیم و نوشته‌ات را منتشر می‌کنیم.' });
  renderHome();

  window.DastanApp = { getState: () => profile, openLesson, renderHome, renderLibrary, renderCertificate, analyse, stepsOf };
})();
