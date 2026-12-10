// M4a Assets workspace in Chromium: overview figures match the production model, search, asset pages, the
// planning assignment, a synthetic founder hold, a new sheet from an approved plan, and the phone layout. Emulation only.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { startServer } from '../serve.mjs';

let chromium, devices;
try { ({ chromium, devices } = createRequire(import.meta.url)('playwright')); } catch { /* optional */ }

// No founder hold is in force (the Where Wonder Sleeps hold was released on December 10, 2026), so hold behaviour is
// exercised by serving the production index with a synthetic hold over the BRD assignments, shaped like a real one.
const SYNTHETIC_HOLD = { id: 'test-hold', title: 'A synthetic test hold', codes: ['BRD-001', 'BRD-002', 'BRD-003'], summary: 'Synthetic.', next: 'Nothing advances.',
  release: 'Founder only.', source: { path: 'design/title-screen.md', heading: 'Synthetic', marker: 'x' }, verified: true };
async function withHold(page) {
  await page.route('**/library/production.json', async (route) => {
    const prod = await (await route.fetch()).json();
    prod.holds = [...prod.holds, SYNTHETIC_HOLD];
    for (const [id, l] of Object.entries(prod.links)) if (/^BRD-00[123]-/.test(id)) l.hold = SYNTHETIC_HOLD.id;
    await route.fulfill({ json: prod });
  });
}

async function open(browser, url, options = {}, { hold = false } = {}) {
  const context = await browser.newContext({ viewport: { width: 1300, height: 900 }, ...options });
  await context.grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => {});
  const page = await context.newPage();
  if (hold) await withHold(page);
  const problems = [];
  page.on('pageerror', (e) => problems.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') problems.push(m.text()); });
  await page.goto(url);
  await page.evaluate(() => window.studio.ready);
  await page.waitForSelector('.atabs');
  return { context, page, problems };
}

