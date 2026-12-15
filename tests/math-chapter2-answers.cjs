// Exact rational arithmetic checks selected draft answers, not book/AV coverage.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const a=JSON.parse(fs.readFileSync('tools/math-film/chapter2/answers-p42-45.json','utf8'));
const compare=([a,b],[c,d])=>{assert.ok(b>0&&d>0);return Math.sign(a*d-c*b)};
for(const value of a.p42_examples_greater_than_one)assert.equal(compare(value,[1,1]),1);
for(const group of [a.p42_shapes,a.p43_conversions,a.p44_mixed_to_fraction,a.p44_fraction_to_mixed]){
 for(const {mixed:[whole,num,den],fraction} of group){
  assert.ok(whole>=0&&num>=0&&num<den&&den>0);
  assert.equal(compare([whole*den+num,den],fraction),0,JSON.stringify({whole,num,den,fraction}));
 }
}
const g=a.p44_greater_than_three_and_half;
assert.deepEqual(g.candidates.filter(v=>compare(v,g.boundary)>0),g.greater);
assert.equal(compare([7,2],g.boundary),0,'equal to boundary is not greater');
for(let i=1;i<a.p45_ascending.length;i++)assert.equal(compare(a.p45_ascending[i-1],a.p45_ascending[i]),-1);
console.log('PASS: selected p42–45 draft calculations and ordering (not full content or AV review)');

const b=JSON.parse(fs.readFileSync('tools/math-film/chapter2/answers-p51-52.json','utf8'));
const toFrac=([w,n,d])=>[w*d+n,d];
const add=([a,b],[c,d])=>[a*d+c*b,b*d],sub=([a,b],[c,d])=>[a*d-c*b,b*d];
const eq=(x,y)=>assert.equal(compare(x,y),0,JSON.stringify({x,y}));
eq(add(toFrac([2,1,5]),[1,2]),toFrac(b.p51_classwork[0].answer));
eq(add([3,1],toFrac([1,1,4])),toFrac(b.p51_classwork[1].answer));
eq(sub(toFrac([5,1,2]),toFrac([1,1,3])),toFrac(b.p51_classwork[2].answer));
eq(sub([14,1],[1,4]),toFrac(b.p51_classwork[3].answer));
eq(sub(toFrac([4,1,6]),[2,1]),toFrac(b.p51_classwork[4].answer));
eq(add(toFrac([7,1,4]),toFrac([1,1,3])),toFrac(b.p51_ex1[0].answer));
eq(add(toFrac([7,1,2]),toFrac([2,3,4])),toFrac(b.p51_ex1[1].answer));
eq(sub(toFrac([3,2,5]),[2,1]),toFrac(b.p51_ex1[2].answer));
eq(sub(toFrac([8,1,10]),[7,10]),toFrac(b.p51_ex1[3].answer));
eq(add([5,1],toFrac([1,2,3])),toFrac(b.p51_ex1[4].answer));
eq(sub(toFrac([5,2,5]),toFrac([2,4,5])),toFrac(b.p51_ex1[5].answer));
eq(sub(toFrac([3,2,3]),toFrac([2,1,3])),toFrac(b.p51_ex1[6].answer));
eq(sub([8,1],toFrac([3,1,4])),toFrac(b.p51_ex1[7].answer));
eq(sub(toFrac(b.p51_ex2_driving.maryam),toFrac(b.p51_ex2_driving.sadiqeh)),toFrac(b.p51_ex2_driving.diff));
eq(add(toFrac(b.p51_ex2_driving.maryam),toFrac(b.p51_ex2_driving.sadiqeh)),toFrac(b.p51_ex2_driving.sum));
eq(add(toFrac(b.p51_ex3_sum.a),toFrac(b.p51_ex3_sum.b)),toFrac(b.p51_ex3_sum.sum));
eq(sub(toFrac(b.p52_ex4_paper.mina),toFrac(b.p52_ex4_paper.samaneh)),toFrac(b.p52_ex4_paper.diff));
eq(toFrac(b.p52_ex5_correct.mixed),b.p52_ex5_correct.fraction);
eq(sub(toFrac(b.p52_ex6_sub.a),toFrac(b.p52_ex6_sub.b)),toFrac(b.p52_ex6_sub.answer));
eq(sub(toFrac(b.p52_ex7_blanks[0].a),toFrac(b.p52_ex7_blanks[0].blank)),toFrac(b.p52_ex7_blanks[0].result));
eq(add(toFrac(b.p52_ex7_blanks[1].a),toFrac(b.p52_ex7_blanks[1].blank)),toFrac(b.p52_ex7_blanks[1].result));
eq(sub([1,1],add(toFrac(b.p52_ex8_mosque.p1),toFrac(b.p52_ex8_mosque.p2))),toFrac(b.p52_ex8_mosque.remaining));
console.log('PASS: p51–52 exact rational arithmetic checks (not film or AV review)');

