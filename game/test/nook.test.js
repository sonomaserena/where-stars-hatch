// Where you get dressed (2.17, checkpoint B): the camera, what's cleared out of its way, the window, the face, and one change at a time
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DRESSING, dressingShot } from '../src/core/stage.js';
import { clearOfYou, roundPane, PAIR } from '../src/render/nook.js';
import { playerFace, browLine, dots, faceOf, freckleTone, markTone, restyle, stitches, STYLES } from '../src/render/player-face.js';
import { createSwap, together } from '../src/app/swap.js';
import { createNook, dresser } from '../src/app/nook.js';
import { createDressing } from '../src/app/dressing.js';
import { dressingSnapshot } from '../src/app/hair-snapshot.js';
import { cottagePack } from '../src/look/cottagePack.js';
import { THINGS } from '../src/look/cottageHouse.js';
import { EVERYTHING, BROWS, readDressing } from '../src/core/dressing.js';
import { actor } from '../src/render/acting.js';
import { dyeHair } from '../src/render/player-hair.js';
import * as pc from 'playcanvas';
import { SKINS, hairColourOf } from '../src/core/you.js';

const file = p => new Uint8Array(readFileSync(new URL('../../assets/' + p, import.meta.url))), later = () => { let ok, no; const p = new Promise((a, b) => { ok = a; no = b; }); return { p, ok, no }; };
const pack = cottagePack(file('cottage/garden/cottage.bin')); pack.inside(file('cottage/garden/cottage-inside.bin'));
// where a spot in the house lands on the screen, in pixels from the top left
function seen(s, [W, H], p) {
  const sub = (a, b) => a.map((x, i) => x - b[i]), dot = (a, b) => a.reduce((n, x, i) => n + x * b[i], 0), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], norm = a => a.map(x => x / Math.hypot(...a));
  const f = norm(sub(s.target, s.pos)), r = norm(cross(f, [0, 1, 0])), u = cross(r, f), d = sub(p, s.pos), k = H / 2 / Math.tan(s.fov * Math.PI / 360) / dot(d, f); return [W / 2 * (1 + s.shift[0]) + dot(d, r) * k, H / 2 * (1 - s.shift[1]) - dot(d, u) * k];
}
const A = 31 * Math.PI / 180, inGlass = ([u, y]) => [u * Math.cos(A) + 3.85 * Math.sin(A), y, -u * Math.sin(A) + 3.85 * Math.cos(A)];

test('all of you, your shoes and both stars above the tallest hair, on every phone', () => {
  const [x, , z] = DRESSING.at, tallest = 1.93;      // the full Afro
  for (const [screen, free] of [[[360, 800], { x: 0, y: 0, w: 360, h: 480 }], [[320, 568], { x: 0, y: 0, w: 320, h: 320 }], [[390, 844], { x: 0, y: 0, w: 390, h: 520 }], [[1280, 800], { x: 0, y: 0, w: 800, h: 800 }], [[360, 800]]]) {
    const s = dressingShot(screen, free), box = free || { x: 0, y: 0, w: screen[0], h: screen[1] }, crown = seen(s, screen, [x, tallest, z])[1], shoes = seen(s, screen, [x - 0.12, 0, z - 0.22])[1];
    assert.ok(shoes < box.y + box.h && crown > box.y, screen + ': cut off');
    for (const star of PAIR) { const [px, py] = seen(s, screen, inGlass(star)); assert.ok(py < crown && py > box.y + 4 && px > box.x && px < box.x + box.w, screen + ': a star behind the hair or off the picture'); }
    const near = dressingShot(screen, free, 1), chin = seen(near, screen, [x, 0.93, z])[1], brow = seen(near, screen, [x, 1.42, z])[1]; assert.ok(brow > box.y && chin < box.y + box.h && near.fov < s.fov); assert.deepEqual(near.pos, s.pos);
  }
  assert.ok(PAIR.every(([u, y]) => u < -0.05 && y > 1.5), 'both in one upper pane');
  assert.ok(Math.hypot(PAIR[0][0] - PAIR[1][0], PAIR[0][1] - PAIR[1][1]) > PAIR[0][2] + PAIR[1][2] - 0.01, 'two stars, not one');
});

