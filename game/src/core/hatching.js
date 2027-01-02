// The opening of every garden (design 4, D-021): two stars, one in each person's colour, fall over the
// garden by the cottage door, spiral round each other with their trails braiding, and land as one felt
// egg with a soft flash and a bounce. The player warms it three times: a glow and a wobble, a stitched
// crack of light along the seam facing them, then light through every seam. On the third warming the
// petals fold open into a lotus and the hatchling is there; it hops out to meet the player, and its name
// is written in stars. Plain rules and numbers only; the drawing layer shows what frame() describes.
import { v, tangent, basisQuat, quatAxis, quatMul, clamp, smooth } from './math.js';
import { RADIUS } from './world.js';
import { elements, ELEMENTS } from './chart.js';

// what the pair passes on (design 4, "What the charts change"): the family from the element strongest
// across both charts together, one egg and star colour from each person's own strongest element, and a
// name. The colours are the approved Astral Bloom egg colours (CH-13).
export const STAR_COLOURS = { fire: '#ff9f86', earth: '#98cc86', air: '#ffd866', water: '#ad94ea' };
export const FAMILIES = { fire: 'fox', earth: 'bear', air: 'bunny', water: 'axolotl' };
export const strongest = e => ELEMENTS.reduce((best, k) => (e[k] > e[best] + 1e-9 ? k : best), ELEMENTS[0]);
export function inherit(charts) {
  const ea = elements(charts.a), eb = elements(charts.b), both = {};
  for (const k of ELEMENTS) both[k] = ea[k] + eb[k];
  const element = strongest(both), a = strongest(ea), b = strongest(eb);
  // a name from two or three soft syllables, seeded by one person's Moon and the other's Venus
  let s = Math.round(charts.a.lon.moon * 1000 + charts.b.lon.venus * 7919) >>> 0;
  const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  const syl = ['mo', 'chi', 'pip', 'lu', 'nu', 'bo', 'mi', 'ta', 'ku', 'ri', 'sa', 'po', 'fu', 'ni', 'ba', 'yo'];
  const name = (syl[Math.floor(rnd() * 16)] + syl[Math.floor(rnd() * 16)] + (rnd() < 0.4 ? syl[Math.floor(rnd() * 16)] : '')).replace(/^./, c => c.toUpperCase());
  return { family: FAMILIES[element], element, elements: { a, b }, colours: [STAR_COLOURS[a], STAR_COLOURS[b]], name };
}

// which hatchling family a garden has: the one it hatched, the one its charts will hatch, or, for a garden
// from before the charts, the bunny
export function hatchlingFamily(garden) {
  return garden.hatched?.family || (garden.charts?.a && garden.charts?.b ? inherit(garden.charts).family : 'bunny');
}
export const TIMES = { fall: 3.6, land: 0.7, leak: 0.9, open: 1.8, hold: 0.5, away: 0.8 };
// Kept for Best (Celestial Storybook English 4A.05): the hatching is one of the few moments the Storyteller
// says more. Each line arrives with its beat, never waits on a timer, and keeps the plain instruction.
export const OPENING = {
  fall: 'Two stars have let go of the sky, one for each of you. They fall slowly, braiding their light, the way old friends fall into step.',
  land: 'Where they come down there is one egg, warm as a held hand. Tap the egg to keep it warm.',
  still: 'Two stars have come down by the door as one egg, warm as a held hand. Tap the egg to keep it warm.',
};
export const WARM_LINES = ['', 'A glow wakes inside, faint as a lantern in fog. Warm it again.', 'A seam of starlight opens along the stitches. Once more.'];

