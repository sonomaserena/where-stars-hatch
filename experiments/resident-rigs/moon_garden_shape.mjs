// The Moon Garden's own stones, soil and timber as plain triangles, for gardener_garden.py to put hands and knees on.  node experiments/resident-rigs/moon_garden_shape.mjs OUT.json   from the repository root, with game/node_modules installed
import { writeFileSync } from 'node:fs';
const pc = await import(process.cwd() + '/game/node_modules/playcanvas/build/playcanvas.mjs');
const { moonGardenKit } = await import(process.cwd() + '/game/src/look/moonGarden.js');
const kit = moonGardenKit(pc), out = {};
const surface = (rows, cols, at) => { const p = [], f = []; let n = 0; for (let i = 0; i <= rows; i++) for (let j = 0; j <= cols; j++) { const q = at(i / rows, j / cols, n++); p.push(q[0], q[1], q[2]); } for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) { const a = i * (cols + 1) + j, b = a + cols + 1; f.push(a, a + 1, b, a + 1, b + 1, b); } return { p, f, reshape() {} }; };
const batch = (mesh, mat, n, shadow, part) => { const P = (out[part] ??= { p: [], f: [] }); const put = m => { if (!mesh.p) return; const base = P.p.length / 3, v = new pc.Vec3(); for (let i = 0; i < mesh.p.length; i += 3) { v.set(mesh.p[i], mesh.p[i + 1], mesh.p[i + 2]); m.transformPoint(v, v); P.p.push(v.x, v.y, v.z); } for (const i of mesh.f) P.f.push(base + i); }; put.show = put.flush = () => {}; return put; };
const g = kit.moonGarden({ surface, dye: () => ({ setParameter() {} }), batch, applyTint() {} }); let r; while (!(r = g.next()).done); 
writeFileSync(process.argv[2], JSON.stringify(Object.fromEntries(Object.entries(out).map(([k, q]) => [k, { p: q.p.map(x => +x.toFixed(4)), f: q.f }])))); console.log(Object.entries(out).map(([k, q]) => k + ' ' + q.f.length / 3).join(', '));
