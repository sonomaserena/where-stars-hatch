import { cleanChoices, tryoutGarden, dateFor, HOUR } from './tryout.js';
import { createGame } from './game.js';

export const speedChoices = cleanChoices({ season: 'winter', light: 'sunset', clock: 'hold',
  weather: 'dry', place: 'garden', evening: 'pause', family: 'bunny', age: 'hatchling' });

// Restart only the simulation. Keep the same renderer and all loaded models.
export function speedStop(start, options = {}) {
  const { garden } = tryoutGarden(speedChoices);
  const game = createGame({ ...options, garden, start, now: dateFor(speedChoices).getTime(),
    season: speedChoices.season, hour: HOUR[speedChoices.light], weather: 'dry',
    gardener: start === 'moongarden' ? 'dig' : '', juniper: start === 'orchard' ? 'count' : '',
    nest: start === 'hill' ? 'invite' : '' });
  game.visit.hour = HOUR[speedChoices.light];
  return { garden, game };
}

// Keep fast phones on the original schedule. Bound even a stalled sample.
export const sampling = (ms, frames) => ms < 600 || (frames < 8 && ms < 2400);
