// Garden saves: versioned, checked and written safely (D-014).
//
// A save is an envelope { format, version, seq, savedAt, checksum, data }. The store keeps two slots and
// a head pointer. Each save goes to the slot the head does NOT point at, is read back and checked, and
// only then does the head move. A failed or interrupted write therefore leaves the last good save in
// place. Loading tries the head's slot, then the other one. Export gives the same envelope as text; import
// checks it, migrates it and returns a preview, and nothing replaces the active garden until the player
// confirms. Birth records and charts are kept in these local saves (D-018, D-020).
//
// The account copy. The private host gives each published version of the page its own storage, so a
// garden kept only on the device would start over with every new build. The same envelope is therefore
// mirrored to the host's per-person store (a private document only this player can read), and on opening
// the page the newer of the two, by seq, is the one played. Anything named in LOCAL_ONLY never leaves the
// device unless the player chose to keep their births with their account (birthSync): it is stripped
// before mirroring and kept from the device copy when the account copy wins. How the player looks and what
// they're called (`dressing`, D-163) never goes there at all, whatever birthSync says.

import { readDressing } from './dressing.js';

export const FORMAT = 'where-stars-hatch/garden';
export const VERSION = 1;
const KEYS = { a: 'wsh.garden.a', b: 'wsh.garden.b', head: 'wsh.garden.head', account: 'wsh.garden.account' };

// Fields that stay on this device: the two birth records and the charts made from them (AGENTS.md:
// local-first, shared only with an informed opt-in). They go into the account copy only when the player
// has ticked "keep our births with my account" (birthSync), which they can untick at any time; the next
// save then rewrites the account copy without them.
export const LOCAL_ONLY = ['birth', 'charts'];

export function newGarden(now = Date.now()) {
  return {
    createdAt: new Date(now).toISOString(),
    visits: 0,
    lastVisitAt: null,
    journal: {},                                  // id -> { foundAt, visit }
    // D-102. angler.named, birdsong.named and birdsong.buttonNamed are written only on display.
    // Absence means unseen, so opening an older garden preserves its exact version 1 shape.
    angler: { met: false, heardFrog: false, lineCursor: 0, lastLine: -1, heard: {} }, // heard: topic -> visit it was told on
    hatchling: { diaryCursor: 0, returnCursor: 0, admireCursor: 0 },
    seeds: [],
    gardener: { met: false, named: false, lineCursor: 0, lastLine: -1, heard: {} },   // named: whether you've been told who they are. heard: topic -> visit
    juniper: { met: false, named: false, thought: null, pencil: false, lineCursor: 0, lastText: '', heard: {} },   // thought: the visit they lost the beginning of an idea on. pencil: whether you've seen them find it
    orchard: { shakes: 0, apples: 0, shared: 0, lines: {} },
    bond: { pages: {}, together: 0 },             // the Bond Book (D-032): quirk kind -> { foundAt, visit, together }; seconds together
    birdsong: { met: false, heard: {}, lineCursor: 0, lastLine: -1, mysteryUsed: [], dockDebate: false, button: false, fleck: false, strands: 0, nestAsked: 0 }, // nestAsked: the visit she last asked you in (nestVisit.js). heard: topic -> visit. strands: yarn from friends' gifts in the Nest's roof (nest.js)
    flags: { satTogether: false, eveningsEnded: 0 },
    hints: [],                                    // hint ids already shown
    history: [],                                  // the last few evenings, briefly, for the results card
    settings: { music: true, sounds: true, voices: true, cozyDecor: true, festiveDecor: true, reducedMotion: null, farMusic: null }, // null: follow the device, and for Planet's music, follow Music
    birthSync: false,                             // the player's choice: births go with the account copy too
    // birth: { a, b, enteredAt } and charts: { a, b, choice } arrive when the two births are entered
    // dressing: { status, look, tab, page } arrives with getting dressed (dressing.js)
  };
}

// FNV-1a, 32 bit: enough to notice a damaged or hand-edited save, not a security measure
export function checksum(text) {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(16).padStart(8, '0');
}

