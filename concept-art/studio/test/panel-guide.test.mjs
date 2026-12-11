// Panel guides (D-044): parse, check, apply, plan the generations, compile prompts and report the status.
// Run: node --test concept-art/studio/test/panel-guide.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolveTemplate } from '../src/catalog.js';
import { newProject, validateProject, updateSlot } from '../src/model.js';
import { panels, readinessReview } from '../src/production.js';
import { parsePanelGuide, checkGuideShape, validatePanelGuide, applyPanelGuide, attachPanelGuide, guideRequest, guideLayout, generationPlan, itemPrompt,
  panelPrompt, promptManifest, guideStatus, plateCanvas, soloCanvas } from '../src/panel-guide.js';
import { buildLibrary } from '../tools/build-library.mjs';
import { assemblePackage } from '../src/generation.js';

const here = (p) => new URL(p, import.meta.url);
const load = async (p) => JSON.parse(readFileSync(here('../' + p)));
const library = buildLibrary();
const plan = library.plans.find((p) => p.id === 'COL-008-overview-r01');
const guideText = readFileSync(here('../../engine/plans/COL-008-overview-r01.guide.json'), 'utf8');
const context = JSON.parse(readFileSync(here('../../engine/generation-context.json')));
const ref = { id: 'surface-study', revision: 1 };

async function prepared(g = parsePanelGuide(guideText).guide) {
  const { template, layout } = await resolveTemplate(ref, load, guideLayout(g));
  const project = applyPanelGuide(newProject({ ...ref, options: guideLayout(g) }, { id: 'COL-008-guide-test' }), template, g, { plan, register: library.register, at: '2026-12-11T00:00:00Z' });
  return { g, template, layout, project };
}

test('the library indexes the COL-008 guide beside its plan and does not mistake it for a plan', () => {
  assert.equal(library.plans.filter((p) => p.id.endsWith('.guide')).length, 0);
  assert.equal(plan.guide.path, 'concept-art/engine/plans/COL-008-overview-r01.guide.json');
  assert.deepEqual(plan.guide.errors, []);
  assert.match(plan.guide.sha256, /^[0-9a-f]{64}$/);
});

test('a guide pasted from a chat survives code fences and chatter; shape errors are specific', () => {
  const { guide: g, errors } = parsePanelGuide('Here is the guide:\n```json\n' + guideText + '\n```\nHope that helps!');
  assert.deepEqual(errors, []);
  assert.equal(g.plan, 'COL-008-overview-r01');
  assert.match(parsePanelGuide('no json here').errors[0], /No guide found/);
  const bad = { ...g, panels: { ...g.panels, 'surface.repeat.flat': { ...g.panels['surface.repeat.flat'], mode: 'paint', colour: 'red' } } };
  const errs = checkGuideShape(bad).join('\n');
  assert.match(errs, /mode/);
  assert.match(errs, /colour/);
});

test('the COL-008 guide checks clean against the compiled sheet and its approved plan', async () => {
  const { g, template, layout } = await prepared();
  const r = validatePanelGuide(g, { template, layout, plan, family: 'surface-study@1', artwork: library.artwork });
  assert.deepEqual(r.errors, []);
});

test('the checker catches broken references, plates, cycles and missing required guidance', async () => {
  const { g, template, layout } = await prepared();
  const b = structuredClone(g);
  b.panels['surface.repeat.flat'].match = ['surface.repeat.curved'];
  b.panels['surface.light.raking'].group = 'nowhere';
  b.panels['surface.repeat.edge'].references = ['ghost'];
  delete b.panels['transitions.phone.phone'];
  b.text['surface.no-such-field'] = 'x';
  const errs = validatePanelGuide(b, { template, layout, plan, family: 'surface-study@1' }).errors.join('\n');
  assert.match(errs, /circle/);
  assert.match(errs, /group nowhere/);
  assert.match(errs, /reference ghost/);
  assert.match(errs, /surface\.no-such-field/);
  assert.match(validatePanelGuide(b, { template, layout, plan: { ...plan, id: 'X-other-r01' } }).errors.join('\n'), /not X-other-r01/);
});

