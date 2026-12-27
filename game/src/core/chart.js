// The chart engine: two natal charts and the synastry between them (D-016, D-020).
//
// Positions come from astronomy-engine 2.1.19 (MIT): apparent geocentric positions on the true ecliptic
// of date, which is the tropical zodiac astrologers use. The rising sign (Ascendant) and Midheaven come
// from apparent sidereal time and the true obliquity at the birthplace. Houses are whole-sign: the
// rising sign is the first house. Everything runs on the device and is checked against an independent
// ephemeris in test/chart.test.js.
//
// Without a birth time the chart is cast for local noon. Then there is no Ascendant, Midheaven or houses,
// any planet that changes sign during that day is marked uncertain, and aspects to the Moon (which moves
// about 13° a day) are marked as depending on the time. A saved chart is never silently recalculated:
// it carries CHART_VERSION, and anything computed from it says which version made it.
import * as Astronomy from 'astronomy-engine';
import { resolve, candidates } from './birth.js';

export const CHART_VERSION = 'chart-1 · astronomy-engine 2.1.19 · tropical · whole-sign houses';
export const PLANETS = ['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto'];
export const POINTS = [...PLANETS, 'asc', 'mc'];
const BODY = { sun: 'Sun', moon: 'Moon', mercury: 'Mercury', venus: 'Venus', mars: 'Mars', jupiter: 'Jupiter', saturn: 'Saturn', uranus: 'Uranus', neptune: 'Neptune', pluto: 'Pluto' };
export const NAME = { ...BODY, asc: 'Ascendant', mc: 'Midheaven' };
// U+FE0E asks for the text form, so phones don't draw them as coloured emoji
export const GLYPH = { sun: '☉︎', moon: '☽︎', mercury: '☿︎', venus: '♀︎', mars: '♂︎', jupiter: '♃︎', saturn: '♄︎', uranus: '♅︎', neptune: '♆︎', pluto: '♇︎', asc: 'AC', mc: 'MC' };
export const SIGNS = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];
export const SIGN_GLYPH = ['♈︎', '♉︎', '♊︎', '♋︎', '♌︎', '♍︎', '♎︎', '♏︎', '♐︎', '♑︎', '♒︎', '♓︎'];
export const ELEMENTS = ['fire', 'earth', 'air', 'water'];
export const ASPECTS = [
  { type: 'conjunction', angle: 0, orb: 7, glyph: '☌︎' },
  { type: 'sextile', angle: 60, orb: 4, glyph: '⚹︎' },
  { type: 'square', angle: 90, orb: 6, glyph: '□︎' },
  { type: 'trine', angle: 120, orb: 6, glyph: '△︎' },
  { type: 'opposition', angle: 180, orb: 7, glyph: '☍︎' },
];
const OUTER = new Set(['uranus', 'neptune', 'pluto']);
const ANGLES = new Set(['asc', 'mc']);
const WEIGHT = { sun: 3, moon: 3, asc: 2.4, venus: 2.5, mars: 2.2, mercury: 1.8, mc: 1.5, saturn: 1.6, jupiter: 1.4, uranus: 1, neptune: 1, pluto: 1 };

const norm = d => ((d % 360) + 360) % 360;
const RAD = Math.PI / 180;
export const signOf = lon => Math.floor(norm(lon) / 30);
export const elementOf = sign => ELEMENTS[sign % 4];
const round4 = x => Math.round(x * 1e4) / 1e4;

// apparent ecliptic longitude of each planet at an instant
export const moonAt = at => norm(Astronomy.Ecliptic(Astronomy.GeoVector(BODY.moon, new Date(at), true)).elon);
function longitudes(date) {
  const out = {};
  for (const p of PLANETS) out[p] = norm(Astronomy.Ecliptic(Astronomy.GeoVector(BODY[p], date, true)).elon);
  return out;
}
// Ascendant and Midheaven at an instant and place
export function angles(date, lat, lon) {
  const t = Astronomy.MakeTime(date);
  const ramc = norm(Astronomy.SiderealTime(t) * 15 + lon) * RAD, eps = Astronomy.e_tilt(t).tobl * RAD, phi = lat * RAD;
  const asc = norm(Math.atan2(Math.cos(ramc), -(Math.sin(ramc) * Math.cos(eps) + Math.tan(phi) * Math.sin(eps))) / RAD);
  const mc = norm(Math.atan2(Math.sin(ramc), Math.cos(ramc) * Math.cos(eps)) / RAD);
  return { asc, mc };
}

