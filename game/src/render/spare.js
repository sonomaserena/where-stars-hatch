// Lets go of second copies (D-152). PlayCanvas keeps everything it's sent to the graphics chip in ordinary memory as well, in case it's wanted
// again. In the whole garden that's over 200 MB, and an iPhone reopens the page when it runs out. Here each copy goes once it's been on the
// chip a little while. A shape that's asked for afterwards is read back from the chip, and then it's kept. Pictures are never asked for: only
// the packed and plain kinds go, and anything painted on a canvas stays, because the cloths are cut from those.
const EVERY = 5, LEAST = 4096;

/** Can this shape's copy go? Only what's drawn as it was first sent. Whatever's rewritten as you walk (grass, snow, beds) keeps its own */
export const shapeSpare = (b, still) => b.usage === still && !!b.impl?.bufferId && b.numBytes >= LEAST;
/** Can this picture's copy go? */
export const pictureSpare = t => !t._needsUpload && !t._needsMipmapsUpload && !!t.impl?._glTexture && !t._cubemap && !(t._lockedLevel >= 0) && Array.isArray(t._levels) && t._levels.some(Boolean) && t._levels.every(l => !l || ArrayBuffer.isView(l) || l instanceof ArrayBuffer) && (t._compressed || t.width * t.height >= 65536);

/** Puts a shape's copy away. gl: where to read it back from */
export function putAway(b, gl, onRead = () => {}) {
  const was = b.storage, Kind = ArrayBuffer.isView(was) ? was.constructor : null, size = was.byteLength, put = value => Object.defineProperty(b, 'storage', { value, writable: true, configurable: true, enumerable: true });
  b.impl.uploadView = null;
  Object.defineProperty(b, 'storage', { configurable: true, enumerable: true, set: put, get() {
    const id = b.impl.bufferId; if (!id) return { byteLength: size };      // taken down already: only its size is wanted
    const bytes = new Uint8Array(size); gl.bindBuffer(gl.COPY_READ_BUFFER, id); gl.getBufferSubData(gl.COPY_READ_BUFFER, 0, bytes); gl.bindBuffer(gl.COPY_READ_BUFFER, null);
    onRead(b); const back = Kind ? new Kind(bytes.buffer) : bytes.buffer; put(back); return back;
  } });
  return size;
}

/** still: PlayCanvas's word for a shape that doesn't change. lost: what to do if the chip forgets everything, since there's nothing left to send it */
export function spareStudio(app, still, lost) {
  const device = app.graphicsDevice, gl = device.gl, seen = new WeakMap(), gone = new WeakSet(), let_go = { shapes: 0, pictures: 0, back: 0 }; let clock = 0;
  const settled = (x, sent) => { if (seen.get(x) === sent) return true; seen.set(x, sent); return false; };      // the same at two looks running
  function look() {
    if (gl.isContextLost()) return;
    for (const b of device.buffers) if (!gone.has(b) && shapeSpare(b, still) && settled(b, b.storage)) { gone.add(b); seen.delete(b); let_go.shapes += putAway(b, gl, () => { let_go.back++; }); }
    for (const t of device.textures) if (pictureSpare(t) && settled(t, t._levels[0])) { for (const l of t._levels) let_go.pictures += l?.byteLength || 0; t._levels = t._levels.map(() => null); seen.delete(t); }
  }
  app.on('update', dt => { clock += dt; if (clock > EVERY) { clock = 0; look(); } });
  device.restoreContext = () => { if (let_go.shapes + let_go.pictures) lost(); else Object.getPrototypeOf(device).restoreContext.call(device); };
  return { look, let_go };
}
