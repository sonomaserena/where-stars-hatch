// The shared workspace end to end, in the real Workers runtime: deploy/worker.js and its Durable Objects run in
// workerd through Miniflare (SQLite-backed storage, persisted to disk), the Studio runs in Chromium as an iPad and
// an iPhone signed in as the founder, and an agent publishes with a service token. Covers agent delivery into
// Projects, sync between the two devices, a conflict kept as two drafts, offline then reconnect, large artwork
// byte for byte, and the stored workspace surviving a restart.
//
// Miniflare is not a dependency of this repository. Point WSH_MINIFLARE at an installed copy's entry (for example
// node_modules/miniflare/dist/src/index.js from `npm i wrangler@4.172.1` in a scratch folder); without it this
// test is skipped and says so.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, stat, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, normalize, resolve, sep, extname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
import { createClient } from '../src/workspace-client.js';
import { canvas, specimen } from '../../../studio-agent/test/fixtures/synthetic-art.mjs';

const STUDIO = fileURLToPath(new URL('../', import.meta.url));
const REPO = resolve(STUDIO, '../..');
const TEAM = 'https://e2e-team.cloudflareaccess.com';
const AUD = 'd'.repeat(64);
const AGENT_ID = 'e2e-agent.access';
const b64u = (buf) => Buffer.from(buf).toString('base64url');
const now = () => Math.floor(Date.now() / 1000);
const sha = async (b) => Buffer.from(await crypto.subtle.digest('SHA-256', b)).toString('hex');

const mfPath = process.env.WSH_MINIFLARE;
const mod = mfPath ? await import(pathToFileURL(resolve(mfPath)).href).catch((e) => { console.log(`# WSH_MINIFLARE did not load: ${e.message}`); return null; }) : null;
let pw = null;
try { pw = createRequire(import.meta.url)('playwright'); } catch { /* skipped below */ }
const skip = !mod ? 'Miniflare not available: set WSH_MINIFLARE to run this test in the real Workers runtime' : !pw ? 'Playwright not available' : false;

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.md': 'text/markdown', '.webmanifest': 'application/manifest+json', '.ttf': 'font/ttf' };
async function assets(req) {
  let path = decodeURIComponent(new URL(req.url).pathname);
  if (path.endsWith('/')) path += 'index.html';
  const file = normalize(join(REPO, path));
  if (!file.startsWith(REPO + sep) || file.split(sep).some((x) => x.startsWith('.') && x.length > 1)) return new Response('no', { status: 403 });
  try { if (!(await stat(file)).isFile()) throw Error(); return new Response(await readFile(file), { headers: { 'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream' } }); }
  catch { return new Response('Not found', { status: 404 }); }
}

