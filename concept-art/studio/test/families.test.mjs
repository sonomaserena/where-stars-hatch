// M4b: every register sheet assignment and coverage category has a layout family, and the handoff follows the
// production destination (2D, scene, material and reference sheets get an implementation package, never a mesh record).
// Synthetic, in-memory projects only. Run: node --test concept-art/studio/test/
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CATALOG, CATEGORY_LAYOUTS, layoutForAssignment, resolveTemplate } from '../src/catalog.js';
import { newProject } from '../src/model.js';
import { readinessReview, assetSpec, foundrySeeds, implementationPlan, packageReadme, sheetDestination, panelBrief } from '../src/production.js';
import { buildLibrary } from '../tools/build-library.mjs';
import { buildProduction } from '../tools/build-production.mjs';

const studio = new URL('../', import.meta.url);
const load = async (p) => JSON.parse(readFileSync(new URL(p, studio)));
const register = JSON.parse(readFileSync(new URL('../../design/asset-register.json', studio)));
const coverage = JSON.parse(readFileSync(new URL('../engine/coverage.json', studio)));
const library = buildLibrary();
const production = await buildProduction(library);
const compile = async (key) => { const [id, rev] = key.split('@'); return (await resolveTemplate({ id, revision: Number(rev) }, load)).template; };
const sheetFor = async (assignmentId) => {
  const a = register.sheetAssignments.find((s) => s.id === assignmentId);
  const key = layoutForAssignment(a).key;
  const template = await compile(key);
  const project = newProject({ id: key.split('@')[0], revision: 1 }, { id: `synthetic-${assignmentId}`, asset: { code: a.code, title: 'Synthetic fixture', category: a.category } });
  project.production = { identity: { assignment: a.id, subjects: a.subjects } };
  return { a, key, template, project };
};

test('every coverage category and every register assignment resolves to an existing layout family', () => {
  for (const c of Object.keys(coverage).filter((k) => coverage[k]?.panels)) assert.ok(CATALOG[CATEGORY_LAYOUTS[c]], `category ${c}`);
  for (const a of register.sheetAssignments) {
    const l = layoutForAssignment(a);
    assert.ok(l && CATALOG[l.key]?.kind === 'layout', a.id);
    assert.equal(production.links[a.id].layout, l.key, `${a.id} recorded in the production index`);
  }
  assert.equal(production.validation.issues.filter((i) => i.code === 'template-coverage').length, 0);
});

test('group and system sheets move to the lineup and system families; purpose overrides win', () => {
  const by = (id) => layoutForAssignment(register.sheetAssignments.find((s) => s.id === id)).key;
  assert.equal(by('T01-species-turnaround'), 'environment-tree@1', 'accepted T01 route unchanged');
  assert.equal(by('T02-species-turnaround'), 'environment-tree@1', 'accepted T02 route unchanged');
  const group = register.sheetAssignments.find((s) => s.category === 'tree' && s.approach === 'group');
  assert.equal(layoutForAssignment(group).key, 'collection-lineup@1');
  // Experience Design (D-048): the six Where Wonder Sleeps sheets each open on a reusable 2D family.
  for (const [id, key] of [['BRD-001-wordmark', 'brand-identity@1'], ['BRD-001-emblem-icons', 'brand-identity@1'],
    ['BRD-002-bedroom-composition', 'illustration-master@1'], ['BRD-002-modular-layers', 'component-library@1'],
    ['BRD-003-responsive-menu', 'responsive-screens@1'], ['BRD-002-atmosphere-transition', 'motion-storyboard@1']]) assert.equal(by(id), key, id);
  assert.equal(by('UI-002-celestial-icons'), 'wordmark-identity@1', 'existing icon route unchanged');
  assert.equal(by('UI-001-guide-illustration'), 'layered-graphic@1');
  assert.equal(by('LGT-001-phase-comparison'), 'atmosphere-phases@1', 'multi-subject family keeps its system sheets');
  const system = register.sheetAssignments.find((s) => s.category === 'wildlife' && s.approach === 'system');
  assert.equal(layoutForAssignment(system).key, 'system-study@1');
});

