/* ═══════════════════════════════════════════════════════════════════════
   حکیمستان — سرور «پاسخ‌های امن»  (Google Apps Script، چسبیده به شیت خصوصی)

   پاسخ پرسش‌های کتاب و جواب درست آزمون‌ها فقط در شیت خصوصی آموزگار است و هرگز
   در کد عمومی سایت نیست. سایت هر بار فقط «یک» پاسخ را از این سرور می‌گیرد، آن هم:
     • با کد شخصی معتبر (برگهٔ «کدها»)  • بعد از نوشتن جواب خود دانش‌آموز
     • زیر سقف ساعتی (برگهٔ «تنظیمات»)   • با ثبت در برگهٔ «گزارش»
   آموزگار (نقش «آموزگار») همهٔ پاسخ‌های یک درس را یک‌جا و بدون سقف می‌گیرد.

   از نسخهٔ ۱.۲: «پله‌پله تا پاسخ» — برگهٔ «پله‌ها» برای هر پرسش کتاب ۴ پله دارد (راهنمایی ۱، راهنمایی ۲، پاسخ کوتاه،
   پاسخ کامل). سایت هر بار فقط «یک پله» را می‌گیرد؛ دانش‌آموز پیش از هر پله باید فکر خودش را بنویسد و پله‌ها را به‌ترتیب باز کند.

   از نسخهٔ ۱.۱: صفحهٔ «🔑 کدهای دانش‌آموزان» در سایت (panels/codes.html) با کد آموزگار همهٔ کارهای برگهٔ
   «کدها»، «گزارش» و «تنظیمات» را با دکمه انجام می‌دهد (کارهای admin… پایین همین فایل)؛ دیگر لازم نیست به شیت بروید.

   این فایل هیچ رمزی ندارد؛ امنیت به کدهای داخل شیت خصوصی بستگی دارد، نه به پنهان بودن این کد.
   راه‌اندازی: server/secure-answers/README.md
   ═══════════════════════════════════════════════════════════════════════ */

var VERSION = '1.2';
var SH = { answers: 'پاسخ‌ها', steps: 'پله‌ها', quiz: 'آزمون', codes: 'کدها', log: 'گزارش', settings: 'تنظیمات' };
var ROLE = { 'دانش‌آموز': 'student', 'آموزگار': 'teacher', 'داور': 'judge' };
var DEFAULTS = { answers_per_hour: 40, steps_per_hour: 160, quiz_per_hour: 150, judge_per_hour: 120, min_attempt: 2, failed_logins_per_minute: 30, log: 1 };
var CODE_ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // بدون 0/O/1/I/L که با هم اشتباه نشوند

/* ───────────── ورودی وب ───────────── */
function doGet() { return out({ ok: true, service: 'hakim-secure-answers', v: VERSION }); }

function doPost(e) {
  var req;
  try { req = JSON.parse((e && e.postData && e.postData.contents) || '{}'); } catch (err) { return out({ ok: false, error: 'bad-request' }); }
  try { return out(handle(req || {})); }
  catch (err) { console.error(err); return out({ ok: false, error: 'server' }); }
}

function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

