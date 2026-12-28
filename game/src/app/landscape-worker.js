// A fresh worker for one launch. Terrain doesn't depend on the decor, so it
// can start while the main thread places the trees and collision shapes.
import { buildPlanet, TREES, OBSTACLES } from '../core/world.js';
import { plantMeadow } from '../core/meadow.js';

const terrain = buildPlanet();
self.onmessage = ({ data }) => {
  // One structured clone preserves the shared tree/obstacle position objects.
  TREES.push(...data.trees);
  OBSTACLES.push(...data.obstacles);
  const meadow = plantMeadow();
  const transfer = new Set();
  function collect(value) {
    if (ArrayBuffer.isView(value)) transfer.add(value.buffer);
    else if (value && typeof value === 'object') Object.values(value).forEach(collect);
  }
  collect({ terrain, meadow });
  self.postMessage({ terrain, meadow }, [...transfer]);
};
