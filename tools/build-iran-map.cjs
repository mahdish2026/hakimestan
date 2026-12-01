#!/usr/bin/env node
/* سازندهٔ نقشه‌های «ایران‌گرد کوچک» (درس‌های ۵ تا ۱۱ مطالعات اجتماعی پنجم).
   داده: world-atlas (Natural Earth، مقیاس ۱:۵۰ میلیون، مالکیت عمومی) با تصویر مرکاتور.
   خروجی: games/iran-geography/iran-map.js با دو قاب:
     iran   ← نقشهٔ بزرگ ایران (برای جمعیت، آب، صنایع و راه‌ها) + کشورهای اطراف به‌صورت زمینه
     region ← ایران و هفت همسایهٔ خشکی (درس ۱۱) + کشورهای حاشیهٔ خلیج فارس
   هر قاب: اندازه، ضریب‌های تصویر (k, tx, ty) برای گذاشتن نقطه/رود از روی طول و عرض جغرافیایی، و مسیر هر کشور.
   اجرا (فقط وقتی داده عوض شود؛ خروجی در مخزن است):
     npm install --no-save --package-lock=false world-atlas@2 d3-geo@3 topojson-client@3
     node tools/build-iran-map.cjs */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const d3 = require('d3-geo');
const topo = require('topojson-client');
const atlas = require('world-atlas/countries-50m.json');
const atlas110 = require('world-atlas/countries-110m.json');
const roundInt = (d) => String(d || '').replace(/-?\d+\.\d+/g, (m) => String(Math.round(Number(m))));

const round = (d) => String(d || '').replace(/-?\d+\.\d+/g, (m) => String(Math.round(Number(m) * 10) / 10));

const KEYS = {
  iran: 'Iran', iraq: 'Iraq', turkey: 'Turkey', azerbaijan: 'Azerbaijan', armenia: 'Armenia', turkmenistan: 'Turkmenistan',
  afghanistan: 'Afghanistan', pakistan: 'Pakistan', saudi: 'Saudi Arabia', kuwait: 'Kuwait', qatar: 'Qatar', uae: 'United Arab Emirates',
  oman: 'Oman', bahrain: 'Bahrain', syria: 'Syria', georgia: 'Georgia', russia: 'Russia', kazakhstan: 'Kazakhstan', uzbekistan: 'Uzbekistan',
  jordan: 'Jordan', india: 'India', tajikistan: 'Tajikistan', yemen: 'Yemen', china: 'China', lebanon: 'Lebanon', israel: 'Israel', palestine: 'Palestine'
};

function frame(W, H, lon0, lon1, lat0, lat1) {
  const box = { type: 'MultiPoint', coordinates: [[lon0, lat0], [lon1, lat0], [lon1, lat1], [lon0, lat1]] };
  const projection = d3.geoMercator().fitExtent([[0, 0], [W, H]], box);
  const clip = d3.geoClipRectangle(-20, -20, W + 20, H + 20);
  const pg = d3.geoPath({ stream: (s) => projection.stream(clip(s)) });
  /* ضریب‌ها را از خود تصویر اندازه می‌گیریم: x = tx + k·λ(رادیان) ، y = ty − k·ln(tan(π/4 + φ/2)) */
  const [xa, ya] = projection([0, 0]);
  const [xb] = projection([10, 0]);
  const k = (xb - xa) / (10 * Math.PI / 180);
  const out = { W, H, proj: { k: Math.round(k * 1000) / 1000, tx: Math.round(xa * 100) / 100, ty: Math.round(ya * 100) / 100 }, land: {} };
  const MAIN = new Set(['iran', 'iraq', 'turkey', 'azerbaijan', 'armenia', 'turkmenistan', 'afghanistan', 'pakistan', 'kuwait', 'qatar', 'uae', 'bahrain', 'oman', 'saudi']);
  for (const [key, name] of Object.entries(KEYS)) {
    const src = MAIN.has(key) ? atlas : atlas110;
    const g = src.objects.countries.geometries.find((x) => x.properties.name === name);
    if (!g) continue;
    let d = pg(topo.feature(src, g));
    d = MAIN.has(key) ? round(d) : roundInt(d);
    if (d && d.length > 10) out.land[key] = d;
  }
  return out;
}

const data = {
  credit: 'Natural Earth (world-atlas 50m) — مالکیت عمومی',
  iran: frame(800, 700, 43.6, 63.6, 24.6, 40.0),
  region: frame(800, 560, 30.5, 74.5, 22.5, 44.5)
};
const file = path.join(__dirname, '..', 'games', 'iran-geography', 'iran-map.js');
fs.writeFileSync(file, '/* ایران‌گرد کوچک — نقشهٔ ایران و همسایگان (تولیدشده با tools/build-iran-map.cjs از دادهٔ Natural Earth، مالکیت عمومی؛ تصویر مرکاتور) */\nwindow.IranGardMap = ' + JSON.stringify(data) + ';\n');
console.log('wrote', file, fs.statSync(file).size, 'bytes', Object.keys(data.iran.land).length, Object.keys(data.region.land).length);
