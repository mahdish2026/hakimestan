/* ═══════════════════════════════════════════════════════════════════════
   حکیمستان — سرور «پاسخ‌های امن»  (Google Apps Script، چسبیده به شیت خصوصی)

   پاسخ پرسش‌های کتاب و جواب درست آزمون‌ها فقط در شیت خصوصی آموزگار است و هرگز
   در کد عمومی سایت نیست. سایت هر بار فقط «یک» پاسخ را از این سرور می‌گیرد، آن هم:
     • با کد شخصی معتبر (برگهٔ «کدها»)  • بعد از نوشتن جواب خود دانش‌آموز
     • زیر سقف ساعتی (برگهٔ «تنظیمات»)   • با ثبت در برگهٔ «گزارش»
   آموزگار (نقش «آموزگار») همهٔ پاسخ‌های یک درس را یک‌جا و بدون سقف می‌گیرد.

   این فایل هیچ رمزی ندارد؛ امنیت به کدهای داخل شیت خصوصی بستگی دارد، نه به پنهان بودن این کد.
   راه‌اندازی: server/secure-answers/README.md
   ═══════════════════════════════════════════════════════════════════════ */

var VERSION = '1.0';
var SH = { answers: 'پاسخ‌ها', quiz: 'آزمون', codes: 'کدها', log: 'گزارش', settings: 'تنظیمات' };
var ROLE = { 'دانش‌آموز': 'student', 'آموزگار': 'teacher', 'داور': 'judge' };
var DEFAULTS = { answers_per_hour: 40, quiz_per_hour: 150, judge_per_hour: 120, min_attempt: 2, failed_logins_per_minute: 30, log: 1 };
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
    var b = bank(lesson), A = [], Q = [];
    Object.keys(b.answers).forEach(function (k) { var r = b.answers[k]; A.push({ id: k, kind: r.kind, page: r.page, q: r.q, a: r.a }); });
    Object.keys(b.quiz).forEach(function (k) { var r = b.quiz[k]; Q.push({ id: k, q: r.q, correct: r.correct, explain: r.explain }); });
    log(u, 'کلید کامل درس', lesson, '', '', 'ok');
    return { ok: true, answers: A, quiz: Q };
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
  var lim = u.role === 'judge' ? setting('judge_per_hour') : setting(kind === 'a' ? 'answers_per_hour' : 'quiz_per_hour');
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

function bank(lesson) {
  var cache = CacheService.getScriptCache(), key = 'bank|' + lesson, parts = cache.get(key + '|n');
  if (parts) {
    var got = cache.getAll(range(+parts).map(function (i) { return key + '|' + i; })), s = '';
    for (var i = 0; i < +parts; i++) { var p = got[key + '|' + i]; if (p == null) { s = null; break; } s += p; }
    if (s) return JSON.parse(s);
  }
  var b = { answers: {}, quiz: {} };
  sheet(SH.answers).getDataRange().getValues().slice(1).forEach(function (r) {
    if (lessonKey(r[0]) === lesson && r[1]) b.answers[String(r[1])] = { kind: String(r[2]), page: String(r[3]), q: String(r[4]), a: String(r[5]) };
  });
  sheet(SH.quiz).getDataRange().getValues().slice(1).forEach(function (r) {
    if (lessonKey(r[0]) === lesson && r[1]) b.quiz[String(r[1])] = { q: String(r[2]), correct: String(r[3]), explain: String(r[5] || '') };
  });
  var js = JSON.stringify(b), chunk = 90000, put = {}, n = Math.ceil(js.length / chunk);
  for (var j = 0; j < n; j++) put[key + '|' + j] = js.slice(j * chunk, (j + 1) * chunk);
  put[key + '|n'] = String(n);
  try { cache.putAll(put, 21600); } catch (e) {}
  return b;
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
  for (var n = 1; n <= 30; n++) { var k = 'bank|' + (n < 10 ? '0' : '') + n; keys.push(k + '|n'); }
  cache.removeAll(keys);
}

function selfTest() {
  var msg = [];
  [SH.answers, SH.quiz, SH.codes, SH.log, SH.settings].forEach(function (n) { try { sheet(n); msg.push('✓ ' + n); } catch (e) { msg.push('✗ برگهٔ «' + n + '» پیدا نشد'); } });
  try { var b = bank('05'); msg.push('درس ۵: ' + Object.keys(b.answers).length + ' پاسخ، ' + Object.keys(b.quiz).length + ' سؤال آزمون'); } catch (e) { msg.push('✗ ' + e.message); }
  msg.push('کدهای فعال: ' + Object.keys(users()).length);
  try { SpreadsheetApp.getUi().alert(msg.join('\n')); } catch (e) { console.log(msg.join('\n')); }
  return msg;
}