test('applying the guide sets captions, texts and the plan requirement, and places no artwork', async () => {
  const { template, project } = await prepared();
  assert.deepEqual(validateProject(project, template), []);
  assert.equal(project.slots['surface.states.state-3.label'].text, 'NIGHT');
  assert.match(project.slots['transitions.production-notes.text'].text, /no emissive cloth/);
  assert.equal(project.production.guide.applied.source, 'repository');
  const ps = panels(template, project);
  assert.ok(ps.every((p) => !project.slots[p.id]?.source));
  assert.equal(ps.find((p) => p.id === 'surface.states.state-4').required, true); // optional in the template, required by the plan
  assert.equal(ps.find((p) => p.id === 'surface.scale.ruler').status, 'drawn');
  assert.equal(readinessReview(template, project).counts.drawn, 2);
});

test('COL-008 needs about fifteen ChatGPT pictures, plates lose no sharpness, matches come first', async () => {
  const { template, project } = await prepared();
  const { items, skipped, warnings } = generationPlan(template, project, { provider: 'chatgpt' });
  assert.deepEqual(warnings, []);
  assert.equal(items.length, 15);
  assert.deepEqual(skipped.map((s) => s.id).sort(), ['surface.maps.emissive', 'surface.scale.ruler']);
  assert.deepEqual(items[0].ids, ['surface.repeat.flat']);
  const plates = items.filter((it) => it.kind === 'plate');
  assert.equal(plates.length, 5);
  for (const it of plates) assert.ok(it.minScale >= 3 - 1e-9, `${it.group} keeps full export sharpness`);
  // the tall transitions are the honest shortfall on ChatGPT's canvases (about 96%)
  const t = items.find((it) => it.ids[0] === 'transitions.transitions.transition-1');
  assert.equal(t.short, true);
  assert.ok(t.minScale > 2.8 && t.minScale < 3);
  const states = items.findIndex((it) => it.group === 'states-b');
  assert.ok(items[states].after.includes(items.findIndex((it) => it.group === 'states-a') + 1));
});

test('a plate that would lose sharpness falls back to single pictures', () => {
  const big = { w: 900, h: 900 };
  assert.equal(plateCanvas([big, big], 'chatgpt').usable, false);
  assert.equal(soloCanvas({ w: 300, h: 300 }, 'chatgpt').scale >= 3, true);
});

test('prompts are plain, ordered and honest about approval', async () => {
  const { template, project } = await prepared();
  const { prompt, item } = panelPrompt(template, project, 'surface.light.neutral', { plan, register: library.register, context });
  assert.equal(item.kind, 'plate');
  assert.doesNotMatch(prompt, /NOT FOR GENERATION/);
  assert.match(prompt, /1\. RAKING LIGHT/);
  assert.match(prompt, /2\. NEUTRAL LIGHT/);
  assert.match(prompt, /FLAT REPEAT picture/);
  assert.match(prompt, /Picture: 1536 × 1024/);
  const flat = panelPrompt(template, project, 'surface.repeat.flat', { plan, register: library.register, context }).prompt;
  assert.match(flat, /CF-06A-the-material-language\.png/);
  assert.equal(panelPrompt(template, project, 'surface.scale.ruler').skipped.why, 'drawn by the Studio');
  const unapproved = structuredClone(project);
  unapproved.production.plan.status = 'draft';
  const first = generationPlan(template, unapproved).items[0];
  assert.match(itemPrompt(template, unapproved, first, { context }), /^NOT FOR GENERATION YET/);
  const manifest = promptManifest(template, project, { plan, register: library.register, context });
  assert.match(manifest, /^COL-008/);
  assert.match(manifest, /15 pictures for ChatGPT/);
  assert.match(manifest, /Not generated[\s\S]*RULER: drawn by the Studio/);
});

