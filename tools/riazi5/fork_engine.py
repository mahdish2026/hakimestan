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
("'مثل یک دانشمند فکر کن: بپرس، پیش‌بینی کن، آزمایش کن و نتیجه بگیر. آفرین!' : 'هر بار که دوباره امتحان کنی، دانشمندتر می‌شوی!'","'نسبت‌های مساوی را خوب یاد گرفتی: صورت و مخرج، هر دو، با یک عدد. آفرین!' : 'هر بار که دوباره امتحان کنی، ریاضی‌دان‌تر می‌شوی!'"),
("seal: { label: 'مدرسهٔ علوم', sub: full ? 'مهر دانشمند کوچک' : 'مهر پیشرفت' },","seal: { label: 'ریاضی پنجم', sub: full ? 'مهر ریاضی‌دان کوچک' : 'مهر پیشرفت' },"),
("'HK-OL' + FA(D.nn)","'HK-RZ' + FA(D.nn)"),
("var li = K.el('li', v.tone ? 'tone-' + v.tone : '', ul, esc(v.pt));","var li = K.el('li', v.tone ? 'tone-' + v.tone : '', ul, MX(v.pt));"),
("if (v.cap) K.el('div', 'ly-cap', L, esc(v.cap));","if (v.cap) K.el('div', 'ly-cap', L, MX(v.cap));"),
("d.querySelector('.q span').textContent = qa[0]; d.querySelector('.a').textContent = qa[1];","d.querySelector('.q span').innerHTML = MX(qa[0]); d.querySelector('.a').innerHTML = MX(qa[1]);"),
("<div class=\"ol-q\" id=\"olQText\" tabindex=\"-1\">' + esc(q[0]) + '</div>","<div class=\"ol-q\" id=\"olQText\" tabindex=\"-1\">' + MX(q[0]) + '</div>"),
("var b = el('button', 'ol-opt', bx); b.type = 'button'; b.textContent = o[0];","var b = el('button', 'ol-opt', bx); b.type = 'button'; b.innerHTML = MX(o[0]);"),
("questionText: q[0], studentAnswer: picked.join(' ← '), correctAnswer: q[1][0]","questionText: MXT(q[0]), studentAnswer: MXT(picked.join(' ← ')), correctAnswer: MXT(q[1][0])"),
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
open('games/riazi5/engine.js','w').write(s)
print('ok')
