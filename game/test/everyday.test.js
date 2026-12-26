// The look of ordinary play (D-138): snow's own light, the everyday lens and the shade underfoot's place in it. Nothing here needs Photo mode.
import test from 'node:test';
import assert from 'node:assert/strict';
import { skyAt, inWeather, SNOWY } from '../src/core/sky.js';
import { LENS, everyday, throughLens } from '../src/core/lens.js';
import { v } from '../src/core/math.js';

const light = s => s.sunColor.map(x => x * s.sunIntensity), warmth = c => c[0] / c[2];
test('snow is lit warm by the sun and cool in the shade, and rain stays grey', () => {
  const day = skyAt(17.2), snow = inWeather(day, 1, true), rain = inWeather(day, 1, false);
  assert.ok(warmth(light(snow)) > 1.2, 'a honey sun'); assert.ok(warmth(snow.ambientColor) < 0.75, 'lavender in the shade'); assert.ok(warmth(light(rain)) < 1.1, 'rain is grey');
  assert.ok(snow.sunIntensity / snow.ambientIntensity > 1.8 && rain.sunIntensity / rain.ambientIntensity < 1.4, 'so snow has shape to it'); assert.ok(snow.glow > 0.8, 'and the windows are lit'); assert.deepEqual(inWeather(day, 0, true), day);
});
test('snow after dark leaves the night a night', () => {
  const night = skyAt(20.5), snow = inWeather(night, 1, true); assert.ok(snow.sunIntensity < night.sunIntensity + 0.1); assert.ok(snow.glow > 1.1); assert.ok(snow.stars > 0.8); assert.ok(SNOWY.stars === 0);
});
test('the everyday lens keeps whoever it’s looking at the size they were, and stands back to do it', () => {
  const pose = { pos: [0, 1.6, 4.2], target: [0, 1, 0], up: [0, 1, 0] }, high = p => 2 * v.len(v.sub(p.pos, p.target)) * Math.tan((p.fov || LENS.wide) * Math.PI / 360);
  for (const k of [0, 0.25, 0.5, 1]) { const p = everyday(pose, k); assert.ok(Math.abs(high(p) - high(pose)) < 1e-9); assert.deepEqual(p.target, pose.target); }
  assert.ok(Math.abs(everyday(pose).fov - LENS.everyday) < 1e-9); assert.ok(Math.abs(everyday(pose, 0).fov - LENS.wide) < 1e-9);
});
test('Photo starts from the everyday lens and changes nothing until it’s asked', () => {
  const p = everyday({ pos: [0, 1.6, 4.2], target: [0, 1, 0], up: [0, 1, 0] }), same = throughLens(p, [0, 1, 0], 0.5, 0), near = throughLens(p, [0, 1, 0], 0.5, 1);
  assert.equal(same.fov, p.fov); assert.deepEqual(same.pos, p.pos); assert.ok(Math.abs(near.fov - LENS.portrait) < 1e-9);
});
