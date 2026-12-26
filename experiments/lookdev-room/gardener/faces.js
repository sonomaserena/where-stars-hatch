// The Gardener's faces, from CH-17's expressions sheet, as plain numbers. The names are the sheet's own.
// laugh: closed and smiling. rest: closed and resting. down/side: where they look (side is their left, minus is their right).
// up, drop, worry, flat: brows, and a trailing L or R moves only that one. rose: a warmer blush. pitch, yaw, roll: the head, in degrees
export const FACES = {
  'Quiet Neutral': {},
  'Pleased to See You': { laugh: 1, up: .35, wide: .55, rose: .3, roll: -4 },
  'That Shouldn’t Work': { worry: .95, drop: .15, side: .9, frown: 1, yaw: 9, roll: -5, pitch: 2 },
  'I Rather Like It': { upL: .55, worry: .25, side: .75, smirk: 1, yaw: 7, roll: 4 },
  'A Little Embarrassed': { worry: .85, down: .8, side: .55, small: .8, rose: 1, pitch: 9, yaw: 10, roll: -8 },
  'A Good Colour': { up: .25, down: .85, side: .7, grin: .42, rose: .25, pitch: 9, yaw: 9, roll: -7 },
  'Come and Look': { up: .85, wide: 1, glance: .3, rose: .3, pitch: -2, roll: 4 },
};
export const SMALL = {
  Doubt: { worry: 1, side: .6, frown: 1, yaw: 5, roll: -4 },
  Reconsidering: { upL: .6, worry: .3, side: -.6, down: .35, open: .8, roll: 3 },
  Delight: { laugh: 1, up: .7, grin: 1, rose: .45, roll: -3 },
  Welcome: { laugh: 1, up: .3, wide: .7, rose: .3, roll: 3 },
  Embarrassment: { worry: .6, mend: 1, small: .7, rose: 1, pitch: 12, yaw: 7, roll: -6 },
};
// The clips already move the whole body, so a pose only says which face the sheet draws with it.
export const POSES = {
  Standing: { clip: 'Idle' }, 'Arms Open': { clip: 'Open' }, Walking: { clip: 'Walk' },
  'Kneeling': { clip: 'Kneel', face: { down: 1, small: .3 } }, 'Considering a Pair': { clip: 'Consider', face: { down: .8, small: .4 } },
  'A Better Angle': { clip: 'Angle', face: { side: .5, down: .4, up: .2 } }, 'Fixing a Cuff': { clip: 'Cuff', face: { mend: .9, small: .5 } }, 'A Quiet Rest': { clip: 'Rest', face: { rest: 1, small: .6 } },
};
const MORPHS = /^(Eye|Glint|Lid|Brow|Brow thread)\.([LR])$/, MIX = ['laugh', 'rest', 'mend', 'down', 'side', 'glance', 'upL', 'upR', 'dropL', 'dropR', 'worryL', 'worryR', 'flatL', 'flatR', 'wide', 'small', 'frown', 'smirk', 'grin', 'open', 'rose', 'pitch', 'yaw', 'roll'];
export function weights(face = {}) { const w = Object.fromEntries(MIX.map(k => [k, face[k] || 0])); for (const k of ['up', 'drop', 'worry', 'flat']) if (face[k]) for (const s of 'LR') w[k + s] ||= face[k]; return w; }
export function sewnFace(entity, { Quat }) {
  const parts = {}, q = new Quat(), head = entity.findByName('Head'); let now = weights();
  for (const r of entity.findComponents('render')) for (const mi of r.meshInstances) if (mi.morphInstance) (parts[r.entity.name] ??= { e: r.entity, m: [] }).m.push([mi.morphInstance, new Set(mi.morphInstance.morph.targets.map(t => t.name))]);
  for (const n of ['Smile', 'Mouth', 'Eye.L', 'Eye.R', 'Brow.L', 'Brow.R']) if (!parts[n]) throw Error('The face is missing ' + n);
  const set = (n, w) => { for (const [m, has] of parts[n].m) for (const k in w) if (has.has(k)) m.setWeight(k, w[k]); };
  return { get now() { return now; }, move(face, dt, wink = 0, snap = false) {
    const want = weights(face); for (const k of MIX) now[k] = snap ? want[k] : now[k] + (want[k] - now[k]) * (1 - Math.exp(-dt * 9));
    const shut = wink * (1 - now.laugh) * (1 - now.rest), left = (1 - shut) * (1 - now.rest), eyes = { laugh: now.laugh, rest: now.rest, blink: shut, mend: now.mend * left * (1 - now.laugh), side: now.side * left * (1 - now.laugh), up: (now.glance - now.down) * left * (1 - now.laugh) };
    for (const n in parts) { const m = n.match(MORPHS); if (!m) continue; if (m[1].startsWith('Brow')) set(n, { up: now['up' + m[2]], down: now['drop' + m[2]], worry: now['worry' + m[2]], flat: now['flat' + m[2]] }); else set(n, eyes); if (m[1] === 'Lid') parts[n].e.enabled = now.mend > .05 && shut < .6 && now.laugh < .5; }
    const speaks = now.grin > .08 || now.open > .15; parts.Mouth.e.enabled = speaks; parts.Smile.e.enabled = !speaks; set('Mouth', { grin: now.grin, open: now.open }); set('Smile', { wide: now.wide, small: now.small, frown: now.frown, smirk: now.smirk });
    head.setLocalRotation(q.setFromEulerAngles(now.pitch, now.yaw, now.roll).mul2(head.getLocalRotation(), q));
  } };
}
