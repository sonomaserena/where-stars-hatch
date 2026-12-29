// The player's new body (D-148): the game's copy of its colours, and who gets to see it.
import { wearHair, dyeHair, hollowFor } from '../src/render/player-hair.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as YOU from '../src/core/you.js';
import { SKIN_TONES } from '../src/look/textileRegistry.js';
import { FACES } from '../src/core/acting.js';
import { YOU as PAGE } from '../src/core/content.js';
import { tryoutGarden, cleanChoices } from '../src/core/tryout.js';
import { createGame } from '../src/core/game.js';
import { pick } from '../src/core/movement.js';
import { v } from '../src/core/math.js';

test('the game wears the same skin and wool as the character file', () => {
  const c = JSON.parse(readFileSync(new URL('../../experiments/felt-player/player.json', import.meta.url)));
  assert.deepEqual(YOU.TONE, c.skin.tone);
  assert.deepEqual(YOU.LOOKS, c.looks);
});


test('all eight approved skins are there, in the sheet’s order, each darker than the last', () => {
  assert.deepEqual(YOU.SKINS.map(s => s.label), SKIN_TONES.map(([label]) => label)); assert.equal(new Set(YOU.SKINS.map(s => s.key)).size, 8);
  assert.equal(YOU.SKINS[0].tone, YOU.TONE); assert.ok(YOU.SKINS.every(s => s.tone.length === 3 && s.tone.every(x => x > 0 && x < 1)));
  const light = YOU.SKINS.map(s => 0.3 * s.tone[0] + 0.59 * s.tone[1] + 0.11 * s.tone[2]); for (let i = 1; i < 8; i++) assert.ok(light[i] < light[i - 1], YOU.SKINS[i].label);
  assert.equal(YOU.toneOf('deep'), YOU.SKINS[7].tone); for (const stale of [undefined, '', 'gone', 3]) assert.equal(YOU.toneOf(stale), YOU.TONE);
});

const turned = q => 2 * Math.acos(Math.min(1, Math.abs(q[3]))) * 180 / Math.PI;
test('either hand closes from open to a grip, one the mirror of the other', () => {
  for (const side of ['.L', '.R']) {
    const open = YOU.handPose(side, 0), shut = YOU.handPose(side, 1); assert.deepEqual(Object.keys(shut), ['Fingers' + side, 'Thumb' + side]);
    for (const n in open) { assert.ok(turned(open[n]) < 1e-6); assert.ok(turned(shut[n]) > 25 && turned(shut[n]) <= 88, n); assert.ok(Math.abs(Math.hypot(...YOU.handPose(side, 0.4)[n]) - 1) < 1e-3); }
  }
  const L = YOU.handPose('.L', 1), R = YOU.handPose('.R', 1);
  for (const n of ['Fingers', 'Thumb']) { const [x, y, z, w] = R[n + '.R']; assert.deepEqual(L[n + '.L'], [x, -y, -z, w]); }
});
test('the fist opens every time it lets go, then leaves the hand to the clips', () => {
  const bone = {}, state = {}; let k = 0;
  const run = (holding, s) => { let wrote; for (let i = 0; i < s * 60; i++) { k = YOU.closing(k, holding, 1 / 60); wrote = YOU.handTurn(state, '.R', k); if (wrote) Object.assign(bone, wrote); } return wrote; };
  assert.equal(run(false, 0.1), null, 'nothing is written before the first apple');
  for (let i = 0; i < 4; i++) {
    run(true, 1.5); assert.deepEqual(bone, YOU.handPose('.R', 1));
    assert.equal(run(false, 1.5), null); for (const n in bone) assert.ok(turned(bone[n]) < 1e-6, n + ' stuck');
  }
  run(true, 0.2); run(false, 1.5); for (const n in bone) assert.ok(turned(bone[n]) < 1e-6, 'let go half way');
});
test('the hand closes at the same speed at 30, 60 and 120 frames a second', () => {
  const after = (fps, s) => { let k = 0; for (let i = 0; i < Math.round(fps * s); i++) k = YOU.closing(k, true, 1 / fps); return k; };
  for (const s of [0.1, 0.3, 0.6]) for (const fps of [30, 120]) assert.ok(Math.abs(after(fps, s) - after(60, s)) < 1e-9);
  assert.equal(after(60, 2), 1);
});
test('the Test room can hold your hand open, closed or repeating, and otherwise the evening decides', () => {
  assert.equal(YOU.holdsApple('', 'apple', 0), true); assert.equal(YOU.holdsApple(undefined, null, 0), false);
  assert.equal(YOU.holdsApple('open', 'apple', 0), false); assert.equal(YOU.holdsApple('hold', null, 0), true);
  assert.deepEqual([0, 2, 3, 4.5].map(t => YOU.holdsApple('repeat', null, t)), [true, true, false, true]);
});