function handle(req) {
  var action = String(req.action || '');
  if (action === 'ping') return { ok: true, v: VERSION };
  var who = auth(req.code);
  if (!who.ok) return who;
  var u = who.user, lesson = lessonKey(req.lesson), id = String(req.id || '').slice(0, 40);
  if (action === 'login') { log(u, 'ورود', '', '', '', 'ok'); return { ok: true, name: u.name, role: u.role }; }
  if (action === 'answer') {
    if (!lesson || !/^[ab]-[0-9a-f]{8}$/.test(id)) return { ok: false, error: 'bad-request' };
    var attempt = clean(req.attempt, 300);
    if (u.role === 'student' && attempt.replace(/\s/g, '').length < setting('min_attempt')) return { ok: false, error: 'attempt' };
    if (!allow(u, 'a')) { log(u, 'سقف پاسخ', lesson, id, attempt, 'limit'); return { ok: false, error: 'limit' }; }
    var a = bank(lesson).answers[id];
    if (!a) return { ok: false, error: 'not-found' };
    log(u, 'پاسخ', lesson, id, attempt, 'ok');
    return { ok: true, id: id, answer: a.a };
  }
  if (action === 'step') {
    var n = Math.floor(+req.step);
    if (!lesson || !/^s-[0-9a-f]{8}$/.test(id) || !(n >= 1 && n <= 4)) return { ok: false, error: 'bad-request' };
    var tried = clean(req.attempt, 300);
    if (u.role === 'student' && tried.replace(/\s/g, '').length < setting('min_attempt')) return { ok: false, error: 'attempt' };
    var st = steps(lesson)[id];
    if (!st) return { ok: false, error: 'not-found' };
    var sk = 'sp|' + u.code + '|' + lesson + '|' + id, sc = CacheService.getScriptCache(), had = +(sc.get(sk) || 0);
    if (u.role === 'student' && n > had + 1) return { ok: false, error: 'order', next: had + 1 };
    if (n > had && !allow(u, 's')) { log(u, 'سقف پله', lesson, id, tried, 'limit'); return { ok: false, error: 'limit' }; }
    if (n > had) sc.put(sk, String(n), 21600);
    log(u, 'پله ' + n, lesson, id, tried, 'ok');
    return { ok: true, id: id, step: n, text: st.steps[n - 1], last: n === 4 };
  }
  if (action === 'quiz') {
    if (!lesson || !/^q-[0-9a-f]{8}$/.test(id)) return { ok: false, error: 'bad-request' };
    var choice = clean(req.choice, 300);
    if (!choice) return { ok: false, error: 'bad-request' };
    if (!allow(u, 'q')) { log(u, 'سقف آزمون', lesson, id, choice, 'limit'); return { ok: false, error: 'limit' }; }
    var q = bank(lesson).quiz[id];
    if (!q) return { ok: false, error: 'not-found' };
    var right = norm(choice) === norm(q.correct);
    log(u, 'آزمون', lesson, id, choice, right ? 'درست' : 'نادرست');
    var res = { ok: true, id: id, correct: right };
    if (right) { res.answer = q.correct; if (q.explain) res.explain = q.explain; }
    return res;
  }
  if (action === 'lessonAll') {
    if (u.role !== 'teacher') { log(u, 'تلاش برای کلید', lesson, '', '', 'denied'); return { ok: false, error: 'teacher-only' }; }
    if (!lesson) return { ok: false, error: 'bad-request' };
    var b = bank(lesson), A = [], Q = [], S = [], sm = steps(lesson);
    Object.keys(b.answers).forEach(function (k) { var r = b.answers[k]; A.push({ id: k, kind: r.kind, page: r.page, q: r.q, a: r.a }); });
    Object.keys(b.quiz).forEach(function (k) { var r = b.quiz[k]; Q.push({ id: k, q: r.q, correct: r.correct, explain: r.explain }); });
    Object.keys(sm).forEach(function (k) { var r = sm[k]; S.push({ id: k, page: r.page, sec: r.sec, n: r.n, q: r.q, steps: r.steps }); });
    log(u, 'کلید کامل درس', lesson, '', '', 'ok');
    return { ok: true, answers: A, quiz: Q, steps: S };
  }
  if (/^admin[A-Z]/.test(action)) {
    if (u.role !== 'teacher') { log(u, 'تلاش برای مدیریت', '', '', action, 'denied'); return { ok: false, error: 'teacher-only' }; }
    return admin(u, action, req);
  }
  return { ok: false, error: 'bad-request' };
}

