'use strict';
// Text/reference regression checks for the visual audit of printed pages 103–109.
// These checks do not certify voice quality or human audio/video synchronization.
const assert=require('node:assert/strict');
const crypto=require('node:crypto');
const fs=require('node:fs');
const vm=require('node:vm');

const source=JSON.parse(fs.readFileSync('tools/math-film/taqaron.json','utf8'));
let data;
vm.runInNewContext(fs.readFileSync('games/math-film/taqaron/data.js','utf8'),{MATHFILM:{data:value=>data=value}});
assert.equal(source.id,'taqaron');
assert.equal(data.id,'taqaron');
assert.equal(source.scenes.length,26);
assert.equal(JSON.stringify(data.scenes),JSON.stringify(source.scenes),'built scene narration matches canonical script');

const scenes=new Map(data.scenes.map(scene=>[scene.id,scene]));
const expectedPages={
  103:['s00','s01'],104:['s02','s03'],105:['s04','s05','s06','s07'],
  106:['s08','s09','s10','s11'],107:['s12','s13','s14','s15'],
  108:['s16','s17','s18','s19','s20'],109:['s21','s22','s23','s24','s25']
};
for(const [page,ids] of Object.entries(expectedPages)){
  const actual=Array.from(data.scenes).filter(scene=>scene.page===Number(page)).map(scene=>scene.id);
  assert.deepEqual(actual,ids,`printed page ${page} has the audited scene coverage`);
}
for(const scene of data.scenes){
  const spoken=scene.beats.filter(beat=>typeof beat.s==='string');
  const timing=data.timeline.find(entry=>entry.id===scene.id);
  assert.ok(timing,`${scene.id}: timeline exists`);
  assert.equal(timing.cues.length,spoken.length,`${scene.id}: one cue per spoken beat`);
  assert.equal(timing.ends.length,spoken.length,`${scene.id}: one end per spoken beat`);
}
const text=id=>scenes.get(id).beats.filter(beat=>typeof beat.s==='string').map(beat=>beat.s).join(' ');
const includes=(id,...needles)=>{for(const needle of needles)assert.ok(text(id).includes(needle),`${id}: missing checked reference detail: ${needle}`);};

// Grid distances and reflection cases visually checked on pages 104–106.
includes('s03','سه خانه تا خط','سه خانهٔ دیگر');
includes('s04','دو خانه آن طرف خط','چهار خانه آن طرف خط');
includes('s05','سه خانه فاصله','پنج خانه','یک خانه آن طرف');
includes('s06','چهار خانه پایین خط','پنج خانه بالای خط','دو خانه پایین');
includes('s08','این همان شکل چهار','دو، چهار و شش خانه');

// p107: symmetry counts, the 2.5 cm ruler example, and the corrected definition.
includes('s12','پس ستاره چهار خط تقارن دارد','پس دو خط تقارن','مربع بنفش','چهار خط تقارن دارد');
const regularHex=text('s12');
assert.ok(regularHex.includes('همهٔ ضلع‌ها و همهٔ زاویه‌هایش برابرند'));
assert.ok(regularHex.includes('شش خط تقارن'));
assert.ok(!regularHex.includes('اگر همهٔ ضلع‌های شش‌ضلعی کاملاً برابر بود، یعنی منتظم بود'));
includes('s13','دو و نیم سانتی‌متر','روی عدد پنج');
includes('s15','یک و نیم سانتی‌متر','سه و نیم سانتی‌متر');

// p108–109: point reflections, symmetry counts, and the four grid-area answers.
includes('s16','دو و نیم سانتی‌متر','روی عدد دو افتاد');
includes('s18','چهار خط تقارن دارد','علامت ضرب، همان به‌علاوه است','علامت تقسیم دو خط تقارن دارد');
includes('s21','از گوشهٔ پایین چپ زده است','فقط این خط قرمز');
includes('s22','ستاره ده خط تقارن دارد','شش خط تقارن');
includes('s24','سی و دو واحد مربع','سی واحد مربع','بیست واحد مربع','بیست و چهار واحد مربع');

