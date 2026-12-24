// The little planet: its size, places, scenery and the spots the game needs to know about.
// Engine-independent: it produces plain mesh arrays and positions. The planet and the four places
// come from the planet test (P3-04A), which the founder walked on an iPhone; the dock is rebuilt
// here for the first evening scene: a longer bench, a pink lily, reeds and a jetty lantern.
import { v, rotate, tangent, rng, mix, hex, fromLatLon } from './math.js';
import { MeshBuilder, place, dirOf, subFrame, lathe, ball, ellipsoid, box, disc, tube } from './mesh.js';

import { SEASONS } from './seasons.mjs';

export const RADIUS = 7;            // metres; the doll is 1.7 m tall
// Gaits, as accepted in P3-04B: the walk runs ahead of its short stride; the jog plants its feet at 2 m/s.
export const WALK_RATE = 2.8;
export const WALK_SPEED = 0.32 / 1.375 * WALK_RATE * 1.55;
export const JOG_SPEED = 2.0;
export const JOG_ON = 0.75, JOG_OFF = 0.65;

export const PLACES = {
  cottage: fromLatLon(90, 0),
  dock: fromLatLon(12, 0),
  hill: fromLatLon(-48, 115),
  orchard: fromLatLon(8, 235),
};
const LOOP = ['cottage', 'dock', 'hill', 'orchard', 'cottage'];

export const dist = (p, q) => Math.acos(Math.min(1, v.dot(p, q))) * RADIUS;
function arcDistance(p, a, b) {
  const nrm = v.norm(v.cross(a, b)), proj = tangent(p, nrm);
  const ang = Math.acos(Math.min(1, Math.max(-1, v.dot(a, b))));
  const ta = Math.acos(Math.min(1, Math.max(-1, v.dot(a, proj)))), tb = Math.acos(Math.min(1, Math.max(-1, v.dot(b, proj))));
  if (Math.abs(ta + tb - ang) < 1e-3) return Math.asin(Math.min(1, Math.abs(v.dot(p, nrm))));
  return Math.min(Math.acos(Math.min(1, v.dot(p, a))), Math.acos(Math.min(1, v.dot(p, b))));
}
export function pathDistance(p) {
  let d = Infinity;
  for (let i = 0; i < LOOP.length - 1; i++) d = Math.min(d, arcDistance(p, PLACES[LOOP[i]], PLACES[LOOP[i + 1]]));
  return d * RADIUS;
}
const placeDistance = p => Math.min(...Object.values(PLACES).map(q => dist(p, q)));

// a frame standing on the planet at unit point n, turned by heading
export function frameAt(n, heading = 0) {
  const ref = Math.abs(n[1]) > 0.95 ? [0, 0, 1] : [0, 1, 0];
  let f = tangent(ref, n); f = rotate(f, n, heading);
  return { o: v.mul(n, RADIUS), r: v.cross(n, f), u: n, f };
}
// a frame standing on the planet under a point given in another frame's local coordinates
export function groundFrame(fr, x, z, heading = 0) {
  const n = v.norm(place(fr, x, 0, z)), f = tangent(rotate(fr.f, fr.u, heading), n);
  return { o: v.mul(n, RADIUS), r: v.cross(n, f), u: n, f };
}

// ---------- palette (Celestial Folkcraft anchors) ----------
export const P = {
  grass: hex('#94b876'), grass2: hex('#a9c483'), moss: hex('#7fa66a'), path: hex('#ead8b0'),
  trunk: hex('#8a6448'), blossom: hex('#f0bccb'), cream: hex('#fff3df'), lavender: hex('#b9a9d8'),
  leaf: hex('#6e9a5e'), leaf2: hex('#86ad6b'), fir: hex('#5e8a68'),
  roof: hex('#d98c9c'), wall: hex('#f6e8cf'), stone: hex('#cbbba6'), door: hex('#6b4f7a'),
  water: hex('#7fb4b8'), lily: hex('#7fae73'), pink: hex('#ef9fb8'), timber: hex('#a07a55'), plank: hex('#b58c63'),
  lantern: hex('#ffd68a'), window: hex('#ffc982'), brass: hex('#c9a45c'), brick: hex('#c08a74'), apple: hex('#cf6f78'),
  reed: hex('#9aa86a'), cattail: hex('#7a5a3e'),
  gold: hex('#e7b857'), appleGreen: hex('#a8c46a'), frost: hex('#f4f7fb'), wicker: hex('#c9a46e'), clover: hex('#6f9e5c'),
  flowers: [hex('#cf6f78'), hex('#e8bd77'), hex('#a99bc9'), hex('#fff3df'), hex('#f0bccb')],
};

// ---------- the planet ----------
// Its colour is the moss Serena approved (D-111). The season, the drifts of warm and cool, the bumps and the snow are laid over it
// as it's drawn (render/meadow.js), and so that they can leave the path alone, a vertex's alpha is 0 on the path and 1 off it.
export function buildPlanet() {
  const moss = hex('#88925f');
  const t = (1 + Math.sqrt(5)) / 2;
  let verts = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].map(v.norm);
  let faces = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
  for (let k = 0; k < 5; k++) {
    const cache = new Map(), next = [];
    const mid = (a, b) => { const key = a < b ? a + '_' + b : b + '_' + a; if (!cache.has(key)) { cache.set(key, verts.length); verts.push(v.norm(v.mul(v.add(verts[a], verts[b]), 0.5))); } return cache.get(key); };
    for (const [a, b, c] of faces) { const ab = mid(a, b), bc = mid(b, c), ca = mid(c, a); next.push([a, ab, ca], [b, bc, ab], [c, ca, bc], [ab, bc, ca]); }
    faces = next;
  }
  const mb = new MeshBuilder();
  for (const p of verts) {
    const pd = pathDistance(p);
    const off = Math.min(1, Math.max(0, (pd - 0.38) / 0.22));
    mb.vertex(v.mul(p, RADIUS), p, mix(P.path, moss, off), off);
  }
  for (const [a, b, c] of faces) mb.tri(a, b, c);
  return mb.finish();
}

