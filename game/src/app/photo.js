// Photo mode, in and out (D-134, D-136, D-137). It opens with the picture already set up: the shutter, a way to hide the buttons, and everything else
// behind Adjust, which has the angles, a portrait lens, Miniature Focus, four films and the tripod.
// core/lens.js does the sums and render/lens.js the drawing. Shut, none of it runs.
import { stills, personAt } from './stills.js';
import { LENS, FILMS, STRENGTH, throughLens, setting, focusOn, createExposure, stillSizes } from '../core/lens.js';
import { v } from '../core/math.js';
import { RADIUS } from '../core/world.js';

const $ = id => document.getElementById(id), handheld = () => navigator.maxTouchPoints > 1 || matchMedia('(pointer: coarse)').matches;
/** The garden's sky as a picture: what the page paints behind the garden, so it can go soft, take a film and be in a photograph. */
export function paintSky(g, w, h, colours, stars) {
  const s = g.createLinearGradient(0, 0, 0, h); [0, 0.36, 0.66, 1].forEach((at, i) => s.addColorStop(at, colours[i])); g.globalAlpha = 1; g.fillStyle = s; g.fillRect(0, 0, w, h);
  if (stars > 0.01) { const k = h / Math.max(1, $('game').clientHeight); g.globalAlpha = Math.min(1, stars);
    for (const [, r, x, y, c] of getComputedStyle($('stars')).backgroundImage.matchAll(/radial-gradient\(([\d.]+)px[^a]*at ([\d.]+)% ([\d.]+)%, (rgb\([^)]*\))/g)) { g.fillStyle = c; g.beginPath(); g.arc(x / 100 * w, y / 100 * h, r * k * 0.605, 0, 7); g.fill(); } }
  const cosmos = $('cosmos'), seen = +cosmos.style.opacity || 0; if (seen > 0.01 && cosmos.width && cosmos.height) { g.globalAlpha = seen; g.drawImage(cosmos, 0, 0, w, h); } g.globalAlpha = 1;
}
const jpeg = c => new Promise((done, no) => c.toBlob(b => (c.width = c.height = 0, b ? done(b) : no(new Error('no picture'))), 'image/jpeg', 0.93));
/** A finished still of what the lens is looking at. shape: [wide, high] on the screen. If the phone can't make one of its own, plain() gives the screen's */
export async function take(R, W, shape) {
  const c = R.lens.still(W, stillSizes(shape[0], shape[1], { handheld: handheld(), limit: R.limit }));
  if (c) return { size: [c.width, c.height], blob: await jpeg(c) };
  const p = document.createElement('canvas'), { width, height } = R.stats(), [l,t,r,b] = W.part || [0,0,1,1];
  const w = Math.round(width*(r-l)), h = Math.round(height*(b-t));
  const [x,y,a,d] = W.frame?.crop(w,h) || [0,0,w,h];
  p.width = a; p.height = d;
  const g = p.getContext('2d');
  g.save(); g.translate(-x,-y); W.paint(g,w,h); R.copy(g,l*width,t*height); g.restore();
  W.frame?.decorate(g,a,d);
  return { size:[a,d], blob:await jpeg(p), plain:true };
}