test('coming back from your page picks up a movement where it was left', () => {
  const d = { Idle: 2, Sit: 1.5 };
  assert.equal(YOU.partWay({ current: 'Idle', time: 5 }, d, YOU.ONCE), 0.5);
  assert.ok(YOU.partWay({ current: 'Sit', time: 40 }, d, YOU.ONCE) > 0.99, 'sat down stays sat down');
  assert.equal(YOU.partWay({ current: '', time: 0 }, d, YOU.ONCE), 0);
});
test('every face a tap brings is one the game knows', () => {
  assert.equal(new Set(YOU.MOODS.map(m => m[0])).size, 6);
  for (const [face, seconds, clip] of YOU.MOODS) { assert.ok(FACES[face], face); assert.ok(seconds > 0 || clip); }
});
test('your page is only what can be seen', () => {
  const words = JSON.stringify(PAGE);
  assert.doesNotMatch(words, /born|birth|chart|\bsun\b|\bmoon\b|rising|level|score|\d|edit|rename/i);
  const main = readFileSync(new URL('../src/app/main.js', import.meta.url), 'utf8'), at = main.indexOf('function playerNotes()'), notes = main.slice(at, main.indexOf('\n}', at));
  assert.ok(at > 0); assert.doesNotMatch(notes, /garden|birth|chart|TRY|input|button/i);
});
test('you can be tapped squarely, and near your edges anything else under the finger comes first', () => {
  const { garden } = tryoutGarden(cleanChoices({ place: 'orchard', season: 'autumn' })), g = createGame({ garden, season: 'autumn', start: 'orchard' });
  const f = g.update(1 / 30, { x: 0, y: 0 }), mine = g.targets().filter(t => t.id === 'player'); assert.equal(mine.length, 2);
  const ray = { o: f.camera.pos, d: v.norm(v.sub(mine[0].centre, f.camera.pos)) };
  assert.equal(pick(ray, mine).id, 'player');
  const edge = { ...mine[0], centre: v.add(mine[0].centre, v.mul(v.norm(v.cross(ray.d, [0.3, 1, 0.2])), mine[0].radius * 0.85)) };
  assert.equal(pick(ray, [edge]).id, 'player');
  const behind = { id: 'frog', centre: v.add(mine[0].centre, v.mul(ray.d, 3)), radius: 0.3 };
  for (const l of [[...mine, behind], [behind, ...mine]]) assert.equal(pick(ray, l).id, 'player', 'nobody can see what is right behind you');
  for (const l of [[edge, behind], [behind, edge]]) assert.equal(pick(ray, l).id, 'frog');
  const nearer = { ...behind, centre: v.sub(mine[0].centre, v.mul(ray.d, 1)) };
  for (const l of [[...mine, nearer], [nearer, ...mine]]) assert.equal(pick(ray, l).id, 'frog');
  const wide = { ...mine[0], centre: v.add(mine[0].centre, v.mul(v.norm(v.cross(ray.d, [0.3, 1, 0.2])), mine[0].radius + 0.05)) };
  assert.equal(pick(ray, [wide]), null, 'nothing to spare round you');
  g.player.mode = 'planting'; assert.ok(!g.targets().some(t => t.id === 'player'));
  const egg = createGame({ garden: tryoutGarden(cleanChoices({ age: 'egg' })).garden }); egg.update(1 / 30, { x: 0, y: 0 }); assert.ok(!egg.targets().some(t => t.id === 'player'));
});
test('your model has every shape your faces ask for', () => {
  const b = readFileSync(new URL('../../assets/residents/player.glb', import.meta.url)), has = new Set(JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12))).meshes.flatMap(m => m.extras?.targetNames || []));
  const shape = { browUp: 'up', browUpL: 'up', browWorry: 'worry', browWorryR: 'worry' }, turns = ['pitch', 'yaw', 'roll'];
  for (const [face] of YOU.MOODS) for (const k in FACES[face]) assert.ok(turns.includes(k) || has.has(shape[k] || k), `${face} ${k}`);
});

