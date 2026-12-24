// Draws the trees and bushes from trees.js in the look-dev room, one at a time, only when somebody asks for one.
// Each trunk is a sculpt fetched the first time its tree is; the lantern, stone and mushrooms come the same way.
import { PLANTS, BUSHES, growPlant, readTrunk, triangles } from './trees.js';
// where the stone and the mushrooms sit at the Whispering Tree's roots, as T05 draws them: [x, z, size, turn] in the tree's own height
const FOOT = { whispering: { stone: [[-0.365, 0.175, 0.115, 12]], mushrooms: [[0.335, 0.205, 0.085, 10], [-0.17, 0.29, 0.062, 200]] } };
export function grove({ pc, app, make, mesh, put, hill, load }) {
  const root = new pc.Entity('grove'), kept = {}, trunks = {}, props = {}, halos = [], glows = []; app.root.addChild(root); let cloth = null, lit = true, evening = 0;
  // wood keeps the room's painted-wood grain, leaves and petals the felt the pets wear, and snow is carded wool
  const cloths = () => cloth ||= { wood: make('MAT_WOOD_PAINTED', { color: '#fdfdfd', vertexColor: true, tile: 2.2, capped: true, snow: 1.05 }), felt: (() => { const m = make('MAT_FELT_BODY', { color: '#fdfdfd', vertexColor: true, tile: 4, fuzz: 0.22, fleck: 0.35, capped: true, snow: 0.5 }); m.cull = pc.CULLFACE_NONE; m.update(); return m; })(),
    snow: (() => { const m = make('MAT_FELT_BODY', { color: '#fdfdfd', vertexColor: true, tile: 9, fuzz: 0.30, fleck: 0, snow: 0 }); m.cull = pc.CULLFACE_NONE; m.update(); return m; })(), brass: make('MAT_METAL_MUTED', { color: '#fdfdfd', vertexColor: true, tile: 2, snow: 0 }), ice: shiny(true), glass: glowing(null) };
  function shiny() { const m = new pc.StandardMaterial(); m.diffuse = new pc.Color(1, 1, 1); m.diffuseVertexColor = true; m.vertexColorGamma = false; m.useMetalness = true; m.metalness = 0; m.gloss = 0.86; m.emissive = new pc.Color(0.10, 0.13, 0.20); m.update(); return m; }
  // anything with a flame in it: its own colours, brighter as the evening comes on
  function glowing(map) { const m = new pc.StandardMaterial(); m.useMetalness = true; m.metalness = 0; m.gloss = 0.5; if (map) { m.diffuseMap = map; m.emissiveMap = map; } else { m.diffuseVertexColor = m.emissiveVertexColor = true; m.vertexColorGamma = false; } glows.push(m); warm(m); return m; }
  function warm(m) { const k = lit ? 0.85 + 1.5 * evening : 0.05; m.emissive = new pc.Color(1, 0.80, 0.50); m.emissiveIntensity = k; m.diffuse = m.emissiveMap ? new pc.Color(0.8, 0.8, 0.8) : new pc.Color(0.7, 0.66, 0.6); m.update(); }
  let halo = null; const haloCloth = () => halo ||= (() => { const n = 64, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'), q = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2); q.addColorStop(0, 'rgba(255,190,96,.62)'); q.addColorStop(0.35, 'rgba(255,170,80,.20)'); q.addColorStop(1, 'rgba(255,160,70,0)'); g.fillStyle = q; g.fillRect(0, 0, n, n); const t = new pc.Texture(app.graphicsDevice, { width: n, height: n, format: pc.PIXELFORMAT_SRGBA8, mipmaps: true }); t.setSource(c);
    const m = new pc.StandardMaterial(); m.useLighting = false; m.useFog = false; m.diffuse = pc.Color.BLACK; m.emissiveMap = t; m.emissive = new pc.Color(1, 1, 1); m.opacityMap = t; m.opacityMapChannel = 'a'; m.blendType = pc.BLEND_ADDITIVEALPHA; m.depthWrite = false; m.cull = pc.CULLFACE_NONE; m.update(); return m; })();
  const prop = (name, size, at, turn, cap = 0.8) => { const p = props[name], e = p.file.instantiateRenderEntity({ castShadows: true, receiveShadows: true }); for (const r of e.findComponents('render')) for (const mi of r.meshInstances) { const n = mi.material.name; mi.material = p[n] ||= n === 'Glass' ? glowing(mi.material.diffuseMap) : make(name === 'lantern' ? 'MAT_METAL_MUTED' : 'MAT_FELT_BODY', { color: '#fdfdfd', fleck: 0, fuzz: 0.4, capped: true, snow: cap, paint: { map: mi.material.diffuseMap } }); } e.setLocalScale(size, size, size); e.setLocalPosition(...at); e.setLocalEulerAngles(0, turn, 0); return e; };
  function lights(g, e) {
    const c = cloths(), box = new pc.Entity('lights'), w = e.addChild(box), { kind, size, lamps, cords, lots, shapes } = g.hung; put('cords', mesh(cords), c.wood, box); for (const k in shapes) put(k, mesh(shapes[k]), k === 'glass' ? c.glass : c.brass, box, { many: lots[k], shade: k === 'cap' });
    lamps.forEach(({ p, turn }, i) => { if (kind === 'star') box.addChild(prop('lantern', size / 1.87, p, turn)); const h = new pc.Entity('halo'), s = size * (kind === 'star' ? 3.0 : 3.6); h.addComponent('render', { type: 'plane', material: haloCloth(), castShadows: false, receiveShadows: false }); h.setLocalPosition(p[0], p[1] - size * 0.62, p[2]); h.setLocalScale(s, s, s); box.addChild(h); halos.push(h);
      // two of them really throw light: enough for the snow and the bark to catch it, and light work for a phone
      if (i === 0 || i === lamps.length - 1 && lamps.length > 2) { const l = new pc.Entity('flame'); l.addComponent('light', { type: 'omni', color: new pc.Color(1, 0.66, 0.32), intensity: 1, range: 2.4, falloffMode: pc.LIGHTFALLOFF_LINEAR, castShadows: false }); l.setLocalPosition(p[0], p[1] - size * 0.62, p[2] + 0.02); box.addChild(l); } });
  }
  function stand(id, season, [x, z], turn) {
    const S = PLANTS[id], g = growPlant(id, season, trunks[id]), e = new pc.Entity(id), c = cloths(); put('wood', mesh(g.wood), c.wood, e); if (g.trunk) put('trunk', mesh(g.trunk), c.wood, e); if (g.whips) put('whips', mesh(g.whips), c.wood, e); if (g.crown) put('crown', mesh(g.crown), c.felt, e); if (g.snow) put('snow', mesh(g.snow), c.snow, e);
    for (const k in g.lots) if (g.lots[k].length) put(k, mesh(g.shapes[k]), k === 'pat' ? c.snow : k === 'drop' ? c.ice : c.felt, e, { many: g.lots[k] }); if (g.hung) lights(g, e);
    for (const [name, list] of Object.entries(FOOT[id] || {})) if (name === 'stone' || season !== 'winter') for (const [px, pz, s, t] of list) { e.addChild(prop(name, s, [px, (hill(x + px * S.high, z + pz * S.high) - hill(x, z)) / S.high - 0.008, pz], t, 1.1)); }
    e.setLocalScale(g.high, g.high, g.high); e.setLocalEulerAngles(0, turn, 0); e.setLocalPosition(x, hill(x, z), z); return [e, triangles(g)];
  }
  const need = {}, once = (k, f) => need[k] ||= f().catch(e => { delete need[k]; throw e; });
  return {
    // fetch what a tree needs before it's shown
    ready: id => id === 'bushes' ? Promise.resolve() : Promise.all([once(id, async () => { trunks[id] = readTrunk(await fetch(new URL(PLANTS[id].sheet.slice(0, 3) + '-trunk.bin', location.href)).then(r => { if (!r.ok) throw new Error('no trunk'); return r.arrayBuffer(); })); }), ...(['cloudblossom', 'woodland', 'nightcap'].includes(id) ? ['lantern'] : id === 'whispering' ? ['stone', 'mushrooms'] : []).map(n => once(n, async () => { props[n] = { file: await load(n + '.glb', 'container') }; }))]),
    has: id => id === 'bushes' || !!trunks[id],
    show(id, season) {
      for (const k in kept) kept[k].enabled = false; if (!id) return 0; const key = id + season;
      if (!kept[key]) { for (const k of Object.keys(kept).slice(0, -3)) { for (const h of kept[k].find('name', 'halo')) halos.splice(halos.indexOf(h), 1); kept[k].destroy(); delete kept[k]; } const e = kept[key] = new pc.Entity(key); e.count = 0; root.addChild(e); const spots = id === 'bushes' ? BUSHES.map((b, i) => [b, [[-1.08, 0.15], [0.02, 0.35], [1.16, 0.0]][i], 20 * i]) : [[id, [0, 0], 0]]; for (const s of spots) { const [t, n] = stand(s[0], season, s[1], s[2]); e.addChild(t); e.count += n; } }
      kept[key].enabled = true; return kept[key].count;
    },
    // the lanterns are a cozy layer of their own (D-022): any season, on or off, and warmer in the evening
    glow(on, k) { lit = on; evening = k; for (const m of glows) warm(m); if (halo) { halo.opacity = 0.35 + 0.65 * k; halo.update(); } for (const t of Object.values(kept)) { for (const b of t.find('name', 'lights')) b.enabled = on; for (const l of t.find('name', 'flame')) l.light.intensity = 0.12 + 0.62 * k; } },
    face(camera) { const q = camera.getRotation(); for (const h of halos) if (h.enabled) { h.setRotation(q); h.rotateLocal(90, 0, 0); } },
    high: id => id === 'bushes' ? 1.0 : PLANTS[id].high };
}
