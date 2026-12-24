// The founder's recorded approvals (D-110): one yes to a finished sheet approves the exact pictures she saw, and nothing else.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { setRecordedApprovals, pictureKey, sheetApproval } from '../src/approvals.js';
import { approvalEntry, approvalInPlan } from '../tools/record-approval.mjs';
import { panels, panelBasis, setReview, readinessReview } from '../src/production.js';
import { updateSlot } from '../src/model.js';

const root = new URL('../../../', import.meta.url);
const record = JSON.parse(readFileSync(new URL('../approvals.json', import.meta.url)));
const template = { slots: ['a', 'b'].map((id) => ({ id, kind: 'image', required: true, box: { x: 0, y: 0, w: 10, h: 10 } })) };
const slot = (source) => ({ source, crop: { x: 0, y: 0, w: 100, h: 100 }, fit: 'cover', zoom: 1, offset: { x: 0, y: 0 }, rev: 2 });
const sheet = (id = 'X-1-overview-agent-1') => ({ id, revision: 1, asset: { plan: 'plans/X-1-overview-r01.md' }, sources: { s1: { sha256: 'a'.repeat(64), status: 'supplied' }, s2: { sha256: 'b'.repeat(64), status: 'supplied' }, s3: { sha256: 'c'.repeat(64), status: 'supplied' } },
  slots: { a: slot('s1'), b: slot('s2') }, history: [], production: { identity: { assignment: 'X-1-overview', subjects: ['X-1'] }, review: {} } });
const MD = '- **Founder artistic verdict: approved, December 24, 2026.** She said yes.\n- It is in the Studio\'s shared Projects as `X-1-overview-agent-1`.';
const status = (p) => panels(template, p).map((x) => x.status);
const use = (t) => { setRecordedApprovals({ sheets: [approvalEntry(sheet(), 'plans/X-1-overview-r01.md', MD)] }); t.after(() => setRecordedApprovals(null)); };

test('a recorded approval covers every panel, without writing anything into the project', (t) => {
  const p = sheet();
  assert.deepEqual(status(p), ['draft', 'draft']);
  use(t);
  const before = JSON.stringify(p);
  assert.deepEqual(status(p), ['approved', 'approved']);
  assert.equal(panelBasis(panels(template, p)[0]), 'recorded-approval');
  assert.ok(!readinessReview(template, p).blockers.some((b) => b.code === 'draft'));
  assert.equal(sheetApproval(p).date, '2026-12-24');
  assert.equal(JSON.stringify(p), before);
});

test('a changed picture is a draft again, and her own mark comes first', (t) => {
  use(t);
  let p = updateSlot(sheet(), 'a', { source: 's3' });
  assert.deepEqual(status(p), ['draft', 'approved']);
  assert.equal(panels(template, p)[0].review.stale, true);
  assert.deepEqual(status(updateSlot(sheet(), 'b', { zoom: 1.2 })), ['approved', 'draft']);
  p = setReview(sheet(), 'b', 'needs-changes', 'softer');
  assert.deepEqual(status(p), ['approved', 'needs-changes']);
});

test('another try at the same sheet stays a draft; a copy of the approved one does not', (t) => {
  use(t);
  const other = sheet('X-1-overview-early'); other.slots = { a: slot('s3'), b: slot('s1') };
  assert.deepEqual(status(other), ['draft', 'draft']);
  assert.equal(sheetApproval(other), null);
  assert.deepEqual(status(sheet('X-1-overview-copy')), ['approved', 'approved']);
  const elsewhere = sheet('Y'); elsewhere.production.identity.assignment = 'Y-1-overview';
  assert.deepEqual(status(elsewhere), ['draft', 'draft']);
});

test('nothing is recorded without her dated approval of that very project', () => {
  assert.equal(approvalInPlan(MD.replace('approved, December 24, 2026', 'waiting')), null);
  assert.throws(() => approvalEntry(sheet(), 'p', MD.replace('approved, December 24, 2026', 'waiting')), /does not record/);
  assert.throws(() => approvalEntry(sheet('X-1-overview-early'), 'p', MD), /She approved X-1-overview-agent-1/);
});

test('every approved sheet that names a shared project has its pictures recorded, and the reverse', () => {
  const dir = new URL('concept-art/engine/plans/', root), named = [];
  for (const f of readdirSync(dir).filter((x) => x.endsWith('.md'))) {
    const a = approvalInPlan(readFileSync(new URL(f, dir), 'utf8'));
    if (a) named.push(`${a.project} ${a.date}`);
  }
  assert.deepEqual(record.sheets.map((s) => `${s.project} ${s.date}`).sort(), named.sort(), 'after an approval, run concept-art/studio/tools/record-approval.mjs with the project she approved');
  for (const s of record.sheets) { assert.ok(existsSync(new URL(s.plan, root)), s.plan); assert.ok(Object.values(s.panels).every((k) => /^[0-9a-f]{20}\|/.test(k))); }
  assert.ok(pictureKey(sheet(), 'a'));
});
