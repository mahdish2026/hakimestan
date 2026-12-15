s=open('games/oloom5/engine.js').read()
R=[
("   مدرسهٔ علوم پنجم — موتور مشترک درس‌ها","   ریاضی پنجم حکیمستان — موتور فیلم و برنامهٔ تمرین‌ها (برگرفته از موتور مدرسهٔ علوم: games/oloom5/engine.js)\n   نشانه‌گذاری ریاضی در متن‌ها: $…$ ← عبارت چپ‌به‌راست، {a/b} ← کسر"),
("var KEY = 'hakim.oloom5.v1';","var KEY = 'hakim.riazi5.v1';"),
("var BASE = 'oloom5/'","var BASE = 'riazi5/'"),
("GAME_ID = cfg.gameId || ('oloom5-d' + D.nn);","GAME_ID = cfg.gameId || ('riazi5-p' + D.nn); if (cfg.base) BASE = cfg.base;"),
("'hakim.oloom5.sfx'","'hakim.riazi5.sfx'"),
("<span class=\"hb\">علوم پنجم · درس ' + FA(D.n) + ' · ' + esc(D.title) + '</span>","<span class=\"hb\">' + esc(D.course || 'ریاضی پنجم') + ' · ' + esc(D.lesson || D.title) + ' · ' + esc(D.short || '') + '</span>"),
("\">علوم تجربی پنجم</div><div class=\"l\" style=\"border-color:' + sty.c2 + '\">' + esc(I.icon ? I.icon + ' ' : '') + 'درس ' + FA(D.n) + ': ' + esc(D.title) + '","\">' + esc(D.course || 'ریاضی پنجم') + (D.chapter ? ' · ' + esc(D.chapter) : '') + '</div><div class=\"l\" style=\"border-color:' + sty.c2 + '\">' + esc(I.icon ? I.icon + ' ' : '') + esc(D.lesson ? 'درس «' + D.lesson + '» — ' + (D.short || '') : D.title) + '"),
("'بی‌اشتباه! آفرین دانشمند کوچک.'","'بی‌اشتباه! آفرین ریاضی‌دان کوچک.'"),
("'همه را درست جواب دادی! تو یک دانشمند کوچک هستی.'","'همه را درست جواب دادی! تو یک ریاضی‌دان کوچک هستی.'"),
("world: 'مدرسهٔ علوم', program: 'مدرسهٔ علوم پنجم — حکیمستان',","world: 'ریاضی پنجم', program: 'ریاضی پنجم — حکیمستان',"),
("subtitle: 'علوم پنجم · درس ' + FA(D.n) + ': ' + D.title,","subtitle: (D.course || 'ریاضی پنجم') + ' · ' + (D.lesson || D.title) + ' · ' + (D.short || ''),"),
("course: 'برنامهٔ تعاملی «درس ' + FA(D.n) + ': ' + D.title + '» — علوم تجربی پنجم، صفحه‌های ' + D.pages + ' کتاب',","course: 'برنامهٔ تعاملی «' + (D.lesson || D.title) + '» — ' + (D.course || 'ریاضی پنجم') + '، ' + (D.chapter || '') + '، صفحه‌های ' + D.pages + ' کتاب',"),
("'مثل یک دانشمند فکر کن: بپرس، پیش‌بینی کن، آزمایش کن و نتیجه بگیر. آفرین!' : 'هر بار که دوباره امتحان کنی، دانشمندتر می‌شوی!'","(D.certQuote || 'این بخش از ریاضی را خوب یاد گرفتی. آفرین!') : 'هر بار که دوباره امتحان کنی، ریاضی‌دان‌تر می‌شوی!'"),
("seal: { label: 'مدرسهٔ علوم', sub: full ? 'مهر دانشمند کوچک' : 'مهر پیشرفت' },","seal: { label: 'ریاضی پنجم', sub: full ? 'مهر ریاضی‌دان کوچک' : 'مهر پیشرفت' },"),
("'HK-OL' + FA(D.nn)","'HK-RZ' + FA(D.nn)"),
("var li = K.el('li', v.tone ? 'tone-' + v.tone : '', ul, esc(v.pt));","var li = K.el('li', v.tone ? 'tone-' + v.tone : '', ul, MX(v.pt));"),
("if (v.cap) K.el('div', 'ly-cap', L, esc(v.cap));","if (v.cap) K.el('div', 'ly-cap', L, MX(v.cap));"),
("d.querySelector('.q span').textContent = qa[0]; d.querySelector('.a').textContent = qa[1];","d.querySelector('.q span').innerHTML = MX(qa[0]); d.querySelector('.a').innerHTML = MX(qa[1]);"),
("<div class=\"ol-q\" id=\"olQText\" tabindex=\"-1\">' + esc(q[0]) + '</div>","<div class=\"ol-q\" id=\"olQText\" tabindex=\"-1\">' + MX(q[0]) + '</div>"),
("var b = el('button', 'ol-opt', bx); b.type = 'button'; b.textContent = o[0];","var b = el('button', 'ol-opt', bx); b.type = 'button'; b.innerHTML = MX(o[0]);"),
("questionText: q[0], studentAnswer: picked.join(' ← '), correctAnswer: correctText || o[0]","questionText: MXT(q[0]), studentAnswer: MXT(picked.join(' ← ')), correctAnswer: MXT(correctText || o[0])"),
]
for a,b in R:
    assert a in s, a[:70]
    s=s.replace(a,b)
