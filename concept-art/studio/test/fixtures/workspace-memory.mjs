// The shared workspace's Durable Objects on an in-memory store with the same key-value API as the SQLite-backed
// storage the Workers runtime provides. Stubs hand each object a fresh Request, as the runtime does. For Node tests;
// test/workspace-e2e.test.mjs runs the real runtime.
import { WorkspaceIndex, WorkspaceShard } from '../../deploy/workspace.js';

export function memoryNamespace(Cls, env) {
  const objects = new Map();
  return {
    objects,
    idFromName: (name) => name,
    get: (name) => {
      if (!objects.has(name)) {
        const map = new Map();
        const storage = {
          map,
          get: async (k) => structuredClone(map.get(k)), put: async (k, v) => { map.set(k, structuredClone(v)); }, delete: async (k) => map.delete(k),
          list: async ({ prefix }) => new Map([...map].filter(([k]) => k.startsWith(prefix)).sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, v]) => [k, structuredClone(v)])),
        };
        objects.set(name, { storage, obj: new Cls({ storage }, env) });
      }
      const { obj } = objects.get(name);
      return { fetch: async (url, init = {}) => {
        let body = init.body;
        if (body && typeof body.getReader === 'function') body = new Uint8Array(await new Response(body).arrayBuffer());
        return obj.fetch(new Request(url, { ...init, body }));
      } };
    },
  };
}

// Bindings for deploy/worker.js with the workspace switched on in memory.
export function memoryEnv(over = {}) {
  const env = { WORKSPACE_LIMIT_BYTES: '4000000000', ASSETS: { fetch: async () => new Response('studio file') }, ...over };
  env.WORKSPACE_INDEX ??= memoryNamespace(WorkspaceIndex, env);
  env.WORKSPACE_SHARDS ??= memoryNamespace(WorkspaceShard, env);
  return env;
}
