/* آزمون مستقل درس + کارنامه (تصویر قابل فرستادن) + کد کنترل برای آموزگار
   QZ = { key, title, course, lesson, pages, color, quiz:[[سؤال,[درست, غلط…]],…] }  ← از quiz.py
   هیچ اتصالی به اینترنت ندارد؛ کارنامه را خود دانش‌آموز (تصویر) برای آموزگار می‌فرستد. */
(function (G) {
  'use strict';
  var QZ = G.QZ, doc = G.document, A = G.QZ_ASSETS || {};
  var $ = function (s, r) { return (r || doc).querySelector(s); };
  var FA = function (n) { return String(n).replace(/\d/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'[d]; }); };
  var esc = function (v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  /* ریاضی: $…$ ← عبارت چپ‌به‌راست؛ {a/b} ← کسر روی هم */
  var MX = function (v) {
    return esc(v).replace(/\$([^$]+)\$/g, function (_, m) {
      return '<span class="mx" dir="ltr">' + m.replace(/[\u200e\u200f]/g, '').replace(/\{([^{}\/]+)\/([^{}]+)\}/g, function (_, a, b) { return '<span class="mf"><b>' + a + '</b><i>' + b + '</i></span>'; }) + '</span>';
    });
  };
  /* برای تصویر کارنامه: کسر به شکل a/b و جدا شده با LRI…PDI */
  var PT = function (v) { return String(v).replace(/\$([^$]+)\$/g, function (_, m) { return '\u0001' + m.replace(/[\u200e\u200f\s]/g, '').replace(/\{([^{}\/]+)\/([^{}]+)\}/g, '$1/$2') + '\u0002'; }); };
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  var LSK = 'azmoon.' + QZ.key;
  function load() { try { return JSON.parse(G.localStorage.getItem(LSK) || '{}'); } catch (e) { return {}; } }
  function save(o) { try { G.localStorage.setItem(LSK, JSON.stringify(o)); } catch (e) {} }

  /* ───── صدا ───── */
  var snd = {};
  function fb(ok) { try { var k = ok ? 'ok' : 'no'; if (!A[k]) return; snd[k] = snd[k] || new Audio(A[k]); snd[k].currentTime = 0; var p = snd[k].play(); if (p && p.catch) p.catch(function () {}); } catch (e) {} }

  /* ───── کد کنترل: زمان (دقیقه) + نمره + تعداد سؤال + دفعه + امضای وابسته به نام و درس ───── */
  var ABC = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ', EPOCH = Date.UTC(2025, 0, 1), MASK = 0x2D6B1F3A9C47E5n & ((1n << 54n) - 1n);
  function normName(s) { return String(s || '').replace(/[يى]/g, 'ی').replace(/ك/g, 'ک').replace(/[\s\u200c\u200f\u200e]+/g, '').replace(/[۰-۹]/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'.indexOf(d); }); }
  function fnv(s) { var h = 0x811c9dc5; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h >>> 0; }
  function mix(c) { return ((BigInt(fnv('m' + c)) << 6n) ^ BigInt(fnv('x' + c) & 63)) & ((1n << 38n) - 1n); }
  function sig(name, m, n, t, a) { return fnv(normName(name) + '|' + m + '|' + n + '|' + t + '|' + a + '|' + QZ.key + '|dh1405') & 0xffff; }
  function encode(name, ts, n, t, a) {
    var m = Math.max(0, Math.floor((ts - EPOCH) / 60000)) & 0x3fffff; a = Math.min(15, a);
    var v = (BigInt(m) << 32n) | (BigInt(n & 63) << 26n) | (BigInt(t & 63) << 20n) | (BigInt(a) << 16n) | BigInt(sig(name, m, n, t, a));
    v ^= mix(Number(v & 0xffffn)) << 16n; v ^= MASK; var s = '';
    for (var i = 0; i < 11; i++) { s = ABC[Number(v & 31n)] + s; v >>= 5n; }
    return s.slice(0, 4) + '-' + s.slice(4, 8) + '-' + s.slice(8);
  }
  function decode(name, code) {
    var s = String(code || '').toUpperCase().replace(/[^0-9A-Z]/g, '').replace(/O/g, '0').replace(/I/g, '1');
    if (s.length !== 11) return null;
    var v = 0n;
    for (var i = 0; i < 11; i++) { var k = ABC.indexOf(s[i]); if (k < 0) return null; v = (v << 5n) | BigInt(k); }
    v ^= MASK; v ^= mix(Number(v & 0xffffn)) << 16n;
    var c = Number(v & 0xffffn), a = Number((v >> 16n) & 15n), t = Number((v >> 20n) & 63n), n = Number((v >> 26n) & 63n), m = Number((v >> 32n) & 0x3fffffn);
    if (c !== sig(name, m, n, t, a)) return null;
    return { n: n, t: t, a: a, ts: EPOCH + m * 60000 };
  }
  function fdate(ts) {
    try {
      var p = {}; new Intl.DateTimeFormat('fa-IR-u-ca-persian', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' }).formatToParts(new Date(ts)).forEach(function (x) { p[x.type] = x.value; });
      return FA(p.weekday + ' ' + p.day + ' ' + p.month + ' ' + p.year);
    } catch (e) { return new Date(ts).toLocaleDateString(); }
  }
  function ftime(ts) { try { return new Intl.DateTimeFormat('fa-IR', { hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date(ts)); } catch (e) { return ''; } }
  function fdur(sec) { sec = Math.max(1, Math.round(sec)); var m = Math.floor(sec / 60), s = sec % 60; return (m ? FA(m) + ' دقیقه' + (s ? ' و ' : '') : '') + (s ? FA(s) + ' ثانیه' : ''); }
  function starsOf(n, t) { var r = n / t; return r >= .9 ? 3 : r >= .7 ? 2 : 1; }
  function msgOf(n, t) { var r = n / t; return r === 1 ? 'عالی! معلوم است فیلم درس را با دقّت دیده‌ای.' : r >= .7 ? 'خیلی خوب! درس را خوب گوش داده‌ای.' : r >= .5 ? 'خوب است؛ بهتر است بخش‌هایی از فیلم را دوباره ببینی.' : 'لطفاً فیلم درس را یک بار دیگر با دقّت ببین.'; }

  var box, st = {};
  function view(html) { box.innerHTML = html; G.scrollTo({ top: 0, behavior: 'smooth' }); }

  /* ───── شروع ───── */
  function intro() {
    var S = load(), last = S.last;
    view('<div class="qz-card qz-in"><div class="qz-ic" aria-hidden="true">📝</div><h2>آزمون درس</h2><div class="qz-lt">' + esc(QZ.title) + '</div>' +
      '<ul class="qz-rules"><li>این آزمون را <b>بعد از دیدن فیلم درس</b> بده.</li><li>' + FA(QZ.quiz.length) + ' سؤال دارد؛ برای هر سؤال، گزینهٔ درست را انتخاب کن.</li><li>اگر اشتباه کردی، دوباره امتحان کن؛ امّا <b>فقط جواب بار اول نمره دارد</b>.</li><li>در پایان، <b>کارنامه‌ات</b> ساخته می‌شود؛ تصویرش را برای آموزگار بفرست.</li></ul>' +
      '<label class="qz-lbl" for="qzName">نام و نام خانوادگی</label><input id="qzName" class="qz-inp" type="text" maxlength="40" autocomplete="name" placeholder="مثلاً: سارا رضایی" value="' + esc(S.name || '') + '">' +
      '<div class="qz-err" id="qzErr" aria-live="polite"></div><button type="button" class="qz-btn big" id="qzGo">شروع آزمون ←</button>' +
      (last ? '<button type="button" class="qz-btn ghost" id="qzLast">📄 دیدن کارنامهٔ قبلی</button>' : '') + '</div>' +
      '<div class="qz-teach"><button type="button" class="qz-link" id="qzT">ویژهٔ آموزگار: بررسی کد کارنامه</button></div>');
    $('#qzGo').onclick = function () {
      var v = $('#qzName').value.replace(/\s+/g, ' ').trim();
      if (v.length < 3 || v.indexOf(' ') < 0) { $('#qzErr').textContent = 'لطفاً نام و نام خانوادگی را کامل بنویس.'; $('#qzName').focus(); return; }
      var S2 = load(); S2.name = v; save(S2); begin(v);
    };
    $('#qzName').onkeydown = function (e) { if (e.key === 'Enter') $('#qzGo').click(); };
    if (last) $('#qzLast').onclick = function () { report(last); };
    $('#qzT').onclick = teacher;
  }

  /* ───── سؤال‌ها ───── */
  function begin(name) {
    st = { name: name, order: shuffle(QZ.quiz.map(function (_, i) { return i; })), i: 0, res: [], tries: [], t0: Date.now() };
    ask();
  }
  function ask() {
    if (st.i >= st.order.length) return finish();
    var qi = st.order[st.i], q = QZ.quiz[qi], tries = 0, done = false;
    var bar = '<div class="qz-bar" aria-hidden="true">' + st.order.map(function (_, k) { return '<i class="' + (k < st.i ? (st.res[k] ? 'ok' : 'no') : k === st.i ? 'cur' : '') + '"></i>'; }).join('') + '</div>';
    view('<div class="qz-card">' + bar + '<div class="qz-cnt">سؤال ' + FA(st.i + 1) + ' از ' + FA(st.order.length) + ' · ' + esc(st.name) + '</div><div class="qz-q" id="qzQ" tabindex="-1">' + MX(q[0]) + '</div><div class="qz-opts" role="group" aria-labelledby="qzQ"></div><div class="qz-msg" id="qzMsg" aria-live="polite"></div><div class="qz-c"><button type="button" class="qz-btn" id="qzNext" hidden>' + (st.i + 1 < st.order.length ? 'سؤال بعد ←' : 'دیدن کارنامه ←') + '</button></div></div>');
    var bx = $('.qz-opts');
    shuffle(q[1].map(function (o, k) { return [o, k === 0]; })).forEach(function (o) {
      var b = doc.createElement('button'); b.type = 'button'; b.className = 'qz-opt'; b.innerHTML = MX(o[0]); bx.appendChild(b);
      b.onclick = function () {
        if (done || b.classList.contains('no')) return;
        if (o[1]) {
          done = true; b.classList.add('ok'); st.res[st.i] = tries === 0; st.tries[st.i] = tries + 1;
          var m = $('#qzMsg'); m.textContent = tries === 0 ? 'آفرین! درست گفتی.' : 'درست است؛ امّا این سؤال در بار اول اشتباه بود.'; m.className = 'qz-msg ' + (tries === 0 ? 'ok' : 'mid'); fb(true);
          var nx = $('#qzNext'); nx.hidden = false; nx.focus();
        } else { tries++; b.classList.add('no'); var m2 = $('#qzMsg'); m2.textContent = 'نه، دوباره فکر کن.'; m2.className = 'qz-msg no'; fb(false); }
      };
    });
    $('#qzNext').onclick = function () { st.i++; ask(); };
  }
  function finish() {
    var S = load(); S.tries = (S.tries || 0) + 1;
    var n = st.res.filter(Boolean).length, t = st.order.length, ts = Date.now();
    var r = { name: st.name, n: n, t: t, ts: ts, dur: (ts - st.t0) / 1000, a: S.tries, items: st.order.map(function (qi, k) { return [qi, st.res[k] ? 1 : 0, st.tries[k]]; }) };
    r.code = encode(r.name, ts, n, t, r.a);
    S.last = r; save(S); report(r);
  }

  /* ───── کارنامه ───── */
  function report(r) {
    var s = starsOf(r.n, r.t), pct = Math.round(100 * r.n / r.t);
    var rows = r.items.slice().sort(function (x, y) { return x[0] - y[0]; }).map(function (it) {
      return '<li class="' + (it[1] ? 'ok' : 'no') + '"><i aria-hidden="true">' + (it[1] ? '✓' : '✗') + '</i><span>' + MX(QZ.quiz[it[0]][0]) + '</span></li>';
    }).join('');
    view('<div class="qz-rep" id="qzRep"><header><b>کارنامهٔ آزمون</b><span>' + esc(QZ.title) + '</span></header>' +
      '<div class="qz-who"><div><small>نام دانش‌آموز</small><b>' + esc(r.name) + '</b></div><div class="qz-score"><b>' + FA(r.n) + ' از ' + FA(r.t) + '</b><span>' + FA(pct) + '٪</span><em>' + '★★★'.slice(0, s) + '<u>' + '★★★'.slice(0, 3 - s) + '</u></em></div></div>' +
      '<div class="qz-meta"><span>📅 ' + esc(fdate(r.ts)) + '</span><span>🕒 ساعت ' + esc(ftime(r.ts)) + '</span><span>⏱️ ' + esc(fdur(r.dur)) + '</span><span>🔁 دفعهٔ ' + FA(r.a) + '</span></div>' +
      '<p class="qz-m">' + esc(msgOf(r.n, r.t)) + '</p><h3>پاسخ‌های بار اول</h3><ol class="qz-list">' + rows + '</ol>' +
      '<footer><div><small>کد کنترل کارنامه</small><b dir="ltr">' + esc(r.code) + '</b></div><div><small>' + esc(QZ.school) + '</small><b>آموزگار: ' + esc(QZ.teacher) + '</b></div></footer></div>' +
      '<div class="qz-act"><button type="button" class="qz-btn big green" id="qzShare">📤 فرستادن کارنامه برای آموزگار</button><button type="button" class="qz-btn" id="qzSave">💾 ذخیرهٔ تصویر کارنامه</button><button type="button" class="qz-btn ghost" id="qzAgain">🔁 دوباره آزمون بده</button></div>' +
      '<p class="qz-hint">اگر دکمهٔ فرستادن کار نکرد، «ذخیرهٔ تصویر» را بزن و تصویر را در پیام‌رسان برای آموزگار بفرست؛ یا از همین صفحه عکس صفحه (اسکرین‌شات) بگیر.</p>');
    $('#qzShare').onclick = function () { shareImg(r, true); };
    $('#qzSave').onclick = function () { shareImg(r, false); };
    $('#qzAgain').onclick = function () { begin(r.name); };
  }

  /* ───── تصویر کارنامه (بوم) ───── */
  function wrap(ctx, text, w) {
    var words = String(text).split(' '), lines = [], cur = '';
    words.forEach(function (wd) { var t = cur ? cur + ' ' + wd : wd; if (ctx.measureText(plain(t)).width > w && cur) { lines.push(cur); cur = wd; } else cur = t; });
    if (cur) lines.push(cur); return lines;
  }
  function pieces(word) { return word.split(/(\u0001[^\u0002]*\u0002)/).filter(Boolean).map(function (p) { return p[0] === '\u0001' ? [p.slice(1, -1), 'ltr'] : [p, 'rtl']; }); }
  function plain(t) { return t.replace(/[\u0001\u0002]/g, ''); }
  function line(ctx, text, x, y) { /* x = لبهٔ راست */
    var sp = ctx.measureText(' ').width;
    text.split(' ').forEach(function (w) {
      pieces(w).forEach(function (p) { ctx.direction = p[1]; ctx.textAlign = 'right'; ctx.fillText(p[0], x, y); x -= ctx.measureText(p[0]).width; });
      x -= sp;
    });
    ctx.direction = 'rtl';
  }
  function draw(r) {
    var W = 1080, M = 60, F = 'Vazirmatn, Tahoma, sans-serif', col = QZ.color;
    var cv = doc.createElement('canvas'), ctx = cv.getContext('2d');
    ctx.font = '700 27px ' + F;
    var items = r.items.slice().sort(function (x, y) { return x[0] - y[0]; }).map(function (it) {
      ctx.direction = 'rtl'; var lines = wrap(ctx, PT(QZ.quiz[it[0]][0]), W - 2 * M - 80);
      return { ok: it[1], lines: lines.slice(0, 3), h: Math.max(64, lines.slice(0, 3).length * 40 + 22) };
    });
    var H = 560 + items.reduce(function (a, x) { return a + x.h; }, 0) + 190;
    cv.width = W; cv.height = H;
    ctx.direction = 'rtl'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = col; ctx.fillRect(0, 0, W, 150);
    ctx.fillStyle = '#fff'; ctx.textAlign = 'right'; ctx.font = '900 46px ' + F; ctx.fillText('کارنامهٔ آزمون', W - M, 56);
    ctx.font = '700 26px ' + F; ctx.fillText(QZ.title, W - M, 112);
    ctx.textAlign = 'left'; ctx.font = '700 22px ' + F; ctx.direction = 'rtl'; ctx.fillText(QZ.school, M, 56); ctx.fillText(QZ.course, M, 112);
    ctx.textAlign = 'right'; ctx.fillStyle = '#55658a'; ctx.font = '700 24px ' + F; ctx.fillText('نام دانش‌آموز', W - M, 200);
    ctx.fillStyle = '#1f2a44'; ctx.font = '900 44px ' + F; ctx.fillText(r.name, W - M, 252);
    var s = starsOf(r.n, r.t);
    ctx.textAlign = 'center'; ctx.beginPath(); ctx.arc(M + 120, 260, 104, 0, Math.PI * 2); ctx.fillStyle = '#f6f8ff'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = col; ctx.stroke();
    ctx.fillStyle = col; ctx.font = '900 46px ' + F; ctx.fillText(FA(r.n) + ' از ' + FA(r.t), M + 120, 238);
    ctx.font = '900 34px ' + F;
    for (var k = 0; k < 3; k++) { ctx.fillStyle = k < s ? '#e3a008' : '#d6dbe6'; ctx.fillText('★', M + 120 + (1 - k) * 38, 294); }
    ctx.textAlign = 'right'; ctx.fillStyle = '#1f2a44'; ctx.font = '700 25px ' + F;
    ctx.fillText('تاریخ: ' + fdate(r.ts) + '  —  ساعت ' + ftime(r.ts), W - M, 318);
    ctx.fillText('مدت آزمون: ' + fdur(r.dur) + '  —  دفعهٔ ' + FA(r.a), W - M, 360);
    ctx.fillStyle = r.n / r.t >= .7 ? '#1d7a45' : '#b26a00'; ctx.font = '900 28px ' + F; ctx.fillText(msgOf(r.n, r.t), W - M, 420);
    ctx.fillStyle = '#dbe5f8'; ctx.fillRect(M, 460, W - 2 * M, 3);
    ctx.fillStyle = col; ctx.font = '900 28px ' + F; ctx.fillText('پاسخ‌های بار اول', W - M, 500);
    var y = 540;
    items.forEach(function (it, k) {
      if (k % 2 === 0) { ctx.fillStyle = '#f6f8fc'; ctx.fillRect(M, y, W - 2 * M, it.h); }
      ctx.beginPath(); ctx.arc(W - M - 30, y + it.h / 2, 21, 0, Math.PI * 2); ctx.fillStyle = it.ok ? '#1d9a55' : '#d9534f'; ctx.fill();
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.font = '900 26px ' + F; ctx.fillText(it.ok ? '✓' : '✗', W - M - 30, y + it.h / 2 + 1);
      ctx.textAlign = 'right'; ctx.fillStyle = '#1f2a44'; ctx.font = '700 27px ' + F;
      it.lines.forEach(function (ln, j) { line(ctx, ln, W - M - 70, y + 11 + 20 + j * 40); });
      y += it.h;
    });
    y += 30; ctx.fillStyle = '#dbe5f8'; ctx.fillRect(M, y, W - 2 * M, 3); y += 56;
    ctx.fillStyle = '#55658a'; ctx.font = '700 23px ' + F; ctx.fillText('کد کنترل کارنامه', W - M, y);
    ctx.textAlign = 'left'; ctx.fillText('آموزگار: ' + QZ.teacher, M, y);
    ctx.textAlign = 'right'; ctx.direction = 'ltr'; ctx.fillStyle = '#1f2a44'; ctx.font = '900 40px ' + F; ctx.textAlign = 'right'; ctx.fillText(r.code, W - M, y + 54);
    ctx.lineWidth = 6; ctx.strokeStyle = col; ctx.strokeRect(3, 3, W - 6, H - 6);
    return cv;
  }
  function shareImg(r, share) {
    var go = function () {
      var cv = draw(r), fname = 'کارنامه-' + r.name.replace(/\s+/g, '-') + '.png';
      cv.toBlob(function (blob) {
        var file = null; try { file = new File([blob], fname, { type: 'image/png' }); } catch (e) {}
        if (share && file && G.navigator.canShare && G.navigator.canShare({ files: [file] })) {
          G.navigator.share({ files: [file], title: 'کارنامهٔ آزمون', text: 'کارنامهٔ آزمون ' + QZ.title + ' — ' + r.name }).catch(function () {});
          return;
        }
        var a = doc.createElement('a'); a.href = URL.createObjectURL(blob); a.download = fname; doc.body.appendChild(a); a.click();
        setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 3000);
        if (share) alert('تصویر کارنامه ذخیره شد؛ حالا آن را در پیام‌رسان برای آموزگار بفرست.');
      }, 'image/png');
    };
    if (doc.fonts && doc.fonts.load) Promise.all([doc.fonts.load('900 40px Vazirmatn'), doc.fonts.load('700 27px Vazirmatn')]).then(go, go); else go();
  }

  /* ───── بررسی کد (آموزگار) ───── */
  function teacher() {
    var d = doc.createElement('dialog'); d.className = 'qz-dlg';
    d.innerHTML = '<form method="dialog"><h2>بررسی کد کارنامه</h2><p>نام دانش‌آموز را دقیقاً مثل کارنامه و کد کنترل پایین کارنامه را بنویسید.</p>' +
      '<input class="qz-inp" id="qtN" placeholder="نام و نام خانوادگی"><input class="qz-inp" id="qtC" dir="ltr" placeholder="XXXX-XXXX-XXX" style="margin-top:8px;letter-spacing:2px">' +
      '<div class="qz-vr" id="qtR" aria-live="polite"></div><div class="qz-c"><button type="button" class="qz-btn" id="qtGo">بررسی</button><button type="button" class="qz-btn ghost" id="qtX">بستن</button></div></form>';
    doc.body.appendChild(d); if (d.showModal) d.showModal(); else d.setAttribute('open', '');
    $('#qtX', d).onclick = function () { d.close(); d.remove(); };
    $('#qtGo', d).onclick = function () {
      var r = decode($('#qtN', d).value, $('#qtC', d).value), o = $('#qtR', d);
      if (!r) { o.className = 'qz-vr no'; o.textContent = '✗ این کد با این نام برای این آزمون معتبر نیست (ممکن است نام یا کد اشتباه نوشته شده یا کارنامه دست‌کاری شده باشد).'; return; }
      o.className = 'qz-vr ok'; o.innerHTML = '✓ کد معتبر است.<br>نمره: <b>' + FA(r.n) + ' از ' + FA(r.t) + '</b> — دفعهٔ ' + FA(r.a) + (r.a >= 15 ? '+' : '') + '<br>' + esc(fdate(r.ts)) + '، ساعت ' + esc(ftime(r.ts));
    };
  }

  G.addEventListener('DOMContentLoaded', function () { box = $('#qz'); intro(); });
  G.QZ_API = { encode: encode, decode: decode, draw: draw };
})(window);
