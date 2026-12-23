// Moves the pieces act.py adds to a resident (asset-foundry/felt-yarn-character): brows, lids, mouth, a finger, a turned cuff,
// and glasses that slide. What to do comes from core/acting.js. Their cloth and its numbers stay in felt-yarn.js.
const LIDS = /^(Eye|Glint|Lashes|Lid)\.([LR])$/, BROW = /^Brow(?: thread)?\.([LR])$/, HANDS = { point: 4, finger: 5, curl: 11, fix: 2.2, knob: 1.6, cuff: 2.2, lens: 2.5 };

export function actor(entity, { Quat }) {
  const parts = {}; for (const r of entity.findComponents('render')) (parts[r.entity.name] ??= { e: r.entity, morphs: [] }).morphs.push(...r.meshInstances.filter(mi => mi.morphInstance).map(mi => ({ m: mi.morphInstance, has: new Set(mi.morphInstance.morph.targets.map(t => t.name)) })));
  if (!parts.Smile || !parts.Mouth) return null;   // a resident without the pieces keeps the face they have
  const set = (name, w) => { for (const { m, has } of parts[name].morphs) for (const k in w) if (has.has(k)) m.setWeight(k, w[k]); };
  const show = (name, on) => { const e = parts[name]?.e; if (e && e.enabled !== on) e.enabled = on; };
  const lids = Object.keys(parts).filter(n => LIDS.test(n)), brows = Object.keys(parts).filter(n => BROW.test(n)), finger = ['Finger', 'Finger wool', 'Curled fingers'], cuff = ['Turned cuff', 'Cuff wool', 'Mend'];
  const head = entity.findByName('Head'), glasses = entity.findByName('Glasses'), rest = glasses?.getLocalPosition().clone(), q = new Quat(), now = {};
  for (const n of [...finger, ...cuff, 'Mouth', 'Lid.L', 'Lid.R']) show(n, false);
  return {
    now,
    // to: from pose(). shut: how far through a blink. snap: go straight there
    move(to, dt, shut = 0, snap = false) {
      for (const k of new Set([...Object.keys(now), ...Object.keys(to)])) {
        const a = now[k] ?? (k === 'curl' ? 3 : 0), b = to[k] ?? 0;
        now[k] = snap ? b : HANDS[k] ? a + Math.max(-HANDS[k] * dt, Math.min(HANDS[k] * dt, b - a)) : a + (b - a) * (1 - Math.exp(-dt * (k === 'open' ? 22 : 9)));
        if (Math.abs(now[k] - b) < 0.002) now[k] = b;
      }
      const w = k => now[k] || 0, left = 1 - shut;   // a blink closes whatever shape the eyes are in
      const eyes = { blink: shut, half: w('half') * left, mend: w('mend') * left, laugh: w('laugh') * left, side: w('side') * left, up: w('up') * left };
      for (const n of lids) set(n, eyes);
      const lidded = w('half') + w('mend') > 0.04 && shut < 0.6; show('Lid.L', lidded); show('Lid.R', lidded);
      for (const n of brows) { const s = n.at(-1); set(n, { up: w('browUp' + s), down: w('browDown' + s), worry: w('browWorry' + s), flat: w('browFlat' + s) }); }
      const open = Math.min(1, w('open')), speaks = open > 0.12, level = Math.max(w('level'), Math.min(1, open * 6)); show('Mouth', speaks); show('Smile', !speaks);
      if (speaks) set('Mouth', { open, ah: w('ah') }); else set('Smile', { level, wide: w('wide') * (1 - level), small: w('small') * (1 - level) });
      const f = w('finger'); for (const n of finger) { show(n, f > 0.01); if (f > 0.01) { const k = 0.72 + 0.28 * f; parts[n].e.setLocalScale(k, k, k); const c = w('curl'); set(n, { curl1: Math.max(0, 1 - Math.abs(c - 1)), curl2: Math.max(0, 1 - Math.abs(c - 2)), curl3: Math.max(0, c - 2) }); } }
      const c = w('cuff'); for (const n of cuff) { show(n, c > 0.02); if (c > 0.02) parts[n].e.setLocalScale(0.5 + 0.5 * c, 0.75 + 0.25 * c, 0.5 + 0.5 * c); }
      if (w('pitch') || w('yaw') || w('roll')) head.setLocalRotation(q.setFromEulerAngles(w('pitch'), w('yaw'), w('roll')).mul2(head.getLocalRotation(), q));
      if (glasses) glasses.setLocalPosition(rest.x, rest.y - 0.060 * w('lens'), rest.z + 0.026 * w('lens'));
    },
  };
}
