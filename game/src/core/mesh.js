// Engine-neutral mesh building: positions, normals, linear vertex colours (RGBA) and indices.
// A drawing layer turns the finished arrays into whatever its engine needs.
import { v, rotate, tangent } from './math.js';

export class MeshBuilder {
  constructor() { this.pos = []; this.nrm = []; this.col = []; this.idx = []; }
  get count() { return this.pos.length / 3; }
  vertex(p, n, c, a = 1) { this.pos.push(p[0], p[1], p[2]); this.nrm.push(n[0], n[1], n[2]); this.col.push(c[0], c[1], c[2], c[3] ?? a); }
  tri(a, b, c) { this.idx.push(a, b, c); }
  finish() {
    return { positions: new Float32Array(this.pos), normals: new Float32Array(this.nrm),
      colors: new Float32Array(this.col), indices: new Uint32Array(this.idx) };
  }
}

// A local frame: origin and right / up / forward axes. LOCAL is the identity frame used for props,
// which are built around their own origin and placed by the game each frame.
export const LOCAL = { o: [0, 0, 0], r: [1, 0, 0], u: [0, 1, 0], f: [0, 0, 1] };
export const place = (fr, x, y, z) => v.add(fr.o, v.add(v.mul(fr.r, x), v.add(v.mul(fr.u, y), v.mul(fr.f, z))));
export const dirOf = (fr, x, y, z) => v.norm(v.add(v.mul(fr.r, x), v.add(v.mul(fr.u, y), v.mul(fr.f, z))));
// a sub-frame offset and turned inside a frame (heading about its up axis)
export function subFrame(fr, x, y, z, heading = 0) {
  const f = rotate(fr.f, fr.u, heading), r = v.cross(fr.u, f);
  return { o: place(fr, x, y, z), r, u: fr.u, f };
}

// lathe: profile of [radius, height] pairs revolved around the frame's up axis
export function lathe(mb, fr, profile, color, seg = 10, base = [0, 0, 0], tilt = null, scale = [1, 1, 1]) {
  const start = mb.count;
  for (let i = 0; i < profile.length; i++) {
    const [r, h] = profile[i];
    const [r0, h0] = profile[Math.max(0, i - 1)], [r1, h1] = profile[Math.min(profile.length - 1, i + 1)];
    const dr = r1 - r0, dh = h1 - h0;
    for (let s = 0; s < seg; s++) {
      const a = s / seg * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
      let lp = [ca * r * scale[0], h * scale[1], sa * r * scale[2]], ln = [ca * dh / scale[0], -dr / scale[1], sa * dh / scale[2]];
      if (tilt) { lp = rotate(lp, tilt[0], tilt[1]); ln = rotate(ln, tilt[0], tilt[1]); }
      const c = typeof color === 'function' ? color(i / (profile.length - 1), s) : color;
      mb.vertex(place(fr, base[0] + lp[0], base[1] + lp[1], base[2] + lp[2]), dirOf(fr, ln[0], ln[1], ln[2]), c);
    }
  }
  for (let i = 0; i < profile.length - 1; i++) for (let s = 0; s < seg; s++) {
    const a = start + i * seg + s, b = start + i * seg + (s + 1) % seg, c = a + seg, d = b + seg;
    mb.tri(a, c, b); mb.tri(b, c, d);
  }
}
// half-circle profile from bottom to top
export const blob = (r, h, n = 6) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n * Math.PI; return [Math.max(0.001, Math.sin(t) * r), h * (1 - Math.cos(t)) / 2]; });
export const ball = (mb, fr, x, y, z, r, color, seg = 16) => lathe(mb, fr, blob(r, 2 * r, Math.max(6, seg / 2 | 0)), color, seg, [x, y - r, z]);
// an ellipsoid with radii [rx, ry, rz], optionally tilted by [axis, angle] about its centre
export function ellipsoid(mb, fr, c, radii, color, seg = 14, tilt = null) {
  const prof = blob(1, 2, Math.max(6, seg / 2 | 0)).map(([r, h]) => [r, h - 1]);
  lathe(mb, fr, prof, color, seg, c, tilt, radii);
}

// a box in a local frame (centre and half-sizes in right/up/forward), flat-shaded faces
export function box(mb, fr, c, h, color) {
  const ax = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  for (let k = 0; k < 3; k++) for (const s of [1, -1]) {
    const N = ax[k].map(x => x * s), a = ax[(k + 1) % 3].map(x => x * s), b = ax[(k + 2) % 3];
    const start = mb.count;
    for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      const lp = [0, 1, 2].map(m => c[m] + (N[m] + a[m] * i + b[m] * j) * h[m]);
      mb.vertex(place(fr, lp[0], lp[1], lp[2]), dirOf(fr, N[0], N[1], N[2]), color);
    }
    mb.tri(start, start + 1, start + 2); mb.tri(start, start + 2, start + 3);
  }
}
// a flat disc facing the frame's up axis (vertex alpha can fade it toward the rim)
export function disc(mb, fr, c, r, color, seg = 20, rimAlpha = 1, centreAlpha = 1) {
  const start = mb.count, n = fr.u;
  mb.vertex(place(fr, c[0], c[1], c[2]), n, color, centreAlpha);
  for (let s = 0; s < seg; s++) { const a = s / seg * Math.PI * 2; mb.vertex(place(fr, c[0] + Math.cos(a) * r, c[1], c[2] + Math.sin(a) * r), n, color, rimAlpha); }
  for (let s = 0; s < seg; s++) mb.tri(start, start + 1 + (s + 1) % seg, start + 1 + s);
}
// a tube along a list of points (for stems, reeds and fishing lines)
export function tube(mb, fr, pts, r, color, seg = 5) {
  const start = mb.count;
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i], q = pts[Math.min(pts.length - 1, i + 1)], o = pts[Math.max(0, i - 1)];
    const d = v.norm(v.sub(q, o)), side = Math.abs(d[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
    const a = v.norm(v.cross(d, side)), b = v.cross(d, a), rr = typeof r === 'function' ? r(i / (pts.length - 1)) : r;
    for (let s = 0; s < seg; s++) {
      const t = s / seg * Math.PI * 2, n = v.add(v.mul(a, Math.cos(t)), v.mul(b, Math.sin(t)));
      mb.vertex(place(fr, p[0] + n[0] * rr, p[1] + n[1] * rr, p[2] + n[2] * rr), dirOf(fr, n[0], n[1], n[2]), color);
    }
  }
  for (let i = 0; i < pts.length - 1; i++) for (let s = 0; s < seg; s++) {
    const a = start + i * seg + s, b = start + i * seg + (s + 1) % seg, c = a + seg, d = b + seg;
    mb.tri(a, b, c); mb.tri(b, d, c);
  }
}
export { tangent };
