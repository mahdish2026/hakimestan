#!/usr/bin/env python3
"""Flag meaning-changing negation uncertainty without claiming ASR is correct."""
import importlib.util
from pathlib import Path
root = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location('negation', root / 'tools/math-film/audit-asr-negation.py')
module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)
for expected, recognized in [('نمی', 'می'), ('ندارد', 'دارد'), ('است', 'نیست'), ('نه', '')]:
    assert module.suspicious({'expected': expected, 'recognized': recognized})
assert not module.suspicious({'expected': 'می شود', 'recognized': 'میشود'})
row = {'film': 'f', 'scene': 's', 'seconds': 12.1, 'expected': 'نه', 'recognized': ''}
confirmation = dict(row, audio_sha256='old')
assert module.was_confirmed(row, confirmation, 'old')
assert not module.was_confirmed(row, confirmation, 'new')  # changed audio needs re-review
assert not module.was_confirmed(dict(row, seconds=20), confirmation, 'old')
assert not module.was_confirmed(dict(row, expected='نیست'), confirmation, 'old')
print('PASS: negation flags and audio-specific listening confirmations')
