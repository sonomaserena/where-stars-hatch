// The game's own lap line, for the fit check: thumbs and pelvis per pose in, points out. Called by angler_winter.py
import { readFileSync } from 'node:fs';
import { LINE, coil, lapLine, lineTube } from '../../game/src/core/lap-line.js';
if (process.argv[2] === 'holds') console.log(JSON.stringify(LINE));
else {
  const still = coil(), out = JSON.parse(readFileSync(0)).map(({ L, R, pelvis }) => [...lineTube(lapLine({ L, R }, pelvis, still)).positions]);
  const made = lineTube(still); console.log(JSON.stringify({ points: out, faces: [...lineTube(lapLine({ L: [.1, .6, .3], R: [-.1, .6, .3] })).indices] }));
}
