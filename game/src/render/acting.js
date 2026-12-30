// Moves the pieces act.py adds to a resident (asset-foundry/felt-yarn-character): brows, lids, mouth, a finger, a turned cuff,
// and glasses that slide. What to do comes from core/acting.js. Their cloth and its numbers stay in felt-yarn.js.
const LIDS = /^(Eye|Glint|Lashes|Lid)\.([LR])$/, BROW = /^Brow(?: thread)?\.([LR])$/, HANDS = { point: 4, finger: 5, curl: 11, fix: 2.2, knob: 1.6, cuff: 2.2, lens: 2.5 };

// rest (eyes shut, not smiling), frown, smirk and grin are the Gardener's own shapes. Nobody else's face has them, and nobody else's says them.
// Juniper's has smirk, frown, rest and grin too, an `oh`, and a tongue that shows in a wide grin
export function actor(entity, { Quat, Vec3 }) {
  const parts = {}; for (const r of entity.findComponents('render')) (parts[r.entity.name] ??= { e: r.entity, morphs: [] }).morphs.push(...r.meshInstances.filter(mi => mi.morphInstance).map(mi => ({ m: mi.morphInstance, has: new Set(mi.morphInstance.morph.targets.map(t => t.name)) })));
  if (!parts.Smile || !parts.Mouth) return null;   // a resident without the pieces keeps the face they have
  const set = (name, w) => { for (const { m, has } of parts[name].morphs) for (const k in w) if (has.has(k)) m.setWeight(k, w[k]); };
  const show = (name, on) => { const e = parts[name]?.e; if (e && e.enabled !== on) e.enabled = on; };
  const lids = Object.keys(parts).filter(n => LIDS.test(n)), brows = Object.keys(parts).filter(n => BROW.test(n)), has = n => parts[n], finger = ['Finger', 'Finger wool', 'Curled fingers'].filter(has), cuff = ['Turned cuff', 'Cuff wool', 'Mend'].filter(has);
  const head = entity.findByName('Head'), glasses = entity.findByName('Glasses'), rest = glasses?.getLocalPosition().clone(), q = new Quat(), now = {}, own = { flat: 1 };      // own: how much of a flat brow this one can take (player-face.js)
  const hats = Object.keys(parts).filter(n => /^(Hat|Hat wool|Pompom) \w+$/.test(n));
  for (const n of [...finger, ...cuff, ...hats, 'Mouth', 'Tongue', 'Lid.L', 'Lid.R']) show(n, false);
  // the mouth is drawn a touch nearer than it sits, so the tongue is cut from the same cloth or it's lost behind it
  if (parts.Tongue) for (const mi of parts.Tongue.e.render.meshInstances) mi.material = parts.Mouth.e.render.meshInstances[0].material;
  // the pompom leans back when she moves off and settles a moment after she stops: a soft spring at its stalk
  let pompom = null; const bob = { x: 0, z: 0, vx: 0, vz: 0, was: null, vel: null }, turned = new Quat();
  function wobble(dt) {
    const h = Math.max(dt, 1 / 240), p = head.getWorldTransform().transformPoint(new Vec3(0, 0.6, 0));
    const vel = bob.was ? p.clone().sub(bob.was).mulScalar(1 / h) : new Vec3(); bob.was = p;
    if (vel.length() > 6) { bob.vel = null; return; }   // she was put somewhere else, not walked there
    const push = bob.vel ? vel.clone().sub(bob.vel).mulScalar(1 / h) : new Vec3(); bob.vel = vel; if (push.length() > 12) push.normalize().mulScalar(12);
    for (const [k, v, axis, s] of [['x', 'vx', head.forward, 1], ['z', 'vz', head.right, 1]]) { bob[v] += (-150 * bob[k] - 9 * bob[v] + s * push.dot(axis) * 9) * Math.min(dt, 1 / 30); bob[k] = Math.max(-0.3, Math.min(0.3, bob[k] + bob[v] * Math.min(dt, 1 / 30))); }
    pompom.setLocalRotation(turned.setFromEulerAngles(bob.x * 57.3, 0, bob.z * 57.3));
  }
  return {
    now, brows: own,
    // which season's hat: the ones in the model are named for it. Bareheaded if there isn't one yet
    wear(season) { for (const n of hats) show(n, n.endsWith(' ' + season)); pompom = parts['Pompom ' + season]?.e || (parts['Hat ' + season] ? null : entity.findByName('Pompom ' + season)); return !!parts['Hat ' + season]; },
    // to: from pose(). shut: how far through a blink. snap: go straight there
    move(to, dt, shut = 0, snap = false) {
      if (pompom && !snap && dt > 0) wobble(dt);
      for (const k of new Set([...Object.keys(now), ...Object.keys(to)])) {
        const a = now[k] ?? (k === 'curl' ? 3 : 0), b = to[k] ?? 0;
        now[k] = snap ? b : HANDS[k] ? a + Math.max(-HANDS[k] * dt, Math.min(HANDS[k] * dt, b - a)) : a + (b - a) * (1 - Math.exp(-dt * (k === 'open' ? 22 : 9)));
        if (Math.abs(now[k] - b) < 0.002) now[k] = b;
      }
      const w = k => now[k] || 0, rests = w('rest'), left = (1 - shut) * (1 - rests);   // a blink closes whatever shape the eyes are in, and resting eyes are shut already
      const eyes = { blink: shut * (1 - rests), rest: rests, half: w('half') * left, mend: w('mend') * left, laugh: w('laugh') * left, side: w('side') * left, up: w('up') * left };
      for (const n of lids) set(n, eyes);
      const lidded = w('half') + w('mend') > 0.04 && shut < 0.6; show('Lid.L', lidded); show('Lid.R', lidded);
      for (const n of brows) { const s = n.at(-1); set(n, { up: w('browUp' + s), down: w('browDown' + s), worry: w('browWorry' + s), flat: w('browFlat' + s) * own.flat }); }
      const open = Math.min(1, w('open')), speaks = open > 0.12 || w('grin') > 0.08 || w('oh') > 0.15, level = Math.max(w('level'), Math.min(1, open * 6)); show('Mouth', speaks); show('Smile', !speaks);
      if (speaks) set('Mouth', { open, ah: w('ah'), grin: w('grin') * (1 - open), oh: w('oh') * (1 - open) }); else set('Smile', { level, wide: w('wide') * (1 - level), small: w('small') * (1 - level), frown: w('frown'), smirk: w('smirk') });
      if (parts.Tongue) { const g = w('grin') * (1 - open); show('Tongue', speaks && g > 0.3); set('Tongue', { grin: g }); }
      const f = w('finger'); for (const n of finger) { show(n, f > 0.01); if (f > 0.01) { const k = 0.72 + 0.28 * f; parts[n].e.setLocalScale(k, k, k); const c = w('curl'); set(n, { curl1: Math.max(0, 1 - Math.abs(c - 1)), curl2: Math.max(0, 1 - Math.abs(c - 2)), curl3: Math.max(0, c - 2) }); } }
      const c = w('cuff'); for (const n of cuff) { show(n, c > 0.02); if (c > 0.02) parts[n].e.setLocalScale(0.5 + 0.5 * c, 0.75 + 0.25 * c, 0.5 + 0.5 * c); }
      if (w('pitch') || w('yaw') || w('roll')) head.setLocalRotation(q.setFromEulerAngles(w('pitch'), w('yaw'), w('roll')).mul2(head.getLocalRotation(), q));
      if (glasses) glasses.setLocalPosition(rest.x, rest.y - 0.060 * w('lens'), rest.z + 0.026 * w('lens'));
    },
  };
}