const s12Timing=data.timeline.find(entry=>entry.id==='s12');
assert.equal(s12Timing.cues.at(-1),66.44);
assert.equal(s12Timing.ends.at(-1),85.2);
assert.equal(s12Timing.adur,85.2);
assert.equal(s12Timing.dur,86.4);
const asr=JSON.parse(fs.readFileSync('tools/math-film/review/chapter4-taqaron-s12-asr.json','utf8'));
const alignment=JSON.parse(fs.readFileSync('tools/math-film/review/chapter4-taqaron-motion-calibration.json','utf8'));
assert.match(asr.warning,/not human listening/i);
assert.match(alignment.warning,/not human listening/i);
assert.equal(asr.scene,'taqaron/s12');
assert.equal(asr.audioPath,'games/math-film/taqaron/a/s12.mp3');
assert.equal(asr.decodedSignalCheck.sampleRateHz,24000);
assert.equal(asr.decodedSignalCheck.channels,1);
assert.equal(asr.decodedSignalCheck.samplesAtOrAbove0_999,0);
assert.equal(asr.humanReviewCues.length,2);
assert.equal(asr.humanReviewCues[0].audioSeconds,72.23);
assert.equal(asr.humanReviewCues[1].audioSeconds,78.65);
assert.equal(asr.fullSceneCueSeconds,s12Timing.cues.at(-1));
assert.equal(asr.beatAudioSeconds,18.76);
assert.equal(asr.asrSimilarity,0.923);
assert.equal(asr.motionTimes['شش‌ضلعیِ منتظم'],0.3086);
assert.equal(asr.motionTimes['شش خط تقارن'],0.6509);
const s12Motion=source.scenes.find(scene=>scene.id==='s12').motionTimes['5'];
assert.equal(s12Motion['شش‌ضلعیِ منتظم'],asr.motionTimes['شش‌ضلعیِ منتظم']);
assert.equal(s12Motion['شش خط تقارن'],asr.motionTimes['شش خط تقارن']);
assert.ok(fs.readFileSync('games/math-film/taqaron/anim.js','utf8').includes("r: W(5, 'شش‌ضلعیِ منتظم')"));
assert.ok(!fs.readFileSync('games/math-film/taqaron/anim.js','utf8').includes("W(5, 'منتظم بود')"));
const s12Audio=fs.readFileSync('games/math-film/taqaron/a/s12.mp3');
assert.ok(s12Audio.length>1000);
assert.equal(crypto.createHash('sha256').update(s12Audio).digest('hex'),'351f4d5a2dc66d0fa99256a097e7adaa534c448926762457599b54955c146891','s12 audio hash pins the regenerated asset; it is not AV approval');

// All-scene motion anchors are approximate ASR metadata. Pin provenance to the
// exact audio bytes and ensure every anchor still names text in its spoken beat.
assert.equal(alignment.summary.sceneCount,26);
assert.equal(alignment.summary.initialRawRuntimeCalls,1429);
assert.equal(alignment.summary.initialUniqueRuntimePhrases,558);
assert.equal(alignment.summary.initialCalibrationAnchorCount,429);
assert.equal(alignment.summary.totalCalibrationAnchors,429);
assert.equal(alignment.summary.scenesWithCalibration,23);
assert.equal(alignment.summary.retainedPreExistingSceneAnchors,2);
assert.deepEqual(alignment.summary.initialAuditBefore,{matched:490,bounded:57,unresolved:11,flags:12});
assert.deepEqual(alignment.summary.auditWithCalibration,{matched:490,bounded:57,unresolved:11,flags:6});
assert.equal(alignment.summary.humanReviewCueCount,17);
assert.equal(alignment.humanReviewCues.length,17);
let allMotionAnchorCount=0;
for(const scene of data.scenes){
  const audio=fs.readFileSync(`games/math-film/taqaron/a/${scene.id}.mp3`);
  const evidence=alignment.sceneAudio[scene.id];
  assert.ok(evidence,`${scene.id}: audio provenance exists`);
  assert.equal(crypto.createHash('sha256').update(audio).digest('hex'),evidence.sha256,`${scene.id}: ASR anchors refer to this exact audio`);
  assert.ok(Number.isFinite(evidence.asrSimilarity));
  const calibrated=alignment.motionTimes[scene.id]||{};
  for(const [beatIndex,phrases] of Object.entries(calibrated))
    for(const [phrase,fraction] of Object.entries(phrases))
      assert.equal(scene.motionTimes?.[beatIndex]?.[phrase],fraction,`${scene.id}/${beatIndex}: source and built ASR anchor match for ${phrase}`);
  for(const [beatIndex,phrases] of Object.entries(scene.motionTimes||{})){
    const spoken=scene.beats.filter(beat=>typeof beat.s==='string');
    assert.ok(Number(beatIndex)<spoken.length,`${scene.id}/${beatIndex}: valid spoken beat`);
    for(const [phrase,fraction] of Object.entries(phrases)){
      assert.ok(spoken[Number(beatIndex)].s.includes(phrase),`${scene.id}/${beatIndex}: fresh motion phrase ${phrase}`);
      assert.ok(Number.isFinite(fraction)&&fraction>=0&&fraction<=1,`${scene.id}/${beatIndex}: bounded fraction for ${phrase}`);
      allMotionAnchorCount++;
    }
  }
}
assert.equal(allMotionAnchorCount,431,'429 ASR anchors plus the two preserved s12 anchors');
for(const id of ['s05','s06','s23'])assert.equal(alignment.motionTimes[id],undefined,`${id}: below the conservative ASR threshold; do not auto-calibrate`);
for(const cue of alignment.humanReviewCues){
  assert.ok(scenes.has(cue.scene),`${cue.scene}: human review cue references a scene`);
  const spoken=scenes.get(cue.scene).beats.filter(beat=>typeof beat.s==='string');
  assert.ok(spoken[cue.beat]?.s.includes(cue.phrase),`${cue.scene}/${cue.beat}: review phrase remains current`);
  assert.ok(Number.isFinite(cue.animationCueSeconds));
  assert.match(cue.reason,/approximate|word|timing|evidence/i);
}
console.log('PASS: taqaron text/reference, audio provenance and 429 approximate ASR motion anchors (17 human AV cues remain)');
