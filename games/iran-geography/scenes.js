/* ایران‌گرد کوچک — صحنه‌های زندهٔ درسنامه (دو صحنه برای هر ایستگاه)
   IranScenes.mount(el, kind, mode, hooks) ← { destroy() }
   hooks: { sound(kind), mission() } — mission وقتی صدا زده می‌شود که مأموریت گام انجام شود. */
(function (root) {
  'use strict';

  const A = root.IranArt;
  const { fa, esc, P, R2 } = A;
  const reduce = () => root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const REG = root.IranScenes = root.IranScenes || { kinds: {} };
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
        if (done.has(i)) return false;
        done.add(i);
        const li = box.querySelector(`[data-ck="${i}"]`);
        li?.classList.add('on');
        li?.setAttribute('aria-label', 'انجام شد');
        hooks.sound?.('coin');
        if (!fired && done.size === items.length) { fired = true; setTimeout(() => hooks.mission?.(), 450); }
        return true;
      },
      has: (i) => done.has(i),
      get size() { return done.size; }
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
  /* جشن کوچک HTML (برای جاهایی که SVG نیست) */
  function confetti(host) {
    if (!host || reduce()) return;
    const box = document.createElement('div');
    box.className = 'ig-confetti';
    box.innerHTML = Array.from({ length: 22 }, (_, i) => `<i style="--x:${(i * 37) % 100}%;--d:${(i % 5) * 0.12}s;--c:${['#f59e0b', '#22c55e', '#3b82f6', '#ec4899', '#a855f7'][i % 5]}"></i>`).join('');
    host.appendChild(box);
    setTimeout(() => box.remove(), 1800);
  }
  const keyAct = (node, fn) => {
    node.addEventListener('click', fn);
    node.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(e); } });
  };
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  function seeded(seed) { let s = seed || 7; return () => ((s = (s * 9301 + 49297) % 233280) / 233280); }

  /* ───── مرتب‌کنندهٔ عمومی کارت‌ها (لمس یا کشیدن) ─────
     cfg: { cls, art, intro, bins:[{id,label,sub,icon,check}], items:[{id,label,bin,good,why}], targets(el)→آرایهٔ جاهای رها کردن در SVG،
            place(item, scene), done(scene), wrong(item, binId), checks:[...] , checkFor(binId)→index } */
  function sorter(el, cfg, hooks) {
    const items = shuffle(cfg.items.map((it, i) => ({ ...it, i })));
    el.innerHTML = `<div class="jg-scene ig-sort ${cfg.cls || ''}">
      ${cfg.art || ''}
      <div class="ig-tray" role="group" aria-label="کارت‌ها؛ یک کارت را بکش و روی جای درستش رها کن، یا اول کارت و بعد جایش را بزن">
        ${items.map((it) => `<button type="button" class="ig-chip" data-chip="${it.i}" aria-pressed="false">${it.good ? `<span class="ig-chip-ic">${A.good(it.good)}</span>` : ''}<span>${esc(it.label)}</span></button>`).join('')}
      </div>
      ${cfg.bins && cfg.bins.length ? `<div class="ig-bins ig-bins-${cfg.bins.length}">${cfg.bins.map((b) => `<button type="button" class="ig-bin ${b.cls || ''}" data-bin="${b.id}">
          <span class="ig-bin-head">${b.icon ? `<span class="ig-bin-ic">${A.good(b.icon) || A.icon(b.icon)}</span>` : ''}<span><b>${esc(b.label)}</b>${b.sub ? `<small>${esc(b.sub)}</small>` : ''}</span></span>
          <span class="ig-bin-items" aria-live="polite"></span></button>`).join('')}</div>` : ''}
      <div class="jg-say" role="status" aria-live="polite">${cfg.intro || 'یک کارت را بکش و روی جای درستش رها کن (یا اول کارت را بزن، بعد جایش را).'}</div>
    </div>`;
    const scene = el.querySelector('.ig-sort');
    const tray = el.querySelector('.ig-tray');
    cfg.prep?.(scene);
    const binList = cfg.bins || [];
    const ck = checks(scene, cfg.checks || binList.map((b) => b.check || `همهٔ کارت‌های «${b.label}»`), hooks);
    const left = {};
    cfg.items.forEach((it) => { left[it.bin] = (left[it.bin] || 0) + 1; });
    let sel = null, placed = 0;
    const select = (i) => {
      sel = i;
      tray.querySelectorAll('.ig-chip').forEach((c) => c.setAttribute('aria-pressed', String(Number(c.dataset.chip) === i)));
      scene.classList.toggle('is-armed', i != null);
    };
    function attempt(i, target) {
      const it = cfg.items[i];
      const binEl = target?.closest?.('[data-bin]');
      if (!it || !binEl || !scene.contains(binEl)) return;
      const bin = binEl.dataset.bin;
      const chip = tray.querySelector(`[data-chip="${i}"]`);
      if (bin === it.bin) {
        placed++;
        left[bin]--;
        chip.classList.add('is-gone'); chip.disabled = true;
        setTimeout(() => chip.remove(), 380);
        const box = binEl.querySelector('.ig-bin-items');
        if (box) box.insertAdjacentHTML('beforeend', `<span class="ig-mini jg-pop">${it.good ? A.good(it.good) : ''}<span>${esc(it.label)}</span></span>`);
        binEl.classList.remove('is-hit'); void binEl.offsetWidth; binEl.classList.add('is-hit');
        hooks.sound?.('win');
        cfg.place?.(it, scene, binEl, ck);
        if (left[bin] === 0) { const idx = cfg.checkFor ? cfg.checkFor(bin) : binList.findIndex((b) => b.id === bin); if (idx > -1) ck.set(idx); }
        const all = placed === cfg.items.length;
        say(el, all ? (cfg.doneMsg || '<b>همه درست!</b> آفرین 🎉') : `<b>درست!</b> ${it.why ? esc(it.why) : ''}`, all ? 'is-win' : '');
        if (all) { confetti(scene); cfg.done?.(scene); }
        select(null);
      } else {
        hooks.sound?.('err');
        chip?.classList.add('jg-shake'); setTimeout(() => chip?.classList.remove('jg-shake'), 500);
        const name = cfg.binName ? cfg.binName(bin) : (binList.find((b) => b.id === bin)?.label || '');
        say(el, cfg.wrong ? cfg.wrong(it, bin) : `«${esc(it.label)}» مال «${esc(name)}» نیست. ${it.hint ? esc(it.hint) : 'دوباره فکر کن!'}`, 'is-bad');
      }
    }
    tray.addEventListener('pointerdown', (e) => {
      const chip = e.target.closest('.ig-chip'); if (!chip || chip.disabled) return;
      const i = Number(chip.dataset.chip);
      const sx = e.clientX, sy = e.clientY;
      let ghost = null, moved = false;
      const mv = (ev) => {
        if (!moved && Math.hypot(ev.clientX - sx, ev.clientY - sy) > 8) {
          moved = true;
          ghost = chip.cloneNode(true); ghost.className = 'ig-chip jg-ghost'; ghost.removeAttribute('data-chip');
          document.body.appendChild(ghost);
          chip.classList.add('is-dragging');
        }
        if (ghost) {
          ghost.style.left = ev.clientX + 'px'; ghost.style.top = ev.clientY + 'px';
          const t = document.elementFromPoint(ev.clientX, ev.clientY)?.closest?.('[data-bin]');
          scene.querySelectorAll('[data-bin].is-over').forEach((b) => b !== t && b.classList.remove('is-over'));
          if (t && scene.contains(t)) t.classList.add('is-over');
        }
      };
      const upH = (ev) => {
        root.removeEventListener('pointermove', mv); root.removeEventListener('pointerup', upH); root.removeEventListener('pointercancel', upH);
        chip.classList.remove('is-dragging');
        scene.querySelectorAll('[data-bin].is-over').forEach((b) => b.classList.remove('is-over'));
        if (ghost) { ghost.remove(); const t = document.elementFromPoint(ev.clientX, ev.clientY); attempt(i, t); }
      };
      root.addEventListener('pointermove', mv); root.addEventListener('pointerup', upH); root.addEventListener('pointercancel', upH);
    });
    tray.addEventListener('click', (e) => {
      const chip = e.target.closest('.ig-chip'); if (!chip || chip.disabled) return;
      hooks.sound?.('tap');
      select(sel === Number(chip.dataset.chip) ? null : Number(chip.dataset.chip));
      if (sel != null) say(el, `«${esc(cfg.items[sel].label)}» انتخاب شد؛ حالا جای درستش را بزن.`);
    });
    scene.querySelectorAll('[data-bin]').forEach((b) => {
      const go = () => { if (sel != null) attempt(sel, b); else say(el, 'اول یک کارت را انتخاب کن 👆'); };
      if (b.tagName === 'BUTTON') b.addEventListener('click', go); else keyAct(b, go);
    });
    return { destroy() {}, scene };
  }

  /* ════════════ ۱) جمعیت چطور زیاد می‌شود؟ ════════════ */
  const PEOPLE_COLORS = ['#f97316', '#0ea5e9', '#e11d48', '#16a34a', '#a855f7', '#eab308', '#14b8a6', '#ec4899'];
  REG.kinds.population = function (el, mode, hooks) {
    if (mode === 1) return chartScene(el, hooks);
    const W = 800, H = 400;
    let people = Array.from({ length: 20 }, (_, i) => ({ id: i, c: PEOPLE_COLORS[i % 8] }));
    let nextId = 100, year = 0, births = 4, deaths = 2, busy = false;
    el.innerHTML = `<div class="jg-scene ig-town">
      <svg class="jg-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="شهر قصه: آدم‌های شهر، بیمارستان و خانه‌ها">
        <defs><linearGradient id="igSky1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7dd3fc"/><stop offset="1" stop-color="#e0f2fe"/></linearGradient></defs>
        <rect width="${W}" height="${H}" fill="url(#igSky1)"/>
        <g class="ig-sun"><circle cx="700" cy="62" r="30" fill="#fde047"/><circle cx="700" cy="62" r="42" fill="#fde047" opacity=".25"/></g>
        <g class="ig-clouds"><path class="ig-cloud" d="M90 70a18 18 0 0 1 34-8 14 14 0 0 1 26 8 12 12 0 0 1-2 22H96a12 12 0 0 1-6-22Z" fill="#fff"/><path class="ig-cloud ig-cloud2" d="M420 50a16 16 0 0 1 30-7 12 12 0 0 1 22 7 10 10 0 0 1-2 19h-44a10 10 0 0 1-6-19Z" fill="#fff"/></g>
        <path d="M0 210q200-50 400-10t400-20V${H}H0Z" fill="#86efac"/><path d="M0 250q260-30 520 0t280 0V${H}H0Z" fill="#4ade80"/>
        <g class="ig-houses">${[[210, 150, '#fca5a5'], [300, 130, '#fdba74'], [400, 160, '#93c5fd'], [490, 125, '#c4b5fd'], [590, 150, '#fde68a'], [680, 140, '#a7f3d0']].map(([x, y, c]) => `<g transform="translate(${x} ${y})"><rect x="-32" y="0" width="64" height="70" fill="${c}" stroke="#334155" stroke-width="2"/><path d="M-40 2L0-30L40 2Z" fill="#b91c1c" stroke="#334155" stroke-width="2"/><rect x="-10" y="38" width="20" height="32" fill="#78350f"/><rect x="-25" y="14" width="13" height="13" fill="#fef9c3" stroke="#334155"/><rect x="12" y="14" width="13" height="13" fill="#fef9c3" stroke="#334155"/></g>`).join('')}</g>
        <g class="ig-hospital" transform="translate(70 120)"><rect x="-55" y="0" width="110" height="110" rx="4" fill="#fff" stroke="#334155" stroke-width="2"/><rect x="-14" y="16" width="28" height="28" fill="#fee2e2"/><path d="M0 20v20M-10 30h20" stroke="#dc2626" stroke-width="6"/><rect x="-14" y="70" width="28" height="40" fill="#bae6fd" stroke="#334155"/><text y="-8" text-anchor="middle" class="ig-svg-label">زایشگاه</text></g>
        <g class="ig-people"></g><g class="ig-fx"></g>
        <g class="ig-counter" transform="translate(400 30)"><rect x="-120" y="-20" width="240" height="44" rx="22"/><text class="ig-count-text" y="9" text-anchor="middle">جمعیت شهر: ${fa(people.length)} نفر</text></g>
      </svg>
      <div class="ig-controls" role="group" aria-label="تنظیم تولدها و فوت‌های سال">
        <div class="ig-stepper"><span>👶 تولد در سال</span><button type="button" data-s="b-">−</button><b id="igB">${fa(births)}</b><button type="button" data-s="b+">+</button></div>
        <div class="ig-stepper"><span>🕊️ فوت در سال</span><button type="button" data-s="d-">−</button><b id="igD">${fa(deaths)}</b><button type="button" data-s="d+">+</button></div>
        <button type="button" class="btn-primary" id="igYear">▶ یک سال بگذرد</button>
        <span class="ig-year" id="igYearNo">سال: ${fa(year)}</span>
      </div>
      <div class="jg-say" role="status" aria-live="polite">تعداد تولدها و فوت‌ها را با + و − تنظیم کن و دکمهٔ «یک سال بگذرد» را بزن. 👆</div>
    </div>`;
    const scene = el.querySelector('.ig-town');
    const svg = el.querySelector('svg');
    const gp = svg.querySelector('.ig-people');
    const ck = checks(scene, ['سالی که جمعیت زیاد شود', 'سالی که جمعیت کم شود', 'سالی که جمعیت ثابت بماند'], hooks);
    const pos = (k) => { const col = k % 12, row = Math.floor(k / 12); return [R2(190 + col * 50 + (row % 2) * 24), R2(300 + row * 30)]; };
    function draw(born) {
      gp.innerHTML = people.map((p, k) => { const [x, y] = pos(k); return `<g class="ig-pp ${born?.has(p.id) ? 'is-born' : ''}" data-p="${p.id}" style="transform:translate(${x}px,${y}px)"><g class="ig-pp-in">${A.person(0, 0, p.c, 1.05)}</g></g>`; }).join('');
      svg.querySelector('.ig-count-text').textContent = `جمعیت شهر: ${fa(people.length)} نفر`;
    }
    draw();
    const set = (id, v) => { el.querySelector(id).textContent = fa(v); };
    el.querySelectorAll('[data-s]').forEach((b) => b.addEventListener('click', () => {
      const s = b.dataset.s;
      if (s === 'b+') births = Math.min(9, births + 1); if (s === 'b-') births = Math.max(0, births - 1);
      if (s === 'd+') deaths = Math.min(9, deaths + 1); if (s === 'd-') deaths = Math.max(0, deaths - 1);
      set('#igB', births); set('#igD', deaths); hooks.sound?.('tap');
    }));
    el.querySelector('#igYear').addEventListener('click', () => {
      if (busy) return;
      busy = true; year++;
      el.querySelector('#igYearNo').textContent = 'سال: ' + fa(year);
      const before = people.length;
      const d = Math.min(deaths, people.length - 2);
      const gone = shuffle(people.slice()).slice(0, d).map((p) => p.id);
      gone.forEach((id) => gp.querySelector(`[data-p="${id}"]`)?.classList.add('is-gone'));
      const fx = svg.querySelector('.ig-fx');
      const b = Math.max(0, Math.min(births, 48 - (people.length - d)));
      for (let k = 0; k < b; k++) {
        const s = document.createElementNS(NS, 'g');
        s.setAttribute('class', 'ig-stork');
        s.setAttribute('style', `--dl:${k * 0.12}s`);
        s.innerHTML = '<circle r="9" fill="#fbcfe8" stroke="#db2777" stroke-width="2"/><path d="M-3 0h6M0-3v6" stroke="#db2777" stroke-width="2"/>';
        s.setAttribute('transform', 'translate(70 170)');
        fx.appendChild(s);
        setTimeout(() => s.remove(), 1300);
      }
      hooks.sound?.('step');
      setTimeout(() => {
        people = people.filter((p) => !gone.includes(p.id));
        const born = new Set();
        for (let k = 0; k < b; k++) { const id = nextId++; born.add(id); people.push({ id, c: PEOPLE_COLORS[id % 8] }); }
        draw(born);
        const diff = people.length - before;
        const note = (b !== births || d !== deaths) ? ` <small>(شهر ${d !== deaths ? 'خیلی کوچک' : 'پر'} شده بود؛ این سال ${fa(b)} تولد و ${fa(d)} فوت حساب شد.)</small>` : '';
        if (diff > 0) { ck.set(0); say(el, `<b>جمعیت ${fa(diff)} نفر زیاد شد!</b> چون تولدها (${fa(b)}) بیشتر از فوت‌ها (${fa(d)}) بود. ⬆️${note}`, 'is-win'); fireworks(svg, 400, 30, 12); }
        else if (diff < 0) { ck.set(1); say(el, `<b>جمعیت ${fa(-diff)} نفر کم شد.</b> چون فوت‌ها (${fa(d)}) بیشتر از تولدها (${fa(b)}) بود. ⬇️${note}`, 'is-bad'); }
        else { ck.set(2); say(el, `<b>جمعیت ثابت ماند.</b> تولدها و فوت‌ها برابر بودند (${fa(b)} و ${fa(d)}). ⏸️${note}`); }
        busy = false;
      }, reduce() ? 100 : 900);
    });
    return { destroy() {} };
  };
  function chartScene(el, hooks) {
    const D = root.IranGardData.census;
    const reveal = new Set();
    el.innerHTML = `<div class="jg-scene ig-chartscene">
      <div class="ig-chart-wrap">${A.censusChart({ interactive: true, reveal })}</div>
      <div class="ig-controls"><button type="button" class="btn-soft" id="igPlay">▶ همه را پشت سر هم نشان بده</button><span class="ig-legend"><span class="ig-legend-man">${'<svg viewBox="-6 -10 12 16" width="14" height="18" aria-hidden="true">' + A.miniMan() + '</svg>'}</span> هر آدمک = ۵ میلیون نفر</span></div>
      <div class="jg-say" role="status" aria-live="polite">روی هر ستون بزن تا جمعیت آن سال رشد کند و نمایان شود. 👆</div>
    </div>`;
    const scene = el.querySelector('.ig-chartscene');
    const ck = checks(scene, ['ستون سال ۱۳۳۵', 'ستون سال ۱۳۶۵', 'ستون سال ۱۴۰۰', 'هر ۹ ستون نمودار'], hooks);
    const timers = [];
    function show(i) {
      if (reveal.has(i)) { const [yr, v] = D[i]; say(el, `سال <b>${fa(yr)}</b>: حدود <b>${fa(v)} میلیون نفر</b>.`); return; }
      reveal.add(i);
      el.querySelector('.ig-chart-wrap').innerHTML = A.censusChart({ interactive: true, reveal, hl: D[i][0] });
      el.querySelector(`[data-bar="${i}"]`)?.classList.add('is-grow');
      bind();
      hooks.sound?.('tap');
      const [yr, v] = D[i];
      const men = Math.floor(v / 5);
      say(el, `سال <b>${fa(yr)}</b>: جمعیت ایران حدود <b>${fa(v)} میلیون نفر</b> بود (${fa(men)} آدمک${v % 5 ? ' و کمی بیشتر' : ''}).${i > 0 ? ` نسبت به ${fa(D[i - 1][0])}، <b>${fa(R2(v - D[i - 1][1]))} میلیون</b> نفر بیشتر شد.` : ''}`);
      if (yr === 1335) ck.set(0); if (yr === 1365) ck.set(1); if (yr === 1400) ck.set(2);
      if (reveal.size === D.length) { ck.set(3); say(el, '<b>آفرین!</b> جمعیت ایران از حدود ۱۹ میلیون نفر در ۱۳۳۵ به ۸۵ میلیون نفر در ۱۴۰۰ رسید؛ یعنی بیش از ۴ برابر شد! 📈', 'is-win'); confetti(scene); }
    }
    function bind() { el.querySelectorAll('[data-bar]').forEach((b) => keyAct(b, () => show(Number(b.dataset.bar)))); }
    bind();
    el.querySelector('#igPlay').addEventListener('click', () => { D.forEach((_, i) => timers.push(setTimeout(() => show(i), (reduce() ? 80 : 650) * i))); });
    return { destroy() { timers.forEach(clearTimeout); } };
  }

  /* ════════════ ۲) پراکندگی جمعیت و مهاجرت ════════════ */
  function densityDots() {
    const rnd = seeded(41);
    let out = '';
    const put = (la, lo, rx, ry, n, r0) => {
      const [cx, cy] = P('iran', la, lo);
      for (let k = 0; k < n; k++) {
        const a = rnd() * Math.PI * 2, d = Math.sqrt(rnd());
        out += `<circle cx="${R2(cx + Math.cos(a) * rx * d)}" cy="${R2(cy + Math.sin(a) * ry * d)}" r="${R2(r0 + rnd() * 1.6)}"/>`;
      }
    };
    Object.values(A.ZONES).forEach((z) => z.shapes.forEach(([la, lo, rx, ry]) => put(la, lo, rx * 1.15, ry * 1.15, z.dense ? Math.round((rx * ry) / 34) : Math.round((rx * ry) / 650), 1.2)));
    put(32.4, 53.5, 420, 330, 120, 0.9);
    return `<g class="ig-dots">${out}</g>`;
  }
  REG.kinds.spread = function (el, mode, hooks) {
    if (mode === 1) {
      return sorter(el, {
        cls: 'ig-migrate',
        art: `<svg class="jg-svg ig-mig-art" viewBox="0 0 800 170" role="img" aria-label="مهاجرت: خانواده‌ای از ناحیهٔ الف به ناحیهٔ ب می‌رود">
          <rect width="800" height="170" rx="18" fill="#fef9c3"/>
          <g transform="translate(150 85)"><circle r="70" fill="#fde68a" stroke="#d97706" stroke-width="3" stroke-dasharray="8 6"/><text y="6" text-anchor="middle" class="ig-svg-big">ناحیهٔ الف</text></g>
          <g transform="translate(650 85)"><circle r="70" fill="#bbf7d0" stroke="#16a34a" stroke-width="3" stroke-dasharray="8 6"/><text y="6" text-anchor="middle" class="ig-svg-big">ناحیهٔ ب</text></g>
          <path d="M250 120H540" stroke="#dc2626" stroke-width="8" stroke-linecap="round"/><path d="M540 106l26 14-26 14Z" fill="#dc2626"/>
          <g class="ig-family" transform="translate(260 96)">${A.person(0, 0, '#0ea5e9', 1.1)}${A.person(22, 2, '#e11d48', 1)}${A.person(40, 6, '#f97316', 0.75)}<rect x="52" y="0" width="16" height="13" rx="2" fill="#78350f"/></g>
        </svg>`,
        intro: 'هر کارت را بکش: چیزهایی که مردم را از جایی «دور» می‌کنند به ناحیهٔ الف، و چیزهایی که مردم را «جذب» می‌کنند به ناحیهٔ ب. 👆',
        bins: [
          { id: 'push', label: 'ناحیهٔ الف: عوامل دورکنندهٔ جمعیت', sub: 'چرا مردم این‌جا را ترک می‌کنند؟', icon: 'drought', cls: 'is-push', check: 'همهٔ عوامل دورکننده' },
          { id: 'pull', label: 'ناحیهٔ ب: عوامل جذب‌کنندهٔ جمعیت', sub: 'چرا مردم به این‌جا می‌آیند؟', icon: 'job', cls: 'is-pull', check: 'همهٔ عوامل جذب‌کننده' }
        ],
        items: [
          { id: 'w', label: 'کمبود آب', bin: 'push', good: 'tap', why: 'بی‌آبی مردم را مجبور به رفتن می‌کند.' },
          { id: 'dr', label: 'خشکسالی', bin: 'push', good: 'drought', why: 'وقتی باران نبارد، کشاورزی سخت می‌شود.' },
          { id: 'nj', label: 'کمبود درآمد و شغل', bin: 'push', good: 'nojob', why: 'بی‌کاری مردم را دور می‌کند.' },
          { id: 'wr', label: 'جنگ', bin: 'push', good: 'war', why: 'جنگ امنیت را از بین می‌برد و مردم را آواره می‌کند.' },
          { id: 'jb', label: 'شغل‌های بیشتر', bin: 'pull', good: 'job', why: 'کار بیشتر، مردم را جذب می‌کند.' },
          { id: 'mn', label: 'درآمد بیشتر', bin: 'pull', good: 'money', why: 'درآمد بهتر یعنی زندگی بهتر.' },
          { id: 'st', label: 'فروشگاه‌های بزرگ', bin: 'pull', good: 'store', why: 'دسترسی آسان به کالاها مردم را جذب می‌کند.' },
          { id: 'hs', label: 'بیمارستان مجهز', bin: 'pull', good: 'hospital', why: 'درمان خوب، مردم را جذب می‌کند.' },
          { id: 'un', label: 'دانشگاه', bin: 'pull', good: 'university', why: 'برای درس خواندن، مردم به شهرهای دانشگاهی می‌روند.' }
        ],
        doneMsg: '<b>آفرین!</b> مهاجرت یعنی مردم برای زندگی یا کار از جایی به جای دیگر بروند؛ عوامل دورکننده آن‌ها را از ناحیهٔ الف می‌رانند و عوامل جذب‌کننده به ناحیهٔ ب می‌کشانند. 🚶‍♂️➡️',
        done: (scene) => scene.querySelector('.ig-family')?.classList.add('is-walk')
      }, hooks);
    }
    const ZTXT = {
      1: 'ناحیهٔ <b>تهران و اطراف آن</b> پرجمعیت‌ترین جای کشور است؛ چون پایتخت است و اداره‌ها، دانشگاه‌ها و کارخانه‌ها جمعیت زیادی را جذب کرده‌اند.',
      2: '<b>کنارهٔ دریای خزر</b> وسعت کمی دارد ولی جمعیت زیادی در خود جای داده؛ آب‌وهوای مساعد، باران کافی و خاک حاصلخیز، کشاورزی را پررونق کرده است.',
      3: 'در <b>کوهپایه‌های البرز و زاگرس و کوه‌های آذربایجان و خراسان</b>، آب‌وهوای معتدل، خاک آبرفتی و معدن‌های مختلف، شهرها و روستاهای پرجمعیت زیادی ساخته است.',
      4: '<b>نواحی داخلی ایران</b> (دشت کویر و لوت) به دلیل بارندگی کم، زمین‌های شور و خاک نامناسب، بسیار کم‌جمعیت یا خالی از جمعیت‌اند.'
    };
    const BADGE_AT = { 1: [35.75, 50.3], 2: [37.95, 48.7], 3: [34.6, 47.6], 4: [34.3, 54.9] };
    const badge = (n) => { const z = BADGE_AT[n]; const [x, y] = P('iran', z[0], z[1]); return `<g class="ig-zbadge" data-zb="${n}" transform="translate(${x} ${y})"><circle r="17"/><text y="6" text-anchor="middle">${fa(n)}</text></g>`; };
    el.innerHTML = `<div class="jg-scene ig-mapscene">
      <div class="ig-map-wrap">${A.iranMap({ interactive: true, label: 'نقشهٔ پراکندگی جمعیت ایران؛ روی ناحیه‌های شماره‌دار بزن', under: densityDots(), cities: ['tehran', 'mashhad', 'isfahan', 'tabriz', 'shiraz', 'ahvaz', 'rasht'], extra: `<g class="ig-zones">${[1, 2, 3, 4].map((n) => A.zoneShape(n).replace('<g class="ig-zone', `<g tabindex="0" role="button" aria-label="ناحیهٔ ${n}" class="ig-zone`)).join('')}</g>${[1, 2, 3, 4].map(badge).join('')}` })}</div>
      <p class="ig-legend"><span class="ig-dot-key"></span> هر نقطه = شهرها و روستاهای پرجمعیت (مثل نقشهٔ صفحهٔ ۲۷ کتاب)</p>
      <div class="jg-say" role="status" aria-live="polite">نقطه‌ها را ببین: کجا شلوغ است و کجا خلوت؟ حالا روی ناحیه‌های ۱ تا ۴ بزن. 👆</div>
    </div>`;
    const scene = el.querySelector('.ig-mapscene');
    const svg = el.querySelector('svg');
    const ck = checks(scene, ['ناحیهٔ ۱: تهران', 'ناحیهٔ ۲: کنارهٔ خزر', 'ناحیهٔ ۳: کوهپایه‌ها', 'ناحیهٔ ۴: نواحی داخلی'], hooks);
    const pick = (n) => {
      svg.querySelectorAll('.ig-zone').forEach((z) => z.classList.toggle('is-hl', z.dataset.zone === String(n)));
      svg.querySelectorAll('.ig-zbadge').forEach((z) => z.classList.toggle('is-hl', z.dataset.zb === String(n)));
      hooks.sound?.('tap');
      say(el, `<span class="ig-ztag ${A.ZONES[n].dense ? 'is-dense' : 'is-sparse'}">${A.ZONES[n].dense ? 'پرجمعیت' : 'کم‌جمعیت'}</span> ${ZTXT[n]}`);
      ck.set(n - 1);
    };
    svg.querySelectorAll('.ig-zone').forEach((z) => keyAct(z, () => pick(Number(z.dataset.zone))));
    svg.querySelectorAll('.ig-zbadge').forEach((z) => z.addEventListener('click', () => pick(Number(z.dataset.zb))));
    return { destroy() {} };
  };

  /* ════════════ ۳) تولد یک رود و راز قنات ════════════ */
  REG.kinds.river = function (el, mode, hooks) {
    if (mode === 1) return qanatScene(el, hooks);
    const STEPS = [
      ['☁️ ۱. سرچشمه', 'منبع یا سرچشمهٔ رود', 'برف و باران روی کوه می‌بارد؛ برف‌ها در بهار آب می‌شوند. این‌جا <b>سرچشمهٔ رود</b> است.'],
      ['💧 ۲. جویبار', 'تشکیل جویبار', 'آب از دامنهٔ کوه پایین می‌آید و <b>جویبارها</b> ساخته می‌شوند.'],
      ['🔗 ۳. پیوستن', 'به هم پیوستن جویبارها و تشکیل رود', 'جویبارها <b>به هم می‌پیوندند</b> و یک رود پرآب می‌سازند. کنار رود روستا و مزرعه ساخته می‌شود.'],
      ['🌊 ۴. دهانه', 'دهانهٔ رود (محل ریختن رود به دریا)', 'رود به دریا می‌رسد. به این جا <b>دهانهٔ رود</b> می‌گویند. 🎉']
    ];
    el.innerHTML = `<div class="jg-scene ig-riverscene" data-step="0">
      <svg class="jg-svg" viewBox="0 0 800 420" role="img" aria-label="ساختن یک رود از کوه تا دریا در چهار مرحله">
        <defs><linearGradient id="igSky3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#93c5fd"/><stop offset="1" stop-color="#e0f2fe"/></linearGradient>
          <linearGradient id="igSea3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#38bdf8"/><stop offset="1" stop-color="#0369a1"/></linearGradient></defs>
        <rect width="800" height="420" fill="url(#igSky3)"/>
        <path d="M0 300q200-60 420-20t380 10V420H0Z" fill="#86efac"/>
        <path class="ig-sea3" d="M560 330q120-30 240-40V420H500q20-50 60-90Z" fill="url(#igSea3)"/>
        <g class="ig-waves3"><path d="M600 360q15-8 30 0t30 0t30 0t30 0t30 0"/><path d="M580 390q15-8 30 0t30 0t30 0t30 0t30 0t30 0"/></g>
        <path d="M-20 300L150 70 250 190 330 110 470 300Z" fill="#a8a29e"/><path d="M150 70l70 95-70-40-60 40Z" fill="#78716c" opacity=".35"/>
        <g class="ig-snowcap"><path d="M150 70l28 38-12-6-14 12-12-8-14 8Z" fill="#fff"/><path d="M330 110l24 28-10-4-12 10-10-6-12 6Z" fill="#fff"/></g>
        <g class="ig-cloud3" transform="translate(150 40)"><path d="M-40 10a20 20 0 0 1 36-12 16 16 0 0 1 30 4 14 14 0 0 1 4 26h-64a14 14 0 0 1-6-18Z" fill="#cbd5e1"/></g>
        <g class="ig-cloud3 ig-cloud3b" transform="translate(320 70)"><path d="M-32 8a16 16 0 0 1 30-10 13 13 0 0 1 24 4 11 11 0 0 1 3 21h-52a11 11 0 0 1-5-15Z" fill="#cbd5e1"/></g>
        <g class="ig-rainfx">${Array.from({ length: 22 }, (_, i) => `<path d="M${105 + (i % 11) * 28} ${70 + Math.floor(i / 11) * 20}l-5 14" style="animation-delay:${(i % 7) * 0.13}s"/>`).join('')}</g>
        <path class="ig-draw ig-s2" pathLength="1" d="M165 110q12 50 60 92"/>
        <path class="ig-draw ig-s2" pathLength="1" d="M330 130q-20 50-80 80"/>
        <path class="ig-draw ig-s2" pathLength="1" d="M120 140q20 40 105 62"/>
        <path class="ig-draw ig-s3" pathLength="1" d="M225 202q60 30 140 40q80 10 160 70"/>
        <path class="ig-draw ig-s4" pathLength="1" d="M525 312q30 22 70 30"/>
        <g class="ig-village"><g transform="translate(420 250)"><rect x="-14" y="-10" width="28" height="20" fill="#fde68a" stroke="#78350f"/><path d="M-18-10L0-24L18-10Z" fill="#b91c1c"/></g><g transform="translate(462 262)"><rect x="-12" y="-8" width="24" height="16" fill="#fecaca" stroke="#78350f"/><path d="M-15-8L0-20L15-8Z" fill="#b91c1c"/></g>
          <g fill="#16a34a"><circle cx="380" cy="272" r="9"/><circle cx="394" cy="280" r="7"/><circle cx="490" cy="282" r="8"/></g></g>
        <g class="ig-fish"><path d="M660 352q12-10 24 0q-12 10-24 0Zm24 0l8-6v12Z" fill="#f97316"/></g>
        ${[[160, 58], [225, 190], [370, 236], [590, 336]].map(([x, y], i) => `<g class="ig-rbadge" data-rb="${i}" transform="translate(${x} ${y})"><circle r="15"/><text y="5" text-anchor="middle">${fa(i + 1)}</text></g>`).join('')}
      </svg>
      <div class="ig-steps" role="group" aria-label="مرحله‌های ساختن رود">${STEPS.map((s, i) => `<button type="button" class="ig-stepbtn" data-st="${i}" ${i ? 'disabled' : ''}>${s[0]}</button>`).join('')}</div>
      <div class="jg-say" role="status" aria-live="polite">دکمهٔ «۱. سرچشمه» را بزن تا ابرها ببارند. 👆</div>
    </div>`;
    const scene = el.querySelector('.ig-riverscene');
    const svg = el.querySelector('svg');
    const ck = checks(scene, STEPS.map((s) => s[1]), hooks);
    el.querySelectorAll('.ig-stepbtn').forEach((b) => b.addEventListener('click', () => {
      const i = Number(b.dataset.st);
      scene.dataset.step = String(i + 1);
      scene.classList.add('s' + (i + 1));
      b.disabled = true; b.classList.add('is-done');
      const nb = el.querySelector(`[data-st="${i + 1}"]`); if (nb) { nb.disabled = false; nb.focus({ preventScroll: true }); }
      hooks.sound?.(i === 3 ? 'win' : 'step');
      say(el, STEPS[i][2], i === 3 ? 'is-win' : '');
      ck.set(i);
      if (i === 3) fireworks(svg, 590, 336, 16);
    }));
    return { destroy() {} };
  };
  function qanatScene(el, hooks) {
    const sy = (x) => 70 + x * 0.3;           // سطح زمین
    const ty = (x) => 250 + (x - 150) * 36 / 570; // کف تونل (کمی شیب به سمت مظهر)
    const shafts = [150, 260, 370, 480, 590];
    const OUT = 720;
    el.innerHTML = `<div class="jg-scene ig-qanatscene">
      <svg class="jg-svg" viewBox="0 0 800 400" role="group" aria-label="برش قنات؛ مادرچاه، چاه‌ها و مظهر قنات را به ترتیب بزن">
        <defs><linearGradient id="igSky4" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bae6fd"/><stop offset="1" stop-color="#f0f9ff"/></linearGradient>
          <pattern id="igSoil" width="18" height="18" patternUnits="userSpaceOnUse"><rect width="18" height="18" fill="#d6b48c"/><circle cx="4" cy="5" r="1.4" fill="#b08a5a"/><circle cx="13" cy="12" r="1.1" fill="#b08a5a"/></pattern></defs>
        <rect width="800" height="400" fill="url(#igSky4)"/>
        <path d="M0 ${sy(0)}L800 ${sy(800)}V400H0Z" fill="url(#igSoil)"/>
        <path d="M0 ${sy(0)}L800 ${sy(800)}" stroke="#65a30d" stroke-width="6"/>
        <path d="M0 196Q160 210 330 250T560 320L560 330Q330 300 0 286Z" fill="#38bdf8" opacity=".7" class="ig-aquifer"/>
        <text class="ig-svg-label ig-on-dark" x="120" y="250" text-anchor="middle">سفرهٔ آب زیرزمینی</text>
        <path d="M0 330Q300 320 800 350V400H0Z" fill="#57534e"/><text class="ig-svg-label ig-on-dark" x="420" y="378" text-anchor="middle">سنگ غیرقابل نفوذ</text>
        <g class="ig-tunnel">${shafts.slice(1).map((x, k) => { const x0 = shafts[k]; return `<path class="ig-tseg" data-seg="${k}" d="M${x0} ${R2(ty(x0))}L${x} ${R2(ty(x))}"/>`; }).join('')}<path class="ig-tseg" data-seg="4" d="M590 ${R2(ty(590))}L${OUT} ${R2(sy(OUT))}"/></g>
        <g class="ig-water">${shafts.slice(1).map((x, k) => { const x0 = shafts[k]; return `<path class="ig-wseg" data-wseg="${k}" pathLength="1" d="M${x0} ${R2(ty(x0))}L${x} ${R2(ty(x))}"/>`; }).join('')}<path class="ig-wseg" data-wseg="4" pathLength="1" d="M590 ${R2(ty(590))}L${OUT} ${R2(sy(OUT))}"/></g>
        ${shafts.map((x, k) => `<g class="ig-shaft ${k === 0 ? 'is-mother is-next' : ''}" data-shaft="${k}" tabindex="0" role="button" aria-label="${k === 0 ? 'مادرچاه' : 'چاه شمارهٔ ' + fa(k + 1)}">
          <rect class="ig-shaft-hole" x="${x - 9}" y="${R2(sy(x))}" width="18" height="${R2(ty(x) - sy(x) + 6)}" rx="3"/>
          ${k === 0 ? `<rect class="ig-mother-water" x="${x - 7}" y="${R2(ty(x) - 40)}" width="14" height="46"/>` : ''}
          <path d="M${x - 16} ${R2(sy(x) - 2)}h32" stroke="#78350f" stroke-width="6" stroke-linecap="round"/>
          <circle class="ig-shaft-ring" cx="${x}" cy="${R2(sy(x) - 14)}" r="12"/></g>`).join('')}
        <text class="ig-svg-label ig-mother-label" x="150" y="${R2(sy(150) - 34)}" text-anchor="middle">مادرچاه</text>
        <g class="ig-outlet" data-out tabindex="0" role="button" aria-label="مظهر قنات"><circle cx="${OUT}" cy="${R2(sy(OUT))}" r="16" class="ig-shaft-ring"/><text class="ig-svg-label" x="${OUT - 6}" y="${R2(sy(OUT) - 28)}" text-anchor="middle">مظهر قنات</text></g>
        <path class="ig-stream" pathLength="1" d="M${OUT} ${R2(sy(OUT))}q30 8 80 18"/>
        <g class="ig-farm">${[[748, 288], [770, 296], [792, 302], [735, 300], [760, 310]].map(([x, y], i) => `<g transform="translate(${x} ${y})" style="--dl:${i * 0.12}s"><path d="M0 0v-18" stroke="#15803d" stroke-width="2.4"/><path d="M0-12q-9-2-10-9 8 1 10 9ZM0-16q8-3 9-10-8 1-9 10Z" fill="#22c55e"/></g>`).join('')}</g>
      </svg>
      <div class="jg-say" role="status" aria-live="polite">قنات را از «مادرچاه» شروع کن: روی چاهی که می‌درخشد بزن. 👆</div>
    </div>`;
    const scene = el.querySelector('.ig-qanatscene');
    const svg = el.querySelector('svg');
    const ck = checks(scene, ['مادرچاه را پیدا کن', 'تونل را چاه به چاه بکن', 'آب را به مظهر قنات برسان'], hooks);
    let at = 0;
    const next = () => {
      svg.querySelectorAll('.ig-shaft, .ig-outlet').forEach((s) => s.classList.remove('is-next'));
      (at < shafts.length ? svg.querySelector(`[data-shaft="${at}"]`) : svg.querySelector('[data-out]'))?.classList.add('is-next');
    };
    const tapShaft = (k) => {
      if (k !== at) { hooks.sound?.('err'); say(el, k < at ? 'این چاه را قبلاً کنده‌ای؛ چاه بعدی می‌درخشد. ✨' : 'به ترتیب پیش برو؛ قنات از مادرچاه شروع می‌شود و چاه به چاه جلو می‌رود.', 'is-bad'); return; }
      const g = svg.querySelector(`[data-shaft="${k}"]`);
      g.classList.add('is-dug');
      if (k === 0) { scene.classList.add('has-mother'); ck.set(0); say(el, '<b>مادرچاه</b> اولین و عمیق‌ترین چاه قنات است که به سفرهٔ آب زیرزمینی می‌رسد. حالا چاه بعدی را بزن تا تونل کنده شود. ⛏️'); }
      else {
        svg.querySelector(`[data-seg="${k - 1}"]`)?.classList.add('is-dug');
        setTimeout(() => svg.querySelector(`[data-wseg="${k - 1}"]`)?.classList.add('is-on'), 250);
        say(el, `تونل تا چاه ${fa(k + 1)} کنده شد و آب در آن راه افتاد؛ تونل کمی شیب دارد تا آب <b>خودبه‌خود</b> جاری شود. 💧`);
        if (k === shafts.length - 1) { ck.set(1); say(el, 'تونل به آخرین چاه رسید! حالا روی <b>مظهر قنات</b> بزن تا آب از زمین بیرون بیاید.'); }
      }
      hooks.sound?.('step');
      at++; next();
    };
    svg.querySelectorAll('[data-shaft]').forEach((s) => keyAct(s, () => tapShaft(Number(s.dataset.shaft))));
    keyAct(svg.querySelector('[data-out]'), () => {
      if (at < shafts.length) { hooks.sound?.('err'); say(el, 'هنوز تونل به این‌جا نرسیده؛ اول همهٔ چاه‌ها را به ترتیب بکن.', 'is-bad'); return; }
      if (scene.classList.contains('is-flowing')) return;
      svg.querySelector('[data-seg="4"]')?.classList.add('is-dug');
      svg.querySelector('[data-wseg="4"]')?.classList.add('is-on');
      scene.classList.add('is-flowing');
      ck.set(2); hooks.sound?.('win');
      fireworks(svg, OUT, sy(OUT), 14);
      say(el, '<b>آب به مظهر قنات رسید و مزرعه سبز شد!</b> 🌱 چون آب قنات از زیر زمین می‌گذرد، تبخیر و آلودگی آن بسیار کم است. ایرانیان اولین سازندگان قنات بودند.', 'is-win');
    });
    return { destroy() {} };
  }

  /* ════════════ ۴) رودهای ایران و نگهبانی از آب ════════════ */
  REG.kinds.watermap = function (el, mode, hooks) {
    if (mode === 1) return houseScene(el, hooks);
    const LIST = ['karun', 'zayandeh', 'sefidrud', 'aras', 'atrak', 'zarrineh'];
    el.innerHTML = `<div class="jg-scene ig-mapscene">
      <div class="ig-map-wrap">${A.iranMap({ interactive: true, label: 'نقشهٔ رودهای ایران؛ روی هر رود بزن', rivers: true, only: LIST, mountains: true, cities: ['ahvaz', 'isfahan', ['rasht', { dy: 22 }], 'tabriz', 'tehran'], extra: Object.entries(A.DEST_AT).filter(([k]) => k !== 'oman').map(([k, [la, lo]]) => { const [x, y] = P('iran', la, lo); return `<circle class="ig-dest" data-dest="${k}" cx="${x}" cy="${y}" r="24"/>`; }).join('') + Object.values(A.MOUNTAINS).map((m, i) => { const [la, lo] = m.pts[i ? 4 : 3]; const [x, y] = P('iran', la, lo); return `<text class="ig-mount-label" x="${x + (i ? 40 : 0)}" y="${y + (i ? 10 : 30)}" text-anchor="middle">${m.name}</text>`; }).join('') })}</div>
      <div class="jg-say" role="status" aria-live="polite">رودها روی نقشه کم‌رنگ‌اند. روی هر رود بزن تا آبش راه بیفتد! 👆</div>
    </div>`;
    const scene = el.querySelector('.ig-mapscene');
    const svg = el.querySelector('svg');
    const ck = checks(scene, ['رودی که به خلیج فارس می‌ریزد', 'رودی که به تالاب گاوخونی می‌ریزد', 'سه رودی که به دریای خزر می‌ریزند', 'رودی که به دریاچهٔ ارومیه می‌ریزد'], hooks);
    const caspian = new Set();
    const tap = (k) => {
      const r = A.RIVERS[k];
      svg.querySelectorAll('.ig-river').forEach((g) => g.classList.toggle('is-hl', g.dataset.river === k));
      const g = svg.querySelector(`[data-river="${k}"]`);
      g.classList.add('is-on');
      svg.querySelectorAll('.ig-dest').forEach((d) => d.classList.toggle('is-hl', d.dataset.dest === r.to));
      hooks.sound?.('tap');
      say(el, `<b>${r.name}</b> از ${r.from} سرچشمه می‌گیرد، از ${r.via} می‌گذرد و به <b>${A.DEST[r.to]}</b> می‌ریزد.${k === 'sefidrud' ? ' سفیدرود از به هم پیوستن قزل‌اوزن و شاهرود در منجیل ساخته می‌شود.' : ''}${k === 'karun' ? ' کارون از شهر اهواز می‌گذرد.' : ''}`);
      if (r.to === 'gulf') ck.set(0);
      if (r.to === 'gavkhuni') ck.set(1);
      if (r.to === 'caspian') { caspian.add(k); if (caspian.size === 3) ck.set(2); }
      if (r.to === 'urmia') ck.set(3);
    };
    svg.querySelectorAll('.ig-river').forEach((g) => keyAct(g, () => tap(g.dataset.river)));
    return { destroy() {} };
  };
  function houseScene(el, hooks) {
    const FIX = [
      { id: 'brush', label: 'مسواک با شیر باز', tip: 'هنگام مسواک زدن شیر آب را ببند.' },
      { id: 'shower', label: 'دوش طولانی', tip: 'دوش گرفتن را کوتاه کن.' },
      { id: 'yard', label: 'شستن حیاط با شلنگ', tip: 'حیاط را با جارو تمیز کن، نه با شلنگ آب.' },
      { id: 'car', label: 'شستن ماشین با شلنگ', tip: 'ماشین را با سطل و دستمال بشوی.' },
      { id: 'farm', label: 'آبیاری غرقابی مزرعه', tip: 'با آبیاری قطره‌ای آب هدر نمی‌رود.' }
    ];
    const drops = (x, y, n = 5) => `<g class="ig-leak">${Array.from({ length: n }, (_, i) => `<path d="M${x + (i % 3) * 4 - 4} ${y}q-3 5 0 7 3-2 0-7Z" style="animation-delay:${i * 0.18}s"/>`).join('')}</g>`;
    el.innerHTML = `<div class="jg-scene ig-house">
      <svg class="jg-svg" viewBox="0 0 800 420" role="group" aria-label="خانه و مزرعه؛ کارهایی که آب را هدر می‌دهند پیدا کن">
        <rect width="800" height="420" fill="#e0f2fe"/><rect y="330" width="800" height="90" fill="#a3e635"/>
        <g class="ig-hs-house"><rect x="30" y="80" width="360" height="250" fill="#fff7ed" stroke="#7c2d12" stroke-width="3"/><path d="M14 84L210 10l196 74Z" fill="#b91c1c" stroke="#7c2d12" stroke-width="3"/><path d="M210 80v250" stroke="#7c2d12" stroke-width="3"/><path d="M30 205h360" stroke="#7c2d12" stroke-width="3"/>
          <text class="ig-svg-label" x="120" y="102" text-anchor="middle">دستشویی</text><text class="ig-svg-label" x="300" y="102" text-anchor="middle">حمام</text>
          <g class="ig-fix" data-fix="brush" tabindex="0" role="button" aria-label="مسواک زدن"><rect x="70" y="150" width="90" height="16" rx="6" fill="#cbd5e1"/><path d="M110 132h22v8h-10v6" stroke="#64748b" stroke-width="5" fill="none"/><path class="ig-water-run" d="M122 146v8" stroke="#38bdf8" stroke-width="5"/>
            <g transform="translate(70 152)">${A.person(0, 0, '#0ea5e9', 1.6)}</g><path d="M78 128l16-6" stroke="#f472b6" stroke-width="4" stroke-linecap="round"/><circle class="ig-hot" cx="120" cy="140" r="34"/></g>
          <g class="ig-fix" data-fix="shower" tabindex="0" role="button" aria-label="دوش گرفتن"><path d="M300 120v12h20" stroke="#64748b" stroke-width="5" fill="none"/><circle cx="324" cy="134" r="8" fill="#94a3b8"/><g class="ig-water-run">${Array.from({ length: 6 }, (_, i) => `<path d="M${318 + i * 3} 142l${i - 4} 40" stroke="#38bdf8" stroke-width="2.5"/>`).join('')}</g>
            <g transform="translate(318 186)">${A.person(0, 0, '#f97316', 1.4)}</g><g class="ig-timer" transform="translate(255 150)"><circle r="16" fill="#fff" stroke="#dc2626" stroke-width="3"/><path d="M0-9v9l6 4" stroke="#dc2626" stroke-width="2.6" fill="none"/></g><circle class="ig-hot" cx="310" cy="160" r="40"/></g>
          <text class="ig-svg-label" x="210" y="228" text-anchor="middle">حیاط</text>
          <g class="ig-fix" data-fix="yard" tabindex="0" role="button" aria-label="شستن حیاط"><g transform="translate(90 300)">${A.person(0, 0, '#16a34a', 1.6)}</g><path d="M100 300q30-10 60 10" stroke="#16a34a" stroke-width="5" fill="none"/><path class="ig-water-run" d="M160 310q20 0 40 14" stroke="#38bdf8" stroke-width="6" fill="none"/><ellipse class="ig-water-run" cx="215" cy="324" rx="40" ry="6" fill="#7dd3fc"/><circle class="ig-hot" cx="160" cy="300" r="40"/></g>
          <g class="ig-fix" data-fix="car" tabindex="0" role="button" aria-label="شستن ماشین"><path d="M270 316v-20l20-22h50l22 22v20Z" fill="#2563eb"/><circle cx="292" cy="318" r="9" fill="#111827"/><circle cx="342" cy="318" r="9" fill="#111827"/><path class="ig-water-run" d="M380 262q-20 10-40 30" stroke="#38bdf8" stroke-width="5" fill="none"/>${drops(330, 300, 4)}<circle class="ig-hot" cx="330" cy="290" r="44"/></g>
        </g>
        <g class="ig-fix" data-fix="farm" tabindex="0" role="button" aria-label="آبیاری مزرعه"><text class="ig-svg-label" x="600" y="200" text-anchor="middle">مزرعه</text>
          <rect x="440" y="230" width="330" height="100" fill="#a16207" opacity=".55"/><rect class="ig-flood" x="440" y="230" width="330" height="100" fill="#38bdf8" opacity=".55"/>
          <g class="ig-drip">${[255, 285, 315].map((y) => `<path d="M440 ${y}h330" stroke="#111827" stroke-width="3"/>${Array.from({ length: 10 }, (_, i) => `<path d="M${460 + i * 32} ${y + 3}q-2 4 0 6 2-2 0-6Z" fill="#0ea5e9" class="ig-dripdrop" style="animation-delay:${i * 0.1}s"/>`).join('')}`).join('')}</g>
          <g fill="#22c55e">${Array.from({ length: 30 }, (_, i) => `<circle class="ig-plant" cx="${460 + (i % 10) * 32}" cy="${250 + Math.floor(i / 10) * 30}" r="7"/>`).join('')}</g><circle class="ig-hot" cx="605" cy="280" r="60"/></g>
        <g class="ig-meter" transform="translate(600 40)"><rect x="-150" y="-6" width="300" height="70" rx="14" fill="#fff" stroke="#0369a1" stroke-width="2"/><text x="0" y="18" text-anchor="middle" class="ig-svg-label">آب هدر رفته</text><rect x="-130" y="30" width="260" height="18" rx="9" fill="#e2e8f0"/><rect class="ig-meter-bar" x="-130" y="30" width="260" height="18" rx="9" fill="#ef4444"/></g>
      </svg>
      <div class="jg-say" role="status" aria-live="polite">هر جایی که آب هدر می‌رود می‌درخشد. رویش بزن تا درستش کنی! 👆</div>
    </div>`;
    const scene = el.querySelector('.ig-house');
    const svg = el.querySelector('svg');
    const ck = checks(scene, FIX.map((f) => f.label), hooks);
    let fixed = 0;
    svg.querySelectorAll('[data-fix]').forEach((g) => keyAct(g, () => {
      if (g.classList.contains('is-fixed')) return;
      const k = FIX.findIndex((f) => f.id === g.dataset.fix);
      g.classList.add('is-fixed'); fixed++;
      svg.querySelector('.ig-meter-bar').setAttribute('width', String(R2(260 * (1 - fixed / FIX.length))));
      hooks.sound?.('win');
      const bb = g.getBBox ? g.getBBox() : { x: 400, y: 200, width: 0, height: 0 };
      fireworks(svg, bb.x + bb.width / 2, bb.y + bb.height / 2, 10);
      say(el, fixed === FIX.length ? '<b>آفرین نگهبان آب!</b> آب مایهٔ حیات است و کمبود آن خطر بزرگی است؛ بیایید قدر نعمت آب سالم را بدانیم. 💧' : `<b>درست شد!</b> ${FIX[k].tip}`, fixed === FIX.length ? 'is-win' : '');
      ck.set(k);
    }));
    return { destroy() {} };
  }

  REG.helpers = { checks, say, fireworks, confetti, keyAct, sorter, shuffle, seeded };
  REG.mount = function (el, kind, mode, hooks) {
    const fn = REG.kinds[kind];
    if (!el || !fn) return null;
    try { return fn(el, mode, hooks || {}) || { destroy() {} }; } catch (e) { el.innerHTML = '<p class="feedback-box">این صحنه بارگذاری نشد.</p>'; if (root.console) console.error(e); return { destroy() {} }; }
  };
})(window);
