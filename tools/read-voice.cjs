#!/usr/bin/env node
/* صداهای آمادهٔ دکمه‌های «🔊 شنیدن…» (js/hakim-read-aloud.js) — جایگزین گفتار مرورگر که فارسی را عربی می‌خواند.
   هر متنی که روی صفحه نشان داده می‌شود، کلیدی دارد: hash = FNV-1a (۳۲ بیتی، hex) روی textContentِ بدون فاصلهٔ آن.
   فایل صدا:  games/audio/read/<hash>.mp3
   فهرست:     js/hakim-read-clips.js  (فقط کلیدهایی که فایلشان واقعاً ساخته شده؛ دکمه برای بقیه پنهان می‌ماند)
   usage: node tools/read-voice.cjs [items.json]        فهرست متن‌های گفتاری
          node tools/read-voice.cjs --manifest          بازسازی js/hakim-read-clips.js از روی فایل‌های موجود */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { makeSpoken, loadKit } = require('./math-voice.cjs');
const root = path.join(__dirname, '..');
const AUDIO = 'games/audio/read';

// همان تابعی که hakim-read-aloud.js در مرورگر اجرا می‌کند
function readKey(text) {
  const s = String(text || '').replace(/\s+/g, '');
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return ('0000000' + h.toString(16)).slice(-8);
}

// پیدا کردن انتهای یک عبارت (آرایه/تابع) با رعایت رشته‌ها و توضیحات
function matchEnd(src, start) {
  let depth = 0, q = null;
  for (let i = start; i < src.length; i++) {
    const c = src[i];
    if (q) { if (c === '\\') { i++; continue; } if (c === q) q = null; continue; }
    if (c === '/' && src[i + 1] === '*') { i = src.indexOf('*/', i) + 1; continue; }
    if (c === '/' && src[i + 1] === '/') { i = src.indexOf('\n', i); continue; }
    if (c === '"' || c === "'" || c === '`') { q = c; continue; }
    if (c === '[' || c === '{' || c === '(') depth++;
    if (c === ']' || c === '}' || c === ')') { depth--; if (depth === 0) return i + 1; }
  }
  throw new Error('unbalanced');
}
const stub = new Proxy(function () { return stub; }, { get: (t, k) => (k === Symbol.toPrimitive ? () => '' : stub), apply: () => stub });
function evalLiteral(src, marker) {
  const at = src.indexOf(marker);
  if (at < 0) throw new Error('marker not found: ' + marker);
  const start = at + marker.length;
  const lit = src.slice(start, matchEnd(src, start));
  const ctx = new Proxy({}, { has: (t, k) => !(k in globalThis), get: (t, k) => (k in globalThis ? globalThis[k] : stub) });
  return vm.runInNewContext('with (ctx) { (' + lit + ') }', { ctx });
}
function fnSource(src, name) {
  const at = src.indexOf('function ' + name + '(');
  if (at < 0) throw new Error('function not found: ' + name);
  // تابع‌ها regex دارند؛ به‌جای شمردن پرانتز، کوتاه‌ترین برشی را که کامپایل می‌شود برمی‌داریم
  for (let end = src.indexOf('}', at); end > 0; end = src.indexOf('}', end + 1)) {
    const piece = src.slice(at, end + 1);
    try { new vm.Script(piece); return piece; } catch { /* هنوز کامل نیست */ }
  }
  throw new Error('function not parsable: ' + name);
}

// textContentِ یک تکه HTML، بدون مرورگر (تگ‌ها حذف، موجودیت‌ها باز)
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: '\u00a0', zwnj: '\u200c' };
const textOf = (html) => String(html).replace(/<[^>]*>/g, '').replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (m, e) => (e[0] === '#' ? String.fromCodePoint(parseInt(e.slice(1).replace(/^x/i, '0x'))) : ENT[e] ?? m));

const PAGES = {
  'math-nesbat': {
    fns: ['wrapMathSegs', 'fracify'], view: 'fracify',
    defaults: { hakim: 'با دقت نگاه کن، بعد جواب بده.', hint: 'اول درس همین گام را یک بار دیگر بخوان.' },
    learnHead: '🧭 قدم‌به‌قدم یاد بگیر:'
  },
  'math-olgoha': {
    fns: ['mathify'], view: 'mathify',
    defaults: { hakim: 'با دقت نگاه کن، بعد جواب بده.', hint: 'اول دو شکل متوالی را با هم مقایسه کن و ببین چه چیزی اضافه شده است.' }
  }
};

