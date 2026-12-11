// Studio agent, browser tests (Chromium through Playwright; skipped without it). Agent-made projects are opened in
// the real Studio through Projects → Open a project file, the founder's own import path, for six representative
// families; intake analysis is checked against pictures of known geometry; text overflow is caught with its size;
// an incomplete sheet opens with honest placeholders; phone and tablet emulation open the same file; the Studio's
// own exports and production package are produced. Emulation only, not a physical-device test.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { composeJob } from '../lib/compose.mjs';
import { scaffoldJob } from '../lib/job.mjs';
import { loadLibrary, resolveSubject, REPO } from '../lib/studio.mjs';
import { startingSheet } from '../lib/context.mjs';
import { playwright, analyzeIntake, inspectProject, deviceOpenCheck } from '../lib/inspect.mjs';
import { openIntake } from '../lib/compose.mjs';
import { verdict } from '../lib/report.mjs';
import { canvas, specimen, writeBatch } from './fixtures/synthetic-art.mjs';
import { serializeProject } from '../../concept-art/studio/src/model.js';
import { readZip } from '../lib/images.mjs';

const skip = !playwright() && 'Playwright not available';
const lib = loadLibrary();
const BOT_JOB = JSON.parse(readFileSync(join(REPO, 'studio-agent/jobs/BOT-023-species-study-r01.job.json'), 'utf8'));
const tmp = () => mkdtempSync(join(tmpdir(), 'wsh-agent-b-'));

async function filled(job, dir, only = null) {
  const subject = resolveSubject(lib, { plan: job.plan, assignment: job.assignment });
  const { template } = await startingSheet(lib, subject, job.layout ?? {});
  const panels = template.slots.filter((s) => s.kind === 'image' && !s.contentFrom && (!only || only.includes(s.id)));
  const list = panels.map((s, i) => ({ file: `${s.id.replace(/\./g, '_')}.png`, width: Math.ceil(s.box.w * 2.2), height: Math.ceil(s.box.h * 2.2), hue: i % 20, scene: i % 2 === 1 && job.panels?.[s.id]?.crop !== 'content' }));
  writeBatch(join(dir, 'in'), list);
  return { ...structuredClone(job), intake: 'in', artwork: list.map((x, i) => ({ id: `p${i + 1}`, file: x.file })),
    panels: { ...(job.panels ?? {}), ...Object.fromEntries(panels.map((s, i) => [s.id, { ...(job.panels?.[s.id] ?? {}), art: `p${i + 1}` }])) } };
}

async function analysed(dir, job) {
  const intake = openIntake(join(dir, job.intake));
  const a = await analyzeIntake(intake.inv.items, (it) => intake.byName.get(it.file), { outDir: join(dir, 'out', 'intake') });
  return a.analysis;
}

const FAMILIES = [
  ['botanical', { plan: 'BOT-023-species-study-r01' }],
  ['character', { assignment: 'CH-01-identity-turnaround' }],
  ['architecture', { assignment: 'LM-01-supplement' }],
  ['prop', { assignment: 'PRP-008-light-and-mount' }],
  ['material', { assignment: 'COL-008-overview' }],
  ['interface', { assignment: 'UI-001-birth-entry' }],
];

test('six representative families: composed by the agent, opened in the Studio as the founder opens a file', { skip }, async (t) => {
  for (const [kind, who] of FAMILIES) {
    await t.test(kind, async () => {
      const dir = tmp();
      let job;
      if (who.plan) job = await filled(BOT_JOB, dir);
      else {
        const subject = resolveSubject(lib, who);
        const { template, project } = await startingSheet(lib, subject);
        job = await filled(scaffoldJob({ subject, template, project }).job, dir);
      }
      const analysis = await analysed(dir, job);
      const r = await composeJob(job, { lib, jobDir: dir, analysis, actor: 'test' });
      const bytes = Buffer.from(serializeProject(r.project));
      const ins = await inspectProject(bytes, r.project, { outDir: join(dir, 'out') });
      assert.deepEqual(ins.errors, [], `${kind}: project errors`);
      assert.ok(Object.values(ins.sourceStatus).every((s) => s === 'verified'), `${kind}: sources verified`);
      assert.ok(ins.roundTrip.slots && ins.roundTrip.sources && !ins.roundTrip.parked.length, `${kind}: reopened unchanged`);
      assert.deepEqual(ins.pages.flatMap((p) => p.overflow.map((o) => o.slot)), [], `${kind}: no text overflow`);
      assert.deepEqual(ins.browserErrors, [], `${kind}: no browser errors`);
      for (const p of ins.pages) assert.ok(existsSync(join(dir, 'out', 'previews', `${p.page ?? 'sheet'}.png`)));
      const v = verdict(r.findings, ins);
      assert.equal(v.composition, 'complete', `${kind}: ${JSON.stringify(r.findings.warnings.filter((w) => ['clipped', 'hidden-required', 'protected', 'intake-refused'].includes(w.code)))}`);
      assert.equal(v.visual, 'passed', kind);
      assert.equal(ins.readiness.state, who.plan ? 'in-review' : 'incomplete', `${kind}: drafts wait for review; a sheet with no plan stays incomplete`);
    });
  }
});

