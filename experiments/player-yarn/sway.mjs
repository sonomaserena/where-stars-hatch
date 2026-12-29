// Does hanging hair go through the player? Plays every movement with the game's own swing (game/src/core/hair-sway.js), and measures how
// deep any point of the hair goes into the sweater or the hands. From the repository root, on a style from hair.py:
//   node experiments/player-yarn/sway.mjs /tmp/locs.glb [stiff]
import { open, at, undo, mul, from } from './pose.mjs'; import { createSway, solidsFrom } from '../../game/src/core/hair-sway.js'; import path from 'node:path';
const body = await open(new URL('../../assets/residents/player-bare.glb', import.meta.url).pathname), hair = await open(path.resolve(process.argv[2])), stiff = process.argv[3] === 'stiff';
const all = hair.parts.find(p => p.name === 'Hair yarn'), still = !all.jnt,          // a bun or a crop has no bones of its own: it goes where the head goes
  free = Array.from({ length: all.n }, (_, i) => i).filter(i => i % 3 === 0 && (still ? all.pos[i * 3 + 1] < .25 : [0, 1, 2, 3].some(k => all.jnt[i * 4 + k] && all.wgt[i * 4 + k]))),      // what hangs. What grows on the head can't go anywhere
  take = (a, w) => a.constructor.from(free.flatMap(i => Array.from({ length: w }, (_, k) => a[i * w + k]))), yarn = { n: free.length, pos: take(all.pos, 3), nor: take(all.nor, 3), ...(still ? {} : { jnt: take(all.jnt, 4), wgt: take(all.wgt, 4) }) };
const cloth = body.parts.filter(p => p.mesh === 'Body' && /^(Knit|Skin felt)$/.test(p.name)), home = hair.pose('', 0), chains = [];
for (let i = 0; home[`Sway ${i} a`]; i++) chains.push(Object.fromEntries(['a', 'b', 'c'].map(k => [k, Array.from(home[`Sway ${i} ${k}`].slice(12, 15))])));
const quat = m => { const w = Math.sqrt(Math.max(1e-9, 1 + m[0] + m[5] + m[10])) / 2; return [(m[6] - m[9]) / 4 / w, (m[8] - m[2]) / 4 / w, (m[1] - m[4]) / 4 / w, w]; }, spot = m => [m[12], m[13], m[14]], CELL = .06, FPS = 30;
const PACE = { Walk: 1.1, Jog: 2.4 }, about = (m, a) => mul([Math.cos(a), 0, -Math.sin(a), 0, 0, 1, 0, 0, Math.sin(a), 0, Math.cos(a), 0, 0, 0, 0, 1], m); let bad = 0;
for (const clip of process.argv[4]?.split(',') || ['Idle', 'Walk', 'Jog', 'Turn', 'Greeting', 'Sit', 'KneelDown', 'Plant']) {
  // Turn: a jog on the spot that swings half way round and back, about as fast as the game lets you
  const spinning = clip === 'Turn', play = spinning ? 'Jog' : clip, long = body.length(play), loop = !['Sit', 'Greeting', 'KneelDown', 'Plant'].includes(clip), sway = createSway(chains); let worst = 0, when = 0, where = null, inside = 0, count = 0, most = 0, late = 0; const T = loop ? long * 4 : long + .7;
  for (let t = 0; t < T; t += 1 / FPS) {
    const B = body.pose(play, loop ? t % long : Math.min(t, long)), go = PACE[clip] ? PACE[clip] * t - B.Root[14] : 0; if (go) for (const m of Object.values(B)) m[14] += go; if (spinning) { const a = 1.57 * Math.sin(t * 5), z = B.Root[14]; for (const k in B) B[k] = about([...B[k].slice(0, 14), B[k][14] - z, 1], a); }      // the game moves them along, not the clip
    const solid = solidsFrom((n, p) => at(B[n], ...p), quat(B.Head), sway.long), turns = sway.step(1 / FPS, { pos: spot(B.Head), quat: quat(B.Head) }, solid); if (loop && t < long * 2) continue;
    const pose = { Sway: B.Head }; chains.forEach((c, i) => { const [q, w] = stiff ? [[0, 0, 0, 1], [0, 0, 0, 1]] : turns[i], a = mul(B.Head, from(c.a, q)); pose[`Sway ${i} a`] = a; pose[`Sway ${i} b`] = mul(a, from(c.b.map((x, k) => x - c.a[k]), w)); pose[`Sway ${i} c`] = a; most = Math.max(most, 2 * Math.acos(Math.min(1, Math.abs(q[3]))) * 57.3); });
    const h = still ? { P: free.map((_, i) => at(B.Head, ...yarn.pos.slice(i * 3, i * 3 + 3))) } : hair.carry(yarn, pose), grid = new Map(); for (const p of cloth) { const { P, N } = body.carry(p, B, 1); P.forEach((q, i) => { const k = q.map(x => Math.floor(x / CELL)).join(); if (!grid.has(k)) grid.set(k, []); grid.get(k).push([q, N[i]]); }); }
    for (const q of h.P) { const c = q.map(x => Math.floor(x / CELL)); let best = 1e9, hit = null; for (let x = -1; x < 2; x++) for (let y = -1; y < 2; y++) for (let z = -1; z < 2; z++) for (const s of grid.get(`${c[0] + x},${c[1] + y},${c[2] + z}`) || []) { const d = (s[0][0] - q[0]) ** 2 + (s[0][1] - q[1]) ** 2 + (s[0][2] - q[2]) ** 2; if (d < best) { best = d; hit = s; } }
      count++; if (!hit) continue; const deep = -(hit[1][0] * (q[0] - hit[0][0]) + hit[1][1] * (q[1] - hit[0][1]) + hit[1][2] * (q[2] - hit[0][2])); if (deep > .012) inside++; if (deep > worst) { worst = deep; when = t; where = at(undo(B.Head), ...q).map(x => +x.toFixed(2)); } }
  }
  bad = Math.max(bad, worst); console.log(clip.padEnd(10), 'deepest', worst.toFixed(3), 'at', when.toFixed(2) + 's', where ? 'from the head ' + where : '', '| points inside', (inside / count * 100).toFixed(2) + '%', '| most swing', most.toFixed(0) + '°');
}
