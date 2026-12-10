// Birth records: checking what a player typed and turning a local birth time into an exact instant.
//
// A birth is { name, date: 'YYYY-MM-DD', time: 'HH:MM' | null, place: { name, region, country, lat, lon, tz } }.
// The local clock time is read in the birthplace's IANA time zone, using the zone history that ships with
// the browser (and with Node), so daylight saving and changed offsets in the past are handled for us.
// Clocks that went back make some times happen twice, and clocks that jumped forward make some never
// happen; candidates() returns every instant a clock time could mean, and the player chooses.
// Nothing here leaves the device.

const pad = n => String(n).padStart(2, '0');
const utcParts = (y, m, d, h = 0, min = 0, s = 0) => { const t = new Date(0); t.setUTCFullYear(y, m - 1, d); t.setUTCHours(h, min, s, 0); return t.getTime(); };
const fmtCache = new Map();
function wallOffset(utcMs, timeZone) {
  let f = fmtCache.get(timeZone);
  if (!f) {
    f = new Intl.DateTimeFormat('en-US', { timeZone, calendar: 'gregory', numberingSystem: 'latn', hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', era: 'short' });
    fmtCache.set(timeZone, f);
  }
  const p = Object.fromEntries(f.formatToParts(new Date(utcMs)).map(x => [x.type, x.value]));
  const year = p.era === 'BC' || p.era === 'B' ? 1 - +p.year : +p.year;
  return utcParts(year, +p.month, +p.day, +p.hour % 24, +p.minute, +p.second) - utcMs;
}
export function zoneKnown(timeZone) { try { wallOffset(0, timeZone); return true; } catch { return false; } }

export const EARLIEST_YEAR = 1900;
// Problems with a typed date, in plain words, or '' when it is fine.
export function dateProblem(date, today = new Date()) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date || '')) return 'Choose a birth date.';
  const [y, m, d] = date.split('-').map(Number), t = new Date(utcParts(y, m, d));
  if (t.getUTCFullYear() !== y || t.getUTCMonth() !== m - 1 || t.getUTCDate() !== d) return 'That date doesn’t exist.';
  if (y < EARLIEST_YEAR) return 'The game’s sky goes back to ' + EARLIEST_YEAR + '.';
  if (t.getTime() > today.getTime()) return 'That date hasn’t happened yet.';
  return '';
}
export function timeProblem(time) { return /^([01]\d|2[0-3]):[0-5]\d$/.test(time || '') ? '' : 'Choose a birth time, or tick “I don’t know the time”.'; }

// Every UTC instant the local clock time could mean in that zone: none in a spring-forward gap,
// two when the clocks went back, one otherwise. Each is { utc: ISO string, offset: seconds east of UTC }.
export function candidates(date, time, timeZone) {
  if (dateProblem(date, new Date(8.64e15)) || timeProblem(time)) return [];
  const [y, m, d] = date.split('-').map(Number), [h, min] = time.split(':').map(Number);
  const wall = utcParts(y, m, d, h, min), offsets = new Set();
  // sample the zone's offset around the moment, so half-hour shifts and date-line jumps are seen too
  for (let hours = -36; hours <= 36; hours += 3) offsets.add(wallOffset(wall + hours * 3600000, timeZone));
  return [...offsets].map(o => wall - o).filter(ms => ms + wallOffset(ms, timeZone) === wall)
    .sort((a, b) => a - b).map(ms => ({ utc: new Date(ms).toISOString(), offset: (wall - ms) / 1000 }));
}
// The clock time a gap swallowed, moved forward by the gap's length (what a clock that kept running shows).
export function afterGap(date, time, timeZone) {
  const [y, m, d] = date.split('-').map(Number), [h, min] = time.split(':').map(Number);
  const wall = utcParts(y, m, d, h, min), before = wallOffset(wall - 12 * 3600000, timeZone), ms = wall - before;
  const shown = new Date(ms + wallOffset(ms, timeZone));
  return pad(shown.getUTCHours()) + ':' + pad(shown.getUTCMinutes());
}
export function offsetLabel(seconds) {
  const sign = seconds < 0 ? '−' : '+', n = Math.abs(seconds);
  return 'UTC' + sign + pad(Math.floor(n / 3600)) + ':' + pad(Math.floor(n / 60) % 60) + (n % 60 ? ':' + pad(n % 60) : '');
}

// The instant used for the chart: the chosen candidate, or, with no known time, local noon (the usual
// convention, which keeps the day's planets within about half a day of right).
export function resolve(birth, choice = 0) {
  const known = !!birth.time;
  const list = candidates(birth.date, known ? birth.time : '12:00', birth.place.tz);
  if (!list.length) return null;
  const c = list[Math.min(choice, list.length - 1)];
  return { utc: c.utc, offset: c.offset, timeKnown: known, ambiguous: list.length > 1 };
}

// A whole birth record is usable: returns a list of problems in plain words.
export function birthProblems(b, today = new Date()) {
  const p = [];
  if (!b || !String(b.name || '').trim()) p.push('Add a name (a nickname is fine).');
  const dp = dateProblem(b?.date, today); if (dp) p.push(dp);
  if (b?.time !== null && timeProblem(b?.time)) p.push(timeProblem(b?.time));
  const pl = b?.place;
  if (!pl || !Number.isFinite(pl.lat) || !Number.isFinite(pl.lon) || !pl.tz) p.push('Choose a birthplace from the list.');
  else if (!zoneKnown(pl.tz)) p.push('This device doesn’t know the time zone ' + pl.tz + '.');
  return p;
}
