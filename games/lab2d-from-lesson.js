/* آمده از درس مدرسهٔ علوم (?from=d05)؟ پیوند «بازگشت به درس» کنار «مسیر آزمایش‌ها» و «بازگشت به لابی» تا شاگرد راه درس را گم نکند. */
(function(){ 'use strict'; try{
  /* در <head> بارگذاری می‌شود: پیش از آن‌که آزمایشگاه نشانی را با replaceState پاک کند. با بازخوانی (reload) همان صفحه هم می‌ماند. */
  const RX = /^d(0[1-9]|1[0-2])$/, SK = 'hakim.lab.fromLesson';
  let from = new URLSearchParams(location.search).get('from') || '';
  try { if (RX.test(from)) sessionStorage.setItem(SK, from); else { const nav = performance.getEntriesByType && performance.getEntriesByType('navigation')[0]; from = nav && nav.type === 'reload' ? sessionStorage.getItem(SK) || '' : ''; if (!from) sessionStorage.removeItem(SK); } } catch (e) {}
  const m = RX.exec(from); if(!m) return;
  const fa = String(+m[1]).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]);
  const st = document.createElement('style');
  st.textContent = 'a.lab-from-lesson{text-decoration:none;display:inline-flex;align-items:center;gap:.35rem}.lobby-back a.lab-from-lesson{margin-inline-start:.6rem}@media print{a.lab-from-lesson{display:none}}';
  document.head.appendChild(st);
  function link(cls){ const a = document.createElement('a'); a.className = cls + ' lab-from-lesson'; a.href = 'oloom5-d' + m[1] + '.html';
    a.innerHTML = '<span aria-hidden="true">📗</span> بازگشت به درس ' + fa + ' علوم'; a.setAttribute('aria-label', 'بازگشت به درس ' + fa + ' مدرسهٔ علوم'); return a; }
  function place(){
    const back = document.getElementById('lab-back'); if(back && back.parentNode) back.parentNode.insertBefore(link('btn teal small'), back.nextSibling);
    const lb = document.getElementById('lab-lobby-back'); if(lb && lb.parentNode) lb.parentNode.appendChild(link('btn teal small'));
  }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', place); else place();
}catch(e){} })();
