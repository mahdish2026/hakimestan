// Run with: npm install --no-save --package-lock=false jsdom@26 && node tests/math-olgoha-book31.cjs
const fs = require('node:fs');
const assert = require('node:assert/strict');
const { JSDOM } = require('jsdom');
const html = fs.readFileSync('games/math-olgoha.html', 'utf8');
const dom = new JSDOM('<!doctype html><div id="visual"></div>', {runScripts:'outside-only'});
const w = dom.window;
// Evaluate the actual drawing and walkthrough helpers, with a real DOM.
const helpers = html.slice(html.indexOf('function svg(w,h,inner)'), html.indexOf('\nfunction matchHouses('));
w.eval(helpers);
const el = w.document.getElementById('visual');
el.innerHTML = w.triangleWalkthrough();
w.mountTriangleWalkthrough(el);
for (let n=1; n<=4; n++) {
  assert.equal(el.querySelectorAll('svg g').length, n, 'one group per triangle');
  // Each real match has two SVG strokes; there are three matches per triangle.
  assert.equal(el.querySelectorAll('svg line').length, n*3*2);
  assert.equal(el.querySelectorAll('.tri-new').length, 1);
  assert.match(el.querySelector('[data-tri-text]').textContent, new RegExp(['۳ چوب','۶ چوب','۹ چوب','۱۲ چوب'][n-1]));
  if(n<4) el.querySelector('[data-tri-next]').click();
}
assert.ok(el.querySelector('[data-tri-next]').disabled);
el.querySelector('[data-tri-prev]').click();
assert.equal(el.querySelectorAll('svg g').length, 3);
assert.doesNotMatch(el.textContent, /[0-9]/, 'visible walkthrough numbers are Persian');
// Evaluate the actual question bank while stubbing the figure helpers.
const begin = html.indexOf('const STEPS = [');
let i=html.indexOf('[',begin), depth=0, end=i;
for(;end<html.length;end++){if(html[end]==='[')depth++;else if(html[end]===']'&&!--depth)break;}
const stub=new Proxy({}, {has:()=>true,get:(o,k)=>k===Symbol.unscopables?undefined:(typeof k==='string'&&k in globalThis?globalThis[k]:()=> '')});
const steps=new Function('stub','with(stub){return '+html.slice(i,end+1)+'}')(stub);
const table=steps.find(s=>s.title==='الف) جدول مثلث‌های چوب‌کبریتی');
assert.deepEqual(Object.values(table.table.answers),[3,6,9,12,15]);
const tenth=steps.find(s=>s.title==='شکل دهم مثلث‌ها چند چوب‌کبریت دارد؟');
assert.equal(tenth.answer,30);
const sixteen=steps.find(s=>s.title==='آیا شکلی با ۱۶ چوب‌کبریت ساخته می‌شود؟');
assert.equal(sixteen.answer,2); assert.match(sixteen.options[2],/خیر/);
console.log('PASS: page 31 triangles, book answers, animated step controls and Persian digits');
dom.window.close();
