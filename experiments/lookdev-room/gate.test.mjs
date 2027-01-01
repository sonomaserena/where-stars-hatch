// The lock. node --test gate.test.mjs
import test from 'node:test'; import assert from 'node:assert/strict'; import { createHash } from 'node:crypto'; import worker, { GUEST_ROUND } from './worker.js';
const KEY = 'a-made-up-key-for-this-test-only', sha = t => createHash('sha256').update(t).digest('hex'), env = { GATE_KEY: KEY, ASSETS: { fetch: async r => { const b = { '/': 'room', '/pbr/a.jpg': 'map', '/moon-garden/': 'garden', '/moon-garden/exterior.bin': 'house', '/gardener/': 'gardener', '/gardener/gardener.glb': 'model' }[new URL(r.url).pathname]; return new Response(b || 'none', { status: b ? 200 : 404 }); } } }, ask = (p, h = {}, e = env) => worker.fetch(new Request('https://x.test' + p, { headers: h }), e);
const guest = `/g/${sha(`wsh-lookdev-guest-${GUEST_ROUND}:` + KEY)}/`, cookie = { Cookie: 'room=' + sha('wsh-lookdev:' + KEY) };
test('strangers get nothing, at any address', async () => { for (const p of ['/', '/index.html', '/pbr/a.jpg', '/?k=wrong', '/g/', `/g/${'0'.repeat(64)}/`, `/g/${'0'.repeat(64)}/pbr/a.jpg`]) assert.equal((await ask(p)).status, 404, p); });
test('with no key set, nobody gets in', async () => { for (const p of ['/', '/?k=', guest]) assert.equal((await ask(p, cookie, { ...env, GATE_KEY: undefined })).status, 404); });
test("Serena's link sets the cookie and drops the key", async () => { const r = await ask('/?k=' + KEY); assert.equal(r.status, 302); assert.equal(r.headers.get('location'), '/'); assert.ok(!r.headers.get('set-cookie').includes(KEY)); assert.equal(await (await ask('/', cookie)).text(), 'room'); });
test('a guest gets in without cookies, and never learns her key', async () => { const r = await ask(guest); assert.equal(await r.text(), 'room'); assert.equal(r.headers.get('set-cookie'), null); assert.equal(await (await ask(guest + 'pbr/a.jpg')).text(), 'map'); assert.equal((await ask(guest + 'nothing.txt')).status, 404); assert.equal((await ask('/', { Cookie: 'room=' + guest.slice(3, -1) })).status, 404); assert.equal((await ask('/?k=' + guest.slice(3, -1))).status, 404); });

test('Moon Garden, the Gardener and their assets share the room lock', async () => {
  for (const [path, body] of [['moon-garden/', 'garden'], ['moon-garden/exterior.bin', 'house'], ['gardener/', 'gardener'], ['gardener/gardener.glb', 'model']]) {
    assert.equal((await ask('/' + path)).status, 404);
    assert.equal(await (await ask('/' + path, cookie)).text(), body);
    assert.equal(await (await ask(guest + path)).text(), body);
  }
});

test('only the owner can reach character files, even through guest aliases', async () => {
  const all = { ...env, ASSETS: { fetch: async () => new Response('private') } };
  for (const name of ['characters', 'characters/', 'characters/bear/', 'characters/a/model.glb',
    'characters/a/voice.mp3', '%63haracters/a/', 'characters%2Fa/', '/characters/', 'CHARACTERS/']) {
    for (const prefix of ['/', guest]) assert.equal((await ask(prefix + name, {}, all)).status, 404, name);
  }
  assert.equal((await ask('/characters/', cookie, all)).status, 200);
});
