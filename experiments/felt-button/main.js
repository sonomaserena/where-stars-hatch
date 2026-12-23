// Button's test page: drawn by the game's own engine and felt studio, so what's seen here is what the game will draw.
import { Application, Entity, Color, TONEMAP_NONE, GAMMA_NONE, RESOLUTION_AUTO, FILLMODE_FILL_WINDOW } from 'playcanvas';
import { feltStudio } from '../../game/src/render/felt.js';
import { buttonCloth } from './cloth.js';
import { buttonParts, rig, FACES, HOP, PEBBLE, hop, fly, nap, idle, between, turning, back as lookBack, shiver, perched, pebbling, posting, letterAt } from './button.js';
import { pebble, rail, letter } from './props.js';
import b64 from './felt-button.b64';

const canvas = document.getElementById('c'), FOV = 24, app = new Application(canvas, { graphicsDeviceOptions: { antialias: true, alpha: false, powerPreference: 'high-performance' } });
app.graphicsDevice.maxPixelRatio = Math.min(2, window.devicePixelRatio || 1); app.setCanvasFillMode(FILLMODE_FILL_WINDOW); app.setCanvasResolution(RESOLUTION_AUTO);
const cam = new Entity('camera'); cam.addComponent('camera', { clearColor: new Color(253 / 255, 238 / 255, 220 / 255), fov: FOV, nearClip: 0.1, farClip: 60, toneMapping: TONEMAP_NONE, gammaCorrection: GAMMA_NONE }); app.root.addChild(cam);
const P = buttonParts(Uint8Array.from(atob(b64), c => c.charCodeAt(0))), studio = feltStudio(app, cam, FOV, { button: buttonCloth }); studio.stage(true, 'day');
const me = studio.build({ felt: () => P, scale: 1, floor: 0 });
let yaw = 0.42, pitch = 0.10, zoom = 1, spin = 0, back = 1;
function view() {
  const w = canvas.clientWidth, h = canvas.clientHeight, room = window.__TEST?.room ?? 0.76, aspect = w / h, tall = 4.7 / room, wide = 4.3 / aspect, size = Math.max(tall, wide) * back / zoom, d = size / 2 / Math.tan(FOV * Math.PI / 360), y = 1.72 + (back - 1) * 1.6 - (1 - room) * size * 0.42;
  cam.setPosition(Math.sin(yaw) * Math.cos(pitch) * d, y + Math.sin(pitch) * d, Math.cos(yaw) * Math.cos(pitch) * d); cam.lookAt(0, y, 0);
}
const things = { pebble: pebble(app), rail: rail(app), letter: letter(app) }, shown = { pebble: 0, rail: 0, letter: 0 };
things.pebble.setLocalPosition(0, 0, PEBBLE.z);
// how much of each thing is there: they grow in and shrink away as he changes what he's doing
function lay(p, post) {
  for (const k in things) { const s = shown[k] * (k === 'letter' && post ? post.show : 1); things[k].enabled = s > 0.01; things[k].setLocalScale(k === 'rail' ? 1 : s, s, s); }
  if (things.letter.enabled && post) { const L = letterAt(P, p, post.drop, post.swing); if (post.drop > 0) { rest ??= letterAt(P, p, 0, post.swing).p; const f = letterAt(P, { ...p }, post.drop, post.swing), k = post.drop * post.drop; things.letter.setLocalPosition(rest[0], rest[1] * (1 - k) + 0.03 * k, rest[2]); things.letter.setLocalRotation(...f.r); } else { rest = null; things.letter.setLocalPosition(...L.p); things.letter.setLocalRotation(...L.r); } }
}
let rest = null;
const draw = p => { const { turns, chest, more } = rig(P.X, p); more.air = Math.max(more.air, shown.rail); me.set([0, 0, 0], [0, 0, 0, 1]); me.pose(turns, chest, more); view(); };

