// Getting dressed (D-163, build plan 2.17), checkpoint A: where each garden goes, what's kept, and the evening starting once.
// Every person here is made up, and every store is in memory.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { EVERYTHING, canOpenDressing, readDressing, readLook, drawable, roll, surprise, firstDraft, reduce, route } from '../src/core/dressing.js';
import { createDressing } from '../src/app/dressing.js';
import { createStore, newGarden, encode, decode, forMirror, withLocalOnly, chooseGarden } from '../src/core/save.js';
import { createGame } from '../src/core/game.js';
import { SKINS, HAIR } from '../src/core/you.js';

const BEFORE = JSON.parse(readFileSync(new URL('./fixtures/garden-before-dressing.json', import.meta.url)));
const memory = (from = {}) => { const m = new Map(Object.entries(from)); return { m, get: k => m.get(k) ?? null, set: (k, v) => m.set(k, v), remove: k => m.delete(k) }; };
const person = name => ({ name, date: '1990-01-01', time: null, place: { lat: 1, lon: 1, tz: 'UTC' } });
const births = (a = 'Wren') => ({ birth: { a: person(a), b: person('Rowan'), enteredAt: '2026-12-01T00:00:00.000Z' }, charts: { a: { lon: {} }, b: { lon: {} } } });
const LOOK = { skin: SKINS[4].key, hair: 'locs', haircolour: 'crimson', outfit: 'star-hoodie', brow: 'thick', freckles: 'scatter', beautyMark: 'none', name: 'Wren' };
const draft = (look = LOOK, tab = 'hair', page = 2) => ({ status: 'draft', look, tab, page });
const seeded = (n = 1) => () => (n = (n * 16807) % 2147483647) / 2147483647;
const target = () => { const on = new Map(); return { hidden: false, on, addEventListener: (k, f) => on.set(k, f), removeEventListener: (k, f) => on.get(k) === f && on.delete(k), fire: k => on.get(k)?.() }; };

// The title, as main.js wires it, with every effect counted. begin starts the real game's rules
function title({ garden = null, backend = memory(), lasting = true, view = true, ...more } = {}) {
  const store = createStore(backend), log = [], win = target(), doc = target();
  let g = garden, game = null, saves = 0, begins = 0;
  if (g) store.save(g);
  const D = createDressing({
    garden: () => g, lasting: () => lasting, rng: seeded(), win, doc, wait: 5,
    save: x => { saves++; return store.save(x); },
    begin: x => { begins++; game = createGame({ garden: x, seed: 7 }); return 'evening'; },
    view: view ? { show: (state, look) => log.push(['show', state, look]), offer: () => log.push(['offer']), hide: () => log.push(['hide']), problem: k => log.push(['problem', k]) } : null, ...more });
  return { D, log, win, doc, backend, store, seen: k => log.filter(x => x[0] === k), get garden() { return g; }, get game() { return game; }, get saves() { return saves; }, get begins() { return begins; },
    kept: () => createStore(backend).load().data,
    born(r = births()) { g = newGarden(); Object.assign(g, r); D.prepare(g); const ok = store.save(g).ok; return D.enter('born', { saved: ok }); } };
}
const legacy = (more = {}) => ({ ...newGarden(Date.UTC(2026, 11, 5)), ...births(), visits: 4, ...more });

test('normal hosted opening has the dressing view; single page and unrelated tests do not', () => {
  assert.equal(canOpenDressing('web', false, false), true);
  assert.equal(canOpenDressing('web', true, true), true);
  assert.equal(canOpenDressing('web', true, false), false);
  for (const pretend of [false, true]) for (const scenario of [false, true])
    assert.equal(canOpenDressing('claude', pretend, scenario), false);
});

test('every way in goes to the right place', () => {
  const at = (dressing, entry = { kind: 'return' }, more) => route(legacy({ ...(dressing && { dressing }), ...more }), entry).to;
  assert.equal(route(null, { kind: 'new' }).to, 'births');
  assert.equal(route(newGarden(), { kind: 'return' }).to, 'births');
  assert.equal(route(newGarden(), { kind: 'later' }).to, 'begin');
  assert.equal(at(null), 'offer');
  assert.equal(at(null, { kind: 'born' }), 'offer');
  assert.equal(at({ status: 'skipped' }), 'begin');
  assert.equal(at({ status: 'ready', look: LOOK }), 'begin');
  assert.deepEqual(route(legacy({ dressing: draft() }), { kind: 'return' }), { to: 'dress', look: LOOK, tab: 'hair', page: 2 });
  for (const kind of ['new', 'return', 'born', 'later']) assert.deepEqual(route(legacy({ dressing: draft() }), { kind, pretend: true }), { to: 'begin', look: null });
  assert.equal(at(draft(), { kind: 'return', pretend: true, scenario: true }), 'dress');
  assert.equal(at({ status: 'ready', look: { skin: 'nonsense' } }), 'offer', 'a marker that can’t be read counts as none');
});

