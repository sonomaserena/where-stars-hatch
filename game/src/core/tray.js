// The storybook tray's plan (2.17 C, UI-003): what's on each page, how many fit, and where a page goes when the screen changes shape.
// Drawing it is app/tray.js. Names come from the registries, so nothing here has to be kept in step by hand.
import { AVAILABLE, FACE } from './dressing.js';
import { SKINS, HAIR, HAIR_COLOURS, OUTFITS } from './you.js';

const named = list => Object.fromEntries(list.map(x => [x.key, x.label]));
export const LABELS = { skin: named(SKINS), hair: named(HAIR), haircolour: named(HAIR_COLOURS), outfit: named(OUTFITS), ...FACE };
export const TITLES = { skin: 'Skin', brow: 'Brows', freckles: 'Freckles', beautyMark: 'Beauty mark', hair: 'Hair', haircolour: 'Yarn', outfit: 'Clothes' };
/** The three stops, in no particular order, and what's in each. */
export const TABS = { you: { label: 'You', parts: ['skin', 'brow', 'freckles', 'beautyMark'] }, hair: { label: 'Hair', parts: ['hair', 'haircolour'] }, clothes: { label: 'Clothes', parts: ['outfit'] } };

const ROW = 48, GAP = 8, PAD = 32, CELL = 79, TALL = 92, FIXED = 4 * ROW + 4 * GAP + PAD, between = (x, a, b) => Math.max(a, Math.min(b, x));
/** How the tray sits. words: how big the words are, 1 as usual. size is what can be seen, without the keyboard.
 *  tall   under you, a page of choices at a time    small  one choice between the two arrows
 *  snug   the same with an arrow either side of the choices, for a phone with its browser's bars showing
 *  side   beside you, on a wide screen              list   everything in one part, one under another, for very big words */
export function layout({ w, h, words = 1 }) {
  const side = w > h && w >= 560, tray = side ? Math.min(460, Math.max(320, Math.round(w * 0.42))) : Math.min(w, 620);
  if (tray / words < 280 || (side ? h / words < 330 : h / words < 440)) return { mode: 'list', side, tray, cols: 1, per: Infinity };
  if (!side && h / words < 620) return { mode: 'small', side, tray, cols: 1, per: 1 };
  if (!side && h / words < 760) { const cols = between(Math.floor((tray - PAD - 2 * (ROW + GAP) + GAP) / (CELL * words + 3)), 3, 6); return { mode: 'snug', side, tray, cols, per: cols }; }
  const cols = between(Math.floor((tray - PAD + GAP) / (CELL * words + GAP)), 3, 8), rows = between(Math.floor(((side ? h : h / 2) - FIXED * words + GAP) / (TALL * words)), 1, 3);
  return { mode: side ? 'side' : 'tall', side, tray, cols, per: cols * rows };
}
/** Every page of every tab: { part, keys, at, of }, at and of being which page of its own part it is. */
export function pagesOf(per, catalogue = AVAILABLE) {
  return Object.fromEntries(Object.entries(TABS).map(([tab, { parts }]) => [tab, parts.flatMap(part => {
    const all = catalogue[part], n = Math.min(per, all.length), of = Math.ceil(all.length / n);
    return Array.from({ length: of }, (_, i) => ({ part, keys: all.slice(i * n, i * n + n), at: i + 1, of }));
  })]));
}
/** The page that holds a choice, or the part's first. */
export const pageWith = (pages, part, key) => { const i = pages.findIndex(p => p.part === part && p.keys.includes(key)); return Math.max(0, i < 0 ? pages.findIndex(p => p.part === part) : i); };
/** Where you were, once the pages have changed size: the page with what you have on if it was in sight, or else the first thing that was. */
export function moved(from, pages, look) { return from ? pageWith(pages, from.part, from.keys.includes(look?.[from.part]) ? look[from.part] : from.keys[0]) : 0; }
/** What to call the page an arrow goes to. */
export const pageName = p => TITLES[p.part] + (p.keys.length === 1 && p.of > 1 ? ', ' + LABELS[p.part][p.keys[0]] : p.of > 1 ? `, page ${p.at} of ${p.of}` : '');
/** What just changed, said once. */
export function changed(was, now) {
  const parts = Object.keys(TITLES).filter(k => was[k] !== now[k]).map(k => `${TITLES[k]}: ${LABELS[k][now[k]] || 'kept as it was'}`);
  if (was.name !== now.name && now.name) parts.push('Your name: ' + now.name);
  return parts.length ? parts.join('. ') + '.' : '';
}
