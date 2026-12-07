#!/usr/bin/env node
/* سرور «پاسخ‌های امن» (server/secure-answers/Code.gs) روی شبیه‌ساز Apps Script:
   - کارهای دانش‌آموز: ورود، پاسخ بعد از تلاش، آزمون، سقف ساعتی، کد باطل/منقضی
   - کارهای مدیریت (صفحهٔ panels/codes.html): فقط با کد آموزگار؛ افزودن، ویرایش، کد تازه، حذف، تنظیمات، گزارش
   - هرگز آخرین کد فعال آموزگار حذف یا باطل نمی‌شود */
'use strict';
const assert = require('assert');
const { createServer, sampleSeed } = require('./helpers/gas-mock.cjs');

const srv = createServer(sampleSeed());
const T = 'TCHRAAAABBBB', J = 'JDGECCCC', S = 'STDNDDDD';
const codes = () => srv.sheets['کدها'].data.slice(1);

// ── عمومی ──
assert.deepStrictEqual(srv.get(), { ok: true, service: 'hakim-secure-answers', v: '1.2' });
assert.strictEqual(srv.post({ action: 'ping' }).v, '1.2');
assert.strictEqual(srv.post('{bad').error, 'bad-request');
assert.strictEqual(srv.post({ action: 'login', code: 'NOPE-NOPE' }).error, 'code');

// ── دانش‌آموز ──
assert.deepStrictEqual(srv.post({ action: 'login', code: 'stdn-dddd' }), { ok: true, name: 'سارا احمدی', role: 'student' });
assert.strictEqual(srv.post({ action: 'answer', code: S, lesson: '05', id: 'a-11111111', attempt: '' }).error, 'attempt');
assert.strictEqual(srv.post({ action: 'answer', code: S, lesson: '05', id: 'a-11111111', attempt: 'فکر می‌کنم' }).answer, 'پاسخ یک');
assert.strictEqual(srv.post({ action: 'answer', code: S, lesson: '05', id: 'a-33333333', attempt: 'سلام' }).error, 'not-found', 'answer of another lesson');
let q = srv.post({ action: 'quiz', code: S, lesson: '05', id: 'q-44444444', choice: 'الف' });
assert.deepStrictEqual([q.correct, q.answer], [false, undefined], 'wrong choice must not reveal the answer');
q = srv.post({ action: 'quiz', code: S, lesson: '05', id: 'q-44444444', choice: 'گزینهٔ  درست' });
assert.strictEqual(q.correct, true);
assert.strictEqual(srv.post({ action: 'lessonAll', code: S, lesson: '05' }).error, 'teacher-only');

// ── پله‌پله تا پاسخ: یک پله در هر بار، به‌ترتیب، هر بار با فکر خود دانش‌آموز ──
const step = (n, attempt, extra) => srv.post(Object.assign({ action: 'step', code: S, lesson: '05', id: 's-55555555', step: n, attempt }, extra || {}));
assert.strictEqual(step(1, '').error, 'attempt', 'no step without an attempt');
assert.strictEqual(step(3, 'حدس من').error, 'order', 'cannot skip to the short answer');
assert.strictEqual(step(3, 'حدس من').next, 1);
let s1 = step(1, 'حدس من');
assert.deepStrictEqual([s1.ok, s1.step, s1.text, s1.last], [true, 1, 'راهنما یک', false]);
assert.strictEqual(step(4, 'باز هم').error, 'order');
assert.strictEqual(step(2, 'فکر دوم').text, 'راهنما دو');
assert.strictEqual(step(3, 'فکر سوم').text, 'کوتاه');
s1 = step(4, 'فکر چهارم');
assert.deepStrictEqual([s1.text, s1.last], ['کامل', true]);
assert.strictEqual(step(1, 'دوباره').text, 'راهنما یک', 'an opened step can be seen again');
assert.strictEqual(step(5, 'x y').error, 'bad-request');
assert.strictEqual(step(1, 'سلام', { id: 'a-11111111' }).error, 'bad-request', 'step ids only');
assert.strictEqual(step(1, 'سلام', { id: 's-66666666' }).error, 'not-found', 'step of another lesson');
assert.strictEqual(step(1, 'سلام', { id: 's-77777777' }).error, 'not-found');
const tStep = srv.post({ action: 'step', code: T, lesson: '05', id: 's-55555555', step: 4, attempt: '' });
assert.strictEqual(tStep.text, 'کامل', 'teacher may open any step directly');
const all5 = srv.post({ action: 'lessonAll', code: T, lesson: '05' });
assert.deepStrictEqual(all5.steps, [{ id: 's-55555555', page: '۳۶', sec: 'متن درس', n: '۱', q: 'پرسش پله', steps: ['راهنما یک', 'راهنما دو', 'کوتاه', 'کامل'] }]);