test('a new garden writes its births and first look together, then waits', () => {
  const t = title(); let first = null;
  const set = t.backend.set; t.backend.set = (k, v) => { if (!first && k !== 'wsh.garden.head') first = decode(v).data; set(k, v); };
  t.born();
  assert.equal(first.birth.a.name, 'Wren');
  assert.equal(first.dressing.status, 'draft');
  assert.equal(first.dressing.look.name, 'Wren');
  assert.deepEqual([first.dressing.tab, first.dressing.page], ['you', 0]);
  assert.equal(t.D.phase, 'dressing');
  assert.equal(t.begins, 0);
  assert.equal(t.kept().visits, 0, 'nothing has been played');
});

test('I’m ready saves first, then starts one evening, however often it’s tapped', () => {
  const t = title(); t.born();
  assert.equal(t.D.ready(), 'evening');
  assert.equal(t.D.ready(), false);
  t.D.enter('return'); t.D.flush(); t.win.fire('pagehide');
  assert.equal(t.begins, 1);
  assert.equal(t.game.garden.visits, 1);
  assert.deepEqual(Object.keys(t.kept().dressing), ['status', 'look']);
  assert.equal(t.kept().visits, 0, 'the look was saved before the evening counted');
  assert.equal(t.win.on.size + t.doc.on.size, 0, 'nothing is left listening');
});

test('a start that fails after Ready comes back ready, with the same look', async () => {
  const t = title({ begin: async () => { throw new Error('no graphics'); } }); t.born();
  const look = t.D.state.look;
  await assert.rejects(t.D.ready());
  const again = title({ garden: t.kept(), rng: () => assert.fail('rolled again') });
  assert.equal(again.D.enter('return'), 'evening');
  assert.deepEqual(readLook(again.garden), look);
});

test('a save that fails keeps the draft and says so, and Retry works', () => {
  const t = title(); t.born();
  const look = t.D.state.look, set = t.backend.set;
  t.backend.set = () => { throw new Error('quota'); };
  assert.equal(t.D.ready(), false);
  assert.deepEqual(t.log.at(-1), ['problem', 'save']);
  assert.deepEqual([t.begins, t.D.phase, t.garden.dressing.status, t.kept().dressing.status], [0, 'dressing', 'draft', 'draft']);
  assert.ok(t.D.apply({ freckles: look.freckles === 'dense' ? 'none' : 'dense' }), 'you can carry on choosing');
  t.backend.set = set;
  assert.equal(t.D.flush(), true);
  assert.equal(t.kept().dressing.look.freckles, look.freckles === 'dense' ? 'none' : 'dense');
  t.D.ready();
  assert.equal(t.begins, 1);
});

test('a first write that fails is told, and never lost', () => {
  const backend = memory(), set = backend.set, t = title({ backend });
  backend.set = () => { throw new Error('quota'); };
  t.born();
  assert.deepEqual(t.log.at(-1), ['problem', 'save']);
  backend.set = set;
  t.D.flush();
  assert.equal(t.kept().birth.a.name, 'Wren');
  assert.equal(t.kept().dressing.status, 'draft');
});

test('a viewer that keeps nothing says so, and needs a plain yes', () => {
  const t = title({ lasting: false }); t.born();
  assert.deepEqual(t.seen('problem'), [['problem', 'volatile']]);
  assert.equal(t.D.ready(), false);
  assert.equal(t.begins, 0);
  assert.equal(t.D.ready({ justThisVisit: true }), 'evening');
});

test('closing the game keeps the look, the tab and the page', async () => {
  const t = title(); t.born();
  t.D.apply({ hair: 'bob' }); const before = t.saves;
  t.D.go('hair', 1); t.D.go('hair', 2); t.D.go('clothes', 1);
  assert.equal(t.saves, before, 'moving about waits');
  t.win.fire('pagehide');
  assert.equal(t.saves, before + 1);
  const again = title({ garden: t.kept(), rng: () => assert.fail('rolled again') });
  again.D.enter('return');
  assert.deepEqual([again.D.state.look, again.D.state.tab, again.D.state.page], [t.D.state.look, 'clothes', 1]);
  again.D.go('you', 1); again.doc.hidden = true; again.doc.fire('visibilitychange');
  assert.equal(again.kept().dressing.tab, 'you');
  again.D.go('you', 2); await new Promise(r => setTimeout(r, 40));
  assert.equal(again.kept().dressing.page, 2, 'or a moment later by itself');
  assert.equal(again.begins, 0);
});

