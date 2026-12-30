// Photo mode's lens and films, and Look Closer's portrait studio (D-136)
import test from 'node:test';
import assert from 'node:assert/strict';
import { LENS, FILMS, FOCUS, STILL, develop, throughLens, setting, focusOn, studioFocus, softness, createExposure, rings, around, studio, stillSizes } from '../src/core/lens.js';
import { v } from '../src/core/math.js';

const pose = { pos: [0, 2, 5], target: [0, 1, 0], up: [0, 1, 0] }, half = d => Math.tan(d * Math.PI / 360);

test('the portrait lens is narrow, stays where it stood, and never sees past the wide picture', () => {
  assert.ok(LENS.portrait >= 30 && LENS.portrait <= 35);
  assert.equal(throughLens(pose, [0, 1, 0], 0.46, 0).fov, LENS.wide);
  for (const toward of [[0, 1, 0], [4, 1, 0], [-9, 6, 1], [0, -8, 2]]) for (const k of [0.3, 1]) {
    const p = throughLens(pose, toward, 0.46, k); assert.deepEqual(p.pos, pose.pos);
    for (const a of p.aim) assert.ok(Math.abs(a) + half(p.fov) / half(LENS.wide) <= 1 + 1e-9, 'inside the wide picture');
  }
  const near = throughLens(pose, [0.1, 1.1, 0], 0.46, 1), way = v.norm(v.sub(near.target, near.pos)), to = v.norm(v.sub([0.1, 1.1, 0], pose.pos)); assert.ok(v.dot(way, to) > 0.99999, 'it points at them when they’re within reach');
});

test('films are quiet: nothing at strength 0, small at full, and Starlight leaves lamps their own colour', () => {
  assert.equal(Object.keys(FILMS).length, 4); const colours = [[0.95, 0.66, 0.55], [0.2, 0.3, 0.15], [0.5, 0.5, 0.5], [0.05, 0.05, 0.08], [0.98, 0.97, 0.94]];
  for (const f in FILMS) for (const c of colours) { develop(c, f, 0).forEach((x, i) => assert.ok(Math.abs(x - c[i]) < 1e-9)); develop(c, f, 1).forEach((x, i) => assert.ok(x >= 0 && x <= 1 && Math.abs(x - c[i]) < 0.16, f)); }
  const [r, , b] = develop([0.3, 0.3, 0.3], 'starlight'); assert.ok(b > r); const h = develop([0.6, 0.6, 0.6], 'hearthlight'); assert.ok(h[0] > h[2]);
  const plain = develop([0.6, 0.6, 0.6], 'storybook'); assert.ok(h[0] - h[2] > plain[0] - plain[2] + 0.06, 'Hearthlight is plainly warmer than Storybook');
  const lamp = develop([0.98, 0.75, 0.4], 'starlight'); assert.ok(lamp[0] - lamp[2] > 0.5, 'a lamp stays warm');
  assert.ok(FILMS.stopmotion.grain > 0 && FILMS.stopmotion.grain <= 0.04 && FILMS.stopmotion.keep < 0.9); for (const f of ['storybook', 'hearthlight', 'starlight']) assert.equal(FILMS[f].grain, 0);
});

test('focus: the subject is sharp, what’s behind goes soft gently, and the open cottage keeps its look of a dollhouse', () => {
  for (const at of [0.6, 1.5, 4.3, 18.8]) for (const fov of [LENS.wide, LENS.portrait]) {
    const F = focusOn(at, fov); assert.equal(softness(at, F), 0); assert.equal(softness(at + F.crisp * 0.9, F), 0); assert.ok(softness(at * 3, F) > 0.2); assert.ok(softness(at * 0.4, F) < 0); assert.ok(softness(1e4, F) <= 1);
  }
  assert.ok(FOCUS.most <= 0.012); assert.ok(softness(23, focusOn(18.8, LENS.wide)) > 0.4);
});

