// Juniper's faces, from CH-20's expressions sheet, as plain numbers. The names are the sheet's own.
// laugh: closed and smiling. rest: closed and resting. mend: lids lowered. down/side: where they look (side is their left, minus is their right).
// up, drop, worry, flat: brows, and a trailing L or R moves only that one. oh: a small round mouth. rose: a warmer blush. pitch, yaw, roll: the head, in degrees
export const FACES = {
  'Orchard Neutral': {},
  'Whole-Hearted Hello': { up: .9, wide: .4, grin: .9, rose: .3, yaw: 5, roll: 4 },
  'Twenty-Four': { worry: .9, mend: .85, down: .5, frown: 1, pitch: 5, yaw: 4 },
  'Where Was I?': { up: .7, worry: .35, side: .7, glance: .25, oh: 1, yaw: 10, roll: 6 },
  'Was It Button?': { mend: .8, side: 1, upL: .35, dropR: .2, smirk: 1, yaw: 8, roll: 4 },
  'The Pencil!': { worry: 1, up: .5, glance: .2, small: .3, rose: .7, yaw: 5, roll: -3 },
  'You Remembered?': { worry: .65, up: .8, grin: .42, rose: .5, side: .3, yaw: 9, roll: 3 },
};
export const SMALL = {
  'A Small Smile': { small: .35, side: .3, up: .2, yaw: 4, roll: 3 },
  'Not Sure About That': { mend: .8, side: .9, upL: .8, dropR: .7, flatR: .5, frown: .9, yaw: 7 },
  'Quiet Delight': { laugh: 1, up: .45, small: .15, rose: .4, roll: 3 },
  'Counting, Silently': { rest: 1, up: .45, oh: .7, pitch: 5, yaw: 4 },
  'Still and Listening': { up: .3, wide: .1, side: .2, yaw: 5, roll: 2 },
};
// The clips already move the whole body, so a pose only says which face the sheet draws with it.
export const POSES = {
  'Open Front': { clip: 'Open' }, 'Easy Standing': { clip: 'Idle' }, 'Walking': { clip: 'Walk', face: { wide: .4, up: .2 } },
  'Whole-Arm Wave': { clip: 'Wave', face: { grin: .85, up: .8, rose: .3 } }, 'Interrupted Count': { clip: 'Count', prop: 'Basket', face: { oh: .85, worry: .5, up: .5, side: .5, glance: .3 } }, 'Pocket Check': { clip: 'Pockets', face: { down: 1, small: .1 } },
  'Reading the Branches': { clip: 'Branches', prop: 'Twig', face: { glance: 1, side: .7, up: .5, small: .2 } }, 'Rolling Apple': { clip: 'Apple', prop: 'Apple', face: { grin: .6, up: .8, worry: .3 } }, 'Finding the Pencil': { clip: 'Pencil', face: { worry: .9, up: .4, side: -.6, glance: .4, small: .3, rose: .6 } },
};
const MORPHS = /^(Eye|Glint|Lid|Brow|Brow thread)\.([LR])$/, MIX = ['laugh', 'rest', 'mend', 'down', 'side', 'glance', 'upL', 'upR', 'dropL', 'dropR', 'worryL', 'worryR', 'flatL', 'flatR', 'wide', 'small', 'frown', 'smirk', 'grin', 'open', 'oh', 'rose', 'pitch', 'yaw', 'roll'];
export function weights(face = {}) { const w = Object.fromEntries(MIX.map(k => [k, face[k] || 0])); for (const k of ['up', 'drop', 'worry', 'flat']) if (face[k]) for (const s of 'LR') w[k + s] ||= face[k]; return w; }
export function sewnFace(entity, { Quat }) {
  const parts = {}, q = new Quat(), head = entity.findByName('Head'); let now = weights();
  for (const r of entity.findComponents('render')) for (const mi of r.meshInstances) if (mi.morphInstance) (parts[r.entity.name] ??= { e: r.entity, m: [] }).m.push([mi.morphInstance, new Set(mi.morphInstance.morph.targets.map(t => t.name))]);
  for (const n of ['Smile', 'Mouth', 'Tongue', 'Eye.L', 'Eye.R', 'Brow.L', 'Brow.R']) if (!parts[n]) throw Error('The face is missing ' + n);
  const set = (n, w) => { for (const [m, has] of parts[n].m) for (const k in w) if (has.has(k)) m.setWeight(k, w[k]); };
  return { get now() { return now; }, move(face, dt, wink = 0, snap = false) {
    const want = weights(face); for (const k of MIX) now[k] = snap ? want[k] : now[k] + (want[k] - now[k]) * (1 - Math.exp(-dt * 9));
    const shut = wink * (1 - now.laugh) * (1 - now.rest), left = (1 - shut) * (1 - now.rest), eyes = { laugh: now.laugh, rest: now.rest, blink: shut, mend: now.mend * left * (1 - now.laugh), side: now.side * left * (1 - now.laugh), up: (now.glance - now.down) * left * (1 - now.laugh) };
    for (const n in parts) { const m = n.match(MORPHS); if (!m) continue; if (m[1].startsWith('Brow')) set(n, { up: now['up' + m[2]], down: now['drop' + m[2]], worry: now['worry' + m[2]], flat: now['flat' + m[2]] }); else set(n, eyes); if (m[1] === 'Lid') parts[n].e.enabled = now.mend > .05 && shut < .6 && now.laugh < .5; }
    const speaks = now.grin > .08 || now.open > .15 || now.oh > .15; parts.Mouth.e.enabled = speaks; parts.Smile.e.enabled = !speaks; set('Mouth', { grin: now.grin, open: now.open, oh: now.oh }); parts.Tongue.e.enabled = now.grin > .3; set('Tongue', { grin: now.grin }); set('Smile', { wide: now.wide, small: now.small, frown: now.frown, smirk: now.smirk });
    head.setLocalRotation(q.setFromEulerAngles(now.pitch, now.yaw, now.roll).mul2(head.getLocalRotation(), q));
  } };
}