test('Assets workspace (Chromium)', { skip: !chromium && 'Playwright not available' }, async (t) => {
  const server = await startServer(0);
  const base = `http://127.0.0.1:${server.address().port}/concept-art/studio/`;
  const browser = await chromium.launch();
  try {
    const { page, problems, context } = await open(browser, base + '?nosw&view=assets');

    await t.test('overview answers done, outstanding and resume from recorded evidence', async () => {
      const d = await page.evaluate(() => { const v = window.studio.api.assets; return { stages: Object.fromEntries([...document.querySelectorAll('.legend .lg')].map((b) => [b.dataset.stageFilter, Number(b.querySelector('b').textContent)])), rec: v.data.rec.pick.id, plan: v.data.rec.nextPlanning.id }; });
      assert.equal(d.stages.paused ?? 0, 0, 'no founder hold is in force');
      assert.equal(d.stages['art-approved'], 0, 'no approval is invented');
      assert.equal(d.plan, 'T03-species-turnaround');
      const text = await page.textContent('#assets-root');
      for (const s of ['Where to resume', 'Waiting on you', 'Completed', 'Outstanding', 'Where these figures come from', 'register v']) assert.ok(text.includes(s), s);
    });

    await t.test('pipeline and coverage rows filter into Browse', async () => {
      await page.click('.cvr[data-cat-filter="branding"]');
      assert.match(await page.textContent('.count'), /^6 sheet/);
    });

    await t.test('search by alias, display name and code', async () => {
      await page.click('[data-atab="browse"]');
      await page.click('[data-show="assets"]');
      await page.click('#as-clear');
      await page.fill('#as-q', 'emberheart');
      await page.waitForFunction(() => document.querySelector('.count')?.textContent.startsWith('1 identity'));
      await page.fill('#as-q', 'fox hatch');
      await page.waitForFunction(() => !!document.querySelector('[data-asset="CH-04:Hatchling"]'));
      await page.click('[data-asset="CH-04:Hatchling"]');
      await page.waitForSelector('.ahead');
      assert.match(await page.textContent('.ahead'), /Fox Hatchling/);
      assert.ok(await page.$('[data-asset="CH-04"]'), 'parent linked');
      for (const l of ['table', 'groups', 'cards']) { await page.click('[data-atab="browse"]'); await page.click(`[data-layout="${l}"]`); }
    });

    await t.test('planning assignment: prepared for T03; the released BRD plans open a sheet', async () => {
      await page.evaluate(() => window.studio.api.assets.openAsset('T03'));
      await page.click('[data-plan-prompt="T03-species-turnaround"]');
      const text = await page.textContent('.prompt pre');
      assert.match(text, /not a plan/);
      assert.match(text, /T03-species-turnaround-r01/);
      await page.evaluate(() => window.studio.api.assets.openAsset('BRD-001'));
      assert.doesNotMatch(await page.textContent('#assets-root'), /Paused/);
      assert.ok(await page.$('[data-new-for-plan="BRD-001-wordmark-r01"]'), 'the approved wordmark plan offers a new sheet');
    });

    await t.test('back navigation and a new sheet from an approved plan', async () => {
      await page.evaluate(() => window.studio.api.assets.openAsset('T02'));
      await page.evaluate(() => window.studio.api.assets.openAsset('T01'));
      await page.goBack();
      await page.waitForFunction(() => document.querySelector('.ahead')?.textContent.includes('T02'));
      await page.evaluate(() => window.studio.api.assets.openAsset('T01'));
      await page.click('[data-new-for-plan="T01-species-turnaround-r01"]');
      await page.waitForFunction(() => window.studio.project?.production?.identity?.assignment === 'T01-species-turnaround');
      assert.equal(await page.evaluate(() => window.studio.view), 'sheet');
    });

    await t.test('checks list findings with actions and no errors', async () => {
      await page.evaluate(() => window.studio.api.showView('assets'));
      await page.click('[data-atab="checks"]');
      assert.match(await page.textContent('#assets-root'), /0 errors/);
      assert.ok((await page.$$('.iss')).length > 0);
    });
    await t.test('a blank sheet for an assignment: offered when free, withheld under a hold or an open prerequisite', async () => {
      const offered = async (id) => { await page.evaluate((x) => window.studio.api.assets.openAssignment(x), id); await page.waitForSelector(`#asg-${id}`); return page.locator(`[data-new-for-assignment="${id}"]`).count(); };
      assert.equal(await offered('FUR-002-growth-bed'), 0, 'waits for the cottage blueprint');
      await assert.rejects(page.evaluate(() => window.studio.api.newSheetForAssignment('FUR-002-growth-bed')), /waits for ARC-001-blueprint/);
      assert.equal(await offered('PRP-023-mailbox-function'), 1);
      await page.click('[data-new-for-assignment="PRP-023-mailbox-function"]');
      await page.waitForFunction(() => window.studio.project?.production?.identity?.assignment === 'PRP-023-mailbox-function');
      const p = await page.evaluate(() => ({ family: window.studio.project.template.id, category: window.studio.project.asset.category, plan: window.studio.project.production.plan ?? null }));
      assert.deepEqual(p, { family: 'object-turnaround', category: 'prop', plan: null });
      await page.evaluate(() => window.studio.api.showTool('handoff'));
      const options = await page.$$eval('#ho-assign-list option', (o) => o.map((x) => x.value));
      assert.ok(options.length >= 10 && options.includes('PRP-023-mailbox-function') && !options.includes('ARC-001-blueprint'), 'the Sheet field suggests this family\'s assignments only');
    });
    assert.deepEqual(problems, []);
    await context.close();

    await t.test('under a founder hold: paused, no planning assignment, no sheet', async () => {
      const h = await open(browser, base + '?nosw&view=assets', {}, { hold: true });
      const paused = await h.page.evaluate(() => Number(document.querySelector('.legend .lg[data-stage-filter="paused"] b')?.textContent));
      assert.equal(paused, 6);
      assert.match(await h.page.textContent('#assets-root'), /Paused and deferred/);
      await h.page.evaluate(() => window.studio.api.assets.openAsset('BRD-001'));
      assert.match(await h.page.textContent('#assets-root'), /Paused/);
      await h.page.click('[data-plan-prompt="BRD-001-wordmark"]');
      assert.match(await h.page.textContent('.prompt'), /Held\. The Studio prepares no planning assignment/);
      assert.equal(await h.page.$('[data-new-for-plan="BRD-001-wordmark-r01"]'), null, 'no new-sheet button under a hold');
      await assert.rejects(h.page.evaluate(() => window.studio.api.newSheetForPlan('BRD-001-wordmark-r01')), /on hold/);
      await h.page.evaluate(() => window.studio.api.assets.openAssignment('BRD-001-wordmark'));
      await h.page.waitForSelector('#asg-BRD-001-wordmark');
      assert.equal(await h.page.locator('[data-new-for-assignment="BRD-001-wordmark"]').count(), 0, 'held');
      assert.deepEqual(h.problems, []);
      await h.context.close();
    });

    await t.test('iPhone layout: no sideways scroll, tabs reachable', async () => {
      const ph = await open(browser, base + '?nosw&view=assets', { ...devices['iPhone 13'] });
      for (const tab of ['overview', 'browse', 'collections', 'checks']) {
        await ph.page.click(`[data-atab="${tab}"]`);
        const over = await ph.page.evaluate(() => { const p = document.querySelector('#view-assets .page'); return p.scrollWidth - p.clientWidth; });
        assert.ok(over <= 1, `${tab} overflows by ${over}px`);
      }
      await ph.page.evaluate(() => window.studio.api.assets.openAsset('ARC-001'));
      const over = await ph.page.evaluate(() => { const p = document.querySelector('#view-assets .page'); return p.scrollWidth - p.clientWidth; });
      assert.ok(over <= 1, `asset page overflows by ${over}px`);
      assert.deepEqual(ph.problems, []);
      await ph.context.close();
    });
  } finally { await browser.close(); server.close(); }
});
