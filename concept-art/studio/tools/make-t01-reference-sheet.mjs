// Build projects/T01-cloudblossom-reference-sheet.json: a populated test of the standardized tree
// template using crops of the founder-approved T01 plate as reference material. It reuses the M1
// pilot's crops, ground lines and plan swatch values. Crops are never enlarged past their source
// pixels. This is a compositor test, not a new concept, not artistic acceptance and not a standard.
// Usage: node concept-art/studio/tools/make-t01-reference-sheet.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { resolveTemplate } from '../src/catalog.js';
import { newProject, validateProject } from '../src/model.js';

const dir = new URL('../', import.meta.url);
const load = (p) => JSON.parse(readFileSync(new URL(p, dir)));
const pilot = load('projects/T01-cloudblossom-pilot.json');
const ref = { id: 'environment-tree', revision: 1, options: { counts: { 'look-closer': 4, modules: 9, materials: 7 } } };
const { template } = await resolveTemplate(ref, load);
const slot = (id) => { const s = template.slots.find((x) => x.id === id); if (!s) throw Error('no slot ' + id); return s; };

const p = newProject(ref, { id: 'T01-cloudblossom-reference-sheet', asset: { code: 'T01', title: 'Cloudblossom Tree', category: 'tree', plan: 'concept-art/engine/plans/T01-species-turnaround-r01.md' } });
p.status = 'Template test: crops of the founder-approved T01 plate placed on the standardized tree template as reference material. Not a new concept, not artistic acceptance, not verified geometry, not the template standard.';
p.sources = { 't01-plate': pilot.sources['t01-plate'] };

const put = (id, a) => { p.slots[id] = { rev: 1, ...a }; };
// trim: pixels removed from the pilot crop's edges, where a crop of the flattened plate would
// otherwise carry fragments of the old sheet's rules or lettering into the new panel.
function image(id, from, extra = {}, trim = {}) {
  const s = slot(id);
  const src0 = pilot.slots[from];
  const t = { top: 0, right: 0, bottom: 0, left: 0, ...trim };
  const src = { ...src0, crop: { x: src0.crop.x + t.left, y: src0.crop.y + t.top, w: src0.crop.w - t.left - t.right, h: src0.crop.h - t.top - t.bottom } };
  const base = Math.min(s.box.w / src.crop.w, s.box.h / src.crop.h);
  const a = { source: 't01-plate', crop: src.crop, fit: 'contain', zoom: base > 1 ? +(1 / base).toFixed(4) : 1, feather: src.feather ?? 8, offset: { x: 0, y: 0 } };
  if (s.baseline && Number.isFinite(src.groundY)) a.groundY = src.groundY; else a.align = 'center';
  put(id, { ...a, ...extra });
}
const text = (id, t) => put(id, { text: t });

text('identity.header.title', 'T01 — Cloudblossom Tree');
text('identity.footer.status', 'T01 · TEMPLATE TEST WITH REFERENCE CROPS · NOT ACCEPTED ART');
text('identity.sidebar.identity-text', 'Billowing pink and cream blossoms, a gently curved trunk and a soft, cloudlike crown with one taller central lobe.');
text('identity.sidebar.silhouette-text', 'Broad, low, billowing crown; substantial left shoulder and a rightward bough; flared roots.');
text('identity.sidebar.feeling-text', 'A soft, generous canopy to rest beneath, at its most joyful in spring.');
text('identity.sidebar.seasonal-text', 'Spring blossom, summer sage leaf, thinning amber autumn, bare snowy forks in winter. The wood never changes.');
text('identity.sidebar.sources-text', 'Plan T01 r01, plan-approved 10 Dec 2026. Panels are crops of the founder-approved T01 plate (2592927), used here as reference.');

const views = { front: 'view-front', 'three-quarter': 'view-three-quarter', left: 'view-left', back: 'view-rear', right: 'view-right' };
for (const [k, v] of Object.entries(views)) image(`identity.turnaround.${k}`, v);
for (const k of ['spring', 'summer', 'autumn', 'winter']) image(`identity.seasons.${k}`, `season-${k}`);
const topTrim = { top: 8 };
image('identity.overlays.cozy-off', 'study-overlay-off', {}, topTrim);
image('identity.overlays.cozy-on', 'study-cozy-on', {}, topTrim);
image('identity.overlays.festive-off', 'study-winter-off', {}, topTrim);
image('identity.overlays.festive-on', 'study-festive-on', {}, topTrim);
const closer = [['light-unlit', 'BULB · UNLIT', {}], ['light-lit', 'BULB · LIT', {}], ['light-socket', 'SOCKET', { top: 12 }], ['study-look-closer', 'LOOK CLOSER', {}]];
closer.forEach(([from, label, trim], i) => { image(`identity.look-closer.detail-${i + 1}`, from, {}, trim); text(`identity.look-closer.detail-${i + 1}.label`, label); });

image('construction.structure.bare-front', 'bare-front');
image('construction.structure.bare-side', 'bare-side');
image('construction.structure.root-plan', 'root-plan');
image('construction.scale.with-resident', 'study-scale');
text('construction.scale.with-resident.label', 'WITH THE PLAYER');
image('construction.scale.camera', 'study-wander');
text('construction.scale.camera.label', 'WANDER VIEW');
image('construction.scale.grove', 'study-little-universe');
text('construction.scale.grove.label', 'LITTLE UNIVERSE');
// construction.scale.silhouette stays empty: the T01 plate has no 64 px silhouette read.

const pieces = [['blossom-twig', 'TWIG'], ['leaf-spray', 'LEAF SPRAY'], ['blossom-cluster', 'BLOSSOM PAD'], ['flower-face', 'FLOWER'], ['flower-side', 'PROFILE'],
  ['flower-underside', 'UNDERSIDE'], ['leaf-module-summer', 'SUMMER'], ['leaf-module-autumn', 'AUTUMN'], ['snow-cap', 'SNOW CAP']];
pieces.forEach(([name, label], i) => {
  image(`construction.modules.piece-${i + 1}`, `cluster-${name}`, { feather: 6 }, { top: 10, bottom: 4 });
  text(`construction.modules.piece-${i + 1}.label`, label);
});
const swatches = Object.keys(pilot.slots).filter((k) => k.startsWith('swatch-'));
swatches.forEach((k, i) => { const s = pilot.slots[k]; put(`construction.materials.swatch-${i + 1}`, { name: s.name, hex: s.hex, valueSource: s.valueSource, locked: true }); });
text('construction.materials.note', 'T01 plan r01 values · proposed');
text('construction.production-notes.text', 'This sheet tests the standardized tree template with real artwork. Every panel is a crop of the flattened T01 plate, so neighbouring art is feathered away and nothing is enlarged past its source pixels. Small crops therefore sit small in their panels: proper per-panel illustrations will fill them. Crops are not clean isolated originals and not measured geometry.');
text('construction.handoff.text', 'Coverage gap shown by the template: no 64 px silhouette read on the T01 plate. Swatches are locked to the plan values.');

const errors = validateProject(p, template);
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
writeFileSync(new URL('projects/T01-cloudblossom-reference-sheet.json', dir), JSON.stringify(p, null, 1) + '\n');
console.log('wrote projects/T01-cloudblossom-reference-sheet.json');