test('Photo mode opens set for whoever’s in the picture: one alone gets a portrait, two of you stay whole and sharp', () => {
  const pose = { pos: [0, 1.3, 4.5], target: [0, 1, 0], up: [0, 1, 0] }, you = { id: 'you', at: [0, 0.62, 0], up: [0, 1, 0], tall: 1.26, r: 0.37 }, it = { id: 'it', at: [0.5, 0.26, 0.4], up: [0, 1, 0], tall: 0.56, r: 0.22 };
  for (const aspect of [0.46, 0.75, 1.33, 2.16]) {
    assert.deepEqual(setting(pose, aspect, [you]), { portrait: true, focus: true, id: 'you' }); assert.deepEqual(setting(pose, aspect, [you, it]), { portrait: false, focus: false, id: null });
    assert.equal(setting({ ...pose, pos: [0, 5, 18] }, aspect, [you]).focus, false, 'a wide view stays sharp'); assert.equal(setting(pose, aspect, []).focus, false);
    assert.equal(setting(pose, aspect, [you, { ...it, at: [0, 0.3, 9] }]).focus, true, 'somebody behind the camera isn’t in it');
  }
  const near = setting({ ...pose, pos: [0, 0.9, 1.9] }, 0.46, [you]); assert.equal(near.portrait, false, 'too close for the portrait lens, so nobody’s head is cut off'); assert.equal(near.focus, true);
  const little = { ...it, at: [0, 0.28, 0], r: 0.27 }, by = m => setting({ pos: [0, 0.6, m], target: [0, 0.28, 0], up: [0, 1, 0] }, 0.46, [little]); assert.equal(by(1.5).portrait, false, 'nor its cheeks'); assert.equal(by(1.5).focus, true); assert.equal(by(2.9).portrait, true);
  // out on the little planet, someone over the horizon doesn't count
  const up = a => [Math.sin(a), Math.cos(a), 0], on = (a, h) => up(a).map(x => x * (15 + h)), P = { pos: on(-0.28, 1.3), target: on(0, 0.9), up: up(-0.28) }, me = { ...you, at: on(0, 0.62), up: up(0) }, far = { ...you, id: 'angler', at: on(0.6, 0.65), up: up(0.6) };
  assert.equal(setting(P, 1, [me, far], 15).id, 'you'); assert.equal(setting(P, 1, [me, far]).id, null);
});

test('Look Closer keeps the whole face sharp, however near you go', () => {
  for (const tall of [0.3, 0.42, 0.62]) for (const away of [0.5, 0.9, 2, 3.5]) { const face = { tall, out: 0.16 }, F = studioFocus(away, face); for (const d of [-0.5, 0, 0.5]) assert.ok(Math.abs(softness(away - face.out * 0.5 + d * tall, F)) < 0.02, `${tall} ${away} ${d}`); }
});

test('the tripod holds the light it started with, and lets go gently', () => {
  const E = createExposure(), a = { sky: ['#000000', '#ffffff'], sunIntensity: 1, sunColor: [1, 1, 1], stars: 0 }, b = { sky: ['#ffffff', '#ffffff'], sunIntensity: 3, sunColor: [0, 0, 0], stars: 1 }, d = [0, -1, 0];
  assert.equal(E.step(a, d, false, 0.1).sky, a); assert.equal(E.step(a, d, true, 0.1).sky, a); for (let i = 0; i < 50; i++) assert.equal(E.step(b, d, true, 0.1).sky, a);
  let last = 1; for (let i = 0; i < 40; i++) { const L = E.step(b, d, false, 0.1).sky; assert.ok(L.sunIntensity >= last - 1e-9 && L.sunIntensity - last < 0.35); last = L.sunIntensity; } assert.equal(E.step(b, d, false, 0.1).sky, b);
});

