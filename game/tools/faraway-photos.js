// The camera for tools/photograph-faraway.cjs, in the page. One piece at a time, where it really hangs, twice: over black and over white.
// What differs between the two is how see-through each spot is, so loose wool keeps its edge. A shallow relief goes with each picture, taken
// from the shapes themselves, so a planet that turns a little really turns.
import { createRenderer } from '../src/render/playcanvas.js';
import { farawayStudio } from './faraway-set.js';
import { VIEW } from '../src/core/faraway.js';

const HALF = Math.tan(VIEW.fov * Math.PI / 360), K = 3.7 / VIEW.tall, AWAY = -80, FAR = VIEW.tall / 2 / HALF, FINE = 4, KEEP = 2;
const canvas = document.createElement('canvas'); document.body.append(canvas); canvas.id = 'scene';
const R = createRenderer(canvas); let set, app, pc, eye;
const fetchFile = async k => new Uint8Array(await (await fetch('/file/' + k)).arrayBuffer());
R.workshop(fetchFile, w => { ({ app, pc } = w); set = farawayStudio(app, w.camera, pc, w.cloth); w.camera.enabled = false; }); eye = set.camera; app.autoRender = false; app.start?.();

// a window onto the painting, in its own pixels, w and h across, drawn `fine` times as large
async function shoot([x, y, w, h], fine, white) {
  app.graphicsDevice.maxPixelRatio = 1; app.setCanvasResolution('FIXED', Math.round(w * fine), Math.round(h * fine)); const c = eye.camera; c.aspectRatioMode = 1; c.aspectRatio = 0.5;
  const k = c.nearClip * HALF, X = v => (v - 384) / 768 * k, Y = v => (768 - v) / 768 * k; c.calculateProjection = m => m.setFrustum(X(x), X(x + w), Y(y + h), Y(y), c.nearClip, c.farClip);
  c.clearColor = new pc.Color(white, white, white, 1); set.sun.light.shadowUpdateMode = 2; const o = document.createElement('canvas'); o.width = canvas.width; o.height = canvas.height; const g = o.getContext('2d', { willReadFrequently: true });
  app.renderNextFrame = true; await new Promise(r => app.once('frameend', () => { g.drawImage(canvas, 0, 0); r(); })); return g.getImageData(0, 0, o.width, o.height);
}
// colour already multiplied by how solid it is, `fine` down to one
async function cut(box, fine, down) {
  const B = await shoot(box, fine, 0), W = await shoot(box, fine, 1), w = Math.round(B.width / down), h = Math.round(B.height / down), out = new Float32Array(w * h * 4), n = down * down;
  for (let y = 0; y < h * down; y++) for (let x = 0; x < w * down; x++) { const i = (y * B.width + x) * 4, o = (Math.floor(y / down) * w + Math.floor(x / down)) * 4; let a = 0; for (let k = 0; k < 3; k++) { out[o + k] += B.data[i + k] / n; a += 255 - (W.data[i + k] - B.data[i + k]); } out[o + 3] += Math.min(255, Math.max(a / 3, B.data[i], B.data[i + 1], B.data[i + 2])) / n; }
  return { w, h, px: Uint8Array.from(out, v => Math.max(0, Math.min(255, Math.round(v)))) };
}
// the stitched stars are all over the sky, more than one picture can hold
async function tiles([x, y, w, h]) { const T = 400, o = { w: w * KEEP, h: h * KEEP, px: new Uint8Array(w * h * KEEP * KEEP * 4) }; for (let b = 0; b < h; b += T) for (let a = 0; a < w; a += T) { const s = [x + a, y + b, Math.min(T, w - a), Math.min(T, h - b)], t = await cut(s, FINE, FINE / KEEP); for (let j = 0; j < t.h; j++) o.px.set(t.px.subarray(j * t.w * 4, (j + 1) * t.w * 4), ((b * KEEP + j) * o.w + a * KEEP) * 4); } return o; }
const b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); };
// a place in the world, as painting pixels and how near it is
const seen = (x, y, z) => { const d = (FAR * K + AWAY - z) / K, k = FAR / d * 262; return [384 + x / K * k, 768 - y / K * k, z - AWAY]; };
function relief(g, [x0, y0, w, h]) {
  const gw = Math.max(2, Math.min(17, Math.round(w / 16) + 1)), gh = Math.max(2, Math.min(17, Math.round(h / 16) + 1)), D = Array(gw * gh).fill(null);
  points(g, (a, b, n) => { const i = Math.round((a - x0) / w * (gw - 1)), j = Math.round((b - y0) / h * (gh - 1)); if (i < 0 || j < 0 || i >= gw || j >= gh) return; const q = j * gw + i; if (D[q] === null || n > D[q]) D[q] = n; });
  const near = (i, j) => { const L = []; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) { const x = i + a, y = j + b; if (x >= 0 && y >= 0 && x < gw && y < gh && D[y * gw + x] !== null) L.push(D[y * gw + x]); } return L; }, mean = L => L.reduce((a, b) => a + b, 0) / L.length;
  while (D.includes(null)) { const N = D.map((d, q) => { if (d !== null) return d; const L = near(q % gw, Math.floor(q / gw)); return L.length ? mean(L) : null; }); if (N.every(d => d === null)) { D.fill(0); break; } N.forEach((d, q) => D[q] = d); }
  for (let k = 0; k < 2; k++) { const N = D.map((d, q) => (d + mean(near(q % gw, Math.floor(q / gw)))) / 2); N.forEach((d, q) => D[q] = d); }
  // each point where its own thread holds it, so whatever moves the thread moves the picture
  const I = new pc.Mat4().copy(g.h.getWorldTransform()).invert(), at = []; for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) { const z = D[j * gw + i], k = (FAR * K - z) / (FAR * K) / 262 * K, q = I.transformPoint(new pc.Vec3((x0 + w * i / (gw - 1) - 384) * k, (768 - y0 - h * j / (gh - 1)) * k, z + AWAY)); at.push(...[q.x, q.y, q.z].map(v => +v.toFixed(3))); }
  return { grid: [gw, gh], at, near: +(mean(D) / K).toFixed(3) };
}
const show = (g, on) => { for (const e of g.h.children) for (const mi of e.render?.meshInstances || []) { mi.cull = !on; mi.isVisibleFunc = on ? null : cam => cam !== eye.camera.camera; } };      // hidden from us, though it still throws its shade
// every point of a piece, out in the world
function points(g, put) { const p = new pc.Vec3(); for (const e of g.h.children) for (const mi of e.render?.meshInstances || []) { const M = mi.node.getWorldTransform(), many = mi.instancingData, go = (x, y, z) => { M.transformPoint(p.set(x, y, z), p); put(...seen(p.x, p.y, p.z)); };
  if (many) { const d = new Float32Array(many.vertexBuffer.storage); for (let i = 0; i < d.length; i += 48) go(d[i + 12], d[i + 13], d[i + 14]); } else { const P = []; mi.mesh.getPositions(P); for (let i = 0; i < P.length; i += 3) go(P[i], P[i + 1], P[i + 2]); } } }
