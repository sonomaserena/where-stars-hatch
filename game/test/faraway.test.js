// The planet from far away (D-122): who's out on which night, how the stars stand, where you look from, and the pictures it's hung from.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { tonight, filesFor, lateOf, PASSING, moodOf, skyOf, nightOf, passing, eyeOpen, createLook, NEIGHBOURS, PASS, VIEW, WONDER, WONDERS, wonderAt } from '../src/core/faraway.js';
import { openFar, moonlight } from '../src/look/farPack.js';
import { CHOICES, chartsFor } from '../src/core/tryout.js';

const dir = new URL('../../assets/sky/garden/', import.meta.url), LIST = JSON.parse(readFileSync(new URL('files.json', dir))), shapes = new URL('../../assets/sky/shapes/', import.meta.url), read = k => new Uint8Array(readFileSync(new URL(k + '.bin', shapes)));
const day = i => new Date(2027, 0, 1 + i, 19), ELEMENTS = ['fire', 'earth', 'air', 'water'];
test('everybody has a turn as the near one, and the same evening is always the same night', () => {
  const eight = Array.from({ length: 8 }, (_, i) => tonight({ date: day(i) }).big); assert.deepEqual([...eight].sort(), [...NEIGHBOURS].sort());
  assert.equal(nightOf(new Date(2027, 0, 5, 18)), nightOf(new Date(2027, 0, 6, 2)), 'past midnight is still that night'); assert.deepEqual(tonight({ date: day(3) }), tonight({ date: new Date(2027, 0, 4, 23, 50) }));
});
test('a year of nights: two small ones who aren’t the near one, one passer at most, and some nights all asleep', () => {
  const year = Array.from({ length: 365 }, (_, i) => tonight({ date: day(i) })), share = f => year.filter(f).length / 365;
  for (const n of year) { assert.equal(new Set([n.big, ...n.small]).size, 3); if (n.asleep) { assert.equal(n.passing, 'nothing'); assert.equal(n.opens, false); assert.equal(n.mood, 'asleep'); } for (const s of ['spring', 'summer', 'autumn', 'winter']) for (const f of filesFor(n, s)) assert.ok(LIST[f], f); }
  const asleep = share(n => n.asleep), post = share(n => n.passing === 'post'), comet = share(n => n.passing === 'comet'); assert.ok(asleep > 0.1 && asleep < 0.24, asleep); assert.ok(post > 0.22 && post < 0.45, post); assert.ok(comet > 0.07 && comet < 0.22, comet);
});
test('the stars stand by the closest contact, and one that needs a birth time only when there’s no other', () => {
  const lon = o => Object.fromEntries(['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto'].map((p, i) => [p, o[p] ?? 0.1 + i]));
  const pair = (gap, known = true) => { const a = { timeKnown: known, lon: { sun: 10 } }, b = { timeKnown: known, lon: { sun: 10 + gap } }; return { a: { ...a, lon: { ...lon({}), ...Object.fromEntries(Object.keys(lon({})).map(k => [k, 10])) } }, b: { ...b, lon: Object.fromEntries(Object.keys(lon({})).map(k => [k, 10 + gap])) } }; };
  assert.equal(moodOf(pair(1)), 'leaning'); assert.equal(moodOf(pair(179)), 'across'); assert.equal(moodOf(pair(91)), 'back'); assert.equal(moodOf(pair(121)), 'easy'); assert.equal(moodOf(pair(60.5)), 'turns'); assert.equal(moodOf(null), 'easy');
  const p = pair(20, false); p.b.lon.moon = 10 + 90.01; p.b.lon.sun = 10 + 122; assert.equal(moodOf(p), 'easy', 'the Moon’s contact is closer, but nobody knows her hour');
});
test('the wool takes the pair’s two colours, whichever order they come in', () => {
  for (const a of ELEMENTS) for (const b of ELEMENTS) { const k = skyOf(null, { a, b }); assert.equal(k, skyOf(null, { a: b, b: a })); assert.ok(LIST[k], k); }
  const { charts } = chartsFor({ family: 'fox', coatA: 'earth', coatB: 'fire' }); assert.ok(LIST[skyOf(charts)]);
});
test('the Test room can ask for any of it', () => {
  for (const [v] of CHOICES.neighbour[1]) if (v) assert.equal(tonight({ date: day(1), ask: { neighbour: v } }).big, v);
  for (const [v] of CHOICES.pair[1]) if (v) assert.equal(tonight({ date: day(1), ask: { mood: v, sleep: 'eye' } }).mood, v);
  for (const [v] of CHOICES.passing[1]) if (v) assert.equal(tonight({ date: day(1), ask: { passing: v, sleep: 'eye' } }).passing, v);
  assert.equal(tonight({ date: day(1), ask: { sleep: 'asleep' } }).asleep, true); assert.equal(tonight({ date: day(1), ask: { sleep: 'eye' } }).opens, true); assert.ok(CHOICES.place[1].some(([v]) => v === 'faraway'));
});
test('what passes crosses once, takes its time in the middle, and leaves a long gap', () => {
  assert.equal(passing(0), null); assert.ok(passing(PASS.first + 0.1) < -0.9); assert.ok(Math.abs(passing(PASS.first + PASS.long / 2)) < 0.01); assert.equal(passing(PASS.first + PASS.long + 1), null); let last = -2; for (let t = PASS.first; t < PASS.first + PASS.long; t += 0.5) { const p = passing(t); assert.ok(p >= last); last = p; }
  assert.equal(eyeOpen(3), false); assert.equal(eyeOpen(13), true); assert.equal(eyeOpen(30), false);
});
test('one small wonder at a time, with quiet between, and the sleepy nights wake nobody (D-142)', () => {
  assert.equal(wonderAt(5, tonight({ date: day(1) })), null, 'the view draws back first'); assert.ok(Math.max(...Object.values(WONDERS)) < WONDER.every - 5);
  for (let i = 0; i < 60; i++) { const plan = tonight({ date: day(i) }), kinds = new Set(); for (let t = 0; t < 400; t += 0.5) { const w = wonderAt(t, plan); if (w) kinds.add(w.kind); } assert.ok(kinds.has('thread') && (kinds.has('star') || kinds.has('shower')));
    if (plan.asleep) assert.deepEqual([...kinds].sort(), ['star', 'thread']); else { assert.equal(kinds.has(plan.passing), plan.passing !== 'nothing'); assert.equal(kinds.has('wake'), plan.opens); } }
  for (const [v] of CHOICES.wonder[1]) if (v) assert.equal(wonderAt(WONDER.first + 1, tonight({ date: day(1), ask: { wonder: v, sleep: 'eye' } })).kind, v);
});
test('the whole painting always fits, it settles as the cloud parts, and there is nothing to turn it with', () => {
  const L = createLook(), half = Math.tan(VIEW.fov * Math.PI / 360); for (const a of [0.42, 0.5, 0.75, 1.8]) { L.resize(a); L.reset(1.16); const near = L.far; L.step(9); assert.ok(L.far > near); assert.ok(2 * L.far * half >= VIEW.tall - 1e-9 && 2 * L.far * half * a >= VIEW.wide - 1e-9, a); }
  assert.deepEqual(Object.keys(L).sort(), ['far', 'reset', 'resize', 'step']); const app = readFileSync(new URL('../src/app/faraway.js', import.meta.url), 'utf8'); assert.ok(!/pointer(down|move)|wheel/.test(app));
});
test('every file is the one on the list, and any night there could be has a picture of everybody in it', () => {
  for (const [k, [file, sha]] of Object.entries(LIST)) { const b = readFileSync(new URL(file, dir)); assert.equal(createHash('sha256').update(b).digest('hex'), sha, k); }
  const { files, pics } = JSON.parse(readFileSync(new URL('pieces.json', dir)));
  for (const season of ['spring', 'summer', 'autumn', 'winter']) for (const neighbour of NEIGHBOURS) for (const sleep of ['eye', 'asleep']) for (const mood of ['leaning', 'across', 'back', 'easy', 'turns']) for (const pass of PASSING) {
    const plan = tonight({ date: day(3), ask: { neighbour, sleep, mood, passing: pass } }), names = filesFor(plan, season), L = lateOf(plan); for (const n of names) assert.ok(LIST[n], n);
    // whatever's hung has to have been asked for
    for (const f of ['sewn', 'home-' + season, plan.big, ...plan.small, 'moon', 'astronaut', 'stars' + (plan.asleep ? '' : '-' + plan.mood), ...(plan.passing === 'nothing' ? [] : [plan.passing])]) { assert.ok(files[f + L], f + L); for (const g of files[f + L]) if (g.pic) assert.ok(names.includes('pic-' + g.pic), g.pic); }
    const kB = names.reduce((s, n) => s + readFileSync(new URL(LIST[n][0], dir)).length, 0) / 1024; assert.ok(kB < 2500, kB + ' kB on ' + season + ' ' + neighbour); }
  for (const [k, p] of Object.entries(pics)) { assert.ok(LIST['pic-' + k], k); assert.ok(p.at.every(Number.isFinite)); assert.equal(p.at.length, 3 * (p.many ? p.many * 4 : p.grid[0] * p.grid[1]), k); }
  for (const [k, G] of Object.entries(files)) for (const [i, g] of G.entries()) assert.ok(g.on < i, k);
});
test('everything the view asks the engine for is handed to it', () => {
  // the game hands over only the parts of PlayCanvas it names. One left out makes no fuss: the astronaut and the stars just don't come (D-142)
  const drawn = readFileSync(new URL('../src/render/faraway.js', import.meta.url), 'utf8'), src = readFileSync(new URL('../src/render/playcanvas.js', import.meta.url), 'utf8'), at = src.indexOf('fine = {'), handed = src.slice(at, src.indexOf('}', at)); assert.ok(at > 0);
  for (const [, name] of drawn.matchAll(/\bpc\.(\w+)/g)) assert.match(handed, new RegExp('\\b' + name + '\\b'), name);
});
test('the garden rests while the clouds are shut, and always comes back', () => {
  const src = readFileSync(new URL('../src/render/faraway.js', import.meta.url), 'utf8'); assert.match(src, /drop\(\); camera\.enabled = false/); assert.match(src, /if \(!up\) camera\.enabled = true/);
  assert.ok(!/castShadows: true|'light'|exposure/.test(src), 'pictures need no light of their own');
});
test('the shapes the pictures are taken from still open', () => {
  for (const f of readdirSync(shapes)) { if (f.startsWith('home') && f !== 'home-winter.bin') continue; const P = openFar(read(f.slice(0, -4))), groups = P.groups(); assert.ok(groups.length, f);
    for (const [i, g] of groups.entries()) { assert.ok(g.on < i, f); for (const p of g.pieces) { const m = p.mesh(); assert.ok(m.positions.every(Number.isFinite) && m.indices.every(j => j < m.positions.length / 3), f); } for (const l of g.lots) assert.ok(l.spots.every(Number.isFinite), f); } }
});
test('the Moon’s dark side goes dark and what stands on her doesn’t', () => {
  const P = openFar(read('moon')), side = (how, x, out) => { let s = 0, n = 0; for (const p of P.groups(how)[0].pieces) { const m = p.mesh(); for (let v = 0; v < m.positions.length / 3; v++) { const [a, b, c] = m.positions.subarray(v * 3, v * 3 + 3), r = Math.hypot(a, b, c); if (out ? r > 1.2 : r < 1.13 && a * x > 0.4 && c > 0.2) { s += m.colors[v * 4]; n++; } } } return s / n; };
  const full = { phase: [1, true] }, thin = { phase: [0.1, true] }; assert.ok(side(thin, -1) < side(full, -1) * 0.6); assert.ok(side(thin, -1) < side(thin, 1) * 0.8, 'a young Moon is lit on one side'); assert.equal(side(thin, 0, true), side(full, 0, true));
  const plain = P.groups()[0].lots.reduce((n, l) => n + l.spots.length, 0), split = P.groups({ phase: [0.5, true] })[0].lots.reduce((n, l) => n + l.spots.length, 0); assert.equal(plain, split, 'nothing on her is lost'); assert.equal(moonlight(1, true).shade([0, 0, 1]), 1);
});
