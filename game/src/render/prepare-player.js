import { SHADER_FORWARD } from 'playcanvas';

// Ask for all the player's shaders together. A shadow pass or a linked program
// alone doesn't mean a piece has made it through the camera's colour pass.
export function preparePlayer(app, holder, body) {
  const pieces = body.findComponents('render').filter(r => r.enabled && r.entity.enabled)
    .flatMap(r => r.meshInstances).filter(mi => mi.visible);
  const materials = new Set(pieces.map(mi => mi.material));
  const writes = ['redWrite', 'greenWrite', 'blueWrite', 'alphaWrite', 'depthWrite'];
  const restore = [], seen = new Map();
  for (const m of materials) for (const key of writes) {
    const old = m[key];
    restore.push(() => { m[key] = old; });
    m[key] = false;
  }
  for (const mi of pieces) {
    const get = mi.getShaderInstance, cull = mi.cull, shadow = mi.castShadows;
    restore.push(() => { mi.getShaderInstance = get; mi.cull = cull; mi.castShadows = shadow; });
    mi.cull = mi.castShadows = false;
    mi.getShaderInstance = function (pass, ...args) {
      const instance = get.call(this, pass, ...args);
      if (pass === SHADER_FORWARD) seen.set(mi, instance.shader);
      return instance;
    };
  }
  return new Promise(resolve => {
    function finish(ok) {
      clearTimeout(timer);
      app.off('postrender', check);
      holder.enabled = ok;
      for (const undo of restore) undo();
      resolve(ok);
    }
    function check() {
      if ([...seen.values()].some(s => s.failed)) return finish(false);
      if (pieces.length && pieces.every(mi => seen.get(mi)?.ready)) return finish(true);
      seen.clear();
    }
    const timer = setTimeout(() => finish(false), 15000);
    app.on('postrender', check);
  });
}
