// The build plan (D-109): nothing in the blueprint is without a phase, and no link in the plan is broken.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const design = new URL('../../design/', import.meta.url), read = f => readFileSync(new URL(f, design), 'utf8'), plan = read('build-plan.md');
// the anchor GitHub gives a heading
const slug = h => h.trim().toLowerCase().replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[^\p{L}\p{N}\s_-]/gu, '').replace(/\s/g, '-');
const anchors = f => [...read(f).matchAll(/^#{1,6} (.+)$/gm)].map(m => slug(m[1]));

test('every part of the game design has a place in the build plan', () => {
  const lost = [...read('game-design.md').matchAll(/^#{3,4} (.+)$/gm)].map(m => m[1]).filter(h => !plan.includes(`game-design.md#${slug(h)})`));
  assert.deepEqual(lost, [], 'give each of these a row in design/build-plan.md ("Adding something new" says how)');
});

test('every link in the plan goes somewhere', () => {
  for (const [, file, hash] of plan.matchAll(/\]\(([^)#]+)(?:#([^)]+))?\)/g)) {
    assert.ok(existsSync(new URL(file, design)), file);
    if (hash) assert.ok(anchors(file).includes(hash), `${file}#${hash}`);
  }
});

test('every step has its own number, sits in its phase and carries a mark', () => {
  const seen = new Set(), marks = /\*\*(Done|To try|Partly built|Next|Planned|Idea)[.,]?\*\*/;
  for (const part of plan.split(/^## /m).filter(p => p.startsWith('Phase '))) {
    const phase = part.match(/^Phase (\d+)/)[1], rows = [...part.matchAll(/^\| (\d+)\.(\d+) \|.*\| (.*) \|$/gm)];
    assert.ok(rows.length, `Phase ${phase} has no steps`);
    for (const [, p, n, stands] of rows) {
      assert.equal(p, phase); assert.ok(!seen.has(`${p}.${n}`), `${p}.${n} is used twice`); seen.add(`${p}.${n}`);
      assert.ok(marks.test(stands) || /Serena's word/.test(stands), `${p}.${n} has no mark`);
    }
  }
});
