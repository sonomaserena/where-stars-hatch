// Studio agent, Node tests: intake identity and refusals, job validation, composition through the Studio's own
// operations, incomplete sets, protected work in child drafts, holds and mismatches, every layout family, and the
// command-line contract. Synthetic pictures only. Run: node --test studio-agent/test/
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, copyFileSync, existsSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { sniffImage, readBatch, inventory, readZip, sha256 } from '../lib/images.mjs';
import { validateJob, proposeMapping, scaffoldJob, JOB_FORMAT } from '../lib/job.mjs';
import { composeJob, Refusal } from '../lib/compose.mjs';
import { loadLibrary, resolveSubject, REPO } from '../lib/studio.mjs';
import { startingSheet, describe as describeSheet } from '../lib/context.mjs';
import { specimen, writeBatch } from './fixtures/synthetic-art.mjs';
import { validateProject, serializeProject, parseProject } from '../../concept-art/studio/src/model.js';
import { placeImage } from '../../concept-art/studio/src/compose.js';
import { gridRects } from '../../concept-art/studio/src/batch.js';
import { layoutEntries, layoutForAssignment } from '../../concept-art/studio/src/catalog.js';
import { setReview } from '../../concept-art/studio/src/production.js';
import { makeZip } from '../../concept-art/studio/src/zip.js';

const CLI = join(REPO, 'studio-agent/cli.mjs');
const BOT_JOB = JSON.parse(readFileSync(join(REPO, 'studio-agent/jobs/BOT-023-species-study-r01.job.json'), 'utf8'));
const lib = loadLibrary();
const tmp = () => mkdtempSync(join(tmpdir(), 'wsh-agent-'));
const NOW = '2026-12-11T12:00:00.000Z';

// A complete synthetic batch for a job: one picture per listed panel, sized to its shape.
async function filledJob(job, dir, { only = null } = {}) {
  const subject = resolveSubject(lib, { plan: job.plan, assignment: job.assignment });
  const { template } = await startingSheet(lib, subject, job.layout ?? {});
  const panels = template.slots.filter((s) => s.kind === 'image' && !s.contentFrom && (!only || only.includes(s.id)));
  const list = panels.map((s, i) => ({ file: `${s.id.replace(/\./g, '_')}.png`, width: Math.ceil(s.box.w * 2.2), height: Math.ceil(s.box.h * 2.2), hue: i % 20, scene: i % 3 === 0 }));
  writeBatch(join(dir, 'in'), list);
  const out = structuredClone(job);
  out.intake = 'in';
  out.artwork = list.map((x, i) => ({ id: `p${i + 1}`, file: x.file }));
  out.panels = { ...(out.panels ?? {}) };
  panels.forEach((s, i) => { out.panels[s.id] = { ...(out.panels[s.id] ?? {}), art: `p${i + 1}` }; });
  return out;
}

const compose = (job, dir, extra = {}) => composeJob(job, { lib, jobDir: dir, actor: 'test', now: NOW, ...extra });

// ---------- intake ----------

test('pictures are identified by signature and header, and active or unknown content is refused', () => {
  const png = specimen({ width: 321, height: 123 });
  assert.deepEqual(sniffImage(png), { mime: 'image/png', width: 321, height: 123 });
  const jpeg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 16, 0x4a, 0x46, 0x49, 0x46, 0, 1, 1, 0, 0, 1, 0, 1, 0, 0, 0xff, 0xc0, 0, 17, 8, 0x01, 0x2c, 0x02, 0x58, 3, 1, 0x22, 0, 2, 0x11, 1, 3, 0x11, 1]);
  assert.deepEqual(sniffImage(jpeg), { mime: 'image/jpeg', width: 600, height: 300 });
  const vp8x = Buffer.alloc(30); vp8x.write('RIFF', 0); vp8x.write('WEBP', 8); vp8x.write('VP8X', 12); vp8x.writeUIntLE(799, 24, 3); vp8x.writeUIntLE(449, 27, 3);
  assert.deepEqual(sniffImage(vp8x), { mime: 'image/webp', width: 800, height: 450 });
  assert.throws(() => sniffImage(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script>x</script></svg>')), /active content/);
  assert.throws(() => sniffImage(Buffer.from('<!DOCTYPE html><html><body>hello there</body></html>')), /active content/);
  const heic = Buffer.alloc(32); heic.write('ftypheic', 4);
  assert.throws(() => sniffImage(heic), /HEIC/);
  assert.throws(() => sniffImage(Buffer.from('just some text, definitely not a picture')), /not a PNG/);
  const huge = specimen({ width: 10, height: 10 }); huge.writeUInt32BE(20000, 16);
  assert.throws(() => sniffImage(huge), /limit/);
});

