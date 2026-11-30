/* جهان‌گرد کوچک — صحنه‌های زندهٔ درس ۱۲ «حرکت‌های زمین»
   JahanScenes.mount(el, kind, mode, hooks) ← { destroy() }
   hooks: { sound(kind), mission() } — mission وقتی صدا زده می‌شود که مأموریت گام انجام شود. */
(function (root) {
  'use strict';

  const A = root.JahanArt;
  const M = root.JahanWorld;
  const { fa, esc, uid } = A;
  const reduce = () => root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const R2 = (v) => Math.round(v * 10) / 10;
  const REG = root.JahanScenes = root.JahanScenes || { kinds: {} };

  /* ───── ابزارهای مشترک ───── */
  function loop(fn) {
    if (!root.requestAnimationFrame) return () => {};
    let id = 0, last = performance.now(), alive = true;
    const tick = (t) => {
      if (!alive) return;
      const dt = Math.min(64, t - last); last = t;
      if (!document.hidden) fn(dt, t);
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => { alive = false; cancelAnimationFrame(id); };
  }
  function svgPoint(svg, e) {
    if (!svg || !svg.getScreenCTM || !svg.createSVGPoint) return null;
    const m = svg.getScreenCTM(); if (!m) return null;
    const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY;
    return p.matrixTransform(m.inverse());
  }
  /* فهرست تیک‌های مأموریت */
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
        if (!fired && done.size === items.length) { fired = true; setTimeout(() => hooks.mission?.(), 350); }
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
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.setAttribute('class', 'jg-burst');
    g.setAttribute('transform', `translate(${x} ${y})`);
    const cols = ['#fde047', '#f472b6', '#38bdf8', '#4ade80', '#fb923c'];
    g.innerHTML = Array.from({ length: n }, (_, i) => `<circle r="4" fill="${cols[i % cols.length]}" style="--a:${(360 / n) * i}deg;--d:${40 + (i % 3) * 16}px"/>`).join('');
    svg.appendChild(g);
    setTimeout(() => g.remove(), 1100);
  }

  /* کرهٔ چرخان: نوار نقشهٔ استوانه‌ای که داخل دایره سُر می‌خورد */
  function spinGlobe(r, opts = {}) {
    const g = uid('sg');
    const s = (2 * r) / 360;
    return `<g class="jg-sg">
      <defs><clipPath id="${g}c"><circle r="${r}"/></clipPath>
        <radialGradient id="${g}o" cx="40%" cy="36%" r="72%"><stop offset="0" stop-color="#6cc6ff"/><stop offset=".75" stop-color="#1e6fd8"/><stop offset="1" stop-color="#0b347d"/></radialGradient>
        <radialGradient id="${g}s" cx="50%" cy="50%" r="50%"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#020617" stop-opacity=".55"/></radialGradient>
        <radialGradient id="${g}h" cx="32%" cy="28%" r="45%"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
      <circle r="${R2(r * 1.12)}" fill="#7dd3fc" opacity=".16"/>
      <circle r="${r}" fill="url(#${g}o)"/>
      <g clip-path="url(#${g}c)"><g transform="scale(${R2(s * 1000) / 1000})"><g class="jg-sg-strip" transform="translate(-540 -180)">
        <path d="${M.equirect}" fill="#4cbb6c"/><path d="${M.equirect}" fill="#4cbb6c" transform="translate(720 0)"/>
      </g></g></g>
      <circle r="${r}" fill="url(#${g}s)"/><circle r="${r}" fill="url(#${g}h)"/>
      ${opts.night ? `<g clip-path="url(#${g}c)" class="jg-sg-night"><rect x="${-r}" y="${-r}" width="${r}" height="${2 * r}" fill="#020617" opacity=".5"/></g>` : ''}
    </g>`;
  }
  function spinGlobeTick(el, u) {
    const strip = el.querySelector('.jg-sg-strip');
    if (strip) strip.setAttribute('transform', `translate(${R2(-900 + (((u % 720) + 720) % 720))} -180)`);
  }

  /* ════════════ ۱) منظومهٔ شمسی ════════════ */
  REG.kinds.solar = function (el, mode, hooks) {
    const P = A.PLANETS;
    if (mode === 0) {
      const W = 800, H = 440, cx = 400, cy = 222;
      const orb = P.map((p, i) => { const rx = 74 + i * 42; return { rx, ry: R2(rx * 0.34), a: (i * 1.9) % (2 * Math.PI), w: 0.0011 * Math.pow(74 / rx, 1.5) * 1.6 }; });
      el.innerHTML = `<div class="jg-scene jg-space">
        <svg class="jg-svg" viewBox="0 0 ${W} ${H}" role="group" aria-label="منظومهٔ شمسی متحرک: خورشید در وسط و هشت سیاره که دورش می‌گردند" direction="rtl">
          <defs><radialGradient id="jgNeb" cx="70%" cy="20%" r="60%"><stop offset="0" stop-color="#7c3aed" stop-opacity=".35"/><stop offset="1" stop-color="#0b1437" stop-opacity="0"/></radialGradient></defs>
          <rect width="${W}" height="${H}" fill="#070d2b"/><rect width="${W}" height="${H}" fill="url(#jgNeb)"/>${A.stars(W, H, 90, 21)}
          <g class="jg-orbits">${orb.map((o, i) => `<ellipse data-orb="${i}" cx="${cx}" cy="${cy}" rx="${o.rx}" ry="${o.ry}" fill="none" stroke="#a5b4fc" stroke-opacity=".28" stroke-width="1.2"/>`).join('')}</g>
          <g class="jg-back"></g>
          ${A.sun(cx, cy, 40, { face: true })}
          <g class="jg-front"></g>
        </svg>
        <div class="jg-say" role="status" aria-live="polite">روی یک سیاره بزن! 👆</div>
        <div class="jg-ctl"><button type="button" class="jg-btn" data-act="pause">⏸ توقف</button><button type="button" class="jg-btn" data-act="names" aria-pressed="false">نام همه</button></div>
      </div>`;
      const svg = el.querySelector('svg');
      const back = svg.querySelector('.jg-back'), front = svg.querySelector('.jg-front');
      const nodes = P.map((p, i) => {
        const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        g.setAttribute('class', 'jg-pl-node');
        g.setAttribute('tabindex', '0');
        g.setAttribute('role', 'button');
        g.setAttribute('aria-label', `سیارهٔ ${p.name}`);
        g.innerHTML = `<circle r="${Math.max(18, p.r + 8)}" fill="transparent"/>${p.earth ? `<circle class="jg-pulse" r="${p.r + 6}" fill="none" stroke="#7dd3fc" stroke-width="2"/>` : ''}${A.planet(p, p.r)}<text class="jg-pl-name" y="${p.r + 16}" text-anchor="middle">${p.name}</text>`;
        back.appendChild(g);
        return g;
      });
      const ck = checks(el.querySelector('.jg-scene'), P.map((p) => p.name), hooks);
      el.querySelectorAll('.jg-checks li').forEach((li, i) => li.insertAdjacentHTML('afterbegin', `<svg viewBox="-14 -14 28 28" class="jg-ck-pl" aria-hidden="true">${A.planet(P[i], i === 4 || i === 5 ? 9 : 7)}</svg>`));
      const ORD = ['اول', 'دوم', 'سوم', 'چهارم', 'پنجم', 'ششم', 'هفتم', 'هشتم'];
      const choose = (i) => {
        nodes.forEach((n, k) => n.classList.toggle('is-on', k === i));
        svg.querySelectorAll('[data-orb]').forEach((o, k) => o.classList.toggle('is-on', k === i));
        say(el, `<b>${P[i].name}</b> — سیارهٔ ${ORD[i]} از خورشید. ${esc(P[i].fact)}`, P[i].earth ? 'is-earth' : '');
        hooks.sound?.('tap');
        ck.set(i);
      };
      nodes.forEach((n, i) => { n.addEventListener('click', () => choose(i)); n.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(i); } }); });
      let run = !reduce();
      const place = () => orb.forEach((o, i) => {
        const x = cx + o.rx * Math.cos(o.a), y = cy + o.ry * Math.sin(o.a);
        nodes[i].setAttribute('transform', `translate(${R2(x)} ${R2(y)}) scale(${R2(0.85 + 0.15 * (Math.sin(o.a) + 1) / 2 * 2) / 1})`);
        const want = Math.sin(o.a) < 0 ? back : front;
        if (nodes[i].parentNode !== want) want.appendChild(nodes[i]);
      });
      place();
      const stop = loop((dt) => { if (!run) return; orb.forEach((o) => { o.a += o.w * dt; }); place(); });
      const pb = el.querySelector('[data-act="pause"]');
      pb.onclick = () => { run = !run; pb.textContent = run ? '⏸ توقف' : '▶ حرکت'; };
      if (!run) pb.textContent = '▶ حرکت';
      const nb = el.querySelector('[data-act="names"]');
      nb.onclick = () => { const on = svg.classList.toggle('show-names'); nb.setAttribute('aria-pressed', String(on)); };
      return { destroy: stop };
    }
    /* حالت ۲: دو حرکت زمین */
    const W = 800, H = 430, cx = 400, cy = 215, rx = 300, ry = 120;
    el.innerHTML = `<div class="jg-scene jg-space">
      <svg class="jg-svg" viewBox="0 0 ${W} ${H}" role="group" aria-label="زمین که هم دور خودش می‌چرخد و هم دور خورشید می‌گردد" direction="rtl">
        <rect width="${W}" height="${H}" fill="#070d2b"/>${A.stars(W, H, 80, 8)}
        <ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" stroke="#fbbf24" stroke-opacity=".45" stroke-width="2" stroke-dasharray="6 6" class="jg-orbit-line"/>
        <g class="jg-orbit-tag" opacity=".25"><path d="M${cx + 120} ${cy - ry - 8}q-60 -10 -120 -4" fill="none" stroke="#fbbf24" stroke-width="3" marker-end="url(#jgArr)"/><text x="${cx + 60}" y="${cy - ry - 22}" text-anchor="middle" class="jg-svg-tag">گردش به دور خورشید: ۳۶۵ روز</text></g>
        <defs><marker id="jgArr" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5 0 10Z" fill="#fbbf24"/></marker><marker id="jgArr2" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5 0 10Z" fill="#7dd3fc"/></marker></defs>
        ${A.sun(cx, cy, 52, { face: true })}
        <g class="jg-earth-wrap"><g class="jg-earth-spin">${spinGlobe(38)}</g>
          <g class="jg-spin-tag" opacity=".25"><path d="M-30 -52a46 46 0 0 1 60 0" fill="none" stroke="#7dd3fc" stroke-width="3" marker-end="url(#jgArr2)"/><text y="-62" text-anchor="middle" class="jg-svg-tag jg-blue">چرخش به دور خود: ۲۴ ساعت</text></g></g>
      </svg>
      <div class="jg-ctl jg-ctl-big">
        <button type="button" class="jg-toggle" data-act="spin" aria-pressed="false"><span class="jg-tg-dot"></span>⟳ چرخش به دور خود</button>
        <button type="button" class="jg-toggle" data-act="orbit" aria-pressed="false"><span class="jg-tg-dot"></span>◎ گردش به دور خورشید</button>
      </div>
      <div class="jg-say" role="status" aria-live="polite">هر دو دکمه را روشن کن! زمین این دو کار را همیشه با هم انجام می‌دهد.</div>
    </div>`;
    const scene = el.querySelector('.jg-scene');
    const ck = checks(scene, ['چرخش به دور خود', 'گردش به دور خورشید', 'هر دو با هم'], hooks);
    const wrap = el.querySelector('.jg-earth-wrap');
    let spin = false, orbit = false, a = Math.PI * 0.7, u = 0, both = 0;
    const place = () => { const x = cx + rx * Math.cos(a), y = cy + ry * Math.sin(a); wrap.setAttribute('transform', `translate(${R2(x)} ${R2(y)}) scale(${R2(0.82 + 0.22 * (Math.sin(a) + 1) / 2)})`); };
    place();
    const tg = (k) => {
      const b = el.querySelector(`[data-act="${k}"]`);
      if (k === 'spin') spin = !spin; else orbit = !orbit;
      const on = k === 'spin' ? spin : orbit;
      b.setAttribute('aria-pressed', String(on));
      el.querySelector(k === 'spin' ? '.jg-spin-tag' : '.jg-orbit-tag').setAttribute('opacity', on ? '1' : '.25');
      hooks.sound?.('tap');
      if (on) ck.set(k === 'spin' ? 0 : 1);
      say(el, spin && orbit ? '<b>آفرین!</b> زمین هم دور خودش می‌چرخد (شب و روز) و هم دور خورشید می‌گردد (سال و فصل‌ها).' : on ? (k === 'spin' ? 'زمین مثل فرفره دور خودش می‌چرخد؛ هر دور ۲۴ ساعت.' : 'زمین دور خورشید سفر می‌کند؛ هر دور ۳۶۵ روز.') : 'دکمه خاموش شد.');
    };
    el.querySelector('[data-act="spin"]').onclick = () => tg('spin');
    el.querySelector('[data-act="orbit"]').onclick = () => tg('orbit');
    const stop = loop((dt) => {
      if (spin) { u += dt * 0.09; spinGlobeTick(wrap, u); }
      if (orbit) { a -= dt * 0.00035; place(); }
      if (spin && orbit) { both += dt; if (both > 1500) ck.set(2); }
    });
    return { destroy: stop };
  };

  /* ════════════ ۲) چرخش زمین: شب و روز ════════════ */
  REG.kinds.spin = function (el, mode, hooks) {
    const W = 800, H = 430, ex = 300, ey = 215, S = 1.5;
    const ring = Array.from({ length: 24 }, (_, h) => {
      const ang = (12 - h) * 15 * Math.PI / 180; // ظهر سمت راست؛ ساعت‌ها خلاف عقربه‌ها جلو می‌روند (۶ پایین، ۱۸ بالا)
      const rr = 178;
      const x = ex + rr * Math.cos(ang), y = ey - rr * Math.sin(ang) * -1;
      const big = h % 6 === 0;
      return `<g class="jg-hr ${big ? 'big' : ''}" transform="translate(${R2(x)} ${R2(ey + (y - ey))})"><circle r="${big ? 13 : 9}" fill="${h >= 6 && h < 18 ? '#fde68a' : '#1e293b'}" stroke="${h >= 6 && h < 18 ? '#f59e0b' : '#64748b'}" stroke-width="1.5"/><text y="${big ? 4.5 : 3.5}" text-anchor="middle" class="jg-hr-t ${h >= 6 && h < 18 ? '' : 'n'}">${fa(h)}</text></g>`;
    }).join('');
    el.innerHTML = `<div class="jg-scene jg-space">
      <svg class="jg-svg jg-spin-svg" viewBox="0 0 ${W} ${H}" role="group" aria-label="کرهٔ زمین از بالای قطب شمال که می‌چرخد؛ خورشید سمت راست است" direction="rtl">
        <rect width="${W}" height="${H}" fill="#070d2b"/>${A.stars(W, H, 70, 33)}
        <g class="jg-sunbeam" opacity=".18">${[-120, -60, 0, 60, 120].map((d) => `<path d="M690 ${ey + d * 0.3}L${ex + 40} ${ey + d * 1.1}" stroke="#ffe066" stroke-width="16"/>`).join('')}</g>
        ${A.sun(740, ey, 52, { face: true })}
        ${mode === 1 ? `<g class="jg-ring">${ring}</g>` : ''}
        <g transform="translate(${ex} ${ey}) scale(${S})" class="jg-earth-hit">${A.polarEarth({ hour: 0 })}</g>
        <text x="${ex + 70}" y="${ey + 6}" class="jg-big-tag jg-day" text-anchor="middle">روز</text>
        <text x="${ex - 70}" y="${ey + 6}" class="jg-big-tag jg-nightw" text-anchor="middle">شب</text>
        ${mode === 0 ? `<g class="jg-term-tags"><text x="${ex}" y="${ey + 176}" text-anchor="middle" class="jg-svg-tag">طلوع (صبح)</text><text x="${ex}" y="${ey - 166}" text-anchor="middle" class="jg-svg-tag">غروب (عصر)</text></g>` : ''}
        <g class="jg-rot-arrow" transform="translate(${ex} ${ey})"><path d="${mode === 1 ? 'M193 52A200 200 0 0 0 153 -129' : 'M164 44A170 170 0 0 0 130 -109'}" fill="none" stroke="#7dd3fc" stroke-width="4" stroke-linecap="round" opacity=".7" marker-end="url(#jgArrS)"/></g>
        <defs><marker id="jgArrS" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0L10 5 0 10Z" fill="#7dd3fc"/></marker></defs>
        <g class="jg-clock" transform="translate(${ex + 230} 52)"><rect x="-82" y="-30" width="164" height="60" rx="16" fill="rgba(15,23,42,.85)" stroke="#334155"/><text class="jg-clock-t" y="2" text-anchor="middle">۰۰:۰۰</text><text class="jg-clock-s" y="22" text-anchor="middle">ساعت در ایران</text></g>
      </svg>
      <svg class="jg-sky" viewBox="0 0 800 170" role="img" aria-label="آسمان ایران در همین ساعت؛ خورشید از مشرق بالا می‌آید و در مغرب پایین می‌رود" direction="rtl">
        <defs><linearGradient id="jgSkyG" x1="0" x2="0" y1="0" y2="1"><stop class="jg-sky-a" offset="0" stop-color="#0b1437"/><stop class="jg-sky-b" offset="1" stop-color="#1e3a8a"/></linearGradient></defs>
        <rect width="800" height="170" fill="url(#jgSkyG)" class="jg-sky-bg"/>
        <g class="jg-sky-stars">${A.stars(800, 110, 40, 51)}</g>
        <path d="M60 150A340 125 0 0 1 740 150" fill="none" stroke="#fff" stroke-opacity=".25" stroke-dasharray="4 6"/>
        <g class="jg-sky-sun">${A.sun(0, 0, 18, { noRays: false })}</g>
        <g class="jg-sky-moon"><circle r="13" fill="#f8fafc"/><circle cx="6" cy="-4" r="12" fill="#1e3a8a" class="jg-moon-cut"/></g>
        <path d="M0 150L70 118 130 140 210 104 300 140 380 120 470 146 560 108 650 140 720 116 800 138V170H0Z" fill="#14532d"/>
        <path d="M0 158h800V170H0Z" fill="#166534"/>
        <g transform="translate(400 152)"><rect x="-26" y="-26" width="52" height="26" fill="#fef3c7" stroke="#92400e"/><path d="M-30-26L0-44l30 18Z" fill="#b45309"/><rect class="jg-house-win" x="-18" y="-18" width="10" height="9" fill="#1e293b"/><rect class="jg-house-win" x="8" y="-18" width="10" height="9" fill="#1e293b"/></g>
        <text x="40" y="30" class="jg-sky-dir" text-anchor="middle">مشرق</text><text x="760" y="30" class="jg-sky-dir" text-anchor="middle">مغرب</text>
        <text x="400" y="26" class="jg-sky-word" text-anchor="middle">نیمه‌شب</text>
      </svg>
      <div class="jg-ctl">
        <button type="button" class="jg-btn" data-act="play">▶ چرخش</button>
        <label class="jg-range"><span>ساعت ایران</span><input type="range" min="0" max="24" step="0.25" value="0" data-act="hour" aria-label="ساعت ایران را با چرخاندن زمین تغییر بده"></label>
        <button type="button" class="jg-btn" data-act="fast" aria-pressed="false">⏩ تند</button>
      </div>
      <div class="jg-say" role="status" aria-live="polite">${mode === 0 ? 'نقطهٔ قرمز ایران است. الان پشت به خورشید است، پس شب است. زمین را بچرخان!' : 'زمین را بچرخان و ساعت‌ها را بشمار تا یک دور کامل شود.'}</div>
      ${mode === 1 ? '<div class="jg-day-meter" aria-hidden="true"><span></span></div>' : ''}
    </div>`;
    const scene = el.querySelector('.jg-scene');
    const ck = mode === 0 ? checks(scene, ['طلوع خورشید (حدود ساعت ۶)', 'ظهر (ساعت ۱۲)', 'غروب خورشید (حدود ساعت ۱۸)'], hooks) : checks(scene, ['۶ ساعت', '۱۲ ساعت', '۱۸ ساعت', '۲۴ ساعت = یک شبانه‌روز!'], hooks);
    const spinG = el.querySelector('.jg-polar-spin');
    const svg = el.querySelector('.jg-spin-svg');
    const range = el.querySelector('[data-act="hour"]');
    let hour = 0, run = false, fast = false, acc = 0;
    const sky = el.querySelector('.jg-sky');
    const lerp = (a, b, t) => a + (b - a) * t;
    const mix = (c1, c2, t) => { const p = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)); const A1 = p(c1), B1 = p(c2); return '#' + A1.map((v, i) => Math.round(lerp(v, B1[i], t)).toString(16).padStart(2, '0')).join(''); };
    const SKY = [[0, '#050b24', '#0f1d4a'], [5, '#0b1437', '#1e3a8a'], [6, '#f97316', '#fde68a'], [7.5, '#38bdf8', '#bae6fd'], [12, '#0ea5e9', '#e0f2fe'], [16.5, '#38bdf8', '#bae6fd'], [18, '#db2777', '#fdba74'], [19.3, '#1e1b4b', '#4c1d95'], [24, '#050b24', '#0f1d4a']];
    function skyCol(h) { for (let i = 0; i < SKY.length - 1; i++) { const [h1, a1, b1] = SKY[i], [h2, a2, b2] = SKY[i + 1]; if (h >= h1 && h <= h2) { const t = (h - h1) / (h2 - h1); return [mix(a1, a2, t), mix(b1, b2, t)]; } } return [SKY[0][1], SKY[0][2]]; }
    function word(h) { if (h < 4.5 || h >= 22) return 'نیمه‌شب'; if (h < 5.5) return 'سپیده‌دم'; if (h < 7) return 'طلوع خورشید'; if (h < 11.5) return 'صبح'; if (h < 12.5) return 'ظهر'; if (h < 17.3) return 'بعدازظهر'; if (h < 18.7) return 'غروب خورشید'; return 'شب'; }
    function draw() {
      const th = A.polarThetaForHour(hour);
      spinG.setAttribute('transform', `rotate(${R2(-th)})`);
      const hh = Math.floor(hour) % 24, mm = Math.round((hour - Math.floor(hour)) * 60);
      el.querySelector('.jg-clock-t').textContent = fa(String(hh).padStart(2, '0') + ':' + String(mm % 60).padStart(2, '0'));
      const [c1, c2] = skyCol(hour % 24);
      sky.querySelector('.jg-sky-a').setAttribute('stop-color', c1);
      sky.querySelector('.jg-sky-b').setAttribute('stop-color', c2);
      const isDay = hour % 24 >= 6 && hour % 24 < 18;
      const t = ((hour % 24) - 6) / 12; // ۰ = طلوع، ۱ = غروب
      const ang = Math.PI * t;
      const sy = 150 - 125 * Math.sin(ang);
      /* مشرق سمت چپ (x=60) و مغرب سمت راست (x=740) */
      sky.querySelector('.jg-sky-sun').setAttribute('transform', `translate(${R2(400 - 340 * Math.cos(ang))} ${R2(isDay ? sy : 200)})`);
      const mt = (((hour % 24) - 18 + 24) % 24) / 12;
      sky.querySelector('.jg-sky-moon').setAttribute('transform', `translate(${R2(400 - 340 * Math.cos(Math.PI * mt))} ${R2(!isDay ? 150 - 110 * Math.sin(Math.PI * mt) : 220)})`);
      sky.querySelector('.jg-sky-stars').setAttribute('opacity', isDay ? '0' : '1');
      sky.querySelectorAll('.jg-house-win').forEach((w) => w.setAttribute('fill', isDay ? '#7dd3fc' : '#fde047'));
      sky.querySelector('.jg-moon-cut').setAttribute('fill', c2);
      sky.querySelector('.jg-sky-word').textContent = word(hour % 24);
      range.value = String(Math.round((hour % 24) * 4) / 4);
      if (mode === 1) { const m = el.querySelector('.jg-day-meter span'); if (m) m.style.width = Math.min(100, (acc / 24) * 100) + '%'; }
    }
    let lastSay = '';
    function advance(dh) {
      const prev = hour;
      hour = (hour + dh + 24 * 10) % 24;
      if (dh > 0) {
        acc += dh;
        const crossed = (target) => { const a = prev, b = prev + dh; return (a < target && b >= target) || (a < target + 24 && b >= target + 24); };
        if (mode === 0) {
          [[6, 0, 'طلوع! ایران وارد نیمهٔ روشن شد و خورشید از <b>مشرق</b> بالا آمد. ☀️'], [12, 1, 'ظهر! ایران درست رو به خورشید است؛ خورشید بالای سرمان است.'], [18, 2, 'غروب! ایران وارد نیمهٔ تاریک شد و خورشید در <b>مغرب</b> پایین رفت. 🌙']].forEach(([t, i, msg]) => { if (crossed(t)) { ck.set(i); say(el, msg); lastSay = msg; } });
        } else {
          [[6, 0], [12, 1], [18, 2], [24, 3]].forEach(([t, i]) => { if (acc >= t && !ck.has(i)) { ck.set(i); say(el, i === 3 ? '<b>هورا!</b> زمین یک دور کامل چرخید: ۲۴ ساعت = یک شبانه‌روز (یک روز و یک شب).' : `${fa(t)} ساعت گذشت؛ زمین ${['یک‌چهارم', 'نصف', 'سه‌چهارم'][i]} دور چرخیده است.`); if (i === 3) fireworks(svg, ex, ey, 18); } });
        }
      }
      draw();
    }
    draw();
    const pb = el.querySelector('[data-act="play"]');
    pb.onclick = () => { run = !run; pb.textContent = run ? '⏸ توقف' : '▶ چرخش'; hooks.sound?.('tap'); };
    const fb = el.querySelector('[data-act="fast"]');
    fb.onclick = () => { fast = !fast; fb.setAttribute('aria-pressed', String(fast)); };
    range.addEventListener('input', () => {
      const v = Number(range.value);
      let d = v - hour; if (d < -12) d += 24; if (d > 12) d -= 24;
      advance(d);
    });
    /* کشیدن زمین با انگشت */
    const hit = el.querySelector('.jg-earth-hit');
    let drag = null;
    hit.style.cursor = 'grab';
    hit.addEventListener('pointerdown', (e) => { const p = svgPoint(svg, e); if (!p) return; drag = Math.atan2(p.y - ey, p.x - ex); hit.setPointerCapture?.(e.pointerId); e.preventDefault(); });
    hit.addEventListener('pointermove', (e) => {
      if (drag == null) return;
      const p = svgPoint(svg, e); if (!p) return;
      const a = Math.atan2(p.y - ey, p.x - ex);
      let d = a - drag; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI;
      drag = a;
      advance((-d * 180 / Math.PI) / 15);
    });
    const up = () => { drag = null; };
    hit.addEventListener('pointerup', up); hit.addEventListener('pointercancel', up);
    const stop = loop((dt) => { if (run) advance(dt * (fast ? 0.0026 : 0.0009)); });
    void lastSay;
    return { destroy: stop };
  };

  /* ════════════ ۳) گردش به دور خورشید: فصل‌ها ════════════ */
  function seasonTree(season) {
    const trunk = '<path d="M96 196c4-30 2-56-4-80M100 150c10-12 22-18 34-20M94 130c-12-10-24-14-36-14" stroke="#7c4a1e" stroke-width="10" fill="none" stroke-linecap="round"/>';
    const ground = ['#a7f3d0', '#86efac', '#fed7aa', '#f1f5f9'][season];
    let crown = '', fx = '';
    if (season === 0) {
      crown = '<g class="jg-crown"><circle cx="100" cy="92" r="52" fill="#bbf7d0"/><circle cx="66" cy="104" r="30" fill="#a7f3d0"/><circle cx="136" cy="100" r="32" fill="#bbf7d0"/></g>' +
        Array.from({ length: 22 }, (_, i) => `<circle class="jg-blossom" cx="${48 + ((i * 37) % 110)}" cy="${56 + ((i * 23) % 80)}" r="5" fill="${i % 2 ? '#f9a8d4' : '#fbcfe8'}" style="animation-delay:${(i % 7) * 0.3}s"/>`).join('');
      fx = '<g class="jg-bird"><path d="M0 0q6-6 12 0q6-6 12 0" fill="none" stroke="#334155" stroke-width="2.4"/></g><g class="jg-bird b2"><path d="M0 0q5-5 10 0q5-5 10 0" fill="none" stroke="#334155" stroke-width="2"/></g>';
    } else if (season === 1) {
      crown = '<g class="jg-crown"><circle cx="100" cy="90" r="56" fill="#16a34a"/><circle cx="62" cy="104" r="32" fill="#22c55e"/><circle cx="138" cy="100" r="34" fill="#15803d"/></g>' +
        [[70, 80], [120, 70], [140, 110], [86, 118], [104, 96]].map(([x, y], i) => `<circle class="jg-fruit" cx="${x}" cy="${y}" r="7" fill="#ef4444" style="animation-delay:${i * 0.2}s"/>`).join('');
      fx = '<g class="jg-hot-sun">' + A.sun(176, 30, 16, { noRays: false }) + '</g>';
    } else if (season === 2) {
      crown = '<g class="jg-crown"><circle cx="100" cy="92" r="50" fill="#f97316"/><circle cx="64" cy="106" r="28" fill="#fb923c"/><circle cx="136" cy="102" r="30" fill="#ea580c"/></g>';
      fx = Array.from({ length: 9 }, (_, i) => `<path class="jg-leaf" d="M0 0q6-8 12 0q-6 8-12 0Z" fill="${['#f97316', '#facc15', '#dc2626'][i % 3]}" style="--x:${20 + i * 19}px;animation-delay:${i * 0.45}s"/>`).join('');
    } else {
      crown = '<path d="M100 120c-10-26-30-40-44-46M100 110c8-26 26-44 44-50M100 96c0-26 4-46 12-60M70 92c-10-6-18-6-26-4M128 74c8-8 16-10 26-10" stroke="#7c4a1e" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M50 72q8-6 14 0M138 58q8-6 16 0M106 36q6-6 12 0" stroke="#fff" stroke-width="5" stroke-linecap="round"/>';
      fx = Array.from({ length: 16 }, (_, i) => `<circle class="jg-snow" cx="${8 + i * 13}" cy="-6" r="${2 + (i % 3)}" fill="#fff" style="animation-delay:${(i % 8) * 0.4}s;animation-duration:${3 + (i % 4) * 0.6}s"/>`).join('');
    }
    return `<svg class="jg-tree" viewBox="0 0 200 210" role="img" aria-label="درخت در فصل ${A.SEASONS[season].name}">
      <rect width="200" height="210" rx="18" fill="${['#fdf2f8', '#f0fdf4', '#fff7ed', '#eff6ff'][season]}"/>
      ${fx}<ellipse cx="100" cy="200" rx="90" ry="14" fill="${ground}"/>${trunk}${crown}</svg>`;
  }

  REG.kinds.orbit = function (el, mode, hooks) {
    const W = 800, H = 440, cx = 400, cy = 222, rx = 312, ry = 138;
    const marks = [0, 93, 186, 276].map((d, i) => { const [x, y] = A.orbitPos(d + 45, cx, cy, rx, ry); return { x, y, i }; });
    el.innerHTML = `<div class="jg-scene jg-space jg-orbit-scene">
      <div class="jg-orbit-row">
        <svg class="jg-svg" viewBox="0 0 ${W} ${H}" role="group" aria-label="زمین در حال گردش به دور خورشید در یک سال، با چهار فصل" direction="rtl">
          <rect width="${W}" height="${H}" fill="#070d2b"/>${A.stars(W, H, 80, 61)}
          ${A.SEASONS.map((s, i) => { const a0 = -Math.PI / 2 - (2 * Math.PI * [0, 93, 186, 276][i]) / 365, a1 = -Math.PI / 2 - (2 * Math.PI * [93, 186, 276, 365][i]) / 365; const p0 = [cx + rx * Math.cos(a0), cy + ry * Math.sin(a0)], p1 = [cx + rx * Math.cos(a1), cy + ry * Math.sin(a1)]; return `<path class="jg-season-arc" data-sarc="${i}" d="M${R2(p0[0])} ${R2(p0[1])}A${rx} ${ry} 0 0 0 ${R2(p1[0])} ${R2(p1[1])}" fill="none" stroke="${s.c}" stroke-width="5" stroke-linecap="round" opacity=".5"/>`; }).join('')}
          ${marks.map((m) => `<g class="jg-season-tag" data-stag="${m.i}" transform="translate(${R2(m.x + (m.x < cx - 50 ? -54 : m.x > cx + 50 ? 54 : 0))} ${R2(m.y + (m.y < cy ? -30 : m.y > cy + 50 ? 34 : 0))})"><rect x="-38" y="-15" width="76" height="30" rx="15" fill="${A.SEASONS[m.i].c}"/><text y="6" text-anchor="middle" class="jg-season-t">${A.SEASONS[m.i].name}</text></g>`).join('')}
          ${A.sun(cx, cy, 54, { face: true })}
          <g class="jg-earth-wrap jg-earth-hit"></g>
          <g class="jg-cake-g"></g>
        </svg>
        <div class="jg-side-card">
          <div class="jg-tree-box"></div>
          <p class="jg-date"><b class="jg-date-d">۱ فروردین</b><span class="jg-date-s">بهار</span></p>
          <div class="jg-year-bar" aria-hidden="true"><span></span></div>
          <small class="jg-year-t">روز ۱ از ۳۶۵</small>
        </div>
      </div>
      <div class="jg-ctl">
        <button type="button" class="jg-btn" data-act="play">▶ سفر</button>
        ${mode === 0 ? '<label class="jg-range"><span>روز سال</span><input type="range" min="0" max="364" step="1" value="0" data-act="day" aria-label="روز سال را انتخاب کن تا زمین روی مدار جابه‌جا شود"></label>' : `<span class="jg-age-pick" role="group" aria-label="سنّت را انتخاب کن">سنّ من: ${[9, 10, 11, 12].map((a) => `<button type="button" class="jg-chip-btn" data-age="${a}" aria-pressed="${a === 11}">${fa(a)}</button>`).join('')}</span>`}
      </div>
      <div class="jg-say" role="status" aria-live="polite">${mode === 0 ? 'نوروز است و زمین بالای مدار است. «سفر» را بزن یا نوار را بکش.' : 'سنّت را انتخاب کن و «سفر» را بزن. هر دور کامل = یک شمع روی کیک تولدت!'}</div>
    </div>`;
    const scene = el.querySelector('.jg-scene');
    const ck = mode === 0 ? checks(scene, A.SEASONS.map((s) => s.name), hooks) : checks(scene, ['انتخاب سن', 'سفر همهٔ سال‌ها', 'کیک تولد!'], hooks);
    const svg = el.querySelector('svg');
    const wrap = el.querySelector('.jg-earth-wrap');
    const treeBox = el.querySelector('.jg-tree-box');
    let day = 0, run = false, season = -1, age = 11, orbits = 0, total = 0;
    function drawEarth() {
      const [x, y] = A.orbitPos(day, cx, cy, rx, ry);
      const a = Math.atan2(cy - y, cx - x) * 180 / Math.PI;
      const sc = 0.82 + 0.3 * ((y - (cy - ry)) / (2 * ry));
      wrap.setAttribute('transform', `translate(${R2(x)} ${R2(y)}) scale(${R2(sc * 100) / 100})`);
      wrap.innerHTML = A.miniEarth(27, a);
      const inf = A.dayInfo(day);
      el.querySelector('.jg-date-d').textContent = fa(inf.dom) + ' ' + inf.monthName;
      const ds = el.querySelector('.jg-date-s'); ds.textContent = A.SEASONS[inf.season].name; ds.style.background = A.SEASONS[inf.season].c;
      el.querySelector('.jg-year-bar span').style.width = ((inf.d + 1) / 365 * 100) + '%';
      el.querySelector('.jg-year-t').textContent = `روز ${fa(inf.d + 1)} از ۳۶۵`;
      if (inf.season !== season) {
        season = inf.season;
        treeBox.innerHTML = seasonTree(season);
        svg.querySelectorAll('[data-sarc]').forEach((p, i) => p.setAttribute('opacity', i === season ? '1' : '.35'));
        svg.querySelectorAll('[data-stag]').forEach((p, i) => p.classList.toggle('is-on', i === season));
        if (mode === 0) { if (ck.set(season)) say(el, `<b>${A.SEASONS[season].name}</b> رسید! ماه‌های ${A.SEASONS[season].months}.`); }
      }
      const r = el.querySelector('[data-act="day"]'); if (r) r.value = String(Math.floor(inf.d));
    }
    function cake() {
      const g = svg.querySelector('.jg-cake-g');
      const n = Math.min(orbits, age);
      g.innerHTML = `<g transform="translate(${cx} ${cy + 112})"><rect x="-70" y="-8" width="140" height="34" rx="8" fill="#f9a8d4" stroke="#be185d" stroke-width="2"/><path d="M-70 0q9 8 17.5 0t17.5 0 17.5 0 17.5 0 17.5 0 17.5 0 17.5 0 17.5 0" fill="none" stroke="#fff" stroke-width="4"/>
        ${Array.from({ length: n }, (_, i) => { const x = -60 + (i + 0.5) * (120 / Math.max(age, 1)); return `<rect x="${R2(x - 2.5)}" y="-26" width="5" height="18" rx="1.5" fill="${['#60a5fa', '#facc15', '#4ade80', '#f472b6'][i % 4]}"/><path class="jg-flame" d="M${R2(x)} -40q5 6 0 12-5-6 0-12Z" fill="#f59e0b"/>`; }).join('')}
        <text y="48" text-anchor="middle" class="jg-cake-t">${fa(n)} دور = ${fa(n)} سال</text></g>`;
    }
    drawEarth();
    if (mode === 1) {
      cake();
      el.querySelectorAll('[data-age]').forEach((b) => (b.onclick = () => { age = Number(b.dataset.age); el.querySelectorAll('[data-age]').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); orbits = 0; total = 0; cake(); ck.set(0); hooks.sound?.('tap'); say(el, `${fa(age)} ساله‌ای؟ پس باید ${fa(age)} بار دور خورشید سفر کنیم! «سفر» را بزن.`); }));
    }
    const pb = el.querySelector('[data-act="play"]');
    pb.onclick = () => {
      if (mode === 1 && orbits >= age) { orbits = 0; total = 0; cake(); }
      run = !run; pb.textContent = run ? '⏸ توقف' : '▶ سفر'; hooks.sound?.('tap');
      if (mode === 1) ck.set(0);
    };
    const r = el.querySelector('[data-act="day"]');
    if (r) r.addEventListener('input', () => { day = Number(r.value); drawEarth(); });
    /* کشیدن زمین روی مدار */
    let drag = false;
    wrap.style.cursor = 'grab';
    wrap.addEventListener('pointerdown', (e) => { drag = true; wrap.setPointerCapture?.(e.pointerId); e.preventDefault(); });
    wrap.addEventListener('pointermove', (e) => {
      if (!drag || mode === 1) return;
      const p = svgPoint(svg, e); if (!p) return;
      const phi = Math.atan2((p.y - cy) / ry, (p.x - cx) / rx);
      let d = ((-phi - Math.PI / 2) / (2 * Math.PI)) * 365; d = ((d % 365) + 365) % 365;
      day = d; drawEarth();
    });
    const up = () => { drag = false; };
    wrap.addEventListener('pointerup', up); wrap.addEventListener('pointercancel', up);
    const stop = loop((dt) => {
      if (!run) return;
      const speed = mode === 1 ? 0.24 : 0.045;
      const step = dt * speed;
      day += step; total += step;
      if (mode === 1) {
        const o = Math.floor(total / 365);
        if (o > orbits) {
          orbits = o; cake(); hooks.sound?.('coin');
          const [x, y] = A.orbitPos(0, cx, cy, rx, ry); fireworks(svg, x, y, 10);
          say(el, `دور <b>${fa(orbits)}</b>: ${orbits === 1 ? 'تولد یک‌سالگی!' : 'تولد ' + fa(orbits) + ' سالگی!'} 🎂`);
          if (orbits >= age) {
            run = false; pb.textContent = '↻ دوباره'; ck.set(1); ck.set(2);
            day = 0;
            fireworks(svg, cx, cy + 112, 20);
            say(el, `<b>تولدت مبارک!</b> تو تا حالا ${fa(age)} بار همراه زمین دور خورشید سفر کرده‌ای؛ یعنی ${fa(age)} سال. هر دور = ۳۶۵ روز.`);
          }
        }
      }
      day %= 365;
      drawEarth();
    });
    return { destroy: stop };
  };

  /* ════════════ ۴) خط‌های فرضی ════════════ */
  REG.kinds.lines = function (el, mode, hooks) {
    const W = 800, H = 450, cx = 400, cy = 225, S = 1.72;
    const g = uid('ln');
    const seeds = Array.from({ length: 16 }, (_, i) => `<ellipse cx="${-80 + (i % 8) * 23}" cy="${i < 8 ? -8 : 9}" rx="3" ry="5.5" fill="#1f2937" transform="rotate(${(i * 23) % 40 - 20} ${-80 + (i % 8) * 23} ${i < 8 ? -8 : 9})"/>`).join('');
    const melon = `<g class="jg-melon"><ellipse rx="100" ry="22" fill="#16a34a"/><ellipse rx="95" ry="19" fill="#bbf7d0"/><ellipse rx="90" ry="16.5" fill="#ef4444"/>${seeds}</g>`;
    el.innerHTML = `<div class="jg-scene jg-space">
      <svg class="jg-svg" viewBox="0 0 ${W} ${H}" role="group" aria-label="کرهٔ زمین با خط‌های فرضی استوا، مدارها و نصف‌النهارها" direction="rtl">
        <rect width="${W}" height="${H}" fill="#070d2b"/>${A.stars(W, H, 70, 71)}
        <g transform="translate(${cx} ${cy}) scale(${S})">
          ${A.frontGlobeBase(g)}
          <g class="jg-half jg-half-w"><g class="jg-half jg-half-n">
            <g clip-path="url(#${g}top)"><circle r="100" fill="url(#${g}o)"/><path d="${M.globes.front}" fill="#48b86c" clip-path="url(#${g}c)"/><path d="${M.globes.frontIran}" class="jg-iran" fill="#facc15"/></g>
          </g></g>
          <defs><clipPath id="${g}top"><rect x="-101" y="-101" width="202" height="101"/></clipPath><clipPath id="${g}bot"><rect x="-101" y="0" width="202" height="101"/></clipPath>
            <clipPath id="${g}l"><rect x="-101" y="-101" width="101" height="202"/></clipPath><clipPath id="${g}r"><rect x="0" y="-101" width="101" height="202"/></clipPath></defs>
          <g class="jg-half jg-half-s"><g clip-path="url(#${g}bot)"><circle r="100" fill="url(#${g}o)"/><path d="${M.globes.front}" fill="#48b86c" clip-path="url(#${g}c)"/></g>${melon}</g>
          <g class="jg-lat-lines"></g><g class="jg-lon-lines"></g>
          <circle r="100" fill="url(#${g}s)" pointer-events="none"/>
          <g class="jg-eq-line"></g>
        </g>
        <g class="jg-line-tags"></g>
      </svg>
      <div class="jg-ctl jg-ctl-big">
        ${mode === 0 ? `<button type="button" class="jg-btn jg-btn-melon" data-act="cut">✂ برش استوا</button><button type="button" class="jg-btn" data-act="lat">〰 مدارها</button><button type="button" class="jg-btn" data-act="lon">◖ نصف‌النهارها</button>`
          : `<span class="jg-q2">ایران در کدام نیمکره است؟</span><span role="group" aria-label="شمالی یا جنوبی"><button type="button" class="jg-btn" data-hemi="n">نیمکرهٔ شمالی</button><button type="button" class="jg-btn" data-hemi="s">نیمکرهٔ جنوبی</button></span><span role="group" aria-label="شرقی یا غربی"><button type="button" class="jg-btn" data-hemi="e">نیمکرهٔ شرقی</button><button type="button" class="jg-btn" data-hemi="w">نیمکرهٔ غربی</button></span>`}
      </div>
      <div class="jg-say" role="status" aria-live="polite">${mode === 0 ? 'دکمهٔ «برش استوا» را بزن تا زمین مثل هندوانه نصف شود! 🍉' : 'لکهٔ زرد ایران است. خط قرمز استوا و خط بنفش نصف‌النهار مبدأ است.'}</div>
    </div>`;
    const scene = el.querySelector('.jg-scene');
    const svg = el.querySelector('svg');
    const tags = svg.querySelector('.jg-line-tags');
    const ck = mode === 0 ? checks(scene, ['استوا (برش هندوانه)', 'مدارها', 'نصف‌النهارها'], hooks) : checks(scene, ['شمالی یا جنوبی؟', 'شرقی یا غربی؟'], hooks);
    const T = (x, y, t, cls, anchor = 'middle') => `<text x="${x}" y="${y}" text-anchor="${anchor}" class="jg-svg-tag ${cls || ''} jg-fade-in">${t}</text>`;
    const eq = () => { svg.querySelector('.jg-eq-line').innerHTML = '<path class="jg-draw" pathLength="1" d="M-100 0H100" stroke="#e11d48" stroke-width="3.2"/>'; };
    const prime = () => '<path class="jg-draw" pathLength="1" d="M0 -100V100" stroke="#a855f7" stroke-width="3"/>';
    const later = [];
    const wait = (fn, ms) => later.push(setTimeout(fn, reduce() ? 30 : ms));
    if (mode === 1) {
      eq();
      svg.querySelector('.jg-lon-lines').innerHTML = prime();
      tags.innerHTML = T(cx + 190, cy - 6, 'استوا', 'jg-red', 'end') + T(cx, cy - 186, 'نصف‌النهار مبدأ', 'jg-purple');
      svg.querySelector('.jg-iran').classList.add('jg-blink');
      const ans = { n: true, s: false, e: true, w: false };
      el.querySelectorAll('[data-hemi]').forEach((b) => (b.onclick = () => {
        const k = b.dataset.hemi;
        const grp = k === 'n' || k === 's' ? 0 : 1;
        if (ans[k]) {
          b.classList.add('is-right'); hooks.sound?.('win');
          b.parentElement.querySelectorAll('button').forEach((x) => (x.disabled = true));
          ck.set(grp);
          if (grp === 0) { svg.querySelector('.jg-half-n').classList.add('is-lift'); wait(() => svg.querySelector('.jg-half-n').classList.remove('is-lift'), 1400); }
          say(el, grp === 0 ? 'درست! ایران <b>بالای استوا</b> است، پس در نیمکرهٔ شمالی است.' : 'درست! ایران <b>سمت راست (شرق) نصف‌النهار مبدأ</b> است، پس در نیمکرهٔ شرقی است.');
          if (ck.size === 2) say(el, '<b>آفرین!</b> ایران در نیمکرهٔ <b>شمالی</b> و نیمکرهٔ <b>شرقی</b> است.');
        } else {
          b.classList.add('is-wrong'); hooks.sound?.('err');
          setTimeout(() => b.classList.remove('is-wrong'), 700);
          say(el, grp === 0 ? 'نه! نگاه کن: لکهٔ زرد بالای خط قرمز است یا پایینش؟' : 'نه! نگاه کن: لکهٔ زرد سمت راست خط بنفش است یا سمت چپش؟', 'is-bad');
        }
      }));
      return { destroy() { later.forEach(clearTimeout); } };
    }
    el.querySelector('[data-act="cut"]').onclick = () => {
      hooks.sound?.('step');
      svg.querySelector('.jg-eq-line').innerHTML = '<path class="jg-knife" d="M-120 0H120" stroke="#fff" stroke-width="2" stroke-dasharray="6 5"/>';
      wait(() => {
        svg.querySelector('.jg-half-n').classList.add('is-split-n');
        svg.querySelector('.jg-half-s').classList.add('is-split-s');
        tags.innerHTML = T(cx, cy - 210, 'نیمکرهٔ شمالی', 'jg-big-tag2') + T(cx, cy + 222, 'نیمکرهٔ جنوبی', 'jg-big-tag2');
        say(el, 'هندوانه نصف شد! 🍉 بالایی <b>نیمکرهٔ شمالی</b> و پایینی <b>نیمکرهٔ جنوبی</b> است.');
        hooks.sound?.('coin');
      }, 700);
      wait(() => {
        svg.querySelector('.jg-half-n').classList.remove('is-split-n');
        svg.querySelector('.jg-half-s').classList.remove('is-split-s');
        eq();
        tags.innerHTML = T(cx + 182, cy + 5, 'استوا ۰°', 'jg-red', 'end') + T(cx, cy - 186, 'نیمکرهٔ شمالی', '') + T(cx, cy + 200, 'نیمکرهٔ جنوبی', '');
        say(el, 'جای برش، خط <b>استوا</b> است: مدار صفر درجه که زمین را به شمالی و جنوبی تقسیم می‌کند.');
        ck.set(0);
      }, 3000);
    };
    el.querySelector('[data-act="lat"]').onclick = () => {
      hooks.sound?.('step');
      eq();
      const L = [30, 60, -30, -60];
      svg.querySelector('.jg-lat-lines').innerHTML = L.map((l, i) => `<path class="jg-draw" pathLength="1" style="animation-delay:${i * 0.25}s" d="M${-A.latHalf(l)} ${A.latY(l)}H${A.latHalf(l)}" stroke="#fde047" stroke-width="2"/>`).join('') +
        '<circle cy="-100" r="4" fill="#fff"/><circle cy="100" r="4" fill="#fff"/>';
      tags.innerHTML = T(cx + 182, cy + 5, 'استوا ۰°', 'jg-red', 'end') +
        L.map((l) => T(R2(cx + A.latHalf(l) * S + 8), R2(cy + A.latY(l) * S + 5), `${fa(Math.abs(l))}° ${l > 0 ? 'شمالی' : 'جنوبی'}`, 'jg-yellow', 'end')).join('') +
        T(cx, cy - 182, 'قطب شمال ۹۰°', '') + T(cx, cy + 196, 'قطب جنوب ۹۰°', '');
      say(el, '<b>مدارها</b> دایره‌هایی موازی استوا هستند. از استوا (۰°) شروع می‌شوند و هر چه به قطب نزدیک‌تر، درجه بیشتر؛ تا قطب‌ها که ۹۰ درجه‌اند.');
      ck.set(1);
    };
    el.querySelector('[data-act="lon"]').onclick = () => {
      hooks.sound?.('step');
      const L = [-60, -30, 30, 60];
      svg.querySelector('.jg-lon-lines').innerHTML = L.map((l, i) => `<path class="jg-draw" pathLength="1" style="animation-delay:${i * 0.2}s" d="${A.meridianPath(l)}" stroke="#7dd3fc" stroke-width="2" fill="none"/>`).join('') + prime();
      tags.innerHTML = T(cx, cy - 186, 'نصف‌النهار مبدأ ۰° (گرینویچ)', 'jg-purple') + T(cx + 120, cy + 210, 'نیمکرهٔ شرقی ←', '') + T(cx - 120, cy + 210, '→ نیمکرهٔ غربی', '');
      svg.querySelector('.jg-lon-lines').insertAdjacentHTML('afterbegin', `<g class="jg-hemi-glow" clip-path="url(#${g}c)"><rect class="jg-glow-e" x="0" y="-100" width="100" height="200" fill="#f59e0b"/><rect class="jg-glow-w" x="-100" y="-100" width="100" height="200" fill="#38bdf8"/></g>`);
      say(el, '<b>نصف‌النهارها</b> از قطب شمال تا قطب جنوب کشیده شده‌اند. نصف‌النهار مبدأ از <b>گرینویچ</b> نزدیک لندن می‌گذرد و زمین را به شرقی و غربی تقسیم می‌کند.');
      ck.set(2);
    };
    return { destroy() { later.forEach(clearTimeout); } };
  };

  /* ════════════ ۵) نقشهٔ شطرنجی ════════════ */
  REG.kinds.grid = function (el, mode, hooks) {
    el.innerHTML = `<div class="jg-scene jg-town">
      <div class="jg-grid-wrap">${A.gridMap({ interactive: true, extra: '<g class="jg-grid-fx"></g>' })}
        ${mode === 1 ? `<div class="jg-parrot" aria-hidden="true"><svg viewBox="0 0 80 90"><path d="M40 86V70" stroke="#78350f" stroke-width="4"/><path d="M14 72h52" stroke="#78350f" stroke-width="5" stroke-linecap="round"/><ellipse cx="40" cy="46" rx="18" ry="24" fill="#22c55e"/><path d="M28 56q-8 18 4 26 2-12 8-20Z" fill="#2563eb"/><circle cx="42" cy="26" r="15" fill="#ef4444"/><circle cx="47" cy="23" r="4.4" fill="#fff"/><circle class="jg-blinky" cx="48" cy="23" r="2.2" fill="#111827"/><path d="M54 28q12 2 6 12-4-6-8-6Z" fill="#facc15" stroke="#a16207"/><path d="M30 14q6-10 14-4" fill="none" stroke="#111827" stroke-width="3"/><rect x="26" y="8" width="30" height="7" rx="3" fill="#111827"/></svg></div>` : ''}
      </div>
      <div class="jg-say" role="status" aria-live="polite">${mode === 0 ? 'روی یکی از ساختمان‌ها بزن! 👆' : 'طوطی دارد نشانی را می‌گوید…'}</div>
    </div>`;
    const scene = el.querySelector('.jg-scene');
    const svg = el.querySelector('svg');
    const fx = svg.querySelector('.jg-grid-fx');
    const { cw, rh } = A.GRID;
    const placeAt = (c, r) => A.PLACES.find((p) => p.cells.some(([a, b]) => a === c && b === r));
    function band(c, r, cls) {
      const cols = svg.querySelector('.jg-band'); cols?.remove();
      const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      g.setAttribute('class', 'jg-band ' + (cls || ''));
      g.setAttribute('pointer-events', 'none');
      g.innerHTML = `<rect x="${A.cellX(c)}" y="${A.GRID.top - 28}" width="${cw}" height="${rh * 5 + 28}" fill="#3b82f6" opacity=".16" rx="6"/><rect x="${A.GRID.x0}" y="${A.cellY(r)}" width="${cw * 4 + 34}" height="${rh}" fill="#f59e0b" opacity=".18" rx="6"/><rect class="jg-cell-ring" x="${A.cellX(c) + 3}" y="${A.cellY(r) + 3}" width="${cw - 6}" height="${rh - 6}" rx="8" fill="none" stroke="#e11d48" stroke-width="3.4"/>`;
      fx.appendChild(g);
    }
    const ck = mode === 0 ? checks(scene, ['جای اول', 'جای دوم', 'جای سوم', 'جای چهارم'], hooks) : checks(scene, ['گنج اول', 'گنج دوم', 'گنج سوم'], hooks);
    const seen = new Set();
    let target = null, found = 0;
    const empties = [];
    for (let r = 0; r < 5; r++) for (let c = 0; c < 4; c++) empties.push([c, r]);
    function newTreasure() {
      let t;
      do { t = empties[Math.floor(Math.random() * empties.length)]; } while (target && t[0] === target[0] && t[1] === target[1]);
      target = t;
      say(el, `<span class="jg-parrot-say">طوطی می‌گوید:</span> «گنج در خانهٔ <b class="jg-addr">${A.cellName(...t)}</b> است!» ستون <b>${A.COLS[t[0]]}</b> را از بالا و ردیف <b>${A.ROWS[t[1]]}</b> را از کنار پیدا کن.`);
    }
    function tap(c, r, cell) {
      band(c, r);
      hooks.sound?.('tap');
      const p = placeAt(c, r);
      if (mode === 0) {
        if (p) {
          svg.querySelector(`[data-place="${p.id}"]`)?.classList.remove('is-hop');
          void el.offsetWidth;
          svg.querySelector(`[data-place="${p.id}"]`)?.classList.add('is-hop');
          say(el, `<b>${p.name}</b> در خانهٔ <b class="jg-addr">${A.placeAddr(p)}</b> است. (ستون ${A.COLS[c]}، ردیف ${A.ROWS[r]})`);
          if (!seen.has(p.id)) { seen.add(p.id); ck.set(seen.size - 1); }
        } else say(el, `خانهٔ <b class="jg-addr">${A.cellName(c, r)}</b> خالی است. (ستون ${A.COLS[c]}، ردیف ${A.ROWS[r]})`);
        return;
      }
      if (!target) return;
      if (c === target[0] && r === target[1]) {
        const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        g.setAttribute('class', 'jg-treasure');
        g.setAttribute('transform', `translate(${A.cellX(c) + cw / 2} ${A.cellY(r) + rh / 2})`);
        g.innerHTML = `<g class="jg-treasure-in"><circle r="30" fill="#fde047" opacity=".45"/><rect x="-18" y="-6" width="36" height="20" rx="3" fill="#b45309" stroke="#451a03" stroke-width="2"/><path d="M-18-5c0-9 6-13 18-13s18 4 18 13Z" fill="#d97706" stroke="#451a03" stroke-width="2"/><rect x="-4" y="-3" width="8" height="9" rx="2" fill="#fde68a"/>${[-14, 0, 14].map((x, i) => `<circle class="jg-coin-up" cx="${x}" cy="-14" r="5" fill="#facc15" stroke="#a16207" style="animation-delay:${i * 0.12}s"/>`).join('')}</g>`;
        fx.appendChild(g);
        found++; ck.set(found - 1); hooks.sound?.('win');
        fireworks(svg, A.cellX(c) + cw / 2, A.cellY(r) + rh / 2, 12);
        if (found >= 3) { target = null; say(el, '<b>هورا!</b> هر سه گنج را پیدا کردی؛ تو یک گنج‌یاب واقعی هستی! 🗝️'); return; }
        say(el, `<b>پیدا شد!</b> خانهٔ ${A.cellName(c, r)} درست بود.`);
        setTimeout(newTreasure, 1300);
      } else {
        hooks.sound?.('err');
        cell?.classList.add('jg-shake');
        setTimeout(() => cell?.classList.remove('jg-shake'), 500);
        say(el, `این خانهٔ <b>${A.cellName(c, r)}</b> است، نه <b class="jg-addr">${A.cellName(...target)}</b>. اول ستون <b>${A.COLS[target[0]]}</b> را از بالا پیدا کن.`, 'is-bad');
      }
    }
    svg.querySelectorAll('[data-cell]').forEach((cell) => {
      const [c, r] = cell.dataset.cell.split(',').map(Number);
      cell.addEventListener('click', () => tap(c, r, cell));
      cell.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap(c, r, cell); } });
    });
    if (mode === 1) setTimeout(newTreasure, 500);
    return { destroy() {} };
  };

  /* ════════════ ۶) کشتی‌یاب: مدار و نصف‌النهار ════════════ */
  REG.kinds.ship = function (el, mode, hooks) {
    const { chX, chY, CH } = A;
    el.innerHTML = `<div class="jg-scene jg-sea">
      <div class="jg-chart-wrap">${A.chart({ interactive: true, extra: '<g class="jg-guides"></g><g class="jg-target"></g><g class="jg-hits"></g><g class="jg-ship-g"></g><g class="jg-plane"><path d="M0 0l22-4 6-12 4 0-3 13 12 0 4-5 3 0-2 8 2 8-3 0-4-5-12 0 3 13-4 0-6-12Z" fill="#f8fafc" stroke="#334155" stroke-width="1.2" transform="scale(.8)"/></g>' })}</div>
      <div class="jg-coord" aria-live="polite"><span class="jg-coord-l">موقعیت کشتی:</span> <b class="jg-coord-v"></b></div>
      ${mode === 0 ? `<div class="jg-ctl jg-pad" role="group" aria-label="حرکت کشتی">
        <button type="button" class="jg-btn" data-mv="0,10" aria-label="۱۰ درجه به شمال">▲ شمال</button>
        <button type="button" class="jg-btn" data-mv="0,-10" aria-label="۱۰ درجه به جنوب">▼ جنوب</button>
        <button type="button" class="jg-btn" data-mv="10,0" aria-label="۱۰ درجه به شرق">شرق ◀</button>
        <button type="button" class="jg-btn" data-mv="-10,0" aria-label="۱۰ درجه به غرب">▶ غرب</button></div>` : '<div class="jg-ctl jg-sos-opts" role="group" aria-label="گزینه‌های نشانی قایق"></div>'}
      <div class="jg-say" role="status" aria-live="polite">${mode === 0 ? 'ناخدا! پرچم زرد در «۴۰ درجهٔ شمالی، ۲۰ درجهٔ شرقی» است. با دکمه‌ها یا با زدن روی محل تقاطع خط‌ها کشتی را به آنجا ببر.' : 'یک قایق کمک می‌خواهد! نشانی‌اش را بخوان.'}</div>
    </div>`;
    const scene = el.querySelector('.jg-scene');
    const svg = el.querySelector('svg');
    const shipG = svg.querySelector('.jg-ship-g');
    const guides = svg.querySelector('.jg-guides');
    let pos = mode === 0 ? { lat: -20, lon: -30 } : { lat: 0, lon: 0 };
    let anim = null;
    const later = [];
    const ck = mode === 0 ? checks(scene, ['حرکت به شمال یا جنوب', 'حرکت به شرق یا غرب', 'رسیدن به ۴۰° شمالی، ۲۰° شرقی'], hooks) : checks(scene, ['نجات اول', 'نجات دوم', 'نجات سوم'], hooks);
    function drawShip(lat, lon) {
      shipG.setAttribute('transform', `translate(${R2(chX(lon))} ${R2(chY(lat))})`);
      shipG.innerHTML = A.shipSvg(1.05);
      guides.innerHTML = `<line x1="${chX(-CH.lon)}" y1="${R2(chY(lat))}" x2="${chX(CH.lon)}" y2="${R2(chY(lat))}" class="jg-ch-guide"/><line x1="${R2(chX(lon))}" y1="${chY(CH.lat)}" x2="${R2(chX(lon))}" y2="${chY(-CH.lat)}" class="jg-ch-guide jg-ch-guide2"/>`;
    }
    function readout() { el.querySelector('.jg-coord-v').textContent = A.coordText(pos.lat, pos.lon); }
    function sail(to, done) {
      const from = { ...pos };
      const t0 = performance.now(), dur = reduce() ? 1 : 650;
      cancelAnimationFrame(anim);
      const step = (t) => {
        const k = Math.min(1, (t - t0) / dur), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        drawShip(from.lat + (to.lat - from.lat) * e, from.lon + (to.lon - from.lon) * e);
        if (k < 1) anim = requestAnimationFrame(step); else { pos = { ...to }; readout(); done?.(); }
      };
      if (root.requestAnimationFrame) anim = requestAnimationFrame(step); else { pos = { ...to }; drawShip(pos.lat, pos.lon); readout(); done?.(); }
    }
    drawShip(pos.lat, pos.lon); readout();
    if (mode === 0) {
      const TG = { lat: 40, lon: 20 };
      svg.querySelector('.jg-target').innerHTML = `<g transform="translate(${chX(TG.lon)} ${chY(TG.lat)})"><circle class="jg-pulse" r="16" fill="#fde047" opacity=".4"/><path d="M0 0V-26" stroke="#78350f" stroke-width="2.4"/><path class="jg-flag" d="M0-26h16l-4 6 4 6H0Z" fill="#facc15" stroke="#a16207"/></g>`;
      /* نقاط تقاطع قابل لمس */
      let hits = '';
      for (let la = -CH.lat + 10; la <= CH.lat - 10; la += 10) for (let lo = -CH.lon + 10; lo <= CH.lon - 10; lo += 10) hits += `<circle class="jg-x-hit" data-ll="${la},${lo}" cx="${chX(lo)}" cy="${chY(la)}" r="9"/>`;
      svg.querySelector('.jg-hits').innerHTML = hits;
      const check = (moved) => {
        if (moved.lat) ck.set(0);
        if (moved.lon) ck.set(1);
        if (pos.lat === TG.lat && pos.lon === TG.lon) {
          ck.set(2); hooks.sound?.('win'); fireworks(svg, chX(TG.lon), chY(TG.lat), 18);
          say(el, '<b>لنگر بیندازید!</b> کشتی رسید به <b>۴۰ درجهٔ شمالی و ۲۰ درجهٔ شرقی</b>؛ درست مثل نمونهٔ کتاب. ⚓');
        } else {
          const dl = TG.lat - pos.lat, dn = TG.lon - pos.lon;
          say(el, `حالا در <b>${A.coordText(pos.lat, pos.lon)}</b> هستی. ${dl ? `هنوز ${fa(Math.abs(dl))} درجه به ${dl > 0 ? 'شمال' : 'جنوب'}` : ''}${dl && dn ? ' و ' : ''}${dn ? `${fa(Math.abs(dn))} درجه به ${dn > 0 ? 'شرق' : 'غرب'}` : ''} مانده.`);
        }
      };
      el.querySelectorAll('[data-mv]').forEach((b) => (b.onclick = () => {
        const [dlon, dlat] = b.dataset.mv.split(',').map(Number);
        const to = { lat: Math.max(-CH.lat + 10, Math.min(CH.lat - 10, pos.lat + dlat)), lon: Math.max(-CH.lon + 10, Math.min(CH.lon - 10, pos.lon + dlon)) };
        hooks.sound?.('tap');
        sail(to, () => check({ lat: dlat, lon: dlon }));
      }));
      svg.querySelectorAll('[data-ll]').forEach((c) => c.addEventListener('click', () => {
        const [la, lo] = c.dataset.ll.split(',').map(Number);
        const moved = { lat: la !== pos.lat, lon: lo !== pos.lon };
        hooks.sound?.('tap');
        sail({ lat: la, lon: lo }, () => check(moved));
      }));
      return { destroy() { cancelAnimationFrame(anim); later.forEach(clearTimeout); } };
    }
    /* حالت نجات */
    let saved = 0, sos = null;
    const opts = el.querySelector('.jg-sos-opts');
    const rnd = () => (Math.floor(Math.random() * 9) - 4) * 10 || 30;
    function newSos() {
      let la, lo;
      do { la = rnd(); lo = rnd(); } while (la === 0 || lo === 0 || Math.abs(la) === Math.abs(lo) || (la === pos.lat && lo === pos.lon));
      sos = { lat: la, lon: lo };
      svg.querySelector('.jg-target').innerHTML = `<g transform="translate(${chX(lo)} ${chY(la)})" class="jg-sos"><circle class="jg-pulse" r="18" fill="#f43f5e" opacity=".4"/><path d="M-12 0h24l-4 6h-16Z" fill="#fff" stroke="#334155"/><path d="M0 0V-14" stroke="#334155" stroke-width="1.6"/><circle class="jg-siren" cy="-16" r="4" fill="#f43f5e"/><text y="-24" text-anchor="middle" class="jg-sos-t">کمک!</text></g>`;
      const wrong = [{ lat: -la, lon: lo }, { lat: la, lon: -lo }, { lat: lo, lon: la }].filter((w) => !(w.lat === la && w.lon === lo));
      const all = [sos, ...wrong.slice(0, 3)].sort(() => Math.random() - 0.5);
      opts.innerHTML = all.map((o, i) => `<button type="button" class="jg-btn jg-sos-btn" data-sos="${i}">${A.coordText(o.lat, o.lon)}</button>`).join('');
      opts.querySelectorAll('[data-sos]').forEach((b) => (b.onclick = () => {
        const o = all[Number(b.dataset.sos)];
        if (o === sos) {
          b.classList.add('is-right'); hooks.sound?.('win');
          opts.querySelectorAll('button').forEach((x) => (x.disabled = true));
          sail({ lat: la, lon: lo }, () => {
            saved++; ck.set(saved - 1); fireworks(svg, chX(lo), chY(la), 14);
            svg.querySelector('.jg-target').innerHTML = '';
            if (saved >= 3) { say(el, '<b>آفرین ناخدا!</b> هر سه قایق را با خواندن درست مدار و نصف‌النهار نجات دادی. ⚓'); opts.innerHTML = ''; return; }
            say(el, `نجات پیدا کرد! نشانی‌اش <b>${A.coordText(la, lo)}</b> بود.`);
            later.push(setTimeout(newSos, 1200));
          });
        } else {
          b.classList.add('is-wrong'); hooks.sound?.('err');
          later.push(setTimeout(() => b.classList.remove('is-wrong'), 700));
          say(el, 'دقت کن! اول ببین قایق بالای استوای قرمز است (شمالی) یا پایینش (جنوبی)؛ بعد ببین سمت راست خط بنفش است (شرقی) یا چپش (غربی).', 'is-bad');
        }
      }));
    }
    newSos();
    return { destroy() { cancelAnimationFrame(anim); later.forEach(clearTimeout); } };
  };

  REG.mount = function (el, kind, mode, hooks) {
    const f = REG.kinds[kind];
    if (!el || !f) return { destroy() {} };
    try { return f(el, mode, hooks || {}) || { destroy() {} }; } catch (err) { el.innerHTML = '<p class="feedback-box">این صحنه بارگذاری نشد.</p>'; if (root.console) console.error(err); return { destroy() {} }; }
  };
  REG.helpers = { loop, svgPoint, checks, say, fireworks, spinGlobe, spinGlobeTick };
})(window);
