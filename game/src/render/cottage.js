import { boundsFor, clipRanges } from './ranges.js';
// Stands the player's cottage in the garden (ARC-001, D-134): the house Serena approved in the look-dev room, from the packed files and drawn by the
// same code (look/cottageHouse.js). Where it stands and how the ground meets it is core/cottageLot.js. This decides how much of it to draw: a
// lighter weight from across the garden, nothing over the horizon, and the rooms only once somebody's inside.
import { cottageHouse, COTTAGE_CLOTHS } from '../look/cottageHouse.js';
import { cottagePack } from '../look/cottagePack.js';
import { COTTAGE, COTTAGE_FRAME, RADIUS, BULBS, upright } from '../core/world.js';
import { TEA } from '../core/rooms.js';
import { INDOORS, halos } from '../look/storybookRig.js';
import { PLAN, FLOOR } from '../core/cottageLot.js';
import { v, basisQuat } from '../core/math.js';
import { place } from '../core/mesh.js';

export { COTTAGE_CLOTHS };
const TOP = PLAN.high + FLOOR + 1.4;      // with its smoke
// how much of the world, in metres from top to bottom, the picture takes in at the house: past each number the next lighter weight will do.
// Bigger than the Nest's, because the house is
const FAR = [6.5, 14, 30], weightAt = (metres, fov, was) => { const seen = 2 * metres * Math.tan(fov * Math.PI / 360), i = FAR.findIndex((f, i) => seen < f * (was > i ? 0.95 : 1.05)); return i < 0 ? FAR.length : i; };

// the small warm lights with a halo (storybookRig.js), in the house's metres: the porch lantern and the two front windows, the fairy lights along the
// eave, and indoors the fire, the lamp and the moons over the beds. Restrained: a miniature bulb in a dim room, never neon
const AMBER = [1, 0.60, 0.24], on = (deg, y, r) => [Math.sin(deg * Math.PI / 180) * r, y, Math.cos(deg * Math.PI / 180) * r];
const WARM = {
  out: [{ at: PLAN.spec.lantern, size: 0.62, color: AMBER, strength: 0.42 }, { at: on(31, 1.46, 3.95), size: 1.25, color: AMBER, strength: 0.20 }, { at: on(-37.5, 1.42, 3.95), size: 1.0, color: AMBER, strength: 0.20 },
    ...BULBS.map(p => ({ at: [p[0], p[1] - FLOOR, p[2]], size: 0.17, color: [1, 0.70, 0.34], strength: 0.42 }))],
  in: [{ at: [0, 0.52, -2.55], size: 0.85, color: [1, 0.46, 0.14], strength: 0.38 }, { at: PLAN.spec.glows.lamp, size: 0.62, color: AMBER, strength: 0.34 }],
};

