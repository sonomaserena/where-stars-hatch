// What's still being made ready to draw (D-135). A thing is done when the browser says so, whether or not it's ever drawn again, and nobody
// waits on it for longer than `most` seconds: better a sleeve that turns up late than a neighbour who never does. Engine-free.
export function createMaking({ now = () => performance.now() / 1000, most = 4 } = {}) {
  const left = new Map();
  return {
    add(what) { if (!left.has(what)) left.set(what, now()); }, done(what) { left.delete(what); }, get size() { return left.size; },
    /** ready: asks the browser about one of them */
    all(ready) { for (const [what, since] of left) if (ready(what) || now() - since > most) left.delete(what); return !left.size; },
  };
}
