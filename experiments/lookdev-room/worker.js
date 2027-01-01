// The room behind private links, as the fox and the game are (D-034). The key is the Worker secret GATE_KEY, never in Git.
// Serena's link sets a cookie and drops the key from the address. Everyone else gets "Not found", for every file.
// With no key set, nobody gets in.
//
// A guest link (/g/<key>/) is for someone she passes it to, Gemini first. It works without cookies, which a reader that only
// fetches pages may not keep. Its key is worked out from GATE_KEY and GUEST_ROUND, as the game's playtester links are (D-059).
// Raising GUEST_ROUND and publishing shuts every guest out and leaves Serena's own link working.
export const GUEST_ROUND = 1;
const QUIET = { 'X-Robots-Tag': 'noindex, nofollow', 'Referrer-Policy': 'no-referrer' };
const no = () => new Response('Not found', { status: 404, headers: { ...QUIET, 'Cache-Control': 'no-store', 'Content-Type': 'text/plain' } });
const hash = async t => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))].map(b => b.toString(16).padStart(2, '0')).join('');
const pass = k => hash('wsh-lookdev:' + k), guestKey = k => hash(`wsh-lookdev-guest-${GUEST_ROUND}:` + k);
const same = (a, b) => { if (a.length !== b.length) return false; let x = 0; for (let i = 0; i < a.length; i++) x |= a.charCodeAt(i) ^ b.charCodeAt(i); return x === 0; };
async function file(env, url, name) {
  const got = await env.ASSETS.fetch(new Request(new URL('/' + name, url))); if (got.status !== 200) return no();
  const out = new Response(got.body, got); for (const k in QUIET) out.headers.set(k, QUIET[k]); out.headers.set('Cache-Control', 'private, no-cache'); return out;
}
export default { async fetch(request, env) {
  const key = env.GATE_KEY; if (!key || key.length < 24 || !['GET', 'HEAD'].includes(request.method)) return no();
  const url = new URL(request.url), want = await pass(key), given = url.searchParams.get('k'), guest = url.pathname.match(/^\/g\/([0-9a-f]{64})\/(.*)$/);
  if (guest) {
    // Only canonical room paths. Reject encoded aliases before ASSETS can decode them.
    const path = guest[2];
    if (!/^[A-Za-z0-9._/-]*$/.test(path) || path.startsWith('/') ||
        /^characters(?:\/|$)/i.test(path)) return no();
    return same(guest[1], await guestKey(key)) ? file(env, url, path) : no();
  }
  if (given !== null) return same(await pass(given), want) ? new Response(null, { status: 302, headers: { ...QUIET, 'Cache-Control': 'no-store', Location: '/', 'Set-Cookie': `room=${want}; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=31536000` } }) : no();
  const c = (request.headers.get('Cookie') || '').split(/;\s*/).find(c => c.startsWith('room=')); if (!c || !same(c.slice(5), want)) return no();
  return file(env, url, url.pathname.slice(1));
} };
