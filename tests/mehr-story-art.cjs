/* سفر مهربانی — درستی تصویر قصه‌ها نسبت به متن
   ۱) هر صحنه، وسیله و شخصیتی که داده نام می‌برد واقعاً کشیده می‌شود (نه جایگزینِ پیش‌فرض)
   ۲) هر جا متن از حکیم، مادر یا خواهر مصطفی می‌گوید، همان شخصیت در تصویر هست
   ۳) چهرهٔ پیامبران، امامان و بانوان بزرگوار کشیده نمی‌شود: تصویرهای بی‌شخصیت هیچ چهره‌ای ندارند
   ۴) حالت‌ها (خشم، غم، شادی، شگفتی، خستگی) شناخته‌شده‌اند و روی همان شخصیت می‌نشینند
   ۵) کنار رود، پای آدم‌ها روی کرانه است نه در آب؛ آشپزخانه و اتاق شب آفتاب و پروانه ندارند؛ قطرهٔ شیر در سطل می‌افتد */
'use strict';
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const root = path.join(__dirname, '..');
const w = {};
new Function('window', fs.readFileSync(path.join(root, 'games/hediyeh5-mehr/art.js'), 'utf8'))(w);
new Function('window', fs.readFileSync(path.join(root, 'games/hediyeh5-mehr/data.js'), 'utf8'))(w);
const A = w.MehrArt, D = w.MehrData;
assert.ok(A && D, 'MehrArt and MehrData load');
const castIds = new Set(D.cast.map((c) => c.id));
const MOODS = new Set(['calm', 'happy', 'sad', 'wow', 'angry', 'tired']);
const garden = A.scene('garden'), none = A.prop('none');
let slides = 0, moods = 0;
D.stops.forEach((s, i) => (s.story || []).forEach((p, j) => {
  const at = 'stop ' + (i + 1) + ' slide ' + (j + 1);
  slides++;
  assert.ok(p.scene === 'garden' || A.scene(p.scene) !== garden, at + ': scene «' + p.scene + '» is drawn');
  assert.ok(!p.prop || p.prop === 'none' || A.prop(p.prop) !== none, at + ': prop «' + p.prop + '» is drawn');
  (p.cast || []).forEach((id) => assert.ok(castIds.has(id), at + ': cast member ' + id + ' exists'));
  const list = p.mood == null ? [] : typeof p.mood === 'string' ? [p.mood] : Object.entries(p.mood).map(([id, m]) => { assert.ok(p.cast.includes(id), at + ': mood for someone on stage (' + id + ')'); return m; });
  list.forEach((m) => assert.ok(MOODS.has(m), at + ': known mood ' + m));
  const svg = A.panel(p, D.cast, 'test');
  assert.equal((svg.match(/class="mh-person /g) || []).length, (p.cast || []).length, at + ': exactly the cast is drawn');
  if (/(^|[^ء-ی])حکیم([^ء-یه]|$)/.test(p.text)) assert.ok(p.cast.includes('hakim'), at + ': «حکیم» in the text → Hakim is in the picture');
  if ((p.cast || []).length && /(^|\s)مادر(\s|$)/.test(p.text) && !/مادر مریم|مادرش|مادرم/.test(p.text)) assert.ok(p.cast.includes('mother'), at + ': the mother in the text is in the picture');
  if (/خواهر مصطفی/.test(p.text)) assert.ok(p.cast.includes('sister'), at + ': the sister is in the picture');
  (p.cast || []).forEach((id) => {
    const m = (p.mood && typeof p.mood === 'object' ? p.mood[id] : p.mood) || 'calm';
    assert.ok(svg.includes('data-id="' + id + '" data-mood="' + m + '"'), at + ': ' + id + ' shows ' + m);
    if (m !== 'calm') { moods++; assert.ok(new RegExp('class="mh-person mh-p[a-z ]* ' + m + '" data-id="' + id + '"').test(svg), at + ': ' + id + ' gets the ' + m + ' class'); }
  });
}));
assert.ok(slides >= 55, 'all story slides checked (' + slides + ')');
assert.ok(moods >= 30, 'the story uses moods, not one frozen smile (' + moods + ')');
// ۳) قصه‌های پیامبران و امامان: هیچ چهره‌ای؛ مردمِ دور گهواره از پشت سرند
const holy = D.stops.flatMap((s) => (s.story || []).filter((p) => /حضرت|امام|پیامبر|مریم/.test(p.text) && !(p.cast || []).length));
assert.ok(holy.length >= 12, 'holy-figure slides found (' + holy.length + ')');
holy.forEach((p) => assert.ok(!/mh-eyes|mh-person/.test(A.panel(p, D.cast, 't')), 'no face drawn: ' + p.text.slice(0, 40)));
assert.ok(!/mh-eyes|mh-person/.test(A.prop('crowd')), 'the crowd around the cradle is seen from behind');
// چهره‌ها با حالت عوض می‌شوند
const kid = D.cast.find((c) => c.id === 'mobin');
const faces = [...MOODS].map((m) => A.person(kid, 320, 236, 1.15, false, m, 0, 0));
assert.equal(new Set(faces).size, MOODS.size, 'every mood draws a different face');
assert.ok(/mh-tear/.test(faces[2]) && /mh-wowl/.test(faces[3]) && /mh-fume/.test(faces[4]), 'tear, surprise lines and fume');
assert.notEqual(A.person(kid, 320, 236, 1, false, 'calm', 0, 1), A.person(kid, 320, 236, 1, false, 'calm', 0, 0), 'gaze shifts the eyes');
// شخصیت‌های تازه
const hk = A.person(D.cast.find((c) => c.id === 'hakim'), 320, 236, 1.15, false, 'calm', 0, 0);
assert.ok(/#6d28d9/.test(hk) && /mh-staff/.test(hk) && !/mh-leg/.test(hk), 'Hakim: purple robe and hat, golden staff');
const mo = A.person(D.cast.find((c) => c.id === 'mother'), 320, 236, 1.15, false, 'happy', 0, 0);
assert.ok(!/mh-leg/.test(mo) && !/mh-arm/.test(mo), 'the mother wears a chador to the ground');
const si = A.person(D.cast.find((c) => c.id === 'sister'), 320, 236, 1.15, false, 'calm', 0, 0);
assert.ok(/#7e57c2/.test(si), 'the sister wears a maghnaeh');
// ۵) رود و صحنه‌های شب
const feet = 236 + 86 * 1.15;
assert.ok(A.scene('river').includes('<path d="M0 248 Q200 240 320 256 T640 250 V360 H0z"') && feet > 256 + 40, 'river: feet stand on the near bank, below the water');
['kitchen', 'bedroom'].forEach((k) => assert.ok(!/mh-spin|mh-wing|mh-flap/.test(A.scene(k)), k + ': no sun rays, butterflies or birds indoors at night'));
const kit = A.scene('kitchen');
assert.ok(/mh-drip short/.test(kit) && /mh-fill/.test(kit), 'kitchen: the faucet drips into a filling bucket');
const css = fs.readFileSync(path.join(root, 'games/hediyeh5-mehr/style.css'), 'utf8');
['mhStomp', 'mhTear', 'mhFume', 'mhWowL', 'mhTiredHead', 'mhMurmur', 'mhPour', 'mhFillUp', 'mhDripS'].forEach((k) => assert.ok(css.includes('@keyframes ' + k), 'css animation ' + k));
assert.ok(/html\[data-motion="reduced"\] \.mh-p[ ,]/.test(css), 'site reduced-motion setting stops the character animations');

// ۶) «بخوان»: هر جملهٔ نقل‌قول گویندهٔ خودش را دارد؛ گوینده دهانش می‌جنبد، بقیه گوش می‌دهند
let saySlides = 0;
D.stops.forEach((s, i) => (s.story || []).forEach((p, j) => {
  if (!p.say) return;
  saySlides++;
  const at = 'stop ' + (i + 1) + ' slide ' + (j + 1);
  p.say.forEach(([ids, cue]) => {
    assert.ok(p.text.includes(cue), at + ': speaker cue «' + cue + '» is in the text');
    String(ids).split(',').filter(Boolean).forEach((id) => assert.ok(p.cast.includes(id), at + ': speaker ' + id + ' is on stage'));
  });
}));
assert.ok(saySlides >= 20, 'speakers marked on the dialogue slides (' + saySlides + ')');
// هر جا متن «X گفت/پرسید/خندید» دارد و X روی صحنه است، X گوینده است
const NAMES = { 'حکیم': 'hakim', 'مصطفی': 'mostafa', 'مبین': 'mobin', 'فرهاد': 'farhad', 'مادر': 'mother', 'آقای معلّم': 'teacher' };
D.stops.forEach((s, i) => (s.story || []).forEach((p, j) => Object.entries(NAMES).forEach(([nm, id]) => {
  if ((p.cast || []).includes(id) && new RegExp('(^|\\s)' + nm + ' (گفت|پرسید|خندید|آه کشید)').test(p.text)) assert.ok((p.say || []).some(([ids]) => String(ids).split(',').includes(id)), 'stop ' + (i + 1) + ' slide ' + (j + 1) + ': ' + id + ' speaks');
})));
const one = A.person(kid, 320, 236, 1, false, 'calm', 0, 1);
assert.ok(/class="mh-mouth"/.test(one) && /class="mh-say"/.test(one), 'every character has a moving mouth and speech waves');
assert.ok(/class="mh-mouth"/.test(hk), 'Hakim speaks through his beard too');
const appSrc = fs.readFileSync(path.join(root, 'games/hediyeh5-mehr/app.js'), 'utf8');
const grab = (name) => { const a = appSrc.indexOf('  function ' + name + '('); const b = appSrc.indexOf('\n  }\n', a); assert.ok(a > 0 && b > a, name + ' in app.js'); return appSrc.slice(a, b + 4); };
const { JSDOM } = require('jsdom');
const dom = new JSDOM('<div class="mh-slide-art"></div>');
const art = dom.window.document.querySelector('.mh-slide-art');
const sl = D.stops[1].story[2]; // حکیم می‌پرسد، مصطفی می‌خندد
art.innerHTML = A.panel(sl, D.cast, 't');
const reachedSrc = appSrc.match(/  const reached = [^\n]+\n/)[0];
const St = new Function('ART', 'D', grab('cueClock') + grab('stageCues') + reachedSrc + grab('stageMoods') + grab('directStage') + 'return { stageCues, directStage };')(A, D);
const cues = St.stageCues(sl);
const who = () => [...art.querySelectorAll('.talking')].map((g) => g.getAttribute('data-id')).join(',') + '|' + [...art.querySelectorAll('.listening')].map((g) => g.getAttribute('data-id')).join(',');
St.directStage(art, cues, 0.02);
assert.equal(who(), '|', 'before the first quote the narrator reads; nobody talks');
St.directStage(art, cues, 0.3);
assert.equal(who(), 'hakim|mobin,mostafa,mohammad', 'Hakim asks; the boys listen');
assert.ok(art.classList.contains('reading'), 'the stage dims while reading');
St.directStage(art, cues, 0.97);
assert.equal(who(), 'mostafa|hakim,mobin,mohammad', 'Mostafa laughs and answers');
St.directStage(art, cues, -1);
assert.equal(who(), '|', 'when the audio stops, everyone is back to normal');
assert.ok(!art.classList.contains('reading'), 'stage un-dims');
// حالِ چهره در طولِ «بخوان»: مصطفی هنگامِ پرسشِ حکیم به فکر فرو می‌رود، با خنده‌اش همه می‌خندند؛ بعد از صدا، حالِ اصلیِ تصویر
{
  const moodOf = (id) => art.querySelector('.mh-p[data-id="' + id + '"]').getAttribute('data-mood');
  const slot = (id) => art.querySelector('.mh-slot[data-slot="' + id + '"]');
  assert.equal(art.querySelectorAll('.mh-slot').length, sl.cast.length, 'one slot per character');
  assert.ok(moodOf('mostafa') === 'happy' && moodOf('mobin') === 'wow', 'picture moods before reading');
  St.directStage(art, cues, 0.3);
  assert.ok(moodOf('mostafa') === 'calm' && slot('mostafa').classList.contains('mood-in') && art.querySelector('.mh-p[data-id="hakim"]').classList.contains('talking'), 'Mostafa thinks while Hakim asks (face swapped with a pop, Hakim still talking)');
  assert.ok(slot('mostafa').querySelector('.mh-in.mh-now'), 'the re-drawn character does not walk in again');
  St.directStage(art, cues, 0.97);
  assert.ok(moodOf('mostafa') === 'happy' && moodOf('mobin') === 'happy' && art.querySelector('.mh-p[data-id="mostafa"]').classList.contains('talking'), 'everyone laughs with Mostafa, who now talks');
  St.directStage(art, cues, -1);
  assert.ok(moodOf('mostafa') === 'happy' && moodOf('mobin') === 'wow' && !art.querySelector('.talking'), 'after the audio the picture is back to its moods');
  let moodCues = 0;
  D.stops.forEach((st, i) => (st.story || []).forEach((p, j) => (p.say || []).forEach(([, cue, m]) => {
    assert.ok(String(p.text).includes(cue), 'stop ' + (i + 1) + ' slide ' + (j + 1) + ': cue in text');
    if (m) { moodCues++; Object.entries(m).forEach(([id, md]) => assert.ok(p.cast.includes(id) && MOODS.has(md), 'stop ' + (i + 1) + ' slide ' + (j + 1) + ': mood change for ' + id)); }
  })));
  assert.ok(moodCues >= 25, 'faces change during the dialogue (' + moodCues + ')');
  const css2 = fs.readFileSync(path.join(root, 'games/hediyeh5-mehr/style.css'), 'utf8');
  assert.ok(/\.mh-slot\.mood-in \{ animation: mhMoodIn/.test(css2) && /\.mh-in\.mh-now/.test(css2) && /rotate: calc\(var\(--en, 0\)/.test(css2), 'mood pop, no re-entry, louder speech = bigger gesture');
}
assert.ok(/playClip\(key, s\.story\[slide\]\.text, \$\('sRead'\), \(f, t\) => directStage\(art, cues, f, t\)\)/.test(appSrc) && /cues = stageCues\(s\.story\[slide\], M && M\.d\[key\], M && M\.fps\)/.test(appSrc), '«بخوان» drives the stage with audio-timed cues');
assert.ok(/requestAnimationFrame\(frame\)/.test(appSrc), 'the stage follows the audio every frame, not only on timeupdate');
// زمانِ تکه‌ها از روی مکث‌های واقعیِ صدا: گوینده و چهره سرِ همان مکث عوض می‌شوند (نه وسطِ کلمه)
{
  const lw2 = {}; new Function('window', fs.readFileSync(path.join(root, 'games/hediyeh5-mehr/lips.js'), 'utf8'))(lw2);
  const E = lw2.MehrLips.d, quietAt = (env, t) => { const k = Math.round(t * 20); return [k - 1, k, k - 2].some((x) => x >= 0 && (x >= env.length || env.charCodeAt(x) - 48 <= 1)); };
  let n = 0, inPause = 0;
  D.stops.forEach((st, i) => (st.story || []).forEach((p, j) => {
    if (!p.say) return;
    const key = 's' + String(i).padStart(2, '0') + '-' + j, c = St.stageCues(p, E[key], 20);
    assert.ok(c.secs && c.every((x, k) => k === 0 || x.t >= c[k - 1].t), key + ': cues timed in order');
    c.filter((x) => x.at >= 0.02).forEach((x) => { n++; if (quietAt(E[key], x.t)) inPause++; });
  }));
  assert.ok(inPause / n >= 0.9, 'cue changes land in real pauses of the audio (' + inPause + '/' + n + ')'); console.log('  cue changes in real pauses: ' + inPause + '/' + n);
  const t = (st, sl, cue) => { const p = D.stops[st].story[sl]; return St.stageCues(p, E['s' + String(st).padStart(2, '0') + '-' + sl], 20).find((x) => p.text.indexOf(cue) === x.i).t; };
  assert.ok(t(15, 2, '«از روی') > 12.4 && t(15, 2, '«از روی') < 13.3, 'نادر starts talking after «پیشنهاد کرد:», not in the middle of the narration');
  assert.ok(t(12, 1, '«قطره') > 4.4 && t(12, 1, '«قطره') < 5.3, 'mother speaks after «گفت:» (not at the comma inside her proverb)');
  assert.ok(t(7, 2, 'ببخشید، دیر') > 5.0 && t(7, 2, 'ببخشید، دیر') < 5.9, 'Farhad is surprised right after «سلام!»');
  const cs = St.stageCues(sl, E['s01-2'], 20), mo = cs.find((x) => x.ids[0] === 'mostafa');
  St.directStage(art, cs, 0.5, mo.t - 0.1);
  assert.ok(art.querySelector('.mh-p[data-id="hakim"]').classList.contains('talking'), 'just before the pause: still Hakim');
  St.directStage(art, cs, 0.5, mo.t + 0.05);
  assert.ok(art.querySelector('.mh-p[data-id="mostafa"]').classList.contains('talking'), 'audio seconds (not the text fraction) decide the switch');
  St.directStage(art, cs, -1);
}
// هم‌زمانی دهان با صدا: پوشِ بلندیِ همهٔ ۵۸ فایل، و گوینده‌های talking دهانشان با آن باز و بسته می‌شود
{
  const lw = {}; new Function('window', fs.readFileSync(path.join(root, 'games/hediyeh5-mehr/lips.js'), 'utf8'))(lw);
  const clips = fs.readdirSync(path.join(root, 'games/hediyeh5-mehr/audio')).filter((f) => /^s\d\d-\d+\.mp3$/.test(f)).map((f) => f.slice(0, -4)).sort();
  assert.deepEqual(Object.keys(lw.MehrLips.d).sort(), clips, 'every story clip has a fresh lip envelope (python3 tools/lip-env.py mehr)');
  assert.ok(Object.values(lw.MehrLips.d).every((e) => /^[0-9]+$/.test(e) && /[5-9]/.test(e)), 'envelopes open the mouth');
  assert.ok(/HakimLips\.run\(\{ audio: voice\.a, env: M && M\.d\[key\]/.test(appSrc) && /\.mh-p\.talking/.test(appSrc), 'talking speakers follow the audio loudness');
  assert.ok(/class="mh-lip"/.test(fs.readFileSync(path.join(root, 'games/hediyeh5-mehr/art.js'), 'utf8')) && /\.mh-p\.lipsync \.mh-lip \{ opacity: 1; \}/.test(css), 'open mouth shape + css');
  const sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8'), page = fs.readFileSync(path.join(root, 'games/hediyeh5-mehr.html'), 'utf8');
  assert.ok(sw.includes("'./games/hediyeh5-mehr/lips.js'") && sw.includes("'./js/hakim-lips.js'") && page.includes('hediyeh5-mehr/lips.js') && page.includes('../js/hakim-lips.js'), 'lips loaded and cached offline');
}
assert.ok(/a\.ontimeupdate = \(\) =>/.test(appSrc) && /function endTick\(\)/.test(appSrc), 'stage follows the audio time and resets at the end');
['mhTalk', 'mhSayW', 'mhListen', 'mhGesture'].forEach((k) => assert.ok(css.includes('@keyframes ' + k), 'css animation ' + k));
assert.ok(/max-width: 560px\)\s*\{\s*\.mh-slide-art, \.mh-see-art \{ aspect-ratio: 3 \/ 2; \}/.test(css), 'taller story art on phones');
// غدیر: حاجیان از پشت سر، بی‌چهره
['caravan+pilgrims', 'minbar', 'lantern+pilgrims'].forEach((k) => { const g = A.prop(k); assert.ok(/mh-murmur/.test(g) && !/mh-eyes|mh-person/.test(g), k + ': pilgrims seen from behind'); });
// یک آسمان، یک خورشید: وقتی قصه خورشید را بزرگ نشان می‌دهد، خورشیدِ کوچکِ صحنه و پرتوهایش برداشته می‌شود
D.stops.forEach((st, i) => (st.story || []).forEach((p, j) => {
  if (!/sun/.test(p.prop || '')) return;
  const h = A.panel(p, D.cast, 't');
  assert.equal((h.match(/class="mh-sun"/g) || []).length, 1, 'stop ' + i + ' slide ' + j + ': only one sun in the sky');
  if (p.scene === 'garden') assert.ok(!/mh-spin/.test(h), 'stop ' + i + ' slide ' + j + ': no leftover sky-sun rays');
}));
{ const p8 = D.stops[8].story.find((p) => /lantern/.test(p.prop || '')); assert.ok(p8 && /<circle cx="64" cy="70"[^>]*class="mh-sun"/.test(A.panel(p8, D.cast, 't')), 'desert sun steps aside for the hanging lanterns'); }
// «بعدی» در گوشیِ کوچک: تصویرِ تازه زیرِ نوارِ بالا پنهان نمی‌ماند
assert.ok(/const showSlide = \(\) =>/.test(appSrc) && /renderStory\(s\); HC\(\)\?\.paintFaces\(main\); showSlide\(\);/.test(appSrc), 'next/prev bring the new picture into view');
console.log('mehr-story-art: ' + slides + ' slides match their text; ' + moods + ' moods shown; ' + holy.length + ' holy-figure slides without faces; ' + saySlides + ' dialogue slides with speakers that talk in sync; Hakim, mother and sister drawn');
