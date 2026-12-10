// Visual state is sampled once when the garden opens. Keep a visit stable over midnight.
export const SEASONS = Object.freeze({
  spring: { ground: ['#92ac79','#bad499'], canopy: '#acd192', planter: '#e9aec2', weather: 'petals', accent: 'blossom', sound: 'light birdsong' },
  summer: { ground: ['#72945c','#a6bd77'], canopy: '#80a66a', planter: '#e7bb75', weather: 'fireflies', accent: 'flowers', sound: 'reeds and small insects' },
  autumn: { ground: ['#9e8e62','#c5ad7b'], canopy: '#c08849', planter: '#c57255', weather: 'leaves', accent: 'harvest apples', sound: 'dry leaves' },
  winter: { ground: ['#b1adc7','#e9e6f0'], canopy: '#a498a8', planter: '#acbdac', weather: 'snow', accent: 'frosted evergreens', sound: 'soft wind' }
});
export function gardenLayers(season, settings = {}, month = 12) {
  if (!Object.hasOwn(SEASONS, season)) throw RangeError('Unknown garden season');
  return { season, core: SEASONS[season], cozy: settings.cozyDecor !== false,
    // December is a symbolic festival window in both hemispheres.
    festive: month === 12 && settings.festiveDecor !== false };
}
