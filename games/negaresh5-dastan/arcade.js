/* داستان‌سرا — بازی «حباب‌های املا»: واژه‌های املایی هر فصل کتاب داخل حباب از برکه بالا می‌آیند.
   حباب‌هایی را که واژه‌شان «درست» نوشته شده بترکان؛ حباب‌های غلط‌نویسی (با حرف هم‌صدای اشتباه) را رها کن.
   window.DastanArcade = { open, misspell } */
window.DastanArcade = (function () {
  'use strict';
  const fa = (v) => String(v ?? '').replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const shuffle = (a) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const bare = (w) => w.replace(/[\u064B-\u0652]/g, '');
  // حرف‌های هم‌صدا — همان چیزی که درس‌های املای کتاب رویش تأکید دارند (مثلاً «شکل‌های صدای /ز/ و /س/»)
  const HOMO = { 'ث': ['س', 'ص'], 'ص': ['س', 'ث'], 'س': ['ص', 'ث'], 'ذ': ['ز', 'ظ', 'ض'], 'ض': ['ز', 'ظ', 'ذ'], 'ظ': ['ز', 'ض', 'ذ'], 'ز': ['ذ', 'ض', 'ظ'], 'ط': ['ت'], 'ت': ['ط'], 'ح': ['ه'], 'ق': ['غ'], 'غ': ['ق'] };
  const RARE = 'ثصذضظطحقغع';
  function misspell(word, known) {
    const ch = [...word], opts = [];
    ch.forEach((c, i) => {
      if (HOMO[c]) opts.push({ i, to: HOMO[c], w: RARE.includes(c) ? 3 : 1 });
      if (c === 'ع' && i === 0) opts.push({ i, to: ['ا'], w: 2 });
      if (c === 'ه' && i < ch.length - 1 && i > 0) opts.push({ i, to: ['ح'], w: 1 });
      if (c === 'ا' && i === 0) opts.push({ i, to: ['ع'], w: 1 });
    });
    if (!opts.length) return null;
    const pool = opts.flatMap((o) => Array(o.w).fill(o));
    for (let k = 0; k < 8; k++) {
      const o = pool[Math.floor(Math.random() * pool.length)], c2 = ch.slice();
      c2[o.i] = o.to[Math.floor(Math.random() * o.to.length)];
      const w = c2.join('');
      if (!known.has(bare(w))) return w;
    }
    return null;
  }

  const GAME_SEC = 60;
  function open(o) {
    const words = o.words.slice(), known = new Set(words.map(bare));
    const back = document.createElement('div');
    back.className = 'dsa-back';
    back.innerHTML = `<section class="dsa" role="dialog" aria-modal="true" aria-labelledby="dsaT">
      <header class="dsa-top">
        <h2 id="dsaT">🫧 حباب‌های املا <small>${esc(o.title)}</small></h2>
        <div class="dsa-hud" aria-live="off"><span class="dsa-score">⭐ <b id="dsaScore">۰</b></span><span class="dsa-hearts" id="dsaHearts" aria-label="جان‌ها">❤️❤️❤️</span></div>
        <button type="button" class="dsa-x" id="dsaClose" aria-label="بستن بازی">✕</button>
      </header>
      <div class="dsa-time" aria-hidden="true"><i id="dsaTime"></i></div>
      <div class="dsa-field" id="dsaField">
        <svg class="dsa-pond" viewBox="0 0 400 300" preserveAspectRatio="none" aria-hidden="true">
          <defs><linearGradient id="dsaW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bdeaf7"/><stop offset=".6" stop-color="#5cc0dd"/><stop offset="1" stop-color="#2b8fb3"/></linearGradient></defs>
          <rect width="400" height="300" fill="url(#dsaW)"/>
          <g fill="#fff" opacity=".18"><ellipse cx="80" cy="80" rx="60" ry="5"/><ellipse cx="300" cy="140" rx="70" ry="5"/><ellipse cx="170" cy="220" rx="80" ry="6"/></g>
        </svg>
        <svg class="dsa-reeds" viewBox="0 0 400 80" preserveAspectRatio="none" aria-hidden="true"><path d="M0 80 V40 Q20 30 30 50 Q40 20 55 45 Q70 15 80 48 V80Z M320 80 V50 Q335 20 345 46 Q360 18 372 44 Q388 28 400 40 V80Z" fill="#2f8f4e"/><ellipse cx="200" cy="70" rx="38" ry="9" fill="#3fa65c"/><ellipse cx="130" cy="74" rx="24" ry="6" fill="#4cb86a"/><circle cx="210" cy="64" r="7" fill="#f8bbd0"/></svg>
        <div class="dsa-panel" id="dsaPanel"></div>
      </div>
      <p class="sr" id="dsaLive" role="status"></p>
    </section>`;
    document.body.appendChild(back);
    document.body.classList.add('dsa-open');
    const $ = (id) => back.querySelector('#' + id);
    const field = $('dsaField'), panel = $('dsaPanel');
    const prevFocus = document.activeElement;
    let score = 0, hearts = 3, combo = 0, bestCombo = 0, t0 = 0, elapsed = 0, lastSpawn = 0, raf = 0, running = false, paused = false, lastT = 0;
    let bubbles = [], deck = [], good = 0, bad = 0, missed = 0, wrongs = [];
    const H = () => field.clientHeight, Wd = () => field.clientWidth;
    const hud = () => { $('dsaScore').textContent = fa(score); $('dsaHearts').textContent = '❤️'.repeat(hearts) + '🤍'.repeat(3 - hearts); $('dsaHearts').setAttribute('aria-label', fa(hearts) + ' جان'); };
    const live = (t) => { $('dsaLive').textContent = t; };
    function intro() {
      const w = shuffle(words).find((x) => misspell(x, known)) || words[0], m = misspell(w, known) || w;
      panel.innerHTML = `<div class="dsa-card">
        <div class="dsa-demo" aria-hidden="true"><span class="dsa-bub demo ok"><span>${esc(w)}</span></span><span class="dsa-bub demo no"><span>${esc(m)}</span></span></div>
        <h3>حباب‌های «درست‌نوشته» را بترکان!</h3>
        <p>واژه‌های املایی فصل «${esc(o.title)}» از برکه بالا می‌آیند. بعضی‌ها با حرف هم‌صدای اشتباه نوشته شده‌اند (مثل «${esc(m)}» به‌جای «${esc(w)}»).</p>
        <ul><li>✅ واژهٔ درست را لمس کن: امتیاز و جوهر می‌گیری.</li><li>❌ واژهٔ غلط را لمس نکن: یک جان کم می‌شود.</li><li>⏱️ ${fa(GAME_SEC)} ثانیه وقت داری و ۳ جان.</li></ul>
        ${o.best ? `<p class="dsa-best">🏅 بهترین امتیاز تو: ${fa(o.best)}</p>` : ''}
        <button type="button" class="btn-gold dsa-go" id="dsaGo">▶ شروع بازی</button>
      </div>`;
      panel.hidden = false;
      $('dsaGo').onclick = countdown; $('dsaGo').focus({ preventScroll: true });
    }
    function countdown() {
      let n = 3;
      panel.innerHTML = `<div class="dsa-count" aria-live="assertive">${fa(n)}</div>`;
      o.tone && o.tone('tick');
      const iv = setInterval(() => {
        n--;
        if (n > 0) { panel.firstElementChild.textContent = fa(n); panel.firstElementChild.style.animation = 'none'; void panel.offsetWidth; panel.firstElementChild.style.animation = ''; o.tone && o.tone('tick'); }
        else { clearInterval(iv); panel.hidden = true; panel.innerHTML = ''; start(); }
      }, 650);
    }
    function start() {
      score = 0; hearts = 3; combo = 0; bestCombo = 0; elapsed = 0; good = 0; bad = 0; missed = 0; wrongs = []; bubbles.forEach((b) => b.el.remove()); bubbles = []; deck = [];
      hud(); running = true; paused = false; t0 = performance.now(); lastT = t0; lastSpawn = -1000;
      raf = requestAnimationFrame(loop);
      field.focus({ preventScroll: true });
    }
    function nextWord() {
      if (!deck.length) deck = shuffle(words);
      const w = deck.pop();
      if (Math.random() < 0.45) { const m = misspell(w, known); if (m) return { text: m, right: w, ok: false }; }
      return { text: w, right: w, ok: true };
    }
    const LANES = 4;
    function spawn() {
      const it = nextWord(), el = document.createElement('button');
      el.type = 'button'; el.className = 'dsa-bub'; el.innerHTML = `<span>${esc(it.text)}</span>`;
      el.setAttribute('aria-label', it.text);
      const busy = new Set(bubbles.filter((b) => b.y > H() - 150).map((b) => b.lane));
      const free = Array.from({ length: LANES }, (_, i) => i).filter((i) => !busy.has(i));
      const lane = free.length ? free[Math.floor(Math.random() * free.length)] : Math.floor(Math.random() * LANES);
      const size = Math.max(84, Math.min(118, Wd() / 4.6));
      el.style.width = el.style.height = size + 'px';
      const x = (Wd() - size) * (lane + 0.5) / LANES - 0 + (Math.random() - 0.5) * 16;
      el.style.left = Math.max(4, Math.min(Wd() - size - 4, x)) + 'px';
      el.style.setProperty('--sway', (2.2 + Math.random() * 1.4).toFixed(2) + 's');
      el.style.setProperty('--hue', String(Math.floor(Math.random() * 360)));
      const b = { el, y: H() + 10, lane, size, it, dead: false };
      el.style.transform = `translateY(${b.y}px)`;
      el.addEventListener('pointerdown', (e) => { e.preventDefault(); hit(b); });
      el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); hit(b); } });
      field.appendChild(el); bubbles.push(b);
    }
    function hit(b) {
      if (!running || paused || b.dead) return;
      b.dead = true;
      const r = b.el.getBoundingClientRect();
      if (b.it.ok) {
        combo++; bestCombo = Math.max(bestCombo, combo); good++;
        const pts = 10 + Math.min(10, (combo - 1) * 2); score += pts;
        b.el.classList.add('pop'); live('درست! ' + b.it.text);
        window.DastanFX && DastanFX.float('+' + fa(pts), 'good', b.el);
        if (combo >= 3 && combo % 3 === 0 && window.DastanFX) DastanFX.combo(combo, 'حباب درست پشت سر هم!');
        o.tone && o.tone('tick');
        setTimeout(() => b.el.remove(), 380);
      } else {
        combo = 0; bad++; hearts--; wrongs.push(b.it);
        b.el.classList.add('wrong'); b.el.innerHTML = `<span><s>${esc(b.it.text)}</s><b>${esc(b.it.right)}</b></span>`;
        live('اشتباه! درستش: ' + b.it.right);
        window.DastanFX && DastanFX.shake(field);
        o.tone && o.tone('err');
        setTimeout(() => b.el.remove(), 1100);
      }
      o.onAnswer && o.onAnswer(b.it.ok, b.it.text, b.it.right);
      hud();
      if (hearts <= 0) setTimeout(finish, 450);
      void r;
    }
    function loop(now) {
      if (!running) return;
      const dt = Math.min(0.05, (now - lastT) / 1000); lastT = now;
      if (!paused) {
        elapsed += dt;
        const k = Math.min(1, elapsed / GAME_SEC), speed = H() / (6.2 - 2.6 * k), gap = 1050 - 480 * k;
        if (elapsed * 1000 - lastSpawn > gap) { spawn(); lastSpawn = elapsed * 1000; }
        bubbles.forEach((b) => {
          if (b.dead) return;
          b.y -= speed * dt;
          b.el.style.transform = `translateY(${b.y.toFixed(1)}px)`;
          if (b.y < -b.size) { b.dead = true; b.el.remove(); if (b.it.ok) { missed++; combo = 0; } }
        });
        bubbles = bubbles.filter((b) => !b.dead || b.el.isConnected);
        $('dsaTime').style.width = ((1 - k) * 100).toFixed(1) + '%';
        if (elapsed >= GAME_SEC) { finish(); return; }
      }
      raf = requestAnimationFrame(loop);
    }
    function finish() {
      if (!running) return;
      running = false; cancelAnimationFrame(raf);
      bubbles.forEach((b) => b.el.remove()); bubbles = [];
      const stars = score >= 260 ? 3 : score >= 150 ? 2 : score >= 60 ? 1 : 0;
      const res = { score, stars, good, bad, missed, bestCombo, ink: Math.floor(score / 10), sec: Math.round(elapsed), wrongs };
      const rec = o.onEnd ? o.onEnd(res) : {};
      const uniq = [...new Map(wrongs.map((w) => [w.right, w])).values()];
      panel.hidden = false;
      panel.innerHTML = `<div class="dsa-card end">
        <div class="dsa-stars" aria-label="${fa(stars)} ستاره از ۳">${[0, 1, 2].map((i) => `<span class="${i < stars ? 'on' : ''}" style="--i:${i}">★</span>`).join('')}</div>
        <h3>${hearts <= 0 ? 'جان‌ها تمام شد!' : 'وقت تمام شد!'} امتیاز: ${fa(score)}</h3>
        ${rec && rec.newBest ? '<p class="dsa-new">🎉 رکورد تازه!</p>' : o.best ? `<p class="muted">بهترین امتیاز: ${fa(Math.max(o.best, score))}</p>` : ''}
        <p>✅ ${fa(good)} درست — ❌ ${fa(bad)} اشتباه — 🔥 بیشترین زنجیره: ${fa(bestCombo)}</p>
        <p class="dsa-ink">💧 +${fa(res.ink)} جوهر</p>
        ${uniq.length ? `<div class="dsa-learn"><b>این واژه‌ها را دوباره ببین:</b><ul>${uniq.map((w) => `<li><s>${esc(w.text)}</s> ← <b>${esc(w.right)}</b></li>`).join('')}</ul></div>` : (good ? '<p>👏 هیچ حباب غلطی را نترکاندی؛ چشم املایی تیزی داری!</p>' : '')}
        <div class="dsa-row"><button type="button" class="btn-gold" id="dsaAgain">↻ دوباره</button><button type="button" id="dsaBack">🗺️ بازگشت به نقشه</button></div>
      </div>`;
      o.best = Math.max(o.best || 0, score);
      if (stars && window.DastanFX) setTimeout(() => DastanFX.burst(panel.querySelector('.dsa-stars'), 30), 300);
      $('dsaAgain').onclick = intro; $('dsaBack').onclick = close;
      $('dsaAgain').focus({ preventScroll: true });
    }
    function close() {
      running = false; cancelAnimationFrame(raf);
      document.removeEventListener('keydown', key); document.removeEventListener('visibilitychange', vis);
      back.remove(); document.body.classList.remove('dsa-open');
      prevFocus && prevFocus.focus && prevFocus.focus({ preventScroll: true });
      o.onClose && o.onClose();
    }
    const key = (e) => { if (e.key === 'Escape') { e.preventDefault(); close(); } };
    const vis = () => { if (document.hidden && running) paused = true; else if (!document.hidden) { paused = false; lastT = performance.now(); } };
    document.addEventListener('keydown', key); document.addEventListener('visibilitychange', vis);
    $('dsaClose').onclick = close;
    field.tabIndex = -1;
    intro();
    return { close, state: () => ({ score, hearts, running, bubbles: bubbles.map((b) => ({ text: b.it.text, ok: b.it.ok })) }) };
  }
  return { open, misspell };
})();
