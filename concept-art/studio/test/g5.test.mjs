// G5 pure logic: artwork names (with recovery for older items), reference identity, deduplication and
// numbering, plan compatibility, and the server's refusal of a plan published for another assignment.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { displayName, sourceName, suggestName, niceLabel, uniqueName, distinguish, fileNameFor, extensionOf, placementsOf } from '../src/artwork-names.js';
import { planCompatibility, planChoices, planState, linkMismatch, linkPlan } from '../src/plan-link.js';
import { referenceCandidates, assemblePackage, replaceReferenceLines, defaultSelection } from '../src/generation.js';
import { planLink, inheritFromPlan } from '../src/production.js';
import { parseSubmission, planAssignment } from '../deploy/sunburst.js';
import { resolveTemplate } from '../src/catalog.js';

const STUDIO = new URL('../', import.meta.url);
const read = (rel, base = STUDIO) => readFileSync(new URL(rel, base), 'utf8');
const lib = JSON.parse(read('library/index.json'));
const production = JSON.parse(read('library/production.json'));
const context = JSON.parse(read('concept-art/engine/generation-context.json', new URL('../../', STUDIO)));
const planById = (id) => lib.plans.find((p) => p.id === id);
const SHA = (n) => n.toString(16).padStart(2, '0').repeat(32);
const rec = (over = {}) => ({ provider: 'chatgpt', providerLabel: 'ChatGPT (by hand)', generatedAt: '2026-12-10T22:53:00Z', sha256: SHA(1), width: 1312, height: 1199, asset: { code: 'BOT-023' }, title: 'BOT-023 2026-12-10', ...over });

