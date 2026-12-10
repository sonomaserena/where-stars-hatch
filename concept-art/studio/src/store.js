// Local persistence in IndexedDB: autosaved drafts (one per project id) and named revisions
// (immutable project snapshots). Browser storage is a draft cache, not durable custody: the
// Studio keeps offering project-file backups, and committed files remain the record.
const DB = 'wsh-concept-studio';
const VERSION = 1;
let dbp;

function db() {
  if (!dbp) dbp = new Promise((ok, fail) => {
    const r = indexedDB.open(DB, VERSION);
    r.onupgradeneeded = () => {
      const d = r.result;
      d.createObjectStore('drafts', { keyPath: 'id' });
      d.createObjectStore('snapshots', { keyPath: 'key', autoIncrement: true }).createIndex('project', 'projectId');
    };
    r.onsuccess = () => ok(r.result);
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

const summary = (project) => ({ title: [project.asset?.code, project.asset?.title].filter(Boolean).join(' ') || project.id, template: `${project.template.id} r${project.template.revision}` });

export const saveDraft = (project) => run('drafts', 'readwrite', (s) => s.put({ id: project.id, ...summary(project), updatedAt: new Date().toISOString(), project }));
export const getDraft = (id) => run('drafts', 'readonly', (s) => s.get(id));
export const deleteDraft = (id) => run('drafts', 'readwrite', (s) => s.delete(id));
export async function listDrafts() {
  const all = await run('drafts', 'readonly', (s) => s.getAll());
  return all.map(({ project, ...meta }) => meta).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export const addSnapshot = (project, label) => run('snapshots', 'readwrite', (s) => s.add({ projectId: project.id, label, at: new Date().toISOString(), project }));
export const getSnapshot = (key) => run('snapshots', 'readonly', (s) => s.get(key));
export async function listSnapshots(projectId) {
  const all = await run('snapshots', 'readonly', (s) => s.index('project').getAll(projectId));
  return all.map(({ project, ...meta }) => meta).sort((a, b) => b.at.localeCompare(a.at));
}

export async function requestPersistence() {
  try { return navigator.storage?.persist ? await navigator.storage.persist() : false; } catch { return false; }
}
