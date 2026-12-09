// Style v2 story renderer. usage: node render.mjs <spec.json> <out-basename> [scale=1]
// writes <out>.mp4 (10 s, 1080×1920 at scale 1 / 2160×3840 at scale 2, with music) and <out>.png (final frame)
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process';
import { chromium } from 'playwright';
const [specPath, outBase, scale = '1'] = process.argv.slice(2);
if (!specPath || !outBase) { console.error('usage: node render.mjs spec.json out [scale]'); process.exit(1); }
const ROOT = path.dirname(new URL(import.meta.url).pathname);
const types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2', '.jpg': 'image/jpeg', '.png': 'image/png' };
const spec = fs.readFileSync(path.resolve(specPath));
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]);
  if (u === '/__spec.json') { r.writeHead(200, { 'content-type': 'application/json' }); return r.end(spec); }
  const f = path.join(ROOT, u === '/' ? 'story.html' : u); if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
await new Promise(r => srv.listen(0, r)); const port = srv.address().port;
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: +scale }); p.on('pageerror', e => console.log('PAGE ERROR', e.message));
p.on('requestfailed', r => console.log('MISSING', r.url()));
await p.goto(`http://localhost:${port}/story.html?spec=/__spec.json`); await p.evaluate(() => window.ready);
const dir = fs.mkdtempSync(path.join(process.env.TMPDIR || '/tmp', 'mmframes-')); const t0 = Date.now();
for (let f = 0; f < 300; f++) { await p.evaluate(t => window.render(t), f / 30); await p.screenshot({ path: path.join(dir, String(f).padStart(4, '0') + '.png') }); }
await p.evaluate(() => window.render(10)); await p.screenshot({ path: outBase + '.png' });
await b.close(); srv.close();
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', '30', '-i', path.join(dir, '%04d.png'), '-i', path.join(ROOT, 'story-audio-10s.m4a'), '-c:v', 'libx264', '-preset', 'slow', '-crf', '16', '-tune', 'stillimage', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', outBase + '.mp4']);
fs.rmSync(dir, { recursive: true });
console.log(`done in ${((Date.now() - t0) / 1000).toFixed(0)} s → ${outBase}.mp4 + ${outBase}.png`);
