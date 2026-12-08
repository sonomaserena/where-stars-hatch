// Saves (D-014): round trip, damaged slots, failed writes, import checks and migration.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createStore, newGarden, encode, decode, checksum, migrate, VERSION } from '../src/core/save.js';

const memory = () => { const m = new Map(); return { m, get: k => m.get(k) ?? null, set: (k, v) => m.set(k, v), remove: k => m.delete(k) }; };
const garden = () => { const g = newGarden(Date.UTC(2026, 11, 5)); g.visits = 2; g.journal.pondFrog = { foundAt: '2026-12-05T18:00:00.000Z', visit: 1 }; return g; };

test('a garden saves and loads back unchanged', () => {
  const be = memory(), store = createStore(be), g = garden();
  assert.equal(store.save(g).ok, true);
  const r = createStore(be).load();
  assert.equal(r.status, 'loaded');
  assert.deepEqual(r.data, g);
});

test('an empty device starts a new garden', () => {
  assert.equal(createStore(memory()).load().status, 'new');
});

test('a damaged newest slot falls back to the save before it', () => {
  const be = memory(), store = createStore(be), g = garden();
  store.save(g);
  const later = structuredClone(g); later.visits = 3; store.save(later);
  const head = JSON.parse(be.get('wsh.garden.head')).slot;
  be.set('wsh.garden.' + head, be.get('wsh.garden.' + head).replace('"visits": 3', '"visits": 30'));
  const r = createStore(be).load();
  assert.equal(r.status, 'recovered');
  assert.equal(r.data.visits, 2);
});

test('both slots damaged is reported, not silently replaced', () => {
  const be = memory(); be.set('wsh.garden.a', '{nope'); be.set('wsh.garden.b', 'also not json');
  assert.equal(createStore(be).load().status, 'damaged');
});

test('a failed write keeps the last good save', () => {
  const be = memory(), store = createStore(be), g = garden();
  store.save(g);
  const set = be.set; be.set = (k, v) => { if (k !== 'wsh.garden.head') throw new Error('disk full'); set(k, v); };
  const later = structuredClone(g); later.visits = 9;
  const r = store.save(later);
  assert.equal(r.ok, false);
  be.set = set;
  assert.equal(createStore(be).load().data.visits, 2);
});

test('a write that does not read back leaves the head where it was', () => {
  const be = memory(), store = createStore(be), g = garden();
  store.save(g);
  const set = be.set; be.set = (k, v) => set(k, k === 'wsh.garden.head' ? v : v.slice(0, 40));
  const later = structuredClone(g); later.visits = 9;
  assert.equal(store.save(later).ok, false);
  be.set = set;
  assert.equal(createStore(be).load().data.visits, 2);
});

test('an invalid garden is never written', () => {
  const be = memory(), store = createStore(be);
  assert.equal(store.save({ visits: -1 }).ok, false);
  assert.equal(be.m.size, 0);
});

test('export and import round trip through a preview', () => {
  const store = createStore(memory()), g = garden();
  store.save(g);
  const p = store.preview(store.exportText(g));
  assert.equal(p.ok, true);
  assert.deepEqual(p.data, g);
  assert.match(p.summary.text, /2 evenings played · one discovery/);
});

test('import rejects a file whose check does not match', () => {
  const text = encode(garden()).replace('"visits": 2', '"visits": 5');
  const p = createStore(memory()).preview(text);
  assert.equal(p.ok, false);
  assert.match(p.error, /damaged/);
});

test('import rejects other files and newer versions', () => {
  assert.equal(decode('hello').ok, false);
  assert.equal(decode(JSON.stringify({ format: 'something-else', version: 1 })).ok, false);
  const data = garden(), body = JSON.stringify(data);
  const newer = JSON.stringify({ format: 'where-stars-hatch/garden', version: VERSION + 1, seq: 1, checksum: checksum(body), data });
  const r = decode(newer);
  assert.equal(r.ok, false);
  assert.match(r.error, /newer version/);
});

test('migration fills fields a partial save left out without touching the rest', () => {
  const d = migrate(1, { createdAt: '2026-12-01T00:00:00.000Z', visits: 4, journal: {}, angler: { met: true } });
  assert.equal(d.visits, 4);
  assert.equal(d.angler.met, true);
  assert.equal(d.angler.lineCursor, 0);
  assert.deepEqual(d.hints, []);
  assert.equal(d.settings.music, true);
});

// ---------- the account copy (garden carried across builds) ----------
import { chooseGarden, createMirror, forMirror, withLocalOnly, LOCAL_ONLY } from '../src/core/save.js';
const account = () => { let doc = null; const calls = []; return { calls, get doc() { return doc; }, get: async () => doc, set: async t => { calls.push(t); await new Promise(r => setTimeout(r, 5)); doc = t; } }; };

