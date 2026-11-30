/* داستان‌سرا — جلوه‌های بازی: قطره‌های جوهر که به شمارنده پرواز می‌کنند، امتیاز شناور، کاغذرنگی، زنجیرهٔ پاسخ درست،
   لرزش اشتباه و صندوقچهٔ جایزه. همه تزئینی‌اند (aria-hidden) و با «کاهش حرکت» ساده می‌شوند. */
window.DastanFX = (function () {
  'use strict';
  const reduce = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  let last = { x: window.innerWidth / 2, y: window.innerHeight / 2, t: 0 };
  document.addEventListener('pointerdown', (e) => { last = { x: e.clientX, y: e.clientY, t: Date.now() }; }, true);
  function layer() {
    let l = document.getElementById('dsFx');
    if (!l) { l = document.createElement('div'); l.id = 'dsFx'; l.className = 'ds-fx'; l.setAttribute('aria-hidden', 'true'); document.body.appendChild(l); }
    return l;
  }
  // نقطهٔ شروع جلوه: آخرین لمس (اگر تازه است) یا مرکز عنصری که فوکوس دارد
  function origin(el) {
    if (el && el.getBoundingClientRect) { const r = el.getBoundingClientRect(); if (r.width) return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }
    if (Date.now() - last.t < 2500) return last;
    const a = document.activeElement;
    if (a && a !== document.body && a.getBoundingClientRect) { const r = a.getBoundingClientRect(); if (r.width) return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }
    return { x: window.innerWidth / 2, y: window.innerHeight / 2 };
  }
  const mk = (cls, html, x, y) => { const s = document.createElement('span'); s.className = cls; s.innerHTML = html; s.style.left = x + 'px'; s.style.top = y + 'px'; layer().appendChild(s); return s; };
  // قطره‌های جوهر از نقطهٔ پاسخ تا شمارندهٔ جوهر
  function ink(n, target, from) {
    const t = typeof target === 'string' ? document.getElementById(target) : target;
    const o = origin(from);
    if (!t) return;
    const tr = t.getBoundingClientRect(), tx = tr.left + tr.width * 0.2, ty = tr.top + tr.height / 2;
    const bump = () => { t.classList.remove('bump'); void t.offsetWidth; t.classList.add('bump'); };
    if (reduce() || !t.offsetParent) { bump(); return; }
    const count = Math.min(6, Math.max(1, n));
    for (let i = 0; i < count; i++) {
      const d = mk('ds-drop', '', o.x, o.y), dx = tx - o.x, dy = ty - o.y, sx = (Math.random() - 0.5) * 80, sy = -40 - Math.random() * 70;
      const a = d.animate([
        { transform: 'translate(-50%,-50%) scale(.4)', opacity: 0 },
        { transform: `translate(calc(-50% + ${sx}px), calc(-50% + ${sy}px)) scale(1.1)`, opacity: 1, offset: 0.3 },
        { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(.55)`, opacity: 0.9 }
      ], { duration: 700 + i * 70, easing: 'cubic-bezier(.5,0,.6,1)', delay: i * 45 });
      a.onfinish = () => { d.remove(); if (i === count - 1) bump(); };
    }
  }
  function float(text, cls, from) {
    const o = origin(from), f = mk('ds-float ' + (cls || ''), text, o.x, o.y - 10);
    if (reduce()) { setTimeout(() => f.remove(), 900); return; }
    f.animate([{ transform: 'translate(-50%,0) scale(.6)', opacity: 0 }, { transform: 'translate(-50%,-26px) scale(1.15)', opacity: 1, offset: 0.25 }, { transform: 'translate(-50%,-70px) scale(1)', opacity: 0 }], { duration: 1100, easing: 'ease-out' }).onfinish = () => f.remove();
  }
  const COLORS = ['#ffd54f', '#ff8a80', '#80d8ff', '#b388ff', '#69f0ae', '#ffab40', '#f48fb1'];
  function burst(from, count) {
    if (reduce()) return;
    const o = origin(from);
    for (let i = 0; i < (count || 26); i++) {
      const c = mk('ds-conf', '', o.x, o.y), ang = Math.random() * Math.PI * 2, sp = 70 + Math.random() * 150;
      c.style.background = COLORS[i % COLORS.length];
      if (i % 3 === 0) c.style.borderRadius = '50%';
      const dx = Math.cos(ang) * sp, dy = Math.sin(ang) * sp - 60;
      c.animate([{ transform: 'translate(-50%,-50%) rotate(0)', opacity: 1 }, { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy + 160}px)) rotate(${(Math.random() * 720 - 360).toFixed(0)}deg)`, opacity: 0 }], { duration: 1000 + Math.random() * 600, easing: 'cubic-bezier(.2,.7,.4,1)' }).onfinish = () => c.remove();
    }
  }
  function shake(el) { if (!el || reduce()) return; el.classList.remove('ds-shake'); void el.offsetWidth; el.classList.add('ds-shake'); }
  // نوار «زنجیرهٔ پاسخ درست»
  let comboEl = null, comboT = 0;
  function combo(n, text) {
    if (!comboEl) { comboEl = document.createElement('div'); comboEl.className = 'ds-combo'; comboEl.setAttribute('aria-hidden', 'true'); document.body.appendChild(comboEl); }
    comboEl.innerHTML = `<b>×${String(n).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d])}</b><span>${text}</span>`;
    comboEl.classList.remove('show'); void comboEl.offsetWidth; comboEl.classList.add('show');
    clearTimeout(comboT); comboT = setTimeout(() => comboEl.classList.remove('show'), 1600);
  }
  // صندوقچهٔ جایزه (پنجرهٔ گفت‌وگو با فوکوس روی دکمه)
  function chest(opts) {
    const back = document.createElement('div');
    back.className = 'ds-chest-back';
    back.innerHTML = `<div class="ds-chest-card" role="dialog" aria-modal="true" aria-labelledby="chestT">
      <svg class="ds-chest-svg" viewBox="-80 -90 160 140" aria-hidden="true">
        <defs><radialGradient id="chG"><stop offset="0" stop-color="#fff6c9"/><stop offset="1" stop-color="#ffd877" stop-opacity="0"/></radialGradient></defs>
        <circle class="ch-glow" cy="-10" r="70" fill="url(#chG)"/>
        <g class="ch-rays">${Array.from({ length: 10 }, (_, i) => `<polygon points="-5,-10 5,-10 0,-90" fill="#ffe7a3" opacity=".6" transform="rotate(${i * 36} 0 -10)"/>`).join('')}</g>
        <rect x="-46" y="-12" width="92" height="52" rx="6" fill="#a0602b" stroke="#5e3612" stroke-width="3"/>
        <rect x="-46" y="2" width="92" height="7" fill="#f2c45a"/><rect x="-8" y="-6" width="16" height="20" rx="3" fill="#f2c45a" stroke="#b8860b" stroke-width="2"/>
        <g class="ch-gems"><circle cx="-18" cy="-24" r="7" fill="#4fc3f7"/><circle cx="2" cy="-30" r="8" fill="#ffd54f"/><circle cx="20" cy="-22" r="6" fill="#ef5350"/><path d="M-4 -40 l4 -8 4 8 -4 4z" fill="#ba68c8"/></g>
        <g class="ch-lid"><path d="M-48 -12 Q0 -50 48 -12Z" fill="#b8733a" stroke="#5e3612" stroke-width="3"/><path d="M-40 -16 Q0 -42 40 -16" stroke="#f2c45a" stroke-width="5" fill="none"/></g>
      </svg>
      <h3 id="chestT">${opts.title}</h3>
      <p>${opts.text}</p>
      ${opts.reward ? `<p class="ds-chest-rew">${opts.reward}</p>` : ''}
      <button type="button" class="btn-gold" id="chestOk">${opts.button || 'ادامه ←'}</button>
    </div>`;
    document.body.appendChild(back);
    const prev = document.activeElement;
    requestAnimationFrame(() => back.classList.add('open'));
    setTimeout(() => burst(back.querySelector('.ds-chest-svg'), 40), reduce() ? 0 : 650);
    const close = () => { back.classList.remove('open'); setTimeout(() => back.remove(), 250); document.removeEventListener('keydown', key); prev && prev.focus && prev.focus({ preventScroll: true }); opts.onClose && opts.onClose(); };
    const key = (e) => { if (e.key === 'Escape') close(); if (e.key === 'Tab') { e.preventDefault(); back.querySelector('#chestOk').focus(); } };
    document.addEventListener('keydown', key);
    back.querySelector('#chestOk').onclick = close;
    back.querySelector('#chestOk').focus({ preventScroll: true });
    return close;
  }
  return { ink, float, burst, shake, combo, chest, origin };
})();
