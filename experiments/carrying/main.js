// Carrying them (build plan 2.16): the page Serena holds. The player, her clothes, hair and the little ones are drawn by the game's own files,
// read and never changed. How they move together comes from clips.json, which bake.py works out from poses.py.
import * as pc from 'playcanvas';
import { feltYarn, STUDIO as LIT } from '../../game/src/render/felt-yarn.js';
import { feltSkin, redye } from '../../game/src/render/felt-skin.js';
import { feltStudio } from '../../game/src/render/felt.js';
import { wearHair, dyeHair } from '../../game/src/render/player-hair.js';
import { ownClothes, bindOutfit, dressOutfit } from '../../game/src/render/player-outfit.js';
import { TONE, toneOf, LOOKS, DYE, WOOL, HAIR, HAIR_COLOURS, OUTFITS, SIZE, handPose } from '../../game/src/core/you.js';
import { FAMILIES, BUDLINGS, prepareCreature, creaturePose, makeTrail } from '../../game/src/core/creatures.js';
import { swayWith } from './hair.js';
import { slerp, mulQ, euler, play, blend } from './motion.js';
const $ = i => document.getElementById(i), canvas = $('c'), FOV = 26, near = f => new URL(f, location.href).href, TEST = window.__TEST || {};
const get = async f => { const r = await fetch(near(f), { credentials: 'same-origin' }); if (!r.ok) throw Error(f); return r; }, bytes = async f => new Uint8Array(await (await get(f)).arrayBuffer());
const app = new pc.Application(canvas, { mouse: null, touch: null, graphicsDeviceOptions: { antialias: true, alpha: false, preserveDrawingBuffer: !!TEST.keep } });
app.graphicsDevice.maxPixelRatio = TEST.ratio || Math.min(2, devicePixelRatio); app.setCanvasFillMode(pc.FILLMODE_FILL_WINDOW); app.setCanvasResolution(pc.RESOLUTION_AUTO);
const camera = new pc.Entity('camera'); camera.addComponent('camera', { clearColor: new pc.Color().fromString(LIT.background), fov: FOV, nearClip: 0.1, farClip: 40, toneMapping: pc.TONEMAP_ACES, gammaCorrection: pc.GAMMA_SRGB }); app.root.addChild(camera);
const fy = feltYarn(pc), lamp = (n, rig, more) => app.root.addChild(fy.lamp(n, rig, more));
lamp('key', LIT.key, { castShadows: true, shadowType: pc.SHADOW_VSM_16F, vsmBlurSize: 25, vsmBlurMode: pc.BLUR_GAUSSIAN, vsmBias: 0.02, shadowResolution: 1024, shadowDistance: 14, numCascades: 1, shadowBias: 0.2, normalOffsetBias: 0.05, shadowIntensity: 0.32 }); lamp('fill', LIT.fill); app.root.addChild(fy.studioBackLight()); app.scene.ambientLight = new pc.Color(...LIT.sky);
fy.draco({ js: near('draco_decoder_gltf.js'), wasm: near('draco_decoder_gltf.wasm') });
const wool = feltStudio(app, camera); wool.stage(true, 'day');
const load = (f, type) => new Promise((ok, no) => app.assets.loadFromUrlAndFilename(near(f), f, type, (e, a) => (e ? no(Error(String(e))) : ok(a.resource)))), kept = {}, once = (k, f) => kept[k] ||= f().catch(e => { delete kept[k]; throw e; });

