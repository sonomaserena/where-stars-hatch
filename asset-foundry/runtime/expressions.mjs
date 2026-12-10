// Semantic pose targets, normalized to neutral. Each rig converts them to its own safe ranges.
// lid is eye height, tilt is signed head roll, lift is the outward ear/frill cue, smile is signed.
const companion = {
  neutral:[1,0,0,0], happy:[0.86,0.10,0.32,0.55], delighted:[0.72,-0.12,0.66,0.9],
  curious:[1.04,0.45,0.30,0.1], sleepy:[0.30,-0.15,-0.42,0.06],
  mischievous:[0.74,0.40,0.18,0.46], surprised:[1.14,0,0.78,0],
  bashful:[0.64,-0.34,-0.22,0.25], affectionate:[0.72,0.32,-0.08,0.70],
  confused:[0.93,-0.53,0.08,-0.10], proud:[0.86,0.06,0.52,0.38],
  upset:[0.79,-0.16,-0.52,-0.56], content:[0.61,0.08,-0.12,0.27],
  determined:[0.76,0,0.16,-0.06]
};
const people = { neutral:companion.neutral, happy:companion.happy, delighted:companion.delighted,
  curious:companion.curious, sleepy:companion.sleepy, surprised:companion.surprised, bashful:companion.bashful,
  concerned:[0.90,-0.20,0,-0.38], thinking:[0.83,0.28,0,0], laughing:[0.52,-0.18,0,0.88],
  talking:[1,0.06,0,0.24], wistful:[0.78,0.21,0,-0.18] };
export const expressions = { companion, people };
export function targetPose(group, state, weight = 1) {
  const catalog = expressions[group];
  if (!catalog || !Object.hasOwn(catalog,state) || !Number.isFinite(weight)) throw RangeError('Unknown expression or intensity');
  const w = Math.min(1,Math.max(0,weight));
  const [lid,tilt,lift,smile] = catalog[state].map((v,i) => catalog.neutral[i] + w * (v-catalog.neutral[i]));
  return {lid,tilt,lift,smile};
}
