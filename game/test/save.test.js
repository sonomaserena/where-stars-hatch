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
