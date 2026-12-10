// The hosted Studio's guard (deploy/worker.js): only a correctly signed, current Cloudflare Access token
// for this application's audience and team gets through; everything else is refused with 403.
import test from 'node:test';
import assert from 'node:assert/strict';
import worker, { verifyAccessJwt, resetKeyCache } from '../deploy/worker.js';

const TEAM = 'https://example-team.cloudflareaccess.com';
const AUD = 'a'.repeat(64);
const env = { TEAM_DOMAIN: TEAM, POLICY_AUD: AUD, ASSETS: { fetch: async () => new Response('studio file', { status: 200 }) } };
const b64u = (buf) => Buffer.from(buf).toString('base64url');
const gen = () => crypto.subtle.generateKey({ name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['sign', 'verify']);
const now = () => Math.floor(Date.now() / 1000);

let good, other, certsFetched = 0;
async function sign(claims, { key = good, kid = 'k1', alg = 'RS256' } = {}) {
  const h = b64u(JSON.stringify({ alg, kid, typ: 'JWT' })), p = b64u(JSON.stringify(claims));
  const sig = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key.privateKey, new TextEncoder().encode(`${h}.${p}`));
  return `${h}.${p}.${b64u(sig)}`;
}
const claims = (over = {}) => ({ iss: TEAM, aud: [AUD], email: 'founder@example.com', iat: now(), nbf: now(), exp: now() + 3600, ...over });
const request = (token) => new Request('https://studio.example/concept-art/studio/', { headers: token ? { 'Cf-Access-Jwt-Assertion': token } : {} });

test.before(async () => {
  good = await gen(); other = await gen();
  const jwk = await crypto.subtle.exportKey('jwk', good.publicKey);
  globalThis.fetch = async (url) => {
    assert.equal(String(url), `${TEAM}/cdn-cgi/access/certs`);
    certsFetched++;
    return Response.json({ keys: [{ kty: 'RSA', kid: 'k1', alg: 'RS256', n: jwk.n, e: jwk.e }] });
  };
  resetKeyCache();
});

test('a valid Access token is served', async () => {
  const res = await worker.fetch(request(await sign(claims())), env);
  assert.equal(res.status, 200);
  assert.equal(await res.text(), 'studio file');
  assert.equal(res.headers.get('x-robots-tag'), 'noindex, nofollow');
});

test('the site root redirects into the Studio once verified', async () => {
  const res = await worker.fetch(new Request('https://studio.example/', { headers: { 'Cf-Access-Jwt-Assertion': await sign(claims()) } }), env);
  assert.equal(res.status, 302);
  assert.match(res.headers.get('location'), /\/concept-art\/studio\/$/);
});

const refused = {
  'no token': async () => null,
  'garbage': async () => 'not.a.jwt',
  'forged signature (other key, same kid)': () => sign(claims(), { key: other }),
  'tampered claims': async () => { const [h, , s] = (await sign(claims())).split('.'); return `${h}.${b64u(JSON.stringify(claims({ email: 'x@y.z' })))}.${s}`; },
  'unknown key id': () => sign(claims(), { kid: 'nope' }),
  'alg none': async () => `${b64u(JSON.stringify({ alg: 'none', kid: 'k1' }))}.${b64u(JSON.stringify(claims()))}.`,
  'wrong audience': () => sign(claims({ aud: ['b'.repeat(64)] })),
  'wrong issuer': () => sign(claims({ iss: 'https://evil.cloudflareaccess.com' })),
  'expired': () => sign(claims({ exp: now() - 600 })),
  'not yet valid': () => sign(claims({ nbf: now() + 600 })),
  'missing expiry': () => sign(claims({ exp: undefined })),
};
for (const [name, make] of Object.entries(refused)) {
  test(`refused: ${name}`, async () => {
    const res = await worker.fetch(request(await make()), env);
    assert.equal(res.status, 403);
    assert.match(await res.text(), /locked/);
  });
}

test('refused when the guard is not configured (fails closed)', async () => {
  const token = await sign(claims());
  for (const bad of [{ ...env, TEAM_DOMAIN: '' }, { ...env, POLICY_AUD: '' }, { ...env, TEAM_DOMAIN: 'https://evil.example' }]) {
    assert.equal((await worker.fetch(request(token), bad)).status, 403);
  }
});

test('refused when the team keys cannot be fetched', async () => {
  resetKeyCache();
  const saved = globalThis.fetch;
  globalThis.fetch = async () => new Response('down', { status: 503 });
  try { assert.equal((await worker.fetch(request(await sign(claims())), env)).status, 403); } finally { globalThis.fetch = saved; resetKeyCache(); }
});

test('keys are cached between requests', async () => {
  resetKeyCache(); certsFetched = 0;
  for (let i = 0; i < 3; i++) await verifyAccessJwt(await sign(claims()), { teamDomain: TEAM, aud: AUD });
  assert.equal(certsFetched, 1);
});

test('writes are refused even with a valid token', async () => {
  const res = await worker.fetch(new Request('https://studio.example/x', { method: 'POST', headers: { 'Cf-Access-Jwt-Assertion': await sign(claims()) } }), env);
  assert.equal(res.status, 405);
});