anchor="  var $ = function (s, r) { return (r || document).querySelector(s); };"
mx=r"""  /* ریاضی: $…$ ← عبارت چپ‌به‌راست؛ {a/b} ← کسر روی هم */
  var MX = function (v) {
    return esc(v).replace(/\$([^$]+)\$/g, function (_, m) {
      return '<span class="mx" dir="ltr">' + m.replace(/[\u200e\u200f]/g, '').replace(/\{([^{}\/]+)\/([^{}]+)\}/g, function (_, a, b) { return '<span class="mf"><b>' + a + '</b><i>' + b + '</i></span>'; }) + '</span>';
    }).replace(/\n/g, '<br>');
  };
  var MXT = function (v) { return String(v == null ? '' : v).replace(/\$([^$]+)\$/g, function (_, m) { return m.replace(/[\u200e\u200f]/g, '').replace(/\{([^{}\/]+)\/([^{}]+)\}/g, '$1/$2'); }); };
"""
assert anchor in s; s=s.replace(anchor,mx+anchor,1)
s=s.replace("آزمون پایانی درس ' + FA(D.n) + ': ' + esc(D.title) + '</div>'","آزمون پایانی: ' + esc(D.title) + '</div>'")
for a,b in [('if (L.upd) { L.upd(Math.max(0, t - tin), Math.max(1, next - tin));', 'if (L.upd) { var se = tm && tm.ends && tm.ends[L.k] != null ? tm.ends[L.k] - tin + .3 : 0; L.upd(Math.max(0, t - tin), Math.max(1, se > 1 ? Math.min(se, next - tin) : next - tin));'), ('/تا/.test(pg)', '/تا| و /.test(pg)')]:
    assert a in s; s=s.replace(a,b)
for a,b in [('cache[url] = new Audio(url);', 'cache[url] = new Audio(AS(url));'), ("KIT.A = function (f) { return BASE + 'd' + D.nn + '/img/' + f; };", "KIT.A = function (f) { return AS(BASE + 'd' + D.nn + '/img/' + f); };"), ("img: function (f) { return BASE + 'd' + D.nn + '/img/' + f; },", "img: function (f) { return AS(BASE + 'd' + D.nn + '/img/' + f); },"), ("function A(f) { return BASE + 'd' + D.nn + '/img/' + f; }", "function A(f) { return AS(BASE + 'd' + D.nn + '/img/' + f); }"), ('  var MXT = function', '  /* نسخهٔ تک\u200cفایل (برای درایو): صدا و تصویر از HAKIM_ASSETS (data URI) */\n  var AS = function (u) { return (G.HAKIM_ASSETS && G.HAKIM_ASSETS[u]) || u; };\n  var MXT = function')]:
    assert a in s, a; s=s.replace(a,b)

