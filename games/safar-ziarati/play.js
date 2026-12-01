/* ═══════════════════════════════════════════════════════════════════════
   سفر زیارتی — بازی‌های حرکتی ایستگاه‌ها (SafarPlay)
   هر ایستگاه یک بازیِ واقعی با سازوکار خودش دارد؛ نکته‌های کتاب «قانونِ بازی» هستند،
   نه متنِ خواندنی:
     ۱ پرواز حج        هواپیما را از طوفان رد کن، در جده فرود بیا، با اتوبوس از بیابان تا کعبه برو
     ۲ قبله‌یاب سریع    عقربهٔ چرخان را درست روی جنوب غربی نگه دار (گاهی شمال بالا نیست!)
     ۳ دعوت پنهانی     دور از نور فانوس دعوت کن، پیشنهاد پول و مقام را نگیر، موریانه را به عهدنامه برسان
     ۴ فرار شبانه       با شتر از دست تعقیب‌کننده‌ها فرار کن، از دروازهٔ درست بگذر، مسجد را بچین
     ۵ سپاه فتح        سپاه را بزرگ کن (مار)، ابوسفیان را ببین، بی‌خونریزی وارد مکه شو، بت‌ها را بشکن
     ۶ پهپاد عماد      دجله و فرات را دنبال کن تا اروندرود، از شهرهای درست عکس بگیر
     ۷ آشپز ۴۰ درجه     مواد هر غذا را بگیر، دماسنج را با آب خنک کن
     ۸ فانوس‌های تاریخ  فانوس‌ها را به ترتیب درست بترکان: زیارت، خلفا، ماجرای صفین
     ۹ موکب اربعین      به زائرانی که پیاده به کربلا می‌روند به‌موقع پذیرایی کن
   صحنه: مختصات منطقی ۱۶۰×۱۰۰؛ کنترل با صفحه‌کلید، لمس/کشیدن و دکمه‌های روی صفحه.
   ═══════════════════════════════════════════════════════════════════════ */