test('an older garden is asked once, and Continue never waits for it', () => {
  const dress = title({ garden: legacy({ hatched: { name: 'Pip', family: 'bunny', stage: 'hatchling', at: '2026-12-01T18:00:00.000Z', element: 'fire', colours: ['rose', 'gold'] } }) }), hatched = structuredClone(dress.garden.hatched);
  dress.D.invite(); dress.D.invite();
  assert.equal(dress.seen('offer').length, 2);
  assert.equal(dress.D.accept(), true);
  assert.equal(dress.kept().dressing.status, 'draft');
  assert.deepEqual([dress.begins, dress.kept().visits], [0, 4]);
  dress.D.ready();
  assert.equal(dress.game.opening, null, 'a hatched garden never sees the egg again');
  assert.deepEqual(dress.kept().hatched, hatched);

  const past = title({ garden: legacy() });
  past.D.invite();
  assert.equal(past.D.enter('return'), 'evening');
  assert.deepEqual(past.kept().dressing, { status: 'skipped' });
  const next = title({ garden: past.kept() });
  next.D.invite();
  assert.equal(next.seen('offer').length, 0);

  const no = title({ garden: legacy() });
  no.D.invite(); no.D.decline();
  assert.equal(no.begins, 0);
  assert.equal(no.D.enter('return'), 'evening');
  assert.equal(no.kept().dressing.status, 'skipped');
});

test('an offer that can’t be saved doesn’t go in, and doesn’t hold up the evening', () => {
  const t = title({ garden: legacy() }); t.D.invite();
  t.backend.set = () => { throw new Error('quota'); };
  assert.equal(t.D.accept(), false);
  assert.equal(t.garden.dressing, undefined);
  assert.equal(t.D.enter('return'), 'evening');
});

test('births put off leave the offer unspent, and births put in bring it', () => {
  const later = title({ garden: newGarden() });
  later.D.invite();
  assert.equal(later.D.enter('later'), 'evening');
  assert.equal(later.seen('offer').length + later.saves, 0);
  assert.equal(later.garden.dressing, undefined);
  const now = title({ garden: legacy() });
  now.D.enter('born');
  assert.deepEqual([now.seen('offer').length, now.begins], [1, 0]);
  assert.equal(now.D.decline(), 'evening');
  assert.equal(now.begins, 1);
});

test('with no nook to dress in, the title is exactly as it was', () => {
  const fresh = title({ view: false });
  assert.equal(fresh.born(), 'evening');
  assert.equal(fresh.garden.dressing, undefined);
  const old = title({ garden: legacy(), view: false });
  old.D.invite();
  assert.equal(old.D.enter('return'), 'evening');
  assert.deepEqual([old.saves, old.garden.dressing], [0, undefined]);
  const main = readFileSync(new URL('../src/app/main.js', import.meta.url), 'utf8');
  assert.match(main.match(/createDressing\(\{.*\}\)/)[0], /view: nook\?\.view,/);
  assert.match(main, /const nook = HOST === 'web' && dressUp \?/, 'the live title has none yet: only the Test room makes one');
});

test('the Test room goes past it, unless it’s what’s being tried', () => {
  const t = title({ garden: legacy(), pretend: true });
  t.D.invite();
  assert.equal(t.D.enter('return'), 'evening');
  assert.equal(t.saves + t.log.length, 0);
  const tried = title({ pretend: true, scenario: true });
  tried.born();
  assert.equal(tried.D.phase, 'dressing');
});

test('a first look can be anything, right to the ends of every list', () => {
  for (const [n, end] of [[0, 0], [1, -1], [0.999999, -1]]) for (const [k, list] of Object.entries(EVERYTHING)) assert.equal(roll(EVERYTHING, () => n)[k], list.at(end), k);
  assert.deepEqual([EVERYTHING.skin.length, EVERYTHING.hair.length, EVERYTHING.haircolour.length, EVERYTHING.outfit.length], [8, 13, 9, 7]);
  const rng = seeded(5), pairs = new Set();
  for (let i = 0; i < 6000; i++) { const l = roll(EVERYTHING, rng); pairs.add(l.skin + l.hair); }
  assert.equal(pairs.size, SKINS.length * HAIR.length, 'every skin turns up with every hairstyle');
});

