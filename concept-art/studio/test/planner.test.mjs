// Batch planning (Batch Concept Planner P3): the shared core's Studio-side checks, and one pass through the
// workspace on an emulated iPhone and iPad in Chromium. Emulation is not a test on a real device.
// Run: node --test concept-art/studio/test/planner.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { startServer } from '../serve.mjs';
import { studioRequestId, precheckResults, decisionMessage, planShape, checkResultsShape, serialize } from '../src/planner-core.js';

let chromium, devices;
try { ({ chromium, devices } = createRequire(import.meta.url)('playwright')); } catch { /* optional */ }
const sha = async (t) => createHash('sha256').update(t).digest('hex');
const overview = JSON.parse(readFileSync(new URL('../library/planner.json', import.meta.url)));

test('Studio request ids, results first look and the decision message', async () => {
  const c = 'a'.repeat(40);
  assert.equal(studioRequestId('2026-12-11T10:00:00Z', c, ['B', 'A']), studioRequestId('2026-12-11T23:00:00Z', c, ['A', 'B']));
  assert.notEqual(studioRequestId('2026-12-11', c, ['A']), studioRequestId('2026-12-11', c, ['B']));
  assert.match(studioRequestId('2026-12-11', c, ['A']), /^SR-20261211-[0-9a-f]{8}$/);

  const plan = readFileSync(new URL('../../engine/plans/ARC-001-blueprint-r01.md', import.meta.url), 'utf8');
  // This historical plan can be superseded in production; test each intake status explicitly.
  const withStatus = (status) => plan.replace(/^- Status: `[^`]+`.*$/m, `- Status: \`${status}\` (2026-12-11).`);
  const asNew = withStatus('awaiting-approval');
  assert.deepEqual(planShape(asNew), []);
  for (const status of ['approved', 'superseded']) {
    assert.ok(planShape(withStatus(status)).some((e) => e.includes(`awaiting-approval, not ${status}`)), `a new plan cannot claim ${status}`);
  }
  assert.ok(planShape('# x\n').length >= 10);

  const req = { id: 'SR-20261211-0badc0de', commit: c, assignments: [{ id: 'ARC-001-blueprint', target: 'ARC-001-blueprint-r01', deliverables: ['plan', 'brief', 'guide'] }] };
  const base = { format: 'wsh-concept-planner-results', version: 1, batch: req.id, sourceCommit: c, author: 'test' };
  const good = { ...base, results: [{ assignment: 'ARC-001-blueprint', outcome: 'drafted', plan: asNew, brief: { revision: 1 }, guide: { plan: 'ARC-001-blueprint-r01', planSha256: await sha(serialize.plan(asNew)) } }] };
  assert.deepEqual(checkResultsShape(good), []);
  const ok = await precheckResults(good, req, { sha });
  assert.deepEqual(ok.errors, []); assert.deepEqual(ok.items[0].problems, []);
  const bad = await precheckResults({ ...good, sourceCommit: 'b'.repeat(40), results: [{ ...good.results[0], guide: { plan: 'X', planSha256: '0' } }] }, req, { sha });
  assert.match(bad.errors[0], /written against/);
  assert.equal(bad.items[0].problems.length, 2);
  assert.ok((await precheckResults({ ...base, batch: 'nope', results: [] }, req, { sha })).errors.length);

  assert.equal(decisionMessage('PB-1', []), '');
  const msg = decisionMessage('PB-20261211-01', [{ target: 'A-r01', choice: 'approve' }, { target: 'B-r01', choice: 'correct', note: 'fix the ears' }, { target: 'C-r01', choice: 'exclude' }]);
  assert.match(msg, /I approve A-r01, including/);
  assert.match(msg, /creative direction of B-r01, subject to this targeted correction: fix the ears/);
  assert.match(msg, /Exclude C-r01\./);
  assert.match(msg, /does not authorize generation/);
});

