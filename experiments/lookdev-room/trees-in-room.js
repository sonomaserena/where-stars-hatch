// Draws the trees and bushes from trees.js in the look-dev room, one at a time, only when somebody asks for one
import { PLANTS, BUSHES, growPlant, triangles } from './trees.js';
export function grove({ pc, app, make, mesh, put, hill }) {
  const root = new pc.Entity('grove'), kept = {}; app.root.addChild(root); let cloth = null;
  // wood keeps the room's painted-wood grain, leaves and petals the felt the pets wear
  const cloths = () => cloth ||= { wood: make('MAT_WOOD_PAINTED', { color: '#fdfdfd', vertexColor: true, tile: 2.2, capped: true, snow: 1.05 }), felt: (() => { const m = make('MAT_FELT_BODY', { color: '#fdfdfd', vertexColor: true, tile: 4, fuzz: 0.22, fleck: 0.35, capped: true, snow: 0.5 }); m.cull = pc.CULLFACE_NONE; m.update(); return m; })() };
  function stand(id, season, [x, z], turn) {
    const g = growPlant(id, season), e = new pc.Entity(id), c = cloths(); put('wood', mesh(g.wood), c.wood, e); if (g.whips) put('whips', mesh(g.whips), c.wood, e);
    for (const k in g.lots) if (g.lots[k].length) put(k, mesh(g.shapes[k]), c.felt, e, { many: g.lots[k] });
    e.setLocalScale(g.high, g.high, g.high); e.setLocalEulerAngles(0, turn, 0); e.setLocalPosition(x, hill(x, z), z); return [e, triangles(g)];
  }
  return { show(id, season) {
    for (const k in kept) kept[k].enabled = false; if (!id) return 0; const key = id + season;
    if (!kept[key]) { for (const k of Object.keys(kept).slice(0, -3)) { kept[k].destroy(); delete kept[k]; } const e = kept[key] = new pc.Entity(key); e.count = 0; root.addChild(e); const spots = id === 'bushes' ? BUSHES.map((b, i) => [b, [[-1.08, 0.15], [0.02, 0.35], [1.16, 0.0]][i], 20 * i]) : [[id, [0, 0], 0]]; for (const s of spots) { const [t, n] = stand(s[0], season, s[1], s[2]); e.addChild(t); e.count += n; } }
    kept[key].enabled = true; return kept[key].count;
  }, high: id => id === 'bushes' ? 1.0 : PLANTS[id].high };
}