const isObj = x => x && typeof x === 'object' && !Array.isArray(x);
export function validate(d) {
  const p = [];
  if (!isObj(d)) return ['the garden is not an object'];
  if (typeof d.createdAt !== 'string' || isNaN(Date.parse(d.createdAt))) p.push('createdAt is not a date');
  if (!Number.isInteger(d.visits) || d.visits < 0) p.push('visits is not a count');
  if (!isObj(d.journal)) p.push('journal is missing');
  else for (const [k, e] of Object.entries(d.journal)) if (!isObj(e) || typeof e.foundAt !== 'string') p.push('journal entry ' + k + ' is damaged');
  if (!isObj(d.angler) || typeof d.angler.met !== 'boolean') p.push('angler state is missing');
  if (!isObj(d.hatchling)) p.push('hatchling state is missing');
  if (!isObj(d.flags)) p.push('flags are missing');
  if (!Array.isArray(d.hints)) p.push('hints are missing');
  if (!isObj(d.settings)) p.push('settings are missing');
  if (d.birth !== undefined && !(isObj(d.birth) && isObj(d.birth.a) && isObj(d.birth.b))) p.push('the birth records are damaged');
  if (d.charts !== undefined && !(isObj(d.charts) && isObj(d.charts.a) && isObj(d.charts.b))) p.push('the charts are damaged');
  if (d.hatched !== undefined && !(isObj(d.hatched) && typeof d.hatched.name === 'string')) p.push('the hatchling record is damaged');
  else if (d.hatched?.profile !== undefined && !(isObj(d.hatched.profile) && Number.isInteger(d.hatched.profile.v) && Array.isArray(d.hatched.profile.coat))) p.push('the hatchling’s profile is damaged');
  if (d.hatched?.stage !== undefined && !['hatchling', 'budling', 'bloom'].includes(d.hatched.stage)) p.push('the hatchling’s stage is damaged');
  if (d.hatched?.quirks !== undefined && !(Array.isArray(d.hatched.quirks) && d.hatched.quirks.every(q => isObj(q) && typeof q.kind === 'string'))) p.push('the hatchling’s quirks are damaged');
  if (d.bond !== undefined && !(isObj(d.bond) && isObj(d.bond.pages) && Object.values(d.bond.pages).every(e => isObj(e) && typeof e.foundAt === 'string'))) p.push('the Bond Book is damaged');
  if (!Array.isArray(d.seeds) || d.seeds.some((s, i) => !isObj(s) || !Number.isSafeInteger(s.at) || s.at < 0 || s.at > 8640000000000000 || ![s.plot, s.sign].every(n => Number.isInteger(n) && n >= 0 && n < 12) || d.seeds.slice(i - i % 12, i).some(other => other.plot === s.plot))) p.push("A planting is damaged");
  return p;
}

// Migrations from older envelope versions to this one, in order. Version 1 is the first.
const MIGRATIONS = {
  // 1: data => ({ ...data, newField: default }),   // example for version 1 -> 2
};
export function migrate(version, data) {
  let v = version, d = data;
  if (v > VERSION) throw new Error('this garden was saved by a newer version of the game (' + v + ')');
  while (v < VERSION) { const m = MIGRATIONS[v]; if (!m) throw new Error('no way to update a version ' + v + ' garden'); d = m(d); v++; }
  // fill anything a hand-made or partial save left out, without touching what is there
  const base = newGarden(Date.parse(d?.createdAt) || Date.now());
  for (const k of Object.keys(base)) if (d[k] === undefined) d[k] = base[k];
  for (const k of ['angler', 'gardener', 'juniper', 'hatchling', 'birdsong', 'orchard', 'bond', 'flags', 'settings']) d[k] = { ...base[k], ...d[k] };
  return d;
}

