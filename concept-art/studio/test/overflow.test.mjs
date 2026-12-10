// Every layout family, rendered in Chromium with placeholder art, at its default panel counts and with every count
// at its maximum: no text may overflow its box. Text overflow is only measurable in a real render, so the Node
// layout tests cannot see it (M4d found three this way). The one recorded exception belongs to an accepted M2a
// family and is listed so that any new overflow fails. Emulation only.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { startServer } from '../serve.mjs';

let chromium;
try { ({ chromium } = createRequire(import.meta.url)('playwright')); } catch { /* optional */ }

// Accepted in M2a; at maximum counts its clothing-clearance label overflows. Recorded, not changed (README, M4d).
const KNOWN_AT_MAX = { 'character-turnaround@1': ['identity.clearance.clothing.label'] };

test('no family overflows its text at default or maximum counts (Chromium)', { skip: !chromium && 'Playwright not available' }, async (t) => {
  const server = await startServer(0);
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 1300, height: 900 } });
    await page.goto(`http://127.0.0.1:${server.address().port}/concept-art/studio/?nosw&view=projects`);
    await page.evaluate(() => window.studio.ready);
    const keys = await page.evaluate(async () => (await import('./src/catalog.js')).layoutEntries().map((e) => e.key));
    const overflowOf = async () => {
      const found = new Set();
      for (const p of await page.evaluate(() => window.studio.template.pages?.map((x) => x.id) ?? [null])) {
        if (p) await page.evaluate((id) => window.studio.api.setPage(id), p);
        await page.waitForTimeout(80);
        for (const id of await page.evaluate(() => [...window.studio.checks.overflow])) found.add(id);
      }
      return [...found].sort();
    };
    for (const key of keys) {
      await t.test(key, async () => {
        await page.evaluate((k) => window.studio.api.newSheet(k), key);
        await page.evaluate(() => window.studio.api.fillPlaceholders());
        assert.deepEqual(await overflowOf(), [], 'defaults');
        await page.evaluate(async () => { const { layoutControls } = await import('./src/layout.js'); await window.studio.api.setOptions({ counts: Object.fromEntries(layoutControls(window.studio.layout).counts.map((c) => [c.id, c.max])) }); });
        await page.evaluate(() => window.studio.api.fillPlaceholders());
        assert.deepEqual(await overflowOf(), KNOWN_AT_MAX[key] ?? [], 'maximum counts');
      });
    }
  } finally {
    await browser.close();
    server.close();
  }
});
