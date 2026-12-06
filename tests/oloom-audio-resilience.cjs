// پخش فیلم درس‌های علوم: اگر صدا دیر برسد یا نرسد، فیلم نباید بایستد.
// ۱) سرویس‌ورکر پاسخ صدای کش‌نشده را بی‌درنگ (بدون صبر برای دانلود کامل) می‌دهد و فقط یک بار کش می‌کند.
// ۲) موتور پخش یک پخش‌کنندهٔ ثابت دارد، صبرش برای صدا محدود است و خطا را دوباره امتحان می‌کند.
const assert = require('node:assert/strict'), fs = require('node:fs'), vm = require('node:vm');
(async () => {
  let puts = 0; const fetches = [], store = {};
  const slowBody = () => new ReadableStream({ async start(c) { for (let i = 0; i < 4; i++) { await new Promise(r => setTimeout(r, 250)); c.enqueue(new Uint8Array([i])); } c.close(); } });
  const ctx = { self: { registration: { scope: 'https://example.org/' }, addEventListener: () => {} }, URL, Request, Response, ReadableStream, console: { log() {}, warn() {} }, setTimeout, clearTimeout, Map,
    caches: { match: async u => store[typeof u === 'string' ? u : u.url], keys: async () => [],
      open: async () => ({ put: async (req, res) => { await res.arrayBuffer(); puts++; store[req.url] = new Response(new Uint8Array([0, 1, 2, 3]), { headers: { 'Content-Type': 'audio/mpeg' } }); }, keys: async () => [], delete: async () => true }) },
    fetch: async r => { fetches.push(r.headers.get('range') || 'full'); return new Response(slowBody(), { status: r.headers.get('range') ? 206 : 200, headers: { 'Content-Type': 'audio/mpeg' } }); } };
  vm.createContext(ctx); vm.runInContext(fs.readFileSync('sw.js', 'utf8'), ctx);
  const url = 'https://example.org/games/oloom5/d12/a/s3.mp3', waits = [], ev = { waitUntil: p => waits.push(p) };
  assert.ok(ctx.isPhase5Audio(new URL(url)), 'oloom5 narration must use the audio handler');
  let t0 = Date.now(); const r1 = await ctx.handleGeometryAudio(new Request(url, { headers: { Range: 'bytes=0-' } }), ev);
  assert.ok(Date.now() - t0 < 200, 'range request on cache miss must not wait for the full download'); assert.equal(r1.status, 206);
  const url2 = url.replace('s3', 's4'); t0 = Date.now(); const r2 = await ctx.handleGeometryAudio(new Request(url2), ev);
  assert.ok(Date.now() - t0 < 200, 'plain request on cache miss must stream immediately'); assert.equal(r2.status, 200);
  await r1.arrayBuffer(); await r2.arrayBuffer(); await Promise.all(waits);
  assert.equal(puts, 2, 'each clip cached once'); assert.deepEqual(fetches, ['full', 'bytes=0-', 'full']);
  const r3 = await ctx.handleGeometryAudio(new Request(url, { headers: { Range: 'bytes=1-2' } }));
  assert.equal(r3.status, 206); assert.deepEqual([...new Uint8Array(await r3.arrayBuffer())], [1, 2]);
  const eng = fs.readFileSync('games/oloom5/engine.js', 'utf8');
  assert.match(eng, /VO_PATIENCE = \d/, 'engine must cap the wait for narration');
  assert.match(eng, /voFree = true; t \+= dt \* RATE/, 'film clock must keep running when audio stalls');
  assert.match(eng, /a\.error\) \{ if \(!force && Date\.now\(\) - voErrAt < 6000\) return;/, 'failed narration must be retried, throttled');
  assert.match(eng, /NotAllowedError/, 'blocked autoplay must ask the child to tap play');
  assert.match(eng, /function primeA\(/, 'player must be unlocked inside the first tap (iOS)');
  assert.doesNotMatch(eng, /function aud\(\) \{ return getA\(/, 'narration must not create one Audio per scene');
  assert.match(fs.readFileSync('games/oloom5/engine.css', 'utf8'), /\.ol-note\.on/);
  console.log('PASS: oloom5 narration streams on SW cache miss, caches once, film never freezes on slow/failed/blocked audio.');
})().catch(e => { console.error(e); process.exitCode = 1; });
