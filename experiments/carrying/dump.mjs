// Unpacks the accepted player, six outfits, hair and little ones into plain numbers for rig.py. Reads only; nothing here changes an asset.
// node experiments/carrying/dump.mjs WORKDIR
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { decode } from '../../asset-foundry/validators/rig.mjs';
import { prepareCreature, FAMILIES, BUDLINGS, creaturePose, makeTrail } from '../../game/src/core/creatures.js';
import { HAIR, OUTFITS, SIZE, handPose } from '../../game/src/core/you.js';
const out = process.argv[2], R = new URL('../../assets/', import.meta.url); mkdirSync(out, { recursive: true });
const rows = a => [...Array(a.getCount()).keys()].map(i => a.getElement(i, [])), index = {};
function save(name, parts) {
  const V = [], N = [], J = [], W = [], F = [], tags = []; let n = 0;
  for (const p of parts) { for (const [a, b] of [[V, p.V], [N, p.N], [J, p.J], [W, p.W]]) for (const r of b) a.push(...r); for (const i of p.F) F.push(i + n); tags.push([p.tag, n, n += p.V.length]); }
  for (const [k, a] of Object.entries({ V: Float32Array.from(V), N: Float32Array.from(N), J: Uint16Array.from(J), W: Float32Array.from(W), F: Uint32Array.from(F) })) writeFileSync(`${out}/${name}.${k}`, a);
  return tags;
}
const meshes = root => root.listNodes().flatMap(n => (n.getMesh()?.listPrimitives() || []).filter(p => p.getAttribute('JOINTS_0') && p.getMode() === 4).map(p => ({ tag: p.getMaterial()?.getName(),
  V: rows(p.getAttribute('POSITION')), N: p.getAttribute('NORMAL') ? rows(p.getAttribute('NORMAL')) : rows(p.getAttribute('POSITION')).map(() => [0, 0, 0]), J: rows(p.getAttribute('JOINTS_0')), W: rows(p.getAttribute('WEIGHTS_0')), F: [...p.getIndices().getArray()] })));
const skeleton = root => { const s = root.listSkins()[0], j = s.listJoints(); return { bones: j.map(n => ({ name: n.getName(), up: j.indexOf(n.getParentNode()), t: n.getTranslation(), q: n.getRotation() })), ib: rows(s.getInverseBindMatrices()) }; };
const body = await decode(readFileSync(new URL('residents/light/player-bare.glb', R)));
index.player = { ...skeleton(body), parts: save('player', meshes(body)), size: SIZE, clips: {} };
for (const c of body.listAnimations()) { const t = index.player.clips[c.getName()] = {}; for (const ch of c.listChannels()) { const s = ch.getSampler(); (t[ch.getTargetNode().getName()] ??= {})[ch.getTargetPath()] = [[...s.getInput().getArray()], rows(s.getOutput())]; } }
index.hand = { L: handPose('.L', 1), R: handPose('.R', 1) };
index.outfits = {}; for (const o of OUTFITS) if (o.file) index.outfits[o.key] = { file: o.file, parts: save(o.file, meshes(await decode(readFileSync(new URL(`residents/light/${o.file}.glb`, R))))) };
index.hair = {}; for (const h of HAIR) { const r = await decode(readFileSync(new URL(`residents/light/${h.file}.glb`, R))), parts = r.listNodes().flatMap(n => (n.getMesh()?.listPrimitives() || []).map(p => { const V = rows(p.getAttribute('POSITION')), m = n.getWorldMatrix(); return { tag: p.getMaterial().getName(), V, N: V.map(() => [0, 0, 0]), J: V.map(() => [3, 0, 0, 0]), W: V.map(() => [1, 0, 0, 0]), F: [...(p.getIndices()?.getArray() || V.keys())] }; })); index.hair[h.key] = { file: h.file, parts: save(h.file, parts) }; }
index.little = {};
for (const [stage, set, dir] of [['hatchling', FAMILIES, 'hatchlings'], ['budling', BUDLINGS, 'budlings']]) for (const k in set) {
  const spec = set[k], prep = prepareCreature(new Uint8Array(readFileSync(new URL(`${dir}/${spec.file}`, R))), k, null, stage), P = prep.felt(), c = P.coat, n = c.pos.length / 3, name = `${stage}-${k}`;
  const r = (a, m, f = 1) => [...Array(n).keys()].map(i => [...a.slice(i * m, i * m + m)].map(x => x * f));
  const poses = {}; for (const [q, s] of Object.entries({ sit: {}, lounge: { lounge: true }, nap: { asleep: true } })) { const trail = makeTrail(), step = trail.step([0, 0, 0, 1], 1 / 60); let p; for (let i = 0; i < 300; i++) p = creaturePose(prep.bones, { t: i / 60, eyes: 1, trail: step, ...s }); poses[q] = { turns: p.turns, shifts: p.shifts, sizes: p.sizes, spins: p.spins, chest: p.chest }; }
  index.little[name] = { bones: P.bones, chest: spec.bones.chest, scale: prep.scale / SIZE, floor: prep.floor / SIZE, poses, parts: save(name, [{ tag: 'coat', V: r(c.pos, 3), N: r(c.nor, 3, 1 / 127), J: r(c.jnt, 4), W: r(c.wgt, 4, 1 / 255), F: [...c.idx] }]) };
}
writeFileSync(out + '/index.json', JSON.stringify(index)); console.log(Object.keys(index.little), Object.keys(index.outfits), Object.keys(index.hair));
