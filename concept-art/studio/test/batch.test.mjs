// M4c batch logic and library facts: plate splitting, ordered fills that never overwrite, palettes, presets,
// every outstanding brief, duplicate checks and artwork status from records. Synthetic projects only.
// Run: node --test concept-art/studio/test/
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolveTemplate, CATALOG } from '../src/catalog.js';
import { layoutControls } from '../src/layout.js';
import { newProject, updateSlot } from '../src/model.js';
import { gridRects, sectionImageSlots, planFill, applyFill, paletteOf, applyPalette, presetOf, presetFits, allBriefs,
  duplicateCrops, registeredMatch, artworkStatus, batchName } from '../src/batch.js';
import { buildLibrary } from '../tools/build-library.mjs';
import { buildProduction } from '../tools/build-production.mjs';

const studio = new URL('../', import.meta.url);
const load = async (p) => JSON.parse(readFileSync(new URL(p, studio)));
const lib = buildLibrary();
lib.production = await buildProduction(lib);
const { template } = await resolveTemplate({ id: 'object-turnaround', revision: 1 }, load);
const fresh = () => newProject({ id: 'object-turnaround', revision: 1 }, { id: 'synthetic-batch', asset: { code: 'P99', title: 'Synthetic' } });
const art = (id) => ({ source: id, crop: { x: 0, y: 0, w: 10, h: 10 } });

test('a plate splits into named equal cells, with trim and gutter, and refuses cells too small to use', () => {
  const cells = gridRects(1536, 1024, { rows: 2, cols: 3 });
  assert.equal(cells.length, 6);
  assert.deepEqual(cells[0], { name: 'r1c1', x: 0, y: 0, w: 512, h: 512 });
  assert.deepEqual(cells[5], { name: 'r2c3', x: 1024, y: 512, w: 512, h: 512 });
  const trimmed = gridRects(1000, 1000, { rows: 2, cols: 2, trim: 0.1, gap: 20 });
  assert.deepEqual(trimmed[0], { name: 'r1c1', x: 100, y: 100, w: 390, h: 390 });
  assert.equal(trimmed[3].x + trimmed[3].w, 900, 'trim is kept on the far edge too');
  assert.throws(() => gridRects(40, 40, { rows: 12, cols: 12 }), /smaller than 8 pixels/);
});

test('a fill goes in sheet order from the chosen panel and never overwrites filled or locked panels', () => {
  let p = fresh();
  const slots = sectionImageSlots(template, p, { page: 'object', section: 'turnaround', from: 'object.turnaround.three-quarter' });
  assert.deepEqual(slots.map((s) => s.id.split('.').pop()), ['three-quarter', 'side', 'back', 'top']);
  p = updateSlot(p, 'object.turnaround.side', art('kept'));
  p = updateSlot(p, 'object.turnaround.back', { locked: true });
  const plan = planFill(slots, ['a', 'b', 'c'], p);
  assert.deepEqual(plan.placements.map((x) => [x.slot.split('.').pop(), x.item]), [['three-quarter', 'a'], ['top', 'b']]);
  assert.deepEqual(plan.skipped.map((x) => x.reason), ['already has artwork', 'locked']);
  assert.deepEqual(plan.leftover, ['c']);
  const out = applyFill(p, plan.placements, (item) => art(item));
  assert.equal(out.slots['object.turnaround.side'].source, 'kept');
  assert.equal(out.slots['object.turnaround.top'].source, 'b');
  assert.equal(out.history.length, p.history.length + 2, 'each placement keeps its previous revision');
  const over = planFill(slots, ['x', 'y', 'z'], p, { overwrite: true });
  assert.ok(!over.placements.some((x) => x.slot.endsWith('.back')), 'locked panels stay untouched even when overwriting');
});

test('palettes copy in sheet order, keep locked swatches and say what was left', () => {
  let p = fresh();
  const sw = template.slots.filter((s) => s.kind === 'swatch').map((s) => s.id);
  p = updateSlot(p, sw[1], { locked: true, hex: '#111111', name: 'Kept' });
  const colors = ['#AA0000', '#00AA00', '#0000AA'].map((hex, i) => ({ name: `C${i}`, hex, valueSource: 'plan T01 r01: proposed' }));
  const r = applyPalette(template, p, colors, { from: 'test palette' });
  assert.equal(r.applied, 3);
  assert.deepEqual(r.locked, [sw[1]]);
  assert.equal(r.project.slots[sw[1]].hex, '#111111');
  assert.equal(r.project.slots[sw[2]].hex, '#00AA00');
  assert.match(r.project.slots[sw[0]].valueSource, /proposed \(via test palette\)/);
  assert.deepEqual(paletteOf(template, r.project).map((c) => c.hex), ['#AA0000', '#111111', '#00AA00', '#0000AA']);
});

