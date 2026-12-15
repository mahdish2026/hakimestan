#!/usr/bin/env python3
"""Ensure only long silence within a narrated interval is flagged."""
import importlib.util
from pathlib import Path
root = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location('silence', root / 'tools/math-film/audit-scene-audio.py')
module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)
cues, ends = [1, 8], [5, 12]
assert module.internal_overlaps([(5, 8)], cues, ends) == []  # between beats
assert module.internal_overlaps([(2, 3.9)], cues, ends) == []  # short hesitation
assert module.internal_overlaps([(3, 5.5)], cues, ends) == [{'beat': 0, 'start': 3, 'end': 5.5, 'overlap': 2}]
assert module.internal_overlaps([(10, 12)], cues, ends) == [{'beat': 1, 'start': 10, 'end': 12, 'overlap': 2}]
print('PASS: internal silence detection excludes pauses between beats')