export function encode(data, seq = 1, now = Date.now()) {
  const body = JSON.stringify(data);
  return JSON.stringify({ format: FORMAT, version: VERSION, seq, savedAt: new Date(now).toISOString(), checksum: checksum(body), data: JSON.parse(body) }, null, 1);
}
export function decode(text) {
  let env;
  try { env = JSON.parse(text); } catch { return { ok: false, error: 'This is not a Where Stars Hatch garden file (it isn’t readable JSON).' }; }
  if (!isObj(env) || env.format !== FORMAT) return { ok: false, error: 'This is not a Where Stars Hatch garden file.' };
  if (!Number.isInteger(env.version)) return { ok: false, error: 'The garden file has no version.' };
  if (env.checksum !== checksum(JSON.stringify(env.data))) return { ok: false, error: 'The garden file is damaged: its check doesn’t match its contents.' };
  let data;
  try { data = migrate(env.version, env.data); } catch (e) { return { ok: false, error: 'The garden file can’t be used: ' + e.message + '.' }; }
  // a look that can't be read is let go, and never costs anyone the garden
  const dressing = readDressing(data.dressing);
  if (dressing) data.dressing = dressing; else delete data.dressing;
  const problems = validate(data);
  if (problems.length) return { ok: false, error: 'The garden file is damaged: ' + problems.join('; ') + '.' };
  return { ok: true, data, seq: env.seq || 0, savedAt: env.savedAt, version: env.version };
}

export function summary(data) {
  const found = Object.keys(data.journal || {}).length;
  return {
    visits: data.visits,
    discoveries: found,
    createdAt: data.createdAt,
    lastVisitAt: data.lastVisitAt,
    text: (data.visits === 1 ? 'One evening' : data.visits + ' evenings') + ' played · ' + (found === 1 ? 'one discovery' : found + ' discoveries') + ' in the journal',
  };
}

// A store over a key-value backend ({ get, set, remove }, which may throw: private browsing, a full disk,
// or a viewer that keeps no storage). Without a backend it keeps the garden in memory only, and says so.
export function createStore(backend) {
  const mem = new Map();
  const be = backend || { get: k => mem.get(k) ?? null, set: (k, v) => mem.set(k, v), remove: k => mem.delete(k) };
  const persistent = !!backend;
  let seq = 0;
  const readHead = () => { try { const h = JSON.parse(be.get(KEYS.head) || 'null'); return h && (h.slot === 'a' || h.slot === 'b') ? h : null; } catch { return null; } };
  const readSlot = slot => { try { const t = be.get(KEYS[slot]); return t ? decode(t) : { ok: false, error: 'empty' }; } catch (e) { return { ok: false, error: e.message }; } };

  return {
    persistent,
    // { data, status: 'new' | 'loaded' | 'recovered', note }
    load() {
      const head = readHead();
      const order = head ? [head.slot, head.slot === 'a' ? 'b' : 'a'] : ['a', 'b'];
      const results = order.map(s => ({ slot: s, r: readSlot(s) }));
      const good = results.filter(x => x.r.ok);
      if (!good.length) {
        const damaged = results.some(x => x.r.error !== 'empty');
        return { data: null, status: damaged ? 'damaged' : 'new', note: damaged ? 'The saved garden could not be read.' : '' };
      }
      const pick = head && results[0].r.ok ? good[0] : good.sort((a, b) => b.r.seq - a.r.seq)[0];
      seq = pick.r.seq;
      const recovered = !(head && pick.slot === head.slot);
      return { data: pick.r.data, status: recovered && head ? 'recovered' : 'loaded', note: recovered && head ? 'The last save was damaged, so the one before it was used.' : '',
        seq: pick.r.seq, savedAt: pick.r.savedAt, slot: pick.slot };
    },
    // returns { ok, error }
    save(data) {
      const problems = validate(data);
      if (problems.length) return { ok: false, error: 'not saved: ' + problems.join('; ') };
      const head = readHead(), slot = head?.slot === 'a' ? 'b' : 'a', next = seq + 1;
      try {
        const text = encode(data, next);
        be.set(KEYS[slot], text);
        const back = decode(be.get(KEYS[slot]));
        if (!back.ok || back.seq !== next) throw new Error('the save did not read back correctly');
        be.set(KEYS.head, JSON.stringify({ slot, seq: next }));
        seq = next;
        return { ok: true };
      } catch (e) { return { ok: false, error: e.message || String(e) }; }
    },
    get seq() { return seq; },
    exportText(data) { return encode(data, seq); },
    // take up a garden that came from the account copy: later saves continue its numbering
    adoptFrom(data, fromSeq) { seq = Math.max(seq, fromSeq || 0); return this.save(data); },
    // check an imported file and return a preview; adopt() replaces the garden only when called
    preview(text) { const r = decode(String(text).trim()); return r.ok ? { ok: true, data: r.data, summary: summary(r.data), savedAt: r.savedAt } : r; },
    adopt(data) { return this.save(data); },
    // whose account this device's garden was last kept with, as a short mark and never the account's own id
    keptWith(who) { try { return !!who && be.get(KEYS.account) === checksum(who); } catch { return false; } },
    nowWith(who) { try { if (who) be.set(KEYS.account, checksum(who)); } catch { /* unknown next time, so a look isn't carried over */ } },
    clear() { try { for (const k of Object.values(KEYS)) be.remove(k); seq = 0; return true; } catch { return false; } },
  };
}

