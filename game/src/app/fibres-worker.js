// Use the same generators as feltStudio. Only the new vertex streams leave
// this worker. The coat stays usable on the main thread even on failure.
import '../core/creatures.js';
import { wool, yarn } from '../core/felt.js';
import * as bunny from '../core/felt-bunny.js';
import * as bear from '../core/felt-bear.js';
import * as budling from '../core/budling-bear.js';
import * as grownAxolotl from '../core/budling-axolotl.js';
import * as grownFox from '../core/budling-fox.js';
import * as grownBunny from '../core/budling-bunny.js';
import * as fox from '../core/felt-fox.js';
import { buttonWool, buttonYarn } from '../core/felt-button.js';

const makers = { axolotl: [wool, yarn], button: [buttonWool, buttonYarn],
  bunny: [bunny.curls, bunny.stitches], bear: [bear.curls, bear.stitches], fox: [fox.curls, fox.stitches], 'budling-bear': [budling.curls, budling.stitches],
  'budling-axolotl': [grownAxolotl.velvet, grownAxolotl.cords], 'budling-fox': [grownFox.curls, grownFox.cords], 'budling-bunny': [grownBunny.curls, grownBunny.cords] };

self.onmessage = ({ data }) => {
  const [loose, sewn] = makers[data.kind || 'axolotl'];
  const W = loose(data), Y = sewn(data);
  const buffers = new Set([...Object.values(W), ...Object.values(Y)].filter(ArrayBuffer.isView).map(a => a.buffer));
  self.postMessage({ W, Y }, [...buffers]);
};
