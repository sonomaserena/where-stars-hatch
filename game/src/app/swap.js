// One change of look at a time, however fast somebody taps (2.17). What's wanted and what's on are kept apart: a new wish overtakes one that's still
// on its way, everything a wish needs is made ready out of sight, and then it all goes on in the same moment or none of it does. Engine-free.
/** prepare(look, on, current)   makes ready what differs from what's on: { wear(), drop() }. wear() is false if a piece was overtaken. current(): still the one wanted
 *  worn(look)                   it's on */
export function createSwap({ on, prepare, worn = () => {} }) {
  let turn = 0, wish = on;
  const same = (a, b) => Object.keys({ ...a, ...b }).every(k => a[k] === b[k]);
  return {
    get on() { return on; }, get wish() { return wish; }, get waiting() { return !same(on, wish); },
    /** 'on', or 'overtaken' by a later wish. Throws when it couldn't be had, with everything as it was */
    async want(look) {
      const mine = ++turn, current = () => mine === turn; wish = look; if (same(look, on)) return 'on';
      let ready; try { ready = await prepare(look, on, current); } catch (error) { if (!current()) return 'overtaken'; wish = on; throw error; }
      if (!current()) { ready.drop(); return 'overtaken'; }
      if (!ready.wear()) { wish = on; throw new Error('That change didn’t go on.'); }
      on = look; worn(look); return 'on';
    },
    /** Forget whatever is on its way. True if something was */
    settle() { const was = !same(on, wish); turn++; wish = on; return was; },
  };
}
/** Several things made ready together. If one can't be, none are kept */
export async function together(list) {
  const all = await Promise.allSettled(list), ready = all.filter(r => r.status === 'fulfilled').map(r => r.value), failed = all.find(r => r.status === 'rejected');
  if (failed || ready.some(x => !x)) { for (const x of ready) x?.drop(); if (failed) throw failed.reason; return null; }
  return ready;
}
