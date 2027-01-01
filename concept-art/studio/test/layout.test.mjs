// Template system checks: layout compiler invariants, placeholders, layout changes, the populated
// T01 reference sheet, the library index and the offline shell. Run: node --test concept-art/studio/test/*.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { CATALOG, layoutEntries, resolveTemplate } from '../src/catalog.js';
import { layoutControls } from '../src/layout.js';
import { renderSheet, slotGroups, placeImage, wrapText } from '../src/compose.js';
import { validateTemplate, validateProject, newProject, updateSlot, reconcileSlots, coverageStatus, rasterReport, sha256Hex } from '../src/model.js';
import { fillPlaceholders, clearPlaceholders, placeholderSvg } from '../src/placeholders.js';
import { buildLibrary, imageSize } from '../tools/build-library.mjs';

const studio = new URL('../', import.meta.url);
const load = (p) => JSON.parse(readFileSync(new URL(p, studio)));
const tokens = load('design-system/tokens.json');
const compile = async (key, options = {}) => {
  const [id, rev] = key.split('@');
  return (await resolveTemplate({ id, revision: Number(rev) }, load, options)).template;
};
const overlaps = (a, b) => a.x < b.x + b.w - 0.01 && b.x < a.x + a.w - 0.01 && a.y < b.y + b.h - 0.01 && b.y < a.y + a.h - 0.01;
const srcMeta = (p) => Object.fromEntries(Object.entries(p.sources).map(([id, s]) => [id, { href: s.path ?? s.data, width: s.width, height: s.height }]));
const layouts = layoutEntries().map((e) => e.key);

// Every combination a project can choose stays inside the page and never overlaps.
async function variants(key) {
  const layout = load(CATALOG[key].path);
  const c = layoutControls(layout);
  const opts = [{}, { hiddenSections: c.sections.map((s) => s.id), hiddenPages: c.pages.map((p) => p.id) }];
  for (const bound of ['min', 'max']) opts.push({ counts: Object.fromEntries(c.counts.map((s) => [s.id, s[bound]])) });
  opts.push({ rowWeights: Object.fromEntries(c.rows.map((r, i) => [r.id, i % 2 ? 2 : 0.4])) });
  return opts;
}

for (const key of layouts) {
  test(`${key}: every layout variant is valid, inside the frame and free of overlaps`, async () => {
    for (const options of await variants(key)) {
      const t = await compile(key, options);
      assert.deepEqual(validateTemplate(t), [], JSON.stringify(options));
      const inset = tokens.page.frameInset;
      for (const s of t.slots) {
        const b = s.box;
        assert.ok(b.x >= inset && b.y >= inset && b.x + b.w <= t.canvas.width - inset && b.y + b.h <= t.canvas.height - inset, `${s.id} inside the frame ${JSON.stringify(options)}`);
      }
      for (const page of t.pages) {
        const art = t.slots.filter((s) => s.page === page.id && s.kind !== 'text');
        const text = t.slots.filter((s) => s.page === page.id && s.kind === 'text');
        for (const a of art) for (const x of text) assert.ok(!overlaps(a.box, x.box), `${x.id} overlaps ${a.id} ${JSON.stringify(options)}`);
      }
      for (const st of Object.values(t.theme.styles)) assert.ok(st.size >= tokens.minTextSize);
    }
  });
}

