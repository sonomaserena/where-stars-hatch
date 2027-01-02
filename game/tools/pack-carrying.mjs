// Packs the accepted carrying movements (experiments/carrying/clips.json, build plan 2.16) for the game: node tools/pack-carrying.mjs
// Nothing is thinned out: every frame stays. Numbers are rounded to 1/4096 and kept as how much each change changed, which gzip then squeezes well.
// It checks what comes back against the studio's numbers, and writes down what each file has to be (build.mjs refuses anything else).
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { gzipSync } from 'node:zlib';
import { SCALE, unpackCarrying } from '../src/core/carry-clips.js';

const data = JSON.parse(readFileSync(new URL('../../experiments/carrying/clips.json', import.meta.url))).who, out = new URL('../../assets/carrying/', import.meta.url), files = {};
const tidy = x => Array.isArray(x) ? x.map(tidy) : typeof x === 'number' ? +x.toFixed(6) : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, y]) => [k, tidy(y)])) : x;
function near(rows) { const q = rows.map(r => [...r]); for (let i = 1; i < q.length; i++) if (q[i].reduce((s, x, k) => s + x * q[i - 1][k], 0) < 0) q[i] = q[i].map(x => -x); return q; }      // the same turn can be written two ways
for (const [name, big] of [['hatchlings', false], ['budlings', true]]) {
  const head = {}, all = [];
  const put = rows => { for (let k = 0; k < rows[0].length; k++) { const r = rows.map(a => Math.round(a[k] * SCALE)); let was = 0, step = 0; r.forEach((x, i) => { const s = x - was, d = i < 1 ? x : s - step; step = i < 1 ? 0 : s; was = x; if (d < -32768 || d > 32767) throw new Error('too big a step'); all.push((d << 1 ^ d >> 31) & 0xffff); }); } };
  for (const [id, w] of Object.entries(data)) {
    if (id.startsWith('big-') !== big) continue; const clips = {};
    for (const [n, c] of Object.entries(w.clips)) {
      const moving = Object.keys(c.bones).filter(b => c.bones[b].length > 1), still = Object.fromEntries(Object.entries(c.bones).filter(([, r]) => r.length === 1).map(([b, r]) => [b, tidy(r[0])]));
      clips[n] = { long: c.long, loop: !!c.loop, frames: c.at.length, moving, still }; for (const b of moving) put(near(c.bones[b])); put(c.hips); put(c.at); put(near(c.turn)); put(c.k.map(x => [x]));
    }
    head[big ? id.slice(4) : id] = { hold: tidy(w.hold), clips };
  }
  const text = Buffer.from(JSON.stringify(head)), size = Buffer.alloc(4); size.writeUInt32LE(text.length); const low = Buffer.from(all.map(x => x & 255)), high = Buffer.from(all.map(x => x >> 8));
  const bytes = Buffer.concat([size, text, low, high]), file = `carrying-${name}.bin`; unpackCarrying(new Uint8Array(bytes)); writeFileSync(new URL(file, out), bytes);
  files['carrying-' + name] = [file, createHash('sha256').update(bytes).digest('hex')]; console.log(file, bytes.length, 'bytes,', gzipSync(bytes, { level: 9 }).length, 'squeezed');
}
writeFileSync(new URL('files.json', out), JSON.stringify(files, null, 2) + '\n');
