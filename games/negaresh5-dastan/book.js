/* داستان‌سرا — کارگاه تمرین‌های خود کتاب نگارش پنجم (املا و واژه‌آموزی، درک متن، کتاب‌خوانی، هنر و سرگرمی)
   هر تمرین به یک «کار دستی» تبدیل شده است: چیدن، کشیدن، رنگ کردن جدول، نشانه‌گذاری، رونویسی روی سرمشق و… .
   DastanBook.render(ex, box, ctx) ؛ ctx = { fb, report, tone, say, done(ratio, open), saved, keep(obj) } */
(function () {
  'use strict';
  const fa = (v) => String(v ?? '').replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const shuffle = (a) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  /* یکسان‌سازی برای مقایسه: بدون اِعراب و تشدید، «ي/ك» عربی، فاصله و نیم‌فاصله */
  const norm = (s) => String(s || '').replace(/[\u064B-\u0652\u0670\u0640]/g, '').replace(/ي/g, 'ی').replace(/ك/g, 'ک').replace(/[أإٱ]/g, 'ا').replace(/ۀ/g, 'ه').replace(/[\s\u200c\u200f\u200e.,،؛:!؟?«»"()]+/g, '');
  const wc = (t) => (String(t || '').match(/[\u0600-\u06FFA-Za-z0-9\u200c]+/g) || []).length;
  const reduce = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const OPEN_NOTE = 'پاسخ باز — با کتاب و معلّم بررسی می‌شود';

  /* ───── ۱) پر کردن جای خالی با کارت‌ها (نشانه‌های ربط و…) ───── */
  function fill(ex, box, c) {
    let i = 0, first = 0, tries = 0; const built = [];
    const draw = () => {
      const it = ex.items[i];
      box.innerHTML = `${ex.story ? `<div class="dsb-story" role="group" aria-label="متن کامل‌شده">${built.map((t) => `<span>${esc(t)}</span>`).join(' ')}</div>` : ''}
        <p class="dsb-prog">جملهٔ ${fa(i + 1)} از ${fa(ex.items.length)}</p><p class="ds-sent">${esc(it.t).replace('___', '<span class="ds-blank" id="blank">؟</span>')}</p>
        <div class="ds-chips dsb-opts" role="group" aria-label="گزینه‌ها">${ex.opts.map((o) => `<button type="button" data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div>`;
      box.querySelectorAll('[data-o]').forEach((b) => (b.onclick = () => {
        const o = b.getAttribute('data-o'), ok = it.a.includes(o);
        c.report('fill' + i, it.t, o, it.a.join(' / '), ok, tries + 1);
        if (ok) {
          if (!tries) first++;
          box.querySelector('#blank').textContent = o; box.querySelector('#blank').classList.add('ok');
          box.querySelectorAll('[data-o]').forEach((x) => (x.disabled = true)); c.tone('tick');
          c.fb('ok', 'درست! ' + (it.a.length > 1 ? '«' + it.a.join('» یا «') + '» هر دو درست‌اند.' : ''));
          built.push(it.t.replace('___', o));
          setTimeout(() => { i++; tries = 0; if (i < ex.items.length) draw(); else { box.innerHTML = (ex.story ? `<div class="dsb-story done">${built.map((t) => `<span>${esc(t)}</span>`).join(' ')}</div>` : '') + '<p class="ds-done">🌟 همه کامل شد!</p>'; c.done(first / ex.items.length, false, fa(first) + ' از ' + fa(ex.items.length) + ' را در بار اوّل درست پر کردی.'); } }, 900);
        } else {
          tries++; b.disabled = true; b.classList.add('bad'); c.tone('err');
          c.fb('err', ex.tip || 'به معنای دو بخش جمله فکر کن: مخالف‌اند (امّا/ولی)، دلیل‌اند (چون/زیرا)، پشت سر هم‌اند (سپس/بعد) یا یکی دیگری را توضیح می‌دهد (که)؟');
        }
      }));
    };
    draw();
  }

  /* ───── ۲) مرتّب کردن جمله‌ها (کارت‌ها را به ترتیب بچین) ───── */
  function order(ex, box, c) {
    const fixed = ex.fixed || [], n = ex.items.length;
    const placed = Array(n).fill(null); fixed.forEach((k) => (placed[k] = k));
    const pool = shuffle(ex.items.map((_, i) => i).filter((i) => !fixed.includes(i)));
    let tries = 0;
    box.innerHTML = `<p class="muted dsb-hint">روی کارت‌ها به ترتیبِ درست بزن تا در جای خالیِ بعدی بنشینند. ${fixed.length ? 'کارت‌های قفل‌شده را خود کتاب شماره زده است.' : ''}</p>
      <ol class="ds-order" aria-label="ترتیب ساخته‌شده">${ex.items.map((_, i) => `<li class="ds-oslot${fixed.includes(i) ? ' fixed on' : ''}" data-s="${i}"><span class="num">${fa(i + 1)}</span><span class="tx">${fixed.includes(i) ? '🔒 ' + esc(ex.items[i]) : ''}</span></li>`).join('')}</ol>
      <div class="ds-cards">${pool.map((i) => `<button type="button" class="ds-card" data-i="${i}">${esc(ex.items[i])}</button>`).join('')}</div>
      <div class="row"><button type="button" class="dsb-undo">↶ برداشتن آخرین کارت</button></div>`;
    const stack = [];
    const paint = () => box.querySelectorAll('.ds-oslot').forEach((s, k) => { if (fixed.includes(k)) return; s.querySelector('.tx').textContent = placed[k] != null ? ex.items[placed[k]] : ''; s.classList.toggle('on', placed[k] != null); s.classList.remove('good', 'badslot'); });
    const free = (i) => { const x = box.querySelector('[data-i="' + i + '"]'); if (x) { x.disabled = false; x.classList.remove('used'); } };
    box.querySelectorAll('[data-i]').forEach((b) => (b.onclick = () => {
      const k = placed.findIndex((v) => v == null); if (k < 0) return;
      placed[k] = Number(b.getAttribute('data-i')); stack.push(k); b.disabled = true; b.classList.add('used'); c.tone('tick'); paint();
      if (placed.every((v) => v != null)) {
        const ok = placed.every((v, j) => v === j);
        c.report('order', ex.title, placed.map((x) => fa(x + 1)).join('-'), ex.items.map((_, j) => fa(j + 1)).join('-'), ok, tries + 1);
        if (ok) { box.querySelectorAll('.ds-oslot').forEach((s) => s.classList.add('good')); box.querySelector('.dsb-undo').disabled = true; c.done(tries === 0 ? 1 : tries === 1 ? 0.7 : 0.4, false, 'آفرین! ترتیب درست است.'); }
        else {
          tries++; c.tone('err'); const bad = placed.findIndex((v, j) => v !== j);
          c.fb('err', 'از جایگاه ' + fa(bad + 1) + ' به بعد ترتیب درست نیست. فکر کن اوّل چه شد و بعد چه شد؛ به واژه‌هایی مثل «امّا، روز بعد، وقتی» دقّت کن.');
          box.querySelectorAll('.ds-oslot')[bad].classList.add('badslot');
          setTimeout(() => { for (let j = bad; j < n; j++) if (!fixed.includes(j) && placed[j] != null) { free(placed[j]); placed[j] = null; } stack.length = 0; paint(); }, 1100);
        }
      }
    }));
    box.querySelector('.dsb-undo').onclick = () => { const k = stack.pop(); if (k != null && placed[k] != null) { free(placed[k]); placed[k] = null; paint(); } };
  }

  /* ───── ۳) دسته‌بندی در سبدها (یا مرکز گل) ───── */
  function sort(ex, box, c) {
    const items = shuffle(ex.items.map((x, i) => Object.assign({ i }, x))); let sel = null, left = items.length, wrong = 0;
    box.innerHTML = `<p class="muted dsb-hint">اوّل روی کارت بزن، بعد روی ${ex.flower ? 'گلِ' : 'سبدِ'} درست.</p>
      <div class="ds-cards ${ex.flower ? 'dsb-petals' : ''}">${items.map((it) => `<button type="button" class="ds-card" data-i="${it.i}" aria-pressed="false">${ex.flower ? '🍃 ' : ''}${esc(it.t)}</button>`).join('')}</div>
      <div class="ds-bins ${ex.flower ? 'dsb-flowers' : ''}" style="--n:${ex.bins.length}">${ex.bins.map((b, k) => `<button type="button" class="ds-bin" data-b="${k}"><b>${ex.flower ? '🌼 ' : ''}${esc(b)}</b><span class="in" data-in="${k}"></span></button>`).join('')}</div>`;
    box.querySelectorAll('[data-i]').forEach((b) => (b.onclick = () => { box.querySelectorAll('[data-i]').forEach((x) => x.setAttribute('aria-pressed', 'false')); b.setAttribute('aria-pressed', 'true'); sel = b; c.tone('tick'); }));
    box.querySelectorAll('[data-b]').forEach((bin) => (bin.onclick = () => {
      if (!sel) { c.fb('info', 'اوّل یکی از کارت‌ها را انتخاب کن.'); return; }
      const it = ex.items[Number(sel.getAttribute('data-i'))], k = Number(bin.getAttribute('data-b')), ok = it.b === k;
      c.report('sort' + sel.getAttribute('data-i'), it.t, ex.bins[k], ex.bins[it.b], ok);
      if (ok) {
        const chip = document.createElement('span'); chip.className = 'chip'; chip.textContent = it.t; box.querySelector('[data-in="' + k + '"]').appendChild(chip);
        sel.remove(); sel = null; left--; c.tone('tick'); c.fb('ok', 'درست!');
        if (!left) c.done(Math.max(0.3, 1 - wrong / ex.items.length), false, 'همه در جای درست نشستند. ' + (wrong ? fa(wrong) + ' بار اشتباه کردی.' : 'بدون اشتباه! 🌟'));
      } else { wrong++; c.tone('err'); bin.classList.add('shake'); setTimeout(() => bin.classList.remove('shake'), 450); c.fb('err', '«' + esc(it.t) + '» این‌جا نمی‌نشیند. ' + (ex.hint || 'دوباره فکر کن.')); }
    }));
  }

  /* ───── ۴) وصل کردن دو ستون ───── */
  function match(ex, box, c) {
    const right = shuffle(ex.pairs.map((p, i) => i)); let sel = null, left = ex.pairs.length, wrong = 0;
    box.innerHTML = `<p class="muted dsb-hint">از ستون راست یکی را انتخاب کن، بعد جفتش را در ستون چپ بزن.</p><div class="ds-match"><div class="col">${ex.pairs.map((p, i) => `<button type="button" class="ds-m l" data-l="${i}" aria-pressed="false">${esc(p[0])}</button>`).join('')}</div>
      <div class="col">${right.map((i) => `<button type="button" class="ds-m r" data-r="${i}">${esc(ex.pairs[i][1])}</button>`).join('')}</div></div>`;
    box.querySelectorAll('[data-l]').forEach((b) => (b.onclick = () => { box.querySelectorAll('[data-l]').forEach((x) => x.setAttribute('aria-pressed', 'false')); b.setAttribute('aria-pressed', 'true'); sel = Number(b.getAttribute('data-l')); c.tone('tick'); }));
    const hue = ['#e3f2fd', '#e8f5e9', '#fff3e0', '#f3e5f5', '#fce4ec', '#e0f7fa'];
    box.querySelectorAll('[data-r]').forEach((b) => (b.onclick = () => {
      if (sel == null) { c.fb('info', 'اوّل از ستون راست یکی را انتخاب کن.'); return; }
      const r = Number(b.getAttribute('data-r')), ok = r === sel;
      c.report('match' + sel, ex.pairs[sel][0], ex.pairs[r][1], ex.pairs[sel][1], ok);
      if (ok) {
        const lb = box.querySelector('[data-l="' + sel + '"]'); [lb, b].forEach((x) => { x.disabled = true; x.classList.add('paired'); x.style.background = hue[sel % hue.length]; });
        lb.setAttribute('aria-pressed', 'false'); sel = null; left--; c.tone('tick'); c.fb('ok', 'درست!');
        if (!left) c.done(Math.max(0.3, 1 - wrong / ex.pairs.length), false, 'همهٔ جفت‌ها پیدا شد! ' + (wrong ? '' : 'بدون اشتباه 🌟'));
      } else { wrong++; c.tone('err'); b.classList.add('shake'); setTimeout(() => b.classList.remove('shake'), 450); c.fb('err', 'این دو با هم جور نیستند؛ دوباره بخوان.'); }
    }));
  }

  /* ───── ۵) پرسش چندگزینه‌ای همراه متن کتاب (واژه‌های مشخّص‌شده برجسته‌اند) ───── */
  const markText = (t) => esc(t).replace(/\[([^\]]+)\]/g, '<mark class="dsb-mark">$1</mark>').split('\n').map((p) => `<p>${p}</p>`).join('');
  function textBlock(ex) {
    let h = '';
    if (ex.text) h += `<div class="dsb-text">${markText(ex.text)}${ex.src ? `<small class="dsb-src">${esc(ex.src)}</small>` : ''}</div>`;
    if (ex.texts) h += `<div class="dsb-two">${ex.texts.map((t, i) => `<div class="dsb-text"><b class="dsb-tag">متن ${fa(i + 1)}</b>${markText(t)}</div>`).join('')}</div>`;
    if (ex.table) h += `<table class="dsb-table"><caption class="muted">دسته‌های جمله</caption><tbody>${ex.table.map((r, i) => `<tr><th scope="row">${fa(i + 1)}</th>${r.map((x) => `<td>${esc(x)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
    if (ex.examples) h += `<div class="dsb-ex"><b>مثال‌های کتاب:</b><ul>${ex.examples.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>`;
    return h;
  }
  function mcq(ex, box, c) {
    let i = 0, first = 0, tries = 0;
    const draw = () => {
      const it = ex.items[i], opts = shuffle(it.opts);
      box.innerHTML = textBlock(ex) + `<p class="dsb-prog">${fa(i + 1)} از ${fa(ex.items.length)}</p><p class="dsb-q">${esc(it.q)}</p><div class="ds-opts">${opts.map((o) => `<button type="button" data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div>`;
      box.querySelectorAll('[data-o]').forEach((b) => (b.onclick = () => {
        const o = b.getAttribute('data-o'), ok = o === it.opts[0];
        c.report('mcq' + i, it.q, o, it.opts[0], ok, tries + 1);
        if (ok) { if (!tries) first++; b.classList.add('ok'); box.querySelectorAll('[data-o]').forEach((x) => (x.disabled = true)); c.tone('tick'); c.fb('ok', 'درست!'); setTimeout(() => { i++; tries = 0; if (i < ex.items.length) draw(); else { box.innerHTML = textBlock(ex) + '<p class="ds-done">🌟 آفرین!</p>'; c.done(first / ex.items.length, false, fa(first) + ' از ' + fa(ex.items.length) + ' را در بار اوّل درست جواب دادی.'); } }, 900); }
        else { tries++; b.disabled = true; b.classList.add('bad'); c.tone('err'); c.fb('err', 'دوباره متن را بخوان؛ پاسخ در خود متن است.'); }
      }));
    };
    draw();
  }

  /* ───── ۶) نوشتن پاسخ کوتاه با بررسی خودکار (مثل: سازنده + ی = …) ───── */
  function typed(ex, box, c) {
    const sv = c.saved || {};
    box.innerHTML = `<div class="dsb-typed">${ex.items.map((it, i) => `<label class="dsb-eq"><span>${esc(it.q)}</span><input class="ds-in" data-t="${i}" value="${esc(sv['t' + i] || '')}" autocomplete="off"><i class="mk" aria-hidden="true"></i></label>`).join('')}
      ${ex.free ? `<label class="dsb-eq wide"><span>${esc(ex.free.l)}</span><input class="ds-in" data-free="1" value="${esc(sv.free || '')}" autocomplete="off"></label>` : ''}</div>
      <div class="row"><button type="button" class="btn-primary dsb-check">بررسی ✓</button></div>`;
    let tries = 0;
    box.querySelectorAll('input').forEach((x) => (x.oninput = () => { const o = {}; box.querySelectorAll('[data-t]').forEach((y) => (o['t' + y.getAttribute('data-t')] = y.value)); const f = box.querySelector('[data-free]'); if (f) o.free = f.value; c.keep(o); }));
    box.querySelector('.dsb-check').onclick = () => {
      let good = 0;
      ex.items.forEach((it, i) => { const inp = box.querySelector('[data-t="' + i + '"]'), ok = it.a.some((a) => norm(a) === norm(inp.value)); inp.parentElement.classList.toggle('ok', ok); inp.parentElement.classList.toggle('no', !ok); if (ok) good++; c.report('typed' + i, it.q, inp.value, it.a[0], ok, tries + 1); });
      let freeOk = true;
      if (ex.free) { const v = box.querySelector('[data-free]').value.trim(); freeOk = wc(v) >= 2 && (!ex.free.end || norm(v).endsWith(norm(ex.free.end))) && (!ex.free.anyOf || ex.free.anyOf.some((a) => norm(v).includes(norm(a)))); box.querySelector('[data-free]').parentElement.classList.toggle('no', !freeOk); }
      tries++;
      if (good === ex.items.length && freeOk) { c.tone('win'); box.querySelectorAll('input').forEach((x) => (x.readOnly = true)); box.querySelector('.dsb-check').disabled = true; c.done(tries === 1 ? 1 : tries === 2 ? 0.7 : 0.45, false, 'همه درست است! 🌟'); }
      else { c.tone('err'); c.fb('err', (good < ex.items.length ? fa(ex.items.length - good) + ' پاسخ هنوز درست نیست (قرمز). ' : '') + (!freeOk ? 'نمونهٔ خودت را هم کامل بنویس. ' : '') + 'دوباره امتحان کن.'); }
    };
  }

  /* ───── ۷) واژه‌سازی با کاشی‌ها (پرس و جو، سپاس‌گزار…) ───── */
  function combine(ex, box, c) {
    const found = [], key = (arr) => arr.map(norm).join('|');
    const okKeys = ex.ok.map(key), need = ex.need || ex.ok.length;
    let bench = [], wrong = 0;
    const tilesHtml = ex.groups
      ? `<div class="dsb-groups">${ex.groups.map((g, gi) => `<div><b>گروه «${gi ? 'ب' : 'الف'}»</b><div class="dsb-tiles">${g.map((t) => `<button type="button" class="dsb-tile" data-g="${gi}" data-w="${esc(t)}">${esc(t)}</button>`).join('')}</div></div>`).join('')}</div>`
      : `<div class="dsb-tiles">${shuffle(ex.tiles).map((t) => `<button type="button" class="dsb-tile" data-w="${esc(t)}">${esc(t)}</button>`).join('')}</div>`;
    box.innerHTML = `${ex.sample ? `<p class="dsb-sample">نمونهٔ کتاب: <b>${esc(ex.sample)}</b></p>` : ''}${tilesHtml}
      <div class="dsb-bench" aria-live="polite"><span class="lab">میز واژه‌سازی:</span><span class="w" id="bench">…</span></div>
      <div class="row"><button type="button" class="btn-primary dsb-make">🔨 بساز</button><button type="button" class="dsb-clear">پاک کن</button><span class="spacer"></span><span class="dsb-count"></span></div>
      <div class="dsb-found"></div>`;
    const paint = () => {
      box.querySelector('#bench').textContent = bench.length ? bench.join(ex.groups ? '' : ' ') : '…';
      box.querySelector('.dsb-count').textContent = fa(found.length) + ' از ' + fa(need) + ' واژه';
      box.querySelector('.dsb-found').innerHTML = found.map((f) => `<span class="chip ok">${esc(f)}</span>`).join('');
    };
    box.querySelectorAll('.dsb-tile').forEach((b) => (b.onclick = () => {
      if (ex.groups) { const g = Number(b.getAttribute('data-g')); if (bench.length === 0 && g !== 0) { c.fb('info', 'اوّل یک واژه از گروه «الف» بردار.'); return; } if (bench.length >= 2) return; if (bench.length === 1 && g !== 1) { c.fb('info', 'حالا یک واژه از گروه «ب» بردار.'); return; } }
      if (bench.length >= 4) return;
      bench.push(b.getAttribute('data-w')); c.tone('tick'); paint();
    }));
    box.querySelector('.dsb-clear').onclick = () => { bench = []; paint(); };
    box.querySelector('.dsb-make').onclick = () => {
      if (bench.length < 2) { c.fb('info', 'دست‌کم دو کاشی را کنار هم بگذار.'); return; }
      const k = key(bench), word = ex.groups ? bench.join('') : bench.join(' ');
      const shown = ex.groups ? bench[0] + (/[اآدذرزژو]$/.test(bench[0]) ? '' : '\u200c') + bench[1] : bench.join(bench.length > 2 ? ' ' : '');
      if (okKeys.includes(k) && !found.includes(shown)) {
        found.push(shown); c.tone('win'); c.fb('ok', '«' + esc(shown) + '» ساخته شد! 🎉'); c.report('combine' + found.length, ex.title, word, 'واژهٔ درست', true);
        if (ex.groups) bench.forEach((w) => box.querySelectorAll('[data-w="' + CSS.escape(w) + '"]').forEach((t) => (t.disabled = true)));
        bench = []; paint();
        if (found.length >= need) { box.querySelectorAll('.dsb-tile,.dsb-make').forEach((x) => (x.disabled = true)); c.done(Math.max(0.4, 1 - wrong / (need * 2)), false, 'آفرین! همهٔ واژه‌ها را ساختی.'); }
      } else if (found.includes(shown)) { c.fb('info', 'این واژه را قبلاً ساخته‌ای.'); bench = []; paint(); }
      else { wrong++; c.tone('err'); c.fb('err', '«' + esc(word) + '» واژهٔ درستی نیست یا در این درس نیامده؛ ترکیب دیگری امتحان کن.'); c.report('combineX', ex.title, word, 'واژهٔ درست', false); bench = []; paint(); }
    };
    paint();
  }

  /* ───── ۸) انتخاب واژه‌هایی که با «دوست» ترکیب می‌شوند ───── */
  function pick(ex, box, c) {
    const sel = new Set(); let tries = 0; const sv = c.saved || {};
    box.innerHTML = `<div class="dsb-tiles">${ex.pool.map((w, i) => `<button type="button" class="dsb-tile" data-p="${i}" aria-pressed="false">${esc(w)}</button>`).join('')}</div>
      <p class="dsb-bench"><span class="lab">ترکیب‌ها:</span><span class="w" id="pk">…</span></p>
      <div class="row"><button type="button" class="btn-primary dsb-check">بررسی ✓</button></div><div class="dsb-after" hidden>
      <label class="dsb-field"><span>یکی از ترکیب‌ها را معنی کن: «… ${esc(ex.suffix)}: به کسی می‌گویند که …»</span><textarea rows="2" class="ds-ta" id="pkMean">${esc(sv.mean || '')}</textarea></label><div class="row"><button type="button" class="btn-gold" id="pkOk">نوشتم ✓</button></div></div>`;
    const paint = () => { box.querySelector('#pk').textContent = sel.size ? [...sel].map((i) => ex.pool[i] + ex.suffix).join('، ') : '…'; };
    box.querySelectorAll('[data-p]').forEach((b) => (b.onclick = () => { const i = Number(b.getAttribute('data-p')); sel.has(i) ? sel.delete(i) : sel.add(i); b.setAttribute('aria-pressed', String(sel.has(i))); c.tone('tick'); paint(); }));
    box.querySelector('.dsb-check').onclick = () => {
      const chosen = [...sel].map((i) => ex.pool[i]), okSet = new Set(ex.ok);
      const right = chosen.filter((w) => okSet.has(w)).length, wrongN = chosen.length - right; tries++;
      const ok = right === ex.ok.length && !wrongN;
      c.report('pick', ex.title, chosen.map((w) => w + ex.suffix).join('، '), ex.ok.map((w) => w + ex.suffix).join('، '), ok, tries);
      if (ok) { c.tone('win'); c.fb('ok', 'درست! ' + ex.ok.map((w) => '«' + w + ex.suffix + '»').join('، ')); box.querySelectorAll('[data-p],.dsb-check').forEach((x) => (x.disabled = true)); box.querySelector('.dsb-after').hidden = false; box.querySelector('#pkMean').focus(); }
      else { c.tone('err'); c.fb('err', (wrongN ? fa(wrongN) + ' واژه با «' + ex.suffix + '» ترکیب نمی‌شود. ' : '') + (right < ex.ok.length ? 'هنوز ' + fa(ex.ok.length - right) + ' واژهٔ دیگر مانده است. ' : '') + 'هر واژه را بلند بخوان: «… ' + ex.suffix + '» معنی دارد؟'); }
    };
    box.querySelector('#pkMean').oninput = (e) => c.keep({ mean: e.target.value });
    box.querySelector('#pkOk').onclick = () => { const v = box.querySelector('#pkMean').value; if (wc(v) < 5) { c.fb('info', 'معنی را در یک جملهٔ کامل بنویس.'); return; } c.report('pickMean', 'معنی یک ترکیب با «' + ex.suffix + '»', v, OPEN_NOTE, true); c.done(tries === 1 ? 1 : 0.6, false, 'آفرین!'); };
  }

  /* ───── ۹) جدول واژه‌های پنهان: از خانهٔ اوّل تا آخر واژه را بکش/بزن ───── */
  function wordsearch(ex, box, c) {
    const G = ex.grid.map((r) => [...r]), R = G.length, C = G[0].length; const found = []; let a = null, wrong = 0;
    const colors = ['#ffd54f', '#81d4fa', '#a5d6a7', '#f48fb1', '#ce93d8', '#ffab91'];
    box.innerHTML = `<p class="muted dsb-hint">روی <b>حرف اوّل</b> واژه و بعد روی <b>حرف آخرش</b> بزن (افقی، عمودی یا مورب).</p>
      <div class="dsb-ws" role="grid" aria-label="جدول حروف" style="--c:${C}">${G.map((r, i) => `<div role="row" class="dsb-wsr">${r.map((ch, j) => `<button type="button" role="gridcell" class="dsb-wsc" data-r="${i}" data-c="${j}" aria-label="ردیف ${fa(i + 1)} ستون ${fa(j + 1)}: ${ch}">${ch}</button>`).join('')}</div>`).join('')}</div>
      <div class="dsb-wslist">${ex.words.map((w, i) => `<span class="chip" data-wi="${i}">${'◻'.repeat(w.length)} <small>(${fa(w.length)} حرف)</small></span>`).join('')}</div>`;
    const cell = (i, j) => box.querySelector(`[data-r="${i}"][data-c="${j}"]`);
    box.querySelectorAll('.dsb-wsc').forEach((b) => (b.onclick = () => {
      const i = Number(b.getAttribute('data-r')), j = Number(b.getAttribute('data-c'));
      if (!a) { a = [i, j]; b.classList.add('start'); c.tone('tick'); return; }
      const [i0, j0] = a; cell(i0, j0).classList.remove('start'); a = null;
      const di = Math.sign(i - i0), dj = Math.sign(j - j0), len = Math.max(Math.abs(i - i0), Math.abs(j - j0)) + 1;
      if (!(i === i0 || j === j0 || Math.abs(i - i0) === Math.abs(j - j0)) || len < 2) { c.fb('info', 'واژه باید در یک خطِ راست باشد.'); return; }
      const cells = Array.from({ length: len }, (_, k) => [i0 + di * k, j0 + dj * k]);
      const s = cells.map(([x, y]) => G[x][y]).join(''), rs = [...s].reverse().join('');
      const wi = ex.words.findIndex((w) => (w === s || w === rs) && !found.includes(w));
      if (wi > -1) {
        const w = ex.words[wi]; found.push(w); const col = colors[found.length % colors.length];
        cells.forEach(([x, y]) => { const e = cell(x, y); e.classList.add('hit'); e.style.setProperty('--hit', col); });
        const chip = box.querySelector(`[data-wi="${wi}"]`); chip.textContent = w; chip.classList.add('ok'); chip.style.background = col;
        c.tone('win'); c.fb('ok', '«' + w + '» پیدا شد! (' + fa(found.length) + ' از ' + fa(ex.words.length) + ')'); c.report('ws' + wi, 'واژهٔ پنهان', w, w, true);
        if (found.length === ex.words.length) c.done(Math.max(0.4, 1 - wrong / 12), false, 'هر شش واژه را پیدا کردی! حالا آنها را در دفترت هم بنویس.');
      } else { wrong++; c.tone('err'); c.fb('err', '«' + s + '» یکی از واژه‌های فصل نیست. دوباره بگرد!'); }
    }));
  }

  /* ───── ۱۰) حروف درهم: با کاشی‌های حرف، واژه بساز ───── */
  function scramble(ex, box, c) {
    let i = 0, tries = 0, first = 0; let picked = [];
    const draw = () => {
      const it = ex.items[i], order = shuffle(it.letters.map((_, k) => k)); picked = [];
      box.innerHTML = `<p class="dsb-prog">ردیف ${fa(i + 1)} از ${fa(ex.items.length)}</p><div class="dsb-letters">${order.map((k) => `<button type="button" class="dsb-let" data-k="${k}">${it.letters[k]}</button>`).join('')}</div>
        <div class="dsb-bench"><span class="lab">واژه:</span><span class="w big" id="sc">…</span></div><div class="row"><button type="button" class="dsb-clear">پاک کن</button></div>`;
      const paint = () => (box.querySelector('#sc').textContent = picked.length ? picked.map((k) => it.letters[k]).join('') : '…');
      box.querySelectorAll('.dsb-let').forEach((b) => (b.onclick = () => {
        picked.push(Number(b.getAttribute('data-k'))); b.disabled = true; c.tone('tick'); paint();
        if (picked.length === it.letters.length) {
          const w = picked.map((k) => it.letters[k]).join(''), ok = norm(w) === norm(it.a);
          c.report('scr' + i, 'حروف: ' + it.letters.join(' '), w, it.show || it.a, ok, tries + 1);
          if (ok) { if (!tries) first++; box.querySelector('#sc').textContent = it.show || it.a; box.querySelector('#sc').classList.add('ok'); c.tone('win'); c.fb('ok', '«' + (it.show || it.a) + '» درست است!'); setTimeout(() => { i++; tries = 0; if (i < ex.items.length) draw(); else { box.innerHTML = '<p class="ds-done">🌟 هر سه واژه ساخته شد!</p>'; c.done(first / ex.items.length, false, ''); } }, 1000); }
          else { tries++; c.tone('err'); c.fb('err', '«' + w + '» واژهٔ درستی نیست. دوباره بچین.' + (tries > 1 ? ' راهنما: با «' + it.a[0] + '» شروع می‌شود.' : '')); setTimeout(draw, 900); }
        }
      }));
      box.querySelector('.dsb-clear').onclick = draw;
    };
    draw();
  }

  /* ───── ۱۱) بازگردانی بیت به زبان ساده: بخش‌ها را جابه‌جا کن ───── */
  function wordorder(ex, box, c) {
    let i = 0, tries = 0, first = 0;
    const draw = () => {
      const it = ex.items[i]; let picked = [];
      const chunks = it.chunks, order = shuffle(chunks.map((_, k) => k));
      box.innerHTML = `<p class="dsb-prog">بیت ${fa(i + 1)} از ${fa(ex.items.length)}</p><blockquote class="ds-quote dsb-poem">${esc(it.poem).replace(' / ', '<br>')}</blockquote>
        <div class="dsb-tiles">${order.map((k) => `<button type="button" class="dsb-tile" data-k="${k}">${esc(chunks[k])}</button>`).join('')}</div>
        <div class="dsb-bench"><span class="lab">زبان ساده:</span><span class="w" id="wo">…</span></div><div class="row"><button type="button" class="dsb-clear">از نو</button></div>`;
      const paint = () => (box.querySelector('#wo').textContent = picked.length ? picked.map((k) => chunks[k]).join(' ') : '…');
      box.querySelectorAll('[data-k]').forEach((b) => (b.onclick = () => {
        picked.push(Number(b.getAttribute('data-k'))); b.disabled = true; c.tone('tick'); paint();
        if (picked.length === chunks.length) {
          const ok = it.ok.some((seq) => seq.every((v, k) => v === picked[k]));
          const ans = picked.map((k) => chunks[k]).join(' ');
          c.report('wo' + i, it.poem, ans, it.ok[0].map((k) => chunks[k]).join(' '), ok, tries + 1);
          if (ok) { if (!tries) first++; box.querySelector('#wo').classList.add('ok'); c.tone('win'); c.fb('ok', 'آفرین! جملهٔ ساده: «' + esc(ans) + '»'); setTimeout(() => { i++; tries = 0; if (i < ex.items.length) draw(); else { box.innerHTML = '<p class="ds-done">🌟 بیت‌ها به زبان ساده برگشتند!</p>'; c.done(first / ex.items.length, false, ''); } }, 1500); }
          else { tries++; c.tone('err'); c.fb('err', 'در زبان ساده، فعل (مثل «می‌رسد»، «گفت»، «نمی‌برم») معمولاً آخر جمله می‌آید و کننده (نهاد) اوّل. دوباره بچین.'); setTimeout(draw, 1300); }
        }
      }));
      box.querySelector('.dsb-clear').onclick = draw;
    };
    draw();
  }

  /* ───── ۱۲) جدول واژه‌ها (هنر و سرگرمی فصل سوم): روی خانهٔ درست بزن ───── */
  function gridq(ex, box, c) {
    let i = 0, wrong = 0; const got = [];
    box.innerHTML = `<div class="dsb-gq" role="grid" aria-label="جدول واژه‌ها" tabindex="0">${ex.grid.map((r, ri) => `<div role="row">${r.map((w, ci) => `<button type="button" role="gridcell" class="dsb-gqc ${ri % 2 ? 'alt' : ''}" data-w="${esc(w)}">${esc(w)}</button>`).join('')}</div>`).join('')}</div>
      <div class="dsb-gqq" aria-live="polite"></div><div class="dsb-gqgot"></div>`;
    const ask = () => {
      const q = ex.qs[i];
      box.querySelector('.dsb-gqq').innerHTML = q ? `<p class="dsb-q">${esc(q.q)}</p>` : '';
      box.querySelector('.dsb-gqgot').innerHTML = got.length ? `<p class="dsb-bench"><span class="lab">واژه‌های به‌دست‌آمده:</span><span class="w">${got.map(esc).join(' ')}</span></p>` : '';
    };
    box.querySelectorAll('.dsb-gqc').forEach((b) => (b.onclick = () => {
      const q = ex.qs[i]; if (!q) return;
      const w = b.getAttribute('data-w'), ok = w === q.a;
      c.report('gq' + i, q.q, w, q.a, ok);
      if (ok) { got.push(w); b.classList.add('hit'); c.tone('tick'); c.fb('ok', 'درست: «' + esc(w) + '»'); i++; ask(); if (i === ex.qs.length) finish(); }
      else { wrong++; c.tone('err'); b.classList.add('shake'); setTimeout(() => b.classList.remove('shake'), 450); c.fb('err', 'این خانه نیست. یادت باشد: «راست» و «چپ» در جدول فارسی، و «بالا/زیر» یعنی خانهٔ هم‌ستون.'); }
    }));
    const finish = () => {
      box.querySelector('.dsb-gqq').innerHTML = `<p class="dsb-q">${esc(ex.final)}</p><p class="dsb-sentence">${got.map(esc).join(' ')}</p>
        <label class="dsb-field"><span>جمله را با «.» و ترتیب درست بنویس:</span><textarea class="ds-ta" rows="2" id="gqS"></textarea></label><div class="row"><button type="button" class="btn-gold" id="gqOk">نوشتم ✓</button></div>`;
      box.querySelector('#gqOk').onclick = () => {
        const v = box.querySelector('#gqS').value, hit = got.filter((w) => norm(v).includes(norm(w))).length;
        if (hit < got.length - 1) { c.fb('info', 'همهٔ واژه‌های به‌دست‌آمده را به همین ترتیب در جمله بیاور.'); return; }
        c.report('gqS', ex.final, v, got.join(' '), true); c.done(Math.max(0.4, 1 - wrong / ex.qs.length), false, 'آفرین! رمز جدول را گشودی.');
      };
    };
    ask();
  }

  /* ───── ۱۳) نشانه‌گذاری: نشانه را بردار و در جای خالی بگذار ───── */
  function punct(ex, box, c) {
    let mark = null, tries = 0; const slots = [];
    const parts = ex.parts.map((p) => (typeof p === 'string' ? esc(p) : `<button type="button" class="dsb-slot" data-s="${slots.push(p) - 1}" aria-label="جای نشانهٔ ${fa(slots.length)}">␣</button>`)).join('');
    box.innerHTML = `<p class="muted dsb-hint">یک نشانه را از جعبه بردار و روی جای خالی بزن. برای پاک کردن، دوباره روی همان جا بزن.</p>
      <div class="dsb-marks" role="group" aria-label="جعبهٔ نشانه‌ها">${ex.marks.map((m) => `<button type="button" class="dsb-mk" data-m="${esc(m)}" aria-pressed="false">${esc(m)}</button>`).join('')}</div>
      <div class="dsb-ptext">${parts}</div><div class="row"><button type="button" class="btn-primary dsb-check">بررسی ✓</button><span class="spacer"></span><span class="dsb-count">${fa(slots.length)} جای خالی</span></div>`;
    box.querySelectorAll('.dsb-mk').forEach((b) => (b.onclick = () => { box.querySelectorAll('.dsb-mk').forEach((x) => x.setAttribute('aria-pressed', 'false')); b.setAttribute('aria-pressed', 'true'); mark = b.getAttribute('data-m'); c.tone('tick'); }));
    box.querySelectorAll('.dsb-slot').forEach((b) => (b.onclick = () => {
      if (b.dataset.v && (!mark || b.dataset.v === mark)) { b.dataset.v = ''; b.textContent = '␣'; b.classList.remove('on', 'ok', 'no'); return; }
      if (!mark) { c.fb('info', 'اوّل یک نشانه از جعبه بردار.'); return; }
      b.dataset.v = mark; b.textContent = mark; b.classList.add('on'); b.classList.remove('ok', 'no'); c.tone('tick');
    }));
    box.querySelector('.dsb-check').onclick = () => {
      const bs = [...box.querySelectorAll('.dsb-slot')];
      if (bs.some((b) => !b.dataset.v)) { c.fb('info', 'همهٔ جاهای خالی را پر کن (' + fa(bs.filter((b) => !b.dataset.v).length) + ' جای خالی مانده).'); return; }
      let good = 0; bs.forEach((b, k) => { const ok = slots[k].a.includes(b.dataset.v); b.classList.toggle('ok', ok); b.classList.toggle('no', !ok); if (ok) good++; });
      tries++; c.report('punct', ex.title, bs.map((b) => b.dataset.v).join(' '), slots.map((s) => s.a[0]).join(' '), good === bs.length, tries);
      if (good === bs.length) { c.tone('win'); bs.forEach((b) => (b.disabled = true)); box.querySelector('.dsb-check').disabled = true; c.done(tries === 1 ? 1 : tries === 2 ? 0.75 : 0.5, false, 'همهٔ نشانه‌ها درست است! حالا متن را با لحن درست بلند بخوان. 🌟'); }
      else { c.tone('err'); c.fb('err', fa(good) + ' از ' + fa(bs.length) + ' درست است. نشانه‌های قرمز را عوض کن. یادت باشد: پیش از نقل قول «:» و دور آن «» ، پایان پرسش «؟» و برای شگفتی «!».'); }
    };
  }

  /* ───── ۱۴) نمودار جمله: با دو برش، جمله را به سه خانه تقسیم کن ───── */
  function diagram(ex, box, c) {
    let i = 0, tries = 0, first = 0;
    const draw = () => {
      const it = ex.items[i], toks = it.s.replace(/\.$/, '').split(' '), cuts = new Set();
      const target = []; let acc = 0; it.parts.slice(0, -1).forEach((p) => { acc += p.split(' ').length; target.push(acc); });
      box.innerHTML = `<div class="dsb-diag-sample" aria-label="نمونهٔ کتاب"><span>عبدالله</span><span>چند سوره از قرآن را</span><span>آموخته است</span></div>
        <p class="dsb-prog">جملهٔ ${fa(i + 1)} از ${fa(ex.items.length)} — با زدن روی فاصله‌ها، جمله را به <b>سه</b> بخش (کننده | بقیهٔ جمله | فعل) ببُر.</p>
        <div class="dsb-cut">${toks.map((t, k) => `<span class="tk">${esc(t)}</span>${k < toks.length - 1 ? `<button type="button" class="gap" data-g="${k + 1}" aria-label="برش بعد از ${esc(t)}" aria-pressed="false">✂</button>` : ''}`).join('')}</div>
        <div class="dsb-diag" id="dg"></div><div class="row"><button type="button" class="btn-primary dsb-check">بررسی ✓</button></div>`;
      const paint = () => {
        const cs = [...cuts].sort((a, b) => a - b), seg = []; let s = 0; cs.concat(toks.length).forEach((e) => { seg.push(toks.slice(s, e).join(' ')); s = e; });
        box.querySelector('#dg').innerHTML = seg.map((x) => `<span>${esc(x)}</span>`).join('');
      };
      box.querySelectorAll('.gap').forEach((g) => (g.onclick = () => { const k = Number(g.getAttribute('data-g')); cuts.has(k) ? cuts.delete(k) : cuts.add(k); g.setAttribute('aria-pressed', String(cuts.has(k))); c.tone('tick'); paint(); }));
      box.querySelector('.dsb-check').onclick = () => {
        if (cuts.size !== 2) { c.fb('info', 'دقیقاً دو برش لازم است تا سه خانه بسازی.'); return; }
        const cs = [...cuts].sort((a, b) => a - b), ok = cs[0] === target[0] && cs[1] === target[1];
        c.report('dg' + i, it.s, box.querySelector('#dg').textContent, it.parts.join(' | '), ok, tries + 1);
        if (ok) { if (!tries) first++; c.tone('win'); c.fb('ok', 'نمودار درست است: ' + it.parts.map((p) => '[' + p + ']').join(' ')); setTimeout(() => { i++; tries = 0; if (i < ex.items.length) draw(); else { box.innerHTML = '<p class="ds-done">🌟 نمودارها کامل شد!</p>'; c.done(first / ex.items.length, false, ''); } }, 1500); }
        else { tries++; c.tone('err'); c.fb('err', 'خانهٔ اوّل «چه کسی؟» است، خانهٔ آخر فقط فعل (مثل «داشت»، «آموخته است»). وسط بقیهٔ جمله است.'); }
      };
      paint();
    };
    draw();
  }

  /* ───── ۱۵) ساختن واژه با حروف درهم (ارزش املایی) ───── */
  function wordmaker(ex, box, c) {
    const sv = c.saved || {}; const made = sv.made || []; let picked = [];
    box.innerHTML = `<div class="dsb-letters">${ex.letters.map((l, k) => `<button type="button" class="dsb-let" data-k="${k}">${l}</button>`).join('')}</div>
      <div class="dsb-bench"><span class="lab">واژه:</span><span class="w big" id="wm">…</span></div>
      <div class="row"><button type="button" class="btn-primary" id="wmAdd">➕ افزودن</button><button type="button" class="dsb-clear">پاک کن</button><span class="spacer"></span><span class="dsb-count"></span></div>
      <div class="dsb-found"></div><p class="muted dsb-hint">هر حرف در یک واژه یک بار به کار می‌رود. واژه‌ای ارزش املایی دارد که حرفی مثل «${ex.mustHave.join('، ')}» داشته باشد.</p>`;
    const paint = () => {
      box.querySelector('#wm').textContent = picked.length ? picked.map((k) => ex.letters[k]).join('') : '…';
      box.querySelectorAll('.dsb-let').forEach((b) => (b.disabled = picked.includes(Number(b.getAttribute('data-k')))));
      box.querySelector('.dsb-count').textContent = fa(made.length) + ' از ' + fa(ex.need) + ' واژه';
      box.querySelector('.dsb-found').innerHTML = made.map((w) => `<span class="chip ok">${esc(w)}</span>`).join('');
    };
    box.querySelectorAll('.dsb-let').forEach((b) => (b.onclick = () => { picked.push(Number(b.getAttribute('data-k'))); c.tone('tick'); paint(); }));
    box.querySelector('.dsb-clear').onclick = () => { picked = []; paint(); };
    box.querySelector('#wmAdd').onclick = () => {
      const w = picked.map((k) => ex.letters[k]).join('');
      if (w.length < 3) { c.fb('info', 'واژه دست‌کم سه حرف داشته باشد.'); return; }
      if (!ex.mustHave.some((l) => w.includes(l))) { c.fb('info', '«' + w + '» حرفی با ارزش املایی (' + ex.mustHave.join('، ') + ') ندارد.'); return; }
      if (made.includes(w)) { c.fb('info', 'این واژه را قبلاً ساخته‌ای.'); return; }
      made.push(w); picked = []; c.keep({ made }); c.tone('win'); c.fb('ok', '«' + w + '» افزوده شد. (درستیِ واژه را معلّم می‌بیند.)'); paint();
      if (made.length >= ex.need) { c.report('wm', ex.title, made.join('، '), OPEN_NOTE, true); c.done(1, true, 'آفرین! ' + fa(made.length) + ' واژه ساختی. آنها را در دفترت هم بنویس.'); }
    };
    paint();
  }

  /* ───── ۱۶) رونویسی روی سرمشق (خوش‌نویسی) — با انگشت یا قلم روی خط نستعلیق کم‌رنگ ───── */
  function trace(ex, box, c) {
    let line = 0; const inkOf = [];
    const draw = () => {
      box.innerHTML = `<p class="dsb-prog">سطر ${fa(line + 1)} از ${fa(ex.lines.length)}${ex.poet ? ' — ' + esc(ex.poet) : ''}</p>
        <div class="dsb-trace"><span class="dsb-model" aria-hidden="true">${esc(ex.lines[line])}</span><canvas aria-label="صفحهٔ رونویسی: با انگشت یا موشواره روی خط کم‌رنگ بنویس" role="img"></canvas></div>
        <p class="dsb-line-text">${esc(ex.lines[line])}</p>
        <div class="row"><button type="button" class="dsb-clear">🧽 پاک کن</button><span class="spacer"></span><span class="dsb-ink" aria-live="polite"></span><button type="button" class="btn-gold" id="trOk">${line < ex.lines.length - 1 ? 'سطر بعد ←' : 'تمام شد ✓'}</button></div>`;
      const cv = box.querySelector('canvas'), wrap = box.querySelector('.dsb-trace');
      const dpr = Math.min(2, window.devicePixelRatio || 1); const W = wrap.clientWidth || 600, H = wrap.clientHeight || 160;
      cv.width = W * dpr; cv.height = H * dpr; const g = cv.getContext('2d'); g.scale(dpr, dpr);
      g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = '#2a1650'; g.lineWidth = 5;
      let down = false, last = null, ink = 0;
      const pt = (e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
      cv.onpointerdown = (e) => { down = true; last = pt(e); cv.setPointerCapture && cv.setPointerCapture(e.pointerId); e.preventDefault(); };
      cv.onpointermove = (e) => { if (!down) return; const p = pt(e); g.beginPath(); g.moveTo(last[0], last[1]); g.lineTo(p[0], p[1]); g.stroke(); ink += Math.hypot(p[0] - last[0], p[1] - last[1]); last = p; box.querySelector('.dsb-ink').textContent = '🖋️ ' + fa(Math.min(100, Math.round((ink / (W * 1.6)) * 100))) + '٪'; };
      cv.onpointerup = cv.onpointercancel = () => { down = false; };
      box.querySelector('.dsb-clear').onclick = () => { g.clearRect(0, 0, W, H); ink = 0; box.querySelector('.dsb-ink').textContent = ''; };
      box.querySelector('#trOk').onclick = () => {
        if (ink < W * 0.9) { c.fb('info', 'هنوز کامل رونویسی نکرده‌ای؛ آرام و با دقّت روی همهٔ حروف این سطر بنویس.'); return; }
        inkOf.push(Math.round(ink)); c.tone('tick'); line++;
        if (line < ex.lines.length) { c.fb('ok', 'زیبا شد! سطر بعد.'); draw(); }
        else { box.innerHTML = `<div class="dsb-done-lines">${ex.lines.map((l) => `<p>${esc(l)}</p>`).join('')}</div>`; c.report('trace', ex.title, 'رونویسی ' + fa(ex.lines.length) + ' سطر', OPEN_NOTE, true); c.done(1, true, 'سرمشق کامل شد! حالا در دفتر خوش‌نویسی‌ات هم با مداد بنویس. ✍️'); }
      };
    };
    draw();
  }

  /* ───── ۱۷) جدول کم‌رنگ‌شونده (درس ۴: فضیلت، اسباب…): هر ردیف حرف‌های کمتری دیده می‌شود ───── */
  function fade(ex, box, c) {
    let row = 0, wrong = 0;
    const draw = () => {
      box.innerHTML = `<p class="dsb-prog">ردیف ${fa(row + 1)} از ${fa(ex.rows)} — هر واژه را <b>کامل</b> بنویس.</p>
        <div class="dsb-fade">${ex.words.map((w, k) => { const show = Math.max(0, w.length - row - 1); return `<label class="dsb-fcell"><span class="head">${esc(w)}</span><span class="hint">${esc(w.slice(0, show))}${'ـ'.repeat(Math.min(3, w.length - show))}</span><input class="ds-in" data-k="${k}" autocomplete="off" aria-label="${esc('واژهٔ ' + fa(k + 1) + ' را کامل بنویس')}"></label>`; }).join('')}</div>
        <div class="row"><button type="button" class="btn-primary dsb-check">بررسی ✓</button></div>`;
      if (row >= 2) box.querySelectorAll('.head').forEach((h) => h.classList.add('hide'));
      box.querySelector('.dsb-check').onclick = () => {
        let good = 0; box.querySelectorAll('[data-k]').forEach((inp) => { const w = ex.words[Number(inp.getAttribute('data-k'))], ok = norm(inp.value) === norm(w); inp.parentElement.classList.toggle('ok', ok); inp.parentElement.classList.toggle('no', !ok); if (ok) good++; });
        c.report('fade' + row, 'ردیف ' + (row + 1) + ' جدول املایی', [...box.querySelectorAll('[data-k]')].map((x) => x.value).join('، '), ex.words.join('، '), good === ex.words.length);
        if (good === ex.words.length) { c.tone('win'); row++; if (row < ex.rows) { c.fb('ok', 'آفرین! ردیف بعد حرف‌های کمتری دارد.'); setTimeout(draw, 700); } else { box.innerHTML = '<p class="ds-done">🌟 حالا این پنج واژه را از حفظ می‌نویسی!</p>'; c.done(Math.max(0.4, 1 - wrong / 10), false, ''); } }
        else { wrong++; c.tone('err'); c.fb('err', fa(ex.words.length - good) + ' واژه نادرست است (قرمز). به حرف‌های «ض، ظ، غ، ص، س، ث، ت، ط» دقّت کن.'); }
      };
    };
    draw();
  }

  /* ───── ۱۸) واژه‌های املایی را جدا جدا بنویس (تراشه) ───── */
  function chips(ex, box, c) {
    const sv = c.saved || {}; const list = sv.list || [];
    box.innerHTML = `<div class="row"><input class="ds-in" id="chIn" placeholder="یک واژه بنویس و Enter بزن" autocomplete="off" aria-label="واژه"><button type="button" class="btn-primary" id="chAdd">➕</button><span class="spacer"></span><span class="dsb-count"></span></div><div class="dsb-found"></div>`;
    const paint = () => { box.querySelector('.dsb-count').textContent = fa(list.length) + ' از ' + fa(ex.need); box.querySelector('.dsb-found').innerHTML = list.map((w, i) => `<button type="button" class="chip ok" data-x="${i}" aria-label="حذف ${esc(w)}">${esc(w)} ✕</button>`).join(''); box.querySelectorAll('[data-x]').forEach((b) => (b.onclick = () => { list.splice(Number(b.getAttribute('data-x')), 1); c.keep({ list }); paint(); })); };
    const add = () => { const inp = box.querySelector('#chIn'), v = inp.value.trim(); if (!v) return; if (list.includes(v)) { c.fb('info', 'تکراری است.'); return; } list.push(v); inp.value = ''; c.keep({ list }); c.tone('tick'); paint(); if (list.length >= ex.need) { c.report('chips', ex.title, list.join('، '), OPEN_NOTE, true); c.done(1, true, 'ده واژه نوشتی! حالا از کسی بخواه آنها را برایت املا بگوید.'); } };
    box.querySelector('#chAdd').onclick = add; box.querySelector('#chIn').onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); add(); } };
    paint();
  }

  /* ───── ۱۹) رونویسی بند و خط کشیدن زیر واژه‌های املایی ───── */
  function underline(ex, box, c) {
    const sv = c.saved || {};
    box.innerHTML = `<label class="dsb-field"><span>۱) دو بند آخر درس را از کتاب فارسی خوش‌خط این‌جا بنویس:</span><textarea class="ds-ta" rows="6" id="ulT">${esc(sv.t || '')}</textarea></label>
      <div class="row"><button type="button" class="btn-primary" id="ulGo">۲) حالا زیر واژه‌ها خط بکش ←</button></div><div class="dsb-ul" id="ulW" hidden></div><div class="row" id="ulRow" hidden><span class="dsb-count"></span><span class="spacer"></span><button type="button" class="btn-gold" id="ulOk">تمام ✓</button></div>`;
    box.querySelector('#ulT').oninput = (e) => c.keep({ t: e.target.value });
    box.querySelector('#ulGo').onclick = () => {
      const t = box.querySelector('#ulT').value; if (wc(t) < 25) { c.fb('info', 'دو بند کامل بنویس (دست‌کم ۲۵ واژه).'); return; }
      const ws = t.split(/\s+/).filter(Boolean); const marked = new Set();
      const el = box.querySelector('#ulW'); el.hidden = false; box.querySelector('#ulRow').hidden = false;
      el.innerHTML = ws.map((w, i) => `<button type="button" class="dsb-uw" data-u="${i}" aria-pressed="false">${esc(w)}</button>`).join(' ');
      const cnt = () => (box.querySelector('#ulRow .dsb-count').textContent = fa(marked.size) + ' واژه خط خورد (دست‌کم ' + fa(ex.need) + ')');
      el.querySelectorAll('[data-u]').forEach((b) => (b.onclick = () => { const i = Number(b.getAttribute('data-u')); marked.has(i) ? marked.delete(i) : marked.add(i); b.setAttribute('aria-pressed', String(marked.has(i))); c.tone('tick'); cnt(); }));
      cnt();
      box.querySelector('#ulOk').onclick = () => { if (marked.size < ex.need) { c.fb('info', 'زیر دست‌کم ' + fa(ex.need) + ' واژهٔ مهم املایی خط بکش.'); return; } c.report('ul', ex.title, [...marked].map((i) => ws[i]).join('، '), OPEN_NOTE, true); c.done(1, true, 'آفرین! این واژه‌ها را چند بار در دفترت تمرین کن.'); };
    };
  }

  /* ───── ۲۰) کارگاه پاسخ باز (فرم، پرسش، جمله با واژه، تار عنکبوت حرف‌ها، جدول گر/گار، نمودار، ستاره…) ───── */
  function fieldsOf(ex) {
    const F = [];
    const t = ex.type;
    if (t === 'questions') ex.qs.forEach((q, i) => F.push({ id: 'q' + i, l: q, area: true, rows: ex.big ? 6 : 3, min: ex.big ? 25 : 4 }));
    else if (t === 'form') ex.fields.forEach((f, i) => F.push({ id: 'f' + i, l: f, area: /رویداد/.test(f) || /نظر/.test(f), min: /رویداد/.test(f) ? 15 : 1 }));
    else if (t === 'contains') ex.fields.forEach((f, i) => F.push({ id: 'c' + i, l: f.l, area: true, rows: f.big ? 6 : 2, min: f.big ? 30 : f.min ? f.min : 4, must: f.must, any: f.any, minItems: f.min && !f.must ? f.min : 0 }));
    else if (t === 'pairs') for (let i = 0; i < ex.rows; i++) { F.push({ id: 'w' + i, l: 'جفت متضاد ' + fa(i + 1) + ' (مثلاً: واژه ـ واژه)', min: 2, pair: true }); F.push({ id: 's' + i, l: 'جمله‌ای که هر دو واژه را داشته باشد', area: true, rows: 2, min: 5, useOf: 'w' + i }); }
    else if (t === 'linker') { F.push({ id: 'lk', l: 'نشانهٔ ربطی که پیدا کردم', choose: ex.opts }); F.push({ id: 'a', l: 'جملهٔ اوّل', area: true, rows: 2, min: 3 }); F.push({ id: 'b', l: 'جملهٔ دوم', area: true, rows: 2, min: 3 }); }
    else if (t === 'expand') ex.rows.forEach((r, i) => { if (r.long) F.push({ id: 'e' + i, l: 'جملهٔ گسترش‌یافته: «' + r.long + '» ← جملهٔ کوتاه:', min: 2, maxW: r.long.split(' ').length - 2 }); else F.push({ id: 'e' + i, l: 'جملهٔ کوتاه: «' + r.short + '» ← جملهٔ گسترش‌یافته:', area: true, rows: 2, min: r.short.split(' ').length + 3 }); });
    else if (t === 'star') ex.words.forEach((w, i) => F.push({ id: 's' + i, l: 'پرسش برای «' + w + '»', min: 3, q: true }));
    else if (t === 'suffix') { ex.suffixes.forEach((s, i) => F.push({ id: 'x' + i, l: '… + ' + s + ' =', min: 1, suffix: s })); F.push({ id: 'sent', l: 'یک جمله با یکی از واژه‌های تازه', area: true, rows: 2, min: 4 }); }
    else if (t === 'spider') {
      if (ex.letters) ex.letters.forEach((l) => { for (let k = 0; k < ex.per; k++) F.push({ id: l + k, l: 'واژه با «' + l + '» (' + fa(k + 1) + ')', min: 1, has: [l], small: true, group: l, pre: ex.sample && ex.sample[l] ? ex.sample[l][k] : '' }); });
      else ex.groups.forEach((g) => { for (let k = 0; k < g.n; k++) F.push({ id: g.l + k, l: g.l + ' — واژهٔ ' + fa(k + 1), min: 1, has: g.any, small: true, group: g.l }); });
    }
    else if (t === 'cloze') ex.items.forEach((it, i) => F.push({ id: 'z' + i, cloze: it, min: 1 }));
    return F;
  }
  function checkField(f, v, all) {
    const n = wc(v), nv = norm(v);
    if (n < (f.min || 1)) return f.min > 1 ? 'کامل‌تر بنویس (دست‌کم ' + fa(f.min) + ' واژه).' : 'خالی است.';
    if (f.maxW && n > f.maxW) return 'جملهٔ کوتاه فقط بخش‌های اصلی را دارد؛ توضیح‌ها را حذف کن.';
    if (f.must) { const miss = f.must.filter((m) => !nv.includes(norm(m))); if (f.any ? miss.length === f.must.length : miss.length) return 'واژهٔ «' + (f.any ? f.must[0] : miss[0]) + '» در آن نیامده است.'; }
    if (f.has && !f.has.some((h) => v.includes(h))) return 'این واژه حرف «' + f.has.join(' / ') + '» ندارد.';
    if (f.suffix && !nv.endsWith(norm(f.suffix))) return 'واژه باید با «' + f.suffix + '» تمام شود.';
    if (f.q && !/[؟?]\s*$/.test(v.trim())) return 'پرسش با «؟» تمام می‌شود.';
    if (f.pair && v.split(/[ـ\-–،,/]| و /).filter((x) => x.trim()).length < 2) return 'دو واژه بنویس و بینشان «ـ» بگذار.';
    if (f.useOf) { const ws = (all[f.useOf] || '').split(/[ـ\-–،,/]| و /).map((x) => norm(x)).filter(Boolean); if (ws.length >= 2 && !ws.every((w) => nv.includes(w))) return 'هر دو واژهٔ متضاد را در جمله بیاور.'; }
    return '';
  }
  function open(ex, box, c) {
    const F = fieldsOf(ex), sv = Object.assign({}, c.saved || {});
    const input = (f) => {
      const val = esc(sv[f.id] || '');
      if (f.choose) return `<div class="ds-chips" role="radiogroup" aria-label="${esc(f.l)}">${f.choose.map((o) => `<button type="button" role="radio" data-ch="${esc(o)}" aria-checked="${sv[f.id] === o}">${esc(o)}</button>`).join('')}</div>`;
      return f.area ? `<textarea class="ds-ta" rows="${f.rows || 3}" data-f="${f.id}">${val}</textarea>` : `<input class="ds-in" data-f="${f.id}" value="${val}" autocomplete="off"${f.pre ? ` placeholder="${esc(f.pre)}"` : ''}>`;
    };
    let body;
    if (ex.type === 'spider') {
      const groups = [...new Set(F.map((f) => f.group))];
      body = `<div class="dsb-spider">${ex.word ? `<div class="dsb-spider-c">${esc(ex.word)}</div>` : ''}${groups.map((g) => `<fieldset class="dsb-leg"><legend>${esc(g)}</legend>${F.filter((f) => f.group === g).map((f) => `<label class="dsb-field sm"><span class="sr">${esc(f.l)}</span>${input(f)}<i class="mk" data-mk="${f.id}"></i></label>`).join('')}</fieldset>`).join('')}</div>`;
    } else if (ex.type === 'cloze') {
      body = `<div class="dsb-cloze">${F.map((f) => `<p>${esc(f.cloze).replace('___', `<input class="ds-in dsb-zin" data-f="${f.id}" value="${esc(sv[f.id] || '')}" aria-label="جای خالی ${fa(F.indexOf(f) + 1)}" autocomplete="off">`)}<i class="mk" data-mk="${f.id}"></i></p>`).join('')}</div>`;
    } else if (ex.type === 'star') {
      body = `<div class="dsb-star"><svg viewBox="0 0 200 200" aria-hidden="true"><g transform="translate(100 100)">${ex.words.map((_, i) => `<polygon points="0,-92 14,-20 -14,-20" transform="rotate(${i * 45})" fill="${['#ffd54f', '#81d4fa', '#a5d6a7', '#f48fb1'][i % 4]}" stroke="#5b3a8c" stroke-width="1.5"/>`).join('')}<circle r="26" fill="#5b3a8c"/><text y="8" text-anchor="middle" fill="#fff" font-size="22" font-weight="900" font-family="Vazirmatn">${esc(ex.center)}</text></g></svg>
        <div class="dsb-star-words">${ex.words.map((w) => `<span class="chip">${esc(w)}</span>`).join('')}</div></div>` + F.map((f) => `<label class="dsb-field"><span>${esc(f.l)}</span>${input(f)}<i class="mk" data-mk="${f.id}"></i></label>`).join('');
    } else body = F.map((f) => `<label class="dsb-field"><span>${esc(f.l)}${f.suffix ? '' : ''}</span>${input(f)}${f.suffix ? `<b class="dsb-live" data-live="${f.id}"></b>` : ''}<i class="mk" data-mk="${f.id}"></i></label>`).join('');
    box.innerHTML = textBlock(ex) + (ex.sample && typeof ex.sample === 'string' ? `<p class="dsb-sample">نمونهٔ کتاب: <b>${esc(ex.sample)}</b></p>` : '') + body +
      `<div class="row" style="margin-top:10px"><span class="muted dsb-hint">${ex.selfCheck ? '✔️ پاسخ‌ها را با کتاب فارسی‌ات مقایسه کن.' : ''}</span><span class="spacer"></span><button type="button" class="btn-gold dsb-check">نوشتم ✓</button></div>`;
    box.querySelectorAll('[data-f]').forEach((x) => (x.oninput = () => { sv[x.getAttribute('data-f')] = x.value; c.keep(sv); const lv = box.querySelector('[data-live="' + x.getAttribute('data-f') + '"]'); if (lv) lv.textContent = x.value.trim() ? '← ' + x.value.trim() : ''; }));
    box.querySelectorAll('[data-ch]').forEach((b) => (b.onclick = () => { const g = b.parentElement; g.querySelectorAll('[data-ch]').forEach((y) => y.setAttribute('aria-checked', String(y === b))); const f = F.find((x) => x.choose); sv[f.id] = b.getAttribute('data-ch'); c.keep(sv); c.tone('tick'); }));
    box.querySelector('.dsb-check').onclick = () => {
      let firstBad = null;
      F.forEach((f) => {
        const v = sv[f.id] || ''; const msg = f.choose ? (v ? '' : 'یکی را انتخاب کن.') : checkField(f, v, sv);
        const mk = box.querySelector('[data-mk="' + f.id + '"]'); if (mk) { mk.textContent = msg ? '⚠️ ' + msg : '✓'; mk.className = 'mk ' + (msg ? 'no' : 'ok'); }
        if (msg && !firstBad) firstBad = { f, msg };
      });
      if (firstBad) { c.tone('err'); c.fb('info', 'یک بار دیگر نگاه کن: ' + firstBad.msg); const el = box.querySelector('[data-f="' + firstBad.f.id + '"]'); el && el.focus(); return; }
      c.report('open', ex.title, F.map((f) => (f.l || f.cloze || f.id).slice(0, 40) + ': ' + (sv[f.id] || '')).join(' | ').slice(0, 900), OPEN_NOTE, true);
      c.done(1, true, ex.selfCheck ? 'نوشتی! حالا پاسخ‌ها را با کتاب فارسی‌ات مقایسه کن.' : 'آفرین! پاسخ‌هایت ذخیره شد و معلّم هم می‌تواند ببیند.');
    };
  }


  /* ───── ۲۱) گلِ واژه‌ها: در هر گروه، برگِ ناهمخوان را بچین ───── */
  function oddone(ex, box, c) {
    let left = ex.groups.length, wrong = 0;
    box.innerHTML = `<div class="dsb-flowerset">${ex.groups.map((g, gi) => `<div class="dsb-flower" data-g="${gi}"><b class="head">🌸 ${esc(g.head)}</b><div class="leaves">${shuffle(g.words).map((w) => `<button type="button" class="leaf" data-w="${esc(w)}">${esc(w)}</button>`).join('')}</div></div>`).join('')}</div>`;
    box.querySelectorAll('.dsb-flower').forEach((f) => f.querySelectorAll('.leaf').forEach((b) => (b.onclick = () => {
      const g = ex.groups[Number(f.getAttribute('data-g'))], w = b.getAttribute('data-w'), ok = w === g.odd;
      c.report('odd' + f.getAttribute('data-g'), 'گروه «' + g.head + '»', w, g.odd, ok);
      if (ok) { b.classList.add('circled'); f.classList.add('solved'); f.querySelectorAll('.leaf').forEach((x) => (x.disabled = true)); left--; c.tone('win'); c.fb('ok', '«' + esc(w) + '» با «' + esc(g.head) + '» ارتباطی ندارد. درست!'); if (!left) c.done(Math.max(0.3, 1 - wrong / ex.groups.length), false, 'همهٔ گل‌ها مرتّب شد! 🌼'); }
      else { wrong++; c.tone('err'); b.classList.add('shake'); setTimeout(() => b.classList.remove('shake'), 450); c.fb('err', '«' + esc(w) + '» به «' + esc(g.head) + '» مربوط است. کدام برگ ربطی ندارد؟'); }
    })));
  }

  /* ───── ۲۲) رمز جدول: پاسخ‌ها را در خانه‌ها بنویس؛ حروف ستاره‌دار رمز را می‌سازند ───── */
  function crossword(ex, box, c) {
    const W = Math.max(...ex.rows.map((r) => r.n)); const solved = ex.rows.map(() => false); let wrong = 0;
    const letters = (w) => [...norm(w)];
    box.innerHTML = `<div class="dsb-cw">${ex.rows.map((r, i) => `<div class="dsb-cwr" data-r="${i}"><span class="qn">${fa(i + 1)}</span><div class="cells" style="--pad:${(W - r.n) / 2}">${Array.from({ length: r.n }, (_, k) => `<span class="cell${r.stars.includes(k) ? ' star' : ''}"></span>`).join('')}</div></div>`).join('')}</div>
      <ol class="dsb-cwq">${ex.rows.map((r, i) => `<li><label><span>${esc(r.q)} <small>(${fa(r.n)} حرف)</small></span><input class="ds-in" data-q="${i}" autocomplete="off"></label><i class="mk" data-mk="${i}"></i></li>`).join('')}</ol>
      <div class="dsb-cwcode" hidden><p class="dsb-bench"><span class="lab">حروف ستاره‌دار:</span><span class="w big" id="cwL"></span></p><label class="dsb-field"><span>رمز جدول:</span><input class="ds-in" id="cwCode" autocomplete="off"></label><div class="row"><button type="button" class="btn-gold" id="cwOk">بررسی رمز ✓</button></div></div>`;
    const fillRow = (i, w) => { const ls = letters(w); box.querySelectorAll(`[data-r="${i}"] .cell`).forEach((cl, k) => (cl.textContent = ls[k] || '')); };
    box.querySelectorAll('[data-q]').forEach((inp) => (inp.onchange = inp.onkeydown = (e) => {
      if (e.type === 'keydown' && e.key !== 'Enter') return;
      const i = Number(inp.getAttribute('data-q')), r = ex.rows[i], v = inp.value; if (!v.trim()) return;
      const hit = r.a.find((a) => norm(a) === norm(v)); const mk = box.querySelector(`[data-mk="${i}"]`);
      if (hit) { if (!solved[i]) c.report('cw' + i, r.q, v, r.a[0], true); solved[i] = true; fillRow(i, hit); inp.readOnly = true; mk.textContent = '✓'; mk.className = 'mk ok'; c.tone('tick'); box.querySelector(`[data-r="${i}"]`).classList.add('ok'); }
      else if (letters(v).length !== r.n) { mk.textContent = '⚠️ ' + fa(r.n) + ' حرف لازم است'; mk.className = 'mk no'; }
      else { wrong++; c.report('cw' + i, r.q, v, r.a[0], false); mk.textContent = '⚠️ دوباره فکر کن'; mk.className = 'mk no'; c.tone('err'); }
      if (solved.every(Boolean)) {
        const st = ex.rows.flatMap((r, ri) => r.stars.map((k) => letters(r.a.find((a) => norm(a) === norm(box.querySelector(`[data-q="${ri}"]`).value)) || r.a[0])[k]));
        box.querySelector('.dsb-cwcode').hidden = false; box.querySelector('#cwL').textContent = st.join(' ');
        c.fb('ok', 'همهٔ خانه‌ها پر شد! حالا حروف ستاره‌دار را کنار هم بگذار.');
      }
    }));
    box.querySelector('#cwOk').onclick = () => {
      const v = box.querySelector('#cwCode').value, ok = ex.code.some((x) => norm(x) === norm(v));
      c.report('cwCode', 'رمز جدول', v, ex.code[0], ok);
      if (ok) c.done(Math.max(0.4, 1 - wrong / 10), false, 'رمز جدول: «' + esc(ex.code[0]) + '» 🌟');
      else { c.tone('err'); c.fb('err', 'هنوز نه! هشت حرف را جابه‌جا کن تا دو واژهٔ آشنا بسازند.'); }
    };
  }

  const R = { fill, order, sort, match, mcq, typed, combine, pick, wordsearch, scramble, wordorder, gridq, punct, diagram, wordmaker, trace, fade, chips, underline, oddone, crossword };
  const OPEN = ['questions', 'form', 'contains', 'pairs', 'linker', 'expand', 'star', 'suffix', 'spider', 'cloze'];
  function render(ex, box, ctx) {
    if (R[ex.type]) return R[ex.type](ex, box, ctx);
    if (OPEN.includes(ex.type)) return open(ex, box, ctx);
    box.innerHTML = '<p class="muted">این تمرین در دفتر انجام می‌شود.</p>';
  }
  const kinds = () => Object.keys(R).concat(OPEN);
  const ICON = { fill: '🧩', order: '🔢', sort: '🧺', match: '🔗', mcq: '❓', typed: '⌨️', combine: '🔨', pick: '👆', wordsearch: '🔎', scramble: '🔤', wordorder: '🔀', gridq: '🗺️', punct: '❗', diagram: '📊', wordmaker: '🔠', trace: '🖋️', fade: '🫥', chips: '📝', underline: '🖍️', questions: '💬', form: '📋', contains: '✏️', pairs: '⚖️', linker: '🪢', expand: '📏', star: '⭐', suffix: '➕', spider: '🕸️', cloze: '📄', oddone: '🌸', crossword: '🔐', comic: '🎭' };
  window.DastanBook = { render, kinds, ICON, norm, fieldsOf };
})();
