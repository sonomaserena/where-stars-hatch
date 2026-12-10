// The private link (D-034). The game is served only to someone who has opened the founder's private link,
// whose secret key is a Worker secret (GATE_KEY), never in the repository. Opening the link sets a cookie
// and drops the key from the address; everyone else gets a plain "Not found". Fails closed: with no key
// configured, nobody gets in. Cloudflare Access can be added in front of this later.
const enc = new TextEncoder();
async function pass(key) {
  const d = new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode('wsh-gate:' + key)));
  return [...d].map(b => b.toString(16).padStart(2, '0')).join('');
}
function same(a, b) {   // compare without stopping at the first difference
  if (a.length !== b.length) return false;
  let x = 0;
  for (let i = 0; i < a.length; i++) x |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return x === 0;
}
const QUIET = { 'X-Robots-Tag': 'noindex, nofollow', 'Referrer-Policy': 'no-referrer', 'Cache-Control': 'no-store' };
const notFound = () => new Response('Not found', { status: 404, headers: { ...QUIET, 'Content-Type': 'text/plain' } });

export default {
  async fetch(request, env) {
    const key = env.GATE_KEY;
    if (!key || key.length < 24) return notFound();
    const url = new URL(request.url), want = await pass(key);
    const given = url.searchParams.get('k');
    if (given !== null) {
      if (!same(await pass(given), want)) return notFound();
      url.searchParams.delete('k');
      return new Response(null, { status: 302, headers: { ...QUIET, Location: url.pathname + url.search,
        'Set-Cookie': `wsh=${want}; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=31536000` } });
    }
    const cookie = (request.headers.get('Cookie') || '').split(/;\s*/).find(c => c.startsWith('wsh='));
    if (!cookie || !same(cookie.slice(4), want)) return notFound();
    const res = await env.ASSETS.fetch(request), out = new Response(res.body, res);
    out.headers.set('X-Robots-Tag', QUIET['X-Robots-Tag']); out.headers.set('Referrer-Policy', QUIET['Referrer-Policy']);
    return out;
  },
};
