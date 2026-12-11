// M5 Generate tool in Chromium at iPhone and iPad sizes: the provider-independent package, import of artwork
// made elsewhere, and Sunburst against a mocked server (no OpenAI request is possible: the local server has
// no API and every api/ call is answered by the test). Simulated devices, not real hardware.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { startServer } from '../serve.mjs';

let chromium, devices;
try { ({ chromium, devices } = createRequire(import.meta.url)('playwright')); } catch { /* optional */ }
const PROJECT = '?nosw&project=projects/T01-production-pilot.json';
const PNG = readFileSync(new URL('./fixtures/test-fixture-panel.png', import.meta.url));
const USAGE = { input_tokens: 12000, input_tokens_details: { image_tokens: 8000, text_tokens: 4000 }, output_tokens: 9400, output_tokens_details: { image_tokens: 9400, text_tokens: 0 }, total_tokens: 21400 };

// A stand-in for the hosted Sunburst routes, with the same answers the Worker gives.
function mockSunburst(page, { configured = true, enabled = true, failWith = null, slow = 200 } = {}) {
  const m = { configured, enabled, entries: [], submits: [], acks: 0, settings: [], failWith };
  const status = () => ({ configured: m.configured, model: 'gpt-image-2.6-sunburst', enabled: m.enabled, budgetUsd: 2, spentUsd: m.entries.reduce((t, e) => t + (e.actualUsd ?? 0), 0),
    reservedUsd: 0, inFlight: null, calibration: {}, entries: m.entries });
  page.route('**/api/sunburst/**', async (route) => {
    const req = route.request();
    const path = new URL(req.url()).pathname.split('/api/sunburst/')[1];
    if (req.method() === 'POST') assert.equal(req.headers()['x-studio-request'], '1');
    if (path === 'status') return route.fulfill({ json: m.configured ? status() : { configured: false, enabled: false } });
    if (path === 'settings') { const b = JSON.parse(req.postData()); m.settings.push(b.enabled); m.enabled = b.enabled; return route.fulfill({ json: status() }); }
    if (path.endsWith('/ack')) { m.acks++; return route.fulfill({ json: { ok: true } }); }
    if (path === 'submit') {
      const body = req.postDataBuffer().toString('latin1');
      const request = JSON.parse(/name="request"\r\n\r\n([\s\S]*?)\r\n--/.exec(body)[1]);
      m.submits.push({ request, images: (body.match(/name="image"/g) ?? []).length });
      await new Promise((r) => setTimeout(r, slow));
      if (m.failWith) return route.fulfill({ status: m.failWith.status, json: m.failWith.json });
      m.entries.unshift({ key: request.key, asset: request.meta.asset, mode: request.mode, quality: request.quality, size: request.size, estimateUsd: request.confirmedUsd, actualUsd: 0.38, status: 'charged', createdAt: new Date().toISOString() });
      return route.fulfill({ json: { created: 1, data: [{ b64_json: PNG.toString('base64') }], model: 'gpt-image-2.6-sunburst', usage: USAGE },
        headers: { 'X-Sunburst-Ledger': JSON.stringify({ estimateUsd: request.confirmedUsd, actualUsd: 0.38, status: 'charged', requestId: 'req_mock' }) } });
    }
    return route.fulfill({ status: 404, json: { error: 'not-found' } });
  });
  return m;
}

async function open(browser, device, mock) {
  const context = await browser.newContext({ ...devices[device], acceptDownloads: true });
  const page = await context.newPage();
  const problems = [];
  page.on('pageerror', (e) => problems.push(e.message));
  page.on('console', (msg) => { if (msg.type() === 'error' && !/404|Failed to load resource/.test(msg.text())) problems.push(msg.text()); });
  const m = mock === false ? null : mockSunburst(page, mock);
  await page.goto(base + PROJECT);
  await page.evaluate(() => window.studio.ready);
  return { context, page, problems, m, S: (fn, arg) => page.evaluate(fn, arg) };
}
const showGenerate = async (page) => { await page.evaluate(() => window.studio.api.showTool('generate')); await page.waitForSelector('#generate h3'); await page.waitForTimeout(150); };
const noOverflow = (page) => page.evaluate(() => {
  const panel = document.getElementById('tool-panels');
  const bad = [...document.querySelectorAll('#generate *')].filter((e) => e.getClientRects().length && e.getBoundingClientRect().right > panel.getBoundingClientRect().right + 1).map((e) => e.id || e.className || e.tagName);
  return { pageWide: document.documentElement.scrollWidth > window.innerWidth + 1, bad: bad.slice(0, 5) };
});