test('optional sections, pages and counts reflow the sheet', async () => {
  const full = await compile('environment-tree@1');
  const ids = (t) => new Set(t.slots.map((s) => s.id));
  const hidden = await compile('environment-tree@1', { hiddenSections: ['look-closer'] });
  assert.ok(!ids(hidden).has('identity.look-closer.detail-1'));
  const box = (t, id) => t.slots.find((s) => s.id === id).box;
  assert.ok(box(hidden, 'identity.overlays.cozy-off').w > box(full, 'identity.overlays.cozy-off').w, 'remaining section widens');
  const many = await compile('environment-tree@1', { counts: { modules: 9, materials: 99 } });
  assert.equal(many.slots.filter((s) => s.section === 'modules' && s.kind === 'image').length, 9);
  assert.equal(many.slots.filter((s) => s.section === 'materials' && s.kind === 'swatch').length, 10, 'count clamps to the layout maximum');
  const onePage = await compile('ground-cover@1', { hiddenPages: ['studies'] });
  assert.equal(onePage.pages.length, 1);
  assert.equal(onePage.slots.find((s) => s.id === 'patch.footer.page').default, 'PAGE 1 OF 1');
  assert.ok((await compile('ground-cover@1')).slots.some((s) => s.id === 'studies.footer.page'));
});

test('header and status footer are edited once and shown on every page', async () => {
  const t = await compile('environment-tree@1');
  assert.equal(t.slots.find((s) => s.id === 'construction.header.title').contentFrom, 'identity.header.title');
  const p = updateSlot(newProject({ id: 'environment-tree', revision: 1 }), 'identity.header.title', { text: 'T99 — Test Tree' });
  for (const page of ['identity', 'construction']) assert.ok(renderSheet(t, p, {}, { page }).includes('T99 — Test Tree'), page);
  assert.deepEqual(validateProject(p, t), []);
});

test('a blank sheet renders placeholders for every empty slot and validates', async () => {
  for (const key of layouts) {
    const t = await compile(key);
    const p = newProject({ id: t.id, revision: t.revision });
    assert.deepEqual(validateProject(p, t), []);
    for (const page of t.pages) {
      const svg = renderSheet(t, p, {}, { page: page.id });
      const groups = slotGroups(svg);
      const images = t.slots.filter((s) => s.page === page.id && s.kind === 'image');
      assert.ok(images.length > 0);
      for (const s of images) assert.ok(groups[s.id].includes('data-placeholder="true"'), s.id);
      assert.ok(!svg.includes('data-missing'));
      assert.ok(svg.includes('data-ornament="sprig"'));
    }
  }
});

test('placeholder art fills, counts separately from real art, and clears', async () => {
  const t = await compile('environment-tree@1');
  const blank = newProject({ id: t.id, revision: t.revision });
  const p = await fillPlaceholders(blank, t);
  assert.deepEqual(validateProject(p, t), []);
  assert.deepEqual(p, await fillPlaceholders(blank, t), 'deterministic');
  for (const [id, s] of Object.entries(p.sources)) {
    assert.equal(s.status, 'placeholder');
    assert.equal(await sha256Hex(Buffer.from(s.data.split(',')[1], 'base64')), s.sha256, id);
    assert.match(Buffer.from(s.data.split(',')[1], 'base64').toString(), /PLACEHOLDER/);
  }
  assert.ok(coverageStatus(t, p).every((c) => c.filled === 0), 'placeholders never count as coverage');
  assert.ok(coverageStatus(t, p, { countPlaceholders: true }).every((c) => c.complete));
  assert.ok(rasterReport(t, p, placeImage, 2).every((r) => r.vector && !r.upsampled), 'vector placeholders are never flagged as enlarged');
  const svg = renderSheet(t, p, srcMeta(p), { page: 'identity' });
  assert.ok(!svg.includes('data-placeholder="true" data-kind'));
  // Grounded placeholders stand on their section baseline.
  const s = t.slots.find((x) => x.id === 'identity.turnaround.front');
  const a = p.slots[s.id];
  const g = placeImage(s, a, t);
  assert.ok(Math.abs(g.y + (a.groundY - a.crop.y) * g.scale - t.baselines[s.baseline]) < 0.01);
  // Real content is never replaced, and clearing leaves only real content.
  const real = updateSlot(blank, 'identity.seasons.spring', { source: 'x', crop: { x: 0, y: 0, w: 10, h: 10 } });
  const mixed = await fillPlaceholders({ ...real, sources: { x: { sha256: 'a'.repeat(64), width: 10, height: 10, path: 'x.png', status: 'test' } } }, t);
  assert.equal(mixed.slots['identity.seasons.spring'].source, 'x');
  const cleared = clearPlaceholders(mixed);
  assert.deepEqual(Object.keys(cleared.slots), ['identity.seasons.spring']);
  assert.deepEqual(Object.keys(cleared.sources), ['x']);
  assert.ok(placeholderSvg('tree', 'rose').startsWith('<svg'));
});