test('a new build with empty page storage picks up the garden from the account copy', async () => {
  // the earlier build: plays, saves on the device and mirrors
  const acct = account(), mirror = createMirror(acct), oldDevice = memory(), store = createStore(oldDevice), g = garden();
  store.save(g); await mirror.push(encode(forMirror(g), store.seq));
  // the new build: the host gave it fresh storage
  const fresh = createStore(memory()), local = fresh.load(), remote = await createMirror(acct).load();
  assert.equal(local.status, 'new');
  assert.equal(remote.status, 'found');
  assert.equal(chooseGarden(local, remote.result), 'remote');
  assert.equal(fresh.adoptFrom(remote.result.data, remote.result.seq).ok, true);
  assert.equal(fresh.seq, remote.result.seq + 1, 'numbering carries on from the account copy');
  assert.deepEqual(fresh.load().data, g);
});

test('the newer garden wins, by seq and then by time', () => {
  const L = { data: {}, seq: 4, savedAt: '2026-12-08T10:00:00Z' };
  assert.equal(chooseGarden(L, { ok: true, data: {}, seq: 5, savedAt: '2026-12-01T00:00:00Z' }), 'remote');
  assert.equal(chooseGarden(L, { ok: true, data: {}, seq: 3, savedAt: '2026-12-09T00:00:00Z' }), 'local');
  assert.equal(chooseGarden(L, { ok: true, data: {}, seq: 4, savedAt: '2026-12-08T11:00:00Z' }), 'remote');
  assert.equal(chooseGarden(L, { ok: false }), 'local');
  assert.equal(chooseGarden({ data: null, status: 'new' }, null), null);
});

test('local-only fields never reach the account copy and survive taking it up', () => {
  assert.ok(LOCAL_ONLY.includes('birth'));
  const g = garden(); g.birth = { date: '2000-01-01', place: 'synthetic' };
  const sent = forMirror(g);
  assert.equal(sent.birth, undefined);
  assert.equal(g.birth.place, 'synthetic', 'the device copy keeps it');
  const back = withLocalOnly({ ...sent, birth: { date: 'forged' } }, g);
  assert.deepEqual(back.birth, g.birth, 'the device copy of local-only data is the one kept');
});

test('mirror writes go one at a time, collapse a burst and skip an unchanged garden', async () => {
  const acct = account(), m = createMirror(acct);
  m.push('a'); m.push('b'); await m.push('c');
  assert.deepEqual(acct.calls, ['a', 'c']);
  await m.push('c');
  assert.equal(acct.calls.length, 2);
  assert.equal(m.state.written, 2);
});

test('an account copy that fails or never answers leaves the device garden in charge', async () => {
  const failing = createMirror({ get: () => Promise.reject(new Error('revoked')), set: () => Promise.reject(new Error('revoked')) });
  assert.equal((await failing.load()).status, 'unavailable');
  await failing.push('x');
  assert.equal(failing.state.failed, 1);
  const silent = createMirror({ get: () => new Promise(() => {}), set: () => new Promise(() => {}) }, { timeout: 30 });
  assert.equal((await silent.load()).status, 'unavailable');
  assert.equal((await createMirror(null).load()).status, 'unavailable');
  const damaged = createMirror({ get: async () => '{"format":"where-stars-hatch/garden","version":1,"checksum":"0","data":{}}', set: async () => {} });
  assert.equal((await damaged.load()).status, 'damaged');
});

test('births stay on the device unless the player chose to keep them with the account', async () => {
  const { newGarden, forMirror, withLocalOnly, validate } = await import('../src/core/save.js');
  const g = newGarden();
  g.birth = { a: { name: 'A', date: '1990-01-01', time: null, place: { lat: 1, lon: 1, tz: 'UTC' } }, b: { name: 'B', date: '1991-01-01', time: '10:00', place: { lat: 1, lon: 1, tz: 'UTC' } } };
  g.charts = { a: { lon: {} }, b: { lon: {} } };
  assert.deepEqual(validate(g), []);
  assert.equal(g.birthSync, false);
  const out = forMirror(g);
  assert.equal(out.birth, undefined); assert.equal(out.charts, undefined); assert.equal(out.birthSync, false);
  // a new device gets the account copy without births
  assert.equal(withLocalOnly(out, null).birth, undefined);
  // ticked: the births travel, and a new device takes them from the account copy
  g.birthSync = true;
  const synced = forMirror(g);
  assert.equal(synced.birth.a.name, 'A');
  assert.equal(withLocalOnly(synced, null).birth.b.time, '10:00');
  // unticked again: the next account copy has none, and this device keeps its own
  g.birthSync = false;
  const again = withLocalOnly(forMirror(g), g);
  assert.equal(again.birth.a.name, 'A');
  assert.equal(forMirror(g).birth, undefined);
  g.birth = { a: 'broken' };
  assert.ok(validate(g).length);
});
