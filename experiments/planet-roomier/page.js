// Shows the game's own Planet, one frame at a time, so it can be filmed. It hands over all of PlayCanvas, which the game doesn't: check the real build too.
import * as pc from 'playcanvas';
import { farawayStudio } from '../../game/src/render/faraway.js';
import { tonight, filesFor, createLook } from '../../game/src/core/faraway.js';
const get = async k => new Uint8Array(await (await fetch(k)).arrayBuffer());
window.go = async ({ w, h, ask, season, moon }) => {
  const canvas = document.createElement('canvas'); canvas.width = w; canvas.height = h; document.body.append(canvas); const app = new pc.Application(canvas, { graphicsDeviceOptions: { preserveDrawingBuffer: true, antialias: true } }); app.setCanvasFillMode(pc.FILLMODE_NONE); app.setCanvasResolution(pc.RESOLUTION_FIXED, w, h); app.autoRender = false; app.start();
  const cam = new pc.Entity(); cam.addComponent('camera', {}); app.root.addChild(cam); const plan = tonight({ date: new Date(2026, 11, 26, 20), ask }), files = Object.fromEntries(await Promise.all(filesFor(plan, season).map(async n => [n, await get('/sky/' + n)])));
  const V = farawayStudio(app, cam, pc); await V.hang(plan, season, moon, files); const L = createLook(); L.resize(w / h); L.reset(1); V.show(true); V.look(L.far);
  window.frame = async (dt, n = 1) => { for (let i = 0; i < n; i++) V.live(dt, false); app.renderNextFrame = true; app.tick(performance.now()); await new Promise(r => setTimeout(r, 0)); return canvas.toDataURL('image/jpeg', 0.92); }; return plan;
};
window.READY = true;