test('a ZIP batch keeps every picture byte for byte and refuses what is not a picture', async () => {
  const a = specimen({ n: 1 }), b = specimen({ n: 2, width: 400 });
  const zip = Buffer.from(await (await makeZip([{ name: 'BOT/front.png', data: a }, { name: 'BOT/side.png', data: b }, { name: '__MACOSX/BOT/._front.png', data: 'junk' },
    { name: 'BOT/notes.txt', data: 'a note about the batch' }, { name: 'BOT/again.png', data: a }])).arrayBuffer());
  assert.equal(readZip(zip).length, 5);
  const dir = tmp();
  writeFileSync(join(dir, 'batch.zip'), zip);
  const inv = inventory(readBatch(join(dir, 'batch.zip')));
  assert.deepEqual(inv.items.map((i) => i.file), ['BOT/front.png', 'BOT/side.png', 'BOT/again.png']);
  assert.equal(inv.items[0].sha256, sha256(a));
  assert.equal(inv.items[2].duplicateOf, 'BOT/front.png');
  assert.deepEqual(inv.refused.map((r) => r.file), ['BOT/notes.txt']);
});

// ---------- jobs ----------

test('a job cannot set reviews, approvals, locks or unknown fields, and must name real artwork', () => {
  assert.deepEqual(validateJob(BOT_JOB), []);
  const bad = (patch) => validateJob({ ...structuredClone(BOT_JOB), ...patch });
  assert.match(bad({ approved: true }).join(), /cannot set reviews, approvals/);
  assert.match(bad({ panels: { 'species.turnaround.front': { art: null, review: 'approved' } } }).join(), /cannot set reviews/);
  assert.match(bad({ panels: { 'species.turnaround.front': { art: null, locked: true } } }).join(), /cannot set reviews, approvals, locks/);
  assert.match(bad({ colour: 'red' }).join(), /unknown field/);
  assert.match(bad({ panels: { x: { art: 'nope' } } }).join(), /no artwork with id nope/);
  assert.match(bad({ artwork: [{ id: 'a', file: '../../etc/passwd' }] }).join(), /inside the intake/);
  assert.match(bad({ panels: { x: { crop: 'tight' } } }).join(), /crop/);
  assert.match(bad({ format: 'other' }).join(), new RegExp(JOB_FORMAT));
  assert.match(bad({ plan: undefined, assignment: undefined }).join(), /needs a plan id or a register assignment/);
});

test('file names map to panels only when they name exactly one', () => {
  const panels = [{ id: 'p.turnaround.front', label: 'FRONT' }, { id: 'p.turnaround.three-quarter', label: 'THREE-QUARTER' }, { id: 'p.turnaround.side', label: 'SIDE' },
    { id: 'p.seasons.spring', label: 'SPRING' }, { id: 'p.anatomy.attachment', label: 'STEM & ATTACHMENT' }];
  const files = ['01 front.png', 'mushroom_three-quarter.png', 'Side view.png', 'spring.jpg', 'misc.png', 'front and side.png'].map((f, i) => ({ file: f, artId: `a${i}` }));
  const { mapping, ambiguous } = proposeMapping(files, panels);
  assert.deepEqual(mapping, { 'p.turnaround.front': 'a0', 'p.turnaround.three-quarter': 'a1', 'p.turnaround.side': 'a2', 'p.seasons.spring': 'a3' });
  assert.deepEqual(ambiguous.map((a) => a.file), ['front and side.png']);
});

// ---------- composition ----------

