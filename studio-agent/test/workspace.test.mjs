// Studio agent delivery into the shared workspace (M6 Stage 2): the command line publishes a composed draft, reads
// it back byte for byte, and refuses what an agent may not do. The Studio's real Worker answers, behind a stand-in
// for Cloudflare Access that admits one service token (headers in, signed JWT out) and refuses everything else.
// Durable Objects run on an in-memory store. Synthetic pictures only; no outside network.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawn } from 'node:child_process';
import worker, { resetKeyCache } from '../../concept-art/studio/deploy/worker.js';
import { memoryEnv } from '../../concept-art/studio/test/fixtures/workspace-memory.mjs';
import { parseProject, serializeProject } from '../../concept-art/studio/src/model.js';
import { setReview } from '../../concept-art/studio/src/production.js';
import { REPO } from '../lib/studio.mjs';
import { writeBatch } from './fixtures/synthetic-art.mjs';

const CLI = join(REPO, 'studio-agent/cli.mjs');
const TEAM = 'https://agent-test.cloudflareaccess.com';
const AUD = 'e'.repeat(64);
const CLIENT = { id: 'synthetic-agent.access', secret: 'synthetic-secret-not-real' };
const b64u = (b) => Buffer.from(b).toString('base64url');
const now = () => Math.floor(Date.now() / 1000);
const tmp = () => mkdtempSync(join(tmpdir(), 'wsh-agent-ws-'));
let keys, server, base, env;

async function sign(claims) {
  const h = b64u(JSON.stringify({ alg: 'RS256', kid: 'k1' })), p = b64u(JSON.stringify({ iss: TEAM, aud: [AUD], iat: now(), nbf: now(), exp: now() + 600, ...claims }));
  return `${h}.${p}.${b64u(await crypto.subtle.sign('RSASSA-PKCS1-v1_5', keys.privateKey, new TextEncoder().encode(`${h}.${p}`)))}`;
}

