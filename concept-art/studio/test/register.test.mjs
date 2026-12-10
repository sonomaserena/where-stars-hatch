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
  assert.equal(st('T02-species-turnaround').stage, 'needs-correction', 'agent review and register both say needs correction');
  assert.match(st('T02-species-turnaround').next.text, /verdict is not recorded/, 'founder verdict pending is not reported as a correction decision');
  assert.equal(st('T01-species-turnaround').stage, 'awaiting-generation', 'approved r01 plan, no r01 output registered');
  assert.equal(R.dashboard(prod, ix, states).stages['art-approved'], 0, 'no founder art approval is recorded anywhere, so none is shown');
  assert.equal(planReview('# x\n\n## Generation and review record\n\n**Agent review** (x): `needs correction`. Founder artistic verdict: pending.\n').founder, 'pending');
});

test('the title-screen hold pauses all BRD assignments and blocks planning', () => {
  const brd = states.filter((s) => s.assignment.code.startsWith('BRD-'));
  assert.equal(brd.length, 6);
  for (const s of brd) {
    assert.equal(s.stage, 'paused', s.id);
    assert.equal(s.underlying, 'awaiting-generation', 'plans stay approved underneath the hold');
    assert.equal(R.planningAssignment(prod, ix, s).allowed, false);
  }
  assert.ok(prod.holds.every((h) => h.verified), 'hold wording still matches design/title-screen.md');
  const rec = R.recommend(prod, ix, states);
  assert.ok(!rec.pick.assignment.code.startsWith('BRD'));
  assert.ok(![...rec.alternatives, ...rec.founderActions].some((s) => s.assignment.code.startsWith('BRD')));
  assert.equal(rec.heldCount, 6);
});

test('recommendation explains itself and respects dependencies', () => {
  const rec = R.recommend(prod, ix, states);
  assert.ok(rec.pick && rec.reasons.length >= 2);
  assert.equal(rec.nextPlanning.id, 'T03-species-turnaround', 'first unstarted required assignment without registered art, in roadmap order');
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
  assert.equal(p.file, 'T03-species-turnaround-r01');
  for (const s of ['T03 Orchard Apple Tree', 'not a plan', 'coverage.json', 'Save the complete plan to main', prod.register.sha256.slice(0, 16)]) assert.ok(p.text.includes(s), s);
});

test('validation reports real discrepancies without rewriting records', () => {
  const v = prod.validation;
  assert.equal(v.counts.error, 0, JSON.stringify(v.issues.filter((i) => i.level === 'error'), null, 1));
  assert.ok(v.issues.some((i) => i.code === 'register-pointer' && i.subject.startsWith('BRD')), 'BRD plans exist but planPaths is empty');
  for (const i of v.issues) assert.ok(i.text && i.action, 'every issue explains itself and says what to do');
});

test('2D destinations never get a mesh record', () => {
  assert.equal(R.destinationOf('branding'), '2d');
  assert.equal(R.destinationOf('interface'), '2d');
  assert.equal(R.destinationOf('prop'), '3d');
});
