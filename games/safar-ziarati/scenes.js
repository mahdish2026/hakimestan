/* سفر زیارتی — صحنه‌های زندهٔ درسنامه (دو صحنه برای هر ایستگاه)
   SafarScenes.mount(el, kind, mode, hooks) ← { destroy() }
   hooks: { sound(kind), mission() } — mission وقتی صدا زده می‌شود که همهٔ کارهای مأموریت گام انجام شود.
   این فایل: ابزارهای مشترک (کشیدن/زدن کارت، مرتب‌کننده، چیننده، وصل‌کننده) + ایستگاه‌های درس ۱۴ و ۱۵ */
(function (root) {
  'use strict';

  const A = root.SafarArt;
  const D = root.SafarData;
  const { fa, esc, P, R2 } = A;
  const reduce = () => root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const REG = root.SafarScenes = root.SafarScenes || { kinds: {} };
  const NS = 'http://www.w3.org/2000/svg';

  /* ───── ابزارهای مشترک ───── */
  function checks(el, items, hooks) {
    const box = document.createElement('ul');
    box.className = 'jg-checks';
    box.setAttribute('aria-label', 'کارهای مأموریت');
    box.innerHTML = items.map((t, i) => `<li data-ck="${i}"><span class="jg-ck-box" aria-hidden="true"></span><span>${t}</span></li>`).join('');
    el.appendChild(box);
    const done = new Set();
    let fired = false;
    return {
      set(i) {
        if (i == null || i < 0 || done.has(i)) return false;
        done.add(i);
        const li = box.querySelector(`[data-ck="${i}"]`);
        li?.classList.add('on');
        li?.setAttribute('aria-label', 'انجام شد');
        hooks.sound?.('coin');
        if (!fired && done.size === items.length) { fired = true; setTimeout(() => hooks.mission?.(), 450); }
        return true;
      },
      has: (i) => done.has(i),
      get size() { return done.size; },
      get all() { return done.size === items.length; }
    };
  }
  function say(el, html, cls) {
    const b = el.querySelector('.jg-say');
    if (!b) return;
    b.className = 'jg-say ' + (cls || '');
    b.innerHTML = html;
    b.classList.remove('is-pop'); void b.offsetWidth; b.classList.add('is-pop');
  }
  function fireworks(svg, x, y, n = 14) {
    if (!svg || reduce()) return;
    const g = document.createElementNS(NS, 'g');
    g.setAttribute('class', 'jg-burst');
    g.setAttribute('transform', `translate(${x} ${y})`);
    const cols = ['#fde047', '#f472b6', '#38bdf8', '#4ade80', '#fb923c'];
    g.innerHTML = Array.from({ length: n }, (_, i) => `<circle r="4" fill="${cols[i % cols.length]}" style="--a:${(360 / n) * i}deg;--d:${40 + (i % 3) * 16}px"/>`).join('');
    svg.appendChild(g);
    setTimeout(() => g.remove(), 1100);
  }
  function confetti(host) {
    if (!host || reduce()) return;
    const box = document.createElement('div');
    box.className = 'sz-confetti';
    box.innerHTML = Array.from({ length: 22 }, (_, i) => `<i style="--x:${(i * 37) % 100}%;--d:${(i % 5) * 0.12}s;--c:${['#f59e0b', '#22c55e', '#3b82f6', '#ec4899', '#a855f7'][i % 5]}"></i>`).join('');
    host.appendChild(box);
    setTimeout(() => box.remove(), 1800);
  }
  const keyAct = (node, fn) => {
    node.addEventListener('click', fn);
    if (node.tagName !== 'BUTTON') node.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(e); } });
  };
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  /* زمان‌بند هر صحنه: با destroy همه پاک می‌شوند؛ در «حرکت کم» انیمیشن‌ها فوری تمام می‌شوند */
  function clock() {
    const ids = [];
    return {
      later(fn, ms) { if (reduce()) { fn(); return; } ids.push(setTimeout(fn, ms)); },
      anim(ms, step, done) {
        if (reduce()) { step(1); done?.(); return; }
        const t0 = Date.now();
        const id = setInterval(() => { const t = Math.min(1, (Date.now() - t0) / ms); step(t); if (t >= 1) { clearInterval(id); done?.(); } }, 30);
        ids.push(id);
      },
      clear() { ids.forEach((i) => { clearTimeout(i); clearInterval(i); }); ids.length = 0; }
    };
  }
  const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
  /* نقطه‌ای روی کمان A.arc (همان فرمول) */
  function arcAt(a, b, bend, t) {
    const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1];
    const c = [mx - dy * bend, my + dx * bend];
    const u = 1 - t;
    return [R2(u * u * a[0] + 2 * u * t * c[0] + t * t * b[0]), R2(u * u * a[1] + 2 * u * t * c[1] + t * t * b[1])];
  }

  /* ───── کارت‌ها: انتخاب با زدن یا کشیدن و رها کردن روی [data-drop] ─────
     cfg: { scene, tray, label(i), attempt(i, dropEl) → void, hint } */
  function cards(el, cfg) {
    const { scene, tray } = cfg;
    let sel = null;
    const select = (i) => {
      sel = i;
      tray.querySelectorAll('.sz-chip').forEach((c) => c.setAttribute('aria-pressed', String(Number(c.dataset.chip) === i)));
      scene.classList.toggle('is-armed', i != null);
    };
    tray.addEventListener('pointerdown', (e) => {
      const chip = e.target.closest('.sz-chip'); if (!chip || chip.disabled) return;
      const i = Number(chip.dataset.chip);
      const sx = e.clientX, sy = e.clientY;
      let ghost = null, moved = false;
      const mv = (ev) => {
        if (!moved && Math.hypot(ev.clientX - sx, ev.clientY - sy) > 8) {
          moved = true;
          ghost = chip.cloneNode(true); ghost.className = 'sz-chip jg-ghost'; ghost.removeAttribute('data-chip');
          document.body.appendChild(ghost);
          chip.classList.add('is-dragging');
        }
        if (ghost) {
          ghost.style.left = ev.clientX + 'px'; ghost.style.top = ev.clientY + 'px';
          const t = document.elementFromPoint(ev.clientX, ev.clientY)?.closest?.('[data-drop]');
          scene.querySelectorAll('[data-drop].is-over').forEach((b) => b !== t && b.classList.remove('is-over'));
          if (t && scene.contains(t)) t.classList.add('is-over');
        }
      };
      const upH = (ev) => {
        root.removeEventListener('pointermove', mv); root.removeEventListener('pointerup', upH); root.removeEventListener('pointercancel', upH);
        chip.classList.remove('is-dragging');
        scene.querySelectorAll('[data-drop].is-over').forEach((b) => b.classList.remove('is-over'));
        if (ghost) {
          ghost.remove();
          const t = document.elementFromPoint(ev.clientX, ev.clientY)?.closest?.('[data-drop]');
          if (t && scene.contains(t)) { cfg.attempt(i, t); select(null); }
          chip.dataset.dragged = '1';
          setTimeout(() => { delete chip.dataset.dragged; }, 50);
        }
      };
      root.addEventListener('pointermove', mv); root.addEventListener('pointerup', upH); root.addEventListener('pointercancel', upH);
    });
    tray.addEventListener('click', (e) => {
      const chip = e.target.closest('.sz-chip'); if (!chip || chip.disabled || chip.dataset.dragged) return;
      cfg.sound?.('tap');
      const i = Number(chip.dataset.chip);
      select(sel === i ? null : i);
      if (sel != null) say(el, `«${esc(cfg.label(sel))}» انتخاب شد؛ ${cfg.hint || 'حالا جای درستش را بزن.'}`);
    });
    scene.querySelectorAll('[data-drop]').forEach((b) => keyAct(b, () => {
      if (b.classList.contains('is-filled')) return;
      if (sel != null) { const i = sel; select(null); cfg.attempt(i, b); } else say(el, 'اول یک کارت را انتخاب کن 👆');
    }));
    return { select, get sel() { return sel; } };
  }
  const chipHtml = (i, label, goodId, cls) => `<button type="button" class="sz-chip ${cls || ''}" data-chip="${i}" aria-pressed="false">${goodId ? `<span class="sz-chip-ic">${A.good(goodId) || A.icon(goodId)}</span>` : ''}<span>${esc(label)}</span></button>`;
  function removeChip(tray, i) {
    const chip = tray.querySelector(`[data-chip="${i}"]`);
    if (!chip) return;
    chip.classList.add('is-gone'); chip.disabled = true;
    setTimeout(() => chip.remove(), 380);
  }
  function shake(node) { if (!node) return; node.classList.remove('jg-shake'); void node.offsetWidth; node.classList.add('jg-shake'); setTimeout(() => node.classList.remove('jg-shake'), 500); }

  /* ───── ۱) مرتب‌کننده در سبدها ─────
     cfg: { cls, art, intro, bins:[{id,label,sub,icon,cls,check}], items:[{label,bin,good,why,hint}], checks, checkFor(bin), doneMsg, done } */
  function sorter(el, cfg, hooks) {
    const order = shuffle(cfg.items.map((_, i) => i));
    el.innerHTML = `<div class="jg-scene sz-sort ${cfg.cls || ''}">
      ${cfg.art || ''}
      <div class="sz-tray" role="group" aria-label="کارت‌ها؛ یک کارت را بزن و بعد سبد درستش را بزن، یا کارت را بکش و روی سبد رها کن">
        ${order.map((i) => chipHtml(i, cfg.items[i].label, cfg.items[i].good)).join('')}
      </div>
      <div class="sz-bins sz-bins-${cfg.bins.length}">${cfg.bins.map((b) => `<button type="button" class="sz-bin ${b.cls || ''}" data-drop="${b.id}">
          <span class="sz-bin-head">${b.icon ? `<span class="sz-bin-ic">${A.good(b.icon) || A.icon(b.icon)}</span>` : ''}<span><b>${esc(b.label)}</b>${b.sub ? `<small>${esc(b.sub)}</small>` : ''}</span></span>
          <span class="sz-bin-items" aria-live="polite"></span></button>`).join('')}</div>
      <div class="jg-say" role="status" aria-live="polite">${cfg.intro || 'یک کارت را بزن و بعد سبد درستش را بزن (یا بکش و رها کن).'}</div>
    </div>`;
    const scene = el.querySelector('.sz-sort');
    const tray = el.querySelector('.sz-tray');
    const ck = checks(scene, cfg.checks || cfg.bins.map((b) => b.check || `همهٔ کارت‌های «${b.label}»`), hooks);
    const left = {};
    cfg.items.forEach((it) => { left[it.bin] = (left[it.bin] || 0) + 1; });
    let placed = 0;
    cards(el, {
      scene, tray, sound: hooks.sound, label: (i) => cfg.items[i].label, hint: 'حالا سبد درستش را بزن.',
      attempt(i, binEl) {
        const it = cfg.items[i];
        const bin = binEl.dataset.drop;
        if (bin === it.bin) {
          placed++; left[bin]--;
          removeChip(tray, i);
          binEl.querySelector('.sz-bin-items')?.insertAdjacentHTML('beforeend', `<span class="sz-mini jg-pop">${it.good ? A.good(it.good) || '' : ''}<span>${esc(it.label)}</span></span>`);
          binEl.classList.remove('is-hit'); void binEl.offsetWidth; binEl.classList.add('is-hit');
          hooks.sound?.('win');
          if (left[bin] === 0) ck.set(cfg.checkFor ? cfg.checkFor(bin) : cfg.bins.findIndex((b) => b.id === bin));
          const all = placed === cfg.items.length;
          say(el, all ? (cfg.doneMsg || '<b>همه درست!</b> آفرین 🎉') : `<b>درست!</b> ${it.why ? esc(it.why) : ''}`, all ? 'is-win' : '');
          if (all) { confetti(scene); cfg.done?.(scene); }
        } else {
          hooks.sound?.('err');
          shake(tray.querySelector(`[data-chip="${i}"]`));
          const name = cfg.bins.find((b) => b.id === bin)?.label || '';
          say(el, `«${esc(it.label)}» مال «${esc(name)}» نیست. ${it.hint ? esc(it.hint) : 'دوباره فکر کن!'}`, 'is-bad');
        }
      }
    });
    return { destroy() {}, scene };
  }

  /* ───── ۲) چیننده: کارت‌ها را در خانه‌های شماره‌دار بچین ─────
     cfg: { cls, art, intro, slots:[{label, tag, side, fixed}], items:[{label, slot, tip}], checks, checkFor(slot), doneMsg, layout:'row'|'col' } */
  function orderer(el, cfg, hooks) {
    const order = shuffle(cfg.items.map((_, i) => i));
    el.innerHTML = `<div class="jg-scene sz-order ${cfg.cls || ''} is-${cfg.layout || 'col'}">
      ${cfg.art || ''}
      <ol class="sz-slots" aria-label="${esc(cfg.slotsLabel || 'خانه‌های ترتیب')}">
        ${cfg.slots.map((s, k) => `<li class="sz-slot-li ${s.side ? 'is-' + s.side : ''}"><span class="sz-slot-tag">${esc(s.tag || fa(k + 1))}</span>${s.fixed
          ? `<div class="sz-slot is-filled is-fixed"><span class="sz-slot-in">${esc(s.fixed)}</span></div>`
          : `<button type="button" class="sz-slot" data-drop="${k}" aria-label="خانهٔ ${esc(s.tag || fa(k + 1))}، خالی"><span class="sz-slot-in">${esc(s.empty || '؟')}</span></button>`}</li>`).join('')}
      </ol>
      <div class="sz-tray" role="group" aria-label="کارت‌ها؛ یک کارت را بزن و بعد خانهٔ درستش را بزن، یا کارت را بکش و در خانه رها کن">
        ${order.map((i) => chipHtml(i, cfg.items[i].label, cfg.items[i].good)).join('')}
      </div>
      <div class="jg-say" role="status" aria-live="polite">${cfg.intro || 'یک کارت را بزن و بعد خانهٔ درستش را بزن.'}</div>
    </div>`;
    const scene = el.querySelector('.sz-order');
    const tray = el.querySelector('.sz-tray');
    const ck = checks(scene, cfg.checks, hooks);
    const need = {};
    cfg.items.forEach((it) => { const c = cfg.checkFor(it.slot); need[c] = (need[c] || 0) + 1; });
    let placed = 0;
    cards(el, {
      scene, tray, sound: hooks.sound, label: (i) => cfg.items[i].label, hint: 'حالا خانهٔ درستش را بزن.',
      attempt(i, slotEl) {
        const it = cfg.items[i];
        const k = Number(slotEl.dataset.drop);
        if (k === it.slot) {
          placed++;
          removeChip(tray, i);
          slotEl.classList.add('is-filled', 'jg-pop');
          slotEl.removeAttribute('data-drop');
          slotEl.setAttribute('aria-label', `خانهٔ ${cfg.slots[k].tag || fa(k + 1)}: ${it.label}`);
          slotEl.querySelector('.sz-slot-in').textContent = it.label;
          hooks.sound?.('win');
          const c = cfg.checkFor(k);
          if (--need[c] === 0) ck.set(c);
          const all = placed === cfg.items.length;
          say(el, all ? (cfg.doneMsg || '<b>همه سر جایشان!</b> آفرین 🎉') : `<b>درست!</b> ${it.tip ? esc(it.tip) : ''}`, all ? 'is-win' : '');
          cfg.place?.(it, k, scene);
          if (all) { confetti(scene); cfg.done?.(scene); }
        } else {
          hooks.sound?.('err');
          shake(slotEl);
          say(el, cfg.wrong ? cfg.wrong(it, k) : `«${esc(it.label)}» جای این خانه نیست. ${it.hint ? esc(it.hint) : 'به ترتیب ماجرا فکر کن!'}`, 'is-bad');
        }
      }
    });
    return { destroy() {}, scene };
  }

  /* ───── ۳) وصل‌کننده: نام را روی جمله‌اش بگذار ─────
     cfg: { cls, intro, names:[{label, key}], clues:[{key, text}], checks, checkFor(key), extraMsg, doneMsg } */
  function matcher(el, cfg, hooks) {
    const order = shuffle(cfg.names.map((_, i) => i));
    el.innerHTML = `<div class="jg-scene sz-match ${cfg.cls || ''}">
      ${cfg.art || ''}
      <div class="sz-tray" role="group" aria-label="نام‌ها؛ یک نام را بزن و بعد جملهٔ مربوط به آن را بزن">${order.map((i) => chipHtml(i, cfg.names[i].label, cfg.names[i].icon)).join('')}</div>
      <ul class="sz-clues">${cfg.clues.map((c) => `<li><button type="button" class="sz-clue" data-drop="${c.key}"><span class="sz-clue-t">${esc(c.text)}</span><span class="sz-clue-ans" aria-live="polite"></span></button></li>`).join('')}</ul>
      <div class="jg-say" role="status" aria-live="polite">${cfg.intro || 'یک نام را بزن، بعد جمله‌ای را که دربارهٔ اوست بزن.'}</div>
    </div>`;
    const scene = el.querySelector('.sz-match');
    const tray = el.querySelector('.sz-tray');
    const ck = checks(scene, cfg.checks, hooks);
    const need = {};
    cfg.clues.forEach((c) => { const k = cfg.checkFor(c.key); need[k] = (need[k] || 0) + 1; });
    let placed = 0;
    cards(el, {
      scene, tray, sound: hooks.sound, label: (i) => cfg.names[i].label, hint: 'حالا جملهٔ مربوط به او را بزن.',
      attempt(i, clueEl) {
        const n = cfg.names[i];
        const key = clueEl.dataset.drop;
        if (n.key === key) {
          placed++;
          removeChip(tray, i);
          clueEl.classList.add('is-filled', 'jg-pop');
          clueEl.removeAttribute('data-drop');
          clueEl.querySelector('.sz-clue-ans').textContent = n.label;
          hooks.sound?.('win');
          const k = cfg.checkFor(key);
          if (--need[k] === 0) ck.set(k);
          const all = placed === cfg.clues.length;
          if (all) {
            tray.querySelectorAll('.sz-chip').forEach((c) => { c.disabled = true; c.classList.add('is-extra'); });
            confetti(scene);
          }
          say(el, all ? (cfg.doneMsg || '<b>همه وصل شد!</b> 🎉') : `<b>درست!</b> «${esc(n.label)}»: ${esc(cfg.clues.find((c) => c.key === key).text)}`, all ? 'is-win' : '');
        } else {
          hooks.sound?.('err');
          shake(clueEl);
          say(el, n.key ? `«${esc(n.label)}» مال این جمله نیست؛ دوباره بخوان.` : (cfg.extraMsg ? cfg.extraMsg(n) : `«${esc(n.label)}» در این کاربرگه جمله‌ای ندارد.`), 'is-bad');
        }
      }
    });
    return { destroy() {}, scene };
  }

  /* ───── ۴) پرسش کوتاه داخل صحنه ───── */
  function quiz(host, q, onRight, onWrong) {
    const opts = shuffle(q.options.map((t, i) => ({ t, ok: i === 0 })));
    host.innerHTML = `<div class="sz-quiz"><p class="sz-quiz-q">${esc(q.q)}</p><div class="sz-quiz-ops">${opts.map((o, i) => `<button type="button" class="sz-op" data-op="${i}">${esc(o.t)}</button>`).join('')}</div></div>`;
    host.querySelectorAll('[data-op]').forEach((b) => b.addEventListener('click', () => {
      const o = opts[Number(b.dataset.op)];
      if (o.ok) { b.classList.add('is-right'); host.querySelectorAll('[data-op]').forEach((x) => (x.disabled = true)); onRight?.(); } else { b.classList.add('is-wrong'); b.disabled = true; onWrong?.(o.t); }
    }));
  }

  /* ════════════ ایستگاه ۱: سفر حج ════════════ */
  REG.kinds.hajj = function (el, mode, hooks) {
    if (mode === 1) return peninsulaScene(el, hooks);
    const T = clock();
    el.innerHTML = `<div class="jg-scene sz-journey">
      <div class="sz-view" id="szView"></div>
      <div class="sz-steps" role="group" aria-label="مرحله‌های سفر حج">
        <button type="button" class="btn-primary sz-step" data-step="0">✈️ ۱. پرواز تا جده</button>
        <button type="button" class="btn-soft sz-step" data-step="1" disabled>🚌 ۲. از بیابان تا مکه</button>
        <button type="button" class="btn-soft sz-step" data-step="2" disabled>🕋 ۳. طواف خانهٔ کعبه</button>
      </div>
      <div class="jg-say" role="status" aria-live="polite">سفر از ایران شروع می‌شود. دکمهٔ «پرواز تا جده» را بزن! ✈️</div>
    </div>`;
    const scene = el.querySelector('.sz-journey');
    const view = el.querySelector('#szView');
    const ck = checks(scene, ['فرود در فرودگاه جده', 'رفتن از میان بیابان به مکه', 'طواف خانهٔ کعبه'], hooks);
    let busy = false;
    const btn = (k) => el.querySelector(`[data-step="${k}"]`);
    const unlock = (k) => { const b = btn(k); if (b) { b.disabled = false; b.className = 'btn-primary sz-step'; } const p = btn(k - 1); if (p) p.className = 'btn-soft sz-step is-done'; };
    const a = P('arabia', 35.69, 51.39), b = P('arabia', 21.49, 39.19);
    function mapView() {
      view.innerHTML = A.arabiaMap({ label: 'نقشهٔ سفر حج: از تهران تا جده', view: '170 60 540 460', cities: ['tehran', 'jeddah', 'mecca', 'medina'], labels: ['saudi', 'iran', 'iraq'], flight: true, extra: `<g class="sz-fly-plane" transform="translate(${a[0]} ${a[1]})">${A.plane(0, 0, 1.3, 0)}</g>` });
    }
    mapView();
    function fly() {
      const svg = view.querySelector('svg'), pl = svg.querySelector('.sz-fly-plane');
      T.anim(2600, (t) => {
        const e = ease(t), p = arcAt(a, b, -0.18, e), q = arcAt(a, b, -0.18, Math.min(1, e + 0.02));
        const rot = Math.atan2(q[1] - p[1], q[0] - p[0]) * 180 / Math.PI;
        pl.setAttribute('transform', `translate(${p[0]} ${p[1]}) rotate(${R2(rot)})`);
      }, () => {
        fireworks(svg, b[0], b[1]);
        ck.set(0); unlock(1); busy = false;
        say(el, '<b>در فرودگاه جده فرود آمدیم!</b> جده کنار دریای سرخ است. حالا باید با اتوبوس به مکه برویم. 🚌');
      });
    }
    function desert() {
      view.innerHTML = `<svg class="sz-svg sz-desert" viewBox="0 0 800 340" role="img" aria-label="جادهٔ بیابانی از جده تا مکه">
        <defs><linearGradient id="szDs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fde68a"/><stop offset="1" stop-color="#fff7ed"/></linearGradient></defs>
        <rect width="800" height="340" fill="url(#szDs)"/><circle cx="660" cy="70" r="36" fill="#fb923c" opacity=".85"/>
        <path d="M0 210q120-50 250-10t260-20 290 10V340H0Z" fill="#f5c76a"/><path d="M0 250q180-30 400 0t400-10V340H0Z" fill="#eab308" opacity=".55"/>
        <rect x="0" y="262" width="800" height="34" fill="#57534e"/><path d="M0 279h800" stroke="#fde047" stroke-width="3" stroke-dasharray="22 18"/>
        <g transform="translate(70 210)"><rect x="-4" y="0" width="6" height="52" fill="#78350f"/><rect x="-36" y="-30" width="70" height="30" rx="5" fill="#15803d"/><text x="0" y="-9" text-anchor="middle" class="sz-sign">جده</text></g>
        <g transform="translate(730 210)"><rect x="-4" y="0" width="6" height="52" fill="#78350f"/><rect x="-36" y="-30" width="70" height="30" rx="5" fill="#15803d"/><text x="0" y="-9" text-anchor="middle" class="sz-sign">مکه</text></g>
        ${A.camel(300, 214, 0.9)}${A.palm(560, 232, 0.7)}
        <g class="sz-bus-go" transform="translate(110 262)">${A.bus(0, -14, 1.4)}</g>
      </svg>`;
    }
    function drive() {
      const g = view.querySelector('.sz-bus-go');
      T.anim(2400, (t) => g.setAttribute('transform', `translate(${R2(110 + 560 * ease(t))} 262)`), () => {
        ck.set(1); unlock(2); busy = false;
        say(el, '<b>رسیدیم به مکه!</b> پدر سارا گفت: «تمام راه، بیابان بود.» حالا به مسجدالحرام می‌رویم. 🕋');
        T.later(haram, 600);
      });
    }
    function haram() {
      const ring = Array.from({ length: 16 }, (_, i) => { const ang = (i / 16) * Math.PI * 2; return A.person(R2(Math.cos(ang) * 120), R2(Math.sin(ang) * 70), ['#f8fafc', '#e2e8f0'][i % 2], 1.05, { head: '#fcd9b6' }); }).join('');
      view.innerHTML = `<svg class="sz-svg sz-haram" viewBox="0 0 800 380" role="img" aria-label="مسجدالحرام و خانهٔ کعبه؛ زائران دور کعبه طواف می‌کنند">
        <rect width="800" height="380" fill="#e7e5e4"/><rect x="30" y="20" width="740" height="340" rx="30" fill="#f5f5f4" stroke="#d6d3d1" stroke-width="3"/>
        ${[60, 740].map((x) => `<g transform="translate(${x} 60)"><rect x="-8" y="-50" width="16" height="70" fill="#e7e5e4" stroke="#a8a29e"/><path d="M-10 -50h20l-10-16Z" fill="#a8a29e"/></g>`).join('')}
        <ellipse cx="400" cy="210" rx="200" ry="120" fill="#fafaf9" stroke="#e7e5e4" stroke-width="2"/>
        <g class="sz-tawaf" transform="translate(400 210)"><g class="sz-tawaf-ring">${ring}</g></g>
        ${A.kaaba(400, 200, 0.9)}
        <text x="400" y="364" text-anchor="middle" class="sz-svg-label">مسجدالحرام، مکه</text>
      </svg>`;
    }
    function tawaf() {
      const g = view.querySelector('.sz-tawaf-ring');
      const people = [...g.querySelectorAll('.sz-person')];
      T.anim(4200, (t) => {
        people.forEach((p, i) => { const ang = (i / people.length) * Math.PI * 2 - ease(t) * Math.PI * 2; p.setAttribute('transform', `translate(${R2(Math.cos(ang) * 120)} ${R2(Math.sin(ang) * 70)}) scale(1.05)`); });
      }, () => {
        ck.set(2); busy = false;
        btn(2).className = 'btn-soft sz-step is-done';
        fireworks(view.querySelector('svg'), 400, 120, 18);
        say(el, '<b>زیارت قبول!</b> طواف یعنی چرخیدن به دور خانهٔ کعبه. کعبه قبلهٔ همهٔ مسلمانان جهان است. 🕋', 'is-win');
      });
    }
    el.querySelectorAll('[data-step]').forEach((bt) => bt.addEventListener('click', () => {
      if (busy || bt.disabled) return;
      const k = Number(bt.dataset.step);
      busy = true; hooks.sound?.('step');
      if (k === 0) { if (ck.has(0)) mapView(); fly(); say(el, 'هواپیما از تهران بلند شد و به سمت جنوب غربی می‌رود… ✈️'); }
      if (k === 1) { desert(); say(el, 'اتوبوس از جده راه افتاد؛ دور و بر را ببین: بیابان! 🏜️'); T.later(drive, 300); }
      if (k === 2) { if (!view.querySelector('.sz-haram')) haram(); say(el, 'زائران با هم دور خانهٔ کعبه می‌چرخند… 🕋'); tawaf(); }
    }));
    return { destroy() { T.clear(); } };
  };

  function peninsulaScene(el, hooks) {
    const open = {};
    el.innerHTML = `<div class="jg-scene sz-mapscene sz-pen">
      <div class="sz-map-wrap" id="szPen"></div>
      <div class="sz-qhost" id="szPenQ" aria-live="polite"></div>
      <div class="jg-say" role="status" aria-live="polite">دور شبه‌جزیرهٔ عربستان چهار علامت «؟» هست. روی هر کدام بزن: آن طرف آب است یا خشکی؟ 👆</div>
    </div>`;
    const scene = el.querySelector('.sz-pen');
    const ck = checks(scene, ['طرف غرب', 'طرف شرق', 'طرف جنوب', 'طرف شمال', 'راز اهمیت مکه'], hooks);
    const IDX = { west: 0, east: 1, south: 2, north: 3 };
    const draw = (extra) => {
      el.querySelector('#szPen').innerHTML = A.arabiaMap({ label: 'نقشهٔ شبه‌جزیرهٔ عربستان؛ دور آن چهار علامت برای کشف هست', interactive: true, cities: ['mecca', 'medina', 'jeddah'], labels: ['saudi', 'iran', 'yemen', 'sham', 'egypt', 'habasha'], sides: open, caravan: extra, ship: extra });
      el.querySelectorAll('[data-side]').forEach((g) => keyAct(g, () => tap(g.dataset.side)));
    };
    function tap(k) {
      const s = A.SIDES[k];
      if (!open[k]) { open[k] = true; draw(ck.size >= 4); }
      hooks.sound?.(s.water ? 'win' : 'step');
      ck.set(IDX[k]);
      const n = Object.keys(open).length;
      say(el, `${s.water ? '🌊' : '🏜️'} <b>${s.dir}: ${s.name}</b> — ${s.water ? 'این طرف آب است.' : 'این طرف خشکی است.'} ${n < 4 ? `(${fa(n)} از ۴)` : ''}`);
      if (n === 4 && !ck.has(4)) final();
      el.querySelector(`[data-side="${k}"]`)?.focus();
    }
    function final() {
      draw(true);
      say(el, '<b>سه طرف آب، یک طرف خشکی!</b> به چنین سرزمینی «شبه‌جزیره» می‌گویند. حالا خط‌چین صورتی را ببین: راه کاروان‌ها. 🐪', 'is-win');
      quiz(el.querySelector('#szPenQ'), { q: 'در زمان ظهور اسلام، چرا مکه مهم‌ترین شهر عربستان بود؟', options: ['بر سر راه کاروان‌های بازرگانی بود و خانهٔ کعبه هم در آن بود', 'چون کنار دریای خزر بود', 'چون پایتخت ایران بود'] },
        () => { ck.set(4); hooks.sound?.('win'); say(el, '<b>آفرین!</b> مکه بر سر راه کاروان‌های بازرگانی قرار داشت و خانهٔ کعبه هم در آن‌جا بود. 🕋', 'is-win'); },
        () => { hooks.sound?.('err'); say(el, 'نه! به خط‌چین راه کاروان‌ها و علامت کعبه روی نقشه نگاه کن.', 'is-bad'); });
    }
    draw(false);
    return { destroy() {} };
  }

  /* ════════════ ایستگاه ۲: قبله‌یاب ════════════ */
  const QCITY = ['tabriz', 'mashhad', 'bandarabbas'];
  REG.kinds.qibla = function (el, mode, hooks) {
    if (mode === 1) return schoolScene(el, hooks);
    const done = new Set();
    const start = { tabriz: 0, mashhad: 90, bandarabbas: 315 };
    let city = 'tabriz', deg = start.tabriz;
    el.innerHTML = `<div class="jg-scene sz-qscene">
      <div class="sz-qgrid">
        <div class="sz-map-wrap" id="szQMap"></div>
        <div class="sz-qtool">
          <div class="sz-city-pick" role="group" aria-label="شهر را انتخاب کن">${QCITY.map((c) => `<button type="button" class="sz-pill" data-city-pick="${c}" aria-pressed="${c === city}">${A.CITIES[c].name}</button>`).join('')}</div>
          <div class="sz-qn-box" id="szQn"></div>
          <p class="sz-qn-read" id="szQnRead" aria-live="polite"></p>
          <div class="sz-qn-btns">
            <button type="button" class="btn-soft" id="szRotL" aria-label="چرخاندن عقربه خلاف جهت عقربه‌های ساعت">⟲ بچرخان</button>
            <button type="button" class="btn-soft" id="szRotR" aria-label="چرخاندن عقربه در جهت عقربه‌های ساعت">بچرخان ⟳</button>
          </div>
          <button type="button" class="btn-primary" id="szQOk">🧭 این‌جا قبله است!</button>
        </div>
      </div>
      <div class="jg-say" role="status" aria-live="polite">در تبریز هستی. با دکمه‌های «بچرخان»، عقربهٔ قرمز را به سمت قبله ببر و بعد «این‌جا قبله است!» را بزن.</div>
    </div>`;
    const scene = el.querySelector('.sz-qscene');
    const ck = checks(scene, ['قبله در تبریز', 'قبله در مشهد', 'قبله در بندرعباس'], hooks);
    const dirName = (d) => A.DIRS.find((x) => x.deg === ((d % 360) + 360) % 360)?.name || '';
    function drawMap() {
      el.querySelector('#szQMap').innerHTML = A.arabiaMap({ label: 'نقشهٔ ایران و عربستان با پیکان‌های قبله', view: '150 40 600 520', cities: ['mecca', ...QCITY.map((c) => [c, { cls: c === city ? 'is-now' : '' }]), 'tehran'], labels: ['saudi', 'iran', 'iraq'], qibla: [...done] });
    }
    function drawQn() {
      el.querySelector('#szQn').innerHTML = A.qiblanama(deg, { label: `قبله‌نما؛ عقربه به سمت ${dirName(deg)} است` });
      el.querySelector('#szQnRead').innerHTML = `عقربه: <b>${dirName(deg)}</b>`;
    }
    const rot = (d) => { deg = ((deg + d) % 360 + 360) % 360; hooks.sound?.('tap'); drawQn(); };
    el.querySelector('#szRotL').onclick = () => rot(-45);
    el.querySelector('#szRotR').onclick = () => rot(45);
    el.querySelectorAll('[data-city-pick]').forEach((b) => (b.onclick = () => {
      city = b.dataset.cityPick; deg = done.has(city) ? 225 : start[city];
      el.querySelectorAll('[data-city-pick]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      hooks.sound?.('tap'); drawMap(); drawQn();
      say(el, done.has(city) ? `قبلهٔ ${A.CITIES[city].name} را قبلاً پیدا کردی ✓` : `حالا در <b>${A.CITIES[city].name}</b> هستی. عقربه را به سمت قبله بچرخان.`);
    }));
    el.querySelector('#szQOk').onclick = () => {
      if (deg === 225) {
        done.add(city); ck.set(QCITY.indexOf(city)); hooks.sound?.('win'); drawMap();
        const next = QCITY.find((c) => !done.has(c));
        say(el, `<b>درست!</b> در ${A.CITIES[city].name} هم قبله به سمت <b>جنوب غربی</b> است؛ پیکان قرمز روی نقشه را ببین. ${next ? `حالا «${A.CITIES[next].name}» را انتخاب کن.` : 'هر سه شهر: جنوب غربی! چون عربستان در جنوب غربی ایران است. 🕋'}`, next ? '' : 'is-win');
      } else {
        hooks.sound?.('err'); shake(el.querySelector('#szQn'));
        say(el, `عقربه الان <b>${dirName(deg)}</b> را نشان می‌دهد. عربستان در کدام طرف ایران است؟ جنوب و غرب را با هم در نظر بگیر.`, 'is-bad');
      }
    };
    drawMap(); drawQn();
    return { destroy() {} };
  };

  function schoolScene(el, hooks) {
    const ROUNDS = [0, 90, 180];
    let r = 0;
    const POS = A.DIRS.map((d) => d.deg); /* زاویهٔ صفحه از بالا، در جهت عقربه‌های ساعت */
    el.innerHTML = `<div class="jg-scene sz-school">
      <div class="sz-school-box" id="szYard"></div>
      <div class="jg-say" role="status" aria-live="polite">این نقشهٔ حیاط مدرسه است. اول فلش «شمال» را پیدا کن، بعد دیواری را بزن که رو به قبله (جنوب غربی) است.</div>
    </div>`;
    const scene = el.querySelector('.sz-school');
    const ck = checks(scene, ['نقشهٔ اول', 'نقشهٔ دوم (چرخیده)', 'نقشهٔ سوم (وارونه)'], hooks);
    function draw() {
      const north = ROUNDS[r];
      const spots = POS.map((p) => { const a = (p - 90) * Math.PI / 180; const x = R2(300 + Math.cos(a) * 190), y = R2(210 + Math.sin(a) * 160); return `<g class="sz-wall" data-pos="${p}" transform="translate(${x} ${y})" tabindex="0" role="button" aria-label="دیوار یا گوشهٔ حیاط"><circle class="sz-hit" r="30"/><circle class="sz-wall-dot" r="20"/><path d="M-7 0h14M0 -7v14" class="sz-wall-plus"/></g>`; }).join('');
      el.querySelector('#szYard').innerHTML = `<svg class="sz-svg sz-yard" viewBox="0 0 600 420" role="group" aria-label="نقشهٔ حیاط مدرسه با فلش شمال؛ شمارهٔ نقشه ${fa(r + 1)}">
        <rect width="600" height="420" rx="24" fill="#dcfce7"/><rect x="110" y="50" width="380" height="320" rx="14" fill="#f8fafc" stroke="#64748b" stroke-width="5"/>
        <rect x="150" y="90" width="120" height="70" rx="8" fill="#fde68a" stroke="#a16207" stroke-width="2"/><text x="210" y="132" text-anchor="middle" class="sz-svg-label">کلاس‌ها</text>
        <rect x="330" y="250" width="120" height="80" rx="8" fill="#bfdbfe" stroke="#1d4ed8" stroke-width="2"/><text x="390" y="296" text-anchor="middle" class="sz-svg-label">نمازخانه</text>
        <circle cx="300" cy="210" r="34" fill="#86efac"/><path d="M300 190v40" stroke="#166534" stroke-width="4"/>
        <g transform="translate(540 70) rotate(${north})" class="sz-north"><circle r="34" fill="#fff" stroke="#b91c1c" stroke-width="3"/><path d="M0 -26L10 8 0 2-10 8Z" fill="#dc2626"/><text y="24" text-anchor="middle" class="sz-north-t" transform="rotate(${-north} 0 18)">شمال</text></g>
        ${spots}
      </svg>`;
      el.querySelectorAll('[data-pos]').forEach((g) => keyAct(g, () => tap(Number(g.dataset.pos), g)));
    }
    function tap(p, g) {
      if (r >= ROUNDS.length) return;
      const dir = ((p - ROUNDS[r]) % 360 + 360) % 360;
      const name = A.DIRS.find((d) => d.deg === dir)?.name;
      if (dir === 225) {
        g.classList.add('is-right'); ck.set(r); hooks.sound?.('win');
        fireworks(el.querySelector('svg'), ...g.getAttribute('transform').match(/[-\d.]+/g).map(Number));
        r++;
        if (r < ROUNDS.length) { say(el, `<b>درست!</b> آن دیوار رو به <b>جنوب غربی</b> است. حالا نقشه را چرخاندیم؛ دوباره فلش شمال را پیدا کن!`); setTimeout(draw, reduce() ? 0 : 900); }
        else say(el, '<b>آفرین قبله‌یاب!</b> هر طور نقشه بچرخد، اول شمال را پیدا می‌کنیم؛ جنوب غربی همیشه بین جنوب و غرب است. 🧭', 'is-win');
      } else {
        hooks.sound?.('err'); shake(g);
        say(el, `این طرف «${name}» است، نه جنوب غربی. فلش شمال را ببین: جنوب روبه‌روی شمال است و غرب سمت چپ وقتی رو به شمال ایستاده‌ای.`, 'is-bad');
      }
    }
    draw();
    return { destroy() {} };
  }

  /* ════════════ ایستگاه ۳: از غار حرا تا شعب ابی‌طالب ════════════ */
  REG.kinds.mecca = function (el, mode, hooks) {
    if (mode === 1) {
      const O = D.meccaOrder;
      const movable = O.map((o, k) => ({ ...o, k })).filter((o) => !o.fixed);
      return orderer(el, {
        cls: 'sz-mecca-order', layout: 'row', slotsLabel: 'خط زمان رویدادهای مکه',
        art: `<svg class="sz-svg sz-banner" viewBox="0 0 800 150" role="img" aria-label="مکه: غار حرا روی کوه، خانهٔ کعبه و درهٔ شعب ابی‌طالب"><rect width="800" height="150" rx="16" fill="#fef3c7"/>
          <path d="M0 130L80 40 130 70 190 30 270 120 330 90 400 130Z" fill="#a8a29e"/><path d="M116 76a12 10 0 0 1 24 0Z" fill="#292524"/>
          <path d="M520 130L600 60 660 100 720 50 800 120V130Z" fill="#d6d3d1"/><path d="M640 130q20-40 40 0" fill="#a8a29e"/>
          <path d="M0 130H800V150H0Z" fill="#fde68a"/>${A.kaaba(430, 112, 0.6)}
          <text x="128" y="24" text-anchor="middle" class="sz-svg-label">غار حرا</text><text x="430" y="40" text-anchor="middle" class="sz-svg-label">کعبه</text><text x="680" y="40" text-anchor="middle" class="sz-svg-label">شعب ابی‌طالب</text></svg>`,
        intro: 'کارت‌ها را به ترتیب روی خط زمان بچین. خانهٔ ۳ («دعوت آشکار») مثل کتاب از پیش پر شده است.',
        slots: O.map((o, k) => ({ tag: fa(k + 1), fixed: o.fixed ? o.label : null })),
        items: movable.map((o) => ({ label: o.label, slot: o.k, tip: o.tip, hint: o.k < 2 ? 'این رویداد پیش از دعوت آشکار بود.' : 'این رویداد بعد از دعوت آشکار بود.' })),
        checks: movable.map((o) => o.label),
        checkFor: (k) => movable.findIndex((o) => o.k === k),
        doneMsg: '<b>خط زمان کامل شد!</b> بعثت ← دعوت پنهانی ← دعوت آشکار ← هجرت به حبشه ← شعب ابی‌طالب. موریانه عهدنامه را خورد و مسلمانان به مکه برگشتند. 📜'
      }, hooks);
    }
    const SPOTS = [
      { id: 'hira', x: 150, y: 120, label: 'غار حرا', msg: '<b>غار حرا:</b> پیامبر این‌جا، نزدیک مکه، عبادت می‌کرد و همین‌جا به پیامبری برگزیده شد؛ یعنی «بعثت». ✨' },
      { id: 'valley', x: 360, y: 205, label: 'دره‌ها و کوه‌ها', msg: '<b>دعوت پنهانی:</b> پیامبر سه سال خویشان و آشنایانش را پنهانی دعوت کرد و مسلمانان در دره‌ها و کوه‌ها عبادت می‌کردند. 🤫' },
      { id: 'kaaba', x: 560, y: 250, label: 'کنار کعبه', msg: '<b>دعوت آشکار:</b> بعد از سه سال، پیامبر همهٔ مردم را آشکارا به اسلام دعوت کرد. 📣' },
      { id: 'rich', x: 700, y: 170, label: 'خانهٔ ثروتمندان', msg: '<b>کافران و ثروتمندان</b> می‌خواستند بت‌پرستی و نابرابری بماند. به پیامبر پول و مقام پیشنهاد دادند؛ او نپذیرفت. بعد مسلمانان را آزار دادند؛ اما پیامبر باز هم با مهربانی دعوت می‌کرد. 💪' }
    ];
    el.innerHTML = `<div class="jg-scene sz-meccascene">
      <svg class="sz-svg sz-mecca" viewBox="0 0 800 360" role="group" aria-label="شهر مکه در زمان ظهور اسلام؛ چهار جای شماره‌دار برای کشف">
        <defs><linearGradient id="szMk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fcd34d"/><stop offset="1" stop-color="#fef3c7"/></linearGradient></defs>
        <rect width="800" height="360" fill="url(#szMk)"/>
        <path d="M0 230L90 90 150 130 220 60 320 200 380 150 460 240H0Z" fill="#a8a29e"/><path d="M220 60l20 28-12-4-10 8-10-6Z" fill="#d6d3d1"/>
        <path d="M134 140a16 14 0 0 1 32 0Z" fill="#292524"/><g class="sz-hira-light" opacity="0"><circle cx="150" cy="134" r="34" fill="#fef08a" opacity=".55"/><path d="M150 96v-18M118 112l-12-10M182 112l12-10" stroke="#facc15" stroke-width="4" stroke-linecap="round"/></g>
        <path d="M0 300q200-60 400-20t400-10V360H0Z" fill="#e7c98a"/>
        ${[[480, 230], [520, 214], [640, 222], [680, 236], [600, 206]].map(([x, y]) => `<rect x="${x - 18}" y="${y}" width="36" height="30" fill="#d6b48c" stroke="#a16207"/>`).join('')}
        <g transform="translate(700 150)"><rect x="-46" y="0" width="92" height="56" fill="#fde68a" stroke="#a16207" stroke-width="2"/><path d="M-54 0L0 -30 54 0Z" fill="#b45309"/><g class="sz-coins">${[-20, 0, 20].map((x) => `<circle cx="${x}" cy="40" r="7" fill="#facc15" stroke="#a16207"/>`).join('')}</g></g>
        ${A.kaaba(560, 262, 0.45)}
        <g class="sz-hidden-pray" opacity="0">${A.person(340, 222, '#0f766e', 0.9)}${A.person(372, 226, '#0f766e', 0.9)}</g>
        <g class="sz-call" opacity="0"><path d="M590 230q16 10 0 20M600 222q26 18 0 36" stroke="#16a34a" stroke-width="4" fill="none" stroke-linecap="round"/></g>
        ${SPOTS.map((s, i) => `<g class="sz-spot" data-spot="${s.id}" transform="translate(${s.x} ${s.y})" tabindex="0" role="button" aria-label="${esc(s.label)}"><circle class="sz-hit" r="32"/><circle class="sz-spot-ring" r="20"/><text y="7" text-anchor="middle">${fa(i + 1)}</text></g>`).join('')}
      </svg>
      <div class="jg-say" role="status" aria-live="polite">روی چهار علامت شماره‌دار شهر مکه بزن تا ماجرای دعوت پیامبر را کشف کنی. 👆</div>
    </div>`;
    const scene = el.querySelector('.sz-meccascene');
    const ck = checks(scene, ['بعثت در غار حرا', 'دعوت پنهانی', 'دعوت آشکار', 'پیشنهاد و آزار کافران'], hooks);
    const show = (sel) => el.querySelector(sel)?.setAttribute('opacity', '1');
    el.querySelectorAll('[data-spot]').forEach((g) => keyAct(g, () => {
      const k = SPOTS.findIndex((s) => s.id === g.dataset.spot);
      g.classList.add('is-on');
      if (k === 0) show('.sz-hira-light');
      if (k === 1) show('.sz-hidden-pray');
      if (k === 2) show('.sz-call');
      hooks.sound?.('win');
      ck.set(k);
      say(el, SPOTS[k].msg + (ck.all ? ' <small>همهٔ جاها را کشف کردی!</small>' : ''), ck.all ? 'is-win' : '');
    }));
    return { destroy() {} };
  };

  /* ════════════ ایستگاه ۴: هجرت و مسجد پیامبر ════════════ */
  REG.kinds.hijrat = function (el, mode, hooks) {
    if (mode === 1) return mosqueScene(el, hooks);
    const T = clock();
    const path = [[215, 262], [330, 236], [450, 248], [560, 212], [650, 238]];
    const at = (t) => { const s = t * (path.length - 1), i = Math.min(path.length - 2, Math.floor(s)), f = s - i; return [R2(path[i][0] + (path[i + 1][0] - path[i][0]) * f), R2(path[i][1] + (path[i + 1][1] - path[i][1]) * f)]; };
    el.innerHTML = `<div class="jg-scene sz-night">
      <svg class="sz-svg sz-hijra-svg" viewBox="0 0 800 360" role="group" aria-label="شب هجرت: خانهٔ پیامبر در مکه و راه مدینه">
        <defs><linearGradient id="szNt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1e1b4b"/><stop offset="1" stop-color="#4338ca"/></linearGradient></defs>
        <rect width="800" height="360" fill="url(#szNt)"/>
        ${Array.from({ length: 30 }, (_, i) => `<circle cx="${(i * 97) % 800}" cy="${(i * 53) % 150 + 10}" r="${1 + (i % 3) * 0.6}" fill="#fff" opacity=".8"/>`).join('')}
        <path d="M640 40a26 26 0 1 0 22 40 22 22 0 1 1-22-40Z" fill="#fde68a"/>
        <path d="M0 270q200-40 400-10t400-20V360H0Z" fill="#312e81"/>
        <path class="sz-hijra-path" d="M${path.map((p) => p.join(' ')).join('L')}" stroke="#fde68a" stroke-width="3" stroke-dasharray="8 8" fill="none" opacity=".45"/>
        <g transform="translate(110 180)"><rect x="-80" y="0" width="160" height="96" fill="#d6b48c" stroke="#78350f" stroke-width="2"/><path d="M-90 0L0 -40 90 0Z" fill="#92400e"/>
          <rect x="-60" y="40" width="80" height="26" rx="4" fill="#a16207"/><rect x="-56" y="34" width="72" height="14" rx="5" fill="#16a34a"/><g class="sz-ali" opacity="0"><circle cx="-46" cy="38" r="8" fill="#fcd9b6"/></g>
          <text x="0" y="90" text-anchor="middle" class="sz-svg-label sz-on-dark">خانهٔ پیامبر، مکه</text></g>
        <g class="sz-ali-stand" data-act="ali" transform="translate(300 214)" tabindex="0" role="button" aria-label="امام علی؛ بزن تا در بستر پیامبر بخوابد"><circle class="sz-hit" r="30"/>${A.person(0, 0, '#16a34a', 1.6)}<text y="38" text-anchor="middle" class="sz-svg-label sz-on-dark">علی (ع)</text></g>
        <g transform="translate(700 180)">${A.palm(-62, 74, 0.8)}${A.palm(70, 72, 0.7)}<g fill="#e7c9a0" stroke="#78350f" stroke-width="2"><rect x="-56" y="22" width="44" height="50"/><rect x="-8" y="6" width="40" height="66"/><rect x="28" y="30" width="36" height="42"/></g><g fill="#fde68a"><rect x="-44" y="36" width="10" height="12"/><rect x="4" y="22" width="10" height="12"/><rect x="38" y="44" width="9" height="11"/></g><g fill="#78350f"><rect x="-38" y="56" width="12" height="16" rx="6"/><rect x="6" y="54" width="12" height="18" rx="6"/></g>
          <text x="0" y="96" text-anchor="middle" class="sz-svg-label sz-on-dark sz-city-name">یثرب</text></g>
        <g class="sz-welcome" opacity="0">${[650, 680, 720, 750].map((x, i) => A.person(x, 262, ['#f97316', '#0ea5e9', '#e11d48', '#a855f7'][i], 1.2)).join('')}</g>
        <g class="sz-camel-go" transform="translate(${path[0].join(' ')})">${A.camel(0, -18, 0.9)}</g>
      </svg>
      <div class="sz-steps"><button type="button" class="btn-soft sz-step" id="szGo" disabled>🐪 هجرت به یثرب</button></div>
      <div class="sz-qhost" id="szHQ" aria-live="polite"></div>
      <div class="jg-say" role="status" aria-live="polite">کافران نقشه کشیده‌اند که امشب به خانهٔ پیامبر حمله کنند. چه کسی داوطلب می‌شود؟ روی «علی (ع)» بزن.</div>
    </div>`;
    const scene = el.querySelector('.sz-night');
    const ck = checks(scene, ['علی (ع) در بستر پیامبر', 'هجرت به یثرب و استقبال مردم', 'آغاز تاریخ هجری'], hooks);
    const svg = el.querySelector('svg');
    const go = el.querySelector('#szGo');
    keyAct(el.querySelector('[data-act="ali"]'), () => {
      if (ck.has(0)) return;
      el.querySelector('.sz-ali-stand').setAttribute('opacity', '0');
      el.querySelector('.sz-ali-stand').removeAttribute('tabindex');
      el.querySelector('.sz-ali').setAttribute('opacity', '1');
      ck.set(0); hooks.sound?.('win');
      go.disabled = false; go.className = 'btn-primary sz-step';
      say(el, '<b>امام علی (ع) داوطلب شد</b> و آن شب در بستر پیامبر خوابید. حالا پیامبر می‌تواند از مکه هجرت کند. دکمهٔ «هجرت به یثرب» را بزن. 🐪');
      go.focus();
    });
    go.onclick = () => {
      if (go.disabled || ck.has(1)) return;
      go.disabled = true; hooks.sound?.('step');
      const g = el.querySelector('.sz-camel-go');
      T.anim(3000, (t) => g.setAttribute('transform', `translate(${at(ease(t)).join(' ')})`), () => {
        el.querySelector('.sz-welcome').setAttribute('opacity', '1');
        el.querySelector('.sz-city-name').textContent = 'مدینة‌النبی';
        fireworks(svg, 700, 170, 18);
        ck.set(1); hooks.sound?.('win'); go.className = 'btn-soft sz-step is-done';
        say(el, '<b>مردم یثرب با شادی استقبال کردند</b> و نام شهرشان را «مدینة‌النبی» یعنی شهر پیامبر گذاشتند. حالا به این سؤال جواب بده 👇');
        quiz(el.querySelector('#szHQ'), { q: 'وقتی می‌گوییم «سال ۱۳۹۰ هجری شمسی»، یعنی چه؟', options: ['۱۳۹۰ سال خورشیدی از هجرت پیامبر گذشته است', '۱۳۹۰ سال از تولد پیامبر گذشته است', '۱۳۹۰ سال از بعثت پیامبر گذشته است'] },
          () => { ck.set(2); hooks.sound?.('win'); say(el, '<b>آفرین!</b> هجرت پیامبر آغاز تاریخ مسلمانان است. هر صد سال را هم یک «قرن» می‌گوییم. 📅', 'is-win'); },
          () => { hooks.sound?.('err'); say(el, 'نه؛ اسم این تاریخ «هجری» است. از چه رویدادی شروع می‌شود؟', 'is-bad'); });
      });
    };
    return { destroy() { T.clear(); } };
  };

  function mosqueScene(el, hooks) {
    const SP = [
      { id: 'pray', x: 400, y: 120, ic: 'mosque', label: 'عبادت', msg: '<b>عبادت:</b> مسلمانان در مسجد نماز می‌خواندند.' },
      { id: 'learn', x: 170, y: 250, ic: 'scroll', label: 'آموزش', msg: '<b>آموزش:</b> پیامبر در مسجد به مسلمانان آموزش می‌داد.' },
      { id: 'judge', x: 330, y: 300, ic: 'govern', label: 'قضاوت', msg: '<b>قضاوت:</b> در مسجد میان مردم داوری می‌شد.' },
      { id: 'peace', x: 480, y: 300, ic: 'heart', label: 'رفع اختلاف', msg: '<b>رفع اختلاف:</b> اختلاف‌های مردم در مسجد حل می‌شد.' },
      { id: 'shura', x: 630, y: 250, ic: 'people', label: 'مشورت', msg: '<b>مشورت:</b> پیامبر در کارها با مسلمانان در مسجد مشورت می‌کرد.' }
    ];
    el.innerHTML = `<div class="jg-scene sz-mosquescene">
      <svg class="sz-svg sz-mosque-svg" viewBox="0 0 800 380" role="group" aria-label="مسجد پیامبر در مدینه؛ پنج جای کشف">
        <rect width="800" height="380" fill="#ecfdf5"/>${A.mosque(400, 150, 1.25)}
        <rect x="60" y="210" width="680" height="150" rx="20" fill="#fef3c7" stroke="#e7c98a" stroke-width="3"/>
        ${A.palm(80, 230, 0.8)}${A.palm(730, 230, 0.8)}
        ${SP.map((s) => `<g class="sz-spot sz-mspot" data-mspot="${s.id}" transform="translate(${s.x} ${s.y})" tabindex="0" role="button" aria-label="یک جای مسجد؛ بزن تا ببینی چه کاری انجام می‌شد"><circle class="sz-hit" r="36"/><circle class="sz-spot-ring" r="28"/><g transform="translate(-20 -20) scale(.84)">${A.icon(s.ic).replace('class="ak-icon"', 'class="ak-icon" width="48" height="48"')}</g><text class="sz-spot-lab" y="50" text-anchor="middle"></text></g>`).join('')}
      </svg>
      <div class="jg-say" role="status" aria-live="polite">مسجد پیامبر فقط جای نماز نبود! روی پنج نشانهٔ مسجد بزن و کارهای آن را کشف کن. 🕌</div>
    </div>`;
    const scene = el.querySelector('.sz-mosquescene');
    const ck = checks(scene, SP.map((s) => s.label), hooks);
    el.querySelectorAll('[data-mspot]').forEach((g) => keyAct(g, () => {
      const k = SP.findIndex((s) => s.id === g.dataset.mspot);
      g.classList.add('is-on');
      g.querySelector('.sz-spot-lab').textContent = SP[k].label;
      g.setAttribute('aria-label', SP[k].label);
      ck.set(k); hooks.sound?.('win');
      say(el, SP[k].msg + (ck.all ? ' <b>اولین کار پیامبر در مدینه ساختن همین مسجد بود؛ بعد حکومت اسلامی را تشکیل داد.</b>' : ''), ck.all ? 'is-win' : '');
    }));
    return { destroy() {} };
  }

  /* ════════════ ایستگاه ۵: فتح مکه و اخلاق پیامبر ════════════ */
  REG.kinds.madineh = function (el, mode, hooks) {
    if (mode === 1) return ethicsScene(el, hooks);
    const BATTLES = ['بدر', 'اُحد', 'خندق (احزاب)'];
    const seen = new Set();
    let army = false, broken = 0;
    const IDOLS = [[250, 240], [320, 270], [480, 270], [550, 240], [400, 300]];
    el.innerHTML = `<div class="jg-scene sz-fath">
      <div class="sz-battles" role="group" aria-label="جنگ‌های دفاعی">${BATTLES.map((b, i) => `<button type="button" class="sz-battle" data-battle="${i}"><span class="sz-battle-ic">${A.icon('shield')}</span><span>جنگ ${b}</span></button>`).join('')}</div>
      <svg class="sz-svg sz-fath-svg" viewBox="0 0 800 360" role="group" aria-label="خانهٔ کعبه و بت‌های اطراف آن">
        <rect width="800" height="360" fill="#fef9c3"/><path d="M0 300q200-30 400 0t400 0V360H0Z" fill="#eab308" opacity=".4"/>
        <g class="sz-army" opacity="0">${Array.from({ length: 12 }, (_, i) => A.person(30 + (i % 6) * 24, 250 + Math.floor(i / 6) * 34, '#16a34a', 1)).join('')}<path d="M40 210v-50" stroke="#78350f" stroke-width="3"/><path d="M41 160h30l-6 10 6 10H41Z" fill="#16a34a"/></g>
        ${A.kaaba(400, 190, 0.95)}
        <g class="sz-adhan" opacity="0">${A.person(400, 128, '#f8fafc', 1.2)}<path d="M420 112q12 8 0 16M428 104q22 16 0 32" stroke="#16a34a" stroke-width="3.4" fill="none" stroke-linecap="round"/></g>
        ${IDOLS.map(([x, y], i) => `<g class="sz-idol" data-idol="${i}" transform="translate(${x} ${y})" tabindex="-1" role="button" aria-label="یک بت" aria-disabled="true"><circle class="sz-hit" r="26"/><rect x="-12" y="-36" width="24" height="40" rx="6" fill="#78716c"/><circle cy="-42" r="10" fill="#a8a29e"/><path d="M-6 -44h3M3 -44h3" stroke="#44403c" stroke-width="2"/></g>`).join('')}
        <g class="sz-abusofyan" opacity="0" transform="translate(690 270)">${A.person(0, 0, '#7c3aed', 1.4)}<text y="40" text-anchor="middle" class="sz-svg-label">ابوسفیان</text></g>
      </svg>
      <div class="sz-steps">
        <button type="button" class="btn-soft sz-step" id="szArmy" disabled>🏳️ سپاه بزرگ به سوی مکه</button>
        <button type="button" class="btn-soft sz-step" id="szAdhan" disabled>📣 اذان بر بام کعبه</button>
      </div>
      <div class="jg-say" role="status" aria-live="polite">پیامبر جنگ را دوست نداشت؛ اما به فرمان خدا از اسلام دفاع کرد. روی سه جنگ مهم بزن. 🛡️</div>
    </div>`;
    const scene = el.querySelector('.sz-fath');
    const ck = checks(scene, ['سه جنگ دفاعی (جهاد در راه خدا)', 'فتح مکه بدون خونریزی', 'شکستن بت‌های کعبه', 'اذان بر بام کعبه'], hooks);
    const svg = el.querySelector('svg');
    const armyBtn = el.querySelector('#szArmy'), adhanBtn = el.querySelector('#szAdhan');
    el.querySelectorAll('[data-battle]').forEach((b) => (b.onclick = () => {
      seen.add(b.dataset.battle); b.classList.add('is-on'); hooks.sound?.('coin');
      if (seen.size === 3 && !ck.has(0)) {
        ck.set(0); armyBtn.disabled = false; armyBtn.className = 'btn-primary sz-step';
        say(el, '<b>بدر، اُحد و خندق</b> از مهم‌ترین جنگ‌ها بودند؛ به این دفاع «جهاد در راه خدا» می‌گویند. حالا سال‌ها بعد… دکمهٔ «سپاه بزرگ» را بزن.');
      } else if (!ck.has(0)) say(el, `جنگ <b>${BATTLES[b.dataset.battle]}</b>: دفاع از اسلام به فرمان خدا. (${fa(seen.size)} از ۳)`);
    }));
    armyBtn.onclick = () => {
      if (army) return;
      army = true; armyBtn.disabled = true; armyBtn.className = 'btn-soft sz-step is-done';
      el.querySelector('.sz-army').setAttribute('opacity', '1');
      el.querySelector('.sz-abusofyan').setAttribute('opacity', '1');
      ck.set(1); hooks.sound?.('win');
      el.querySelectorAll('[data-idol]').forEach((g) => { g.setAttribute('tabindex', '0'); g.removeAttribute('aria-disabled'); });
      say(el, '<b>ابوسفیان، رهبر مخالفان، سپاه بزرگ مسلمانان را دید و مسلمان شد.</b> مکه بدون خونریزی فتح شد! حالا پیامبر وارد کعبه شد؛ بت‌ها را بزن تا بشکنند. 🪨');
    };
    el.querySelectorAll('[data-idol]').forEach((g) => keyAct(g, () => {
      if (!army || g.classList.contains('is-broken')) { if (!army) say(el, 'هنوز مکه فتح نشده؛ اول سه جنگ را ببین و بعد «سپاه بزرگ» را بزن.'); return; }
      g.classList.add('is-broken'); g.setAttribute('tabindex', '-1'); g.setAttribute('aria-disabled', 'true');
      broken++; hooks.sound?.('tap');
      const [x, y] = g.getAttribute('transform').match(/[-\d.]+/g).map(Number);
      fireworks(svg, x, y - 20, 8);
      if (broken === IDOLS.length) {
        ck.set(2); adhanBtn.disabled = false; adhanBtn.className = 'btn-primary sz-step';
        say(el, '<b>همهٔ بت‌ها شکسته شد</b> و از کعبه بیرون ریخته شد. پیامبر دستور داد بر بام کعبه اذان بگویند. 📣');
      } else say(el, `بت شکست! (${fa(broken)} از ${fa(IDOLS.length)})`);
    }));
    adhanBtn.onclick = () => {
      if (ck.has(3)) return;
      el.querySelector('.sz-adhan').setAttribute('opacity', '1');
      adhanBtn.disabled = true; adhanBtn.className = 'btn-soft sz-step is-done';
      ck.set(3); hooks.sound?.('win'); fireworks(svg, 400, 110, 18);
      say(el, '<b>صدای اذان از بام کعبه بلند شد!</b> مکه بدون خونریزی فتح شد. 🕋', 'is-win');
    };
    return { destroy() {} };
  };

  function ethicsScene(el, hooks) {
    const Q = [
      { g: 0, ic: 'home', q: 'خانهٔ پیامبر چطور بود؟', ok: 'ساده؛ مثل خانهٔ مردم عادی', no: 'کاخی بزرگ و پرزرق‌وبرق' },
      { g: 0, ic: 'food', q: 'غذا و لباس پیامبر چطور بود؟', ok: 'ساده، مانند مردم عادی', no: 'گران‌ترین غذا و لباس‌ها' },
      { g: 1, ic: 'people', q: 'پیامبر خودش را در میان مردم چطور می‌دید؟', ok: 'هرگز خود را برتر از دیگران نمی‌دانست', no: 'خود را از همه بالاتر می‌دانست' },
      { g: 1, ic: 'heart', q: 'وقتی پیامبر کودکان را می‌دید…', ok: 'آن‌ها را دوست داشت و با محبت رفتار می‌کرد', no: 'به آن‌ها توجهی نمی‌کرد' },
      { g: 1, ic: 'sun', q: 'چهره و اخلاق پیامبر چطور بود؟', ok: 'همیشه خوش‌رو و خوش‌اخلاق', no: 'اخمو و تندخو' },
      { g: 2, ic: 'shield', q: 'رفتار پیامبر با مؤمنان و با دشمنان چطور بود؟', ok: 'با مؤمنان مهربان و در برابر دشمنان محکم', no: 'با همه سخت‌گیر و تند' }
    ];
    let i = 0;
    const left = [2, 3, 1];
    el.innerHTML = `<div class="jg-scene sz-ethics">
      <div class="sz-ecard" id="szECard" aria-live="polite"></div>
      <div class="sz-edots" aria-hidden="true">${Q.map((_, k) => `<span data-edot="${k}"></span>`).join('')}</div>
      <div class="jg-say" role="status" aria-live="polite">پیامبر در هر موقعیت چه رفتاری داشت؟ از درس کمک بگیر و گزینهٔ درست را بزن. 🤲</div>
    </div>`;
    const scene = el.querySelector('.sz-ethics');
    const ck = checks(scene, ['زندگی ساده', 'رفتار با مردم و کودکان', 'مهربان با مؤمنان، محکم با دشمنان'], hooks);
    function draw() {
      const q = Q[i];
      const ops = shuffle([[q.ok, 1], [q.no, 0]]);
      el.querySelector('#szECard').innerHTML = `<span class="sz-ecard-ic">${A.icon(q.ic)}</span><div><small>موقعیت ${fa(i + 1)} از ${fa(Q.length)}</small><p class="sz-ecard-q">${esc(q.q)}</p>
        <div class="sz-quiz-ops">${ops.map(([t, ok]) => `<button type="button" class="sz-op" data-eok="${ok}">${esc(t)}</button>`).join('')}</div></div>`;
      el.querySelectorAll('[data-eok]').forEach((b) => (b.onclick = () => {
        if (b.dataset.eok === '1') {
          b.classList.add('is-right'); el.querySelectorAll('[data-eok]').forEach((x) => (x.disabled = true));
          el.querySelector(`[data-edot="${i}"]`).classList.add('on');
          hooks.sound?.('win');
          if (--left[q.g] === 0) ck.set(q.g);
          i++;
          if (i < Q.length) { say(el, `<b>درست!</b> ${esc(q.ok)}.`); setTimeout(draw, reduce() ? 0 : 900); }
          else say(el, '<b>آفرین!</b> پیامبر ساده زندگی می‌کرد، خود را برتر نمی‌دانست، کودکان را دوست داشت، همیشه خوش‌رو بود و با مؤمنان مهربان و در برابر دشمنان محکم بود. 🤲', 'is-win');
        } else { b.classList.add('is-wrong'); b.disabled = true; hooks.sound?.('err'); say(el, 'نه! این رفتار پیامبر نبود. درس را به یاد بیاور.', 'is-bad'); }
      }));
    }
    draw();
    return { destroy() {} };
  }

  REG.helpers = { checks, say, fireworks, confetti, keyAct, sorter, orderer, matcher, quiz, shuffle, clock, ease, cards };
  REG.mount = function (el, kind, mode, hooks) {
    const fn = REG.kinds[kind];
    if (!el || !fn) return null;
    try { return fn(el, mode, hooks || {}) || { destroy() {} }; } catch (e) { el.innerHTML = '<p class="feedback-box">این صحنه بارگذاری نشد.</p>'; if (root.console) console.error(e); return { destroy() {} }; }
  };
})(window);
