// The Planet button (D-122): cloud slides across the garden, and parts again on the planet from far away. It's laid over the garden, which waits
// underneath exactly as it was, like the evening behind Look Closer. core/faraway.js says who's out tonight and render/faraway.js draws them.
import { tonight, filesFor, createLook } from '../core/faraway.js';
import { createPrint } from './print.js';

const $ = id => document.getElementById(id), wait = ms => new Promise(r => setTimeout(r, ms)), CLOUDS = ['cloud-0', 'cloud-1', 'cloud-2', 'cloud-3'], SHUT = 1500, OPEN = 2600, PATIENCE = 45000;
export function createFaraway({ R, fetchFile, season, date, moon, about, ask, reduced, audio, keepMusic, going, back, fail }) {
  const look = createLook(), box = $('faraway'), word = $('far-word'), game = $('game'); let state = 'shut', talk = 0, last = null, clouds = null, view = null, coming = null, go = null;
  // the clouds are fetched ahead of time, so they're there the moment they're wanted. The rest waits until somebody looks
  const gather = () => clouds ||= Promise.all(CLOUDS.map(fetchFile)).then(l => Promise.all(l.map((b, i) => { const pic = box.querySelectorAll('.far-clouds img')[i]; pic.src = URL.createObjectURL(new Blob([b], { type: 'image/webp' })); return pic.decode(); }))).catch(() => { clouds = null; });
  // everything is sent for at once, and put together only when the cloud has closed, so nothing makes the cloud stumble
  const wanted = () => { const plan = tonight({ date, ask, ...about() }); return { plan, names: filesFor(plan, season) }; };
  async function hang(closed, mine) {
    const { plan, names } = wanted(), files = Object.fromEntries(await Promise.all(names.map(async n => [n, await fetchFile(n)]))); await closed; if (mine.off) throw new Error('nobody’s waiting any more');
    view = R.faraway(); await view.hang(plan, season, [moon.lit, moon.waxing], files); return plan;
  }
  const ready = (closed, mine) => coming ||= hang(closed, mine).catch(err => { if (!mine.off) { coming = null; view?.drop(); } throw err; });
  // nobody waits for ever: on a stalled line the clouds used to stay shut with no way back. Whatever did arrive is kept for next time (D-140)
  const giveUp = () => { if (state !== 'opening' || !go) return false; go.off = true; coming = null; view?.drop(); go.stop(new Error('the pictures didn’t come in time')); return true; };
  function up() { look.resize(R.aspect); look.reset(1); talk = 16; last = null; tune(); view.look(look.far); view.show(true); view.live(0, true); game.classList.add('far-up'); state = 'up'; }
  // clouds: false goes straight there, for the timed test
  async function open({ clouds: cloudy = true } = {}) {
    if (state !== 'shut') return; state = 'opening'; const mine = go = { off: false }, stopped = new Promise((_, no) => { mine.stop = no; }), late = setTimeout(giveUp, PATIENCE); stopped.catch(() => {}); going(); game.classList.add('far'); box.hidden = false; box.classList.toggle('still', reduced()); const slow = setTimeout(() => word.classList.add('on'), 4000);
    try {
      if (cloudy) { await Promise.race([gather(), wait(900)]); box.getBoundingClientRect(); box.classList.add('shut'); }
      const [got] = await Promise.allSettled([Promise.race([ready(cloudy ? wait(SHUT) : null, mine), stopped])]); clearTimeout(slow); clearTimeout(late); go = null; word.classList.remove('on'); if (got.status === 'rejected') throw got.reason;
      up(); audio.mode('faraway'); if (cloudy) await wait(350);      // the first few pictures are the slow ones, so they're drawn behind the cloud
      box.classList.add('seen'); box.classList.remove('shut'); $('far-back').focus({ preventScroll: true });
    } catch (err) { clearTimeout(slow); clearTimeout(late); go = null; word.classList.remove('on'); box.classList.remove('shut', 'seen'); game.classList.remove('far', 'far-up'); state = 'shut'; setTimeout(() => { if (state === 'shut') box.hidden = true; }, OPEN); fail(err); }
  }
  async function close({ clouds: cloudy = true } = {}) {
    if (state !== 'up') return; state = 'closing'; putAway(); box.classList.remove('seen');
    if (cloudy) { box.classList.add('shut'); await wait(SHUT); }
    view.show(false); view.drop(); coming = null; game.classList.remove('far-up'); state = 'back'; back();
    if (cloudy) { audio.play('croak', { gain: 0.7 }); await wait(reduced() ? 200 : 1100); }      // you hear the frog before the cloud clears
    game.classList.remove('far'); box.classList.remove('shut'); if (cloudy) await wait(OPEN * 0.6); state = 'shut'; if (cloudy) await wait(OPEN * 0.4); if (state === 'shut') box.hidden = true;
  }
  // the camera button: the picture without its buttons, held up to look at
  const print = createPrint({ card: $('far-print'), img: $('far-print-img'), save: $('far-save'), close: $('far-close') }), putAway = print.putAway;
  $('far-camera').onclick = async () => {
    if (state !== 'up' || print.up) return; audio.play('tap');
    try { const b = await view.picture(); if (state === 'up') print.show(b); } catch (err) { fail(err, 'The picture didn’t come out. Try once more.'); }
  };
  addEventListener('keydown', e => { if (state === 'up' && e.key === 'Escape' && !putAway()) close(); });
  $('far-back').onclick = () => close();
  // Planet's music, on or off. It's remembered for Planet alone, and with it off you're left with space (D-141)
  const note = $('far-music'), tune = () => { note.setAttribute('aria-pressed', audio.farMusic); };
  note.onclick = () => { if (state !== 'up') return; const on = !audio.farMusic; audio.set('farMusic', on); keepMusic(on); tune(); };
  // a star is heard as it falls, and the astronaut has something to say every so often, though never over a star
  function listen(dt) { const w = view.wonder; if (w && w.i !== last) { last = w.i; if (['star', 'shower', 'comet'].includes(w.kind)) audio.once('star'); } if (view.plan?.asleep || (talk -= dt) > 0) return; talk = audio.once('mumble') ? 25 + Math.random() * 35 : 3; }
  return {
    gather, open, close, giveUp,
    /** Tonight's pictures, downloaded and not yet looked at, so opening doesn't wait on the line */
    fetch: () => Promise.all(wanted().names.map(n => fetchFile(n))),
    get up() { return state === 'up' || state === 'closing'; }, get state() { return state; }, look, get view() { return view; },
    tick(dt) { dt = Math.min(dt, 0.1); look.resize(R.aspect); look.step(dt); view.look(look.far); view.live(dt, reduced()); if (state === 'up') listen(dt); },
  };
}
