// Draws one of the game's little ones with the game's own renderer, for look.py. No engine code of its own.
import { createRenderer } from '../../../game/src/render/playcanvas.js';
import { FAMILIES, BUDLINGS, prepareCreature, creaturePose } from '../../../game/src/core/creatures.js';
import { budMesh, budRest } from '../../../game/src/core/props.js';
import { quatMul } from '../../../game/src/core/math.js';
import { skyAt } from '../../../game/src/core/sky.js';

let R = null, now = null;
const bytesOf = b64 => Uint8Array.from(atob(b64), c => c.charCodeAt(0));
window.specOf = (family, stage) => { const s = (stage === 'budling' ? BUDLINGS : FAMILIES)[family]; return { file: s.file, sha256: s.sha256 }; };
window.shot = async ({ b64, family, stage = 'hatchling', look = null, yaw = 0, pose: how = {}, hour = null, back = '#f5e7da', close = false, size = 640 }) => {
  R ||= createRenderer(document.getElementById('c'));
  now?.entity.destroy();
  const prep = prepareCreature(bytesOf(b64), family, look, stage), actor = now = await R.loadCreature(prep.glb, prep);
  const pins = prep.pins.filter(p => p.mesh).map(pin => { const node = R.node(pin.mesh, 'prop'); actor.attach(pin.bone, node, pin.p, pin.r); return { node, pin }; });
  if (stage === 'budling') prep.buds.forEach((b, i) => actor.attach(b.bone, R.node(budMesh(i ? '#a99bc9' : '#e8bd77', i ? -1 : 1), 'prop'), b.p, quatMul(b.r, budRest(i ? -1 : 1, 0))));
  R.stage.include(actor);
  if (hour == null) R.stage.show(true);   // Look Closer's light
  else { const k = skyAt(hour); R.stage.show(false); R.setLight({ dir: [0.45, -0.75, -0.5], focus: [0, 0, 0], color: k.sunColor, intensity: k.sunIntensity, ambient: k.ambientColor, ambientIntensity: k.ambientIntensity, glow: k.glow, lamps: [] }); }
  const S = stage === 'budling' ? 1.25 : 1, h = 0.29 * S, d = (close ? 0.88 : 1.12) * S, up = close ? 0.09 * S : 0;
  R.setCamera([0, h + up + d * 0.16, d], [0, h + up, 0], [0, 1, 0]);
  const p = creaturePose(prep.bones, { t: 0.4, eyes: 1, ears: [0, 0], tail: prep.tail, reduced: true, ...how });
  const place = () => { actor.set([0, 0, 0], [0, Math.sin(yaw / 2), 0, Math.cos(yaw / 2)], how.asleep ? [1.12, 0.8, 1.12] : [1, 1, 1]); actor.pose(p.turns, [prep.bones.chest, p.chest], p); };
  place(); place();
  for (const { node, pin } of pins) { if (/^eye/.test(pin.name)) node.local(pin.p, pin.r, [1, p.eyes, 1]); if (pin.name === 'mouth') node.local(pin.p, pin.r, [p.mouthWidth, 1, 1]); }
  const paint = (g, n) => { g.fillStyle = back; g.fillRect(0, 0, n, n); };
  R.snapshot(64, paint); await new Promise(r => setTimeout(r, 60)); place();
  const img = R.snapshot(size, paint); for (const { node } of pins) node.show(false); return img;
};
window.READY = 1;
