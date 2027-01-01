// The Angler in winter (CH-01, build plan 2.14 B): knitted things over the body he already has, and the line in his lap. The pieces are a
// small model of their own, from experiments/resident-rigs/angler_winter.py, cut for his skeleton. What they cover is hidden, never changed.
// Everything is got ready before anything is put on, so if a piece won't fit he keeps his everyday clothes and his hat.
import { Entity, Mesh, MeshInstance, Mat4, Vec3, PRIMITIVE_TRIANGLES } from 'playcanvas';
import { bindOutfit, dressOutfit } from './player-outfit.js';
import { LINE, coil, lapLine, lineTube } from '../core/lap-line.js';

const COVERED = /^(Hair yarn|Ribbing|Fuzz\.\d Ribbing|Loose wool)$/;      // the straw, its teal band, and the loose wool, which comes again without the parts nobody can see
const CREAM = [0.80, 0.70, 0.50], HANDS = { 'Hand.L': ['Hand.L', 'Fingers.L', 'Thumb.L'], 'Hand.R': ['Hand.R', 'Fingers.R', 'Thumb.R'] };
const LOOKS = { knit: { glow: [0.14, 0.19, 0.13], hollow: [0.34, 0.40, 0.30] }, rib: { glow: [0.08, 0.17, 0.17], hollow: [0.28, 0.40, 0.42] }, hair: { glow: [0.40, 0.35, 0.26], hollow: [0.56, 0.46, 0.34] } };
const MOVES = ['Lap', 'LapRest', 'LapRoom', 'Wave'], LOOPS = ['Lap', 'LapRest'];

/** body: his own model, standing in the game. Returns { group, line, place } once he's dressed for winter. Throws, and changes nothing, if the model isn't his. */
export function wintry(app, body, resource, { wool, grain, skin, material, durations }) {
  const own = body.findComponents('render').flatMap(r => r.meshInstances.map(mi => ({ r, mi, name: mi.material.name }))).filter(x => x.mi.skinInstance), knit = own.find(x => x.name === 'Knit');
  const { bones, skin: bind } = knit.mi.skinInstance, moves = MOVES.map(n => resource.animations.find(a => a.resource.name === n)?.resource), bone = n => bind.boneNames.indexOf(n);
  if (moves.some(m => !m)) throw Error('One of the Angler’s winter movements is missing.');
  const group = bindOutfit(resource, { skin: bind, bones, rootBone: knit.r.rootBone });
  dressOutfit(wool, group, grain, { looks: LOOKS });

  // ---- the line, worked out from where the mittens are ----
  const still = coil(), grip = Object.fromEntries(Object.entries(LINE.pinch).map(([s, { bone: n, p }]) => [s, { node: bones[bone(n)], at: bind.inverseBindPose[bone(n)].transformPoint(new Vec3(...p)) }])), seat = bones[bone('Pelvis')];
  const inv = new Mat4(), q = new Vec3(), into = (node, at) => { node.getWorldTransform().transformPoint(at, q); inv.transformPoint(q, q); return [q.x, q.y, q.z]; }, rest = new Vec3();
  const path = () => { inv.copy(body.getWorldTransform()).invert(); return lapLine({ L: into(grip.L.node, grip.L.at), R: into(grip.R.node, grip.R.at) }, into(seat, rest).map((x, i) => x - LINE.pelvis[i]), still); };
  const tube = lineTube(path()), mesh = new Mesh(app.graphicsDevice), line = new Entity('Lap line');
  const lay = () => { mesh.setPositions(tube.positions); mesh.setNormals(tube.normals); mesh.update(PRIMITIVE_TRIANGLES); };
  mesh.setColors(tube.colors, 4); mesh.setIndices(tube.indices); lay();
  line.addComponent('render', { meshInstances: [new MeshInstance(mesh, material('prop'))], castShadows: true, receiveShadows: true }); line.enabled = false;

  // ---- it all fits, so on it goes ----
  for (const { mi, name } of own) if (COVERED.test(name)) mi.visible = false;
  const was = knit.mi.material.diffuse.clone(), to = CREAM.map(x => x ** (1 / 2.2)), dyed = new Set();
  for (const { mi, name } of own) if (/^(Fuzz\.\d )?Knit$/.test(name) && !dyed.has(mi.material)) { const m = mi.material, d = m.diffuse; dyed.add(m); m.diffuse.set(d.r * to[0] / was.r, d.g * to[1] / was.g, d.b * to[2] / was.b); m.update(); }
  skin.tuck(HANDS);
  for (const m of moves) { durations[m.name] = m.duration; body.anim.assignAnimation(m.name, m, undefined, 1, LOOPS.includes(m.name)); }
  body.addChild(group); body.addChild(line);
  return { group, line, place() { if (!line.enabled) return; lineTube(path(), tube); lay(); } };
}
