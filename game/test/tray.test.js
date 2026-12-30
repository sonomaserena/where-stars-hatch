// The storybook tray (2.17 C): what's on its pages, how they fit, and that the single page and ordinary players never see it.
// In a real browser, with every tap and key: node tools/check-tray.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { LABELS, TABS, TITLES, changed, layout, moved, pageName, pagesOf, pageWith } from '../src/core/tray.js';
import { AVAILABLE, FACE } from '../src/core/dressing.js';
import { DRESSING, dressingShot, onScreen } from '../src/core/stage.js';

const read = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');

test('every choice is on a page once, by its own name, however few fit', () => {
  for (const per of [1, 3, 4, 8, Infinity]) {
    const pages = Object.values(pagesOf(per)).flat();
    for (const [part, keys] of Object.entries(AVAILABLE)) {
      assert.deepEqual(pages.filter(p => p.part === part).flatMap(p => p.keys), keys, part + ' by ' + per);
      for (const key of keys) assert.ok(LABELS[part][key], part + ' ' + key + ' has no name');
    }
  }
  assert.deepEqual([FACE.brow, FACE.freckles, FACE.beautyMark].map(x => Object.keys(x).length), [6, 5, 4]);
  assert.deepEqual(Object.values(TABS).flatMap(t => t.parts).sort(), Object.keys(TITLES).sort());
});

test('small phones, turned phones, tablets and big words each get a tray that fits', () => {
  const mode = (w, h, words) => layout({ w, h, words }).mode;
  assert.deepEqual([mode(320, 568), mode(390, 664), mode(390, 844), mode(844, 390), mode(834, 1194), mode(1440, 900), mode(195, 332), mode(390, 844, 1.6)], ['small', 'snug', 'tall', 'side', 'tall', 'side', 'list', 'list']);
  assert.equal(layout({ w: 320, h: 568 }).per, 1);
  for (const w of [360, 375, 390, 430]) assert.ok(layout({ w, h: 844 }).cols >= 3);
});

test('a new shape of screen keeps you at what you were looking at', () => {
  const big = pagesOf(4), one = pagesOf(1), look = { hair: 'locs' };
  const from = big.hair[pageWith(big.hair, 'hair', 'locs')];
  assert.deepEqual(one.hair[moved(from, one.hair, look)].keys, ['locs'], 'what you have on, when it was in sight');
  assert.deepEqual(one.hair[moved(from, one.hair, { hair: 'bob' })].keys, [from.keys[0]]);
  assert.equal(moved(null, one.hair, look), 0);
  assert.equal(pageName(big.you.find(p => p.part === 'beautyMark')), 'Beauty mark');
  assert.equal(pageName(one.hair[3]), 'Hair, Locs');
});

test('what changed is said once, by name', () => {
  const a = { skin: 'deep', hair: 'buns', haircolour: 'honey', outfit: 'default', brow: 'arched', freckles: 'none', beautyMark: 'none', name: 'Wren' };
  assert.equal(changed(a, { ...a, hair: 'puffs' }), 'Hair: Afro puffs.');
  assert.equal(changed(a, { ...a, freckles: 'bridge', name: 'Pip' }), 'Freckles: Nose bridge. Your name: Pip.');
  assert.equal(changed(a, a), '');
});

test('a spot in the nook is found on the screen, wherever the tray leaves you', () => {
  for (const [size, free] of [[[390, 664], { x: 0, y: 30, w: 390, h: 320 }], [[844, 390], { x: 0, y: 40, w: 490, h: 350 }]]) {
    const shot = dressingShot(size, free), at = onScreen(shot, size, shot.target);
    assert.ok(Math.abs(at.x - (free.x + free.w / 2)) < 0.01 && Math.abs(at.y - (free.y + free.h / 2)) < 0.01);
    const up = onScreen(shot, size, [DRESSING.at[0], DRESSING.look + 0.3, DRESSING.at[2]]); assert.ok(up.y < at.y && Math.abs(up.x - at.x) < 0.01);
  }
});

test('only the hosted Test room has the tray, and its pictures stay small', () => {
  const main = read('src/app/main.js');
  assert.match(main, /const tray = HOST === 'web' && nookShot \? createTray\(/);
  const files = readdirSync(new URL('../assets/dressing/', import.meta.url)), want = [...AVAILABLE.hair.flatMap(k => [`hair-${k}-front.webp`, `hair-${k}-back.webp`]), ...AVAILABLE.outfit.map(k => `outfit-${k}-front.webp`)];
  assert.deepEqual(files.sort(), want.sort());
  assert.ok(files.reduce((n, f) => n + statSync(new URL('../assets/dressing/' + f, import.meta.url)).size, 0) <= 512 * 1024);
});
