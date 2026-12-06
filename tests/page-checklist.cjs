// چک‌لیست ثابت صفحه‌های حکیمستان (AGENTS.md ← «چک‌لیست هر صفحه یا بازی تازه»):
// هر صفحهٔ HTML سایت باید به حکیم کور، حکیم همراه/پنل معلم (برای بازی‌ها)، ردیاب بازدید، سرویس‌ورکر،
// نقشهٔ سایت و نام‌های پنل معلم وصل باشد. صفحهٔ تازه‌ای که چیزی کم داشته باشد، CI را قرمز می‌کند.
'use strict';
const { execFileSync } = require('child_process');
const path = require('path');
const root = path.join(__dirname, '..');
try {
  const out = execFileSync(process.execPath, [path.join(root, 'tools/check-page.cjs'), '--all', '--quiet'], { cwd: root, encoding: 'utf8' });
  console.log('page-checklist: every site page passes the AGENTS.md checklist' + out.replace(/\s+$/, '').replace(/^\s+/, ' — '));
} catch (e) {
  console.error((e.stdout || '') + (e.stderr || ''));
  console.error('page-checklist: some pages miss required site wiring (see AGENTS.md). Fix them, or add a deliberate exception in tools/check-page.cjs only if the owner asked for it.');
  process.exit(1);
}