/* ───────────── کدها و نقش‌ها ───────────── */
function auth(code) {
  code = String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (code.length < 8 || code.length > 24) return { ok: false, error: 'code' };
  var cache = CacheService.getScriptCache(), mk = 'fail|' + Math.floor(Date.now() / 60000);
  if (+(cache.get(mk) || 0) >= setting('failed_logins_per_minute')) return { ok: false, error: 'busy' };
  var u = users()[code];
  if (!u) { cache.put(mk, String(+(cache.get(mk) || 0) + 1), 120); return { ok: false, error: 'code' }; }
  if (!u.active) return { ok: false, error: 'inactive' };
  if (u.expires && u.expires < Date.now()) return { ok: false, error: 'expired' };
  u.code = code;
  return { ok: true, user: u };
}

function users() {
  var cache = CacheService.getScriptCache(), c = cache.get('users');
  if (c) return JSON.parse(c);
  var rows = sheet(SH.codes).getDataRange().getValues().slice(1), map = {};
  rows.forEach(function (r) {
    var name = String(r[0] || '').trim(), code = String(r[1] || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (!name || code.length < 8) return;
    var ex = r[4] instanceof Date ? r[4].getTime() + 86400000 : (r[4] && !isNaN(Date.parse(r[4])) ? Date.parse(r[4]) + 86400000 : 0); // تا پایان همان روز
    map[code] = { name: name, role: ROLE[String(r[2] || '').trim()] || 'student', active: r[3] === true || String(r[3]).toUpperCase() === 'TRUE', expires: ex };
  });
  cache.put('users', JSON.stringify(map), 300);
  return map;
}

function allow(u, kind) {
  if (u.role === 'teacher') return true;
  var lim = u.role === 'judge' ? setting('judge_per_hour') : setting(kind === 'a' ? 'answers_per_hour' : kind === 's' ? 'steps_per_hour' : 'quiz_per_hour');
  var cache = CacheService.getScriptCache(), k = 'rl|' + kind + '|' + u.code + '|' + Math.floor(Date.now() / 3600000);
  var lock = LockService.getScriptLock();
  try { lock.waitLock(5000); } catch (e) { return false; }
  try {
    var n = +(cache.get(k) || 0);
    if (n >= lim) return false;
    cache.put(k, String(n + 1), 3700);
    return true;
  } finally { lock.releaseLock(); }
}

/* ───────────── بانک پاسخ‌ها (با حافظهٔ موقت) ───────────── */
function lessonKey(v) { var m = /^(?:d)?(\d{1,2})$/.exec(String(v || '')); if (!m) return ''; var n = +m[1]; return n >= 1 && n <= 99 ? (n < 10 ? '0' : '') + n : ''; }

/* حافظهٔ موقت تکه‌تکه (هر کلید CacheService حداکثر ۱۰۰ کیلوبایت است). */
function cacheRead(key) {
  var cache = CacheService.getScriptCache(), parts = cache.get(key + '|n');
  if (!parts) return null;
  var got = cache.getAll(range(+parts).map(function (i) { return key + '|' + i; })), s = '';
  for (var i = 0; i < +parts; i++) { var p = got[key + '|' + i]; if (p == null) return null; s += p; }
  try { return JSON.parse(s); } catch (e) { return null; }
}
function cacheWrite(key, obj) {
  var js = JSON.stringify(obj), chunk = 90000, put = {}, n = Math.ceil(js.length / chunk) || 1;
  for (var j = 0; j < n; j++) put[key + '|' + j] = js.slice(j * chunk, (j + 1) * chunk);
  put[key + '|n'] = String(n);
  try { CacheService.getScriptCache().putAll(put, 21600); } catch (e) {}
}

function bank(lesson) {
  var key = 'bank|' + lesson, hit = cacheRead(key);
  if (hit) return hit;
  var b = { answers: {}, quiz: {} };
  sheet(SH.answers).getDataRange().getValues().slice(1).forEach(function (r) {
    if (lessonKey(r[0]) === lesson && r[1]) b.answers[String(r[1])] = { kind: String(r[2]), page: String(r[3]), q: String(r[4]), a: String(r[5]) };
  });
  sheet(SH.quiz).getDataRange().getValues().slice(1).forEach(function (r) {
    if (lessonKey(r[0]) === lesson && r[1]) b.quiz[String(r[1])] = { q: String(r[2]), correct: String(r[3]), explain: String(r[5] || '') };
  });
  cacheWrite(key, b);
  return b;
}

/* برگهٔ «پله‌ها»: A درس | B شناسه (s-…) | C صفحه | D بخش | E شماره | F پرسش | G راهنمایی ۱ | H راهنمایی ۲ | I پاسخ کوتاه | J پاسخ کامل
   اگر برگه هنوز ساخته نشده باشد، فقط پله‌ای پیدا نمی‌شود (بقیهٔ سرور کار می‌کند). */
function steps(lesson) {
  var key = 'steps|' + lesson, hit = cacheRead(key);
  if (hit) return hit;
  var m = {}, rows = [];
  try { rows = sheet(SH.steps).getDataRange().getValues().slice(1); } catch (e) { return m; }
  rows.forEach(function (r) {
    var id = String(r[1] || '').trim();
    if (lessonKey(r[0]) !== lesson || !/^s-[0-9a-f]{8}$/.test(id)) return;
    m[id] = { page: String(r[2]), sec: String(r[3]), n: String(r[4]), q: String(r[5]), steps: [String(r[6]), String(r[7]), String(r[8]), String(r[9])] };
  });
  cacheWrite(key, m);
  return m;
}

function range(n) { var a = []; for (var i = 0; i < n; i++) a.push(i); return a; }
function norm(s) { return String(s || '').replace(/[\u200c\s]+/g, ' ').replace(/ي/g, 'ی').replace(/ك/g, 'ک').trim(); }
function clean(s, max) { return String(s == null ? '' : s).replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, max); }

