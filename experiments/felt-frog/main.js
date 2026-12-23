// The pond frog's test page. Two places: a cream studio to compare it with WLD-005, and the garden's own dock, drawn by the
// game's own renderer with its own light. The game itself isn't changed and the placeholder isn't drawn here.
import { createRenderer } from '../../game/src/render/playcanvas.js';
import { buildPlanet, buildDecor, DOCK as D, TREES, RADIUS } from '../../game/src/core/world.js';
import { place } from '../../game/src/core/mesh.js';
import { rippleMesh, haloMesh } from '../../game/src/core/props.js';
import { v, basisQuat, quatAxis, quatMul, smooth, clamp } from '../../game/src/core/math.js';
import { skyAt } from '../../game/src/core/sky.js';
import { frogParts, rig, idle, still, between, croak, CROAK, trip, TRIP, SIZE, AHEAD } from './motion.js';
import b64 from './felt-frog.b64';
import was64 from './felt-frog-first.b64';
import { cameraPose } from '../../game/src/core/movement.js';

const $ = id => document.getElementById(id), canvas = $('c'), unpack = s => frogParts(Uint8Array.from(atob(s), c => c.charCodeAt(0))), calm = matchMedia('(prefers-reduced-motion: reduce)');
const R = createRenderer(canvas), P = unpack(b64), FIRST = unpack(was64);
const surface = (n, h = 0) => v.mul(n, RADIUS + h), tangent = (a, n) => v.norm(v.sub(a, v.mul(n, v.dot(a, n))));
// where the placeholder sits and faces, as game.js has it.
const lily = D.at(...D.lily), look = D.at(...D.lookSpot), ahead = tangent(v.sub(look, lily), lily);
const decor = buildDecor({ season: 'summer', seatFront: 0 });
R.addStatic(buildPlanet('summer'), 'lit'); R.addStatic(decor.lit, 'lit'); R.addStatic(decor.water, 'water'); R.addStatic(decor.glow, 'glow'); R.addTrees(decor.trees, TREES.map(t => v.mul(t.n, RADIUS)));
const ripples = [0, 1, 2].map(() => R.node(rippleMesh(), 'ripple')), lampAt = surface(D.at(D.lantern[0] - 0.24, D.lantern[1]), D.lantern[2] - 0.12), halo = R.node(haloMesh(), 'halo');
const both = { now: await R.loadCreature(null, { felt: () => P, scale: SIZE, floor: 0 }), first: await R.loadCreature(null, { felt: () => FIRST, scale: SIZE, floor: 0 }) }; for (const k in both) R.stage.include(both[k]);
let which = 'now', me = both.now; const pick = k => { which = k; me = both[k]; for (const n in both) both[n].show(n === k); }; pick('now');

const PLACES = { paper: null, dusk: 18.9, night: 21 };
let where = 'paper', view = 'near', yaw = 0.62, pitch = 0.16, zoom = 1, spin = 0, t = 0, puffAt = -9, nextCroak = 2.2, going = -1, nextHop = 9, wait = 0, rings = [], blend = 0, wide = 1, from = still(), ease = 1;
// the ordinary walking-around camera with you standing on the jetty, looking at the lily (cameraPose and VIEWS.wander in the game)
const wander = cameraPose({ n: look }, { heading: v.mul(ahead, -1), distance: 4.2, pitch: 0.38, lift: 1.0 });
const base = () => (where === 'paper' ? { n: [0, 1, 0], f: [0, 0, 1], o: [0, 0, 0] } : { n: lily, f: ahead, o: v.add(surface(lily, 0.05), v.mul(ahead, AHEAD)) });
const close = () => view === 'near' && zoom > 0.92;            // near enough to be looking at it: it keeps still

