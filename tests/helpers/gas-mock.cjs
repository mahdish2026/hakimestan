/* شبیه‌ساز کوچک Google Apps Script برای آزمودن server/secure-answers/Code.gs بدون گوگل.
   یک شیت درون حافظه (برگه‌های پاسخ‌ها، پله‌ها، آزمون، کدها، گزارش، تنظیمات) + SpreadsheetApp/CacheService/LockService/Utilities/ContentService.
   createServer(seed) ← { post(body) → پاسخ JSON سرور، get(), sheets, ctx } */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const crypto = require('crypto');

const TEHRAN_MS = 3.5 * 3600 * 1000; // ایران از ۱۴۰۱ ساعت تابستانی ندارد

function makeSheet(name, rows) {
  const data = rows.map((r) => r.slice());
  const width = () => Math.max(1, ...data.map((r) => r.length));
  const cell = (r, c) => { while (data.length < r) data.push([]); const row = data[r - 1]; while (row.length < c) row.push(''); return row; };
  function range(r, c, nr, nc) {
    nr = nr || 1; nc = nc || 1;
    return {
      getValues() { const out = []; for (let i = 0; i < nr; i++) { const row = []; for (let j = 0; j < nc; j++) { const v = (data[r - 1 + i] || [])[c - 1 + j]; row.push(v === undefined ? '' : v); } out.push(row); } return out; },
      setValue(v) { cell(r, c)[c - 1] = v; return this; },
      setValues(vals) { vals.forEach((row, i) => row.forEach((v, j) => { cell(r + i, c + j)[c + j - 1] = v; })); return this; },
      clearContent() { for (let i = 0; i < nr; i++) for (let j = 0; j < nc; j++) cell(r + i, c + j)[c + j - 1] = ''; return this; },
      setNumberFormat() { return this; }
    };
  }
  return {
    name, data,
    getDataRange() { return range(1, 1, data.length || 1, width()); },
    getRange(a, b, c, d) {
      if (typeof a === 'string') { const m = /^([A-Z])(\d+):([A-Z])$/.exec(a); const col = m[1].charCodeAt(0) - 64; return range(+m[2], col, Math.max(0, data.length - +m[2] + 1), 1); }
      return range(a, b, c, d);
    },
    getLastRow() { let n = data.length; while (n > 0 && data[n - 1].every((v) => v === '' || v == null)) n--; return n; },
    appendRow(row) { data.splice(this.getLastRow(), 0, row.slice()); },
    deleteRow(n) { data.splice(n - 1, 1); }
  };
}

function createServer(seed) {
  const sheets = {};
  Object.keys(seed).forEach((k) => { sheets[k] = makeSheet(k, seed[k]); });
  let store = {};
  const cache = {
    get: (k) => (k in store ? store[k] : null),
    put: (k, v) => { store[k] = String(v); },
    getAll: (ks) => { const o = {}; ks.forEach((k) => { if (k in store) o[k] = store[k]; }); return o; },
    putAll: (o) => { Object.assign(store, o); },
    remove: (k) => { delete store[k]; },
    removeAll: (ks) => { ks.forEach((k) => delete store[k]); }
  };
  const ss = { getSheetByName: (n) => sheets[n] || null, getSpreadsheetTimeZone: () => 'Asia/Tehran' };
  const ctx = {
    console: { log() {}, error() {} },
    JSON, Math, Date, Object, String, Number, Array, RegExp, isNaN, isFinite, Error,
    SpreadsheetApp: { getActiveSpreadsheet: () => ss, flush() {}, getUi() { throw new Error('no ui'); } },
    CacheService: { getScriptCache: () => cache },
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
    ContentService: { MimeType: { JSON: 'json' }, createTextOutput: (s) => ({ s, setMimeType() { return this; } }) },
    Utilities: {
      DigestAlgorithm: { SHA_256: 'sha256' },
      getUuid: () => crypto.randomUUID(),
      computeDigest: (alg, s) => Array.from(crypto.createHash('sha256').update(String(s)).digest()).map((b) => (b > 127 ? b - 256 : b)),
      formatDate: (d) => { const t = new Date(d.getTime() + TEHRAN_MS); return t.toISOString().slice(0, 10); },
      parseDate: (s) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s); return new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]) - TEHRAN_MS); }
    }
  };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', '..', 'server', 'secure-answers', 'Code.gs'), 'utf8'), ctx, { filename: 'Code.gs' });
  return {
    sheets, ctx,
    clearCache() { store = {}; },
    post(body) { return JSON.parse(ctx.doPost({ postData: { contents: typeof body === 'string' ? body : JSON.stringify(body) } }).s); },
    get() { return JSON.parse(ctx.doGet().s); }
  };
}

/* شیت نمونه: یک آموزگار، یک داور، یک دانش‌آموز؛ دو پاسخ و یک سؤال آزمون در درس ۵. */
function sampleSeed() {
  return {
    'پاسخ‌ها': [['درس', 'شناسه', 'نوع', 'صفحه', 'پرسش', 'پاسخ'], [5, 'a-11111111', 'پاسخ', '۳۵', 'پرسش یک', 'پاسخ یک'], [5, 'b-22222222', 'کتاب', '۳۶', 'پرسش دو', 'پاسخ دو'], [6, 'a-33333333', 'پاسخ', '۴۵', 'پرسش سه', 'پاسخ سه']],
    'پله‌ها': [['درس', 'شناسه', 'صفحه', 'بخش', 'شماره', 'پرسش', 'راهنمایی ۱', 'راهنمایی ۲', 'پاسخ کوتاه', 'پاسخ کامل'], ['05', 's-55555555', '۳۶', 'متن درس', '۱', 'پرسش پله', 'راهنما یک', 'راهنما دو', 'کوتاه', 'کامل'], ['06', 's-66666666', '۴۵', 'فکر کنید', '۱', 'پرسش شش', 'ر۱', 'ر۲', 'ک', 'کامل شش']],
    'آزمون': [['درس', 'شناسه', 'سؤال', 'درست', 'دیگر', 'توضیح'], [5, 'q-44444444', 'سؤال یک', 'گزینهٔ درست', 'الف | ب', 'چون…']],
    'کدها': [['نام', 'کد', 'نقش', 'فعال', 'انقضا', 'یادداشت'], ['مهدی شریفیان', 'TCHR-AAAA-BBBB', 'آموزگار', true, '', ''], ['داوران جشنواره', 'JDGE-CCCC', 'داور', true, '2027-06-30', 'جشنواره'], ['سارا احمدی', 'STDN-DDDD', 'دانش‌آموز', true, '', 'پنجم الف']],
    'گزارش': [['زمان', 'نام', 'نقش', 'کار', 'درس', 'شناسه', 'متن', 'نتیجه']],
    'تنظیمات': [['کلید', 'مقدار', 'توضیح'], ['answers_per_hour', 40, ''], ['quiz_per_hour', 150, ''], ['judge_per_hour', 120, ''], ['min_attempt', 2, ''], ['failed_logins_per_minute', 30, ''], ['log', 1, '']]
  };
}

module.exports = { createServer, sampleSeed };