test('intake analysis finds isolated subjects, scenes, blanks and undecodable files', { skip }, async () => {
  const dir = tmp();
  mkdirSync(join(dir, 'in'));
  writeFileSync(join(dir, 'in', 'isolated.png'), specimen({ width: 800, height: 600 }));
  writeFileSync(join(dir, 'in', 'scene.png'), specimen({ width: 800, height: 600, scene: true }));
  writeFileSync(join(dir, 'in', 'blank.png'), canvas(300, 200).png());
  const broken = specimen({ width: 200, height: 200 });
  broken.fill(7, 60, broken.length - 20);
  writeFileSync(join(dir, 'in', 'broken.png'), broken);
  const intake = openIntake(join(dir, 'in'));
  const out = await analyzeIntake(intake.inv.items, (it) => intake.byName.get(it.file), { outDir: join(dir, 'contact') });
  const by = Object.fromEntries(out.numbering.map((n) => [n.file, out.analysis[n.sha256]]));
  // specimen(): ground at 82% of the height, cap radius 0.62·s, s = 0.34 · min(w, h), shadow 0.9·s wide.
  const s = 0.34 * 600, ground = Math.round(600 * 0.82);
  const b = by['isolated.png'].contentBox;
  assert.ok(Math.abs(b.x + b.w / 2 - 400) < 6, 'centred');
  assert.ok(Math.abs(b.w - 2 * 0.9 * s) < 12, 'as wide as the contact shadow');
  assert.ok(Math.abs(b.y + b.h - (ground + 0.08 * s)) < 6, 'bottom at the shadow');
  assert.equal(by['isolated.png'].fullBleed, false);
  assert.equal(by['scene.png'].fullBleed, true);
  assert.equal(by['blank.png'].blank, true);
  assert.equal(by['broken.png'].decoded, false);
  assert.ok(existsSync(join(dir, 'contact', 'contact-01.png')));
});

test('a caption that does not fit is caught with its size, so the agent can correct it', { skip }, async () => {
  const dir = tmp();
  const job = await filled(BOT_JOB, dir, ['species.turnaround.front']);
  job.panels['species.anatomy.bloom'] = { ...job.panels['species.anatomy.bloom'], label: 'BUTTON, HALF-OPEN AND FULLY MATURE CAP' };
  const r = await composeJob(job, { lib, jobDir: dir, actor: 'test' });
  const ins = await inspectProject(Buffer.from(serializeProject(r.project)), r.project, {});
  const o = ins.pages.find((p) => p.page === 'species').overflow.find((x) => x.slot === 'species.anatomy.bloom.label');
  assert.ok(o, 'overflow reported');
  assert.ok(o.by.left > 0 && o.by.right > 0, 'by how much, on which side');
  assert.equal(verdict(r.findings, ins).visual, 'issues');
});

test('an incomplete BOT-023 batch opens as an honest draft: placeholders where art is missing', { skip }, async () => {
  const dir = tmp();
  const job = await filled(BOT_JOB, dir, ['species.turnaround.front', 'species.turnaround.side', 'colony.colony.colony']);
  const r = await composeJob(job, { lib, jobDir: dir, actor: 'test' });
  const ins = await inspectProject(Buffer.from(serializeProject(r.project)), r.project, { outDir: join(dir, 'out') });
  assert.deepEqual(ins.errors, []);
  assert.equal(ins.readiness.state, 'incomplete');
  assert.ok(ins.readiness.blockers.some((b) => b.code === 'art-missing' && /BACK/.test(b.text)));
  for (const label of ['DUSK', 'NIGHT']) {
    assert.ok(ins.readiness.blockers.some((b) => b.code === 'art-missing' && b.text === `Required panel ${label} has no artwork.`));
  }
  const v = verdict(r.findings, ins);
  assert.equal(v.composition, 'incomplete');
  assert.equal(v.missingRequired, 18); // 21 required panels, 3 supplied
  assert.equal(v.visual, 'passed', 'what is there is checked and sound');
});

