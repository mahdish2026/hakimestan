// Focused regression checks for the book exercises already corrected; not a full chapter audit.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const read = p => fs.readFileSync(p, 'utf8');
function lesson(id) {
  const src = JSON.parse(read(`tools/math-film/${id}.json`));
  const js = read(`games/math-film/${id}/data.js`);
  const out = JSON.parse(js.slice(js.indexOf('MATHFILM.data(') + 14, js.lastIndexOf(');')));
  assert.deepEqual(out.scenes, src.scenes, `${id}: narration and source differ`);
  assert.equal(out.summary, src.summary, `${id}: summary and source differ`);
  for (const sid of id === 'yadavari' ? ['s01', 's02', 's03', 's21', 's06', 's07', 's08', 's09', 's10', 's12', 's13', 's15', 's16', 's17', 's18', 's19'] : ['s01', 's02', 's03', 's04', 's05', 's06', 's07', 's09', 's10', 's11', 's12', 's13', 's14', 's15', 's16', 's17', 's18']) {
    const sc = src.scenes.find(s => s.id === sid), tl = out.timeline.find(t => t.id === sid);
    assert.equal(tl.cues.length, sc.beats.filter(b => b.s).length);
    assert.ok(tl.cues.every((t, i) => t < tl.ends[i] && (!i || t > tl.ends[i - 1])));
    const pause = sc.beats.find(b => b.pause);
    if (pause) assert.deepEqual(tl.pauses.map(p => p.q), sc.beats.filter(b => b.pause).map(b => b.pause));
    else assert.equal(tl.pauses.length, 0);
    assert.ok(tl.dur > tl.adur && Math.abs(tl.adur - tl.ends.at(-1)) < .2);
    assert.ok(fs.statSync(`games/math-film/${id}/a/${sid}.mp3`).size > 1000);
  }
  return src;
}
const y = lesson('yadavari'), m = lesson('miliard');
const text = (d,id) => d.scenes.find(s => s.id === id).beats.map(b => b.s || b.pause || '').join(' ');
assert.match(text(y,'s01'), /یک مهره در ده و یک مهره در یک/);
assert.match(text(y,'s06'), /صفرهای پایانی/);
const axis13 = text(y,'s21');
for (const n of ['بیست هزار', 'پنجاه هزار', 'ششصد هزار', 'یک میلیون و سیصد هزار']) assert.ok(axis13.includes(n));
assert.equal(2*10000,20000); assert.equal(5*10000,50000); assert.equal(6*100000,600000); assert.equal(10*100000,1000000); assert.equal(13*100000,1300000);
assert.match(text(y,'s02'), /هر تومان ده ریال است/);
assert.doesNotMatch(text(y,'s02'), /هر هزار ریال|۶٬۰۸۰٬۰۰۰/);
assert.match(text(y,'s03'), /کوله‌پشتی و پالتو را با هم/);
assert.doesNotMatch(text(y,'s03'), /۶٬۰۸۰٬۰۰۰/);
assert.match(text(y,'s07'), /پنج تا صد/);
assert.match(text(y,'s08'), /فعالیت چهار صفحه چهارده/);
assert.match(text(y,'s09'), /فعالیت پنج صفحه چهارده/);
// Book p.15: صدیقه has ۹۴ and ۱۷, not ۴۹ and ۱۷.
assert.match(text(y,'s10'), /صدیقه عددهای نود و چهار و هفده/);
assert.match(text(y,'s10'), /هزار و پانصد و نود و هشت/);
assert.doesNotMatch(text(y,'s10'), /چهل‌ونُه|هشتصد و سی‌وسه/);
assert.equal(94 * 17, 1598); assert.equal(658 + 940, 1598);
assert.equal(47 * 91, 4277); assert.ok(4277 > 1598);
const cardDigits = [1, 4, 7, 9], products = [];
for (const a of cardDigits) for (const b of cardDigits) for (const c of cardDigits) for (const d of cardDigits) {
  if (new Set([a,b,c,d]).size === 4) products.push((a * 10 + b) * (c * 10 + d));
}
assert.equal(Math.max(...products), 6734);
const cardsAnim = read('games/math-film/yadavari/anim.js');
for (const expression of ['۹۴ × ۷ = ۶۵۸', '۹۴ × ۱۰ = ۹۴۰', '۶۵۸ + ۹۴۰ = ۱٬۵۹۸']) assert.ok(cardsAnim.includes(expression));
assert.match(text(y,'s12'), /هشتصد هزار، به اضافه صد و یک/);
assert.match(text(y,'s12'), /عدد دوم هیچ صدتایی ندارد/);
assert.equal(800000 + 101, 800101);
assert.ok(800101 > 800011);
const ydataSrc = read('games/math-film/yadavari/data.js');
const ydata = JSON.parse(ydataSrc.slice(ydataSrc.indexOf('MATHFILM.data(') + 14, ydataSrc.lastIndexOf(');')));
const s13Timeline = ydata.timeline.find(t => t.id === 's13');
assert.ok(s13Timeline.ends[0] < 23 && s13Timeline.pauses[0].t > s13Timeline.ends[0] && s13Timeline.pauses[0].t < s13Timeline.cues[1], 's13: pause follows the full question, not a previous-scene clip');
assert.equal(3*1000000 + 4*100000 + 2*20000 + 10000, 3450000);
assert.equal(3450000 - (600000 + 2700000), 150000);
assert.equal(3450000 - 2000000 - 600000 - 30000, 820000);
assert.equal(600000 + 2700000, 3300000);
assert.equal(2*1000000 + 7*100000 + 5*100, 2700500);
assert.match(m.summary, /جدول ×۱۰ ده‌خانه‌ای/);
assert.match(m.summary, /جدول ۱۲ستونی/);
assert.doesNotMatch(m.summary, /یازده‌خانه‌ای|جدول ۹ستونی/);
assert.match(text(m,'s01'), /ده تا ده میلیون می‌شود صد میلیون/);
assert.match(text(m,'s02'), /از عدد یک در سمت چپ/);
assert.match(text(m,'s02'), /ده خانه داریم/);
assert.doesNotMatch(text(m,'s02'), /یازده‌خانه/);
assert.match(text(m,'s03'), /ردیف چهارم نیز با گام صد میلیون/);
assert.match(text(m,'s03'), /هشتصد میلیون، نهصد میلیون و هزار میلیون/);
assert.doesNotMatch(text(m,'s03'), /ردیف آخر برعکسه/);
assert.match(text(m,'s04'), /جدول چهار گروه سه رقمی دارد/);
assert.doesNotMatch(text(m,'s04'), /جمعاً نه ستون/);
assert.equal(1000*1000000,1000000000);
const milliardAnim = read('games/math-film/miliard/anim.js');
assert.match(milliardAnim, /۵۰۰ میلیون','۶۰۰ میلیون','۷۰۰ میلیون','۸۰۰ میلیون','۹۰۰ میلیون','۱۰۰۰ میلیون/);
assert.match(milliardAnim, /\['میلیارد','میلیون','هزار','یکان'\]/);
assert.doesNotMatch(read('games/math-film/miliard/anim.js'), /۱۰ تا ۱۰ میلیون = یک میلیارد/);
assert.match(text(m,'s09'), /سه میلیارد و هفتصد و نود و چهار میلیون/);
assert.match(text(m,'s09'), /بین پنج و شش میلیارد/);
assert.match(text(m,'s09'), /بین هفتاد و هشتاد میلیارد/);
assert.equal(m.scenes.find(s => s.id === 's09').beats.filter(b => b.pause).length, 3);
assert.match(text(m,'s07'), /سمت چپ چهار میلیون/);
assert.match(text(m,'s11'), /افراد خیر هفتصد میلیون تومان اهدا کرده‌اند/);
assert.ok(m.scenes.find(s => s.id === 's11').beats[0].s.includes('پول لازم است'));
assert.match(milliardAnim, /W\(0, 'پول لازم است'\)/);
assert.doesNotMatch(milliardAnim, /W\(0, 'نیاز است'\)/);
assert.match(text(m,'s14'), /بیست و هفت میلیون و هفده هزار/);
assert.match(text(m,'s14'), /دویست و هفتاد میلیون و صد و هفتاد هزار/);
assert.equal(m.scenes.find(s => s.id === 's14').beats.filter(b => b.pause).length, 2);
assert.equal(27017000, 27 * 1000000 + 17 * 1000);
assert.equal(270017000, 270 * 1000000 + 17 * 1000);
assert.equal(270170000, 270 * 1000000 + 170 * 1000);
assert.doesNotMatch(text(m,'s13'), /نصفِ فاصلهٔ تهران/);
assert.match(text(m,'s15'), /عدد جای خالی باید بزرگ‌تر از صد میلیون باشد/);
assert.match(text(m,'s15'), /بزرگ‌ترین جواب وجود ندارد/);
const sourceNotes = read('tools/math-film/scripts/miliard_script.py');
assert.match(sourceNotes, /۱٬۰۰۰٬۰۰۰٬۰۰۰ < ۹۰۰٬۰۰۰٬۰۰۰ \+ ___/);
assert.doesNotMatch(sourceNotes, /هر عددی از صفر تا ۹۹٬۹۹۹٬۹۹۹/);
assert.match(text(m,'s06'), /نتیجه پنج میلیون تومان است/);
assert.match(text(m,'s10'), /دویست و پانزده هزار کمتر/);
assert.match(text(m,'s12'), /هزار و هفتصد و هفتاد را در ده میلیون/);
assert.match(text(m,'s12'), /فاصله این دو عدد سیصد میلیون ریال/);
assert.equal(18000000000 - 17700000000, 300000000);
assert.equal(50000000 / 10, 5000000);
assert.equal(1000000000 - 999785000, 215000);
assert.equal(295000000 * 60, 17700000000);
assert.ok(1000000000 < 900000000 + 100000001);
assert.ok(!(1000000000 < 900000000 + 100000000));
assert.match(text(m,'s17'), /صد و شصت و نه میلیون و پانصد هزار تومان/);
assert.doesNotMatch(text(m,'s17'), /صد‌ونود‌وپنج میلیون|هر هزار تومان یک هزار ریال/);
assert.match(text(m,'s18'), /صد دستهٔ یک میلیاردی/);
assert.match(text(m,'s16'), /دویست و بیست هزار/);
assert.equal(78420000 + 31300000 + 180220000 + 17610000, 307550000);
assert.equal(Math.floor(307550000 / 1000000)*1000000, 307000000);
assert.equal(78400000 + 31300000 + 180200000 + 17600000, 307500000);
for (const [up,center,down,left,right,total] of [[2,1,5,3,4,8],[1,3,5,2,4,9],[1,5,4,2,3,10]]) {
  assert.deepEqual([up,center,down,left,right].sort(), [1,2,3,4,5]);
  assert.equal(up+center+down,total); assert.equal(left+center+right,total);
}
assert.equal(302040 + 70903, 372943); assert.equal(900000 - 25000, 875000);
assert.equal(8040000 - 730000, 7310000); assert.equal(80000 * 2000, 160000000);
assert.equal(80020 * 50, 4001000); assert.equal(80000 / 4000, 20);
assert.equal(90000 / 300, 300); assert.equal(80000 % 30000, 20000);
assert.equal(12 * 100 + 10 * 1000, 11200);
assert.equal(371 * 3, 1113); assert.equal(371 * 23, 8533);
assert.equal(241 * 105, 25305); assert.equal(52 * 46 + 45, 2437);
assert.equal(23 * 62 + 2, 1428);
assert.match(text(y, 's18'), /نه میلیون و ده میلیون/);
assert.match(text(m, 's05'), /دویست و نود و شش میلیون/);
assert.equal(54000 / 1000, 54); assert.equal(270 * 1000, 270000);
for (const [file,labels] of [
  ['games/math-film/yadavari/anim.js', ['۱۳۲۰۰۱۱','۵۴٬۰۰۰ ÷ ۱۰۰۰ = ۵۴','۲۷۰ × ۱۰۰۰ = ۲۷۰٬۰۰۰','۳۰۲٬۰۴۰ + ۷۰٬۹۰۳ = ۳۷۲٬۹۴۳','۸۰٬۰۲۰ × ۵۰ = ۴٬۰۰۱٬۰۰۰','۱٬۲۰۰ + ۱۰٬۰۰۰ = ۱۱٬۲۰۰','۳۷۱ × ۳ = ۱٬۱۱۳','۳٬۰۰۰٬۰۰۰ + ۴۰۰٬۰۰۰ + ۴۰٬۰۰۰ + ۱۰٬۰۰۰ = ۳٬۴۵۰٬۰۰۰ ریال','۶۰۰٬۰۰۰ + ۲٬۷۰۰٬۰۰۰ = ۳٬۳۰۰٬۰۰۰ ریال']],
  ['games/math-film/miliard/anim.js', ['پاکستان: ۱۸۰٬۲۲۰٬۰۰۰','مجموع دقیق: ۳۰۷٬۵۵۰٬۰۰۰','الف) با حذف: ۳۰۷٬۰۰۰٬۰۰۰','۰۰۷۲۹۶۵۴۳۵۷۰','۰۰۰۰۱۲۵۵۰۰۰۰']]
]) for (const label of labels) assert.ok(read(file).includes(label), label);

// The book starts chapter 2 at page 39 and chapter 3 before page 95.
// Keep the school cards, film metadata and visible animation headings aligned.
for (const [id, chapter, card] of [
  ['markab', 'فصل ۲', 'فصل ۲ · صفحه‌های ۴۶ تا ۵۰'],
  ['tarkib95', 'فصل ۳', 'فصل ۳ · صفحه‌های ۹۵ و ۹۶'],
]) {
  const fs = require('node:fs');
  const path = require('node:path');
  const root = path.resolve(__dirname, '..');
  const read = f => fs.readFileSync(path.join(root, f), 'utf8');
  const school = read('math-learning.html');
  const start = school.indexOf(`<a href="games/math-film-${id}.html"`);
  assert.ok(start >= 0, `${id}: school card`);
  const end = school.indexOf('</a>', start);
  assert.ok(end > start && school.slice(start, end).includes(card), `${id}: school card chapter`);
  for (const file of [`games/math-film-${id}.html`, `games/math-film/${id}/data.js`, `games/math-film/${id}/anim.js`, `tools/math-film/${id}.json`]) {
    assert.ok(read(file).includes(chapter), `${id}: ${file} chapter`);
  }
}

console.log('PASS: targeted chapter 1 corrections, data and timelines');
