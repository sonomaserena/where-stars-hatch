// The felt egg (CH-13), rebuilt from the approved Astral Bloom spec (D-016, D-021). Lengths are fractions
// of the egg's width. Eight felt bands spiral round the egg in the two star colours, a braided cord runs
// along every seam, and pale seed stitches sit on each band. Each band is also a petal: above a hinge low
// on the egg it can fold outward and untwist, so the spiral opens into a lotus. Nothing in its look hints
// at the family inside. Plain arrays only; the drawing layer uploads them when pose() changes them.
import { hex, mix } from './math.js';

export const EGG_SPEC = { aspect: 1.24, taper: 0.16, bands: 8, twist: 0.46, puff: 0.05, cord: { width: 0.038, height: 0.02 },
  speckle: { perBand: 14, size: 0.011 }, hinge: 0.23, open: { angle: 72, untwist: 0.82 } };
const GOLD = hex('#ffcf7a'), LINING = hex('#fff1dc');

function profile(S, W) {
  // an upright egg: a sine lune whose upper half narrows by the taper, scaled to the approved width and height
  const raw = t => { const c = -Math.cos(Math.PI * t); return [Math.sin(Math.PI * t) * (1 - S.taper * c), (1 + c) / 2]; };
  let m = 0; for (let i = 0; i <= 400; i++) m = Math.max(m, raw(i / 400)[0]);
  const R = W / 2, H = S.aspect * W, at = t => { const [r, y] = raw(Math.min(1, Math.max(0, t))); return [r / m * R, y * H]; };
  const prof = t => { const [r, y] = at(t), [r0, y0] = at(t - 1e-3), [r1, y1] = at(t + 1e-3); const nr = y1 - y0, ny = r0 - r1, l = Math.hypot(nr, ny) || 1; return { r, y, nr: nr / l, ny: ny / l }; };
  return { R, H, prof, tOf: y => Math.acos(Math.min(1, Math.max(-1, 1 - 2 * y / H))) / Math.PI };
}