export function createPhoto({ R, rooms, game, indoors, reduced, audio, print, pause }) {
  const S = { on: false, portrait: false, k: 0, focus: false, film: 'storybook', strength: 0, tripod: false, lock: null, aim: null, metres: 0, pose: null, drawn: null, busy: false, look: false, picked: null, told: false }, light = createExposure();
  // who can be kept in focus, how high up their middle is and how big they are. They stay sharp as they walk about
  function company(f) {
    const at = (p, high) => (p ? v.add(p, v.mul(v.norm(p), high)) : null), L = [];
    L.push({ id: 'you', at: at(f.player.pos, 0.62), r: 0.75, broad: 0.31, tall: 1.26 }); if (!f.hatchling.hidden) L.push({ id: 'it', at: at(f.hatchling.pos, 0.26), r: 0.45, broad: 0.27, tall: 0.56 });
    if (f.gardener?.show) L.push({ id: 'gardener', at: at(f.gardener.pos, 0.7), r: 0.9, broad: 0.4, tall: 1.6 });
    if (f.angler?.show) L.push({ id: 'angler', at: at(f.angler.pos, 0.65), r: 0.85, broad: 0.38, tall: 1.4 }); if (f.birdsong?.show) L.push({ id: 'birdsong', at: at(f.birdsong.pos, 0.65), r: 0.85, broad: 0.38, tall: 1.4 }); if (f.button?.pos) L.push({ id: 'button', at: f.button.pos, r: 0.28 });
    if (HOST === 'web') {
      if (f.juniper?.show) L.push({ id:'juniper', at:at(f.juniper.pos,f.juniper.eye-.32), r:.85, broad:.38, tall:1.5 });
      if (!indoors() && f.button?.show && !f.button.pos) L.push({id:'button',at:game().button.target().centre,r:.28});
    }
    return L;
  }
  const ahead = (c, p) => v.dot(v.sub(p, c.pos), v.norm(v.sub(c.target, c.pos)));
  function subject(f) {      // whoever or whatever you've tapped, or the place an angle's for, or you
    const all = company(f), mine = S.lock?.id && all.find(x => x.id === S.lock.id); if (mine) return mine.at; if (S.lock?.at) return S.lock.at;
    return indoors() && rooms.cam.close ? S.base.target : all[0].at;
  }
  const colours = () => S.sky ? [S.sky.sky, S.sky.stars] : [['#9fb0e0', '#c3cdee', '#ecdfe6', '#fbead6'], 0], look = () => ({ focus: S.focus && S.pose ? focusOn(S.metres || 4, S.pose.fov, S.lock?.id === 'button' ? 0.12 : undefined) : null, film: { name: S.film, strength: S.strength }, paint: (g, w, h) => paintSky(g, w, h, ...colours()), sky: colours().join() + '/' + $('cosmos').style.opacity });
  function press() {
    for (const [id, on] of [['look-btn', S.look], ['portrait-btn', S.portrait], ['focus-btn', S.focus], ['tripod-btn', S.tripod]]) $(id).setAttribute('aria-pressed', on);
    for (const b of document.querySelectorAll('[data-film]')) b.setAttribute('aria-pressed', S.strength > 0 && b.dataset.film === S.film); $('film-strength').value = Math.round(S.strength * 100);
  }
  // Adjust opens a drawer, and Film a second one in its place, so there are never more than three rows of buttons over the picture
  function drawer(which) {
    if (HOST === 'web') { $('frames').hidden = which !== 'frames'; $('framing').setAttribute('aria-expanded',which === 'frames'); }
    $('adjust').hidden = which !== 'adjust'; $('films').hidden = which !== 'films'; $('adjust-btn').setAttribute('aria-expanded', !!which); $('film-btn').setAttribute('aria-expanded', which === 'films'); $('game').classList.toggle('adjusting', !!which);
  }
  /** Photo opens on the game just as it was (D-138). Nothing's on until you choose it */
  function setOut() {
    Object.assign(S, { portrait: false, focus: false, film: 'storybook', strength: 0, lock: null, metres: 0 });
  }
  /** Who Focus keeps sharp until you tap somebody: whoever's alone in the picture */
  function pickOut() {
    if (S.lock || !S.base || !S.drawn || indoors() && rooms.cam.close) return;
    const all = company(S.drawn).filter(c => c.id !== 'button').map(c => ({ ...c, up: v.norm(c.at), r: c.broad })), set = setting(S.base, R.aspect, all, indoors() ? 0 : RADIUS); if (set.id && set.id !== 'you') S.lock = { id: set.id };
  }
  /** Can the camera already see your face? */
  const facing = () => { const p = S.drawn?.player; if (!p || !S.base) return false; const [x, y, z, w] = p.quat, f = [2 * (x * z + w * y), 2 * (y * z - w * x), 1 - 2 * (x * x + y * y)]; return v.dot(f, v.norm(v.sub(S.base.pos, p.pos))) > 0.2; };
  // Photo mode's own line, just above the buttons: the garden's captions are put away with everything else
  let telling = 0; const say = text => { const t = $('photo-tip'); t.textContent = text; t.classList.add('on'); clearTimeout(telling); telling = setTimeout(() => t.classList.remove('on'), 3200 + text.length * 40); };
  const place = () => (indoors() ? rooms.gaze(S.look, S.dt) : game()?.gaze(S.look ? S.base.pos : null, S.dt));
  /** What's drawn at x, y (0 to 1 from the top left), and who that is */
  function spotAt(x, y) {
    if (!S.drawn || !S.pose) return null; const far = R.lens.metresAt(x, y); if (!far) return null; const p = S.pose, f = v.norm(v.sub(p.target, p.pos)), r = v.norm(v.cross(f, p.up)), u = v.cross(r, f), t = Math.tan(p.fov * Math.PI / 360) * far;
    const at = v.add(p.pos, v.add(v.mul(f, far), v.add(v.mul(r, (x * 2 - 1) * t * R.aspect), v.mul(u, (1 - y * 2) * t)))), me = S.drawn.player.pos, up = v.norm(me), d = v.sub(at, me), high = v.dot(d, up);
    return { at, you: high > 0.06 && high < 1.5 && v.len(v.sub(d, v.mul(up, high))) < 0.40, who: company(S.drawn).map(c => [v.len(v.sub(c.at, at)) / c.r, c.id]).filter(([n]) => n < 1).sort((a, b) => a[0] - b[0])[0]?.[1] };
  }
  const api = {
    get on() { return S.on; }, get state() { return S; }, get tripod() { return S.tripod; },
    set(on) {
      if (S.on === on) return; S.on = on; $('photo').hidden = !on; $('game').classList.toggle('photo', on); drawer(null); S.look = false; S.picked = null; $('look-btn').hidden = true;
      extra?.reset();
      if (on) { R.lens.warm(); setOut(); if (!S.told && !facing()) { S.told = true; say('Tap yourself if you’d like to face the camera.'); } } else { api.clean(false); api.hold(false); S.portrait = S.focus = false; S.lock = null; R.lens.look(null); } press();
    },
    clean(on) { $('game').classList.toggle('clean', on); $('unclean').hidden = !on; },
    hold(on) { S.tripod = on; rooms.cam.hold(on && indoors()); const g = game(); if (g) g.tripod = on && !indoors() ? { ...(S.base || g.camera.lastPose) } : null; press(); },
    /** The evening's light, kept as it was for as long as the tripod's out */
    light: (f, dt) => { const L = light.step(f.sky, f.lightDir, S.tripod, dt); return L.sky === f.sky ? f : { ...f, sky: L.sky, lightDir: L.dir }; },
    /** What the camera sees through the lens that's on it. c: where the garden or the house put it. f: this frame */
    through(c, f, dt, aspect) {
      S.base = c; S.sky = f.sky; S.drawn = f; S.dt = reduced() ? 1 : dt; if (S.look && S.stood && v.len(v.sub(f.player.pos, S.stood)) > 0.01) { S.look = false; press(); } S.stood = f.player.pos;      // walking off lets go of it
      if (extra && S.on && S.picked && S.picked !== 'you') extra.offer(company(f));
      const may = !S.frozen && place(), offer = S.on && may && (S.look || S.picked === 'you'); if ($('look-btn').hidden === offer) $('look-btn').hidden = !offer;
      if (!S.on && S.k <= 0) { S.pose = null; return c; } const quick = reduced() ? 1 : 1 - Math.exp(-dt * 7), want = S.portrait ? 1 : 0; S.k = Math.abs(want - S.k) < 0.004 ? want : S.k + (want - S.k) * quick;
      // on the tripod it goes on pointing where it was, once it's got there
      const toward = S.tripod && S.k === want && S.aim ? S.aim : subject(f); let p = throughLens(c, toward, aspect, S.k); if (S.aim && toward.length === 3 && S.k > 0) { const e = reduced() ? 1 : 1 - Math.exp(-dt * 4); p = throughLens(c, p.aim.map((x, i) => S.aim[i] + (x - S.aim[i]) * e), aspect, S.k); } S.aim = S.k > 0 ? p.aim : null;
      if (HOST === 'web' && S.turn) p = S.turn();
      S.pose = p;
      const m = Math.max(0.25, ahead(p, S.lock?.at && !S.lock.id ? S.lock.at : subject(f))); S.metres = S.metres ? S.metres + (m - S.metres) * (reduced() ? 1 : 1 - Math.exp(-dt * 6)) : m;
      if (S.on) R.lens.look(S.focus || S.strength > 0 ? look() : null, S.frozen ? 0 : dt, reduced()); return p;
    },
    /** Photo subject taps select without talking or walking. Focus consumes all taps. */
    tapped(x, y) {
      if (!S.on) return false;
      if (!S.pose || !S.drawn) return true;
      const hit = spotAt(x,y);
      let who = hit?.you ? 'you' : hit?.who;
      if (HOST === 'web') {
        const subjects = company(S.drawn);
        if (!hit) who = personAt(S,R.aspect,x,y,indoors() ? [] : game().targets(),subjects);
        S.picked = who || null;
        extra.offer(subjects);
        if (who !== 'you' && S.look) { S.look = false; press(); }
        if (who && who !== 'you' && !indoors() && !S.tripod) game().photoHold(who === 'it' ? 'hatchling' : who);
        else if (!who && !indoors() && !S.tripod) game().letGo();
        S.lock = who ? { id:who } : hit && S.focus ? { at:hit.at } : null;
        if (!S.focus) return !!who || !!S.frozen;
        if (reduced() || !hit) return true;
      } else {
        if (!S.focus) { S.picked = hit?.you ? 'you' : null; return !!hit?.you; }
        if (!hit) return true;
        S.picked = hit.you ? 'you' : null;
        S.lock = who ? { id:who } : { at:hit.at };
      }
      const ring = $('focus-ring'); ring.style.left = x * 100 + '%'; ring.style.top = y * 100 + '%'; ring.classList.remove('on'); void ring.offsetWidth; ring.classList.add('on'); return true;
    },
    async shoot() {
      if (!S.on || S.busy || print.up || !S.pose) return; S.busy = true; audio.play('tap');
      try { const { width, height } = R.stats(), s = await take(R, { ...look(), corners: true, frame: extra?.frame() }, [width, height]); if (S.on && !document.hidden) { S.last = { size:s.size, plain:s.plain }; print.show(s.blob); } } catch (err) { console.error(err); say('The picture didn’t come out. Try once more.'); } finally { S.busy = false; }
    },
  };
  $('photo-btn').onclick = () => api.set(true); $('photo-done').onclick = () => api.set(false); $('clean-btn').onclick = () => { drawer(null); api.clean(true); }; $('unclean').onclick = () => api.clean(false);
  $('tripod-btn').onclick = () => api.hold(!S.tripod); $('reset-view').onclick = () => { rooms.cam.reset(); api.hold(false); };
  $('portrait-btn').onclick = () => { S.portrait = !S.portrait; press(); }; $('focus-btn').onclick = () => { S.focus = !S.focus; if (S.focus) pickOut(); else S.lock = null; press(); if (S.focus) say('Tap anyone or anything to keep it sharp.'); };
  $('adjust-btn').onclick = () => drawer($('game').classList.contains('adjusting') ? null : 'adjust'); $('film-btn').onclick = () => drawer('films'); $('film-back').onclick = () => drawer('adjust'); $('look-btn').onclick = () => { S.look = !S.look; press(); }; $('shutter').onclick = api.shoot; $('film-strength').oninput = e => { S.strength = e.target.value / 100; for (const b of document.querySelectorAll('[data-film]')) b.setAttribute('aria-pressed', S.strength > 0 && b.dataset.film === S.film); };
  for (const b of document.querySelectorAll('[data-film]')) { b.textContent = FILMS[b.dataset.film].name; b.onclick = () => { S.film = b.dataset.film; S.strength ||= STRENGTH; press(); }; }
  for (const b of document.querySelectorAll('[data-snap]')) b.onclick = () => rooms.cam.snap(b.dataset.snap);
  const extra = HOST === 'web' ? stills({ S, api, drawer, pause, game, indoors, R, audio, reduced,
    paint: (g,w,h) => paintSky(g,w,h,...colours()),
    pivot: () => company(S.drawn).find(c => c.id === S.picked)?.at ||
      (!indoors() && game()?.held && game().targets().find(t => t.id === game().held)?.centre) || subject(S.drawn)
  }) : null;
  press(); return api;
}