function camera(dt) {
  const { n, f, o } = base(), r = v.cross(n, f), h = canvas.clientHeight, w = canvas.clientWidth, slope = Math.tan(R.fov * Math.PI / 360);
  if (view === 'dock') { R.setCamera(wander.pos, wander.target, wander.up); return; }
  if (view === 'game') { const fr = D.frame; R.setCamera(place(fr, 1.4, 0.75, -1.5), place(fr, 0, -0.3, -0.75), D.at(0.8, -1.2)); return; }   // frogPose() in game.js, number for number
  wide += ((view === 'near' ? 1 : 1.75) - wide) * (dt ? Math.min(1, dt * 4) : 1);
  const fit = Math.max(4.1 / 0.62, 5.6 / (w / h)) * SIZE * wide / zoom, d = fit / 2 / slope, in01 = clamp(zoom - 1, 0, 1), out01 = clamp((wide / zoom - 1) / 0.7, 0, 1),
    mid = v.add(o, v.add(v.mul(n, (1.45 + 1.0 * in01) * SIZE - fit * 0.10), v.mul(f, 0.045 * out01 + 0.6 * SIZE * in01))), tilt = where === 'paper' ? pitch : Math.max(pitch, 0.04 + 0.62 * out01);      // coming closer it looks at the face; at the pond, further back it looks down past the jetty
  const dir = v.add(v.mul(v.add(v.mul(f, Math.cos(yaw)), v.mul(r, Math.sin(yaw))), Math.cos(tilt)), v.mul(n, Math.sin(tilt)));
  R.setCamera(v.add(mid, v.mul(dir, d)), mid, n);
}
function light() {
  const paper = where === 'paper'; R.stage.show(paper, 'day'); if (paper) { document.body.style.background = '#fdeedc'; return; }
  const s = skyAt(PLACES[where]), eye = place(D.frame, 1.4, 0.75, -1.5), n = look, hcam = tangent(v.sub(place(D.frame, 0, -0.3, -0.75), eye), n), right = v.cross(hcam, n), el = s.elevation, flat = v.norm(v.add(v.mul(hcam, -0.75), v.mul(right, s.moonlight ? 0.6 : -0.65)));
  R.setLight({ dir: v.mul(v.norm(v.add(v.mul(n, Math.sin(el)), v.mul(flat, Math.cos(el)))), -1), focus: surface(n), color: s.sunColor, intensity: s.sunIntensity, ambient: s.ambientColor, ambientIntensity: s.ambientIntensity, glow: s.glow, lamps: [lampAt] });
  halo.set(lampAt); halo.brightness(0.25 + s.glow * 0.55);
  document.body.style.background = `linear-gradient(180deg,${s.sky[0]} 0%,${s.sky[1]} 36%,${s.sky[2]} 66%,${s.sky[3]} 100%)`;
}
function draw(p, z = 0, turn = 0) {
  const { n, f, o } = base(), { turns, chest, more } = rig((which === 'now' ? P : FIRST).X, p); me.pose(turns, chest, more);
  me.set(v.add(o, v.mul(f, z * SIZE)), quatMul(basisQuat(n, f), quatAxis([0, 1, 0], turn)));
  ripples.forEach((r, i) => { const a = rings[i]; r.show(where !== 'paper' && a != null); if (a != null) { r.set(surface(lily, 0.045), basisQuat(lily, D.frame.f), [0.15 + a * 0.35, 1, 0.15 + a * 0.35]); r.brightness((1 - a / 2.2) * 0.8); } });
}
const say = s => { if ($('note').textContent !== s) $('note').textContent = s; };
const mark = () => { document.querySelectorAll('[data-w]').forEach(b => b.setAttribute('aria-pressed', b.dataset.w === where)); document.querySelectorAll('[data-m]').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === which)); document.querySelectorAll('[data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === view)); };
function set(o) { if (o.w) { where = o.w; if (where === 'paper' && view === 'game') view = 'near'; } if (o.v) { view = o.v; zoom = 1; if (view === 'game' && where === 'paper') where = 'dusk'; } light(); mark(); }
function go() { if (going >= 0) return; if (close() || view === 'game') { view = 'away'; zoom = 1; wait = 0.7; mark(); } else wait = 0.01; }   // step back first: it won't move while you're close
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const { w, v: s, m } = b.dataset; if (m) { pick(m); mark(); } if (w) set({ w }); if (s) set({ v: s });
  if (b.id === 'hop') go(); if (b.id === 'croak' && going < 0 && t - puffAt > CROAK) { puffAt = t; rings.push(0); }
});
const at = new Map(); let gap = 0;
canvas.addEventListener('pointerdown', e => { at.set(e.pointerId, [e.clientX, e.clientY]); canvas.setPointerCapture(e.pointerId); gap = 0; spin = 0; });
canvas.addEventListener('pointermove', e => {
  const p = at.get(e.pointerId); if (!p || view === 'game') return;
  if (at.size === 1) { spin = -(e.clientX - p[0]) * 0.009; yaw += spin; pitch = clamp(pitch + (e.clientY - p[1]) * 0.006, where === 'paper' ? -0.10 : 0.04, 1.35); }
  at.set(e.pointerId, [e.clientX, e.clientY]); if (at.size === 2) { const [a, b] = [...at.values()], g = Math.hypot(a[0] - b[0], a[1] - b[1]); if (gap) zoom = clamp(zoom * g / gap, 0.6, 3.2); gap = g; }
});
for (const n of ['pointerup', 'pointercancel']) canvas.addEventListener(n, e => { at.delete(e.pointerId); gap = 0; });
canvas.addEventListener('wheel', e => { e.preventDefault(); if (view !== 'game') zoom = clamp(zoom * Math.exp(-e.deltaY * 0.0012), 0.6, 3.2); }, { passive: false });