# ── افزوده‌های ریاضی (۱۴۰۵/۰۹): نام آموزگار روی فیلم، جعبه‌های «کار در کلاس/تمرین»، ریاضی در صفحه‌های کتاب ──
X=[
("انتخاب کاربر در «hakim.oloom5.theme»", "انتخاب کاربر در «hakim.riazi5.theme»"),
("(tpGetQuestions، game_id = oloom5-dNN)", "(tpGetQuestions، game_id = riazi5-pNN)"),
("TKEY = 'hakim.oloom5.theme'", "TKEY = 'hakim.riazi5.theme'"),
("'hakim.oloom5.rate'", "'hakim.riazi5.rate'"),
("function tqKey() { return 'hakim.oloom5.tq.' + GAME_ID; }", "function tqKey() { return 'hakim.riazi5.tq.' + GAME_ID; }"),
("<span class=\"cv-n\">درس ' + FA(D.n) + ' علوم پنجم</span>", "<span class=\"cv-n\">' + esc(D.course || 'ریاضی پنجم') + (D.chapter ? ' · ' + esc(D.chapter) : '') + '</span>"),
("esc(D.short || '') + '</span>');", "esc(D.short || '') + '</span><span class=\"ht\"><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"8\" r=\"4\"/><path d=\"M4 21c1-5 4-7 8-7s7 2 8 7\"/></svg>آموزگار: <b>' + esc(IDINFO.teacher) + '</b></span>');"),
("<div class=\"hw\"><b>حکیم</b><span class=\"wv\">", "<div class=\"hw\"><b>حکیم</b><small class=\"tn\">آموزگار: ' + esc(IDINFO.teacher) + '</small><span class=\"wv\">"),
("var BOXK = { kav:", "var BOXK = { kdk: ['🧮', 'کار در کلاس'], tamrin: ['✏️', 'تمرین'], kav:"),
("if (b.t === 'p') return '<p class=\"bk-p\">' + esc(b.x) + '</p>';", "if (b.t === 'p') return '<p class=\"bk-p\">' + MX(b.x) + '</p>';"),
("if (b.t === 'q') return '<div class=\"bk-q\"><div class=\"bk-qq\">🤔 ' + esc(b.x) + '</div>", "if (b.t === 'q') return '<div class=\"bk-q\"><div class=\"bk-qq\">🤔 ' + MX(b.x) + '</div>"),
("return '<td>' + esc(c) + '</td>';", "return '<td>' + MX(c) + '</td>';"),
("return typeof x === 'string' ? '<p class=\"bk-p\">' + esc(x) + '</p>' : blockHtml(x, id, 'x' + (b.x.indexOf(x)));", "return typeof x === 'string' ? '<p class=\"bk-p\">' + MX(x) + '</p>' : blockHtml(x, id, 'x' + (b.x.indexOf(x)));"),
("return typeof x === 'string' ? '<p class=\"bk-p\">' + esc(x) + '</p>' : blockHtml(x, id, 'a' + j);", "return typeof x === 'string' ? '<p class=\"bk-p\">' + MX(x) + '</p>' : blockHtml(x, id, 'a' + j);"),
("'<p class=\"ol-p\">آهنگ درس ' + FA(D.n) + ' علوم پنجم —", "'<p class=\"ol-p\">آهنگ درس —"),
("<span>علوم پنجم</span><i aria-hidden=\"true\">›</i><span>درس ' + FA(D.n) + '</span>", "<span>ریاضی پنجم</span><i aria-hidden=\"true\">›</i><span>' + esc(D.lesson || D.title) + '</span>"),
("   پنل معلم: HakimCompanion.reportAnswer / reportStage (game_id = oloom5-dNN) — گواهی: HakimCert\n   پیشرفت: localStorage «hakim.oloom5.v1» ← صفحهٔ مدرسهٔ علوم (oloom.html) درصد هر درس را از همین‌جا می‌خواند.",
 "   پنل معلم: HakimCompanion.reportAnswer / reportStage (game_id = riazi5-pNN) — گواهی: HakimCert\n   پیشرفت: localStorage «hakim.riazi5.v1» ← مدرسهٔ ریاضی (math-learning.html) و گذرنامه از همین‌جا می‌خوانند.\n   این پرونده ساختهٔ tools/riazi5/fork_engine.py است؛ دستی ویرایش نکنید."),
("   هر درس:  oloom5/dNN/data.js   ← OLOOM.data({...})   (ساختهٔ tools/oloom5/build.py: متن، زمان‌بندی صدا، پاسخ‌ها، آزمون)\n            oloom5/dNN/lesson.js", "   هر درس:  riazi5/dNN/data.js   ← OLOOM.data({...})   (متن، زمان‌بندی صدا، پاسخ‌ها، آزمون)\n            riazi5/dNN/lesson.js"),
("hidden>' + esc(b.a) + '</div></div>';", "hidden>' + MX(b.a) + '</div></div>';"),
("(v.cap ? '<div class=\"ly-cap\">' + esc(v.cap) + '</div>' : '')", "(v.cap ? '<div class=\"ly-cap\">' + MX(v.cap) + '</div>' : '')"),
("return '<span>' + esc(w) + '</span>'; }).join(' ') + '</div>' + (v.sub ? '<div class=\"bs\">' + esc(v.sub)", "return '<span>' + MX(w) + '</span>'; }).join(' ') + '</div>' + (v.sub ? '<div class=\"bs\">' + MX(v.sub)"),
]
for a,b in X:
    assert s.count(a)>=1, a[:80]
    s=s.replace(a,b)
