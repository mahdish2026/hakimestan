#!/usr/bin/env python3
"""A partial machine report must not erase or replace prior timing anchors."""
import importlib.util
import json
import sys
import tempfile
from pathlib import Path

root = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location('asr_timing', root / 'tools/math-film/apply-asr-timing.py')
mod = importlib.util.module_from_spec(spec)
spec.loader.exec_module(mod)
with tempfile.TemporaryDirectory() as directory:
    base = Path(directory)
    mod.ROOT = base
    for film, name in mod.DRAFTS.items():
        target = base / 'games/math-film' / film
        target.mkdir(parents=True)
        draft = base / 'tools/math-film/drafts' / (name + '.json')
        draft.parent.mkdir(parents=True, exist_ok=True)
        data = {'scenes': [{'id': 's01', 'beats': [{'s': 'alpha beta gamma'}],
                            'motionTimes': {'0': {'alpha': 0.77, 'unrelated': 0.43}}}],
                'timeline': [{'id': 's01', 'cues': [0], 'ends': [10]}]}
        (target / 'data.js').write_text('MATHFILM.data(' + json.dumps(data) + ');\n', encoding='utf8')
        draft.write_text(json.dumps({'scenes': []}), encoding='utf8')
    report = {'scenes': [{'film': 'morakab', 'scene': 's01', 'ratio': 0.99,
                          'beat_times': [{'anchors': [[0, 1, 1.2], [6, 4, 4.2]]}]}]}
    needles = [{'film': 'morakab', 'scene': 's01', 'beat': 0, 'needle': x} for x in ['alpha', 'beta']]
    (base / 'report.json').write_text(json.dumps(report), encoding='utf8')
    (base / 'needles.json').write_text(json.dumps(needles), encoding='utf8')
    sys.argv = ['apply-asr-timing.py', '--report', str(base / 'report.json'), '--needles', str(base / 'needles.json')]
    mod.main()
    out = (base / 'games/math-film/morakab/data.js').read_text(encoding='utf8')
    result = json.loads(out.split('MATHFILM.data(', 1)[1].rsplit(');', 1)[0])['scenes'][0]['motionTimes']['0']
    assert result == {'alpha': 0.77, 'unrelated': 0.43, 'beta': 0.4}, result
    draft = json.loads((base / 'tools/math-film/drafts/morakab-25-26.json').read_text(encoding='utf8'))
    assert draft['scenes'][0]['motionTimes']['0'] == result
print('PASS: partial ASR timing preserves existing anchors')
