// The Herbal's copy (D-068): every planet line is the kind it says it is, and the contact and ring lines read right.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { HERBAL, BOND } from '../src/core/content.js';

const plants = Object.values(HERBAL.plants);
const OLD = 'In the old herbals,';

test('a plant has a margin line exactly when it has a planet', () => {
  for (const p of plants) {
    assert.equal(Boolean(p.herbal), Boolean(p.planet), p.title);
    if (p.planet) assert.ok(p.planet in BOND.tale.temperament, p.title + ': ' + p.planet);
    assert.ok(!['uranus', 'neptune', 'pluto'].includes(p.planet), p.title);
  }
});

test('only checked attributions speak as the old herbals', () => {
  for (const p of plants.filter(p => p.planet)) {
    if (p.kind === 'herbal' || p.kind === 'borrowed') assert.ok(p.herbal.startsWith(OLD), p.title);
    else if (p.kind === 'house') assert.ok(p.herbal.startsWith('The old herbals never met') && p.herbal.includes('In this garden'), p.title);
    else if (p.kind === 'reported') assert.ok(p.herbal.startsWith('The old herbals give') && !p.herbal.includes(OLD), p.title);
    else assert.fail(p.title + ' has no kind');
  }
});

test('every page has its naturalist lines and a way to fill it', () => {
  for (const p of plants) {
    for (const k of ['title', 'id', 'place', 'when', 'note']) assert.ok(p[k], `${p.title} ${k}`);
    assert.ok(p.sketch || p.piece, p.title);
    if (p.margin) assert.ok(p.margin.who && p.margin.line, p.title);
  }
  for (const p of plants.filter(p => /^BOT-02[1-6]$/.test(p.id))) assert.ok(p.sketch && !p.piece, p.title + ' is sketched, not picked');
});

test('contact line: whose planet first, the distance, the real term last', () => {
  assert.equal(HERBAL.contact('Ada’s Venus', 'Rio’s Moon', 'trine'),
    'Ada’s Venus and Rio’s Moon sit a third of the way round, an easy distance for getting along. Astrologers call this a trine.');
  assert.equal(HERBAL.contact('Rio’s Saturn', 'Ada’s Sun', 'opposition'),
    'Rio’s Saturn and Ada’s Sun sit across the table from each other. Astrologers call this an opposition.');
  for (const a of ['conjunction', 'sextile', 'square', 'trine', 'opposition']) assert.ok(!HERBAL.contact('A', 'B', a).includes('undefined'), a);
});

test('tree rings', () => {
  assert.equal(HERBAL.rings(0), 'One pale ring, still filling in.');
  assert.equal(HERBAL.rings(1), 'One ring, and a pale one still filling in.');
  assert.equal(HERBAL.rings(3), 'Three rings, and a pale one still filling in.');
  assert.equal(HERBAL.rings(14), '14 rings, and a pale one still filling in.');
});
