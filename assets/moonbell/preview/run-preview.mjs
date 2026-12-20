// Headless PlayCanvas checks of the Moonbell runtime GLBs, rendered by preview.html in Chromium (software WebGL).
//
//   node assets/moonbell/preview/run-preview.mjs RAW.glb PACKED.glb OUT_DIR
//
// Paths are relative to the repository root, which is served on 127.0.0.1:8766 for the run. Writes into OUT_DIR:
//   raw-vs-packed.jpg/.json  the same eight poses from both files and the pixels that clearly differ (> 24/255)
//   views.png                front, side, back and three-quarter, closed and open (afternoon); open and no glow (dusk)
//   glow.json, glow.png      dusk, transparent background, light on and off: coverage (alpha) must be identical
//   opening.mp4, closing.mp4 the clips at 24 fps, three-quarter view at dusk with the light on
//   phone.png, phone-silhouette.png   a portrait phone (390 x 844 CSS px at 2x) from the garden's wandering camera,
//                            the plant beside a resident; and the same in one dark colour
//   materials.json           what PlayCanvas actually made of the materials (sheen, gloss, emissive, morphs, skin)
// Emulation only: Chromium's SwiftShader, not a phone GPU. Device results are recorded separately.
import { createRequire } from 'node:module';
import { spawn, execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { join, resolve } from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright');   // the environment's preinstalled Playwright (NODE_PATH)

const [rawGlb, packedGlb, outDir] = process.argv.slice(2);
if (!rawGlb || !packedGlb || !outDir) throw new Error('Usage: run-preview.mjs RAW.glb PACKED.glb OUT_DIR');
const root = resolve(new URL('../../..', import.meta.url).pathname);
mkdirSync(outDir, { recursive: true });
const url = p => '/' + p.replace(/^\/+/, '');
const PORT = 8766;
const srv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: root, stdio: 'ignore' });
await new Promise(r => setTimeout(r, 900));
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });

async function page(w, h, extra = '') {
  const p = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  p.on('console', m => { if (m.type() === 'error') console.log('page:', m.text()); });
  p.on('pageerror', e => console.log('page error:', e.message));
  await p.goto(`http://127.0.0.1:${PORT}/assets/moonbell/preview/preview.html?headless&w=${w}&h=${h}${extra}`);
  await p.waitForFunction('window.MB_READY', null, { timeout: 60000 });
  return p;
}
const pngOf = dataUrl => Buffer.from(dataUrl.split(',')[1], 'base64');
// decode PNG data URLs inside the page (canvas), returning raw RGBA for diffing in Node
async function pixels(p, dataUrls) {
  return p.evaluate(async urls => Promise.all(urls.map(async u => {
    const img = new Image(); img.src = u; await img.decode();
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
    const g = c.getContext('2d'); g.drawImage(img, 0, 0); return Array.from(g.getImageData(0, 0, c.width, c.height).data);
  })), dataUrls);
}
function montage(files, cols, out, tile) {   // ffmpeg's tile filter makes a contact sheet without new dependencies
  const rows = Math.ceil(files.length / cols), inputs = files.flatMap(f => ['-i', f]);
  const scaled = files.map((_, i) => `[${i}:v]scale=${tile}[s${i}]`).join(';');
  const stack = files.map((_, i) => `[s${i}]`).join('') + `xstack=inputs=${files.length}:layout=` +
    files.map((_, i) => `${(i % cols) ? Array.from({ length: i % cols }, () => 'w0').join('+') : '0'}_${Math.floor(i / cols) ? Array.from({ length: Math.floor(i / cols) }, () => 'h0').join('+') : '0'}`).join('|') + ':fill=white';
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...inputs, '-filter_complex', files.length > 1 ? `${scaled};${stack}` : `[0:v]scale=${tile}`, '-frames:v', '1', out]);
}
const tmp = join(outDir, '.frames'); rmSync(tmp, { recursive: true, force: true }); mkdirSync(tmp);
const report = { emulation: 'Chromium (Playwright) with SwiftShader software WebGL; not a phone GPU', files: { raw: rawGlb, packed: packedGlb } };

