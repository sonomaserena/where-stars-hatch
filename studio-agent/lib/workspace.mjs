// Delivery into the Studio's shared workspace (M6 Stage 2, D-042): publish an agent's draft so it appears in the
// founder's Projects on every device, read a shared project back, and report the workspace's state. Uses the
// Studio's own protocol client, so what the agent sends is checked exactly as the Studio checks its own uploads.
//
// The Studio sits behind Cloudflare Access. An agent signs in with an Access service token, given as
// CF_ACCESS_CLIENT_ID and CF_ACCESS_CLIENT_SECRET, or injected by the session's network proxy. The Studio lets a
// service token in only when the founder has listed its client id; it may then deliver new drafts and nothing else.
import { createClient, WorkspaceError } from '../../concept-art/studio/src/workspace-client.js';
import { protectedState } from '../../concept-art/studio/src/workspace-core.js';
import { Refusal } from './compose.mjs';

export function workspaceConfig(args = {}, env = process.env) {
  const given = args.workspace ?? env.STUDIO_WORKSPACE_URL;
  if (!given) throw new Refusal(['Name the hosted Studio: --workspace https://<studio address>/concept-art/studio/ or STUDIO_WORKSPACE_URL.']);
  let url;
  try { url = new URL(given); } catch { throw new Refusal([`${given} is not an address.`]); }
  const local = ['127.0.0.1', 'localhost'].includes(url.hostname);
  if (url.protocol !== 'https:' && !local) throw new Refusal(['The shared workspace is reached over HTTPS only.']);
  const base = new URL('/concept-art/studio/', url).href;
  const id = env.CF_ACCESS_CLIENT_ID, secret = env.CF_ACCESS_CLIENT_SECRET;
  if (!!id !== !!secret) throw new Refusal(['Set both CF_ACCESS_CLIENT_ID and CF_ACCESS_CLIENT_SECRET, or neither (when the network proxy supplies the token).']);
  const headers = id ? { 'CF-Access-Client-Id': id, 'CF-Access-Client-Secret': secret } : {};
  return { base, headers };
}

const explain = (e) => {
  if (!(e instanceof WorkspaceError)) return [`The shared workspace could not be reached: ${e.message}. In a proxied environment, run Node with NODE_USE_ENV_PROXY=1.`];
  const hint = {
    locked: 'Access refused the token, or the Studio does not list its client id in STUDIO_AGENT_CLIENT_IDS.',
    unreachable: 'The answer was not the shared workspace (an Access sign-in page usually means no service token was sent).',
    unavailable: 'The shared workspace is not switched on for this Studio yet.',
    'agent-scope': 'This token may reach the shared workspace only.',
    'agent-new-only': 'Publish under a new project id; the founder\'s copy is never changed by an agent.',
    'agent-protected': 'Reviews and locks can only be carried over unchanged from a shared revision: pass --base <id>@<revision>.',
  }[e.code];
  return [e.message, ...(hint ? [hint] : [])];
};
async function guarded(fn) { try { return await fn(); } catch (e) { throw new Refusal(explain(e)); } }

export async function workspaceStatus(cfg) {
  return guarded(() => createClient(cfg).status());
}

// base: "<id>@<revision>" of the shared revision the draft continues, when it carries the founder's reviews or locks.
export async function publishProject(project, cfg, { note = '', base = null, say = () => {} } = {}) {
  let b = null;
  if (base) {
    const m = /^(.+)@(\d+)$/.exec(base);
    if (!m) throw new Refusal(['--base takes <project id>@<revision>, as `pull` prints it.']);
    b = { id: m[1], rev: Number(m[2]) };
  }
  const ps = protectedState(project);
  if (!b && (Object.keys(ps.review).length || Object.keys(ps.locked).length || ps.reviewLog.length)) {
    throw new Refusal(['This draft carries the founder\'s reviews or locks. An agent may deliver them only unchanged from a shared revision: pull that revision, compose from it, and publish with --base <id>@<revision>.']);
  }
  const client = createClient(cfg);
  let last = 0;
  return guarded(() => client.publish(project, { note, base: b, onProgress: ({ done, total, pictures }) => {
    if (total && (done === total || done - last > 8e6)) { last = done; say(`  ${pictures} picture${pictures === 1 ? '' : 's'}: ${(done / 1e6).toFixed(1)} of ${(total / 1e6).toFixed(1)} MB sent`); }
  } }));
}

export async function pullProject(id, cfg, { rev = null } = {}) {
  return guarded(() => createClient(cfg).fetchProject(id, { rev }));
}