(function (root) {
  'use strict';
  const A = root.SafarArt;
  const D = root.SafarData;
  const fa = A.fa, esc = A.esc;
  const VW = 160, VH = 100;
  const LIVES = 3;
  const reduce = () => Boolean(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const rand = (a, b) => a + Math.random() * (b - a);
  const irand = (a, b) => Math.floor(rand(a, b + 1));
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const shuffle = (arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const svg = (inner, vb = '-50 -50 100 100', cls = '') => `<svg class="sp-svg ${cls}" viewBox="${vb}" aria-hidden="true" focusable="false">${inner}</svg>`;

  /* ───── شکل‌های کوچک بازی ───── */
  const IC_PAUSE = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><rect x="6" y="5" width="4" height="14" rx="1" fill="currentColor"/><rect x="14" y="5" width="4" height="14" rx="1" fill="currentColor"/></svg>';
  const IC_PLAY = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path d="M7 5l12 7-12 7Z" fill="currentColor"/></svg>';
  const IC_SND = (on) => `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><path d="M4 9h4l5-4v14l-5-4H4Z" fill="currentColor"/>${on ? '<path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/>' : '<path d="M16 9l5 6M21 9l-5 6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'}</svg>`;
  const IC_STAR = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path d="M12 2l3 7 7 .6-5.4 4.7 1.7 7.2L12 17.6 5.7 21.5l1.7-7.2L2 9.6 9 9Z" fill="#fde047" stroke="#a16207" stroke-width="1.2"/></svg>';
  const HEART = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 21s-7.5-4.6-9.6-9.4C.9 8.2 3 4.5 6.6 4.5c2.2 0 3.6 1.3 5.4 3.3 1.8-2 3.2-3.3 5.4-3.3 3.6 0 5.7 3.7 4.2 7.1C19.5 16.4 12 21 12 21Z"/></svg>';
  const STAR = '<path d="M0 -40L11 -13 40 -12 17 6 25 35 0 18-25 35-17 6-40-12-11-13Z" fill="#fde047" stroke="#ca8a04" stroke-width="5" stroke-linejoin="round"/>';
  const STORM = '<g><path d="M-38 6a18 18 0 0 1 8-30 24 24 0 0 1 44-6 17 17 0 0 1 24 20 13 13 0 0 1-6 22h-62a14 14 0 0 1-8-6Z" fill="#475569"/><path d="M-30 0a14 14 0 0 1 8-20 20 20 0 0 1 36-4" fill="none" stroke="#64748b" stroke-width="5"/><path d="M-4 14l-10 18h10l-6 16 18-24h-10l6-10Z" fill="#facc15" stroke="#a16207" stroke-width="2"/></g>';
  const ROCK = '<path d="M-36 24l8-26 18-14 22 4 18 16 6 20Z" fill="#a8a29e" stroke="#57534e" stroke-width="4" stroke-linejoin="round"/><path d="M-10 -12l6 14 14 4" fill="none" stroke="#d6d3d1" stroke-width="4"/>';
  const DUNE = '<path d="M-46 22q20-40 46-34t46 34Z" fill="#e8b96a" stroke="#b7791f" stroke-width="3"/><path d="M-20 0q10-10 26-8" fill="none" stroke="#f6d78f" stroke-width="4"/>';
  const BOTTLE = '<rect x="-12" y="-26" width="24" height="50" rx="9" fill="#7dd3fc" stroke="#0369a1" stroke-width="4"/><rect x="-7" y="-36" width="14" height="10" rx="3" fill="#0369a1"/><path d="M-6 -12v26" stroke="#e0f2fe" stroke-width="5" stroke-linecap="round"/>';
  const DROP = '<path d="M0 -34C14 -14 26 0 26 12a26 26 0 0 1-52 0C-26 0-14-14 0-34Z" fill="#38bdf8" stroke="#0369a1" stroke-width="4"/><path d="M-12 8a12 12 0 0 0 10 14" stroke="#e0f2fe" stroke-width="5" fill="none" stroke-linecap="round"/>';
  const TORCH = '<g><path d="M-4 40l4-44 4 44Z" fill="#78350f"/><path d="M0 -40c14 12 12 24 0 32-12-8-14-20 0-32Z" fill="#f97316"/><path d="M0 -28c6 6 6 12 0 16-6-4-6-10 0-16Z" fill="#fde047"/></g>';
  const SCROLL = '<rect x="-30" y="-20" width="60" height="40" rx="4" fill="#fef3c7" stroke="#a16207" stroke-width="4"/><circle cx="-30" cy="0" r="8" fill="#d97706"/><circle cx="30" cy="0" r="8" fill="#d97706"/><path d="M-18 -8h36M-18 2h30M-18 12h22" stroke="#a16207" stroke-width="3"/>';
  const BAG = '<path d="M-24 30q-12-30 10-44l-8-12h44l-8 12q22 14 10 44Z" fill="#facc15" stroke="#a16207" stroke-width="4"/><text y="18" text-anchor="middle" font-size="30" font-weight="900" fill="#a16207">$</text>';
  const CROWN = '<path d="M-34 22l-6-40 20 18 20-30 20 30 20-18-6 40Z" fill="#facc15" stroke="#a16207" stroke-width="4" stroke-linejoin="round"/><circle cy="4" r="6" fill="#dc2626"/>';
  const IDOL = '<g><rect x="-16" y="-10" width="32" height="44" rx="8" fill="#9ca3af" stroke="#4b5563" stroke-width="4"/><circle cy="-22" r="16" fill="#9ca3af" stroke="#4b5563" stroke-width="4"/><circle cx="-6" cy="-24" r="3" fill="#374151"/><circle cx="6" cy="-24" r="3" fill="#374151"/><path d="M-6 -14h12" stroke="#374151" stroke-width="3"/></g>';
  const TERMITE = '<g><ellipse cx="-14" cy="0" rx="14" ry="10" fill="#b45309"/><ellipse cx="8" cy="0" rx="12" ry="9" fill="#d97706"/><circle cx="26" cy="0" r="9" fill="#92400e"/><path d="M-10 8l-8 12M2 8l0 14M12 8l8 12M-10 -8l-8 -12M2 -8v-14M12 -8l8 -12M30 -6l8 -10M30 6l8 10" stroke="#78350f" stroke-width="3" stroke-linecap="round"/><circle cx="29" cy="-3" r="2" fill="#fff"/></g>';
  const DRONE = '<g><rect x="-20" y="-10" width="40" height="20" rx="8" fill="#1e293b"/><circle cx="0" cy="0" r="7" fill="#38bdf8" stroke="#e0f2fe" stroke-width="2"/><path d="M-20 -6l-14 -12M20 -6l14 -12M-20 6l-14 12M20 6l14 12" stroke="#334155" stroke-width="5" stroke-linecap="round"/><g class="sp-rotor" fill="#94a3b8" opacity=".85"><ellipse cx="-36" cy="-20" rx="13" ry="4"/><ellipse cx="36" cy="-20" rx="13" ry="4"/><ellipse cx="-36" cy="20" rx="13" ry="4"/><ellipse cx="36" cy="20" rx="13" ry="4"/></g></g>';
  const POT = '<path d="M-44 -6h88l-8 36q-2 10-14 10h-44q-12 0-14-10Z" fill="#b45309" stroke="#78350f" stroke-width="4"/><rect x="-50" y="-14" width="100" height="10" rx="5" fill="#92400e"/><path d="M-50 -8h-8M50 -8h8" stroke="#78350f" stroke-width="7" stroke-linecap="round"/>';
  const BARREL = '<rect x="-20" y="-28" width="40" height="56" rx="7" fill="#1f2937" stroke="#f59e0b" stroke-width="4"/><path d="M-20 -10h40M-20 10h40" stroke="#f59e0b" stroke-width="4"/><path d="M0 -4c6 6 6 10 0 14-6-4-6-8 0-14Z" fill="#fbbf24"/>';
  const BREAD = '<path d="M-30 10q-6-30 30-30t30 30q0 14-30 14t-30-14Z" fill="#f59e0b" stroke="#92400e" stroke-width="4"/><path d="M-14 -6l6 10M2 -10l6 10M16 -6l6 10" stroke="#fde68a" stroke-width="4" stroke-linecap="round"/>';
  const SHIELD = '<path d="M0 -36l30 10v18c0 22-14 36-30 44-16-8-30-22-30-44v-18Z" fill="#16a34a" stroke="#14532d" stroke-width="4"/><path d="M0 -24v54M-20 0h40" stroke="#bbf7d0" stroke-width="5"/>';
  const BANNER = '<path d="M-4 40V-40" stroke="#78350f" stroke-width="6"/><path d="M-2 -38h40l-10 14 10 14h-40Z" fill="#16a34a" stroke="#14532d" stroke-width="3"/>';
  const LANTERN = (c) => `<g><path d="M-6 -44h12M0 -44v6" stroke="#78350f" stroke-width="4"/><path d="M-22 -36h44l-6 8h-32Z" fill="#92400e"/><rect x="-24" y="-28" width="48" height="52" rx="16" fill="${c}" stroke="#78350f" stroke-width="4"/><rect x="-14" y="-20" width="28" height="36" rx="10" fill="#fff7cc" opacity=".55"/><path d="M-16 24h32l-6 8h-20Z" fill="#92400e"/></g>`;
  const MEDINA_SIGN = (t) => `<g><path d="M-4 40V0M44 40V0" stroke="#78350f" stroke-width="5"/><rect x="-20" y="-28" width="80" height="34" rx="6" fill="#fde68a" stroke="#78350f" stroke-width="4"/><text x="20" y="-5" text-anchor="middle" font-size="16" font-weight="900" fill="#78350f">${t}</text></g>`;
  const P = (c, o = {}) => A.person(0, 0, c, 1, o);
  const camelL = (s = 1) => `<g transform="scale(${-s} ${s})">${A.camel(0, 0, 1)}</g>`;

  /* ───── موتور بازی ───── */
  const GAMES = {};
  function mount(el, stage, hooks = {}) {
    const G = GAMES[stage.id];
    if (!G) { el.innerHTML = '<p class="feedback-box">برای این ایستگاه بازی حرکتی آماده نیست.</p>'; return { destroy() {} }; }
    let raf = 0, last = 0, running = false, paused = false, ended = false, started = false;
    let lives = LIVES, score = 0, correct = 0, time = 0, combo = 0;
    let game = null, timers = [], keyDown = {}, edge = {}, pad = [];
    const pointer = { down: false, x: 80, y: 50, has: false };
    const tapFns = [];
    el.innerHTML = `<section class="sp" data-sp="${esc(stage.id)}" aria-label="بازی حرکتی ${esc(G.title)}">
      <div class="sp-hud">
        <span class="sp-hearts" id="spHearts" role="img" aria-label="جان: ${fa(LIVES)}">${HEART.repeat(LIVES)}</span>
        <span class="sp-phase" id="spPhase">${esc(G.title)}</span>
        <span class="sp-score" aria-live="off">${IC_STAR}<b id="spScore">۰</b></span>
        <button type="button" class="sp-hbtn" id="spPause" aria-label="مکث" disabled>${IC_PAUSE}</button>
        <button type="button" class="sp-hbtn" id="spSound" aria-pressed="${hooks.soundOn?.() ? 'true' : 'false'}" aria-label="صدای بازی">${IC_SND(hooks.soundOn?.())}</button>
      </div>
      <div class="sp-bar" aria-hidden="true"><i id="spBar"></i><span class="sp-bar-from" id="spFrom"></span><span class="sp-bar-to" id="spTo"></span></div>
      <div class="sp-stage" id="spStage" tabindex="0" role="group" aria-label="صحنهٔ بازی؛ با کلیدهای جهت و فاصله یا با لمس بازی کن" aria-describedby="spHowSr">
        <div class="sp-bg" id="spBg"></div>
        <div class="sp-world" id="spWorld"></div>
        <div class="sp-fx" id="spFx" aria-hidden="true"></div>
        <div class="sp-banner" id="spBanner" aria-hidden="true"></div>
        <div class="sp-over" id="spOver"></div>
      </div>
      <div class="sp-pad" id="spPad" role="group" aria-label="دکمه‌های بازی"></div>
      <p class="sp-sr" id="spSr" role="status" aria-live="polite"></p>
      <p class="sp-sr" id="spHowSr">${esc(G.how.map((h) => h[1]).join('؛ '))}</p>
    </section>`;
    const $ = (id) => el.querySelector('#' + id);
    const stageEl = $('spStage'), world = $('spWorld'), fx = $('spFx'), bg = $('spBg');
    const sound = (k) => { try { hooks.sound?.(k); } catch { /* اختیاری */ } };
    const sr = (t) => { $('spSr').textContent = t; };

    function fit() { const w = stageEl.clientWidth || 800; stageEl.style.fontSize = (w / VW) + 'px'; }
    fit();
    const ro = root.ResizeObserver ? new root.ResizeObserver(fit) : null;
    ro?.observe(stageEl);

    /* اسپرایت‌ها: مرکز در (x,y)، اندازه با واحد منطقی */
    const sprites = new Set();
    function place(s) {
      s.el.style.left = (s.x / VW * 100) + '%';
      s.el.style.top = (s.y / VH * 100) + '%';
      const t = `translate(-50%,-50%)${s.rot ? ` rotate(${s.rot}deg)` : ''}${s.sc && s.sc !== 1 ? ` scale(${s.sc})` : ''}`;
      if (t !== s._t) { s.el.style.transform = t; s._t = t; }
    }
    function add(inner, o = {}) {
      const node = document.createElement('div');
      node.className = 'sp-spr ' + (o.cls || '');
      node.innerHTML = inner;
      const s = { el: node, x: o.x ?? 80, y: o.y ?? 50, w: o.w ?? 10, h: o.h ?? o.w ?? 10, rot: o.rot || 0, sc: 1, alive: true };
      s.r = o.r ?? Math.min(s.w, s.h) * 0.4;
      Object.assign(s, o.data || {});
      node.style.width = (s.w / VW * 100) + '%';
      node.style.height = (s.h / VH * 100) + '%';
      (o.layer || world).appendChild(node);
      place(s);
      s.set = (x, y) => { s.x = x; s.y = y; place(s); return s; };
      s.upd = () => place(s);
      s.remove = () => { if (!s.alive) return; s.alive = false; sprites.delete(s); node.remove(); };
      s.pop = (cls = 'is-pop') => { node.classList.remove(cls); void node.offsetWidth; node.classList.add(cls); };
      sprites.add(s);
      return s;
    }
    function popup(x, y, text, cls = '') {
      const n = document.createElement('span');
      n.className = 'sp-pop ' + cls;
      n.textContent = text;
      n.style.left = (x / VW * 100) + '%'; n.style.top = (y / VH * 100) + '%';
      fx.appendChild(n);
      root.setTimeout(() => n.remove(), 900);
    }
    let bannerT = 0;
    function banner(html, ms = 2200, cls = '') {
      const b = $('spBanner');
      b.className = 'sp-banner is-on ' + cls;
      b.innerHTML = html;
      sr(b.textContent);
      bannerT = ms / 1000;
    }
    function paintHud() {
      $('spHearts').innerHTML = Array.from({ length: LIVES }, (_, i) => `<span class="${i < lives ? 'on' : 'off'}">${HEART}</span>`).join('');
      $('spHearts').setAttribute('aria-label', `جان: ${fa(lives)} از ${fa(LIVES)}`);
      $('spScore').textContent = fa(score);
    }
    function setPad(btns) {
      pad = btns || [];
      $('spPad').innerHTML = pad.map((b, i) => `<button type="button" class="sp-pbtn ${b.cls || ''}" data-pk="${esc(b.key)}" data-pi="${i}" aria-label="${esc(b.aria || b.label)}">${b.label}</button>`).join('');
      $('spPad').querySelectorAll('[data-pk]').forEach((btn) => {
        const k = btn.dataset.pk;
        const down = (e) => { e.preventDefault(); if (!keyDown[k]) edge[k] = true; keyDown[k] = true; btn.classList.add('is-down'); };
        const up = () => { keyDown[k] = false; btn.classList.remove('is-down'); };
        btn.addEventListener('pointerdown', down);
        btn.addEventListener('pointerup', up); btn.addEventListener('pointerleave', up); btn.addEventListener('pointercancel', up);
        btn.addEventListener('click', (e) => { if (e.detail === 0) { edge[k] = true; } });
      });
    }
    const KEYMAP = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down', ' ': 'act', Enter: 'act', a: 'left', d: 'right', w: 'up', s: 'down', 1: 'k1', 2: 'k2', 3: 'k3', 4: 'k4', 5: 'k5', 6: 'k6' };
    function onKey(e) {
      if (!running || paused || ended) return;
      if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
      const k = KEYMAP[e.key] || KEYMAP[e.key?.toLowerCase?.()];
      if (!k) { if (e.key === 'p' || e.key === 'Escape') togglePause(); return; }
      if (!el.contains(document.activeElement) && document.activeElement !== document.body) return;
      e.preventDefault();
      if (e.type === 'keydown') { if (!keyDown[k]) edge[k] = true; keyDown[k] = true; } else keyDown[k] = false;
    }
    document.addEventListener('keydown', onKey);
    document.addEventListener('keyup', onKey);
    const toLogic = (e) => { const r = stageEl.getBoundingClientRect(); return { x: (e.clientX - r.left) / (r.width || 1) * VW, y: (e.clientY - r.top) / (r.height || 1) * VH }; };
    let swipe = null;
    stageEl.addEventListener('pointerdown', (e) => {
      if (!running || paused || ended || e.target.closest('.sp-over')) return;
      const p = toLogic(e);
      pointer.down = true; pointer.has = true; pointer.x = p.x; pointer.y = p.y;
      swipe = { x: p.x, y: p.y, t: time };
      stageEl.focus({ preventScroll: true });
      tapFns.forEach((fn) => fn(p.x, p.y, e.target));
    });
    stageEl.addEventListener('pointermove', (e) => { if (!pointer.down) return; const p = toLogic(e); pointer.x = p.x; pointer.y = p.y; });
    const endPtr = (e) => {
      if (pointer.down && swipe && e.clientX != null) {
        const p = toLogic(e), dx = p.x - swipe.x, dy = p.y - swipe.y;
        if (Math.hypot(dx, dy) > 9 && time - swipe.t < 0.6) edge[Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'sright' : 'sleft') : (dy > 0 ? 'sdown' : 'sup')] = true;
      }
      pointer.down = false; swipe = null;
    };
    stageEl.addEventListener('pointerup', endPtr);
    stageEl.addEventListener('pointercancel', endPtr);
    stageEl.addEventListener('pointerleave', () => { pointer.down = false; });

    const ctx = {
      VW, VH, rand, irand, pick, shuffle, clamp, dist, svg, stage, A, D, fa, esc,
      world, bg, add, popup, banner, sound, sr,
      get time() { return time; },
      get lives() { return lives; },
      keys: keyDown,
      pressed(k) { if (edge[k]) { edge[k] = false; return true; } return false; },
      pointer,
      onTap(fn) { tapFns.push(fn); },
      setPad,
      setBg(html, cls = '') { bg.className = 'sp-bg ' + cls; bg.innerHTML = html; },
      clearWorld() { sprites.forEach((s) => s.remove()); world.innerHTML = ''; },
      score(n, x, y, label) {
        combo++;
        const bonus = combo >= 5 ? 2 : 1;
        score += n * bonus;
        if (x != null) popup(x, y, label || ('+' + fa(n * bonus)), bonus > 1 ? 'is-combo' : '');
        sound(combo > 0 && combo % 5 === 0 ? 'combo' : 'coin');
        paintHud();
        hooks.onAnswer?.(true);
      },
      goal(n = 1) { correct += n; try { root.HakimPlay?.answer?.(true, stageEl); } catch { /* اختیاری */ } },
      hurt(x, y, msg) {
        if (ended) return;
        combo = 0;
        lives--;
        paintHud();
        sound(lives > 0 ? 'err' : 'lose');
        hooks.onAnswer?.(false);
        $('spHearts').classList.remove('is-hit'); void $('spHearts').offsetWidth; $('spHearts').classList.add('is-hit');
        if (!reduce()) { stageEl.classList.remove('is-shake'); void stageEl.offsetWidth; stageEl.classList.add('is-shake'); }
        if (x != null) popup(x, y, '−۱ ♥', 'is-bad');
        if (msg) banner(msg, 2600, 'is-bad');
        if (lives <= 0) finish(false);
      },
      miss(x, y, msg) {
        combo = 0;
        sound('err');
        hooks.onAnswer?.(false);
        if (x != null) popup(x, y, '✗', 'is-bad');
        if (msg) banner(msg, 2400, 'is-bad');
      },
      progress(f, from, to) {
        $('spBar').style.width = (clamp(f, 0, 1) * 100).toFixed(1) + '%';
        if (from != null) $('spFrom').textContent = from;
        if (to != null) $('spTo').textContent = to;
      },
      phase(label) { $('spPhase').textContent = label; sr(label); },
      after(sec, fn) { timers.push({ t: time + sec, fn }); },
      win() { finish(true); },
      lose() { finish(false); },
      flash(cls) { stageEl.classList.remove(cls); void stageEl.offsetWidth; stageEl.classList.add(cls); }
    };

    function overlay(html) { const o = $('spOver'); o.innerHTML = html; o.classList.toggle('is-on', Boolean(html)); stageEl.classList.toggle('has-card', Boolean(html)); }
    function intro() {
      overlay(`<div class="sp-card sp-intro">
        <div class="sp-card-ic" aria-hidden="true">${A.icon(stage.id)}</div>
        <h3>${esc(G.title)}</h3>
        <p class="sp-hook">${G.hook}</p>
        <ul class="sp-how">${G.how.map(([k, t]) => `<li><b>${k}</b><span>${esc(t)}</span></li>`).join('')}</ul>
        <p class="sp-life">${HEART}${HEART}${HEART}<span>۳ جان داری؛ هر جانِ سالم در پایان = یک ستاره</span></p>
        <button type="button" class="btn-primary sp-go" id="spStart">▶ شروع بازی</button>
      </div>`);
      $('spStart').onclick = start;
    }
    function start() {
      if (started) return;
      started = true; running = true; ended = false;
      lives = LIVES; score = 0; correct = 0; time = 0; combo = 0; timers = []; keyDown = ctx.keys; edge = {};
      overlay('');
      $('spPad').hidden = false;
      $('spPause').disabled = false;
      paintHud();
      sound('step');
      root.HakimPlay?.track?.({ theme: 'safar' });
      game = G.start(ctx) || {};
      stageEl.focus({ preventScroll: true });
      last = 0;
      if (!hooks.manual) raf = root.requestAnimationFrame(loop);
    }
    function step(dt) {
      if (!running || paused || ended) return;
      time += dt;
      if (bannerT > 0) { bannerT -= dt; if (bannerT <= 0) $('spBanner').classList.remove('is-on'); }
      for (let i = timers.length - 1; i >= 0; i--) if (time >= timers[i].t) { const t = timers.splice(i, 1)[0]; t.fn(); if (ended) return; }
      game.update?.(dt);
      edge = {}; /* فشارهای مصرف‌نشده صف نمی‌شوند (مثلاً وقتی بین دو دور منتظریم) */
    }
    function loop(ts) {
      if (!running) return;
      const dt = last ? Math.min(0.05, (ts - last) / 1000) : 0.016;
      last = ts;
      step(dt);
      if (running) raf = root.requestAnimationFrame(loop);
    }
    function togglePause() {
      if (!running || ended) return;
      paused = !paused;
      $('spPause').innerHTML = paused ? IC_PLAY : IC_PAUSE;
      $('spPause').setAttribute('aria-label', paused ? 'ادامه' : 'مکث');
      if (paused) {
        overlay(`<div class="sp-card sp-pausecard"><h3>⏸ مکث</h3><p>هر وقت آماده بودی ادامه بده.</p><button type="button" class="btn-primary" id="spResume">▶ ادامه</button></div>`);
        $('spResume').onclick = togglePause; $('spResume').focus();
      } else { overlay(''); last = 0; stageEl.focus({ preventScroll: true }); }
    }
    $('spPause').onclick = togglePause;
    $('spSound').onclick = () => { const on = hooks.toggleSound?.(); $('spSound').setAttribute('aria-pressed', on ? 'true' : 'false'); $('spSound').innerHTML = IC_SND(on); };
    const onVis = () => { if (document.hidden && running && !paused && !ended) togglePause(); };
    document.addEventListener('visibilitychange', onVis);

    function finish(won) {
      if (ended) return;
      ended = true; running = false;
      root.cancelAnimationFrame?.(raf);
      $('spPause').disabled = true;
      $('spPad').hidden = true;
      const stars = won ? Math.max(1, lives) : 0;
      const total = G.goals;
      const result = { won, stars, score, correct: won ? Math.max(correct, total) : Math.min(correct, total), total };
      sound(won ? 'fanfare' : 'lose');
      const best = Math.max(hooks.best || 0, score);
      const extra = hooks.extra ? hooks.extra(won) : [];
      root.setTimeout(() => {
        overlay(`<div class="sp-card sp-end ${won ? 'is-win' : 'is-lose'}">
          <div class="sp-chest ${won ? 'is-open' : ''}" aria-hidden="true">${svg('<rect x="-40" y="-6" width="80" height="44" rx="6" fill="#b45309" stroke="#78350f" stroke-width="4"/><path class="sp-lid" d="M-42 -6q0-30 42-30t42 30Z" fill="#d97706" stroke="#78350f" stroke-width="4"/><rect x="-8" y="-12" width="16" height="18" rx="3" fill="#fde047" stroke="#a16207" stroke-width="3"/><g class="sp-glow"><circle r="30" cy="-26" fill="#fde68a" opacity=".55"/></g>')}</div>
          <h3>${won ? esc(G.winTitle || 'رسیدی! آفرین 🎉') : 'این بار نشد!'}</h3>
          <p class="sp-stars" aria-label="${fa(stars)} ستاره">${[0, 1, 2].map((i) => `<span class="${i < stars ? 'on' : ''}">★</span>`).join('')}</p>
          <p class="sp-final">امتیاز: <b>${fa(score)}</b> · بهترین: <b>${fa(best)}</b></p>
          <div class="sp-souvenir"><b>🎒 سوغاتی این سفر</b><ul>${G.facts.map((f) => `<li>${esc(f)}</li>`).join('')}</ul></div>
          <div class="sp-end-btns"><button type="button" class="btn-primary" id="spAgain">↻ دوباره بازی کن</button>${extra.map((x, i) => `<button type="button" class="btn-soft" data-ex="${i}">${esc(x.label)}</button>`).join('')}</div>
        </div>`);
        $('spAgain').onclick = () => { cleanupGame(); started = false; ctx.clearWorld(); ctx.setBg(''); setPad([]); ctx.progress(0, '', ''); intro(); $('spStart')?.focus(); };
        el.querySelectorAll('[data-ex]').forEach((b) => (b.onclick = () => extra[Number(b.dataset.ex)].fn()));
        $('spAgain').focus({ preventScroll: true });
      }, won ? 700 : 500);
      hooks.onFinish?.(result);
    }
    function cleanupGame() { try { game?.destroy?.(); } catch { /* */ } game = null; timers = []; tapFns.length = 0; }

    intro();
    return {
      start,
      step(ms = 16) { for (let t = 0; t < ms; t += 16) step(0.016); },
      get state() { return { lives, score, correct, time, ended, running, game }; },
      press(k) { edge[k] = true; },
      hold(k, v) { keyDown[k] = v; },
      tap(x, y) { tapFns.forEach((fn) => fn(x, y, stageEl)); },
      finish,
      _ctx: ctx,
      get sprites() { return [...sprites].filter((x) => x.alive); },
      destroy() {
        running = false; ended = true;
        root.cancelAnimationFrame?.(raf);
        cleanupGame();
        ro?.disconnect();
        document.removeEventListener('keydown', onKey);
        document.removeEventListener('keyup', onKey);
        document.removeEventListener('visibilitychange', onVis);
      }
    };
  }

  /* ───── کمک‌های مشترک ───── */
  /* نوار پس‌زمینهٔ متحرک (پارالاکس) */
  function parallax(ctx, layers) {
    const els = layers.map((L) => { const n = document.createElement('div'); n.className = 'sp-par ' + (L.cls || ''); n.innerHTML = L.html + L.html; ctx.bg.appendChild(n); return { n, speed: L.speed, off: 0 }; });
    return { update(dt, mult = 1) { els.forEach((e) => { e.off = (e.off + e.speed * dt * mult) % 50; e.n.style.transform = `translateX(${e.off.toFixed(2)}%)`; }); } };
  }
  /* بازی‌های «لاین»: سه خط و حرکت بالا/پایین */
  function lanes(ctx, ys, start = 1) {
    let lane = start;
    return {
      get lane() { return lane; },
      get y() { return ys[lane]; },
      read() {
        if (ctx.pressed('up') || ctx.pressed('sup')) lane = Math.max(0, lane - 1);
        if (ctx.pressed('down') || ctx.pressed('sdown')) lane = Math.min(ys.length - 1, lane + 1);
        if (ctx.pointer.down && ctx.pointer.has) {
          let best = 0; ys.forEach((y, i) => { if (Math.abs(ctx.pointer.y - y) < Math.abs(ctx.pointer.y - ys[best])) best = i; });
          lane = best;
        }
        return lane;
      },
      set(i) { lane = i; }
    };
  }
  const label = (t, cls = '') => `<span class="sp-lab ${cls}">${esc(t)}</span>`;
  const UPDOWN = [{ key: 'up', label: '▲', aria: 'بالا' }, { key: 'down', label: '▼', aria: 'پایین' }];
  const LEFTRIGHT = [{ key: 'right', label: '▶', aria: 'راست' }, { key: 'left', label: '◀', aria: 'چپ' }];

  /* ═════════ ۱) پرواز حج ═════════ */
  GAMES.hajj = {
    title: 'پرواز حج',
    hook: 'خلبان کوچولو! زائرها را از ایران سالم به <b>فرودگاه جده</b> برسان، بعد با اتوبوس از دل بیابان تا <b>مسجدالحرام</b> ببر.',
    how: [['▲ ▼', 'هواپیما یا اتوبوس را بالا و پایین ببر (یا روی صفحه بکش)'], ['جمع کن', 'ستاره و بطری آب جمع کن'], ['نخور!', 'به ابر طوفانی و تپهٔ شن نخور']],
    goals: 3,
    winTitle: 'زیارت قبول! به کعبه رسیدی 🕋',
    facts: ['زائران ایرانی در فرودگاه جده فرود می‌آیند و از میان بیابان به مکه می‌روند.', 'عربستان شبه‌جزیره است: سه طرفش آب و یک طرفش خشکی.', 'طواف یعنی چرخیدن به دور خانهٔ کعبه در مسجدالحرام.'],
    start(ctx) {
      const { add, banner } = ctx;
      let phase = 0, dist = 0, spawn = 0, objs = [], said = {};
      const FLY = 34, DRIVE = 26;
      ctx.setPad(UPDOWN);
      const sky = () => ctx.setBg(`<div class="sp-sky sp-sky-day"></div><div class="sp-sun"></div>`, 'is-day');
      const CLOUD = (x, y, s) => `<svg viewBox="0 0 100 50" style="position:absolute;left:${x}%;top:${y}%;width:${s}%" aria-hidden="true"><path d="M14 44a13 13 0 0 1 4-25 18 18 0 0 1 33-7 14 14 0 0 1 24 6 12 12 0 0 1 11 26Z" fill="#fff" opacity=".92"/></svg>`;
      sky();
      const par = parallax(ctx, [{ cls: 'sp-clouds', html: `<i style="position:relative">${CLOUD(8, 10, 22)}${CLOUD(52, 48, 16)}${CLOUD(78, 4, 18)}</i>`, speed: 3 }, { cls: 'sp-ground sp-ground-iran', html: '<i></i>', speed: 9 }]);
      const ground = ctx.bg.querySelector('.sp-ground');
      const plane = add(svg(A.plane(0, 0, 1.6, 0), '-45 -35 90 70'), { x: 128, y: 40, w: 26, h: 20, cls: 'sp-flip sp-player', r: 6 });
      let py = 40;
      ctx.phase('مرحلهٔ ۱ از ۳: پرواز از ایران تا جده');
      ctx.progress(0, 'تهران', 'جده');
      banner('✈ پرواز به سوی عربستان! ابرهای طوفانی را رد کن', 2400);
      let bus = null, busLane = null, tawaf = null;
      function spawnFly() {
        const bad = Math.random() < 0.55;
        objs.push(add(svg(bad ? STORM : STAR), { x: -8, y: rand(14, 70), w: bad ? 17 : 9, cls: bad ? 'sp-bad' : 'sp-good', data: { bad, vx: 38 }, r: bad ? 5.5 : 4.5 }));
      }
      function spawnDrive() {
        const bad = Math.random() < 0.6;
        const y = [58, 75, 91][irand(0, 2)];
        objs.push(add(svg(bad ? (Math.random() < 0.5 ? DUNE : ROCK) : BOTTLE), { x: -8, y, w: bad ? 17 : 8, h: bad ? 13 : 11, cls: bad ? 'sp-bad' : 'sp-good', data: { bad, vx: 48, lane: y }, r: 5 }));
      }
      function toDrive() {
        phase = 1; dist = 0; ctx.goal();
        objs.forEach((o) => o.remove()); objs = [];
        plane.remove();
        ground.className = 'sp-par sp-ground sp-ground-desert';
        ctx.bg.insertAdjacentHTML('beforeend', '<div class="sp-road"><i></i></div>');
        busLane = lanes(ctx, [58, 75, 91], 1);
        bus = add(svg(A.bus(0, 0, 1.4), '-46 -30 92 50'), { x: 128, y: 75, w: 24, h: 13, cls: 'sp-flip sp-player', r: 5 });
        ctx.phase('مرحلهٔ ۲ از ۳: با اتوبوس از جده تا مکه');
        ctx.progress(0, 'جده', 'مکه');
        banner('🛬 فرود در <b>جده</b>! زائران ایرانی این‌جا پیاده می‌شوند. حالا با اتوبوس تا مکه؛ همه‌اش بیابان است!', 3400);
      }
      function toTawaf() {
        phase = 2; ctx.goal();
        objs.forEach((o) => o.remove()); objs = [];
        bus.remove();
        ctx.setBg('<div class="sp-haram"></div>', 'is-haram');
        ctx.setPad([{ key: 'act', label: '👣 قدم', aria: 'یک قدم دور کعبه', cls: 'is-wide' }]);
        add(svg(A.kaaba(0, 0, 1), '-60 -60 120 120'), { x: 80, y: 52, w: 26, h: 26, cls: 'sp-kaaba-big' });
        const crowd = Array.from({ length: 14 }, (_, i) => add(svg(P(['#f8fafc', '#e2e8f0', '#fef3c7'][i % 3]), '-12 -20 24 32'), { x: 80, y: 52, w: 4, h: 5.5, data: { a: (i / 14) * Math.PI * 2, rr: 24 + (i % 3) * 5, sp: 0.35 + (i % 4) * 0.04 } }));
        const me = add(svg(P('#7c3aed', { scarf: '#4c1d95' }), '-12 -20 24 32'), { x: 80, y: 52, w: 5, h: 7, cls: 'sp-player', data: { a: Math.PI / 2 } });
        tawaf = { crowd, me, run: 0, t: 18 };
        ctx.phase('مرحلهٔ ۳ از ۳: طواف دور کعبه');
        ctx.progress(0, 'شروع طواف', 'یک دور کامل');
        banner('🕋 مسجدالحرام! <b>طواف</b> یعنی چرخیدن به دور خانهٔ کعبه. با دکمهٔ «قدم» یک دور کامل بزن', 3600);
      }
      return {
        update(dt) {
          if (phase === 0) {
            dist += dt; par.update(dt);
            const f = dist / FLY;
            ctx.progress(f);
            if (f > 0.35 && !said.gulf) { said.gulf = 1; ground.className = 'sp-par sp-ground sp-ground-sea'; banner('🌊 زیر پایمان <b>خلیج فارس</b> است', 2200); }
            if (f > 0.62 && !said.pen) { said.pen = 1; ground.className = 'sp-par sp-ground sp-ground-desert'; banner('🏜 وارد <b>شبه‌جزیرهٔ عربستان</b> شدیم؛ سه طرفش آب، یک طرفش خشکی!', 3000); }
            if (ctx.keys.up) py -= 56 * dt;
            if (ctx.keys.down) py += 56 * dt;
            if (ctx.pressed('up')) py -= 4; if (ctx.pressed('down')) py += 4;
            if (ctx.pointer.down) py += clamp(ctx.pointer.y - py, -60 * dt, 60 * dt);
            py = clamp(py, 10, 74);
            plane.rot = (ctx.keys.up ? 8 : ctx.keys.down ? -8 : 0);
            plane.set(128, py);
            spawn -= dt;
            if (spawn <= 0 && f < 0.97) { spawnFly(); spawn = rand(0.75, 1.1) * (f > 0.5 ? 0.85 : 1); }
            if (f >= 1) { toDrive(); return; }
          } else if (phase === 1) {
            dist += dt; par.update(dt, 1.4);
            ctx.bg.querySelector('.sp-road i').style.transform = `translateX(${((dist * 30) % 20).toFixed(1)}%)`;
            const f = dist / DRIVE;
            ctx.progress(f);
            busLane.read();
            bus.set(128, bus.y + (busLane.y - bus.y) * Math.min(1, dt * 12));
            spawn -= dt;
            if (spawn <= 0 && f < 0.95) { spawnDrive(); spawn = rand(0.6, 1.0); }
            if (f > 0.5 && !said.desert) { said.desert = 1; banner('☀ تمام راه بیابان است؛ آب یادت نرود!', 2200); }
            if (f >= 1) { toTawaf(); return; }
          } else if (tawaf) {
            tawaf.t -= dt;
            tawaf.crowd.forEach((c) => { c.a -= c.sp * dt; c.set(80 + Math.cos(c.a) * c.rr * 1.25, 52 + Math.sin(c.a) * c.rr * 0.8); });
            if (ctx.pressed('act') || ctx.pressed('sleft') || ctx.pressed('sright')) { tawaf.run += 1 / 16; tawaf.me.pop(); ctx.sound('step'); }
            if (ctx.keys.act) tawaf.run += dt * 0.25;
            const a = Math.PI / 2 - tawaf.run * Math.PI * 2;
            tawaf.me.set(80 + Math.cos(a) * 21 * 1.25, 52 + Math.sin(a) * 21 * 0.8);
            ctx.progress(tawaf.run);
            if (tawaf.run >= 1) { ctx.goal(); ctx.score(50, 80, 30, '+۵۰ طواف!'); tawaf = null; ctx.after(1.2, () => ctx.win()); return; }
            if (tawaf.t <= 0) { tawaf.t = 18; tawaf.run = 0; ctx.hurt(80, 30, 'وقت تمام شد! دوباره دور کعبه بچرخ؛ تندتر قدم بردار'); }
            return;
          }
          const player = phase === 0 ? plane : bus;
          for (const o of objs) {
            if (!o.alive) continue;
            o.x += o.vx * dt; o.upd();
            if (o.x > 170) { o.remove(); continue; }
            const hit = phase === 0 ? dist2(o, player) < (o.r + 5) : (o.lane === busLane.y && Math.abs(o.x - player.x) < 10);
            if (hit) {
              o.remove();
              if (o.bad) ctx.hurt(o.x, o.y, phase === 0 ? 'به طوفان خوردی! ⛈ بالا یا پایین برو' : 'به تپهٔ شن خوردی! خط عوض کن');
              else ctx.score(10, o.x, o.y);
            }
          }
          objs = objs.filter((o) => o.alive);
        }
      };
    }
  };
  const dist2 = (a, b) => Math.hypot(a.x - b.x, (a.y - b.y) * 1.1);

  /* ═════════ ۲) قبله‌یاب سریع ═════════ */
  GAMES.qibla = {
    title: 'قبله‌یاب سریع',
    hook: 'عقربهٔ قبله‌نما دیوانه شده و تند می‌چرخد! در هر شهر، درست وقتی به <b>جنوب غربی</b> رسید، «ایست» را بزن.',
    how: [['فاصله / لمس', 'وقتی عقربه به جنوب غربی رسید «ایست!» را بزن'], ['شمال؟', 'گاهی خودِ قبله‌نما می‌چرخد؛ اول «شمال» را پیدا کن'], ['۸ شهر', 'هشت شهر تا جایزه']],
    goals: 8,
    winTitle: 'قبله‌یاب حرفه‌ای شدی! 🧭',
    facts: ['عربستان در جنوب غربی ایران است؛ پس قبلهٔ همهٔ شهرهای ایران جنوب غربی است.', 'قبله‌نما یک نوع قطب‌نماست.', 'روی نقشه همیشه شمال بالا نیست؛ اول جهت شمال را پیدا کن.'],
    start(ctx) {
      const { add, banner } = ctx;
      const CITIES = ['tabriz', 'mashhad', 'bandarabbas', 'tehran'];
      ctx.setBg('<div class="sp-sky sp-sky-dusk"></div>', 'is-dusk');
      const map = add(A.arabiaMap({ label: 'نقشهٔ ایران و عربستان', view: '170 60 560 470', cities: ['mecca', ...CITIES], labels: ['saudi', 'iran'] }), { x: 116, y: 50, w: 82, h: 70, cls: 'sp-mapcard' });
      const dial = add(svg(`<g class="sp-card-rot"><circle r="46" fill="#fffbeb" stroke="#b45309" stroke-width="5"/>${Array.from({ length: 8 }, (_, i) => `<path d="M0 -44V${i % 2 ? -37 : -33}" transform="rotate(${i * 45})" stroke="#92400e" stroke-width="${i % 2 ? 2 : 4}"/>`).join('')}<text y="-24" text-anchor="middle" font-size="12" font-weight="900" fill="#b91c1c">شمال</text><text y="32" text-anchor="middle" font-size="10" font-weight="800" fill="#334155">جنوب</text><text x="29" y="4" text-anchor="middle" font-size="10" font-weight="800" fill="#334155">شرق</text><text x="-29" y="4" text-anchor="middle" font-size="10" font-weight="800" fill="#334155">غرب</text></g><g class="sp-needle"><path d="M0 -38L6 0 0 38-6 0Z" fill="#334155"/><path d="M0 -38L6 0H-6Z" fill="#dc2626"/><circle r="5" fill="#fbbf24" stroke="#92400e" stroke-width="2"/></g>`, '-52 -52 104 104'), { x: 40, y: 50, w: 58, h: 58, cls: 'sp-dial' });
      const card = dial.el.querySelector('.sp-card-rot'), needle = dial.el.querySelector('.sp-needle');
      const cityTag = add(label('تبریز', 'is-city'), { x: 40, y: 10, w: 50, h: 9, cls: 'sp-tagbox' });
      ctx.setPad([{ key: 'act', label: '✋ ایست!', aria: 'ایست؛ عقربه همین‌جا بماند', cls: 'is-wide is-hot' }]);
      ctx.onTap((x, y) => { if (x < 75) ctx.press('act'); });
      let round = 0, ang = 0, speed = 120, cardRot = 0, wait = 0, city = 'tabriz';
      const nameOf = (d) => A.DIRS.find((x) => x.deg === ((Math.round(d / 45) * 45) % 360 + 360) % 360)?.name || '';
      function next() {
        city = round < 4 ? CITIES[round] : pick(CITIES);
        cardRot = round < 3 ? 0 : pick([0, 90, 180, 270, 45, 315]);
        speed = 110 + round * 22;
        ang = rand(0, 360);
        cityTag.el.innerHTML = label('📍 ' + A.CITIES[city].name, 'is-city');
        map.el.querySelectorAll('.sz-city').forEach((g) => g.classList.toggle('is-now', g.dataset.city === city));
        map.el.querySelector('.sp-qarrow')?.remove();
        card.setAttribute('transform', `rotate(${cardRot})`);
        ctx.phase(`شهر ${fa(round + 1)} از ۸: ${A.CITIES[city].name}`);
        ctx.progress(round / 8, '', '');
        if (round === 3) banner('⚠ مراقب باش! از این به بعد خودِ قبله‌نما هم می‌چرخد. اول «شمال» را پیدا کن!', 3200);
        else banner(`📍 در <b>${A.CITIES[city].name}</b> هستی؛ قبله کدام طرف است؟`, 1500);
      }
      next();
      return {
        get rel() { return (((ang - cardRot) % 360) + 360) % 360; },
        update(dt) {
          if (wait > 0) { wait -= dt; if (wait <= 0) { round++; if (round >= 8) { ctx.win(); return; } next(); } return; }
          ang = (ang + speed * dt) % 360;
          needle.setAttribute('transform', `rotate(${ang.toFixed(1)})`);
          if (ctx.pressed('act')) {
            const rel = (((ang - cardRot) % 360) + 360) % 360;
            const err = Math.abs(((rel - 225 + 540) % 360) - 180);
            if (err <= 22) {
              const bonus = err < 8 ? 20 : 10;
              ctx.score(10 + bonus, 40, 22, err < 8 ? `+${fa(10 + bonus)} دقیق!` : null);
              ctx.goal();
              dial.pop('is-good');
              const [mx, my] = A.P('arabia', A.CITIES.mecca.lat, A.CITIES.mecca.lon), [cx, cy] = A.P('arabia', A.CITIES[city].lat, A.CITIES[city].lon);
              map.el.querySelector('svg')?.insertAdjacentHTML('beforeend', `<path class="sp-qarrow" d="M${cx} ${cy}L${mx} ${my}" stroke="#dc2626" stroke-width="5" stroke-dasharray="10 7" fill="none"/>`);
              banner(`✔ آفرین! در ${A.CITIES[city].name} قبله <b>جنوب غربی</b> است`, 1500, 'is-good');
              wait = 1.5;
            } else {
              dial.pop('is-badpop');
              ctx.hurt(40, 22, `عقربه روی «${nameOf(rel)}» ایستاد؛ قبله <b>جنوب غربی</b> است (بین جنوب و غرب)`);
              wait = ctx.lives > 0 ? 1.8 : 0;
              if (ctx.lives > 0) round--;
            }
          }
        }
      };
    }
  };

  /* ═════════ ۳) دعوت پنهانی ═════════ */
  GAMES.mecca = {
    title: 'دعوت پنهانی',
    hook: 'شب‌های مکه است. آشناها را <b>پنهانی</b> به اسلام دعوت کن؛ مراقب نور فانوس نگهبان باش! بعد نوبت دعوت آشکار است.',
    how: [['لمس / ۱ تا ۶', 'روی آدمی که از پنجره پیدا می‌شود بزن (یا شمارهٔ خانه‌اش)'], ['فانوس', 'وقتی نور فانوس روی خانه است دعوت نکن'], ['پول؟ نه!', 'کیسهٔ پول و تاج را نگیر؛ پیامبر نپذیرفت']],
    goals: 3,
    winTitle: 'عهدنامه خورده شد؛ برگشتیم مکه! 🐜',
    facts: ['پیامبر سه سال پنهانی دعوت کرد و بعد همه را آشکارا دعوت کرد.', 'کافران به پیامبر پول و مقام پیشنهاد دادند و او نپذیرفت.', 'موریانه عهدنامه را خورد و مسلمانان از شعب ابی‌طالب به مکه برگشتند.'],
    start(ctx) {
      const { add, banner } = ctx;
      const SPOTS = [[30, 40], [80, 36], [130, 40], [30, 74], [80, 72], [130, 74]];
      let phase = 0, need = 8, got = 0, pops = [], spawn = 0.6, beam = 0, beamDir = 1, ter = null, pieces = [];
      ctx.setBg('<div class="sp-sky sp-sky-night"></div><div class="sp-moon"></div><div class="sp-alley"></div>', 'is-night');
      const houses = SPOTS.map(([x, y], i) => add(svg(`<path d="M-30 -18L0 -36 30 -18V30H-30Z" fill="#a16207" stroke="#78350f" stroke-width="3"/><rect x="-14" y="-10" width="28" height="30" rx="12" fill="#1c1917"/><circle cx="0" cy="-22" r="7" fill="#fde68a"/><text x="0" y="-18" text-anchor="middle" font-size="11" font-weight="900" fill="#78350f">${fa(i + 1)}</text>`, '-34 -40 68 74'), { x, y, w: 28, h: 30, cls: 'sp-house', data: { i } }));
      ctx.setPad(SPOTS.map((_, i) => ({ key: 'k' + (i + 1), label: fa(i + 1), aria: 'پنجرهٔ خانهٔ ' + fa(i + 1) })));
      const beamEl = add('<div class="sp-beam"></div>', { x: 30, y: 55, w: 34, h: 100, cls: 'sp-beamwrap' });
      const guard = add(svg(P('#334155', { head: '#e7c9a0' }) + '<circle cx="9" cy="-2" r="4" fill="#fde047"/>', '-14 -20 28 32'), { x: 30, y: 92, w: 6, h: 8 });
      ctx.phase('مرحلهٔ ۱ از ۳: دعوت پنهانی (سه سال)');
      ctx.progress(0, 'دعوت پنهانی', '۸ نفر');
      banner('🤫 دعوت پنهانی! آشناها را دعوت کن، ولی نه وقتی نور فانوس روی خانه است', 3000);
      function spawnPerson() {
        const free = SPOTS.map((_, i) => i).filter((i) => !pops.some((p) => p.alive && p.i === i));
        if (!free.length) return;
        const i = pick(free), [x, y] = SPOTS[i];
        const offer = phase === 1 && Math.random() < 0.3;
        const html = offer ? svg(Math.random() < 0.5 ? BAG : CROWN) : svg(P(pick(['#16a34a', '#0ea5e9', '#e11d48', '#f97316', '#a855f7']), { scarf: Math.random() < 0.4 ? '#334155' : '' }), '-12 -20 24 32');
        pops.push(add(html, { x, y: y + 2, w: offer ? 11 : 8, h: offer ? 11 : 11, cls: 'sp-peep ' + (offer ? 'is-offer' : ''), data: { i, offer, life: phase === 0 ? 1.7 : 1.3 } }));
      }
      function invite(p) {
        p.remove();
        if (p.offer) { ctx.hurt(p.x, p.y, '💰 پیامبر پیشنهاد <b>پول و مقام</b> را نپذیرفت! این را نگیر.'); return; }
        if (phase === 0 && Math.abs(beamEl.x - p.x) < 15) { ctx.hurt(p.x, p.y, '🔦 نگهبان دید! دعوت باید پنهانی باشد؛ صبر کن نور برود'); return; }
        got++; ctx.score(10, p.x, p.y - 6, phase === 0 ? '🤫 +۱۰' : '📣 +۱۰');
        houses[p.i].pop('is-lit');
        ctx.progress(got / need);
        if (got >= need) nextPhase();
      }
      ctx.onTap((x, y) => {
        if (phase === 2) return;
        const p = pops.find((q) => q.alive && Math.abs(q.x - x) < 9 && Math.abs(q.y - y) < 10);
        if (p) invite(p);
      });
      function nextPhase() {
        pops.forEach((p) => p.remove()); pops = [];
        ctx.goal(); got = 0;
        if (phase === 0) {
          phase = 1; need = 10;
          beamEl.remove(); guard.remove();
          ctx.setBg('<div class="sp-sky sp-sky-day"></div><div class="sp-sun"></div><div class="sp-alley is-day"></div>', 'is-day');
          ctx.phase('مرحلهٔ ۲ از ۳: دعوت آشکار');
          ctx.progress(0, 'دعوت آشکار', '۱۰ نفر');
          banner('📣 حالا <b>دعوت آشکار</b>! همه را دعوت کن. ولی کیسهٔ پول و تاج را نگیر', 3000);
        } else {
          phase = 2;
          houses.forEach((h) => h.remove());
          ctx.setBg('<div class="sp-sky sp-sky-dusk"></div><div class="sp-valley"></div>', 'is-dusk');
          banner('⛰ مسلمانان سه سال در <b>شعب ابی‌طالب</b> ماندند. موریانه را به عهدنامهٔ کافران برسان!', 3400);
          ctx.phase('مرحلهٔ ۳ از ۳: موریانه و عهدنامه');
          ctx.progress(0, 'عهدنامه', 'خورده شد');
          ctx.setPad([{ key: 'up', label: '▲', aria: 'بالا' }, { key: 'left', label: '◀', aria: 'چپ' }, { key: 'down', label: '▼', aria: 'پایین' }, { key: 'right', label: '▶', aria: 'راست' }]);
          add(svg(A.kaaba(0, 0, 1), '-60 -60 120 120'), { x: 80, y: 52, w: 34, h: 34, cls: 'sp-kaaba-big' });
          pieces = [[62, 30], [98, 30], [52, 52], [108, 52], [62, 74], [98, 74]].map(([x, y]) => add(svg(SCROLL), { x, y, w: 10, h: 8, cls: 'sp-good' }));
          ter = add(svg(TERMITE, '-34 -26 76 52'), { x: 20, y: 52, w: 9, h: 6, cls: 'sp-player' });
          ter.t = 26;
        }
      }
      return {
        update(dt) {
          if (phase < 2) {
            SPOTS.forEach((_, i) => { if (ctx.pressed('k' + (i + 1))) { const p = pops.find((q) => q.alive && q.i === i); if (p) invite(p); else ctx.popup(SPOTS[i][0], SPOTS[i][1], 'کسی نیست', 'is-bad'); } });
            if (phase === 0) {
              beam += beamDir * dt * 46;
              if (beam > 100) { beam = 100; beamDir = -1; } if (beam < 0) { beam = 0; beamDir = 1; }
              beamEl.set(30 + beam, 55); guard.set(30 + beam, 92);
            }
            spawn -= dt;
            if (spawn <= 0) { spawnPerson(); spawn = phase === 0 ? rand(0.55, 0.9) : rand(0.35, 0.6); }
            for (const p of pops) { if (!p.alive) continue; p.life -= dt; if (p.life <= 0) p.remove(); }
            pops = pops.filter((p) => p.alive);
            return;
          }
          if (!ter) return;
          ter.t -= dt;
          let vx = 0, vy = 0;
          if (ctx.keys.left) vx -= 1; if (ctx.keys.right) vx += 1; if (ctx.keys.up) vy -= 1; if (ctx.keys.down) vy += 1;
          if (ctx.pointer.down) { const dx = ctx.pointer.x - ter.x, dy = ctx.pointer.y - ter.y, d = Math.hypot(dx, dy); if (d > 2) { vx = dx / d; vy = dy / d; } }
          const n = Math.hypot(vx, vy) || 1;
          ter.set(clamp(ter.x + vx / n * 42 * dt, 4, 156), clamp(ter.y + vy / n * 42 * dt, 6, 94));
          if (vx || vy) ter.rot = Math.atan2(vy, vx) * 180 / Math.PI;
          for (const pc of pieces) if (pc.alive && dist(pc, ter) < 7) { pc.remove(); ctx.score(15, pc.x, pc.y, '🐜 +۱۵'); }
          const left = pieces.filter((p) => p.alive).length;
          ctx.progress(1 - left / pieces.length);
          if (!left) { ter = null; ctx.goal(); banner('🐜 موریانه عهدنامه را خورد! مسلمانان از شعب ابی‌طالب به مکه برگشتند', 2400, 'is-good'); ctx.after(1.6, () => ctx.win()); return; }
          if (ter.t <= 0) { ter.t = 26; ctx.hurt(ter.x, ter.y, 'وقت تمام شد! تندتر سراغ تکه‌های عهدنامه برو'); }
        }
      };
    }
  };

  /* ═════════ ۴) فرار شبانه و مسجد ═════════ */
  GAMES.hijrat = {
    title: 'فرار شبانه به یثرب',
    hook: 'امشب کافران نقشهٔ حمله دارند! اول <b>علی (ع)</b> را به بستر پیامبر ببر، بعد با کاروان از دست تعقیب‌کننده‌ها فرار کن و در مدینه <b>مسجد</b> بساز.',
    how: [['▲ ▼', 'شتر را بین سه راه جابه‌جا کن (یا بکش)'], ['دروازه', 'از دروازهٔ جواب درست رد شو'], ['فاصله', 'در مدینه: بلوک‌ها را درست روی هم بینداز']],
    goals: 3,
    winTitle: 'مسجد پیامبر ساخته شد! 🕌',
    facts: ['شب هجرت، امام علی (ع) در بستر پیامبر خوابید.', 'نام قدیم مدینه یثرب بود و تاریخ هجری از هجرت پیامبر شروع می‌شود.', 'اولین کار پیامبر در مدینه ساختن مسجد بود؛ مسجد جای عبادت، آموزش، قضاوت، حل اختلاف و مشورت بود.'],
    start(ctx) {
      const { add, banner } = ctx;
      let phase = 0, d = 0, spawn = 1, objs = [], gatesDone = 0;
      const RUN = 40, LY = [58, 75, 91];
      const QS = [
        { q: 'تاریخ هجری از کدام رویداد شروع می‌شود؟', a: 'هجرت پیامبر', w: ['تولد پیامبر', 'بعثت'] },
        { q: 'نام قدیم مدینه چه بود؟', a: 'یثرب', w: ['حبشه', 'طائف'] },
        { q: 'چه کسی شب هجرت در بستر پیامبر خوابید؟', a: 'امام علی (ع)', w: ['ابوسفیان', 'عمروعاص'] }
      ];
      ctx.setBg('<div class="sp-sky sp-sky-night"></div><div class="sp-moon"></div><div class="sp-starsky"></div>', 'is-night');
      const house = add(svg('<path d="M-46 -6L0 -40 46 -6V40H-46Z" fill="#d6b48c" stroke="#78350f" stroke-width="3"/><rect x="-30" y="12" width="44" height="14" rx="3" fill="#a16207"/><rect x="-28" y="6" width="40" height="9" rx="4" fill="#16a34a"/>', '-50 -44 100 88'), { x: 50, y: 58, w: 40, h: 36 });
      const ali = add(svg(P('#16a34a'), '-12 -20 24 32'), { x: 104, y: 70, w: 8, h: 11, cls: 'sp-player sp-glow' });
      add(label('علی (ع) — رویم بزن', 'is-tip'), { x: 104, y: 84, w: 36, h: 7, cls: 'sp-tagbox' });
      ctx.phase('مرحلهٔ ۱ از ۳: شب هجرت');
      ctx.progress(0, 'مکه', 'یثرب');
      ctx.setPad([{ key: 'act', label: '🛏 علی (ع) را ببر', aria: 'علی را به بستر پیامبر ببر', cls: 'is-wide' }]);
      banner('🌙 چه کسی داوطلب می‌شود در بستر پیامبر بخوابد؟ روی <b>علی (ع)</b> بزن', 3200);
      let lane = null, camel = null, gate = null, qi = 0;
      ctx.onTap((x, y) => { if (phase === 0 && Math.abs(x - ali.x) < 14 && Math.abs(y - ali.y) < 14) ctx.press('act'); if (phase === 2) ctx.press('act'); });
      function toRun() {
        phase = 1; ctx.goal();
        ctx.clearWorld();
        const par = parallax(ctx, [{ cls: 'sp-dunes-far', html: '<i></i>', speed: 4 }, { cls: 'sp-dunes-near', html: '<i></i>', speed: 10 }]);
        ctx._par = par;
        lane = lanes(ctx, LY, 1);
        camel = add(svg(camelL(1.1) + `<g transform="translate(4 -28)">${P('#16a34a')}</g>`, '-40 -50 80 80'), { x: 128, y: 70, w: 18, h: 18, cls: 'sp-player' });
        ctx.setPad(UPDOWN);
        ctx.phase('مرحلهٔ ۲ از ۳: فرار به یثرب');
        banner('🐪 فرار! از مشعل تعقیب‌کننده‌ها و سنگ‌ها دوری کن؛ مشک آب جمع کن', 2800);
      }
      function spawnGate() {
        const Q = QS[qi % QS.length]; qi++;
        const opts = shuffle([Q.a, ...Q.w]);
        gate = { Q, parts: opts.map((t, i) => add(`<div class="sp-gate">${esc(t)}</div>`, { x: -14, y: LY[i], w: 24, h: 11, data: { ok: t === Q.a, lane: LY[i] } })), x: -14 };
        banner('🚪 ' + esc(Q.q) + ' از دروازهٔ درست رد شو!', 3800, 'is-q');
      }
      let stack = null;
      function toBuild() {
        phase = 2; ctx.goal();
        objs.forEach((o) => o.remove()); objs = []; camel.remove();
        ctx.setBg('<div class="sp-sky sp-sky-day"></div><div class="sp-sun"></div><div class="sp-sandfloor"></div>', 'is-day');
        ctx.setPad([{ key: 'act', label: '⬇ بینداز', aria: 'بلوک را بینداز', cls: 'is-wide is-hot' }]);
        const sign = add(svg(MEDINA_SIGN('یثرب'), '-30 -34 100 80'), { x: 24, y: 70, w: 22, h: 18 });
        ctx.after(1.2, () => { sign.el.innerHTML = svg(MEDINA_SIGN('مدینة‌النبی'), '-30 -34 100 80'); sign.pop(); });
        [[138, 80], [150, 82], [12, 88]].forEach(([x, y]) => add(svg(A.palm(0, 40, 0.7), '-40 -50 80 100'), { x, y: y - 10, w: 16, h: 20 }));
        stack = { blocks: [{ x: 80, w: 44, y: 88 }], cur: null, roles: ['عبادت', 'آموزش', 'قضاوت', 'حل اختلاف', 'مشورت'], dir: 1, speed: 46 };
        add(`<div class="sp-block is-base">${esc('پایهٔ مسجد')}</div>`, { x: 80, y: 88, w: 44, h: 7 });
        nextBlock();
        ctx.phase('مرحلهٔ ۳ از ۳: ساختن مسجد پیامبر');
        ctx.progress(0, 'پایه', 'گنبد');
        banner('🕌 مردم یثرب شهرشان را «مدینة‌النبی» نامیدند. اولین کار پیامبر: <b>ساختن مسجد</b>! بلوک‌ها را روی هم بینداز', 3600);
      }
      function nextBlock() {
        const top = stack.blocks[stack.blocks.length - 1];
        const k = stack.blocks.length - 1;
        if (k >= stack.roles.length) {
          add(svg('<path d="M-30 20C-30 -26 30 -26 30 20Z" fill="#16a34a"/><path d="M0 -22v-12" stroke="#16a34a" stroke-width="4"/><circle cy="-36" r="4" fill="#facc15"/>', '-34 -40 68 62'), { x: top.x, y: top.y - 10, w: 20, h: 18, cls: 'is-drop' });
          ctx.goal(); ctx.score(40, top.x, top.y - 20, '🕌 +۴۰');
          banner('✨ مسجد پیامبر کامل شد! جای عبادت، آموزش، قضاوت، حل اختلاف و مشورت', 2600, 'is-good');
          stack.cur = null;
          ctx.after(1.8, () => ctx.win());
          return;
        }
        const w = top.w;
        stack.cur = { x: 20, w, y: top.y - 7.4, el: add(`<div class="sp-block">${esc(stack.roles[k])}</div>`, { x: 20, y: top.y - 7.4, w, h: 7 }) };
        stack.speed = 46 + k * 9;
      }
      return {
        update(dt) {
          if (phase === 0) {
            if (ctx.pressed('act')) {
              ali.el.classList.remove('sp-glow');
              ali.set(42, 62); ali.rot = 90;
              ali.upd();
              ctx.score(20, 50, 40, '🛏 +۲۰');
              banner('🌙 امام علی (ع) در بستر پیامبر خوابید و پیامبر از مکه به یثرب هجرت کرد', 2600, 'is-good');
              phase = 0.5;
              ctx.after(2.2, toRun);
            }
            return;
          }
          if (phase === 1) {
            d += dt; ctx._par.update(dt, 1.3);
            const f = d / RUN; ctx.progress(f);
            lane.read();
            camel.set(128, camel.y + (lane.y - camel.y) * Math.min(1, dt * 12));
            spawn -= dt;
            if (!gate && (f > 0.25 && gatesDone === 0 || f > 0.6 && gatesDone === 1)) { spawnGate(); spawn = 3; }
            if (!gate && spawn <= 0 && f < 0.95) {
              const r = Math.random(), y = pick(LY);
              const kind = r < 0.38 ? 'torch' : r < 0.68 ? 'rock' : 'water';
              objs.push(add(svg(kind === 'torch' ? TORCH : kind === 'rock' ? ROCK : BOTTLE), { x: -8, y, w: kind === 'torch' ? 9 : kind === 'rock' ? 15 : 8, h: kind === 'torch' ? 14 : 11, cls: kind === 'water' ? 'sp-good' : 'sp-bad', data: { kind, lane: y, vx: 50 } }));
              spawn = rand(0.62, 0.95);
            }
            for (const o of objs) {
              if (!o.alive) continue;
              o.x += o.vx * dt; o.upd();
              if (o.x > 170) { o.remove(); continue; }
              if (o.lane === lane.y && Math.abs(o.x - camel.x) < 9) {
                o.remove();
                if (o.kind === 'water') ctx.score(10, o.x, o.y, '💧 +۱۰');
                else ctx.hurt(o.x, o.y, o.kind === 'torch' ? '🔥 تعقیب‌کننده‌ها نزدیک شدند! خط عوض کن' : 'به سنگ خوردی!');
              }
            }
            objs = objs.filter((o) => o.alive);
            if (gate) {
              gate.x += 34 * dt;
              gate.parts.forEach((p) => p.set(gate.x, p.y));
              if (Math.abs(gate.x - camel.x) < 3) {
                const passed = gate.parts.find((p) => p.lane === lane.y);
                if (passed?.ok) { ctx.score(30, camel.x, camel.y - 10, '🚪 +۳۰'); banner('✔ درست! ' + esc(gate.Q.a), 1600, 'is-good'); }
                else ctx.hurt(camel.x, camel.y - 10, `جواب درست: <b>${esc(gate.Q.a)}</b>`);
                gate.parts.forEach((p) => p.el.classList.add(p.ok ? 'is-ok' : 'is-no'));
                gatesDone++;
                const g = gate; gate = null;
                ctx.after(0.8, () => g.parts.forEach((p) => p.remove()));
              }
            }
            if (f >= 1) toBuild();
            return;
          }
          if (phase === 2 && stack?.cur) {
            const c = stack.cur;
            c.x += stack.dir * stack.speed * dt;
            if (c.x > 140) stack.dir = -1; if (c.x < 20) stack.dir = 1;
            c.el.set(c.x, c.y);
            if (ctx.pressed('act')) {
              const top = stack.blocks[stack.blocks.length - 1];
              const l = Math.max(c.x - c.w / 2, top.x - top.w / 2), r = Math.min(c.x + c.w / 2, top.x + top.w / 2);
              if (r - l < 4) { c.el.remove(); ctx.hurt(c.x, c.y, 'از پایه بیرون افتاد! وقتی بلوک بالای ستون است بینداز'); if (ctx.lives > 0) nextBlock(); return; }
              const nw = r - l, nx = (l + r) / 2;
              c.el.w = nw; c.el.el.style.width = (nw / VW * 100) + '%'; c.el.set(nx, c.y); c.el.pop('is-land');
              const perfect = Math.abs(nx - top.x) < 1.5;
              ctx.score(perfect ? 25 : 12, nx, c.y - 6, perfect ? 'عالی! +۲۵' : null);
              stack.blocks.push({ x: nx, w: perfect ? top.w : nw, y: c.y });
              ctx.progress((stack.blocks.length - 1) / stack.roles.length);
              nextBlock();
            }
          }
        }
      };
    }
  };

  /* ═════════ ۵) سپاه فتح (مار) ═════════ */
  GAMES.madineh = {
    title: 'سپاه فتح مکه',
    hook: 'مسلمانان را جمع کن تا سپاهت بزرگ شود. سپرهای <b>بدر، اُحد و خندق</b> را بگیر، بعد پیش <b>ابوسفیان</b> برو تا مکه <b>بی‌خونریزی</b> فتح شود و بت‌ها را بشکنی!',
    how: [['◀ ▲ ▼ ▶', 'سپاه را بچرخان (یا روی صفحه بکش)'], ['سپر', 'سپرها و مسلمانان تازه را جمع کن'], ['دیوار', 'به دیوار و دنبالهٔ سپاه نخور']],
    goals: 3,
    winTitle: 'مکه بدون خونریزی فتح شد! 🕋',
    facts: ['جهاد در راه خدا یعنی دفاع از اسلام به فرمان خدا؛ مثل جنگ‌های بدر، اُحد و خندق.', 'ابوسفیان با دیدن سپاه بزرگ مسلمانان مسلمان شد و مکه بدون خونریزی فتح شد.', 'پیامبر بت‌های کعبه را شکست و بر بام کعبه اذان گفتند.'],
    start(ctx) {
      const { add, banner } = ctx;
      const C = 10, GW = 16, GH = 10;
      let phase = 0, dir = [-1, 0], next = [-1, 0], body = [], acc = 0, food = null, shields = ['بدر', 'اُحد', 'خندق'], shieldSp = null, abu = null, gateSp = null, grow = 0, safe = 0;
      ctx.setBg('<div class="sp-sky sp-sky-day"></div><div class="sp-grid"></div>', 'is-day');
      ctx.setPad([{ key: 'up', label: '▲', aria: 'بالا' }, { key: 'left', label: '◀', aria: 'چپ' }, { key: 'down', label: '▼', aria: 'پایین' }, { key: 'right', label: '▶', aria: 'راست' }]);
      const cx = (c) => c * C + 5, cy = (r) => r * C + 5;
      const occupied = (c, r) => body.some((b) => b.c === c && b.r === r);
      function freeCell() { for (let k = 0; k < 200; k++) { const c = irand(1, GW - 2), r = irand(1, GH - 2); if (!occupied(c, r) && Math.abs(c - body[0].c) + Math.abs(r - body[0].r) > 3) return [c, r]; } return [2, 2]; }
      function reset() {
        body.forEach((b) => b.s.remove());
        body = [];
        const len = Math.max(3, body.length);
        for (let i = 0; i < len; i++) body.push({ c: 10 + i, r: 5, s: add(svg(i === 0 ? BANNER : P('#16a34a'), i === 0 ? '-44 -44 88 88' : '-12 -20 24 32'), { x: cx(10 + i), y: cy(5), w: i === 0 ? 9 : 6, h: i === 0 ? 9 : 8, cls: i === 0 ? 'sp-player' : '' }) });
        dir = [-1, 0]; next = [-1, 0]; safe = 1.2;
      }
      reset();
      function placeFood() { const [c, r] = freeCell(); food?.remove(); food = add(svg(P(pick(['#0ea5e9', '#f97316', '#a855f7', '#e11d48'])), '-12 -20 24 32'), { x: cx(c), y: cy(r), w: 6, h: 8, cls: 'sp-good sp-bob', data: { c, r } }); }
      function placeShield() { if (!shields.length) return; const [c, r] = freeCell(); shieldSp = add(svg(SHIELD) + label(shields[0], 'is-mini'), { x: cx(c), y: cy(r), w: 9, h: 9, cls: 'sp-good sp-shield', data: { c, r, name: shields[0] } }); }
      placeFood(); placeShield();
      ctx.phase('مرحلهٔ ۱ از ۳: سپاه را بزرگ کن');
      ctx.progress(0, 'سپاه کوچک', 'سپاه بزرگ');
      banner('🛡 پیامبر جنگ را دوست نداشت؛ جهاد یعنی <b>دفاع</b>. سپر جنگ‌های دفاعی را جمع کن!', 3200);
      let idols = null;
      function crash(msg) { ctx.hurt(body[0].s.x, body[0].s.y, msg); if (ctx.lives > 0) { reset(); } }
      function toIdols() {
        phase = 2; ctx.goal();
        body.forEach((b) => b.s.remove()); body = []; food?.remove(); gateSp?.remove(); abu?.remove();
        ctx.setBg('<div class="sp-sky sp-sky-day"></div><div class="sp-haram"></div>', 'is-haram');
        ctx.setPad([{ key: 'act', label: '🔨 بشکن', aria: 'یک بت را بشکن', cls: 'is-wide is-hot' }]);
        add(svg(A.kaaba(0, 0, 1), '-60 -60 120 120'), { x: 80, y: 50, w: 30, h: 30, cls: 'sp-kaaba-big' });
        idols = { left: 12, t: 22, list: [], spawn: 0.4 };
        ctx.phase('مرحلهٔ ۳ از ۳: شکستن بت‌ها');
        ctx.progress(0, 'بت‌ها', 'اذان');
        banner('🔨 روی بت‌ها بزن و بشکن‌شان! بعد بر بام کعبه اذان می‌گویند', 3000);
      }
      function smash(it) {
          if (it) { it.remove(); idols.left--; ctx.score(10, it.x, it.y, '💥 +۱۰'); ctx.progress(1 - idols.left / 12); if (idols.left <= 0) { ctx.goal(); banner('🕋 بت‌ها شکسته شد و بر بام کعبه <b>اذان</b> گفتند. اللّه اکبر!', 2600, 'is-good'); idols = null; ctx.after(2, () => ctx.win()); } }
      }
      ctx.onTap((x, y) => {
        if (phase === 2 && idols) smash(idols.list.find((q) => q.alive && Math.abs(q.x - x) < 7 && Math.abs(q.y - y) < 8));
      });
      return {
        update(dt) {
          if (phase < 2) {
            if (ctx.pressed('up') || ctx.pressed('sup')) next = [0, -1];
            else if (ctx.pressed('down') || ctx.pressed('sdown')) next = [0, 1];
            else if (ctx.pressed('left') || ctx.pressed('sleft')) next = [-1, 0];
            else if (ctx.pressed('right') || ctx.pressed('sright')) next = [1, 0];
            if (safe > 0) { safe -= dt; return; }
            acc += dt;
            const stepT = Math.max(0.13, 0.22 - body.length * 0.004);
            if (acc < stepT) return;
            acc = 0;
            if (next[0] !== -dir[0] || next[1] !== -dir[1]) dir = next;
            const h = body[0], nc = h.c + dir[0], nr = h.r + dir[1];
            if (nc < 0 || nr < 0 || nc >= GW || nr >= GH) { crash('🧱 به دیوار خوردی! سپاه را زودتر بچرخان'); return; }
            if (occupied(nc, nr) && !(nc === body[body.length - 1].c && nr === body[body.length - 1].r)) { crash('به صف سپاه خودت خوردی!'); return; }
            const tail = body[body.length - 1];
            let prev = { c: h.c, r: h.r };
            h.c = nc; h.r = nr; h.s.set(cx(nc), cy(nr));
            for (let i = 1; i < body.length; i++) { const t = { c: body[i].c, r: body[i].r }; body[i].c = prev.c; body[i].r = prev.r; body[i].s.set(cx(prev.c), cy(prev.r)); prev = t; }
            if (grow > 0) { grow--; body.push({ c: prev.c, r: prev.r, s: add(svg(P('#16a34a'), '-12 -20 24 32'), { x: cx(prev.c), y: cy(prev.r), w: 6, h: 8 }) }); }
            void tail;
            if (food && nc === food.c && nr === food.r) { grow += 1; ctx.score(5, food.x, food.y, '+۱ نفر'); placeFood(); }
            if (shieldSp && nc === shieldSp.c && nr === shieldSp.r) {
              const nm = shieldSp.name; shieldSp.remove(); shieldSp = null; shields.shift(); grow += 2;
              ctx.score(25, cx(nc), cy(nr), '🛡 ' + nm);
              banner(`🛡 جنگ <b>${nm}</b>: دفاع از اسلام به فرمان خدا`, 2000, 'is-good');
              if (shields.length) ctx.after(1, placeShield);
            }
            const sizeF = Math.min(1, (body.length - 3) / 12);
            if (phase === 0) ctx.progress(sizeF * (shields.length ? 0.8 : 1));
            if (phase === 0 && !shields.length && body.length >= 13 && !abu) {
              phase = 1; ctx.goal();
              const [c, r] = [1, 1];
              abu = add(svg(P('#7c2d12', { head: '#e7c9a0' }), '-12 -20 24 32') + label('ابوسفیان', 'is-mini'), { x: cx(c), y: cy(r), w: 8, h: 10, cls: 'sp-bob', data: { c, r } });
              ctx.phase('مرحلهٔ ۲ از ۳: پیش ابوسفیان برو');
              banner('👀 سپاه بزرگ شد! پیش <b>ابوسفیان</b>، رهبر مخالفان، برو', 2600);
            }
            if (phase === 1 && abu && nc === abu.c && nr === abu.r) {
              abu.remove(); abu = null;
              ctx.score(40, cx(nc), cy(nr), '+۴۰');
              banner('🤝 ابوسفیان سپاه بزرگ را دید و <b>مسلمان شد</b>. دروازهٔ مکه بدون جنگ باز شد!', 3000, 'is-good');
              gateSp = add(svg('<rect x="-30" y="-30" width="60" height="60" rx="6" fill="#fde68a" stroke="#92400e" stroke-width="5"/><path d="M-16 30V0a16 16 0 0 1 32 0v30" fill="#16a34a"/>') + label('مکه', 'is-mini'), { x: cx(GW - 2), y: cy(GH - 2), w: 10, h: 10, cls: 'sp-good', data: { c: GW - 2, r: GH - 2 } });
            }
            if (gateSp && nc === gateSp.c && nr === gateSp.r) toIdols();
            return;
          }
          if (!idols) return;
          if (ctx.pressed('act')) smash(idols.list.find((q) => q.alive));
          if (!idols) return;
          idols.t -= dt; idols.spawn -= dt;
          if (idols.spawn <= 0 && idols.list.filter((q) => q.alive).length < 4) {
            const a = rand(0, Math.PI * 2);
            idols.list.push(add(svg(IDOL), { x: 80 + Math.cos(a) * 46, y: 52 + Math.sin(a) * 30, w: 8, h: 10, cls: 'sp-bad sp-idol' }));
            idols.spawn = rand(0.5, 0.9);
          }
          if (idols.t <= 0) { idols.t = 22; ctx.hurt(80, 20, 'وقت تمام شد! تندتر بت‌ها را بشکن'); }
        }
      };
    }
  };

  /* ═════════ ۶) پهپاد عماد ═════════ */
  GAMES.iraq = {
    title: 'پهپاد نقشه‌بردار عماد',
    hook: 'ربات عماد برنده شد؛ حالا پهپادش را بر فراز عراق پرواز بده! اول <b>دجله و فرات</b> را تا <b>اروندرود</b> دنبال کن، بعد از شهرهای درست عکس بگیر.',
    how: [['◀ ▲ ▼ ▶', 'پهپاد را حرکت بده (یا انگشتت را روی نقشه نگه دار)'], ['قطره', 'قطره‌های روی رود را به ترتیب جمع کن'], ['عکس', 'بالای شهر درست «عکس» را بزن']],
    goals: 3,
    winTitle: 'نقشه‌بردار عراق شدی! 🛸',
    facts: ['دجله و فرات به هم می‌پیوندند و اروندرود را می‌سازند؛ کارون هم از ایران به آن می‌ریزد.', 'بغداد پایتخت عراق است؛ کاظمین، سامرا، کربلا و نجف شهرهای مقدس‌اند.', 'روی نقشهٔ کتاب، چاه‌های نفت کنار موصل و کرکوک در شمال عراق است.'],
    start(ctx) {
      const { add, banner } = ctx;
      const f = A.MAP ? A.MAP.iraq : null;
      const MW = f ? f.W : 720, MH = f ? f.H : 660;
      const k = Math.min(VW / MW, VH / MH), ox = (VW - MW * k) / 2, oy = (VH - MH * k) / 2;
      const toS = (la, lo) => { const [x, y] = A.P('iraq', la, lo); return { x: ox + x * k, y: oy + y * k }; };
      const CITY_SET = ['baghdad', 'karbala', 'najaf', 'kazimayn', 'samarra', 'mosul', 'kirkuk', 'basra'];
      add(A.iraqMap({ label: 'نقشهٔ عراق برای پرواز پهپاد', rivers: true, oil: true, hills: true, cities: CITY_SET }), { x: VW / 2, y: VH / 2, w: MW * k, h: MH * k, cls: 'sp-bigmap' });
      ctx.setBg('<div class="sp-sky sp-sky-sea"></div>', 'is-sea');
      const drone = add(svg(DRONE, '-52 -30 104 60'), { x: 40, y: 18, w: 13, h: 8, cls: 'sp-player sp-drone' });
      let vx = 0, vy = 0, phase = 0, drops = [], di = 0, target = null, targets = [], tt = 0, shotCool = 0;
      const RIVER = (key, step) => { const pts = A.RIVERS[key].pts; const out = []; for (let i = 0; i < pts.length - 1; i++) { for (let t = 0; t < 1; t += step) out.push(toS(pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t)); } out.push(toS(pts[pts.length - 1][0], pts[pts.length - 1][1])); return out; };
      function thin(pts, gap) { const out = [pts[0]]; for (const p of pts) if (Math.hypot(p.x - out[out.length - 1].x, p.y - out[out.length - 1].y) >= gap) out.push(p); return out; }
      const path = [...thin(RIVER('tigris', 0.25).filter((p) => p.x > 2 && p.y > 2 && p.y < 98), 6).map((p) => ({ ...p, r: 'دجله' })), ...thin(RIVER('euphrates', 0.25).filter((p) => p.x > 2 && p.y > 2), 6).map((p) => ({ ...p, r: 'فرات' })), ...thin(RIVER('arvand', 0.5), 4).map((p) => ({ ...p, r: 'اروندرود' }))];
      function showDrops() {
        drops.forEach((d) => d.remove());
        drops = path.slice(di, di + 4).map((p, j) => add(svg(DROP), { x: p.x, y: p.y, w: j === 0 ? 5 : 3.6, h: j === 0 ? 6 : 4.4, cls: j === 0 ? 'sp-good sp-bob sp-next' : 'sp-good sp-faint' }));
      }
      showDrops();
      ctx.setPad([{ key: 'up', label: '▲', aria: 'بالا' }, { key: 'left', label: '◀', aria: 'چپ' }, { key: 'down', label: '▼', aria: 'پایین' }, { key: 'right', label: '▶', aria: 'راست' }]);
      ctx.phase('مرحلهٔ ۱ از ۲: رود دجله را دنبال کن');
      ctx.progress(0, 'سرچشمه', 'اروندرود');
      banner('💧 از شمال، رود <b>دجله</b> را دنبال کن! قطرهٔ پررنگ را بگیر', 2800);
      let saidE = false;
      function toCities() {
        phase = 1; ctx.goal();
        drops.forEach((d) => d.remove());
        banner('🌊 دجله و فرات به هم رسیدند و <b>اروندرود</b> را ساختند! حالا نوبت عکاسی از شهرهاست', 3200, 'is-good');
        targets = shuffle([
          { q: 'از پایتخت عراق عکس بگیر', ok: ['baghdad'] },
          { q: 'از شهری که حرم امام علی (ع) در آن است عکس بگیر', ok: ['najaf'] },
          { q: 'از شهری که «بین‌الحرمین» دارد عکس بگیر', ok: ['karbala'] },
          { q: 'از یکی از شهرهای کنار چاه‌های نفت (روی نقشهٔ کتاب) عکس بگیر', ok: ['mosul', 'kirkuk'] },
          { q: 'از شهر مقدس کاظمین عکس بگیر', ok: ['kazimayn'] },
          { q: 'از شهر مقدس سامرا عکس بگیر', ok: ['samarra'] }
        ]);
        ctx.setPad([{ key: 'up', label: '▲', aria: 'بالا' }, { key: 'left', label: '◀', aria: 'چپ' }, { key: 'down', label: '▼', aria: 'پایین' }, { key: 'right', label: '▶', aria: 'راست' }, { key: 'act', label: '📸 عکس', aria: 'عکس بگیر', cls: 'is-hot' }]);
        ctx.phase('مرحلهٔ ۲ از ۲: عکاسی از شهرها');
        ctx.progress(0, 'عکس ۱', 'عکس ۶');
        ctx.after(2.2, nextTarget);
      }
      let shotDone = 0;
      function nextTarget() {
        target = targets.shift();
        if (!target) { ctx.goal(); ctx.after(0.4, () => ctx.win()); return; }
        tt = 16;
        banner('📸 ' + esc(target.q), 60000, 'is-q');
      }
      ctx.onTap((x, y) => { if (phase === 1 && Math.hypot(x - drone.x, y - drone.y) < 7) ctx.press('act'); });
      return {
        update(dt) {
          let ax = 0, ay = 0;
          if (ctx.keys.left) ax -= 1; if (ctx.keys.right) ax += 1; if (ctx.keys.up) ay -= 1; if (ctx.keys.down) ay += 1;
          if (ctx.pointer.down) { const dx = ctx.pointer.x - drone.x, dy = ctx.pointer.y - drone.y, d = Math.hypot(dx, dy); if (d > 1.5) { ax = dx / Math.max(d, 6); ay = dy / Math.max(d, 6); } }
          vx = (vx + ax * 160 * dt) * Math.pow(0.04, dt); vy = (vy + ay * 160 * dt) * Math.pow(0.04, dt);
          drone.rot = clamp(vx * 0.6, -14, 14);
          drone.set(clamp(drone.x + vx * dt, 4, 156), clamp(drone.y + vy * dt, 4, 96));
          if (phase === 0) {
            const nx = path[di];
            if (nx && Math.hypot(nx.x - drone.x, nx.y - drone.y) < 4.2) {
              ctx.score(5, nx.x, nx.y - 4, '💧');
              di++;
              if (!saidE && path[di]?.r === 'فرات') { saidE = true; drone.set(path[di].x, path[di].y - 6); vx = vy = 0; banner('🛸 آفرین! حالا برو سراغ رود <b>فرات</b> از شمال غرب', 2600); ctx.phase('مرحلهٔ ۱ از ۲: رود فرات را دنبال کن'); }
              if (di >= path.length) { toCities(); return; }
              showDrops();
            }
            ctx.progress(di / path.length);
            return;
          }
          if (!target) return;
          tt -= dt; shotCool -= dt;
          if (tt <= 0) { ctx.hurt(drone.x, drone.y, 'وقت عکس تمام شد! سراغ عکس بعدی برو'); if (ctx.lives > 0) nextTarget(); return; }
          if (ctx.pressed('act') && shotCool <= 0) {
            shotCool = 0.4;
            ctx.flash('is-flash');
            const cands = CITY_SET.map((id) => ({ id, p: toS(A.CITIES[id].lat, A.CITIES[id].lon) })).map((o) => ({ ...o, d: Math.hypot(o.p.x - drone.x, o.p.y - drone.y) })).filter((o) => o.d <= 6).sort((a, b) => a.d - b.d);
            /* بغداد و کاظمین روی نقشه کنار هم‌اند: اگر شهر خواسته‌شده در تیررس است، همان حساب می‌شود */
            const near = cands.find((o) => target.ok.includes(o.id)) || cands[0] || { d: 99 };
            if (near.d > 6) { ctx.popup(drone.x, drone.y - 5, 'این‌جا شهری نیست!', 'is-bad'); return; }
            if (target.ok.includes(near.id)) {
              shotDone++; ctx.score(20 + Math.round(tt), near.p.x, near.p.y - 5, '📸 ' + A.CITIES[near.id].name);
              ctx.progress(shotDone / 6);
              banner(`✔ ${A.CITIES[near.id].name}!`, 1000, 'is-good');
              target = null;
              ctx.after(1, nextTarget);
            } else ctx.hurt(near.p.x, near.p.y, `این «${A.CITIES[near.id].name}» است. ${esc(target.q)}`);
          }
        }
      };
    }
  };

  /* ═════════ ۷) آشپز ۴۰ درجه ═════════ */
  GAMES.iraqlife = {
    title: 'آشپز گرمای ۴۰ درجه',
    hook: 'تابستان عراق از ۴۰ درجه هم داغ‌تر است! مواد <b>المطبّک</b> و <b>شیرینی عراقی</b> را در دیگ بگیر و با آب خنک، دماسنج را پایین نگه دار.',
    how: [['◀ ▶', 'دیگ را چپ و راست ببر (یا بکش)'], ['سفارش', 'فقط مواد غذای سفارش را بگیر'], ['دماسنج', 'مادهٔ اشتباه دیگ را داغ می‌کند؛ آب خنکش می‌کند. اگر دماسنج پر شود یک جان کم می‌شود']],
    goals: 3,
    winTitle: 'آشپز عراقی شدی! 🍲',
    facts: ['المطبّک غذای عراقی از گوشت و برنج است؛ شیرینی عراقی از آرد، روغن، شکر، خرما و کنجد.', 'تابستان عراق گرم و خشک است و دما از ۴۰ درجه بالاتر می‌رود.', 'بیشتر درآمد عراق از فروش نفت است و خرما محصول مهم کشاورزی‌اش است.'],
    start(ctx) {
      const { add, banner } = ctx;
      const DISHES = [
        { name: 'المطبّک', need: ['meat', 'rice'] },
        { name: 'شیرینی عراقی', need: ['flour', 'oilc', 'sugar', 'date', 'sesame'] },
        { name: 'المطبّک', need: ['meat', 'rice', 'meat', 'rice'] }
      ];
      const NAMES = { meat: 'گوشت', rice: 'برنج', flour: 'آرد', oilc: 'روغن', sugar: 'شکر', date: 'خرما', sesame: 'کنجد' };
      ctx.setBg('<div class="sp-sky sp-sky-hot"></div><div class="sp-sun is-hot"></div><div class="sp-kitchen"></div>', 'is-hot');
      [[14, 70], [148, 72]].forEach(([x, y]) => add(svg(A.palm(0, 40, 0.8), '-40 -50 80 100'), { x, y, w: 18, h: 26 }));
      const pot = add(svg(POT, '-62 -20 124 64'), { x: 80, y: 88, w: 22, h: 11, cls: 'sp-player' });
      const thermo = add('<div class="sp-thermo"><i></i><b>°</b></div>', { x: 8, y: 34, w: 6, h: 44 });
      const order = add('<div class="sp-order"></div>', { x: 132, y: 16, w: 50, h: 22 });
      let dish = 0, have = [], heat = 0.2, spawn = 0.4, items = [];
      ctx.setPad(LEFTRIGHT);
      function paintOrder() {
        const D2 = DISHES[dish];
        const left = D2.need.slice(); have.forEach((h) => { const i = left.indexOf(h); if (i >= 0) left.splice(i, 1); });
        order.el.innerHTML = `<div class="sp-order"><b>🧾 سفارش: ${esc(D2.name)}</b><span>${D2.need.map((n, i) => { const done = have.filter((h) => h === n).length > D2.need.slice(0, i).filter((x) => x === n).length; return `<i class="${done ? 'ok' : ''}" title="${NAMES[n]}">${A.good(n)}</i>`; }).join('')}</span></div>`;
        return left;
      }
      paintOrder();
      ctx.phase(`غذای ۱ از ۳: ${DISHES[0].name}`);
      ctx.progress(0, 'سفارش ۱', 'سفارش ۳');
      banner('🍲 سفارش اول: <b>المطبّک</b> از گوشت و برنج! بقیهٔ مواد را نگیر', 2800);
      return {
        update(dt) {
          if (dish >= DISHES.length) return;
          let mv = 0;
          if (ctx.keys.left) mv -= 1; if (ctx.keys.right) mv += 1;
          let x = pot.x + mv * 80 * dt;
          if (ctx.pointer.down) x += clamp(ctx.pointer.x - x, -110 * dt, 110 * dt);
          pot.set(clamp(x, 16, 144), 88);
          heat += dt * 0.034;
          thermo.el.querySelector('i').style.height = (heat * 100).toFixed(1) + '%';
          thermo.el.classList.toggle('is-hot', heat > 0.75);
          if (heat >= 1) { heat = 0.35; ctx.hurt(10, 30, '🥵 بالای ۴۰ درجه! آب بگیر تا خنک شوی'); if (ctx.lives <= 0) return; }
          spawn -= dt;
          if (spawn <= 0) {
            const D2 = DISHES[dish];
            const r = Math.random();
            let kind;
            if (r < 0.14) kind = 'water'; else if (r < 0.2) kind = 'barrel';
            else if (r < 0.62) kind = pick(paintOrder().length ? paintOrder() : D2.need);
            else kind = pick(Object.keys(NAMES));
            const html = kind === 'water' ? svg(BOTTLE) : kind === 'barrel' ? svg(BARREL) : `<div class="sp-good-ic">${A.good(kind)}</div>${label(NAMES[kind], 'is-mini')}`;
            items.push(add(html, { x: rand(22, 138), y: -8, w: 12, h: 13, data: { kind, vy: rand(26, 34) + dish * 4 } }));
            spawn = rand(0.5, 0.8);
          }
          for (const it of items) {
            if (!it.alive) continue;
            it.y += it.vy * dt; it.upd();
            if (it.y > 106) { it.remove(); continue; }
            if (Math.abs(it.y - 84) < 5 && Math.abs(it.x - pot.x) < 10) {
              it.remove();
              if (it.kind === 'water') { heat = Math.max(0, heat - 0.35); ctx.score(5, it.x, it.y, '💧 خنک شد'); continue; }
              if (it.kind === 'barrel') { ctx.score(25, it.x, it.y, '🛢 درآمد نفت +۲۵'); continue; }
              const left = paintOrder();
              if (left.includes(it.kind)) {
                have.push(it.kind); ctx.score(10, it.x, it.y, NAMES[it.kind]);
                if (!paintOrder().length) {
                  ctx.goal(); ctx.score(30, 132, 30, '🍽 +۳۰');
                  banner(`✔ ${esc(DISHES[dish].name)} آماده شد!`, 1800, 'is-good');
                  dish++; have = [];
                  ctx.progress(dish / 3);
                  if (dish >= 3) { items.forEach((q) => q.remove()); ctx.after(0.8, () => ctx.win()); return; }
                  paintOrder();
                  ctx.phase(`غذای ${fa(dish + 1)} از ۳: ${DISHES[dish].name}`);
                  if (dish === 1) banner('🍯 سفارش دوم: <b>شیرینی عراقی</b>؛ آرد، روغن، شکر، خرما و کنجد', 3000);
                }
              } else { heat = Math.min(0.97, heat + 0.2); ctx.miss(it.x, it.y, `«${NAMES[it.kind]}» ${have.includes(it.kind) && DISHES[dish].need.includes(it.kind) ? 'به اندازهٔ کافی داری' : 'جزو ' + esc(DISHES[dish].name) + ' نیست'}! دیگ داغ‌تر شد 🔥`); }
            }
          }
          items = items.filter((q) => q.alive);
        }
      };
    }
  };

  /* ═════════ ۸) فانوس‌های تاریخ ═════════ */
  GAMES.najaf = {
    title: 'فانوس‌های تاریخ نجف',
    hook: 'شب نجف است و فانوس‌های تاریخ به آسمان می‌روند! هر کدام یک رویداد است؛ آن‌ها را <b>به ترتیب درست</b> بترکان.',
    how: [['لمس یا عدد', 'روی فانوسِ رویدادِ بعدی بزن (یا شمارهٔ رویش را بزن)'], ['اشتباه', 'فانوس اشتباه = یک جان کم'], ['۳ دور', 'زیارت نجف، خلفای راشدین، ماجرای صفین']],
    goals: 3,
    winTitle: 'تاریخ‌دان نجف شدی! 🏮',
    facts: ['زائران نجف غسل زیارت می‌کنند، وضو می‌گیرند و در حرم نماز می‌خوانند.', 'خلفای راشدین به ترتیب: ابوبکر، عمر، عثمان و امام علی (ع).', 'در صفین با نیرنگ عمروعاص قرآن‌ها بر سر نیزه رفت، ابوموسی فریب خورد و بعد خوارج در نهروان شکست خوردند.'],
    start(ctx) {
      const { add, banner } = ctx;
      const ROUNDS = [
        { name: 'زیارت در نجف', list: ['غسل زیارت', 'وضو', 'نماز در حرم'] },
        { name: 'خلفای راشدین', list: ['ابوبکر', 'عمر', 'عثمان', 'امام علی (ع)'] },
        { name: 'ماجرای صفین', list: ['قرآن‌ها بر سر نیزه', 'انتخاب دو نماینده', 'فریب ابوموسی', 'تشکیل خوارج', 'جنگ نهروان'] }
      ];
      const COLORS = ['#fbbf24', '#fb923c', '#f472b6', '#a78bfa', '#34d399'];
      ctx.setBg('<div class="sp-sky sp-sky-night"></div><div class="sp-starsky"></div>', 'is-night');
      add(svg(A.shrine(0, 30, 1), '-90 -120 180 160'), { x: 80, y: 86, w: 44, h: 38, cls: 'sp-shrine-bg' });
      let r = 0, idx = 0, lan = [], spawnQ = [];
      function startRound() {
        lan.forEach((l) => l.remove()); lan = [];
        const R = ROUNDS[r];
        idx = 0;
        const order = shuffle(R.list.map((_, i) => i));
        order.forEach((i, j) => {
          const s = add(svg(LANTERN(COLORS[i % COLORS.length]), '-28 -48 56 84') + `<span class="sp-lantern-t">${esc(R.list[i])}</span>`, { x: 18 + (j * 124 / Math.max(1, order.length - 1)), y: 70 + (j % 2) * 16 + rand(0, 8), w: 16, h: 22, cls: 'sp-lantern', data: { i, vy: rand(4.5, 6.5), sway: rand(0, 6) } });
          lan.push(s);
        });
        ctx.setPad(R.list.map((_, i) => ({ key: 'k' + (i + 1), label: fa(i + 1), aria: 'فانوس شمارهٔ ' + fa(i + 1) })));
        lan.forEach((l, j) => l.el.insertAdjacentHTML('beforeend', `<em class="sp-lantern-n">${fa(j + 1)}</em>`));
        ctx.phase(`دور ${fa(r + 1)} از ۳: ${R.name}`);
        ctx.progress(0, R.list[0], R.list[R.list.length - 1]);
        banner(`🏮 دور ${fa(r + 1)}: <b>${esc(R.name)}</b> — فانوس‌ها را به ترتیب بترکان`, 2600);
      }
      function hit(s) {
        const R = ROUNDS[r];
        if (s.i === idx) {
          s.remove(); idx++;
          ctx.score(15, s.x, s.y - 10, '✨ ' + fa(idx));
          ctx.progress(idx / R.list.length);
          if (idx >= R.list.length) {
            ctx.goal();
            r++;
            if (r >= ROUNDS.length) { banner('✔ همهٔ فانوس‌ها به ترتیب درست روشن شد!', 2000, 'is-good'); ctx.after(1.2, () => ctx.win()); return; }
            banner('✔ ترتیب درست: ' + esc(R.list.join(' ← ')), 2600, 'is-good');
            ctx.after(2.6, startRound);
          }
        } else {
          s.pop('is-no');
          ctx.hurt(s.x, s.y, `اول «<b>${esc(R.list[idx])}</b>» است`);
        }
      }
      ctx.onTap((x, y) => { const s = lan.find((l) => l.alive && Math.abs(l.x - x) < 9 && Math.abs(l.y - y) < 12); if (s) hit(s); });
      startRound();
      return {
        update(dt) {
          for (const [j, l] of lan.entries()) {
            if (!l.alive) continue;
            l.y -= l.vy * dt;
            l.sway += dt;
            l.x += Math.sin(l.sway * 1.4) * 3 * dt;
            if (l.y < 26) { l.y = 98; l.pop(); }
            l.upd();
            if (ctx.pressed('k' + (j + 1))) hit(l);
          }
        }
      };
    }
  };

  /* ═════════ ۹) موکب اربعین ═════════ */
  GAMES.karbala = {
    title: 'موکب اربعین',
    hook: 'اربعین است و زائرها پیاده به سوی <b>کربلا</b> می‌روند. در موکبت به هر زائر همان چیزی را بده که می‌خواهد، قبل از این‌که صبرش تمام شود!',
    how: [['آب نان خرما', 'دکمهٔ چیزی را که زائر می‌خواهد بزن (یا کلید ۱، ۲، ۳)'], ['صبر', 'حلقهٔ صبر زائر را ببین؛ دیر نکن'], ['۱۵ زائر', 'به ۱۵ زائر پذیرایی کن تا به بین‌الحرمین برسی']],
    goals: 15,
    winTitle: 'رسیدیم به بین‌الحرمین! 🕌',
    facts: ['در اربعین (چهلمین روز) زائران پیاده به کربلا می‌روند و موکب‌های عراقی از آن‌ها پذیرایی می‌کنند.', 'بین‌الحرمین میان حرم امام حسین (ع) و حرم حضرت ابوالفضل (ع) است.', 'عاشورا روز دهم محرم سال ۶۱ هجری در کربلا رخ داد.'],
    start(ctx) {
      const { add, banner } = ctx;
      const NEEDS = [{ k: 'k1', id: 'water', name: 'آب', ic: svg(BOTTLE) }, { k: 'k2', id: 'bread', name: 'نان', ic: svg(BREAD) }, { k: 'k3', id: 'date', name: 'خرما', ic: A.good('date') }];
      ctx.setBg('<div class="sp-sky sp-sky-dusk"></div><div class="sp-road-k"></div>', 'is-dusk');
      add(svg(A.shrine(-70, 30, 0.8) + A.shrine(70, 30, 0.8, { color: '#16a34a', color2: '#bbf7d0' }), '-140 -110 280 150'), { x: 26, y: 40, w: 46, h: 26, cls: 'sp-shrine-bg' });
      add(svg('<rect x="-50" y="-30" width="100" height="60" rx="6" fill="#16a34a"/><path d="M-56 -30h112l-12 -18h-88Z" fill="#dc2626"/><path d="M-56 -30h112" stroke="#fde68a" stroke-width="4"/><rect x="-40" y="0" width="80" height="20" rx="4" fill="#fde68a"/>', '-60 -52 120 86') + label('موکب', 'is-mini'), { x: 84, y: 60, w: 26, h: 18 });
      ctx.setPad(NEEDS.map((n, i) => ({ key: n.k, label: `${n.ic}<span>${fa(i + 1)}. ${n.name}</span>`, aria: n.name, cls: 'is-serve' })));
      let served = 0, cur = null, queue = [], spawn = 0.4, walkers = [];
      ctx.phase('زائر ۰ از ۱۵');
      ctx.progress(0, 'موکب', 'بین‌الحرمین');
      banner('🚶 اربعین یعنی <b>چهلمین روز</b>. زائرها پیاده به کربلا می‌روند؛ پذیرایی کن!', 3000);
      function newPilgrim() {
        const need = pick(NEEDS);
        const s = add(svg(P(pick(['#1f2937', '#334155', '#0f172a', '#7f1d1d']), { scarf: Math.random() < 0.5 ? '#111827' : '' }), '-12 -20 24 32') + `<div class="sp-need"><i>${need.ic}</i><svg class="sp-ring" viewBox="0 0 36 36"><circle cx="18" cy="18" r="15"/></svg></div>`, { x: 168, y: 76, w: 7, h: 10, data: { need, wait: Math.max(2.4, 5 - served * 0.17), max: 0, state: 'come' } });
        s.max = s.wait;
        queue.push(s);
      }
      function serve(k) {
        if (!cur || cur.state !== 'wait') return;
        if (cur.need.k === k) {
          served++; ctx.goal();
          ctx.score(10 + Math.round(cur.wait * 3), cur.x, cur.y - 14, '❤ +' + fa(10 + Math.round(cur.wait * 3)));
          cur.state = 'go'; cur.el.querySelector('.sp-need')?.remove();
          walkers.push(cur); cur = null;
          ctx.phase(`زائر ${fa(served)} از ۱۵`);
          ctx.progress(served / 15);
          if (served === 6) banner('🕌 عاشورا: دهم محرم سال <b>۶۱</b> هجری، در کربلا', 2600);
          if (served === 11) banner('🕌 نزدیک شدیم! حرم امام حسین (ع) و حضرت ابوالفضل (ع) روبه‌روی هم‌اند', 2600);
          if (served >= 15) { banner('✨ به <b>بین‌الحرمین</b> رسیدیم: میان دو حرم!', 2400, 'is-good'); ctx.after(1.6, () => ctx.win()); }
        } else {
          cur.wait -= 1; cur.pop('is-no');
          ctx.popup(cur.x, cur.y - 14, `${cur.need.name} می‌خواهد!`, 'is-bad');
          ctx.sound('err');
        }
      }
      ctx.onTap((x, y) => { void x; void y; });
      return {
        update(dt) {
          NEEDS.forEach((n) => { if (ctx.pressed(n.k)) serve(n.k); });
          spawn -= dt;
          if (spawn <= 0 && queue.length < 3 && served + queue.length + (cur ? 1 : 0) < 15) { newPilgrim(); spawn = rand(1.0, 1.8); }
          queue.forEach((s, i) => { const tx = 102 + i * 12; if (s.x > tx) { s.x -= 30 * dt; s.upd(); } });
          if (!cur && queue.length && queue[0].x <= 103) { cur = queue.shift(); cur.state = 'wait'; cur.el.classList.add('is-asking'); cur.set(96, 76); }
          if (cur) {
            cur.wait -= dt;
            const ring = cur.el.querySelector('.sp-ring circle');
            if (ring) ring.style.strokeDashoffset = (94 * (1 - Math.max(0, cur.wait) / cur.max)).toFixed(1);
            if (cur.wait <= 0) {
              const s = cur; cur = null; s.state = 'go'; s.el.querySelector('.sp-need')?.remove(); s.el.classList.add('is-sad'); walkers.push(s);
              ctx.hurt(s.x, s.y - 12, '⏳ زائر خسته شد و رفت! تندتر پذیرایی کن');
            }
          }
          for (const w of walkers) { if (!w.alive) continue; w.x -= 26 * dt; w.upd(); if (w.x < 40) w.remove(); }
          walkers = walkers.filter((w) => w.alive);
        }
      };
    }
  };

  root.SafarPlay = { mount, GAMES, ids: Object.keys(GAMES) };
})(typeof window !== 'undefined' ? window : globalThis);