# Film-only mode for the three chapter-3 pages. Keep legacy progress and data,
# but do not initialize game/quiz/certificate UI or fetch teacher questions.
film_edits = [
    ("  var D = null, LS = null;", "  var D = null, LS = null, FILM_ONLY = false;"),
    ("    var gs = LS.games || [], gsum = 0;", "    if (FILM_ONLY) return Math.round(100 * seen / ns);\n    var gs = LS.games || [], gsum = 0;"),
    ("    cfg = cfg || {};\n    if (!D || !LS)", "    cfg = cfg || {}; FILM_ONLY = !!cfg.filmOnly;\n    if (!D || !LS)"),
    ("    if (BOOK) initBook(); else { initPlayer(); if (D.book) initBook(); }", "    if (BOOK) initBook(); else { initPlayer(); if (!FILM_ONLY && D.book) initBook(); }"),
    ("    initGames();\n    initSong();\n    initAnswers();\n    loadTeacherQs();\n    initQuiz();", "    if (!FILM_ONLY) { initGames(); initSong(); initAnswers(); loadTeacherQs(); initQuiz(); }"),
    ("    if (STEPS) { stHash(); G.addEventListener('hashchange', stHash); }", "    if (!FILM_ONLY && STEPS) { stHash(); G.addEventListener('hashchange', stHash); }"),
    ("name: kidName(), intro: BOOK ?", "name: kidName(), intro: FILM_ONLY ? 'سلام! فیلم را ببین و سر هر پرسش کمی فکر کن. بازی و آزمون در ایستگاه پایان فصل منتظر تو هستند.' : BOOK ?"),
    ("    var tabs = '<nav class=\"ol-tabs\"", "    if (FILM_ONLY) TABS = [{ id: 'lesson', label: '🎬 فیلم درس' }];\n    var tabs = '<nav class=\"ol-tabs\""),
    ("      '<div class=\"ol-banner\" style=\"margin:12px 0 0\"><span>📽 فیلم درس را قبلاً دیده‌ای؟ مستقیم برو سراغ <b>آزمون پایانی</b> و گواهی‌نامه‌ات را بگیر.</span><button type=\"button\" class=\"ol-btn yel\" data-go=\"quiz\">برو به آزمون ←</button></div>' +\n      labBanner() +", "      (FILM_ONLY ? '<div class=\"ol-banner\"><span>پس از مرور فصل، بازی و آزمون جامع را در ایستگاه پایان فصل انجام بده.</span><a class=\"ol-btn yel\" href=\"math-ch3-end.html\">ایستگاه پایان فصل ۳ ←</a></div>' : '<div class=\"ol-banner\" style=\"margin:12px 0 0\"><span>📽 فیلم درس را قبلاً دیده‌ای؟ مستقیم برو سراغ <b>آزمون پایانی</b> و گواهی‌نامه‌ات را بگیر.</span><button type=\"button\" class=\"ol-btn yel\" data-go=\"quiz\">برو به آزمون ←</button></div>' + labBanner()) +"),
    ("    var n = D.scenes.filter(function (s) { return rec.seen[s.id]; }).length;\n    if (n === NSC)", "    var n = D.scenes.filter(function (s) { return rec.seen[s.id]; }).length;\n    if (FILM_ONLY && n === NSC) { rec.filmDone = true; persist(); }\n    if (n === NSC)")
]
for a,b in film_edits:
    assert s.count(a) == 1, a[:100]
    s = s.replace(a,b,1)

s = s.replace('صدای بازی:', 'صدای بازخورد:')
open('games/riazi5/engine.js','w').write(s)

# ── engine.css: همان پوستهٔ مدرسهٔ علوم + افزوده‌های ریاضی ──
c=open('games/oloom5/engine.css').read()
c=c.replace('.stage .hdr .hb { margin-right: auto; font-size: 16px; opacity: .92; }', '.stage .hdr .hb { margin-right: auto; font-size: 16px; opacity: .92; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }')
c=c.rstrip('\n')+'\n'+open('tools/riazi5/math.css').read()
open('games/riazi5/engine.css','w').write(c)
print('ok')