test('Surprise me always changes something, keeps the name, and is one Undo', () => {
  const same = surprise({ ...roll(EVERYTHING, () => 0), name: 'Wren' }, EVERYTHING, () => 0);
  assert.notDeepEqual(same, { ...roll(EVERYTHING, () => 0), name: 'Wren' });
  assert.equal(same.name, 'Wren');
  const t = title(); t.born(); const was = t.D.state.look;
  t.D.surprise(); assert.notDeepEqual(t.D.state.look, was);
  t.D.go('hair', 3);
  assert.equal(t.D.undo(), true);
  assert.deepEqual([t.D.state.look, t.D.state.tab], [was, 'hair']);
  assert.equal(t.D.undo(), false, 'one step back, and no more');
  assert.deepEqual(t.kept().dressing.look, was);
});

test('Undo brings back a name too, and a blank or unknown change does nothing', () => {
  const s = { look: LOOK, tab: 'you', page: 0, previous: null };
  const named = reduce(s, { type: 'apply', look: { name: '  Jay ' } });
  assert.equal(named.look.name, 'Jay');
  assert.equal(reduce(named, { type: 'undo' }).look.name, 'Wren');
  for (const look of [{ name: '  ' }, { hair: 'mohawk' }, { freckles: 'yes' }, { hair: LOOK.hair }]) assert.equal(reduce(s, { type: 'apply', look }), s);
  assert.equal(reduce(s, { type: 'go', tab: 'hair', page: 99, pages: { hair: 4 } }).page, 3);
  assert.equal(reduce(s, { type: 'apply', look: { name: 'x'.repeat(60) } }).look.name.length, 40);
});

test('only what belongs is read back, and a bad look never costs the garden', () => {
  assert.deepEqual(readDressing({ ...draft({ ...LOOK, extra: 1 }), secret: 2 }), draft());
  assert.deepEqual(readDressing({ status: 'ready', look: LOOK, tab: 'you', page: 1 }), { status: 'ready', look: LOOK });
  assert.deepEqual(readDressing({ status: 'skipped', look: LOOK }), { status: 'skipped' });
  assert.equal(readDressing(draft(LOOK, 'clothes', 500)).page, 6);
  assert.equal(readDressing(draft(LOOK, 'clothes', -3)).page, 0);
  const nameless = { ...LOOK }; delete nameless.name;
  assert.deepEqual(readDressing(draft({ ...LOOK, name: 7 })).look, nameless);
  for (const bad of [null, 'ready', [], {}, { status: 'ready' }, draft(LOOK, 'toString'), draft(LOOK, 'you', 1.5), draft({ ...LOOK, outfit: '__proto__' }), draft({ ...LOOK, freckles: 1 })]) {
    const r = decode(encode(legacy({ dressing: bad })));
    assert.equal(r.ok, true);
    assert.equal('dressing' in r.data, false);
    assert.equal(r.data.visits, 4);
  }
});

test('an outfit this build can’t draw is drawn as the jumper and kept as itself', () => {
  const small = { ...EVERYTHING, outfit: ['default'] }, t = title({ garden: legacy({ dressing: draft() }), catalogue: small });
  t.D.enter('return');
  assert.equal(t.seen('show')[0][2].outfit, 'default');
  t.D.apply({ hair: 'bob' }); t.D.surprise(); t.D.ready();
  assert.equal(t.kept().dressing.look.outfit, 'star-hoodie');
  assert.equal(drawable(LOOK).outfit, 'star-hoodie');
});

test('two gardens never share a look, and the birth record is only read', () => {
  const a = title(), b = title(); a.born(births('Wren')); b.born(births('Jay'));
  const birth = structuredClone(a.garden.birth), charts = structuredClone(a.garden.charts), other = structuredClone(b.garden);
  a.D.apply({ name: 'Bird', hair: a.D.state.look.hair === 'bob' ? 'locs' : 'bob' }); a.D.ready();
  assert.deepEqual([a.garden.birth, a.garden.charts], [birth, charts]);
  assert.deepEqual(b.garden, other);
  assert.equal(readLook(b.garden).name, 'Jay');
  assert.equal(readLook(newGarden()), null);
  const nameless = legacy(); delete nameless.birth.a.name;
  assert.equal('name' in firstDraft(nameless, EVERYTHING, seeded()).look, false);
});