/* ───────────── تنظیمات و گزارش ───────────── */
function setting(k) {
  var cache = CacheService.getScriptCache(), c = cache.get('settings'), m;
  if (c) m = JSON.parse(c);
  else {
    m = {};
    try { sheet(SH.settings).getDataRange().getValues().slice(1).forEach(function (r) { if (r[0]) m[String(r[0]).trim()] = r[1]; }); } catch (e) {}
    cache.put('settings', JSON.stringify(m), 300);
  }
  var v = Number(m[k]);
  return isFinite(v) && m[k] !== '' && m[k] != null ? v : DEFAULTS[k];
}

function log(u, action, lesson, id, text, result) {
  if (!setting('log')) return;
  try { sheet(SH.log).appendRow([new Date(), u.name, u.role, action, lesson ? 'درس ' + (+lesson) : '', id, text, result]); } catch (e) {}
}

function sheet(name) {
  var s = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(name);
  if (!s) throw new Error('sheet missing: ' + name);
  return s;
}

/* ───────────── منوی شیت برای آموزگار ───────────── */
function onOpen() {
  SpreadsheetApp.getUi().createMenu('🔑 حکیمستان')
    .addItem('ساخت کد برای ردیف‌های بی‌کد', 'makeCodes')
    .addItem('اعمال فوری تغییرها (پاک کردن حافظهٔ موقت)', 'clearCache')
    .addItem('آزمایش سرور', 'selfTest')
    .addToUi();
}

/* یک بار بعد از چسباندن کد اجرا کنید تا اجازه‌ها داده شود. */
function setup() { selfTest(); }

function makeCodes() {
  var s = sheet(SH.codes), rows = s.getDataRange().getValues(), used = {}, made = 0;
  rows.slice(1).forEach(function (r) { if (r[1]) used[String(r[1]).toUpperCase().replace(/[^A-Z0-9]/g, '')] = 1; });
  for (var i = 1; i < rows.length; i++) {
    if (String(rows[i][0] || '').trim() && !String(rows[i][1] || '').trim()) {
      var len = ROLE[String(rows[i][2] || '').trim()] === 'teacher' ? 12 : 8, c;
      do { c = randomCode(len); } while (used[c.replace(/-/g, '')]);
      used[c.replace(/-/g, '')] = 1;
      s.getRange(i + 1, 2).setValue(c);
      if (rows[i][3] === '' || rows[i][3] == null) s.getRange(i + 1, 4).setValue(true);
      made++;
    }
  }
  clearCache();
  try { SpreadsheetApp.getUi().alert(made ? made + ' کد تازه ساخته شد.' : 'همهٔ ردیف‌های نام‌دار کد دارند.'); } catch (e) {}
  return made;
}

