#!/usr/bin/env python3
"""Check stored all-scene audio diagnostics are tied to current media bytes."""
import hashlib
import importlib.util
import json
import math
from array import array
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location('audio_signal', ROOT / 'tools/math-film/audit-film-audio-signal.py')
audio_signal = importlib.util.module_from_spec(spec)
spec.loader.exec_module(audio_signal)

# A quiet 20 ms frame is detected, while a separate beat interval is not joined
# across the transition into speech.
assert audio_signal.low_level_runs(array('f', [0.0] * 480 + [0.1] * 480)) == [(0.0, 0.02)]
assert audio_signal.silence_overlaps([(0, 0.5), (5, 8)], [1, 8], [5, 12]) == []
assert audio_signal.silence_overlaps([(2, 4.5)], [1], [5]) == [
    {'beat': 0, 'silenceStartSeconds': 2, 'silenceEndSeconds': 4.5, 'speechOverlapSeconds': 2.5}
]

report = json.loads((ROOT / 'tools/math-film/review/chapter2-4-audio-signal.json').read_text(encoding='utf8'))
assert 'not confirm spoken words' in report['warning']
assert 'true peak' in report['method']
assert report['thresholds']['nearFullScaleSampleThreshold'] == 0.999
assert report['thresholds']['truePeakReviewThresholdDbfs'] == 0.0
assert 'clippedSampleThreshold' not in report['thresholds']
assert report['summary'] == {
    'filmCount': 2,
    'sceneCount': 36,
    'decodeErrors': 0,
    'durationMismatches': 0,
    'speechSilenceFlags': 0,
    'scenesWithSamplesAtOrAbove0_999': 1,
    'scenesWithTruePeakAtOrAbove0dBfs': 1,
    'durationToleranceSeconds': 0.2,
    'speechSilenceThresholdSeconds': 2.0,
}

report_films = ('taqaron', 'makhlut66-preview')
expected = set()
for film in report_films:
    data = audio_signal.load_data(film)
    expected.update((film, scene['id']) for scene in data['scenes'])
actual = {(row['film'], row['scene']) for row in report['scenes']}
assert actual == expected and len(actual) == 36
for row in report['scenes']:
    path = ROOT / row['audioPath']
    assert path.stat().st_size == row['audioBytes']
    assert hashlib.sha256(path.read_bytes()).hexdigest() == row['audioSha256'], f"stale signal audit: {row['film']}/{row['scene']}"
    assert row['decodedPcm']['sampleRateHz'] == 24000
    assert row['decodedPcm']['channels'] == 1
    assert abs(row['durationDeltaSeconds']) <= 0.2
    assert row['lowLevelSilence']['speechOverlapFlagsAtOrAboveThreshold'] == []
    assert math.isfinite(row['samplePeakDbfs']) and math.isfinite(row['truePeakDbfs'])
    assert math.isfinite(row['wholeFileRmsDbfs'])

assert len(report['signalReviewCues']) == 1
cue = report['signalReviewCues'][0]
assert (cue['film'], cue['scene']) == ('taqaron', 's17')
assert cue['samplesAtOrAbove0_999'] == 1
assert cue['samplePeakDbfs'] > 0 and cue['truePeakDbfs'] >= 0
assert 'do not prove clipping' in cue['purpose']

report95 = json.loads((ROOT / 'tools/math-film/review/tarkib95-audio-signal.json').read_text(encoding='utf8'))
assert 'not confirm spoken words' in report95['warning']
assert report95['summary'] == {
    'filmCount': 1,
    'sceneCount': 11,
    'decodeErrors': 0,
    'durationMismatches': 0,
    'speechSilenceFlags': 0,
    'scenesWithSamplesAtOrAbove0_999': 0,
    'scenesWithTruePeakAtOrAbove0dBfs': 0,
    'durationToleranceSeconds': 0.2,
    'speechSilenceThresholdSeconds': 2.0,
}
expected95 = {("tarkib95", scene['id']) for scene in audio_signal.load_data('tarkib95')['scenes']}
actual95 = {(row['film'], row['scene']) for row in report95['scenes']}
assert actual95 == expected95 and len(actual95) == 11
for row in report95['scenes']:
    path = ROOT / row['audioPath']
    assert path.stat().st_size == row['audioBytes']
    assert hashlib.sha256(path.read_bytes()).hexdigest() == row['audioSha256'], f"stale Tarkib95 signal audit: {row['scene']}"
    assert row['decodedPcm']['sampleRateHz'] == 24000 and row['decodedPcm']['channels'] == 1
    assert abs(row['durationDeltaSeconds']) <= 0.2
    assert row['lowLevelSilence']['speechOverlapFlagsAtOrAboveThreshold'] == []
    assert math.isfinite(row['samplePeakDbfs']) and math.isfinite(row['truePeakDbfs'])
    assert row['truePeakDbfs'] < 0.0, f"Tarkib95 true-peak headroom: {row['scene']}"
assert report95['signalReviewCues'] == []
source95 = json.loads((ROOT / 'tools/math-film/tarkib95.json').read_text(encoding='utf8'))
assert next(scene for scene in source95['scenes'] if scene['id'] == 's07')['audioBitrateKbps'] == 48
assert 'audioBitrateKbps' not in next(scene for scene in audio_signal.load_data('tarkib95')['scenes'] if scene['id'] == 's07')
print('PASS: 47 scene-audio signal rows are hash-pinned; durations and in-speech silence pass; Tarkib95 has no full-scale sample or non-negative true-peak cue (this is not human listening/AV sign-off)')
