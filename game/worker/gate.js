// The private link (D-034). The game is served only to someone who has opened the founder's private link,
// whose secret key is a Worker secret (GATE_KEY), never in the repository. Opening the link sets a cookie
// and drops the key from the address; everyone else gets a plain "Not found". Fails closed: with no key
// configured, nobody gets in. Cloudflare Access can be added in front of this later.
//
// Playtester links (D-059). The founder, already let in on their own phone, opens /invite and gets a
// separate playtester link to pass on. Its key is worked out from GATE_KEY and GUEST_ROUND, so there is no
// second secret to set. A playtester gets their own cookie and can play, but can't open /invite. Raising
// GUEST_ROUND and deploying shuts every playtester out and leaves the founder's own link and cookie working.
const GUEST_ROUND = 1;
const enc = new TextEncoder();
async function hash(text) {
  const d = new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode(text)));
  return [...d].map(b => b.toString(16).padStart(2, '0')).join('');
}
const pass = key => hash('wsh-gate:' + key);
const guestKey = key => hash(`wsh-guest-${GUEST_ROUND}:` + key);
const guestPass = key => guestKey(key).then(g => hash('wsh-guest-pass:' + g));
function same(a, b) {   // compare without stopping at the first difference
  if (a.length !== b.length) return false;
  let x = 0;
  for (let i = 0; i < a.length; i++) x |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return x === 0;
}
const QUIET = { 'X-Robots-Tag': 'noindex, nofollow', 'Referrer-Policy': 'no-referrer', 'Cache-Control': 'no-store' };
const notFound = () => new Response('Not found', { status: 404, headers: { ...QUIET, 'Content-Type': 'text/plain' } });
const YEAR = 'Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=31536000';
const enter = (url, cookie) => new Response(null, { status: 302, headers: { ...QUIET,
  Location: url.pathname + url.search, 'Set-Cookie': cookie } });
function cookieOf(request, name) {
  const c = (request.headers.get('Cookie') || '').split(/;\s*/).find(c => c.startsWith(name + '='));
  return c ? c.slice(name.length + 1) : null;
}
function invitePage(link) {
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow">
<title>Invite a playtester</title><style>
body{font:17px/1.5 Georgia,serif;background:#f4ecdb;color:#3b2f24;margin:0;padding:28px 22px;max-width:520px}
h1{font-size:24px;margin:0 0 10px}p{margin:0 0 14px}
code{display:block;word-break:break-all;background:#fffaf0;border:1px solid #d9c9a8;border-radius:10px;padding:12px;font-size:14px}
button{font:inherit;font-size:18px;margin:16px 0;padding:12px 20px;border:0;border-radius:24px;background:#5b4a7a;color:#fff}
small{color:#7a6a55}</style></head><body>
<h1>Invite a playtester</h1>
<p>Send this link to someone you'd like to let in. It opens the game in their own browser, with a garden of their own. Your link and your garden aren't touched.</p>
<code id="l">${link}</code>
<button id="b">Copy link</button>
<p><small>Anyone holding this link can get in, so pass it only to people you mean to. Every playtester link can be shut off at once later, without changing yours.</small></p>
<script>document.getElementById('b').onclick=async()=>{try{await navigator.clipboard.writeText(document.getElementById('l').textContent);document.getElementById('b').textContent='Copied'}catch(e){}};</script>
</body></html>`;
  return new Response(html, { status: 200, headers: { ...QUIET, 'Content-Type': 'text/html; charset=utf-8' } });
}

export default {
  async fetch(request, env) {
    const key = env.GATE_KEY;
    if (!key || key.length < 24) return notFound();
    const url = new URL(request.url), want = await pass(key), guestWant = await guestPass(key);

    const given = url.searchParams.get('k');
    if (given !== null) {
      if (!same(await pass(given), want)) return notFound();
      url.searchParams.delete('k');
      return enter(url, `wsh=${want}; ${YEAR}`);
    }
    const guestGiven = url.searchParams.get('g');
    if (guestGiven !== null) {
      if (!same(await hash('wsh-guest-pass:' + guestGiven), guestWant)) return notFound();
      url.searchParams.delete('g');
      return enter(url, `wshg=${guestWant}; ${YEAR}`);
    }

    const founder = cookieOf(request, 'wsh'), guest = cookieOf(request, 'wshg');
    const isFounder = founder !== null && same(founder, want);
    const isGuest = !isFounder && guest !== null && same(guest, guestWant);
    if (!isFounder && !isGuest) return notFound();

    if (url.pathname === '/invite') {
      if (!isFounder) return notFound();
      return invitePage(`${url.origin}/?g=${await guestKey(key)}`);
    }

    const res = await env.ASSETS.fetch(request), out = new Response(res.body, res);
    // these files are named after what's in them, so a phone that has one never needs to ask about it again. Kept by that phone only
    if (res.ok && /^\/(a\/.+\.[0-9a-f]{12}\.gz\.bin|game\.[0-9a-f]{12}\.js)$/.test(url.pathname)) out.headers.set('Cache-Control', 'private, max-age=31536000, immutable');
    out.headers.set('X-Robots-Tag', QUIET['X-Robots-Tag']); out.headers.set('Referrer-Policy', QUIET['Referrer-Policy']);
    return out;
  },
};
