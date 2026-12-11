// The shared workspace (M6 Stage 2, D-043), server and protocol: who may reach it, how pictures are stored and
// checked, how revisions move without overwriting anything, and what an agent may and may not deliver. The
// Durable Objects run here on an in-memory store with the same key-value API; test/workspace-e2e.test.mjs runs
// the same code in the real Workers runtime.
import test from 'node:test';
import assert from 'node:assert/strict';
import worker, { resetKeyCache, roleOf } from '../deploy/worker.js';
import { shardName } from '../deploy/workspace.js';
import { memoryEnv } from './fixtures/workspace-memory.mjs';
import { createClient } from '../src/workspace-client.js';
import { PART, toManifest, fromManifest, agentViolations, manifestIssues, sniffRaster, partsOf } from '../src/workspace-core.js';

const TEAM = 'https://example-team.cloudflareaccess.com';
const AUD = 'c'.repeat(64);
const AGENT_ID = 'agent-client-id.access';
const ORIGIN = 'https://studio.example';
const BASE = `${ORIGIN}/concept-art/studio/`;
const b64u = (buf) => Buffer.from(buf).toString('base64url');
const now = () => Math.floor(Date.now() / 1000);
const sha = async (b) => Buffer.from(await crypto.subtle.digest('SHA-256', b)).toString('hex');
let signer, jwk;
const realFetch = globalThis.fetch;

function makeEnv(over = {}) {
  return memoryEnv({ TEAM_DOMAIN: TEAM, POLICY_AUD: AUD, STUDIO_AGENT_CLIENT_IDS: `${AGENT_ID}:Claude Code`, ...over });
}

async function sign(claims) {
  const h = b64u(JSON.stringify({ alg: 'RS256', kid: 'k1' })), p = b64u(JSON.stringify({ iss: TEAM, aud: [AUD], iat: now(), nbf: now(), exp: now() + 3600, ...claims }));
  const sig = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', signer.privateKey, new TextEncoder().encode(`${h}.${p}`));
  return `${h}.${p}.${b64u(sig)}`;
}
const FOUNDER = { email: 'founder@example.com', sub: 'user-1' };
const AGENT = { type: 'app', common_name: AGENT_ID, sub: '' };
const STRANGER = { type: 'app', common_name: 'someone-else.access', sub: '' };

// A fetch that goes through the Worker as a signed-in browser (same-origin) or a service token would.
function via(env, claims, { browser = true } = {}) {
  return async (url, init = {}) => {
    const headers = new Headers(init.headers);
    headers.set('Cf-Access-Jwt-Assertion', await sign(claims));
    if (browser && init.method && init.method !== 'GET') { headers.set('Origin', ORIGIN); headers.set('Sec-Fetch-Site', 'same-origin'); }
    if (init.body instanceof Uint8Array) headers.set('Content-Length', String(init.body.length));
    return worker.fetch(new Request(url, { method: init.method ?? 'GET', headers, body: init.body }), env, { waitUntil() {} });
  };
}
const client = (env, claims, opts) => createClient({ base: BASE, fetchImpl: via(env, claims, opts) });