function randomCode(len) {
  var bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, Utilities.getUuid() + Math.random() + Date.now()), c = '';
  for (var i = 0; i < len; i++) c += CODE_ABC.charAt((bytes[i] + 256) % CODE_ABC.length);
  return c.replace(/(.{4})(?=.)/g, '$1-');
}

function clearCache() {
  var cache = CacheService.getScriptCache(), keys = ['users', 'settings'];
  for (var n = 1; n <= 30; n++) { var d = (n < 10 ? '0' : '') + n; keys.push('bank|' + d + '|n', 'steps|' + d + '|n'); }
  cache.removeAll(keys);
}

function selfTest() {
  var msg = [];
  [SH.answers, SH.quiz, SH.codes, SH.log, SH.settings].forEach(function (n) { try { sheet(n); msg.push('✓ ' + n); } catch (e) { msg.push('✗ برگهٔ «' + n + '» پیدا نشد'); } });
  try { var b = bank('05'); msg.push('درس ۵: ' + Object.keys(b.answers).length + ' پاسخ، ' + Object.keys(b.quiz).length + ' سؤال آزمون'); } catch (e) { msg.push('✗ ' + e.message); }
  try { sheet(SH.steps); msg.push('✓ ' + SH.steps + ' — درس ۵: ' + Object.keys(steps('05')).length + ' پرسش پله‌پله'); } catch (e) { msg.push('… برگهٔ «' + SH.steps + '» هنوز نیست (برای «پله‌پله تا پاسخ» لازم است)'); }
  msg.push('کدهای فعال: ' + Object.keys(users()).length);
  try { SpreadsheetApp.getUi().alert(msg.join('\n')); } catch (e) { console.log(msg.join('\n')); }
  return msg;
}

/* ═══════════════ مدیریت از سایت (فقط آموزگار) — panels/codes.html ═══════════════
   هر ردیف برگهٔ «کدها» با خودِ کدش شناخته می‌شود (یکتاست). نوشتن‌ها زیر قفل انجام می‌شود و بعد از هر تغییر
   حافظهٔ موقت پاک می‌شود تا همان لحظه اثر کند. هیچ‌وقت آخرین کد فعال آموزگار حذف یا باطل نمی‌شود. */
var ROLE_LABEL = { student: 'دانش‌آموز', teacher: 'آموزگار', judge: 'داور' };
var SETTING_RANGE = { answers_per_hour: [1, 500], steps_per_hour: [1, 1000], quiz_per_hour: [1, 1000], judge_per_hour: [1, 1000], min_attempt: [0, 20], failed_logins_per_minute: [5, 200], log: [0, 1] };

function admin(u, action, req) {
  if (action === 'adminList') return adminList(u, req);
  if (action === 'adminLog') return { ok: true, log: logRows(Math.min(Math.max(+req.limit || 300, 1), 2000)) };
  var lock = LockService.getScriptLock();
  try { lock.waitLock(10000); } catch (e) { return { ok: false, error: 'busy' }; }
  try {
    var r;
    if (action === 'adminAdd') r = adminAdd(u, req);
    else if (action === 'adminUpdate') r = adminUpdate(u, req);
    else if (action === 'adminRegen') r = adminRegen(u, req);
    else if (action === 'adminDelete') r = adminDelete(u, req);
    else if (action === 'adminSettings') r = adminSettings(u, req);
    else if (action === 'adminClearCache') { clearCache(); r = { ok: true }; }
    else r = { ok: false, error: 'bad-request' };
    if (r.ok) { SpreadsheetApp.flush(); clearCache(); }
    return r;
  } finally { lock.releaseLock(); }
}

