// M3 production integration: plan inheritance, panel review, readiness, asset spec, Foundry seed, briefs and ZIP.
// Run: node --test concept-art/studio/test/
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { resolveTemplate } from '../src/catalog.js';
import { newProject, validateProject, updateSlot } from '../src/model.js';
import { inheritFromPlan, panels, setReview, readinessReview, assetSpec, foundrySeeds, panelBrief, requirementsFromPlan,
  requirementIssues, setRequirements, identityOf, DISCLAIMER } from '../src/production.js';
import { makeZip, crc32 } from '../src/zip.js';
import { checkRecord } from '../../../asset-foundry/validators/core.mjs';
import { buildLibrary } from '../tools/build-library.mjs';

const here = (p) => new URL(p, import.meta.url);
const load = async (p) => JSON.parse(readFileSync(here('../' + p)));
const library = buildLibrary();
const plan = library.plans.find((p) => p.id === 'T01-species-turnaround-r01');
const reference = JSON.parse(readFileSync(here('../projects/T01-cloudblossom-reference-sheet.json')));
const { template } = await resolveTemplate(reference.template, load);

// Plan -> project -> reference crops -> review, the same path the Studio takes.
function pilot() {
  let p = inheritFromPlan(newProject(reference.template, { id: 'T01-pilot-m3' }), template, plan, library.register);
  p.sources = structuredClone(reference.sources);
  for (const s of template.slots.filter((s) => s.kind === 'image')) if (reference.slots[s.id]) p.slots[s.id] = structuredClone(reference.slots[s.id]);
  return p;
}

test('the library carries the register digest, the Foundry template and plan identity', () => {
  assert.equal(library.register.path, 'design/asset-register.json');
  assert.match(library.register.sha256, /^[0-9a-f]{64}$/);
  assert.ok(library.register.assignments.length >= 147);
  assert.equal(library.foundry.record.gates.preflight.status, 'pending');
  assert.equal(plan.assignment, 'T01-species-turnaround');
  assert.match(plan.sha256.markdown, /^[0-9a-f]{64}$/);
  assert.ok(plan.palette.some((c) => c.hex === '#C96872'));
});