test('what stands between you and the camera goes whole, and the rug, stairs and cupboard stay', () => {
  const t = 29 * Math.PI / 180, box = (along, y, first) => { const c = [along * Math.sin(t), y, along * Math.cos(t)], P = []; for (const [a, b] of [[0, 0], [0.4, 0], [0, 0.4]]) P.push(c[0] + a * Math.sin(t), c[1] + b, c[2] + a * Math.cos(t)); return { P, I: [first, first + 1, first + 2] }; };
  const pouf = box(0.9, 0.1, 0), rug = box(1.6, 0.02, 3), both = { positions: [...pouf.P, ...rug.P], indices: [...pouf.I, ...rug.I] };
  assert.deepEqual(clearOfYou(both), rug.I);
  let kept = 0, gone = 0; for (const k of THINGS) { const d = pack.part('things-' + k, 0); if (!d) continue; const keep = clearOfYou(d), P = d.positions; kept += keep.length; gone += d.indices.length - keep.length;
    for (let i = 0; i < keep.length; i++) { const v = keep[i] * 3, w = P[v] * Math.sin(t) + P[v + 2] * Math.cos(t), u = P[v] * Math.cos(t) - P[v + 2] * Math.sin(t); if (Math.abs(u) < 0.5 && P[v + 1] > 0.06 && P[v + 1] < 2) assert.ok(w > 1.9, k + ' stands in front of you'); } }
  assert.ok(kept > 1000 && gone > 1000);
});

test('the round window lends its own glass, and only its own', () => {
  const pane = roundPane(pack.part('glass', 0)), xs = pane.pos.filter((_, i) => i % 3 === 0), ys = pane.pos.filter((_, i) => i % 3 === 1);
  assert.ok(pane.idx.length >= 30 && Math.min(...xs) > 1 && Math.min(...ys) > 0.6 && Math.max(...ys) < 2.3); assert.equal(roundPane({ positions: [0, 0, 0, 1, 0, 0, 0, 1, 0], indices: [0, 1, 2] }), null);
});

const face = faceOf(file('residents/player-scalp-skin.bin'));
test('freckles and the beauty mark lie on the face, clear of the eyes and smile', () => {
  for (const kind of [...EVERYTHING.freckles, ...EVERYTHING.beautyMark]) {
    const list = dots(kind), { pos, nor, idx } = stitches(list, face); assert.ok(pos.every(Number.isFinite) && nor.every(Number.isFinite) && idx.length === list.length * 90 && list.length <= 34);
    for (let i = 0; i < pos.length; i += 3) assert.ok(Math.abs(pos[i + 2] - face(pos[i], pos[i + 1]).z) < 0.008, 'one floats');
    for (const [x, y, r] of list) { assert.ok(Math.hypot((Math.abs(x) - 0.166) / 0.036, (y - 0.271) / 0.068) > 1 + r / 0.036, 'on an eye'); assert.ok(Math.hypot(x / 0.075, (y - 0.134) / 0.04) > 1, 'on the smile'); }
  }
  const [[x, y]] = dots('underEye'); assert.ok(x > 0.166 && y < 0.271 - 0.05, 'beneath the outer eye, on the right as somebody looks at you');
  assert.deepEqual(dots('none'), []);
  for (const key of EVERYTHING.beautyMark.slice(1)) {
    assert.equal(dots(key).length, 1);
    const [[mx, my, mr]] = dots(key);
    for (const pattern of EVERYTHING.freckles) for (const [fx, fy, fr] of dots(pattern))
      assert.ok(Math.hypot(fx - mx, fy - my) > fr + mr, 'a freckle under the beauty mark');
  }
  const centre = key => dots(key).filter(([x]) => Math.abs(x) < 0.083).length;
  assert.ok(centre('bridge') > centre('dense') && centre('bridge') > dots('bridge').length / 2);
  assert.ok(dots('dusting').length < dots('scatter').length && dots('scatter').length < dots('dense').length);
});
test('freckles show on all eight skins', () => {
  const light = c => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  for (const { key, tone } of SKINS) { assert.ok(light(freckleTone(tone)) < 0.62 * light(tone), key); assert.ok(light(markTone(tone)) < light(freckleTone(tone)) * 0.6, key); assert.ok(freckleTone(tone).every((x, i) => x < tone[i])); }
});
test('six brows from the one she was made with, level with each other and lying on the face', () => {
  assert.deepEqual(Object.keys(STYLES), BROWS);
  const made = []; for (let i = 0; i <= 20; i++) for (const up of [-0.012, 0, 0.012]) { const t = i / 10 - 1, x = 0.178 + t * 0.055, y = 0.436 + 0.018 * (1 - t * t) + up; made.push([x, y, face(x, y).z + 0.01]); }
  const line = browLine(made), of = name => made.map(p => restyle(p, line, STYLES[name], face)), tall = pts => { const mid = pts.slice(30, 33).map(p => p[1]); return Math.max(...mid) - Math.min(...mid); }, bow = pts => pts[31][1] - (pts[1][1] + pts[61][1]) / 2, high = pts => pts.reduce((n, p) => n + p[1], 0) / pts.length;
  const [arched, straight, thick, rounded, angled, tapered] = BROWS.map(of); assert.ok(bow(arched) > 0.017 && bow(straight) < 0.004 && bow(straight) >= 0 && tall(thick) > 1.6 * tall(arched)); assert.ok(Math.abs(high(arched) - high(straight)) < 0.002 && Math.abs(high(arched) - high(thick)) < 0.002);
  assert.ok(tall(rounded) > tall(arched) && tall(rounded) < tall(thick));
  assert.ok(angled[37][1] > angled[31][1] && angled[37][1] > angled[43][1]);
  assert.ok(tall(tapered) < tall(arched) && tapered[2][1] - tapered[0][1] > tapered[62][1] - tapered[60][1]);
  for (const pts of [arched, straight, thick, rounded, angled, tapered]) for (const p of pts) { const off = p[2] - face(p[0], p[1]).z; assert.ok(off > 0.005 && off < 0.02, 'it floats or sinks'); }
  assert.ok(STYLES.straight.flat < STYLES.arched.flat);
});