test('a 2D interface sheet hands over an implementation package and no mesh record', async () => {
  const { template, project } = await sheetFor('UI-001-birth-entry');
  assert.equal(sheetDestination(template, project, library.register), '2d');
  assert.deepEqual(foundrySeeds(project, library.foundry, { register: library.register, template }), []);
  const impl = implementationPlan(template, project, { register: library.register });
  assert.equal(impl.format, 'wsh-studio-implementation');
  assert.match(impl.never, /No Asset Foundry mesh record/);
  assert.ok(impl.sections.some((s) => s.section === 'devices' && s.panels.length === 5), 'responsive variants listed');
  const r = readinessReview(template, project, { register: library.register });
  assert.ok(!r.blockers.some((b) => b.code === 'construction'), 'no negative-space or articulation statement demanded of 2D work');
  const spec = assetSpec(template, project, { register: library.register, readiness: r, foundryTemplate: library.foundry, files: { implementation: 'implementation.json' } });
  assert.equal(spec.foundry.basis, 'not-applicable');
  assert.equal(spec.identity.destination, '2d');
  const readme = packageReadme(spec, { files: [{ path: 'implementation.json', description: 'Implementation handoff' }] });
  assert.match(readme, /## Next steps: Two-dimensional implementation/);
  assert.doesNotMatch(readme, /Next steps for the 3D assignment/);
});

test('a layered graphic lists its transparent layers back to front', async () => {
  const { template, project } = await sheetFor('UI-001-guide-illustration');
  const impl = implementationPlan(template, project, { register: library.register });
  assert.deepEqual(impl.layerOrder.map((l) => l.order), [1, 2, 3, 4]);
  assert.match(impl.sections.find((s) => s.section === 'layers').panels[0].use, /transparent PNG/);
});

test('scene, material and reference destinations also skip the mesh record; 3D sheets keep it', async () => {
  for (const [id, dest] of [['LGT-001-phase-comparison', 'scene'], ['COL-008-overview', 'material'], ['CH-01-expressions', 'reference']]) {
    const { template, project } = await sheetFor(id);
    assert.equal(sheetDestination(template, project, library.register), dest, id);
    assert.deepEqual(foundrySeeds(project, library.foundry, { register: library.register, template }), [], id);
    assert.equal(implementationPlan(template, project, { register: library.register }).destination, dest, id);
  }
  const { template, project } = await sheetFor('ARC-001-blueprint');
  assert.equal(sheetDestination(template, project, library.register), '3d');
  assert.equal(implementationPlan(template, project, { register: library.register }), null);
  assert.equal(foundrySeeds(project, library.foundry, { register: library.register, template }).length, 1);
  const r = readinessReview(template, project, { register: library.register });
  assert.ok(r.blockers.some((b) => b.code === 'construction'), 'architecture still needs its negative-space and articulation statements');
});

test('architecture documentation keeps measurement basis visible and claims no CAD', async () => {
  const t = await compile('architecture-documentation@1');
  const basis = t.slots.find((s) => s.id === 'elevations.sidebar.basis-text');
  assert.match(basis.default, /conceptual, proposed or verified/);
  assert.match(basis.default, /None of this is CAD/);
  for (const id of ['elevations.elevations.front', 'elevations.plan.floor-plan', 'elevations.section.section', 'construction.exploded.exploded', 'construction.openings.door-swing'])
    assert.equal(t.slots.find((s) => s.id === id)?.role, 'diagram', id);
});

test('briefs follow the destination: a screen is not briefed like a mesh, and 3D wording is unchanged', async () => {
  const brief = async (id) => { const { template, project } = await sheetFor(id); return panelBrief(template, project, template.slots.filter((x) => x.kind === 'image').slice(0, 2).map((x) => x.id), { register: library.register }); };
  const ui = await brief('UI-001-birth-entry');
  assert.match(ui, /flat and layered/);
  assert.match(ui, /the Studio and the game set them/);
  assert.doesNotMatch(ui, /soft contact shadow|ground line/);
  assert.match(await brief('LGT-001-phase-comparison'), /One fixed camera/);
  assert.match(await brief('COL-008-overview'), /A flat repeat is evenly lit/);
  assert.match(await brief('CH-01-expressions'), /only the expression changes/);
  const arc = await brief('ARC-001-blueprint');
  assert.match(arc, /Retain approved proportions, textile grain, rounded silhouettes and quiet local light\. Parchment-neutral background, soft contact shadow/);
  assert.match(arc, /one ground line and one light/);
  assert.match(arc, /NOT FOR GENERATION YET/, 'no plan, so the gate stays');
});