test('Look Closer: all of them fits, whichever way they’re turned, and it comes in smoothly', () => {
  const people = { ears: [[0, 0.25], [0.3, 0.3], [0.62, 0.22]], wings: [[0, 0.1], [0.3, 0.62], [0.5, 0.2]], tail: [[0, 0.55], [0.4, 0.2], [0.5, 0.1]], tall: [[0, 0.1], [0.5, 0.2], [1.1, 0.12]] }, shapes = [[0.46, [0.02, 0.04, 0.98, 0.45]], [2.16, [0.01, 0.08, 0.57, 0.84]], [0.75, [0.01, 0.03, 0.99, 0.46]], [0.8, [0.02, 0.03, 0.98, 0.97]]];
  for (const [name, pts] of Object.entries(people)) for (const [aspect, part] of shapes) {
    const who = rings(pts), face = { at: who.hi * 0.65, tall: who.hi * 0.7, out: 0.1 }, C = studio({ who, face, part, aspect }), f = v.norm(v.sub(C.target, C.pos)), r = v.norm(v.cross(f, C.up)), u = v.cross(r, f), t = half(C.fov);
    for (const [y, out] of pts) for (let a = 0; a < 24; a++) { const p = [out * Math.sin(a / 24 * 6.2832), y, out * Math.cos(a / 24 * 6.2832)], q = v.sub(p, C.pos), z = v.dot(q, f), X = (v.dot(q, r) / z / t / aspect + C.shift[0]) / 2 + 0.5, Y = 0.5 - (v.dot(q, u) / z / t + C.shift[1]) / 2; assert.ok(X >= part[0] && X <= part[2] && Y >= part[1] && Y <= part[3], `${name} at ${aspect}`); }
    let last = Infinity; for (let z = 0; z <= 2.001; z += 0.05) { const { away } = studio({ who, face, part, aspect, zoom: z }); assert.ok(away <= last + 1e-9 && away > face.out); last = away; }
  }
  const a = rings([[0, 0.2], [0.5, 0.3]]), b = rings([[0, 0.1], [0.7, 0.5]]), c = around(a, b); assert.ok(c.hi > 0.7 - 1e-6 && Math.max(...c.out) >= 0.5 && around(null, a) === a);
});

test('a still is at most 2048 long on a phone or tablet, and steps down if it has to', () => {
  assert.equal(STILL.small, 2048);
  assert.deepEqual(stillSizes(780, 1688), [[946, 2048], [780, 1688]]);
  assert.deepEqual(stillSizes(393, 852), [[945, 2048], [709, 1536], [393, 852]]);
  assert.deepEqual(stillSizes(2388, 1668), [[2048, 1431], [1536, 1073]]);                          // an iPad's own screen is already past the cap
  assert.equal(stillSizes(1440, 900, { handheld: false })[0][0], 3072); assert.equal(stillSizes(1440, 900, { handheld: false, limit: 2048 })[0][0], 2048);
});

import { crop, personAt, glance, countdown } from '../src/app/stills.js';
import { project } from '../src/core/movement.js';

test('preview and stills keep the centred aperture, including the phone fallbacks', () => {
  for (const [w,h] of [[390,844],[844,390],...stillSizes(780,1688)]) {
    assert.deepEqual(crop(w,h,'Screen'),[0,0,w,h]);
    for (const [shape,a,b] of [['Story',9,16],['Wide',16,9],['Square',1,1]]) {
      const [x,y,u,v] = crop(w,h,shape);
      assert.equal(u*b,v*a);
      assert.ok(x>=0 && y>=0 && (x<a || y<b));
      assert.ok(Math.abs(2*x+u-w)<=1 && Math.abs(2*y+v-h)<=1);
    }
  }
});

test('Focus off uses the play ray, including the doll on a tripod and moving Juniper', () => {
  const player = {pos:[0,50,0]}, S = {drawn:{player},pose:{pos:[0,51,5],target:[0,51,0],up:[0,1,0],fov:45}};
  const company = [{id:'you'},{id:'juniper'}];
  assert.equal(personAt(S,1,.5,.5,[],company),'you');
  for (const x of [-1,1]) {
    const centre = [x,51,0], point = project(S.pose,45,1,centre);
    assert.equal(personAt(S,1,...point,[{id:'juniper',centre,radius:.4}],company),'juniper');
    const angle = glance({...player,quat:[0,0,0,1]},[x,51,0]);
    assert.equal(angle,.7*x);
  }
});

test('three seconds, one shutter, and cancelling leaves no delayed shutter', t => {
  t.mock.timers.enable({ apis:['setInterval'] });
  const calls = [], start = () => countdown(n => calls.push(n), () => calls.push('click'));
  const cancel = start();
  t.mock.timers.tick(1000); cancel(); t.mock.timers.tick(4000);
  assert.deepEqual(calls,[3,2]);
  start();
  for (let i=0; i<4; i++) t.mock.timers.tick(1000);
  assert.deepEqual(calls,[3,2,3,2,1,'click']);
});