light(); mark();
if (window.__TEST) window.FROG = { P, rig, ready: true, shot(o) { pick(o.m || 'now'); set({ w: o.w || 'paper' }); view = o.v || 'near'; yaw = o.yaw ?? 0.62; pitch = o.pitch ?? 0.16; zoom = o.zoom || 1; light(); const a = o.trip != null ? trip(o.trip) : { p: still({ puff: o.puff || 0 }), z: 0, turn: 0 }; frozen = [a.p, a.z, a.turn]; } };
let frozen = null; const slow = [];
R.start(dt => {
  if (window.__TEST) { if (frozen) { camera(0); draw(...frozen); } return; }
  slow.push(dt); if (slow.length > 90) slow.shift();
  dt = Math.min(dt, 0.05); t += dt; ease = Math.min(1, ease + dt / 0.25); if (!at.size) { spin *= 0.92; yaw += spin; }
  if (wait > 0 && (wait -= dt) <= 0) { going = 0; from = null; }
  const near = close() || view === 'game';
  if (going < 0 && !near && !calm.matches && wait <= 0 && (nextHop -= dt) < 0) going = 0;       // left to itself, now and then
  if (near) nextHop = Math.max(nextHop, 5);
  if (going < 0 && t > nextCroak) { puffAt = t; nextCroak = t + 6 + Math.random() * 5; rings.push(0); }
  rings = rings.map(r => r + dt).filter(r => r < 2.2).slice(-3);
  let p = idle(calm.matches ? 0 : t), z = 0, turn = 0;
  if (going >= 0) { const a = trip(going); going += dt; const moving = a.p.air || a.p.by || a.p.bz; p = moving ? a.p : { ...p }; for (const k of ['puff', 'breath']) p[k] = idle(t)[k]; z = a.z; turn = a.turn; if (going >= TRIP) { going = -1; nextHop = 10 + Math.random() * 8; } }
  p.puff += croak(t - puffAt); say(going >= 0 ? 'Off it goes, and back again.' : near ? 'It holds very still while you look.' : 'It thinks nobody is watching.');
  camera(dt); draw(p, z, turn);
});
