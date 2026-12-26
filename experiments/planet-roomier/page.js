// Shows today's Planet or the roomier one, one frame at a time, so it can be filmed.
import * as pc from 'playcanvas';
import { farawayStudio as today } from '../../game/src/render/faraway.js';
import { farawayStudio as next } from './stage.js';
import { tonight, filesFor, createLook } from '../../game/src/core/faraway.js';
const get = async k => new Uint8Array(await (await fetch(k)).arrayBuffer());
window.go = async ({ which, w, h, ask, season, moon, list, first, every, all, rare }) => {
  const canvas = document.createElement('canvas'); canvas.width = w; canvas.height = h; document.body.append(canvas); const app = new pc.Application(canvas, { graphicsDeviceOptions: { preserveDrawingBuffer: true, antialias: true } }); app.setCanvasFillMode(pc.FILLMODE_NONE); app.setCanvasResolution(pc.RESOLUTION_FIXED, w, h); app.autoRender = false; app.start();
  const cam = new pc.Entity(); cam.addComponent('camera', {}); app.root.addChild(cam); const plan = tonight({ date: new Date(2026, 11, 26, 20), ask }), names = filesFor(plan, season); for (const n of plan.small) names.push('pic-' + n + '-open'); if (!names.includes('pic-' + plan.big + '-open')) names.push('pic-' + plan.big + '-open');
  const files = Object.fromEntries(await Promise.all([...new Set(names)].map(async n => [n, await get('/sky/' + n)]))), extra = {}; if (which === 'next') { for (const k of ['basket', 'galaxy', 'yarn', 'tumble']) extra[k] = await get('/pics/' + k + '.webp'); extra.spots = await (await fetch('/pics/basket.json')).json(); }
  const V = (which === 'next' ? next : today)(app, cam, pc, extra); await V.hang(plan, season, moon, files); const L = createLook(); L.resize(w / h); L.reset(1); V.show(true); V.look(L.far); if (which === 'next') V.set({ list2: list, first, every, all }); 
  window.frame = async (dt, n = 1) => { for (let i = 0; i < n; i++) V.live(dt, false); app.renderNextFrame = true; app.tick(performance.now()); await new Promise(r => setTimeout(r, 0)); return canvas.toDataURL('image/jpeg', 0.92); }; window.still = async () => { V.live(0, true); app.renderNextFrame = true; app.tick(performance.now()); return canvas.toDataURL('image/jpeg', 0.92); }; return plan;
};
window.READY = true;
