'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const root = path.join(__dirname, '..');
const read = p => fs.readFileSync(path.join(root, p), 'utf8');
(async () => {
  const store = new Map(), events = [];
  const w = {navigator:{onLine:true}, localStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)}, setTimeout, clearTimeout, AbortController,
    HakimStudent:{has:()=>true,name:()=> 'دانش‌آموز آزمایشی',require:fn=>fn()},
    HakimCompanion:{mount:o=>events.push(['mount',o]),answer:o=>events.push(['reaction',o]),reportAnswer:o=>events.push(['answer',o]),reportStage:o=>(events.push(['stage',o]),true)},
    fetch:async (_url, req)=>({ok:true,json:async()=>({ok:true,questions:[{id:'q1',text:'پرسش آموزگار',options:['الف','ب'],answer:1},{type:'tf',text:'درست است؟',answer:false}]})})};
  w.window=w;vm.runInNewContext(read('games/motaleat5/teacher-bridge.js'),w);
  const bridge=w.MotaleatTeacherBridge.create('motaleat5-d01');bridge.mount();
  let called=false;assert.equal(bridge.requireName(()=>{called=true}),true);assert.equal(called,true);
  let q=await bridge.questions();assert.equal(q.length,2);assert.equal(q[0].correct,0);assert.equal(q[0].options[0],'ب');assert.equal(q[1].correct,0);assert.equal(q[1].options[0],'نادرست');
  w.navigator.onLine=false;q=await bridge.questions();assert.equal(q.length,2,'cached teacher questions available offline');
  assert.equal(w.MotaleatTeacherBridge.normalize({type:'tf',text:'بدون پاسخ'},0),null);
  assert.equal(bridge.answer({stage:'آزمون',questionText:'سؤال',studentAnswer:'ب',correctAnswer:'ب',isCorrect:true}),true);
  assert.equal(bridge.stage({stage:'آزمون',stageId:'quiz',solved:1,total:1}),true);
  assert.equal(events.find(e=>e[0]==='answer')[1].gameId,'motaleat5-d01');
  assert.equal(events.find(e=>e[0]==='stage')[1].name,'دانش‌آموز آزمایشی');
  w.HakimStudent.name=()=>'';assert.equal(bridge.answer({}),false,'never report under an invented name');
  for (const nn of ['01','02']) {
    const html=read(`games/motaleat5-d${nn}.html`),app=read(`games/motaleat5/d${nn}/app.js`);
    assert.ok(html.includes('hakim-core.js')&&html.includes('hakim-companion.js')&&html.includes('teacher-bridge.js'));
    assert.ok(app.includes('teacher.requireName(beginSiteQuiz)')&&app.includes('teacher.answer(')&&app.includes('teacher.stage('));
    assert.ok(read('motaleat.html').includes(`games/motaleat5-d${nn}.html`));
    assert.ok(read('panels/teacher.html').includes(`motaleat5-d${nn}`));
    const payload=JSON.parse(html.match(/<script type="application\/json" id="lesson-payload">([\s\S]*?)<\/script>/)[1]);
    const sw=read('sw.js');
    for(const asset of ['app.css','app.js','storyboard.css','storyboard.js','polish.css'])assert.ok(sw.includes(`'./games/motaleat5/d${nn}/${asset}'`),'program shell precached: '+asset);
    assert.ok(sw.includes("'./games/motaleat5/teacher-bridge.js'"),'teacher bridge precached');
    const answerSceneIds=new Set(payload.lesson.scenes.filter(scene=>scene.beats.some(beat=>beat&&(beat.a||beat.b))).map(scene=>scene.id));
    for(const scene of payload.lesson.scenes){
      const tl=payload.timeline.find(t=>t.id===scene.id);
      assert.ok(tl,'timeline exists for '+scene.id);
      assert.equal(tl.cues.length,scene.beats.filter(b=>b.s).length,'speech/cue count '+scene.id);
      assert.ok(tl.cues.every((t,i)=>t>=0&&t<=tl.adur+0.1&&(!i||t>=tl.cues[i-1])),'ordered cues '+scene.id);
      if(tl.pauses.length)assert.ok(answerSceneIds.has(scene.id),'question has an answer key: '+scene.id);
    }
    for(const kind of ['images','bookImages','audio'])for(const asset of Object.values(payload[kind])){
      const file='games/'+asset;assert.ok(fs.existsSync(path.join(root,file)),'asset exists: '+file);
      assert.ok(sw.includes("'./"+file+"'"),'asset precached: '+file);
    }
  }
  // Shared companion must send identical scores from two separate runs, but not duplicates in one run.
  const sessions=[];const context={Hakim:{saveSession:o=>sessions.push(o)}, Date, Math, String, Number};context.window=context;
  vm.runInNewContext(read('js/hakim-companion.js'),context);
  const common={gameId:'motaleat5-d01',stageId:'quiz',solved:1,total:1,name:'آزمایشی',startedAt:1000};
  assert.equal(context.HakimCompanion.reportStage(common),true);
  assert.equal(context.HakimCompanion.reportStage(common),false);
  assert.equal(context.HakimCompanion.reportStage({...common,startedAt:2000}),true);
  assert.equal(sessions.length,2);
  console.log('PASS social programs: teacher question cache, reports, name gate and site wiring');
})().catch(e=>{console.error(e);process.exitCode=1});
