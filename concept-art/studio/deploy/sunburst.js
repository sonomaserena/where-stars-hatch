// Sunburst, the optional paid image provider (M5, D-036). Server side only: the browser never sees the
// OpenAI key, and every route here runs after the Access check in worker.js, on the same address.
//
//   GET  api/sunburst/status          budget, ledger, calibration, whether the provider is configured and on
//   POST api/sunburst/settings        { enabled } turns Sunburst on or off for every device
//   POST api/sunburst/submit          multipart: request (JSON) + image files; one paid request, after a reservation
//   GET  api/sunburst/result/<key>    the stored response of a finished request (recovery after a dropped page)
//   POST api/sunburst/result/<key>/ack   forget the stored response once the Studio has kept the image
//   POST api/sunburst/reconcile       { key, actualUsd } settle an unconfirmed entry from the OpenAI usage page
//
// The ledger is one SQLite-backed Durable Object (free plan): an atomic reservation before any request,
// one request in flight, idempotency keys, settlement from the usage the API returns, and conservative
// handling of anything ambiguous (charged at the estimate until reconciled). No automatic retries.
import { MODEL, QUALITY, COMPLEXITY, checkSize, estimate, costOfUsage, calibrate, remaining } from '../src/sunburst-cost.js';
import { holdFor } from '../src/holds.js';

const API = '/concept-art/studio/api/sunburst/';
const OPENAI = 'https://api.openai.com/v1/images/';
const STALE_MS = 6 * 60 * 1000; // a reservation still pending after this is treated as unconfirmed
const UPSTREAM_TIMEOUT_MS = 5 * 60 * 1000;
const CHUNK = 1024 * 1024; // stored responses are split under the 2 MB per-value storage limit
const MAX_IMAGE = 20 * 1024 * 1024;
const IMAGE_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp']);
const PRODUCTION_INDEX = '/concept-art/studio/library/production.json'; // published founder holds (from holds.json)

const NO_STORE = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'X-Robots-Tag': 'noindex, nofollow', 'Referrer-Policy': 'no-referrer' };
const reply = (body, status = 200, extra = {}) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', ...NO_STORE, ...extra } });

// Remove anything that could be a key from text that came back from OpenAI.
export function scrub(text, key) {
  let s = String(text ?? '').slice(0, 600);
  if (key) s = s.split(key).join('[key]');
  return s.replace(/sk-[A-Za-z0-9_*.\-]{3,}/g, '[key]').replace(/Bearer\s+\S+/gi, 'Bearer [key]');
}

// The usage object from the head or tail of a (large) JSON response, without parsing the whole image.
export function usageFromBody(bytes) {
  const dec = new TextDecoder();
  const pieces = [dec.decode(bytes.subarray(Math.max(0, bytes.length - 16384))), dec.decode(bytes.subarray(0, Math.min(bytes.length, 16384)))];
  for (const text of pieces) {
    const at = text.lastIndexOf('"usage"');
    if (at < 0) continue;
    const start = text.indexOf('{', at);
    if (start < 0) continue;
    let depth = 0;
    for (let i = start; i < text.length; i++) {
      if (text[i] === '{') depth++;
      else if (text[i] === '}' && --depth === 0) { try { return JSON.parse(text.slice(start, i + 1)); } catch { break; } }
    }
  }
  return null;
}

const ledgerStub = (env) => env.SUNBURST_LEDGER.get(env.SUNBURST_LEDGER.idFromName('studio'));
async function ledger(env, op, body, { raw = false } = {}) {
  const res = await ledgerStub(env).fetch(`https://ledger/${op}`, { method: 'POST', body: raw ? body : JSON.stringify(body ?? {}) });
  if (op === 'get-result') return res;
  return res.json();
}
const budgetOf = (env) => { const b = Number(env.SUNBURST_BUDGET_USD ?? '2.00'); return Number.isFinite(b) && b >= 0 ? b : 0; };
const configured = (env) => !!(env.OPENAI_API_KEY && env.SUNBURST_LEDGER);

function sameOrigin(request, url) {
  if (request.headers.get('X-Studio-Request') !== '1') return false;
  const site = request.headers.get('Sec-Fetch-Site');
  if (site && site !== 'same-origin') return false;
  const origin = request.headers.get('Origin');
  return !origin || origin === url.origin;
}

