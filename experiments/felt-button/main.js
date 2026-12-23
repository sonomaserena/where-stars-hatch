// Button's test page: drawn by the game's own engine and felt studio, so what's seen here is what the game will draw.
import { Application, Entity, Color, TONEMAP_NONE, GAMMA_NONE, RESOLUTION_AUTO, FILLMODE_FILL_WINDOW } from 'playcanvas';
import { feltStudio } from '../../game/src/render/felt.js';
import { buttonCloth } from './cloth.js';
import { buttonParts, rig, FACES, HOP, hop, fly, nap, idle, between } from './button.js';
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
const draw = p => { const { turns, chest, more } = rig(P.X, p); me.set([0, 0, 0], [0, 0, 0, 1]); me.pose(turns, chest, more); view(); };

let mode = 'stand', face = 'perch', t = 0, since = 0, now = idle(0), from = now, ease = 1;
const wants = () => {
  if (mode === 'hop') { const n = HOP + 0.35, u = since % n; return u < HOP ? hop(u) : hop(HOP); }
  if (mode === 'fly') return fly(since); if (mode === 'nap') return nap(t);
  return idle(t, FACES[face][1], face === 'perch' ? 1 : 0.25);
};
const go = (m, f = 'perch') => { from = now; ease = 0; since = 0; mode = m; face = f; mark(); };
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
  window.BTN = { shot(name, u = 0, y = 0.42, p = 0.10, z = 1) { yaw = y; pitch = p; zoom = z; const q = name === 'rest' ? FACES.perch[1] : name === 'hop' ? hop(u) : name === 'fly' ? fly(u) : name === 'nap' ? nap(u) : name === 'open' ? { ...FACES.perch[1], open: 1, beat: u } : name === 'mix' ? between(FACES.perch[1], FACES.settled[1], u) : name === 'half' ? { ...FACES.perch[1], open: u, beat: .3 } : FACES[name][1]; draw(q); app.render(); return canvas.toDataURL('image/png'); } };
} else app.on('update', dt => {
  dt = Math.min(dt, 0.05); t += dt; since += dt; ease = Math.min(1, ease + dt / (mode === 'nap' || (from.wrap > 0.3) ? 0.9 : 0.32)); if (!at.size) { spin *= 0.92; yaw += spin; }
  back += ((mode === 'fly' ? 1.28 : 1) - back) * Math.min(1, dt * 4);
  const k = ease * ease * (3 - 2 * ease); now = between(from, wants(), k); draw(now);
});
app.start(); window.addEventListener('resize', () => app.resizeCanvas());