const LOOK = { skin: 'brown', hair: 'buns', haircolour: 'honey', outfit: 'default', brow: 'arched', freckles: 'none', beautyMark: 'none' };
test('A, then B, then A again: only the last tap counts and nothing is left over', async () => {
  const asked = {}, worn = [], dropped = [], s = createSwap({ on: LOOK, worn: l => worn.push(l.hair), prepare: look => (asked[look.hair] = later()).p.then(() => ({ wear: () => true, drop: () => dropped.push(look.hair) })) });
  const a = s.want({ ...LOOK, hair: 'afro' }), b = s.want({ ...LOOK, hair: 'bob' }), back = s.want(LOOK); asked.bob.ok(); asked.afro.ok();
  assert.deepEqual(await Promise.all([a, b, back]), ['overtaken', 'overtaken', 'on']); assert.deepEqual([worn, dropped.sort(), s.on, s.waiting], [[], ['afro', 'bob'], LOOK, false]);
});
test('a change that fails leaves everything as it was, and one overtaken fails quietly', async () => {
  let no = true; const s = createSwap({ on: LOOK, prepare: async l => { if (no) throw new Error('offline'); return { wear: () => true, drop() {} }; } });
  await assert.rejects(s.want({ ...LOOK, hair: 'afro' }), /offline/); assert.deepEqual([s.on, s.wish], [LOOK, LOOK]);
  const slow = s.want({ ...LOOK, hair: 'afro' }); no = false; const next = s.want({ ...LOOK, hair: 'bob' }); assert.deepEqual([await slow, await next, s.on.hair], ['overtaken', 'on', 'bob']);
  const drops = []; await assert.rejects(together([Promise.resolve({ drop: () => drops.push('hair') }), Promise.reject(new Error('no clothes'))]), /no clothes/); assert.deepEqual(drops, ['hair']);
});
test('hair and clothes go on together or not at all, then the dye, brows and face over them', async () => {
  const did = [], piece = (n, ok = true) => ({ wear: () => (did.push(n), ok), drop: () => did.push('drop ' + n) }), player = { skinKey: 'brown', readyHair: async (b, c) => piece('hair ' + b), readyOutfit: async () => { if (player.torn) throw new Error('torn'); return piece('clothes'); }, dyeHair: () => did.push('dye'), applyFace: l => did.push('face ' + l.brow), retint: () => did.push('skin') };
  const make = dresser({ player, fetchFile: async k => k, original: null }), next = { ...LOOK, hair: 'afro', outfit: 'star-hoodie', brow: 'thick' };
  const ready = await make(next, LOOK); assert.deepEqual(did, []); assert.equal(ready.wear(), true); assert.deepEqual(did, ['hair player-hair-afro', 'clothes', 'dye', 'face thick']); assert.equal(player.style, 'afro');
  did.length = 0; player.torn = true; await assert.rejects(make(next, LOOK), /torn/); assert.deepEqual(did, ['drop hair player-hair-afro']);
});

