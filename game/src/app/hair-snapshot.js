import { cleanChoices } from '../core/tryout.js';

// A fresh, in-memory Test room. Never persist a snapshot as a drawer choice.
export function hairSnapshot(search) {
  const query = new URLSearchParams(search);
  if (query.get('snap') !== 'hair') return null;
  const yaw = new Map([['front', 0], ['side', Math.PI / 2], ['back', Math.PI]]).get(query.get('view') || 'front');
  const hair = query.get('hair'), haircolour = query.get('haircolour'), skin = query.get('skin');
  const choices = cleanChoices({ light: 'noon', clock: 'hold', weather: 'dry', hair, haircolour, skin });
  if (yaw == null || (hair && hair !== choices.hair) || (haircolour && haircolour !== choices.haircolour) || (skin && skin !== choices.skin))
    throw new Error('Unknown snapshot view, hairstyle, hair colour or skin.');
  return { choices, yaw };
}
