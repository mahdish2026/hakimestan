#!/usr/bin/env python3
"""Build the offline, interactive HTML version of the Grade 5 lesson-6 worksheet."""
from __future__ import annotations

import argparse
import base64
import mimetypes
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
DEFAULT_OUT = ROOT / "drive" / "worksheet-farsi-negaresh-grade5-lesson6.html"
DEFAULT_AUDIO = ROOT / "assets" / "audio" / "yalda-song.mp3"
AUTHOR = "مهدی شریفیان"

HTML = r'''<!doctype html>
<html lang="fa" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="description" content="کاربرگ تعاملی و آفلاینِ فارسی و نگارش پنجم، درس ششم: سرود ملّی. پاسخ‌ها در همین صفحه ثبت می‌شوند.">
<title>کاربرگ تعاملی فارسی و نگارش پنجم | سرود ملّی</title>
<style>
@font-face { font-family: Vaziri; src: url(data:font/woff2;base64,{{VZ_FONT}}) format('woff2'); font-weight:100 900; }
@font-face { font-family: Lalezar; src: url(data:font/woff2;base64,{{LALEZAR_FONT}}) format('woff2'); font-weight:400; }
:root {
  --navy:#173557; --blue:#3478bf; --teal:#0b827b; --green:#23936a;
  --coral:#ed6c63; --orange:#ef9a3d; --violet:#8062cb; --ink:#20334d;
  --muted:#60758b; --paper:#fffdf8; --line:#dce5ed; --white:#fff;
  --shadow:0 12px 34px rgba(23,53,87,.11);
}
* { box-sizing:border-box; }
html { scroll-behavior:smooth; }
body { margin:0; min-height:100vh; direction:rtl; color:var(--ink); background:
  radial-gradient(circle at 4% 7%,rgba(52,120,191,.08) 0 120px,transparent 121px),
  radial-gradient(circle at 96% 84%,rgba(35,147,106,.08) 0 150px,transparent 151px),
  #edf2f7; font-family:Vaziri,Tahoma,sans-serif; font-size:17px; line-height:1.8; }
button,input,select,textarea { font:inherit; }
button { cursor:pointer; }
[hidden] { display:none !important; }
.app { width:min(100% - 28px,1050px); margin:22px auto 42px; }
.topbar { display:flex; align-items:center; justify-content:space-between; gap:16px; padding:0 4px 13px; }
.brand { display:flex; align-items:center; gap:12px; }
.brand-mark { width:46px; height:46px; flex:0 0 46px; display:grid; place-items:center; border-radius:15px; color:#fff; background:linear-gradient(145deg,var(--teal),var(--blue)); box-shadow:0 4px 0 rgba(15,58,89,.14); }
.brand-mark svg { width:28px; height:28px; }
.brand-copy b { display:block; font-size:17px; color:var(--navy); font-weight:950; line-height:1.35; }
.brand-copy small { display:block; color:var(--muted); font-size:13px; font-weight:700; }
.offline-chip { display:inline-flex; align-items:center; gap:7px; padding:6px 13px; border:1px solid #c9e9da; border-radius:999px; color:var(--teal); background:#e7f5ef; font-size:13px; font-weight:900; white-space:nowrap; }
.offline-chip::before { content:''; width:9px; height:9px; border-radius:50%; background:#2fa977; box-shadow:0 0 0 3px rgba(47,169,119,.13); }
.hero { min-height:158px; padding:21px 27px; border-radius:24px; display:flex; align-items:center; justify-content:space-between; gap:16px; position:relative; overflow:hidden; color:#fff; background:linear-gradient(110deg,#164b6b 0%,#127c7b 56%,#42a47b 100%); box-shadow:0 10px 23px rgba(23,83,105,.16); }
.hero::after { content:''; position:absolute; width:260px; height:260px; left:-95px; top:-142px; border:1px solid rgba(255,255,255,.18); border-radius:50%; }
.hero-copy { position:relative; z-index:1; }
.hero-kicker { display:inline-block; padding:3px 12px; border:1px solid rgba(255,255,255,.45); border-radius:999px; background:rgba(255,255,255,.13); font-size:13px; font-weight:850; }
.hero h1 { margin:7px 0 1px; font:400 clamp(36px,6vw,52px)/1.12 Lalezar,Vaziri,sans-serif; }
.hero p { margin:0; color:rgba(255,255,255,.94); font-size:16px; font-weight:750; }
.hero-art { width:225px; max-width:36%; height:112px; flex:0 0 225px; position:relative; z-index:1; }
.student-grid { display:grid; grid-template-columns:1.5fr 1fr 1fr; gap:12px; margin-top:15px; }
.field-wrap { display:grid; gap:5px; color:var(--navy); font-size:14px; font-weight:900; }
.text-field,.select-field,.short-field { width:100%; min-height:48px; padding:9px 13px; border:1.5px solid #d3deea; border-radius:13px; outline:none; background:#fff; color:var(--ink); font-size:16px; }
.text-field:focus,.select-field:focus,.short-field:focus,.paragraph-field:focus { border-color:#5b9bd3; box-shadow:0 0 0 4px rgba(52,120,191,.11); }
.privacy-note,.draft-note { display:flex; align-items:flex-start; gap:10px; margin-top:12px; padding:11px 14px; border-radius:13px; font-size:14px; font-weight:750; }
.privacy-note { color:#705421; background:#fff8e5; border:1px solid #efdfb8; }
.draft-note { color:#245b48; background:#edf8f1; border:1px solid #cee9d8; }
.note-icon { width:25px; height:25px; flex:0 0 25px; display:grid; place-items:center; border-radius:50%; color:#fff; background:var(--orange); font-size:16px; line-height:1; }
.panel { margin-top:15px; padding:18px 20px 20px; background:rgba(255,255,255,.97); border:1px solid #e0e8f0; border-radius:20px; box-shadow:0 5px 16px rgba(23,53,87,.045); border-right:6px solid var(--blue); }
.panel.green { border-right-color:var(--green); }
.panel.orange { border-right-color:var(--orange); }
.panel.violet { border-right-color:var(--violet); }
.panel.coral { border-right-color:var(--coral); }
.section-head { display:flex; align-items:center; gap:10px; margin-bottom:13px; }
.step { width:34px; height:34px; flex:0 0 34px; display:grid; place-items:center; border-radius:50%; color:#fff; background:var(--blue); font-weight:950; font-size:17px; }
.green .step { background:var(--green); }
.orange .step { background:var(--orange); }
.violet .step { background:var(--violet); }
.coral .step { background:var(--coral); }
.section-head h2 { margin:0; color:var(--navy); font:400 22px/1.35 Lalezar,Vaziri,sans-serif; }
.section-head small { margin-inline-start:auto; color:var(--muted); font-size:13px; font-weight:750; }
.quiz-grid { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:13px; }
.quiz-card { min-width:0; padding:14px; border:1px solid #dce7f2; border-radius:16px; background:linear-gradient(145deg,#f7fbff,#fff); }
.quiz-card legend { width:100%; padding:0 0 9px; color:#29445f; font-size:16px; line-height:1.55; font-weight:950; }
.q-num { display:inline-grid; place-items:center; width:27px; height:27px; margin-inline-end:5px; border-radius:50%; color:#fff; background:var(--blue); font-size:13px; vertical-align:middle; }
.choice-list { display:grid; gap:7px; }
.choice-card { min-height:40px; display:flex; align-items:flex-start; gap:8px; padding:8px 10px; border:1px solid #e6ecf3; border-radius:11px; background:#fff; color:#40566c; font-size:14.5px; line-height:1.5; cursor:pointer; transition:border-color .15s,background .15s,transform .15s; }
.choice-card:hover { border-color:#9cc3e4; transform:translateY(-1px); }
.choice-card input { appearance:none; width:19px; height:19px; flex:0 0 19px; margin:2px 0 0; border:2px solid #9eafc0; border-radius:50%; background:#fff; }
.choice-card input:checked { border:6px solid var(--blue); background:#fff; }
.choice-card input:focus-visible { outline:3px solid rgba(52,120,191,.3); outline-offset:2px; }
.option-key { min-width:26px; color:#b46d2d; font-weight:950; }
.choice-text { flex:1; }
.tf-grid { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:13px; }
.tf-card { min-width:0; padding:14px; border:1px solid #dcece2; border-radius:15px; background:linear-gradient(145deg,#f4fbf6,#fff); }
.tf-card legend { width:100%; min-height:57px; padding:0 0 10px; color:#3f586c; font-size:15.5px; line-height:1.55; font-weight:850; }
.tf-options { display:flex; gap:9px; }
.tf-option { flex:1; display:flex; align-items:center; justify-content:center; gap:6px; min-height:39px; padding:6px; border:1px solid #d7eadf; border-radius:10px; background:#fff; color:#547464; font-size:14px; font-weight:850; cursor:pointer; }
.tf-option input { accent-color:var(--green); width:17px; height:17px; margin:0; }
.build-grid { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:12px; }
.short-answer { padding:12px; border:1px solid #f0dfc6; border-radius:13px; background:#fffaf3; }
.short-answer label { display:block; margin-bottom:7px; color:#885b25; font-size:15px; font-weight:900; }
.short-field { min-height:46px; border-color:#ead8bd; font-size:16px; }
.sound-grid { display:grid; grid-template-columns:1fr 1fr; gap:12px; margin-top:12px; }
.sound-card { padding:12px; border:1px solid #eadfd2; border-radius:13px; background:#fff; }
.sound-card label { display:block; margin-bottom:6px; color:#52687d; font-size:14px; font-weight:850; }
.connector-grid { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:12px; }
.connector-card { padding:13px; border:1px solid #e5def4; border-radius:14px; background:#fcfaff; }
.connector-card p { min-height:55px; margin:0 0 9px; color:#4a5066; font-size:15.5px; line-height:1.7; font-weight:800; }
.connector-card select { min-height:45px; }
.word-bank { display:flex; align-items:center; flex-wrap:wrap; gap:7px; margin-bottom:12px; color:#605983; font-size:14px; font-weight:850; }
.word-bank span { padding:4px 11px; border-radius:999px; color:#fff; background:var(--violet); font-size:15px; }
.word-bank span:nth-child(3) { background:var(--coral); }
.word-bank span:nth-child(4) { background:var(--blue); }
.challenge-box { display:grid; grid-template-columns:1fr auto; gap:12px; align-items:center; padding:16px; border:1px solid #f0d9d5; border-radius:16px; background:linear-gradient(110deg,#fff8f5,#fff); }
.challenge-copy p { margin:0 0 8px; color:#614c52; font-size:16px; font-weight:850; }
.mood-grid { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:8px; }
.mood-option { min-height:48px; display:flex; align-items:center; justify-content:center; gap:7px; padding:8px; border:1px solid #f0deda; border-radius:12px; background:#fff; color:#77535a; font-size:14px; font-weight:850; cursor:pointer; }
.mood-option input { accent-color:var(--coral); width:17px; height:17px; margin:0; }
.mood-emoji { font-size:19px; }
.title-row { display:grid; grid-template-columns:1fr auto; gap:12px; align-items:center; margin-top:12px; }
.title-row .field-wrap { font-size:14px; }
.word-count { color:#8b6870; font-size:13px; font-weight:800; white-space:nowrap; }
.form-actions,.result-actions { display:flex; align-items:center; justify-content:center; flex-wrap:wrap; gap:12px; margin:20px 0 0; }
.btn { min-height:50px; display:inline-flex; align-items:center; justify-content:center; gap:8px; padding:11px 20px; border:0; border-radius:14px; font-size:16px; font-weight:950; transition:transform .12s,filter .15s,box-shadow .15s; }
.btn:hover { transform:translateY(-2px); filter:brightness(1.03); }
.btn:active { transform:translateY(0); }
.btn-primary { color:#fff; background:linear-gradient(110deg,#0e827b,#3478bf); box-shadow:0 5px 0 #125b73; }
.btn-secondary { color:var(--navy); background:#eaf1f7; border:1px solid #d9e3ed; }
.btn-print { color:#fff; background:linear-gradient(110deg,#6650ae,#8c6dd7); box-shadow:0 4px 0 #51408d; }
.btn-image { color:#fff; background:linear-gradient(110deg,#21885f,#40ad76); box-shadow:0 4px 0 #176d4a; }
.btn-text { color:#fff; background:linear-gradient(110deg,#cf7243,#e89b46); box-shadow:0 4px 0 #a85b31; }
.btn-small { min-height:42px; padding:8px 14px; font-size:14px; }
.form-footnote { margin:10px 0 0; text-align:center; color:var(--muted); font-size:13px; }
.result-hero { margin-bottom:14px; padding:19px 23px; border-radius:20px; color:#fff; background:linear-gradient(105deg,#155a70,#13856f,#39a66e); box-shadow:var(--shadow); }
.result-hero h1 { margin:0; font:400 30px/1.4 Lalezar,Vaziri,sans-serif; }
.result-hero p { margin:4px 0 0; font-size:15px; font-weight:750; }
.result-actions { margin:0 0 16px; }
.report-card { padding:26px; border:1px solid #dce5ed; border-radius:20px; background:#fff; box-shadow:var(--shadow); }
.report-title { margin:0; padding-bottom:15px; border-bottom:2px solid #e9eff4; color:var(--navy); font:400 27px/1.4 Lalezar,Vaziri,sans-serif; }
.report-meta { display:grid; grid-template-columns:1.4fr 1fr 1fr; gap:9px; margin:14px 0 18px; }
.report-meta span { padding:9px 11px; border-radius:10px; color:#405971; background:#f3f7fb; font-size:14px; font-weight:850; }
.score-summary { display:flex; align-items:center; justify-content:space-between; gap:12px; margin:0 0 16px; padding:13px 16px; border:1px solid #cfe7d8; border-radius:13px; color:#285c49; background:linear-gradient(100deg,#edf9f1,#f7fcf8); }
.score-summary strong { font-size:18px; font-weight:950; }
.score-summary p { margin:0; color:#547263; font-size:14px; font-weight:750; }
.report-group { margin-top:15px; }
.report-group h3 { margin:0 0 8px; color:#245d68; font-size:17px; font-weight:950; }
.report-row { padding:10px 12px; margin-top:7px; border:1px solid #e8edf2; border-radius:11px; background:#fffefa; }
.report-question { color:#65788c; font-size:13px; font-weight:800; }
.report-answer { margin-top:3px; color:#203f55; font-size:16px; font-weight:900; white-space:pre-wrap; overflow-wrap:anywhere; }
.report-status { display:inline-flex; align-items:center; gap:4px; margin-top:6px; padding:3px 9px; border-radius:99px; font-size:12.5px; font-weight:950; }
.report-status.correct { color:#116b4c; background:#e6f7ee; }
.report-status.incorrect { color:#a33f38; background:#fff0ed; }
.report-status.self-check { color:#805d1a; background:#fff6dc; }
.report-status.creative { color:#6d52a4; background:#f1edff; }
.report-correction { margin-top:5px; color:#aa443d; font-size:14px; font-weight:850; }
.report-hint { margin-top:5px; color:#805d1a; font-size:13px; font-weight:800; }
.result-note { margin:13px 0 0; color:#688096; text-align:center; font-size:13px; }
.toast { position:fixed; z-index:10; bottom:18px; left:50%; transform:translateX(-50%); max-width:min(92vw,650px); padding:11px 17px; border-radius:13px; background:#173557; color:#fff; box-shadow:0 8px 25px rgba(0,0,0,.2); font-size:14px; font-weight:800; }
@media(max-width:850px) {
  .app { width:min(100% - 22px,700px); margin-top:13px; }
  .quiz-grid { grid-template-columns:1fr; }
  .tf-grid { grid-template-columns:1fr; }
  .tf-card legend { min-height:0; }
  .connector-grid { grid-template-columns:1fr; }
  .connector-card p { min-height:0; }
  .section-head { flex-wrap:wrap; }
  .section-head small { width:100%; margin-inline-start:44px; }
}
@media(max-width:560px) {
  body { font-size:16px; }
  .app { width:calc(100% - 16px); margin:9px auto 25px; }
  .topbar { padding:0 3px 9px; }
  .brand-mark { width:40px; height:40px; flex-basis:40px; }
  .brand-copy b { font-size:15px; }
  .brand-copy small { font-size:11px; }
  .offline-chip { padding:5px 9px; font-size:11px; }
  .hero { min-height:135px; padding:16px; border-radius:18px; }
  .hero h1 { font-size:36px; }
  .hero p { max-width:230px; font-size:14px; }
  .hero-art { width:128px; height:92px; flex-basis:128px; }
  .student-grid { grid-template-columns:1fr 1fr; gap:8px; margin-top:10px; }
  .student-grid .field-wrap:first-child { grid-column:1 / -1; }
  .field-wrap { font-size:13px; }
  .text-field,.select-field,.short-field { min-height:45px; font-size:15px; }
  .privacy-note,.draft-note { font-size:13px; }
  .panel { margin-top:11px; padding:14px 12px 15px; border-radius:16px; border-right-width:5px; }
  .section-head { gap:8px; margin-bottom:10px; }
  .section-head h2 { font-size:20px; }
  .section-head small { margin-inline-start:42px; font-size:12px; }
  .quiz-card { padding:12px; }
  .choice-card { font-size:14px; }
  .build-grid,.sound-grid { grid-template-columns:1fr; gap:8px; }
  .challenge-box { grid-template-columns:1fr; padding:12px; }
  .challenge-copy p { font-size:15px; }
  .mood-grid { grid-template-columns:1fr 1fr; }
  .title-row { grid-template-columns:1fr; gap:4px; }
  .word-count { text-align:left; }
  .btn { width:100%; }
  .form-actions,.result-actions { gap:9px; }
  .result-hero h1 { font-size:25px; }
  .report-card { padding:15px; border-radius:15px; }
  .score-summary { align-items:flex-start; flex-direction:column; gap:5px; }
  .report-title { font-size:23px; }
  .report-meta { grid-template-columns:1fr; gap:6px; }
  .report-meta span { font-size:13px; }
  .report-question { font-size:12px; }
  .report-answer { font-size:15px; }
}
/* Slightly enlarged type and controls for young readers. */
.brand-copy small { font-size:14px; }
.offline-chip { font-size:14px; }
.field-wrap { font-size:16px; }
.privacy-note,.draft-note { font-size:15.5px; }
.section-head small { font-size:14px; }
.quiz-card legend { font-size:17px; }
.choice-card { font-size:16px; }
.option-key { font-size:15.5px; }
.tf-card legend { font-size:16.5px; }
.tf-option { font-size:15px; }
.short-answer label { font-size:16px; }
.sound-card label { font-size:15.5px; }
.connector-card p { font-size:16.5px; }
.word-bank { font-size:15px; }
.word-bank small { font-size:13.5px; }
.challenge-copy p { font-size:17px; }
.mood-option { font-size:15px; }
.word-count { font-size:14px; }
.form-footnote { font-size:14px; }
.btn { font-size:17px; }
.report-meta span { font-size:15px; }
.report-question { font-size:14px; }
.report-answer { font-size:17px; }
.result-hero p { font-size:16px; }
.result-note { font-size:14px; }

/* Bright adventure-board visual system: vivid, friendly, and easy to scan. */
:root {
  --navy:#41213f; --blue:#4767d9; --teal:#0d8b65; --green:#149869;
  --coral:#d94361; --orange:#ef9149; --violet:#8057c9; --ink:#373248;
  --muted:#655d73; --paper:#fffdf8; --line:#eadfe8;
  --shadow:0 15px 38px rgba(74,36,64,.14);
}
body {
  background:
    radial-gradient(circle at 2% 9%,rgba(217,67,97,.14) 0 145px,transparent 147px),
    radial-gradient(circle at 98% 20%,rgba(245,199,94,.15) 0 110px,transparent 112px),
    radial-gradient(circle at 94% 90%,rgba(13,139,101,.13) 0 165px,transparent 167px),
    linear-gradient(145deg,#fff1f3,#eefaf3 55%,#fff8ec);
}
.brand-mark { border-radius:15px; background:linear-gradient(145deg,#8057c9,#d94361 52%,#0d8b65); box-shadow:0 5px 0 rgba(74,36,64,.16); transform:rotate(-3deg); }
.offline-chip { border-color:#c9e9da; background:linear-gradient(100deg,#e7f5ef,#f0f7ff); box-shadow:0 3px 8px rgba(16,123,93,.07); }
.hero { min-height:184px; border:1px solid rgba(255,255,255,.85); background:linear-gradient(112deg,#542349 0%,#c23859 49%,#087e5e 100%); box-shadow:0 14px 26px rgba(112,39,70,.22); }
.hero::before { content:'✦'; position:absolute; z-index:1; left:29px; bottom:7px; color:#f5c75e; font:400 44px/1 Lalezar,Vaziri,sans-serif; transform:rotate(-12deg); text-shadow:0 3px 9px rgba(30,33,84,.2); }
.hero::after { width:300px; height:300px; left:-110px; top:-160px; border:2px dashed rgba(255,255,255,.32); }
.hero-kicker { border-color:rgba(255,255,255,.58); background:rgba(255,255,255,.16); box-shadow:0 3px 10px rgba(18,49,102,.1); }
.hero h1 { text-shadow:0 4px 1px rgba(33,31,95,.18); }
.yalda-tags { display:flex; align-items:center; gap:8px; margin-top:4px; color:#fff5df; font-size:13px; font-weight:900; }
.yalda-tags span { font-size:20px; line-height:1; filter:drop-shadow(0 2px 3px rgba(50,20,35,.18)); }
.yalda-tags b { padding:2px 10px; border:1px solid rgba(255,255,255,.32); border-radius:999px; background:rgba(255,255,255,.12); }
.hero-art { filter:drop-shadow(0 7px 9px rgba(17,35,89,.22)); }
.mission-board { margin:14px 0; padding:14px 17px 12px; border:1.5px solid #fff; border-radius:18px; background:linear-gradient(110deg,#fff8df,#fff 42%,#effcf6); box-shadow:0 7px 18px rgba(39,54,118,.08); }
.mission-board-top { display:flex; align-items:center; gap:11px; }
.mission-emblem { width:40px; height:40px; flex:0 0 40px; display:grid; place-items:center; border-radius:14px; color:#fff; background:linear-gradient(145deg,#ff9f43,#f05273); box-shadow:0 4px 0 rgba(179,86,56,.15); font-size:24px; }
.mission-copy { display:grid; line-height:1.3; }
.mission-copy b { color:#292762; font-size:16px; font-weight:950; }
.mission-copy small { color:#68778b; font-size:12.5px; font-weight:750; }
.mission-counter { display:flex; align-items:center; gap:9px; margin-inline-start:auto; color:#5748aa; font-size:13px; font-weight:850; }
.mission-counter b { min-width:55px; padding:4px 8px; border-radius:999px; color:#4d3a9b; background:#eee9ff; text-align:center; font-size:14px; }
.mission-track { height:13px; margin:11px 0 9px; overflow:hidden; border:1px solid #d9dced; border-radius:99px; background:#eaedf5; box-shadow:inset 0 2px 4px rgba(38,48,94,.06); }
.mission-track span { display:block; width:0; height:100%; border-radius:inherit; background:linear-gradient(90deg,#ff9f43,#f05273,#7957df,#4267f5,#00a896); transition:width .28s ease; }
.mission-stops { display:flex; justify-content:space-between; gap:7px; color:#6c7489; font-size:12px; font-weight:850; }
.mission-stops span { padding:3px 8px; border-radius:99px; background:#fff; border:1px solid #ececf5; }
.privacy-note { border-color:#f2d88e; color:#75531b; background:linear-gradient(100deg,#fff2c5,#fff9e8); box-shadow:0 4px 10px rgba(156,120,39,.06); }
.draft-note { border-color:#bce6d1; background:linear-gradient(100deg,#e6fbef,#f4fff8); box-shadow:0 4px 10px rgba(28,137,86,.06); }
.note-icon { background:linear-gradient(145deg,#ff9f43,#f05273); box-shadow:0 3px 6px rgba(178,91,47,.16); }
.panel { position:relative; overflow:hidden; border:1px solid #e0e5f2; border-right-width:7px; border-radius:20px; background:linear-gradient(145deg,#fff,#fbfcff); box-shadow:0 7px 20px rgba(37,36,95,.065); }
.panel::before { content:''; position:absolute; top:0; right:0; left:0; height:5px; background:linear-gradient(90deg,var(--blue),#52b5ff); }
.panel.green::before { background:linear-gradient(90deg,#16a974,#65d5a4); }
.panel.orange::before { background:linear-gradient(90deg,#ff9f43,#ffd166); }
.panel.violet::before { background:linear-gradient(90deg,#7957df,#c09aff); }
.panel.coral::before { background:linear-gradient(90deg,#f05273,#ffad70); }
.step { box-shadow:0 4px 8px rgba(45,51,128,.19); }
.section-head h2 { color:#292762; }
.section-head small { padding:3px 9px; border-radius:999px; background:#f4f5fb; color:#596680; }
.quiz-grid { grid-template-columns:repeat(2,minmax(0,1fr)); }
.quiz-card { border-color:#dce2ff; background:linear-gradient(135deg,#fff,#f8f9ff); box-shadow:0 4px 12px rgba(52,71,160,.055); }
.quiz-card:nth-child(2) { border-color:#ccece3; background:linear-gradient(135deg,#fff,#f4fffb); }
.quiz-card:nth-child(3) { border-color:#ffe2b8; background:linear-gradient(135deg,#fff,#fffaf2); }
.quiz-card.bonus-question { border:1.5px solid #f4d26d; background:linear-gradient(125deg,#fff0bc,#fff9e6 55%,#fff); box-shadow:0 6px 14px rgba(182,127,30,.1); }
.bonus-question .q-num { color:#614708; background:#ffd166; }
.bonus-label { display:inline-block; margin-inline-start:2px; padding:1px 7px; border-radius:999px; color:#725315; background:#ffecad; font-size:.83em; }
.choice-card { border-color:#e4e8f2; }
.choice-card:has(input:checked) { border-color:#6a80f5; background:#eef0ff; box-shadow:0 0 0 2px rgba(66,103,245,.11); }
.bonus-question .choice-card:has(input:checked) { border-color:#e1ad27; background:#fff7d7; box-shadow:0 0 0 2px rgba(225,173,39,.13); }
.choice-card input:checked { border-color:#4267f5; }
.bonus-question .choice-card input:checked { border-color:#ed9d17; }
.tf-card { border-color:#cfeedd; background:linear-gradient(145deg,#fff,#f2fff7); box-shadow:0 4px 12px rgba(29,135,85,.05); }
.tf-option { border-color:#cce8d7; background:#fff; }
.tf-option:has(input:checked) { color:#176d4b; background:#e8f8ef; border-color:#58bf86; }
.short-answer { border-color:#f3dcb8; background:linear-gradient(145deg,#fff,#fff8eb); }
.sound-card { border-color:#e6def7; background:linear-gradient(145deg,#fff,#faf8ff); }
.connector-card { box-shadow:0 4px 12px rgba(90,70,165,.055); }
.word-bank span { box-shadow:0 3px 7px rgba(86,65,154,.15); }
.challenge-box { border:1.5px solid #f5d4d4; background:linear-gradient(115deg,#fff0f2,#fff8e7 62%,#fff); box-shadow:0 5px 14px rgba(194,76,98,.06); }
.mood-option { box-shadow:0 3px 8px rgba(124,73,87,.04); }
.mood-option:has(input:checked) { border-color:#f05273; background:#fff0f2; color:#9a314c; box-shadow:0 0 0 2px rgba(240,82,115,.12); }
.text-field,.select-field,.short-field { border-color:#d9dfef; background:#fff; box-shadow:0 2px 5px rgba(41,52,117,.025); }
.btn { border-radius:15px; box-shadow:0 5px 0 rgba(41,44,101,.16); }
.btn-primary { background:linear-gradient(110deg,#7957df,#4267f5 52%,#00a896); box-shadow:0 5px 0 #383393; }
.btn-secondary { box-shadow:0 4px 0 #d0d8e5; }
.btn-print { background:linear-gradient(110deg,#7353cd,#a277e8); box-shadow:0 4px 0 #513d98; }
.btn-image { background:linear-gradient(110deg,#119d75,#42c785); box-shadow:0 4px 0 #116d52; }
.btn-text { background:linear-gradient(110deg,#ed7654,#ffb348); box-shadow:0 4px 0 #ad5838; }
.btn-yalda-audio { color:#fff; background:linear-gradient(110deg,#542349,#d94361,#0d8b65); box-shadow:0 4px 0 #60304a; }
.yalda-confetti { position:fixed; inset:0; z-index:9999; overflow:hidden; pointer-events:none; }
.confetti-piece { position:absolute; top:-7vh; display:block; border-radius:2px; opacity:.94; transform:translate3d(0,-6vh,0) rotate(0); animation:yalda-fall var(--fall-time,4s) linear var(--delay,0s) forwards; }
.confetti-piece:nth-child(3n) { border-radius:50% 50% 2px 2px; }
.confetti-piece:nth-child(3n + 1) { border-radius:1px; }
.confetti-piece.fruit-confetti { width:auto !important; height:auto !important; background:transparent !important; font-size:25px; filter:drop-shadow(0 2px 2px rgba(54,24,41,.18)); }
@keyframes yalda-fall { 0% { transform:translate3d(0,-6vh,0) rotate(0deg); } 100% { transform:translate3d(var(--drift,0px),115vh,0) rotate(800deg); } }
@media(prefers-reduced-motion:reduce) { .confetti-piece { animation-duration:1ms; animation-iteration-count:1; } .mission-track span { transition:none; } }
.result-hero { min-height:168px; display:flex; align-items:center; justify-content:space-between; gap:20px; position:relative; overflow:hidden; padding:23px 28px; border:1px solid rgba(255,255,255,.8); background:linear-gradient(112deg,#542349 0%,#c23859 49%,#087e5e 100%); box-shadow:0 14px 28px rgba(112,39,70,.21); }
.result-hero::before { content:'✦  ✧  ✦'; position:absolute; left:20px; top:16px; color:rgba(255,255,255,.32); font-size:34px; letter-spacing:12px; transform:rotate(-12deg); }
.result-hero-copy { position:relative; z-index:1; flex:1; }
.result-kicker { display:inline-block; margin-bottom:5px; padding:3px 11px; border:1px solid rgba(255,255,255,.4); border-radius:999px; color:#fff; background:rgba(255,255,255,.14); font-size:13px; font-weight:900; }
.result-hero h1 { color:#fff; font-size:32px; text-shadow:0 3px 0 rgba(35,34,100,.18); }
.result-hero p { color:rgba(255,255,255,.95); }
.score-stamp { width:126px; height:126px; flex:0 0 126px; display:flex; flex-direction:column; align-items:center; justify-content:center; position:relative; z-index:1; border:6px solid #fff; border-radius:50%; color:#55420c; background:linear-gradient(145deg,#ffe08a,#ffc441); box-shadow:0 8px 0 rgba(35,39,112,.2),inset 0 0 0 2px #eeb337; transform:rotate(4deg); }
.score-stamp span { color:#765816; font-size:12px; font-weight:950; }
.score-stamp strong { color:#43318d; font:400 35px/1.1 Lalezar,Vaziri,sans-serif; }
.score-stamp small { color:#765816; font-size:12px; font-weight:900; }
.score-stamp i { position:absolute; top:-13px; right:-7px; color:#fff; font:400 31px/1 Lalezar,Vaziri,sans-serif; text-shadow:0 3px 0 #d99c1b; }
.result-actions { margin:14px 0 17px; }
.report-card { position:relative; overflow:hidden; padding:25px; border:1.5px solid #fff; border-radius:23px; background:linear-gradient(145deg,#fff,#fffdf9); box-shadow:0 12px 30px rgba(37,36,95,.13); }
.report-ribbon { display:flex; align-items:center; justify-content:space-between; gap:10px; margin:-2px 0 14px; padding:9px 13px; border-radius:12px; color:#fff; background:linear-gradient(100deg,#7957df,#4267f5 56%,#00a896); font-size:14px; font-weight:900; }
.report-ribbon b { padding:3px 9px; border-radius:999px; color:#4f438d; background:#fff5cf; font-size:12px; }
.report-title { border-bottom-color:#dddff4; color:#292762; }
.report-meta span { border:1px solid #e4e8f3; background:linear-gradient(100deg,#f1f4ff,#f5fbf9); color:#394c71; }
.score-summary { display:grid; grid-template-columns:minmax(190px,.75fr) minmax(0,1.6fr); gap:16px; align-items:center; border-color:#ccebd9; background:linear-gradient(110deg,#e9fff1,#f4fbff); box-shadow:inset 0 0 0 1px rgba(255,255,255,.8); }
.score-core { display:flex; align-items:center; gap:12px; }
.score-star { width:58px; height:58px; flex:0 0 58px; display:grid; place-items:center; border-radius:18px; color:#654b06; background:linear-gradient(145deg,#ffe28a,#ffbd38); box-shadow:0 4px 0 rgba(181,130,25,.2); font-size:32px; }
.score-numbers { display:grid; gap:2px; }
.score-numbers small { color:#517565; font-size:12px; font-weight:900; }
.score-numbers strong { color:#17634e; font-size:21px; font-weight:950; }
.score-message { display:grid; gap:6px; }
.score-message p { margin:0; color:#315d4d; font-size:14px; font-weight:850; }
.score-meter { height:11px; overflow:hidden; border:1px solid #d4eadc; border-radius:999px; background:#fff; }
.score-meter span { display:block; height:100%; border-radius:inherit; background:linear-gradient(90deg,#ffb346,#f05273,#7957df,#4267f5,#16a974); }
.score-footnote { color:#657b70; font-size:12px; font-weight:800; }
.report-group { margin-top:17px; }
.report-group h3 { display:flex; align-items:center; min-height:37px; padding:6px 12px; border-radius:11px; color:#fff; background:linear-gradient(100deg,#4267f5,#667cf5); box-shadow:0 3px 8px rgba(66,103,245,.13); }
.report-group:nth-child(2) h3 { background:linear-gradient(100deg,#16a974,#48c890); }
.report-group:nth-child(3) h3 { background:linear-gradient(100deg,#ff9f43,#efbe53); }
.report-group:nth-child(4) h3 { background:linear-gradient(100deg,#7957df,#aa7be8); }
.report-group:nth-child(5) h3 { background:linear-gradient(100deg,#f05273,#ff9866); }
.report-row { padding:12px 14px; border-color:#e5e9f1; box-shadow:0 3px 8px rgba(35,50,100,.035); }
.report-row.correct { border-right:5px solid #24ab74; background:linear-gradient(100deg,#fff,#f3fff7); }
.report-row.incorrect { border-right:5px solid #ef6a62; background:linear-gradient(100deg,#fff,#fff5f2); }
.report-row.self-check { border-right:5px solid #e7a83a; background:linear-gradient(100deg,#fff,#fffaf0); }
.report-row.creative { border-right:5px solid #8d6bdf; background:linear-gradient(100deg,#fff,#f9f6ff); }
.report-status { padding:4px 11px; }
.report-status.correct { color:#fff; background:#21a875; }
.report-status.incorrect { color:#fff; background:#e65e58; }
.report-status.self-check { color:#7d5a17; background:#fff0be; }
.report-status.creative { color:#634aa6; background:#ece5ff; }
.report-correction { display:inline-block; padding:4px 8px; border-radius:8px; color:#a23d36; background:#ffe9e4; }
.report-hint { display:inline-block; padding:4px 8px; border-radius:8px; color:#755515; background:#fff2c9; }
.report-footer { display:flex; align-items:center; justify-content:space-between; gap:8px; margin-top:20px; padding-top:10px; border-top:1px dashed #d6dcee; color:#5e6c88; font-size:13px; font-weight:850; }
.mini-flag { width:44px; height:8px; display:flex; overflow:hidden; border-radius:99px; }
.mini-flag i { flex:1; }
.mini-flag i:first-child { background:#23966b; }
.mini-flag i:nth-child(2) { background:#fff; border-block:1px solid #eee; }
.mini-flag i:last-child { background:#e85b61; }
.result-note { margin-top:14px; padding:9px; border-radius:10px; color:#566b85; background:rgba(255,255,255,.72); font-weight:800; }
@media(max-width:680px) {
  .mission-stops { flex-wrap:wrap; justify-content:flex-start; }
  .mission-counter { display:grid; justify-items:end; gap:2px; }
  .result-hero { padding:20px; }
  .score-stamp { width:104px; height:104px; flex-basis:104px; border-width:5px; }
  .score-stamp strong { font-size:29px; }
  .score-summary { grid-template-columns:1fr; }
}
@media(max-width:560px) {
  .hero::before { left:8px; bottom:1px; font-size:30px; }
  .mission-board { padding:12px 11px; }
  .mission-emblem { width:34px; height:34px; flex-basis:34px; }
  .mission-copy b { font-size:14px; }
  .mission-copy small { font-size:11px; }
  .mission-counter { font-size:11px; }
  .mission-counter b { min-width:45px; }
  .mission-stops { gap:4px; }
  .mission-stops span { padding:2px 6px; font-size:10px; }
  .quiz-grid { grid-template-columns:1fr; }
  .result-hero { align-items:flex-start; gap:10px; }
  .result-hero h1 { font-size:23px; }
  .result-hero p { font-size:13.5px; }
  .result-kicker { font-size:11px; }
  .score-stamp { width:88px; height:88px; flex-basis:88px; border-width:4px; }
  .score-stamp span,.score-stamp small { font-size:9px; }
  .score-stamp strong { font-size:24px; }
  .score-stamp i { font-size:23px; }
  .report-card { padding:14px; }
  .report-ribbon { align-items:flex-start; flex-direction:column; font-size:12px; }
  .report-ribbon b { font-size:10px; }
  .report-footer { align-items:flex-start; flex-direction:column; font-size:11px; }
}

@page { size:A4; margin:12mm; }
@media print {
  html,body { width:auto; min-height:0; background:#fff !important; }
  body { font-size:11pt; }
  .app { width:auto; max-width:none; margin:0; padding:0; }
  .form-screen,.topbar,.result-hero,.result-actions,.result-note { display:none !important; }
  .results-screen[hidden] { display:none !important; }
  .report-card { padding:0; border:0; border-radius:0; box-shadow:none; }
  .report-title { font-size:19pt; padding-bottom:5mm; }
  .report-meta { margin:4mm 0; gap:2mm; }
  .report-meta span { padding:2mm; font-size:10pt; }
  .score-summary { margin:2mm 0 3mm; padding:2mm 3mm; break-inside:avoid; }
  .score-summary strong { font-size:12pt; }
  .score-summary p { font-size:9pt; }
  .report-group { margin-top:3mm; break-inside:avoid; }
  .report-group h3 { margin-bottom:1mm; font-size:12pt; }
  .report-row { padding:2mm 2.5mm; margin-top:1.2mm; border-radius:2mm; break-inside:avoid; }
  .report-question { font-size:9pt; }
  .report-answer { margin-top:.5mm; font-size:11pt; }
  .report-status { margin-top:1mm; padding:.4mm 1.5mm; font-size:8pt; }
  .report-correction,.report-hint { margin-top:.5mm; font-size:9pt; }
  * { -webkit-print-color-adjust:exact !important; print-color-adjust:exact !important; }
}
</style>
</head>
<body>
<main class="app">
  <div class="topbar">
    <div class="brand">
      <div class="brand-mark" aria-hidden="true"><svg viewBox="0 0 32 32" fill="none"><path d="M4 18h4l5-5v12l-5-5H4z" fill="currentColor"/><path d="M18 13c2 2 2 5 0 7M21 10c4 4 4 9 0 13" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></div>
      <div class="brand-copy"><b>دفترِ مأموریت‌های ایرانِ من</b><small>فارسی و نگارش پنجم · درس ششم</small></div>
    </div>
    <span class="offline-chip">آفلاین و خصوصی</span>
  </div>

  <header class="hero">
    <div class="hero-copy"><span class="hero-kicker">پروندهٔ ویژهٔ شب یلدا · آماده‌ای؟</span><h1>سرود ملّی</h1><p>ردِ واژه‌ها را بگیر و نشانِ قهرمانی بگیر!</p><div class="yalda-tags"><span>🍉</span><b>شب یلدا مبارک</b><span>🍎</span></div></div>
    <svg class="hero-art" viewBox="0 0 260 125" role="img" aria-label="پرچم سه‌رنگ ایران و موج صدا">
      <defs><linearGradient id="pole" x2="0" y2="1"><stop stop-color="#ffe7a3"/><stop offset="1" stop-color="#fff"/></linearGradient></defs>
      <path d="M40 12v100" stroke="url(#pole)" stroke-width="5" stroke-linecap="round"/>
      <path d="M45 20c38-7 64 4 101 0 33-4 57-6 85 2v24c-29-8-52-7-83-2-37 6-64-6-103 1z" fill="#36ad79" stroke="rgba(255,255,255,.8)" stroke-width="1.5"/>
      <path d="M45 46c38-7 64 5 101 0 31-5 54-6 85 2v24c-30-8-53-7-84-2-37 5-64-7-102 1z" fill="#fff" stroke="rgba(255,255,255,.8)" stroke-width="1.5"/>
      <path d="M45 72c38-8 64 4 101-1 31-5 54-6 85 2v24c-30-8-53-7-84-2-37 5-64-7-102 1z" fill="#ef6b63" stroke="rgba(255,255,255,.8)" stroke-width="1.5"/>
      <path d="M147 31c8 3 12 8 12 15m4-18c11 5 16 12 16 22m-32 17c8-3 12-8 12-15m4 18c11-5 16-12 16-22" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".85"/>
      <circle cx="205" cy="23" r="4" fill="#ffe7a3"/><circle cx="224" cy="108" r="3" fill="#ffe7a3"/>
    </svg>
  </header>

  <section id="formScreen" class="form-screen">
    <div class="mission-board" aria-label="نقشه و پیشرفت مأموریت">
      <div class="mission-board-top">
        <div class="mission-emblem" aria-hidden="true">✦</div>
        <div class="mission-copy"><b>نقشهٔ مأموریت</b><small>هر پاسخ، یک قدم تا نشانِ قهرمانی!</small></div>
        <div class="mission-counter"><span id="progressText">آمادهٔ شروع</span><b id="progressPercent">۰٪</b></div>
      </div>
      <div id="missionProgress" class="mission-track" role="progressbar" aria-label="پیشرفت تکمیل پاسخ‌ها" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><span id="progressFill"></span></div>
      <div class="mission-stops" aria-hidden="true"><span>۱ · واژه‌یاب</span><span>۲ · آزمونک</span><span>۳ · کاشف واژه</span><span>۴ · پیوند</span><span>۵ · لقب‌ساز</span></div>
    </div>
    <div id="draftMessage" class="draft-note" hidden><span class="note-icon" style="background:var(--green)">✓</span><span>پاسخ‌های نیمه‌کارهٔ قبلی روی همین دستگاه بازیابی شد.</span></div>
    <div class="privacy-note"><span class="note-icon">✎</span><span>جواب‌ها را در همین صفحه وارد کن. اطلاعات فقط در همین دستگاه ذخیره می‌شود و جایی فرستاده نمی‌شود.</span></div>
    <form id="worksheetForm" novalidate>
      <div class="student-grid">
        <label class="field-wrap">نام دانش‌آموز<input class="text-field" name="studentName" type="text" maxlength="60" autocomplete="name" placeholder="نامت را بنویس" required></label>
        <label class="field-wrap">کلاس<input class="text-field" name="studentClass" type="text" maxlength="20" placeholder="مثلاً پنجم الف"></label>
        <label class="field-wrap">تاریخ<input class="text-field" name="studentDate" type="text" maxlength="20" placeholder="اختیاری"></label>
      </div>

      <section class="panel">
        <div class="section-head"><span class="step">۱</span><h2>سه‌گزینه‌ایِ سریع</h2><small>گزینهٔ دلخواهت را بزن.</small></div>
        <div class="quiz-grid">
          <fieldset class="quiz-card">
            <legend><span class="q-num">۱</span>چرا سرود ملّی آینهٔ ملّت است؟</legend>
            <div class="choice-list">
              <label class="choice-card"><input type="radio" name="q1" value="الف" required><span class="option-key">الف)</span><span class="choice-text">گذشته و آرزوهای مردم را بازتاب می‌دهد.</span></label>
              <label class="choice-card"><input type="radio" name="q1" value="ب"><span class="option-key">ب)</span><span class="choice-text">چون تصویر خواننده را نشان می‌دهد.</span></label>
              <label class="choice-card"><input type="radio" name="q1" value="پ"><span class="option-key">پ)</span><span class="choice-text">چون همیشه طولانی است.</span></label>
            </div>
          </fieldset>
          <fieldset class="quiz-card">
            <legend><span class="q-num">۲</span>«اهتزاز» یعنی چه؟</legend>
            <div class="choice-list">
              <label class="choice-card"><input type="radio" name="q2" value="الف" required><span class="option-key">الف)</span><span class="choice-text">تکان خوردن در باد</span></label>
              <label class="choice-card"><input type="radio" name="q2" value="ب"><span class="option-key">ب)</span><span class="choice-text">شکوه و بزرگی</span></label>
              <label class="choice-card"><input type="radio" name="q2" value="پ"><span class="option-key">پ)</span><span class="choice-text">ماندگاری</span></label>
            </div>
          </fieldset>
          <fieldset class="quiz-card">
            <legend><span class="q-num">۳</span>چرا سرودِ کوتاه می‌تواند دشوار باشد؟</legend>
            <div class="choice-list">
              <label class="choice-card"><input type="radio" name="q3" value="الف" required><span class="option-key">الف)</span><span class="choice-text">چون باید پیام‌های مهم را کوتاه و موزون گفت.</span></label>
              <label class="choice-card"><input type="radio" name="q3" value="ب"><span class="option-key">ب)</span><span class="choice-text">چون واژه‌ای در آن نیست.</span></label>
              <label class="choice-card"><input type="radio" name="q3" value="پ"><span class="option-key">پ)</span><span class="choice-text">چون موسیقی ندارد.</span></label>
            </div>
          </fieldset>
          <fieldset class="quiz-card bonus-question">
            <legend><span class="q-num">۴</span><span class="bonus-label">رمزِ احترام!</span> هنگام پخش سرود ملّی چه کنیم؟</legend>
            <div class="choice-list">
              <label class="choice-card"><input type="radio" name="q4" value="الف" required><span class="option-key">الف)</span><span class="choice-text">با دوستان بلند صحبت کنیم.</span></label>
              <label class="choice-card"><input type="radio" name="q4" value="ب"><span class="option-key">ب)</span><span class="choice-text">با احترام بایستیم و گوش بدهیم.</span></label>
              <label class="choice-card"><input type="radio" name="q4" value="پ"><span class="option-key">پ)</span><span class="choice-text">به بازی‌مان ادامه بدهیم.</span></label>
            </div>
          </fieldset>
        </div>
      </section>

      <section class="panel green">
        <div class="section-head"><span class="step">۲</span><h2>درست یا نادرست؟</h2><small>برای هر جمله یکی را انتخاب کن.</small></div>
        <div class="tf-grid">
          <fieldset class="tf-card"><legend>پرچم هر کشور، نشانهٔ استقلال آن کشور است.</legend><div class="tf-options"><label class="tf-option"><input type="radio" name="tf1" value="درست" required>درست</label><label class="tf-option"><input type="radio" name="tf1" value="نادرست">نادرست</label></div></fieldset>
          <fieldset class="tf-card"><legend>چون سرود ملّی کوتاه است، سرودنش آسان است.</legend><div class="tf-options"><label class="tf-option"><input type="radio" name="tf2" value="درست" required>درست</label><label class="tf-option"><input type="radio" name="tf2" value="نادرست">نادرست</label></div></fieldset>
          <fieldset class="tf-card"><legend>«پاینده و جاودان» آرزوی ماندگاری کشور است.</legend><div class="tf-options"><label class="tf-option"><input type="radio" name="tf3" value="درست" required>درست</label><label class="tf-option"><input type="radio" name="tf3" value="نادرست">نادرست</label></div></fieldset>
        </div>
      </section>

      <section class="panel orange">
        <div class="section-head"><span class="step">۳</span><h2>کارگاهِ واژه و صدا</h2><small>جواب کوتاه است.</small></div>
        <div class="build-grid">
          <label class="short-answer"><span><b>سازنده + ی = ؟</b></span><input class="short-field" name="build1" type="text" maxlength="24" autocomplete="off" placeholder="واژه را بنویس" required></label>
          <label class="short-answer"><span><b>پاینده + ی = ؟</b></span><input class="short-field" name="build2" type="text" maxlength="24" autocomplete="off" placeholder="واژه را بنویس" required></label>
          <label class="short-answer"><span><b>جاودانه + ی = ؟</b></span><input class="short-field" name="build3" type="text" maxlength="24" autocomplete="off" placeholder="واژه را بنویس" required></label>
        </div>
        <div class="sound-grid">
          <label class="sound-card"><span>از متن درس، یک واژه با صدای /ز/ پیدا کن:</span><input class="short-field" name="soundZ" type="text" maxlength="32" autocomplete="off" placeholder="نمونهٔ واژه" required></label>
          <label class="sound-card"><span>از متن درس، یک واژه با صدای /س/ پیدا کن:</span><input class="short-field" name="soundS" type="text" maxlength="32" autocomplete="off" placeholder="نمونهٔ واژه" required></label>
        </div>
      </section>

      <section class="panel violet">
        <div class="section-head"><span class="step">۴</span><h2>پیوندواژه‌ها را پیدا کن</h2><small>هر واژه را یک‌بار به کار ببر.</small></div>
        <div class="word-bank"><b>بانک واژه:</b><span>و</span><span>امّا</span><span>ولی</span><small>برای هر جمله یک گزینه انتخاب کن.</small></div>
        <div class="connector-grid">
          <label class="connector-card"><p>پرچم بالا رفت … سرود نواخته شد.</p><select class="select-field" name="link1" required><option value="">یک پیوندواژه انتخاب کن</option><option>و</option><option>امّا</option><option>ولی</option></select></label>
          <label class="connector-card"><p>سرود کوتاه است، … سرودنش آسان نیست.</p><select class="select-field" name="link2" required><option value="">یک پیوندواژه انتخاب کن</option><option>و</option><option>امّا</option><option>ولی</option></select></label>
          <label class="connector-card"><p>می‌خواستم همراه بخوانم، … واژه‌ها را بلد نبودم.</p><select class="select-field" name="link3" required><option value="">یک پیوندواژه انتخاب کن</option><option>و</option><option>امّا</option><option>ولی</option></select></label>
        </div>
      </section>

      <section class="panel coral">
        <div class="section-head"><span class="step">۵</span><h2>چالشِ اسمِ ابرقهرمانی!</h2><small>بخش بامزهٔ پایانی، نه انشا!</small></div>
        <div class="challenge-box">
          <div class="challenge-copy">
            <p>اگر سرود ملّی یک ابرقهرمان بود، چه لقبِ بامزه یا هیجان‌انگیزی برایش می‌ساختی؟ فقط ۲ تا ۴ واژه!</p>
            <fieldset class="mood-field"><legend class="field-wrap" style="display:block;margin:0 0 7px">وقتی سرود را می‌شنوی چه حسی داری؟</legend>
              <div class="mood-grid">
                <label class="mood-option"><input type="radio" name="mood" value="غرور 🏅" required><span class="mood-emoji">🏅</span>غرور</label>
                <label class="mood-option"><input type="radio" name="mood" value="شادی ✨"><span class="mood-emoji">✨</span>شادی</label>
                <label class="mood-option"><input type="radio" name="mood" value="هیجان ⚡"><span class="mood-emoji">⚡</span>هیجان</label>
                <label class="mood-option"><input type="radio" name="mood" value="آرامش 🌿"><span class="mood-emoji">🌿</span>آرامش</label>
              </div>
            </fieldset>
            <div class="title-row">
              <label class="field-wrap" for="heroTitle">لقب قهرمانیِ سرود من<input id="heroTitle" class="text-field" name="heroTitle" type="text" maxlength="50" autocomplete="off" placeholder="۲ تا ۴ واژه بنویس" required></label>
              <span id="heroTitleCount" class="word-count" aria-live="polite">۰ از ۴ واژه</span>
            </div>
            <p class="form-footnote" style="text-align:right;margin-bottom:0">مثلاً می‌توانی لقبی حماسی، خیال‌انگیز یا بامزه بسازی. فقط یک خط!</p>
          </div>
          <div class="write-icon" aria-hidden="true">✦</div>
        </div>
      </section>

      <div class="form-actions">
        <button class="btn btn-primary" type="submit">✓ ثبت جواب‌ها و دیدن برگهٔ من</button>
        <button class="btn btn-secondary" type="button" id="clearButton">پاک‌کردن و شروع دوباره</button>
      </div>
      <p class="form-footnote">اگر لازم شد، می‌توانی قبل از ثبت، پاسخ‌هایت را ویرایش کنی.</p>
    </form>
  </section>

  <section id="resultsScreen" class="results-screen" hidden aria-live="polite">
    <div class="result-hero">
      <div class="result-hero-copy"><span class="result-kicker">🍉 تبریک شب یلدا · مأموریت کامل شد · پروندهٔ ۶ 🍎</span><h1 id="resultGreeting">یلدات مبارک! برگهٔ پاسخ‌هایت آماده است.</h1><p>پاسخ‌ها بررسی شدند؛ برگهٔ رنگی‌ات را دانلود کن و برای آموزگارت بفرست.</p></div>
      <div class="score-stamp" aria-label="نشان امتیاز"><span>نشانِ ستاره‌ای</span><strong id="heroScore">۰</strong><small>از <b id="heroTotal">۱۳</b></small><i aria-hidden="true">★</i></div>
    </div>
    <div class="result-actions">
      <button class="btn btn-image" type="button" id="downloadPng">⬇ دانلود برگهٔ رنگی (PNG)</button>
      <button class="btn btn-yalda-audio" type="button" id="playYaldaAudio" hidden>▶ پخش دوبارهٔ آهنگ یلدا</button>
      <button class="btn btn-print" type="button" id="printButton">چاپ / ذخیره به PDF</button>
      <button class="btn btn-text" type="button" id="downloadText">دانلود نسخهٔ متنی</button>
      <button class="btn btn-secondary btn-small" type="button" id="editButton">بازگشت و ویرایش</button>
      <button class="btn btn-secondary btn-small" type="button" id="restartButton">شروع از نو</button>
    </div>
    <article id="reportCard" class="report-card">
      <div class="report-ribbon"><span>🍉 کارنامهٔ یلداییِ من 🍎</span><b>آمادهٔ فرستادن به آموزگار</b></div>
      <h2 id="reportTitle" class="report-title">برگهٔ پاسخ‌های من</h2>
      <div id="reportMeta" class="report-meta"></div>
      <div id="scoreSummary" class="score-summary"></div>
      <div id="reportGroups"></div>
      <footer class="report-footer"><span>مأموریت ۶ · سرود ملّی</span><span>تهیه و طراحی: {{AUTHOR}}</span><span class="mini-flag"><i></i><i></i><i></i></span></footer>
    </article>
    <p class="result-note">برگه روی همین دستگاه ساخته می‌شود؛ PNG یا PDF را دانلود کن و برای آموزگارت بفرست.</p>
  </section>
  <div id="yaldaConfetti" class="yalda-confetti" aria-hidden="true" hidden></div>
  {{YALDA_AUDIO_TAG}}
  <div id="toast" class="toast" role="status" hidden></div>
</main>
<script>
(() => {
  'use strict';
  const STORAGE_KEY = 'hakimestan-farsi-negaresh5-lesson6-draft-v1';
  const form = document.getElementById('worksheetForm');
  const formScreen = document.getElementById('formScreen');
  const resultsScreen = document.getElementById('resultsScreen');
  const titleInput = document.getElementById('heroTitle');
  const titleCount = document.getElementById('heroTitleCount');
  const toast = document.getElementById('toast');
  let lastReport = null;
  let toastTimer = null;
  const progressBar = document.getElementById('missionProgress');
  const progressFill = document.getElementById('progressFill');
  const progressText = document.getElementById('progressText');
  const progressPercent = document.getElementById('progressPercent');
  const yaldaConfetti = document.getElementById('yaldaConfetti');
  const yaldaSong = document.getElementById('yaldaSong');
  const playYaldaAudio = document.getElementById('playYaldaAudio');
  let confettiTimer = null;

  const mcqQuestions = [
    { field:'q1', prompt:'چرا سرود ملّی آینهٔ ملّت است؟', correct:'الف', options:{'الف':'گذشته و آرزوهای مردم را بازتاب می‌دهد.','ب':'چون تصویر خواننده را نشان می‌دهد.','پ':'چون همیشه طولانی است.'} },
    { field:'q2', prompt:'معنی «اهتزاز» چیست؟', correct:'الف', options:{'الف':'تکان خوردن در باد','ب':'شکوه و بزرگی','پ':'ماندگاری'} },
    { field:'q3', prompt:'چرا سرود کوتاه می‌تواند دشوار باشد؟', correct:'الف', options:{'الف':'باید پیام‌های مهم را کوتاه و موزون گفت.','ب':'چون واژه‌ای در آن نیست.','پ':'چون موسیقی ندارد.'} },
    { field:'q4', prompt:'هنگام پخش سرود ملّی، رفتارِ محترمانه کدام است؟', correct:'ب', options:{'الف':'با دوستان بلند صحبت کنیم.','ب':'با احترام بایستیم و گوش بدهیم.','پ':'به بازی‌مان ادامه بدهیم.'} }
  ];
  const tfQuestions = [
    { field:'tf1', prompt:'پرچم هر کشور، نشانهٔ استقلال آن کشور است.' },
    { field:'tf2', prompt:'چون سرود ملّی کوتاه است، سرودنش آسان است.' },
    { field:'tf3', prompt:'«پاینده و جاودان» آرزوی ماندگاری کشور است.' }
  ];
  const linkPrompts = [
    'پرچم بالا رفت ___ سرود نواخته شد.',
    'سرود کوتاه است، ___ سرودنش آسان نیست.',
    'می‌خواستم همراه بخوانم، ___ واژه‌ها را بلد نبودم.'
  ];

  function showToast(message) {
    toast.textContent = message;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toast.hidden = true; }, 3200);
  }
  function celebrateYalda() {
    window.clearTimeout(confettiTimer);
    yaldaConfetti.replaceChildren();
    const colors = ['#d94361','#f5c75e','#0d8b65','#ff8fa3','#8057c9','#ffffff'];
    const fruits = ['🍉','🍎','✨'];
    for (let i = 0; i < 48; i += 1) {
      const piece = document.createElement('i');
      piece.className = 'confetti-piece';
      piece.style.left = `${Math.random() * 100}%`;
      piece.style.animationDelay = `${Math.random() * .35}s`;
      piece.style.animationDuration = `${3 + Math.random() * 1.2}s`;
      piece.style.setProperty('--drift', `${Math.round((Math.random() - .5) * 210)}px`);
      piece.style.backgroundColor = colors[i % colors.length];
      if (i % 10 === 0) {
        piece.classList.add('fruit-confetti');
        piece.textContent = fruits[Math.floor(i / 10) % fruits.length];
      } else {
        piece.style.width = `${6 + Math.round(Math.random() * 8)}px`;
        piece.style.height = `${11 + Math.round(Math.random() * 15)}px`;
      }
      yaldaConfetti.appendChild(piece);
    }
    yaldaConfetti.hidden = false;
    confettiTimer = window.setTimeout(() => {
      yaldaConfetti.hidden = true;
      yaldaConfetti.replaceChildren();
    }, 6500);
  }
  function playYaldaSongFromGesture() {
    if (!yaldaSong || !yaldaSong.getAttribute('src')) {
      if (playYaldaAudio) playYaldaAudio.hidden = true;
      return;
    }
    playYaldaAudio.hidden = false;
    playYaldaAudio.textContent = '↻ پخش دوبارهٔ آهنگ یلدا';
    try {
      yaldaSong.currentTime = 0;
      const playback = yaldaSong.play();
      if (playback && typeof playback.catch === 'function') playback.catch(() => {
        playYaldaAudio.textContent = '▶ پخش آهنگ یلدا';
        showToast('اگر آهنگ خودکار شروع نشد، روی «پخش آهنگ یلدا» بزن.');
      });
    } catch (_) {
      playYaldaAudio.textContent = '▶ پخش آهنگ یلدا';
      showToast('برای پخش آهنگ، دکمهٔ «پخش آهنگ یلدا» را بزن.');
    }
  }
  function replayYaldaSong() {
    if (!yaldaSong || !yaldaSong.getAttribute('src')) return;
    try { yaldaSong.currentTime = 0; } catch (_) {}
    const playback = yaldaSong.play();
    if (playback && typeof playback.catch === 'function') playback.catch(() => showToast('پخش آهنگ به اجازهٔ مرورگر نیاز دارد.'));
  }
  function updateProgress() {
    const seenGroups = new Set();
    let total = 0;
    let completed = 0;
    for (const control of form.querySelectorAll('[required]')) {
      if (control.type === 'radio') {
        if (seenGroups.has(control.name)) continue;
        seenGroups.add(control.name);
        total += 1;
        if (radioValue(control.name)) completed += 1;
      } else {
        total += 1;
        const hasValue = String(control.value || '').trim().length > 0;
        if (hasValue && !control.validity.customError) completed += 1;
      }
    }
    const percent = total ? Math.round(completed / total * 100) : 0;
    const format = value => new Intl.NumberFormat('fa-IR').format(value);
    progressText.textContent = `${format(completed)} از ${format(total)} بخش تکمیل شده`;
    progressPercent.textContent = `${format(percent)}٪`;
    progressBar.setAttribute('aria-valuenow',String(percent));
    progressFill.style.width = `${percent}%`;
  }
  function countWords(value) {
    const clean = String(value || '').trim();
    return clean ? clean.split(/\s+/u).filter(Boolean).length : 0;
  }
  function updateTitleCount() {
    const n = countWords(titleInput.value);
    titleCount.textContent = `${new Intl.NumberFormat('fa-IR').format(n)} از ۴ واژه`;
    if (n > 4) titleInput.setCustomValidity('لقب را در چهار واژه یا کمتر بنویس.');
    else if (n === 1) titleInput.setCustomValidity('یک واژهٔ دیگر اضافه کن تا لقب دو واژه‌ای شود.');
    else titleInput.setCustomValidity('');
  }
  function saveDraft() {
    try {
      const values = Object.fromEntries(new FormData(form).entries());
      localStorage.setItem(STORAGE_KEY, JSON.stringify(values));
    } catch (_) { /* Private browsing may disable local storage; the form still works. */ }
  }
  function restoreDraft() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw);
      for (const element of form.elements) {
        if (!element.name || !(element.name in saved)) continue;
        if (element.type === 'radio') element.checked = saved[element.name] === element.value;
        else element.value = saved[element.name];
      }
      document.getElementById('draftMessage').hidden = false;
    } catch (_) { /* Ignore an unavailable or invalid saved draft. */ }
    updateTitleCount();
  }
  function radioValue(name) {
    return form.querySelector(`input[name="${name}"]:checked`)?.value || '';
  }
  function textValue(name) {
    return String(form.elements.namedItem(name)?.value || '').trim();
  }
  const STATUS_LABELS = {
    correct:'درست ✓', incorrect:'نادرست ✕',
    'self-check':'خودسنجی با متن درس', creative:'پاسخ خلاقانه؛ جواب واحد ندارد'
  };
  function normalizeAnswer(value) {
    return String(value ?? '').normalize('NFKC').toLowerCase()
      .replace(/[\u064B-\u065F\u0670\u0640]/gu,'')
      .replace(/[يى]/gu,'ی').replace(/ك/gu,'ک')
      .replace(/[\u200c\u200d\s،؛:؟,.!?()]/gu,'');
  }
  function gradedItem(question, answer, actual, expected, correctAnswer) {
    const correct = normalizeAnswer(actual) === normalizeAnswer(expected);
    return { question, answer, status:correct ? 'correct' : 'incorrect', correctAnswer:correct ? '' : correctAnswer };
  }
  function makeReport() {
    const mcq = mcqQuestions.map((q, index) => {
      const value = radioValue(q.field);
      const right = q.correct;
      return gradedItem(`${index + 1}. ${q.prompt}`, value ? `${value}) ${q.options[value]}` : '—', value, right, `${right}) ${q.options[right]}`);
    });
    const tfAnswers = ['درست','نادرست','درست'];
    const tf = tfQuestions.map((q, index) => {
      const value = radioValue(q.field);
      return gradedItem(`${index + 1}. ${q.prompt}`, value || '—', value, tfAnswers[index], tfAnswers[index]);
    });
    const buildTasks = [
      { field:'build1', question:'سازنده + ی', expected:'سازندگی' },
      { field:'build2', question:'پاینده + ی', expected:'پایندگی' },
      { field:'build3', question:'جاودانه + ی', expected:'جاودانگی' }
    ];
    const vocab = buildTasks.map(task => {
      const value = textValue(task.field);
      return gradedItem(task.question, value || '—', value, task.expected, task.expected);
    });
    vocab.push(
      { question:'یک واژه با یکی از شکل‌های صدای /ز/', answer:textValue('soundZ') || '—', status:'self-check', correctAnswer:'' },
      { question:'یک واژه با یکی از شکل‌های صدای /س/', answer:textValue('soundS') || '—', status:'self-check', correctAnswer:'' }
    );
    const selectedLinks = [1,2,3].map(i => textValue(`link${i}`));
    const contrastWordsUsedOnce = selectedLinks.slice(1).includes('امّا') && selectedLinks.slice(1).includes('ولی');
    const linkers = linkPrompts.map((prompt, i) => {
      const selected = selectedLinks[i];
      const answer = selected ? prompt.replace('___', selected) : '—';
      const correct = i === 0
        ? selected === 'و'
        : contrastWordsUsedOnce && (selected === 'امّا' || selected === 'ولی');
      const correctAnswer = i === 0
        ? 'پرچم بالا رفت و سرود نواخته شد.'
        : 'در دو جملهٔ پایانی، «امّا» و «ولی» را هرکدام یک‌بار به‌کار ببر؛ جایشان می‌تواند عوض شود.';
      return { question:`جملهٔ ${i + 1}`, answer, status:correct ? 'correct' : 'incorrect', correctAnswer:correct ? '' : correctAnswer };
    });
    const creative = [
      { question:'حسّ من هنگام شنیدن سرود', answer:radioValue('mood') || '—', status:'creative', correctAnswer:'' },
      { question:'لقب ابرقهرمانیِ سرود', answer:textValue('heroTitle') || '—', status:'creative', correctAnswer:'' }
    ];
    const groups = [
      { title:'۱ · سه‌گزینه‌ایِ سریع', items:mcq },
      { title:'۲ · درست یا نادرست', items:tf },
      { title:'۳ · کارگاهِ واژه و صدا', items:vocab },
      { title:'۴ · پیوندواژه‌ها', items:linkers },
      { title:'۵ · چالشِ اسمِ ابرقهرمانی', items:creative }
    ];
    const graded = groups.flatMap(group => group.items).filter(item => item.status === 'correct' || item.status === 'incorrect');
    return {
      name:textValue('studentName') || 'دانش‌آموز',
      className:textValue('studentClass') || '—',
      date:textValue('studentDate') || new Intl.DateTimeFormat('fa-IR').format(new Date()),
      score:graded.filter(item => item.status === 'correct').length,
      total:graded.length,
      groups
    };
  }
  function addText(parent, tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    element.textContent = text;
    parent.appendChild(element);
    return element;
  }
  function renderReport(report) {
    const number = new Intl.NumberFormat('fa-IR');
    document.getElementById('resultGreeting').textContent = `یلدات مبارک، ${report.name}!`;
    document.getElementById('heroScore').textContent = number.format(report.score);
    document.getElementById('heroTotal').textContent = number.format(report.total);
    document.getElementById('reportTitle').textContent = `کارنامهٔ یلداییِ ${report.name}`;
    const meta = document.getElementById('reportMeta');
    meta.replaceChildren();
    addText(meta,'span','',`نام: ${report.name}`);
    addText(meta,'span','',`کلاس: ${report.className}`);
    addText(meta,'span','',`تاریخ: ${report.date}`);
    const summary = document.getElementById('scoreSummary');
    summary.replaceChildren();
    const scoreCore = document.createElement('div');
    scoreCore.className = 'score-core';
    addText(scoreCore,'span','score-star','★');
    const scoreNumbers = document.createElement('div');
    scoreNumbers.className = 'score-numbers';
    addText(scoreNumbers,'small','', 'امتیاز تمرین‌های نمره‌دار');
    addText(scoreNumbers,'strong','',`${number.format(report.score)} از ${number.format(report.total)}`);
    scoreCore.appendChild(scoreNumbers);
    summary.appendChild(scoreCore);
    const scoreMessage = document.createElement('div');
    scoreMessage.className = 'score-message';
    const encouragement = report.score === report.total
      ? 'آفرین! همهٔ پاسخ‌های نمره‌دار درست است.'
      : report.score >= Math.ceil(report.total * .7)
        ? 'خیلی خوبه؛ پاسخ‌های «نادرست» را یک‌بار دیگر ببین.'
        : 'اشکالی ندارد؛ پاسخ‌های نشان‌دار را مرور کن و دوباره تمرین کن.';
    addText(scoreMessage,'p','',encouragement);
    const meter = document.createElement('div');
    meter.className = 'score-meter';
    meter.setAttribute('role','img');
    meter.setAttribute('aria-label',`امتیاز ${number.format(report.score)} از ${number.format(report.total)}`);
    const fill = document.createElement('span');
    fill.style.width = `${report.total ? Math.round(report.score / report.total * 100) : 0}%`;
    meter.appendChild(fill);
    scoreMessage.appendChild(meter);
    addText(scoreMessage,'small','score-footnote','واژه‌های خودسنجی را با متن درس بسنج؛ چالش آخر جواب واحد ندارد.');
    summary.append(scoreCore,scoreMessage);
    const container = document.getElementById('reportGroups');
    container.replaceChildren();
    for (const group of report.groups) {
      const section = document.createElement('section');
      section.className = 'report-group';
      addText(section,'h3','',group.title);
      for (const item of group.items) {
        const row = document.createElement('div');
        row.className = `report-row ${item.status}`;
        addText(row,'div','report-question',item.question);
        addText(row,'div','report-answer',item.answer);
        addText(row,'span',`report-status ${item.status}`,STATUS_LABELS[item.status]);
        if (item.status === 'incorrect' && item.correctAnswer) {
          addText(row,'div','report-correction',`پاسخ درست: ${item.correctAnswer}`);
        } else if (item.status === 'self-check') {
          addText(row,'div','report-hint','واژه‌ات را در متن درس پیدا کن و شکل نوشتاری‌اش را بررسی کن.');
        }
        section.appendChild(row);
      }
      container.appendChild(section);
    }
  }
  function reportText(report) {
    const number = new Intl.NumberFormat('fa-IR');
    const lines = [
      '🍉 کارنامهٔ یلداییِ «سرود ملّی» 🍎',
      'شب یلدا مبارک · فارسی و نگارش پنجم · درس ششم',
      `نام: ${report.name}    |    کلاس: ${report.className}    |    تاریخ: ${report.date}`,
      `🏅 امتیاز تمرین‌های خودکار: ${number.format(report.score)} از ${number.format(report.total)}`,
      'این برگه را برای آموزگارت بفرست؛ خودکار ارسال نمی‌شود.',
      ''
    ];
    for (const group of report.groups) {
      lines.push(group.title);
      for (const item of group.items) {
        lines.push(`${item.question}\nپاسخ: ${item.answer}\nوضعیت: ${STATUS_LABELS[item.status]}`);
        if (item.status === 'incorrect' && item.correctAnswer) lines.push(`پاسخ درست: ${item.correctAnswer}`);
        if (item.status === 'self-check') lines.push('خودسنجی: واژه را با متن درس بررسی کن.');
      }
      lines.push('');
    }
    lines.push(`تهیه و طراحی: {{AUTHOR}}`);
    return lines.join('\n');
  }
  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }
  function wrapCanvasText(ctx, text, maxWidth, font) {
    ctx.font = font;
    ctx.direction = 'rtl';
    const words = String(text || '').replace(/\s+/gu,' ').trim().split(' ').filter(Boolean);
    if (!words.length) return [''];
    const lines = [];
    let line = '';
    for (const word of words) {
      const next = line ? `${line} ${word}` : word;
      if (line && ctx.measureText(next).width > maxWidth) {
        lines.push(line);
        line = word;
      } else line = next;
    }
    if (line) lines.push(line);
    return lines;
  }
  function roundedRect(ctx,x,y,w,h,r,fill,stroke) {
    const rr = Math.min(r,w/2,h/2);
    ctx.beginPath();
    ctx.moveTo(x+rr,y); ctx.arcTo(x+w,y,x+w,y+h,rr); ctx.arcTo(x+w,y+h,x,y+h,rr);
    ctx.arcTo(x,y+h,x,y,rr); ctx.arcTo(x,y,x+w,y,rr); ctx.closePath();
    if (fill) { ctx.fillStyle=fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle=stroke; ctx.lineWidth=1.5; ctx.stroke(); }
  }
  async function downloadReportPng() {
    if (!lastReport) return;
    await document.fonts.ready;
    await document.fonts.load('700 24px Vaziri');
    await document.fonts.load('400 42px Lalezar');
    const width=1200, scale=1.5, pad=60, inner=width-pad*2;
    const measure=document.createElement('canvas').getContext('2d');
    const questionFont='600 20px Vaziri';
    const answerFont='700 23px Vaziri';
    const statusFont='700 18px Vaziri';
    const hintFont='600 17px Vaziri';
    const layout=[];
    let height=390;
    for (const group of lastReport.groups) {
      height+=60;
      const rows=[];
      for (const item of group.items) {
        const qLines=wrapCanvasText(measure,item.question,inner-58,questionFont);
        const aLines=wrapCanvasText(measure,`پاسخ: ${item.answer}`,inner-58,answerFont);
        const hint=item.status==='incorrect' && item.correctAnswer
          ? `پاسخ درست: ${item.correctAnswer}`
          : item.status==='self-check' ? 'خودسنجی: واژه را با متن درس بررسی کن.' : '';
        const hintLines=hint ? wrapCanvasText(measure,hint,inner-58,hintFont) : [];
        const rowHeight=Math.max(116,22+qLines.length*30+8+aLines.length*35+9+30+(hintLines.length?7+hintLines.length*25:0)+18);
        rows.push({item,qLines,aLines,hintLines,rowHeight});
        height+=rowHeight+12;
      }
      layout.push({group,rows});
      height+=8;
    }
    height+=74;
    const canvas=document.createElement('canvas');
    canvas.width=width*scale; canvas.height=height*scale;
    const ctx=canvas.getContext('2d');
    ctx.scale(scale,scale);
    const color={
      correct:{bg:'#f0fff6',stripe:'#20a875',pill:'#1c9b6a'},
      incorrect:{bg:'#fff3f0',stripe:'#e9635c',pill:'#df554e'},
      'self-check':{bg:'#fffaf0',stripe:'#edb443',pill:'#f9e6ad'},
      creative:{bg:'#f8f5ff',stripe:'#8c6ddd',pill:'#e8dfff'}
    };
    const groupColors=['#4267f5','#16a974','#ff9f43','#7957df','#f05273'];
    ctx.fillStyle='#fff3ec'; ctx.fillRect(0,0,width,height);
    ctx.fillStyle='rgba(217,67,97,.11)'; ctx.beginPath(); ctx.arc(55,120,115,0,Math.PI*2); ctx.fill();
    ctx.fillStyle='rgba(13,139,101,.11)'; ctx.beginPath(); ctx.arc(width-45,height-100,150,0,Math.PI*2); ctx.fill();
    roundedRect(ctx,26,26,width-52,height-52,30,'#fffdf8','#f0dfe2');
    const grad=ctx.createLinearGradient(width,45,35,225);
    grad.addColorStop(0,'#0d8b65'); grad.addColorStop(.48,'#c43b5c'); grad.addColorStop(1,'#542349');
    roundedRect(ctx,48,48,width-96,170,28,grad,null);
    ctx.fillStyle='rgba(255,255,255,.15)';
    for (const [x,y,r] of [[110,91,5],[170,174,4],[1038,85,5],[1090,171,4],[968,60,3]]) { ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fill(); }
    ctx.direction='rtl'; ctx.textBaseline='top'; ctx.textAlign='center';
    ctx.font='400 43px Lalezar,Vaziri,sans-serif'; ctx.fillStyle='#fff';
    ctx.fillText('کارنامهٔ یلداییِ سرود ملّی',width/2,72);
    ctx.font='700 21px Vaziri'; ctx.fillStyle='rgba(255,255,255,.96)';
    ctx.fillText('شب یلدا مبارک · فارسی و نگارش پنجم',width/2,133);
    roundedRect(ctx,width/2-126,173,252,28,14,'rgba(255,255,255,.17)','rgba(255,255,255,.4)');
    ctx.font='700 15px Vaziri'; ctx.fillStyle='#fff'; ctx.fillText('آمادهٔ فرستادن به آموزگار',width/2,178);
    roundedRect(ctx,pad,234,inner,48,14,'#f2f4ff','#e0e4f3');
    ctx.textAlign='right'; ctx.textBaseline='middle'; ctx.font='700 18px Vaziri'; ctx.fillStyle='#394969';
    ctx.fillText(`نام: ${lastReport.name}   ·   کلاس: ${lastReport.className}   ·   تاریخ: ${lastReport.date}`,width-pad-19,258);
    roundedRect(ctx,pad,294,inner,67,16,'#effbf4','#cee9d8');
    ctx.textAlign='right'; ctx.textBaseline='top'; ctx.font='700 22px Vaziri'; ctx.fillStyle='#176b55';
    ctx.fillText(`امتیاز تمرین‌های خودکار: ${new Intl.NumberFormat('fa-IR').format(lastReport.score)} از ${new Intl.NumberFormat('fa-IR').format(lastReport.total)}`,width-pad-22,303);
    const percent=lastReport.total?Math.round(lastReport.score/lastReport.total*100):0;
    roundedRect(ctx,pad+22,339,inner-44,10,6,'#fff','#d5e8db');
    const scoreGrad=ctx.createLinearGradient(pad+22,0,width-pad-22,0);
    scoreGrad.addColorStop(0,'#ffb346'); scoreGrad.addColorStop(.45,'#7957df'); scoreGrad.addColorStop(1,'#16a974');
    roundedRect(ctx,pad+22,339,(inner-44)*percent/100,10,6,scoreGrad,null);
    let y=378;
    for (let gi=0;gi<layout.length;gi++) {
      const block=layout[gi];
      roundedRect(ctx,pad,y,inner,42,13,groupColors[gi],null);
      ctx.textAlign='right'; ctx.direction='rtl'; ctx.textBaseline='middle'; ctx.font='700 22px Vaziri'; ctx.fillStyle='#fff';
      ctx.fillText(block.group.title,width-pad-18,y+21);
      y+=53;
      for (const row of block.rows) {
        const colors=color[row.item.status];
        roundedRect(ctx,pad,y,inner,row.rowHeight,15,colors.bg,'#e4e8f0');
        roundedRect(ctx,width-pad-9,y+11,6,row.rowHeight-22,3,colors.stripe,null);
        ctx.textAlign='right'; ctx.direction='rtl'; ctx.textBaseline='top';
        ctx.font=questionFont; ctx.fillStyle='#687990';
        let qy=y+13;
        for (const line of row.qLines) { ctx.fillText(line,width-pad-25,qy); qy+=30; }
        ctx.font=answerFont; ctx.fillStyle='#243c5b';
        let ay=qy+4;
        for (const line of row.aLines) { ctx.fillText(line,width-pad-25,ay); ay+=35; }
        const status=STATUS_LABELS[row.item.status];
        ctx.font=statusFont;
        const pillWidth=Math.min(inner-50,measure.measureText(status).width+28);
        const pillX=width-pad-25-pillWidth;
        const pillY=ay+2;
        roundedRect(ctx,pillX,pillY,pillWidth,29,15,colors.pill,null);
        ctx.textAlign='center'; ctx.textBaseline='middle';
        ctx.fillStyle=row.item.status==='self-check'||row.item.status==='creative'?'#584379':'#fff';
        ctx.fillText(status,pillX+pillWidth/2,pillY+15);
        let hy=pillY+36;
        ctx.textAlign='right'; ctx.textBaseline='top'; ctx.font=hintFont;
        ctx.fillStyle=row.item.status==='incorrect'?'#a3433b':'#795d1d';
        for (const line of row.hintLines) { ctx.fillText(line,width-pad-25,hy); hy+=25; }
        y+=row.rowHeight+12;
      }
      y+=5;
    }
    ctx.textAlign='center'; ctx.direction='rtl'; ctx.textBaseline='top'; ctx.font='600 17px Vaziri'; ctx.fillStyle='#64748b';
    ctx.fillText('گزارش روی همین دستگاه ساخته شده است؛ آن را دانلود کن و برای آموزگارت بفرست.',width/2,height-67);
    canvas.toBlob(blob => {
      if (!blob) { showToast('ساخت تصویر ممکن نشد؛ از دکمهٔ چاپ یا نسخهٔ متنی استفاده کن.'); return; }
      downloadBlob(blob,'lesson6-answers.png');
      showToast('برگهٔ رنگیِ پاسخ‌ها دانلود شد!');
    },'image/png');
  }

  function resetAll() {
    if (!window.confirm('همهٔ جواب‌ها پاک شوند و از نو شروع کنیم؟')) return;
    form.reset();
    try { localStorage.removeItem(STORAGE_KEY); } catch (_) {}
    document.getElementById('draftMessage').hidden=true;
    resultsScreen.hidden=true;
    formScreen.hidden=false;
    lastReport=null;
    updateTitleCount();
    updateProgress();
    window.scrollTo({top:0,behavior:'smooth'});
    showToast('برگه پاک شد؛ از اول شروع کن!');
  }

  form.addEventListener('input',() => { updateTitleCount(); updateProgress(); saveDraft(); });
  form.addEventListener('change',() => { updateProgress(); saveDraft(); });
  form.addEventListener('submit',event => {
    event.preventDefault();
    updateTitleCount();
    updateProgress();
    if (!form.reportValidity()) return;
    lastReport=makeReport();
    renderReport(lastReport);
    formScreen.hidden=true;
    resultsScreen.hidden=false;
    celebrateYalda();
    playYaldaSongFromGesture();
    window.scrollTo({top:0,behavior:'smooth'});
  });
  titleInput.addEventListener('input',updateTitleCount);
  document.getElementById('editButton').addEventListener('click',() => {
    resultsScreen.hidden=true; formScreen.hidden=false;
    window.scrollTo({top:0,behavior:'smooth'});
  });
  document.getElementById('clearButton').addEventListener('click',resetAll);
  document.getElementById('restartButton').addEventListener('click',resetAll);
  document.getElementById('printButton').addEventListener('click',() => window.print());
  playYaldaAudio.addEventListener('click',replayYaldaSong);
  document.getElementById('downloadPng').addEventListener('click',downloadReportPng);
  document.getElementById('downloadText').addEventListener('click',() => {
    if (!lastReport) return;
    downloadBlob(new Blob(['\ufeff',reportText(lastReport)],{type:'text/plain;charset=utf-8'}),'lesson6-answers.txt');
    showToast('نسخهٔ متنی دانلود شد!');
  });
  restoreDraft();
  updateTitleCount();
  updateProgress();
})();
</script>
</body>
</html>
'''


