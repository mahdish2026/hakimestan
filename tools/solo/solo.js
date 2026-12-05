/* نسخهٔ مستقلِ درس (برای درایو): نام دانش‌آموز، جشن پایان بازی، نشانِ راوی و گواهی‌نامهٔ A4
   هیچ وابستگی بیرونی ندارد؛ همه‌چیز روی همین دستگاه می‌ماند. */
(function (G) {
  'use strict';
  var doc = G.document;
  var esc = function (v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var FA = function (n) { return String(n).replace(/\d/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'[d]; }); };
  var NK = 'dars.student.name', subs = [];
  var INFO = { teacher: 'مهدی شریفیان', school: 'دبستان حکمت', place: 'استان گلستان، شهرستان گنبدکاووس', year: '۱۴۰۵–۱۴۰۶' };

  /* ───── نام دانش‌آموز ───── */
  function getName() { try { return (G.localStorage.getItem(NK) || '').trim(); } catch (e) { return ''; } }
  function setName(v) { try { G.localStorage.setItem(NK, v); } catch (e) {} subs.forEach(function (f) { try { f(v); } catch (e) {} }); }
  function ask(cb, opts) {
    var d = doc.createElement('dialog'); d.className = 'solo-dlg';
    d.innerHTML = '<form method="dialog"><div class="sd-ic" aria-hidden="true">✏️</div><h2>نام و نام خانوادگی</h2>' +
      '<p>نامت روی گواهی‌نامه نوشته می‌شود.</p><input type="text" id="soloName" maxlength="40" autocomplete="name" placeholder="مثلاً: سارا رضایی" value="' + esc(getName()) + '">' +
      '<div class="sd-msg" aria-live="polite"></div><div class="sd-row"><button type="submit" class="ol-btn green" value="ok">ثبت نام</button><button type="button" class="ol-btn ghost" data-x>انصراف</button></div></form>';
    doc.body.appendChild(d);
    var inp = d.querySelector('input'), msg = d.querySelector('.sd-msg');
    var close = function () { try { d.close(); } catch (e) {} d.remove(); if (opts && opts.returnFocus) try { opts.returnFocus.focus(); } catch (e) {} };
    d.querySelector('[data-x]').onclick = close;
    d.querySelector('form').onsubmit = function (ev) {
      ev.preventDefault();
      var v = inp.value.replace(/\s+/g, ' ').trim();
      if (v.length < 3) { msg.textContent = 'لطفاً نام و نام خانوادگی را کامل بنویس.'; inp.focus(); return; }
      setName(v); close(); if (cb) cb(v);
    };
    if (d.showModal) d.showModal(); else d.setAttribute('open', '');
    setTimeout(function () { inp.focus(); inp.select(); }, 30);
  }
  var student = {
    name: function (def) { return getName() || def || ''; },
    has: function () { return !!getName(); },
    require: function (cb) { if (getName()) cb(getName()); else ask(cb); },
    edit: function (o) { ask(null, o); },
    onChange: function (f) { subs.push(f); }
  };

  /* ───── جشن پایان هر بازی ───── */
  function celebrate(o) {
    var old = doc.querySelector('.solo-cel'); if (old) old.remove();
    var s = Math.max(1, Math.min(3, o.stars | 0));
    var d = doc.createElement('div'); d.className = 'solo-cel'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', 'پایان بازی');
    var conf = ''; for (var i = 0; i < 26; i++) conf += '<i style="left:' + (4 + (i * 37) % 92) + '%;animation-delay:' + ((i % 9) * .12).toFixed(2) + 's;background:' + ['#f4b400', '#e53935', '#43a047', '#1e88e5', '#8e24aa'][i % 5] + '"></i>';
    d.innerHTML = '<div class="sc-conf" aria-hidden="true">' + conf + '</div><div class="sc-box"><div class="sc-badge" aria-hidden="true">🎉</div><div class="sc-k">مرحله کامل شد!</div><div class="sc-t">' + esc(o.title) + '</div>' +
      '<div class="sc-st" aria-label="' + FA(s) + ' ستاره">' + [0, 1, 2].map(function (k) { return '<span class="' + (k < s ? 'on' : '') + '" style="animation-delay:' + (.25 + k * .2) + 's">★</span>'; }).join('') + '</div>' +
      '<p>' + esc(o.text || '') + '</p><button type="button" class="ol-btn yel">ادامه</button></div>';
    doc.body.appendChild(d);
    var b = d.querySelector('button'), prev = doc.activeElement;
    var close = function () { d.remove(); doc.removeEventListener('keydown', key); try { prev && prev.focus(); } catch (e) {} };
    var key = function (e) { if (e.key === 'Escape') close(); };
    b.onclick = close; d.onclick = function (e) { if (e.target === d) close(); }; doc.addEventListener('keydown', key);
    setTimeout(function () { b.focus(); }, 50);
  }

  /* ───── نشانِ راوی در فیلم (بلندگو؛ هنگام پرسش علامت سؤال، هنگام تشویق ستاره) ───── */
  var FACE = {
    base: '<circle cx="60" cy="60" r="44" fill="#fff" stroke="#f0b429" stroke-width="5"/>',
    spk: '<path d="M34 50h12l16-13v46L46 70H34z" fill="#f08c00"/><path d="M71 47q8 13 0 26M79 40q14 20 0 40" fill="none" stroke="#f08c00" stroke-width="6" stroke-linecap="round"/>',
    think: '<circle cx="60" cy="60" r="44" fill="#fff" stroke="#7d9fdc" stroke-width="5"/><text x="60" y="80" text-anchor="middle" font-size="58" font-weight="900" fill="#3d6fd1" font-family="Vazirmatn,Tahoma,sans-serif">؟</text>',
    star: '<path d="M60 26l9 21 23 2-17 15 5 22-20-12-20 12 5-22-17-15 23-2z" fill="#f4b400" stroke="#e08a00" stroke-width="3" stroke-linejoin="round"/>'
  };
  function face(m, host) {
    var inner = m === 'thinking' ? FACE.think : FACE.base + (m === 'excited' ? FACE.star : FACE.spk);
    host.innerHTML = '<svg viewBox="0 0 120 120" aria-hidden="true">' + inner + '</svg>';
  }

  /* ───── گواهی‌نامهٔ A4 ───── */
  function today() {
    try { return new Intl.DateTimeFormat('fa-IR-u-ca-persian', { year: 'numeric', month: 'long', day: 'numeric' }).format(new Date()); } catch (e) { return ''; }
  }
  function mount(host, o) {
    var a1 = o.accent || '#0d5546', a2 = o.accent2 || '#c08a2c';
    var stats = (o.stats || []).map(function (s) { return '<div class="cs"><b>' + esc(s.value) + '</b><span>' + esc(s.label) + '</span></div>'; }).join('');
    var sk = (o.skills || []).map(function (s) { return '<li class="' + (s.done ? 'ok' : '') + '"><i aria-hidden="true">' + (s.done ? '✓' : '○') + '</i><span>' + esc(s.title) + '<small>' + esc(s.sub || '') + '</small></span></li>'; }).join('');
    host.innerHTML = '<div class="solo-cert-host"><article class="solo-cert" style="--a1:' + a1 + ';--a2:' + a2 + '">' +
      '<div class="cf1"></div><div class="cf2"></div>' +
      '<header class="ch"><div class="cb">بسمه تعالی</div><div class="csch"><b>' + esc(INFO.school) + '</b><span>' + esc(INFO.place) + '</span></div></header>' +
      '<h1 class="ct">گواهی‌نامه</h1><div class="csub">' + esc(o.subtitle || '') + '</div>' +
      '<p class="ctx">بدین‌وسیله گواهی می‌شود دانش‌آموز گرامی <b class="cn">' + esc(o.name || '……………') + '</b>، پایهٔ ' + esc(o.grade || 'پنجم دبستان') + '، ' + esc(o.course || '') + ' را با موفقیت به پایان رسانده و ' + esc(o.achievement || '') + ' است.</p>' +
      '<div class="cstats">' + stats + '</div>' +
      '<div class="csk' + ((o.skills || []).length > 14 ? ' c3' : '') + '"><h3>' + esc(o.skillsTitle || 'کارنامه') + '</h3><ul>' + sk + '</ul></div>' +
      '<blockquote class="cq">«' + esc(o.quote || '') + '»</blockquote>' +
      '<footer class="cfoot"><div class="cfi"><span>تاریخ</span><b>' + esc(today()) + '</b><span>سال تحصیلی ' + esc(INFO.year) + '</span></div>' +
      '<div class="cseal"><div><b>' + esc((o.seal && o.seal.label) || '') + '</b><span>' + esc((o.seal && o.seal.sub) || '') + '</span><em>★ ★ ★</em></div></div>' +
      '<div class="cfi"><span>آموزگار</span><b>' + esc(INFO.teacher) + '</b><span class="sig">امضا</span></div></footer>' +
      '</article></div>';
    var sheet = host.querySelector('.solo-cert');
    fit(sheet);
    return sheet;
  }
  function fit(sheet) {
    if (!sheet) return;
    var h = sheet.parentNode, go = function () {
      var w = h.clientWidth || 794, k = Math.min(1, w / 794);
      sheet.style.transform = 'scale(' + k + ')'; h.style.height = Math.ceil(1123 * k) + 'px';
    };
    go(); setTimeout(go, 60); G.addEventListener('resize', go);
  }
  function print() {
    var on = Array.prototype.slice.call(doc.querySelectorAll('.solo-cert')).filter(function (s) { return s.offsetParent !== null; });
    doc.querySelectorAll('.solo-cert').forEach(function (s) { s.classList.toggle('pt', s === on[0]); });
    doc.body.classList.add('solo-p'); G.print(); setTimeout(function () { doc.body.classList.remove('solo-p'); }, 500);
  }

  G.SOLO = { student: student, celebrate: celebrate, face: face, cert: { mount: mount, fit: fit, print: print } };
})(window);
