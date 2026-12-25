// Puts the cloths on the planets from planets.js and hangs them in the look-dev room. Built the first time anybody asks.
// What they wear is in game/src/look/skyCloths.js, which the game's own faraway view dresses them from too
import { PLANETS, fibre, clump, stitch } from './planets.js';
import { COMPANY, grain } from './company.js';
import { SCENES, PHASES, PHASE } from './moments.js';
import { skyCloths, outfit, weld } from '../../game/src/look/skyCloths.js';
import { openGrove } from '../../game/src/core/grove.js';
import { moonTonight } from '../../game/src/core/sky.js';

export function planets({ pc, app, make, mesh, put }) {
  const root = new pc.Entity('planets'), kept = {}; root.setLocalPosition(0, 0, AWAY); root.enabled = false; app.root.addChild(root); let cloths = null, small = null; const sew = () => cloths ||= skyCloths({ pc, app, make });
  const hang = id => kept[id] ||= { ...clothe(id, root), at: [0, 0], size: PLANETS[id].size, beat: Object.keys(PLANETS).indexOf(id) * 1.7 };
  // awake: made with one eye that opens. `lids` are what's seen when it's shut, `eyes` when it's open
  // Every planet's fuzz is one loop of wool, drawn thousands of times. Hold on to it, or it's thrown out with the first scene that wore it
  function keep(m) { m.incRefCount(); return m; }
  // thin: for one hung small and far off, one loose fibre in how many
  function clothe(id, parent, awake, thin = 1) {
    const C = sew(), P = PLANETS[id], p = outfit(id, P.grow(awake)), e = new pc.Entity(id), body = new pc.Entity(id + ' asleep'), lids = [], eyes = []; e.addChild(body); parent.addChild(e); body.setLocalEulerAngles(...P.hang); small ||= { fibre: keep(mesh(fibre())), clump: keep(mesh(clump())), stitch: keep(mesh(stitch())) }; let tris = 0;
    for (const { name, o, wears, weld: joined, shade, part } of p.pieces) { if (!o.nor.length) o.nor = pc.calculateNormals(o.pos, o.idx); if (joined) weld(o); const made = put(name, mesh(o), C[wears], body, { shade }); if (part === 'lid') lids.push(made); if (part === 'eye') eyes.push(made); tris += o.idx.length / 3; }
    for (const { many: all, wears, dye, shape } of p.lots) { const many = fewer(all, thin); put(shape, small[shape], C.of(wears, dye), body, { many, shade: false }); tris += many.length / 16 * small[shape].primitive[0].count / 3; }
    return { e, body, lids, eyes, tris: Math.round(tris) };
  }
  // The Moon, the astronaut and the stars come in groups, so the washing can swing and each star can bob by itself
  function hangCompany(id) {
    if (kept[id]) return kept[id]; const C = sew(), P = COMPANY[id], e = new pc.Entity(id), body = new pc.Entity(id + ' adrift'), groups = []; e.addChild(body); root.addChild(e); small ||= { fibre: keep(mesh(fibre())), clump: keep(mesh(clump())), stitch: keep(mesh(stitch())) }; small.grain ||= keep(mesh(grain())); let tris = 0;
    P.grow().forEach((g, i) => { const h = new pc.Entity(id + ' ' + i); h.setLocalPosition(...g.at); body.addChild(h); groups.push({ h, ...g });
      for (const { wears, o, shade } of g.pieces) { if (!o.nor.length) o.nor = pc.calculateNormals(o.pos, o.idx); weld(o); put(wears, mesh(o), C[wears], h, { shade }); tris += o.idx.length / 3; }
      for (const { shape, dye, many, wears } of g.lots) if (many.length) { put(shape, small[shape], C[wears](dye), h, { many, shade: shape === 'grain' }); tris += many.length / 16 * small[shape].primitive[0].count / 3; } });
    return kept[id] = { e, body, groups, tris: Math.round(tris), size: P.size, hang: P.hang, beat: Object.keys(COMPANY).indexOf(id) * 1.3 + 0.6 };
  }
  // The little planet's trees are the garden's own, a file for each season. Fetched when a scene with the planet in it is asked for,
  // and only the last season is kept
  let pack = null; async function ready(id, season, near) { if (!SCENES[id]?.season || pack?.season === season) return; const r = await fetch(near(`grove-${season}.bin`)); if (!r.ok) throw new Error('no trees'); pack = { season, grove: openGrove(new Uint8Array(await r.arrayBuffer())) }; }
  // One moment in the sky at a time: hung when it's asked for, and taken down again for the next, so a phone never carries them all
  const dyes = {}, dyed = (wears, c) => dyes[wears + c] ||= cloths[wears](c), FAR = 3.7;
  // own: made at Mrs. Birdsong's own size, so nothing about her has to change
  const scaleOf = P => P.own || FAR / P.view.tall;
  let scene = null; const takeDown = () => { if (!scene) return; for (const r of scene.e.findComponents('render')) for (const m of r.meshInstances) m.instancingData?.vertexBuffer?.destroy(); scene.e.destroy(); for (const m of scene.papers) { m.emissiveMap.destroy(); m.destroy(); } scene = null; };
  // the combed wool: drawn once on a cloth of its own. It carries its own light, as painted, so nothing is lost in the dark
  function spread({ at: [x0, y0, x1, y1], grain, side, draw }) { const c = document.createElement('canvas'); c.width = grain; c.height = Math.min(2048, Math.round(grain * (y1 - y0) / (x1 - x0))); draw(c.getContext('2d'), c.width, c.height); const t = new pc.Texture(app.graphicsDevice, { width: c.width, height: c.height, format: pc.PIXELFORMAT_SRGBA8, mipmaps: true, anisotropy: 8, addressU: pc.ADDRESS_MIRRORED_REPEAT, addressV: pc.ADDRESS_MIRRORED_REPEAT }); t.setSource(c); const m = new pc.StandardMaterial(); Object.assign(m, { diffuse: new pc.Color(0, 0, 0), specular: new pc.Color(0, 0, 0), useLighting: false, useSkybox: false, useFog: false, useTonemap: false, emissive: new pc.Color(1, 1, 1), emissiveMap: t }); if (side) Object.assign(m, { opacityMap: t, opacityMapChannel: 'a', blendType: pc.BLEND_NORMAL, depthWrite: false }); m.update(); return m; }
  function hung(name, { at: [x0, y0, x1, y1], tiles = 0, side = 0 }, m, h) { const u0 = side < 0 ? -1 : -tiles, u1 = side > 0 ? 2 : 1 + tiles, v0 = -tiles, v1 = 1 + tiles, X = u => x0 + (x1 - x0) * u, Y = v => y0 + (y1 - y0) * v, o = { pos: [X(u0), Y(v0), 0, X(u1), Y(v0), 0, X(u1), Y(v1), 0, X(u0), Y(v1), 0], nor: [0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1], uv: [u0, 1 - v0, u1, 1 - v0, u1, 1 - v1, u0, 1 - v1], col: Array(16).fill(1), idx: [0, 1, 2, 0, 2, 3] }; put(name, mesh(o), m, h, { shade: false }).render.receiveShadows = false; }
  function hangScene(id, phase, season) {
    const name = id + (id === 'phases' ? phase : '') + (SCENES[id].season ? season : ''); if (scene?.name === name) return scene; takeDown(); const C = sew(), P = SCENES[id], e = new pc.Entity(id), k = scaleOf(P), groups = [], own = {}, papers = []; for (const s of ['fibre', 'stitch', 'grain']) own[s] = mesh({ fibre, stitch, grain }[s]()); let tris = 0; e.setLocalScale(k, k, k); root.addChild(e);
    const now = moonTonight(new Date()), made = P.grow(phase === 'tonight' || !PHASE[phase] ? [now.lit, now.waxing] : PHASE[phase], { season, grove: P.season && pack?.season === season ? pack.grove : null });
    for (const g of made) { const h = new pc.Entity(id); (g.on ? groups.find(q => q.g === g.on).h : e).addChild(h); h.setLocalPosition(...g.at); h.setLocalEulerAngles(...(g.turn || [0, 0, 0])); if (g.size) h.setLocalScale(g.size, g.size, g.size); groups.push({ h, g });
      for (const { wears, o, shade, paint, whole } of g.pieces) { if (paint) { const m = spread(paint); papers.push(m); hung(wears, paint, m, h); tris += 2; continue; } if (!o.idx.length) continue; if (!o.nor.length) o.nor = pc.calculateNormals(o.pos, o.idx); if (!whole) weld(o); const q = put(wears, mesh(o), C[wears], h, { shade }); if (g.sky) q.render.receiveShadows = false; tris += o.idx.length / 3; }
      for (const { shape, dye, many, wears } of g.lots) if (many.length) { put(shape, own[shape], dyed(wears, dye), h, { many, shade: shape === 'grain' }); tris += many.length / 16 * own[shape].primitive[0].count / 3; } }
    const sleepers = (P.planets || []).map(([id, [x, y, z = 0], r, turn, awake, thin], i) => { const q = clothe(id, e, !!awake, thin), s = r / P.S.u; q.e.setLocalPosition((x - (P.S.cx ?? 288)) / P.S.u, (P.S.cy - y) / P.S.u, z); q.e.setLocalScale(s, s, s); tris += q.tris; return { ...q, turn, beat: i * 1.9, awake }; });
    return scene = { name, id, e, groups, sleepers, papers, tris: Math.round(tris), since: 0, k };
  }
  // What moves: each star bobs in its own time, the comet and the post go by and come round again, the banks of cloud draw
  // apart, and an open eye shuts now and then. With motion reduced it all stays where the painting has it, faces and all
  const pass = (t, long, far) => { const p = t / long % 1, w = p < 0.5 ? p * 2 : p * 2 - 2; return far * Math.sign(w) * Math.abs(w) ** 2.2; };
  function live(dt, still, camera) { const t = scene.since += still ? 0 : dt, settled = still || !dt, turn = camera && camera.getRotation(); for (const { h, g } of scene.groups) { const a = g.at, T = g.turn || [0, 0, 0], b = g.sway || 0;
      if (g.sky) { if (turn) h.setRotation(turn); if (turn) { const q = turn.transformVector(new pc.Vec3(0, 0, a[2])); h.setLocalPosition(q.x, q.y, q.z); } }
      if (g.bob !== undefined) { h.setLocalPosition(a[0], a[1] + 0.028 * b * (g.size || 1) * Math.sin(t * 0.9 + g.bob), a[2]); h.setLocalEulerAngles(T[0], T[1] + 2 * b * Math.sin(t * 0.5 + g.bob), T[2] + 2 * b * Math.sin(t * 0.7 + g.bob)); }
      if (g.breathe) { const s = (g.size || 1) * (1 + 0.006 * Math.sin(t)); h.setLocalScale(s, s, s); h.setLocalEulerAngles(T[0], 1.6 * Math.sin(t * 0.35), 0.8 * Math.sin(t * 0.42)); } if (g.swing) h.setLocalEulerAngles(g.swing * Math.sin(t * 1.3), 0, 0); if (g.doze) h.setLocalEulerAngles(0, 0, 0.7 * Math.sin(t * 0.4));
      if (g.rush) { const s = pass(t, 20, 26); h.setLocalPosition(a[0] - 0.90 * s, a[1] + 0.42 * s + 0.10 * Math.sin(t * 2.2), a[2]); h.setLocalEulerAngles(0, 0, (g.wag ? 1.1 : 2.5) * Math.sin(t * 2.2 + (g.wag ? 0.8 : 0))); } if (g.fly) { const s = pass(t, 24, 8) * (g.puff ? 0.9 : 1); h.setLocalPosition(a[0] + s * 0.80, a[1] + s * 0.60 + 0.03 * Math.sin(t * 1.6), a[2]); h.setLocalEulerAngles(T[0], T[1], T[2] + 1.2 * Math.sin(t * 1.1)); }
      if (g.idle) h.setLocalEulerAngles(T[0], T[1] + 1.6 * Math.sin(t * 0.22), T[2] + 0.5 * Math.sin(t * 0.31)); if (g.puffing) h.setLocalEulerAngles(0, 6 * Math.sin(t * 0.33), -2.5 * Math.sin(t * 0.55));
      if (g.part) { const p = settled ? 1 : Math.min(1, t / 7), q = p * p * (3 - 2 * p); h.translateLocal((-g.part * 1.35 * (1 - q) + g.part * 0.05 * Math.sin(t * 0.3) * q) * g.slow, 0, 0); } }
    for (const q of scene.sleepers) { const b = Math.sin(t * 1.15 + q.beat), s = 1 + 0.010 * b, open = q.awake && t % 9 < 6; q.body.setLocalScale(s, s, s); q.body.setLocalEulerAngles(q.turn[0], q.turn[1] + 2.2 * Math.sin(t * 0.35 + q.beat), q.turn[2] + 1.1 * Math.sin(t * 0.45 + q.beat)); for (const x of q.eyes) x.enabled = open; for (const x of q.lids) x.enabled = !open; } }
  // everybody: two to a row, as a tall phone would have them. One: just them, filling the picture
  const ids = Object.keys(PLANETS), TWO = 2.25, others = Object.keys(COMPANY), UP = { stars: [-1.62, 5.30, 0], moon: [-0.02, 5.02, 0], astronaut: [1.86, 5.55, 0] };
  const show = (id, phase = 'tonight', season = 'spring') => { root.enabled = !!id; if (!id) return; if (SCENES[id]) hangScene(id, phase, season); else takeDown(); for (const k of ids) { const on = id === 'all' || k === id; if (on) hang(k); if (!kept[k]) continue; kept[k].e.enabled = on; const i = ids.indexOf(k), s = id === 'all' ? kept[k].size : 1; kept[k].e.setLocalScale(s, s, s); kept[k].e.setLocalPosition(...(id === 'all' ? [(i % 2 - 0.5) * TWO + (k === 'saturn' ? -0.04 : 0), [3.02, 0.98, -1.08, -2.78][Math.floor(i / 2)], 0] : [0, 0, 0])); }
    for (const k of others) { const on = id === 'all' || k === id; if (on) hangCompany(k); if (!kept[k]) continue; const s = id === 'all' ? kept[k].size : 1; kept[k].e.enabled = on; kept[k].e.setLocalScale(s, s, s); kept[k].e.setLocalPosition(...(id === 'all' ? UP[k] : [0, 0, 0])); } };
  const view = id => SCENES[id] ? { yaw: 0, pitch: 0, z: AWAY, ...Object.fromEntries(Object.entries(SCENES[id].view).map(([n, v]) => [n, n === 'pitch' ? v : v * scaleOf(SCENES[id])])) } : COMPANY[id] ? { yaw: 0, pitch: 0, z: AWAY, ...COMPANY[id].view } : ({ yaw: 0, pitch: 0, y: id === 'all' ? 1.35 : id === 'jupiter' ? -0.10 : id === 'mars' || id === 'neptune' ? 0.12 : 0, x: id === 'jupiter' ? 0.12 : id === 'all' ? 0.08 : 0, z: AWAY, ...(id === 'all' ? { tall: 11.4, wide: 5.1 } : { tall: 3.1, wide: id === 'saturn' ? 3.7 : 2.9 }) });
  // asleep: a slow breath, and a little sway on the string
  // the others: the Moon breathes, the washing swings a little, the astronaut drifts on their line, the stars bob by turns
  const drift = q => { const t = clock + q.beat, b = Math.sin(t * 1.0), moon = kept.moon === q, h = q.hang; if (kept.astronaut === q) { q.body.setLocalPosition(0.05 * Math.sin(t * 0.31), 0.06 * Math.sin(t * 0.47), 0); q.body.setLocalEulerAngles(0, 1.5 * Math.sin(t * 0.27), 1.6 * Math.sin(t * 0.36)); } else q.body.setLocalEulerAngles(h[0], 1.6 * Math.sin(t * 0.35), moon ? 0.8 * Math.sin(t * 0.42) : 0); if (moon) { const s = 1 + 0.006 * b; q.body.setLocalScale(s, s, s); }
    for (const g of q.groups) { if (g.swing) g.h.setLocalEulerAngles(g.swing * Math.sin(t * 1.3), 0, 0); if (g.bob !== undefined) { g.h.setLocalPosition(g.at[0], g.at[1] + 0.022 * Math.sin(t * 0.9 + g.bob), g.at[2]); g.h.setLocalEulerAngles(0, 3 * Math.sin(t * 0.5 + g.bob), 2 * Math.sin(t * 0.7 + g.bob)); } } };
  let clock = 0; const step = (dt, still, camera) => { if (!root.enabled) return; if (scene) { live(dt, still, camera); return; } if (!still) clock += dt; for (const k in kept) { const q = kept[k]; if (q.groups) { drift(q); continue; } const b = Math.sin(clock * 1.15 + q.beat), s = 1 + 0.010 * b; q.body.setLocalScale(s, s * (1 + 0.004 * b), s); const h = PLANETS[k].hang; q.body.setLocalEulerAngles(h[0], h[1] + 2.2 * Math.sin(clock * 0.35 + q.beat), h[2] + 1.1 * Math.sin(clock * 0.45 + q.beat)); } };
  return { show, view, step, ready, seasoned: id => SCENES[id]?.season, guest: id => SCENES[id]?.guest && { at: SCENES[id].guest.at.map((v, i) => i === 2 ? v + AWAY : v), turn: SCENES[id].guest.turn }, light: id => SCENES[id]?.light || WINDOW, dark: id => SCENES[id]?.light.fog, moments: Object.fromEntries(Object.entries(SCENES).map(([k, s]) => [k, s.name])), phases: PHASES, names: { all: 'All of them', ...Object.fromEntries(ids.map(k => [k, PLANETS[k].name])), ...Object.fromEntries(others.map(k => [k, COMPANY[k].name])) }, get tris() { return scene ? { [scene.id]: scene.tris } : Object.fromEntries(Object.entries(kept).map(([k, q]) => [k, q.tris])); } };
}
const AWAY = -80, fewer = (many, n) => { if (n < 2) return many; const out = []; for (let i = 0; i < many.length; i += 16 * n) out.push(...many.slice(i, i + 16)); return out; };
// A soft window on the left, as the sheet is lit. The night sky in the game will bring its own
export const WINDOW = { sun: '#fff1da', intensity: 1.30, sky: '#fbf3ea', ground: '#e9c9a8', fill: 0.60, fog: '#fdeeda' };
