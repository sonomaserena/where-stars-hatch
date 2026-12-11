// The shared workspace (M6 Stage 2, D-042): the founder's drafts and the pictures in them, kept privately behind
// the same Access check as everything else, so a sheet started on the iPad opens on the iPhone and a draft an
// agent composed appears in Projects. Every route here runs after worker.js has verified the Access JWT and
// decided who is asking: the founder (an Access sign-in) or an allowed agent (an Access service token).
//
//   GET  api/workspace/status                    who is asking, storage used and the limit
//   GET  api/workspace/projects[?trash=1]        shared projects, newest first
//   GET  api/workspace/projects/<id>             one project with its full revision history
//   POST api/workspace/projects/<id>/revisions   { parent, manifest, requestId, note?, base? } add a revision
//   POST api/workspace/projects/<id>/restore     { rev, parent, requestId } an older revision becomes the newest (founder)
//   POST api/workspace/projects/<id>/trash       { trashed } move to or out of the shared trash (founder)
//   POST api/workspace/projects/<id>/purge       delete a trashed project and the bytes nothing else uses (founder)
//   POST api/workspace/blobs/check               { items: [sha256] } which pictures the server does not hold yet
//   POST api/workspace/blobs/<sha>/start         { bytes, kind, parts: [{ sha256, bytes }] } reserve room for one
//   PUT  api/workspace/blobs/<sha>/<i>           one part (at most 1 MiB), checked against its own SHA-256
//   POST api/workspace/blobs/<sha>/finish        the whole blob is checked against its SHA-256 and its type
//   GET  api/workspace/blobs/<sha>               a stored blob's size, type and parts
//   GET  api/workspace/blobs/<sha>/<i>[?count=n] up to eight parts, concatenated
//
// Storage is SQLite-backed Durable Objects, available on the Workers Free plan: one index (projects, revisions,
// blob records, quota, receipts) and sixteen shards holding picture bytes by the first hex digit of their hash,
// because a free-plan object holds at most 1 GB. WORKSPACE_LIMIT_BYTES caps the whole workspace (default 4 GB,
// inside the free plan's 5 GB). Nothing here is metered beyond the free allowances, and nothing is ever
// overwritten: a revision is immutable, a project's head moves only from the revision a writer last saw, and a
// writer who saw an older one gets a conflict instead of replacing newer work.
import { PART, IMAGE_MAX, MANIFEST_MAX, SHA_RE, ID_RE, sniffRaster, manifestIssues, agentViolations, protectedState, summaryOf, blobShas, hex } from '../src/workspace-core.js';

export const API = '/concept-art/studio/api/workspace/';
const DEFAULT_LIMIT = 4_000_000_000;
const SHARD_MAX = 950_000_000; // under the free plan's 1 GB per object
const PENDING_TTL_MS = 24 * 3600 * 1000;
const READ_MAX_PARTS = 8;
const REQ_RE = /^[A-Za-z0-9_-]{8,100}$/;
const NO_STORE = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'X-Robots-Tag': 'noindex, nofollow', 'Referrer-Policy': 'no-referrer' };
const reply = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', ...NO_STORE } });
const fail = (status, error, plain) => reply({ error, plain }, status);

function sameOrigin(request, url) {
  if (request.headers.get('X-Studio-Request') !== '1') return false;
  const site = request.headers.get('Sec-Fetch-Site');
  if (site && site !== 'same-origin') return false;
  const origin = request.headers.get('Origin');
  return !origin || origin === url.origin;
}