test('BOT-023 opens on phone and tablet emulation and exports through the Studio\'s own package', { skip, timeout: 300000 }, async () => {
  const dir = tmp();
  const job = await filled(BOT_JOB, dir);
  const r = await composeJob(job, { lib, jobDir: dir, actor: 'test', analysis: await analysed(dir, job) });
  const bytes = Buffer.from(serializeProject(r.project));
  const devices = await deviceOpenCheck(bytes, r.project);
  assert.deepEqual(devices.map((d) => [d.device, d.opened, d.sourcesVerified, d.roundTrip, d.projectErrors.length]), [['iPhone 13', true, true, true, 0], ['iPad Pro 11', true, true, true, 0]]);
  const ins = await inspectProject(bytes, r.project, { outDir: join(dir, 'out'), exports: true, packageZip: true });
  const names = ins.files.exports;
  assert.equal(names.filter((n) => n.endsWith('@2x.png')).length, 2);
  assert.ok(names.some((n) => n.endsWith('.pdf')));
  const zipName = names.find((n) => n.endsWith('.zip'));
  const entries = readZip(readFileSync(join(dir, 'out', zipName))).map((e) => e.name);
  assert.equal(entries.filter((n) => /\/panels\//.test(n)).length, 21);
  assert.ok(entries.some((n) => /\/project\/.*\.wsh-studio\.json$/.test(n)));
  assert.ok(entries.some((n) => /\/foundry\/BOT-023/.test(n)));
  assert.ok(readFileSync(join(dir, 'out', names.find((n) => n.endsWith('.pdf')))).subarray(0, 5).toString() === '%PDF-');
});

test('a project above Playwright\'s 50 MB hand-over limit (real artwork sizes) opens and verifies', { skip, timeout: 300000 }, async () => {
  const dir = tmp();
  const job = await filled(BOT_JOB, dir);
  const { randomBytes } = await import('node:crypto');
  for (const a of job.artwork) { // incompressible pictures, like real painted artwork
    const c = canvas(900, 900);
    randomBytes(c.px.length).copy(c.px);
    for (let k = 3; k < c.px.length; k += 4) c.px[k] = 255;
    writeFileSync(join(dir, 'in', a.file), c.png());
  }
  for (const p of Object.values(job.panels)) { p.crop = 'full'; delete p.groundY; delete p.scaleGroup; delete p.pad; }
  const r = await composeJob(job, { lib, jobDir: dir, actor: 'test' });
  const bytes = Buffer.from(serializeProject(r.project));
  assert.ok(bytes.length > 50 * 1048576, `${(bytes.length / 1048576).toFixed(1)} MB`);
  const ins = await inspectProject(bytes, r.project, {});
  assert.ok(Object.values(ins.sourceStatus).every((s) => s === 'verified'));
  assert.ok(ins.roundTrip.slots && ins.roundTrip.sources);
});

test('an older Studio project (T01 production pilot) opens unchanged, and the agent continues it as a child draft', { skip, timeout: 300000 }, async () => {
  const dir = tmp();
  const olderPath = join(REPO, 'concept-art/studio/projects/T01-production-pilot.json');
  const older = JSON.parse(readFileSync(olderPath, 'utf8'));
  const before = await inspectProject(readFileSync(olderPath), older, {});
  assert.deepEqual(before.browserErrors, []);
  assert.ok(Object.values(before.sourceStatus).every((s) => s === 'verified'));
  assert.ok(before.roundTrip.slots && before.roundTrip.sources);

  // The founder locked a panel in the older project; the agent fills another one and must leave the locked one alone.
  const { template } = await startingSheet(lib, resolveSubject(lib, { plan: older.production.plan.id }), older.template.options);
  const panels = template.slots.filter((s) => s.kind === 'image' && !s.contentFrom).map((s) => s.id);
  const [lockedId, fillId] = panels;
  const base = structuredClone(older);
  base.slots[lockedId] = { ...base.slots[lockedId], locked: true };
  writeFileSync(join(dir, 'base.json'), serializeProject(base));
  mkdirSync(join(dir, 'in'));
  writeFileSync(join(dir, 'in', 'new.png'), specimen({ width: 900, height: 900 }));
  const job = { format: 'wsh-studio-agent-job', version: 1, title: 'continue T01', plan: older.production.plan.id, base: 'base.json', intake: 'in',
    artwork: [{ id: 'a', file: 'new.png' }], panels: { [lockedId]: { art: 'a' }, [fillId]: { art: 'a' } } };
  const r = await composeJob(job, { lib, jobDir: dir, actor: 'test' });
  assert.notEqual(r.project.id, older.id, 'a new draft id, never the founder\'s');
  assert.equal(r.project.agent.derivedFrom.id, older.id);
  assert.deepEqual(r.project.slots[lockedId], base.slots[lockedId], 'locked panel untouched');
  assert.ok(r.findings.warnings.some((w) => w.code === 'protected' && w.slot === lockedId));
  assert.ok(r.project.sources[r.project.slots[fillId].source]);
  const after = await inspectProject(Buffer.from(serializeProject(r.project)), r.project, {});
  assert.deepEqual(after.browserErrors, []);
  assert.ok(after.roundTrip.slots && after.roundTrip.sources);
  assert.ok(Object.values(after.sourceStatus).every((s) => s === 'verified'));
});