// ---- her ----
let doll = null, wearing = 0; const look = { outfit: 'default', hair: 'bob', skin: 'very-light', colour: 'honey' };
async function dress() {
  const my = ++wearing, { outfit, hair, skin: key, colour } = look, made = OUTFITS.find(o => o.key === outfit), dyed = HAIR_COLOURS.find(x => x.key === colour);
  const [res, grain, scalp, locks, cloth, patchBytes] = await Promise.all([once('body', () => load('body.glb', 'container')), once('grain', async () => { const g = await load('felt-grain.webp', 'texture'); g.addressU = g.addressV = pc.ADDRESS_REPEAT; g.anisotropy = 8; return g; }), once('scalp', () => bytes('scalp.bin')),
    once('hair-' + hair, () => load(`hair-${hair}.glb`, 'container')), made.file ? once('outfit-' + outfit, () => load(`outfit-${outfit}.glb`, 'container')) : null, made.skinFile ? once('skin-' + outfit, () => bytes(`outfit-${outfit}-skin.bin`)) : null]);
  if (my !== wearing) return;
  doll?.patch?.dispose(); doll?.skin.dispose?.(); doll?.e.destroy();
  const e = fy.stand(res, { grain, looks: LOOKS }).entity; app.root.addChild(e);
  for (const m of new Set(e.findComponents('render').flatMap(r => r.meshInstances.map(mi => mi.material)))) if (DYE[m.name] && !m.dyed) { m.dyed = true; const d = m.diffuse, k = DYE[m.name]; m.diffuse = new pc.Color(d.r * k[0], d.g * k[1], d.b * k[2]); m.update(); }
  const hairOn = wearHair(fy, e, locks); dyeHair(pc, e, dyed); const tone = toneOf(key);
  const skin = feltSkin(app, e, { tone, camera, fibres: Math.round((TEST.fibres ?? 15000) * WOOL), baked: redye(scalp.slice(), TONE, tone) }), own = ownClothes(e); let patch = null;
  own.on(!made.file); if (made.file) { const group = dressOutfit(fy, bindOutfit(cloth, own), grain, made.look); e.addChild(group); if (patchBytes) { group.findByName('Limb shade').enabled = false; patch = feltSkin(app, group, { camera, live: own, tone, fibres: made.fibres || 8800, baked: redye(patchBytes.slice(), TONE, tone) }); } }
  for (const r of e.findComponents('render')) for (const mi of r.meshInstances) mi.cull = false;     // arms and hair reach past where the model thinks it ends
  const bones = {}; for (const b of Object.keys(DATA.who.bear.clips.hold.bones)) bones[b] = e.findByName(b);
  doll = { e, skin, patch, bones, root: e.findByName('Root'), blink: fy.blinker(e), sway: swayWith(pc, e, hairOn || e) };
}

// ---- the little ones ----
const little = {}, friend = id => once('little-' + id, async () => {
  const w = DATA.who[id], spec = (w.stage === 'budling' ? BUDLINGS : FAMILIES)[w.family], fit = prepareCreature(await bytes(spec.file), w.family, null, w.stage);
  await wool.prepareTile?.(w.stage === 'budling' ? 'budling-' + w.family : w.family);
  const api = wool.build(fit), bones = fit.felt().bones; api.show(false); return little[id] = { api, spec, bones, shade: api.entity.findByName('shade'), trail: makeTrail(), ears: [0, 0] };
});
const D = Math.PI / 180, BACK = 1 / SIZE;
function carryPose(it, hold, k, t, still, more) {
  const p = creaturePose(it.spec.bones, { t, eyes: more.eyes, reduced: still, trail: it.tr, ears: it.ears, wiggle: 0, ...more.state }), spins = { ...(p.spins || {}) }, shifts = { ...(p.shifts || {}) }, sizes = { ...(p.sizes || {}) };
  const part = q => !q ? [0, 0, 0, 1] : q.length === 4 ? q : euler(...q.map(a => a * D));
  for (const b of new Set([...Object.keys(hold.turn || {}), ...Object.keys(hold.looks || {})])) { const [x, y, z] = p.turns[b] || [0, 0, 0]; spins[b] = mulQ(spins[b] || euler(x, y, z), slerp(part(hold.looks?.[b]), part(hold.turn?.[b]), k)); }
  for (const b in hold.shift || {}) shifts[b] = (shifts[b] || [0, 0, 0]).map((a, i) => a + hold.shift[b][i] * k);
  for (const b in hold.size || {}) sizes[b] = (sizes[b] || [1, 1, 1]).map((a, i) => a * (1 + (hold.size[b][i] - 1) * k));
  it.api.pose(p.turns, [it.spec.bones.chest, p.chest], { ...p, spins, shifts, sizes, air: more.air || 0 });
}

