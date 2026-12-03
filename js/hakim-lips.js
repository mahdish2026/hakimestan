/* هم‌زمانیِ دهان شخصیت‌ها با صدای آماده (lip-sync) — مشترک شهر قصه‌ها و سفر مهربانی.
   پوشِ بلندیِ هر فایل (ساختهٔ tools/lip-env.py: رشته‌ای از رقم‌های ۰ تا ۹، fps قاب در ثانیه) با currentTime صدا
   خوانده می‌شود و باز بودنِ دهان (متغیر CSS ‎--mo از ۰ تا ۱) روی شخصیت گوینده نشانده می‌شود؛
   ‎--en «انرژیِ» آرام‌ترِ همان صداست (میانگینِ حدود نیم ثانیه) تا سر و دستِ گوینده در جمله‌های پرشور بیشتر تکان بخورد.
   WebAudio به کار نمی‌رود تا صدای گوشی‌ها هیچ‌وقت بی‌صدا نشود.
   HakimLips.run({ audio, env, fps, targets: () => [عنصرها], alive: () => true|false, onEnd }) → stop()
   بدون پوش (env خالی) یا با تنظیم «حرکت کم»، دهان دست نمی‌خورد و فقط پایانِ صدا با onEnd خبر داده می‌شود. */
(function (g) {
  'use strict';
  const LEAD = 0.04; // دهان کمی جلوتر از صدا باز شود (چشم تأخیر را زودتر از گوش می‌بیند)
  function level(env, fps, t) {
    if (!env) return 0;
    const f = Math.max(0, (t + LEAD) * fps), i = Math.floor(f), k = f - i;
    const a = i < env.length ? env.charCodeAt(i) - 48 : 0, b = i + 1 < env.length ? env.charCodeAt(i + 1) - 48 : 0;
    return Math.max(0, Math.min(9, a + (b - a) * k)) / 9;
  }
  function clear(el) { el.classList.remove('lipsync'); el.style.removeProperty('--mo'); el.style.removeProperty('--en'); }
  // «حرکت کم»: همان سنجشِ js/hakim-play-motion.js (تنظیمِ دستگاه، data-motion روی html/body، کلاس hk-reduce-motion)
  function reduced() {
    const doc = g.document, d = doc && doc.documentElement, re = /^(reduced|off)$/;
    return Boolean((g.matchMedia && g.matchMedia('(prefers-reduced-motion: reduce)').matches) ||
      (d && (re.test(d.getAttribute('data-motion') || '') || Boolean(d.classList && d.classList.contains('hk-reduce-motion')))) ||
      (doc && doc.body && re.test(doc.body.getAttribute('data-motion') || '')));
  }
  // در هر صفحه فقط یک گوینده با صدا هم‌زمان است: اجرای تازه، اجرای قبلی را می‌بندد (دو بار زدنِ تندِ «بخوان»)
  let active = null;
  function run(o) {
    const fps = o.fps || 20, raf = g.requestAnimationFrame || ((f) => setTimeout(() => f(Date.now()), 33));
    const sync = Boolean(o.env) && !reduced();
    let cur = 0, en = 0, on = new Set(), live = true;
    const stop = () => { if (!live) return; live = false; if (active === stop) active = null; on.forEach(clear); on = new Set(); if (o.onEnd) o.onEnd(); };
    if (active) active();
    active = stop;
    const tick = () => {
      if (!live) return;
      if (o.alive && !o.alive()) { stop(); return; }
      const a = o.audio, playing = a && !a.paused && !a.ended;
      const target = playing ? level(o.env, fps, a.currentTime) : 0;
      // باز شدن تند، بسته شدن نرم‌تر — مثل حرکت واقعی فک
      cur += (target - cur) * (target > cur ? 0.6 : 0.35);
      en += (target - en) * 0.06;
      const els = new Set(sync && o.targets ? o.targets().filter(Boolean) : []);
      on.forEach((el) => { if (!els.has(el)) clear(el); });
      els.forEach((el) => { el.classList.add('lipsync'); el.style.setProperty('--mo', cur.toFixed(3)); el.style.setProperty('--en', en.toFixed(3)); });
      on = els;
      raf(tick);
    };
    raf(tick);
    return stop;
  }
  g.HakimLips = { run, level, reduced };
})(window);
