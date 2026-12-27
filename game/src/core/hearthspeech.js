// Semitones at the start, middle and end of one utterance.
export const contours = {
  greeting: [-2, 3, 1], pleased: [1, 5, 0], puzzled: [0, -2, 5],
  sleepy: [0, -3, -5], talk: [-1, 1, 0], reply: [1, 0, -2],
};
export const stages = { hatchling: 2, budling: 0, grown: -2 };
export const animals = ['fox', 'bear', 'bunny', 'axolotl'];
export const residents = ['angler', 'birdsong', 'button', 'gardener', 'cartographer', 'mothkeeper',
  'juniper', 'bramble', 'mallow', 'clover', 'peregrine', 'fern', 'nettle', 'wisp'];

export function feeling(text, page) {
  if (/\?\s*$/u.test(text)) return 'puzzled';
  if (/\b(sleepy|yawn|goodnight|bedtime)\b/i.test(text)) return 'sleepy';
  if (/!\s*$/.test(text)) return 'pleased';
  return page === 0 ? 'greeting' : page % 2 ? 'talk' : 'reply';
}
export function rates(key, mood, stage, variation) {
  const age = stage === 'bloom' ? 'grown' : stage;
  const shape = animals.includes(key) ? [0, 0.55, -0.6].map(n => n + (stages[age] ?? 2))
    : contours[mood] || contours.talk;
  return shape.map(n => 2 ** ((n + variation) / 12));
}
