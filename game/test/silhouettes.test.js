// Look Closer's growth silhouettes (D-031): each family's own line, never another family's.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { silhouette, STAGES } from '../src/core/silhouettes.js';
import { rugMesh } from '../src/core/props.js';

const FAMILIES = ['bunny', 'fox', 'bear', 'axolotl'];
const shapes = svg => svg.replace(/ data-family="\w+"/, '');

test('every family has its own Hatchling, Budling and Bloom, and no two families share one', () => {
  for (const stage of STAGES) {
    const seen = new Set(FAMILIES.map(f => shapes(silhouette(f, stage))));
    assert.equal(seen.size, 4, stage + ': four different outlines');
  }
  for (const f of FAMILIES) {
    const [h, b, w] = STAGES.map(s => silhouette(f, s));
    assert.notEqual(h, b); assert.notEqual(b, w);
    assert.match(h, new RegExp(`data-family="${f}" data-stage="hatchling"`));
  }
});

test('they grow by the design’s height targets, and only the Bloom has full wings', () => {
  const scale = svg => +svg.match(/scale\(([\d.]+)\)/)[1];
  for (const f of FAMILIES) {
    const [h, b, w] = STAGES.map(s => scale(silhouette(f, s)));
    assert.ok(Math.abs(b / h - 1.25) < 1e-9 && Math.abs(w / h - 1.5) < 1e-9, f);
    assert.ok(silhouette(f, 'bloom').length > silhouette(f, 'budling').length, f + ': wings');
    assert.doesNotMatch(silhouette(f, 'hatchling'), /<g opacity="\.55"><[a-z]/, f + ': no wings yet');
  }
});

test('the stage rug is a closed felt disc with a stitched edge', () => {
  const m = rugMesh();
  assert.ok(m.indices.length > 0 && m.positions.length % 3 === 0);
  let r = 0; for (let i = 0; i < m.positions.length; i += 3) r = Math.max(r, Math.hypot(m.positions[i], m.positions[i + 2]));
  assert.ok(r > 0.5 && r < 0.6, 'about a metre across: ' + r);
});