const glb = name => { const b = readFileSync(new URL('../../assets/residents/' + name, import.meta.url)), n = b.readUInt32LE(12); return JSON.parse(b.subarray(20, 20 + n)); };
test('only the hair being worn is asked for, and the buns are the fallback (D-166)', () => {
  assert.deepEqual(YOU.filesFor('nonsense'), YOU.filesFor('buns'));
  assert.deepEqual(YOU.filesFor(undefined), YOU.filesFor('buns'));
  for (const { key } of YOU.HAIR) assert.deepEqual(YOU.filesFor(key), ['resident-player-bare', 'felt-grain', 'draco-js', 'draco-wasm', 'player-scalp-skin', 'player-hair-' + key]);
  const build = readFileSync(new URL('../build.mjs', import.meta.url), 'utf8'); for (const h of YOU.HAIR) for (const f of YOU.filesFor(h.key)) assert.ok(build.includes(`'${f}'`), f);
  assert.equal(YOU.hairColourOf('nonsense').key, 'honey'); assert.ok(YOU.hairColourOf('honey').asMade);
  for (const h of YOU.HAIR) assert.ok(PAGE.hair[h.key]); assert.equal(new Set(Object.values(PAGE.hair)).size, YOU.HAIR.length);
});
test('the body for the new styles is yours without the buns: same bones, movements, clothes and face', () => {
  const own = glb('player.glb'), bare = glb('player-bare.glb'), kinds = g => g.meshes.map(m => [m.name, ...m.primitives.map(p => g.materials[p.material].name)]);
  assert.deepEqual(bare.nodes.map(n => [n.name, n.translation]), own.nodes.map(n => [n.name, n.translation])); assert.deepEqual(bare.animations.map(a => a.name), own.animations.map(a => a.name));
  assert.deepEqual(kinds(bare), kinds(own).map(m => m.filter(x => x !== 'Hair yarn')));
  for (const s of ['afro', 'puffs', 'cornrows', 'crop', 'curls', 'waves', 'straight', 'bob']) assert.deepEqual(glb(`player-hair-${s}.glb`).materials.map(m => m.name), ['Hair yarn', 'Loose wool']);
  for (const s of ['fade', 'shaved']) assert.deepEqual(glb(`player-hair-${s}.glb`).materials.map(m => m.name), ['Hair yarn', 'Fuzz.1 Hair yarn', 'Loose wool'], 'clipped wool, which thins to skin');
  for (const s of ['locs', 'braids']) { const g = glb(`player-hair-${s}.glb`); assert.deepEqual(g.materials.map(m => m.name), ['Hair yarn', 'Loose wool', 'Thread']); assert.equal(g.skins[0].joints.length, 34, 'eleven places round the head, three marks each'); }
});
test('each of the first three hair colours is darker than the last, and dark hair stays well below Deep skin', () => {
  const lum = c => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2], l = YOU.HAIR_COLOURS.map(c => lum(c.yarn)); assert.ok(l[0] > l[1] && l[1] > l[2]);
  for (const c of YOU.HAIR_COLOURS) assert.ok(lum(c.brow) < 0.5 * lum(YOU.toneOf('deep').map(x => x ** 2.2)), c.key);
});
test('the two clipped styles cost no more than the crop', () => {
  const cost = s => { const g = glb(`light/player-hair-${s}.glb`), size = n => readFileSync(new URL(`../../assets/residents/light/player-hair-${s}${n}`, import.meta.url)).length; return [g.meshes.flatMap(m => m.primitives).reduce((t, p) => t + g.accessors[p.indices].count / 3, 0), size('.glb') + size('-shade.bin')]; }, crop = cost('crop');
  for (const s of ['fade', 'shaved']) cost(s).forEach((x, i) => assert.ok(x <= crop[i], `${s} ${x}, crop ${crop[i]}`));
});
test('CH-11’s dyes and Crimson are all here, their brows are darker than their yarn, and a pale dye leans the gaps without making them shallower', () => {
  assert.equal(YOU.HAIR.length, 13); assert.deepEqual(YOU.HAIR_COLOURS.map(c => c.key), ['honey', 'dark-brown', 'natural-black', 'auburn', 'honey-blonde', 'silver', 'lilac', 'rose', 'crimson']);
  assert.deepEqual(YOU.HAIR_COLOURS.slice(0, 3).map(c => c.yarn), [[0.93, 0.50, 0.28], [0.235, 0.121, 0.074], [0.092, 0.090, 0.096]]);
  const lum = c => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2], brown = [0.56, 0.44, 0.34];
  for (const c of YOU.HAIR_COLOURS) { assert.ok(lum(c.brow) < 0.45 * lum(c.yarn), c.key); assert.ok(Math.abs(lum(hollowFor(brown, c.shade)) - lum(brown)) < 1e-9); }
  assert.equal(hollowFor(brown, undefined), brown, 'the first three keep the gaps they were accepted with');
});
test('a new dye on a style is only that dye, even after the game has swapped the hair’s pieces for new ones', () => {
  class Color { constructor(r, g, b) { Object.assign(this, { r, g, b }); } }
  const m = { name: 'Hair yarn', diffuse: new Color(1, 1, 1), sheen: new Color(0, 0, 0), update() {} }, render = { entity: { name: 'Hair braids' }, meshInstances: [{ material: m }] }, hair = { findComponents: () => [render] };
  wearHair({ dress() {} }, { findByName: () => ({ addChild() {} }) }, { instantiateRenderEntity: () => hair });
  const dye = key => { dyeHair({ Color }, hair, YOU.hairColourOf(key)); return [m.diffuse, m.sheen].flatMap(c => [c.r, c.g, c.b]); };
  const black = dye('natural-black'); render.meshInstances = [{ material: m }]; dye('dark-brown'); assert.deepEqual(dye('natural-black'), black);
});