test('BOT-023: a complete synthetic batch becomes a valid two-page native project, nothing approved, no network', async () => {
  const dir = tmp();
  const job = await filledJob(BOT_JOB, dir);
  const realFetch = globalThis.fetch;
  let calls = 0;
  globalThis.fetch = () => { calls++; throw Error('no network in composition'); };
  let r;
  try { r = await compose(job, dir); } finally { globalThis.fetch = realFetch; }
  assert.equal(calls, 0);
  const { project, template, findings } = r;
  assert.deepEqual(validateProject(project, template), []);
  assert.equal(template.id, 'botanical-study');
  assert.deepEqual(template.pages.map((p) => p.id), ['species', 'colony']);
  assert.equal(Object.keys(project.sources).length, 21);
  assert.equal(findings.missing.length, 0);
  assert.ok(findings.coverage.filter((c) => !c.optional).every((c) => c.complete));
  assert.equal(project.production.plan.id, 'BOT-023-species-study-r01');
  assert.equal(project.production.identity.assignment, 'BOT-023-species-study');
  assert.deepEqual(project.production.review, {});
  assert.ok(Object.values(project.slots).every((a) => !a.locked));
  assert.equal(findings.readiness.state, 'in-review');
  assert.equal(project.slots['species.anatomy.bloom.label'].text, 'BUTTON & MATURE CAP');
  assert.equal(project.slots['colony.plan.plan.sublabel'].text, 'placement and spacing');
  assert.equal(project.slots['species.materials.swatch-2'].hex, '#D6BFA0');
  assert.equal(project.agent.actor, 'test');
  assert.equal(project.agent.plan.id, 'BOT-023-species-study-r01');
  // Originals travel byte for byte: every embedded picture has the checksum of the file supplied.
  for (const s of Object.values(project.sources)) assert.equal(sha256(Buffer.from(s.data.split(',')[1], 'base64')), s.sha256);
  const files = new Map(readdirSync(join(dir, 'in')).map((f) => [sha256(readFileSync(join(dir, 'in', f))), f]));
  for (const s of Object.values(project.sources)) assert.equal(files.get(s.sha256), s.name);
  // It survives the file round trip the founder's import uses.
  assert.deepEqual(parseProject(serializeProject(project)).slots, project.slots);
});

test('an incomplete BOT-023 batch reports every required panel from the approved guide', async () => {
  const dir = tmp();
  const job = await filledJob(BOT_JOB, dir, { only: ['species.turnaround.front', 'species.turnaround.side', 'species.seasons.spring', 'colony.colony.colony', 'colony.plan.plan'] });
  const { project, template, findings } = await compose(job, dir);
  assert.deepEqual(validateProject(project, template), []);
  assert.equal(Object.keys(project.sources).length, 5);
  const required = findings.missing.filter((m) => m.required);
  assert.equal(findings.missing.length, 16); // 21 required panels, 5 supplied
  assert.equal(required.length, findings.missing.length);
  const back = findings.missing.find((m) => m.slot === 'species.turnaround.back');
  assert.equal(back.label, 'BACK');
  assert.equal(back.section, 'TURNAROUND');
  assert.match(back.shape, /^portrait/);
  assert.ok(back.minPixels.width > 600 && back.minPixels.height > 700);
  assert.equal(back.expect, BOT_JOB.panels['species.turnaround.back'].expect);
  assert.equal(required.find((m) => m.slot === 'colony.states.state-2')?.label, 'DUSK');
  assert.equal(required.find((m) => m.slot === 'colony.states.state-3')?.label, 'NIGHT');
  assert.equal(project.slots['species.turnaround.back']?.source, undefined, 'no placeholder or substitute art is invented');
  assert.equal(findings.readiness.state, 'incomplete');
});