let base, server;
test('M5 Generate tool and Sunburst (mocked) on phone and tablet sizes', { skip: !chromium && 'Playwright not available' }, async (t) => {
  server = await startServer(0);
  base = `http://127.0.0.1:${server.address().port}/concept-art/studio/`;
  const browser = await chromium.launch();
  try {
    await t.test('without the hosted API: the package works and Sunburst says it is not here', async () => {
      const { context, page, problems, S } = await open(browser, 'iPhone 13', false);
      await showGenerate(page);
      assert.match(await page.textContent('#generate'), /Sunburst runs only on the private hosted Studio/);
      assert.equal(await page.locator('#sb-generate').count(), 0);
      const pkg = await S(() => window.studio.api.generate.ui.pkg);
      assert.deepEqual(pkg.blockers, []);
      assert.ok(pkg.references.length >= 1 && pkg.references[0].path.endsWith('CF-01-orchard-approach.png'));
      assert.match(pkg.prompt, /APPROVED CONCEPT PLAN/);
      const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#gen-package')]);
      assert.match(dl.suggestedFilename(), /^T01-generation-\d{4}-\d\d-\d\d\.zip$/);
      const zip = readFileSync(await dl.path());
      assert.ok(zip.length > 100000, 'the package carries the reference images');
      const names = zip.toString('latin1').match(/T01-generation-[\d-]+\/[A-Za-z0-9./_-]+/g);
      for (const f of ['README.md', 'prompt.txt', 'package.json', 'references/01-', 'plan/T01-species-turnaround-r01.md']) assert.ok(names.some((n) => n.includes(f)), f);
      assert.deepEqual((await noOverflow(page)), { pageWide: false, bad: [] });
      assert.deepEqual(problems, []);
      await context.close();
    });

    await t.test('the founder can inspect and change what goes in', async () => {
      const { context, page, problems, S } = await open(browser, 'iPhone 13', { enabled: false });
      await showGenerate(page);
      await page.click('#gen-context summary');
      const parts = await page.locator('#gen-context input[data-section]').count();
      assert.ok(parts >= 12);
      await page.locator('#gen-context input[data-section="decisions"]').uncheck();
      await page.waitForTimeout(150);
      assert.doesNotMatch(await S(() => window.studio.api.generate.ui.pkg.prompt), /RELEVANT DECISIONS/);
      assert.ok(await page.locator('#gen-context').evaluate((d) => d.open), 'the open section stays open');
      const before = await S(() => window.studio.api.generate.ui.pkg.references.length);
      await page.locator('.ref input').first().uncheck();
      await page.waitForTimeout(150);
      assert.equal(await S(() => window.studio.api.generate.ui.pkg.references.length), before - 1);
      await page.selectOption('#gen-add-ref', { index: 1 });
      await page.waitForTimeout(150);
      assert.equal(await S(() => window.studio.api.generate.ui.pkg.references.length), before);
      // Disabled: no Sunburst action at all, history kept, turning it on is one tap.
      assert.equal(await page.locator('#sb-generate').count(), 0);
      assert.match(await page.textContent('#generate'), /Sunburst is turned off/);
      await page.click('#sb-on');
      await page.waitForSelector('#sb-generate');
      assert.deepEqual(problems, []);
      await context.close();
    });

    await t.test('Sunburst: estimate, explicit confirmation, one request, result kept and placed as a draft', async () => {
      const { context, page, problems, m, S } = await open(browser, 'iPhone 13');
      await showGenerate(page);
      const est = await page.textContent('.sb-estimate');
      assert.match(est, /Up to \$\d+\.\d\d each/);
      assert.match(est, /Studio budget \$2\.00 · spent \$0\.00 · left \$2\.00, about \d more at these settings/);
      assert.match(est, /not an OpenAI account limit/);
      assert.equal(await page.inputValue('#sb-quality'), 'high');
      assert.equal(await page.inputValue('#sb-complexity'), 'high');
      assert.equal(await page.inputValue('#sb-size'), '2048x1360', 'the 3:2 sheet gets its template size');
      assert.match(await page.textContent('.sb-prompt'), /Sends a prompt built from the approved plan \([\d,]+ characters\)/);
      assert.equal(await page.locator('#gen-prompt-box').evaluate((d) => d.open), false);
      await page.click('#sb-see-prompt');
      assert.equal(await page.locator('#gen-prompt-box').evaluate((d) => d.open), true, 'See or change the prompt opens the prompt box');
      assert.ok(await page.locator('#gen-prompt').isVisible());
      await page.locator('#gen-prompt-box summary').click();
      await page.click('.row:has(#sb-quality) .hint');
      assert.match(await page.textContent('#h-quality'), /Finished concept sheet quality/);
      // Cancel sends nothing.
      await page.click('#sb-generate');
      await page.waitForSelector('#sb-dialog:not([hidden])');
      assert.match(await page.textContent('#sb-dialog'), /spends real money from the OpenAI account/);
      assert.match(await page.textContent('#sb-go'), /Spend up to \$\d\.\d\d/);
      await page.click('#sb-cancel');
      assert.equal(m.submits.length, 0);
      // Confirm, then try to send again while it runs.
      await page.click('#sb-generate');
      await page.click('#sb-go');
      await page.waitForSelector('.sb-status');
      assert.ok(await page.locator('#sb-generate').isDisabled(), 'no second request while one runs');
      await page.waitForFunction(() => !window.studio.api.generate.ui.busy);
      assert.equal(m.submits.length, 1);
      const sent = m.submits[0];
      assert.deepEqual([sent.request.quality, sent.request.complexity, sent.request.size, sent.request.mode], ['high', 'high', '2048x1360', 'generate']);
      assert.equal(sent.images, await S(() => window.studio.api.generate.ui.pkg.references.length));
      assert.equal(sent.request.meta.planApproved, true);
      assert.ok(sent.request.confirmedUsd > 0);
      assert.equal(m.acks, 1, 'the server copy is released once kept on the device');
      const item = await S(async () => (await window.studio.api.store.listLibrary('generation'))[0]);
      assert.equal(item.record.provider, 'sunburst');
      assert.equal(item.record.model, 'gpt-image-2.6-sunburst');
      assert.equal(item.record.cost.actualUsd, 0.38);
      assert.equal(item.record.plan.id, 'T01-species-turnaround-r01');
      assert.equal(item.record.review.status, 'unreviewed');
      assert.equal(item.record.settings.size, '2048x1360');
      assert.ok(item.record.prompt.length > 1000 && item.record.references.length >= 1);
      assert.match(item.record.repository, /local working copy/);
      // Place it: draft, with its record on the source.
      const slot = await S(() => window.studio.template.slots.find((s) => s.kind === 'image' && !s.contentFrom && s.required).id);
      await S((id) => window.studio.api.select(id), slot);
      await page.waitForTimeout(200);
      assert.equal(await S(() => window.studio.tool), 'generate', 'picking a panel keeps the Generate tool');
      await page.click(`[data-place="${item.id}"]`);
      await page.waitForTimeout(250);
      const placed = await S((id) => { const st = window.studio; const a = st.project.slots[id]; const src = st.project.sources[a.source]; return { gen: src.generation?.provider, status: src.status, review: st.project.production?.review?.[id] ?? null }; }, slot);
      assert.equal(placed.gen, 'sunburst');
      assert.match(placed.status, /unreviewed; not approved artwork/);
      assert.equal(placed.review, null, 'no review is recorded for the founder');
      assert.deepEqual(await noOverflow(page), { pageWide: false, bad: [] });
      assert.deepEqual(problems, []);
      await context.close();
    });

    await t.test('an approved panel is never replaced; artwork from ChatGPT imports into the same workflow', async () => {
      const { context, page, problems, S } = await open(browser, 'iPad Pro 11');
      await showGenerate(page);
      await page.locator('#gen-import').setInputFiles({ name: 'chatgpt-sheet.png', mimeType: 'image/png', buffer: PNG });
      await page.waitForSelector('.gen-item');
      const item = await S(async () => (await window.studio.api.store.listLibrary('generation')).find((g) => g.record.provider === 'chatgpt'));
      assert.equal(item.record.providerLabel, 'ChatGPT (by hand)');
      assert.equal(item.record.importedFile, 'chatgpt-sheet.png');
      assert.equal(item.record.asset.code, 'T01');
      const approved = await S(() => { const st = window.studio; const p = st.template.slots.find((s) => s.kind === 'image' && !s.contentFrom && st.project.slots[s.id]?.source && !st.project.slots[s.id].placeholder); return p?.id ?? null; });
      if (approved) {
        await S((id) => { const st = window.studio; st.project.production = { ...st.project.production, review: { ...(st.project.production.review ?? {}), [id]: { status: 'approved', at: new Date().toISOString(), rev: st.project.slots[id].rev ?? 1 } } }; }, approved);
        const before = await S((id) => window.studio.project.slots[id].source, approved);
        await S((id) => window.studio.api.select(id), approved);
        await page.click(`[data-place="${item.id}"]`);
        await page.waitForTimeout(200);
        assert.equal(await S((id) => window.studio.project.slots[id].source, approved), before);
        assert.match(await page.textContent('#toast'), /approved art; it is not replaced/);
      }
      // Edit mode: the instruction gate, then an edit request goes out with the artwork first.
      await page.click('[data-mode="edit"]');
      await page.waitForTimeout(150);
      assert.ok(await page.locator('#sb-edit').isDisabled(), 'no edit without an instruction');
      await page.fill('#gen-instruction', 'Change only the winter panel: add a thin frost edge.');
      await page.locator('#gen-instruction').blur();
      await page.waitForTimeout(150);
      assert.ok(!(await page.locator('#sb-edit').isDisabled()));
      assert.match(await S(() => window.studio.api.generate.ui.pkg.prompt), /^EDIT INSTRUCTION/);
      assert.deepEqual(await noOverflow(page), { pageWide: false, bad: [] });
      assert.deepEqual(problems, []);
      await context.close();
    });

    await t.test('errors are shown plainly and nothing is retried; the hold blocks everything', async () => {
      const { context, page, problems, m, S } = await open(browser, 'iPhone 13', { failWith: { status: 422, json: { error: 'upstream', plain: 'OpenAI reports the account has no usable credit. Nothing was charged for this request.' } } });
      await showGenerate(page);
      await page.click('#sb-generate');
      await page.click('#sb-go');
      await page.waitForSelector('#generate [role="alert"]');
      assert.match(await page.textContent('#generate [role="alert"]'), /no usable credit/);
      await page.waitForTimeout(400);
      assert.equal(m.submits.length, 1, 'no automatic retry');
      assert.equal(await S(() => localStorage.getItem('wsh-sunburst-pending')), null);
      // Holds come from the published index (holds.json). With none in force the released BRD work is not held;
      // a founder hold on this sheet's code leaves only the reminder: no package, no Sunburst.
      assert.deepEqual(await S(() => window.studio.library.production.holds), []);
      await S(() => { window.studio.library.production.holds.push({ id: 'test-hold', title: 'A synthetic test hold', codes: ['T01'] }); return window.studio.api.generate.render(); });
      await page.waitForTimeout(200);
      assert.match(await page.textContent('#generate'), /On hold[\s\S]*A synthetic test hold/);
      assert.equal(await page.locator('#gen-package, #gen-copy, #sb-generate').count(), 0);
      assert.deepEqual(problems, []);
      await context.close();
    });

    await t.test('without the key on the server: nothing to press, everything else works', async () => {
      const { context, page, problems } = await open(browser, 'iPad Pro 11', { configured: false });
      await showGenerate(page);
      assert.match(await page.textContent('#generate'), /not set up on this Studio/);
      assert.equal(await page.locator('#sb-generate').count(), 0);
      assert.equal(await page.locator('#gen-package').count(), 1);
      assert.deepEqual(problems, []);
      await context.close();
    });
  } finally { await browser.close(); server.close(); }
});
