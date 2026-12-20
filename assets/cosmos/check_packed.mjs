// Check what D-063 packing does to a morph-animated GLB, before anyone has to spot it in a render.
//   node assets/moonbell/check_packed.mjs RAW.glb PACKED.glb [--json OUT.json]
// gltfpack stores animated morph weights unsigned (clamped to 0..1) and morph normal deltas as signed bytes
// (clamped to -1..1). Both clamps are silent. This reports, per morphed mesh: the raw weight range in every clip,
// the raw normal-delta range per target, and the angle between raw and packed normals with each target fully on.
// It fails (exit 1) when a raw weight leaves 0..1, or when a packed normal is more than 15 degrees off.
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
const req = createRequire(new URL('../../game/package.json', import.meta.url));
const { NodeIO } = req('@gltf-transform/core');
const { ALL_EXTENSIONS } = req('@gltf-transform/extensions');
const { MeshoptDecoder } = req('meshoptimizer');
await MeshoptDecoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder });

const args = process.argv.slice(2);
const jsonOut = args.includes('--json') ? args[args.indexOf('--json') + 1] : null;
const [rawPath, packedPath] = args.filter((a, i) => a !== '--json' && args[i - 1] !== '--json');
const [raw, packed] = await Promise.all([rawPath, packedPath].map(f => io.read(f)));
const MAX_DEG = 15;

const morphed = d => d.getRoot().listMeshes().map(m => m.listPrimitives()[0]).filter(p => p.listTargets().length);
const read = (p, attr, w) => {
  const B = p.getAttribute(attr), T = p.listTargets().map(t => t.getAttribute(attr)), e = [], f = [], out = [];
  for (let i = 0; i < B.getCount(); i++) {
    B.getElement(i, e); const x = e.slice(0, 3);
    T.forEach((t, k) => { if (!w[k] || !t) return; t.getElement(i, f); for (let j = 0; j < 3; j++) x[j] += w[k] * f[j]; });
    out.push(x);
  }
  return out;
};
const unit = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); };
const box = P => { const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
  P.forEach(p => p.forEach((x, j) => { lo[j] = Math.min(lo[j], x); hi[j] = Math.max(hi[j], x); }));
  return P.map(p => p.map((x, j) => (x - lo[j]) / ((hi[j] - lo[j]) || 1))); };

const report = { raw: rawPath, packed: packedPath, weights: [], meshes: [], ok: true, failures: [] };

// 1. raw animated weights must stay inside 0..1
for (const a of raw.getRoot().listAnimations()) for (const ch of a.listChannels()) {
  if (ch.getTargetPath() !== 'weights') continue;
  const O = ch.getSampler().getOutput(), e = []; let lo = Infinity, hi = -Infinity;
  for (let i = 0; i < O.getCount(); i++) { O.getElement(i, e); lo = Math.min(lo, e[0]); hi = Math.max(hi, e[0]); }
  const row = { clip: a.getName(), node: ch.getTargetNode()?.getName(), min: +lo.toFixed(4), max: +hi.toFixed(4) };
  report.weights.push(row);
  if (lo < -1e-4 || hi > 1 + 1e-4) { report.ok = false; report.failures.push(`${row.clip}/${row.node}: weights ${row.min}..${row.max} leave 0..1 and will be clamped`); }
}

// 2. normal deltas and packed normal error, matching vertices by normalised rest position (packing reorders them)
const A = morphed(raw), B = morphed(packed);
if (A.length !== B.length) { report.ok = false; report.failures.push(`morphed mesh count differs: ${A.length} vs ${B.length}`); }
for (let c = 0; c < Math.min(A.length, B.length); c++) {
  const name = raw.getRoot().listMeshes().find(m => m.listPrimitives()[0] === A[c])?.getName() ?? `mesh${c}`;
  const pa = box(read(A[c], 'POSITION', [])), pb = box(read(B[c], 'POSITION', []));
  const na = read(A[c], 'NORMAL', []).map(unit), nb = read(B[c], 'NORMAL', []).map(unit);
  const ix = pa.map((p, i) => { let best = Infinity, bi = -1;
    pb.forEach((q, k) => { const d = (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2
      + 1e-4 * ((na[i][0] - nb[k][0]) ** 2 + (na[i][1] - nb[k][1]) ** 2 + (na[i][2] - nb[k][2]) ** 2);
      if (d < best) { best = d; bi = k; } });
    return bi; });
  const nT = A[c].listTargets().length, mesh = { mesh: name, targets: [] };
  for (let t = -1; t < nT; t++) {
    const w = Array.from({ length: nT }, (_, k) => (k === t ? 1 : 0));
    const ra = read(A[c], 'NORMAL', w).map(unit), rb = read(B[c], 'NORMAL', w).map(unit);
    const err = ra.map((n, i) => Math.acos(Math.min(1, n[0] * rb[ix[i]][0] + n[1] * rb[ix[i]][1] + n[2] * rb[ix[i]][2])) * 180 / Math.PI).sort((x, y) => x - y);
    let deltaMax = 0;
    if (t >= 0) { const D = A[c].listTargets()[t].getAttribute('NORMAL'), e = [];
      if (D) for (let i = 0; i < D.getCount(); i++) { D.getElement(i, e); for (const x of e) deltaMax = Math.max(deltaMax, Math.abs(x)); } }
    const row = { target: t < 0 ? 'base' : t, rawNormalDeltaMax: +deltaMax.toFixed(3),
      errorDeg: { median: +err[err.length >> 1].toFixed(2), p99: +err[Math.floor(err.length * 0.99)].toFixed(2), max: +err.at(-1).toFixed(2) } };
    mesh.targets.push(row);
    if (row.errorDeg.max > MAX_DEG) { report.ok = false; report.failures.push(`${name} target ${row.target}: packed normals up to ${row.errorDeg.max} deg off`); }
  }
  report.meshes.push(mesh);
}

for (const w of report.weights) console.log(`weights ${w.clip}/${w.node}: ${w.min}..${w.max}`);
for (const m of report.meshes) for (const t of m.targets)
  console.log(`${m.mesh} ${t.target}: raw normal delta max ${t.rawNormalDeltaMax}, packed normal error median ${t.errorDeg.median} p99 ${t.errorDeg.p99} max ${t.errorDeg.max} deg`);
console.log(report.ok ? 'CHECK_PACKED_OK' : 'CHECK_PACKED_FAIL\n  ' + report.failures.join('\n  '));
if (jsonOut) writeFileSync(jsonOut, JSON.stringify(report, null, 1));
process.exitCode = report.ok ? 0 : 1;