test('botanical template defaults list optional empty panels when the job expects them', async () => {
  // Use the botanical assignment without library plans so guide backfills cannot change the defaults under test.
  const job = {
    format: JOB_FORMAT,
    version: 1,
    assignment: BOT_JOB.assignment,
    panels: {
      'colony.states.state-2': { art: null, expect: 'Second lighting study' },
      'colony.states.state-3': { art: null, expect: 'Third lighting study' },
    },
  };
  const { findings } = await compose(job, tmp(), { lib: { ...lib, plans: [] } });
  assert.equal(findings.missing.filter((m) => m.required).length, 19);
  assert.deepEqual(findings.missing.filter((m) => !m.required).map((m) => [m.slot, m.expect]), [
    ['colony.states.state-2', 'Second lighting study'],
    ['colony.states.state-3', 'Third lighting study'],
  ]);
});

test('the same bytes become one source; registered artwork is used by its repository path', async () => {
  const dir = tmp();
  mkdirSync(join(dir, 'in'));
  const a = specimen({ n: 3 });
  writeFileSync(join(dir, 'in', 'one.png'), a);
  writeFileSync(join(dir, 'in', 'copy.png'), a);
  const reg = lib.artwork.find((x) => x.path.endsWith('.png'));
  copyFileSync(join(REPO, reg.path), join(dir, 'in', 'registered.png'));
  const job = { ...structuredClone(BOT_JOB), intake: 'in', artwork: [{ id: 'one', file: 'one.png' }, { id: 'copy', file: 'copy.png' }, { id: 'reg', file: 'registered.png' }],
    panels: { 'species.seasons.spring': { art: 'one' }, 'species.seasons.summer': { art: 'copy' }, 'species.anatomy.seed': { art: 'reg' } } };
  const { project, findings } = await compose(job, dir);
  assert.equal(project.slots['species.seasons.spring'].source, project.slots['species.seasons.summer'].source);
  const regId = project.slots['species.anatomy.seed'].source;
  assert.equal(regId, 'art-' + reg.sha256.slice(0, 10));
  assert.equal(project.sources[regId].path, reg.path);
  assert.equal(project.sources[regId].data, undefined);
  assert.ok(findings.notes.some((n) => n.code === 'registered'));
  assert.ok(findings.notes.some((n) => n.code === 'duplicate'));
});

test('grid cells, explicit crops and common scale use the Studio\'s own geometry', async () => {
  const dir = tmp();
  mkdirSync(join(dir, 'in'));
  writeFileSync(join(dir, 'in', 'plate.png'), specimen({ width: 1200, height: 800 }));
  writeBatch(join(dir, 'in'), [{ file: 'f.png', width: 900, height: 900 }, { file: 's.png', width: 600, height: 600 }]);
  const job = { ...structuredClone(BOT_JOB), intake: 'in', artwork: [{ id: 'plate', file: 'plate.png' }, { id: 'f', file: 'f.png' }, { id: 's', file: 's.png' }],
    panels: { ...BOT_JOB.panels, 'species.anatomy.underside': { art: 'plate', crop: { grid: { rows: 2, cols: 2, cell: 'r2c1', trim: 0.02 } } },
      'species.anatomy.seed': { art: 'plate', crop: { x: 10, y: 20, w: 300, h: 200 } },
      'species.turnaround.front': { art: 'f', scaleGroup: 'turn' }, 'species.turnaround.side': { art: 's', scaleGroup: 'turn' } } };
  const { project, template } = await compose(job, dir);
  const cell = gridRects(1200, 800, { rows: 2, cols: 2, trim: 0.02 }).find((c) => c.name === 'r2c1');
  assert.deepEqual(project.slots['species.anatomy.underside'].crop, { x: cell.x, y: cell.y, w: cell.w, h: cell.h });
  assert.deepEqual(project.slots['species.anatomy.seed'].crop, { x: 10, y: 20, w: 300, h: 200 });
  const scale = (id) => placeImage(template.slots.find((s) => s.id === id), project.slots[id], template).scale;
  assert.ok(Math.abs(scale('species.turnaround.front') - scale('species.turnaround.side')) < 1e-3, 'one magnification across the group');
  await assert.rejects(compose({ ...job, panels: { 'species.anatomy.seed': { art: 'plate', crop: { x: 1000, y: 0, w: 300, h: 200 } } } }, dir), /outside the 1200 × 800 picture/);
});

