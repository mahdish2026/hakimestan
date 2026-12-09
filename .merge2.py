import re

NL = chr(10)
BS = chr(92)

def resolve(path, fn):
    s = open(path, encoding='utf-8').read()
    pat = re.compile(r'<<<<<<< HEAD' + NL + r'(.*?)' + NL + r'=======' + NL + r'(.*?)' + NL + r'>>>>>>> origin/main', re.S)
    counter = [0]
    def repl(m):
        counter[0] += 1
        return fn(counter[0], m.group(1), m.group(2))
    s2 = pat.sub(repl, s)
    open(path, 'w', encoding='utf-8').write(s2)
    print(path + ': resolved ' + str(counter[0]) + ' conflict(s)')

# ---------------- panels/teacher.html ----------------
def tc(n, o, t):
    if n == 1:  # گزینهٔ فیلتر نتایج
        assert '<option value="farsi-film-d01">' not in t
        ours_opt = '<option value="farsi-film-d01">فیلم حل تمرین فارسی: تماشاخانه</option>'
        m = re.search(r'<option value="farsi-film-d01">[^<]*</option>', o)
        assert m, 'our option missing'
        ours_opt = m.group(0)
        # گزینهٔ فیلم فارسی را پس از آخرین گزینهٔ فیلم مطالعات می‌گذاریم
        opts = re.findall(r'<option value="(?:motaleat-film|farsi-film)[^"]*">[^<]*</option>', t)
        assert opts, 'no motaleat/farsi options in theirs'
        anchor = opts[-1]
        return t.replace(anchor, anchor + ours_opt, 1)
    if n == 2:  # GAME_NAMES
        m = re.search(r"'farsi-film-d01':'[^']*'", o)
        assert m, 'our GAME_NAMES entry missing'
        ours_entry = m.group(0)
        assert "'farsi-film-d01'" not in t
        m2 = re.search(r"'motaleat-film-goruh':'[^']*'", t)
        assert m2, 'theirs has no goruh entry'
        return t.replace(m2.group(0), m2.group(0) + ',' + ours_entry, 1)
    raise SystemExit('unexpected conflict ' + str(n))

resolve('panels/teacher.html', tc)

# ---------------- sw.js ----------------
def sw(n, o, t):
    anchor = "|| /^games" + BS + "/audio" + BS + "/suno" + BS + "/"
    assert anchor in t, 'sw anchor missing'
    mine = "|| /^games" + BS + "/farsi-film" + BS + "/d" + BS + "d{2}" + BS + "/a" + BS + "/s" + BS + "d{2}" + BS + ".mp3$/.test(rel) "
    if mine in t:
        return t
    return t.replace(anchor, mine + anchor, 1)

resolve('sw.js', sw)

# ---------------- tests ----------------
FILMS = ('math-film-darsad,math-film-morur3,math-film-taqaron,math-film-markazi,math-film-zavieh,math-film-chandzeli,'
         'math-film-morur4,math-film-ashari,math-film-jamashari,math-film-tafriq,math-film-zarbashari,'
         'farsi-film-d01,motaleat-film-ertebat,motaleat-film-ehsasat,motaleat-film-hamdeli,motaleat-film-goruh')

def p5(n, o, t):
    return ("assert.equal(masirGames.length, 61, 'passport must stamp all 30 student games, 12 Science School lessons, "
            "the 11 math solution films, the 4 social-studies films, the 3 math programs and the Persian solution film');")

resolve('tests/phase5-curriculum-expansion.cjs', p5)

def p7(n, o, t):
    if n == 1:
        return ("  assert.equal(F.GAMES.length, 61, '30 games + 12 Science School lessons + 11 math solution films + "
                "4 social-studies films + 3 math practice programs + the Persian solution film');")
    if n == 2:
        return ("  assert.equal(F.GAMES.filter((g) => g.film).map((g) => g.id).join(), '" + FILMS + "', "
                "'math, Persian and social-studies solution films are in the catalogue');")
    if n == 3:
        return ("  assert.equal(d.querySelectorAll('.pps').length, 61, 'one stamp slot per game, Science School lesson, "
                "solution film, math program and Persian film');")
    raise SystemExit('unexpected conflict ' + str(n))

resolve('tests/phase7-family-review.cjs', p7)
print('OK')
