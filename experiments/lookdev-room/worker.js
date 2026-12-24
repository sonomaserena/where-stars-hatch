// The room behind a private link, as the fox and the game are (D-034). The key is the Worker secret GATE_KEY, never in Git.
// Opening the link sets a cookie and drops the key from the address. Everyone else gets "Not found", for every file.
// With no key set, nobody gets in.
const QUIET = { 'X-Robots-Tag': 'noindex, nofollow', 'Referrer-Policy': 'no-referrer' };
const no = () => new Response('Not found', { status: 404, headers: { ...QUIET, 'Cache-Control': 'no-store', 'Content-Type': 'text/plain' } });
const pass = async k => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('wsh-lookdev:' + k)))].map(b => b.toString(16).padStart(2, '0')).join('');
const same = (a, b) => { if (a.length !== b.length) return false; let x = 0; for (let i = 0; i < a.length; i++) x |= a.charCodeAt(i) ^ b.charCodeAt(i); return x === 0; };
export default { async fetch(request, env) {
  const key = env.GATE_KEY; if (!key || key.length < 24) return no();
  const url = new URL(request.url), want = await pass(key), given = url.searchParams.get('k');
  if (given !== null) return same(await pass(given), want) ? new Response(null, { status: 302, headers: { ...QUIET, 'Cache-Control': 'no-store', Location: '/', 'Set-Cookie': `room=${want}; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=31536000` } }) : no();
  const c = (request.headers.get('Cookie') || '').split(/;\s*/).find(c => c.startsWith('room=')); if (!c || !same(c.slice(5), want)) return no();
  const got = await env.ASSETS.fetch(request); if (got.status === 404) return no();
  const out = new Response(got.body, got); for (const k in QUIET) out.headers.set(k, QUIET[k]); out.headers.set('Cache-Control', 'private, no-cache'); return out;
} };
