#!/usr/bin/env node
/* سازندهٔ نقشهٔ جهانِ «جهان‌گرد کوچک» (درس ۱۳ مطالعات اجتماعی پنجم).
   داده: world-atlas (Natural Earth، مقیاس ۱:۱۱۰ میلیون) + world-countries (قارهٔ هر کشور).
   خروجی: games/jahan-gard/world.js — مسیرهای SVG هر قاره (مثل نقشهٔ صفحهٔ ۸۱ کتاب: ۶ قاره + قطب جنوب)،
   خط استوا، نصف‌النهار مبدأ، توری مدار/نصف‌النهار، سه ناحیهٔ آسیا (سیبری، بیابان‌های عربستان، جنگل‌های استوایی)،
   ایران و جای برچسب قاره‌ها و اقیانوس‌ها.
   اجرا (فقط وقتی داده عوض شود؛ خروجی در مخزن است):
     npm install --no-save --package-lock=false world-atlas@2 world-countries@5 d3-geo@3 topojson-client@3
     node tools/build-jahan-map.cjs */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const d3 = require('d3-geo');
const topo = require('topojson-client');
const atlas = require('world-atlas/countries-110m.json');
const wc = require('world-countries');

const W = 800;
const H = 410;
const roundInt = (d) => String(d || '').replace(/-?\d+\.\d+/g, (m) => String(Math.round(Number(m))));
const projection = d3.geoNaturalEarth1().fitExtent([[6, 6], [W - 6, H - 6]], { type: 'Sphere' });
const pathGen = d3.geoPath(projection);
pathGen.digits?.(1);
const round = (d) => String(d || '').replace(/-?\d+\.\d+/g, (m) => String(Math.round(Number(m) * 10) / 10));

const byId = new Map(wc.map((c) => [c.ccn3, c]));
const BY_NAME = { 'N. Cyprus': 'asia', Somaliland: 'africa', Kosovo: 'europe' };
function continentOf(g) {
  if (BY_NAME[g.properties.name]) return BY_NAME[g.properties.name];
  const c = byId.get(g.id);
  if (!c) throw new Error('unknown country ' + g.id + ' ' + g.properties.name);
  if (c.region === 'Antarctic') return 'antarctica';
  if (c.region === 'Oceania') return 'australia';
  if (c.region === 'Americas') return c.subregion === 'South America' ? 'samerica' : 'namerica';
  return { Asia: 'asia', Europe: 'europe', Africa: 'africa' }[c.region];
}

const geoms = atlas.objects.countries.geometries;
const RUSSIA = '643';
const groups = {};
/* سرزمین‌های دوردست (مثل گویان فرانسه در آمریکای جنوبی) را به قارهٔ جای واقعی‌شان می‌دهیم، نه قارهٔ کشور مادر */
const OVERSEAS = { '250': (lon) => (lon < -30 ? 'samerica' : null) };
for (const g of geoms) {
  if (g.id === RUSSIA) continue;
  const k = continentOf(g);
  if (OVERSEAS[g.id] && g.type === 'MultiPolygon') {
    for (const arcs of g.arcs) {
      const part = { type: 'Polygon', arcs, properties: g.properties };
      const lon = d3.geoCentroid(topo.feature(atlas, part))[0];
      const kk = OVERSEAS[g.id](lon) || k;
      (groups[kk] = groups[kk] || []).push(part);
    }
    continue;
  }
  (groups[k] = groups[k] || []).push(g);
}
const merged = (list) => round(pathGen(topo.merge(atlas, list)));
const continents = {};
for (const k of Object.keys(groups)) continents[k] = merged(groups[k]);
const russia = round(pathGen(topo.feature(atlas, geoms.find((g) => g.id === RUSSIA))));

/* مرز قراردادی اروپا و آسیا در روسیه: نصف‌النهار ۶۰ درجهٔ شرقی (نزدیک کوه‌های اورال) */
function densLine(points) { return points.map((p) => projection(p)).map((p) => p.map((v) => Math.round(v * 10) / 10).join(',')).join(' L'); }
const urals = [];
for (let lat = 84; lat >= 36; lat -= 2) urals.push([60, lat]);
const westClip = 'M' + densLine([...urals, [20, 36], [20, 84]]) + 'Z';
const eastClip = 'M' + densLine([...urals, [179.9, 36], [179.9, 84]]) + 'Z';

