// usage: node render.mjs <spec.json> <out-basename> [scale=2]
// writes <out>.mp4 (5 s animated story with music) and <out>.png (final frame still)
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process';
import { chromium } from 'playwright';
const [specPath, outBase, scale = '2'] = process.argv.slice(2);
if (!specPath || !outBase) { console.error('usage: node render.mjs spec.json out [scale]'); process.exit(1); }
const ROOT = path.dirname(new URL(import.meta.url).pathname);
const types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2', '.jpg': 'image/jpeg' };
const spec = fs.readFileSync(path.resolve(specPath));
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]);
  if (u === '/__spec.json') { r.writeHead(200, { 'content-type': 'application/json' }); return r.end(spec); }
  const f = path.join(ROOT, u === '/' ? 'story.html' : u); if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
await new Promise(r => srv.listen(0, r)); const port = srv.address().port;
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 540, height: 960 } }); p.on('pageerror', e => console.log('PAGE ERROR', e.message));
await p.goto(`http://localhost:${port}/story.html?spec=/__spec.json#s=${scale}`); await p.waitForFunction(() => window.ready); await p.evaluate(() => window.ready);
const dir = fs.mkdtempSync(path.join(process.env.TMPDIR || '/tmp', 'mmframes-')); const t0 = Date.now();
for (let f = 0; f < 150; f++) { const d = await p.evaluate(f => { window.draw(f); return document.getElementById('c').toDataURL('image/jpeg', .95); }, f);
  fs.writeFileSync(path.join(dir, String(f).padStart(4, '0') + '.jpg'), Buffer.from(d.split(',')[1], 'base64')); }
const still = await p.evaluate(() => { window.draw(); return document.getElementById('c').toDataURL('image/png'); });
fs.writeFileSync(outBase + '.png', Buffer.from(still.split(',')[1], 'base64'));
await b.close(); srv.close();
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', '30', '-i', path.join(dir, '%04d.jpg'), '-i', path.join(ROOT, 'story-audio.m4a'), '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', outBase + '.mp4']);
fs.rmSync(dir, { recursive: true });
console.log(`done in ${((Date.now() - t0) / 1000).toFixed(0)} s → ${outBase}.mp4 + ${outBase}.png`);
