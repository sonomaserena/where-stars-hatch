// M4a production model: register linkage, stages from evidence only, holds, recommendation, planning prompt,
// validation. Runs against the real repository records, so a register change that breaks a rule shows here.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildAll } from '../tools/build-library.mjs';
import { planReview } from '../tools/build-production.mjs';
import * as R from '../src/register.js';

const here = (p) => new URL(p, import.meta.url);
const files = await buildAll();
const lib = JSON.parse(files['library/index.json']);
const prod = JSON.parse(files['library/production.json']);
prod.register = lib.register;
const ix = R.indexes(prod);
const states = R.allStates(prod, ix);
const st = (id) => states.find((s) => s.id === id);
const register = JSON.parse(readFileSync(here('../../../design/asset-register.json')));

test('generated indexes are current and the register copy is verbatim', () => {
  for (const [f, text] of Object.entries(files)) assert.equal(readFileSync(here('../' + f), 'utf8'), text, `${f} is stale: run tools/build-library.mjs`);
  assert.deepEqual(lib.register.assets, register.assets);
  assert.deepEqual(lib.register.assignments, register.sheetAssignments);
  assert.deepEqual(lib.register.collections, register.collections);
});

test('every register assignment has exactly one state, and counts add up', () => {
  assert.equal(states.length, register.sheetAssignments.length);
  const d = R.dashboard(prod, ix, states);
  assert.equal(Object.values(d.stages).reduce((a, b) => a + b, 0), states.length);
  assert.equal(d.assignments.required + d.assignments.optional + d.assignments.conditional, states.length);
  assert.equal(d.identities.total, register.assets.length);
});

test('stages come from recorded evidence only', () => {
  const willow = st('T02-species-turnaround');
  assert.equal(willow.stage, 'art-approved');
  assert.equal(willow.review.founder, 'approved');
  assert.deepEqual(willow.output, ["concept-art/environment/T02-species-turnaround-r01-corrected.png", "concept-art/environment/T02-species-turnaround-r01-branch-and-palette.png"], 'only the corrected pair is approved');
  assert.ok(!willow.foundry.some((f) => f.gates?.accept === 'pass'), 'concept art does not clear Foundry acceptance');
  const cloud = st('T01-species-turnaround');
  assert.equal(cloud.stage, 'art-approved');
  assert.equal(cloud.review.founder, 'approved');
  assert.deepEqual(cloud.output, ['concept-art/environment/T01-species-turnaround-r01.png'], 'only the fresh r01 is production concept art');
  const orchard = st('T03-species-turnaround');
  assert.equal(orchard.stage, 'art-approved');
  assert.equal(orchard.review.founder, 'approved');
  assert.equal(orchard.plan.status, 'retrospective', 'art acceptance must not approve a plan for generation');
  assert.deepEqual(orchard.output, ['concept-art/environment/T03-species-turnaround-r01.png']);
  assert.equal(planReview('# x\n\n## Generation and review record\n\n**Agent review** (x): `needs correction`. Founder artistic verdict: pending.\n').founder, 'pending');
});

test('the six founder-approved title-screen concepts retain the revised plans and ten original pages', () => {
  const brd = states.filter((s) => s.assignment.code.startsWith('BRD-'));
  const pageCounts = {
    'BRD-001-wordmark': 1, 'BRD-001-emblem-icons': 1,
    'BRD-002-bedroom-composition': 1, 'BRD-002-modular-layers': 3,
    'BRD-003-responsive-menu': 2, 'BRD-002-atmosphere-transition': 2
  };
  assert.equal(brd.length, 6);
  for (const s of brd) {
    assert.equal(s.stage, 'art-approved', s.id);
    assert.equal(s.underlying, 'art-approved');
    assert.equal(s.review.founder, 'approved');
    assert.equal(s.plan.id, s.id + '-r02', 'new founder direction is current');
    assert.equal(s.plans.find(p => p.id === s.id + '-r01').status, 'superseded');
    assert.equal(s.output.length, pageCounts[s.id]);
    assert.deepEqual([...s.output].sort(), [...s.assignment.referencePaths].sort());
    assert.ok(s.output.every(p => p.startsWith('concept-art/branding/' + s.id + '-r01')), 'original delivered page labels preserved');
    assert.equal(s.hold, null);
  }
  assert.equal(new Set(brd.flatMap(s => s.output)).size, 10);
  assert.ok(!prod.holds.some((h) => h.id === 'title-screen-04b'));
  assert.ok(prod.holds.every((h) => h.verified));
});