test('one slot edit on a layout sheet changes only that slot', async () => {
  const t = await compile('character-turnaround@1');
  const p = await fillPlaceholders(newProject({ id: t.id, revision: t.revision }), t);
  const before = slotGroups(renderSheet(t, p, srcMeta(p), { page: 'identity' }));
  const next = updateSlot(p, 'identity.turnaround.side', { zoom: 0.5 });
  const after = slotGroups(renderSheet(t, next, srcMeta(next), { page: 'identity' }));
  assert.deepEqual(Object.keys(before).filter((k) => before[k] !== after[k]), ['identity.turnaround.side']);
});

test('layout changes park removed slots and bring them back', async () => {
  const t = await compile('environment-tree@1');
  const p = await fillPlaceholders(newProject({ id: t.id, revision: t.revision }), t);
  const small = await compile('environment-tree@1', { counts: { modules: 3 }, hiddenSections: ['overlays'] });
  const parked = reconcileSlots(p, small);
  assert.deepEqual(validateProject(parked, small), []);
  assert.ok(parked.parked['construction.modules.piece-4'] && parked.parked['identity.overlays.cozy-on']);
  const back = reconcileSlots(parked, t);
  assert.deepEqual(back.slots, p.slots);
  assert.deepEqual(back.parked, {});
});

test('paragraph text wraps deterministically within its box estimate', () => {
  const st = tokens.type.body;
  const lines = wrapText('Billowing pink and cream blossoms, a gently curved trunk and a soft, cloudlike crown.', 250, st);
  assert.ok(lines.length >= 2);
  assert.deepEqual(lines, wrapText('Billowing pink and cream blossoms, a gently curved trunk and a soft, cloudlike crown.', 250, st));
  assert.deepEqual(wrapText('one\ntwo', 500, st), ['one', 'two']);
});

test('T01 reference sheet: valid, verified, never enlarged, plan swatches locked', async () => {
  const p = load('projects/T01-cloudblossom-reference-sheet.json');
  const pilot = load('projects/T01-cloudblossom-pilot.json');
  const { template: t } = await resolveTemplate(p.template, load);
  assert.deepEqual(validateProject(p, t), []);
  const s = p.sources['t01-plate'];
  assert.deepEqual(s, pilot.sources['t01-plate']);
  assert.equal(await sha256Hex(readFileSync(new URL('../../' + s.path, studio))), s.sha256);
  const raster = rasterReport(t, p, placeImage, 1);
  assert.ok(raster.length >= 30);
  assert.deepEqual(raster.filter((r) => r.upsampled), [], 'no crop enlarged past its source pixels at 1x');
  const swatches = t.slots.filter((x) => x.kind === 'swatch').map((x) => p.slots[x.id]);
  const plan = Object.entries(pilot.slots).filter(([k]) => k.startsWith('swatch-')).map(([, v]) => v.hex);
  assert.deepEqual(swatches.map((x) => x.hex), plan);
  assert.ok(swatches.every((x) => x.locked));
  const cov = coverageStatus(t, p);
  assert.deepEqual(cov.filter((c) => !c.complete).map((c) => c.id), ['scale'], 'only the missing silhouette read is open');
  for (const page of t.pages) assert.ok(!renderSheet(t, p, srcMeta(p), { page: page.id }).includes('data-missing'));
});

