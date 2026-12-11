// The shared workspace protocol (M6 Stage 2, D-043), from the writer's side: upload what the server lacks, commit a
// revision, read a project back. One implementation for the Studio in the browser and for studio-agent in Node:
// plain fetch, Web Crypto and Uint8Array only. Every upload is checked part by part and as a whole, every download
// is checked against its SHA-256 before it is used, and a repeated commit is recognised by its request id.
import { PART, MANIFEST_MIME, toManifest, fromManifest, blobShas, partsOf, hex } from './workspace-core.js';

export const WORKSPACE_PATH = 'api/workspace/';
const enc = new TextEncoder();
const sha256 = async (bytes) => hex(await crypto.subtle.digest('SHA-256', bytes));

export class WorkspaceError extends Error {
  constructor(status, body) { super(body?.plain ?? `The shared workspace answered ${status}`); this.status = status; this.body = body ?? {}; this.code = body?.error ?? String(status); }
}

async function bytesOfDataUrl(url) { return new Uint8Array(await (await fetch(url)).arrayBuffer()); }
function dataUrlOf(bytes, mime) {
  if (typeof Buffer !== 'undefined') return `data:${mime};base64,${Buffer.from(bytes).toString('base64')}`;
  return new Promise((ok, fail) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => fail(r.error); r.readAsDataURL(new Blob([bytes], { type: mime })); });
}

// Run fn over items with at most n at a time.
async function pool(items, n, fn) {
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(n, items.length) }, async () => { while (next < items.length) { const i = next++; await fn(items[i], i); } }));
}