// Exact rational verification for Chapter 2 Lesson 3 (ضرب کسرها, pages 53–58).
const p53 = JSON.parse(fs.readFileSync('tools/math-film/chapter2/answers-p53-58.json', 'utf8'));
const gcdN = (a, b) => b ? gcdN(b, a % b) : Math.abs(a);
const norm = (n, d) => { const g = gcdN(n, d); return [n / g, d / g]; };
const mulF = (a, b) => norm(a[0] * b[0], a[1] * b[1]);
const eqF = (a, b) => { const x = norm(a[0], a[1]), y = norm(b[0], b[1]); assert.deepEqual(x, y); };
const eqMix = (f, m) => eqF(f, norm(m[0] * m[2] + m[1], m[2]));

eqF(mulF([p53.p53_activity_apples.people, 1], p53.p53_activity_apples.per_person), p53.p53_activity_apples.total_apples);
eqF(mulF([4, 1], [1, 3]), p53.p53_class1.answer); eqMix(p53.p53_class1.answer, p53.p53_class1.mixed);
eqF(mulF([5, 1], [1, 2]), p53.p54_class2_milk.answer); eqMix(p53.p54_class2_milk.answer, p53.p54_class2_milk.mixed);
for (const sh of p53.p54_class3_shapes) { eqF(mulF([sh.groups, 1], sh.unit_frac), sh.answer); eqMix(sh.answer, sh.mixed); }
eqF(mulF([9, 1], [3, 4]), p53.p54_class4[0].answer); eqMix(p53.p54_class4[0].answer, p53.p54_class4[0].mixed);
eqF(mulF([5, 1], [1, 8]), p53.p54_class4[1].answer);
eqF(mulF([7, 1], [2, 5]), p53.p54_class4[2].answer); eqMix(p53.p54_class4[2].answer, p53.p54_class4[2].mixed);
eqF(mulF(p53.p54_activity_bread.used_frac, [p53.p54_activity_bread.loaves, 1]), p53.p54_activity_bread.answer);
eqF(mulF([2, 5], [24, 1]), p53.p55_class1_library.printed_exact);
eqF(mulF([2, 5], [25, 1]), p53.p55_class1_library.corrected_25_students);
eqF(mulF([2, 3], [24, 1]), p53.p55_class1_library.corrected_2_3_frac);
eqF(mulF([2, 5], [8, 1]), p53.p55_class2.answer); eqMix(p53.p55_class2.answer, p53.p55_class2.mixed);
eqF(mulF(p53.p55_class3_axis.frac_blank, [12, 1]), p53.p55_class3_axis.two_thirds);
eqF(mulF([2, 3], [12, 1]), p53.p55_class5_cubes[0].answer);
eqF(mulF([1, 2], [8, 1]), p53.p55_class5_cubes[1].answer);
eqF(mulF(p53.p56_activity_bees.bees_of_insects, p53.p56_activity_bees.insects), p53.p56_activity_bees.answer);
eqF(mulF([1, 2], [1, 3]), p53.p56_class1_match[0].answer);
eqF(mulF([1, 2], [1, 2]), p53.p56_class1_match[1].answer);
eqF(mulF([1, 4], [1, 2]), p53.p56_class1_match[2].answer);
for (const c of p53.p56_class2_commute) { eqF(mulF(c.a, c.b), c.answer); eqF(mulF(c.b, c.a), c.answer); }
eqF(mulF(p53.p57_class3_school.amir_of_reza, p53.p57_class3_school.reza), p53.p57_class3_school.answer);
eqF(mulF(p53.p57_ex1_farmer.veg_of_half, p53.p57_ex1_farmer.half), p53.p57_ex1_farmer.answer);
eqF(mulF(p53.p57_ex2_money.zohreh_frac, [p53.p57_ex2_money.zohreh_total, 1]), p53.p57_ex2_money.zohreh_spent);
eqF(mulF(p53.p57_ex2_money.nahid_frac, [p53.p57_ex2_money.nahid_total, 1]), p53.p57_ex2_money.nahid_spent);
assert.ok(p53.p57_ex2_money.zohreh_spent[0] > p53.p57_ex2_money.nahid_spent[0]);
eqF(mulF(p53.p57_ex3_pacific.pacific_of_water, p53.p57_ex3_pacific.water), p53.p57_ex3_pacific.answer);
// Ex 4: verify 1/5 is strictly closest to 7/8 * 1/5 = 7/40
const ex4 = p53.p57_ex4_closest;
eqF(mulF(ex4.a, ex4.b), ex4.exact);
const dist = (x, y) => Math.abs(x[0] / x[1] - y[0] / y[1]);
const best = ex4.choices.reduce((b, ch) => dist(ch, ex4.exact) < dist(b, ex4.exact) ? ch : b);
eqF(best, ex4.closest);
for (const it of p53.p57_ex5_tf.items) {
  const same = norm(it.given[0], it.given[1]).join('/') === norm(p53.p57_ex5_tf.exact[0], p53.p57_ex5_tf.exact[1]).join('/');
  assert.equal(same, it.correct, it.label);
}
eqF(mulF(p53.p58_ex6_books_example.maryam_frac, [p53.p58_ex6_books_example.maryam_pages, 1]), p53.p58_ex6_books_example.maryam_read);
eqF(mulF(p53.p58_ex6_books_example.nasrin_frac, [p53.p58_ex6_books_example.nasrin_pages, 1]), p53.p58_ex6_books_example.nasrin_read);
assert.ok(p53.p58_ex6_books_example.nasrin_read[0] > p53.p58_ex6_books_example.maryam_read[0]);
eqF(mulF([1, 4], [3, 5]), p53.p58_ex7[0].answer);
eqF(mulF([5, 1], [3, 10]), p53.p58_ex7[1].answer); eqMix(p53.p58_ex7[1].answer, p53.p58_ex7[1].mixed);
eqF(mulF([4, 5], [2, 3]), p53.p58_ex7[2].answer);
eqF(mulF([3, 4], [3, 1]), p53.p58_ex7[3].answer); eqMix(p53.p58_ex7[3].answer, p53.p58_ex7[3].mixed);
eqF(mulF(p53.p58_ex8_axis.frac_blank, [p53.p58_ex8_axis.whole, 1]), [p53.p58_ex8_axis.target, 1]);
eqF(mulF([4, 1], [1, 2]), p53.p58_ex9_stories[0].answer);
eqF(mulF([2, 3], [9, 1]), p53.p58_ex9_stories[1].answer);
eqF(mulF([1, 2], [1, 5]), p53.p58_ex9_stories[2].answer);
eqF(mulF(p53.p58_ex10_equiv.target_a, p53.p58_ex10_equiv.target_b), p53.p58_ex10_equiv.target_product);
for (const [x, y] of p53.p58_ex10_equiv.examples) eqF(mulF(x, y), p53.p58_ex10_equiv.target_product);
console.log('PASS: p53–58 (Lesson 3: ضرب کسرها) exact rational arithmetic checks (not film or AV review)');

