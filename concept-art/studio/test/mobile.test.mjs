// M2b checks in Chromium: direct manipulation of artwork, canvas navigation, crop editor, undo/redo,
// whole-device backup and restore, and the phone and tablet layouts. Touch is emulated through the
// DevTools protocol; this is simulated mobile behaviour, not a test on a real iPhone or iPad.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { startServer } from '../serve.mjs';
import { slotGroups } from '../src/compose.js';

let chromium, devices;
try { ({ chromium, devices } = createRequire(import.meta.url)('playwright')); } catch { /* optional */ }
const REF = '?nosw&project=projects/T01-cloudblossom-reference-sheet.json';
const SLOT = 'identity.seasons.summer';

async function open(browser, base, options) {
  const context = await browser.newContext({ acceptDownloads: true, ...options });
  const page = await context.newPage();
  const problems = [];
  page.on('pageerror', (e) => problems.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') problems.push(m.text()); });
  await page.goto(base + REF);
  await page.evaluate(() => window.studio.ready);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(400);
  return { context, page, problems, S: (fn, arg) => page.evaluate(fn, arg) };
}
const groups = async (S) => slotGroups(await S(() => document.querySelector('#stage svg').outerHTML.replace(/<rect data-ui="highlight"[^>]*\/>/, '')));
const changed = (a, b) => Object.keys(a).filter((k) => a[k] !== b[k]);
const centre = (page, id) => page.evaluate((x) => { // screen point at the middle of a slot's panel box
  const st = window.studio, slot = st.template.slots.find((s) => s.id === x || s.contentFrom === x);
  const r = document.getElementById('stage-wrap').getBoundingClientRect(), b = slot.box, c = st.cam;
  return { x: r.left + c.x + (b.x + b.w / 2) * c.s, y: r.top + c.y + (b.y + b.h / 2) * c.s };
}, id);
async function touch(cdp, type, points) {
  await cdp.send('Input.dispatchTouchEvent', { type, touchPoints: points.map((p, i) => ({ x: p.x, y: p.y, id: i })) });
}
async function pinch(page, cdp, c, from, to, steps = 8) {
  await touch(cdp, 'touchStart', [{ x: c.x - from, y: c.y }, { x: c.x + from, y: c.y }]);
  for (let i = 1; i <= steps; i++) { const d = from + (to - from) * i / steps; await touch(cdp, 'touchMove', [{ x: c.x - d, y: c.y }, { x: c.x + d, y: c.y }]); }
  await touch(cdp, 'touchEnd', []);
  await page.waitForTimeout(250);
}

test('M2b mobile workspace in Chromium (simulated touch)', { skip: !chromium && 'Playwright not available' }, async (t) => {
  const server = await startServer(0);
  const base = `http://127.0.0.1:${server.address().port}/concept-art/studio/`;
  const browser = await chromium.launch();
  try {
    await t.test('desktop: dragging the selected artwork moves only that slot, as one undoable step', async () => {
      const { page, problems, S, context } = await open(browser, base, { viewport: { width: 1600, height: 1000 } });
      await S((id) => window.studio.api.select(id), SLOT);
      const before = await groups(S);
      const c = await centre(page, SLOT);
      await page.mouse.move(c.x, c.y); await page.mouse.down();
      for (let i = 1; i <= 6; i++) await page.mouse.move(c.x + 8 * i, c.y + 3 * i);
      await page.mouse.up(); await page.waitForTimeout(250);
      const a = await S((id) => window.studio.project.slots[id], SLOT);
      assert.ok(a.offset.x > 20 && a.offset.y > 5, `offset moved: ${JSON.stringify(a.offset)}`);
      assert.deepEqual(changed(before, await groups(S)), [SLOT]);
      assert.equal(await S(() => window.studio.undo.length), 1);
      await S(() => window.studio.api.undo());
      assert.deepEqual(changed(before, await groups(S)), [], 'undo restores the sheet');
      await S(() => window.studio.api.redo());
      assert.deepEqual(changed(before, await groups(S)), [SLOT], 'redo reapplies');
      assert.deepEqual(problems, []);
      await context.close();
    });

    await t.test('desktop: tapping selects, zoom buttons and fit move the camera', async () => {
      const { page, S, problems, context } = await open(browser, base, { viewport: { width: 1600, height: 1000 } });
      const c = await centre(page, 'identity.seasons.winter');
      await page.mouse.click(c.x, c.y);
      assert.equal(await S(() => window.studio.selected), 'identity.seasons.winter');
      const s0 = await S(() => window.studio.cam.s);
      await page.click('#zoom-in'); await page.click('#zoom-in');
      assert.ok(await S(() => window.studio.cam.s) > s0 * 1.5);
      await page.click('#zoom-fit');
      assert.equal(await S(() => window.studio.cam.s), s0);
      assert.deepEqual(problems, []);
      await context.close();
    });

    await t.test('desktop: the crop editor sets the crop in source pixels', async () => {
      const { page, S, problems, context } = await open(browser, base, { viewport: { width: 1600, height: 1000 } });
      await S((id) => window.studio.api.select(id), SLOT);
      const crop0 = await S((id) => window.studio.project.slots[id].crop, SLOT);
      await page.click('#ed-crop');
      await page.waitForSelector('#crop-dialog:not([hidden])');
      await page.waitForTimeout(200);
      const h = await page.locator('#crop-box i[data-h="se"]').boundingBox();
      await page.mouse.move(h.x + 10, h.y + 10); await page.mouse.down();
      await page.mouse.move(h.x - 30, h.y - 30, { steps: 5 }); await page.mouse.up();
      await page.click('#crop-apply');
      const crop1 = await S((id) => window.studio.project.slots[id].crop, SLOT);
      assert.equal(crop1.x, crop0.x); assert.equal(crop1.y, crop0.y);
      assert.ok(crop1.w < crop0.w && crop1.h < crop0.h, `${JSON.stringify(crop0)} -> ${JSON.stringify(crop1)}`);
      assert.deepEqual(problems, []);
      await context.close();
    });

    await t.test('backup holds every draft and restoring it brings a deleted draft back', async () => {
      const { page, S, problems, context } = await open(browser, base, { viewport: { width: 1280, height: 900 } });
      await S((id) => window.studio.api.select(id), 'identity.header.title');
      await S(() => window.studio.api.commit({ text: 'BACKUP CHECK' }, 'test', 'identity.header.title'));
      await S(() => window.studio.saved());
      await S(() => window.studio.api.showView('projects'));
      const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#backup-all')]);
      const bundle = JSON.parse(readFileSync(await dl.path(), 'utf8'));
      assert.equal(bundle.format, 'wsh-studio-backup');
      const id = 'T01-cloudblossom-reference-sheet';
      assert.ok(bundle.drafts.some((d) => d.id === id && d.project.slots['identity.header.title'].text === 'BACKUP CHECK'));
      await S((x) => window.studio.api.store.deleteDraft(x), id);
      assert.equal(await S((x) => window.studio.api.store.getDraft(x), id), undefined);
      await page.setInputFiles('#restore-backup', await dl.path());
      await page.waitForFunction(() => document.querySelectorAll('#home-drafts [data-draft]').length > 0);
      const d = await S((x) => window.studio.api.store.getDraft(x), id);
      assert.equal(d.project.slots['identity.header.title'].text, 'BACKUP CHECK');
      assert.match(await page.textContent('#home-continue'), /Continue/);
      assert.deepEqual(problems, []);
      await context.close();
    });

    for (const name of ['iPhone 13', 'iPad Pro 11']) {
      await t.test(`${name} (emulated): artwork-first layout, pinch, drag and tool sheets`, async () => {
        const { page, S, problems, context } = await open(browser, base, { ...devices[name] });
        const cdp = await context.newCDPSession(page);
        const vw = await S(() => [document.documentElement.scrollWidth, innerWidth]);
        assert.ok(vw[0] <= vw[1], 'no sideways scrolling');
        for (const sel of ['#tabs', '#tools', '#stage-wrap', '#zoom-fit', '#undo', '#export-open']) assert.ok(await page.locator(sel).isVisible(), sel);
        assert.deepEqual(await S(() => window.studio.checks.overflow), []);
        // pinch on the canvas zooms the view
        const wrap = await page.locator('#stage-wrap').boundingBox();
        const mid = { x: wrap.x + wrap.width / 2, y: wrap.y + wrap.height / 2 };
        const s0 = await S(() => window.studio.cam.s);
        await pinch(page, cdp, mid, 40, 120);
        assert.ok(await S(() => window.studio.cam.s) > s0 * 1.8, 'pinch zoomed the view');
        await page.click('#zoom-fit');
        // tap a picture: selected, canvas stays clear on a phone
        const c = await centre(page, SLOT);
        await touch(cdp, 'touchStart', [c]); await touch(cdp, 'touchEnd', []);
        await page.waitForTimeout(200);
        assert.equal(await S(() => window.studio.selected), SLOT);
        // one-finger drag moves it; pinch on it scales it
        const before = await groups(S);
        await touch(cdp, 'touchStart', [c]);
        for (let i = 1; i <= 6; i++) await touch(cdp, 'touchMove', [{ x: c.x + 4 * i, y: c.y }]);
        await touch(cdp, 'touchEnd', []); await page.waitForTimeout(250);
        const a1 = await S((id) => window.studio.project.slots[id], SLOT);
        assert.ok(a1.offset.x > 10, `dragged: ${JSON.stringify(a1.offset)}`);
        const c2 = await centre(page, SLOT);
        await pinch(page, cdp, c2, 10, 25);
        const a2 = await S((id) => window.studio.project.slots[id], SLOT);
        assert.ok(a2.zoom > 1.5, `pinched artwork zoom ${a2.zoom}`);
        assert.deepEqual(changed(before, await groups(S)), [SLOT]);
        // the Artwork tool opens as a sheet with the crop button reachable
        await page.click('#tools [data-tool="artwork"]');
        assert.ok(await page.locator('#ed-crop').isVisible());
        await page.click('#panel-close');
        assert.equal(await page.locator('#ed-crop').isVisible(), false);
        // library opens as cards with a detail sheet
        await page.click('#tabs [data-view="library"]');
        await page.waitForFunction(() => document.querySelectorAll('#library-grid [data-art]').length > 50);
        await page.click('#library-grid [data-art]');
        assert.ok(await page.locator('#library-detail').isVisible());
        assert.deepEqual(problems, []);
        await context.close();
      });
    }
  } finally {
    await browser.close();
    server.close();
  }
});
