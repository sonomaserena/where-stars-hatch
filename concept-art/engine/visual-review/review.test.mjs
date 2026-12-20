import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {reviewGate,searchReferences} from './review.mjs';
const get = p => JSON.parse(readFileSync(new URL(p,import.meta.url),'utf8'));
const fixture=()=>get('calibration.json');
const result=(edit)=>{ const c=fixture(); edit(c); return reviewGate(c); };
test('actual calibration passes only as calibration',()=>assert.deepEqual(reviewGate(fixture()),{status:'calibration-pass',errors:[]}));
test('calibration cannot masquerade as production',()=>assert.equal(result(c=>c.kind='production').status,'hold'));
test('a production packet needs every planned panel',()=>{
  const c=fixture(); c.kind='production';
  c.plan={assignment:'synthetic',path:'plans/synthetic-r01.md',commit:'a'.repeat(40),status:'approved',requiredPanels:['top','side']};
  c.rubric.panels={result:'pass',note:'checked against the guide'};
  c.panelEvidence={top:{result:'pass',note:'uncropped'},side:{result:'pass',note:'uncropped'}};
  assert.equal(reviewGate(c).status,'ready-for-founder-review');
  delete c.panelEvidence.side; assert.equal(reviewGate(c).status,'hold');
});
test('limits corrections and requires visual inspection of every attempt',()=>{
  assert.equal(result(c=>c.attempts[0].viewed=false).status,'hold');
  const r=result(c=>{c.attempts=[...c.attempts,...c.attempts];});
  assert.match(r.errors.join(' '),/Budget/);
});
test('references must be pinned and opened',()=>assert.equal(result(c=>c.references[0].viewed=false).status,'hold'));
test('different reviewer and exact output are required',()=>{
  assert.equal(result(c=>c.independent.reviewer='momo').status,'hold');
  assert.equal(result(c=>c.independent.sha256=c.attempts[0].sha256).status,'hold');
  assert.equal(result(c=>c.independent.viewed=false).status,'hold');
});
test('broken lineage and unresolved review cannot advance',()=>{
  assert.equal(result(c=>c.attempts[1].parent='b'.repeat(64)).status,'hold');
  assert.equal(result(c=>c.rubric.structure.result='hold').status,'hold');
});
test('does not own founder acceptance or technical readiness',()=>assert.equal(result(c=>c.founderAccepted=true).status,'hold'));
test('reference search uses actual register and does not treat G04 as accepted',()=>{
  const anchors=get('references.json'), reg=get('../../../design/asset-register.json');
  assert.equal(searchReferences(anchors,reg,'meadow grass')[0].id,'G01-patch-study');
  const reed=searchReferences(anchors,reg,'G04'); assert.ok(reed.some(x=>x.id==='VEG'));
  assert.ok(reed.every(x=>x.authority!=='founder-accepted-art'));
});