test('names: panel suggestion in title case, recovery order for older items, distinct and safe filenames', () => {
  assert.equal(niceLabel('WITH A RESIDENT'), 'With a Resident');
  assert.equal(niceLabel('THREE-QUARTER'), 'Three-quarter');
  assert.equal(niceLabel('Recessed Gills'), 'Recessed Gills', 'mixed case is kept as written');
  assert.equal(suggestName('BOT-023', 'FRONT'), 'BOT-023 — Front');
  assert.equal(suggestName('BOT-023', 'WATERLINE OR SUBSTRATE'), 'BOT-023 — Waterline or Substrate');
  // 1. the founder's own name wins over everything
  assert.equal(displayName({ name: 'BOT-023 — Colony Spread', record: rec({ importedFile: 'colony.png' }) }, { panels: [{ label: 'Front' }] }), 'BOT-023 — Colony Spread');
  // 2. an older (M5) item with no name takes the panel it is placed in
  assert.equal(displayName({ record: rec() }, { panels: [{ label: 'Recessed Gills' }] }), 'BOT-023 — Recessed Gills');
  // 3. then the panel chosen at import, 4. the original filename, 5. a meaningful record title
  assert.equal(displayName({ record: rec({ intendedPanels: [{ label: 'Side' }] }) }), 'BOT-023 — Side');
  assert.equal(displayName({ record: rec({ importedFile: 'cream-button-colony.png' }) }), 'cream-button-colony');
  assert.equal(displayName({ record: rec({ importedFile: 'IMG_0785.png' }) }), 'BOT-023 · IMG_0785', 'an opaque camera name is kept, with the asset code');
  assert.equal(displayName({ record: rec({ title: 'Gill study, warm light' }) }), 'Gill study, warm light');
  // 6. never the bare provider label: a distinguishable fallback with time and identity
  const fb = displayName({ record: rec() });
  assert.match(fb, /^BOT-023 · ChatGPT 2026-12-10 22:53 · #0101/);
  assert.doesNotMatch(fb, /^ChatGPT \(by hand\) 2026-12-10$/);
  // Sheet sources placed by M5 were named "ChatGPT (by hand) 2026-12-10": recovered from the panel.
  assert.equal(sourceName({ name: 'ChatGPT (by hand) 2026-12-10', generation: rec(), sha256: SHA(1) }, { panels: [{ label: 'Front' }], code: 'BOT-023' }), 'BOT-023 — Front');
  assert.equal(sourceName({ displayName: 'Renamed' }), 'Renamed');
  assert.equal(uniqueName('BOT-023 — Front', ['BOT-023 — Front', 'BOT-023 — Front 2']), 'BOT-023 — Front 3');
  const items = distinguish([{ name: 'A', sha256: SHA(1) }, { name: 'A', sha256: SHA(2) }, { name: 'B', sha256: SHA(3) }]);
  assert.deepEqual(items.map((i) => i.name), ['A · #01010101', 'A · #02020202', 'B']);
  assert.equal(fileNameFor('BOT-023 — With a Resident', 'jpg'), 'BOT-023-With-a-Resident.jpg');
  assert.equal(fileNameFor('', 'png'), 'artwork.png');
  assert.equal(extensionOf('data:image/jpeg;base64,xx'), 'jpg');
  assert.equal(extensionOf('image/webp'), 'webp');
});

test('placements name every panel with page and section, skipping placeholders', () => {
  const sources = { a: { sha256: SHA(1) }, b: { sha256: SHA(1) }, c: { sha256: SHA(2) }, ph: { sha256: SHA(1), status: 'placeholder' } };
  const slots = { p1: { source: 'a', crop: {} }, p2: { source: 'b', crop: {} }, p3: { source: 'c' }, p4: { source: 'ph' } };
  const panelList = [{ id: 'p1', label: 'FRONT', page: 'one', section: 'turnaround', status: 'draft' }, { id: 'p2', label: 'COLONY', page: 'two', section: 'colony', status: 'approved' },
    { id: 'p3', label: 'X', page: 'one', status: 'draft' }, { id: 'p4', label: 'Y', page: 'one', status: 'placeholder' }];
  const p = placementsOf(SHA(1), { sources, slots, panelList, pageLabels: { one: 'Page 1', two: 'Page 2' } });
  assert.deepEqual(p.map((x) => [x.label, x.pageLabel, x.status]), [['Front', 'Page 1', 'draft'], ['Colony', 'Page 2', 'approved']]);
});

async function bot023() {
  const plan = planById('BOT-023-species-study-r01');
  const reg = lib.register;
  const a = reg.assignments.find((x) => x.id === plan.assignment);
  const key = 'botanical-study@1';
  const { template } = await resolveTemplate({ id: 'botanical-study', revision: 1 }, async (p) => JSON.parse(read(p)));
  let project = { format: 'wsh-studio-project', id: 'bot023-test', template: { id: template.id, revision: template.revision }, asset: {}, slots: {}, sources: {} };
  project = inheritFromPlan(project, template, plan, reg);
  return { plan, template, project, a, key };
}

test('reference candidates: one per picture, every source type, groups, scopes and order kept by identity', async () => {
  const { template, project, plan } = await bot023();
  const img = template.slots.filter((s) => s.kind === 'image' && !s.contentFrom);
  const reg = lib.artwork[0];
  const gens = [1, 2, 3].map((n) => ({ id: 'gen-' + SHA(n).slice(0, 16), projectId: project.id, thumb: 'data:image/jpeg;base64,AA==', record: rec({ sha256: SHA(n), importedFile: `pic-${n}.png` }) }));
  const other = { id: 'gen-' + SHA(9).slice(0, 16), projectId: 'elsewhere', thumb: 'data:image/jpeg;base64,AA==', record: rec({ sha256: SHA(9), asset: { code: 'T01' } }) };
  // pic 1 is placed on page 1 and page 2; an imported file (not in the collection) is on page 2; a registered file too.
  project.sources = { 'gen-1': { sha256: SHA(1), data: 'data:', generation: gens[0].record, name: 'ChatGPT (by hand) 2026-12-10' },
    'import-x': { sha256: SHA(5), data: 'data:', name: 'IMG_1234.png', status: 'imported in Studio, unreviewed; not approved artwork' },
    'art-r': { path: reg.path, sha256: reg.sha256, width: reg.width, height: reg.height } };
  const p2 = img.find((s) => s.page && s.page !== img[0].page);
  project.slots = { [img[0].id]: { source: 'gen-1', crop: { x: 0, y: 0, w: 1, h: 1 } }, [p2.id]: { source: 'gen-1', crop: { x: 0, y: 0, w: 1, h: 1 } },
    [img[2].id]: { source: 'import-x', crop: { x: 0, y: 0, w: 1, h: 1 } }, [img[3].id]: { source: 'art-r', crop: { x: 0, y: 0, w: 1, h: 1 } } };
  const pageLabels = Object.fromEntries(template.pages.map((p, i) => [p.id, `Page ${i + 1}`]));
  const cands = referenceCandidates({ project, template, register: lib.register, artwork: lib.artwork, plan, generated: [...gens, other], added: [lib.artwork[1].path], pageLabels });
  assert.equal(new Set(cands.map((c) => c.key)).size, cands.length, 'each picture once');
  const one = cands.filter((c) => c.sha256 === SHA(1));
  assert.equal(one.length, 1, 'the same bytes in the collection and on the sheet are one reference');
  assert.equal(one[0].generatedId, gens[0].id); assert.equal(one[0].sourceId, 'gen-1');
  assert.deepEqual(one[0].placements.map((p) => p.pageLabel), ['Page 1', 'Page 2'], 'its panels on both pages');
  assert.equal(one[0].group, 'sheet');
  assert.ok(one[0].thumb.startsWith('data:'), 'a stored thumbnail, not a blank');
  const imported = cands.find((c) => c.sha256 === SHA(5));
  assert.equal(imported.thumbKind, 'source', 'a sheet-only import gets its preview made from its bytes');
  assert.match(imported.name, /^BOT-023 — /, 'named from its panel, ahead of the camera filename');
  assert.equal(imported.file, 'IMG_1234.png', 'the original filename stays as secondary detail');
  const registered = cands.find((c) => c.path === reg.path);
  assert.equal(registered.thumbKind, 'studio'); assert.ok(registered.thumb.startsWith('library/thumbs/'));
  assert.equal(cands.find((c) => c.sha256 === SHA(2)).group, 'asset');
  assert.equal(cands.find((c) => c.sha256 === SHA(9)).scope, 'all', 'another asset\'s artwork only under All');
  assert.equal(cands.find((c) => c.path === lib.artwork[1].path).kind, 'library');
  assert.ok(!cands.some((c) => /^ChatGPT \(by hand\)/.test(c.name)), 'no bare provider names');
  // Numbering follows the chosen order, and an edit starts at image 2.
  const order = [cands.find((c) => c.sha256 === SHA(2)), one[0]];
  const pkg = assemblePackage({ template, project, register: lib.register, plan, context, references: order });
  assert.deepEqual(pkg.references.map((r) => [r.number, r.key]), [[1, 'sha:' + SHA(2)], [2, 'sha:' + SHA(1)]]);
  assert.match(pkg.prompt, new RegExp(`Image 1: ${order[0].name}\\.[\\s\\S]*Image 2: ${order[1].name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\.`));
  const edit = assemblePackage({ template, project, register: lib.register, plan, context, references: order, mode: 'edit', instruction: 'x' });
  assert.deepEqual(edit.references.map((r) => r.number), [2, 3]);
  assert.deepEqual(defaultSelection(cands), cands.filter((c) => c.selected).map((c) => c.key));
});

test('an edited prompt is kept; changed references block until reconciled; a missing reference blocks', async () => {
  const { template, project, plan } = await bot023();
  const refs = [{ key: 'sha:a', title: 'BOT-023 — Front', role: 'Imported' }, { key: 'sha:b', title: 'BOT-023 — Side', role: 'Imported' }];
  const base = assemblePackage({ template, project, register: lib.register, plan, context, references: refs });
  const edited = base.prompt.replace('TASK', 'TASK (mine)');
  const same = assemblePackage({ template, project, register: lib.register, plan, context, references: refs, promptOverride: edited, promptReferences: base.referenceLines });
  assert.equal(same.prompt, edited); assert.ok(!same.blockers.some((b) => b.id === 'prompt-references'));
  const swapped = assemblePackage({ template, project, register: lib.register, plan, context, references: [refs[1], refs[0]], promptOverride: edited, promptReferences: base.referenceLines });
  assert.equal(swapped.prompt, edited, 'never silently discarded');
  assert.ok(swapped.blockers.some((b) => b.id === 'prompt-references'));
  const fixed = replaceReferenceLines(edited, swapped.referenceLines.split('\n'));
  assert.match(fixed, /TASK \(mine\)/); assert.match(fixed, /Image 1: BOT-023 — Side/);
  const ok = assemblePackage({ template, project, register: lib.register, plan, context, references: [refs[1], refs[0]], promptOverride: fixed, promptReferences: swapped.referenceLines });
  assert.ok(!ok.blockers.some((b) => b.id === 'prompt-references'));
  const missing = assemblePackage({ template, project, register: lib.register, plan, context, references: refs, missingReferences: [{ key: 'sha:c', name: 'BOT-023 — Gills' }] });
  assert.match(missing.blockers.find((b) => b.id === 'reference-missing').text, /BOT-023 — Gills.*no longer available/);
});

test('plans: compatible by assignment; collection and group plans; refusals keep the sheet; mismatches reported', async () => {
  const { project, plan } = await bot023();
  const reg = lib.register;
  assert.equal(planCompatibility(plan, { project, register: reg }).basis, 'assignment');
  for (const other of ['T01-species-turnaround-r01', 'T02-species-turnaround-r01', 'BRD-001-wordmark-r01']) assert.equal(planCompatibility(planById(other), { project, register: reg }).ok, false, other);
  const { compatible, other } = planChoices(lib.plans, { project, register: reg });
  assert.deepEqual(compatible.map((r) => r.plan.id), ['BOT-023-species-study-r01']);
  assert.ok(other.length >= 8);
  // A refused link leaves the sheet exactly as it was.
  const refused = linkPlan(project, planById('T01-species-turnaround-r01'), planLink(planById('T01-species-turnaround-r01')), reg);
  assert.match(refused.error, /T01-species-turnaround.*this sheet is BOT-023-species-study/);
  assert.equal(refused.project, undefined);
  // The M5 bug: an old link kept the earlier assignment while linking another plan. Now reported and blocking.
  const bad = structuredClone(project); bad.production.plan = planLink(planById('T01-species-turnaround-r01'));
  assert.match(linkMismatch(bad, reg).text, /does not belong to this sheet/);
  assert.ok(assemblePackage({ template: (await bot023()).template, project: bad, register: reg, plan: planById('T01-species-turnaround-r01'), context }).blockers.some((b) => b.id === 'plan-mismatch'));
  assert.equal(linkMismatch(project, reg), null);
  // A collection sheet takes its own collection plan; a sheet without an assignment adopts the plan's.
  const col = reg.assignments.find((a) => a.id === 'COL-036-overview');
  const colPlan = { id: 'COL-036-overview-r01', code: 'COL-036', revision: 1, assignment: col.id, status: 'approved', markdown: 'x.md' };
  const colSheet = { id: 'c', asset: { code: 'COL-036' }, production: { identity: { assignment: col.id, subjects: col.subjects } } };
  assert.equal(planCompatibility(colPlan, { project: colSheet, register: reg }).ok, true);
  assert.equal(planCompatibility(plan, { project: colSheet, register: reg }).ok, false, 'a member\'s own plan is not the collection\'s');
  const loose = { id: 'l', asset: { code: 'BOT-023' }, production: {} };
  assert.equal(planCompatibility(colPlan, { project: loose, register: reg }).basis, 'collection', 'a plan whose assignment covers this asset');
  const linked = linkPlan(loose, plan, planLink(plan), reg);
  assert.equal(linked.project.production.identity.assignment, 'BOT-023-species-study');
  const blank = { id: 'b', asset: {}, production: {} };
  assert.equal(planCompatibility(planById('T01-species-turnaround-r01'), { project: blank, register: reg }).basis, 'unassigned');
  // States.
  assert.equal(planState(plan).state, 'approved');
  assert.equal(planState({ ...plan, status: 'proposed' }).state, 'proposed');
  assert.equal(planState({ ...plan, status: 'superseded' }).state, 'superseded');
  assert.match(planState(plan, [plan, { ...plan, id: 'BOT-023-species-study-r02', revision: 2 }]).label, /superseded by r02/);
});

test('the server refuses a plan published for another assignment, using the published links', () => {
  assert.equal(planAssignment(production.links, 'BOT-023-species-study-r01'), 'BOT-023-species-study');
  const ok = { key: 'abcdefgh-1', mode: 'generate', prompt: 'x', quality: 'high', complexity: 'high', size: '2048x1152', confirmedUsd: 0.5 };
  const good = parseSubmission({ ...ok, meta: { planApproved: true, plan: 'BOT-023-species-study-r01', assignment: 'BOT-023-species-study' } }, [], [], production.links);
  assert.equal(good.error, undefined);
  const bad = parseSubmission({ ...ok, meta: { planApproved: true, plan: 'T01-species-turnaround-r01', assignment: 'BOT-023-species-study' } }, [], [], production.links);
  assert.equal(bad.status, 409); assert.match(bad.error, /belongs to T01-species-turnaround/);
  assert.equal(parseSubmission({ ...ok, meta: { planApproved: true, plan: 'T01-species-turnaround-r01', assignment: 'BOT-023-species-study' } }, [], []).error, undefined, 'without links the earlier behaviour holds');
});
