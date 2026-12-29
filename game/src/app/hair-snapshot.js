import { cleanChoices } from '../core/tryout.js';

// A fresh, in-memory Test room. Never persist a snapshot as a drawer choice.
export function hairSnapshot(search) {
  const query = new URLSearchParams(search);
  if (query.get('snap') !== 'hair') return null;
  return framing(query);
}

const poses = new Map([
  ['Idle', 0.5], ['Walk', 0.25], ['Greeting', 0.5], ['Sit', 1],
  ['Jog', 0.25], ['KneelDown', 1], ['Plant', 0.5],
]);

export function outfitSnapshot(search) {
  const query = new URLSearchParams(search);
  if (query.get('snap') !== 'outfit') return null;
  const pose = query.get('pose') ?? 'Idle';
  if (!poses.has(pose)) throw new Error('Unknown outfit pose');
  const shot = framing(query);
  return { ...shot, outfit: shot.choices.outfit, pose, phase: poses.get(pose) };
}

function framing(query) {
  const yaw = new Map([['front', 0], ['side', Math.PI / 2], ['back', Math.PI]]).get(query.get('view') || 'front');
  const hair = query.get('hair'), haircolour = query.get('haircolour'), skin = query.get('skin'), outfit = query.get('outfit');
  const choices = cleanChoices({ light: 'noon', clock: 'hold', weather: 'dry', hair, haircolour, skin, outfit });
  if (yaw == null || (hair && hair !== choices.hair) || (haircolour && haircolour !== choices.haircolour) || (skin && skin !== choices.skin) ||
    (outfit != null && outfit !== choices.outfit))
    throw new Error('Unknown snapshot view, hairstyle, hair colour, skin or outfit.');
  return { choices, yaw };
}
