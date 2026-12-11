// G5 in Chromium at iPhone 13 and iPad Pro 11 sizes: the BOT-023 workflow on a disposable multipage sheet
// with 28 synthetic illustrations. Names, previews, live updates, selection by identity, numbering through the
// prompt, both ZIPs and a mocked Sunburst request, unavailable references, rename, plan-link integrity,
// legacy (M5) items and backups. Simulated devices, not the founder's hardware. No real OpenAI request.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { startServer } from '../serve.mjs';
import { seedBot023 } from './fixtures/bot023-fixture.mjs';

let chromium, devices;
try { ({ chromium, devices } = createRequire(import.meta.url)('playwright')); } catch { /* optional */ }

function mockSunburst(page) {
  const m = { submits: [] };
  page.route('**/api/sunburst/**', async (route) => {
    const req = route.request();
    const path = new URL(req.url()).pathname.split('/api/sunburst/')[1];
    const status = { configured: true, model: 'gpt-image-2.6-sunburst', enabled: true, budgetUsd: 2, spentUsd: 0, reservedUsd: 0, inFlight: null, calibration: {}, entries: [] };
    if (path === 'status') return route.fulfill({ json: status });
    if (path === 'submit') {
      const body = req.postDataBuffer().toString('latin1');
      const request = JSON.parse(/name="request"\r\n\r\n([\s\S]*?)\r\n--/.exec(req.postDataBuffer().toString('utf8'))[1]);
      m.submits.push({ request, files: [...body.matchAll(/name="image"; filename="([^"]+)"/g)].map((x) => x[1]) });
      return route.fulfill({ status: 422, json: { error: 'upstream', plain: 'Mocked refusal: nothing was charged.' } });
    }
    return route.fulfill({ status: 404, json: { error: 'not-found' } });
  });
  return m;
}

const zipNames = (buf) => [...new Set(buf.toString('latin1').match(/BOT-023-generation-[\d-]+\/[A-Za-z0-9/_-]+?\.(?:png|jpg|webp|md|txt|json)/g) ?? [])];

let base, server;
test('G5: artwork names, references and plan links on phone and tablet sizes', { skip: !chromium && 'Playwright not available' }, async (t) => {
  server = await startServer(0);
  base = `http://127.0.0.1:${server.address().port}/concept-art/studio/`;
  const browser = await chromium.launch();
  async function open(device) {
    const context = await browser.newContext({ ...devices[device], acceptDownloads: true });
    const page = await context.newPage();
    const problems = [];
    page.on('pageerror', (e) => problems.push(e.message));
    page.on('console', (msg) => { if (msg.type() === 'error' && !/404|Failed to load resource/.test(msg.text())) problems.push(msg.text()); });
    page.on('dialog', (d) => d.accept());
    const m = mockSunburst(page);
    await page.goto(base + '?nosw&view=projects');
    await page.evaluate(() => window.studio.ready);
    const seeded = await page.evaluate(seedBot023, {});
    await page.evaluate(() => { window.studio.api.showTool('generate'); return window.studio.api.generate.render(); });
    await page.waitForTimeout(300);
    const G = (fn, arg) => page.evaluate(fn, arg);
    return { context, page, problems, m, seeded, G };
  }
  const settle = (page) => page.waitForFunction(() => !document.querySelector('#generate [data-thumb-pending]'), null, { timeout: 20000 });
  const noOverflow = (page) => page.evaluate(() => {
    const panel = document.getElementById('tool-panels');
    const bad = [...document.querySelectorAll('#generate *')].filter((e) => e.getClientRects().length && e.getBoundingClientRect().right > panel.getBoundingClientRect().right + 1).map((e) => e.id || e.className || e.tagName);
    return { pageWide: document.documentElement.scrollWidth > window.innerWidth + 1, bad: bad.slice(0, 5) };
  });

  try {
    for (const device of ['iPhone 13', 'iPad Pro 11']) {
      await t.test(`${device}: every reference has a name, a real preview and its pages and panels`, async () => {
        const { context, page, problems, seeded, G } = await open(device);
        assert.equal(seeded.items, 28); assert.equal(seeded.pages, 2);
        await G(() => { window.studio.api.generate.ui.scope = 'all'; return window.studio.api.generate.render(); });
        await settle(page);
        const info = await G(() => { const g = window.studio.api.generate; return g.ui.candidates.map((c) => ({ name: c.name, pages: c.placements.map((p) => p.pageLabel) })); });
        assert.ok(info.length >= 28, `at least 28 candidates (${info.length})`);
        assert.equal(new Set(info.map((c) => c.name)).size, info.length, 'no two pictures share a name on screen');
        assert.ok(info.every((c) => !/^ChatGPT \(by hand\)/.test(c.name) && c.name.length > 3), 'meaningful names, never the bare provider label');
        assert.ok(info.some((c) => c.pages.includes('Page 1')) && info.some((c) => c.pages.includes('Page 2')), 'pages told apart');
        // Every card shows a decoded preview: no blank rectangles, no unexplained placeholders.
        const thumbs = await page.$$eval('#generate .ref-card .ref-thumb', (els) => els.map((b) => { const i = b.querySelector('img'); return i ? (i.complete && i.naturalWidth > 0 ? 'ok' : 'broken') : b.textContent.trim() || 'blank'; }));
        assert.ok(thumbs.length >= 28);
        assert.deepEqual([...new Set(thumbs)], ['ok']);
        // The legacy M5 items placed in panels recover their names from those panels.
        const legacy = await G(() => window.studio.api.generate.ui.candidates.filter((c) => /^IMG_/.test(c.file ?? '') && c.placements.length).map((c) => [c.name, c.placements[0].label]));
        assert.ok(legacy.length >= 1);
        for (const [name, label] of legacy) assert.ok(name.startsWith(`BOT-023 — ${label}`), `${name} from ${label}`);
        // A larger look never changes the selection.
        const before = await G(() => window.studio.api.generate.ui.order.slice());
        await page.locator('#generate .ref-card .ref-thumb').first().click();
        await page.waitForSelector('#art-preview:not([hidden]) .ap-img img');
        assert.deepEqual(await G(() => window.studio.api.generate.ui.order.slice()), before);
        await page.keyboard.press('Escape');
        assert.ok(await page.locator('#art-preview').isHidden());
        assert.deepEqual(await noOverflow(page), { pageWide: false, bad: [] });
        assert.deepEqual(problems, []);
        await context.close();
      });
    }

    await t.test('import appears at once, named from its panel; selection, order and numbering hold through refreshes', async () => {
      const { context, page, problems, m, G } = await open('iPhone 13');
      const keys = await G(() => window.studio.api.generate.ui.candidates.filter((c) => c.generatedId).slice(0, 3).map((c) => c.key));
      await G((k) => { for (const key of k) document.querySelector(`[data-refkey="${CSS.escape(key)}"]`).click(); }, keys);
      await page.waitForTimeout(200);
      assert.deepEqual(await G(() => window.studio.api.generate.ui.order), keys);
      // Reorder: the third moves up once.
      await page.click(`[data-row="${keys[2]}"] [data-move="up"]`);
      await page.waitForTimeout(150);
      const order = [keys[0], keys[2], keys[1]];
      assert.deepEqual(await G(() => window.studio.api.generate.ui.order), order);
      // Search and a filter change nothing chosen.
      await page.fill('#ref-search', 'zzzz-nothing');
      await page.waitForTimeout(400);
      await page.click('[data-scope^="page:"]');
      await page.waitForTimeout(150);
      assert.deepEqual(await G(() => window.studio.api.generate.ui.order), order);
      assert.equal(await page.locator('.ref-order .ref-row').count(), 3, 'the chosen list stays whole while filtered');
      await page.fill('#ref-search', '');
      await page.waitForTimeout(400);
      // Import a new picture for a page-2 panel: it shows at once with the suggested name, and is not chosen.
      const panel = await G(() => { const st = window.studio; const s = st.template.slots.find((x) => x.kind === 'image' && !x.contentFrom && x.page === st.template.pages[1].id); return s.id; });
      await page.selectOption('#gen-import-panel', panel);
      const suggested = await page.inputValue('#gen-import-name');
      assert.match(suggested, /^BOT-023 — [A-Z][a-z]/);
      const png = await G(async () => { const c = document.createElement('canvas'); c.width = 300; c.height = 200; const g = c.getContext('2d'); g.fillStyle = '#c9a'; g.fillRect(0, 0, 300, 200); g.fillText('SYNTHETIC NEW', 10, 20); return c.toDataURL('image/png').split(',')[1]; });
      await page.setInputFiles('#gen-import', { name: 'IMG_9999.PNG', mimeType: 'image/png', buffer: Buffer.from(png, 'base64') });
      await page.waitForFunction((n) => window.studio.api.generate.ui.candidates.some((c) => c.name.startsWith(n) && c.file === 'IMG_9999.PNG'), suggested);
      assert.deepEqual(await G(() => window.studio.api.generate.ui.order), order, 'a new import is never chosen on its own');
      // Place a chosen picture in a panel (the sheet changes while Generate is open): the list refreshes, the order holds.
      const gid = await G((k) => window.studio.api.generate.ui.candidates.find((c) => c.key === k).generatedId, order[2]);
      await G((id) => { const st = window.studio; const s = st.template.slots.find((x) => x.kind === 'image' && !x.contentFrom && !st.project.slots[x.id]?.source); st.api.select(s.id); }, null);
      await page.waitForTimeout(150);
      await page.click(`[data-place="${gid}"]`);
      await page.waitForTimeout(500);
      assert.deepEqual(await G(() => window.studio.api.generate.ui.order), order);
      assert.ok(await G((k) => window.studio.api.generate.ui.candidates.find((c) => c.key === k).placements.length > 0, order[2]), 'the selector learned the new placement without reopening');
      // Numbering: the prompt, the references ZIP, the package ZIP and the Sunburst request agree.
      const names = await G((k) => k.map((key) => window.studio.api.generate.ui.candidates.find((c) => c.key === key).name), order);
      const pkg = await G(() => window.studio.api.generate.ui.pkg);
      assert.deepEqual(pkg.references.map((r) => [r.number, r.title]), names.map((n, i) => [i + 1, n]));
      for (const [i, n] of names.entries()) assert.ok(pkg.prompt.includes(`Image ${i + 1}: ${n}.`), n);
      for (const id of ['#gen-refs', '#gen-package']) {
        const [dl] = await Promise.all([page.waitForEvent('download'), page.click(id)]);
        const files = zipNames(readFileSync(await dl.path())).filter((f) => f.includes('/references/')).map((f) => f.split('/references/')[1]);
        assert.equal(files.length, 3, id);
        assert.deepEqual(files.map((f) => f.slice(0, 3)), ['01-', '02-', '03-']);
        for (const [i, n] of names.entries()) assert.ok(files[i].startsWith(`0${i + 1}-BOT-023-`), `${files[i]} for ${n}`);
      }
      await page.waitForSelector('#sb-generate');
      await page.click('#sb-generate'); await page.click('#sb-go');
      await page.waitForFunction(() => !window.studio.api.generate.ui.busy);
      assert.equal(m.submits.length, 1);
      assert.deepEqual(m.submits[0].files, ['reference-1.jpg', 'reference-2.jpg', 'reference-3.jpg']);
      assert.ok(m.submits[0].request.prompt.includes(`Image 1: ${names[0]}.`));
      assert.equal(m.submits[0].request.meta.plan, 'BOT-023-species-study-r01');
      // Edit mode: the artwork to edit is image 1, references start at 2.
      await page.click('[data-mode="edit"]');
      await page.waitForTimeout(200);
      assert.deepEqual(await G(() => window.studio.api.generate.ui.pkg.references.map((r) => r.number)), [2, 3, 4]);
      assert.equal(await page.textContent('.ref-order .ref-row.base .ref-num'), '1');
      const bases = await page.$$eval('#gen-base option', (o) => o.map((x) => x.textContent));
      assert.ok(bases.some((b) => /^BOT-023 — .*\(Page [12]\)/.test(b)), 'the edit picker names each picture with its panel and page');
      await page.click('[data-mode="generate"]');
      assert.deepEqual(await noOverflow(page), { pageWide: false, bad: [] });
      assert.deepEqual(problems, []);
      await context.close();
    });

    await t.test('rename is metadata everywhere; an unavailable reference and a stale edited prompt stop everything', async () => {
      const { context, page, problems, G } = await open('iPad Pro 11');
      const placed = await G(() => { const c = window.studio.api.generate.ui.candidates.find((x) => x.generatedId && x.placements.length); return { key: c.key, sha: c.sha256, slot: c.placements[0].id }; });
      const before = await G((p) => { const st = window.studio; const a = st.project.slots[p.slot]; return { source: a.source, rev: a.rev ?? 1, crop: a.crop, review: st.project.production.review?.[p.slot] ?? null }; }, placed);
      const recordBefore = await G(async (sha) => JSON.stringify((await window.studio.api.store.listLibrary('generation')).find((g) => g.record.sha256 === sha).record), placed.sha);
      await page.click(`.gen-item[data-card="${placed.key}"] [data-rename]`);
      await page.fill(`[data-rename-form="${placed.key}"] input`, 'BOT-023 — Recessed Gills');
      await page.click(`[data-rename-form="${placed.key}"] button[type=submit]`);
      await page.waitForTimeout(400);
      assert.equal(await G((k) => window.studio.api.generate.ui.candidates.find((c) => c.key === k).name, placed.key), 'BOT-023 — Recessed Gills');
      assert.match(await page.textContent(`.gen-item[data-card="${placed.key}"] .gen-name`), /Recessed Gills/);
      assert.match(await page.textContent('#sources'), /BOT-023 — Recessed Gills/, 'the sheet\'s source list shows the new name');
      assert.deepEqual(await G((p) => { const st = window.studio; const a = st.project.slots[p.slot]; return { source: a.source, rev: a.rev ?? 1, crop: a.crop, review: st.project.production.review?.[p.slot] ?? null }; }, placed), before, 'placement, crop and review untouched');
      assert.equal(await G(async (sha) => JSON.stringify((await window.studio.api.store.listLibrary('generation')).find((g) => g.record.sha256 === sha).record), placed.sha), recordBefore, 'the record and bytes are unchanged');
      // An edited prompt is kept when references change, and blocks until reconciled.
      const unplaced = await G(() => window.studio.api.generate.ui.candidates.filter((c) => c.generatedId && !c.placements.length).slice(0, 2).map((c) => c.key));
      for (const k of unplaced) await page.click(`[data-refkey="${k}"]`);
      await page.waitForTimeout(200);
      await page.click('#gen-prompt-box summary');
      const edited = (await page.inputValue('#gen-prompt')).replace('TASK', 'TASK (founder)');
      await page.fill('#gen-prompt', edited); await page.locator('#gen-prompt').blur();
      await page.waitForTimeout(200);
      await page.click(`[data-row="${unplaced[1]}"] [data-move="up"]`);
      await page.waitForTimeout(200);
      assert.equal(await G(() => window.studio.api.generate.ui.pkg.prompt), edited, 'never silently discarded');
      assert.ok(await G(() => window.studio.api.generate.ui.pkg.blockers.some((b) => b.id === 'prompt-references')));
      await page.click('#gen-copy');
      assert.match(await page.textContent('#toast'), /chosen references changed after you edited/);
      await page.click('#gen-prompt-fix');
      await page.waitForTimeout(200);
      const fixed = await G(() => window.studio.api.generate.ui.pkg);
      assert.match(fixed.prompt, /TASK \(founder\)/);
      assert.ok(!fixed.blockers.some((b) => b.id === 'prompt-references'));
      // Remove a chosen picture from the device: an explicit warning, and nothing can be made.
      const gid = await G((k) => window.studio.api.generate.ui.candidates.find((c) => c.key === k).generatedId, unplaced[0]);
      await page.click(`[data-forget="${gid}"]`);
      await page.waitForTimeout(400);
      assert.match(await page.textContent('.ref-missing'), /Unavailable: ".*" \(was image \d\)/);
      assert.ok(await G(() => window.studio.api.generate.ui.pkg.blockers.some((b) => b.id === 'reference-missing')));
      let downloaded = false; page.once('download', () => { downloaded = true; });
      await page.click('#gen-package'); await page.waitForTimeout(400);
      assert.equal(downloaded, false, 'no package with a missing reference');
      await page.click(`.ref-missing [data-unchoose="${unplaced[0]}"]`);
      await page.waitForTimeout(200);
      assert.ok(!(await G(() => window.studio.api.generate.ui.pkg.blockers.some((b) => b.id === 'reference-missing'))));
      // Backup and restore keep the name; undo and redo still work after a rename.
      const bundle = await G(() => window.studio.api.store.exportAll());
      await G(async () => { for (const g of await window.studio.api.store.listLibrary('generation')) await window.studio.api.store.deleteLibrary(g.id); });
      await G((b) => window.studio.api.store.importAll(b), bundle);
      await G(() => window.studio.api.generate.reload());
      await page.waitForTimeout(300);
      assert.equal(await G(async (sha) => (await window.studio.api.store.listLibrary('generation')).find((g) => g.record.sha256 === sha).name, placed.sha), 'BOT-023 — Recessed Gills');
      await G(() => window.studio.api.undo()); await G(() => window.studio.api.redo());
      assert.deepEqual(problems, []);
      await context.close();
    });

    await t.test('plan links: only this sheet\'s plans link; a mismatched link is reported and blocks generation', async () => {
      const { context, page, problems, G } = await open('iPhone 13');
      await G(() => window.studio.api.showTool('handoff'));
      await page.waitForSelector('#ho-plan');
      const enabled = await page.$$eval('#ho-plan option:not([disabled])', (o) => o.map((x) => x.value).filter(Boolean));
      assert.deepEqual(enabled, ['BOT-023-species-study-r01']);
      await page.check('#ho-all-plans');
      await page.waitForTimeout(100);
      assert.ok(await page.locator('#ho-plan option[value="T01-species-turnaround-r01"][disabled]').count(), 'other sheets\' plans are shown but cannot be chosen');
      // Even a forced choice is refused, and the sheet keeps its plan and assignment.
      await G(() => { const s = document.getElementById('ho-plan'); s.querySelector('option[value="T01-species-turnaround-r01"]').disabled = false; s.value = 'T01-species-turnaround-r01'; });
      await page.click('#ho-link');
      await page.waitForTimeout(200);
      assert.match(await page.textContent('#toast'), /Not linked: .*T01-species-turnaround/);
      assert.deepEqual(await G(() => [window.studio.project.production.plan.id, window.studio.project.production.identity.assignment]), ['BOT-023-species-study-r01', 'BOT-023-species-study']);
      // A link carried in from an older Studio or a backup: reported in Handoff, Generate and readiness.
      await G(() => { const st = window.studio; const p = st.library.plans.find((x) => x.id === 'T01-species-turnaround-r01'); st.api.commit; st.project.production = { ...st.project.production, plan: { id: p.id, code: p.code, revision: p.revision, assignment: p.assignment, status: p.status, markdown: p.markdown, linkedAt: '2026-12-10' } }; st.api.renderHandoff(); });
      assert.match(await page.textContent('#handoff'), /Linked plan does not fit this sheet/);
      assert.ok(await G(() => window.studio.api.readiness().blockers.some((b) => b.id === 'plan-mismatch')));
      await G(() => window.studio.api.showTool('generate'));
      await page.waitForTimeout(300);
      assert.ok(await G(() => window.studio.api.generate.ui.pkg.blockers.some((b) => b.id === 'plan-mismatch')));
      await page.click('#gen-copy');
      assert.match(await page.textContent('#toast'), /does not belong to this sheet/);
      // The correction: link this sheet's own plan again.
      await G(() => window.studio.api.showTool('handoff'));
      await page.selectOption('#ho-plan', 'BOT-023-species-study-r01');
      await page.click('#ho-link');
      await page.waitForTimeout(200);
      assert.doesNotMatch(await page.textContent('#handoff'), /does not fit/);
      assert.deepEqual(problems, []);
      await context.close();
    });
  } finally { await browser.close(); server.close(); }
});
