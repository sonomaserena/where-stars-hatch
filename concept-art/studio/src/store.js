// Local persistence in IndexedDB: autosaved drafts (one per project id) and named revisions
// (immutable project snapshots). Browser storage is a draft cache, not durable custody: the
// Studio keeps offering project-file backups, and committed files remain the record.
const DB = 'wsh-concept-studio';
const VERSION = 3; // 2 adds the device library layer (M4c); 3 adds each draft's shared-workspace state (M6 Stage 2)
let dbp;

function db() {
  if (!dbp) dbp = new Promise((ok, fail) => {
    const r = indexedDB.open(DB, VERSION);
    r.onupgradeneeded = (e) => {
      const d = r.result;
      if (e.oldVersion < 1) {
        d.createObjectStore('drafts', { keyPath: 'id' });
        d.createObjectStore('snapshots', { keyPath: 'key', autoIncrement: true }).createIndex('project', 'projectId');
      }
      if (e.oldVersion < 2) d.createObjectStore('library', { keyPath: 'id' }).createIndex('kind', 'kind');
      if (e.oldVersion < 3) d.createObjectStore('sync', { keyPath: 'id' });
    };
    r.onsuccess = () => { r.result.onversionchange = () => { r.result.close(); dbp = null; }; ok(r.result); }; // let a newer Studio tab upgrade
    r.onerror = () => fail(r.error);
  });
  return dbp;
}

async function run(store, mode, fn) {
  const d = await db();
  return new Promise((ok, fail) => {
    const tx = d.transaction(store, mode);
    const req = fn(tx.objectStore(store));
    tx.oncomplete = () => ok(req?.result);
    tx.onerror = () => fail(tx.error);
    tx.onabort = () => fail(tx.error ?? Error('storage transaction aborted'));
  });
}

const assignmentOf = (p) => p?.production?.identity?.assignment ?? p?.production?.plan?.assignment ?? p?.asset?.sheetAssignment ?? null;
const summary = (project) => ({ title: [project.asset?.code, project.asset?.title].filter(Boolean).join(' ') || project.id, template: `${project.template.id} r${project.template.revision}`,
  assignment: assignmentOf(project), plan: project.production?.plan?.id ?? null });

export const saveDraft = (project) => run('drafts', 'readwrite', (s) => s.put({ id: project.id, ...summary(project), updatedAt: new Date().toISOString(), project }));
export const getDraft = (id) => run('drafts', 'readonly', (s) => s.get(id));
export const deleteDraft = async (id) => { await run('drafts', 'readwrite', (s) => s.delete(id)); await deleteSync(id); };
export const allDrafts = () => run('drafts', 'readonly', (s) => s.getAll());

// Each draft's place in the shared workspace (M6 Stage 2): the revision it was last in step with and whether it has
// edits waiting to be sent. This device's own bookkeeping: it never travels in backups or project files.
export const getSync = (id) => run('sync', 'readonly', (s) => s.get(id));
export const putSync = (rec) => run('sync', 'readwrite', (s) => s.put(rec));
export const deleteSync = (id) => run('sync', 'readwrite', (s) => s.delete(id));
export const listSync = () => run('sync', 'readonly', (s) => s.getAll());
export async function listDrafts() {
  const all = await run('drafts', 'readonly', (s) => s.getAll());
  return all.map(({ project, ...meta }) => ({ ...meta, assignment: meta.assignment ?? assignmentOf(project), plan: meta.plan ?? project?.production?.plan?.id ?? null }))
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

// Drafts on this device whose sources include these bytes (usage of a library artwork on this device).
export async function draftsUsingSource(sha256) {
  const all = await run('drafts', 'readonly', (s) => s.getAll());
  return all.filter((d) => Object.values(d.project?.sources ?? {}).some((x) => x.sha256 === sha256)).map(({ project, ...meta }) => ({ ...meta, title: meta.title }));
}

export const addSnapshot = (project, label) => run('snapshots', 'readwrite', (s) => s.add({ projectId: project.id, label, at: new Date().toISOString(), project }));
export const getSnapshot = (key) => run('snapshots', 'readonly', (s) => s.get(key));
export async function listSnapshots(projectId) {
  const all = await run('snapshots', 'readonly', (s) => s.index('project').getAll(projectId));
  return all.map(({ project, ...meta }) => meta).sort((a, b) => b.at.localeCompare(a.at));
}

// The device library layer (M4c): favourites, tags, collections, derived crops, layout presets and shared
// palettes. Personal working aids on this device, never repository records; they travel in backups.
export const LIBRARY_KINDS = ['fav', 'tags', 'collection', 'crop', 'preset', 'palette', 'generation'];
export const listLibrary = async (kind) => (await run('library', 'readonly', (s) => (kind ? s.index('kind').getAll(kind) : s.getAll())))
  .sort((a, b) => (a.createdAt ?? '').localeCompare(b.createdAt ?? '') || a.id.localeCompare(b.id));
export const putLibrary = (item) => {
  if (!LIBRARY_KINDS.includes(item?.kind) || !item.id) throw Error('Not a library item');
  return run('library', 'readwrite', (s) => s.put({ createdAt: new Date().toISOString(), ...item, updatedAt: new Date().toISOString() }));
};
export const deleteLibrary = (id) => run('library', 'readwrite', (s) => s.delete(id));

export async function requestPersistence() {
  try { return navigator.storage?.persist ? await navigator.storage.persist() : false; } catch { return false; }
}

// Whole-device backup: every draft and named revision in one file, and a merge that never overwrites a
// newer local draft or duplicates a revision already present.
export const BACKUP_FORMAT = 'wsh-studio-backup';
export async function exportAll() {
  const drafts = await run('drafts', 'readonly', (s) => s.getAll());
  const snapshots = (await run('snapshots', 'readonly', (s) => s.getAll())).map(({ key, ...rest }) => rest);
  const library = await run('library', 'readonly', (s) => s.getAll());
  return { format: BACKUP_FORMAT, version: 2, exportedAt: new Date().toISOString(), drafts, snapshots, library };
}
export async function importAll(bundle) {
  if (bundle?.format !== BACKUP_FORMAT || !Array.isArray(bundle.drafts)) throw Error('This file is not a Studio backup');
  const result = { added: 0, updated: 0, keptNewer: 0, revisions: 0, libraryItems: 0, ids: [] };
  for (const d of bundle.drafts) {
    if (!d?.id || !d.project?.template) continue;
    const local = await getDraft(d.id);
    if (local && local.updatedAt >= d.updatedAt) { result.keptNewer++; continue; }
    await run('drafts', 'readwrite', (s) => s.put(d));
    result[local ? 'updated' : 'added']++; result.ids.push(d.id);
  }
  const existing = new Set((await run('snapshots', 'readonly', (s) => s.getAll())).map((s) => `${s.projectId}|${s.at}|${s.label}`));
  for (const s of bundle.snapshots ?? []) {
    if (!s?.project || existing.has(`${s.projectId}|${s.at}|${s.label}`)) continue;
    await run('snapshots', 'readwrite', (st) => st.add(s));
    result.revisions++;
  }
  for (const item of bundle.library ?? []) {
    if (!LIBRARY_KINDS.includes(item?.kind) || !item.id) continue;
    const local = await run('library', 'readonly', (st) => st.get(item.id));
    if (local && (local.updatedAt ?? '') >= (item.updatedAt ?? '')) continue;
    await run('library', 'readwrite', (st) => st.put(item));
    result.libraryItems++;
  }
  return result;
}