test('status moves from generation ready through artwork in progress to review ready', async () => {
  const { template, project } = await prepared();
  assert.equal(guideStatus(template, newProject({ ...ref }, { id: 'bare' })).state, 'needs-guidance');
  assert.equal(guideStatus(template, project, { plan }).state, 'generation-ready');
  let p = updateSlot(project, 'surface.repeat.flat', { source: 'art-1', crop: { x: 0, y: 0, w: 1, h: 1 } });
  p.sources = { 'art-1': { path: 'x.png', sha256: '0'.repeat(64), width: 1024, height: 1024 } };
  assert.equal(guideStatus(template, p, { plan }).state, 'artwork-in-progress');
  for (const x of panels(template, p).filter((x) => x.status === 'missing')) p = updateSlot(p, x.id, { source: 'art-1', crop: { x: 0, y: 0, w: 1, h: 1 } });
  assert.equal(guideStatus(template, p, { plan }).state, 'artwork-in-progress');
  assert.equal(guideStatus(template, p, { plan, sheetChecks: { overflow: [] } }).state, 'review-ready');
});

test('attaching a guide to an existing sheet keeps its artwork and refuses a different layout', async () => {
  const { g, template, project } = await prepared();
  let p = updateSlot(project, 'surface.repeat.flat', { source: 'art-1', crop: { x: 0, y: 0, w: 1, h: 1 } });
  p = updateSlot(p, 'surface.footer.status', { text: 'edited', locked: true });
  const bare = { ...p, production: { ...p.production, guide: undefined } };
  const back = attachPanelGuide(bare, template, g, { at: '2026-12-11T00:00:00Z' });
  assert.equal(back.slots['surface.repeat.flat'].source, 'art-1');
  assert.equal(back.slots['surface.footer.status'].text, 'edited'); // locked text is left alone
  assert.equal(back.production.guide.applied.source, 'pasted');
  assert.throws(() => attachPanelGuide(bare, template, { ...g, layout: { counts: { states: 3 } } }), /states to 3/);
});

