/* محلهٔ همدلی — همراه کتاب «مطالعات اجتماعی پنجم»، فصل ۱: زندگی با دیگران (حکیمستان)
   ۱۲ ایستگاه در چهار کوچهٔ محله (هر کوچه یک درس)، در هر ایستگاه:
   📖 ماجرا (قصهٔ گفت‌وگویی با شخصیت‌های جاندار) ← 💡 کشف (کارت‌های برگشتنی نکته‌های کتاب)
   ← 🎮 بازی‌ها (حلقه‌ها، پیدا کن، جعبه‌ها، بهترین جمله، چهره‌ها، ترتیب، جفت‌ها، انتخابات) ← 🪤 تلهٔ امتحان ← 🏅 نشان. */
(function () {
  'use strict';
  const D = window.HamdeliData, ART = window.HamdeliArt;
  const GAME_ID = 'mahalle-hamdeli';
  const STORAGE_KEY = 'hakim.hamdeli.v1';
  const HC = () => window.HakimCompanion || null;
  const W = () => window.HakimWorlds || null;
  const $ = (id) => document.getElementById(id);
  const main = $('main');
  const fa = (v) => String(v ?? '').replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const shuffle = (a) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const reduceMotion = () => (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) || /^(reduced|off)$/.test(document.documentElement.getAttribute('data-motion') || '');
  const today = () => new Date().toISOString().slice(0, 10);
  const ST = D.stations, N = ST.length;
  const lessonOf = (s) => D.lessons[s.lesson - 1];
  const castOf = (id) => D.cast.find((c) => c.id === id);

  /* ───────── وضعیت ───────── */
  function blank() { return { name: '', xp: 0, sound: false, theme: 'day', p: {}, done: {}, best: 0 }; }
  function loadState() {
    const base = blank();
    try { const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null'); if (raw && typeof raw === 'object') Object.assign(base, raw); } catch { /* */ }
    const HS = window.HakimStudent;
    base.name = (HS && HS.get && HS.get()) || String(base.name || '').trim() || (HS ? HS.name('همسایه') : 'همسایه');
    return base;
  }
  let profile = loadState();
  function save(quiet) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(profile)); if (!quiet) $('saveStatus').textContent = 'ذخیره شد — ' + new Date().toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' }); }
    catch { $('saveStatus').textContent = 'ذخیره روی این دستگاه ممکن نشد'; }
    hud();
  }
  const P = (s) => (profile.p[s.id] = profile.p[s.id] || { story: 0, learn: [], games: {}, trap: null });

  /* ───────── حالت شب ───────── */
  function applyPrefs() {
    const night = profile.theme === 'night';
    document.documentElement.setAttribute('data-theme', night ? 'night' : 'day');
    const b = $('themeBtn');
    if (b) { b.textContent = night ? '☀ روز' : '☾ شب'; b.setAttribute('aria-pressed', String(night)); }
  }

  /* ───────── صدا ───────── */
  let actx = null;
  function tone(kind) {
    if (!profile.sound) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const notes = kind === 'win' ? [523, 659, 784] : kind === 'err' ? [300, 240] : kind === 'gift' ? [784, 988, 1175, 1568] : kind === 'snap' ? [180, 120] : kind === 'pop' ? [880] : [660];
      notes.forEach((f, i) => {
        const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime + i * 0.09;
        o.type = kind === 'snap' ? 'square' : 'sine'; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(kind === 'snap' ? 0.06 : 0.14, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.34);
        o.connect(g).connect(actx.destination); o.start(t); o.stop(t + 0.36);
      });
    } catch { /* */ }
  }

  /* ───────── پیشرفت و ستاره ───────── */
  const STEPS = ['story', 'learn', 'games', 'trap', 'badge'];
  const STEP_LABEL = ['📖 ماجرا', '💡 کشف', '🎮 بازی', '🪤 تلهٔ امتحان', '🏅 نشان'];
  const stopDone = (s) => !!profile.done[s.id];
  const storyDone = (s) => P(s).story >= s.story.length;
  const learnDone = (s) => P(s).learn.length >= s.learn.points.length;
  const gamesDone = (s) => s.games.every((_, i) => P(s).games[i]);
  const trapDone = (s) => !!P(s).trap;
  function progressOf(s) { return (storyDone(s) ? 1 : 0) + (learnDone(s) ? 1 : 0) + (gamesDone(s) ? 1 : 0) + (trapDone(s) ? 1 : 0) + (stopDone(s) ? 1 : 0); }
  function scoreOf(s) {
    const p = P(s), parts = [];
    s.games.forEach((_, i) => { if (p.games[i]) parts.push(p.games[i].r); });
    if (p.trap) parts.push(p.trap.r);
    return parts.length ? parts.reduce((a, b) => a + b, 0) / parts.length : 1;
  }
  const starsOf = (s) => { const r = scoreOf(s); return r >= 0.85 ? 3 : r >= 0.6 ? 2 : 1; };
  const totalStars = () => ST.reduce((a, s) => a + (profile.done[s.id] ? profile.done[s.id].stars : 0), 0);
  const doneCount = () => ST.filter(stopDone).length;
  const lessonDone = (n) => ST.filter((s) => s.lesson === n).every(stopDone);
  const lessonsDone = () => D.lessons.filter((l) => lessonDone(l.n)).length;
  function hud() {
    $('hudStars').textContent = '⭐ ' + fa(totalStars()) + ' / ' + fa(N * 3);
    $('hudBadges').textContent = '🏅 ' + fa(doneCount()) + ' / ' + fa(N) + ' نشان';
    $('hudLessons').textContent = '📚 ' + fa(lessonsDone()) + ' / ۴ درس کامل';
  }
  const nextIdx = () => { const i = ST.findIndex((s) => !stopDone(s)); return i < 0 ? N - 1 : i; };

  function report(s, qid, q, ans, correct, ok, attempts, quiet) {
    HC()?.reportAnswer({ gameId: GAME_ID, name: profile.name, stage: 'ایستگاه ' + fa(s.n) + ': ' + s.title, questionId: s.id + ':' + qid, questionText: q, studentAnswer: String(ans).slice(0, 900), correctAnswer: correct, isCorrect: ok, attempts: attempts || 1 });
    if (!quiet) { HC()?.answer(ok); }
  }
  const play = (ok, el) => { try { window.HakimPlay?.answer(ok, el); } catch { /* */ } };

  /* ───────── جلوه‌ها ───────── */
  function burst(el, chars, n) {
    if (!el || reduceMotion()) return;
    const r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const cols = ['#f472b6', '#facc15', '#34d399', '#60a5fa', '#c084fc'];
    for (let i = 0; i < (n || 14); i++) {
      const sp = document.createElement('span'), dot = i % 3 === 2;
      sp.className = 'hd-burst' + (dot ? ' dot' : ''); sp.setAttribute('aria-hidden', 'true');
      if (dot) sp.style.background = cols[i % cols.length]; else sp.textContent = chars[i % chars.length];
      const a = (i / (n || 14)) * Math.PI * 2 + Math.random() * 0.5, dist = 60 + Math.random() * 80;
      sp.style.left = cx + 'px'; sp.style.top = cy + 'px';
      sp.style.setProperty('--dx', (Math.cos(a) * dist).toFixed(0) + 'px'); sp.style.setProperty('--dy', (Math.sin(a) * dist - 40).toFixed(0) + 'px');
      sp.style.setProperty('--rot', (Math.random() * 120 - 60).toFixed(0) + 'deg'); sp.style.animationDelay = (Math.random() * 0.1).toFixed(2) + 's';
      document.body.appendChild(sp); setTimeout(() => sp.remove(), 1500);
    }
  }
  function shake(el) { if (!el) return; el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }
  /* ───────── صدا: فایل‌های آماده با گویندهٔ فارسی (audio/<کلید>.mp3، ساخته با tools/hamdeli-voice.cjs) ─────────
     گفت‌وگوی ماجرا: sNN-P-L (ایستگاه، تصویر، جمله) با صدای همان شخصیت؛ کارت‌های کشف: sNN-l-K با صدای حکیم.
     گفتار مرورگر به کار نمی‌رود (فارسی را عربی می‌خواند)؛ اگر فایلی نرسید، حباب حکیم متن را نشان می‌دهد. */
  const AUDIO_DIR = 'mahalle-hamdeli/audio/';
  const voice = { a: null, id: 0, btn: null };
  const pad2 = (n) => String(n).padStart(2, '0');
  function voiceBtn(b, on) {
    if (!b || !b.isConnected) return;
    b.classList.toggle('playing', on); b.setAttribute('aria-pressed', on ? 'true' : 'false');
    b.textContent = on ? '⏹ توقف' : '🔊 بخوان';
  }
  function hushVoice() {
    voice.id++;
    if (voice.a) { voice.a.onended = voice.a.onerror = null; try { voice.a.pause(); } catch { /* */ } }
    voiceBtn(voice.btn, false); voice.btn = null;
    try { HC()?.duckMusic?.(false); } catch { /* */ }
  }
  // پخش پشت‌سرهم چند فایل؛ زدن دوبارهٔ همان دکمه = توقف
  function playClips(keys, btn, fallbackText, onEach) {
    if (btn && voice.btn === btn) { hushVoice(); return; }
    hushVoice();
    const id = voice.id, a = voice.a || (voice.a = new Audio());
    voice.btn = btn; voiceBtn(btn, true);
    try { HC()?.duckMusic?.(true); } catch { /* */ }
    let i = 0;
    const done = () => { if (voice.id !== id) return; voiceBtn(btn, false); voice.btn = null; try { HC()?.duckMusic?.(false); } catch { /* */ } onEach && onEach(-1); };
    const fail = () => { if (voice.id !== id) return; a.onended = a.onerror = null; done(); if (fallbackText) HC()?.say(fallbackText, 'wise'); };
    const next = () => {
      if (voice.id !== id) return;
      if (i >= keys.length) { done(); return; }
      onEach && onEach(i);
      a.onended = () => { i++; next(); }; a.onerror = fail;
      a.src = AUDIO_DIR + keys[i] + '.mp3';
      try { const pr = a.play(); if (pr && pr.catch) pr.catch((e) => { if (e && e.name === 'NotAllowedError') done(); else fail(); }); } catch { fail(); }
    };
    next();
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) hushVoice(); });
  const capWords = (text) => {
    const ws = String(text).split(/\s+/).filter(Boolean), step = Math.min(0.04, 1.3 / Math.max(1, ws.length));
    return `<span class="sr-only">${esc(text)}</span><span aria-hidden="true">${ws.map((w, i) => `<span class="hd-w" style="--d:${(0.12 + i * step).toFixed(3)}s">${esc(w)}</span>`).join(' ')}</span>`;
  };

  /* ───────── خانه ───────── */
  function heroArt() {
    const kids = ['parisa', 'little', 'ilia'].map(castOf);
    const moods = ['happy', 'happy', 'calm'];
    return `<div class="hd-hero-art" aria-hidden="true"><svg viewBox="-24 -14 688 388" preserveAspectRatio="xMidYMid slice"><g data-depth="3">${ART.scene('street')}</g>
      <g data-depth="10">${kids.map((c, i) => ART.person(c, 220 + i * 110, ART.GY, 1.25, { idx: i, mood: moods[i], wave: i === 2 })).join('')}
      ${[[260, 200, 0, '#f472b6'], [330, 220, 1.6, '#fb7185'], [380, 190, 3.2, '#e11d48'], [450, 214, 2.4, '#f9a8d4']].map(([x, y, d, c]) => `<g transform="translate(${x} ${y})"><path class="hd-rise" style="animation-delay:-${d}s" d="M0 6 C-9 0 -7 -8 0 -4 C7 -8 9 0 0 6z" fill="${c}"/></g>`).join('')}</g></svg><span class="hd-hakim" data-hk-face="happy"></span></div>`;
  }
  function heroParallax() {
    const box = main.querySelector('.hd-hero-art');
    if (!box || reduceMotion() || !matchMedia('(pointer:fine)').matches) return;
    const layers = [...box.querySelectorAll('[data-depth]')];
    let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
    const tick = () => {
      cx += (tx - cx) * 0.08; cy += (ty - cy) * 0.08;
      layers.forEach((g) => { const k = Number(g.getAttribute('data-depth')); g.setAttribute('transform', `translate(${(cx * k).toFixed(2)} ${(cy * k * 0.6).toFixed(2)})`); });
      raf = Math.abs(tx - cx) + Math.abs(ty - cy) > 0.002 ? requestAnimationFrame(tick) : 0;
    };
    box.addEventListener('pointermove', (e) => { const r = box.getBoundingClientRect(); tx = ((e.clientX - r.left) / r.width - 0.5) * -2; ty = ((e.clientY - r.top) / r.height - 0.5) * -2; if (!raf) raf = requestAnimationFrame(tick); });
    box.addEventListener('pointerleave', () => { tx = 0; ty = 0; if (!raf) raf = requestAnimationFrame(tick); });
  }
  function makeTrip() {
    const F = window.HamdeliTrip;
    if (!F || !window.HakimTrip) return null;
    try {
      return window.HakimTrip.create(F({
        info: (i) => {
          const s = ST[i], d = profile.done[s.id], L = lessonOf(s);
          return { locked: false, seen: progressOf(s) > 0 || P(s).story > 0, solved: progressOf(s), total: STEPS.length, stars: d ? d.stars : 0, won: !!d, title: s.title, topic: s.place + '، ' + s.badge.icon + ' ' + s.badge.name, pages: 'درس ' + fa(L.n) + ': ' + L.title };
        },
        status: (i, S) => (S.won ? 'نشان این ایستگاه روی سینهٔ توست!' : fa(S.solved || 0) + ' از ' + fa(S.total) + ' گام این ایستگاه'),
        open: (i) => openStop(i),
        tone: (k) => tone(k),
        sound: () => Boolean(profile.sound),
        toast: (m) => HC()?.say?.(m),
        lockedNotice: () => {}
      }));
    } catch (e) {
      return null;
    }
  }
  function lessonsStrip() {
    return `<section class="hd-lessons" aria-label="چهار درس فصل اوّل">${D.lessons.map((l) => {
      const list = ST.filter((s) => s.lesson === l.n), got = list.filter(stopDone).length, first = list.find((s) => !stopDone(s)) || list[0];
      return `<button type="button" class="hd-lesson${got === list.length ? ' full' : ''}" style="--c:${l.color}" data-open="${first.n - 1}">
        <span class="hd-lesson-ic" aria-hidden="true">${l.icon}</span><span class="hd-lesson-tx"><small>درس ${fa(l.n)}</small><b>${esc(l.title)}</b>
        <span class="hd-lesson-dots" aria-hidden="true">${list.map((s) => `<i class="${stopDone(s) ? 'on' : ''}">${stopDone(s) ? s.badge.icon : ''}</i>`).join('')}</span>
        <span class="sr-only">${fa(got)} از ${fa(list.length)} ایستگاه کامل شده</span></span></button>`;
    }).join('')}</section>`;
  }
  function badgeShelf() {
    return `<section class="card hd-shelf" aria-labelledby="shT"><div class="row"><h3 id="shT" style="margin:0">🏅 قفسهٔ نشان‌ها</h3><span class="spacer"></span><button type="button" class="btn-soft" id="shelfMore">📒 دفترچهٔ مرور و نشان‌ها</button></div>
      <ul class="hd-slots">${ST.map((s) => `<li class="${stopDone(s) ? 'on' : ''}" style="--c:${lessonOf(s).color}" title="${esc(s.badge.name)}"><span aria-hidden="true">${stopDone(s) ? s.badge.icon : fa(s.n)}</span><span class="sr-only">${esc(s.badge.name)}${stopDone(s) ? '' : ' (هنوز گرفته نشده)'}</span></li>`).join('')}</ul></section>`;
  }
  function renderHome() {
    stopAll();
    const ni = nextIdx(), done = doneCount();
    const trip = makeTrip();
    const units = ST.map((s) => ({ title: 'ایستگاه ' + fa(s.n) + ': ' + s.title, solved: stopDone(s) ? 1 : 0, total: 1, locked: false }));
    main.innerHTML = `
      <section class="hd-hero">
        <div class="card hd-hero-copy">
          <p class="eyebrow">مطالعات اجتماعی پنجم — فصل ۱: زندگی با دیگران</p>
          <h2>سلام ${esc(profile.name)}! به محلهٔ همدلی خوش آمدی <span class="hd-emo" aria-hidden="true">🚲</span></h2>
          <p>با پریسا، ایلیا و بچّه‌های محله سوار دوچرخه می‌شویم و در <b>۱۲ ایستگاه</b> چهار درس اوّل کتاب را زندگی می‌کنیم: گفت‌وگوی خوب، شناختن احساس‌ها، همدلی با دیگران و عضو مؤثّر گروه بودن. در هر ایستگاه <b>ماجرا</b> را می‌بینی، نکته‌ها را <b>کشف</b> می‌کنی، <b>بازی</b> می‌کنی، از <b>تلهٔ امتحان</b> می‌گذری و یک <b>نشان</b> می‌گیری.</p>
          <div class="row"><button type="button" class="btn-primary" id="goNext">${done ? (done === N ? '🎉 مرور محله' : '🚲 ادامه: ایستگاه ' + fa(ni + 1)) : '🚲 شروع گردش'}</button><button type="button" class="btn-soft" id="goBook">📒 دفترچهٔ مرور</button></div>
        </div>
        ${heroArt()}
      </section>
      ${lessonsStrip()}
      ${trip ? trip.render() : ''}
      ${badgeShelf()}
      ${trip ? '' : W() ? W().journey(units, { word: 'ایستگاه', nextIdx: ni, done, total: units.length, title: 'مسیر ۱۲ ایستگاه محلهٔ همدلی' }) : ''}
      ${W() ? W().certBanner({ done, total: units.length, word: 'ایستگاه', taskWord: 'ایستگاه', nextIdx: ni }) : ''}`;
    W()?.bind(main, { cert: renderCertificate });
    HC()?.paintFaces(main);
    main.querySelectorAll('[data-open],[data-open-lesson]').forEach((b) => (b.onclick = () => openStop(Number(b.getAttribute('data-open') ?? b.getAttribute('data-open-lesson')))));
    $('goNext').onclick = () => (trip ? trip.goNext() : openStop(ni));
    $('goBook').onclick = renderBook;
    $('shelfMore').onclick = renderBook;
    if (trip) trip.mount(main);
    heroParallax();
    main.focus({ preventScroll: true });
  }

  /* ───────── ایستگاه ───────── */
  let L = 0, S = 0, GI = 0, slide = 0, line = 0, stageStartedAt = Date.now(), timers = [], justDone = false;
  window.HakimPlay && HakimPlay.track({
    theme: 'hamdeli', after: '#main .hw-steps',
    progress: () => {
      if (!document.querySelector('#main .hd-lhead')) return null;
      const s = ST[L], p = P(s);
      const done = (storyDone(s) ? 1 : 0) + (learnDone(s) ? 1 : 0) + s.games.filter((_, k) => p.games[k]).length + (trapDone(s) ? 1 : 0) + (stopDone(s) ? 1 : 0);
      return { done, total: 4 + s.games.length, key: s.id };
    }
  });
  function stopAll() { timers.forEach(clearTimeout); timers = []; hushVoice(); main.onkeydown = null; }
  function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
  function openStop(i, step) {
    L = Math.max(0, Math.min(N - 1, i));
    const s = ST[L];
    if (step == null) {
      if (stopDone(s)) step = 4;
      else if (!storyDone(s)) step = 0;
      else if (!learnDone(s)) step = 1;
      else if (!gamesDone(s)) step = 2;
      else if (!trapDone(s)) step = 3;
      else step = 4;
    }
    S = step; GI = Math.max(0, s.games.findIndex((_, k) => !P(s).games[k])); slide = 0; line = 0;
    stageStartedAt = Date.now();
    renderStep();
    window.scrollTo({ top: 0, behavior: 'auto' });
  }
  function head(s) {
    const l = lessonOf(s);
    return `<div class="row no-print" style="margin-bottom:10px"><button type="button" id="backHome">🗺️ بازگشت به نقشه</button><span class="spacer"></span>
        ${L > 0 ? '<button type="button" id="prevL">→ ایستگاه قبل</button>' : ''}${L < N - 1 ? '<button type="button" id="nextL">ایستگاه بعد ←</button>' : ''}</div>
      <div class="hd-lhead no-print" style="--c:${l.color}"><span class="hd-lic" aria-hidden="true">${s.icon}</span><div><p class="eyebrow">ایستگاه ${fa(s.n)} از ${fa(N)} — درس ${fa(l.n)}: ${esc(l.title)}</p><h2>${esc(s.title)}</h2></div><span class="hd-place">📍 ${esc(s.place)}</span></div>
      <div class="no-print">${W() ? W().steps(STEP_LABEL, S, Math.min(STEPS.length - 1, Math.max(S, progressOf(s)))) : ''}</div>`;
  }
  function bindHead() {
    $('backHome').onclick = renderHome;
    if ($('prevL')) $('prevL').onclick = () => openStop(L - 1);
    if ($('nextL')) $('nextL').onclick = () => openStop(L + 1);
    main.querySelectorAll('[data-hw-step]').forEach((b) => (b.onclick = () => go(Number(b.getAttribute('data-hw-step')))));
  }
  function go(step) { S = step; slide = 0; line = 0; renderStep(); window.scrollTo({ top: 0, behavior: reduceMotion() ? 'auto' : 'smooth' }); }
  function renderStep() {
    stopAll();
    const s = ST[L];
    HC()?.taskStart();
    [renderStory, renderLearn, renderGames, renderTrap, renderBadge][S](s);
    HC()?.paintFaces(main);
    main.focus({ preventScroll: true });
  }
  const fbHtml = (id) => `<div class="q-feedback" id="${id || 'fb'}" role="status" aria-live="polite"></div>`;
  const fb = (cls, html, id) => { const el = $(id || 'fb'); if (!el) return; el.className = 'q-feedback show ' + cls; el.innerHTML = html; };

  /* ───────── ۱) ماجرا: قصهٔ گفت‌وگویی ───────── */
  function bubble(p, k, cur) {
    const [id, text] = p.say[k], c = castOf(id) || {}, side = p.cast.indexOf(id) === 0 ? 'l' : 'r';
    return `<div class="hd-bub ${side}${cur ? ' cur' : ''}" style="--c:${c.shirt || '#64748b'}"><span class="hd-ava">${ART.mini([id], D.cast)}</span><div class="hd-bub-in"><b>${esc(c.name || '')}</b><p>${cur ? capWords(text) : esc(text)}</p></div></div>`;
  }
  function renderStory(s) {
    const p = P(s), n = s.story.length, pn = s.story[slide];
    const lastLine = line >= pn.say.length - 1, lastSlide = slide >= n - 1;
    main.innerHTML = head(s) + `<section class="card hd-story" aria-labelledby="stT">
      <h3 id="stT" class="sr-only">ماجرای ایستگاه</h3>
      <div class="hd-sbar" aria-hidden="true"><i style="width:${(((slide + (line + 1) / pn.say.length) / n) * 100).toFixed(1)}%"></i></div>
      <div class="hd-stage">
        <figure class="hd-slide"><div class="hd-art" id="stArt">${ART.panel(pn, D.cast, 'تصویر ' + fa(slide + 1) + ' ماجرا')}</div></figure>
        <div class="hd-chat" id="chat" aria-live="polite">${pn.say.slice(0, line + 1).map((_, k) => bubble(pn, k, k === line)).join('')}</div>
      </div>
      <div class="row hd-slidenav no-print"><button type="button" id="sPrev" ${slide === 0 && line === 0 ? 'disabled' : ''}>→ قبلی</button>
        <div class="hd-dots" role="group" aria-label="تصویرهای ماجرا">${s.story.map((_, i) => `<button type="button" data-sl="${i}" aria-label="تصویر ${fa(i + 1)}" aria-current="${i === slide}"></button>`).join('')}</div>
        <button type="button" id="sRead" class="btn-soft">🔊 بخوان</button>
        <button type="button" id="sNext" class="btn-primary">${lastLine && lastSlide ? 'برویم سراغ کشف ←' : lastLine ? 'تصویر بعد ←' : 'ادامهٔ گفت‌وگو ←'}</button></div>
    </section>`;
    bindHead();
    const talk = () => {
      const id = pn.say[line][0];
      main.querySelectorAll('#stArt .hd-person').forEach((g) => g.classList.toggle('talking', g.getAttribute('data-id') === id));
    };
    talk();
    const goSlide = (k, ln) => {
      slide = Math.max(0, Math.min(n - 1, k)); line = ln || 0;
      if (slide > p.story - 1 && slide < n) { p.story = Math.max(p.story, slide); save(true); }
      hushVoice(); renderStory(s); HC()?.paintFaces(main);
    };
    $('sPrev').onclick = () => { hushVoice(); if (line > 0) { line--; renderStory(s); HC()?.paintFaces(main); } else goSlide(slide - 1, s.story[Math.max(0, slide - 1)].say.length - 1); };
    main.querySelectorAll('[data-sl]').forEach((b) => (b.onclick = () => goSlide(Number(b.getAttribute('data-sl')))));
    // «بخوان» جملهٔ فعلی را با صدای همان شخصیت می‌خواند
    $('sRead').onclick = () => playClips([`s${pad2(L)}-${slide}-${line}`], $('sRead'), pn.say[line][1]);
    $('sNext').onclick = () => {
      hushVoice();
      if (line < pn.say.length - 1) {
        line++;
        const chat = $('chat');
        chat.querySelectorAll('.hd-bub.cur').forEach((b) => b.classList.remove('cur'));
        chat.insertAdjacentHTML('beforeend', bubble(pn, line, true));
        HC()?.paintFaces(chat);
        talk(); tone('pop');
        const bar = main.querySelector('.hd-sbar i'); if (bar) bar.style.width = (((slide + (line + 1) / pn.say.length) / n) * 100).toFixed(1) + '%';
        const ll = line >= pn.say.length - 1;
        $('sNext').textContent = ll && lastSlide ? 'برویم سراغ کشف ←' : ll ? 'تصویر بعد ←' : 'ادامهٔ گفت‌وگو ←';
        $('sPrev').disabled = false;
        const last = chat.lastElementChild; if (last && last.scrollIntoView && !reduceMotion()) last.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        return;
      }
      if (!lastSlide) { p.story = Math.max(p.story, slide + 1); save(true); goSlide(slide + 1); return; }
      const first = p.story < n; p.story = n; save();
      if (first) { profile.xp += 5; report(s, 'story', 'ماجرای ایستگاه ' + fa(s.n), 'خوانده شد', '—', true, 1, true); }
      go(1);
    };
    main.onkeydown = (e) => { if (S !== 0) return; if (e.key === 'ArrowLeft') $('sNext').click(); else if (e.key === 'ArrowRight' && !$('sPrev').disabled) $('sPrev').click(); };
  }

  /* ───────── ۲) کشف: کارت‌های برگشتنی ───────── */
  function renderLearn(s) {
    const p = P(s), lr = s.learn, all = () => p.learn.length >= lr.points.length;
    main.innerHTML = head(s) + `<section class="card hd-learn" aria-labelledby="lnT">
      <div class="row"><h3 id="lnT" style="margin:0">💡 ${esc(lr.title)}</h3><span class="spacer"></span><button type="button" class="btn-soft" id="lnRead">🔊 بخوان</button></div>
      <p class="hd-ask">روی هر کارت بزن تا برگردد و نکتهٔ کتاب را کشف کنی. <span class="hd-count" id="lnCount">${fa(p.learn.length)} از ${fa(lr.points.length)}</span></p>
      <div class="hd-flips">${lr.points.map((pt, i) => `<button type="button" class="hd-flip${p.learn.includes(i) ? ' open' : ''}" data-f="${i}" style="--i:${i}" aria-expanded="${p.learn.includes(i)}">
        <span class="hd-fface front" aria-hidden="${p.learn.includes(i)}"><span class="ic" aria-hidden="true">${pt.icon}</span><b>${esc(pt.t)}</b><small>بزن تا کشف کنی ↺</small></span>
        <span class="hd-fface back"><b>${pt.icon} ${esc(pt.t)}</b><span>${esc(pt.d)}</span></span></button>`).join('')}</div>
      <div class="hd-note${all() ? ' show' : ''}" id="lnNote"><span aria-hidden="true">📌</span><p>${esc(lr.note)}</p></div>
      <div class="row" style="margin-top:14px"><span class="spacer"></span><button type="button" class="btn-gold" id="lnNext" ${all() ? '' : 'hidden'}>برویم بازی کنیم ←</button></div>
    </section>`;
    bindHead();
    // «بخوان» عنوان، همهٔ کارت‌ها و نکتهٔ پایانی را با صدای حکیم پشت‌سرهم می‌خواند و کارتِ در حال خواندن را برجسته می‌کند
    $('lnRead').onclick = () => {
      const keys = [0, ...lr.points.map((_, j) => j + 1), lr.points.length + 1].map((k) => `s${pad2(L)}-l-${k}`);
      playClips(keys, $('lnRead'), lr.note, (i) => {
        main.querySelectorAll('.hd-flip.reading').forEach((b) => b.classList.remove('reading'));
        const b = i >= 1 && i <= lr.points.length && main.querySelector(`[data-f="${i - 1}"]`);
        if (b) { b.classList.add('reading'); if (!b.classList.contains('open')) b.click(); }
      });
    };
    main.querySelectorAll('[data-f]').forEach((b) => (b.onclick = () => {
      const i = Number(b.getAttribute('data-f'));
      b.classList.add('open'); b.setAttribute('aria-expanded', 'true'); b.querySelector('.front').setAttribute('aria-hidden', 'true');
      if (!p.learn.includes(i)) { p.learn.push(i); save(true); tone('pop'); burst(b, ['✨', '💡', '⭐'], 8); }
      $('lnCount').textContent = fa(p.learn.length) + ' از ' + fa(lr.points.length);
      if (all()) {
        $('lnNote').classList.add('show'); const nx = $('lnNext'); nx.hidden = false;
        if (!p.learnAt) { p.learnAt = today(); profile.xp += 5; save(); HC()?.say('همهٔ نکته‌ها را کشف کردی! حالا وقت بازی است.', 'happy'); }
      }
    }));
    $('lnNext').onclick = () => go(2);
  }

  /* ───────── ۳) بازی‌ها ───────── */
  const GAME_ICON = { rings: '🎯', pick: '🔍', sort: '🗂️', choose: '💬', faces: '🙂', order: '🔢', match: '🔗', vote: '🗳️' };
  function renderGames(s) {
    const p = P(s), g = s.games[GI];
    main.innerHTML = head(s) + `<section class="card hd-game" aria-labelledby="gmT">
      <div class="hd-tabs" role="group" aria-label="بازی‌های این ایستگاه">${s.games.map((x, i) => `<button type="button" data-g="${i}" aria-current="${i === GI}" class="${p.games[i] ? 'done' : ''}">${GAME_ICON[x.type] || '🎮'} ${esc(x.title)}${p.games[i] ? ' ✓' : ''}</button>`).join('')}</div>
      <h3 id="gmT" class="hd-gtitle">${GAME_ICON[g.type] || '🎮'} ${esc(g.title)}</h3>
      <p class="hd-ask">${esc(g.ask)}</p>
      <div id="gameBody" class="hd-gbody hd-t-${g.type}"></div>
      ${fbHtml()}
      <div class="row" style="margin-top:14px"><span class="spacer"></span><button type="button" class="btn-gold" id="gmNext" hidden></button></div>
    </section>`;
    bindHead();
    main.querySelectorAll('[data-g]').forEach((b) => (b.onclick = () => { GI = Number(b.getAttribute('data-g')); renderGames(s); HC()?.paintFaces(main); }));
    const body = $('gameBody');
    const complete = (r, summary) => {
      r = Math.max(0, Math.min(1, r));
      const first = !p.games[GI];
      p.games[GI] = { r: first ? r : Math.max(r, p.games[GI].r) };
      if (first) { profile.xp += Math.round(10 * r) + 5; report(s, 'g' + GI, g.title, summary || 'تمام شد', '—', r >= 0.99, 1, true); }
      save(); tone('win');
      main.querySelector(`[data-g="${GI}"]`)?.classList.add('done');
      const nextG = s.games.findIndex((_, k) => !p.games[k]);
      const st = r >= 0.85 ? '⭐⭐⭐' : r >= 0.6 ? '⭐⭐' : '⭐';
      const el = $('gmNext'); el.hidden = false;
      if (nextG > -1) { el.textContent = 'بازی بعد ←'; el.onclick = () => { GI = nextG; renderGames(s); HC()?.paintFaces(main); }; }
      else { el.textContent = 'برویم سراغ تلهٔ امتحان ←'; el.onclick = () => go(3); }
      body.insertAdjacentHTML('beforeend', `<div class="hd-done" role="status"><span aria-hidden="true">🎉</span> بازی تمام شد! ${st} <small>${r >= 0.99 ? 'بی‌اشتباه، عالی!' : 'با تمرین بیشتر، دفعهٔ بعد سه ستاره می‌گیری.'}</small></div>`);
      burst(el, ['🎉', '✨', '💗', '⭐'], 18);
      later(() => el.focus({ preventScroll: true }), 50);
    };
    (GAMES[g.type] || (() => { body.textContent = '—'; }))(s, g, body, complete);
  }
  const GAMES = {};

  /* حلقه‌های ارتباط: از نزدیک به دور */
  GAMES.rings = (s, g, body, complete) => {
    const n = g.items.length, cols = ['#2563eb', '#0d9488', '#ea580c', '#db2777', '#7c3aed'];
    let k = 0, wrong = 0;
    const ringSvg = `<svg viewBox="-170 -170 340 340" class="hd-ringsvg" aria-hidden="true">
      ${g.items.map((it, i) => { const rr = 36 + (n - i) * 32 - 16; return `<circle class="hd-ring" data-ring="${n - 1 - i}" r="${rr}" fill="none" stroke="${cols[(n - 1 - i) % cols.length]}" stroke-width="30"/>`; }).join('')}
      <g class="hd-ring-center"><circle r="36" fill="#fde68a" stroke="#b45309" stroke-width="3"/><text y="7" text-anchor="middle" font-size="20" font-weight="900" fill="#78350f" style="font-family:Vazirmatn,Tahoma,sans-serif">${esc(g.center)}</text></g>
      ${g.items.map((it, i) => `<text class="hd-ring-lab" data-lab="${i}" y="${-(36 + i * 32 + 11)}" text-anchor="middle" font-size="13" font-weight="900" fill="#fff" style="font-family:Vazirmatn,Tahoma,sans-serif">${esc(it)}</text>`).join('')}
    </svg>`;
    body.innerHTML = `<div class="hd-rings"><div class="hd-ringart">${ringSvg}</div><div><p class="hd-prog" id="rgProg">حلقهٔ ۱ از ${fa(n)}: نزدیک‌ترین افراد به «${esc(g.center)}» چه کسانی‌اند؟</p>
      <div class="hd-chips" role="group" aria-label="افراد">${shuffle(g.items.map((t, i) => ({ t, i }))).map((o, j) => `<button type="button" class="hd-chip" style="--i:${j}" data-r="${o.i}">${esc(o.t)}</button>`).join('')}</div></div></div>`;
    body.querySelectorAll('[data-r]').forEach((b) => (b.onclick = () => {
      const i = Number(b.getAttribute('data-r'));
      if (i === k) {
        b.classList.add('ok'); b.disabled = true;
        body.querySelector(`[data-ring="${k}"]`)?.classList.add('on'); body.querySelector(`[data-lab="${k}"]`)?.classList.add('on');
        play(true, b); tone('pop'); burst(b, ['💗', '✨'], 8);
        k++;
        if (k >= n) { fb('ok', '💞 آفرین! از نزدیک‌ترین تا دورترین حلقه: ' + g.items.map(esc).join(' ← ')); complete(n / (n + wrong), g.items.join(' ← ')); }
        else $('rgProg').textContent = 'حلقهٔ ' + fa(k + 1) + ' از ' + fa(n) + ': حالا حلقهٔ بعدی، کمی دورتر.';
      } else { wrong++; shake(b); play(false, b); tone('err'); fb('info', '🤔 هنوز نه! اوّل حلقه‌ای را پر کن که به «' + esc(g.center) + '» نزدیک‌تر است.'); }
    }));
  };

  /* پیدا کن: با هر پاسخ درست، صحنه زنده‌تر می‌شود */
  function pickArt(style, n) {
    const xs = Array.from({ length: n }, (_, i) => Math.round(((i + 0.5) * 420) / n));
    const slot = (i, inner, x, y) => `<g transform="translate(${x} ${y})"><g class="hd-slot" data-slot="${i}">${inner}</g></g>`;
    if (style === 'gift') return `<svg viewBox="0 0 420 150" aria-hidden="true"><rect y="132" width="420" height="18" rx="6" fill="#fde68a" opacity=".6"/>${xs.map((x, i) => slot(i, `<g class="prize"><path d="M0 -50C-14 -62 -12 -76 0 -68C12 -76 14 -62 0 -50Z" fill="${['#ef4444', '#f59e0b', '#22c55e', '#3b82f6', '#a855f7'][i % 5]}"/><text y="-80" text-anchor="middle" font-size="14">✨</text></g><rect x="-24" y="-40" width="48" height="40" rx="4" fill="${['#f472b6', '#38bdf8', '#facc15', '#4ade80', '#c084fc'][i % 5]}" stroke="rgba(0,0,0,.2)"/><rect x="-4" y="-40" width="8" height="40" fill="#fff" opacity=".8"/><g class="lid"><rect x="-28" y="-50" width="56" height="12" rx="3" fill="${['#ec4899', '#0ea5e9', '#eab308', '#22c55e', '#a855f7'][i % 5]}"/><rect x="-4" y="-50" width="8" height="12" fill="#fff" opacity=".8"/><path d="M0 -50C-12 -64 -20 -52 0 -50C20 -52 12 -64 0 -50Z" fill="#fff" stroke="rgba(0,0,0,.2)"/></g>`, x, 132)).join('')}</svg>`;
    if (style === 'sun') {
      const pos = [[-70, -10], [60, -24], [-20, 30], [90, 24], [-96, 36], [10, -44], [40, 44], [-50, -46]];
      return `<svg viewBox="0 0 420 150" aria-hidden="true"><rect width="420" height="150" rx="14" fill="#bae6fd"/><g transform="translate(210 76)"><g class="hd-sunrays">${Array.from({ length: 12 }, (_, i) => `<path d="M0 -44L5 -60H-5Z" fill="#fde047" transform="rotate(${i * 30})"/>`).join('')}</g><circle r="38" fill="#facc15" stroke="#eab308" stroke-width="3"/><circle cx="-12" cy="-6" r="3.6" fill="#78350f"/><circle cx="12" cy="-6" r="3.6" fill="#78350f"/><path class="m-sad" d="M-12 16Q0 6 12 16" stroke="#78350f" stroke-width="3.4" fill="none" stroke-linecap="round"/><path class="m-happy" d="M-14 8Q0 24 14 8" stroke="#78350f" stroke-width="3.4" fill="none" stroke-linecap="round"/>
        ${Array.from({ length: n }, (_, i) => { const [x, y] = pos[i % pos.length]; return `<g transform="translate(${x} ${y})"><g class="hd-slot hd-cloudslot" data-slot="${i}" style="--cx:${x < 0 ? -220 : 220}px"><path d="M-40 14a16 16 0 0 1 10-28a22 22 0 0 1 40-4a16 16 0 0 1 28 18a12 12 0 0 1 -4 14Z" fill="#94a3b8" stroke="#64748b" stroke-width="2"/></g></g>`; }).join('')}</g></svg>`;
    }
    if (style === 'lantern') return `<svg viewBox="0 0 420 150" aria-hidden="true"><rect width="420" height="150" rx="14" fill="#1e1b4b"/>${Array.from({ length: 16 }, (_, i) => `<circle cx="${(i * 67) % 410 + 6}" cy="${(i * 37) % 50 + 8}" r="1.2" fill="#fff" opacity=".7"/>`).join('')}<path d="M0 30Q210 70 420 30" stroke="#a16207" stroke-width="2" fill="none"/><rect y="128" width="420" height="22" fill="#312e81"/>${xs.map((x, i) => { const y = Math.round(30 + 40 * (1 - Math.pow((x - 210) / 210, 2)) * 0.98); return slot(i, `<path d="M0 0V10" stroke="#a16207" stroke-width="2"/><circle class="glow" cy="34" r="34" fill="#fde047"/><path d="M-12 10H12L16 50H-16Z" class="body" stroke="#7c2d12" stroke-width="2"/><rect x="-7" y="18" width="14" height="24" rx="3" class="flame"/><rect x="-10" y="50" width="20" height="5" rx="2" fill="#7c2d12"/>`, x, y); }).join('')}</svg>`;
    if (style === 'bloom') return `<svg viewBox="0 0 420 150" aria-hidden="true"><rect y="128" width="420" height="22" rx="6" fill="#86efac"/>${xs.map((x, i) => slot(i, `<path d="M0 0Q-4 -40 0 -70" stroke="#16a34a" stroke-width="4" fill="none"/><path d="M0 -30Q-18 -40 -22 -28Q-10 -22 0 -30Z" fill="#22c55e"/><path d="M0 -44Q18 -54 22 -42Q10 -36 0 -44Z" fill="#22c55e"/><g transform="translate(0 -78)"><g class="petals">${Array.from({ length: 6 }, (_, k) => `<ellipse cy="-14" rx="8" ry="14" fill="${['#f472b6', '#fb7185', '#c084fc', '#facc15'][i % 4]}" transform="rotate(${k * 60})"/>`).join('')}</g><circle class="bud" r="9" fill="#16a34a"/><circle class="core" r="7" fill="#fde047"/></g>`, x, 130)).join('')}</svg>`;
    if (style === 'truck') return `<svg viewBox="0 0 420 150" aria-hidden="true"><rect y="128" width="420" height="22" rx="4" fill="#d6d3d1"/><g class="hd-truck"><g transform="translate(120 126)"><rect x="0" y="-20" width="230" height="14" rx="3" fill="#e5e7eb" stroke="#64748b" stroke-width="2"/><path d="M-60 -6V-50Q-60 -60 -50 -60H-8V-6Z" fill="#fff" stroke="#dc2626" stroke-width="3"/><rect x="-50" y="-52" width="30" height="20" rx="3" fill="#bae6fd"/><g transform="translate(-22 -24)"><path d="M3 -7A7.5 7.5 0 1 0 3 7A5.6 5.6 0 1 1 3 -7Z" fill="#dc2626"/></g><circle class="hdt-siren" cx="-30" cy="-64" r="5" fill="#ef4444"/>
      ${Array.from({ length: n }, (_, i) => `<g transform="translate(${40 + i * Math.round(170 / Math.max(1, n - 1 || 1))} -20)"><rect class="ghost" x="-24" y="-44" width="48" height="44" rx="4" fill="none" stroke="#94a3b8" stroke-width="2" stroke-dasharray="5 5"/><g class="hd-slot hd-box" data-slot="${i}"><rect x="-24" y="-44" width="48" height="44" rx="4" fill="#d97706" stroke="#92400e" stroke-width="2"/><path d="M-24 -30H24M0 -44V0" stroke="#92400e" stroke-width="2"/><g transform="translate(0 -14)"><path d="M2 -6A6 6 0 1 0 2 6A4.6 4.6 0 1 1 2 -6Z" fill="#dc2626"/></g></g></g>`).join('')}
      <g transform="translate(-30 0)"><g class="hd-wheel"><circle r="13" fill="#1f2937"/><circle r="5" fill="#d1d5db"/></g></g><g transform="translate(70 0)"><g class="hd-wheel"><circle r="13" fill="#1f2937"/><circle r="5" fill="#d1d5db"/></g></g><g transform="translate(200 0)"><g class="hd-wheel"><circle r="13" fill="#1f2937"/><circle r="5" fill="#d1d5db"/></g></g></g></g></svg>`;
    /* پازل */
    const w = Math.round(300 / n);
    return `<svg viewBox="0 0 420 150" aria-hidden="true"><rect x="58" y="18" width="304" height="114" rx="10" fill="none" stroke="#86efac" stroke-width="3" stroke-dasharray="6 6"/><text class="hd-pzword" x="210" y="90" text-anchor="middle" font-size="42" font-weight="900" fill="#fff" style="font-family:Vazirmatn,Tahoma,sans-serif">گروه</text>
      ${Array.from({ length: n }, (_, i) => `<g transform="translate(${60 + i * w} 20)"><g class="hd-slot hd-piece" data-slot="${i}" style="--px:${[-40, 30, -20, 50, -60][i % 5]}px;--py:${[60, -30, 70, -40, 40][i % 5]}px;--pr:${[-18, 14, -10, 20, -14][i % 5]}deg"><path d="M0 0H${w}V${110 / 2 - 10}a10 10 0 0 1 0 20V110H0V${110 / 2 + 10}a10 10 0 0 0 0 -20Z" fill="${['#16a34a', '#2563eb', '#db2777', '#ea580c', '#7c3aed'][i % 5]}" stroke="#fff" stroke-width="2.4"/></g></g>`).join('')}</svg>`;
  }
  GAMES.pick = (s, g, body, complete) => {
    const okN = g.items.filter((t) => t.ok).length;
    let found = 0, wrong = 0;
    body.innerHTML = `<div class="hd-pickart st-${g.style}" id="pkArt">${pickArt(g.style, okN)}</div>
      <p class="hd-prog" id="pkProg">${fa(0)} از ${fa(okN)} پیدا شده</p>
      <div class="hd-chips" role="group" aria-label="گزینه‌ها">${shuffle(g.items.map((t, i) => ({ ...t, i }))).map((o, j) => `<button type="button" class="hd-chip" style="--i:${j}" data-k="${o.i}">${o.icon ? `<span aria-hidden="true">${o.icon}</span> ` : ''}${esc(o.t)}</button>`).join('')}</div>`;
    const art = $('pkArt');
    body.querySelectorAll('[data-k]').forEach((b) => (b.onclick = () => {
      const it = g.items[Number(b.getAttribute('data-k'))];
      b.disabled = true;
      if (it.ok) {
        b.classList.add('ok'); art.querySelector(`[data-slot="${found}"]`)?.classList.add('on'); found++;
        $('pkProg').textContent = fa(found) + ' از ' + fa(okN) + ' پیدا شده';
        play(true, b); tone('pop'); burst(b, ['✨', '💗', '⭐'], 8);
        fb('ok', '✔ ' + esc(it.t) + (it.why ? ' — ' + esc(it.why) : ''));
        if (found >= okN) {
          art.classList.add('all');
          body.querySelectorAll('[data-k]:not(:disabled)').forEach((x) => (x.disabled = true));
          later(() => fb('ok', '🌟 همه را پیدا کردی! ' + (g.style === 'sun' ? 'ابرها کنار رفتند و خورشید لبخند زد.' : g.style === 'lantern' ? 'همهٔ فانوس‌های کوچه روشن شد.' : g.style === 'bloom' ? 'همهٔ گل‌های دوستی باز شدند.' : g.style === 'truck' ? 'کامیون امداد پر شد و راه افتاد.' : g.style === 'puzzle' ? 'تکه‌ها کنار هم نشستند: گروه!' : 'همهٔ هدیه‌ها باز شدند.')), 300);
          complete(okN / (okN + wrong), g.items.filter((t) => t.ok).map((t) => t.t).join('، '));
        }
      } else {
        wrong++; b.classList.add('no'); shake(b); play(false, b); tone('err');
        fb('err', '✖ ' + esc(it.t) + (it.why ? ' — ' + esc(it.why) : ' — این یکی جزو جواب‌های کتاب نیست.'));
      }
    }));
  };

  /* جعبه‌ها: هر کارت را در جعبهٔ درستش بینداز */
  GAMES.sort = (s, g, body, complete) => {
    const order = shuffle(g.items.map((_, i) => i));
    let pos = 0, firstOk = 0, missed = false;
    const counts = {};
    g.bins.forEach((b) => (counts[b.id] = 0));
    body.innerHTML = `<div class="hd-sort${g.cards ? ' cards' : ''}">
      <div class="hd-deck"><span class="hd-left" id="soLeft"></span><div class="hd-card" id="soCard" tabindex="-1"></div></div>
      <div class="hd-bins b${g.bins.length}" role="group" aria-label="جعبه‌ها">${g.bins.map((b) => `<button type="button" class="hd-bin" data-b="${esc(b.id)}" style="--c:${b.c}"><span class="ic" aria-hidden="true">${b.icon}</span><b>${esc(b.t)}</b><span class="n" aria-hidden="true">۰</span><span class="stack" aria-hidden="true"></span></button>`).join('')}</div>
      <details class="hd-review" id="soReview" hidden><summary>📋 مرور جعبه‌ها</summary><div>${g.bins.map((b) => `<div class="hd-rbin" style="--c:${b.c}"><b>${b.icon} ${esc(b.t)}</b><ul>${g.items.filter((it) => it.b === b.id).map((it) => `<li>${esc(it.t)}</li>`).join('')}</ul></div>`).join('')}</div></details></div>`;
    const card = $('soCard');
    const show = () => {
      const it = g.items[order[pos]];
      card.className = 'hd-card in';
      card.innerHTML = `${it.who ? `<span class="hd-who">${ART.mini(it.who, D.cast)}</span>` : ''}<p>${esc(it.t)}</p>`;
      $('soLeft').textContent = fa(order.length - pos) + ' کارت مانده';
      missed = false;
    };
    show();
    body.querySelectorAll('[data-b]').forEach((bin) => (bin.onclick = () => {
      if (pos >= order.length || card.classList.contains('fly')) return;
      const it = g.items[order[pos]], id = bin.getAttribute('data-b');
      if (id === it.b) {
        if (!missed) firstOk++;
        counts[id]++;
        bin.querySelector('.n').textContent = fa(counts[id]);
        bin.querySelector('.stack').insertAdjacentHTML('beforeend', '<i></i>');
        const a = card.getBoundingClientRect(), c = bin.getBoundingClientRect();
        card.style.setProperty('--tx', Math.round(c.left + c.width / 2 - (a.left + a.width / 2)) + 'px');
        card.style.setProperty('--ty', Math.round(c.top + c.height / 2 - (a.top + a.height / 2)) + 'px');
        card.classList.remove('in'); card.classList.add('fly');
        bin.classList.remove('got'); void bin.offsetWidth; bin.classList.add('got');
        play(true, bin); tone('pop');
        fb('ok', '✔ درست! «' + esc(g.bins.find((b) => b.id === id).t) + '»' + (it.why ? ' — ' + esc(it.why) : ''));
        pos++;
        later(() => {
          if (pos < order.length) show();
          else {
            card.className = 'hd-card empty'; card.innerHTML = '<p>🎉 همهٔ کارت‌ها سر جایشان نشستند!</p>'; $('soLeft').textContent = '';
            $('soReview').hidden = false;
            complete(firstOk / order.length, firstOk + ' از ' + order.length + ' در اوّلین تلاش');
          }
        }, reduceMotion() ? 10 : 480);
      } else {
        missed = true; shake(card); bin.classList.remove('no'); void bin.offsetWidth; bin.classList.add('no'); play(false, bin); tone('err');
        fb('err', '✖ جای این کارت در جعبهٔ «' + esc(g.bins.find((b) => b.id === id).t) + '» نیست. ' + (it.why ? esc(it.why) : 'دوباره فکر کن!'));
      }
    }));
  };

  /* بهترین جمله / کار همدلانه: شخصیت‌ها با جواب تو خوشحال یا دلخور می‌شوند */
  GAMES.choose = (s, g, body, complete) => {
    let q = 0, firstOk = 0, tries = 0;
    const draw = (mood) => {
      const it = g.qs[q], who = (it.who || []).filter(castOf);
      const m = {}; who.forEach((id, i) => (m[id] = mood === 'happy' ? 'happy' : mood === 'sad' && i === who.length - 1 ? 'sad' : 'calm'));
      $('chArt').innerHTML = ART.panel({ scene: s.scene, cast: who, mood: m }, D.cast, it.q);
    };
    const show = () => {
      const it = g.qs[q]; tries = 0;
      body.innerHTML = `<div class="hd-choose"><div class="hd-art hd-chart" id="chArt"></div>
        <div><p class="hd-prog">موقعیت ${fa(q + 1)} از ${fa(g.qs.length)}</p><p class="hd-qq">${esc(it.q)}</p>
        <div class="hd-opts" role="group" aria-label="گزینه‌ها">${shuffle(it.options.map((t, i) => ({ t, i }))).map((o, k) => `<button type="button" class="hd-opt" style="--i:${k}" data-o="${o.i}">${esc(o.t)}</button>`).join('')}</div></div></div>`;
      draw('calm');
      body.querySelectorAll('[data-o]').forEach((b) => (b.onclick = () => {
        const i = Number(b.getAttribute('data-o')); tries++;
        if (i === it.a) {
          if (tries === 1) firstOk++;
          b.classList.add('ok'); body.querySelectorAll('[data-o]').forEach((x) => (x.disabled = true));
          draw('happy'); play(true, b); tone('win'); burst(b, ['💗', '✨', '🌸'], 12);
          fb('ok', '💗 ' + esc(it.why));
          report(s, 'g' + GI + 'q' + q, it.q, it.options[i], it.options[it.a], tries === 1, tries, true);
          const nx = document.createElement('button'); nx.type = 'button'; nx.className = 'btn-primary hd-qnext';
          nx.textContent = q < g.qs.length - 1 ? 'موقعیت بعد ←' : 'دیدن نتیجه ←';
          nx.onclick = () => { q++; if (q < g.qs.length) { $('fb').className = 'q-feedback'; show(); HC()?.paintFaces(main); } else { body.innerHTML = `<div class="hd-art hd-chart">${ART.panel({ scene: s.scene, cast: [...new Set(g.qs.flatMap((x) => x.who || []))].filter(castOf).slice(0, 3), mood: Object.fromEntries(g.qs.flatMap((x) => x.who || []).map((id) => [id, 'happy'])) }, D.cast, 'همه خوشحال‌اند')}</div>`; complete(firstOk / g.qs.length, firstOk + ' از ' + g.qs.length + ' در اوّلین تلاش'); } };
          b.closest('.hd-opts').after(nx); later(() => nx.focus({ preventScroll: true }), 30);
        } else {
          b.classList.add('no'); b.disabled = true; shake(b); draw('sad'); play(false, b); tone('err');
          fb('err', '✖ این جمله مناسب نیست؛ ببین چه حسّی به طرف مقابل می‌دهد. یکی دیگر را امتحان کن.');
        }
      }));
    };
    show();
  };

  /* چهره‌ها: احساس را از حالت صورت بخوان */
  const FACE_HINT = { scared: 'چشم‌های گشاد، ابروهای بالا و تن لرزان', shy: 'گونه‌های سرخ و نگاه پایین', happy: 'لبخند بزرگ و چشم‌های خندان', wow: 'ابروهای بالا و دهان گرد', sad: 'اشک و گوشه‌های پایین لب', frown: 'ابروهای در هم و لب‌های صاف', angry: 'ابروهای تیز رو به پایین، صورت سرخ و بخار!' };
  GAMES.faces = (s, g, body, complete) => {
    const order = shuffle(g.items.map((_, i) => i));
    let pos = 0, firstOk = 0, missed = false;
    body.innerHTML = `<div class="hd-faces"><div class="hd-bigwrap"><div class="hd-big" id="fcBig"></div><span class="hd-prog" id="fcProg"></span></div>
      <div class="hd-chips hd-flabels" role="group" aria-label="احساس‌ها">${g.items.map((it, i) => `<button type="button" class="hd-chip" data-m="${i}">${esc(it.t)}</button>`).join('')}</div>
      <ul class="hd-gal" id="fcGal" aria-label="چهره‌های شناخته‌شده"></ul></div>`;
    const show = () => { const it = g.items[order[pos]]; $('fcBig').innerHTML = ART.face(it.mood, pos); $('fcBig').classList.remove('pop'); void $('fcBig').offsetWidth; $('fcBig').classList.add('pop'); $('fcProg').textContent = 'چهرهٔ ' + fa(pos + 1) + ' از ' + fa(order.length) + ': این چهره چه احساسی دارد؟'; missed = false; };
    show();
    body.querySelectorAll('[data-m]').forEach((b) => (b.onclick = () => {
      if (pos >= order.length) return;
      const i = Number(b.getAttribute('data-m')), it = g.items[order[pos]];
      if (i === order[pos]) {
        if (!missed) firstOk++;
        play(true, b); tone('pop'); burst($('fcBig'), ['✨', '🙂'], 8);
        fb('ok', '✔ «' + esc(it.t) + '» — ' + esc(FACE_HINT[it.mood] || ''));
        $('fcGal').insertAdjacentHTML('beforeend', `<li>${ART.face(it.mood, pos)}<span>${esc(it.t)}</span></li>`);
        b.disabled = true; b.classList.add('ok');
        pos++;
        if (pos < order.length) later(show, 350);
        else { $('fcBig').innerHTML = '<span class="hd-allfaces" aria-hidden="true">🎭</span>'; $('fcProg').textContent = 'همهٔ چهره‌ها را شناختی!'; complete(firstOk / order.length, firstOk + ' از ' + order.length); }
      } else {
        missed = true; shake(b); play(false, b); tone('err');
        fb('err', '✖ نه، این چهره «' + esc(g.items[i].t) + '» نیست. نشانه‌ها: ' + esc(FACE_HINT[it.mood] || ''));
      }
    }));
  };

  /* ترتیب: تکه‌ها را به نوبت بزن */
  GAMES.order = (s, g, body, complete) => {
    let k = 0, wrong = 0;
    const n = g.items.length, isLead = !!g.lead;
    body.innerHTML = `<div class="hd-order${isLead ? ' lead' : ''}"><div class="hd-built" id="odBuilt">${isLead ? `<span class="hd-lead">${esc(g.lead)}</span>` : ''}${g.items.map((_, i) => `<span class="hd-oslot" data-os="${i}">${isLead ? '…' : '<i>' + fa(i + 1) + '</i>'}</span>`).join('')}</div>
      <div class="hd-chips" role="group" aria-label="تکه‌ها">${shuffle(g.items.map((t, i) => ({ t, i }))).map((o, j) => `<button type="button" class="hd-chip" style="--i:${j}" data-o="${o.i}">${esc(o.t)}</button>`).join('')}</div></div>`;
    body.querySelectorAll('[data-o]').forEach((b) => (b.onclick = () => {
      const i = Number(b.getAttribute('data-o'));
      if (i === k) {
        const sl = body.querySelector(`[data-os="${k}"]`); sl.classList.add('on'); sl.innerHTML = isLead ? esc(g.items[i]) : `<i>${fa(k + 1)}</i>${esc(g.items[i])}`;
        b.classList.add('gone'); b.disabled = true; play(true, b); tone('pop');
        k++;
        if (k >= n) { $('odBuilt').classList.add('all'); fb('ok', '🌟 ' + (isLead ? esc(g.lead + ' ' + g.items.join(' ')) : 'ترتیب درست است!')); burst($('odBuilt'), ['✨', '⭐', '💗'], 14); complete(n / (n + wrong), g.items.join(' / ')); }
      } else { wrong++; shake(b); play(false, b); tone('err'); fb('err', '✖ این تکه هنوز نوبتش نیست؛ ببین بعد از «' + esc(k ? g.items[k - 1] : (g.lead || 'شروع')) + '» چه می‌آید.'); }
    }));
  };

  /* جفت‌ها: هر عضو با نقش مناسب استعدادش */
  GAMES.match = (s, g, body, complete) => {
    const cols = ['#2563eb', '#db2777', '#ea580c', '#16a34a', '#7c3aed'];
    let sel = null, made = 0, wrong = 0;
    body.innerHTML = `<div class="hd-match"><div class="hd-mcol" role="group" aria-label="اعضا">${g.pairs.map((p, i) => `<button type="button" class="hd-mbtn l" data-l="${i}"><span class="ic" aria-hidden="true">${p.li}</span>${esc(p.l)}</button>`).join('')}</div>
      <div class="hd-mmid" aria-hidden="true">⇄</div>
      <div class="hd-mcol" role="group" aria-label="نقش‌ها">${shuffle(g.pairs.map((p, i) => ({ r: p.r, i }))).map((o) => `<button type="button" class="hd-mbtn r" data-r="${o.i}">${esc(o.r)}</button>`).join('')}</div></div>`;
    const pick = (b) => {
      if (b.disabled) return;
      const side = b.hasAttribute('data-l') ? 'l' : 'r';
      if (!sel || sel.side === side) { body.querySelectorAll('.hd-mbtn.sel').forEach((x) => x.classList.remove('sel')); sel = { side, b }; b.classList.add('sel'); tone('tick'); return; }
      const a = sel.b, li = Number((side === 'l' ? b : a).getAttribute('data-l')), ri = Number((side === 'r' ? b : a).getAttribute('data-r'));
      a.classList.remove('sel'); sel = null;
      if (li === ri) {
        const c = cols[made % cols.length]; made++;
        [a, b].forEach((x) => { x.classList.add('ok'); x.disabled = true; x.style.setProperty('--mc', c); x.insertAdjacentHTML('afterbegin', `<span class="mk" aria-hidden="true">${fa(made)}</span>`); });
        play(true, b); tone('pop'); burst(b, ['🤝', '✨'], 8);
        fb('ok', '✔ ' + esc(g.pairs[li].l) + ' ← ' + esc(g.pairs[li].r));
        if (made >= g.pairs.length) complete(g.pairs.length / (g.pairs.length + wrong), 'همه جفت شدند');
      } else { wrong++; shake(a); shake(b); play(false, b); tone('err'); fb('err', '✖ این نقش با استعداد او جور نیست؛ دوباره امتحان کن.'); }
    };
    body.querySelectorAll('.hd-mbtn').forEach((b) => (b.onclick = () => pick(b)));
  };

  /* انتخابات کلاس: پوستر داوطلب‌ها و صندوق رأی */
  GAMES.vote = (s, g, body, complete) => {
    let tries = 0, over = false;
    const poster = (c, i, mood) => `<svg viewBox="150 128 180 196" aria-hidden="true" focusable="false"><rect x="150" y="128" width="180" height="196" fill="${['#dbeafe', '#fce7f3', '#dcfce7'][i % 3]}"/><circle cx="240" cy="230" r="80" fill="#fff" opacity=".6"/>${ART.person(castOf(c.who), 240, 318, 1.1, { idx: i, mood: mood || 'calm' })}</svg>`;
    body.innerHTML = `<div class="hd-vote"><div class="hd-ballot" aria-hidden="true"><svg viewBox="0 0 120 90"><rect x="10" y="30" width="100" height="56" rx="6" fill="#e0f2fe" stroke="#0369a1" stroke-width="3"/><rect x="38" y="26" width="44" height="8" rx="3" fill="#0369a1"/><text x="60" y="66" text-anchor="middle" font-size="13" font-weight="900" fill="#0369a1" style="font-family:Vazirmatn,Tahoma,sans-serif">صندوق رأی</text></svg><b id="vtCount">۰ رأی</b></div>
      <div class="hd-cands">${g.cands.map((c, i) => `<article class="hd-cand" data-c="${i}" style="--i:${i}"><div class="hd-poster" id="vp${i}">${poster(c, i)}</div><h4>${esc(c.name)}</h4><ul>${c.traits.map((t) => `<li>${esc(t)}</li>`).join('')}</ul><button type="button" class="btn-primary" data-v="${i}">🗳️ رأی به ${esc(c.name)}</button><p class="hd-why" id="vw${i}" hidden></p></article>`).join('')}</div></div>`;
    const box = body.querySelector('.hd-ballot');
    body.querySelectorAll('[data-v]').forEach((b) => (b.onclick = () => {
      if (over) return;
      const i = Number(b.getAttribute('data-v')), c = g.cands[i]; tries++;
      b.disabled = true;
      if (!reduceMotion()) {
        const a = b.getBoundingClientRect(), t = box.getBoundingClientRect(), pp = document.createElement('span');
        pp.className = 'hd-paper'; pp.setAttribute('aria-hidden', 'true'); pp.textContent = '✉';
        pp.style.left = a.left + a.width / 2 + 'px'; pp.style.top = a.top + 'px';
        pp.style.setProperty('--tx', Math.round(t.left + t.width / 2 - (a.left + a.width / 2)) + 'px'); pp.style.setProperty('--ty', Math.round(t.top + 20 - a.top) + 'px');
        document.body.appendChild(pp); setTimeout(() => pp.remove(), 1000);
      }
      later(() => { box.classList.remove('got'); void box.offsetWidth; box.classList.add('got'); $('vtCount').textContent = fa(tries) + ' رأی'; }, reduceMotion() ? 0 : 700);
      const w = $('vw' + i); w.hidden = false;
      if (c.best) {
        over = true;
        $('vp' + i).innerHTML = poster(c, i, 'happy');
        body.querySelector(`[data-c="${i}"]`).classList.add('win');
        body.querySelectorAll('[data-v]').forEach((x) => (x.disabled = true));
        w.textContent = '🏆 ' + c.why; play(true, b); tone('win'); later(() => burst(body.querySelector(`[data-c="${i}"]`), ['🎉', '🗳️', '⭐', '💗'], 20), 600);
        fb('ok', '🎉 ' + esc(c.name) + ' نمایندهٔ کلاس شد! ' + esc(c.why));
        report(s, 'g' + GI, g.title, c.name, c.name, tries === 1, tries, true);
        complete(tries === 1 ? 1 : tries === 2 ? 0.6 : 0.34, 'رأی به ' + c.name);
      } else {
        $('vp' + i).innerHTML = poster(c, i, 'shy');
        body.querySelector(`[data-c="${i}"]`).classList.add('lose');
        w.textContent = '🤔 ' + c.why; play(false, b); tone('err');
        fb('info', '🤔 ' + esc(c.name) + ' ویژگی‌های نمایندهٔ خوب را ندارد: ' + esc(c.why) + ' دوباره پوسترها را بخوان.');
      }
    }));
  };

  /* ───────── ۴) تلهٔ امتحان ───────── */
  function trapArt() {
    return `<svg viewBox="0 0 260 90" aria-hidden="true"><rect y="76" width="260" height="14" rx="4" fill="#d6d3d1"/><g transform="translate(150 76)"><rect x="-50" y="-8" width="100" height="10" rx="3" fill="#b45309" stroke="#78350f" stroke-width="1.6"/><path d="M-40 -8V-14H40V-8" stroke="#94a3b8" stroke-width="2" fill="none"/><g class="hd-bar"><path d="M-40 -9H-40V-44H40V-9" stroke="#64748b" stroke-width="3" fill="none" stroke-linejoin="round"/></g><g class="hd-cheese"><path d="M14 -10L34 -10L34 -24Z" fill="#facc15" stroke="#ca8a04" stroke-width="1.4"/><circle cx="28" cy="-14" r="2" fill="#eab308"/></g></g>
      <g class="hd-mouse"><g transform="translate(40 76)"><ellipse cx="0" cy="-9" rx="16" ry="9" fill="#9ca3af"/><circle cx="14" cy="-14" r="7" fill="#9ca3af"/><circle cx="12" cy="-21" r="4.6" fill="#f9a8d4" stroke="#9ca3af" stroke-width="2"/><circle cx="18" cy="-15" r="1.4" fill="#111827"/><circle cx="21" cy="-12" r="1.6" fill="#f472b6"/><path d="M-16 -8Q-30 -4 -28 -16" stroke="#9ca3af" stroke-width="2.4" fill="none" stroke-linecap="round"/></g></g></svg>`;
  }
  function renderTrap(s) {
    const p = P(s), qs = s.trap;
    let q = 0, firstOk = 0, tries = 0;
    main.innerHTML = head(s) + `<section class="card hd-trap" aria-labelledby="trT">
      <div class="hd-traphead"><div><h3 id="trT" style="margin:0">🪤 تلهٔ امتحان</h3><p class="hd-ask">این سؤال‌ها شبیه سؤال‌های امتحان‌اند و هر کدام یک گزینهٔ «تله» دارند. با دقّت بخوان تا موش زرنگ پنیر را بردارد و در تله نیفتد!</p></div><div class="hd-trapart" id="trArt">${trapArt()}</div></div>
      <div id="trBody"></div>${fbHtml()}
      <div class="row" style="margin-top:14px"><span class="spacer"></span><button type="button" class="btn-gold" id="trNext" hidden></button></div></section>`;
    bindHead();
    const art = $('trArt');
    const show = () => {
      const it = qs[q]; tries = 0;
      art.classList.remove('snap', 'safe');
      $('trBody').innerHTML = `<p class="hd-prog">سؤال ${fa(q + 1)} از ${fa(qs.length)}</p><p class="hd-qq">${esc(it.q)}</p>
        <div class="hd-opts" role="group" aria-label="گزینه‌ها">${it.options.map((t, i) => `<button type="button" class="hd-opt" style="--i:${i}" data-o="${i}"><span class="hd-optn" aria-hidden="true">${'الف،ب،ج،د'.split('،')[i] || fa(i + 1)}</span> ${esc(t)}</button>`).join('')}</div>`;
      $('trBody').querySelectorAll('[data-o]').forEach((b) => (b.onclick = () => {
        const i = Number(b.getAttribute('data-o')); tries++;
        if (i === it.a) {
          if (tries === 1) firstOk++;
          b.classList.add('ok'); $('trBody').querySelectorAll('[data-o]').forEach((x) => (x.disabled = true));
          art.classList.remove('snap'); void art.offsetWidth; art.classList.add('safe');
          play(true, b); tone('win'); burst(b, ['🧀', '✨', '⭐'], 10);
          fb('ok', '🧀 آفرین، از تله گذشتی! ' + esc(it.why));
          report(s, 'trap' + q, it.q, it.options[i], it.options[it.a], tries === 1, tries);
          const nx = $('trNext'); nx.hidden = false;
          if (q < qs.length - 1) { nx.textContent = 'سؤال بعد ←'; nx.onclick = () => { q++; nx.hidden = true; $('fb').className = 'q-feedback'; show(); }; }
          else {
            const r = firstOk / qs.length, first = !p.trap;
            p.trap = { r: first ? r : Math.max(r, p.trap.r) }; if (first) profile.xp += 10; save();
            nx.textContent = 'برویم سراغ نشان ←'; nx.onclick = () => go(4);
          }
          later(() => nx.focus({ preventScroll: true }), 40);
        } else {
          b.classList.add('no'); b.disabled = true; shake(b);
          art.classList.remove('snap', 'safe'); void art.offsetWidth; art.classList.add('snap');
          play(false, b); tone('snap');
          fb('err', '🪤 تَق! این گزینه تله بود. ' + (tries === 1 ? 'دوباره سؤال را بخوان و گزینهٔ دیگری را امتحان کن.' : esc(it.why)));
        }
      }));
    };
    show();
  }

  /* ───────── ۵) نشان ───────── */
  function medal(s, on) {
    const c = lessonOf(s).color;
    return `<div class="hd-medal${on ? ' on' : ''}" style="--c:${c}" aria-hidden="true"><svg viewBox="0 0 120 150"><path d="M38 0L60 50L82 0Z" fill="${c}"/><path d="M30 0L52 54L44 60L18 6Z" fill="${c}" opacity=".75"/><path d="M90 0L68 54L76 60L102 6Z" fill="${c}" opacity=".75"/><circle cx="60" cy="96" r="44" fill="#facc15" stroke="#b45309" stroke-width="4"/><circle cx="60" cy="96" r="34" fill="#fde68a" stroke="#eab308" stroke-width="2" stroke-dasharray="4 4"/></svg><span class="i">${on ? s.badge.icon : '?'}</span><span class="shine"></span></div>`;
  }
  function renderBadge(s) {
    const p = P(s), done = stopDone(s), opening = justDone; justDone = false;
    const missing = [];
    if (!storyDone(s)) missing.push(['ماجرا', 0]);
    if (!learnDone(s)) missing.push(['کشف', 1]);
    if (!gamesDone(s)) missing.push(['بازی‌ها', 2]);
    if (!trapDone(s)) missing.push(['تلهٔ امتحان', 3]);
    const rows = s.games.map((g, i) => `<li><span>${GAME_ICON[g.type] || '🎮'} ${esc(g.title)}</span><b>${p.games[i] ? '★'.repeat(p.games[i].r >= 0.85 ? 3 : p.games[i].r >= 0.6 ? 2 : 1) : '—'}</b></li>`).join('') + `<li><span>🪤 تلهٔ امتحان</span><b>${p.trap ? '★'.repeat(p.trap.r >= 0.85 ? 3 : p.trap.r >= 0.6 ? 2 : 1) : '—'}</b></li>`;
    main.innerHTML = head(s) + `<section class="hd-badgegrid">
      <div class="card hd-badge" aria-labelledby="bdT"><h3 id="bdT" style="margin-top:0">🏅 ${esc(s.badge.name)}</h3>
        ${medal(s, done && !opening)}
        <p class="hd-bname">${done ? 'این نشان روی سینهٔ توست! ' + '★'.repeat(profile.done[s.id].stars) : 'وقتی همهٔ گام‌ها تمام شود، این نشان مال توست.'}</p>
        ${missing.length && !done ? `<p class="muted">گام‌های مانده: ${missing.map(([n, k]) => `<button type="button" class="btn-soft" data-go="${k}">${n}</button>`).join(' ')}</p>` : ''}
        ${done ? '' : `<button type="button" class="btn-gold" id="badgeBtn" ${missing.length ? 'disabled' : ''}>🏅 نشان را بگیر</button>`}
        ${fbHtml()}
        ${done ? `<div class="row" style="margin-top:10px;justify-content:center">${L < N - 1 ? '<button type="button" class="btn-primary" id="toNext">🚲 ایستگاه بعد ←</button>' : ''}<button type="button" id="toMap">🗺️ نقشه</button></div>` : ''}
      </div>
      <div class="card hd-sum" aria-labelledby="smT"><h3 id="smT" style="margin-top:0">📋 کارنامهٔ این ایستگاه</h3><ul class="hd-score">${rows}</ul>
        <div class="hd-note show"><span aria-hidden="true">📌</span><p>${esc(s.learn.note)}</p></div>
        <p class="muted hd-small">می‌توانی هر بازی را دوباره انجام دهی تا ستاره‌هایت بیشتر شود.</p></div></section>`;
    bindHead();
    main.querySelectorAll('[data-go]').forEach((b) => (b.onclick = () => go(Number(b.getAttribute('data-go')))));
    if ($('toNext')) $('toNext').onclick = () => openStop(L + 1);
    if ($('toMap')) $('toMap').onclick = renderHome;
    if ($('badgeBtn')) $('badgeBtn').onclick = () => finishStop(s);
    if (opening) later(() => { const m = main.querySelector('.hd-medal'); if (!m) return; m.classList.add('on'); m.querySelector('.i').textContent = s.badge.icon; later(() => burst(m, [s.badge.icon, '🎉', '✨', '⭐'], 22), 350); }, 160);
  }
  function finishStop(s) {
    const stars = starsOf(s);
    profile.done[s.id] = { stars, date: today() }; profile.xp += 30; save(); tone('gift');
    const total = s.games.length + 1, solved = Math.round(scoreOf(s) * total);
    HC()?.reportStage({ gameId: GAME_ID, name: profile.name, stage: 'ایستگاه ' + fa(s.n) + ': ' + s.title, stageId: s.id, solved, total, stars, guided: 0, xp: profile.xp, durationSec: (Date.now() - stageStartedAt) / 1000, startedAt: stageStartedAt });
    stageStartedAt = Date.now();
    HC()?.stageDone('ایستگاه ' + fa(s.n), stars === 3);
    justDone = true; renderBadge(s); HC()?.paintFaces(main);
    const allDone = ST.every(stopDone), ni = ST.findIndex((x) => !stopDone(x)), lDone = lessonDone(s.lesson);
    const w = W();
    if (w) later(() => w.celebrate({ key: GAME_ID + ':' + s.id, word: 'ایستگاه', title: 'ایستگاه ' + fa(s.n) + ': ' + s.title, stars, badge: s.badge.icon + ' ' + s.badge.name.replace(/^نشانِ?\s*/, ''), isFinal: allDone, song: 'hamdeli',
      text: allDone ? 'هر دوازده ایستگاه محلهٔ همدلی را گشتی و چهار درس اوّل کتاب را کامل کردی! حالا گواهی‌نامه‌ات آماده است.' : lDone ? 'درس ' + fa(s.lesson) + ' («' + lessonOf(s).title + '») کامل شد! نشان «' + s.badge.name + '» روی سینه‌ات نشست.' : 'نشان «' + s.badge.name + '» روی سینه‌ات نشست. دوچرخهٔ همدلی آمادهٔ ایستگاه بعد است!',
      onNext: ni > -1 ? () => openStop(ni) : null, nextLabel: ni > -1 ? 'ایستگاه بعد ←' : '', onMap: renderHome, onCert: renderCertificate, reviewLabel: 'دیدن نشان' }), 900);
  }

  /* ───────── دفترچهٔ مرور و نشان‌ها ───────── */
  function renderBook() {
    stopAll();
    main.innerHTML = `<div class="row no-print" style="margin-bottom:10px"><button type="button" id="backHome">🗺️ بازگشت به نقشه</button><span class="spacer"></span><button type="button" class="btn-primary" id="printBook">🖨️ چاپ دفترچهٔ مرور</button></div>
      <section class="hd-cover"><span aria-hidden="true">📒</span><h2>دفترچهٔ مرور ${esc(profile.name)}</h2><p>فصل ۱ مطالعات پنجم: زندگی با دیگران — ${fa(doneCount())} نشان از ${fa(N)}، ${fa(totalStars())} ستاره</p></section>
      <section class="card no-print" aria-labelledby="bgT"><h3 id="bgT" style="margin-top:0">🏅 نشان‌های من</h3>
        <div class="hd-badges">${ST.map((s) => `<button type="button" class="${stopDone(s) ? 'on' : ''}" data-open="${s.n - 1}" style="--c:${lessonOf(s).color}"><span class="i" aria-hidden="true">${stopDone(s) ? s.badge.icon : '❔'}</span><b>${esc(s.badge.name)}</b><small>ایستگاه ${fa(s.n)}: ${esc(s.place)}${stopDone(s) ? ' — ' + '★'.repeat(profile.done[s.id].stars) : ''}</small></button>`).join('')}</div></section>
      ${D.lessons.map((l) => `<section class="card hd-bookl" style="--c:${l.color}" aria-labelledby="bl${l.n}"><h3 id="bl${l.n}"><span aria-hidden="true">${l.icon}</span> درس ${fa(l.n)}: ${esc(l.title)}</h3>
        ${ST.filter((s) => s.lesson === l.n).map((s) => `<div class="hd-bookst"><h4>${s.icon} ${esc(s.learn.title)}</h4><ul>${s.learn.points.map((pt) => `<li><b>${esc(pt.t)}:</b> ${esc(pt.d)}</li>`).join('')}</ul><p class="hd-booknote">📌 ${esc(s.learn.note)}</p>
          <details class="hd-bookq"><summary>🪤 سؤال‌های تله با جواب</summary><ol>${s.trap.map((t) => `<li>${esc(t.q)}<br><b>جواب: ${esc(t.options[t.a])}</b> <small>${esc(t.why)}</small></li>`).join('')}</ol></details></div>`).join('')}</section>`).join('')}`;
    $('backHome').onclick = renderHome;
    $('printBook').onclick = () => { main.querySelectorAll('details').forEach((d) => (d.open = true)); window.print(); };
    main.querySelectorAll('[data-open]').forEach((b) => (b.onclick = () => openStop(Number(b.getAttribute('data-open')))));
    main.focus({ preventScroll: true });
  }

  /* ───────── گواهی‌نامه ───────── */
  function renderCertificate() {
    stopAll();
    const n = doneCount(), stars = totalStars();
    main.innerHTML = `<div class="no-print" style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:16px">
        <button type="button" id="certBack">🗺️ بازگشت به نقشه</button><button type="button" class="btn-primary" id="btnPrintCert">🖨️ چاپ استاندارد A4 / ذخیرهٔ PDF</button></div><div id="hkCertMount"></div>`;
    window.HakimCert?.mount($('hkCertMount'), {
      world: 'محلهٔ همدلی', program: 'همراه کتاب مطالعات اجتماعی پنجم',
      subtitle: n === N ? 'همسایهٔ همدل — فصل اوّل: زندگی با دیگران' : 'پیشرفت در محلهٔ همدلی — فصل اوّل: زندگی با دیگران',
      name: profile.name, number: 'HK-HD-' + fa(n) + '-' + fa(stars), accent: '#db2777', accent2: '#2563eb',
      course: 'گردش تعاملی «محلهٔ همدلی» (مطالعات اجتماعی پنجم، درس‌های ۱ تا ۴)',
      achievement: n === N ? 'هر دوازده ایستگاه محله را با ماجرا، کشف، بازی و گذر از تلهٔ امتحان به پایان رسانده و چهار نشان درس را گرفته' : fa(n) + ' ایستگاه از ۱۲ ایستگاه محلهٔ همدلی را به پایان رسانده',
      stats: [{ icon: '🏅', value: fa(n) + ' / ' + fa(N), label: 'نشان' }, { icon: '⭐', value: fa(stars) + ' / ' + fa(N * 3), label: 'ستاره' }, { icon: '📚', value: fa(lessonsDone()) + ' / ۴', label: 'درس کامل' }, { icon: '🧀', value: fa(ST.filter(trapDone).length), label: 'تلهٔ امتحان' }],
      skillsTitle: 'کارنامهٔ درس‌ها',
      skills: D.lessons.map((l) => { const list = ST.filter((s) => s.lesson === l.n), got = list.filter(stopDone).length; return { title: 'درس ' + fa(l.n) + ': ' + l.title, sub: fa(got) + ' از ' + fa(list.length) + ' ایستگاه — ' + list.map((s) => (stopDone(s) ? s.badge.name : '…')).join('، '), done: got === list.length }; }),
      quote: n === N ? '«وَ أَمْرُهُمْ شُورَىٰ بَيْنَهُمْ» — خوب گوش بده، احساس‌ها را بشناس، خودت را جای دیگران بگذار و عضو مؤثّر گروه باش.' : 'هر ایستگاه که تمام کنی، نشانش این‌جا ثبت می‌شود.',
      seal: { label: 'محلهٔ همدلی', sub: n === N ? 'مهر همسایهٔ همدل' : 'مهر پیشرفت' }
    });
    $('certBack').onclick = renderHome;
    $('btnPrintCert').onclick = () => (window.HakimCert ? window.HakimCert.print() : window.print());
    main.focus({ preventScroll: true });
  }

  /* ───────── نوار ابزار ───────── */
  $('homeNavBtn').onclick = renderHome;
  $('bookNavBtn').onclick = renderBook;
  $('certNavBtn').onclick = renderCertificate;
  const sb = $('soundBtn');
  const paintSound = () => { sb.textContent = profile.sound ? '🔊 صدا: روشن' : '🔇 صدا: خاموش'; sb.setAttribute('aria-pressed', String(!!profile.sound)); };
  sb.onclick = () => { profile.sound = !profile.sound; paintSound(); save(); tone('tick'); };
  paintSound();
  $('themeBtn').onclick = () => { profile.theme = profile.theme === 'night' ? 'day' : 'night'; applyPrefs(); save(true); };
  applyPrefs();
  $('helpBtn').onclick = () => $('helpDialog').showModal();
  $('closeHelpBtn').onclick = () => $('helpDialog').close();
  hud();
  HC()?.mount({ gameId: GAME_ID, music: 'audio/suno/bed-journey.mp3', name: profile.name, intro: 'سلام همسایه! من حکیمم. با دوچرخهٔ همدلی در چهار کوچهٔ محله می‌چرخیم: گفت‌وگوی خوب، احساس‌ها، همدلی و کار گروهی. ماجرا ببین، کشف کن، بازی کن و نشان جمع کن!' });
  renderHome();

  window.HamdeliApp = { getState: () => profile, openStop, renderHome, renderBook, renderCertificate, starsOf, progressOf, go: (k) => go(k) };
})();