// ── مدیریت فقط با کد آموزگار ──
for (const c of [S, J]) for (const a of ['adminList', 'adminAdd', 'adminUpdate', 'adminRegen', 'adminDelete', 'adminSettings', 'adminLog', 'adminClearCache']) {
  assert.strictEqual(srv.post({ action: a, code: c, people: [{ name: 'x' }], target: S, targets: [S], patch: { active: false }, settings: { log: 0 } }).error, 'teacher-only', `${a} must be teacher-only`);
}
assert.strictEqual(codes()[2][3], true, 'student row untouched by denied admin calls');

let L = srv.post({ action: 'adminList', code: T });
assert.ok(L.ok && L.v === '1.2');
assert.deepStrictEqual(L.rows.map((r) => [r.name, r.role, r.active, r.expires]), [['مهدی شریفیان', 'teacher', true, ''], ['داوران جشنواره', 'judge', true, '2027-06-30'], ['سارا احمدی', 'student', true, '']]);
assert.strictEqual(L.activity['سارا احمدی'].answers, 1);
assert.strictEqual(L.activity['سارا احمدی'].quiz, 2);
assert.strictEqual(L.activity['سارا احمدی'].right, 1);
assert.deepStrictEqual(L.bank['05'], { answers: 2, quiz: 1, steps: 1 });
assert.strictEqual(L.activity['سارا احمدی'].steps, 5, 'every opened step is counted');
assert.strictEqual(L.totals.stepsWeek, 6);
assert.ok(L.log.some((l) => l.action === 'پله 2' && l.text === 'فکر دوم'), 'each step attempt is in the log');
assert.strictEqual(L.settings.steps_per_hour, 160);
assert.strictEqual(L.settings.answers_per_hour, 40);
assert.ok(L.log.length >= 5 && L.log[0].t >= L.log[L.log.length - 1].t, 'log is newest first');
assert.ok(L.log.some((l) => l.action === 'پاسخ' && l.text === 'فکر می‌کنم'), 'student attempt is in the log');

// افزودن
let r = srv.post({ action: 'adminAdd', code: T, people: [{ name: '  علی   رضایی ', role: 'student', note: 'پنجم الف' }, { name: 'داور دوم', role: 'judge', expires: '2027-07-01' }, { name: '' }, { name: 'تاریخ بد', expires: 'x' }] });
assert.ok(r.ok, JSON.stringify(r));
assert.strictEqual(r.made.length, 2, 'empty names and bad dates are skipped');
assert.strictEqual(r.made[0].name, 'علی رضایی');
assert.match(r.made[0].code, /^[A-HJKMNP-Z2-9]{4}-[A-HJKMNP-Z2-9]{4}$/);
const ali = r.made[0].code, judge2 = r.made[1].code;
assert.strictEqual(srv.post({ action: 'login', code: ali }).name, 'علی رضایی', 'new code works at once');
assert.ok(codes()[4][4] instanceof Date, 'expiry written as a date');
L = srv.post({ action: 'adminList', code: T });
assert.strictEqual(L.rows.find((x) => x.name === 'داور دوم').expires, '2027-07-01');
assert.strictEqual(L.rows.find((x) => x.name === 'علی رضایی').note, 'پنجم الف');
assert.strictEqual(srv.post({ action: 'adminAdd', code: T, people: [] }).error, 'bad-request');

// ویرایش، غیرفعال کردن، انقضا
r = srv.post({ action: 'adminUpdate', code: T, targets: [ali], patch: { active: false } });
assert.ok(r.ok);
assert.strictEqual(srv.post({ action: 'login', code: ali }).error, 'inactive', 'deactivation applies at once');
r = srv.post({ action: 'adminUpdate', code: T, targets: [ali], patch: { active: true, expires: '2020-01-01', name: 'علی رضایی نیا', role: 'judge' } });
assert.ok(r.ok);
assert.strictEqual(srv.post({ action: 'login', code: ali }).error, 'expired');
r = srv.post({ action: 'adminUpdate', code: T, targets: [ali], patch: { expires: '' } });
assert.deepStrictEqual(srv.post({ action: 'login', code: ali }), { ok: true, name: 'علی رضایی نیا', role: 'judge' });
assert.strictEqual(srv.post({ action: 'adminUpdate', code: T, targets: [ali], patch: { role: 'admin' } }).error, 'bad-request');
assert.strictEqual(srv.post({ action: 'adminUpdate', code: T, targets: [ali, S], patch: { name: 'دو نفر' } }).error, 'bad-request', 'one name for many rows is refused');
assert.strictEqual(srv.post({ action: 'adminUpdate', code: T, targets: ['ZZZZ-ZZZZ'], patch: { active: false } }).error, 'not-found');
r = srv.post({ action: 'adminUpdate', code: T, targets: [ali, judge2], patch: { active: false } });
assert.ok(r.ok && r.rows.filter((x) => !x.active).length === 2, 'bulk update');