// ---- what is happening ----
const DATA = await (await get('clips.json')).json(), IDS = ['bear', 'fox', 'bunny', 'axolotl'];
const S = { who: 'bear', clip: 'pickup', t: 0, was: null, mix: 1, yaw: 32, pitch: 5, zoom: 1, clock: 0, slow: false, on: true, still: matchMedia('(prefers-reduced-motion: reduce)').matches };
const MIXED = .28, AIR = 4, HAIR_MEETS = { fox: [['tail6', 'tail4', .10], ['tail4', 'tail2', .11], ['tail2', 'chest', .12], ['chest', 'head', .12], ['head', 'nose', .20]], bunny: [['head', 'nose', .21], ['head', 'ear1.L', .17], ['head', 'ear1.R', .17], ['hips', 'head', .15]] };   // AIR: how far off the ground their felt thinks it is. On the ground it flattens where it sits, and in her arms it mustn't
function show(f, dt) {
  const w = DATA.who[S.who], it = little[S.who]; if (!doll || !it) return;
  for (const b in doll.bones) { const q = f.bones[b]; if (q) doll.bones[b].setLocalRotation(q[0], q[1], q[2], q[3]); }
  for (const s of ['.L', '.R']) for (const [b, q] of Object.entries(handPose(s, f.curl ? f.curl[s] : 0))) if (!f.bones[b]) doll.bones[b]?.setLocalRotation(...q);
  doll.root.setLocalPosition(0, 0, 0); doll.bones.Pelvis.setLocalPosition(...f.hips);
  it.tr = it.trail.step([0, 0, 0, 1], Math.max(dt, 1 / 120));   // ears and tail trail HER turning, never the little one being laid down
  const blink = S.clock % 4.3 < .16 ? .1 : 1;
  it.api.set(f.at, f.turn, [BACK, BACK, BACK]); carryPose(it, w.hold, f.k, S.still ? 0 : S.clock, S.still, { eyes: blink, air: AIR * Math.min(1, Math.max(f.k, f.at[1] * 6)) });
  const down = Math.max(0, 1 - Math.max(0, f.at[1]) * 9) * (1 - f.k); it.shade.enabled = down > .02;
  doll.blink((S.clock + 1.9) % 5.1 < .15 ? 1 : 0);
}
function aim() {
  const big = S.who.startsWith('big-'), z = .1 + (big ? .25 : .15 * (1 - (S.last ? S.last.k : 0)));      // looks between the two of them while they're both on the ground
  const tall = (big ? 2.85 : 2.5) / S.zoom, wide = Math.max(1, .74 * canvas.clientHeight / canvas.clientWidth), dist = tall * wide / 2 / Math.tan(FOV * D / 2), a = S.yaw * D, p = S.pitch * D, y = S.y ?? .95 - .31 * Math.max(0, Math.min(1, (canvas.clientHeight / canvas.clientWidth - 1) * 1.4));
  camera.setPosition(Math.sin(a) * Math.cos(p) * dist, y + Math.sin(p) * dist, Math.cos(a) * Math.cos(p) * dist + z); camera.lookAt(S.x || 0, y, z);
}
// ---- the floor: a few soft marks that slide back under her as she walks, and her own small shadow ----
const soft = (r, g, b, a) => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), q = x.createRadialGradient(64, 64, 4, 64, 64, 62); q.addColorStop(0, `rgba(${r},${g},${b},${a})`); q.addColorStop(.45, `rgba(${r},${g},${b},${a * .55})`); q.addColorStop(1, `rgba(${r},${g},${b},0)`); x.fillStyle = q; x.fillRect(0, 0, 128, 128); const t = new pc.Texture(app.graphicsDevice, { width: 128, height: 128, format: pc.PIXELFORMAT_RGBA8 }); t.setSource(c); const m = new pc.StandardMaterial(); m.useLighting = false; m.useFog = false; m.useTonemap = false; m.diffuse = new pc.Color(0, 0, 0); m.emissive = new pc.Color(1, 1, 1); m.emissiveMap = t; m.opacityMap = t; m.opacityMapChannel = 'a'; m.blendType = pc.BLEND_NORMAL; m.depthWrite = false; m.update(); return m; };
const flat = (m, w, d, x, z) => { const e = new pc.Entity(); e.addComponent('render', { type: 'plane', castShadows: false, receiveShadows: false }); e.render.material = m; e.setLocalScale(w, 1, d); e.setPosition(x, .003, z); app.root.addChild(e); return e; };
const mark = soft(196, 158, 118, .5), marks = [[-.95, -.6], [.7, -.2], [-.55, .35], [1.05, .75], [-1.15, 1.0], [.35, 1.25], [-.2, -1.0], [.95, -1.1]].map(([x, z], i) => ({ e: flat(mark, .16 + .05 * (i % 3), .09 + .02 * (i % 2), x, z), x, z })); flat(soft(120, 74, 44, .42), .95, .78, 0, .05);
let gone = 0; const PACE = .29 / (1.38 / .8);      // how far one stride carries her, and how long it takes
function floor(dt) { if (S.clip === 'walk') gone += PACE * dt; for (const m of marks) { const z = ((m.z - gone + 1.4) % 2.8 + 2.8) % 2.8 - 1.4; m.e.setPosition(m.x, .003, z); const k = Math.min(1, (1.4 - Math.abs(z)) * 4); m.e.setLocalScale((.16) * k + .001, 1, .1 * k + .001); } }

