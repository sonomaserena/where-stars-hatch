// The evening sky: one clock that colours the sky, sets the light and decides when the frog sings.
// Every visit in this slice is an evening (design 3, "the first evening at the dock").
import { hex, mix, smooth } from './math.js';

export const EVENING = {
  start: 17.2,      // the visit opens in late-afternoon gold
  frog: 18.4,       // from dusk the frog sits on the pink lily
  hold: 20.6,       // the night holds here, still light enough to see the path
  rate: 0.015,      // hours per real second (dusk about 80 s in)
  sittingRate: 3,   // sitting on the bench lets the light go faster
};

// hour, sky colours top to horizon (sRGB hex), light and lantern glow
const KEYS = [
  { h: 17.0, sky: ['#9fb0e0', '#c3cdee', '#ecdfe6', '#fbead6'], el: 48, sun: '#fff1dc', si: 1.1, amb: '#dfe3f5', ai: 0.45, glow: 0.25, stars: 0 },
  { h: 18.0, sky: ['#8f9cd6', '#c4b6df', '#f1c6c6', '#ffd6a6'], el: 22, sun: '#ffd2a1', si: 1.0, amb: '#e8d8ea', ai: 0.43, glow: 0.6, stars: 0 },
  { h: 18.6, sky: ['#5f649b', '#9a8cc4', '#e1a8b8', '#f6bf98'], el: 10, sun: '#ffb994', si: 0.72, amb: '#c2b8de', ai: 0.42, glow: 1, stars: 0.2 },
  { h: 19.4, sky: ['#3b3e74', '#5f5e98', '#9f86b5', '#d69fa8'], el: 40, sun: '#c9cdf5', si: 0.5, amb: '#9a9ad0', ai: 0.42, glow: 1.15, stars: 0.7 },
  { h: 20.5, sky: ['#25284f', '#34365f', '#5a5689', '#86739f'], el: 52, sun: '#c4cbf3', si: 0.46, amb: '#8a8ec8', ai: 0.42, glow: 1.25, stars: 1 },
];
const lin = h => hex(h);
const toHex = c => '#' + c.map(x => Math.round(Math.max(0, Math.min(1, x)) ** (1 / 2.2) * 255).toString(16).padStart(2, '0')).join('');

export function skyAt(hour) {
  let i = 0;
  while (i < KEYS.length - 2 && hour > KEYS[i + 1].h) i++;
  const a = KEYS[i], b = KEYS[i + 1], t = smooth((hour - a.h) / (b.h - a.h));
  const m = (x, y) => x + (y - x) * t;
  return {
    hour,
    sky: a.sky.map((c, k) => toHex(mix(lin(c), lin(b.sky[k]), t))),
    elevation: m(a.el, b.el) * Math.PI / 180,
    sunColor: mix(lin(a.sun), lin(b.sun), t),
    sunIntensity: m(a.si, b.si),
    ambientColor: mix(lin(a.amb), lin(b.amb), t),
    ambientIntensity: m(a.ai, b.ai),
    glow: m(a.glow, b.glow),
    stars: m(a.stars, b.stars),
    moonlight: hour > 18.9,
    phase: hour < 17.8 ? 'afternoon' : hour < EVENING.frog ? 'sunset' : hour < 19.3 ? 'dusk' : 'evening',
  };
}
export const frogTime = hour => hour >= EVENING.frog;
export const clockText = hour => { const h = Math.floor(hour), m = Math.floor((hour - h) * 60); return (h > 12 ? h - 12 : h) + ':' + String(m).padStart(2, '0') + ' pm'; };