// a disc that follows the planet's curve (the pond), lifted slightly above the ground
function cap(mb, centre, radius, lift, color, rings = 6, seg = 28) {
  const fr = frameAt(centre, 0), start = mb.count;
  for (let i = 0; i <= rings; i++) for (let s = 0; s < (i ? seg : 1); s++) {
    const rr = radius * i / rings, a = s / seg * Math.PI * 2;
    const n = v.norm(v.add(v.mul(centre, RADIUS), v.add(v.mul(fr.r, Math.cos(a) * rr), v.mul(fr.f, Math.sin(a) * rr))));
    const edge = i / rings;
    mb.vertex(v.mul(n, RADIUS + lift), n, typeof color === 'function' ? color(edge) : color);
  }
  for (let s = 0; s < seg; s++) mb.tri(start, start + 1 + (s + 1) % seg, start + 1 + s);
  for (let i = 1; i < rings; i++) for (let s = 0; s < seg; s++) {
    const a = start + 1 + (i - 1) * seg + s, b = start + 1 + (i - 1) * seg + (s + 1) % seg, c = a + seg, d = b + seg;
    mb.tri(a, b, c); mb.tri(b, d, c);
  }
}

// ---------- the dock, in its own frame (x right, z toward the bench, -z out over the pond) ----------
export const DOCK = (() => {
  const fr = frameAt(PLACES.dock, Math.PI / 2);
  const at = (x, z) => v.norm(place(fr, x, 0, z));
  return {
    frame: fr,
    at,
    pond: { centre: at(0, -1.9), radius: 2.35 },
    // the bench faces the pond (-z). Seats are where a sitter's feet stand (the Sit clip moves the
    // body 0.22 m back onto the seat). The Angler shifts to his right, by the jetty, as in his clip (CH-01), which clears
    // the end you come to from the cottage. How far he goes is the clip's own (ROOM.far in angler.js).
    bench: { x: -0.85, z: 1.3, halfWidth: 0.98, seatHeight: 0.3 },
    seats: { anglerStart: [-0.49, 1.08], anglerEnd: [-0.15, 1.08], hatchling: [-0.85, 1.3], player: [-1.55, 1.08] },
    lily: [0.15, -0.95],        // the pink lily the frog uses, just off the jetty
    float: [-1.15, -1.6],      // where the Angler's float rests
    lookSpot: [0.82, -0.9],     // on the jetty, beside the lily
    jetty: { x: 0.95, from: 0.95, to: -1.53, halfWidth: 0.42 },
    lantern: [1.55, 1.15, 2.0], // x, z, height of the lantern globe
  };
})();
// ---------- the hill, in its own frame (x right, -z toward the view the telescope looks at) ----------
export const HILL = (() => {
  const fr = frameAt(PLACES.hill, 0.6);
  const at = (x, z) => v.norm(place(fr, x, 0, z));
  return {
    frame: fr, at,
    telescope: [0, 0], pivot: 1.72,     // the tube turns about this height above the tripod's feet
    tubeTilt: 1.18,                     // from straight up toward -z: about 22 degrees above level
    eyepiece: [0, 0.72],                // where someone stands to look (feet), facing -z
    herSpot: [0, 1.08],                 // Mrs. Birdsong stands a little further back, for her glasses
    chair: [1.35, 0.75], otherChair: [2.7, 0.75], seatHeight: 0.3,  // feet positions, as on the bench
    table: [2.02, 0.95],
    lamp: [-1.05, 0.9, 2.7],            // x, z, height of the lamp globe
    talkSpot: [0.85, 1.55],             // a step back from her, either at the telescope or in her chair
  };
})();
// The orchard (design 3: "cultivated abundance"): four apple trees in two rows either side of the path
// home, so the rows make a recognisable way back; a sheltered basket and a modest bench face each other
// across the path, with a few short fence pieces and clover. Its frame looks along the path toward the
// cottage (+z); the path from the hill comes in behind, on the +x side. x, z in metres.
export const ORCHARD = (() => {
  const n = PLACES.orchard, f = v.norm(tangent(v.sub(PLACES.cottage, n), n));
  const fr = { o: v.mul(n, RADIUS), u: n, f, r: v.cross(n, f) };
  const at = (x, z) => v.norm(place(fr, x, 0, z));
  return {
    frame: fr, at,
    trees: [[-1.75, 0.55], [1.75, 0.55], [-1.75, 2.65], [1.75, 2.65]],
    basket: [-1.0, 1.6], bench: [1.05, 1.6], benchSeatHeight: 0.34,
    fences: [[-2.55, -0.15, 0.25], [-2.6, 3.35, -0.2], [2.55, 3.35, 0.2]],   // x, z, turn
    musicBox: [-2.35, 1.6],      // reserved for the music box (design 9); nothing stands here yet
    shake: 0.95,                 // how far from a trunk you stand to shake it, toward the path
  };
})();
export const dockPoint = (x, z) => DOCK.at(x, z);
export const COTTAGE_DOOR = (() => { const fr = frameAt(PLACES.cottage, 0); return v.norm(place(fr, 0, 0, 2.6)); })();
export const COTTAGE_FRAME = frameAt(PLACES.cottage, 0);

export const OBSTACLES = [];  // [unit point, radius in metres, camera height limit, is water, passable]
// Trees: each has its own mesh so it can fade away when it would hide the player (D-017). You walk
// through them; they still keep bushes and flowers from growing under them.
export const TREES = [];      // { n: unit point, crown: height of the crown's centre, reach: crown radius }
// The jetty is a walkway over the water: on it, the pond does not push the walker back to shore.
export function onWalkway(n) {
  const fr = DOCK.frame, d = v.sub(v.mul(n, RADIUS), fr.o), x = v.dot(d, fr.r), z = v.dot(d, fr.f), J = DOCK.jetty;
  return Math.abs(x - J.x) < J.halfWidth - 0.12 && z < J.from + 0.25 && z > J.to + 0.12 && v.dot(n, fr.u) > 0.9;
}
export const DECOR_COUNTS = {};

