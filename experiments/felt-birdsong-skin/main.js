// Mrs. Birdsong with the axolotl's felt (D-089): her new skin and sewn face beside the ones she had, and the axolotl
// herself. Drawn by the game's own files, so what's seen here is what the game will draw.
import * as pc from 'playcanvas';
import { feltYarn, STUDIO as LIT } from '../../game/src/render/felt-yarn.js';
import { feltSkin, measureSkin, pack } from '../../game/src/render/felt-skin.js';
import { feltStudio } from '../../game/src/render/felt.js';
import { prepareFelt, feltPose } from '../../game/src/core/felt.js';
import { FAMILIES } from '../../game/src/core/creatures.js';
import { actor } from '../../game/src/render/acting.js';
import { pose as birdPose, FACES } from '../../game/src/core/acting.js';

const $ = id => document.getElementById(id), canvas = $('c'), TEST = window.__TEST, FOV = 26, say = t => { $('say').textContent = t; $('say').hidden = !t; };
const app = new pc.Application(canvas, { graphicsDeviceOptions: { antialias: true, alpha: false, preserveDrawingBuffer: !!TEST, powerPreference: 'high-performance' } });
app.setCanvasFillMode(pc.FILLMODE_FILL_WINDOW); app.setCanvasResolution(pc.RESOLUTION_AUTO); app.graphicsDevice.maxPixelRatio = Math.min(devicePixelRatio || 1, 2);
const camera = new pc.Entity('camera'); camera.addComponent('camera', { clearColor: new pc.Color().fromString(LIT.background), fov: FOV, nearClip: 0.1, farClip: 40, toneMapping: pc.TONEMAP_ACES, gammaCorrection: pc.GAMMA_SRGB }); app.root.addChild(camera);
const fy = feltYarn(pc), lamp = (n, rig, more) => { const e = fy.lamp(n, rig, more); app.root.addChild(e); return e; };
lamp('key', LIT.key, { castShadows: true, shadowType: pc.SHADOW_VSM_16F, vsmBlurSize: 25, vsmBlurMode: pc.BLUR_GAUSSIAN, vsmBias: 0.02, shadowResolution: 1024, shadowDistance: 14, numCascades: 1, shadowBias: 0.2, normalOffsetBias: 0.05, shadowIntensity: 0.32 }); lamp('fill', LIT.fill); app.root.addChild(fy.studioBackLight()); app.scene.ambientLight = new pc.Color(...LIT.sky);
const near = f => new URL(f, location.href).href, load = (f, type) => new Promise((ok, no) => app.assets.loadFromUrlAndFilename(near(f), f, type, (e, a) => e ? no(e) : ok(a.resource)));
fy.draco({ js: near('draco_decoder_gltf.js'), wasm: near('draco_decoder_gltf.wasm'), workers: 2 });
app.start(); app.autoRender = false;
const grain = await load('felt-grain.webp', 'texture'); grain.addressU = grain.addressV = pc.ADDRESS_REPEAT; grain.anisotropy = 8;
const file = async f => new Uint8Array(await (await fetch(near(f))).arrayBuffer());
const [body, answer] = await Promise.all([file('mrs-birdsong.glb'), TEST === 'bake' ? null : file('mrs-birdsong-skin.bin')]), here = URL.createObjectURL(new Blob([body]));   // fetched once, for before and now
async function doll() {
  const res = await new Promise((ok, no) => app.assets.loadFromUrlAndFilename(here + '#' + Math.random(), 'mrs-birdsong.glb', 'container', (e, a) => e ? no(e) : ok(a.resource))), who = fy.stand(res, { grain }), e = who.entity; app.root.addChild(e);
  e.addComponent('anim', { activate: true, speed: 1 }); for (const a of res.animations) if (['Idle', 'Walk'].includes(a.resource.name)) e.anim.assignAnimation(a.resource.name, a.resource, undefined, 1, true);
  return { e, who };
}
const now = await doll(); if (TEST === 'bake') window.BAKED = pack(measureSkin(now.e));
const skin = feltSkin(app, now.e, { camera, baked: answer, hats: TEST === 'bake' ? [] : await Promise.all(['spring', 'summer'].map(s => file(`mrs-birdsong-hat-${s}.bin`))) }); now.acts = actor(now.e, pc); now.acts.wear('');
const was = await doll(); was.acts = actor(was.e, pc); was.acts.wear('');
// the axolotl, as she is in the game, no couple's colours on her
const bytes = new Uint8Array(await (await fetch(near('axolotl.glb'))).arrayBuffer()), prep = prepareFelt(bytes, FAMILIES.axolotl, null, 'hatchling'), studio = feltStudio(app, camera, FOV); studio.stage(true, 'day');
const axo = studio.build({ felt: prep.felt, scale: prep.scale, floor: prep.floor });

