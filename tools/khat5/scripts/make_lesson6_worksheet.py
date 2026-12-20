#!/usr/bin/env python3
"""Create a colorful one-page, print-ready Grade 5 Farsi/Writing lesson 6 worksheet."""
from __future__ import annotations

import argparse
import base64
import json
import os
import shutil
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
OUT_DIR = ROOT / "drive"
HTML_OUT = OUT_DIR / "worksheet-farsi-negaresh-grade5-lesson6-print.html"
PDF_OUT = OUT_DIR / "worksheet-farsi-negaresh-grade5-lesson6.pdf"
AUTHOR = "مهدی شریفیان"

HTML = r'''<!doctype html>
<html lang="fa" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="description" content="کاربرگ یک‌صفحه‌ای فارسی و نگارش پنجم، درس ششم: سرود ملّی؛ پاسخ‌ها در دفتر نوشته می‌شوند.">
<title>کاربرگ فارسی و نگارش پنجم | درس ششم: سرود ملّی</title>
<style>
@font-face { font-family: Vaziri; src: url(data:font/woff2;base64,{{VZ_FONT}}) format('woff2'); font-weight: 100 900; }
@font-face { font-family: Lalezar; src: url(data:font/woff2;base64,{{LALEZAR_FONT}}) format('woff2'); font-weight: 400; }
:root {
  --navy:#173557; --blue:#3478bf; --teal:#0b827b; --green:#23936a;
  --coral:#ed6c63; --orange:#ef9a3d; --gold:#e4b642; --ink:#20334d;
  --muted:#60758b; --paper:#fffdf8; --line:#dce5ed;
}
* { box-sizing:border-box; }
html,body { margin:0; padding:0; background:#e8eef5; color:var(--ink); font-family:Vaziri,Tahoma,sans-serif; }
body { direction:rtl; -webkit-print-color-adjust:exact; print-color-adjust:exact; }
@page { size:A4; margin:0; }
.sheet {
  width:210mm; height:297mm; margin:12px auto; padding:7.5mm 10mm 6mm;
  display:flex; flex-direction:column; gap:2.2mm; position:relative; overflow:hidden;
  background:
    radial-gradient(circle at 2% 13%,rgba(52,120,191,.07) 0 18mm,transparent 18.3mm),
    radial-gradient(circle at 97% 89%,rgba(35,147,106,.08) 0 20mm,transparent 20.3mm),
    var(--paper);
  box-shadow:0 10px 35px rgba(23,53,87,.14); border:1px solid #dfe8ef;
}
.topbar { min-height:9mm; height:9mm; display:flex; align-items:center; justify-content:space-between; gap:4mm; }
.brand { display:flex; align-items:center; gap:2.4mm; }
.brand-mark { width:8mm; height:8mm; flex:0 0 8mm; border-radius:2.6mm; display:grid; place-items:center; color:#fff; background:linear-gradient(135deg,var(--teal),var(--blue)); box-shadow:0 2px 0 rgba(15,58,89,.17); }
.brand-mark svg { width:5.5mm; height:5.5mm; }
.brand-copy { line-height:1.18; }
.brand-copy b { display:block; font-size:9pt; color:var(--navy); font-weight:900; }
.brand-copy small { display:block; margin-top:.5mm; font-size:7.6pt; color:var(--muted); }
.lesson-chip { display:flex; align-items:center; gap:1.5mm; padding:1mm 2.8mm; border:1px solid #c9e9da; border-radius:99px; color:var(--teal); background:#e7f5ef; font-size:8pt; font-weight:900; white-space:nowrap; }
.lesson-chip strong { font:400 13pt/1 Lalezar,Vaziri,sans-serif; color:var(--coral); }
.hero { height:26mm; min-height:26mm; padding:3mm 4.5mm; border-radius:4.5mm; display:flex; align-items:center; justify-content:space-between; position:relative; overflow:hidden; color:#fff; background:linear-gradient(110deg,#164b6b 0%,#127c7b 57%,#42a47b 100%); }
.hero:after { content:''; position:absolute; width:52mm; height:52mm; border:1px solid rgba(255,255,255,.19); border-radius:50%; left:-15mm; top:-27mm; }
.hero-copy { position:relative; z-index:1; }
.hero-kicker { display:inline-block; padding:.5mm 2mm; border:1px solid rgba(255,255,255,.42); border-radius:99px; background:rgba(255,255,255,.12); font-size:7.6pt; font-weight:800; }
.hero h1 { margin:1mm 0 .3mm; font:400 23pt/1.08 Lalezar,Vaziri,sans-serif; }
.hero p { margin:0; color:rgba(255,255,255,.93); font-size:8.6pt; font-weight:650; }
.hero-art { width:43mm; height:22mm; flex:0 0 43mm; z-index:1; }
.studentline { min-height:7.5mm; height:7.5mm; display:flex; align-items:center; gap:1.8mm; padding:0 2.7mm; border:1px dashed #c8d5e3; border-radius:2.8mm; background:rgba(255,255,255,.88); color:var(--navy); font-size:8.5pt; font-weight:850; }
.blank { display:inline-block; height:4.4mm; border-bottom:1px solid #91a4b7; }
.student-name { flex:1; min-width:30mm; }
.student-class { width:21mm; }
.student-date { width:21mm; }
.notebook-note { min-height:7.5mm; display:flex; align-items:center; gap:2mm; padding:1mm 2.7mm; border:1px solid #f1ddb1; border-radius:2.7mm; color:#725522; background:linear-gradient(100deg,#fff8e4,#fffdf5); font-size:9pt; font-weight:800; }
.note-icon { width:5mm; height:5mm; flex:0 0 5mm; display:grid; place-items:center; border-radius:50%; color:#fff; background:var(--orange); font-size:9pt; }
 .module { padding:2.5mm 2.7mm; border:1px solid #e1e8ef; border-radius:3.4mm; background:rgba(255,255,255,.96); }
.module.mcq { border-right:3px solid var(--blue); background:linear-gradient(110deg,#f3f9ff,#fff); }
.module.tf { border-right:3px solid var(--green); background:linear-gradient(110deg,#f0faf4,#fff); }
.module.vocab { border-right:3px solid var(--orange); background:linear-gradient(110deg,#fff8ed,#fff); }
.module.linkers { border-right:3px solid #8c6dd7; background:linear-gradient(110deg,#f8f4ff,#fff); }
.module.writing { border-right:3px solid var(--coral); background:linear-gradient(110deg,#fff2ef,#fff); }
.module-head { display:flex; align-items:center; gap:1.7mm; min-height:5.3mm; margin-bottom:1.8mm; }
.num-badge { width:5.3mm; height:5.3mm; flex:0 0 5.3mm; display:grid; place-items:center; border-radius:50%; color:#fff; background:var(--blue); font-size:7pt; font-weight:900; }
.tf .num-badge { background:var(--green); }
.vocab .num-badge { background:var(--orange); }
.linkers .num-badge { background:#8c6dd7; }
.writing .num-badge { background:var(--coral); }
.module-head h2 { margin:0; color:var(--navy); font:400 12.5pt/1 Lalezar,Vaziri,sans-serif; }
.module-head small { margin-inline-start:auto; color:var(--muted); font-size:8pt; font-weight:750; white-space:nowrap; }
.quiz-grid { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:1.6mm; }
.quiz-card { min-height:32mm; padding:2.2mm 2.2mm; border:1px solid #d9e6f1; border-radius:2.5mm; background:#fff; }
.quiz-q { display:flex; align-items:flex-start; gap:1mm; margin:0 0 1mm; color:#29445f; font-size:9pt; line-height:1.48; font-weight:900; }
.quiz-q b { color:var(--blue); white-space:nowrap; }
.opts { display:grid; gap:.55mm; }
.opt { display:flex; gap:.8mm; align-items:flex-start; color:#50647a; font-size:8.2pt; line-height:1.45; }
.opt strong { min-width:3.6mm; color:#b16e2f; font-weight:900; }
.tf-grid { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:1.5mm; }
.tf-card { min-height:18.5mm; padding:2.2mm 2.1mm; border:1px solid #d9ece1; border-radius:2.5mm; background:#fff; display:flex; flex-direction:column; justify-content:space-between; gap:1.5mm; }
.tf-card p { margin:0; color:#40586d; font-size:8.7pt; line-height:1.5; font-weight:750; }
.tf-pair { display:flex; gap:1mm; color:#527467; font-size:7.6pt; font-weight:800; }
.tf-pair span { padding:.35mm 1.4mm; border-radius:99px; background:#eef8f1; border:1px solid #d7eadf; }
.build-row { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:1.4mm; margin-bottom:1.2mm; }
.build-item { min-height:9.5mm; display:flex; align-items:center; justify-content:center; gap:1mm; padding:0 1.2mm; border:1px solid #f1dfc6; border-radius:2mm; background:#fff; color:#4a5261; font-size:8.5pt; font-weight:850; }
.build-item b { white-space:nowrap; color:#906021; }
.sound-strip { display:flex; align-items:center; justify-content:space-between; gap:2mm; min-height:9.5mm; padding:1.6mm 1.8mm; border-radius:2mm; background:#fff; border:1px solid #e9e3da; color:#596b7f; font-size:8.5pt; font-weight:750; }
.sound-strip b { color:#bd6f39; }
.sound-strip .mini-note { color:#738397; font-size:7.5pt; font-weight:700; }
.linker-top { display:flex; align-items:center; gap:1.2mm; margin-bottom:1.2mm; color:#5d5580; font-size:8pt; font-weight:800; }
.linker-top strong { margin-inline-end:.4mm; }
.link-pill { display:inline-grid; place-items:center; min-width:7mm; min-height:5mm; padding:0 1.4mm; border-radius:1.5mm; color:#fff; background:#8c6dd7; font:400 10pt/1 Lalezar,Vaziri,sans-serif; }
.link-pill:nth-of-type(2) { background:var(--coral); }
.link-pill:nth-of-type(3) { background:var(--blue); }
.linker-top small { margin-inline-start:auto; color:#7d7890; font-size:7.5pt; }
.link-grid { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:1.5mm; }
.link-card { min-height:18mm; padding:2mm 2.1mm; border:1px solid #e6def3; border-radius:2.2mm; background:#fff; color:#4d5067; font-size:8.7pt; line-height:1.55; font-weight:750; }
.link-blank { display:inline-grid; place-items:center; min-width:5mm; height:4.5mm; margin-inline:1mm; vertical-align:middle; border-radius:99px; color:#8c6dd7; background:#f2edff; font-size:9pt; font-weight:900; }
.write-prompt { display:flex; align-items:center; gap:2.5mm; padding:2mm 1.8mm; border-radius:2.5mm; background:rgba(255,255,255,.82); border:1px solid #f1d9d5; }
.write-icon { width:8mm; height:8mm; flex:0 0 8mm; border-radius:2.3mm; display:grid; place-items:center; color:#fff; background:linear-gradient(135deg,#e66e68,#ea9a53); font-size:14pt; }
.write-copy { flex:1; min-width:0; }
.write-copy p { margin:0; color:#60484c; font-size:9pt; line-height:1.6; font-weight:800; }
.sound-choices { display:flex; flex-wrap:wrap; gap:1mm; margin-top:1mm; }
.sound-choices span { padding:.55mm 1.5mm; border-radius:99px; color:#8b5362; background:#fff1ef; border:1px solid #f1d7d4; font-size:7.6pt; font-weight:800; }
.footer { margin-top:auto; min-height:7mm; display:flex; align-items:center; justify-content:space-between; gap:2mm; padding:1mm 1.5mm 0; border-top:1px solid #e3eaf0; color:#64788e; font-size:7.4pt; font-weight:750; }
.footer .author { color:var(--navy); font-weight:900; }
.footer .page-no { color:var(--teal); font-weight:900; }
.flag-stripe { width:22mm; height:1.1mm; display:flex; overflow:hidden; border-radius:99px; }
.flag-stripe i { flex:1; }
.flag-stripe i:first-child { background:#22996b; }
.flag-stripe i:nth-child(2) { background:#fff; }
.flag-stripe i:last-child { background:#e8615b; }

/* Playful, high-contrast mission-board theme for young readers. */
:root {
  --navy:#41213f; --blue:#4767d9; --teal:#0d8b65; --green:#149869;
  --coral:#d94361; --orange:#ef9149; --gold:#f5c75e; --violet:#8057c9;
  --ink:#373248; --muted:#655d73; --paper:#fffdf8; --line:#eadfe8;
}
.sheet {
  gap:1.8mm; padding:6.8mm 9.5mm 5.5mm; border:1.5px solid #fff;
  background:
    radial-gradient(circle at 2% 13%,rgba(217,67,97,.13) 0 18mm,transparent 18.4mm),
    radial-gradient(circle at 97% 89%,rgba(13,139,101,.13) 0 19mm,transparent 19.4mm),
    radial-gradient(circle at 92% 10%,rgba(245,199,94,.15) 0 13mm,transparent 13.4mm),
    var(--paper);
  box-shadow:0 12px 36px rgba(74,36,64,.17);
}
.brand-mark { border-radius:3mm; background:linear-gradient(145deg,#8057c9,#d94361 52%,#0d8b65); box-shadow:0 1.1mm 0 rgba(74,36,64,.18); transform:rotate(-3deg); }
.lesson-chip { border:1px solid #f1c9d0; color:#8f2f4c; background:linear-gradient(100deg,#fff0f2,#effaf3); box-shadow:0 1mm 2mm rgba(77,45,78,.08); }
.lesson-chip strong { color:var(--coral); font-size:15pt; }
.yalda-fruit { margin-inline-start:1mm; font-style:normal; font-size:10pt; }
.hero { height:27mm; min-height:27mm; padding:3mm 5mm; border-radius:5mm; background:linear-gradient(112deg,#542349 0%,#c23859 49%,#087e5e 100%); box-shadow:0 2mm 4mm rgba(112,39,70,.22); }
.hero:before { content:'✦'; position:absolute; z-index:1; left:7mm; bottom:1.6mm; color:#ffd166; font:400 24pt/1 Lalezar,Vaziri,sans-serif; transform:rotate(-12deg); }
.hero:after { width:54mm; height:54mm; left:-15mm; top:-28mm; border:1.5px dashed rgba(255,255,255,.34); }
.hero-kicker { border-color:rgba(255,255,255,.58); background:rgba(255,255,255,.16); }
.hero h1 { font-size:25pt; text-shadow:0 .7mm 1mm rgba(75,24,51,.2); }
.yalda-tags { display:flex; align-items:center; gap:1.2mm; margin-top:.6mm; color:#fff8dd; font-size:7pt; font-weight:850; }
.yalda-tags span { font-size:9pt; line-height:1; }
.yalda-tags b { padding:.35mm 1.3mm; border:1px solid rgba(255,255,255,.3); border-radius:99px; background:rgba(255,255,255,.12); }
.hero-art { filter:drop-shadow(0 1mm 1.2mm rgba(15,39,76,.25)); }
.studentline { border:1.5px solid #ccd4ff; background:linear-gradient(100deg,#fff,#f2f4ff); box-shadow:0 .7mm 1.5mm rgba(62,86,181,.06); }
.blank { border-bottom:1.5px dashed #8293bd; }
.notebook-note { border:1.4px solid #f3d58a; color:#76531a; background:linear-gradient(105deg,#fff2c5,#fffaf0); box-shadow:0 .6mm 1.3mm rgba(186,132,35,.08); }
.note-icon { background:linear-gradient(145deg,#ff9f43,#f05273); box-shadow:0 .5mm 1mm rgba(170,84,50,.2); }
.module { position:relative; overflow:hidden; padding:2.7mm 2.8mm 2.5mm; border:1.2px solid #e0e5f2; border-radius:3.5mm; box-shadow:0 .8mm 2mm rgba(37,36,95,.06); }
.module:before { content:''; position:absolute; top:0; right:0; left:0; height:1.1mm; background:linear-gradient(90deg,var(--blue),var(--teal)); }
.module.mcq { border-right:2px solid var(--blue); background:linear-gradient(135deg,#f3f5ff,#fff 48%); }
.module.tf { border-right:2px solid var(--green); background:linear-gradient(135deg,#edfff6,#fff 55%); }
.module.vocab { border-right:2px solid var(--orange); background:linear-gradient(135deg,#fff7e8,#fff 55%); }
.module.linkers { border-right:2px solid var(--violet); background:linear-gradient(135deg,#f4f0ff,#fff 55%); }
.module.writing { border-right:2px solid var(--coral); background:linear-gradient(135deg,#fff0f1,#fff 55%); }
.module.mcq:before { background:linear-gradient(90deg,#4267f5,#7588ff,#2fc5d3); }
.module.tf:before { background:linear-gradient(90deg,#16a974,#59d49f); }
.module.vocab:before { background:linear-gradient(90deg,#ff9f43,#ffd166); }
.module.linkers:before { background:linear-gradient(90deg,#7957df,#b78bfa); }
.module.writing:before { background:linear-gradient(90deg,#f05273,#ff9f43); }
.module-head { gap:2mm; margin-bottom:1.3mm; }
.num-badge { width:6mm; height:6mm; flex-basis:6mm; font-size:8pt; box-shadow:0 .7mm 1.2mm rgba(44,53,119,.2); }
.module-head h2 { color:#292762; font-size:13.5pt; }
.module-head small { padding:.45mm 1.4mm; border:1px solid #e7eaf2; border-radius:99px; color:#5a6480; background:rgba(255,255,255,.85); }
.quiz-grid { grid-template-columns:repeat(2,minmax(0,1fr)); gap:1.5mm; }
.quiz-card { min-height:24mm; padding:1.7mm 2.1mm; border:1.2px solid #dce2ff; border-radius:2.7mm; background:linear-gradient(135deg,#fff,#f8f9ff); box-shadow:0 .4mm 1mm rgba(53,77,169,.05); }
.quiz-card:nth-child(2) { border-color:#c9ece4; background:linear-gradient(135deg,#fff,#f4fffb); }
.quiz-card:nth-child(3) { border-color:#ffe3bb; background:linear-gradient(135deg,#fff,#fffaf1); }
.quiz-card.bonus-card { border:1.4px solid #f5d372; background:linear-gradient(120deg,#fff3c9,#fffaf0 65%,#fff); box-shadow:0 .7mm 1.5mm rgba(188,133,37,.1); }
.quiz-q { margin-bottom:.7mm; color:#292f67; font-size:9.3pt; line-height:1.37; }
.quiz-q b { min-width:4.2mm; height:4.2mm; display:inline-grid; place-items:center; border-radius:50%; color:#fff; background:var(--blue); font-size:7.6pt; }
.bonus-card .quiz-q b { color:#6c4d0b; background:var(--gold); }
.opts { gap:.25mm; }
.opt { gap:.7mm; color:#4a5a72; font-size:8.4pt; line-height:1.35; }
.opt strong { min-width:3.8mm; color:#6b55c8; }
.tf-card { min-height:19mm; border-color:#d5f0e1; background:linear-gradient(130deg,#fff,#f5fff9); }
.tf-card p { color:#344c57; font-size:8.9pt; }
.tf-pair span { color:#16885d; background:#e8f9ef; border-color:#c9ecd8; }
.build-item { border-color:#f5dcb8; background:linear-gradient(135deg,#fff,#fff8ed); color:#47536b; }
.build-item b { color:#bd701f; }
.sound-strip { border-color:#eee0c5; background:linear-gradient(100deg,#fff,#fff8ef); }
.link-pill { box-shadow:0 .6mm 1mm rgba(70,47,131,.16); }
.link-card { border-color:#ddd4f9; background:linear-gradient(135deg,#fff,#faf8ff); color:#424665; }
.write-prompt { border:1.4px solid #ffd1cd; background:linear-gradient(110deg,#fff5f3,#fff8e7); box-shadow:0 .7mm 1.5mm rgba(181,81,93,.06); }
.write-icon { background:linear-gradient(145deg,#f05273,#ff9f43); box-shadow:0 1mm 1.8mm rgba(191,71,89,.2); }
.sound-choices span { border-color:#f6d2d4; color:#9c4459; background:#fff; }
.footer { border-top:1.5px solid #d9dff0; color:#586581; }
.footer .author { color:#4a38a4; }
.footer .page-no { color:#078f83; }
@media screen { body { padding:10px 0 24px; } }
@media print {
  html,body { width:210mm; background:#fff; }
  .sheet { margin:0; border:0; box-shadow:none; }
  * { -webkit-print-color-adjust:exact !important; print-color-adjust:exact !important; }
}
</style>
</head>
<body>
<section class="sheet">
  <header class="topbar">
    <div class="brand">
      <div class="brand-mark" aria-hidden="true"><svg viewBox="0 0 32 32" fill="none"><path d="M4 18h4l5-5v12l-5-5H4z" fill="currentColor"/><path d="M18 13c2 2 2 5 0 7M21 10c4 4 4 9 0 13" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></div>
      <div class="brand-copy"><b>دفترِ مأموریت‌های ایرانِ من</b><small>فارسی و نگارش پنجم · فصل سوم</small></div>
    </div>
    <div class="lesson-chip"><strong>۶</strong><span>ویژه‌نامهٔ شب یلدا</span><i class="yalda-fruit" aria-hidden="true">🍉</i></div>
  </header>

  <section class="hero">
    <div class="hero-copy"><span class="hero-kicker">پروندهٔ ویژهٔ شب یلدا · آماده‌ای؟</span><h1>سرود ملّی</h1><p>یلدات مبارک! ردِ واژه‌ها را بگیر و نشانِ قهرمانی بگیر.</p><div class="yalda-tags"><span>🍉</span><b>انار · هندوانه · واژه‌های شیرین</b><span>🍎</span></div></div>
    <svg class="hero-art" viewBox="0 0 260 125" role="img" aria-label="پرچم سه‌رنگ ایران و موج‌های صدا">
      <defs><linearGradient id="pole" x2="0" y2="1"><stop stop-color="#ffe7a3"/><stop offset="1" stop-color="#fff"/></linearGradient></defs>
      <path d="M40 12v100" stroke="url(#pole)" stroke-width="5" stroke-linecap="round"/>
      <path d="M45 20c38-7 64 4 101 0 33-4 57-6 85 2v24c-29-8-52-7-83-2-37 6-64-6-103 1z" fill="#36ad79" stroke="rgba(255,255,255,.8)" stroke-width="1.5"/>
      <path d="M45 46c38-7 64 5 101 0 31-5 54-6 85 2v24c-30-8-53-7-84-2-37 5-64-7-102 1z" fill="#fff" stroke="rgba(255,255,255,.8)" stroke-width="1.5"/>
      <path d="M45 72c38-8 64 4 101-1 31-5 54-6 85 2v24c-30-8-53-7-84-2-37 5-64-7-102 1z" fill="#ef6b63" stroke="rgba(255,255,255,.8)" stroke-width="1.5"/>
      <path d="M147 31c8 3 12 8 12 15m4-18c11 5 16 12 16 22m-32 17c8-3 12-8 12-15m4 18c11-5 16-12 16-22" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".85"/>
      <circle cx="205" cy="23" r="4" fill="#ffe7a3"/><circle cx="224" cy="108" r="3" fill="#ffe7a3"/>
    </svg>
  </section>

  <div class="studentline"><span>نام:</span><span class="blank student-name"></span><span>کلاس:</span><span class="blank student-class"></span><span>تاریخ:</span><span class="blank student-date"></span></div>
  <div class="notebook-note"><span class="note-icon">✎</span><span>پاسخِ همهٔ تمرین‌ها را در دفتر فارسی یا نگارش بنویس؛ این برگه فقط صورتِ سؤال‌هاست.</span></div>

  <section class="module mcq">
    <div class="module-head"><span class="num-badge">۱</span><h2>سه‌گزینه‌ایِ سریع</h2><small>فقط حرفِ پاسخ را در دفتر یادداشت کن.</small></div>
    <div class="quiz-grid">
      <article class="quiz-card">
        <p class="quiz-q"><b>۱)</b><span>چرا سرود ملّی آینهٔ ملّت است؟</span></p>
        <div class="opts"><div class="opt"><strong>الف)</strong><span>گذشته و آرزوهای مردم را بازتاب می‌دهد.</span></div><div class="opt"><strong>ب)</strong><span>چون تصویر خواننده را نشان می‌دهد.</span></div><div class="opt"><strong>پ)</strong><span>چون همیشه طولانی است.</span></div></div>
      </article>
      <article class="quiz-card">
        <p class="quiz-q"><b>۲)</b><span>«اهتزاز» یعنی چه؟</span></p>
        <div class="opts"><div class="opt"><strong>الف)</strong><span>تکان خوردن در باد</span></div><div class="opt"><strong>ب)</strong><span>شکوه و بزرگی</span></div><div class="opt"><strong>پ)</strong><span>ماندگاری</span></div></div>
      </article>
      <article class="quiz-card">
        <p class="quiz-q"><b>۳)</b><span>چرا سرودِ کوتاه می‌تواند دشوار باشد؟</span></p>
        <div class="opts"><div class="opt"><strong>الف)</strong><span>باید پیام‌های مهم را کوتاه و موزون گفت.</span></div><div class="opt"><strong>ب)</strong><span>چون واژه‌ای در آن نیست.</span></div><div class="opt"><strong>پ)</strong><span>چون موسیقی ندارد.</span></div></div>
      </article>
      <article class="quiz-card bonus-card">
        <p class="quiz-q"><b>۴)</b><span>رمزِ احترام! هنگام پخش سرود ملّی چه کنیم؟</span></p>
        <div class="opts"><div class="opt"><strong>الف)</strong><span>با دوستان بلند صحبت کنیم.</span></div><div class="opt"><strong>ب)</strong><span>با احترام بایستیم و گوش بدهیم.</span></div><div class="opt"><strong>پ)</strong><span>به بازی‌مان ادامه بدهیم.</span></div></div>
      </article>
    </div>
  </section>

  <section class="module tf">
    <div class="module-head"><span class="num-badge">۲</span><h2>درست یا نادرست؟</h2><small>برای هر جمله، یکی را در دفتر بنویس.</small></div>
    <div class="tf-grid">
      <article class="tf-card"><p>پرچم هر کشور، نشانهٔ استقلال آن کشور است.</p><div class="tf-pair"><span>درست</span><span>نادرست</span></div></article>
      <article class="tf-card"><p>چون سرود ملّی کوتاه است، سرودنش آسان است.</p><div class="tf-pair"><span>درست</span><span>نادرست</span></div></article>
      <article class="tf-card"><p>«پاینده و جاودان» آرزوی ماندگاریِ کشور است.</p><div class="tf-pair"><span>درست</span><span>نادرست</span></div></article>
    </div>
  </section>

  <section class="module vocab">
    <div class="module-head"><span class="num-badge">۳</span><h2>کارگاهِ واژه و املا</h2><small>پاسخ‌های کوتاه؛ در دفتر بنویس.</small></div>
    <div class="build-row">
      <div class="build-item"><b>سازنده + ی = ؟</b></div>
      <div class="build-item"><b>پاینده + ی = ؟</b></div>
      <div class="build-item"><b>جاودانه + ی = ؟</b></div>
    </div>
    <div class="sound-strip"><span><b>شکارچیِ صدا:</b> از متن درس، یک واژه با صدای /ز/ و یک واژه با صدای /س/ پیدا کن.</span><span class="mini-note">(ز، ذ، ض، ظ) · (س، ص، ث)</span></div>
  </section>

  <section class="module linkers">
    <div class="module-head"><span class="num-badge">۴</span><h2>پیوندواژه‌ها را پیدا کن</h2><small>«و»، «امّا»، «ولی» را هرکدام یک‌بار به کار ببر.</small></div>
    <div class="linker-top"><strong>بانک واژه:</strong><span class="link-pill">و</span><span class="link-pill">امّا</span><span class="link-pill">ولی</span><small>جای خالی را در دفتر کامل کن.</small></div>
    <div class="link-grid">
      <div class="link-card">پرچم بالا رفت <span class="link-blank">؟</span> سرود نواخته شد.</div>
      <div class="link-card">سرود کوتاه است، <span class="link-blank">؟</span> سرودنش آسان نیست.</div>
      <div class="link-card">می‌خواستم همراه بخوانم، <span class="link-blank">؟</span> واژه‌ها را بلد نبودم.</div>
    </div>
  </section>

  <section class="module writing">
    <div class="module-head"><span class="num-badge">۵</span><h2>چالشِ اسمِ ابرقهرمانی!</h2><small>در دفتر، فقط ۲ تا ۴ واژه بنویس.</small></div>
    <div class="write-prompt">
      <div class="write-icon" aria-hidden="true">✦</div>
      <div class="write-copy"><p>اگر سرود ملّی یک ابرقهرمان بود، چه لقبِ بامزه یا هیجان‌انگیزی برایش می‌ساختی؟ کوتاه و خوش‌آهنگش کن!</p>
        <div class="sound-choices"><span>۲ تا ۴ واژه</span><span>حماسی؟</span><span>خیال‌انگیز؟</span><span>انتخاب با تو!</span></div>
      </div>
    </div>
  </section>

  <footer class="footer"><span>کاربرگ تألیفی بر پایهٔ درس‌های ۶ فارسی و نگارش پنجم</span><span class="author">تهیه و طراحی: {{AUTHOR}}</span><span class="page-no">یک برگ · یک نوشته در دفتر</span><span class="flag-stripe"><i></i><i></i><i></i></span></footer>
</section>
</body>
</html>
'''