// Exact rational verification for Chapter 2 Lesson 4 (تقسیم کسرها, pages 59–65).
const p59 = JSON.parse(fs.readFileSync('tools/math-film/chapter2/answers-p59-65.json', 'utf8'));
const divF = (a, b) => norm(a[0] * b[1], a[1] * b[0]);

eqF(divF([p59.p59_act1_cookies.cookies, 1], [p59.p59_act1_cookies.people, 1]), p59.p59_act1_cookies.answer);
eqMix(p59.p59_act1_cookies.answer, p59.p59_act1_cookies.mixed);
eqF(divF([p59.p59_act2_cloth.meters, 1], [p59.p59_act2_cloth.people, 1]), p59.p59_act2_cloth.answer);
eqMix(p59.p59_act2_cloth.answer, p59.p59_act2_cloth.mixed);
eqF(divF([p59.p60_cls1_milk.liters, 1], [p59.p60_cls1_milk.people, 1]), p59.p60_cls1_milk.answer);
for (const r of p59.p60_cls2) { eqF(divF([r.a, 1], [r.b, 1]), r.answer); eqF(mulF([r.a, 1], r.mul), r.answer); }
eqF(divF(p59.p61_act1_gyms.land, [p59.p61_act1_gyms.gyms, 1]), p59.p61_act1_gyms.answer);
eqF(divF(p59.p61_act2_paper.paper, [p59.p61_act2_paper.parts, 1]), p59.p61_act2_paper.answer);
eqF(divF(p59.p62_cls1_cake.cake, [p59.p62_cls1_cake.parts, 1]), p59.p62_cls1_cake.answer);
for (const r of p59.p62_cls2) eqF(divF(r.a, [r.b, 1]), r.answer);
eqF(divF([p59.p62_act1_sandwiches.sandwiches, 1], p59.p62_act1_sandwiches.per_guest), p59.p62_act1_sandwiches.guests);
eqF(divF([p59.p63_act2_ribbon.meters, 1], p59.p63_act2_ribbon.piece), p59.p63_act2_ribbon.pieces);
eqF(divF([p59.p63_cls1_airport.hours, 1], p59.p63_cls1_airport.per_plane), p59.p63_cls1_airport.planes);
for (const r of p59.p63_cls2) eqF(divF([r.a, 1], r.b), r.answer);
for (const r of p59.p64_ex1) eqF(divF([r.a, 1], [r.b, 1]), r.answer);
for (const r of p59.p64_ex2) eqF(divF(r.a, r.b), r.answer);
eqF(divF(p59.p64_ex3_export.frac, [p59.p64_ex3_export.countries, 1]), p59.p64_ex3_export.answer);
eqF(divF([p59.p64_ex4_tea.kg, 1], p59.p64_ex4_tea.pack), p59.p64_ex4_tea.packs);
for (const r of p59.p65_ex5_stories) eqF(divF(r.a, r.b), r.answer);
eqF(divF([1, 6], [2, 1]), p59.p65_ex6_tf.a_correct);
assert.notDeepEqual(divF([1, 6], [2, 1]), p59.p65_ex6_tf.a_wrong);
eqF(divF([4, 1], [1, 2]), p59.p65_ex6_tf.b_correct);
assert.notDeepEqual(divF([4, 1], [1, 2]), p59.p65_ex6_tf.b_wrong);
assert.ok(p59.p65_ex7_cakes.group7_share[0] * p59.p65_ex7_cakes.group3_share[1] > p59.p65_ex7_cakes.group3_share[0] * p59.p65_ex7_cakes.group7_share[1]);
eqF(divF([1, 2], [3, 1]), p59.p65_ex8_noncommute.lhs);
eqF(divF([3, 1], [1, 2]), p59.p65_ex8_noncommute.rhs);
assert.notDeepEqual(p59.p65_ex8_noncommute.lhs, p59.p65_ex8_noncommute.rhs);
console.log('PASS: p59–65 (Lesson 4: تقسیم کسرها) exact rational arithmetic checks (not film or AV review)');