// Describe an OpenAI error for the founder; never includes the key.
function upstreamError(status, body, key) {
  let e = {};
  try { e = JSON.parse(body).error ?? {}; } catch { /* not JSON */ }
  const code = String(e.code ?? e.type ?? '');
  const message = scrub(e.message ?? body, key);
  const plain = code === 'insufficient_quota' || /quota|billing|credit/i.test(message) ? 'OpenAI reports the account has no usable credit. Nothing was charged for this request.'
    : status === 401 ? 'OpenAI did not accept the Studio\'s key. Check the OPENAI_API_KEY secret on the Worker. Nothing was charged.'
    : status === 429 ? 'OpenAI is limiting requests right now. Nothing was charged; try again later yourself (the Studio never retries on its own).'
    : /safety|moderation|content/i.test(code + message) ? 'OpenAI declined the prompt or a reference under its content rules. Nothing was charged.'
    : status >= 500 ? 'OpenAI had a server error. It may or may not have charged, so the Studio counts the estimate until you reconcile it.'
    : 'OpenAI refused the request. Nothing was charged.';
  return { code: code || `http-${status}`, message, plain };
}

export async function handleSunburst(request, env, ctx, url) {
  const path = url.pathname.slice(API.length);
  const budget = budgetOf(env);
  if (request.method === 'GET' && path === 'status') {
    if (!configured(env)) return reply({ configured: false, enabled: false, model: MODEL, reason: env.SUNBURST_LEDGER ? 'no-key' : 'no-ledger' });
    const s = await ledger(env, 'status', { budget });
    return reply({ configured: true, model: MODEL, ...s });
  }
  if (request.method === 'GET' && path.startsWith('result/')) {
    if (!env.SUNBURST_LEDGER) return reply({ error: 'not-found' }, 404);
    const res = await ledger(env, 'get-result', { key: path.slice(7) });
    return new Response(res.body, { status: res.status, headers: { 'Content-Type': 'application/json; charset=utf-8', ...NO_STORE } });
  }
  if (request.method !== 'POST') return reply({ error: 'method' }, 405, { Allow: 'GET, POST' });
  if (!sameOrigin(request, url)) return reply({ error: 'forbidden' }, 403);
  if (!env.SUNBURST_LEDGER) return reply({ error: 'not-configured', plain: 'Sunburst is not set up on this Studio.' }, 503);
  if (path === 'settings') {
    const body = await request.json().catch(() => ({}));
    if (typeof body.enabled !== 'boolean') return reply({ error: 'bad-request' }, 400);
    return reply(await ledger(env, 'settings', { enabled: body.enabled, budget }));
  }
  if (/^result\/[A-Za-z0-9-]{8,64}\/ack$/.test(path)) return reply(await ledger(env, 'drop-result', { key: path.split('/')[1] }));
  if (path === 'reconcile') {
    const body = await request.json().catch(() => ({}));
    return reply(await ledger(env, 'reconcile', body), 200);
  }
  if (path === 'submit') return submit(request, env, ctx, budget);
  return reply({ error: 'not-found' }, 404);
}

// The register assignment a published plan belongs to, from the production index's links (G5), or null.
export function planAssignment(links, planId) {
  if (!links || !planId) return null;
  for (const [assignment, l] of Object.entries(links)) if ((l?.plans ?? []).some((p) => p.id === planId)) return assignment;
  return null;
}

