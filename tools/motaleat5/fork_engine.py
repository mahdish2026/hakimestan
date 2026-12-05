#!/usr/bin/env python3
"""games/motaleat5/engine.js و engine.css را از موتور ریاضی پنجم (games/riazi5) می‌سازد — فقط متن‌های درس عوض می‌شود."""
import os, shutil
R = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
s = open(os.path.join(R, 'games/riazi5/engine.js'), encoding='utf-8').read()
REP = [
 ("   ریاضی پنجم حکیمستان — موتور فیلم و برنامهٔ تمرین‌ها (برگرفته از موتور مدرسهٔ علوم: games/oloom5/engine.js)",
  "   مطالعات اجتماعی پنجم حکیمستان — موتور فیلم و برنامهٔ درس (برگرفته از موتور ریاضی پنجم و مدرسهٔ علوم)"),
 ("var KEY = 'hakim.riazi5.v1';", "var KEY = 'hakim.motaleat5.v1';"),
 ("var BASE = 'riazi5/'", "var BASE = 'motaleat5/'"),
 ("GAME_ID = cfg.gameId || ('riazi5-p' + D.nn);", "GAME_ID = cfg.gameId || ('motaleat5-d' + D.nn);"),
 ("'hakim.riazi5.sfx'", "'hakim.motaleat5.sfx'"),
 ("'بی‌اشتباه! آفرین ریاضی‌دان کوچک.'", "'بی‌اشتباه! آفرین شهروند آگاه کوچک.'"),
 ("'همه را درست جواب دادی! تو یک ریاضی‌دان کوچک هستی.'", "'همه را درست جواب دادی! تو یک شهروند آگاه هستی.'"),
 ("world: 'ریاضی پنجم', program: 'ریاضی پنجم — حکیمستان',", "world: 'مطالعات اجتماعی پنجم', program: 'مطالعات اجتماعی پنجم — حکیمستان',"),
 ("'نسبت‌های مساوی را خوب یاد گرفتی: صورت و مخرج، هر دو، با یک عدد. آفرین!' : 'هر بار که دوباره امتحان کنی، ریاضی‌دان‌تر می‌شوی!'",
  "'خوب یاد گرفتی کشور ما چگونه اداره می‌شود: رهبری، سه قوّه و مردم. آفرین!' : 'هر بار که دوباره امتحان کنی، آگاه‌تر می‌شوی!'"),
 ("seal: { label: 'ریاضی پنجم', sub: full ? 'مهر ریاضی‌دان کوچک' : 'مهر پیشرفت' },", "seal: { label: 'مطالعات اجتماعی', sub: full ? 'مهر شهروند آگاه' : 'مهر پیشرفت' },"),
 ("'HK-RZ' + FA(D.nn)", "'HK-MT' + FA(D.nn)"),
]
for a, b in REP:
    assert s.count(a) >= 1, a[:60]; s = s.replace(a, b)
s = s.replace("D.course || 'ریاضی پنجم'", "D.course || 'مطالعات اجتماعی پنجم'")
assert 'riazi' not in s and 'ریاضی‌دان' not in s, [l for l in s.split('\n') if 'riazi' in l or 'ریاضی‌دان' in l]
os.makedirs(os.path.join(R, 'games/motaleat5'), exist_ok=True)
open(os.path.join(R, 'games/motaleat5/engine.js'), 'w', encoding='utf-8').write(s)
shutil.copyfile(os.path.join(R, 'games/riazi5/engine.css'), os.path.join(R, 'games/motaleat5/engine.css'))
print('ok', len(s))
