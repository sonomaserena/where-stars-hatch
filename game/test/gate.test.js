// The private-link gate (D-034) and playtester links (D-059), run with a throwaway key.
import test from 'node:test';
import assert from 'node:assert/strict';
import gate from '../worker/gate.js';

const KEY = 'throwaway-key-for-tests-0123456789abcdef';
const ORIGIN = 'https://where-stars-hatch.example.workers.dev';
const env = { GATE_KEY: KEY, ASSETS: { fetch: async () => new Response('the game', { status: 200 }) } };
const get = (path, cookie, e = env) =>
  gate.fetch(new Request(ORIGIN + path, { headers: cookie ? { Cookie: cookie } : {} }), e);
const cookieFrom = res => res.headers.get('Set-Cookie').split(';')[0];

async function founderCookie() { return cookieFrom(await get('/?k=' + KEY)); }
async function inviteLink() {
  const res = await get('/invite', await founderCookie());
  return (await res.text()).match(/<code id="l">([^<]+)<\/code>/)[1];
}

test('without a key or cookie everything is 404, and with no GATE_KEY nobody gets in', async () => {
  for (const p of ['/', '/invite', '/game.js', '/?k=wrong', '/?g=wrong']) assert.equal((await get(p)).status, 404, p);
  assert.equal((await get('/?k=' + KEY, null, { ...env, GATE_KEY: undefined })).status, 404);
});

test('the founder link sets the cookie, drops the key and lets the founder in', async () => {
  const res = await get('/?k=' + KEY);
  assert.equal(res.status, 302);
  assert.equal(res.headers.get('Location'), '/');
  const c = await founderCookie();
  assert.match(c, /^wsh=[0-9a-f]{64}$/);
  assert.equal((await get('/', c)).status, 200);
  assert.equal((await get('/', 'wsh=' + '0'.repeat(64))).status, 404);
});

test('the founder can open /invite and the playtester link it gives lets someone else in', async () => {
  const link = await inviteLink();
  assert.ok(link.startsWith(ORIGIN + '/?g='));
  assert.ok(!link.includes(KEY), 'the founder key never appears in a playtester link');
  const enter = await get(link.slice(ORIGIN.length));
  assert.equal(enter.status, 302);
  assert.equal(enter.headers.get('Location'), '/');
  const g = cookieFrom(enter);
  assert.match(g, /^wshg=[0-9a-f]{64}$/);
  assert.equal((await get('/', g)).status, 200);
  assert.equal((await get('/invite', g)).status, 404, 'a playtester cannot make more invites');
});

test('a playtester key is not a founder key, and a different GATE_KEY gives a different invite', async () => {
  const gkey = (await inviteLink()).split('?g=')[1];
  assert.equal((await get('/?k=' + gkey)).status, 404);
  const other = await gate.fetch(new Request(ORIGIN + '/?g=' + gkey), { ...env, GATE_KEY: KEY + 'x' });
  assert.equal(other.status, 404);
});

test('a phone keeps the files named after their contents, but always asks for the page itself', async () => {
  const c = await founderCookie(), kept = async (p, e) => (await get(p, c, e)).headers.get('Cache-Control') || '';
  for (const p of ['/a/resident-angler.74604a773748.gz.bin', '/game.46b6be8395cc.js']) assert.match(await kept(p), /^private, .*immutable$/, p);
  for (const p of ['/', '/index.html', '/a/x.js']) assert.doesNotMatch(await kept(p), /immutable/, p);
  assert.doesNotMatch(await kept('/a/gone.74604a773748.gz.bin', { ...env, ASSETS: { fetch: async () => new Response('', { status: 404 }) } }), /immutable/);
  assert.equal((await get('/a/resident-angler.74604a773748.gz.bin')).status, 404, 'and a stranger still gets nothing');
});