// The Worker and every module it imports, by relative path, for the runtime.
async function moduleList(entry) {
  const seen = new Map(), queue = [entry];
  while (queue.length) {
    const file = queue.shift();
    if (seen.has(file)) continue;
    const code = await readFile(file, 'utf8');
    seen.set(file, code);
    for (const m of code.matchAll(/(?:^|\n)\s*(?:import|export)\s[^'"]*?from\s*['"](\.{1,2}\/[^'"]+)['"]/g)) queue.push(resolve(file, '..', m[1]));
  }
  return [...seen].map(([path, contents]) => ({ type: 'ESModule', path, contents }));
}

async function start(keys, persist) {
  const jwk = await crypto.subtle.exportKey('jwk', keys.publicKey);
  const worker = {
    name: 'where-stars-hatch-studio', modules: await moduleList(join(STUDIO, 'deploy/worker.js')), modulesRoot: STUDIO,
    compatibilityDate: '2026-12-01',
    bindings: { TEAM_DOMAIN: TEAM, POLICY_AUD: AUD, STUDIO_AGENT_CLIENT_IDS: `${AGENT_ID}:Claude Code`, WORKSPACE_LIMIT_BYTES: '4000000000', SUNBURST_BUDGET_USD: '0' },
    durableObjects: { SUNBURST_LEDGER: { className: 'SunburstLedger', useSQLite: true }, WORKSPACE_INDEX: { className: 'WorkspaceIndex', useSQLite: true }, WORKSPACE_SHARDS: { className: 'WorkspaceShard', useSQLite: true } },
    serviceBindings: { ASSETS: assets },
    outboundService: async (req) => (req.url === `${TEAM}/cdn-cgi/access/certs` ? Response.json({ keys: [{ kty: 'RSA', kid: 'k1', alg: 'RS256', n: jwk.n, e: jwk.e }] }) : new Response('blocked', { status: 599 })),
  };
  // Miniflare 5 takes a new configuration shape; convertV4MiniflareOptions (what Wrangler itself uses) reads the familiar one.
  const options = { host: '127.0.0.1', port: 0, resourcePersistencePath: persist, logRequests: false, workers: [worker] };
  const mf = new mod.Miniflare(mod.convertV4MiniflareOptions ? mod.convertV4MiniflareOptions(options) : options);
  return { mf, url: new URL(await mf.ready) };
}

async function sign(keys, claims) {
  const h = b64u(JSON.stringify({ alg: 'RS256', kid: 'k1' })), p = b64u(JSON.stringify({ iss: TEAM, aud: [AUD], iat: now(), nbf: now(), exp: now() + 7200, ...claims }));
  const sig = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', keys.privateKey, new TextEncoder().encode(`${h}.${p}`));
  return `${h}.${p}.${b64u(sig)}`;
}
const nodeClient = (base, token) => createClient({ base, headers: { 'Cf-Access-Jwt-Assertion': token } });

// A real, decodable PNG of mostly noise, so it does not compress: about width*height*4 bytes.
function noisyPng(width, height, seed) {
  const c = canvas(width, height);
  let x = seed;
  for (let i = 0; i < c.px.length; i++) { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; if (i % 4 !== 3) c.px[i] = x & 255; }
  return c.png();
}
const dataUrl = (b) => `data:image/png;base64,${Buffer.from(b).toString('base64')}`;
async function agentProject(id) {
  const p = JSON.parse(await readFile(join(STUDIO, 'projects/T01-cloudblossom-pilot.json'), 'utf8'));
  const big = noisyPng(900, 900, 7), small = specimen({ n: 1, width: 400, height: 420 });
  const add = async (bytes, name, w, h) => { const s = await sha(bytes); p.sources[`import-${s.slice(0, 10)}`] = { name, sha256: s, data: dataUrl(bytes), width: w, height: h, mime: 'image/png' }; return `import-${s.slice(0, 10)}`; };
  const a = await add(big, 'SYN-noise-900.png', 900, 900), b = await add(small, 'SYN-specimen.png', 400, 420);
  p.slots['ornament-left'] = { ...p.slots['ornament-left'], source: a, crop: { x: 0, y: 0, w: 900, h: 900 } };
  p.slots['ornament-right'] = { ...p.slots['ornament-right'], source: b, crop: { x: 0, y: 0, w: 400, h: 420 } };
  return { ...p, id, asset: { ...p.asset, title: 'Synthetic agent delivery' }, agent: { actor: 'Claude Code', tool: 'studio-agent', composedAt: new Date().toISOString() } };
}

const until = async (fn, what, ms = 20000) => {
  const end = Date.now() + ms;
  for (;;) { const v = await fn().catch(() => null); if (v) return v; if (Date.now() > end) throw Error(`timed out waiting for ${what}`); await new Promise((r) => setTimeout(r, 150)); }
};

test('shared workspace in the Workers runtime with two devices and an agent', { skip, timeout: 240000 }, async (t) => {
  const keys = await crypto.subtle.generateKey({ name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['sign', 'verify']);
  const persist = await mkdtemp(join(tmpdir(), 'wsh-ws-'));
  let { mf, url } = await start(keys, persist);
  const base = new URL('/concept-art/studio/', url).href;
  const founderToken = await sign(keys, { email: 'founder@example.com', sub: 'founder' });
  const agentToken = await sign(keys, { type: 'app', common_name: AGENT_ID, sub: '' });
  const founder = nodeClient(base, founderToken), agent = nodeClient(base, agentToken);
  const browser = await pw.chromium.launch();
  const problems = [];
  const device = async (name) => {
    const ctx = await browser.newContext({ ...pw.devices[name], extraHTTPHeaders: { 'Cf-Access-Jwt-Assertion': founderToken } });
    const page = await ctx.newPage();
    page.on('pageerror', (e) => problems.push(`${name}: ${e.message}`));
    // Resource failures are expected here (the deliberate conflict answers 409; the offline step fails requests).
    page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) problems.push(`${name}: ${m.text()}`); });
    await page.goto(`${base}?nosw`);
    await page.waitForFunction(() => window.studio?.api?.workspace?.state.available === true);
    return { ctx, page };
  };
  const ID = 'SYN-T01-agent-delivery-r01';
  const title = (page) => page.evaluate(() => window.studio.project?.slots.title.text);
  const setTitle = (page, text) => page.evaluate((x) => window.studio.api.commit({ text: x }, 'e2e', 'title'), text);
  const toProjects = (page) => page.click('[data-view="projects"]');
  const headOf = async (id) => (await founder.project(id)).project.head;
  try {
    await t.test('the agent token reaches the workspace only', async () => {
      assert.equal((await fetch(base, { headers: { 'Cf-Access-Jwt-Assertion': agentToken } })).status, 403);
      assert.equal((await agent.status()).role, 'agent');
      const stranger = await sign(keys, { type: 'app', common_name: 'unknown.access', sub: '' });
      assert.equal((await fetch(new URL('api/workspace/status', base), { headers: { 'Cf-Access-Jwt-Assertion': stranger } })).status, 403);
    });

    const original = await agentProject(ID);
    await t.test('an agent publishes an editable draft', async () => {
      const r = await agent.publish(original, { note: 'composed from supplied artwork' });
      assert.equal(r.revision.n, 1); assert.equal(r.project.origin, 'agent');
    });

    const ipad = await device('iPad Pro 11');
    await t.test('it appears in the iPad\'s Projects, marked as the agent\'s, and opens byte for byte', async () => {
      await ipad.page.waitForSelector(`[data-shared-row="${ID}"]`);
      assert.match(await ipad.page.locator(`[data-shared-row="${ID}"]`).innerText(), /From Claude Code/);
      assert.match(await ipad.page.locator(`[data-shared-row="${ID}"]`).innerText(), /Not on this device yet/);
      await ipad.page.click(`[data-shared-open="${ID}"]`);
      await ipad.page.waitForFunction((id) => window.studio.project?.id === id && window.studio.view === 'sheet', ID);
      const status = await ipad.page.evaluate(() => window.studio.sourceStatus);
      assert.deepEqual(Object.values(status), Object.values(status).map(() => 'verified'));
      const { parked, ...opened } = await ipad.page.evaluate(() => window.studio.project);
      assert.deepEqual(parked, {}, 'the Studio only adds its empty slot bookkeeping on opening');
      assert.deepEqual(opened, original);
    });

    await t.test('an iPad edit is shared as revision 2', async () => {
      await setTitle(ipad.page, 'Edited on the iPad');
      await toProjects(ipad.page);
      await until(async () => (await headOf(ID)) === 2, 'revision 2');
      const { revisions } = await founder.project(ID);
      assert.equal(revisions[0].by, 'founder'); assert.equal(revisions[0].note, 'from iPad');
      await ipad.page.waitForFunction(() => /Shared · revision 2/.test(document.getElementById('home-drafts').innerText));
    });

    const iphone = await device('iPhone 13');
    await t.test('the iPhone opens the iPad\'s revision', async () => {
      await iphone.page.waitForSelector(`[data-shared-open="${ID}"]`);
      await iphone.page.click(`[data-shared-open="${ID}"]`);
      await iphone.page.waitForFunction((id) => window.studio.project?.id === id, ID);
      assert.equal(await title(iphone.page), 'Edited on the iPad');
    });

    await t.test('both devices change the sheet: both versions are kept, nothing is overwritten', async () => {
      await ipad.page.click(`[data-draft="${ID}"]`); // back into the sheet on the iPad, still at revision 2
      await ipad.page.waitForFunction(() => window.studio.view === 'sheet');
      await setTitle(iphone.page, 'iPhone wording');
      await toProjects(iphone.page);
      await until(async () => (await headOf(ID)) === 3, 'the iPhone revision');
      await setTitle(ipad.page, 'iPad wording');
      await toProjects(ipad.page);
      const list = await until(async () => { const l = (await founder.list()).projects; return l.length === 2 && l; }, 'the kept copy to be shared');
      const copy = list.find((p) => p.id !== ID);
      assert.match(copy.id, new RegExp(`^${ID}-ipad-edits-`));
      assert.equal((await founder.fetchProject(ID)).project.slots.title.text, 'iPhone wording');
      assert.equal((await founder.fetchProject(copy.id)).project.slots.title.text, 'iPad wording');
      assert.equal(await ipad.page.evaluate(() => window.studio.project.id), copy.id, 'the iPad now holds its own edits as the separate draft');
      await ipad.page.waitForFunction(() => /kept beside a change made elsewhere/.test(document.getElementById('home-drafts').innerText));
      // The iPad's draft of the original moved to the iPhone's wording, on this device too.
      assert.equal(await ipad.page.evaluate(async (id) => (await window.studio.api.store.getDraft(id)).project.slots.title.text, ID), 'iPhone wording');
    });

    await t.test('offline edits wait, then go out on reconnect', async () => {
      await iphone.page.click(`[data-draft="${ID}"]`);
      await iphone.page.waitForFunction(() => window.studio.view === 'sheet');
      await iphone.ctx.setOffline(true);
      await setTitle(iphone.page, 'Written offline');
      await toProjects(iphone.page);
      await iphone.page.waitForFunction(() => /Offline/.test(document.getElementById('shared-status').innerText));
      assert.equal(await headOf(ID), 3);
      await iphone.ctx.setOffline(false);
      await until(async () => (await headOf(ID)) === 4, 'the offline edit after reconnecting');
      assert.equal((await founder.fetchProject(ID)).project.slots.title.text, 'Written offline');
    });

    await t.test('the other device catches up on its own when it comes back to Projects', async () => {
      await ipad.page.click('[data-view="projects"]');
      await until(() => ipad.page.evaluate(async (id) => (await window.studio.api.store.getDraft(id)).project.slots.title.text === 'Written offline', ID), 'the iPad to catch up');
    });

    await t.test('history keeps every revision; an old one opens as a copy and can be made the newest', async () => {
      await ipad.page.click(`[data-shared-history="${ID}"]`);
      await ipad.page.waitForSelector(`[data-history-for="${ID}"] [data-shared-copy]`);
      assert.equal(await ipad.page.locator(`[data-history-for="${ID}"] .hist`).count(), 4);
      ipad.page.once('dialog', (d) => d.accept());
      await ipad.page.click(`[data-history-for="${ID}"] [data-shared-restore][data-rev="1"]`);
      await until(async () => (await headOf(ID)) === 5, 'the restore');
      assert.deepEqual((await founder.fetchProject(ID)).project, original);
    });

    await t.test('trash keeps device drafts; delete forever removes only the shared copy', async () => {
      const copy = (await founder.list()).projects.find((p) => p.id !== ID);
      await ipad.page.click(`[data-shared-trash="${copy.id}"]`);
      await until(async () => (await founder.list(true)).projects.length === 1, 'the trash');
      await ipad.page.waitForSelector(`[data-shared-purge="${copy.id}"]`, { state: 'attached' });
      ipad.page.once('dialog', (d) => d.accept());
      await ipad.page.evaluate((id) => { document.getElementById('shared-trash').open = true; document.querySelector(`[data-shared-purge="${id}"]`).click(); }, copy.id);
      await until(async () => (await founder.list(true)).projects.length === 0, 'the purge');
      assert.ok(await ipad.page.evaluate(async (id) => !!(await window.studio.api.store.getDraft(id)), copy.id), 'the draft stays on the iPad');
    });

    await t.test('a 60 MB picture round-trips byte for byte', async () => {
      const big = new Uint8Array(60 * 1024 * 1024);
      big.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
      for (let i = 8, x = 99; i < big.length; i += 4) { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; big[i] = x & 255; big[i + 1] = (x >>> 8) & 255; }
      const t0 = Date.now();
      const h = await founder.ensureBlob(big, 'image');
      const t1 = Date.now();
      const back = await founder.readBlob(h);
      console.log(`# 60 MB up ${((t1 - t0) / 1000).toFixed(1)} s, down ${((Date.now() - t1) / 1000).toFixed(1)} s (local workerd)`);
      assert.equal(Buffer.compare(Buffer.from(back.bytes), Buffer.from(big)), 0);
    });

    await t.test('the shared workspace survives a restart of the runtime', async () => {
      const before = await founder.list();
      await mf.dispose();
      ({ mf, url } = await start(keys, persist));
      const again = nodeClient(new URL('/concept-art/studio/', url).href, founderToken);
      assert.deepEqual((await again.list()).projects.map((p) => [p.id, p.head]), before.projects.map((p) => [p.id, p.head]));
      assert.deepEqual((await again.fetchProject(ID)).project, original);
    });

    await t.test('no page errors on either device', () => assert.deepEqual(problems, []));
  } finally {
    await browser.close();
    await mf.dispose();
    await rm(persist, { recursive: true, force: true });
  }
});
