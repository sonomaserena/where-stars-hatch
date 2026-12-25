// Draws the waymarks (LM-03, D-130): signposts and ribbon posts, in the cloths the Nest is made of. Their shapes are core/waymarks.js and
// where they stand is core/world.js. The pictures on the boards are painted here, once, as if somebody had cut them with a small
// gouge and rubbed colour into the cut: a dark edge where the light can't reach, a pale one where it catches.
import { WAYMARKS, RADIUS } from '../core/world.js';
import { signShape, ribbonShape, SIZE, CELL, PICTURES } from '../core/waymarks.js';
import { v, basisQuat } from '../core/math.js';

export const WAYMARK_CLOTHS = ['MAT_WOOD_PAINTED', 'MAT_METAL_MUTED', 'MAT_KNIT_CHUNK', 'MAT_YARN_BRAID', 'MAT_FELT_BODY'];
const TAU = Math.PI * 2, seeded = s => () => (s = (s * 16807) % 2147483647) / 2147483647, TEAL = '#6fa9a5';

// ---------- the carved pictures, each drawn in centimetres round its own middle, y down ----------
const P = f => { const p = new Path2D(); f(p); return p; };
const CARVED = {
  // a fish, for the dock. It swims the way the board points
  dock: [
    ['#5f9391', P(p => { p.moveTo(17, 0); p.bezierCurveTo(12, -9.5, -4, -10, -10, -1.8); p.lineTo(-17.5, -7.5); p.quadraticCurveTo(-15, 0, -17.5, 7.5); p.lineTo(-10, 1.8); p.bezierCurveTo(-4, 10, 12, 9.5, 17, 0); p.closePath(); })],
    ['line', '#2d5254', 0.7, P(p => { p.moveTo(8.6, -6); p.quadraticCurveTo(5.6, 0, 8.6, 6); for (const [x, y] of [[4.6, -3.4], [4.6, 0.8], [1.4, -5.2], [1.4, -1.4], [1.4, 2.6], [-2, -3.2], [-2, 0.8], [-5.2, -1.4]]) { p.moveTo(x, y); p.quadraticCurveTo(x - 2.6, y + 2, x, y + 4); } p.moveTo(-12, -2.2); p.lineTo(-15.4, -4.6); p.moveTo(-12, 0); p.lineTo(-15, 0); p.moveTo(-12, 2.2); p.lineTo(-15.4, 4.6); })],
    ['dot', '#f7ead0', 11.6, -1.8, 1.7], ['dot', '#33251c', 11.8, -1.8, 0.95],
  ],
  // her telescope and one star, for the hill
  hill: [
    ['#8a5a34', P(p => { p.moveTo(-2.4, 0); p.lineTo(-9, 11); p.lineTo(-6.8, 11.4); p.lineTo(-1.2, 2.4); p.lineTo(-0.9, 11.8); p.lineTo(1.3, 11.8); p.lineTo(1.2, 2.4); p.lineTo(6.8, 11.4); p.lineTo(9, 11); p.lineTo(2.4, 0); p.closePath(); })],
    ['#cf9a3f', P(p => { p.moveTo(-14.5, 2.6); p.lineTo(-13.2, 6.0); p.lineTo(-8.6, 4.4); p.lineTo(-8.2, 5.4); p.lineTo(9.6, -1.6); p.lineTo(10.3, 0.2); p.lineTo(13, -0.9); p.lineTo(9.8, -9.2); p.lineTo(7.1, -8.1); p.lineTo(7.8, -6.3); p.lineTo(-10, 0.5); p.lineTo(-9.8, 1.1); p.closePath(); })],
    ['line', '#7d5318', 0.7, P(p => { p.moveTo(-8.6, 4.4); p.lineTo(-9.9, 0.9); p.moveTo(-2.4, 3.1); p.lineTo(-4.3, -1.7); p.moveTo(9.6, -1.6); p.lineTo(7.8, -6.3); })],
    ['#e3ac3a', P(p => { for (let i = 0; i < 10; i++) { const a = i / 10 * TAU - 0.35, r = i % 2 ? 1.9 : 4.3; p[i ? 'lineTo' : 'moveTo'](18.2 + Math.sin(a) * r, -9.6 - Math.cos(a) * r); } p.closePath(); })],
  ],
  // an apple, for the orchard
  orchard: [
    ['#b8402f', P(p => { p.moveTo(0, -5.4); p.bezierCurveTo(4, -9.4, 11.6, -7, 11, 1); p.bezierCurveTo(10.4, 8, 5.4, 12.4, 0, 10.4); p.bezierCurveTo(-5.4, 12.4, -10.4, 8, -11, 1); p.bezierCurveTo(-11.6, -7, -4, -9.4, 0, -5.4); p.closePath(); })],
    ['line', '#5b3a22', 1.5, P(p => { p.moveTo(0, -4.4); p.quadraticCurveTo(0.2, -9, 2.2, -12); })],
    ['#76883a', P(p => { p.moveTo(1.4, -8.4); p.quadraticCurveTo(4.4, -13.6, 11, -12.2); p.quadraticCurveTo(8.4, -7.4, 1.4, -8.4); p.closePath(); })],
    ['line', '#e08a6c', 1.1, P(p => { p.moveTo(-7.4, -2.4); p.quadraticCurveTo(-8.4, 1.6, -6.2, 5.2); })],
  ],
  // a round house with a curl of smoke, for home
  cottage: [
    ['#e0b072', P(p => { p.moveTo(-8.8, -1.4); p.lineTo(-8, 10.6); p.lineTo(8, 10.6); p.lineTo(8.8, -1.4); p.closePath(); })],
    ['#b5652f', P(p => { p.moveTo(0, -11.6); p.quadraticCurveTo(4.4, -3.4, 13.4, 0.8); p.quadraticCurveTo(0, 3.6, -13.4, 0.8); p.quadraticCurveTo(-4.4, -3.4, 0, -11.6); p.closePath(); })],
    ['#74442a', P(p => { p.moveTo(-2.9, 10.6); p.lineTo(-2.9, 5.6); p.arc(0, 5.6, 2.9, Math.PI, 0); p.lineTo(2.9, 10.6); p.closePath(); })],
    ['dot', '#f6d27a', 5.6, 5.4, 1.6], ['dot', '#f6d27a', -5.6, 5.4, 1.6],
    ['line', '#8a6a50', 1.1, P(p => { p.moveTo(6.4, -5.4); p.bezierCurveTo(5.4, -9.4, 10.6, -9, 9.8, -11.6); p.bezierCurveTo(9.2, -13.6, 6.4, -13, 6.9, -11.2); })],
  ],
};
/** All four boards in one picture: cream paint over wood, worn through at the edges, with the carving in it. */
function boards(g, W, H) {
  const r = seeded(19), cw = W / 2, ch = H / 2, k = cw / (CELL.wide * 100), B = SIZE.board;      // k: dots to a centimetre
  PICTURES.forEach((name, i) => {
    g.save(); g.translate((i % 2) * cw, (i >> 1) * ch); g.beginPath(); g.rect(0, 0, cw, ch); g.clip(); g.fillStyle = '#f8dfb6'; g.fillRect(0, 0, cw, ch);
    for (let n = 0; n < 420; n++) { const y = r() * ch, x = (r() * 1.3 - 0.3) * cw, l = cw * (0.08 + 0.45 * r()), t = r(); g.fillStyle = t < 0.55 ? `rgba(150,102,58,${0.03 + 0.09 * r()})` : t < 0.93 ? `rgba(255,248,230,${0.10 + 0.25 * r()})` : `rgba(96,58,30,${0.16 + 0.2 * r()})`; g.beginPath(); g.ellipse(x + l / 2, y, l / 2, t < 0.93 ? 0.6 + 2.2 * r() : 0.8, 0, 0, TAU); g.fill(); }
    g.translate(-CELL.x * 100 * k, ch / 2); g.scale(k, k);
    // where the paint has worn: along both edges, at the tail and at the tip
    const worn = (x, y, a) => { const l = 1.2 + 4.5 * r() ** 2, h = 0.3 + 0.8 * r(); g.fillStyle = `rgba(${r() < 0.5 ? '150,96,52' : '176,120,70'},${a * (0.35 + 0.5 * r())})`; g.beginPath(); g.ellipse(x, y, l, h, 0, 0, TAU); g.fill(); };
    for (let n = 0; n < 70; n++) worn((B.tail + (B.neck - B.tail) * r()) * 100, (r() < 0.5 ? -1 : 1) * (B.half * 100 - 0.2 - 1.6 * r() ** 2.5), 0.9); for (let n = 0; n < 26; n++) worn(B.tail * 100 + 2.6 * r() ** 2, (r() - 0.5) * 32, 0.8); for (let n = 0; n < 40; n++) { const t = r(), s = r() < 0.5 ? -1 : 1; worn((B.neck + (B.tip - B.neck) * t) * 100 - 0.6 - 2 * r() ** 2, s * B.half * 100 * (1 - t), 0.8); }
    g.translate(33, 0); g.scale(1.12, 1.12); g.lineCap = g.lineJoin = 'round';
    const rub = new Path2D(); for (let n = 0; n < 60; n++) { const x = (r() - 0.5) * 44, y = (r() - 0.5) * 30; rub.ellipse(x, y, 1.5 + 5 * r(), 0.12 + 0.25 * r(), 0, 0, TAU); rub.closePath(); }
    for (const [what, a, b, c, d] of CARVED[name]) {
      if (what === 'dot') { g.fillStyle = a; g.beginPath(); g.arc(b, c, d, 0, TAU); g.fill(); continue; }
      if (what === 'line') { g.lineWidth = b; g.strokeStyle = 'rgba(255,246,222,.55)'; g.translate(0.25, 0.3); g.stroke(c); g.translate(-0.25, -0.3); g.strokeStyle = a; g.stroke(c); continue; }
      const p = a; g.strokeStyle = 'rgba(255,248,228,.95)'; g.lineWidth = 1.3; g.save(); g.translate(0.45, 0.55); g.stroke(p); g.restore();
      g.fillStyle = '#5d3a22'; g.fill(p); g.save(); g.clip(p); g.translate(0.55, 0.75); g.fillStyle = what; g.fill(p); g.fillStyle = 'rgba(255,240,208,.28)'; g.fill(rub); g.restore(); g.strokeStyle = 'rgba(74,44,24,.85)'; g.lineWidth = 0.5; g.stroke(p);
    }
    g.restore();
  });
}
const streaks = (g, n) => { const r = seeded(8); g.fillStyle = '#f0e6da'; g.fillRect(0, 0, n, n); for (let i = 0; i < 700; i++) { const y = r() * n, x = r() * n, l = n * (0.12 + 0.5 * r()), t = r(); g.fillStyle = t < 0.6 ? `rgba(70,38,18,${0.08 + 0.28 * r()})` : t < 0.9 ? `rgba(255,246,226,${0.1 + 0.25 * r()})` : `rgba(38,20,10,${0.45 + 0.35 * r()})`; const h = n * (t < 0.9 ? 0.002 + 0.007 * r() : 0.003); for (const u of [0, -n]) { g.beginPath(); g.ellipse(x + u + l / 2, y, l / 2, h / 2, 0, 0, TAU); g.fill(); } } };