// base: the Studio's address ending in /concept-art/studio/ (the API sits under it). headers: added to every request
// (a service token for an agent; nothing in the browser, where the Access cookie is sent with the request).
export function createClient({ base, fetchImpl = (...a) => fetch(...a), headers = {}, concurrency = 3 } = {}) {
  const root = new URL(WORKSPACE_PATH, base);
  async function call(path, { method = 'GET', body, raw = false, extra = {} } = {}) {
    const res = await fetchImpl(new URL(path, root).href, { method, credentials: 'same-origin',
      headers: { 'X-Studio-Request': '1', ...headers, ...(body !== undefined && !(body instanceof Uint8Array) ? { 'Content-Type': 'application/json' } : {}), ...extra },
      body: body === undefined ? undefined : body instanceof Uint8Array ? body : JSON.stringify(body) });
    if (raw && res.ok) return res;
    const text = await res.text();
    let j = null; try { j = JSON.parse(text); } catch { /* not JSON: Access or the network answered */ }
    if (!res.ok || j === null) throw new WorkspaceError(res.status, j ?? { error: res.status === 403 ? 'locked' : 'unreachable', plain: res.status === 403 ? 'The Studio refused this request; sign in again.' : `The shared workspace is not reachable (${res.status}).` });
    return j;
  }

  // Make sure the server holds these bytes. Returns quickly when it already does.
  async function ensureBlob(bytes, kind, { sha, onBytes } = {}) {
    sha ??= await sha256(bytes);
    const plan = partsOf(bytes.length);
    const parts = await Promise.all(plan.map(async (p) => ({ sha256: await sha256(bytes.subarray(p.start, p.end)), bytes: p.end - p.start })));
    const started = await call(`blobs/${sha}/start`, { method: 'POST', body: { bytes: bytes.length, kind, parts } });
    if (!started.complete) {
      await pool(plan, concurrency, async (p) => {
        await call(`blobs/${sha}/${p.index}`, { method: 'PUT', body: bytes.subarray(p.start, p.end), extra: { 'Content-Type': 'application/octet-stream' } });
        onBytes?.(p.end - p.start);
      });
      for (let attempt = 0; ; attempt++) {
        try { await call(`blobs/${sha}/finish`, { method: 'POST', body: {} }); break; }
        catch (e) {
          if (e.code === 'busy' && attempt < 5) { await new Promise((r) => setTimeout(r, 400 * (attempt + 1))); continue; }
          if (e.code === 'incomplete' && attempt < 2) { // a part was lost on the way: send those again
            for (const i of e.body.missing ?? []) { const p = plan[i]; await call(`blobs/${sha}/${i}`, { method: 'PUT', body: bytes.subarray(p.start, p.end), extra: { 'Content-Type': 'application/octet-stream' } }); }
            continue;
          }
          throw e;
        }
      }
    } else onBytes?.(bytes.length);
    return sha;
  }

  // Read a stored blob and check it. Returns { bytes, mime }.
  async function readBlob(sha, { onBytes } = {}) {
    const meta = await call(`blobs/${sha}`);
    const out = new Uint8Array(meta.bytes);
    const groups = [];
    for (let i = 0; i < meta.parts.length; i += 8) groups.push(i);
    await pool(groups, concurrency, async (i) => {
      const count = Math.min(8, meta.parts.length - i);
      const res = await call(`blobs/${sha}/${i}?count=${count}`, { raw: true });
      const chunk = new Uint8Array(await res.arrayBuffer());
      out.set(chunk, i * PART);
      onBytes?.(chunk.length);
    });
    if (await sha256(out) !== sha) throw new WorkspaceError(502, { error: 'checksum', plain: 'A stored picture arrived damaged (its checksum did not match), so it was not used. Try again.' });
    return { bytes: out, mime: meta.mime };
  }

  // Publish a project as a new revision. parent: the revision this device last had (null for a new shared project).
  // known(sha): optional, true when the server is already known to hold a blob (skips a round trip).
  async function publish(project, { parent = null, note = '', base = null, onProgress } = {}) {
    const { manifest, blobs } = toManifest(project);
    const missing = new Set(blobs.length ? (await call('blobs/check', { method: 'POST', body: { items: blobs.map((b) => b.sha256) } })).missing : []);
    const todo = blobs.filter((b) => missing.has(b.sha256));
    let done = 0;
    const sizes = await Promise.all(todo.map(async (b) => ({ b, bytes: await bytesOfDataUrl(b.data) })));
    const total = sizes.reduce((t, x) => t + x.bytes.length, 0);
    onProgress?.({ done, total, pictures: todo.length });
    for (const { b, bytes } of sizes) {
      if (await sha256(bytes) !== b.sha256) throw new WorkspaceError(422, { error: 'local-checksum', plain: `A picture in this draft (${b.sourceIds[0]}) does not match its recorded checksum, so it was not shared.` });
      await ensureBlob(bytes, 'image', { sha: b.sha256, onBytes: (n) => { done += n; onProgress?.({ done, total, pictures: todo.length }); } });
    }
    const mbytes = enc.encode(JSON.stringify(manifest));
    const msha = await ensureBlob(mbytes, 'manifest');
    const requestId = (await sha256(enc.encode(`${project.id}|${parent}|${msha}|${base ? `${base.id}@${base.rev}` : ''}`))).slice(0, 48);
    return call(`projects/${encodeURIComponent(project.id)}/revisions`, { method: 'POST', body: { parent, manifest: msha, requestId, note, ...(base ? { base } : {}) } });
  }

  // A project's newest (or a given) revision, rebuilt as an ordinary self-contained project.
  // local(sha) may return a data URL the device already holds, so unchanged pictures are not downloaded again.
  async function fetchProject(id, { rev = null, local = () => null, onProgress } = {}) {
    const { project: meta, revisions } = await call(`projects/${encodeURIComponent(id)}`);
    const r = rev == null ? revisions.find((x) => x.n === meta.head) : revisions.find((x) => x.n === rev);
    if (!r) throw new WorkspaceError(404, { error: 'unknown-revision', plain: 'That revision is not in the shared workspace.' });
    const m = JSON.parse(new TextDecoder().decode((await readBlob(r.manifest)).bytes));
    const need = blobShas(m).filter((s) => !local(s));
    let done = 0;
    const total = need.length;
    onProgress?.({ done, total });
    const fetched = new Map();
    await pool(need, 2, async (s) => { const { bytes, mime } = await readBlob(s); fetched.set(s, await dataUrlOf(bytes, mime)); onProgress?.({ done: ++done, total }); });
    const project = await fromManifest(m, async (s) => local(s) ?? fetched.get(s));
    return { project, meta, revision: r, revisions };
  }

  return {
    status: () => call('status'),
    list: (trash = false) => call(`projects${trash ? '?trash=1' : ''}`),
    project: (id) => call(`projects/${encodeURIComponent(id)}`),
    restore: async (id, rev, parent) => call(`projects/${encodeURIComponent(id)}/restore`, { method: 'POST', body: { rev, parent, requestId: (await sha256(enc.encode(`restore|${id}|${rev}|${parent}`))).slice(0, 48) } }),
    trash: (id, trashed = true) => call(`projects/${encodeURIComponent(id)}/trash`, { method: 'POST', body: { trashed } }),
    purge: (id) => call(`projects/${encodeURIComponent(id)}/purge`, { method: 'POST', body: {} }),
    ensureBlob, readBlob, publish, fetchProject, call,
  };
}
export { MANIFEST_MIME };
