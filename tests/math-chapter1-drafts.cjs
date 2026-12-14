/* Structural regression only: passing does not certify narration or AV sync. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ids = ['morakab', 'morakab27', 'morakab28', 'morakab29', 'olgo30', 'olgo32', 'olgo34', 'morur135', 'morur137'];
const root = path.resolve(__dirname, '..');
function load(id) {
  let data;
  const dir = path.join(root, 'games/math-film', id);
  vm.runInNewContext(fs.readFileSync(path.join(dir, 'data.js'), 'utf8'), { MATHFILM: { data: value => { data = value; } } });
  assert.equal(data.id, id);
  const page = fs.readFileSync(path.join(root, 'games', `math-film-${id}.html`), 'utf8');
  assert.ok(page.includes(`data-film="${id}"`), `${id}: page film id`);
  assert.ok(page.includes(`math-film/${id}/data.js`) && page.includes(`math-film/${id}/anim.js`), `${id}: page scripts`);
  assert.ok(page.includes(`gameId: 'math-film-${id}'`), `${id}: page game id`);
  assert.ok(fs.existsSync(path.join(dir, 'anim.js')), `${id}: animation`);
  assert.equal(data.scenes.length, data.timeline.length, `${id}: scene count`);
  for (const [i, scene] of data.scenes.entries()) {
    const tl = data.timeline[i];
    assert.equal(tl.id, scene.id, `${id}/${scene.id}: timeline id`);
    assert.ok(fs.existsSync(path.join(dir, 'a', `${scene.id}.mp3`)), `${id}/${scene.id}: speech`);
    assert.ok(fs.existsSync(path.join(dir, 'img', `${scene.img}.jpg`)), `${id}/${scene.id}: book crop`);
    assert.equal(tl.cues.length, scene.beats.filter(b => b.s).length, `${id}/${scene.id}: cue count`);
    assert.equal(tl.ends.length, tl.cues.length, `${id}/${scene.id}: end count`);
    assert.ok(tl.adur <= tl.dur && tl.cues.every((t, k) => t < tl.ends[k] && (k === 0 || t > tl.ends[k - 1])), `${id}/${scene.id}: cue order`);
    for (const p of tl.pauses || []) {
      assert.ok(p.k > 0 && p.k < tl.cues.length && p.t > tl.ends[p.k - 1] && p.t < tl.cues[p.k], `${id}/${scene.id}: pause placement`);
    }
  }
  return data;
}
const all = Object.fromEntries(ids.map(id => [id, load(id)]));
for (const [id, data] of Object.entries(all)) {
  const ending = data.scenes.at(-1).beats.map(b => b.s || '').join(' ');
  assert.ok(ending.includes('خداحافظ') && ending.includes('مهدی شریفیان'), `${id}: teacher and farewell in closing`);
}
let kit;
const kitSandbox = { MATHFILM: { _kit: k => { kit = k; } }, console: {warn() {}} };
vm.runInNewContext(fs.readFileSync(path.join(root, 'games/math-film/anim-kit.js'), 'utf8'), kitSandbox);
const sample = {beats: [{s: 'الف ب پ ت'}], motionTimes: {'0': {'پ': 0.7}}};
assert.equal(kit.when({scene: sample}, 0, 'پ'), 0.7, 'calibrated phrase timing');
assert.equal(kit.when({scene: sample}, 0, 'الف'), 0, 'unmapped phrase retains legacy timing');
assert.ok(Math.abs(kit.when({scene: sample}, 0, 'پ', .1) - .8) < 1e-8, 'timing offset');
assert.equal(kit.when({scene: {beats: sample.beats}}, 0, 'پ'), sample.beats[0].s.indexOf('پ') / sample.beats[0].s.length, 'old films keep legacy timing');
let timingCount = 0;
for (const [id, data] of Object.entries(all)) {
  for (const scene of data.scenes) {
    const sentences = scene.beats.filter(b => b.s).map(b => b.s);
    for (const [i, times] of Object.entries(scene.motionTimes || {})) {
      for (const [needle, fraction] of Object.entries(times)) {
        assert.ok(sentences[+i]?.includes(needle) && fraction >= 0 && fraction <= 1, `${id}/${scene.id}: valid motion timing`);
        timingCount++;
      }
    }
  }
}
assert.ok(timingCount >= 200, 'ASR-derived motion timing anchors present');
const clock = all.morakab.scenes.find(s => s.id === 's01');
assert.ok(clock.beats.some(b => b.s?.includes('یک ساعت و پنجاه و پنج دقیقه و سی ثانیه')), 'صفحه ۲۵: زمان ساعت سمت چپ');
// Story illustrations accompany, but do not replace, the book crop and step animation.
for (const scene of all.morakab.scenes.slice(0, 5)) {
  assert.ok(scene.art && fs.existsSync(path.join(root, 'games/math-film/morakab/img', `${scene.art}.jpg`)), `${scene.id}: story image`);
  assert.ok(scene.img && fs.existsSync(path.join(root, 'games/math-film/morakab/img', `${scene.img}.jpg`)), `${scene.id}: book crop`);
}
for (const [id, sc] of [['morakab27','s03'], ['morakab28','s01'], ['morakab29','s01'], ['morakab29','s02']]) {
  const scene = all[id].scenes.find(s => s.id === sc);
  assert.ok(scene.art && fs.existsSync(path.join(root, 'games/math-film', id, 'img', `${scene.art}.jpg`)), `${id}/${sc}: story image`);
}
const timePatterns = all.morakab.scenes.find(s => s.id === 's03');
const timePatternTimeline = all.morakab.timeline.find(t => t.id === 's03');
assert.equal(timePatternTimeline.pauses.length, 2, 'p25: pause for each distinct time-pattern exercise');
assert.ok(timePatterns.beats.some(b => b.s?.includes('این زمان در کتاب داده شده')), 'p25: identify the given ۱:۲۱:۱۰');
const steps = ['ده ثانیه بعد، یک و بیست و یک دقیقه و ده', 'ده ثانیه دیگر می‌شود', 'باز ده ثانیه اضافه کنیم', 'و یک بار دیگر'];
assert.ok(steps.every((phrase, i) => timePatterns.motionTimes['2'][phrase] != null && (!i || timePatterns.motionTimes['2'][phrase] > timePatterns.motionTimes['2'][steps[i-1]])), 'p25: next times must appear at successive spoken steps');
const cell = all.morakab.scenes.find(s => s.id === 's02');
assert.ok(cell.beats.some(b => b.s?.includes('چهار جای خالی') && b.s.includes('و سه ساعت')), 'صفحه ۲۵: هر چهار جای خالی الگوی سلول');
const cellAnim = fs.readFileSync(path.join(root, 'games/math-film/morakab/anim.js'), 'utf8');
assert.ok(cellAnim.includes('۲:۰۰، ۲:۲۰، ۲:۴۰، ۳:۰۰'), 'صفحه ۲۵: نمایش گام چهارم الگوی سلول');
assert.ok(cell.beats.some(b => b.s?.includes('به دو سلول تقسیم')), 'صفحه ۲۵: شرح تقسیم سلول');
assert.ok(cellAnim.includes('A.cell=function') && cellAnim.includes('K.flow(sv,layer') && cellAnim.includes('K.fly(sv,layer'), 'صفحه ۲۵: پیکان‌ها و حرکت عدد در الگوی زمان');
assert.ok(cellAnim.includes('A.patterns=function') && cellAnim.includes("['۱:۲۱:۱۰','۱:۲۱:۲۰','۱:۲۱:۳۰','۱:۲۱:۴۰']"), 'صفحه ۲۵: الگوی ثانیه و سه جای خالی همراه جهش');
const additionAnim = fs.readFileSync(path.join(root, 'games/math-film/morakab27/anim.js'), 'utf8');
assert.ok(additionAnim.includes('A.addition=function') && additionAnim.includes('۱۲ + ۴۰ + ۱ = ۵۳') && additionAnim.includes("fly.set(move,535"), 'صفحه ۲۷: انتقال یک دقیقه در جمع');
assert.ok(additionAnim.includes('A.runners=function') && additionAnim.includes('۲۵ + ۴ = ۲۹') && additionAnim.includes('A.incorrect=function') && additionAnim.includes('۱۱۰ − ۶۰ = ۵۰'), 'صفحه ۲۷: نمایش اختلاف دو دونده و تبدیل دقیقه');
assert.ok(additionAnim.includes('A.travel=function') && additionAnim.includes('محورها شماتیک‌اند') && additionAnim.includes('۳۵ − ۱۰ = ۲۵'), 'صفحه ۲۷: مسیرهای متفاوت سفر و پرواز');
const camp = all.morakab.scenes.find(s => s.id === 's04').beats.map(b => b.s || '').join(' ');
for (const name of ['زهرا', 'زهره', 'مریم', 'ستاره']) assert.ok(camp.includes(name), `اردو: روش ${name}`);
assert.ok(camp.includes('اول پنجاه دقیقه') && camp.includes('بعد دو ساعت اضافه'), 'اردو: ارائهٔ یک راه دیگر');
assert.ok(fs.readFileSync(path.join(root, 'games/math-film/morakab/anim.js'), 'utf8').includes('۹:۱۰ + ۲:۰۰ = ۱۱:۱۰'), 'اردو: نمایش راه دیگر');
assert.equal(JSON.stringify(all.morakab.timeline), JSON.stringify(JSON.parse(fs.readFileSync(path.join(root, 'tools/math-film/drafts/morakab-25-26.json'), 'utf8')).timeline), 'جدول زمان‌بندی پیش‌نویس و برنامه باید یکسان باشد');
const massAnim = fs.readFileSync(path.join(root, 'games/math-film/morakab28/anim.js'), 'utf8');
assert.ok(massAnim.includes('x0=x0+(300-x0)*group') && massAnim.includes('cl((group-.55)/.45)'), 'صفحه ۲۸: دسته‌بندی و تبدیل ده قسمت');
assert.ok(massAnim.includes('۲۷ + ۶ = ۳۳') && massAnim.includes('۳۳ − ۳۰ = ۳') && massAnim.includes('سه روز باقی می‌ماند؛ ماه پس از دی') && massAnim.includes('fly.set(transfer,205,335,555,335,35)'), 'صفحه ۲۸: گذر از دی به بهمن');
assert.ok(massAnim.includes('۱۴۳۵ − ۱۰۰۰ = ۴۳۵') && massAnim.includes('۴۳۵ = ۴۳۰ + ۵') && massAnim.includes('fly2.set(divided,205,275,555,275,35)') && massAnim.includes('۱۰۰۰ + ۴۳۰ + ۵ = ۱۴۳۵'), 'صفحه ۲۸: تبدیل و بررسی فاصلهٔ ریل‌ها');
const metroAnim = fs.readFileSync(path.join(root, 'games/math-film/morakab29/anim.js'), 'utf8');
assert.ok(metroAnim.includes('var trains=times.map') && metroAnim.includes('position+=(xs[j]-xs[j-1])*p'), 'صفحه ۲۹: حرکت نشانگر قطار در مسیر ایستگاه‌ها');
assert.ok(metroAnim.includes('۵۰ − ۱۵ = ۳۵') && metroAnim.includes('۷:۴۵ + ۴:۰۰ = ۱۱:۴۵') && metroAnim.includes('i%2===0?cl(classes*5') && metroAnim.includes('۱۱:۴۵ + ۰:۵۰ = ۱۲:۳۵'), 'صفحه ۲۹: محاسبهٔ مرحله‌ای زنگ‌ها و تعطیلی');
assert.ok(metroAnim.includes('۱۵:۴۸ + ۰:۰۹ = ۱۵:۵۷') && metroAnim.includes('۴ + ۳ = ۷') && metroAnim.includes('var flies=dur.map'), 'صفحه ۲۹: پرش‌های مسیر مترو و مسئلهٔ نمونه');
assert.ok(metroAnim.includes('آغاز پنجشنبه') && metroAnim.includes('۸ − ۳ = ۵') && metroAnim.includes('پنج ساعت بعد از نیمه‌شب'), 'صفحه ۲۹: گذر از نیمه‌شب و تقسیم هشت ساعت');
assert.ok(metroAnim.includes('تفاضل سال‌های تولد، نه لزوماً سن دقیق') && metroAnim.includes('۱۴۰۵ − ۱۳۷۹ = ۲۶') && metroAnim.includes('۱۴۰۵ − ۱۳۸۲ = ۲۳'), 'صفحه ۲۹: تفاوت سال تولد و سن دقیق');
const patternAnim = fs.readFileSync(path.join(root, 'games/math-film/olgo30/anim.js'), 'utf8');
const houses31 = all.olgo30.scenes.find(s => s.id === 's05');
const houses31Source = JSON.parse(fs.readFileSync(path.join(root, 'tools/math-film/drafts/olgo30.json'), 'utf8'));
assert.equal(JSON.stringify(houses31), JSON.stringify(houses31Source.scenes.find(s => s.id === 's05')), 'صفحه ۳۱: متن و لنگرهای نسخهٔ پخش و پیش‌نویس یکسان باشند');
assert.equal(all.olgo30.timeline.find(t => t.id === 's05').pauses.length, 2, 'صفحه ۳۱: فرصت فکر جدا برای جدول و مقایسهٔ روش‌ها');
assert.ok(patternAnim.includes('هر عدد: چوب‌های همهٔ خانه‌ها تا آنجا') && patternAnim.includes("brace.setAttribute('d'") && patternAnim.includes('۷ × ۶ = ۴۲'), 'صفحه ۳۱: مفهوم تجمعی و دو روش مشخص باشند');
assert.ok(patternAnim.includes('count=i+1') && patternAnim.includes('j<count') && patternAnim.includes('width=tri?16:13'), 'صفحه ۳۱: هر شکل تعداد درست اجزای مستقل خود را نشان دهد');
assert.ok(patternAnim.includes('o.length*(1-p)') && patternAnim.includes('Math.hypot(points[k][0]-points[k-1][0]'), 'صفحه ۳۰: پیشروی مرز همگام با طول واقعی شکل');
const dotsAnim = fs.readFileSync(path.join(root, 'games/math-film/olgo32/anim.js'), 'utf8');
const sharedScene = all.olgo32.scenes.find(s => s.id === 's01');
const sharedSteps = ['جدول به ترتیب شش', 'یازده، شانزده', 'شانزده و بیست و یک', 'بیست و یک چوب دارد', 'بیست و شش و سی و یک', 'سی و یک چوب دارند'];
assert.ok(sharedSteps.every((phrase, i) => typeof sharedScene.motionTimes?.['1']?.[phrase] === 'number' && (!i || sharedScene.motionTimes['1'][phrase] > sharedScene.motionTimes['1'][sharedSteps[i-1]])), 'صفحه ۳۲: شمارش با گام‌های مستقل');
assert.ok(dotsAnim.includes('added.forEach') && dotsAnim.includes('paintStick(sharedLine,commonP)'), 'صفحه ۳۲: پنج چوب تازه و دیوار مشترک نشان داده می‌شوند');
const olgo32Scene = all.olgo32.scenes.find(s => s.id === 's05');
const olgo32Source = JSON.parse(fs.readFileSync(path.join(root, 'tools/math-film/drafts/olgo32.json'), 'utf8'));
assert.equal(JSON.stringify(olgo32Scene), JSON.stringify(olgo32Source.scenes.find(s => s.id === 's05')), 'صفحه ۳۴: سناریوی موشن و نسخهٔ پخش هماهنگ باشند');
for (const phrase of ['هر بار یک مربع', 'یک مربع به ردیف پایین', 'دو مربع بیشتر داریم']) {
  assert.equal(typeof olgo32Scene.motionTimes?.['1']?.[phrase], 'number', `صفحه ۳۴: لنگر تقریبی ${phrase}`);
}
assert.ok(dotsAnim.includes('rows.push(rowGroup)') && dotsAnim.includes('op(row,cl(show*v.rows.length-j))'), 'صفحات ۳۲ و ۳۳: ساخت مرحله‌ای ردیف‌ها');
assert.ok(dotsAnim.includes('op(row,cl(v*a.rows.length-j))'), 'صفحه ۳۳: نمایش مرحله‌ای ردیف مثلث‌ها');
const reviewAnim = fs.readFileSync(path.join(root, 'games/math-film/olgo34/anim.js'), 'utf8');
assert.ok(reviewAnim.includes('op(row,cl(p*a.rows.length-j))'), 'صفحه ۳۴: ساخت ردیفی شش‌ضلعی‌ها');
assert.ok(reviewAnim.includes('۱۰۰۰ − ۲۵۰ = ۷۵۰') && reviewAnim.includes('fly.set(move,500,140,260,140,35)'), 'صفحه ۳۵: تفریق و انتقال ساعت');
const paperAnim = fs.readFileSync(path.join(root, 'games/math-film/morur135/anim.js'), 'utf8');
assert.ok(paperAnim.includes('۱٬۰۰۰٬۰۰۰ × ۱٬۰۰۰ = ۱٬۰۰۰٬۰۰۰٬۰۰۰') && paperAnim.includes('۱٬۰۰۰٬۰۰۰٬۰۰۰ × ۳ = ۳٬۰۰۰٬۰۰۰٬۰۰۰'), 'صفحه ۳۵: تبدیل تن به کیلوگرم پیش از محاسبهٔ چوب');
assert.ok(paperAnim.includes('۱۰۰۰ ÷ ۱۰ = ۱۰۰') && paperAnim.includes('op(el,cl(a*100-i))') && paperAnim.includes('تعداد دانه‌ها ممکن است متفاوت باشد'), 'صفحه ۳۶: بسته‌های ده‌گرمی و ماهیت تخمینی پاسخ');
assert.ok(paperAnim.includes('function night(sv,cx)') && paperAnim.includes('۴۰ + ۳۹ = ۷۹') && paperAnim.includes('carryFly.set(move,500,140,260,140,35)') && paperAnim.includes('طول شب: ۱۴ ساعت و ۱۹ دقیقه'), 'صفحه ۳۶: دو مسیر و تبدیل دقیقه به ساعت');
const finalReviewAnim = fs.readFileSync(path.join(root, 'games/math-film/morur137/anim.js'), 'utf8');
assert.ok(finalReviewAnim.includes('۷۰ × ۶۰ = ۴٬۲۰۰') && finalReviewAnim.includes('۱۰۰٬۸۰۰ × ۳۶۵ = ۳۶٬۷۹۲٬۰۰۰') && finalReviewAnim.includes("v.fly.set(p,185,300,575,300,40)"), 'صفحه ۳۷: تبدیل مرحله‌ای تپش‌ها');
const steps30 = all.olgo30.scenes.find(s => s.id === 's02').beats.map(b => b.s || '').join(' ');
assert.ok(steps30.includes('محیط شکل پنجم بیست'), 'صفحه ۳۰: خانهٔ پنجم جدول محیط');
const circles33 = all.olgo32.scenes.find(s => s.id === 's03').beats.map(b => b.s || '').join(' ');
assert.ok(circles33.includes('چهار جای خالی') && circles33.includes('چهل و نُه'), 'صفحه ۳۳: چهار جای خالی شامل ۴۹');
const tiles34 = all.olgo32.scenes.find(s => s.id === 's05').beats.map(b => b.s || '').join(' ');
assert.ok(tiles34.includes('سی و یک مربع') && tiles34.includes('شکل پانزدهم'), 'صفحه ۳۴: ۳۱ مربع در شکل پانزدهم');
assert.ok(!tiles34.includes('سیزده مربع'), 'صفحه ۳۴: عدد کتاب ۳۱ است نه ۱۳');
assert.ok(fs.readFileSync(path.join(root, 'games/math-film/olgo32/anim.js'), 'utf8').includes('(۳۱ − ۱) ÷ ۲ = ۱۵'), 'صفحه ۳۴: فرمول نمایشی');
const bookTasks = [
  ['olgo32', 'shared', 'سی و یک'], ['olgo32', 'triangular', 'دویست و سی و یک'],
  ['olgo32', 'tiles', 'بیست و یک'], ['morur135', 'paper', 'سه میلیارد'],
  ['morur135', 'before', 'سی و چهار دقیقه جمعه'], ['morur135', 'rice', 'صد هزار'],
  ['morur135', 'sticks', 'شصت چوب'], ['morur135', 'night', 'چهارده ساعت و نوزده'],
  ['morur137', 'heart', 'سی و شش میلیون و هفتصد و نود و دو هزار'],
];
for (const [id, an, phrase] of bookTasks) assert.ok(all[id].scenes.find(s => s.an === an)?.beats.some(b => b.s?.includes(phrase)), `${id}/${an}: answer`);
const shapeAnimation = fs.readFileSync(path.join(root, 'games/math-film/olgo34/anim.js'), 'utf8');
assert.ok(shapeAnimation.includes('mix=reform*(1-restore)') && shapeAnimation.includes('شکل چهارم را با چیدمان اصلی رسم کن'), 'صفحه ۳۴: بازگشت از بازچینی به شکل اصلی کتاب');
const source = fs.readFileSync(path.join(root, 'games/math-film/yadavari/anim.js'), 'utf8');
assert.ok(source.includes('اولین اختلاف در صدگان: ۱ در برابر ۰'));
assert.ok(!source.includes('تا ده‌ها یکی است؛ ده‌ها: ۱ برابر ۰'));

// Page 30: the animated perimeter must follow adjacent outside edges, not jump
// through interior grid lines. Exercise the actual shape helper for every size.
{
  const source = fs.readFileSync(path.join(root, 'games/math-film/olgo30/anim.js'), 'utf8');
  const start = source.indexOf(' function shape(parent,n,size,stair)');
  const end = source.indexOf('\n function compare(', start);
  assert.ok(start >= 0 && end > start, 'page 30 perimeter helper exists');
  let lines = [];
  const context = {
    g: () => ({}), K: { rr() {} },
    S(parent, tag, attrs) {
      const line = { ...attrs, setAttribute(k, v) { this[k] = v; } };
      lines.push(line);
      return line;
    },
    cl: n => Math.max(0, Math.min(1, n))
  };
  vm.createContext(context);
  vm.runInContext(source.slice(start, end), context);
  for (const stair of [true, false]) for (let n = 1; n <= 5; n++) {
    lines = [];
    const shape = context.shape({}, n, 20, stair);
    assert.equal(lines.length, 4 * n, `page 30: perimeter length, n=${n}, stair=${stair}`);
    for (let i = 0; i < lines.length; i++) {
      const a = lines[i], b = lines[(i + 1) % lines.length];
      assert.equal(a.x2, b.x1, 'perimeter edges connect horizontally');
      assert.equal(a.y2, b.y1, 'perimeter edges connect vertically');
      assert.equal(Math.abs(a.x2 - a.x1) + Math.abs(a.y2 - a.y1), 20, 'unit-length edge');
    }
    shape.set(0); assert.ok(lines.every(line => line['stroke-dashoffset'] === 20));
    shape.set(1 / lines.length / 2);
    assert.equal(lines[0]['stroke-dashoffset'], 10, 'partial stroke advances along first edge');
    assert.equal(lines[1]['stroke-dashoffset'], 20, 'next edge waits');
    shape.set(1); assert.ok(lines.every(line => line['stroke-dashoffset'] === 0));
  }
}


// Page 34: the fourth figure adds one square to each row separately.
{
  const source = fs.readFileSync(path.join(root, 'games/math-film/olgo32/anim.js'), 'utf8');
  const start = source.indexOf(' function tiles(sv,cx)');
  const end = source.indexOf('\n return {shared:', start);
  assert.ok(start >= 0 && end > start);
  const rects = [], flows = [];
  const context = {
    frame: () => ({ intro: {}, body: {}, draw() {} }),
    tag: () => ({}), g: () => ({}), pop() {},
    op(el, value) { el.opacity = value; },
    pr(P, cx, needle) { return P(1, needle); },
    K: {
      rr(parent, x, y) {
        const el = { x, y, setAttribute(key, value) { this[key] = value; } };
        rects.push(el); return el;
      },
      when(cx, beat, needle) { return needle; },
      flow() { const flow = { set(value) { this.value = value; } }; flows.push(flow); return flow; }
    }
  };
  vm.createContext(context); vm.runInContext(source.slice(start, end), context);
  const render = context.tiles({}, {});
  const values = { 'هر بار یک مربع': 1, 'یک مربع به ردیف پایین': 0, 'دو مربع بیشتر داریم': 0 };
  render(0, (beat, needle) => values[needle] || 0, {});
  assert.equal(rects.length, 24, 'three, five, seven and nine cells');
  assert.equal(rects[19].opacity, 1, 'upper new square arrives first');
  assert.equal(rects[19].y, 0);
  assert.equal(rects[23].opacity, 0, 'lower new square waits for its phrase');
  assert.equal(rects[23].y, 58);
  values['یک مربع به ردیف پایین'] = 1; values['دو مربع بیشتر داریم'] = 1;
  render(0, (beat, needle) => values[needle] || 0, {});
  assert.equal(rects[23].opacity, 1);
  assert.equal(rects[23].y, 28, 'lower square reaches the second row');
  assert.equal(flows[0].value, 1, 'two-square arrow appears');
}

console.log(`PASS: ${ids.length} chapter-one draft structures, assets and selected answers (not AV review or publication readiness)`);
