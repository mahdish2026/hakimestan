/* «🔊 شنیدن» برای متن‌های پویا (عددهای تصادفی): متن به تکه‌های ثابت + عدد + نشانهٔ ریاضی شکسته می‌شود
 * و هر تکه از یک صدای آماده پخش می‌شود. همان صدای حکیم، بدون گفتار مرورگر.
 *   - تکهٔ متنی  → games/audio/read/<readKey(متن)>.mp3   (در فهرست js/hakim-read-clips.js)
 *   - عدد (تا ۹۹۹٬۹۹۹) → games/audio/read/num/<atom>.mp3  (n0..n99 ، vn1..vn99 «و …» ، h1..h9 صدگان ، vh1..vh9 ، hz «هزار»)
 *   - × ÷ = − +  → «ضربدر»، «تقسیم بر»، «مساوی»، «منهای»، «به‌علاوهٔ» (تکهٔ متنی)
 * مرز تکه‌ها: هر گرهٔ متنی جدا، ایموجی، پرانتز، عدد، نشانهٔ ریاضی، و پس از . ! ؟ : ؛
 * عنصرهایی با data-hk-read-skip (مثلاً نام دانش‌آموز) خوانده نمی‌شوند.
 * هم در مرورگر (window.HakimReadSeq) و هم در Node (tools/read-seq.cjs) به کار می‌رود.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.HakimReadSeq = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const OPS = { '×': 'ضربدر', '÷': 'تقسیم بر', '=': 'مساوی', '−': 'منهای', '+': 'به‌علاوهٔ' };
  const DIG = /[0-9۰-۹٠-٩]/;
  const LETTER = /[\u0621-\u064A\u067E\u0686\u0698\u06A9\u06AF\u06CC\u06C0A-Za-z]/;
  // ایموجی، ستاره و علامت‌ها (ZWNJ فارسی \u200C دست نمی‌خورد)
  const PICTO = /[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}\u{1F3FB}-\u{1F3FF}\uFE0F\u20E3\u200D☆★✓✔✗✘→←↩↪➜⬅⬆⬇]/u;
  const BOUND = /[()«»\[\]{}|•·]/;

  function readKey(text) {
    const s = String(text || '').replace(/\s+/g, '');
    let h = 0x811c9dc5;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
    return ('0000000' + h.toString(16)).slice(-8);
  }
  function digitVal(ch) {
    const c = ch.charCodeAt(0);
    if (c >= 0x6F0 && c <= 0x6F9) return c - 0x6F0;
    if (c >= 0x660 && c <= 0x669) return c - 0x660;
    return c - 48;
  }
  // عدد → اتم‌ها: ۴۵۶۷۸ = n45 hz vh6 vn78 «چهل و پنج | هزار | و ششصد | و هفتاد و هشت»
  function numberAtoms(v) {
    v = Math.floor(Math.abs(Number(v)));
    if (!isFinite(v) || v > 999999) return null;
    if (v === 0) return ['n0'];
    const out = [];
    const under1000 = (x) => {
      const h = Math.floor(x / 100), t = x % 100;
      if (h) out.push((out.length ? 'vh' : 'h') + h);
      if (t) out.push((out.length ? 'vn' : 'n') + t);
    };
    const th = Math.floor(v / 1000), r = v % 1000;
    if (th === 1) out.push('hz');
    else if (th) { under1000(th); out.push('hz'); }
    if (r) under1000(r);
    return out;
  }
  function cleanFrag(t) {
    t = t.replace(/\s+/g, ' ').replace(/^[\s،,؛;:.!؟?\-–—]+/, '').trim();
    return LETTER.test(t) ? t : '';
  }
  // یک رشته (یک گرهٔ متنی) → توکن‌ها
  function tokenizeText(s, out) {
    let buf = '';
    const flush = () => {
      const f = cleanFrag(buf);
      if (f) out.push({ t: f });
      // «= ؟» → «مساوی چند؟»
      else if (/؟/.test(buf) && out.length && out[out.length - 1].t === OPS['=']) out.push({ t: 'چند؟' });
      buf = '';
    };
    for (let i = 0; i < s.length; i++) {
      const ch = s[i], wide = s.codePointAt(i) > 0xFFFF, full = wide ? s.slice(i, i + 2) : ch;
      if (DIG.test(ch)) {
        flush();
        let n = 0; while (i < s.length && DIG.test(s[i])) { n = n * 10 + digitVal(s[i]); i++; }
        i--; out.push({ n });
        continue;
      }
      if (OPS[ch]) { flush(); out.push({ t: OPS[ch] }); continue; }
      if (PICTO.test(full) || BOUND.test(ch)) { flush(); if (wide) i++; continue; }
      buf += full; if (wide) i++;
      if (/[.!؟?:؛…]/.test(ch)) flush();
    }
    flush();
    return out;
  }
  // گره (یا رشتهٔ HTML در Node با DOM) → توکن‌ها
  function tokenize(node) {
    const out = [];
    const walk = (n) => {
      if (n.nodeType === 3) { tokenizeText(n.nodeValue || '', out); return; }
      if (n.nodeType !== 1 && n.nodeType !== 9 && n.nodeType !== 11) return;
      if (n.nodeType === 1) {
        if (n.hasAttribute('data-hk-read-skip') || n.getAttribute('aria-hidden') === 'true') return;
        const tag = n.tagName;
        if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'BUTTON' || tag === 'TEMPLATE') return;
      }
      for (let c = n.firstChild; c; c = c.nextSibling) walk(c);
    };
    walk(node);
    return out;
  }
  // برنامهٔ پخش: فهرست مسیرها یا null اگر تکه یا اتم عددی‌ای صدا نداشته باشد
  function plan(node, hasKey, hasAtom) {
    const toks = tokenize(node), list = [];
    for (const tk of toks) {
      if (tk.n !== undefined) {
        const atoms = numberAtoms(tk.n);
        if (!atoms) return null;
        for (const a of atoms) { if (hasAtom && !hasAtom(a)) return null; list.push('num/' + a); }
      } else {
        const k = readKey(tk.t);
        if (hasKey && !hasKey(k)) return null;
        list.push(k);
      }
    }
    return list.length ? list : null;
  }
  return { readKey, tokenize, tokenizeText, numberAtoms, plan, OPS };
});
