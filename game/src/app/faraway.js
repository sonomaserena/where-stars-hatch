// The Planet button (D-122): cloud slides across the garden, and parts again on the planet from far away. It's laid over the garden, which waits
// underneath exactly as it was, like the evening behind Look Closer. core/faraway.js says who's out tonight and render/faraway.js draws them.
import { tonight, filesFor, createLook } from '../core/faraway.js';

const $ = id => document.getElementById(id), wait = ms => new Promise(r => setTimeout(r, ms)), CLOUDS = ['cloud-0', 'cloud-1', 'cloud-2', 'cloud-3'], SHUT = 1500, OPEN = 2600;
export function createFaraway({ R, fetchFile, season, date, moon, about, ask, reduced, audio, going, back, fail }) {
  const look = createLook(), box = $('faraway'), word = $('far-word'), game = $('game'); let state = 'shut', clouds = null, view = null, coming = null;
  // the clouds are fetched ahead of time, so they're there the moment they're wanted. The rest waits until somebody looks
  const gather = () => clouds ||= Promise.all(CLOUDS.map(fetchFile)).then(l => Promise.all(l.map((b, i) => { const pic = box.querySelectorAll('.far-clouds img')[i]; pic.src = URL.createObjectURL(new Blob([b], { type: 'image/webp' })); return pic.decode(); }))).catch(() => { clouds = null; });
  // everything is sent for at once, and put together only when the cloud has closed, so nothing makes the cloud stumble
  async function hang(closed) {
    const plan = tonight({ date, ask, ...about() }), names = filesFor(plan, season), files = Object.fromEntries(await Promise.all(names.map(async n => [n, await fetchFile(n)]))); await closed;
    view = R.faraway(fetchFile); await view.hang(plan, season, [moon.lit, moon.waxing], files); return plan;
  }
  const ready = closed => coming ||= hang(closed).catch(err => { coming = null; view?.drop(); throw err; });
  function up() { look.resize(R.aspect); look.reset(reduced() ? 1 : 1.16); view.look(look.far); view.show(true); view.live(0, true); game.classList.add('far-up'); state = 'up'; }
  // clouds: false goes straight there, for the 30-second test
  async function open({ clouds: cloudy = true } = {}) {
    if (state !== 'shut') return; state = 'opening'; going(); game.classList.add('far'); box.hidden = false; box.classList.toggle('still', reduced()); const slow = setTimeout(() => word.classList.add('on'), 4000);
    try {
      if (cloudy) { await Promise.race([gather(), wait(900)]); box.getBoundingClientRect(); box.classList.add('shut'); }
      const [got] = await Promise.allSettled([ready(cloudy ? wait(SHUT) : null)]); clearTimeout(slow); word.classList.remove('on'); if (got.status === 'rejected') throw got.reason;
      up(); audio.mode('faraway'); if (cloudy) await wait(350);      // the first few pictures are the slow ones, so they're drawn behind the cloud
      box.classList.add('seen'); box.classList.remove('shut'); $('far-back').focus({ preventScroll: true });
    } catch (err) { clearTimeout(slow); word.classList.remove('on'); box.classList.remove('shut', 'seen'); game.classList.remove('far', 'far-up'); state = 'shut'; setTimeout(() => { if (state === 'shut') box.hidden = true; }, OPEN); fail(err); }
  }
  async function close({ clouds: cloudy = true } = {}) {
    if (state !== 'up') return; state = 'closing'; putAway(); box.classList.remove('seen');
    if (cloudy) { box.classList.add('shut'); await wait(SHUT); }
    view.show(false); view.drop(); coming = null; game.classList.remove('far-up'); state = 'back'; back();
    if (cloudy) { audio.play('croak', { gain: 0.7 }); await wait(reduced() ? 200 : 1100); }      // you hear the frog before the cloud clears
    game.classList.remove('far'); box.classList.remove('shut'); if (cloudy) await wait(OPEN * 0.6); state = 'shut'; if (cloudy) await wait(OPEN * 0.4); if (state === 'shut') box.hidden = true;
  }
  // the camera button: the picture without its buttons, held up to look at. Saving goes through the phone's own share sheet, which has Save Image in it
  const card = $('far-print'), print = $('far-print-img'); let kept = null;
  const putAway = () => { if (card.hidden) return false; card.hidden = true; URL.revokeObjectURL(print.src); print.removeAttribute('src'); kept = null; return true; };
  $('far-camera').onclick = async () => {
    if (state !== 'up' || !card.hidden) return; audio.play('tap');
    try { const b = await view.picture(); if (state !== 'up') return; kept = new File([b], 'where-stars-hatch.jpg', { type: 'image/jpeg' }); print.src = URL.createObjectURL(b); card.hidden = false; $('far-save').focus({ preventScroll: true }); } catch (err) { fail(err, 'The picture didn’t come out. Try once more.'); }
  };
  $('far-save').onclick = async () => {
    if (!kept) return;
    if (navigator.canShare?.({ files: [kept] })) { try { await navigator.share({ files: [kept] }); putAway(); } catch (err) { if (err.name !== 'AbortError') console.error(err); } return; }
    const a = document.createElement('a'); a.href = print.src; a.download = kept.name; a.click();
  };
  $('far-close').onclick = putAway;
  addEventListener('keydown', e => { if (state === 'up' && e.key === 'Escape' && !putAway()) close(); });
  $('far-back').onclick = () => close();
  return {
    gather, open, close, get up() { return state === 'up' || state === 'closing'; }, get state() { return state; }, look, get view() { return view; },
    tick(dt) { dt = Math.min(dt, 0.1); look.resize(R.aspect); look.step(dt); view.look(look.far); view.live(dt, reduced()); },
  };
}