test('refusals: holds, wrong plan, unknown slots, missing files and bad layout options write nothing', async () => {
  const dir = tmp();
  const job = await filledJob(BOT_JOB, dir, { only: ['species.turnaround.front'] });
  const held = structuredClone(lib);
  held.production.holds = [{ id: 'test-hold', title: 'Founder test hold', codes: ['BOT-023'] }];
  await assert.rejects(composeJob(job, { lib: held, jobDir: dir, now: NOW }), (e) => e instanceof Refusal && /on hold/.test(e.message));
  await assert.rejects(compose({ ...job, assignment: 'BOT-010-species-study' }, dir), /is for BOT-023-species-study, not BOT-010-species-study/);
  await assert.rejects(compose({ ...job, panels: { 'species.turnaround.top': { art: 'p1' } } }, dir), /not a slot of botanical-study/);
  await assert.rejects(compose({ ...job, panels: { 'species.sidebar.identity-text': { art: 'p1' } } }, dir), /is a text slot, not image/);
  await assert.rejects(compose({ ...job, artwork: [{ id: 'p1', file: 'nope.png' }] }, dir), /nope.png is not in the intake/);
  await assert.rejects(compose({ ...job, layout: { hiddenSections: ['turnaround'] } }, dir), /not optional/);
  await assert.rejects(compose({ ...job, layout: { counts: { states: 9 } } }, dir), /outside 1–5/);
  await assert.rejects(compose({ ...job, plan: 'NOPE-r01' }, dir), /not in the Studio library index/);
});

test('a child draft never overwrites the parent, approved or locked panels, and records where it came from', async () => {
  const dir = tmp();
  const job = await filledJob(BOT_JOB, dir);
  const { project: parent } = await compose(job, dir);
  let reviewed = setReview(parent, 'species.turnaround.front', 'approved', 'founder liked it', '2026-12-11T13:00:00.000Z');
  reviewed.slots['species.seasons.spring'] = { ...reviewed.slots['species.seasons.spring'], locked: true };
  const parentText = serializeProject(reviewed);
  writeFileSync(join(dir, 'parent.json'), parentText);
  mkdirSync(join(dir, 'in2'));
  writeFileSync(join(dir, 'in2', 'new.png'), specimen({ n: 40, hue: 30 }));
  const child = { ...structuredClone(BOT_JOB), base: 'parent.json', intake: 'in2', artwork: [{ id: 'new', file: 'new.png' }],
    panels: { 'species.turnaround.front': { art: 'new' }, 'species.seasons.spring': { art: 'new' }, 'species.seasons.summer': { art: 'new', label: 'HIGH SUMMER' } }, text: {}, swatches: 'plan' };
  const r = await compose(child, dir, { now: '2026-12-12T09:00:00.000Z' });
  assert.notEqual(r.project.id, reviewed.id);
  assert.equal(r.project.revision, reviewed.revision + 1);
  assert.equal(r.project.derivedFrom.id, reviewed.id);
  assert.equal(r.project.derivedFrom.sha256, sha256(Buffer.from(parentText)));
  assert.deepEqual(r.project.slots['species.turnaround.front'], reviewed.slots['species.turnaround.front'], 'approved panel untouched');
  assert.deepEqual(r.project.slots['species.seasons.spring'], reviewed.slots['species.seasons.spring'], 'locked panel untouched');
  assert.notEqual(r.project.slots['species.seasons.summer'].source, reviewed.slots['species.seasons.summer'].source);
  assert.equal(r.project.slots['species.seasons.summer.label'].text, 'HIGH SUMMER');
  assert.equal(r.findings.warnings.filter((w) => w.code === 'protected').length, 2);
  assert.equal(readFileSync(join(dir, 'parent.json'), 'utf8'), parentText, 'parent file unchanged');
  assert.equal(r.project.production.review['species.turnaround.front'].status, 'approved', 'the founder\'s review travels with the child');
});

