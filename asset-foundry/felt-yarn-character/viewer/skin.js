// One person in the hatchlings' felt, for scripts/skin.py: works out their skin ahead of time and takes pictures. Drawn by
// the game's own files, so what's seen here is what the game will draw.
import * as pc from 'playcanvas';
import { feltYarn, STUDIO as LIT } from '../../../game/src/render/felt-yarn.js';
import { feltSkin, measureSkin, pack, TONE } from '../../../game/src/render/felt-skin.js';
import { feltStudio } from '../../../game/src/render/felt.js';
import { prepareFelt, feltPose } from '../../../game/src/core/felt.js';
import { FAMILIES } from '../../../game/src/core/creatures.js';
import { actor } from '../../../game/src/render/acting.js';
import { pose } from '../../../game/src/core/acting.js';

const canvas = document.getElementById('c'), FOV = 26, near = f => new URL(f, location.href).href, who = await (await fetch('person.json')).json(), tone = who.tone || TONE;
const app = new pc.Application(canvas, { graphicsDeviceOptions: { antialias: true, alpha: false, preserveDrawingBuffer: true } }); app.setCanvasFillMode(pc.FILLMODE_FILL_WINDOW); app.setCanvasResolution(pc.RESOLUTION_AUTO);
const camera = new pc.Entity('camera'); camera.addComponent('camera', { clearColor: new pc.Color().fromString(LIT.background), fov: FOV, nearClip: 0.1, farClip: 40, toneMapping: pc.TONEMAP_ACES, gammaCorrection: pc.GAMMA_SRGB }); app.root.addChild(camera);
const fy = feltYarn(pc), lamp = (n, rig, more) => app.root.addChild(fy.lamp(n, rig, more));
lamp('key', LIT.key, { castShadows: true, shadowType: pc.SHADOW_VSM_16F, vsmBlurSize: 25, vsmBlurMode: pc.BLUR_GAUSSIAN, vsmBias: 0.02, shadowResolution: 1024, shadowDistance: 14, numCascades: 1, shadowBias: 0.2, normalOffsetBias: 0.05, shadowIntensity: 0.32 }); lamp('fill', LIT.fill); app.root.addChild(fy.studioBackLight()); app.scene.ambientLight = new pc.Color(...LIT.sky);
fy.draco({ js: near('draco_decoder_gltf.js'), wasm: near('draco_decoder_gltf.wasm') }); app.start(); app.autoRender = false;
const load = (f, type) => new Promise((ok, no) => app.assets.loadFromUrlAndFilename(near(f), f.split('?')[0], type, (e, a) => (e ? no(e) : ok(a.resource)))), grain = await load('felt-grain.webp', 'texture'); grain.addressU = grain.addressV = pc.ADDRESS_REPEAT; grain.anisotropy = 8;
async function stand(q) { const res = await load('person.glb?' + q, 'container'), e = fy.stand(res, { grain, looks: who.looks }).entity; app.root.addChild(e); e.addComponent('anim', { activate: true, speed: 0 }); const idle = res.animations.find(a => a.resource.name === 'Idle'); if (idle) e.anim.assignAnimation('Idle', idle.resource, undefined, 1, true); const acts = actor(e, pc); acts?.wear?.(''); return { e, acts }; }

const now = await stand('now'), skinned = measureSkin(now.e, tone, who); window.BAKED = pack(skinned);
const skin = feltSkin(app, now.e, { tone, camera, baked: window.BAKED }), was = await stand('was');
const prep = prepareFelt(new Uint8Array(await (await fetch('axolotl.glb')).arrayBuffer()), FAMILIES.axolotl, null, 'hatchling'), studio = feltStudio(app, camera, FOV); studio.stage(true, 'day'); const axo = studio.build({ felt: prep.felt, scale: prep.scale, floor: prep.floor });

const Q = new pc.Quat(), once = n => new Promise(r => app.once(n, r));
window.PERSON = { has: ['Eye.L', 'Eye.R', 'Smile'].filter(n => now.e.findByName(n)), async shot({ shown = 'now', yaw = 0, pitch = 2, zoom = 1, y, x = 0, face = '', blink = 0 } = {}) {
  now.e.enabled = shown === 'now'; was.e.enabled = shown === 'was'; axo.show(shown === 'axolotl'); const d = shown === 'was' ? was : now, tall = 2.35 / zoom, dist = tall / 2 / Math.tan(FOV * Math.PI / 360), a = yaw * Math.PI / 180, p = pitch * Math.PI / 180, h = y ?? 1.03;
  for (let i = 0; i < 2; i++) {
    const drawn = once('frameend'); app.once('update', () => {   // inside the frame itself: a promise would pose them after they're drawn
      for (const [n, s] of [['UpperArm.L', -1], ['UpperArm.R', 1]]) { const b = d.e.findByName(n); if (b) b.setLocalRotation(Q.setFromAxisAngle(pc.Vec3.BACK, s * (who.armsIn || 0)).mul(b.getLocalRotation())); }
      d.acts?.move(pose(face ? { face } : undefined, { lively: false }), 0.016, blink, true);
      if (shown === 'axolotl') { const u = feltPose(prep.bones, { t: 0, moving: false, asleep: false, eyes: 1, ears: [0, 0], delight: 0, wiggle: 0, reduced: true, tail: prep.tail }); axo.set([0, 0.82, 0.1], [0, 0, 0, 1], [1.25, 1.25, 1.25]); axo.pose(u.turns, [prep.bones.chest, u.chest], u); }
      camera.setPosition(x + Math.sin(a) * Math.cos(p) * dist, h + Math.sin(p) * dist, Math.cos(a) * Math.cos(p) * dist); camera.lookAt(x, h, 0); skin.step(); });
    app.renderNextFrame = true; await drawn;
  }
  return canvas.toDataURL('image/png');
} };
