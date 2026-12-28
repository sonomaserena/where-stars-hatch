// Disposable hosted scenery only. Keep the shared references in one IndexedDB
// record: the orchard and collision code both rely on object identity.
import { TREES, BUSHES, WAYMARKS, OBSTACLES, DECOR_COUNTS, ORCHARD } from '../core/world.js';
import { SIZES } from '../core/grove.js';
import { PATCHES } from '../core/meadow.js';

const store = 'scenery';
function access(key, value) {
  return new Promise(resolve => {
    let db, tx, finished = false;
    const finish = result => {
      finished = true;
      clearTimeout(timer);
      db?.close();
      resolve(result);
    };
    // A blocked upgrade or a stalled disk must never hold up Play.
    const timer = setTimeout(() => {
      try { tx?.abort(); } catch {}
      finish(null);
    }, value ? 30000 : 700);
    try {
      const open = indexedDB.open('wsh-landscape', 1);
      open.onblocked = open.onerror = () => finish(null);
      open.onupgradeneeded = () => open.result.createObjectStore(store);
      open.onsuccess = () => {
        db = open.result;
        if (finished) return db.close();
        // Once a background write starts, let the transaction finish even on a busy frame.
        if (value) clearTimeout(timer);
        try {
          tx = db.transaction(store, value ? 'readwrite' : 'readonly');
          tx.onabort = () => finish(null);
          const records = tx.objectStore(store);
          if (value) records.clear(); // atomic with put, including on quota failure
          const request = value ? records.put(value, key) : records.get(key);
          tx.oncomplete = () => finish(value ? true : request.result);
        } catch {
          try { tx?.abort(); } catch {}
          finish(null);
        }
      };
    } catch { finish(null); }
  });
}

const point = p => Array.isArray(p) && p.length === 3 && p.every(Number.isFinite);
const mesh = m => m?.positions instanceof Float32Array && m.normals instanceof Float32Array &&
  m.colors instanceof Float32Array && m.indices instanceof Uint32Array &&
  m.positions.length === m.normals.length && m.colors.length * 3 === m.positions.length * 4 &&
  m.indices.length % 3 === 0;

// Validate before touching the live arrays. A miss always takes the ordinary generation path.
export function restoreScenery(record) {
  const { terrain, meadow, decor, trees, bushes, obstacles, signs, orchard, counts } = record;
  if (![trees, bushes, obstacles, signs, orchard, meadow, decor.trees].every(Array.isArray)) return null;
  const shapes = ['lit', 'glow', 'cozy', 'seats', 'cottage', 'water', 'festive', 'motes', 'bushes'];
  if (!mesh(terrain) || !terrain.indices.length || !shapes.every(k => mesh(decor[k])) ||
      !decor.trees.every(mesh) || !trees.length || trees.length !== decor.trees.length) return null;
  const kinds = ['tall', 'middle', 'short', 'daisy', 'moss', 'moss2'];
  if (meadow.length !== kinds.length || !meadow.every((k, i) =>
    k.name === kinds[i] && mesh(k.near) && mesh(k.far) && k.spots instanceof Float32Array &&
    k.from instanceof Uint32Array && k.from.length === PATCHES + 1 && k.from.at(-1) * 16 === k.spots.length &&
    k.from.every((offset, j) => j ? offset >= k.from[j - 1] : offset === 0))) return null;
  if (![...trees, ...bushes].every(t => point(t.n) && Object.hasOwn(SIZES, t.kind) && Number.isFinite(t.high)) ||
      !obstacles.length || !obstacles.every(o => point(o[0]) && Number.isFinite(o[1])) ||
      !signs.length || !signs.every(s => point(s.n) && point(s.frame.o) && point(s.frame.f) && point(s.frame.u) &&
        (s.kind === 'ribbon' || (s.kind === 'sign' && Array.isArray(s.boards)))) ||
      orchard.length !== ORCHARD.trees.length || !orchard.every(t => trees.includes(t) && obstacles.some(o => o[0] === t.n)) ||
      !Number.isInteger(counts.trees) || counts.bushes !== bushes.length) return null;
  for (const [target, items] of [[TREES, trees], [BUSHES, bushes], [OBSTACLES, obstacles], [WAYMARKS, signs]]) {
    target.length = 0;
    target.push(...items);
  }
  ORCHARD.treeInfo = orchard;
  DECOR_COUNTS.trees = counts.trees;
  DECOR_COUNTS.bushes = counts.bushes;
  return { terrain, meadow, decor };
}

export async function readScenery(key) {
  try {
    const record = await access(key);
    return record && restoreScenery(record);
  } catch { return null; }
}

export async function storeScenery(key, decor, terrain, meadow) {
  try {
    if (document.hidden || !globalThis.indexedDB) return false;
    const space = await navigator.storage?.estimate?.();
    // Leave room for a replacement and other site data, especially saves.
    if (space && space.quota - space.usage < 48 * 1024 * 1024) return false;
    if (document.hidden) return false;
    return !!await access(key, { decor, terrain, meadow, trees: TREES, bushes: BUSHES,
      obstacles: OBSTACLES, signs: WAYMARKS, orchard: ORCHARD.treeInfo, counts: DECOR_COUNTS });
  } catch { return false; }
}

// Keep these arrays out of the long-lived closures created by begin().
export function scheduleScenery(pictured, mark, key, decor, terrain, meadow) {
  pictured.then(() => {
    const write = async () => {
      mark('landscapeWrite');
      mark(await storeScenery(key, decor, terrain, meadow) ? 'landscapeStored' : 'landscapeSkipped');
    };
    if (window.requestIdleCallback) window.requestIdleCallback(write, { timeout: 2500 });
    else setTimeout(write, 800);
  });
}
