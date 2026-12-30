// Getting dressed (D-163, build plan 2.17): who you are, chosen after the births and before the egg. Only the rules live here: where
// a garden goes next, the first look, each change and one Undo. The garden keeps { status, look, tab, page } as `dressing`:
//   draft     still choosing: the look, and the tab and page you were on
//   ready     chosen: the look alone
//   skipped   a garden from before this was offered it, and said no
// It stays on the device: save.js never puts it in the account copy.
import { SKINS, HAIR, HAIR_COLOURS, OUTFITS, OUTFIT_KEYS } from './you.js';

export const FACE = {
  brow: { arched: 'Arched', straight: 'Straight', thick: 'Thick', rounded: 'Soft rounded', angled: 'Sharply angled', tapered: 'Fine tapered' },
  freckles: { none: 'None', dusting: 'Subtle cheek dusting', scatter: 'Scattered freckles', bridge: 'Nose bridge', dense: 'Dense scatter' },
  beautyMark: { none: 'None', underEye: 'Under the eye', cheek: 'Outer cheek', mouth: 'Near mouth' },
};
export const BROWS = Object.keys(FACE.brow), NAME_LENGTH = 40;   // the birth page's own limit
const keys = list => list.map(x => x.key);
/** Everything there is, whichever build this is. A saved look is checked against this, so the single page never loses an outfit it can't draw. */
export const EVERYTHING = { skin: keys(SKINS), hair: keys(HAIR), haircolour: keys(HAIR_COLOURS), outfit: OUTFIT_KEYS, brow: BROWS, freckles: Object.keys(FACE.freckles), beautyMark: Object.keys(FACE.beautyMark) };
/** What this build can draw. */
export const AVAILABLE = { ...EVERYTHING, outfit: keys(OUTFITS) };
const KINDS = Object.keys(EVERYTHING);
// The most pages a tab could ever have, with one choice to a page. The tray clamps again to its own layout
const PAGES = { you: SKINS.length + BROWS.length + EVERYTHING.freckles.length + EVERYTHING.beautyMark.length, hair: HAIR.length + HAIR_COLOURS.length, clothes: OUTFIT_KEYS.length };

const isObj = x => !!x && typeof x === 'object' && !Array.isArray(x);
const tidyName = s => (typeof s === 'string' ? s.trim().slice(0, NAME_LENGTH).trim() : '');
const pageOn = (tab, page, pages = PAGES) => Math.max(0, Math.min(pages[tab] - 1, page));
function tidyLook(look) {
  if (!isObj(look)) return null;
  const out = {}, name = tidyName(look.name);
  for (const k of KINDS) {
    let value = look[k];
    // B saved two switches. Only literal booleans are legacy selections.
    if (typeof value === 'boolean' && (k === 'freckles' || k === 'beautyMark'))
      value = value ? (k === 'freckles' ? 'scatter' : 'underEye') : 'none';
    if (!EVERYTHING[k].includes(value)) return null;
    out[k] = value;
  }
  if (name) out.name = name;
  return out;
}
/** A saved `dressing`, with only what belongs in it, or null if it can't be trusted. */
export function readDressing(d) {
  if (!isObj(d)) return null;
  if (d.status === 'skipped') return { status: 'skipped' };
  const look = tidyLook(d.look);
  if (!look) return null;
  if (d.status === 'ready') return { status: 'ready', look };
  if (d.status !== 'draft' || !Object.hasOwn(PAGES, d.tab) || !Number.isInteger(d.page)) return null;
  return { status: 'draft', look, tab: d.tab, page: pageOn(d.tab, d.page) };
}
/** The look this garden's player has, or null. Always from the garden it's given, so two people's never mix. */
export const readLook = garden => readDressing(garden?.dressing)?.look ?? null;
/** The same look as this build can draw it. For drawing only: the saved one is left as it is. */
export const drawable = (look, catalogue = AVAILABLE) => { const out = { ...look }; for (const k of KINDS) if (!catalogue[k].includes(out[k])) out[k] = catalogue[k][0]; return out; };

const pick = (list, rng) => list[Math.max(0, Math.min(list.length - 1, Math.floor(rng() * list.length) || 0))];
/** A whole look, each part drawn on its own from everything offered. */
export const roll = (catalogue, rng) => Object.fromEntries(KINDS.map(k => [k, pick(catalogue[k], rng)]));
/** Surprise me: a different whole look. Your name stays, and so does anything you have on that this build can't draw. */
export function surprise(look, catalogue, rng) {
  const free = KINDS.filter(k => catalogue[k].includes(look[k]) && catalogue[k].length > 1);
  if (!free.length) return look;
  for (let i = 0; i < 8; i++) {
    const drawn = roll(catalogue, rng);
    if (free.some(k => drawn[k] !== look[k])) return { ...look, ...Object.fromEntries(free.map(k => [k, drawn[k]])) };
  }
  const k = free[0], list = catalogue[k];
  return { ...look, [k]: list[(list.indexOf(look[k]) + 1) % list.length] };
}

/** A new garden's first draft, named from its own birth page. The birth record is only read. */
export const firstDraft = (garden, catalogue, rng) => readDressing({ status: 'draft', look: { ...roll(catalogue, rng), name: garden.birth?.a?.name }, tab: 'you', page: 0 });

/** The state behind the tray: { look, tab, page, previous }. Gives back the same object when nothing changed.
 *  apply { look }: one finished edit, of one part or several. undo. go { tab, page, pages }: pages, when given, is each tab's count now. */
export function reduce(state, action) {
  if (action.type === 'apply') {
    const look = tidyLook({ ...state.look, ...action.look });
    if (!look || ('name' in action.look && !tidyName(action.look.name))) return state;      // a blank name keeps the old one
    return [...KINDS, 'name'].every(k => look[k] === state.look[k]) ? state : { ...state, look, previous: state.look };
  }
  if (action.type === 'undo') return state.previous ? { ...state, look: state.previous, previous: null } : state;
  if (action.type === 'go') {
    const tab = Object.hasOwn(PAGES, action.tab) ? action.tab : state.tab, page = pageOn(tab, Number.isInteger(action.page) ? action.page : 0, action.pages);
    return tab === state.tab && page === state.page ? state : { ...state, tab, page };
  }
  return state;
}

/** Hosted opening is enabled; an unrelated pretend garden or the single page must still go straight in. */
export const canOpenDressing = (host, pretend, scenario) => host === 'web' && (!pretend || !!scenario);

/** Where a garden goes next. entry: { kind, pretend, scenario }
 *  kind      'new' before the births, 'born' once they're in, 'return' for Continue, 'later' when the births were put off
 *  pretend   the Test room or a snapshot, which goes straight in unless a dressing scenario was asked for
 *  → { to: 'births' | 'dress' | 'offer' | 'begin', look, tab, page } */
export function route(garden, entry) {
  if (entry.pretend && !entry.scenario) return { to: 'begin', look: null };
  if (entry.kind === 'new') return { to: 'births' };
  const d = readDressing(garden?.dressing), look = d?.look ?? null;
  if (entry.kind === 'later') return { to: 'begin', look };
  if (!garden?.birth) return { to: 'births' };
  if (!d) return { to: 'offer', look };
  return d.status === 'draft' ? { to: 'dress', look, tab: d.tab, page: d.page } : { to: 'begin', look };
}
