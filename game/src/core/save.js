// Garden saves: versioned, checked and written safely (D-014).
//
// A save is an envelope { format, version, seq, savedAt, checksum, data }. The store keeps two slots and
// a head pointer. Each save goes to the slot the head does NOT point at, is read back and checked, and
// only then does the head move. A failed or interrupted write therefore leaves the last good save in
// place. Loading tries the head's slot, then the other one. Export gives the same envelope as text; import
// checks it, migrates it and returns a preview, and nothing replaces the active garden until the player
// confirms. No birth data exists in this slice; when it does, it stays in these local saves.

export const FORMAT = 'where-stars-hatch/garden';
export const VERSION = 1;
const KEYS = { a: 'wsh.garden.a', b: 'wsh.garden.b', head: 'wsh.garden.head' };

export function newGarden(now = Date.now()) {
  return {
    createdAt: new Date(now).toISOString(),
    visits: 0,
    lastVisitAt: null,
    journal: {},                                  // id -> { foundAt, visit }
    angler: { met: false, heardFrog: false, lineCursor: 0, lastLine: -1, heard: {} }, // heard: topic -> visit it was told on
    hatchling: { diaryCursor: 0, returnCursor: 0 },
    flags: { satTogether: false, eveningsEnded: 0 },
    hints: [],                                    // hint ids already shown
    history: [],                                  // the last few evenings, briefly, for the results card
    settings: { music: true, sounds: true, voices: true, reducedMotion: null }, // null: follow the device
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
  for (const k of ['angler', 'hatchling', 'flags', 'settings']) d[k] = { ...base[k], ...d[k] };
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
    exportText(data) { return encode(data, seq); },
    // check an imported file and return a preview; adopt() replaces the garden only when called
    preview(text) { const r = decode(String(text).trim()); return r.ok ? { ok: true, data: r.data, summary: summary(r.data), savedAt: r.savedAt } : r; },
    adopt(data) { return this.save(data); },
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
