// Generation packages (M5): selective context assembly, reference handling, gates, and the record kept
// with generated or imported artwork. Pure functions against the repository's real plans and register.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { assemblePackage, referenceCandidates, extractBrief, artworkRecord, promptMarkdown, PROMPT_LIMIT, GENERATION_FORMAT, ARTWORK_FORMAT } from '../src/generation.js';
import { resolveTemplate } from '../src/catalog.js';

const STUDIO = new URL('../', import.meta.url);
const REPO = new URL('../../', STUDIO);
const read = (rel, base = STUDIO) => readFileSync(new URL(rel, base), 'utf8');
const lib = JSON.parse(read('library/index.json'));
const context = JSON.parse(read('concept-art/engine/generation-context.json', REPO));
const load = async (path) => { const project = JSON.parse(read(path)); const { template } = await resolveTemplate(project.template, async (p) => JSON.parse(read(p))); return { project, template }; };
const planOf = (project) => lib.plans.find((p) => p.id === project.production?.plan?.id) ?? null;
const md = (plan) => (plan ? read(plan.markdown, REPO) : '');

test('the plan\'s own image-generation brief is extracted, up to the next section', () => {
  const t02 = extractBrief(read('concept-art/engine/plans/T02-species-turnaround-r01.md', REPO));
  assert.match(t02, /Reference roles/);
  assert.match(t02, /Row 4 — small panels/);
  assert.doesNotMatch(t02, /## Handoff|Generation and review record/);
  assert.match(extractBrief(read('concept-art/engine/plans/T01-species-turnaround-r01.md', REPO)), /Create a fresh, refined professional/);
  assert.equal(extractBrief('# Plan\n\nNo brief here.'), null);
});

test('references: the approved plan\'s images first and chosen; register pointers and related art offered after', async () => {
  const { project } = await load('projects/T01-production-pilot.json');
  const refs = referenceCandidates({ project, register: lib.register, artwork: lib.artwork, plan: planOf(project) });
  assert.equal(refs[0].kind, 'plan');
  assert.equal(refs[0].path, 'concept-art/scenes/CF-01-orchard-approach.png');
  assert.ok(refs.filter((r) => r.selected).every((r) => r.kind === 'plan'));
  // The T01 plan excludes the old individual T01 sheet, which the register still points to: offered, not chosen.
  assert.equal(refs.find((r) => r.path === 'concept-art/environment/T01-cloudblossom-tree.png').selected, false);
  // With no plan, the register's pointers are chosen.
  const bare = structuredClone(project); delete bare.production.plan;
  assert.equal(referenceCandidates({ project: bare, register: lib.register, artwork: lib.artwork }).find((r) => r.selected).kind, 'register');
  assert.ok(refs.filter((r) => r.selected).length <= 4);
  assert.ok(refs.some((r) => !r.selected), 'further related art is offered but not chosen');
  assert.equal(new Set(refs.map((r) => r.key)).size, refs.length, 'no duplicates');
  for (const r of refs.filter((x) => x.path)) assert.ok(lib.artwork.some((a) => a.path === r.path && a.sha256 === r.sha256), `${r.path} is registered artwork`);
});

test('the package assembles the approved plan, canonical context, palette and production notes selectively', async () => {
  const { project, template } = await load('projects/T01-production-pilot.json');
  const plan = planOf(project);
  const refs = referenceCandidates({ project, register: lib.register, artwork: lib.artwork, plan }).filter((r) => r.selected);
  const pkg = assemblePackage({ template, project, register: lib.register, plan, planMarkdown: md(plan), context, references: refs, repository: 'abc1234', now: '2026-12-10T12:00:00Z' });
  assert.equal(pkg.format, GENERATION_FORMAT);
  assert.deepEqual(pkg.blockers, []);
  assert.equal(pkg.plan.approved, true);
  const ids = pkg.sections.map((s) => s.id);
  for (const id of ['task', 'references', 'plan', 'layout', 'folkcraft', 'standard', 'materials', 'negative', 'production', 'preserve', 'avoid', 'decisions', 'repeat']) assert.ok(ids.includes(id), id);
  assert.match(pkg.prompt, /Image 1: CF-01 — Orchard Approach\. Named in the approved plan/);
  assert.match(pkg.prompt, /Create a fresh, refined professional/, 'the plan brief is carried verbatim');
  assert.match(pkg.prompt, /Blender, sometimes started from a Meshy draft, and shipped to PlayCanvas/);
  assert.match(pkg.prompt, /Swatches \(name and value\): .*#[0-9A-F]{6}/);
  assert.match(pkg.prompt, /D-019 negative space/);
  assert.doesNotMatch(pkg.prompt, /SHA-256|byte-identical/, 'custody notes stay out of the prompt');
  assert.ok(pkg.prompt.length < PROMPT_LIMIT);
  assert.equal(pkg.target.aspect, 1.5);
  assert.equal(pkg.references.length, refs.length);
  assert.deepEqual(pkg.references.map((r) => r.number), refs.map((_, i) => i + 1));
  // Turning a part off removes it; an edited prompt is flagged.
  const fewer = assemblePackage({ template, project, register: lib.register, plan, planMarkdown: md(plan), context, references: refs, disabled: ['decisions'] });
  assert.doesNotMatch(fewer.prompt, /RELEVANT DECISIONS/);
  const edited = assemblePackage({ template, project, register: lib.register, plan, planMarkdown: md(plan), context, references: refs, promptOverride: 'short prompt' });
  assert.equal(edited.prompt, 'short prompt');
  assert.equal(edited.promptEdited, true);
  const long = assemblePackage({ template, project, register: lib.register, plan, planMarkdown: md(plan), context, references: refs, promptOverride: 'x'.repeat(PROMPT_LIMIT + 1) });
  assert.ok(long.blockers.some((b) => b.id === 'length'));
});

test('panel targets describe only those panels and take their shape', async () => {
  const { project, template } = await load('projects/T01-production-pilot.json');
  const plan = planOf(project);
  const slot = template.slots.find((s) => s.kind === 'image' && !s.contentFrom && s.box.w / s.box.h < 0.95);
  const pkg = assemblePackage({ template, project, register: lib.register, plan, planMarkdown: md(plan), context, target: { kind: 'panels', ids: [slot.id] } });
  const layout = pkg.sections.find((s) => s.id === 'layout');
  assert.equal(layout.title, 'The panel to make');
  assert.match(layout.text, /^Make one picture for this panel\./);
  // a selected panel asks for that panel, never the whole sheet (founder report, December 11, 2026)
  assert.match(pkg.prompt, /^TASK\nCreate the artwork for one panel of .* not the whole sheet/);
  assert.ok(!pkg.sections.some((s) => s.id === 'standard'), 'no sheet standard for a panel');
  assert.match(pkg.sections.find((s) => s.id === 'plan').text, /^The plan's brief for the whole sheet, for identity, palette and limits only/);
  assert.match(pkg.sections.find((s) => s.id === 'repeat').text, /Make only this panel/);
  assert.doesNotMatch(pkg.prompt, /Every panel labelled/);
  const sheet = assemblePackage({ template, project, register: lib.register, plan, planMarkdown: md(plan), context });
  assert.ok(sheet.sections.some((s) => s.id === 'standard'));
  assert.match(sheet.prompt, /Every panel labelled outside the artwork/);
  assert.ok(Math.abs(pkg.target.aspect - slot.box.w / slot.box.h) < 1e-9);
});

test('gates: no plan, an unapproved plan and the title-screen hold block generation', async () => {
  const { project, template } = await load('projects/T01-production-pilot.json');
  const noPlan = structuredClone(project); delete noPlan.production.plan;
  assert.ok(assemblePackage({ template, project: noPlan, register: lib.register, context }).blockers.some((b) => b.id === 'plan'));
  const draft = structuredClone(project); draft.production.plan.status = 'awaiting-approval';
  assert.match(assemblePackage({ template, project: draft, register: lib.register, context }).blockers.find((b) => b.id === 'plan').text, /waits for founder approval/);
  const held = structuredClone(project); held.production.identity = { assignment: 'BRD-001-wordmark', subjects: ['BRD-001'] }; held.asset.code = 'BRD-001';
  assert.equal(assemblePackage({ template, project: held, register: lib.register, context }).blockers.find((b) => b.id === 'hold'), undefined, 'the released Where Wonder Sleeps hold no longer blocks');
  const holds = [{ id: 'h', title: 'A synthetic hold', codes: ['BRD-001'], source: { path: 'design/title-screen.md' } }];
  assert.match(assemblePackage({ template, project: held, register: lib.register, context, holds }).blockers.find((b) => b.id === 'hold').text, /synthetic hold.*founder hold/);
  assert.equal(assemblePackage({ template, project, register: lib.register, context, holds }).blockers.find((b) => b.id === 'hold'), undefined);
});

test('edit packages carry the instruction and keep everything else fixed', async () => {
  const { project, template } = await load('projects/T01-production-pilot.json');
  const plan = planOf(project);
  const ref = referenceCandidates({ project, register: lib.register, artwork: lib.artwork, plan })[0];
  const none = assemblePackage({ template, project, register: lib.register, plan, context, mode: 'edit', references: [ref] });
  assert.ok(none.blockers.some((b) => b.id === 'instruction'));
  const pkg = assemblePackage({ template, project, register: lib.register, plan, context, mode: 'edit', instruction: 'Add frost to the winter panel only.', references: [ref] });
  assert.deepEqual(pkg.blockers, []);
  assert.match(pkg.prompt, /^EDIT INSTRUCTION\nEdit Image 1\. Change only this: Add frost/);
  assert.match(pkg.prompt, /Image 2: CF-01 — Orchard Approach/);
  assert.equal(pkg.references[0].number, 2);
  assert.doesNotMatch(pkg.prompt, /SHEET LAYOUT/, 'an edit sends a short prompt');
});

test('the artwork record keeps identity, plan, provider, settings, prompt, references, revision and cost, unreviewed', async () => {
  const { project, template } = await load('projects/T01-production-pilot.json');
  const plan = planOf(project);
  const refs = referenceCandidates({ project, register: lib.register, artwork: lib.artwork, plan }).filter((r) => r.selected);
  const pkg = assemblePackage({ template, project, register: lib.register, plan, planMarkdown: md(plan), context, references: refs, repository: 'abc1234' });
  const rec = artworkRecord(pkg, { provider: 'sunburst', model: 'gpt-image-2.6-sunburst', settings: { quality: 'high', complexity: 'high', size: '2048x1360' },
    cost: { estimateUsd: 0.5, actualUsd: 0.31 }, sha256: 'f'.repeat(64), width: 2048, height: 1360, requestId: 'req_1', ledgerKey: 'k-1', now: '2026-12-10T12:00:00Z' });
  assert.equal(rec.format, ARTWORK_FORMAT);
  assert.equal(rec.asset.code, 'T01');
  assert.equal(rec.plan.id, plan.id);
  assert.equal(rec.plan.revision, 1);
  assert.equal(rec.repository, 'abc1234');
  assert.equal(rec.prompt, pkg.prompt);
  assert.equal(rec.references[0].path, refs[0].path);
  assert.deepEqual([rec.cost.estimateUsd, rec.cost.actualUsd], [0.5, 0.31]);
  assert.equal(rec.review.status, 'unreviewed');
  assert.equal(rec.generatedAt, '2026-12-10T12:00:00Z');
  const ext = artworkRecord(pkg, { provider: 'chatgpt', sha256: 'e'.repeat(64), width: 1536, height: 1024 });
  assert.equal(ext.providerLabel, 'ChatGPT (by hand)');
  assert.equal(ext.cost.basis, 'not tracked');
  const text = promptMarkdown(pkg);
  assert.match(text, /## References\n\n1\. CF-01 — Orchard Approach/);
  assert.ok(text.includes(pkg.prompt));
});

test('the generation context file cites its sources and covers every destination', () => {
  assert.equal(context.format, 'wsh-generation-context');
  for (const s of Object.values(context.sections)) assert.ok(s.title && s.text && s.sources.length);
  for (const d of ['3d', '2d', 'scene', 'material', 'reference']) assert.ok(context.destinations[d]?.text, d);
  for (const s of Object.values(context.sections)) for (const src of s.sources) readFileSync(new URL(src.split('#')[0], REPO));
});
