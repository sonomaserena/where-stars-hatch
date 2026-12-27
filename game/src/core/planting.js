// The twelve plots are a window onto the garden's history. Each round
// occupies one bed. Only the current bed needs astronomy or drawing work.
import { moonAt, separation, signOf, SIGNS } from './chart.js';
import { dyeOf, PLOTS, STAGES } from './moonGarden.js';

const colours = ['rose', 'lilac', 'gold', 'blue', 'apricot', 'ivory'];
export const latestBed = seeds => Math.max(0, Math.ceil(seeds.length / 12) - 1);
export const sow = (plot, at) => ({ plot, at, sign: signOf(moonAt(at)) });

export function flowers(garden, bed, now, trial) {
  const stages = Array(12).fill(0), dyes = PLOTS.map(p => p.color), labels = [];
  for (const { at, sign, plot } of garden.seeds.slice(bed * 12, bed * 12 + 12)) {
    const hours = (now - at) / (trial ? 1000 : 3600000);
    let stage = hours < 20 ? 1 : hours < 44 ? 2 : 3;
    if (hours >= 68) {
      const moon = moonAt(at);
      const twin = trial === 'double' || ['a', 'b'].some(k => separation(moon, garden.charts?.[k]?.lon?.moon) <= 7);
      stage = twin ? 5 : 4;
    }
    stages[plot] = stage;
    dyes[plot] = dyeOf(sign);
    labels[plot] = STAGES[stage - 1] + ' · ' + SIGNS[sign] + ' · ' + colours[sign % 6];
  }
  return { stages, dyes, labels };
}