export function waymarkStudio(app, camera, pc, cloth, season, { layer, shade }) {
  const device = app.graphicsDevice, picture = (w, h, paint, wrap) => { const c = document.createElement('canvas'); c.width = w; c.height = h; paint(c.getContext('2d'), w, h); const edge = wrap ? pc.ADDRESS_REPEAT : pc.ADDRESS_CLAMP_TO_EDGE, t = new pc.Texture(device, { width: w, height: h, format: pc.PIXELFORMAT_SRGBA8, mipmaps: true, anisotropy: 4, addressU: edge, addressV: edge }); t.setSource(c); return t; };
  const meshOf = d => { const m = new pc.Mesh(device); m.setPositions(d.positions); m.setNormals(d.normals); m.setUvs(0, d.uvs); m.setUvs(1, d.uvs1); m.setColors32(d.colors); m.setIndices(d.indices); m.update(); return m; };
  const V = { color: '#fdfdfd', vertexColor: true }, both = m => { m.cull = pc.CULLFACE_NONE; m.update(); return m; }, C = {
    wood: cloth.make('MAT_WOOD_PAINTED', { ...V, tile: 1.8, capped: true, snow: 0.5, paint: { map: picture(512, 512, streaks, true), tiling: new pc.Vec2(1.3, 1.3) } }), boards: cloth.make('MAT_WOOD_PAINTED', { ...V, tile: 1.5, capped: true, snow: 0.3, paint: { map: picture(1024, 512, boards, false) } }),
    brass: cloth.make('MAT_METAL_MUTED', { ...V, tile: 2, snow: 0 }), cloth: both(cloth.make('MAT_KNIT_CHUNK', { color: TEAL, vertexColor: true, tile: 3.2, snow: 0 })), stitches: cloth.make('MAT_YARN_BRAID', { ...V, tile: 9, snow: 0 }), leaves: both(cloth.make('MAT_FELT_BODY', { ...V, tile: 4, fuzz: 0.25, fleck: 0.3, snow: 0 })), snow: cloth.make('MAT_FELT_BODY', { ...V, tile: 9, fuzz: 0.3, fleck: 0, snow: 0 }),
  };
  const draw = (d, m, parent, casts = true) => { for (const [on, cast] of casts ? [[layer, false], [shade, true]] : [[layer, false]]) { const e = new pc.Entity(); e.addComponent('render', { meshInstances: [new pc.MeshInstance(meshOf(d), m)], castShadows: cast, receiveShadows: !cast, layers: [on.id] }); parent.addChild(e); } };
  const posts = WAYMARKS.map((w, i) => {
    const e = new pc.Entity(w.kind), q = basisQuat(w.frame.u, w.frame.f), tails = []; app.root.addChild(e); e.setPosition(...w.frame.o); e.setRotation(q[0], q[1], q[2], q[3]);
    const s = w.kind === 'sign' ? signShape(w.boards, season, i + 1) : ribbonShape(season, i + 1); draw(s.wood, C.wood, e); if (s.snow) draw(s.snow, C.snow, e, false); else draw(s.leaves, C.leaves, e, false);
    if (s.boards) { draw(s.boards, C.boards, e); draw(s.brass, C.brass, e, false); }
    else { draw(s.tie, C.cloth, e, false); s.tails.forEach((t, k) => { const h = new pc.Entity('tail'); h.setLocalPosition(...SIZE.knot); e.addChild(h); draw(t.cloth, C.cloth, h); draw(t.stitches, C.stitches, h, false); tails.push([h, k ? 1 : -1]); }); }
    return { e, w, tails, high: w.kind === 'sign' ? SIZE.sign : SIZE.ribbon, seen: true, at: i * 1.7 };
  });
  let t = 0;
  return {
    /** The tails lift a little in the air. With motion turned down they hang still. */
    step(dt, quiet) {
      const c = camera.getPosition(), eye = [c.x, c.y, c.z], up = v.norm(eye), down = Math.acos(Math.min(1, RADIUS / Math.max(RADIUS, v.len(eye)))); if (!quiet) t += dt;
      for (const p of posts) { const see = v.dot(up, p.w.n) > Math.cos(Math.min(3.1, down + Math.acos(RADIUS / (RADIUS + p.high)) + 0.03)); if (see !== p.seen) { p.seen = see; p.e.enabled = see; }      // over the horizon, not drawn
        if (see) for (const [h, s] of p.tails) { const a = t * 0.9 + p.at + s * 0.5, gust = 0.5 + 0.5 * Math.sin(a * 0.37); quiet ? h.setLocalEulerAngles(0, 0, 0) : h.setLocalEulerAngles(-(3 + 7 * gust + 3 * Math.sin(a * 1.9)), 0, 4 * gust * Math.sin(a * 1.3) + 5 * gust); } }
    },
    get triangles() { let n = 0; for (const p of posts) if (p.seen) for (const r of p.e.findComponents('render')) if (!r.layers.includes(shade.id)) for (const mi of r.meshInstances) if (mi.visible) n += mi.mesh.primitive[0].count / 3; return n; },
  };
}
