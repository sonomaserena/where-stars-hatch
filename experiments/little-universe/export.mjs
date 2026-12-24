// Takes the garden's own shapes out of the game (planet, cottage, dock, trees, the Angler's hat) for the far-off planet mock-ups.
// node export.mjs OUT_DIR. Reads the game's code and never changes it.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { buildPlanet, buildDecor, PLACES, DOCK, dist, RADIUS } from '../../game/src/core/world.js';
import { hatMesh } from '../../game/src/core/props.js';
import { openGrove } from '../../game/src/core/grove.js';
const out = process.argv[2]; mkdirSync(out, { recursive: true });
function save(name, m, keep = null) {
  const div = m.colors instanceof Uint8Array ? 255 : 1, idx = [];
  const at = i => [m.positions[i * 3], m.positions[i * 3 + 1], m.positions[i * 3 + 2]];
  for (let i = 0; i < m.indices.length; i += 3) { const t = [m.indices[i], m.indices[i + 1], m.indices[i + 2]]; if (!keep || t.every(k => keep(at(k)))) idx.push(...t); }
  const map = new Map(), order = []; const I = Uint32Array.from(idx, k => { if (!map.has(k)) { map.set(k, order.length); order.push(k); } return map.get(k); });
  const P = Float32Array.from(order.flatMap(at)), C = Float32Array.from(order.flatMap(k => [0, 1, 2, 3].map(c => m.colors[k * 4 + c] / div)));
  writeFileSync(`${out}/${name}.bin`, Buffer.concat([Buffer.from(Uint32Array.of(order.length, I.length / 3).buffer), Buffer.from(P.buffer), Buffer.from(C.buffer), Buffer.from(I.buffer)]));
  console.log(name, order.length, I.length / 3);
}
const flat = p => Math.hypot(p[0], p[2]), home = p => flat(p) < 2.35 && p[1] > 6.35;
const pond = p => dist([p[0], p[1], p[2]].map(x => x / Math.hypot(...p)), DOCK.pond.centre) < 3.6;
save('planet', buildPlanet());
for (const s of ['spring', 'winter']) {
  const d = buildDecor({ season: s });
  save(`home-${s}`, d.lit, home); save(`homeglow-${s}`, d.glow, home);
  save(`cozy-${s}`, d.cozy, home);
  save(`dock-${s}`, d.lit, p => !home(p) && pond(p)); save(`dockglow-${s}`, d.glow, p => !home(p) && pond(p)); save(`water-${s}`, d.water);
  const g = openGrove(readFileSync(new URL(`../../assets/trees/garden/grove-${s}.bin`, import.meta.url)));
  for (const k of g.kinds) save(`${k}-${s}`, g.grow(k, 1));
  console.log(g.kinds.join(' '));
}
save('hat', hatMesh());
writeFileSync(`${out}/info.json`, JSON.stringify({ PLACES, pond: DOCK.pond, bench: DOCK.bench, frame: DOCK.frame, RADIUS }));
