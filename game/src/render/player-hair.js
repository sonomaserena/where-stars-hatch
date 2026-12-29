// The player's hair (CH-11, build plan 2.3): a style made on its own, hung from the Head bone, and the dye for any style, the buns
// included. Cloth, light and shade are felt-yarn.js's own. The styles come from experiments/player-yarn/hair.py.
import { glowFor } from './felt-yarn.js';
import { createSway, solidsFrom } from '../core/hair-sway.js';

const lum = c => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
const apart = new WeakSet();      // the wool of a style made on its own, not the buns. Kept by material, because the game swaps the pieces for new ones as you arrive
const pieces = e => e.findComponents('render').flatMap(r => r.meshInstances.map(mi => ({ mi, m: mi.material, who: r.entity.name })));

/** Hangs a style from the head. wool: feltYarn's. Its points hold the shade between the curls, and no colour. */
export function wearHair(wool, body, resource) {
  const hair = resource.instantiateRenderEntity({ castShadows: true, receiveShadows: true });
  for (const { m } of pieces(hair)) { apart.add(m); if (m.name === 'Hair yarn') { m.diffuseVertexColor = false; m.aoVertexColor = true; m.aoVertexColorChannel = 'r'; } }
  wool.dress(hair); body.findByName('Head').addChild(hair); return hair;
}

/** For a style that hangs: moves its bones, once a frame, after the body has its pose. Null for one that doesn't. size: how big they stand
 *  now, because the swing is worked out at the model's own size. still: motion is reduced, so it hangs without swinging. */
export function swayHair(pc, body, hair) {
  const bones = []; for (let i = 0, a; (a = hair.findByName(`Sway ${i} a`)); i++) bones.push(['a', 'b', 'c'].map(k => k === 'a' ? a : hair.findByName(`Sway ${i} ${k}`))); if (!bones.length) return null;
  const sum = (p, q) => p.map((x, i) => x + q[i]), at = e => { const p = e.getLocalPosition(); return [p.x, p.y, p.z]; }, head = body.findByName('Head'), v = new pc.Vec3(), q = new pc.Quat(), named = {};
  const sway = createSway(bones.map(([a, b, c]) => { const p = at(a), r = sum(p, at(b)); return { a: p, b: r, c: sum(r, at(c)) }; })); let size = 0;
  return (dt, still = false) => {
    const big = head.getWorldTransform().getScale(v).x; if (Math.abs(big - size) > 1e-4) { sway.reset(); size = big; }
    const spot = (n, p) => { (named[n] ||= body.findByName(n)).getWorldTransform().transformPoint(v.set(p[0], p[1], p[2]), v); return [v.x / big, v.y / big, v.z / big]; }, r = head.getRotation(), quat = [r.x, r.y, r.z, r.w], u = body.up;
    sway.step(dt, { pos: spot('Head', [0, 0, 0]), quat }, solidsFrom(spot, quat, sway.long), { still, up: [u.x, u.y, u.z] }).forEach((turns, i) => turns.forEach((t, k) => bones[i][k].setLocalRotation(q.set(t[0], t[1], t[2], t[3]))));
  };
}

/** Dyes the hair, the loose wool lying in it and the brows. yarn: the colour the wool takes, in linear light.
 *  asMade: the buns go back to their own. Always worked out from how each was made, never from the last dye. */
export function dyeHair(pc, body, { yarn, brow, asMade }) {
  for (const { mi, m, who } of pieces(body)) {
    if (/^Brow/.test(who)) repaint(pc, mi, null, brow);
    else if (m.name === 'Hair yarn') {
      const was = made(m), bun = !apart.has(m), own = bun && asMade, c = own ? was.linear : bun ? was.linear.map((x, i) => x * yarn[i] / BUNS[i]) : yarn, glow = own ? was.sheen : glowFor('hair', c);
      m.diffuse = new pc.Color(...c.map(x => x ** (1 / 2.2))); m.sheen = new pc.Color(...glow); m.update();
    } else if (m.name === 'Loose wool' && apart.has(m)) { m.diffuse = new pc.Color(...loose(yarn).map(x => x ** (1 / 2.2))); m.update(); }
    else if (m.name === 'Loose wool') repaint(pc, mi, 'Head', !asMade && loose(yarn));
  }
}
// the buns were painted before they were dyed: what their own colour would be on the new styles' scale, fitted in the studio
const BUNS = [0.93, 0.45, 0.225];
// a single fibre catches more light than the rope it came from, in the same dye
const loose = c => c.map(x => Math.min(1, x * (lum(c) < 0.1 ? 1.9 : 1.5)));
const began = new WeakMap(), made = m => { if (!began.has(m)) began.set(m, { linear: [m.diffuse.r, m.diffuse.g, m.diffuse.b].map(x => x ** 2.2), sheen: [m.sheen.r, m.sheen.g, m.sheen.b] }); return began.get(m); };

// New colours for a mesh's points, or only those held by one bone, each as light or dark beside the rest as it was. No colour: its own back
const first = new WeakMap(), SIZE = { Float32Array: 1, Uint16Array: 65535, Uint8Array: 255 };
function repaint(pc, mi, bone, colour) {
  const { mesh } = mi; if (!colour && !first.has(mesh)) return;
  const vb = mesh.vertexBuffer, n = vb.numVertices, el = vb.format.elements.find(e => e.name === pc.SEMANTIC_COLOR), T = { [pc.TYPE_FLOAT32]: Float32Array, [pc.TYPE_UINT16]: Uint16Array }[el.dataType] || Uint8Array, full = SIZE[T.name] || 255, B = T.BYTES_PER_ELEMENT;
  const step = el.stride / B, from = el.offset / B;
  if (!first.has(mesh)) {
    const all = new T(vb.lock()), on = []; const j = [], w = [];
    if (bone) { mesh.getVertexStream(pc.SEMANTIC_BLENDINDICES, j); mesh.getVertexStream(pc.SEMANTIC_BLENDWEIGHT, w); }
    const head = bone && mi.skinInstance.bones.findIndex(b => b.name === bone);
    for (let i = 0; i < n; i++) if (!bone || j[i * 4] === head && w[i * 4] >= w[i * 4 + 1] + w[i * 4 + 2] + w[i * 4 + 3]) on.push(i);
    const was = on.map(i => [0, 1, 2].map(q => all[i * step + from + q] / full)), light = was.map(lum), mid = [...light].sort((a, b) => a - b)[light.length >> 1] || 1; vb.unlock();
    first.set(mesh, { on, was, shade: light.map(x => Math.min(1.6, Math.max(0.5, x / mid))) });
  }
  const { on, was, shade } = first.get(mesh), all = new T(vb.lock());
  on.forEach((i, k) => { for (let q = 0; q < 3; q++) { const x = (colour ? Math.min(1, colour[q] * shade[k]) : was[k][q]) * full; all[i * step + from + q] = full === 1 ? x : Math.round(x); } });
  vb.unlock();
}
