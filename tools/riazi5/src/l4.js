
  /* ═════════════════════════ بازی‌ها (یکی برای هر تمرین) ═════════════════════════ */
  function fh(n, d, cls) { return '<span class="mf' + (cls ? ' ' + cls : '') + '"><b>' + FA(n) + '</b><i>' + FA(d) + '</i></span>'; }
  function H(root, html) { root.innerHTML = html; return function (s) { return root.querySelector(s); }; }
  function opts(box, list, onPick) {   /* list: [{h, ok, v}] */
    box.innerHTML = ''; var bs = [];
    list.forEach(function (o) { var b = document.createElement('button'); b.type = 'button'; b.className = 'ol-chip mopt'; b.innerHTML = o.h; b.onclick = function () { onPick(o, b, bs); }; box.appendChild(b); bs.push(b); });
    return bs;
  }
  function shake(b) { b.classList.remove('bad'); void b.offsetWidth; b.classList.add('bad'); }
  function stepper(G2, total) { var s = { k: 0, mis: 0 }; s.bar = function (el) { el.innerHTML = '<span style="width:' + (100 * s.k / total) + '%"></span>'; }; return s; }
  function gcd(a, b) { while (b) { var t = a % b; a = b; b = t; } return a; }

  /* ۱) دسته‌بندی دایره‌ها */
  function gGrid(root, G2) {
    var sizes = [2, 3, 4, 6, 12], ord, st;
    function start() {
      ord = G2.shuffle(sizes); st = { k: 0, mis: 0 };
      var $ = H(root, '<div class="mg-top"><div class="mg-prog"></div><b class="mg-q"></b></div><svg class="mg-svg" viewBox="0 0 760 330"></svg><div class="mg-opts"></div><div class="ol-msg" aria-live="polite"></div><div class="ol-center"><button type="button" class="ol-btn ghost" data-again>از اول</button></div>');
      $('[data-again]').onclick = start; round($);
    }
    function round($) {
      var n = ord[st.k], sv = $('.mg-svg'); sv.innerHTML = '';
      var g = G(sv), grid = circleGrid(g, 380, 165, 70, 28); groupRects(g, grid, n === 1 ? 2 : n, { sw: 4 }).forEach(function (q, k) { if (q.lb) { q.lb.lastChild.textContent = FA(k + 1); } });
      $('.mg-q').textContent = 'دسته‌های ' + FA(n) + 'تایی: نسبت دسته‌های رنگی به همهٔ دسته‌ها چند است؟';
      $('.mg-prog').innerHTML = '<span style="width:' + (100 * st.k / ord.length) + '%"></span>';
      var all = 24 / n, c = 12 / n, list = G2.shuffle([{ h: fh(c, all), ok: true }, { h: fh(c, c), ok: false }, { h: fh(all, c), ok: false }, { h: fh(c, 24), ok: false }].filter(function (o, i, a) { return a.findIndex(function (x) { return x.h === o.h; }) === i; }));
      var tries = 0;
      opts($('.mg-opts'), list, function (o, b, bs) {
        tries++; G2.answer({ id: 'g' + n, q: 'دسته‌های ' + FA(n) + 'تایی', ans: b.textContent, correct: FA(c) + '/' + FA(all), ok: o.ok, attempts: tries });
        var m = $('.ol-msg');
        if (o.ok) {
          b.classList.add('ok'); bs.forEach(function (x) { x.disabled = true; }); m.className = 'ol-msg ok';
          m.innerHTML = 'آفرین! ' + FA(c) + ' دستهٔ رنگی از ' + FA(all) + ' دسته ← ' + fh(c, all) + ' = ' + fh(1, 2);
          st.k++; setTimeout(function () { if (st.k < ord.length) round($); else { m.innerHTML = 'همه را درست پیدا کردی: ' + fh(12, 24) + '=' + fh(6, 12) + '=' + fh(4, 8) + '=' + fh(3, 6) + '=' + fh(2, 4) + '=' + fh(1, 2); $('.mg-prog').innerHTML = '<span style="width:100%"></span>'; G2.done(G2.starsFor(st.mis), 5, 5); } }, 1500);
        } else { st.mis++; shake(b); m.className = 'ol-msg no'; m.textContent = 'دسته‌های رنگی را بشمار، بعد همهٔ دسته‌ها را.'; }
      });
      $('.ol-msg').textContent = '';
    }
    start();
  }

  /* ۲) ساده کن و مقایسه کن (تمرین ۲ و ۳) */
  var PAIRS = [[30, 25, 30, 12, 'الف'], [18, 90, 30, 150, 'ب'], [30, 36, 10, 12, 'پ'], [2, 42, 7, 28, 'ت'], [12, 54, 8, 36, 'میکروسکوپ'], [6, 40, 9, 60, 'مربّی و شناگر'], [250, 4, 750, 12, 'کیلومتر و ساعت'], [4, 6, 8, 16, 'توپ']];
  function simp(n, d) { var k = gcd(n, d); return [n / k, d / k]; }
  function gSimp(root, G2) {
    var ord, st;
    function start() {
      ord = G2.shuffle(PAIRS); st = { k: 0, mis: 0, ph: 0 };
      var $ = H(root, '<div class="mg-top"><div class="mg-prog"></div><b class="mg-q"></b></div><div class="mg-pair"></div><div class="mg-opts"></div><div class="ol-msg" aria-live="polite"></div><div class="ol-center"><button type="button" class="ol-btn ghost" data-again>از اول</button></div>');
      $('[data-again]').onclick = start; round($);
    }
    function round($) {
      var p = ord[st.k], s1 = simp(p[0], p[1]), s2 = simp(p[2], p[3]), eq = s1[0] === s2[0] && s1[1] === s2[1];
      $('.mg-prog').innerHTML = '<span style="width:' + (100 * st.k / ord.length) + '%"></span>';
      var slots = ['<span class="mg-s" data-s="0">?</span>', '<span class="mg-s" data-s="1">?</span>'];
      $('.mg-pair').innerHTML = '<div class="mg-tag">' + G2.esc(p[4]) + '</div><div class="mg-rw">' + fh(p[0], p[1]) + '<em>=</em>' + slots[0] + '</div><div class="mg-rw">' + fh(p[2], p[3]) + '<em>=</em>' + slots[1] + '</div>';
      $('.ol-msg').textContent = '';
      function ask(ph) {
        var m = $('.ol-msg'), tries = 0;
        if (ph < 2) {
          var n = ph ? p[2] : p[0], d = ph ? p[3] : p[1], s = ph ? s2 : s1;
          $('.mg-q').textContent = 'سادهٔ ' + FA(n) + ' به ' + FA(d) + ' کدام است؟';
          var cand = [[s[0], s[1]], [s[1], s[0]], [s[0] * 2, s[1] * 2 + 1], [s[0] + 1, s[1]]], seen = {}, list = [];
          cand.forEach(function (c, i) { var key = c[0] + '/' + c[1]; if (!seen[key] && c[1] > 0) { seen[key] = 1; list.push({ h: fh(c[0], c[1]), ok: i === 0 }); } });
          opts($('.mg-opts'), G2.shuffle(list), function (o, b, bs) {
            tries++; G2.answer({ id: p[4] + ph, q: 'ساده کردن ' + n + '/' + d, ans: b.textContent, correct: s[0] + '/' + s[1], ok: o.ok, attempts: tries });
            if (o.ok) { b.classList.add('ok'); var sl = $('[data-s="' + ph + '"]'); sl.innerHTML = fh(s[0], s[1], 'ok'); sl.classList.add('ok'); m.className = 'ol-msg ok'; m.innerHTML = 'صورت و مخرج ÷ ' + FA(gcd(n, d)) + ' ← ' + fh(s[0], s[1]); setTimeout(function () { ask(ph + 1); }, 900); }
            else { st.mis++; shake(b); m.className = 'ol-msg no'; m.textContent = 'بزرگ‌ترین عددی را پیدا کن که صورت و مخرج هر دو بر آن بخش‌پذیرند.'; }
          });
        } else {
          $('.mg-q').textContent = 'این دو نسبت مساوی‌اند؟';
          opts($('.mg-opts'), [{ h: '✓ مساوی‌اند', ok: eq }, { h: '✗ مساوی نیستند', ok: !eq }], function (o, b, bs) {
            tries++; G2.answer({ id: p[4] + 'eq', q: 'تساوی ' + p[0] + '/' + p[1] + ' و ' + p[2] + '/' + p[3], ans: b.textContent, correct: eq ? 'مساوی' : 'نامساوی', ok: o.ok, attempts: tries });
            if (o.ok) {
              b.classList.add('ok'); bs.forEach(function (x) { x.disabled = true; }); m.className = 'ol-msg ok';
              m.innerHTML = eq ? 'آفرین! ' + fh(p[0], p[1]) + ' = ' + fh(p[2], p[3]) : 'آفرین! ' + fh(s1[0], s1[1]) + ' ≠ ' + fh(s2[0], s2[1]) + ' ؛ پس تساوی ندارند.';
              st.k++; setTimeout(function () { if (st.k < ord.length) round($); else { $('.mg-prog').innerHTML = '<span style="width:100%"></span>'; m.textContent = 'هر ۸ جفت را ساده و مقایسه کردی!'; G2.done(G2.starsFor(st.mis), 8, 8); } }, 1700);
            } else { st.mis++; shake(b); m.className = 'ol-msg no'; m.textContent = 'دو کسر ساده‌شده را با هم مقایسه کن.'; }
          });
        }
      }
      ask(0);
    }
    start();
  }

  /* ۳) عدد گمشده (تمرین ۴ و ۵) — صفحه‌کلید عددی */
  var MISS = [
    { L: [5, 3], R: [75, null], k: '×۱۵', src: 'تمرین ۴ الف' }, { L: [5, 3], R: [null, 24], k: '×۸', src: 'تمرین ۴ ب' },
    { L: [6, 7], R: [42, null], k: '×۷', src: 'تمرین ۵' }, { L: [6, 7], R: [null, 35], k: '×۵', src: 'تمرین ۵' }, { L: [6, 7], R: [12, null], k: '×۲', src: 'تمرین ۵' },
    { L: [6, 7], R: [180, null], k: '×۳۰', src: 'تمرین ۵' }, { L: [6, 15], R: [null, 5], k: '÷۳', src: 'تمرین ۵' }, { L: [6, 8], R: [3, null], k: '÷۲', src: 'تمرین ۵' }, { L: [5, 9], R: [null, 36], k: '×۴', src: 'تمرین ۵' }
  ];
  function gMiss(root, G2) {
    var st;
    function start() {
      st = { k: 0, mis: 0 };
      var $ = H(root, '<div class="mg-top"><div class="mg-prog"></div><b class="mg-q">عدد گمشده را پیدا کن.</b></div><div class="mg-eq"></div><div class="mg-hint"></div><div class="mg-pad"></div><div class="ol-msg" aria-live="polite"></div><div class="ol-center"><button type="button" class="ol-btn ghost" data-again>از اول</button></div>');
      $('[data-again]').onclick = start;
      var pad = $('.mg-pad'); '7894561230'.split('').concat(['⌫', '✓']).forEach(function (c) { var b = document.createElement('button'); b.type = 'button'; b.className = 'ol-btn ' + (c === '✓' ? 'green' : 'ghost'); b.textContent = /\d/.test(c) ? FA(c) : c; b.dataset.c = c; pad.appendChild(b); });
      round($);
    }
    function round($) {
      var q = MISS[st.k], mi = q.R[0] == null ? 0 : 1, mul = q.k[0] === '×', f = +q.k.slice(1).replace(/[۰-۹]/g, function (c) { return '۰۱۲۳۴۵۶۷۸۹'.indexOf(c); });
      var ans = mul ? q.L[mi] * f : q.L[mi] / f, val = '', tries = 0;
      $('.mg-prog').innerHTML = '<span style="width:' + (100 * st.k / MISS.length) + '%"></span>';
      function draw(done) {
        var box = '<span class="mg-box' + (done ? ' ok' : '') + '">' + (val ? FA(val) : '؟') + '</span>';
        $('.mg-eq').innerHTML = '<small>' + G2.esc(q.src) + '</small><span class="mf big"><b>' + FA(q.L[0]) + '</b><i>' + FA(q.L[1]) + '</i></span><em>=</em><span class="mf big"><b>' + (mi === 0 ? box : FA(q.R[0])) + '</b><i>' + (mi === 1 ? box : FA(q.R[1])) + '</i></span>';
      }
      draw(); $('.mg-hint').textContent = ''; $('.ol-msg').textContent = '';
      Array.prototype.forEach.call($('.mg-pad').children, function (b) {
        b.onclick = function () {
          var c = b.dataset.c, m = $('.ol-msg');
          if (/\d/.test(c)) { if (val.length < 4) val += c; draw(); }
          else if (c === '⌫') { val = val.slice(0, -1); draw(); }
          else if (val) {
            tries++; var ok = +val === ans;
            G2.answer({ id: 'm' + st.k, q: q.L.join('/') + ' = ' + (q.R[0] == null ? '?' : q.R[0]) + '/' + (q.R[1] == null ? '?' : q.R[1]), ans: val, correct: String(ans), ok: ok, attempts: tries });
            if (ok) {
              draw(true); m.className = 'ol-msg ok'; m.textContent = 'آفرین! صورت و مخرج هر دو ' + q.k + ' شدند.'; $('.mg-hint').textContent = '';
              st.k++; setTimeout(function () { if (st.k < MISS.length) round($); else { $('.mg-prog').innerHTML = '<span style="width:100%"></span>'; m.textContent = 'همهٔ جاهای خالی را درست پر کردی!'; G2.done(G2.starsFor(st.mis), MISS.length, MISS.length); } }, 1300);
            } else {
              st.mis++; val = ''; draw(); m.className = 'ol-msg no'; m.textContent = 'دوباره امتحان کن.';
              var kn = 1 - mi; $('.mg-hint').textContent = 'راهنما: ' + FA(q.L[kn]) + ' چه شده تا ' + FA(q.R[kn]) + ' شود؟ ' + (tries > 1 ? '(' + q.k + ')' : '');
            }
          }
        };
      });
    }
    start();
  }

  /* ۴) درست یا نادرست (تمرین ۶ و نمونه‌های تازه) */
  var TF = [
    { a: [6, 8], b: [12, 16], t: '×۲', d: '×۲', ok: true }, { a: [6, 8], b: [3, 4], t: '÷۲', d: '÷۲', ok: true }, { a: [6, 8], b: [12, 4], t: '×۲', d: '÷۲', ok: false },
    { a: [4, 5], b: [12, 15], t: '×۳', d: '×۳', ok: true }, { a: [9, 12], b: [3, 6], t: '÷۳', d: '÷۲', ok: false }, { a: [2, 3], b: [8, 12], t: '×۴', d: '×۴', ok: true }, { a: [10, 15], b: [5, 30], t: '÷۲', d: '×۲', ok: false }
  ];
  function gTF(root, G2) {
    var ord, st;
    function start() {
      ord = TF.slice(0, 3).concat(G2.shuffle(TF.slice(3))); st = { k: 0, mis: 0 };
      var $ = H(root, '<div class="mg-top"><div class="mg-prog"></div><b class="mg-q">این محاسبه درست است یا نادرست؟</b></div><div class="mg-tf"></div><div class="mg-opts"></div><div class="ol-msg" aria-live="polite"></div><div class="ol-center"><button type="button" class="ol-btn ghost" data-again>از اول</button></div>');
      $('[data-again]').onclick = start; round($);
    }
    function round($) {
      var q = ord[st.k], tries = 0;
      $('.mg-prog').innerHTML = '<span style="width:' + (100 * st.k / ord.length) + '%"></span>';
      $('.mg-tf').innerHTML = '<div class="tf-c"><span class="tf-op">' + q.t + '</span><div class="tf-r">' + fh(q.a[0], q.a[1], 'big') + '<em>=</em>' + fh(q.b[0], q.b[1], 'big') + '</div><span class="tf-op">' + q.d + '</span></div>';
      $('.ol-msg').textContent = '';
      opts($('.mg-opts'), [{ h: '✓ درست', ok: q.ok }, { h: '✗ نادرست', ok: !q.ok }], function (o, b, bs) {
        tries++; var m = $('.ol-msg'); G2.answer({ id: 'tf' + st.k, q: q.a.join('/') + ' = ' + q.b.join('/'), ans: b.textContent, correct: q.ok ? 'درست' : 'نادرست', ok: o.ok, attempts: tries });
        if (o.ok) {
          b.classList.add('ok'); bs.forEach(function (x) { x.disabled = true; }); m.className = 'ol-msg ok';
          m.textContent = q.ok ? 'آفرین! صورت و مخرج هر دو ' + q.t + ' شده‌اند.' : 'آفرین! صورت ' + q.t + ' و مخرج ' + q.d + ' شده؛ باید هر دو یک کار را با یک عدد انجام دهند.';
          st.k++; setTimeout(function () { if (st.k < ord.length) round($); else { $('.mg-prog').innerHTML = '<span style="width:100%"></span>'; m.textContent = 'همهٔ محاسبه‌ها را درست داوری کردی!'; G2.done(G2.starsFor(st.mis), ord.length, ord.length); } }, 1800);
        } else { st.mis++; shake(b); m.className = 'ol-msg no'; m.textContent = 'به عدد و علامت بالا و پایین دقّت کن.'; }
      });
    }
    start();
  }

  /* ۵) دو مثلّث */
  function gTri(root, G2) {
    var steps = [
      { q: 'محیط مثلّث بزرگ (۱۲، ۶، ۱۰) چند است؟', o: [28, 22, 18, 720], c: 28, hi: 'b', f: 0 },
      { q: 'نسبت کوچک‌ترین ضلع مثلّث بزرگ به محیط آن؟', o: [[3, 14], [6, 12], [12, 28], [10, 28]], c: 0, hi: 'b', f: 1 },
      { q: 'محیط مثلّث کوچک (۶، ۳، ۵) چند است؟', o: [14, 11, 9, 90], c: 14, hi: 's', f: 0 },
      { q: 'نسبت کوچک‌ترین ضلع مثلّث کوچک به محیط آن؟', o: [[3, 14], [5, 14], [3, 6], [6, 14]], c: 0, hi: 's', f: 1 },
      { q: 'آیا این دو نسبت با هم برابرند؟', o: ['بله، برابرند', 'نه، برابر نیستند'], c: 0, hi: '', f: 2 }
    ], st;
    function start() {
      st = { k: 0, mis: 0 };
      var $ = H(root, '<div class="mg-top"><div class="mg-prog"></div><b class="mg-q"></b></div><svg class="mg-svg" viewBox="0 0 420 470" style="max-width:360px"></svg><div class="mg-opts"></div><div class="ol-msg" aria-live="polite"></div><div class="ol-center"><button type="button" class="ol-btn ghost" data-again>از اول</button></div>');
      $('[data-again]').onclick = start;
      var g = G($('.mg-svg')); rrect(g, 20, 20, 360, 440, 22, '#dcebd5'); st.tb = triangle(g, TB, SB, C.or, 'rgba(255,183,77,.12)'); st.ts = triangle(g, TS, SS, C.green, 'rgba(129,199,132,.18)');
      round($);
    }
    function round($) {
      var s = steps[st.k], tries = 0;
      $('.mg-q').textContent = s.q; $('.mg-prog').innerHTML = '<span style="width:' + (100 * st.k / steps.length) + '%"></span>';
      st.tb.set(1, 1, s.f === 1 && s.hi === 'b' ? 1 : -1); st.ts.set(1, 1, s.f === 1 && s.hi === 's' ? 1 : -1);
      op(st.tb.g, s.hi === 's' ? .35 : 1); op(st.ts.g, s.hi === 'b' ? .35 : 1);
      var list = s.o.map(function (o, i) { return { h: s.f === 1 ? fh(o[0], o[1]) : s.f === 2 ? o : FA(o), ok: s.f === 0 ? o === s.c : i === s.c }; });
      $('.ol-msg').textContent = '';
      opts($('.mg-opts'), G2.shuffle(list), function (o, b, bs) {
        tries++; var m = $('.ol-msg'); G2.answer({ id: 'tri' + st.k, q: s.q, ans: b.textContent, correct: '', ok: o.ok, attempts: tries });
        if (o.ok) {
          b.classList.add('ok'); bs.forEach(function (x) { x.disabled = true; }); m.className = 'ol-msg ok';
          m.innerHTML = ['<span class="mx">۱۲ + ۶ + ۱۰ = ۲۸</span>', fh(6, 28) + ' = ' + fh(3, 14), '<span class="mx">۶ + ۳ + ۵ = ۱۴</span>', fh(3, 14), fh(6, 28) + ' = ' + fh(3, 14) + ' ؛ ضلع‌های بزرگ، دو برابر ضلع‌های کوچک‌اند.'][st.k];
          st.k++; setTimeout(function () { if (st.k < steps.length) round($); else { $('.mg-prog').innerHTML = '<span style="width:100%"></span>'; G2.done(G2.starsFor(st.mis), 5, 5); } }, 1600);
        } else { st.mis++; shake(b); m.className = 'ol-msg no'; m.textContent = s.f === 0 ? 'سه ضلع را با هم جمع کن.' : s.f === 1 ? 'کوچک‌ترین ضلع را بر محیط بنویس و ساده کن.' : 'دو کسر ساده‌شده را مقایسه کن.'; }
      });
    }
    start();
  }

  /* ۶) مستطیل‌ساز روی کاغذ شطرنجی */
  function gRect(root, G2) {
    var st;
    function start() {
      st = { mis: 0, a: null, ph: 0 };
      var $ = H(root, '<div class="mg-top"><b class="mg-q">مستطیلی بکش که طولش ۳ پنجمِ طولِ مستطیل سبز و عرضش ۱ سومِ عرضِ آن باشد. روی دو خانهٔ گوشهٔ مستطیل بزن.</b></div><svg class="mg-svg" viewBox="160 10 440 300"></svg><div class="mg-opts"></div><div class="ol-msg" aria-live="polite"></div><div class="ol-center"><button type="button" class="ol-btn ghost" data-again>از اول</button></div>');
      $('[data-again]').onclick = start;
      var sv = $('.mg-svg'), g = G(sv); paper(g); var hl = G(g), sel = G(g); rectOn(g, 0, 0, 5, 3, '#2e9d57', 6);
      for (var j = 0; j < 8; j++) for (var i = 0; i < 12; i++) (function (i, j) {
        var c = S(g, 'rect', { x: GX + i * CS, y: GY + j * CS, width: CS, height: CS, fill: 'transparent', style: 'cursor:pointer' });
        c.addEventListener('click', function () { pick(i, j); });
      })(i, j);
      function pick(i, j) {
        if (st.ph) return;
        var m = $('.ol-msg');
        if (!st.a) { st.a = [i, j]; sel.innerHTML = ''; cells(sel, i, j, 1, 1, '#ffcc80'); m.className = 'ol-msg'; m.textContent = 'حالا خانهٔ گوشهٔ روبه‌رو را بزن.'; return; }
        var c0 = Math.min(st.a[0], i), r0 = Math.min(st.a[1], j), w = Math.abs(st.a[0] - i) + 1, h = Math.abs(st.a[1] - j) + 1; st.a = null;
        sel.innerHTML = ''; cells(sel, c0, r0, w, h, '#ffcc80'); rectOn(sel, c0, r0, w, h, C.or, 5);
        var ok = w === 3 && h === 1;
        G2.answer({ id: 'draw', q: 'رسم مستطیل جدید', ans: FA(w) + ' در ' + FA(h), correct: '۳ در ۱', ok: ok });
        if (ok) { st.ph = 1; m.className = 'ol-msg ok'; m.textContent = 'آفرین! طول ۳ خانه (۳ پنجمِ ۵) و عرض ۱ خانه (۱ سومِ ۳).'; setTimeout(function () { ask($, 0); }, 1300); }
        else { st.mis++; m.className = 'ol-msg no'; m.textContent = 'طول کشیده‌شده ' + FA(w) + ' و عرض ' + FA(h) + ' است. طول مستطیل سبز ۵ خانه و عرض آن ۳ خانه است؛ ۳ پنجمِ ۵ و ۱ سومِ ۳ چند می‌شود؟'; }
      }
    }
    function ask($, k) {
      var Q = [
        { q: 'مساحت مستطیل جدید به مساحت مستطیل رسم‌شده؟', o: [[1, 5], [3, 5], [1, 3], [5, 1]], m: fh(3, 15) + ' = ' + fh(1, 5) },
        { q: 'محیط مستطیل جدید به محیط مستطیل رسم‌شده؟', o: [[1, 2], [3, 5], [1, 4], [2, 1]], m: fh(8, 16) + ' = ' + fh(1, 2) }
      ], s = Q[k], tries = 0;
      $('.mg-q').textContent = s.q; $('.ol-msg').textContent = '';
      opts($('.mg-opts'), G2.shuffle(s.o.map(function (o, i) { return { h: fh(o[0], o[1]), ok: i === 0 }; })), function (o, b, bs) {
        tries++; var m = $('.ol-msg'); G2.answer({ id: 'r' + k, q: s.q, ans: b.textContent, correct: s.o[0].join('/'), ok: o.ok, attempts: tries });
        if (o.ok) { b.classList.add('ok'); bs.forEach(function (x) { x.disabled = true; }); m.className = 'ol-msg ok'; m.innerHTML = 'آفرین! ' + s.m; setTimeout(function () { if (k === 0) ask($, 1); else { $('.mg-opts').innerHTML = ''; m.innerHTML = 'مساحت: ' + fh(1, 5) + ' — محیط: ' + fh(1, 2) + ' — عالی بود!'; G2.done(G2.starsFor(st.mis), 3, 3); } }, 1500); }
        else { st.mis++; shake(b); m.className = 'ol-msg no'; m.textContent = k === 0 ? 'خانه‌های هر مستطیل را بشمار: ۳ و ۱۵.' : 'دور هر مستطیل را بشمار: ۸ و ۱۶.'; }
      });
    }
    start();
  }

  OLOOM.lesson({
    scenes: {},
    anims: A,
    bg: bg,
    games: [
      { id: 'grid', tab: '🟠 دسته‌بندی', title: 'بازی «دسته‌بندی دایره‌ها» (تمرین ۱)', intro: 'دایره‌ها دسته‌بندی شده‌اند؛ نسبت دسته‌های رنگی به همهٔ دسته‌ها را پیدا کن.', mount: gGrid },
      { id: 'simp', tab: '✂️ ساده کن', title: 'بازی «ساده کن و مقایسه کن» (تمرین ۲ و ۳)', intro: 'هر نسبت را تا حدّ امکان ساده کن، بعد بگو دو نسبت مساوی‌اند یا نه.', mount: gSimp },
      { id: 'miss', tab: '🔢 عدد گمشده', title: 'بازی «عدد گمشده» (تمرین ۴ و ۵)', intro: 'با صفحه‌کلید، عددی بنویس که نسبت‌ها مساوی شوند.', mount: gMiss },
      { id: 'tf', tab: '✔️ درست یا نادرست', title: 'بازی «درست یا نادرست؟» (تمرین ۶)', intro: 'به کمان‌ها و عددهای بالا و پایین نگاه کن و داوری کن.', mount: gTF },
      { id: 'tri', tab: '🔺 دو مثلّث', title: 'بازی «دو مثلّث» (تمرین ۷)', intro: 'محیط‌ها و نسبت‌ها را پیدا کن.', mount: gTri },
      { id: 'rect', tab: '🟩 مستطیل‌ساز', title: 'بازی «مستطیل‌ساز» (تمرین ۸)', intro: 'مستطیل جدید را روی کاغذ شطرنجی بکش و نسبت‌ها را بنویس.', mount: gRect }
    ]
  });
})();