// the nook with a pretend room and doll, and the real rules behind it
function room({ failing = false, still = true } = {}) {
  globalThis.innerWidth = 360; globalThis.innerHeight = 800;
  const log = [], g = { birth: { a: { name: 'Rowan' } }, dressing: { status: 'draft', look: { ...LOOK, name: 'Rowan' }, tab: 'you', page: 0 } }, gates = {}, state = { failing, saves: true, still };
  const piece = { wear: () => true, drop: () => log.push('dropped') }, player = { skinKey: 'brown', set() {}, play() {}, live(dt, o) { state.act = o.act; }, hold(arm, k) { state.held = [Object.keys(arm)[0], k]; }, readyHair: b => (gates[b] ||= later()).p.then(() => piece), readyOutfit: async () => piece, dyeHair() {}, applyFace() {}, retint() { log.push('skin'); } };
  const scene = { lit: true, open() {}, light() {}, pair(on) { this.lit = on; log.push('pair ' + on); }, dispose: () => log.push('disposed') }, R = { nook: () => (log.push('scene'), scene), room: { show: on => log.push('room ' + on), light() {} }, air() {}, setCamera(...a) { log.shot = a; }, under() {} };
  let step = null; const tray = { problem: (k, again) => { log.push('problem ' + k); state.again = again; } };
  const nook = createNook({ open: async () => { log.push('open'); if (state.failing) throw new Error('offline'); return { R, player, house: { step() {}, lamps: [] }, stars: ['#fff', '#eee'], fetchFile: async k => k, original: file('residents/player-scalp-skin.bin') }; }, draw: f => { step = f; }, reduced: () => state.still, shadows: async () => {}, tray });
  const dressing = createDressing({ garden: () => g, save: () => ({ ok: state.saves }), lasting: () => true, begin: () => { log.push('begin'); return Promise.resolve(); }, view: nook.view, win: {}, doc: null }); nook.serve(dressing); return { nook, dressing, g, log, gates, state, step: (dt = 1 / 60) => { state.held = null; step(dt); return state.held; } };
}
const beat = () => new Promise(r => setTimeout(r, 5));
test('I’m ready, pressed twice in the middle of a change: one evening, in the last whole look', async () => {
  const quiet = console.error; const { nook, dressing, g, log, gates, step } = room(); dressing.enter('return'); await beat(); assert.equal(nook.phase, 'dressing'); step();
  assert.ok(await nook.choose({ skin: 'deep' })); assert.equal(g.dressing.look.skin, 'deep');
  const slow = nook.choose({ hair: 'afro' }); await beat(); assert.equal(g.dressing.look.hair, 'buns', 'saved before it was on');
  assert.ok(nook.ready()); assert.equal(nook.ready(), false); gates['player-hair-afro'].ok(); assert.equal(await slow, false);
  assert.deepEqual([g.dressing.status, g.dressing.look.hair, g.dressing.look.skin], ['ready', 'buns', 'deep']); assert.deepEqual(log.filter(x => /begin|pair|settled|dropped/.test(x)), ['problem settled', 'pair false', 'begin', 'dropped']);
  step(); nook.close(); nook.close(); assert.deepEqual(log.filter(x => /scene|disposed|room/.test(x)), ['scene', 'room true', 'disposed', 'room false']); console.error = quiet;
});
test('if ready isn’t kept you’re still there, with the stars still in the window', async () => {
  const { nook, dressing, log, state } = room(); dressing.enter('return'); await beat(); state.saves = false; assert.equal(nook.ready(), false); assert.deepEqual([nook.phase, nook.lit, log.includes('begin')], ['dressing', true, false]);
  state.saves = true; assert.ok(nook.ready()); assert.equal(nook.lit, false);
});
test('a nook that couldn’t open can be asked for again', async () => {
  const quiet = console.error; console.error = () => {}; const { nook, dressing, log, state } = room({ failing: true }); dressing.enter('return'); await beat(); assert.equal(nook.phase, 'shut'); assert.ok(log.includes('problem open'));
  state.failing = false; await state.again(); console.error = quiet; assert.equal(nook.phase, 'dressing'); assert.equal(log.filter(x => x === 'scene').length, 1);
});
test('Surprise me and then Undo bring back the same look, saved both times', async () => {
  const { nook, dressing, g, gates } = room(); dressing.enter('return'); await beat(); const was = { ...g.dressing.look }; for (const k of ['afro', 'fade', 'crop', 'shaved', 'buns']) (gates['player-hair-' + k] ||= later()).ok();
  assert.ok(await nook.surprise(() => 0.5)); assert.notDeepEqual(g.dressing.look, was); assert.ok(await nook.undo()); assert.deepEqual(g.dressing.look, was);
});