function tz() { try { return SpreadsheetApp.getActiveSpreadsheet().getSpreadsheetTimeZone() || 'Asia/Tehran'; } catch (e) { return 'Asia/Tehran'; } }
function codeKey(c) { return String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); }
function roleOf(v) { return ROLE[String(v || '').trim()] || 'student'; }
function isOn(v) { return v === true || String(v).toUpperCase() === 'TRUE'; }
function dayStr(v) {
  if (v instanceof Date) return Utilities.formatDate(v, tz(), 'yyyy-MM-dd');
  var s = String(v || '').trim(), m = /^(\d{4})[-\/](\d{1,2})[-\/](\d{1,2})/.exec(s);
  return m ? m[1] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[3]).slice(-2) : '';
}
function dayEnd(s) { return s ? Utilities.parseDate(s, tz(), 'yyyy-MM-dd').getTime() + 86400000 : 0; }

/* همهٔ ردیف‌های برگهٔ «کدها» به شکل شیء؛ row = شمارهٔ ردیف در شیت. */
function codeRows() {
  var vals = sheet(SH.codes).getDataRange().getValues(), out = [];
  for (var i = 1; i < vals.length; i++) {
    var r = vals[i], name = String(r[0] || '').trim(), code = String(r[1] || '').trim();
    if (!name && !code) continue;
    out.push({ row: i + 1, name: name, code: code, key: codeKey(code), role: roleOf(r[2]), active: isOn(r[3]), expires: dayStr(r[4]), note: String(r[5] || '') });
  }
  return out;
}
function liveTeacher(r) { return r.role === 'teacher' && r.active && r.key.length >= 8 && !(r.expires && dayEnd(r.expires) < Date.now()); }
function findRows(rows, targets) {
  var want = {}; (Array.isArray(targets) ? targets : [targets]).forEach(function (t) { var k = codeKey(t); if (k) want[k] = 1; });
  return rows.filter(function (r) { return want[r.key]; });
}
function newCode(role, rows) {
  var used = {}; rows.forEach(function (r) { used[r.key] = 1; });
  var c; do { c = randomCode(role === 'teacher' ? 12 : 8); } while (used[codeKey(c)]);
  return c;
}
function cleanName(v) { return clean(v, 60).replace(/\s+/g, ' '); }
function cleanDay(v) { var s = String(v || '').trim(); if (!s) return ''; s = dayStr(s); return s && !isNaN(Date.parse(s)) ? s : null; }
function writeDay(rng, s) { if (s) { rng.setValue(Utilities.parseDate(s, tz(), 'yyyy-MM-dd')); rng.setNumberFormat('yyyy-mm-dd'); } else rng.clearContent(); }
function pub(r) { return { name: r.name, code: r.code, role: r.role, active: r.active, expires: r.expires, note: r.note }; }

function adminList(u, req) {
  var rows = codeRows(), logs = logRows(5000), act = {}, now = Date.now(), day = 86400000;
  var tot = { answersToday: 0, answersWeek: 0, stepsWeek: 0, quizWeek: 0, quizRightWeek: 0, loginsWeek: 0, limitsWeek: 0 };
  logs.forEach(function (l) {
    var a = act[l.name] || (act[l.name] = { answers: 0, steps: 0, quiz: 0, right: 0, last: 0, lessons: {} });
    var isStep = /^پله \d$/.test(l.action);
    if (l.action === 'پاسخ') { a.answers++; if (l.lesson) a.lessons[l.lesson] = 1; }
    if (isStep) { a.steps++; if (l.lesson) a.lessons[l.lesson] = 1; }
    if (l.action === 'آزمون') { a.quiz++; if (l.result === 'درست') a.right++; if (l.lesson) a.lessons[l.lesson] = 1; }
    if (l.t > a.last) a.last = l.t;
    var age = now - l.t;
    if (age < 7 * day) {
      if (l.action === 'پاسخ') { tot.answersWeek++; if (age < day) tot.answersToday++; }
      if (isStep) tot.stepsWeek++;
      if (l.action === 'آزمون') { tot.quizWeek++; if (l.result === 'درست') tot.quizRightWeek++; }
      if (l.action === 'ورود') tot.loginsWeek++;
      if (l.result === 'limit') tot.limitsWeek++;
    }
  });
  Object.keys(act).forEach(function (k) { act[k].lessons = Object.keys(act[k].lessons).length; });
  var settings = {}; Object.keys(DEFAULTS).forEach(function (k) { settings[k] = setting(k); });
  return { ok: true, v: VERSION, me: { name: u.name, code: u.code }, rows: rows.map(pub), activity: act, totals: tot, settings: settings, bank: bankCounts(), log: req.withLog === false ? [] : logs.slice(0, 300), tz: tz() };
}

