// The player's hair (CH-11, build plan 2.3): a style made on its own, hung from the Head bone, and the dye for any style, the buns
// included. Cloth, light and shade are felt-yarn.js's own. The styles come from experiments/player-yarn/hair.py.
import { glowFor } from './felt-yarn.js';
import { createSway, solidsFrom } from '../core/hair-sway.js';

const lum = c => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
const NAP = 'Fuzz.1 Hair yarn';      // clipped wool: the fade's sides and the shaved head. It thins away to skin in its own points
const buns = new WeakSet();
const apart = new WeakSet();      // the wool of a style made on its own, not the buns. Kept by material, because the game swaps the pieces for new ones as you arrive
const pieces = e => e.findComponents('render').flatMap(r => r.meshInstances.map(mi => ({ mi, m: mi.material, who: r.entity.name })));

/** Hangs a style from the head. wool: feltYarn's. Its points hold the shade between the curls, and no colour. */
export function wearHair(wool, body, resource) {
  const hair = resource.instantiateRenderEntity({ castShadows: true, receiveShadows: true });
  for (const { m, who } of pieces(hair)) {
    if (who === 'Two buns') { buns.add(m); continue; }
    apart.add(m);
    if (m.name === 'Hair yarn') { m.diffuseVertexColor = false; m.aoVertexColor = true; m.aoVertexColorChannel = 'r'; }
  }
  wool.dress(hair); for (const { m } of pieces(hair)) hollowed(m);
  body.findByName('Head').addChild(hair); return hair;
}

// What the gaps in the yarn turn to is written into the shader as a warm brown, which leaves pale dyes looking muddy. The same brown is
// made a number here, before the hair is first drawn, so a dye can lean it toward its own colour without a new shader
const NAP_THINS = `uniform float material_opacity;
uniform float material_alphaDitherScale;
void getOpacity() {
  float t = clamp(vVertexColor.a, 0.0, 1.0), first = texture2DBias({STD_OPACITY_TEXTURE_NAME}, {STD_OPACITY_TEXTURE_UV}, {STD_TEXTURE_BIAS}).{STD_OPACITY_TEXTURE_CHANNEL};
  dAlpha = clamp((1.3 * t - 0.15 - first) / 0.5 + 0.5, 0.0, 1.0) * clamp(t * 8.0, 0.0, 1.0);
}`;      // clipped wool thins hair by hair. Alpha alone has four steps on a phone, and they showed as rings round the head
const HOLLOW = /vec3\(([\d.]+), ?([\d.]+), ?([\d.]+)\)/, warm = new WeakMap();
function hollowed(m) {
  if (m.name === NAP) { m.getShaderChunks('glsl').set('opacityPS', NAP_THINS); m.shaderChunksVersion = '2.24'; m.update(); return; }
  const chunks = m.getShaderChunks?.('glsl'), code = chunks?.get('aoDiffuseOccPS'), was = code && HOLLOW.exec(code); if (!was || warm.has(m)) return;
  chunks.set('aoDiffuseOccPS', 'uniform vec3 uHollow;\n' + code.replace(HOLLOW, 'uHollow')); warm.set(m, was.slice(1).map(Number)); m.setParameter('uHollow', warm.get(m)); m.update();
}
/** shade: which way a dye's gaps lean, as deep as they always were. Without one they're the brown they've always been. */
export const hollowFor = (brown, shade) => shade ? shade.map(x => x * lum(brown) / lum(shade)) : brown;

/** For a style that hangs: moves its bones, once a frame, after the body has its pose. Null for one that doesn't. size: how big they stand
 *  now, because the swing is worked out at the model's own size. still: motion is reduced, so it hangs without swinging.
 *  more: what else it can lie against just now, as solidsFrom gives them, in the world: somebody in their arms. */
export function swayHair(pc, body, hair) {
  const bones = []; for (let i = 0, a; (a = hair.findByName(`Sway ${i} a`)); i++) bones.push(['a', 'b', 'c'].map(k => k === 'a' ? a : hair.findByName(`Sway ${i} ${k}`))); if (!bones.length) return null;
  const sum = (p, q) => p.map((x, i) => x + q[i]), at = e => { const p = e.getLocalPosition(); return [p.x, p.y, p.z]; }, head = body.findByName('Head'), v = new pc.Vec3(), q = new pc.Quat(), named = {};
  const sway = createSway(bones.map(([a, b, c]) => { const p = at(a), r = sum(p, at(b)); return { a: p, b: r, c: sum(r, at(c)) }; })); let size = 0;
  return (dt, still = false, more = []) => {
    const big = head.getWorldTransform().getScale(v).x; if (Math.abs(big - size) > 1e-4) { sway.reset(); size = big; }
    const spot = (n, p) => { (named[n] ||= body.findByName(n)).getWorldTransform().transformPoint(v.set(p[0], p[1], p[2]), v); return [v.x / big, v.y / big, v.z / big]; }, r = head.getRotation(), quat = [r.x, r.y, r.z, r.w], u = body.up;
    sway.step(dt, { pos: spot('Head', [0, 0, 0]), quat }, [...solidsFrom(spot, quat, sway.long), ...more.map(([a, b, r]) => [a.map(x => x / big), b.map(x => x / big), r, null])], { still, up: [u.x, u.y, u.z] }).forEach((turns, i) => turns.forEach((t, k) => bones[i][k].setLocalRotation(q.set(t[0], t[1], t[2], t[3]))));
  };
}