test('the look never goes to the account, and comes back only to its own garden', () => {
  const g = legacy({ dressing: draft() });
  for (const birthSync of [false, true]) {
    const sent = encode(forMirror({ ...g, birthSync }));
    assert.doesNotMatch(sent, /dressing|star-hoodie/);
    assert.equal(sent.includes('Wren'), birthSync);
  }
  const remote = { ...forMirror(g), visits: 9, dressing: { status: 'skipped' } }, yes = { sameAccount: true };
  assert.deepEqual(withLocalOnly(remote, g, yes).dressing, draft());
  assert.equal(withLocalOnly(remote, g).dressing, undefined, 'not sure whose');
  assert.equal(withLocalOnly({ ...remote, createdAt: '2026-01-01T00:00:00.000Z' }, g, yes).dressing, undefined, 'another garden');
  assert.equal(withLocalOnly(remote, null, yes).dressing, undefined);
  assert.equal(withLocalOnly(remote, { ...g, dressing: { status: 'ready' } }, yes).dressing, undefined, 'damaged');
  const store = createStore(memory());
  assert.equal(store.keptWith('synthetic-a'), false);
  store.nowWith('synthetic-a');
  assert.deepEqual([store.keptWith('synthetic-a'), store.keptWith('synthetic-b'), store.keptWith(undefined)], [true, false, false]);
});

test('a copy saved by hand carries the look, and it survives the reload after bringing it back', () => {
  const g = legacy({ dressing: { status: 'ready', look: LOOK } }), backend = memory(), store = createStore(backend);
  const p = store.preview(createStore(memory()).exportText(g));
  assert.deepEqual(p.data.dressing, g.dressing);
  store.adopt(p.data); store.nowWith('synthetic-a');
  const sent = decode(encode(forMirror(p.data), store.seq, Date.now() + 5)), local = createStore(backend).load();
  assert.equal(chooseGarden(local, sent), 'remote', 'the account copy is written a moment later, so it wins');
  assert.deepEqual(withLocalOnly(sent.data, local.data, { sameAccount: createStore(backend).keptWith('synthetic-a') }).dressing, g.dressing);
});

test('a garden from before this opens unchanged, and can go back', () => {
  const backend = memory(BEFORE.slots), store = createStore(backend), was = JSON.parse(BEFORE.exported).data, loaded = store.load();
  assert.equal(loaded.status, 'loaded');
  assert.deepEqual(loaded.data, was);
  assert.deepEqual(store.preview(BEFORE.exported).data, was);
  const t = title({ garden: loaded.data, backend });
  t.D.invite(); t.D.accept(); t.D.apply({ skin: 'deep' });
  const now = t.kept();
  for (const k of ['visits', 'journal', 'hatched', 'birth', 'charts', 'birthSync']) assert.deepEqual(now[k], was[k], k);
  delete now.dressing;
  assert.equal(JSON.stringify(now), JSON.stringify(was), 'without the look, it’s the old garden exactly');

  const damaged = memory(BEFORE.slots), slot = JSON.parse(damaged.get('wsh.garden.head')).slot;
  damaged.set('wsh.garden.' + slot, damaged.get('wsh.garden.' + slot).replace('"visits": 4', '"visits": 40'));
  const r = createStore(damaged).load();
  assert.deepEqual([r.status, r.data.visits], ['recovered', 3]);
});

test('B switches reopen as named choices in drafts and ready gardens', () => {
  for (const freckles of [false, true]) for (const beautyMark of [false, true]) {
    const look = { ...LOOK, freckles, beautyMark };
    for (const dressing of [draft(look), { status: 'ready', look }]) {
      const { data } = decode(encode(legacy({ dressing })));
      assert.deepEqual(data.dressing, { ...dressing, look: { ...LOOK, freckles: freckles ? 'scatter' : 'none', beautyMark: beautyMark ? 'underEye' : 'none' } });
      assert.equal(data.visits, 4);
    }
  }
});

test('all independent face choices survive saving and reopening', () => {
  assert.deepEqual(EVERYTHING.brow, ['arched', 'straight', 'thick', 'rounded', 'angled', 'tapered']);
  assert.deepEqual(EVERYTHING.freckles, ['none', 'dusting', 'scatter', 'bridge', 'dense']);
  assert.deepEqual(EVERYTHING.beautyMark, ['none', 'underEye', 'cheek', 'mouth']);
  for (const brow of EVERYTHING.brow) for (const freckles of EVERYTHING.freckles) for (const beautyMark of EVERYTHING.beautyMark) {
    const dressing = draft({ ...LOOK, brow, freckles, beautyMark }, 'you', 14);
    assert.deepEqual(decode(encode(legacy({ dressing }))).data.dressing, dressing);
  }
});
