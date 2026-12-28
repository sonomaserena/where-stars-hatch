// How smoothly it runs (D-140): the last while of ordinary play, and windows of their own for the timed test. Engine-free.
// KEEP: about ten minutes at sixty a second. The list used to grow for as long as anybody played
export const KEEP = 36000;
export function stats(list) {
  const dts = Array.from(list, d => d * 1000).sort((a, b) => a - b); if (!dts.length) return null;
  const q = p => dts[Math.min(dts.length - 1, Math.floor(p * dts.length))], sum = dts.reduce((a, b) => a + b, 0);
  return { frames: dts.length, seconds: sum / 1000, fps: dts.length / (sum / 1000), median: q(0.5), p95: q(0.95), worst: dts.at(-1), slow: dts.filter(d => d > 34).length / dts.length };
}
export function createTiming(keep = KEEP) {
  const ring = new Float32Array(keep); let n = 0, own = null;
  return {
    push(s) { ring[n++ % keep] = s; own?.push(s); },
    get frames() { return own?.length || 0; },
    peek: () => own && stats(own),
    get size() { return Math.min(n, keep); }, get full() { return n > keep; },
    /** Ordinary play, in no order */
    recent: () => stats(ring.subarray(0, Math.min(n, keep))),
    /** A window by itself, from now until take() */
    open() { own = []; }, take() { const r = own && stats(own); own = null; return r; },
  };
}
/** The hitches worth knowing about: how long, when, and what had just happened. keep: the longest few */
export function createHitches(keep = 8, long = 0.25) {
  const list = [];
  return { list, see(s, at, doing) { if (s < long) return; list.push({ ms: Math.round(s * 1000), at: Math.round(at), doing: doing() }); if (list.length > keep) list.splice(list.indexOf(list.reduce((a, b) => (b.ms < a.ms ? b : a))), 1); } };
}
export const hitchLine = list => 'Hitches: ' + (list.map(h => `${h.ms} ms at ${h.at} s (${h.doing})`).join(' · ') || 'none');
const MB = b => Math.round(b / 1048576);
/** What the pictures and shapes take up, in the engine's own count: [when, { pictures, shapes }] */
export const memoryLine = list => list.length ? 'Graphics memory, by the engine’s count (MB, pictures + shapes): ' + list.map(([when, m]) => `${when} ${MB(m.pictures + m.shapes)} (${MB(m.pictures)} + ${MB(m.shapes)})`).join(' · ') : 'Graphics memory: not measured yet';

// Share the full-scene sample between neighbours. Reverse pass two to
// balance load order. Negative savings stay in the report (phone noise).
export async function compareCosts(parts, sample) {
  const results = new Map(parts.map(key => [key, []]));
  for (const order of [parts, [...parts].reverse()]) {
    let before = await sample('');
    for (const key of order) {
      const off = await sample(key), after = await sample('');
      if ([before, off, after].every(s => s && s.frames >= 4)) {
        results.get(key).push({ full: (before.median + after.median) / 2, off: off.median });
      }
      before = after;
    }
  }
  return [...results];
}
/** The same spot drawn both ways in turn, so warmth and loading fall on both alike. full, light: the runs of each */
export function versusLine(place, full, light) {
  if (![...full, ...light].every(r => r && r.frames >= 8) || !full.length || full.length !== light.length) return place + ', walking copies: too few frames';
  const say = r => r.fps.toFixed(1) + ' fps (' + r.median.toFixed(0) + ' / ' + r.p95.toFixed(0) + ' ms)', mean = l => l.reduce((s, r) => s + r.median, 0) / l.length;
  return place + ', now and with walking copies in turn, typical / slowest 5%: ' + full.map((r, i) => 'now ' + say(r) + ', light ' + say(light[i])).join(' · ') + ' · typical frame ' + Math.abs(mean(full) - mean(light)).toFixed(1) + ' ms ' + (mean(light) > mean(full) ? 'longer' : 'shorter');
}
export function costLine(place, costs) {
  const pair = ({ full, off }) => (full - off).toFixed(1);
  return place + ' (ms saved, two passes vs adjacent full frames): ' + (costs.map(([key, runs]) =>
    key + ' ' + (runs.length === 2 ? runs.map(pair).join(' / ') + ' (full ' + ((runs[0].full + runs[1].full) / 2).toFixed(1) + ')' : 'too few frames')
  ).join(' · ') || 'not run yet');
}