// Synthetic pictures: valid signatures, deterministic noise so each is distinct and incompressible.
function picture(bytes, seed, kind = 'png') {
  const b = new Uint8Array(bytes);
  let x = seed >>> 0 || 1;
  for (let i = 0; i < bytes; i++) { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; b[i] = x & 255; }
  const head = kind === 'png' ? [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a] : [0xff, 0xd8, 0xff, 0xe0];
  b.set(head, 0);
  return b;
}
const dataUrl = (b, mime = 'image/png') => `data:${mime};base64,${Buffer.from(b).toString('base64')}`;
async function project(id, pictures = [], extra = {}) {
  const sources = {};
  for (const [i, p] of pictures.entries()) {
    const h = await sha(p);
    sources[`import-${h.slice(0, 10)}`] = { name: `art-${i}.png`, sha256: h, data: dataUrl(p), width: 64, height: 64 };
  }
  sources['art-0123456789'] = { name: 'repo.png', path: 'concept-art/sheets/example.png', sha256: 'e'.repeat(64) };
  sources['placeholder-a'] = { name: 'placeholder', status: 'placeholder', data: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg"/>' };
  const slots = Object.fromEntries(Object.keys(sources).map((k, i) => [`panel.${i}`, { source: k }]));
  return { format: 'wsh-studio-project', id, template: { id: 'synthetic-sheet', revision: 1 }, asset: { code: 'TST-001', title: 'Synthetic study' }, slots, sources, production: {}, ...extra };
}

test.before(async () => {
  signer = await crypto.subtle.generateKey({ name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['sign', 'verify']);
  jwk = await crypto.subtle.exportKey('jwk', signer.publicKey);
  globalThis.fetch = async (url, init) => {
    if (String(url) === `${TEAM}/cdn-cgi/access/certs`) return Response.json({ keys: [{ kty: 'RSA', kid: 'k1', alg: 'RS256', n: jwk.n, e: jwk.e }] });
    if (String(url).startsWith('data:')) return realFetch(url, init);
    throw Error(`unexpected outside request: ${url}`);
  };
  resetKeyCache();
});
test.after(() => { globalThis.fetch = realFetch; });

// ---------- who may reach what ----------

test('roles: a sign-in is the founder, a listed service token is an agent, anything else is locked', () => {
  const env = { STUDIO_AGENT_CLIENT_IDS: ` ${AGENT_ID}:Claude Code , codex.access:Codex` };
  assert.deepEqual(roleOf({ email: 'a@b.c', sub: 'x' }, env), { role: 'founder', label: 'founder' });
  assert.deepEqual(roleOf({}, env), { role: 'founder', label: 'founder' }, 'an Access token without a service-token name stays the founder, as before');
  assert.deepEqual(roleOf(AGENT, env), { role: 'agent', label: 'Claude Code' });
  assert.deepEqual(roleOf({ common_name: 'codex.access' }, env), { role: 'agent', label: 'Codex' });
  assert.equal(roleOf(STRANGER, env), null);
  assert.equal(roleOf({ common_name: '' }, env), null);
  assert.equal(roleOf({ common_name: AGENT_ID, email: 'x@y.z' }, env), null, 'a token claiming both is refused');
  assert.equal(roleOf(AGENT, {}), null, 'no agents are allowed until the list names one');
});

test('an agent reaches the workspace and nothing else; an unlisted service token reaches nothing', async () => {
  const env = makeEnv();
  const agent = via(env, AGENT, { browser: false }), stranger = via(env, STRANGER, { browser: false }), founder = via(env, FOUNDER);
  assert.equal((await agent(`${BASE}api/workspace/status`)).status, 200);
  const st = await (await agent(`${BASE}api/workspace/status`)).json();
  assert.equal(st.role, 'agent'); assert.equal(st.actor, 'Claude Code');
  for (const path of ['', 'index.html', 'src/app.js', 'api/sunburst/status']) {
    const r = await agent(BASE + path);
    assert.equal(r.status, 403, path); assert.equal((await r.json()).error, 'agent-scope');
  }
  for (const path of ['', 'api/workspace/status']) {
    const r = await stranger(BASE + path);
    assert.equal(r.status, 403); assert.match(await r.text(), /locked/);
  }
  assert.equal(await (await founder(BASE)).text(), 'studio file');
  assert.equal((await (await founder(`${BASE}api/workspace/status`)).json()).role, 'founder');
});

test('the workspace answers 503 when it is not switched on, and the rest of the Studio is unchanged', async () => {
  const env = makeEnv({ WORKSPACE_INDEX: null, WORKSPACE_SHARDS: null });
  env.WORKSPACE_INDEX = undefined; env.WORKSPACE_SHARDS = undefined;
  const r = await via(env, FOUNDER)(`${BASE}api/workspace/status`);
  assert.equal(r.status, 200); assert.equal((await r.json()).available, false, 'the start-up question gets a quiet answer');
  const p = await via(env, FOUNDER)(`${BASE}api/workspace/projects`);
  assert.equal(p.status, 503); assert.equal((await p.json()).error, 'unavailable');
  assert.equal(await (await via(env, FOUNDER)(BASE)).text(), 'studio file');
});

test('changes need the Studio request header and a same-origin browser', async () => {
  const env = makeEnv();
  const token = await sign(FOUNDER);
  const post = (headers) => worker.fetch(new Request(`${BASE}api/workspace/blobs/check`, { method: 'POST', headers: { 'Cf-Access-Jwt-Assertion': token, 'Content-Type': 'application/json', ...headers }, body: '{"items":[]}' }), env, {});
  assert.equal((await post({})).status, 403, 'no X-Studio-Request');
  assert.equal((await post({ 'X-Studio-Request': '1', Origin: 'https://evil.example' })).status, 403);
  assert.equal((await post({ 'X-Studio-Request': '1', 'Sec-Fetch-Site': 'cross-site' })).status, 403);
  assert.equal((await post({ 'X-Studio-Request': '1', Origin: ORIGIN, 'Sec-Fetch-Site': 'same-origin' })).status, 200);
  assert.equal((await post({ 'X-Studio-Request': '1' })).status, 200, 'a command-line client sends no Origin');
});

// ---------- pictures ----------

test('a picture of several parts round-trips byte for byte and is stored once', async () => {
  const env = makeEnv();
  const c = client(env, FOUNDER);
  const pic = picture(PART * 2 + 12345, 7);
  const h = await sha(pic);
  assert.equal(await c.ensureBlob(pic, 'image'), h);
  const meta = await c.call(`blobs/${h}`);
  assert.equal(meta.bytes, pic.length); assert.equal(meta.parts.length, 3); assert.equal(meta.mime, 'image/png');
  const back = await c.readBlob(h);
  assert.equal(Buffer.compare(Buffer.from(back.bytes), Buffer.from(pic)), 0);
  const before = (await c.status()).usedBytes;
  await c.ensureBlob(pic, 'image');
  assert.equal((await c.status()).usedBytes, before, 'a second upload of the same bytes stores nothing');
  assert.equal(env.WORKSPACE_SHARDS.objects.size, 1);
  assert.ok(env.WORKSPACE_SHARDS.objects.has(shardName(h)));
});

test('downloads are served as inert attachments that may be cached', async () => {
  const env = makeEnv();
  const c = client(env, FOUNDER);
  const pic = picture(5000, 3);
  const h = await c.ensureBlob(pic, 'image');
  const r = await via(env, FOUNDER)(`${BASE}api/workspace/blobs/${h}/0`);
  assert.equal(r.headers.get('content-type'), 'application/octet-stream');
  assert.equal(r.headers.get('content-disposition'), 'attachment');
  assert.match(r.headers.get('cache-control'), /immutable/);
  assert.equal(r.headers.get('x-content-type-options'), 'nosniff');
});

test('a damaged part is refused, and a blob whose bytes do not match its name is not kept', async () => {
  const env = makeEnv();
  const c = client(env, FOUNDER);
  const pic = picture(3000, 11);
  const h = await sha(pic);
  await c.call(`blobs/${h}/start`, { method: 'POST', body: { bytes: pic.length, kind: 'image', parts: [{ sha256: h, bytes: pic.length }] } });
  const bad = pic.slice(); bad[100] ^= 1;
  await assert.rejects(c.call(`blobs/${h}/0`, { method: 'PUT', body: bad }), (e) => e.code === 'part-checksum');
  // Lie about the whole: the part checks out, but the blob's name is someone else's checksum.
  const other = 'f'.repeat(64);
  await c.call(`blobs/${other}/start`, { method: 'POST', body: { bytes: pic.length, kind: 'image', parts: [{ sha256: h, bytes: pic.length }] } });
  await c.call(`blobs/${other}/0`, { method: 'PUT', body: pic });
  await assert.rejects(c.call(`blobs/${other}/finish`, { method: 'POST', body: {} }), (e) => e.code === 'rejected');
  await assert.rejects(c.call(`blobs/${other}`), (e) => e.status === 404);
});

test('only raster pictures become blobs: SVG and HTML are refused', async () => {
  const env = makeEnv();
  const c = client(env, FOUNDER);
  for (const text of ['<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>', '<!doctype html><script>alert(1)</script>']) {
    await assert.rejects(c.ensureBlob(new TextEncoder().encode(text), 'image'), (e) => e.code === 'rejected');
  }
  assert.equal(sniffRaster(picture(64, 1, 'jpeg')), 'image/jpeg');
  assert.equal(sniffRaster(new Uint8Array([0, 0, 0, 24, ...new TextEncoder().encode('ftypavif')])), 'image/avif');
  assert.equal((await c.status()).usedBytes, 0, 'refused bytes are released');
});

test('missing parts are named, and finishing waits for them', async () => {
  const env = makeEnv();
  const c = client(env, FOUNDER);
  const pic = picture(PART + 10, 5);
  const h = await sha(pic);
  const parts = await Promise.all(partsOf(pic.length).map(async (p) => ({ sha256: await sha(pic.subarray(p.start, p.end)), bytes: p.end - p.start })));
  await c.call(`blobs/${h}/start`, { method: 'POST', body: { bytes: pic.length, kind: 'image', parts } });
  await c.call(`blobs/${h}/0`, { method: 'PUT', body: pic.subarray(0, PART) });
  await assert.rejects(c.call(`blobs/${h}/finish`, { method: 'POST', body: {} }), (e) => e.code === 'incomplete' && e.body.missing[0] === 1);
  await c.call(`blobs/${h}/1`, { method: 'PUT', body: pic.subarray(PART) });
  assert.equal((await c.call(`blobs/${h}/finish`, { method: 'POST', body: {} })).complete, true);
});

test('sizes are enforced: parts, pictures, the workspace limit and an unfinished upload expiring', async () => {
  const env = makeEnv({ WORKSPACE_LIMIT_BYTES: String(3 * PART) });
  const c = client(env, FOUNDER);
  const big = await c.call(`blobs/${'a'.repeat(64)}/start`, { method: 'POST', body: { bytes: 65 * 1024 * 1024, kind: 'image', parts: [] } }).catch((e) => e);
  assert.equal(big.code, 'too-large');
  const r = await via(env, FOUNDER)(`${BASE}api/workspace/blobs/${'a'.repeat(64)}/0`, { method: 'PUT', body: new Uint8Array(PART + 1), headers: { 'X-Studio-Request': '1' } });
  assert.equal(r.status, 413);
  const a = picture(2 * PART, 21), b = picture(2 * PART, 22);
  const pa = await Promise.all(partsOf(a.length).map(async (p) => ({ sha256: await sha(a.subarray(p.start, p.end)), bytes: PART })));
  await c.call(`blobs/${await sha(a)}/start`, { method: 'POST', body: { bytes: a.length, kind: 'image', parts: pa } }); // reserved, never finished
  await assert.rejects(c.ensureBlob(b, 'image'), (e) => e.code === 'full' && /Nothing was stored/.test(e.message));
  // A day later the abandoned reservation is released, and the room is there again.
  const idx = env.WORKSPACE_INDEX.objects.get('index').storage;
  idx.map.set(`pend:${await sha(a)}`, Date.now() - 25 * 3600 * 1000);
  await c.ensureBlob(b, 'image');
  assert.equal((await c.status()).usedBytes, b.length);
});

// ---------- projects and revisions ----------

test('a project publishes, lists, and opens again identical to what was sent', async () => {
  const env = makeEnv();
  const c = client(env, FOUNDER);
  const pics = [picture(PART + 999, 31), picture(4096, 32)];
  const p = await project('TST-001-study', [...pics, pics[1]]);
  const res = await c.publish(p, { note: 'first' });
  assert.equal(res.revision.n, 1); assert.equal(res.project.title, 'TST-001 Synthetic study'); assert.equal(res.project.origin, 'founder');
  const list = await c.list();
  assert.deepEqual(list.projects.map((x) => x.id), ['TST-001-study']);
  const back = await c.fetchProject('TST-001-study');
  assert.deepEqual(back.project, p);
  const { manifest } = toManifest(p);
  assert.ok(!JSON.stringify(manifest).includes(dataUrl(pics[0]).slice(30, 90)), 'the manifest carries no picture bytes');
  assert.equal(Object.values(manifest.sources).filter((s) => s.stored === 'workspace').length, 2);
});

test('the same edit sent twice is applied once (request ids)', async () => {
  const env = makeEnv();
  const c = client(env, FOUNDER);
  const p = await project('TST-002', [picture(2000, 41)]);
  const first = await c.publish(p);
  const again = await c.publish(p);
  assert.deepEqual(again, first);
  assert.equal((await c.project('TST-002')).revisions.length, 1);
});

test('edits from a device that missed a newer revision are refused, never merged over it', async () => {
  const env = makeEnv();
  const ipad = client(env, FOUNDER), iphone = client(env, FOUNDER);
  const p = await project('TST-003', [picture(2000, 51)]);
  await ipad.publish(p);
  const onIpad = { ...p, asset: { ...p.asset, title: 'iPad wording' } };
  const onIphone = { ...p, asset: { ...p.asset, title: 'iPhone wording' } };
  assert.equal((await ipad.publish(onIpad, { parent: 1 })).revision.n, 2);
  const err = await iphone.publish(onIphone, { parent: 1 }).catch((e) => e);
  assert.equal(err.code, 'conflict'); assert.equal(err.body.head, 2);
  assert.equal((await ipad.fetchProject('TST-003')).project.asset.title, 'iPad wording');
  // A brand-new project under an id that already exists is a conflict too.
  assert.equal((await iphone.publish(onIphone, { parent: null }).catch((e) => e)).code, 'conflict');
});

test('history: every revision stays readable and an older one can be restored as the newest', async () => {
  const env = makeEnv();
  const c = client(env, FOUNDER);
  const p1 = await project('TST-004', [picture(3000, 61)]);
  const p2 = await project('TST-004', [picture(3000, 62)]);
  await c.publish(p1); await c.publish(p2, { parent: 1 });
  assert.deepEqual((await c.fetchProject('TST-004', { rev: 1 })).project, p1);
  const r = await c.restore('TST-004', 1, 2);
  assert.equal(r.revision.n, 3); assert.equal(r.revision.restoredFrom, 1);
  assert.deepEqual((await c.fetchProject('TST-004')).project, p1);
  assert.equal((await c.project('TST-004')).revisions.length, 3, 'restoring adds a revision; nothing is rewritten');
  assert.equal((await c.restore('TST-004', 2, 2).catch((e) => e)).code, 'conflict');
});

test('trash, restore from trash, and delete forever frees only bytes nothing else uses', async () => {
  const env = makeEnv();
  const c = client(env, FOUNDER);
  const shared = picture(4000, 71), own = picture(PART + 5, 72);
  await c.publish(await project('TST-005', [shared, own]));
  await c.publish(await project('TST-006', [shared]));
  await assert.rejects(c.purge('TST-005'), (e) => e.code === 'not-trashed');
  await c.trash('TST-005');
  assert.deepEqual((await c.list()).projects.map((x) => x.id), ['TST-006']);
  assert.deepEqual((await c.list(true)).projects.map((x) => x.id), ['TST-005']);
  assert.equal((await c.publish(await project('TST-005', [shared]), { parent: 1 }).catch((e) => e)).code, 'trashed');
  await c.trash('TST-005', false); await c.trash('TST-005');
  const used = (await c.status()).usedBytes;
  const gone = await c.purge('TST-005');
  assert.equal(gone.blobs, 2, 'its own picture and its manifest');
  assert.equal((await c.status()).usedBytes, used - gone.freedBytes);
  assert.ok(gone.freedBytes > own.length);
  const back = await c.fetchProject('TST-006');
  assert.equal(Object.values(back.project.sources).filter((s) => s.data?.startsWith('data:image/png')).length, 1, 'the shared picture survives');
  await assert.rejects(c.project('TST-005'), (e) => e.status === 404);
});

test('manifests are checked: ids, repository paths and embedded data', async () => {
  const p = await project('TST-007', [picture(100, 81)]);
  const { manifest } = toManifest(p);
  assert.deepEqual(manifestIssues(manifest, 'TST-007'), []);
  assert.match(manifestIssues(manifest, 'other').join(), /does not match/);
  assert.match(manifestIssues({ ...manifest, sources: { x: { path: '../../etc/passwd' } } }, 'TST-007').join(), /outside/);
  assert.match(manifestIssues({ ...manifest, sources: { x: { data: 'data:text/html,<script>' } } }, 'TST-007').join(), /embedded/);
  assert.throws(() => toManifest({ ...p, sources: { x: { name: 'lost.png' } } }), /cannot be shared/);
  // Through the server: an uploaded manifest that embeds a picture is refused.
  const env = makeEnv();
  const c = client(env, FOUNDER);
  const bad = { ...manifest, sources: { ...manifest.sources, evil: { name: 'x', data: 'data:image/png;base64,AAAA' } } };
  const msha = await c.ensureBlob(new TextEncoder().encode(JSON.stringify(bad)), 'manifest');
  const err = await c.call('projects/TST-007/revisions', { method: 'POST', body: { parent: null, manifest: msha, requestId: 'req-bad-manifest-1' } }).catch((e) => e);
  assert.equal(err.code, 'invalid');
  // And one whose pictures were never uploaded.
  const msha2 = await c.ensureBlob(new TextEncoder().encode(JSON.stringify(manifest)), 'manifest');
  assert.match((await c.call('projects/TST-007/revisions', { method: 'POST', body: { parent: null, manifest: msha2, requestId: 'req-bad-manifest-2' } }).catch((e) => e)).message, /not stored/);
});

// ---------- agents ----------

test('an agent delivers a new draft, which arrives marked as its work', async () => {
  const env = makeEnv();
  const agent = client(env, AGENT, { browser: false }), founder = client(env, FOUNDER);
  const p = await project('BOT-023-agent-r01', [picture(PART * 3, 91)], { agent: { actor: 'Claude Code', tool: 'studio-agent', composedAt: '2026-12-11T00:00:00Z' } });
  const res = await agent.publish(p, { note: 'composed from the supplied artwork' });
  assert.equal(res.project.origin, 'agent'); assert.equal(res.project.createdBy, 'Claude Code'); assert.equal(res.project.agent.tool, 'studio-agent');
  const opened = await founder.fetchProject('BOT-023-agent-r01');
  assert.deepEqual(opened.project, p);
  assert.equal(opened.revision.by, 'Claude Code');
});

test('an agent cannot change, restore, trash or delete an existing project', async () => {
  const env = makeEnv();
  const agent = client(env, AGENT, { browser: false }), founder = client(env, FOUNDER);
  const p = await project('TST-008', [picture(1000, 101)]);
  await founder.publish(p);
  assert.equal((await agent.publish({ ...p, asset: { ...p.asset, title: 'changed' } }, { parent: 1 }).catch((e) => e)).code, 'agent-new-only');
  for (const call of [() => agent.restore('TST-008', 1, 1), () => agent.trash('TST-008'), () => agent.purge('TST-008')]) {
    assert.equal((await call().catch((e) => e)).code, 'founder-only');
  }
  assert.equal((await founder.project('TST-008')).revisions.length, 1);
});

test('an agent cannot approve, lock or log a review, but may carry the founder\'s over unchanged from a named base', async () => {
  const env = makeEnv();
  const agent = client(env, AGENT, { browser: false }), founder = client(env, FOUNDER);
  const base = await project('TST-009', [picture(1000, 111)]);
  base.slots['panel.0'] = { ...base.slots['panel.0'], locked: true };
  base.production = { review: { 'panel.1': { status: 'approved', note: 'good', at: '2026-12-10T00:00:00Z', rev: 1, by: 'founder' } }, reviewLog: [{ slot: 'panel.1', status: 'approved', at: '2026-12-10T00:00:00Z' }] };
  await founder.publish(base);

  const fresh = await project('TST-010', [picture(1000, 112)]);
  const selfApproved = { ...fresh, production: { review: { 'panel.0': { status: 'approved', at: 'x', by: 'founder' } } } };
  assert.equal((await agent.publish(selfApproved).catch((e) => e)).code, 'agent-protected');
  const selfLocked = { ...fresh, slots: { ...fresh.slots, 'panel.0': { ...fresh.slots['panel.0'], locked: true } } };
  assert.equal((await agent.publish(selfLocked).catch((e) => e)).code, 'agent-protected');

  // Continuing the founder's sheet as a new draft: carried over exactly, it is accepted...
  const cont = { ...base, id: 'TST-009-agent-r02', sources: { ...base.sources }, slots: { ...base.slots, 'panel.2': { source: 'art-0123456789' } } };
  assert.equal((await agent.publish(cont, { base: { id: 'TST-009', rev: 1 } })).revision.n, 1);
  // ...without naming the base, or with a review altered, or a reviewed panel changed, it is not.
  assert.equal((await agent.publish({ ...cont, id: 'TST-009-agent-r03' }).catch((e) => e)).code, 'agent-protected');
  const altered = { ...cont, id: 'TST-009-agent-r04', production: { ...base.production, review: { 'panel.1': { ...base.production.review['panel.1'], note: 'even better' } } } };
  assert.equal((await agent.publish(altered, { base: { id: 'TST-009', rev: 1 } }).catch((e) => e)).code, 'agent-protected');
  const moved = { ...cont, id: 'TST-009-agent-r05', slots: { ...cont.slots, 'panel.1': { source: 'placeholder-a' } } };
  assert.match((await agent.publish(moved, { base: { id: 'TST-009', rev: 1 } }).catch((e) => e)).message, /changed although the founder reviewed it/);
  assert.deepEqual(agentViolations(cont, base), []);
});

test('the founder may publish reviews and locks', async () => {
  const env = makeEnv();
  const c = client(env, FOUNDER);
  const p = await project('TST-011', [picture(1000, 121)]);
  p.production = { review: { 'panel.0': { status: 'approved', at: 'now', by: 'founder' } }, reviewLog: [{ slot: 'panel.0' }] };
  p.slots['panel.1'].locked = true;
  await c.publish(p);
  assert.deepEqual((await c.fetchProject('TST-011')).project, p);
});

test('fromManifest refuses to invent a missing picture', async () => {
  const p = await project('TST-012', [picture(100, 131)]);
  const { manifest } = toManifest(p);
  await assert.rejects(fromManifest(manifest, async () => { throw Error('missing'); }), /missing/);
});
