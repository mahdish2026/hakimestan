/* gozaresh.js — «گزارش خانواده»: خلاصهٔ خوانا و قابل چاپ از پیشرفت فرزند
   منابع (همه محلی): hakim_local_progress_v1 (جلسه‌ها)، hakim_review_v1 (بانک مرور)، hakim_daily_v1 (چالش روزانه)
   و کلیدهای ذخیرهٔ هر بازی (برای «بازی‌های دیده‌شده»). هیچ داده‌ای از این صفحه فرستاده نمی‌شود. */
(function () {
  'use strict';
  var F = window.HakimFamily, H = window.Hakim;
  if (!F) return;
  var $ = function (id) { return document.getElementById(id); };
  var fa = F.fa;
  var esc = function (v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var range = 7;

  /* پیشنهادهای همگام با راهنمای کتاب‌های پنجم */
  var TIPS = [
    { ids: ['quran5-bagh'], icon: '🌷', title: 'آموزش قرآن', text: 'هدف کتاب، روخوانی و روان‌خوانی است و حفظ ترجمه از دانش‌آموز خواسته نمی‌شود. از فرزندتان بخواهید آیه‌ای را که در «باغ آیه‌ها» خوانده برایتان بلند بخواند و فقط تشویقش کنید؛ حفظ، انتخابی و بی‌نمره است.' },
    { ids: ['khat5-qalam'], icon: '✒️', title: 'خوشنویسی تحریری', text: 'در کتاب خط، هر نوشته فقط با نوشتهٔ قبلیِ خود دانش‌آموز سنجیده می‌شود. دفتر مشق «قلمستان» را با هم ورق بزنید و پیشرفتش را نسبت به هفتهٔ پیش نشانش دهید، نه در مقایسه با دیگران.' },
    { ids: ['negaresh5-dastan'], icon: '✍️', title: 'نگارش', text: 'بخواهید داستانی را که در «داستان‌سرا» ساخته بلند بخواند. بپرسید: شخصیت چه حسی داشت؟ بعدش چه شد؟ اگر جای او بودی چه می‌کردی؟ شنیدن و پرسیدن، از تصحیح غلط‌ها مهم‌تر است.' },
    { ids: ['hediyeh5-mehr'], icon: '🚐', title: 'هدیه‌های آسمان', text: 'این کتاب بیشتر دربارهٔ احساس و رفتار است و جز شعر درس اول، چیزی برای حفظ‌کردن ندارد. دربارهٔ انتخاب‌های «سفر مهربانی» گپ بزنید: «تو جای مبین بودی چه می‌کردی؟» و یک کار مهربانانهٔ واقعی را با هم انجام دهید.' },
    { cat: 'ریاضی پنجم', icon: '🧮', title: 'ریاضی', text: 'از فرزندتان بخواهید یکی از مسئله‌های بازی را با چیزهای خانه نشان دهد: کسر با تکه‌های نان، نسبت با لیوان‌های آب، مساحت با کاشی‌های آشپزخانه. توضیح‌دادن، بهترین تمرین است.' },
    { cat: 'علوم تجربی', icon: '🔬', title: 'علوم', text: 'آزمایش‌های ساده و بی‌خطر «آزمایشگاه علوم» را در خانه، با حضور شما تکرار کنید و بپرسید: «پیش‌بینی‌ات چه بود؟ چه دیدی؟»' },
    { cat: 'مطالعات اجتماعی', icon: '🧭', title: 'مطالعات اجتماعی', text: 'روی نقشهٔ ایران، استانی را که در بازی دیده با هم پیدا کنید و دربارهٔ آب‌وهوا یا سوغاتی‌اش حرف بزنید.' },
    { always: true, icon: '🧠', title: 'مرور با مهربانی', text: 'روزی پنج دقیقه «مرور هوشمند» کافی است. اشتباه‌ها را سرزنش نکنید؛ هر اشتباه یک کارت یادگیری است و با چند بار مرور فاصله‌دار، ماندگار می‌شود.' },
    { always: true, icon: '⏰', title: 'زمان صفحه', text: 'جلسه‌های کوتاه ۱۵ تا ۲۰ دقیقه‌ای با استراحت و حرکت، از نشستن طولانی جلوی صفحه بهتر است. بعد از بازی، چند دقیقه دربارهٔ آن حرف بزنید.' }
  ];

  function studentName() { try { return (window.HakimStudent && HakimStudent.name('')) || ''; } catch (e) { return ''; } }
  function face(el, mood) { if (!el) return; try { if (H && H.renderFace) { H.renderFace(mood, el); return; } } catch (e) { /* */ } el.textContent = '🧙'; }
  function pDate(day, opts) { try { return new Intl.DateTimeFormat('fa-IR-u-ca-persian', opts || { day: 'numeric', month: 'long' }).format(new Date(day + 'T12:00:00')); } catch (e) { return fa(day); } }
  var STAR = '<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><path d="M12 2.6l2.9 6 6.5.8-4.8 4.5 1.2 6.5L12 17.3l-5.8 3.1 1.2-6.5L2.6 9.4l6.5-.8z"/></svg>';
  function stars(n) { n = Math.round(n || 0); var s = ''; for (var i = 1; i <= 3; i++) s += '<span class="' + (i <= n ? 'on' : 'off') + '">' + STAR + '</span>'; return '<span class="rp-stars" role="img" aria-label="' + fa(n) + ' ستاره از ۳">' + s + '</span>'; }
  function isWrite(x) { return x.g === 'khat5-qalam' || /^skill:khat/.test(x.d || ''); }
  function hardLine(x) { var m = /«([^»]{1,40})»/.exec(x.q); return isWrite(x) && m ? { q: 'نوشتن «' + m[1] + '» شبیه سرمشق', a: 'دوباره روی خط و در دفتر مشق بنویسد' } : { q: x.q, a: x.a }; }
  function minutes(sec) { var m = Math.round(sec / 60); return m < 1 && sec > 0 ? 'کمتر از ۱' : fa(m); }

  function collect() {
    var today = F.dayStr();
    var from = range ? F.addDays(today, -(range - 1)) : '0000';
    var all = F.sessions();
    var ss = all.filter(function (x) { return x.day && x.day >= from; });
    var games = ss.filter(function (x) { return x.g !== F.REVIEW_GAME; });
    var reviews = ss.filter(function (x) { return x.g === F.REVIEW_GAME; });
    var days = {}; ss.forEach(function (x) { days[x.day] = (days[x.day] || 0) + x.dur; });
    var d = F.daily(); Object.keys(d.days).forEach(function (k) { if (k >= from && (d.days[k].review || d.days[k].stamp) && !(k in days)) days[k] = 0; });
    var per = {};
    games.forEach(function (x) {
      var p = per[x.g] || (per[x.g] = { n: 0, done: 0, stars: 0, starsN: 0, dur: 0, last: '' });
      p.n++; if (x.done) p.done++; if (x.stars) { p.stars += x.stars; p.starsN++; } p.dur += x.dur; if (x.at > p.last) p.last = x.at;
    });
    var best = {}, lastAll = {};
    all.forEach(function (x) { best[x.g] = Math.max(best[x.g] || 0, x.stars || 0); if (!lastAll[x.g] || x.at > lastAll[x.g]) lastAll[x.g] = x.at; });
    var touched = F.GAMES.filter(function (g) { return F.touched(g) || per[g.id] || best[g.id] != null; });
    var bank = F.bank();
    var active = bank.filter(function (x) { return (x.box || 0) < F.MASTER_BOX; });
    var stamps = Object.keys(d.days).filter(function (k) { return k >= from && d.days[k].stamp; }).length;
    var withStars = games.filter(function (x) { return x.stars > 0; });
    return {
      today: today, from: from, all: all, ss: ss, games: games, reviews: reviews, days: days, per: per, best: best, lastAll: lastAll, touched: touched,
      bank: bank, active: active, mastered: bank.length - active.length, due: F.dueItems().length, stamps: stamps, streak: F.streak(),
      totalSec: ss.reduce(function (a, x) { return a + x.dur; }, 0),
      avgStars: withStars.length ? withStars.reduce(function (a, x) { return a + x.stars; }, 0) / withStars.length : 0,
      doneN: games.filter(function (x) { return x.done; }).length
    };
  }

  function chart(D) {
    var n = range === 7 ? 7 : 30, W = 520, Hh = 190, pad = 24, bw = (W - pad * 2) / n;
    var vals = [], max = 1;
    for (var i = n - 1; i >= 0; i--) { var day = F.addDays(D.today, -i), m = Math.round((D.days[day] || 0) / 60); vals.push({ day: day, m: m, active: day in D.days }); max = Math.max(max, m); }
    var top = Math.max(10, Math.ceil(max / 10) * 10);
    var svg = '<svg viewBox="0 0 ' + W + ' ' + (Hh + 30) + '" role="img" aria-label="نمودار دقیقه‌های یادگیری در ' + fa(n) + ' روز اخیر"><defs><linearGradient id="rpGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6366f1"/><stop offset="1" stop-color="#14b8a6"/></linearGradient></defs>';
    [0, 0.5, 1].forEach(function (t) { var y = pad + (Hh - pad) * (1 - t); svg += '<line x1="' + pad + '" x2="' + (W - pad) + '" y1="' + y + '" y2="' + y + '" stroke="#e5e9f4" stroke-dasharray="3 4"/><text x="' + (W - 2) + '" y="' + (y + 3) + '" text-anchor="end">' + fa(Math.round(top * t)) + '</text>'; });
    vals.forEach(function (v, i) {
      var h = v.m ? Math.max(4, (Hh - pad) * v.m / top) : (v.active ? 4 : 2), x = W - pad - (i + 1) * bw + bw * 0.18, y = Hh - h;
      svg += '<rect class="bar' + (v.m || v.active ? '' : ' zero') + '" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + (bw * 0.64).toFixed(1) + '" height="' + h.toFixed(1) + '" rx="4"><title>' + esc(pDate(v.day, { weekday: 'long', day: 'numeric', month: 'long' })) + ': ' + fa(v.m) + ' دقیقه</title></rect>';
      if (n === 7 || i % 5 === 0 || i === n - 1) svg += '<text x="' + (x + bw * 0.32).toFixed(1) + '" y="' + (Hh + 16) + '" text-anchor="middle">' + esc(n === 7 ? pDate(v.day, { weekday: 'short' }) : pDate(v.day, { day: 'numeric' })) + '</text>';
    });
    return svg + '</svg>';
  }

  function hakimText(D) {
    var name = studentName() || 'فرزندتان', lines = [];
    var period = range === 7 ? 'این هفته' : range === 30 ? 'این ماه' : 'تا امروز';
    var activeDays = Object.keys(D.days).length;
    if (!D.ss.length && !D.touched.length) return [name + ' هنوز در حکیمستان بازی‌ای را کامل نکرده است. پیشنهاد می‌کنم امروز با هم «بازی روز» یا یکی از بازی‌های کتاب‌های فارسی و قرآن را امتحان کنید.'];
    if (activeDays) lines.push(period + ' ' + name + ' در ' + fa(activeDays) + ' روز سراغ یادگیری آمده و ' + fa(D.doneN) + ' مرحله را تمام کرده است' + (D.totalSec ? '؛ روی هم حدود ' + minutes(D.totalSec) + ' دقیقه.' : '.'));
    else lines.push('در این بازه جلسهٔ تازه‌ای ثبت نشده؛ شاید وقت یک بازی کوتاه خانوادگی باشد.');
    var strong = Object.keys(D.per).filter(function (g) { var p = D.per[g]; return p.starsN && p.stars / p.starsN >= 2.5; }).map(function (g) { return F.shortTitle(F.game(g)); }).filter(Boolean);
    if (strong.length) lines.push('درخشش ' + period + ': ' + strong.slice(0, 3).join('، ') + '. حتماً از او بخواهید یکی از این‌ها را به شما هم یاد بدهد.');
    if (D.active.length) {
      var byG = {}; D.active.forEach(function (x) { byG[x.g] = (byG[x.g] || 0) + (x.miss || 1); });
      var top = Object.keys(byG).sort(function (a, b) { return byG[b] - byG[a]; })[0];
      if (top && F.game(top)) lines.push('بیشترین کارتِ مرور از «' + F.shortTitle(F.game(top)) + '» است؛ این یعنی جای خوبی برای تمرین بیشتر، نه نگرانی.');
    }
    if (D.streak.now >= 2) lines.push('شعلهٔ ' + fa(D.streak.now) + ' روزِ پیاپی روشن است 🔥؛ همین استمرار از هر نمره‌ای ارزشمندتر است.');
    return lines;
  }

  function render() {
    var D = collect(), name = studentName();
    $('rpName').textContent = name ? '🧒 ' + name : 'دانش‌آموز (نام ثبت نشده)';
    $('rpDate').textContent = pDate(D.today, { day: 'numeric', month: 'long', year: 'numeric' });
    var activeDays = Object.keys(D.days).length;
    var h = '';
    h += '<div class="rp-kpis">' +
      kpi('📅', fa(activeDays), 'روز فعال') +
      kpi('🏁', fa(D.doneN), 'مرحلهٔ تمام‌شده') +
      kpi('⏱️', minutes(D.totalSec), 'دقیقه یادگیری') +
      kpi('⭐', D.avgStars ? fa(D.avgStars.toFixed(1)).replace('.', '٫') : '—', 'میانگین ستاره (از ۳)') +
      kpi('🎮', fa(D.touched.length) + '<small style="display:inline;font-size:.9rem">/' + fa(F.GAMES.length) + '</small>', 'بازیِ تجربه‌شده') + '</div>';

    h += '<section class="rp-sec rp-hakim-sec"><h2>🧙 حکیم می‌گوید</h2><div class="rp-hakim"><span class="mini" id="rpMini" aria-hidden="true"></span><div>' + hakimText(D).map(function (l) { return '<p>' + esc(l) + '</p>'; }).join('') + '</div></div></section>';

    h += '<div class="rp-two"><section class="rp-sec rp-chart"><h2>📈 دقیقه‌های یادگیری روزانه</h2>' + chart(D) + '</section>';
    h += '<section class="rp-sec"><h2>📚 پیشرفت در درس‌ها</h2><div class="rp-subj">' + Object.keys(F.CATS).map(function (c) {
      var list = F.GAMES.filter(function (g) { return g.cat === c; });
      var seen = list.filter(function (g) { return D.touched.indexOf(g) >= 0; }).length;
      var n = D.games.filter(function (x) { var g = F.game(x.g); return g && g.cat === c; }).length;
      return '<div class="row"><span>' + F.CATS[c] + ' ' + esc(c) + '</span><span class="track" role="img" aria-label="' + fa(seen) + ' از ' + fa(list.length) + ' بازی"><i style="width:' + Math.round(100 * seen / list.length) + '%"></i></span><span class="num">' + fa(seen) + '/' + fa(list.length) + (n ? ' — ' + fa(n) + ' جلسه' : '') + '</span></div>';
    }).join('') + '</div></section></div>';

    var rows = F.GAMES.filter(function (g) { return D.per[g.id] || D.touched.indexOf(g) >= 0; })
      .sort(function (a, b) { return String(D.lastAll[b.id] || '').localeCompare(String(D.lastAll[a.id] || '')); });
    h += '<section class="rp-sec"><h2>🎮 بازی به بازی</h2>' + (rows.length
      ? '<table class="rp-table"><thead><tr><th scope="col">بازی</th><th scope="col">جلسه در این بازه</th><th scope="col">بهترین ستاره</th><th scope="col" class="hide-m">آخرین بار</th><th scope="col">وضعیت</th></tr></thead><tbody>' +
        rows.map(function (g) {
          var p = D.per[g.id], best = D.best[g.id] || 0, last = D.lastAll[g.id];
          var miss = D.active.filter(function (x) { return x.g === g.id; }).length;
          var tag = best >= 3 ? '<span class="rp-tag ok">عالی</span>' : miss >= 3 ? '<span class="rp-tag warn">تمرین بیشتر</span>' : '<span class="rp-tag">در مسیر</span>';
          return '<tr><td><span class="gi" aria-hidden="true">' + g.icon + '</span>' + esc(F.shortTitle(g)) + '<br><small style="color:var(--muted)">' + esc(g.cat) + '</small></td><td>' + (p ? fa(p.n) + (p.done ? ' (' + fa(p.done) + ' کامل)' : '') : '—') + '</td><td>' + (best ? stars(best) : '—') + '</td><td class="hide-m">' + (last ? esc(pDate(F.dayStr(new Date(last)))) : '—') + '</td><td>' + tag + '</td></tr>';
        }).join('') + '</tbody></table>'
      : '<div class="rp-empty">هنوز بازی‌ای روی این دستگاه انجام نشده است.</div>') + '</section>';

    var hard = D.active.slice().sort(function (a, b) { return (b.miss || 1) - (a.miss || 1); }).slice(0, 6);
    h += '<div class="rp-two"><section class="rp-sec"><h2>🗃️ مرور هوشمند</h2><ul class="rp-list">' +
      '<li>کارت‌های در حال یادگیری: <b>' + fa(D.active.length) + '</b></li>' +
      '<li>کارت‌های یاد گرفته‌شده (گذشته از هر پنج خانه): <b>' + fa(D.mastered) + '</b></li>' +
      '<li>کارت‌های امروز: <b>' + fa(D.due) + '</b></li>' +
      '<li>جلسه‌های مرور در این بازه: <b>' + fa(D.reviews.length) + '</b></li>' +
      '<li>مهرهای طلایی چالش روزانه: <b>' + fa(D.stamps) + '</b> — روزهای پیاپی: <b>' + fa(D.streak.now) + '</b> (رکورد ' + fa(D.streak.best) + ')</li></ul>' +
      '<p style="margin-top:10px"><a class="rp-tag" style="font-size:.85rem;padding:4px 12px;text-decoration:none" href="morur.html">🧠 رفتن به مرور هوشمند ←</a></p></section>';
    h += '<section class="rp-sec"><h2>🎯 پرسش‌هایی که تمرین بیشتری می‌خواهند</h2>' + (hard.length
      ? '<div class="rp-hard">' + hard.map(function (x) { var g = F.game(x.g), L = hardLine(x); return '<div>' + (g ? g.icon + ' ' : '') + esc(L.q.length > 110 ? L.q.slice(0, 108) + '…' : L.q) + '<br>' + (isWrite(x) ? 'تمرین: ' : 'پاسخ درست: ') + '<b>' + esc(L.a) + '</b>' + ((x.miss || 1) > 1 ? ' — ' + fa(x.miss) + ' بار اشتباه' : '') + '</div>'; }).join('') + '</div>'
      : '<div class="rp-empty">فعلاً پرسش دشواری ثبت نشده است. 🌱</div>') + '</section></div>';

    var played = {}; Object.keys(D.per).forEach(function (g) { played[g] = 1; var gg = F.game(g); if (gg) played['cat:' + gg.cat] = 1; });
    var any = Object.keys(played).length > 0;
    var tips = TIPS.filter(function (t) { return t.always || !any || (t.ids && t.ids.some(function (i) { return played[i]; })) || (t.cat && played['cat:' + t.cat]); });
    h += '<section class="rp-sec"><h2>💡 پیشنهاد برای خانه (همگام با کتاب‌های پنجم)</h2><div class="rp-tips">' + tips.map(function (t) { return '<div class="rp-tip"><b>' + t.icon + ' ' + esc(t.title) + '</b>' + esc(t.text) + '</div>'; }).join('') + '</div></section>';
    if (D.all.length >= 95) h += '<p class="rp-note">حکیمستان صد جلسهٔ آخر را روی دستگاه نگه می‌دارد؛ برای گزارش کامل سال، از پنل آموزگار کمک بگیرید.</p>';

    $('rpBody').innerHTML = h;
    face($('rpMini'), D.ss.length ? 'happy' : 'wise');
    render.lastText = plainText(D, hard);
  }
  function kpi(ic, val, label) { return '<div class="rp-kpi"><span class="ic" aria-hidden="true">' + ic + '</span><b>' + val + '</b><small>' + label + '</small></div>'; }

  function plainText(D, hard) {
    var name = studentName() || 'دانش‌آموز';
    var t = ['گزارش خانوادهٔ حکیمستان — ' + name, 'تاریخ: ' + pDate(D.today, { day: 'numeric', month: 'long', year: 'numeric' }) + ' — بازه: ' + (range ? range + ' روز اخیر' : 'از ابتدا'), '',
      'روز فعال: ' + Object.keys(D.days).length + ' — مرحلهٔ تمام‌شده: ' + D.doneN + ' — دقیقه یادگیری: ' + Math.round(D.totalSec / 60) + ' — بازی تجربه‌شده: ' + D.touched.length + ' از ' + F.GAMES.length, ''];
    t = t.concat(hakimText(D));
    if (hard.length) { t.push('', 'پرسش‌هایی برای تمرین بیشتر:'); hard.forEach(function (x) { var L = hardLine(x); t.push('• ' + L.q + ' ← ' + L.a); }); }
    return fa(t.join('\n'));
  }

  document.querySelector('.rp-range').addEventListener('click', function (e) {
    var b = e.target.closest('[data-range]'); if (!b) return;
    range = Number(b.getAttribute('data-range'));
    Array.prototype.forEach.call(document.querySelectorAll('[data-range]'), function (x) { x.setAttribute('aria-pressed', String(x === b)); });
    render();
  });
  $('rpPrint').addEventListener('click', function () { window.print(); });
  $('rpCopy').addEventListener('click', function () {
    var txt = render.lastText || '', btn = $('rpCopy');
    var done = function () { btn.textContent = '✅ رونوشت شد'; setTimeout(function () { btn.textContent = '📋 رونوشت متن گزارش'; }, 2200); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done, fallback); else fallback();
    function fallback() { var ta = document.createElement('textarea'); ta.value = txt; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); done(); } catch (e) { /* */ } ta.remove(); }
  });
  face($('rpFace'), 'wise');
  render();
  window.addEventListener('storage', function () { render(); });
  window.GozareshApp = { render: render, setRange: function (r) { range = r; render(); } };
})();