test.before(async () => {
  keys = await crypto.subtle.generateKey({ name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['sign', 'verify']);
  const jwk = await crypto.subtle.exportKey('jwk', keys.publicKey);
  const real = globalThis.fetch;
  globalThis.fetch = async (url, init) => (String(url) === `${TEAM}/cdn-cgi/access/certs` ? Response.json({ keys: [{ kty: 'RSA', kid: 'k1', n: jwk.n, e: jwk.e }] }) : real(url, init));
  resetKeyCache();
  env = memoryEnv({ TEAM_DOMAIN: TEAM, POLICY_AUD: AUD, STUDIO_AGENT_CLIENT_IDS: `${CLIENT.id}:Claude Code` });
  server = createServer(async (req, res) => {
    // Access: a known service token gets a signed assertion; anything else gets Access's own refusal page.
    if (req.headers['cf-access-client-id'] !== CLIENT.id || req.headers['cf-access-client-secret'] !== CLIENT.secret) { res.writeHead(403, { 'Content-Type': 'text/html' }).end('<html>Forbidden</html>'); return; }
    const chunks = []; for await (const c of req) chunks.push(c);
    const headers = new Headers(Object.entries(req.headers).filter(([k]) => !k.startsWith('cf-access-client')));
    headers.set('Cf-Access-Jwt-Assertion', await sign({ type: 'app', common_name: CLIENT.id, sub: '' }));
    const body = chunks.length ? Buffer.concat(chunks) : undefined;
    const r = await worker.fetch(new Request(`http://${req.headers.host}${req.url}`, { method: req.method, headers, body }), env, {});
    res.writeHead(r.status, Object.fromEntries(r.headers)).end(Buffer.from(await r.arrayBuffer()));
  });
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
  base = `http://127.0.0.1:${server.address().port}/concept-art/studio/`;
});
test.after(() => server.close());

function cli(args, { creds = CLIENT, url = base } = {}) {
  return new Promise((ok) => {
    const e = { ...process.env, STUDIO_WORKSPACE_URL: url ?? '', CF_ACCESS_CLIENT_ID: creds?.id ?? '', CF_ACCESS_CLIENT_SECRET: creds?.secret ?? '' };
    if (!url) delete e.STUDIO_WORKSPACE_URL;
    if (!creds) { delete e.CF_ACCESS_CLIENT_ID; delete e.CF_ACCESS_CLIENT_SECRET; }
    const p = spawn(process.execPath, [CLI, ...args], { env: e });
    let out = '', err = '';
    p.stdout.on('data', (d) => { out += d; }); p.stderr.on('data', (d) => { err += d; });
    p.on('close', (code) => ok({ code, out, err }));
  });
}

// A composed draft from the Stage 1 BOT-023 job and a synthetic batch, written as the agent delivers it.
async function composedDraft(dir) {
  const job = JSON.parse(readFileSync(join(REPO, 'studio-agent/jobs/BOT-023-species-study-r01.job.json'), 'utf8'));
  const art = writeBatch(join(dir, 'in'), [{ file: 'a.png', width: 700, height: 760 }, { file: 'b.png', width: 900, height: 600, scene: true }]);
  job.intake = 'in'; job.artwork = [{ id: 'p1', file: 'a.png' }, { id: 'p2', file: 'b.png' }];
  const first = Object.keys(job.panels ?? {})[0];
  job.panels = first ? { [first]: { ...job.panels[first], art: 'p1' } } : {};
  writeFileSync(join(dir, 'job.json'), JSON.stringify(job));
  return { job: join(dir, 'job.json'), art };
}

test('status reports the agent and the workspace', async () => {
  const r = await cli(['status']);
  assert.equal(r.code, 0, r.err);
  assert.match(r.err, /Signed in as agent "Claude Code"/);
});

test('run --publish composes, checks and delivers the draft into Projects; pull reads it back identical', async () => {
  const dir = tmp();
  const { job } = await composedDraft(dir);
  const r = await cli(['run', job, '--no-browser', '--publish', '--out', join(dir, 'out'), '--actor', 'Claude Code']);
  assert.equal(r.code, 0, r.err);
  assert.match(r.err, /Delivered (\S+) to the shared workspace as revision 1\. It is in the Studio under Projects → Shared workspace, marked From Claude Code/);
  const id = /Delivered (\S+) to/.exec(r.err)[1];
  const sent = readFileSync(join(dir, 'out', `${id}.wsh-studio.json`), 'utf8');
  const pulled = join(dir, 'pulled.json');
  const p = await cli(['pull', id, '--out', pulled]);
  assert.equal(p.code, 0, p.err);
  assert.match(p.err, new RegExp(`--base ${id}@1`));
  assert.equal(serializeProject(parseProject(readFileSync(pulled, 'utf8'))), serializeProject(parseProject(sent)), 'the pulled project is the delivered one');
  // Sending the same draft again changes nothing; sending it changed is refused, because it already exists.
  const again = await cli(['publish', join(dir, 'out', `${id}.wsh-studio.json`)]);
  assert.equal(again.code, 0, again.err); assert.match(again.err, /as revision 1/);
  const changed = parseProject(sent); changed.asset.title = 'changed by the agent';
  writeFileSync(join(dir, 'changed.json'), serializeProject(changed));
  const refused = await cli(['publish', join(dir, 'changed.json')]);
  assert.equal(refused.code, 1); assert.match(refused.err, /new drafts only/);
});

test('an agent cannot deliver reviews or locks of its own, and needs a named base to carry the founder\'s', async () => {
  const dir = tmp();
  const { job } = await composedDraft(dir);
  const r = await cli(['compose', job, '--out', join(dir, 'out')]);
  assert.equal(r.code, 0, r.err);
  const file = join(dir, 'out', readFileSync(join(dir, 'out', 'findings.json'), 'utf8').match(/"file": ".*?([^/"]+\.wsh-studio\.json)"/)[1]);
  const p = parseProject(readFileSync(file, 'utf8'));
  const slot = Object.keys(p.slots).find((k) => p.slots[k].source);
  const reviewed = setReview(p, slot, 'approved', 'self-approved');
  writeFileSync(join(dir, 'reviewed.json'), serializeProject(reviewed));
  const noBase = await cli(['publish', join(dir, 'reviewed.json')]);
  assert.equal(noBase.code, 1); assert.match(noBase.err, /carries the founder's reviews or locks/);
  const fakeBase = await cli(['publish', join(dir, 'reviewed.json'), '--base', `${p.id}@1`]);
  assert.equal(fakeBase.code, 1); assert.match(fakeBase.err, /not in the shared workspace|cannot set reviews/);
});

test('without the right token, or without an address, nothing is sent', async () => {
  const dir = tmp();
  const wrong = await cli(['status'], { creds: { id: CLIENT.id, secret: 'wrong' } });
  assert.equal(wrong.code, 1); assert.match(wrong.err, /Access refused the token|refused this request/);
  const none = await cli(['status'], { creds: null });
  assert.equal(none.code, 1);
  const half = await cli(['status'], { creds: { id: CLIENT.id, secret: '' } });
  assert.equal(half.code, 1); assert.match(half.err, /Set both/);
  const noUrl = await cli(['publish', join(dir, 'x.json')], { url: null });
  assert.equal(noUrl.code, 1); assert.match(noUrl.err, /Name the hosted Studio/);
  const plain = await cli(['status'], { url: 'http://studio.example/' });
  assert.equal(plain.code, 1); assert.match(plain.err, /HTTPS only/);
});