// localStorage as a backend, or null where the viewer keeps no storage
export function localBackend(storage) {
  try {
    if (!storage) return null;
    const probe = 'wsh.probe';
    storage.setItem(probe, '1'); storage.removeItem(probe);
    return { get: k => storage.getItem(k), set: (k, v) => storage.setItem(k, v), remove: k => storage.removeItem(k) };
  } catch { return null; }
}

// ---------- the account copy ----------
const clone = x => JSON.parse(JSON.stringify(x));
export function forMirror(data) { const d = clone(data); delete d.dressing; if (!d.birthSync) for (const k of LOCAL_ONLY) delete d[k]; return d; }
// The account copy won (it is newer). Its births are used only if the player chose to keep them with the
// account; otherwise this device's own are kept (or none, on a new device). The look is only ever this
// device's own, and only for the same garden kept with the same account (sameAccount). In doubt, it's left out.
export function withLocalOnly(remote, local, { sameAccount = false } = {}) {
  const d = clone(remote);
  for (const k of LOCAL_ONLY) {
    if (d.birthSync && d[k] !== undefined) continue;
    delete d[k]; if (local && local[k] !== undefined) d[k] = clone(local[k]);
  }
  delete d.dressing;
  const mine = sameAccount && local?.createdAt === d.createdAt && readDressing(local.dressing);
  if (mine) d.dressing = clone(mine);
  return d;
}

// Which garden to play: the device's (a store.load() result) or the account copy (a decode() result).
// The higher seq wins; on a tie, the later save. Returns 'local', 'remote' or null for neither.
export function chooseGarden(local, remote) {
  const L = local && local.data ? local : null, A = remote && remote.ok ? remote : null;
  if (!A) return L ? 'local' : null;
  if (!L) return 'remote';
  if (A.seq !== L.seq) return A.seq > L.seq ? 'remote' : 'local';
  return (Date.parse(A.savedAt) || 0) > (Date.parse(L.savedAt) || 0) ? 'remote' : 'local';
}

// The account copy over an async backend ({ get(): Promise<text|null>, set(text): Promise }), which may
// reject or never answer. Writes go one at a time; a burst collapses into the latest, and an unchanged
// garden is not written again.
export function createMirror(backend, { timeout = 8000 } = {}) {
  const st = { written: 0, failed: 0, lastError: '', status: backend ? 'waiting' : 'unavailable' };
  let busy = null, pending = null, last = null;
  const within = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('no answer')), ms))]);
  async function drain() {
    while (pending !== null) {
      const text = pending; pending = null;
      if (text === last) continue;
      try { await within(backend.set(text), timeout); last = text; st.written++; st.lastError = ''; }
      catch (e) { st.failed++; st.lastError = e?.message || e?.code || String(e); }
    }
    busy = null;
  }
  return {
    state: st,
    // { status: 'none' | 'found' | 'damaged' | 'unavailable', result } where result is a decode() result
    async load() {
      if (!backend) return { status: 'unavailable' };
      try {
        const text = await within(backend.get(), timeout);
        if (!text) { st.status = 'none'; return { status: 'none' }; }
        const r = decode(text);
        st.status = r.ok ? 'found' : 'damaged';
        if (r.ok) last = text;
        return { status: st.status, result: r };
      } catch (e) { st.status = 'unavailable'; st.lastError = e?.message || e?.code || String(e); return { status: 'unavailable' }; }
    },
    push(text) { if (!backend) return Promise.resolve(); pending = text; return busy || (busy = drain()); },
  };
}
