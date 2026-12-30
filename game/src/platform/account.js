// The garden's account copy: one private document per player in the private host's store, which survives
// new builds of the page (the page's own storage does not). Only this player can read it, not even the
// page's owner. Resolves { backend, why, who }: backend is { get, set } over that document, or null with the
// reason it isn't available (outside the host, signed out, or the host didn't answer). who is the player's id
// there, only for telling one account from another.
export async function accountBackend(wait = 6000) {
  // the hosted build (D-034) keeps the garden on this device only: no account copy, and no waiting for one
  if (HOST !== 'claude') return { backend: null, why: 'kept on this device only' };
  const until = Date.now() + wait;
  const left = () => Math.max(0, until - Date.now());
  const race = p => Promise.race([p, new Promise(r => setTimeout(() => r(undefined), left()))]);
  // the host may add its bridge a moment after the page starts
  while (!globalThis.claude?.use && Date.now() < until) await new Promise(r => setTimeout(r, 100));
  const use = globalThis.claude?.use;
  if (!use) return { backend: null, why: 'not opened inside the private page' };
  try {
    const got = await race(Promise.all([use('db'), use('user')]));
    if (got === undefined) return { backend: null, why: 'the host did not answer in time' };
    const [db, user] = got;
    if (!db || !user) return { backend: null, why: 'the host did not offer saved data here' };
    const id = await race(user.id());
    if (!id) return { backend: null, why: id === undefined ? 'the host did not answer in time' : 'no signed-in player' };
    const ref = db.doc('data/users/' + id + '/garden');
    return {
      why: '', who: id,
      backend: {
        get: async () => { const s = await ref.get(); const d = s.exists ? s.data() : null; return typeof d?.envelope === 'string' ? d.envelope : null; },
        set: text => ref.set({ envelope: text }),
      },
    };
  } catch (e) { return { backend: null, why: e?.code || e?.message || String(e) }; }
}
