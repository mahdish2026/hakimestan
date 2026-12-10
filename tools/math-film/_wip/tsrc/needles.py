import json, re, sys
d = json.load(open('../../tafriq.json'))
sent = {}
for sc in d['scenes']:
    ss = [b['s'] for b in sc['beats'] if 's' in b]
    if sc.get('an'): sent[sc['an']] = ss
src = open('../../../../games/math-film/tafriq/anim.js').read()
ex = src.index('var EX = {')
body, exs = src[:ex], src[ex:]
bad = 0
def chk(name, i, n, where):
    global bad
    ss = sent.get(name)
    if ss is None: return
    if i >= len(ss): print('BAD idx', name, i, n, where); bad += 1; return
    if n and n not in ss[i]: print('BAD', name, i, repr(n), where); bad += 1
blocks = re.split(r'\n  A\.(\w+) = function', body)
for k in range(1, len(blocks), 2):
    name, b = blocks[k], blocks[k + 1]
    for m in re.finditer(r"\b(?:p|W|P)\((\d+),\s*'([^']*)'", b): chk(name, int(m.group(1)), m.group(2), 'p')
    for m in re.finditer(r"\b(?:sp\(|spanT\(cx,\s*t,\s*x,\s*)(\d+),\s*'([^']*)'(?:,\s*'([^']*)')?", b):
        chk(name, int(m.group(1)), m.group(2), 'sp'); m.group(3) and chk(name, int(m.group(1)), m.group(3), 'sp2')
    for m in re.finditer(r"\[\s*\w+,\s*(\d+),\s*'([^']*)'(?:,\s*(\d+),\s*'([^']*)')?\]", b):
        if re.search('[\u0600-\u06ff]', m.group(2)):
            chk(name, int(m.group(1)), m.group(2), 'arr'); m.group(3) and chk(name, int(m.group(3)), m.group(4), 'arr2')
for m in re.finditer(r"(\w+): \{ st: \[(.*?)\] \}", exs):
    for q in re.finditer(r"\['[^']*', (\d+), '([^']*)'\]", m.group(2)): chk(m.group(1), int(q.group(1)), q.group(2), 'EX')
print('needles BAD', bad)