test('every layout family: a register assignment scaffolds, fills and composes into a valid project', async () => {
  const families = layoutEntries().map((e) => e.key);
  assert.equal(families.length, 23);
  for (const key of families) {
    const a = lib.register.assignments.find((x) => layoutForAssignment(x)?.key === key && !lib.production.links[x.id]?.hold && !(lib.production.links[x.id]?.dependsOn ?? []).length);
    assert.ok(a, `an assignment for ${key}`);
    const subject = resolveSubject(lib, { assignment: a.id });
    const { template, project } = await startingSheet(lib, subject);
    const { job } = scaffoldJob({ subject, template, project });
    assert.deepEqual(validateJob(job), [], key);
    const dir = tmp();
    const full = await filledJob(job, dir);
    const r = await compose(full, dir);
    assert.deepEqual(validateProject(r.project, r.template), [], key);
    assert.equal(r.findings.missing.filter((m) => m.required).length, 0, key);
    assert.equal(`${r.template.id}@${r.template.revision}`, key);
    assert.equal(r.project.production.identity.assignment, a.id);
  }
});

test('context describes the sheet an agent is about to build', async () => {
  const s = resolveSubject(lib, { plan: 'BOT-023-species-study-r01' });
  const d = await describeSheet(lib, s);
  assert.equal(d.subject.plan.status, 'approved');
  assert.equal(d.family.key, 'botanical-study@1');
  assert.equal(d.panels.length, 21);
  assert.equal(d.panels.filter((p) => p.page === 'species').length, 14);
  assert.ok(d.standards.includes('design/visual-spec.md') && d.standards.includes('asset-foundry/README.md'));
  assert.equal(d.palette.length, 6);
  assert.ok(d.text.some((t) => t.slot === 'species.footer.status' && t.prompt));
  assert.match(resolveSubject(lib, { code: 'CH-01' }).error, /sheet assignments; name one/);
});

// ---------- command line ----------

test('the command line refuses with exit 1 and writes nothing; a run writes the project, findings and report', async () => {
  const dir = tmp();
  writeFileSync(join(dir, 'bad.json'), JSON.stringify({ ...BOT_JOB, approved: true }));
  const bad = spawnSync(process.execPath, [CLI, 'compose', join(dir, 'bad.json'), '--out', join(dir, 'bad-out')], { encoding: 'utf8' });
  assert.equal(bad.status, 1);
  assert.match(bad.stderr, /Refused; nothing was written/);
  assert.equal(existsSync(join(dir, 'bad-out')), false);
  const job = await filledJob(BOT_JOB, dir, { only: ['species.turnaround.front', 'species.turnaround.back'] });
  writeFileSync(join(dir, 'job.json'), JSON.stringify(job));
  execFileSync(process.execPath, [CLI, 'validate', join(dir, 'job.json')], { encoding: 'utf8', stdio: 'pipe' });
  const ok = spawnSync(process.execPath, [CLI, 'compose', join(dir, 'job.json'), '--out', join(dir, 'out'), '--actor', 'Codex'], { encoding: 'utf8' });
  assert.equal(ok.status, 0, ok.stderr);
  assert.match(ok.stderr, /Incomplete \(19 required panels without art\)/);
  const files = readdirSync(join(dir, 'out'));
  const projectFile = files.find((f) => f.endsWith('.wsh-studio.json'));
  assert.ok(projectFile && files.includes('findings.json') && files.includes('report.md'));
  const p = parseProject(readFileSync(join(dir, 'out', projectFile), 'utf8'));
  assert.equal(p.agent.actor, 'Codex');
  const f = JSON.parse(readFileSync(join(dir, 'out', 'findings.json'), 'utf8'));
  assert.equal(f.verdict.composition, 'incomplete');
  assert.equal(f.verdict.missingRequired, 19); // 21 required panels, 2 supplied
  assert.equal(f.verdict.visual, 'pending', 'compose alone never claims a browser check');
  assert.match(readFileSync(join(dir, 'out', 'report.md'), 'utf8'), /Artwork still needed/);
  const scaffold = spawnSync(process.execPath, [CLI, 'scaffold', 'UI-001-birth-entry'], { encoding: 'utf8' });
  assert.equal(scaffold.status, 0, scaffold.stderr);
  assert.equal(JSON.parse(scaffold.stdout).family, 'interface-states@1');
});