test('presets carry layout options and report parts another layout lacks', () => {
  const opts = { hiddenSections: ['contact'], counts: { states: 2 }, hiddenPages: ['variations'] };
  assert.deepEqual(presetOf({ options: opts }), opts);
  const layout = JSON.parse(readFileSync(new URL(CATALOG['object-turnaround@1'].path, studio)));
  assert.deepEqual(presetFits(opts, layoutControls(layout)), { fits: false, unknown: ['contact'] }, 'contact is not optional on this layout');
  assert.ok(presetFits({ counts: { states: 2 } }, layoutControls(layout)).fits);
});

test('one copy holds a brief per section for every panel still without art', () => {
  let p = fresh();
  const all = allBriefs(template, p, { register: lib.register });
  const images = template.slots.filter((s) => s.kind === 'image').length;
  assert.equal(all.panels, images);
  assert.ok(all.sections >= 5);
  assert.match(all.text, /NOT FOR GENERATION YET/, 'unplanned sheets keep the plan gate');
  p = updateSlot(p, 'object.turnaround.front', art('x'));
  assert.equal(allBriefs(template, p).panels, images - 1);
});

test('duplicates: identical bytes and identical crops are found; nothing is merged', () => {
  const t01 = lib.artwork.find((a) => a.code === 'T01');
  assert.equal(registeredMatch(lib.artwork, t01.sha256).path, t01.path);
  assert.equal(registeredMatch(lib.artwork, '0'.repeat(64)), null);
  const c = (id, x) => ({ id, source: { sha256: t01.sha256 }, rect: { x, y: 0, w: 10, h: 10 } });
  assert.deepEqual(duplicateCrops([c('a', 0), c('b', 5), c('c', 0)]), [{ crop: 'c', sameAs: 'a' }]);
  for (const a of lib.artwork) { assert.ok(Array.isArray(a.duplicates)); assert.match(a.dhash, /^[0-9a-f]{16}$/); }
  assert.equal(lib.artwork.filter((a) => a.duplicates.length).length, 0, 'the current library has no byte-identical duplicates');
});

test('artwork status and usage reflect only the recorded approval for each file', () => {
  const t01 = lib.artwork.find((a) => a.code === 'T01');
  assert.deepEqual(t01.usedBy.sort(), ['projects/T01-cloudblossom-pilot.json', 'projects/T01-cloudblossom-reference-sheet.json', 'projects/T01-production-pilot.json']);
  assert.ok(!t01.registerRefs.some((r) => r.kind === 'assignment'), 'the superseded T01 plate is no longer an active assignment reference');
  assert.equal(t01.origin.manifest, 'concept-art/manifest.tsv');
  const t02 = lib.artwork.find((a) => a.path.endsWith('T02-species-turnaround-r01.png'));
  assert.match(artworkStatus(t02, lib).verdict, /no approval record/, 'the original did not inherit its replacement’s verdict');
  for (const path of ["concept-art/environment/T02-species-turnaround-r01-corrected.png", "concept-art/environment/T02-species-turnaround-r01-branch-and-palette.png"]) {
    const s = artworkStatus(lib.artwork.find((a) => a.path === path), lib);
    assert.equal(s.produced[0].assignment, 'T02-species-turnaround');
    assert.equal(s.verdict, 'Founder verdict: approved');
    assert.equal(s.produced[0].agent, 'appearance reference');
  }
  const plain = artworkStatus({ path: 'x.png', plans: [], registerRefs: [] }, lib);
  assert.match(plain.verdict, /no approval record/);
  assert.match(artworkStatus(t01, lib).verdict, /no approval record/, 'the superseded plate claims no approval');
  const ch10 = lib.artwork.find((a) => a.path === 'concept-art/wardrobe/CH-10-player-base-and-skin-tones.png');
  assert.deepEqual(ch10.registerRefs, [{ kind: 'asset', id: 'CH-10' }], 'the original CH-10 plate stays the identity reference only');
  assert.match(artworkStatus(ch10, lib).verdict, /planning pointer, not an approval/);
});

test('batch package names follow the sheet assignment and stay file-safe', () => {
  assert.equal(batchName({ id: 'p 1', production: { identity: { assignment: 'T03-species-turnaround' } } }), 'T03-species-turnaround__p_1');
  assert.equal(batchName({ id: 'draft', asset: { code: 'CH-04:Hatchling' } }), 'CH-04_Hatchling__draft');
});
