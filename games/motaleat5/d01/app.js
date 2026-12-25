(() => {
  'use strict';
  const GAME_ID = 'motaleat5-d01';
  const teacher = window.MotaleatTeacherBridge.create(GAME_ID);
  teacher.mount();
  let quizStarted = 0, gameStarted = 0, filmStarted = 0;
  const P = JSON.parse(document.getElementById('lesson-payload').textContent);
  const LESSON = P.lesson;
  const SCENES = LESSON.scenes;
  const TL = Object.fromEntries(P.timeline.map(t => [t.id, t]));
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const fa = value => String(value).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]);
  const esc = value => String(value == null ? '' : value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  const audio = new Audio();
  const quizAudio = new Audio();
  let quizMediaToken = 0;
  audio.preload = 'auto'; quizAudio.preload = 'auto';

  const VISUAL = {
    s00:{image:'family',kind:'network',symbol:'🏠',beats:['👶','👪','🫶','🏫','💛']},
    s01:{image:'family',kind:'network',symbol:'👪',beats:['👶','👩‍👩‍👦','🏠','🤝','💛']},
    s02:{image:'classroom',kind:'dialogue',symbol:'🏫',beats:['🚪','🧑‍🏫','👂','💬','🤝']},
    s03:{image:'family',kind:'network',symbol:'🧭',beats:['⭕','👪','🧒','🧑‍🏫','💛']},
    s04:{image:'classroom',kind:'listening',symbol:'👂',beats:['🗣️','👂','👀','🤫','🔄']},
    s05:{image:'classroom',kind:'dialogue',symbol:'💬',beats:['🧑‍🎓','🗣️','👂','👀','✅']},
    s06:{image:'privacy',kind:'privacy',symbol:'🔒',beats:['📘','🚪','🛡️','🙋','🤝']},
    s07:{image:'phone',kind:'privacy',symbol:'📱',beats:['📩','🔒','🚫','🙋','🛡️']},
    s08:{image:'library',kind:'permission',symbol:'📚',beats:['📖','🙋','🤲','💬','✅']},
    s09:{image:'phone',kind:'timing',symbol:'☎️',beats:['👨‍👦','📞','🙏','⏸️','💬']},
    s10:{image:'bus',kind:'kindness',symbol:'🚌',beats:['🚌','🪑','🤲','🙂','💛']},
    s11:{image:'courtyard',kind:'empathy',symbol:'🤝',beats:['🏃','⚠️','🙏','❤️','🫶']},
    s12:{image:'courtyard',kind:'listening',symbol:'👂',beats:['😟','📖','👀','👂','💚']},
    s13:{image:'father',kind:'timing',symbol:'🕰️',beats:['⚽','🔧','⏰','💬','🤝']},
    s14:{image:'classroom',kind:'turn',symbol:'✋',beats:['❓','🙋','⏳','👂','🔄']},
    s15:{image:'phone',kind:'privacy',symbol:'🌐',beats:['🌐','❔','📱','🚫','🛡️']},
    s16:{image:'classroom',kind:'faces',symbol:'🙂',beats:['😨','🙈','😄','😮','😢','😠','😡']},
    s17:{image:'privacy',kind:'privacy',symbol:'🛡️',beats:['🧰','🙋','🚫','🔒','🤝']},
    s18:{image:'family',kind:'reflection',symbol:'🪞',beats:['🪞','👂','✋','✅','🌱']},
    s19:{image:'family',kind:'growth',symbol:'🌱',beats:['📝','🔎','⏳','🤝','🌿']},
    s20:{image:'classroom',kind:'gesture',symbol:'🙌',beats:['🤫','👐','📚','💡','🎭']},
    s21:{image:'family',kind:'summary',symbol:'✦',beats:['🤝','👂','🔒','🙌','🌟']}
  };
  const KIND_NAMES = {
    network:'پیوندها', dialogue:'گفت‌وگو', listening:'شنیدن و دیدن', privacy:'حریم امن',
    permission:'درخواست محترمانه', timing:'زمان مناسب', kindness:'مهربانی', empathy:'همدلی',
    turn:'رعایت نوبت', faces:'زبان چهره', reflection:'خودنگری', growth:'تصمیم تازه',
    gesture:'پیام بی‌کلام', summary:'جمع‌بندی'
  };
  const KIND_BEATS = {
    network:['🏠','👪','🧒','🏫','🤝','💛'], dialogue:['🗣️','👂','👀','⏳','🤝'],
    listening:['🗣️','👂','👀','🤫','💚'], privacy:['📱','🔒','🛡️','🙋','🚫'],
    permission:['📖','🙋','🤲','💬','✅'], timing:['💬','🕰️','⏸️','🙏','🔄'],
    kindness:['🪑','🤲','🙂','💛','🤝'], empathy:['⚠️','😟','🙏','❤️','🫶'],
    turn:['❓','✋','⏳','👂','🔄'], faces:['😨','🙈','😄','😮','😢','😠','😡'],
    reflection:['🪞','👂','✋','✅','🌱'], growth:['🔎','⏳','🤝','🌱','🌿'],
    gesture:['👐','📚','⚽','👋','💡'], summary:['🤝','👂','🔒','🙌','🌟']
  };

  const savedLesson=readStore();
  const state = {
    scene:0, playing:false, pauseHeld:false, releasedPause:false, autoStop:true, lessonFinished:false,
    seen:savedLesson.seen || {}, position:savedLesson.position || null, view:'story', game:null, gameRound:0, gameScore:0,
    selectedRelation:null, relationPlaced:{}, relationReasons:{}, quizIndex:-1, quizScore:0, quizAnswered:false,
    quizPromptReady:false, quizPause:0, quizLocked:false, quizAnswerPlayed:false, quizOptions:[], toastTimer:0
  };
  function readStore(){try{return JSON.parse(localStorage.getItem('motaleat5-d01-program-v1'))||{}}catch(_){return{}}}
  function saveStore(){try{localStorage.setItem('motaleat5-d01-program-v1',JSON.stringify({seen:state.seen,position:state.position,quizScore:state.quizScore,quizCount:state.quizIndex+1}));return true}catch(_){return false}}
  function validPosition(pos){
    if(!pos||typeof pos.scene!=='string'||!Number.isFinite(pos.time)||pos.time<0)return false;
    const scene=SCENES.find(s=>s.id===pos.scene),tl=TL[pos.scene];
    return !!scene&&!!tl&&pos.time<=(tl.adur||tl.dur||0)+1&&(pos.time>=2||scene.id!==SCENES[0].id);
  }
  const resumeCandidate=validPosition(state.position)?{...state.position}:null;
  let lastProgressSave=0;
  function savePosition(force=false){
    if(state.lessonFinished||!audio.src||!Number.isFinite(audio.currentTime))return;
    if(!force&&Date.now()-lastProgressSave<2000)return;
    state.position={scene:SCENES[state.scene].id,time:Math.max(0,audio.currentTime),held:!!state.pauseHeld};
    lastProgressSave=Date.now();saveStore();
  }
  function toast(text){const t=$('#toast');t.textContent=text;t.classList.add('on');clearTimeout(state.toastTimer);state.toastTimer=setTimeout(()=>t.classList.remove('on'),2300)}
  function timeText(n){n=Math.max(0,Math.floor(n||0));return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')}
  function sceneMeta(scene){return VISUAL[scene.id]||{image:'family',kind:'network',symbol:'✦',beats:['✦']}}
  function sceneIndex(id){return SCENES.findIndex(s=>s.id===id)}

  function renderStage(index){
    const scene=SCENES[index], v=sceneMeta(scene), stage=$('#stage');
    state.scene=index;
    $('#stageBg').src=P.images[v.image]||P.images.family;
    $('#stageBg').alt='';
    const bookAvailable=!!(scene.img&&P.bookImages?.[scene.img]);
    $('#bookButton').hidden=!bookAvailable;
    if($('#bookDialog').open)$('#bookDialog').close();
    $('#stage').dataset.kind=v.kind;
    $('#stage').dataset.scene=scene.id;
    $('#stage').classList.add('storyboard-on');
    $('#stageSection').textContent=KIND_NAMES[v.kind]||'روایت';
    $('#stagePage').textContent='صفحهٔ '+fa(scene.page||2);
    $('#sceneTitle').textContent=scene.name;
    $('#filmSceneHeader').textContent=scene.name;
    $('#filmReferenceTitle').textContent=scene.name;
    $('#sceneSub').textContent='روایت صوتی و پویانمایی هم‌زمان';
    $('#sceneCounter').textContent=fa(index+1).padStart(2,'۰')+' / '+fa(SCENES.length);
    $('#stageConcept').innerHTML=`<img class="story-setting" src="${P.images[v.image]||P.images.family}" alt="" draggable="false">${window.MotaleatStoryboard.render(scene.id)}`;
    if(window.MotaleatStoryboard)window.MotaleatStoryboard.setStep($('#stageConcept'),0);
    const firstSpoken=(scene.beats||[]).find(beat=>beat.s)?.s||'';
    $('#filmReferenceText').textContent=firstSpoken;
    $('#referenceHistory').innerHTML='';
    $('#referenceHistory').dataset.beat='0';
    $('#filmSubtitle').textContent=firstSpoken;
    const beats=v.beats||KIND_BEATS[v.kind]||['✦'];
    $('#stageBeat').innerHTML='<div class="beat-track">'+beats.map((x,i)=>`<span class="beat-pip${i===0?' on':''}" data-beat="${i}" aria-hidden="true">${x}</span>`).join('')+'</div>';
    $('#stage').classList.remove('playing');
    $('#thinkingOverlay').hidden=true;
    $('#startOverlay').hidden=state.seen[scene.id]||index!==0;
    $('#audioError').hidden=true;
    updateRail(); updateProgress(); updateControls();
  }
  function setBeat(index){
    const v=sceneMeta(SCENES[state.scene]);
    const beatTrack=$('#stageBeat');
    $$('.beat-pip',beatTrack).forEach((e,i)=>e.classList.toggle('on',i===index));
    const cueCount=TL[SCENES[state.scene].id]?.cues?.length||1;
    const sceneId=SCENES[state.scene].id;
    const sceneCues={s00:[0,1,3],s03:[1,1,2,3,4,4],s18:[0,0,1,2,3,4],s21:[0,2,4]};
    const mapped=sceneCues[sceneId];
    const storyStep=mapped?mapped[clamp(index,0,mapped.length-1)]:(cueCount>1?Math.round(clamp(index,0,cueCount-1)*4/(cueCount-1)):0);
    const spoken=(SCENES[state.scene].beats||[]).filter(beat=>beat.s);
    const line=spoken[clamp(index,0,Math.max(0,spoken.length-1))]?.s||'';
    if($('#filmReferenceText').textContent!==line)$('#filmReferenceText').textContent=line;
    const history=$('#referenceHistory');
    if(history.dataset.beat!==String(index)){
      history.innerHTML=spoken.slice(Math.max(0,index-2),index).map(beat=>`<p>${esc(beat.s)}</p>`).join('');
      history.dataset.beat=String(index);
    }
    if($('#filmSubtitle').textContent!==line)$('#filmSubtitle').textContent=line;
    if(window.MotaleatStoryboard)window.MotaleatStoryboard.setStep($('#stageConcept'),storyStep);
  }
  function updateRail(){
    $$('.scene-thumb').forEach((b,i)=>{b.classList.toggle('active',i===state.scene);b.classList.toggle('seen',!!state.seen[SCENES[i].id]);});
  }
  function updateProgress(){
    const qScenes=SCENES.filter(s=>!s.card); const seen=qScenes.filter(s=>state.seen[s.id]).length;
    $('#lessonProgressText').textContent=fa(seen)+' از '+fa(qScenes.length);
    $('#lessonProgressBar').style.width=(100*seen/qScenes.length)+'%';
  }
  function updateControls(){
    $('#playIcon').textContent=state.playing?'❚❚':'▶';
    $('#playLabel').textContent=state.playing?'توقف':'پخش';
    $('#questionStop').setAttribute('aria-pressed',String(state.autoStop));
    $('#questionStop').textContent=state.autoStop?'؟ مکث پرسش':'؟ مکث خاموش';
    $('#stage').classList.toggle('playing',state.playing);
  }
  function buildRail(){
    const rail=$('#sceneRail');
    rail.innerHTML=SCENES.map((s,i)=>{
      const v=sceneMeta(s);
      return `<button type="button" class="scene-thumb" data-scene-index="${i}" aria-label="رفتن به صحنهٔ ${fa(i+1)}: ${esc(s.name)}" title="${esc(s.name)}"><span class="thumb-num" aria-hidden="true">${fa(i+1)}</span><span class="thumb-copy"><b class="thumb-name">${esc(s.name)}</b><small>صفحهٔ ${fa(s.page||2)} کتاب</small></span></button>`;
    }).join('');
    rail.addEventListener('click',e=>{const b=e.target.closest('[data-scene-index]');if(b)goScene(Number(b.dataset.sceneIndex),false)});
  }
  function setView(view){
    if(view!==state.view){savePosition(true);audio.pause();quizAudio.pause();state.playing=false;updateControls();}
    state.view=view;
    $$('.view').forEach(el=>el.classList.toggle('active',el.id==='view-'+view));
    $$('.nav-tab').forEach(b=>{const on=b.dataset.view===view;b.classList.toggle('active',on);b.setAttribute('aria-selected',String(on));});
    if(view==='review')buildReview();
    if(view==='answers')buildAnswers();
  }
  function markSeen(index){const id=SCENES[index].id;state.seen[id]=1;saveStore();updateRail();updateProgress();}
  function goScene(index,autoplay=false){
    index=clamp(index,0,SCENES.length-1);
    savePosition(true);audio.pause(); state.playing=false;state.pauseHeld=false;state.releasedPause=false;state.lessonFinished=false;renderStage(index);
    audio.src=P.audio[SCENES[index].id];audio.currentTime=0;
    $('#seekBar').value=0;$('#timeLabel').textContent='۰۰:۰۰';
    if(autoplay)playLesson();
  }
  async function playLesson(){
    if(!filmStarted)filmStarted=Date.now();
    const s=SCENES[state.scene];
    if(!audio.src)audio.src=P.audio[s.id];
    if(state.lessonFinished){state.lessonFinished=false;state.releasedPause=false;try{audio.currentTime=0}catch(_){}}
    if(state.pauseHeld){resumeLesson();return;}
    try{await audio.play();state.playing=true;$('#startOverlay').hidden=true;$('#audioError').hidden=true;updateControls();}
    catch(_){state.playing=false;$('#audioError').hidden=false;updateControls();}
  }
  function toggleLesson(){if(state.playing){savePosition(true);audio.pause();state.playing=false;updateControls()}else playLesson()}
  function pauseForQuestion(pause){
    state.pauseHeld=true;state.playing=false;audio.pause();
    try{audio.currentTime=Math.max(0,pause.t)}catch(_){}
    $('#thinkingQuestion').textContent=pause.q||'به پرسش این صحنه فکر کن؛ بعد ادامه بده.';
    $('#thinkingOverlay').hidden=false;$('#startOverlay').hidden=true;savePosition(true);updateControls();
  }
  async function resumeLesson(){
    const pause=TL[SCENES[state.scene].id]?.pauses?.[0];
    state.pauseHeld=false;state.releasedPause=true;$('#thinkingOverlay').hidden=true;
    if(pause&&audio.currentTime<=pause.t+.1){try{audio.currentTime=pause.t+.2}catch(_){}}
    await playLesson();
  }
  function onLessonTime(){
    const tl=TL[SCENES[state.scene].id]; if(!tl)return;
    const t=audio.currentTime||0;
    let b=0; for(let i=0;i<tl.cues.length;i++)if(t>=tl.cues[i])b=i;
    setBeat(b);
    if(window.MotaleatStoryboard?.setTime)window.MotaleatStoryboard.setTime($('#stageConcept'),t);
    const dur=Number.isFinite(audio.duration)&&audio.duration>0?audio.duration:(tl.adur||tl.dur||1);
    $('#seekBar').value=String(Math.min(100,100*t/dur));$('#timeLabel').textContent=timeText(t);
    const pause=tl.pauses&&tl.pauses[0];
    if(state.autoStop&&pause&&!state.pauseHeld&&!state.releasedPause&&t>=pause.t){pauseForQuestion(pause);}
    else savePosition();
  }
  audio.addEventListener('timeupdate',onLessonTime);
  window.addEventListener('pagehide',()=>savePosition(true));
  let actionFrame = 0;
  function syncStoryAction(){
    actionFrame=0;
    if(audio.paused || state.view!=='story')return;
    if(window.MotaleatStoryboard?.setTime)window.MotaleatStoryboard.setTime($('#stageConcept'),audio.currentTime);
    actionFrame=requestAnimationFrame(syncStoryAction);
  }
  audio.addEventListener('play',()=>{state.playing=true;updateControls();if(!actionFrame)actionFrame=requestAnimationFrame(syncStoryAction)});
  audio.addEventListener('pause',()=>{state.playing=false;updateControls();if(actionFrame){cancelAnimationFrame(actionFrame);actionFrame=0}});
  audio.addEventListener('error',()=>{if(state.view==='story')$('#audioError').hidden=false});
  audio.addEventListener('ended',()=>{
    markSeen(state.scene);
    if(state.scene<SCENES.length-1){goScene(state.scene+1,true)}
    else{state.playing=false;state.lessonFinished=true;state.position=null;saveStore();updateControls();teacher.stage({stage:'فیلم درس',stageId:'film',solved:Object.keys(state.seen).length,total:SCENES.length,stars:Math.ceil(Object.keys(state.seen).length/SCENES.length*3),durationSec:(Date.now()-(filmStarted||Date.now()))/1000,startedAt:filmStarted||Date.now()});toast('روایت درس به پایان رسید');}
  });
  function seekLesson(target){
    if(!audio.src)audio.src=P.audio[SCENES[state.scene].id];
    const tl=TL[SCENES[state.scene].id],dur=Number.isFinite(audio.duration)&&audio.duration>0?audio.duration:(tl?.adur||tl?.dur||1);
    const time=clamp(target,0,Math.max(0,dur-.05));
    state.pauseHeld=false;state.lessonFinished=false;$('#thinkingOverlay').hidden=true;
    state.releasedPause=!!tl?.pauses?.[0]&&time>=tl.pauses[0].t;
    try{audio.currentTime=time;onLessonTime();savePosition(true)}catch(_){}
  }
  function updateProgressSlider(){
    const dur=Number.isFinite(audio.duration)&&audio.duration>0?audio.duration:(TL[SCENES[state.scene].id]?.adur||1);
    seekLesson(dur*(Number($('#seekBar').value)/100));
  }
  function buildReview(){
    const grid=$('#reviewGrid');
    const items=SCENES.filter(s=>!s.card);
    grid.innerHTML=items.map(s=>{
      const v=sceneMeta(s),i=sceneIndex(s.id);
      return `<button class="review-card" type="button" data-review="${i}" aria-label="شنیدن دوباره: ${esc(s.name)}" title="${esc(s.name)}"><img src="${P.images[v.image]}" alt="" loading="lazy"><span class="review-icon" aria-hidden="true">${v.symbol}</span><span class="review-play" aria-hidden="true">▶</span><span class="review-name">${esc(s.name)}</span></button>`;
    }).join('');
  }
  function answerMarkup(value){
    if(Array.isArray(value))return `<ul>${value.map(item=>`<li>${esc(item)}</li>`).join('')}</ul>`;
    if(typeof value==='string')return `<p>${esc(value)}</p>`;
    return '';
  }
  function buildAnswers(){
    const grid=$('#answerGrid');
    const rows=[];
    SCENES.forEach((scene,index)=>{
      const answerBeats=(scene.beats||[]).filter(beat=>beat&&(beat.a||beat.b));
      if(!answerBeats.length)return;
      const v=sceneMeta(scene);
      rows.push(`<article class="answer-card"><div class="answer-art"><img src="${P.images[v.image]}" alt="" loading="lazy"><span class="answer-icon" aria-hidden="true">${v.symbol}</span><button class="answer-go" type="button" data-answer-scene="${index}">دیدن صحنهٔ روایت</button></div><div class="answer-body"><small>صفحهٔ ${fa(scene.page||'')} · پاسخ نمونه</small><h2>${esc(scene.name)}</h2><div class="answer-content">${answerBeats.map(beat=>answerMarkup(beat.b)+answerMarkup(beat.a)).join('')}</div><div class="answer-note">پاسخ‌های شخصی و مشاهده‌ای می‌توانند با تجربهٔ تو فرق داشته باشند.</div></div></article>`);
    });
    grid.innerHTML=rows.join('')||'<div class="answer-empty">پاسخ‌نامه برای این درس آماده نشده است.</div>';
  }
  $('#reviewGrid').addEventListener('click',e=>{const b=e.target.closest('[data-review]');if(!b)return;setView('story');goScene(Number(b.dataset.review),true)});
  $('#answerGrid').addEventListener('click',e=>{const b=e.target.closest('[data-answer-scene]');if(!b)return;const index=Number(b.dataset.answerScene);setView('story');goScene(index,true)});
  if(resumeCandidate){
    const savedScene=SCENES[sceneIndex(resumeCandidate.scene)];
    $('#resumeDescription').textContent='آخرین بخش دیده‌شده: '+savedScene.name+' · '+fa(timeText(resumeCandidate.time));
    $('#resumeBanner').hidden=false;
  }
  $('#resumePrevious').addEventListener('click',()=>{
    if(!resumeCandidate)return;
    const i=sceneIndex(resumeCandidate.scene),pause=TL[resumeCandidate.scene]?.pauses?.[0];
    goScene(i,false);$('#resumeBanner').hidden=true;
    try{audio.currentTime=resumeCandidate.time}catch(_){}
    state.releasedPause=!!pause&&resumeCandidate.time>=pause.t&&!resumeCandidate.held;
    if(pause&&resumeCandidate.held){pauseForQuestion(pause);onLessonTime()}
    else{onLessonTime();playLesson()}
  });
  $('#startOverlay').addEventListener('click',()=>{if(state.scene!==0)goScene(0,false);$('#resumeBanner').hidden=true;playLesson()});
  $('#playButton').addEventListener('click',toggleLesson);
  $('#continueButton').addEventListener('click',resumeLesson);
  $('#prevButton').addEventListener('click',()=>goScene(state.scene-1,state.playing));
  $('#nextButton').addEventListener('click',()=>goScene(state.scene+1,state.playing));
  $('#seekBar').addEventListener('input',updateProgressSlider);
  $('#questionStop').addEventListener('click',()=>{state.autoStop=!state.autoStop;if(!state.autoStop&&state.pauseHeld)resumeLesson();updateControls()});
  $('#subtitleToggle').addEventListener('click',()=>{const subtitle=$('#filmSubtitle');subtitle.hidden=!subtitle.hidden;$('#subtitleToggle').setAttribute('aria-pressed',String(!subtitle.hidden))});
  const rates=[1,1.25,1.5,0.75];let rateIndex=0;
  $('#rateButton').addEventListener('click',()=>{rateIndex=(rateIndex+1)%rates.length;audio.playbackRate=rates[rateIndex];$('#rateButton').textContent='سرعت: '+fa(rates[rateIndex])+'×';$('#rateButton').setAttribute('aria-label','سرعت پخش '+fa(rates[rateIndex])+' برابر')});
  $('#bookButton').addEventListener('click',()=>{
    const scene=SCENES[state.scene],src=scene.img&&P.bookImages?.[scene.img];if(!src)return;
    if(state.playing){savePosition(true);audio.pause();state.playing=false;updateControls()}
    $('#bookTitle').textContent='تصویر کتاب · صفحهٔ '+fa(scene.page||'');
    $('#bookImage').src=src;$('#bookImage').alt='تصویر کتاب برای '+scene.name+'، صفحهٔ '+fa(scene.page||'');
    const dialog=$('#bookDialog');if(!dialog.open){dialog.showModal();$('#bookClose').focus()}
  });
  $('#bookClose').addEventListener('click',()=>$('#bookDialog').close());
  $('#fullButton').addEventListener('click',async()=>{try{if(!document.fullscreenElement)await $('#stage').requestFullscreen();else await document.exitFullscreen()}catch(_){toast('تمام‌صفحه در این مرورگر در دسترس نیست')}});
  const THEME_KEY='hakim-social-program-theme';
  function applyProgramTheme(night){
    document.documentElement.dataset.theme=night?'night':'light';
    const meta=document.querySelector('meta[name="theme-color"]');if(meta)meta.content=night?'#101c2f':'#2b59c3';
    const button=$('#themeToggle');button.setAttribute('aria-pressed',String(night));
    button.setAttribute('aria-label',night?'روشن کردن حالت روز':'روشن کردن حالت شب');
    button.innerHTML=night?'☀ <span>حالت روز</span>':'☾ <span>حالت شب</span>';
  }
  let storedTheme='';try{storedTheme=localStorage.getItem(THEME_KEY)||''}catch(_){}
  applyProgramTheme(storedTheme==='night');
  $('#themeToggle').addEventListener('click',()=>{const night=document.documentElement.dataset.theme!=='night';applyProgramTheme(night);try{localStorage.setItem(THEME_KEY,night?'night':'light')}catch(_){} });
  $('#motionToggle').addEventListener('click',()=>{const on=document.documentElement.classList.toggle('reduce-motion');$('#motionToggle').setAttribute('aria-label',on?'روشن کردن حرکت تصویر':'کم کردن حرکت تصویر');$('#motionToggle').title=on?'حرکت کمتر روشن است':'حرکت معمولی';toast(on?'حرکت تصویر کمتر شد':'حرکت تصویر معمولی شد')});
  $$('.nav-tab').forEach(b=>b.addEventListener('click',()=>setView(b.dataset.view)));
  $$('[data-view-jump]').forEach(b=>b.addEventListener('click',()=>setView(b.dataset.viewJump)));
  document.addEventListener('keydown',e=>{
    if(e.target.matches('input,textarea,button'))return;
    if(e.code==='Space'&&state.view==='story'){e.preventDefault();toggleLesson()}
    if(e.key==='ArrowRight'&&state.view==='story'){e.preventDefault();seekLesson((audio.currentTime||0)+5)}
    if(e.key==='ArrowLeft'&&state.view==='story'){e.preventDefault();seekLesson((audio.currentTime||0)-5)}
    if(e.key.toLowerCase()==='f'&&state.view==='story')$('#fullButton').click();
  });

  /* Four lesson games: one open-ended relationship map and three visually checked challenges. */
  const GAME_CARDS=[
    {id:'rings',title:'نقشهٔ رابطه‌ها',sub:'آدم‌های مهم زندگی‌ات را در حلقه‌ها بچین.',icon:'🧭',image:'family'},
    {id:'dialogue',title:'گفت‌وگوی خوب',sub:'به نشانه‌های شنونده و گوینده دقت کن.',icon:'💬',image:'classroom'},
    {id:'privacy',title:'حریم امن',sub:'اجازه، احترام و اطلاعات شخصی.',icon:'🔒',image:'privacy'},
    {id:'signals',title:'چهره و اشاره',sub:'احساس و پیام بی‌کلام را پیدا کن.',icon:'🎭',image:'library'},
    {id:'worksheet',title:'کاربرگهٔ خودارزیابی',sub:'رفتارهای ارتباطی خودت را با صداقت مرور کن.',icon:'✎',image:'classroom'}
  ];
  const RELATIONS=[{icon:'👪',label:'خانواده'},{icon:'🧑‍🏫',label:'آموزگار'},{icon:'🧒',label:'دوست'},{icon:'🏘️',label:'همسایه'},{icon:'👵',label:'خویشاوند'}];
  const DIALOGUE=[
    {prompt:'شنونده به گوینده نگاه می‌کند و می‌گذارد حرفش تمام شود.',icon:'👀',scene:'s04',correct:0},
    {prompt:'شنونده وسط گفت‌وگو سرگرم تلفن خودش می‌شود.',icon:'📱',scene:'s12',correct:1},
    {prompt:'گوینده روشن و با صدای مناسب صحبت می‌کند.',icon:'🗣️',scene:'s04',correct:0},
    {prompt:'یک دانش‌آموز پیش از تمام شدن حرف سوسن، جواب می‌دهد.',icon:'🙋',scene:'s14',correct:1},
    {prompt:'برای گفت‌وگو زمانی را انتخاب می‌کنیم که طرف مقابل فرصت دارد.',icon:'🕰️',scene:'s13',correct:0},
    {prompt:'هنگام حرف زدن، فقط به یک موضوع می‌پردازیم و نوبت را رعایت می‌کنیم.',icon:'🔄',scene:'s18',correct:0}
  ];
  const PRIVACY=[
    {prompt:'پیش از برداشتن وسیلهٔ دیگری، اجازه می‌گیریم.',icon:'✋',scene:'s06',correct:0},
    {prompt:'عکس خصوصی دوست را بدون اجازه برای دیگران می‌فرستیم.',icon:'📸',scene:'s07',correct:1},
    {prompt:'نشانی خانه را به کسی که در اینترنت نمی‌شناسیم می‌دهیم.',icon:'📍',scene:'s15',correct:1},
    {prompt:'پیش از ورود به اتاق، در می‌زنیم و منتظر اجازه می‌مانیم.',icon:'🚪',scene:'s06',correct:0},
    {prompt:'پیام خصوصی دیگری را بدون اجازه می‌خوانیم.',icon:'📩',scene:'s07',correct:1},
    {prompt:'اگر فرد ناشناس اطلاعات خواست، از بزرگ‌تر مورد اعتماد کمک می‌گیریم.',icon:'🧑‍🧑‍🧒',scene:'s15',correct:0}
  ];
  const SIGNALS=[
    {prompt:'کدام چهره شادی را نشان می‌دهد؟',icon:'🎭',scene:'s16',correct:0,options:[['😄','شادی'],['😢','اندوه'],['😠','عصبانیت']]},
    {prompt:'کدام چهره تعجّب را نشان می‌دهد؟',icon:'😮',scene:'s16',correct:1,options:[['😨','ترس'],['😮','تعجّب'],['🙈','خجالت']]},
    {prompt:'کسی بی‌آنکه کلمه‌ای بگوید، کتاب خواندن را نمایش می‌دهد. پیام او چیست؟',icon:'📚',scene:'s20',correct:2,options:[['⚽','بازی فوتبال'],['👋','سلام کردن'],['📖','کتاب خواندن']]},
    {prompt:'برای فهمیدن احساس دوست، به چه چیزی دقت می‌کنیم؟',icon:'👀',scene:'s16',correct:0,options:[['🙂','حالت چهره'],['📱','تلفن همراه'],['🪑','جای نشستن']]},
    {prompt:'پیام بی‌کلام با چه چیزی منتقل می‌شود؟',icon:'🙌',scene:'s20',correct:1,options:[['📣','فقط صدای بلند'],['👐','حرکت و حالت چهره'],['📝','نوشتن روی کاغذ']]}
  ];
  function renderGameCards(){
    $('#gameGrid').innerHTML=GAME_CARDS.map((g,i)=>`<button class="game-card" type="button" data-game="${g.id}" aria-label="شروع بازی: ${esc(g.title)}"><img src="${P.images[g.image]}" alt="" loading="lazy"><span class="game-card-content"><i class="game-card-icon" aria-hidden="true">${fa(i+1)}</i><b>${esc(g.title)}</b><small>${esc(g.sub)}</small></span><span class="game-card-arrow" aria-hidden="true">←</span></button>`).join('');
  }
  function openGame(id){
    gameStarted=Date.now();
    state.game=id;state.gameRound=0;state.gameScore=0;state.selectedRelation=null;state.relationPlaced={};
    $('#gameBoard').hidden=false;$('#gameGrid').hidden=true;
    const g=GAME_CARDS.find(x=>x.id===id);$('#gameTitle').textContent=g?.title||'بازی';
    $('#gameKicker').textContent='مأموریت تصویری';
    $('#gameBoard').scrollIntoView({behavior:document.documentElement.classList.contains('reduce-motion')?'auto':'smooth',block:'start'});
    if(id==='rings'){loadRings();renderRings()}else if(id==='worksheet')renderWorksheet();else renderRoundGame();
  }
  function closeGame(){state.game=null;$('#gameBoard').hidden=true;$('#gameGrid').hidden=false}
  const SELF_ITEMS=[
    'وقتی به صحبت‌های کسی گوش می‌کنم، به او نگاه می‌کنم.',
    'حرف او را قطع نمی‌کنم و صبر می‌کنم تا حرفش تمام شود.',
    'با دقت گوش می‌کنم و حواسم جای دیگری نیست.',
    'در گفت‌وگوی گروهی نوبت را رعایت می‌کنم.',
    'با صدای مناسب، نه خیلی بلند و نه خیلی آهسته، صحبت می‌کنم.',
    'فقط دربارهٔ یک موضوع صحبت می‌کنم و از این شاخه به آن شاخه نمی‌پرم.',
    'موقع صحبت کردن به شنونده‌ها نگاه می‌کنم.',
    'منظورم را روشن و واضح بیان می‌کنم.',
    'در مورد زندگی شخصی دیگران کنجکاوی نمی‌کنم.',
    'هنگام درخواست از کلمه‌هایی چون لطفاً و خواهش می‌کنم استفاده می‌کنم.'
  ];
  const WORKSHEET_KEY='motaleat5-d01-self-assessment-v1';
  function readWorksheet(){try{const value=JSON.parse(localStorage.getItem(WORKSHEET_KEY)||'{}');return value&&typeof value==='object'?value:{}}catch(_){return{}}}
  function renderWorksheet(){
    const saved=readWorksheet(),answers=Array.isArray(saved.answers)?saved.answers:[];
    $('#gameKicker').textContent='کاربرگهٔ شمارهٔ ۱';
    $('#gameBoardBody').innerHTML=`<div class="self-sheet"><p class="self-intro">با صداقت دربارهٔ رفتار خودت انتخاب کن؛ این فعالیت نمره ندارد و پاسخ‌ها فقط روی همین دستگاه می‌مانند.</p><div class="self-list">${SELF_ITEMS.map((item,i)=>`<fieldset class="self-item"><legend><span>${fa(i+1)}</span>${esc(item)}</legend><div class="self-options"><label><input type="radio" name="self-${i}" value="yes" ${answers[i]==='yes'?'checked':''}> بلی</label><label><input type="radio" name="self-${i}" value="notyet" ${answers[i]==='notyet'?'checked':''}> هنوز نه</label></div></fieldset>`).join('')}</div><label class="self-decision" for="selfDecision">برای یکی از پاسخ‌های «هنوز نه» چه تصمیمی می‌گیری؟</label><textarea id="selfDecision" rows="3" maxlength="500" placeholder="برای نمونه: صبر می‌کنم حرف دوستم تمام شود.">${esc(typeof saved.decision==='string'?saved.decision:'')}</textarea><p class="self-save" id="selfSave" role="status">پاسخ‌ها روی همین دستگاه ذخیره می‌شوند.</p><button type="button" class="control-button" id="selfClear">پاک کردن پاسخ‌های کاربرگه</button></div>`;
    function updateCount(){const count=$$('.self-list input:checked').length;$('#gameRound').textContent=fa(count)+' / '+fa(SELF_ITEMS.length)}
    function saveWorksheet(){
      const next=SELF_ITEMS.map((_,i)=>$(`input[name="self-${i}"]:checked`,$('#gameBoardBody'))?.value||'');
      try{localStorage.setItem(WORKSHEET_KEY,JSON.stringify({answers:next,decision:$('#selfDecision').value}));$('#selfSave').textContent='پاسخ‌ها روی همین دستگاه ذخیره شدند.'}catch(_){$('#selfSave').textContent='ذخیره‌سازی در این مرورگر در دسترس نیست.'}
      updateCount();
    }
    $$('.self-list input',$('#gameBoardBody')).forEach(input=>input.addEventListener('change',saveWorksheet));
    $('#selfDecision').addEventListener('input',saveWorksheet);
    $('#selfClear').addEventListener('click',()=>{try{localStorage.removeItem(WORKSHEET_KEY)}catch(_){}renderWorksheet()});
    updateCount();
  }
  const RINGS_KEY='motaleat5-d01-relations-v1';
  function loadRings(){
    state.relationPlaced={};state.relationReasons={};
    try{const saved=JSON.parse(localStorage.getItem(RINGS_KEY)||'{}');for(let i=0;i<RELATIONS.length;i++){
      if(['inner','middle','outer'].includes(saved.placed?.[i]))state.relationPlaced[i]=saved.placed[i];
      if(typeof saved.reasons?.[i]==='string')state.relationReasons[i]=saved.reasons[i].slice(0,200);
    }}catch(_){}
  }
  function saveRings(){try{localStorage.setItem(RINGS_KEY,JSON.stringify({placed:state.relationPlaced,reasons:state.relationReasons}));return true}catch(_){return false}}
  function renderRings(){
    const placed=state.relationPlaced;const n=Object.keys(placed).length;
    $('#gameRound').textContent=fa(n)+' / '+fa(RELATIONS.length);
    const positions={inner:[],middle:[],outer:[]};Object.entries(placed).forEach(([idx,zone])=>positions[zone].push(Number(idx)));
    let chips='';
    for(const zone of ['outer','middle','inner']){
      const list=positions[zone],r=zone==='inner'?8:zone==='middle'?27:zone==='outer'?43:0;
      list.forEach((idx,j)=>{const angle=(-90+(360/list.length)*j)*Math.PI/180;const x=50+Math.cos(angle)*r,y=50+Math.sin(angle)*r;chips+=`<span class="ring-placed" style="left:${x}%;top:${y}%" title="${esc(RELATIONS[idx].label)}" aria-label="${esc(RELATIONS[idx].label)}">${RELATIONS[idx].icon}</span>`});
    }
    const bank=RELATIONS.map((r,i)=>`<button type="button" class="relation-chip${state.selectedRelation===i?' selected':''}${placed[i]?' used':''}" data-rel="${i}" aria-pressed="${state.selectedRelation===i}" aria-label="انتخاب ${esc(r.label)}"><i aria-hidden="true">${r.icon}</i><span>${esc(r.label)}</span></button>`).join('');
    const done=n===RELATIONS.length;
    const reasons=Object.keys(placed).map(key=>{const i=Number(key);return `<label class="ring-reason"><span>${esc(RELATIONS[i].label)} برای من مهم است چون:</span><input type="text" data-reason="${i}" maxlength="200" value="${esc(state.relationReasons[i]||'')}" placeholder="دلیل خودت را بنویس"></label>`}).join('');
    $('#gameBoardBody').innerHTML=`<p class="game-prompt">آدم‌های مهم زندگی‌ات را از نزدیک‌ترین حلقه تا دورترها بچین.</p><p class="game-instruction">جواب درستِ یکسانی برای همه نیست؛ این نقشه مال توست. پاسخ‌ها فقط روی همین دستگاه ذخیره می‌شوند.</p><div class="ring-layout"><div class="rings-board" aria-label="سه حلقهٔ نزدیک، میانی و دور"><button class="ring-zone" type="button" data-zone="outer" aria-label="قرار دادن در حلقهٔ بیرونی"></button><button class="ring-zone" type="button" data-zone="middle" aria-label="قرار دادن در حلقهٔ میانی"></button><button class="ring-zone" type="button" data-zone="inner" aria-label="قرار دادن در حلقهٔ نزدیک"></button><span class="ring-zone-label outer" aria-hidden="true">آشنایی گسترده</span><span class="ring-zone-label middle" aria-hidden="true">پیوند نزدیک</span><span class="ring-zone-label inner" aria-hidden="true">خیلی نزدیک</span><span class="ring-center" aria-hidden="true">🧒</span><div class="ring-items">${chips}</div></div><div class="relation-bank">${bank}${done?'<div class="game-feedback"><span class="feedback-mark">🌟</span><span>نقشهٔ ارتباط تو ساخته شد.</span></div>':'<button type="button" class="control-button soft ring-finish" data-finish-ring>تمام شد؛ ببین نقشه‌ات را <span aria-hidden="true">←</span></button>'}</div></div>${n?`<div class="ring-reasons"><h3>چرا این ارتباط‌ها برای تو مهم‌اند؟</h3><p>اگر دوست داشتی، دلیل هر انتخاب را بنویس.</p>${reasons}<p class="ring-save" id="ringSave" role="status">نقشه روی همین دستگاه می‌ماند.</p><button class="control-button" type="button" id="ringClear">پاک کردن نقشه</button></div>`:''}`;
    $$('.relation-chip',$('#gameBoardBody')).forEach(b=>b.addEventListener('click',()=>{state.selectedRelation=Number(b.dataset.rel);renderRings()}));
    $$('.ring-zone',$('#gameBoardBody')).forEach(b=>b.addEventListener('click',()=>{
      if(state.selectedRelation==null){toast('اول یکی از آدم‌های مهم را انتخاب کن');return}
      state.relationPlaced[state.selectedRelation]=b.dataset.zone;state.selectedRelation=null;if(!saveRings())toast('ذخیره‌سازی نقشه در دسترس نیست');
      if(Object.keys(state.relationPlaced).length===RELATIONS.length){teacher.stage({stage:'فعالیت نقشهٔ ارتباط',stageId:'rings',solved:RELATIONS.length,total:RELATIONS.length,stars:3,durationSec:(Date.now()-gameStarted)/1000,startedAt:gameStarted});}
      renderRings();
    }));
    $$('[data-reason]',$('#gameBoardBody')).forEach(input=>input.addEventListener('input',()=>{state.relationReasons[input.dataset.reason]=input.value;$('#ringSave').textContent=saveRings()?'نقشه روی همین دستگاه ذخیره شد.':'ذخیره‌سازی در این مرورگر در دسترس نیست.'}));
    const clear=$('#ringClear');if(clear)clear.addEventListener('click',()=>{state.relationPlaced={};state.relationReasons={};state.selectedRelation=null;try{localStorage.removeItem(RINGS_KEY)}catch(_){}renderRings()});
    const finish=$('[data-finish-ring]',$('#gameBoardBody'));if(finish)finish.addEventListener('click',()=>{if(n<RELATIONS.length){toast('همهٔ کارت‌ها را در حلقه‌ها بگذار');return}renderRings()});
  }
  function roundData(){return state.game==='dialogue'?DIALOGUE:state.game==='privacy'?PRIVACY:SIGNALS}
  function renderRoundGame(){
    const list=roundData(),q=list[state.gameRound];
    if(!q){renderGameEnd();return}
    teacher.taskStart();
    $('#gameRound').textContent=fa(state.gameRound+1)+' / '+fa(list.length);
    const image=sceneMeta(SCENES[sceneIndex(q.scene)]||SCENES[0]).image;
    let choices;
    if(state.game==='signals')choices=q.options.map((o,i)=>({icon:o[0],label:o[1],correct:i===q.correct}));
    else choices=[{icon:'🛡️',label:state.game==='dialogue'?'رعایت می‌شود':'با اجازه و احترام',correct:q.correct===0},{icon:'⚠️',label:state.game==='dialogue'?'رعایت نمی‌شود':'بدون اجازه',correct:q.correct===1}];
    $('#gameBoardBody').innerHTML=`<div class="game-visual"><img src="${P.images[image]}" alt=""><div class="game-visual-overlay"><span>${q.icon}</span><i class="float-dot"></i><i class="float-dot"></i></div></div><p class="game-prompt">${esc(q.prompt)}</p><div class="game-choice-row">${choices.map((o,i)=>`<button type="button" class="choice-button" data-choice="${i}" aria-label="${esc(o.label)}"><span class="choice-icon" aria-hidden="true">${o.icon}</span><b>${esc(o.label)}</b></button>`).join('')}</div><div class="game-feedback" id="gameFeedback" aria-live="polite"></div><div class="game-next" id="gameNextWrap" hidden><button class="control-button primary" id="gameNext" type="button">بعدی <span aria-hidden="true">←</span></button></div>`;
    $$('.choice-button',$('#gameBoardBody')).forEach((b,i)=>b.addEventListener('click',()=>chooseGameAnswer(i,choices,q)));
  }
  function chooseGameAnswer(index,choices,q){
    if($('#gameNextWrap').hidden===false)return;
    const ok=!!choices[index].correct;state.gameScore+=ok?1:0;
    teacher.answer({stage:'بازی: '+state.game,questionId:state.game+':'+(state.gameRound+1),questionText:q.prompt,studentAnswer:choices[index].label,correctAnswer:choices.find(c=>c.correct)?.label||'',isCorrect:ok,attempts:1});
    $$('.choice-button',$('#gameBoardBody')).forEach((b,i)=>{b.disabled=true;if(i===index)b.classList.add(ok?'good':'bad');if(choices[i].correct)b.classList.add('good')});
    $('#gameFeedback').innerHTML=ok?'<span class="feedback-mark">✓</span><span>درست</span>':'<span class="feedback-mark">↻</span><span>یک بار دیگر به نشانه‌ها فکر کن</span>';
    $('#gameNextWrap').hidden=false;
    $('#gameNext').addEventListener('click',()=>{state.gameRound++;renderRoundGame()},{once:true});
  }
  function renderGameEnd(){
    const list=roundData();teacher.stage({stage:'بازی: '+state.game,stageId:state.game,solved:state.gameScore,total:list.length,stars:Math.ceil(state.gameScore/list.length*3),durationSec:(Date.now()-gameStarted)/1000,startedAt:gameStarted});$('#gameRound').textContent='✓';
    $('#gameBoardBody').innerHTML=`<div class="game-finish"><div class="finish-orbit" aria-hidden="true">${state.game==='privacy'?'🔒':state.game==='dialogue'?'💬':'🎭'}</div><h3>${state.game==='privacy'?'به حریم دیگران احترام گذاشتی':state.game==='dialogue'?'گفت‌وگوی خوب را تمرین کردی':'پیام چهره و حرکت را خواندی'}</h3><p>نتیجهٔ این دور: <b>${fa(state.gameScore)} از ${fa(list.length)}</b></p><div class="game-choice-row"><button class="control-button primary" id="againGame" type="button">دوباره بازی کن</button><button class="control-button" id="finishGame" type="button">بازگشت به بازی‌ها</button></div></div>`;
    $('#againGame').addEventListener('click',()=>{state.gameRound=0;state.gameScore=0;gameStarted=Date.now();renderRoundGame()});$('#finishGame').addEventListener('click',closeGame);
  }
  $('#gameGrid').addEventListener('click',e=>{const b=e.target.closest('[data-game]');if(b)openGame(b.dataset.game)});
  $('#gamesBack').addEventListener('click',closeGame);
  renderGameCards();

  /* Quiz questions use the existing narration: it stops precisely at the spoken question pause. */
  const QUIZ=[
    {scene:'s01',icon:'👶',options:[['👪','خانواده، خویشاوندان، همسایه‌ها و دوستان',1],['🌐','فقط افراد ناشناس در اینترنت',0],['🏫','فقط آموزگار و هم‌کلاسی‌ها',0]]},
    {scene:'s02',icon:'🏫',options:[['🧑‍🏫','آموزگار، هم‌کلاسی‌ها و کارکنان مدرسه',1],['📱','فقط دوستان بیرون از مدرسه',0],['🏠','فقط اعضای خانواده',0]]},
    {scene:'s04',id:'quiz:s04:listener',prompt:'نکته‌های گوینده و شنوندهٔ خوب را بگو.',icon:'👂',options:[['👀','با دقّت گوش کند و تا پایان سخن صبر کند',1],['📱','صدای گوینده را بشنود، ولی حواسش به تلفن باشد',0],['🗣️','هر وقت نظری داشت، میان حرف بپرد',0]]},
    {scene:'s04',id:'quiz:s04:speaker',prompt:'نکته‌های گوینده و شنوندهٔ خوب را بگو.',icon:'🗣️',options:[['🔊','روشن، مؤدبانه و با صدای مناسب',1],['📢','برای شنیده شدن، هرچه بلندتر صحبت کند',0],['🌀','همهٔ موضوع‌ها را یک‌جا و تند بیان کند',0]]},
    {scene:'s08',icon:'📚',options:[['🙋','با ادب اجازه بگیرد',1],['🤲','چون مجله روی پیشخوان است، بی‌اجازه بردارد',0],['🚶','بدون پرسیدن، آن را بردارد و برود',0]]},
    {scene:'s09',icon:'☎️',options:[['🙏','عذرخواهی کند و اجازه بگیرد',1],['🏃','تلفن را بی‌اجازه بردارد و بعد توضیح بدهد',0],['🔔','بدون خبر دادن، ناگهان گفت‌وگو را قطع کند',0]]},
    {scene:'s10',icon:'🚌',options:[['🤝','بگوید: خواهش می‌کنم، بفرمایید',1],['🙅','از دادن جا منصرف شود و تشکّر او را نادیده بگیرد',0],['🗣️','با لحنی تند بگوید که کاری نکرده است',0]]},
    {scene:'s11',icon:'💛',options:[['🙏','عذرخواهی کند و حالش را بپرسد',1],['😠','طرف مقابل را مقصّر بداند و عذرخواهی نکند',0],['🚶','بی‌آنکه چیزی بگوید، به راهش ادامه دهد',0]]},
    {scene:'s12',icon:'📖',options:[['👂','توجه به گوینده رعایت نمی‌شود',1],['🛡️','حریم شخصی رعایت نمی‌شود',0],['🔊','صدای مناسب رعایت نمی‌شود',0]]},
    {scene:'s13',icon:'🕰️',options:[['⏳','انتخاب زمان مناسب گفت‌وگو',1],['👂','گوش دادن به سخن آموزگار',0],['🔒','اجازه گرفتن برای وسایل',0]]},
    {scene:'s14',icon:'✋',options:[['🤫','تا پایان حرف صبر کند و نوبت بگیرد',1],['🗣️','پاسخ را وسط حرف بگوید',0],['🚪','از کلاس بیرون برود',0]]},
    {scene:'s15',icon:'🌐',options:[['🛡️','حفظ حریم شخصی',1],['⏰','انتخاب زمان مناسب',0],['🗣️','رعایت نوبت در کلاس',0]]},
    {scene:'s06',prompt:'حریم شخصی را با زبان خودت توضیح بده.',icon:'🔒',options:[['🛡️','زندگی و اطلاعاتی که دیگران نباید بی‌اجازه وارد آن شوند',1],['📢','همهٔ چیزهایی که بهتر است با همه در میان بگذاریم',0],['🏫','فقط وسایلی که در مدرسه به همه تعلّق دارند',0]]},
    {scene:'s17',prompt:'با یک نمونه بگو چگونه حریم شخصی دیگران را رعایت می‌کنی.',icon:'🚪',options:[['🙋','پیش از ورود به اتاق دیگران اجازه بگیرم',1],['📱','پیام خصوصی دوست را چون در دسترس است بخوانم',0],['📢','موضوع خصوصی او را برای چند دوست تعریف کنم',0]]},
    {scene:'s07',icon:'📩',options:[['🙋','پیش از فرستادن عکس یا پیام، اجازه بگیرد',1],['📤','چون فقط برای دوستان است، بی‌اجازه بفرستد',0],['👁️','پیام خصوصی را چون روی گوشی است، بخواند',0]]},
  ];
  function drawQuizDots(){
    $('#quizDots').innerHTML=QUIZ.map((_,i)=>`<i class="${i<state.quizIndex?'done':i===state.quizIndex?'current':''}" aria-hidden="true"></i>`).join('');
  }
  function showQuiz(){
    if(state.quizIndex<0){$('#quizStartCard').hidden=false;$('#quizCard').hidden=true;$('#certificateCard').hidden=true;return}
    if(state.quizIndex>=QUIZ.length){finishQuiz();return}
    const q=QUIZ[state.quizIndex],v=sceneMeta(SCENES[sceneIndex(q.scene)]);
    teacher.taskStart();
    state.quizAnswered=false;state.quizPromptReady=false;state.quizLocked=false;state.quizAnswerPlayed=false;
    state.quizOptions=q.options.slice();
    for(let i=state.quizOptions.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[state.quizOptions[i],state.quizOptions[j]]=[state.quizOptions[j],state.quizOptions[i]]}
    $('#quizStartCard').hidden=true;$('#quizCard').hidden=false;$('#certificateCard').hidden=true;
    $('#quizBg').src=P.images[v.image];$('#quizSymbol').textContent=q.icon;
    $('#quizCount').textContent=fa(state.quizIndex+1)+' / '+fa(QUIZ.length);
    $('#quizQuestion').textContent=q.teacher?'سؤال آموزگار: '+q.text:(q.prompt||TL[q.scene]?.pauses?.[0]?.q||'به پرسش روایت گوش بده.');
    $('#quizFeedback').textContent='';$('#quizChoices').hidden=true;$('#quizChoices').innerHTML='';
    $('#quizExplain').hidden=true;$('#quizNext').hidden=true;
    $('#quizSpeak').hidden=!!q.teacher;$('#quizSpeak').disabled=false;$('#quizSpeak').textContent='🔊 پخش پرسش';
    drawQuizDots();
  }
  function playQuizPrompt(){
    const q=QUIZ[state.quizIndex],tl=q&&TL[q.scene],pause=tl?.pauses?.[0];if(!q||q.teacher||!pause){revealQuizChoices();return}
    const token=++quizMediaToken;
    quizAudio.pause();quizAudio.src=P.audio[q.scene];state.quizPromptReady=false;state.quizPause=pause.t;
    quizAudio.ontimeupdate=()=>{if(token!==quizMediaToken)return;if(!state.quizPromptReady&&quizAudio.currentTime>=state.quizPause){quizAudio.pause();try{quizAudio.currentTime=state.quizPause}catch(_){}state.quizPromptReady=true;revealQuizChoices()}};
    quizAudio.onended=()=>{if(token===quizMediaToken&&!state.quizPromptReady)revealQuizChoices()};
    quizAudio.play().then(()=>{$('#quizSpeak').textContent='◌ در حال پخش پرسش'}).catch(()=>revealQuizChoices());
  }
  function revealQuizChoices(){
    state.quizPromptReady=true;const q=QUIZ[state.quizIndex];if(!q)return;
    if(!q.teacher)$('#quizSpeak').textContent='🔊 شنیدن دوباره';
    if(state.quizAnswered)return;
    $('#quizChoices').hidden=false;
    $('#quizChoices').innerHTML=state.quizOptions.map((o,i)=>`<button class="quiz-choice" type="button" data-qchoice="${i}" aria-label="گزینه: ${esc(o[1])}"><span class="q-icon" aria-hidden="true">${o[0]}</span><b>${esc(o[1])}</b></button>`).join('');
    $$('.quiz-choice',$('#quizChoices')).forEach(b=>b.addEventListener('click',()=>answerQuiz(Number(b.dataset.qchoice))));
  }
  function answerQuiz(choice){
    if(state.quizAnswered||!state.quizPromptReady)return;state.quizAnswered=true;quizAudio.pause();
    const chosen=state.quizOptions[choice];if(!chosen){state.quizAnswered=false;return}
    const ok=!!chosen[2];if(ok)state.quizScore++;
    const current=QUIZ[state.quizIndex], correct=state.quizOptions.find(o=>o[2]);
    teacher.answer({stage:'آزمون پایانی',questionId:current.id||'quiz:'+current.scene,questionNum:state.quizIndex+1,questionText:current.teacher?current.text:(current.prompt||TL[current.scene]?.pauses?.[0]?.q||''),studentAnswer:chosen[1],correctAnswer:correct?.[1]||'',isCorrect:ok,attempts:1});
    $$('.quiz-choice',$('#quizChoices')).forEach((b,i)=>{b.disabled=true;if(i===choice)b.classList.add(ok?'correct':'wrong');if(state.quizOptions[i][2])b.classList.add('correct')});
    $('#quizFeedback').innerHTML=ok?'<span class="result-icon">✓</span><span>درست</span>':'<span class="result-icon">↻</span><span>پاسخ را در روایت بشنو</span>';
    $('#quizExplain').hidden=!!QUIZ[state.quizIndex].teacher;$('#quizNext').hidden=false;
    if(QUIZ[state.quizIndex].teacher && QUIZ[state.quizIndex].explanation) { const info=document.createElement('p');info.textContent=QUIZ[state.quizIndex].explanation;$('#quizFeedback').appendChild(info); }
    $('#quizNext').textContent=state.quizIndex===QUIZ.length-1?'دیدن نتیجهٔ آزمون':'پرسش بعد ←';
    $('#quizExplain').onclick=playQuizAnswer;
    $('#quizNext').onclick=()=>{state.quizIndex++;saveStore();showQuiz();if(state.quizIndex<QUIZ.length)playQuizPrompt()};
  }
  function playQuizAnswer(){
    const q=QUIZ[state.quizIndex],tl=TL[q.scene];if(!tl?.pauses?.length)return;
    const token=++quizMediaToken;quizAudio.pause();quizAudio.src=P.audio[q.scene];
    quizAudio.ontimeupdate=null;quizAudio.onended=()=>{if(token===quizMediaToken){state.quizAnswerPlayed=true;$('#quizFeedback').innerHTML+='<span class="sr-only"> پاسخ شنیده شد</span>'}};
    let started=false;const begin=()=>{if(started||token!==quizMediaToken)return;started=true;try{quizAudio.currentTime=Math.min(tl.pauses[0].t+.22,Math.max(0,quizAudio.duration-.1))}catch(_){}quizAudio.play().catch(()=>toast('صدای پاسخ در دسترس نیست'))};
    quizAudio.addEventListener('loadedmetadata',begin,{once:true});if(quizAudio.readyState>=1)begin();
  }
  function finishQuiz(){
    $('#quizStartCard').hidden=true;$('#quizCard').hidden=true;$('#certificateCard').hidden=false;
    $('#certificateStudentName').textContent=teacher.name();
    $('#certificateScore').textContent='★ '.repeat(Math.min(3,Math.ceil(state.quizScore/QUIZ.length*3)))+' · '+fa(state.quizScore)+' از '+fa(QUIZ.length);
    $('#certificateText').textContent=state.quizScore>=Math.ceil(QUIZ.length*.75)?'تو نشانه‌های گفت‌وگوی خوب و احترام به حریم دیگران را شناختی.':'برای تمرین دوباره، روایت و بازی‌ها همیشه در دسترس‌اند.';
    teacher.stage({stage:'آزمون پایانی',stageId:'quiz',solved:state.quizScore,total:QUIZ.length,stars:Math.min(3,Math.ceil(state.quizScore/QUIZ.length*3)),durationSec:(Date.now()-quizStarted)/1000,startedAt:quizStarted});
    if(window.HakimCert){$('#siteCertificate')?.remove();const host=document.createElement('div');host.id='siteCertificate';$('#certificateCard').appendChild(host);window.HakimCert.mount(host,{world:'مدرسهٔ مطالعات',program:'حکیمستان',subtitle:document.title,name:teacher.name(),grade:'پنجم دبستان',achievement:'در آزمون پایانی '+fa(state.quizScore)+' از '+fa(QUIZ.length)+' پاسخ درست داده است.',stats:[{icon:'🏆',value:fa(state.quizScore)+' / '+fa(QUIZ.length),label:'آزمون پایانی'}]});}
    saveStore();
  }
  async function beginSiteQuiz(){
    const button=$('#quizStart');button.disabled=true;
    try { const questions=await teacher.questions(); for(let i=QUIZ.length-1;i>=0;i--)if(QUIZ[i].teacher)QUIZ.splice(i,1);
      questions.forEach(q=>QUIZ.push({...q,scene:'s01',icon:'👩‍🏫',options:q.options.map((text,i)=>['✦',text,i===q.correct?1:0])}));
      quizStarted=Date.now();state.quizScore=0;state.quizIndex=0;setView('quiz');showQuiz();playQuizPrompt();
    } finally {button.disabled=false;}
  }
  $('#quizStart').addEventListener('click',()=>{if(!teacher.requireName(beginSiteQuiz))toast('ثبت نام دانش‌آموز در دسترس نیست؛ صفحه را دوباره باز کن.')});
  $('#quizSpeak').addEventListener('click',playQuizPrompt);
  $('#retryQuiz').addEventListener('click',()=>teacher.requireName(beginSiteQuiz));
  $('#printCertificate').addEventListener('click',()=>window.HakimCert ? window.HakimCert.print() : window.print());
  renderStage(0);buildRail();buildReview();showQuiz();
  // Do not expose the uninitialized, legacy stage while the embedded payload is parsed.
  const startupImage=$('#stageBg');
  const imageReady=startupImage.decode ? startupImage.decode().catch(()=>{}) : Promise.resolve();
  const fontsReady=document.fonts ? document.fonts.ready.catch(()=>{}) : Promise.resolve();
  Promise.race([Promise.all([imageReady,fontsReady]),new Promise(resolve=>setTimeout(resolve,1500))])
    .then(()=>{document.documentElement.classList.add('app-ready')});
  window.Motaleat5D01={
    data:P,goScene,playLesson,setView,
    debug:{state,playQuizPrompt,answerQuiz,openGame,renderStage,setBeat,QUIZ,SCENES}
  };
})();
