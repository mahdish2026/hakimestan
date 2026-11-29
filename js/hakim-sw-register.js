/*!
 * hakim-sw-register.js — ثبت Service Worker و منطق نصب PWA
 * نسخه: 1.1.0
 * ساخته مهدی شریفیان
 *
 * کارها:
 *   • ثبت sw.js با مسیر درست (ریشه یا زیرپوشه)
 *   • دکمهٔ «نصب برنامه» در جایگاه‌های ترجیحی و هدر صفحه
 *   • بنر پیشنهاد نصب در پایین صفحه (تأخیر ۴ ثانیه، قابل بستن برای ۷ روز)
 *   • اعلان «نسخهٔ جدید آماده است» + به‌روزرسانی با یک کلیک
 *   • نمایش وضعیت آنلاین/آفلاین به کاربر
 *   • API عمومی HakimPWA
 */
(function (global) {
  'use strict';

  if (!('serviceWorker' in navigator)) {
    if (global.HakimA11y && global.HakimA11y.announce) {
      // در مرورگرهای قدیمی PWA در دسترس نیست — سکوت می‌کنیم
    }
    global.HakimPWA = { supported: false, installable: false };
    return;
  }

  var isStandalone = global.matchMedia('(display-mode: standalone)').matches ||
                     global.navigator.standalone === true ||
                     document.referrer.indexOf('android-app://') === 0;

  var deferredPrompt = null;
  var registration = null;
  var updateReady = false;

  /* ── مسیر ریشه را از روی محل اسکریپت پیدا می‌کنیم ────────── */
  function basePath() {
    var scripts = document.querySelectorAll('script[src*="hakim-sw-register"]');
    var src = scripts.length ? scripts[scripts.length - 1].getAttribute('src') : 'js/hakim-sw-register.js';
    // 'js/...' یا '../js/...' → پیشوند ریشه
    var dir = src.replace(/[?#].*$/, '').replace(/js\/hakim-sw-register\.js.*$/, '');
    return dir;
  }

  var BASE = basePath();

  /* ── دسترسی ایمن به ذخیره‌سازی ──────────────────────────────
     توجه: HakimSec.store یک «سازنده» است (safeStore(prefix)) و نه یک
     آبجکت آماده؛ باید اول صدا زده شود تا {get,set,remove,keys,prune}
     بدهد. پیشوند 'hakim.' همان کلیدِ مسیر جایگزین پایین است، پس هر دو
     مسیر روی یک کلید می‌نویسند. برای نسخه‌های آبجکتی نیز نوع متدها
     پیش از استفاده بررسی می‌شود. */
  function secStore() {
    var S = global.HakimSec;
    if (!S || !S.store) return null;
    try {
      if (typeof S.store === 'function') {
        var st = S.store('hakim.');
        if (st && typeof st.get === 'function' && typeof st.set === 'function') return st;
      } else if (typeof S.store.get === 'function' && typeof S.store.set === 'function') {
        return S.store;   /* حالت آبجکتی (نسخه‌های قدیمی) */
      }
    } catch (e) { /* حافظهٔ ایمن در دسترس نیست */ }
    return null;
  }

  function url(rel) {
    return (BASE || '') + rel;
  }

  /* ── ثبت ────────────────────────────────────────────────── */
  function register() {
    navigator.serviceWorker.register(url('sw.js'), {
      scope: BASE || './',
      updateViaCache: 'none'
    }).then(function (reg) {
      registration = reg;
      var st0 = secStore();
      if (st0) st0.set('pwa.registered', true);

      // اگر از قبل نسخهٔ جدید آماده بود
      if (reg.waiting) offerUpdate(reg);

      reg.addEventListener('updatefound', function () {
        var installing = reg.installing;
        if (!installing) return;
        installing.addEventListener('statechange', function () {
          if (installing.state === 'installed' && navigator.serviceWorker.controller) {
            offerUpdate(reg);
          }
        });
      });

      // بررسی به‌روزرسانی هر ۶ ساعت
      setInterval(function () { reg.update().catch(function () {}); }, 6 * 60 * 60 * 1000);

      if (baseDebug()) console.log('[PWA] Service Worker ثبت شد:', reg.scope);
    }).catch(function (err) {
      if (baseDebug()) console.warn('[PWA] ثبت Service Worker ناموفق:', err.message);
    });
  }

  function baseDebug() {
    return /(?:\?|&)pwa=debug(?:&|$)/.test(location.search);
  }

  /* ── پیام به SW ─────────────────────────────────────────── */
  function tellSW(msg) {
    return new Promise(function (resolve) {
      if (!navigator.serviceWorker.controller) return resolve(null);
      var ch = new MessageChannel();
      ch.port1.onmessage = function (e) { resolve(e.data); };
      navigator.serviceWorker.controller.postMessage(msg, [ch.port2]);
      setTimeout(function () { resolve(null); }, 1500);
    });
  }

  /* ── اعلان به‌روزرسانی ──────────────────────────────────── */
  function offerUpdate(reg) {
    if (updateReady) return;
    updateReady = true;

    var bar = document.createElement('div');
    bar.id = 'hk-update-bar';
    bar.setAttribute('role', 'status');
    bar.setAttribute('aria-live', 'polite');
    bar.style.cssText = [
      'position:fixed', 'inset-block-end:18px', 'inset-inline-end:18px',
      'z-index:2147483000', 'display:flex', 'align-items:center', 'gap:12px',
      'padding:12px 16px', 'border-radius:16px', 'max-width:min(420px,92vw)',
      'background:#141033', 'color:#f1ecff', 'font:600 .88rem/1.7 Vazirmatn,Tahoma,sans-serif',
      'border:1px solid rgba(255,255,255,.2)', 'box-shadow:0 14px 40px rgba(0,0,0,.5)',
      'direction:rtl'
    ].join(';');

    var text = document.createElement('span');
    text.textContent = 'نسخهٔ جدید حکیمستان آماده است.';

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = 'به‌روزرسانی';
    btn.style.cssText = [
      'padding:8px 16px', 'border-radius:10px', 'border:0', 'cursor:pointer',
      'background:#f5c76a', 'color:#1b1035', 'font:800 .85rem Vazirmatn,Tahoma,sans-serif'
    ].join(';');

    var close = document.createElement('button');
    close.type = 'button';
    close.setAttribute('aria-label', 'بستن پیام به‌روزرسانی');
    close.textContent = '✕';
    close.style.cssText = 'background:transparent;border:0;color:inherit;cursor:pointer;font-size:1rem';

    btn.addEventListener('click', function () {
      if (reg.waiting) reg.waiting.postMessage({ type: 'SKIP_WAITING' });
      bar.remove();
      setTimeout(function () { location.reload(); }, 200);
    });
    close.addEventListener('click', function () { bar.remove(); });

    bar.appendChild(text);
    bar.appendChild(btn);
    bar.appendChild(close);
    document.body.appendChild(bar);

    if (global.HakimA11y) global.HakimA11y.announce('نسخهٔ جدید حکیمستان آماده است. برای به‌روزرسانی دکمهٔ به‌روزرسانی را بزنید.');
  }

  /* ── دکمهٔ نصب / پیشنهاد نصب ────────────────────────────── */
  var INSTALL_DISMISS_KEY = 'hakim.pwa.installDismissedAt';
  var DAY_MS = 24 * 60 * 60 * 1000;
  var DISMISS_MS = 7 * DAY_MS;   // «فعلاً نه» → هفت روز سکوت
  var SUGGEST_DELAY = 4000;      // بنر با ۴ ثانیه تأخیر می‌آید تا مزاحم ورود نشود

  /* مهلتِ «دیگر نشان نده» را می‌خواند/می‌نویسد.
     ساختار ذخیره‌شده: { t: زمانِ ثبت، ms: مدت مهلت } */
  function readDismissRecord() {
    var v = null;
    var st = secStore();
    if (st) {
      v = st.get('pwa.installDismissedAt', null);
    } else {
      try { v = JSON.parse(localStorage.getItem(INSTALL_DISMISS_KEY)); } catch (e) { v = null; }
    }
    return (v && typeof v.t === 'number') ? v : null;
  }

  function rememberDismiss(ms) {
    var record = { t: Date.now(), ms: ms };
    var st = secStore();
    if (st) {
      st.set('pwa.installDismissedAt', record);
      return;
    }
    try { localStorage.setItem(INSTALL_DISMISS_KEY, JSON.stringify(record)); } catch (e) {}
  }

  function installDismissed() {
    var v = readDismissRecord();
    if (!v) return false;
    var ms = (typeof v.ms === 'number' && v.ms > 0) ? v.ms : DISMISS_MS;
    return (Date.now() - v.t) < ms;
  }

  function removeInstallSuggestion() {
    var bar = document.getElementById('hk-install-banner');
    if (bar) bar.remove();
  }

  function makeInstallButton() {
    if (document.getElementById('hk-install-btn')) return null;
    var b = document.createElement('button');
    b.id = 'hk-install-btn';
    b.type = 'button';
    b.className = 'hk-install-btn';
    b.setAttribute('aria-label', 'نصب برنامهٔ حکیمستان روی دستگاه');
    b.innerHTML = '<span aria-hidden="true">⬇️</span> <span class="hk-install-text">نصب برنامه</span>';
    b.addEventListener('click', doInstall);
    return b;
  }

  function showInstallButton() {
    if (isStandalone) return;
    if (document.getElementById('hk-install-btn')) return;

    // فقط در جایگاه صریح [data-pwa-install] تزریق می‌شود تا چیدمان هدر صفحه‌ها به هم نریزد
    var host = document.querySelector('[data-pwa-install]');
    if (host && !host.querySelector('#hk-install-btn')) {
      var b = makeInstallButton();
      if (!b) return;
      injectStyle();
      host.appendChild(b);
    } else {
      scheduleInstallSuggestion();
    }
  }

  /* بنر پیشنهاد نصب — نوار ثابت پایین صفحه، با تأخیر ۴ ثانیه.
     اگر کاربر «فعلاً نه» بزند تا هفت روز و اگر «نصب» بزند تا یک روز
     دیگر نشان داده نمی‌شود (کلید hakim.pwa.installDismissedAt). */
  function showInstallSuggestion() {
    if (isStandalone) return;
    if (document.getElementById('hk-install-banner')) return;
    if (document.getElementById('hk-install-btn')) return;
    if (installDismissed()) return;
    if (!document.body) return;

    injectStyle();

    var bar = document.createElement('div');
    bar.id = 'hk-install-banner';
    bar.setAttribute('role', 'region');
    bar.setAttribute('aria-label', 'پیشنهاد نصب برنامهٔ حکیمستان');

    var text = document.createElement('div');
    text.className = 'hk-ib-text';
    var title = document.createElement('strong');
    title.textContent = 'نصب حکیمستان روی این دستگاه';
    var sub = document.createElement('span');
    sub.textContent = 'مثل یک اپ واقعی — آفلاین، سریع و بدون فروشگاه';
    text.appendChild(title);
    text.appendChild(sub);

    var yes = document.createElement('button');
    yes.type = 'button';
    yes.id = 'hk-ib-yes';
    yes.className = 'hk-ib-yes';
    yes.textContent = '⬇️ نصب برنامه';

    var no = document.createElement('button');
    no.type = 'button';
    no.id = 'hk-ib-no';
    no.className = 'hk-ib-no';
    no.setAttribute('aria-label', 'فعلاً نه');
    no.title = 'فعلاً نه';
    no.textContent = '✕';

    yes.addEventListener('click', function () {
      // همان مهلت، این بار یک روز (تا مزاحم نشود ولی فرصت نصب بماند)
      rememberDismiss(DAY_MS);
      removeInstallSuggestion();
      doInstall();
    });

    no.addEventListener('click', function () {
      rememberDismiss(DISMISS_MS);
      removeInstallSuggestion();
      if (global.HakimA11y) global.HakimA11y.announce('پیشنهاد نصب بسته شد. تا هفت روز دیگر نشان داده نمی‌شود.');
    });

    bar.appendChild(text);
    bar.appendChild(yes);
    bar.appendChild(no);
    document.body.appendChild(bar);

    if (global.HakimA11y) {
      global.HakimA11y.announce('می‌توانید حکیمستان را مثل یک برنامهٔ واقعی روی این دستگاه نصب کنید.');
    }
  }

  /* پیشنهاد نصب را با تأخیر نشان می‌دهد (اگر هیچ میزبانی وجود ندارد) */
  function scheduleInstallSuggestion() {
    if (isStandalone) return;
    global.setTimeout(showInstallSuggestion, SUGGEST_DELAY);
  }

  function injectStyle() {
    if (document.getElementById('hk-install-style')) return;
    var s = document.createElement('style');
    s.id = 'hk-install-style';
    s.textContent = [
      '.hk-install-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;',
      'padding:10px 16px;border-radius:12px;border:1px solid rgba(255,255,255,.28);',
      'background:linear-gradient(145deg,#6d28d9,#4c1d95);color:#ffe9a8;',
      'font:800 .85rem Vazirmatn,Tahoma,sans-serif;cursor:pointer;white-space:nowrap}',
      '.hk-install-btn:hover{filter:brightness(1.12)}',
      '.hk-install-btn:focus-visible{outline:3px solid #5eead4;outline-offset:3px}',
      '@media(max-width:600px){.hk-install-btn{padding:8px 12px;font:800 .78rem Vazirmatn,Tahoma,sans-serif}}',
      '@keyframes hk-ib-in{from{transform:translateY(110%)}to{transform:translateY(0)}}',
      '#hk-install-banner{position:fixed;inset-inline:0;inset-block-end:0;z-index:9998;',
      'display:flex;align-items:center;gap:10px;padding:10px 14px;',
      'padding-bottom:calc(10px + env(safe-area-inset-bottom,0px));',
      'background:#141033;color:#f1ecff;border-top:1px solid rgba(255,255,255,.22);',
      'box-shadow:0 -12px 32px rgba(0,0,0,.4);direction:rtl;',
      'font:600 .85rem/1.6 Vazirmatn,Tahoma,sans-serif;',
      'animation:hk-ib-in .32s cubic-bezier(.22,1,.36,1) both}',
      '@media(prefers-reduced-motion:reduce){#hk-install-banner{animation:none}}',
      '#hk-install-banner .hk-ib-text{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}',
      '#hk-install-banner .hk-ib-text span{font-size:.75rem;font-weight:500;color:#cfc6f2}',
      '.hk-ib-yes{padding:9px 14px;border-radius:12px;border:0;cursor:pointer;',
      'background:#f5c76a;color:#1b1035;font:800 .82rem Vazirmatn,Tahoma,sans-serif;white-space:nowrap}',
      '.hk-ib-no{padding:8px;border-radius:10px;border:0;background:transparent;',
      'color:inherit;cursor:pointer;font-size:1rem}',
      '@media print{#hk-install-banner,.hk-install-btn{display:none!important}}'
    ].join('');
    document.head.appendChild(s);
  }

  function doInstall() {
    if (!deferredPrompt) {
      // راهنمای دستی نصب
      var path = url('install-pwa.html');
      location.href = path;
      return;
    }
    deferredPrompt.prompt();
    deferredPrompt.userChoice.then(function (choice) {
      if (baseDebug()) console.log('[PWA] انتخاب کاربر:', choice.outcome);
      if (choice.outcome === 'dismissed') rememberDismiss(DAY_MS);
      deferredPrompt = null;
      var btn = document.getElementById('hk-install-btn');
      if (btn && choice.outcome === 'accepted') {
        btn.remove();
        if (global.HakimA11y) global.HakimA11y.announce('حکیمستان روی دستگاه شما نصب شد.');
      }
    });
  }

  /* ── وضعیت آنلاین/آفلاین ─────────────────────────────────
     یک «قرص» کوچک در پایین صفحه (نه نواری تمام‌عرض در بالا) تا دکمه‌های
     بالای برنامه‌ها و بازی‌ها پوشیده نشوند. دکمهٔ ✕ آن را می‌بندد و تا
     برقراری دوبارهٔ اتصال (در همین نشست) دوباره نشان داده نمی‌شود؛ پس از
     چند ثانیه هم خودبه‌خود به یک نشانک کوچک 📴 جمع می‌شود. */
  var OFFLINE_DISMISS_KEY = 'hk_offline_banner_dismissed';
  function offlineDismissed() {
    try { return sessionStorage.getItem(OFFLINE_DISMISS_KEY) === '1'; } catch (e) { return false; }
  }
  function setOfflineDismissed(v) {
    try { if (v) sessionStorage.setItem(OFFLINE_DISMISS_KEY, '1'); else sessionStorage.removeItem(OFFLINE_DISMISS_KEY); } catch (e) { /* حافظهٔ نشست در دسترس نیست */ }
  }
  function injectOfflineStyles() {
    if (document.getElementById('hk-offline-style')) return;
    var s = document.createElement('style');
    s.id = 'hk-offline-style';
    s.textContent = [
      '#hk-offline-banner{position:fixed;z-index:9999;inset-inline-start:50%;bottom:calc(14px + env(safe-area-inset-bottom,0px));',
      'transform:translateX(50%);display:inline-flex;align-items:center;gap:8px;max-width:calc(100vw - 132px);',
      'padding:6px 6px 6px 14px;border-radius:999px;direction:rtl;background:rgba(124,45,18,.94);color:#fff7ed;',
      'border:1px solid rgba(253,186,116,.55);box-shadow:0 8px 24px rgba(0,0,0,.28);font:700 .78rem/1.5 Vazirmatn,Tahoma,sans-serif;',
      '-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);transition:padding .25s ease,opacity .25s ease}',
      '[dir="ltr"] #hk-offline-banner{transform:translateX(-50%)}',
      '#hk-offline-banner .hk-off-ico{display:inline-flex;flex:none;color:#fdba74}',
      '#hk-offline-banner .hk-off-txt{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}',
      '#hk-offline-banner button{all:unset;box-sizing:border-box;display:inline-grid;place-items:center;flex:none;cursor:pointer;',
      'width:28px;height:28px;border-radius:50%;background:rgba(255,255,255,.16);color:#fff;font:700 .95rem/1 Vazirmatn,Tahoma,sans-serif}',
      '#hk-offline-banner button:hover{background:rgba(255,255,255,.3)}',
      '#hk-offline-banner button:focus-visible{outline:2px solid #fde68a;outline-offset:2px}',
      '#hk-offline-banner.is-mini{padding:4px;gap:4px;width:auto}',
      '#hk-offline-banner.is-mini .hk-off-txt,#hk-offline-banner.is-mini .hk-off-close{display:none}',
      '#hk-offline-banner .hk-off-expand{display:none}',
      '#hk-offline-banner.is-mini .hk-off-expand{display:inline-grid;background:transparent;width:30px;height:30px;color:#fdba74}',
      '#hk-offline-banner.is-mini .hk-off-ico{display:none}',
      '#hk-offline-banner.is-online{background:rgba(21,128,61,.95);border-color:rgba(134,239,172,.6);padding:6px 14px}',
      '@media (max-width:480px){#hk-offline-banner{font-size:.72rem;width:calc(100vw - 120px);max-width:300px;border-radius:18px}',
      '#hk-offline-banner .hk-off-txt{white-space:normal;line-height:1.6}}',
      '@media print{#hk-offline-banner{display:none!important}}',
      '@media (prefers-reduced-motion:reduce){#hk-offline-banner{transition:none}}'
    ].join('');
    document.head.appendChild(s);
  }
  function onlineStatus() {
    var miniTimer = null;
    function buildBanner() {
      injectOfflineStyles();
      var banner = document.createElement('div');
      banner.id = 'hk-offline-banner';
      banner.setAttribute('role', 'status');
      banner.setAttribute('aria-live', 'polite');
      var svg = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">';
      var wifiOff = svg + '<path d="M2 2l20 20M8.5 16.4a5 5 0 0 1 7 0M5 12.9a10 10 0 0 1 5.2-2.8M19 12.9a10 10 0 0 0-2-1.6M1.5 9a15 15 0 0 1 4.3-2.7M22.5 9A15 15 0 0 0 11 5.1"/><path d="M12 20h.01"/></svg>';
      banner.innerHTML =
        '<span class="hk-off-ico" aria-hidden="true">' + wifiOff + '</span>' +
        '<span class="hk-off-txt">آفلاین هستید — محتواهای ذخیره‌شده در دسترس‌اند.</span>' +
        '<button type="button" class="hk-off-expand" aria-label="آفلاین هستید؛ برای دیدن پیام بزنید" title="حالت آفلاین">' + wifiOff + '</button>' +
        '<button type="button" class="hk-off-close" aria-label="بستن پیام آفلاین" title="بستن">' + svg + '<path d="M6 6l12 12M18 6L6 18"/></svg></button>';
      banner.querySelector('.hk-off-close').addEventListener('click', function () {
        setOfflineDismissed(true);
        if (miniTimer) clearTimeout(miniTimer);
        banner.remove();
      });
      banner.querySelector('.hk-off-expand').addEventListener('click', function () {
        banner.classList.remove('is-mini');
        scheduleMini(banner);
      });
      return banner;
    }
    function scheduleMini(banner) {
      if (miniTimer) clearTimeout(miniTimer);
      miniTimer = setTimeout(function () {
        if (banner.isConnected && !banner.classList.contains('is-online')) banner.classList.add('is-mini');
      }, 7000);
    }
    function update() {
      var offline = !navigator.onLine;
      var banner = document.getElementById('hk-offline-banner');

      if (offline && !banner) {
        if (offlineDismissed()) return;
        banner = buildBanner();
        document.body.appendChild(banner);
        scheduleMini(banner);
        if (global.HakimA11y) global.HakimA11y.announce('اتصال اینترنت قطع شد. حالت آفلاین فعال است.');
      } else if (!offline) {
        setOfflineDismissed(false);
        if (!banner) return;
        if (miniTimer) clearTimeout(miniTimer);
        banner.className = 'is-online';
        banner.textContent = '✅ اتصال برقرار شد.';
        setTimeout(function () { banner.remove(); }, 2500);
        if (global.HakimA11y) global.HakimA11y.announce('اتصال اینترنت برقرار شد.');
      }
    }
    global.addEventListener('online', update);
    global.addEventListener('offline', update);
    update();
  }

  /* ── کنترل به‌روزرسانی خودکار ──────────────────────────── */
  function autoReloadOnUpdate() {
    var refreshing = false;
    navigator.serviceWorker.addEventListener('controllerchange', function () {
      if (refreshing) return;
      refreshing = true;
      if (baseDebug()) console.log('[PWA] کنترلر تغییر کرد');
    });
  }

  /* ── راه‌اندازی ────────────────────────────────────────── */
  function init() {
    register();
    autoReloadOnUpdate();
    onlineStatus();

    global.addEventListener('beforeinstallprompt', function (e) {
      e.preventDefault();
      deferredPrompt = e;
      showInstallButton();
    });

    global.addEventListener('appinstalled', function () {
      deferredPrompt = null;
      var btn = document.getElementById('hk-install-btn');
      if (btn) btn.remove();
      removeInstallSuggestion();
      if (global.HakimA11y) global.HakimA11y.announce('برنامهٔ حکیمستان نصب شد.');
    });

    // در iOS رویداد beforeinstallprompt وجود ندارد → راهنمای دستی
    var isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !global.MSStream;
    if (isIOS && !isStandalone) {
      global.setTimeout(function () {
        showInstallButton();
      }, 1200);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }

  global.HakimPWA = {
    version: '1.1.0',
    supported: true,
    get installable() { return !!deferredPrompt; },
    get standalone() { return isStandalone; },
    get registration() { return registration; },
    promptInstall: doInstall,
    showInstallButton: showInstallButton,
    showInstallSuggestion: showInstallSuggestion,
    hideInstallSuggestion: removeInstallSuggestion,
    clearCaches: function () { return tellSW({ type: 'CLEAR_CACHES' }); },
    getCacheStats: function () { return tellSW({ type: 'CACHE_STATS' }); },
    cachePage: function (u) { return tellSW({ type: 'CACHE_PAGE', url: u }); }
  };
})(typeof window !== 'undefined' ? window : this);
