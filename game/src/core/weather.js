// Rain and snow (D-128). About one day in four is wet. It's the same day for everybody, it rains over the whole planet, and in winter it
// snows instead. It's already falling when you arrive and it clears at dusk, when Mrs. Birdsong comes out again. A new garden's first visits are dry
import { EVENING } from './sky.js';

const DRY_AT_FIRST = 4;      // visits
export const wetDay = d => { let h = Math.imul(d.getFullYear() * 372 + d.getMonth() * 31 + d.getDate(), 2654435761) >>> 0; h ^= h >>> 15; h = Math.imul(h, 2246822519) >>> 0; h ^= h >>> 13; return (h >>> 0) / 4294967296 < 0.25; };
// held: 'wet' or 'dry' when the Test room asks for one. '' leaves it to the day, as the real garden does
export function createWeather({ date, visits, held = '' }) {
  const wet = held ? held === 'wet' : visits >= DRY_AT_FIRST && wetDay(date);
  let late = null, falling = wet, damp = wet ? 1 : 0, fall = damp;
  return {
    wet,
    /** `over`: true or false when something else decides, as the Test room's Nest does */
    update(dt, hour, over = null) {
      late ??= hour >= EVENING.frog;                                  // asked for after dark, it stays
      falling = over ?? (wet && (late || hour < EVENING.frog));
      damp = falling ? Math.min(1, damp + dt / 6) : Math.max(0, damp - dt / 8); fall = falling ? Math.min(1, fall + dt / 4) : Math.max(0, fall - dt / 5);
    },
    /** how grey and wet it is, how much is coming down (each 0 to 1), and whether it's still falling */
    get damp() { return damp; }, get fall() { return fall; }, get falling() { return falling; },
  };
}
