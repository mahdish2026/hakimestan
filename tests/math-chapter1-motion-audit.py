#!/usr/bin/env python3
"""Test cue-audit classifications without assuming ASR is ground truth."""
import importlib.util
from pathlib import Path

root = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location('audit', root / 'tools/math-film/audit-motion-alignment.py')
audit = importlib.util.module_from_spec(spec)
spec.loader.exec_module(audit)
assert audit.assess(0, 10, .5, 10, [[10, 5.1, 5.4]]) == ('matched', -.1, False)
assert audit.assess(0, 10, .5, 10, [[10, 8, 8.2]]) == ('matched', -3, True)
assert audit.assess(0, 10, .5, 10, [[5, 4, 4.3], [15, 6, 6.2]]) == ('bounded', (4, 6), False)
assert audit.assess(0, 10, .9, 10, [[5, 4, 4.3], [15, 6, 6.2]]) == ('bounded', (4, 6), True)
assert audit.assess(0, 10, .5, 10, [[5, 4, 4.3]]) == ('unresolved', None, False)
print('PASS: approximate cue audit distinguishes exact, bounded, flagged and unresolved cases')
