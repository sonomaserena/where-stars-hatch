// M3 end-to-end pilot, driven through the Studio page in Chromium (development tool; needs Playwright):
// plan T01 r01 -> "New sheet for this plan" -> place crops of the registered T01 reference plate -> readiness
// review -> production package. Writes the editable project to projects/ and the package's text records to
// pilots/m3-t01/ (images stay reproducible from the project; the full ZIP is checked, then left in the temp dir).
// No panel is approved here: panel review is the founder's decision. Usage: node concept-art/studio/tools/run-pilot.mjs
import { createRequire } from 'node:module';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync, readdirSync, copyFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { startServer } from '../serve.mjs';

const require = createRequire(import.meta.url);
let playwright;
try { playwright = require('playwright'); } catch { playwright = createRequire('/opt/node-tools/node_modules/')('playwright'); }
const STUDIO = fileURLToPath(new URL('../', import.meta.url));
const OUT = join(STUDIO, 'pilots/m3-t01');
const PROJECT_ID = 'T01-production-pilot';
const tmp = mkdtempSync(join(tmpdir(), 'wsh-pilot-'));

const server = await startServer(0);
const browser = await playwright.chromium.launch();
const page = await browser.newPage({ viewport: { width: 1500, height: 950 }, acceptDownloads: true });
const problems = [];
page.on('pageerror', (e) => problems.push(e.message));
const base = `http://127.0.0.1:${server.address().port}/concept-art/studio/?nosw`;
const S = (fn, arg) => page.evaluate(fn, arg);
try {
  await page.goto(base);
  await S(() => window.studio.ready);
  // 1. plan -> project
  await page.click('#tabs [data-view="plans"]');
  await page.click('[data-plan="T01-species-turnaround-r01"]');
  await page.click('[data-new-for-plan="T01-species-turnaround-r01"]');
  await page.waitForFunction(() => window.studio.project?.production?.plan);
  // 2. artwork: the same crops of the registered T01 plate the reference sheet uses (reference art, not new art)
  const ref = JSON.parse(readFileSync(join(STUDIO, 'projects/T01-cloudblossom-reference-sheet.json')));
  await S(async ([ref, id]) => {
    const st = window.studio, p = structuredClone(st.project);
    p.id = id;
    p.template = structuredClone(ref.template); // same panel counts as the reference sheet
    p.sources = structuredClone(ref.sources);
    p.status = 'M3 pilot: planned from T01 r01; panels are crops of the founder-approved T01 reference plate, placed as reference. Not new art, not accepted, not measured.';
    await st.api.openProject(p);
    const t = st.template;
    let q = structuredClone(st.project);
    for (const s of t.slots.filter((s) => s.kind === 'image' || /\.(sub)?label$/.test(s.id))) if (ref.slots[s.id]) q.slots[s.id] = structuredClone(ref.slots[s.id]);
    for (const k of ['identity.footer.status']) q.slots[k] = { text: 'T01 · M3 PRODUCTION PILOT · REFERENCE CROPS · NOT ACCEPTED ART', rev: 1 };
    await st.api.openProject(q);
    await st.saved();
  }, [ref, PROJECT_ID]);
  await S(() => document.fonts.ready);
  await page.waitForTimeout(500);
  // 3. readiness review in the Handoff tool
  await page.click('#tools [data-tool="handoff"]');
  await page.waitForSelector('.ready-card');
  const readiness = await S(() => window.studio.api.readiness());
  // 4. package
  const wait = page.waitForEvent('download');
  await page.click('#ho-package');
  const zipPath = join(tmp, (await wait.then(async (d) => { const f = join(tmp, d.suggestedFilename()); await d.saveAs(f); return d.suggestedFilename(); })));
  execFileSync('unzip', ['-tq', zipPath]);
  execFileSync('unzip', ['-q', zipPath, '-d', join(tmp, 'x')]);
  const [root] = readdirSync(join(tmp, 'x'));
  const pkg = (p) => join(tmp, 'x', root, p);
  const manifest = JSON.parse(readFileSync(pkg('manifest.json')));
  // project by repository path (the package's copy embeds the images)
  const project = await S(() => window.studio.project);
  project.savedAt = new Date().toISOString();
  writeFileSync(join(STUDIO, 'projects', `${PROJECT_ID}.json`), JSON.stringify(project, null, 2) + '\n');
  mkdirSync(join(OUT, 'foundry'), { recursive: true });
  for (const f of ['README.md', 'manifest.json', 'asset-spec.json', 'readiness.json', 'palette.json', 'history/revisions.json', 'sources/provenance.json'])
    copyFileSync(pkg(f), join(OUT, f === 'README.md' ? 'package-README.md' : f.replace(/\//g, '-')));
  for (const f of manifest.files.filter((x) => x.kind === 'foundry')) copyFileSync(pkg(f.path), join(OUT, f.path));
  const seed = manifest.files.find((x) => x.kind === 'foundry').path;
  let foundry;
  try { foundry = execFileSync('node', ['asset-foundry/validate.mjs', 'record', join(OUT, seed), 'preflight'], { cwd: join(STUDIO, '../..') }).toString(); }
  catch (e) { foundry = (e.stdout?.toString() ?? '') + (e.stderr?.toString() ?? ''); }
  const summary = { root, zipBytes: readFileSync(zipPath).length, files: manifest.files.length + 2, readiness: readiness.state, counts: readiness.counts,
    blockers: readiness.blockers.map((b) => b.code), foundryPreflight: foundry.trim(), problems };
  writeFileSync(join(OUT, 'run.json'), JSON.stringify(summary, null, 2) + '\n');
  console.log(JSON.stringify(summary, null, 2));
} finally { await browser.close(); server.close(); }
