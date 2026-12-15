'use strict';
// Player smoke test for the regenerated p107 s12 audio and cue metadata.
// Browser decoding is not a human audio or synchronization review.
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),pup=require('puppeteer-core');
let taqaronData;
vm.runInNewContext(fs.readFileSync('games/math-film/taqaron/data.js','utf8'),{MATHFILM:{data:data=>taqaronData=data}});
const timelineById=new Map(taqaronData.timeline.map(timeline=>[timeline.id,timeline]));
const sceneById=new Map(taqaronData.scenes.map(scene=>[scene.id,scene]));

(async()=>{
  const chromium=process.env.CHROME_PATH?null:require('@sparticuz/chromium');
  const browser=await pup.launch({
    executablePath:process.env.CHROME_PATH||await(chromium.default||chromium).executablePath(),
    args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']
  });
  try{
    const page=await browser.newPage();
    const pageErrors=[],localFailures=[],animationWarnings=[];
    page.on('pageerror',error=>pageErrors.push(error.message));
    page.on('console',message=>{
      if(message.type()==='error'&&!message.text().startsWith('Failed to load resource:'))pageErrors.push(message.text());
      if(message.type()==='warn'&&message.text().includes('anim-kit:'))animationWarnings.push(message.text());
    });
    page.on('requestfailed',request=>{
      const failure=request.failure()?.errorText;
      // Seeking between scenes intentionally cancels the previous local audio fetch.
      if(failure==='net::ERR_ABORTED'||failure==='net::ERR_CANCELED')return;
      if(request.url().startsWith('http://localhost:8000/')||request.url().startsWith('http://127.0.0.1:8000/'))
        localFailures.push(`${request.url()}: ${failure}`);
    });
    await page.setBypassServiceWorker(true);
    const response=await page.goto(`${process.env.BASE_URL||'http://localhost:8000/'}games/math-film-taqaron.html#s12`,{waitUntil:'domcontentloaded',timeout:30000});
    assert.equal(response.status(),200);
    await page.waitForFunction(()=>window.MATHFILM?._debug?.state().id==='s12'&&Number.isFinite(MATHFILM._debug.audio.duration),{timeout:30000});
    const result=await page.evaluate(()=>({
      id:MATHFILM._debug.state().id,
      duration:MATHFILM._debug.audio.duration,
      src:MATHFILM._debug.audio.currentSrc,
      error:MATHFILM._debug.audio.error?.code||null
    }));
    assert.equal(result.id,'s12');
    assert.match(result.src,/math-film\/taqaron\/a\/s12\.mp3$/);
    assert.ok(Math.abs(result.duration-85.2)<.2,`unexpected s12 audio duration ${result.duration}`);
    assert.equal(result.error,null);

    // Sample every cue at early, middle and late progress. This catches malformed SVG
    // attributes and visible text escaping the board, not only scene-construction errors.
    const scenes=await page.evaluate(()=>MATHFILM._debug.scenes.map((scene,index)=>({id:scene.id,index,an:scene.an||null})));
    assert.equal(scenes.length,27,'the bismillah card plus all 26 lesson scenes are present');
    await page.evaluate(()=>document.fonts.ready);
    let animationFrameSamples=0,calibratedAnchorSamples=0;
    for(const scene of scenes){
      const timeline=timelineById.get(scene.id),sceneData=sceneById.get(scene.id),timeSet=new Set([30]);
      if(scene.an&&timeline){
        for(let beat=0;beat<timeline.cues.length;beat++)for(const fraction of [.1,.5,.9])
          timeSet.add(timeline.cues[beat]+(timeline.ends[beat]-timeline.cues[beat])*fraction);
        for(const [beat,phrases] of Object.entries(sceneData?.motionTimes||{}))for(const fraction of Object.values(phrases)){
          const index=Number(beat);
          assert.ok(index>=0&&index<timeline.cues.length,`${scene.id}/${beat}: calibrated motion anchor beat exists`);
          assert.ok(Number.isFinite(fraction)&&fraction>=0&&fraction<=1,`${scene.id}/${beat}: calibrated motion anchor is bounded`);
          timeSet.add(timeline.cues[index]+(timeline.ends[index]-timeline.cues[index])*fraction);
          calibratedAnchorSamples++;
        }
      }
      const times=[...timeSet];
      if(scene.an)animationFrameSamples+=times.length;
      const issues=await page.evaluate(({index,id,times,checkAnimation})=>{
        const failures=[];
        for(const time of times){
          MATHFILM._debug.at(index,time);
          const state=MATHFILM._debug.state();
          if(state.id!==id)failures.push({time,error:`scene ${state.id} instead of ${id}`});
          if(!checkAnimation)continue;
          const root=document.querySelector('.mf-an');
          if(!root){failures.push({time,error:'animation SVG missing'});continue;}
          const bounds=root.getBoundingClientRect();
          for(const element of root.querySelectorAll('text')){
            let visible=true;
            for(let ancestor=element;ancestor&&ancestor instanceof SVGElement;ancestor=ancestor.parentElement){
              const style=getComputedStyle(ancestor);
              if(Number(style.opacity)<.2||style.display==='none'||style.visibility==='hidden'){visible=false;break;}
            }
            if(!visible||!(element.textContent||'').trim())continue;
            const rect=element.getBoundingClientRect();
            if(rect.width>2&&(rect.left<bounds.left-4||rect.right>bounds.right+4||rect.top<bounds.top-4||rect.bottom>bounds.bottom+4))
              failures.push({time,text:element.textContent.trim(),error:'visible SVG text overflow'});
          }
          for(const element of root.querySelectorAll('*'))for(const attribute of element.attributes)
            if(/NaN|Infinity/.test(attribute.value))failures.push({time,attribute:`${attribute.name}=${attribute.value}`,error:'non-finite SVG value'});
        }
        return failures;
      },{index:scene.index,id:scene.id,times,checkAnimation:!!scene.an});
      assert.deepEqual(issues,[],`${scene.id}: representative cue frames render within the SVG board`);
    }
    assert.deepEqual(animationWarnings,[],'all narration needles used by taqaron animations match their spoken text');
    assert.equal(calibratedAnchorSamples,431,'all 429 ASR anchors and two retained s12 anchors are sampled');

    // At the end of the corrected p107 explanation the yellow hexagon must
    // have morphed into a regular one, with six visible symmetry axes.
    const s12Index=scenes.find(scene=>scene.id==='s12').index;
    await page.evaluate(index=>MATHFILM._debug.at(index,84.7),s12Index);
    await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
    const regularHex=await page.$eval('.mf-an path[fill="rgba(255,224,102,.7)"]',path=>({
      d:path.getAttribute('d'),
      axes:[...path.parentElement.querySelectorAll('line')].filter(line=>
        Number(line.getAttribute('opacity'))>.9&&line.getAttribute('stroke-dasharray')==='9 6'&&line.getAttribute('stroke')==='#2b8a3e'
      ).length
    }));
    assert.equal(regularHex.d,'M-52.0 -0.0 L-26.0 -45.0 L26.0 -45.0 L52.0 0.0 L26.0 45.0 L-26.0 45.0 Z','p107 hexagon morphs to a regular hexagon');
    assert.equal(regularHex.axes,6,'p107 regular hexagon has all six axes visible');
    assert.deepEqual(localFailures,[]);
    assert.deepEqual(pageErrors,[]);
    console.log(`PASS: taqaron/s12 audio (${result.duration.toFixed(3)}s); all 26 animations sampled at ${animationFrameSamples} cue times, including ${calibratedAnchorSamples} ASR anchors, with no text overflow, stale phrases, local fetch failures or JS errors (not human AV review)`);
  }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