// Validate the founder's confirmed request. Returns { req, images } or { error }. links, when given, is the
// published production index's plan links: a plan published for another assignment is refused (G5).
export function parseSubmission(req, images, holds = [], links = null) {
  if (!req || typeof req !== 'object') return { error: 'The request is missing.' };
  if (!/^[A-Za-z0-9-]{8,64}$/.test(req.key ?? '')) return { error: 'The request key is missing.' };
  if (!['generate', 'edit'].includes(req.mode)) return { error: 'Unknown mode.' };
  if (typeof req.prompt !== 'string' || !req.prompt.trim() || req.prompt.length > 32000) return { error: 'The prompt must be 1 to 32,000 characters.' };
  if (!QUALITY.some((q) => q.value === req.quality)) return { error: 'Unknown quality.' };
  if (!COMPLEXITY.some((c) => c.value === req.complexity)) return { error: 'Unknown complexity.' };
  const sizeErr = checkSize(req.size);
  if (sizeErr) return { error: sizeErr };
  if (!(typeof req.confirmedUsd === 'number' && req.confirmedUsd > 0)) return { error: 'The confirmed estimate is missing.' };
  if (images.length > 16) return { error: 'At most 16 images.' };
  for (const f of images) {
    if (!(f && typeof f.arrayBuffer === 'function')) return { error: 'An image is unreadable.' };
    if (!IMAGE_TYPES.has(f.type)) return { error: 'Images must be PNG, JPEG or WebP.' };
    if (f.size > MAX_IMAGE) return { error: 'Each image must be under 20 MB.' };
  }
  if (req.mode === 'edit' && !images.length) return { error: 'Editing needs the artwork to edit.' };
  const meta = req.meta ?? {};
  const hold = holdFor(holds, meta.asset, meta.assignment);
  if (hold) return { error: `${hold.title} is on a founder hold. Nothing is generated until the founder releases it.`, status: 423 };
  if (meta.planApproved !== true) return { error: 'Generation waits for an approved concept plan.', status: 409 };
  const owner = planAssignment(links, meta.plan);
  if (owner && meta.assignment && owner !== meta.assignment) return { error: `Plan ${meta.plan} belongs to ${owner}, not ${meta.assignment}. Link this sheet's own plan.`, status: 409 };
  const short = (v) => String(v ?? '').slice(0, 120);
  return { req: { ...req, meta: { asset: short(meta.asset), assignment: short(meta.assignment), plan: short(meta.plan), target: short(meta.target), project: short(meta.project) } } };
}

// The request sent to OpenAI: JSON for a text-only generation, multipart when images go with it.
export function buildUpstream(req, images, apiKey) {
  const fields = { model: MODEL, prompt: req.prompt, n: 1, size: req.size, quality: req.quality, complexity: req.complexity, output_format: 'png' };
  const headers = { Authorization: `Bearer ${apiKey}` };
  if (!images.length) {
    return { url: OPENAI + 'generations', init: { method: 'POST', headers: { ...headers, 'Content-Type': 'application/json' }, body: JSON.stringify(fields) } };
  }
  const form = new FormData();
  for (const [k, v] of Object.entries(fields)) form.append(k, String(v));
  images.forEach((f, i) => form.append('image[]', f, f.name || `image-${i + 1}.${f.type.split('/')[1]}`));
  return { url: OPENAI + 'edits', init: { method: 'POST', headers, body: form } };
}

async function readAll(body) {
  const reader = body.getReader();
  const parts = [];
  let n = 0;
  for (;;) { const { done, value } = await reader.read(); if (done) break; parts.push(value); n += value.length; }
  const out = new Uint8Array(n);
  let o = 0;
  for (const p of parts) { out.set(p, o); o += p.length; }
  return out;
}