test('the guide request gives a chat the panels, the rules and the plan', async () => {
  const { template, layout } = await resolveTemplate(ref, load);
  const text = guideRequest(template, layout, plan, { family: 'surface-study@1', planText: '# COL-008 plan text' });
  assert.match(text, /^Please write a Where Stars Hatch panel guide for plan COL-008-overview-r01/);
  assert.match(text, /- surface\.repeat\.flat · /);
  assert.match(text, /"format": "wsh-studio-panel-guide"/);
  assert.match(text, /# COL-008 plan text$/);
});

test('the guide request is complete: the whole approved plan, every panel and field, the schema and the rules', async () => {
  const { template, layout } = await resolveTemplate(ref, load);
  const planText = readFileSync(here('../../engine/plans/COL-008-overview-r01.md'), 'utf8');
  const text = guideRequest(template, layout, plan, { family: 'surface-study@1', planText });
  assert.ok(text.endsWith(planText.trim()), 'the plan text arrives whole, at the end');
  for (const s of template.slots.filter((x) => x.kind === 'image' && !x.contentFrom)) assert.ok(text.includes(`- ${s.id} · `), s.id);
  for (const s of template.slots.filter((x) => x.kind === 'text' && !x.contentFrom && !/\.(sub)?label$/.test(x.id))) assert.ok(text.includes(s.id), s.id);
  for (const k of ['"plan": "COL-008-overview-r01"', '"family": "surface-study@1"', '"consistency"', '"references"', '"groups"', '"panels"', '"open"', '"match"', '"order"'])
    assert.ok(text.includes(k), k);
  for (const rule of ['Reply with one JSON block', 'Do not invent subjects', 'mode is generate', 'Never match in a circle', 'Count controls: states'])
    assert.ok(text.includes(rule), rule);
  // and a guide written to it parses back, as a chat would send it
  const { guide, errors } = parsePanelGuide('Here you go:\n```json\n' + guideText + '\n```');
  assert.deepEqual(errors, []);
  assert.equal(guide.plan, 'COL-008-overview-r01');
});

test('the T01 guide checks clean and needs eighteen ChatGPT pictures for thirty-three panels', async () => {
  const t01 = library.plans.find((p) => p.id === 'T01-species-turnaround-r01');
  const g = t01.guide.guide;
  const tref = { id: 'environment-tree', revision: 1 };
  const { template, layout } = await resolveTemplate(tref, load, guideLayout(g));
  assert.deepEqual(validatePanelGuide(g, { template, layout, plan: t01, family: 'environment-tree@1', artwork: library.artwork }).errors, []);
  const p = applyPanelGuide(newProject({ ...tref, options: guideLayout(g) }, { id: 't01' }), template, g, { plan: t01, register: library.register });
  assert.deepEqual(validateProject(p, template), []);
  const { items, warnings } = generationPlan(template, p);
  assert.deepEqual(warnings, []);
  assert.equal(items.length, 18);
  assert.ok(items.every((it) => !it.short));
});

test('Sunburst starts from the panel guide for one guided panel, and from the plan otherwise', async () => {
  const { template, project } = await prepared();
  const refs = [{ key: 'k1', path: 'concept-art/x.png', title: 'Flat repeat draft', role: 'Imported on this sheet', kind: 'sheet' }];
  const base = { template, project, register: library.register, plan, planMarkdown: '## Image-generation brief\nWhole-plan brief.', context, references: refs };
  const one = assemblePackage({ ...base, target: { kind: 'panels', ids: ['surface.light.neutral'] } });
  assert.deepEqual(one.guided, { panel: 'NEUTRAL LIGHT' });
  assert.deepEqual(one.sections.map((x) => x.id), ['guide', 'references', 'preserve']);
  assert.match(one.prompt, /^PANEL GUIDE — NEUTRAL LIGHT\nWhere Stars Hatch · COL-008/);
  assert.match(one.prompt, /Make: /);
  assert.match(one.prompt, /Match: keep exactly .* as the FLAT REPEAT and RAKING LIGHT pictures; where they are among the reference images, follow them closely/);
  assert.doesNotMatch(one.prompt, /earlier in this conversation|Reference images to attach|Picture: 1536|Whole-plan brief/);
  assert.match(one.prompt, /Picture: the shape of a .* panel\. Fill the picture/);
  assert.match(one.prompt, /REFERENCE IMAGES\nImage 1: Flat repeat draft\. Imported on this sheet\.\n\nPRESERVATION REQUIREMENTS\nMatch the approved identity reference exactly/);
  assert.equal((one.prompt.match(/No text, labels, numbers or captions/g) ?? []).length, 1, 'the no-text rule is stated once');
  assert.doesNotMatch(one.prompt, /requested labels|mulberry serif|No dramatic lighting/);
  // the whole sheet, a drawn panel and an edit keep the plan-built prompt
  for (const opts of [{ target: { kind: 'sheet' } }, { target: { kind: 'panels', ids: ['surface.scale.ruler'] } }, { target: { kind: 'panels', ids: ['surface.light.neutral'] }, mode: 'edit', instruction: 'warm it' }]) {
    const pkg = assemblePackage({ ...base, ...opts });
    assert.equal(pkg.guided, null);
    assert.doesNotMatch(pkg.prompt, /PANEL GUIDE/);
  }
  assert.match(assemblePackage({ ...base, target: { kind: 'sheet' } }).prompt, /Whole-plan brief/);
  // the ChatGPT prompt for the same panel is unchanged
  assert.match(panelPrompt(template, project, 'surface.light.neutral', { plan, register: library.register, context }).prompt, /earlier in this conversation/);
});
