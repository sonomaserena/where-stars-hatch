import { project } from '../core/movement.js';
import { v, basisQuat, rotate } from '../core/math.js';
import { creaturePose, makeTrail } from '../core/creatures.js';
import { STAGE_SCALE } from '../core/growth.js';
import { pose as acting } from '../core/acting.js';

const FOV = 34, APART = 0.27, ASKEW = 0.72;      // how far each stands from the middle of the rug, and how far they're turned from you toward each other
const HEIGHT = 1.9, DOLL = 0.42;                 // the doll as modelled, and how big they are beside a Hatchling, as when you sit on the rug
const LEAN = 0.55, UP = [0, 1, 0];

/** Copycat on the felt rug: you turn your own doll round, and the little one tries to do the same. mood: what its model needs to pose (a Budling's feet stay planted) */
export function copycatPlay(P, R, origin, H, scale, buds, still) {
  const size = STAGE_SCALE[H.stage], you = P.player, bones = P.creatureBones, grown = H.stage !== 'hatchling';
  const at = x => v.add(origin, [x * APART * size, 0.042, 0]), mine = at(-1), its = at(1), trail = makeTrail();
  const was = you.state;
  let t = H.t, roll = 0, want = 0, lean = 0, shown = 1;
  const hint = 'Tap yourself to turn round.';
  const says = { watch: hint, miss: 'Now your little one has a go.', check: 'Half a turn. Was that it? Turn again.', match: 'Watching very closely.' };
  return {
    name: 'Copycat', touch: 'Turn round', hint,
    handles: [P.creature, you, P.rug],
    // a tap, or a slide across yourself the way you'd like to go
    accept: (x, y) => Math.hypot(x, y) < 28 ? 0 : Math.abs(x) > Math.abs(y) ? Math.sign(x) : null,
    drag(x) { want = still ? 0 : Math.max(-1, Math.min(1, x / 110)) * LEAN; },
    lean: () => lean,
    release() { if (was.current) you.play(was.current, 1, was.time / you.durations[was.current], 0); },
    draw(s, dt, button) {
      t += dt;
      if (s.ready) lean += (want - lean) * Math.min(1, dt * 18); else lean = want = 0;
      // you
      const turning = !s.ready && s.face === 'determined', stepping = turning && !still;
      you.size(DOLL * size);
      you.set(mine, basisQuat(UP, rotate([0, 0, 1], UP, ASKEW + s.you + lean)));
      you.play(stepping ? 'Walk' : 'Idle', still ? 0 : stepping ? 1.3 : 1, null, 0.15);
      you.live(dt, { lively: !still, act: acting({ face: s.face === 'delighted' ? 'pDelighted' : s.face === 'confused' ? 'pCurious' : 'pContent', t }, { lively: !still }) });
      // and the little one, leaning as it does in the garden
      roll += (s.roll - roll) * Math.min(1, dt * 7);
      const ahead = rotate([0, 0, 1], UP, s.me - ASKEW), level = basisQuat(UP, ahead), quat = basisQuat(rotate(UP, ahead, roll), ahead);
      const speed = s.stepping ? 0.35 : 0;
      const pose = creaturePose(bones, { t, moving: speed > 0, speed, asleep: false, eyes: 1, ears: [0, 0], delight: 0, wiggle: 0, reduced: still,
        tail: P.creatureTail, trail: trail.step(level, dt, still), expression: s.face, nod: [0, roll] });
      P.creature.set(its, bones.planted ? level : quat, [scale, scale, scale]);
      P.creature.pose(pose.turns, [bones.chest, pose.chest], pose);
      buds(grown, t);
      for (const [n, p] of P.creatureEyes || []) n.local(p.p, p.r, [1, pose.eyes, 1]);
      for (const [n, p] of P.creatureMouths || []) n.local(p.p, p.r, [pose.mouthWidth, 1, 1]);
      if (shown) { P.rug.set(origin, null, [1.18 * size, 1, 1.18 * size]); shown = 0; }
      const { camera, spot } = copycatShot(origin, size, R.aspect);
      R.setCamera(camera.pos, camera.target, camera.up, FOV);
      Object.assign(button.style, { left: spot.x * 100 + '%', top: spot.y * 100 + '%', width: Math.max(64, spot.w * innerWidth) + 'px', height: Math.max(64, spot.h * innerHeight) + 'px', borderRadius: '45%' });
      return s.said ? 'Just like you.' : says[s.phase];
    }
  };
}

/** Where the camera stands so that both of them fit, turning, on any shape of screen; and the part of the screen that's you, as fractions of it */
export function copycatShot(origin, size, aspect) {
  const tan = Math.tan(FOV * Math.PI / 360), target = v.add(origin, [0, 0.38 * size, 0]);
  const d = Math.max(0.66 / (tan * aspect), 0.5 / (tan * 0.7)) * size + 0.3 * size;
  const camera = { target, up: UP, pos: v.add(target, [0, 0.24 * d, 0.97 * d]) };
  const see = (x, y) => project(camera, FOV, aspect, v.add(origin, [x * size, 0.042 + y * size, 0]));
  const tall = HEIGHT * DOLL, top = see(-APART, tall), foot = see(-APART, 0), side = see(-APART - 0.25, tall / 2), [x, y] = see(-APART, tall / 2);
  return { camera, see, spot: { x, y, w: Math.abs(x - side[0]) * 2, h: foot[1] - top[1] } };
}
