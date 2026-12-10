// M4d workflow pilots, driven through the Studio page in Chromium (development tool; needs Playwright). Five real
// register assignments, one per kind of work, each taken from its asset page to a production package:
//   asset page -> Start concept plan -> Blank sheet for this assignment -> placeholder art -> every brief at once
//   -> readiness review -> production package.
// The art is the Studio's own PLACEHOLDER art: no concept art is generated, imported or approved, and no plan is
// written. Every figure here is SYNTHETIC: automation time on this container, counts read from the records the Studio
// produces. None of it is a person's working time or an efficiency claim. Writes pilots/m4d/baseline.json and each
// package's text records to pilots/m4d/<assignment>/. Usage: node concept-art/studio/tools/run-m4d-pilots.mjs
import { createRequire } from 'node:module';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync, readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { startServer } from '../serve.mjs';

const require = createRequire(import.meta.url);
const { chromium, devices } = require('playwright');
const STUDIO = fileURLToPath(new URL('../', import.meta.url));
const OUT = join(STUDIO, 'pilots/m4d');
const tmp = mkdtempSync(join(tmpdir(), 'wsh-m4d-'));

export const PILOTS = [
  { kind: 'Ordinary physical asset', assignment: 'PRP-023-mailbox-function' },
  { kind: 'Architectural or modular asset', assignment: 'ARC-001-blueprint' },
  { kind: 'Character or creature', assignment: 'CH-01-identity-turnaround' },
  { kind: 'Collection or system study', assignment: 'COL-002-overview' },
  { kind: '2D graphic or interface', assignment: 'UI-001-birth-entry' },
];

