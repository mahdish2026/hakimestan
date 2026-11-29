/* داستان‌سرا — کارگاه نویسندگی همراه کتاب «نگارش فارسی پنجم» (حکیمستان)
   هر درس: 🧩 گرم کردن (از تمرین‌های کتاب) ← 💡 ایده ← 🗺️ نقشهٔ نوشته ← ✍️ نوشتن ← 🔍 بازبینی با «توجّه» کتاب ← 📖 انتشار در «کتاب من». */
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
  function blank() { return { name: '', xp: 0, warm: {}, drafts: {}, done: {}, comics: {}, sound: false }; }
  function loadState() {
    const base = blank();
    try { const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null'); if (raw && typeof raw === 'object') Object.assign(base, raw); } catch { /* */ }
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
    const w = profile.warm['L' + les.n] ?? 1;
    const s = r * 0.7 + w * 0.3;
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
  const STEPS = ['warm', 'idea', 'plan', 'write', 'review', 'publish'];
  const STEP_LABEL = { warm: '🧩 گرم کردن', idea: '💡 ایده', plan: '🗺️ نقشه', write: '✍️ نوشتن', review: '🔍 بازبینی', publish: '📖 انتشار', comic: '🎭 کمیک‌ساز' };
  function stepsOf(les) { return les.art ? STEPS.concat('comic') : STEPS; }
  function progressOf(les) {
    const d = profile.drafts['L' + les.n];
    let p = 0;
    if (profile.warm['L' + les.n] != null) p++;
    if (d && d.topic) p++;
    if (d && Object.values(d.plan || {}).filter((v) => String(v).trim()).length >= 2) p++;
    if (d && words(d.text || '') >= 15) p++;
    if (d && d.checks && d.checks.length >= les.write.tips.length) p++;
    if (lessonDone(les)) p++;
    if (les.art && profile.comics['L' + les.n]) p++;
    return p;
  }
  const totalStars = () => D.lessons.reduce((a, l) => a + (profile.done['L' + l.n] ? profile.done['L' + l.n].stars : 0), 0);
  const totalWords = () => D.lessons.reduce((a, l) => a + (profile.done['L' + l.n] ? words((profile.drafts['L' + l.n] || {}).text || '') : 0), 0);
  function hud() {
    $('hudStars').textContent = '⭐ ' + fa(totalStars()) + ' / ' + fa(D.lessons.length * 3);
    $('hudBooks').textContent = '📖 ' + fa(D.lessons.filter(lessonDone).length) + ' / ۱۷ نوشته';
    $('hudWords').textContent = '✍️ ' + fa(totalWords()) + ' واژه';
  }
  const nextLessonIdx = () => { const i = D.lessons.findIndex((l) => !lessonDone(l)); return i < 0 ? D.lessons.length - 1 : i; };

  /* ───────── خانه: کتابخانهٔ نویسنده ───────── */
  const SPINE = ['#c0392b', '#2471a3', '#1e8449', '#b9770e', '#7d3c98', '#117a65', '#a04000', '#1f618d', '#943126', '#196f3d', '#6c3483', '#b03a2e', '#21618c', '#9a7d0a', '#0e6655', '#784212', '#5b2c6f'];
  function heroArt() {
    return `<div class="ds-hero-art" aria-hidden="true"><svg viewBox="0 0 420 300" preserveAspectRatio="xMidYMid slice">
      <defs><linearGradient id="dsWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b2a52"/><stop offset="1" stop-color="#6a4c8c"/></linearGradient>
      <linearGradient id="dsPage" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fffaf0"/><stop offset="1" stop-color="#f3e6cc"/></linearGradient></defs>
      <rect width="420" height="300" fill="url(#dsWall)"/>
      <g class="ds-stars">${Array.from({ length: 18 }, (_, i) => `<circle cx="${(i * 71) % 420}" cy="${(i * 37) % 120 + 8}" r="${i % 3 ? 1.4 : 2.2}" fill="#fff" opacity=".8"/>`).join('')}</g>
      <circle cx="350" cy="56" r="26" fill="#fff3c4"/><circle cx="360" cy="48" r="24" fill="#3b2a52"/>
      <rect x="0" y="210" width="420" height="90" fill="#8d5a2b"/><rect x="0" y="206" width="420" height="10" fill="#a8723e"/>
      <g transform="translate(120 150)"><path d="M0 60 L90 40 L90 -20 L0 0z" fill="url(#dsPage)" stroke="#c9a26b"/><path d="M180 60 L90 40 L90 -20 L180 0z" fill="#fffdf6" stroke="#c9a26b"/>
        <path class="ds-line" d="M14 14 L80 0 M14 26 L80 12 M14 38 L70 26" stroke="#5b3a8c" stroke-width="2.5" stroke-linecap="round"/>
        <path class="ds-line ds-line2" d="M100 0 L166 14 M100 12 L166 26 M100 24 L150 34" stroke="#5b3a8c" stroke-width="2.5" stroke-linecap="round"/>
        <g class="ds-pen"><path d="M150 -60 L172 -6 L166 -2 L144 -56z" fill="#f0c25b" stroke="#8a5a14"/><path d="M166 -2 L172 -6 L172 4z" fill="#333"/></g></g>
      <g transform="translate(330 200)"><rect x="-14" y="-24" width="28" height="26" rx="6" fill="#2c3e50"/><rect x="-10" y="-30" width="20" height="8" rx="3" fill="#34495e"/></g>
      <g class="ds-letters" fill="#ffe08a" font-family="Vazirmatn, sans-serif" font-weight="900"><text x="60" y="120" font-size="26">الف</text><text x="290" y="130" font-size="22">ب</text><text x="230" y="90" font-size="18">ق</text><text x="110" y="70" font-size="20">د</text></g>
    </svg><span class="ds-hakim" data-hk-face="happy"></span></div>`;
  }
  function renderHome() {
    const nextIdx = nextLessonIdx();
    const units = D.lessons.map((l) => ({ title: 'درس ' + fa(l.n) + ': ' + l.title, solved: lessonDone(l) ? 1 : 0, total: 1, locked: false }));
    const done = units.reduce((a, u) => a + u.solved, 0), total = units.length;
    const chapters = [...new Set(D.lessons.map((l) => l.chapter))];
    main.innerHTML = `
      <section class="ds-hero">
        <div class="card ds-hero-copy">
          <p class="eyebrow">کارگاه نویسندگی — نگارش فارسی پنجم</p>
          <h2>سلام ${esc(profile.name)}! امروز چه می‌نویسیم؟ ✍️</h2>
          <p>این‌جا مثل یک نویسندهٔ واقعی کار می‌کنی: با تمرین‌های کتاب ذهنت را گرم می‌کنی، ایده پیدا می‌کنی، نقشهٔ نوشته می‌کشی، می‌نویسی، با فهرست «توجّه» کتاب بازبینی می‌کنی و نوشته‌ات را با تصویر در «کتاب من» منتشر می‌کنی.</p>
          <div class="row"><button type="button" class="btn-primary" id="goNext">${done ? '✍️ ادامه: درس ' + fa(nextIdx + 1) : '✍️ شروع از درس اوّل'}</button><button type="button" class="btn-soft" id="goLib">📚 کتاب من (${fa(done)})</button><button type="button" class="btn-soft" id="goDice">🎲 تاس قصه</button></div>
        </div>
        ${heroArt()}
      </section>
      <section class="card ds-shelfwrap" aria-labelledby="shelfT">
        <h3 id="shelfT" style="margin-top:0">📚 قفسهٔ ۱۷ درس کتاب</h3>
        <p class="muted" style="margin:0 0 10px">هر کتاب یک درس است؛ وقتی نوشتهٔ آن درس را منتشر کنی، کتابش طلایی می‌شود.</p>
        <div class="ds-shelves">${chapters.map((ch) => `<div class="ds-shelf"><span class="ds-shelf-label">فصل: ${esc(ch)}</span><div class="ds-books">${D.lessons.filter((l) => l.chapter === ch).map((l) => {
          const i = l.n - 1, st = profile.done['L' + l.n], pr = progressOf(l), tt = stepsOf(l).length;
          return `<button type="button" class="ds-book${st ? ' done' : ''}${i === nextIdx && !st ? ' next' : ''}" style="--c:${SPINE[i]}" data-open="${i}" aria-label="درس ${fa(l.n)}: ${esc(l.title)} — ${st ? 'منتشر شده، ' + fa(st.stars) + ' ستاره' : fa(pr) + ' از ' + fa(tt) + ' گام'}">
            <span class="n">${fa(l.n)}</span><span class="t">${esc(l.title)}</span><span class="g" aria-hidden="true">${D.genres[l.write.genre].icon}</span>${st ? `<span class="s" aria-hidden="true">${'★'.repeat(st.stars)}</span>` : `<span class="p" aria-hidden="true"><i style="width:${(pr / tt) * 100}%"></i></span>`}</button>`;
        }).join('')}</div></div>`).join('')}</div>
      </section>
      ${W() ? W().journey(units, { word: 'درس', nextIdx, done, total, title: 'مسیر ۱۷ درس نگارش' }) : ''}
      ${W() ? W().certBanner({ done, total, word: 'نوشته', taskWord: 'نوشته', nextIdx }) : ''}`;
    W()?.bind(main, { cert: renderCertificate });
    HC()?.paintFaces(main);
    main.querySelectorAll('[data-open],[data-open-lesson]').forEach((b) => (b.onclick = () => openLesson(Number(b.getAttribute('data-open') ?? b.getAttribute('data-open-lesson')))));
    $('goNext').onclick = () => openLesson(nextIdx);
    $('goLib').onclick = renderLibrary;
    $('goDice').onclick = renderDiceTool;
    main.focus({ preventScroll: true });
  }

  /* ───────── درس ───────── */
  let L = 0, S = 0, stageStartedAt = Date.now();
  function openLesson(i, step) {
    L = Math.max(0, Math.min(D.lessons.length - 1, i));
    const les = D.lessons[L], d = draft(les);
    if (step == null) {
      if (lessonDone(les)) step = les.art && !profile.comics['L' + les.n] ? stepsOf(les).indexOf('comic') : 5;
      else if (profile.warm['L' + les.n] == null) step = 0;
      else if (!d.topic) step = 1;
      else if (Object.values(d.plan).filter((v) => String(v).trim()).length < 2) step = 2;
      else if (words(d.text) < les.write.words) step = 3;
      else step = 4;
    }
    S = step; stageStartedAt = stageStartedAt || Date.now();
    renderStep();
  }
  function head(les) {
    const st = stepsOf(les), g = D.genres[les.write.genre];
    return `<div class="row no-print" style="margin-bottom:10px"><button type="button" id="backHome">📚 بازگشت به قفسه</button><span class="spacer"></span>
        ${L > 0 ? '<button type="button" id="prevL">→ درس قبل</button>' : ''}${L < D.lessons.length - 1 ? '<button type="button" id="nextL">درس بعد ←</button>' : ''}</div>
      <div class="ds-lhead no-print"><div><p class="eyebrow">درس ${fa(les.n)} از ۱۷ — فصل ${esc(les.chapter)} — صفحهٔ ${fa(les.page)} کتاب</p><h2>${esc(les.title)}</h2></div><span class="ds-genre"><span aria-hidden="true">${g.icon}</span> ${esc(g.name)}</span></div>
      <div class="no-print">${W() ? W().steps(st.map((x) => STEP_LABEL[x]), S, Math.min(st.length - 1, Math.max(S, progressOf(les)))) : ''}</div>`;
  }
  function bindHead() {
    $('backHome').onclick = () => { stopAll(); renderHome(); };
    if ($('prevL')) $('prevL').onclick = () => openLesson(L - 1);
    if ($('nextL')) $('nextL').onclick = () => openLesson(L + 1);
    main.querySelectorAll('[data-hw-step]').forEach((b) => (b.onclick = () => { S = Number(b.getAttribute('data-hw-step')); renderStep(); }));
  }
  function stopAll() { clearInterval(diceTimer); }
  function go(step) { S = step; renderStep(); window.scrollTo({ top: 0, behavior: reduceMotion() ? 'auto' : 'smooth' }); }
  function renderStep() {
    stopAll();
    const les = D.lessons[L], key = stepsOf(les)[S];
    HC()?.taskStart();
    ({ warm: renderWarm, idea: renderIdea, plan: renderPlan, write: renderWrite, review: renderReview, publish: renderPublish, comic: renderComic })[key](les);
    main.focus({ preventScroll: true });
  }
  function report(les, qid, q, ans, correct, ok, attempts) {
    HC()?.reportAnswer({ gameId: GAME_ID, name: profile.name, stage: 'درس ' + fa(les.n) + ': ' + les.title, questionId: 'L' + les.n + ':' + qid, questionText: q, studentAnswer: ans, correctAnswer: correct, isCorrect: ok, attempts: attempts || 1 });
    HC()?.answer(ok);
  }
  const fbHtml = '<div class="q-feedback" id="fb" role="status"></div>';
  const fb = (cls, html) => { const el = $('fb'); if (!el) return; el.className = 'q-feedback show ' + cls; el.innerHTML = html; };
  const navRow = (nextLabel) => `<div class="row" style="margin-top:14px"><span class="spacer"></span><button type="button" class="btn-gold" id="stepNext" ${nextLabel ? '' : 'hidden'}>${nextLabel || 'ادامه ←'}</button></div>`;

  /* ───────── ۱) گرم کردن ───────── */
  function warmDone(les, ratio) {
    const k = 'L' + les.n, first = profile.warm[k] == null;
    if (first) { profile.warm[k] = Math.round(ratio * 100) / 100; profile.xp += 10; }
    save(); tone('win');
    const b = $('stepNext'); b.hidden = false; b.textContent = 'برویم سراغ ایده ←'; b.onclick = () => go(1); b.focus();
  }
  function renderWarm(les) {
    const w = les.warm;
    main.innerHTML = head(les) + `<section class="card" aria-labelledby="wmT"><h3 id="wmT" style="margin-top:0">🧩 گرم کردن: ${esc(w.title)}</h3>
      <p class="ds-ask">${esc(w.ask)}</p><div id="wBox"></div>${fbHtml}${navRow('')}</section>`;
    bindHead();
    const box = $('wBox');
    ({ fill: warmFill, order: warmOrder, sort: warmSort, match: warmMatch, keep: warmKeep, title: warmTitle, dice: warmDice })[w.type](les, w, box);
  }
  function warmFill(les, w, box) {
    let i = 0, first = 0, tries = 0;
    const draw = () => {
      const it = w.items[i];
      box.innerHTML = `<p class="ds-prog">جملهٔ ${fa(i + 1)} از ${fa(w.items.length)}</p><p class="ds-sent">${esc(it.t).replace('___', '<span class="ds-blank" id="blank">؟</span>')}</p>
        <div class="ds-chips" role="group" aria-label="نشانه‌های ربط">${w.opts.map((o) => `<button type="button" data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div>`;
      box.querySelectorAll('[data-o]').forEach((b) => (b.onclick = () => {
        const o = b.getAttribute('data-o'), ok = it.a.includes(o);
        report(les, 'warm:' + i, it.t, o, it.a.join(' / '), ok, tries + 1);
        if (ok) {
          if (!tries) first++; $('blank').textContent = o; $('blank').classList.add('ok'); box.querySelectorAll('[data-o]').forEach((x) => (x.disabled = true)); tone('tick');
          fb('ok', 'درست! ' + (it.a.length > 1 ? '«' + it.a.join('» یا «') + '» هر دو درست‌اند.' : ''));
          setTimeout(() => { i++; tries = 0; $('fb').className = 'q-feedback'; if (i < w.items.length) draw(); else { box.innerHTML = '<p class="ds-done">🌟 همهٔ جمله‌ها کامل شد!</p>'; fb('ok', fa(first) + ' جمله از ' + fa(w.items.length) + ' را در بار اوّل درست پر کردی.'); warmDone(les, first / w.items.length); } }, 1100);
        } else { tries++; b.disabled = true; b.classList.add('bad'); tone('err'); fb('err', 'به معنای دو بخش جمله فکر کن: آیا با هم مخالف‌اند (امّا/ولی)، دلیل‌اند (چون/زیرا) یا پشت سر هم می‌آیند (سپس/بعد)؟'); }
      }));
    };
    draw();
  }
  function warmOrder(les, w, box) {
    const order = shuffle(w.items.map((_, i) => i)); let placed = [], tries = 0;
    box.innerHTML = `<ol class="ds-order" id="oList" aria-label="ترتیب ساخته‌شده">${w.items.map((_, i) => `<li class="ds-oslot" data-s="${i}"><span class="num">${fa(i + 1)}</span><span class="tx"></span></li>`).join('')}</ol>
      <div class="ds-cards" id="oPool">${order.map((i) => `<button type="button" class="ds-card" data-i="${i}">${esc(w.items[i])}</button>`).join('')}</div><div class="row"><button type="button" id="oUndo">↶ برگرداندن</button></div>`;
    const paint = () => box.querySelectorAll('.ds-oslot').forEach((s, k) => { s.querySelector('.tx').textContent = placed[k] != null ? w.items[placed[k]] : ''; s.classList.toggle('on', placed[k] != null); });
    box.querySelectorAll('[data-i]').forEach((b) => (b.onclick = () => {
      placed.push(Number(b.getAttribute('data-i'))); b.disabled = true; b.classList.add('used'); tone('tick'); paint();
      if (placed.length === w.items.length) {
        const ok = placed.every((v, k) => v === k);
        report(les, 'warm:order', w.title, placed.map((x) => x + 1).join('-'), w.items.map((_, k) => k + 1).join('-'), ok, tries + 1);
        if (ok) { box.querySelectorAll('.ds-oslot').forEach((s) => s.classList.add('good')); fb('ok', 'آفرین! ترتیب درست است.'); warmDone(les, tries === 0 ? 1 : tries === 1 ? 0.7 : 0.4); }
        else {
          tries++; tone('err'); const bad = placed.findIndex((v, k) => v !== k);
          fb('err', 'از جملهٔ ' + fa(bad + 1) + ' به بعد ترتیب درست نیست. فکر کن اوّل چه اتفاقی افتاد و بعد چه شد.');
          setTimeout(() => { placed.splice(bad).forEach((i) => { const x = box.querySelector('[data-i="' + i + '"]'); x.disabled = false; x.classList.remove('used'); }); paint(); }, 900);
        }
      }
    }));
    $('oUndo').onclick = () => { const i = placed.pop(); if (i != null) { const x = box.querySelector('[data-i="' + i + '"]'); x.disabled = false; x.classList.remove('used'); paint(); } };
  }
  function warmSort(les, w, box) {
    const items = shuffle(w.items.map((x, i) => Object.assign({ i }, x))); let sel = null, left = items.length, wrong = 0;
    box.innerHTML = `<p class="muted" style="margin:0 0 6px">اوّل روی کارت بزن، بعد روی سبد درست.</p><div class="ds-cards" id="sPool">${items.map((it) => `<button type="button" class="ds-card" data-i="${it.i}" aria-pressed="false">${esc(it.t)}</button>`).join('')}</div>
      <div class="ds-bins" style="--n:${w.bins.length}">${w.bins.map((b, k) => `<button type="button" class="ds-bin" data-b="${k}"><b>${esc(b)}</b><span class="in" id="bin${k}"></span></button>`).join('')}</div>`;
    box.querySelectorAll('[data-i]').forEach((b) => (b.onclick = () => { box.querySelectorAll('[data-i]').forEach((x) => x.setAttribute('aria-pressed', 'false')); b.setAttribute('aria-pressed', 'true'); sel = b; tone('tick'); }));
    box.querySelectorAll('[data-b]').forEach((bin) => (bin.onclick = () => {
      if (!sel) { fb('info', 'اوّل یکی از کارت‌ها را انتخاب کن.'); return; }
      const it = w.items[Number(sel.getAttribute('data-i'))], k = Number(bin.getAttribute('data-b')), ok = it.b === k;
      report(les, 'warm:' + sel.getAttribute('data-i'), it.t, w.bins[k], w.bins[it.b], ok);
      if (ok) {
        const chip = document.createElement('span'); chip.className = 'chip'; chip.textContent = it.t; $('bin' + k).appendChild(chip);
        sel.remove(); sel = null; left--; tone('tick'); fb('ok', 'درست!');
        if (!left) { fb('ok', 'همهٔ کارت‌ها در سبد درست قرار گرفت. ' + (wrong ? fa(wrong) + ' بار اشتباه کردی.' : 'بدون اشتباه! 🌟')); warmDone(les, Math.max(0.3, 1 - wrong / w.items.length)); }
      } else { wrong++; tone('err'); bin.classList.add('shake'); setTimeout(() => bin.classList.remove('shake'), 450); fb('err', '«' + esc(it.t) + '» به این سبد تعلّق ندارد؛ دوباره فکر کن.'); }
    }));
  }
  function warmMatch(les, w, box) {
    const right = shuffle(w.pairs.map((p, i) => i)); let sel = null, left = w.pairs.length, wrong = 0;
    box.innerHTML = `<div class="ds-match"><div class="col">${w.pairs.map((p, i) => `<button type="button" class="ds-m l" data-l="${i}" aria-pressed="false">${esc(p[0])}</button>`).join('')}</div>
      <div class="col">${right.map((i) => `<button type="button" class="ds-m r" data-r="${i}">${esc(w.pairs[i][1])}</button>`).join('')}</div></div>`;
    box.querySelectorAll('[data-l]').forEach((b) => (b.onclick = () => { box.querySelectorAll('[data-l]').forEach((x) => x.setAttribute('aria-pressed', 'false')); b.setAttribute('aria-pressed', 'true'); sel = Number(b.getAttribute('data-l')); tone('tick'); }));
    const hue = ['#e3f2fd', '#e8f5e9', '#fff3e0', '#f3e5f5', '#fce4ec', '#e0f7fa'];
    box.querySelectorAll('[data-r]').forEach((b) => (b.onclick = () => {
      if (sel == null) { fb('info', 'اوّل از ستون راست یکی را انتخاب کن.'); return; }
      const r = Number(b.getAttribute('data-r')), ok = r === sel;
      report(les, 'warm:' + sel, w.pairs[sel][0], w.pairs[r][1], w.pairs[sel][1], ok);
      if (ok) {
        const lb = box.querySelector('[data-l="' + sel + '"]'); [lb, b].forEach((x) => { x.disabled = true; x.classList.add('paired'); x.style.background = hue[sel % hue.length]; });
        lb.setAttribute('aria-pressed', 'false'); sel = null; left--; tone('tick'); fb('ok', 'درست!');
        if (!left) { fb('ok', 'همهٔ جفت‌ها پیدا شد! ' + (wrong ? '' : 'بدون اشتباه 🌟')); warmDone(les, Math.max(0.3, 1 - wrong / w.pairs.length)); }
      } else { wrong++; tone('err'); b.classList.add('shake'); setTimeout(() => b.classList.remove('shake'), 450); fb('err', 'این دو با هم جور نیستند؛ دوباره بخوان.'); }
    }));
  }
  function warmKeep(les, w, box) {
    let left = w.items.length, wrong = 0;
    box.innerHTML = `<div class="ds-keep">${w.items.map((it, i) => `<div class="ds-kcard" data-k="${i}"><p>${esc(it.t)}</p><div class="row"><button type="button" data-v="1">✅ لازم است</button><button type="button" data-v="0">✂️ اضافه است</button></div></div>`).join('')}</div>`;
    box.querySelectorAll('.ds-kcard').forEach((c) => c.querySelectorAll('[data-v]').forEach((b) => (b.onclick = () => {
      const it = w.items[Number(c.getAttribute('data-k'))], v = b.getAttribute('data-v') === '1', ok = v === it.keep;
      report(les, 'warm:' + c.getAttribute('data-k'), it.t, v ? 'لازم' : 'اضافه', it.keep ? 'لازم' : 'اضافه', ok);
      if (ok) { c.classList.add(it.keep ? 'kept' : 'cut'); c.querySelectorAll('button').forEach((x) => (x.disabled = true)); left--; tone('tick'); if (!left) { fb('ok', 'آفرین! حالا می‌دانی چه چیزی مهم است و چه چیزی اضافه.'); warmDone(les, Math.max(0.3, 1 - wrong / w.items.length)); } }
      else { wrong++; tone('err'); c.classList.add('shake'); setTimeout(() => c.classList.remove('shake'), 450); fb('err', it.keep ? 'این جمله بخشی از رویداد اصلی است.' : 'این جمله جزئیاتی است که به اصل موضوع کمکی نمی‌کند.'); }
    })));
  }
  function warmTitle(les, w, box) {
    let i = 0, first = 0, tries = 0;
    const draw = () => {
      const it = w.items[i], opts = shuffle(it.opts);
      box.innerHTML = `<p class="ds-prog">${fa(i + 1)} از ${fa(w.items.length)}</p><blockquote class="ds-quote">${esc(it.t)}</blockquote><div class="ds-opts">${opts.map((o) => `<button type="button" data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div>`;
      box.querySelectorAll('[data-o]').forEach((b) => (b.onclick = () => {
        const o = b.getAttribute('data-o'), ok = o === it.opts[0];
        report(les, 'warm:' + i, it.t, o, it.opts[0], ok, tries + 1);
        if (ok) { if (!tries) first++; b.classList.add('ok'); box.querySelectorAll('[data-o]').forEach((x) => (x.disabled = true)); tone('tick'); fb('ok', 'درست!'); setTimeout(() => { i++; tries = 0; $('fb').className = 'q-feedback'; if (i < w.items.length) draw(); else { box.innerHTML = '<p class="ds-done">🌟 آفرین!</p>'; warmDone(les, first / w.items.length); } }, 1000); }
        else { tries++; b.disabled = true; b.classList.add('bad'); tone('err'); fb('err', 'گزینه‌ای را انتخاب کن که همهٔ متن را در بر بگیرد و جذّاب باشد.'); }
      }));
    };
    draw();
  }
  let diceTimer = 0;
  function diceHtml() {
    return `<div class="ds-dice"><div class="die" id="dWho"><small>شخصیت</small><b>?</b></div><div class="die" id="dWhere"><small>مکان</small><b>?</b></div><div class="die" id="dWhat"><small>اتفاق</small><b>?</b></div></div>
      <div class="row" style="justify-content:center"><button type="button" class="btn-primary" id="roll">🎲 تاس بینداز</button></div>`;
  }
  function bindDice(onRoll) {
    $('roll').onclick = () => {
      const pick = (a) => a[Math.floor(Math.random() * a.length)];
      let k = 0; clearInterval(diceTimer);
      main.querySelectorAll('.die').forEach((d) => d.classList.add('spin'));
      diceTimer = setInterval(() => {
        $('dWho').querySelector('b').textContent = pick(D.dice.who); $('dWhere').querySelector('b').textContent = pick(D.dice.where); $('dWhat').querySelector('b').textContent = pick(D.dice.what);
        if (++k > (reduceMotion() ? 1 : 10)) { clearInterval(diceTimer); main.querySelectorAll('.die').forEach((d) => d.classList.remove('spin')); tone('win'); onRoll && onRoll(); }
      }, 90);
    };
  }
  function warmDice(les, w, box) {
    box.innerHTML = diceHtml() + `<label class="ds-lab" for="diceTxt">سه جملهٔ کوتاه با این سه تاس بنویس:</label><textarea id="diceTxt" rows="4" class="ds-ta" placeholder="مثلاً: مبین در کوچهٔ بارانی راه می‌رفت. ناگهان باد چترش را برد. …"></textarea>
      <div class="row"><button type="button" id="diceOk">نوشتم ✓</button></div>`;
    bindDice(() => $('diceTxt').focus());
    $('diceOk').onclick = () => {
      const t = $('diceTxt').value; const n = sentences(t);
      if (n < 3) { fb('info', 'دست‌کم سه جمله بنویس و پایان هر جمله نقطه بگذار. (' + fa(n) + ' جمله)'); return; }
      fb('ok', 'ذهنت گرم شد! حالا یکی از متن‌های ناتمام کتاب را ادامه بده.'); warmDone(les, 1);
    };
  }
  function renderDiceTool() {
    main.innerHTML = `<div class="row" style="margin-bottom:10px"><button type="button" id="backHome">📚 بازگشت به قفسه</button></div>
      <section class="card"><h2 style="margin-top:0">🎲 تاس قصه</h2><p class="muted">هر وقت ایده نداشتی، تاس بینداز! شخصیت، مکان و اتفاق را کنار هم بگذار و یک قصهٔ کوتاه بساز. (این ابزار آزاد است و امتیاز ندارد.)</p>
      ${diceHtml()}<textarea id="diceTxt" rows="6" class="ds-ta" aria-label="قصهٔ کوتاه من"></textarea></section>`;
    $('backHome').onclick = () => { stopAll(); renderHome(); };
    bindDice(() => $('diceTxt').focus());
    main.focus({ preventScroll: true });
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
    $('stepNext').onclick = () => go(2);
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
      go(3);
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
        <dl class="ds-planview">${g.plan.map((f) => d.plan[f.k] ? `<dt>${esc(f.l)}</dt><dd>${esc(d.plan[f.k])}</dd>` : '').join('') || '<dd class="muted">نقشه خالی است.</dd>'}</dl>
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
      save(); go(4);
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
    $('backEdit').onclick = () => go(3);
    $('stepNext').onclick = () => {
      if (d.checks.length < w.tips.length) { fb('info', 'همهٔ موارد فهرست «توجّه» را بررسی کن؛ اگر موردی را رعایت نکرده‌ای، برگرد و درستش کن.'); return; }
      const miss = an.filter((x) => !x.ok);
      if (miss.length > 1 && !$('fb').dataset.warned) { $('fb').dataset.warned = '1'; fb('info', 'حکیم هنوز ' + fa(miss.length) + ' نکته پیدا کرده است. می‌خواهی برگردی و بهترش کنی؟ اگر نه، دوباره «منتشر کن» را بزن.'); HC()?.say('نویسنده‌های بزرگ هم چند بار بازنویسی می‌کنند!', 'wise'); return; }
      go(5);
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
      <div class="row no-print" style="margin-top:12px"><span class="spacer"></span><button type="button" class="btn-gold" id="stepNext" ${done ? '' : 'hidden'}>${les.art ? 'هنر و سرگرمی: کمیک‌ساز ←' : (L < D.lessons.length - 1 ? 'درس بعد ←' : '📚 کتاب من')}</button></div>`;
    bindHead();
    const repaint = () => { $('pagePrev').innerHTML = pageHtml(les, d, true); save(true); };
    main.querySelectorAll('[data-sc]').forEach((b) => (b.onclick = () => { d.scene = b.getAttribute('data-sc'); main.querySelectorAll('[data-sc]').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); repaint(); tone('tick'); }));
    main.querySelectorAll('[data-cast]').forEach((b) => (b.onclick = () => {
      const id = b.getAttribute('data-cast'); d.cast = d.cast || [];
      if (d.cast.includes(id)) d.cast = d.cast.filter((x) => x !== id); else { if (d.cast.length >= 3) d.cast.shift(); d.cast.push(id); }
      main.querySelectorAll('[data-cast]').forEach((x) => x.setAttribute('aria-pressed', String(d.cast.includes(x.getAttribute('data-cast'))))); repaint(); tone('tick');
    }));
    $('printBtn').onclick = () => window.print();
    $('editBtn').onclick = () => go(3);
    const next = () => { if (les.art) go(stepsOf(les).indexOf('comic')); else if (L < D.lessons.length - 1) openLesson(L + 1); else renderLibrary(); };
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
      fb('ok', 'نوشته‌ات در «کتاب من» منتشر شد! ' + '★'.repeat(stars));
      const allDone = D.lessons.every(lessonDone), ni = D.lessons.findIndex((l) => !lessonDone(l));
      const w = W();
      if (w) setTimeout(() => w.celebrate({ key: GAME_ID + ':L' + les.n, word: 'نوشته', title: 'درس ' + fa(les.n) + ': ' + les.title, stars, badge: D.genres[les.write.genre].name, isFinal: allDone,
        text: allDone ? 'هر هفده نوشتهٔ کتاب منتشر شد! حالا یک نویسندهٔ واقعی هستی.' : 'نوشته‌ات با تصویرش در «کتاب من» نشست. می‌توانی آن را چاپ کنی و به معلّم و خانواده‌ات نشان بدهی.',
        onNext: les.art ? () => go(stepsOf(les).indexOf('comic')) : (ni > -1 ? () => openLesson(ni) : null), nextLabel: les.art ? 'کمیک‌ساز ←' : (ni > -1 ? 'نوشتهٔ بعدی ←' : ''), onMap: renderHome, onCert: renderCertificate, reviewLabel: 'دیدن نوشته‌ام' }), 600);
    };
  }

  /* ───────── کمیک‌ساز (هنر و سرگرمی درس ۵: گفت‌وگوی دو نفره) ───────── */
  function renderComic(les) {
    const k = 'L' + les.n;
    const cm = profile.comics[k] || { topic: les.art.topics[0], panels: [0, 1, 2].map((i) => ({ scene: i === 0 ? 'home' : i === 1 ? 'road' : 'bazaar', a: 'mobin', b: 'mostafa', ta: '', tb: '' })) };
    main.innerHTML = head(les) + `<section class="card"><h3 style="margin-top:0">🎭 کمیک‌ساز: گفت‌وگوی دو نفره</h3>
      <p class="ds-ask">${esc(les.art.ask)}</p>
      <div class="row no-print">${les.art.topics.map((t) => `<button type="button" data-ct="${esc(t)}" aria-pressed="${cm.topic === t}">${esc(t)}</button>`).join('')}</div>
      <div class="ds-comic" id="comic"></div>
      <div class="row no-print" style="margin-top:10px"><button type="button" class="btn-primary" id="cPrint">🖨️ چاپ کمیک</button><span class="spacer"></span><button type="button" class="btn-gold" id="cSave">ذخیرهٔ کمیک ✓</button></div>${fbHtml}</section>`;
    bindHead();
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
    main.querySelectorAll('[data-ct]').forEach((b) => (b.onclick = () => { cm.topic = b.getAttribute('data-ct'); main.querySelectorAll('[data-ct]').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); }));
    $('cPrint').onclick = () => window.print();
    $('cSave').onclick = () => {
      const filled = cm.panels.filter((p) => p.ta.trim() && p.tb.trim()).length;
      if (filled < 3) { fb('info', 'در هر سه قاب، حرف هر دو نفر را بنویس تا گفت‌وگو کامل شود. (' + fa(filled) + ' از ۳)'); return; }
      const first = !profile.comics[k]; profile.comics[k] = cm; if (first) profile.xp += 15; save(); tone('win');
      report(les, 'comic', 'گفت‌وگوی دو نفره دربارهٔ ' + cm.topic, cm.panels.map((p) => p.ta + ' / ' + p.tb).join(' | ').slice(0, 600), 'گفت‌وگوی کامل در سه قاب', true);
      fb('ok', 'کمیک گفت‌وگوی تو ذخیره شد! می‌توانی چاپش کنی.');
    };
  }

  /* ───────── کتاب من ───────── */
  function renderLibrary() {
    const pub = D.lessons.filter(lessonDone);
    main.innerHTML = `<div class="row no-print" style="margin-bottom:10px"><button type="button" id="backHome">📚 بازگشت به قفسه</button><span class="spacer"></span>${pub.length ? '<button type="button" class="btn-primary" id="printAll">🖨️ چاپ کتاب من (برای معلّم)</button>' : ''}</div>
      <section class="ds-cover"><h2>کتاب من</h2><p>نوشته‌های ${esc(profile.name)} — نگارش فارسی پنجم</p><p class="muted">${fa(pub.length)} نوشته — ${fa(totalWords())} واژه</p></section>
      ${pub.length ? `<div class="ds-lib">${pub.map((l) => `<div class="ds-lib-item">${pageHtml(l, draft(l))}<div class="row no-print"><button type="button" data-ed="${l.n - 1}">✏️ ویرایش</button></div></div>`).join('')}</div>` : '<p class="card">هنوز نوشته‌ای منتشر نکرده‌ای. از قفسه یک درس را شروع کن!</p>'}`;
    $('backHome').onclick = renderHome;
    if ($('printAll')) $('printAll').onclick = () => window.print();
    main.querySelectorAll('[data-ed]').forEach((b) => (b.onclick = () => openLesson(Number(b.getAttribute('data-ed')), 3)));
    main.focus({ preventScroll: true });
  }

  /* ───────── گواهی‌نامه ───────── */
  function renderCertificate() {
    const pub = D.lessons.filter(lessonDone).length, stars = totalStars();
    main.innerHTML = `<div class="no-print" style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:16px">
        <button type="button" id="certBack">📚 بازگشت به قفسه</button><button type="button" class="btn-primary" id="btnPrintCert">🖨️ چاپ استاندارد A4 / ذخیرهٔ PDF</button></div><div id="hkCertMount"></div>`;
    window.HakimCert?.mount($('hkCertMount'), {
      world: 'داستان‌سرا', program: 'کارگاه نویسندگی نگارش فارسی پنجم',
      subtitle: pub === 17 ? 'نویسندهٔ کوچک — نگارش فارسی پایهٔ پنجم' : 'پیشرفت در نگارش — فارسی پایهٔ پنجم',
      name: profile.name, number: 'HK-DS-' + fa(pub) + '-' + fa(stars), accent: '#5b3a8c', accent2: '#c0392b',
      course: 'کارگاه تعاملی «داستان‌سرا» (کتاب نگارش فارسی پنجم)',
      achievement: pub === 17 ? 'هر هفده نوشتهٔ کتاب را با گام‌های ایده، نقشه، نوشتن، بازبینی و انتشار به پایان رسانده' : fa(pub) + ' نوشته از ۱۷ نوشتهٔ کتاب را منتشر کرده',
      stats: [{ icon: '📖', value: fa(pub) + ' / ۱۷', label: 'نوشتهٔ منتشرشده' }, { icon: '⭐', value: fa(stars) + ' / ۵۱', label: 'ستاره' }, { icon: '✍️', value: fa(totalWords()), label: 'واژهٔ نوشته‌شده' }, { icon: '🎭', value: fa(Object.keys(profile.comics).length), label: 'کمیک' }],
      skillsTitle: 'کارنامهٔ نوشته‌ها',
      skills: D.lessons.map((l) => ({ title: 'درس ' + fa(l.n) + ': ' + l.title, sub: D.genres[l.write.genre].name + (profile.done['L' + l.n] ? ' — ' + '★'.repeat(profile.done['L' + l.n].stars) : ''), done: lessonDone(l) })),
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
  HC()?.mount({ gameId: GAME_ID, music: 'music4.mp3', name: profile.name, intro: 'سلام نویسندهٔ کوچک! من حکیمم. در داستان‌سرا با هم ایده پیدا می‌کنیم، نقشه می‌کشیم، می‌نویسیم و نوشته‌ات را منتشر می‌کنیم.' });
  renderHome();

  window.DastanApp = { getState: () => profile, openLesson, renderHome, renderLibrary, renderCertificate, analyse, stepsOf };
})();
