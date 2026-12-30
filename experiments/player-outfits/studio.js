// The player in the studio with an outfit on, for studio.py. Drawn and bound by the game's own files, so this is what the game will draw.
import * as pc from 'playcanvas';
import { feltYarn, STUDIO as LIT } from '../../game/src/render/felt-yarn.js';
import { feltSkin, redye } from '../../game/src/render/felt-skin.js';
import { wearHair, dyeHair } from '../../game/src/render/player-hair.js';
import { ownClothes, bindOutfit, dressOutfit } from '../../game/src/render/player-outfit.js';
import { TONE, toneOf, LOOKS, DYE, WOOL, HAIR_COLOURS, OUTFITS } from '../../game/src/core/you.js';
const canvas = document.getElementById('c'), FOV = 26, near = f => new URL(f, location.href).href, bytes = async f => new Uint8Array(await (await fetch(f)).arrayBuffer());
const app = new pc.Application(canvas, { graphicsDeviceOptions: { antialias: true, alpha: false, preserveDrawingBuffer: true } }); app.setCanvasFillMode(pc.FILLMODE_FILL_WINDOW); app.setCanvasResolution(pc.RESOLUTION_AUTO);
const camera = new pc.Entity('camera'); camera.addComponent('camera', { clearColor: new pc.Color().fromString(LIT.background), fov: FOV, nearClip: 0.1, farClip: 40, toneMapping: pc.TONEMAP_ACES, gammaCorrection: pc.GAMMA_SRGB }); app.root.addChild(camera);
const fy = feltYarn(pc), lamp = (n, rig, more) => app.root.addChild(fy.lamp(n, rig, more));
lamp('key', LIT.key, { castShadows: true, shadowType: pc.SHADOW_VSM_16F, vsmBlurSize: 25, vsmBlurMode: pc.BLUR_GAUSSIAN, vsmBias: 0.02, shadowResolution: 1024, shadowDistance: 14, numCascades: 1, shadowBias: 0.2, normalOffsetBias: 0.05, shadowIntensity: 0.32 }); lamp('fill', LIT.fill); app.root.addChild(fy.studioBackLight()); app.scene.ambientLight = new pc.Color(...LIT.sky);
fy.draco({ js: near('draco_decoder_gltf.js'), wasm: near('draco_decoder_gltf.wasm') }); app.start(); app.autoRender = false;
const load = (f, type) => new Promise((ok, no) => app.assets.loadFromUrlAndFilename(near(f), f.split('?')[0], type, (e, a) => (e ? no(e) : ok(a.resource)))), grain = await load('felt-grain.webp', 'texture'); grain.addressU = grain.addressV = pc.ADDRESS_REPEAT; grain.anisotropy = 8;
const once = n => new Promise(r => app.once(n, r)), res = await load('body.glb', 'container'), hair = {}, clothes = {}; let on = null;
const grey = new pc.StandardMaterial(); grey.diffuse = new pc.Color(.62, .60, .58); grey.gloss = .25; grey.cull = pc.CULLFACE_NONE; grey.update();
window.STUDIO = { async wear({ outfit = 'default', hair: style = 'bob', skin: key = 'very-light', colour = 'honey', clip = 'Idle', at = 0, clay = false, plain = false }) {
  on?.patch?.dispose(); on?.e.destroy(); const e = fy.stand(res, { grain, looks: LOOKS }).entity; app.root.addChild(e);
  for (const m of new Set(e.findComponents('render').flatMap(r => r.meshInstances.map(mi => mi.material)))) if (DYE[m.name] && !m.dyed) { m.dyed = true; const d = m.diffuse, k = DYE[m.name]; m.diffuse = new pc.Color(d.r * k[0], d.g * k[1], d.b * k[2]); m.update(); }
  e.addComponent('anim', { activate: true, speed: 0 }); const a = res.animations.find(x => x.resource.name === clip); e.anim.assignAnimation(clip, a.resource, undefined, 1, true); const pose = () => { e.anim.baseLayer.activeStateCurrentTime = at * a.resource.duration; }; pose();
  if (style !== 'none') wearHair(fy, e, hair[style] ||= await load(style + '.glb', 'container')); dyeHair(pc, e, HAIR_COLOURS.find(x => x.key === colour)); const tone = toneOf(key);
  const skin = plain ? { step() {} } : feltSkin(app, e, { tone, camera, fibres: Math.round(15000 * WOOL), baked: redye(await bytes('scalp.bin'), TONE, tone) }), own = ownClothes(e); let group = null, patch = null;
  own.on(outfit === 'default'); if (outfit !== 'default') { group = dressOutfit(fy, bindOutfit(clothes[outfit] ||= await load(outfit + '.glb', 'container'), own), grain, OUTFITS.find(o => o.key === outfit).look); e.addChild(group); const { skinFile } = OUTFITS.find(o => o.key === outfit), under = group.findByName('Limb shade');
    if (skinFile && !plain) { under.enabled = false; patch = feltSkin(app, group, { camera, live: own, tone, fibres: OUTFITS.find(o => o.key === outfit).fibres || 8800, baked: redye(await bytes(outfit + '-skin.bin'), TONE, tone) }); }
    if (clay) for (const m of new Set(group.findComponents('render').flatMap(r => r.meshInstances.map(mi => mi.material)))) { m.diffuse = new pc.Color(.62, .60, .58); m.diffuseMap = m.name.startsWith('Fuzz') ? m.diffuseMap : null; m.diffuseVertexColor = false; m.update(); } }
  // plain: no felt or wool, only shapes in one grey, so a join has nothing to hide behind
  if (plain) for (const r of e.findComponents('render')) for (const mi of r.meshInstances) { if (/^Fuzz|Loose wool/.test(mi.material.name)) mi.visible = false; else if (mi.material.name === 'Skin felt' || r.entity.name === 'Limb shade') mi.material = grey; }
  on = { e, skin, own, group, pose, patch };
}, async shot({ yaw = 0, pitch = 2, zoom = 1, y = 1.03, x = 0, back = LIT.background } = {}) {
  camera.camera.clearColor = new pc.Color().fromString(back);
  const tall = 2.35 / zoom, dist = tall / 2 / Math.tan(FOV * Math.PI / 360), a = yaw * Math.PI / 180, p = pitch * Math.PI / 180;
  for (let i = 0; i < 4; i++) { const drawn = once('frameend'); app.once('update', () => { on.pose(); const r = on.e.findByName('Root'), q = r.getLocalPosition(); r.setLocalPosition(q.x, q.y, 0); camera.setPosition(x + Math.sin(a) * Math.cos(p) * dist, y + Math.sin(p) * dist, Math.cos(a) * Math.cos(p) * dist); camera.lookAt(x, y, 0); on.skin.step(); on.patch?.step(); }); app.renderNextFrame = true; await drawn; }
  return canvas.toDataURL('image/jpeg', 0.95);
}, get on() { return on; }, pc, app };
