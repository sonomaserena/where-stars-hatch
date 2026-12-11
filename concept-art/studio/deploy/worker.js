// Guard for the private Studio deployment (D-025). Cloudflare Access is attached to this Worker and signs
// the founder in before any request reaches it; this code is the second lock. Workers with static assets
// do not receive ctx.access, so the guard verifies the Access JWT itself (Cf-Access-Jwt-Assertion):
// RS256 signature against the team's published keys, issuer, audience, expiry and not-before. Anything
// missing, malformed or unverifiable gets 403 "locked", so if Access were ever detached the Studio would
// stay closed rather than go public. No dependencies: Web Crypto only. Read-only (GET/HEAD) everywhere
// except the optional Sunburst routes under /concept-art/studio/api/sunburst/ (M5, deploy/sunburst.js),
// which run only after the same Access check and never expose the OpenAI key, and the shared workspace under
// /concept-art/studio/api/workspace/ (M6 Stage 2, deploy/workspace.js).
//
// Who is asking decides what they may reach. A founder sign-in (an Access identity) reaches everything, as before. An Access service token reaches only the shared workspace, and only when its client id is
// listed in STUDIO_AGENT_CLIENT_IDS ("<client id>:<label>,..."); that is how Codex or Claude Code deliver drafts.
// Any other service token gets "locked", so adding a service-token rule to Access never opens the Studio itself.
import { handleSunburst } from './sunburst.js';
import { handleWorkspace, API as WORKSPACE_API } from './workspace.js';
export { SunburstLedger } from './sunburst.js';
export { WorkspaceIndex, WorkspaceShard } from './workspace.js';
const LOCKED = `<!doctype html><meta charset="utf-8"><meta name="robots" content="noindex">
<title>Concept Art Studio · locked</title><body style="font:17px Georgia,serif;background:#EFE4D4;color:#4F202B;padding:40px">
<h1 style="font-weight:700">Concept Art Studio</h1><p>This private workspace is locked. Sign-in protection is not active for this address.</p>`;

const HARDEN = {
  'X-Robots-Tag': 'noindex, nofollow',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'no-referrer',
  'Cache-Control': 'private, no-cache',
};
const SKEW = 60; // seconds of clock tolerance

const enc = new TextEncoder();
const b64url = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (s.length % 4)) % 4)), (c) => c.charCodeAt(0));
const json = (s) => JSON.parse(new TextDecoder().decode(b64url(s)));

let jwks = { url: '', at: 0, keys: new Map() };
async function keyFor(teamDomain, kid, now, fetchImpl) {
  const url = `${teamDomain}/cdn-cgi/access/certs`;
  // Refetch hourly, or when an unknown key id appears (Access rotates keys), at most every 30 s.
  const fresh = jwks.url === url && now - jwks.at < 3600;
  if (!fresh || (!jwks.keys.has(kid) && now - jwks.at > 30)) {
    const res = await fetchImpl(url, { cf: { cacheTtl: 300 } });
    if (!res.ok) throw Error('certs unavailable');
    const keys = new Map();
    for (const k of (await res.json()).keys ?? []) {
      if (k.kty !== 'RSA' || !k.kid) continue;
      keys.set(k.kid, await crypto.subtle.importKey('jwk', { kty: 'RSA', n: k.n, e: k.e, alg: 'RS256', ext: true }, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']));
    }
    jwks = { url, at: now, keys };
  }
  return jwks.keys.get(kid);
}

// Returns the verified claims, or throws. Exported for tests.
export async function verifyAccessJwt(token, { teamDomain, aud }, { now = Math.floor(Date.now() / 1000), fetchImpl = fetch } = {}) {
  if (!teamDomain || !/^https:\/\/[a-z0-9-]+\.cloudflareaccess\.com$/.test(teamDomain) || !aud) throw Error('guard not configured');
  const parts = (token ?? '').split('.');
  if (parts.length !== 3) throw Error('no token');
  const header = json(parts[0]);
  if (header.alg !== 'RS256' || !header.kid) throw Error('unexpected algorithm');
  const key = await keyFor(teamDomain, header.kid, now, fetchImpl);
  if (!key) throw Error('unknown key');
  const ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, b64url(parts[2]), enc.encode(`${parts[0]}.${parts[1]}`));
  if (!ok) throw Error('bad signature');
  const c = json(parts[1]);
  if (c.iss !== teamDomain) throw Error('wrong issuer');
  if (!(Array.isArray(c.aud) ? c.aud : [c.aud]).includes(aud)) throw Error('wrong audience');
  if (typeof c.exp !== 'number' || c.exp + SKEW < now) throw Error('expired');
  if (typeof c.nbf === 'number' && c.nbf - SKEW > now) throw Error('not yet valid');
  return c;
}
export function resetKeyCache() { jwks = { url: '', at: 0, keys: new Map() }; }

// A sign-in (any verified token that is not a service token) is the founder, exactly as before Stage 2. A service
// token (Access puts its client id in common_name and leaves sub empty) is an agent only if it is listed.
export function roleOf(claims, env) {
  const cn = typeof claims.common_name === 'string' ? claims.common_name : '';
  if (!('common_name' in claims)) return { role: 'founder', label: 'founder' };
  if (!cn || (typeof claims.email === 'string' && claims.email)) return null;
  for (const entry of String(env.STUDIO_AGENT_CLIENT_IDS ?? '').split(',')) {
    const at = entry.indexOf(':');
    const id = (at < 0 ? entry : entry.slice(0, at)).trim(), label = at < 0 ? '' : entry.slice(at + 1).trim();
    if (id && id === cn) return { role: 'agent', label: label || 'agent' };
  }
  return null;
}

const locked = () => new Response(LOCKED, { status: 403, headers: { 'Content-Type': 'text/html; charset=utf-8', ...HARDEN } });

export default {
  async fetch(request, env, ctx) {
    let who;
    try {
      who = roleOf(await verifyAccessJwt(request.headers.get('Cf-Access-Jwt-Assertion'), { teamDomain: env.TEAM_DOMAIN, aud: env.POLICY_AUD }), env);
    } catch { return locked(); }
    if (!who) return locked();
    const url = new URL(request.url);
    if (url.pathname.startsWith(WORKSPACE_API)) {
      try { return await handleWorkspace(request, env, ctx, url, who); }
      catch { return new Response(JSON.stringify({ error: 'server', plain: 'The shared workspace hit an error. Your drafts on this device are unaffected.' }), { status: 500, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } }); }
    }
    if (who.role !== 'founder') return new Response(JSON.stringify({ error: 'agent-scope', plain: 'An agent token reaches the shared workspace only.' }), { status: 403, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...HARDEN } });
    if (url.pathname.startsWith('/concept-art/studio/api/')) {
      if (url.pathname.startsWith('/concept-art/studio/api/sunburst/')) {
        try { return await handleSunburst(request, env, ctx, url); }
        catch { return new Response(JSON.stringify({ error: 'server', plain: 'The Studio server hit an error. Nothing further was sent.' }), { status: 500, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } }); }
      }
      return new Response('Not found', { status: 404, headers: { 'Cache-Control': 'no-store' } });
    }
    if (request.method !== 'GET' && request.method !== 'HEAD') return new Response('Read-only', { status: 405, headers: { Allow: 'GET, HEAD' } });
    if (url.pathname === '/' || url.pathname === '/index.html') return Response.redirect(new URL('/concept-art/studio/', url), 302);
    const res = await env.ASSETS.fetch(request);
    const out = new Response(res.body, res);
    for (const [k, v] of Object.entries(HARDEN)) out.headers.set(k, v);
    return out;
  },
};
