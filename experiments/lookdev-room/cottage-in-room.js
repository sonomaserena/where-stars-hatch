// The player's cottage in the look-dev room: a lawn of its own, a painted sky, and the house. The house is dressed and worked by
// game/src/look/cottageHouse.js, which the garden uses too (D-134). Its shapes come from cottage-shapes.js, made on the spot.
import * as C from './cottage.js';
import * as In from './cottage-inside.js';
import { cottageShapes } from './cottage-shapes.js';
import { cottageHouse } from '../../game/src/look/cottageHouse.js';
import { MOODS } from './nest-in-room.js';
import { nature } from './nature.js';

const RAD = Math.PI / 180, mix = (a, b, t) => a + (b - a) * t, clamp = x => Math.min(1, Math.max(0, x)), ease = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, lin = h => [1, 3, 5].map(i => (parseInt(h.slice(i, i + 2), 16) / 255) ** 2.2), seeded = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const UP = C.SIZE.step, BANDS = [-30, -8, -4, -2, -1, 0, 1, 2, 3, 5, 8, 14, 30, 60, 90];      // the sky's stripes, closest together where the eye rests
// page 3's twilight is a soft lavender, much lighter than the Nest's dusk
const TWILIGHT = { sun: '#d9b4d6', intensity: 0.62, sky: '#a99ad6', ground: '#a88a94', fill: 0.66, fog: '#b79fc0', top: '#6a5aa6', low: '#cfa9c4' };
const moodOf = (state, season) => C.STATES[state].mood === 'dusk' ? TWILIGHT : MOODS[season === 'winter' ? 'frost' : 'day'];
/** The ground: level round the house and down the path, then rolling away. */
export const lawn = (x, z) => { const r = Math.hypot(x, z); return -0.005 * Math.max(0, r - 7) ** 2 + 0.12 * ease(6, 10, r) * Math.sin(x * 0.45 + 1) * Math.cos(z * 0.38); };
/** Where the two of them stand to be measured: the doll by the door, Mrs. Birdsong on the lower step. */
export const STOOP = { doll: [-0.62, UP, 4.12, 6], guest: [0.42, UP - 0.20, 4.80, -4] };
/** And in the loft, at the rail, where ARC-001-interior-r01 stands her. */
export const ALOFT = [-0.55, UP + In.LOFT.deck, In.LOFT.edge - 0.42, 4];

