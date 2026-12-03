/* دکمه‌های «🔊 شنیدن…» ([data-hk-read-aloud="#منبع"]) — فقط با صدای آمادهٔ فارسی.
 * گفتار مرورگر (Web Speech) به کار نمی‌رود: فارسی را با لهجهٔ عربی و عددها را غلط می‌خواند.
 * کلید هر متن = FNV-1a روی textContentِ بدون فاصلهٔ منبع (همان readKey در tools/read-voice.cjs)؛
 * فایل: games/audio/read/<key>.mp3 ، فهرست کلیدهای موجود: js/hakim-read-clips.js (window.HakimReadClips).
 * اگر متنِ فعلیِ منبع صدای آماده نداشته باشد (مثلاً پیام تشویقِ لحظه‌ای)، دکمه پنهان می‌ماند.
 * صفحه‌هایی که متن را پس از نمایش قالب‌بندی می‌کنند (کسر طبقاتی و…) می‌توانند متن خام را در
 * data-hk-read-text روی خود دکمه بگذارند تا کلید از همان ساخته شود.
 * دکمه‌هایی با data-hk-read-seq (متن پویا با عددهای تصادفی، مثل حباب «چکش تقسیم»): اگر کل متن صدا نداشته باشد،
 * با js/hakim-read-seq.js به تکه‌های ثابت + عدد شکسته و تکه‌به‌تکه پخش می‌شود؛ اگر تکه‌ای صدا نداشته باشد، پنهان.
 */
(function(){
  'use strict';
  const selector='[data-hk-read-aloud]';
  const bound=new WeakSet();
  const me=document.currentScript&&document.currentScript.src;
  const base=me?new URL('../',me).href:new URL('../',location.href).href;
  let keys=null;              // Set کلیدهای موجود
  let nums=new Set();         // اتم‌های عدد موجود (games/audio/read/num)
  let audio=null, currentButton=null, activeKey='';

  function readKey(text){
    const s=String(text||'').replace(/\s+/g,'');
    let h=0x811c9dc5;
    for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,0x01000193)>>>0;}
    return ('0000000'+h.toString(16)).slice(-8);
  }
  function loadKeys(){
    if(keys)return;
    const numSet=()=>new Set(String(window.HakimReadNums||'').split(/\s+/).filter(Boolean));
    if(typeof window.HakimReadClips==='string'){keys=new Set(window.HakimReadClips.split(/\s+/).filter(Boolean));nums=numSet();return;}
    if(document.querySelector('script[data-hk-read-clips]'))return;
    const s=document.createElement('script');
    s.src=base+'js/hakim-read-clips.js';
    s.async=true;
    s.dataset.hkReadClips='1';
    s.onload=()=>{keys=new Set(String(window.HakimReadClips||'').split(/\s+/).filter(Boolean));nums=numSet();refresh();};
    s.onerror=()=>{keys=new Set();refresh();};
    (document.head||document.documentElement).appendChild(s);
  }
  function sourceOf(button){
    try{return document.querySelector(button.getAttribute('data-hk-read-aloud'));}catch(_e){return null;}
  }
  function keyOf(button){
    if(button.hasAttribute('data-hk-read-text'))return readKey(button.getAttribute('data-hk-read-text'));
    const source=sourceOf(button);
    return source?readKey(source.textContent):'';
  }
  // برنامهٔ پخش: {key} برای صدای کامل، یا {list} برای پخش تکه‌ای، یا null
  function planOf(button){
    if(!keys)return null;
    const key=keyOf(button);
    if(key&&keys.has(key))return {key};
    if(!button.hasAttribute('data-hk-read-seq')||button.hasAttribute('data-hk-read-text')||!window.HakimReadSeq)return null;
    const source=sourceOf(button);
    const list=source&&window.HakimReadSeq.plan(source,k=>keys.has(k),a=>nums.has(a));
    return list?{key,list}:null;
  }
  function label(button){return button.dataset.hkReadAloudLabel||'شنیدن توضیح';}
  function resetButton(button){
    if(!button)return;
    button.classList.remove('is-playing');
    button.setAttribute('aria-pressed','false');
    button.setAttribute('aria-label',label(button)+' با صدای حکیم');
    button.textContent=button.hasAttribute('data-hk-read-aloud-icon')?'🔊':'🔊 '+label(button);
  }
  function duck(on){try{const hc=window.HakimCompanion;if(hc&&hc.duckMusic)hc.duckMusic(on);}catch(_e){}}
  function stop(){
    if(audio){audio.onended=audio.onerror=null;try{audio.pause();}catch(_e){}}
    const b=currentButton;
    currentButton=null;activeKey='';
    resetButton(b);
    if(b)duck(false);
  }
  function play(button){
    const plan=planOf(button);
    if(!plan){refresh();return;}
    const key=plan.key;
    audio=audio||new Audio();
    audio.preload='auto';
    currentButton=button;activeKey=key;
    const stopLabel=button.dataset.hkReadAloudStop||'توقف خواندن';
    button.textContent=button.hasAttribute('data-hk-read-aloud-icon')?'⏹':'⏹ '+stopLabel;
    button.classList.add('is-playing');
    button.setAttribute('aria-label',stopLabel);
    button.setAttribute('aria-pressed','true');
    duck(true);
    const done=()=>{if(currentButton===button)stop();};
    const url=name=>base+'games/audio/read/'+name+'.mp3';
    const start=()=>{try{const p=audio.play();if(p&&p.catch)p.catch(done);}catch(_e){done();}};
    if(!plan.list){
      audio.onended=done;
      audio.onerror=done;
      audio.src=url(key);
      start();
      return;
    }
    // پخش تکه‌ای: هر تکه پس از پایان قبلی؛ تکهٔ بعدی از پیش بارگیری می‌شود تا مکث کوتاه بماند
    const list=plan.list;let i=0;
    const ahead=new Audio();ahead.preload='auto';
    const next=()=>{
      if(currentButton!==button)return;
      if(i>=list.length){done();return;}
      audio.src=url(list[i++]);
      if(i<list.length)ahead.src=url(list[i]);
      start();
    };
    audio.onended=next;
    audio.onerror=next;
    next();
  }
  function bind(button){
    if(bound.has(button))return;
    bound.add(button);
    button.type='button';
    if(!button.dataset.hkReadAloudLabel)button.dataset.hkReadAloudLabel='شنیدن توضیح';
    button.setAttribute('aria-pressed','false');
    button.addEventListener('click',()=>{
      if(currentButton===button){stop();return;}
      stop();
      play(button);
    });
  }
  function refresh(){
    loadKeys();
    document.querySelectorAll(selector).forEach(button=>{
      bind(button);
      const ok=!!planOf(button);
      if(button.hidden===ok)button.hidden=!ok;
      if(!ok&&currentButton===button)stop();
      else if(currentButton!==button&&button.getAttribute('aria-pressed')==='true')resetButton(button);
    });
  }
  let queued=false;
  function schedule(){
    if(queued)return;
    queued=true;
    (window.requestAnimationFrame||setTimeout)(()=>{queued=false;
      try{
        if(currentButton&&(!currentButton.isConnected||keyOf(currentButton)!==activeKey))stop();
        refresh();
      }catch(_e){/* صفحه بسته شده */}
    });
  }
  if(typeof MutationObserver==='function'&&document.body){
    new MutationObserver(schedule).observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['data-hk-read-text']});
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
  window.addEventListener('pagehide',stop);
  window.HakimReadAloud={refresh,stop,key:readKey};
  refresh();
})();