test('a project created from a plan inherits identity, plan status, palette and proposed requirements', () => {
  const p = inheritFromPlan(newProject(reference.template, { id: 'x' }), template, plan, library.register);
  assert.deepEqual(p.asset.assetIds, ['T01']);
  assert.equal(p.asset.sheetAssignment, 'T01-species-turnaround');
  assert.equal(p.asset.title, 'Cloudblossom Tree');
  assert.equal(p.production.plan.status, 'plan-approved');
  assert.equal(p.slots['identity.header.title'].text, 'T01 — Cloudblossom Tree');
  const sw = template.slots.filter((s) => s.kind === 'swatch').map((s) => p.slots[s.id]);
  assert.ok(sw.every((a) => /^#[0-9A-F]{6}$/.test(a.hex) && a.valueSource.startsWith('plan T01 r01')));
  const kinds = p.production.requirements.map((r) => r.kind);
  for (const k of ['scale', 'negative-space', 'articulation', 'material', 'state']) assert.ok(kinds.includes(k), k);
  assert.ok(p.production.requirements.every((r) => r.basis === 'proposed'));
  assert.deepEqual(validateProject(p, template).filter((e) => !/unassigned/.test(e)), []);
  assert.equal(identityOf(p, library.register).record.approach, 'focus');
});

test('panels move from missing to draft to approved, and an edit after approval reopens review', () => {
  let p = inheritFromPlan(newProject(reference.template, { id: 'x' }), template, plan, library.register);
  assert.ok(panels(template, p).filter((x) => x.required).every((x) => x.status === 'missing'));
  p = pilot();
  const id = 'identity.seasons.summer';
  assert.equal(panels(template, p).find((x) => x.id === id).status, 'draft');
  p = setReview(p, id, 'approved', 'reads well');
  assert.equal(panels(template, p).find((x) => x.id === id).status, 'approved');
  p = updateSlot(p, id, { zoom: 1.1 });
  const after = panels(template, p).find((x) => x.id === id);
  assert.equal(after.status, 'draft');
  assert.equal(after.review.stale, true);
  assert.equal(p.production.reviewLog.length, 1);
});

test('readiness separates missing art, drafts, changes and construction statements, and never claims acceptance', () => {
  let p = pilot();
  let r = readinessReview(template, p, { register: library.register, currentPlan: plan });
  assert.equal(r.state, 'incomplete'); // the T01 plate has no 64 px silhouette read
  assert.ok(r.blockers.some((b) => b.code === 'art-missing' && b.slot === 'construction.scale.silhouette'));
  assert.ok(r.blockers.some((b) => b.code === 'draft'));
  assert.equal(r.disclaimer, DISCLAIMER);
  // a clearly marked synthetic fixture fills the gap, the founder approves every panel in the Studio
  p.sources['synthetic-silhouette'] = { name: 'synthetic test fixture', sha256: 'a'.repeat(64), width: 480, height: 360, data: 'data:,', status: 'synthetic test fixture, not art' };
  p.slots['construction.scale.silhouette'] = { source: 'synthetic-silhouette', crop: { x: 0, y: 0, w: 480, h: 360 }, rev: 1 };
  for (const x of panels(template, p)) if (x.status === 'draft') p = setReview(p, x.id, 'approved');
  r = readinessReview(template, p, { register: library.register, currentPlan: plan });
  assert.equal(r.state, 'ready-for-handoff', JSON.stringify(r.blockers));
  assert.ok(r.warnings.some((w) => w.code === 'unverified'));
  p = setReview(p, 'identity.seasons.winter', 'needs-changes', 'snow too heavy');
  r = readinessReview(template, p, { register: library.register });
  assert.equal(r.state, 'in-review');
  p = setRequirements(p, p.production.requirements.filter((x) => x.kind !== 'articulation'));
  r = readinessReview(template, p, { register: library.register });
  assert.ok(r.blockers.some((b) => b.code === 'construction' && /articulation/.test(b.text)));
  assert.deepEqual(requirementIssues({ kind: 'scale', text: 'H = 4 m', basis: 'verified' }), ['verified needs an evidence path in the repository']);
  assert.deepEqual(requirementIssues({ kind: 'articulation', text: 'Static woody skeleton, no rig.', basis: 'not-applicable' }), []);
});

test('the asset spec labels every value and the Foundry seed is the pending template record', () => {
  const p = pilot();
  const readiness = readinessReview(template, p, { register: library.register, currentPlan: plan });
  const spec = assetSpec(template, p, { register: library.register, currentPlan: plan, readiness, foundryTemplate: library.foundry });
  assert.equal(spec.identity.primaryAssetId, 'T01');
  assert.equal(spec.identity.sheetAssignment.registerStatus, 'art-approved', 'Cloudblossom has accepted art; Foundry gates remain pending');
  assert.equal(spec.identity.basis, 'register-pointer');
  assert.ok(Object.values(spec.written).every((w) => w.basis === 'proposed'));
  assert.ok(spec.panels.every((x) => ['artistic-reference', 'studio-review'].includes(x.basis)));
  assert.ok(spec.palette.every((c) => c.basis === 'proposed'));
  const [seed] = foundrySeeds(p, library.foundry, { register: library.register });
  assert.equal(seed.record.assetId, 'T01');
  assert.deepEqual(Object.keys(seed.record), Object.keys(library.foundry.record));
  assert.ok(seed.record.intent.requiredGaps.length && seed.record.intent.movingParts.length);
  assert.ok(Object.values(seed.record.gates).every((g) => g.status === 'pending'));
  const check = checkRecord(seed.record, 'preflight', () => false);
  assert.deepEqual(check.errors, ['preflight: missing, failed or pending']); // shape is valid; only the gate is open
});

test('panel and group briefs carry identity, plan gate, panel geometry and construction requirements', () => {
  const p = pilot();
  const one = panelBrief(template, p, ['identity.seasons.winter'], { plan, register: library.register });
  assert.match(one, /T01 — Cloudblossom Tree · WINTER/);
  assert.match(one, /states: /);
  assert.doesNotMatch(one, /NOT FOR GENERATION/);
  const group = panelBrief(template, p, template.slots.filter((s) => s.section === 'turnaround' && s.kind === 'image').map((s) => s.id), { plan });
  assert.match(group, /brief for 5 panels/);
  assert.match(group, /one scale, one ground line/);
  const unplanned = panelBrief(template, { ...p, production: { ...p.production, plan: { ...p.production.plan, status: 'draft' } } }, ['identity.seasons.winter'], { plan });
  assert.match(unplanned, /^NOT FOR GENERATION YET/);
});

test('ZIP packages open in unzip and Python with intact CRCs and UTF-8 names', async () => {
  assert.equal(crc32(new TextEncoder().encode('123456789')), 0xcbf43926);
  const dir = mkdtempSync(join(tmpdir(), 'wsh-zip-'));
  const blob = await makeZip([{ name: 'p/README.md', data: '# Package\n'.repeat(40) }, { name: 'p/panels/a.png', data: readFileSync(here('fixtures/test-fixture-panel.png')) },
    { name: 'p/spec/é.json', data: '{"ok":true}' }]);
  const file = join(dir, 't.zip');
  writeFileSync(file, Buffer.from(await blob.arrayBuffer()));
  execFileSync('unzip', ['-tq', file]);
  const out = execFileSync('python3', ['-c', 'import sys,zipfile;z=zipfile.ZipFile(sys.argv[1]);assert z.testzip() is None;print(",".join(z.namelist()))', file]).toString().trim();
  assert.equal(out, 'p/README.md,p/panels/a.png,p/spec/é.json');
  await assert.rejects(makeZip([{ name: 'a', data: '' }, { name: 'a', data: '' }]), /Duplicate/);
});