/* سه ناحیهٔ آسیا که کتاب (صفحهٔ ۸۶) مطالعه می‌کند */
const pick = (ids) => geoms.filter((g) => ids.includes(g.id));
const arabia = merged(pick(['682', '887', '512', '784', '634', '414', '048']));
const equatorial = merged(pick(['458', '360', '096']));
const siberiaClip = 'M' + densLine([[60, 84], [60, 58], [100, 54], [140, 52], [179.9, 58], [179.9, 84]]) + 'Z';
const iran = round(pathGen(topo.feature(atlas, geoms.find((g) => g.id === '364'))));

/* دو نمای کره برای درس ۱۲: «از بالای قطب شمال» (چرخش و شب‌وروز) و «روبه‌رو» (استوا، مدارها و نصف‌النهارها).
   مرکز هر دو (۰،۰) است تا در SVG بتوان دورش چرخاند؛ شعاع ۱۰۰. */
const land = topo.feature(atlas, { type: 'GeometryCollection', geometries: geoms });
const polarProj = d3.geoOrthographic().rotate([0, -90]).scale(100).translate([0, 0]).clipAngle(90);
const polarPath = d3.geoPath(polarProj);
const frontProj = d3.geoOrthographic().rotate([0, 0]).scale(100).translate([0, 0]).clipAngle(90);
const frontPath = d3.geoPath(frontProj);
const globes = {
  polar: roundInt(polarPath(topo.merge(atlas, geoms))),
  polarIran: polarProj([53, 32]).map((v) => Math.round(v * 10) / 10),
  front: roundInt(frontPath(topo.merge(atlas, geoms))),
  frontIran: round(frontPath(topo.feature(atlas, geoms.find((g) => g.id === '364'))))
};
/* نوار نقشهٔ استوانه‌ای ۷۲۰×۳۶۰ (هر درجه = ۲ واحد) برای «کرهٔ چرخان»: دو نسخهٔ پشت‌سرهم داخل دایره جابه‌جا می‌شوند */
const eqProj = d3.geoEquirectangular().scale(720 / (2 * Math.PI)).translate([360, 180]);
const equirect = roundInt(d3.geoPath(eqProj)(topo.merge(atlas, geoms.filter((g) => g.id !== "010"))));
const sphere = round(pathGen({ type: 'Sphere' }));
const graticule = roundInt(pathGen(d3.geoGraticule().step([30, 20]).precision(6)()));
const line = (coords) => round(pathGen({ type: 'LineString', coordinates: coords }));
const equator = line(Array.from({ length: 73 }, (_, i) => [-180 + i * 5, 0]));
const prime = line(Array.from({ length: 37 }, (_, i) => [0, -90 + i * 5]));
const tropicN = line(Array.from({ length: 73 }, (_, i) => [-180 + i * 5, 23.44]));
const tropicS = line(Array.from({ length: 73 }, (_, i) => [-180 + i * 5, -23.44]));
const P = (lon, lat) => projection([lon, lat]).map((v) => Math.round(v));

const out = {
  w: W,
  h: H,
  sphere,
  graticule,
  equator,
  prime,
  tropics: [tropicN, tropicS],
  continents,
  russia,
  clips: { west: westClip, east: eastClip, siberia: siberiaClip },
  regions: { arabia, equatorial },
  iran,
  globes,
  equirect,
  proj: { k: Math.round(projection.scale() * 1000) / 1000, tx: Math.round(projection.translate()[0] * 1000) / 1000, ty: Math.round(projection.translate()[1] * 1000) / 1000 },
  labels: {
    asia: P(90, 48), europe: P(18, 52), africa: P(20, 6), namerica: P(-102, 44), samerica: P(-60, -14), australia: P(134, -25), antarctica: P(40, -80),
    pacific: P(-150, 4), pacific2: P(165, 12), atlantic: P(-35, 24), indian: P(78, -24), arctic: P(10, 80), southern: P(-30, -62),
    siberia: P(105, 64), arabiaL: P(46, 22), equatorialL: P(112, -2), iranL: P(53, 32)
  },
  credit: 'Natural Earth (world-atlas 110m) — public domain'
};

const target = path.join(__dirname, '..', 'games', 'jahan-gard', 'world.js');
fs.mkdirSync(path.dirname(target), { recursive: true });
fs.writeFileSync(target, '/* نقشهٔ جهان «جهان‌گرد کوچک» — ساخته‌شده با tools/build-jahan-map.cjs؛ دستی ویرایش نکنید. داده: Natural Earth (دامنهٔ عمومی) */\nwindow.JahanWorld = ' + JSON.stringify(out) + ';\n');
console.log('wrote', path.relative(process.cwd(), target), Math.round(fs.statSync(target).size / 1024) + ' KB');
