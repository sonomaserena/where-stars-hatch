// Writes the bunny budling's test poses from the game's own creaturePose, for pose_check.py:
//   node poses.mjs > poses.json
// The ordinary moments (resting, the head turned, asleep, trotting, wagging, the ears flicked, the tail kinds),
// then the furthest each moving part goes: the ear flaps swung all the way in and all the way out, and the
// buds at the top of a happy flutter.
import { BUDLINGS, creaturePose } from '../../../../game/src/core/creatures.js';
const bones = BUDLINGS.bunny.bones, pose = s => creaturePose(bones, { t: 0, ...s }).turns;
const peak = (s, pick) => { let best = null, bt = 0; for (let t = 0; t < 6; t += 0.005) { const p = pose({ ...s, t }), v = pick(p); if (best === null || v > best) { best = v; bt = t; } } return pose({ ...s, t: bt }); };
const earIn = p => -(p['ear.L'][2]) + p['ear.R'][2], earOut = p => p['ear.L'][2] - p['ear.R'][2];
const out = [
  { name: 'rest', turns: {} },
  { name: 'head-turned', turns: { head: [0, 0.45, 0.12] } },
  { name: 'sleepy', turns: peak({ asleep: true }, earIn) },
  { name: 'trot', turns: pose({ t: 1.3, moving: true }) },
  { name: 'wag-left', turns: peak({ wiggle: 1 }, p => p.tail1[1]) },
  { name: 'wag-right', turns: peak({ wiggle: 1 }, p => -p.tail1[1]) },
  { name: 'ears-flicked', turns: pose({ t: 0.4, ears: [1, 1] }) },
  { name: 'curl', turns: pose({ t: 0, tail: 'curl' }) },
  { name: 'short', turns: {}, scale: { tail2: 0.62 } },
  { name: 'ears-in', turns: peak({ wiggle: 1 }, earIn) },
  { name: 'ears-out', turns: peak({ wiggle: 1, ears: [1, 1] }, earOut) },
  { name: 'buds-flutter', turns: peak({ wiggle: 1 }, p => p['bud.L'][2]) },
];
console.log(JSON.stringify(out));