// Exact rational verification for Chapter 2 Lesson 5 (ضرب عددهای مخلوط و ساده‌کردن، pages 66–71).
const p66 = JSON.parse(fs.readFileSync('tools/math-film/chapter2/answers-p66-71.json', 'utf8'));
const addF = (a, b) => norm(a[0] * b[1] + b[0] * a[1], a[1] * b[1]);
const sumF = list => list.reduce(addF, [0, 1]);

eqF(toFrac(p66.p66_act_garden.width), p66.p66_act_garden.sahar_fracs[0]);
eqF(toFrac(p66.p66_act_garden.length), p66.p66_act_garden.sahar_fracs[1]);
eqF(mulF(p66.p66_act_garden.sahar_fracs[0], p66.p66_act_garden.sahar_fracs[1]), p66.p66_act_garden.answer_frac);
eqMix(p66.p66_act_garden.answer_frac, p66.p66_act_garden.answer_mixed);
eqF(sumF(p66.p66_act_garden.brother_parts), p66.p66_act_garden.answer_frac);

eqF(toFrac(p66.p67_cls1.a), p66.p67_cls1.fracs[0]);
eqF(toFrac(p66.p67_cls1.b), p66.p67_cls1.fracs[1]);
eqF(mulF(p66.p67_cls1.fracs[0], p66.p67_cls1.fracs[1]), p66.p67_cls1.answer_frac);
eqMix(p66.p67_cls1.answer_frac, p66.p67_cls1.answer_mixed);
eqF(sumF(p66.p67_cls1.area_parts), p66.p67_cls1.answer_frac);

