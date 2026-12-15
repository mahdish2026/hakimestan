/* Wiring only: these checks do not certify narration, sync or readiness to publish. */
'use strict';
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const ids = ['morakab','morakab27','morakab28','morakab29','olgo30','olgo32','olgo34','morur135','morur137'];
const [sw, sitemap, teacher, family, masir, learning, judges, readme, videos] = ['sw.js','sitemap.xml','panels/teacher.html','js/hakim-family.js','masir-yadgiri.html','math-learning.html','judges.html','README.md','videos.html'].map(read);
const ctx = { self:{registration:{scope:'https://example.org/'}, addEventListener(){}}, URL, Request, Response, console:{log(){},warn(){}}, setTimeout,clearTimeout,Map,caches:{},fetch:async()=>new Response('') };
vm.createContext(ctx); vm.runInContext(sw,ctx);
for (const id of ids) {
  const gid=`math-film-${id}`, page=`games/${gid}.html`;
  let data;vm.runInNewContext(read(`games/math-film/${id}/data.js`),{MATHFILM:{data(v){data=v}}});
  for(const f of [page, `games/math-film/${id}/data.js`, `games/math-film/${id}/anim.js`]) assert.ok(sw.includes(`'./${f}',`),`${f}: precache`);
  for(const scene of data.scenes) assert.ok(ctx.isPhase5Audio(new URL(`https://example.org/games/math-film/${id}/a/${scene.id}.mp3`)),`${id}/${scene.id}: audio cache allowlist`);
  assert.ok(sitemap.includes(`<loc>https://hakimistan.ir/${page}</loc>`),`${id}: sitemap`);
  assert.ok(teacher.includes(`<option value="${gid}">`) && teacher.includes(`'${gid}':'`) && teacher.includes(`'${page}':'`),`${id}: teacher panel`);
  for(const text of [family,masir]) assert.ok(text.includes(`id: '${gid}'`) && text.includes(`film: '${id}'`),`${id}: catalogue`);
  assert.ok(masir.includes(`href: '${page}' }`),`${id}: calendar`);
  assert.ok(learning.includes(`<a href="${page}" class="film-card" data-film="${id}" data-total="${data.scenes.filter(s=>!s.card).length}"`),`${id}: school shelf and count`);
  const card = learning.match(new RegExp(`<a href="${page.replace(/\./g, '\\.')}" class="film-card"[\\s\\S]*?<\\/a>`));
  assert.ok(card && !card[0].includes('پیش‌نویس') && !card[0].includes('data-kind="draft"'), `${id}: visible as a film`);
  assert.ok(!data.summary.includes('پیش‌نویس') && !data.summary.includes('ادامهٔ این درس و فصل هنوز آماده نشده'), `${id}: accurate film description`);
  assert.ok(judges.includes(`<a href="${page}">`) && readme.includes(`| \`${gid}.html\` |`),`${id}: judges and README`);
  assert.ok(!videos.includes(page),`${id}: not in videos`);
}
assert.ok(learning.includes('بازبینی شنیداری کامل آن‌ها هنوز انجام نشده است'), 'school shelf discloses the remaining listening review');
console.log('PASS: 9 chapter-one films wired with an honest listening-review disclosure');
