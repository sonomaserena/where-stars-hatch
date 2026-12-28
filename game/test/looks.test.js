// The look ledger (D-078): no companion's model changes without someone going back to its approved art.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { FAMILIES, BUDLINGS } from '../src/core/creatures.js';

const root = new URL('../../', import.meta.url), { looks } = JSON.parse(readFileSync(new URL('design/looks.json', root)));

test('every companion in the game is in the look ledger, with the model it was judged on', () => {
  for (const [stage, all] of [['hatchling', FAMILIES], ['budling', BUDLINGS]]) for (const [family, spec] of Object.entries(all)) {
    const e = looks.find(l => l.id === `${family}-${stage}`);
    assert.ok(e, `design/looks.json has no ${family}-${stage}`);
    assert.equal(e.sha256, spec.sha256, `${e.id} has a new model: put it beside its art (asset-foundry/folkcraft-flow) and update its entry`);
  }
});

test('every entry names art that exists, and only Serena’s own words make a match', () => {
  assert.equal(new Set(looks.map(l => l.id)).size, looks.length);
  for (const e of looks) {
    for (const k of ['model', 'target', 'newer', 'motion']) if (e[k]) assert.ok(existsSync(new URL(e[k], root)), `${e.id} ${k}: ${e[k]}`);
    assert.ok(['matches', 'drifted', 'unchecked'].includes(e.state) && e.note, e.id);
    if (e.state === 'matches') assert.match(e.note, /Serena.*20\d\d.*[“"]/, `${e.id} needs her words and the date`);
  }
});

test('every resident with a body of their own is in the ledger, with the file the game carries', () => {
  const built = readFileSync(new URL('game/build.mjs', root), 'utf8'), all = [...built.matchAll(/\['(?:light\/)?([\w-]+)\.glb', '([0-9a-f]{64})'\]/g)].filter(m => existsSync(new URL(`assets/residents/${m[1]}.glb`, root)));
  assert.ok(all.length);
  for (const [, id, sha] of all) assert.equal(looks.find(l => l.id === id)?.sha256, sha, `${id} has a new model: put it beside its art and update its entry`);
});
