// Dyes the two gold stars on the cottage door for the pair who live there (core/pair-emblem.js). The stars, the ring and the straps are one
// packed piece (doorBrass, experiments/lookdev-room/cottage.js), so this only changes the colour of the points on each star's flat face. The
// bevel round it stays gold, and nothing is added or moved. Engine-free.
const line = hex => [1, 3, 5].map(i => { const x = parseInt(hex.slice(i, i + 2), 16) / 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; });
const GOLD = line('#e9a63a')[0], LIGHT = 0.40, SHADE = 0.84, RIM = 0.40;      // how far the lit point goes toward white, how much the rest holds back so it shows, and how much dye reaches the outer part of the face

// where each star sits from the hinge, as doorBrass makes it: its middle, size, thickness and lean
export const STARS = [{ x: -0.665, y: 1.55, r: 0.225, thick: 0.035, lean: 0.03, who: 'upper' }, { x: -0.675, y: 1.14, r: 0.118, thick: 0.030, lean: -0.05, who: 'lower' }];
export const BACK = 0.040, HARDWARE = -0.40, BETWEEN = 1.30;      // the planks' face, then two gaps no triangle crosses: the ring and straps are to the right of the first, and the second is between the stars
/** Which star a point belongs to, or null for the ring and straps */
export const starAt = (x, y) => x >= HARDWARE ? null : STARS[y > BETWEEN ? 0 : 1];

/** d: the piece as it was packed, which is left alone. emblem: from pairEmblem, or null for plain gold. far: which weight it is */
export function dyeDoorStars(d, emblem, far = 0) {
  if (!emblem) return d;
  const colors = d.colors.slice(), P = d.positions, dye = { upper: line(emblem.upper), lower: line(emblem.lower) };
  for (let i = 0; i < P.length / 3; i++) {
    const x = P[i * 3], y = P[i * 3 + 1], s = starAt(x, y);
    const rise = s && (P[i * 3 + 2] - BACK) / s.thick; if (!s || rise < 0.65) continue;      // the bevel, which stays gold
    // the points are counted from the top, and the lower star is the upper one's reflection. From across the garden there's only the colour
    let lit = false; if (emblem.facet !== null && far < 3) {
      const p = s.who === 'upper' ? emblem.facet : (5 - emblem.facet) % 5, turn = Math.atan2(y - s.y, x - s.x) - Math.PI / 2 - s.lean - p * Math.PI * 0.4;
      lit = Math.abs(Math.atan2(Math.sin(turn), Math.cos(turn))) < Math.PI * 0.19;
    }
    // the face fades into the gold. Farther off there's less of the middle left to hold the colour, so more of it reaches the edge
    const k = rise > 0.95 ? 1 : (lit ? [RIM, 0.85, 1] : [RIM, RIM, 0.75])[far] ?? 1, shade = d.colors[i * 4] / 255 / GOLD;      // the shading it was made with
    for (let c = 0; c < 3; c++) { const v = dye[s.who][c], to = 255 * shade * (lit ? v + (1 - v) * LIGHT : v * (emblem.facet === null ? 1 : SHADE)), was = d.colors[i * 4 + c]; colors[i * 4 + c] = Math.round(Math.min(255, was + (to - was) * k)); }
  }
  return { ...d, colors };
}
