// M3 checks in Chromium: plan inheritance, panel review, the vector PDF, the production package and its Foundry
// seed, and the Handoff tool on an emulated iPhone. PDFs are checked with poppler (pdfinfo, pdffonts, pdftotext,
// pdftoppm) and compared against the PNG export; packages with unzip and their own manifest checksums.
// Emulation, not real devices. Skips when Playwright is unavailable; PDF tool checks skip without poppler.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdtempSync, readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { startServer } from '../serve.mjs';
import { checkRecord } from '../../../asset-foundry/validators/core.mjs';

let chromium, devices;
try { ({ chromium, devices } = createRequire(import.meta.url)('playwright')); } catch { /* optional */ }
const has = (cmd) => { try { execFileSync(cmd, ['-v'], { stdio: 'ignore' }); return true; } catch (e) { return e.status !== undefined && e.code !== 'ENOENT'; } };
const poppler = has('pdfinfo') && has('pdftoppm');
const REF = '?nosw&project=projects/T01-cloudblossom-reference-sheet.json';
const dir = mkdtempSync(join(tmpdir(), 'wsh-m3-'));
const sha = (b) => createHash('sha256').update(b).digest('hex');

async function open(browser, url, options = {}) {
  const context = await browser.newContext({ acceptDownloads: true, viewport: { width: 1500, height: 950 }, ...options });
  const page = await context.newPage();
  const problems = [];
  page.on('pageerror', (e) => problems.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') problems.push(m.text()); });
  await page.goto(url);
  await page.evaluate(() => window.studio.ready);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(300);
  return { context, page, problems, S: (fn, arg) => page.evaluate(fn, arg) };
}
async function download(page, click, name) {
  const wait = page.waitForEvent('download');
  await click();
  const d = await wait;
  const file = join(dir, name ?? d.suggestedFilename());
  await d.saveAs(file);
  return file;
}

test('M3 production handoff (Chromium)', { skip: !chromium && 'Playwright not available' }, async (t) => {
  const server = await startServer(0);
  const base = `http://127.0.0.1:${server.address().port}/concept-art/studio/`;
  const browser = await chromium.launch();
  try {
    await t.test('a new sheet from a plan carries register identity, plan status, palette and requirements', async () => {
      const { page, problems, S, context } = await open(browser, base + '?nosw');
      await page.click('#tabs [data-view="plans"]');
      await page.click('[data-plan="T02-species-turnaround-r01"]');
      assert.match(await page.textContent('#plan-detail'), /Register: T02-species-turnaround · focus · assets T02/);
      await page.click('[data-new-for-plan="T02-species-turnaround-r01"]');
      await page.waitForFunction(() => window.studio.project?.production?.plan);
      const p = await S(() => window.studio.project);
      assert.deepEqual(p.asset.assetIds, ['T02']);
      assert.equal(p.production.plan.status, 'approved');
      assert.equal(p.slots['identity.header.title'].text, 'T02 — Lantern Willow');
      assert.equal(p.slots['construction.materials.swatch-1'].hex, '#F6C6CE');
      assert.ok(p.production.requirements.some((r) => r.kind === 'articulation'));
      await page.click('#tools [data-tool="handoff"]');
      await page.waitForSelector('.ready-card');
      assert.match(await page.textContent('.ready-card'), /Incomplete/);
      assert.match(await page.textContent('#handoff'), /Not artistic acceptance/);
      await S(() => window.studio.saved());
      assert.deepEqual(problems, []);
      await context.close();
    });

    const { page, problems, S, context } = await open(browser, base + REF);

    await t.test('link the plan, propose requirements and record a panel review that reopens when the art changes', async () => {
      await page.click('#tools [data-tool="handoff"]');
      await page.waitForSelector('#ho-plan');
      await page.selectOption('#ho-plan', 'T01-species-turnaround-r01');
      await page.click('#ho-link');
      await page.waitForFunction(() => window.studio.project.production?.plan?.id === 'T01-species-turnaround-r01');
      await page.click('#rq-plan');
      await page.waitForFunction(() => (window.studio.project.production?.requirements ?? []).length >= 5);
      await page.click('[data-goto="identity.seasons.winter"]');
      await page.waitForSelector('#rv-status');
      await page.selectOption('#rv-status', 'approved');
      await page.fill('#rv-note', 'pilot check');
      await page.click('#rv-save');
      const st = () => S(() => window.studio.api.readiness());
      assert.equal((await S(() => window.studio.project.production.review['identity.seasons.winter'])).status, 'approved');
      assert.ok((await st()).counts.approved === 1);
      await S(() => window.studio.api.commit({ zoom: 1.02 }, 'nudge', 'identity.seasons.winter'));
      assert.equal((await st()).counts.approved, 0);
      await S(() => window.studio.api.undo());
      assert.equal((await st()).counts.approved, 1);
    });

    await t.test('copyable briefs name the panel, the plan gate and the construction requirements', async () => {
      const brief = await S(() => import('./src/production.js').then((m) => m.panelBrief(window.studio.template, window.studio.project,
        ['identity.seasons.winter'], { plan: window.studio.library.plans.find((p) => p.id === 'T01-species-turnaround-r01') })));
      assert.match(brief, /T01 — Cloudblossom Tree · WINTER/);
      assert.match(brief, /negative-space \(proposed\)/);
    });

    let pdfFile;
    await t.test('the PDF keeps vector type with embedded fonts and matches the PNG export', { skip: !poppler && 'poppler not installed' }, async () => {
      await page.click('#export-open');
      pdfFile = await download(page, () => page.click('#export-pdf-all'), 'sheet.pdf');
      const info = execFileSync('pdfinfo', [pdfFile]).toString();
      assert.match(info, /Pages:\s+2/);
      assert.match(info, /Page size:\s+1152 x 768 pts/);
      const fonts = execFileSync('pdffonts', [pdfFile]).toString();
      for (const f of ['CormorantGaramondLight-Bold', 'EBGaramond-Medium', 'EBGaramond-Italic']) assert.match(fonts, new RegExp(`${f}\\s+CID TrueType\\s+Identity-H\\s+yes`));
      assert.match(execFileSync('pdftotext', ['-f', '1', '-l', '1', pdfFile, '-']).toString(), /T01 — Cloudblossom Tree/);
      const last = await S(() => window.studio.lastPdf);
      assert.deepEqual(last.warnings, []);
      assert.ok(last.images.length > 20 && last.images.every((i) => i.source === 't01-plate'));
      execFileSync('pdftoppm', ['-r', '96', '-f', '1', '-l', '1', '-png', pdfFile, join(dir, 'pdf')]);
      const png = await S(async () => { const b = await window.studio.api.exportPngBlob(1, 'identity'); const u = new Uint8Array(await b.arrayBuffer()); let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode(...u.subarray(i, i + 0x8000)); return btoa(s); });
      writeFileSync(join(dir, 'png.png'), Buffer.from(png, 'base64'));
      const rendered = readdirSync(dir).find((f) => /^pdf-0?1\.png$/.test(f));
      const diff = await S(async ([a, b]) => {
        const load = async (s) => { const i = new Image(); i.src = 'data:image/png;base64,' + s; await i.decode(); const c = document.createElement('canvas'); c.width = 1536; c.height = 1024; const g = c.getContext('2d'); g.drawImage(i, 0, 0, 1536, 1024); return g.getImageData(0, 0, 1536, 1024).data; };
        const [x, y] = await Promise.all([load(a), load(b)]);
        let sum = 0; for (let i = 0; i < x.length; i += 4) sum += (Math.abs(x[i] - y[i]) + Math.abs(x[i + 1] - y[i + 1]) + Math.abs(x[i + 2] - y[i + 2])) / 3;
        return sum / (x.length / 4);
      }, [png, readFileSync(join(dir, rendered)).toString('base64')]);
      assert.ok(diff < 12, `mean channel difference ${diff.toFixed(2)} between PDF render and PNG export`);
    });

    await t.test('the production package is a valid ZIP whose manifest, spec and Foundry seed hold together', async () => {
      const zip = await download(page, () => page.click('#export-package'), 'package.zip');
      execFileSync('unzip', ['-tq', zip]);
      const out = join(dir, 'pkg');
      execFileSync('unzip', ['-q', zip, '-d', out]);
      const [root] = readdirSync(out);
      const at = (p) => join(out, root, p);
      const manifest = JSON.parse(readFileSync(at('manifest.json')));
      for (const f of manifest.files) assert.equal(sha(readFileSync(at(f.path))), f.sha256, f.path);
      const kinds = new Set(manifest.files.map((f) => f.kind));
      for (const k of ['sheet', 'panel', 'source', 'provenance', 'plan', 'foundry', 'spec', 'readiness', 'palette', 'project', 'history']) assert.ok(kinds.has(k), k);
      const spec = JSON.parse(readFileSync(at('asset-spec.json')));
      assert.equal(spec.identity.primaryAssetId, 'T01');
      assert.equal(spec.identity.sheetAssignment.id, 'T01-species-turnaround');
      assert.ok(spec.plan.copies.every((c) => c.matchesLink));
      assert.equal(spec.readiness.state, 'incomplete');
      assert.ok(spec.readiness.blockers.some((b) => b.slot === 'construction.scale.silhouette'));
      assert.equal(spec.panels.find((p) => p.id === 'identity.seasons.winter').basis, 'studio-review');
      const seed = JSON.parse(readFileSync(at('foundry/T01.asset-record.seed.json')));
      assert.deepEqual(checkRecord(seed, 'preflight', () => false).errors, ['preflight: missing, failed or pending']);
      // panels are the source crop at native pixels
      const winter = spec.panels.find((p) => p.id === 'identity.seasons.winter');
      const png = readFileSync(at(winter.file));
      assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [winter.crop.w, winter.crop.h]);
      assert.match(readFileSync(at('README.md'), 'utf8'), /## Readiness: incomplete/);
      const project = JSON.parse(readFileSync(at(`project/${spec.sheet.project}.wsh-studio.json`)));
      assert.ok(Object.values(project.sources).every((s) => s.data?.startsWith('data:image/')));
    });

    await t.test('panels ZIP and asset spec export on their own', async () => {
      execFileSync('unzip', ['-tq', await download(page, () => page.click('#export-panels'), 'panels.zip')]);
      const spec = JSON.parse(readFileSync(await download(page, () => page.click('#export-spec'), 'spec.json')));
      assert.equal(spec.format, 'wsh-studio-asset-spec');
    });

    await t.test('no page errors', () => assert.deepEqual(problems, []));
    await context.close();

    await t.test('a blank sheet PDF draws the diagram grid pattern as vector tiles', async () => {
      const { page: p2, S: S2, context: c2, problems: pr } = await open(browser, base + '?nosw');
      await S2(() => window.studio.api.newSheet('environment-tree@1'));
      await S2(() => window.studio.api.setPage('construction'));
      await S2(async () => { await window.studio.api.exportPdfBlob(['construction']); });
      assert.deepEqual(await S2(() => window.studio.lastPdf.warnings), []);
      assert.deepEqual(pr, []);
      await c2.close();
    });

    await t.test('the Handoff tool fits an emulated iPhone and opens as a sheet', async () => {
      const { page: ph, S: S3, context: c3, problems: pr } = await open(browser, base + REF, { ...devices['iPhone 13'] });
      await ph.click('#tools [data-tool="handoff"]');
      await ph.waitForSelector('#handoff .ready-card');
      const box = await S3(() => { const r = document.getElementById('tool-panels').getBoundingClientRect(); return { w: r.width, vw: innerWidth, over: document.getElementById('handoff').scrollWidth - document.getElementById('handoff').clientWidth }; });
      assert.ok(box.w <= box.vw && box.over <= 1, JSON.stringify(box));
      assert.ok(await ph.isVisible('#ho-package'));
      assert.deepEqual(pr, []);
      await c3.close();
    });
  } finally { await browser.close(); server.close(); }
});