// ---- one frame ----
const clipOf = n => { const c = DATA.who[S.who].clips; return S.still && c[n + '.calm'] ? n + '.calm' : n; };
function solid(it) {                        // what her hair can lie against: him, where he is now
  if (!it.solid) { it.solid = (HAIR_MEETS[S.who] || []).map(([a, b, r]) => [a, b, r].map(x => { if (typeof x === 'number') return x; const e = new pc.Entity(); it.api.attach(x, { entity: e, local() {} }); return e; })); }
  return it.solid.map(([a, b, r]) => { const p = a.getPosition(), A = [p.x, p.y, p.z], q = b.getPosition(); return [A, [q.x, q.y, q.z], r, null]; });
}
function draw(dt) {
  let f = play(DATA, S.who, clipOf(S.clip), S.t); if (S.was && S.mix < 1) { S.mix = Math.min(1, S.mix + dt / MIXED); f = blend(S.was, f, S.mix * S.mix * (3 - 2 * S.mix)); } S.last = f;
  show(f, dt); aim(); floor(dt); doll.skin.step(); doll.patch?.step(); doll.sway?.(Math.max(dt, 1 / 120), S.still, f.k > .5 ? solid(little[S.who]) : []);
}
app.start(); app.autoRender = false;
await Promise.all([dress(), friend(S.who)]); little[S.who].api.show(true);

