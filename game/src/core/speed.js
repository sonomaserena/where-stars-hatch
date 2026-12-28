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

// Only named milestones, never player data or the general diagnostic log.
export function launchLine(marks, walk) {
  const steps = ['titleShown', 'landscapeCached', 'decorReady', 'dollUnpacked', 'landscapeReady', 'landscapeFallback', 'engineStart', 'worldReady', 'dollReady', 'creatureFiles', 'creatureFibres', 'creatureFallback',
    'firstFrame', 'landscapeWrite', 'landscapeStored', 'landscapeSkipped', 'playerFiles', 'playerBuilt', 'playerReady', 'cottageReady', 'anglerReady', 'roomsReady', 'nestReady', 'birdsongReady', 'buttonFibres', 'buttonFallback', 'buttonReady'];
  return 'Milliseconds from reload: ' + steps.filter(key => Number.isFinite(marks[key]))
    .map(key => key + ' ' + marks[key]).join(', ') + ', walk ' + walk;
}

export function lapChange(first, last, start, repeat, end) {
  if (start.changed || repeat.changes !== end.changes || start.width !== repeat.width ||
      start.height !== repeat.height || repeat.width !== end.width || repeat.height !== end.height) {
    return 'Drawing size changed. Compare the two walks separately.';
  }
  return 'Change from start at the same drawing size: ' + (last.fps - first.fps).toFixed(1) + ' fps';
}