// spot: where the egg lands (a unit point); facing: the way the egg's front looks (toward the player)
export function createOpening({ spot, facing, eggHeight, seamToward, emit, reducedMotion = false }) {
  const up = spot, f0 = tangent(facing, up), r0 = v.cross(f0, up);
  const st = { phase: reducedMotion ? 'egg' : 'fall', t: 0, taps: 0, wobble: 0, rock: 0, glow: 0,
    open: new Array(8).fill(0), seam: new Array(8).fill(0), goal: { glow: 0, open: new Array(8).fill(0), seam: new Array(8).fill(0) },
    sparks: [], sparkT: 0, scale: reducedMotion ? 1 : 0, creature: 0, done: false, time: 0 };
  const at = (h, x = 0, z = 0) => v.add(v.mul(up, RADIUS + h), v.add(v.mul(r0, x), v.mul(f0, z)));
  emit('caption', { text: reducedMotion ? OPENING.still : OPENING.fall });
  if (!reducedMotion) emit('sound', { name: 'starfall' });

  function warm(cameraLocal) {
    if (st.phase !== 'egg') return false;
    st.taps++; st.wobble = 1;
    emit('sound', { name: 'knock' });
    const G = st.goal;
    if (st.taps === 1) G.glow = 0.22;
    if (st.taps === 2) {
      const s = seamToward(cameraLocal[0], cameraLocal[2]);
      G.glow = 0.34; G.seam[s] = 1; G.open[s] = G.open[(s + 7) % 8] = 0.03;
      emit('sound', { name: 'warm' });
    }
    if (st.taps < 3) { emit('caption', { text: WARM_LINES[st.taps] }); return true; }
    st.phase = 'burst'; st.t = 0;
    G.glow = 0.7; G.seam.fill(0.9); G.open.fill(0.045);
    emit('sound', { name: 'sparkle' });
    return true;
  }
  const ease = dt => {   // glow, seams and petals drift toward the warming's goal
    const G = st.goal, r = Math.min(1, dt * 3);
    st.glow += (G.glow - st.glow) * r;
    for (let i = 0; i < 8; i++) { st.seam[i] += (G.seam[i] - st.seam[i]) * r; st.open[i] += (G.open[i] - st.open[i]) * r; }
  };
  // the two stars: a spiral that tightens as they fall
  const starPos = (k, i) => { const ang = k * k * 9 + i * Math.PI, rr = 1.6 * (1 - k), h = 8 * Math.pow(1 - k, 1.4) + eggHeight * 0.6; return at(h, Math.cos(ang) * rr, Math.sin(ang) * rr); };

  function update(dt) {
    st.t += dt; st.time += dt;
    const out = { stars: [], flash: null };
    if (st.phase === 'fall') {
      const k = Math.min(1, st.t / TIMES.fall);
      for (const i of [0, 1]) {
        const p = starPos(k, i); out.stars.push({ pos: p, size: 0.45, who: i });
        st.sparkT += dt; if (st.sparkT > 0.03) { st.sparkT = 0; st.sparks.push({ pos: p, life: 1, who: i }); }
      }
      out.starHeight = 8 * Math.pow(1 - k, 1.4);
      if (k >= 1) { st.phase = 'land'; st.t = 0; emit('sound', { name: 'land' }); }
    } else if (st.phase === 'land') {
      const k = Math.min(1, st.t / TIMES.land), c = 1.7, p = Math.min(1, st.t / 0.6);
      st.scale = Math.max(0.001, 1 + (c + 1) * Math.pow(p - 1, 3) + c * Math.pow(p - 1, 2));
      out.flash = { pos: at(eggHeight * 0.5), size: 0.3 + k * 2.4, alpha: 1 - k };
      if (k >= 1) { st.phase = 'egg'; st.t = 0; emit('caption', { text: OPENING.land }); emit('egg'); }
    } else if (st.phase === 'egg') {
      st.wobble = Math.max(0, st.wobble - dt * 1.6);
      ease(dt);
    } else if (st.phase === 'burst') {
      const T0 = TIMES.leak, T1 = T0 + TIMES.open, T2 = T1 + TIMES.hold, T3 = T2 + TIMES.away, tt = st.t;
      if (tt < T0) { st.wobble = Math.max(0, st.wobble - dt * 1.6); ease(dt); }
      else {
        const k = Math.min(1, (tt - T0) / TIMES.open), e = k * k * (3 - 2 * k);
        st.wobble = 0; st.open.fill(0.045 + 0.955 * e); st.glow = 0.7 - 0.25 * e; st.seam.fill(0.9 * (1 - e));
      }
      // the hatchling rises in the open lotus with a little overshoot, and the petals sink away in a sparkle
      if (tt >= T1 - 0.3) { const p = Math.min(1, (tt - T1 + 0.3) / 0.7), c = 1.7; st.creature = Math.max(0.001, 1 + (c + 1) * Math.pow(p - 1, 3) + c * Math.pow(p - 1, 2)); }
      if (tt >= T1 && tt < T1 + 0.05 && !st.trilled) { st.trilled = true; emit('sound', { name: 'trill' }); }
      if (tt >= T2) { const f = Math.min(1, (tt - T2) / TIMES.away); st.scale = Math.max(0, 1 - smooth(f)); st.glow *= 1 - f; out.flash = { pos: at(eggHeight * 0.45), size: 0.6 + f * 1.8, alpha: 0.6 * (1 - f) }; }
      if (tt >= T3) { st.phase = 'out'; st.t = 0; st.scale = 0; emit('out'); }
    } else if (st.phase === 'out') {
      st.creature = 1;
    }
    for (let i = st.sparks.length - 1; i >= 0; i--) { const s = st.sparks[i]; s.life -= dt * 1.4; if (s.life <= 0) st.sparks.splice(i, 1); }
    // the egg rocks gently on its own, a little more with each warming, and shivers when tapped
    const rock = reducedMotion ? 0 : Math.sin(st.time * (2 + st.taps)) * (0.04 + st.taps * 0.03) * (st.phase === 'egg' ? 1 : 0) + Math.sin(st.time * 30) * st.wobble * 0.2 * (st.phase === 'burst' ? 0.6 : 1);
    out.egg = { show: st.scale > 0.002, pos: at(0), quat: quatMul(basisQuat(up, f0), quatAxis([0, 0, 1], rock)), scale: st.scale, open: st.open, seam: st.seam, glow: st.glow };
    out.core = { pos: at(eggHeight * (0.42 + 0.08 * (st.open[0] || 0)) * st.scale), size: (0.3 + st.glow * 0.5) * st.scale, alpha: Math.min(1, st.glow * 1.4) };
    out.aura = { pos: at(eggHeight * 0.5 * st.scale), size: 0.7 * st.scale, alpha: st.glow * 0.3 };
    out.sparks = st.sparks.map(s => ({ pos: s.pos, size: 0.22 * s.life, alpha: s.life * 0.7, who: s.who }));
    out.creature = st.creature;
    out.phase = st.phase;
    return out;
  }
  return { state: st, update, warm, spot, at, get phase() { return st.phase; } };
}