async function submit(request, env, ctx, budget) {
  if (!env.OPENAI_API_KEY) return reply({ error: 'no-key', plain: 'Sunburst has no OpenAI key on this Studio, so nothing was sent.' }, 503);
  let form;
  try { form = await request.formData(); } catch { return reply({ error: 'bad-request', plain: 'The request could not be read.' }, 400); }
  let raw;
  try { raw = JSON.parse(String(form.get('request') ?? '')); } catch { raw = null; }
  const images = form.getAll('image');
  // Holds are read from the Studio's own published index on every request; if they cannot be read, nothing is sent.
  let holds, links = null;
  try {
    const r = await env.ASSETS.fetch(new Request(new URL(PRODUCTION_INDEX, request.url)));
    const index = r.ok ? await r.json() : null;
    holds = index?.holds ?? null;
    links = index?.links ?? null;
  } catch { holds = null; }
  if (!Array.isArray(holds)) return reply({ error: 'holds-unavailable', plain: 'The Studio could not read its founder holds, so nothing was sent.' }, 503);
  const parsed = parseSubmission(raw, images, holds, links);
  if (parsed.error) return reply({ error: 'invalid', plain: parsed.error }, parsed.status ?? 400);
  const req = parsed.req;
  const status = await ledger(env, 'status', { budget });
  if (!status.enabled) return reply({ error: 'disabled', plain: 'Sunburst is turned off. Nothing was sent.' }, 409);
  const est = estimate({ quality: req.quality, size: req.size, promptChars: req.prompt.length, images: images.length }, status.calibration);
  if (est.usd > req.confirmedUsd + 0.00005) return reply({ error: 'estimate-changed', estimateUsd: est.usd, plain: 'The estimate changed. Review it and confirm again.' }, 409);
  const entry = { key: req.key, mode: req.mode, quality: req.quality, complexity: req.complexity, size: req.size, images: images.length,
    promptChars: req.prompt.length, estimateUsd: est.usd, basis: est.basis, ...req.meta };
  const r = await ledger(env, 'reserve', { budget, entry });
  if (!r.ok) return reply({ error: r.error, plain: r.plain, ...(r.entry ? { entry: r.entry } : {}) }, r.error === 'budget' ? 402 : 409);

  // From here on the request may cost money. Keep working if the page goes away (up to the platform's grace).
  const work = (async () => {
    const up = buildUpstream(req, images, env.OPENAI_API_KEY);
    let res;
    try {
      res = await fetch(up.url, { ...up.init, signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS) });
    } catch (e) {
      const s = await ledger(env, 'settle', { key: req.key, status: 'unconfirmed', error: e?.name === 'TimeoutError' ? 'timeout' : 'network' });
      return reply({ error: 'unconfirmed', plain: 'The connection to OpenAI failed or timed out. It may still have charged, so the estimate stays counted until you reconcile it.', entry: s.entry }, 502);
    }
    const requestId = res.headers.get('x-request-id') ?? '';
    if (!res.ok) {
      const text = await res.text().catch(() => '');
      const err = upstreamError(res.status, text, env.OPENAI_API_KEY);
      const ambiguous = res.status >= 500 || res.status === 408;
      const s = await ledger(env, 'settle', { key: req.key, status: ambiguous ? 'unconfirmed' : 'released', error: `${res.status} ${err.code}`, requestId });
      return reply({ error: ambiguous ? 'unconfirmed' : 'upstream', status: res.status, code: err.code, message: err.message, plain: err.plain, entry: s.entry }, ambiguous ? 502 : 422);
    }
    let bytes;
    try { bytes = await readAll(res.body); } catch {
      const s = await ledger(env, 'settle', { key: req.key, status: 'unconfirmed', error: 'response cut off', requestId });
      return reply({ error: 'unconfirmed', plain: 'The picture started arriving but was cut off. The estimate stays counted until you reconcile it.', entry: s.entry }, 502);
    }
    const usage = usageFromBody(bytes);
    const actual = costOfUsage(usage);
    // Keep the paid result first, so a dropped page can recover it, then settle the cost.
    for (let i = 0, n = Math.ceil(bytes.length / CHUNK); i < n; i++) {
      await ledgerStub(env).fetch(`https://ledger/put-result?key=${req.key}&i=${i}&n=${n}`, { method: 'POST', body: bytes.slice(i * CHUNK, (i + 1) * CHUNK) });
    }
    const s = await ledger(env, 'settle', { key: req.key, status: 'charged', actualUsd: actual, usage, requestId, bytes: bytes.length });
    return new Response(bytes, { status: 200, headers: { 'Content-Type': 'application/json; charset=utf-8', ...NO_STORE,
      'X-Sunburst-Key': req.key, 'X-Sunburst-Ledger': JSON.stringify({ estimateUsd: est.usd, actualUsd: actual, status: s.entry?.status ?? 'charged', requestId }) } });
  })();
  ctx?.waitUntil?.(work.catch(() => {}));
  return work;
}

// ---------- the ledger (Durable Object, SQLite-backed, key-value API) ----------

const ACTIVE = new Set(['pending']);
const costOf = (e) => (e.status === 'charged' ? (e.actualUsd ?? e.estimateUsd) : e.status === 'unconfirmed' ? (e.reconciledUsd ?? e.estimateUsd) : 0);

export class SunburstLedger {
  constructor(ctx) { this.storage = ctx.storage; }