const stool = new pc.Entity('stool'), sm = new pc.StandardMaterial(); sm.diffuse = new pc.Color(0.60, 0.42, 0.52); sm.gloss = 0.1; sm.update(); stool.addComponent('render', { type: 'cylinder', material: sm }); stool.setLocalScale(0.86, 0.82, 0.86); stool.setPosition(0.98, 0.41, 0.1); app.root.addChild(stool);
const arms = 15.5, q = new pc.Quat(), Z = pc.Vec3.BACK; let face = '', hat = '', shown = 'now', T = 0, shut = 0, blinkAt = 2;
const view = { yaw: 0, pitch: 4, zoom: 1.9, x: 0 }, to = { ...view };
function live(d, dt, lid, snap) {
  for (const [n, s] of [['UpperArm.L', -1], ['UpperArm.R', 1]]) { const b = d.e.findByName(n); b.setLocalRotation(q.setFromAxisAngle(Z, s * arms).mul(b.getLocalRotation())); }
  d.acts.move(birdPose(d.gesture || (face ? { face } : undefined), { lively: !snap }), dt, lid, snap);
}
function frame() {
  const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight, nav = TEST ? 0 : Math.min(0.4, document.querySelector('nav').offsetHeight / h), pair = shown === 'axolotl', tall = Math.max(2.35 / (1 - nav), (pair ? 4.3 : 1.75) * h / w), z = view.zoom, dist = tall / 2 / Math.tan(FOV / 2 * Math.PI / 180) / z;
  const y = view.y ?? 1 + (z > 1 ? Math.min(1, (z - 1) / 0.9) * 0.42 : 0) - nav * 0.5 * tall / z, a = view.yaw * Math.PI / 180, p = view.pitch * Math.PI / 180, x = view.x ?? 0;
  camera.setPosition(x + Math.sin(a) * Math.cos(p) * dist, y + Math.sin(p) * dist, Math.cos(a) * Math.cos(p) * dist); camera.lookAt(x, y, 0);
}
function place() { now.e.enabled = shown !== 'was'; was.e.enabled = shown === 'was'; axo.show(shown === 'axolotl'); stool.enabled = shown === 'axolotl'; (shown === 'was' ? was : now).acts.wear(hat); skin.wear(hat); }
function drawAxo() { const u = feltPose(prep.bones, { t: T, moving: false, asleep: false, eyes: 1, ears: [0, 0], delight: 0, wiggle: 0, reduced: true, tail: prep.tail }); axo.set([0.98, 0.82, 0.1], [0, 0, 0, 1], [1.25, 1.25, 1.25]); axo.pose(u.turns, [prep.bones.chest, u.chest], u); }
place(); say('');
if (TEST) {
  window.BIRD = { info: () => ({ count: skin.count }), async shot(o = {}) {
    shown = o.shown || 'now'; face = o.face || ''; now.gesture = o.gesture || null; Object.assign(view, { yaw: 0, pitch: 0, zoom: 1.9, y: undefined, x: 0 }, o); hat = o.hat || ''; now.acts.wear(hat); was.acts.wear(o.hat || ''); place(); const d = shown === 'was' ? was : now;
    d.e.anim.speed = 0; app.renderNextFrame = true;
    for (let i = 0; i < 2; i++) { await new Promise(r => { app.once('update', () => { live(d, 0.016, o.blink || 0, true); if (shown === 'axolotl') drawAxo(); frame(); skin.step(); r(); }); app.renderNextFrame = true; }); await new Promise(r => app.once('frameend', r)); }
    return canvas.toDataURL('image/png');
  } };
} else {
  app.autoRender = true; const still = matchMedia('(prefers-reduced-motion: reduce)').matches, touches = new Map(); let gap = 0; const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  canvas.addEventListener('pointerdown', e => { touches.set(e.pointerId, [e.clientX, e.clientY]); canvas.setPointerCapture(e.pointerId); gap = 0; });
  canvas.addEventListener('pointermove', e => { const p = touches.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; touches.set(e.pointerId, [e.clientX, e.clientY]);
    if (touches.size === 2) { const [a, b] = [...touches.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (gap) to.zoom = clamp(to.zoom * d / gap, 0.8, 5); gap = d; } else { to.yaw -= dx * 0.5; to.pitch = clamp(to.pitch + dy * 0.35, -8, 70); } });
  for (const n of ['pointerup', 'pointercancel']) canvas.addEventListener(n, e => { touches.delete(e.pointerId); gap = 0; });
  canvas.addEventListener('wheel', e => { e.preventDefault(); to.zoom = clamp(to.zoom * Math.exp(-e.deltaY * 0.0012), 0.8, 5); }, { passive: false });
  const mark = () => { document.querySelectorAll('[data-s]').forEach(b => b.setAttribute('aria-pressed', b.dataset.s === shown)); document.querySelectorAll('[data-f]').forEach(b => b.setAttribute('aria-pressed', b.dataset.f === face)); document.querySelectorAll('[data-h]').forEach(b => b.setAttribute('aria-pressed', b.dataset.h === hat)); };
  document.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.s) { shown = b.dataset.s; place(); } if ('f' in b.dataset) face = b.dataset.f; if ('h' in b.dataset) { hat = hat === b.dataset.h ? '' : b.dataset.h; place(); } if (b.id === 'near') Object.assign(to, { zoom: shown === 'axolotl' ? 2.7 : 3.6 }); if (b.id === 'front') Object.assign(to, { yaw: Math.round(to.yaw / 360) * 360, pitch: 4, zoom: 1.9 }); mark(); });
  mark();
  app.on('update', dt => {
    dt = Math.min(dt, 0.05); T += dt; if (!still && T > blinkAt) { shut = 1; blinkAt = T + 2.4 + Math.random() * 3.2; } shut = Math.max(0, shut - dt / 0.24); const lid = Math.sin(Math.PI * shut) ** 2, d = shown === 'was' ? was : now;
    d.e.anim.speed = still ? 0 : 1; live(d, dt, lid, false); if (shown === 'axolotl') drawAxo(); const k = 1 - Math.exp(-dt * 12); to.x = shown === 'axolotl' ? 0.45 : 0; for (const n of ['yaw', 'pitch', 'zoom', 'x']) view[n] += (to[n] - view[n]) * k; frame(); skin.step();
  });
}
addEventListener('resize', () => app.resizeCanvas()); window.READY = true;
