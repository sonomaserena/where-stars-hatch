// End-to-end check of the Studio page in Chromium: preview, import, edit, save/reopen, SVG and PNG export.
// Skips when Playwright is not installed. Run: node --test concept-art/studio/test/*.test.mjs
import { layoutEntries } from '../src/catalog.js';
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

test('M1 pilot in the Studio page (Chromium)', { skip: !chromium && 'Playwright not available' }, async (t) => {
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
    await page.goto(`http://127.0.0.1:${server.address().port}/concept-art/studio/?nosw&project=projects/T01-cloudblossom-pilot.json`);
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
      await page.evaluate(() => window.studio.api.showTool('export'));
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
      await page.evaluate(() => window.studio.api.showTool('export'));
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

// The Studio workspace: projects, blank sheets, layout controls, placeholders, autosave, library,
// plans, the populated reference sheet and offline reopening.
test('Studio workspace in Chromium', { skip: !chromium && 'Playwright not available' }, async (t) => {
  const server = await startServer(0);
  const base = `http://127.0.0.1:${server.address().port}/concept-art/studio/`;
  const browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width: 1600, height: 1000 }, acceptDownloads: true });
  const page = await context.newPage();
  const problems = [];
  page.on('pageerror', (e) => problems.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') problems.push(m.text()); });
  const ready = async () => { await page.evaluate(() => window.studio.ready); await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(400); };
  const S = (fn, arg) => page.evaluate(fn, arg);
  const groups = async () => slotGroups(await S(() => document.querySelector('#stage svg').outerHTML.replace(/<rect data-ui="highlight"[^>]*\/>/, '')));
  try {
    await page.goto(base + '?nosw');
    await ready();

    await t.test('home offers every blank template family and the repository projects', async () => {
      assert.equal(await page.locator('[data-new]').count(), layoutEntries().length);
      assert.equal(await page.locator('#view-projects').isVisible(), true);
      const repo = await page.locator('#home-repo').innerText();
      assert.match(repo, /T01 Cloudblossom Tree/);
    });

    await t.test('a new blank sheet opens with page tabs, placeholders and an autosaved draft', async () => {
      await page.click('[data-new="environment-tree@1"]');
      await page.waitForFunction(() => window.studio.project && window.studio.view === 'sheet');
      await ready();
      assert.equal(await page.locator('#pages [data-page]').count(), 2);
      const s = await S(() => ({ errors: window.studio.checks.errors, overflow: window.studio.checks.overflow, ph: document.querySelectorAll('#stage [data-placeholder="true"]').length,
        images: window.studio.template.slots.filter((x) => x.page === window.studio.page && x.kind === 'image').length }));
      assert.deepEqual(s.errors, []); assert.deepEqual(s.overflow, []);
      assert.equal(s.ph, s.images);
      await page.waitForFunction(() => /saved on this device/.test(document.getElementById('save-state').textContent));
      const drafts = await S(() => window.studio.api.store.listDrafts());
      assert.equal(drafts.length, 1);
    });

    await t.test('layout controls hide sections, change counts and reflow without losing work', async () => {
      await S(() => window.studio.api.select('identity.look-closer.detail-1.label'));
      await page.fill('#ed-text', 'KEEP ME'); await page.locator('#ed-text').dispatchEvent('change');
      await S(() => window.studio.api.showTool('layout'));
      await page.uncheck('[data-opt-section="look-closer"]');
      await page.waitForFunction(() => !window.studio.template.slots.some((s) => s.section === 'look-closer'));
      assert.equal(await S(() => window.studio.project.parked['identity.look-closer.detail-1.label'].text), 'KEEP ME');
      await page.check('[data-opt-section="look-closer"]');
      await page.waitForFunction(() => window.studio.project.slots['identity.look-closer.detail-1.label']?.text === 'KEEP ME');
      await page.fill('#cnt-look-closer', '2'); await page.locator('#cnt-look-closer').dispatchEvent('change');
      await page.waitForFunction(() => window.studio.template.slots.filter((s) => s.section === 'look-closer' && s.kind === 'image').length === 2);
      await ready();
      assert.deepEqual(await S(() => window.studio.checks.overflow), []);
    });

    await t.test('placeholder art fills every empty slot and never counts as coverage', async () => {
      await S(() => window.studio.api.fillPlaceholders());
      await ready();
      const s = await S(() => ({ errors: window.studio.checks.errors, cov: window.studio.checks.coverage.reduce((n, c) => n + c.filled, 0), status: Object.values(window.studio.sourceStatus),
        missing: document.querySelectorAll('#stage [data-missing]').length, empty: document.querySelectorAll('#stage rect[data-placeholder="true"]').length }));
      assert.deepEqual(s.errors, []); assert.equal(s.cov, 0); assert.equal(s.missing, 0); assert.equal(s.empty, 0);
      assert.ok(s.status.length > 0 && s.status.every((x) => x === 'verified'));
      assert.match(await page.locator('#checks').innerText(), /placeholders do not count/);
    });

    await t.test('page two renders, and every page exports at full size', async () => {
      await page.click('[data-page="construction"]');
      await ready();
      assert.equal(await S(() => window.studio.page), 'construction');
      assert.ok((await page.locator('#stage').innerText()).includes('MODULAR PIECES'));
      const sizes = await S(async () => Promise.all(window.studio.template.pages.map(async (p) => { const b = await window.studio.api.exportPngBlob(1, p.id); const bm = await createImageBitmap(b); return [bm.width, bm.height]; })));
      assert.deepEqual(sizes, [[1536, 1024], [1536, 1024]]);
      const svg = await S(() => window.studio.api.exportSvgString(1, 'construction'));
      assert.ok(svg.includes('&quot;page&quot;:&quot;construction&quot;'), 'provenance names the page');
      assert.ok(!/href="(?!data:|#)/.test(svg));
    });

    await t.test('the draft survives a reload and reopens identically', async () => {
      await page.click('[data-page="identity"]'); await ready();
      const before = await groups();
      await S(() => window.studio.saved());
      await page.goto(base + '?nosw'); await ready();
      await page.click('[data-draft]');
      await page.waitForFunction(() => window.studio.view === 'sheet'); await ready();
      const norm = (g) => Object.fromEntries(Object.entries(g).map(([k, v]) => [k, v.replace(/href="[^"]*"/g, '')]));
      assert.deepEqual(norm(await groups()), norm(before));
      assert.equal(await S(() => window.studio.project.slots['identity.look-closer.detail-1.label'].text), 'KEEP ME');
    });

    await t.test('a library artwork goes into the chosen slot, verified by checksum', async () => {
      await S(() => window.studio.api.select('identity.seasons.spring'));
      await page.click('#ed-library');
      await page.waitForFunction(() => document.querySelectorAll('#library-grid [data-art]').length > 50);
      await page.fill('#lib-search', 'cloudblossom');
      await page.click('#library-grid [data-art="concept-art/environment/T01-cloudblossom-tree.png"]');
      await page.click('[data-lib-use]');
      await page.waitForFunction(() => window.studio.sourceStatus['art-796f7dd2c7'] === 'verified');
      const a = await S(() => window.studio.project.slots['identity.seasons.spring']);
      assert.equal(a.source, 'art-796f7dd2c7');
      assert.equal(a.placeholder, false);
      assert.deepEqual(a.crop, { x: 0, y: 0, w: 1536, h: 1024 });
    });

    await t.test('locked slots refuse edits until unlocked', async () => {
      await S(() => window.studio.api.select('identity.seasons.spring'));
      await page.check('#ed-locked');
      await page.waitForFunction(() => window.studio.project.slots['identity.seasons.spring'].locked === true);
      assert.equal(await page.locator('#ed-zoom').isDisabled(), true);
    });

    await t.test('plans show status and a copyable brief', async () => {
      await page.click('[data-view="plans"]');
      await page.click('[data-plan="T02-species-turnaround-r01"]');
      const text = await page.locator('#plan-detail').innerText();
      assert.match(text, /approved/);
      assert.match(await page.locator('#plan-brief').innerText(), /^T02-r01 · Lantern Willow/);
    });

    await t.test('the populated T01 reference sheet loads verified, unclipped and never enlarged', async () => {
      await page.goto(base + '?nosw&project=projects/T01-cloudblossom-reference-sheet.json'); await ready();
      for (const pg of ['identity', 'construction']) {
        await S((p) => window.studio.api.setPage(p), pg); await ready();
        const s = await S(() => ({ errors: window.studio.checks.errors, overflow: window.studio.checks.overflow, status: window.studio.sourceStatus, up: window.studio.checks.raster.filter((r) => r.upsampled).length }));
        assert.deepEqual(s, { errors: [], overflow: [], status: { 't01-plate': 'verified' }, up: 0 }, pg);
      }
    });

    await t.test('no page errors', () => assert.deepEqual(problems, []));

    await t.test('installed shell reopens offline', async () => {
      const off = await context.newPage();
      await off.goto(base);
      await off.evaluate(() => window.studio.ready);
      await off.evaluate(() => navigator.serviceWorker.ready);
      await off.reload(); await off.evaluate(() => window.studio.ready);
      await off.waitForFunction(() => !!navigator.serviceWorker.controller);
      await off.click('[data-view="library"]'); await off.waitForTimeout(800); // warms the cache with the library index and thumbnails
      await context.setOffline(true);
      await off.reload();
      await off.evaluate(() => window.studio.ready);
      assert.equal(await off.locator('[data-new]').count(), layoutEntries().length);
      await off.click('[data-new="ground-cover@1"]');
      await off.waitForFunction(() => window.studio.view === 'sheet');
      assert.ok(await off.evaluate(() => document.querySelectorAll('#stage [data-slot]').length > 20));
      await context.setOffline(false);
    });

    if (process.env.STUDIO_SHOTS) {
      const dir = process.env.STUDIO_SHOTS;
      await page.screenshot({ path: join(dir, 'workspace-sheet.png') });
      const phone = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
      await phone.goto(base + '?nosw&project=projects/T01-cloudblossom-reference-sheet.json'); await phone.evaluate(() => window.studio.ready); await phone.waitForTimeout(800);
      await phone.screenshot({ path: join(dir, 'workspace-phone.png') });
    }
  } finally {
    await browser.close();
    server.close();
  }
});
