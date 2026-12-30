// The pat and the glance (2.17 D), worked out on the real bones: neither hand goes into any hairstyle, her head or the clothes she has on
import test from 'node:test';
import assert from 'node:assert/strict';
import { copyFileSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { Mat4, Quat, Vec3 } from 'playcanvas';
import { PAT, patPose, glancePose, reactionAt } from '../src/core/reactions.js';
import { HAIR, OUTFITS } from '../src/core/you.js';

const dir = fileURLToPath(new URL('../../assets/residents/', import.meta.url)), box = mkdtempSync(tmpdir() + '/reactions-');
copyFileSync(dir + 'draco/draco_decoder_gltf.js', box + '/draco.cjs');
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'draco3d.decoder': await createRequire(import.meta.url)(box + '/draco.cjs')({ wasmBinary: readFileSync(dir + 'draco/draco_decoder_gltf.wasm') }) });
rmSync(box, { recursive: true });
const open = async f => (await io.readBinary(new Uint8Array(readFileSync(dir + 'light/' + f)))).getRoot();
const doll = await open('player-bare.glb'), skin = doll.listSkins()[0], joints = skin.listJoints(), names = joints.map(j => j.getName()), parent = {};
for (const j of joints) for (const c of j.listChildren()) parent[c.getName()] = j.getName();
const binds = names.map((_, i) => { const m = new Mat4(); m.data.set(skin.getInverseBindMatrices().getElement(i, [])); return m; });
const idle = Object.fromEntries(joints.map(j => [j.getName(), { t: j.getTranslation(), q: j.getRotation(), s: j.getScale() }]));
for (const c of doll.listAnimations().find(a => a.getName() === 'Idle').listChannels()) { const l = idle[c.getTargetNode().getName()], k = { rotation: 'q', translation: 't', scale: 's' }[c.getTargetPath()]; if (l && k) l[k] = c.getSampler().getOutput().getElement(0, []); }

function* vertices(root, want) {
  for (const n of root.listNodes()) for (const p of n.getMesh()?.listPrimitives() || []) {
    if (!want(p.getMaterial()?.getName(), n.getMesh().getName())) continue;
    const at = k => p.getAttribute(k), P = at('POSITION'), N = at('NORMAL'), J = at('JOINTS_0'), W = at('WEIGHTS_0');
    for (let i = 0; i < P.getCount(); i++) yield { p: P.getElement(i, []), n: N.getElement(i, []), j: J?.getElement(i, []), w: W?.getElement(i, []) };
  }
}
// where the bones go from one frame, and where a point on the skin lands, in another bone's own space
function posed(f) {
  const L = structuredClone(idle), q = new Quat(), W = {};
  for (const b in f?.arm) { q.slerp(new Quat(...L[b].q), new Quat(...f.arm[b]), f.k); L[b].q = [q.x, q.y, q.z, q.w]; }
  q.setFromEulerAngles(f?.head.pitch || 0, f?.head.yaw || 0, f?.head.roll || 0).mul(new Quat(...L.Head.q)); L.Head.q = [q.x, q.y, q.z, q.w];
  const world = n => W[n] ||= (m => parent[n] ? new Mat4().mul2(world(parent[n]), m) : m)(new Mat4().setTRS(new Vec3(...L[n].t), new Quat(...L[n].q), new Vec3(...L[n].s)));
  return (pts, bone) => {
    const inv = world(bone).clone().invert(), M = names.map((n, i) => new Mat4().mul2(inv, new Mat4().mul2(world(n), binds[i]))), o = new Vec3(), v = new Vec3();
    return pts.map(({ p, j, w }) => { const c = [0, 0, 0]; for (let k = 0; k < 4; k++) if (w[k]) { M[j[k]].transformPoint(v.set(...p), o); c[0] += w[k] * o.x; c[1] += w[k] * o.y; c[2] += w[k] * o.z; } return c; });
  };
}
const top = v => names[v.j[v.w.indexOf(Math.max(...v.w))]], CELL = 0.04, key = (x, y, z) => `${x},${y},${z}`, cell = p => p.map(x => Math.floor(x / CELL));
const grid = pts => { const g = new Map(); for (const v of pts) { const k = key(...cell(v.p)); if (!g.has(k)) g.set(k, []); g.get(k).push(v); } return g; };
// the share of these points on the wrong side of the nearest wool
function sunk(points, wool) {
  let n = 0;
  for (const c of points) {
    const g = cell(c); let best = Infinity, side = 0;
    for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (let d = -1; d < 2; d++) for (const s of wool.get(key(g[0] + a, g[1] + b, g[2] + d)) || []) { const v = c.map((x, i) => x - s.p[i]), l = Math.hypot(...v); if (l < best) { best = l; side = v[0] * s.n[0] + v[1] * s.n[1] + v[2] * s.n[2]; } }
    if (side < -0.004) n++;
  }
  return n / points.length;
}
const head = [...vertices(doll, (m, n) => n === 'Head')].map(v => { const o = new Vec3(), b = binds[names.indexOf('Head')]; b.transformPoint(new Vec3(...v.p), o); const p = [o.x, o.y, o.z]; b.transformVector(new Vec3(...v.n), o).normalize(); return { p, n: [o.x, o.y, o.z] }; });
const wears = {}; for (const { key: k } of OUTFITS) { const own = k === 'default', out = own ? null : await open(`player-outfit-${k}.glb`), all = [...vertices(doll, (m, n) => n === 'Body' && (m === 'Skin felt' || own)), ...(out ? vertices(out, (m, n) => !/Loose|Fuzz/.test(m) && n !== 'Limb shade') : [])]; wears[k] = { hands: Object.fromEntries(['L', 'R'].map(s => [s, all.filter(v => /^(Forearm|Hand|Fingers|Thumb)/.test(top(v)) && top(v).endsWith('.' + s)).filter((_, i) => i % 9 === 0)])), chest: all.filter(v => /^(Spine|Pelvis)/.test(top(v))) }; }
const TIMES = { pat: [0.3, 0.45, 0.65, 0.8, 1.06, 1.3, 1.5], glance: [0.3, 0.6, 1, 1.4, 1.7] };

