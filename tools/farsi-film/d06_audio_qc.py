#!/usr/bin/env python3
"""Offline D06 audio signal QC; never modifies source/media files.

The report is a technical diagnostic, not a listening approval.  It uses the
repository's bundled FFmpeg and numpy only; no network or external service is
used.  Run from the repository root with:
  PYTHONPATH=.cache/asr-deps:.cache/python-deps python3 tools/farsi-film/d06_audio_qc.py
"""
from __future__ import annotations

import hashlib
import html
import json
import math
import re
import subprocess
import sys
from pathlib import Path

import imageio_ffmpeg
import numpy as np

ROOT = Path(__file__).resolve().parents[2]
EXPORT = ROOT / ".drive-export/farsi-film/d06"
PRODUCTION = ROOT / "games/farsi-film/d06/a"
OUT_JSON = ROOT / ".cache/d06-review/audio-qc.json"
OUT_HTML = ROOT / "reports/d06-audio-qc.html"
FF = imageio_ffmpeg.get_ffmpeg_exe()
SR = 24000
FRAME = 480  # 20 ms
VOICE_THRESHOLD = 10 ** (-50 / 20)  # -50 dBFS, deliberately conservative
LEAD = 0.5
GAP = 0.45

# The production builder uses these raw sources and a 0.5 s lead plus 0.45 s
# gaps between separate takes.  s03's raw file is already the assembled file.
SCENE_SOURCES = {
    "s01": ["s01.mp3"],
    "s02": ["s02.mp3"],
    "s03": ["s03.mp3"],
    "s04": [f"s04-part-{i:02d}.mp3" for i in range(1, 5)],
    "s05": ["s05.mp3"],
    "s06": ["s06.mp3"],
    "s07": ["s07.mp3"],
    "s08": ["s08.mp3"],
    "s09": ["s09.mp3"],
    "s10": [f"s10-part-{i:02d}.mp3" for i in range(1, 6)],
    "s11": [f"s11-part-{i:02d}.mp3" for i in range(1, 3)],
    "s12": ["s12.mp3"],
}


