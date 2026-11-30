/* 📊 ردیاب بازدید حکیمستان — نسخهٔ فایل مشترک همان اسکریپت درون‌خطی صفحه‌های قدیمی‌تر.
   هر بازدید (صفحه، دستگاه، مرورگر، سیستم‌عامل، ارجاع) به جدول «بازدیدها»ی پنل معلم می‌رود.
   انصراف: localStorage.hk_no_stats = "1" (صفحهٔ حریم خصوصی). بدون اینترنت بی‌صدا رد می‌شود. */
(function(){
  try {
    var API = 'https://script.google.com/macros/s/AKfycbztmPYCnyvlIpAlwC68yp6mLbUHbGKy6TA0875h_RK3CIN9h1lG5Uk_vrG28P1LbYgE/exec';
    if (localStorage.getItem('hk_no_stats') === '1') return; // انصراف از آمار بازدید (صفحهٔ حریم خصوصی)
    var userId = localStorage.getItem('hk_uid');
    var isNew = false;
    if (!userId) {
      userId = 'hk_' + Math.random().toString(36).substr(2, 9);
      localStorage.setItem('hk_uid', userId);
      isNew = true;
    }
    var ua = navigator.userAgent;
    var device = 'دسکتاپ';
    if (/mobile|android|iphone|ipod/i.test(ua)) device = 'موبایل';
    else if (/ipad|tablet/i.test(ua)) device = 'تبلت';
    var browser = 'سایر';
    if (ua.indexOf('Firefox') > -1) browser = 'Firefox';
    else if (ua.indexOf('Edg') > -1) browser = 'Edge';
    else if (ua.indexOf('Chrome') > -1) browser = 'Chrome';
    else if (ua.indexOf('Safari') > -1) browser = 'Safari';
    var os = 'سایر';
    if (/android/i.test(ua)) os = 'Android';
    else if (/iphone|ipad|ipod/i.test(ua)) os = 'iOS';
    else if (/windows/i.test(ua)) os = 'Windows';
    else if (/mac/i.test(ua)) os = 'Mac';
    else if (/linux/i.test(ua)) os = 'Linux';
    var ref = 'مستقیم';
    if (document.referrer) {
      if (document.referrer.indexOf('hakimistan.ir') > -1) ref = 'داخلی';
      else if (document.referrer.indexOf('google') > -1) ref = 'گوگل';
      else if (document.referrer.indexOf('eitaa') > -1) ref = 'ایتا';
      else if (document.referrer.indexOf('shad') > -1) ref = 'شاد';
      else ref = 'سایر';
    }
    fetch(API, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'logVisit',
        userId: userId,
        page: (function(){ var p = location.pathname.replace(/^\//, '').split('/').filter(Boolean); if (p.length === 0) return 'index.html'; if (p.length === 1) return p[0]; return p.slice(-2).join('/'); })(),
        device: device,
        browser: browser,
        os: os,
        lang: navigator.language || 'fa',
        ref: ref,
        isNew: isNew
      })
    }).catch(function(){});
  } catch(e){}
})();