let mode = 'stand', face = 'perch', t = 0, since = 0, now = idle(0), from = now, ease = 1;
const wants = () => {
  if (mode === 'hop') { const n = HOP + 0.35, u = since % n; return u < HOP ? hop(u) : hop(HOP); }
  if (mode === 'turn') return turning(since); if (mode === 'back') return lookBack(since); if (mode === 'shake') return shiver(since); if (mode === 'perch') return perched(since); if (mode === 'pebble') return pebbling(since); if (mode === 'letter') return (post = posting(since)).p;
  if (mode === 'fly') return fly(since); if (mode === 'nap') return nap(t);
  return idle(t, FACES[face][1], face === 'perch' ? 1 : 0.25);
};
let post = null;
const go = (m, f = 'perch') => { from = { ...now, turn: Math.atan2(Math.sin(now.turn), Math.cos(now.turn)) }; ease = 0; since = 0; mode = m; face = f; mark(); };
const mark = () => { document.querySelectorAll('[data-m]').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === mode && (mode !== 'stand' || face === 'perch'))); document.querySelectorAll('[data-f]').forEach(b => b.setAttribute('aria-pressed', mode === 'stand' && b.dataset.f === face)); };
const faces = document.getElementById('faces'); if (faces) { for (const k in FACES) { if (k === 'perch' || k === 'settled') continue; const b = document.createElement('button'); b.dataset.f = k; b.textContent = FACES[k][0]; faces.append(b); } mark(); }
document.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.m) go(b.dataset.m); if (b.dataset.f) go('stand', b.dataset.f); if (b.id === 'front') { yaw = 0.42; pitch = 0.10; zoom = 1; } });
const at = new Map(); let gap = 0;
canvas.addEventListener('pointerdown', e => { at.set(e.pointerId, [e.clientX, e.clientY]); canvas.setPointerCapture(e.pointerId); gap = 0; });
canvas.addEventListener('pointermove', e => {
  const p = at.get(e.pointerId); if (!p) return;
  if (at.size === 1) { spin = -(e.clientX - p[0]) * 0.009; yaw += spin; pitch = Math.max(-0.12, Math.min(1.1, pitch + (e.clientY - p[1]) * 0.006)); }
  at.set(e.pointerId, [e.clientX, e.clientY]); if (at.size === 2) { const [a, b] = [...at.values()], g = Math.hypot(a[0] - b[0], a[1] - b[1]); if (gap) zoom = Math.max(0.8, Math.min(3.2, zoom * g / gap)); gap = g; }
});
for (const n of ['pointerup', 'pointercancel']) canvas.addEventListener(n, e => { at.delete(e.pointerId); gap = 0; });
canvas.addEventListener('wheel', e => { e.preventDefault(); zoom = Math.max(0.8, Math.min(3.2, zoom * Math.exp(-e.deltaY * 0.0012))); }, { passive: false });
if (window.__TEST) {
  app.autoRender = false;
  window.BTN = { shot(name, u = 0, y = 0.42, p = 0.10, z = 1) { yaw = y; pitch = p; zoom = z; const q = name === 'rest' ? FACES.perch[1] : name === 'hop' ? hop(u) : name === 'fly' ? fly(u) : name === 'nap' ? nap(u) : name === 'turn' ? turning(u) : name === 'back' ? lookBack(u) : name === 'shake' ? shiver(u) : name === 'rail' ? perched(u) : name === 'pebble' ? pebbling(u) : name === 'letter' ? (post = posting(u)).p : name === 'open' ? { ...FACES.perch[1], open: 1, beat: u } : name === 'mix' ? between(FACES.perch[1], FACES.settled[1], u) : name === 'half' ? { ...FACES.perch[1], open: u, beat: .3 } : FACES[name][1]; for (const n in shown) shown[n] = n === name ? 1 : 0; rest = null; if (name === 'letter' && post.drop > 0) { const w = posting(post.let); shown.letter = 1; lay(w.p, { ...w, drop: 1e-6 }); } draw(q); lay(q, name === 'letter' ? post : null); app.render(); return canvas.toDataURL('image/png'); } };
} else app.on('update', dt => {
  dt = Math.min(dt, 0.05); t += dt; since += dt; ease = Math.min(1, ease + dt / (mode === 'nap' || from.wrap > 0.3 ? 0.9 : from.open > 0.4 ? 0.85 : Math.abs(from.turn) > 0.3 || Math.abs(from.hy) > 0.9 ? 0.6 : 0.32)); if (!at.size) { spin *= 0.92; yaw += spin; }
  back += (({ fly: 1.28, pebble: 1.22, letter: 1.22 }[mode] || 1) - back) * Math.min(1, dt * 4);
  const k = ease * ease * (3 - 2 * ease); const to = wants(); now = between(from, to, k);
  if (from.open > 0.4 && ease < 1 && mode !== 'fly') { const e = (a, b) => { const x = Math.max(0, Math.min(1, (ease - a) / (b - a))); return x * x * (3 - 2 * x); }, down = e(0.5, 0.66) * (1 - e(0.66, 0.95)); now.y = from.y + (to.y - from.y) * e(0, 0.6); now.open = from.open * (1 - e(0.62, 1)); now.reach = e(0.15, 0.45) * (1 - e(0.5, 0.62)); now.by -= down * 0.09; now.sq += down * 0.07; }   // he lands, and folds his wings last
  for (const n in shown) shown[n] += ((mode === n || (n === 'rail' && mode === 'perch') ? 1 : 0) - shown[n]) * Math.min(1, dt * 9);
  draw(now); lay(now, mode === 'letter' ? post : null);
});
app.start(); window.addEventListener('resize', () => app.resizeCanvas());