def sha256(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for block in iter(lambda: f.read(1024 * 1024), b""):
            h.update(block)
    return h.hexdigest()


def dbfs(value: float) -> float | None:
    if value is None or value <= 0:
        return None
    return round(20 * math.log10(value), 3)


def decode(path: Path) -> dict:
    """Decode one audio file to mono float32 and retain useful source metadata."""
    cmd = [
        FF, "-hide_banner", "-nostdin", "-i", str(path), "-map", "0:a:0",
        "-f", "f32le", "-ac", "1", "-ar", str(SR), "-",
    ]
    try:
        proc = subprocess.run(cmd, capture_output=True, timeout=180)
    except subprocess.TimeoutExpired:
        return {"file": str(path.relative_to(ROOT)), "decode_ok": False,
                "hard_errors": ["decode timeout"], "review_flags": []}
    log = proc.stderr.decode("utf-8", "replace")
    duration_matches = re.findall(r"Duration:\s*(\d+):(\d+):(\d+(?:\.\d+)?)", log)
    source_duration = None
    if duration_matches:
        h, m, s = duration_matches[-1]
        source_duration = round(int(h) * 3600 + int(m) * 60 + float(s), 3)
    audio_line = next((line.strip() for line in log.splitlines() if "Audio:" in line), "")
    audio_match = re.search(r"Audio:\s*([^,\n]+),\s*(\d+)\s*Hz,\s*([^,\n]+)", audio_line)
    source_codec = audio_match.group(1).strip() if audio_match else None
    source_rate = int(audio_match.group(2)) if audio_match else None
    source_layout = audio_match.group(3).strip() if audio_match else None
    samples = np.frombuffer(proc.stdout, dtype="<f4")
    hard_errors = []
    if proc.returncode != 0:
        hard_errors.append("FFmpeg decode failed: " + log.strip().splitlines()[-1][:300] if log.strip() else "FFmpeg decode failed")
    if not len(samples):
        hard_errors.append("no decoded samples")
    if not np.isfinite(samples).all():
        hard_errors.append("non-finite decoded samples")
    return {
        "file": str(path.relative_to(ROOT)),
        "sha256": sha256(path),
        "bytes": path.stat().st_size,
        "decode_ok": proc.returncode == 0 and bool(len(samples)) and not hard_errors,
        "returncode": proc.returncode,
        "source_duration_seconds": source_duration,
        "source_codec": source_codec,
        "source_sample_rate": source_rate,
        "source_layout": source_layout,
        "decoded_sample_rate": SR,
        "decoded_channels": 1,
        "decoded_samples": int(len(samples)),
        "decoded_duration_seconds": round(len(samples) / SR, 6),
        "hard_errors": hard_errors,
        "review_flags": [],
        "_samples": samples,
        "_ffmpeg_log": log[-4000:],
    }


def envelope(samples: np.ndarray) -> tuple[np.ndarray, np.ndarray, np.ndarray]:
    """Return frame RMS, frame start times and frame end times."""
    if not len(samples):
        return np.array([]), np.array([]), np.array([])
    full = len(samples) // FRAME
    starts = np.arange(full, dtype=np.float64) * FRAME / SR
    ends = starts + FRAME / SR
    rms = np.sqrt(np.mean(samples[:full * FRAME].reshape(-1, FRAME) ** 2, axis=1)) if full else np.array([])
    if len(samples) % FRAME:
        remainder = samples[full * FRAME:]
        rms = np.concatenate([rms, [math.sqrt(float(np.mean(remainder ** 2)))]])
        starts = np.concatenate([starts, [full * FRAME / SR]])
        ends = np.concatenate([ends, [len(samples) / SR]])
    return rms, starts, ends


def run_stats(mask: np.ndarray) -> tuple[int, list[dict]]:
    """Return longest consecutive run and a compact event list for a boolean mask."""
    if not len(mask) or not mask.any():
        return 0, []
    padded = np.concatenate([[False], mask, [False]]).astype(np.int8)
    changes = np.diff(padded)
    starts = np.flatnonzero(changes == 1)
    ends = np.flatnonzero(changes == -1) - 1
    lengths = ends - starts + 1
    longest = int(lengths.max())
    # Keep the JSON bounded even for a pathological input; aggregate counts are
    # still retained by the caller.
    events = [
        {"index": int(i), "seconds": round(int(i) / SR, 6)}
        for i in starts[:20]
    ]
    return longest, events


def signal_metrics(item: dict) -> None:
    samples = item.pop("_samples", np.array([], dtype=np.float32))
    item.pop("_ffmpeg_log", None)
    if not len(samples):
        item.update({"peak": None, "peak_dbfs": None, "rms_dbfs": None,
                     "clipped_samples": 0, "over_full_scale_samples": 0,
                     "leading_silence_seconds": None, "trailing_silence_seconds": None,
                     "longest_internal_silence_seconds": None,
                     "internal_silences": [], "silent_frame_ratio": None})
        return
    peak = float(np.max(np.abs(samples)))
    rms_value = float(np.sqrt(np.mean(samples ** 2)))
    rms, starts, ends = envelope(samples)
    voiced = rms > VOICE_THRESHOLD
    voiced_indices = np.flatnonzero(voiced)
    silences = []
    if len(voiced_indices):
        first, last = int(voiced_indices[0]), int(voiced_indices[-1])
        i = first
        while i <= last:
            if voiced[i]:
                i += 1
                continue
            j = i
            while j + 1 <= last and not voiced[j + 1]:
                j += 1
            start = float(starts[i])
            end = float(ends[j])
            duration = max(0.0, end - start)
            if duration >= 0.25:
                silences.append({"start": round(start, 3), "end": round(end, 3),
                                 "duration": round(duration, 3)})
            i = j + 1
        leading = float(starts[first])
        trailing = max(0.0, float(len(samples) / SR - ends[last]))
        longest = max((x["duration"] for x in silences), default=0.0)
    else:
        leading = float(len(samples) / SR)
        trailing = 0.0
        longest = float(len(samples) / SR)
        item["hard_errors"].append("no speech-like frames above -50 dBFS")
    magnitude = np.abs(samples)
    near_mask = magnitude >= 0.999
    over_mask = magnitude > 1.0
    clipped = int(np.count_nonzero(near_mask))
    over = int(np.count_nonzero(over_mask))
    max_near_run, near_events = run_stats(near_mask)
    max_over_run, over_events = run_stats(over_mask)
    item.update({
        "peak": round(peak, 6),
        "peak_dbfs": dbfs(peak),
        "rms_dbfs": dbfs(rms_value),
        "clipped_samples": clipped,
        "over_full_scale_samples": over,
        "max_near_full_scale_run_samples": max_near_run,
        "max_over_full_scale_run_samples": max_over_run,
        "near_full_scale_events": near_events,
        "over_full_scale_events": over_events,
        "leading_silence_seconds": round(leading, 3),
        "trailing_silence_seconds": round(trailing, 3),
        "longest_internal_silence_seconds": round(longest, 3),
        "internal_silences": silences,
        "silent_frame_ratio": round(float(np.mean(~voiced)), 4) if len(voiced) else None,
    })
    if clipped:
        item["review_flags"].append(
            f"possible clipping/headroom issue: {clipped} samples at/above 0.999; "
            f"longest consecutive run={max_near_run}; review codec/headroom, not automatic rejection"
        )
    if over:
        item["review_flags"].append(
            f"isolated/full-scale codec overshoot candidate: {over} sample(s) above 1.0; "
            f"longest consecutive run={max_over_run}; retained for human/technical review"
        )
        # A long run is a hard signal error.  Short isolated overshoots remain
        # visible review flags rather than being silently hidden or declared PASS.
        if max_over_run >= 16:
            item["hard_errors"].append(
                f"sustained over-full-scale run: {max_over_run} consecutive samples"
            )
    long_silences = [x for x in silences if x["duration"] >= 1.0]
    if long_silences:
        item["review_flags"].append(f"{len(long_silences)} internal silence interval(s) >=1s; review, not automatic failure")


def read_timeline() -> dict:
    text = (ROOT / "games/farsi-film/d06/data.js").read_text(encoding="utf-8")
    payload = text.split("FARSIFILM.data(", 1)[1].rsplit(");", 1)[0]
    data = json.loads(payload)
    return {x["id"]: x for x in data.get("timeline", [])}


def compare_envelopes(raw: np.ndarray, production: np.ndarray, cue: float) -> dict:
    """Compare 20 ms RMS envelopes around the builder's expected cue.

    This detects wrong/truncated source assembly; it does not assess pronunciation.
    """
    a, _, _ = envelope(raw)
    b, _, _ = envelope(production)
    if len(a) < 2 or len(b) < 2:
        return {"correlation": None, "best_offset_seconds": None, "ok": False}
    center = int(round(cue * SR / FRAME))
    radius = int(round(0.15 * SR / FRAME))
    candidates = range(max(0, center - radius), min(len(b) - 2, center + radius) + 1)
    best = None
    for start in candidates:
        n = min(len(a), len(b) - start)
        if n < 2:
            continue
        x = a[:n].astype(np.float64)
        y = b[start:start + n].astype(np.float64)
        if np.max(x) <= 0 or np.max(y) <= 0:
            continue
        x = (x - x.mean()) / (x.std() or 1)
        y = (y - y.mean()) / (y.std() or 1)
        correlation = float(np.mean(x * y))
        if best is None or correlation > best[0]:
            best = (correlation, start)
    if best is None:
        return {"correlation": None, "best_offset_seconds": None, "ok": False}
    correlation, start = best
    return {
        "correlation": round(correlation, 5),
        "best_offset_seconds": round(start * FRAME / SR - cue, 4),
        "ok": correlation >= 0.90,
    }


def make_html(report: dict) -> str:
    esc = html.escape
    rows = []
    for item in report["files"]:
        flags = "؛ ".join(item.get("review_flags", [])) or "—"
        if item.get("hard_errors"):
            flags = "ERROR: " + "؛ ".join(item["hard_errors"]) + ("؛ " + flags if flags != "—" else "")
        rows.append(
            "<tr>" + "".join([
                f"<td><a href='../{esc(item['file'])}'>{esc(Path(item['file']).name)}</a></td>",
                f"<td>{item.get('decoded_duration_seconds', '—')}</td>",
                f"<td>{item.get('peak_dbfs', '—')}</td>",
                f"<td>{item.get('clipped_samples', '—')}</td>",
                f"<td>{item.get('leading_silence_seconds', '—')} / {item.get('trailing_silence_seconds', '—')}</td>",
                f"<td>{item.get('longest_internal_silence_seconds', '—')}</td>",
                f"<td>{esc(flags)}</td>",
            ]) + "</tr>"
        )
    scene_rows = []
    for scene in report["scenes"]:
        matches = ", ".join(f"{x['source']}: {x.get('correlation', '—')}" for x in scene["takes"])
        scene_rows.append(
            f"<tr><td>{esc(scene['scene'])}</td><td>{scene['expected_duration_seconds']}</td>"
            f"<td>{scene['production_duration_seconds']}</td><td>{scene['duration_delta_seconds']}</td>"
            f"<td>{esc(matches)}</td></tr>"
        )
    return f"""<!doctype html><html lang='fa' dir='rtl'><head><meta charset='utf-8'>
<meta name='viewport' content='width=device-width,initial-scale=1'><title>D06 audio QC</title>
<style>body{{font-family:Tahoma,Arial,sans-serif;background:#f6f7f9;color:#18232d;max-width:1250px;margin:auto;padding:24px;line-height:1.7}}header{{background:#123d4a;color:white;padding:20px;border-radius:14px}}.note{{background:#fff4d6;border:1px solid #e2c56d;padding:14px;border-radius:10px;margin:16px 0}}table{{border-collapse:collapse;width:100%;background:white;margin:12px 0}}th,td{{border:1px solid #dce3e8;padding:7px;text-align:right;vertical-align:top}}th{{background:#eaf0f2}}a{{color:#126273}}.small{{color:#52616b;font-size:.9rem}}</style></head><body>
<header><h1>D06 audio signal QC</h1><p>سرود ملی · بررسی فنی offline · بدون تغییر source/media</p></header>
<div class='note'><strong>وضعیت:</strong> بررسی سیگنال و assembly انجام شد. <strong>تأیید شنیداری انسانی هنوز PENDING است.</strong> سکوت‌های طولانی و correlation فقط علامت بررسی هستند، نه قضاوت دربارهٔ تلفظ یا کیفیت شنیداری.</div>
<p>FFmpeg: <code>{esc(FF)}</code><br>نمونه‌برداری تحلیل: {SR} Hz mono float32؛ threshold سکوت: −50 dBFS؛ پنجره: ۲۰ ms.</p>
<h2>خلاصه</h2><p>فایل‌ها: {report['summary']['files']} · decode OK: {report['summary']['decode_ok']} · hard errors: {report['summary']['hard_errors']} · review flags: {report['summary']['files_with_review_flags']}</p>
<h2>فایل‌ها</h2><table><thead><tr><th>فایل</th><th>duration</th><th>peak dBFS</th><th>clipped samples</th><th>lead / trail silence</th><th>longest internal silence</th><th>flags</th></tr></thead><tbody>{''.join(rows)}</tbody></table>
<h2>raw → production assembly</h2><table><thead><tr><th>صحنه</th><th>expected duration</th><th>production duration</th><th>delta</th><th>RMS envelope correlation by take</th></tr></thead><tbody>{''.join(scene_rows)}</tbody></table>
<p class='small'>Expected duration = raw duration(s) + 0.5 s lead + 0.45 s between separate takes. Correlation is only an assembly sanity check.</p>
<footer><p><a href='d06-listening.html'>صفحهٔ مرور شنیداری انسانی</a></p><p><a href='../.cache/d06-review/asr-small-v1/analysis.json'>گزارش ASR diagnostic (accuracy not approved)</a></p><p><a href='../.cache/d06-review/audio-qc.json'>JSON کامل</a></p></footer>
</body></html>"""


def main() -> int:
    production_files = sorted(PRODUCTION.glob("*.mp3"))
    raw_files = sorted((EXPORT / "raw").glob("*.mp3"))
    paths = production_files + raw_files
    print(f"Decoding {len(paths)} D06 audio files with {FF}", flush=True)
    items = {}
    samples_cache = {}
    for index, path in enumerate(paths, 1):
        key = str(path.relative_to(ROOT))
        print(f"[{index}/{len(paths)}] {key}", flush=True)
        item = decode(path)
        # Keep the array separately: signal_metrics releases it from the JSON item.
        samples_cache[key] = item.get("_samples", np.array([], dtype=np.float32))
        signal_metrics(item)
        items[key] = item
    timeline = read_timeline()
    scenes = []
    for scene, source_names in SCENE_SOURCES.items():
        production_key = f"games/farsi-film/d06/a/{scene}.mp3"
        production = items.get(production_key)
        if not production:
            scenes.append({"scene": scene, "error": "production file missing"})
            continue
        raw_items = [items[f".drive-export/farsi-film/d06/raw/{name}"] for name in source_names]
        if any(not x.get("decode_ok") for x in raw_items):
            scenes.append({"scene": scene, "error": "raw decode failed"})
            continue
        expected = LEAD + sum(x["decoded_duration_seconds"] for x in raw_items) + GAP * (len(raw_items) - 1)
        actual = production["decoded_duration_seconds"]
        cues = timeline.get(scene, {}).get("cues", [])
        takes = []
        for i, (name, raw) in enumerate(zip(source_names, raw_items)):
            cue = cues[i] if i < len(cues) else LEAD + sum(x["decoded_duration_seconds"] for x in raw_items[:i]) + GAP * i
            raw_key = f".drive-export/farsi-film/d06/raw/{name}"
            comparison = compare_envelopes(samples_cache[raw_key], samples_cache[production_key], cue)
            takes.append({"source": name, "expected_cue": round(cue, 3), **comparison})
        scenes.append({
            "scene": scene,
            "expected_duration_seconds": round(expected, 3),
            "production_duration_seconds": round(actual, 3),
            "duration_delta_seconds": round(actual - expected, 3),
            "timeline_adur_seconds": timeline.get(scene, {}).get("adur"),
            "expected_lead_seconds": LEAD,
            "observed_leading_silence_seconds": production.get("leading_silence_seconds"),
            "takes": takes,
        })
    for item in items.values():
        item.pop("_samples", None)
        item.pop("_ffmpeg_log", None)
    hard_errors = sum(bool(x.get("hard_errors")) for x in items.values())
    flagged = sum(bool(x.get("review_flags")) for x in items.values())
    report = {
        "status": "technical_signal_qc_complete_listening_approval_pending",
        "listening_review": "PENDING human listening review; this report does not establish pronunciation or content approval",
        "ffmpeg": FF,
        "analysis_sample_rate": SR,
        "voice_threshold_dbfs": -50,
        "sustained_clipping_run_threshold_samples": 16,
        "clipping_classification_note": "Isolated over-full-scale samples remain review flags; a run of 16 or more consecutive samples is a hard signal error. This is a technical heuristic, not listening approval.",
        "summary": {
            "files": len(items), "decode_ok": sum(bool(x.get("decode_ok")) for x in items.values()),
            "hard_errors": hard_errors, "files_with_review_flags": flagged,
        },
        "files": list(items.values()),
        "scenes": scenes,
        "notes": [
            "Technical checks are not human listening approval.",
            "Long silence intervals and low correlation are review flags, not automatic proof of a defect.",
            "No source, raw take, production MP3, data.js, or D05 file is modified by this script.",
        ],
    }
    OUT_JSON.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    OUT_HTML.write_text(make_html(report), encoding="utf-8")
    print(json.dumps(report["summary"], ensure_ascii=False), flush=True)
    print(f"Wrote {OUT_JSON} and {OUT_HTML}", flush=True)
    return 1 if hard_errors else 0


if __name__ == "__main__":
    raise SystemExit(main())
