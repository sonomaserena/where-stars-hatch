// The cottage's plot (ARC-001, D-134): how her house sits on the top of the little planet, where its steps are, and how the rooms are laid
// out to walk in. The house itself is look/cottageHouse.js. x and z are in the house's own metres: its front faces +z and its middle is 0, 0.
// Heights count from the ground at the door. Engine-free. The sizes come from cottagePlan.js, which the baker writes from the drawings.
import { PLAN } from './cottagePlan.js';

const clamp = x => Math.min(1, Math.max(0, x)), mix = (a, b, t) => a + (b - a) * t, ease = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export { PLAN };
export const SINK = 0.78;       // how far the plot is let into the planet, so the ground is level from wall to wall instead of falling away
export const EDGE = 5.9;        // past this many metres from its middle, the planet is only itself
export const FLOOR = PLAN.up;   // the finished floor, two steps up

/** The ground: level under the house and its steps, then easing out to the planet. round: how high the bare planet is at that spot. */
export const ground = (x, z, round) => mix(0, round, ease(4.2, EDGE, Math.hypot(x, z)));
/** How high the bare planet is there, for a planet this big. */
export const bare = (x, z, radius) => Math.sqrt(Math.max(0, radius * radius - x * x - z * z)) - (radius - SINK);

// how far out from the middle of a step a spot is: 1 at its edge
const out = ([w, d], x, z, grow) => ((Math.abs(x) / (w + grow)) ** 2.5 + (Math.max(0, z - PLAN.porch.z) / (d + grow)) ** 2.5) ** 0.4;
/** How high you stand there, on ground that's y high: up one front step, then the other. Their edges climb over a foot's length, so nobody pops up onto one. */
export const standing = (x, z, y) => z < 3 ? y : mix(mix(y, FLOOR - 0.20, 1 - ease(1.0, 1.13, out(PLAN.porch.low, x, z, 0))), FLOOR, 1 - ease(1.0, 1.15, out(PLAN.porch.top, x, z, 0)));
/** Whether something this wide would touch the steps. */
export const onSteps = (x, z, room = 0) => z > 3 && out(PLAN.porch.low, x, z, room) < 1;
