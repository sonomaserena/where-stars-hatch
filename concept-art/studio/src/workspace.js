// The shared workspace in the Studio (M6 Stage 2, D-042). Drafts stay local-first: every change is saved on this
// device exactly as before, and the workspace is a second, shared place they travel to. A draft is shared a few
// seconds after edits settle; a draft already on this device moves forward when another device (or an agent)
// adds a newer revision and nothing here is waiting to be sent. When both sides changed, nothing is merged or
// overwritten: this device's edits become a separate draft beside the shared one, and both are listed.
// Where the workspace is not switched on (a local server, or the hosted Studio before it is enabled) none of
// this appears and the Studio behaves exactly as it did.
import { createClient, WorkspaceError } from './workspace-client.js';
import { toManifest, stable, ID_RE } from './workspace-core.js';
import * as store from './store.js';

const SHARE_KEY = 'wsh-studio-share';
const QUIET_MS = 8000;

export function deviceName() {
  const ua = navigator.userAgent;
  if (/iPhone|iPod/.test(ua)) return 'iPhone';
  if (/iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return 'iPad';
  if (/Macintosh/.test(ua)) return 'Mac';
  if (/Android/.test(ua)) return 'Android';
  if (/Windows/.test(ua)) return 'Windows';
  return 'another device';
}
const sameContent = (a, b) => { try { return stable(toManifest(a).manifest) === stable(toManifest(b).manifest); } catch { return false; } };
const stamp = () => new Date().toISOString().replace(/[-:T]/g, '').slice(0, 12);
function siblingId(id, tag, taken) {
  const head = id.slice(0, 120 - tag.length - 20);
  let out = `${head}-${tag}-${stamp()}`;
  for (let n = 2; taken.has(out); n++) out = `${head}-${tag}-${stamp()}-${n}`;
  return ID_RE.test(out) ? out : `draft-${tag}-${stamp()}`;
}

// hooks: currentId() the open sheet's id; reopen(project, note) to show a newer copy of the open sheet;
// changed() after anything the Projects view shows has changed; toast(text).
export function createWorkspace({ base, hooks, fetchImpl }) {
  const api = createClient({ base, fetchImpl });
  const w = { available: null, status: null, projects: [], trash: [], message: '', busy: '', records: new Map(), lastPull: 0 };
  let timer = null, running = Promise.resolve();
  const sharing = () => { try { return localStorage.getItem(SHARE_KEY) !== 'off'; } catch { return true; } };
  const serial = (fn) => (running = running.then(fn, fn)); // one sync operation at a time
  const changed = () => hooks.changed?.();
  const note = (msg) => { w.message = msg; changed(); };

  async function localPictures() {
    const map = new Map();
    for (const d of await store.allDrafts()) for (const s of Object.values(d.project?.sources ?? {})) if (s.data && s.sha256 && !map.has(s.sha256)) map.set(s.sha256, s.data);
    return (sha) => map.get(sha) ?? null;
  }
  async function loadRecords() { w.records = new Map((await store.listSync()).map((r) => [r.id, r])); }
  async function setRecord(id, patch) {
    const rec = { ...(await store.getSync(id)), ...patch, id };
    await store.putSync(rec); w.records.set(id, rec);
    return rec;
  }

  async function probe() {
    try {
      const st = await api.status();
      w.available = st.available === true; w.status = w.available ? st : null; w.message = '';
    } catch (e) {
      w.available = e instanceof WorkspaceError && e.status === 403 ? 'signed-out' : false;
      w.status = null;
    }
    await loadRecords().catch(() => {});
    changed();
    return w.available;
  }

  // ---------- sending ----------

  async function edited(id) {
    if (w.available !== true || !sharing()) return;
    const rec = (await store.getSync(id)) ?? {};
    if (rec.state === 'removed' || rec.state === 'trashed') return;
    await setRecord(id, { dirty: true, edits: (rec.edits ?? 0) + 1 });
    clearTimeout(timer); timer = setTimeout(() => flush(), QUIET_MS);
  }

  function flush() {
    clearTimeout(timer);
    return serial(async () => {
      if (w.available !== true || !sharing() || !navigator.onLine) return;
      for (const rec of [...w.records.values()].filter((r) => r.dirty)) await sendOne(rec.id);
      w.busy = ''; changed();
    });
  }

  async function sendOne(id) {
    const rec = (await store.getSync(id)) ?? { id };
    const draft = await store.getDraft(id);
    if (!draft) { await store.deleteSync(id); w.records.delete(id); return; }
    const sent = rec.edits ?? 0;
    w.busy = `Sharing ${draft.title}…`; changed();
    try {
      const res = await api.publish(draft.project, { parent: rec.rev ?? null, note: `from ${deviceName()}`, onProgress: ({ done, total }) => {
        if (total > 2e6) { w.busy = `Sharing ${draft.title}: ${(done / 1e6).toFixed(0)} of ${(total / 1e6).toFixed(0)} MB`; changed(); }
      } });
      const now = (await store.getSync(id)) ?? {};
      await setRecord(id, { rev: res.revision.n, dirty: (now.edits ?? 0) !== sent, state: 'synced', error: null, at: res.revision.at });
    } catch (e) {
      if (e.code === 'conflict') return keepBoth(id, draft, e.body?.head);
      if (e.code === 'trashed') return void await setRecord(id, { dirty: false, state: 'trashed', error: null });
      if (e.code === 'unknown-project') return void await setRecord(id, { dirty: false, state: 'removed', rev: null, error: null }); // deleted for good elsewhere: stays on this device only
      await setRecord(id, { error: e instanceof WorkspaceError ? e.message : 'Not reachable; will try again.' });
    }
  }

  // Both sides changed the sheet. The shared revision becomes this draft; this device's edits become a new draft.
  async function keepBoth(id, draft, head) {
    const pictures = await localPictures();
    const { project: theirs, meta } = await api.fetchProject(id, { local: pictures });
    if (sameContent(theirs, draft.project)) {
      await setRecord(id, { rev: meta.head, dirty: false, state: 'synced', error: null });
      return;
    }
    const taken = new Set((await store.listDrafts()).map((d) => d.id));
    const copyId = siblingId(id, `${deviceName().toLowerCase().replace(/\s+/g, '-')}-edits`, taken);
    const mine = { ...draft.project, id: copyId };
    await store.saveDraft(mine);
    await setRecord(copyId, { dirty: true, edits: 1, state: 'synced', keptFrom: id, keptAt: new Date().toISOString(), rev: null });
    await store.saveDraft(theirs);
    await setRecord(id, { rev: meta.head ?? head, dirty: false, state: 'synced', error: null });
    if (hooks.currentId?.() === id) await hooks.reopen?.(mine, 'This sheet also changed on another device. Your edits are kept here as a separate draft; the other version is in Projects.');
    else hooks.toast?.(`${draft.title} also changed on another device. Both versions are in Projects.`);
    await sendOne(copyId);
  }

  // ---------- receiving ----------

  function pull() {
    return serial(async () => {
      if (w.available !== true || !navigator.onLine) return;
      try {
        const [{ projects }, { projects: trash }] = await Promise.all([api.list(), api.list(true)]);
        w.projects = projects; w.trash = trash; w.status = await api.status();
      } catch (e) { note(e.message); return; }
      w.lastPull = Date.now();
      await loadRecords();
      let pictures = null;
      for (const p of w.projects) {
        const rec = w.records.get(p.id);
        if (!rec || rec.rev == null || rec.rev >= p.head) continue;
        if (rec.dirty) { if (sharing()) await sendOne(p.id); continue; }
        if (hooks.unsaved?.(p.id)) continue; // being edited right now: its save goes out next and keeps both if needed
        const draft = await store.getDraft(p.id);
        if (!draft) continue;
        try {
          w.busy = `Updating ${p.title}…`; changed();
          pictures ??= await localPictures();
          const { project } = await api.fetchProject(p.id, { local: pictures });
          await store.saveDraft(project);
          await setRecord(p.id, { rev: p.head, state: 'synced', error: null });
          if (hooks.currentId?.() === p.id) await hooks.reopen?.(project, `Updated with the newer revision from ${p.headBy === 'founder' ? 'another device' : p.headBy}`);
        } catch (e) { await setRecord(p.id, { error: e.message }); }
      }
      for (const p of w.trash) { const rec = w.records.get(p.id); if (rec && rec.state !== 'trashed') await setRecord(p.id, { state: 'trashed', dirty: false }); }
      for (const rec of w.records.values()) {
        if (rec.state === 'trashed' && w.projects.some((p) => p.id === rec.id)) await setRecord(rec.id, { state: 'synced' });
      }
      // Drafts on this device that have never been shared go to the workspace, so every device sees them.
      if (sharing()) {
        for (const d of await store.listDrafts()) if (!w.records.has(d.id)) await setRecord(d.id, { dirty: true, edits: 1 });
      }
      w.busy = ''; changed();
    }).then(() => flush());
  }

  // ---------- the founder's actions in Projects ----------

  async function open(id) {
    const local = await store.getDraft(id);
    const rec = await store.getSync(id);
    const p = w.projects.find((x) => x.id === id);
    if (local && (!p || rec?.rev === p.head || rec?.dirty)) return local.project;
    w.busy = `Opening ${p?.title ?? id}…`; changed();
    try {
      const { project, meta } = await api.fetchProject(id, { local: await localPictures(), onProgress: ({ done, total }) => { if (total > 1) { w.busy = `Opening ${p?.title ?? id}: picture ${done} of ${total}`; changed(); } } });
      await store.saveDraft(project);
      await setRecord(id, { rev: meta.head, dirty: false, state: 'synced', error: null, opened: true });
      return project;
    } finally { w.busy = ''; changed(); }
  }

  async function copyOf(id, rev) {
    const { project } = await api.fetchProject(id, { rev, local: await localPictures() });
    const taken = new Set((await store.listDrafts()).map((d) => d.id));
    const copy = { ...project, id: siblingId(id, `r${rev}-copy`, taken) };
    await store.saveDraft(copy);
    await edited(copy.id);
    return copy;
  }

  async function restore(id, rev) {
    const p = (await api.project(id)).project;
    await api.restore(id, rev, p.head);
    const rec = await store.getSync(id);
    if (rec && !rec.dirty) await setRecord(id, { rev: p.head }); // pull moves this device forward to the restored revision
    await pull();
  }

  async function trash(id, on = true) { await api.trash(id, on); if (!on) await setRecord(id, { state: 'synced' }); await pull(); }
  async function purge(id) {
    const r = await api.purge(id);
    if (w.records.has(id)) await setRecord(id, { state: 'removed', rev: null, dirty: false });
    await pull();
    return r;
  }
  async function forget(id) { await store.deleteSync(id); w.records.delete(id); }

  function setSharing(on) {
    try { on ? localStorage.removeItem(SHARE_KEY) : localStorage.setItem(SHARE_KEY, 'off'); } catch { /* private mode: stays on */ }
    if (on) pull();
    changed();
  }

  return { state: w, api, probe, edited, flush, pull, open, history: (id) => api.project(id), copyOf, restore, trash, purge, forget, sharing, setSharing };
}
