import test from 'node:test';
import assert from 'node:assert/strict';
import { createSway, solidsFrom, between, spin, wayOut, SWAY, SOLID, LONG } from '../src/core/hair-sway.js';

const chain = [{ a: [0.45, 0.33, 0], b: [0.5, 0.12, 0], c: [0.52, -0.05, 0] }], none = [0, 0, 0, 1], flat = ([[a, b]]) => Math.max(...[a, b].map(q => 2 * Math.acos(Math.min(1, Math.abs(q[3])))));
const head = (x = 0, quat = none, y = 1.09) => ({ pos: [x, y, 0], quat }), tilt = a => [Math.sin(a / 2), 0, 0, Math.cos(a / 2)];

test('standing still, hanging hair keeps the shape it was made in, whichever way is up on the planet', () => {
  const s = createSway(chain); let q; for (let i = 0; i < 90; i++) q = s.step(1 / 60, head()); assert.ok(flat(q) < 1e-4);
  const over = createSway(chain), lean = tilt(1); for (let i = 0; i < 90; i++) q = over.step(1 / 60, head(0, lean), [], { up: spin(lean, [0, 1, 0]) }); assert.ok(flat(q) < 1e-4);
});
test('it lags when you set off, swings when you stop, and settles', () => {
  const s = createSway(chain); let x = 0, lag = 0, after = 0, q; for (let i = 0; i < 60; i++) { x += 2.4 / 60; lag = Math.max(lag, flat(s.step(1 / 60, head(x)))); }
  for (let i = 0; i < 180; i++) { q = s.step(1 / 60, head(x)); if (i < 20) after = Math.max(after, flat(q)); } assert.ok(lag > 0.12 && after > 0.12, `${lag} ${after}`); assert.ok(flat(q) < 0.01);
});
test('a slow phone sees the same run as a quick one', () => {
  const run = fps => { const s = createSway(chain); let x = 0, top = 0; for (let i = 0; i < 3 * fps; i++) { x += 2.4 / fps; const a = flat(s.step(1 / fps, head(x))); if (i > 2 * fps) top = Math.max(top, a); } return top; };
  const quick = run(60); for (const fps of [7, 20, 30, 120]) assert.ok(Math.abs(run(fps) - quick) < 0.03, `${fps}: ${run(fps)} beside ${quick}`);
});
test('it falls toward the ground when the head tips, never past the most it may, and reduced motion gets there without swinging', () => {
  const s = createSway(chain), t = createSway(chain), h = head(0, tilt(0.85)); let q; s.step(1 / 60, head()); for (let i = 0; i < 240; i++) q = s.step(1 / 60, h);
  const calm = t.step(1 / 60, h, [], { still: true }), again = t.step(1 / 60, h, [], { still: true }); assert.ok(flat(q) > 0.25 && flat(q) < SWAY.most * 2); assert.ok(Math.abs(flat(calm) - flat(q)) < 0.08); assert.deepEqual(calm, again);
});
test('being put down somewhere else is not a gust of wind, and a slow frame never throws it', () => {
  const s = createSway(chain); s.step(1 / 60, head()); assert.ok(flat(s.step(1 / 60, head(9))) < 1e-4); for (const dt of [0, 0.5, 0.004, 3]) for (const [a, b] of s.step(dt, head(9.2))) assert.ok([...a, ...b].every(Number.isFinite));
});
test('an arm in the way moves it, along the way it was asked to go', () => {
  const arm = [[0.5, 1, -0.2], [0.5, 1, 0.2], 0.08], p = [0.52, 1.02, 0], near = wayOut(p, arm, 0.05), side = wayOut(p, [...arm, [1, 0, 0]], 0.05), out = (p, m) => Math.hypot(p[0] + m[0] - 0.5, p[1] + m[1] - 1);
  assert.ok(Math.abs(out(p, near) - 0.13) < 1e-9 && Math.abs(out(p, side) - 0.13) < 1e-9); assert.deepEqual(side.slice(1), [0, 0]); assert.equal(wayOut([0, 0, 0], arm, 0.05), null);
  const d = spin(between([0, -1, 0], [0.6, -0.8, 0]), [0, -1, 0]); assert.ok(Math.hypot(d[0] - 0.6, d[1] + 0.8, d[2]) < 1e-9);
});

test('only hair past the shoulder blades meets the rest of the back, and lifts straight off it', () => {
  const place = (n, p) => [p[0], p[1] - (n === 'Spine' ? 0.37 : 0), p[2]], turn = [0, 0, 0, 1], hang = (x, z, low) => ({ a: [x, 0.2, z], b: [x, -0.05, z], c: [x, low, z] });
  assert.equal(createSway([hang(0, -0.4, -0.16)]).long, false); assert.equal(solidsFrom(place, turn).length, SOLID.length); assert.ok(createSway([hang(0, -0.4, LONG - 0.05)]).long);
  const back = solidsFrom(place, turn, true).slice(-1), run = c => { const s = createSway([c]); let q; for (let i = 0; i < 60; i++) q = s.step(1 / 60, { pos: [0, 0, 0], quat: turn }, back); return q[0]; };
  const tip = spin(run(hang(0.1, -0.25, -0.33))[0], [0, -1, 0]); assert.ok(tip[2] < -0.05 && Math.abs(tip[0]) < 0.02, 'pushed back, not round');
  assert.ok(run(hang(0.3, 0.2, -0.33)).every(q => Math.abs(q[3]) > 0.9999), 'what hangs in front is left alone');
});
