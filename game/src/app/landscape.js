// Keep the normal generator available for offline pages and browsers that
// block workers. Never hold a second copy of a finished landscape.
export function startLandscape(source) {
  const send = startWorker(source);
  return send && ((trees, obstacles) => send({ trees, obstacles }));
}

// Single-use workers return null on failure so callers can build locally.
export function startWorker(source, timeout = 60000) {
  if (!source || typeof Worker === 'undefined') return null;
  let worker, url, timer, finish;
  const result = new Promise(resolve => { finish = resolve; });
  const close = data => {
    clearTimeout(timer);
    worker?.terminate();
    if (url) URL.revokeObjectURL(url);
    finish(data);
  };
  try {
    url = URL.createObjectURL(new Blob([source], { type: 'text/javascript' }));
    worker = new Worker(url);
    worker.onmessage = event => close(event.data);
    worker.onerror = event => { event.preventDefault(); close(null); };
    worker.onmessageerror = () => close(null);
    timer = setTimeout(() => close(null), timeout);
  } catch {
    close(null);
    return null;
  }
  return data => {
    try { worker.postMessage(data); } catch { close(null); }
    return result;
  };
}