// آخرین آموزگار
assert.strictEqual(srv.post({ action: 'adminUpdate', code: T, targets: [T], patch: { active: false } }).error, 'last-teacher');
assert.strictEqual(srv.post({ action: 'adminUpdate', code: T, targets: [T], patch: { role: 'student' } }).error, 'last-teacher');
assert.strictEqual(srv.post({ action: 'adminUpdate', code: T, targets: [T], patch: { expires: '2020-01-01' } }).error, 'last-teacher');
assert.strictEqual(srv.post({ action: 'adminDelete', code: T, targets: [T] }).error, 'last-teacher');
assert.strictEqual(srv.post({ action: 'login', code: T }).role, 'teacher', 'teacher still works');

// کد تازه
r = srv.post({ action: 'adminRegen', code: T, target: S });
assert.ok(r.ok && !r.self);
assert.strictEqual(srv.post({ action: 'login', code: S }).error, 'code', 'old code is dead at once');
const S2 = r.code;
assert.strictEqual(srv.post({ action: 'login', code: S2 }).name, 'سارا احمدی');
r = srv.post({ action: 'adminRegen', code: T, target: T });
assert.ok(r.ok && r.self && /^(\w{4}-){2}\w{4}$/.test(r.code), 'teacher code is 12 chars');
assert.strictEqual(srv.post({ action: 'adminList', code: T }).error, 'code');
const T2 = r.code;
assert.ok(srv.post({ action: 'adminList', code: T2 }).ok);

// حذف
r = srv.post({ action: 'adminDelete', code: T2, targets: [judge2, ali] });
assert.ok(r.ok);
assert.deepStrictEqual(r.rows.map((x) => x.name), ['مهدی شریفیان', 'داوران جشنواره', 'سارا احمدی']);
assert.strictEqual(srv.post({ action: 'login', code: judge2 }).error, 'code');

// تنظیمات
r = srv.post({ action: 'adminSettings', code: T2, settings: { answers_per_hour: 2, min_attempt: 99, log: 1, unknown: 5 } });
assert.ok(r.ok);
assert.strictEqual(r.settings.answers_per_hour, 2);
assert.strictEqual(r.settings.min_attempt, 20, 'values are clamped');
assert.strictEqual(srv.post({ action: 'adminSettings', code: T2, settings: { nope: 1 } }).error, 'bad-request');
srv.clearCache(); // ساعت تازه برای سقف
assert.ok(srv.post({ action: 'answer', code: S2, lesson: 5, id: 'a-11111111', attempt: 'یک جواب طولانی‌تر از بیست حرف برای این آزمون' }).ok);
assert.ok(srv.post({ action: 'answer', code: S2, lesson: 5, id: 'b-22222222', attempt: 'یک جواب طولانی‌تر از بیست حرف برای این آزمون' }).ok);
assert.strictEqual(srv.post({ action: 'answer', code: S2, lesson: 5, id: 'b-22222222', attempt: 'یک جواب طولانی‌تر از بیست حرف برای این آزمون' }).error, 'limit', 'new hourly limit applies');
srv.post({ action: 'adminSettings', code: T2, settings: { answers_per_hour: 40, min_attempt: 2 } });

// گزارش
const log = srv.post({ action: 'adminLog', code: T2, limit: 5 });
assert.ok(log.ok && log.log.length === 5);
const acts = srv.post({ action: 'adminLog', code: T2, limit: 2000 }).log.map((l) => l.action);
for (const a of ['ساخت کد', 'ویرایش کد', 'کد تازه', 'حذف کد', 'تنظیمات', 'تلاش برای مدیریت', 'سقف پاسخ']) assert.ok(acts.includes(a), `log has «${a}»`);
assert.ok(srv.post({ action: 'adminClearCache', code: T2 }).ok);

// شیت هنوز سالم است: سرستون‌ها و ستون‌ها
assert.deepStrictEqual(srv.sheets['کدها'].data[0], ['نام', 'کد', 'نقش', 'فعال', 'انقضا', 'یادداشت']);
assert.ok(codes().every((row) => row[0] && row[1] && ['آموزگار', 'داور', 'دانش‌آموز'].includes(row[2])));
console.log('secure-server: student flow, step-by-step (order + attempt per step), teacher-only admin (add/update/regen/delete/settings/log), last-teacher guard OK');
