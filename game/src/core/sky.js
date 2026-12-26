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
  { h: 17.0, sky: ['#93a9e0', '#bccaf0', '#ecdfe6', '#fde6c6'], el: 38, sun: '#ffe9c4', si: 1.2, amb: '#cfd7f6', ai: 0.42, glow: 0.25, stars: 0 },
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
// The morning after it is tucked in (design 5, the bedtime-to-morning scene): pale gold light, held while
// it wakes, then the day goes by into the usual evening. The real-sky clock is untouched (mixSky only
// colours the light); the game's own clock waits at the start of the evening until the morning has gone.
export const MORNING = { sky: ['#a7c4ec', '#cddcf3', '#f4e6dc', '#ffefcf'], el: 14, sun: '#ffe7c6', si: 1.05, amb: '#e3e9f6', ai: 0.5, glow: 0.05, stars: 0 };
// A wet or snowy day, as the Nest was painted reading through one. weather.js says when
export const WET = { sky: ['#6f7b94', '#8c97ad', '#a9b2c4', '#b9bfcb'], el: 46, sun: '#d5daea', si: 0.62, amb: '#c2cbe4', ai: 0.62, glow: 0.62, stars: 0 };
// Snow has a light of its own (D-138): a low honey sun through the cloud, lavender in the shade, and the lamps already lit. Under the rain's
// grey, the snow, the sky and everybody in it came out the same brightness
export const SNOWY = { sky: ['#8492c8', '#aeb0d8', '#e2c6d2', '#f8d8ae'], el: 24, sun: '#ffe9cd', si: 1.12, amb: '#a9b4ee', ai: 0.55, glow: 0.96, stars: 0 };
/** What a wet or snowy day does to the light. damp: 0 to 1. After dark the snow leaves the night as it is */
export const inWeather = (s, damp, cold) => mixSky(s, cold ? SNOWY : WET, damp * 0.85 * (cold ? 1 - 0.85 * smooth((s.hour - 17.9) / 1.3) : 1));
export function mixSky(s, m, t) {
  if (t <= 0) return s;
  const k = (x, y) => x + (y - x) * t;
  return { ...s,
    sky: s.sky.map((c, i) => toHex(mix(lin(c), lin(m.sky[i]), t))),
    elevation: k(s.elevation, m.el * Math.PI / 180), sunColor: mix(s.sunColor, lin(m.sun), t), sunIntensity: k(s.sunIntensity, m.si),
    ambientColor: mix(s.ambientColor, lin(m.amb), t), ambientIntensity: k(s.ambientIntensity, m.ai),
    glow: k(s.glow, m.glow), stars: k(s.stars, m.stars), phase: m === MORNING && t > 0.5 ? 'morning' : s.phase };
}
export const frogTime = hour => hour >= EVENING.frog;
export const clockText = hour => { const h = Math.floor(hour), m = Math.floor((hour - h) * 60); return (h > 12 ? h - 12 : h) + ':' + String(m).padStart(2, '0') + ' pm'; };

// ---------- the real sky, for the telescope (no chart engine needed) ----------
// The Moon's age in days since new, from a mean new moon (2000-01-06 18:14 UTC) and the mean synodic
// month. Good to about half a day, which is plenty for which side is lit and whether it is up.
const SYNODIC = 29.530588853, NEW_MOON_JD = 2451550.26;
export function moonAge(date) {
  const jd = date.getTime() / 86400000 + 2440587.5;
  return ((jd - NEW_MOON_JD) % SYNODIC + SYNODIC) % SYNODIC;
}
// Is the Moon up during this game's evening (about 5 to 9 pm)? A waxing Moon from a thin crescent sits
// in the evening sky; a full one rises at sunset; one more than a couple of days past full rises later.
export function moonTonight(date) {
  const age = moonAge(date), lit = (1 - Math.cos(age / SYNODIC * Math.PI * 2)) / 2;
  const up = age >= 2 && age <= 17;
  const stage = age < 14 ? 'waxing' : age < 16 ? 'full' : 'waning';
  return { age, lit, up, stage, waxing: age < SYNODIC / 2 };
}
// What the telescope shows: the Moon when it's up, otherwise a target well placed on that month's evenings
export function telescopeTarget(date) {
  const moon = moonTonight(date), m = date.getMonth();
  if (moon.up) return { kind: 'moon', moon };
  const star = m >= 9 || m <= 2 ? 'pleiades' : m <= 4 ? 'mizar' : 'albireo';
  return { kind: 'stars', star, moon };
}
// the season, for Mrs. Birdsong's hat (Volume I, A); northern hemisphere until the player's is known
export function season(date, south = false) {
  const m = (date.getMonth() + (south ? 6 : 0)) % 12;
  return m <= 1 || m === 11 ? 'winter' : m <= 4 ? 'spring' : m <= 7 ? 'summer' : 'autumn';
}
