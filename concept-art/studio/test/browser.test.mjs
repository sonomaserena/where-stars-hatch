// End-to-end check of the Studio page in Chromium: preview, import, edit, save/reopen, SVG and PNG export.
// Skips when Playwright is not installed. Run: node --test concept-art/studio/test/*.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { startServer } from '../serve.mjs';
import { slotGroups } from '../src/compose.js';

let chromium;
try { ({ chromium } = createRequire(import.meta.url)('playwright')); } catch { /* optional */ }
const fixture = fileURLToPath(new URL('fixtures/test-fixture-panel.png', import.meta.url));
const plate = readFileSync(new URL('../../environment/T01-cloudblossom-tree.png', import.meta.url));

test('Studio page in Chromium', { skip: !chromium && 'Playwright not available' }, async (t) => {
  const server = await startServer(0);
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1600, height: 1000 }, acceptDownloads: true });
  const problems = [];
  page.on('pageerror', (e) => problems.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') problems.push(m.text()); });
  const stageGroups = async () => slotGroups(await page.evaluate(() => document.querySelector('#stage svg').outerHTML.replace(/<rect data-ui="highlight"[^>]*\/>/, '')));
  const changed = (a, b) => Object.keys(a).filter((k) => a[k] !== b[k]);
  const select = (id) => page.evaluate((x) => window.studio.api.select(x), id);
  const settle = () => page.waitForTimeout(300);
  try {
    await page.goto(`http://127.0.0.1:${server.address().port}/concept-art/studio/`);
    await page.evaluate(() => window.studio.ready);
    await page.evaluate(() => document.fonts.ready);
    await settle();

    await t.test('loads the pilot with verified source, no missing assets and no clipped text', async () => {
      const s = await page.evaluate(() => ({ status: window.studio.sourceStatus, checks: window.studio.checks, missing: document.querySelectorAll('#stage [data-missing]').length,
        fonts: [...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family) }));
      assert.deepEqual(s.status, { 't01-plate': 'verified' });
      assert.deepEqual(s.checks.errors, []);
      assert.deepEqual(s.checks.overflow, []);
      assert.equal(s.missing, 0);
      for (const f of ['WSH Display', 'WSH Text', 'WSH Italic']) assert.ok(s.fonts.includes(f), f + ' loaded');
    });

    const before = await stageGroups();

    await t.test('importing an image into one slot leaves every other slot identical', async () => {
      await select('view-front');
      await page.setInputFiles('#ed-import', fixture);
      await page.waitForFunction(() => window.studio.project.slots['view-front'].source.startsWith('import-'));
      await settle();
      const after = await stageGroups();
      assert.deepEqual(changed(before, after), ['view-front']);
      const a = await page.evaluate(() => window.studio.project.slots['view-front']);
      assert.deepEqual(a.crop, { x: 0, y: 0, w: 480, h: 360 });
    });

    await t.test('fit/crop edit and text edit each touch only their slot', async () => {
      let prev = await stageGroups();
      await page.fill('#ed-crop-x', '40');
      await page.fill('#ed-crop-w', '400');
      await page.selectOption('#ed-fit', 'cover');
      await settle();
      let now = await stageGroups();
      assert.deepEqual(changed(prev, now), ['view-front']);
      prev = now;
      await select('label-view-front');
      await page.fill('#ed-text', 'FRONT (TEST FIXTURE)');
      await page.locator('#ed-text').dispatchEvent('change');
      await settle();
      now = await stageGroups();
      assert.deepEqual(changed(prev, now).filter((k) => k !== 'view-front'), ['label-view-front']);
      assert.deepEqual(await page.evaluate(() => window.studio.checks.overflow), []);
    });

    await t.test('saved project reopens to an identical sheet', async () => {
      const edited = await stageGroups();
      const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#save-project')]);
      const file = await dl.path();
      const saved = JSON.parse(readFileSync(file, 'utf8'));
      assert.ok(saved.sources['t01-plate'].data.startsWith('data:image/png;base64,'), 'plate embedded for portability');
      assert.equal(saved.sources['t01-plate'].path, 'concept-art/environment/T01-cloudblossom-tree.png');
      assert.ok(saved.history.length >= 3);
      await page.reload();
      await page.evaluate(() => window.studio.ready);
      await page.setInputFiles('#open-project', file);
      await page.waitForFunction(() => window.studio.project.slots['label-view-front'].text === 'FRONT (TEST FIXTURE)');
      await settle();
      const reopened = await stageGroups();
      const norm = (g) => Object.fromEntries(Object.entries(g).map(([k, v]) => [k, v.replace(/href="[^"]*"/g, '')]));
      assert.deepEqual(norm(reopened), norm(edited));
      assert.deepEqual(await page.evaluate(() => window.studio.sourceStatus), { 't01-plate': 'verified', [saved.slots['view-front'].source]: 'verified' });
    });

    await t.test('SVG export is self-contained with provenance', async () => {
      const svg = await page.evaluate(() => window.studio.api.exportSvgString(1));
      assert.ok(svg.includes('<metadata id="wsh-studio-provenance">'));
      assert.ok(svg.includes("@font-face{font-family:'WSH Display';src:url(data:font/woff2;base64,"));
      assert.ok(!/href="(?!data:|#)/.test(svg), 'no external references');
      assert.ok(!svg.includes('data-ui='), 'no editor overlays exported');
      t.diagnostic(`SVG export ${(svg.length / 1e6).toFixed(2)} MB`);
    });

    await page.reload();
    await page.evaluate(() => window.studio.ready);
    await settle();

    await t.test('PNG export at 1x matches the plate pixels and the exact swatch values', async () => {
      const r = await page.evaluate(async (plateB64) => {
        const t0 = performance.now();
        const blob = await window.studio.api.exportPngBlob(1);
        const ms = performance.now() - t0;
        const read = async (b) => { const bm = await createImageBitmap(b); const c = new OffscreenCanvas(bm.width, bm.height); const x = c.getContext('2d'); x.drawImage(bm, 0, 0); return { w: bm.width, h: bm.height, d: x.getImageData(0, 0, bm.width, bm.height).data }; };
        const out = await read(blob);
        const src = await read(await (await fetch('data:image/png;base64,' + plateB64)).blob());
        const px = (img, x, y) => { const i = (y * img.w + x) * 4; return [img.d[i], img.d[i + 1], img.d[i + 2]]; };
        // Mean difference inside panels (feathered edges excluded), where the composition places the plate 1:1.
        const tpl = window.studio.template; const proj = window.studio.project;
        let sum = 0, n = 0;
        for (const s of tpl.slots.filter((s) => s.kind === 'image')) {
          const b = s.box; const f = (proj.slots[s.id].feather ?? 0) * 2 + 2;
          for (let y = b.y + f; y < b.y + b.h - f; y += 3) for (let x = b.x + f; x < b.x + b.w - f; x += 3) {
            const a = px(out, x, y), c = px(src, x, y); sum += Math.abs(a[0] - c[0]) + Math.abs(a[1] - c[1]) + Math.abs(a[2] - c[2]); n += 3;
          }
        }
        const swatches = tpl.slots.filter((s) => s.kind === 'swatch').map((s) => {
          const b = s.box; const p = px(out, b.x + Math.round(b.w / 2), b.y + b.w - 5);
          return { id: s.id, want: proj.slots[s.id].hex, got: '#' + p.map((v) => v.toString(16).padStart(2, '0').toUpperCase()).join('') };
        });
        return { w: out.w, h: out.h, bytes: blob.size, ms, meanAbsDiff: sum / n, swatches };
      }, plate.toString('base64'));
      assert.equal(r.w, 1536); assert.equal(r.h, 1024);
      assert.ok(r.meanAbsDiff < 2, 'panel pixels match the approved plate (mean abs diff ' + r.meanAbsDiff.toFixed(3) + ')');
      for (const s of r.swatches) assert.equal(s.got, s.want, s.id);
      t.diagnostic(`PNG 1x ${(r.bytes / 1e6).toFixed(2)} MB in ${Math.round(r.ms)} ms; mean panel difference ${r.meanAbsDiff.toFixed(3)}/255`);
    });

    await t.test('PNG export at 2x is flagged as enlargement, not added detail', async () => {
      await page.selectOption('#export-scale', '2');
      await settle();
      const r = await page.evaluate(async () => { const b = await window.studio.api.exportPngBlob(2); const bm = await createImageBitmap(b); return { w: bm.width, h: bm.height, bytes: b.size, up: window.studio.checks.raster.filter((x) => x.upsampled).length, total: window.studio.checks.raster.length }; });
      assert.equal(r.w, 3072); assert.equal(r.h, 2048);
      assert.equal(r.up, r.total);
      assert.match(await page.locator('#checks').innerText(), /enlarged beyond their source pixels/);
      t.diagnostic(`PNG 2x ${(r.bytes / 1e6).toFixed(2)} MB`);
    });

    await t.test('no page errors', () => assert.deepEqual(problems, []));
    if (process.env.STUDIO_SHOTS) {
      const dir = process.env.STUDIO_SHOTS;
      await page.selectOption('#export-scale', '1');
      writeFileSync(join(dir, 'pilot-export.png'), Buffer.from(await page.evaluate(async () => { const b = await window.studio.api.exportPngBlob(1); return [...new Uint8Array(await b.arrayBuffer())]; })));
      const phone = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
      await phone.goto(page.url()); await phone.evaluate(() => window.studio.ready); await phone.waitForTimeout(600);
      await phone.screenshot({ path: join(dir, 'phone.png'), fullPage: false });
    }
  } finally {
    await browser.close();
    server.close();
  }
});

