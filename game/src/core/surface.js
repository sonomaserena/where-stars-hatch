// The canvas is separate from the full-resolution HTML controls. Start a large
// touch screen near the tested phone's pixel count, before the first GPU upload.
export const START_PIXELS = 900000;
export function drawingSurface() {
  let budget = START_PIXELS, scale = 1, elapsed = 0, frames = 0, fast = 0, limited = false;
  function reset() { elapsed = frames = fast = 0; }
  return {
    size(width, height, dpr, touch, k = scale, shortSide = 0) {
      scale = k;
      const native = Math.min(dpr || 1, 2);
      const tablet = touch && Math.max(shortSide, Math.min(width, height)) >= 600;
      const base = tablet ? Math.min(native, Math.sqrt(budget / (width * height))) : native;
      limited = base < native;
      reset();
      return base * scale;
    },
    // Allow a gradual return to native detail. Never learn from a menu,
    // a diagnostic omission, a suspended tab or the easier Planet view.
    tick(dt, playing) {
      if (!limited || scale !== 1) return false;
      if (!playing || !(dt > 0 && dt < 0.1)) { reset(); return false; }
      elapsed += dt;
      frames++;
      if (dt < 0.020) fast++;
      if (elapsed < 12) return false;
      const ready = fast >= frames * 0.9;
      reset();
      if (ready) budget *= 1.2;
      return ready;
    },
  };
}
