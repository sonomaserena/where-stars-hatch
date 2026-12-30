// Getting dressed, run from here (D-163, build plan 2.17): it opens the nook or the garden, keeps each finished change on the device,
// and starts the evening once, after "I'm ready" is saved. What's drawn comes from `view`, which the nook and its tray will supply:
//   show(state, look)   draw this. offer()   ask a garden from before this. hide()   take either away
//   problem(kind)       'save': it wasn't kept, try again. 'volatile': this viewer keeps nothing, so offer a copy, or just this visit
// Without a view there's nowhere to dress, so nobody is asked, nothing is written, and the evening begins as it always has.
import { AVAILABLE, drawable, firstDraft, reduce, route, surprise } from '../core/dressing.js';

/** garden()       the garden being played
 *  save(garden)   keep this one on the device, and nothing else: { ok }
 *  lasting()      whether what's saved outlives the page
 *  begin(garden)  start the evening */
export function createDressing({ garden, save, lasting, begin, view = null, catalogue = AVAILABLE, rng = Math.random, pretend = false, scenario = false, win = globalThis, doc = globalThis.document, wait = 400 }) {
  let phase = 'idle', state = null, unsaved = false, timer = 0, offered = false, held = false;      // held: the evening waits on the offer's answer
  const where = kind => route(garden(), { kind, pretend, scenario });
  // The garden in play takes the change only once it's safely written
  function keep(dressing) {
    const g = garden(), r = save({ ...g, dressing });
    if (r.ok) g.dressing = dressing;
    return r.ok;
  }
  const draw = () => view.show(state, drawable(state.look, catalogue));
  const hidden = () => { if (doc?.hidden) flush(); };
  function listen(on) {
    const f = on ? 'addEventListener' : 'removeEventListener';
    win[f]?.('pagehide', flush); doc?.[f]?.('visibilitychange', hidden);
  }
  function flush() {
    clearTimeout(timer); timer = 0;
    if (phase !== 'dressing' || !unsaved) return true;
    unsaved = !keep({ status: 'draft', look: state.look, tab: state.tab, page: state.page });
    if (unsaved) view.problem('save');
    return !unsaved;
  }
  function open(at, saved = true) {
    phase = 'dressing'; state = { look: at.look, tab: at.tab, page: at.page, previous: null }; unsaved = !saved;
    listen(true); draw();
    if (!lasting()) view.problem('volatile'); else if (!saved) view.problem('save');
  }
  function start() { phase = 'begun'; return begin(garden()); }
  function change(action, soon) {
    if (phase !== 'dressing') return false;
    const next = reduce(state, action);
    if (next === state) return false;
    state = next; unsaved = true; draw();
    if (soon) { clearTimeout(timer); timer = setTimeout(flush, wait); } else flush();
    return true;
  }
  return {
    get phase() { return phase; },
    get state() { return state; },
    get unsaved() { return unsaved; },
    /** Put the first look on a new garden, before its first save, so the births and the look are written together. */
    prepare(g) { if (view && (!pretend || scenario)) g.dressing = firstDraft(g, catalogue, rng); },
    /** On the title: ask a garden from before this, once, beside Continue. */
    invite() { if (view && phase === 'idle' && garden() && where('return').to === 'offer') { offered = true; view.offer(); } },
    /** Go in. kind as in route(). saved: whether the write just before this one held. */
    enter(kind, { saved = true } = {}) {
      if (phase !== 'idle') return;
      const at = view ? where(kind) : { to: 'begin' };
      if (at.to === 'dress') { if (offered) view.hide(); offered = false; return open(at, saved); }
      if (at.to === 'offer' && kind === 'born') { held = offered = true; return view.offer(); }
      if (offered) { view.hide(); if (at.to === 'offer') keep({ status: 'skipped' }); offered = false; }      // Continue, with the offer in plain sight, is an answer. It never holds the evening up
      return start();
    },
    /** The offer's two answers. */
    accept() {
      if (!offered || phase !== 'idle') return false;
      if (where('return').to !== 'offer') { this.enter('return'); return true; }      // the account's copy arrived since, already answered
      if (!keep(firstDraft(garden(), catalogue, rng))) { view.problem('save'); return false; }
      offered = held = false; view.hide(); open(where('return'));
      return true;
    },
    decline() {
      if (!offered || phase !== 'idle') return;
      keep({ status: 'skipped' }); offered = false; view.hide();
      if (held) { held = false; return start(); }
    },
    /** A change that has finished arriving on the doll. Nothing half-loaded or failed comes here. */
    apply: look => change({ type: 'apply', look }),
    surprise: () => phase === 'dressing' && change({ type: 'apply', look: surprise(state.look, catalogue, rng) }),
    undo: () => change({ type: 'undo' }),
    go: (tab, page, pages) => change({ type: 'go', tab, page, pages }, true),
    /** The garden with whatever is on now, kept or not, for a copy to put somewhere safe. */
    get copy() { return state ? { ...garden(), dressing: { status: 'draft', look: state.look, tab: state.tab, page: state.page } } : garden(); },
    /** Write whatever is waiting. Also the Retry for a change that wasn't kept. */
    flush,
    /** I'm ready: saved first, then the evening, once. False means it's still open, and why has been shown.
     *  justThisVisit: they've been told that this viewer keeps nothing, and want to play anyway. */
    ready({ justThisVisit = false } = {}) {
      if (phase !== 'dressing') return false;
      if (!lasting() && !justThisVisit) { view.problem('volatile'); return false; }
      clearTimeout(timer); timer = 0;
      if (!keep({ status: 'ready', look: state.look })) { unsaved = true; view.problem('save'); return false; }
      listen(false); view.hide();
      return start();
    },
  };
}
