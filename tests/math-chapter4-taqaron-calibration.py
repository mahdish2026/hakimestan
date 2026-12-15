#!/usr/bin/env python3
"""Unit checks for conservative taqaron ASR timing calibration."""
import importlib.util
import json
from pathlib import Path
import tempfile

ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location('taqaron_calibration', ROOT / 'tools/math-film/calibrate-taqaron-motion.py')
calibration = importlib.util.module_from_spec(spec)
spec.loader.exec_module(calibration)

assert calibration.classify(0, 10, 0.5, 5, [[5, 5.1, 5.3]]) == ('matched', -0.1, False, [5.1, 5.3])
assert calibration.classify(0, 10, 0.5, 5, [[5, 8, 8.2]]) == ('matched', -3.0, True, [8, 8.2])
assert calibration.classify(0, 10, 0.5, 5, [[2, 4, 4.2], [8, 6, 6.2]]) == ('bounded', [4, 6], False, [4, 6])
assert calibration.classify(0, 10, 0.9, 5, [[2, 4, 4.2], [8, 6, 6.2]]) == ('bounded', [4, 6], True, [4, 6])
assert calibration.classify(0, 10, 0.5, 5, [[2, 4, 4.2]]) == ('unresolved', None, False, None)

with tempfile.TemporaryDirectory() as directory:
    base = Path(directory)
    calibration.ROOT = base
    audio = base / 'games/math-film/taqaron/a/s01.mp3'
    audio.parent.mkdir(parents=True)
    audio.write_bytes(b'fixture audio; not a playable asset')
    data = {
        'scenes': [{
            'id': 's01',
            'beats': [{'s': 'alpha beta gamma'}],
            'motionTimes': {'0': {'gamma': 0.9}},
        }],
        'timeline': [{'id': 's01', 'cues': [0], 'ends': [10]}],
    }
    report = {'scenes': [{
        'film': 'taqaron', 'scene': 's01', 'ratio': 0.9,
        'beat_times': [{'anchors': [[0, 2, 2.2], [6, 7, 7.2]]}],
    }]}
    needles = [
        {'film': 'taqaron', 'scene': 's01', 'beat': 0, 'needle': 'alpha'},
        {'film': 'taqaron', 'scene': 's01', 'beat': 0, 'needle': 'beta'},
        {'film': 'taqaron', 'scene': 's01', 'beat': 0, 'needle': 'alpha'},  # runtime duplicates collapse
        {'film': 'other-film', 'scene': 's01', 'beat': 0, 'needle': 'ignored'},
    ]
    output = base / 'calibration.json'
    result = calibration.calibrate(data, report, needles, output)
    assert result['summary']['rawRuntimeCalls'] == 4
    assert result['summary']['uniqueRuntimePhrases'] == 2
    assert result['summary']['addedAnchorsThisRun'] == 2
    assert result['summary']['totalCalibrationAnchors'] == 2
    assert result['summary']['retainedPreExistingSceneAnchors'] == 1
    assert result['summary']['auditWithCalibration']['flags'] == 0
    assert result['motionTimes']['s01']['0'] == {'alpha': 0.2, 'beta': 0.7}
    assert 'not human listening' in result['warning'].lower()

    # Re-running with unchanged audio is idempotent and never overwrites the
    # handwritten anchor that lives in the source scene rather than this file.
    again = calibration.calibrate(data, report, needles, output)
    assert again['summary']['addedAnchorsThisRun'] == 0
    assert again['summary']['totalCalibrationAnchors'] == 2
    assert again['summary']['retainedPreExistingSceneAnchors'] == 1

    audio.write_bytes(b'a changed audio file')
    try:
        calibration.calibrate(data, report, needles, output)
    except ValueError as error:
        assert 'Audio changed' in str(error)
    else:
        raise AssertionError('stale calibration must refuse to run after source audio changes')

print('PASS: taqaron calibration accepts only exact in-beat anchors, preserves prior values, is idempotent, and rejects stale audio')