export function cottage({ pc, app, make, sun, load }) {
  const plain = { shade: false }, device = app.graphicsDevice, root = new pc.Entity('the cottage and its lawn'); root.enabled = false; app.root.addChild(root);
  const grow = nature({ pc, app, make, hill: lawn }), { mesh, put } = grow, G = {}; let house = null, was = null, sculpt = null, fetched = null;
  // a layer the camera never draws and the sun does, so the roof and wall cast their shadow from something plain
  const shade = new pc.Layer({ name: 'the cottage’s shadow' }); app.scene.layers.push(shade); sun.light.layers = [...sun.light.layers, shade.id];
  const sky = new pc.Entity('sky'), DOME = { pos: [], nor: [], uv: [], col: [], idx: [] }; let dome, stars;

  function build() {
    { const o = { pos: [], uv: [], idx: [] }, A = 96, R = [...Array(46)].map((_, j) => 3.4 + 4.6 * (j / 24) * (j > 24 ? 1 + ((j - 24) / 21) ** 2 * 2.2 : 1)); R.forEach((r, j) => { for (let i = 0; i <= A; i++) { const a = i / A * Math.PI * 2, x = Math.sin(a) * r, z = Math.cos(a) * r; o.pos.push(x, lawn(x, z), z); o.uv.push(x * 0.12, -z * 0.12); if (j && i < A) { const b = j * (A + 1) + i, c = b - A - 1; o.idx.push(c, b, c + 1, c + 1, b, b + 1); } } });
      const m = new pc.Mesh(device); m.setPositions(o.pos); m.setNormals(pc.calculateNormals(o.pos, o.idx)); m.setUvs(0, o.uv); m.setUvs(1, o.uv); m.setIndices(o.idx); m.update(); put('lawn', m, make('MAT_MOSS_TERRAIN', { color: '#93a046', unit: 1 / 0.12 }), root, plain); }
    const feet = [[0, 0, 4.12]]; for (let i = -4; i <= 4; i++) feet.push([i * 0.46, 4.5, 0.62]); for (const [x, z, w] of C.FLAGS) feet.push([x, z, w * 0.94]); feet.push([C.POST[0], C.POST[2], 0.12]);
    grow.meadow(root, feet, { light: true, wide: 11.5, most: 1450, lush: (x, z) => 0.10 + 0.16 * ease(5.4, 4.2, Math.hypot(x, z)) - 0.25 * ease(1.5, 0.6, Math.abs(x - 0.1)) * ease(4.8, 5.4, z) });
    house = cottageHouse({ pc, app, make, shapes: cottageShapes(), sculpt, parent: root, shade }); for (const _ of house.build()); for (const _ of house.indoors());
    // ---- the sky: a painted bowl that goes wherever the eye goes ----
    BANDS.forEach((up, j) => { for (let i = 0; i <= 24; i++) { const v = up * RAD, a = i / 24 * Math.PI * 2; DOME.pos.push(Math.cos(v) * Math.sin(a) * 85, Math.sin(v) * 85, Math.cos(v) * Math.cos(a) * 85); DOME.uv.push(0, 0); if (j && i < 24) { const b = (j - 1) * 25 + i; DOME.idx.push(b, b + 1, b + 25, b + 1, b + 26, b + 25); } } }); DOME.nor = DOME.pos.map(x => -x / 85);
    const paintless = o => { const m = new pc.StandardMaterial(); Object.assign(m, { useLighting: false, useFog: false, diffuse: pc.Color.BLACK, emissive: new pc.Color(1, 1, 1), cull: pc.CULLFACE_NONE, depthWrite: false, ...o }); m.update(); return m; }; root.addChild(sky); G.air = paintless({ emissiveVertexColor: true, vertexColorGamma: false });
    { const r = seeded(15), o = { pos: [], nor: [], uv: [], col: [], idx: [] }; for (let i = 0; i < 420; i++) { const v = mix(8, 80, r() ** 1.6) * RAD, a = r() * 6.283, d = [Math.cos(v) * Math.sin(a), Math.sin(v), Math.cos(v) * Math.cos(a)], s = 0.045 + 0.075 * r() ** 4, x = [Math.cos(a), 0, -Math.sin(a)], y = [-Math.sin(v) * Math.sin(a), Math.cos(v), -Math.sin(v) * Math.cos(a)], f = o.pos.length / 3; for (const [p, q] of [[-1, 0], [0, -1], [1, 0], [0, 1]]) { o.pos.push(...d.map((k, m) => k * 84 + (x[m] * p + y[m] * q) * s)); o.nor.push(0, 1, 0); o.uv.push(0, 0); o.col.push(1, 1, 1, 1); } o.idx.push(f, f + 1, f + 2, f, f + 2, f + 3); } stars = put('stars', mesh(o), paintless({ emissive: new pc.Color(0.8, 0.76, 0.66), blendType: pc.BLEND_ADDITIVE }), sky, plain); }
  }
  function air(m) { const top = lin(m.top), low = lin(m.low); DOME.col = []; for (const up of BANDS) { const k = ease(-3, 34, up); for (let i = 0; i <= 24; i++) DOME.col.push(...low.map((x, n) => mix(x, top[n], k)), 1); } dome?.destroy(); dome = put('air', mesh(DOME), G.air, sky, { shade: false }); dome.render.receiveShadows = false; }
  return {
    states: C.STATES, joints: C.JOINTS,
    get tris() { let n = house ? house.tris : 0; if (root.enabled) for (const e of root.children) if (e !== house?.root) for (const r of e.findComponents('render')) if (r.enabled && r.entity.enabled) for (const mi of r.meshInstances) if (mi.visible) n += mi.mesh.primitive[0].count / 3 * (mi.instancingCount || 1); return Math.round(n); },
    mood: moodOf,
    /** Fetches the mailbox, once, before anything is drawn. */
    ready: () => fetched ||= Promise.all([load('starpost.glb', 'container'), load('starpost.jpg', 'texture')]).then(([file, t]) => { t.anisotropy = 4; const from = file.instantiateRenderEntity(), pieces = {}, at = {}; for (const r of from.findComponents('render')) { pieces[r.entity.name] = r.meshInstances[0].mesh; const p = r.entity.getLocalPosition(); at[r.entity.name] = [p.x, p.y, p.z]; } sculpt = { file, from, pieces, at, picture: t }; }).catch(e => { fetched = null; throw e; }),
    /** What it's asked for is in cottageHouse.js, show. tint: the hour's colour, for the lawn's flowers */
    show(on, o = {}) {
      root.enabled = on; if (!on) return; if (!house) build(); const { state = 'day', season = 'summer', tint = [1, 1, 1] } = o;
      if (was !== season) grow.season(season, tint); was = season; house.show(o); air(moodOf(state, season)); stars.enabled = C.STATES[state].mood === 'dusk';
    },
    step(dt, camera, snap, quiet) { if (!root.enabled) return; sky.setPosition(camera.getPosition()); house.step(dt, camera, snap, quiet); },
  };
}
