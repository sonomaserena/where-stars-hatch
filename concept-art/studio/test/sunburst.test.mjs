// Sunburst (M5): cost estimate, request construction, the budget ledger and the Worker routes, with the
// OpenAI API mocked. No test sends anything to OpenAI or spends credit: fetch is replaced for every call.
import test from 'node:test';
import assert from 'node:assert/strict';
import worker, { resetKeyCache } from '../deploy/worker.js';
import { SunburstLedger, scrub, usageFromBody, buildUpstream, parseSubmission } from '../deploy/sunburst.js';
import { estimate, costOfUsage, calibrate, checkSize, sizeOptions, defaultSize, remaining, QUALITY, COMPLEXITY, DEFAULTS, MODEL } from '../src/sunburst-cost.js';

const TEAM = 'https://example-team.cloudflareaccess.com';
const AUD = 'a'.repeat(64);
const KEY = 'sk-proj-TESTKEY-not-real-0123456789abcdef';
const BASE = 'https://studio.example/concept-art/studio/api/sunburst/';
const b64u = (buf) => Buffer.from(buf).toString('base64url');
const now = () => Math.floor(Date.now() / 1000);
let signer, jwk;

// A Durable Object namespace backed by an in-memory key-value store (the same API the SQLite-backed object offers).
function fakeNamespace() {
  const map = new Map();
  const storage = {
    get: async (k) => structuredClone(map.get(k)), put: async (k, v) => { map.set(k, structuredClone(v)); }, delete: async (k) => map.delete(k),
    list: async ({ prefix }) => new Map([...map].filter(([k]) => k.startsWith(prefix)).map(([k, v]) => [k, structuredClone(v)])),
  };
  const obj = new SunburstLedger({ storage });
  return { map, idFromName: () => 'id', get: () => ({ fetch: (url, init) => obj.fetch(new Request(url, init)) }) };
}
async function token() {
  const h = b64u(JSON.stringify({ alg: 'RS256', kid: 'k1' })), p = b64u(JSON.stringify({ iss: TEAM, aud: [AUD], iat: now(), nbf: now(), exp: now() + 3600 }));
  const sig = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', signer.privateKey, new TextEncoder().encode(`${h}.${p}`));
  return `${h}.${p}.${b64u(sig)}`;
}

// OpenAI stand-in: records every call, answers with whatever the test queued.
const calls = [];
let answer = null;
const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGP4z8DwHwAFAAH/iZk9HQAAAABJRU5ErkJggg==', 'base64');
const USAGE = { input_tokens: 9000, input_tokens_details: { image_tokens: 6000, text_tokens: 3000 }, output_tokens: 9000, output_tokens_details: { image_tokens: 9000, text_tokens: 0 }, total_tokens: 18000 };
const okAnswer = () => Response.json({ created: 1, background: 'opaque', data: [{ b64_json: png.toString('base64') }], model: MODEL, output_format: 'png', quality: 'high', size: '2048x1152', usage: USAGE },
  { headers: { 'x-request-id': 'req_test_1' } });