test('the normal hosted opening is enabled, and Test room snapshots still use their own garden', () => {
  for (const q of ['', '?snap=hair', '?dressing=1', '?snap=outfit']) assert.equal(dressingSnapshot(q), null);
  const { dressing, choices } = dressingSnapshot('?snap=dressing&hair=afro&skin=deep&brow=thick&freckles=1'); assert.deepEqual(readDressing(dressing), dressing); assert.deepEqual([dressing.look.hair, dressing.look.freckles, dressing.look.beautyMark, choices.age], ['afro', 'scatter', 'none', 'egg']); assert.throws(() => dressingSnapshot('?snap=dressing&brow=bushy'));
  const main = readFileSync(new URL('../src/app/main.js', import.meta.url), 'utf8');
  assert.match(main, /const nookShot = TEST_ROOM && HOST === 'web' && !snapshot && dressingSnapshot\(/); assert.match(main, /const rehearsing = HOST === 'web' && !nookShot && TRY\?\.dressing;/); assert.match(main, /dressUp = canOpenDressing\(HOST, !!TRY, !!\(nookShot \|\| dressTest\)\);/); assert.match(main, /const nook = HOST === 'web' && dressUp \? createNook/); assert.match(main, /const store = TRY \? createStore\(rehearsing \? localBackend\(globalThis\.sessionStorage\) : null\) : ownStore;/); assert.match(main, /view: nook\?\.view/);
  assert.equal(main.match(/R\.start\(/g).length, 1); assert.equal(main.match(/= createRenderer\(/g).length, 1);
});

test('the nook applies each named feature independently and keeps it at Ready', async () => {
  const { nook, dressing, g } = room();
  dressing.enter('return'); await beat();
  const look = dressingSnapshot('?snap=dressing&brow=angled&freckles=bridge&mark=mouth').dressing.look;
  for (const key of ['brow', 'freckles', 'beautyMark']) assert.ok(await nook.choose({ [key]: look[key] }));
  assert.ok(await nook.choose({ beautyMark: 'none' }));
  assert.equal(nook.wearing.freckles, 'bridge');
  assert.ok(await nook.undo());
  assert.ok(nook.ready());
  assert.deepEqual(g.dressing, { status: 'ready', look: { ...LOOK, brow: 'angled', freckles: 'bridge', beautyMark: 'mouth', name: 'Rowan' } });
});

test('restyling wool and thread keeps the dye and live expression weights', () => {
  // Positions and dye share each vertex. Exercise both writers in the order used by the nook.
  const parts = Object.fromEntries(['Head', 'Smile', 'Mouth', 'Brow.L', 'Brow.R', 'Brow thread.L', 'Brow thread.R'].map(name => {
    const entity = new pc.Entity(name);
    entity.render = { entity, meshInstances: [] };
    return [name, entity];
  }));
  const body = { findByName: name => parts[name], findComponents: () => Object.values(parts).map(e => e.render) };
  const samples = [];
  for (const e of Object.values(parts).filter(e => e.name.startsWith('Brow'))) {
    const side = e.name.endsWith('L') ? 1 : -1, weights = {};
    const data = new Float32Array([-1, 0, 1].flatMap(t => [side * (0.178 + t * 0.055), 0.454 - 0.018 * t * t, 0.3, 1, 1, 1]));
    const elements = [pc.SEMANTIC_POSITION, pc.SEMANTIC_COLOR].map((name, i) => ({ name, dataType: pc.TYPE_FLOAT32, offset: 12 * i, stride: 24 }));
    const vertexBuffer = { numVertices: 3, format: { elements }, lock: () => data.buffer, unlock() {} };
    const targets = ['up', 'down', 'worry', 'flat'].map(name => ({ name }));
    e.render.meshInstances.push({ mesh: { vertexBuffer }, material: {}, morphInstance: { morph: { targets }, setWeight: (k, v) => { weights[k] = v; } } });
    samples.push({ weights, data });
  }
  const acts = actor(body, pc), apply = playerFace(null, body, null, acts);
  for (const [i, brow] of BROWS.entries()) {
    const dye = hairColourOf(i % 2 ? 'honey' : 'natural-black');
    dyeHair(pc, body, dye);
    apply({ ...LOOK, brow }, SKINS.at(-1).tone, file('residents/player-scalp-skin.bin'));
    acts.move({ browUpL: 0.2, browDownR: 0.3, browWorryL: 0.4, browFlatR: 0.5 }, 0, 0, true);
    for (const [j, { data, weights }] of samples.entries()) {
      assert.deepEqual(data.slice(3, 6), new Float32Array(dye.brow));
      assert.deepEqual(weights, j % 2 ? { up: 0, down: 0.3, worry: 0, flat: STYLES[brow].flat / 2 } : { up: 0.2, down: 0, worry: 0.4, flat: 0 });
    }
  }
});
test('turning a page while hair is on its way neither loses the hair nor asks for it twice (2.17 C)', async () => {
  const { nook, dressing, g, gates, log } = room(); dressing.enter('return'); await beat();
  const slow = nook.choose({ hair: 'afro' }); await beat(); assert.ok(dressing.go('hair', 1)); await beat();
  assert.ok(nook.waiting); gates['player-hair-afro'].ok(); assert.ok(await slow); assert.equal(g.dressing.look.hair, 'afro'); assert.ok(!log.includes('dropped'));
});
test('a copy taken after a failed save has the look that wasn’t kept', async () => {
  const { nook, dressing, g, state } = room(); dressing.enter('return'); await beat(); state.saves = false;
  await nook.choose({ skin: 'deep', name: 'Pip' }); assert.equal(g.dressing.look.name, 'Rowan'); assert.ok(dressing.unsaved);
  assert.deepEqual([dressing.copy.dressing.look.skin, dressing.copy.dressing.look.name, dressing.copy.birth], ['deep', 'Pip', g.birth]);
  state.saves = true; assert.ok(state.again()); assert.equal(g.dressing.look.name, 'Pip'); assert.ok(!dressing.unsaved);
});

test('new hair or dye is patted, new clothes are glanced at, and a skin or a face is neither (2.17 D)', async () => {
  const { nook, dressing, gates, step, state } = room({ still: false }); (gates['player-hair-afro'] = later()).ok(); dressing.enter('return'); await beat();
  const after = async part => { assert.ok(await nook.choose(part)); step(0.05); const kind = nook.doing; let seen = null; for (let i = 0; i < 60; i++) seen = step(0.05) || seen; assert.equal(nook.doing, null, 'never ended'); assert.deepEqual(state.act, {}); return [kind, seen?.[0]]; };
  assert.deepEqual(await after({ hair: 'afro' }), ['pat', 'UpperArm.R']); assert.deepEqual(await after({ haircolour: 'auburn' }), ['pat', 'UpperArm.R']); assert.deepEqual(await after({ outfit: 'star-hoodie' }), ['glance', 'UpperArm.L']);
  for (const part of [{ skin: 'deep' }, { brow: 'thick' }, { freckles: 'dense' }, { beautyMark: 'cheek' }]) assert.deepEqual(await after(part), [null, undefined]);
});
test('a change lets go of the pat before the next, a failed one starts nothing, and Reduce Motion has neither', async () => {
  const quiet = console.error; console.error = () => {}; const { nook, dressing, gates, step, state } = room({ still: false }); dressing.enter('return'); await beat();
  await nook.choose({ haircolour: 'auburn' }); for (let i = 0; i < 16; i++) step(0.05); assert.equal(state.held[1], 1);
  const slow = nook.choose({ hair: 'afro' }); await beat(); step(0.05); assert.ok(state.held[1] < 1 && state.held[1] > 0, 'it jumped'); for (let i = 0; i < 4; i++) step(0.05); assert.equal(nook.doing, null);
  gates['player-hair-afro'].no(new Error('offline')); assert.equal(await slow, false); assert.equal(step(0.05), null); assert.equal(nook.wearing.hair, 'buns'); console.error = quiet;
  await nook.choose({ outfit: 'star-hoodie' }); for (let i = 0; i < 10; i++) step(0.05); assert.equal(nook.doing, 'glance'); state.still = true; assert.equal(step(0.05), null); assert.equal(nook.doing, null); assert.deepEqual(state.act, {});
  await nook.choose({ outfit: 'default' }); assert.equal(step(0.05), null);
});