test('Batch planning on an emulated iPhone and iPad', { skip: !chromium && 'Playwright not available' }, async () => {
  const server = await startServer(0);
  const base = `http://127.0.0.1:${server.address().port}/concept-art/studio/`;
  const browser = await chromium.launch();
  try {
    for (const name of ['iPhone 13', 'iPad (gen 7)']) {
      const context = await browser.newContext({ ...devices[name], acceptDownloads: true });
      await context.grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => {});
      const page = await context.newPage();
      const problems = [];
      page.on('pageerror', (e) => problems.push(e.message));
      page.on('console', (m) => { if (m.type() === 'error') problems.push(m.text()); });
      await page.goto(base + '?nosw');
      await page.evaluate(() => window.studio.ready);
      await page.click('[data-view="plans"]');
      await page.click('[data-plans-mode="batch"]');
      await page.waitForSelector('#planner-root .pl-cards');
      const text = await page.textContent('#planner-root');
      assert.match(text, new RegExp(`${overview.summary.eligible.total}\\s*eligible to plan now`));
      assert.match(text, /Protected/); assert.match(text, /PB-20261211-01/);
      // Nothing overflows sideways, and every control in the workspace is a comfortable touch target.
      const fit = async () => page.evaluate(() => ({ over: document.querySelector('#view-plans .page').scrollWidth - document.querySelector('#view-plans .page').clientWidth,
        small: [...document.querySelectorAll('#planner-root button, #planner-root .pl-row, .plans-mode button')].filter((b) => b.offsetParent && b.getBoundingClientRect().height < 38).map((b) => b.textContent.trim().slice(0, 30)) }));
      let f = await fit(); assert.ok(f.over <= 1, `overview overflows by ${f.over}px`); assert.deepEqual(f.small, []);

      await page.click('[data-ptab="select"]');
      const checked = await page.$$eval('[data-pick]:checked', (xs) => xs.map((x) => x.dataset.pick));
      assert.deepEqual(checked.sort(), [...overview.recommended.picks].sort());
      await page.click(`[data-pick="${checked[0]}"]`);
      assert.match(await page.textContent('#planner-root [role="status"]'), /4 selected/);
      f = await fit(); assert.ok(f.over <= 1, `select overflows by ${f.over}px`); assert.deepEqual(f.small, []);

      await page.click('.pl-foot [data-ptab="request"]');
      await page.waitForFunction(() => /Pinned to/.test(document.getElementById('pl-req-status')?.textContent ?? ''));
      await page.click('[data-view-request]');
      await page.waitForSelector('#tv-text');
      const request = await page.inputValue('#tv-text');
      assert.match(request, /^# Concept planning request SR-\d{8}-[0-9a-f]{8}/);
      assert.match(request, /import --adopt results\.json/);
      assert.ok(!request.includes(checked[0]), 'the unticked assignment is excluded');
      for (const id of checked.slice(1)) assert.ok(request.includes(`## Context: ${id}`));
      const commit = /from the deployed evidence at `([0-9a-f]{40})`/.exec(request)[1];
      const srid = /^# Concept planning request (SR-\S+)/.exec(request)[1];
      await page.click('#tv-close');

      // A results file for that request, checked on the device: one honest blocked result passes the first look.
      await page.click('[data-ptab="results"]');
      const results = { format: 'wsh-concept-planner-results', version: 1, batch: srid, sourceCommit: commit, author: 'test', results: [{ assignment: checked[1], outcome: 'blocked', blockers: ['A missing reference.'] }] };
      await page.fill('#pl-results', JSON.stringify(results));
      await page.click('[data-check-results]');
      assert.match(await page.textContent('#planner-root'), /1 of 1 look ready to import[\s\S]*import --adopt results\.json/);
      await page.fill('#pl-results', JSON.stringify({ ...results, sourceCommit: 'c'.repeat(40) }));
      await page.click('[data-check-results]');
      assert.match(await page.textContent('#planner-root'), /Not importable[\s\S]*written against/);

      // Review: exact revisions and states in words; approved plans open in the Studio; nothing is decided here.
      await page.click('[data-ptab="review"]');
      const review = await page.textContent('#planner-root');
      assert.match(review, /ARC-001-blueprint-r01\s*approved/); assert.match(review, /CH-04-hatchling-expressions-r01\s*withdrawn/);
      assert.equal(await page.$$eval('[data-decide]', (xs) => xs.length), 0, 'no plan in the pilot is waiting on a decision');
      assert.ok(await page.$('[data-open-plan="COL-011-overview-r01"]'));
      f = await fit(); assert.ok(f.over <= 1, `review overflows by ${f.over}px`); assert.deepEqual(f.small, []);

      // Saved plans still work as before.
      await page.click('[data-plans-mode="saved"]');
      assert.ok(await page.isVisible('#plan-list button'));
      assert.deepEqual(problems, []);
      await context.close();
    }
  } finally { await browser.close(); server.close(); }
});
