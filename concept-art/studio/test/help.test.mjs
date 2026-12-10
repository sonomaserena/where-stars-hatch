// G4 built-in Help in Chromium at desktop, iPad and iPhone sizes: opening and closing never disturbs the open
// sheet, the three ways in, search, task pages and Go there, the small ? notes, the reason on a faded button,
// every guide page and link, and the Downloads page. Simulated devices, not real hardware.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { startServer } from '../serve.mjs';
import { parseGuide, parseContext } from '../src/guide-parse.js';

let chromium, devices;
try { ({ chromium, devices } = createRequire(import.meta.url)('playwright')); } catch { /* optional */ }
const guide = parseGuide(readFileSync(new URL('../guide/founders-guide.md', import.meta.url), 'utf8'));
const notes = parseContext(readFileSync(new URL('../guide/contextual-help.md', import.meta.url), 'utf8'));
const edition = JSON.parse(readFileSync(new URL('../guide/edition.json', import.meta.url), 'utf8'));

const SIZES = {
  desktop: { viewport: { width: 1280, height: 800 } },
  ipad: { viewport: { width: 1194, height: 834 }, hasTouch: true },
  iphone: () => devices['iPhone 13'],
};

test('G4 Help on desktop, iPad and iPhone sizes', { skip: !chromium && 'Playwright not available' }, async (t) => {
  const server = await startServer(0);
  const base = `http://127.0.0.1:${server.address().port}/concept-art/studio/`;
  const browser = await chromium.launch();
  try {
    for (const [name, size] of Object.entries(SIZES)) {
      await t.test(name, async () => {
        const context = await browser.newContext(typeof size === 'function' ? size() : size);
        const page = await context.newPage();
        const problems = [];
        page.on('pageerror', (e) => problems.push(e.message));
        page.on('console', (m) => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) problems.push(m.text()); });
        await page.route('**/api/**', (r) => r.fulfill({ status: 404, json: { error: 'not-here' } }));
        await page.goto(base + '?nosw');
        await page.evaluate(() => window.studio.ready);

        // A faded Studio tab explains itself before any sheet is open.
        if (name !== 'iphone') {
          const tab = page.locator('#tabs [data-view="sheet"]');
          assert.equal(await tab.isDisabled(), true);
          const box = await tab.boundingBox();
          await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
          await page.waitForSelector('#help-tip:not([hidden]) .tip-card');
          assert.match(await page.locator('#help-tip .tip-card').innerText(), new RegExp(notes['studio-disabled'].title));
          await page.click('#help-tip button:has-text("Got it")');
          assert.equal(await page.locator('#help-tip').isHidden(), true);
        }

        // Open a sheet, change it, then use Help and close it: the same sheet, unchanged, still open.
        await page.evaluate(() => window.studio.api.newSheet('object-turnaround@1'));
        await page.evaluate(() => window.studio.api.showView('sheet'));
        const before = await page.evaluate(() => ({ id: window.studio.project.id, json: JSON.stringify(window.studio.project) }));
        await page.click('#help-open');
        await page.waitForSelector('#help .hintent');
        assert.equal(await page.getAttribute('#help-open', 'aria-expanded'), 'true');
        assert.equal(await page.locator('#help .hintent').count(), 3);
        assert.equal(await page.locator('#help .help-back').isVisible(), false);
        assert.match(await page.locator('#help').innerText(), new RegExp(`Written for Studio revision`));

        // The three ways in.
        for (const [i, kicker] of [[0, 'Start something new'], [1, 'Keep working'], [2, null]]) {
          await page.locator('#help .hintent').nth(i).click();
          await page.waitForSelector('#help .help-back:visible');
          if (kicker) assert.ok(await page.locator(`#help-body a[data-route^="task:"]`).count() >= 3, `intent ${i} lists tasks`);
          else assert.ok(await page.locator('#help-body details').count() >= 5, 'stuck lists the quick fixes');
          await page.click('#help .help-back');
        }

        // Search finds the backup task by a plain word.
        await page.fill('#help-q', 'backup');
        await page.press('#help-q', 'Enter');
        await page.waitForSelector('#help .hresults li');
        assert.match(await page.locator('#help .hresults').innerText(), /Save your work and switch devices/);
        assert.ok(await page.locator('#help .hresults mark').count() > 0, 'matches are highlighted');

        // Every task page renders with its steps; every Go there names a real target.
        for (const task of guide.tasks.filter((x) => x.steps.length)) {
          await page.evaluate((id) => window.studio.api.help.open('task:' + id), task.id);
          await page.waitForFunction((title) => document.querySelector('#help-title')?.textContent === title, task.title);
          assert.equal(await page.locator('#help-body .hsteps > li').count(), task.steps.length, task.id);
        }
        await page.evaluate(() => window.studio.api.help.open('task:understand-production-readiness'));
        await page.click('#help-body [data-go]');
        await page.waitForFunction(() => document.getElementById('help').hidden);
        assert.equal(await page.evaluate(() => window.studio.tool), 'handoff');
        await page.waitForSelector('#tools [data-tool="handoff"].help-flash', { timeout: 2000 });

        // The guided path remembers its stage.
        await page.evaluate(() => window.studio.api.help.open('walk'));
        await page.click('#help-body .hstages li.cur button');
        await page.waitForSelector('#help-body .hbanner');
        await page.click('#help-body [data-act="stage-done"]');
        assert.equal(JSON.parse(await page.evaluate(() => localStorage.getItem('wsh-studio-help'))).walk.stage, 1);

        // Every internal link in Help pages leads to a page with content.
        for (const route of ['home', 'continue', 'new', 'stuck', 'quick', 'walks', 'refs', 'downloads',
          'ref:technical', 'ref:workflow', 'ref:troubleshooting', 'ref:context', 'ref:shots', ...Object.keys(notes).map((id) => 'tip:' + id)]) {
          await page.evaluate((r) => window.studio.api.help.open(r), route);
          const text = await page.locator('#help-body').innerText();
          assert.ok(text.trim().length > 40, `${route} has content`);
        }

        // Downloads: both PDFs, each served.
        await page.evaluate(() => window.studio.api.help.open('downloads'));
        const pdfs = await page.locator('#help-body a[data-pdf]').evaluateAll((as) => as.map((a) => a.href));
        assert.equal(pdfs.length, edition.pdfs.length);
        for (const href of pdfs) {
          const r = await page.request.get(href);
          assert.equal(r.status(), 200, href);
          assert.equal((await r.body()).subarray(0, 5).toString(), '%PDF-');
        }
        await page.waitForFunction(() => !/Checking/.test(document.getElementById('help-offline-state').textContent));
        assert.match(await page.locator('#help-offline-state').innerText(), /saved|offline|Help/i);

        // A screenshot in a task has its markers and a simulated-device caption.
        await page.evaluate(() => window.studio.api.help.open('task:make-a-generation-package'));
        await page.locator('#help-body details.hshots > summary').click();
        assert.ok(await page.locator('#help-body .hshot .mk').count() >= 2);
        assert.match(await page.locator('#help-body .hshot figcaption').first().innerText(), /Simulated .* view.*Not a photo of a device/);

        // Escape closes Help; the sheet is the one we left, unchanged, in the same workspace.
        await page.keyboard.press('Escape');
        await page.waitForFunction(() => document.getElementById('help').hidden);
        assert.equal(await page.getAttribute('#help-open', 'aria-expanded'), 'false');
        const after = await page.evaluate(() => ({ id: window.studio.project.id, json: JSON.stringify(window.studio.project) }));
        assert.equal(after.id, before.id);
        assert.equal(after.json, before.json, 'Help changes nothing in the sheet');

        // A small ? beside a control opens its note and leads to the steps.
        await page.evaluate(() => window.studio.api.showTool('handoff'));
        await page.locator('#handoff .ready-card .ctx-help').evaluate((el) => el.scrollIntoView({ block: 'center' }));
        await page.locator('#handoff .ready-card .ctx-help').click();
        await page.waitForSelector('#help-tip:not([hidden]) .tip-card');
        assert.match(await page.locator('#help-tip').innerText(), /Next:/);
        await page.click('#help-tip button:has-text("Show me the steps")');
        await page.waitForFunction(() => document.getElementById('help-title')?.textContent === 'Understand production readiness');
        await page.click('#help .help-close');
        assert.equal(await page.evaluate(() => window.studio.project.id), before.id);

        // The ? key opens Help too, unless typing in a field.
        await page.keyboard.press('?');
        await page.waitForFunction(() => !document.getElementById('help').hidden);
        await page.keyboard.press('Escape');

        assert.deepEqual(problems, []);
        await context.close();
      });
    }
  } finally { await browser.close(); server.close(); }
});