for (const r of p66.p67_cls2) {
  eqF(mulF(toFrac(r.a), toFrac(r.b)), r.answer_frac);
  eqMix(r.answer_frac, r.answer_mixed);
}
eqF(mulF(p66.p67_act1_football.football_of_sports, p66.p67_act1_football.sports), p66.p67_act1_football.answer);
for (const r of p66.p68_act2_cancel) eqF(mulF(r.a, r.b), r.answer);
for (const r of p66.p68_cls) {
  eqF(mulF(r.a, r.b), r.answer);
  if (r.mixed) eqMix(r.answer, r.mixed);
}
for (const f of [...p66.p69_act1_equiv.given, ...p66.p69_act1_equiv.examples]) eqF(f, p66.p69_act1_equiv.base);
eqF(p66.p69_act2_simplify.raw, p66.p69_act2_simplify.step1);
eqF(p66.p69_act2_simplify.raw, p66.p69_act2_simplify.answer);
for (const r of p66.p69_act3_simplify) eqF(r.raw, r.answer);
for (const r of p66.p69_act4_pre_cancel) eqF(mulF(r.a, r.b), r.answer);
for (const r of p66.p70_cls1) {
  eqF(mulF(r.a, r.b), r.answer);
  if (r.mixed) eqMix(r.answer, r.mixed);
}
for (const it of p66.p70_cls2_odd_one_out.items) {
  eqF(it.raw, it.simplified);
  const isTwoThirds = norm(it.raw[0], it.raw[1]).join('/') === '2/3';
  assert.equal(isTwoThirds, it.same);
}
for (const r of p66.p70_ex1) {
  eqF(mulF(toFrac(r.a), toFrac(r.b)), r.answer_frac);
  eqMix(r.answer_frac, r.answer_mixed);
}
assert.equal(p66.p70_ex2_land.approx_length * p66.p70_ex2_land.approx_width, p66.p70_ex2_land.approx_area);
eqF(mulF(toFrac(p66.p70_ex2_land.length), toFrac(p66.p70_ex2_land.width)), p66.p70_ex2_land.exact_frac);
eqMix(p66.p70_ex2_land.exact_frac, p66.p70_ex2_land.exact_mixed);

const ex3 = p66.p71_ex3_closest_half;
const best3 = ex3.choices.reduce((b, ch) => dist(ch, ex3.target) < dist(b, ex3.target) ? ch : b);
eqF(best3, ex3.closest);
for (const it of p66.p71_ex4_eq_three_quarters.items) {
  eqF(it.raw, it.simplified);
  const isEq = norm(it.raw[0], it.raw[1]).join('/') === '3/4';
  assert.equal(isEq, it.equal, it.label);
}
for (const r of p66.p71_ex5) { eqF(mulF(r.a, r.b), r.answer); if (r.mixed) eqMix(r.answer, r.mixed); }
for (const r of p66.p71_ex6) { eqF(mulF(r.a, r.b), r.answer); if (r.mixed) eqMix(r.answer, r.mixed); }
for (const f of p66.p71_ex7_equiv.examples) eqF(f, p66.p71_ex7_equiv.base);
console.log('PASS: p66–71 (Lesson 5: ضرب مخلوط و ساده‌کردن) exact rational arithmetic checks (not film or AV review)');

