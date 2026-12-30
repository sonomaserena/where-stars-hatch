// Getting dressed, on the screen (2.17, D-163): opens the nook, keeps you standing in it, and puts each change on. What's saved and where a garden goes
// next is app/dressing.js. The cottage's own part is render/nook.js. The tray (app/tray.js) is given to `tray`, and calls choose, surprise, undo, ready, turn, look and frame.
import { AVAILABLE, drawable, surprise } from '../core/dressing.js';
import { DRESSING, dressingShot, onScreen } from '../core/stage.js';
import { hairOf, hairColourOf, outfitOf, toneOf, TONE } from '../core/you.js';
import { quatAxis, quatMul, basisQuat } from '../core/math.js';
import { toWorld } from '../core/rooms.js';
import { COTTAGE_FRAME } from '../core/world.js';
import { redye } from '../render/felt-skin.js';
import { reactionAt } from '../core/reactions.js';
import { createSwap, together } from './swap.js';

const COLLAR = [0, -0.03, -0.17];      // from the bone her head turns on
const PARTS = ['skin', 'hair', 'haircolour', 'outfit', 'brow', 'freckles', 'beautyMark'], RAD = Math.PI / 180, ease = (x, to, k, dt) => Math.abs(to - x) < 1e-3 ? to : x + (to - x) * (1 - Math.exp(-dt * k));

/** What a doll needs for a look: hair and clothes made ready together, and then everything put on at once. Whatever a dye or a face needs is already here */
export const dresser = ({ player, fetchFile, original }) => async (look, on) => {
  const list = [], hair = look.hair !== on.hair, outfit = look.outfit !== on.outfit;
  if (hair) list.push(fetchFile(hairOf(look.hair).file).then(b => player.readyHair(b, hairColourOf(look.haircolour))));
  if (outfit) list.push(player.readyOutfit(outfitOf(look.outfit), fetchFile));
  const ready = await together(list), skin = look.skin !== player.skinKey && redye(original, TONE, toneOf(look.skin));
  return {
    drop() { for (const x of ready || []) x.drop(); },
    wear() {
      if (!ready || !ready.every(x => x.wear())) return false;
      if (hair) player.style = look.hair;
      if (skin) { player.retint(skin, toneOf(look.skin)); player.skinKey = look.skin; }
      player.dyeHair(hairColourOf(look.haircolour)); player.applyFace(look, toneOf(look.skin));
      return true;
    },
  };
};

/** open(look)      the renderer, the player and the furnished cottage: { R, player, house, stars, fetchFile, original }
 *  draw(step)      take over the picture. shown(yes): the nook's on the screen, or the garden's back. tray: what the tray wants told: ready(), waiting(yes), worn(), problem(kind, again), offer(yes), leaving(), gone() */