function box(g) { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; points(g, (x, y) => { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); }); a = Math.floor(a) - 10; b = Math.floor(b) - 10; const top = Math.max(b, g.file === 'far-sewn' ? -1e4 : -220);      // ropes go up for ever, but a phone only sees so far. The stars all count
  return [a, top, Math.ceil(c) + 10 - a, Math.ceil(d) + 10 - top]; }

window.STATE = 'ready';
/** One night's sky, and which files of it to photograph. names(file, index, open): what to call each picture, or nothing to leave it. */
window.night = async ({ plan, season, moon, t, want }) => {
  const names = [...new Set(['far-sewn', plan.sky, 'far-home-' + season, 'far-' + plan.big, ...plan.small.map(x => 'far-' + x), ...(plan.asleep ? ['far-moon-asleep', 'far-astronaut-asleep'] : ['far-moon', 'far-astronaut']), 'far-stars-' + plan.mood, ...(plan.passing === 'nothing' ? [] : ['far-' + plan.passing])])];
  const files = Object.fromEntries(await Promise.all(names.map(async n => [n, await fetchFile(n)]))); await set.hang(plan, season, moon, files); set.look(FAR); set.show(true); set.jump(t); set.live(0, false); const s = set.scene, out = [];
  s.sky.children.forEach(e => { if (e.render) e.enabled = false; });
  for (const w of want) {
    const all = s.groups.filter(g => g.file === w.file && (w.file !== 'far-' + plan.big || g === s.near)), G = {}; if (!all.length) throw new Error('nobody called ' + w.file);
    for (const g of s.groups) show(g, false); const off = s.groups.filter(g => !all.includes(g) && g.pieces !== undefined); for (const g of off) for (const e of g.h.children) if (e.render) e.render.enabled = false;
    for (const g of all) { const name = w.pics[g.index]; if (!name) continue; show(g, true);
      if (g === s.near) { for (const e of g.eyes) e.enabled = !!w.open; for (const e of g.lids) e.enabled = !w.open; }
      const r = box(g); console.log(name, r.join()); const pic = r[2] * r[3] > 9e5 ? await tiles(r) : await cut(r, FINE, FINE / KEEP); out.push({ name, box: r, w: pic.w, h: pic.h, px: b64(pic.px), ...relief(g, r) }); show(g, false); }
    for (const g of off) for (const e of g.h.children) if (e.render) e.render.enabled = true;
    const move = g => Object.fromEntries(['at', 'size', 'turn', 'bob', 'sway', 'breathe', 'swing', 'doze', 'rush', 'wag', 'fly', 'puff', 'idle', 'puffing', 'on'].filter(k => g[k] !== undefined).map(k => [k, g[k]]));
    out.push({ file: w.file, groups: all.map(g => { const m = move(g); if (g === s.near) delete m.doze; return { ...m, pic: w.pics[g.index] || null }; }) });
  }
  // the whole night as it was, to hold the new one up to
  for (const g of s.groups) show(g, true); if (s.near) { for (const e of s.near.eyes) e.enabled = plan.opens; for (const e of s.near.lids) e.enabled = !plan.opens; } s.sky.children.forEach(e => { if (e.render) e.enabled = true; });
  const W = await shoot([0, 0, 768, 1536], 1, 0); out.push({ whole: b64(W.data), w: W.width, h: W.height }); return out;
};