// One natal chart from a birth record (see birth.js). choice picks between two instants when the clocks
// went back that night. Returns a plain object, safe to save as it is.
export function natal(birth, choice = 0) {
  const r = resolve(birth, choice);
  if (!r) throw new Error('that clock time did not happen in ' + birth.place.tz);
  const when = new Date(r.utc), lon = longitudes(when);
  // retrograde: moving backwards along the zodiac over the next six hours
  const later = longitudes(new Date(when.getTime() + 6 * 3600000)), retro = {};
  for (const p of PLANETS) if (p !== 'sun' && p !== 'moon' && norm(later[p] - lon[p] + 180) - 180 < 0) retro[p] = true;
  const c = { version: CHART_VERSION, utc: r.utc, offset: r.offset, timeKnown: r.timeKnown, lon: {}, retro, uncertain: {} };
  for (const p of PLANETS) c.lon[p] = round4(lon[p]);
  if (r.timeKnown) {
    const a = angles(when, birth.place.lat, birth.place.lon);
    c.lon.asc = round4(a.asc); c.lon.mc = round4(a.mc);
  } else {
    // which signs the unknown time leaves open: compare the start and end of that local day
    const first = candidates(birth.date, '00:00', birth.place.tz)[0] || candidates(birth.date, '01:00', birth.place.tz)[0];
    const last = candidates(birth.date, '23:59', birth.place.tz).at(-1);
    if (first && last) {
      const a = longitudes(new Date(first.utc)), b = longitudes(new Date(last.utc));
      for (const p of PLANETS) if (signOf(a[p]) !== signOf(b[p])) c.uncertain[p] = [signOf(a[p]), signOf(b[p])];
    }
  }
  return c;
}

// whole-sign house of a longitude in a chart with a known time (1..12), or null
export function houseOf(chart, lon) {
  if (chart.lon.asc == null) return null;
  return ((signOf(lon) - signOf(chart.lon.asc) + 12) % 12) + 1;
}
export function points(chart) { return POINTS.filter(p => chart.lon[p] != null); }
export function separation(a, b) { return Math.abs(norm(a - b + 180) - 180); }

// The aspects between person A's points and person B's, strongest first. Each is
// { a, b, type, angle, orb, exact orb in degrees, strength, timeDependent }.
// Pairs of slow outer planets are left out: everyone born within a few years shares them.
export function synastry(A, B) {
  const list = [];
  for (const pa of points(A)) for (const pb of points(B)) {
    if (OUTER.has(pa) && OUTER.has(pb)) continue;
    if (ANGLES.has(pa) && ANGLES.has(pb)) continue;
    const sep = separation(A.lon[pa], B.lon[pb]);
    const lum = pa === 'sun' || pa === 'moon' || pb === 'sun' || pb === 'moon' ? 1 : 0;
    for (const asp of ASPECTS) {
      const max = asp.orb + lum - (ANGLES.has(pa) || ANGLES.has(pb) ? 2 : 0), orb = Math.abs(sep - asp.angle);
      if (orb > max) continue;
      const timeDependent = (!A.timeKnown && pa === 'moon') || (!B.timeKnown && pb === 'moon');
      list.push({ a: pa, b: pb, type: asp.type, angle: asp.angle, orb: round4(orb), strength: WEIGHT[pa] * WEIGHT[pb] * (1 - orb / max + 0.15), timeDependent });
    }
  }
  return list.sort((x, y) => y.strength - x.strength);
}

// where each of B's planets falls among A's houses (needs A's birth time)
export function overlays(A, B) {
  if (A.lon.asc == null) return [];
  return PLANETS.map(p => ({ planet: p, house: houseOf(A, B.lon[p]) }));
}

// the elements of a chart, weighted (personal planets and the rising sign count most)
export function elements(chart) {
  const e = { fire: 0, earth: 0, air: 0, water: 0 };
  for (const p of points(chart)) if (p !== 'mc') e[elementOf(signOf(chart.lon[p]))] += WEIGHT[p] || 1;
  return e;
}

// '21°34′ Aries': the position within its sign, rounded to the minute
export function degText(lon, withSign = true) {
  let total = Math.round(norm(lon) * 60) % (360 * 60);
  const sign = Math.floor(total / 1800); total -= sign * 1800;
  return Math.floor(total / 60) + '°' + String(total % 60).padStart(2, '0') + '′' + (withSign ? ' ' + SIGNS[sign] : '');
}
export function orbText(orb) { const m = Math.round(orb * 60); return Math.floor(m / 60) + '°' + String(m % 60).padStart(2, '0') + '′'; }
