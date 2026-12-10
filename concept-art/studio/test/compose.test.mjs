// Core checks for the M1 compositor. Run: node --test concept-art/studio/test/
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { renderSheet, slotGroups, placeImage } from '../src/compose.js';
import { validateTemplate, validateProject, updateSlot, addSource, serializeProject, parseProject, sha256Hex, rasterReport, provenance } from '../src/model.js';

const here = (p) => new URL(p, import.meta.url);
const repo = (p) => new URL('../../../' + p, import.meta.url);
const template = JSON.parse(readFileSync(here('../templates/tree-species-v1.json')));
const pilot = JSON.parse(readFileSync(here('../projects/T01-cloudblossom-pilot.json')));
const fixtureBytes = readFileSync(here('fixtures/test-fixture-panel.png'));
const srcMeta = (p) => Object.fromEntries(Object.entries(p.sources).map(([id, s]) => [id, { href: s.path ?? 'data:' + id, width: s.width, height: s.height }]));
const render = (p) => renderSheet(template, p, srcMeta(p));

function changedSlots(a, b) {
  const ga = slotGroups(a), gb = slotGroups(b);
  assert.deepEqual(Object.keys(ga).sort(), Object.keys(gb).sort());
  return Object.keys(ga).filter((k) => ga[k] !== gb[k]);
}

test('template is valid and declares the full T01 pilot coverage', () => {
  assert.deepEqual(validateTemplate(template), []);
  const counts = Object.fromEntries(template.coverage.map((c) => [c.id, c.slots.length]));
  assert.deepEqual(counts, { turnaround: 5, seasons: 4, 'bare-branching': 3, 'cluster-build': 9, materials: 7,
    'cozy-overlay': 2, 'festive-overlay': 2, 'light-detail': 3, 'scale-reads': 4 });
});

test('pilot project is complete and its source matches the registered plate', async () => {
  assert.deepEqual(validateProject(pilot, template), []);
  const s = pilot.sources['t01-plate'];
  assert.equal(await sha256Hex(readFileSync(repo(s.path))), s.sha256);
  const manifest = readFileSync(repo('concept-art/manifest.tsv'), 'utf8');
  assert.match(manifest, new RegExp('environment/T01-cloudblossom-tree\\.png\\t[^\\t]+\\t\\d+\\t' + s.sha256));
  const svg = render(pilot);
  assert.equal(Object.keys(slotGroups(svg)).length, template.slots.length);
  assert.ok(!svg.includes('data-missing'));
});

test('rendering is deterministic', () => {
  assert.equal(render(pilot), render(structuredClone(pilot)));
});

test('changing one panel crop changes only that panel', () => {
  const c = pilot.slots['view-front'].crop;
  const next = updateSlot(pilot, 'view-front', { crop: { ...c, x: c.x + 6 } });
  assert.deepEqual(changedSlots(render(pilot), render(next)), ['view-front']);
  assert.equal(next.history.length, 1);
  assert.deepEqual(next.history[0].assignment, pilot.slots['view-front']);
  assert.deepEqual(pilot.slots['view-front'].crop, c, 'original project untouched');
});

test('changing one label changes only that label', () => {
  const next = updateSlot(pilot, 'label-season-winter', { text: 'WINTER (BARE)' });
  assert.deepEqual(changedSlots(render(pilot), render(next)), ['label-season-winter']);
});

test('replacing a panel with an imported fixture leaves every other slot identical', async () => {
  const sha = await sha256Hex(fixtureBytes);
  let p = addSource(pilot, 'import-' + sha.slice(0, 10), { name: 'test-fixture-panel.png', sha256: sha, width: 480, height: 360, data: 'data:image/png;base64,' + fixtureBytes.toString('base64'), status: 'test fixture' });
  p = updateSlot(p, 'season-summer', { source: 'import-' + sha.slice(0, 10), crop: { x: 0, y: 0, w: 480, h: 360 }, groundY: undefined, feather: 0 });
  assert.deepEqual(validateProject(p, template), []);
  assert.deepEqual(changedSlots(render(pilot), render(p)), ['season-summer']);
});

test('hiding a slot or a layer does not move anything else', () => {
  const hidden = updateSlot(pilot, 'study-cozy-on', { visible: false });
  assert.deepEqual(changedSlots(render(pilot), render(hidden)), ['study-cozy-on']);
  const noLabels = { ...pilot, hiddenLayers: ['labels'] };
  const g = slotGroups(render(noLabels));
  const labelSlots = new Set(template.slots.filter((s) => s.layer === 'labels').map((s) => s.id));
  for (const [id, markup] of Object.entries(slotGroups(render(pilot)))) if (!labelSlots.has(id)) assert.equal(g[id], markup, id);
});

test('project save/reopen round trip renders identically', () => {
  const edited = updateSlot(updateSlot(pilot, 'title', { text: 'T01 — Cloudblossom Tree <draft & test>' }), 'swatch-bark', { hex: '#76503D' });
  const reopened = parseProject(serializeProject(edited));
  assert.deepEqual(reopened, JSON.parse(JSON.stringify(edited)));
  assert.equal(render(reopened), render(edited));
  assert.ok(render(edited).includes('&lt;draft &amp; test&gt;'), 'text is escaped');
});

test('swatches render exactly the structured values, which come from the T01 plan', () => {
  const svg = render(pilot);
  const plan = readFileSync(repo('concept-art/engine/plans/T01-species-turnaround-r01.md'), 'utf8');
  for (const s of template.slots.filter((x) => x.kind === 'swatch')) {
    const hex = pilot.slots[s.id].hex;
    const g = slotGroups(svg)[s.id];
    assert.ok(g.includes(`fill="${hex}" data-swatch="${hex}"`), s.id);
    assert.ok(g.includes(`data-swatch-band="${hex}"`), s.id);
    assert.ok(plan.includes(hex), `${s.id} ${hex} appears in the T01 plan`);
  }
});

test('shared baselines: every grounded panel sits its ground line on the template baseline', () => {
  for (const s of template.slots.filter((x) => x.kind === 'image' && x.baseline)) {
    const a = pilot.slots[s.id];
    if (!Number.isFinite(a.groundY)) continue;
    const p = placeImage(s, a, template);
    assert.ok(Math.abs(p.y + (a.groundY - a.crop.y) * p.scale - template.baselines[s.baseline]) < 1e-6, s.id);
  }
});

test('raster report never claims detail the sources do not have', () => {
  const r1 = rasterReport(template, pilot, placeImage, 1);
  assert.ok(r1.length > 30);
  assert.ok(r1.every((r) => !r.upsampled), 'pilot panels are placed at 1:1 source pixels');
  const r2 = rasterReport(template, pilot, placeImage, 2);
  assert.ok(r2.every((r) => r.upsampled && r.outputPxPerSourcePx === 2));
  const meta = provenance(template, pilot, 2, placeImage);
  assert.equal(meta.sources['t01-plate'].sha256, pilot.sources['t01-plate'].sha256);
  assert.equal(meta.slots['view-front'].crop.w, pilot.slots['view-front'].crop.w);
});

test('validation catches broken projects', () => {
  const bad = structuredClone(pilot);
  bad.slots['view-rear'].crop.w = 5000;
  bad.slots['swatch-bark'].hex = '#a47755';
  delete bad.slots['label-view-left'];
  bad.slots['view-left'].source = 'nope';
  const errors = validateProject(bad, template).join('\n');
  assert.match(errors, /view-rear: crop outside source/);
  assert.match(errors, /swatch-bark: hex/);
  assert.match(errors, /label-view-left unassigned/);
  assert.match(errors, /view-left: missing source nope/);
});
