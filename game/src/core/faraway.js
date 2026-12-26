// The planet from far away (D-122): who's about tonight, how the two stars are standing, and where you look from. It's a picture laid over the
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
  return { night: n, big, small: rest.slice(0, 2), asleep, passing, opens: !asleep && (ask.sleep === 'eye' || chance(n, 3) < 0.6), mood: asleep ? 'asleep' : Object.values(MOODS).includes(ask.mood) ? ask.mood : moodOf(charts), sky: skyOf(charts, colours), ...(ask.wonder && { wonder: ask.wonder }) };
}
/** Everybody's asleep: the pictures taken by the later light. */
export const lateOf = plan => plan.asleep ? '-late' : '';
/** The files a night needs: the wool, where everybody hangs, and a picture of each (D-139). */
export function filesFor(plan, season) {
  const L = lateOf(plan), pics = ['sewn', 'home-' + season, 'smoke', plan.big, ...plan.small, 'moon', 'washing', 'astronaut', plan.asleep ? 'rope' : 'tether'].map(n => n + L);
  pics.push('moon' + L + '-dark', 'stars-' + plan.mood + '-0', 'stars-' + plan.mood + '-1'); if (plan.opens) pics.push(...[plan.big, ...plan.small].map(n => n + '-open')); if (plan.passing !== 'nothing') pics.push(plan.passing, plan.passing + '-tail');
  return [plan.sky, 'far-pieces', 'far-basket', 'far-spots', 'far-galaxy', ...(plan.asleep ? [] : ['far-tumble', 'far-yarn']), ...pics.map(n => 'pic-' + n)];
}

// how near somebody passing is to the middle of their way, from -1 to 1. They're in no hurry in the middle. null: nobody's there just now
export const PASS = { first: 7, long: 26, wait: 45 };
export function passing(t) { const x = t - PASS.first; if (x < 0) return null; const k = x % (PASS.long + PASS.wait) / PASS.long; if (k > 1) return null; const w = k * 2 - 1; return Math.sign(w) * Math.abs(w) ** 2.2; }
/** The near one stirs, finds your planet, looks pleased and nods off again. */
export const eyeOpen = t => { const k = (t - 11) % 38; return t > 11 && k < 7; };

// one small wonder at a time (D-142): how many seconds each one takes, and which it is at t seconds in. A star leaves a line of gold stitches,
// thread sews a few stars together, somebody goes by, the near one wakes. Now and then a whole shower of stars, and now and then they all wake
export const WONDERS = { star: 11, thread: 13, post: 15, comet: 15, wake: 8, shower: 14 }, WONDER = { first: 11, every: 24 };
export function wonderAt(t, plan) {
  const x = t - WONDER.first; if (x < 0) return null; const i = Math.floor(x / WONDER.every), s = x - i * WONDER.every, round = Math.floor(i / 4);
  const usual = plan.asleep ? ['star', 'thread'] : [chance(plan.night + round, 4) < 0.06 ? 'shower' : 'star', 'thread', plan.passing === 'nothing' ? 'star' : plan.passing, plan.opens ? 'wake' : 'thread'], kind = i === 0 && WONDERS[plan.wonder] ? plan.wonder : usual[i % usual.length];
  return s < WONDERS[kind] ? { kind, s, i, all: (plan.night + round) % 4 === 0 || plan.wonder === 'wake' } : null;
}

// ---------- how you look at it ----------
// It's a moving picture and not something to handle (Serena, December 25, 2026): everybody in it moves by themselves, and a finger never moves it
export const VIEW = { tall: 1536 / 262, wide: 768 / 262, fov: 28 };
const HALF = Math.tan(VIEW.fov * Math.PI / 360);
export function createLook() {
  let zoom = 1, aspect = 0.5;
  // the whole painting always fits: a narrow phone sees a little more above and below, and a wide screen more to either side
  const tall = () => Math.max(VIEW.tall, VIEW.wide / aspect);
  return {
    resize(a) { aspect = a > 0 ? a : aspect; },
    /** from: how near to start, so it settles back a little as the cloud parts. */
    reset(from = 1) { zoom = from; }, step(dt) { zoom += (1 - zoom) * (1 - Math.exp(-dt * 5)); },
    /** How far off to stand, in painting units, looking straight at the middle. */
    get far() { return tall() / 2 / HALF / zoom; },
  };
}
