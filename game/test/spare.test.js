// Second copies are let go of, and come back when they're asked for (D-152)
import test from 'node:test';
import assert from 'node:assert/strict';
import { putAway, shapeSpare, pictureSpare, spareStudio } from '../src/render/spare.js';

const STILL = 0, MOVES = 1;
function chip() {      // enough of a graphics chip to send things to and read them back from
  const held = new Map(); let bound = null;
  return { held, COPY_READ_BUFFER: 1, isContextLost: () => false, bindBuffer(_, id) { bound = id; }, getBufferSubData(_, at, out) { out.set(new Uint8Array(held.get(bound)).subarray(at, at + out.length)); } };
}
function shape(gl, id, data, usage = STILL) { gl.held.set(id, (data.buffer || data).slice(0)); return { usage, numBytes: data.byteLength, storage: data, impl: { bufferId: id, uploadView: null } }; }
const picture = (more = {}) => ({ impl: { _glTexture: {} }, _levels: [new Uint8Array(70000), new Uint8Array(20000)], _lockedLevel: -1, _compressed: true, width: 256, height: 256, ...more });
function studio(buffers, textures, gl) {
  const ticks = []; let lost = 0, again = 0; class Device { restoreContext() { again++; } } const device = Object.assign(new Device(), { gl, buffers: new Set(buffers), textures: new Set(textures) });
  const S = spareStudio({ graphicsDevice: device, on: (_, fn) => ticks.push(fn) }, STILL, () => lost++); return { S, device, tick: dt => ticks.forEach(f => f(dt)), get lost() { return lost; }, get again() { return again; } };
}

test('a shape that was put away comes back exactly as it was, once, in the same kind of array', () => {
  const gl = chip(), was = Uint16Array.from({ length: 4000 }, (_, i) => i * 7), b = shape(gl, 'a', was); let reads = 0;
  assert.equal(putAway(b, gl, () => reads++), 8000); assert.equal(reads, 0);
  const back = b.storage; assert.ok(back instanceof Uint16Array); assert.deepEqual(back, was); assert.equal(b.storage, back); assert.equal(reads, 1);
  const c = shape(gl, 'c', was.buffer.slice(0)); putAway(c, gl); assert.ok(c.storage instanceof ArrayBuffer);
  const d = shape(gl, 'd', was); putAway(d, gl); d.storage = back; assert.equal(d.storage, back);      // sent something new
  const e = shape(gl, 'e', was); putAway(e, gl); e.impl.bufferId = null; assert.equal(e.storage.byteLength, 8000);      // taken down: PlayCanvas asks for its size
});

test('what moves, what’s painted on a canvas and what hasn’t been sent all keep their copies', () => {
  const gl = chip(), big = new ArrayBuffer(8192);
  assert.ok(shapeSpare(shape(gl, 1, big), STILL)); assert.ok(!shapeSpare(shape(gl, 2, big, MOVES), STILL)); assert.ok(!shapeSpare(shape(gl, null, big), STILL)); assert.ok(!shapeSpare(shape(gl, 3, new ArrayBuffer(64)), STILL));
  assert.ok(pictureSpare(picture())); assert.ok(!pictureSpare(picture({ _needsUpload: true }))); assert.ok(!pictureSpare(picture({ _needsMipmapsUpload: true }))); assert.ok(!pictureSpare(picture({ _levels: [{ width: 512, getContext() {} }] })));
  assert.ok(!pictureSpare(picture({ _levels: [null] }))); assert.ok(!pictureSpare(picture({ _compressed: false, width: 64 }))); assert.ok(!pictureSpare(picture({ _lockedLevel: 0 })));
});

test('copies go only after two looks, and a shape that was wanted back isn’t taken again', () => {
  const gl = chip(), b = shape(gl, 'a', new ArrayBuffer(8192)), t = picture(), w = studio([b], [t], gl);
  w.tick(6); assert.equal(w.S.let_go.shapes, 0); w.tick(6); assert.equal(w.S.let_go.shapes, 8192); assert.equal(w.S.let_go.pictures, 90000); assert.deepEqual(t._levels, [null, null]);
  assert.ok(b.storage); w.tick(6); w.tick(6); assert.equal(w.S.let_go.shapes, 8192); assert.equal(w.S.let_go.back, 1);
});

test('if the chip forgets everything, the garden opens again once there’s nothing left to send it', () => {
  const gl = chip(), w = studio([shape(gl, 'a', new ArrayBuffer(8192))], [], gl);
  w.device.restoreContext(); assert.deepEqual([w.again, w.lost], [1, 0]); w.tick(6); w.tick(6); w.device.restoreContext(); assert.deepEqual([w.again, w.lost], [1, 1]);
});
