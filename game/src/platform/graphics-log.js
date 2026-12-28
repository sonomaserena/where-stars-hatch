// Private test build only. Keep one interrupted startup and one confirmed loss
// in this tab. Never persist an exception, a URL or a player/save object.
const LOADING = 'wsh-graphics-loading', LOSS = 'wsh-graphics-loss';
function get(key) { try { return sessionStorage.getItem(key); } catch { return null; } }
function put(key, value) {
  try { if (value) sessionStorage.setItem(key, value); else sessionStorage.removeItem(key); } catch {}
}

export function graphicsLog(canvas, build) {
  const previous = get(LOADING);
  let stage = '', loading = false, lost = false, loss = get(LOSS), initial = '', memory;
  const size = () => canvas.width + ' × ' + canvas.height;
  const describe = () => {
    const m = memory?.();
    const mb = n => Math.round(n / 1048576);
    return build + ' · ' + stage + (initial ? ' · ' + size() : '') +
      (m ? ' · textures ' + mb(m.pictures) + ' MiB, buffers ' + mb(m.shapes) + ' MiB' : '');
  };
  function finish() { loading = false; put(LOADING, null); }
  canvas.addEventListener('webglcontextlost', () => {
    loss = describe();
    lost = true;
    put(LOSS, loss);
    finish();
  });
  canvas.addEventListener('webglcontextrestored', () => { lost = false; });
  return {
    start() { loading = true; stage = 'starting'; put(LOADING, describe()); },
    ready(renderer) {
      initial = size();
      memory = renderer.memory;
    },
    step(name) {
      if (lost || !stage) return;
      stage = name;
      if (loading) put(LOADING, describe());
    },
    finish,
    note() {
      return [loss && 'Last graphics loss in this tab · ' + loss,
        previous && 'Previous loading step · ' + previous].filter(Boolean).join('\n');
    },
    report() {
      return ['Initial drawing size · ' + initial, this.note()].filter(Boolean);
    },
  };
}