test('reference dimensions require matching PNG or JPEG data with intact headers and image boundaries', () => {
  const png = readFileSync(new URL('../characters/CH-01-the-angler.png', studio));
  const jpg = readFileSync(new URL('../characters/CH-01-winter-clothing-r01.jpg', studio));
  assert.deepEqual(imageSize(png, 'art.PNG'), { width: 1536, height: 1024 });
  assert.deepEqual(imageSize(jpg, 'art.jpeg'), { width: 1408, height: 1760 });
  const brokenHeader = Buffer.from(png);
  brokenHeader[19] ^= 1;
  const badSegment = Buffer.from(jpg);
  badSegment.writeUInt16BE(1, 4);
  const zeroWidth = Buffer.from(jpg);
  zeroWidth.writeUInt16BE(0, jpg.indexOf(Buffer.from([0xff, 0xc0])) + 7);
  for (const bytes of [jpg, brokenHeader, png.subarray(0, 24), png.subarray(0, -1)]) {
    assert.throws(() => imageSize(bytes, 'art.png'), /art\.png: invalid/);
  }
  for (const bytes of [png, Buffer.from('invalid'), badSegment, zeroWidth, jpg.subarray(0, 10), jpg.subarray(0, -2)]) {
    assert.throws(() => imageSize(bytes, 'art.jpg'), /art\.jpg: invalid/);
  }
});

test('library index is current, checksummed and has thumbnails', () => {
  const lib = buildLibrary();
  assert.equal(readFileSync(new URL('library/index.json', studio), 'utf8'), JSON.stringify(lib, null, 1) + '\n', 'run tools/build-library.mjs');
  const manifest = readFileSync(new URL('../manifest.tsv', studio), 'utf8').trim().split('\n').length - 1;
  assert.equal(lib.artwork.length, manifest);
  for (const a of lib.artwork) assert.ok(existsSync(new URL(a.thumb, studio)), a.thumb);
  for (const [name, title] of [['clothing', 'Winter Clothing R01'], ['seated-motion', 'Winter Seated Motion R01']]) {
    const a = lib.artwork.find((item) => item.path === `concept-art/characters/CH-01-winter-${name}-r01.jpg`);
    assert.deepEqual([a.code, a.title, a.width, a.height], ['CH-01', title, 1408, 1760]);
    assert.deepEqual(imageSize(readFileSync(new URL(a.thumb, studio)), a.thumb), { width: 360, height: 450 });
    assert.ok(a.dhash);
  }
  for (const p of lib.plans) assert.ok(p.brief, p.id + ' brief compiles');
  assert.ok(lib.projects.some((p) => p.path === 'projects/T01-cloudblossom-reference-sheet.json'));
});

test('offline shell lists only files that exist, and templates are all cached', () => {
  const sw = readFileSync(new URL('sw.js', studio), 'utf8');
  const shell = JSON.parse(/const SHELL = (\[[\s\S]*?\]);/.exec(sw)[1].replace(/'/g, '"').replace(/,\s*\]/, ']'));
  for (const f of shell.filter((f) => f !== './')) assert.ok(existsSync(new URL(f, studio)), f);
  for (const e of Object.values(CATALOG)) assert.ok(shell.includes(e.path), e.path);
  for (const f of ['app.js', 'catalog.js', 'compose.js', 'fonts.js', 'layout.js', 'model.js', 'placeholders.js', 'store.js']) assert.ok(shell.includes('src/' + f), f);
});

test('blank previews and icons are committed', () => {
  for (const key of layouts) {
    const t = load(CATALOG[key].path);
    for (const page of t.pages) assert.ok(existsSync(new URL(`previews/${t.id}-${page.id}.jpg`, studio)), `${t.id}-${page.id}`);
  }
  const icon = readFileSync(new URL('icons/icon-512.png', studio));
  assert.equal(icon.readUInt32BE(16), 512);
  assert.ok(createHash('sha256').update(icon).digest('hex'));
});
