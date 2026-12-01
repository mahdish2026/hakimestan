#!/usr/bin/env node
/* سازندهٔ نقشه‌های «سفر زیارتی» (درس‌های ۱۴ تا ۱۷ مطالعات اجتماعی پنجم).
   داده: world-atlas (Natural Earth، مقیاس ۱:۵۰ میلیون، مالکیت عمومی) با تصویر مرکاتور.
   خروجی: games/safar-ziarati/map.js با دو قاب:
     arabia ← شبه‌جزیرهٔ عربستان و ایران (نقشه‌های ۱ و ۲ صفحهٔ ۹۴ کتاب: مکه، مدینه، جده، حبشه و جهت قبله)
     iraq   ← کشور عراق و همسایگانش (نقشهٔ صفحهٔ ۱۰۱ کتاب: دجله و فرات، شهرهای مقدس، اروندرود)
   هر قاب: اندازه، ضریب‌های تصویر (k, tx, ty) برای گذاشتن نقطه/رود از روی طول و عرض جغرافیایی، و مسیر هر کشور.
   اجرا (فقط وقتی داده عوض شود؛ خروجی در مخزن است):
     npm install --no-save --package-lock=false world-atlas@2 d3-geo@3 topojson-client@3
     node tools/build-safar-map.cjs */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const d3 = require('d3-geo');
const topo = require('topojson-client');
const atlas = require('world-atlas/countries-50m.json');
const atlas110 = require('world-atlas/countries-110m.json');

const roundTo = (step) => (d) => String(d || '').replace(/-?\d+\.\d+/g, (m) => String(Math.round(Number(m) / step) * step).replace(/(\.\d)\d+$/, '$1'));

const KEYS = {
  saudi: 'Saudi Arabia', yemen: 'Yemen', oman: 'Oman', uae: 'United Arab Emirates', qatar: 'Qatar', bahrain: 'Bahrain', kuwait: 'Kuwait',
  iraq: 'Iraq', iran: 'Iran', jordan: 'Jordan', syria: 'Syria', lebanon: 'Lebanon', israel: 'Israel', palestine: 'Palestine',
  egypt: 'Egypt', sudan: 'Sudan', ssudan: 'S. Sudan', eritrea: 'Eritrea', ethiopia: 'Ethiopia', djibouti: 'Djibouti', somaliland: 'Somaliland', somalia: 'Somalia',
  libya: 'Libya', turkey: 'Turkey', cyprus: 'Cyprus', greece: 'Greece', georgia: 'Georgia', armenia: 'Armenia', azerbaijan: 'Azerbaijan',
  turkmenistan: 'Turkmenistan', afghanistan: 'Afghanistan', pakistan: 'Pakistan', russia: 'Russia', kazakhstan: 'Kazakhstan', uzbekistan: 'Uzbekistan', india: 'India'
};
/* کشورهای بزرگ و دور با دادهٔ سبک‌تر (۱:۱۱۰ میلیون) */
const LIGHT = new Set(['russia', 'kazakhstan', 'india', 'libya', 'greece', 'ssudan', 'uzbekistan']);

function frame(W, H, lon0, lon1, lat0, lat1, step) {
  const box = { type: 'MultiPoint', coordinates: [[lon0, lat0], [lon1, lat0], [lon1, lat1], [lon0, lat1]] };
  const projection = d3.geoMercator().fitExtent([[0, 0], [W, H]], box);
  const clip = d3.geoClipRectangle(-12, -12, W + 12, H + 12);
  const pg = d3.geoPath({ stream: (s) => projection.stream(clip(s)) });
  /* x = tx + k·λ(رادیان) ، y = ty − k·ln(tan(π/4 + φ/2)) */
  const [xa, ya] = projection([0, 0]);
  const [xb] = projection([10, 0]);
  const k = (xb - xa) / (10 * Math.PI / 180);
  const out = { W, H, proj: { k: Math.round(k * 1000) / 1000, tx: Math.round(xa * 100) / 100, ty: Math.round(ya * 100) / 100 }, land: {} };
  const r = roundTo(step);
  for (const [key, name] of Object.entries(KEYS)) {
    const src = LIGHT.has(key) ? atlas110 : atlas;
    const g = src.objects.countries.geometries.find((x) => x.properties.name === name);
    if (!g) continue;
    let d = pg(topo.feature(src, g));
    d = LIGHT.has(key) ? roundTo(1)(d) : r(d);
    if (d && d.length > 12) out.land[key] = d;
  }
  return out;
}

const data = {
  credit: 'Natural Earth (world-atlas 50m) — مالکیت عمومی',
  arabia: frame(800, 700, 27, 64, 12.5, 42, 0.5),
  iraq: frame(720, 660, 38.2, 49.4, 28.7, 37.6, 0.2)
};
const file = path.join(__dirname, '..', 'games', 'safar-ziarati', 'map.js');
fs.mkdirSync(path.dirname(file), { recursive: true });
fs.writeFileSync(file, '/* سفر زیارتی — نقشهٔ شبه‌جزیرهٔ عربستان و ایران، و نقشهٔ عراق (تولیدشده با tools/build-safar-map.cjs از دادهٔ Natural Earth، مالکیت عمومی؛ تصویر مرکاتور) */\nwindow.SafarMap = ' + JSON.stringify(data) + ';\n');
console.log('wrote', file, fs.statSync(file).size, 'bytes', Object.keys(data.arabia.land).length, Object.keys(data.iraq.land).length);