const indexOf = (env) => env.WORKSPACE_INDEX.get(env.WORKSPACE_INDEX.idFromName('index'));
export const shardName = (sha) => 'shard-' + sha[0];
const shardOf = (env, sha) => env.WORKSPACE_SHARDS.get(env.WORKSPACE_SHARDS.idFromName(shardName(sha)));
async function ask(stub, op, body, who) {
  const res = await stub.fetch(`https://workspace/${op}`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Actor': JSON.stringify(who ?? null) }, body: JSON.stringify(body ?? {}) });
  return res;
}
const relay = async (res) => reply(await res.json(), res.status);

export async function handleWorkspace(request, env, ctx, url, who) {
  if (!env.WORKSPACE_INDEX || !env.WORKSPACE_SHARDS) {
    // Not switched on: the Studio's start-up question gets a plain answer, everything else a refusal.
    if (request.method === 'GET' && url.pathname === API + 'status') return reply({ available: false, role: who.role });
    return fail(503, 'unavailable', 'The shared workspace is not switched on for this Studio.');
  }
  const m = request.method;
  if (m !== 'GET' && m !== 'HEAD' && !sameOrigin(request, url)) return fail(403, 'forbidden', 'This request did not come from the Studio itself, so it was refused.');
  const parts = url.pathname.slice(API.length).split('/').map(decodeURIComponent);
  const index = indexOf(env);
  const founder = who.role === 'founder';
  const [a, b, c] = parts;

  if (m === 'GET' && a === 'status' && parts.length === 1) return relay(await ask(index, 'status', { limit: limitOf(env) }, who));
  if (a === 'projects') {
    if (m === 'GET' && parts.length === 1) return relay(await ask(index, 'list', { trash: url.searchParams.get('trash') === '1' }, who));
    if (!ID_RE.test(b ?? '')) return fail(400, 'bad-id', 'That is not a project id.');
    if (m === 'GET' && parts.length === 2) return relay(await ask(index, 'project', { id: b }, who));
    if (m === 'POST' && parts.length === 3) {
      const body = await request.json().catch(() => null);
      if (!body || typeof body !== 'object') return fail(400, 'bad-request', 'The request was not readable.');
      if (c === 'revisions') return relay(await ask(index, 'commit', { ...body, id: b, limit: limitOf(env) }, who));
      if (!founder) return fail(403, 'founder-only', 'Only the founder can restore, trash or delete shared projects.');
      if (c === 'restore') return relay(await ask(index, 'restore', { ...body, id: b }, who));
      if (c === 'trash') return relay(await ask(index, 'trash', { ...body, id: b }, who));
      if (c === 'purge') return relay(await ask(index, 'purge', { id: b }, who));
    }
  }
  if (a === 'blobs') {
    if (m === 'POST' && b === 'check' && parts.length === 2) {
      const body = await request.json().catch(() => null);
      return relay(await ask(index, 'check', { items: body?.items }, who));
    }
    if (!SHA_RE.test(b ?? '')) return fail(400, 'bad-sha', 'That is not a SHA-256 checksum.');
    if (m === 'GET' && parts.length === 2) return relay(await ask(index, 'blob', { sha: b }, who));
    if (m === 'POST' && parts.length === 3 && c === 'start') {
      const body = await request.json().catch(() => null);
      return relay(await ask(index, 'start', { ...body, sha: b, limit: limitOf(env) }, who));
    }
    if (m === 'POST' && parts.length === 3 && c === 'finish') return relay(await ask(index, 'finish', { sha: b }, who));
    if (parts.length === 3 && /^\d{1,5}$/.test(c)) {
      const i = Number(c);
      if (m === 'PUT') {
        const len = Number(request.headers.get('Content-Length'));
        if (!(len > 0 && len <= PART)) return fail(413, 'part-size', `A part must be between 1 byte and ${PART} bytes, with its length stated.`);
        const ok = await ask(index, 'may-put', { sha: b, index: i }, who);
        if (ok.status !== 200) return relay(ok);
        const { expect } = await ok.json();
        const res = await shardOf(env, b).fetch(`https://workspace/put?sha=${b}&i=${i}&expect=${expect}`, { method: 'POST', body: request.body, headers: { 'Content-Length': String(len) } });
        return relay(res);
      }
      if (m === 'GET') {
        const count = Math.min(READ_MAX_PARTS, Math.max(1, Number(url.searchParams.get('count') ?? 1) || 1));
        const res = await shardOf(env, b).fetch(`https://workspace/read?sha=${b}&i=${i}&count=${count}`, { method: 'POST' });
        if (res.status !== 200) return relay(res);
        return new Response(res.body, { status: 200, headers: { 'Content-Type': 'application/octet-stream', 'Content-Disposition': 'attachment', 'Cache-Control': 'private, max-age=31536000, immutable',
          'X-Content-Type-Options': 'nosniff', 'X-Robots-Tag': 'noindex, nofollow', 'X-Parts': res.headers.get('X-Parts') ?? '' } });
      }
    }
  }
  return fail(404, 'not-found', 'No such workspace request.');
}
const limitOf = (env) => { const n = Number(env.WORKSPACE_LIMIT_BYTES); return Number.isFinite(n) && n > 0 ? Math.min(n, DEFAULT_LIMIT) : DEFAULT_LIMIT; };

// ---------- the index ----------

const pad = (n) => String(n).padStart(6, '0');
const out = (body, status = 200) => Response.json(body, { status });
const no = (status, error, plain, extra = {}) => out({ error, plain, ...extra }, status);

export class WorkspaceIndex {
  constructor(ctx, env) { this.storage = ctx.storage; this.env = env; }

  async stats() { return (await this.storage.get('stats')) ?? { used: 0, blobs: 0, shards: {} }; }
  async putStats(s) { await this.storage.put('stats', s); }

  async fetch(request) {
    const op = new URL(request.url).pathname.slice(1);
    const who = JSON.parse(request.headers.get('X-Actor') || 'null');
    if (!who || !['founder', 'agent'].includes(who.role)) return no(403, 'locked', 'Not signed in.');
    const b = await request.json().catch(() => ({}));
    try {
      if (op === 'status') return out(await this.status(b, who));
      if (op === 'list') return out(await this.list(b));
      if (op === 'project') return this.project(b.id);
      if (op === 'check') return this.check(b.items);
      if (op === 'blob') return this.blob(b.sha);
      if (op === 'start') return this.start(b, who);
      if (op === 'may-put') return this.mayPut(b);
      if (op === 'finish') return this.finish(b.sha);
      if (op === 'commit') return this.commit(b, who);
      if (op === 'restore') return this.restore(b, who);
      if (op === 'trash') return this.trash(b, who);
      if (op === 'purge') return this.purge(b.id);
      return no(404, 'not-found', 'No such operation.');
    } catch (e) {
      if (/SQLITE_FULL|disk is full/i.test(String(e?.message))) return no(507, 'full', 'The shared workspace storage is full. Nothing was changed; delete trashed projects to make room.');
      throw e;
    }
  }

  async status({ limit }, who) {
    await this.expirePending();
    const s = await this.stats();
    const projects = [...(await this.storage.list({ prefix: 'p:' })).values()];
    return { available: true, role: who.role, actor: who.label ?? null, usedBytes: s.used, limitBytes: limit, blobs: s.blobs, projects: projects.filter((p) => !p.trashed).length, trashed: projects.filter((p) => p.trashed).length, partBytes: PART };
  }

  async list({ trash }) {
    const all = [...(await this.storage.list({ prefix: 'p:' })).values()];
    return { projects: all.filter((p) => !!p.trashed === !!trash).sort((x, y) => y.headAt.localeCompare(x.headAt)) };
  }

  async project(id) {
    const p = await this.storage.get('p:' + id);
    if (!p) return no(404, 'unknown-project', 'There is no shared project with that id.');
    const revisions = [...(await this.storage.list({ prefix: `r:${id}:` })).values()].sort((x, y) => y.n - x.n);
    return out({ project: p, revisions });
  }

  async check(items) {
    if (!Array.isArray(items) || items.length > 2000 || !items.every((x) => SHA_RE.test(x))) return no(400, 'bad-request', 'Send a list of SHA-256 checksums.');
    const missing = [];
    for (const sha of items) { const r = await this.storage.get('b:' + sha); if (r?.state !== 'complete') missing.push(sha); }
    return out({ missing });
  }

  async blob(sha) {
    const r = await this.storage.get('b:' + sha);
    if (r?.state !== 'complete') return no(404, 'unknown-blob', 'That picture is not stored in the shared workspace.');
    const { by, ...meta } = r;
    return out(meta);
  }

  async start(b, who) {
    const { sha, bytes, kind, parts, limit } = b;
    if (!['image', 'manifest'].includes(kind)) return no(400, 'bad-kind', 'A blob is a picture or a project manifest.');
    const max = kind === 'image' ? IMAGE_MAX : MANIFEST_MAX;
    if (!Number.isInteger(bytes) || bytes < 1 || bytes > max) return no(413, 'too-large', `This ${kind === 'image' ? 'picture' : 'project'} is ${(bytes / 1e6).toFixed(1)} MB; the most the workspace keeps in one is ${max / 1048576} MB.`);
    const expected = Math.ceil(bytes / PART);
    if (!Array.isArray(parts) || parts.length !== expected || !parts.every((p, i) => SHA_RE.test(p?.sha256 ?? '') && p.bytes === (i < expected - 1 ? PART : bytes - PART * (expected - 1)))) {
      return no(400, 'bad-parts', 'The part list does not match the blob size.');
    }
    const existing = await this.storage.get('b:' + sha);
    if (existing?.state === 'complete') return out({ complete: true });
    if (existing) {
      if (existing.bytes !== bytes || JSON.stringify(existing.parts) !== JSON.stringify(parts.map((p) => ({ sha256: p.sha256, bytes: p.bytes })))) return no(409, 'part-mismatch', 'Another upload of this picture is in progress with different parts.');
      return out({ complete: false, resumed: true });
    }
    let s = await this.stats();
    const shard = shardName(sha);
    const room = () => s.used + bytes <= limit && (s.shards[shard] ?? 0) + bytes <= SHARD_MAX;
    if (!room()) { await this.expirePending(); s = await this.stats(); }
    if (!room()) return no(507, 'full', `The shared workspace has ${((limit - s.used) / 1e6).toFixed(0)} MB left, not enough for this ${(bytes / 1e6).toFixed(1)} MB ${kind === 'image' ? 'picture' : 'project'}. Nothing was stored. Delete trashed projects to make room.`);
    s.used += bytes; s.shards[shard] = (s.shards[shard] ?? 0) + bytes;
    await this.storage.put('b:' + sha, { sha256: sha, bytes, kind, parts: parts.map((p) => ({ sha256: p.sha256, bytes: p.bytes })), state: 'pending', at: new Date().toISOString(), by: who.label ?? who.role });
    await this.storage.put('pend:' + sha, Date.now());
    await this.putStats(s);
    return out({ complete: false });
  }

  async mayPut({ sha, index }) {
    const r = await this.storage.get('b:' + sha);
    if (!r) return no(409, 'not-started', 'Start the upload of this picture first.');
    if (r.state === 'complete') return no(409, 'complete', 'This picture is already stored.');
    if (!(index >= 0 && index < r.parts.length)) return no(400, 'bad-part', 'There is no such part.');
    return out({ expect: r.parts[index].sha256 });
  }

  async finish(sha) {
    const r = await this.storage.get('b:' + sha);
    if (!r) return no(409, 'not-started', 'Start the upload of this picture first.');
    if (r.state === 'complete') return out({ complete: true, mime: r.mime });
    if (r.state === 'sealing') return no(409, 'busy', 'This picture is being checked; try again in a moment.');
    await this.storage.put('b:' + sha, { ...r, state: 'sealing' });
    let res;
    try { res = await (await shardOf(this.env, sha).fetch('https://workspace/seal', { method: 'POST', body: JSON.stringify({ sha, parts: r.parts, kind: r.kind, bytes: r.bytes }) })).json(); }
    catch (e) { await this.storage.put('b:' + sha, r); throw e; }
    if (res.missing) { await this.storage.put('b:' + sha, r); return no(409, 'incomplete', `Parts still missing: ${res.missing.join(', ')}.`, { missing: res.missing }); }
    if (!res.ok) { await this.dropBlob(r); return no(422, 'rejected', res.plain ?? 'The stored bytes did not match their checksum; nothing was kept.'); }
    await this.storage.put('b:' + sha, { ...r, state: 'complete', mime: res.mime, completedAt: new Date().toISOString() });
    await this.storage.delete('pend:' + sha);
    const s = await this.stats(); s.blobs += 1; await this.putStats(s);
    return out({ complete: true, mime: res.mime });
  }

  async dropBlob(r) {
    await shardOf(this.env, r.sha256).fetch('https://workspace/drop', { method: 'POST', body: JSON.stringify({ sha: r.sha256, parts: r.parts.length }) });
    await this.storage.delete('b:' + r.sha256);
    await this.storage.delete('pend:' + r.sha256);
    const s = await this.stats();
    s.used = Math.max(0, s.used - r.bytes);
    const k = shardName(r.sha256); s.shards[k] = Math.max(0, (s.shards[k] ?? 0) - r.bytes);
    if (r.state === 'complete') s.blobs = Math.max(0, s.blobs - 1);
    await this.putStats(s);
  }

  async expirePending() {
    const now = Date.now();
    for (const [k, at] of await this.storage.list({ prefix: 'pend:' })) {
      if (now - at < PENDING_TTL_MS) continue;
      const r = await this.storage.get('b:' + k.slice(5));
      if (r && r.state !== 'complete') await this.dropBlob(r); else await this.storage.delete(k);
    }
  }

  async readManifest(sha) {
    const r = await this.storage.get('b:' + sha);
    if (r?.state !== 'complete' || r.kind !== 'manifest') return null;
    const res = await shardOf(this.env, sha).fetch(`https://workspace/read?sha=${sha}&i=0&count=${r.parts.length}&all=1`, { method: 'POST' });
    if (res.status !== 200) return null;
    try { return JSON.parse(new TextDecoder().decode(await res.arrayBuffer())); } catch { return null; }
  }

  async receipt(requestId) { return requestId ? this.storage.get('q:' + requestId) : null; }
  async answer(requestId, body, status = 200) { await this.storage.put('q:' + requestId, { body, status, at: new Date().toISOString() }); return out(body, status); }

  // Add a revision. parent is the revision number the writer last saw (null for a new project).
  async commit(b, who) {
    const { id, parent = null, manifest, requestId, note = '', base = null } = b;
    if (!REQ_RE.test(requestId ?? '')) return no(400, 'bad-request', 'A request id is required, so a repeated request is never applied twice.');
    const seen = await this.receipt(requestId);
    if (seen) return out(seen.body, seen.status);
    if (!SHA_RE.test(manifest ?? '')) return no(400, 'bad-request', 'Name the project manifest by its checksum.');
    const existing = await this.storage.get('p:' + id);
    if (who.role === 'agent' && existing) return no(403, 'agent-new-only', 'An agent delivers new drafts only; it cannot change a project that already exists. Publish under a new project id.');
    const m = await this.readManifest(manifest);
    if (!m) return no(409, 'manifest-missing', 'Upload the project manifest before committing it.');
    const issues = manifestIssues(m, id);
    for (const sha of blobShas(m)) { const r = await this.storage.get('b:' + sha); if (r?.state !== 'complete' || r.kind !== 'image') issues.push(`picture ${sha.slice(0, 12)} is not stored`); }
    if (issues.length) return no(422, 'invalid', `The project was not accepted: ${issues.slice(0, 6).join('; ')}.`, { issues });
    if (who.role === 'agent') {
      const ps = protectedState(m);
      const carries = Object.keys(ps.review).length || Object.keys(ps.locked).length || ps.reviewLog.length;
      let baseManifest = null;
      if (carries) {
        if (!base?.id || !Number.isInteger(base.rev)) return no(403, 'agent-protected', 'This draft carries reviews or locks. An agent may only carry them over unchanged from a shared project revision it names as its base.');
        const br = await this.storage.get(`r:${base.id}:${pad(base.rev)}`);
        baseManifest = br ? await this.readManifest(br.manifest) : null;
        if (!baseManifest) return no(409, 'unknown-base', `The base ${base.id} revision ${base.rev} is not in the shared workspace.`);
      }
      const v = agentViolations(m, baseManifest);
      if (v.length) return no(403, 'agent-protected', `An agent cannot set reviews or locks: ${v.slice(0, 4).join('; ')}.`, { issues: v });
    }
    const bytes = await this.bytesOf(m, manifest);
    // From here to the writes there is no outside call, so no other request can move the head in between.
    const again = await this.receipt(requestId);
    if (again) return out(again.body, again.status);
    const p = await this.storage.get('p:' + id);
    if (who.role === 'agent' && p) return no(403, 'agent-new-only', 'An agent delivers new drafts only.');
    const head = p?.head ?? null;
    if (parent !== head) {
      if (p == null) return no(409, 'unknown-project', 'This project is not in the shared workspace any more.', { head: null });
      return no(409, 'conflict', `This sheet changed elsewhere: the shared copy is at revision ${head}, and these edits were made on revision ${parent}. Nothing was overwritten.`, { head, headAt: p.headAt, headBy: p.headBy });
    }
    if (p?.trashed) return no(409, 'trashed', 'This project is in the shared trash. Restore it first.');
    const n = (head ?? 0) + 1, at = new Date().toISOString();
    const rev = { n, parent: head, manifest, at, by: who.label ?? who.role, role: who.role, note: String(note).slice(0, 300), blobs: blobShas(m), bytes, ...(base ? { base } : {}) };
    const meta = { ...(p ?? { id, origin: who.role, createdBy: who.label ?? who.role, createdAt: at, trashed: false, derivedFrom: m.agent?.derivedFrom ?? null }), ...summaryOf(m),
      head: n, headAt: at, headBy: rev.by, headRole: who.role, manifest, bytes };
    await this.storage.put(`r:${id}:${pad(n)}`, rev);
    await this.storage.put('p:' + id, meta);
    return this.answer(requestId, { ok: true, project: meta, revision: rev });
  }

  async bytesOf(m, manifest) {
    let t = (await this.storage.get('b:' + manifest))?.bytes ?? 0;
    for (const sha of blobShas(m)) t += (await this.storage.get('b:' + sha))?.bytes ?? 0;
    return t;
  }

  async restore({ id, rev, parent, requestId }, who) {
    if (!REQ_RE.test(requestId ?? '')) return no(400, 'bad-request', 'A request id is required.');
    const seen = await this.receipt(requestId);
    if (seen) return out(seen.body, seen.status);
    if (!Number.isInteger(rev)) return no(400, 'bad-request', 'Name the revision to restore.');
    const old = await this.storage.get(`r:${id}:${pad(rev)}`);
    if (!old) return no(404, 'unknown-revision', 'There is no such revision.');
    const m = await this.readManifest(old.manifest);
    // No outside call from here to the writes.
    const again = await this.receipt(requestId);
    if (again) return out(again.body, again.status);
    const p = await this.storage.get('p:' + id);
    if (!p) return no(404, 'unknown-revision', 'There is no such revision.');
    if (p.head !== parent) return no(409, 'conflict', `The shared copy moved to revision ${p.head}; look again before restoring.`, { head: p.head });
    const n = p.head + 1, at = new Date().toISOString();
    const next = { ...old, n, parent: p.head, at, by: who.label ?? who.role, role: who.role, note: `restored revision ${rev}`, restoredFrom: rev };
    const meta = { ...p, ...(m ? summaryOf(m) : {}), head: n, headAt: at, headBy: next.by, headRole: who.role, manifest: old.manifest, bytes: old.bytes };
    await this.storage.put(`r:${id}:${pad(n)}`, next);
    await this.storage.put('p:' + id, meta);
    return this.answer(requestId, { ok: true, project: meta, revision: next });
  }

  async trash({ id, trashed }, who) {
    const p = await this.storage.get('p:' + id);
    if (!p) return no(404, 'unknown-project', 'There is no shared project with that id.');
    const meta = { ...p, trashed: !!trashed, trashedAt: trashed ? new Date().toISOString() : null, trashedBy: trashed ? who.label ?? who.role : null };
    await this.storage.put('p:' + id, meta);
    return out({ ok: true, project: meta });
  }

  // Delete a trashed project for good, and the stored bytes that no other revision of any project uses.
  async purge(id) {
    const p = await this.storage.get('p:' + id);
    if (!p) return no(404, 'unknown-project', 'There is no shared project with that id.');
    if (!p.trashed) return no(409, 'not-trashed', 'Move the project to the shared trash before deleting it for good.');
    const mine = [...(await this.storage.list({ prefix: `r:${id}:` })).entries()];
    const candidates = new Set(mine.flatMap(([, r]) => [r.manifest, ...r.blobs]));
    for (const [k] of mine) await this.storage.delete(k);
    await this.storage.delete('p:' + id);
    const used = new Set();
    for (const r of (await this.storage.list({ prefix: 'r:' })).values()) { used.add(r.manifest); for (const s of r.blobs) used.add(s); }
    let freed = 0, removed = 0;
    for (const sha of candidates) {
      if (used.has(sha)) continue;
      const r = await this.storage.get('b:' + sha);
      if (!r) continue;
      await this.dropBlob(r); freed += r.bytes; removed++;
    }
    return out({ ok: true, revisions: mine.length, blobs: removed, freedBytes: freed });
  }
}

// ---------- a shard ----------

async function sha256Of(chunks) {
  if (typeof crypto.DigestStream === 'function') {
    const ds = new crypto.DigestStream('SHA-256');
    const w = ds.getWriter();
    for (const c of chunks) await w.write(await c());
    await w.close();
    return hex(await ds.digest);
  }
  const all = [];
  for (const c of chunks) all.push(await c());
  const total = new Uint8Array(all.reduce((t, x) => t + x.length, 0));
  let at = 0; for (const x of all) { total.set(x, at); at += x.length; }
  return hex(await crypto.subtle.digest('SHA-256', total));
}

export class WorkspaceShard {
  constructor(ctx) { this.storage = ctx.storage; }

  async fetch(request) {
    const url = new URL(request.url);
    const op = url.pathname.slice(1);
    const q = url.searchParams;
    if (op === 'put') {
      const sha = q.get('sha'), i = Number(q.get('i')), expect = q.get('expect');
      const bytes = new Uint8Array(await request.arrayBuffer());
      if (!bytes.length || bytes.length > PART) return no(413, 'part-size', 'A part must be between 1 byte and 1 MiB.');
      if (hex(await crypto.subtle.digest('SHA-256', bytes)) !== expect) return no(422, 'part-checksum', `Part ${i} did not arrive intact (checksum mismatch); send it again.`);
      await this.storage.put(`x:${sha}:${i}`, bytes);
      return out({ ok: true, index: i });
    }
    if (op === 'read') {
      const sha = q.get('sha'), i = Number(q.get('i')), all = q.get('all') === '1';
      const seal = await this.storage.get('s:' + sha);
      if (!seal) return no(404, 'unknown-blob', 'That picture is not stored here.');
      const count = Math.min(all ? seal.parts : READ_MAX_PARTS, Number(q.get('count')) || 1, seal.parts - i);
      if (!(i >= 0 && count > 0)) return no(400, 'bad-part', 'There is no such part.');
      const chunks = [];
      for (let k = i; k < i + count; k++) chunks.push(await this.storage.get(`x:${sha}:${k}`));
      return new Response(new Blob(chunks), { headers: { 'X-Parts': `${i}-${i + count - 1}/${seal.parts}` } });
    }
    const b = await request.json().catch(() => ({}));
    if (op === 'seal') {
      const { sha, parts, kind, bytes } = b;
      const missing = [];
      for (let i = 0; i < parts.length; i++) { const x = await this.storage.get(`x:${sha}:${i}`); if (!x || x.length !== parts[i].bytes) missing.push(i); }
      if (missing.length) return out({ missing });
      const whole = await sha256Of(parts.map((_, i) => () => this.storage.get(`x:${sha}:${i}`)));
      if (whole !== sha) return out({ ok: false, plain: 'The assembled bytes did not match their SHA-256 checksum; nothing was kept.' });
      const head = await this.storage.get(`x:${sha}:0`);
      let mime;
      if (kind === 'image') {
        mime = sniffRaster(head);
        if (!mime) return out({ ok: false, plain: 'Only raster pictures (PNG, JPEG, WebP, GIF, AVIF or HEIC) can be stored; nothing was kept.' });
      } else {
        const first = new TextDecoder().decode(head.slice(0, 64)).trimStart()[0];
        if (first !== '{') return out({ ok: false, plain: 'A project manifest must be JSON; nothing was kept.' });
        mime = 'application/json';
      }
      await this.storage.put('s:' + sha, { parts: parts.length, bytes, kind, mime });
      return out({ ok: true, mime });
    }
    if (op === 'drop') {
      for (let i = 0; i < (b.parts ?? 0); i++) await this.storage.delete(`x:${b.sha}:${i}`);
      await this.storage.delete('s:' + b.sha);
      return out({ ok: true });
    }
    return no(404, 'not-found', 'No such operation.');
  }
}