function bankCounts() {
  var c = {};
  [[SH.answers, 'answers'], [SH.quiz, 'quiz'], [SH.steps, 'steps']].forEach(function (p) {
    try { sheet(p[0]).getRange('A2:A').getValues().forEach(function (r) { var k = lessonKey(r[0]); if (!k) return; (c[k] = c[k] || { answers: 0, quiz: 0, steps: 0 })[p[1]]++; }); } catch (e) {}
  });
  return c;
}

/* آخرین ردیف‌های «گزارش»، تازه‌ترین اول. */
function logRows(limit) {
  var s = sheet(SH.log), last = s.getLastRow();
  if (last < 2) return [];
  var n = Math.min(limit, last - 1), vals = s.getRange(last - n + 1, 1, n, 8).getValues(), out = [];
  for (var i = vals.length - 1; i >= 0; i--) {
    var r = vals[i], t = r[0] instanceof Date ? r[0].getTime() : Date.parse(r[0]) || 0;
    out.push({ t: t, name: String(r[1] || ''), role: String(r[2] || ''), action: String(r[3] || ''), lesson: String(r[4] || ''), id: String(r[5] || ''), text: String(r[6] || '').slice(0, 300), result: String(r[7] || '') });
  }
  return out;
}

function adminAdd(u, req) {
  var list = Array.isArray(req.people) ? req.people.slice(0, 100) : [];
  if (!list.length) return { ok: false, error: 'bad-request' };
  var s = sheet(SH.codes), rows = codeRows(), made = [], add = [];
  for (var i = 0; i < list.length; i++) {
    var p = list[i] || {}, name = cleanName(p.name), role = p.role in ROLE_LABEL ? p.role : 'student', ex = cleanDay(p.expires);
    if (!name || ex === null) continue;
    var code = newCode(role, rows.concat(made.map(function (m) { return { key: codeKey(m.code) }; })));
    var r = { name: name, code: code, role: role, active: true, expires: ex || '', note: clean(p.note, 100) };
    made.push(r); add.push(r);
  }
  if (!made.length) return { ok: false, error: 'bad-request' };
  var start = s.getLastRow() + 1;
  s.getRange(start, 1, add.length, 6).setValues(add.map(function (r) { return [r.name, r.code, ROLE_LABEL[r.role], true, '', r.note]; }));
  add.forEach(function (r, k) { if (r.expires) writeDay(s.getRange(start + k, 5), r.expires); });
  log(u, 'ساخت کد', '', '', made.length + ' نفر: ' + made.map(function (r) { return r.name; }).join('، ').slice(0, 250), 'ok');
  return { ok: true, made: made };
}

