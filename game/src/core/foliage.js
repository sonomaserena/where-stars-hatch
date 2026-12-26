// Trees that step aside (D-017). A tree you walk into, or one standing between the camera and the
// player or the hatchling, stipples away and comes back once it is clear. The idea is Astral Bloom's
// canopy fade; here the whole tree goes, trunk too, because you walk through it. A faint ghost was
// tried and dropped: the stipple of a nearby tree lies over the view like a grey veil.
// Engine-independent: this works out how visible each tree should be; the drawing layer applies it.
import { v } from './math.js';
import { RADIUS, TREES, dist } from './world.js';

export const GHOST = 0;         // how much of a tree is left while it is out of the way
const FADE_TIME = 0.3;          // seconds to go or come back
const NEAR = 14;                // only trees this close to the player are checked

// does the segment from a to b pass within r of the point c?
function segmentNear(a, b, c, r) {
  const ab = v.sub(b, a), t = Math.max(0, Math.min(1, v.dot(v.sub(c, a), ab) / (v.dot(ab, ab) || 1)));
  const p = v.add(a, v.mul(ab, t)), d = v.sub(c, p);
  return v.dot(d, d) < r * r;
}

// Which trees are in the way: walked into, brushing the camera, or hiding one of the targets (world
// points) from the camera.
export function treesInTheWay(player, camPos, targets) {
  const out = new Set(), before = (t, p) => { const d = v.sub(p, v.mul(t.n, RADIUS)), flat = v.sub(d, v.mul(t.n, v.dot(d, t.n))), l = v.len(flat); return l > 1.5 && v.dot(flat, t.front) > 0.8 * l; };
  TREES.forEach((t, i) => {
    const d = dist(player, t.n);
    if (d > NEAR) return;
    // the one with a hollow stays while you and the camera are both out in front of it: it's what you're looking at, and hides nobody
    if (t.front && before(t, v.mul(player, RADIUS)) && before(t, camPos) && v.len(v.sub(camPos, v.mul(t.n, RADIUS + t.crown))) > t.reach + 0.35) return;
    if (d < t.reach * 0.8 + 0.35) { out.add(i); return; }
    const crown = v.mul(t.n, RADIUS + t.crown), trunk = v.mul(t.n, RADIUS + t.crown * 0.4);
    const c = v.sub(camPos, crown);
    if (v.dot(c, c) < (t.reach + 1.8) ** 2) { out.add(i); return; } // brushing the camera: a wall of leaves, and it stands further back than it did (D-138)
    for (const p of targets) if (segmentNear(camPos, p, crown, t.reach) || segmentNear(camPos, p, trunk, 0.3)) { out.add(i); return; }
  });
  return out;
}

// Move each tree's visibility toward where it should be. Returns true if anything changed.
export function stepFades(fades, inTheWay, dt, instant = false) {
  let changed = false;
  const k = instant ? 1 : dt / FADE_TIME;
  for (let i = 0; i < TREES.length; i++) {
    const want = inTheWay.has(i) ? GHOST : 1, was = fades[i] ?? 1;
    const now = was < want ? Math.min(want, was + k) : Math.max(want, was - k);
    if (now !== was) { fades[i] = now; changed = true; } else fades[i] = was;
  }
  return changed;
}
