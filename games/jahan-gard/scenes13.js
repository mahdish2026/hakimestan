/* جهان‌گرد کوچک — صحنه‌های زندهٔ درس ۱۳ «زندگی در نواحی مختلف جهان»
   قاره‌ها و اقیانوس‌ها، جمعیت و سفر کشتی‌ها، سه سرزمین قطبی/بیابانی/استوایی */
(function (root) {
  'use strict';

  const A = root.JahanArt;
  const M = root.JahanWorld;
  const REG = root.JahanScenes;
  const { loop, svgPoint, checks, say, fireworks } = REG.helpers;
  const { fa, esc } = A;
  const reduce = () => root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const R2 = (v) => Math.round(v * 10) / 10;
  const NS = 'http://www.w3.org/2000/svg';

  const CONT_FACT = {
    asia: 'پهناورترین و پرجمعیت‌ترین قارهٔ جهان؛ ایران و چین و هند در آسیا هستند.',
    europe: 'به آسیا و آفریقا نزدیک است؛ این سه قاره از گذشته‌های دور محل زندگی انسان بوده‌اند.',
    africa: 'نزدیک آسیا و اروپا؛ از گذشته‌های دور محل زندگی انسان بوده و جمعیت زیادی دارد.',
    namerica: 'دیرتر کشف و شناخته شد؛ اروپاییان با کشتی به این سرزمین رسیدند.',
    samerica: 'دیرتر کشف و شناخته شد؛ در گذشته فقط تعداد کمی از بومیان در آن زندگی می‌کردند.',
    australia: 'دیرتر کشف و شناخته شد؛ کم‌جمعیت‌ترین بخش جهان در نمودار کتاب.',
    antarctica: 'سرزمین یخ‌زدهٔ قطب جنوب.'
  };
  const OCEAN_FACT = {
    pacific: 'بزرگ‌ترین اقیانوس جهان؛ چون نقشه از وسطش بریده شده، دو بار دیده می‌شود.',
    atlantic: 'میان آمریکا در غرب و اروپا و آفریقا در شرق.',
    indian: 'در جنوب آسیا؛ دریای عمان و خلیج فارس به آن راه دارند.',
    arctic: 'دور قطب شمال؛ بیشتر سال یخ زده است.',
    southern: 'آب‌های سرد دور قطب جنوب.'
  };
  const OCEAN_SPOTS = [['pacific', 'pacific'], ['pacific', 'pacific2'], ['atlantic', 'atlantic'], ['indian', 'indian'], ['arctic', 'arctic'], ['southern', 'southern']];
  const CONT_KEYS = ['asia', 'europe', 'africa', 'namerica', 'samerica', 'australia', 'antarctica'];
  function nearestOcean(x, y) {
    let best = null, bd = Infinity;
    OCEAN_SPOTS.forEach(([k, l]) => { const [lx, ly] = M.labels[l]; const d = (lx - x) ** 2 + (ly - y) ** 2; if (d < bd) { bd = d; best = k; } });
    return best;
  }
  function labelTag(x, y, text, cls) {
    const w = Math.max(54, text.length * 8.6 + 18);
    return `<g class="jg-map-label ${cls || ''}" transform="translate(${x} ${y})"><rect x="${R2(-w / 2)}" y="-13" width="${R2(w)}" height="24" rx="12"/><text y="4.5" text-anchor="middle">${esc(text)}</text></g>`;
  }
  const spots = () => OCEAN_SPOTS.map(([k, l]) => { const [x, y] = M.labels[l]; return `<circle class="jg-ocean-spot" data-ocean="${k}" cx="${x}" cy="${y}" r="17" tabindex="0" role="button" aria-label="${A.OCEANS[k].name}"/>`; }).join('');

  /* ════════════ ۷) قاره‌ها و اقیانوس‌ها ════════════ */
  REG.kinds.continents = function (el, mode, hooks) {
    el.innerHTML = `<div class="jg-scene jg-mapscene">
      <div class="jg-map-wrap">${A.worldMap({ interactive: true, label: 'نقشهٔ جهان؛ روی قاره‌ها و اقیانوس‌ها بزن', extra: `<g class="jg-spots">${spots()}</g><g class="jg-labels"></g>` })}</div>
      ${mode === 1 ? '<div class="jg-tray" role="group" aria-label="برچسب نام‌ها؛ یکی را انتخاب کن و روی جای درستش در نقشه بزن یا بکش"></div>' : ''}
      <div class="jg-say" role="status" aria-live="polite">${mode === 0 ? 'روی هر قاره یا اقیانوس بزن تا نامش را ببینی. 👆' : 'یک برچسب را بکش و روی جای درستش رها کن (یا اول برچسب را بزن، بعد جایش را روی نقشه).'}</div>
    </div>`;
    const scene = el.querySelector('.jg-scene');
    const svg = el.querySelector('svg');
    const labels = svg.querySelector('.jg-labels');
    const placeLabel = (key, isOcean) => {
      if (isOcean) A.OCEANS[key].at.forEach((l) => { const [x, y] = M.labels[l]; labels.insertAdjacentHTML('beforeend', labelTag(x, y, A.OCEANS[key].name.replace('اقیانوس ', ''), 'is-ocean jg-pop')); });
      else { const [x, y] = M.labels[key]; labels.insertAdjacentHTML('beforeend', labelTag(x, y, A.CONT[key].name, 'jg-pop')); }
    };
    if (mode === 0) {
      const ck = checks(scene, CONT_KEYS.map((k) => A.CONT[k].name), hooks);
      const shown = new Set();
      const showCont = (k) => {
        hooks.sound?.('tap');
        svg.querySelectorAll('.jg-cont').forEach((p) => p.classList.toggle('is-hl', p.dataset.cont === k));
        if (!shown.has(k)) { shown.add(k); placeLabel(k, false); }
        say(el, `<b>${A.CONT[k].name}</b> — ${CONT_FACT[k]}`);
        ck.set(CONT_KEYS.indexOf(k));
      };
      const showOcean = (k) => {
        hooks.sound?.('tap');
        if (!shown.has(k)) { shown.add(k); placeLabel(k, true); }
        say(el, `<b>${A.OCEANS[k].name}</b> — ${OCEAN_FACT[k]}`, 'is-ocean');
      };
      svg.querySelectorAll('.jg-cont').forEach((p) => {
        p.addEventListener('click', () => showCont(p.dataset.cont));
        p.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); showCont(p.dataset.cont); } });
      });
      svg.querySelectorAll('[data-ocean]').forEach((s) => {
        s.addEventListener('click', () => showOcean(s.dataset.ocean));
        s.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); showOcean(s.dataset.ocean); } });
      });
      svg.querySelector('.jg-ocean').addEventListener('click', (e) => { const p = svgPoint(svg, e); if (p) showOcean(nearestOcean(p.x, p.y)); });
      return { destroy() {} };
    }
    /* حالت ۲: چسباندن برچسب‌ها */
    const items = [...CONT_KEYS.filter((k) => k !== 'antarctica').map((k) => ({ k, ocean: false, name: A.CONT[k].name })), ...Object.keys(A.OCEANS).map((k) => ({ k, ocean: true, name: A.OCEANS[k].name }))]
      .sort(() => Math.random() - 0.5);
    const tray = el.querySelector('.jg-tray');
    tray.innerHTML = items.map((it, i) => `<button type="button" class="jg-chip ${it.ocean ? 'is-ocean' : ''}" data-chip="${i}" aria-pressed="false">${esc(it.name)}</button>`).join('');
    const ck = checks(scene, ['۶ قاره', '۵ اقیانوس'], hooks);
    let sel = null, placed = 0, pc = 0, po = 0;
    const select = (i) => {
      sel = i;
      tray.querySelectorAll('.jg-chip').forEach((c) => c.setAttribute('aria-pressed', String(Number(c.dataset.chip) === i)));
      svg.classList.toggle('is-armed', i != null);
    };
    function attempt(i, target, pt) {
      const it = items[i];
      if (!it) return;
      let hitKey = null, hitOcean = false;
      if (target?.dataset?.cont) hitKey = target.dataset.cont;
      else if (target?.dataset?.ocean) { hitKey = target.dataset.ocean; hitOcean = true; }
      else if (target?.classList?.contains('jg-ocean') && pt) { hitKey = nearestOcean(pt.x, pt.y); hitOcean = true; }
      if (!hitKey) return;
      const chip = tray.querySelector(`[data-chip="${i}"]`);
      if (hitKey === it.k && hitOcean === it.ocean) {
        placeLabel(it.k, it.ocean);
        chip.classList.add('is-gone'); chip.disabled = true;
        setTimeout(() => chip.remove(), 400);
        hooks.sound?.('win');
        placed++; if (it.ocean) po++; else pc++;
        if (pc === 6) ck.set(0);
        if (po === 5) ck.set(1);
        const [x, y] = M.labels[it.ocean ? A.OCEANS[it.k].at[0] : it.k];
        fireworks(svg, x, y, 10);
        say(el, placed === items.length ? '<b>نقشه کامل شد!</b> تو یک نقشه‌خوان حرفه‌ای هستی. 🗺️' : `<b>درست!</b> ${esc(it.name)} — ${it.ocean ? OCEAN_FACT[it.k] : CONT_FACT[it.k]}`);
        select(null);
      } else {
        hooks.sound?.('err');
        chip?.classList.add('jg-shake'); setTimeout(() => chip?.classList.remove('jg-shake'), 500);
        say(el, `این‌جا <b>${hitOcean ? A.OCEANS[hitKey].name : A.CONT[hitKey].name}</b> است، نه ${esc(it.name)}. دوباره امتحان کن!`, 'is-bad');
      }
    }
    /* انتخاب با لمس و کشیدن */
    tray.addEventListener('pointerdown', (e) => {
      const chip = e.target.closest('.jg-chip'); if (!chip || chip.disabled) return;
      const i = Number(chip.dataset.chip);
      const sx = e.clientX, sy = e.clientY;
      let ghost = null, moved = false;
      const mv = (ev) => {
        if (!moved && Math.hypot(ev.clientX - sx, ev.clientY - sy) > 8) {
          moved = true;
          ghost = chip.cloneNode(true); ghost.className = chip.className + ' jg-ghost'; ghost.removeAttribute('data-chip');
          document.body.appendChild(ghost);
          chip.classList.add('is-dragging');
        }
        if (ghost) { ghost.style.left = ev.clientX + 'px'; ghost.style.top = ev.clientY + 'px'; }
      };
      const upH = (ev) => {
        root.removeEventListener('pointermove', mv); root.removeEventListener('pointerup', upH); root.removeEventListener('pointercancel', upH);
        chip.classList.remove('is-dragging');
        if (ghost) {
          ghost.remove();
          const t = document.elementFromPoint(ev.clientX, ev.clientY);
          if (t && svg.contains(t)) attempt(i, t, svgPoint(svg, ev));
        } else select(sel === i ? null : i);
      };
      root.addEventListener('pointermove', mv); root.addEventListener('pointerup', upH); root.addEventListener('pointercancel', upH);
    });
    tray.addEventListener('keydown', (e) => { const chip = e.target.closest('.jg-chip'); if (chip && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); select(Number(chip.dataset.chip)); } });
    const onMap = (e) => { if (sel == null) { say(el, 'اول یک برچسب از پایین انتخاب کن. 👇'); return; } attempt(sel, e.target, svgPoint(svg, e)); };
    svg.addEventListener('click', onMap);
    svg.querySelectorAll('.jg-cont, [data-ocean]').forEach((p) => p.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && sel != null) { e.preventDefault(); attempt(sel, p, null); } }));
    return { destroy() {} };
  };

  /* ════════════ ۸) مردم جهان ════════════ */
  const POP = [
    { k: 'asia', name: 'آسیا', v: 68, c: '#65a30d' },
    { k: 'africa', name: 'آفریقا', v: 12, c: '#eab308' },
    { k: 'europe', name: 'اروپا', v: 11, c: '#dc2626' },
    { k: 'america', name: 'آمریکا', v: 8, c: '#db2777' },
    { k: 'oceania', name: 'اقیانوسیه', v: 1, c: '#ea580c' }
  ];
  function personPath(x, y, s) { return `<g transform="translate(${x} ${y}) scale(${s})"><circle cy="-7" r="4.6"/><path d="M-6.5 9v-6a6.5 6.5 0 0 1 13 0v6Z"/></g>`; }
  REG.kinds.people = function (el, mode, hooks) {
    const later = [];
    const wait = (fn, ms) => later.push(setTimeout(fn, reduce() ? 20 : ms));
    if (mode === 0) {
      let people = '';
      for (let i = 0; i < 100; i++) { const r = Math.floor(i / 20), c = i % 20; people += `<g class="jg-man" data-man="${i}" fill="#cbd5e1">${personPath(R2(368 - c * 18.2), 40 + r * 34, 1.25)}</g>`; }
      el.innerHTML = `<div class="jg-scene jg-popscene">
        <div class="jg-pop-counter"><small>جمعیت جهان</small><b class="jg-pop-n" dir="ltr">؟</b><span>نفر</span></div>
        <div class="jg-pop-row">
          <svg class="jg-svg jg-people" viewBox="0 0 380 200" role="group" aria-label="۱۰۰ آدمک؛ هر آدمک نشانهٔ یک نفر از هر ۱۰۰ نفر مردم جهان" direction="rtl">${people}</svg>
          <ul class="jg-legend">${POP.map((p) => `<li data-leg="${p.k}"><i style="background:${p.c}"></i><b>${p.name}</b><span class="jg-leg-v">؟</span></li>`).join('')}</ul>
        </div>
        <div class="jg-ctl jg-guess" role="group" aria-label="حدس بزن کدام قاره پرجمعیت‌تر است"><span class="jg-q2">کدام قاره پرجمعیت‌ترین است؟</span>${POP.map((p) => `<button type="button" class="jg-btn" data-guess="${p.k}">${p.name}</button>`).join('')}</div>
        <div class="jg-say" role="status" aria-live="polite">اول حدس بزن! بعد ببین از هر ۱۰۰ نفر مردم جهان، چند نفر در هر قاره زندگی می‌کنند.</div>
      </div>`;
      const scene = el.querySelector('.jg-scene');
      const ck = checks(scene, ['حدس زدن', 'دیدن آدمک‌ها', 'شمردن جمعیت جهان'], hooks);
      let done = false;
      el.querySelectorAll('[data-guess]').forEach((b) => (b.onclick = () => {
        if (done) return; done = true;
        const right = b.dataset.guess === 'asia';
        b.classList.add(right ? 'is-right' : 'is-wrong');
        el.querySelector('[data-guess="asia"]').classList.add('is-right');
        el.querySelectorAll('[data-guess]').forEach((x) => (x.disabled = true));
        hooks.sound?.(right ? 'win' : 'tap');
        ck.set(0);
        say(el, right ? '<b>آفرین، درست حدس زدی!</b> حالا آدمک‌ها را تماشا کن…' : 'حدس جالبی بود! حالا آدمک‌ها را تماشا کن تا جواب را ببینی…');
        /* رنگ کردن آدمک‌ها گروه به گروه */
        let idx = 0;
        POP.forEach((p, gi) => {
          const from = idx; idx += p.v;
          for (let i = from; i < idx; i++) wait(() => { const m = el.querySelector(`[data-man="${i}"]`); if (m) { m.setAttribute('fill', p.c); m.classList.add('jg-man-pop'); } }, 600 + gi * 500 + (i - from) * (gi === 0 ? 28 : 60));
          wait(() => { const li = el.querySelector(`[data-leg="${p.k}"]`); li.classList.add('on'); li.querySelector('.jg-leg-v').textContent = p.v === 1 ? 'کمتر از ۱ نفر' : `حدود ${fa(p.v)} نفر`; hooks.sound?.('coin'); }, 600 + gi * 500 + (gi === 0 ? 60 * 28 : p.v * 60));
        });
        wait(() => {
          ck.set(1);
          say(el, '<b>آسیا!</b> طبق نمودار کتاب، از هر ۱۰۰ نفر مردم جهان، نزدیک ۷۰ نفر در آسیا زندگی می‌کنند؛ یعنی خیلی بیشتر از نیمی از مردم جهان. دو کشور پرجمعیت جهان، چین و هند، در آسیا هستند.');
          /* شمارندهٔ جمعیت */
          const nEl = el.querySelector('.jg-pop-n');
          const t0 = performance.now(), dur = reduce() ? 1 : 1800;
          const tick = (t) => {
            const k = Math.min(1, (t - t0) / dur), v = Math.round(8e9 * (1 - Math.pow(1 - k, 3)) / 1e6) * 1e6;
            nEl.textContent = fa(v.toLocaleString('en-US').replace(/,/g, '٬'));
            if (k < 1) requestAnimationFrame(tick); else { nEl.textContent = 'بیش از ' + fa('8٬000٬000٬000'); ck.set(2); }
          };
          if (root.requestAnimationFrame) requestAnimationFrame(tick); else { nEl.textContent = 'بیش از ۸ میلیارد'; ck.set(2); }
        }, 4300);
      }));
      return { destroy() { later.forEach(clearTimeout); } };
    }
    /* حالت ۲: سفر کشتی‌های اروپایی */
    const routes = [
      { to: 'namerica', also: 'samerica', pts: [[37, -8], [30, -20], [24, -45], [20, -70]], label: 'آمریکا' },
      { to: 'australia', pts: [[38, -11], [12, -22], [-18, -6], [-36, 18], [-38, 50], [-32, 85], [-30, 112]], label: 'استرالیا' }
    ].map((r) => ({ ...r, xy: r.pts.map(([la, lo]) => A.nat(la, lo)) }));
    const pathD = (xy) => 'M' + xy.map((p) => p.join(' ')).join('L');
    el.innerHTML = `<div class="jg-scene jg-mapscene">
      <div class="jg-map-wrap jg-history">${A.worldMap({ cls: 'is-history', label: 'نقشهٔ جهان؛ قاره‌های قدیمی رنگی و قاره‌های تازه خاکستری‌اند', extra: `<g class="jg-old-tag">${labelTag(M.labels.asia[0], M.labels.asia[1] + 40, 'از قدیم مسکونی', 'is-old')}</g>${routes.map((r, i) => `<path class="jg-route" data-route="${i}" d="${pathD(r.xy)}" pathLength="1"/>`).join('')}<g class="jg-ships"></g><g class="jg-labels"></g>` })}</div>
      <div class="jg-ctl jg-ctl-big"><button type="button" class="jg-btn jg-btn-go" data-act="sail">⛵ سفر کشتی‌ها</button></div>
      <div class="jg-timeline" aria-hidden="true"><span class="on">از هزاران سال پیش: آسیا، اروپا، آفریقا</span><span class="t2">بعدها: آمریکا</span><span class="t3">بعدتر: استرالیا</span></div>
      <div class="jg-say" role="status" aria-live="polite">سه قارهٔ رنگی (آسیا، اروپا، آفریقا) به هم نزدیک‌اند و مردم از خیلی قدیم در آن‌ها زندگی می‌کردند. آمریکا و استرالیا را اروپایی‌ها بعدها شناختند. «سفر کشتی‌ها» را بزن!</div>
    </div>`;
    const scene = el.querySelector('.jg-scene');
    const svg = el.querySelector('svg');
    const ck = checks(scene, ['رسیدن به آمریکا', 'رسیدن به استرالیا'], hooks);
    svg.querySelectorAll('.jg-cont').forEach((p) => { if (['namerica', 'samerica', 'australia'].includes(p.dataset.cont)) p.classList.add('is-unknown'); });
    let stop = () => {};
    let busy = false;
    el.querySelector('[data-act="sail"]').onclick = () => {
      if (busy) return; busy = true;
      hooks.sound?.('step');
      const ships = svg.querySelector('.jg-ships');
      ships.innerHTML = routes.map((r, i) => `<g class="jg-voy" data-voy="${i}">${A.shipSvg(0.7)}</g>`).join('');
      const lens = routes.map((r) => { const seg = []; let tot = 0; for (let i = 1; i < r.xy.length; i++) { const d = Math.hypot(r.xy[i][0] - r.xy[i - 1][0], r.xy[i][1] - r.xy[i - 1][1]); seg.push(d); tot += d; } return { seg, tot }; });
      const at = (ri, k) => { const { seg, tot } = lens[ri]; let d = k * tot; const xy = routes[ri].xy; for (let i = 0; i < seg.length; i++) { if (d <= seg[i]) { const t = d / seg[i]; return [xy[i][0] + (xy[i + 1][0] - xy[i][0]) * t, xy[i][1] + (xy[i + 1][1] - xy[i][1]) * t]; } d -= seg[i]; } return xy[xy.length - 1]; };
      const start = [0, 0.45];
      const dur = [5200, 7600];
      const arrived = [false, false];
      let tt = 0;
      svg.querySelectorAll('.jg-route').forEach((p) => p.classList.add('is-go'));
      stop();
      stop = loop((dt) => {
        tt += reduce() ? 4000 : dt;
        routes.forEach((r, i) => {
          const k = Math.max(0, Math.min(1, (tt / 1000 - start[i] * 6) / (dur[i] / 1000)));
          const [x, y] = at(i, k);
          const g = svg.querySelector(`[data-voy="${i}"]`);
          g?.setAttribute('transform', `translate(${R2(x)} ${R2(y)})`);
          g?.setAttribute('opacity', k > 0 ? '1' : '0');
          svg.querySelector(`[data-route="${i}"]`).style.strokeDashoffset = String(R2(1 - k));
          if (k >= 1 && !arrived[i]) {
            arrived[i] = true;
            [r.to, r.also].filter(Boolean).forEach((c) => svg.querySelectorAll(`[data-cont="${c}"]`).forEach((p) => p.classList.remove('is-unknown')));
            const [lx, ly] = M.labels[r.to];
            svg.querySelector('.jg-labels').insertAdjacentHTML('beforeend', labelTag(lx, ly, r.label + ' — بعدها کشف شد', 'is-new jg-pop'));
            fireworks(svg, x, y, 14);
            hooks.sound?.('coin');
            ck.set(i);
            el.querySelector(i === 0 ? '.jg-timeline .t2' : '.jg-timeline .t3').classList.add('on');
            say(el, i === 0 ? 'کشتی‌های اروپایی از اقیانوس اطلس گذشتند و به <b>آمریکا</b> رسیدند (حدود ۵۰۰ سال پیش). آن‌ها این سرزمین را تصرف کردند.' : 'کشتی‌ها آفریقا را دور زدند، از اقیانوس هند گذشتند و به <b>استرالیا</b> رسیدند. حالا همهٔ قاره‌ها شناخته شده بودند!');
          }
        });
        if (arrived[0] && arrived[1]) { stop(); busy = false; }
      });
    };
    return { destroy() { stop(); later.forEach(clearTimeout); } };
  };

  /* ════════════ ۹) سه سرزمین ════════════ */
  const RINFO = {
    polar: [['آب‌وهوا', 'بسیار سرد؛ بیشتر سال برف و یخبندان'], ['گیاهان و جانوران', 'درختان سوزنی‌برگ؛ گوزن شمالی، خرس قطبی، روباه قطبی'], ['غذا و کار', 'شکار'], ['سرپناه', 'تابستان: چادر از پوست گوزن — زمستان: ایگلو (خانهٔ یخی)'], ['پوشاک و جابه‌جایی', 'لباس از پوست خرس؛ سورتمه با سگ یا گوزن']],
    desert: [['آب‌وهوا', 'گرم و خشک'], ['گیاهان و جانوران', 'پوشش گیاهی کم و فقیر؛ شتر، موش صحرایی، خزندگان'], ['غذا و کار', 'دامپروری؛ غذا از شیر و گوشت دام. عشایر برای یافتن چراگاه کوچ می‌کنند'], ['سرپناه', 'چادر از موی و پوست دام'], ['پوشاک و جابه‌جایی', 'لباس از پشم و پوست دام؛ سفر با شتر']],
    tropic: [['آب‌وهوا', 'همهٔ سال گرم، هر روز باران؛ جنگل‌های انبوه'], ['گیاهان و جانوران', 'درختان پهن‌برگ؛ میمون، خرس، مار'], ['غذا و کار', 'شکار و گردآوری؛ کشت موز، نارگیل، آناناس و نخل روغنی'], ['سرپناه', 'خانه‌های چوبی روی پایه']]
  };
  const SPOT_TEXT = {
    igloo: 'ایگلو: خانهٔ زمستانی اسکیموها که با قالب‌های برف و یخ ساخته می‌شود. در تابستان در چادر پوست گوزن زندگی می‌کنند.',
    eskimo: 'اسکیموها مردم ناحیهٔ قطبی‌اند. لباسشان از پوست خرس است و با شکار زندگی می‌کنند.',
    sled: 'سورتمه: وسیلهٔ جابه‌جایی روی برف که سگ‌ها یا گوزن‌ها آن را می‌کشند.',
    reindeer: 'گوزن شمالی: از پوستش چادر تابستانی می‌سازند و سورتمه را هم می‌کشد.',
    bear: 'خرس قطبی: جانوری بزرگ با پوست سفید و ضخیم برای سرمای شدید.',
    fox: 'روباه قطبی: پوست سفیدش در برف دیده نمی‌شود.',
    pine: 'درختان سوزنی‌برگ: برگ‌های باریک و سوزنی دارند و در سرما زنده می‌مانند.',
    camel: 'شتر: «کشتی صحرا»! روزها بی‌آب راه می‌رود و عشایر با آن سفر می‌کنند.',
    tent: 'چادر عشایر از موی و پوست دام ساخته می‌شود و زود جمع می‌شود تا کوچ کنند.',
    sheep: 'دامپروری کار اصلی مردم بیابان است؛ غذا، لباس و چادرشان از دام‌هاست.',
    nomad: 'عشایر کوچ‌رو همراه گله‌هایشان برای پیدا کردن چراگاه جابه‌جا می‌شوند.',
    mouse: 'موش صحرایی: روزها در لانه زیر شن از گرما در امان است.',
    lizard: 'خزندگان مثل سوسمار، گرمای بیابان را خوب تحمل می‌کنند.',
    stilt: 'خانهٔ چوبی روی پایه: بالاتر از زمین است تا آب باران و جانوران به داخل نیایند.',
    monkey: 'میمون‌ها در جنگل‌های انبوه استوایی از درختی به درخت دیگر می‌پرند.',
    snake: 'مارها در جنگل‌های گرم و مرطوب استوایی فراوان‌اند.',
    palm: 'درختان پهن‌برگ: برگ‌های بزرگ و پهن دارند؛ جنگل استوایی همیشه سبز است.',
    banana: 'کشتزارهای موز، نارگیل، آناناس و نخل روغنی در ناحیهٔ استوایی.',
    rain: 'در ناحیهٔ استوایی تقریباً هر روز باران می‌بارد و هوا همیشه گرم است.'
  };
  function spot(id, x, y, s, inner, label) {
    return `<g class="jg-spot" data-spot="${id}" transform="translate(${x} ${y}) scale(${s})" tabindex="0" role="button" aria-label="${esc(label)}"><circle class="jg-spot-ring" cx="32" cy="32" r="36"/>${inner}</g>`;
  }
  const flakes = (n, w) => Array.from({ length: n }, (_, i) => `<circle class="jg-snow" cx="${(i * 53) % w}" cy="-8" r="${1.6 + (i % 3)}" fill="#fff" style="animation-delay:${(i % 11) * 0.45}s;animation-duration:${4 + (i % 5) * 0.8}s"/>`).join('');
  const drops = (n, w) => Array.from({ length: n }, (_, i) => `<path class="jg-drop" d="M${(i * 47) % w} -20l-4 14" stroke="#bfdbfe" stroke-width="2" stroke-linecap="round" style="animation-delay:${(i % 9) * 0.17}s"/>`).join('');
  function sceneArt(k) {
    const I = A.ITEMS;
    if (k === 'polar') return `<svg class="jg-svg jg-land" viewBox="0 0 800 380" role="group" aria-label="ناحیهٔ قطبی: برف، ایگلو، سورتمه، گوزن شمالی و خرس قطبی" direction="rtl">
      <defs><linearGradient id="jgPs" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#0b1d3a"/><stop offset="1" stop-color="#3b5ea8"/></linearGradient>
      <linearGradient id="jgAu" x1="0" x2="1"><stop offset="0" stop-color="#22d3ee" stop-opacity="0"/><stop offset=".3" stop-color="#4ade80" stop-opacity=".75"/><stop offset=".7" stop-color="#a855f7" stop-opacity=".6"/><stop offset="1" stop-color="#22d3ee" stop-opacity="0"/></linearGradient></defs>
      <rect width="800" height="380" fill="url(#jgPs)"/>${A.stars(800, 160, 40, 81)}
      <path class="jg-aurora" d="M-20 90q120-70 240-10t240-20 240 10 140-30v40q-120 30-240-10t-240 20-240-10-140 30Z" fill="url(#jgAu)"/>
      <path class="jg-aurora a2" d="M-20 60q140-50 260 0t260-10 300 0v26q-150-20-300 10t-260-10-260 10Z" fill="url(#jgAu)" opacity=".6"/>
      <path d="M0 230L90 170 170 210 260 150 350 205 450 160 560 210 650 170 800 220V380H0Z" fill="#cbd5e1"/>
      <path d="M0 260q200-40 400 0t400-10V380H0Z" fill="#f1f5f9"/><path d="M0 320q260-30 520 0t280 0V380H0Z" fill="#e2e8f0"/>
      ${spot('pine', 20, 160, 1.6, I.pine.svg, 'درخت سوزنی‌برگ')}<g transform="translate(110 186) scale(1.1)" pointer-events="none">${I.pine.svg}</g>
      ${spot('reindeer', 160, 220, 1.6, I.reindeer.svg, 'گوزن شمالی')}
      ${spot('igloo', 360, 190, 2.4, I.igloo.svg + '<circle class="jg-glow" cx="32" cy="40" r="6" fill="#fde047" opacity=".5"/>', 'ایگلو')}
      ${spot('eskimo', 530, 206, 1.7, '<circle cx="32" cy="14" r="9" fill="#fcd9b6"/><path d="M20 12a12 12 0 0 1 24 0v4h-4v-3a8 8 0 0 0-16 0v3h-4Z" fill="#f1f5f9" stroke="#94a3b8"/><path d="M18 60l4-34h20l4 34Z" fill="#a16207" stroke="#713f12" stroke-width="1.4"/><path d="M18 56h28" stroke="#f1f5f9" stroke-width="4"/><path d="M50 6v56" stroke="#78350f" stroke-width="2.4"/><path d="M50 6l-4 8h8Z" fill="#94a3b8"/>', 'اسکیمو با لباس پوست خرس')}
      ${spot('bear', 650, 232, 1.7, I.bear.svg, 'خرس قطبی')}
      ${spot('fox', 270, 300, 1.2, I.fox.svg, 'روباه قطبی')}
      <g class="jg-sled-run">${spot('sled', 0, 296, 1.3, I.sled.svg, 'سورتمه با سگ')}</g>
      <g pointer-events="none">${flakes(46, 800)}</g></svg>`;
    if (k === 'desert') return `<svg class="jg-svg jg-land" viewBox="0 0 800 380" role="group" aria-label="ناحیهٔ بیابانی: تپه‌های شنی، شتر، چادر عشایر و گلهٔ دام" direction="rtl">
      <defs><linearGradient id="jgDs" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fb923c"/><stop offset=".6" stop-color="#fde68a"/><stop offset="1" stop-color="#fef3c7"/></linearGradient></defs>
      <rect width="800" height="380" fill="url(#jgDs)"/>
      ${A.sun(660, 70, 40, { face: true })}
      <g class="jg-heat" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="2"><path d="M80 150q10-8 20 0t20 0 20 0"/><path d="M420 130q10-8 20 0t20 0 20 0"/><path d="M250 170q10-8 20 0t20 0"/></g>
      <path d="M0 220q120-50 260 0t260-20 280 10V380H0Z" fill="#fcd34d"/>
      <path d="M0 270q160-50 330 0t300-10 170 0V380H0Z" fill="#f59e0b"/><path d="M0 320q200-30 420 0t380-10V380H0Z" fill="#d97706"/>
      <g fill="#65a30d" opacity=".8" pointer-events="none"><path d="M120 262q4-12 8 0M126 262q4-14 9 0"/><path d="M700 300q4-12 8 0M706 300q4-14 9 0"/><circle cx="470" cy="250" r="5"/></g>
      ${spot('tent', 70, 196, 2.2, I.tent.svg, 'چادر از موی و پوست دام')}
      ${spot('nomad', 240, 216, 1.6, I.nomad.svg, 'عشایر کوچ‌رو')}
      <g class="jg-caravan">${spot('camel', 0, 200, 1.9, I.camel.svg, 'شتر')}<g transform="translate(-110 214) scale(1.6)" pointer-events="none">${I.camel.svg}</g></g>
      ${spot('sheep', 420, 270, 1.4, I.sheep.svg, 'گلهٔ دام')}<g class="jg-graze" transform="translate(510 282) scale(1.2)" pointer-events="none">${I.sheep.svg}</g>
      ${spot('mouse', 640, 300, 1.2, I.mouse.svg, 'موش صحرایی')}
      ${spot('lizard', 300, 312, 1.2, I.lizard.svg, 'سوسمار')}
    </svg>`;
    return `<svg class="jg-svg jg-land" viewBox="0 0 800 380" role="group" aria-label="ناحیهٔ استوایی: جنگل انبوه، باران، خانهٔ چوبی روی پایه، میمون و مار" direction="rtl">
      <defs><linearGradient id="jgTs" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#64748b"/><stop offset="1" stop-color="#a7f3d0"/></linearGradient></defs>
      <rect width="800" height="380" fill="url(#jgTs)"/>
      <g class="jg-clouds" fill="#94a3b8"><path d="M60 60a26 26 0 0 1 48-14 22 22 0 0 1 38 18H60Z"/><path d="M420 46a30 30 0 0 1 56-16 24 24 0 0 1 42 22H420Z"/><path d="M640 70a24 24 0 0 1 44-12 20 20 0 0 1 34 16h-78Z"/></g>
      <g fill="#14532d">${Array.from({ length: 14 }, (_, i) => `<circle cx="${i * 62}" cy="${170 + (i % 3) * 10}" r="${46 + (i % 4) * 8}"/>`).join('')}</g>
      <g fill="#166534">${Array.from({ length: 12 }, (_, i) => `<circle cx="${30 + i * 70}" cy="${206 + (i % 2) * 14}" r="${40 + (i % 3) * 8}"/>`).join('')}</g>
      <path d="M0 250h800V380H0Z" fill="#15803d"/>
      <path d="M0 300q100-12 200 0t200 0 200 0 200 0V380H0Z" fill="#0ea5e9" opacity=".8"/>
      <path class="jg-water" d="M0 318q50-8 100 0t100 0 100 0 100 0 100 0 100 0 100 0 100 0" fill="none" stroke="#e0f2fe" stroke-width="2"/>
      ${spot('stilt', 300, 180, 2.4, I.stilt.svg, 'خانهٔ چوبی روی پایه')}
      ${spot('palm', 40, 150, 2, I.palm.svg, 'درخت پهن‌برگ')}
      <path d="M560 0q-10 80 6 130" fill="none" stroke="#3f6212" stroke-width="3"/>
      <g class="jg-swing">${spot('monkey', 530, 120, 1.3, I.monkey.svg, 'میمون')}</g>
      <path d="M160 120q60-20 120 6" stroke="#78350f" stroke-width="8" fill="none" stroke-linecap="round"/>
      ${spot('snake', 170, 86, 1.1, I.snake.svg, 'مار')}
      ${spot('banana', 640, 210, 1.8, I.banana.svg, 'کشتزار موز، نارگیل و آناناس')}
      ${spot('rain', 700, 20, 1.3, I.rain.svg, 'باران هر روزه')}
      <g pointer-events="none">${drops(60, 800)}</g></svg>`;
  }
  const SORT_SET = ['igloo', 'sled', 'reindeer', 'bear', 'furcoat', 'pine', 'camel', 'tent', 'sheep', 'mouse', 'nomad', 'stilt', 'monkey', 'banana', 'rain', 'palm', 'snake', 'lizard'];
  const WHY = {
    polar: 'ناحیهٔ قطبی بسیار سرد است',
    desert: 'ناحیهٔ بیابانی گرم و خشک است',
    tropic: 'ناحیهٔ استوایی گرم و پرباران است'
  };
  REG.kinds.regions = function (el, mode, hooks) {
    const keys = ['polar', 'desert', 'tropic'];
    if (mode === 0) {
      el.innerHTML = `<div class="jg-scene jg-regions">
        <div class="jg-rtabs" role="tablist" aria-label="سه سرزمین">${keys.map((k, i) => `<button type="button" role="tab" class="jg-rtab jg-rt-${k}" data-rt="${k}" aria-selected="${i === 0}">${A.icon(k)}<span><b>${A.REGIONS[k].name}</b><small>${A.REGIONS[k].place}</small></span></button>`).join('')}</div>
        <div class="jg-land-wrap"></div>
        <div class="jg-say" role="status" aria-live="polite">روی چیزهای صحنه بزن تا درباره‌شان بدانی. 👆</div>
        <div class="jg-rinfo"></div>
      </div>`;
      const scene = el.querySelector('.jg-scene');
      const ck = checks(scene, keys.map((k) => `سفر به ناحیهٔ ${A.REGIONS[k].name} (۲ چیز)`), hooks);
      const taps = { polar: new Set(), desert: new Set(), tropic: new Set() };
      let cur = 'polar';
      function show(k) {
        cur = k;
        el.querySelectorAll('[data-rt]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.rt === k)));
        const wrap = el.querySelector('.jg-land-wrap');
        const key = k === 'polar' ? 'siberia' : k === 'desert' ? 'arabia' : 'equatorial';
        wrap.innerHTML = sceneArt(k) + `<div class="jg-minimap" aria-label="جای این ناحیه روی نقشهٔ جهان">${A.worldMap({ plain: true, grid: false, label: 'جای ناحیهٔ ' + A.REGIONS[k].name + ' روی نقشه', extra: `<defs><clipPath id="jgSibM"><path d="${M.clips.siberia}"/></clipPath></defs><g class="jg-region-hl">${key === 'siberia' ? `<path d="${M.russia}" clip-path="url(#jgSibM)" fill="#0ea5e9"/>` : `<path d="${M.regions[key]}" fill="${A.REGIONS[k].color}"/>`}</g>` })}<small>${A.REGIONS[k].place}</small></div>`;
        wrap.classList.remove('is-in'); void wrap.offsetWidth; wrap.classList.add('is-in');
        el.querySelector('.jg-rinfo').innerHTML = `<table class="jg-rtable jg-rt-${k}"><caption>ناحیهٔ ${A.REGIONS[k].name} — ${A.REGIONS[k].place}</caption>${RINFO[k].map(([a, b]) => `<tr><th scope="row">${a}</th><td>${b}</td></tr>`).join('')}</table>`;
        wrap.querySelectorAll('[data-spot]').forEach((s) => {
          const go = () => {
            const id = s.dataset.spot;
            wrap.querySelectorAll('[data-spot]').forEach((x) => x.classList.toggle('is-on', x === s));
            hooks.sound?.('tap');
            say(el, SPOT_TEXT[id] || '');
            taps[k].add(id);
            if (taps[k].size >= 2) ck.set(keys.indexOf(k));
          };
          s.addEventListener('click', go);
          s.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
        });
        say(el, `به ناحیهٔ <b>${A.REGIONS[k].name}</b> (${A.REGIONS[k].place}) خوش آمدی! هوا ${A.REGIONS[k].climate} است. روی چیزهای صحنه بزن.`);
      }
      el.querySelectorAll('[data-rt]').forEach((b) => (b.onclick = () => { hooks.sound?.('step'); show(b.dataset.rt); }));
      show(cur);
      return { destroy() {} };
    }
    /* حالت ۲: مرتب‌سازی کارت‌ها */
    const shuf = (a) => a.sort(() => Math.random() - 0.5);
    const deck = shuf(keys.flatMap((k) => shuf(SORT_SET.filter((d) => A.ITEMS[d].region === k)).slice(0, 4)));
    el.innerHTML = `<div class="jg-scene jg-sort">
      <div class="jg-sort-top"><span class="jg-sort-count">کارت ۱ از ${fa(deck.length)}</span></div>
      <div class="jg-card-stage"><div class="jg-sort-card" tabindex="-1"></div></div>
      <div class="jg-baskets" role="group" aria-label="سه سرزمین؛ کارت را به سرزمین درستش بفرست">${keys.map((k) => `<button type="button" class="jg-basket jg-rt-${k}" data-basket="${k}">${A.icon(k)}<b>${A.REGIONS[k].name}</b><small>${A.REGIONS[k].place}</small><span class="jg-bk-n">۰</span></button>`).join('')}</div>
      <div class="jg-say" role="status" aria-live="polite">این کارت مال کدام سرزمین است؟ آن را روی سبد درست بکش یا سبد را بزن.</div>
    </div>`;
    const scene = el.querySelector('.jg-scene');
    const ck = checks(scene, keys.map((k) => `کارت‌های ${A.REGIONS[k].name}`), hooks);
    const need = Object.fromEntries(keys.map((k) => [k, deck.filter((d) => A.ITEMS[d].region === k).length]));
    const got = { polar: 0, desert: 0, tropic: 0 };
    let i = 0, lock = false;
    const card = el.querySelector('.jg-sort-card');
    function drawCard() {
      if (i >= deck.length) {
        card.innerHTML = `<div class="jg-sort-done">${A.icon('adapt')}<b>همهٔ کارت‌ها سر جایشان رفتند!</b></div>`;
        el.querySelector('.jg-sort-count').textContent = 'تمام شد!';
        say(el, '<b>آفرین جهان‌گرد!</b> فهمیدی که مردم هر سرزمین زندگی‌شان را با محیطشان جور می‌کنند. 🌍');
        return;
      }
      const it = A.ITEMS[deck[i]];
      card.className = 'jg-sort-card is-in';
      card.innerHTML = `${A.itemSvg(deck[i], 120)}<b>${esc(it.name)}</b>`;
      card.setAttribute('aria-label', 'کارت: ' + it.name);
      el.querySelector('.jg-sort-count').textContent = `کارت ${fa(i + 1)} از ${fa(deck.length)}`;
    }
    function drop(k, basket) {
      if (lock || i >= deck.length) return;
      const id = deck[i], it = A.ITEMS[id];
      if (it.region === k) {
        lock = true;
        hooks.sound?.('win');
        got[k]++;
        basket.querySelector('.jg-bk-n').textContent = fa(got[k]);
        basket.classList.add('is-gulp'); setTimeout(() => basket.classList.remove('is-gulp'), 600);
        card.classList.add('fly-' + k);
        if (got[k] === need[k]) ck.set(keys.indexOf(k));
        say(el, `<b>درست!</b> «${esc(it.name)}» مال ناحیهٔ <b>${A.REGIONS[k].name}</b> است.`);
        setTimeout(() => { i++; lock = false; drawCard(); }, reduce() ? 50 : 650);
      } else {
        hooks.sound?.('err');
        card.classList.remove('jg-shake'); void card.offsetWidth; card.classList.add('jg-shake');
        say(el, `نه! ${WHY[it.region]}؛ «${esc(it.name)}» مال ناحیهٔ <b>${A.REGIONS[it.region].name}</b> است. حالا آن را به سبد درست بفرست.`, 'is-bad');
      }
    }
    el.querySelectorAll('[data-basket]').forEach((b) => (b.onclick = () => drop(b.dataset.basket, b)));
    /* کشیدن کارت روی سبد */
    card.addEventListener('pointerdown', (e) => {
      if (lock) return;
      const sx = e.clientX, sy = e.clientY;
      card.setPointerCapture?.(e.pointerId);
      const mv = (ev) => { card.style.transform = `translate(${ev.clientX - sx}px, ${ev.clientY - sy}px) rotate(${(ev.clientX - sx) / 20}deg)`; card.classList.add('is-drag'); };
      const up = (ev) => {
        card.removeEventListener('pointermove', mv); card.removeEventListener('pointerup', up); card.removeEventListener('pointercancel', up);
        card.style.transform = ''; card.classList.remove('is-drag');
        card.style.visibility = 'hidden';
        const t = document.elementFromPoint(ev.clientX, ev.clientY);
        card.style.visibility = '';
        const b = t && t.closest && t.closest('[data-basket]');
        if (b) drop(b.dataset.basket, b);
      };
      card.addEventListener('pointermove', mv); card.addEventListener('pointerup', up); card.addEventListener('pointercancel', up);
    });
    drawCard();
    return { destroy() {} };
  };
})(window);