function build() {
  const spoken = makeSpoken(loadKit());
  const say = (html) => spoken(textOf(html).replace(/([0-9۰-۹])٬(?=[0-9۰-۹]{3})/g, '$1').replace(/■/g, '').replace(/\bn\b/g, 'اِن')
    .replace(/([آ-ی]+)\/([آ-ی]+)/g, '$1 بر $2').replace(/(^|[^0-9۰-۹\s])\s*٪/g, '$1 «درصد»')).replace(/،(\s*،)+/g, '،');
  const items = [], seen = new Map();
  const add = (page, kind, html, speech) => {
    const text = textOf(html);
    if (!text.replace(/\s+/g, '')) return;
    const k = readKey(text);
    if (seen.has(k)) { seen.get(k).pages.add(page); return; }
    const it = { k, page, kind, v: 'hakim', t: speech, pages: new Set([page]) };
    seen.set(k, it); items.push(it);
  };
  for (const [page, cfg] of Object.entries(PAGES)) {
    const src = fs.readFileSync(path.join(root, 'games', page + '.html'), 'utf8');
    const lib = {};
    vm.runInNewContext(cfg.fns.map((n) => fnSource(src, n)).join('\n') + '\nlib.view = ' + cfg.view + ';', { lib });
    const view = lib.view;
    const steps = evalLiteral(src, 'const STEPS = ');
    const str = (x) => (typeof x === 'string' ? x : '');
    for (const st of steps) {
      if (str(st.body)) add(page, 'q', view(st.body), say(st.body));
      const learn = (st.learn || []).filter((x) => typeof x === 'string');
      if (learn.length && cfg.learnHead) {
        const html = '<b>' + cfg.learnHead + '</b><ol>' + learn.map((x) => '<li>' + view(x) + '</li>').join('') + '</ol>';
        add(page, 'learn', html, 'قدم به قدم یاد بگیر! ' + learn.map((x, i) => ['اول', 'دوم', 'سوم', 'چهارم', 'پنجم', 'ششم', 'هفتم'][i] + '، ' + say(x)).join(' '));
      }
      const hk = str(st.hakim) || cfg.defaults.hakim;
      add(page, 'hakim', view(hk), say(hk));
      const hint = str(st.hint) || str(st.hakim) || cfg.defaults.hint;
      add(page, 'hint', view(hint), say(hint));
    }
  }
  // math-fasl2: دکمه‌ها متن خام را در data-hk-read-text دارند (چون formatMathIn کسرها را بعداً طبقاتی می‌کند)
  {
    const page = 'math-fasl2';
    const src = fs.readFileSync(path.join(root, 'games', page + '.html'), 'utf8');
    const levels = evalLiteral(src, 'const LEVELS = ');
    const plans = evalLiteral(src, 'const DRAWING_PLANS=');
    const raw = (kind, text, speech) => add(page, kind, text.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c])), speech || say(text));
    for (const l of levels) {
      raw('ref', [l.story, l.intro, ...l.keys, l.formula].join(' '), [l.story, l.intro, ...l.keys, l.formula].map(say).join(' '));
      if (l.example && l.example.guess) raw('guess', l.example.guess.prompt);
      for (const q of [...(l.practice || []), ...(l.challenge || [])]) raw('task', String(q.prompt));
    }
    for (const key of Object.keys(plans)) for (const st of plans[key]) raw('draw', st.text);
  }
  return items.map((it) => ({ ...it, pages: [...it.pages] }));
}

function writeManifest() {
  const dir = path.join(root, AUDIO);
  const have = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => /^[0-9a-f]{8}\.mp3$/.test(f)).map((f) => f.slice(0, 8)).sort() : [];
  const out = '/* ساخته‌شده با tools/read-voice.cjs --manifest — دستی ویرایش نکنید.\n   کلید متن‌هایی که صدای آمادهٔ فارسی دارند (games/audio/read/<key>.mp3). */\n' +
    'window.HakimReadClips = ' + JSON.stringify(have.join(' ')) + ';\n';
  fs.writeFileSync(path.join(root, 'js/hakim-read-clips.js'), out);
  return have.length;
}

if (require.main === module) {
  if (process.argv[2] === '--manifest') console.log('manifest: ' + writeManifest() + ' clips');
  else {
    const out = JSON.stringify(build(), null, 1);
    if (process.argv[2]) fs.writeFileSync(process.argv[2], out); else console.log(out);
  }
}
module.exports = { build, readKey, writeManifest, textOf, evalLiteral };