// Exact rational verification for Chapter 2 Review & Puzzle (مرور فصل و معما، pages 72–76).
const p72 = JSON.parse(fs.readFileSync('tools/math-film/chapter2/answers-p72-76.json', 'utf8'));
const relMap = { '>': 1, '<': -1, '=': 0 };
for (const it of p72.p72_write1_compare_half.items) {
  assert.equal(compare(it.frac, p72.p72_write1_compare_half.boundary), relMap[it.relation]);
}
eqF(divF([p72.p72_write2_cakes.cakes, 1], [p72.p72_write2_cakes.people, 1]), p72.p72_write2_cakes.share);
assert.equal(compare(p72.p72_write3_compare.b, p72.p72_write3_compare.a), 1);
eqF(p72.p72_write3_compare.a, p72.p72_write3_compare.a_cd);
eqF(p72.p72_write3_compare.b, p72.p72_write3_compare.b_cd);
eqF(addF(p72.p72_write4_nader.book, p72.p72_write4_nader.bag), p72.p72_write4_nader.sum);
eqMix(p72.p72_write4_nader.sum, p72.p72_write4_nader.mixed);
assert.equal(compare(p72.p72_write4_nader.sum, [1, 1]), 1);
eqF(addF(toFrac(p72.p72_ex1_water.cold), toFrac(p72.p72_ex1_water.warm)), p72.p72_ex1_water.sum_frac);
eqMix(p72.p72_ex1_water.sum_frac, p72.p72_ex1_water.sum_mixed);
eqF(addF(toFrac(p72.p72_ex2_story.a), toFrac(p72.p72_ex2_story.b)), p72.p72_ex2_story.sum_frac);
const start3 = toFrac(p72.p73_ex3_inequality.start);
eqF(sub(start3, p72.p73_ex3_inequality.bound_right), p72.p73_ex3_inequality.max_exclusive);
for (const ex of p72.p73_ex3_inequality.examples) assert.equal(compare(sub(start3, ex), p72.p73_ex3_inequality.bound_right), 1);
eqF(mulF(p72.p73_ex4_wheat.mohsen_land, p72.p73_ex4_wheat.wheat_of_mohsen), p72.p73_ex4_wheat.answer);
eqF(sub(toFrac(p72.p73_ex5_sub.a), toFrac(p72.p73_ex5_sub.b)), p72.p73_ex5_sub.answer);
for (const r of p72.p73_ex6_products) {
  eqF(mulF(toFrac(r.a), toFrac(r.b)), r.answer);
  if (r.mixed) eqMix(r.answer, r.mixed);
}
// Verify p74 Ex 7: the 4 triples partition all 12 cells of the 3x4 grid exactly!
const cellKey = m => norm(m[0] * m[2] + m[1], m[2]).join('/');
const gridMultiset = p72.p74_ex7_table.cells.map(cellKey).sort();
const tripleMultiset = [];
for (const tr of p72.p74_ex7_table.triples) {
  eqF(addF(toFrac(tr.a), toFrac(tr.b)), toFrac(tr.sum));
  eqF(sub(toFrac(tr.sum), toFrac(tr.a)), toFrac(tr.b));
  tripleMultiset.push(cellKey(tr.a), cellKey(tr.b), cellKey(tr.sum));
}
assert.deepEqual(tripleMultiset.sort(), gridMultiset, 'p74 ex7: 4 triples partition all 12 cells');
const q8 = p72.p74_ex8_blanks;
eqF(mulF(q8.a.lhs, q8.a.rhs), q8.a.answer); eqMix(q8.a.answer, q8.a.mixed);
eqF(divF(q8.b.dividend, q8.b.blank), q8.b.quotient);
eqF(divF(q8.p.dividend, q8.p.divisor), q8.p.blank2);
eqF(mulF(q8.p.dividend, q8.p.blank1), q8.p.blank2);
eqF(addF(toFrac(q8.t.a), q8.t.blank), q8.t.sum);
eqF(divF(q8.th.dividend, q8.th.blank), q8.th.result);
eqF(sub(toFrac(q8.j.blank), q8.j.sub), toFrac(q8.j.result));
const pz = p72.p75_puzzle;
for (const s of pz.samples) assert.equal(s.total, 4 * s.n + 2);
assert.equal(pz.part_a_unsimplified[0], pz.part_a_n);
assert.equal(pz.part_a_unsimplified[1], 4 * pz.part_a_n + 2);
eqF(pz.part_a_unsimplified, pz.part_a_simplified);
assert.equal(pz.part_b_target[0], pz.part_b_n);
assert.equal(pz.part_b_target[1], 4 * pz.part_b_n + 2);
console.log('PASS: p72–76 (Chapter 2 Review & Puzzle) exact rational arithmetic checks (not film or AV review)');
