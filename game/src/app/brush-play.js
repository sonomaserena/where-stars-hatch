// Brushing, up close (2.15), on the felt rug the garden games use. Your finger has the brush. The bristles stay on its coat wherever it has moved
// to, because the place is looked for again in every picture. What the little one makes of it is core/brushing.js.
import { screenRay, project } from '../core/movement.js';
import { v, basisQuat, rotate, quatMul, quatAxis, clamp } from '../core/math.js';
import { creaturePose, makeTrail } from '../core/creatures.js';
import { STAGE_SCALE, HATCHLING_HEIGHT } from '../core/growth.js';
import { settled } from '../core/carrying.js';
import { partOf } from '../core/brushing.js';
import { brushMesh, wingMesh, mothBodyMesh } from '../core/props.js';
import { BRUSHING } from '../core/content.js';

const FOV = 34, UP = [0, 1, 0], ASKEW = 0.3, WIDE = { bear: 0.66, fox: 0.62, bunny: 0.62, axolotl: 0.92 }, GROWN = { bear: 0.78, fox: 0.72, bunny: 1.16, axolotl: 1.2 };
/** Where the camera stands so that it all fits, on any shape of screen */
export function brushShot(origin, stage, family, aspect) {
  const size = STAGE_SCALE[stage], tan = Math.tan(FOV * Math.PI / 360), wide = stage === 'hatchling' ? WIDE[family] : GROWN[family], d = Math.max(2.25 * size, (wide + 0.16) / (2 * tan * aspect) + 0.2);
  const target = v.add(origin, [0, 0.35 * size, 0]); return { target, up: UP, pos: v.add(target, [0, 0.17 * d, 0.985 * d]) };
}
/** session: garden's turn of it (game.js), with the little one's own mind as session.mind. sound(name) */
export function brushPlay(P, R, origin, H, scale, buds, still, { mind, name, sound }) {
  const size = STAGE_SCALE[H.stage], tall = HATCHLING_HEIGHT * size, bones = P.creatureBones, grown = H.stage !== 'hatchling', its = v.add(origin, [0, 0.042, 0]), trail = makeTrail(), mid = v.add(its, [0, tall * 0.5, 0]);
  const B = P.brush ??= R.node(brushMesh(), 'prop'), M = P.moth ??= { body: R.node(mothBodyMesh(), 'prop'), wings: [1, -1].map(s => R.node(wingMesh(s), 'prop')) };
  const nodes = [B, M.body, ...M.wings]; for (const n of nodes) { R.stage.add(n); n.show(false); }
  let t = H.t, shown = 1, finger = null, was = null, at = null, tilt = null, brushed = 0, quiet = 0, hit = null, camera = brushShot(origin, H.stage, P.creatureFamily, R.aspect), flapped = 0, squash = 0, heard = '';
  const say = { ...BRUSHING.says, ...(BRUSHING.own[P.creatureFamily] || {}) }, size_ = Math.min(1.25, 0.82 * size);
  // one stroke by itself goes from the top of its head, round its cheek and down its side
  const path = u => { const a = clamp(u, 0, 1); return [0.5 + Math.sin(a * 2.6) * 0.15 * (R.aspect < 0.8 ? 1 : 0.55), 0.345 + a * 0.30]; };
  const loose = () => { const c = project(camera, FOV, R.aspect, v.add(its, [tall * 0.62, tall * 0.16, tall * 0.35])); return c ? [Math.min(0.84, c[0]), c[1]] : [0.8, 0.6]; };
  return {
    name: 'Brushing', touch: 'Brush ' + name, hint: BRUSHING.hint, handles: [P.creature, P.rug, ...nodes],
    accept: () => null,
    /** Your finger, across and down the screen from 0 to 1, or null once it's gone */
    stroke(x, y) { finger = x == null ? null : [x, y]; },
    release() { for (const n of nodes) n.show(false); },
    draw(s, dt, button) {
      t += dt; camera = brushShot(origin, H.stage, P.creatureFamily, R.aspect); R.setCamera(camera.pos, camera.target, camera.up, FOV);
      // where the brush is: under your finger, going by itself, or lying to one side
      const pointer = mind.self > 0 ? path(1 - mind.self) : finger, spot = pointer || loose(), ray = screenRay(camera, FOV, R.aspect, spot[0], spot[1] - (finger && mind.self <= 0 ? 0.012 : 0));
      hit = pointer && !shown ? P.creature.near(ray.o, ray.d, (was ? 0.11 : 0.035) * size) : null;      // once they're on they hold on, or a bunny that ducks under the brush keeps losing it
      const deep = v.dot(v.sub(mid, ray.o), ray.d) - tall * 0.30, p = hit ? hit.p : v.add(ray.o, v.mul(ray.d, deep)), n = hit ? hit.n : v.norm(v.add(v.mul(ray.d, -1), [0, 0.5, 0]));
      const moved = was && hit ? v.len(v.sub(p, was)) / tall : 0; was = hit ? p : null; quiet = hit ? moved / Math.max(dt, 1e-3) : 0;
      const wide = (grown ? GROWN : WIDE)[P.creatureFamily] * (grown ? 0.5 : 0.5), from = v.sub(p, its);
      mind.step(dt, hit ? { part: partOf(hit.bone, hit.n[1], hit.n[2]), side: from[0] / (wide * 0.7), high: clamp(from[1] / tall, 0, 1), speed: quiet } : null, pointer && !hit ? [from[0] / tall, from[1] / tall] : null);
      if (hit) { brushed += moved; if (brushed > 0.42) { brushed = 0; sound('brush'); } }
      const word = mind.speaks; if (word && word !== heard && (heard = word)) { if (['moth', 'landed'].includes(word)) sound('moth'); else if (mind.strokes % 3 === 1) sound('purr'); }
      // the little one, in its own way of standing, with what it thinks of the brush on top
      const ahead = rotate([0, 0, 1], UP, ASKEW * 0.6 + mind.round * Math.PI / 180), q = basisQuat(UP, ahead), up = mind.up * tall; squash += ((up > 0 ? 0 : hit ? 0.35 : 0) - squash) * Math.min(1, dt * 6);
      let pose = creaturePose(bones, { t, moving: false, speed: 0, asleep: false, eyes: mind.eyes, ears: [0, 0], delight: mind.feeling === 'delighted' ? 0.6 : 0, wiggle: mind.wiggle, reduced: still, tail: P.creatureTail, trail: trail.step(q, dt, still), expression: mind.feeling, nod: [0, 0] });
      pose = settled(pose, null, mind.hold(), 1); const flat = 1 - squash * 0.03;
      P.creature.set(v.add(its, [0, up, 0]), q, [scale * (2 - flat), scale * flat, scale * (2 - flat)]); P.creature.pose(pose.turns, [bones.chest, pose.chest], pose); buds(grown, t, mind.warm * 0.5);
      for (const [n_, b] of P.creatureEyes || []) n_.local(b.p, b.r, [1, pose.eyes, 1]); for (const [n_, b] of P.creatureMouths || []) n_.local(b.p, b.r, [pose.mouthWidth, 1, 1]);
      if (shown) { P.rug.set(origin, null, [1.05 * size, 1, 1.05 * size]); shown = 0; }
      // the brush lies flat to the coat, its handle out toward your hand, and follows a little behind
      const hand = v.norm([0.62, -0.72, 0.45]), follow = still ? 1 : 1 - Math.exp(-dt * (hit ? 26 : 12)); tilt = tilt ? v.norm(v.lerp(tilt, n, still ? 1 : 1 - Math.exp(-dt * 12))) : n; const rest = v.add(p, v.mul(n, hit ? -0.006 * size : 0.02)); at = at ? v.lerp(at, rest, follow) : rest;
      const along = v.norm(v.sub(hand, v.mul(tilt, v.dot(hand, tilt)))); B.show(true); B.set(at, basisQuat(tilt, along), [size_, size_, size_]);
      // and the butterfly
      const m = mind.moth; for (const n_ of nodes.slice(1)) n_.show(!!m);
      if (m) {
        const fly = v.add(its, v.mul(m.at, tall)), top = m.land > 0 ? P.creature.near(v.add(its, [0, tall * 3, 0.02]), [0, -1, 0], 0.03 * size) : null, b = top ? v.lerp(fly, v.add(top.p, [0, 0.004, 0]), m.land) : fly;
        flapped += dt * (m.flap > 0.5 ? 26 : 2.2); const open = m.flap > 0.5 ? Math.sin(flapped) * 0.95 + 0.25 : 0.75 + Math.sin(flapped) * 0.3, way = v.norm([Math.cos(m.u * 1.7) * (1 - m.land), 0.1, 0.75]), side = v.norm(v.cross(UP, way)), f = v.cross(side, UP), body = basisQuat(UP, f), z = 1.25 * size;
        M.body.set(b, body, [z, z, z]); M.wings.forEach((w, i) => w.set(b, quatMul(body, quatAxis([0, 0, 1], (i ? -1 : 1) * (still ? 0.6 : open))), [z, z, z]));
      }
      button.className = 'wide'; Object.assign(button.style, { left: '50%', top: '50%', width: '100%', height: '78%', borderRadius: '28px' });
      return word && say[word] ? say[word](name) : mind.t < 7 ? BRUSHING.hint : BRUSHING.manners[mind.manner](name);
    },
    get hit() { return hit; },
  };
}