const server = await startServer(0);
const base = `http://127.0.0.1:${server.address().port}/concept-art/studio/`;
const browser = await chromium.launch();
const results = [];
const problems = [];
try {
  for (const pilot of PILOTS) {
    const context = await browser.newContext({ ...devices['iPad Pro 11'], deviceScaleFactor: 1 });
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    const page = await context.newPage();
    page.on('pageerror', (e) => problems.push(`${pilot.assignment}: ${e.message}`));
    page.on('console', (m) => { if (m.type() === 'error') problems.push(`${pilot.assignment}: ${m.text()}`); });
    const S = (fn, arg) => page.evaluate(fn, arg);
    const timings = {};
    let t = Date.now();
    const lap = (name) => { const now = Date.now(); timings[name] = now - t; t = now; };
    const actions = [];
    const act = async (what, fn) => { actions.push(what); await fn(); };

    await page.goto(base + '?nosw&view=assets');
    await S(() => window.studio.ready);
    await page.waitForSelector('.atabs');
    lap('openStudio');

    await act('open the assignment on its asset page', () => S((id) => window.studio.api.assets.openAssignment(id), pilot.assignment));
    await page.waitForSelector(`[data-plan-prompt="${pilot.assignment}"]`);
    const record = await S((id) => {
      const v = window.studio.api.assets, st = v.data.byId.get(id), a = st.assignment;
      return { assets: a.subjects, category: a.category, approach: a.approach, requirement: a.requirement, registerStatus: a.status,
        stage: st.stage, destination: st.destination, next: st.next.text, hold: st.hold?.id ?? null,
        template: document.querySelector(`#asg-${CSS.escape(id)} .kv`)?.textContent.match(/Template(.*)$/s)?.[1].trim() ?? null };
    }, pilot.assignment);
    lap('findAssignment');

    await act('Start concept plan', () => page.click(`[data-plan-prompt="${pilot.assignment}"]`));
    const prompt = await page.textContent('.prompt pre');
    lap('planningAssignment');

    await act('Blank sheet for this assignment', () => page.click(`[data-new-for-assignment="${pilot.assignment}"]`));
    await page.waitForFunction((id) => window.studio.project?.production?.identity?.assignment === id, pilot.assignment);
    lap('newSheet');
    const sheet = await S(() => {
      const t = window.studio.template, kinds = {};
      for (const s of t.slots) kinds[s.kind] = (kinds[s.kind] ?? 0) + 1;
      return { family: `${window.studio.project.template.id}@${window.studio.project.template.revision}`, pages: t.pages?.length ?? 1, slots: kinds };
    });

    await act('Sheet tool: fill empty panels with placeholder art', async () => { await S(() => window.studio.api.showTool('sheet')); await page.click('#placeholders-fill'); });
    await page.waitForFunction(() => Object.values(window.studio.project.slots).some((s) => s.placeholder));
    lap('placeholders');

    await act('Handoff tool: copy every panel still without art', async () => { await S(() => window.studio.api.showTool('handoff')); await page.click('#ho-all-briefs'); });
    await page.waitForTimeout(150);
    const briefs = await S(() => navigator.clipboard.readText());
    lap('briefs');

    const ready = await S(() => { const r = window.studio.api.readiness(); return { state: r.state, counts: r.counts, blockers: r.blockers.map((b) => b.code), warnings: r.warnings.map((w) => w.code) }; });
    lap('readiness');

    actions.push('Export: production package');
    const b64 = await S(async () => {
      const r = await window.studio.api.buildPackage({ deliverTo: null });
      const bytes = new Uint8Array(await r.zip.arrayBuffer());
      let s = ''; for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
      return { root: r.root, files: r.files, data: btoa(s) };
    });
    lap('package');
    const zipPath = join(tmp, `${pilot.assignment}.zip`);
    writeFileSync(zipPath, Buffer.from(b64.data, 'base64'));
    const names = execFileSync('python3', ['-I', '-c', 'import sys,zipfile; print("\\n".join(zipfile.ZipFile(sys.argv[1]).namelist()))', zipPath], { encoding: 'utf8' }).trim().split('\n');
    const dir = join(OUT, pilot.assignment);
    mkdirSync(dir, { recursive: true });
    const keep = names.filter((n) => /\/(README\.md|manifest\.json|implementation\.json|asset-spec\.json|foundry\/[^/]+\.json)$/.test(n));
    for (const n of keep) {
      const text = execFileSync('python3', ['-I', '-c', 'import sys,zipfile; sys.stdout.write(zipfile.ZipFile(sys.argv[1]).read(sys.argv[2]).decode())', zipPath, n], { encoding: 'utf8' });
      const rel = n.slice(b64.root.length + 1);
      mkdirSync(join(dir, rel, '..'), { recursive: true });
      // Package records carry their generation time; the evidence copy keeps them as produced.
      writeFileSync(join(dir, rel), text);
    }

    await page.setViewportSize({ width: 390, height: 664 });
    await S((id) => window.studio.api.assets.openAssignment(id), pilot.assignment);
    await page.waitForTimeout(200);
    const phoneOverflow = await S(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

    results.push({
      ...pilot, record, sheet,
      planningAssignment: { characters: prompt.length, lines: prompt.split('\n').length, namesFamily: /Studio sheet family/.test(prompt), saysNotAPlan: /not a plan/i.test(prompt) },
      briefs: { characters: briefs.length, sections: (briefs.match(/· brief for \d+ panels?/g) ?? []).length, styleLine: briefs.split('\n').find((l) => l.startsWith('Celestial Folkcraft')) ?? null, planGate: /NOT FOR GENERATION YET/.test(briefs) },
      readiness: ready,
      package: { files: b64.files, bytes: Buffer.byteLength(b64.data, 'base64'), implementationJson: names.some((n) => n.endsWith('/implementation.json')), foundrySeed: names.some((n) => /\/foundry\//.test(n)), assetSpec: names.some((n) => n.endsWith('asset-spec.json')) },
      scriptedActions: actions, automationMs: timings, phoneOverflowPx: phoneOverflow,
    });
    await context.close();
  }
} finally {
  await browser.close();
  server.close();
  rmSync(tmp, { recursive: true, force: true });
}

const baseline = {
  format: 'wsh-studio-pilot-baseline', version: 1, milestone: 'M4d', ranAt: new Date().toISOString(),
  basis: 'synthetic',
  basisText: 'Automated Chromium runs (iPad Pro 11 emulation, phone width for layout) on real register assignments with the Studio\'s PLACEHOLDER art. No concept art generated, imported or approved; no plan written. Times are automation time on a cloud container, not a person\'s working time. Counts are read from the records the Studio produced. Founder timing on a real sheet: not measured.',
  register: JSON.parse(readFileSync(join(STUDIO, 'library/production.json'), 'utf8')).sources?.register ?? null,
  problems, pilots: results,
};
mkdirSync(OUT, { recursive: true });
writeFileSync(join(OUT, 'baseline.json'), JSON.stringify(baseline, null, 2) + '\n');
for (const r of results) console.log(`${r.assignment}: ${r.sheet.family}, ${r.readiness.state}, ${r.readiness.blockers.length} blockers, package ${r.package.files} files ${(r.package.bytes / 1e6).toFixed(2)} MB, ${r.record.destination}${r.package.foundrySeed ? ' + Foundry seed' : ''}${r.package.implementationJson ? ' + implementation.json' : ''}, phone overflow ${r.phoneOverflowPx}`);
console.log(problems.length ? `PROBLEMS:\n${problems.join('\n')}` : 'No page errors.');