test('every style has a place to be patted, within reach, with no wrung wrist', () => {
  assert.deepEqual(Object.keys(PAT).sort(), HAIR.map(h => h.key).sort());
  for (const k in PAT) for (const away of [0, 0.05]) { const p = patPose(k, away); assert.ok(p.short < 0.02, k + ' is out of reach'); for (const q of [p.UpperArm, p.Forearm, p.Hand]) assert.ok(Math.abs(Math.hypot(...q) - 1) < 1e-3); }
  for (const a of [-18, 0, 18]) assert.ok(glancePose(a).short < 0.02);
});

for (const { key: style } of HAIR) test(`neither hand goes into ${style}, or her head, in any sleeve`, async () => {
  const wool = grid(vertices(await open(`player-hair-${style}.glb`), m => /yarn/i.test(m))), felt = grid(head);
  for (const k in wears) for (const [kind, side] of [['pat', 'R'], ['glance', 'L']]) for (const t of TIMES[kind]) {
    const at = posed(reactionAt(kind, t, style))(wears[k].hands[side], 'Head');
    assert.ok(sunk(at, wool) < 0.02, `${kind} ${t}: in the wool in ${k}`); assert.equal(sunk(at, felt), 0, `${kind} ${t}: in her head in ${k}`);
  }
});

test('the glancing arm goes round the hoodie and every other front, no closer than it hangs at rest', () => {
  const ring = ([x, y, z]) => [Math.floor(y / 0.03) + ':' + Math.floor(Math.atan2(x, z) / Math.PI * 24), Math.hypot(x, z)];
  for (const k in wears) {
    const front = {}; for (const p of posed()(wears[k].chest, 'Spine')) { const [c, l] = ring(p); front[c] = Math.max(front[c] || 0, l); }
    const into = f => Math.max(...posed(f)(wears[k].hands.L, 'Spine').map(p => { const [c, l] = ring(p); return front[c] ? front[c] - l : -1; })), rest = into();
    for (const t of [0.1, 0.25, ...TIMES.glance, 1.95]) assert.ok(into(reactionAt('glance', t, 'crop')) < Math.max(0, rest) + 0.012, `${k} at ${t}`);
  }
});

test('they start and finish at rest, and are over', () => {
  for (const [kind, end] of [['pat', 1.9], ['glance', 2.1]]) { assert.equal(reactionAt(kind, 0, 'crop').k, 0); assert.ok(reactionAt(kind, end - 0.01, 'crop').k < 0.01); assert.equal(reactionAt(kind, end, 'crop'), null); assert.equal(reactionAt(kind, -1, 'crop'), null); }
});
