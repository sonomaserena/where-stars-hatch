// The Planet button (D-122): cloud slides across the garden, and parts again on the planet from far away. It's laid over the garden, which waits
// underneath exactly as it was, like the evening behind Look Closer. core/faraway.js says who's out tonight and render/faraway.js draws them.
import { tonight, filesFor, createLook } from '../core/faraway.js';

const $ = id => document.getElementById(id), wait = ms => new Promise(r => setTimeout(r, ms)), CLOUDS = ['cloud-0', 'cloud-1', 'cloud-2', 'cloud-3'], SHUT = 1500, OPEN = 2600;
export function createFaraway({ R, fetchFile, season, date, moon, about, ask, reduced, audio, going, back, fail }) {
  const look = createLook(), box = $('faraway'), sheet = $('far-touch'), word = $('far-word'), game = $('game'); let state = 'shut', clouds = null, view = null, touches = new Map(), pinch = null, coming = null;
  // the clouds are fetched ahead of time, so they're there the moment they're wanted. The rest waits until somebody looks
  const gather = () => clouds ||= Promise.all(CLOUDS.map(fetchFile)).then(l => Promise.all(l.map((b, i) => { const pic = box.querySelectorAll('.far-clouds img')[i]; pic.src = URL.createObjectURL(new Blob([b], { type: 'image/webp' })); return pic.decode(); }))).catch(() => { clouds = null; });
  async function hang() {
    const plan = tonight({ date, ask, ...about() }), names = filesFor(plan, season), files = Object.fromEntries(await Promise.all(names.map(async n => [n, await fetchFile(n)])));
    view = R.faraway(fetchFile); await view.hang(plan, season, [moon.lit, moon.waxing], files); return plan;
  }
  const ready = () => coming ||= hang().catch(err => { coming = null; view?.drop(); throw err; });
  function up() { look.resize(R.aspect); look.reset(reduced() ? 1 : 1.16); look.step(0); view.look(look.camera()); view.show(true); view.live(0, true); game.classList.add('far-up'); state = 'up'; }
  // clouds: false goes straight there, for the 30-second test
  async function open({ clouds: cloudy = true } = {}) {
    if (state !== 'shut') return; state = 'opening'; going(); game.classList.add('far'); box.hidden = false; box.classList.toggle('still', reduced()); const slow = setTimeout(() => word.classList.add('on'), 4000);
    try {
      if (cloudy) { await Promise.race([gather(), wait(900)]); box.getBoundingClientRect(); box.classList.add('shut'); }
      const [got] = await Promise.allSettled([ready(), cloudy ? wait(SHUT) : 0]); clearTimeout(slow); word.classList.remove('on'); if (got.status === 'rejected') throw got.reason;
      up(); audio.mode('faraway'); if (cloudy) await wait(350);      // the first few pictures are the slow ones, so they're drawn behind the cloud
      box.classList.add('seen'); box.classList.remove('shut'); $('far-back').focus({ preventScroll: true });
    } catch (err) { clearTimeout(slow); word.classList.remove('on'); box.classList.remove('shut', 'seen'); game.classList.remove('far', 'far-up'); state = 'shut'; setTimeout(() => { if (state === 'shut') box.hidden = true; }, OPEN); fail(err); }
  }
  async function close({ clouds: cloudy = true } = {}) {
    if (state !== 'up') return; state = 'closing'; touches.clear(); pinch = null; box.classList.remove('seen');
    if (cloudy) { box.classList.add('shut'); await wait(SHUT); }
    view.show(false); view.drop(); coming = null; game.classList.remove('far-up'); state = 'back'; back();
    if (cloudy) { audio.play('croak', { gain: 0.7 }); await wait(reduced() ? 200 : 1100); }      // you hear the frog before the cloud clears
    game.classList.remove('far'); box.classList.remove('shut'); if (cloudy) await wait(OPEN * 0.6); state = 'shut'; if (cloudy) await wait(OPEN * 0.4); if (state === 'shut') box.hidden = true;
  }
  const middle = () => { const r = sheet.getBoundingClientRect(), [a, b] = [...touches.values()], x = b ? (a.x + b.x) / 2 : a.x, y = b ? (a.y + b.y) / 2 : a.y; return [(x - r.left) / r.width * 2 - 1, 1 - (y - r.top) / r.height * 2]; };
  sheet.addEventListener('pointerdown', e => { touches.set(e.pointerId, { x: e.clientX, y: e.clientY }); pinch = null; sheet.setPointerCapture(e.pointerId); e.preventDefault(); });
  sheet.addEventListener('pointermove', e => {
    const t = touches.get(e.pointerId); if (!t || state !== 'up') return; const px = t.x, py = t.y; t.x = e.clientX; t.y = e.clientY;
    if (touches.size === 1) return look.turn((t.x - px) * 0.0034, (t.y - py) * 0.0028);
    if (touches.size !== 2) return; const [a, b] = [...touches.values()], d = Math.hypot(a.x - b.x, a.y - b.y), m = middle(); if (pinch) { look.zoom(d / pinch.d, ...pinch.m); look.slide(m[0] - pinch.m[0], m[1] - pinch.m[1]); } pinch = { d, m };
  });
  for (const n of ['pointerup', 'pointercancel']) sheet.addEventListener(n, e => { touches.delete(e.pointerId); pinch = null; });
  sheet.addEventListener('wheel', e => { const r = sheet.getBoundingClientRect(); look.zoom(Math.exp(-e.deltaY * 0.0015), (e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); e.preventDefault(); }, { passive: false });
  addEventListener('keydown', e => { if (state !== 'up') return; if (e.key === 'Escape') return close(); const d = { ArrowLeft: [0.08, 0], ArrowRight: [-0.08, 0], ArrowUp: [0, 0.06], ArrowDown: [0, -0.06] }[e.key]; if (d) look.turn(...d); else if (e.key === '+' || e.key === '=') look.zoom(1.15); else if (e.key === '-') look.zoom(1 / 1.15); });
  $('far-back').onclick = () => close();
  return {
    gather, open, close, get up() { return state === 'up' || state === 'closing'; }, get state() { return state; }, look, get view() { return view; },
    tick(dt) { dt = Math.min(dt, 0.1); look.resize(R.aspect); look.step(dt, false); view.look(look.camera()); view.live(dt, reduced()); },
  };
}