try {
  // 1. raw against packed, same poses
  {
    const p = await page(480, 480);
    const poses = [['Opening', 0], ['Opening', 1.1], ['Opening', 2.2], ['Opening', 2.95], ['Opening', 4.25], ['Closing', 2.6], ['Sway', 1.5], ['Sway', 4.5]];
    const shots = {};
    for (const [tag, file] of [['raw', rawGlb], ['packed', packedGlb]]) {
      shots[tag] = await p.evaluate(async ({ file, poses }) => {
        const e = await MB.loadPlant(file); MB.light('afternoon'); MB.view('threequarter');
        const out = []; for (const [c, t] of poses) { MB.pose(c, t); out.push(MB.frame()); }
        e.destroy(); return out;
      }, { file: url(file), poses });
    }
    const A = await pixels(p, shots.raw), B = await pixels(p, shots.packed), rows = [];
    poses.forEach(([c, t], i) => {
      const a = A[i], b = B[i]; let diff = 0, big = 0, max = 0;
      for (let k = 0; k < a.length; k += 4) {
        const d = Math.max(Math.abs(a[k] - b[k]), Math.abs(a[k + 1] - b[k + 1]), Math.abs(a[k + 2] - b[k + 2]));
        if (d > 0) diff++; if (d > 24) big++; if (d > max) max = d;
      }
      rows.push({ clip: c, time: t, imagePixels: a.length / 4, anyDifference: diff, clearlyDifferent: big, maxChannelDiff: max });
    });
    report.rawVsPacked = rows; console.table(rows);
    const files = [];
    shots.raw.forEach((u, i) => { const f = join(tmp, `raw${i}.png`); writeFileSync(f, pngOf(u)); files.push(f); });
    shots.packed.forEach((u, i) => { const f = join(tmp, `packed${i}.png`); writeFileSync(f, pngOf(u)); files.push(f); });
    montage(files, poses.length, join(outDir, 'raw-vs-packed.jpg'), '240:240');
    await p.close();
  }
  // 2. concept-comparison views from the packed file
  {
    const p = await page(420, 420);
    const shots = await p.evaluate(async file => {
      await MB.loadPlant(file); const out = [];
      for (const [light, glow, c, t] of [['afternoon', true, 'Opening', 0], ['afternoon', true, 'Opening', 4.25]])
        for (const v of ['front', 'side', 'back', 'threequarter']) { MB.light(light); MB.glow(glow); MB.view(v); MB.pose(c, t); out.push(MB.frame()); }
      for (const glow of [true, false]) for (const v of ['front', 'threequarter']) { MB.light('dusk'); MB.glow(glow); MB.view(v); MB.pose('Opening', 4.25); out.push(MB.frame()); }
      return out;
    }, url(packedGlb));
    const files = shots.map((u, i) => { const f = join(tmp, `view${i}.png`); writeFileSync(f, pngOf(u)); return f; });
    montage(files, 4, join(outDir, 'views.png'), '420:420');
    await p.close();
  }
  // 3. light off changes nothing but the light: identical coverage, colour change only at the pearls
  {
    const p = await page(420, 420, '&transparent&noground');
    const shots = await p.evaluate(async file => {
      await MB.loadPlant(file); const out = [];
      for (const v of ['front', 'threequarter']) for (const glow of [true, false]) { MB.light('dusk'); MB.glow(glow); MB.view(v); MB.pose('Opening', 4.25); out.push(MB.frame()); }
      return out;
    }, url(packedGlb));
    const px = await pixels(p, shots), res = [];
    for (const [i, v] of [[0, 'front'], [2, 'threequarter']]) {
      const on = px[i], off = px[i + 1]; let alphaDiff = 0, colourDiff = 0, x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1, covered = 0;
      for (let k = 0; k < on.length; k += 4) {
        if (on[k + 3] > 0) covered++;
        if (on[k + 3] !== off[k + 3]) alphaDiff++;
        const d = Math.max(Math.abs(on[k] - off[k]), Math.abs(on[k + 1] - off[k + 1]), Math.abs(on[k + 2] - off[k + 2]));
        if (d > 24) { colourDiff++; const x = (k / 4) % 420, y = Math.floor(k / 4 / 420); x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
      }
      res.push({ view: v, plantPixels: covered, coverageDifferentPixels: alphaDiff, colourClearlyDifferentPixels: colourDiff, colourChangeBox: colourDiff ? [x0, y0, x1, y1] : null });
    }
    report.glow = res; console.table(res);
    writeFileSync(join(outDir, 'glow.json'), JSON.stringify(res, null, 1));
    const files = shots.map((u, i) => { const f = join(tmp, `glow${i}.png`); writeFileSync(f, pngOf(u)); return f; });
    montage(files, 4, join(outDir, 'glow.png'), '420:420');
    await p.close();
  }
  // 4. motion previews
  for (const [clip, secs] of [['Opening', 4.25], ['Closing', 5.0]]) {
    const p = await page(540, 540);
    const n = Math.round(secs * 24) + 1;
    await p.evaluate(async file => { await MB.loadPlant(file); MB.light('dusk'); MB.glow(true); MB.view('threequarter'); }, url(packedGlb));
    for (let i = 0; i < n; i++) {
      const u = await p.evaluate(({ clip, t }) => { MB.pose(clip, t); return MB.frame(); }, { clip, t: i / 24 });
      writeFileSync(join(tmp, `${clip}-${String(i).padStart(4, '0')}.png`), pngOf(u));
    }
    // a one-second hold on the last frame, so the settled shape can be seen
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', '24', '-i', join(tmp, `${clip}-%04d.png`), '-vf', 'tpad=stop_mode=clone:stop_duration=1,format=yuv420p',
      '-c:v', 'libx264', '-crf', '20', '-movflags', '+faststart', join(outDir, `${clip.toLowerCase()}.mp4`)]);
    await p.close();
  }
  // 5. phone scale: a portrait phone from the garden camera, plant beside a resident; then the dark silhouette
  {
    const p = await page(780, 1688);
    const [shot, sil, dusk] = await p.evaluate(async file => {
      await MB.loadPlant(file); await MB.loadDoll(-0.75); MB.light('afternoon'); MB.gardenCamera([-0.35, 0, 0]); MB.pose('Opening', 4.25);
      const a = MB.frame(); MB.silhouette(true); const b = MB.frame(); MB.silhouette(false); MB.light('dusk'); MB.glow(true); const c = MB.frame();
      return [a, b, c];
    }, url(packedGlb));
    writeFileSync(join(outDir, 'phone.png'), pngOf(shot)); writeFileSync(join(outDir, 'phone-silhouette.png'), pngOf(sil)); writeFileSync(join(outDir, 'phone-dusk.png'), pngOf(dusk));
    await p.close();
  }
  // 6. what PlayCanvas built
  {
    const p = await page(200, 200);
    report.materials = await p.evaluate(async file => { await MB.loadPlant(file); return MB.materialReport(); }, url(packedGlb));
    writeFileSync(join(outDir, 'materials.json'), JSON.stringify(report.materials, null, 1));
    await p.close();
  }
  writeFileSync(join(outDir, 'preview-report.json'), JSON.stringify(report, null, 1));
  console.log('PREVIEW_OK', outDir);
} finally {
  await browser.close(); srv.kill(); rmSync(tmp, { recursive: true, force: true });
}