// colours: two '#rrggbb' star colours. width in metres.
export function buildEgg(colours, width = 0.42) {
  const S = EGG_SPEC, W = width, { R, H, prof, tOf } = profile(S, W), nB = S.bands, D = 2 * Math.PI / nB, TW = 2 * Math.PI * S.twist;
  let A = hex(colours[0]), B = hex(colours[1]);
  if (colours[0] === colours[1]) B = mix(B, hex('#fff6ea'), 0.38);  // the same star colour twice: the second band paler, so the spiral reads
  const pos = [], col = [], petal = [], seam = [], idx = [];
  let seed = 13; const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
  const pt = (th, t, out = 0) => { const q = prof(t), r = q.r + q.nr * out; return [r * Math.sin(th), q.y + q.ny * out, r * Math.cos(th)]; };
  // felt: each vertex a touch lighter or darker, the nap of the cloth
  const add = (p, c, pe, se, nap = 0.06) => { const k = 1 - nap / 2 + rnd() * nap; pos.push(p[0], p[1], p[2]); col.push(c[0] * k, c[1] * k, c[2] * k, 1); petal.push(pe); seam.push(se); return pos.length / 3 - 1; };
  const puffAt = (u, q) => S.puff * W * Math.pow(Math.sin(Math.PI * u), 0.7) * (q.r / R);
  // shell: one lune per band, puffed between its seams; the petals share their edges while closed
  const NU = 8, NV = 36;
  for (let p = 0; p < nB; p++) {
    const b0 = pos.length / 3, c = p % 2 ? B : A;
    for (let j = 0; j <= NV; j++) { const t = j / NV, q = prof(t); for (let i = 0; i <= NU; i++) { const u = i / NU; add(pt((p + u) * D + TW * t, t, puffAt(u, q)), c, p, -1); } }
    for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const a = b0 + j * (NU + 1) + i, b = a + NU + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  }
  // cords: two thin strands along each seam, one on each petal's edge, weaving over each other like a braid
  const cordCol = mix(hex('#fff0da'), mix(A, B, 0.5), 0.18), rho = S.cord.width * W / 4, NC = 90, SIDES = 5;
  for (let p = 0; p < nB; p++) for (const e of [0, 1]) {
    const b0 = pos.length / 3, side = e ? -1 : 1, ph = e ? Math.PI : 0, C = [];
    for (let j = 0; j <= NC; j++) {
      const t = 0.015 + 0.97 * j / NC, q = prof(t), k = Math.sqrt(Math.min(1, q.r / (0.35 * R))), wv = 2 * Math.PI * 34 * t + ph;
      C.push({ c: pt((p + e) * D + TW * t + side * rho * k * (1 + 0.35 * Math.sin(wv)) / Math.max(q.r, 0.01), t, (S.cord.height * W - rho) * k), q, th: (p + e) * D + TW * t, r: rho * k * (1 + 0.22 * Math.cos(wv)) });
    }
    C.forEach((s, j) => {
      const a = C[Math.max(0, j - 1)].c, b = C[Math.min(NC, j + 1)].c;
      const T = norm([b[0] - a[0], b[1] - a[1], b[2] - a[2]]), N = [Math.sin(s.th) * s.q.nr, s.q.ny, Math.cos(s.th) * s.q.nr];
      const Bn = norm(cross(T, N)), N2 = cross(Bn, T);
      for (let i = 0; i < SIDES; i++) { const g = i / SIDES * Math.PI * 2, cs = Math.cos(g) * s.r, sn = Math.sin(g) * s.r;
        add([s.c[0] + N2[0] * cs + Bn[0] * sn, s.c[1] + N2[1] * cs + Bn[1] * sn, s.c[2] + N2[2] * cs + Bn[2] * sn], cordCol, p, (p + e) % nB, 0.03); }
    });
    for (let j = 0; j < NC; j++) for (let i = 0; i < SIDES; i++) { const a = b0 + j * SIDES + i, a1 = b0 + j * SIDES + (i + 1) % SIDES; idx.push(a, a1, a + SIDES, a1, a1 + SIDES, a + SIDES); }
  }
  // seed stitches: small pale stitches lying on each band, the same on every egg
  const SP = S.speckle.size * W, seedCol = hex('#fffaf0');
  const ball = []; for (let a = 0; a <= 4; a++) for (let b = 0; b < 6; b++) { const la = Math.PI * a / 4, lo = 2 * Math.PI * b / 6; ball.push([Math.sin(la) * Math.cos(lo), Math.cos(la), Math.sin(la) * Math.sin(lo)]); }
  for (let p = 0; p < nB; p++) for (let k = 0; k < S.speckle.perBand; k++) {
    let t; do t = 0.07 + 0.83 * rnd(); while (rnd() > prof(t).r / R);
    const u = 0.2 + 0.6 * rnd(), q = prof(t), th = (p + u) * D + TW * t, c = pt(th, t, puffAt(u, q) + SP * 0.25);
    const N = [Math.sin(th) * q.nr, q.ny, Math.cos(th) * q.nr], t1 = [Math.cos(th), 0, -Math.sin(th)], t2 = norm(cross(N, t1));
    const g = rnd() * Math.PI, dir = [t1[0] * Math.cos(g) + t2[0] * Math.sin(g), t1[1] * Math.cos(g) + t2[1] * Math.sin(g), t1[2] * Math.cos(g) + t2[2] * Math.sin(g)], sd = cross(dir, N);
    const b0 = pos.length / 3;
    for (const [x0, y0, z0] of ball) { const x = x0 * SP * 1.1, y = y0 * SP * 0.35, z = z0 * SP * 0.5; add([c[0] + dir[0] * x + N[0] * y + sd[0] * z, c[1] + dir[1] * x + N[1] * y + sd[1] * z, c[2] + dir[2] * x + N[2] * y + sd[2] * z], seedCol, p, -1, 0); }
    for (let a = 0; a < 4; a++) for (let b = 0; b < 6; b++) { const i0 = b0 + a * 6 + b, i1 = b0 + a * 6 + (b + 1) % 6; idx.push(i0, i1, i0 + 6, i1, i1 + 6, i0 + 6); }
  }

  const rest = new Float32Array(pos), positions = new Float32Array(pos), baseCol = new Float32Array(col), colors = new Float32Array(col);
  const indices = new Uint32Array(idx), normals = new Float32Array(pos.length), pet = Int8Array.from(petal), sea = Int8Array.from(seam);
  computeNormals(positions, indices, normals);
  const mesh = { positions, normals, colors, indices };

  // folding: untwist above the hinge, then tilt each petal outward about its own hinge line. The tilt builds
  // along the petal, none at the hinge and the full approved angle at the tip, so the lower walls stay a deep
  // cup and only the tips flare; the upper petal widens a little as it opens, so it reads round, not spiky.
  const yh = S.hinge * H, tH = tOf(yh), rH = prof(tH).r, AO = S.open.angle * Math.PI / 180, bend = H - yh;
  const axis = Array.from({ length: nB }, (_, p) => { const th = (p + 0.5) * D + TW * tH; return [Math.sin(th), Math.cos(th)]; });
  const tRest = new Float32Array(pet.length); for (let i = 0; i < pet.length; i++) tRest[i] = tOf(rest[3 * i + 1]) - tH;
  const shownOpen = new Float32Array(nB).fill(-1), shownSeam = new Float32Array(nB).fill(-1);
  // open: 0 (closed) .. 1 (a lotus) per petal; seam: 0 .. 1 light along each seam. Returns which arrays changed.
  function pose(open, seamGlow) {
    let moved = false, lit = false;
    for (let p = 0; p < nB; p++) { if (Math.abs(open[p] - shownOpen[p]) > 1e-4) moved = true; if (Math.abs(seamGlow[p] - shownSeam[p]) > 1e-3) lit = true; }
    if (moved) {
      for (let i = 0, o = 0; i < pet.length; i++, o += 3) {
        const x0 = rest[o], y0 = rest[o + 1], z0 = rest[o + 2], p = pet[i], k = open[p];
        if (y0 <= yh || k <= 0) { positions[o] = x0; positions[o + 1] = y0; positions[o + 2] = z0; continue; }
        const un = -TW * S.open.untwist * k * tRest[i], cu = Math.cos(un), su = Math.sin(un), x = x0 * cu + z0 * su, z = z0 * cu - x0 * su;
        const [nx, nz] = axis[p], hx = nx * rH, hz = nz * rH, dy = y0 - yh, dr = (x - hx) * nx + (z - hz) * nz, tx = x - hx - nx * dr, tz = z - hz - nz * dr;
        const f = Math.min(1, dy / bend), al = AO * k * Math.pow(f, 2.4), wide = 1 + 0.5 * k * Math.min(1, f * 1.6), ca = Math.cos(al), sa = Math.sin(al), dr2 = dr * ca + dy * sa;
        positions[o] = hx + nx * dr2 + tx * wide; positions[o + 1] = yh + dy * ca - dr * sa; positions[o + 2] = hz + nz * dr2 + tz * wide;
      }
      computeNormals(positions, indices, normals);
      for (let p = 0; p < nB; p++) shownOpen[p] = open[p];
    }
    if (lit) {
      for (let i = 0; i < sea.length; i++) {
        const s = sea[i], k = s < 0 ? 0 : seamGlow[s], o = i * 4;
        for (let c = 0; c < 3; c++) colors[o + c] = baseCol[o + c] + (GOLD[c] * 1.4 - baseCol[o + c]) * k * 0.75;
      }
      for (let p = 0; p < nB; p++) shownSeam[p] = seamGlow[p];
    }
    return { moved, lit };
  }
  // which seam faces a direction (x, z in the egg's own space), for the stitched crack of the second warming
  function seamToward(x, z) {
    const ph = Math.atan2(x, z); let best = 0, bd = 9;
    for (let s = 0; s < nB; s++) { const d = Math.abs(Math.atan2(Math.sin(s * D + TW * 0.6 - ph), Math.cos(s * D + TW * 0.6 - ph))); if (d < bd) { bd = d; best = s; } }
    return best;
  }
  return { mesh, pose, seamToward, height: H, width: W, bands: nB, lining: LINING };
}

const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
export function computeNormals(p, idx, n) {
  n.fill(0);
  for (let i = 0; i < idx.length; i += 3) {
    const a = idx[i] * 3, b = idx[i + 1] * 3, c = idx[i + 2] * 3;
    const ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2], wx = p[c] - p[a], wy = p[c + 1] - p[a + 1], wz = p[c + 2] - p[a + 2];
    const x = uy * wz - uz * wy, y = uz * wx - ux * wz, z = ux * wy - uy * wx;
    n[a] += x; n[a + 1] += y; n[a + 2] += z; n[b] += x; n[b + 1] += y; n[b + 2] += z; n[c] += x; n[c + 1] += y; n[c + 2] += z;
  }
  for (let i = 0; i < n.length; i += 3) { const l = Math.hypot(n[i], n[i + 1], n[i + 2]) || 1; n[i] /= l; n[i + 1] /= l; n[i + 2] /= l; }
}
