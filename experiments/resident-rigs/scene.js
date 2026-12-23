// A finished person in their felt skin, playing their own movements, with what they hold and sit on. Pictures only: scene.py drives it.
// Everything that draws them is the game's own code. The bench is a stand-in for the game's.
import * as pc from 'playcanvas';
import { feltYarn, STUDIO as LIT } from '../../game/src/render/felt-yarn.js';
import { feltSkin, measureSkin, pack } from '../../game/src/render/felt-skin.js';
import { actor } from '../../game/src/render/acting.js';
import { pose } from '../../game/src/core/acting.js';

const canvas = document.getElementById('c'), FOV = 26, near = f => new URL(f, location.href).href, who = await (await fetch('person.json')).json();
const app = new pc.Application(canvas, { graphicsDeviceOptions: { antialias: true, alpha: false, preserveDrawingBuffer: true } }); app.setCanvasFillMode(pc.FILLMODE_FILL_WINDOW); app.setCanvasResolution(pc.RESOLUTION_AUTO);
const camera = new pc.Entity('camera'); camera.addComponent('camera', { clearColor: new pc.Color().fromString(LIT.background), fov: FOV, nearClip: 0.1, farClip: 40, toneMapping: pc.TONEMAP_ACES, gammaCorrection: pc.GAMMA_SRGB }); app.root.addChild(camera);
const fy = feltYarn(pc), lamp = (n, rig, more) => app.root.addChild(fy.lamp(n, rig, more));
lamp('key', LIT.key, { castShadows: true, shadowType: pc.SHADOW_VSM_16F, vsmBlurSize: 25, vsmBlurMode: pc.BLUR_GAUSSIAN, vsmBias: 0.02, shadowResolution: 2048, shadowDistance: 14, numCascades: 1, shadowBias: 0.2, normalOffsetBias: 0.05, shadowIntensity: 0.32 }); lamp('fill', LIT.fill); app.root.addChild(fy.studioBackLight()); app.scene.ambientLight = new pc.Color(...LIT.sky);
fy.draco({ js: near('draco_decoder_gltf.js'), wasm: near('draco_decoder_gltf.wasm') }); app.start(); app.autoRender = false;
const load = (f, type) => new Promise((ok, no) => app.assets.loadFromUrlAndFilename(near(f), f, type, (e, a) => (e ? no(e) : ok(a.resource)))), grain = await load('felt-grain.webp', 'texture'); grain.addressU = grain.addressV = pc.ADDRESS_REPEAT; grain.anisotropy = 8;
const paint = (rgb, gloss = .2) => { const m = new pc.StandardMaterial(); m.diffuse = new pc.Color(...rgb.map(x => x / 255)); m.gloss = gloss; m.useMetalness = true; m.metalness = 0; m.update(); return m; };

const res = await load('person.glb', 'container'), her = fy.stand(res, { grain, looks: who.looks }).entity; app.root.addChild(her); her.addComponent('anim', { activate: true, speed: 0 }); const clips = {};
for (const a of res.animations) { clips[a.resource.name] = a.resource.duration; her.anim.assignAnimation(a.resource.name, a.resource, undefined, 1, true); }
const acts = actor(her, pc); acts?.wear?.(''); her.anim.baseLayer.play('Idle'); app.render();
const skin = feltSkin(app, her, { tone: who.tone, camera, baked: pack(measureSkin(her, who.tone, who)) });

const rod = (await load('rod.glb', 'container')).instantiateRenderEntity({ castShadows: true }), part = n => rod.name === n ? rod : rod.findByName(n), WOOD = paint([146, 104, 62]), dye = (n, m) => { for (const r of part(n).findComponents('render')) for (const mi of r.meshInstances) mi.material = m; };
dye('Rod', WOOD); dye('Line', paint([226, 214, 190])); dye('Cork', paint([186, 122, 70], .1)); app.root.addChild(rod);
const bench = new pc.Entity('bench'), slab = (x, y, z, w, h, d, tilt = 0) => { const e = new pc.Entity(); e.addComponent('render', { type: 'box', material: WOOD, castShadows: true }); e.setLocalPosition(x, y, z); e.setLocalScale(w, h, d); e.setLocalEulerAngles(0, 0, tilt); bench.addChild(e); };
slab(0, .28, -.22, 1.9, .06, .42); for (const s of [-1, 1]) for (const z of [-.36, -.08]) slab(s * .78, .125, z, .09, .27, .09, s * 5); app.root.addChild(bench);
const floor = new pc.Entity(); floor.addComponent('render', { type: 'plane', material: paint([255, 252, 244], .05), castShadows: false }); floor.setLocalScale(30, 1, 30); app.root.addChild(floor);

const Q = new pc.Quat(), V = pc.Vec3, once = n => new Promise(r => app.once(n, r));
function hold(up, grip) {                                    // the rod lies along the grip bone, and its line hangs straight down from the tip
  const b = her.findByName('Grip.R'), along = b.getRotation().transformVector(new V(...up)).normalize(), turn = new pc.Quat().setFromDirections(V.UP, along), tip = new V(0, 1.84, 0);
  rod.setRotation(turn); rod.setPosition(b.getPosition().clone().sub(along.clone().mulScalar(grip)));
  const undo = turn.clone().invert(), drop = tip.clone().sub(undo.transformVector(tip)); for (const n of ['Line', 'Cork']) { part(n).setLocalRotation(undo); part(n).setLocalPosition(drop); }
}
window.SCENE = { clips, async shot({ clip = 'Idle', t = 0, yaw = 0, pitch = 4, tall = 2.6, y = 1, x = 0, face = '', blink = 0, rod: has = false, bench: sits = false, benchX = 0 } = {}) {
  const dist = tall / 2 / Math.tan(FOV * Math.PI / 360), a = yaw * Math.PI / 180, p = pitch * Math.PI / 180; rod.enabled = has; bench.enabled = sits; bench.setLocalPosition(benchX, 0, 0); her.anim.baseLayer.play(clip);
  for (let i = 0; i < 3; i++) {
    const drawn = once('frameend'); app.once('update', () => {
      her.anim.baseLayer.activeStateCurrentTime = t; her.anim.update?.(0);
      if (who.armsIn && ['Idle', 'Walk'].includes(clip)) for (const [n, s] of [['UpperArm.L', -1], ['UpperArm.R', 1]]) { const b = her.findByName(n); b.setLocalRotation(Q.setFromAxisAngle(V.BACK, s * who.armsIn).mul(b.getLocalRotation())); }
      acts?.move(pose(face ? { face } : undefined, { lively: false }), 0.016, blink, true); if (has) hold(who.up, who.grip);
      camera.setPosition(x + Math.sin(a) * Math.cos(p) * dist, y + Math.sin(p) * dist, Math.cos(a) * Math.cos(p) * dist); camera.lookAt(x, y, 0); skin.step(); });
    app.renderNextFrame = true; await drawn;
  }
  return canvas.toDataURL('image/png');
} };
