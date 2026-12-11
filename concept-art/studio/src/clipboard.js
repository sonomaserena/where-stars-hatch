// Copying text the way Safari allows it. WebKit permits a clipboard write only while the tap that asked for it is
// still being handled. Text that is ready is written at once, before any await. Text that still needs fetching is
// handed over as a promise inside a ClipboardItem, which WebKit accepts during the tap and fills when the text
// arrives. If every route is refused, the caller gets the text back to show in full (src/text-viewer.js).
// No DOM at import; env stands in for globalThis in tests.

// source: a string, or a promise of one. Resolves { ok, text, error }.
export function copyToClipboard(source, env = globalThis) {
  const nav = env.navigator;
  if (typeof source === 'string') {
    // Synchronous up to the clipboard call: the tap's permission is still current.
    let first;
    try { first = nav?.clipboard?.writeText ? nav.clipboard.writeText(source) : Promise.reject(Error('No clipboard')); } catch (e) { first = Promise.reject(e); }
    return first.then(() => ({ ok: true, text: source }), () => legacyCopy(source, env));
  }
  const text = Promise.resolve(source);
  if (nav?.clipboard?.write && typeof env.ClipboardItem === 'function') {
    let write;
    try {
      const blob = text.then((t) => new Blob([t], { type: 'text/plain' }));
      write = nav.clipboard.write([new env.ClipboardItem({ 'text/plain': blob })]);
    } catch (e) { write = Promise.reject(e); }
    return write.then(
      () => text.then((t) => ({ ok: true, text: t })),
      () => text.then((t) => retry(t, env), (error) => ({ ok: false, text: null, error })),
    );
  }
  return text.then((t) => retry(t, env), (error) => ({ ok: false, text: null, error }));
}

// After the text arrived: browsers with a longer activation window (Chromium) still accept these.
async function retry(t, env) {
  try { await env.navigator.clipboard.writeText(t); return { ok: true, text: t }; } catch { return legacyCopy(t, env); }
}

function legacyCopy(t, env) {
  const doc = env.document;
  let ok = false;
  try {
    const a = doc.createElement('textarea');
    a.value = t; a.setAttribute('readonly', ''); a.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
    doc.body.appendChild(a); a.select(); a.setSelectionRange?.(0, t.length);
    ok = !!doc.execCommand?.('copy');
    a.remove();
  } catch { ok = false; }
  return { ok, text: t };
}
