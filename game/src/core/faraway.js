// The planet from far away (D-122): who's about tonight, how the two stars are standing, and how the view turns. It's a picture laid over the
// garden and not a place in it: it's told the season, tonight's Moon and what the two charts say, and it never touches the planet you
// walk on. Everything is in the painting's own pixels, 768 across and 1536 down ("From far away", SKY-003). Engine-free.
import { synastry, elements } from './chart.js';

export const NEIGHBOURS = ['saturn', 'venus', 'neptune', 'jupiter', 'mars', 'uranus', 'pluto', 'mercury'];
export const PASSING = ['nothing', 'post', 'comet'], MOODS = { conjunction: 'leaning', opposition: 'across', square: 'back', trine: 'easy', sextile: 'turns' };
const ELEMENTS = ['fire', 'earth', 'air', 'water'];
/** The two stars stand the way the pair's closest contact would have them. The view never says so, and never says why. */
export function moodOf(charts) {
  if (!charts?.a || !charts.b) return 'easy';
  const list = synastry(charts.a, charts.b).filter(x => MOODS[x.type]), sure = list.filter(x => !x.timeDependent), near = (sure.length ? sure : list).reduce((m, x) => !m || x.orb < m.orb ? x : m, null);
  return near ? MOODS[near.type] : 'easy';
}
/** The two colours in the wool: each of the pair's strongest element, always named in the same order. */
export function skyOf(charts, known = null) {
  const top = c => { const e = elements(c); return ELEMENTS.reduce((a, b) => (e[b] > e[a] ? b : a)); }, two = known?.a && known?.b ? [known.a, known.b] : charts?.a && charts.b ? [top(charts.a), top(charts.b)] : ['fire', 'water'];
  return 'sky-' + two.sort((a, b) => ELEMENTS.indexOf(a) - ELEMENTS.indexOf(b)).join('-');
}
// one evening is one night, up to noon the next day
export const nightOf = date => Math.floor((date.getTime() - date.getTimezoneOffset() * 6e4 - 432e5) / 864e5);
const chance = (night, salt) => { let t = Math.imul(night + salt * 7919 ^ 0x9E3779B9, 0x85EBCA6B); t = Math.imul(t ^ t >>> 13, 0xC2B2AE35); return ((t ^ t >>> 16) >>> 0) / 4294967296; };
/** Who's out tonight. Everybody has a turn as the near one before anybody has two. One large thing passes at most, and some nights all of them are asleep.
 *  ask: the Test room's own choices, each empty for whatever the night brings. */
export function tonight({ date, charts = null, colours = null, ask = {} }) {
  const n = nightOf(date), at = k => NEIGHBOURS[((n + k) % 8 + 8) % 8], big = NEIGHBOURS.includes(ask.neighbour) ? ask.neighbour : at(0), rest = [at(3), at(5), at(6)].filter(x => x !== big);
  const asleep = ask.sleep ? ask.sleep === 'asleep' : chance(n, 1) < 1 / 6, p = chance(n, 2), passing = asleep ? 'nothing' : PASSING.includes(ask.passing) ? ask.passing : p < 0.16 ? 'comet' : p < 0.55 ? 'post' : 'nothing';
  return { night: n, big, small: rest.slice(0, 2), asleep, passing, opens: !asleep && (ask.sleep === 'eye' || chance(n, 3) < 0.6), mood: asleep ? 'asleep' : Object.values(MOODS).includes(ask.mood) ? ask.mood : moodOf(charts), sky: skyOf(charts, colours) };
}
/** The files a night needs. */
export const filesFor = (plan, season) => [...new Set([plan.sky, 'far-sewn', 'far-home-' + season, 'far-' + plan.big, ...plan.small.map(x => 'far-' + x), ...(plan.asleep ? ['far-moon-asleep', 'far-astronaut-asleep'] : ['far-moon', 'far-astronaut']), 'far-stars-' + plan.mood, ...(plan.passing === 'nothing' ? [] : ['far-' + plan.passing])])];

// how near somebody passing is to the middle of their way, from -1 to 1. They're in no hurry in the middle. null: nobody's there just now
export const PASS = { first: 7, long: 26, wait: 45 };
export function passing(t) { const x = t - PASS.first; if (x < 0) return null; const k = x % (PASS.long + PASS.wait) / PASS.long; if (k > 1) return null; const w = k * 2 - 1; return Math.sign(w) * Math.abs(w) ** 2.2; }
/** The near one stirs, finds your planet, looks pleased and nods off again. */
export const eyeOpen = t => { const k = (t - 11) % 38; return t > 11 && k < 7; };

// ---------- how you look at it ----------
export const VIEW = { tall: 1536 / 262, wide: 768 / 262, fov: 28, yaw: 0.60, pitch: 0.35, near: 2.4 };
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), HALF = Math.tan(VIEW.fov * Math.PI / 360);
export function createLook() {
  const now = { yaw: 0, pitch: 0, zoom: 1, x: 0, y: 0 }, to = { ...now }; let aspect = 0.5;
  // the whole painting always fits: a narrow phone sees a little more above and below, and a wide screen more to either side
  const tall = () => Math.max(VIEW.tall, VIEW.wide / aspect), hold = () => { const room = 1 - 1 / to.zoom; to.x = clamp(to.x, -VIEW.wide / 2 * room, VIEW.wide / 2 * room); to.y = clamp(to.y, -VIEW.tall / 2 * room, VIEW.tall / 2 * room); };
  return {
    get state() { return { ...now }; }, resize(a) { aspect = a > 0 ? a : aspect; },
    reset(from = 1) { Object.assign(to, { yaw: 0, pitch: 0, zoom: 1, x: 0, y: 0 }); Object.assign(now, to, { zoom: from }); },
    turn(dx, dy) { to.yaw = clamp(to.yaw - dx, -VIEW.yaw, VIEW.yaw); to.pitch = clamp(to.pitch + dy, -VIEW.pitch, VIEW.pitch); },
    // closer or further by k, keeping what's between the fingers where it is. x, y: where they are, from -1 to 1 across and up the screen
    zoom(k, x = 0, y = 0) { const was = to.zoom; to.zoom = clamp(was * k, 1, VIEW.near); const h = tall() / 2 * (1 / was - 1 / to.zoom); to.x += x * h * aspect; to.y += y * h; hold(); },
    slide(dx, dy) { const h = tall() / 2 / to.zoom; to.x -= dx * h * aspect; to.y -= dy * h; hold(); },
    step(dt, still = false) { const k = still ? 1 : 1 - Math.exp(-dt * 5); for (const n in now) now[n] += (to[n] - now[n]) * k; },
    /** Where to stand and what to look at, in painting units, with the middle of the painting at nothing. */
    camera() { const far = tall() / 2 / HALF / now.zoom, c = Math.cos(now.pitch); return { at: [now.x + Math.sin(now.yaw) * c * far, now.y + Math.sin(now.pitch) * far, Math.cos(now.yaw) * c * far], to: [now.x, now.y, 0], far, yaw: now.yaw, pitch: now.pitch }; },
  };
}
