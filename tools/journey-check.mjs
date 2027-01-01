import { v, tangent } from '../game/src/core/math.js';
import { dist } from '../game/src/core/world.js';

// A leg must advance in game frames. Loading and a blocked renderer get a separate wall deadline.
export function watchLeg(ms, frame, distance) {
  let best = distance, since = ms, last = frame;
  return (now, frames, remaining, reached) => {
    if (reached) return 'arrived';
    if (remaining < best - 0.04) {
      best = remaining;
      since = now;
      last = frames;
    }
    if (Number.isFinite(distance) && now - since > 2500 && frames - last >= 20) return 'movement stall';
    if (now - ms > 240000) {
      if (frames - frame < 20 || (Number.isFinite(distance) && frames - last < 20))
        return 'slow rendering';
      return Number.isFinite(distance) ? 'movement timeout' : 'transition timeout';
    }
  };
}

// One stick update per new picture. Scene waits and repeated polls send no input.
export function stickBudget(limit = 1500) {
  let sent = 0, previous;
  return frame => {
    if (previous === frame) return false;
    if (++sent > limit) throw Error('stick input budget exhausted');
    previous = frame;
    return true;
  };
}

// D-185, open path after exit, Bunny Hatchling. Independent of the controller.
// sqrt(.65² + 1.12²) ≈ 1.295, ±.18 arrival and outward rounding for curvature.
// Measure against the last real travel chord, never the camera or stationary facing.
export function exitSettle(start) {
  let anchor = start, travel, first;
  return ({p, h, time}, stopped) => {
    if (dist(anchor, p) >= .08) {
      travel = v.sub(p, anchor);
      anchor = p;
    }
    const gap = dist(p, h);
    const side = travel && 15 * v.dot(h, v.cross(p, tangent(travel, p)));
    if (!stopped) {
      first = null;
      return false;
    }
    if (!first || dist(first.h, h) > .01 || dist(first.p, p) > .01) first = {h, p, time};
    if (time - first.time < .5) return false;
    // Judge the first stable stop, before any later excursion or return.
    if (!(gap >= 1.10 && gap <= 1.49 && side >= -1.32 && side <= -.92))
      throw Error('exit settle out of bounds: gap=' + gap + ' lateral=' + side);
    return true;
  };
}