// ---- the page ----
const NAMES = { bear: ['Bear', 'A sandbag, hugged to your chest'], fox: ['Fox', 'A scarf, draped round your neck'], bunny: ['Bunny', 'Her chin on your shoulder'], axolotl: ['Axolotl', 'Wet soap, in both hands'] };
const fam = () => DATA.who[S.who].family, isBig = () => S.who.startsWith('big-'), press = (b, on) => b.setAttribute('aria-pressed', on);
// The whole thing plays itself through, then waits. Choosing a moment stays there.
const NEXT = { pickup: ['hold', 1e9], hold: ['walk', 4.4], walk: ['rest', 3.45], rest: ['putdown', 1.0] };
function to(clip, story = false) {
  const before = S.last, name = clip === 'rest' ? 'hold' : clip; S.part = clip; S.story = story; S.clip = name; S.t = 0; S.for = 0; S.on = true;
  const next = play(DATA, S.who, clipOf(name), 0); S.was = before && Math.hypot(...next.at.map((x, i) => x - before.at[i])) < .12 && before.k > .9 === next.k > .9 ? before : null; S.mix = 0; chips(); tell();
}
function advance(dt) {
  const c = DATA.who[S.who].clips[clipOf(S.clip)], full = DATA.who[S.who].clips[S.clip], d = dt * (S.slow ? .35 : 1); if (!S.on) return; S.t += d; S.for += d; const n = NEXT[S.part];
  if (!c.loop && !full.loop && S.t >= c.long) { if (S.story && n) to(n[0], true); else if (S.part === 'pickup') to('hold'); else { S.t = c.long; S.on = false; tell(); } }
  else if (full.loop && S.story && n && S.for >= n[1]) to(n[0], true); else tell();
}
let said = '';
function tell() {
  const c = DATA.who[S.who].clips[S.clip]; let line = ''; for (const [t, words] of c.say) if (S.t >= t || c.loop) line = words; if (!S.on) line = isBig() ? 'Well. Look at you.' : 'Back on the ground. Tap Again, or Next animal.';
  if (line !== said) $('say').textContent = said = line;
}
function chips() { const [n, what] = NAMES[fam()]; $('who').textContent = n; $('what').textContent = isBig() ? 'The day it’s too big' : what; for (const b of document.querySelectorAll('[data-p]')) press(b, b.dataset.p === (S.part === 'rest' ? 'hold' : S.part)); }
let asking = 0;
async function choose(who, clip, story) {
  const my = ++asking; if (!little[who]) $('say').textContent = said = 'Fetching ' + NAMES[DATA.who[who].family][0] + '…';
  try { await friend(who); } catch { if (my === asking) $('say').textContent = said = 'That one didn’t arrive. Try again in a moment.'; return; }
  if (my !== asking) return; for (const id in little) little[id].api.show(id === who); S.who = who; S.last = null; to(clip, story); friend(IDS[(IDS.indexOf(fam()) + 1) % 4]).catch(() => {});
}
const again = () => to(isBig() ? 'try' : 'pickup', !isBig());
$('again').onclick = again; $('next').onclick = () => { const id = IDS[(IDS.indexOf(fam()) + 1) % 4], at = S.part === 'rest' ? 'hold' : S.part; choose((isBig() ? 'big-' : '') + id, isBig() ? 'try' : S.story || !S.on ? 'pickup' : at, !isBig() && (S.story || !S.on)); };   // the next one, at the same moment, from the same side: that's the comparison
for (const b of document.querySelectorAll('[data-p]')) b.onclick = () => { const p = b.dataset.p, who = (p === 'try' ? 'big-' : '') + fam(); if (p === 'try') S.want = { yaw: 62, pitch: 5, zoom: 1 }; choose(who, p, false); };          // too big is seen from the side: from the front its own back hides it
for (const b of document.querySelectorAll('[data-v]')) b.onclick = () => { const [y, p] = b.dataset.v.split(',').map(Number); S.want = { yaw: y, pitch: p, zoom: 1 }; };
const flag = (id, get, set) => { const b = $(id); press(b, get()); b.onclick = () => { set(); press(b, get()); }; };
flag('slow', () => S.slow, () => { S.slow = !S.slow; }); flag('still', () => S.still, () => { S.still = !S.still; });
$('wear').onclick = () => { const d = $('drawer'); d.hidden = !d.hidden; $('wear').setAttribute('aria-expanded', !d.hidden); };
const row = (id, list, key) => { for (const o of list) { const b = document.createElement('button'); b.textContent = o.label; press(b, look[key] === o.key); b.onclick = async () => { const before = look[key]; look[key] = o.key; for (const x of $(id).children) press(x, x === b); try { await dress(); } catch { look[key] = before; $('say').textContent = said = 'That didn’t arrive. Try again in a moment.'; } }; $(id).append(b); } };
row('outfits', OUTFITS, 'outfit'); row('hairs', HAIR, 'hair');
const held = new Map(); let gap = 0;
canvas.onpointerdown = e => { held.set(e.pointerId, [e.clientX, e.clientY]); canvas.setPointerCapture(e.pointerId); S.want = null; gap = 0; };
canvas.onpointermove = e => { const p = held.get(e.pointerId); if (!p) return; if (held.size === 1) { S.yaw -= (e.clientX - p[0]) * .5; S.pitch = Math.max(-12, Math.min(60, S.pitch + (e.clientY - p[1]) * .25)); } held.set(e.pointerId, [e.clientX, e.clientY]); if (held.size === 2) { const [a, b] = [...held.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (gap) S.zoom = Math.max(.7, Math.min(3, S.zoom * d / gap)); gap = d; } };
canvas.onpointerup = canvas.onpointercancel = e => { held.delete(e.pointerId); gap = 0; };
canvas.addEventListener('wheel', e => { e.preventDefault(); S.zoom = Math.max(.7, Math.min(3, S.zoom * Math.exp(-e.deltaY * .0015))); }, { passive: false });
addEventListener('resize', () => app.resizeCanvas());

if (!TEST.keep) {
  app.autoRender = true; app.on('update', dt => {
    dt = Math.min(dt, .05); S.clock += dt; if (S.want) { const k = S.still ? 1 : 1 - Math.exp(-dt * 7), turn = ((S.want.yaw - S.yaw + 540) % 360 + 360) % 360 - 180; S.yaw += turn * k; S.pitch += (S.want.pitch - S.pitch) * k; S.zoom += (S.want.zoom - S.zoom) * k; if (Math.abs(turn) < .2) S.want = null; }
    advance(dt); draw(dt);
  });
  $('wait').hidden = true; to('pickup', true); friend('fox').catch(() => {});
} else window.STUDIO = { S, look, dress, DATA, to, advance, doll: () => doll, little,
  async go({ who = S.who, ...wear }) { await friend(who); for (const id in little) little[id].api.show(id === who); S.who = who; if (Object.keys(wear).some(k => look[k] !== wear[k])) { Object.assign(look, wear); await dress(); } },
  async shot({ clip = 'hold', t = 0, still = false, ...view }) {
    Object.assign(S, { x: 0, y: .95, zoom: 1, yaw: 24, pitch: 4, was: null, mix: 1, still }, view, { clip, t }); S.clock = 1;
    for (let i = 0; i < (TEST.steps || 3); i++) { const drawn = new Promise(r => app.once('frameend', r)); app.once('update', () => { if (i < 1 && doll.sway) for (let k = 0; k < 90; k++) { show(play(DATA, S.who, clipOf(S.clip), S.t), 1 / 60); doll.sway(1 / 60, still, S.last && S.last.k > .5 ? solid(little[S.who]) : []); } draw(1 / 60); }); app.renderNextFrame = true; await drawn; }
    return canvas.toDataURL('image/jpeg', .93);
  } };
window.READY = true;