def embedded_font(path: Path) -> str:
    return base64.b64encode(path.read_bytes()).decode("ascii")


def build(output: Path, audio_path: Path | None = None) -> None:
    vazir = embedded_font(ROOT / "assets" / "fonts" / "vazirmatn-100-900.woff2")
    lalezar = embedded_font(ROOT / "assets" / "fonts" / "lalezar-400.woff2")
    author = AUTHOR.replace("</", "<\\/")
    if audio_path is None and DEFAULT_AUDIO.is_file():
        audio_path = DEFAULT_AUDIO
    audio_tag = ""
    if audio_path is not None:
        if not audio_path.is_file():
            raise FileNotFoundError(f"Yalda audio clip not found: {audio_path}")
        mime_type = mimetypes.guess_type(audio_path.name)[0] or "audio/mpeg"
        if not mime_type.startswith("audio/"):
            raise ValueError("Pass an audio file after converting/trimming the source clip")
        audio_data = base64.b64encode(audio_path.read_bytes()).decode("ascii")
        audio_tag = (f'<audio id="yaldaSong" preload="auto" playsinline hidden '
                     f'src="data:{mime_type};base64,{audio_data}"></audio>')
    rendered = (HTML.replace("{{VZ_FONT}}", vazir)
                .replace("{{LALEZAR_FONT}}", lalezar)
                .replace("{{AUTHOR}}", author)
                .replace("{{YALDA_AUDIO_TAG}}", audio_tag))
    if any(marker in rendered for marker in ("{{VZ_FONT}}", "{{LALEZAR_FONT}}", "{{AUTHOR}}", "{{YALDA_AUDIO_TAG}}")):
        raise ValueError("An HTML template marker was not replaced")
    if "https://" in rendered or "http://" in rendered:
        raise ValueError("Interactive worksheet must remain fully offline")
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(rendered, encoding="utf-8")
    print(f"Wrote interactive HTML: {output} ({output.stat().st_size / 1_000_000:.2f} MB)")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, default=DEFAULT_OUT)
    parser.add_argument("--audio", type=Path, default=None, help="optional trimmed Yalda audio file to embed for offline playback")
    args = parser.parse_args()
    build(args.output.resolve(), args.audio.resolve() if args.audio else None)


if __name__ == "__main__":
    main()