def embedded_font(path: Path) -> str:
    return base64.b64encode(path.read_bytes()).decode("ascii")


def build_html(output: Path) -> None:
    vazir = embedded_font(ROOT / "assets" / "fonts" / "vazirmatn-100-900.woff2")
    lalezar = embedded_font(ROOT / "assets" / "fonts" / "lalezar-400.woff2")
    rendered = (HTML.replace("{{VZ_FONT}}", vazir)
                .replace("{{LALEZAR_FONT}}", lalezar)
                .replace("{{AUTHOR}}", AUTHOR))
    if any(marker in rendered for marker in ("{{VZ_FONT}}", "{{LALEZAR_FONT}}", "{{AUTHOR}}")):
        raise ValueError("An HTML template marker was not replaced")
    if "https://" in rendered or "http://" in rendered:
        raise ValueError("Worksheet must not depend on remote resources")
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(rendered, encoding="utf-8")
    print(f"Wrote standalone HTML: {output} ({output.stat().st_size / 1_000_000:.2f} MB)")


def render_pdf(html_path: Path, pdf_path: Path) -> None:
    node = shutil.which("node")
    if not node:
        raise FileNotFoundError("node is needed to print the worksheet to PDF")
    js = f'''const puppeteer = require("puppeteer-core");
const {{ pathToFileURL }} = require("url");
(async () => {{
  const browser = await puppeteer.launch({{
    executablePath: "/tmp/alib/bin/chromium",
    args: ["--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage", "--font-render-hinting=none"],
    env: {{ ...process.env, LD_LIBRARY_PATH: "/tmp/alib/lib:/tmp/alib/bin:/tmp", FONTCONFIG_PATH: "/tmp/fonts" }}
  }});
  try {{
    const page = await browser.newPage();
    await page.setViewport({{ width: 794, height: 1123 }});
    await page.goto(pathToFileURL({json.dumps(str(html_path))}).href, {{ waitUntil: "load" }});
    await page.evaluate(() => document.fonts.ready);
    await page.emulateMediaType("print");
    const check = await page.evaluate(() => Array.from(document.querySelectorAll(".sheet")).map(el => ({{
      width: Math.round(el.getBoundingClientRect().width), height: Math.round(el.getBoundingClientRect().height),
      scrollHeight: el.scrollHeight, clientHeight: el.clientHeight,
      sections: el.querySelectorAll(".module").length
    }})));
    console.log("Page layout:", JSON.stringify(check));
    if (check.length !== 1 || check[0].scrollHeight > check[0].clientHeight + 2) throw new Error("Expected one fully visible A4 sheet");
    await page.pdf({{
      path: {json.dumps(str(pdf_path))}, format: "A4", preferCSSPageSize: true,
      printBackground: true, displayHeaderFooter: false,
      margin: {{ top: "0", right: "0", bottom: "0", left: "0" }}
    }});
  }} finally {{ await browser.close(); }}
}})().catch(e => {{ console.error(e); process.exit(1); }});
'''
    env = {**os.environ, "NODE_PATH": "/tmp/mf-browser/node_modules"}
    subprocess.run([node, "-e", js], check=True, cwd=ROOT, env=env)
    if not pdf_path.is_file() or pdf_path.stat().st_size < 30_000:
        raise RuntimeError("PDF output is missing or unexpectedly small")
    print(f"Wrote print-ready PDF: {pdf_path} ({pdf_path.stat().st_size / 1_000_000:.2f} MB)")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--html", type=Path, default=HTML_OUT)
    parser.add_argument("--pdf", type=Path, default=PDF_OUT)
    parser.add_argument("--no-pdf", action="store_true", help="write HTML only")
    args = parser.parse_args()
    html_path, pdf_path = args.html.resolve(), args.pdf.resolve()
    build_html(html_path)
    if not args.no_pdf:
        render_pdf(html_path, pdf_path)


if __name__ == "__main__":
    main()