test('the five accepted Book of Two Stars assignments link exactly eight original pages', () => {
  const ui = states.filter(s => ['UI-001', 'UI-002'].includes(s.assignment.code));
  const counts = {'UI-001-birth-entry': 2, 'UI-001-chart-confirmation': 2,
    'UI-001-responsive-accessibility': 2, 'UI-001-guide-illustration': 1, 'UI-002-celestial-icons': 1};
  assert.equal(ui.length, 5);
  for (const s of ui) {
    assert.equal(s.stage, 'art-approved', s.id);
    assert.equal(s.review.founder, 'approved');
    assert.equal(s.plan.status, 'retrospective');
    assert.equal(s.output.length, counts[s.id]);
    assert.deepEqual([...s.output].sort(), [...s.assignment.referencePaths].sort());
    assert.equal(s.destination, '2d');
  }
  assert.equal(new Set(ui.flatMap(s => s.output)).size, 8);
});

test('the founder-approved dressing, hatching and quilt studies link all eight exact pages', () => {
  const pages = [];
  for (const id of ['FUR-018-getting-dressed-scene', 'UI-003-getting-dressed', 'CH-13-egg-answers', 'PRP-033-petal-quilt']) {
    const sheet = st(id);
    assert.equal(sheet.plan.status, 'approved', id);
    assert.equal(sheet.stage, 'art-approved', id);
    assert.equal(sheet.review.founder, 'approved', id);
    assert.equal(sheet.output.length, 2, id);
    assert.deepEqual([...sheet.output].sort(), [...sheet.assignment.referencePaths].sort(), id);
    for (const path of sheet.output) {
      const art = lib.artwork.find(a => a.path === path);
      assert.ok(art, path + ' is registered');
      assert.match(art.dhash, /^[0-9a-f]{16}$/);
      assert.ok(art.registerRefs.some(r => r.kind === 'assignment' && r.id === id), path);
    }
    pages.push(...sheet.output);
  }
  assert.equal(new Set(pages).size, 8);
});

test('nine newly accepted Starpost studies link exactly ten original pages', () => {
  const ids = ["PRP-023-mailbox-function","PRP-024-book-and-interface","PRP-029-fold-and-flight","PRP-030-bottle-function","COL-043-overview","COL-044-overview","COL-045-overview","COL-046-overview","CH-03-delivery-motion"];
  const pages = [];
  for (const id of ids) {
    const s = st(id);
    assert.equal(s.stage, 'art-approved', id);
    assert.equal(s.review.founder, 'approved');
    assert.equal(s.plan.status, 'retrospective');
    assert.equal(s.output.length, id === 'PRP-024-book-and-interface' ? 2 : 1);
    assert.deepEqual([...s.output].sort(), [...s.assignment.referencePaths].sort());
    pages.push(...s.output);
  }
  assert.equal(new Set(pages).size, 10);
  assert.equal(st('PRP-024-starpost-system').stage, 'art-approved');
  assert.equal(st('COL-047-overview').stage, 'art-approved');
});

test('six accepted Midnight Railway studies link six original pages', () => {
  const ids = ["PRP-031-locomotive-turnaround","PRP-032-carriage-turnaround","ARC-015-track-modules","ARC-016-portal-construction","ARC-017-route-composition","ARC-017-encounter-states"];
  const pages = [];
  for (const id of ids) {
    const s = st(id);
    assert.equal(s.stage, 'art-approved', id);
    assert.equal(s.review.founder, 'approved');
    assert.equal(s.plan.status, 'retrospective');
    assert.equal(s.output.length, 1);
    assert.deepEqual(s.output, s.assignment.referencePaths);
    pages.push(...s.output);
  }
  assert.equal(new Set(pages).size, 6);
});

