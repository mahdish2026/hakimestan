/* شهر قصه‌ها — همراه کتاب «فارسی پنجم دبستان» (حکیمستان)
   ۱۸ ایستگاه در شش محلّه (هر محلّه یک فصل کتاب): ستایش و ۱۷ درس به ترتیب کتاب. در هر ایستگاه:
   📖 قصه (گفت‌وگوی جاندار شخصیت‌ها با متن کتاب) ← 💡 کشف (کارت‌های برگشتنی درک مطلب و دانش زبانی)
   ← 🎮 بازی‌ها (بیت‌ساز، درست و نادرست، جای خالی، جفت‌ها، جعبه‌ها، ترتیب، چه کسی گفت؟) ← 🪤 تلهٔ امتحان ← 🏅 نشان. */
(function () {
  'use strict';
  const D = window.GhessehaData, ART = window.GhessehaArt;
  const GAME_ID = 'shahr-ghesseha';
  const STORAGE_KEY = 'hakim.ghesseha.v1';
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
  const lessonOf = (s) => D.chapters[s.ch - 1];
  const castOf = (id) => D.cast.find((c) => c.id === id);
  const nameOf = (id) => (castOf(id) || {}).name || '';

  /* ───────── وضعیت ───────── */
  function blank() { return { name: '', xp: 0, sound: false, theme: 'day', p: {}, done: {}, best: 0, autoRead: false }; }
  function loadState() {
    const base = blank();
    try { const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null'); if (raw && typeof raw === 'object') Object.assign(base, raw); } catch { /* */ }
    const HS = window.HakimStudent;
    base.name = (HS && HS.get && HS.get()) || String(base.name || '').trim() || (HS ? HS.name('قصه‌خوان') : 'قصه‌خوان');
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
  const STEP_LABEL = ['📖 قصه', '💡 کشف', '🎮 بازی', '🪤 تلهٔ امتحان', '🏅 نشان'];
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
  const lessonDone = (n) => ST.filter((s) => s.ch === n).every(stopDone);
  const lessonsDone = () => D.chapters.filter((l) => lessonDone(l.n)).length;
  function hud() {
    $('hudStars').textContent = '⭐ ' + fa(totalStars()) + ' / ' + fa(N * 3);
    $('hudBadges').textContent = '🏅 ' + fa(doneCount()) + ' / ' + fa(N) + ' نشان';
    $('hudLessons').textContent = '📚 ' + fa(lessonsDone()) + ' / ۶ فصل کامل';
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
      sp.className = 'gh-burst' + (dot ? ' dot' : ''); sp.setAttribute('aria-hidden', 'true');
      if (dot) sp.style.background = cols[i % cols.length]; else sp.textContent = chars[i % chars.length];
      const a = (i / (n || 14)) * Math.PI * 2 + Math.random() * 0.5, dist = 60 + Math.random() * 80;
      sp.style.left = cx + 'px'; sp.style.top = cy + 'px';
      sp.style.setProperty('--dx', (Math.cos(a) * dist).toFixed(0) + 'px'); sp.style.setProperty('--dy', (Math.sin(a) * dist - 40).toFixed(0) + 'px');
      sp.style.setProperty('--rot', (Math.random() * 120 - 60).toFixed(0) + 'deg'); sp.style.animationDelay = (Math.random() * 0.1).toFixed(2) + 's';
      document.body.appendChild(sp); setTimeout(() => sp.remove(), 1500);
    }
  }
  function shake(el) { if (!el) return; el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }
  /* ───────── صدای قصه‌ها: فایل‌های ضبط‌شده با گوینده‌های فارسی (هر شخصیت صدای خودش) ─────────
     audio/<ایستگاه>-<تصویر>-<جمله>.mp3 · audio/<ایستگاه>-learn.mp3 · audio/<ایستگاه>-g<بازی>-b<بیت>.mp3
     اگر فایلی نبود، حباب حکیم متن را نشان می‌دهد (گفتار مرورگر به کار نمی‌رود؛ فارسی را عربی می‌خواند). */
  const AUDIO_DIR = 'shahr-ghesseha/audio/';
  const voice = { a: null, key: '', btn: null };
  function voiceBtn(b, on) {
    if (!b || !b.isConnected) return;
    b.classList.toggle('playing', on); b.setAttribute('aria-pressed', on ? 'true' : 'false');
    const l = b.querySelector('.lbl'); if (l) l.textContent = on ? 'توقف' : 'بخوان';
  }
  function stopVoice() { stopTune(); hushVoice(); }
  function hushVoice() {
    if (voice.a) { voice.a.onended = voice.a.onerror = null; try { voice.a.pause(); } catch { /* */ } }
    voiceBtn(voice.btn, false); voice.key = ''; voice.btn = null;
    document.querySelectorAll('.gh-bub.speaking').forEach((b) => b.classList.remove('speaking'));
  }
  function playClip(key, text, btn, onEnd) {
    if (voice.key === key) { stopVoice(); return false; } // دکمهٔ «توقف»
    stopVoice();
    const a = voice.a || (voice.a = new Audio());
    voice.key = key; voice.btn = btn; voiceBtn(btn, true);
    const done = () => { if (voice.key !== key) return; voiceBtn(btn, false); voice.key = ''; voice.btn = null; document.querySelectorAll('.gh-bub.speaking').forEach((b) => b.classList.remove('speaking')); if (onEnd) onEnd(); };
    const fallback = () => {
      a.onended = a.onerror = null;
      if (voice.key !== key) return;
      voiceBtn(btn, false); voice.key = ''; voice.btn = null;
      document.querySelectorAll('.gh-bub.speaking').forEach((x) => x.classList.remove('speaking'));
      HC()?.say(String(text).slice(0, 160), 'wise');
      if (onEnd) later(onEnd, Math.min(9000, 1600 + String(text).length * 55)); // قصه‌گوی خودکار نایستد
    };
    a.onended = done; a.onerror = fallback;
    a.src = AUDIO_DIR + key + '.mp3';
    try { const pr = a.play(); if (pr && pr.catch) pr.catch((e) => { if (e && e.name === 'NotAllowedError' && voice.key === key) { voiceBtn(btn, false); voice.key = ''; voice.btn = null; } }); } catch { fallback(); }
    return true;
  }
  /* ───────── اجرای واقعی سرودها: ضبط اصلی (سرود ملّی، «ای ایران») با نوار پیشرفت، پرش به بخش‌ها و ذکر منبع ─────────
     آهنگ‌های شعرِ کاملِ کتاب (ai: ساختهٔ هوش مصنوعی) هم همین کارت را دارند، به‌اضافهٔ «متن کامل شعر».
     جدا از صدای قصه پخش می‌شود؛ هنگام پخش، موسیقی پس‌زمینهٔ بازی ساکت می‌شود. */
  const tune = { a: null, card: null, onEnd: null };
  const mmss = (t) => { t = Math.max(0, Math.round(t || 0)); return fa(Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0')); };
  const tuneOf = (k) => (k && D.music && D.music[k]) || null;
  function musicCard(k, cls) {
    const m = tuneOf(k); if (!m) return '';
    return `<div class="gh-music${cls ? ' ' + cls : ''}" data-tune="${esc(k)}">
      <button type="button" class="gh-mplay" aria-pressed="false"><span class="gh-mdisc" aria-hidden="true"><span>${m.icon || '🎵'}</span></span><span class="gh-mico" aria-hidden="true"><svg class="i-play" viewBox="0 0 24 24"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/></svg><svg class="i-pause" viewBox="0 0 24 24"><rect x="6.5" y="5.5" width="4" height="13" rx="1.2" fill="currentColor"/><rect x="13.5" y="5.5" width="4" height="13" rx="1.2" fill="currentColor"/></svg></span><span class="sr-only lbl">پخشِ ${esc(m.title)}</span></button>
      <div class="gh-minfo">
        <p class="gh-mt"><b>🎶 بشنو: ${esc(m.title)}</b> <span class="gh-msub">${esc(m.sub || '')}</span>${m.ai ? ' <span class="gh-mai">ساختهٔ هوش مصنوعی</span>' : ''}</p>
        <div class="gh-mrow"><input type="range" class="gh-mseek" min="0" max="${m.dur}" step="0.5" value="0" aria-label="جای پخشِ ${esc(m.title)}" aria-valuetext="${mmss(0)}" style="--p:0%"><span class="gh-mtime" dir="ltr" aria-hidden="true">${mmss(0)} / ${mmss(m.dur)}</span><span class="gh-meq" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span></div>
        ${m.parts ? `<div class="gh-mparts" role="group" aria-label="پرش به بخش‌های سرود">${m.parts.map((x) => `<button type="button" data-t="${x.t}">${x.t ? '▶ «' + esc(x.label) + '»' : '⏮ ' + esc(x.label)} <small dir="ltr">${mmss(x.t)}</small></button>`).join('')}</div>` : ''}
        <small class="gh-mcredit">${esc(m.credit)}</small>
        ${m.lyrics ? `<details class="gh-lyr"><summary><span aria-hidden="true">📜</span> متنِ کاملِ شعر <small>(${fa(m.lyrics.reduce((n, x) => n + x.lines.length, 0))} بیت)</small></summary><div class="gh-lyr-in">${m.lyrics.map((x) => `<div class="gh-lyr-g">${m.lyrics.length > 1 || x.by ? `<p class="gh-lyr-by">${esc(x.by)}</p>` : ''}${x.lines.map(([a, b]) => `<p class="gh-lyr-b"><span>${esc(a)}</span><span>${esc(b)}</span></p>`).join('')}</div>`).join('')}</div></details>` : ''}
      </div>
      <span class="gh-mnotes" aria-hidden="true"><i>♪</i><i>♫</i><i>♪</i><i>♬</i><i>♩</i></span>
    </div>`;
  }
  function paintTune(card, t) {
    const m = tuneOf(card.getAttribute('data-tune')); if (!m) return;
    const seek = card.querySelector('.gh-mseek'), tm = card.querySelector('.gh-mtime');
    if (seek && !card.classList.contains('dragging')) seek.value = String(t);
    if (seek) { seek.style.setProperty('--p', Math.min(100, (t / m.dur) * 100).toFixed(2) + '%'); seek.setAttribute('aria-valuetext', mmss(t)); }
    if (tm) tm.textContent = mmss(t) + ' / ' + mmss(m.dur);
    const bs = [...card.querySelectorAll('.gh-mparts [data-t]')];
    let cur = -1; bs.forEach((b, i) => { if (t + 0.25 >= Number(b.getAttribute('data-t'))) cur = i; });
    bs.forEach((b, i) => b.classList.toggle('now', i === cur && card.classList.contains('playing')));
  }
  function tuneUi(card, state) {
    if (!card) return;
    card.classList.toggle('playing', state === 'play'); card.classList.toggle('paused', state === 'pause');
    const b = card.querySelector('.gh-mplay'), m = tuneOf(card.getAttribute('data-tune'));
    if (b) { b.setAttribute('aria-pressed', state === 'play' ? 'true' : 'false'); b.querySelector('.lbl').textContent = (state === 'play' ? 'مکثِ ' : 'پخشِ ') + (m ? m.title : ''); }
    paintTune(card, tune.a && tune.card === card ? tune.a.currentTime : Number(card.dataset.at || 0));
  }
  function stopTune() {
    const a = tune.a, card = tune.card;
    if (!a || !card) return;
    a.onended = a.onerror = a.ontimeupdate = null;
    try { card.dataset.at = String(a.currentTime || 0); a.pause(); } catch { /* */ }
    tune.card = null; tune.onEnd = null;
    tuneUi(card, 'stop');
    HC()?.duckMusic?.(false);
  }
  function pauseTune() {
    if (!tune.a || !tune.card) return;
    try { tune.a.pause(); } catch { /* */ }
    tuneUi(tune.card, 'pause'); HC()?.duckMusic?.(false);
  }
  function playTune(card, from, onEnd) {
    const m = tuneOf(card && card.getAttribute('data-tune')); if (!m) return false;
    const same = tune.card === card && tune.a;
    hushVoice();
    if (!same) stopTune();
    const a = tune.a || (tune.a = new Audio());
    if (!same) { a.preload = 'auto'; a.src = AUDIO_DIR + m.src; tune.card = card; tune.onEnd = null; if (from == null && card.dataset.at) from = Number(card.dataset.at); }
    if (onEnd !== undefined) tune.onEnd = onEnd;
    if (from != null) {
      const go = () => { try { a.currentTime = Math.max(0, Math.min(m.dur - 0.5, from)); } catch { /* */ } paintTune(card, a.currentTime); };
      if (a.readyState >= 1) go(); else a.addEventListener('loadedmetadata', go, { once: true });
    }
    a.ontimeupdate = () => { if (tune.card === card) paintTune(card, a.currentTime); };
    a.onended = () => { const cb = tune.onEnd; card.dataset.at = '0'; stopTune(); paintTune(card, 0); if (cb) cb(); };
    a.onerror = () => { stopTune(); HC()?.say('فایل این سرود باز نشد؛ اتصال اینترنت را بررسی کن.', 'wise'); };
    tuneUi(card, 'play'); HC()?.duckMusic?.(true);
    try { const pr = a.play(); if (pr && pr.catch) pr.catch(() => { if (tune.card === card) pauseTune(); }); } catch { pauseTune(); }
    return true;
  }
  function bindTunes(root) {
    root.querySelectorAll('[data-tune]').forEach((card) => {
      const seek = card.querySelector('.gh-mseek');
      card.querySelector('.gh-mplay').onclick = () => { if (tune.card === card && tune.a && !tune.a.paused) pauseTune(); else playTune(card); };
      seek.onpointerdown = () => card.classList.add('dragging');
      seek.onpointerup = seek.onpointercancel = seek.onblur = () => card.classList.remove('dragging');
      seek.oninput = () => {
        const v = Number(seek.value);
        if (tune.card === card && tune.a) { try { tune.a.currentTime = v; } catch { /* */ } } else card.dataset.at = String(v);
        paintTune(card, v);
      };
      card.querySelectorAll('.gh-mparts [data-t]').forEach((b) => (b.onclick = () => playTune(card, Number(b.getAttribute('data-t')))));
    });
  }
  /* چند صدا پشتِ سرِ هم (مثلاً مصراع اوّل و دوم یک بیت، یا همهٔ شعر)؛ لمسِ دوباره همان دکمه، پخش را می‌ایستاند */
  function playSeq(items, btn) {
    if (btn && voice.btn === btn && voice.key) { stopVoice(); return; }
    let i = 0;
    const next = () => { if (i >= items.length) return; const [k, t] = items[i++]; playClip(k, t, btn, i < items.length ? () => later(next, 250) : null); };
    next();
  }
  const readBtn = (id, extra) => `<button type="button" class="btn-soft gh-read${extra || ''}" id="${id}" aria-pressed="false"><span class="gh-wave" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span class="lbl">بخوان</span></button>`;
  /* ───────── صدای سؤال‌ها: سؤال و گزینه‌ها با صدای راوی، توضیحِ پاسخ با صدای حکیم ─────────
     audio/<ایستگاه>-t<سؤال>.mp3 (تلهٔ امتحان) · audio/<ایستگاه>-g<بازی>q<سؤال>.mp3 (کدام رفتار؟/چه کسی گفت؟) · پسوند ‎-w‎ = توضیح.
     اگر کودک یک بار سؤالی را شنیده باشد، توضیحِ جوابِ درست هم خودکار خوانده می‌شود. */
  let listenMode = false;
  const qRow = (qText, id) => `<div class="gh-qrow"><p class="gh-qq">${esc(qText)}</p>${readBtn(id, ' gh-qread')}</div>`;
  function bindQRead(btn, key, text) {
    if (!btn) return;
    btn.onclick = () => { listenMode = true; playClip(key, text, btn); };
  }
  function whyFb(cls, html, key, text, auto) {
    fb(cls, `<span class="gh-whyrow"><span>${html}</span><button type="button" class="gh-whyread" aria-label="شنیدن توضیح" aria-pressed="false"><span class="gh-wave" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span class="lbl sr-only">بخوان</span></button></span>`);
    const b = $('fb') && $('fb').querySelector('.gh-whyread');
    if (!b) return;
    b.onclick = () => playClip(key + '-w', text, b);
    if (auto && listenMode) later(() => { if (b.isConnected && voice.key !== key + '-w') playClip(key + '-w', text, b); }, 650);
  }
  const capWords = (text) => {
    const ws = String(text).split(/\s+/).filter(Boolean), step = Math.min(0.04, 1.3 / Math.max(1, ws.length));
    return `<span class="sr-only">${esc(text)}</span><span aria-hidden="true">${ws.map((w, i) => `<span class="gh-w" style="--d:${(0.12 + i * step).toFixed(3)}s">${esc(w)}</span>`).join(' ')}</span>`;
  };

  /* ───────── خانه ───────── */
  function heroArt() {
    const kids = ['nilo', 'arash'].map(castOf), bul = castOf('bulbul');
    return `<div class="gh-hero-art" aria-hidden="true"><svg viewBox="-24 -14 688 388" preserveAspectRatio="xMidYMid slice"><g data-depth="3">${ART.scene('gate')}</g>
      <g data-depth="10">${kids.map((c, i) => ART.person(c, 150 + i * 340, ART.GY, 1.2, { idx: i, mood: 'happy', wave: i === 1 })).join('')}${ART.person(bul, 560, 200, 0.9, { idx: 2, mood: 'happy' })}
      ${[[250, 210, 0, '📖'], [330, 230, 1.6, '✨'], [390, 200, 3.2, '📜'], [440, 220, 2.4, '⭐']].map(([x, y, d, t]) => `<g transform="translate(${x} ${y})"><text class="gh-rise" style="animation-delay:-${d}s" font-size="22" text-anchor="middle">${t}</text></g>`).join('')}</g></svg><span class="gh-hakim" data-hk-face="happy"></span></div>`;
  }
  function heroParallax() {
    const box = main.querySelector('.gh-hero-art');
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
    const F = window.GhessehaTrip;
    if (!F || !window.HakimTrip) return null;
    try {
      return window.HakimTrip.create(F({
        info: (i) => {
          const s = ST[i], d = profile.done[s.id], L = lessonOf(s);
          return { locked: false, seen: progressOf(s) > 0 || P(s).story > 0, solved: progressOf(s), total: STEPS.length, stars: d ? d.stars : 0, won: !!d, title: s.title, topic: s.place + '، ' + s.badge.icon + ' ' + s.badge.name, pages: 'فصل ' + fa(L.n) + ': ' + L.title + ' — ' + s.lessonLabel + '، ' + s.pages };
        },
        status: (i, S) => (S.won ? 'نشان این ایستگاه در کوله‌پشتی توست!' : fa(S.solved || 0) + ' از ' + fa(S.total) + ' گام این ایستگاه'),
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
    return `<section class="gh-lessons" aria-label="شش فصل کتاب فارسی پنجم">${D.chapters.map((l) => {
      const list = ST.filter((s) => s.ch === l.n), got = list.filter(stopDone).length, first = list.find((s) => !stopDone(s)) || list[0];
      return `<button type="button" class="gh-lesson${got === list.length ? ' full' : ''}" style="--c:${l.color}" data-open="${first.n - 1}">
        <span class="gh-lesson-ic" aria-hidden="true">${l.icon}</span><span class="gh-lesson-tx"><small>فصل ${fa(l.n)}</small><b>${esc(l.title)}</b>
        <span class="gh-lesson-dots" aria-hidden="true">${list.map((s) => `<i class="${stopDone(s) ? 'on' : ''}">${stopDone(s) ? s.badge.icon : ''}</i>`).join('')}</span>
        <span class="sr-only">${fa(got)} از ${fa(list.length)} ایستگاه کامل شده</span></span></button>`;
    }).join('')}</section>`;
  }
  function badgeShelf() {
    return `<section class="card gh-shelf" aria-labelledby="shT"><div class="row"><h3 id="shT" style="margin:0">🏅 قفسهٔ نشان‌ها</h3><span class="spacer"></span><button type="button" class="btn-soft" id="shelfMore">📒 دفترچهٔ مرور و نشان‌ها</button></div>
      <ul class="gh-slots">${ST.map((s) => `<li class="${stopDone(s) ? 'on' : ''}" style="--c:${lessonOf(s).color}" title="${esc(s.badge.name)}"><span aria-hidden="true">${stopDone(s) ? s.badge.icon : fa(s.n)}</span><span class="sr-only">${esc(s.badge.name)}${stopDone(s) ? '' : ' (هنوز گرفته نشده)'}</span></li>`).join('')}</ul></section>`;
  }
  function renderHome() {
    stopAll();
    const ni = nextIdx(), done = doneCount();
    const trip = makeTrip();
    const units = ST.map((s) => ({ title: 'ایستگاه ' + fa(s.n) + ': ' + s.title, solved: stopDone(s) ? 1 : 0, total: 1, locked: false }));
    main.innerHTML = `
      <section class="gh-hero">
        <div class="card gh-hero-copy">
          <p class="eyebrow">فارسی پنجم دبستان — ستایش و ۱۷ درس، به ترتیب کتاب</p>
          <h2>سلام ${esc(profile.name)}! به شهر قصه‌ها خوش آمدی <span class="gh-emo" aria-hidden="true">📖</span></h2>
          <p>با نیلوفر و آرش سوار <b>قالیچهٔ پرنده</b> می‌شویم و در <b>۱۸ ایستگاه</b> و شش محلّهٔ شهر، همهٔ درس‌های کتاب فارسی را زندگی می‌کنیم: از تماشاخانهٔ آفرینش و بیمارستان رازی تا آریوبرزن، سیمرغ، کاجستان و مورِ پروین. در هر ایستگاه <b>قصه</b> را می‌بینی، نکته‌های <b>درک مطلب و دانش زبانی</b> را کشف می‌کنی، <b>بیت می‌سازی و بازی می‌کنی</b>، از <b>تلهٔ امتحان</b> می‌گذری و یک <b>نشان</b> می‌گیری.</p>
          <div class="row"><button type="button" class="btn-primary" id="goNext">${done ? (done === N ? '🎉 مرور شهر قصه‌ها' : '🪄 ادامه: ایستگاه ' + fa(ni + 1)) : '🪄 شروع سفر'}</button><button type="button" class="btn-soft" id="goBook">📒 دفترچهٔ مرور</button></div>
        </div>
        ${heroArt()}
      </section>
      ${lessonsStrip()}
      ${trip ? trip.render() : ''}
      ${badgeShelf()}
      ${trip ? '' : W() ? W().journey(units, { word: 'ایستگاه', nextIdx: ni, done, total: units.length, title: 'مسیر ۱۸ ایستگاه شهر قصه‌ها' }) : ''}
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
    theme: 'ghesseha', after: '#main .hw-steps',
    progress: () => {
      if (!document.querySelector('#main .gh-lhead')) return null;
      const s = ST[L], p = P(s);
      const done = (storyDone(s) ? 1 : 0) + (learnDone(s) ? 1 : 0) + s.games.filter((_, k) => p.games[k]).length + (trapDone(s) ? 1 : 0) + (stopDone(s) ? 1 : 0);
      return { done, total: 4 + s.games.length, key: s.id };
    }
  });
  function stopAll() { timers.forEach(clearTimeout); timers = []; stopVoice(); main.onkeydown = null; }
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
      <div class="gh-lhead no-print" style="--c:${l.color}"><span class="gh-lic" aria-hidden="true">${s.icon}</span><div><p class="eyebrow">ایستگاه ${fa(s.n)} از ${fa(N)} — فصل ${fa(l.n)}: ${esc(l.title)} — ${esc(s.lessonLabel)}</p><h2>${esc(s.title)}</h2></div><span class="gh-place">📍 ${esc(s.place)}<small>📘 ${esc(s.pages)}</small></span></div>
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
    /* راوی: کسی که روی صحنه نیست، متن کتاب (اغلب شعر) را برای ما می‌خواند؛ مصراع‌ها زیر هم */
    if (!p.cast.includes(id)) {
      const parts = String(text).split(/\s+\/\s+/);
      return `<div class="gh-bub nar${cur ? ' cur' : ''}"><span class="gh-ava">${ART.mini([id], D.cast)}</span><div class="gh-bub-in"><b>📖 ${esc(c.name || '')} از کتاب می‌خواند</b>${parts.length > 1 ? `<p class="gh-narv">${parts.map((x) => `<span>${cur ? capWords(x) : esc(x)}</span>`).join('')}</p>` : `<p>${cur ? capWords(text) : esc(text)}</p>`}</div></div>`;
    }
    return `<div class="gh-bub ${side}${cur ? ' cur' : ''}" style="--c:${c.shirt || '#64748b'}"><span class="gh-ava">${ART.mini([id], D.cast)}</span><div class="gh-bub-in"><b>${esc(c.name || '')}</b><p>${cur ? capWords(text) : esc(text)}</p></div></div>`;
  }
  /* حالِ چهره‌ها در هر جمله: mood تصویر، به‌اضافهٔ تغییرهایی که جمله‌های تا این‌جا (عضو سوم say) آورده‌اند */
  const moodAt = (pn, ln) => Object.assign({}, pn.mood || {}, ...pn.say.slice(0, ln + 1).map((x) => x[2] || {}));
  let lastPanel = '';
  function renderStory(s) {
    const p = P(s), n = s.story.length, pn0 = s.story[slide];
    const mood = moodAt(pn0, line);
    const pn = Object.assign({}, pn0, { mood });
    /* همان تصویر و جملهٔ بعدی: شخصیت‌ها دوباره وارد صحنه نشوند؛ فقط چهرهٔ کسی که حالش عوض شده، نرم عوض شود */
    const here = s.id + '-' + slide, still = lastPanel === here && Boolean(main.querySelector('#stArt'));
    lastPanel = here;
    const lastLine = line >= pn.say.length - 1, lastSlide = slide >= n - 1;
    main.innerHTML = head(s) + `<section class="card gh-story" aria-labelledby="stT">
      <h3 id="stT" class="sr-only">قصهٔ ایستگاه</h3>
      <div class="gh-sbar" aria-hidden="true"><i style="width:${(((slide + (line + 1) / pn.say.length) / n) * 100).toFixed(1)}%"></i></div>
      <div class="gh-stage">
        <figure class="gh-slide"><div class="gh-art${still ? ' still' : ''}" id="stArt">${ART.panel(pn, D.cast, 'تصویر ' + fa(slide + 1) + ' قصه')}</div></figure>
        <div class="gh-chat" id="chat" aria-live="polite">${pn.say.slice(0, line + 1).map((_, k) => bubble(pn, k, k === line)).join('')}</div>
      </div>
      ${pn.music ? `<div class="gh-mwrap">${musicCard(pn.music, 'in-story')}</div>` : ''}
      <div class="row gh-slidenav no-print"><button type="button" id="sPrev" ${slide === 0 && line === 0 ? 'disabled' : ''}>→ قبلی</button>
        <div class="gh-dots" role="group" aria-label="تصویرهای قصه">${s.story.map((_, i) => `<button type="button" data-sl="${i}" aria-label="تصویر ${fa(i + 1)}" aria-current="${i === slide}"></button>`).join('')}</div>
        ${readBtn('sRead')}
        <button type="button" id="sAuto" class="btn-soft gh-auto" aria-pressed="${profile.autoRead ? 'true' : 'false'}" title="قصه خودش جمله به جمله خوانده شود و جلو برود"><span aria-hidden="true">${profile.autoRead ? '⏸' : '▶'}</span> قصه‌گوی خودکار</button>
        <button type="button" id="sNext" class="btn-primary">${lastLine && lastSlide ? 'برویم سراغ کشف ←' : lastLine ? 'تصویر بعد ←' : 'ادامهٔ گفت‌وگو ←'}</button></div>
    </section>`;
    bindHead(); bindTunes(main);
    /* کارگردانی هر جمله: گوینده دهان می‌جنباند و با دست به سوی شنونده اشاره می‌کند؛ شنونده‌ها سر و چشم را به سوی او
       برمی‌گردانند و آرام سر تکان می‌دهند؛ دوربین نرم روی گوینده جلو می‌رود. راوی (بیرون از صحنه) = همه رو به ما، دوربین باز. */
    const talk = () => {
      const id = pn.say[line][0];
      const ppl = [...main.querySelectorAll('#stArt .gh-person')];
      /* حالِ تازهٔ این جمله: فقط چهره (و حرکتِ بدن) عوض می‌شود، با یک تکانِ کوچک */
      const now = moodAt(pn0, line);
      ppl.forEach((g) => {
        const pid = g.getAttribute('data-id'), m = now[pid] || 'calm', f = g.querySelector('.gh-face'), c = castOf(pid);
        if (!f || !c || f.classList.contains('gh-m-' + m)) return;
        f.outerHTML = ART.faceFor(c, m);
        const body = g.querySelector('.gh-p');
        if (body) { body.classList.remove('tremble', 'hop', 'stomp'); const mv = ART.moodMove(m); if (mv) body.classList.add(mv); }
        g.classList.remove('mood-in'); void g.getBoundingClientRect(); g.classList.add('mood-in');
      });
      const xOf = (g) => Number(g.getAttribute('data-x')) || 320;
      const sp = ppl.find((g) => g.getAttribute('data-id') === id);
      const others = ppl.filter((g) => g !== sp);
      /* گوینده به کسی نگاه می‌کند که پیش از او حرف زد (اگر روی صحنه است)، وگرنه به نزدیک‌ترین شنونده */
      const prev = pn.say.slice(0, line).reverse().map((x) => others.find((g) => g.getAttribute('data-id') === x[0])).find(Boolean);
      const near = sp && others.slice().sort((a, b) => Math.abs(xOf(a) - xOf(sp)) - Math.abs(xOf(b) - xOf(sp)))[0];
      const target = prev || near;
      ppl.forEach((g) => {
        const me = g === sp;
        const look = sp ? (me ? (target ? Math.sign(xOf(target) - xOf(g)) : 0) : Math.sign(xOf(sp) - xOf(g))) : 0;
        g.classList.toggle('talking', me);
        g.classList.toggle('listening', Boolean(sp) && !me);
        g.classList.toggle('g-r', me && look > 0);
        g.classList.toggle('g-l', me && look < 0);
        g.style.setProperty('--look', String(look));
      });
      const cam = main.querySelector('#stArt .gh-cam');
      if (cam) {
        cam.style.setProperty('--cx', (sp ? xOf(sp) : 320) + 'px');
        cam.classList.toggle('on', Boolean(sp) && ppl.length > 1);
      }
    };
    talk();
    const goSlide = (k, ln) => {
      stopVoice(); slide = Math.max(0, Math.min(n - 1, k)); line = ln || 0;
      if (slide > p.story - 1 && slide < n) { p.story = Math.max(p.story, slide); save(true); }
      renderStory(s); HC()?.paintFaces(main);
    };
    $('sPrev').onclick = () => { stopVoice(); if (line > 0) { line--; renderStory(s); HC()?.paintFaces(main); } else goSlide(slide - 1, s.story[Math.max(0, slide - 1)].say.length - 1); };
    main.querySelectorAll('[data-sl]').forEach((b) => (b.onclick = () => goSlide(Number(b.getAttribute('data-sl')))));
    /* خواندن جملهٔ فعلی با صدای همان شخصیت؛ در حالت خودکار بعد از پایانِ صدا، قصه خودش جلو می‌رود */
    const readLine = () => {
      const sl = slide, ln = line, key = s.id + '-' + sl + '-' + ln;
      const cur = main.querySelector('#chat .gh-bub.cur');
      const started = playClip(key, s.story[sl].say[ln][1], $('sRead'), () => {
        if (!profile.autoRead || S !== 0 || slide !== sl || line !== ln) return;
        const endOfStory = ln >= s.story[sl].say.length - 1 && sl >= n - 1;
        if (!endOfStory) later(() => { if (profile.autoRead && S === 0 && slide === sl && line === ln && $('sNext')) $('sNext').click(); }, 700);
      });
      if (started && cur) cur.classList.add('speaking');
      if (started) startLips(key, s.story[sl].say[ln][0]);
    };
    /* هم‌زمانی دهان گوینده با همین صدا (js/hakim-lips.js + پوشِ بلندیِ shahr-ghesseha/lips.js) */
    function startLips(key, id) {
      const art = $('stArt');
      if (!art || !window.HakimLips) return;
      const L = window.GhLips;
      window.HakimLips.run({
        audio: voice.a, env: L && L.d[key], fps: (L && L.fps) || 20,
        targets: () => [art.querySelector('.gh-person[data-id="' + id + '"]')],
        alive: () => voice.key === key && art.isConnected,
        onEnd: () => art.classList.remove('voiced')
      });
      art.classList.add('voiced'); // بعد از run: اجرای قبلی هنگام بسته شدن این کلاس را برمی‌دارد
    }
    $('sRead').onclick = readLine;
    $('sAuto').onclick = () => {
      profile.autoRead = !profile.autoRead; save(true);
      const b = $('sAuto'); b.setAttribute('aria-pressed', profile.autoRead ? 'true' : 'false'); b.querySelector('span').textContent = profile.autoRead ? '⏸' : '▶';
      if (profile.autoRead) { if (!voice.key && !(tune.card && tune.a && !tune.a.paused)) autoStart(); } else stopVoice();
    };
    /* قصه‌گوی خودکار: اگر این تصویر سرودِ واقعی دارد، اوّل خودِ سرود پخش می‌شود و بعد گفت‌وگو ادامه می‌یابد */
    function autoStart() {
      const card = pn.music && line === 0 && !tuneOf(pn.music)?.ai ? main.querySelector('.gh-story [data-tune]') : null; // آهنگ‌های هوش مصنوعی فقط با لمس
      if (!card) { readLine(); return; }
      const sl = slide;
      playTune(card, 0, () => { if (profile.autoRead && S === 0 && slide === sl && line === 0 && $('sRead')) later(readLine, 600); });
    }
    if (profile.autoRead) later(autoStart, 450);
    $('sNext').onclick = () => {
      if (line < pn.say.length - 1) hushVoice(); else stopVoice(); // سرودِ در حال پخش تا آخر همین تصویر ادامه دارد
      if (line < pn.say.length - 1) {
        line++;
        const chat = $('chat');
        chat.querySelectorAll('.gh-bub.cur').forEach((b) => b.classList.remove('cur'));
        chat.insertAdjacentHTML('beforeend', bubble(pn, line, true));
        HC()?.paintFaces(chat);
        talk(); tone('pop');
        const bar = main.querySelector('.gh-sbar i'); if (bar) bar.style.width = (((slide + (line + 1) / pn.say.length) / n) * 100).toFixed(1) + '%';
        const ll = line >= pn.say.length - 1;
        $('sNext').textContent = ll && lastSlide ? 'برویم سراغ کشف ←' : ll ? 'تصویر بعد ←' : 'ادامهٔ گفت‌وگو ←';
        $('sPrev').disabled = false;
        const last = chat.lastElementChild; if (last && last.scrollIntoView && !reduceMotion()) last.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        if (profile.autoRead) later(readLine, 350);
        return;
      }
      if (!lastSlide) { p.story = Math.max(p.story, slide + 1); save(true); goSlide(slide + 1); return; }
      const first = p.story < n; p.story = n; save();
      if (first) { profile.xp += 5; report(s, 'story', 'قصهٔ ایستگاه ' + fa(s.n), 'خوانده شد', '—', true, 1, true); }
      go(1);
    };
    main.onkeydown = (e) => { if (S !== 0) return; if (e.key === 'ArrowLeft') $('sNext').click(); else if (e.key === 'ArrowRight' && !$('sPrev').disabled) $('sPrev').click(); };
  }

  /* ───────── ۲) کشف: کارت‌های برگشتنی ───────── */
  function renderLearn(s) {
    const p = P(s), lr = s.learn, all = () => p.learn.length >= lr.points.length;
    main.innerHTML = head(s) + `<section class="card gh-learn" aria-labelledby="lnT">
      <div class="row"><h3 id="lnT" style="margin:0">💡 ${esc(lr.title)}</h3><span class="spacer"></span>${readBtn('lnRead')}</div>
      <p class="gh-ask">روی هر کارت بزن تا برگردد و نکتهٔ کتاب را کشف کنی. <span class="gh-count" id="lnCount">${fa(p.learn.length)} از ${fa(lr.points.length)}</span></p>
      <div class="gh-flips">${lr.points.map((pt, i) => `<button type="button" class="gh-flip${p.learn.includes(i) ? ' open' : ''}" data-f="${i}" style="--i:${i}" aria-expanded="${p.learn.includes(i)}">
        <span class="gh-fface front" aria-hidden="${p.learn.includes(i)}"><span class="ic" aria-hidden="true">${pt.icon}</span><b>${esc(pt.t)}</b><small>بزن تا کشف کنی ↺</small></span>
        <span class="gh-fface back"><b>${pt.icon} ${esc(pt.t)}</b><span>${esc(pt.d)}</span></span></button>`).join('')}</div>
      <div class="gh-note${all() ? ' show' : ''}" id="lnNote"><span aria-hidden="true">📌</span><p>${esc(lr.note)}</p></div>
      <div class="row" style="margin-top:14px"><span class="spacer"></span><button type="button" class="btn-gold" id="lnNext" ${all() ? '' : 'hidden'}>برویم بازی کنیم ←</button></div>
    </section>`;
    bindHead();
    $('lnRead').onclick = () => playClip(s.id + '-learn', lr.title + '. ' + lr.points.map((x) => x.t + ': ' + x.d).join(' ') + ' ' + lr.note, $('lnRead'));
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
  const GAME_ICON = { verse: '📜', tf: '✅', fill: '✏️', sort: '🗂️', choose: '💬', order: '🔢', match: '🔗' };
  function renderGames(s) {
    stopTune();
    const p = P(s), g = s.games[GI];
    main.innerHTML = head(s) + `<section class="card gh-game" aria-labelledby="gmT">
      <div class="gh-tabs" role="group" aria-label="بازی‌های این ایستگاه">${s.games.map((x, i) => `<button type="button" data-g="${i}" aria-current="${i === GI}" class="${p.games[i] ? 'done' : ''}">${GAME_ICON[x.type] || '🎮'} ${esc(x.title)}${p.games[i] ? ' ✓' : ''}</button>`).join('')}</div>
      <h3 id="gmT" class="gh-gtitle">${GAME_ICON[g.type] || '🎮'} ${esc(g.title)}</h3>
      <p class="gh-ask">${esc(g.ask)}</p>
      ${g.music ? musicCard(g.music, 'in-game') : ''}
      ${g.about ? `<details class="gh-about"><summary><span class="gh-about-ic" aria-hidden="true">📜</span> ${esc(g.about.title)}</summary><div class="gh-about-in">
        <div class="row" style="justify-content:flex-end">${readBtn('abRead')}</div>
        ${g.about.paras.map((x) => `<p>${esc(x)}</p>`).join('')}
        <p class="gh-about-note">${esc(g.about.note)}</p>
        ${g.about.link ? `<p><a href="${esc(g.about.link.href)}" target="_blank" rel="noopener noreferrer">🔗 ${esc(g.about.link.label)}</a></p>` : ''}
        <small class="gh-mcredit">${esc(g.about.source || '')}</small></div></details>` : ''}
      <div id="gameBody" class="gh-gbody gh-t-${g.type}"></div>
      ${fbHtml()}
      <div class="row" style="margin-top:14px"><span class="spacer"></span><button type="button" class="btn-gold" id="gmNext" hidden></button></div>
    </section>`;
    bindHead(); bindTunes(main);
    if (g.about) $('abRead').onclick = () => playClip(s.id + '-g' + GI + '-about', g.about.paras.join(' '), $('abRead'));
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
      body.insertAdjacentHTML('beforeend', `<div class="gh-done" role="status"><span aria-hidden="true">🎉</span> بازی تمام شد! ${st} <small>${r >= 0.99 ? 'بی‌اشتباه، عالی!' : 'با تمرین بیشتر، دفعهٔ بعد سه ستاره می‌گیری.'}</small></div>`);
      burst(el, ['🎉', '✨', '📖', '⭐'], 18);
      later(() => el.focus({ preventScroll: true }), 50);
    };
    (GAMES[g.type] || (() => { body.textContent = '—'; }))(s, g, body, complete);
  }
  const GAMES = {};

  /* بیت‌ساز: مصراع اوّل داده می‌شود؛ مصراع دوم را با کاشی‌های واژه بساز */
  GAMES.verse = (s, g, body, complete) => {
    let li = 0, wrong = 0, total = 0;
    const words = (t) => String(t).split(/\s+/).filter(Boolean);
    const others = g.lines.flatMap((x) => words(x[1]));
    const show = () => {
      const [m1, m2] = g.lines[li], need = words(m2);
      const bare = (w) => w.replace(/[؟?!،,.:؛«»"]/g, ''), needBare = need.map(bare);
      const extra = shuffle([...new Set(others.filter((w) => !needBare.includes(bare(w))))]).slice(0, need.length > 5 ? 2 : 1);
      let k = 0;
      body.innerHTML = `<div class="gh-verse"><p class="gh-prog">بیت ${fa(li + 1)} از ${fa(g.lines.length)}${g.poet ? ` — <span class="gh-poet">${esc(g.poet)}</span>` : ''}</p>
        <div class="gh-bayt" id="vsBayt"><div class="gh-m m1"><span class="gh-orn" aria-hidden="true">۞</span><p>${esc(m1)}</p></div>
        <div class="gh-m m2" id="vsLine" aria-label="مصراع دوم">${need.map((w, i) => `<span class="gh-vslot" data-vs="${i}" aria-hidden="true">${'ـ'.repeat(Math.min(4, Math.max(2, w.length - 1)))}</span>`).join('')}</div></div>
        <p class="sr-only" id="vsSr" aria-live="polite"></p>
        <div class="gh-chips gh-vchips" role="group" aria-label="واژه‌های مصراع دوم">${shuffle([...need, ...extra].map((t, i) => ({ t, i }))).map((o, j) => `<button type="button" class="gh-chip gh-vchip" style="--i:${j}" data-w="${esc(o.t)}">${esc(o.t)}</button>`).join('')}</div>
        <div class="row gh-vtools"><button type="button" class="btn-soft" id="vsHint">💡 راهنمایی: واژهٔ بعد</button>${readBtn('vsRead')}</div></div>`;
      const sr = $('vsSr');
      const put = (b) => {
        const slot = body.querySelector(`[data-vs="${k}"]`); slot.textContent = need[k]; slot.classList.add('on');
        b.classList.add('gone'); b.disabled = true; play(true, b); tone('pop'); k++;
        sr.textContent = 'تا این‌جا: ' + need.slice(0, k).join(' ');
        if (k >= need.length) {
          total += need.length;
          body.querySelectorAll('.gh-vchip:not(.gone)').forEach((x) => { x.disabled = true; x.classList.add('fade'); });
          $('vsBayt').classList.add('all'); burst($('vsBayt'), ['✨', '📜', '⭐', '🌸'], 16);
          fb('ok', '📜 آفرین! «' + esc(m1) + ' / ' + esc(m2) + '»');
          report(s, 'g' + GI + 'b' + li, m1, need.join(' '), m2, true, 1, true);
          const nx = document.createElement('button'); nx.type = 'button'; nx.className = 'btn-primary gh-qnext';
          nx.textContent = li < g.lines.length - 1 ? 'بیت بعد ←' : 'دیدن نتیجه ←';
          nx.onclick = () => { li++; $('fb').className = 'q-feedback'; if (li < g.lines.length) show(); else {
            stopVoice();
            body.innerHTML = `<div class="gh-poem">${g.lines.map((x) => `<div class="gh-poemrow"><p>${esc(x[0])}</p><p>${esc(x[1])}</p></div>`).join('')}${g.poet ? `<p class="gh-poet">— ${esc(g.poet)}</p>` : ''}<div class="row gh-poemread">${readBtn('vsPoem')}<small>همهٔ شعر را از اوّل تا آخر بشنو</small></div></div>`;
            $('vsPoem').onclick = () => playSeq(g.lines.flatMap((x, k) => [[s.id + '-g' + GI + '-b' + k, x[0]], [s.id + '-g' + GI + '-b' + k + '-2', x[1]]]), $('vsPoem'));
            complete(total / (total + wrong), 'بیت‌ها ساخته شد');
          } };
          const vt = body.querySelector('.gh-vtools'); vt.innerHTML = readBtn('vsAll'); vt.appendChild(nx);
          const bayt = [[s.id + '-g' + GI + '-b' + li, m1], [s.id + '-g' + GI + '-b' + li + '-2', m2]];
          $('vsAll').onclick = () => playSeq(bayt, $('vsAll'));
          if (profile.autoRead || profile.sound) later(() => { if ($('vsAll') && !voice.key) playSeq(bayt, $('vsAll')); }, 500); // جایزه: بیتِ کامل را بشنو
          later(() => nx.focus({ preventScroll: true }), 30);
        }
      };
      body.querySelectorAll('[data-w]').forEach((b) => (b.onclick = () => {
        if (b.getAttribute('data-w') === need[k]) put(b);
        else { wrong++; shake(b); play(false, b); tone('err'); fb('err', '✖ این واژه این‌جا نمی‌نشیند. ' + (k ? 'بعد از «' + esc(need[k - 1]) + '» چه می‌آید؟' : 'مصراع دوم با کدام واژه شروع می‌شود؟') + ' بیت را آهسته بخوان تا وزنش را بشنوی.'); }
      }));
      $('vsHint').onclick = () => { const b = [...body.querySelectorAll('[data-w]')].find((x) => !x.disabled && x.getAttribute('data-w') === need[k]); if (b) { wrong++; b.classList.remove('hint'); void b.offsetWidth; b.classList.add('hint'); } };
      $('vsRead').onclick = () => playClip(s.id + '-g' + GI + '-b' + li, m1, $('vsRead'));
    };
    show();
  };

  /* درست یا نادرست: مُهر بزن */
  GAMES.tf = (s, g, body, complete) => {
    let q = 0, firstOk = 0;
    const show = () => {
      const it = g.items[q]; let tries = 0;
      body.innerHTML = `<div class="gh-tf"><p class="gh-prog">جملهٔ ${fa(q + 1)} از ${fa(g.items.length)}</p>
        <div class="gh-tfcard" id="tfCard"><span class="gh-pin" aria-hidden="true"></span><p>${esc(it.t)}</p><span class="gh-stamp" id="tfStamp" aria-hidden="true"></span></div>
        <div class="gh-tfbtns" role="group" aria-label="درست یا نادرست"><button type="button" class="gh-tfb yes" data-tf="1"><span aria-hidden="true">✔</span> درست</button><button type="button" class="gh-tfb no" data-tf="0"><span aria-hidden="true">✖</span> نادرست</button></div></div>`;
      body.querySelectorAll('[data-tf]').forEach((b) => (b.onclick = () => {
        const v = b.getAttribute('data-tf') === '1'; tries++;
        const st = $('tfStamp'), card = $('tfCard');
        if (v === it.a) {
          if (tries === 1) firstOk++;
          body.querySelectorAll('[data-tf]').forEach((x) => (x.disabled = true)); b.classList.add('ok');
          st.textContent = it.a ? 'درست' : 'نادرست'; st.className = 'gh-stamp on ' + (it.a ? 'yes' : 'no'); card.classList.add('done');
          play(true, b); tone('win'); burst(st, ['✨', '⭐', it.a ? '✔' : '✖'], 10);
          fb('ok', '✔ آفرین! ' + esc(it.why || ''));
          report(s, 'g' + GI + 't' + q, it.t, v ? 'درست' : 'نادرست', it.a ? 'درست' : 'نادرست', tries === 1, tries, true);
          const nx = document.createElement('button'); nx.type = 'button'; nx.className = 'btn-primary gh-qnext';
          nx.textContent = q < g.items.length - 1 ? 'جملهٔ بعد ←' : 'دیدن نتیجه ←';
          nx.onclick = () => { q++; $('fb').className = 'q-feedback'; if (q < g.items.length) show(); else { body.innerHTML = `<ul class="gh-tflist">${g.items.map((x) => `<li class="${x.a ? 'yes' : 'no'}"><b>${x.a ? '✔ درست' : '✖ نادرست'}</b> ${esc(x.t)}</li>`).join('')}</ul>`; complete(firstOk / g.items.length, firstOk + ' از ' + g.items.length + ' در اوّلین تلاش'); } };
          b.parentNode.after(nx); later(() => nx.focus({ preventScroll: true }), 30);
        } else {
          b.disabled = true; b.classList.add('no-x'); shake(card); play(false, b); tone('err');
          fb('err', '✖ دوباره متن درس را به یاد بیاور. ' + (tries > 1 ? esc(it.why || '') : 'جمله را با دقّت کلمه به کلمه بخوان.'));
        }
      }));
    };
    show();
  };

  /* جای خالی: واژهٔ درست را در جمله بنشان
     g.build → «خط به خط کامل کن»: خط‌های کامل‌شده زیر پرسش، به‌ترتیب، کنار هم می‌نشینند و در پایان متن کامل نمایش داده می‌شود. */
  const tightPost = (t) => /^[،.؛:!؟?»)]/.test(String(t || ''));
  const fillLine = (x, a) => (x.pre ? x.pre + ' ' : '') + (a ?? x.a) + (x.post ? (tightPost(x.post) ? '' : ' ') + x.post : '');
  const fillLineHtml = (x) => (x.pre ? esc(x.pre) + ' ' : '') + '<b>' + esc(x.a) + '</b>' + (x.post ? (tightPost(x.post) ? '' : ' ') + esc(x.post) : '');
  GAMES.fill = (s, g, body, complete) => {
    let q = 0, firstOk = 0;
    const B = g.build;
    const builtHtml = (n, cur) => !B ? '' : `<div class="gh-fbuilt" aria-label="${esc(B.title)} — تا این‌جا">
        <p class="gh-fbuilt-h"><span aria-hidden="true">🎼</span> ${esc(B.title)}</p>
        <ol>${g.qs.map((x, k) => k < n ? `<li class="on">${fillLineHtml(x)}</li>` : `<li class="${k === cur ? 'cur' : 'todo'}" aria-hidden="true"><span>${k === cur ? 'این خط…' : ''}</span></li>`).join('')}</ol></div>`;
    const show = () => {
      const it = g.qs[q]; let tries = 0;
      body.innerHTML = `<div class="gh-fill"><p class="gh-prog">${B ? 'خط' : 'جملهٔ'} ${fa(q + 1)} از ${fa(g.qs.length)}</p>
        <p class="gh-fsent" id="flSent">${it.pre ? esc(it.pre) + ' ' : ''}<span class="gh-blank" id="flBlank"><span class="sr-only">جای خالی</span><span aria-hidden="true">؟</span></span>${it.post ? (tightPost(it.post) ? '' : ' ') + esc(it.post) : ''}</p>
        <div class="gh-chips" role="group" aria-label="گزینه‌ها">${shuffle(it.options.map((t) => t)).map((t, j) => `<button type="button" class="gh-chip" style="--i:${j}" data-fo="${esc(t)}">${esc(t)}</button>`).join('')}</div>
        ${builtHtml(q, q)}</div>`;
      body.querySelectorAll('[data-fo]').forEach((b) => (b.onclick = () => {
        const v = b.getAttribute('data-fo'); tries++;
        if (v === it.a) {
          if (tries === 1) firstOk++;
          const bl = $('flBlank'); bl.textContent = it.a; bl.classList.add('on');
          body.querySelectorAll('[data-fo]').forEach((x) => (x.disabled = true)); b.classList.add('ok');
          play(true, b); tone('pop'); burst(bl, ['✨', '⭐'], 8);
          if (B) { const li = body.querySelectorAll('.gh-fbuilt li')[q]; if (li) { li.className = 'on new'; li.removeAttribute('aria-hidden'); li.innerHTML = fillLineHtml(it); } }
          fb('ok', '✔ «' + esc(fillLine(it)) + '»');
          report(s, 'g' + GI + 'f' + q, (it.pre + ' … ' + it.post).trim(), v, it.a, tries === 1, tries, true);
          const nx = document.createElement('button'); nx.type = 'button'; nx.className = 'btn-primary gh-qnext';
          nx.textContent = q < g.qs.length - 1 ? (B ? 'خط بعد ←' : 'جملهٔ بعد ←') : 'دیدن نتیجه ←';
          nx.onclick = () => { q++; $('fb').className = 'q-feedback'; if (q < g.qs.length) show(); else {
            body.innerHTML = B
              ? `<div class="gh-poem gh-fdone"><p class="gh-fbuilt-h"><span aria-hidden="true">🎼</span> ${esc(B.title)}</p>${g.qs.map((x) => `<p class="gh-fdone-l">${fillLineHtml(x)}</p>`).join('')}${B.credit ? `<p class="gh-poet">— ${esc(B.credit)}</p>` : ''}</div>`
              : `<ul class="gh-tflist">${g.qs.map((x) => `<li class="yes">${fillLineHtml(x)}</li>`).join('')}</ul>`;
            complete(firstOk / g.qs.length, firstOk + ' از ' + g.qs.length + ' در اوّلین تلاش'); } };
          b.parentNode.after(nx); later(() => nx.focus({ preventScroll: true }), 30);
        } else { b.classList.add('no'); b.disabled = true; shake(b); play(false, b); tone('err'); fb('err', '✖ این واژه جمله را درست نمی‌کند؛ یکی دیگر را امتحان کن.'); }
      }));
    };
    show();
  };

  GAMES.sort = (s, g, body, complete) => {
    const order = shuffle(g.items.map((_, i) => i));
    let pos = 0, firstOk = 0, missed = false;
    const counts = {};
    g.bins.forEach((b) => (counts[b.id] = 0));
    body.innerHTML = `<div class="gh-sort${g.cards ? ' cards' : ''}">
      <div class="gh-deck"><span class="gh-left" id="soLeft"></span><div class="gh-card" id="soCard" tabindex="-1"></div></div>
      <div class="gh-bins b${g.bins.length}" role="group" aria-label="جعبه‌ها">${g.bins.map((b) => `<button type="button" class="gh-bin" data-b="${esc(b.id)}" style="--c:${b.c}"><span class="ic" aria-hidden="true">${b.icon}</span><b>${esc(b.t)}</b><span class="n" aria-hidden="true">۰</span><span class="stack" aria-hidden="true"></span></button>`).join('')}</div>
      <details class="gh-review" id="soReview" hidden><summary>📋 مرور جعبه‌ها</summary><div>${g.bins.map((b) => `<div class="gh-rbin" style="--c:${b.c}"><b>${b.icon} ${esc(b.t)}</b><ul>${g.items.filter((it) => it.b === b.id).map((it) => `<li>${esc(it.t)}</li>`).join('')}</ul></div>`).join('')}</div></details></div>`;
    const card = $('soCard');
    const show = () => {
      const it = g.items[order[pos]];
      card.className = 'gh-card in';
      card.innerHTML = `${it.who ? `<span class="gh-who">${ART.mini(it.who, D.cast)}</span>` : ''}<p>${esc(it.t)}</p>`;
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
            card.className = 'gh-card empty'; card.innerHTML = '<p>🎉 همهٔ کارت‌ها سر جایشان نشستند!</p>'; $('soLeft').textContent = '';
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

  /* چه کسی گفت؟ / کدام رفتار؟ شخصیت‌ها با جواب تو خوشحال یا دلخور می‌شوند */
  GAMES.choose = (s, g, body, complete) => {
    let q = 0, firstOk = 0, tries = 0;
    const draw = (mood) => {
      const it = g.qs[q], who = (it.who || []).filter(castOf);
      const m = {}; who.forEach((id, i) => (m[id] = mood === 'happy' ? 'happy' : mood === 'sad' && i === who.length - 1 ? 'sad' : 'calm'));
      $('chArt').innerHTML = ART.panel({ scene: s.scene, cast: who, mood: m }, D.cast, it.q);
    };
    const show = () => {
      const it = g.qs[q]; tries = 0;
      body.innerHTML = `<div class="gh-choose"><div class="gh-art gh-chart" id="chArt"></div>
        <div><p class="gh-prog">سؤال ${fa(q + 1)} از ${fa(g.qs.length)}</p>${qRow(it.q, 'chRead')}
        <div class="gh-opts" role="group" aria-label="گزینه‌ها">${shuffle(it.options.map((t, i) => ({ t, i }))).map((o, k) => `<button type="button" class="gh-opt" style="--i:${k}" data-o="${o.i}">${esc(o.t)}</button>`).join('')}</div></div></div>`;
      draw('calm');
      const qk = s.id + '-g' + GI + 'q' + q;
      hushVoice(); bindQRead($('chRead'), qk, it.q);
      body.querySelectorAll('[data-o]').forEach((b) => (b.onclick = () => {
        const i = Number(b.getAttribute('data-o')); tries++;
        if (voice.key === qk) hushVoice();
        if (i === it.a) {
          if (tries === 1) firstOk++;
          b.classList.add('ok'); body.querySelectorAll('[data-o]').forEach((x) => (x.disabled = true));
          draw('happy'); play(true, b); tone('win'); burst(b, ['✨', '📖', '⭐'], 12);
          whyFb('ok', '✔ ' + esc(it.why), qk, it.why, true);
          report(s, 'g' + GI + 'q' + q, it.q, it.options[i], it.options[it.a], tries === 1, tries, true);
          const nx = document.createElement('button'); nx.type = 'button'; nx.className = 'btn-primary gh-qnext';
          nx.textContent = q < g.qs.length - 1 ? 'سؤال بعد ←' : 'دیدن نتیجه ←';
          nx.onclick = () => { hushVoice(); q++; if (q < g.qs.length) { $('fb').className = 'q-feedback'; show(); HC()?.paintFaces(main); } else { body.innerHTML = `<div class="gh-art gh-chart">${ART.panel({ scene: s.scene, cast: [...new Set(g.qs.flatMap((x) => x.who || []))].filter(castOf).slice(0, 3), mood: Object.fromEntries(g.qs.flatMap((x) => x.who || []).map((id) => [id, 'happy'])) }, D.cast, 'همه خوشحال‌اند')}</div>`; complete(firstOk / g.qs.length, firstOk + ' از ' + g.qs.length + ' در اوّلین تلاش'); } };
          b.closest('.gh-opts').after(nx); later(() => nx.focus({ preventScroll: true }), 30);
        } else {
          b.classList.add('no'); b.disabled = true; shake(b); draw('sad'); play(false, b); tone('err');
          fb('err', '✖ نه، این نیست. قصه را به یاد بیاور و یکی دیگر را امتحان کن.');
        }
      }));
    };
    show();
  };

  GAMES.order = (s, g, body, complete) => {
    let k = 0, wrong = 0;
    const n = g.items.length, isLead = !!g.lead;
    body.innerHTML = `<div class="gh-order${isLead ? ' lead' : ''}"><div class="gh-built" id="odBuilt">${isLead ? `<span class="gh-lead">${esc(g.lead)}</span>` : ''}${g.items.map((_, i) => `<span class="gh-oslot" data-os="${i}">${isLead ? '…' : '<i>' + fa(i + 1) + '</i>'}</span>`).join('')}</div>
      <div class="gh-chips" role="group" aria-label="تکه‌ها">${shuffle(g.items.map((t, i) => ({ t, i }))).map((o, j) => `<button type="button" class="gh-chip" style="--i:${j}" data-o="${o.i}">${esc(o.t)}</button>`).join('')}</div></div>`;
    body.querySelectorAll('[data-o]').forEach((b) => (b.onclick = () => {
      const i = Number(b.getAttribute('data-o'));
      if (i === k) {
        const sl = body.querySelector(`[data-os="${k}"]`); sl.classList.add('on'); sl.innerHTML = isLead ? esc(g.items[i]) : `<i>${fa(k + 1)}</i>${esc(g.items[i])}`;
        b.classList.add('gone'); b.disabled = true; play(true, b); tone('pop');
        k++;
        if (k >= n) { $('odBuilt').classList.add('all'); fb('ok', '🌟 ' + (isLead ? esc(g.lead + ' ' + g.items.join(' ')) : 'ترتیب درست است!')); burst($('odBuilt'), ['✨', '⭐', '📖'], 14); complete(n / (n + wrong), g.items.join(' / ')); }
      } else { wrong++; shake(b); play(false, b); tone('err'); fb('err', '✖ این تکه هنوز نوبتش نیست؛ ببین بعد از «' + esc(k ? g.items[k - 1] : (g.lead || 'شروع')) + '» چه می‌آید.'); }
    }));
  };

  /* جفت‌ها: هر واژه با معنی یا نیمهٔ دیگرش */
  GAMES.match = (s, g, body, complete) => {
    const cols = ['#2563eb', '#db2777', '#ea580c', '#16a34a', '#7c3aed'];
    let sel = null, made = 0, wrong = 0;
    body.innerHTML = `<div class="gh-match"><div class="gh-mcol" role="group" aria-label="واژه‌ها">${g.pairs.map((p, i) => `<button type="button" class="gh-mbtn l" data-l="${i}"><span class="ic" aria-hidden="true">${p.li}</span>${esc(p.l)}</button>`).join('')}</div>
      <div class="gh-mmid" aria-hidden="true">⇄</div>
      <div class="gh-mcol" role="group" aria-label="معنی‌ها">${shuffle(g.pairs.map((p, i) => ({ r: p.r, i }))).map((o) => `<button type="button" class="gh-mbtn r" data-r="${o.i}">${esc(o.r)}</button>`).join('')}</div></div>`;
    const pick = (b) => {
      if (b.disabled) return;
      const side = b.hasAttribute('data-l') ? 'l' : 'r';
      if (!sel || sel.side === side) { body.querySelectorAll('.gh-mbtn.sel').forEach((x) => x.classList.remove('sel')); sel = { side, b }; b.classList.add('sel'); tone('tick'); return; }
      const a = sel.b, li = Number((side === 'l' ? b : a).getAttribute('data-l')), ri = Number((side === 'r' ? b : a).getAttribute('data-r'));
      a.classList.remove('sel'); sel = null;
      if (li === ri) {
        const c = cols[made % cols.length]; made++;
        [a, b].forEach((x) => { x.classList.add('ok'); x.disabled = true; x.style.setProperty('--mc', c); x.insertAdjacentHTML('afterbegin', `<span class="mk" aria-hidden="true">${fa(made)}</span>`); });
        play(true, b); tone('pop'); burst(b, ['🔗', '✨'], 8);
        fb('ok', '✔ ' + esc(g.pairs[li].l) + ' ← ' + esc(g.pairs[li].r));
        if (made >= g.pairs.length) complete(g.pairs.length / (g.pairs.length + wrong), 'همه جفت شدند');
      } else { wrong++; shake(a); shake(b); play(false, b); tone('err'); fb('err', '✖ این دو با هم جور نیستند؛ دوباره امتحان کن.'); }
    };
    body.querySelectorAll('.gh-mbtn').forEach((b) => (b.onclick = () => pick(b)));
  };

  /* ───────── ۴) تلهٔ امتحان ───────── */
  function trapArt() {
    return `<svg viewBox="0 0 260 90" aria-hidden="true"><rect y="76" width="260" height="14" rx="4" fill="#d6d3d1"/><g transform="translate(150 76)"><rect x="-50" y="-8" width="100" height="10" rx="3" fill="#b45309" stroke="#78350f" stroke-width="1.6"/><path d="M-40 -8V-14H40V-8" stroke="#94a3b8" stroke-width="2" fill="none"/><g class="gh-bar"><path d="M-40 -9H-40V-44H40V-9" stroke="#64748b" stroke-width="3" fill="none" stroke-linejoin="round"/></g><g class="gh-cheese"><path d="M14 -10L34 -10L34 -24Z" fill="#facc15" stroke="#ca8a04" stroke-width="1.4"/><circle cx="28" cy="-14" r="2" fill="#eab308"/></g></g>
      <g class="gh-mouse"><g transform="translate(40 76)"><ellipse cx="0" cy="-9" rx="16" ry="9" fill="#9ca3af"/><circle cx="14" cy="-14" r="7" fill="#9ca3af"/><circle cx="12" cy="-21" r="4.6" fill="#f9a8d4" stroke="#9ca3af" stroke-width="2"/><circle cx="18" cy="-15" r="1.4" fill="#111827"/><circle cx="21" cy="-12" r="1.6" fill="#f472b6"/><path d="M-16 -8Q-30 -4 -28 -16" stroke="#9ca3af" stroke-width="2.4" fill="none" stroke-linecap="round"/></g></g></svg>`;
  }
  function renderTrap(s) {
    const p = P(s), qs = s.trap;
    let q = 0, firstOk = 0, tries = 0;
    main.innerHTML = head(s) + `<section class="card gh-trap" aria-labelledby="trT">
      <div class="gh-traphead"><div><h3 id="trT" style="margin:0">🪤 تلهٔ امتحان</h3><p class="gh-ask">این سؤال‌ها شبیه سؤال‌های امتحان‌اند و هر کدام یک گزینهٔ «تله» دارند. با دقّت بخوان تا موش زرنگ پنیر را بردارد و در تله نیفتد!</p></div><div class="gh-trapart" id="trArt">${trapArt()}</div></div>
      <div id="trBody"></div>${fbHtml()}
      <div class="row" style="margin-top:14px"><span class="spacer"></span><button type="button" class="btn-gold" id="trNext" hidden></button></div></section>`;
    bindHead();
    const art = $('trArt');
    const show = () => {
      const it = qs[q]; tries = 0;
      art.classList.remove('snap', 'safe');
      $('trBody').innerHTML = `<p class="gh-prog">سؤال ${fa(q + 1)} از ${fa(qs.length)}</p>${qRow(it.q, 'trRead')}
        <div class="gh-opts" role="group" aria-label="گزینه‌ها">${it.options.map((t, i) => `<button type="button" class="gh-opt" style="--i:${i}" data-o="${i}"><span class="gh-optn" aria-hidden="true">${'الف،ب،ج،د'.split('،')[i] || fa(i + 1)}</span> ${esc(t)}</button>`).join('')}</div>`;
      const qk = s.id + '-t' + q;
      hushVoice(); bindQRead($('trRead'), qk, it.q);
      $('trBody').querySelectorAll('[data-o]').forEach((b) => (b.onclick = () => {
        const i = Number(b.getAttribute('data-o')); tries++;
        if (voice.key === qk) hushVoice();
        if (i === it.a) {
          if (tries === 1) firstOk++;
          b.classList.add('ok'); $('trBody').querySelectorAll('[data-o]').forEach((x) => (x.disabled = true));
          art.classList.remove('snap'); void art.offsetWidth; art.classList.add('safe');
          play(true, b); tone('win'); burst(b, ['🧀', '✨', '⭐'], 10);
          whyFb('ok', '🧀 آفرین، از تله گذشتی! ' + esc(it.why), qk, it.why, true);
          report(s, 'trap' + q, it.q, it.options[i], it.options[it.a], tries === 1, tries);
          const nx = $('trNext'); nx.hidden = false;
          if (q < qs.length - 1) { nx.textContent = 'سؤال بعد ←'; nx.onclick = () => { hushVoice(); q++; nx.hidden = true; $('fb').className = 'q-feedback'; show(); }; }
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
          if (tries === 1) fb('err', '🪤 تَق! این گزینه تله بود. دوباره سؤال را بخوان و گزینهٔ دیگری را امتحان کن.');
          else whyFb('err', '🪤 تَق! این گزینه تله بود. ' + esc(it.why), qk, it.why, false);
        }
      }));
    };
    show();
  }

  /* ───────── ۵) نشان ───────── */
  function medal(s, on) {
    const c = lessonOf(s).color;
    return `<div class="gh-medal${on ? ' on' : ''}" style="--c:${c}" aria-hidden="true"><svg viewBox="0 0 120 150"><path d="M38 0L60 50L82 0Z" fill="${c}"/><path d="M30 0L52 54L44 60L18 6Z" fill="${c}" opacity=".75"/><path d="M90 0L68 54L76 60L102 6Z" fill="${c}" opacity=".75"/><circle cx="60" cy="96" r="44" fill="#facc15" stroke="#b45309" stroke-width="4"/><circle cx="60" cy="96" r="34" fill="#fde68a" stroke="#eab308" stroke-width="2" stroke-dasharray="4 4"/></svg><span class="i">${on ? s.badge.icon : '?'}</span><span class="shine"></span></div>`;
  }
  function renderBadge(s) {
    const p = P(s), done = stopDone(s), opening = justDone; justDone = false;
    const missing = [];
    if (!storyDone(s)) missing.push(['قصه', 0]);
    if (!learnDone(s)) missing.push(['کشف', 1]);
    if (!gamesDone(s)) missing.push(['بازی‌ها', 2]);
    if (!trapDone(s)) missing.push(['تلهٔ امتحان', 3]);
    const rows = s.games.map((g, i) => `<li><span>${GAME_ICON[g.type] || '🎮'} ${esc(g.title)}</span><b>${p.games[i] ? '★'.repeat(p.games[i].r >= 0.85 ? 3 : p.games[i].r >= 0.6 ? 2 : 1) : '—'}</b></li>`).join('') + `<li><span>🪤 تلهٔ امتحان</span><b>${p.trap ? '★'.repeat(p.trap.r >= 0.85 ? 3 : p.trap.r >= 0.6 ? 2 : 1) : '—'}</b></li>`;
    main.innerHTML = head(s) + `<section class="gh-badgegrid">
      <div class="card gh-badge" aria-labelledby="bdT"><h3 id="bdT" style="margin-top:0">🏅 ${esc(s.badge.name)}</h3>
        ${medal(s, done && !opening)}
        <p class="gh-bname">${done ? 'این نشان در کوله‌پشتی توست! ' + '★'.repeat(profile.done[s.id].stars) : 'وقتی همهٔ گام‌ها تمام شود، این نشان مال توست.'}</p>
        ${missing.length && !done ? `<p class="muted">گام‌های مانده: ${missing.map(([n, k]) => `<button type="button" class="btn-soft" data-go="${k}">${n}</button>`).join(' ')}</p>` : ''}
        ${done ? '' : `<button type="button" class="btn-gold" id="badgeBtn" ${missing.length ? 'disabled' : ''}>🏅 نشان را بگیر</button>`}
        ${fbHtml()}
        ${done ? `<div class="row" style="margin-top:10px;justify-content:center">${L < N - 1 ? '<button type="button" class="btn-primary" id="toNext">🪄 ایستگاه بعد ←</button>' : ''}<button type="button" id="toMap">🗺️ نقشه</button></div>` : ''}
      </div>
      <div class="card gh-sum" aria-labelledby="smT"><h3 id="smT" style="margin-top:0">📋 کارنامهٔ این ایستگاه</h3><ul class="gh-score">${rows}</ul>
        <div class="gh-note show"><span aria-hidden="true">📌</span><p>${esc(s.learn.note)}</p></div>
        <p class="muted gh-small">می‌توانی هر بازی را دوباره انجام دهی تا ستاره‌هایت بیشتر شود.</p></div></section>`;
    bindHead();
    main.querySelectorAll('[data-go]').forEach((b) => (b.onclick = () => go(Number(b.getAttribute('data-go')))));
    if ($('toNext')) $('toNext').onclick = () => openStop(L + 1);
    if ($('toMap')) $('toMap').onclick = renderHome;
    if ($('badgeBtn')) $('badgeBtn').onclick = () => finishStop(s);
    if (opening) later(() => { const m = main.querySelector('.gh-medal'); if (!m) return; m.classList.add('on'); m.querySelector('.i').textContent = s.badge.icon; later(() => burst(m, [s.badge.icon, '🎉', '✨', '⭐'], 22), 350); }, 160);
  }
  function finishStop(s) {
    const stars = starsOf(s);
    profile.done[s.id] = { stars, date: today() }; profile.xp += 30; save(); tone('gift');
    const total = s.games.length + 1, solved = Math.round(scoreOf(s) * total);
    HC()?.reportStage({ gameId: GAME_ID, name: profile.name, stage: 'ایستگاه ' + fa(s.n) + ': ' + s.title, stageId: s.id, solved, total, stars, guided: 0, xp: profile.xp, durationSec: (Date.now() - stageStartedAt) / 1000, startedAt: stageStartedAt });
    stageStartedAt = Date.now();
    HC()?.stageDone('ایستگاه ' + fa(s.n), stars === 3);
    justDone = true; renderBadge(s); HC()?.paintFaces(main);
    const allDone = ST.every(stopDone), ni = ST.findIndex((x) => !stopDone(x)), lDone = lessonDone(s.ch);
    const w = W();
    if (w) later(() => w.celebrate({ key: GAME_ID + ':' + s.id, word: 'ایستگاه', title: 'ایستگاه ' + fa(s.n) + ': ' + s.title, stars, badge: s.badge.icon + ' ' + s.badge.name.replace(/^نشانِ?\s*/, ''), isFinal: allDone,
      text: allDone ? 'هر هجده ایستگاه شهر قصه‌ها را گشتی و همهٔ درس‌های کتاب فارسی پنجم را با قصه و بازی مرور کردی! حالا گواهی‌نامه‌ات آماده است.' : lDone ? 'فصل ' + fa(s.ch) + ' («' + lessonOf(s).title + '») کامل شد! «' + s.badge.name + '» به کوله‌پشتی‌ات اضافه شد.' : '«' + s.badge.name + '» به کوله‌پشتی‌ات اضافه شد. قالیچهٔ پرنده آمادهٔ ایستگاه بعد است!',
      onNext: ni > -1 ? () => openStop(ni) : null, nextLabel: ni > -1 ? 'ایستگاه بعد ←' : '', onMap: renderHome, onCert: renderCertificate, reviewLabel: 'دیدن نشان' }), 900);
  }

  /* ───────── دفترچهٔ مرور و نشان‌ها ───────── */
  function renderBook() {
    stopAll();
    main.innerHTML = `<div class="row no-print" style="margin-bottom:10px"><button type="button" id="backHome">🗺️ بازگشت به نقشه</button><span class="spacer"></span><button type="button" class="btn-primary" id="printBook">🖨️ چاپ دفترچهٔ مرور</button></div>
      <section class="gh-cover"><span aria-hidden="true">📒</span><h2>دفترچهٔ مرور ${esc(profile.name)}</h2><p>فارسی پنجم دبستان، شهر قصه‌ها — ${fa(doneCount())} نشان از ${fa(N)}، ${fa(totalStars())} ستاره</p></section>
      <section class="card no-print" aria-labelledby="bgT"><h3 id="bgT" style="margin-top:0">🏅 نشان‌های من</h3>
        <div class="gh-badges">${ST.map((s) => `<button type="button" class="${stopDone(s) ? 'on' : ''}" data-open="${s.n - 1}" style="--c:${lessonOf(s).color}"><span class="i" aria-hidden="true">${stopDone(s) ? s.badge.icon : '❔'}</span><b>${esc(s.badge.name)}</b><small>ایستگاه ${fa(s.n)}: ${esc(s.place)}${stopDone(s) ? ' — ' + '★'.repeat(profile.done[s.id].stars) : ''}</small></button>`).join('')}</div></section>
      ${D.chapters.map((l) => `<section class="card gh-bookl" style="--c:${l.color}" aria-labelledby="bl${l.n}"><h3 id="bl${l.n}"><span aria-hidden="true">${l.icon}</span> فصل ${fa(l.n)}: ${esc(l.title)}</h3>
        ${ST.filter((s) => s.ch === l.n).map((s) => `<div class="gh-bookst"><h4>${s.icon} ${esc(s.lessonLabel)}: ${esc(s.title)}</h4><ul>${s.learn.points.map((pt) => `<li><b>${esc(pt.t)}:</b> ${esc(pt.d)}</li>`).join('')}</ul><p class="gh-booknote">📌 ${esc(s.learn.note)}</p>
          <details class="gh-bookq"><summary>🪤 سؤال‌های تله با جواب</summary><ol>${s.trap.map((t) => `<li>${esc(t.q)}<br><b>جواب: ${esc(t.options[t.a])}</b> <small>${esc(t.why)}</small></li>`).join('')}</ol></details></div>`).join('')}</section>`).join('')}`;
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
      world: 'شهر قصه‌ها', program: 'همراه کتاب فارسی پنجم دبستان',
      subtitle: n === N ? 'قصه‌خوانِ شهر قصه‌ها — ستایش و ۱۷ درس فارسی پنجم' : 'پیشرفت در شهر قصه‌ها — فارسی پنجم دبستان',
      name: profile.name, number: 'HK-GH-' + fa(n) + '-' + fa(stars), accent: '#6d28d9', accent2: '#0f766e',
      course: 'سفر تعاملی «شهر قصه‌ها» (فارسی پنجم دبستان، ستایش و درس‌های ۱ تا ۱۷)',
      achievement: n === N ? 'هر هجده ایستگاه شهر قصه‌ها را با قصه، کشف، بیت‌سازی و بازی و گذر از تلهٔ امتحان به پایان رسانده و هر شش فصل کتاب را کامل کرده' : fa(n) + ' ایستگاه از ۱۸ ایستگاه شهر قصه‌ها را به پایان رسانده',
      stats: [{ icon: '🏅', value: fa(n) + ' / ' + fa(N), label: 'نشان' }, { icon: '⭐', value: fa(stars) + ' / ' + fa(N * 3), label: 'ستاره' }, { icon: '📚', value: fa(lessonsDone()) + ' / ۶', label: 'فصل کامل' }, { icon: '🧀', value: fa(ST.filter(trapDone).length), label: 'تلهٔ امتحان' }],
      skillsTitle: 'کارنامهٔ فصل‌ها',
      skills: D.chapters.map((l) => { const list = ST.filter((s) => s.ch === l.n), got = list.filter(stopDone).length; return { title: 'فصل ' + fa(l.n) + ': ' + l.title, sub: fa(got) + ' از ' + fa(list.length) + ' ایستگاه — ' + list.map((s) => (stopDone(s) ? s.badge.name : '…')).join('، '), done: got === list.length }; }),
      quote: n === N ? '«بکوش اندر بهارِ زندگانی / که شد پیرایه‌ی پیری، جوانی» — پروین اعتصامی' : 'هر ایستگاه که تمام کنی، نشانش این‌جا ثبت می‌شود.',
      seal: { label: 'شهر قصه‌ها', sub: n === N ? 'مهر قصه‌خوان' : 'مهر پیشرفت' }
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
  HC()?.mount({ gameId: GAME_ID, music: 'audio/suno/bed-play.mp3', name: profile.name, intro: 'سلام قصه‌خوان! من حکیمم. با قالیچهٔ پرنده به شهر قصه‌ها می‌رویم؛ هر محلّه یک فصل کتاب فارسی است. قصه ببین، کشف کن، بیت بساز و نشان جمع کن!' });
  renderHome();

  window.GhessehaApp = { getState: () => profile, openStop, renderHome, renderBook, renderCertificate, starsOf, progressOf, go: (k) => go(k) };
})();