export function createNook({ open, draw, reduced, shadows, shown = () => {}, mark = () => {}, tray = {} }) {
  let dressing, made = null, scene = null, swap = null, wanted = null, phase = 'shut', opening = 0, locked = false;      // phase: shut, opening, dressing, held (the evening's on its way), gone
  let yaw = 0, facing = 0, near = 0, close = 0, free = null, clock = 0;
  const say = (what, ...more) => tray[what]?.(...more), [ax, ay, az] = DRESSING.at, stand = toWorld(ax, ay, az), up = COTTAGE_FRAME.u;
  const inward = (() => { const a = DRESSING.toward * RAD, { r, f } = COTTAGE_FRAME; return basisQuat(up, r.map((x, i) => -x * Math.sin(a) - f[i] * Math.cos(a))); })();
  // a pat of new hair, or a glance at a new sleeve (core/reactions.js). Anything else you do lets it go: the arm comes down quickly and the next waits for it
  let doing = null, next = null; const GO = 0.18;
  const rest = () => { next = null; if (doing) doing.left ??= GO; };
  function react(was, now) { if (reduced()) return; const kind = was.outfit !== now.outfit && was.hair === now.hair ? 'glance' : was.hair !== now.hair || was.haircolour !== now.haircolour ? 'pat' : null; if (kind) next = { kind, style: now.hair, t: 0 }; }
  function moment(dt) {
    if (reduced()) return doing = next = null;
    if (!doing) { doing = next; next = null; if (!doing) return null; }
    doing.t += Math.min(dt, 0.1); if (doing.left != null) doing.left -= dt;
    const f = doing.left <= 0 ? null : reactionAt(doing.kind, doing.t, doing.style); if (!f) { doing = null; return null; }
    if (doing.left != null) { const k = doing.left / GO; f.k *= k; for (const x in f.head) f.head[x] *= k; }
    return f;
  }
  function step(dt) {
    const { R, player, house } = made, still = reduced(), size = [innerWidth, innerHeight], f = moment(dt); clock += dt;
    facing = still ? yaw : ease(facing, yaw, 9, dt); close = still ? near : ease(close, near, 6, dt);
    player.set(stand, quatMul(quatAxis(up, facing), inward)); player.play('Idle', still ? 0 : 1); player.live(dt, { lively: !still, act: f?.head || {} }); if (f) player.hold(f.arm, f.k);
    const s = dressingShot(size, free || undefined, close); R.setCamera(toWorld(...s.pos), toWorld(...s.target), up, s.fov, s.shift); R.under(player, true);
    house.step(dt, { hour: 'twilight', within: true, glow: 1, quiet: still }); scene.open(true); R.room.light(0.6); scene.light(house.lamps);
  }
  async function arrive(look) {
    const mine = ++opening; phase = 'opening';
    try {
      const got = made || await open(look); if (mine !== opening) return; made = got;
      if (!scene) scene = made.R.nook(made.stars);
      swap = createSwap({ on: Object.fromEntries(PARTS.map(k => [k, look[k]])), prepare: dresser(made), worn: () => shadows()?.catch(console.error) });
      made.R.room.show(true); made.R.air(null, 0); draw(step); shown(true); phase = 'dressing'; mark('nookReady'); say('ready');
      if (wanted) await put(wanted);
    } catch (error) { if (mine !== opening) return; console.error(error); phase = 'shut'; say('problem', 'open', () => arrive(wanted || look)); }
  }
  const same = look => !swap.waiting && PARTS.every(k => look[k] === swap.on[k]);
  const only = look => Object.fromEntries(PARTS.map(k => [k, look[k]]));
  // puts a look on and says how it went: 'on', 'overtaken' or 'failed'
  async function put(look, again = () => put(look)) {
    if (phase !== 'dressing') return 'failed';
    say('waiting', true);
    try { const how = await swap.want(only(look)); if (how === 'on') say('waiting', false); return how; }
    catch (error) { console.error(error); say('waiting', false); say('problem', 'change', again); return 'failed'; }
  }
  // the saved look changes only once the doll has. Anything it has on that this build can't draw is left alone
  async function change(target, commit) {
    if (locked || phase !== 'dressing') return false;
    rest(); const before = swap.on; wish = target; const how = await put(drawable(target, AVAILABLE), () => change(target, commit));
    if (how === 'failed') wish = null; if (how !== 'on' || locked) return false;
    wish = null; react(before, swap.on); const kept = commit(); say('worn'); return kept;
  }
  let wish = null; const now = () => wish || dressing.state.look;
  return {
    serve(d) { dressing = d; },
    view: {
      // turning a page also comes here. It mustn't let go of hair that's still on its way, or fetch what's already on
      show(state, look) { wanted = look; if (phase === 'shut') arrive(look); else if (phase === 'dressing' && !wish && !same(look)) put(look); },
      offer() { say('offer', true); }, problem(kind) { say('problem', kind, () => kind === 'save' && dressing.flush()); },
      // ready was kept: the two of them leave the window, and it holds still until the garden's here
      hide() { say('offer', false); if (phase !== 'dressing') { if (phase === 'opening') { opening++; phase = 'shut'; } return; } phase = 'held'; rest(); scene.pair(false); near = 0; yaw = Math.round(facing / (2 * Math.PI)) * 2 * Math.PI; say('leaving'); },
    },
    /** part: whatever was chosen, one thing or several */
    choose(part) { const target = { ...now(), ...part }; return change(target, () => dressing.apply(target)); },
    surprise(rng = Math.random) { const target = surprise(now(), AVAILABLE, rng); return change(target, () => dressing.apply(target)); },
    undo() { const { previous } = dressing.state; return previous ? change(previous, () => dressing.undo()) : Promise.resolve(false); },
    /** I'm ready. Anything still on its way is let go, and the last whole look is the one that's kept. False means it wasn't kept, and you're still here */
    ready(how) {
      if (locked || phase !== 'dressing') return false; locked = true; wish = null;
      if (swap.settle()) { say('waiting', false); say('problem', 'settled'); }
      const went = dressing.ready(how); if (went === false) locked = false; return went;
    },
    /** by: radians, from a drag. Your feet stay where they are */
    turn(by) { if (phase === 'dressing') yaw += by; }, look(k) { if (phase === 'dressing') near = Math.min(1, Math.max(0, k)); },
    face() { if (phase === 'dressing') { yaw = 0; facing -= 2 * Math.PI * Math.round(facing / (2 * Math.PI)); near = 0; } },
    /** what the tray leaves of the screen, in its own pixels, or null for all of it */
    frame(rect) { free = rect; },
    /** The evening's ready to be drawn. Everything goes back as it was, once */
    close() { if (phase === 'gone' || phase === 'shut') return; phase = 'gone'; doing = next = null; opening++; scene?.dispose(); scene = null; made?.R.room.show(false); made = swap = null; shown(false); say('gone'); },
    /** Where the label in the back of your collar is on the screen, or null while your back's not to us */
    collar() {
      if (phase !== 'dressing' || Math.cos(facing) > -0.7) return null;
      const size = [innerWidth, innerHeight], s = dressingShot(size, free || undefined, close); return onScreen({ ...s, pos: toWorld(...s.pos), target: toWorld(...s.target) }, size, made.player.bone('Head', COLLAR).pos, up);
    },
    /** A small picture of what you have on, for the tray's own cards: only you, on plain parchment, always from the same place. For tools/snap-dressing.mjs */
    portrait(px, { back = false, clothes = false } = {}) {
      const { R, player, house } = made, whole = house.house.root, high = clothes ? 0.52 : 1.2, tall = clothes ? 1.02 : 1.5, [wide, deep] = [innerWidth, innerHeight], pos = dressingShot([wide, deep]).pos;
      whole.enabled = false; player.set(stand, quatMul(quatAxis(up, back ? Math.PI : 0), inward)); player.play('Idle', 0); player.live(0, { lively: false, act: {} });
      R.setCamera(toWorld(...pos), toWorld(ax, ay + high, az), up, 2 * Math.atan(tall / 2 * deep / Math.min(wide, deep) / Math.hypot(DRESSING.back, DRESSING.high - high)) / RAD, [0, 0]); R.under(player, false);
      try { return R.snapshot(px, (g, w) => { g.fillStyle = '#fff3df'; g.fillRect(0, 0, w, w); }); } finally { whole.enabled = true; }
    },
    /** how far you've turned from facing us, from -π to π, and how close we are */
    get turned() { return Math.atan2(Math.sin(yaw), Math.cos(yaw)); }, get near() { return near; },
    get up() { return phase === 'dressing' || phase === 'held'; }, get phase() { return phase; }, get lit() { return !!scene?.lit; }, get wearing() { return swap?.on; }, get waiting() { return !!swap?.waiting; }, get doing() { return doing?.kind || null; }, tray,
  };
}