  async entries() {
    const list = [...(await this.storage.list({ prefix: 'e:' })).values()];
    const now = Date.now();
    for (const e of list) {
      if (ACTIVE.has(e.status) && now - Date.parse(e.createdAt) > STALE_MS) {
        e.status = 'unconfirmed'; e.error = e.error ?? 'no answer recorded'; e.settledAt = new Date(now).toISOString();
        await this.storage.put('e:' + e.key, e);
      }
    }
    return list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  async summary(budget) {
    const list = await this.entries();
    const cfg = (await this.storage.get('cfg')) ?? { enabled: true };
    const spent = list.reduce((t, e) => t + costOf(e), 0);
    const reserved = list.filter((e) => ACTIVE.has(e.status)).reduce((t, e) => t + e.estimateUsd, 0);
    const calibration = calibrate(list);
    return { enabled: cfg.enabled !== false, budgetUsd: budget, spentUsd: Math.round(spent * 10000) / 10000, reservedUsd: Math.round(reserved * 10000) / 10000,
      remainingUsd: remaining(budget, spent, reserved, 1).usd, inFlight: list.find((e) => ACTIVE.has(e.status))?.key ?? null,
      calibration, entries: list.slice(0, 60).map(({ usage, ...e }) => ({ ...e, usage: usage ?? null })) };
  }

  async fetch(request) {
    const url = new URL(request.url);
    const op = url.pathname.slice(1);
    if (op === 'put-result') {
      const key = url.searchParams.get('key'), i = Number(url.searchParams.get('i')), n = Number(url.searchParams.get('n'));
      await this.storage.put(`r:${key}:${i}`, new Uint8Array(await request.arrayBuffer()));
      if (i === n - 1) await this.storage.put(`rm:${key}`, { chunks: n, at: new Date().toISOString() });
      return Response.json({ ok: true });
    }
    const b = await request.json().catch(() => ({}));
    if (op === 'status') return Response.json(await this.summary(b.budget));
    if (op === 'settings') { await this.storage.put('cfg', { enabled: !!b.enabled }); return Response.json(await this.summary(b.budget)); }
    if (op === 'reserve') {
      const e = b.entry;
      const s = await this.summary(b.budget); // also expires stale reservations
      if (!s.enabled) return Response.json({ ok: false, error: 'disabled', plain: 'Sunburst is turned off.' });
      const existing = await this.storage.get('e:' + e.key);
      if (existing) return Response.json({ ok: false, error: 'duplicate', plain: 'This request was already sent once; it is not sent again.', entry: existing });
      if (s.inFlight) return Response.json({ ok: false, error: 'busy', plain: 'Another Sunburst request is still running. Wait for it to finish.' });
      if (s.spentUsd + s.reservedUsd + e.estimateUsd > b.budget + 1e-9) {
        return Response.json({ ok: false, error: 'budget', plain: `This needs up to $${e.estimateUsd.toFixed(2)} and the Studio budget has $${s.remainingUsd.toFixed(2)} left.` });
      }
      const entry = { ...e, status: 'pending', createdAt: new Date().toISOString() };
      await this.storage.put('e:' + e.key, entry);
      return Response.json({ ok: true, entry });
    }
    if (op === 'settle') {
      const e = await this.storage.get('e:' + b.key);
      if (!e) return Response.json({ ok: false, error: 'unknown' });
      // An entry already marked unconfirmed by the stale check can still be settled by the real answer.
      if (e.status !== 'pending' && e.status !== 'unconfirmed') return Response.json({ ok: false, error: 'settled', entry: e });
      const next = { ...e, status: b.status, settledAt: new Date().toISOString(), actualUsd: b.actualUsd ?? null, usage: b.usage ?? null,
        requestId: b.requestId ?? e.requestId ?? '', error: b.error ?? null, resultBytes: b.bytes ?? null };
      await this.storage.put('e:' + b.key, next);
      return Response.json({ ok: true, entry: next });
    }
    if (op === 'reconcile') {
      const e = await this.storage.get('e:' + b.key);
      const amount = Number(b.actualUsd);
      if (!e || e.status !== 'unconfirmed' || !Number.isFinite(amount) || amount < 0 || amount > 50) return Response.json({ ok: false, error: 'not-reconcilable' });
      const next = { ...e, reconciledUsd: Math.round(amount * 10000) / 10000, reconciledAt: new Date().toISOString(), reconcileNote: String(b.note ?? '').slice(0, 200) };
      await this.storage.put('e:' + b.key, next);
      return Response.json({ ok: true, entry: next });
    }
    if (op === 'get-result') {
      const m = await this.storage.get(`rm:${b.key}`);
      if (!m) return new Response(JSON.stringify({ error: 'not-found' }), { status: 404 });
      const parts = [];
      for (let i = 0; i < m.chunks; i++) parts.push(await this.storage.get(`r:${b.key}:${i}`));
      return new Response(new Blob(parts), { status: 200 });
    }
    if (op === 'drop-result') {
      const m = await this.storage.get(`rm:${b.key}`);
      if (m) for (let i = 0; i < m.chunks; i++) await this.storage.delete(`r:${b.key}:${i}`);
      await this.storage.delete(`rm:${b.key}`);
      return Response.json({ ok: true });
    }
    return new Response('unknown', { status: 404 });
  }
}