/** Dyes the hair, the loose wool lying in it and the brows. yarn: the colour the wool takes, in linear light.
 *  asMade: the buns go back to their own. Always worked out from how each was made, never from the last dye. */
export function dyeHair(pc, body, { yarn, brow, asMade, shade }) {
  for (const { mi, m, who } of pieces(body)) {
    if (warm.has(m)) m.setParameter('uHollow', hollowFor(warm.get(m), shade));
    if (/^Brow/.test(who)) repaint(pc, mi, brow);
    else if (m.name === 'Hair yarn') {
      const was = made(m), bun = !apart.has(m), own = bun && asMade, c = own ? was.linear : bun ? was.linear.map((x, i) => x * yarn[i] / BUNS[i]) : yarn, glow = own ? was.sheen : glowFor('hair', c);
      m.diffuse = new pc.Color(...c.map(x => x ** (1 / 2.2))); m.sheen = new pc.Color(...glow); m.update();
    } else if (m.name === NAP && apart.has(m)) { m.diffuse = new pc.Color(...yarn.map(x => x ** (1 / 2.2))); m.sheen = new pc.Color(...glowFor('hair', yarn).map(x => x * 0.35)); m.update(); }      // a full glow turns ashy where it thins over skin
    else if (m.name === 'Loose wool' && apart.has(m)) { m.diffuse = new pc.Color(...loose(yarn).map(x => x ** (1 / 2.2))); m.update(); }
    else if (buns.has(m) && m.name === 'Loose wool') repaint(pc, mi, !asMade && loose(yarn));
  }
}
// the buns were painted before they were dyed: what their own colour would be on the new styles' scale, fitted in the studio
const BUNS = [0.93, 0.45, 0.225];
// a single fibre catches more light than the rope it came from, in the same dye
const loose = c => c.map(x => Math.min(1, x * (lum(c) < 0.1 ? 1.9 : 1.5)));
const began = new WeakMap(), made = m => { if (!began.has(m)) began.set(m, { linear: [m.diffuse.r, m.diffuse.g, m.diffuse.b].map(x => x ** 2.2), sheen: [m.sheen.r, m.sheen.g, m.sheen.b] }); return began.get(m); };

// New colours for a mesh's points, each as light or dark beside the rest as it was. No colour: its own back
const first = new WeakMap(), SIZE = { Float32Array: 1, Uint16Array: 65535, Uint8Array: 255 };
function repaint(pc, mi, colour) {
  const { mesh } = mi; if (!colour && !first.has(mesh)) return;
  const vb = mesh.vertexBuffer, n = vb.numVertices, el = vb.format.elements.find(e => e.name === pc.SEMANTIC_COLOR), T = { [pc.TYPE_FLOAT32]: Float32Array, [pc.TYPE_UINT16]: Uint16Array }[el.dataType] || Uint8Array, full = SIZE[T.name] || 255, B = T.BYTES_PER_ELEMENT;
  const step = el.stride / B, from = el.offset / B;
  if (!first.has(mesh)) {
    const all = new T(vb.lock()), on = Array.from({ length: n }, (_, i) => i);
    const was = on.map(i => [0, 1, 2].map(q => all[i * step + from + q] / full)), light = was.map(lum), mid = [...light].sort((a, b) => a - b)[light.length >> 1] || 1; vb.unlock();
    first.set(mesh, { on, was, shade: light.map(x => Math.min(1.6, Math.max(0.5, x / mid))) });
  }
  const { on, was, shade } = first.get(mesh), all = new T(vb.lock());
  on.forEach((i, k) => { for (let q = 0; q < 3; q++) { const x = (colour ? Math.min(1, colour[q] * shade[k]) : was[k][q]) * full; all[i * step + from + q] = full === 1 ? x : Math.round(x); } });
  vb.unlock();
}
