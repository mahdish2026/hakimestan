#!/usr/bin/env node
/*
 * check-page.cjs — چک‌لیست اتصال یک صفحه/بازی تازه به حکیمستان (AGENTS.md ← «چک‌لیست هر صفحه یا بازی تازه»)
 *
 *   node tools/check-page.cjs games/oloom5-d12.html [more.html …]
 *   node tools/check-page.cjs --all          (همهٔ صفحه‌های سایت؛ در CI: tests/page-checklist.cjs)
 *
 * برای هر صفحه می‌سنجد: لایه‌های مشترک (CSP، a11y، security، sw-register، متادیتا)، حکیم کور،
 * حکیم همراه و گزارش به پنل معلم (برای بازی‌ها)، ردیاب بازدید، راه بازگشت، کش سرویس‌ورکر،
 * نقشهٔ سایت و نام صفحه/بازی در پنل معلم. خروجی ۱ یعنی دست‌کم یک مورد «لازم» کم است.
 */
'use strict';
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');
const args = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const ALL = process.argv.includes('--all');
const REFERENCE_ARTIFACT = 'برنامهٔ درس — دفاع از میهن، صفحه\u200cهای ۶۲ و ۶۳ (1).html';
const trackedHtml = ALL ? require('child_process').execFileSync('git', ['-c', 'core.quotePath=false', 'ls-files', '-z', '--', '*.html'], { cwd: root, encoding: 'utf8' }).split('\0').filter(Boolean).filter((f) => f !== REFERENCE_ARTIFACT) : args;
const files = (ALL ? trackedHtml.filter((f) => !/^(panels|assessment|tools)\//.test(f)) : trackedHtml).map((f) => path.relative(root, path.resolve(f)).split(path.sep).join('/'));
if (!files.length) { console.error('usage: node tools/check-page.cjs <page.html> [...] | --all'); process.exit(2); }

/* استثناهای عمدی (فقط همین‌ها؛ صفحهٔ تازه استثنا ندارد مگر صاحب پروژه بخواهد):
   SPECIAL: صفحه‌های سیستمی/حریم خصوصی/زیرصفحهٔ درون‌قابی که حکیم و ردیاب ندارند.
   NO_CORE: ابزارهای آموزگار و صفحه‌های کمکی که شخصیت حکیم را نشان نمی‌دهند (ردیاب دارند). */
const SPECIAL = new Set(['404.html', 'offline.html', 'privacy.html', 'games/math-decimals-teacher.html']);
const NO_CORE = new Set(['darsgah.html', 'judges.html', 'payamresan.html', 'videos.html', 'install-pwa.html', 'games/teacher.html']);
const isEmbedded = (rel) => /^games\/lab2d-apps\//.test(rel);
const sw = read('sw.js'), sitemap = read('sitemap.xml'), teacher = read('panels/teacher.html');
let failed = 0;

for (const rel of files) {
  if (!fs.existsSync(path.join(root, rel))) { console.log(`\n✗ ${rel}: فایل نیست`); failed++; continue; }
  const html = read(rel);
  const isGame = /^games\//.test(rel) && !/teacher/i.test(rel);
  const depth = rel.split('/').length - 1, pre = '../'.repeat(depth);
  // اسکریپت‌های بیرونی صفحه + فایل‌های JS محلی‌ای که بار می‌کند (برای یافتن گزارش به پنل در موتورهای جدا)
  const srcs = [...html.matchAll(/<script[^>]+src="([^"]+)"/g)].map((m) => m[1]);
  const localPaths = srcs.filter((s) => !/^https?:/.test(s)).map((s) => path.posix.normalize(path.posix.join(path.posix.dirname(rel), s.split('?')[0])))
    .filter((p) => fs.existsSync(path.join(root, p)));
  const localJs = localPaths.map((p) => read(p)).join('\n');
  const all = html + '\n' + localJs;
  // هر بازدید فقط یک بار: hakim-visit.js یا یک اسکریپت خودِ صفحه که logVisit می‌فرستد — نه هر دو
  const visitSources = (srcs.some((x) => /hakim-visit\.js$/.test(x)) ? 1 : 0) + (/action:\s*['"]logVisit/.test(html.replace(/<script[^>]+src=[^>]*><\/script>/g, '')) ? 1 : 0)
    + localPaths.filter((p) => !/hakim-visit\.js$/.test(p) && /action:\s*['"]logVisit/.test(read(p))).length;
  const gid = path.basename(rel, '.html');
  // شناسه‌هایی که صفحه با آن‌ها به پنل گزارش می‌دهد: نام فایل + gameId/game_id/GAME_ID ثابت در کد
  const ids = [gid, ...[...all.matchAll(/(?:gameId|game_id|GAME_ID)\s*[:=]\s*'([a-z0-9][a-z0-9-]*)'/g)].map((m) => m[1])];
  if (SPECIAL.has(rel) || isEmbedded(rel)) { if (!process.argv.includes('--quiet')) console.log(`\n${rel}: استثنای عمدی (صفحهٔ سیستمی یا درون‌قابی) — بررسی نشد`); continue; }
  const core = !NO_CORE.has(rel);
  const checks = [
    // [لازم؟, عنوان, شرط]
    [1, 'lang="fa" dir="rtl"، viewport و <title>', /<html[^>]*lang="fa"[^>]*dir="rtl"|<html[^>]*dir="rtl"[^>]*lang="fa"/.test(html) && /name="viewport"/.test(html) && /<title>[^<]+<\/title>/.test(html)],
    [1, 'CSP مشترک (tools/inject-csp.mjs)', /http-equiv="Content-Security-Policy"/.test(html)],
    [1, 'لایه‌های مشترک: a11y.css + hakim-security/a11y/sw-register (tools/inject-core.mjs)', html.includes('css/a11y.css') && html.includes('js/hakim-security.js') && html.includes('js/hakim-a11y.js') && html.includes('js/hakim-sw-register.js')],
    [1, 'متادیتا: canonical + og + description (tools/inject-meta.mjs)', /rel="canonical"/.test(html) && /name="description"/.test(html) && /property="og:title"/.test(html)],
    [core, 'حکیم کور: hakim-core.js', srcs.some((s) => /(^|\/)hakim-core\.js$/.test(s))],
    // استاندارد بازی‌های تازه: حکیم همراه. بازی‌های قدیمی‌تر حکیم را مستقیم با Hakim.init/say/react/renderFace نشان می‌دهند.
    [isGame, 'شخصیت حکیم روی صفحه: js/hakim-companion.js + HakimCompanion.mount({gameId}) (یا Hakim.init/say/react در بازی‌های قدیمی)', (srcs.some((s) => /hakim-companion\.js$/.test(s)) && /HakimCompanion[\s\S]{0,80}mount\(|HC\(\)\.mount\(|\.mount\(\{\s*gameId/.test(all)) || /Hakim\.(init|say|react|renderFace|show)\(|window\.Hakim\b|G\.Hakim\b/.test(all)],
    [isGame, 'گزارش به پنل معلم: reportAnswer/reportStage یا Hakim.saveAnswer/saveSession', /reportAnswer\(|reportStage\(|saveAnswer\(|saveSession\(|action:\s*'(answer|session)'/.test(all)],
    [1, 'ردیاب بازدید: js/hakim-visit.js (یا همان اسکریپت درون‌خطی logVisit)', srcs.some((s) => /hakim-visit\.js$/.test(s)) || /logVisit/.test(all)],
    [1, 'ردیاب فقط یک بار (hakim-visit.js و ردیاب درون‌خطی/اسکریپت خود صفحه با هم نه)', visitSources <= 1],
    [1, 'راه بازگشت: پیوند به لابی/مدرسه یا back-to-lobby.js', srcs.some((s) => /back-to-lobby\.js$/.test(s)) || new RegExp(`href="${pre.replace(/\./g, '\\.')}(index|oloom|farsi|motaleat|math-learning|darsgah)\\.html"`).test(html) || html.includes('href="index.html"')],
    [1, 'پیش‌کش سرویس‌ورکر (sw.js) — و بالا بردن VERSION', sw.includes(`'./${rel}'`)],
    [!/^(panels|assessment)\//.test(rel) && !/teacher|404|offline/.test(rel), 'نقشهٔ سایت (sitemap.xml)', sitemap.includes(`https://hakimistan.ir/${rel === 'index.html' ? '' : rel}</loc>`)],
    [1, 'نام صفحه در پنل معلم (PAGE_NAMES ← آمار بازدید)', teacher.includes(`'${rel}':`)],
    [isGame, `نام بازی در پنل معلم (GAME_NAMES['${gid}'] یا شناسهٔ gameId خودش)`, ids.some((id) => teacher.includes(`'${id}':`))],
    [isGame, `گزینهٔ فیلتر نتایج پنل معلم (<option value="${gid}"> در #fGame)`, ids.some((id) => teacher.includes(`<option value="${id}">`))]
  ];
  const QUIET = process.argv.includes('--quiet');
  const miss = checks.filter(([need, , ok]) => need && !ok);
  if (QUIET && !miss.length) continue;
  console.log(`\n${rel}${isGame ? ' (بازی)' : ''}`);
  for (const [need, title, ok] of checks) {
    if (!need || (QUIET && ok)) continue;
    console.log(`  ${ok ? '✓' : '✗'} ${title}`);
    if (!ok) failed++;
  }
}
console.log(failed ? `\n${failed} مورد کم است — AGENTS.md را ببین.` : '\nهمهٔ موارد چک‌لیست برقرار است.');
process.exit(failed ? 1 : 0);
