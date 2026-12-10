// Guard for the private Studio deployment (D-025). Cloudflare Access is attached to this Worker and
// signs the founder in before any request reaches it; this code is the second lock. It serves files
// only when Access has run for the request (ctx.access), so if the Access application were ever
// removed or detached the Studio would answer "locked" instead of going public. Read-only: GET/HEAD.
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

export default {
  async fetch(request, env, ctx) {
    if (!ctx.access || !ctx.access.aud) {
      return new Response(LOCKED, { status: 403, headers: { 'Content-Type': 'text/html; charset=utf-8', ...HARDEN } });
    }
    if (request.method !== 'GET' && request.method !== 'HEAD') return new Response('Read-only', { status: 405, headers: { Allow: 'GET, HEAD' } });
    const url = new URL(request.url);
    if (url.pathname === '/' || url.pathname === '/index.html') return Response.redirect(new URL('/concept-art/studio/', url), 302);
    const res = await env.ASSETS.fetch(request);
    const out = new Response(res.body, res);
    for (const [k, v] of Object.entries(HARDEN)) out.headers.set(k, v);
    return out;
  },
};
