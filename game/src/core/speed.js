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
  const steps = ['titleShown', 'play', 'returnTap', 'nookStart', 'nookReady', 'begin',
    'landscapeRead', 'landscapeCached', 'landscapeChecked', 'decorReady', 'landscapeReady', 'landscapeFallback',
    'engineStart', 'rendererReady', 'playerFiles', 'playerBuildStart', 'playerBuilt', 'shaderStart', 'shaderReady',
    'outfitStart', 'outfitReady', 'outfitFailed', 'playerReady', 'worldStart', 'groveWait', 'treesPlanted', 'worldReady',
    'creatureWait', 'creatureFiles', 'creaturePrepared', 'creatureFibres', 'creatureFallback', 'creatureBuilt',
    'firstFrame', 'pictured', 'landscapeWrite', 'landscapeStored', 'landscapeSkipped', 'cottageReady', 'anglerReady',
    'roomsReady', 'roomsRehearsed', 'nestReady', 'birdsongReady', 'buttonFibres', 'buttonFallback', 'buttonReady',
    'gardenerReady', 'juniperReady', 'moonGardenReady', 'waymarksReady'];
  const benchmark = Number.isFinite(walk);
  if (benchmark) steps.push('benchmarkWait', 'benchmarkReadyCheckEnd', 'benchmarkPlanetStart',
    'benchmarkPlanetEnd', 'benchmarkRecheck', 'benchmarkRecheckEnd');
  return 'Milliseconds from reload: ' + steps.filter(key => Number.isFinite(marks[key]))
    .sort((a, b) => marks[a] - marks[b]).map(key => key + ' ' + marks[key]).join(', ') +
    (benchmark ? ', walk ' + walk : '');
}

export function lapChange(first, last, start, repeat, end) {
  if (start.changed || repeat.changes !== end.changes || start.width !== repeat.width ||
      start.height !== repeat.height || repeat.width !== end.width || repeat.height !== end.height) {
    return 'Drawing size changed. Compare the two walks separately.';
  }
  return 'Change from start at the same drawing size: ' + (last.fps - first.fps).toFixed(1) + ' fps';
}