export function cottageStudio(app, camera, pc, cloth, { layer, shade, room, air }) {
  const F = COTTAGE_FRAME, q = basisQuat(F.u, F.f), plot = new pc.Entity('the cottage’s plot'), middle = v.add(F.o, v.mul(F.u, 2.6)), breath = () => new Promise(resolve => requestAnimationFrame(() => setTimeout(resolve, 0))); plot.setPosition(...F.o); plot.setRotation(new pc.Quat(...q)); app.root.addChild(plot);
  let inner = null, outer = null, house = null, pack = null, season = 'summer', key = '', level = 0, showing = true, furnishing = null, made = false, worn = 'null';
  const WIDE = 6.5, CLOSE = 4.3, HANGS = [[-0.2, 2.0, 1.2], [-0.1, 1.0, -0.8]];      // how far the hearth's glow reaches and where it comes from: the whole house by day, and in the evening only the rug and the chairs, so the corners and the loft go blue
  let hung = 0; const hang = (G, e) => { if (e === hung) return; hung = e; G.hearth.light.range = WIDE + (CLOSE - WIDE) * e; G.hearth.setLocalPosition(...HANGS[0].map((x, i) => x + (HANGS[1][i] - x) * e)); };
  const GLOW = new pc.Color(1, 0.76, 0.56);      // the hearth's bounce, off cream felt: warm, but the walls stay cream
  const sited = o => ({ ...o, at: place(F, o.at[0], FLOOR + o.at[1], o.at[2]) });
  // the Starpost is past the level ground, so it stands up from the planet more than from the house
  const stand = () => {
    const [x, , z] = PLAN.post, p = COTTAGE.at(x, z), up = upright(p), local = d => [v.dot(d, F.r), v.dot(d, F.u), v.dot(d, F.f)], a = PLAN.spec.mail.turn * Math.PI / 180, face = v.add(v.mul(F.r, Math.sin(a)), v.mul(F.f, Math.cos(a)));
    const f = v.norm(v.sub(face, v.mul(up, v.dot(face, up)))), y = COTTAGE.local(p)[2]; return { at: [x, y - PLAN.up, z], turn: basisQuat(local(up), local(f)) };
  };
  async function container(bytes) { const url = URL.createObjectURL(new Blob([bytes], { type: 'model/gltf-binary' })), asset = new pc.Asset('starpost', 'container', { url, filename: 'starpost.glb' }); app.assets.add(asset); await new Promise((ok, no) => { asset.ready(ok); asset.on('error', no); app.assets.load(asset); }); URL.revokeObjectURL(url); return asset.resource; }
  // steam off the kettle's spout and the nearest cup, in the same soft puffs as the chimney's smoke. Made the first time there's tea, and not drawn at any other time
  const STEAM = [[TEA.spout, 0.19, 0.50], [[TEA.cup[0], TEA.cup[1] + 0.02, TEA.cup[2]], 0.16, 0.44]], EACH = 6; let steam = null, warm = [0, 0];
  function steep(tea, dt, quiet) {
    if (!tea && !steam?.enabled) return; if (tea && !steam) { steam = new pc.Entity('steam'); const m = house.parts.breath.clone(); m.emissive = new pc.Color(1, 0.97, 0.93); m.update(); for (let i = 0; i < STEAM.length * EACH; i++) { const e = new pc.Entity('steam puff'); e.addComponent('render', { type: 'plane', material: m, castShadows: false, receiveShadows: false, layers: [room.id] }); steam.addChild(e); } steam.t = 0; plot.addChild(steam); }
    steam.enabled = !!tea; if (!tea) { warm = [0, 0]; return; } const want = tea.step === 'walk' ? [0, 0] : [1, tea.poured]; warm = warm.map((x, i) => quiet ? want[i] : x + Math.max(-dt * 2, Math.min(dt * 2, want[i] - x))); if (!quiet) steam.t = (steam.t + dt / 2.6) % 1;
    const q = camera.getRotation(); steam.children.forEach((e, n) => { const k = Math.floor(n / EACH), [at, wide, high] = STEAM[k], t = (steam.t + (n % EACH) / EACH + 0.1) % 1, size = wide * (0.6 + 1.2 * t); e.enabled = warm[k] > 0.01; if (!e.enabled) return; e.setLocalPosition(at[0] + 0.035 * t * Math.sin(5 * t + 2 * k), FLOOR + at[1] + high * t, at[2]); e.setLocalScale(size, size, size); e.setRotation(q); e.rotateLocal(90, 0, 0); e.render.meshInstances[0].setParameter('material_opacity', 3.4 * warm[k] * Math.min(1, t * 6) * (1 - t)); });
  }
  return {
    /** files: [cottage.bin, the season's own bin, the Starpost's glb and its picture]. Built with a breath between the pieces, so a phone isn't held up mid-walk */
    async open([bytes, leaves, glb, jpg], when, emblem = null) {
      season = when; pack = cottagePack(bytes); pack.emblem = emblem; worn = JSON.stringify(emblem); pack.season(season, leaves); await breath();
      const [file, img] = await Promise.all([container(glb), createImageBitmap(new Blob([jpg], { type: 'image/jpeg' }))]), map = new pc.Texture(app.graphicsDevice, { width: img.width, height: img.height, format: pc.PIXELFORMAT_SRGBA8, mipmaps: true, anisotropy: 4 }); map.setSource(img);
      const from = file.instantiateRenderEntity(), pieces = {}, at = {}; for (const r of from.findComponents('render')) { pieces[r.entity.name] = r.meshInstances[0].mesh; const p = r.entity.getLocalPosition(); at[r.entity.name] = [p.x, p.y, p.z]; }
      house = cottageHouse({ pc, app, clip: (mi, d) => clipRanges(mi, camera, boundsFor(d.positions, d.indices)), make: cloth.flat(), shapes: pack, sculpt: { pieces, at, picture: map, from, file }, parent: plot, shade, layers: [layer.id, room.id], air, tint: [1, 0.93, 0.93], post: stand() });
      house.root.enabled = false; for (const _ of house.build()) await breath(); house.show({ season }); house.root.enabled = true; made = true; outer = halos(pc, app, WARM.out.map(sited), [air.id]);
    },
    /** Whose stars are on the door, if that's changed since it was built */
    emblem(e) { const next = JSON.stringify(e); if (!made || next === worn) return; worn = next; pack.emblem = e; house.redye('doorBrass'); },
    /** Everything the rooms need that the garden doesn't, made ahead of anybody going in (D-135). draw(look, set): draws them out of sight. quiet(): waits for a good moment, and says false if there won't be one */
    async rehearse(draw, quiet) {
      const at = (x, y, z) => place(F, x, FLOOR + y, z), wide = { pos: at(0, 3.4, 9.6), target: at(0, 1.6, 0), up: F.u }, set = on => { house.show(on ? { state: 'twilight', season, opened: true } : { state: key.split(',')[0] || 'day', season }); house.fade(on ? 1 : null); if (on) house.tuck(1); else { house.tuck(0); key = ''; } inner.set(on ? 0.5 : 0); plot.enabled = on || showing; };
      for (let i = 0; i < 3; i++) { if (!await quiet()) return false; draw(wide, set); await new Promise(r => setTimeout(r, 400)); } return true;
    },
    /** The rooms, once. They're only drawn while somebody's inside, or a little of them past the open door */
    furnish: bytes => furnishing ||= (async () => { pack.inside(bytes); await breath(); for (const _ of house.indoors()) await breath(); inner = halos(pc, app, WARM.in.map(sited), [room.id]); })(), get furnished() { return !!house?.furnished; },
    /** within: shut up, with the camera inside, for getting dressed. hour: one of the plan's states. stage: null outdoors, or { roof: how much of it is there, 0 to 1 }. washroom, cupboard, mailbox, ajar: what's open */
    step(dt, { hour = 'day', bare = false, waiting = false, mailbox = false, washroom = false, cupboard = false, ajar = false, stage = null, within = false, glow = 0, quiet = false, bed = 0, breath = 0, tea = null }) {
      if (!made) return;
      const c = camera.getPosition(), eye = [c.x, c.y, c.z], cam = camera.camera, fov = cam.horizontalFov ? 360 / Math.PI * Math.atan(Math.tan(cam.fov * Math.PI / 360) / cam.aspectRatio) : cam.fov, high = v.len(eye);
      const sight = Math.acos(Math.min(1, RADIUS / Math.max(RADIUS, high))) + Math.acos(RADIUS / (RADIUS + TOP)) + 5 / RADIUS, seen = !!stage || within || Math.acos(Math.min(1, v.dot(v.norm(eye), COTTAGE.n))) < sight; if (seen !== showing) { showing = seen; plot.enabled = seen; } if (!seen) return;
      const roofless = !!stage && stage.roof <= 0.01, want = [hour, bare, waiting, mailbox, washroom, cupboard, ajar, !!stage, roofless, within].join(); if (want !== key) { key = want; house.show({ state: hour, season, opened: !!stage, bare, waiting, mailbox, washroom, cupboard, ajar, roofless, within }); }
      house.fade(stage ? stage.roof : null); const next = Math.min(stage || within ? 1 : 3, weightAt(v.len(v.sub(eye, middle)), fov, level)); house.tuck(stage ? bed : 0, breath); if (next !== level) { level = next; house.weight(level); }
      if ((stage || within) && house.furnished) { const G = house.parts, e = hour === 'twilight' ? 1 : 0, [day, dusk] = INDOORS.hearth; G.hearth.light.intensity = day + (dusk - day) * e; G.hearth.light.color = GLOW; hang(G, e); G.fire.light.intensity = 1.5 + 0.5 * e; G.upstairs.light.intensity = 0.9 - 0.55 * e; G.fire.light.range = 3.2 + 1.3 * e; }      // the fire does more of the work once you're in
      else if (hung) hang(house.parts, 0);
      outer?.set(stage || within ? 0 : glow); inner?.set(stage || within ? 0.55 + 0.45 * glow : 0); house.step(dt, camera, false, quiet); steep(stage && house.furnished ? tea : null, dt, quiet);
    },
    /** the lamps the little one's coat catches indoors */
    lamps: [[0, 1.0, -2.2], PLAN.spec.glows.lamp].map(([x, y, z]) => place(F, x, FLOOR + y, z)),
    /** how far the front door has swung, 0 to 1, and whose stars are on it */
    get swing() { return made ? house.parts.hinge.getLocalEulerAngles().y / PLAN.spec.joints.swing : 0; }, get stars() { return JSON.parse(worn); },
    get ready() { return made && house.ready; }, get level() { return level; }, get triangles() { return made && showing ? house.tris : 0; }, get house() { return house; },
  };
}
