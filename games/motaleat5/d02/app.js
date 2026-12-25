(() => {
  'use strict';
  const GAME_ID = 'motaleat5-d02';
  const teacher = window.MotaleatTeacherBridge.create(GAME_ID);
  teacher.mount();
  let quizStarted = 0, gameStarted = 0, filmStarted = 0, orderAttempts = 0, orderPicks = [];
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

  const fallbackArt={s18:'safety',s19:'safety',s22:'trusted',s23:'trusted',s26:'joy'};
  const VISUAL=Object.fromEntries(SCENES.map(scene=>[scene.id,{image:scene.art?.file||fallbackArt[scene.id]||'joy',kind:scene.art?.mode||'feel',symbol:scene.art?.icon||'✦',beats:['✦','◌','✦','◌','✦']} ]));
  const KIND_NAMES = {
    joy:'شادی', feel:'شناخت احساس', see:'دیدن', hear:'شنیدن', act:'انجام دادن', think:'خاطره و اندیشه', support:'همراهی و کمک', warning:'خطر و احتیاط', network:'پیوندها', dialogue:'گفت‌وگو', listening:'شنیدن و دیدن', privacy:'حریم امن',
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
  function readStore(){try{return JSON.parse(localStorage.getItem('motaleat5-d02-program-v1'))||{}}catch(_){return{}}}
  function saveStore(){try{localStorage.setItem('motaleat5-d02-program-v1',JSON.stringify({seen:state.seen,position:state.position,quizScore:state.quizScore,quizCount:state.quizIndex+1}));return true}catch(_){return false}}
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
  function sceneMeta(scene){return VISUAL[scene.id]||{image:'joy',kind:'feel',symbol:'✦',beats:['✦']}}
  function sceneIndex(id){return SCENES.findIndex(s=>s.id===id)}

  function renderStage(index){
    const scene=SCENES[index], v=sceneMeta(scene), stage=$('#stage');
    state.scene=index;
    $('#stageBg').src=P.images[v.image]||P.images.joy;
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
    $('#stageConcept').innerHTML=`<img class="story-setting" src="${P.images[v.image]||P.images.joy}" alt="" draggable="false">${window.MotaleatStoryboard.render(scene.id)}`;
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
    const sceneCues={s00:[0,2,4],s26:[0,2,4]};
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

  /* Activities distinguish personal feelings from safety questions with a right answer. */
  const GAME_CARDS=[
    {id:'feelings',title:'نام احساس',sub:'موقعیت‌ها را ببین و یک احساس ممکن را بشناس.',icon:'🙂',image:'farewell'},
    {id:'safety',title:'انتخاب امن',sub:'در موقعیت خطر، یک کار امن انتخاب کن.',icon:'🛡️',image:'safety'},
    {id:'steps',title:'نقشهٔ آرامش',sub:'سه قدم کمک گرفتن را در یک موقعیت امن مرتب کن.',icon:'🧭',image:'comfort'},
    {id:'worksheet',title:'کاربرگهٔ ترس',sub:'موضوع، میزان ترس و بررسی خطر را برای خودت بنویس.',icon:'✎',image:'trusted'}
  ];
  const GAME_QUESTIONS={
    feelings:[
      {scene:'s01',icon:'🚚',prompt:'دوری دوست ممکن است چه احساسی ایجاد کند؟',options:[['😔','ممکن است دلتنگ شوم؛ احساس افراد می‌تواند متفاوت باشد',1],['⚖️','همه حتماً باید یک احساس یکسان داشته باشند',0],['🚫','دوری دوست هیچ‌وقت احساسی در ما ایجاد نمی‌کند',0]]},
      {scene:'s03',icon:'💥',prompt:'صدای ناگهانی ممکن است چه احساسی ایجاد کند؟',options:[['😮','ممکن است بترسم یا تعجّب کنم',1],['😠','همه حتماً فقط عصبانی می‌شوند',0],['🚫','صدای ناگهانی در هیچ‌کس احساسی ایجاد نمی‌کند',0]]},
      {scene:'s04',icon:'🏅',prompt:'دیده شدن تلاش ممکن است چه احساسی ایجاد کند؟',options:[['😊','ممکن است شاد و راضی شوم',1],['⚖️','همه باید دقیقاً یک احساس یکسان داشته باشند',0],['🚫','جایزه گرفتن نمی‌تواند هیچ احساسی ایجاد کند',0]]}
    ],
    safety:[
      {scene:'s16',icon:'🐝',prompt:'در برابر لانهٔ زنبور چه کار امنی انجام می‌دهیم؟',options:[['↩️','آرام فاصله می‌گیریم و به لانه نزدیک نمی‌شویم',1],['🔎','برای دیدن زنبورها به لانه نزدیک می‌شویم',0],['🌿','با یک شاخه لانه را جابه‌جا می‌کنیم',0]]},
      {scene:'s17',icon:'⚠️',prompt:'دوستی می‌گوید از بلندی بپر. چه کار امنی است؟',options:[['🛑','نه می‌گوییم و راه امن را انتخاب می‌کنیم',1],['🪜','اگر دوستم بگوید امن است، از بلندی می‌پرم',0],['💪','خطر را نادیده می‌گیرم تا شجاع به نظر برسم',0]]},
      {scene:'s19',icon:'🚶',prompt:'فرد ناشناس پیشنهاد همراهی می‌دهد؛ چه کنیم؟',options:[['🧑‍🧑‍🧒','همراه نمی‌شویم و به بزرگ‌تر مورد اعتماد خبر می‌دهیم',1],['🙂','چون مهربان به نظر می‌رسد، بی‌خبر همراهش می‌رویم',0],['📍','نشانی خانه را می‌دهیم تا خودش ما را برساند',0]]}
    ]
  };
  const WORK_KEY='motaleat5-d02-fear-sheet-v1';
  function renderGameCards(){ $('#gameGrid').innerHTML=GAME_CARDS.map((g,i)=>`<button class="game-card" type="button" data-game="${g.id}"><img src="${P.images[g.image]}" alt=""><span class="game-card-content"><i class="game-card-icon">${fa(i+1)}</i><b>${esc(g.title)}</b><small>${esc(g.sub)}</small></span><span class="game-card-arrow">←</span></button>`).join('') }
  function openGame(id){
    gameStarted=Date.now();orderAttempts=0;orderPicks=[];state.game=id;state.gameRound=0;state.gameScore=0;$('#gameBoard').hidden=false;$('#gameGrid').hidden=true;$('#gameTitle').textContent=GAME_CARDS.find(g=>g.id===id)?.title||'فعالیت';$('#gameKicker').textContent='کارگاه احساس‌ها';if(id==='worksheet')renderWorksheet();else if(id==='steps')renderOrderGame();else renderRoundGame();$('#gameBoard').scrollIntoView({block:'start'})}
  function closeGame(){state.game=null;$('#gameBoard').hidden=true;$('#gameGrid').hidden=false}
  function renderWorksheet(){
    let saved=[];try{saved=JSON.parse(localStorage.getItem(WORK_KEY)||'[]')}catch(_){}if(!Array.isArray(saved))saved=[];
    $('#gameRound').textContent='شخصی';
    $('#gameBoardBody').innerHTML=`<div class="self-sheet"><p class="self-intro">این کاربرگه نمره ندارد. نمونهٔ کتاب: ترس از جانوران موذی، به‌جا و زیاد. با یک بزرگ‌تر مورد اعتماد دربارهٔ خطر واقعی گفت‌وگو کن. پاسخ‌ها فقط در همین مرورگر ذخیره می‌شوند؛ لازم نیست آنها را برای دیگران بخوانی.</p><div class="fear-rows">${Array.from({length:4},(_,i)=>{let r=saved[i]||{};return `<fieldset class="fear-row"><legend>ردیف ${fa(i+1)}</legend><label>موضوعی که از آن می‌ترسم<input data-row="${i}" data-field="topic" maxlength="120" value="${esc(r.topic||'')}" placeholder="موضوع ترس"></label><label>بررسی خطر<select data-row="${i}" data-field="kind"><option value="">انتخاب کن</option>${[['real','به‌جا؛ خطر واقعی دارد'],['unreal','نابه‌جا؛ خطر واقعی ندارد'],['unsure','مطمئن نیستم']].map(([v,l])=>`<option value="${v}" ${r.kind===v?'selected':''}>${l}</option>`).join('')}</select></label><label>میزان ترس من<select data-row="${i}" data-field="level"><option value="">انتخاب کن</option>${[['low','کم'],['medium','متوسط'],['high','زیاد'],['veryhigh','خیلی زیاد']].map(([v,l])=>`<option value="${v}" ${r.level===v?'selected':''}>${l}</option>`).join('')}</select></label></fieldset>`}).join('')}</div><p class="self-save" id="workStatus" role="status">پاسخ‌ها فقط روی همین دستگاه می‌مانند.</p><button type="button" id="clearFear" class="control-button">پاک کردن کاربرگه</button></div>`;
    function save(){let rows=Array.from({length:4},()=>({}));$$('[data-row]',$('#gameBoardBody')).forEach(el=>rows[Number(el.dataset.row)][el.dataset.field]=el.value);try{localStorage.setItem(WORK_KEY,JSON.stringify(rows));$('#workStatus').textContent='پاسخ‌ها روی همین دستگاه ذخیره شدند.'}catch(_){$('#workStatus').textContent='ذخیره‌سازی در این مرورگر در دسترس نیست.'}}
    $$('[data-row]',$('#gameBoardBody')).forEach(el=>{el.addEventListener('input',save);el.addEventListener('change',save)});$('#clearFear').onclick=()=>{try{localStorage.removeItem(WORK_KEY)}catch(_){}renderWorksheet()};
  }
  const ORDER_STEPS=[
    {id:'name',icon:'💬',label:'احساسم را نام می‌برم: از سایه ترسیدم.'},
    {id:'check',icon:'🔎',label:'همراه بزرگ‌تر بررسی می‌کنم سایه از چیست.'},
    {id:'plan',icon:'🤝',label:'با فرد مورد اعتماد دربارهٔ قدم بعدی مشورت می‌کنم.'}
  ];
  function renderOrderGame(){
    const done=state.gameRound>=ORDER_STEPS.length;$('#gameRound').textContent=done?'✓':fa(state.gameRound+1)+' / '+fa(ORDER_STEPS.length);
    const progress=ORDER_STEPS.map((step,i)=>`<span class="order-step ${i<state.gameRound?'done':''}">${i<state.gameRound?'✓':'○'} قدم ${fa(i+1)}</span>`).join('');
    if(done){teacher.stage({stage:'بازی: نقشهٔ آرامش',stageId:'steps',solved:state.gameScore,total:ORDER_STEPS.length,stars:state.gameScore,durationSec:(Date.now()-gameStarted)/1000,startedAt:gameStarted});$('#gameBoardBody').innerHTML=`<div class="game-finish"><div class="finish-orbit">🌟</div><h3>سه قدم را چیدی</h3><p>در خطر فوری اول به جای امن برو و از یک بزرگ‌تر کمک بگیر.</p><button class="control-button primary" id="againOrder">تمرین دوباره</button></div>`;$('#againOrder').onclick=()=>{state.gameRound=0;state.gameScore=0;orderAttempts=0;orderPicks=[];gameStarted=Date.now();renderOrderGame()};return}
    teacher.taskStart();
    const order=[ORDER_STEPS[2],ORDER_STEPS[0],ORDER_STEPS[1]];
    $('#gameBoardBody').innerHTML=`<div class="order-panel"><p class="game-prompt">در اتاق و در جای امن، سایه‌ای دیده‌ای و ترسیده‌ای. قدم ${fa(state.gameRound+1)} را انتخاب کن.</p><p class="game-instruction">این یک تمرین است؛ احساس‌ها و راه کمک گرفتن برای هر فرد می‌تواند متفاوت باشد.</p><div class="order-progress">${progress}</div><div class="order-options">${order.map((item,i)=>`<button class="order-option" type="button" data-step="${item.id}"><span aria-hidden="true">${fa(i+1)}</span>${esc(item.label)}</button>`).join('')}</div><div class="order-feedback" role="status" aria-live="polite"></div></div>`;
    $$('.order-option',$('#gameBoardBody')).forEach(button=>{button.onclick=()=>{
      const expected=ORDER_STEPS[state.gameRound], chosen=ORDER_STEPS.find(step=>step.id===button.dataset.step);
      if(!chosen)return;
      orderPicks.push(chosen.label);
      if(chosen.id!==expected.id){orderAttempts++;$('.order-feedback').textContent='به قدم قبلی فکر کن و دوباره انتخاب کن.';return}
      const firstTry=orderAttempts===0;if(firstTry)state.gameScore++;
      teacher.answer({stage:'بازی: نقشهٔ آرامش',questionId:'steps:'+(state.gameRound+1),questionText:'در جای امن پس از دیدن سایه، قدم '+fa(state.gameRound+1)+' چیست؟',studentAnswer:orderPicks.join(' ← '),correctAnswer:expected.label,isCorrect:firstTry,attempts:orderAttempts+1});
      orderAttempts=0;orderPicks=[];state.gameRound++;renderOrderGame();const next=$('.order-option');if(next)next.focus({preventScroll:true});
    }});
  }
  function renderRoundGame(){
    const list=GAME_QUESTIONS[state.game],q=list?.[state.gameRound];if(!q){teacher.stage({stage:'بازی: '+state.game,stageId:state.game,solved:state.gameScore,total:list.length,stars:Math.ceil(state.gameScore/list.length*3),durationSec:(Date.now()-gameStarted)/1000,startedAt:gameStarted});$('#gameRound').textContent='✓';$('#gameBoardBody').innerHTML=`<div class="game-finish"><div class="finish-orbit">🌟</div><h3>تمرین به پایان رسید</h3><p>نتیجه: ${fa(state.gameScore)} از ${fa(list.length)}</p><button class="control-button primary" id="againGame">دوباره</button></div>`;$('#againGame').onclick=()=>{state.gameRound=0;state.gameScore=0;gameStarted=Date.now();renderRoundGame()};return}
    teacher.taskStart();
    $('#gameRound').textContent=fa(state.gameRound+1)+' / '+fa(list.length);let image=sceneMeta(SCENES[sceneIndex(q.scene)]).image;
    const opts=q.options.slice();for(let i=opts.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[opts[i],opts[j]]=[opts[j],opts[i]]}
    $('#gameBoardBody').innerHTML=`<div class="game-visual"><img src="${P.images[image]}" alt=""><div class="game-visual-overlay"><span>${q.icon}</span></div></div><p class="game-prompt">${esc(q.prompt)}</p>${state.game==='feelings'?'<p class="game-instruction">احساس هر فرد می‌تواند متفاوت باشد؛ این فقط یک احساس ممکن است.</p>':''}<div class="game-choice-row">${opts.map((o,i)=>`<button class="choice-button" type="button" data-choice="${i}"><span class="choice-icon">${o[0]}</span><b>${esc(o[1])}</b></button>`).join('')}</div><div class="game-feedback" id="gameFeedback" aria-live="polite"></div><div class="game-next" id="gameNextWrap" hidden><button class="control-button primary" id="gameNext">بعدی ←</button></div>`;
    $$('.choice-button',$('#gameBoardBody')).forEach((b,i)=>b.onclick=()=>{if(!$('#gameNextWrap').hidden)return;let ok=!!opts[i][2];if(ok)state.gameScore++;teacher.answer({stage:'بازی: '+state.game,questionId:state.game+':'+(state.gameRound+1),questionText:q.prompt,studentAnswer:opts[i][1],correctAnswer:opts.find(o=>o[2])?.[1]||'',isCorrect:ok,attempts:1});$$('.choice-button',$('#gameBoardBody')).forEach((el,j)=>{el.disabled=true;if(opts[j][2])el.classList.add('good');else if(i===j)el.classList.add('bad')});$('#gameFeedback').textContent=ok?'آفرین':'با هم پاسخ مناسب را ببینیم';$('#gameNextWrap').hidden=false;$('#gameNext').onclick=()=>{state.gameRound++;renderRoundGame()}});
  }
  $('#gameGrid').addEventListener('click',e=>{const b=e.target.closest('[data-game]');if(b)openGame(b.dataset.game)});
  $('#gamesBack').addEventListener('click',closeGame);renderGameCards();

  /* Quiz questions use the existing narration: it stops precisely at the spoken question pause. */
  const QUIZ=[
    {scene:'s01',prompt:'از رفتن دوستت چه احساسی پیدا می‌کنی؟',icon:'🚚',options:[['😔','ممکن است احساس دلتنگی کنم',1],['📏','احساس همه حتماً دقیقاً یکسان است',0],['🧮','دلتنگی نوعی محاسبهٔ ریاضی است',0]]},
    {scene:'s03',prompt:'صدای ناگهانی ترقّه چه احساسی در تو ایجاد می‌کند؟',icon:'💥',options:[['😮','ممکن است بترسم یا تعجب کنم',1],['🔢','فقط می‌توانم عددی را بشمارم',0],['🚫','هیچ‌کس هرگز تعجب نمی‌کند',0]]},
    {scene:'s04',prompt:'از دریافت جایزه چه احساسی پیدا می‌کنی؟',icon:'🏅',options:[['😊','ممکن است شاد و راضی شوم',1],['📏','احساس همه باید یکسان باشد',0],['🚫','هیچ‌کس نمی‌تواند شاد شود',0]]},
    {scene:'s11',icon:'🏠',options:[['🤝','با توجّه به نیاز و علاقهٔ خانواده، در کار مناسب همکاری می‌کنم',1],['🎁','فقط وقتی برای کمک کردن جایزه بگیرم همکاری می‌کنم',0],['🗣️','بدون پرسیدن، خودم تصمیم می‌گیرم چه چیزی آنها را شاد می‌کند',0]]},
    {scene:'s12',icon:'🏫',options:[['🤝','احترام، همکاری و کمک متناسب با نیاز',1],['👥','فقط با دوستان نزدیکم همکاری می‌کنم، نه بقیه',0],['🏆','هم‌کلاسی‌ها را به‌جای همکاری، با هم مقایسه می‌کنم',0]]},
    {scene:'s13',icon:'😔',options:[['💛','غمگین شدن احساسی طبیعی است',1],['🙈','غم نشانهٔ ضعف است و باید پنهانش کرد',0],['⏳','غم همیشه تا پایان عمر باقی می‌ماند',0]]},
    {scene:'s15',icon:'🤝',options:[['🗣️','با فرد مورد اعتماد مانند بزرگ‌تر یا مشاور صحبت کنیم',1],['🤫','احساسم را پنهان کنم و با هیچ‌کس حرف نزنم',0],['😠','برای آرام شدن، دیگران را سرزنش کنم',0]]},
    {scene:'s16',icon:'🐝',options:[['⚠️','ممکن است زنبورها نیش بزنند و کودک آسیب ببیند',1],['🐝','اگر فقط برای چند ثانیه دستم را داخل ببرم، نیش نمی‌خورم',0],['🪹','اگر زنبورها را آرام کنم، نزدیک شدن به لانه خطری ندارد',0]]},
    {scene:'s17',icon:'↘️',options:[['🩹','ممکن است بر اثر افتادن آسیب جدّی ببیند',1],['🧸','اگر زمین نرم باشد، پریدن از هر بلندی بی‌خطر است',0],['🙈','اگر هنگام پریدن پایین را نگاه نکنم، آسیب نمی‌بینم',0]]},
    {scene:'s18',icon:'🚗',options:[['⚠️','ممکن است خودرو یا قطار با او برخورد کند',1],['🛣️','اگر خیابان خلوت باشد، دویدن وسط آن خطری ندارد',0],['🚆','اگر قطار را نبینم، ایستادن روی ریل امن است',0]]},
    {scene:'s19',icon:'🚶',options:[['🛡️','ممکن است فریب بخورد یا در معرض آسیب قرار گیرد',1],['🙂','اگر نام خانوادگی‌ام را بداند، می‌توانم بی‌خبر همراهش بروم',0],['🎁','اگر برایم هدیه بیاورد، نشانی خانه را به او می‌دهم',0]]},
    {scene:'s20',icon:'🚦',options:[['🛡️','چون در این موقعیت‌ها خطر واقعی وجود دارد',1],['🧭','چون هر موقعیت ناآشنا، بدون استثنا خطرناک است',0],['💪','چون ترس همیشه نشانهٔ ناتوانی است',0]]},
    {scene:'s21',icon:'💬',options:[['🤝','نه؛ ترس به‌جا می‌تواند از انسان محافظت کند',1],['😠','بله؛ باید برای اثبات شجاعت او را به خطر واداشت',0],['🗣️','بله؛ هرکس از خطر می‌ترسد، حتماً ترسو است',0]]},
    {scene:'s24',icon:'🧑‍🧑‍🧒',options:[['🗣️','با پدر، مادر، آموزگار یا مشاور مورد اعتماد مشورت می‌کنم',1],['🤫','آن را پنهان می‌کنم و از هیچ بزرگ‌تری کمک نمی‌گیرم',0],['🌐','فقط از فرد ناشناس در اینترنت راهنمایی می‌گیرم',0]]},
    {scene:'s25',icon:'🔎',options:[['🛡️','خطر را بررسی می‌کنیم و با بزرگ‌تر مورد اعتماد مشورت می‌کنیم',1],['⚠️','تنهایی و یک‌باره با هر ترسی روبه‌رو می‌شوم',0],['🤫','ترسم را پنهان می‌کنم و از هیچ‌کس کمک نمی‌گیرم',0]]}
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
    $('#certificateText').textContent=state.quizScore>=Math.ceil(QUIZ.length*.75)?'تو دربارهٔ احساس‌ها، خطر واقعی و کمک گرفتن آموختی.':'برای تمرین دوباره، روایت و بازی‌ها همیشه در دسترس‌اند.';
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
  window.Motaleat5D02={
    data:P,goScene,playLesson,setView,
    debug:{state,playQuizPrompt,answerQuiz,openGame,renderStage,setBeat,QUIZ,SCENES}
  };
})();
