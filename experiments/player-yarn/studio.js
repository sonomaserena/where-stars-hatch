// The player in the studio with a style on, for studio.py. Drawn by the game's own files, so this is what the game will draw.
import * as pc from 'playcanvas';
import { feltYarn, STUDIO as LIT } from '../../game/src/render/felt-yarn.js';
import { feltSkin, redye, FIBRES } from '../../game/src/render/felt-skin.js';
import { wearHair, dyeHair, swayHair } from '../../game/src/render/player-hair.js';
import { TONE, toneOf, LOOKS, HAIR_COLOURS, ONCE } from '../../game/src/core/you.js';
const SCALP_FIBRES = Math.round(FIBRES * 2.1);          // the scalp doubles the skin, and the wool must lie as thick
const canvas = document.getElementById('c'), FOV = 26, near = f => new URL(f, location.href).href, bytes = async f => new Uint8Array(await (await fetch(f)).arrayBuffer());
const app = new pc.Application(canvas, { graphicsDeviceOptions: { antialias: true, alpha: false, preserveDrawingBuffer: true } }); app.setCanvasFillMode(pc.FILLMODE_FILL_WINDOW); app.setCanvasResolution(pc.RESOLUTION_AUTO);
const camera = new pc.Entity('camera'); camera.addComponent('camera', { clearColor: new pc.Color().fromString(LIT.background), fov: FOV, nearClip: 0.1, farClip: 40, toneMapping: pc.TONEMAP_ACES, gammaCorrection: pc.GAMMA_SRGB }); app.root.addChild(camera);
const fy = feltYarn(pc), lamp = (n, rig, more) => app.root.addChild(fy.lamp(n, rig, more));
lamp('key', LIT.key, { castShadows: true, shadowType: pc.SHADOW_VSM_16F, vsmBlurSize: 25, vsmBlurMode: pc.BLUR_GAUSSIAN, vsmBias: 0.02, shadowResolution: 1024, shadowDistance: 14, numCascades: 1, shadowBias: 0.2, normalOffsetBias: 0.05, shadowIntensity: 0.32 }); lamp('fill', LIT.fill); app.root.addChild(fy.studioBackLight()); app.scene.ambientLight = new pc.Color(...LIT.sky);
fy.draco({ js: near('draco_decoder_gltf.js'), wasm: near('draco_decoder_gltf.wasm') }); app.start(); app.autoRender = false;
const load = (f, type) => new Promise((ok, no) => app.assets.loadFromUrlAndFilename(near(f), f.split('?')[0], type, (e, a) => (e ? no(e) : ok(a.resource)))), grain = await load('felt-grain.webp', 'texture'); grain.addressU = grain.addressV = pc.ADDRESS_REPEAT; grain.anisotropy = 8;
const once = n => new Promise(r => app.once(n, r)); let on = null, q = 0;
window.STUDIO = { async wear({ style, skin: key, colour, clip = 'Idle', at = 0, settle = 0 }) {
  on?.e.destroy(); const own = style === 'buns', bald = style === 'none', scalp = bald || ['cornrows', 'crop'].includes(style), res = await load((own ? 'player.glb?' : 'player-bare.glb?') + q++, 'container'), e = fy.stand(res, { grain, looks: LOOKS }).entity; app.root.addChild(e);
  e.addComponent('anim', { activate: true, speed: 0 }); const a = res.animations.find(x => x.resource.name === clip); e.anim.assignAnimation(clip, a.resource, undefined, 1, true); e.anim.baseLayer.activeStateCurrentTime = at * a.resource.duration;
  const hung = own || bald ? null : swayHair(pc, e, wearHair(fy, e, await load(style + '.glb?' + q++, 'container')));
  // hair that hangs gets there as it would in the game: the movement played up to this moment
  if (hung) { const long = a.resource.duration, once = ONCE.includes(clip), end = at * long + (once ? 0 : long * 3), root = e.findByName('Root'), pace = { Walk: 1.1, Jog: 2.4 }[clip] || 0; for (let t = Math.max(0, end - 4); ; t = Math.min(end, t + 1 / 60)) { e.anim.baseLayer.activeStateCurrentTime = once ? t : t % long; e.anim.update(0); e.setPosition(0, 0, 0); if (pace) { const p = root.getLocalPosition(); root.setLocalPosition(p.x, p.y, 0); e.setPosition(0, 0, pace * t); } hung(1 / 60); if (t === end) break; } if (settle) for (let k = 0; k < settle * 60; k++) hung(1 / 60); e.setPosition(0, 0, 0); }
  const c = HAIR_COLOURS.find(x => x.key === colour); dyeHair(pc, e, c); const tone = toneOf(key);
  if (style === 'curls' || style === 'waves') for (const r of e.findComponents("render")) for(const { material: m } of r.meshInstances) if(m.name==="Hair yarn") {m.aoIntensity=1; m.occludeDirect=true; m.getShaderChunks(pc.SHADERLANGUAGE_GLSL).set("aoDiffuseOccPS","void occludeDiffuse(float ao) { dDiffuseLight *= mix(vec3(.115,.061,.038),vec3(1.0),smoothstep(.0,.79,ao)); }"); m.update();}
  on = { e, skin: feltSkin(app, e, { tone, camera, fibres: scalp ? SCALP_FIBRES : FIBRES, baked: redye(await bytes(own ? 'player-skin.bin' : scalp ? 'player-scalp-skin.bin' : 'player-bare-skin.bin'), TONE, tone) }) };
}, async shot({ yaw = 0, pitch = 2, zoom = 1, y = 1.03, x = 0 } = {}) {
  const tall = 2.35 / zoom, dist = tall / 2 / Math.tan(FOV * Math.PI / 360), a = yaw * Math.PI / 180, p = pitch * Math.PI / 180;
  for (let i = 0; i < 3; i++) { const drawn = once('frameend'); app.once('update', () => { camera.setPosition(x + Math.sin(a) * Math.cos(p) * dist, y + Math.sin(p) * dist, Math.cos(a) * Math.cos(p) * dist); camera.lookAt(x, y, 0); on.skin.step(); }); app.renderNextFrame = true; await drawn; }
  return canvas.toDataURL('image/png');
} };