/* تغییر یک یا چند ردیف: نام، نقش، فعال، انقضا، یادداشت (هر کدام که فرستاده شود). */
function adminUpdate(u, req) {
  var rows = codeRows(), hit = findRows(rows, req.targets || req.target), patch = req.patch || {};
  if (!hit.length) return { ok: false, error: 'not-found' };
  if (hit.length > 1 && ('name' in patch || 'note' in patch)) return { ok: false, error: 'bad-request' };
  var ch = {};
  if ('name' in patch) { ch.name = cleanName(patch.name); if (!ch.name) return { ok: false, error: 'bad-request' }; }
  if ('role' in patch) { if (!(patch.role in ROLE_LABEL)) return { ok: false, error: 'bad-request' }; ch.role = patch.role; }
  if ('active' in patch) ch.active = !!patch.active;
  if ('expires' in patch) { ch.expires = cleanDay(patch.expires); if (ch.expires === null) return { ok: false, error: 'bad-request' }; }
  if ('note' in patch) ch.note = clean(patch.note, 100);
  var after = rows.map(function (r) { return hit.indexOf(r) >= 0 ? Object.assign({}, r, ch) : r; });
  if (!after.some(liveTeacher)) return { ok: false, error: 'last-teacher' };
  var s = sheet(SH.codes);
  hit.forEach(function (r) {
    if ('name' in ch) s.getRange(r.row, 1).setValue(ch.name);
    if ('role' in ch) s.getRange(r.row, 3).setValue(ROLE_LABEL[ch.role]);
    if ('active' in ch) s.getRange(r.row, 4).setValue(ch.active);
    if ('expires' in ch) writeDay(s.getRange(r.row, 5), ch.expires);
    if ('note' in ch) s.getRange(r.row, 6).setValue(ch.note);
  });
  log(u, 'ویرایش کد', '', '', hit.map(function (r) { return r.name; }).join('، ').slice(0, 200) + ' ← ' + Object.keys(ch).join(','), 'ok');
  return { ok: true, rows: codeRows().map(pub) };
}

/* کد تازه برای یک ردیف؛ کد قبلی همان لحظه باطل می‌شود. */
function adminRegen(u, req) {
  var rows = codeRows(), hit = findRows(rows, req.target)[0];
  if (!hit) return { ok: false, error: 'not-found' };
  var code = newCode(hit.role, rows);
  sheet(SH.codes).getRange(hit.row, 2).setValue(code);
  log(u, 'کد تازه', '', '', hit.name, 'ok');
  return { ok: true, code: code, self: hit.key === u.code, rows: codeRows().map(pub) };
}

function adminDelete(u, req) {
  var rows = codeRows(), hit = findRows(rows, req.targets || req.target);
  if (!hit.length) return { ok: false, error: 'not-found' };
  if (!rows.filter(function (r) { return hit.indexOf(r) < 0; }).some(liveTeacher)) return { ok: false, error: 'last-teacher' };
  var s = sheet(SH.codes);
  hit.map(function (r) { return r.row; }).sort(function (a, b) { return b - a; }).forEach(function (n) { s.deleteRow(n); });
  log(u, 'حذف کد', '', '', hit.map(function (r) { return r.name; }).join('، ').slice(0, 250), 'ok');
  return { ok: true, rows: codeRows().map(pub) };
}

function adminSettings(u, req) {
  var inp = req.settings || {}, s = sheet(SH.settings), vals = s.getDataRange().getValues(), changed = [];
  Object.keys(SETTING_RANGE).forEach(function (k) {
    if (!(k in inp)) return;
    var v = Math.round(Number(inp[k])), rg = SETTING_RANGE[k];
    if (!isFinite(v)) return;
    v = Math.min(Math.max(v, rg[0]), rg[1]);
    var at = -1; for (var i = 1; i < vals.length; i++) if (String(vals[i][0]).trim() === k) { at = i + 1; break; }
    if (at > 0) s.getRange(at, 2).setValue(v); else { s.appendRow([k, v, '']); vals.push([k, v, '']); }
    changed.push(k + '=' + v);
  });
  if (!changed.length) return { ok: false, error: 'bad-request' };
  log(u, 'تنظیمات', '', '', changed.join('، '), 'ok');
  CacheService.getScriptCache().remove('settings');
  var out = {}; Object.keys(DEFAULTS).forEach(function (k) { out[k] = setting(k); });
  return { ok: true, settings: out };
}