test.before(async () => {
  signer = await crypto.subtle.generateKey({ name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['sign', 'verify']);
  jwk = await crypto.subtle.exportKey('jwk', signer.publicKey);
  globalThis.fetch = async (url, init = {}) => {
    if (String(url) === `${TEAM}/cdn-cgi/access/certs`) return Response.json({ keys: [{ kty: 'RSA', kid: 'k1', alg: 'RS256', n: jwk.n, e: jwk.e }] });
    assert.match(String(url), /^https:\/\/api\.openai\.com\/v1\/images\/(generations|edits)$/);
    calls.push({ url: String(url), init });
    const a = answer;
    if (typeof a === 'function') return a(url, init);
    return a ?? okAnswer();
  };
  resetKeyCache();
});

const makeEnv = (over = {}) => ({ TEAM_DOMAIN: TEAM, POLICY_AUD: AUD, OPENAI_API_KEY: KEY, SUNBURST_BUDGET_USD: '2.00', SUNBURST_LEDGER: fakeNamespace(),
  ASSETS: { fetch: async (r) => new URL(r.url).pathname.endsWith('/library/production.json') ? Response.json({ holds: HOLDS }) : new Response('studio file') }, ...over });
const HOLDS = [{ id: 'test-hold', title: 'A synthetic hold', codes: ['HLD-001'] }];
const waits = [];
const ctx = { waitUntil: (p) => waits.push(p) };
const seen = []; // every response body and header text, checked for the key at the end
async function call(env, path, { method = 'GET', body, headers = {}, auth = true, studio = true } = {}) {
  const h = { ...(auth ? { 'Cf-Access-Jwt-Assertion': await token() } : {}), ...(studio && method === 'POST' ? { 'X-Studio-Request': '1' } : {}), ...headers };
  const res = await worker.fetch(new Request(BASE + path, { method, body, headers: h }), env, ctx);
  const text = await res.text();
  seen.push(text, JSON.stringify([...res.headers]));
  let json = null; try { json = JSON.parse(text); } catch { /* not JSON */ }
  return { status: res.status, text, json, headers: res.headers };
}
const PROMPT = 'Create a production concept sheet for T03 Orchard Apple Tree.';
const est = (images = 0, over = {}) => estimate({ quality: 'high', size: '2048x1152', promptChars: PROMPT.length, images, ...over }).usd;
function submission({ key = crypto.randomUUID(), mode = 'generate', images = 0, confirmedUsd, meta = {}, ...over } = {}) {
  const form = new FormData();
  form.append('request', JSON.stringify({ key, mode, prompt: PROMPT, quality: 'high', complexity: 'high', size: '2048x1152', confirmedUsd: confirmedUsd ?? est(images, over),
    meta: { asset: 'T03', assignment: 'T03-species-turnaround', plan: 'T03-species-turnaround-r01', planApproved: true, ...meta }, ...over }));
  for (let i = 0; i < images; i++) form.append('image', new File([png], `ref-${i}.png`, { type: 'image/png' }));
  return { form, key };
}
const submit = (env, s, extra = {}) => call(env, 'submit', { method: 'POST', body: s.form, ...extra });

// ---------- estimate and cost ----------

test('defaults and labels follow the brief', () => {
  assert.deepEqual(QUALITY.map((q) => q.label), ['Low', 'Medium', 'High', 'Extra High', 'Maximum']);
  assert.deepEqual(QUALITY.map((q) => q.value), ['low', 'medium', 'high', 'xhigh', 'max']);
  assert.deepEqual(COMPLEXITY.map((q) => q.label), ['Low', 'Medium', 'High']);
  assert.deepEqual(DEFAULTS, { quality: 'high', complexity: 'high', size: '2048x1152', output_format: 'png', n: 1 });
  assert.equal(defaultSize(16 / 9), '2048x1152');
  assert.equal(defaultSize(1.5), '2048x1360', 'a 3:2 sheet gets a template-shaped size');
  assert.equal(sizeOptions(1.5)[1][0], '2048x1152', 'and 2048 × 1152 stays on offer');
  for (const [v] of sizeOptions(1.5)) assert.equal(checkSize(v), null, v);
  assert.match(checkSize('2050x1152'), /multiples of 16/);
  assert.match(checkSize('4096x1024'), /3840/);
  assert.match(checkSize('512x512'), /pixels/);
});

test('the estimate covers text, reference images and output, and rises with quality and size', () => {
  const base = estimate({ quality: 'high', size: '2048x1152', promptChars: 10000, images: 0 });
  const refs = estimate({ quality: 'high', size: '2048x1152', promptChars: 10000, images: 4 });
  assert.ok(base.parts.text > 0 && base.parts.output > 0 && base.parts.references === 0);
  assert.ok(refs.parts.references > 0 && refs.usd > base.usd);
  const order = QUALITY.map((q) => estimate({ quality: q.value, size: '2048x1152' }).usd);
  assert.deepEqual([...order].sort((a, b) => a - b), order);
  assert.ok(estimate({ size: '1024x1024' }).usd < estimate({ size: '2048x1152' }).usd);
  // The High estimate is an upper bound on the published rate for the same area (with headroom).
  assert.ok(base.parts.output >= (4160 * (2048 * 1152) / (1024 * 1024)) * 30 / 1e6);
  assert.equal(remaining(2, 0.5, 0.25, 0.4).generations, 3);
  assert.equal(remaining(2, 2.1, 0, 0.4).usd, 0);
});

test('actual cost comes from returned usage, and measured usage calibrates later estimates', () => {
  assert.equal(costOfUsage(USAGE), Math.ceil((3000 * 5 + 6000 * 8 + 9000 * 30) / 1e6 * 10000) / 10000);
  assert.equal(costOfUsage(null), null);
  const cal = calibrate([{ status: 'charged', usage: USAGE, size: '2048x1152', quality: 'high', images: 2, promptChars: 9000 }, { status: 'released', usage: USAGE, size: '2048x1152', quality: 'high' }]);
  assert.equal(cal.samples, 1);
  assert.equal(cal.imageInPerImage, 3000);
  const measured = estimate({ quality: 'high', size: '2048x1152', promptChars: 9000, images: 2 }, cal);
  assert.equal(measured.basis, 'measured');
  assert.ok(measured.usd >= costOfUsage(USAGE), 'a measured estimate never falls below what the same request actually cost');
});

test('request construction: JSON for text only, multipart with image[] for references and edits', async () => {
  const req = { prompt: 'p', quality: 'xhigh', complexity: 'medium', size: '2048x1360' };
  const a = buildUpstream(req, [], KEY);
  assert.equal(a.url, 'https://api.openai.com/v1/images/generations');
  assert.deepEqual(JSON.parse(a.init.body), { model: 'gpt-image-2.6-sunburst', prompt: 'p', n: 1, size: '2048x1360', quality: 'xhigh', complexity: 'medium', output_format: 'png' });
  assert.equal(a.init.headers.Authorization, `Bearer ${KEY}`);
  const b = buildUpstream(req, [new File([png], 'artwork.png', { type: 'image/png' }), new File([png], 'r.jpg', { type: 'image/jpeg' })], KEY);
  assert.equal(b.url, 'https://api.openai.com/v1/images/edits');
  assert.equal(b.init.body.getAll('image[]').length, 2);
  assert.equal(b.init.body.getAll('image[]')[0].name, 'artwork.png', 'the artwork to edit goes first');
  assert.equal(b.init.body.get('model'), 'gpt-image-2.6-sunburst');
  assert.equal(b.init.body.get('quality'), 'xhigh');
  assert.equal(b.init.body.get('output_format'), 'png');
});

test('submissions are validated before anything is reserved', () => {
  const ok = { key: 'abcdefgh-1', mode: 'generate', prompt: 'x', quality: 'high', complexity: 'high', size: '2048x1152', confirmedUsd: 0.5, meta: { planApproved: true } };
  assert.equal(parseSubmission(ok, []).error, undefined);
  assert.match(parseSubmission({ ...ok, quality: 'ultra' }, []).error, /quality/);
  assert.match(parseSubmission({ ...ok, size: '2049x1152' }, []).error, /16/);
  assert.match(parseSubmission({ ...ok, prompt: 'x'.repeat(32001) }, []).error, /32,000/);
  assert.match(parseSubmission({ ...ok, mode: 'edit' }, []).error, /artwork to edit/);
  assert.match(parseSubmission({ ...ok, meta: {} }, []).error, /approved concept plan/);
  const held = parseSubmission({ ...ok, meta: { planApproved: true, assignment: 'HLD-001-sheet' } }, [], HOLDS);
  assert.equal(held.status, 423);
  assert.equal(parseSubmission({ ...ok, meta: { planApproved: true, assignment: 'BRD-001-wordmark' } }, [], HOLDS).error, undefined, 'released holds do not block');
  assert.match(parseSubmission(ok, [new File(['x'], 'a.gif', { type: 'image/gif' })]).error, /PNG, JPEG or WebP/);
});

test('scrub removes anything shaped like a key', () => {
  const s = scrub(`Incorrect API key provided: ${KEY}. Also sk-abc****wxyz and Bearer ${KEY}`, KEY);
  assert.ok(!s.includes(KEY) && !/sk-[A-Za-z0-9]/.test(s));
  assert.deepEqual(usageFromBody(new TextEncoder().encode(JSON.stringify({ data: [{ b64_json: 'A'.repeat(50000) }], usage: USAGE }))), USAGE);
  assert.deepEqual(usageFromBody(new TextEncoder().encode(JSON.stringify({ usage: USAGE, data: [{ b64_json: 'A'.repeat(50000) }] }))), USAGE);
});

// ---------- routes ----------

test('Access protects every Sunburst route; nothing reaches OpenAI without it', async () => {
  const env = makeEnv();
  const before = calls.length;
  for (const [path, method] of [['status', 'GET'], ['submit', 'POST'], ['settings', 'POST'], ['result/abcdefgh-1', 'GET']]) {
    const r = await call(env, path, { method, auth: false, body: method === 'POST' ? submission().form : undefined });
    assert.equal(r.status, 403, path);
    assert.match(r.text, /locked/);
  }
  assert.equal(calls.length, before);
});

test('POSTs need the Studio header and a same-origin page', async () => {
  const env = makeEnv();
  assert.equal((await call(env, 'settings', { method: 'POST', body: '{"enabled":false}', studio: false })).status, 403);
  assert.equal((await call(env, 'settings', { method: 'POST', body: '{"enabled":false}', headers: { 'Sec-Fetch-Site': 'cross-site' } })).status, 403);
  assert.equal((await call(env, 'settings', { method: 'POST', body: '{"enabled":false}', headers: { Origin: 'https://evil.example' } })).status, 403);
  assert.equal((await call(env, 'settings', { method: 'POST', body: '{"enabled":false}', headers: { 'Sec-Fetch-Site': 'same-origin', Origin: 'https://studio.example' } })).status, 200);
});

test('the rest of the Studio stays read-only, and other api paths do not exist', async () => {
  const env = makeEnv();
  const t = await token();
  const post = await worker.fetch(new Request('https://studio.example/concept-art/studio/index.html', { method: 'POST', headers: { 'Cf-Access-Jwt-Assertion': t } }), env, ctx);
  assert.equal(post.status, 405);
  const other = await worker.fetch(new Request('https://studio.example/concept-art/studio/api/other', { headers: { 'Cf-Access-Jwt-Assertion': t } }), env, ctx);
  assert.equal(other.status, 404);
  assert.equal((await call(env, 'nothing-here')).status, 405);
});

test('without the key the Studio reports Sunburst unavailable and makes no request', async () => {
  const env = makeEnv({ OPENAI_API_KEY: undefined });
  const before = calls.length;
  const s = await call(env, 'status');
  assert.equal(s.status, 200);
  assert.equal(s.json.configured, false);
  assert.equal((await submit(env, submission())).status, 503);
  const noLedger = await call(makeEnv({ SUNBURST_LEDGER: undefined }), 'status');
  assert.equal(noLedger.json.configured, false);
  assert.equal(calls.length, before);
});

test('a generation: reserve, one request, settle from usage, keep the result, forget it on acknowledgement', async () => {
  const env = makeEnv();
  const s0 = await call(env, 'status');
  assert.deepEqual([s0.json.configured, s0.json.enabled, s0.json.budgetUsd, s0.json.spentUsd], [true, true, 2, 0]);
  const before = calls.length;
  const s = submission();
  const r = await submit(env, s);
  assert.equal(r.status, 200);
  assert.equal(calls.length, before + 1);
  assert.equal(calls.at(-1).url, 'https://api.openai.com/v1/images/generations');
  assert.equal(r.json.data[0].b64_json, png.toString('base64'));
  const ledger = JSON.parse(r.headers.get('x-sunburst-ledger'));
  assert.equal(ledger.actualUsd, costOfUsage(USAGE));
  assert.equal(ledger.requestId, 'req_test_1');
  const s1 = (await call(env, 'status')).json;
  const e = s1.entries.find((x) => x.key === s.key);
  assert.equal(e.status, 'charged');
  assert.equal(s1.spentUsd, costOfUsage(USAGE));
  assert.equal(s1.calibration.samples, 1);
  const kept = await call(env, `result/${s.key}`);
  assert.equal(kept.status, 200);
  assert.equal(kept.json.data[0].b64_json, png.toString('base64'));
  assert.equal((await call(env, `result/${s.key}/ack`, { method: 'POST' })).status, 200);
  assert.equal((await call(env, `result/${s.key}`)).status, 404);
});

test('references and edits go to the edits endpoint as image[] files', async () => {
  const env = makeEnv();
  const r = await submit(env, submission({ images: 3 }));
  assert.equal(r.status, 200);
  assert.equal(calls.at(-1).url, 'https://api.openai.com/v1/images/edits');
  assert.equal(calls.at(-1).init.body.getAll('image[]').length, 3);
  const e = await submit(env, submission({ mode: 'edit', images: 1 }));
  assert.equal(e.status, 200);
  assert.equal(calls.at(-1).init.body.get('prompt'), PROMPT);
});

test('a repeated request key is refused and never sent twice', async () => {
  const env = makeEnv();
  const s = submission();
  assert.equal((await submit(env, s)).status, 200);
  const before = calls.length;
  const again = submission({ key: s.key });
  const r = await submit(env, again);
  assert.equal(r.status, 409);
  assert.equal(r.json.error, 'duplicate');
  assert.equal(calls.length, before);
});

test('only one request runs at a time', async () => {
  const env = makeEnv();
  let release;
  answer = () => new Promise((ok) => { release = () => ok(okAnswer()); });
  const first = submit(env, submission());
  await new Promise((r) => setTimeout(r, 30));
  const before = calls.length;
  const second = await submit(env, submission());
  assert.equal(second.status, 409);
  assert.equal(second.json.error, 'busy');
  assert.equal(calls.length, before);
  release();
  assert.equal((await first).status, 200);
  answer = null;
  const s = (await call(env, 'status')).json;
  assert.equal(s.inFlight, null);
  assert.equal(s.reservedUsd, 0);
});

test('the budget is checked against the reserved estimate before sending', async () => {
  const env = makeEnv({ SUNBURST_BUDGET_USD: '0.30' });
  const before = calls.length;
  const r = await submit(env, submission({ images: 4 }));
  assert.equal(r.status, 402);
  assert.equal(r.json.error, 'budget');
  assert.equal(calls.length, before);
});

test('a stale confirmation is refused when the server estimate is higher', async () => {
  const env = makeEnv();
  const before = calls.length;
  const r = await submit(env, submission({ confirmedUsd: 0.01 }));
  assert.equal(r.status, 409);
  assert.equal(r.json.error, 'estimate-changed');
  assert.ok(r.json.estimateUsd > 0.01);
  assert.equal(calls.length, before);
});

test('refusals release the reservation; the key never comes back to the browser', async () => {
  const env = makeEnv();
  answer = () => Response.json({ error: { message: `Incorrect API key provided: ${KEY}.`, type: 'invalid_request_error', code: 'invalid_api_key' } }, { status: 401 });
  const r = await submit(env, submission());
  assert.equal(r.status, 422);
  assert.match(r.json.plain, /did not accept the Studio's key/);
  assert.ok(!r.text.includes(KEY) && !r.text.includes('TESTKEY'));
  answer = () => Response.json({ error: { message: 'You exceeded your current quota, please check your plan and billing details.', type: 'insufficient_quota', code: 'insufficient_quota' } }, { status: 429 });
  const q = await submit(env, submission());
  assert.match(q.json.plain, /no usable credit/);
  answer = null;
  const s = (await call(env, 'status')).json;
  assert.equal(s.spentUsd, 0);
  assert.ok(s.entries.every((e) => e.status === 'released'));
});

test('server errors, timeouts and dropped connections are counted at the estimate until reconciled; nothing retries', async () => {
  const env = makeEnv();
  const before = calls.length;
  answer = () => new Response('upstream exploded', { status: 500 });
  const a = submission();
  const r = await submit(env, a);
  assert.equal(r.status, 502);
  assert.equal(r.json.error, 'unconfirmed');
  answer = () => { throw new TypeError('network down'); };
  const n = await submit(env, submission());
  assert.equal(n.json.error, 'unconfirmed');
  answer = null;
  assert.equal(calls.length, before + 2, 'one request each, no automatic retry');
  let s = (await call(env, 'status')).json;
  assert.equal(s.spentUsd, Math.round(est() * 2 * 10000) / 10000);
  const rec = await call(env, 'reconcile', { method: 'POST', body: JSON.stringify({ key: a.key, actualUsd: 0 }) });
  assert.equal(rec.json.ok, true);
  s = (await call(env, 'status')).json;
  assert.equal(s.spentUsd, est());
  const charged = (await call(env, 'reconcile', { method: 'POST', body: JSON.stringify({ key: s.entries.find((e) => e.status === 'charged')?.key ?? 'nope-nope', actualUsd: 0 }) })).json;
  assert.equal(charged.ok, false, 'only unconfirmed entries can be reconciled');
});

test('a reservation with no answer becomes unconfirmed and frees the lock', async () => {
  const env = makeEnv();
  const ns = env.SUNBURST_LEDGER;
  await ns.get().fetch('https://ledger/reserve', { method: 'POST', body: JSON.stringify({ budget: 2, entry: { key: 'stale-entry-1', estimateUsd: 0.4, size: '2048x1152', quality: 'high', images: 0, promptChars: 10 } }) });
  assert.equal((await call(env, 'status')).json.inFlight, 'stale-entry-1');
  const e = ns.map.get('e:stale-entry-1');
  e.createdAt = new Date(Date.now() - 7 * 60 * 1000).toISOString();
  const s = (await call(env, 'status')).json;
  assert.equal(s.inFlight, null);
  assert.equal(s.entries[0].status, 'unconfirmed');
  assert.equal(s.spentUsd, 0.4);
});

test('turning Sunburst off stops requests and keeps the ledger; the hold and the plan gate are enforced', async () => {
  const env = makeEnv();
  assert.equal((await submit(env, submission())).status, 200);
  const off = await call(env, 'settings', { method: 'POST', body: JSON.stringify({ enabled: false }) });
  assert.equal(off.json.enabled, false);
  const before = calls.length;
  const r = await submit(env, submission());
  assert.equal(r.status, 409);
  assert.equal(r.json.error, 'disabled');
  assert.equal((await call(env, 'status')).json.entries.length, 1, 'history kept while off');
  await call(env, 'settings', { method: 'POST', body: JSON.stringify({ enabled: true }) });
  assert.equal((await submit(env, submission({ meta: { assignment: 'HLD-001-sheet' } }))).status, 423);
  // Holds are read from the published index on every request; if they cannot be read, nothing is sent.
  const blind = makeEnv({ SUNBURST_LEDGER: env.SUNBURST_LEDGER, ASSETS: { fetch: async () => new Response('missing', { status: 404 }) } });
  const r503 = await submit(blind, submission());
  assert.equal(r503.status, 503);
  assert.equal(r503.json.error, 'holds-unavailable');
  assert.equal((await submit(env, submission({ meta: { planApproved: false } }))).status, 409);
  assert.equal((await submit(env, submission({ size: '2000x1000' }))).status, 400);
  assert.equal(calls.length, before);
});

test('the OpenAI key never appears in anything sent back', async () => {
  await Promise.allSettled(waits);
  for (const t of seen) { assert.ok(!t.includes(KEY), 'key leaked'); assert.ok(!t.includes('TESTKEY'), 'key fragment leaked'); }
  assert.ok(seen.length > 40);
});
