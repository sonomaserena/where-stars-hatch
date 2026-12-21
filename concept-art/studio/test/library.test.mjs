// M4c library and batch work in Chromium at iPhone 13 size: favourites and tags, a plate split into derived
// crops and placed in order as one undoable step, a multi-file fill with a failure and Retry, layout presets
// and shared palettes, the backup carrying library items, and two drafts packaged at once. Emulation only:
// this is not a physical-device test. Images are synthetic.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { deflateSync } from 'node:zlib';
import { startServer } from '../serve.mjs';

let chromium, devices;
try { ({ chromium, devices } = createRequire(import.meta.url)('playwright')); } catch { /* optional */ }

// A small solid-colour PNG, written by hand so the test needs no image library.
function png(w, h, [r, g, b]) {
  const table = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
  const crc = (buf) => { let c = 0xffffffff; for (const x of buf) c = table[(c ^ x) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  const chunk = (type, data) => { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type), data]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([len, td, c]); };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 2;
  const row = Buffer.concat([Buffer.from([0]), Buffer.from(Array.from({ length: w }, () => [r, g, b]).flat())]);
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(Buffer.concat(Array(h).fill(row)))), chunk('IEND', Buffer.alloc(0))]);
}

test('Library and batch work at phone size (Chromium)', { skip: !chromium && 'Playwright not available' }, async (t) => {
  const server = await startServer(0);
  const base = `http://127.0.0.1:${server.address().port}/concept-art/studio/`;
  const browser = await chromium.launch();
  const context = await browser.newContext({ ...devices['iPhone 13'] });
  const page = await context.newPage();
  const problems = [];
  page.on('pageerror', (e) => problems.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') problems.push(m.text()); });
  const answers = [];
  page.on('dialog', (d) => d.type() === 'prompt' ? d.accept(answers.shift() ?? '') : d.accept());
  const api = (fn, arg) => page.evaluate(fn, arg);
  const slots = () => api(() => Object.fromEntries(window.studio.template.slots.filter((s) => s.kind === 'image' && s.id.startsWith('object.turnaround.')).map((s) => [s.id.split('.').pop(), window.studio.project.slots[s.id]?.source ?? null])));
  let t01;
  const openT01 = async () => { await api(() => window.studio.api.showView('library'));
    if (await page.locator('#library-detail.open [data-close-detail]').count()) await page.click('#library-detail [data-close-detail]'); await page.fill('#lib-search', 'T01'); await page.click(`#library-grid [data-art="${t01.path}"]`); await page.waitForSelector('#library-detail h4'); };
  const finished = async () => { await page.waitForSelector('#batch-dialog:not([hidden]) .bd-summary', { timeout: 60000 }); return page.textContent('#batch-dialog'); };
  const closeDialog = () => page.click('#bd-close');
  const noOverflow = () => api(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

  try {
    await page.goto(base + '?nosw&view=projects');
    await api(() => window.studio.ready);
    await api(() => window.studio.api.newSheet('object-turnaround@1'));
    t01 = await api(async () => (await window.studio.api.loadLibrary()).artwork.find((a) => a.code === 'T01'));

    await t.test('favourite and tags are kept on this device and found by search', async () => {
      await openT01();
      const status = await page.textContent('#library-detail');
      // The earlier T01 plate is history since the accepted r01 became T01's only active reference: no register pointer, no approval.
      assert.match(status, /no approval record links to it/);
      assert.match(status, /T01-production-pilot\.json/, 'usage lists the repository sheets');
      await page.click('#lib-fav');
      await page.waitForFunction(() => document.querySelector('#lib-fav')?.textContent === 'Remove favourite');
      await page.fill('#lib-tags', 'Bark, moonlight, bark');
      await page.click('#lib-tags-save');
      await page.waitForFunction(() => document.querySelector('#lib-tags')?.value === 'bark, moonlight');
      await page.fill('#lib-search', 'moonlight');
      await page.waitForFunction(() => document.querySelectorAll('#library-grid [data-art]').length === 1);
      assert.match(await page.textContent('#library-grid'), /★/);
      await page.fill('#lib-search', '');
      await page.selectOption('#lib-show', 'fav');
      assert.equal(await page.locator('#library-grid [data-art]').count(), 1);
      await page.selectOption('#lib-show', 'all');
      assert.equal(await noOverflow(), 0);
    });

    await t.test('a plate splits into derived crops and fills the section in order as one undoable step', async () => {
      await api(() => window.studio.api.select('object.turnaround.front'));
      await openT01();
      await page.click('#library-detail .splitbox summary');
      await page.fill('#sp-rows', '2'); await page.dispatchEvent('#sp-rows', 'change');
      await page.fill('#sp-cols', '3'); await page.dispatchEvent('#sp-cols', 'change');
      await page.waitForFunction(() => /Save 6 crops/.test(document.querySelector('#sp-save')?.textContent));
      await page.click('#sp-place');
      const text = await finished();
      assert.match(text, /5 panels filled in one undoable step/);
      assert.match(text, /1 left over/);
      assert.equal(await noOverflow(), 0, 'progress dialog fits the phone');
      await closeDialog();
      const filled = await slots();
      assert.ok(Object.values(filled).every((s) => s?.startsWith('art-')), 'all five panels use the registered source, not a copy');
      const crops = await api(() => window.studio.api.store.listLibrary('crop'));
      assert.equal(crops.length, 6);
      assert.ok(crops.every((c) => c.source.path === t01.path && c.source.sha256 === t01.sha256), 'every crop keeps its link to the original');
      const crop = await api(() => window.studio.project.slots['object.turnaround.side'].crop);
      assert.deepEqual(crop, crops.find((c) => c.name.endsWith('r1c3')).rect);
      await api(() => window.studio.api.showView('sheet'));
      await page.click('#undo');
      assert.ok(Object.values(await slots()).every((s) => !s), 'one undo clears the whole fill');
    });

    await t.test('a multi-file fill lists the failure and offers Retry, keeping the good files', async () => {
      await api(() => { window.studio.api.showView('sheet'); window.studio.api.select('object.turnaround.front'); window.studio.api.showTool('artwork'); });
      await page.waitForSelector('#ed-batch-files', { state: 'attached' });
      await page.setInputFiles('#ed-batch-files', [
        { name: 'one.png', mimeType: 'image/png', buffer: png(32, 24, [200, 120, 90]) },
        { name: 'notes.txt', mimeType: 'text/plain', buffer: Buffer.from('not an image') },
        { name: 'two.png', mimeType: 'image/png', buffer: png(24, 32, [60, 90, 160]) }]);
      const text = await finished();
      assert.match(text, /2 panels filled/);
      assert.match(text, /notes\.txt is not an image/);
      assert.equal(await page.locator('#bd-retry').count(), 1);
      await page.click('#bd-retry');
      assert.match(await finished(), /1 failed/);
      await closeDialog();
      const s = await slots();
      assert.ok(s.front.startsWith('import-') && s.side.startsWith('import-'), 'the failed file left its panel empty; the next file took the next panel');
      assert.equal(s['three-quarter'], null);
      const status = await api(() => Object.values(window.studio.project.sources).filter((x) => x.name).map((x) => x.status));
      assert.ok(status.length === 2 && status.every((x) => /unreviewed; not approved/.test(x)));
    });

    await t.test('presets and palettes are reusable across sheets of the family', async () => {
      await api(() => window.studio.api.setOptions({ counts: { states: 2 } }));
      await api(() => window.studio.api.showTool('layout'));
      answers.push('Two states');
      await page.click('#preset-save');
      await page.waitForSelector('#preset-pick');
      const swatches = await api(() => window.studio.template.slots.filter((s) => s.kind === 'swatch').map((s) => s.id));
      await api((ids) => { ids.slice(0, 2).forEach((id, i) => window.studio.api.commit({ hex: ['#AA3355', '#335577'][i], name: ['Rose', 'Slate'][i] }, 'test swatch', id)); }, swatches);
      await api(() => window.studio.api.showTool('sheet'));
      answers.push('Test pair');
      await page.click('#palette-save');
      await page.waitForFunction(() => document.querySelector('#palette-pick')?.textContent.includes('Test pair'));

      await api(() => window.studio.api.newSheet('object-turnaround@1'));
      await api(() => window.studio.api.showTool('layout'));
      await page.waitForSelector('#preset-pick');
      await page.click('#preset-apply');
      await page.waitForFunction(() => window.studio.project.template.options?.counts?.states === 2);
      await api(() => window.studio.api.showTool('sheet'));
      await page.waitForSelector('#palette-pick');
      const pick = await page.$eval('#palette-pick', (s) => [...s.options].find((o) => o.textContent.includes('Test pair')).value);
      await page.selectOption('#palette-pick', pick);
      await page.click('#palette-apply');
      await page.waitForFunction((id) => window.studio.project.slots[id]?.hex, swatches[0]);
      const hex = await api((ids) => ids.slice(0, 2).map((id) => window.studio.project.slots[id]?.hex), swatches);
      assert.deepEqual(hex, ['#AA3355', '#335577']);
      const ids = await api(async () => (await window.studio.api.store.listDrafts()).map((d) => d.id).concat(window.studio.project.id));
      assert.equal(new Set(ids).size, 2, 'two sheets of one family started in the same minute keep separate drafts');
    });

    await t.test('the backup carries favourites, tags, crops, presets and palettes', async () => {
      const b = await api(() => window.studio.api.store.exportAll());
      const kinds = b.library.reduce((m, x) => ({ ...m, [x.kind]: (m[x.kind] ?? 0) + 1 }), {});
      assert.deepEqual(kinds, { crop: 6, fav: 1, palette: 1, preset: 1, tags: 1 });
      assert.deepEqual(b.library.find((x) => x.kind === 'tags').tags, ['bark', 'moonlight']);
    });

    await t.test('two drafts package into one file with progress', async () => {
      await api(() => window.studio.api.showView('projects'));
      await page.waitForSelector('#home-batch:not([hidden])');
      assert.equal((await api(() => window.studio.api.store.listDrafts())).length, 2, 'leaving a sheet saves it first');
      await api(() => window.studio.api.showView('projects'));
      await page.waitForSelector('#home-batch:not([hidden])');
      await page.click('#home-batch summary');
      for (const box of await page.locator('[data-batch-draft]').all()) await box.check();
      const download = page.waitForEvent('download', { timeout: 60000 }).catch(() => null);
      await page.click('#home-batch-run');
      const text = await finished();
      assert.match(text, /Finished: all 2 done/);
      assert.match(text, /2 packages in one file/);
      const got = await download;
      const outbox = await page.locator('#home-ready [data-share]').count();
      assert.ok(got ? /^studio-packages-\d{4}-\d{2}-\d{2}\.zip$/.test(got.suggestedFilename()) : outbox === 1, 'downloaded, or waiting under Save or share');
      await closeDialog();
      assert.equal(await noOverflow(), 0);
    });

    await t.test('no page errors', () => assert.deepEqual(problems, []));
  } finally {
    await browser.close();
    server.close();
  }
});