// The scenery as three meshes: lit (ordinary materials), glow (lanterns and windows, which light up
// toward dusk) and water (the pond, drawn with a soft sheen).
// seatFront: where the seat of Mrs. Birdsong's chair starts, behind the place her heels stand (her second body needs it further back)
export function buildDecor({ season = 'autumn', seatFront = 0 } = {}) {
  const mb = new MeshBuilder(), glow = new MeshBuilder(), water = new MeshBuilder(), rand = rng(42);
  OBSTACLES.length = 0; TREES.length = 0;
  const treeMeshes = [];
  const cozy = new MeshBuilder(), festive = new MeshBuilder(), motes = new MeshBuilder();

  // cottage at the north pole: stone plinth, round cream walls, a curved rose roof, plum door,
  // three round windows (which glow), a chimney, and the pair's star on the door
  {
    const fr = COTTAGE_FRAME;
    lathe(mb, fr, [[1.72, -0.3], [1.72, 0.32], [1.62, 0.4]], P.stone, 36);
    lathe(mb, fr, [[1.6, 0.38], [1.6, 2.5]], P.wall, 36);
    lathe(mb, fr, [[1.55, 2.46], [2.1, 2.3], [1.85, 2.72], [1.45, 3.3], [1.0, 3.95], [0.55, 4.6], [0.22, 5.15], [0.02, 5.45]], season === 'winter' ? mix(P.roof, P.frost, 0.82) : P.roof, 36);
    lathe(mb, fr, [[0.24, 3.4], [0.24, 4.75], [0.3, 4.8], [0.3, 4.95], [0.001, 4.95]], P.brick, 12, [0.75, 0, -0.55]);
    box(mb, fr, [0, 1.3, 1.56], [0.52, 0.98, 0.1], P.timber);
    box(mb, fr, [0, 1.26, 1.6], [0.43, 0.9, 0.1], P.door);
    // two stone steps down from the door; the planet falls away about 40 cm over their depth,
    // so each block reaches down into the ground instead of standing on the flat frame
    box(mb, fr, [0, -0.115, 1.88], [0.6, 0.335, 0.22], P.stone);
    box(mb, fr, [0, -0.305, 2.26], [0.64, 0.245, 0.16], P.stone);
    ball(mb, fr, 0.28, 1.25, 1.72, 0.05, P.brass, 8);
    // two little stars on the door, in two colours: the pair's emblem, kept simple for now
    for (const [x, y, c] of [[-0.1, 1.75, hex('#e8bd77')], [0.1, 1.62, hex('#a99bc9')]]) ellipsoid(mb, fr, [x, y, 1.71], [0.06, 0.06, 0.015], c, 10);
    box(mb, fr, [0.72, 2.0, 1.55], [0.05, 0.05, 0.22], P.timber);
    ball(glow, fr, 0.72, 1.82, 1.74, 0.13, P.lantern, 12);
    for (const hd of [1.05, -1.05, 2.4]) {
      const fw = { o: fr.o, u: fr.u, f: rotate(fr.f, fr.u, hd), r: null }; fw.r = v.cross(fw.u, fw.f);
      lathe(mb, fw, [[0.36, 0], [0.36, 0.16], [0.001, 0.16]], P.timber, 24, [0, 1.55, 1.5], [[1, 0, 0], Math.PI / 2]);
      lathe(glow, fw, [[0.27, 0], [0.27, 0.2], [0.001, 0.2]], P.window, 24, [0, 1.55, 1.5], [[1, 0, 0], Math.PI / 2]);
    }
    // Static eave bulbs hang above the door. Wreath opening and bell silhouettes stay clear.
    const strand = Array.from({length:13}, (_,i) => {
      const a = (i-6)*0.12;
      return [2.06*Math.sin(a),2.34-0.08*Math.cos(a*4),2.06*Math.cos(a)];
    });
    tube(cozy,fr,strand,0.016,P.brass,5);
    strand.forEach(([x,y,z],i) => ball(cozy,fr,x,y-0.042,z,0.045,i%3?P.lantern:P.cream,8));
    const ring = Array.from({length:17},(_,i) => [0.19*Math.cos(i*Math.PI/8),1.96+0.19*Math.sin(i*Math.PI/8),1.75]);
    tube(festive,fr,ring,0.047,P.fir,8);
    for (const i of [2,6,10,14]) ball(festive,fr,ring[i][0],ring[i][1],1.80,0.037,P.apple,8);
    // A potted holiday fir, outside the left door jamb and its steps. All ornaments
    // ride the same static batch. Build the seasonal layer independently of this pot.
    const pot = groundFrame(fr, -1.42, 1.68);
    lathe(festive,pot,[[0.12,0],[0.18,0.23],[0.16,0.26]],P.brick,10);
    for (const [y,r] of [[0.20,0.30],[0.43,0.24],[0.63,0.17]]) {
      lathe(festive,pot,[[0.06,y],[r,y+0.04],[0.01,y+0.37]],P.fir,12);
      for (let i=0;i<5;i++) {
        const angle=i*Math.PI*2/5+y*4;
        ball(festive,pot,Math.cos(angle)*r*0.88,y+0.09,Math.sin(angle)*r*0.88,0.033,i%2?P.apple:P.gold,6);
      }
    }
    for (const [x,z] of [[-0.24,0.18],[0.20,0.12]]) {
      box(festive,pot,[x,0.08,z],[0.09,0.08,0.075],P.lavender);
      box(festive,pot,[x,0.08,z],[0.023,0.081,0.076],P.gold);
    }
    // A small ambient patch on either side of the cottage, kept clear of the approach.
    const air = rng(316);
    for(let i=0;i<30;i++) {
      const x=(i%2 ? 1 : -1)*(1.15+air()*1.5), y=0.45+air()*1.7, z=1.6+air()*1.6;
      const radius=season==='winter'?0.021:season==='summer'?0.018:0.042;
      const color=season==='winter'?P.frost:season==='summer'?P.lantern:season==='spring'?P.blossom:P.gold;
      ellipsoid(motes,fr,[x,y,z],[radius,radius*(season==='autumn'?0.4:0.75),radius*0.7],color,6);
    }
    // pots beside the door
    for (const x of [-0.85, 0.85]) {
      const g = groundFrame(fr, x, 1.95);   // on the ground itself, which has dropped ~30 cm here
      lathe(mb, g, [[0.001, -0.04], [0.16, -0.04], [0.2, 0.26], [0.18, 0.28], [0.001, 0.24]], P.brick, 12);
      ball(mb, g, 0, 0.38, 0, 0.17, P.leaf2, 10);
      for (let k = 0; k < 4; k++) ball(mb, g, (rand() - 0.5) * 0.22, 0.46 + rand() * 0.08, (rand() - 0.5) * 0.2, 0.045, hex(SEASONS[season].planter), 8);
    }
    OBSTACLES.push([PLACES.cottage, 2.0, 5.6]);
  }

  // the dock: a round pond, a plank jetty, a long bench, reeds, lily pads and one pink lily.
  // Each piece stands on its own patch of ground (groundFrame): over two metres the planet curves
  // away by about 20 cm, so a flat layout would leave the jetty's far end floating.
  {
    const D = DOCK, fr = D.frame, gf = (x, z, h = 0) => groundFrame(fr, x, z, h);
    cap(water, D.pond.centre, D.pond.radius, 0.03, e => mix(hex('#6aa3ab'), hex('#9ccac7'), e * e), 8, 48);
    const fp = frameAt(D.pond.centre, 0);
    const jetty = D.at(D.jetty.x, -0.2);
    for (let i = 0; i < 44; i++) {
      const a = i / 44 * Math.PI * 2, sp = v.norm(place(fp, Math.cos(a) * 2.4, 0, Math.sin(a) * 2.4));
      if (dist(sp, jetty) < 0.75) continue;
      ball(mb, frameAt(sp, 0), 0, 0.02, 0, 0.1 + rand() * 0.06, mix(P.stone, P.moss, rand() * 0.3), 10);
    }
    for (const [x, z] of [[-1.1, -0.2], [-0.55, 0.55], [0.45, -2.6], [-1.75, -1.4], [-0.3, -2.9]]) cap(mb, D.at(x, z), 0.22, 0.05, P.lily, 2, 14);
    {
      const lp = D.at(D.lily[0], D.lily[1]);
      cap(mb, lp, 0.3, 0.05, hex('#8cba7c'), 2, 16);
      const g = frameAt(lp, 0.7);
      for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2; ellipsoid(mb, g, [Math.cos(a) * 0.08 - 0.16, 0.1, Math.sin(a) * 0.08 + 0.08], [0.06, 0.03, 0.035], P.pink, 8, [[0, 1, 0], -a]); }
      ball(mb, g, -0.16, 0.13, 0.08, 0.04, hex('#ffe3a0'), 8);
    }
    // jetty: planks on posts reaching over the water, each plank on its own patch of curve
    const J = D.jetty, planks = 9;
    for (let k = 0; k < planks; k++) {
      const z = J.from - k * (J.from - J.to) / (planks - 1);
      box(mb, gf(J.x, z), [0, 0.15, 0], [J.halfWidth, 0.04, 0.145], k % 2 ? P.plank : mix(P.plank, P.timber, 0.4));
    }
    for (const [x, z] of [[J.x - 0.37, J.to], [J.x + 0.37, J.to], [J.x - 0.37, J.to + 1.1], [J.x + 0.37, J.to + 1.1], [J.x - 0.37, J.from - 0.4], [J.x + 0.37, J.from - 0.4]]) lathe(mb, gf(x, z), [[0.06, -0.25], [0.06, 0.3], [0.001, 0.3]], P.timber, 8);
    // the bench: a seat, a back rail and legs
    const B = D.bench, bf = gf(B.x, B.z);
    box(mb, bf, [0, B.seatHeight - 0.03, 0], [B.halfWidth, 0.04, 0.2], P.timber);
    box(mb, bf, [0, B.seatHeight + 0.3, 0.22], [B.halfWidth, 0.11, 0.035], mix(P.timber, P.plank, 0.5));
    for (const x of [-B.halfWidth + 0.08, 0, B.halfWidth - 0.08]) box(mb, bf, [x, B.seatHeight / 2 - 0.05, 0], [0.04, B.seatHeight / 2 + 0.02, 0.16], P.timber);
    for (const x of [-B.halfWidth + 0.08, B.halfWidth - 0.08]) box(mb, bf, [x, B.seatHeight + 0.15, 0.22], [0.035, 0.18, 0.03], P.timber);
    // a tackle tin at the Angler's end
    box(mb, gf(B.x + B.halfWidth + 0.24, B.z - 0.05), [0, 0.08, 0], [0.13, 0.08, 0.09], hex('#87bdbd'));
    // lantern post at the land end of the jetty: the light that draws the player over the rise
    const [lx, lz, lh] = D.lantern, lf = gf(lx, lz);
    lathe(mb, lf, [[0.07, 0], [0.055, lh - 0.12], [0.001, lh - 0.12]], P.timber, 8);
    box(mb, lf, [-0.12, lh + 0.02, 0], [0.15, 0.025, 0.025], P.timber);
    tube(mb, lf, [[-0.24, lh + 0.02, 0], [-0.24, lh - 0.04, 0]], 0.01, P.brass, 4);
    lathe(mb, lf, [[0.001, 0.08], [0.11, 0.09], [0.03, 0.15], [0.001, 0.15]], P.brass, 10, [-0.24, lh - 0.12, 0]);
    ball(glow, lf, -0.24, lh - 0.12, 0, 0.13, P.lantern, 14);
    // reeds and cattails round the far side of the pond
    for (let k = 0; k < 16; k++) {
      const a = -Math.PI / 2 + (rand() - 0.5) * Math.PI * 1.5, r = 2.25 + rand() * 0.35;
      const g = frameAt(D.at(Math.cos(a) * r, -1.9 + Math.sin(a) * r), rand() * 6);
      for (let s = 0; s < 4; s++) {
        const h = 0.55 + rand() * 0.55, lean = (rand() - 0.5) * 0.25, x = (rand() - 0.5) * 0.25, z = (rand() - 0.5) * 0.25;
        tube(mb, g, [[x, 0, z], [x + lean * 0.4, h * 0.5, z], [x + lean, h, z]], t => 0.014 * (1 - t * 0.6), P.reed, 4);
        if (s === 0) ellipsoid(mb, g, [x + lean, h - 0.05, z], [0.03, 0.09, 0.03], P.cattail, 6);
      }
    }
    // a lantern willow leaning over the far bank
    {
      const g = gf(-2.3, -4.2, 0.4);
      lathe(mb, g, [[0.2, -0.1], [0.15, 1.3], [0.1, 1.9]], P.trunk, 10);
      ball(mb, g, 0, 2.2, 0, 0.95, hex('#a493c8'), 18);
      // drooping fronds hang round the crown like a curtain
      for (let k = 0; k < 14; k++) {
        const a = k / 14 * Math.PI * 2 + rand() * 0.2, r = 0.82 + rand() * 0.1, len = 0.42 + rand() * 0.18;
        ellipsoid(mb, g, [Math.cos(a) * r, 1.75 - len * 0.6, Math.sin(a) * r], [0.13, len, 0.1], mix(hex('#b4a3d6'), hex('#9d8cc4'), rand()), 10, [[0, 1, 0], -a]);
      }
      OBSTACLES.push([v.norm(g.o), 0.35]);
    }
    OBSTACLES.push([D.pond.centre, 2.25, 0, true]); // water: the jetty walkway crosses it
    for (const x of [-0.55, 0.55]) OBSTACLES.push([D.at(B.x + x, B.z + 0.12), 0.36]);
    OBSTACLES.push([D.at(lx, lz), 0.1]);
  }

  // stargazing hill: Mrs. Birdsong's telescope on a tall tripod (its brass tube is a separate prop so it
  // can turn), her chair and a second one, a little table with two cups and a folded crossword, a pair of
  // enormous slippers, a basket of yarn, a tall lamp that lights at dusk, and wildflowers in the grass.
  // The second cup, the slippers and the crossword are never labelled (Volume I, the household mystery).
  {
    const H = HILL, fr = H.frame, gf = (x, z, h = 0) => groundFrame(fr, x, z, h);
    const tf = gf(H.telescope[0], H.telescope[1]), top = H.pivot - 0.06;
    for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2 + 0.5; tube(mb, tf, [[Math.cos(a) * 0.42, -0.05, Math.sin(a) * 0.42], [Math.cos(a) * 0.2, top * 0.55, Math.sin(a) * 0.2], [0, top, 0]], 0.028, P.timber, 5); }
    lathe(mb, tf, [[0.001, top - 0.02], [0.07, top - 0.02], [0.07, top + 0.05], [0.001, top + 0.05]], P.brass, 10);
    // chairs: a seat on four legs and a back, facing the view (-z); seats are where a sitter's feet stand
    // deep: how much further back the seat goes, for a big sweater
    const chair = (x, z, c, deep = 0, front = 0) => {
      const cf = gf(x, z + 0.22);
      box(mb, cf, [0, H.seatHeight - 0.03, (deep + front) / 2], [0.24, 0.035, 0.22 + (deep - front) / 2], c);
      box(mb, cf, [0, H.seatHeight + 0.32, 0.2 + deep], [0.24, 0.16, 0.03], c);
      for (const [lx, lz] of [[-0.2, front - 0.18], [0.2, front - 0.18], [-0.2, 0.18 + deep], [0.2, 0.18 + deep]]) box(mb, cf, [lx, H.seatHeight / 2 - 0.03, lz], [0.025, H.seatHeight / 2, 0.025], P.timber);
      OBSTACLES.push([v.norm(cf.o), 0.3]);
    };
    chair(H.chair[0], H.chair[1], hex('#b98fb8'), 0.16, seatFront);
    chair(H.otherChair[0], H.otherChair[1], hex('#8fa9b9'));
    // the table, two cups, a folded paper with a half-filled grid
    const tb = gf(H.table[0], H.table[1]);
    lathe(mb, tb, [[0.001, 0.5], [0.3, 0.5], [0.3, 0.54], [0.001, 0.54]], P.timber, 18);
    lathe(mb, tb, [[0.04, 0], [0.04, 0.5]], P.timber, 8);
    lathe(mb, tb, [[0.001, 0], [0.16, 0], [0.16, 0.03], [0.001, 0.03]], P.timber, 12);
    for (const [cx, cz, c] of [[-0.14, -0.05, hex('#f6e8cf')], [0.15, -0.08, hex('#cfe0e6')]]) {
      lathe(mb, tb, [[0.001, 0.54], [0.07, 0.545], [0.075, 0.555], [0.001, 0.555]], c, 12, [cx, 0, cz]);
      lathe(mb, tb, [[0.001, 0.555], [0.032, 0.555], [0.042, 0.62], [0.036, 0.62], [0.001, 0.6]], c, 12, [cx, 0, cz]);
    }
    box(mb, tb, [0.04, 0.548, 0.14], [0.11, 0.006, 0.08], hex('#f4efe4'));
    for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) if ((i + k) % 3 !== 1) box(mb, tb, [-0.03 + i * 0.035, 0.555, 0.1 + k * 0.025], [0.012, 0.002, 0.009], (i * 7 + k) % 4 ? hex('#3b3550') : hex('#f4efe4'));
    OBSTACLES.push([v.norm(tb.o), 0.36]);
    // enormous slippers, in front of the other chair
    for (const sx of [-0.13, 0.13]) {
      const sf = gf(H.otherChair[0] + sx, H.otherChair[1] - 0.28, 0.08 * Math.sign(sx));
      ellipsoid(mb, sf, [0, 0.045, 0], [0.085, 0.055, 0.2], hex('#9a7a9e'), 12);
      ellipsoid(mb, sf, [0, 0.085, -0.05], [0.07, 0.03, 0.09], hex('#f2e6d8'), 10);
    }
    // a basket of yarn beside her chair, two colours
    const bk = gf(H.chair[0] - 0.42, H.chair[1] + 0.25);
    lathe(mb, bk, [[0.001, 0], [0.15, 0], [0.19, 0.16], [0.17, 0.17], [0.001, 0.05]], P.timber, 14);
    ball(mb, bk, -0.05, 0.17, 0, 0.08, hex('#d9727a'), 10); ball(mb, bk, 0.06, 0.16, 0.03, 0.075, hex('#e8bd77'), 10);
    // the tall lamp: lit at dusk, it is what shows over the curve of the planet from the dock path
    const lf = gf(H.lamp[0], H.lamp[1]), lh = H.lamp[2];
    lathe(mb, lf, [[0.06, 0], [0.045, lh - 0.1], [0.001, lh - 0.1]], P.timber, 8);
    box(mb, lf, [0.14, lh + 0.02, 0], [0.17, 0.025, 0.025], P.timber);
    tube(mb, lf, [[0.28, lh + 0.02, 0], [0.28, lh - 0.05, 0]], 0.01, P.brass, 4);
    lathe(mb, lf, [[0.001, 0.08], [0.12, 0.09], [0.03, 0.16], [0.001, 0.16]], P.brass, 10, [0.28, lh - 0.13, 0]);
    ball(glow, lf, 0.28, lh - 0.13, 0, 0.14, P.lantern, 14);
    OBSTACLES.push([v.norm(lf.o), 0.12]);
    OBSTACLES.push([v.norm(tf.o), 0.42]);
    // wildflowers in the open grass round the hilltop
    const hr = rng(115); let n = 0, g = 0;
    while (n < 34 && g++ < 2000) {
      const a = hr() * Math.PI * 2, r = 1.4 + hr() * 2.2, x = Math.cos(a) * r, z = Math.sin(a) * r;
      if (OBSTACLES.some(([q, rr]) => dist(H.at(x, z), q) < rr + 0.25)) continue;
      const ff = gf(x, z), col = P.flowers[(hr() * P.flowers.length) | 0], h = 0.16 + hr() * 0.14;
      lathe(mb, ff, [[0.01, 0], [0.008, h]], P.moss, 4);
      ball(mb, ff, 0, h + 0.025, 0, 0.045, col, 7);
      n++;
    }
  }

  const plant = (n, crown, reach, base, build) => {
    const tb = new MeshBuilder();
    build(tb);
    TREES.push({ n, crown, reach });
    treeMeshes.push(tb.finish());
    OBSTACLES.push([n, base, 0, false, true]);
  };
  const roundTree = (mb, fr, s, color, fruit) => {
    lathe(mb, fr, [[0.2 * s, -0.1], [0.14 * s, 1.2 * s], [0.1 * s, 1.8 * s]], P.trunk, 10);
    if (season === 'winter') {
      for (let i=0;i<5;i++) {
        const a = i*Math.PI*2/5;
        const x = Math.cos(a)*s, z = Math.sin(a)*s;
        tube(mb,fr,[[0,1.22*s,0],[0.52*x,1.78*s,0.52*z],[0.88*x,2.34*s,0.88*z]],0.065*s,P.trunk,6);
        tube(mb,fr,[[0.52*x,1.78*s,0.52*z],[0.65*x-0.18*z,2.13*s,0.65*z+0.18*x]],0.032*s,P.trunk,5);
      }
      return;
    }
    color = mix(color,hex(SEASONS[season].canopy),season === 'autumn' ? 0.78 : 0.22);
    ball(mb, fr, 0, 2.15 * s, 0, 1.0 * s, color, 18);
    ball(mb, fr, 0.62 * s, 1.85 * s, 0.2 * s, 0.68 * s, mix(color, P.cream, 0.06), 14);
    ball(mb, fr, -0.5 * s, 1.95 * s, -0.35 * s, 0.72 * s, mix(color, P.moss, 0.12), 14);
    if (fruit) for (let k = 0; k < 9; k++) {
      const a = rand() * 6.28, y = 1.6 + rand() * 1.0;
      ball(mb, fr, Math.cos(a) * 0.98 * s, y * s, Math.sin(a) * 0.98 * s, 0.09, P.apple, 8);
    }
  };
  const spire = (mb, fr, s, color) => {
    lathe(mb, fr, [[0.15 * s, -0.1], [0.11 * s, 0.8 * s]], P.trunk, 10);
    const prof = Array.from({ length: 15 }, (_, i) => { const t = i / 14; return [Math.max(0.001, 0.9 * s * (1 - t ** 1.7) ** 0.75 * Math.min(1, t / 0.12) ** 0.5), 0.55 * s + t * 3.1 * s]; });
    lathe(mb, fr, prof, color, 20);
  };

  // the orchard (ORCHARD), dressed for the real season: blossom in spring, small green fruit in summer,
  // crimson and gold apples in autumn, frosted bare branches in winter. The basket is under a little roof
  // and always holds stored apples, so there's an apple in every season.
  // It draws on its own random sequence and adds its obstacles only after the woodland is placed, so the
  // woods and bushes stand exactly where they did before the orchard was rebuilt (and in every season).
  const late = [];
  for (let k = 0; k < 84; k++) rand();   // what the old orchard drew from the woodland's sequence
  // and the old trees' footprints, held while the woodland is placed, then swapped for the real ones
  const oldFr = frameAt(PLACES.orchard, 0.3), held = [[-1.8, -1.5], [1.8, -1.5], [-1.8, 1.5], [1.8, 1.5]].map(([x, z]) => [v.norm(place(oldFr, x, 0, z)), 0.35, 0, false, true]);
  OBSTACLES.push(...held);
  {
    const O = ORCHARD, fr = O.frame, g = (x, z, h = 0) => groundFrame(fr, x, z, h);
    const rand = rng(235), plant = (n, crown, reach, base, build) => { const tb = new MeshBuilder(); build(tb); TREES.push({ n, crown, reach }); treeMeshes.push(tb.finish()); late.push([n, base, 0, false, true]); };
    const apple = (tb, tf, x, y, z, r, col) => {
      ball(tb, tf, x, y, z, r, col, 9);
      lathe(tb, tf, [[0.012, 0], [0.008, 0.07]], P.trunk, 4, [x, y + r * 0.85, z]);
      ellipsoid(tb, tf, [x + 0.035, y + r + 0.035, z], [0.035, 0.008, 0.018], P.leaf, 6);
    };
    O.treeInfo = [];
    O.trees.forEach(([x, z], i) => {
      const n = v.norm(place(fr, x, 0, z)), tf = frameAt(n, rand() * 6.28), s = 0.9;
      const crown = 1.72 * s, reach = 1.3 * s;
      O.treeInfo.push({ n, crown, reach });
      plant(n, crown, reach, 0.3, tb => {
        // a short, sturdy trunk that forks low, as pruned fruit trees do
        lathe(tb, tf, [[0.19 * s, -0.1], [0.15 * s, 0.75 * s], [0.12 * s, 1.0 * s]], P.trunk, 10);
        for (let k = 0; k < 5; k++) {
          const a = k / 5 * 6.28 + rand() * 0.6, out = 0.85 + rand() * 0.25;
          tube(tb, tf, [[0, 0.9 * s, 0], [Math.cos(a) * 0.45 * s, 1.35 * s, Math.sin(a) * 0.45 * s], [Math.cos(a) * out * s, 1.75 * s + rand() * 0.2, Math.sin(a) * out * s]], 0.05 * s, P.trunk, 5);
          if (season === 'winter') {
            // bare: thin twigs, and frost along the tips
            const tip = [Math.cos(a) * out * s, 1.75 * s, Math.sin(a) * out * s];
            for (let j = 0; j < 3; j++) { const b = a + (j - 1) * 0.6, e = [tip[0] + Math.cos(b) * 0.3, tip[1] + 0.2 + rand() * 0.15, tip[2] + Math.sin(b) * 0.3]; tube(tb, tf, [tip, e], 0.018, P.trunk, 4); ball(tb, tf, e[0], e[1], e[2], 0.035, P.frost, 6); }
            ball(tb, tf, tip[0], tip[1] + 0.02, tip[2], 0.05, P.frost, 6);
          }
        }
        if (season !== 'winter') {
          // a wide, low crown in three soft lobes
          const leaf = season === 'spring' ? mix(mix(P.blossom, P.cream, 0.3), P.leaf2, 0.12) : season === 'autumn' ? mix(P.leaf2, P.gold, 0.35) : P.leaf2;
          ellipsoid(tb, tf, [0, crown, 0], [1.2 * s, 0.72 * s, 1.2 * s], leaf, 18);
          ellipsoid(tb, tf, [0.55 * s, crown - 0.15, 0.25 * s], [0.7 * s, 0.5 * s, 0.7 * s], mix(leaf, P.cream, 0.08), 14);
          ellipsoid(tb, tf, [-0.5 * s, crown - 0.1, -0.35 * s], [0.75 * s, 0.5 * s, 0.75 * s], mix(leaf, P.moss, 0.15), 14);
          const count = season === 'spring' ? 22 : season === 'summer' ? 10 : 14;
          for (let k = 0; k < count; k++) {
            const a = rand() * 6.28, y = crown - 0.35 + rand() * 0.55, rr = 1.1 * s * Math.sqrt(1 - ((y - crown) / (0.72 * s)) ** 2) + 0.02;
            const x0 = Math.cos(a) * rr, z0 = Math.sin(a) * rr;
            if (season === 'spring') ball(tb, tf, x0, y, z0, 0.06, k % 3 ? P.cream : mix(P.blossom, P.apple, 0.25), 6);
            else if (season === 'summer') apple(tb, tf, x0, y - 0.05, z0, 0.065, P.appleGreen);
            else apple(tb, tf, x0, y - 0.08, z0, 0.11, k % 3 ? P.apple : P.gold);
          }
        }
      });
      // windfalls under the autumn trees
      if (season === 'autumn') for (let k = 0; k < 2; k++) { const gf = g(x + (rand() - 0.5) * 1.2, z + (rand() - 0.5) * 1.2); apple(mb, gf, 0, 0.1, 0, 0.1, k ? P.apple : P.gold); }
    });
    // the basket under its little roof: woven bands, a handle, a heap of stored apples
    {
      const b = g(O.basket[0], O.basket[1], Math.PI / 2);
      for (const sx of [-0.32, 0.32]) for (const sz of [-0.26, 0.26]) lathe(mb, b, [[0.03, -0.05], [0.03, 0.82]], P.timber, 6, [sx, 0, sz]);
      box(mb, subFrame(b, 0, 0.86, 0, 0), [0, 0, 0], [0.44, 0.03, 0.36], P.plank);
      const weave = [[0.24, 0], [0.27, 0.06], [0.29, 0.12], [0.3, 0.18], [0.3, 0.24]];
      for (let k = 0; k < weave.length - 1; k++) lathe(mb, b, [weave[k], weave[k + 1]], k % 2 ? P.timber : P.wicker, 18);
      lathe(mb, b, [[0.3, 0.24], [0.32, 0.26], [0.001, 0.26]], P.timber, 18, [0, 0, 0], null, [1, 1, 1]);
      tube(mb, b, [[-0.29, 0.25, 0], [-0.2, 0.44, 0], [0, 0.5, 0], [0.2, 0.44, 0], [0.29, 0.25, 0]], 0.018, P.wicker, 5);
      for (let k = 0; k < 6; k++) { const a = k / 6 * 6.28 + 0.3, r = k ? 0.13 : 0; apple(mb, b, Math.cos(a) * r, 0.3 + (k ? 0 : 0.06), Math.sin(a) * r, 0.085, k % 3 === 1 ? P.gold : P.apple); }
      late.push([O.at(O.basket[0], O.basket[1]), 0.3]);
    }
    // a modest bench facing the basket across the path
    {
      const b = g(O.bench[0], O.bench[1], -Math.PI / 2), H = O.benchSeatHeight;
      box(mb, subFrame(b, 0, H, 0), [0, 0, 0], [0.55, 0.04, 0.2], P.plank);
      box(mb, subFrame(b, 0, H + 0.3, 0.2), [0, 0, 0], [0.55, 0.05, 0.025], P.plank);
      for (const sx of [-0.45, 0.45]) { box(mb, subFrame(b, sx, H / 2 - 0.05, 0), [0, 0, 0], [0.04, H / 2 + 0.05, 0.17], P.timber); box(mb, subFrame(b, sx, H + 0.16, 0.2), [0, 0, 0], [0.03, 0.16, 0.025], P.timber); }
      late.push([O.at(O.bench[0], O.bench[1]), 0.45]);
    }
    // short fence pieces: two posts and two rails each
    for (const [x, z, h] of O.fences) {
      const f = g(x, z, h);
      for (const sx of [-0.55, 0.55]) lathe(mb, f, [[0.035, -0.1], [0.035, 0.55], [0.001, 0.6]], P.timber, 6, [sx, 0, 0]);
      for (const y of [0.22, 0.42]) box(mb, subFrame(f, 0, y, 0), [0, 0, 0], [0.62, 0.025, 0.02], P.plank);
    }
    // clover in the grass between the rows and round the edges (short, so the trees stay the subject)
    for (let k = 0; k < 40; k++) {
      const x = (rand() < 0.5 ? -1 : 1) * (1.0 + rand() * 1.9), z = -0.6 + rand() * 4.0;
      if (Math.hypot(x - O.musicBox[0], z - O.musicBox[1]) < 0.45 || Math.hypot(x - O.basket[0], z - O.basket[1]) < 0.45 || Math.hypot(x - O.bench[0], z - O.bench[1]) < 0.6) continue;
      const c = g(x, z, rand() * 6.28), col = season === 'winter' ? mix(P.clover, P.frost, 0.35) : P.clover;
      for (let j = 0; j < 3; j++) { const a = j / 3 * 6.28; ellipsoid(mb, c, [Math.cos(a) * 0.035, 0.04, Math.sin(a) * 0.035], [0.035, 0.008, 0.035], col, 6); }
      if (season !== 'winter' && k % 4 === 0) ball(mb, c, 0, 0.09, 0, 0.022, P.cream, 6);
    }
  }

  // woodland groves, kept off the paths and away from the places
  const randomPoint = () => { const z = rand() * 2 - 1, a = rand() * Math.PI * 2, r = Math.sqrt(1 - z * z); return [r * Math.cos(a), z, r * Math.sin(a)]; };
  const grove = p => Math.sin(p[0] * 2.3 + 1.1) * Math.cos(p[1] * 2.1 - p[2] * 1.7);
  const trees = [], bushSpots = [];
  let guard = 0;
  while (trees.length < 34 && guard++ < 20000) {
    const p = randomPoint();
    if (grove(p) < -0.05 || pathDistance(p) < 1.9 || placeDistance(p) < 4.0) continue;
    if (trees.some(q => dist(p, q) < 2.3) || OBSTACLES.some(([q, r]) => dist(p, q) < r + 1.4)) continue;
    const fr = frameAt(p, rand() * 6.28), kind = rand(), s = 0.85 + rand() * 0.35;
    if (kind < 0.45) { const c = mix(P.leaf, P.leaf2, rand()); plant(p, 2.1 * s, 1.35 * s, 0.35 * s, tb => roundTree(tb, fr, s, c, false)); }
    else if (kind < 0.7) { const c = mix(P.blossom, P.cream, rand() * 0.3); plant(p, 1.9 * s, 1.2 * s, 0.35 * s, tb => roundTree(tb, fr, s * 0.9, c, false)); }
    else { const c = rand() < 0.5 ? P.lavender : P.fir; plant(p, 1.9 * s, 1.2 * s, 0.35 * s, tb => spire(tb, fr, s, c)); }
    trees.push(p);
  }
  guard = 0;
  while (bushSpots.length < 46 && guard++ < 20000) {
    const p = randomPoint();
    if (pathDistance(p) < 1.0 || placeDistance(p) < 2.6 || OBSTACLES.some(([q, r]) => dist(p, q) < r + 0.6)) continue;
    const fr = frameAt(p, rand() * 6.28), c = mix(P.moss, P.leaf2, rand());
    ball(mb, fr, 0, 0.3, 0, 0.36, c, 14);
    ball(mb, fr, 0.33, 0.22, 0.1, 0.26, mix(c, P.grass2, 0.3), 12);
    bushSpots.push(p);
  }
  let patches = 0; guard = 0;
  while (patches < 26 && guard++ < 20000) {
    const p = randomPoint(), pd = pathDistance(p);
    if (pd < 0.7 || pd > 1.3 || placeDistance(p) < 2.4 || OBSTACLES.some(([q, r]) => dist(p, q) < r + 0.3)) continue;
    const fr = frameAt(p, rand() * 6.28), col = P.flowers[(rand() * P.flowers.length) | 0];
    for (let k = 0; k < 6; k++) {
      const x = (rand() - 0.5) * 0.7, z = (rand() - 0.5) * 0.7, h = 0.22 + rand() * 0.12;
      lathe(mb, fr, [[0.012, 0], [0.01, h]], P.moss, 4, [x, 0, z]);
      ball(mb, fr, x, h + 0.03, z, 0.055, col, 8);
    }
    patches++;
  }
  for (const h of held) OBSTACLES.splice(OBSTACLES.indexOf(h), 1);
  OBSTACLES.push(...late);
  DECOR_COUNTS.trees = trees.length; DECOR_COUNTS.bushes = bushSpots.length;
  return { lit: mb.finish(), glow: glow.finish(), water: water.finish(), trees: treeMeshes, cozy: cozy.finish(), festive: festive.finish(), motes: motes.finish() };
}

export { place, dirOf, subFrame, disc };