test('ten accepted world dressing and atmosphere studies link ten original pages', () => {
  const ids = ["COL-027-overview","COL-028-overview","COL-028-overlay-comparison","LGT-001-phase-comparison","LGT-002-atmosphere","COL-029-overview","COL-030-overview","FX-008-particle-study","SKY-001-sky-comparison","SKY-002-symbolic-gardens"];
  const pages = [];
  for (const id of ids) {
    const s = st(id);
    assert.equal(s.stage, 'art-approved', id);
    assert.equal(s.review.founder, 'approved');
    assert.equal(s.plan.status, 'retrospective');
    assert.equal(s.output.length, 1);
    assert.deepEqual(s.output, s.assignment.referencePaths);
    pages.push(...s.output);
  }
  assert.equal(new Set(pages).size, 10);
});

test('recommendation explains itself and respects dependencies', () => {
  const rec = R.recommend(prod, ix, states);
  const pending = states.filter(s => s.assignment.requirement === 'required' &&
    s.stage !== 'art-approved' && s.stage !== 'paused' && s.blockedBy.length === 0);
  if (pending.length) {
    assert.ok(rec.pick && rec.reasons.length >= 2);
    assert.ok(pending.some(s => s.id === rec.pick.id));
  } else {
    assert.equal(rec.pick, null, 'completed required queue has no recommendation');
    assert.deepEqual(rec.alternatives, []);
    assert.deepEqual(rec.founderActions, []);
  }
  const eligible = states.filter((s) => s.stage === 'not-started' && s.next.action !== 'verify-reference' &&
    s.blockedBy.length === 0 && s.assignment.requirement === 'required');
  assert.equal(rec.nextPlanning?.id, eligible[0]?.id, 'first actionable unstarted required assignment in register order');
  for (const code of ['T04','T05','T06']) {
    const s = st(code + '-species-turnaround');
    assert.ok(s.plans.some((p) => p.id === code + '-species-turnaround-r01'));
    assert.notEqual(rec.nextPlanning?.id, s.id, 'a saved plan stays out of the unstarted queue');
  }
  assert.ok(st('ARC-001-furnished').blockedBy.includes('ARC-001-blueprint'));
  assert.ok(!rec.alternatives.some((s) => s.blockedBy.length));
});

test('search finds names, aliases, display names and assignments', () => {
  assert.deepEqual(R.searchAssets(ix, 'fox hatch').map((a) => a.id), ['CH-04:Hatchling']);
  assert.equal(R.searchAssets(ix, 'T03')[0].id, 'T03');
  assert.ok(R.searchAssets(ix, 'emberheart').some((a) => a.id === 'CH-34'));
  assert.ok(R.searchAssets(ix, 'species-turnaround').length >= 6, 'assignment ids are searchable');
});

test('planning assignment carries identity, coverage and the gate, and says it is not a plan', () => {
  const p = R.planningAssignment(prod, ix, st('T03-species-turnaround'), { today: '2026-12-10' });
  assert.equal(p.allowed, true);
  assert.equal(p.file, 'T03-species-turnaround-r02', 'a new plan must never overwrite the accepted r01 evidence');
  for (const s of ['T03 Orchard Apple Tree', 'not a plan', 'coverage.json', 'Save the complete plan to main', prod.register.sha256.slice(0, 16)]) assert.ok(p.text.includes(s), s);
});

test('validation reports real discrepancies without rewriting records', () => {
  const v = prod.validation;
  assert.equal(v.counts.error, 0, JSON.stringify(v.issues.filter((i) => i.level === 'error'), null, 1));
  assert.ok(v.issues.some((i) => i.code === 'register-pointer' && i.subject.startsWith('BRD')), 'historical superseded BRD plans remain discoverable without being active pointers');
  for (const i of v.issues) assert.ok(i.text && i.action, 'every issue explains itself and says what to do');
});

test('2D destinations never get a mesh record', () => {
  assert.equal(R.destinationOf('branding'), '2d');
  assert.equal(R.destinationOf('interface'), '2d');
  assert.equal(R.destinationOf('prop'), '3d');
});

test('T07 accepted evergreen links exactly the one original Pilcrow page', () => {
  const spruce = st('T07-species-turnaround');
  assert.equal(spruce.stage, 'art-approved');
  assert.equal(spruce.review.founder, 'approved');
  assert.deepEqual(spruce.output, ['concept-art/environment/T07-species-turnaround-r01.png']);
  assert.deepEqual(spruce.assignment.referencePaths, spruce.output);
  for (const id of ['COL-001-overview', 'COL-026-overview']) assert.ok(!st(id).assignment.subjects.includes('T07'));
});
